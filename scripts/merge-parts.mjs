// Merge parts/NAME.html into index.html between <!-- part:NAME --> and <!-- /part:NAME -->.
// Usage: node scripts/merge-parts.mjs   (idempotent; writes index.html only if it changed)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const indexPath = root + 'index.html';
const src = readFileSync(indexPath, 'utf8');
const eol = src.includes('\r\n') ? '\r\n' : '\n';
const merged = [];
const missing = [];

// Re-indent a part to the marker's indent, keeping its own relative indentation.
function indent(text, pad) {
  const lines = text.replace(/\r\n/g, '\n').trim().split('\n');
  const min = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => (l.trim() ? pad + l.slice(min) : '')).join(eol);
}

const out = src.replace(
  /^([ \t]*)<!-- part:([\w-]+) -->[\s\S]*?^[ \t]*<!-- \/part:\2 -->/gm,
  (block, pad, name) => {
    const file = `${root}parts/${name}.html`;
    if (!existsSync(file)) { missing.push(name); return block; }
    const body = readFileSync(file, 'utf8').trim();
    merged.push(name);
    const inner = body ? indent(body, pad) + eol : '';
    return `${pad}<!-- part:${name} -->${eol}${inner}${pad}<!-- /part:${name} -->`;
  },
);

if (out !== src) writeFileSync(indexPath, out);
console.log(`merged: ${merged.join(', ') || 'none'}${missing.length ? ` | no file: ${missing.join(', ')}` : ''}`);
console.log(out !== src ? 'index.html updated' : 'index.html unchanged');
