// Gets the Geography page ready for fast loading. Runs on out/ after `next build`; nothing in public/ is changed.
// 1. The scripts become a few files named after their content, so a browser downloads each once.
// 2. The long texts of the chapters go into a file of their own, so the first page does not wait for them.
// 3. The map shapes are written as short text. Not one point is dropped: every shape is unpacked again here and compared.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const { loadBindings, minify } = require('next/dist/build/swc');
const dir = 'out/geography';
const read = (f) => readFileSync(`${dir}/${f}`, 'utf8');
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);
const same = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what} changed while it was packed.`); };
const TAG = /<script defer src="([^"]+)"><\/script>\n/g;

await loadBindings();
let html = read('index.html');
const files = [...html.matchAll(TAG)].map((m) => m[1]);
const first = files.findIndex((f) => f.startsWith('data/')), last = files.findLastIndex((f) => f.startsWith('data/'));
if (first < 1 || last > files.length - 2) throw new Error('The scripts of the Geography page are not in the expected order.');
rmSync(`${dir}/b`, { recursive: true, force: true });
mkdirSync(`${dir}/b`);
const save = (name, code) => { const file = `b/${name}-${hash(code)}.js`; writeFileSync(`${dir}/${file}`, code); return file; };
const script = async (list) => (await Promise.all(list.map(async (f) => (await minify(read(f), { compress: false, mangle: true, format: { comments: 'some' } })).code))).join('\n;\n');

// Runs the data files as the browser does and returns what they make.
function study() {
  const box = { console };
  box.window = box;
  vm.createContext(box);
  for (const f of ['js/core.js', ...files.slice(first, last + 1)]) vm.runInContext(read(f), box, { filename: f });
  return box;
}
const plain = (v, path = '') => {
  if (typeof v === 'function' || v instanceof RegExp || typeof v === 'bigint' || Object.prototype.toString.call(v) === '[object RegExp]') throw new Error(`${path} cannot be written as plain data.`);
  if (v && typeof v === 'object') for (const k of Object.keys(v)) plain(v[k], `${path}.${k}`);
};
const copy = (v) => JSON.parse(JSON.stringify(v));

const box = study(), { add, addNotes, unpack, pages, byId, REMOTE, ...rest } = box.GEO;
const win = Object.fromEntries(Object.keys(box).filter((k) => !['console', 'window', 'GEO'].includes(k)).map((k) => [k, box[k]]));
plain({ pages, rest, win });

// The rivers of a chapter: the same choice as buildRemote() in js/app.js makes, so each chapter brings only its own.
const key = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
const shapes = {};
const geo = (name) => { const b = { window: {} }; b.window.GEO = b.GEO = {}; vm.runInNewContext(read(`data/geo/${name}.js`), b); return b.GEO.LOCAL?.[name]; };
const rivers = geo('rivers'), chapters = copy(pages);
for (const p of chapters) {
  if (p.remote?.src !== 'rivers') continue;
  const want = new Set(p.remote.list.flatMap((r) => r[0].toLowerCase().split('|'))), name = `rivers-${p.id}`;
  shapes[name] = { ...rivers, features: rivers.features.filter(({ properties: x }) => x && ((x.name && (want.has(key(x.name)) || want.has(`=${key(x.name)}`))) || (x.name_en && want.has(key(x.name_en))))) };
  p.remote.key = name;
}
if (!Object.keys(shapes).length) throw new Error('No river chapter was found.');
rmSync(`${dir}/data/geo/rivers.js`);

// Texts that only an open chapter needs.
const notes = { pages: {}, en: rest.EN, geo: { COUNTRYFACTS: rest.COUNTRYFACTS, STATEFACTS: rest.STATEFACTS }, win };
const whole = copy({ pages: chapters, rest, win });
const light = copy({ ...rest, EN: { intro: {}, note: {}, ext: {} } });
delete light.COUNTRYFACTS; delete light.STATEFACTS;
for (const p of chapters) {
  const n = {};
  if (p.intro) { n.intro = p.intro; p.intro = ''; }
  const take = (list, at) => list.map((a) => { const v = a[at] || 0; if (v) a[at] = ''; return v; });
  n.pts = p.pts.map((a) => {
    const d = a[4] || 0, more = a[6] && typeof a[6] === 'object' ? a[6] : 0;
    if (d) a[4] = ''; if (more) a[6] = 0;
    return d || more ? (more ? [d, more] : [d]) : 0;
  });
  n.lines = take(p.lines, 3);
  if (p.remote?.list) n.list = take(p.remote.list, 3);
  for (const k of ['pts', 'lines', 'list']) if (!n[k]?.some(Boolean)) delete n[k];
  if (Object.keys(n).length) notes.pages[p.id] = n;
}
const notesFile = save('notes', `GEO.NOTES_DATA=${JSON.stringify(notes)};`);
const dataFile = save('data', `(function(D,P){Object.keys(D).forEach(function(k){GEO[k]=D[k]});P.forEach(function(p){GEO.add(p)})})(${JSON.stringify(light)},${JSON.stringify(chapters)});GEO.NOTES=${JSON.stringify(notesFile)};`);

// Put together again in a fresh page, the two files must give exactly what the data files gave.
const check = { console }; check.window = check; vm.createContext(check);
for (const f of ['js/core.js', dataFile, notesFile]) vm.runInContext(read(f), check);
check.GEO.addNotes(check.GEO.NOTES_DATA);
same(copy(check.GEO.pages), whole.pages, 'The chapters');
for (const k of Object.keys(rest)) same(check.GEO[k], rest[k], k);
for (const k of Object.keys(win)) same(check[k], win[k], k);

// The shapes.
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const number = (n) => { let v = n < 0 ? -2 * n - 1 : 2 * n, s = ''; while (v > 31) { s += AB[32 + v % 32]; v = Math.floor(v / 32); } return s + AB[v]; };
let scale = 1000;
const fine = (c) => (Array.isArray(c) ? Math.max(0, ...c.map(fine)) : (String(c).split('.')[1] ?? '').length);
const line = (c) => { let x = 0, y = 0; return c.map(([a, b]) => { const X = Math.round(a * scale), Y = Math.round(b * scale), s = number(X - x) + number(Y - y); x = X; y = Y; return s; }).join(''); };
const pack = (c) => (typeof c[0]?.[0] === 'number' ? line(c) : c.map(pack));
let packed = 0;
for (const f of readdirSync(`${dir}/data/geo`)) { const name = f.replace(/\.js$/, ''), d = f.endsWith('.js') && geo(name); if (d?.type === 'FeatureCollection') shapes[name] = d; }
for (const [name, d] of Object.entries(shapes)) {
  scale = 10 ** d.features.reduce((m, f) => Math.max(m, f.geometry ? fine(f.geometry.coordinates) : 0), 0);
  const list = d.features.map((f) => (f.geometry ? [f.properties, f.geometry.type, pack(f.geometry.coordinates)] : [f.properties]));
  const back = check.GEO.unpack({ scale, list: copy(list) });
  d.features.forEach((f, i) => same(copy([back.features[i].properties, back.features[i].geometry]), copy([f.properties, f.geometry ? { type: f.geometry.type, coordinates: f.geometry.coordinates } : null]), name));
  writeFileSync(`${dir}/data/geo/${name}.js`, `(GEO.PACKED=GEO.PACKED||{})[${JSON.stringify(name)}]=${JSON.stringify({ scale, list })};`);
  packed += 1;
}

const tags = [save('lib', await script(files.slice(0, first))), dataFile, save('app', await script(files.slice(last + 1)))].map((f) => `<script defer src="${f}"></script>\n`);
let n = 0;
html = html.replace(TAG, () => (n++ ? '' : tags.join('')));
writeFileSync(`${dir}/index.html`, html);
for (const f of files) rmSync(`${dir}/${f}`);

const sw = read('sw.js'), stamp = hash(html + notesFile + read('css/style.css') + read('js/i18n.js') + sw + Object.keys(shapes).sort().map((k) => read(`data/geo/${k}.js`)).join(''));
const stamped = sw.replace("const VER = 'v22'", `const VER = '${stamp}'`).replace('const CORE_GEO = [', `const CORE_GEO = ['${notesFile}', `);
if (!stamped.includes(stamp) || !stamped.includes(notesFile)) throw new Error('sw.js does not have the lines that the build fills in.');
writeFileSync(`${dir}/sw.js`, stamped);
console.log(`Geography: ${files.length} scripts joined into 4, ${packed} map files packed.`);
