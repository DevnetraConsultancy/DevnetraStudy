import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';
import { svg, line, poly, path, text, dot } from '../fig.js';

const ok2 = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const sum = (a) => a.reduce((s, v) => s + v, 0);
const rat = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}`; };
// ratio distractors: distinct strings whose value differs from the answer
const ratW = (ans, c) => {
  const [a, b] = ans.split(' : ').map(Number), seen = new Set([ans]), out = [];
  for (const x of [...c, rat(b, a), rat(a + 1, b), rat(a, b + 1), rat(a + 2, b + 1), rat(a + 1, b + 2)]) {
    const [p, q] = x.split(' : ').map(Number);
    if (!seen.has(x) && Math.abs(p / q - a / b) > 1e-9) { seen.add(x); out.push(x); }
  }
  return out;
};

// ---------------- chart kit (drawn only with lib/fig.js primitives) ----------------
const W = 400;
const r1 = (n) => Math.round(n * 10) / 10;
const shade = (s, o) => s.replace('fill-opacity="0.15"', `fill-opacity="${o}"`);
const faint = (s) => s.replace('stroke="currentColor"', 'stroke="#8888"');
const cw = (s, size = 12) => String(s).length * size * 0.57;
const lab = (v) => (typeof v === 'number' ? f(v) : String(v));
const isQ = (v) => v === '?';
function niceTop(mx) {
  const raw = Math.max(mx, 1) / 4, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw);
  return { step, top: Math.ceil((mx * 1.1) / step) * step };
}
// bar style per series: 0 = filled accent, 1 = outline, 2 = light dashed
const barPoly = (pts, k) => (k === 0 ? shade(poly(pts, { fill: true, accent: true, w: 1.6 }), 0.55) : k === 1 ? poly(pts, { w: 1.6 }) : shade(poly(pts, { fill: true, w: 1.4, dash: true }), 0.12));
const linePath = (pts, k) => path(pts, { accent: k === 0, dash: k === 1, w: k === 0 ? 2.8 : 2 });
function header(title, names, kind, y0) {
  const y = y0 + 14;
  let s = title ? text([8, y], title, { anchor: 'start', size: 12 }) : '';
  if (names && names.length > 1) {
    let x = W - 8;
    for (let k = names.length - 1; k >= 0; k--) {
      s += text([x, y], names[k], { anchor: 'end', size: 11 });
      x -= cw(names[k], 11) + 5;
      s += kind === 'bar' ? barPoly([[x - 12, y + 5], [x, y + 5], [x, y - 5], [x - 12, y - 5]], k) : linePath([[x - 16, y], [x, y]], k);
      x -= 26;
    }
  }
  return s;
}
function axes(n, mx, y0, pre = '') {
  const { step, top: T } = niceTop(mx);
  const left = Math.max(40, 14 + cw(lab(T), 10)), right = W - 10, top = y0 + 38, bottom = y0 + 222;
  const Y = (v) => r1(bottom - (v / T) * (bottom - top));
  let s = '';
  for (let k = 0; k * step <= T + 1e-9; k++) {
    const v = Math.round(k * step * 100) / 100;
    s += faint(line([left, Y(v)], [right, Y(v)], { w: 0.7 })) + text([left - 5, Y(v)], pre + lab(v), { anchor: 'end', size: 10 });
  }
  s += line([left, bottom], [right, bottom], { w: 1.6 }) + line([left, top - 8], [left, bottom], { w: 1.6 });
  const gw = (right - left) / n;
  return { s, Y, X: (i) => r1(left + gw * (i + 0.5)), gw, top, bottom };
}
/** Bar graph body (single or grouped). series = [[values], ...]; a value '?' draws an unknown bar. */
function barBody({ cats, series, names = [], title = '', suf = '', y0 = 0 }) {
  const n = cats.length, s = series.length, mx = Math.max(...series.flat().filter((v) => !isQ(v)));
  const A = axes(n, mx, y0);
  let b = header(title, names, 'bar', y0) + A.s;
  const bw = Math.min(36, (A.gw * 0.76) / s), fs = s > 2 ? 9 : s > 1 ? 10 : 12;
  cats.forEach((c, i) => {
    const x0 = A.X(i) - (bw * s) / 2;
    series.forEach((ser, k) => {
      const v = ser[i], x = r1(x0 + k * bw), xm = r1(x + bw / 2);
      if (isQ(v)) { b += barPoly([[x, A.bottom], [r1(x + bw), A.bottom], [r1(x + bw), A.bottom - 30], [x, A.bottom - 30]], 2) + text([xm, A.bottom - 44], '?', { accent: true, bold: true, size: 17 }); return; }
      const y = A.Y(v);
      b += barPoly([[x, A.bottom], [r1(x + bw), A.bottom], [r1(x + bw), y], [x, y]], k) + text([xm, y - 7], lab(v) + suf, { size: fs });
    });
    b += text([A.X(i), A.bottom + 14], String(c), { size: n > 6 ? 10 : 12 });
  });
  return b;
}
/** Line graph body. Values labelled at every point (higher series above, lower below). */
function lineBody({ cats, series, names = [], title = '', suf = '', y0 = 0 }) {
  const n = cats.length, mx = Math.max(...series.flat());
  const A = axes(n, mx, y0);
  let b = header(title, names, 'line', y0) + A.s;
  series.forEach((ser, k) => { const pts = ser.map((v, i) => [A.X(i), A.Y(v)]); b += linePath(pts, k) + pts.map((p) => dot(p, { accent: k === 0, r: 3.8 })).join(''); });
  cats.forEach((c, i) => {
    const ord = series.map((ser, k) => [ser[i], k]).sort((p, q) => q[0] - p[0]);
    ord.forEach(([v, k], r) => {
      const below = series.length > 1 && r === ord.length - 1 && A.Y(v) + 16 < A.bottom - 2;
      b += text([A.X(i), A.Y(v) + (below ? 15 : -11)], lab(v) + suf, { size: series.length > 1 ? 10 : 12, accent: k === 0 && series.length > 1 });
    });
    b += text([A.X(i), A.bottom + 14], String(c), { size: n > 6 ? 10 : 12 });
  });
  return b;
}
const PSH = [0.6, 0.14, 0.4, 0.06, 0.5, 0.26, 0.7];
/** Pie chart body. vals = percentages (sum 100); labels[i] = sector text; hi = indices to accent. */
function pieBody({ labels, vals, title = '', hi = [], y0 = 0, h = 260 }) {
  let size = 12, mw = Math.max(...labels.map((l) => cw(l, size)));
  let r = Math.min(80, W / 2 - 34 - mw, (h - 60) / 2);
  if (r < 52) { size = 10.5; mw = Math.max(...labels.map((l) => cw(l, size))); r = Math.max(42, Math.min(80, W / 2 - 32 - mw, (h - 60) / 2)); }
  const C = [W / 2, y0 + 22 + (h - 22) / 2], P = (rr, d) => [r1(C[0] + rr * Math.sin((d * Math.PI) / 180)), r1(C[1] - rr * Math.cos((d * Math.PI) / 180))];
  let b = title ? text([8, y0 + 14], title, { anchor: 'start', size: 12 }) : '', a = 0;
  const L = [];
  vals.forEach((v, i) => {
    const a1 = a + v * 3.6, pts = [C];
    for (let d = a; d < a1; d += 4) pts.push(P(r, d));
    pts.push(P(r, a1));
    b += shade(poly(pts, { fill: true, w: 1.4 }), PSH[i % PSH.length]);
    const m = (a + a1) / 2, side = Math.sin((m * Math.PI) / 180) > 1e-6 || (Math.abs(Math.sin((m * Math.PI) / 180)) <= 1e-6 && m < 90) ? 1 : -1;
    L.push({ i, m, side, y: C[1] - (r + 14) * Math.cos((m * Math.PI) / 180) });
    a = a1;
  });
  for (const sd of [1, -1]) {
    const G = L.filter((l) => l.side === sd).sort((p, q) => p.y - q.y), lo = y0 + 30, hiY = y0 + h - 10;
    G.forEach((l, k) => { l.y = Math.max(l.y, lo, k ? G[k - 1].y + 16 : lo); });
    for (let k = G.length - 1; k >= 0; k--) G[k].y = Math.min(G[k].y, k < G.length - 1 ? G[k + 1].y - 16 : hiY);
    for (const l of G) {
      const E = P(r, l.m), lx = r1(C[0] + sd * (r + 24)), ly = r1(l.y), acc = hi.includes(l.i);
      b += path([E, [r1(C[0] + sd * (r + 14)), ly], [r1(lx - sd * 3), ly]], { w: 1, accent: acc });
      b += text([lx, ly], labels[l.i], { anchor: sd > 0 ? 'start' : 'end', size, accent: acc, bold: acc });
    }
  }
  return b;
}
/** Neat table body. Returns { s, h }. '?' cells are accented. */
function tableBody(head, rows, { y0 = 0, title = '', size = 12 } = {}) {
  const all = [head, ...rows];
  let colW = head.map((_, c) => Math.max(...all.map((r) => cw(r[c], size))) + 16), tot = sum(colW);
  if (tot > W - 10) { const k = (W - 10) / tot; colW = colW.map((w) => w * k); size = Math.max(8.5, size * k); tot = W - 10; }
  const x0 = (W - tot) / 2, rh = 24, ty = y0 + (title ? 26 : 6), R = all.length, xs = [x0];
  colW.forEach((w) => xs.push(xs[xs.length - 1] + w));
  let s = title ? text([8, y0 + 14], title, { anchor: 'start', size: 12 }) : '';
  s += shade(poly([[r1(x0), ty], [r1(x0 + tot), ty], [r1(x0 + tot), ty + rh], [r1(x0), ty + rh]], { fill: true, accent: true, w: 1.2 }), 0.22);
  for (let r = 0; r <= R; r++) s += line([r1(x0), ty + r * rh], [r1(x0 + tot), ty + r * rh], { w: r === 0 || r === R || r === 1 ? 1.5 : 0.8 });
  xs.forEach((x) => { s += line([r1(x), ty], [r1(x), ty + R * rh], { w: 0.8 }); });
  all.forEach((row, r) => row.forEach((cell, c) => {
    s += text([r1((xs[c] + xs[c + 1]) / 2), ty + r * rh + rh / 2 + 1], lab(cell), { size, bold: r === 0 || c === 0, accent: isQ(cell) });
  }));
  return { s, h: ty + R * rh + 6 - y0 };
}
const barChart = (o, aria) => svg(barBody(o), aria);
const lineChart = (o, aria) => svg(lineBody(o), aria);
const pieChart = (o, aria) => svg(pieBody(o), aria);
const tableFig = (head, rows, title, aria) => { const t = tableBody(head, rows, { title }); return svg(t.s, aria, W, Math.ceil(t.h)); };

// ---------------- data contexts ----------------
const TOP = [
  { en: 'the sales of a company (₹ crore)', bn: 'একটি কোম্পানির বিক্রি (₹ কোটি)', w: 'sales', wb: 'বিক্রি', wg: 'বিক্রির', ti: 'Sales (₹ crore)', sh: 'Sales' },
  { en: 'the production of a factory (thousand units)', bn: 'একটি কারখানার উৎপাদন (হাজার একক)', w: 'production', wb: 'উৎপাদন', wg: 'উৎপাদনের', ti: 'Production (thousand units)', sh: 'Production' },
  { en: 'the exports of a country (₹ hundred crore)', bn: 'একটি দেশের রপ্তানি (শত কোটি ₹)', w: 'exports', wb: 'রপ্তানি', wg: 'রপ্তানির', ti: 'Exports (₹ hundred crore)', sh: 'Exports' },
  { en: 'the number of students admitted to a college', bn: 'একটি কলেজে ভর্তি ছাত্রসংখ্যা', w: 'admissions', wb: 'ভর্তি', wg: 'ভর্তির', ti: 'Students admitted', sh: 'Admitted' },
];
const KIND = [['table', 'The table gives', 'সারণিতে', 'দেওয়া আছে'], ['bar', 'The bar graph shows', 'বার গ্রাফে', 'দেখানো আছে'], ['line', 'The line graph shows', 'লাইন গ্রাফে', 'দেখানো আছে']];
const years = (n = 5) => { const y0 = ri(2014, 2019); return Array.from({ length: n }, (_, i) => y0 + i); };
const dstr = (Y, V) => Y.map((y, i) => `${y}: ${V[i]}`).join(', ');
const KN = { table: 'Table', bar: 'Bar graph', line: 'Line graph' };
function seriesFig(kind, t, Y, V) {
  const aria = `${KN[kind]} — ${t.ti}: ${dstr(Y, V)}`;
  if (kind === 'table') return tableFig(['Year', ...Y.map(String)], [[t.sh, ...V]], t.ti, aria);
  if (kind === 'bar') return barChart({ cats: Y, series: [V], title: t.ti }, aria);
  return lineChart({ cats: Y, series: [V], title: t.ti }, aria);
}
// question intro without the raw numbers (they are on the figure and in its aria-label)
const intro = (t, Y, V, kinds = KIND) => {
  const k = pick(kinds), span = `${Y[0]}–${Y[Y.length - 1]}`;
  return [`${k[1]} ${t.en} from ${Y[0]} to ${Y[Y.length - 1]}.`, `${k[2]} ${span} সালের ${t.bn} ${k[3]}।`, seriesFig(k[0], t, Y, V)];
};
// [English, Bengali, genitive (-র/-এর), locative (-এ/-য়)]
const PIE = [['Food', 'খাদ্য', 'খাদ্যের', 'খাদ্যে'], ['Rent', 'বাড়িভাড়া', 'বাড়িভাড়ার', 'বাড়িভাড়ায়'], ['Education', 'শিক্ষা', 'শিক্ষার', 'শিক্ষায়'], ['Transport', 'যাতায়াত', 'যাতায়াতের', 'যাতায়াতে'], ['Clothing', 'পোশাক', 'পোশাকের', 'পোশাকে'], ['Savings', 'সঞ্চয়', 'সঞ্চয়ের', 'সঞ্চয়ে']];
const PIEC = [['Salaries', 'বেতন', 'বেতনের', 'বেতনে'], ['Material', 'কাঁচামাল', 'কাঁচামালের', 'কাঁচামালে'], ['Transport', 'পরিবহন', 'পরিবহনের', 'পরিবহনে'], ['Advertising', 'বিজ্ঞাপন', 'বিজ্ঞাপনের', 'বিজ্ঞাপনে'], ['Taxes', 'কর', 'করের', 'করে'], ['Research', 'গবেষণা', 'গবেষণার', 'গবেষণায়']];
const PIECTX = [
  { en: "a family's monthly expenditure", bn: 'একটি পরিবারের মাসিক খরচ', ti: 'Monthly expenditure', C: PIE },
  { en: "a company's annual expenditure", bn: 'একটি কোম্পানির বার্ষিক খরচ', ti: 'Annual expenditure', C: PIEC },
];
// six shares, multiples of 5, summing to 100
const pieP = () => { const p = Array(6).fill(5); for (let k = 0; k < 14; k++) p[ri(0, 5)] += 5; return p; };
const near = (b) => ri(Math.max(2, Math.round((b * 0.6) / 5)), Math.round((b * 1.6) / 5)) * 5;
const pv = (p, deg) => (deg ? `${f(3.6 * p)}°` : `${p}%`);
/** Pie figure for a context; deg = label sectors in degrees, hi = asked sectors (accented). */
const ctxPie = (ctx, p, deg, hi = [], title = ctx.ti) => pieChart({ labels: ctx.C.map((c, i) => `${c[0]} ${pv(p[i], deg)}`), vals: p, title: `${title}${deg ? ' (central angles)' : ''}`, hi }, `Pie chart — ${title}: ${ctx.C.map((c, i) => `${c[0]} ${pv(p[i], deg)}`).join(', ')}`);
const GCTX = [
  { en: 'the production (thousand tonnes) of two companies', bn: 'দুই কোম্পানির উৎপাদন (হাজার টন)', ti: 'Production (thousand tonnes)', w: 'production', wb: 'উৎপাদনের' },
  { en: 'the sales (₹ crore) of two companies', bn: 'দুই কোম্পানির বিক্রি (₹ কোটি)', ti: 'Sales (₹ crore)', w: 'sales', wb: 'বিক্রির' },
  { en: 'the number of cars (hundreds) sold by two dealers', bn: 'দুই ডিলারের গাড়ি বিক্রি (শত)', ti: 'Cars sold (hundreds)', w: 'cars sold', wb: 'গাড়ি বিক্রির' },
];
const PAIRS = [['A', 'B'], ['P', 'Q'], ['X', 'Y']];
const RTS = [[1, 1], [2, 3], [3, 2], [1, 3], [3, 1], [3, 5], [5, 3], [1, 4], [4, 1], [2, 1], [1, 2], [3, 4], [4, 3]];
const twoFig = (g, nm, Y, A, B, kind = 'bar') => {
  const aria = `${kind === 'bar' ? 'Grouped bar graph' : 'Line graph'} — ${g.ti}: ${nm[0]} ${dstr(Y, A)}; ${nm[1]} ${dstr(Y, B)}`;
  const o = { cats: Y, series: [A, B], names: nm, title: g.ti };
  return kind === 'bar' ? barChart(o, aria) : lineChart(o, aria);
};

const types = [
  {
    id: 'pct', lvl: 1, bn: 'শতকরা বৃদ্ধি / হ্রাস',
    gen() {
      const t = pick(TOP), Y = years(), i = ri(0, 3), j = ri(i + 1, 4), b = ri(2, 15) * 20, p = pick([10, 20, 25, 30, 40, 50, 60, 75]), up = Math.random() < 0.65;
      const V = Y.map(() => near(b)); V[i] = b; V[j] = (b * (up ? 100 + p : 100 - p)) / 100;
      const d = Math.abs(V[j] - b), [qe, qb, fig] = intro(t, Y, V);
      return mk({
        en: `${qe} By what percent did the ${t.w} ${up ? 'increase' : 'decrease'} from ${Y[i]} to ${Y[j]}?`,
        bn: `${qb} ${Y[i]} থেকে ${Y[j]}-এ ${t.wb} শতকরা কত ${up ? 'বাড়ল' : 'কমল'}?`,
        ans: p, unit: '%', wrong: [(d / V[j]) * 100, d, 100 - p], fig,
        steps: [`${Y[i]}: ${b}, ${Y[j]}: ${V[j]}`, `পরিবর্তন = ${Math.max(b, V[j])} − ${Math.min(b, V[j])} = ${d}`, `শতকরা ${up ? 'বৃদ্ধি' : 'হ্রাস'} = ${d} ÷ ${b} × 100`, `= ${p}%`],
        trick: `ভগ্নাংশে ভাবো: ${d}/${b} = ${rat(d, b).replace(' : ', '/')} → সরাসরি % (1/4 = 25%, 3/5 = 60%)। শুধু দুই বছরের দুটো বার দেখো, বাকি গ্রাফ উপেক্ষা।`,
      });
    },
  },
  {
    id: 'avg', lvl: 1, bn: 'গড় নির্ণয়',
    gen() {
      const t = pick(TOP), Y = years(), V = Y.map(() => ri(4, 40) * 5), all = Math.random() < 0.5;
      const s = all ? 0 : ri(0, 2), idx = all ? [0, 1, 2, 3, 4] : [s, s + 1, s + 2];
      if (!all) { const r = sum(idx.map((k) => V[k])) % 3; if (r) V[idx[2]] += 3 - r; }
      const sel = idx.map((k) => V[k]), S = sum(sel), A = S / idx.length, [qe, qb, fig] = intro(t, Y, V);
      const span = all ? `all the years` : `the years ${Y[idx[0]]} to ${Y[idx[2]]}`;
      return mk({
        en: `${qe} Find the average ${t.w} per year over ${span}.`,
        bn: `${qb} ${all ? 'সব বছর মিলিয়ে' : `${Y[idx[0]]} থেকে ${Y[idx[2]]} পর্যন্ত`} বছরপ্রতি গড় ${t.wb} কত?`,
        ans: A, wrong: [S / (idx.length - 1), S / (idx.length + 1), [...sel].sort((a, b) => a - b)[Math.floor(sel.length / 2)]], fig,
        steps: [`যোগফল = ${sel.join(' + ')} = ${S}`, `বছর = ${idx.length}টি`, `গড় = ${S} ÷ ${idx.length} = ${f(A)}`],
        trick: 'Assumed mean: মাঝামাঝি একটা মান ধরে শুধু বিচ্যুতি (+/−) যোগ করে ÷ n — বড় যোগফল লাগে না।',
      });
    },
  },
  {
    id: 'ratio', lvl: 1, bn: 'দুই বছরের অনুপাত',
    gen() {
      const t = pick(TOP), Y = years();
      let V; do { V = Y.map(() => ri(4, 40) * 5); } while (new Set(V).size < 5);
      const i = ri(0, 4); let j; do { j = ri(0, 4); } while (j === i);
      const ans = rat(V[i], V[j]), [qe, qb, fig] = intro(t, Y, V);
      const wrong = [rat(V[j], V[i]), ...shuffle([0, 1, 2, 3, 4].filter((k) => k !== i && k !== j)).flatMap((k) => [rat(V[i], V[k]), rat(V[k], V[j])])].filter((w) => w !== ans);
      return mkS({
        en: `${qe} What is the ratio of the ${t.w} in ${Y[i]} to that in ${Y[j]}?`,
        bn: `${qb} ${Y[i]} ও ${Y[j]} সালের ${t.wg} অনুপাত (${Y[i]} : ${Y[j]}) কত?`,
        ans, wrong, fig,
        steps: [`${Y[i]}: ${V[i]}, ${Y[j]}: ${V[j]}`, `অনুপাত = ${V[i]} : ${V[j]}`, `গ.সা.গু. ${gcd(V[i], V[j])} দিয়ে ভাগ করে = ${ans}`],
        trick: 'বিকল্প বাছাই: প্রথম বছরের বার বড় হলে অনুপাতের প্রথম পদ বড় — উল্টো অনুপাত সঙ্গে সঙ্গে বাদ।',
      });
    },
  },
  {
    id: 'pdeg', lvl: 1, bn: 'পাই চার্টে কেন্দ্রীয় কোণ',
    gen() {
      const ctx = pick(PIECTX), C = ctx.C, p = pieP(), k = ri(0, 5); let o; do { o = ri(0, 5); } while (o === k);
      const v = ri(0, 2), dif = v === 2 && p[k] !== p[o];
      const [hi, lo] = p[k] >= p[o] ? [k, o] : [o, k];
      const fig = ctxPie(ctx, p, false, v ? [k, o] : [k]);
      const head = `The pie chart shows the percentage distribution of ${ctx.en}.`, headB = `পাই চার্টে ${ctx.bn}-এর শতকরা বণ্টন দেখানো আছে।`;
      if (dif) {
        const ans = 3.6 * (p[hi] - p[lo]);
        return mk({
          en: `${head} By how many degrees does the central angle of ${C[hi][0]} exceed that of ${C[lo][0]}?`,
          bn: `${headB} ${C[hi][2]} কেন্দ্রীয় কোণ ${C[lo][2]} কোণের চেয়ে কত ডিগ্রি বেশি?`,
          ans, unit: '°', wrong: [p[hi] - p[lo], 3.6 * p[hi], 3 * (p[hi] - p[lo])], fig,
          steps: [`শতাংশের পার্থক্য = ${p[hi]}% − ${p[lo]}% = ${p[hi] - p[lo]}%`, '1% = 3.6°', `${p[hi] - p[lo]} × 3.6°`, `= ${f(ans)}°`],
          trick: 'আলাদা দুটো কোণ নয় — শতাংশের পার্থক্য × 3.6 এক ধাপে।',
        });
      }
      const two = v >= 1, val = two ? p[k] + p[o] : p[k];
      return mk({
        en: `${head} What is the central angle of the sector for ${two ? `${C[k][0]} and ${C[o][0]} together` : C[k][0]}?`,
        bn: `${headB} ${two ? `${C[k][1]} ও ${C[o][1]} মিলিয়ে` : `${C[k][2]} অংশের`} কেন্দ্রীয় কোণ কত?`,
        ans: 3.6 * val, unit: '°', wrong: [3 * val, 3.6 * (two ? p[k] : p[o]), 360 - 3.6 * val], fig,
        steps: ['পুরো বৃত্ত = 360° = 100%', 'তাই 1% = 3.6°', `${two ? `${p[k]}% + ${p[o]}% = ${val}%` : `${C[k][1]} = ${val}%`} → ${val} × 3.6°`, `= ${f(3.6 * val)}°`],
        trick: '10% = 36° জেনে ভাঙো: 35% = 3.5 × 36 = 126°; 5% = 18°, 25% = 90° মুখস্থ।',
      });
    },
  },
  {
    id: 'pamt', lvl: 2, bn: 'পাই চার্ট (ডিগ্রি) থেকে টাকা',
    gen() {
      const ctx = pick(PIECTX), C = ctx.C, p = pieP(), T = ri(2, 60) * 1000, k = ri(0, 5), o = (k + ri(1, 5)) % 6, diff = Math.random() < 0.4 && p[k] !== p[o];
      const amt = (i) => (p[i] * T) / 100, ttl = `${ctx.ti}: ₹${f(T)}`;
      const head = `The pie chart shows ${ctx.en} of ₹${f(T)} (central angles).`, headB = `পাই চার্টে ${ctx.bn} ₹${f(T)}-এর বণ্টন (কেন্দ্রীয় কোণ) দেখানো আছে।`;
      if (diff) {
        const [hi, lo] = p[k] > p[o] ? [k, o] : [o, k], d = amt(hi) - amt(lo);
        return mk({
          en: `${head} How much more is spent on ${C[hi][0]} than on ${C[lo][0]}?`,
          bn: `${headB} ${C[lo][3]} যা খরচ হয়, ${C[hi][3]} তার চেয়ে কত টাকা বেশি খরচ হয়?`,
          ans: d, pre: '₹', wrong: [amt(hi), ((3.6 * (p[hi] - p[lo])) * T) / 100, d * 2], fig: ctxPie(ctx, p, true, [hi, lo], ttl),
          steps: [`কোণের পার্থক্য = ${f(3.6 * p[hi])}° − ${f(3.6 * p[lo])}° = ${f(3.6 * (p[hi] - p[lo]))}°`, `টাকা = ${f(3.6 * (p[hi] - p[lo]))}/360 × ${f(T)}`, `= ₹${f(d)}`],
          trick: 'কোণের পার্থক্য ÷ 3.6 = শতাংশের পার্থক্য; তারপর মোটের ততো % — এক লাইনে।',
        });
      }
      return mk({
        en: `${head} How much is spent on ${C[k][0]}?`,
        bn: `${headB} ${C[k][3]} কত খরচ হয়?`,
        ans: amt(k), pre: '₹', wrong: [(3.6 * p[k] * T) / 100, amt(o), (3.6 * p[k] * T) / 1000], fig: ctxPie(ctx, p, true, [k], ttl),
        steps: [`${C[k][2]} কোণ = ${f(3.6 * p[k])}°`, `অংশ = ${f(3.6 * p[k])}/360 = ${p[k]}%`, `খরচ = ${f(T)} × ${p[k]}/100`, `= ₹${f(amt(k))}`],
        trick: 'ভগ্নাংশে: 90° = 1/4, 72° = 1/5, 60° = 1/6, 45° = 1/8, 36° = 1/10 — মোটকে সরাসরি ভাগ।',
      });
    },
  },
  {
    id: 'growth', lvl: 2, bn: 'সর্বোচ্চ বৃদ্ধির হার কোন বছরে',
    gen() {
      const t = pick(TOP), Y = years();
      let V, g, best;
      do {
        V = [ri(6, 30) * 5]; for (let k = 1; k < 5; k++) V.push(Math.max(10, V[k - 1] + ri(-4, 10) * 5));
        g = [1, 2, 3, 4].map((k) => ((V[k] - V[k - 1]) / V[k - 1]) * 100);
        best = g.indexOf(Math.max(...g));
      } while ([...g].sort((a, b) => b - a)[1] > g[best] - 2 || g[best] <= 0);
      const ab = [1, 2, 3, 4].map((k) => V[k] - V[k - 1]), [qe, qb, fig] = intro(t, Y, V, KIND.slice(1)), ans = String(Y[best + 1]);
      return mkS({
        en: `${qe} ${pick([`In which year was the percentage increase in ${t.w} over the previous year the highest?`, `Which year recorded the highest percentage growth in ${t.w} over the previous year?`, `In which year did the ${t.w} grow at the fastest rate compared with the previous year?`])}`,
        bn: `${qb} কোন বছরে আগের বছরের তুলনায় ${t.wg} শতকরা বৃদ্ধি সবচেয়ে বেশি?`,
        ans, wrong: [String(Y[ab.indexOf(Math.max(...ab)) + 1]), ...Y.slice(1).map(String)], fig,
        steps: [...[1, 2, 3, 4].map((k) => `${Y[k]}: (${V[k]} − ${V[k - 1]}) ÷ ${V[k - 1]} × 100 = ${g[k - 1] < 0 ? '−' + f(-g[k - 1]) : f(g[k - 1])}%`), `সবচেয়ে বেশি ${f(g[best])}% → ${ans}`],
        trick: 'পুরো % না করে নতুন/পুরনো অনুপাত তুলনা করো (a/b > c/d ⇔ ad > bc); গ্রাফে খাড়া ঢাল ≠ বেশি %, ছোট ভিত্তি দেখো।',
      });
    },
  },
  {
    id: 'twoco', lvl: 2, bn: 'দুই কোম্পানির তুলনা',
    gen() {
      const Y = years(), g = pick(GCTX), nm = pick(PAIRS);
      let A, B, D, mx;
      do {
        A = Y.map(() => ri(6, 40) * 5); B = Y.map(() => ri(6, 40) * 5);
        D = A.map((a, i) => Math.abs(a - B[i])); mx = Math.max(...D);
      } while (D.filter((d) => d === mx).length > 1 || A.some((a, i) => a === B[i]));
      const head = `The bar graph shows ${g.en}, ${nm[0]} and ${nm[1]}, from ${Y[0]} to ${Y[4]}.`, headB = `বার গ্রাফে ${Y[0]}–${Y[4]} সালে ${g.bn} (${nm[0]} ও ${nm[1]}) দেখানো আছে।`, fig = twoFig(g, nm, Y, A, B);
      if (Math.random() < 0.5) {
        const k = D.indexOf(mx), ans = String(Y[k]);
        return mkS({
          en: `${head} In which year was the difference between ${nm[0]} and ${nm[1]} the maximum?`,
          bn: `${headB} কোন বছরে ${nm[0]} ও ${nm[1]}-র ${g.wb} পার্থক্য সবচেয়ে বেশি?`,
          ans, wrong: shuffle(Y.filter((_, i) => i !== k).map(String)), fig,
          steps: [`প্রতি বছরে |${nm[0]} − ${nm[1]}| বের করো`, `পার্থক্য: ${Y.map((y, i) => `${y}: ${D[i]}`).join(', ')}`, `সর্বোচ্চ পার্থক্য ${mx}`, `উত্তর: ${ans}`],
          trick: 'গ্রাফে চোখে দেখো কোন জোড়া বারের মাথার ফাঁক সবচেয়ে বড় — শুধু সেই 1–2টা বছরের বিয়োগ করো।',
        });
      }
      const SA = sum(A), SB = sum(B), ans = rat(SA, SB), val = SA / SB;
      const cands = [rat(SB, SA), rat(SA - A[4], SB - B[4]), rat(SA - A[0], SB - B[0]), rat(A[4], B[4]), rat(SA + 5, SB), rat(SA, SB + 5)];
      const wrong = cands.filter((c) => { const [x, y] = c.split(' : ').map(Number); return Math.abs(x / y - val) > 1e-9; });
      return mkS({
        en: `${head} What is the ratio of the total of ${nm[0]} to that of ${nm[1]} over the five years?`,
        bn: `${headB} পাঁচ বছরে ${nm[0]}-র মোট ও ${nm[1]}-র মোটের অনুপাত কত?`,
        ans, wrong, fig,
        steps: [`${nm[0]}-র মোট = ${A.join(' + ')} = ${SA}`, `${nm[1]}-র মোট = ${B.join(' + ')} = ${SB}`, `অনুপাত = ${SA} : ${SB} = ${ans}`],
        trick: 'সব মান 5 দিয়ে ভাগ করে যোগ করো (অনুপাত বদলায় না); অথবা শুধু বছরভিত্তিক পার্থক্য (A − B) যোগ করে মোটের পার্থক্য পাও।',
      });
    },
  },
  {
    id: 'lpct', lvl: 2, bn: 'এক বছর অন্য বছরের কত শতাংশ',
    gen() {
      const t = pick(TOP), Y = years(), i = ri(0, 4); let j; do { j = ri(0, 4); } while (j === i);
      const b = ri(2, 12) * 20, p = pick([25, 40, 60, 75, 80, 120, 125, 140, 150, 175, 200]);
      const V = Y.map(() => near(b)); V[j] = b; V[i] = (b * p) / 100;
      const [qe, qb, fig] = intro(t, Y, V);
      return mk({
        en: `${qe} The ${t.w} in ${Y[i]} were what percent of the ${t.w} in ${Y[j]}?`,
        bn: `${qb} ${Y[i]} সালের ${t.wb}, ${Y[j]} সালের ${t.wg} কত শতাংশ?`,
        ans: p, unit: '%', wrong: [(b / V[i]) * 100, Math.abs(p - 100), p + 10], fig,
        steps: [`${Y[i]}: ${V[i]}, ${Y[j]}: ${b}`, `শতাংশ = ${V[i]} ÷ ${b} × 100`, `= ${p}%`],
        trick: `আগে আন্দাজ: ${Y[i]}-এর বার ${Y[j]}-এর চেয়ে ${p > 100 ? 'উঁচু → উত্তর 100%-এর বেশি' : 'নিচু → উত্তর 100%-এর কম'}; তারপর ভগ্নাংশ সরল করে %।`,
      });
    },
  },
  {
    id: 'stream', lvl: 3, bn: 'বহু-স্তম্ভ সারণি',
    gen() {
      const Y = years(3), S = [['Arts', 'কলা'], ['Science', 'বিজ্ঞান'], ['Commerce', 'বাণিজ্য']], inst = pick([['college', 'কলেজের'], ['school', 'স্কুলের'], ['university', 'বিশ্ববিদ্যালয়ের']]);
      const v = ri(0, 1), k = ri(0, 2);
      const T = Y.map(() => pick([200, 250, 400, 500, 1000]));
      const M = T.map((tt) => { const a = ri(Math.round(tt * 0.2), Math.round(tt * 0.45)), b = ri(Math.round(tt * 0.2), Math.round(tt * 0.45)); return [a, b, tt - a - b]; });
      let ans, steps, en, bn, wrong, trick;
      if (v === 0) {
        const y = ri(0, 2), x = M[y][k], tt = T[y];
        ans = (x / tt) * 100;
        en = `In ${Y[y]}, what percent of the students were in ${S[k][0]}?`;
        bn = `${Y[y]}-এ মোট ছাত্রের কত শতাংশ ${S[k][1]} বিভাগে ছিল?`;
        wrong = [(x / sum(M.map((r) => r[k]))) * 100, (M[y][(k + 1) % 3] / tt) * 100, (x / (tt - x)) * 100];
        steps = [`${Y[y]}-এ মোট = ${M[y].join(' + ')} = ${tt}`, `${S[k][1]} = ${x}`, `শতাংশ = ${x} ÷ ${tt} × 100 = ${f(ans)}%`];
        trick = 'সারির মোট (row total) হর — মোট প্রায়ই 200/250/500/1000, তাই x ÷ মোট মুখে মুখে % হয় (÷ 2, × 0.4, ÷ 5, ÷ 10)।';
      } else {
        const b = ri(3, 12) * 20, p = pick([10, 20, 25, 30, 40, 50, 60]);
        M[0][k] = b; M[2][k] = (b * (100 + p)) / 100; ans = p;
        en = `By what percent did the number of ${S[k][0]} students increase from ${Y[0]} to ${Y[2]}?`;
        bn = `${Y[0]} থেকে ${Y[2]}-এ ${S[k][1]} বিভাগের ছাত্রসংখ্যা শতকরা কত বাড়ল?`;
        const d = M[2][k] - b;
        wrong = [(d / M[2][k]) * 100, p / 2, d];
        steps = [`${Y[0]}: ${b}, ${Y[2]}: ${M[2][k]}`, `বৃদ্ধি = ${M[2][k]} − ${b} = ${d}`, `শতকরা বৃদ্ধি = ${d} ÷ ${b} × 100 = ${p}%`];
        trick = 'শুধু একটা কলামের প্রথম ও শেষ ঘর; বৃদ্ধি/পুরনো ভগ্নাংশ (যেমন 48/160 = 3/10) থেকে সরাসরি %।';
      }
      const tab = Y.map((y, i) => `${y} — ${S.map((s, j) => `${s[0]}: ${M[i][j]}`).join(', ')}`).join('; ');
      const fig = tableFig(['Year', ...S.map((s) => s[0])], Y.map((y, i) => [String(y), ...M[i]]), `Students in a ${inst[0]} by stream`, `Table — students by stream: ${tab}`);
      return mk({
        en: `The table shows the number of students in three streams of a ${inst[0]} from ${Y[0]} to ${Y[2]}. ${en}`,
        bn: `সারণিতে একটি ${inst[1]} তিন বিভাগের ছাত্রসংখ্যা (${Y[0]}–${Y[2]}) দেওয়া আছে। ${bn}`,
        ans, unit: '%', wrong, steps, fig, trick,
      });
    },
  },
  {
    id: 'prel', lvl: 3, bn: 'পাই চার্ট: এক খাত থেকে অন্য খাত',
    gen() {
      const ctx = pick(PIECTX), C = ctx.C, p = pieP(), k = ri(0, 5); let o; do { o = ri(0, 5); } while (p[o] === p[k]);
      const m = ri(2, 60) * 10, K = p[k] * m, total = Math.random() < 0.5;
      return mk({
        en: `The pie chart shows the percentage distribution of ${ctx.en}. If ₹${f(K)} is spent on ${C[k][0]}, find ${total ? 'the total expenditure' : `the amount spent on ${C[o][0]}`}.`,
        bn: `পাই চার্টে ${ctx.bn}-এর শতকরা বণ্টন দেখানো আছে। ${C[k][3]} খরচ ₹${f(K)} হলে ${total ? 'মোট খরচ' : `${C[o][3]} খরচ`} কত?`,
        ans: total ? 100 * m : p[o] * m, pre: '₹', wrong: total ? [K * p[k], (K * 100) / (100 - p[k]), 100 * m + K] : [(K * p[k]) / p[o], 100 * m, K + (p[o] - p[k]) * 10],
        fig: ctxPie(ctx, p, false, total ? [k] : [k, o]),
        steps: [`${p[k]}% = ₹${f(K)}`, `1% = ${f(K)} ÷ ${p[k]} = ₹${f(m)}`, total ? `100% = ${f(m)} × 100 = ₹${f(100 * m)}` : `${C[o][1]} ${p[o]}% = ${f(m)} × ${p[o]} = ₹${f(p[o] * m)}`],
        trick: `সরাসরি অনুপাত: উত্তর = ${f(K)} × ${total ? 100 : p[o]}/${p[k]} — মোট বের করার দরকার নেই।`,
      });
    },
  },
  {
    id: 'miss', lvl: 3, bn: 'গড় থেকে অনুপস্থিত মান',
    gen() {
      const t = pick(TOP), Y = years(), V = Y.map(() => ri(4, 40) * 5), k = ri(0, 4), S = sum(V), A = S / 5;
      const shown = V.map((x, i) => (i === k ? '?' : x));
      const [qe, qb, fig] = intro(t, Y, shown, KIND.slice(0, 2));
      return mk({
        en: `${qe} The value for ${Y[k]} is missing. If the average over the five years is ${f(A)}, find the value for ${Y[k]}.`,
        bn: `${qb} ${Y[k]}-এর মান দেওয়া নেই। পাঁচ বছরের গড় ${f(A)} হলে ${Y[k]}-এর মান কত?`,
        ans: V[k], wrong: [A, 4 * A - (S - V[k]), V[k] + 10], fig,
        steps: [`পাঁচ বছরের মোট = ${f(A)} × 5 = ${f(S)}`, `বাকি চার বছরের যোগফল = ${V.filter((_, i) => i !== k).join(' + ')} = ${S - V[k]}`, `${Y[k]} = ${f(S)} − ${S - V[k]} = ${V[k]}`],
        trick: 'বিচ্যুতি পদ্ধতি: জানা মানগুলোর গড় থেকে বিচ্যুতি (+/−) যোগফল শূন্য হতে হবে → ? = গড় − (বাকিদের বিচ্যুতির যোগফল)।',
      });
    },
  },
  {
    id: 'pdegpct', lvl: 1, bn: 'পাই চার্ট: ডিগ্রি থেকে শতাংশ',
    gen() {
      const ctx = pick(PIECTX), C = ctx.C, p = pieP(), k = ri(0, 5); let o; do { o = ri(0, 5); } while (o === k);
      const head = `The pie chart shows ${ctx.en} as central angles.`, headB = `পাই চার্টে ${ctx.bn} কেন্দ্রীয় কোণে দেখানো আছে।`;
      const v = ri(0, 2);
      if (v === 2 && p[k] !== p[o]) {
        const [hi, lo] = p[k] > p[o] ? [k, o] : [o, k], ans = ((p[hi] - p[lo]) / p[lo]) * 100;
        if (ok2(ans)) {
          return mk({
            en: `${head} By what percent is the expenditure on ${C[hi][0]} more than that on ${C[lo][0]}?`,
            bn: `${headB} ${C[lo][3]} খরচের চেয়ে ${C[hi][3]} খরচ শতকরা কত বেশি?`,
            ans, unit: '%', wrong: [p[hi] - p[lo], ((p[hi] - p[lo]) / p[hi]) * 100, 3.6 * (p[hi] - p[lo])], fig: ctxPie(ctx, p, true, [hi, lo]),
            steps: [`কোণের অনুপাতই খরচের অনুপাত`, `পার্থক্য = ${f(3.6 * p[hi])}° − ${f(3.6 * p[lo])}° = ${f(3.6 * (p[hi] - p[lo]))}°`, `শতকরা বেশি = ${f(3.6 * (p[hi] - p[lo]))} ÷ ${f(3.6 * p[lo])} × 100`, `= ${f(ans)}%`],
            trick: 'কোণ দিয়েই অনুপাত: (বড় − ছোট)/ছোট × 100 — টাকা বা শতাংশে রূপান্তরের দরকার নেই।',
          });
        }
      }
      const two = v === 1, val = two ? p[k] + p[o] : p[k], deg = 3.6 * val;
      return mk({
        en: `${head} What percent of the total expenditure is spent on ${two ? `${C[k][0]} and ${C[o][0]} together` : C[k][0]}?`,
        bn: `${headB} মোট খরচের কত শতাংশ ${two ? `${C[k][1]} ও ${C[o][1]} মিলিয়ে` : C[k][3]} খরচ হয়?`,
        ans: val, unit: '%', wrong: [deg / 3, 100 - val, (deg / 360) * 10], fig: ctxPie(ctx, p, true, two ? [k, o] : [k]),
        steps: [two ? `মোট কোণ = ${f(3.6 * p[k])}° + ${f(3.6 * p[o])}° = ${f(deg)}°` : `কোণ = ${f(deg)}°`, '360° = 100%, তাই শতাংশ = কোণ ÷ 3.6', `= ${f(deg)} ÷ 3.6`, `= ${f(val)}%`],
        trick: 'কোণ ÷ 3.6 = কোণ × 5/18: 18° = 5%, 36° = 10%, 54° = 15%, 72° = 20%, 90° = 25%।',
      });
    },
  },
  {
    id: 'abovavg', lvl: 1, bn: 'গড়ের চেয়ে বেশি কত বছর',
    gen() {
      const t = pick(TOP), y0 = ri(2012, 2018), Y = Array.from({ length: 6 }, (_, i) => y0 + i);
      let V, A, c;
      do { V = Y.map(() => ri(4, 40) * 5); const r = (sum(V) / 5) % 6; if (r) V[ri(0, 5)] += 5 * (6 - r); A = sum(V) / 6; c = V.filter((x) => x > A).length; } while (V.includes(A) || c === 0 || c === 6);
      const below = 6 - c, [qe, qb, fig] = intro(t, Y, V);
      const less = Math.random() < 0.35;
      return mk({
        en: `${qe} In how many years was the ${t.w} ${less ? 'below' : 'above'} the average of the six years?`,
        bn: `${qb} কত বছরে ${t.wb} ছয় বছরের গড়ের চেয়ে ${less ? 'কম' : 'বেশি'} ছিল?`,
        ans: less ? below : c, wrong: [less ? c : below, (less ? below : c) + 1, (less ? below : c) - 1], fig,
        steps: [`মোট = ${V.join(' + ')} = ${sum(V)}`, `গড় = ${sum(V)} ÷ 6 = ${f(A)}`, `গড়ের ${less ? 'কম' : 'বেশি'}: ${Y.filter((_, i) => (less ? V[i] < A : V[i] > A)).map((y) => `${y} (${V[Y.indexOf(y)]})`).join(', ')}`, `= ${less ? below : c}টি বছর`],
        trick: 'গ্রাফে গড়ের সমান একটা আনুভূমিক রেখা কল্পনা করো — তার উপরের/নিচের বার গোনো; সীমানার কাছের বারগুলোই শুধু হিসাব করে মেলাও।',
      });
    },
  },
  {
    id: 'ie', lvl: 2, bn: 'আয়-ব্যয় ও লাভ % (লাইন গ্রাফ)',
    gen() {
      const Y = years(), v = ri(0, 3), P = shuffle([10, 20, 25, 30, 40, 50, 60, 75]).slice(0, 5), k = ri(0, 4);
      let o; do { o = ri(0, 4); } while (o === k || P[o] === P[k]);
      const pl = dstr(Y, P.map((x) => x + '%'));
      if (v === 0) {
        const E = Y.map(() => ri(3, 30) * 20), I = E.map((e, i) => (e * (100 + P[i])) / 100), line2 = Math.random() < 0.6;
        const g = { ti: 'Income & Expenditure (₹ lakh)' }, nm = ['Income', 'Expenditure'];
        const fig = line2 ? twoFig(g, nm, Y, I, E, 'line') : tableFig(['Year', 'Income', 'Expenditure'], Y.map((y, i) => [String(y), I[i], E[i]]), g.ti, `Table — income and expenditure (₹ lakh): ${Y.map((y, i) => `${y}: I ${I[i]}, E ${E[i]}`).join('; ')}`);
        return mk({
          en: `The ${line2 ? 'line graph' : 'table'} gives the income and expenditure of a company (₹ lakh) from ${Y[0]} to ${Y[4]}. What was the profit percentage in ${Y[k]}? (Profit% = (Income − Expenditure)/Expenditure × 100)`,
          bn: `${line2 ? 'লাইন গ্রাফে' : 'সারণিতে'} ${Y[0]}–${Y[4]} সালে একটি কোম্পানির আয় ও ব্যয় (₹ লাখ) দেওয়া আছে। ${Y[k]}-এ লাভ শতাংশ কত? (Profit% = (I − E)/E × 100)`,
          ans: P[k], unit: '%', wrong: [((I[k] - E[k]) / I[k]) * 100, I[k] - E[k], P[o]], fig,
          steps: [`${Y[k]}: I = ${I[k]}, E = ${E[k]}`, `লাভ = ${I[k]} − ${E[k]} = ${I[k] - E[k]}`, `Profit% = ${I[k] - E[k]} ÷ ${E[k]} × 100`, `= ${P[k]}%`],
          trick: `I/E অনুপাত থেকে সরাসরি: ${I[k]}/${E[k]} = ${f(I[k] / E[k])} → লাভ ${P[k]}%। হর ব্যয় (E) — আয় দিয়ে ভাগ করা বিকল্পটা ফাঁদ।`,
        });
      }
      const E = ri(5, 60) * 20, I = (E * (100 + P[k])) / 100;
      const fig = lineChart({ cats: Y, series: [P], title: 'Profit % (on expenditure)', suf: '%' }, `Line graph — profit percent of a company: ${pl}`);
      const hd = `The line graph shows the percent profit of a company from ${Y[0]} to ${Y[4]} (Profit% = (Income − Expenditure)/Expenditure × 100).`, hdB = `লাইন গ্রাফে ${Y[0]}–${Y[4]} সালে একটি কোম্পানির শতকরা লাভ দেখানো আছে (Profit% = (আয় − ব্যয়)/ব্যয় × 100)।`;
      if (v === 1) {
        return mk({
          en: `${hd} If the expenditure in ${Y[k]} was ₹${f(E)} lakh, what was the income in that year?`,
          bn: `${hdB} ${Y[k]}-এ ব্যয় ₹${f(E)} লাখ হলে ওই বছর আয় কত?`,
          ans: I, pre: '₹', unit: ' লাখ', wrong: [(E * 100) / (100 - P[k]), (E * P[k]) / 100, (E * (100 + P[o])) / 100], fig,
          steps: [`${Y[k]}-এ লাভ ${P[k]}%`, `Income = E × (100 + P%) ÷ 100`, `= ${f(E)} × ${100 + P[k]} ÷ 100`, `= ₹${f(I)} লাখ`],
          trick: `গুণক পদ্ধতি: ${P[k]}% লাভ মানে I = E × ${(100 + P[k]) / 100} — এক গুণেই উত্তর।`,
        });
      }
      if (v === 2) {
        return mk({
          en: `${hd} If the income in ${Y[k]} was ₹${f(I)} lakh, what was the expenditure in that year?`,
          bn: `${hdB} ${Y[k]}-এ আয় ₹${f(I)} লাখ হলে ওই বছর ব্যয় কত?`,
          ans: E, pre: '₹', unit: ' লাখ', wrong: [(I * (100 - P[k])) / 100, I - (E * P[o]) / 100, (I * 100) / (100 + P[o])], fig,
          steps: [`Income = E × (100 + ${P[k]}) ÷ 100`, `E = I × 100 ÷ ${100 + P[k]}`, `= ${f(I)} × 100 ÷ ${100 + P[k]}`, `= ₹${f(E)} লাখ`],
          trick: `E = I ÷ ${(100 + P[k]) / 100}; ভগ্নাংশে ${rat(100, 100 + P[k]).replace(' : ', '/')} × I — আয় থেকে ${P[k]}% বাদ দেওয়া ফাঁদ।`,
        });
      }
      const g = gcd(100 + P[k], 100 + P[o]), ans = `${(100 + P[k]) / g} : ${(100 + P[o]) / g}`, g2 = gcd(P[k], P[o]);
      return mkS({
        en: `${hd} If the expenditures in ${Y[k]} and ${Y[o]} were equal, find the ratio of the incomes in ${Y[k]} and ${Y[o]}.`,
        bn: `${hdB} ${Y[k]} ও ${Y[o]}-এ ব্যয় সমান হলে ওই দুই বছরের আয়ের অনুপাত কত?`,
        ans, wrong: ratW(ans, [`${P[k] / g2} : ${P[o] / g2}`, rat(100 - P[k], 100 - P[o]), `${(100 + P[o]) / g} : ${(100 + P[k]) / g}`]), fig,
        steps: [`ব্যয় দুই বছরেই E ধরি`, `${Y[k]}: আয় = E × ${100 + P[k]}/100, ${Y[o]}: আয় = E × ${100 + P[o]}/100`, `অনুপাত = ${100 + P[k]} : ${100 + P[o]}`, `= ${ans}`],
        trick: 'E = 100 ধরে নাও: আয় = 100 + P — অনুপাত সরাসরি (100 + P₁) : (100 + P₂)।',
      });
    },
  },
  {
    id: 'exceed', lvl: 2, bn: 'মোট মানে শতকরা বেশি / কম',
    gen() {
      const Y = years(), g = pick(GCTX), nm = pick(PAIRS);
      let A, Bv, SA, SB, p;
      do {
        Bv = Y.map(() => ri(6, 40) * 5); SB = sum(Bv); p = pick([10, 20, 25, 40, 50]); SA = (SB * (100 + p)) / 100;
        A = Y.slice(0, 4).map(() => ri(6, 40) * 5); A.push(SA - sum(A));
      } while (!Number.isInteger(SA) || SA % 5 || A[4] < 30 || A[4] > 300);
      const less = Math.random() < 0.4, ans = less ? ((SA - SB) / SA) * 100 : p;
      return mk({
        en: `The bar graph shows ${g.en}, ${nm[0]} and ${nm[1]}, from ${Y[0]} to ${Y[4]}. ${less ? `By what percent is the total of ${nm[1]} less than that of ${nm[0]}?` : `By what percent is the total of ${nm[0]} more than that of ${nm[1]}?`}`,
        bn: `বার গ্রাফে ${Y[0]}–${Y[4]} সালে ${g.bn} (${nm[0]} ও ${nm[1]}) দেখানো আছে। ${less ? `${nm[1]}-র মোট ${nm[0]}-র মোটের চেয়ে শতকরা কত কম?` : `${nm[0]}-র মোট ${nm[1]}-র মোটের চেয়ে শতকরা কত বেশি?`}`,
        ans, unit: '%', wrong: less ? [p, p / 2, ans + 5] : [((SA - SB) / SA) * 100, SA - SB, p + 5], fig: twoFig(g, nm, Y, A, Bv),
        steps: [`${nm[0]}-র মোট = ${A.join(' + ')} = ${SA}`, `${nm[1]}-র মোট = ${Bv.join(' + ')} = ${SB}`, `পার্থক্য = ${SA - SB}`, less ? `শতকরা কম = ${SA - SB} ÷ ${SA} × 100 = ${f(ans)}%` : `শতকরা বেশি = ${SA - SB} ÷ ${SB} × 100 = ${f(ans)}%`],
        trick: `মোটের পার্থক্য = বছরভিত্তিক (${nm[0]} − ${nm[1]})-এর যোগফল — বড় যোগ এড়াও। ${p}% বেশি ⇔ ${f((p / (100 + p)) * 100)}% কম।`,
      });
    },
  },
  {
    id: 'caselet', lvl: 2, bn: 'কেসলেট (অনুচ্ছেদ থেকে তথ্য)',
    gen() {
      const D = [['HR', 'HR'], ['Sales', 'Sales'], ['IT', 'IT']];
      let T, pc, cnt, R;
      for (;;) {
        T = 20 * ri(10, 60); const p1 = ri(4, 9) * 5, p2 = ri(4, 9) * 5; pc = [p1, p2, 100 - p1 - p2];
        cnt = pc.map((x) => (T * x) / 100);
        R = cnt.map((c) => { const ok = RTS.filter(([a, b]) => c % (a + b) === 0); return ok.length ? pick(ok) : null; });
        if (R.every(Boolean)) break;
      }
      const W2 = cnt.map((c, i) => (c * R[i][1]) / (R[i][0] + R[i][1])), M = cnt.map((c, i) => c - W2[i]);
      const txt = `A company has ${T} employees: ${pc[0]}% work in HR, ${pc[1]}% in Sales and the rest in IT. The ratio of men to women is ${R[0][0]} : ${R[0][1]} in HR, ${R[1][0]} : ${R[1][1]} in Sales and ${R[2][0]} : ${R[2][1]} in IT.`;
      const txb = `একটি কোম্পানিতে ${T} জন কর্মী: ${pc[0]}% HR-এ, ${pc[1]}% Sales-এ, বাকিরা IT-তে। পুরুষ : মহিলা অনুপাত HR-এ ${R[0][0]} : ${R[0][1]}, Sales-এ ${R[1][0]} : ${R[1][1]} এবং IT-তে ${R[2][0]} : ${R[2][1]}।`;
      const base = [`HR = ${T} × ${pc[0]}% = ${cnt[0]}, Sales = ${T} × ${pc[1]}% = ${cnt[1]}, IT = ${T} × ${pc[2]}% = ${cnt[2]}`];
      const k = ri(0, 2), allW = Math.random() < 0.5;
      // figure: the caselet arranged into a table skeleton (unknowns as ?, nothing computed)
      const fig = tableFig(['Dept', 'Share', 'Men : Women', 'Men', 'Women'], [...D.map((d, i) => [d[0], i === 2 ? `100 − ${pc[0] + pc[1]} = ?` : `${pc[i]}%`, `${R[i][0]} : ${R[i][1]}`, !allW && i === k ? '?' : '', allW ? '?' : '']), ['Total', `${T}`, '', '', allW ? '?' : '']], 'Caselet arranged as a table', `Caselet table — ${T} employees; HR ${pc[0]}% (men : women ${R[0][0]} : ${R[0][1]}), Sales ${pc[1]}% (${R[1][0]} : ${R[1][1]}), IT rest (${R[2][0]} : ${R[2][1]})`);
      if (allW) {
        const tw = sum(W2);
        return mk({
          en: `${txt} How many women work in the company?`, bn: `${txb} কোম্পানিতে মোট কতজন মহিলা কাজ করেন?`,
          ans: tw, wrong: [sum(M), T - tw + W2[k], tw + W2[k]], fig,
          steps: [...base, ...D.map((d, i) => `${d[0]}-এ মহিলা = ${cnt[i]} × ${R[i][1]}/${R[i][0] + R[i][1]} = ${W2[i]}`), `মোট মহিলা = ${W2.join(' + ')} = ${tw}`],
          trick: 'অনুচ্ছেদ পড়ার সময়ই ছোট সারণি বানাও (বিভাগ × পুরুষ/মহিলা); প্রতিটি বিভাগ = মোট × % × ভগ্নাংশ — এক লাইনে।',
        });
      }
      return mk({
        en: `${txt} How many men work in ${D[k][0]}?`, bn: `${txb} ${D[k][1]}-এ কতজন পুরুষ কাজ করেন?`,
        ans: M[k], wrong: [W2[k], Math.round((T * R[k][0]) / (R[k][0] + R[k][1])), M[(k + 1) % 3]], fig,
        steps: [base[0], `${D[k][0]}-এ মোট = ${cnt[k]}`, `পুরুষ = ${cnt[k]} × ${R[k][0]}/${R[k][0] + R[k][1]}`, `= ${M[k]}`],
        trick: `এক গুণে: ${T} × ${pc[k]}/100 × ${R[k][0]}/${R[k][0] + R[k][1]} — বাকি বিভাগ লাগবেই না।`,
      });
    },
  },
  {
    id: 'twopie', lvl: 3, bn: 'মিশ্র গ্রাফ: পাই + অনুপাত সারণি',
    gen() {
      const RT = [[1, 1], [2, 3], [3, 2], [1, 3], [3, 1], [3, 5], [5, 3], [1, 4], [4, 1], [2, 1], [1, 2], [3, 7], [7, 3], [4, 5], [5, 4]];
      const D = [['Production', 'উৎপাদন'], ['HR', 'HR'], ['Accounts', 'হিসাব'], ['Marketing', 'বিপণন'], ['IT', 'IT']];
      let T, p, cnt, R;
      for (;;) {
        p = Array(5).fill(10); for (let q = 0; q < 10; q++) p[ri(0, 4)] += 5;
        T = 20 * ri(15, 150); cnt = p.map((x) => (T * x) / 100);
        R = cnt.map((c) => { const ok = RT.filter(([a, b]) => c % (a + b) === 0); return ok.length ? pick(ok) : null; });
        if (R.every(Boolean)) break;
      }
      const M = cnt.map((c, i) => (c * R[i][0]) / (R[i][0] + R[i][1])), F = cnt.map((c, i) => c - M[i]);
      const deg = Math.random() < 0.5, pd = (i) => pv(p[i], deg);
      const i = ri(0, 4); let j; do { j = ri(0, 4); } while (j === i);
      const v = ri(0, 2);
      const hiI = v === 0 ? [i] : [i, j];
      const pieS = pieBody({ labels: D.map((d, x) => `${d[0]} ${pd(x)}`), vals: p, title: `Employees by department (total ${T})${deg ? ' — central angles' : ''}`, hi: hiI, h: 240 });
      const tb = tableBody(['Dept', 'Male : Female'], D.map((d, x) => [d[0], `${R[x][0]} : ${R[x][1]}`]), { y0: 240, title: 'Ratio of male to female employees' });
      const fig = svg(pieS + tb.s, `Pie chart — ${T} employees by department: ${D.map((d, x) => `${d[0]} ${pd(x)}`).join(', ')}. Table — male : female: ${D.map((d, x) => `${d[0]} ${R[x][0]} : ${R[x][1]}`).join(', ')}`, W, Math.ceil(240 + tb.h));
      const head = `The pie chart shows the distribution of ${T} employees of a company by department${deg ? ' (central angles)' : ''}, and the table gives the ratio of male to female employees in each department.`;
      const headB = `পাই চার্টে একটি কোম্পানির ${T} জন কর্মীর বিভাগভিত্তিক বণ্টন${deg ? ' (কেন্দ্রীয় কোণ)' : ''} এবং সারণিতে প্রতিটি বিভাগের পুরুষ : মহিলা অনুপাত দেওয়া আছে।`;
      const cs = (x) => (deg ? `${D[x][0]} = ${T} × ${f(3.6 * p[x])}/360 = ${cnt[x]}` : `${D[x][0]} = ${T} × ${p[x]}% = ${cnt[x]}`);
      if (v === 0) {
        return mk({
          en: `${head} How many female employees are there in ${D[i][0]}?`, bn: `${headB} ${D[i][1]} বিভাগে মহিলা কর্মী কতজন?`,
          ans: F[i], wrong: [M[i], Math.round((T * R[i][1]) / (R[i][0] + R[i][1])), F[j]], fig,
          steps: [cs(i), `মহিলা = ${cnt[i]} × ${R[i][1]}/${R[i][0] + R[i][1]}`, `= ${F[i]}`],
          trick: `চেইন-গুণ: ${T} × ${deg ? `${f(3.6 * p[i])}/360` : `${p[i]}/100`} × ${R[i][1]}/${R[i][0] + R[i][1]} — আগে কাটাকাটি করে তারপর গুণ।`,
        });
      }
      if (v === 1 && M[i] !== F[j]) {
        const d = Math.abs(M[i] - F[j]);
        return mk({
          en: `${head} What is the difference between the number of male employees in ${D[i][0]} and the number of female employees in ${D[j][0]}?`,
          bn: `${headB} ${D[i][1]} বিভাগের পুরুষ কর্মী ও ${D[j][1]} বিভাগের মহিলা কর্মীর সংখ্যার পার্থক্য কত?`,
          ans: d, wrong: [Math.abs(F[i] - M[j]), Math.abs(cnt[i] - cnt[j]), M[i] + F[j]], fig,
          steps: [cs(i), `${D[i][0]}-এ পুরুষ = ${cnt[i]} × ${R[i][0]}/${R[i][0] + R[i][1]} = ${M[i]}`, cs(j), `${D[j][0]}-এ মহিলা = ${cnt[j]} × ${R[j][1]}/${R[j][0] + R[j][1]} = ${F[j]}`, `পার্থক্য = |${M[i]} − ${F[j]}| = ${d}`],
          trick: 'মোটের শতাংশে কাজ করো: পুরুষ% = p × m/(m+f), মহিলা% = p × f/(m+f); পার্থক্যের % × মোট ÷ 100 — শেষে একবারই গুণ।',
        });
      }
      const ans = rat(M[i], M[j]);
      return mkS({
        en: `${head} What is the ratio of male employees in ${D[i][0]} to male employees in ${D[j][0]}?`,
        bn: `${headB} ${D[i][1]} বিভাগের পুরুষ কর্মী ও ${D[j][1]} বিভাগের পুরুষ কর্মীর অনুপাত কত?`,
        ans, wrong: ratW(ans, shuffle([rat(F[i], F[j]), rat(cnt[i], cnt[j]), rat(M[i], F[j]), rat(R[i][0], R[j][0])])), fig,
        steps: [`${D[i][0]}-এ পুরুষ = ${cnt[i]} × ${R[i][0]}/${R[i][0] + R[i][1]} = ${M[i]}`, `${D[j][0]}-এ পুরুষ = ${cnt[j]} × ${R[j][0]}/${R[j][0] + R[j][1]} = ${M[j]}`, `অনুপাত = ${M[i]} : ${M[j]} = ${ans}`],
        trick: `মোট ${T} কাটাকাটি হয়: অনুপাত = (${p[i]} × ${R[i][0]}/${R[i][0] + R[i][1]}) : (${p[j]} × ${R[j][0]}/${R[j][0] + R[j][1]}) — শুধু শতাংশ আর ভগ্নাংশ।`,
      });
    },
  },
  {
    id: 'pctab', lvl: 3, bn: 'সারণি: পরীক্ষার্থী ও পাসের শতাংশ',
    gen() {
      const SC = ['P', 'Q', 'R', 'S', 'T'], app = SC.map(() => 20 * ri(10, 50)), pp = SC.map(() => ri(8, 19) * 5), pass = app.map((a, i) => (a * pp[i]) / 100);
      const i = ri(0, 4); let j; do { j = ri(0, 4); } while (j === i);
      const fig = tableFig(['School', 'Appeared', 'Passed (%)'], SC.map((s, x) => [s, app[x], `${pp[x]}%`]), 'Students appeared and pass percentage', `Table — ${SC.map((s, x) => `${s}: ${app[x]} appeared, ${pp[x]}% passed`).join('; ')}`);
      const yr = ri(2015, 2024), head = `The table shows the number of students from five schools who appeared in the  board exam and the percentage who passed.`, headB = `সারণিতে  সালের বোর্ড পরীক্ষায় পাঁচটি স্কুলের পরীক্ষার্থী ও পাসের শতাংশ দেওয়া আছে।`;
      const v = ri(0, 2);
      if (v === 0) {
        const fi = app[i] - pass[i], fj = app[j] - pass[j];
        return mk({
          en: `${head} What is the total number of students who failed from schools ${SC[i]} and ${SC[j]} together?`,
          bn: `${headB} ${SC[i]} ও ${SC[j]} স্কুল মিলিয়ে মোট কতজন ফেল করেছে?`,
          ans: fi + fj, wrong: [pass[i] + pass[j], Math.round(((app[i] + app[j]) * (200 - pp[i] - pp[j])) / 200), fi + fj + 20], fig,
          steps: [`${SC[i]}: ফেল = ${app[i]} × ${100 - pp[i]}% = ${fi}`, `${SC[j]}: ফেল = ${app[j]} × ${100 - pp[j]}% = ${fj}`, `মোট = ${fi} + ${fj} = ${fi + fj}`],
          trick: 'সরাসরি ফেল% (100 − পাস%) দিয়ে গুণ করো — আগে পাস বের করে বিয়োগের ধাপ বাঁচে।',
        });
      }
      if (v === 1) {
        const tp = pass[i] + pass[j], ta = app[i] + app[j], ans = (tp / ta) * 100;
        if (ok2(ans)) {
          return mk({
            en: `${head} What is the overall pass percentage of schools ${SC[i]} and ${SC[j]} taken together?`,
            bn: `${headB} ${SC[i]} ও ${SC[j]} স্কুল একসাথে ধরলে মোট পাসের শতাংশ কত?`,
            ans, unit: '%', wrong: [(pp[i] + pp[j]) / 2, ans + 2.5, tp / 10], fig,
            steps: [`পাস: ${SC[i]} = ${pass[i]}, ${SC[j]} = ${pass[j]}, মোট = ${tp}`, `পরীক্ষার্থী মোট = ${app[i]} + ${app[j]} = ${ta}`, `পাস% = ${tp} ÷ ${ta} × 100`, `= ${f(ans)}%`],
            trick: 'Weighted average: উত্তর দুই পাস%-এর মাঝে, বেশি পরীক্ষার্থীর স্কুলের দিকে হেলে — সরল গড়ের বিকল্পটা বাদ।',
          });
        }
      }
      const ans = rat(pass[i], pass[j]);
      return mkS({
        en: `${head} What is the ratio of the number of students who passed from school ${SC[i]} to that from school ${SC[j]}?`,
        bn: `${headB} ${SC[i]} ও ${SC[j]} স্কুলের পাস করা ছাত্রসংখ্যার অনুপাত কত?`,
        ans, wrong: ratW(ans, shuffle([rat(pp[i], pp[j]), rat(app[i], app[j]), rat(app[i] - pass[i], app[j] - pass[j])])), fig,
        steps: [`${SC[i]}: ${app[i]} × ${pp[i]}% = ${pass[i]}`, `${SC[j]}: ${app[j]} × ${pp[j]}% = ${pass[j]}`, `অনুপাত = ${pass[i]} : ${pass[j]} = ${ans}`],
        trick: `সংখ্যা বের না করে: (${app[i]} × ${pp[i]}) : (${app[j]} × ${pp[j]}) — আগে সাধারণ গুণনীয়ক কেটে দাও।`,
      });
    },
  },
  {
    id: 'pexp', lvl: 3, bn: 'পাই চার্ট: বই প্রকাশনার খরচ ও MP',
    gen() {
      const PB = [['Paper', 'কাগজ'], ['Printing', 'ছাপা'], ['Binding', 'বাঁধাই'], ['Royalty', 'রয়্যালটি'], ['Promotion', 'প্রচার'], ['Transport', 'পরিবহন']];
      const p = pieP();
      const head = `The pie chart shows the percentage distribution of the expenditure incurred in publishing a book.`, headB = `পাই চার্টে একটি বই প্রকাশনার খরচের শতকরা বণ্টন দেখানো আছে।`;
      const k = ri(0, 5); let o; do { o = ri(0, 5); } while (p[o] === p[k]);
      const pf = (hi) => pieChart({ labels: PB.map((x, i) => `${x[0]} ${p[i]}%`), vals: p, title: 'Cost of publishing a book', hi }, `Pie chart — cost of publishing a book: ${PB.map((x, i) => `${x[0]} ${p[i]}%`).join(', ')}`);
      if (Math.random() < 0.55) {
        const c = 20 * ri(2, 15), N = 500 * ri(2, 10), C = c * N, X = (C * p[k]) / 100, m = pick([20, 25, 40, 50]), MP = (c * (100 + m)) / 100;
        return mk({
          en: `${head} For an edition of ${f(N)} copies, the cost on ${PB[k][0]} is ₹${f(X)}. If the marked price of each copy is ${m}% above its cost price, find the marked price per copy.`,
          bn: `${headB} ${f(N)} কপির একটি সংস্করণে ${PB[k][1]} খরচ ₹${f(X)}। প্রতি কপির MP তার CP-র চেয়ে ${m}% বেশি হলে প্রতি কপির MP কত?`,
          ans: MP, pre: '₹', wrong: [c, (X * (100 + m)) / 100 / N, (c * (100 + m + 10)) / 100], fig: pf([k]),
          steps: [`${p[k]}% = ₹${f(X)} → মোট খরচ = ${f(X)} × 100 ÷ ${p[k]} = ₹${f(C)}`, `প্রতি কপির CP = ${f(C)} ÷ ${f(N)} = ₹${f(c)}`, `MP = ${f(c)} × ${100 + m} ÷ 100`, `= ₹${f(MP)}`],
          trick: `এক রাশিতে: MP = ${f(X)} × (100/${p[k]}) × (1/${f(N)}) × ${(100 + m) / 100} — কাটাকাটি করে গুণ।`,
        });
      }
      const [hi, lo] = p[k] > p[o] ? [k, o] : [o, k], u = 50 * ri(4, 80), d = (p[hi] - p[lo]) * u, T = 100 * u;
      return mk({
        en: `${head} If the expenditure on ${PB[hi][0]} exceeds that on ${PB[lo][0]} by ₹${f(d)}, find the total expenditure on the book.`,
        bn: `${headB} ${PB[hi][1]} খরচ ${PB[lo][1]} খরচের চেয়ে ₹${f(d)} বেশি হলে বইটির মোট খরচ কত?`,
        ans: T, pre: '₹', wrong: [(d * 100) / p[hi], (d * 100) / p[lo], d * (p[hi] + p[lo])], fig: pf([hi, lo]),
        steps: [`শতাংশের পার্থক্য = ${p[hi]}% − ${p[lo]}% = ${p[hi] - p[lo]}%`, `${p[hi] - p[lo]}% = ₹${f(d)} → 1% = ₹${f(u)}`, `মোট (100%) = ${f(u)} × 100`, `= ₹${f(T)}`],
        trick: `মোট = টাকার পার্থক্য × 100 ÷ (শতাংশের পার্থক্য) = ${f(d)} × 100/${p[hi] - p[lo]}।`,
      });
    },
  },
  {
    id: 'marks', lvl: 2, bn: 'সারণি: বিষয়ভিত্তিক শতকরা নম্বর ও পূর্ণমান',
    gen() {
      const SUB = shuffle([['Maths', 'গণিত'], ['Science', 'বিজ্ঞান'], ['English', 'ইংরেজি'], ['Hindi', 'হিন্দি'], ['History', 'ইতিহাস'], ['Geography', 'ভূগোল']]).slice(0, pick([4, 5]));
      const name = pick([['Ravi', 'রবি'], ['Mita', 'মিতা'], ['Arjun', 'অর্জুন'], ['Salma', 'সালমা'], ['Tanvir', 'তানভীর']]), v = pick(['overall', 'overall', 'total', 'total', 'diff']);
      let M, p, mk2, T, TM, ov;
      do {
        M = SUB.map(() => pick([50, 75, 100, 150, 200])); p = SUB.map(() => ri(10, 24) * 4);
        mk2 = M.map((m, i) => (m * p[i]) / 100); T = sum(mk2); TM = sum(M); ov = (T / TM) * 100;
      } while ((v === 'overall' && !ok2(ov)) || (v === 'diff' && mk2[0] === mk2[1]));
      const mean = sum(p) / p.length;
      const fig = tableFig(['Subject', 'Max marks', 'Marks (%)'], SUB.map((s, i) => [s[0], M[i], `${p[i]}%`]), `Marks of ${name[0]}`, `Table — marks of ${name[0]}: ${SUB.map((s, i) => `${s[0]} (max ${M[i]}): ${p[i]}%`).join(', ')}`);
      const hE = `The table gives the percentage of marks obtained by ${name[0]} in different subjects and the maximum marks of each subject.`, hB = `সারণিতে ${name[1]}-এর বিভিন্ন বিষয়ে প্রাপ্ত নম্বরের শতাংশ ও প্রতিটি বিষয়ের পূর্ণমান দেওয়া আছে।`;
      const st = ['প্রাপ্ত নম্বর = শতাংশ × পূর্ণমান ÷ 100', SUB.map((s, i) => `${s[1]}: ${p[i]}% × ${M[i]} = ${mk2[i]}`).join(', '), `মোট প্রাপ্ত = ${mk2.join(' + ')} = ${T}`];
      if (v === 'diff') {
        const [a, b] = mk2[0] > mk2[1] ? [0, 1] : [1, 0], d = mk2[a] - mk2[b];
        return mk({
          en: `${hE} By how many marks does ${name[0]}'s score in ${SUB[a][0]} exceed the score in ${SUB[b][0]}?`,
          bn: `${hB} ${SUB[a][1]}-এ ${name[1]}-এর নম্বর ${SUB[b][1]}-এর নম্বরের চেয়ে কত বেশি?`,
          ans: d, wrong: [Math.abs(p[a] - p[b]), Math.abs(mk2[a] - (p[b] * M[a]) / 100) || d + 4, d + 6], fig,
          steps: [`${SUB[a][1]}: ${p[a]}% × ${M[a]} = ${mk2[a]}`, `${SUB[b][1]}: ${p[b]}% × ${M[b]} = ${mk2[b]}`, `পার্থক্য = ${mk2[a]} − ${mk2[b]} = ${d}`],
          trick: 'শতাংশের পার্থক্য নম্বরের পার্থক্য নয় — পূর্ণমান আলাদা; দুটো নম্বর আলাদা করে বের করো।',
        });
      }
      if (v === 'overall') return mk({
        en: `${hE} What is the overall percentage of marks of ${name[0]}?`,
        bn: `${hB} সব বিষয় মিলিয়ে ${name[1]}-এর মোট শতকরা নম্বর কত?`,
        ans: ov, unit: '%', wrong: [mean, ov + 2, (T / (TM + 50)) * 100], fig,
        steps: [...st, `মোট পূর্ণমান = ${TM}`, `মোট শতাংশ = ${T} ÷ ${TM} × 100 = ${f(ov)}%`],
        trick: 'Weighted average: বেশি পূর্ণমানের বিষয়ের % উত্তরকে নিজের দিকে টানে — সরল গড়ের বিকল্পটা বাদ দিয়ে কাছাকাছিটা বাছো।',
      });
      return mk({
        en: `${hE} What are the total marks obtained by ${name[0]}?`,
        bn: `${hB} ${name[1]}-এর মোট প্রাপ্ত নম্বর কত?`,
        ans: T, wrong: [(mean * TM) / 100, sum(p), T + 10], fig,
        steps: [...st, `উত্তর = ${T}`],
        trick: 'পূর্ণমান 50/100/200 হলে % × পূর্ণমান মুখে হয় (÷ 2, × 1, × 2); 75/150-এ 3/4, 3/2 গুণ।',
      });
    },
  },
  {
    id: 'pctsold', lvl: 3, bn: 'উৎপাদন ও বিক্রির শতাংশ (দুই স্তম্ভ)',
    gen() {
      const C = ['A', 'B', 'C', 'D', 'E'], item = pick([['TV sets', 'টিভি সেট'], ['refrigerators', 'ফ্রিজ'], ['bikes', 'বাইক'], ['laptops', 'ল্যাপটপ']]);
      const v = pick(['avgpct', 'avgpct', 'unsold', 'total']);
      let man, p, s, x, y, z, ans, U;
      for (;;) {
        man = C.map(() => ri(3, 15) * 20); p = C.map(() => ri(10, 19) * 5); s = man.map((m, i) => (m * p[i]) / 100); U = man.map((m, i) => m - s[i]);
        [x, y, z] = shuffle([0, 1, 2, 3, 4]).slice(0, 3);
        if (v === 'avgpct') { ans = ((s[x] + s[y]) / 2 / man[z]) * 100; if (ok2(ans)) break; }
        else if (v === 'unsold') { const mx = Math.max(...U); if (U.filter((u) => u === mx).length === 1) { ans = C[U.indexOf(mx)]; break; } }
        else { ans = sum(s); break; }
      }
      const fig = tableFig(['Company', 'Made (thousand)', 'Sold (%)'], C.map((c, i) => [c, man[i], `${p[i]}%`]), `${item[0][0].toUpperCase() + item[0].slice(1)} made and sold`, `Table — ${item[0]} (thousands): ${C.map((c, i) => `${c}: made ${man[i]}, sold ${p[i]}%`).join('; ')}`);
      const hE = `The table shows the number of ${item[0]} (in thousands) manufactured by five companies and the percentage of them sold.`, hB = `সারণিতে পাঁচটি কোম্পানির তৈরি ${item[1]}-এর সংখ্যা (হাজারে) ও তার কত শতাংশ বিক্রি হয়েছে দেওয়া আছে।`;
      if (v === 'unsold') return mkS({
        en: `${hE} Which company has the maximum number of unsold ${item[0]}?`, bn: `${hB} কোন কোম্পানির অবিক্রীত ${item[1]} সবচেয়ে বেশি?`,
        ans, wrong: shuffle(C.filter((c) => c !== ans)), fig,
        steps: ['অবিক্রীত = উৎপাদন × (100 − বিক্রি%) ÷ 100', C.map((c, i) => `${c}: ${man[i]} × ${100 - p[i]}% = ${U[i]}`).join(', '), `সর্বোচ্চ ${Math.max(...U)}`, `উত্তর: ${ans}`],
        trick: 'প্রতিটি সারিতে শুধু উৎপাদন × অবিক্রীত% (100 − %) — বড় উৎপাদন + কম বিক্রি% এর 2–3টা প্রার্থী আগে বাছো, বাকি বাদ।',
      });
      if (v === 'total') return mk({
        en: `${hE} What is the total number of ${item[0]} (in thousands) sold by all five companies?`, bn: `${hB} পাঁচটি কোম্পানি মিলে মোট কত হাজার ${item[1]} বিক্রি করেছে?`,
        ans, wrong: [sum(U), (sum(man) * (sum(p) / 5)) / 100, ans + 20], fig,
        steps: ['বিক্রি = উৎপাদন × বিক্রি% ÷ 100', C.map((c, i) => `${c}: ${man[i]} × ${p[i]}% = ${s[i]}`).join(', '), `মোট = ${s.join(' + ')}`, `= ${f(ans)} হাজার`],
        trick: 'উত্তরের একক-অঙ্ক যাচাই: প্রতিটি বিক্রির শেষ অঙ্ক যোগ করে বিকল্প মেলাও; গড় % × মোট উৎপাদনের বিকল্পটা ফাঁদ।',
      });
      return mk({
        en: `${hE} The average number of ${item[0]} sold by ${C[x]} and ${C[y]} is what percent of the number manufactured by ${C[z]}?`,
        bn: `${hB} ${C[x]} ও ${C[y]}-এর বিক্রির গড় ${C[z]}-এর উৎপাদনের কত শতাংশ?`,
        ans, unit: '%', wrong: [(p[x] + p[y]) / 2, ((s[x] + s[y]) / 2 / s[z]) * 100, ((s[x] + s[y]) / man[z]) * 100], fig,
        steps: [`${C[x]}-এর বিক্রি = ${man[x]} × ${p[x]}% = ${s[x]}`, `${C[y]}-এর বিক্রি = ${man[y]} × ${p[y]}% = ${s[y]}`, `গড় = (${s[x]} + ${s[y]}) ÷ 2 = ${(s[x] + s[y]) / 2}`, `${C[z]}-এর উৎপাদন ${man[z]} → ${(s[x] + s[y]) / 2} ÷ ${man[z]} × 100`, `= ${f(ans)}%`],
        trick: `সূত্রে একবারে: (${s[x]} + ${s[y]}) × 50 ÷ ${man[z]} — "গড় ÷ 2" আর "× 100" মিলে × 50।`,
      });
    },
  },
  {
    id: 'pie2', lvl: 3, bn: 'দুই বছরের দুটি পাই চার্ট (মোট আলাদা)',
    gen() {
      const ctx = PIECTX[1], C = ctx.C, y = ri(2016, 2022), v = pick(['inc', 'inc', 'diff', 'sum']);
      let p1, p2, T1, T2, k, a1, a2;
      for (;;) {
        p1 = pieP(); p2 = pieP(); T1 = 20 * ri(10, 60); T2 = 20 * ri(10, 60); k = ri(0, 5);
        a1 = (p1[k] * T1) / 100; a2 = (p2[k] * T2) / 100;
        if (p1[k] === p2[k] || a1 === a2) continue;
        if (v === 'inc' && !(a2 > a1 && ok2(((a2 - a1) / a1) * 100))) continue;
        break;
      }
      const lb = (p) => C.map((c, i) => `${c[0]} ${p[i]}%`);
      const fig = svg(pieBody({ labels: lb(p1), vals: p1, title: `${y} — total ₹${f(T1)} lakh`, hi: [k], h: 230 }) + pieBody({ labels: lb(p2), vals: p2, title: `${y + 1} — total ₹${f(T2)} lakh`, hi: [k], y0: 230, h: 230 }), `Two pie charts — company expenditure. ${y} (total ₹${T1} lakh): ${lb(p1).join(', ')}. ${y + 1} (total ₹${T2} lakh): ${lb(p2).join(', ')}`, W, 460);
      const head = `Two pie charts show the percentage distribution of a company's expenditure in ${y} (total ₹${f(T1)} lakh) and ${y + 1} (total ₹${f(T2)} lakh).`;
      const headB = `দুটি পাই চার্টে ${y} (মোট ₹${f(T1)} লাখ) ও ${y + 1} (মোট ₹${f(T2)} লাখ) সালে একটি কোম্পানির খরচের শতকরা বণ্টন দেখানো আছে।`;
      const st = [`${y}: ${C[k][1]} = ${T1} × ${p1[k]}% = ₹${f(a1)} লাখ`, `${y + 1}: ${C[k][1]} = ${T2} × ${p2[k]}% = ₹${f(a2)} লাখ`];
      if (v === 'inc') {
        const ans = ((a2 - a1) / a1) * 100;
        return mk({
          en: `${head} By what percent did the expenditure on ${C[k][0]} increase from ${y} to ${y + 1}?`,
          bn: `${headB} ${y} থেকে ${y + 1}-এ ${C[k][2]} খরচ শতকরা কত বাড়ল?`,
          ans, unit: '%', wrong: [p2[k] - p1[k] > 0 ? p2[k] - p1[k] : ans + 10, ((a2 - a1) / a2) * 100, (((p2[k] - p1[k]) / p1[k]) * 100) || ans + 5], fig,
          steps: [...st, `বৃদ্ধি = ${f(a2)} − ${f(a1)} = ${f(a2 - a1)}`, `শতকরা বৃদ্ধি = ${f(a2 - a1)} ÷ ${f(a1)} × 100`, `= ${f(ans)}%`],
          trick: `অনুপাতে: (${p2[k]} × ${T2}) / (${p1[k]} × ${T1}) − 1 — দুই পাই-এর শতাংশ সরাসরি তুলনা করা ফাঁদ (মোট আলাদা)।`,
        });
      }
      if (v === 'diff') {
        const d = Math.abs(a2 - a1);
        return mk({
          en: `${head} What is the difference between the expenditure on ${C[k][0]} in the two years?`,
          bn: `${headB} দুই বছরে ${C[k][2]} খরচের পার্থক্য কত?`,
          ans: d, pre: '₹', unit: ' লাখ', wrong: [(Math.abs(p2[k] - p1[k]) * T1) / 100, (Math.abs(p2[k] - p1[k]) * T2) / 100, a1 + a2], fig,
          steps: [...st, `পার্থক্য = |${f(a2)} − ${f(a1)}|`, `= ₹${f(d)} লাখ`],
          trick: 'শতাংশের পার্থক্য × একটা মোট — ভুল; দুই বছরের নিজ নিজ মোটে আলাদা গুণ করো।',
        });
      }
      return mk({
        en: `${head} What is the total expenditure on ${C[k][0]} in the two years together?`,
        bn: `${headB} দুই বছর মিলিয়ে ${C[k][2]} মোট খরচ কত?`,
        ans: a1 + a2, pre: '₹', unit: ' লাখ', wrong: [((p1[k] + p2[k]) * (T1 + T2)) / 200, ((p1[k] + p2[k]) * T1) / 100, ((p1[k] + p2[k]) * T2) / 100], fig,
        steps: [...st, `মোট = ${f(a1)} + ${f(a2)}`, `= ₹${f(a1 + a2)} লাখ`],
        trick: 'গড় শতাংশ × মোট খরচ ভুল (ভিত্তি আলাদা) — দুই বছরের টাকা আলাদা বের করে যোগ।',
      });
    },
  },
  {
    id: 'bartab', lvl: 3, bn: 'বার গ্রাফ + সারণি: পরীক্ষার্থী, পাস% ও ছেলে:মেয়ে',
    gen() {
      const Y = years(), st = pick([['state', 'রাজ্যের'], ['district', 'জেলার'], ['board', 'বোর্ডের']]);
      let app, pp, pass, R;
      for (;;) {
        app = Y.map(() => 20 * ri(10, 45)); pp = Y.map(() => ri(8, 18) * 5); pass = app.map((a, i) => (a * pp[i]) / 100);
        R = pass.map((c) => { const ok = RTS.filter(([a, b]) => c % (a + b) === 0); return ok.length ? pick(ok) : null; });
        if (R.every(Boolean)) break;
      }
      const B = pass.map((c, i) => (c * R[i][0]) / (R[i][0] + R[i][1])), G = pass.map((c, i) => c - B[i]);
      const i = ri(0, 4); let j; do { j = ri(0, 4); } while (j === i);
      const bar = barBody({ cats: Y, series: [app], title: 'Candidates appeared' });
      const tb = tableBody(['Year', 'Passed (%)', 'Boys : Girls (passed)'], Y.map((y, x) => [String(y), `${pp[x]}%`, `${R[x][0]} : ${R[x][1]}`]), { y0: 250, title: 'Pass percentage and boys : girls among those passed' });
      const fig = svg(bar + tb.s, `Bar graph — candidates appeared: ${dstr(Y, app)}. Table — pass % and boys : girls among passed: ${Y.map((y, x) => `${y}: ${pp[x]}%, ${R[x][0]} : ${R[x][1]}`).join('; ')}`, W, Math.ceil(250 + tb.h));
      const head = `The bar graph shows the number of candidates who appeared in an exam in a ${st[0]} from ${Y[0]} to ${Y[4]}; the table gives the pass percentage and the ratio of boys to girls among those who passed.`;
      const headB = `বার গ্রাফে ${Y[0]}–${Y[4]} সালে একটি ${st[1]} পরীক্ষার্থীর সংখ্যা এবং সারণিতে পাসের শতাংশ ও পাস করাদের মধ্যে ছেলে : মেয়ে অনুপাত দেওয়া আছে।`;
      const ps = (x) => `${Y[x]}: পাস = ${app[x]} × ${pp[x]}% = ${pass[x]}`;
      const v = ri(0, 2);
      if (v === 0) {
        return mk({
          en: `${head} How many girls passed in ${Y[i]}?`, bn: `${headB} ${Y[i]}-এ কতজন মেয়ে পাস করেছে?`,
          ans: G[i], wrong: [B[i], Math.round((app[i] * R[i][1]) / (R[i][0] + R[i][1])), G[j]], fig,
          steps: [ps(i), `মেয়ে = ${pass[i]} × ${R[i][1]}/${R[i][0] + R[i][1]}`, `= ${G[i]}`],
          trick: `চেইন-গুণ: ${app[i]} × ${pp[i]}/100 × ${R[i][1]}/${R[i][0] + R[i][1]} — অনুপাত প্রয়োগ পাস করাদের উপর, পরীক্ষার্থীদের উপর নয়।`,
        });
      }
      if (v === 1) {
        const fi = app[i] - pass[i], fj = app[j] - pass[j];
        return mk({
          en: `${head} What is the total number of candidates who failed in ${Y[i]} and ${Y[j]} together?`, bn: `${headB} ${Y[i]} ও ${Y[j]} মিলিয়ে মোট কতজন ফেল করেছে?`,
          ans: fi + fj, wrong: [pass[i] + pass[j], fi + fj + 20, Math.abs(fi - fj) || fi + fj + 40], fig,
          steps: [`${Y[i]}: ফেল = ${app[i]} × ${100 - pp[i]}% = ${fi}`, `${Y[j]}: ফেল = ${app[j]} × ${100 - pp[j]}% = ${fj}`, `মোট = ${fi} + ${fj} = ${fi + fj}`],
          trick: 'ফেল% = 100 − পাস% দিয়ে সরাসরি গুণ; সারণির অনুপাত কলাম এখানে লাগে না — অপ্রয়োজনীয় তথ্য বাদ দাও।',
        });
      }
      const ans = rat(B[i], G[j]);
      return mkS({
        en: `${head} What is the ratio of the boys who passed in ${Y[i]} to the girls who passed in ${Y[j]}?`, bn: `${headB} ${Y[i]}-এ পাস করা ছেলে ও ${Y[j]}-এ পাস করা মেয়ের অনুপাত কত?`,
        ans, wrong: ratW(ans, shuffle([rat(G[i], B[j]), rat(B[i], B[j]), rat(pass[i], pass[j]), rat(R[i][0], R[j][1])])), fig,
        steps: [ps(i), `${Y[i]}-এ ছেলে = ${pass[i]} × ${R[i][0]}/${R[i][0] + R[i][1]} = ${B[i]}`, ps(j), `${Y[j]}-এ মেয়ে = ${pass[j]} × ${R[j][1]}/${R[j][0] + R[j][1]} = ${G[j]}`, `অনুপাত = ${B[i]} : ${G[j]} = ${ans}`],
        trick: 'দুই চেইন-গুণফল লিখে আগে কাটাকাটি: (পরীক্ষার্থী × পাস% × ভগ্নাংশ) : (…) — বড় সংখ্যা গুণ লাগে না।',
      });
    },
  },
];

// --- lesson figures (same kit) ---
const BV = [40, 55, 50, 70, 85], BY = [2019, 2020, 2021, 2022, 2023];
const FIG_BAR = barChart({ cats: BY, series: [BV], title: 'Sales (₹ crore)' }, 'বার গ্রাফ: 2019 থেকে 2023 সালের বিক্রি 40, 55, 50, 70, 85 (₹ কোটি)');
const PP = [['Food', 30], ['Rent', 25], ['Education', 20], ['Savings', 15], ['Others', 10]];
const FIG_PIE = pieChart({ labels: PP.map(([n, p]) => `${n} ${p}% = ${f(3.6 * p)}°`), vals: PP.map((x) => x[1]), title: 'Monthly expenditure' }, 'পাই চার্ট: খাদ্য 30%, ভাড়া 25%, শিক্ষা 20%, সঞ্চয় 15%, অন্যান্য 10%');
const LV = [30, 45, 40, 60, 75];
const FIG_LINE = lineChart({ cats: BY, series: [LV], title: 'Exports (₹ hundred crore)' }, 'লাইন গ্রাফ: 2019 থেকে 2023 সালের রপ্তানি 30, 45, 40, 60, 75');
const GA = [30, 45, 50, 40, 60], GB = [40, 35, 55, 50, 45];
const FIG_BAR2 = barChart({ cats: BY, series: [GA, GB], names: ['A', 'B'], title: 'Production (thousand tonnes)' }, 'দুই কোম্পানির বার গ্রাফ: A 30, 45, 50, 40, 60; B 40, 35, 55, 50, 45');
const IV = [60, 75, 72, 90, 96], EV = [50, 60, 60, 72, 80];
const FIG_IE = lineChart({ cats: BY, series: [IV, EV], names: ['Income', 'Expenditure'], title: '₹ lakh' }, 'লাইন গ্রাফ: আয় 60, 75, 72, 90, 96 এবং ব্যয় 50, 60, 60, 72, 80');
const FIG_TAB = tableFig(['School', 'Appeared', 'Passed (%)'], [['P', 400, '70%'], ['Q', 600, '80%']], 'Appeared and pass %', 'সারণি: P 400 জন 70% পাস, Q 600 জন 80% পাস');
const FIG_FAST = pieChart({ labels: ['Food 30%', 'Rent 25%', 'Education 20%', 'Savings 15%', 'Others 10%'], vals: [30, 25, 20, 15, 10], title: 'Total ₹40,000', hi: [0, 1] }, 'পাই চার্ট: মোট ₹40,000; খাদ্য 30%, ভাড়া 25%, শিক্ষা 20%, সঞ্চয় 15%, অন্যান্য 10%');
const FIG_GROW = barChart({ cats: ['Y1', 'Y2', 'Y3', 'Y4'], series: [[48, 66, 75, 100]], title: 'Output' }, 'বার গ্রাফ: 48, 66, 75, 100');

const lessons = [
  {
    t: 'সারণি ও বার গ্রাফ পড়া', lvl: 1, drill: ['ratio', 'stream', 'marks'],
    points: [
      'প্রথমে শিরোনাম, একক (₹ কোটি, হাজার একক) আর কোন বছর কোন কলাম তা দেখে নাও।',
      'বার গ্রাফে প্রতিটি স্তম্ভের উচ্চতা = মান; সারণিতে সারি = বছর/বস্তু, কলাম = বিভাগ।',
      'প্রশ্নে যে বছরগুলো লাগবে শুধু সেগুলো আলাদা করে লেখো।',
      '"from 2019 to 2021" মানে 2019, 2020, 2021 — তিনটি বছর।',
      'একক মিলিয়ে উত্তর দাও — প্রশ্ন "লাখে" চাইলে কোটিকে রূপান্তর করো (1 কোটি = 100 লাখ)।',
    ],
    fig: FIG_BAR,
    formula: ['Average = Total / Number of years', 'Ratio A : B → divide both by HCF'],
    exs: [
      { q: 'উপরের গ্রাফে 2019 থেকে 2023-এর গড় বিক্রি?', steps: ['মোট = 40 + 55 + 50 + 70 + 85 = 300', 'বছর 5টি', 'গড় = 300 ÷ 5 = ₹60 কোটি'] },
      { q: 'উপরের গ্রাফে 2020 ও 2023-এর বিক্রির অনুপাত?', steps: ['55 : 85', 'HCF 5 দিয়ে ভাগ', '= 11 : 17'] },
    ],
  },
  {
    t: 'শতকরা পরিবর্তন ও "কত শতাংশ"', lvl: 1, drill: ['pct', 'lpct', 'growth'],
    points: [
      'শতকরা বৃদ্ধি/হ্রাস = পরিবর্তন ÷ পুরনো মান × 100 — হর সবসময় শুরুর মান।',
      '"A, B-এর কত শতাংশ" = A ÷ B × 100 ("of"-এর পরের রাশি হরে)।',
      '"A, B-এর চেয়ে কত শতাংশ বেশি" = (A − B) ÷ B × 100; "B, A-এর চেয়ে কত % কম" = (A − B) ÷ A × 100।',
      'x% বেশি ⇔ x/(100 + x) × 100 % কম: 25% বেশি ⇔ 20% কম, 50% বেশি ⇔ 33.33% কম।',
    ],
    fig: FIG_LINE,
    formula: ['% change = (New − Old) / Old × 100', 'A as % of B = (A / B) × 100', '% more = (A − B) / B × 100, % less = (A − B) / A × 100'],
    exs: [
      { q: 'উপরের লাইন গ্রাফে 2021 থেকে 2022-এ রপ্তানি কত % বাড়ল?', steps: ['40 থেকে 60', 'বৃদ্ধি = 20', '20 ÷ 40 × 100 = 50%'] },
      { q: '2020-এর রপ্তানি 2023-এর রপ্তানির কত শতাংশ?', steps: ['45 ÷ 75 × 100', '= 3/5 × 100', '= 60%'] },
    ],
  },
  {
    t: 'পাই চার্ট: শতাংশ ↔ কোণ ↔ টাকা', lvl: 1, drill: ['pdeg', 'pdegpct', 'pamt', 'prel', 'pexp'],
    points: [
      'পুরো বৃত্ত = 360° = 100%। তাই 1% = 3.6°, আর কোণ ÷ 3.6 = শতাংশ।',
      'খাতের টাকা = (কোণ ÷ 360) × মোট টাকা = শতাংশ × মোট ÷ 100।',
      'এক খাতের টাকা জানা থাকলে আগে 1% (বা 1°) কত টাকা বের করো।',
      'দুই খাতের তুলনায় (অনুপাত, % বেশি) টাকা লাগে না — কোণ/শতাংশ দিয়েই হয়।',
    ],
    fig: FIG_PIE,
    formula: ['Central angle = (Part / Total) × 360°', 'Percentage = Angle / 3.6', 'Part = (Angle / 360) × Total'],
    table: [['5%', '18°'], ['10%', '36°'], ['12.5%', '45°'], ['15%', '54°'], ['20%', '72°'], ['25%', '90°'], ['30%', '108°'], ['50%', '180°']],
    exs: [
      { q: 'মোট খরচ ₹40,000; উপরের চার্টে শিক্ষায় কত?', steps: ['শিক্ষা = 20% (72°)', '40000 × 20/100', '= ₹8,000'] },
      { q: 'খাদ্যে ₹12,000 খরচ হলে সঞ্চয় কত?', steps: ['খাদ্য 30% = ₹12,000', '1% = ₹400', 'সঞ্চয় 15% = 400 × 15 = ₹6,000'] },
    ],
  },
  {
    t: 'গড়, অনুপস্থিত মান ও গড়ের চেয়ে বেশি', lvl: 2, drill: ['avg', 'miss', 'abovavg'],
    points: [
      'অনুপস্থিত মান = গড় × মোট সংখ্যা − জানা মানগুলোর যোগফল।',
      'গড়ের চেয়ে বেশি কত বছর: আগে গড়, তারপর গোনা; গড়ের সমান মান "বেশি" নয়।',
      'দ্রুত গড়: একটা কাছাকাছি মান ধরে বিচ্যুতিগুলোর (deviation) গড় যোগ করো।',
      'দুই অংশের সম্মিলিত গড় = মোট ÷ মোট সংখ্যা (weighted), সরল গড় নয়।',
    ],
    formula: ['Missing value = Average × n − (sum of others)', 'Average = Assumed mean + (sum of deviations) / n'],
    exs: [
      { q: 'পাঁচ বছরের উৎপাদন 45, 60, ?, 50, 70; গড় 56। ? = ?', steps: ['মোট = 56 × 5 = 280', 'জানা যোগফল = 45 + 60 + 50 + 70 = 225', '? = 280 − 225 = 55'] },
      { q: '52, 48, 61, 55, 49, 65 — গড় (deviation পদ্ধতি, ধরা মান 55)?', steps: ['বিচ্যুতি: −3, −7, +6, 0, −6, +10 → যোগ = 0', 'গড় = 55 + 0/6', '= 55'] },
    ],
  },
  {
    t: 'আয়-ব্যয় ও লাভ % গ্রাফ', lvl: 2, drill: ['ie'],
    points: [
      'Profit% = (আয় − ব্যয়) ÷ ব্যয় × 100 — হরে ব্যয় (expenditure)।',
      'লাভ% দেওয়া থাকলে: আয় = ব্যয় × (100 + P) ÷ 100, ব্যয় = আয় × 100 ÷ (100 + P)।',
      'দুই বছরে ব্যয় সমান হলে আয়ের অনুপাত = (100 + P₁) : (100 + P₂)।',
      'লাভ% গ্রাফে লাইন উঁচু মানে লাভ বেশি, আয় বেশি নয় — আয় জানতে ব্যয় লাগবেই।',
    ],
    fig: FIG_IE,
    formula: ['Profit% = (I − E) / E × 100', 'I = E × (100 + P) / 100', 'E = I × 100 / (100 + P)'],
    exs: [
      { q: 'উপরের গ্রাফে 2022-এ লাভ%?', steps: ['I = 90, E = 72', 'লাভ = 18', '18 ÷ 72 × 100 = 25%'] },
      { q: 'লাভ 40%, আয় ₹84 লাখ। ব্যয়?', steps: ['E = I × 100 ÷ 140', '= 84 × 100 ÷ 140', '= ₹60 লাখ'] },
    ],
  },
  {
    t: 'দুই কোম্পানির তুলনা (multiple bar graph)', lvl: 2, drill: ['twoco', 'exceed', 'pctsold'],
    points: [
      'প্রতি বছরের পার্থক্য |A − B| আলাদা লেখো; সর্বোচ্চ পার্থক্য ≠ সর্বোচ্চ মান।',
      'মোটের তুলনা: আগে দুটো যোগফল, তারপর অনুপাত বা % বেশি/কম।',
      'সব মান 5 বা 10 দিয়ে ভাগ করে যোগ করলে দ্রুত হয়; অনুপাত ও % বদলায় না।',
      'সর্বোচ্চ % বৃদ্ধি: ছোট ভিত্তির উপর ছোট বৃদ্ধিও বড় % হতে পারে — প্রতিটা ভাগ করে দেখো।',
    ],
    fig: FIG_BAR2,
    formula: ['Total ratio = ΣA : ΣB', '% more = (ΣA − ΣB) / ΣB × 100'],
    exs: [
      { q: 'উপরের গ্রাফে A-র মোট B-র মোটের কত % ?', steps: ['ΣA = 30 + 45 + 50 + 40 + 60 = 225', 'ΣB = 40 + 35 + 55 + 50 + 45 = 225', '225 ÷ 225 × 100 = 100% (সমান)'] },
      { q: 'কোন বছরে A ও B-র পার্থক্য সবচেয়ে বেশি?', steps: ['পার্থক্য: 10, 10, 5, 10, 15', 'সর্বোচ্চ 15', 'উত্তর: 2023'] },
    ],
  },
  {
    t: 'মিশ্র গ্রাফ ও কেসলেট (Pie + Table, Bar + Table, দুই পাই)', lvl: 3, drill: ['twopie', 'bartab', 'pie2', 'caselet', 'pctab'],
    points: [
      'SSC CGL Tier-2 সেট: একটা গ্রাফ (পাই/বার) + একটা সারণি (অনুপাত/শতাংশ) — 4–5টা প্রশ্ন একই তথ্য থেকে।',
      'মিশ্র গ্রাফে দুই ধাপ: পাই থেকে বিভাগের মোট, তারপর সারণির অনুপাত/শতাংশ।',
      'বার + সারণি: বার থেকে মোট (যেমন পরীক্ষার্থী), সারণির % দিয়ে পাস, তারপর অনুপাতে ছেলে/মেয়ে — চেইন-গুণ।',
      'দুই পাই চার্টের মোট আলাদা হলে শতাংশ সরাসরি তুলনা করা যায় না — প্রতিটি পাই-এর টাকা আলাদা বের করো।',
      'কেসলেটে সব তথ্য একটা ছোট সারণিতে সাজিয়ে নাও (বিভাগ × পুরুষ/মহিলা)।',
      'অনুপাত সবসময় বিভাগের সংখ্যায় প্রয়োগ হয়, পুরো মোটে নয়।',
      'সম্মিলিত পাস% = মোট পাস ÷ মোট পরীক্ষার্থী — শতাংশের সরল গড় নয়।',
      'বই-প্রকাশনা পাই: খাতের টাকা → মোট খরচ → প্রতি কপির CP → MP/SP।',
    ],
    formula: ['Dept count = Total × p / 100 (or Total × angle / 360)', 'Males = Dept count × m / (m + f)', 'Combined pass% = (P₁ + P₂) / (N₁ + N₂) × 100'],
    exs: [
      { q: '2000 কর্মী; IT 25%, IT-তে পুরুষ : মহিলা = 3 : 2। IT-তে মহিলা?', steps: ['IT = 2000 × 25% = 500', 'মহিলা = 500 × 2/5', '= 200'] },
      { q: 'সারণিতে P: 400 জন, 70% পাস; Q: 600 জন, 80% পাস। একসাথে পাস%?', fig: FIG_TAB, steps: ['পাস = 280 + 480 = 760', 'মোট = 1000', '760 ÷ 1000 × 100 = 76% (সরল গড় 75% নয়)'] },
      { q: 'বইয়ের খরচে কাগজ 25%; 2000 কপিতে কাগজ খরচ ₹30,000; MP = CP + 20%। প্রতি কপির MP?', steps: ['মোট খরচ = 30000 × 100 ÷ 25 = ₹1,20,000', 'CP প্রতি কপি = 120000 ÷ 2000 = ₹60', 'MP = 60 × 120/100 = ₹72'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['growth', 'exceed', 'pctsold', 'marks', 'pamt'],
    points: [
      'প্রথম 15 সেকেন্ড: শিরোনাম, একক আর legend দেখো; তারপর প্রশ্নে যে 2–3টা বার/খাত লাগবে শুধু সেগুলোতে আঙুল রাখো।',
      'ভগ্নাংশ-শতাংশ মুখস্থ: 1/8 = 12.5%, 1/6 = 16.67%, 1/7 ≈ 14.29%, 1/9 ≈ 11.11%, 1/12 ≈ 8.33%।',
      'পাই কোণ ↔ ভগ্নাংশ: 90° = 1/4, 72° = 1/5, 60° = 1/6, 45° = 1/8, 36° = 1/10, 18° = 1/20 — মোটকে সরাসরি ভাগ।',
      'এক খাত থেকে অন্য খাত: উত্তর = দেওয়া টাকা × (চাওয়া %)/(দেওয়া %) — মোট বের করার ধাপ বাদ।',
      'চেইন-গুণ (মিশ্র সেট): মোট × % × অনুপাতের ভগ্নাংশ এক লাইনে লেখো, আগে কাটাকাটি, শেষে গুণ।',
      'লাভ%: E = 100 ধরে নাও → I = 100 + P; সমান ব্যয়ে আয়ের অনুপাত (100 + P₁) : (100 + P₂)।',
      'বিকল্পগুলো দূরে দূরে হলে আসন্ন মান (approximation) দিয়ে উত্তর বাছো।',
      'দুই খাতের পার্থক্য চাইলে আগে শতাংশ/কোণের পার্থক্য নাও, তারপর একবার টাকায় রূপান্তর।',
      'সর্বোচ্চ % বৃদ্ধি খুঁজতে অনুপাত নতুন/পুরনো তুলনা করো — যেটা বড় সেটাই উত্তর।',
      'ভাগ ছাড়াই তুলনা: a/b > c/d ⇔ a × d > b × c (cross-multiplication)।',
      'পূর্ণমান আলাদা হলে মোট শতাংশ = মোট প্রাপ্ত ÷ মোট পূর্ণমান × 100 — শতাংশের সাধারণ গড় নয় (weighted average)।',
      'উৎপাদন + বিক্রি% সারণি: বিক্রি = উৎপাদন × % ÷ 100, অবিক্রীত = উৎপাদন − বিক্রি; প্রশ্নের হর (উৎপাদন না বিক্রি) আলাদা করে দেখো।',
      'percentage point বনাম percent: 20% থেকে 25% = 5 percentage point বৃদ্ধি, কিন্তু 25% বৃদ্ধি।',
    ],
    formula: ['Difference (₹) = (p₁ − p₂) / 100 × Total', 'a/b > c/d ⇔ ad > bc'],
    exs: [
      { q: 'গ্রাফে কোন বৃদ্ধি শতাংশে বেশি: Y1 → Y2 (48 → 66) না Y3 → Y4 (75 → 100)?', fig: FIG_GROW, steps: ['Cross-multiply: 66 × 75 = 4950, 100 × 48 = 4800', '4950 > 4800 ⇒ 66/48 > 100/75', 'Y1 → Y2 বেশি (37.5% বনাম 33.33%), যদিও এককে বৃদ্ধি কম (18 বনাম 25)'] },
      { q: 'চার্টে খাদ্য 30%, ভাড়া 25%; মোট ₹40,000। খাদ্যে ভাড়ার চেয়ে কত বেশি?', fig: FIG_FAST, steps: ['আলাদা টাকা নয় — পার্থক্য = 30% − 25% = 5%', '40000 × 5/100', '= ₹2,000'] },
      { q: 'একই চার্টে খাদ্যে ₹12,000 হলে শিক্ষায় কত? (মোট না জেনে)', fig: FIG_FAST, steps: ['উত্তর = 12000 × 20/30', '= 12000 × 2/3', '= ₹8,000'] },
    ],
  },
];

const calcs = [
  {
    id: 'chg', name: 'শতকরা পরিবর্তন', fields: [{ k: 'o', l: 'পুরনো মান', d: 40 }, { k: 'n', l: 'নতুন মান', d: 60 }],
    run: ({ o, n }) => {
      if (!o) return null;
      const p = ((n - o) / o) * 100;
      return { ans: `${f(Math.abs(p))}% ${p >= 0 ? 'বৃদ্ধি' : 'হ্রাস'}`, steps: [`পরিবর্তন = ${f(n)} − ${f(o)} = ${f(n - o)}`, `÷ পুরনো মান × 100 = ${f(n - o)} ÷ ${f(o)} × 100`, `= ${f(p)}%`, `নতুন মান পুরনোর ${f((n / o) * 100)}%`] };
    },
  },
  {
    id: 'pie', name: 'পাই চার্ট: শতাংশ ↔ কোণ ↔ টাকা', fields: [{ k: 'p', l: 'খাতের শতাংশ (%)', d: 20 }, { k: 't', l: 'মোট পরিমাণ', d: 40000 }],
    run: ({ p, t }) => {
      if (!(p >= 0 && p <= 100) || !isFinite(t)) return null;
      return { ans: `কোণ ${f(p * 3.6)}°, পরিমাণ ${f((p * t) / 100)}`, steps: [`কোণ = ${f(p)} × 3.6 = ${f(p * 3.6)}°`, `পরিমাণ = ${f(t)} × ${f(p)}/100 = ${f((p * t) / 100)}`, `(কোণ থেকে শতাংশ: কোণ ÷ 3.6)`] };
    },
  },
  {
    id: 'series', name: 'বছরভিত্তিক তথ্য বিশ্লেষণ', fields: [{ k: 'd', l: 'মানগুলো (কমা দিয়ে, বছরের ক্রমে)', d: '30, 45, 40, 60, 75', text: true }],
    run: ({ d }) => {
      const v = String(d || '').split(/[,\s]+/).filter(Boolean).map(Number);
      if (v.length < 2 || v.some((x) => !isFinite(x) || x <= 0)) return null;
      const S = sum(v), A = S / v.length, g = v.slice(1).map((x, i) => ((x - v[i]) / v[i]) * 100), bi = g.indexOf(Math.max(...g));
      return { ans: `মোট ${f(S)}, গড় ${f(A)}, সর্বোচ্চ বৃদ্ধি ${bi + 2}নং মানে (${f(g[bi])}%)`, steps: [`মোট = ${f(S)}, গড় = ${f(S)} ÷ ${v.length} = ${f(A)}`, `গড়ের বেশি: ${v.filter((x) => x > A).length}টি মান`, `প্রতি ধাপে % পরিবর্তন: ${g.map((x, i) => `${i + 1}→${i + 2}: ${f(x)}%`).join(', ')}`, `সর্বোচ্চ: ${bi + 1}→${bi + 2} (${f(g[bi])}%)`, `প্রথম ও শেষের অনুপাত = ${f(v[0])} : ${f(v[v.length - 1])}`] };
    },
  },
  {
    id: 'ie', name: 'আয়-ব্যয়-লাভ %', fields: [{ k: 'i', l: 'আয় I (না জানলে 0)', d: 84 }, { k: 'e', l: 'ব্যয় E (না জানলে 0)', d: 0 }, { k: 'p', l: 'লাভ % P (না জানলে 0)', d: 40 }],
    run: ({ i, e, p }) => {
      if (i > 0 && e > 0) { const P = ((i - e) / e) * 100; return { ans: `লাভ ${f(P)}%`, steps: [`লাভ = ${f(i)} − ${f(e)} = ${f(i - e)}`, `Profit% = ${f(i - e)} ÷ ${f(e)} × 100`, `= ${f(P)}%`] }; }
      if (e > 0 && p > -100) { const I = (e * (100 + p)) / 100; return { ans: `আয় ${f(I)}`, steps: [`I = E × (100 + P) ÷ 100`, `= ${f(e)} × ${f(100 + p)} ÷ 100`, `= ${f(I)}`] }; }
      if (i > 0 && p > -100) { const E = (i * 100) / (100 + p); return { ans: `ব্যয় ${f(E)}`, steps: [`E = I × 100 ÷ (100 + P)`, `= ${f(i)} × 100 ÷ ${f(100 + p)}`, `= ${f(E)}`] }; }
      return null;
    },
  },
  {
    id: 'split', name: 'মিশ্র গ্রাফ: বিভাগ ও অনুপাত', fields: [{ k: 't', l: 'মোট সংখ্যা', d: 2000 }, { k: 'p', l: 'বিভাগের শতাংশ (%)', d: 25 }, { k: 'a', l: 'অনুপাতের ১ম অংশ (পুরুষ)', d: 3 }, { k: 'b', l: 'অনুপাতের ২য় অংশ (মহিলা)', d: 2 }],
    run: ({ t, p, a, b }) => {
      if (!(t > 0) || !(p > 0) || !(a > 0) || !(b > 0)) return null;
      const c = (t * p) / 100;
      return { ans: `বিভাগে ${f(c)}: পুরুষ ${f((c * a) / (a + b))}, মহিলা ${f((c * b) / (a + b))}`, steps: [`বিভাগ = ${f(t)} × ${f(p)}/100 = ${f(c)} (কোণ হলে × কোণ/360)`, `পুরুষ = ${f(c)} × ${a}/${a + b} = ${f((c * a) / (a + b))}`, `মহিলা = ${f(c)} × ${b}/${a + b} = ${f((c * b) / (a + b))}`] };
    },
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'DI মানে নতুন অঙ্ক নয় — শতাংশ, গড়, অনুপাত, লাভ-ক্ষতি; শুধু তথ্যটা সারণি/গ্রাফ/চার্ট থেকে পড়ে নিতে হয়।',
    'প্রথম 20 সেকেন্ড: শিরোনাম, একক (হাজার, ₹ কোটি, %), অক্ষের মান আর কোন রঙ/কলাম কী — এগুলো ঠিক না পড়লে সব হিসাব ভুল।',
    'প্রশ্নে যে বছর/খাত লাগবে শুধু সেগুলো আলাদা করে লেখো, তারপর হিসাব।',
    'শতকরা পরিবর্তন = (নতুন − পুরনো)/পুরনো × 100; "A, B-র কত %" = A/B × 100 — হর সবসময় "than/of"-এর পরের রাশি।',
    'পাই চার্টে 100% = 360°, তাই 1% = 3.6°। শতাংশ ↔ কোণ ↔ টাকা — তিনটিই একই অনুপাত।',
    'গড় = মোট ÷ সংখ্যা; গড় দেওয়া থাকলে মোট = গড় × সংখ্যা — অনুপস্থিত মান এভাবেই বের হয়।',
    'আয়-ব্যয়: লাভ% = (I − E)/E × 100 → I = E(1 + P/100)। ভিত্তি ব্যয়, আয় নয়।',
    'শতাংশের গড় সরাসরি নেওয়া যায় না যদি ভিত্তি (পূর্ণমান, উৎপাদন, পরীক্ষার্থী) আলাদা হয় — আসল সংখ্যা বের করে যোগ করো।',
    'দুটি খাতের পার্থক্য চাইলে আগে শতাংশ/কোণের পার্থক্য নাও, একবারেই টাকায় রূপান্তর করো — সময় বাঁচে।',
    'বিকল্প দূরে দূরে হলে আসন্ন মান ও cross-multiplication দিয়ে তুলনা করো, পুরো ভাগ লাগে না।',
  ],
  patterns: [
    P('শতকরা বৃদ্ধি / হ্রাস', 'দেখলেই বুঝবে: "percentage increase/decrease from 2019 to 2020"।', ['পরিবর্তন = নতুন − পুরনো', 'পুরনো দিয়ে ভাগ × 100'], { q: 'বিক্রি 40 থেকে 58 হলে শতকরা বৃদ্ধি?', steps: ['পরিবর্তন 18', '18/40 × 100', '= 45%'], fig: barChart({ cats: [2021, 2022], series: [[40, 58]], title: 'Sales (₹ crore)' }, 'বার গ্রাফ: 2021-এ 40, 2022-এ 58') }, ['pct'], '% change = (New − Old)/Old × 100 — ভগ্নাংশ সরল করে মুখে % (18/40 = 9/20 = 45%)', 'নতুন মান দিয়ে ভাগ করা।'),
    P('এক মান অন্যটির কত শতাংশ', 'দেখলেই বুঝবে: "A is what percent of B"।', ['A ÷ B × 100', 'B = "of"-এর পরের রাশি'], { q: '45, 60-এর কত শতাংশ?', steps: ['45/60 × 100', '= 75%'] }, ['lpct'], 'A/B সরল করো: 45/60 = 3/4 = 75%; বার উঁচু হলে উত্তর > 100%।'),
    P('সর্বোচ্চ বৃদ্ধির হার কোন বছরে', 'দেখলেই বুঝবে: "maximum percentage growth over previous year"।', ['প্রতিটি বছরে নতুন/পুরনো অনুপাত', 'যেটা সবচেয়ে বড় সেটাই উত্তর'], { q: '50, 60, 75, 90, 99 — কোন বছরে বৃদ্ধির হার সর্বোচ্চ?', steps: ['20%, 25%, 20%, 10%', 'তৃতীয় বছর (60 → 75)'] }, ['growth'], 'শুধু বৃদ্ধি/পুরনো তুলনা; কাছাকাছি হলে cross-multiply (a/b > c/d ⇔ ad > bc)।', 'টাকায় সবচেয়ে বেশি বৃদ্ধি ≠ শতকরা সবচেয়ে বেশি বৃদ্ধি।'),
    P('দুই বছর/দুই দলের অনুপাত', 'দেখলেই বুঝবে: "ratio of total of 2018 and 2019 to …"।', ['দুই পাশের মোট আলাদা বের করো', 'গ.সা.গু. দিয়ে সরল'], { q: '(24 + 36) : (30 + 50) = ?', steps: ['60 : 80', '= 3 : 4'] }, ['ratio', 'stream'], 'সব মান সাধারণ গুণনীয়ক (5/10) দিয়ে ভাগ করে নিয়ে যোগ — অনুপাত বদলায় না; উল্টো অনুপাতের বিকল্প আগে বাদ।'),
    P('গড়', 'দেখলেই বুঝবে: "average production over the five years"।', ['সব মান যোগ', 'সংখ্যা দিয়ে ভাগ'], { q: '35, 42, 50, 48, 65-এর গড়?', steps: ['মোট 240', '240 ÷ 5 = 48'] }, ['avg'], 'Assumed mean: 50 ধরে বিচ্যুতি −15, −8, 0, −2, +15 → যোগ −10 → গড় = 50 − 2 = 48।'),
    P('গড় থেকে অনুপস্থিত মান', 'দেখলেই বুঝবে: সারণি/গ্রাফে একটা ঘর ফাঁকা (?), গড় দেওয়া।', ['মোট = গড় × সংখ্যা', 'জানা মানগুলো বিয়োগ'], { q: '5 বছরের গড় 52; চারটি মান 40, 55, 60, 48 — পঞ্চমটি?', steps: ['মোট = 260', 'জানা = 203', 'উত্তর 57'] }, ['miss'], 'বিচ্যুতি: গড় থেকে −12, +3, +8, −4 → যোগ −5 → ? = 52 + 5 = 57।'),
    P('গড়ের চেয়ে বেশি কত বছর', 'দেখলেই বুঝবে: "in how many years was production above average"।', ['গড় বের করো', 'প্রতিটি মান তুলনা করে গোনো'], { q: '30, 45, 40, 60, 75 — কত বছরে গড়ের বেশি?', steps: ['গড় 50', '60 ও 75', '2 বছর'] }, ['abovavg'], 'গ্রাফে গড়-রেখা কল্পনা করে উপরের বার গোনো; শুধু রেখার কাছের বারগুলো হিসাব করে নিশ্চিত হও।'),
    P('পাই: শতাংশ → কোণ', 'দেখলেই বুঝবে: "central angle of the sector"।', ['কোণ = % × 3.6'], { q: '15% খাতের কেন্দ্রীয় কোণ?', steps: ['15 × 3.6', '= 54°'] }, ['pdeg'], 'Angle = % × 3.6° — 10% = 36° দিয়ে ভাঙো (15% = 36 + 18)।'),
    P('পাই: কোণ → শতাংশ', 'দেখলেই বুঝবে: চার্ট ডিগ্রিতে, প্রশ্ন শতাংশে।', ['% = কোণ ÷ 3.6', 'বা কোণ/360 × 100'], { q: '72° কত শতাংশ?', steps: ['72 ÷ 3.6', '= 20%'] }, ['pdegpct'], '% = angle × 5/18 (72 × 5/18 = 20)।'),
    P('পাই: কোণ/শতাংশ → টাকা', 'দেখলেই বুঝবে: মোট টাকা দেওয়া, একটা খাতের টাকা চাই।', ['খাত = মোট × কোণ/360 (বা × %/100)'], { q: 'মোট ₹1,80,000; খাত 90° হলে টাকা?', steps: ['90/360 = 1/4', '180000 ÷ 4', '= ₹45,000'] }, ['pamt'], 'কোণকে ভগ্নাংশে: 90° = 1/4, 72° = 1/5, 60° = 1/6, 45° = 1/8 — মোট ÷ হর।'),
    P('পাই: এক খাতের টাকা থেকে অন্য খাত', 'দেখলেই বুঝবে: মোট দেওয়া নেই, একটা খাতের টাকা দেওয়া।', ['অন্য খাত = দেওয়া টাকা × (অন্য %/দেওয়া %)'], { q: 'ভাড়া 20% = ₹6,000 হলে খাদ্য 30% = ?', steps: ['1% = 300', '30 × 300', '= ₹9,000'] }, ['prel'], 'উত্তর = দেওয়া টাকা × চাওয়া%/দেওয়া% (6000 × 3/2)।', 'আগে মোট বের করার দরকার নেই — সরাসরি অনুপাত।'),
    P('দুই খাতের টাকার পার্থক্য থেকে মোট', 'দেখলেই বুঝবে: "if paper costs ₹30 more than binding, find total cost"।', ['শতাংশের পার্থক্য = টাকার পার্থক্য', '1% বের করে × 100'], { q: 'কাগজ 25%, বাঁধাই 15%; পার্থক্য ₹30 হলে মোট খরচ?', steps: ['10% = ₹30', '1% = ₹3', 'মোট = ₹300'] }, ['pexp'], 'Total = টাকার পার্থক্য × 100 ÷ (p₁ − p₂)।'),
    P('খরচের পাই থেকে MP / লাভ', 'দেখলেই বুঝবে: বইয়ের খরচ পাই চার্টে, "marked price is 25% above cost"।', ['মোট খরচ বের করো', 'প্রতি কপি', 'MP = খরচ × (1 + %/100)'], { q: 'একটি বইয়ের মোট খরচ ₹200, MP খরচের 25% বেশি — MP?', steps: ['200 × 125/100', '= ₹250'] }, ['pexp'], 'এক রাশি: MP = খাতের টাকা × 100/p × 1/কপি × (100 + m)/100 — কাটাকাটি করে একবার গুণ।'),
    P('আয়-ব্যয় থেকে লাভ %', 'দেখলেই বুঝবে: লাইন গ্রাফে আয় ও ব্যয়, বা শুধু লাভ% গ্রাফ।', ['লাভ% = (I − E)/E × 100', 'I = E(100 + P)/100'], { q: 'আয় 84, লাভ 40% হলে ব্যয়?', steps: ['84 = E × 1.4', 'E = 60'] }, ['ie'], 'I = E × (100 + P)/100; E = I × 100/(100 + P) — 40% লাভ ⇒ E = I × 5/7।'),
    P('একই ব্যয়ে দুই বছরের আয়ের অনুপাত', 'দেখলেই বুঝবে: শুধু লাভ% দেওয়া, "expenditures equal" বলা।', ['I ∝ (100 + P)', 'অনুপাত = (100 + P₁) : (100 + P₂)'], { q: 'লাভ 30% ও 50%, ব্যয় সমান — আয়ের অনুপাত?', steps: ['130 : 150', '= 13 : 15'] }, ['ie'], 'E = 100 ধরো: আয় 130 ও 150 → 13 : 15।'),
    P('আয়/ব্যয় অনুপাত সর্বনিম্ন বছর', 'দেখলেই বুঝবে: "year in which ratio of income to expenditure is minimum"।', ['প্রতি বছর I/E', 'সবচেয়ে ছোটটা'], { q: '(50, 40), (66, 55), (72, 64), (90, 75) — কোন বছরে I/E সর্বনিম্ন?', steps: ['1.25, 1.2, 1.125, 1.2', 'তৃতীয় বছর'] }, ['ie'], 'I/E বনাম লাভ% একই ক্রম — যে বছর (I − E)/E সবচেয়ে ছোট সেটাই।'),
    P('দুই কোম্পানির পার্থক্য সর্বোচ্চ বছর', 'দেখলেই বুঝবে: multiple bar, "difference maximum"।', ['প্রতি বছর |A − B|', 'সর্বোচ্চটা'], { q: 'A: 30, 45, 50; B: 40, 35, 65 — পার্থক্য সর্বোচ্চ কোন বছরে?', steps: ['10, 10, 15', 'তৃতীয় বছর'] }, ['twoco'], 'চোখে দেখো কোন জোড়া বারের মাথার ফাঁক বড় — শুধু সেই 1–2টা বছর বিয়োগ।'),
    P('মোটে শতকরা বেশি / কম', 'দেখলেই বুঝবে: "total sales of A is what percent more than B"।', ['দুই মোট বের করো', 'বেশি → ছোটটা দিয়ে ভাগ; কম → বড়টা দিয়ে ভাগ'], { q: 'A মোট 360, B মোট 300 — A কত % বেশি, B কত % কম?', steps: ['বেশি = 60/300 = 20%', 'কম = 60/360 = 16.67%'] }, ['exceed'], 'x% more ⇔ x/(100 + x) × 100% less; মোটের পার্থক্য = বছরভিত্তিক পার্থক্যের যোগ।'),
    P('দুই দলের গড়ের তুলনা', 'দেখলেই বুঝবে: "average of G and H is what percent more than average of D and I"।', ['দুই গড় আলাদা', 'শতকরা বেশি সূত্র'], { q: 'G 50, H 70; D 40, I 40 — প্রথম গড় কত % বেশি?', steps: ['গড় 60 ও 40', '20/40 × 100', '= 50%'] }, ['exceed'], 'সমান সংখ্যক সদস্য হলে গড় নয়, যোগফলই তুলনা করো (120 বনাম 80 → 50%)।'),
    P('বহু-স্তম্ভ সারণি', 'দেখলেই বুঝবে: সারণিতে কয়েকটি পণ্য × কয়েকটি বছর, একাধিক ঘরের যোগ/অনুপাত।', ['প্রশ্নের ঘরগুলো চিহ্নিত করো', 'যোগ করে অনুপাত/শতাংশ'], { q: 'P: 40, 60 (2019–20); Q: 50 (2021) — অনুপাত?', steps: ['100 : 50', '= 2 : 1'] }, ['stream'], 'সারির মোট প্রায়ই গোল সংখ্যা (200/250/500) — x ÷ মোট মুখে মুখে %।'),
    P('পাই + অনুপাত সারণি', 'দেখলেই বুঝবে: পাই-তে বিভাগের শতাংশ, সারণিতে পুরুষ:মহিলা অনুপাত।', ['বিভাগের সংখ্যা = মোট × %', 'অনুপাতে ভাগ'], { q: 'মোট 2000, বিভাগ 25%, M : F = 3 : 2 — মহিলা?', steps: ['বিভাগ = 500', 'F = 500 × 2/5', '= 200'] }, ['twopie'], 'চেইন-গুণ: 2000 × 1/4 × 2/5 = 200 — একই সেটের অনুপাত প্রশ্নে মোট কাটাকাটি হয়।'),
    P('বার গ্রাফ + সারণি (পরীক্ষার্থী → পাস → ছেলে/মেয়ে)', 'দেখলেই বুঝবে: বার-এ মোট পরীক্ষার্থী, সারণিতে পাস% ও ছেলে:মেয়ে অনুপাত।', ['বার থেকে পরীক্ষার্থী', 'পাস = পরীক্ষার্থী × পাস%', 'অনুপাতে ছেলে/মেয়ে'], { q: '600 জন পরীক্ষার্থী, 60% পাস, পাসদের ছেলে : মেয়ে = 5 : 4 — পাস করা মেয়ে?', steps: ['পাস = 600 × 60% = 360', 'মেয়ে = 360 × 4/9', '= 160'] }, ['bartab'], 'এক লাইনে: 600 × 3/5 × 4/9 = 160।', 'অনুপাত পাস করাদের উপর — পরীক্ষার্থীদের উপর প্রয়োগ করা ফাঁদ।'),
    P('দুই পাই চার্ট (মোট আলাদা)', 'দেখলেই বুঝবে: দুই বছরের/দুই দলের দুটো পাই, প্রতিটির মোট আলাদা দেওয়া।', ['প্রতিটি পাই-এর খাত = নিজ মোট × %', 'তারপর তুলনা/পরিবর্তন'], { q: '2022: মোট ₹200 লাখ, বিজ্ঞাপন 10%; 2023: মোট ₹500 লাখ, বিজ্ঞাপন 15% — শতকরা বৃদ্ধি?', steps: ['2022: 20 লাখ, 2023: 75 লাখ', 'বৃদ্ধি = 55', '55/20 × 100 = 275%'] }, ['pie2'], 'বৃদ্ধির গুণক = (p₂ × T₂)/(p₁ × T₁) = (15 × 500)/(10 × 200) = 3.75 → 275%।', 'দুই পাই-এর শতাংশ সরাসরি তুলনা (10% → 15% = 50%) — মোট আলাদা বলে ভুল।'),
    P('কেসলেট (অনুচ্ছেদ থেকে তথ্য)', 'দেখলেই বুঝবে: সংখ্যাগুলো বাক্যে লেখা, গ্রাফ নেই।', ['তথ্য সারণি/ভেন চিত্রে সাজাও', 'তারপর হিসাব'], { q: '200 ছাত্রের 120 চা, 90 কফি, 40 দুটোই পছন্দ — কোনোটাই না কত?', steps: ['অন্তত একটা = 120 + 90 − 40 = 170', 'কোনোটাই না = 30'] }, ['caselet'], 'পড়তে পড়তেই সারণির কঙ্কাল বানাও; প্রশ্নে যে ঘর লাগে শুধু সেটা ভরো।'),
    P('পরীক্ষার্থী ও পাসের শতাংশ', 'দেখলেই বুঝবে: সারণিতে appeared ও pass %।', ['পাস = appeared × %', 'দুই স্কুলের মিলিত % = মোট পাস ÷ মোট appeared'], { q: '400 জনে 65% পাস, 600 জনে 70% পাস — মিলিত পাস %?', steps: ['260 + 420 = 680', '680/1000 × 100', '= 68%'] }, ['pctab'], 'Weighted average: 65 + (70 − 65) × 600/1000 = 68%।', '(65 + 70)/2 = 67.5% — ভুল, কারণ ভিত্তি আলাদা।'),
    P('বিষয়ভিত্তিক শতকরা নম্বর', 'দেখলেই বুঝবে: প্রতিটি বিষয়ের % ও পূর্ণমান আলাদা।', ['নম্বর = % × পূর্ণমান ÷ 100', 'যোগ করো', 'মোট % = মোট ÷ মোট পূর্ণমান × 100'], { q: 'গণিত (150) 60%, ইংরেজি (50) 52% — মোট নম্বর?', steps: ['90 + 26', '= 116'] }, ['marks'], 'পূর্ণমান 50/100/200 হলে % ÷ 2, × 1, × 2 — মুখে মুখে; মোট% weighted।'),
    P('উৎপাদন ও বিক্রির শতাংশ', 'দেখলেই বুঝবে: দুই স্তম্ভ — তৈরি সংখ্যা ও বিক্রি %।', ['বিক্রি = তৈরি × %', 'অবিক্রীত = তৈরি − বিক্রি', 'প্রশ্নের ভিত্তি দেখে শতাংশ'], { q: '240 তৈরি, 75% বিক্রি — অবিক্রীত?', steps: ['বিক্রি 180', 'অবিক্রীত 60'] }, ['pctsold'], 'অবিক্রীত = তৈরি × (100 − %)/100 সরাসরি (240 × 1/4 = 60)।'),
    P('গড় বিক্রি অন্যটির উৎপাদনের কত %', 'দেখলেই বুঝবে: "average sold by C and D as % of manufactured by E"।', ['C, D-র বিক্রি আলাদা', 'গড়', 'E-এর উৎপাদন দিয়ে ভাগ × 100'], { q: 'C 143, D 99 বিক্রি; E তৈরি 220 — শতাংশ?', steps: ['গড় 121', '121/220 × 100', '= 55%'] }, ['pctsold'], '(s₁ + s₂) × 50 ÷ তৈরি — ÷ 2 আর × 100 মিলে × 50।'),
    P('কর্মী সংখ্যা × গড় বেতন', 'দেখলেই বুঝবে: বার গ্রাফে কর্মী সংখ্যা, প্রশ্নে গড় বেতন দেওয়া।', ['মোট = সংখ্যা × গড়'], { q: '40 জন, গড় ₹25,000 — মোট মাসিক বেতন?', steps: ['40 × 25000', '= ₹10,00,000 (10 লাখ)'] }, undefined, 'শূন্য আলাদা করে গুণ: 4 × 25 = 100, তারপর শূন্য বসাও।'),
    P('ঠিক X% অংশ কোনটি', 'দেখলেই বুঝবে: "which item constitutes exactly 25% of the total"।', ['মোট বের করো', 'X% হিসাব করে মিলিয়ে দেখো'], { q: 'A 120, B 80, C 100, D 60, E 40 — কোনটি মোটের 25%?', steps: ['মোট 400', '25% = 100', 'C'] }, undefined, 'বাকিদের যোগফল = সেই মানের 3 গুণ (25% হলে) — মোট না করেও যাচাই।'),
    P('percentage point বনাম percent', 'দেখলেই বুঝবে: শতাংশের মানই বদলাচ্ছে (20% → 25%)।', ['বিয়োগ = percentage point', 'বিয়োগ ÷ পুরনো % × 100 = percent'], { q: 'পাসের হার 20% থেকে 25% হলে বৃদ্ধি?', steps: ['5 percentage point', '5/20 × 100 = 25%'] }, undefined, 'প্রশ্নে "percentage points" থাকলে শুধু বিয়োগ; "percent" থাকলে ভাগও।'),
    P('আসন্ন মান ও cross-multiplication', 'দেখলেই বুঝবে: বিকল্প দূরে দূরে, ভাগ জটিল।', ['a/b > c/d ⇔ ad > bc', 'সংখ্যা গোল করে আন্দাজ'], { q: 'কোন বৃদ্ধি বেশি: 48 → 66 না 75 → 100?', steps: ['66 × 75 = 4950, 100 × 48 = 4800', '4950 > 4800', 'প্রথমটি বেশি'] }, ['growth'], 'a/b > c/d ⇔ ad > bc — ভাগ ছাড়াই তুলনা।'),
  ],
  mistakes: [
    'শতকরা পরিবর্তনে নতুন মান দিয়ে ভাগ করা।',
    'একক না দেখা (হাজার/লাখ/কোটি) — উত্তর 1000 গুণ ভুল।',
    '"from 2019 to 2021"-এ শুধু দুই প্রান্তের বছর ধরা।',
    'ভিন্ন ভিত্তির শতাংশের সাধারণ গড় নেওয়া (পাস%, বিক্রি%, নম্বর%)।',
    'পাই চার্টে ডিগ্রিকে শতাংশ ভেবে নেওয়া।',
    'লাভ% আয়ের ওপর ধরা — লাভ% ব্যয়ের ওপর।',
    'সর্বোচ্চ টাকার বৃদ্ধিকে সর্বোচ্চ শতকরা বৃদ্ধি ভাবা।',
    '"কত % বেশি" ও "কত % কম"-এ একই হর ব্যবহার।',
    'দুই পাই চার্টের শতাংশ সরাসরি তুলনা — তাদের মোট আলাদা।',
    'মিশ্র সেটে অনুপাত ভুল ভিত্তিতে প্রয়োগ (পরীক্ষার্থীর উপর, পাস করাদের বদলে)।',
  ],
  revise: [
    '% change = (New − Old)/Old × 100',
    'A as % of B = A/B × 100',
    'Pie: 1% = 3.6°, angle = % × 3.6, value = Total × angle/360',
    'Average = Sum/Count; Missing = Avg × Count − Known sum',
    'Profit% = (I − E)/E × 100; I = E(100 + P)/100',
    'x% more ⇔ x/(100 + x) × 100% less',
    'Weighted %: total obtained / total base × 100',
    'Sold = Made × %/100; Unsold = Made − Sold',
    'Difference of two sectors = (p₁ − p₂)% of total',
    'a/b > c/d ⇔ ad > bc',
    '1/6 = 16.67%, 1/7 ≈ 14.29%, 1/8 = 12.5%, 1/9 ≈ 11.11%, 1/12 ≈ 8.33%',
    'Percentage point = difference of two percentages',
  ],
};

export default { id: 'di', icon: '▥', en: 'Data Interpretation', bn: 'তথ্য বিশ্লেষণ (DI)', color: '#ca8a04', types, lessons, calcs, notes };
