// Joins the scripts of the Geography page into three files, in their order on the page.
// Each file is named after its content, so a browser downloads it once and asks again only when it has changed.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { loadBindings, minify } = require('next/dist/build/swc');
const dir = 'out/geography';
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);
const TAG = /<script defer src="([^"]+)"><\/script>\n/g;

await loadBindings();
let html = readFileSync(`${dir}/index.html`, 'utf8');
const files = [...html.matchAll(TAG)].map((m) => m[1]);
const first = files.findIndex((f) => f.startsWith('data/')), last = files.findLastIndex((f) => f.startsWith('data/'));
if (first < 1 || last > files.length - 2) throw new Error('The scripts of the Geography page are not in the expected order.');

rmSync(`${dir}/b`, { recursive: true, force: true });
mkdirSync(`${dir}/b`);
const tags = [];
for (const [name, list] of [['lib', files.slice(0, first)], ['data', files.slice(first, last + 1)], ['app', files.slice(last + 1)]]) {
  const parts = await Promise.all(list.map(async (f) => (await minify(readFileSync(`${dir}/${f}`, 'utf8'), { compress: false, mangle: !f.startsWith('data/'), format: { comments: 'some' } })).code));
  const code = parts.join('\n;\n'), file = `b/${name}-${hash(code)}.js`;
  writeFileSync(`${dir}/${file}`, code);
  tags.push(`<script defer src="${file}"></script>\n`);
  for (const f of list) rmSync(`${dir}/${f}`);
}
let n = 0;
html = html.replace(TAG, () => (n++ ? '' : tags.join('')));
writeFileSync(`${dir}/index.html`, html);

const css = readFileSync(`${dir}/css/style.css`, 'utf8'), i18n = readFileSync(`${dir}/js/i18n.js`, 'utf8');
const sw = readFileSync(`${dir}/sw.js`, 'utf8'), stamped = sw.replace("const VER = 'v22'", `const VER = '${hash(html + css + i18n + sw)}'`);
if (stamped === sw) throw new Error('The version in sw.js was not found.');
writeFileSync(`${dir}/sw.js`, stamped);
console.log(`Geography: ${files.length} scripts joined into ${tags.length}.`);
