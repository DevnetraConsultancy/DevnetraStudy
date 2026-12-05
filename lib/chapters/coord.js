import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';
import { svg, line, poly, dot as fdot, text, grid, angle, right, seglabel } from '../fig.js';

const num = (n) => (n < 0 ? '−' + Math.abs(n) : `${n}`);
const P = (x, y) => `(${num(x)}, ${num(y)})`;
const F = (n, d = 1) => {
  if (d === 0) return null;
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1, a = n / g, b = d / g;
  return (a < 0 ? '−' : '') + (b === 1 ? `${Math.abs(a)}` : `${Math.abs(a)}/${b}`);
};
const pn = (n) => (n < 0 ? `(${num(n)})` : `${n}`);
const bp = (x, y) => [P(-x, -y), P(y, x), P(x + 1, y), P(x, y - 1), P(x + 2, y + 2)];
const bq = (n) => [num(-n), num(n + 1), num(n - 1), num(n + 2)];
const nz = (a, b) => { let v; do { v = ri(a, b); } while (v === 0); return v; };
const W = (ans, ...xs) => xs.flat().filter((x) => x && x !== ans);
// "ax + by + c" (no "= 0"); coefficient 1 is not written
const expr = (terms) => {
  let s = '';
  for (const [k, v] of terms) {
    if (k === 0) continue;
    const abs = Math.abs(k), body = (abs === 1 && v ? '' : abs) + v;
    s += s ? (k < 0 ? ' − ' : ' + ') + body : (k < 0 ? '−' : '') + body;
  }
  return s || '0';
};
const norm = (a, b, c) => {
  const g = gcd(gcd(a, b), c) || 1;
  let [A, B, C] = [a / g, b / g, c / g];
  if (A < 0 || (A === 0 && B < 0)) [A, B, C] = [-A, -B, -C];
  return [A, B, C];
};
const L0 = (a, b, c) => expr([[a, 'x'], [b, 'y'], [c, '']]) + ' = 0';
const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]];

// ---------- question figures: everything on a grid (lib/fig.js) from the question's own numbers ----------
const lb = (n, x, y) => `${n}${P(x, y)}`;
const clip = (a, b, c, x0, x1, y0, y1) => {
  const c2 = [];
  if (b !== 0) for (const x of [x0, x1]) c2.push([x, -(c + a * x) / b]);
  if (a !== 0) for (const y of [y0, y1]) c2.push([-(c + b * y) / a, y]);
  const ins = c2.filter(([x, y]) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9);
  let best = null, bd = -1;
  for (const p of ins) for (const q of ins) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > bd) { bd = d; best = [p, q]; } }
  return bd > 1e-6 ? best : null;
};
const footOn = (x0, y0, a, b, c) => { const t = (a * x0 + b * y0 + c) / (a * a + b * b); return [x0 - a * t, y0 - b * t]; };
const meet = (l1, l2) => { const [a1, b1, c1] = l1, [a2, b2, c2] = l2, D = a1 * b2 - a2 * b1; return [(b1 * c2 - b2 * c1) / D, (c1 * a2 - c2 * a1) / D]; };
/**
 * pts [x, y, label, {acc}], lines [a, b, c, label, {accent, dash}] (ax + by + c = 0), segs [A, B, opt, label],
 * polys [[pts], opt], angs [V, A, B, label], rights [V, A, B], caps [text] — drawn on a grid that always shows the axes.
 */
function gfig({ pts = [], lines = [], segs = [], polys = [], angs = [], rights = [], caps = [], extra = [], label = 'স্থানাঙ্ক তলে চিত্র' }) {
  const all = [[0, 0], ...pts.map((p) => [p[0], p[1]]), ...extra, ...segs.flatMap((s) => [s[0], s[1]]), ...polys.flatMap((p) => p[0])].filter((p) => isFinite(p[0]) && isFinite(p[1]));
  let x0 = Math.floor(Math.min(...all.map((p) => p[0]))) - 1, x1 = Math.ceil(Math.max(...all.map((p) => p[0]))) + 1;
  let y0 = Math.floor(Math.min(...all.map((p) => p[1]))) - 1, y1 = Math.ceil(Math.max(...all.map((p) => p[1]))) + 1;
  if (x1 - x0 < 6) { x0 -= 2; x1 += 2; }
  if (y1 - y0 < 6) { y0 -= 2; y1 += 2; }
  const span = Math.max(x1 - x0, y1 - y0), s = span > 44 ? 5 : span > 22 ? 2 : 1;
  [x0, y0] = [Math.floor(x0 / s) * s, Math.floor(y0 / s) * s];
  [x1, y1] = [Math.ceil(x1 / s) * s, Math.ceil(y1 / s) * s];
  if (s > 1) caps = [...caps, `1 box = ${s} units`];
  const h = caps.length ? 234 : 260;
  const G = grid(x0 / s, x1 / s, y0 / s, y1 / s, { h, pad: 22 });
  const M = (p) => G.map([p[0] / s, p[1] / s]);
  const q = (t) => /\?|k/.test(String(t));
  const b = [G.body], placed = [];
  for (const [ps, o = {}] of polys) b.push(poly(ps.map(M), { fill: true, w: 1.8, ...o }));
  for (const [a, bb, c, t = '', o = {}] of lines) {
    const ends = clip(a, bb, c, x0, x1, y0, y1);
    if (!ends) continue;
    const [A, B] = ends.map(M);
    b.push(line(A, B, { w: 2.2, ...o }));
    if (t) { const sp = [...pts.map((p) => M([p[0], p[1]])), ...placed], at = (u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], cl = (Q) => Math.min(999, ...sp.map((p) => Math.hypot(p[0] - Q[0], p[1] - Q[1]))), L = [0.12, 0.88, 0.3, 0.7].map(at).sort((u, v) => cl(v) - cl(u))[0]; placed.push(L); b.push(text(L, t, { dx: L[0] > 200 ? -6 : 6, dy: -9, anchor: L[0] > 200 ? 'end' : 'start', size: 12, accent: o.accent || q(t) })); }
  }
  for (const [A, B, o = {}, t = ''] of segs) { b.push(line(M(A), M(B), { w: 2.2, ...o })); if (t) b.push(seglabel(M(A), M(B), t, { accent: q(t), size: 13 })); }
  for (const [V, A, B] of rights) b.push(right(M(V), M(A), M(B), 9));
  for (const [V, A, B, t] of angs) b.push(angle(M(V), M(A), M(B), t, { r: 22 }));
  for (const [x, y, t = '', o = {}] of pts) {
    const S = M([x, y]), acc = o.acc ?? /\?/.test(t);
    b.push(fdot(S, { accent: acc, r: 4 }));
    if (t) b.push(text(S, t, { dx: S[0] > 200 ? -7 : 7, dy: S[1] < 34 ? 14 : -11, anchor: S[0] > 200 ? 'end' : 'start', size: 13, accent: acc, bold: true }));
  }
  caps.forEach((c, i) => b.push(text([10 + i * 200, 250], c, { anchor: 'start', accent: /\?/.test(c), size: 13 })));
  return svg(b, label);
}
const GF = {
  tri: (V, names, cap, extra = {}) => gfig({ polys: [[V]], pts: V.map(([x, y], i) => [x, y, names[i] === '' ? '' : lb(names[i], x, y)]), caps: cap ? [cap] : [], ...extra }),
  reflect(i, x, y, a, b) {
    const im = [[x, -y], [-x, y], [-x, -y], [y, x], [-y, -x], [2 * a - x, y], [x, 2 * b - y]][i];
    const mir = [[0, 1, 0], [1, 0, 0], null, [1, -1, 0], [1, 1, 0], [1, 0, -a], [0, 1, -b]][i];
    return gfig({ pts: [[x, y, lb('P', x, y)], [im[0], im[1], 'P′(?)'], ...(i === 2 ? [[0, 0, 'O', { acc: false }]] : [])], lines: mir ? [[...mir, i === 3 ? 'y = x' : i === 4 ? 'y = −x' : i === 5 ? `x = ${num(a)}` : i === 6 ? `y = ${num(b)}` : '', { accent: true, w: 2.6 }]] : [], segs: [[[x, y], im, { dash: true, w: 1.6 }]] });
  },
};

const types = [
  {
    id: 'dist', lvl: 1, bn: 'দুই বিন্দুর দূরত্ব',
    gen() {
      let [dx, dy, d] = pick(TRIP);
      const k = ri(1, 2);
      [dx, dy, d] = [dx * k, dy * k, d * k];
      if (Math.random() < 0.5) [dx, dy] = [dy, dx];
      dx *= pick([1, -1]); dy *= pick([1, -1]);
      if (Math.random() < 0.25) {
        // unknown coordinate from a given distance → two answers
        const x2 = ri(-8, 8), y2 = ri(-8, 8), y1 = y2 - dy, ax = Math.abs(dx), lo = x2 - ax, hi = x2 + ax, ans = `${num(lo)} or ${num(hi)}`;
        return mkS({
          en: `If the distance between the points (k, ${num(y1)}) and ${P(x2, y2)} is ${d} units, find the possible values of k.`,
          bn: `(k, ${num(y1)}) ও ${P(x2, y2)} বিন্দু দুটির দূরত্ব ${d} একক হলে k-এর সম্ভাব্য মান কত?`,
          ans, wrong: [`${num(-hi)} or ${num(-lo)}`, `${num(x2 - Math.abs(dy))} or ${num(x2 + Math.abs(dy))}`, `${num(lo + 1)} or ${num(hi + 1)}`, `${num(hi)} only`],
          steps: [`(k − ${pn(x2)})² + (${num(y1)} − ${pn(y2)})² = ${d}²`, `(k − ${pn(x2)})² = ${d * d} − ${dy * dy} = ${dx * dx}`, `k − ${pn(x2)} = ±${ax}`, `k = ${ans}`],
          fig: gfig({ pts: [[x2, y2, lb('B', x2, y2)]], lines: [[0, 1, -y1, `y = ${num(y1)}`, { dash: true }]], extra: [[lo, y1], [hi, y1]], caps: [`AB = ${d}, A(k, ${num(y1)}): k = ?`] }),
          trick: 'y-পার্থক্য আর দূরত্ব দিয়ে triplet → x-পার্থক্য ±; দুটো মানই উত্তর।',
        });
      }
      const org = Math.random() < 0.25;
      const x1 = org ? 0 : ri(-10, 10), y1 = org ? 0 : ri(-10, 10), x2 = x1 + dx, y2 = y1 + dy;
      return mk({
        en: org ? `Find the distance of the point ${P(x2, y2)} from the origin.` : `Find the distance between the points ${P(x1, y1)} and ${P(x2, y2)}.`,
        bn: org ? `${P(x2, y2)} বিন্দুটির মূলবিন্দু থেকে দূরত্ব কত?` : `${P(x1, y1)} এবং ${P(x2, y2)} বিন্দু দুটির মধ্যে দূরত্ব কত?`,
        ans: d, unit: ' units', wrong: [Math.abs(dx) + Math.abs(dy), Math.abs(Math.abs(dx) - Math.abs(dy)), Math.abs(x1 + x2) + Math.abs(y1 + y2), d + k],
        steps: ['দূরত্ব = √[(x₂ − x₁)² + (y₂ − y₁)²]', `x₂ − x₁ = ${num(dx)}, y₂ − y₁ = ${num(dy)}`, `= √(${dx * dx} + ${dy * dy}) = √${d * d}`, `= ${d} একক`],
        fig: GF.tri([[x1, y1], [x2, y2]], [org ? 'O' : 'A', 'B'], '', { polys: [], segs: [[[x1, y1], [x2, y2], { accent: true }, '?'], [[x1, y1], [x2, y1], { dash: true, w: 1.5 }], [[x2, y1], [x2, y2], { dash: true, w: 1.5 }]] }),
        trick: 'dx, dy দেখে triplet চেনো (3-4-5, 6-8-10, 5-12-13): বর্গমূল ছাড়াই দূরত্ব; চিহ্ন নিয়ে ভাবতে হয় না।',
      });
    },
  },
  {
    id: 'mid', lvl: 1, bn: 'মধ্যবিন্দু',
    gen() {
      const mx = ri(-9, 9), my = ri(-9, 9), hx = nz(-7, 7), hy = nz(-7, 7);
      const [x1, y1, x2, y2] = [mx - hx, my - hy, mx + hx, my + hy];
      if (Math.random() < 0.55) {
        const ans = P(mx, my);
        return mkS({
          en: `Find the midpoint of the line segment joining ${P(x1, y1)} and ${P(x2, y2)}.`,
          bn: `${P(x1, y1)} এবং ${P(x2, y2)} সংযোগকারী রেখাংশের মধ্যবিন্দু কত?`,
          ans, wrong: W(ans, P(hx, hy), P(2 * mx, 2 * my), P(my, mx), P(-hx, -hy), P(mx, -my), bp(mx, my)),
          steps: ['মধ্যবিন্দু = ((x₁ + x₂)/2, (y₁ + y₂)/2)', `x = (${pn(x1)} + ${pn(x2)})/2 = ${num(2 * mx)}/2 = ${num(mx)}`, `y = (${pn(y1)} + ${pn(y2)})/2 = ${num(2 * my)}/2 = ${num(my)}`, `মধ্যবিন্দু = ${ans}`],
          fig: gfig({ pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [mx, my, 'M(?)']], segs: [[[x1, y1], [x2, y2]]] }),
          trick: 'মধ্যবিন্দুতে যোগ করে 2 দিয়ে ভাগ — বিয়োগ নয়।',
        });
      }
      const ans = P(x2, y2);
      return mkS({
        en: `The midpoint of AB is ${P(mx, my)}. If A is ${P(x1, y1)}, find B.`,
        bn: `AB-এর মধ্যবিন্দু ${P(mx, my)}। A = ${P(x1, y1)} হলে B কত?`,
        ans, wrong: W(ans, P(mx - x1, my - y1), P(-x2, -y2), P(mx + x1, my + y1), P(y2, x2), P(x2, -y2), bp(x2, y2)),
        steps: ['B = (2 × মধ্যবিন্দু − A)', `x = 2 × ${pn(mx)} − ${pn(x1)} = ${num(x2)}`, `y = 2 × ${pn(my)} − ${pn(y1)} = ${num(y2)}`, `B = ${ans}`],
        fig: gfig({ pts: [[x1, y1, lb('A', x1, y1)], [mx, my, lb('M', mx, my), { acc: false }], [x2, y2, 'B(?)']], segs: [[[x1, y1], [x2, y2]]] }),
        trick: 'B = 2M − A: মধ্যবিন্দুর দ্বিগুণ থেকে জানা প্রান্ত বিয়োগ — এক লাইনে।',
      });
    },
  },
  {
    id: 'centroid', lvl: 1, bn: 'ভরকেন্দ্র (Centroid)',
    gen() {
      const gx = ri(-6, 6), gy = ri(-6, 6), x1 = ri(-9, 9), y1 = ri(-9, 9), x2 = ri(-9, 9), y2 = ri(-9, 9);
      const x3 = 3 * gx - x1 - x2, y3 = 3 * gy - y1 - y2;
      if (Math.random() < 0.55) {
        const ans = P(gx, gy);
        return mkS({
          en: `Find the centroid of the triangle with vertices ${P(x1, y1)}, ${P(x2, y2)} and ${P(x3, y3)}.`,
          bn: `${P(x1, y1)}, ${P(x2, y2)} ও ${P(x3, y3)} শীর্ষবিন্দুবিশিষ্ট ত্রিভুজের ভরকেন্দ্র কত?`,
          ans, wrong: W(ans, P(3 * gx, 3 * gy), P(gy, gx), P(-gx, gy), P(gx, -gy), P(gx + 1, gy), bp(gx, gy)),
          steps: ['ভরকেন্দ্র = ((x₁ + x₂ + x₃)/3, (y₁ + y₂ + y₃)/3)', `x = (${pn(x1)} + ${pn(x2)} + ${pn(x3)})/3 = ${num(3 * gx)}/3 = ${num(gx)}`, `y = (${pn(y1)} + ${pn(y2)} + ${pn(y3)})/3 = ${num(3 * gy)}/3 = ${num(gy)}`, `G = ${ans}`],
          fig: GF.tri([[x1, y1], [x2, y2], [x3, y3]], ['A', 'B', 'C'], '', { pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [x3, y3, lb('C', x3, y3)], [gx, gy, 'G(?)']] }),
          trick: 'G = (Σx ÷ 3, Σy ÷ 3) — শুধু তিনটে করে যোগ আর 3 দিয়ে ভাগ।',
        });
      }
      const ans = P(x3, y3);
      return mkS({
        en: `The centroid of a triangle is ${P(gx, gy)} and two of its vertices are ${P(x1, y1)} and ${P(x2, y2)}. Find the third vertex.`,
        bn: `একটি ত্রিভুজের ভরকেন্দ্র ${P(gx, gy)} এবং দুটি শীর্ষবিন্দু ${P(x1, y1)} ও ${P(x2, y2)}। তৃতীয় শীর্ষবিন্দু কত?`,
        ans, wrong: W(ans, P(gx - x1 - x2, gy - y1 - y2), P(-x3, -y3), P(3 * gx + x1 + x2, 3 * gy + y1 + y2), P(y3, x3), P(x3, -y3), bp(x3, y3)),
        steps: ['x₁ + x₂ + x₃ = 3 × Gx', `x₃ = 3 × ${pn(gx)} − ${pn(x1)} − ${pn(x2)} = ${num(x3)}`, `y₃ = 3 × ${pn(gy)} − ${pn(y1)} − ${pn(y2)} = ${num(y3)}`, `তৃতীয় শীর্ষ = ${ans}`],
        fig: gfig({ polys: [[[[x1, y1], [x2, y2], [x3, y3]], { dash: true }]], pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [gx, gy, lb('G', gx, gy), { acc: false }], [x3, y3, 'C(?)']] }),
        trick: 'C = 3G − A − B — প্রতিটা স্থানাঙ্কে আলাদা করে এক লাইনে।',
      });
    },
  },
  {
    id: 'slope', lvl: 1, bn: 'ঢাল (Slope)',
    gen() {
      if (Math.random() < 0.55) {
        let x1, y1, x2, y2;
        do { x1 = ri(-9, 9); y1 = ri(-9, 9); x2 = ri(-9, 9); y2 = ri(-9, 9); } while (x1 === x2 || y1 === y2 || Math.abs(y2 - y1) === Math.abs(x2 - x1));
        const dy = y2 - y1, dx = x2 - x1, ans = F(dy, dx);
        return mkS({
          en: `Find the slope of the line passing through ${P(x1, y1)} and ${P(x2, y2)}.`,
          bn: `${P(x1, y1)} ও ${P(x2, y2)} বিন্দুগামী সরলরেখার ঢাল কত?`,
          ans, wrong: W(ans, F(dx, dy), F(-dy, dx), F(-dx, dy), F(y1 + y2, x1 + x2), F(dy + 1, dx)),
          steps: ['ঢাল m = (y₂ − y₁)/(x₂ − x₁)', `= (${num(y2)} − ${pn(y1)})/(${num(x2)} − ${pn(x1)})`, `= ${num(dy)}/${pn(dx)}`, `= ${ans}`],
          fig: gfig({ pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)]], lines: [[dy, -dx, dx * y1 - dy * x1, '', { accent: true }]], caps: ['slope = ?'] }),
          trick: 'উপরে y, নিচে x — উল্টে দিলে ঢালের বদলে তার অন্যোন্যক আসে।',
        });
      }
      let a, b;
      do { a = nz(-9, 9); b = nz(-9, 9); } while (Math.abs(a) === Math.abs(b));
      const c = ri(-12, 12), ans = F(-a, b);
      const eq = L0(a, b, c);
      return mkS({
        en: `Find the slope of the line ${eq}.`, bn: `${eq} সরলরেখার ঢাল কত?`,
        ans, wrong: W(ans, F(a, b), F(-b, a), F(b, a), F(-c, b), F(-a, b + 1)),
        steps: ['ax + by + c = 0 আকারে ঢাল = −a/b', `a = ${num(a)}, b = ${num(b)}`, `ঢাল = −${pn(a)}/${pn(b)}`, `= ${ans}`],
        fig: gfig({ lines: [[a, b, c, eq, { accent: true }]], extra: [[-c / a, 0], [0, -c / b]], caps: ['slope = ?'] }),
        trick: 'm = −(x-এর সহগ) ÷ (y-এর সহগ) — সমীকরণ না সাজিয়েই সরাসরি।',
      });
    },
  },
  {
    id: 'section', lvl: 2, bn: 'বিভাজন সূত্র (Section formula)',
    gen() {
      let m, n;
      do { m = ri(1, 5); n = ri(1, 5); } while (m === n || gcd(m, n) !== 1);
      const t = m + n, u = nz(-3, 3), v = nz(-3, 3), x1 = ri(-8, 8), y1 = ri(-8, 8);
      const [x2, y2] = [x1 + t * u, y1 + t * v], [px, py] = [x1 + m * u, y1 + m * v];
      const mode = pick(['pt', 'pt', 'ratio', 'axis']);
      if (mode === 'pt') {
        const ans = P(px, py);
        return mkS({
          en: `Find the point which divides the line segment joining A${P(x1, y1)} and B${P(x2, y2)} internally in the ratio ${m} : ${n}.`,
          bn: `A${P(x1, y1)} ও B${P(x2, y2)} সংযোগকারী রেখাংশকে ${m} : ${n} অনুপাতে অন্তর্বিভক্ত করে এমন বিন্দু কোনটি?`,
          ans, wrong: W(ans, P(x1 + n * u, y1 + n * v), P(x1 + m * u + u, y1 + m * v + v), P(m * x2 + n * x1, m * y2 + n * y1), P(py, px), bp(px, py)),
          steps: ['P = ((m x₂ + n x₁)/(m + n), (m y₂ + n y₁)/(m + n))', `x = (${m} × ${pn(x2)} + ${n} × ${pn(x1)})/${t} = ${num(t * px)}/${t} = ${num(px)}`, `y = (${m} × ${pn(y2)} + ${n} × ${pn(y1)})/${t} = ${num(t * py)}/${t} = ${num(py)}`, `P = ${ans}`],
          fig: gfig({ pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [px, py, 'P(?)']], segs: [[[x1, y1], [x2, y2]]], caps: [`AP : PB = ${m} : ${n}`] }),
          trick: 'm গুণ হয় দূরের বিন্দু B-এর সঙ্গে, n গুণ হয় A-এর সঙ্গে — "ক্রস" করে গুণ।',
        });
      }
      if (mode === 'ratio') {
        const ans = `${m} : ${n}`;
        return mkS({
          en: `In what ratio does the point ${P(px, py)} divide the line segment joining ${P(x1, y1)} and ${P(x2, y2)}?`,
          bn: `${P(px, py)} বিন্দুটি ${P(x1, y1)} ও ${P(x2, y2)} সংযোগকারী রেখাংশকে কী অনুপাতে ভাগ করে?`,
          ans, wrong: [`${n} : ${m}`, `${m} : ${t}`, `${t} : ${n}`, `${n} : ${t}`],
          steps: ['ধরি অনুপাত k : 1', `x: (k × ${pn(x2)} + ${pn(x1)})/(k + 1) = ${num(px)}`, `k(${num(x2)} − ${num(px)}) = ${num(px)} − ${pn(x1)} → k × ${num(x2 - px)} = ${num(px - x1)}`, `k = ${F(px - x1, x2 - px)}, অনুপাত = ${ans}`],
          fig: gfig({ pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [px, py, lb('P', px, py), { acc: false }]], segs: [[[x1, y1], [x2, y2]]], caps: ['AP : PB = ?'] }),
          trick: 'অনুপাত = (Px − Ax) : (Bx − Px) — শুধু x (বা y) দিয়েই, k : 1 ধরার দরকার নেই।',
        });
      }
      // ratio in which x-axis divides AB: −y1 : y2
      let a1, b2, A, B;
      do { a1 = ri(1, 9); b2 = ri(1, 9); } while (a1 === b2);
      const ya = -a1, yb = b2, xa = ri(-9, 9), xb = ri(-9, 9), g = gcd(a1, b2);
      [A, B] = [a1 / g, b2 / g];
      const ans = `${A} : ${B}`;
      return mkS({
        en: `In what ratio does the x-axis divide the line segment joining ${P(xa, ya)} and ${P(xb, yb)}?`,
        bn: `x-অক্ষ ${P(xa, ya)} ও ${P(xb, yb)} সংযোগকারী রেখাংশকে কী অনুপাতে ভাগ করে?`,
        ans, wrong: [`${B} : ${A}`, `${A} : ${A + B}`, `${A + B} : ${B}`, `${A + 1} : ${B}`],
        steps: ['x-অক্ষের উপর বিন্দুর y = 0', `অনুপাত k : 1 হলে (k × ${yb} + ${pn(ya)})/(k + 1) = 0`, `k = ${a1}/${b2}`, `অনুপাত = ${ans}`],
        fig: gfig({ pts: [[xa, ya, lb('A', xa, ya)], [xb, yb, lb('B', xb, yb)], [xa + ((xb - xa) * a1) / (a1 + b2), 0, '?']], segs: [[[xa, ya], [xb, yb]]], caps: ['ratio = ?'] }),
        trick: 'x-অক্ষ ভাগ করে (−y₁) : y₂ অনুপাতে; y-অক্ষ ভাগ করে (−x₁) : x₂ অনুপাতে।',
      });
    },
  },
  {
    id: 'area', lvl: 2, bn: 'ত্রিভুজের ক্ষেত্রফল (স্থানাঙ্ক থেকে)',
    gen() {
      let x1, y1, x2, y2, x3, y3, D;
      do {
        [x1, y1, x2, y2, x3, y3] = [0, 0, 0, 0, 0, 0].map(() => ri(-8, 8));
        D = x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2);
      } while (D === 0 || Math.abs(D) < 6);
      const A = Math.abs(D) / 2;
      return mk({
        en: `Find the area of the triangle whose vertices are ${P(x1, y1)}, ${P(x2, y2)} and ${P(x3, y3)}.`,
        bn: `${P(x1, y1)}, ${P(x2, y2)} ও ${P(x3, y3)} শীর্ষবিন্দুবিশিষ্ট ত্রিভুজের ক্ষেত্রফল কত?`,
        ans: A, unit: ' sq units', wrong: [2 * A, A / 2, A + 3],
        steps: ['ক্ষেত্রফল = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|', `= ½ |${num(x1)}(${num(y2 - y3)}) + ${pn(x2)}(${num(y3 - y1)}) + ${pn(x3)}(${num(y1 - y2)})|`, `= ½ |${num(x1 * (y2 - y3))} + ${pn(x2 * (y3 - y1))} + ${pn(x3 * (y1 - y2))}| = ½ × ${Math.abs(D)}`, `= ${f(A)} বর্গ একক`],
        fig: GF.tri([[x1, y1], [x2, y2], [x3, y3]], ['A', 'B', 'C'], 'Area = ?'),
        trick: 'একটা শীর্ষকে মূলবিন্দুতে সরাও (সবার থেকে বিয়োগ), তারপর ½|x₁y₂ − x₂y₁| — ছোট সংখ্যায় হিসাব।',
      });
    },
  },
  {
    id: 'intercept', lvl: 2, bn: 'অক্ষের ছেদাংশ (Intercepts)',
    gen() {
      let p, q;
      do { p = nz(-9, 9); q = nz(-9, 9); } while (Math.abs(p) === Math.abs(q));
      const l = Math.abs((p * q) / gcd(p, q)), a = l / p, b = l / q;
      const eq = `${expr([[a, 'x'], [b, 'y']])} = ${l}`;
      const mode = pick(['area', 'area', 'sum', 'x']);
      if (mode === 'area') {
        const A = Math.abs(p * q) / 2;
        return mk({
          en: `Find the area of the triangle formed by the line ${eq} with the coordinate axes.`,
          bn: `${eq} সরলরেখা ও দুই স্থানাঙ্ক অক্ষ দিয়ে গঠিত ত্রিভুজের ক্ষেত্রফল কত?`,
          ans: A, unit: ' sq units', wrong: [2 * A, Math.abs(p) + Math.abs(q), A / 2],
          steps: [`x-ছেদাংশ (y = 0): x = ${l}/${pn(a)} = ${num(p)}`, `y-ছেদাংশ (x = 0): y = ${l}/${pn(b)} = ${num(q)}`, `ক্ষেত্রফল = ½ × |${num(p)}| × |${num(q)}|`, `= ${f(A)} বর্গ একক`],
          fig: gfig({ polys: [[[[0, 0], [p, 0], [0, q]]]], lines: [[a, b, -l, eq, { accent: true }]], pts: [[p, 0, ''], [0, q, '']], caps: ['Area = ?'] }),
          trick: 'ax + by = c হলে অক্ষের সঙ্গে ত্রিভুজের ক্ষেত্রফল = c²/(2|ab|)।',
        });
      }
      const ans = mode === 'sum' ? num(p + q) : num(p);
      return mkS({
        en: mode === 'sum' ? `Find the sum of the intercepts made by the line ${eq} on the axes.` : `Find the x-intercept of the line ${eq}.`,
        bn: mode === 'sum' ? `${eq} সরলরেখা দুই অক্ষ থেকে যে ছেদাংশ কাটে তাদের যোগফল কত?` : `${eq} সরলরেখার x-ছেদাংশ কত?`,
        ans, wrong: W(ans, mode === 'sum' ? [num(a + b), num(p - q), num(-(p + q)), num(p * q), bq(p + q)] : [num(q), num(a), num(-p), num(l), bq(p)]),
        steps: [`x-ছেদাংশ: y = 0 বসিয়ে x = ${l}/${pn(a)} = ${num(p)}`, `y-ছেদাংশ: x = 0 বসিয়ে y = ${l}/${pn(b)} = ${num(q)}`, mode === 'sum' ? `যোগফল = ${num(p)} + ${pn(q)} = ${ans}` : `x-ছেদাংশ = ${ans}`],
        fig: gfig({ lines: [[a, b, -l, eq, { accent: true }]], pts: mode === 'sum' ? [[p, 0, '?'], [0, q, '?']] : [[p, 0, '?']] }),
        trick: 'ডান দিককে ভাগ: ax + by = c → ছেদাংশ c/a ও c/b — মুখে মুখে।',
      });
    },
  },
  {
    id: 'line', lvl: 2, bn: 'সরলরেখার সমীকরণ',
    gen() {
      let x1, y1, x2, y2;
      do { x1 = ri(-8, 8); y1 = ri(-8, 8); x2 = ri(-8, 8); y2 = ri(-8, 8); } while (x1 === x2 || y1 === y2);
      const [a, b, c] = norm(y2 - y1, -(x2 - x1), -((y2 - y1) * x1 - (x2 - x1) * y1));
      const ans = L0(a, b, c);
      const ps = Math.random() < 0.5;
      const mN = y2 - y1, mD = x2 - x1;
      const en = ps ? `Find the equation of the line passing through ${P(x1, y1)} with slope ${F(mN, mD)}.` : `Find the equation of the line passing through ${P(x1, y1)} and ${P(x2, y2)}.`;
      const bn = ps ? `${P(x1, y1)} বিন্দুগামী এবং ${F(mN, mD)} ঢালবিশিষ্ট সরলরেখার সমীকরণ কী?` : `${P(x1, y1)} ও ${P(x2, y2)} বিন্দুগামী সরলরেখার সমীকরণ কী?`;
      const alts = [[a, b, -c], [a, -b, c], [b, a, c], [a, -b, -c], [b, -a, c], [a, b, c + 1], [a, b, c - 1]].map(([p, q, r]) => L0(...norm(p, q, r)));
      return mkS({
        en, bn, ans, wrong: W(ans, alts),
        steps: [ps ? `y − y₁ = m(x − x₁), m = ${F(mN, mD)}` : `ঢাল m = (${num(y2)} − ${pn(y1)})/(${num(x2)} − ${pn(x1)}) = ${F(mN, mD)}`, `y − ${pn(y1)} = ${F(mN, mD)}(x − ${pn(x1)})`, `${num(mD)}(y − ${pn(y1)}) = ${num(mN)}(x − ${pn(x1)})`, `সাজিয়ে: ${ans}`],
        fig: gfig({ pts: ps ? [[x1, y1, lb('A', x1, y1)]] : [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)]], lines: [[a, b, c, '?', { accent: true, dash: true }]], caps: ps ? [`slope = ${F(mN, mD)}`] : [] }),
        trick: 'অপশন যাচাই: প্রদত্ত বিন্দু(গুলো) বসালে যে সমীকরণ 0 হয় সেটাই — সমীকরণ গড়তে হয় না।',
      });
    },
  },
  {
    id: 'collinear', lvl: 3, bn: 'সমরেখ বিন্দু (Collinearity)',
    gen() {
      let u, v;
      do { u = nz(-4, 4); v = nz(-4, 4); } while (gcd(u, v) !== 1);
      const x1 = ri(-6, 6), y1 = ri(-6, 6);
      let s, t;
      do { s = nz(-3, 3); t = nz(-3, 3); } while (s === t);
      const [x2, y2, k, y3] = [x1 + s * u, y1 + s * v, x1 + t * u, y1 + t * v];
      const ans = num(k);
      return mkS({
        en: `If the points ${P(x1, y1)}, ${P(x2, y2)} and (k, ${num(y3)}) are collinear, find k.`,
        bn: `${P(x1, y1)}, ${P(x2, y2)} ও (k, ${num(y3)}) বিন্দু তিনটি সমরেখ হলে k-এর মান কত?`,
        ans, wrong: W(ans, num(x1 - t * u), num(x1 + t * v), num(-k), num(k + 1), num(k - 2), bq(k)),
        steps: ['সমরেখ হলে যেকোনো দুই জোড়ার ঢাল সমান', `প্রথম দুই বিন্দুর ঢাল = ${num(y2 - y1)}/${pn(x2 - x1)} = ${F(v, u)}`, `(${num(y3)} − ${pn(y1)})/(k − ${pn(x1)}) = ${F(v, u)}`, `k − ${pn(x1)} = ${pn(y3 - y1)} × ${pn(u / v) === `${u / v}` && Number.isInteger(u / v) ? pn(u / v) : F(u, v)} = ${num(k - x1)}`, `k = ${ans}`],
        fig: gfig({ pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [k, y3, `(k, ${num(y3)})`, { acc: true }]], lines: [[v, -u, u * y1 - v * x1, '']], caps: ['k = ?'] }),
        trick: 'ঢাল সমান: k = x₁ + (y₃ − y₁) × (x-পার্থক্য ÷ y-পার্থক্য) — এক লাইনে।',
      });
    },
  },
  {
    id: 'perp', lvl: 3, bn: 'সমান্তরাল ও লম্ব রেখার শর্ত',
    gen() {
      const par = Math.random() < 0.5;
      let a1, b1, b2, k;
      do {
        a1 = nz(-6, 6); b1 = nz(-6, 6); b2 = nz(-6, 6);
        k = par ? (a1 * b2) / b1 : -(b1 * b2) / a1;
      } while (!Number.isInteger(k) || k === 0 || Math.abs(k) > 20);
      const c1 = ri(-9, 9), c2 = ri(-9, 9);
      const l1 = L0(a1, b1, c1), l2 = expr([[1, 'kx'], [b2, 'y'], [c2, '']]) + ' = 0';
      const other = par ? -(b1 * b2) / a1 : (a1 * b2) / b1;
      const ans = num(k);
      return mkS({
        en: `For what value of k are the lines ${l1} and ${l2} ${par ? 'parallel' : 'perpendicular'}?`,
        bn: `k-এর কোন মানের জন্য ${l1} এবং ${l2} রেখা দুটি ${par ? 'সমান্তরাল' : 'পরস্পর লম্ব'}?`,
        ans, wrong: W(ans, Number.isInteger(other) ? num(other) : F(other * b1 * a1, b1 * a1), num(-k), num(k + 1), num(2 * k), num(k - 1), bq(k)),
        steps: [`প্রথম রেখার ঢাল = −${pn(a1)}/${pn(b1)} = ${F(-a1, b1)}`, `দ্বিতীয় রেখার ঢাল = −k/${pn(b2)}`, par ? `সমান্তরাল: ${F(-a1, b1)} = −k/${pn(b2)}` : `লম্ব: m₁ × m₂ = −1 → ${F(-a1, b1)} × (−k/${num(b2)}) = −1`, `k = ${ans}`],
        fig: gfig({ lines: [[a1, b1, c1, l1], [k, b2, c2, l2, { accent: true, dash: true }]], extra: [[-c1 / a1, 0], [0, -c1 / b1]], caps: ['k = ?'] }),
        trick: 'সমান্তরাল: ঢাল সমান (a₁/b₁ = a₂/b₂); লম্ব: a₁a₂ + b₁b₂ = 0।',
      });
    },
  },
  {
    id: 'ptdist', lvl: 3, bn: 'বিন্দু থেকে রেখার লম্ব দূরত্ব',
    gen() {
      let [a, b, D] = pick(TRIP.slice(0, 3));
      if (Math.random() < 0.5) [a, b] = [b, a];
      a *= pick([1, -1]);
      const h = ri(1, 8);
      if (Math.random() < 0.6) {
        const x0 = ri(-6, 6), y0 = ri(-6, 6), s = pick([1, -1]), c = s * h * D - a * x0 - b * y0;
        const val = a * x0 + b * y0 + c;
        return mk({
          en: `Find the perpendicular distance of the point ${P(x0, y0)} from the line ${L0(a, b, c)}.`,
          bn: `${P(x0, y0)} বিন্দু থেকে ${L0(a, b, c)} রেখার লম্ব দূরত্ব কত?`,
          ans: h, unit: ' units', wrong: [Math.abs(val), 2 * h, h + 1, h + 2],
          steps: ['দূরত্ব = |a x₀ + b y₀ + c|/√(a² + b²)', `= |${num(a)} × ${pn(x0)} + ${pn(b)} × ${pn(y0)} + ${pn(c)}|/√(${a * a} + ${b * b})`, `= ${Math.abs(val)}/${D}`, `= ${h} একক`],
          fig: (() => { const Fp = footOn(x0, y0, a, b, c); return gfig({ pts: [[x0, y0, lb('P', x0, y0), { acc: false }]], lines: [[a, b, c, L0(a, b, c)]], segs: [[[x0, y0], Fp, { accent: true }, '?']], rights: [[Fp, [x0, y0], [Fp[0] + b, Fp[1] - a]]] }); })(),
          trick: 'হরে √(a² + b²) — ভাগ করতে ভুলে গেলে লবটাই বিকল্প হিসেবে থাকে।',
        });
      }
      const c1 = ri(-15, 15), c2 = c1 + pick([1, -1]) * h * D;
      return mk({
        en: `Find the distance between the parallel lines ${L0(a, b, c1)} and ${L0(a, b, c2)}.`,
        bn: `${L0(a, b, c1)} এবং ${L0(a, b, c2)} সমান্তরাল রেখা দুটির মধ্যে দূরত্ব কত?`,
        ans: h, unit: ' units', wrong: [Math.abs(c1 - c2), 2 * h, h + 1, h + 2],
        steps: ['দূরত্ব = |c₁ − c₂|/√(a² + b²)', `= |${num(c1)} − ${pn(c2)}|/√(${a * a} + ${b * b})`, `= ${Math.abs(c1 - c2)}/${D}`, `= ${h} একক`],
        fig: (() => { const F1 = footOn(0, 0, a, b, c1), F2 = footOn(0, 0, a, b, c2); return gfig({ lines: [[a, b, c1, L0(a, b, c1)], [a, b, c2, L0(a, b, c2)]], segs: [[F1, F2, { accent: true }, '?']], extra: [F1, F2] }); })(),
        trick: 'দুই রেখায় x ও y-এর সহগ একই হতে হবে, তারপরই c বিয়োগ করো।',
      });
    },
  },
  {
    id: 'reflect', lvl: 1, bn: 'বিন্দুর প্রতিবিম্ব (অক্ষ, মূলবিন্দু, y = ±x)',
    gen() {
      const x = nz(-9, 9), y = nz(-9, 9), a = nz(-6, 6), b = nz(-6, 6);
      const M = [
        ['the x-axis', 'x-অক্ষে', P(x, -y), 'x একই থাকে, y-এর চিহ্ন বদলায়'],
        ['the y-axis', 'y-অক্ষে', P(-x, y), 'y একই থাকে, x-এর চিহ্ন বদলায়'],
        ['the origin', 'মূলবিন্দুতে', P(-x, -y), 'দুটো স্থানাঙ্কেরই চিহ্ন বদলায়'],
        ['the line y = x', 'y = x রেখায়', P(y, x), 'x আর y জায়গা বদল করে'],
        ['the line y = −x', 'y = −x রেখায়', P(-y, -x), 'জায়গা বদল করে দুটোরই চিহ্ন বদলায়'],
        [`the line x = ${num(a)}`, `x = ${num(a)} রেখায়`, P(2 * a - x, y), `y একই; নতুন x = 2 × ${pn(a)} − ${pn(x)} = ${num(2 * a - x)}`],
        [`the line y = ${num(b)}`, `y = ${num(b)} রেখায়`, P(x, 2 * b - y), `x একই; নতুন y = 2 × ${pn(b)} − ${pn(y)} = ${num(2 * b - y)}`],
      ];
      const i = ri(0, 6), [me, mb, ans, why] = M[i];
      return mkS({
        en: pick([`Find the reflection of the point ${P(x, y)} in ${me}.`, `What is the image of the point ${P(x, y)} in ${me}?`]),
        bn: `${P(x, y)} বিন্দুর ${mb} প্রতিবিম্ব কোনটি?`,
        ans, wrong: W(ans, shuffle(M.filter((_, j) => j !== i).map((m) => m[2])), P(x, y), bp(x, y)),
        steps: [`মূল বিন্দু ${P(x, y)}`, `${mb} প্রতিফলন: ${why}`, `প্রতিবিম্ব = ${ans}`],
        fig: GF.reflect(i, x, y, a, b),
        trick: 'x-অক্ষে প্রতিফলন → y-এর চিহ্ন বদলায় (উল্টোটা ভেবে ভুল হয়); y = x-এ শুধু অদলবদল।',
      });
    },
  },
  {
    id: 'axisd', lvl: 1, bn: 'চতুর্ভাগ ও অক্ষ থেকে দূরত্ব',
    gen() {
      if (Math.random() < 0.5) {
        const x = nz(-15, 15), y = nz(-15, 15), ax = pick(['x', 'y']), ans = Math.abs(ax === 'x' ? y : x);
        return mk({
          en: `What is the distance of the point ${P(x, y)} from the ${ax}-axis?`, bn: `${P(x, y)} বিন্দুর ${ax}-অক্ষ থেকে দূরত্ব কত?`,
          ans, unit: ' units', wrong: [Math.abs(ax === 'x' ? x : y), Math.abs(x) + Math.abs(y), Math.round(Math.sqrt(x * x + y * y))],
          steps: [`${ax}-অক্ষ থেকে দূরত্ব = |${ax === 'x' ? 'y' : 'x'}-স্থানাঙ্ক|`, `= |${num(ax === 'x' ? y : x)}|`, `= ${ans} একক`],
          fig: gfig({ pts: [[x, y, lb('P', x, y), { acc: false }]], segs: [[[x, y], ax === 'x' ? [x, 0] : [0, y], { accent: true }, '?']] }),
          trick: 'x-অক্ষ থেকে দূরত্ব = |y|, y-অক্ষ থেকে দূরত্ব = |x| — উল্টো মনে রাখো।',
        });
      }
      const sa = pick([1, -1]), sb = pick([1, -1]);
      const F2 = pick([['−a', 'b', -1, 1], ['a', '−b', 1, -1], ['−a', '−b', -1, -1], ['b', 'a', 0, 0], ['−b', 'a', 2, 0], ['a', 'b', 1, 1]]);
      const sx = F2[2] === 0 ? sb : F2[2] === 2 ? -sb : F2[2] * sa, sy = F2[3] === 0 ? sa : F2[3] * sb;
      const Q = sx > 0 ? (sy > 0 ? 'I' : 'IV') : sy > 0 ? 'II' : 'III';
      const NM = { I: 'First', II: 'Second', III: 'Third', IV: 'Fourth' };
      const ans = `${NM[Q]} quadrant`;
      return mkS({
        en: `If a ${sa > 0 ? '>' : '<'} 0 and b ${sb > 0 ? '>' : '<'} 0, in which quadrant does the point (${F2[0]}, ${F2[1]}) lie?`,
        bn: `a ${sa > 0 ? '>' : '<'} 0 এবং b ${sb > 0 ? '>' : '<'} 0 হলে (${F2[0]}, ${F2[1]}) বিন্দুটি কোন চতুর্ভাগে?`,
        ans, wrong: ['First quadrant', 'Second quadrant', 'Third quadrant', 'Fourth quadrant'].filter((x) => x !== ans),
        steps: [`a ${sa > 0 ? 'ধনাত্মক' : 'ঋণাত্মক'}, b ${sb > 0 ? 'ধনাত্মক' : 'ঋণাত্মক'}`, `x = ${F2[0]} → ${sx > 0 ? 'ধনাত্মক' : 'ঋণাত্মক'}, y = ${F2[1]} → ${sy > 0 ? 'ধনাত্মক' : 'ঋণাত্মক'}`, `(${sx > 0 ? '+' : '−'}, ${sy > 0 ? '+' : '−'}) → ${Q} চতুর্ভাগ`],
        fig: gfig({ extra: [[-6, -5], [6, 5]], pts: [[3, 3, 'I', { acc: false }], [-3, 3, 'II', { acc: false }], [-3, -3, 'III', { acc: false }], [3, -3, 'IV', { acc: false }]], caps: [`(${F2[0]}, ${F2[1]}) → ?`] }),
        trick: 'I (+, +), II (−, +), III (−, −), IV (+, −) — ঘড়ির কাঁটার উল্টো দিকে।',
      });
    },
  },
  {
    id: 'angle', lvl: 2, bn: 'ঢাল থেকে কোণ ও দুই রেখার মধ্যবর্তী কোণ',
    gen() {
      const R3 = Math.sqrt(3);
      // angle with +x axis → [a, b, text of "ax + by"], line ax + by + c = 0
      const LS = { 60: [R3, -1, '√3x − y'], 30: [1, -R3, 'x − √3y'], 45: [1, -1, 'x − y'], 135: [1, 1, 'x + y'], 120: [R3, 1, '√3x + y'], 150: [1, R3, 'x + √3y'], 0: [0, 1, 'y'] };
      const mkL = (ang) => {
        if (ang === 0) { const k = nz(-5, 5); return { a: 0, b: 1, c: -k, s: `y = ${num(k)}` }; }
        const c = ri(-6, 6), [a, b, t] = LS[ang];
        return { a, b, c, s: `${t}${c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${-c}`} = 0` };
      };
      const dir = (ang) => [Math.cos((ang * Math.PI) / 180), Math.sin((ang * Math.PI) / 180)];
      const v = ri(0, 2);
      if (v === 0) {
        const ang = pick([60, 30, 45, 135, 120, 150]), Lq = mkL(ang), X = -Lq.c / Lq.a, d = dir(ang);
        return mk({
          en: `Find the angle which the line ${Lq.s} makes with the positive direction of the x-axis.`,
          bn: `${Lq.s} রেখাটি x-অক্ষের ধনাত্মক দিকের সঙ্গে কত কোণ করে?`,
          ans: ang, unit: '°', wrong: [180 - ang, Math.abs(90 - ang) || 60, ang > 90 ? ang - 90 : ang + 90],
          steps: ['ax + by + c = 0 রেখার ঢাল m = −a/b', `m = ${{ 60: '√3', 30: '1/√3', 45: '1', 135: '−1', 120: '−√3', 150: '−1/√3' }[ang]}`, `tan θ = m → θ = ${ang}°`],
          fig: gfig({ lines: [[Lq.a, Lq.b, Lq.c, Lq.s, { accent: true }]], extra: [[X - 3, 0], [X + 3 * d[0], 3 * d[1]]], angs: [[[X, 0], [X + 2, 0], [X + 2 * d[0], 2 * d[1]], '?']] }),
          trick: 'ঢাল-কোণ জোড়া মুখস্থ: √3 → 60°, 1 → 45°, 1/√3 → 30°; ঋণাত্মক হলে 180° থেকে বিয়োগ (−1 → 135°)।',
        });
      }
      const angleFig = (L1, L2, d1, d2) => {
        const V = meet([L1.a, L1.b, L1.c], [L2.a, L2.b, L2.c]);
        const e = d1[0] * d2[0] + d1[1] * d2[1] < 0 ? [-d2[0], -d2[1]] : d2;
        return gfig({ lines: [[L1.a, L1.b, L1.c, L1.s], [L2.a, L2.b, L2.c, L2.s]], extra: [[V[0] - 3, V[1] - 3], [V[0] + 3, V[1] + 3]], angs: [[V, [V[0] + 2 * d1[0], V[1] + 2 * d1[1]], [V[0] + 2 * e[0], V[1] + 2 * e[1]], '?']] });
      };
      if (v === 1) {
        const [a1, a2] = shuffle([60, 30, 45, 135, 120, 150, 0]), L1 = mkL(a1), L2 = mkL(a2);
        const d = Math.abs(a1 - a2), ans = Math.min(d, 180 - d);
        return mk({
          en: `Find the acute angle between the lines ${L1.s} and ${L2.s}.`, bn: `${L1.s} এবং ${L2.s} রেখা দুটির মধ্যবর্তী সূক্ষ্মকোণ কত?`,
          ans, unit: '°', wrong: [d === ans ? 180 - d : d, a1, a2, 90 - ans || 45].filter((x) => x !== ans && x > 0),
          steps: [`প্রথম রেখা x-অক্ষের সঙ্গে ${a1}°`, `দ্বিতীয় রেখা x-অক্ষের সঙ্গে ${a2}°`, `পার্থক্য = ${d}°${d > 90 ? `, সূক্ষ্মকোণ = 180° − ${d}° = ${ans}°` : ''}`, `= ${ans}°`],
          fig: angleFig(L1, L2, dir(a1), dir(a2)),
          trick: 'প্রতিটি রেখার x-অক্ষের সঙ্গে কোণ বের করে বিয়োগ করো — সূত্রের চেয়ে দ্রুত; 90°-এর বেশি হলে 180° থেকে বাদ।',
        });
      }
      let p, q; do { q = ri(1, 6); p = nz(-6, 6); } while (gcd(Math.abs(p), q) !== 1 || p === q || p === -q);
      const perp = Math.random() < 0.3;
      const [p2, q2] = perp ? [-q, p] : [p - q, p + q];
      const lineOf = (pp, qq) => { const [a, b, c] = norm(pp, -qq, ri(-6, 6)); return { a, b, c, s: L0(a, b, c) }; };
      const m1 = F(p, q), m2 = F(p2, q2), ans = perp ? 90 : 45, LA = lineOf(p, q), LB = lineOf(p2, q2);
      const u = (pp, qq) => { const n = Math.hypot(pp, qq); return [qq / n, pp / n]; };
      return mk({
        en: `Find the acute angle between the lines ${LA.s} and ${LB.s}.`, bn: `${LA.s} এবং ${LB.s} রেখা দুটির মধ্যবর্তী কোণ কত?`,
        ans, unit: '°', wrong: [30, 60, perp ? 45 : 90, 75],
        steps: [`m₁ = ${m1}, m₂ = ${m2}`, perp ? `m₁ × m₂ = ${F(p * p2, q * q2)} = −1` : `tan θ = |(m₁ − m₂)/(1 + m₁m₂)| = |${F(p * q2 - p2 * q, q * q2)} ÷ ${F(q * q2 + p * p2, q * q2)}| = 1`, `θ = ${ans}°`],
        fig: angleFig(LA, LB, u(p, q), u(p2, q2)),
        trick: 'm₁m₂ = −1 হলে সরাসরি 90°; নইলে tan θ = |(m₁ − m₂)/(1 + m₁m₂)| — 1 এলে 45°, √3 এলে 60°।',
      });
    },
  },
  {
    id: 'quad', lvl: 2, bn: 'চতুর্ভুজের ক্ষেত্রফল (স্থানাঙ্ক)',
    gen() {
      const h = ri(-4, 4), k = ri(-4, 4), r = () => ri(1, 6);
      const V = [[h - r(), k - r()], [h + r(), k - r()], [h + r(), k + r()], [h - r(), k + r()]];
      let s = 0; const terms = [];
      for (let i = 0; i < 4; i++) { const [a, b] = V[i], [c, d] = V[(i + 1) % 4]; s += a * d - c * b; terms.push(a * d - c * b); }
      const A = Math.abs(s) / 2;
      const [p1, p2, p3] = V, tri = Math.abs(p1[0] * (p2[1] - p3[1]) + p2[0] * (p3[1] - p1[1]) + p3[0] * (p1[1] - p2[1])) / 2;
      const nm = pick(['ABCD', 'PQRS']);
      return mk({
        en: `Find the area of the quadrilateral ${nm} whose vertices, taken in order, are ${V.map(([a, b]) => P(a, b)).join(', ')}.`,
        bn: `${nm} চতুর্ভুজের শীর্ষবিন্দুগুলো ক্রমানুসারে ${V.map(([a, b]) => P(a, b)).join(', ')}। এর ক্ষেত্রফল কত?`,
        ans: A, unit: ' sq units', wrong: [2 * A, tri, A + 4, A / 2],
        steps: ['ক্ষেত্রফল = ½ |(x₁y₂ − x₂y₁) + (x₂y₃ − x₃y₂) + (x₃y₄ − x₄y₃) + (x₄y₁ − x₁y₄)|', `= ½ |${terms.map((t) => pn(t)).join(' + ')}|`, `= ½ × ${Math.abs(s)}`, `= ${f(A)} বর্গ একক`],
        fig: GF.tri(V, nm.split(''), 'Area = ?'),
        trick: 'আয়ত/ট্রাপিজিয়াম চেনা গেলে সরাসরি; নইলে shoelace — বা কর্ণ দিয়ে দুই ত্রিভুজ।',
      });
    },
  },
  {
    id: 'inter', lvl: 2, bn: 'দুই রেখার ছেদবিন্দু / সমবিন্দু রেখা',
    gen() {
      const x0 = nz(-7, 7), y0 = ri(-7, 7);
      let a1, b1, a2, b2; do { a1 = nz(-5, 5); b1 = nz(-5, 5); a2 = nz(-5, 5); b2 = nz(-5, 5); } while (a1 * b2 === a2 * b1);
      const l1 = L0(...norm(a1, b1, -(a1 * x0 + b1 * y0))), l2 = L0(...norm(a2, b2, -(a2 * x0 + b2 * y0)));
      if (Math.random() < 0.35) {
        const k = nz(-6, 6), b3 = nz(-5, 5), c3 = -(k * x0 + b3 * y0);
        const l3 = expr([[1, 'kx'], [b3, 'y'], [c3, '']]) + ' = 0';
        const ans = num(k);
        return mkS({
          en: `If the lines ${l1}, ${l2} and ${l3} are concurrent, find k.`, bn: `${l1}, ${l2} এবং ${l3} রেখা তিনটি সমবিন্দু হলে k কত?`,
          ans, wrong: W(ans, num(-k), num(k + 1), num(k - 1), num(2 * k), bq(k)),
          steps: [`প্রথম দুই রেখা সমাধান করে ছেদবিন্দু = ${P(x0, y0)}`, 'সমবিন্দু হলে তৃতীয় রেখাও এই বিন্দুগামী', `k × ${pn(x0)} + ${pn(b3)} × ${pn(y0)} + ${pn(c3)} = 0`, `k = ${ans}`],
          fig: gfig({ lines: [[...norm(a1, b1, -(a1 * x0 + b1 * y0)), l1], [...norm(a2, b2, -(a2 * x0 + b2 * y0)), l2], [k, b3, c3, l3, { accent: true, dash: true }]], pts: [[x0, y0, '']], caps: ['k = ?'] }),
          trick: 'প্রথম দুটো রেখার ছেদবিন্দু বের করে তৃতীয়টায় বসাও।',
        });
      }
      const ans = P(x0, y0);
      return mkS({
        en: `Find the point of intersection of the lines ${l1} and ${l2}.`, bn: `${l1} এবং ${l2} রেখা দুটির ছেদবিন্দু কোনটি?`,
        ans, wrong: W(ans, P(y0, x0), P(-x0, y0), P(x0, -y0), P(-x0, -y0), bp(x0, y0)),
        steps: [`${l1}`, `${l2}`, 'অপনয়ন (elimination) বা প্রতিস্থাপন করে সমাধান', `x = ${num(x0)}, y = ${num(y0)} → ${ans}`],
        fig: gfig({ lines: [[...norm(a1, b1, -(a1 * x0 + b1 * y0)), l1], [...norm(a2, b2, -(a2 * x0 + b2 * y0)), l2]], pts: [[x0, y0, '?']] }),
        trick: 'অপশন থেকে বিন্দু বসিয়ে দেখো — যেটা দুটো সমীকরণই মেলায় সেটাই উত্তর।',
      });
    },
  },
  {
    id: 'perpline', lvl: 2, bn: 'নির্দিষ্ট বিন্দুগামী সমান্তরাল / লম্ব রেখা',
    gen() {
      let a, b; do { a = ri(1, 6); b = nz(-6, 6); } while (gcd(Math.abs(a), Math.abs(b)) !== 1 || Math.abs(a) === Math.abs(b));
      const c = ri(-10, 10), x0 = ri(-6, 6), y0 = ri(-6, 6), par = Math.random() < 0.5;
      const PAR = norm(a, b, -(a * x0 + b * y0)), PER = norm(b, -a, -(b * x0 - a * y0));
      const [A, B, Cc] = par ? PAR : PER, ans = L0(A, B, Cc);
      const alts = [par ? PER : PAR, [A, B, -Cc], [A, -B, Cc], [B, A, Cc], [A, B, Cc + 1]].map((t) => L0(...norm(...t)));
      return mkS({
        en: `Find the equation of the line passing through ${P(x0, y0)} and ${par ? 'parallel' : 'perpendicular'} to ${L0(a, b, c)}.`,
        bn: `${P(x0, y0)} বিন্দুগামী এবং ${L0(a, b, c)} রেখার ${par ? 'সমান্তরাল' : 'লম্ব'} সরলরেখার সমীকরণ কী?`,
        ans, wrong: W(ans, alts),
        steps: [par ? `সমান্তরাল রেখা: ${expr([[a, 'x'], [b, 'y']])} + k = 0 (x, y-এর সহগ একই)` : `লম্ব রেখা: ${expr([[b, 'x'], [-a, 'y']])} + k = 0 (সহগ অদলবদল, একটির চিহ্ন বদল)`, `${P(x0, y0)} বসিয়ে: k = ${num(par ? -(a * x0 + b * y0) : -(b * x0 - a * y0))}`, `সমীকরণ: ${ans}`],
        fig: gfig({ lines: [[a, b, c, L0(a, b, c)], [A, B, Cc, '?', { accent: true, dash: true }]], pts: [[x0, y0, lb('P', x0, y0), { acc: false }]] }),
        trick: 'ax + by + c = 0-এর সমান্তরাল: ax + by + k = 0; লম্ব: bx − ay + k = 0। শুধু k বের করো।',
      });
    },
  },
  {
    id: 'para', lvl: 2, bn: 'সামান্তরিকের চতুর্থ শীর্ষ',
    gen() {
      let x1, y1, x2, y2, x3, y3;
      do { [x1, y1, x2, y2, x3, y3] = [0, 0, 0, 0, 0, 0].map(() => ri(-8, 8)); } while ((x2 - x1) * (y3 - y1) === (x3 - x1) * (y2 - y1));
      const D = [x1 + x3 - x2, y1 + y3 - y2], ans = P(...D);
      const nm = pick([['ABCD', 'A', 'B', 'C', 'D'], ['PQRS', 'P', 'Q', 'R', 'S']]);
      return mkS({
        en: `Three consecutive vertices of a parallelogram ${nm[0]} are ${nm[1]}${P(x1, y1)}, ${nm[2]}${P(x2, y2)} and ${nm[3]}${P(x3, y3)}. Find the fourth vertex ${nm[4]}.`,
        bn: `${nm[0]} সামান্তরিকের পরপর তিনটি শীর্ষ ${nm[1]}${P(x1, y1)}, ${nm[2]}${P(x2, y2)} ও ${nm[3]}${P(x3, y3)}। চতুর্থ শীর্ষ ${nm[4]} কত?`,
        ans, wrong: W(ans, P(x1 + x2 - x3, y1 + y2 - y3), P(x2 + x3 - x1, y2 + y3 - y1), P((x1 + x3) / 2 === Math.round((x1 + x3) / 2) ? (x1 + x3) / 2 : x1 + x3, (y1 + y3) / 2 === Math.round((y1 + y3) / 2) ? (y1 + y3) / 2 : y1 + y3), bp(...D)),
        steps: ['সামান্তরিকের কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে: AC-এর মধ্যবিন্দু = BD-এর মধ্যবিন্দু', `তাই ${nm[4]} = ${nm[1]} + ${nm[3]} − ${nm[2]}`, `x = ${pn(x1)} + ${pn(x3)} − ${pn(x2)} = ${num(D[0])}, y = ${pn(y1)} + ${pn(y3)} − ${pn(y2)} = ${num(D[1])}`, `${nm[4]} = ${ans}`],
        fig: gfig({ pts: [[x1, y1, lb(nm[1], x1, y1)], [x2, y2, lb(nm[2], x2, y2)], [x3, y3, lb(nm[3], x3, y3)], [D[0], D[1], `${nm[4]}(?)`]], segs: [[[x1, y1], [x2, y2]], [[x2, y2], [x3, y3]], [[x3, y3], D, { dash: true, w: 1.6 }], [D, [x1, y1], { dash: true, w: 1.6 }]] }),
        trick: 'বিপরীত শীর্ষের যোগফল সমান: A + C = B + D।',
      });
    },
  },
  {
    id: 'equi', lvl: 2, bn: 'অক্ষের উপর সমদূরবর্তী বিন্দু',
    gen() {
      const G2 = {};
      for (let u = -8; u <= 8; u++) for (let v = 1; v <= 8; v++) { const n = u * u + v * v; (G2[n] = G2[n] || []).push([u, v]); }
      const groups = Object.values(G2).filter((g) => new Set(g.map((p) => p[0])).size >= 2);
      const g = pick(groups);
      let A, B; do { [A, B] = shuffle(g).slice(0, 2); } while (A[0] === B[0]);
      const t = nz(-6, 6), onX = Math.random() < 0.5, sv = pick([1, -1]), sw = pick([1, -1]);
      const pa = onX ? [t + A[0], sv * A[1]] : [sv * A[1], t + A[0]], pb = onX ? [t + B[0], sw * B[1]] : [sw * B[1], t + B[0]];
      const ans = onX ? P(t, 0) : P(0, t), R2 = A[0] * A[0] + A[1] * A[1];
      const mid = onX ? (pa[0] + pb[0]) / 2 : (pa[1] + pb[1]) / 2;
      return mkS({
        en: `Find the point on the ${onX ? 'x' : 'y'}-axis which is equidistant from ${P(...pa)} and ${P(...pb)}.`,
        bn: `${onX ? 'x' : 'y'}-অক্ষের উপর কোন বিন্দু ${P(...pa)} ও ${P(...pb)} থেকে সমদূরবর্তী?`,
        ans, wrong: W(ans, onX ? [P(0, t), P(-t, 0), Number.isInteger(mid) ? P(mid, 0) : null, P(t + 1, 0)] : [P(t, 0), P(0, -t), Number.isInteger(mid) ? P(0, mid) : null, P(0, t + 1)], onX ? bq(t).map((z) => `(${z}, 0)`) : bq(t).map((z) => `(0, ${z})`)),
        steps: [`বিন্দু ${onX ? '(x, 0)' : '(0, y)'} ধরি`, onX ? `(x − ${pn(pa[0])})² + ${pn(pa[1])}² = (x − ${pn(pb[0])})² + ${pn(pb[1])}²` : `${pn(pa[0])}² + (y − ${pn(pa[1])})² = ${pn(pb[0])}² + (y − ${pn(pb[1])})²`, `${onX ? 'x' : 'y'}² কেটে যায়; সমাধান করে ${onX ? 'x' : 'y'} = ${num(t)}`, `বিন্দু = ${ans} (দুটো থেকেই দূরত্ব √${R2})`],
        fig: (() => { const Q = onX ? [t, 0] : [0, t]; return gfig({ pts: [[...pa, lb('A', ...pa)], [...pb, lb('B', ...pb)], [...Q, '?']], segs: [[pa, Q, { dash: true, w: 1.6 }], [pb, Q, { dash: true, w: 1.6 }]] }); })(),
        trick: 'অপশন বসাও: অক্ষের যে বিন্দু থেকে দুই দূরত্বের বর্গ সমান হয় — 20 সেকেন্ডে।',
      });
    },
  },
  {
    id: 'trilines', lvl: 3, bn: 'রেখা দিয়ে ঘেরা অংশের ক্ষেত্রফল (ত্রিভুজ / আয়ত)',
    gen() {
      if (Math.random() < 0.2) {
        let a1, a2, b1, b2; do { a1 = ri(-7, 5); a2 = a1 + ri(2, 9); b1 = ri(-7, 5); b2 = b1 + ri(2, 9); } while (a1 === 0 && b1 === 0);
        const W2 = a2 - a1, H2 = b2 - b1, A = W2 * H2, ax = Math.random() < 0.35;
        const [x1, y1] = ax ? [0, 0] : [a1, b1], [w, hh] = ax ? [Math.abs(a2), Math.abs(b2)] : [W2, H2];
        if (ax && (a2 === 0 || b2 === 0)) return this.gen();
        const ls = ax ? `x = 0, y = 0, x = ${num(a2)} and y = ${num(b2)}` : `x = ${num(a1)}, x = ${num(a2)}, y = ${num(b1)} and y = ${num(b2)}`;
        return mk({
          en: `Find the area of the region enclosed by the graphs of ${ls}.`, bn: `${ls.replace(' and ', ' ও ')} রেখাগুলো দিয়ে ঘেরা অংশের ক্ষেত্রফল কত?`,
          ans: w * hh, unit: ' sq units', wrong: [2 * (w + hh), (w * hh) / 2, (w + 1) * (hh + 1)],
          steps: ['x = ধ্রুবক ও y = ধ্রুবক রেখা মিলে একটা আয়তক্ষেত্র', `দৈর্ঘ্য = |${num(ax ? a2 : a2)} − ${pn(x1)}| = ${w}`, `প্রস্থ = |${num(b2)} − ${pn(y1)}| = ${hh}`, `ক্ষেত্রফল = ${w} × ${hh} = ${w * hh} বর্গ একক`],
          fig: gfig({ lines: [[1, 0, -x1, `x = ${num(x1)}`], [1, 0, -a2, `x = ${num(a2)}`], [0, 1, -y1, ''], [0, 1, -b2, '']], polys: [[[[x1, y1], [a2, y1], [a2, b2], [x1, b2]]]], caps: ['Area = ?'] }),
          trick: 'x-মানের পার্থক্য × y-মানের পার্থক্য — পরিসীমা (2(l + b)) বা ½ গুণের ফাঁদে পোড়ো না।',
        });
      }
      if (Math.random() < 0.3) {
        const k = nz(-12, 12), A = k * k;
        const form = pick(['xy', 'xyc']);
        if (form === 'xy') return mk({
          en: `Find the area of the triangle formed by the lines y = x, y = −x and y = ${num(k)}.`, bn: `y = x, y = −x ও y = ${num(k)} রেখা তিনটি দিয়ে গঠিত ত্রিভুজের ক্ষেত্রফল কত?`,
          ans: A, unit: ' sq units', wrong: [A / 2, 2 * A, Math.abs(k), 4 * A],
          steps: [`শীর্ষ: (0, 0), y = x ও y = ${num(k)} → ${P(k, k)}, y = −x ও y = ${num(k)} → ${P(-k, k)}`, `ভূমি = ${2 * Math.abs(k)}, উচ্চতা = ${Math.abs(k)}`, `ক্ষেত্রফল = ½ × ${2 * Math.abs(k)} × ${Math.abs(k)}`, `= ${A} বর্গ একক`],
          fig: gfig({ lines: [[1, -1, 0, 'y = x'], [1, 1, 0, 'y = −x'], [0, 1, -k, `y = ${num(k)}`]], polys: [[[[0, 0], [k, k], [-k, k]]]], caps: ['Area = ?'] }),
          trick: 'y = x, y = −x আর y = k দিয়ে ত্রিভুজের ক্ষেত্রফল সবসময় k²।',
        });
        let a, b, c; do { a = nz(-6, 6); b = nz(-6, 6); c = ri(-12, 12); } while (c === a + b || c === a - b);
        const sg = pick([1, -1]), d = Math.abs(sg > 0 ? c - a - b : a - b - c), A2 = (d * d) / 2;
        const l3 = sg > 0 ? `x + y = ${num(c)}` : `x − y = ${num(c)}`;
        const v2 = sg > 0 ? P(a, c - a) : P(a, a - c), v3 = sg > 0 ? P(c - b, b) : P(b + c, b);
        return mk({
          en: `Find the area of the triangle formed by the lines x = ${num(a)}, y = ${num(b)} and ${l3}.`, bn: `x = ${num(a)}, y = ${num(b)} ও ${l3} রেখা তিনটি দিয়ে গঠিত ত্রিভুজের ক্ষেত্রফল কত?`,
          ans: A2, unit: ' sq units', wrong: [d * d, d, A2 + d, A2 / 2],
          steps: [`শীর্ষ: ${P(a, b)}, ${v2}, ${v3}`, `x = ${num(a)} ও y = ${num(b)} লম্ব, তাই সমকোণী ত্রিভুজ; দুই বাহু = ${d} ও ${d}`, `ক্ষেত্রফল = ½ × ${d} × ${d}`, `= ${f(A2)} বর্গ একক`],
          fig: (() => { const V2 = sg > 0 ? [a, c - a] : [a, a - c], V3 = sg > 0 ? [c - b, b] : [b + c, b]; return gfig({ lines: [[1, 0, -a, `x = ${num(a)}`], [0, 1, -b, `y = ${num(b)}`], [1, sg, -c, l3]], polys: [[[[a, b], V2, V3]]], caps: ['Area = ?'] }); })(),
          trick: 'x = a, y = b আর x ± y = c দিয়ে সমদ্বিবাহু সমকোণী ত্রিভুজ হয় — বাহু |c − a ∓ b|।',
        });
      }
      let V;
      do { V = [0, 1, 2].map(() => [ri(-6, 6), ri(-6, 6)]); } while (Math.abs(V[0][0] * (V[1][1] - V[2][1]) + V[1][0] * (V[2][1] - V[0][1]) + V[2][0] * (V[0][1] - V[1][1])) < 4 || V.some(([a, b], i) => V.some(([c, d], j) => i !== j && a === c && b === d)));
      const D = V[0][0] * (V[1][1] - V[2][1]) + V[1][0] * (V[2][1] - V[0][1]) + V[2][0] * (V[0][1] - V[1][1]), A = Math.abs(D) / 2;
      const ln = (p, q) => L0(...norm(q[1] - p[1], -(q[0] - p[0]), -((q[1] - p[1]) * p[0] - (q[0] - p[0]) * p[1])));
      const Ls = shuffle([[ln(V[0], V[1]), 2], [ln(V[1], V[2]), 0], [ln(V[2], V[0]), 1]]);
      return mk({
        en: `Find the area of the triangle formed by the lines ${Ls[0][0]}, ${Ls[1][0]} and ${Ls[2][0]}.`,
        bn: `${Ls[0][0]}, ${Ls[1][0]} ও ${Ls[2][0]} রেখা তিনটি দিয়ে গঠিত ত্রিভুজের ক্ষেত্রফল কত?`,
        ans: A, unit: ' sq units', wrong: [2 * A, A / 2, A + 3, A + 1.5],
        steps: ['দুটো করে রেখা সমাধান করে তিন শীর্ষ বের করো', `শীর্ষ: ${V.map(([a, b]) => P(a, b)).join(', ')}`, `Δ = ½ |${num(V[0][0])}(${num(V[1][1] - V[2][1])}) + ${pn(V[1][0])}(${num(V[2][1] - V[0][1])}) + ${pn(V[2][0])}(${num(V[0][1] - V[1][1])})|`, `= ½ × ${Math.abs(D)} = ${f(A)} বর্গ একক`],
        fig: gfig({ polys: [[V]], lines: [[V[0], V[1]], [V[1], V[2]], [V[2], V[0]]].map(([p, q]) => [...norm(q[1] - p[1], -(q[0] - p[0]), -((q[1] - p[1]) * p[0] - (q[0] - p[0]) * p[1])), '']), caps: ['Area = ?'] }),
        trick: 'আগে শীর্ষ, তারপর ক্ষেত্রফলের সূত্র; অপশনে শীর্ষ বসিয়ে রেখা মেলালে সময় বাঁচে।',
      });
    },
  },
  {
    id: 'perpbis', lvl: 3, bn: 'লম্বসমদ্বিখণ্ডক / সমদূরবর্তী বিন্দুর সঞ্চারপথ (locus)',
    gen() {
      let x1, y1, x2, y2; do { x1 = ri(-8, 8); y1 = ri(-8, 8); x2 = x1 + 2 * nz(-4, 4); y2 = y1 + 2 * nz(-4, 4); } while (Math.abs(x2) > 10 || Math.abs(y2) > 10);
      const dx = x2 - x1, dy = y2 - y1, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const [A, B, Cc] = norm(dx, dy, -(dx * mx + dy * my)), ans = L0(A, B, Cc);
      const alts = [[dy, -dx, -(dy * mx - dx * my)], [A, B, -Cc], [A, -B, Cc], [B, A, Cc], [A, B, Cc + 2], [A, B, Cc - 3], [B, -A, Cc + 1]].map((t) => L0(...norm(...t)));
      const loc = Math.random() < 0.5;
      return mkS({
        en: loc ? `Find the locus of a point which is equidistant from the points ${P(x1, y1)} and ${P(x2, y2)}.` : `Find the equation of the perpendicular bisector of the line segment joining ${P(x1, y1)} and ${P(x2, y2)}.`,
        bn: loc ? `${P(x1, y1)} ও ${P(x2, y2)} বিন্দু থেকে সমদূরবর্তী বিন্দুর সঞ্চারপথ (locus) কী?` : `${P(x1, y1)} ও ${P(x2, y2)} সংযোগকারী রেখাংশের লম্বসমদ্বিখণ্ডকের সমীকরণ কী?`,
        ans, wrong: W(ans, alts),
        steps: [loc ? 'সমদূরবর্তী বিন্দুর সঞ্চারপথ = রেখাংশের লম্বসমদ্বিখণ্ডক' : 'লম্বসমদ্বিখণ্ডক মধ্যবিন্দুগামী এবং রেখাংশের লম্ব', `মধ্যবিন্দু = ${P(mx, my)}, AB-এর ঢাল = ${F(dy, dx)} → লম্বের ঢাল = ${F(-dx, dy)}`, `${num(dy)}(y − ${pn(my)}) = ${num(-dx)}(x − ${pn(mx)})`, `সাজিয়ে: ${ans}`],
        fig: gfig({ pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [mx, my, '']], segs: [[[x1, y1], [x2, y2]]], lines: [[A, B, Cc, '?', { accent: true, dash: true }]] }),
        trick: 'সরাসরি: (x − x₁)² + (y − y₁)² = (x − x₂)² + (y − y₂)² লিখলে x², y² কেটে এই রেখাই আসে।',
      });
    },
  },
  {
    id: 'reflect2', lvl: 3, bn: 'রেখায় বিন্দুর প্রতিবিম্ব ও লম্বের পাদবিন্দু',
    gen() {
      const [a, b] = pick([[1, 1], [1, -1], [1, 2], [2, 1], [1, -2], [2, -1], [1, 3], [3, 1], [3, 4], [4, 3], [3, -4]]);
      const x0 = ri(-6, 6), y0 = ri(-6, 6), n2 = a * a + b * b;
      let s; do { s = nz(-3, 3); } while ((s * n2) % 2 !== 0);
      const Q = [x0 - s * a, y0 - s * b], M2 = [2 * x0 - s * a, 2 * y0 - s * b];
      const c = -(a * M2[0] + b * M2[1]) / 2;
      const foot = s % 2 === 0 && Math.random() < 0.4;
      const Mp = [M2[0] / 2, M2[1] / 2];
      const ans = foot ? P(...Mp) : P(...Q);
      const line = L0(a, b, c), val = a * x0 + b * y0 + c;
      return mkS({
        en: foot ? `Find the foot of the perpendicular drawn from ${P(x0, y0)} to the line ${line}.` : `Find the image (reflection) of the point ${P(x0, y0)} in the line ${line}.`,
        bn: foot ? `${P(x0, y0)} বিন্দু থেকে ${line} রেখার উপর অঙ্কিত লম্বের পাদবিন্দু কোনটি?` : `${line} রেখায় ${P(x0, y0)} বিন্দুর প্রতিবিম্ব কোনটি?`,
        ans, wrong: W(ans, foot ? [P(...Q), P(x0 + (s * a) / 2, y0 + (s * b) / 2)] : [Number.isInteger(Mp[0]) && Number.isInteger(Mp[1]) ? P(...Mp) : null, P(x0 + s * a, y0 + s * b), P(y0, x0), P(-x0, -y0)], bp(...(foot ? Mp : Q))),
        steps: [`a x₀ + b y₀ + c = ${num(a)} × ${pn(x0)} + ${pn(b)} × ${pn(y0)} + ${pn(c)} = ${num(val)}, a² + b² = ${n2}`, foot ? `পাদবিন্দু: (x − x₀)/a = (y − y₀)/b = −(a x₀ + b y₀ + c)/(a² + b²) = ${F(-val, n2)}` : `প্রতিবিম্ব: (x − x₀)/a = (y − y₀)/b = −2(a x₀ + b y₀ + c)/(a² + b²) = ${F(-2 * val, n2)}`, foot ? `x = ${pn(x0)} + ${pn(a)} × ${F(-val, n2)}, y = ${pn(y0)} + ${pn(b)} × ${F(-val, n2)}` : `x = ${pn(x0)} + ${pn(a)} × ${F(-2 * val, n2)}, y = ${pn(y0)} + ${pn(b)} × ${F(-2 * val, n2)}`, `= ${ans}`],
        fig: gfig({ pts: [[x0, y0, lb('P', x0, y0), { acc: false }], [...(foot ? Mp : Q), foot ? 'M(?)' : 'P′(?)']], lines: [[a, b, c, line]], segs: [[[x0, y0], foot ? Mp : Q, { dash: true, w: 1.6 }]], extra: [Q] }),
        trick: 'প্রতিবিম্বের জন্য −2(…)/(a² + b²), পাদবিন্দুর জন্য −(…)/(a² + b²) — 2 গুণটাই পার্থক্য।',
      });
    },
  },
  {
    id: 'twoaxis', lvl: 2, bn: 'দুটি রেখা ও একটি অক্ষ দিয়ে গঠিত ত্রিভুজ',
    gen() {
      let p1, p2, x0, y0;
      do { p1 = ri(-8, 8); p2 = ri(-8, 8); x0 = ri(-6, 6); y0 = nz(-7, 7); } while (p1 === p2 || x0 === p1 || x0 === p2 || Math.abs(p1 - p2) < 2);
      const onX = Math.random() < 0.65;
      // line through (p,0) and (x0,y0) [x-axis case]; for y-axis case swap x and y
      const eqOf = (p) => {
        const [A, B, C] = onX ? norm(y0, -(x0 - p), -y0 * p) : norm(-(x0 - p), y0, -y0 * p);
        return `${expr([[A, 'x'], [B, 'y']])} = ${num(-C)}`;
      };
      const l1 = eqOf(p1), l2 = eqOf(p2), base = Math.abs(p1 - p2), ht = Math.abs(y0), A = (base * ht) / 2;
      const ax = onX ? 'x' : 'y', V = onX ? P(x0, y0) : P(y0, x0);
      return mk({
        en: `Find the area of the triangle formed by the lines ${l1}, ${l2} and the ${ax}-axis.`,
        bn: `${l1}, ${l2} রেখা দুটি এবং ${ax}-অক্ষ দিয়ে গঠিত ত্রিভুজের ক্ষেত্রফল কত?`,
        ans: A, unit: ' sq units', wrong: [2 * A, A / 2, (Math.abs(p1 * p2) || base + 2) / 2, (base + ht) / 2 === A ? A + 1 : (base + ht) / 2],
        steps: [`${ax}-অক্ষে ছেদ (${onX ? 'y' : 'x'} = 0): প্রথম রেখা ${ax} = ${num(p1)}, দ্বিতীয় রেখা ${ax} = ${num(p2)}`, `ভূমি = |${num(p1)} − ${pn(p2)}| = ${base}`, `দুই রেখা সমাধান করে ছেদবিন্দু ${V} → উচ্চতা = |${num(y0)}| = ${ht}`, `ক্ষেত্রফল = ½ × ${base} × ${ht}`, `= ${f(A)} বর্গ একক`],
        fig: (() => { const ln = (p) => (onX ? norm(y0, -(x0 - p), -y0 * p) : norm(-(x0 - p), y0, -y0 * p)); const V = onX ? [[p1, 0], [p2, 0], [x0, y0]] : [[0, p1], [0, p2], [y0, x0]]; return gfig({ lines: [[...ln(p1), l1], [...ln(p2), l2]], polys: [[V]], caps: ['Area = ?'] }); })(),
        trick: 'ভূমি অক্ষের উপর (দুই ছেদাংশের পার্থক্য), উচ্চতা = ছেদবিন্দুর অন্য স্থানাঙ্কের পরম মান।',
      });
    },
  },
  {
    id: 'onaxis', lvl: 1, bn: 'রেখা অক্ষকে কোথায় ছেদ করে / বিন্দু রেখার উপর',
    gen() {
      let a, b, p, q; do { a = nz(-7, 7); b = nz(-7, 7); p = nz(-6, 6); q = ri(-6, 6); } while (Math.abs(a) === Math.abs(b) || gcd(Math.abs(a), Math.abs(b)) !== 1);
      if (a < 0) { a = -a; b = -b; }
      if (Math.random() < 0.55) {
        // line through (p,0) or (0,p): choose c = a*p (x-axis) or b*p (y-axis)
        const onX = Math.random() < 0.5, c = onX ? a * p : b * p, eq = `${expr([[a, 'x'], [b, 'y']])} = ${num(c)}`;
        const other = onX ? F(c, b) : F(c, a);
        const ans = onX ? P(p, 0) : P(0, p);
        return mkS({
          en: `At which point does the line ${eq} cut the ${onX ? 'x' : 'y'}-axis?`,
          bn: `${eq} রেখাটি ${onX ? 'x' : 'y'}-অক্ষকে কোন বিন্দুতে ছেদ করে?`,
          ans, wrong: W(ans, onX ? P(0, p) : P(p, 0), onX ? `(0, ${other})` : `(${other}, 0)`, onX ? P(-p, 0) : P(0, -p), onX ? `(${other}, 0)` : `(0, ${other})`, onX ? P(p + 1, 0) : P(0, p + 1)),
          steps: [`${onX ? 'x' : 'y'}-অক্ষের উপর ${onX ? 'y' : 'x'} = 0`, `${onX ? expr([[a, 'x']]) : expr([[b, 'y']])} = ${num(c)}`, `${onX ? 'x' : 'y'} = ${num(c)} ÷ ${pn(onX ? a : b)} = ${num(p)}`, `বিন্দু = ${ans}`],
          fig: gfig({ lines: [[a, b, -c, eq, { accent: true }]], pts: [[onX ? p : 0, onX ? 0 : p, '?']], extra: [[c / a, 0], [0, c / b]] }),
          trick: 'y = 0 (x-অক্ষ) বা x = 0 (y-অক্ষ) বসাও — এক ভাগেই উত্তর; অপশনে ভুল অক্ষের বিন্দু বাদ।',
        });
      }
      const c = a * p + b * q, eq = `${expr([[a, 'x'], [b, 'y']])} = ${num(c)}`, ans = num(p);
      return mkS({
        en: `If the point (k, ${num(q)}) lies on the line ${eq}, find the value of k.`,
        bn: `(k, ${num(q)}) বিন্দুটি ${eq} রেখার উপর থাকলে k-এর মান কত?`,
        ans, wrong: W(ans, num(-p), num(p + 1), num(p - 1), F(c + b * q, a), num(q), bq(p)),
        steps: [`x = k, y = ${num(q)} বসাও`, `${expr([[a, 'k']])} + ${pn(b)} × ${pn(q)} = ${num(c)}`, `${expr([[a, 'k']])} = ${num(c)} − ${pn(b * q)} = ${num(c - b * q)}`, `k = ${ans}`],
        fig: gfig({ lines: [[a, b, -c, eq, { accent: true }]], pts: [[p, q, `(k, ${num(q)})`, { acc: true }]], caps: ['k = ?'] }),
        trick: 'বিন্দু রেখার উপর থাকা মানে স্থানাঙ্ক বসালে সমীকরণ মিলবে।',
      });
    },
  },
  {
    id: 'linediv', lvl: 3, bn: 'একটি রেখা রেখাংশকে কী অনুপাতে ভাগ করে',
    gen() {
      let m, n; do { m = ri(1, 5); n = ri(1, 5); } while (m === n || gcd(m, n) !== 1);
      let u, v, a, b; do { u = nz(-3, 3); v = nz(-3, 3); a = nz(-5, 5); b = nz(-5, 5); } while (a * u + b * v === 0 || gcd(Math.abs(a), Math.abs(b)) !== 1);
      const x1 = ri(-6, 6), y1 = ri(-6, 6), t = m + n;
      const [x2, y2] = [x1 + t * u, y1 + t * v], [px, py] = [x1 + m * u, y1 + m * v];
      [a, b] = norm(a, b, 0);
      const c = -(a * px + b * py);
      const LA = a * x1 + b * y1 + c, LB = a * x2 + b * y2 + c;
      const ans = `${m} : ${n}`, line = L0(a, b, c);
      return mkS({
        en: `In what ratio does the line ${line} divide the line segment joining ${P(x1, y1)} and ${P(x2, y2)}?`,
        bn: `${line} রেখাটি ${P(x1, y1)} ও ${P(x2, y2)} সংযোগকারী রেখাংশকে কী অনুপাতে ভাগ করে?`,
        ans, wrong: [`${n} : ${m}`, `${m} : ${t}`, `${t} : ${n}`, `${Math.abs(LA)} : ${Math.abs(LB) + 1}`],
        steps: ['অনুপাত = −(a x₁ + b y₁ + c) : (a x₂ + b y₂ + c)', `A বসিয়ে: ${num(LA)}`, `B বসিয়ে: ${num(LB)}`, `চিহ্ন উল্টো, তাই অন্তর্বিভাগ: অনুপাত = ${Math.abs(LA)} : ${Math.abs(LB)} = ${ans}`],
        fig: (() => { const Pp = [px, py]; return gfig({ pts: [[x1, y1, lb('A', x1, y1)], [x2, y2, lb('B', x2, y2)], [px, py, '']], segs: [[[x1, y1], [x2, y2]]], lines: [[a, b, c, line, { accent: true }]], extra: [Pp], caps: ['AP : PB = ?'] }); })(),
        trick: 'L(A) ও L(B) বসাও: অনুপাত = |L(A)| : |L(B)| — বিন্দু বের করতে হয় না।',
      });
    },
  },
];

// figure helpers: grid with origin at (170, 110), 20px per unit
const G = (body, label) => `<svg viewBox="0 0 340 220" role="img" aria-label="${label}"><g stroke="currentColor" stroke-width="1.5"><path d="M10 110H330M170 10V210"/></g><g fill="currentColor" font-size="13"><text x="318" y="126">x</text><text x="178" y="20">y</text><text x="174" y="126">O</text></g>${body}</svg>`;
const X = (x) => 170 + 20 * x, Y = (y) => 110 - 20 * y;
const dot = (x, y, t, dx = 6, dy = -6) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="var(--c)"/><text x="${X(x) + dx}" y="${Y(y) + dy}" fill="currentColor" font-size="13">${t}</text>`;
const FIG_DIST = G(
  `<path d="M${X(-5)} ${Y(-2)}L${X(3)} ${Y(4)}" stroke="var(--c)" stroke-width="2.5"/><path d="M${X(-5)} ${Y(-2)}H${X(3)}V${Y(4)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>${dot(-5, -2, 'A(−5, −2)', -20, 18)}${dot(3, 4, 'B(3, 4)', 8, 4)}<g fill="currentColor" font-size="13"><text x="${X(-1.4)}" y="${Y(-2) + 16}">8</text><text x="${X(3) + 6}" y="${Y(1)}">6</text><text x="${X(-3.4)}" y="${Y(1.6)}" fill="var(--c)">10</text></g>`,
  'A(−5, −2) থেকে B(3, 4): অনুভূমিক পার্থক্য 8, উল্লম্ব পার্থক্য 6, দূরত্ব 10',
);
const FIG_TRI = G(
  `<path d="M${X(-6)} ${Y(-3)}L${X(5)} ${Y(-2)}L${X(-1)} ${Y(4)}Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M${X(-1)} ${Y(4)}L${X(-0.5)} ${Y(-2.5)}" stroke="var(--c)" stroke-width="2" stroke-dasharray="5 4"/>${dot(-6, -3, 'A', -14, 16)}${dot(5, -2, 'B', 6, 16)}${dot(-1, 4, 'C', 8, -4)}${dot(-2 / 3, -1 / 3, 'G', 8, 4)}`,
  'ত্রিভুজ ABC এবং মধ্যমার উপর ভরকেন্দ্র G',
);
const FIG_LINE = G(
  `<path d="M${X(-4.5)} ${Y(-2)}L${X(5.5)} ${Y(14 / 3)}" stroke="var(--c)" stroke-width="2.5"/>${dot(-1.5, 0, 'x-ছেদাংশ', -70, 20)}${dot(0, 1, 'y-ছেদাংশ', 8, 4)}<text x="${X(1.2)}" y="${Y(4.6)}" fill="currentColor" font-size="13">y = mx + c</text>`,
  'একটি সরলরেখা যা x-অক্ষকে x-ছেদাংশে ও y-অক্ষকে y-ছেদাংশে ছেদ করে',
);
const FIG_REF = G(
  `<path d="M${X(-4.5)} ${Y(-4.5)}L${X(4.5)} ${Y(4.5)}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>${dot(3, 2, 'P(3, 2)', 6, -6)}${dot(3, -2, '(3, −2)', 6, 16)}${dot(-3, 2, '(−3, 2)', -50, -6)}${dot(2, 3, '(2, 3)', -44, -6)}<text x="${X(3.6)}" y="${Y(4.6)}" fill="currentColor" font-size="13">y = x</text>`,
  'P(3, 2)-এর প্রতিবিম্ব: x-অক্ষে (3, −2), y-অক্ষে (−3, 2), y = x রেখায় (2, 3)',
);

const lessons = [
  {
    t: 'বিন্দু, চতুর্ভাগ ও প্রতিবিম্ব', lvl: 1, drill: ['reflect', 'axisd'],
    points: [
      'প্রতিটি বিন্দু (x, y): x = y-অক্ষ থেকে দূরত্ব (ভুজ), y = x-অক্ষ থেকে দূরত্ব (কোটি)।',
      'চতুর্ভাগ: I (+, +), II (−, +), III (−, −), IV (+, −)। x-অক্ষের উপর বিন্দুর y = 0, y-অক্ষের উপর x = 0।',
      'x-অক্ষে প্রতিবিম্ব (x, −y); y-অক্ষে (−x, y); মূলবিন্দুতে (−x, −y)।',
      'y = x রেখায় (y, x); y = −x রেখায় (−y, −x)।',
      'x = a রেখায় (2a − x, y); y = b রেখায় (x, 2b − y)।',
    ],
    fig: FIG_REF,
    formula: ['Reflection in x-axis: (x, y) → (x, −y)', 'Reflection in y = x: (x, y) → (y, x)', 'Reflection in x = a: (x, y) → (2a − x, y)'],
    exs: [
      { q: '(−4, 7) বিন্দুর y = x রেখায় প্রতিবিম্ব এবং x = 2 রেখায় প্রতিবিম্ব কী?', steps: ['y = x: অদলবদল → (7, −4)', 'x = 2: x′ = 2 × 2 − (−4) = 8, y একই', '→ (8, 7)'] },
      { q: 'a < 0, b > 0 হলে (b, a) কোন চতুর্ভাগে?', steps: ['x = b > 0, y = a < 0', '(+, −)', '→ IV চতুর্ভাগ'] },
    ],
  },
  {
    t: 'দূরত্ব ও মধ্যবিন্দু', lvl: 1, drill: ['dist', 'mid', 'equi'],
    points: [
      'দুই বিন্দুর দূরত্ব পিথাগোরাস থেকেই আসে: অনুভূমিক ও উল্লম্ব পার্থক্য দুই বাহু।',
      'মূলবিন্দু থেকে (x, y)-এর দূরত্ব √(x² + y²)।',
      'মধ্যবিন্দু = দুই x-এর গড়, দুই y-এর গড়।',
      'অক্ষের উপর সমদূরবর্তী বিন্দু: (x, 0) বা (0, y) ধরে দূরত্বের বর্গ সমান করো।',
    ],
    fig: FIG_DIST,
    formula: ['d = √[(x₂ − x₁)² + (y₂ − y₁)²]', 'Distance from origin = √(x² + y²)', 'Midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2)'],
    exs: [
      { q: '(−5, −2) ও (3, 4)-এর দূরত্ব কত?', steps: ['পার্থক্য: 3 − (−5) = 8, 4 − (−2) = 6', '√(64 + 36) = √100', '= 10 একক'] },
      { q: 'x-অক্ষের কোন বিন্দু (2, 3) ও (6, 1) থেকে সমদূরবর্তী?', steps: ['(x − 2)² + 9 = (x − 6)² + 1', '−4x + 13 = −12x + 37', '8x = 24 → x = 3 → (3, 0)'] },
    ],
  },
  {
    t: 'বিভাজন সূত্র, ভরকেন্দ্র ও সামান্তরিক', lvl: 2, drill: ['section', 'centroid', 'para', 'linediv'],
    points: [
      'P বিন্দু AB-কে m : n অনুপাতে অন্তর্বিভক্ত করলে: P = ((m x₂ + n x₁)/(m + n), (m y₂ + n y₁)/(m + n))।',
      'বহির্বিভক্ত করলে: ((m x₂ − n x₁)/(m − n), (m y₂ − n y₁)/(m − n))।',
      'x-অক্ষ রেখাংশকে (−y₁) : y₂ অনুপাতে ভাগ করে; y-অক্ষ (−x₁) : x₂ অনুপাতে।',
      'ভরকেন্দ্র G = তিন শীর্ষের x-এর গড়, y-এর গড়।',
      'সামান্তরিক ABCD-তে কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে: A + C = B + D।',
    ],
    fig: FIG_TRI,
    formula: ['P = ((m x₂ + n x₁)/(m + n), (m y₂ + n y₁)/(m + n))', 'G = ((x₁ + x₂ + x₃)/3, (y₁ + y₂ + y₃)/3)', 'D = A + C − B (parallelogram ABCD)', 'Line ax + by + c = 0 divides AB in ratio −(ax₁ + by₁ + c) : (ax₂ + by₂ + c)'],
    exs: [
      { q: '(2, 1) ও (8, 10) সংযোগকারী রেখাংশকে 1 : 2 অনুপাতে ভাগ করে কোন বিন্দু?', steps: ['x = (1 × 8 + 2 × 2)/3 = 12/3 = 4', 'y = (1 × 10 + 2 × 1)/3 = 12/3 = 4', 'বিন্দু = (4, 4)'] },
      { q: 'সামান্তরিকের পরপর তিন শীর্ষ A(1, 2), B(4, 3), C(6, 6)। D কত?', steps: ['D = A + C − B', '= (1 + 6 − 4, 2 + 6 − 3)', '= (3, 5)'] },
    ],
  },
  {
    t: 'ত্রিভুজ ও চতুর্ভুজের ক্ষেত্রফল, সমরেখতা', lvl: 2, drill: ['area', 'quad', 'collinear'],
    points: [
      'তিন শীর্ষ জানা থাকলে ক্ষেত্রফল = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|।',
      'ফল ঋণাত্মক এলে চিহ্ন বাদ দাও (পরম মান)। ক্ষেত্রফল 0 হলে তিনটি বিন্দু সমরেখ।',
      'চতুর্ভুজ (শীর্ষ ক্রমানুসারে): shoelace — ½ |Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ)|; অথবা একটি কর্ণ দিয়ে দুই ত্রিভুজে ভাগ করো।',
      'ভরকেন্দ্র G হলে ΔGAB = ΔGBC = ΔGCA = ⅓ ΔABC।',
      'একটি শীর্ষ মূলবিন্দুতে হলে: Δ = ½ |x₁y₂ − x₂y₁|।',
    ],
    formula: ['Δ = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|', 'Quadrilateral = ½ |(x₁y₂ − x₂y₁) + (x₂y₃ − x₃y₂) + (x₃y₄ − x₄y₃) + (x₄y₁ − x₁y₄)|'],
    exs: [
      { q: '(0, 0), (4, 0), (0, 6) শীর্ষবিশিষ্ট ত্রিভুজের ক্ষেত্রফল?', steps: ['½ |0(0 − 6) + 4(6 − 0) + 0(0 − 0)|', '= ½ × 24', '= 12 বর্গ একক'] },
      { q: '(1, 1), (5, 2), (6, 6), (2, 5) চতুর্ভুজের ক্ষেত্রফল?', steps: ['(1·2 − 5·1) + (5·6 − 6·2) + (6·5 − 2·6) + (2·1 − 1·5)', '= −3 + 18 + 18 − 3 = 30', 'ক্ষেত্রফল = ½ × 30 = 15 বর্গ একক'] },
    ],
  },
  {
    t: 'ঢাল, আনতি কোণ ও দুই রেখার মধ্যবর্তী কোণ', lvl: 2, drill: ['slope', 'angle'],
    points: [
      'ঢাল m = (y₂ − y₁)/(x₂ − x₁) = tan θ (θ = x-অক্ষের ধনাত্মক দিকের সঙ্গে কোণ)।',
      'ax + by + c = 0 রেখার ঢাল −a/b।',
      'x-অক্ষের সমান্তরাল রেখার ঢাল 0; y-অক্ষের সমান্তরাল রেখার ঢাল অসংজ্ঞাত।',
      'ঢাল √3 → 60°, 1 → 45°, 1/√3 → 30°, −1 → 135°, −√3 → 120°।',
      'দুই রেখার কোণ: tan θ = |(m₁ − m₂)/(1 + m₁m₂)|; m₁m₂ = −1 হলে 90°।',
    ],
    fig: FIG_LINE,
    formula: ['m = (y₂ − y₁)/(x₂ − x₁) = tan θ', 'm = −a/b for ax + by + c = 0', 'tan θ = |(m₁ − m₂)/(1 + m₁m₂)|'],
    exs: [
      { q: '√3x − y + 4 = 0 রেখা x-অক্ষের সঙ্গে কত কোণ করে?', steps: ['ঢাল = −√3/(−1) = √3', 'tan θ = √3', 'θ = 60°'] },
      { q: '2x − y + 1 = 0 ও x − 3y + 2 = 0-এর মধ্যবর্তী কোণ?', steps: ['m₁ = 2, m₂ = 1/3', 'tan θ = |(2 − 1/3)/(1 + 2/3)| = (5/3)/(5/3) = 1', 'θ = 45°'] },
    ],
  },
  {
    t: 'সরলরেখার সমীকরণ ও ছেদাংশ', lvl: 2, drill: ['line', 'intercept', 'onaxis', 'twoaxis'],
    points: [
      'বিন্দু-ঢাল রূপ: y − y₁ = m(x − x₁)। ঢাল-ছেদাংশ রূপ: y = mx + c।',
      'দুই বিন্দুগামী: (y − y₁)/(y₂ − y₁) = (x − x₁)/(x₂ − x₁)।',
      'ছেদাংশ রূপ: x/a + y/b = 1 (a = x-ছেদাংশ, b = y-ছেদাংশ)।',
      'ax + by + c = 0-এর x-ছেদাংশ −c/a, y-ছেদাংশ −c/b।',
      'ax + by = c রেখা ও দুই অক্ষ দিয়ে ত্রিভুজের ক্ষেত্রফল = c²/(2|ab|)।',
    ],
    formula: ['y − y₁ = m(x − x₁)', 'y = mx + c', 'x/a + y/b = 1', 'Area with axes = c²/(2|ab|) for ax + by = c', 'Two lines + x-axis: Area = ½ × |p₁ − p₂| × |y₀| (p = x-intercepts, y₀ = y of meeting point)'],
    exs: [
      { q: '(1, 2) বিন্দুগামী, ঢাল 3 এমন রেখার সমীকরণ?', steps: ['y − 2 = 3(x − 1)', 'y − 2 = 3x − 3', '3x − y − 1 = 0'] },
      { q: '3x + 4y = 24 রেখা ও দুই অক্ষ দিয়ে গঠিত ত্রিভুজের ক্ষেত্রফল?', steps: ['x-ছেদাংশ = 8, y-ছেদাংশ = 6', '½ × 8 × 6', '= 24 বর্গ একক'] },
    ],
  },
  {
    t: 'সমান্তরাল, লম্ব, দূরত্ব ও ছেদবিন্দু', lvl: 2, drill: ['perp', 'perpline', 'ptdist', 'inter'],
    points: [
      'সমান্তরাল রেখার ঢাল সমান (a₁/b₁ = a₂/b₂); লম্ব রেখায় m₁m₂ = −1 (a₁a₂ + b₁b₂ = 0)।',
      'ax + by + c = 0-এর সমান্তরাল: ax + by + k = 0; লম্ব: bx − ay + k = 0।',
      'বিন্দু (x₀, y₀) থেকে ax + by + c = 0-এর লম্ব দূরত্ব |ax₀ + by₀ + c|/√(a² + b²)।',
      'সমান্তরাল রেখা দুটির দূরত্ব |c₁ − c₂|/√(a² + b²) (x, y-এর সহগ একই করে নিয়ে)।',
      'ছেদবিন্দু: দুই সমীকরণ একসাথে সমাধান। তিন রেখা সমবিন্দু হলে দুটির ছেদবিন্দু তৃতীয়টিকে মেলায়।',
    ],
    formula: ['Parallel: ax + by + k = 0', 'Perpendicular: bx − ay + k = 0', 'p = |ax₀ + by₀ + c|/√(a² + b²)', 'd = |c₁ − c₂|/√(a² + b²)'],
    exs: [
      { q: '(2, −1) বিন্দুগামী এবং 3x + 4y − 5 = 0-এর লম্ব রেখা?', steps: ['লম্ব: 4x − 3y + k = 0', '8 + 3 + k = 0 → k = −11', '4x − 3y − 11 = 0'] },
      { q: '(3, 4) থেকে 3x + 4y + 5 = 0-এর দূরত্ব?', steps: ['|9 + 16 + 5|/√(9 + 16)', '= 30/5', '= 6 একক'] },
    ],
  },
  {
    t: 'অ্যাডভান্সড: রেখায় প্রতিবিম্ব, সঞ্চারপথ, তিন রেখার ত্রিভুজ', lvl: 3, drill: ['reflect2', 'perpbis', 'trilines', 'twoaxis', 'linediv'],
    points: [
      'রেখা ax + by + c = 0-এ (x₀, y₀)-এর প্রতিবিম্ব: (x − x₀)/a = (y − y₀)/b = −2(ax₀ + by₀ + c)/(a² + b²)।',
      'লম্বের পাদবিন্দু: একই সূত্র, শুধু −2-এর জায়গায় −1।',
      'x + y = c রেখায় (x, y)-এর প্রতিবিম্ব (c − y, c − x)।',
      'A ও B থেকে সমদূরবর্তী বিন্দুর সঞ্চারপথ (locus) = AB-এর লম্বসমদ্বিখণ্ডক।',
      'তিন রেখার ত্রিভুজ: দুটো করে সমাধান করে তিন শীর্ষ, তারপর ক্ষেত্রফল সূত্র। y = x, y = −x, y = k → ক্ষেত্রফল k²।',
    ],
    formula: ['(x − x₀)/a = (y − y₀)/b = −2(ax₀ + by₀ + c)/(a² + b²)', 'Perpendicular bisector: (x₂ − x₁)x + (y₂ − y₁)y = (x₂² + y₂² − x₁² − y₁²)/2'],
    exs: [
      { q: 'x + 2y − 3 = 0 রেখায় (2, 6)-এর প্রতিবিম্ব?', steps: ['ax₀ + by₀ + c = 2 + 12 − 3 = 11, a² + b² = 5', '−2 × 11/5 = −22/5', 'x = 2 − 22/5 = −12/5, y = 6 − 44/5 = −14/5 → (−12/5, −14/5)'] },
      { q: '(1, 2) ও (3, 6) থেকে সমদূরবর্তী বিন্দুর সঞ্চারপথ?', steps: ['মধ্যবিন্দু (2, 4), AB-এর ঢাল 2 → লম্বের ঢাল −1/2', 'y − 4 = −½(x − 2)', 'x + 2y − 10 = 0'] },
    ],
  },
];


const notes = {
  concept: [
    'প্রতিটি বিন্দু (x, y): x = মূলবিন্দু থেকে ডানে/বাঁয়ে কত, y = উপরে/নিচে কত। x-অক্ষের উপর y = 0, y-অক্ষের উপর x = 0।',
    'চতুর্ভাগ: I (+, +), II (−, +), III (−, −), IV (+, −)। x-অক্ষ থেকে দূরত্ব = |y|, y-অক্ষ থেকে = |x|।',
    'দূরত্ব = পিথাগোরাস: অনুভূমিক পার্থক্য আর উল্লম্ব পার্থক্যকে দুই বাহু ধরে অতিভুজ।',
    'মধ্যবিন্দু = গড়; ভরকেন্দ্র = তিন শীর্ষের গড়; বিভাজন বিন্দু = ভারযুক্ত গড় (m দূরের বিন্দুর সঙ্গে গুণ)।',
    'সরলরেখা = ax + by + c = 0। ঢাল m = −a/b = tan θ; x-ছেদাংশ = −c/a, y-ছেদাংশ = −c/b।',
    'সমান্তরাল রেখা: ঢাল সমান (সহগ একই, শুধু c আলাদা)। লম্ব রেখা: m₁m₂ = −1 (সহগ অদলবদল, একটির চিহ্ন বদল)।',
    'ক্ষেত্রফল = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|; শূন্য হলে বিন্দু তিনটি সমরেখ।',
    'রেখা দিয়ে ঘেরা ত্রিভুজ: আগে শীর্ষ (ছেদবিন্দু) বের করো, তারপর ½ × ভূমি × উচ্চতা বা ক্ষেত্রফলের সূত্র।',
    'MCQ-তে সবচেয়ে দ্রুত পদ্ধতি প্রায়ই অপশন বসিয়ে যাচাই: বিন্দু রেখায় বসালে 0 হয় কিনা, দূরত্ব সমান হয় কিনা।',
  ],
  patterns: [
    { name: 'দুই বিন্দুর দূরত্ব / মূলবিন্দু থেকে দূরত্ব', identify: 'দেখলেই বুঝবে: "distance between", "distance from origin"।', method: ['x-পার্থক্য ও y-পার্থক্য বের করো', 'd = √(dx² + dy²)'], shortcut: '3-4-5, 5-12-13, 8-15-17 ত্রয়ী চিনে নাও', ex: { q: '(−2, 3) ও (6, −3)-এর দূরত্ব?', steps: ['dx = 8, dy = −6', '√(64 + 36) = 10 একক'] }, types: ['dist'] },
    { name: 'দূরত্ব দেওয়া, অজানা স্থানাঙ্ক', identify: 'দেখলেই বুঝবে: "if the distance between (k, 2) and (3, 6) is 5, find k"।', method: ['দূরত্বের বর্গ সমান লেখো', 'দ্বিঘাত সমাধান — সাধারণত দুটো মান আসে'], trap: 'একটি মানই উত্তর ভেবে নেওয়া; অপশনে "−… বা …" খোঁজো।', ex: { q: '(k, 2) ও (3, 6)-এর দূরত্ব 5। k?', steps: ['(k − 3)² + 16 = 25', '(k − 3)² = 9', 'k = 6 বা 0'] }, types: ['dist'] },
    { name: 'মধ্যবিন্দু ও এক প্রান্ত থেকে অন্য প্রান্ত', identify: 'দেখলেই বুঝবে: "midpoint of AB is …, A is …, find B"।', method: ['মধ্যবিন্দু = যোগফল ÷ 2', 'B = 2M − A'], ex: { q: 'M(2, −1), A(5, 3)। B?', steps: ['B = (4 − 5, −2 − 3)', '= (−1, −5)'] }, types: ['mid'] },
    { name: 'ভরকেন্দ্র ও তৃতীয় শীর্ষ', identify: 'দেখলেই বুঝবে: centroid, "third vertex"।', method: ['G = শীর্ষগুলোর গড়', 'তৃতীয় শীর্ষ = 3G − (বাকি দুই শীর্ষের যোগ)'], ex: { q: 'G(1, 2), শীর্ষ (3, 5) ও (−2, 4)। তৃতীয়?', steps: ['x = 3 − 3 + 2 = 2', 'y = 6 − 5 − 4 = −3', '(2, −3)'] }, types: ['centroid'] },
    { name: 'বিভাজন সূত্র: বিন্দু বের করা / অনুপাত বের করা', identify: 'দেখলেই বুঝবে: "divides in the ratio m : n", "in what ratio does P divide AB"।', method: ['P = (m x₂ + n x₁)/(m + n)', 'অনুপাত চাইলে k : 1 ধরে x বা y দিয়ে সমাধান'], trap: 'm-কে A-এর সঙ্গে গুণ করা।', ex: { q: 'A(1, 2), B(7, 8)-কে 1 : 2 অনুপাতে ভাগ?', steps: ['x = (7 + 2)/3 = 3', 'y = (8 + 4)/3 = 4', '(3, 4)'] }, types: ['section'] },
    { name: 'অক্ষ কী অনুপাতে ভাগ করে', identify: 'দেখলেই বুঝবে: "in what ratio does the x-axis (y-axis) divide …"।', method: ['x-অক্ষ: অনুপাত = −y₁ : y₂', 'y-অক্ষ: অনুপাত = −x₁ : x₂'], ex: { q: 'x-অক্ষ (2, −3) ও (5, 6)-কে কী অনুপাতে ভাগ করে?', steps: ['3 : 6', '= 1 : 2'] }, types: ['section'] },
    { name: 'রেখা কী অনুপাতে রেখাংশ ভাগ করে', identify: 'দেখলেই বুঝবে: "in what ratio does the line 2x + y − 4 = 0 divide …"।', method: ['L(A) = a x₁ + b y₁ + c, L(B) = a x₂ + b y₂ + c', 'অনুপাত = −L(A) : L(B)'], ex: { q: '2x + y − 4 = 0, A(2, −2), B(3, 7)?', steps: ['L(A) = −2, L(B) = 9', 'অনুপাত = 2 : 9'] }, types: ['linediv'] },
    { name: 'সামান্তরিকের চতুর্থ শীর্ষ', identify: 'দেখলেই বুঝবে: parallelogram, rhombus, rectangle — তিনটি পরপর শীর্ষ।', method: ['কর্ণের মধ্যবিন্দু এক', 'D = A + C − B'], trap: 'ক্রম (consecutive) খেয়াল না করা।', ex: { q: 'A(1, 2), B(4, 3), C(6, 6)। D?', steps: ['D = (1 + 6 − 4, 2 + 6 − 3)', '= (3, 5)'] }, types: ['para'] },
    { name: 'শীর্ষবিন্দু থেকে ত্রিভুজের ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: তিনটি স্থানাঙ্ক, "area of the triangle"।', method: ['½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|', 'একটি শীর্ষ মূলবিন্দু হলে ½ |x₁y₂ − x₂y₁|'], ex: { q: '(0, 0), (4, 0), (0, 6)?', steps: ['সমকোণী: ½ × 4 × 6', '= 12 বর্গ একক'] }, types: ['area'] },
    { name: 'সমরেখতা / ক্ষেত্রফল দেওয়া থেকে k', identify: 'দেখলেই বুঝবে: collinear, "lie on a straight line", "area is 10, find k"।', method: ['সমরেখ: ক্ষেত্রফল = 0 বা ঢাল সমান', 'ক্ষেত্রফল দেওয়া: সূত্রে বসিয়ে ± দুটো ক্ষেত্র'], ex: { q: '(1, 2), (3, 6), (k, 10) সমরেখ। k?', steps: ['ঢাল = 4/2 = 2', '(10 − 2)/(k − 1) = 2', 'k = 5'] }, types: ['collinear'] },
    { name: 'চতুর্ভুজের ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: চারটি শীর্ষ "taken in order"।', method: ['Shoelace: আড়াআড়ি গুণফলের যোগ ÷ 2', 'বা কর্ণ দিয়ে দুই ত্রিভুজ'], ex: { q: '(0, 0), (4, 0), (4, 3), (0, 3)?', steps: ['আয়তক্ষেত্র', '4 × 3 = 12 বর্গ একক'] }, types: ['quad'] },
    { name: 'ঢাল: দুই বিন্দু বা সমীকরণ থেকে', identify: 'দেখলেই বুঝবে: slope, gradient।', method: ['m = (y₂ − y₁)/(x₂ − x₁)', 'ax + by + c = 0 → m = −a/b'], trap: 'x-পার্থক্যকে উপরে রাখা।', ex: { q: '3x − 4y + 7 = 0-এর ঢাল?', steps: ['m = −3/(−4)', '= 3/4'] }, types: ['slope'] },
    { name: 'x-অক্ষের সঙ্গে কোণ / দুই রেখার কোণ', identify: 'দেখলেই বুঝবে: "angle with positive x-axis", "angle between the lines"।', method: ['tan θ = m', 'দুই রেখা: tan θ = |(m₁ − m₂)/(1 + m₁m₂)|'], shortcut: 'm = √3 → 60°, 1 → 45°, 1/√3 → 30°, −1 → 135°', ex: { q: '√3x − y + 2 = 0 কত কোণ করে?', steps: ['m = √3', 'θ = 60°'] }, types: ['angle'] },
    { name: 'রেখার সমীকরণ (বিন্দু-ঢাল / দুই বিন্দু)', identify: 'দেখলেই বুঝবে: "equation of the line passing through …"।', method: ['y − y₁ = m(x − x₁)', 'দুই বিন্দু দিলে আগে ঢাল'], shortcut: 'অপশনে দুটো বিন্দু বসিয়ে যাচাই', ex: { q: '(1, 2) ও (3, 8)?', steps: ['m = 3', 'y − 2 = 3(x − 1)', '3x − y − 1 = 0'] }, types: ['line'] },
    { name: 'ছেদাংশ ও অক্ষের সঙ্গে ত্রিভুজ', identify: 'দেখলেই বুঝবে: intercepts, "triangle formed with the coordinate axes"।', method: ['x/p + y/q = 1 রূপে আনো', 'ক্ষেত্রফল = ½ |p q|'], shortcut: 'ax + by = c → Area = c²/(2|ab|)', ex: { q: '3x + 2y = 12 ও দুই অক্ষ?', steps: ['p = 4, q = 6', '½ × 4 × 6 = 12 বর্গ একক'] }, types: ['intercept'] },
    { name: 'রেখা অক্ষকে কোথায় ছেদ করে / বিন্দু রেখার উপর', identify: 'দেখলেই বুঝবে: "at what point does the line cut the y-axis", "(k, 3) lies on the line"।', method: ['x-অক্ষ: y = 0 বসাও; y-অক্ষ: x = 0 বসাও', 'বিন্দু রেখায় থাকলে স্থানাঙ্ক বসিয়ে সমীকরণ সমাধান'], trap: 'x-অক্ষের ছেদবিন্দু (0, …) লেখা।', ex: { q: '2x − 3y = 6 y-অক্ষকে কোথায় কাটে?', steps: ['x = 0 → −3y = 6', 'y = −2 → (0, −2)'] }, types: ['onaxis'] },
    { name: 'দুই রেখা + একটি অক্ষ দিয়ে ত্রিভুজ', identify: 'দেখলেই বুঝবে: "area enclosed by 2x + 5y = 12, x + y = 3 and the x-axis"।', method: ['প্রতিটি রেখার x-ছেদাংশ → ভূমি = পার্থক্য', 'দুই রেখার ছেদবিন্দু → উচ্চতা = |y|', 'Area = ½ × ভূমি × উচ্চতা'], ex: { q: '2x + 5y = 12, x + y = 3, x-অক্ষ?', steps: ['x-ছেদাংশ 6 ও 3 → ভূমি 3', 'ছেদবিন্দু: 2x + 5y = 12, 2x + 2y = 6 → y = 2', 'Area = ½ × 3 × 2 = 3 বর্গ একক'] }, types: ['twoaxis'] },
    { name: 'তিন রেখা দিয়ে ত্রিভুজ', identify: 'দেখলেই বুঝবে: তিনটি সমীকরণ দিয়ে "triangle formed by the lines"।', method: ['জোড়ায় জোড়ায় সমাধান → তিন শীর্ষ', 'ক্ষেত্রফলের সূত্র'], shortcut: 'y = x, y = −x, y = k → Area = k²', ex: { q: 'y = x, y = −x, y = 5?', steps: ['শীর্ষ (0, 0), (5, 5), (−5, 5)', '½ × 10 × 5 = 25'] }, types: ['trilines'] },
    { name: 'সমান্তরাল / লম্ব হওয়ার শর্ত থেকে k', identify: 'দেখলেই বুঝবে: "for what value of k are the lines parallel/perpendicular"।', method: ['সমান্তরাল: a₁/a₂ = b₁/b₂', 'লম্ব: a₁a₂ + b₁b₂ = 0'], ex: { q: '2x + 3y = 5 ও kx − 6y = 1 লম্ব। k?', steps: ['2k − 18 = 0', 'k = 9'] }, types: ['perp'] },
    { name: 'বিন্দুগামী সমান্তরাল / লম্ব রেখা', identify: 'দেখলেই বুঝবে: "through (2, 3) and parallel/perpendicular to …"।', method: ['সমান্তরাল: ax + by + k = 0', 'লম্ব: bx − ay + k = 0', 'বিন্দু বসিয়ে k'], ex: { q: '(1, 2) দিয়ে 3x − y + 4 = 0-এর লম্ব?', steps: ['x + 3y + k = 0', '1 + 6 + k = 0 → k = −7', 'x + 3y − 7 = 0'] }, types: ['perpline'] },
    { name: 'বিন্দু থেকে রেখার দূরত্ব / দুই সমান্তরাল রেখার দূরত্ব', identify: 'দেখলেই বুঝবে: "perpendicular distance", "distance between parallel lines"।', method: ['p = |ax₀ + by₀ + c|/√(a² + b²)', 'd = |c₁ − c₂|/√(a² + b²) (সহগ একই করে)'], trap: 'দুই রেখার সহগ আলাদা স্কেলে থাকলে আগে সমান করতে হয় (যেমন 6x + 8y = … কে 2 দিয়ে ভাগ)।', ex: { q: '(2, 1) থেকে 3x + 4y − 5 = 0?', steps: ['|6 + 4 − 5|/5', '= 1 একক'] }, types: ['ptdist'] },
    { name: 'ছেদবিন্দু ও সমবিন্দু রেখা', identify: 'দেখলেই বুঝবে: "point of intersection", "concurrent lines"।', method: ['দুই সমীকরণ সমাধান', 'সমবিন্দু: সেই বিন্দু তৃতীয় রেখায় বসাও'], ex: { q: 'x + y = 5, x − y = 1-এর ছেদবিন্দু?', steps: ['2x = 6 → x = 3', 'y = 2 → (3, 2)'] }, types: ['inter'] },
    { name: 'অক্ষ / মূলবিন্দু / y = ±x-এ প্রতিবিম্ব', identify: 'দেখলেই বুঝবে: reflection, image, mirror।', method: ['x-অক্ষ: (x, −y); y-অক্ষ: (−x, y); মূলবিন্দু: (−x, −y)', 'y = x: (y, x); y = −x: (−y, −x); x = a: (2a − x, y)'], ex: { q: '(3, −5)-এর y = x রেখায় প্রতিবিম্ব?', steps: ['অদলবদল', '(−5, 3)'] }, types: ['reflect'] },
    { name: 'সাধারণ রেখায় প্রতিবিম্ব / লম্বের পাদবিন্দু', identify: 'দেখলেই বুঝবে: "image of the point in the line x + y = 4", "foot of the perpendicular"।', method: ['(x − x₀)/a = (y − y₀)/b = −2(ax₀ + by₀ + c)/(a² + b²) (প্রতিবিম্ব)', 'পাদবিন্দুর জন্য 2 বাদ'], ex: { q: '(1, 2)-এর x + y − 5 = 0-এ প্রতিবিম্ব?', steps: ['−2(1 + 2 − 5)/2 = 2', 'x = 1 + 2 = 3, y = 2 + 2 = 4', '(3, 4)'] }, types: ['reflect2'] },
    { name: 'অক্ষের উপর সমদূরবর্তী বিন্দু', identify: 'দেখলেই বুঝবে: "point on the x-axis equidistant from A and B"।', method: ['(x, 0) ধরো', 'দূরত্বের বর্গ সমান → বর্গপদ কাটে → সরল সমীকরণ'], ex: { q: 'x-অক্ষে (2, 3) ও (6, 1) থেকে সমদূরবর্তী?', steps: ['(x − 2)² + 9 = (x − 6)² + 1', '13 − 4x = 37 − 12x → 8x = 24', 'x = 3 → (3, 0)'] }, types: ['equi'] },
    { name: 'লম্বসমদ্বিখণ্ডক / সমদূরবর্তী বিন্দুর সঞ্চারপথ', identify: 'দেখলেই বুঝবে: locus, "equidistant from two points", perpendicular bisector।', method: ['মধ্যবিন্দু বের করো', 'ঢাল = −1/(AB-এর ঢাল)', 'বিন্দু-ঢাল আকারে সমীকরণ'], ex: { q: '(0, 0) ও (4, 2)-এর লম্বসমদ্বিখণ্ডক?', steps: ['মধ্যবিন্দু (2, 1), লম্বের ঢাল −2', 'y − 1 = −2(x − 2)', '2x + y − 5 = 0'] }, types: ['perpbis'] },
    { name: 'চতুর্ভাগ ও অক্ষ থেকে দূরত্ব', identify: 'দেখলেই বুঝবে: "in which quadrant", "distance from the y-axis"।', method: ['চিহ্ন দেখে চতুর্ভাগ', 'x-অক্ষ থেকে |y|, y-অক্ষ থেকে |x|'], ex: { q: 'a < 0, b > 0 হলে (−a, −b)?', steps: ['(+, −)', 'চতুর্থ চতুর্ভাগ'] }, types: ['axisd'] },
    { name: 'ত্রিভুজের ধরন চেনা (সমকোণী / সমদ্বিবাহু / সমবাহু)', identify: 'দেখলেই বুঝবে: "the triangle formed by the points is …"।', method: ['তিন বাহুর বর্গ বের করো (বর্গমূল লাগবে না)', 'দুটো সমান → সমদ্বিবাহু; ছোট দুটোর যোগ = বড়টা → সমকোণী'], ex: { q: '(0, 0), (3, 0), (0, 3)?', steps: ['বাহুর বর্গ 9, 9, 18', '9 + 9 = 18 এবং দুটো সমান', 'সমকোণী সমদ্বিবাহু'] } },
    { name: 'সমকোণী ত্রিভুজের পরিকেন্দ্র / লম্ববিন্দু', identify: 'দেখলেই বুঝবে: right triangle-এর circumcentre বা orthocentre স্থানাঙ্কে।', method: ['পরিকেন্দ্র = অতিভুজের মধ্যবিন্দু', 'লম্ববিন্দু = সমকোণের শীর্ষ'], ex: { q: '(0, 0), (8, 0), (0, 6)-এর পরিকেন্দ্র?', steps: ['অতিভুজ (8, 0)–(0, 6)', 'মধ্যবিন্দু (4, 3)'] } },
  ],
  mistakes: [
    'x-অক্ষ থেকে দূরত্বকে |x| লেখা — আসলে |y|।',
    'x-অক্ষে প্রতিফলনে x-এর চিহ্ন বদলানো — বদলায় y-এর চিহ্ন।',
    'বিভাজন সূত্রে m-কে প্রথম বিন্দুর সঙ্গে গুণ করা।',
    'ঢালে (x₂ − x₁)/(y₂ − y₁) লেখা — উল্টো।',
    'ax + by + c = 0-এর ঢাল a/b ধরা — আসলে −a/b।',
    'দুই সমান্তরাল রেখার দূরত্বে সহগ সমান না করেই c বিয়োগ।',
    'ক্ষেত্রফলে ½ বা পরম মান ভুলে যাওয়া।',
    'সামান্তরিকে শীর্ষের ক্রম না মেনে D = A + B − C লেখা।',
    'x-অক্ষের ছেদবিন্দুকে (0, a) লেখা।',
  ],
  revise: [
    'd = √[(x₂ − x₁)² + (y₂ − y₁)²]',
    'Midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2)',
    'Section (m : n): ((mx₂ + nx₁)/(m + n), (my₂ + ny₁)/(m + n))',
    'x-axis divides AB in −y₁ : y₂; y-axis in −x₁ : x₂',
    'Line ax + by + c = 0 divides AB in −L(A) : L(B)',
    'Centroid = ((x₁ + x₂ + x₃)/3, (y₁ + y₂ + y₃)/3)',
    'Δ = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|; Δ = 0 → collinear',
    'Slope m = (y₂ − y₁)/(x₂ − x₁) = −a/b = tan θ',
    'Parallel: m₁ = m₂; perpendicular: m₁m₂ = −1 (a₁a₂ + b₁b₂ = 0)',
    'tan θ = |(m₁ − m₂)/(1 + m₁m₂)|',
    'Intercept form x/a + y/b = 1; area with axes = ½|ab|',
    'ax + by = c with axes: Area = c²/(2|ab|)',
    'Point–line distance = |ax₀ + by₀ + c|/√(a² + b²)',
    'Parallel lines distance = |c₁ − c₂|/√(a² + b²)',
    'Image in ax + by + c = 0: (x − x₀)/a = (y − y₀)/b = −2(ax₀ + by₀ + c)/(a² + b²)',
    'Parallelogram: D = A + C − B',
    'y = x, y = −x, y = k → Area = k²',
    'Right triangle: circumcentre = midpoint of hypotenuse',
  ],
};
const calcs = [
  {
    id: 'dist', name: 'দূরত্ব, মধ্যবিন্দু ও ঢাল', fields: [{ k: 'x1', l: 'x₁', d: -5 }, { k: 'y1', l: 'y₁', d: -2 }, { k: 'x2', l: 'x₂', d: 3 }, { k: 'y2', l: 'y₂', d: 4 }],
    run: ({ x1, y1, x2, y2 }) => {
      if (![x1, y1, x2, y2].every(isFinite)) return null;
      const dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy);
      return { ans: `দূরত্ব ${f(d)}, মধ্যবিন্দু (${f((x1 + x2) / 2)}, ${f((y1 + y2) / 2)})`, steps: [`x₂ − x₁ = ${f(dx)}, y₂ − y₁ = ${f(dy)}`, `দূরত্ব = √(${f(dx * dx)} + ${f(dy * dy)}) = ${f(d)}`, `মধ্যবিন্দু = (${f((x1 + x2) / 2)}, ${f((y1 + y2) / 2)})`, dx === 0 ? 'ঢাল অসংজ্ঞাত (উল্লম্ব রেখা)' : `ঢাল = ${f(dy)}/${f(dx)} = ${f(dy / dx)}`] };
    },
  },
  {
    id: 'area', name: 'তিন শীর্ষ থেকে ক্ষেত্রফল', fields: [{ k: 'x1', l: 'x₁', d: 1 }, { k: 'y1', l: 'y₁', d: 2 }, { k: 'x2', l: 'x₂', d: 6 }, { k: 'y2', l: 'y₂', d: -1 }, { k: 'x3', l: 'x₃', d: 3 }, { k: 'y3', l: 'y₃', d: 5 }],
    run: ({ x1, y1, x2, y2, x3, y3 }) => {
      if (![x1, y1, x2, y2, x3, y3].every(isFinite)) return null;
      const t1 = x1 * (y2 - y3), t2 = x2 * (y3 - y1), t3 = x3 * (y1 - y2), D = t1 + t2 + t3;
      return { ans: D === 0 ? '0 (বিন্দু তিনটি সমরেখ)' : `${f(Math.abs(D) / 2)} বর্গ একক`, steps: ['Δ = ½ |x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)|', `= ½ |${f(t1)} + ${f(t2)} + ${f(t3)}|`, `= ½ × ${f(Math.abs(D))}`, `= ${f(Math.abs(D) / 2)}`, `ভরকেন্দ্র = (${f((x1 + x2 + x3) / 3)}, ${f((y1 + y2 + y3) / 3)})`] };
    },
  },
  {
    id: 'line', name: 'দুই বিন্দুগামী রেখার সমীকরণ', fields: [{ k: 'x1', l: 'x₁', d: 1 }, { k: 'y1', l: 'y₁', d: 2 }, { k: 'x2', l: 'x₂', d: 4 }, { k: 'y2', l: 'y₂', d: 8 }],
    run: ({ x1, y1, x2, y2 }) => {
      if (![x1, y1, x2, y2].every(Number.isInteger) || (x1 === x2 && y1 === y2)) return null;
      const [a, b, c] = norm(y2 - y1, -(x2 - x1), -((y2 - y1) * x1 - (x2 - x1) * y1));
      return { ans: L0(a, b, c), steps: [`(y − y₁)(x₂ − x₁) = (x − x₁)(y₂ − y₁)`, `(y − ${f(y1)}) × ${f(x2 - x1)} = (x − ${f(x1)}) × ${f(y2 - y1)}`, `সাজিয়ে ও সাধারণ গুণনীয়ক বাদ দিয়ে: ${L0(a, b, c)}`] };
    },
  },
  {
    id: 'inter', name: 'দুই রেখার ছেদবিন্দু ও মধ্যবর্তী কোণ', fields: [{ k: 'a1', l: 'a₁ (a₁x + b₁y + c₁ = 0)', d: 2 }, { k: 'b1', l: 'b₁', d: -1 }, { k: 'c1', l: 'c₁', d: 1 }, { k: 'a2', l: 'a₂', d: 1 }, { k: 'b2', l: 'b₂', d: -3 }, { k: 'c2', l: 'c₂', d: 2 }],
    run: ({ a1, b1, c1, a2, b2, c2 }) => {
      if (![a1, b1, c1, a2, b2, c2].every(isFinite)) return null;
      const D = a1 * b2 - a2 * b1;
      if (D === 0) return { ans: 'রেখা দুটি সমান্তরাল (ছেদ করে না)', steps: [`a₁b₂ − a₂b₁ = 0`, 'ঢাল সমান, তাই সমান্তরাল বা একই রেখা'] };
      const x = (b1 * c2 - b2 * c1) / D, y = (c1 * a2 - c2 * a1) / D;
      const t1 = Math.atan2(-a1, b1), t2 = Math.atan2(-a2, b2);
      let ang = Math.abs(((t1 - t2) * 180) / Math.PI) % 180; if (ang > 90) ang = 180 - ang;
      return { ans: `ছেদবিন্দু (${f(x)}, ${f(y)}), কোণ ≈ ${f(ang)}°`, steps: [`a₁b₂ − a₂b₁ = ${f(D)}`, `x = (b₁c₂ − b₂c₁)/(a₁b₂ − a₂b₁) = ${f(x)}`, `y = (c₁a₂ − c₂a₁)/(a₁b₂ − a₂b₁) = ${f(y)}`, `সূক্ষ্মকোণ ≈ ${f(ang)}°`] };
    },
  },
  {
    id: 'image', name: 'রেখায় বিন্দুর প্রতিবিম্ব ও লম্ব দূরত্ব', fields: [{ k: 'x0', l: 'x₀', d: 2 }, { k: 'y0', l: 'y₀', d: 6 }, { k: 'a', l: 'a (ax + by + c = 0)', d: 1 }, { k: 'b', l: 'b', d: 2 }, { k: 'c', l: 'c', d: -3 }],
    run: ({ x0, y0, a, b, c }) => {
      if (![x0, y0, a, b, c].every(isFinite) || (a === 0 && b === 0)) return null;
      const v = a * x0 + b * y0 + c, n = a * a + b * b, t = (-2 * v) / n;
      return { ans: `প্রতিবিম্ব (${f(x0 + a * t)}, ${f(y0 + b * t)})`, steps: [`ax₀ + by₀ + c = ${f(v)}, a² + b² = ${f(n)}`, `−2(ax₀ + by₀ + c)/(a² + b²) = ${f(t)}`, `প্রতিবিম্ব = (${f(x0)} + ${f(a)} × ${f(t)}, ${f(y0)} + ${f(b)} × ${f(t)}) = (${f(x0 + a * t)}, ${f(y0 + b * t)})`, `পাদবিন্দু = (${f(x0 + (a * t) / 2)}, ${f(y0 + (b * t) / 2)})`, `লম্ব দূরত্ব = |${f(v)}|/√${f(n)} = ${f(Math.abs(v) / Math.sqrt(n))}`] };
    },
  },
];

// ---------- Round 4: grid figures on lessons / notes, 30-second shortcuts, speed lesson ----------
{
  const R3 = Math.sqrt(3), ft = footOn(3, 4, 3, 4, 5);
  const LX = [
    [1, 1, gfig({ pts: [[2, 3, 'A(2, 3)'], [6, 1, 'B(6, 1)'], [3, 0, '?']], segs: [[[2, 3], [3, 0], { dash: true, w: 1.6 }], [[6, 1], [3, 0], { dash: true, w: 1.6 }]] })],
    [2, 1, gfig({ pts: [[1, 2, 'A(1, 2)'], [4, 3, 'B(4, 3)'], [6, 6, 'C(6, 6)'], [3, 5, 'D(?)']], segs: [[[1, 2], [4, 3]], [[4, 3], [6, 6]], [[6, 6], [3, 5], { dash: true, w: 1.6 }], [[3, 5], [1, 2], { dash: true, w: 1.6 }]] })],
    [3, 0, gfig({ polys: [[[[0, 0], [4, 0], [0, 6]]]], pts: [[4, 0, '(4, 0)'], [0, 6, '(0, 6)']], caps: ['Area = ?'] })],
    [4, 0, gfig({ lines: [[R3, -1, 4, '√3x − y + 4 = 0', { accent: true }]], extra: [[-4, -1], [1, 5]], angs: [[[-4 / R3, 0], [-4 / R3 + 2, 0], [-4 / R3 + 1, R3], '?']] })],
    [5, 1, gfig({ polys: [[[[0, 0], [8, 0], [0, 6]]]], lines: [[3, 4, -24, '3x + 4y = 24', { accent: true }]], caps: ['Area = ?'] })],
    [6, 1, gfig({ pts: [[3, 4, 'P(3, 4)', { acc: false }]], lines: [[3, 4, 5, '3x + 4y + 5 = 0']], segs: [[[3, 4], ft, { accent: true }, '?']], rights: [[ft, [3, 4], [ft[0] + 4, ft[1] - 3]]] })],
    [7, 1, gfig({ pts: [[1, 2, 'A(1, 2)'], [3, 6, 'B(3, 6)'], [2, 4, '']], segs: [[[1, 2], [3, 6]]], lines: [[1, 2, -10, '?', { accent: true, dash: true }]] })],
  ];
  for (const [l, e, fg] of LX) lessons[l].exs[e].fig = fg;

  lessons.push({
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['trilines', 'intercept', 'perpline', 'linediv', 'dist'],
    points: [
      'অপশন বসাও: বিন্দু রেখায় আছে কিনা (সমীকরণ 0), দুই দূরত্ব সমান কিনা — বেশিরভাগ MCQ 20 সেকেন্ডে, সমীকরণ গড়তেই হয় না।',
      'Triplet দূরত্ব: x-পার্থক্য ও y-পার্থক্য 3-4, 6-8, 5-12, 8-15 হলে বর্গমূল লাগে না।',
      'অনুপাত: শুধু x (বা y) দিয়ে (P − A) : (B − P); x-অক্ষ হলে −y₁ : y₂; যেকোনো রেখা হলে −L(A) : L(B)।',
      'ক্ষেত্রফল: একটা শীর্ষকে মূলবিন্দুতে সরিয়ে ½|x₁y₂ − x₂y₁|; ax + by = c ও দুই অক্ষ → c²/(2|ab|); y = x, y = −x, y = k → k²; x = a, y = b-এর আয়ত → পার্থক্যের গুণফল।',
      'সমান্তরাল/লম্ব রেখা: সহগ রেখে শুধু ধ্রুবক বদলাও — ax + by = ax₀ + by₀ (সমান্তরাল), bx − ay = bx₀ − ay₀ (লম্ব)।',
      'ছোট স্কেচ আঁকো: চতুর্ভাগ, অক্ষের ছেদ, প্রতিবিম্ব, সামান্তরিকের চতুর্থ শীর্ষ — ছবিতে ভুল অপশন এক নজরে বাদ যায়।',
    ],
    formula: ['Area with axes = c²/(2|ab|) for ax + by = c', 'y = x, y = −x, y = k: Area = k²', 'Line divides AB in −L(A) : L(B)', 'Parallel through (x₀, y₀): ax + by = ax₀ + by₀', 'Perpendicular through (x₀, y₀): bx − ay = bx₀ − ay₀', 'Parallelogram: D = A + C − B'],
    exs: [
      { q: '(2, −3) বিন্দুগামী এবং 3x − 4y + 7 = 0-এর লম্ব রেখা?', steps: ['লম্ব: 4x + 3y = 4 × 2 + 3 × (−3)', '= −1', '4x + 3y + 1 = 0'], fig: gfig({ lines: [[3, -4, 7, '3x − 4y + 7 = 0'], [4, 3, 1, '?', { accent: true, dash: true }]], pts: [[2, -3, 'P(2, −3)', { acc: false }]] }) },
      { q: '4x + 3y = 24 রেখা ও দুই অক্ষ দিয়ে গঠিত ত্রিভুজের ক্ষেত্রফল?', steps: ['c²/(2|ab|) = 24²/(2 × 4 × 3)', '= 576/24', '= 24 বর্গ একক'], fig: gfig({ polys: [[[[0, 0], [6, 0], [0, 8]]]], lines: [[4, 3, -24, '4x + 3y = 24', { accent: true }]], caps: ['Area = ?'] }) },
      { q: 'y = x, y = −x ও y = 6 দিয়ে ঘেরা ত্রিভুজের ক্ষেত্রফল?', steps: ['Area = k² = 6²', '= 36 বর্গ একক', 'যাচাই: শীর্ষ (6, 6), (−6, 6), (0, 0) → ½ × 12 × 6 = 36'], fig: gfig({ lines: [[1, -1, 0, 'y = x'], [1, 1, 0, 'y = −x'], [0, 1, -6, 'y = 6']], polys: [[[[0, 0], [6, 6], [-6, 6]]]], caps: ['Area = ?'] }) },
      { q: 'x-অক্ষ (3, −4) ও (7, 6) সংযোগকারী রেখাংশকে কী অনুপাতে ভাগ করে?', steps: ['অনুপাত = −y₁ : y₂', '= 4 : 6', '= 2 : 3'], fig: gfig({ pts: [[3, -4, 'A(3, −4)'], [7, 6, 'B(7, 6)'], [4.6, 0, '?']], segs: [[[3, -4], [7, 6]]], caps: ['ratio = ?'] }) },
    ],
  });

  const SC = {
    1: '(k − x₂)² = d² − (y₁ − y₂)², so k = x₂ ± √(…)', 2: 'B = 2M − A', 3: 'Third vertex = 3G − (A + B)', 4: 'P = (m·B + n·A)/(m + n)', 5: 'x-axis: −y₁ : y₂; y-axis: −x₁ : x₂',
    6: 'Ratio = −L(A) : L(B)', 7: 'D = A + C − B', 8: 'Shift a vertex to the origin: Area = ½|x₁y₂ − x₂y₁|', 9: 'Equal slopes: (y₂ − y₁)/(x₂ − x₁) = (y₃ − y₁)/(x₃ − x₁)',
    10: 'Shoelace: ½|Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ)|', 11: 'm = −a/b', 15: 'ax + by = c: x-intercept c/a, y-intercept c/b', 16: 'Area = ½ × |p₁ − p₂| × |y₀|',
    18: 'Parallel: a₁/a₂ = b₁/b₂; perpendicular: a₁a₂ + b₁b₂ = 0', 19: 'Parallel: ax + by = ax₀ + by₀; perpendicular: bx − ay = bx₀ − ay₀', 20: 'p = |ax₀ + by₀ + c|/√(a² + b²)',
    21: 'Substitute each option in both equations', 22: 'x-axis (x, −y); y-axis (−x, y); y = x (y, x); x = a (2a − x, y)', 23: 'Image = P − [2L(P)/(a² + b²)](a, b); foot uses 1 instead of 2',
    24: 'Equate squared distances; the x² terms cancel', 25: '(x₂ − x₁)x + (y₂ − y₁)y = (x₂² + y₂² − x₁² − y₁²)/2', 26: 'Distance from x-axis = |y|, from y-axis = |x|',
    27: 'Compare squared sides: a² + b² = c² gives a right angle', 28: 'Circumcentre = midpoint of hypotenuse; orthocentre = right-angle vertex',
  };
  notes.patterns.forEach((p, i) => { if (!p.shortcut && SC[i]) p.shortcut = SC[i]; });
  const NX = {
    0: gfig({ pts: [[-2, 3, 'A(−2, 3)'], [6, -3, 'B(6, −3)']], segs: [[[-2, 3], [6, -3], { accent: true }, '?'], [[-2, 3], [-2, -3], { dash: true, w: 1.5 }], [[-2, -3], [6, -3], { dash: true, w: 1.5 }]] }),
    2: gfig({ pts: [[5, 3, 'A(5, 3)'], [2, -1, 'M(2, −1)', { acc: false }], [-1, -5, 'B(?)']], segs: [[[5, 3], [-1, -5]]] }),
    7: gfig({ pts: [[1, 2, 'A(1, 2)'], [4, 3, 'B(4, 3)'], [6, 6, 'C(6, 6)'], [3, 5, 'D(?)']], segs: [[[1, 2], [4, 3]], [[4, 3], [6, 6]], [[6, 6], [3, 5], { dash: true, w: 1.6 }], [[3, 5], [1, 2], { dash: true, w: 1.6 }]] }),
    14: gfig({ polys: [[[[0, 0], [4, 0], [0, 6]]]], lines: [[3, 2, -12, '3x + 2y = 12', { accent: true }]], caps: ['Area = ?'] }),
    16: gfig({ lines: [[2, 5, -12, '2x + 5y = 12'], [1, 1, -3, 'x + y = 3']], polys: [[[[3, 0], [6, 0], [1, 2]]]], caps: ['Area = ?'] }),
    17: gfig({ lines: [[1, -1, 0, 'y = x'], [1, 1, 0, 'y = −x'], [0, 1, -5, 'y = 5']], polys: [[[[0, 0], [5, 5], [-5, 5]]]], caps: ['Area = ?'] }),
    22: GF.reflect(3, 3, -5, 0, 0),
    24: gfig({ pts: [[2, 3, 'A(2, 3)'], [6, 1, 'B(6, 1)'], [3, 0, '?']], segs: [[[2, 3], [3, 0], { dash: true, w: 1.6 }], [[6, 1], [3, 0], { dash: true, w: 1.6 }]] }),
    28: gfig({ polys: [[[[0, 0], [8, 0], [0, 6]]]], pts: [[8, 0, '(8, 0)'], [0, 6, '(0, 6)'], [4, 3, '?']], rights: [[[0, 0], [1, 0], [0, 1]]] }),
  };
  for (const [i, fg] of Object.entries(NX)) notes.patterns[i].ex.fig = fg;
  notes.patterns.push({
    name: 'x = a, y = b রেখা দিয়ে ঘেরা আয়ত', identify: 'দেখলেই বুঝবে: "region enclosed by the graphs of x = −3, x = 2, y = 1 and y = 5" বা অক্ষ দুটোসহ x = a, y = b।',
    method: ['x = ধ্রুবক রেখা দুটো উল্লম্ব, y = ধ্রুবক রেখা দুটো অনুভূমিক — মিলে আয়ত', 'দৈর্ঘ্য = দুই x-মানের পার্থক্য, প্রস্থ = দুই y-মানের পার্থক্য', 'ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ'],
    shortcut: 'Area = |a₂ − a₁| × |b₂ − b₁|', trap: 'ঋণাত্মক মানে পার্থক্য নিতে চিহ্ন ভুল (2 − (−3) = 5, 1 নয়)।',
    ex: { q: 'x = −3, x = 2, y = 1, y = 5 দিয়ে ঘেরা অংশ?', steps: ['দৈর্ঘ্য = 2 − (−3) = 5', 'প্রস্থ = 5 − 1 = 4', 'ক্ষেত্রফল = 20 বর্গ একক'], fig: gfig({ lines: [[1, 0, 3, 'x = −3'], [1, 0, -2, 'x = 2'], [0, 1, -1, ''], [0, 1, -5, '']], polys: [[[[-3, 1], [2, 1], [2, 5], [-3, 5]]]], caps: ['Area = ?'] }) },
    types: ['trilines'],
  });
}

export default { id: 'coord', icon: '⌖', en: 'Coordinate Geometry', bn: 'স্থানাঙ্ক জ্যামিতি', color: '#0f766e', types, lessons, calcs, notes };
