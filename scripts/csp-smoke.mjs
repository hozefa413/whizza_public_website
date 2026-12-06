// Headless check of the published pages under the real vercel.json headers:
// zero CSP violations / page errors, and the pricing toggle works.
// Run: node scripts/csp-smoke.mjs (needs Playwright + Chromium).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const vercel = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
const headers = Object.fromEntries(vercel.headers[0].headers.map(h => [h.key, h.value]));
delete headers['Strict-Transport-Security'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const rel = u.pathname === '/' ? 'index.html' : path.normalize(decodeURIComponent(u.pathname)).replace(/^[/\\]+/, '');
  const file = path.join(pub, rel);
  if (!file.startsWith(pub)) { res.writeHead(400); res.end(); return; }
  try { const b = await readFile(file); res.writeHead(200, { ...headers, 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404, headers); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const failures = [];
const browser = await chromium.launch();
try {
  for (const pagePath of ['/', '/v2.html', '/waitlist.html', '/survey.html', '/privacy.html']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    const issues = [];
    page.on('console', m => { if (/Content Security Policy/i.test(m.text())) issues.push(`CSP: ${m.text().slice(0, 160)}`); });
    page.on('pageerror', e => issues.push(`error: ${String(e).slice(0, 160)}`));
    await page.goto(base + pagePath, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    if (pagePath === '/') {
      const amt = page.locator('#pricing .amt[data-p-fam]:not([data-p-fam="0"])').first();
      const before = await amt.textContent();
      const fam = await amt.getAttribute('data-p-fam');
      await page.locator('#bt-fam').scrollIntoViewIfNeeded();
      await page.click('#bt-fam');
      const after = await amt.textContent();
      if (after !== fam || after === before) failures.push(`pricing toggle did not switch (${before} -> ${after}, expected ${fam})`);
      if ((await page.getAttribute('#bt-fam', 'aria-selected')) !== 'true') failures.push('pricing toggle aria-selected not updated');
    }
    if (issues.length) failures.push(`${pagePath}: ${issues.join(' | ')}`);
    await page.close();
  }
} finally { await browser.close(); server.close(); }
if (failures.length) { console.error('Website CSP smoke FAILED:\n- ' + failures.join('\n- ')); process.exit(1); }
console.log('Website CSP smoke passed: no CSP violations or page errors; pricing toggle works.');
