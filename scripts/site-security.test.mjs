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

// Everything in public/ is readable with View Source / Inspect Element, so it must hold nothing internal.
const join = path.join, extname = path.extname;
function shipped(dir = path.join(root, 'public')) {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? shipped(p) : [p];
  });
}

test('the public site ships no source maps, no HTML comments and no comment lines in its own scripts', () => {
  for (const p of shipped()) {
    assert.notEqual(extname(p), '.map', `${p} is a source map`);
    const text = extname(p) === '.html' || extname(p) === '.js' ? readFileSync(p, 'utf8') : '';
    if (extname(p) === '.html') assert.doesNotMatch(text, /<!--/, `${p} contains an HTML comment`);
    if (extname(p) === '.js' && !p.endsWith('minisearch.js')) {
      assert.doesNotMatch(text, /^\s*\/\/|^\s*\/\*/m, `${p} contains a comment line`);
      assert.doesNotMatch(text, /sourceMappingURL/, `${p} points at a source map`);
    }
  }
});

test('the public site contains no secrets, private addresses or internal hostnames', () => {
  const bad = [
    [/(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{10,}/, 'payment key'],
    [/AKIA[0-9A-Z]{16}/, 'AWS key'],
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
    [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'GitHub token'],
    [/\bBearer\s+[A-Za-z0-9._-]{20,}/, 'bearer token'],
    [/(?:^|[^\d.])(?:10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)(?![\d.])/, 'private IP address'],
    [/https?:\/\/(?:localhost|127\.0\.0\.1)/, 'local URL'],
    [/\.internal\b|\.corp\b|\.local\b(?!e)/, 'internal hostname'],
    [/(?:api[_-]?key|client[_-]?secret|password)\s*[:=]\s*['"][^'"]{6,}['"]/i, 'hard-coded credential'],
  ];
  for (const p of shipped()) {
    if (!/\.(html|js|json|css|txt|xml|webmanifest)$/.test(p)) continue;
    const text = readFileSync(p, 'utf8');
    for (const [re, what] of bad) assert.doesNotMatch(text, re, `${p} contains a ${what}`);
  }
});
