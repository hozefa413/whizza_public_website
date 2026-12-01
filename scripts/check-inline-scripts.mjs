import { readFile } from 'node:fs/promises';
import { Script } from 'node:vm';

const files = process.argv.slice(2);
if (files.length === 0) {
  throw new Error('Provide at least one HTML file to check.');
}

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  let checked = 0;
  for (const [index, match] of scripts.entries()) {
    const attributes = match[1];
    const type = attributes.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1];
    if (/\bsrc\s*=/.test(attributes)
      || (type && !['text/javascript', 'application/javascript', 'module'].includes(type))) {
      continue;
    }
    if (!match[2].trim()) continue;
    new Script(match[2], { filename: `${file}#inline-${index + 1}` });
    checked += 1;
  }
  console.log(`${file}: checked ${checked} inline script(s)`);
}
