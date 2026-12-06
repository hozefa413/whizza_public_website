// Public website: what an attacker tries on a static site.
//  - no inline script or inline handlers (CSP script-src 'self' stays enforceable)
//  - CSP header identical in vercel.json and public/_headers, no unsafe script
//  - no admin/internal pages, source maps, env files or backups published
//  - external links opened in a new tab cannot reach window.opener
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const walk = d => readdirSync(d).flatMap(n => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(pub);
const html = files.filter(f => f.endsWith('.html'));
const rel = f => path.relative(pub, f);

test('no inline script, inline event handlers or javascript: URLs in published HTML', () => {
  for (const f of html) {
    const s = readFileSync(f, 'utf8');
    const inline = [...s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
      .filter(m => !/\btype=["']application\/ld\+json["']/i.test(m[1]))
      .filter(m => !/\bsrc=/.test(m[1]) || m[2].trim());
    assert.deepEqual(inline.map(m => m[0].slice(0, 50)), [], `${rel(f)}: inline <script>`);
    assert.doesNotMatch(s, /<[^>]+\son[a-z]+\s*=\s*["']/i, `${rel(f)}: inline handler`);
    assert.doesNotMatch(s, /href\s*=\s*["']\s*javascript:/i, `${rel(f)}: javascript: URL`);
  }
});

test('CSP forbids inline/eval script and framing; Vercel and _headers agree', () => {
  const vercel = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const vcsp = vercel.headers[0].headers.find(h => h.key === 'Content-Security-Policy').value;
  const hcsp = readFileSync(path.join(pub, '_headers'), 'utf8').match(/Content-Security-Policy:\s*(.+)/)[1].trim();
  assert.equal(vcsp, hcsp);
  const scriptSrc = vcsp.match(/script-src ([^;]+)/)[1];
  assert.doesNotMatch(scriptSrc, /unsafe-inline|unsafe-eval|\*|https?:(?!\/\/www\.googletagmanager\.com)/);
  for (const d of ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) assert.ok(vcsp.includes(d), d);
});

test('nothing internal is published', () => {
  const bad = files.map(rel).filter(f => /(^|\/)(admin|internal|staff|backoffice|debug|dashboard)[^/]*\.html?$/i.test(f)
    || /(\.map|\.env(\..*)?|\.bak|\.orig|~|\.sql|\.log)$/i.test(f) || (/(^|\/)\.(?!well-known)/.test(f) && !['.htaccess', '.nojekyll'].includes(f)));
  assert.deepEqual(bad, []);
});

test('target=_blank links carry rel=noopener', () => {
  for (const f of [...html, ...files.filter(x => x.endsWith('.js'))]) {
    const s = readFileSync(f, 'utf8');
    for (const m of s.matchAll(/<a\b[^>]*target=["']?_blank[^>]*>/gi)) assert.match(m[0], /rel=["'][^"']*noopener/i, `${rel(f)}: ${m[0].slice(0, 80)}`);
  }
});
