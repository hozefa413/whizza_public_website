// Proves the secret scan blocks ".env in Git" and "API key in the browser".
// Fake credentials are assembled at runtime so this file never contains one.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const scanner = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-secrets.mjs');
const R = (n, c = 'A') => c.repeat(n);

function repo(files) {
  const dir = mkdtempSync(path.join(tmpdir(), 'secret-scan-'));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), body);
  }
  execFileSync('git', ['add', '-A', '-f'], { cwd: dir });
  return dir;
}
const scan = dir => spawnSync(process.execPath, [scanner, dir], { encoding: 'utf8' });

test('a clean repo passes; templates and placeholders are allowed', () => {
  const r = scan(repo({
    'README.md': 'Set DATABASE_URL in .env (never commit it).',
    '.env.example': 'DATABASE_URL=postgresql://user:password@localhost:5432/db\nAPI_KEY=',
    'public/assets/config.js': "window.API_URL = 'https://api.example.test';\nconst token = '';",
    'src/db.mjs': "const url = 'postgresql://whizza_app@localhost:5432/whizza';",
  }));
  assert.equal(r.status, 0, r.stderr);
});

test('.env and key files in git are refused', () => {
  for (const name of ['.env', 'core-api/apps/api/.env', 'apps/.env.production', 'deploy/server.pem', 'keys/id_rsa', 'gcp/credentials.json', '.npmrc']) {
    const r = scan(repo({ [name]: 'X=1' }));
    assert.equal(r.status, 1, name);
    assert.match(r.stderr, /tracked/, name);
  }
});

test('provider keys and private keys in any tracked file are refused', () => {
  const samples = {
    aws: 'AKIA' + R(16, 'Q'),
    google: 'AIza' + R(35, 'b'),
    github: 'ghp_' + R(36, 'c'),
    stripe: 'sk_' + 'live_' + R(24, 'd'),
    llm: 'sk-' + 'ant-' + R(40, 'e'),
    pkey: '-----BEGIN ' + 'PRIVATE KEY-----',
    dburl: 'postgres://admin:' + 'Sup3rSecretPw' + '@db.prod.example.com/whizza',
  };
  for (const [k, v] of Object.entries(samples)) {
    const r = scan(repo({ 'src/config.mjs': `export const x = "${v}";\n` }));
    assert.equal(r.status, 1, k);
  }
});

test('secret-like literals in browser-delivered files are refused', () => {
  for (const [file, line] of [
    ['public/assets/app.js', `const apiKey = "${'live' + R(20, 'f')}";`],
    ['public/index.html', `<script>window.STRIPE_SECRET = '${R(24, 'g')}';</script>`],
    ['b2c-app/public/assets/api-config.js', `window.ACCESS_TOKEN = \`${R(30, 'h')}\`;`],
  ]) {
    const r = scan(repo({ [file]: line }));
    assert.equal(r.status, 1, file);
    assert.match(r.stderr, /browser-delivered/, file);
  }
});
