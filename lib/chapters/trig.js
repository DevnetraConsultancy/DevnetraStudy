import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';
import { svg, fit, polar, line, poly, circle, dot, text, vlabel, centroid, seglabel, angle, right } from '../fig.js';

// ---------- fraction helpers ----------
const red = (n, d) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};
// fraction -> string ("3/4", "−2", "0"); null if denominator is 0
const F = (n, d = 1) => {
  if (d === 0) return null;
  const [a, b] = red(n, d);
  const s = a < 0 ? '−' : '';
  return s + (b === 1 ? `${Math.abs(a)}` : `${Math.abs(a)}/${b}`);
};
const Fr = ([n, d]) => F(n, d);
const radd = ([a, b], [c, d]) => red(a * d + c * b, b * d);
const rsub = ([a, b], [c, d]) => red(a * d - c * b, b * d);
const rmul = ([a, b], [c, d]) => red(a * c, b * d);
const alt = (n, d) => [F(d, n), F(n + 1, d), F(n, d + 1), F(n + 2, d), F(2 * n, d), F(n + d, d)];
const W = (...xs) => xs.flat().filter(Boolean);
const co = (c) => (c === 1 ? '' : c); // coefficient 1 is not written

// largest square factor: √N -> "k√r"
const surd = (N) => {
  let k = 1;
  for (let i = Math.floor(Math.sqrt(N)); i > 1; i--) if (N % (i * i) === 0) { k = i; break; }
  const r = N / (k * k);
  return r === 1 ? `${k}` : `${k === 1 ? '' : k}√${r}`;
};
const isSq = (N) => Number.isInteger(Math.sqrt(N));

const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]];
const NAME = { sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', cosec: 'cosec' };
const DEF = { sin: 'লম্ব/অতিভুজ', cos: 'ভূমি/অতিভুজ', tan: 'লম্ব/ভূমি', cot: 'ভূমি/লম্ব', sec: 'অতিভুজ/ভূমি', cosec: 'অতিভুজ/লম্ব' };

// squared values of standard angles as fractions [n, d]
const SQ = {
  sin: { 30: [1, 4], 45: [1, 2], 60: [3, 4] },
  cos: { 30: [3, 4], 45: [1, 2], 60: [1, 4] },
  tan: { 30: [1, 3], 45: [1, 1], 60: [3, 1] },
  cot: { 30: [3, 1], 45: [1, 1], 60: [1, 3] },
  sec: { 30: [4, 3], 45: [2, 1], 60: [4, 1] },
  cosec: { 30: [4, 1], 45: [2, 1], 60: [4, 3] },
};
const SWAP = { sin: 'cos', cos: 'sin', tan: 'cot', cot: 'tan', sec: 'cosec', cosec: 'sec' };

// exact values of standard angles (strings)
const VAL = {
  sin: { 0: '0', 30: '1/2', 45: '1/√2', 60: '√3/2', 90: '1' },
  cos: { 0: '1', 30: '√3/2', 45: '1/√2', 60: '1/2', 90: '0' },
  tan: { 0: '0', 30: '1/√3', 45: '1', 60: '√3' },
  cot: { 30: '√3', 45: '1', 60: '1/√3', 90: '0' },
  sec: { 0: '1', 30: '2/√3', 45: '√2', 60: '2' },
  cosec: { 30: '2', 45: '√2', 60: '2/√3', 90: '1' },
};
const neg = (s) => (s === '0' ? '0' : s.startsWith('−') ? s.slice(1) : '−' + s);
const RAD = (d) => (d * Math.PI) / 180;
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x), sec: (x) => 1 / Math.cos(x), cosec: (x) => 1 / Math.sin(x) };
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => String(n).split('').map((d) => SUPD[d]).join('');

// ---------- figures (built only with lib/fig.js) ----------
const qa = (s) => /\?/.test(s);
// One right triangle in math coords: A (angle), B (right angle), C; base AB = b, perpendicular BC = p. Returns svg parts.
function rtParts(S, o) {
  const [nA, nB, nC] = o.names || ['A', 'B', 'C'];
  const A = S[nA], B = S[nB], C = S[nC], c = centroid([A, B, C]);
  const out = [poly([A, B, C]), right(B, A, C)];
  if (o.ang) out.push(angle(A, B, C, o.legend ? '' : o.ang, { r: 30 }));
  if (o.ang2) out.push(angle(C, A, B, o.legend ? '' : o.ang2, { r: 26 }));
  (o.legend || []).forEach((t, i) => out.push(text([14, 24 + 22 * i], t, { anchor: 'start', accent: true, size: 14 })));
  if (o.bl) out.push(seglabel(A, B, o.bl, { away: C, accent: qa(o.bl), size: 14 }));
  if (o.pl) out.push(seglabel(B, C, o.pl, { away: A, accent: qa(o.pl), size: 14 }));
  if (o.hl) out.push(seglabel(A, C, o.hl, { away: B, accent: qa(o.hl), size: 14 }));
  if (!o.noNames) out.push(vlabel(A, nA, c), vlabel(B, nB, c), vlabel(C, nC, c));
  return out;
}
// shape clamp so very thin triangles stay readable (labels carry the real values)
const shape = (p, b) => { const r = p / b; return r > 1.7 ? [1.7, 1] : r < 0.32 ? [0.32, 1] : [r, 1]; };
// Right triangle with angle θ at A. o: pl, bl, hl (labels), ang, ang2, names, label.
function rtFig(p, b, o = {}) {
  const [pp, bb] = shape(p, b), [nA, nB, nC] = o.names || ['A', 'B', 'C'];
  const S = fit({ [nA]: [0, 0], [nB]: [bb, 0], [nC]: [bb, pp] }, { pad: 46 });
  return svg(rtParts(S, { ang: 'θ', ...o }), o.label || 'সমকোণী ত্রিভুজ');
}
// Two right triangles side by side (for angles A and B).
function rt2Fig(t1, t2, label) {
  const [p1, b1] = shape(t1.p, t1.b), [p2, b2] = shape(t2.p, t2.b), g = 0.45;
  const S = fit({ A: [0, 0], B1: [b1, 0], C1: [b1, p1], D: [b1 + g, 0], E: [b1 + g + b2, 0], F: [b1 + g + b2, p2] }, { pad: 40 });
  return svg([
    ...rtParts(S, { names: ['A', 'B1', 'C1'], ang: 'A', noNames: true, ...t1 }),
    ...rtParts(S, { names: ['D', 'E', 'F'], ang: 'B', noNames: true, ...t2 }),
  ], label);
}
// Unit circle with the terminal side of angle A (degrees), reference angle r marked.
function circFig(A, r, label) {
  const m = ((A % 360) + 360) % 360, k = 1;
  const pts = { O: [0, 0], X1: [-1.3, 0], X2: [1.3, 0], Y1: [0, -1.3], Y2: [0, 1.3], P: polar([0, 0], k, m), N: [Math.cos((m * Math.PI) / 180), 0] };
  const S = fit(pts, { pad: 30 });
  const rad = S.k * k, near = Math.cos((m * Math.PI) / 180) >= 0 ? S.X2 : S.X1;
  const out = [line(S.X1, S.X2, { w: 1.5 }), line(S.Y1, S.Y2, { w: 1.5 }), circle(S.O, rad, { w: 1.6 }), line(S.O, S.P, { accent: true, w: 3 }), line(S.P, S.N, { w: 1.4, dash: true }), dot(S.P, { accent: true, r: 5 })];
  if (A < 0 || m <= 180) out.push(angle(S.O, S.X2, S.P, A < 0 ? `−${r}°` : `${A}°`, { r: 22, lr: 14 }));
  else {
    const dx = S.P[0] - S.O[0], dy = S.P[1] - S.O[1], L = Math.hypot(dx, dy) || 1;
    out.push(text([S.P[0] + (dx / L) * 20, S.P[1] + (dy / L) * 16], `${A}°`, { accent: true, size: 13 }));
  }
  if (A > 0 && m % 90 && m > 90) out.push(angle(S.O, near, S.P, `${r}°`, { r: 40 }));
  const q = [['I', 1, 1], ['II', -1, 1], ['III', -1, -1], ['IV', 1, -1]];
  for (const [n, sx, sy] of q) out.push(text([S.O[0] + sx * rad * 0.75, S.O[1] - sy * rad * 0.82], n, { size: 13 }));
  out.push(text(S.X2, 'x', { dx: -4, dy: -10, size: 13 }), text(S.Y2, 'y', { dx: 10, dy: 6, size: 13 }), text(S.O, 'O', { dx: -10, dy: 12, size: 13, bold: true }));
  return svg(out, label);
}
// Reference figure: 30-60-90 (1 : √3 : 2) and 45-45-90 (1 : 1 : √2) triangles.
const FIG_STD = (() => {
  const S = fit({ A: [0, 0], B: [Math.sqrt(3), 0], C: [Math.sqrt(3), 1], D: [2.35, 0], E: [3.75, 0], F: [3.75, 1.4] }, { pad: 40 });
  return svg([
    ...rtParts(S, { names: ['A', 'B', 'C'], ang: '30°', ang2: '60°', bl: '√3', pl: '1', hl: '2', noNames: true }),
    ...rtParts(S, { names: ['D', 'E', 'F'], ang: '45°', ang2: '45°', bl: '1', pl: '1', hl: '√2', noNames: true }),
  ], '30-60-90 ত্রিভুজের বাহু 1 : √3 : 2, 45-45-90 ত্রিভুজের বাহু 1 : 1 : √2');
})();
const types = [
  {
    id: 'ratio', lvl: 1, bn: 'একটি অনুপাত থেকে অন্যটি',
    gen() {
      let [p, b, h] = pick(TRIP);
      if (Math.random() < 0.5) [p, b] = [b, p];
      const R = { sin: [p, h], cos: [b, h], tan: [p, b], cot: [b, p], sec: [h, b], cosec: [h, p] };
      const keys = Object.keys(R);
      const g = pick(['sin', 'cos', 'tan', 'sec', 'cosec', 'cot']);
      let q;
      do { q = pick(keys); } while (q === g);
      const hasP = ['sin', 'tan', 'cot', 'cosec'].includes(g), hasB = ['cos', 'tan', 'cot', 'sec'].includes(g), hasH = ['sin', 'cos', 'sec', 'cosec'].includes(g);
      const find = !hasH ? `অতিভুজ = √(${p}² + ${b}²) = √${p * p + b * b} = ${h}` : !hasB ? `ভূমি = √(${h}² − ${p}²) = √${h * h - p * p} = ${b}` : `লম্ব = √(${h}² − ${b}²) = √${h * h - b * b} = ${p}`;
      const ans = F(...R[q]);
      return mkS({
        fig: rtFig(p, b, { pl: hasP ? `${p}` : '?', bl: hasB ? `${b}` : '?', hl: hasH ? `${h}` : '?', label: `${NAME[g]} θ = ${F(...R[g])}: সমকোণী ত্রিভুজে দুই বাহু জানা, তৃতীয় বাহু ?` }),
        en: `If ${NAME[g]} θ = ${F(...R[g])} (θ acute), find ${NAME[q]} θ.`,
        bn: `যদি ${NAME[g]} θ = ${F(...R[g])} হয় (θ সূক্ষ্মকোণ), তবে ${NAME[q]} θ-এর মান কত?`,
        ans, wrong: W(keys.filter((k) => k !== q).map((k) => F(...R[k]))),
        steps: [`${NAME[g]} θ = ${DEF[g]} = ${F(...R[g])}`, hasP && hasB ? `লম্ব = ${p}, ভূমি = ${b} ধরি` : hasP ? `লম্ব = ${p}, অতিভুজ = ${h} ধরি` : `ভূমি = ${b}, অতিভুজ = ${h} ধরি`, find, `${NAME[q]} θ = ${DEF[q]} = ${ans}`],
        trick: 'ত্রয়ী (3-4-5, 5-12-13, 8-15-17, 7-24-25) চিনে নিলে তৃতীয় বাহু সঙ্গে সঙ্গে পাওয়া যায়।',
      });
    },
  },
  {
    id: 'std', lvl: 1, bn: 'আদর্শ কোণের মান বসানো',
    gen() {
      const fns = Object.keys(SQ);
      let terms, val;
      do {
        terms = [0, 1, 2].map((i) => ({ c: ri(1, 4), fn: pick(fns), A: pick([30, 45, 60]), s: i === 0 ? 1 : pick([1, 1, -1]) }));
        val = terms.reduce((acc, t) => radd(acc, rmul([t.s * t.c, 1], SQ[t.fn][t.A])), [0, 1]);
      } while (val[0] === 0);
      const sw = terms.reduce((acc, t) => radd(acc, rmul([t.s * t.c, 1], SQ[SWAP[t.fn]][t.A])), [0, 1]);
      const no = terms.reduce((acc, t) => radd(acc, rmul([t.s, 1], SQ[t.fn][t.A])), [0, 1]);
      const sg = (t, i) => (i === 0 ? '' : t.s > 0 ? ' + ' : ' − ');
      const ex = terms.map((t, i) => `${sg(t, i)}${co(t.c)}${t.fn}²${t.A}°`).join('');
      const sub = terms.map((t, i) => `${sg(t, i)}${t.c} × ${Fr(SQ[t.fn][t.A])}`).join('');
      const ans = Fr(val);
      return mkS({
        fig: FIG_STD,
        en: `Find the value of ${ex}.`, bn: `${ex}-এর মান কত?`,
        ans, wrong: W(Fr(sw), Fr(no), Fr(radd(val, [1, 1])), Fr(radd(val, [1, 2])), Fr(rsub(val, [1, 2])), alt(...val)),
        steps: [...new Set(terms.map((t) => `${t.fn}²${t.A}° = ${Fr(SQ[t.fn][t.A])}`))].concat([`মান বসিয়ে: ${sub}`, `= ${ans}`]),
        trick: 'বর্গের মান মুখস্থ: sin² 30°, 45°, 60° = 1/4, 2/4, 3/4; cos² উল্টো; tan² = 1/3, 1, 3 — বর্গমূল ছাড়াই সরাসরি যোগ করো।',
      });
    },
  },
  {
    id: 'rad', lvl: 1, bn: 'ডিগ্রি ↔ রেডিয়ান',
    gen() {
      const j = Math.random() < 0.7 ? 2 * ri(1, 24) : 2 * ri(0, 23) + 1; // D = 7.5 j
      const D = 7.5 * j;
      const ds = Number.isInteger(D) ? `${D}°` : `${Math.floor(D)}°30′`;
      const piS = (n, d) => { const [a, b] = red(n, d); return `${a === 1 ? '' : a}π${b === 1 ? '' : '/' + b}`; };
      const rs = piS(j, 24), [ra, rb] = red(j, 24);
      if (Math.random() < 0.5) return mkS({
        en: `Express ${ds} in radians.`, bn: `${ds}-কে রেডিয়ানে প্রকাশ করো।`,
        ans: rs, wrong: [piS(j, 12), piS(j, 48), piS(j + 2, 24), piS(j + 1, 12), piS(j + 4, 24)].filter((x) => x !== rs),
        steps: ['রেডিয়ান = ডিগ্রি × π/180', Number.isInteger(D) ? `= ${D} × π/180` : `${ds} = ${D}°, তাই = ${D} × π/180`, `= ${rs}`],
        trick: '15° = π/12 একক ধরো: ডিগ্রি ÷ 15 = π/12-এর কত গুণ (যেমন 135° = 9 × π/12 = 3π/4)।',
      });
      return mk({
        en: `Express ${rs} radians in degrees.`, bn: `${rs} রেডিয়ানকে ডিগ্রিতে প্রকাশ করো।`,
        ans: D, unit: '°', wrong: [2 * D, D / 2, D + 30],
        steps: ['ডিগ্রি = রেডিয়ান × 180/π', `π-এর জায়গায় 180° বসাও: ${ra === 1 ? '' : ra + ' × '}180°${rb === 1 ? '' : '/' + rb}`, `= ${f(D)}°`],
        trick: 'π লেখা থাকলে সোজা π = 180° বসিয়ে দাও।',
      });
    },
  },
  {
    id: 'compl', lvl: 1, bn: 'পূরক কোণ: sin(90° − θ) = cos θ',
    gen() {
      const [f1, f2] = pick([['sin', 'cos'], ['cos', 'sin'], ['tan', 'cot'], ['cot', 'tan'], ['sec', 'cosec'], ['cosec', 'sec']]);
      let x, p, q, c1, c2, A1, A2;
      do {
        x = ri(4, 30); p = ri(1, 5); q = ri(1, 5); c1 = ri(-15, 30);
        c2 = 90 - (p + q) * x - c1; A1 = p * x + c1; A2 = q * x + c2;
      } while (p === q || A1 <= 5 || A2 <= 5 || Math.abs(c2) > 40);
      const lin = (k, c) => `${co(k)}x${c > 0 ? ' + ' + c : c < 0 ? ' − ' + -c : ''}`;
      const eqW = (c2 - c1) / (p - q);
      return mk({
        fig: rtFig(Math.tan((A1 * Math.PI) / 180), 1, { ang: 'A', ang2: 'C', legend: [`∠A = (${lin(p, c1)})°`, `∠C = (${lin(q, c2)})°`], label: 'সমকোণী ত্রিভুজের দুই সূক্ষ্মকোণ: যোগফল 90°' }),
        en: `If ${f1}(${lin(p, c1)})° = ${f2}(${lin(q, c2)})°, where both angles are acute, find x.`,
        bn: `যদি ${f1}(${lin(p, c1)})° = ${f2}(${lin(q, c2)})° হয় এবং দুটি কোণই সূক্ষ্মকোণ, তবে x কত?`,
        ans: x, unit: '°', wrong: [eqW, (180 - c1 - c2) / (p + q), x + 5],
        steps: [`${f1} A = ${f2} B হলে A + B = 90°`, `(${lin(p, c1)}) + (${lin(q, c2)}) = 90`, `${p + q}x ${c1 + c2 >= 0 ? '+ ' + (c1 + c2) : '− ' + -(c1 + c2)} = 90`, `${p + q}x = ${90 - c1 - c2}`, `x = ${x}°`],
        trick: 'sin↔cos, tan↔cot, sec↔cosec জোড়ায় সমান হলে কোণ দুটো যোগ করে 90° বসাও — কোণ দুটো সমান ধরো না।',
      });
    },
  },
  {
    id: 'value', lvl: 2, bn: 'tan θ দেওয়া, রাশির মান',
    gen() {
      let p, b, a, c, d, e;
      do { p = ri(1, 9); b = ri(1, 9); a = ri(1, 5); c = ri(1, 5); d = ri(1, 5); e = ri(1, 5); } while (p === b || gcd(p, b) !== 1 || d * p - e * b === 0 || d * b - e * p === 0);
      const ans = F(a * p + c * b, d * p - e * b);
      const ex = `(${co(a)}sin θ + ${co(c)}cos θ)/(${co(d)}sin θ − ${co(e)}cos θ)`;
      return mkS({
        fig: rtFig(p, b, { pl: `${p}`, bl: `${b}`, label: `tan θ = ${F(p, b)}: লম্ব ${p}, ভূমি ${b}` }),
        en: `If tan θ = ${F(p, b)}, find the value of ${ex}.`, bn: `যদি tan θ = ${F(p, b)} হয়, তবে ${ex}-এর মান কত?`,
        ans, wrong: W(F(a * b + c * p, d * b - e * p), F(a * p - c * b, d * p + e * b), F(a + c, d - e), F(d * p - e * b, a * p + c * b), alt(a * p + c * b, d * p - e * b)),
        steps: ['লব ও হরকে cos θ দিয়ে ভাগ করি', `= (${co(a)}tan θ + ${c})/(${co(d)}tan θ − ${e})`, `= (${a} × ${F(p, b)} + ${c})/(${d} × ${F(p, b)} − ${e})`, ...(b === 1 ? [] : [`লব ও হরকে ${b} দিয়ে গুণ করে: (${a * p} + ${c * b})/(${d * p} − ${e * b})`]), `= ${a * p + c * b}/${d * p - e * b < 0 ? `(${F(d * p - e * b)})` : d * p - e * b} = ${ans}`],
        trick: 'sin ও cos দুটোই প্রথম ঘাতে থাকলে cos θ দিয়ে ভাগ করো — tan θ ছাড়া কিছু লাগবে না।',
      });
    },
  },
  {
    id: 'pyth', lvl: 2, bn: 'sec θ + tan θ দেওয়া (sec² − tan² = 1)',
    gen() {
      let a, b;
      do { a = ri(2, 9); b = ri(1, 7); } while (b >= a || gcd(a, b) !== 1);
      const st = Math.random() < 0.5;
      const [P, Q, s1, s2] = st ? ['sec', 'tan', 'sin', 'cos'] : ['cosec', 'cot', 'cos', 'sin'];
      const k = F(a, b), inv = F(b, a), big = F(a * a + b * b, 2 * a * b), sm = F(a * a - b * b, 2 * a * b), rr = F(a * a - b * b, a * a + b * b);
      const ask = pick(['diff', 'big', 'sm', 'rr']);
      const ans = { diff: inv, big, sm, rr }[ask];
      const qn = { diff: `${P} θ − ${Q} θ`, big: `${P} θ`, sm: `${Q} θ`, rr: `${s1} θ` }[ask];
      const steps = [`${P}²θ − ${Q}²θ = 1`, `a² − b² ভেঙে: (${P} θ + ${Q} θ)(${P} θ − ${Q} θ) = 1`, `${P} θ − ${Q} θ = 1 ÷ ${k} = ${inv}`];
      if (ask === 'big' || ask === 'rr') steps.push(`যোগ করে: 2 ${P} θ = ${k} + ${inv} = ${F(a * a + b * b, a * b)} → ${P} θ = ${big}`);
      if (ask === 'sm' || ask === 'rr') steps.push(`বিয়োগ করে: 2 ${Q} θ = ${k} − ${inv} = ${F(a * a - b * b, a * b)} → ${Q} θ = ${sm}`);
      if (ask === 'rr') steps.push(`${s1} θ = ${Q} θ/${P} θ = ${sm} ÷ ${big} = ${rr}`);
      return mkS({
        en: `If ${P} θ + ${Q} θ = ${k}, find ${qn}.`, bn: `যদি ${P} θ + ${Q} θ = ${k} হয়, তবে ${qn}-এর মান কত?`,
        ans, wrong: W([inv, big, sm, rr, F(a * a + b * b, a * a - b * b), F(2 * a * b, a * a + b * b), F(a * a - b * b, a * b)].filter((x) => x !== ans), alt(a, b)),
        steps,
        trick: `${P} θ + ${Q} θ = k হলে ${P} θ − ${Q} θ = 1/k; ${s1 === 'sin' ? 'sin' : 'cos'} θ = (k² − 1)/(k² + 1) সরাসরি সূত্র।`,
      });
    },
  },
  {
    id: 'sincos', lvl: 2, bn: 'sin θ ± cos θ দেওয়া → sin θ cos θ',
    gen() {
      let m, n;
      const plus = Math.random() < 0.6;
      if (plus) { do { n = ri(3, 15); m = ri(n + 1, 2 * n); } while (m * m >= 2 * n * n || gcd(m, n) !== 1); } else { do { n = ri(2, 15); m = ri(1, n - 1); } while (gcd(m, n) !== 1); }
      const num = plus ? m * m - n * n : n * n - m * m;
      const ans = F(num, 2 * n * n);
      const op = plus ? '+' : '−';
      return mkS({
        en: pick([`If sin θ ${op} cos θ = ${F(m, n)}, find sin θ cos θ.`, `Given that sin θ ${op} cos θ = ${F(m, n)}, what is the value of sin θ · cos θ?`, `sin θ ${op} cos θ = ${F(m, n)}. Then sin θ cos θ = ?`]), bn: `যদি sin θ ${op} cos θ = ${F(m, n)} হয়, তবে sin θ cos θ-এর মান কত?`,
        ans, wrong: W(F(m * m + n * n, 2 * n * n), F(num, n * n), F(m, 2 * n), F(-num, 2 * n * n), alt(num, 2 * n * n)),
        steps: ['দুপাশে বর্গ করি', `sin²θ + cos²θ ${op} 2 sin θ cos θ = ${F(m * m, n * n)}`, `1 ${op} 2 sin θ cos θ = ${F(m * m, n * n)}`, `2 sin θ cos θ = ${F(num, n * n)}`, `sin θ cos θ = ${ans}`],
        trick: '(sin θ + cos θ)² = 1 + 2 sin θ cos θ, আর (sin θ − cos θ)² = 1 − 2 sin θ cos θ।',
      });
    },
  },
  {
    id: 'maxmin', lvl: 2, bn: 'a sin θ + b cos θ-এর বৃহত্তম/ক্ষুদ্রতম মান',
    gen() {
      let a, b;
      if (Math.random() < 0.5) { const [x, y] = pick(TRIP.slice(0, 4)), k = ri(1, 2); [a, b] = Math.random() < 0.5 ? [x * k, y * k] : [y * k, x * k]; } else { do { a = ri(1, 7); b = ri(1, 7); } while (a === b); }
      const c = pick([0, 0, ri(1, 12)]), mx = Math.random() < 0.5, s = mx ? 1 : -1, N = a * a + b * b;
      const ex = (cc, sg, NN) => {
        if (isSq(NN)) return F(cc + sg * Math.sqrt(NN));
        const r = surd(NN);
        return cc === 0 ? (sg > 0 ? r : '−' + r) : `${cc} ${sg > 0 ? '+' : '−'} ${r}`;
      };
      const ans = ex(c, s, N);
      const R = isSq(N) ? `${Math.sqrt(N)}` : surd(N);
      return mkS({
        en: `Find the ${mx ? 'maximum' : 'minimum'} value of ${co(a)}sin θ + ${co(b)}cos θ${c ? ' + ' + c : ''}.`,
        bn: `${co(a)}sin θ + ${co(b)}cos θ${c ? ' + ' + c : ''}-এর ${mx ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} মান কত?`,
        ans, wrong: W(ex(c, -s, N), ex(c, s, (a + b) * (a + b)), ex(c, s, N * N), ex(c, -s, (a + b) * (a + b)), ex(c, s, N + 1), ex(c + 1, s, N)),
        steps: [`a sin θ + b cos θ-এর মান −√(a² + b²) থেকে +√(a² + b²)`, `√(${a}² + ${b}²) = √${N} = ${R}`, ...(c ? [`${mx ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} = ${c}${mx ? ' + ' : ' − '}${R}`] : []), `${mx ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} মান = ${ans}`],
        trick: 'a আর b যোগ করা নয় — বর্গের যোগফলের বর্গমূল: √(a² + b²)।',
      });
    },
  },
  {
    id: 'recip', lvl: 3, bn: 'x + 1/x ধাঁচ (tan θ + cot θ ইত্যাদি)',
    gen() {
      const [P, Q] = pick([['tan', 'cot'], ['sin', 'cosec'], ['cos', 'sec']]);
      const k = ri(2, 12), ask = pick(['sq', 'sq', 'cube', 'four']);
      const sq = k * k - 2, cube = k ** 3 - 3 * k, four = sq * sq - 2;
      const ans = { sq, cube, four }[ask];
      const pw = { sq: '²', cube: '³', four: '⁴' }[ask];
      const steps = [`${Q} θ = 1/${P} θ, তাই এটি x + 1/x = ${k} ধাঁচ`, `বর্গ করো: ${P}²θ + 2 + ${Q}²θ = ${k * k}`, `${P}²θ + ${Q}²θ = (${k})² − 2 = ${sq}`];
      if (ask === 'cube') steps.push(`${P}³θ + ${Q}³θ = k³ − 3k = ${k ** 3} − ${3 * k}`, `= ${cube}`);
      if (ask === 'four') steps.push(`${P}⁴θ + ${Q}⁴θ = (${sq})² − 2 = ${sq * sq} − 2`, `= ${four}`);
      return mk({
        en: pick([`If ${P} θ + ${Q} θ = ${k}, find ${P}${pw}θ + ${Q}${pw}θ.`, `Given ${P} θ + ${Q} θ = ${k}, what is the value of ${P}${pw}θ + ${Q}${pw}θ?`, `${P} θ + ${Q} θ = ${k}. Then ${P}${pw}θ + ${Q}${pw}θ = ?`]), bn: `যদি ${P} θ + ${Q} θ = ${k} হয়, তবে ${P}${pw}θ + ${Q}${pw}θ-এর মান কত?`,
        ans, wrong: [k * k, k * k + 2, k ** 3, sq * sq, k ** 3 - 3, sq + 2],
        steps,
        trick: 'x + 1/x = k হলে x² + 1/x² = k² − 2, x³ + 1/x³ = k³ − 3k।',
      });
    },
  },
  {
    id: 'minsq', lvl: 3, bn: 'a tan²θ + b cot²θ-এর ক্ষুদ্রতম মান',
    gen() {
      let x, y;
      do { x = ri(1, 6); y = ri(1, 6); } while (x === y);
      if (Math.random() < 0.5) {
        const m = ri(1, 4), a = m * x * x, b = m * y * y, ans = 2 * m * x * y;
        return mk({
          en: pick([`Find the minimum value of ${co(a)}tan²θ + ${co(b)}cot²θ.`, `What is the least value of ${co(a)}tan²θ + ${co(b)}cot²θ?`]), bn: `${co(a)}tan²θ + ${co(b)}cot²θ-এর ক্ষুদ্রতম মান কত?`,
          ans, wrong: [a + b, m * x * y, 2 * (a + b), Math.abs(a - b)],
          steps: ['AM ≥ GM: a tan²θ + b cot²θ ≥ 2√(a tan²θ · b cot²θ)', 'tan θ · cot θ = 1, তাই ≥ 2√(ab)', `= 2√(${a} × ${b}) = 2√${a * b}`, `= 2 × ${m * x * y} = ${ans}`],
          trick: 'tan²θ আর cot²θ-এর গুণফল 1 — তাই সরাসরি 2√(ab)।',
        });
      }
      const a = x * x, b = y * y, ans = (x + y) ** 2;
      return mk({
        en: pick([`Find the minimum value of ${co(a)}sec²θ + ${co(b)}cosec²θ.`, `What is the least value of ${co(a)}sec²θ + ${co(b)}cosec²θ?`]), bn: `${co(a)}sec²θ + ${co(b)}cosec²θ-এর ক্ষুদ্রতম মান কত?`,
        ans, wrong: [a + b, 2 * x * y, a + b + x * y, 2 * (a + b)],
        steps: ['sec²θ = 1 + tan²θ, cosec²θ = 1 + cot²θ', `রাশি = ${a + b} + ${co(a)}tan²θ + ${co(b)}cot²θ`, `ক্ষুদ্রতম = ${a + b} + 2√(${a} × ${b}) = ${a + b} + ${2 * x * y}`, `= ${ans}`],
        trick: 'a sec²θ + b cosec²θ-এর ক্ষুদ্রতম মান (√a + √b)²।',
      });
    },
  },
  {
    id: 'pow4', lvl: 3, bn: 'sin θ ± cos θ দেওয়া → sin⁴ + cos⁴ / sin³ ± cos³',
    gen() {
      const plus = Math.random() < 0.55;
      let m, n;
      if (plus) { do { n = ri(3, 9); m = ri(n + 1, 2 * n); } while (m * m >= 2 * n * n || gcd(m, n) !== 1); } else { do { n = ri(2, 9); m = ri(1, n - 1); } while (gcd(m, n) !== 1); }
      const op = plus ? '+' : '−';
      const sc = red(plus ? m * m - n * n : n * n - m * m, 2 * n * n), s = [m, n];
      const four = rsub([1, 1], rmul([2, 1], rmul(sc, sc)));
      const cube = plus ? rmul(s, rsub([1, 1], sc)) : rmul(s, radd([1, 1], sc));
      const q4 = Math.random() < 0.5;
      const ans = Fr(q4 ? four : cube);
      const wrong = q4
        ? W(Fr(rsub([1, 1], rmul(sc, sc))), Fr(rsub([1, 1], rmul([2, 1], sc))), Fr(rmul(sc, sc)), Fr(radd([1, 1], rmul([2, 1], rmul(sc, sc)))), alt(...four))
        : W(Fr(plus ? rmul(s, radd([1, 1], sc)) : rmul(s, rsub([1, 1], sc))), Fr(plus ? rsub([1, 1], sc) : radd([1, 1], sc)), Fr(rmul(s, rsub([1, 1], rmul([2, 1], sc)))), alt(...cube));
      const pw = q4 ? '⁴' : '³', ask = `sin${pw}θ ${q4 ? '+' : op} cos${pw}θ`;
      const tp = ri(0, 2);
      return mkS({
        en: [`If sin θ ${op} cos θ = ${F(m, n)}, find ${ask}.`, `Given sin θ ${op} cos θ = ${F(m, n)}, what is the value of ${ask}?`, `sin θ ${op} cos θ = ${F(m, n)}. Then ${ask} = ?`][tp],
        bn: `যদি sin θ ${op} cos θ = ${F(m, n)} হয়, তবে ${ask}-এর মান কত?`,
        ans, wrong,
        steps: [`বর্গ করে: 1 ${op} 2 sin θ cos θ = ${F(m * m, n * n)}`, `sin θ cos θ = ${Fr(sc)}`, q4 ? `sin⁴θ + cos⁴θ = 1 − 2(sin θ cos θ)² = 1 − 2 × ${Fr(rmul(sc, sc))}` : `${ask} = (sin θ ${op} cos θ)(1 ${plus ? '−' : '+'} sin θ cos θ) = ${F(m, n)} × ${Fr(plus ? rsub([1, 1], sc) : radd([1, 1], sc))}`, `= ${ans}`],
        trick: q4 ? 'sin⁴ + cos⁴ = (sin² + cos²)² − 2sin²cos² = 1 − 2(sin cos)²।' : 'a³ ± b³ = (a ± b)(a² ∓ ab + b²), আর sin² + cos² = 1।',
      });
    },
  },
  {
    id: 'quad', lvl: 1, bn: 'চতুর্ভাগ ও চিহ্ন (ASTC): 90°-এর বড় কোণ',
    gen() {
      const r = pick([30, 45, 60]), fn = pick(['sin', 'cos', 'tan', 'cot', 'sec', 'cosec']);
      const form = pick(['180−', '180+', '360−', '360+', 'neg', '180−', '180+', '360−']);
      const A = { '180−': 180 - r, '180+': 180 + r, '360−': 360 - r, '360+': 360 + r, neg: -r }[form];
      const sg = Math.sign(FN[fn](RAD(A)));
      const base = VAL[fn][r], ans = sg > 0 ? base : neg(base);
      const Q = { '180−': 'II', '180+': 'III', '360−': 'IV', '360+': 'I', neg: 'IV' }[form];
      const POS = { I: 'সব অনুপাত', II: 'শুধু sin ও cosec', III: 'শুধু tan ও cot', IV: 'শুধু cos ও sec' };
      const As = A < 0 ? `(−${r}°)` : ` ${A}°`;
      const steps = form === 'neg'
        ? [`${['cos', 'sec'].includes(fn) ? `${fn}(−θ) = ${fn} θ (চিহ্ন বদলায় না)` : `${fn}(−θ) = −${fn} θ`}`, `${fn}${As} = ${sg > 0 ? '' : '−'}${fn} ${r}°`, `= ${ans}`]
        : [`${A}° = ${form.slice(0, 3)}° ${form[3]} ${r}° → ${Q} চতুর্ভাগ`, `${Q} চতুর্ভাগে ${POS[Q]} ধনাত্মক`, `${fn}${As} = ${sg > 0 ? '+' : '−'}${fn} ${r}° (180° বা 360°-এর সঙ্গে অনুপাত বদলায় না)`, `= ${ans}`];
      const pool = ['1/2', '√3/2', '1/√2', '√3', '1/√3', '1', '2', '√2', '2/√3'];
      return mkS({
        fig: circFig(A, r, `${A}° কোণের প্রান্তিক বাহু ${Q} চতুর্ভাগে, x-অক্ষের সঙ্গে ${r}°`),
        en: pick([`Find the value of ${fn}${As}.`, `What is the exact value of ${fn}${As}?`]),
        bn: `${fn}${As}-এর মান কত?`,
        ans, wrong: W(neg(ans), VAL[SWAP[fn]][r], neg(VAL[SWAP[fn]][r] || '1'), VAL[fn][90 - r], neg(VAL[fn][90 - r] || '1'), shuffle(pool).flatMap((x) => [x, neg(x)])).filter((x) => x !== ans),
        steps,
        trick: 'ASTC: I-এ সব (All), II-এ Sin, III-এ Tan, IV-এ Cos ধনাত্মক; 180° ± θ বা 360° − θ হলে অনুপাত একই থাকে, শুধু চিহ্ন দেখো।',
      });
    },
  },
  {
    id: 'complv', lvl: 1, bn: 'পূরক কোণের রাশির মান (sin 37°/cos 53° ধাঁচ)',
    gen() {
      const CT = [
        (a) => [`(sin ${a}°/cos ${90 - a}°)`, `sin ${a}° = cos ${90 - a}°, তাই sin ${a}°/cos ${90 - a}° = 1`],
        (a) => [`(tan ${a}° tan ${90 - a}°)`, `tan ${90 - a}° = cot ${a}°, তাই tan ${a}° cot ${a}° = 1`],
        (a) => [`(sin²${a}° + sin²${90 - a}°)`, `sin ${90 - a}° = cos ${a}°, তাই sin²${a}° + cos²${a}° = 1`],
        (a) => [`(cos ${a}° cosec ${90 - a}°)`, `cosec ${90 - a}° = sec ${a}°, তাই cos ${a}° sec ${a}° = 1`],
        (a) => [`(sec²${a}° − cot²${90 - a}°)`, `cot ${90 - a}° = tan ${a}°, তাই sec²${a}° − tan²${a}° = 1`],
        (a) => [`(cosec²${a}° − tan²${90 - a}°)`, `tan ${90 - a}° = cot ${a}°, তাই cosec²${a}° − cot²${a}° = 1`],
        (a) => [`(cot ${a}°/tan ${90 - a}°)`, `tan ${90 - a}° = cot ${a}°, তাই ভাগফল = 1`],
        (a) => [`(cos²${a}° + cos²${90 - a}°)`, `cos ${90 - a}° = sin ${a}°, তাই cos²${a}° + sin²${a}° = 1`],
      ];
      const ids = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3);
      const angs = shuffle([...Array(35)].map((_, i) => i + 10).filter((x) => x !== 30)).slice(0, 3);
      const cs = [ri(1, 6), ri(1, 6), ri(1, 5)], sub = Math.random() < 0.5;
      const terms = ids.map((k, i) => CT[k](angs[i]));
      const val = cs[0] + cs[1] + (sub ? -cs[2] : cs[2]);
      const ex = `${co(cs[0])}${terms[0][0]} + ${co(cs[1])}${terms[1][0]} ${sub ? '−' : '+'} ${co(cs[2])}${terms[2][0]}`;
      const ans = F(val);
      return mkS({
        fig: rtFig(Math.tan((angs[0] * Math.PI) / 180), 1, { ang: `${angs[0]}°`, ang2: `${90 - angs[0]}°`, label: `সমকোণী ত্রিভুজে ${angs[0]}° ও ${90 - angs[0]}° পূরক কোণ` }),
        en: `Find the value of ${ex}.`, bn: `${ex}-এর মান কত?`,
        ans, wrong: W(F(cs[0] + cs[1] + (sub ? cs[2] : -cs[2])), F(cs[0] - cs[1] + (sub ? -cs[2] : cs[2])), F(val + 1), F(val - 1), F(0), F(cs[0] * cs[1]), F(val + 2)).filter((x) => x !== ans),
        steps: [...terms.map((t) => t[1]), `মান = ${cs[0]} × 1 + ${cs[1]} × 1 ${sub ? '−' : '+'} ${cs[2]} × 1`, `= ${ans}`],
        trick: 'দুটি কোণের যোগফল 90° দেখলেই sin↔cos, tan↔cot, sec↔cosec বদলে নাও — প্রতিটি বন্ধনী 1 হয়ে যায়।',
      });
    },
  },
  {
    id: 'prod89', lvl: 2, bn: 'tan 1° · tan 2° … tan 89° ধাঁচের গুণফল',
    gen() {
      const v = ri(0, 9), pool = ['0', '1', '√3', '1/√3', '2', '−1', '1/2', '89'];
      if (v <= 3) {
        const fn = pick(['tan', 'cot']);
        let s, d; do { d = pick([1, 1, 2, 3, 5]); s = ri(1, 9); } while ((90 - 2 * s) % d !== 0);
        const has45 = (45 - s) % d === 0, lg = v === 3;
        const seq = `${fn} ${s}° ${lg ? '+ log ' : '· '}${fn} ${s + d}° ${lg ? '+ log ' : '· '}${fn} ${s + 2 * d}° ${lg ? '+' : '·'} … ${lg ? '+ log ' : '· '}${fn} ${90 - s}°`;
        const ex = lg ? `log ${seq}` : seq, ans = lg ? '0' : '1';
        return mkS({
          en: `Find the value of ${ex}.`, bn: `${ex}-এর মান কত?`,
          ans, wrong: W(pool.filter((x) => x !== ans)),
          steps: [`${fn} θ · ${fn}(90° − θ) = ${fn} θ · ${SWAP[fn]} θ = 1`, `জোড়া: (${s}°, ${90 - s}°), (${s + d}°, ${90 - s - d}°), … — প্রতিটি জোড়ার গুণফল 1`, has45 ? `মাঝের ${fn} 45° = 1` : 'সব পদ জোড়ায় মিলে যায়', lg ? 'log a + log b = log(ab), তাই যোগফল = log(গুণফল) = log 1' : 'গুণফল = 1 × 1 × … × 1', `= ${ans}`],
          trick: lg ? 'log-এর যোগফল = গুণফলের log; গুণফল 1 হলে log 1 = 0।' : 'θ আর 90° − θ জোড়া বাঁধো: tan × cot = 1।',
        });
      }
      if (v <= 6) {
        const fn = pick(['tan', 'cot']), k = ri(2, 3), extra = pick([null, 30, 45, 60]);
        const base = shuffle([...Array(44)].map((_, i) => i + 1).filter((x) => x !== 30)).slice(0, k);
        const angs = [...base, ...base.map((a) => 90 - a), ...(extra ? [extra] : [])].sort((a, b) => a - b);
        const ex = angs.map((a) => `${fn} ${a}°`).join(' · ');
        const ans = extra ? VAL[fn][extra] : '1';
        return mkS({
          en: `Find the value of ${ex}.`, bn: `${ex}-এর মান কত?`,
          ans, wrong: W(pool.filter((x) => x !== ans), VAL[SWAP[fn]][extra || 30]).filter((x) => x !== ans),
          steps: [`জোড়া: ${base.map((a) => `(${a}°, ${90 - a}°)`).join(', ')} — প্রতিটির যোগফল 90°`, `${fn} θ · ${fn}(90° − θ) = 1, তাই প্রতিটি জোড়া = 1`, extra ? `বাকি থাকল ${fn} ${extra}° = ${VAL[fn][extra]}` : 'কোনো পদ বাকি নেই', `= ${ans}`],
          trick: 'জোড়া বাঁধার পর যে কোণটি একা থাকে, উত্তর শুধু তারই মান।',
        });
      }
      const fn = pick(['cos', 'cos', 'sin']);
      let s, d, e; do { d = pick([1, 2, 5, 10]); s = fn === 'cos' ? ri(1, 10) : 0; e = (fn === 'cos' ? 90 : 180) + d * ri(1, 8); } while ((90 - s) % d !== 0 || (e - s) % d !== 0 || (fn === 'sin' && 180 % d !== 0));
      const ex = `(${fn} ${s}°)(${fn} ${s + d}°)(${fn} ${s + 2 * d}°) … (${fn} ${e}°)`;
      return mkS({
        en: `Find the value of ${ex}.`, bn: `${ex}-এর মান কত?`,
        ans: '0', wrong: W(pool.filter((x) => x !== '0')),
        steps: [`কোণগুলো ${s}° থেকে ${d}° করে বাড়ছে, ${e}° পর্যন্ত`, fn === 'cos' ? 'এর মধ্যে 90° আছে, আর cos 90° = 0' : 'এর মধ্যে 0° (এবং 180°) আছে, আর sin 0° = 0', 'একটি গুণনীয়ক 0 হলে পুরো গুণফল 0', '= 0'],
        trick: 'cos-এর গুণফলে 90° বা sin-এর গুণফলে 0°/180° থাকলে উত্তর সোজা 0।',
      });
    },
  },
  {
    id: 'sqsum', lvl: 2, bn: 'sin²1° + sin²2° + … ধাঁচের যোগফল',
    gen() {
      const fn = pick(['sin', 'cos']), d = pick([1, 2, 3, 5, 6, 9, 10, 15, 18]);
      const st = pick([0, d, d]), en = pick([90, 90 - d]);
      const angs = []; for (let a = st; a <= en; a += d) angs.push(a);
      const inner = angs.filter((a) => a > 0 && a < 90 && a !== 45), pairs = inner.length / 2;
      const h45 = angs.includes(45), h0 = angs.includes(0), h90 = angs.includes(90);
      const ends = (fn === 'sin' ? (h90 ? 1 : 0) : (h0 ? 1 : 0));
      const val = pairs + (h45 ? 0.5 : 0) + ends;
      const ex = angs.length <= 4 ? angs.map((a) => `${fn}²${a}°`).join(' + ') : `${fn}²${angs[0]}° + ${fn}²${angs[1]}° + ${fn}²${angs[2]}° + … + ${fn}²${en}°`;
      const steps = [`${fn}²θ + ${fn}²(90° − θ) = ${fn}²θ + ${SWAP[fn]}²θ = 1`, `0° ও 90°, 45° বাদে বাকি ${inner.length}টি পদ → ${pairs}টি জোড়া → ${pairs}`];
      if (h45) steps.push(`${fn}²45° = 1/2`);
      if (h0) steps.push(`${fn}²0° = ${fn === 'sin' ? 0 : 1}`);
      if (h90) steps.push(`${fn}²90° = ${fn === 'sin' ? 1 : 0}`);
      steps.push(`যোগফল = ${f(val)}`);
      return mk({
        en: pick([`Find the value of ${ex}.`, `Evaluate: ${ex}.`]), bn: `${ex}-এর মান কত?`,
        ans: val, wrong: [angs.length / 2, angs.length, val + 0.5, val - 0.5, pairs, val + 1],
        steps,
        trick: 'এক লাইনে: (0° ও 90° বাদে) পদসংখ্যা ÷ 2, তারপর প্রান্ত যোগ — sin²90° = 1, cos²0° = 1, sin²0° = cos²90° = 0।',
      });
    },
  },
  {
    id: 'put', lvl: 2, bn: 'শর্ত থেকে θ বা সম্পর্ক বের করে মান বসানো',
    gen() {
      const V = pick(['θ', 'θ', 'A', 'x']), v = ri(0, 5), n = ri(3, 40), m = ri(2, 30);
      const W1 = ['0', '1', '2', '−1', '1/2', '4'];
      if (v === 0) {
        const q = pick([[`cos²${V} + cos⁴${V}`, ['sin ' + V + ' = 1 − sin²' + V + ' = cos²' + V, `cos²${V} + cos⁴${V} = sin ${V} + sin²${V}`]], [`cos¹²${V} + 3cos¹⁰${V} + 3cos⁸${V} + cos⁶${V}`, [`sin ${V} = cos²${V}`, `রাশি = (cos⁴${V} + cos²${V})³ = (sin²${V} + sin ${V})³`]], [`cot²${V} − cos²${V}`, [`sin ${V} = cos²${V}`, `cot²${V} − cos²${V} = cos²${V}(1/sin²${V} − 1) = cos²${V} × cos²${V}/sin²${V} = sin²${V}/sin²${V}`]]]);
        return mkS({
          en: `If sin ${V} + sin²${V} = 1, find the value of ${q[0]}.`, bn: `যদি sin ${V} + sin²${V} = 1 হয়, তবে ${q[0]}-এর মান কত?`,
          ans: '1', wrong: W1.filter((x) => x !== '1'),
          steps: [...q[1], '= 1'],
          trick: 'sin θ = 1 − sin²θ = cos²θ — এই রূপান্তরটাই পুরো প্রশ্ন।',
        });
      }
      if (v === 1) {
        const q = pick([[`sin²${V} + sin⁴${V}`, `sin²${V} + sin⁴${V} = cos ${V} + cos²${V}`], [`sin⁴${V} + 2sin⁶${V} + sin⁸${V}`, `রাশি = (sin²${V} + sin⁴${V})² = (cos ${V} + cos²${V})²`]]);
        return mkS({
          en: `If cos ${V} + cos²${V} = 1, find the value of ${q[0]}.`, bn: `যদি cos ${V} + cos²${V} = 1 হয়, তবে ${q[0]}-এর মান কত?`,
          ans: '1', wrong: W1.filter((x) => x !== '1'),
          steps: [`cos ${V} = 1 − cos²${V} = sin²${V}`, q[1], '= 1'],
          trick: 'cos θ = sin²θ বসিয়ে দাও।',
        });
      }
      if (v === 2) {
        const [P, Q] = pick([['tan', 'cot'], ['sin', 'cosec'], ['cos', 'sec']]);
        const ex = `${P}${sup(n)}${V} + ${Q}${sup(m)}${V}`;
        return mkS({
          en: `If ${P} ${V} + ${Q} ${V} = 2, find the value of ${ex}.`, bn: `যদি ${P} ${V} + ${Q} ${V} = 2 হয়, তবে ${ex}-এর মান কত?`,
          ans: '2', wrong: ['1', '0', `2${sup(n)}`, '4', `2${sup(n + m)}`],
          steps: [`x + 1/x = 2 হলে x = 1 (কারণ (x − 1)² = 0)`, `তাই ${P} ${V} = 1, ${Q} ${V} = 1`, `${ex} = 1 + 1`, '= 2'],
          trick: 'x + 1/x = 2 মানেই x = 1; তখন যেকোনো ঘাত 1।',
        });
      }
      if (v === 3) {
        const cond = pick([`sin ${V} = cos ${V}`, `tan ${V} = 1`, `sin ${V} − cos ${V} = 0`, `sec ${V} = cosec ${V}`, `sin ${V} + cos ${V} = √2`, `cot ${V} = 1`]);
        const k = 2 * ri(1, 5), e = pick(['sc', 'sc', 'secc', 'tc']);
        if (e === 'sc') {
          const ans = F(1, 2 ** (k / 2 - 1));
          return mkS({
            en: `If ${cond} (${V} acute), find sin${sup(k)}${V} + cos${sup(k)}${V}.`, bn: `যদি ${cond} হয় (${V} সূক্ষ্মকোণ), তবে sin${sup(k)}${V} + cos${sup(k)}${V}-এর মান কত?`,
            ans, wrong: W(F(1, 2 ** (k / 2)), F(2, 1), F(1, 2 ** k), F(1, 1), F(1, k)).filter((x) => x !== ans),
            steps: [`শর্ত থেকে ${V} = 45°`, `sin 45° = cos 45° = 1/√2, তাই (1/√2)${sup(k)} = 1/${2 ** (k / 2)}`, `রাশি = 2 × 1/${2 ** (k / 2)}`, `= ${ans}`],
            trick: 'শর্তটা একটাই কোণ বলে দিলে সোজা সেই কোণ বসাও (value putting)।',
          });
        }
        if (e === 'secc') {
          const ans = F(2 ** (k / 2 + 1));
          return mkS({
            en: `If ${cond} (${V} acute), find sec${sup(k)}${V} + cosec${sup(k)}${V}.`, bn: `যদি ${cond} হয় (${V} সূক্ষ্মকোণ), তবে sec${sup(k)}${V} + cosec${sup(k)}${V}-এর মান কত?`,
            ans, wrong: W(F(2 ** (k / 2)), F(2), F(2 ** k), F(2 ** (k + 1)), F(4 * k), F(2 ** (k / 2 + 2)), '√2', '1').filter((x) => x !== ans),
            steps: [`শর্ত থেকে ${V} = 45°`, `sec 45° = cosec 45° = √2, তাই (√2)${sup(k)} = ${2 ** (k / 2)}`, `রাশি = 2 × ${2 ** (k / 2)}`, `= ${ans}`],
            trick: 'sin = cos হলে কোণটা 45°।',
          });
        }
        return mkS({
          en: `If ${cond} (${V} acute), find tan${sup(n)}${V} + cot${sup(m)}${V}.`, bn: `যদি ${cond} হয় (${V} সূক্ষ্মকোণ), তবে tan${sup(n)}${V} + cot${sup(m)}${V}-এর মান কত?`,
          ans: '2', wrong: ['1', '0', `2${sup(n)}`, '√2'],
          steps: [`শর্ত থেকে ${V} = 45°`, 'tan 45° = cot 45° = 1', 'রাশি = 1 + 1', '= 2'],
          trick: '45°-এ tan = cot = 1, তাই ঘাত যা-ই হোক মান 1।',
        });
      }
      // sin θ + cos θ = √2 cos θ family
      const ask = pick(['cot', 'tan', 'cs']);
      const ans = { cot: '√2 + 1', tan: '√2 − 1', cs: `√2 sin ${V}` }[ask];
      const q = { cot: `cot ${V}`, tan: `tan ${V}`, cs: `cos ${V} − sin ${V}` }[ask];
      return mkS({
        en: `If sin ${V} + cos ${V} = √2 cos ${V}, find ${q}.`, bn: `যদি sin ${V} + cos ${V} = √2 cos ${V} হয়, তবে ${q}-এর মান কত?`,
        ans, wrong: ask === 'cs' ? [`√2 cos ${V}`, `−√2 sin ${V}`, `√2 tan ${V}`, `sin ${V}`] : W(['√2 + 1', '√2 − 1', '√2', '1/√2', '1'].filter((x) => x !== ans)),
        steps: [`sin ${V} = (√2 − 1) cos ${V}`, ask === 'cs' ? `দুপাশে (√2 + 1) গুণ: (√2 + 1) sin ${V} = (2 − 1) cos ${V} = cos ${V}` : `tan ${V} = √2 − 1`, ask === 'cs' ? `cos ${V} − sin ${V} = √2 sin ${V}` : ask === 'cot' ? `cot ${V} = 1/(√2 − 1) = (√2 + 1)/((√2)² − 1)` : `tan ${V} = √2 − 1`, `= ${ans}`],
        trick: '(√2 − 1)(√2 + 1) = 1 — তাই এদের একটি অন্যটির অন্যোন্যক।',
      });
    },
  },
  {
    id: 'c15', lvl: 2, bn: 'sin 15°, tan 75° ইত্যাদি (compound angle-এর মান)',
    gen() {
      const s15 = '(√3 − 1)/(2√2)', c15 = '(√3 + 1)/(2√2)';
      const B = [
        ['sin 15°', s15, ['sin 15° = sin(45° − 30°) = sin 45° cos 30° − cos 45° sin 30°', '= (1/√2)(√3/2) − (1/√2)(1/2)']],
        ['cos 15°', c15, ['cos 15° = cos(45° − 30°) = cos 45° cos 30° + sin 45° sin 30°', '= (1/√2)(√3/2) + (1/√2)(1/2)']],
        ['sin 75°', c15, ['sin 75° = sin(45° + 30°) = sin 45° cos 30° + cos 45° sin 30°', '= (1/√2)(√3/2) + (1/√2)(1/2)']],
        ['cos 75°', s15, ['cos 75° = cos(45° + 30°) = cos 45° cos 30° − sin 45° sin 30°', '= (1/√2)(√3/2) − (1/√2)(1/2)']],
        ['tan 15°', '2 − √3', ['tan(45° − 30°) = (1 − 1/√3)/(1 + 1/√3) = (√3 − 1)/(√3 + 1)', '= (√3 − 1)²/2 = (4 − 2√3)/2']],
        ['tan 75°', '2 + √3', ['tan(45° + 30°) = (1 + 1/√3)/(1 − 1/√3) = (√3 + 1)/(√3 − 1)', '= (√3 + 1)²/2 = (4 + 2√3)/2']],
        ['cot 15°', '2 + √3', ['cot 15° = tan 75°', '= (√3 + 1)/(√3 − 1)']],
        ['cot 75°', '2 − √3', ['cot 75° = tan 15°', '= (√3 − 1)/(√3 + 1)']],
        ['sin 105°', c15, ['sin 105° = sin(60° + 45°) = sin 60° cos 45° + cos 60° sin 45°', '= (√3/2)(1/√2) + (1/2)(1/√2)']],
        ['cos 105°', '(1 − √3)/(2√2)', ['cos 105° = cos(60° + 45°) = cos 60° cos 45° − sin 60° sin 45°', '= (1/2)(1/√2) − (√3/2)(1/√2)']],
        ['tan 15° + tan 75°', '4', ['tan 15° = 2 − √3, tan 75° = 2 + √3', 'যোগফল = (2 − √3) + (2 + √3)']],
        ['tan 75° − tan 15°', '2√3', ['tan 75° = 2 + √3, tan 15° = 2 − √3', 'বিয়োগফল = (2 + √3) − (2 − √3)']],
        ['tan 15° tan 75°', '1', ['tan 75° = cot 15° (পূরক কোণ)', 'tan 15° cot 15° = 1']],
        ['tan 15° + cot 15°', '4', ['tan 15° = 2 − √3, cot 15° = 2 + √3', 'যোগফল = 4 (অথবা tan + cot = 2/sin 30°)']],
        ['sin 15° cos 15°', '1/4', ['sin 15° cos 15° = ½ × 2 sin 15° cos 15° = ½ sin 30°', '= ½ × ½']],
        ['cos²15° − sin²15°', '√3/2', ['cos²A − sin²A = cos 2A', '= cos 30°']],
        ['cos 15° − sin 15°', '1/√2', ['cos 15° − sin 15° = (√3 + 1 − √3 + 1)/(2√2)', '= 2/(2√2)']],
        ['cos 15° + sin 15°', '√3/√2', ['cos 15° + sin 15° = (√3 + 1 + √3 − 1)/(2√2)', '= 2√3/(2√2)']],
        ['tan²15° + tan²75°', '14', ['(2 − √3)² + (2 + √3)² = (7 − 4√3) + (7 + 4√3)', 'যোগফল = 14']],
        ['sin 75° sin 15°', '1/4', ['sin 75° = cos 15°, তাই sin 75° sin 15° = sin 15° cos 15°', '= ½ sin 30° = ¼']],
        ['(1 + tan 15°)/(1 − tan 15°)', '√3', ['(1 + tan A)/(1 − tan A) = tan(45° + A)', '= tan 60°']],
        ['(1 − tan 15°)/(1 + tan 15°)', '1/√3', ['(1 − tan A)/(1 + tan A) = tan(45° − A)', '= tan 30°']],
      ];
      const [q, ans, st] = pick(B);
      const pool = shuffle([...new Set(B.map((b) => b[1]))].filter((x) => x !== ans));
      return mkS({
        en: pick([`Find the value of ${q}.`, `What is the exact value of ${q}?`, `${q} = ?`, `Evaluate ${q}.`, `The value of ${q} is:`]), bn: `${q}-এর মান কত?`,
        ans, wrong: W(ans.includes('−') ? ans.replace('−', '+') : ans.replace('+', '−'), pool).filter((x) => x !== ans),
        steps: [...st, `= ${ans}`],
        trick: 'tan 15° = 2 − √3, tan 75° = 2 + √3, sin 15° = cos 75° = (√3 − 1)/(2√2) — এই তিনটে মুখস্থ রাখো।',
      });
    },
  },
  {
    id: 'dbl', lvl: 2, bn: 'sin 2θ, cos 2θ, tan 2θ',
    gen() {
      if (Math.random() < 0.35) {
        const A = pick([15, 22.5, 30]), As = A === 22.5 ? '22½°' : `${A}°`, D = 2 * A;
        const fm = pick([
          [`2 sin ${As} cos ${As}`, 'sin', '2 sin A cos A = sin 2A'], [`cos²${As} − sin²${As}`, 'cos', 'cos²A − sin²A = cos 2A'],
          [`2cos²${As} − 1`, 'cos', '2cos²A − 1 = cos 2A'], [`1 − 2sin²${As}`, 'cos', '1 − 2sin²A = cos 2A'],
          [`2 tan ${As}/(1 − tan²${As})`, 'tan', '2 tan A/(1 − tan²A) = tan 2A'], [`2 tan ${As}/(1 + tan²${As})`, 'sin', '2 tan A/(1 + tan²A) = sin 2A'],
          [`(1 − tan²${As})/(1 + tan²${As})`, 'cos', '(1 − tan²A)/(1 + tan²A) = cos 2A'],
        ]);
        const ans = VAL[fm[1]][D];
        return mkS({
          en: `Find the value of ${fm[0]}.`, bn: `${fm[0]}-এর মান কত?`,
          ans, wrong: W(VAL[fm[1]][A === 22.5 ? 30 : A], VAL[SWAP[fm[1]]][D], ['1/2', '√3/2', '1/√2', '1', '√3', '1/√3', '2']).filter((x) => x !== ans),
          steps: [fm[2], `A = ${As}, 2A = ${D}°`, `= ${fm[1]} ${D}°`, `= ${ans}`],
          trick: 'রাশিটা কোন double-angle সূত্র সেটা চিনে ফেলো, তারপর কোণ দ্বিগুণ করে মান বসাও।',
        });
      }
      let [p, b, h] = pick(TRIP.slice(0, 5));
      if (Math.random() < 0.5) [p, b] = [b, p];
      const g = pick(['sin', 'cos', 'tan']), gv = { sin: F(p, h), cos: F(b, h), tan: F(p, b) }[g];
      const ask = pick(['sin', 'cos', 'tan']);
      const S2 = F(2 * p * b, h * h), C2 = F(b * b - p * p, h * h), T2 = F(2 * p * b, b * b - p * p);
      const ans = { sin: S2, cos: C2, tan: T2 }[ask];
      const steps = [`${g} θ = ${gv} → লম্ব ${p}, ভূমি ${b}, অতিভুজ ${h}`, `sin θ = ${F(p, h)}, cos θ = ${F(b, h)}`];
      if (ask === 'sin') steps.push(`sin 2θ = 2 sin θ cos θ = 2 × ${F(p, h)} × ${F(b, h)}`);
      if (ask === 'cos') steps.push(`cos 2θ = cos²θ − sin²θ = ${F(b * b, h * h)} − ${F(p * p, h * h)}`);
      if (ask === 'tan') steps.push(`tan θ = ${F(p, b)}`, `tan 2θ = 2 tan θ/(1 − tan²θ) = ${F(2 * p, b)} ÷ ${F(b * b - p * p, b * b)}`);
      steps.push(`= ${ans}`);
      return mkS({
        fig: rtFig(p, b, { pl: g === 'cos' ? '?' : `${p}`, bl: g === 'sin' ? '?' : `${b}`, hl: g === 'tan' ? '?' : `${h}`, label: `${g} θ = ${gv}: তৃতীয় বাহু ?` }),
        en: `If ${g} θ = ${gv} (θ acute), find ${ask} 2θ.`, bn: `যদি ${g} θ = ${gv} হয় (θ সূক্ষ্মকোণ), তবে ${ask} 2θ-এর মান কত?`,
        ans, wrong: W([S2, C2, T2, F(2 * p, h), F(p * p - b * b, h * h), F(2 * p, b), F(2 * p * b, h), F(b * b - p * p, 2 * h * h)].filter((x) => x !== ans)),
        steps,
        trick: 'ত্রিভুজ p, b, h থেকে সরাসরি: sin 2θ = 2pb/h², cos 2θ = (b² − p²)/h², tan 2θ = 2pb/(b² − p²) — sin 2θ ≠ 2 sin θ।',
      });
    },
  },
  {
    id: 'angAB', lvl: 2, bn: 'sin(A + B), cos(A − B) দেওয়া → A, B',
    gen() {
      const [S, D] = pick([[60, 0], [60, 30], [90, 0], [90, 30], [90, 60]]);
      const A = (S + D) / 2, B = (S - D) / 2;
      const f1 = pick(Object.keys(VAL).filter((k) => VAL[k][S] !== undefined && !(k === 'cot' && S === 60 && Math.random() < 0.5)));
      const f2 = pick(Object.keys(VAL).filter((k) => VAL[k][D] !== undefined));
      const ask = pick(['A', 'B', 'A', 'B']);
      const ans = ask === 'A' ? A : B;
      return mk({
        en: `If ${f1}(A + B) = ${VAL[f1][S]} and ${f2}(A − B) = ${VAL[f2][D]}, where 0° < A + B ≤ 90° and A ≥ B, find ${ask}.`,
        bn: `যদি ${f1}(A + B) = ${VAL[f1][S]} এবং ${f2}(A − B) = ${VAL[f2][D]} হয় (0° < A + B ≤ 90°, A ≥ B), তবে ${ask}-এর মান কত?`,
        ans, unit: '°', wrong: [ask === 'A' ? B : A, S, D || S / 2 + 15, S / 2, ans + 15],
        steps: [`${f1}(A + B) = ${VAL[f1][S]} → A + B = ${S}°`, `${f2}(A − B) = ${VAL[f2][D]} → A − B = ${D}°`, ask === 'A' ? `যোগ করে: 2A = ${S + D}°` : `বিয়োগ করে: 2B = ${S - D}°`, `${ask} = ${ans}°`],
        trick: 'দুই সমীকরণ থেকে A + B ও A − B বের করো; যোগ করলে 2A, বিয়োগ করলে 2B।',
      });
    },
  },
  {
    id: 'compound', lvl: 3, bn: 'sin(A ± B), cos(A ± B), tan(A + B) (অনুপাত থেকে)',
    gen() {
      if (Math.random() < 0.3) {
        let p, q; do { q = ri(2, 9); p = ri(1, q - 1); } while (gcd(p, q) !== 1);
        const t2 = F(q - p, q + p);
        return mk({
          en: `If tan A = ${F(p, q)} and tan B = ${t2}, where A and B are acute, find A + B.`,
          bn: `যদি tan A = ${F(p, q)} এবং tan B = ${t2} হয় (A, B সূক্ষ্মকোণ), তবে A + B কত?`,
          ans: 45, unit: '°', wrong: [60, 30, 90, 75],
          steps: ['tan(A + B) = (tan A + tan B)/(1 − tan A tan B)', `লব = ${F(p, q)} + ${t2} = ${F(p * p + q * q, q * (q + p))}`, `হর = 1 − ${F(p, q)} × ${t2} = ${F(p * p + q * q, q * (q + p))}`, 'tan(A + B) = 1', 'A + B = 45°'],
          trick: 'tan B = (1 − tan A)/(1 + tan A) হলে সবসময় A + B = 45°।',
        });
      }
      let [p1, b1, h1] = pick(TRIP.slice(0, 5)), [p2, b2, h2] = pick(TRIP.slice(0, 5));
      if (Math.random() < 0.5) [p1, b1] = [b1, p1];
      if (Math.random() < 0.5) [p2, b2] = [b2, p2];
      const H = h1 * h2;
      const V = { 'sin(A + B)': F(p1 * b2 + b1 * p2, H), 'sin(A − B)': F(p1 * b2 - b1 * p2, H), 'cos(A + B)': F(b1 * b2 - p1 * p2, H), 'cos(A − B)': F(b1 * b2 + p1 * p2, H) };
      if (b1 * b2 !== p1 * p2) V['tan(A + B)'] = F(p1 * b2 + p2 * b1, b1 * b2 - p1 * p2);
      const ask = pick(Object.keys(V)), ans = V[ask];
      const g1 = pick(['sin', 'cos', 'tan']), g2 = pick(['sin', 'cos', 'tan']);
      const gv = (g, p, b, h) => ({ sin: F(p, h), cos: F(b, h), tan: F(p, b) }[g]);
      const steps = [`${g1} A = ${gv(g1, p1, b1, h1)} → sin A = ${F(p1, h1)}, cos A = ${F(b1, h1)}, tan A = ${F(p1, b1)}`, `${g2} B = ${gv(g2, p2, b2, h2)} → sin B = ${F(p2, h2)}, cos B = ${F(b2, h2)}, tan B = ${F(p2, b2)}`];
      const fx = {
        'sin(A + B)': `sin A cos B + cos A sin B = ${F(p1 * b2, H)} + ${F(b1 * p2, H)}`,
        'sin(A − B)': `sin A cos B − cos A sin B = ${F(p1 * b2, H)} − ${F(b1 * p2, H)}`,
        'cos(A + B)': `cos A cos B − sin A sin B = ${F(b1 * b2, H)} − ${F(p1 * p2, H)}`,
        'cos(A − B)': `cos A cos B + sin A sin B = ${F(b1 * b2, H)} + ${F(p1 * p2, H)}`,
        'tan(A + B)': `(tan A + tan B)/(1 − tan A tan B) = (${F(p1, b1)} + ${F(p2, b2)})/(1 − ${F(p1 * p2, b1 * b2)})`,
      };
      steps.push(`${ask} = ${fx[ask]}`, `= ${ans}`);
      const kn = (g, p, b, h) => ({ pl: g === 'cos' ? '?' : `${p}`, bl: g === 'sin' ? '?' : `${b}`, hl: g === 'tan' ? '?' : `${h}` });
      return mkS({
        fig: rt2Fig({ p: p1, b: b1, ...kn(g1, p1, b1, h1) }, { p: p2, b: b2, ...kn(g2, p2, b2, h2) }, `কোণ A-র ত্রিভুজ (${g1} A = ${gv(g1, p1, b1, h1)}) ও কোণ B-র ত্রিভুজ (${g2} B = ${gv(g2, p2, b2, h2)})`),
        en: `If ${g1} A = ${gv(g1, p1, b1, h1)} and ${g2} B = ${gv(g2, p2, b2, h2)}, where A and B are acute angles, find ${ask}.`,
        bn: `যদি ${g1} A = ${gv(g1, p1, b1, h1)} এবং ${g2} B = ${gv(g2, p2, b2, h2)} হয় (A, B সূক্ষ্মকোণ), তবে ${ask}-এর মান কত?`,
        ans, wrong: W([...new Set(Object.values(V))].filter((x) => x !== ans), F(p1 * p2 + b1 * b2 + 1, H), alt(p1 * b2 + b1 * p2, H)).filter((x) => x !== ans),
        steps,
        trick: 'দুটো ত্রিভুজ এঁকে sin, cos পড়ে নাও; হর সবসময় h₁h₂ — লবের চারটে গুণফলের কোনটা লাগবে শুধু সেটা ঠিক করো। cos(A ± B)-তে চিহ্ন উল্টো।',
      });
    },
  },
  {
    id: 'elim', lvl: 3, bn: 'θ অপনয়ন (Eliminating θ)',
    gen() {
      const v = ri(0, 5);
      let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (a === b);
      if (v <= 1 || v === 3) {
        const [P, Q, sg] = v === 0 ? ['sec', 'tan', '−'] : v === 1 ? ['cos', 'sin', '+'] : ['cosec', 'cot', '−'];
        const ans = a * a * b * b;
        const id = { sec: 'sec²θ − tan²θ = 1', cos: 'cos²θ + sin²θ = 1', cosec: 'cosec²θ − cot²θ = 1' }[P];
        return mk({
          en: `If x = ${a} ${P} θ and y = ${b} ${Q} θ, find the value of ${b * b}x² ${sg} ${a * a}y².`,
          bn: `যদি x = ${a} ${P} θ এবং y = ${b} ${Q} θ হয়, তবে ${b * b}x² ${sg} ${a * a}y²-এর মান কত?`,
          ans, wrong: [a * a + b * b, 2 * ans, a * b, Math.abs(b * b - a * a) || a + b, ans / 2],
          steps: [`${P} θ = x/${a}, ${Q} θ = y/${b}`, id, `x²/${a * a} ${sg} y²/${b * b} = 1`, `${a * a * b * b} দিয়ে গুণ করে: ${b * b}x² ${sg} ${a * a}y² = ${ans}`],
          trick: 'x, y থেকে অনুপাত দুটো আলাদা করো, তারপর যে অভেদে এ দুটো আছে তাতে বসাও।',
        });
      }
      if (v === 2) {
        const ans = a * a + b * b;
        return mk({
          en: `If x = ${a} cos θ + ${b} sin θ and y = ${a} sin θ − ${b} cos θ, find x² + y².`,
          bn: `যদি x = ${a} cos θ + ${b} sin θ এবং y = ${a} sin θ − ${b} cos θ হয়, তবে x² + y²-এর মান কত?`,
          ans, wrong: [(a + b) ** 2, Math.abs(a * a - b * b) || a * b, 2 * ans, a * a * b * b],
          steps: [`x² = ${a * a}cos²θ + ${b * b}sin²θ + ${2 * a * b} sin θ cos θ`, `y² = ${a * a}sin²θ + ${b * b}cos²θ − ${2 * a * b} sin θ cos θ`, `যোগ করে: ${a * a}(cos²θ + sin²θ) + ${b * b}(sin²θ + cos²θ)`, `= ${a * a} + ${b * b} = ${ans}`],
          trick: 'এই জোড়ায় মাঝের পদ কেটে যায়: x² + y² = a² + b²।',
        });
      }
      if (v === 4) {
        const r = ri(2, 15);
        return mk({
          en: `If x = ${r} sin θ cos φ, y = ${r} sin θ sin φ and z = ${r} cos θ, find x² + y² + z².`,
          bn: `যদি x = ${r} sin θ cos φ, y = ${r} sin θ sin φ এবং z = ${r} cos θ হয়, তবে x² + y² + z²-এর মান কত?`,
          ans: r * r, wrong: [r, 2 * r * r, 3 * r * r, r * r + 1],
          steps: [`x² + y² = ${r * r} sin²θ (cos²φ + sin²φ) = ${r * r} sin²θ`, `z² = ${r * r} cos²θ`, `x² + y² + z² = ${r * r}(sin²θ + cos²θ)`, `= ${r * r}`],
          trick: 'আগে φ সরাও (cos²φ + sin²φ = 1), তারপর θ।',
        });
      }
      const q = pick([
        ['If sin θ + cos θ = m and sec θ + cosec θ = n, then n(m² − 1) = ?', 'যদি sin θ + cos θ = m এবং sec θ + cosec θ = n হয়, তবে n(m² − 1) = ?', '2m', ['m', '2n', 'm²', '2'], ['m² − 1 = 2 sin θ cos θ', 'n = (sin θ + cos θ)/(sin θ cos θ) = m/(sin θ cos θ)', 'n(m² − 1) = m/(sin θ cos θ) × 2 sin θ cos θ', '= 2m']],
        ['If tan θ + sin θ = m and tan θ − sin θ = n, then m² − n² = ?', 'যদি tan θ + sin θ = m এবং tan θ − sin θ = n হয়, তবে m² − n² = ?', '4√(mn)', ['2√(mn)', '4mn', '√(mn)', 'm + n'], ['m² − n² = (m + n)(m − n) = 2 tan θ × 2 sin θ = 4 tan θ sin θ', 'mn = tan²θ − sin²θ = tan²θ sin²θ', '√(mn) = tan θ sin θ', 'm² − n² = 4√(mn)']],
        ['If x = sec θ + tan θ, then sec θ = ?', 'যদি x = sec θ + tan θ হয়, তবে sec θ = ?', '(x² + 1)/(2x)', ['(x² − 1)/(2x)', '(x² + 1)/x', '2x/(x² + 1)', '(x² − 1)/(x² + 1)'], ['sec θ − tan θ = 1/x', 'যোগ করে: 2 sec θ = x + 1/x', 'sec θ = (x² + 1)/(2x)', '= (x² + 1)/(2x)']],
        ['If x = cosec θ − sin θ and y = sec θ − cos θ, then x²y²(x² + y² + 3) = ?', 'যদি x = cosec θ − sin θ এবং y = sec θ − cos θ হয়, তবে x²y²(x² + y² + 3) = ?', '1', ['0', '2', '3', 'xy'], ['x = cos²θ/sin θ, y = sin²θ/cos θ', 'x²y² = sin²θ cos²θ; x² + y² + 3 = (cos⁶θ + sin⁶θ + 3sin²θcos²θ)/(sin²θ cos²θ)', 'cos⁶θ + sin⁶θ + 3sin²θcos²θ = 1', 'গুণফল = 1']],
      ]);
      return mkS({ en: q[0], bn: q[1], ans: q[2], wrong: q[3], steps: q[4], trick: 'প্রতীকী অপশন যাচাই: θ = 45° বা 30° বসিয়ে m, n-এর মান বের করে মিলিয়ে নাও।' });
    },
  },
  {
    id: 'simp', lvl: 3, bn: 'অভেদ সরলীকরণ (identity → মান/রাশি)',
    gen() {
      const V = pick(['θ', 'A', 'x', 'α']);
      const B = [
        [`(1 + tan²${V})(1 − sin²${V})`, '1', [`sec²${V}`, `cos²${V}`, `tan²${V}`, '0'], [`1 + tan²${V} = sec²${V}, 1 − sin²${V} = cos²${V}`, `sec²${V} × cos²${V} = 1`]],
        [`(1 + cot²${V})(1 − cos²${V})`, '1', [`cosec²${V}`, `sin²${V}`, `cot²${V}`, '0'], [`1 + cot²${V} = cosec²${V}, 1 − cos²${V} = sin²${V}`, `cosec²${V} × sin²${V} = 1`]],
        [`(sec ${V} − tan ${V})(1 + sin ${V})`, `cos ${V}`, [`sin ${V}`, `sec ${V}`, '1', `tan ${V}`], [`= ((1 − sin ${V})/cos ${V})(1 + sin ${V})`, `= (1 − sin²${V})/cos ${V} = cos²${V}/cos ${V}`]],
        [`√[(1 − sin ${V})/(1 + sin ${V})]`, `sec ${V} − tan ${V}`, [`sec ${V} + tan ${V}`, `cosec ${V} − cot ${V}`, `1 − tan ${V}`, `sec ${V} tan ${V}`], [`লব-হরকে (1 − sin ${V}) দিয়ে গুণ: √[(1 − sin ${V})²/cos²${V}]`, `= (1 − sin ${V})/cos ${V} = sec ${V} − tan ${V}`]],
        [`sec²${V} + cosec²${V}`, `sec²${V} cosec²${V}`, ['1', `tan²${V} + cot²${V}`, '2', `sec ${V} cosec ${V}`], [`= 1/cos²${V} + 1/sin²${V} = (sin²${V} + cos²${V})/(sin²${V} cos²${V})`, `= 1/(sin²${V} cos²${V})`]],
        [`sin⁴${V} − cos⁴${V}`, `2sin²${V} − 1`, ['1', `1 − 2sin²${V}`, `2cos²${V} − 1`, `sin²${V} + cos²${V}`], [`= (sin²${V} − cos²${V})(sin²${V} + cos²${V}) = sin²${V} − cos²${V}`, `= sin²${V} − (1 − sin²${V})`]],
        [`(sin ${V} + cos ${V})² + (sin ${V} − cos ${V})²`, '2', ['1', '0', `4 sin ${V} cos ${V}`, '4'], [`= (1 + 2 sin ${V} cos ${V}) + (1 − 2 sin ${V} cos ${V})`, 'মাঝের পদ কেটে যায়']],
        [`sin⁶${V} + cos⁶${V} + 3sin²${V} cos²${V}`, '1', ['0', '3', '2', `sin²${V} cos²${V}`], [`a³ + b³ = (a + b)³ − 3ab(a + b), a = sin²${V}, b = cos²${V}, a + b = 1`, `sin⁶ + cos⁶ = 1 − 3sin²${V}cos²${V}`]],
        [`cos ${V}/(1 − sin ${V}) + cos ${V}/(1 + sin ${V})`, `2 sec ${V}`, [`2 cos ${V}`, `2 cosec ${V}`, `sec ${V}`, `2 tan ${V}`], [`= cos ${V}(1 + sin ${V} + 1 − sin ${V})/(1 − sin²${V})`, `= 2cos ${V}/cos²${V} = 2/cos ${V}`]],
        [`sin ${V}/(1 + cos ${V}) + (1 + cos ${V})/sin ${V}`, `2 cosec ${V}`, [`2 sec ${V}`, `2 sin ${V}`, `cosec ${V}`, `2 cot ${V}`], [`= (sin²${V} + 1 + 2cos ${V} + cos²${V})/(sin ${V}(1 + cos ${V}))`, `= 2(1 + cos ${V})/(sin ${V}(1 + cos ${V})) = 2/sin ${V}`]],
        [`tan ${V}/(1 − cot ${V}) + cot ${V}/(1 − tan ${V})`, `1 + sec ${V} cosec ${V}`, [`sec ${V} cosec ${V}`, `1 − sec ${V} cosec ${V}`, `sec ${V} + cosec ${V}`, '2'], [`t = tan ${V} ধরলে = t²/(t − 1) − 1/(t(t − 1)) = (t³ − 1)/(t(t − 1))`, `= (t² + t + 1)/t = 1 + tan ${V} + cot ${V}`, `tan ${V} + cot ${V} = sec ${V} cosec ${V}`]],
        [`(1 + cot ${V} − cosec ${V})(1 + tan ${V} + sec ${V})`, '2', ['1', '0', `sec ${V} cosec ${V}`, '−1'], [`= ((sin ${V} + cos ${V} − 1)/sin ${V})((cos ${V} + sin ${V} + 1)/cos ${V})`, `= ((sin ${V} + cos ${V})² − 1)/(sin ${V} cos ${V}) = 2 sin ${V} cos ${V}/(sin ${V} cos ${V})`]],
        [`sec⁴${V} − sec²${V}`, `tan⁴${V} + tan²${V}`, [`tan⁴${V} − tan²${V}`, '1', `tan²${V}`, `sec²${V} − 1`], [`= sec²${V}(sec²${V} − 1) = (1 + tan²${V}) tan²${V}`, `= tan²${V} + tan⁴${V}`]],
        [`2(sin⁶${V} + cos⁶${V}) − 3(sin⁴${V} + cos⁴${V})`, '−1', ['1', '0', '5', '−5'], [`sin⁶ + cos⁶ = 1 − 3s²c², sin⁴ + cos⁴ = 1 − 2s²c²`, `= 2 − 6s²c² − 3 + 6s²c²`]],
        [`(sin ${V} + cosec ${V})² + (cos ${V} + sec ${V})² − (tan²${V} + cot²${V})`, '7', ['5', '9', '1', '3'], [`= sin² + cosec² + 2 + cos² + sec² + 2 − tan² − cot²`, `= 1 + 4 + (cosec² − cot²) + (sec² − tan²) = 5 + 1 + 1`]],
        [`cos²${V} + 1/(1 + cot²${V})`, '1', ['0', `2cos²${V}`, `cosec²${V}`, '2'], [`1/(1 + cot²${V}) = 1/cosec²${V} = sin²${V}`, `cos²${V} + sin²${V} = 1`]],
        [`(cosec ${V} − sin ${V})(sec ${V} − cos ${V})(tan ${V} + cot ${V})`, '1', ['2', `sin ${V} cos ${V}`, `sec ${V} cosec ${V}`, '0'], [`(cosec − sin) = cos²${V}/sin ${V}, (sec − cos) = sin²${V}/cos ${V}`, `গুণফল = sin ${V} cos ${V}; tan + cot = 1/(sin ${V} cos ${V})`]],
        [`sin²${V} tan ${V} + cos²${V} cot ${V} + 2 sin ${V} cos ${V}`, `tan ${V} + cot ${V}`, [`sin ${V} cos ${V}`, '1', `tan ${V} − cot ${V}`, '2'], [`= (sin⁴${V} + cos⁴${V} + 2sin²${V}cos²${V})/(sin ${V} cos ${V})`, `= (sin²${V} + cos²${V})²/(sin ${V} cos ${V}) = 1/(sin ${V} cos ${V})`]],
        [`(sin ${V} + cos ${V})(tan ${V} + cot ${V})`, `sec ${V} + cosec ${V}`, [`sec ${V} cosec ${V}`, `sin ${V} cos ${V}`, '1', `sec ${V} − cosec ${V}`], [`tan ${V} + cot ${V} = 1/(sin ${V} cos ${V})`, `(sin ${V} + cos ${V})/(sin ${V} cos ${V}) = 1/cos ${V} + 1/sin ${V}`]],
      ];
      const [q, ans, wr, st] = pick(B);
      return mkS({
        en: pick([`Simplify: ${q}`, `The value of ${q} is:`]), bn: `${q}-কে সরল করো।`,
        ans, wrong: wr, steps: [...st, `= ${ans}`],
        trick: `অভেদ সবার জন্য সত্য — ${V} = 45° (বা 0°, 30°) বসিয়ে রাশি ও অপশনের মান মিলিয়ে নাও।`,
      });
    },
  },
];

// ---------- round 3: extra PYQ patterns ----------
types.push(
  {
    id: 'pyth2', lvl: 3, bn: '(1 + sin θ)/(1 − sin θ) বা (sec θ + tan θ)/(sec θ − tan θ) = m',
    gen() {
      let p, q; do { p = ri(2, 9); q = ri(1, p - 1); } while (gcd(p, q) !== 1);
      const P2 = p * p, Q2 = q * q, H = P2 + Q2, D = P2 - Q2, E = 2 * p * q, cosT = Math.random() < 0.5;
      // sin-version: sin θ = D/H, cos θ = E/H ; cos-version (cosec/cot): cos θ = D/H, sin θ = E/H
      const sn = cosT ? [E, H] : [D, H], cs = cosT ? [D, H] : [E, H];
      const forms = cosT
        ? [`(cosec θ + cot θ)/(cosec θ − cot θ) = ${F(P2, Q2)}`, `(1 + cos θ)/(1 − cos θ) = ${F(P2, Q2)}`]
        : [`(sec θ + tan θ)/(sec θ − tan θ) = ${F(P2, Q2)}`, `(1 + sin θ)/(1 − sin θ) = ${F(P2, Q2)}`];
      const cond = pick(forms), ask = pick(['sin θ', 'cos θ', 'tan θ', 'sec θ']);
      const val = { 'sin θ': sn, 'cos θ': cs, 'tan θ': [sn[0], cs[0]], 'sec θ': [cs[1], cs[0]] }[ask];
      const ans = F(...val), base = cosT ? 'cos θ' : 'sin θ', bval = cosT ? cs : sn;
      return mkS({
        en: `If ${cond} and θ is acute, find ${ask}.`, bn: `${cond} এবং θ সূক্ষ্মকোণ হলে ${ask}-এর মান কত?`,
        ans, wrong: W(F(val[1], val[0]), F(Q2, P2), F(D, E) === ans ? F(E, D) : F(D, E), F(P2 - Q2, P2), F(Q2, H), alt(...val)).filter((x) => x !== ans),
        steps: [
          cond.startsWith('(1') ? `${cond.split(' = ')[0]} = ${F(P2, Q2)}` : `লব-হরকে ${cosT ? 'sin θ' : 'cos θ'} দিয়ে গুণ করলে রাশিটি (1 + ${base})/(1 − ${base}) হয়`,
          `Componendo-dividendo: ${base} = (m − 1)/(m + 1) = (${P2} − ${Q2})/(${P2} + ${Q2})`,
          `${base} = ${Fr(bval)}`,
          `ত্রিভুজ: ${D}, ${E}, ${H} (${D}² + ${E}² = ${H}²)`,
          `${ask} = ${ans}`,
        ],
        trick: '(1 + x)/(1 − x) = m ⇒ x = (m − 1)/(m + 1) — বাকিটা ত্রয়ী থেকে।',
      });
    },
  },
  {
    id: 'range2', lvl: 2, bn: 'a sin²θ + b cos²θ-এর পরিসর ও a cos²θ + b sec²θ-এর ক্ষুদ্রতম',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        let a, b; do { a = ri(1, 12); b = ri(1, 12); } while (a === b);
        const c = ri(0, 9), ask = pick(['max', 'min', 'diff']), lo = Math.min(a, b) + c, hi = Math.max(a, b) + c;
        const ex = `${co(a)}sin²θ + ${co(b)}cos²θ${c ? ' + ' + c : ''}`, ans = { max: hi, min: lo, diff: hi - lo }[ask];
        const what = { max: 'the greatest value', min: 'the least value', diff: 'the difference between the greatest and least values' }[ask];
        const wbn = { max: 'বৃহত্তম মান', min: 'ক্ষুদ্রতম মান', diff: 'বৃহত্তম ও ক্ষুদ্রতম মানের পার্থক্য' }[ask];
        return mkS({
          en: `Find ${what} of ${ex}.`, bn: `${ex}-এর ${wbn} কত?`,
          ans: String(ans), wrong: [String(a + b + c), String(ask === 'diff' ? a + b : ask === 'max' ? lo : hi), String(ans + 1), String(Math.abs(ans - 1) === ans ? ans + 2 : Math.abs(ans - 1)), String(ans + 2)],
          steps: [`cos²θ = 1 − sin²θ বসাও: ${co(a)}sin²θ + ${b}(1 − sin²θ)${c ? ' + ' + c : ''}`, `= ${b + c} ${a - b < 0 ? '−' : '+'} ${co(Math.abs(a - b))}sin²θ`, `0 ≤ sin²θ ≤ 1 → মান ${lo} থেকে ${hi}`, `${wbn} = ${ans}`],
          trick: 'a sin²θ + b cos²θ সবসময় a আর b-এর মাঝে থাকে (min(a, b) থেকে max(a, b))।',
        });
      }
      let u, v; do { u = ri(1, 6); v = ri(1, 6); } while (u <= v);
      const a = u * u, b = v * v, base = 2 * u * v;
      if (t === 2) {
        return mk({
          en: `Find the minimum value of ${co(a)}cos²θ + ${co(b)}sec²θ.`, bn: `${co(a)}cos²θ + ${co(b)}sec²θ-এর ক্ষুদ্রতম মান কত?`,
          ans: base, wrong: [a + b, 2 * a * b, u * v],
          steps: ['AM ≥ GM: a cos²θ + b sec²θ ≥ 2√(ab) (কারণ cos²θ × sec²θ = 1)', `2√(${a} × ${b}) = 2 × ${u * v} = ${base}`, `সমতা যখন cos²θ = √(b/a) = ${F(v, u)} ≤ 1 — সম্ভব, কারণ b ≤ a`, `ক্ষুদ্রতম মান = ${base}`],
          trick: 'b ≤ a হলে min = 2√(ab); b > a হলে cos²θ = 1-এ min = a + b।',
        });
      }
      return mk({
        en: `Find the minimum value of ${co(a)}cos²θ + ${co(b)}tan²θ.`, bn: `${co(a)}cos²θ + ${co(b)}tan²θ-এর ক্ষুদ্রতম মান কত?`,
        ans: base - b, wrong: [base, a + b, base + b],
        steps: [`tan²θ = sec²θ − 1 বসাও: ${co(a)}cos²θ + ${co(b)}sec²θ − ${b}`, `${co(a)}cos²θ + ${co(b)}sec²θ-এর ক্ষুদ্রতম = 2√(${a} × ${b}) = ${base} (b ≤ a)`, `ক্ষুদ্রতম মান = ${base} − ${b} = ${base - b}`],
        trick: 'tan²θ-কে sec²θ − 1 করে জোড়া (cos², sec²) বানাও, শেষে −b ভুলো না।',
      });
    },
  },
  {
    id: 'tri', lvl: 2, bn: 'ত্রিভুজের কোণ: A + B + C = 180° অভেদ',
    gen() {
      const [A, B, C] = shuffle(pick([['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z']]));
      const tri = [A, B, C].sort().join('');
      const bank = [
        { ex: `sin((${A} + ${B})/2) ÷ cos(${C}/2)`, ans: '1', st: [`(${A} + ${B})/2 = 90° − ${C}/2`, `sin(90° − ${C}/2) = cos(${C}/2)`, 'অনুপাত = 1'] },
        { ex: `tan((${A} + ${B})/2) · tan(${C}/2)`, ans: '1', st: [`(${A} + ${B})/2 = 90° − ${C}/2`, `tan((${A} + ${B})/2) = cot(${C}/2)`, `cot(${C}/2) · tan(${C}/2) = 1`] },
        { ex: `sin(${A} + ${B}) − sin ${C}`, ans: '0', st: [`${A} + ${B} = 180° − ${C}`, `sin(180° − ${C}) = sin ${C}`, `sin ${C} − sin ${C} = 0`] },
        { ex: `cos(${A} + ${B}) + cos ${C}`, ans: '0', st: [`${A} + ${B} = 180° − ${C}`, `cos(180° − ${C}) = −cos ${C}`, `−cos ${C} + cos ${C} = 0`] },
        { ex: `tan(${A} + ${B}) ÷ tan ${C}`, ans: '−1', st: [`${A} + ${B} = 180° − ${C}`, `tan(180° − ${C}) = −tan ${C}`, 'অনুপাত = −1'] },
        { ex: `sec²((${A} + ${B})/2) − cot²(${C}/2)`, ans: '1', st: [`(${A} + ${B})/2 = 90° − ${C}/2`, `sec(90° − ${C}/2) = cosec(${C}/2)`, `cosec²(${C}/2) − cot²(${C}/2) = 1`] },
        { ex: `cos((${A} + ${B})/2) ÷ sin(${C}/2)`, ans: '1', st: [`(${A} + ${B})/2 = 90° − ${C}/2`, `cos(90° − ${C}/2) = sin(${C}/2)`, 'অনুপাত = 1'] },
      ];
      const it = pick(bank);
      const TS = fit({ [A]: [0, 0], [B]: [4.2, 0], [C]: [1.4, 2.6] }, { pad: 44 }), tc = centroid([TS[A], TS[B], TS[C]]);
      return mkS({
        fig: svg([poly([TS[A], TS[B], TS[C]]), angle(TS[A], TS[B], TS[C], A, { r: 26 }), angle(TS[B], TS[C], TS[A], B, { r: 26 }), angle(TS[C], TS[A], TS[B], C, { r: 24 }), vlabel(TS[A], A, tc), vlabel(TS[B], B, tc), vlabel(TS[C], C, tc), text([388, 24], `${A} + ${B} + ${C} = 180°`, { accent: true, size: 14, anchor: 'end' })], `ত্রিভুজ ${tri}: ${A} + ${B} + ${C} = 180°`),
        en: `In triangle ${tri}, what is the value of ${it.ex}?`, bn: `ত্রিভুজ ${tri}-এ ${it.ex}-এর মান কত?`,
        ans: it.ans, wrong: ['0', '1', '−1', '2', '1/2'],
        steps: [`ত্রিভুজে ${A} + ${B} + ${C} = 180°`, ...it.st],
        trick: 'A + B = 180° − C, আর (A + B)/2 = 90° − C/2 — প্রথমটায় চিহ্ন বদলায় (cos, tan), দ্বিতীয়টায় অনুপাত বদলায় (sin↔cos)।',
      });
    },
  },
);

const G = (body, label, h = 195) =>`<svg viewBox="0 0 345 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_RT = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M40 160H270V40Z"/><path d="M255 160V145H270"/></g><path d="M90 160A50 50 0 0 0 84.3 136.9" fill="none" stroke="var(--c)" stroke-width="3"/><g fill="currentColor"><text x="96" y="152" fill="var(--c)">θ</text><text x="132" y="182">ভূমি (b)</text><text x="278" y="105">লম্ব (p)</text><text x="80" y="88">অতিভুজ (h)</text><text x="28" y="178">A</text><text x="266" y="178">B</text><text x="266" y="32">C</text></g>`,
  'সমকোণী ত্রিভুজ ABC: θ কোণ A-তে, লম্ব BC, ভূমি AB, অতিভুজ AC',
);
const FIG_COMP = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M40 160H270V40Z"/><path d="M255 160V145H270"/></g><path d="M88 160A48 48 0 0 0 82.6 138" fill="none" stroke="var(--c)" stroke-width="3"/><path d="M270 72A32 32 0 0 1 241.6 55" fill="none" stroke="var(--c)" stroke-width="3"/><g fill="currentColor"><text x="94" y="152" fill="var(--c)">θ</text><text x="214" y="86" fill="var(--c)">90° − θ</text><text x="60" y="36">sin θ = cos(90° − θ)</text></g>`,
  'সমকোণী ত্রিভুজে দুটি সূক্ষ্মকোণ θ এবং 90° − θ',
);

const FIG_ASTC = G(
  `<g stroke="currentColor" stroke-width="2"><path d="M30 100H315M172 10V190"/></g><g fill="currentColor" font-size="15"><text x="235" y="55">I: All (+)</text><text x="45" y="55">II: sin, cosec</text><text x="45" y="155">III: tan, cot</text><text x="215" y="155">IV: cos, sec</text><text x="300" y="118">0°</text><text x="178" y="24">90°</text><text x="32" y="118">180°</text><text x="178" y="186">270°</text></g><path d="M172 100L240 60" stroke="var(--c)" stroke-width="2.5"/>`,
  'চার চতুর্ভাগে কোন অনুপাত ধনাত্মক: I-এ সব, II-এ sin ও cosec, III-এ tan ও cot, IV-এ cos ও sec',
);

const lessons = [
  {
    t: 'ত্রিকোণমিতিক অনুপাত', lvl: 1, drill: ['ratio', 'value'],
    points: [
      'সমকোণী ত্রিভুজে θ কোণের বিপরীত বাহু = লম্ব (p), সংলগ্ন বাহু = ভূমি (b), সমকোণের বিপরীত বাহু = অতিভুজ (h)।',
      'sin θ = p/h, cos θ = b/h, tan θ = p/b।',
      'cosec θ = 1/sin θ, sec θ = 1/cos θ, cot θ = 1/tan θ।',
      'tan θ = sin θ/cos θ।',
      'একটা অনুপাত দেওয়া থাকলে দুটো বাহু ধরে নাও, পিথাগোরাস দিয়ে তৃতীয়টা বের করো।',
      'সূক্ষ্মকোণে sin θ, cos θ সবসময় 0 থেকে 1-এর মধ্যে; sec θ, cosec θ ≥ 1।',
    ],
    fig: FIG_RT,
    formula: ['sin θ = p/h, cos θ = b/h, tan θ = p/b', 'h² = p² + b²', 'cosec θ = 1/sin θ, sec θ = 1/cos θ, cot θ = 1/tan θ'],
    exs: [
      { q: 'cos θ = 12/13 হলে tan θ কত?', fig: rtFig(5, 12, { bl: '12', hl: '13', pl: '?', label: 'cos θ = 12/13: ভূমি 12, অতিভুজ 13, লম্ব ?' }), steps: ['ভূমি = 12, অতিভুজ = 13 ধরি', 'লম্ব = √(169 − 144) = √25 = 5', 'tan θ = লম্ব/ভূমি = 5/12'] },
      { q: 'sec θ = 17/8 হলে sin θ + cos θ কত?', steps: ['sec θ = অতিভুজ/ভূমি → ভূমি 8, অতিভুজ 17', 'লম্ব = √(289 − 64) = 15', 'sin θ + cos θ = 15/17 + 8/17 = 23/17'] },
    ],
  },
  {
    t: 'আদর্শ কোণের মান', lvl: 1, drill: ['std', 'c15'],
    points: [
      'sin 0° = 0, cos 0° = 1, tan 0° = 0।',
      'sin-এর মান 0°, 30°, 45°, 60°, 90°-তে: √0/2, √1/2, √2/2, √3/2, √4/2।',
      'cos-এর মান একই, উল্টো ক্রমে (90° থেকে 0°)।',
      'tan 90° ও sec 90° অসংজ্ঞাত (cos 90° = 0 দিয়ে ভাগ করা যায় না)।',
      '30-60-90 ত্রিভুজের বাহু 1 : √3 : 2, আর 45-45-90 ত্রিভুজের বাহু 1 : 1 : √2।',
    ],
    fig: FIG_STD,
    table: [
      ['sin 30°', '1/2'], ['sin 45°', '1/√2'], ['sin 60°', '√3/2'], ['sin 90°', '1'],
      ['cos 30°', '√3/2'], ['cos 45°', '1/√2'], ['cos 60°', '1/2'], ['cos 90°', '0'],
      ['tan 30°', '1/√3'], ['tan 45°', '1'], ['tan 60°', '√3'], ['tan 0°', '0'],
    ],
    exs: [
      { q: 'sin²30° + cos²60° + tan²45°-এর মান কত?', steps: ['sin²30° = 1/4, cos²60° = 1/4, tan²45° = 1', '1/4 + 1/4 + 1', '= 3/2'] },
      { q: '4 cot²60° + sec²30° − 2 sin²45° = ?', steps: ['cot²60° = 1/3, sec²30° = 4/3, sin²45° = 1/2', '4/3 + 4/3 − 1', '= 5/3'] },
    ],
  },
  {
    t: 'ডিগ্রি, রেডিয়ান ও চতুর্ভাগ (ASTC)', lvl: 1, drill: ['rad', 'quad'],
    points: [
      'π রেডিয়ান = 180°; 1 রেডিয়ান ≈ 57°17′; 1° = 60′, 1′ = 60″।',
      'ডিগ্রি থেকে রেডিয়ান: π/180 দিয়ে গুণ। রেডিয়ান থেকে ডিগ্রি: π-এর জায়গায় 180° বসাও।',
      'ASTC: I চতুর্ভাগে সব ধনাত্মক, II-এ sin/cosec, III-এ tan/cot, IV-এ cos/sec।',
      '180° ± θ বা 360° ± θ হলে অনুপাত একই থাকে, শুধু চিহ্ন চতুর্ভাগ দেখে বসাও।',
      '90° ± θ বা 270° ± θ হলে অনুপাত বদলে যায় (sin ↔ cos, tan ↔ cot, sec ↔ cosec)।',
      'cos(−θ) = cos θ, sin(−θ) = −sin θ, tan(−θ) = −tan θ।',
    ],
    fig: FIG_ASTC,
    formula: ['radian = degree × π/180', 'sin(180° − θ) = sin θ, cos(180° − θ) = −cos θ', 'sin(90° + θ) = cos θ, cos(90° + θ) = −sin θ'],
    table: [['30°', 'π/6'], ['45°', 'π/4'], ['60°', 'π/3'], ['90°', 'π/2'], ['120°', '2π/3'], ['135°', '3π/4'], ['150°', '5π/6'], ['360°', '2π']],
    exs: [
      { q: '22°30′-কে রেডিয়ানে প্রকাশ করো।', steps: ['30′ = 0.5°, তাই 22°30′ = 22.5°', '22.5 × π/180', '= π/8'] },
      { q: 'cos 240°-এর মান কত?', fig: circFig(240, 60, '240° কোণ III চতুর্ভাগে, রেফারেন্স কোণ 60°'), steps: ['240° = 180° + 60° → III চতুর্ভাগ', 'III-এ cos ঋণাত্মক', 'cos 240° = −cos 60° = −1/2'] },
    ],
  },
  {
    t: 'অভেদ (Identities) ও পূরক কোণ', lvl: 2, drill: ['compl', 'complv', 'prod89', 'sqsum', 'tri'],
    points: [
      'sin²θ + cos²θ = 1; sec²θ − tan²θ = 1; cosec²θ − cot²θ = 1।',
      'sin(90° − θ) = cos θ, tan(90° − θ) = cot θ, sec(90° − θ) = cosec θ।',
      'sin A = cos B বা tan A = cot B হলে A + B = 90°।',
      'tan θ · tan(90° − θ) = 1 — তাই tan 1° tan 2° … tan 89° = 1।',
      'sin²θ + sin²(90° − θ) = 1 — তাই sin²1° + … + sin²89° = 44 জোড়া + sin²45° = 44½।',
      'cos 1° cos 2° … cos 179°-এ cos 90° = 0 আছে, তাই গুণফল 0।',
    ],
    fig: FIG_COMP,
    formula: ['sin²θ + cos²θ = 1', 'sec²θ − tan²θ = 1', 'cosec²θ − cot²θ = 1', 'sin(90° − θ) = cos θ', 'tan θ × tan(90° − θ) = 1'],
    exs: [
      { q: 'sin 23°/cos 67° + tan 35° tan 55° − (sec²20° − cot²70°) = ?', steps: ['sin 23° = cos 67° → প্রথম পদ 1', 'tan 55° = cot 35° → দ্বিতীয় পদ 1', 'cot 70° = tan 20° → sec²20° − tan²20° = 1', '1 + 1 − 1 = 1'] },
      { q: 'sin²5° + sin²10° + … + sin²85° + sin²90° = ?', steps: ['পদ 5°, 10°, …, 90° → 18টি', '(5°, 85°) … (40°, 50°) → 8 জোড়া = 8', 'sin²45° = 1/2, sin²90° = 1', 'মোট = 8 + 1/2 + 1 = 9.5'] },
    ],
  },
  {
    t: 'একটা অনুপাত দেওয়া: রাশির মান, sec θ + tan θ = p, sin θ + cos θ = k', lvl: 2, drill: ['value', 'pyth', 'sincos', 'pow4', 'pyth2'],
    points: [
      'শুধু sin ও cos প্রথম ঘাতে থাকলে লব-হরকে cos θ দিয়ে ভাগ করে tan θ বসাও।',
      'sec θ + tan θ = p হলে sec θ − tan θ = 1/p; যোগ-বিয়োগ করে sec θ, tan θ পাওয়া যায়।',
      'sec θ + tan θ = p হলে sin θ = (p² − 1)/(p² + 1)।',
      'sin θ + cos θ = k হলে sin θ cos θ = (k² − 1)/2; sin θ − cos θ = k হলে sin θ cos θ = (1 − k²)/2।',
      'sin⁴ + cos⁴ = 1 − 2(sin cos)², sin⁶ + cos⁶ = 1 − 3(sin cos)²।',
      'x + 1/x = k হলে x² + 1/x² = k² − 2, x³ + 1/x³ = k³ − 3k (tan θ + cot θ-তে খাটে)।',
    ],
    formula: ['(sec θ + tan θ)(sec θ − tan θ) = 1', 'sin θ = (p² − 1)/(p² + 1), where p = sec θ + tan θ', '(sin θ + cos θ)² = 1 + 2 sin θ cos θ', 'sin⁶θ + cos⁶θ = 1 − 3 sin²θ cos²θ'],
    exs: [
      { q: 'tan θ = 3/4 হলে (2 sin θ + 3 cos θ)/(4 sin θ − cos θ) = ?', steps: ['লব-হরকে cos θ দিয়ে ভাগ: (2 tan θ + 3)/(4 tan θ − 1)', '= (3/2 + 3)/(3 − 1)', '= (9/2)/2 = 9/4'] },
      { q: 'sec θ + tan θ = 3 হলে sin θ কত?', steps: ['sec θ − tan θ = 1/3', 'যোগ: 2 sec θ = 10/3 → sec θ = 5/3; বিয়োগ: 2 tan θ = 8/3 → tan θ = 4/3', 'sin θ = tan θ/sec θ = 4/5', 'সূত্রে: (9 − 1)/(9 + 1) = 4/5'] },
      { q: 'sin θ + cos θ = 7/5 হলে sin θ cos θ ও sin⁴θ + cos⁴θ কত?', steps: ['বর্গ: 1 + 2 sin θ cos θ = 49/25', 'sin θ cos θ = 12/25', 'sin⁴ + cos⁴ = 1 − 2 × 144/625 = 337/625'] },
    ],
  },
  {
    t: 'Compound ও Double angle', lvl: 2, drill: ['c15', 'dbl', 'compound', 'angAB'],
    points: [
      'sin(A ± B) = sin A cos B ± cos A sin B।',
      'cos(A ± B) = cos A cos B ∓ sin A sin B (চিহ্ন উল্টো)।',
      'tan(A + B) = (tan A + tan B)/(1 − tan A tan B)।',
      'sin 2A = 2 sin A cos A, cos 2A = cos²A − sin²A = 2cos²A − 1 = 1 − 2sin²A, tan 2A = 2 tan A/(1 − tan²A)।',
      'tan 15° = 2 − √3, tan 75° = 2 + √3, sin 15° = cos 75° = (√3 − 1)/(2√2), cos 15° = sin 75° = (√3 + 1)/(2√2)।',
      'tan A = 1/2, tan B = 1/3 হলে A + B = 45° — SSC-র প্রিয় প্রশ্ন।',
    ],
    formula: ['sin(A + B) = sin A cos B + cos A sin B', 'cos(A + B) = cos A cos B − sin A sin B', 'tan(A + B) = (tan A + tan B)/(1 − tan A tan B)', 'sin 2A = 2 sin A cos A', 'cos 2A = 1 − 2 sin²A = 2 cos²A − 1', 'tan 2A = 2 tan A/(1 − tan²A)'],
    exs: [
      { q: 'tan 75°-এর মান বের করো।', steps: ['tan(45° + 30°) = (1 + 1/√3)/(1 − 1/√3)', '= (√3 + 1)/(√3 − 1)', 'হরকে মূলদ করে: (√3 + 1)²/2 = (4 + 2√3)/2', '= 2 + √3'] },
      { q: 'sin A = 3/5, cos B = 5/13 (A, B সূক্ষ্মকোণ) হলে sin(A + B) = ?', steps: ['cos A = 4/5, sin B = 12/13', 'sin(A + B) = (3/5)(5/13) + (4/5)(12/13)', '= 15/65 + 48/65 = 63/65'] },
      { q: 'sin θ = 3/5 হলে cos 2θ = ?', steps: ['cos 2θ = 1 − 2 sin²θ', '= 1 − 2 × 9/25', '= 7/25'] },
    ],
  },
  {
    t: 'বৃহত্তম-ক্ষুদ্রতম মান', lvl: 3, drill: ['maxmin', 'minsq', 'range2'],
    points: [
      '−1 ≤ sin θ, cos θ ≤ 1; তাই sin²θ, cos²θ-এর মান 0 থেকে 1।',
      'a sin θ + b cos θ-এর বৃহত্তম √(a² + b²), ক্ষুদ্রতম −√(a² + b²)।',
      'a tan²θ + b cot²θ-এর ক্ষুদ্রতম 2√(ab) (AM ≥ GM)।',
      'a sec²θ + b cosec²θ-এর ক্ষুদ্রতম (√a + √b)²।',
      'sin θ cos θ-এর বৃহত্তম 1/2 (কারণ = ½ sin 2θ)।',
      'a sin²θ + b cos²θ (a > b)-এর মান b থেকে a।',
    ],
    formula: ['max(a sin θ + b cos θ) = √(a² + b²)', 'min(a tan²θ + b cot²θ) = 2√(ab)', 'min(a sec²θ + b cosec²θ) = (√a + √b)²'],
    exs: [
      { q: '5 sin θ + 12 cos θ + 4-এর বৃহত্তম মান কত?', steps: ['√(5² + 12²) = √169 = 13', 'বৃহত্তম = 4 + 13', '= 17'] },
      { q: '9 tan²θ + 4 cot²θ-এর ক্ষুদ্রতম মান কত?', steps: ['AM ≥ GM: ≥ 2√(9 tan²θ × 4 cot²θ)', '= 2√36', '= 12'] },
    ],
  },
  {
    t: 'অ্যাডভান্সড কৌশল: value putting, x + 1/x = 2, θ অপনয়ন', lvl: 3, drill: ['put', 'recip', 'elim', 'simp'],
    points: [
      'অভেদ সব θ-র জন্য সত্য — অপশনে রাশি থাকলে θ = 45° বা 30° বসিয়ে মিলিয়ে নাও (0° বসালে tan/sec সাবধানে)।',
      'tan θ + cot θ = 2, sin θ + cosec θ = 2 হলে মানটা 1 — যেকোনো ঘাতেও 1, যোগফল 2।',
      'sin θ + sin²θ = 1 → sin θ = cos²θ; তাই cos²θ + cos⁴θ = 1।',
      'x = a sec θ, y = b tan θ হলে x²/a² − y²/b² = 1 (θ অপনয়ন)।',
      'x = a cos θ + b sin θ, y = a sin θ − b cos θ হলে x² + y² = a² + b²।',
      'sin(A + B) ও cos(A − B)-এর মান দেওয়া থাকলে A + B ও A − B বের করে যোগ-বিয়োগ করো।',
    ],
    formula: ['x²/a² − y²/b² = 1 (x = a sec θ, y = b tan θ)', 'x² + y² = a² + b²', 'x + 1/x = 2 ⇒ x = 1'],
    exs: [
      { q: '(1 + cot θ − cosec θ)(1 + tan θ + sec θ) = ?', steps: ['θ = 45° বসাই: (1 + 1 − √2)(1 + 1 + √2)', '= (2 − √2)(2 + √2) = 4 − 2', '= 2 (সাধারণভাবেও প্রমাণ করা যায়)'] },
      { q: 'x = 3 sec θ, y = 5 tan θ হলে 25x² − 9y² = ?', steps: ['sec θ = x/3, tan θ = y/5', 'x²/9 − y²/25 = 1', '225 দিয়ে গুণ: 25x² − 9y² = 225'] },
      { q: 'sin(A + B) = √3/2 ও cos(A − B) = √3/2 (A + B ≤ 90°) হলে A কত?', steps: ['A + B = 60°, A − B = 30°', '2A = 90°', 'A = 45°, B = 15°'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['ratio', 'simp', 'pyth', 'quad', 'complv'],
    points: [
      'ত্রিভুজ পদ্ধতি: যেকোনো অনুপাত দিলে সঙ্গে সঙ্গে ছোট ছবি আঁকো — দুই বাহু বসাও, ত্রয়ী (3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29) দিয়ে তৃতীয়টা; বাকি সব অনুপাত ছবি থেকে পড়ে নাও।',
      'Value putting: "simplify / is equal to" প্রশ্নে θ = 45° বসাও (sin = cos = 1/√2, tan = 1)। দুটো অপশন মিললে θ = 30° দিয়ে আবার দেখো। 0° বা 90° বসাবে না যদি tan, sec, cot থাকে।',
      'আদর্শ ত্রিভুজ: 30-60-90-এ বাহু 1 : √3 : 2, 45-45-90-এ 1 : 1 : √2 — মান মুখস্থ না থাকলেও ছবি থেকে 5 সেকেন্ডে বের হয়।',
      '√3 কৌশল: 1/√3 = √3/3, 1/(√3 − 1) = (√3 + 1)/2, 1/(√3 + 1) = (√3 − 1)/2, (2 − √3)(2 + √3) = 1 — তাই tan 15° · tan 75° = 1।',
      'জোড়া কৌশল: দুই কোণের যোগফল 90° দেখলেই sin ↔ cos, tan ↔ cot, sec ↔ cosec; প্রতিটি জোড়া 1 হয়ে যায়।',
      'অন্যোন্যক জোড়া: sec + tan = p ⇒ sec − tan = 1/p; tan + cot = k ⇒ x + 1/x সূত্র; কোনো সমীকরণ সমাধান লাগে না।',
      'Option elimination: sin, cos-এর মান কখনো 1-এর বেশি নয়; sec, cosec কখনো 1-এর কম নয়; sin²θ + cos²θ = 1 — এগুলো দিয়ে অসম্ভব অপশন সঙ্গে সঙ্গে বাদ।',
    ],
    formula: ['30-60-90: sides 1 : √3 : 2', '45-45-90: sides 1 : 1 : √2', 'sec θ + tan θ = p ⇒ sec θ − tan θ = 1/p', '1/(√3 − 1) = (√3 + 1)/2', 'tan 15° = 2 − √3, tan 75° = 2 + √3'],
    exs: [
      { q: 'tan θ = 8/15 হলে (sin θ + cos θ)/(sec θ + cosec θ)-এর মান?', fig: rtFig(8, 15, { pl: '8', bl: '15', hl: '17', label: 'tan θ = 8/15: লম্ব 8, ভূমি 15, অতিভুজ 17' }), steps: ['ছবি: লম্ব 8, ভূমি 15, অতিভুজ 17', 'sin θ + cos θ = 23/17; sec θ + cosec θ = 17/15 + 17/8 = 391/120', 'দ্রুত: (s + c)/(1/c + 1/s) = sc = (8/17)(15/17)', '= 120/289'] },
      { q: '(sec θ − tan θ)(1 + sin θ) কত? (value putting)', steps: ['θ = 0° বসালে tan, sec সংজ্ঞায়িত: (1 − 0)(1 + 0) = 1', 'অপশনে cos θ থাকলে θ = 0°-তে cos θ = 1 মেলে', 'θ = 60° দিয়ে যাচাই: (2 − √3)(1 + √3/2) = 1/2 = cos 60°', 'উত্তর cos θ'] },
      { q: 'sin 225°-এর মান?', fig: circFig(225, 45, '225° কোণ III চতুর্ভাগে, রেফারেন্স কোণ 45°'), steps: ['225° = 180° + 45° → III চতুর্ভাগ', 'III-এ sin ঋণাত্মক', 'sin 225° = −sin 45° = −1/√2'] },
    ],
  },
];

const calcs = [
  {
    id: 'ratios', name: 'দুই বাহু থেকে সব অনুপাত', fields: [{ k: 'p', l: 'লম্ব (p)', d: 8 }, { k: 'b', l: 'ভূমি (b)', d: 15 }],
    run: ({ p, b }) => {
      if (!(p > 0 && b > 0)) return null;
      const h = Math.sqrt(p * p + b * b);
      return { ans: `sin θ = ${f(p / h)}, cos θ = ${f(b / h)}, tan θ = ${f(p / b)}`, steps: [`অতিভুজ = √(${f(p)}² + ${f(b)}²) = √${f(p * p + b * b)} = ${f(h)}`, `sin θ = ${f(p)}/${f(h)} = ${f(p / h)}`, `cos θ = ${f(b)}/${f(h)} = ${f(b / h)}`, `tan θ = ${f(p)}/${f(b)} = ${f(p / b)}`, `cosec θ = ${f(h / p)}, sec θ = ${f(h / b)}, cot θ = ${f(b / p)}`] };
    },
  },
  {
    id: 'maxmin', name: 'a sin θ + b cos θ-এর সীমা', fields: [{ k: 'a', l: 'a', d: 3 }, { k: 'b', l: 'b', d: 4 }, { k: 'c', l: 'ধ্রুবক c', d: 0 }],
    run: ({ a, b, c }) => {
      if (!isFinite(a) || !isFinite(b) || !isFinite(c) || (a === 0 && b === 0)) return null;
      const R = Math.sqrt(a * a + b * b);
      return { ans: `বৃহত্তম ${f(c + R)}, ক্ষুদ্রতম ${f(c - R)}`, steps: [`√(a² + b²) = √(${f(a * a)} + ${f(b * b)}) = ${f(R)}`, `বৃহত্তম = ${f(c)} + ${f(R)} = ${f(c + R)}`, `ক্ষুদ্রতম = ${f(c)} − ${f(R)} = ${f(c - R)}`] };
    },
  },
  {
    id: 'deg2rad', name: 'ডিগ্রি → রেডিয়ান', fields: [{ k: 'd', l: 'ডিগ্রি', d: 135 }],
    run: ({ d }) => {
      if (!isFinite(d) || d <= 0) return null;
      const g = gcd(Math.round(d * 2), 360), n = Math.round(d * 2) / g, m = 360 / g;
      const s = Number.isInteger(d * 2) ? `${n === 1 ? '' : n}π${m === 1 ? '' : '/' + m}` : `${f(d / 180)}π`;
      return { ans: `${s} রেডিয়ান`, steps: ['রেডিয়ান = ডিগ্রি × π/180', `= ${f(d)} × π/180`, `= ${s} ≈ ${f((d * Math.PI) / 180)}`] };
    },
  },
  {
    id: 'secp', name: 'sec θ + tan θ = p থেকে সব অনুপাত', fields: [{ k: 'p', l: 'p (sec θ + tan θ)', d: 3 }],
    run: ({ p }) => {
      if (!(p > 1)) return null;
      const sec = (p * p + 1) / (2 * p), tan = (p * p - 1) / (2 * p), sin = (p * p - 1) / (p * p + 1);
      return { ans: `sec θ = ${f(sec)}, tan θ = ${f(tan)}, sin θ = ${f(sin)}`, steps: [`sec θ − tan θ = 1/p = ${f(1 / p)}`, `sec θ = (p + 1/p)/2 = (p² + 1)/(2p) = ${f(sec)}`, `tan θ = (p − 1/p)/2 = (p² − 1)/(2p) = ${f(tan)}`, `sin θ = tan θ/sec θ = (p² − 1)/(p² + 1) = ${f(sin)}`, `cos θ = 1/sec θ = ${f(1 / sec)}`] };
    },
  },
  {
    id: 'comp', name: 'sin(A ± B), cos(A ± B)', fields: [{ k: 'A', l: 'A (ডিগ্রি)', d: 45 }, { k: 'B', l: 'B (ডিগ্রি)', d: 30 }],
    run: ({ A, B }) => {
      if (!isFinite(A) || !isFinite(B)) return null;
      const r = (x) => (x * Math.PI) / 180, sA = Math.sin(r(A)), cA = Math.cos(r(A)), sB = Math.sin(r(B)), cB = Math.cos(r(B));
      return { ans: `sin(A + B) = ${f(sA * cB + cA * sB)}, cos(A + B) = ${f(cA * cB - sA * sB)}`, steps: [`sin A = ${f(sA)}, cos A = ${f(cA)}, sin B = ${f(sB)}, cos B = ${f(cB)}`, `sin(A + B) = sin A cos B + cos A sin B = ${f(sA * cB + cA * sB)}`, `sin(A − B) = sin A cos B − cos A sin B = ${f(sA * cB - cA * sB)}`, `cos(A + B) = cos A cos B − sin A sin B = ${f(cA * cB - sA * sB)}`, `cos(A − B) = cos A cos B + sin A sin B = ${f(cA * cB + sA * sB)}`] };
    },
  },
];

const notes = {
  concept: [
    'সমকোণী ত্রিভুজে θ কোণের দিক থেকে: লম্ব (P), ভূমি (B), অতিভুজ (H)। sin = P/H, cos = B/H, tan = P/B; বাকি তিনটে এদের উল্টো।',
    'একটা অনুপাত জানলেই ত্রিভুজের দুই বাহু জানা — Pythagoras দিয়ে তৃতীয় বাহু, তারপর যেকোনো অনুপাত।',
    'তিন মূল অভেদ: sin²θ + cos²θ = 1, sec²θ − tan²θ = 1, cosec²θ − cot²θ = 1 — প্রায় সব প্রশ্ন এগুলোর ছদ্মবেশ।',
    'sec θ + tan θ = p হলে sec θ − tan θ = 1/p (কারণ গুণফল 1) — এটা x + 1/x ধাঁচের trig রূপ।',
    'পূরক কোণ: sin(90° − θ) = cos θ, tan(90° − θ) = cot θ, sec(90° − θ) = cosec θ — দুটো কোণের যোগফল 90° দেখলেই জোড়া বাঁধো।',
    'আদর্শ কোণ 0°, 30°, 45°, 60°, 90°: sin-এর মান √0/2, √1/2, √2/2, √3/2, √4/2; cos উল্টো ক্রমে।',
    'ASTC: I-এ সব, II-এ sin, III-এ tan, IV-এ cos ধনাত্মক। 180° ± θ বা 360° − θ-তে অনুপাত একই, 90° ± θ বা 270° ± θ-তে sin↔cos বদলায়।',
    'বৃহত্তম/ক্ষুদ্রতম: a sin θ + b cos θ থাকে ±√(a² + b²)-এর মধ্যে; sin²θ ও cos²θ থাকে 0 থেকে 1-এ; গুণফল 1 এমন জোড়ায় AM ≥ GM।',
    'অভেদ প্রমাণ/সরলীকরণে value putting: θ = 45° (বা 30°) বসিয়ে রাশি ও অপশন মেলাও — হর যেন 0 না হয়।',
    'ত্রিভুজে A + B + C = 180°: (A + B)/2 = 90° − C/2 — অর্ধকোণের পূরক সম্পর্ক।',
  ],
  patterns: [
    { name: 'একটি অনুপাত থেকে অন্যটি', identify: 'দেখলেই বুঝবে: sin/cos/tan-এর একটা ভগ্নাংশ মান দেওয়া, অন্যটা চাওয়া।', method: ['অনুপাত থেকে দুই বাহু', 'Pythagoras দিয়ে তৃতীয় বাহু (ত্রয়ী চেনো)', 'চাওয়া অনুপাত লেখো'], shortcut: 'ত্রয়ী চেনো: 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29 — তৃতীয় বাহু সঙ্গে সঙ্গে', ex: { q: 'sin θ = 8/17 হলে tan θ কত?', fig: rtFig(8, 15, { pl: '8', hl: '17', bl: '?', label: 'sin θ = 8/17: লম্ব 8, অতিভুজ 17, ভূমি ?' }), steps: ['P = 8, H = 17', 'B = √(289 − 64) = 15', 'tan θ = 8/15'] }, types: ['ratio'] },
    { name: 'বীজগাণিতিক অনুপাত: (x² − y²)/(x² + y²)', identify: 'দেখলেই বুঝবে: অনুপাতে অক্ষর, যেমন sin θ = (a² − b²)/(a² + b²)।', method: ['P = a² − b², H = a² + b²', 'B = 2ab (কারণ (a² + b²)² − (a² − b²)² = 4a²b²)', 'চাওয়া অনুপাত'], shortcut: 'Triplet (x² − y², 2xy, x² + y²) — তৃতীয় বাহু সরাসরি 2xy', ex: { q: 'sin θ = (x² − y²)/(x² + y²) হলে tan θ?', steps: ['P = x² − y², H = x² + y²', 'B = 2xy', 'tan θ = (x² − y²)/(2xy)'] }, types: ['ratio'] },
    { name: 'আদর্শ কোণের রাশি', identify: 'দেখলেই বুঝবে: 30°, 45°, 60°-এর বর্গ/গুণফলের যোগবিয়োগ।', method: ['প্রতিটা পদের মান আলাদা লেখো', 'বর্গ সাবধানে (tan²30° = 1/3)', 'যোগ করো'], shortcut: 'sin² (30°, 45°, 60°) = 1/4, 2/4, 3/4; tan² = 1/3, 1, 3; sec² = 4/3, 2, 4', ex: { q: '3tan²30° + 4cos²45° − sec²60° = ?', steps: ['3 × 1/3 = 1', '4 × 1/2 = 2, sec²60° = 4', '1 + 2 − 4 = −1'] }, types: ['std'] },
    { name: 'ডিগ্রি ↔ রেডিয়ান', identify: 'দেখলেই বুঝবে: π দেওয়া বা "radian measure"।', method: ['রেডিয়ান → ডিগ্রি: π = 180° বসাও', 'ডিগ্রি → রেডিয়ান: × π/180'], shortcut: 'π/6 = 30°, π/4 = 45°, π/3 = 60°, π/2 = 90°; 1 rad ≈ 57.3°', ex: { q: '5π/6 রেডিয়ান = কত ডিগ্রি?', steps: ['π = 180° বসাও', '5 × 180°/6', '= 150°'] }, types: ['rad'] },
    { name: 'চতুর্ভাগ ও চিহ্ন (ASTC)', identify: 'দেখলেই বুঝবে: 90°-এর বড় বা ঋণাত্মক কোণ।', method: ['কোণকে 180° ± θ, 360° − θ আকারে লেখো', 'চতুর্ভাগ থেকে চিহ্ন', '90°/270° হলে অনুপাত বদলাও'], shortcut: 'value = ±(reference-angle value); sign from ASTC', ex: { q: 'sin 300° = ?', fig: circFig(300, 60, '300° কোণ IV চতুর্ভাগে'), steps: ['300° = 360° − 60° → IV চতুর্ভাগ', 'IV-এ sin ঋণাত্মক', 'sin 300° = −√3/2'] }, types: ['quad'] },
    { name: 'পূরক কোণের সমীকরণ', identify: 'দেখলেই বুঝবে: sin(…) = cos(…), tan(…) = cot(…), sec = cosec — কোণে x।', method: ['দুই কোণের যোগফল = 90°', 'x সমাধান'], trap: 'দুই কোণ সমান ধরা।', shortcut: 'angle₁ + angle₂ = 90° → x সরাসরি', ex: { q: 'sin(2x + 10)° = cos(3x − 20)° হলে x?', fig: rtFig(Math.tan((50 * Math.PI) / 180), 1, { ang: 'A', ang2: 'C', legend: ['∠A = (2x + 10)°', '∠C = (3x − 20)°'], label: 'দুই সূক্ষ্মকোণের যোগফল 90°' }), steps: ['(2x + 10) + (3x − 20) = 90', '5x = 100', 'x = 20'] }, types: ['compl'] },
    { name: 'পূরক কোণের রাশির মান', identify: 'দেখলেই বুঝবে: sin 37°/cos 53°, tan 20° tan 70° — কোণের যোগফল 90°।', method: ['জোড়া বাঁধো', 'একটাকে পূরক অনুপাতে বদলাও', 'প্রতিটা অংশ 1 বা অভেদ'], shortcut: 'প্রতিটি জোড়া = 1 → উত্তর = সহগগুলোর যোগ-বিয়োগ', ex: { q: 'sin 37°/cos 53° + tan 20° tan 70° = ?', steps: ['cos 53° = sin 37° → 1', 'tan 70° = cot 20° → 1', 'মোট 2'] }, types: ['complv'] },
    { name: 'গুণফল tan 1° … tan 89°', identify: 'দেখলেই বুঝবে: অনেক কোণের tan/cos/sin-এর গুণফল।', method: ['tan θ · tan(90° − θ) = 1 জোড়া', 'tan 45° = 1', 'cos-এর গুণফলে 90° থাকলে 0'], shortcut: 'tan-এর গুণফল = 1 (বা একা থাকা কোণের মান); cos-এ 90° থাকলে 0', ex: { q: 'tan 1° tan 2° … tan 89° = ?', steps: ['জোড়া (1°, 89°) … (44°, 46°) প্রতিটি 1', 'tan 45° = 1', 'গুণফল = 1'] }, types: ['prod89'] },
    { name: 'বর্গের যোগফল sin²1° + … ', identify: 'দেখলেই বুঝবে: ক্রমিক কোণের sin² বা cos²-এর যোগফল।', method: ['sin²θ + sin²(90° − θ) = 1 জোড়া', '45° থাকলে ½, 90° থাকলে sin²90° = 1', 'জোড়া গোনো'], shortcut: 'sin² sum (0° ও 90° বাদে) = পদসংখ্যা/2; তারপর sin²90° = 1 যোগ', ex: { q: 'sin²1° + sin²2° + … + sin²89° = ?', steps: ['44 জোড়া = 44', 'sin²45° = 1/2', 'মোট 44.5'] }, types: ['sqsum'] },
    { name: 'tan θ দেওয়া → সমমাত্রিক রাশি', identify: 'দেখলেই বুঝবে: (a sin θ + b cos θ)/(c sin θ + d cos θ)।', method: ['লব-হরকে cos θ দিয়ে ভাগ', 'tan θ বসাও'], shortcut: 'tan θ = p/b হলে sin θ → p, cos θ → b বসাও: (ap + cb)/(dp − eb)', ex: { q: 'tan θ = 2 হলে (3 sin θ + cos θ)/(sin θ − cos θ)?', steps: ['= (3tan θ + 1)/(tan θ − 1)', '= 7/1', '= 7'] }, types: ['value'] },
    { name: 'sec θ + tan θ = p', identify: 'দেখলেই বুঝবে: sec + tan বা sec − tan-এর মান দেওয়া।', method: ['sec θ − tan θ = 1/p', 'যোগ/বিয়োগ করে sec ও tan', 'sin θ = (p² − 1)/(p² + 1)'], shortcut: 'sin θ = (p² − 1)/(p² + 1), sec θ = (p² + 1)/(2p)', ex: { q: 'sec θ + tan θ = 2 হলে sin θ?', steps: ['sec θ − tan θ = 1/2', 'sec θ = 5/4, tan θ = 3/4', 'sin θ = 3/5'] }, types: ['pyth'] },
    { name: 'cosec θ + cot θ = p', identify: 'দেখলেই বুঝবে: cosec + cot বা cosec − cot দেওয়া।', method: ['cosec θ − cot θ = 1/p', 'cos θ = (p² − 1)/(p² + 1)'], shortcut: 'cos θ = (p² − 1)/(p² + 1)', ex: { q: 'cosec θ + cot θ = 3 হলে cos θ?', steps: ['cos θ = (9 − 1)/(9 + 1)', '= 8/10', '= 4/5'] }, types: ['pyth'] },
    { name: 'অনুপাত রূপ: (sec θ + tan θ)/(sec θ − tan θ) = m', identify: 'দেখলেই বুঝবে: যোগ ÷ বিয়োগ, বা (1 + sin θ)/(1 − sin θ)।', method: ['cos θ দিয়ে গুণ → (1 + sin θ)/(1 − sin θ) = m', 'Componendo-dividendo: sin θ = (m − 1)/(m + 1)', 'বাকি অনুপাত ত্রয়ী থেকে'], shortcut: 'sin θ = (m − 1)/(m + 1)', ex: { q: '(sec θ + tan θ)/(sec θ − tan θ) = 4 হলে sin θ?', steps: ['(1 + sin θ)/(1 − sin θ) = 4', 'sin θ = (4 − 1)/(4 + 1)', '= 3/5'] }, types: ['pyth2'] },
    { name: 'sin θ ± cos θ → sin θ cos θ', identify: 'দেখলেই বুঝবে: sin θ + cos θ বা sin θ − cos θ-এর মান।', method: ['বর্গ করো: 1 ± 2 sin θ cos θ', 'sin θ cos θ আলাদা করো'], shortcut: 'sin θ cos θ = (k² − 1)/2 (যোগ), (1 − k²)/2 (বিয়োগ)', ex: { q: 'sin θ + cos θ = 5/4 হলে sin θ cos θ?', steps: ['1 + 2 sin θ cos θ = 25/16', '2 sin θ cos θ = 9/16', 'sin θ cos θ = 9/32'] }, types: ['sincos'] },
    { name: 'sin⁴ + cos⁴ ও sin⁶ + cos⁶', identify: 'দেখলেই বুঝবে: চতুর্থ/ষষ্ঠ ঘাতের যোগফল।', method: ['sin⁴ + cos⁴ = 1 − 2s²', 'sin⁶ + cos⁶ = 1 − 3s² (s = sin θ cos θ)'], shortcut: 'sin⁴ + cos⁴ = 1 − 2s², sin⁶ + cos⁶ = 1 − 3s² (s = sin θ cos θ)', ex: { q: 'sin θ cos θ = 1/4 হলে sin⁶θ + cos⁶θ?', steps: ['s² = 1/16', '1 − 3/16', '= 13/16'] }, types: ['pow4'] },
    { name: 'sin⁴θ + cos⁴θ-এর ক্ষুদ্রতম', identify: 'দেখলেই বুঝবে: চতুর্থ ঘাতের যোগফলের min/max।', method: ['= 1 − 2(sin θ cos θ)² = 1 − (sin²2θ)/2', 'sin²2θ সর্বোচ্চ 1'], shortcut: 'min = 1/2 (θ = 45°), max = 1', ex: { q: 'sin⁴θ + cos⁴θ-এর ক্ষুদ্রতম মান?', steps: ['= 1 − (sin²2θ)/2', 'sin²2θ = 1 হলে ক্ষুদ্রতম', '= 1/2'] }, types: ['pow4'] },
    { name: 'a sin θ + b cos θ + c-এর বৃহত্তম/ক্ষুদ্রতম', identify: 'দেখলেই বুঝবে: sin θ ও cos θ প্রথম ঘাতে যোগ।', method: ['R = √(a² + b²)', 'বৃহত্তম c + R, ক্ষুদ্রতম c − R'], trap: 'a + b যোগ করে ফেলা।', shortcut: 'c ± √(a² + b²)', ex: { q: '6 sin θ + 8 cos θ + 2-এর বৃহত্তম ও ক্ষুদ্রতম?', steps: ['R = √(36 + 64) = 10', 'বৃহত্তম = 12', 'ক্ষুদ্রতম = −8'] }, types: ['maxmin'] },
    { name: 'a sin²θ + b cos²θ-এর পরিসর', identify: 'দেখলেই বুঝবে: sin² ও cos² আলাদা সহগে।', method: ['cos² = 1 − sin² বসাও', '0 ≤ sin² ≤ 1', 'পরিসর min(a, b) থেকে max(a, b)'], shortcut: 'range = [min(a, b), max(a, b)]', ex: { q: '2 sin²θ + 5 cos²θ-এর বৃহত্তম ও ক্ষুদ্রতম মানের পার্থক্য?', steps: ['= 5 − 3 sin²θ', 'মান 2 থেকে 5', 'পার্থক্য 3'] }, types: ['range2'] },
    { name: 'a tan²θ + b cot²θ ও a sec²θ + b cosec²θ', identify: 'দেখলেই বুঝবে: গুণফল 1 এমন জোড়া, minimum চাওয়া।', method: ['a tan² + b cot² ≥ 2√(ab)', 'a sec² + b cosec² = a + b + a tan² + b cot² ≥ (√a + √b)²'], shortcut: 'min = 2√(ab); min(a sec² + b cosec²) = (√a + √b)²', ex: { q: '4 sec²θ + 9 cosec²θ-এর ক্ষুদ্রতম?', steps: ['= 13 + 4 tan²θ + 9 cot²θ', '≥ 13 + 2√36 = 25', '= (2 + 3)² = 25'] }, types: ['minsq'] },
    { name: 'a cos²θ + b sec²θ / a cos²θ + b tan²θ', identify: 'দেখলেই বুঝবে: cos² আর sec² (বা tan²) একসাথে, minimum।', method: ['b ≤ a হলে min(a cos² + b sec²) = 2√(ab)', 'tan² = sec² − 1 করে শেষে −b'], trap: 'b > a হলে 2√(ab) পাওয়া যায় না — তখন min = a + b।', shortcut: 'b ≤ a: min = 2√(ab) (tan² হলে − b); b > a: min = a + b', ex: { q: '16 cos²θ + 4 tan²θ-এর ক্ষুদ্রতম?', steps: ['= 16 cos²θ + 4 sec²θ − 4', '2√(16 × 4) = 16', 'ক্ষুদ্রতম = 16 − 4 = 12'] }, types: ['range2'] },
    { name: 'x + 1/x = 2 ধাঁচ (tan + cot = 2, sin + cosec = 2)', identify: 'দেখলেই বুঝবে: অনুপাত + তার উল্টো = 2, বিশাল ঘাত চাওয়া।', method: ['x + 1/x = 2 ⇒ x = 1', 'sin θ = 1 বা tan θ = 1 বসাও'], shortcut: 'x = 1 ⇒ যেকোনো ঘাতের যোগফল = 2', ex: { q: 'sin θ + cosec θ = 2 হলে sin¹⁰⁰θ + cosec¹⁰⁰θ?', steps: ['sin θ = 1', '1 + 1', '= 2'] }, types: ['put'] },
    { name: 'tan θ + cot θ = k → উচ্চ ঘাত', identify: 'দেখলেই বুঝবে: tan + cot (বা cos + sec) = k, k ≠ 2।', method: ['x + 1/x-এর সূত্র: k² − 2, k³ − 3k'], shortcut: 'x² + 1/x² = k² − 2, x³ + 1/x³ = k³ − 3k', ex: { q: 'tan θ + cot θ = 3 হলে tan³θ + cot³θ?', steps: ['k³ − 3k', '= 27 − 9', '= 18'] }, types: ['recip'] },
    { name: 'cos θ + cos²θ = 1 (বা sin + sin² = 1)', identify: 'দেখলেই বুঝবে: অনুপাত + তার বর্গ = 1।', method: ['cos θ = 1 − cos²θ = sin²θ', 'সব রাশি cos-এ বা sin-এ লেখো', 'বড় রাশি হলে (a + b)³ চেনো'], shortcut: 'cos θ = sin²θ বসাও — উত্তর প্রায় সবসময় 1', ex: { q: 'cos θ + cos²θ = 1 হলে sin²θ + sin⁴θ?', steps: ['sin²θ = cos θ', 'sin⁴θ = cos²θ', 'যোগফল = cos θ + cos²θ = 1'] }, types: ['put'] },
    { name: 'sin A + sin²A = 1 → cos¹² + 3cos¹⁰ + 3cos⁸ + cos⁶', identify: 'দেখলেই বুঝবে: 1, 3, 3, 1 সহগ — (a + b)³-এর বিস্তার।', method: ['sin A = cos²A', 'রাশি = (cos⁴A + cos²A)³', 'cos⁴ + cos² = sin² + cos² = 1'], shortcut: '1-3-3-1 সহগ = ঘন ⇒ উত্তর 1', ex: { q: 'sin A + sin²A = 1 হলে cos¹²A + 3cos¹⁰A + 3cos⁸A + cos⁶A?', steps: ['= (cos⁴A + cos²A)³', 'cos⁴A = sin²A', '= (sin²A + cos²A)³ = 1'] }, types: ['put'] },
    { name: 'শর্ত থেকে কোণ বের করা', identify: 'দেখলেই বুঝবে: 2sin²θ = 3cos θ ধরনের দ্বিঘাত শর্ত, θ সূক্ষ্মকোণ।', method: ['এক অনুপাতে লেখো', 'দ্বিঘাত সমাধান, বৈধ মান নাও', 'θ বের করে চাওয়া রাশি'], shortcut: 'অপশনের কোণ (30°, 45°, 60°) বসিয়ে শর্ত যাচাই — সমীকরণ সমাধান লাগে না', ex: { q: '2sin²θ = 3cos θ (θ সূক্ষ্মকোণ) হলে θ?', steps: ['2(1 − cos²θ) = 3cos θ → 2cos²θ + 3cos θ − 2 = 0', 'cos θ = 1/2 (−2 বাদ)', 'θ = 60°'] }, types: ['put'] },
    { name: 'sin 15°, tan 75° ইত্যাদি', identify: 'দেখলেই বুঝবে: 15°, 75°, 105° বা (1 + tan A)/(1 − tan A)।', method: ['45° ± 30° ভাঙো', 'compound সূত্র', '(1 + tan A)/(1 − tan A) = tan(45° + A)'], shortcut: 'tan 15° = 2 − √3, tan 75° = 2 + √3, sin 15° = (√3 − 1)/(2√2)', ex: { q: 'cos 15° = ?', steps: ['cos(45° − 30°) = cos45 cos30 + sin45 sin30', '= (1/√2)(√3/2) + (1/√2)(1/2)', '= (√3 + 1)/(2√2)'] }, types: ['c15'] },
    { name: 'tan A, tan B → A + B', identify: 'দেখলেই বুঝবে: দুটো tan মান, কোণের যোগফল চাওয়া।', method: ['tan(A + B) = (tan A + tan B)/(1 − tan A tan B)', 'মান 1 → 45°, √3 → 60°'], shortcut: 'tan A = 1/2, tan B = 1/3 ⇒ 45°; tan B = (1 − tan A)/(1 + tan A) ⇒ 45°', ex: { q: 'tan A = 1/2, tan B = 1/3 হলে A + B?', steps: ['লব = 5/6, হর = 1 − 1/6 = 5/6', 'tan(A + B) = 1', 'A + B = 45°'] }, types: ['compound'] },
    { name: '(1 + tan A)(1 + tan B) = 2', identify: 'দেখলেই বুঝবে: A + B = 45° এমন দুটো কোণের (1 + tan) গুণফল।', method: ['A + B = 45° ⇒ tan A + tan B + tan A tan B = 1', 'গুণফল = 1 + 1 = 2'], shortcut: 'A + B = 45° ⇒ (1 + tan A)(1 + tan B) = 2', ex: { q: '(1 + tan 20°)(1 + tan 25°) = ?', steps: ['20° + 25° = 45°', 'tan 20 + tan 25 + tan 20 tan 25 = 1', 'গুণফল = 2'] }, types: ['compound'] },
    { name: 'Double/Triple angle চেনা', identify: 'দেখলেই বুঝবে: 2tan A/(1 + tan²A), cos²A − sin²A, 3sin A − 4sin³A।', method: ['সূত্র চেনো: sin 2A, cos 2A, sin 3A', 'কোণ দ্বিগুণ/তিনগুণ করে মান'], shortcut: 'ছাঁচ চেনো: 2 tan A/(1 + tan²A) = sin 2A, 3 sin A − 4 sin³A = sin 3A — কোণ দ্বিগুণ/তিনগুণ করে মান', ex: { q: '3 sin 20° − 4 sin³20° = ?', steps: ['= sin 3 × 20°', '= sin 60°', '= √3/2'] }, types: ['dbl'] },
    { name: 'sin(A + B), cos(A − B) দেওয়া → A, B', identify: 'দেখলেই বুঝবে: যোগ ও বিয়োগ কোণের মান দেওয়া।', method: ['A + B ও A − B কোণে লেখো', 'যোগ করে 2A, বিয়োগ করে 2B'], shortcut: 'A = (S + D)/2, B = (S − D)/2', ex: { q: 'tan(A + B) = √3, tan(A − B) = 1/√3 হলে A, B?', steps: ['A + B = 60°, A − B = 30°', '2A = 90° → A = 45°', 'B = 15°'] }, types: ['angAB'] },
    { name: 'θ অপনয়ন: x = a sec θ, y = b tan θ', identify: 'দেখলেই বুঝবে: x ও y দুটোই θ-তে, θ-মুক্ত সম্পর্ক চাওয়া।', method: ['অনুপাত আলাদা করো', 'যে অভেদে দুটো আছে তাতে বসাও'], shortcut: 'x²/a² − y²/b² = 1', ex: { q: 'x = 4 sec θ, y = 4 tan θ হলে x² − y²?', steps: ['sec θ = x/4, tan θ = y/4', 'x²/16 − y²/16 = 1', 'x² − y² = 16'] }, types: ['elim'] },
    { name: 'θ অপনয়ন: x = a cos θ + b sin θ, y = a sin θ − b cos θ', identify: 'দেখলেই বুঝবে: দুই রাশিতে sin ও cos মিশ্র।', method: ['দুটো বর্গ করে যোগ', 'মাঝের পদ কাটে', 'x² + y² = a² + b²'], shortcut: 'x² + y² = a² + b²', ex: { q: 'x = 3cos θ + 4sin θ, y = 3sin θ − 4cos θ হলে x² + y²?', steps: ['x² + y² = 9(cos² + sin²) + 16(sin² + cos²)', 'মাঝের 24 sin cos পদ কাটে', '= 25'] }, types: ['elim'] },
    { name: 'অভেদ সরলীকরণ (value putting)', identify: 'দেখলেই বুঝবে: "simplify" বা "is equal to" আর অপশনে রাশি।', method: ['θ = 45° (বা 30°) বসাও', 'প্রশ্ন ও অপশনের মান মেলাও', 'দুটো মেলে গেলে অন্য কোণে আবার দেখো'], shortcut: 'θ = 45° বসাও (0°/90° নয়), অপশনের মান মেলাও', ex: { q: '(1 − sin θ)(1 + sin θ) sec²θ = ?', steps: ['= (1 − sin²θ) sec²θ', '= cos²θ × sec²θ', '= 1'] }, types: ['simp'] },
    { name: 'ত্রিভুজের কোণ: A + B + C = 180°', identify: 'দেখলেই বুঝবে: "in triangle ABC" আর (A + B)/2 বা B + C।', method: ['(A + B)/2 = 90° − C/2 → sin↔cos', 'A + B = 180° − C → sin একই, cos ও tan-এর চিহ্ন উল্টো'], shortcut: '(A + B)/2 = 90° − C/2; A + B = 180° − C', ex: { q: 'ΔABC-তে sin((B + C)/2) = ?', steps: ['(B + C)/2 = 90° − A/2', 'sin(90° − A/2)', '= cos(A/2)'] }, types: ['tri'] },
  ],
  mistakes: [
    'sin 30° আর sin 60°-এর মান গুলিয়ে ফেলা (sin 30° = 1/2, cos 30° = √3/2)।',
    'tan²30° = 1/√3 লেখা — সঠিক 1/3।',
    'পূরক কোণের সমীকরণে দুই কোণ সমান ধরা — যোগফল 90°।',
    'sec θ + tan θ = p থেকে sec θ − tan θ = −p বা p − 1 ধরা — সঠিক 1/p।',
    'a sin θ + b cos θ-এর max = a + b লেখা — সঠিক √(a² + b²)।',
    'a cos²θ + b sec²θ-এ b > a হলেও 2√(ab) লেখা।',
    'ASTC-তে 180° ± θ-তে অনুপাত বদলে ফেলা (শুধু 90°/270°-তে বদলায়)।',
    'value putting-এ θ = 0° বা 90° বসিয়ে tan/sec অসংজ্ঞায়িত করা।',
    'cos-এর গুণফলে 90° (cos 90° = 0) চোখ এড়িয়ে যাওয়া।',
    'বর্গের যোগফলে জোড়ার সংখ্যা ভুল গোনা ও sin²45° = ½ বাদ দেওয়া।',
  ],
  revise: [
    'sin²θ + cos²θ = 1; sec²θ − tan²θ = 1; cosec²θ − cot²θ = 1',
    'sin(90° − θ) = cos θ; tan(90° − θ) = cot θ; sec(90° − θ) = cosec θ',
    'sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2; tan 30° = 1/√3, tan 60° = √3',
    'π rad = 180°',
    'sec θ + tan θ = p ⇒ sec θ − tan θ = 1/p, sin θ = (p² − 1)/(p² + 1)',
    'cosec θ + cot θ = p ⇒ cos θ = (p² − 1)/(p² + 1)',
    '(1 + sin θ)/(1 − sin θ) = m ⇒ sin θ = (m − 1)/(m + 1)',
    '(sin θ ± cos θ)² = 1 ± 2 sin θ cos θ',
    'sin⁴θ + cos⁴θ = 1 − 2sin²θcos²θ; sin⁶θ + cos⁶θ = 1 − 3sin²θcos²θ',
    'a sin θ + b cos θ ∈ [−√(a² + b²), √(a² + b²)]',
    'min (a tan²θ + b cot²θ) = 2√(ab); min (a sec²θ + b cosec²θ) = (√a + √b)²',
    'sin(A ± B) = sin A cos B ± cos A sin B; cos(A ± B) = cos A cos B ∓ sin A sin B',
    'tan(A + B) = (tan A + tan B)/(1 − tan A tan B)',
    'sin 2A = 2 sin A cos A = 2tan A/(1 + tan²A); cos 2A = 1 − 2sin²A; sin 3A = 3sin A − 4sin³A',
    'tan 15° = 2 − √3, tan 75° = 2 + √3, sin 15° = (√3 − 1)/(2√2)',
    'A + B = 45° ⇒ (1 + tan A)(1 + tan B) = 2',
    'Triangle: (A + B)/2 = 90° − C/2; sin(A + B) = sin C; cos(A + B) = −cos C',
  ],
};

export default { id: 'trig', icon: 'θ', en: 'Trigonometry', bn: 'ত্রিকোণমিতি', color: '#2563eb', types, lessons, calcs, notes };
