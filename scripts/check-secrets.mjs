#!/usr/bin/env node
// Secret scan for tracked files (".env in Git", "API key in the browser").
// Fails (exit 1) when a tracked file:
//   - is an environment/credential file (.env, .env.*, *.pem, *.p12, id_rsa,
//     credentials.json, service-account keys, .npmrc/.pypirc with tokens), or
//   - contains a provider key, token or private key (high-confidence patterns), or
//   - is browser-delivered (public/, assets/, *.html) and assigns a long literal
//     to something named like a secret, key or token.
// Templates (*.example, *.sample) and this script are exempt. No dependencies;
// runs in CI and locally: node scripts/check-secrets.mjs [repo-root]
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);

const TEMPLATE = /\.(example|sample|template)$|\.example\.|\.sample\./i;
const SELF = /(^|\/)check-secrets(\.test)?\.mjs$/;
const FORBIDDEN_FILES = [
  [/(^|\/)\.env$|(^|\/)\.env\.[^/]+$/i, 'environment file'],
  [/\.(pem|p12|pfx|key|keystore|jks)$/i, 'private key / certificate store'],
  [/(^|\/)id_(rsa|dsa|ecdsa|ed25519)$/, 'SSH private key'],
  [/(^|\/)(credentials|service[-_]?account[^/]*|client_secret[^/]*)\.json$/i, 'cloud credentials file'],
  [/(^|\/)\.(npmrc|pypirc|netrc|git-credentials)$/i, 'credential config'],
];
const SECRET_PATTERNS = [
  [/-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY-----/, 'private key'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key id'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, 'Google API key'],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{60,}\b/, 'GitHub token'],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}\b/, 'Slack token'],
  [/\b[sr]k_live_[0-9A-Za-z]{20,}\b/, 'Stripe live key'],
  [/\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}\b/, 'LLM provider API key'],
  [/\bAccountKey=[A-Za-z0-9+/]{40,}={0,2}/, 'Azure storage key'],
  [/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s:@/'"]+:[^\s@'"$<{]{6,}@(?!(?:localhost|127\.0\.0\.1|db|postgres)(?:[:/'"\s]|$))/i, 'database URL with a password'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/, 'JSON Web Token'],
];
const BROWSER_FILE = /(^|\/)(public|static|assets|www)\/|\.html?$/i;
const BROWSER_SECRET = /\b[\w$.]*(?:secret|api[_-]?key|apikey|token|password|passwd|private[_-]?key|access[_-]?key)\w*\s*[:=]\s*['"`]([^'"`\s]{16,})['"`]/i;
const BINARY = /\.(png|jpe?g|gif|webp|ico|pdf|woff2?|ttf|otf|zip|gz|tgz|mp4|mov|heic|tiff?)$/i;

const problems = [];
for (const file of files) {
  if (SELF.test(file)) continue;
  const template = TEMPLATE.test(file);
  if (!template) {
    for (const [re, label] of FORBIDDEN_FILES) if (re.test(file)) problems.push(`${file}: tracked ${label}`);
  }
  if (BINARY.test(file)) continue;
  let text;
  try {
    if (statSync(path.join(root, file)).size > 2_000_000) continue;
    text = readFileSync(path.join(root, file), 'utf8');
  } catch { continue; }
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (/secret-scan:\s*allow/.test(line)) return;
    for (const [re, label] of SECRET_PATTERNS) {
      if (re.test(line) && !template) problems.push(`${file}:${i + 1}: ${label}`);
    }
    if (BROWSER_FILE.test(file) && !template) {
      const m = line.match(BROWSER_SECRET);
      if (m && !/^(?:x+|\*+|your[-_]|changeme|placeholder|example)/i.test(m[1])) problems.push(`${file}:${i + 1}: secret-like literal in a browser-delivered file`);
    }
  });
}

if (problems.length) {
  console.error(`Secret scan FAILED (${problems.length}):\n- ${problems.join('\n- ')}`);
  console.error('Remove the file/value, rotate the credential, and keep real values in an untracked .env.');
  process.exit(1);
}
console.log(`Secret scan passed: ${files.length} tracked files, no credentials found.`);
