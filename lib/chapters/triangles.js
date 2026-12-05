import { ri, pick, gcd, fmt as f, mk, mkS, shuffle } from '../util.js';
import { svg, fit, polar, line, poly, circle, dot, text, vlabel, centroid, seglabel, angle, right, ticks, divide, foot } from '../fig.js';

// ---------- figure helpers (math coords, y up) ----------
const D2R = Math.PI / 180;
// B = (0,0), C = (a,0), A above — from the three sides a = BC, b = CA, c = AB
const triS = (a, b, c) => { const x = (c * c + a * a - b * b) / (2 * a); return { A: [x, Math.sqrt(Math.max(c * c - x * x, 1e-4))], B: [0, 0], C: [a, 0] }; };
// from the angles at B and C (degrees), BC = 1
const triA = (B, C) => { const c = Math.sin(C * D2R) / Math.sin((180 - B - C) * D2R); return { A: [c * Math.cos(B * D2R), c * Math.sin(B * D2R)], B: [0, 0], C: [1, 0] }; };
const lerp = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
const mid = (P, Q) => lerp(P, Q, 0.5);
const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
const meet = (P1, P2, P3, P4) => {
  const d = (P1[0] - P2[0]) * (P3[1] - P4[1]) - (P1[1] - P2[1]) * (P3[0] - P4[0]);
  const a = P1[0] * P2[1] - P1[1] * P2[0], b = P3[0] * P4[1] - P3[1] * P4[0];
  return [(a * (P3[0] - P4[0]) - (P1[0] - P2[0]) * b) / d, (a * (P3[1] - P4[1]) - (P1[1] - P2[1]) * b) / d];
};
const wsum = (T, w) => { const s = w[0] + w[1] + w[2]; return [(w[0] * T.A[0] + w[1] * T.B[0] + w[2] * T.C[0]) / s, (w[0] * T.A[1] + w[1] * T.B[1] + w[2] * T.C[1]) / s]; };
const sides = (T) => [dist(T.B, T.C), dist(T.C, T.A), dist(T.A, T.B)];
const incentre = (T) => wsum(T, sides(T));
const excentreA = (T) => { const [a, b, c] = sides(T); return wsum(T, [-a, b, c]); };
const orthoc = (T) => meet(T.A, foot(T.A, T.B, T.C), T.B, foot(T.B, T.C, T.A));
const circumc = (T) => meet(mid(T.B, T.C), [mid(T.B, T.C)[0] - (T.C[1] - T.B[1]), mid(T.B, T.C)[1] + (T.C[0] - T.B[0])], mid(T.C, T.A), [mid(T.C, T.A)[0] - (T.A[1] - T.C[1]), mid(T.C, T.A)[1] + (T.A[0] - T.C[0])]);
const inradius = (T) => { const [a, b, c] = sides(T), s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)) / s; };
const dg = (x) => `${f(x)}°`;
const cm = (x) => `${f(x)} cm`;
const rename = (T, nm) => ({ [nm[0]]: T.A, [nm[1]]: T.B, [nm[2]]: T.C });

/**
 * Draw a figure from named math points. Names starting with '_' are helpers (not labelled).
 * o: poly [[names] | {p, fill, dash}], seg [[P, Q, opts]], ang [[V, A, B, label, opts]], rt [[V, A, B]],
 *    sl [[P, Q, label, opts]], tk [[P, Q, n]], dot [names], circ [[centre, rMath, opts]], txt [[[x, y], s, opts]],
 *    off {name: [dx, dy]}, hide [names], extra [[x, y]], label
 */
function scene(P, o = {}) {
  const top = (o.txt || []).filter((t) => t[0][1] < 50).length * 20;
  const S = fit(P, { extra: o.extra || [], pad: o.pad || 40, w: 360, h: 260 - top });
  for (const n of Object.keys(P)) S[n] = [Math.round((S[n][0] + 20) * 10) / 10, Math.round((S[n][1] + top) * 10) / 10];
  const g = (n) => (typeof n === 'string' ? S[n] : n);
  const lab = Object.keys(P).filter((n) => n[0] !== '_' && !(o.hide || []).includes(n));
  const cen = centroid((o.cen || (lab.length ? lab : Object.keys(P))).map(g));
  const b = [];
  for (const c of o.circ || []) b.push(circle(g(c[0]), c[1] * S.k, c[2] || {}));
  for (const p of o.poly || []) { const q = Array.isArray(p) ? { p } : p; b.push(poly(q.p.map(g), q)); }
  for (const s of o.seg || []) b.push(line(g(s[0]), g(s[1]), s[2] || {}));
  for (const s of o.tk || []) b.push(ticks(g(s[0]), g(s[1]), s[2] || 1));
  for (const s of o.rt || []) b.push(right(g(s[0]), g(s[1]), g(s[2])));
  for (const s of o.ang || []) {
    const V = g(s[0]), A = g(s[1]), B = g(s[2]), op = { ...(s[4] || {}) };
    let th = Math.abs(Math.atan2(A[1] - V[1], A[0] - V[0]) - Math.atan2(B[1] - V[1], B[0] - V[0]));
    if (th > Math.PI) th = 2 * Math.PI - th;
    const r = op.r || 24, need = Math.min(72, (s[3] && s[3].length > 2 ? 13 : 9) / Math.sin(Math.max(th, 0.05) / 2));
    if (op.lr == null && need > r + 13) op.lr = need - r;
    b.push(angle(V, A, B, s[3] || '', op));
  }
  for (const s of o.sl || []) {
    const G = (o.groups || []).find((q) => q.includes(s[0]) && q.includes(s[1]));
    const op = { away: G ? centroid(G.map(g)) : cen, ...(s[3] || {}) };
    if (typeof op.away === 'string') op.away = g(op.away);
    if (/\?/.test(s[2])) op.accent = true;
    b.push(seglabel(g(s[0]), g(s[1]), s[2], op));
  }
  for (const n of o.dot || []) b.push(dot(g(n)));
  for (const n of lab) {
    const d = o.off?.[n], G = (o.groups || []).find((q) => q.includes(n));
    b.push(d ? text([S[n][0] + d[0], S[n][1] + d[1]], n, { bold: true }) : vlabel(S[n], n, G ? centroid(G.map(g)) : cen));
  }
  for (const t of o.txt || []) b.push(text(t[0], t[1], { size: 14, ...(t[2] || {}) }));
  return svg(b, o.label || 'figure');
}
/** Triangle T {A,B,C} drawn with names nm, angle labels al [A,B,C], side labels s [BC, CA, AB]; other scene opts pass through. */
function triFig(T, o = {}) {
  const nm = o.nm || ['A', 'B', 'C'], al = o.al || [], s = o.s || [];
  const P = { [nm[0]]: T.A, [nm[1]]: T.B, [nm[2]]: T.C, ...(o.P || {}) };
  const ang = [], sl = [];
  if (al[0]) ang.push([nm[0], nm[1], nm[2], al[0]]);
  if (al[1]) ang.push([nm[1], nm[2], nm[0], al[1]]);
  if (al[2]) ang.push([nm[2], nm[0], nm[1], al[2]]);
  if (s[0]) sl.push([nm[1], nm[2], s[0]]);
  if (s[1]) sl.push([nm[2], nm[0], s[1]]);
  if (s[2]) sl.push([nm[0], nm[1], s[2]]);
  return scene(P, { poly: [[nm[0], nm[1], nm[2]]], cen: [nm[0], nm[1], nm[2]], ...o, ang: [...ang, ...(o.ang || [])], sl: [...sl, ...(o.sl || [])] });
}
// triangle with ∠B = B and exterior ∠ACD = X (BC produced to D); al = [∠A, ∠B, ∠ACD] labels
const extFig = (B, X, al) => triFig(triA(B, 180 - X), { P: { D: [1.5, 0] }, seg: [['C', 'D']], al: [al[0], al[1], ''], ang: [['C', 'D', 'A', al[2], { r: 20 }]], off: { C: [-3, 16], D: [0, 16], B: [-6, 14] }, label: 'triangle ABC with BC produced to D' });
// vertices for angles [a0, a1, a2] (cyclic), the largest angle on top — returns {A,B,C} in the given order
const triTop = (g3) => {
  const i = g3.indexOf(Math.max(...g3)), j = (i + 1) % 3, k = (i + 2) % 3, T = triA(g3[j], g3[k]), R = [];
  R[i] = T.A; R[j] = T.B; R[k] = T.C;
  return { A: R[0], B: R[1], C: R[2] };
};
// screen offset (px) for a label placed along the bisector of rays V→P and V→Q (math coords)
const bis = (V, P, Q, d = 16) => {
  const u = (X) => { const L = dist(V, X) || 1; return [(X[0] - V[0]) / L, (X[1] - V[1]) / L]; };
  const a = u(P), c = u(Q); let x = a[0] + c[0], y = a[1] + c[1]; const L = Math.hypot(x, y) || 1;
  x /= L; y /= L;
  return [d * x, -d * y];
};
// equilateral triangle with optional incircle ('in'), circumcircle ('circ') or altitude ('h'); lab = label on that radius/altitude
function equiFig(kind, side, lab, nt) {
  const r3 = Math.sqrt(3), O = [0.5, r3 / 6], Pt = { A: [0.5, r3 / 2], B: [0, 0], C: [1, 0], O, _D: [0.5, 0] };
  const o = { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], tk: [['A', 'B'], ['B', 'C'], ['C', 'A']], sl: [], seg: [], circ: [], rt: [], extra: [], off: {}, label: 'equilateral triangle ABC' };
  if (side) o.sl.push(['B', 'C', side, { d: 14 }]);
  if (kind === 'in') { o.circ.push(['O', r3 / 6, { accent: true }]); o.seg.push(['O', '_D', { accent: true }]); o.sl.push(['O', '_D', lab, { away: 'C', accent: lab === '?' }]); o.off.O = [12, -6]; }
  else if (kind === 'circ') { const R = r3 / 3; o.circ.push(['O', R, { accent: true }]); o.extra = [[0.5 - R, O[1]], [0.5 + R, O[1]], [0.5, O[1] - R], [0.5, O[1] + R]]; o.seg.push(['O', 'C', { accent: true }]); o.sl.push(['O', 'C', lab, { away: 'B', accent: lab === '?' }]); o.off.O = [-4, 15]; }
  else if (kind === 'h') { delete Pt.O; Pt.D = [0.5, 0]; o.seg.push(['A', 'D', { dash: true, accent: true }]); o.rt.push(['D', 'C', 'A']); o.sl.push(['A', 'D', lab, { away: 'B', accent: lab === '?' }]); o.off.D = [0, 15]; o.sl[0] = ['B', 'D', side ? '' : '', {}]; if (side) o.txt = [note(`side = ${side}`)]; }
  else delete Pt.O;
  if (kind === 'h' && side) o.sl = o.sl.filter((x) => x[2]);
  if (nt) o.txt = [note(nt)];
  return scene(Pt, o);
}
// △ABC with D on AB, E on AC, AD : AB = t (DE ∥ BC); sl = [[P, Q, label]]
const bptFig = (t, sl, o = {}) => { const T = triA(62, 54); return scene({ ...T, D: lerp(T.A, T.B, t), E: lerp(T.A, T.C, t) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['D', 'E', { accent: true }]], sl, off: { D: [-15, -8], E: [15, -8] }, ...o, label: 'triangle ABC with DE parallel to BC' }); };
// △ABC with ∠A = Ag, ∠B = Bg and a centre X ('I' incentre, 'H' orthocentre, 'O' circumcentre, 'E' excentre opp. A)
function centreFig(Ag, Bg, kind, o = {}) {
  const T = triA(Bg, 180 - Ag - Bg), nmX = o.nmX || { I: 'I', H: 'H', O: 'O', E: 'O' }[kind];
  const X = { I: incentre, H: orthoc, O: circumc, E: excentreA }[kind](T), Pt = { ...T, [nmX]: X };
  const seg = [['B', nmX, { accent: true }], ['C', nmX, { accent: true }]], circ = [], extra = [];
  if (kind === 'O') { const R = dist(X, T.A); circ.push([nmX, R, { dash: true }]); extra.push([X[0] - R, X[1] - R], [X[0] + R, X[1] + R]); }
  if (kind === 'H') { Pt._f1 = foot(T.B, T.C, T.A); Pt._f2 = foot(T.C, T.A, T.B); seg.push(['A', nmX, { dash: true }], [nmX, '_f1', { dash: true }], [nmX, '_f2', { dash: true }]); }
  if (kind === 'I') seg.push(['A', nmX, { dash: true }]);
  if (kind === 'E') { Pt._b = lerp(T.A, T.B, 1.45); Pt._c = lerp(T.A, T.C, 1.45); seg.push(['B', '_b', { dash: true }], ['C', '_c', { dash: true }]); }
  if (o.both) { Pt.H = orthoc(T); seg.push(['B', 'H', { dash: true }], ['C', 'H', { dash: true }]); }
  const ang = [], al = o.al || [];
  if (al[0]) ang.push(['A', 'B', 'C', al[0]]);
  if (al[1]) ang.push(['B', 'C', 'A', al[1]]);
  if (al[2]) ang.push(['C', 'A', 'B', al[2]]);
  if (o.ax) ang.push([nmX, 'B', 'C', o.ax, { r: 18 }]);
  if (o.both && o.ah) ang.push(['H', 'B', 'C', o.ah, { r: 18 }]);
  return scene(Pt, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg, circ, extra, ang: [...ang, ...(o.ang || [])], dot: [nmX, ...(o.both ? ['H'] : [])], txt: o.txt || [], off: o.off, label: o.label || 'triangle with a centre' });
}
// corner note in accent colour (top-left)
const note = (s) => [[10, 18], s, { anchor: 'start', accent: true }];
const note2 = (s) => [[10, 38], s, { anchor: 'start', accent: true }];

/** Regular polygon. full: whole n-gon (n ≤ 16 drawn to scale) ; otherwise 3 consecutive vertices + dashed stubs (n not countable). */
function ngon(n, o = {}) {
  const m = o.full ? Math.min(n, 16) : Math.max(5, Math.min(n, 12)), st = 360 / m, P = {};
  if (o.full) {
    for (let k = 0; k < m; k++) P['_' + k] = polar([0, 0], 1, -90 - st / 2 + k * st);
    const V = Object.keys(P);
    const parts = { poly: [V], ang: [], seg: [], txt: (o.txt || []).map((t, i) => (i ? note2(t) : note(t))), hide: V };
    if (o.mark === 'int') parts.ang.push([V[1], V[0], V[2], o.lab || '?', { r: 20 }]);
    if (o.mark === 'ext') { P._x = lerp(P[V[0]], P[V[1]], 1.45); parts.seg.push([V[1], '_x', { dash: true }]); parts.ang.push([V[1], '_x', V[2], o.lab || '?', { r: 20 }]); }
    if (o.diag) for (let k = 2; k < Math.min(m - 1, 2 + o.diag); k++) parts.seg.push([V[0], V[k], { dash: true, accent: true }]);
    return scene(P, { ...parts, label: o.label || `regular polygon with ${n} sides` });
  }
  const a = (k) => polar([0, 0], 1, -90 - st + k * st);
  Object.assign(P, { _a: a(-1), _0: a(0), _1: a(1), _2: a(2), _b: a(3) });
  P._s0 = lerp(P._0, P._a, 0.55); P._s3 = lerp(P._2, P._b, 0.55); P._x = lerp(P._1, P._2, 1.6);
  const parts = { seg: [['_0', '_1'], ['_1', '_2'], ['_0', '_s0', { dash: true }], ['_2', '_s3', { dash: true }]], ang: [], txt: (o.txt || []).map((t, i) => (i ? note2(t) : note(t))) };
  if (o.mark === 'int' || o.mark === 'both') parts.ang.push(['_1', '_0', '_2', o.lab || '?', { r: 22 }]);
  if (o.mark === 'ext' || o.mark === 'both') { parts.seg.push(['_2', '_x', { dash: true }]); parts.ang.push(['_2', '_x', '_s3', o.mark === 'both' ? o.lab2 || '?' : o.lab || '?', { r: 22 }]); }
  delete P._a; delete P._b;
  return scene(P, { ...parts, pad: 44, label: o.label || 'part of a regular polygon' });
}

const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61], [28, 45, 53]];
const trip = (max = 60) => {
  let t, k;
  do { t = pick(TRIP); k = ri(1, 6); } while (t[2] * k > max);
  return { t, k, s: t.map((v) => v * k) };
};
// integer-area triangles [a, b, c, area]
const HERON = [[13, 14, 15, 84], [5, 12, 13, 30], [9, 10, 17, 36], [10, 13, 13, 60], [7, 15, 20, 42], [13, 20, 21, 126], [11, 13, 20, 66], [5, 5, 6, 12], [5, 5, 8, 12], [10, 17, 21, 84], [6, 25, 29, 60], [17, 25, 28, 210], [3, 4, 5, 6], [8, 15, 17, 60], [13, 13, 24, 60], [12, 17, 25, 90]];
const NICE = [3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60, 72, 80, 90, 120];
const PW = [['a regular polygon with ${n} sides', '${n}টি বাহুবিশিষ্ট সুষম বহুভুজ'], ['a regular ${n}-sided figure', 'একটি সুষম ${n}-বাহু চিত্র'], ['a floor tile shaped as a regular polygon of ${n} sides', '${n} বাহুর সুষম বহুভুজ আকারের একটি টালি']];
const pw = (n) => pick(PW).map((x) => x.replace('${n}', n));
const r3 = (c) => (c === 1 ? '' : c) + '√3 cm²';
const clean = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const sur = (c, q, u = ' cm') => (q === 1 ? `${f(c)}${u}` : `${c === 1 ? '' : f(c)}√${q}${u}`);

// triangles with integer median AD: [BC, CA, AB, AD]
const MED = [];
for (let a = 4; a <= 30; a += 2) for (let b = 3; b <= 30; b++) for (let c = b + 1; c <= 30; c++) {
  if (a >= b + c || b >= a + c || c >= a + b) continue;
  const m2 = (2 * b * b + 2 * c * c - a * a) / 4, m = Math.round(Math.sqrt(m2));
  if (m * m === m2 && m > 0) MED.push([a, b, c, m]);
}
const triCount = (p, scalene) => {
  let n = 0;
  const rows = [];
  for (let c = Math.ceil(p / 3); c < p / 2; c++) {
    const list = [];
    for (let b = Math.ceil((p - c) / 2); b <= c; b++) {
      const a = p - b - c;
      if (a < 1 || a > b || a + b <= c) continue;
      if (scalene && (a === b || b === c)) continue;
      list.push(`(${a}, ${b}, ${c})`);
    }
    if (list.length) rows.push(`c = ${c}: ${list.join(', ')}`);
    n += list.length;
  }
  return { n, rows };
};

/**
 * Full worked explanation ("📖 বুঝিয়ে সমাধান") from the question's own values.
 * g: given, q: what to find, r: rule + why, s: [step lines], a: exact answer string, c: check, m: common mistake, x: optional shortcut
 */
const XP = ({ g, q, r, s, a, c, m, x }) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${g}`,
  `🎯 আমাদের বের করতে হবে: ${q}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${r}`,
  ...s.map((t, i) => `✏️ ধাপ ${i + 1}: ${t}`),
  `✅ উত্তর: ${a}`,
  `🔍 মিলিয়ে দেখি: ${c}`,
  `⚠️ সাধারণ ভুল: ${m}`,
  ...(x ? [`⚡ দ্রুত উপায়: ${x}`] : []),
];

const types = [
  {
    id: 'sum', lvl: 1, bn: 'ত্রিভুজের তৃতীয় কোণ',
    gen() {
      if (Math.random() < 0.4) {
        const R = pick([[1, 2, 3], [2, 3, 4], [1, 3, 5], [3, 4, 5], [2, 3, 5], [1, 4, 7], [2, 5, 8], [4, 5, 6], [3, 5, 7], [5, 6, 7], [1, 1, 4], [2, 2, 5], [3, 3, 4], [2, 7, 9], [4, 7, 9], [5, 7, 8], [7, 8, 9], [1, 2, 6]]);
        const S = R[0] + R[1] + R[2];
        const u = 180 / S;
        if (!Number.isInteger(u)) return this.gen();
        const big = Math.random() < 0.6, pos = big ? 2 : 0;
        return mk({
          en: `The angles of a triangle are in the ratio ${R.join(' : ')}. Find the ${big ? 'largest' : 'smallest'} angle.`,
          bn: `একটি ত্রিভুজের কোণগুলোর অনুপাত ${R.join(' : ')}। ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোণটি কত?`,
          ans: R[pos] * u, unit: '°', wrong: [R[2 - pos] * u, R[1] * u, R[pos] * 10],
          steps: [`মোট ভাগ = ${R.join(' + ')} = ${S}`, `1 ভাগ = 180° ÷ ${S} = ${f(u)}°`, `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} = ${R[pos]} × ${f(u)}° = ${f(R[pos] * u)}°`],
          trick: `এক লাইনে: (180 ÷ ${S}) × ${R[pos]}। অপশনে উত্তর ${R[pos]}-এর গুণিতক এবং তিন কোণ মিলে 180 — এভাবেই মিলিয়ে নাও।`,
          explain: XP({
            g: `ত্রিভুজের তিনটি কোণের অনুপাত ${R.join(' : ')}, মানে কোণগুলো ${R[0]}x, ${R[1]}x আর ${R[2]}x — একটা সাধারণ "ভাগ" x দিয়ে লেখা যায়।`,
            q: `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোণ, অর্থাৎ ${R[pos]}x-এর মান।`,
            r: `যে কোনো ত্রিভুজের তিন কোণের যোগফল সবসময় 180°। Formula: ∠A + ∠B + ∠C = 180°। তাই সব ভাগ যোগ করে 180-র সমান বসালেই এক ভাগের মান পাওয়া যায় — ঠিক যেমন 180 টাকা ${S} ভাগে ভাগ করা।`,
            s: [`তিন কোণ যোগ করি: ${R[0]}x + ${R[1]}x + ${R[2]}x = ${S}x।`, `${S}x = 180°, কারণ তিন কোণের যোগফল 180°।`, `x = 180 ÷ ${S} = ${f(u)}°, এটাই এক ভাগের মান।`, `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোণ = ${R[pos]}x = ${R[pos]} × ${f(u)} = ${f(R[pos] * u)}°।`],
            a: `${f(R[pos] * u)}°`,
            c: `তিনটে কোণ ${R.map((r) => f(r * u) + '°').join(', ')} — যোগ করলে ${R.map((r) => f(r * u)).join(' + ')} = 180° ✓`,
            m: `অনেকে ভাগের মান x বের না করেই ${R[pos]} × 10 = ${R[pos] * 10}° লেখে, বা ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'}-এর বদলে উল্টো কোণ (${f(R[2 - pos] * u)}°) নিয়ে ফেলে — প্রশ্নে কোনটা চাওয়া আছে আবার পড়ো।`,
            x: `সরাসরি 180 × ${R[pos]}/${S} = ${f(R[pos] * u)}°।`,
          }),
          fig: triFig(triTop(R.map((r) => r * u)), { al: R.map((r) => `${r}x`), txt: [note(big ? 'largest ∠ = ?' : 'smallest ∠ = ?')], label: `triangle with angles in ratio ${R.join(':')}` }),
        });
      }
      let A, B;
      do { A = ri(20, 110); B = ri(20, 110); } while (A + B >= 170);
      const C = 180 - A - B, nm = pick([['ABC', 'A', 'B', 'C'], ['PQR', 'P', 'Q', 'R'], ['XYZ', 'X', 'Y', 'Z']]);
      return mk({
        en: `In a triangle ${nm[0]}, ∠${nm[1]} = ${A}° and ∠${nm[2]} = ${B}°. Find ∠${nm[3]}.`, bn: `ত্রিভুজ ${nm[0]}-তে ∠${nm[1]} = ${A}° এবং ∠${nm[2]} = ${B}°। ∠${nm[3]} কত?`,
        ans: C, unit: '°', wrong: [A + B, 180 - A, 180 - B],
        steps: ['ত্রিভুজের তিন কোণের যোগফল = 180°', `∠${nm[3]} = 180° − (${A}° + ${B}°)`, `= 180° − ${A + B}° = ${C}°`],
        trick: `মনে মনে: ${A} + ${B} = ${A + B}, 180 − ${A + B} = ${C} — শেষ অঙ্ক মিলিয়ে অপশন বাছো।`,
        explain: XP({
          g: `ত্রিভুজ ${nm[0]}-র দুটি কোণ: ∠${nm[1]} = ${A}° আর ∠${nm[2]} = ${B}°।`,
          q: `তৃতীয় কোণ ∠${nm[3]}।`,
          r: `ত্রিভুজের তিন কোণের যোগফল সবসময় 180° (Angle sum property: ∠${nm[1]} + ∠${nm[2]} + ∠${nm[3]} = 180°)। দুটো কোণ জানা থাকলে 180 থেকে তাদের যোগফল বাদ দিলেই বাকি কোণটা পাওয়া যায়।`,
          s: [`জানা দুটি কোণ যোগ করি: ${A}° + ${B}° = ${A + B}°।`, `এখন 180° থেকে এই যোগফল বাদ দিই, কারণ তিনটে মিলে 180° হতেই হবে: 180° − ${A + B}° = ${C}°।`, `অতএব ∠${nm[3]} = ${C}°।`],
          a: `${C}°`,
          c: `${A}° + ${B}° + ${C}° = 180° ✓`,
          m: `${A + B}° (শুধু দুটো কোণ যোগ করে থেমে যাওয়া) বা 180° − ${A}° = ${180 - A}° (একটা কোণ বাদ দিতে ভুলে যাওয়া) — দুটোই ভুল; দুটো জানা কোণের যোগফলই 180 থেকে বাদ দিতে হবে।`,
        }),
        fig: triFig(triTop([A, B, C]), { nm: nm.slice(1), al: [dg(A), dg(B), '?'], label: `triangle ${nm[0]}` }),
      });
    },
  },
  {
    id: 'ext', lvl: 1, bn: 'বহিঃস্থ কোণ',
    gen() {
      let A, B;
      do { A = ri(25, 95); B = ri(25, 95); } while (A + B >= 170 || A === B);
      const X = A + B;
      if (Math.random() < 0.35) {
        const p = ri(1, 4), q = ri(p + 1, 6), u = X / (p + q);
        if (!Number.isInteger(u)) return this.gen();
        return mk({
          en: `Side BC of triangle ABC is produced to D. If ∠ACD = ${X}° and ∠A : ∠B = ${p} : ${q}, find ∠B.`,
          bn: `ত্রিভুজ ABC-র BC বাহুকে D পর্যন্ত বাড়ানো হলো। ∠ACD = ${X}° এবং ∠A : ∠B = ${p} : ${q} হলে ∠B কত?`,
          ans: q * u, unit: '°', wrong: [p * u, 180 - X, (180 * q) / (p + q)],
          steps: ['∠ACD = ∠A + ∠B (বহিঃস্থ কোণ)', `${p + q} ভাগ = ${X}° → 1 ভাগ = ${f(u)}°`, `∠B = ${q} × ${f(u)}° = ${f(q * u)}°`],
          trick: `সরাসরি: ∠B = ${X} × ${q}/${p + q} — বহিঃস্থ কোণকেই অনুপাতে ভাগ করো, 180-কে নয়।`,
          explain: XP({
            g: `BC বাহুকে D পর্যন্ত বাড়ানো হয়েছে, তাই ∠ACD = ${X}° হলো C বিন্দুর বহিঃস্থ কোণ। আর ∠A : ∠B = ${p} : ${q}, মানে ∠A = ${p}x, ∠B = ${q}x।`,
            q: `∠B, অর্থাৎ ${q}x-এর মান।`,
            r: `Exterior angle theorem: বহিঃস্থ কোণ = বিপরীত দুই অন্তঃস্থ কোণের যোগফল, তাই ∠ACD = ∠A + ∠B। কারণ ∠ACB + ∠ACD = 180° (সরলরেখা) আবার ∠A + ∠B + ∠ACB = 180° — দুটো তুলনা করলেই ∠ACD = ∠A + ∠B।`,
            s: [`∠A + ∠B = ∠ACD লিখি: ${p}x + ${q}x = ${X}°।`, `${p + q}x = ${X}°, তাই x = ${X} ÷ ${p + q} = ${f(u)}°।`, `∠B = ${q}x = ${q} × ${f(u)} = ${f(q * u)}°।`],
            a: `${f(q * u)}°`,
            c: `∠A = ${p} × ${f(u)} = ${f(p * u)}°, ∠B = ${f(q * u)}° — যোগফল ${f(p * u)} + ${f(q * u)} = ${X}° = ∠ACD ✓`,
            m: `অনেকে 180°-কে ${p} : ${q}-এ ভাগ করে ${f((180 * q) / (p + q))}° লেখে — ভুল, কারণ ∠A + ∠B = 180° নয়, ∠A + ∠B = বহিঃস্থ কোণ ${X}°।`,
            x: `∠B = ${X} × ${q}/${p + q} = ${f(q * u)}°।`,
          }),
          fig: extFig(q * u, X, [`${p}x`, '?', dg(X)]),
        });
      }
      return mk({
        en: `In triangle ABC, side BC is produced to D. If ∠ACD = ${X}° and ∠A = ${A}°, find ∠B.`,
        bn: `ত্রিভুজ ABC-র BC বাহুকে D পর্যন্ত বাড়ানো হলো। ∠ACD = ${X}° এবং ∠A = ${A}° হলে ∠B কত?`,
        ans: B, unit: '°', wrong: [180 - X, 180 - X + A, 180 - A],
        steps: ['বহিঃস্থ কোণ = বিপরীত দুই অন্তঃস্থ কোণের যোগফল', '∠ACD = ∠A + ∠B', `${X}° = ${A}° + ∠B`, `∠B = ${X}° − ${A}° = ${B}°`],
        trick: `এক ধাপ: ∠B = বহিঃস্থ − ∠A = ${X} − ${A}; ∠ACB বের করার দরকার নেই।`,
        explain: XP({
          g: `ত্রিভুজ ABC-র BC বাহু D পর্যন্ত বাড়ানো, তাই ∠ACD = ${X}° হলো বহিঃস্থ কোণ। আর ∠A = ${A}°।`,
          q: `∠B।`,
          r: `Exterior angle theorem: ∠ACD = ∠A + ∠B (বহিঃস্থ কোণ = বিপরীত দুই অন্তঃস্থ কোণের যোগফল)। কারণ ∠ACB = 180° − ${X}° (সরলরেখায় রৈখিক জোড়), আবার ∠A + ∠B = 180° − ∠ACB — তাই ∠A + ∠B = ${X}°।`,
          s: [`∠ACD = ∠A + ∠B বসাই: ${X}° = ${A}° + ∠B।`, `∠B = ${X}° − ${A}° = ${B}°।`, `অন্যভাবে মিলাতে: ∠ACB = 180° − ${X}° = ${180 - X}°, আর 180° − ${A}° − ${180 - X}° = ${B}° — একই উত্তর।`],
          a: `${B}°`,
          c: `${A}° + ${B}° = ${X}° = ∠ACD ✓, আর তিন কোণ ${A} + ${B} + ${180 - X} = 180° ✓`,
          m: `180° − ${X}° = ${180 - X}° লেখা — ওটা ∠ACB (C-র ভেতরের কোণ), ∠B নয়। ∠B পেতে বহিঃস্থ কোণ থেকে ∠A বাদ দিতে হবে।`,
        }),
        fig: extFig(B, X, [dg(A), '?', dg(X)]),
      });
    },
  },
  {
    id: 'parallel', lvl: 1, bn: 'সমান্তরাল রেখা ও ছেদক',
    gen() {
      const mode = pick(['alt', 'corr', 'coint', 'ratio', 'zig', 'zig2', 'rev']);
      let x;
      do { x = ri(35, 145); } while (x === 90);
      // transversal figure: AB (top) ∥ CD (bottom), cuts at P, Q with ∠APQ = t
      const tfig = (t, marks, extra = {}) => {
        const k = 1 / Math.tan(t * D2R) / 2, P0 = [1.6 + k, 1], Q0 = [1.6 - k, 0], L = dist(P0, Q0), u = [(P0[0] - Q0[0]) / L, (P0[1] - Q0[1]) / L];
        const Pt = { A: [0, 1], B: [3.2, 1], C: [0, 0], D: [3.2, 0], P: P0, Q: Q0, E: [P0[0] + u[0] * 0.45, P0[1] + u[1] * 0.45], F: [Q0[0] - u[0] * 0.45, Q0[1] - u[1] * 0.45] };
        return scene(Pt, { seg: [['A', 'B'], ['C', 'D'], ['E', 'F', { accent: true }]], ang: marks, off: { P: bis(P0, Pt.B, Q0), Q: bis(Q0, Pt.C, Pt.F), E: [0, -12], F: [0, 13] }, hide: extra.hide || [], txt: extra.txt || [], label: 'AB parallel to CD cut by transversal EF' });
      };
      if (mode === 'ratio') {
        const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [4, 5], [2, 7], [1, 8], [7, 8], [5, 7], [1, 11], [5, 13], [7, 11], [3, 7], [4, 11], [11, 13], [1, 9], [3, 17]]);
        const u = 180 / (p + q), big = Math.random() < 0.5;
        return mk({
          en: `Two parallel lines are cut by a transversal. Two interior angles on the same side of the transversal are in the ratio ${p} : ${q}. Find the ${big ? 'larger' : 'smaller'} angle.`,
          bn: `দুটি সমান্তরাল রেখাকে একটি ছেদক কেটেছে। ছেদকের একই পাশের দুটি অন্তঃস্থ কোণের অনুপাত ${p} : ${q}। ${big ? 'বড়' : 'ছোট'} কোণটি কত?`,
          ans: (big ? q : p) * u, unit: '°', wrong: [(big ? p : q) * u, (360 * (big ? q : p)) / (p + q), (90 * (big ? q : p)) / (p + q)],
          steps: ['একই পাশের অন্তঃস্থ কোণ (co-interior) = সম্পূরক, যোগফল 180°', `${p + q} ভাগ = 180° → 1 ভাগ = ${f(u)}°`, `${big ? 'বড়' : 'ছোট'} কোণ = ${big ? q : p} × ${f(u)}° = ${f((big ? q : p) * u)}°`],
          trick: `এক লাইনে: 180 × ${big ? q : p}/${p + q}। Co-interior = 180°, তাই 360 দিয়ে ভাগ করা ফাঁদ।`,
          explain: XP({
            g: `দুটি সমান্তরাল রেখাকে একটি ছেদক কেটেছে। ছেদকের একই পাশের দুটি অন্তঃস্থ কোণের অনুপাত ${p} : ${q}, মানে কোণ দুটো ${p}x আর ${q}x।`,
            q: `${big ? 'বড়' : 'ছোট'} কোণ, অর্থাৎ ${big ? q : p}x।`,
            r: `সমান্তরাল রেখায় ছেদকের একই পাশের অন্তঃস্থ কোণ (co-interior angles) সম্পূরক, মানে যোগফল 180°। কারণ একটার অনুরূপ কোণ অন্যটার সঙ্গে সরলরেখায় রৈখিক জোড় বানায়। Formula: ${p}x + ${q}x = 180°।`,
            s: [`দুটো কোণ যোগ করি: ${p}x + ${q}x = ${p + q}x।`, `${p + q}x = 180° (co-interior)।`, `x = 180 ÷ ${p + q} = ${f(u)}°।`, `${big ? 'বড়' : 'ছোট'} কোণ = ${big ? q : p} × ${f(u)} = ${f((big ? q : p) * u)}°।`],
            a: `${f((big ? q : p) * u)}°`,
            c: `দুটো কোণ ${f(p * u)}° আর ${f(q * u)}°, যোগফল ${f(p * u)} + ${f(q * u)} = 180° ✓`,
            m: `কোণ দুটোকে 360° ধরে ভাগ করা (উত্তর আসে ${f((360 * (big ? q : p)) / (p + q))}°) — ভুল; একই পাশের অন্তঃস্থ কোণের যোগফল 180°, 360° নয়।`,
            x: `180 × ${big ? q : p}/${p + q} = ${f((big ? q : p) * u)}°।`,
          }),
          fig: tfig(p * u, [['P', 'A', 'Q', `${p}x`], ['Q', 'P', 'C', `${q}x`]], { hide: ['E', 'F'], txt: [note(big ? 'larger = ?' : 'smaller = ?')] }),
        });
      }
      if (mode === 'zig' || mode === 'zig2' || mode === 'rev') {
        let a, c;
        if (mode === 'rev') do { a = ri(100, 155); c = ri(100, 155); } while (a === c || a + c > 330);
        else do { a = ri(20, 75); c = ri(20, 75); } while (a === c);
        const s = 1 / (Math.sin(a * D2R) + Math.cos(a * D2R) * Math.tan(c * D2R)), P0 = [s * Math.cos(a * D2R), 1 - s * Math.sin(a * D2R)];
        const xL = Math.min(0, P0[0] - 0.5), xR = Math.max(0, P0[0]) + 1;
        const Pt = { A: [0, 1], B: [xR, 1], C: [0, 0], D: [xR, 0], P: P0, _a: [xL, 1], _c: [xL, 0] };
        const zf = (marks) => scene(Pt, { seg: [['_a', 'B'], ['_c', 'D'], ['A', 'P', { accent: true }], ['C', 'P', { accent: true }]], ang: marks, off: { A: [0, -13], C: [0, 14], B: [0, -13], D: [0, 14], P: [mode === 'rev' ? -14 : 14, 0] }, label: 'AB parallel to CD with a point P between them' });
        if (mode === 'rev') return mk({
          en: `AB ∥ CD and P is a point between the two lines on the side away from B and D. If ∠BAP = ${a}° and ∠DCP = ${c}°, find ∠APC.`,
          bn: `AB ∥ CD এবং দুই রেখার মাঝে B ও D-র উল্টো দিকে একটি বিন্দু P। ∠BAP = ${a}° এবং ∠DCP = ${c}° হলে ∠APC কত?`,
          ans: 360 - a - c, unit: '°', wrong: [a + c - 180, a + c, Math.abs(a - c) || 30],
          steps: ['P দিয়ে AB-র সমান্তরাল রেখা PQ আঁকি', `∠APQ = 180° − ${a}° = ${180 - a}° (co-interior)`, `∠CPQ = 180° − ${c}° = ${180 - c}° (co-interior)`, `∠APC = ${180 - a}° + ${180 - c}° = ${360 - a - c}°`],
          trick: 'উল্টো দিকে P থাকলে তিন কোণের যোগফল 360°: ∠APC = 360° − (দুই প্রান্তের কোণ)।',
          explain: XP({
            g: `AB ∥ CD, আর P বিন্দুটা দুই রেখার মাঝে B ও D-র উল্টো দিকে। ∠BAP = ${a}°, ∠DCP = ${c}° (দুটোই স্থূলকোণ)।`,
            q: `∠APC।`,
            r: `P দিয়ে AB-র সমান্তরাল একটা রেখা PQ আঁকলে (Q থাকে B-D-র দিকে) দুটো জোড়া co-interior কোণ তৈরি হয়। Co-interior কোণের যোগফল 180°, তাই ∠APQ = 180° − ∠BAP আর ∠CPQ = 180° − ∠DCP।`,
            s: [`P দিয়ে PQ ∥ AB ∥ CD আঁকি।`, `AB ∥ PQ, ছেদক AP: ∠APQ = 180° − ${a}° = ${180 - a}°।`, `CD ∥ PQ, ছেদক CP: ∠CPQ = 180° − ${c}° = ${180 - c}°।`, `∠APC = ∠APQ + ∠CPQ = ${180 - a}° + ${180 - c}° = ${360 - a - c}°।`],
            a: `${360 - a - c}°`,
            c: `${a}° + ${c}° + ${360 - a - c}° = 360° ✓ (উল্টো দিকে P থাকলে তিন কোণ মিলে 360°)`,
            m: `সরাসরি ${a} + ${c} = ${a + c}° লেখা — ওই নিয়ম তখনই খাটে যখন P থাকে B-D-র দিকে। এখানে P উল্টো দিকে, তাই 360° থেকে বিয়োগ করতে হবে।`,
            x: `∠APC = 360° − (${a}° + ${c}°) = ${360 - a - c}°।`,
          }),
          fig: zf([['A', 'B', 'P', dg(a), { r: 18 }], ['C', 'P', 'D', dg(c), { r: 18 }], ['P', 'A', 'C', '?']]),
        });
        if (mode === 'zig') return mk({
          en: `AB ∥ CD and P is a point between the two lines (on the same side as B and D). If ∠BAP = ${a}° and ∠DCP = ${c}°, find ∠APC.`,
          bn: `AB ∥ CD এবং দুই রেখার মাঝে (B ও D-র দিকে) একটি বিন্দু P। ∠BAP = ${a}° এবং ∠DCP = ${c}° হলে ∠APC কত?`,
          ans: a + c, unit: '°', wrong: [180 - a - c, Math.abs(a - c), 360 - a - c],
          steps: ['P দিয়ে AB-র সমান্তরাল একটি রেখা PQ আঁকি', `∠APQ = ∠BAP = ${a}° (একান্তর)`, `∠CPQ = ∠DCP = ${c}° (একান্তর)`, `∠APC = ${a}° + ${c}° = ${a + c}°`],
          trick: 'মুখের দিকে খোলা "<" কোণ = দুই প্রান্তের কোণের যোগফল — সরাসরি যোগ করো।',
          explain: XP({
            g: `AB ∥ CD, P বিন্দুটা দুই রেখার মাঝে (B ও D-র দিকে)। ∠BAP = ${a}°, ∠DCP = ${c}°।`,
            q: `∠APC।`,
            r: `P দিয়ে AB-র সমান্তরাল রেখা PQ আঁকলে ∠APC দুই টুকরো হয়ে যায়। প্রতিটা টুকরো একটা একান্তর কোণ (alternate angles সমান), তাই ∠APC = ∠BAP + ∠DCP।`,
            s: [`P দিয়ে PQ ∥ AB ∥ CD আঁকি (Q বাম দিকে, A-C-র দিকে)।`, `AB ∥ PQ, ছেদক AP → ∠APQ = ∠BAP = ${a}° (একান্তর কোণ)।`, `CD ∥ PQ, ছেদক CP → ∠CPQ = ∠DCP = ${c}° (একান্তর কোণ)।`, `∠APC = ${a}° + ${c}° = ${a + c}°।`],
            a: `${a + c}°`,
            c: `${a + c}° − ${a}° = ${c}° = ∠DCP ✓`,
            m: `180° − ${a}° − ${c}° = ${180 - a - c}° লেখা (ত্রিভুজের নিয়ম লাগানো) — ভুল, এখানে কোনো ত্রিভুজ নেই; সমান্তরাল রেখার একান্তর কোণ যোগ হয়।`,
            x: `"<" আকারের মাঝের কোণ = দুই প্রান্তের কোণের যোগফল = ${a + c}°।`,
          }),
          fig: zf([['A', 'B', 'P', dg(a)], ['C', 'P', 'D', dg(c)], ['P', 'A', 'C', '?']]),
        });
        return mk({
          en: `AB ∥ CD and P is a point between them (towards B and D). If ∠BAP = ${a}° and ∠APC = ${a + c}°, find ∠PCD.`,
          bn: `AB ∥ CD এবং তাদের মাঝে (B ও D-র দিকে) একটি বিন্দু P। ∠BAP = ${a}° এবং ∠APC = ${a + c}° হলে ∠PCD কত?`,
          ans: c, unit: '°', wrong: [180 - a - c, 180 - c, a],
          steps: ['P দিয়ে AB-র সমান্তরাল রেখা টানলে ∠APC = ∠BAP + ∠PCD', `${a + c}° = ${a}° + ∠PCD`, `∠PCD = ${c}°`],
          trick: 'মাঝের কোণ = দুই প্রান্তের কোণের যোগফল — বিয়োগ করলেই অন্যটা।',
          explain: XP({
            g: `AB ∥ CD, P দুই রেখার মাঝে (B ও D-র দিকে)। ∠BAP = ${a}°, আর মাঝের কোণ ∠APC = ${a + c}°।`,
            q: `∠PCD।`,
            r: `P দিয়ে AB-র সমান্তরাল রেখা PQ আঁকলে ∠APC = ∠APQ + ∠QPC, আর একান্তর কোণ সমান বলে ∠APQ = ∠BAP, ∠QPC = ∠PCD। তাই ∠APC = ∠BAP + ∠PCD।`,
            s: [`P দিয়ে PQ ∥ AB ∥ CD আঁকি।`, `∠APQ = ∠BAP = ${a}° (একান্তর কোণ)।`, `বাকি অংশ ∠QPC = ${a + c}° − ${a}° = ${c}°।`, `∠PCD = ∠QPC = ${c}° (CD ∥ PQ, একান্তর কোণ)।`],
            a: `${c}°`,
            c: `${a}° + ${c}° = ${a + c}° = ∠APC ✓`,
            m: `180° − ${a + c}° − ... ধরনের ত্রিভুজ-হিসাব করে ${180 - a - c}° লেখা, বা ∠PCD-কে ∠BAP-এর সমান (${a}°) ধরা — ভুল; মাঝের কোণ থেকে জানা প্রান্ত-কোণ বিয়োগ করতে হবে।`,
          }),
          fig: zf([['A', 'B', 'P', dg(a)], ['C', 'P', 'D', '?'], ['P', 'A', 'C', dg(a + c)]]),
        });
      }
      const Q = {
        alt: [`AB ∥ CD and a transversal cuts AB at P and CD at Q. If ∠APQ = ${x}°, find ∠PQD.`, `AB ∥ CD এবং একটি ছেদক AB-কে P ও CD-কে Q বিন্দুতে কাটে। ∠APQ = ${x}° হলে ∠PQD কত?`, x, 'একান্তর কোণ (alternate) সমান', `∠PQD = ∠APQ = ${x}°`, [['P', 'A', 'Q', dg(x)], ['Q', 'P', 'D', '?']]],
        corr: [`AB ∥ CD and a transversal EF cuts AB at P and CD at Q (E above AB). If ∠EPB = ${x}°, find ∠PQD.`, `AB ∥ CD এবং ছেদক EF, AB-কে P ও CD-কে Q বিন্দুতে কাটে (E উপরে)। ∠EPB = ${x}° হলে ∠PQD কত?`, x, 'অনুরূপ কোণ (corresponding) সমান', `∠PQD = ∠EPB = ${x}°`, [['P', 'E', 'B', dg(x)], ['Q', 'P', 'D', '?']]],
        coint: [`AB ∥ CD and a transversal cuts AB at P and CD at Q. If ∠APQ = ${x}°, find ∠PQC.`, `AB ∥ CD এবং একটি ছেদক AB-কে P ও CD-কে Q বিন্দুতে কাটে। ∠APQ = ${x}° হলে ∠PQC কত?`, 180 - x, 'একই পাশের অন্তঃস্থ কোণ (co-interior) সম্পূরক', `∠PQC = 180° − ${x}° = ${180 - x}°`, [['P', 'A', 'Q', dg(x)], ['Q', 'P', 'C', '?']]],
      }[mode];
      return mk({
        en: Q[0], bn: Q[1], ans: Q[2], unit: '°', wrong: [mode === 'coint' ? x : 180 - x, Math.abs(90 - x), 2 * Math.min(x, 180 - x)],
        steps: ['AB ∥ CD, তাই ছেদকের সঙ্গে তৈরি কোণগুলোর সম্পর্ক কাজে লাগাই', Q[3], Q[4]],
        trick: 'ছবিতে চোখ: দুটো কোণই সূক্ষ্ম (বা দুটোই স্থূল) হলে সমান; একটা সূক্ষ্ম একটা স্থূল হলে যোগফল 180°।',
        fig: tfig(x, Q[5], { hide: mode === 'corr' ? [] : ['E', 'F'] }),
      });
    },
  },
  {
    id: 'ineq3', lvl: 1, bn: 'ত্রিভুজের বাহুর শর্ত (তৃতীয় বাহু)',
    gen() {
      let a, b;
      do { a = ri(3, 35); b = ri(3, 35); } while (a === b);
      const lo = Math.abs(a - b), hi = a + b, m = Math.min(a, b), mode = pick(['count', 'count', 'range', 'max', 'min']);
      const base = [`দুই বাহুর যোগফল > তৃতীয় বাহু > দুই বাহুর অন্তর`, `${lo} < x < ${hi}`];
      const fig = triFig(triS(lo + 0.6 * (hi - lo), b, a), { s: ['x = ?', cm(b), cm(a)], label: `triangle with sides ${a} cm, ${b} cm and x` });
      if (mode === 'range') return mkS({
        en: `Two sides of a triangle are ${a} cm and ${b} cm. The third side x (in cm) must satisfy:`,
        bn: `একটি ত্রিভুজের দুই বাহু ${a} সেমি ও ${b} সেমি। তৃতীয় বাহু x (সেমি) কোন শর্ত মানবে?`,
        ans: `${lo} < x < ${hi}`, wrong: [`${lo} ≤ x ≤ ${hi}`, `0 < x < ${hi}`, `${m} < x < ${hi}`, `${lo} < x < ${a * b}`],
        steps: [...base, 'সমান চিহ্ন হবে না — তাহলে ত্রিভুজটা একটা সরলরেখা হয়ে যায়'],
        trick: `${lo} আর ${hi} — দুটো সীমাই বাদ; সমান চিহ্ন (≤) আছে এমন অপশন সরাসরি বাতিল।`, fig,
      });
      if (mode === 'max' || mode === 'min') {
        const mx = mode === 'max';
        return mk({
          en: `Two sides of a triangle are ${a} cm and ${b} cm. If the third side is a whole number of cm, find its ${mx ? 'greatest' : 'least'} possible value.`,
          bn: `একটি ত্রিভুজের দুই বাহু ${a} সেমি ও ${b} সেমি। তৃতীয় বাহু পূর্ণসংখ্যা (সেমি) হলে তার ${mx ? 'সর্বোচ্চ' : 'সর্বনিম্ন'} মান কত?`,
          ans: mx ? hi - 1 : lo + 1, unit: ' cm', wrong: mx ? [hi, hi + 1, hi - 2] : [lo, lo + 2, m],
          steps: [...base, `পূর্ণসংখ্যা হলে ${mx ? `সর্বোচ্চ = ${hi} − 1 = ${hi - 1}` : `সর্বনিম্ন = ${lo} + 1 = ${lo + 1}`} সেমি`],
          trick: mx ? 'সর্বোচ্চ পূর্ণসংখ্যা = (দুই বাহুর যোগফল) − 1; যোগফল নিজে চলবে না।' : 'সর্বনিম্ন পূর্ণসংখ্যা = (দুই বাহুর অন্তর) + 1; অন্তর নিজে চলবে না।', fig,
        });
      }
      return mk({
        en: `Two sides of a triangle are ${a} cm and ${b} cm. How many integer values can the third side take?`,
        bn: `একটি ত্রিভুজের দুই বাহু ${a} সেমি ও ${b} সেমি। তৃতীয় বাহু কয়টি পূর্ণসংখ্যা মান নিতে পারে?`,
        ans: 2 * m - 1, wrong: [2 * m + 1, 2 * m, hi - lo + 1],
        steps: [...base, `পূর্ণসংখ্যা: ${lo + 1} থেকে ${hi - 1}`, `সংখ্যা = ${hi - 1} − ${lo + 1} + 1 = ${2 * m - 1}`],
        trick: 'শর্টকাট: সংখ্যা = 2 × (ছোট বাহু) − 1 — বড় বাহুর মান লাগেই না।', fig,
      });
    },
  },
  {
    id: 'congr', lvl: 1, bn: 'সর্বসমতার শর্ত (Congruence)',
    gen() {
      const nm = pick([['A', 'B', 'C', 'P', 'Q', 'R'], ['D', 'E', 'F', 'X', 'Y', 'Z'], ['K', 'L', 'M', 'P', 'Q', 'R'], ['A', 'B', 'C', 'D', 'E', 'F'], ['L', 'M', 'N', 'X', 'Y', 'Z']]);
      const T = nm.slice(0, 3), U = nm.slice(3);
      const i = ri(0, 2), j = (i + 1) % 3, k = (i + 2) % 3;
      const sg = (p, q) => `${T[p]}${T[q]} = ${U[p]}${U[q]}`, an = (p) => `∠${T[p]} = ∠${U[p]}`;
      const crit = pick(['SSS', 'SAS', 'ASA', 'AAS', 'RHS', 'AAA', 'SSA']);
      const NO = 'Not necessarily congruent';
      const data = {
        SSS: [[sg(i, j), sg(j, k), sg(k, i)], 'তিনটি বাহুই পরস্পর সমান → SSS'],
        SAS: [[sg(i, j), an(i), sg(i, k)], `দুই বাহু ${T[i]}${T[j]}, ${T[i]}${T[k]} ও তাদের অন্তর্ভুক্ত কোণ ∠${T[i]} সমান → SAS`],
        ASA: [[an(i), sg(i, j), an(j)], `দুই কোণ ও তাদের মাঝের বাহু ${T[i]}${T[j]} সমান → ASA`],
        AAS: [[an(i), an(j), sg(j, k)], `দুই কোণ ও একটি অন্তর্ভুক্ত নয় এমন বাহু ${T[j]}${T[k]} সমান → AAS`],
        RHS: [[`∠${T[i]} = ∠${U[i]} = 90°`, sg(j, k), sg(i, j)], `সমকোণ, অতিভুজ ${T[j]}${T[k]} ও একটি বাহু সমান → RHS`],
        AAA: [[an(i), an(j), an(k)], 'শুধু তিন কোণ সমান হলে ত্রিভুজ সদৃশ (similar), কিন্তু মাপে আলাদা হতে পারে'],
        SSA: [[sg(i, j), sg(j, k), an(k)], `সমান কোণ ∠${T[k]} দুই সমান বাহুর মাঝে নেই (SSA) — এতে সর্বসমতা নিশ্চিত নয়`],
      }[crit];
      const ans = crit === 'AAA' || crit === 'SSA' ? NO : crit;
      // two triangles of the same shape side by side; given equal parts marked
      const g3 = [62, 50, 68];
      if (crit === 'RHS') { g3[i] = 90; g3[j] = 55; g3[k] = 35; }
      const sh = triTop(g3), sc = crit === 'AAA' ? 1.3 : 1, dx = 1.45;
      const Pt = {};
      ['A', 'B', 'C'].forEach((v, n) => { Pt[T[n]] = sh[v]; Pt[U[n]] = [sh[v][0] * sc + dx, sh[v][1] * sc]; });
      const tk = [], ang = [], rt = [];
      const mark = (X, el, n) => {
        if (el[0] === 's') tk.push([X[el[1]], X[el[2]], n]);
        else if (el[0] === 'r') rt.push([X[el[1]], X[(el[1] + 1) % 3], X[(el[1] + 2) % 3]]);
        else ang.push([X[el[1]], X[(el[1] + 1) % 3], X[(el[1] + 2) % 3], '', { r: 14 + 6 * n }]);
      };
      const els = { SSS: [['s', i, j], ['s', j, k], ['s', k, i]], SAS: [['s', i, j], ['a', i], ['s', i, k]], ASA: [['a', i], ['s', i, j], ['a', j]], AAS: [['a', i], ['a', j], ['s', j, k]], RHS: [['r', i], ['s', j, k], ['s', i, j]], AAA: [['a', i], ['a', j], ['a', k]], SSA: [['s', i, j], ['s', j, k], ['a', k]] }[crit];
      els.forEach((el, n) => { mark(T, el, n + 1); mark(U, el, n + 1); });
      const fig = scene(Pt, { poly: [T, U], groups: [T, U], tk, ang, rt, txt: [note('rule = ?')], label: `triangles ${T.join('')} and ${U.join('')} with equal parts marked` });
      if (Math.random() < 0.3) {
        // correspondence: △T ≅ △(permuted U)
        let x, y;
        do { x = ri(35, 95); y = ri(30, 90); } while (x + y > 160 || x === y);
        const perm = shuffle([0, 1, 2]), V = perm.map((p) => U[p]);
        const Q2 = {}, sh2 = triTop([x, y, 180 - x - y]);
        ['A', 'B', 'C'].forEach((v, n) => { Q2[T[n]] = sh2[v]; Q2[V[n]] = [sh2[v][0] + 1.45, sh2[v][1]]; });
        return mk({
          en: `△${T.join('')} ≅ △${V.join('')}. If ∠${T[0]} = ${x}° and ∠${T[1]} = ${y}°, find ∠${V[1]} + ∠${T[2]}.`,
          bn: `△${T.join('')} ≅ △${V.join('')}। ∠${T[0]} = ${x}° ও ∠${T[1]} = ${y}° হলে ∠${V[1]} + ∠${T[2]} কত?`,
          ans: 180 - x, unit: '°', wrong: [x + y, 180 - y, 180 - x - y],
          steps: [`সর্বসমতায় অক্ষরের ক্রমই মিল বলে দেয়: ${T[0]} ↔ ${V[0]}, ${T[1]} ↔ ${V[1]}, ${T[2]} ↔ ${V[2]}`, `∠${V[1]} = ∠${T[1]} = ${y}°, ∠${T[2]} = 180° − ${x}° − ${y}° = ${180 - x - y}°`, `যোগফল = ${y}° + ${180 - x - y}° = ${180 - x}°`],
          trick: `∠${V[1]} = ∠${T[1]}, তাই যোগফল = ∠${T[1]} + ∠${T[2]} = 180° − ∠${T[0]} — এক ধাপে।`,
          fig: scene(Q2, { poly: [T, V], groups: [T, V], ang: [[T[0], T[1], T[2], dg(x)], [T[1], T[2], T[0], dg(y)], [T[2], T[0], T[1], '?'], [V[1], V[2], V[0], '?']], label: `congruent triangles ${T.join('')} and ${V.join('')}` }),
        });
      }
      return mkS({
        en: `In △${T.join('')} and △${U.join('')}: ${shuffle(data[0]).join(', ')}. Which congruence rule applies?`,
        bn: `△${T.join('')} ও △${U.join('')}-এ: ${shuffle(data[0]).join(', ')}। কোন সর্বসমতার শর্ত প্রযোজ্য?`,
        ans, wrong: shuffle(['SSS', 'SAS', 'ASA', 'AAS', 'RHS', NO].filter((x) => x !== ans)),
        steps: ['কোন বাহু/কোণ সমান দেওয়া আছে আর কোণটা সমান বাহু দুটোর মাঝে কিনা দেখি', data[1], `উত্তর: ${ans}`],
        trick: 'ছবিতে দাগ গুনে অক্ষর বসাও: কোণ যদি দুই সমান বাহুর মাঝে থাকে → SAS, না থাকলে SSA (অচল); AAA শুধু সদৃশ।',
        fig,
      });
    },
  },
  {
    id: 'pyth', lvl: 1, bn: 'পিথাগোরাসের উপপাদ্য',
    gen() {
      const { t, k, s: [a, b, c] } = trip(80), mode = pick(['hyp', 'leg', 'ladder', 'iso']);
      const tr = `এটা (${t.join(', ')}) ত্রয়ীর ${k === 1 ? 'নিজেই' : k + ' গুণ'} — ত্রয়ী চিনলে হিসাবই লাগে না।`;
      const rtf = (sa, sb, sc) => scene({ C: [0, 0], A: [0, a], B: [b, 0] }, { poly: [['A', 'B', 'C']], rt: [['C', 'A', 'B']], sl: [['C', 'A', sa], ['C', 'B', sb], ['A', 'B', sc, { accent: sc === '?' }]], hide: ['A', 'B', 'C'], label: 'right-angled triangle' });
      if (mode === 'iso') {
        const [h, x] = Math.random() < 0.5 ? [a, b] : [b, a], nm = pick([['P', 'Q', 'R', 'T'], ['A', 'B', 'C', 'D'], ['X', 'Y', 'Z', 'M']]);
        return mk({
          en: `In △${nm[0]}${nm[1]}${nm[2]}, ${nm[0]}${nm[1]} = ${nm[0]}${nm[2]} = ${c} cm and ${nm[0]}${nm[3]} ⟂ ${nm[1]}${nm[2]}. If ${nm[0]}${nm[3]} = ${h} cm, find ${nm[1]}${nm[2]}.`,
          bn: `△${nm[0]}${nm[1]}${nm[2]}-এ ${nm[0]}${nm[1]} = ${nm[0]}${nm[2]} = ${c} সেমি এবং ${nm[0]}${nm[3]} ⟂ ${nm[1]}${nm[2]}। ${nm[0]}${nm[3]} = ${h} সেমি হলে ${nm[1]}${nm[2]} কত?`,
          ans: 2 * x, unit: ' cm', wrong: [x, c + h - x > 0 && c + h - x !== 2 * x ? c + h - x : 3 * x, 2 * c - h],
          steps: ['সমদ্বিবাহু ত্রিভুজে শীর্ষ থেকে লম্ব ভূমিকে সমদ্বিখণ্ডিত করে', `${nm[1]}${nm[3]} = √(${c}² − ${h}²) = √(${c * c} − ${h * h}) = ${x}`, `${nm[1]}${nm[2]} = 2 × ${x} = ${2 * x} সেমি`],
          trick: `${tr} শেষে 2 দিয়ে গুণ করতে ভুলো না — লম্ব ভূমিকে অর্ধেক করে।`,
          fig: scene({ [nm[0]]: [0, h], [nm[1]]: [-x, 0], [nm[2]]: [x, 0], [nm[3]]: [0, 0] }, { poly: [[nm[0], nm[1], nm[2]]], seg: [[nm[0], nm[3], { dash: true }]], rt: [[nm[3], nm[2], nm[0]]], tk: [[nm[0], nm[1]], [nm[0], nm[2]]], sl: [[nm[0], nm[1], cm(c)], [nm[0], nm[3], cm(h), { away: [9999, 0] }], [nm[1], nm[2], '?', { accent: true, d: 24 }]], off: { [nm[3]]: [0, 16] }, label: 'isosceles triangle with altitude' }),
        });
      }
      if (mode === 'hyp') return mk({
        en: `The two sides containing the right angle of a right-angled triangle are ${a} cm and ${b} cm. Find the hypotenuse.`,
        bn: `একটি সমকোণী ত্রিভুজের সমকোণ সংলগ্ন দুই বাহু ${a} সেমি ও ${b} সেমি। অতিভুজ কত?`,
        ans: c, unit: ' cm', wrong: [a + b, c + 2, c + 4],
        steps: ['অতিভুজ² = লম্ব² + ভূমি²', `= ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}`, `অতিভুজ = √${c * c} = ${c} সেমি`],
        trick: tr, fig: rtf(cm(a), cm(b), '?'),
      });
      if (mode === 'ladder') {
        const [h, d] = Math.random() < 0.5 ? [a, b] : [b, a];
        return mk({
          en: `A ladder ${c} m long rests against a vertical wall and reaches a window ${h} m above the ground. How far is the foot of the ladder from the wall?`,
          bn: `${c} মিটার লম্বা একটি মই খাড়া দেওয়ালে হেলান দিয়ে মাটি থেকে ${h} মিটার উঁচু জানালায় পৌঁছায়। মইয়ের গোড়া দেওয়াল থেকে কত দূরে?`,
          ans: d, unit: ' m', wrong: [c - h, c + h - d, d + 2],
          steps: ['মই = অতিভুজ, দেওয়াল ও মাটি সমকোণ বানায়', `দূরত্ব² = ${c}² − ${h}² = ${c * c} − ${h * h} = ${d * d}`, `দূরত্ব = ${d} মিটার`],
          trick: tr,
          fig: scene({ _w: [0, 0], _t: [0, h * 1.2], _g0: [-d * 0.25, 0], _g1: [d * 1.2, 0], _top: [0, h], _ft: [d, 0] }, { seg: [['_w', '_t', { w: 5 }], ['_g0', '_g1'], ['_top', '_ft', { accent: true, w: 3.5 }]], rt: [['_w', '_t', '_g1']], sl: [['_top', '_ft', `${c} m`, { away: '_w' }], ['_w', '_top', `${h} m`, { away: '_ft' }], ['_w', '_ft', '?', { accent: true, away: '_top' }]], label: 'ladder against a wall' }),
        });
      }
      return mk({
        en: `The hypotenuse of a right-angled triangle is ${c} cm and one of its other sides is ${a} cm. Find the third side.`,
        bn: `একটি সমকোণী ত্রিভুজের অতিভুজ ${c} সেমি এবং আরেকটি বাহু ${a} সেমি। তৃতীয় বাহু কত?`,
        ans: b, unit: ' cm', wrong: [c - a, c + a, b + 2],
        steps: ['বাহু² = অতিভুজ² − অন্য বাহু²', `= ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}`, `বাহু = √${b * b} = ${b} সেমি`],
        trick: tr, fig: rtf(cm(a), '?', cm(c)),
      });
    },
  },
  {
    id: 'centroid', lvl: 1, bn: 'মধ্যমা ও ভরকেন্দ্র',
    gen() {
      const k = ri(2, 30), mode = pick(['AG', 'GD', 'fromAG', 'fromGD']), md = pick([['A', 'D', 'BC'], ['B', 'E', 'CA'], ['C', 'F', 'AB']]);
      const V = md[0], M = md[1];
      const q = {
        AG: [`${V}${M} = ${3 * k} cm`, `${V}G`, 2 * k, [k, 1.5 * k, 3 * k]],
        GD: [`${V}${M} = ${3 * k} cm`, `G${M}`, k, [2 * k, 1.5 * k, 3 * k]],
        fromAG: [`${V}G = ${2 * k} cm`, `${V}${M}`, 3 * k, [4 * k, 2 * k, k]],
        fromGD: [`G${M} = ${k} cm`, `${V}${M}`, 3 * k, [2 * k, 4 * k, k]],
      }[mode];
      return mk({
        en: `In triangle ABC, ${V}${M} is a median (${M} is the mid-point of ${md[2]}) and G is the centroid. If ${q[0]}, find ${q[1]}.`,
        bn: `ত্রিভুজ ABC-তে ${V}${M} একটি মধ্যমা (${M}, ${md[2]}-এর মধ্যবিন্দু) এবং G ভরকেন্দ্র। ${q[0].replace('cm', 'সেমি')} হলে ${q[1]} কত?`,
        ans: q[2], unit: ' cm', wrong: q[3],
        steps: ['ভরকেন্দ্র প্রতিটি মধ্যমাকে শীর্ষ থেকে 2 : 1 অনুপাতে ভাগ করে', `${V}G : G${M} = 2 : 1, পুরো মধ্যমা = 3 ভাগ`, `1 ভাগ = ${k} সেমি`, `${q[1]} = ${q[2] / k} ভাগ = ${q[2]} সেমি`],
        trick: 'মধ্যমা = 3 ভাগ (শীর্ষ দিকে 2, বাহুর দিকে 1): AG = ⅔ মধ্যমা, GD = ⅓ মধ্যমা, মধ্যমা = 1.5 × AG = 3 × GD।',
        fig: (() => {
          const T = triA(58, 64), oth = ['A', 'B', 'C'].filter((v) => v !== V), Pt = { ...T, [M]: mid(T[oth[0]], T[oth[1]]) };
          Pt.G = [(T.A[0] + T.B[0] + T.C[0]) / 3, (T.A[1] + T.B[1] + T.C[1]) / 3];
          const lb = { AG: [V, 'G', '?'], GD: ['G', M, '?'], fromAG: [V, 'G', cm(2 * k)], fromGD: ['G', M, cm(k)] }[mode];
          return scene(Pt, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [[V, M, { accent: true }]], dot: ['G'], sl: [[lb[0], lb[1], lb[2], { away: oth[1], accent: lb[2] === '?' }]], off: { G: bis(Pt.G, T[oth[1]], T[oth[1]], 15) }, txt: [note(mode === 'AG' || mode === 'GD' ? `${V}${M} = ${3 * k} cm` : `${V}${M} = ?`)], label: `triangle ABC with median ${V}${M} and centroid G` });
        })(),
      });
    },
  },
  {
    id: 'polyint', lvl: 1, bn: 'সুষম বহুভুজের কোণ',
    gen() {
      const mode = pick(['int', 'ext', 'sum']);
      if (mode === 'sum') {
        const n = ri(5, 30), S = (n - 2) * 180;
        return mk({
          en: `Find the sum of the interior angles of a polygon with ${n} sides.`, bn: `${n}টি বাহুবিশিষ্ট বহুভুজের অন্তঃস্থ কোণগুলোর যোগফল কত?`,
          ans: S, unit: '°', wrong: [n * 180, (n - 1) * 180, (n - 3) * 180],
          steps: ['অন্তঃস্থ কোণের যোগফল = (n − 2) × 180°', `= (${n} − 2) × 180°`, `= ${n - 2} × 180° = ${f(S)}°`],
          trick: 'যোগফল = (n − 2) × 180; দ্রুত: n × 180 − 360।',
          fig: ngon(n, { full: true, diag: n - 3, txt: [`n = ${n}`, 'Σ∠ = ?'] }),
        });
      }
      const n = pick(NICE), E = 360 / n, I = 180 - E, ex = mode === 'ext', w = pw(n);
      return mk({
        en: `Find each ${ex ? 'exterior' : 'interior'} angle of ${w[0]}.`, bn: `${w[1]}-এর প্রতিটি ${ex ? 'বহিঃস্থ' : 'অন্তঃস্থ'} কোণ কত?`,
        ans: ex ? E : I, unit: '°', wrong: ex ? [I, 180 / n, 360 / (n - 1)] : [E, 180 - 180 / n, I - E],
        steps: [...(ex ? ['যেকোনো বহুভুজের বহিঃস্থ কোণের যোগফল 360°; সুষম হলে সব সমান'] : []), 'সুষম বহুভুজের প্রতিটি বহিঃস্থ কোণ = 360°/n', `= 360°/${n} = ${f(E)}°`, ...(ex ? [] : ['অন্তঃস্থ কোণ = 180° − বহিঃস্থ কোণ', `= 180° − ${f(E)}° = ${f(I)}°`])],
        trick: 'প্রথমে 360 ÷ n (বহিঃস্থ), অন্তঃস্থ চাইলে 180 থেকে বাদ — গুণ-ভাগের বড় সূত্র লাগে না।',
        fig: ngon(n, { full: n <= 16, mark: ex ? 'ext' : 'int', txt: [`n = ${n}`] }),
      });
    },
  },
  {
    id: 'sides', lvl: 2, bn: 'কোণ থেকে বাহুর সংখ্যা',
    gen() {
      const mode = pick(['int', 'ext', 'sum']);
      if (mode === 'int' || mode === 'ext') {
        const n = pick(NICE), I = 180 - 360 / n, E = 360 / n, it = mode === 'int', w = pick([['a regular polygon', 'একটি সুষম বহুভুজের'], ['a regular polygonal garden', 'একটি সুষম বহুভুজাকার বাগানের'], ['the regular polygonal face of a crystal', 'একটি কেলাসের সুষম বহুভুজাকার তলের']]);
        return mk({
          en: `Each ${it ? 'interior' : 'exterior'} angle of ${w[0]} is ${f(it ? I : E)}°. Find the number of sides.`, bn: `${w[1]} প্রতিটি ${it ? 'অন্তঃস্থ' : 'বহিঃস্থ'} কোণ ${f(it ? I : E)}°। বাহুর সংখ্যা কত?`,
          ans: n, wrong: [n + 1, n - 1, n + 2, n - 2],
          steps: [it ? `বহিঃস্থ কোণ = 180° − ${f(I)}° = ${f(E)}°` : `বহিঃস্থ কোণ = ${f(E)}° (সব বহিঃস্থ কোণ সমান, যোগফল 360°)`, 'বাহুর সংখ্যা n = 360° ÷ বহিঃস্থ কোণ', `n = 360 ÷ ${f(E)} = ${n}`],
          trick: 'n = 360 ÷ (180 − অন্তঃস্থ) — আগে বহিঃস্থ কোণ, তারপর এক ভাগ।',
          fig: ngon(n, { mark: it ? 'int' : 'ext', lab: dg(it ? I : E), txt: ['n = ?'] }),
        });
      }
      const n = ri(5, 30), S = (n - 2) * 180;
      return mk({
        en: `The sum of the interior angles of a polygon is ${f(S)}°. Find the number of sides.`, bn: `একটি বহুভুজের অন্তঃস্থ কোণগুলোর যোগফল ${f(S)}°। বাহুর সংখ্যা কত?`,
        ans: n, wrong: [n - 2, n + 1, n - 1, n + 2],
        steps: ['অন্তঃস্থ কোণের যোগফল = (n − 2) × 180°', `(n − 2) × 180 = ${f(S)}`, `n − 2 = ${n - 2}`, `n = ${n}`],
        trick: 'n = যোগফল ÷ 180 + 2 — এক লাইনে।',
        fig: ngon(n, { mark: 'none', txt: [`Σ∠ = ${f(S)}°`, 'n = ?'] }),
      });
    },
  },
  {
    id: 'diag', lvl: 2, bn: 'কর্ণের সংখ্যা',
    gen() {
      const n = ri(4, 40), d = (n * (n - 3)) / 2, mode = pick(['d', 'd', 'rev', 'one']);
      if (mode === 'one') return mk({
        en: `All the diagonals from one vertex of a polygon with ${n} sides are drawn. Into how many triangles is the polygon divided?`,
        bn: `${n} বাহুর বহুভুজের একটি শীর্ষ থেকে আঁকা কর্ণগুলো বহুভুজটিকে কয়টি ত্রিভুজে ভাগ করে?`,
        ans: n - 2, wrong: [n - 3, n - 1, n],
        steps: [`এক শীর্ষ থেকে কর্ণ = n − 3 = ${n - 3}টি`, 'এরা বহুভুজকে (n − 2)টি ত্রিভুজে ভাগ করে', `= ${n - 2}টি ত্রিভুজ`],
        trick: 'ত্রিভুজের সংখ্যা = n − 2 (কর্ণ n − 3-এর চেয়ে এক বেশি)।',
        fig: ngon(n, { mark: 'none', txt: [`n = ${n}`, 'triangles = ?'] }),
      });
      if (mode === 'rev') return mk({
        en: `A polygon has ${d} diagonals. How many sides does it have?`, bn: `একটি বহুভুজের ${d}টি কর্ণ আছে। বাহুর সংখ্যা কত?`,
        ans: n, wrong: [n + 1, n - 1, n + 3],
        steps: [`n(n − 3)/2 = ${d} → n(n − 3) = ${2 * d}`, `দুটো সংখ্যা যাদের অন্তর 3 আর গুণফল ${2 * d}: ${n} × ${n - 3}`, `n = ${n}`],
        trick: '2D-কে এমন দুই সংখ্যার গুণফল লেখো যাদের অন্তর 3 — বড়টাই n (অপশন বসিয়ে যাচাই দ্রুততম)।',
        fig: ngon(n, { mark: 'none', txt: [`diagonals = ${d}`, 'n = ?'] }),
      });
      return mk({
        en: `How many diagonals does a polygon with ${n} sides have?`, bn: `${n}টি বাহুবিশিষ্ট বহুভুজের কর্ণ কয়টি?`,
        ans: d, wrong: [(n * (n - 1)) / 2, n * (n - 3), (n * (n - 2)) / 2, d + n].filter(Number.isInteger),
        steps: ['প্রতিটি শীর্ষ থেকে (n − 3)টি কর্ণ আঁকা যায় (নিজে আর পাশের দুটো বাদ)', 'n শীর্ষ থেকে মোট n(n − 3), কিন্তু প্রতিটি কর্ণ দুবার গোনা হলো', `কর্ণ = n(n − 3)/2 = ${n} × ${n - 3}/2`, `= ${d}`],
        trick: 'n(n − 3)/2: n জোড় হলে n/2 × (n − 3), বিজোড় হলে n × (n − 3)/2 — ভাগটা আগে করে নাও।',
        fig: ngon(n, { full: true, diag: 2, txt: [`n = ${n}`, 'diagonals = ?'] }),
      });
    },
  },
  {
    id: 'equi', lvl: 2, bn: 'সমবাহু ত্রিভুজ: ক্ষেত্রফল, উচ্চতা, ব্যাসার্ধ',
    gen() {
      const mode = pick(['area', 'rad', 'rad', 'rev']);
      if (mode === 'area') {
        const a = 2 * ri(1, 20), c = (a * a) / 4;
        return mkS({
          en: `Find the area of an equilateral triangle of side ${a} cm.`, bn: `${a} সেমি বাহুবিশিষ্ট সমবাহু ত্রিভুজের ক্ষেত্রফল কত?`,
          ans: r3(c), wrong: [r3((a * a) / 2), r3(a * a), `${c} cm²`, r3(2 * c)],
          steps: ['সমবাহু ত্রিভুজের ক্ষেত্রফল = (√3/4) × a²', `= (√3/4) × ${a}²`, `= (√3/4) × ${a * a}`, `= ${c === 1 ? '' : c}√3 বর্গ সেমি`],
          trick: '(√3/4)a² = (a/2)² × √3 — বাহুর অর্ধেকের বর্গ নিয়ে √3 বসাও।',
          fig: equiFig('', cm(a), '', 'Area = ?'),
        });
      }
      const k = ri(1, 15);
      if (mode === 'rev') {
        const inr = Math.random() < 0.5;
        return mkS({
          en: inr ? `The inradius of an equilateral triangle is ${k} cm. Find its side.` : `The height of an equilateral triangle is ${3 * k} cm. Find its side.`,
          bn: inr ? `একটি সমবাহু ত্রিভুজের অন্তঃব্যাসার্ধ ${k} সেমি। বাহুর দৈর্ঘ্য কত?` : `একটি সমবাহু ত্রিভুজের উচ্চতা ${3 * k} সেমি। বাহুর দৈর্ঘ্য কত?`,
          ans: sur(2 * k, 3), wrong: [sur(k, 3), sur(3 * k, 3), sur(2 * k, 2), sur(6 * k, 1)],
          steps: inr ? ['r = a/(2√3) → a = 2√3 × r', `a = 2√3 × ${k}`, `= ${sur(2 * k, 3, ' সেমি')}`] : ['h = (√3/2)a → a = 2h/√3', `a = 2 × ${3 * k}/√3 = ${6 * k}/√3`, `= ${sur(2 * k, 3, ' সেমি')}`],
          trick: 'r : R : h = 1 : 2 : 3 এবং a = 2√3 r = 2h/√3 — সরাসরি বসাও।',
          fig: inr ? equiFig('in', '?', cm(k)) : equiFig('h', '?', cm(3 * k)),
        });
      }
      const a = 6 * k, which = pick(['in', 'circ', 'h']);
      const val = { in: [k, 'inradius', 'অন্তঃব্যাসার্ধ', 'r = a/(2√3) = a√3/6'], circ: [2 * k, 'circumradius', 'পরিব্যাসার্ধ', 'R = a/√3 = a√3/3'], h: [3 * k, 'height', 'উচ্চতা', 'h = (√3/2)a'] }[which];
      return mkS({
        en: `Find the ${val[1]} of an equilateral triangle of side ${a} cm.`, bn: `${a} সেমি বাহুর সমবাহু ত্রিভুজের ${val[2]} কত?`,
        ans: sur(val[0], 3), wrong: [k, 2 * k, 3 * k].filter((v) => v !== val[0]).map((v) => sur(v, 3)).concat([sur(val[0], 2), sur(a, 3)]),
        steps: [val[3], `= ${a}√3/${a / val[0]}`, `= ${sur(val[0], 3, ' সেমি')}`],
        trick: 'a = 6k হলে r = k√3, R = 2k√3, h = 3k√3 (r : R : h = 1 : 2 : 3)।',
        fig: equiFig(which, cm(a), '?'),
      });
    },
  },
  {
    id: 'heron', lvl: 2, bn: 'হেরনের সূত্র',
    gen() {
      const H = pick(HERON);
      const k = ri(1, 4), [a, b, c] = shuffle(H.slice(0, 3).map((v) => v * k)), A = H[3] * k * k, s = (a + b + c) / 2;
      return mk({
        en: `Find the area of a triangle whose sides are ${a} cm, ${b} cm and ${c} cm.`, bn: `একটি ত্রিভুজের বাহু ${a} সেমি, ${b} সেমি ও ${c} সেমি। ক্ষেত্রফল কত?`,
        ans: A, unit: ' cm²', wrong: [(a * b) / 2, A * 2, A + s],
        steps: [`অর্ধপরিসীমা s = (${a} + ${b} + ${c})/2 = ${s}`, 'ক্ষেত্রফল = √[s(s − a)(s − b)(s − c)]', `= √(${s} × ${s - a} × ${s - b} × ${s - c})`, `= √${f(s * (s - a) * (s - b) * (s - c))} = ${f(A)} বর্গ সেমি`],
        trick: 'বাহুগুলো কোনো চেনা ত্রিভুজের k গুণ কিনা দেখো (13-14-15 → 84, 5-12-13 → 30, 5-5-6 → 12): ক্ষেত্রফল = k² × চেনা মান। সমদ্বিবাহু হলে ভূমির অর্ধেক নিয়ে পিথাগোরাস।',
        fig: triFig(triS(a, b, c), { s: [cm(a), cm(b), cm(c)], txt: [note('Area = ?')], label: `triangle with sides ${a}, ${b}, ${c}` }),
      });
    },
  },
  {
    id: 'acute', lvl: 2, bn: 'সূক্ষ্ম, সমকোণী না স্থূলকোণী',
    gen() {
      const L = ['Acute-angled', 'Right-angled', 'Obtuse-angled', 'Not a triangle'];
      let a, b, c;
      const r = Math.random();
      if (r < 0.25) { const { s } = trip(60); [a, b, c] = s; } else if (r < 0.35) { a = ri(3, 15); b = ri(3, 15); c = a + b + ri(0, 3); } else {
        do { a = ri(3, 30); b = ri(a, 30); c = ri(b, 40); } while (a + b <= c || a * a + b * b === c * c);
      }
      [a, b, c] = [a, b, c].sort((x, y) => x - y);
      const ok = a + b > c, d = c * c - a * a - b * b;
      const ans = !ok ? L[3] : d < 0 ? L[0] : d === 0 ? L[1] : L[2];
      const sh = shuffle([a, b, c]);
      return mkS({
        en: `The sides of a figure are ${sh[0]} cm, ${sh[1]} cm and ${sh[2]} cm. Classify the triangle by its angles.`,
        bn: `${sh[0]} সেমি, ${sh[1]} সেমি ও ${sh[2]} সেমি বাহু দিয়ে তৈরি ত্রিভুজটি কোণ অনুযায়ী কোন ধরনের?`,
        ans, wrong: L.filter((x) => x !== ans),
        steps: ok
          ? [`বৃহত্তম বাহু c = ${c}: c² = ${c * c}`, `বাকি দুই বাহুর বর্গের যোগফল = ${a * a} + ${b * b} = ${a * a + b * b}`, d < 0 ? 'c² < a² + b² → সূক্ষ্মকোণী (Acute)' : d === 0 ? 'c² = a² + b² → সমকোণী (Right)' : 'c² > a² + b² → স্থূলকোণী (Obtuse)']
          : ['শর্ত: ছোট দুই বাহুর যোগফল > বৃহত্তম বাহু', `${a} + ${b} = ${a + b} ≤ ${c}`, 'দুই বাহুর যোগফল তৃতীয় বাহুর চেয়ে বড় নয় → ত্রিভুজই হয় না'],
        trick: 'আগে a + b > c, তারপর শুধু c² বনাম a² + b²; ত্রয়ীর (3-4-5…) সঙ্গে মিল থাকলে সমকোণী, বড় বাহু ত্রয়ীর চেয়ে বড় হলে স্থূল।',
        fig: triFig(triS(10, 8.2, 7), { s: [cm(c), cm(b), cm(a)], al: ['?'], txt: [note('type = ?')], label: 'sketch of a triangle with the given sides (not to scale)' }),
      });
    },
  },
  {
    id: 'special', lvl: 2, bn: '30-60-90 ও 45-45-90 ত্রিভুজ',
    gen() {
      const C = pick([30, 60, 45]), x = ri(2, 20);
      // sides as [coef, surd]: AB opposite C, BC opposite A, AC hypotenuse; ∠B = 90°
      let S;
      if (C === 30) S = { AB: [x, 1], BC: [x, 3], AC: [2 * x, 1] };
      else if (C === 60) S = { AB: [x, 3], BC: [x, 1], AC: [2 * x, 1] };
      else S = Math.random() < 0.5 ? { AB: [x, 1], BC: [x, 1], AC: [x, 2] } : { AB: [x, 2], BC: [x, 2], AC: [2 * x, 1] };
      const keys = shuffle(['AB', 'BC', 'AC']);
      let g = keys[0], q = keys[1];
      if (C === 45 && g !== 'AC' && q !== 'AC') q = 'AC';
      const show = (v, u = ' cm') => sur(v[0], v[1], u), ans = show(S[q]);
      const flip = (v) => [v[0], v[1] === 1 ? 3 : v[1] === 3 ? 2 : 3];
      return mkS({
        en: `In triangle ABC, ∠B = 90° and ∠C = ${C}°. If ${g} = ${show(S[g])}, find ${q}.`,
        bn: `ত্রিভুজ ABC-তে ∠B = 90° এবং ∠C = ${C}°। ${g} = ${show(S[g], ' সেমি')} হলে ${q} কত?`,
        ans, wrong: [show(flip(S[q])), show([S[q][0] * 2, S[q][1]]), show([S[g][0], S[q][1]]), show([S[q][0] + 1, S[q][1]]), show([S[q][0], S[q][1] === 2 ? 1 : 2])],
        steps: [C === 45 ? '45-45-90 ত্রিভুজে বাহু : বাহু : অতিভুজ = 1 : 1 : √2' : '30-60-90 ত্রিভুজে 30°-এর বিপরীত : 60°-এর বিপরীত : অতিভুজ = 1 : √3 : 2', `AB (∠C-এর বিপরীত) = ${show(S.AB)}, BC (∠A-এর বিপরীত) = ${show(S.BC)}, AC (অতিভুজ) = ${show(S.AC)}`, `${q} = ${ans}`],
        trick: 'অনুপাত x : x√3 : 2x (30°, 60°, 90°-এর বিপরীতে) বা a : a : a√2 — দেওয়া বাহুকে তার অংশ দিয়ে ভাগ করে x বের করো, তারপর গুণ।',
        fig: (() => { const L = { AB: g === 'AB' ? show(S.AB) : q === 'AB' ? '?' : '', BC: g === 'BC' ? show(S.BC) : q === 'BC' ? '?' : '', AC: g === 'AC' ? show(S.AC) : q === 'AC' ? '?' : '' }; return triFig({ A: [0, Math.tan(C * D2R)], B: [0, 0], C: [1, 0] }, { s: [L.BC, L.AC, L.AB], al: ['', '', dg(C)], rt: [['B', 'C', 'A']], label: `right triangle ABC with angle C = ${C}°` }); })(),
      });
    },
  },
  {
    id: 'bpt', lvl: 2, bn: 'থেলসের উপপাদ্য (BPT) ও মধ্যবিন্দু উপপাদ্য',
    gen() {
      const mode = pick(['ec', 'de', 'area', 'mid']);
      let m, n;
      do { m = ri(1, 6); n = ri(1, 6); } while (m === n || gcd(m, n) !== 1);
      if (mode === 'ec') {
        const t1 = ri(1, 5), t2 = ri(1, 6);
        return mk({
          en: `In triangle ABC, DE ∥ BC with D on AB and E on AC. If AD = ${m * t1} cm, DB = ${n * t1} cm and AE = ${m * t2} cm, find EC.`,
          bn: `ত্রিভুজ ABC-তে DE ∥ BC, যেখানে D, AB-র উপর ও E, AC-র উপর। AD = ${m * t1} সেমি, DB = ${n * t1} সেমি এবং AE = ${m * t2} সেমি হলে EC কত?`,
          ans: n * t2, unit: ' cm', wrong: [(m * m * t2) / n, m * t2 + n * t1 - m * t1, (m + n) * t2],
          steps: ['BPT: DE ∥ BC হলে AD/DB = AE/EC', `${m * t1}/${n * t1} = ${m * t2}/EC`, `EC = ${m * t2} × ${n * t1}/${m * t1}`, `= ${n * t2} সেমি`],
          trick: 'EC = AE × (DB/AD) — উপরের অংশ উপরের সঙ্গে, নিচের অংশ নিচের সঙ্গে; সরাসরি গুণ-ভাগ।',
          fig: bptFig(m / (m + n), [['A', 'D', cm(m * t1)], ['D', 'B', cm(n * t1)], ['A', 'E', cm(m * t2)], ['E', 'C', '?']]),
        });
      }
      const t = ri(1, 8);
      if (mode === 'de') return mk({
        en: `In triangle ABC, DE ∥ BC with D on AB and E on AC. If AD : DB = ${m} : ${n} and BC = ${(m + n) * t} cm, find DE.`,
        bn: `ত্রিভুজ ABC-তে DE ∥ BC (D, AB-র উপর; E, AC-র উপর)। AD : DB = ${m} : ${n} এবং BC = ${(m + n) * t} সেমি হলে DE কত?`,
        ans: m * t, unit: ' cm', wrong: [n * t, ((m + n) * t * m) / n, ((m + n) * t) / 2],
        steps: ['△ADE ∼ △ABC, তাই DE/BC = AD/AB', `AD/AB = ${m}/(${m} + ${n}) = ${m}/${m + n}`, `DE = ${(m + n) * t} × ${m}/${m + n}`, `= ${m * t} সেমি`],
        trick: 'DE = BC × AD/AB = BC × m/(m + n) — DB নয়, পুরো AB-র সঙ্গে তুলনা।',
        fig: bptFig(m / (m + n), [['D', 'E', '?'], ['B', 'C', cm((m + n) * t)]], { txt: [note(`AD : DB = ${m} : ${n}`)] }),
      });
      if (mode === 'area') {
        const ask = pick(['trap', 'abc']), ADE = m * m * t, ABC = (m + n) ** 2 * t;
        return mk({
          en: `In triangle ABC, DE ∥ BC with D on AB and E on AC, and AD : DB = ${m} : ${n}. If the area of △ADE is ${ADE} cm², find the area of ${ask === 'trap' ? 'the trapezium DBCE' : '△ABC'}.`,
          bn: `ত্রিভুজ ABC-তে DE ∥ BC এবং AD : DB = ${m} : ${n}। △ADE-এর ক্ষেত্রফল ${ADE} বর্গ সেমি হলে ${ask === 'trap' ? 'ট্রাপিজিয়াম DBCE' : '△ABC'}-এর ক্ষেত্রফল কত?`,
          ans: ask === 'trap' ? ABC - ADE : ABC, unit: ' cm²', wrong: ask === 'trap' ? [ABC, n * n * t, (ADE * n) / m] : [ABC - ADE, (ADE * (m + n)) / m, n * n * t],
          steps: [`AD : AB = ${m} : ${m + n}`, `ক্ষেত্রফল ADE : ABC = ${m}² : ${m + n}² = ${m * m} : ${(m + n) ** 2}`, `1 ভাগ = ${ADE}/${m * m} = ${t}, △ABC = ${(m + n) ** 2} × ${t} = ${ABC}`, ...(ask === 'trap' ? [`DBCE = ${ABC} − ${ADE} = ${ABC - ADE} বর্গ সেমি`] : [`= ${ABC} বর্গ সেমি`])],
          trick: `ক্ষেত্রফল ভাগে: ছোট △ = m², বড় △ = (m + n)², ট্রাপিজিয়াম = (m + n)² − m² ভাগ — 1 ভাগের মান বসাও।`,
          fig: bptFig(m / (m + n), [], { poly: [['A', 'B', 'C'], { p: ['A', 'D', 'E'], fill: true }], txt: [note(`AD : DB = ${m} : ${n}`), note2(`△ADE = ${ADE} cm²`)], hide: [] }),
        });
      }
      const sub = pick(['per', 'area', 'side']);
      if (sub === 'per') {
        const a = ri(6, 40), b = ri(6, 40), c = ri(Math.abs(a - b) + 1, a + b - 1);
        return mk({
          en: `D, E and F are the mid-points of the sides of a triangle whose sides are ${a} cm, ${b} cm and ${c} cm. Find the perimeter of △DEF.`,
          bn: `${a} সেমি, ${b} সেমি ও ${c} সেমি বাহুর একটি ত্রিভুজের বাহুগুলোর মধ্যবিন্দু D, E, F। △DEF-এর পরিসীমা কত?`,
          ans: (a + b + c) / 2, unit: ' cm', wrong: [a + b + c, (a + b + c) / 4, (a + b + c) / 3],
          steps: ['মধ্যবিন্দু উপপাদ্য: দুই বাহুর মধ্যবিন্দু যোগকারী রেখা = তৃতীয় বাহুর অর্ধেক', `△DEF-এর বাহু = ${f(a / 2)}, ${f(b / 2)}, ${f(c / 2)}`, `পরিসীমা = (${a} + ${b} + ${c})/2 = ${f((a + b + c) / 2)} সেমি`],
          trick: 'মধ্যবিন্দু ত্রিভুজের পরিসীমা = মূল পরিসীমার অর্ধেক — বাহুগুলো আলাদা করে অর্ধেক করতে হয় না।',
          fig: (() => { const T = triS(c, b, a); return scene({ ...T, D: mid(T.B, T.C), E: mid(T.C, T.A), F: mid(T.A, T.B) }, { poly: [['A', 'B', 'C'], { p: ['D', 'E', 'F'], accent: true }], cen: ['A', 'B', 'C'], sl: [['B', 'C', cm(c)], ['C', 'A', cm(b)], ['A', 'B', cm(a)]], txt: [note('perimeter of △DEF = ?')], label: 'mid-point triangle DEF' }); })(),
        });
      }
      if (sub === 'area') {
        const S = 4 * ri(3, 60);
        return mk({
          en: `D, E and F are the mid-points of sides BC, CA and AB of △ABC. If the area of △ABC is ${S} cm², find the area of △DEF.`,
          bn: `△ABC-র BC, CA ও AB বাহুর মধ্যবিন্দু যথাক্রমে D, E, F। △ABC-র ক্ষেত্রফল ${S} বর্গ সেমি হলে △DEF-এর ক্ষেত্রফল কত?`,
          ans: S / 4, unit: ' cm²', wrong: [S / 2, S / 3, (3 * S) / 4],
          steps: ['মধ্যবিন্দু যোগ করলে △ABC চারটি সমান (সর্বসম) ত্রিভুজে ভাগ হয়', `△DEF = ${S} ÷ 4`, `= ${S / 4} বর্গ সেমি`],
          trick: 'চারটি সর্বসম ত্রিভুজ — মাঝেরটি ঠিক ¼।',
          fig: (() => { const T = triA(64, 52); return scene({ ...T, D: mid(T.B, T.C), E: mid(T.C, T.A), F: mid(T.A, T.B) }, { poly: [['A', 'B', 'C'], { p: ['D', 'E', 'F'], fill: true, accent: true }], cen: ['A', 'B', 'C'], txt: [note(`△ABC = ${S} cm²`), note2('△DEF = ?')], label: 'mid-point triangle DEF' }); })(),
        });
      }
      const x = ri(3, 40);
      return mk({
        en: `In △ABC, D and E are the mid-points of AB and AC respectively. If DE = ${x} cm, find BC.`,
        bn: `△ABC-তে AB ও AC-র মধ্যবিন্দু যথাক্রমে D ও E। DE = ${x} সেমি হলে BC কত?`,
        ans: 2 * x, unit: ' cm', wrong: [x, x / 2, 3 * x],
        steps: ['মধ্যবিন্দু উপপাদ্য: DE ∥ BC এবং DE = BC/2', `BC = 2 × ${x}`, `= ${2 * x} সেমি`],
        trick: 'মধ্যবিন্দু রেখা = তৃতীয় বাহুর অর্ধেক, তাই BC = 2 × DE।',
        fig: bptFig(0.5, [['D', 'E', cm(x)], ['B', 'C', '?']], { tk: [['A', 'D'], ['D', 'B'], ['A', 'E', 2], ['E', 'C', 2]] }),
      });
    },
  },
  {
    id: 'similar', lvl: 2, bn: 'সদৃশ ত্রিভুজের ক্ষেত্রফল',
    gen() {
      const [a, b] = pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 7], [1, 2], [1, 3], [4, 7], [5, 6], [3, 7], [2, 7]]), k = ri(1, 9), X = a * a * k, Y = b * b * k;
      const mode = pick(['area', 'side', 'alt', 'bow', 'bow', 'perim']);
      // two similar triangles ABC (small) and PQR (large), scale a : b
      const two = (sl, nt) => {
        const T = triA(58, 66), Pt = {}, z = b / a, dx = 1.6;
        ['A', 'B', 'C'].forEach((v, i) => { Pt[v] = T[v]; Pt['PQR'[i]] = [T[v][0] * z + dx, T[v][1] * z]; });
        return scene(Pt, { poly: [['A', 'B', 'C'], ['P', 'Q', 'R']], groups: [['A', 'B', 'C'], ['P', 'Q', 'R']], sl, txt: nt.map((t, i) => (i ? note2(t) : note(t))), label: 'two similar triangles ABC and PQR' });
      };
      if (mode === 'bow') {
        const t = ri(1, 5), u = ri(2, 6), nm = pick([['A', 'B', 'C', 'D', 'O'], ['P', 'Q', 'R', 'S', 'O'], ['K', 'L', 'M', 'N', 'X']]), [A, B, C, D, O] = nm;
        const pt = { [O]: [0, 0], [A]: [-0.55 * a, a], [B]: [0.75 * a, a] };
        pt[D] = [0.55 * b, -b]; pt[C] = [-0.75 * b, -b];
        return mk({
          en: `In the figure, ${A}${B} ∥ ${C}${D} and the segments ${A}${D} and ${B}${C} intersect at ${O}. If ${A}${O} = ${a * t} cm, ${O}${D} = ${b * t} cm and ${A}${B} = ${a * u} cm, find ${C}${D}.`,
          bn: `চিত্রে ${A}${B} ∥ ${C}${D} এবং ${A}${D} ও ${B}${C} রেখাংশ ${O} বিন্দুতে ছেদ করে। ${A}${O} = ${a * t} সেমি, ${O}${D} = ${b * t} সেমি এবং ${A}${B} = ${a * u} সেমি হলে ${C}${D} কত?`,
          ans: b * u, unit: ' cm', wrong: [(a * u * a) / b, a * u + (b - a) * t, (b * b * u) / a],
          steps: [`${A}${B} ∥ ${C}${D} → ∠${O}${A}${B} = ∠${O}${D}${C} (একান্তর), ∠${A}${O}${B} = ∠${D}${O}${C} (বিপ্রতীপ)`, `△${O}${A}${B} ∼ △${O}${D}${C} → ${A}${B}/${D}${C} = ${A}${O}/${O}${D}`, `${C}${D} = ${a * u} × ${b * t}/${a * t}`, `= ${b * u} সেমি`],
          trick: `"X" আকারে দুই ত্রিভুজ সদৃশ: ${C}${D} = ${A}${B} × (${O}${D}/${A}${O}) — অনুরূপ বাহু মেলাও (${A} ↔ ${D}, ${B} ↔ ${C})।`,
          fig: scene(pt, { poly: [[A, O, B], [D, O, C]], groups: [[A, O, B], [D, O, C]], sl: [[A, O, cm(a * t)], [O, D, cm(b * t)], [A, B, cm(a * u)], [C, D, '?']], off: { [O]: [16, 0] }, label: `${A}${B} parallel to ${C}${D}, ${A}${D} and ${B}${C} meet at ${O}` }),
        });
      }
      if (mode === 'perim') {
        const s = b * ri(2, 6), P1 = a * ri(6, 14), P2 = (P1 * b) / a;
        return mk({
          en: `The perimeters of two similar triangles ABC and PQR are ${P1} cm and ${P2} cm respectively. If PQ = ${s} cm, find AB.`,
          bn: `দুটি সদৃশ ত্রিভুজ ABC ও PQR-এর পরিসীমা যথাক্রমে ${P1} সেমি ও ${P2} সেমি। PQ = ${s} সেমি হলে AB কত?`,
          ans: (s * a) / b, unit: ' cm', wrong: [(s * b) / a, (s * a * a) / (b * b), s - (P2 - P1) / 3 > 0 ? s - (P2 - P1) / 3 : s / 2 + 1],
          steps: ['সদৃশ ত্রিভুজে পরিসীমার অনুপাত = অনুরূপ বাহুর অনুপাত', `AB/PQ = ${P1}/${P2} = ${a}/${b}`, `AB = ${s} × ${a}/${b} = ${f((s * a) / b)} সেমি`],
          trick: 'পরিসীমা বাহুর মতোই সরল অনুপাতে চলে (বর্গ নয়) — PQ-কে পরিসীমার অনুপাতে গুণ করো।',
          fig: two([['A', 'B', '?'], ['P', 'Q', cm(s)]], [`perimeters ${P1} : ${P2}`]),
        });
      }
      if (mode === 'side') {
        const s = a * ri(2, 6);
        return mk({
          en: `The areas of two similar triangles are ${X} cm² and ${Y} cm². If a side of the smaller triangle is ${s} cm, find the corresponding side of the larger.`,
          bn: `দুটি সদৃশ ত্রিভুজের ক্ষেত্রফল ${X} বর্গ সেমি ও ${Y} বর্গ সেমি। ছোটটির একটি বাহু ${s} সেমি হলে বড়টির অনুরূপ বাহু কত?`,
          ans: (s * b) / a, unit: ' cm', wrong: [(s * b * b) / (a * a), s + b - a, (s * Y) / X],
          steps: [`বাহুর অনুপাত = √(${X}/${Y}) = √(${a * a}/${b * b}) = ${a}/${b}`, `বড় বাহু = ${s} × ${b}/${a}`, `= ${f((s * b) / a)} সেমি`],
          trick: 'ক্ষেত্রফলের অনুপাতের বর্গমূল = বাহুর অনুপাত: পূর্ণবর্গ ভাগ করে নাও।',
          fig: two([['A', 'B', cm(s)], ['P', 'Q', '?']], [`areas ${X} : ${Y} cm²`]),
        });
      }
      const alt = mode === 'alt';
      return mk({
        en: `Two similar triangles have corresponding ${alt ? 'altitudes' : 'sides'} in the ratio ${a}:${b}. If the area of the smaller triangle is ${X} cm², find the area of the larger.`,
        bn: `দুটি সদৃশ ত্রিভুজের অনুরূপ ${alt ? 'উচ্চতার' : 'বাহুর'} অনুপাত ${a}:${b}। ছোটটির ক্ষেত্রফল ${X} বর্গ সেমি হলে বড়টির ক্ষেত্রফল কত?`,
        ans: Y, unit: ' cm²', wrong: [(X * b) / a, (X * b * b) / a, (Y * b) / a],
        steps: [`সদৃশ ত্রিভুজের ক্ষেত্রফলের অনুপাত = অনুরূপ ${alt ? 'উচ্চতার' : 'বাহুর'} অনুপাতের বর্গ`, `ক্ষেত্রফলের অনুপাত = ${a}² : ${b}² = ${a * a} : ${b * b}`, `বড়টির ক্ষেত্রফল = ${X} × ${b * b}/${a * a}`, `= ${f(Y)} বর্গ সেমি`],
        trick: 'বাহু, উচ্চতা, মধ্যমা, পরিসীমা — সব একই অনুপাতে; ক্ষেত্রফল তার বর্গে: বড় = ছোট × (b/a)²।',
        fig: two([], [`${alt ? 'altitudes' : 'sides'} ${a} : ${b}`, `area(ABC) = ${X} cm², area(PQR) = ?`]),
      });
    },
  },
  {
    id: 'althyp', lvl: 2, bn: 'অতিভুজের উপর লম্ব',
    gen() {
      // right angle at A, AD ⟂ BC; BD = x along BC (length L)
      const af = (x, L, sl, txt = []) => scene({ A: [x, Math.sqrt(x * (L - x))], B: [0, 0], C: [L, 0], D: [x, 0] }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { dash: true, accent: true }]], rt: [['A', 'B', 'C'], ['D', 'C', 'A']], sl, txt, off: { D: [0, 16] }, label: 'right triangle ABC with altitude AD on hypotenuse BC' });
      const mode = pick(['alt', 'mean', 'leg']);
      if (mode === 'alt') {
        let s, a, b, c, h;
        do { ({ s } = trip(100)); [a, b, c] = s; h = (a * b) / c; } while (!clean(h));
        return mk({
          en: `In △ABC, ∠A = 90°, AB = ${a} cm and AC = ${b} cm. AD is drawn perpendicular to BC. Find AD.`,
          bn: `△ABC-তে ∠A = 90°, AB = ${a} সেমি ও AC = ${b} সেমি। BC-র উপর AD লম্ব। AD কত?`,
          ans: h, unit: ' cm', wrong: [c / 2, (a + b) / 2, (a * b) / (a + b)],
          steps: [`BC = √(${a * a} + ${b * b}) = ${c} সেমি`, 'ক্ষেত্রফল দুভাবে: ½ × AB × AC = ½ × BC × AD', `AD = ${a} × ${b}/${c}`, `= ${f(h)} সেমি`],
          trick: 'AD = (AB × AC) ÷ BC — ক্ষেত্রফল দুইভাবে লিখলেই এই সূত্র; ত্রয়ী থেকে BC সরাসরি।',
          fig: af((a * a) / c, c, [['A', 'B', cm(a)], ['A', 'C', cm(b)], ['A', 'D', '?', { away: 'B' }]]),
        });
      }
      let p, q;
      do { p = ri(1, 6); q = ri(1, 7); } while (p >= q);
      const s = ri(1, 4);
      if (mode === 'mean') {
        const [BD, DC] = shuffle([p * p * s, q * q * s]);
        return mk({
          en: `In △ABC, ∠A = 90° and AD ⟂ BC. If BD = ${BD} cm and DC = ${DC} cm, find AD.`,
          bn: `△ABC-তে ∠A = 90° এবং AD ⟂ BC। BD = ${BD} সেমি ও DC = ${DC} সেমি হলে AD কত?`,
          ans: p * q * s, unit: ' cm', wrong: [(BD + DC) / 2, BD * DC, Math.abs(DC - BD)],
          steps: ['△ABD ∼ △CAD, তাই AD² = BD × DC', `AD² = ${BD} × ${DC} = ${BD * DC}`, `AD = ${p * q * s} সেমি`],
          trick: 'AD = √(BD × DC) — গুণোত্তর গড়; বর্গ সংখ্যার গুণফল হলে মুখে মুখে।',
          fig: af(BD, BD + DC, [['B', 'D', cm(BD)], ['D', 'C', cm(DC)], ['A', 'D', '?', { away: 'B' }]]),
        });
      }
      return mk({
        en: `In △ABC, ∠A = 90° and AD ⟂ BC. If BD = ${p * p * s} cm and BC = ${q * q * s} cm, find AB.`,
        bn: `△ABC-তে ∠A = 90° এবং AD ⟂ BC। BD = ${p * p * s} সেমি ও BC = ${q * q * s} সেমি হলে AB কত?`,
        ans: p * q * s, unit: ' cm', wrong: [Math.round(Math.sqrt(q * q * s * (q * q - p * p) * s) * 100) / 100, (p * p + q * q) * s / 2, q * q * s - p * p * s],
        steps: ['△ABD ∼ △CBA, তাই AB² = BD × BC', `AB² = ${p * p * s} × ${q * q * s} = ${p * p * q * q * s * s}`, `AB = ${p * q * s} সেমি`],
        trick: 'AB = √(BD × BC) — B-এর পাশের টুকরো × পুরো অতিভুজ।',
        fig: af(p * p * s, q * q * s, [['B', 'D', cm(p * p * s)], ['A', 'B', '?']], [note(`BC = ${q * q * s} cm`)]),
      });
    },
  },
  {
    id: 'centres', lvl: 3, bn: 'অন্তঃকেন্দ্র, লম্ববিন্দু, পরিকেন্দ্র',
    gen() {
      const v = pick(['I', 'H', 'O', 'Ir', 'Or', 'Hr', 'IBC', 'IH']), A = 2 * ri(12, v === 'H' || v === 'Hr' ? 36 : 44);
      const all = [90 + A / 2, 180 - A, 2 * A, 90 - A / 2];
      const Bq = Math.round((180 - A) / 2 + ri(-10, 10));
      const tr = 'তিন কেন্দ্রের তিন সূত্র: অন্তঃকেন্দ্রে 90 + A/2, লম্ববিন্দুতে 180 − A, পরিকেন্দ্রে 2A — উত্তর বসিয়ে মেলাও।';
      if (v === 'IH') {
        const y = 90 + A / 2;
        return mk({
          en: `In △ABC, I is the incentre and H is the orthocentre. If ∠BIC = ${y}°, find ∠BHC.`, bn: `△ABC-র অন্তঃকেন্দ্র I ও লম্ববিন্দু H। ∠BIC = ${y}° হলে ∠BHC কত?`,
          ans: 180 - A, unit: '°', wrong: [y, A, 2 * A === 180 - A ? 90 : 2 * A],
          steps: ['∠BIC = 90° + A/2', `A/2 = ${y}° − 90° = ${A / 2}° → ∠A = ${A}°`, '∠BHC = 180° − ∠A', `= ${180 - A}°`],
          trick: 'সরাসরি: ∠BHC = 360° − 2∠BIC (কারণ A = 2(∠BIC − 90°))।',
          fig: centreFig(A, Bq, 'I', { ax: dg(y), txt: [note('H = orthocentre, ∠BHC = ?')], label: 'triangle with incentre I' }),
        });
      }
      if (v === 'Hr') {
        const y = 180 - A;
        return mk({
          en: `H is the orthocentre of △ABC. If ∠BHC = ${y}°, find ∠BAC.`, bn: `△ABC-র লম্ববিন্দু H। ∠BHC = ${y}° হলে ∠BAC কত?`,
          ans: A, unit: '°', wrong: [2 * (y - 90) > 0 ? 2 * (y - 90) : y / 2, y / 2, 90 - A / 2],
          steps: ['লম্ববিন্দুতে ∠BHC = 180° − ∠A', `${y}° = 180° − ∠A`, `∠A = 180° − ${y}° = ${A}°`],
          trick: '∠A ও ∠BHC সম্পূরক (দুই উচ্চতার পায়ে দুটো 90°) — 180 থেকে বিয়োগ।',
          fig: centreFig(A, Bq, 'H', { al: ['?'], ax: dg(y) }),
        });
      }
      if (v === 'IBC') {
        let B, C2; do { B = 2 * ri(10, 40); C2 = 2 * ri(10, 40); } while (B + C2 >= 170);
        const y = 180 - (B + C2) / 2;
        return mk({
          en: `In △ABC, ∠ABC = ${B}° and ∠ACB = ${C2}°. The bisectors of ∠B and ∠C meet at I. Find ∠BIC.`, bn: `△ABC-তে ∠ABC = ${B}° ও ∠ACB = ${C2}°। ∠B ও ∠C-এর সমদ্বিখণ্ডক I বিন্দুতে মিলিত। ∠BIC কত?`,
          ans: y, unit: '°', wrong: [180 - B - C2, (B + C2) / 2, 90 + (B + C2) / 2 < 180 ? 90 + (B + C2) / 2 : y + 10],
          steps: [`∠IBC = ${B}°/2 = ${B / 2}°, ∠ICB = ${C2}°/2 = ${C2 / 2}°`, `△BIC-তে ∠BIC = 180° − ${B / 2}° − ${C2 / 2}°`, `= ${y}°`],
          trick: 'এক লাইনে: ∠BIC = 180° − (B + C)/2 (= 90° + A/2)।',
          fig: centreFig(180 - B - C2, B, 'I', { al: ['', dg(B), dg(C2)], ax: '?' }),
        });
      }
      if (v === 'Ir') {
        const y = 90 + A / 2;
        return mk({
          en: `I is the incentre of △ABC. If ∠BIC = ${y}°, find ∠BAC.`, bn: `△ABC-র অন্তঃকেন্দ্র I। ∠BIC = ${y}° হলে ∠BAC কত?`,
          ans: A, unit: '°', wrong: [y - 90, 180 - y, 2 * y - 90],
          steps: ['∠BIC = 90° + A/2', `${y}° − 90° = A/2 = ${A / 2}°`, `∠A = ${A}°`],
          trick: 'উল্টো সূত্র: ∠A = 2(∠BIC − 90°)।',
          fig: centreFig(A, Bq, 'I', { al: ['?'], ax: dg(y) }),
        });
      }
      if (v === 'Or') {
        const B = ri(30, 75), C = 180 - A - B;
        if (C <= 10 || C >= 90) return this.gen();
        return mk({
          en: `O is the circumcentre of acute △ABC. If ∠BOC = ${2 * A}°, find ∠OBC.`, bn: `সূক্ষ্মকোণী △ABC-র পরিকেন্দ্র O। ∠BOC = ${2 * A}° হলে ∠OBC কত?`,
          ans: 90 - A, unit: '°', wrong: [A, 180 - 2 * A, (180 - A) / 2],
          steps: ['OB = OC (দুটোই ব্যাসার্ধ), তাই △OBC সমদ্বিবাহু', `∠OBC = (180° − ${2 * A}°)/2`, `= ${90 - A}°`],
          trick: '∠OBC = 90° − ∠BOC/2 = 90° − A — এক ধাপে।',
          fig: centreFig(A, B, 'O', { ax: dg(2 * A), ang: [['B', 'C', 'O', '?', { r: 30 }]] }),
        });
      }
      if (v === 'I') return mk({
        en: `In triangle ABC, ∠A = ${A}°. The bisectors of ∠B and ∠C meet at I. Find ∠BIC.`, bn: `ত্রিভুজ ABC-তে ∠A = ${A}°। ∠B ও ∠C-এর সমদ্বিখণ্ডক I বিন্দুতে মিলিত হয়। ∠BIC কত?`,
        ans: 90 + A / 2, unit: '°', wrong: all,
        steps: ['I হলো অন্তঃকেন্দ্র (কোণের সমদ্বিখণ্ডকগুলোর ছেদবিন্দু)', '∠BIC = 90° + ∠A/2', `= 90° + ${A / 2}°`, `= ${90 + A / 2}°`],
        trick: tr,
        fig: centreFig(A, Bq, 'I', { al: [dg(A)], ax: '?' }),
      });
      if (v === 'H') return mk({
        en: `In triangle ABC, ∠A = ${A}° and H is the orthocentre. Find ∠BHC.`, bn: `ত্রিভুজ ABC-তে ∠A = ${A}° এবং H লম্ববিন্দু। ∠BHC কত?`,
        ans: 180 - A, unit: '°', wrong: all,
        steps: ['H হলো লম্ববিন্দু (শীর্ষ থেকে বিপরীত বাহুর উপর লম্বগুলোর ছেদবিন্দু)', '∠BHC = 180° − ∠A', `= 180° − ${A}°`, `= ${180 - A}°`],
        trick: tr,
        fig: centreFig(A, Bq, 'H', { al: [dg(A)], ax: '?' }),
      });
      return mk({
        en: `In an acute-angled triangle ABC, ∠A = ${A}° and O is the circumcentre. Find ∠BOC.`, bn: `সূক্ষ্মকোণী ত্রিভুজ ABC-তে ∠A = ${A}° এবং O পরিকেন্দ্র। ∠BOC কত?`,
        ans: 2 * A, unit: '°', wrong: all,
        steps: ['O হলো পরিকেন্দ্র, অর্থাৎ পরিবৃত্তের কেন্দ্র', 'বৃত্তে কেন্দ্রস্থ কোণ = পরিধিস্থ কোণের দ্বিগুণ', `∠BOC = 2 × ∠A = 2 × ${A}°`, `= ${2 * A}°`],
        trick: tr,
        fig: centreFig(A, Bq, 'O', { al: [dg(A)], ax: '?' }),
      });
    },
  },
  {
    id: 'exbis', lvl: 3, bn: 'বহিঃসমদ্বিখণ্ডক, উচ্চতা ও সমদ্বিখণ্ডকের কোণ',
    gen() {
      const mode = pick(['ext', 'extr', 'intext', 'altbis', 'altbis']);
      if (mode === 'altbis') {
        let B, C;
        do { B = ri(40, 85); C = ri(20, 75); } while (B <= C || (B - C) % 2 || B + C >= 160);
        const T = triA(B, C), [a, b, c] = sides(T), D = foot(T.A, T.B, T.C), E = lerp(T.B, T.C, c / (b + c));
        return mk({
          en: `In △ABC, ∠B = ${B}° and ∠C = ${C}°. AD is the altitude and AE is the bisector of ∠A (D, E on BC). Find ∠DAE.`,
          bn: `△ABC-তে ∠B = ${B}° ও ∠C = ${C}°। AD উচ্চতা এবং AE হলো ∠A-র সমদ্বিখণ্ডক (D, E বাহু BC-র উপর)। ∠DAE কত?`,
          ans: (B - C) / 2, unit: '°', wrong: [B - C, (180 - B - C) / 2, 90 - B],
          steps: [`∠A = 180° − ${B}° − ${C}° = ${180 - B - C}°, ∠BAE = ${f((180 - B - C) / 2)}°`, `△ABD-তে ∠BAD = 90° − ${B}° = ${90 - B}°`, `∠DAE = ∠BAE − ∠BAD = ${f((180 - B - C) / 2)}° − ${90 - B}°`, `= ${f((B - C) / 2)}°`],
          trick: 'শর্টকাট: ∠DAE = (∠B − ∠C)/2 — ∠A লাগেই না।',
          fig: scene({ ...T, D, E }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { dash: true }], ['A', 'E', { accent: true }]], rt: [['D', 'C', 'A']], ang: [['B', 'C', 'A', dg(B)], ['C', 'A', 'B', dg(C)], ['A', 'D', 'E', '?', { r: 40 }]], off: { D: [-5, 16], E: [5, 16] }, label: 'altitude AD and angle bisector AE in triangle ABC' }),
        });
      }
      const A = 2 * ri(15, 50), Bq = Math.round((180 - A) / 2 + ri(-8, 8));
      if (mode === 'extr') {
        const y = 90 - A / 2, nm = pick([['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z']]);
        return mk({
          en: `In △${nm.join('')}, sides ${nm[0]}${nm[1]} and ${nm[0]}${nm[2]} are produced. The bisectors of the exterior angles at ${nm[1]} and ${nm[2]} meet at O. If ∠${nm[1]}O${nm[2]} = ${y}°, find ∠${nm[0]}.`,
          bn: `△${nm.join('')}-এর ${nm[0]}${nm[1]} ও ${nm[0]}${nm[2]} বাহু বাড়ানো হলো। ${nm[1]} ও ${nm[2]}-তে বহিঃস্থ কোণের সমদ্বিখণ্ডক O বিন্দুতে মিলিত। ∠${nm[1]}O${nm[2]} = ${y}° হলে ∠${nm[0]} কত?`,
          ans: A, unit: '°', wrong: [2 * y, 180 - y, 2 * y - 90 > 0 ? 2 * y - 90 : y + 20],
          steps: ['বহিঃকেন্দ্রে ∠BOC = 90° − A/2', `${y}° = 90° − A/2 → A/2 = ${90 - y}°`, `∠${nm[0]} = ${A}°`],
          trick: 'উল্টো সূত্র: ∠A = 180° − 2∠BOC।',
          fig: (() => { const F = centreFig(A, Bq, 'E', { al: ['?'], ax: dg(y) }); return F.replace(/>A</, `>${nm[0]}<`).replace(/>B</, `>${nm[1]}<`).replace(/>C</, `>${nm[2]}<`); })(),
        });
      }
      const ext = mode === 'ext';
      let fig;
      if (ext) fig = centreFig(A, Bq, 'E', { al: [dg(A)], ax: '?' });
      else {
        const T = triA(Bq, 180 - A - Bq), [a, b, c] = sides(T), E = wsum(T, [a, -b, c]);
        fig = scene({ ...T, E, D: lerp(T.B, T.C, 1.6) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['C', 'D', { dash: true }], ['B', 'E', { accent: true }], ['C', 'E', { accent: true }]], dot: ['E'], ang: [['A', 'B', 'C', dg(A)], ['E', 'B', 'C', '?', { r: 22 }]], label: 'internal bisector of B and external bisector at C meet at E' });
      }
      return mk({
        en: ext ? `In △ABC, ∠A = ${A}°. The bisectors of the exterior angles at B and C meet at O. Find ∠BOC.` : `In △ABC, ∠A = ${A}°. The bisector of ∠B and the bisector of the exterior angle at C meet at E. Find ∠BEC.`,
        bn: ext ? `△ABC-তে ∠A = ${A}°। B ও C-তে বহিঃস্থ কোণের সমদ্বিখণ্ডক O বিন্দুতে মিলিত হয়। ∠BOC কত?` : `△ABC-তে ∠A = ${A}°। ∠B-র অন্তঃসমদ্বিখণ্ডক ও C-তে বহিঃস্থ কোণের সমদ্বিখণ্ডক E বিন্দুতে মিলিত হয়। ∠BEC কত?`,
        ans: ext ? 90 - A / 2 : A / 2, unit: '°', wrong: [90 + A / 2, ext ? A / 2 : 90 - A / 2, 180 - A, A],
        steps: ext
          ? ['বহিঃস্থ সমদ্বিখণ্ডকদ্বয়ের ছেদবিন্দু = বহিঃকেন্দ্র (excentre)', '∠BOC = 90° − A/2', `= 90° − ${A / 2}°`, `= ${90 - A / 2}°`]
          : ['ধরি ∠B = 2x, ∠C = 2y; বহিঃস্থ ∠C = 2x + A (= ∠A + ∠B)', '△BEC-তে: বহিঃস্থ কোণের অর্ধেক = x + ∠BEC', 'x + A/2 = x + ∠BEC → ∠BEC = A/2', `= ${A / 2}°`],
        trick: 'তিন সূত্র: অন্তঃ-অন্তঃ 90 + A/2; বহিঃ-বহিঃ 90 − A/2; অন্তঃ-বহিঃ A/2 — শুধু ∠A লাগে।',
        fig,
      });
    },
  },
  {
    id: 'bisector', lvl: 3, bn: 'কোণের সমদ্বিখণ্ডক উপপাদ্য',
    gen() {
      let b, c, u, t;
      do { b = ri(2, 9); c = ri(2, 9); u = ri(2, 5); t = ri(1, u - 1); } while (b === c || gcd(b, c) !== 1 || (b + c) * t <= Math.abs(c - b) * u);
      const AB = c * u, AC = b * u, BC = (b + c) * t, BD = c * t;
      if (Math.random() < 0.35 && c > b) {
        // external bisector: BE/CE = AB/AC, E on BC produced beyond C
        const CE = (BC * b) / (c - b);
        if (!clean(CE)) return this.gen();
        return mk({
          en: `In △ABC, AB = ${AB} cm, AC = ${AC} cm and BC = ${BC} cm. The bisector of the exterior angle at A meets BC produced at E. Find CE.`,
          bn: `△ABC-তে AB = ${AB} সেমি, AC = ${AC} সেমি ও BC = ${BC} সেমি। A-তে বহিঃস্থ কোণের সমদ্বিখণ্ডক বর্ধিত BC-কে E বিন্দুতে ছেদ করে। CE কত?`,
          ans: CE, unit: ' cm', wrong: [(BC * b) / (b + c), BC + CE, (BC * c) / (c - b)],
          steps: ['বহিঃসমদ্বিখণ্ডক: BE/CE = AB/AC (E বাইরে)', `(${BC} + CE)/CE = ${c}/${b}`, `${b} × ${BC} = (${c} − ${b}) × CE`, `CE = ${f(CE)} সেমি`],
          trick: 'CE = BC × AC/(AB − AC) — বহিঃসমদ্বিখণ্ডকে বাহুর অন্তর দিয়ে ভাগ (অন্তঃতে যোগফল)।',
          fig: (() => { const T = triS(BC, AC, AB), E = [BC + CE, 0]; return scene({ ...T, E, _x: lerp(T.B, T.A, 1.35) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['C', 'E', { dash: true }], ['A', 'E', { accent: true }], ['A', '_x', { dash: true }]], sl: [['A', 'B', cm(AB)], ['A', 'C', cm(AC)], ['B', 'C', cm(BC)], ['C', 'E', '?']], off: { E: [0, 16], C: [0, 16] }, label: 'external bisector of angle A meets BC produced at E' }); })(),
        });
      }
      return mk({
        en: `In triangle ABC, AB = ${AB} cm, AC = ${AC} cm and BC = ${BC} cm. The bisector of ∠A meets BC at D. Find BD.`,
        bn: `ত্রিভুজ ABC-তে AB = ${AB} সেমি, AC = ${AC} সেমি এবং BC = ${BC} সেমি। ∠A-এর সমদ্বিখণ্ডক BC-কে D বিন্দুতে ছেদ করে। BD কত?`,
        ans: BD, unit: ' cm', wrong: [b * t, BC / 2, AB / 2],
        steps: ['কোণের সমদ্বিখণ্ডক বিপরীত বাহুকে সংলগ্ন বাহুদ্বয়ের অনুপাতে ভাগ করে', `BD : DC = AB : AC = ${AB} : ${AC} = ${c} : ${b}`, `BD = ${BC} × ${c}/${b + c}`, `= ${BD} সেমি`],
        trick: 'BD = BC × AB/(AB + AC) — B-র পাশের টুকরো B-র পাশের বাহুর অনুপাতে।',
        fig: (() => { const T = triS(BC, AC, AB), D = [BD, 0]; return scene({ ...T, D }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], ang: [['A', 'B', 'D', '', { r: 20 }], ['A', 'D', 'C', '', { r: 26 }]], sl: [['A', 'B', cm(AB)], ['A', 'C', cm(AC)], ['B', 'D', '?'], ['D', 'C', '']].filter((x) => x[2]), off: { D: [0, 16] }, txt: [note(`BC = ${BC} cm`)], label: 'angle bisector AD in triangle ABC' }); })(),
      });
    },
  },
  {
    id: 'median', lvl: 3, bn: 'মধ্যমার দৈর্ঘ্য (Apollonius)',
    gen() {
      const mode = pick(['len', 'len', 'third', 'sumsq', 'right', 'perp']);
      if (mode === 'perp') {
        const [p0, q0, h0] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]), t = ri(1, 3), p = p0 * t, q = q0 * t;
        return mk({
          en: `In △ABC, the medians AD and BE intersect at G at right angles. If AD = ${3 * p} cm and BE = ${3 * q} cm, find AB.`,
          bn: `△ABC-তে মধ্যমা AD ও BE পরস্পর G বিন্দুতে সমকোণে ছেদ করে। AD = ${3 * p} সেমি ও BE = ${3 * q} সেমি হলে AB কত?`,
          ans: 2 * h0 * t, unit: ' cm', wrong: [3 * h0 * t, h0 * t, Math.round(Math.sqrt(9 * p * p + 9 * q * q) / 2 * 100) / 100],
          steps: [`AG = ⅔ × ${3 * p} = ${2 * p}, BG = ⅔ × ${3 * q} = ${2 * q}`, '△AGB-তে ∠G = 90°', `AB = √(${2 * p}² + ${2 * q}²) = √${4 * p * p + 4 * q * q}`, `= ${2 * h0 * t} সেমি`],
          trick: 'AG = ⅔AD, BG = ⅔BE, তারপর পিথাগোরাস — পুরো মধ্যমা দিয়ে নয়।',
          fig: scene({ G: [0, 0], A: [0, 2 * p], D: [0, -p], B: [-2 * q, 0], E: [q, 0], C: [2 * q, -2 * p] }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }], ['B', 'E', { accent: true }]], rt: [['G', 'A', 'E']], sl: [['A', 'B', '?']], dot: ['G'], off: { G: [-12, 12] }, txt: [note(`AD = ${3 * p} cm, BE = ${3 * q} cm`)], label: 'medians AD and BE perpendicular at G' }),
        });
      }
      if (mode === 'right') {
        const { s: [a, b, c] } = trip(90);
        return mk({
          en: `In a right-angled triangle the sides containing the right angle are ${a} cm and ${b} cm. Find the length of the median drawn to the hypotenuse.`,
          bn: `একটি সমকোণী ত্রিভুজের সমকোণ সংলগ্ন বাহু ${a} সেমি ও ${b} সেমি। অতিভুজের উপর মধ্যমার দৈর্ঘ্য কত?`,
          ans: c / 2, unit: ' cm', wrong: [c, (a + b) / 2, c / 3],
          steps: [`অতিভুজ = √(${a * a} + ${b * b}) = ${c}`, 'অতিভুজের মধ্যবিন্দু হলো পরিকেন্দ্র, তাই মধ্যমা = অতিভুজ/2', `= ${f(c / 2)} সেমি`],
          trick: 'অতিভুজের মধ্যমা = অতিভুজ/2 — ত্রয়ী চিনে অতিভুজ, তারপর অর্ধেক।',
          fig: scene({ C: [0, 0], A: [0, a], B: [b, 0], M: [b / 2, a / 2] }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], rt: [['C', 'A', 'B']], seg: [['C', 'M', { accent: true }]], tk: [['A', 'M'], ['M', 'B']], sl: [['C', 'A', cm(a)], ['C', 'B', cm(b)], ['C', 'M', '?', { away: 'A' }]], label: 'median to the hypotenuse' }),
        });
      }
      if (mode === 'sumsq') {
        const a = ri(4, 25), b = ri(4, 25), c = ri(Math.abs(a - b) + 1, a + b - 1), S = a * a + b * b + c * c;
        return mk({
          en: `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm. Find the sum of the squares of its medians (in cm²).`,
          bn: `একটি ত্রিভুজের বাহু ${a} সেমি, ${b} সেমি ও ${c} সেমি। মধ্যমাগুলোর বর্গের যোগফল (বর্গ সেমি) কত?`,
          ans: (3 * S) / 4, wrong: [S, S / 2, (4 * S) / 3],
          steps: ['মধ্যমার বর্গের যোগফল = (3/4) × বাহুর বর্গের যোগফল', `বাহুর বর্গের যোগফল = ${a * a} + ${b * b} + ${c * c} = ${S}`, `= 3/4 × ${S} = ${f((3 * S) / 4)}`],
          trick: 'মধ্যমা² যোগফল = ¾ × বাহু² যোগফল — একটা একটা মধ্যমা বের করার দরকার নেই।',
          fig: (() => { const T = triS(a, b, c); return scene({ ...T, D: mid(T.B, T.C), E: mid(T.C, T.A), F: mid(T.A, T.B) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { dash: true, accent: true }], ['B', 'E', { dash: true, accent: true }], ['C', 'F', { dash: true, accent: true }]], sl: [['B', 'C', cm(a)], ['C', 'A', cm(b)], ['A', 'B', cm(c)]], txt: [note('AD² + BE² + CF² = ?')], hide: ['D', 'E', 'F'], label: 'triangle with its three medians' }); })(),
        });
      }
      const [a, b, c, m] = pick(MED), sw = Math.random() < 0.5, [AB, AC] = sw ? [c, b] : [b, c];
      if (mode === 'third') return mk({
        en: `In △ABC, AB = ${AB} cm, AC = ${AC} cm and the median AD = ${m} cm. Find BC.`,
        bn: `△ABC-তে AB = ${AB} সেমি, AC = ${AC} সেমি এবং মধ্যমা AD = ${m} সেমি। BC কত?`,
        ans: a, unit: ' cm', wrong: [a / 2, 2 * m, a + 2],
        steps: ['Apollonius: AB² + AC² = 2(AD² + BD²)', `${AB * AB} + ${AC * AC} = 2(${m * m} + BD²)`, `BD² = ${(AB * AB + AC * AC) / 2} − ${m * m} = ${(a * a) / 4} → BD = ${a / 2}`, `BC = 2 × ${a / 2} = ${a} সেমি`],
        trick: 'BC² = 2AB² + 2AC² − 4AD² — সরাসরি BC², আলাদা করে BD লাগবে না।',
        fig: (() => { const T = triS(a, AC, AB); return scene({ ...T, D: mid(T.B, T.C) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], tk: [['B', 'D'], ['D', 'C']], sl: [['A', 'B', cm(AB)], ['A', 'C', cm(AC)], ['A', 'D', cm(m), { away: 'C' }]], off: { D: [0, 16] }, txt: [note('BC = ?')], label: 'median AD of triangle ABC' }); })(),
      });
      return mk({
        en: `In △ABC, AB = ${AB} cm, AC = ${AC} cm and BC = ${a} cm. Find the length of the median AD.`,
        bn: `△ABC-তে AB = ${AB} সেমি, AC = ${AC} সেমি এবং BC = ${a} সেমি। মধ্যমা AD-এর দৈর্ঘ্য কত?`,
        ans: m, unit: ' cm', wrong: [(AB + AC) / 2, a / 2, m + 1],
        steps: ['Apollonius: AD² = (2AB² + 2AC² − BC²)/4', `= (2 × ${AB * AB} + 2 × ${AC * AC} − ${a * a})/4`, `= ${2 * AB * AB + 2 * AC * AC - a * a}/4 = ${m * m}`, `AD = ${m} সেমি`],
        trick: 'AD = ½√(2b² + 2c² − a²) — যে বাহুতে মধ্যমা পড়ে তার বর্গই বিয়োগ।',
        fig: (() => { const T = triS(a, AC, AB); return scene({ ...T, D: mid(T.B, T.C) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], tk: [['B', 'D'], ['D', 'C']], sl: [['A', 'B', cm(AB)], ['A', 'C', cm(AC)], ['A', 'D', '?', { away: 'C' }]], off: { D: [0, 16] }, txt: [note(`BC = ${a} cm`)], label: 'median AD of triangle ABC' }); })(),
      });
    },
  },
  {
    id: 'rightr', lvl: 3, bn: 'সমকোণী ত্রিভুজের অন্তঃ/পরিব্যাসার্ধ',
    gen() {
      const { s: [a, b, c] } = trip(100), r = (a + b - c) / 2, R = c / 2, mode = pick(['in', 'circ', 'dist', 'gh']);
      const base = { C: [0, 0], A: [0, a], B: [b, 0] };
      const rf = (o) => scene({ ...base, ...(o.P || {}) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], rt: [['C', 'A', 'B']], sl: [['C', 'A', cm(a)], ['C', 'B', cm(b)], ['A', 'B', cm(c)]], ...o, label: 'right triangle ABC (right angle at C)' });
      if (mode === 'gh') {
        if (c % 3 && Math.random() < 0.6) return this.gen();
        return mk({
          en: `In △ABC, ∠C = 90°, AC = ${a} cm and BC = ${b} cm. Find the distance between its centroid G and orthocentre H.`,
          bn: `△ABC-তে ∠C = 90°, AC = ${a} সেমি ও BC = ${b} সেমি। ভরকেন্দ্র G ও লম্ববিন্দু H-এর দূরত্ব কত?`,
          ans: c / 3, unit: ' cm', wrong: [c / 2, c / 6, (2 * c) / 3],
          steps: [`AB = √(${a * a} + ${b * b}) = ${c}`, 'H = সমকোণের শীর্ষ C; CM (M = AB-র মধ্যবিন্দু) মধ্যমা = c/2', `G মধ্যমাকে 2 : 1 ভাগ করে → CG = ⅔ × ${c}/2 = ${f(c / 3)} সেমি`],
          trick: 'সমকোণী ত্রিভুজে: OH = c/2, GH = c/3, OG = c/6 (O = পরিকেন্দ্র)।',
          fig: rf({ P: { M: [b / 2, a / 2], G: [b / 3, a / 3] }, seg: [['C', 'M', { dash: true }], ['C', 'G', { accent: true, w: 3.5 }]], dot: ['G', 'M'], sl: [['C', 'A', cm(a)], ['C', 'B', cm(b)]], off: { C: [-14, 14], G: [4, -14] }, txt: [note('H = C, GH = ?')] }),
        });
      }
      if (mode === 'dist') {
        if (c % 6 && Math.random() < 0.5) return this.gen();
        return mk({
          en: `The sides of a right-angled triangle are ${a} cm, ${b} cm and ${c} cm. Find the distance between its circumcentre and its orthocentre.`,
          bn: `একটি সমকোণী ত্রিভুজের বাহু ${a} সেমি, ${b} সেমি ও ${c} সেমি। এর পরিকেন্দ্র ও লম্ববিন্দুর দূরত্ব কত?`,
          ans: c / 2, unit: ' cm', wrong: [c, c / 3, c / 6],
          steps: ['সমকোণী ত্রিভুজে লম্ববিন্দু = সমকোণের শীর্ষ', 'পরিকেন্দ্র = অতিভুজের মধ্যবিন্দু', `দূরত্ব = অতিভুজের মধ্যমা = ${c}/2 = ${f(c / 2)} সেমি`],
          trick: 'H = সমকোণী শীর্ষ, O = অতিভুজের মধ্যবিন্দু → OH = অতিভুজ/2। (GH = c/3, OG = c/6)',
          fig: rf({ P: { O: [b / 2, a / 2] }, seg: [['C', 'O', { accent: true, dash: true }]], dot: ['O'], off: { C: [-14, 14] }, txt: [note('H = C, OH = ?')] }),
        });
      }
      const inr = mode === 'in';
      return mk({
        en: `The sides of a right-angled triangle are ${a} cm, ${b} cm and ${c} cm. Find its ${inr ? 'inradius' : 'circumradius'}.`,
        bn: `একটি সমকোণী ত্রিভুজের বাহু ${a} সেমি, ${b} সেমি ও ${c} সেমি। এর ${inr ? 'অন্তঃব্যাসার্ধ' : 'পরিব্যাসার্ধ'} কত?`,
        ans: inr ? r : R, unit: ' cm', wrong: [inr ? R : r, (a + b) / 2, c / 3],
        steps: inr
          ? ['সমকোণী ত্রিভুজে অন্তঃব্যাসার্ধ r = (লম্ব + ভূমি − অতিভুজ)/2', `= (${a} + ${b} − ${c})/2`, `= ${a + b - c}/2 = ${f(r)} সেমি`]
          : ['সমকোণী ত্রিভুজে অতিভুজই পরিবৃত্তের ব্যাস', `পরিব্যাসার্ধ R = অতিভুজ/2 = ${c}/2`, `= ${f(R)} সেমি`],
        trick: inr ? 'r = (a + b − c)/2 — ক্ষেত্রফল/s করার দরকার নেই।' : 'R = অতিভুজ/2 — অতিভুজই পরিবৃত্তের ব্যাস।',
        fig: inr ? rf({ P: { I: [r, r], _t: [r, 0] }, circ: [['I', r, { accent: true }]], seg: [['I', '_t', { accent: true }]], dot: ['I'], hide: ['I'], txt: [note('r = ?')] }) : rf({ P: { O: [b / 2, a / 2] }, circ: [['O', c / 2, { accent: true, dash: true }]], extra: [[b / 2 - c / 2, a / 2 - c / 2], [b / 2 + c / 2, a / 2 + c / 2]], dot: ['O'], hide: ['O'], txt: [note('R = ?')] }),
      });
    },
  },
  {
    id: 'rabc', lvl: 3, bn: 'R = abc/4Δ ও r = Δ/s',
    gen() {
      const H = pick(HERON), k = ri(1, 3), [a, b, c] = shuffle(H.slice(0, 3).map((v) => v * k)), D = H[3] * k * k, s = (a + b + c) / 2, P = a * b * c;
      const isR = Math.random() < 0.55, u = ' cm';
      const ans = (isR ? frac(P, 4 * D) : frac(D, s)) + u;
      return mkS({
        en: `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm. Find its ${isR ? 'circumradius' : 'inradius'}.`,
        bn: `একটি ত্রিভুজের বাহু ${a} সেমি, ${b} সেমি ও ${c} সেমি। এর ${isR ? 'পরিব্যাসার্ধ (R)' : 'অন্তঃব্যাসার্ধ (r)'} কত?`,
        ans,
        wrong: (isR ? [frac(P, 2 * D), frac(D, s), frac(P, D), frac(P, 4 * D * 2), frac(P + 4 * D, 4 * D)] : [frac(D, 2 * s), frac(P, 4 * D), frac(2 * D, s), frac(D + s, s), frac(D, s + 1)]).map((x) => x + u),
        steps: [`s = (${a} + ${b} + ${c})/2 = ${s}`, `Δ = √(${s} × ${s - a} × ${s - b} × ${s - c}) = ${D}`, isR ? `R = abc/(4Δ) = ${P}/(4 × ${D}) = ${P}/${4 * D}` : `r = Δ/s = ${D}/${s}`, `= ${ans.replace(u, ' সেমি')}`],
        trick: isR ? 'R = abc/(4Δ): আগে চেনা ত্রিভুজ থেকে Δ, তারপর গুণফলকে 4Δ দিয়ে কাটাকাটি।' : 'r = Δ/s: চেনা ত্রিভুজ থেকে Δ, অর্ধপরিসীমা দিয়ে ভাগ।',
        fig: (() => { const T = triS(a, b, c), X = isR ? circumc(T) : incentre(T), rr = isR ? dist(X, T.A) : inradius(T); return scene({ ...T, [isR ? 'O' : 'I']: X }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], circ: [[isR ? 'O' : 'I', rr, { accent: true, dash: isR }]], extra: [[X[0] - rr, X[1] - rr], [X[0] + rr, X[1] + rr]], dot: [isR ? 'O' : 'I'], hide: [isR ? 'O' : 'I'], sl: [['B', 'C', cm(a)], ['C', 'A', cm(b)], ['A', 'B', cm(c)]], txt: [note(isR ? 'R = ?' : 'r = ?')], label: isR ? 'triangle with circumcircle' : 'triangle with incircle' }); })(),
      });
    },
  },
  {
    id: 'arear', lvl: 3, bn: 'ত্রিভুজের ভেতরে ক্ষেত্রফলের অনুপাত',
    gen() {
      const mode = pick(['cent', 'side', 'two', 'two', 'gpar']);
      const gparF = (nt) => { const T = triA(60, 56), M = mid(T.B, T.C), G = lerp(T.A, M, 2 / 3); return scene({ ...T, D: lerp(T.A, T.B, 2 / 3), E: lerp(T.A, T.C, 2 / 3), G, M }, { poly: [['A', 'B', 'C'], { p: ['A', 'D', 'E'], fill: true }], cen: ['A', 'B', 'C'], seg: [['D', 'E', { accent: true }], ['A', 'M', { dash: true }]], dot: ['G'], off: { G: [10, -10], M: [0, 16], D: [-14, -6], E: [14, -6] }, txt: [note(nt)], label: 'line through centroid parallel to BC' }); };
      if (mode === 'gpar') {
        const S = 9 * ri(2, 30), quad = Math.random() < 0.5, askR = Math.random() < 0.35;
        if (askR) return mkS({
          en: `A line through the centroid G of △ABC, parallel to BC, meets AB at D and AC at E. Find the ratio of the area of △ADE to the area of quadrilateral DBCE.`,
          bn: `△ABC-র ভরকেন্দ্র G দিয়ে BC-র সমান্তরাল রেখা AB-কে D ও AC-কে E বিন্দুতে ছেদ করে। △ADE ও চতুর্ভুজ DBCE-র ক্ষেত্রফলের অনুপাত কত?`,
          ans: '4 : 5', wrong: ['4 : 9', '2 : 3', '2 : 1', '5 : 4'],
          steps: ['AG : AM = 2 : 3 (M = BC-র মধ্যবিন্দু), তাই AD : AB = 2 : 3', '△ADE ∼ △ABC → ক্ষেত্রফল অনুপাত = 4 : 9', 'DBCE = 9 − 4 = 5 ভাগ', '△ADE : DBCE = 4 : 5'],
          trick: 'ভরকেন্দ্রগামী সমান্তরাল রেখা: ছোট ত্রিভুজ 4/9, ট্রাপিজিয়াম 5/9 — অনুপাত 4 : 5 মুখস্থ।',
          fig: gparF('△ADE : DBCE = ?'),
        });
        return mk({
          en: `A line through the centroid of △ABC (area ${S} cm²), parallel to BC, cuts AB at D and AC at E. Find the area of ${quad ? 'quadrilateral DBCE' : '△ADE'}.`,
          bn: `△ABC-র (ক্ষেত্রফল ${S} বর্গ সেমি) ভরকেন্দ্র দিয়ে BC-র সমান্তরাল রেখা AB-কে D ও AC-কে E-তে কাটে। ${quad ? 'চতুর্ভুজ DBCE' : '△ADE'}-এর ক্ষেত্রফল কত?`,
          ans: quad ? (5 * S) / 9 : (4 * S) / 9, unit: ' cm²', wrong: quad ? [(4 * S) / 9, S / 3, (2 * S) / 3] : [(5 * S) / 9, (2 * S) / 3, S / 3],
          steps: ['ভরকেন্দ্র মধ্যমাকে 2 : 1 অনুপাতে ভাগ করে → AD : AB = 2 : 3', '△ADE/△ABC = (2/3)² = 4/9', `△ADE = ${S} × 4/9 = ${(4 * S) / 9}`, quad ? `DBCE = ${S} − ${(4 * S) / 9} = ${(5 * S) / 9} বর্গ সেমি` : `= ${(4 * S) / 9} বর্গ সেমি`],
          trick: 'ভরকেন্দ্র দিয়ে ∥ রেখা: AD/AB = 2/3 → △ADE = 4/9, DBCE = 5/9 অংশ।',
          fig: gparF(`△ABC = ${S} cm², ${quad ? 'DBCE' : '△ADE'} = ?`),
        });
      }
      if (mode === 'cent') {
        const S = 6 * ri(2, 40), which = pick([['△BGC', '△BGC', 3], ['△BGD (D is the mid-point of BC)', '△BGD (D হলো BC-র মধ্যবিন্দু)', 6], ['quadrilateral BDGF (D, F are the mid-points of BC, AB)', 'চতুর্ভুজ BDGF (D, F হলো BC, AB-র মধ্যবিন্দু)', 3], ['△AGB', '△AGB', 3], ['△FGE (E, F are the mid-points of CA, AB)', '△FGE (E, F হলো CA, AB-র মধ্যবিন্দু)', 12]]);
        return mk({
          en: `G is the centroid of △ABC, whose area is ${S} cm². Find the area of ${which[0]}.`,
          bn: `△ABC-র ক্ষেত্রফল ${S} বর্গ সেমি এবং G এর ভরকেন্দ্র। ${which[1]}-এর ক্ষেত্রফল কত?`,
          ans: S / which[2], unit: ' cm²', wrong: [S / (which[2] === 3 ? 6 : 3), S / 2, S / 4],
          steps: ['তিন মধ্যমা △ABC-কে 6টি সমান ক্ষেত্রফলের ত্রিভুজে ভাগ করে', `প্রতিটি ছোট ত্রিভুজ = ${S}/6 = ${S / 6}`, `চাওয়া অংশ = ${6 / which[2]}টি ছোট ত্রিভুজ = ${S / which[2]} বর্গ সেমি`],
          trick: '△BGC = △CGA = △AGB = S/3; ছয় টুকরো প্রতিটি S/6; △FGE = S/12 (মধ্যবিন্দু রেখার নিচে)।',
          fig: (() => {
            const T = triA(62, 55), D = mid(T.B, T.C), E = mid(T.C, T.A), F = mid(T.A, T.B), G = [(T.A[0] + T.B[0] + T.C[0]) / 3, (T.A[1] + T.B[1] + T.C[1]) / 3];
            const sh = { 3: which[0].startsWith('△BGC') ? ['B', 'G', 'C'] : which[0].startsWith('△AGB') ? ['A', 'G', 'B'] : ['B', 'D', 'G', 'F'], 6: ['B', 'G', 'D'], 12: ['F', 'G', 'E'] }[which[2]];
            return scene({ ...T, D, E, F, G }, { poly: [['A', 'B', 'C'], { p: sh, fill: true, accent: true }], cen: ['A', 'B', 'C'], seg: [['A', 'D', { dash: true }], ['B', 'E', { dash: true }], ['C', 'F', { dash: true }], ...(which[2] === 12 ? [['E', 'F']] : [])], dot: ['G'], off: { G: [12, -8] }, txt: [note(`△ABC = ${S} cm², shaded = ?`)], label: 'medians and centroid G of triangle ABC' });
          })(),
        });
      }
      let m, n;
      do { m = ri(1, 6); n = ri(1, 6); } while (m === n || gcd(m, n) !== 1);
      if (mode === 'side') {
        const t = ri(2, 15);
        return mk({
          en: `D is a point on side BC of △ABC such that BD : DC = ${m} : ${n}. If the area of △ABD is ${m * t} cm², find the area of △ABC.`,
          bn: `△ABC-র BC বাহুর উপর D এমন বিন্দু যে BD : DC = ${m} : ${n}। △ABD-এর ক্ষেত্রফল ${m * t} বর্গ সেমি হলে △ABC-র ক্ষেত্রফল কত?`,
          ans: (m + n) * t, unit: ' cm²', wrong: [n * t, (m + n) ** 2 * t, (m * t * (m + n)) / n],
          steps: ['△ABD ও △ADC-র উচ্চতা একই (A থেকে BC-র উপর লম্ব)', `তাই ক্ষেত্রফল ∝ ভূমি: ABD : ABC = ${m} : ${m + n}`, `△ABC = ${m * t} × ${m + n}/${m}`, `= ${(m + n) * t} বর্গ সেমি`],
          trick: 'একই শীর্ষ A, একই উচ্চতা → ক্ষেত্রফল ∝ ভূমি: △ABC = △ABD × (m + n)/m।',
          fig: (() => { const T = triA(64, 50), D = lerp(T.B, T.C, m / (m + n)); return scene({ ...T, D }, { poly: [['A', 'B', 'C'], { p: ['A', 'B', 'D'], fill: true }], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], off: { D: [0, 16] }, txt: [note(`BD : DC = ${m} : ${n}`), note2(`△ABD = ${m * t} cm², △ABC = ?`)], label: 'point D on BC' }); })(),
        });
      }
      let p, q;
      do { p = ri(1, 5); q = ri(1, 5); } while (p === q && Math.random() < 0.5);
      const S = (m + n) * (p + q) * ri(1, 6), ADE = (S * m * p) / ((m + n) * (p + q)), quad = Math.random() < 0.5;
      return mk({
        en: `In △ABC of area ${S} cm², D lies on AB with AD : DB = ${m} : ${n} and E lies on AC with AE : EC = ${p} : ${q}. Find the area of ${quad ? 'quadrilateral DBCE' : '△ADE'}.`,
        bn: `${S} বর্গ সেমি ক্ষেত্রফলের △ABC-তে D, AB-র উপর (AD : DB = ${m} : ${n}) এবং E, AC-র উপর (AE : EC = ${p} : ${q})। ${quad ? 'চতুর্ভুজ DBCE' : '△ADE'}-এর ক্ষেত্রফল কত?`,
        ans: quad ? S - ADE : ADE, unit: ' cm²', wrong: quad ? [ADE, S - (S * m) / (m + n), S / 2] : [S - ADE, (S * m) / (m + n), (S * (m + p)) / (m + n + p + q)],
        steps: ['△ADE/△ABC = (AD/AB) × (AE/AC) (একই ∠A)', `= (${m}/${m + n}) × (${p}/${p + q})`, `△ADE = ${S} × ${m * p}/${(m + n) * (p + q)} = ${f(ADE)}`, ...(quad ? [`DBCE = ${S} − ${f(ADE)} = ${f(S - ADE)} বর্গ সেমি`] : [`= ${f(ADE)} বর্গ সেমি`])],
        trick: '△ADE = △ABC × (AD/AB) × (AE/AC) — দুই ভগ্নাংশ গুণ করলেই।',
        fig: (() => { const T = triA(62, 54); return scene({ ...T, D: lerp(T.A, T.B, m / (m + n)), E: lerp(T.A, T.C, p / (p + q)) }, { poly: [['A', 'B', 'C'], { p: quad ? ['D', 'B', 'C', 'E'] : ['A', 'D', 'E'], fill: true, accent: true }], cen: ['A', 'B', 'C'], seg: [['D', 'E']], txt: [note(`AD : DB = ${m} : ${n}, AE : EC = ${p} : ${q}`), note2(`△ABC = ${S} cm², shaded = ?`)], label: 'points D on AB and E on AC' }); })(),
      });
    },
  },
  {
    id: 'tricount', lvl: 3, bn: 'নির্দিষ্ট পরিসীমায় পূর্ণসংখ্যা বাহুর ত্রিভুজ গোনা',
    gen() {
      const sc = Math.random() < 0.4, p = ri(sc ? 12 : 7, 36), { n, rows } = triCount(p, sc), all = triCount(p, false).n;
      if (!n) return this.gen();
      const tpl = pick([
        [`How many ${sc ? 'scalene ' : ''}triangles with integer sides have a perimeter of ${p} cm?`, `${p} সেমি পরিসীমা ও পূর্ণসংখ্যা বাহুর কতগুলো ${sc ? 'বিষমবাহু ' : ''}ত্রিভুজ সম্ভব?`],
        [`Using exactly ${p} identical matchsticks (none broken), how many different ${sc ? 'scalene ' : ''}triangles can be formed?`, `ঠিক ${p}টি একই মাপের দেশলাই কাঠি (না ভেঙে) দিয়ে কয়টি আলাদা ${sc ? 'বিষমবাহু ' : ''}ত্রিভুজ বানানো যায়?`],
        [`The sides of a ${sc ? 'scalene ' : ''}triangle are positive integers whose sum is ${p}. How many such triangles are possible?`, `একটি ${sc ? 'বিষমবাহু ' : ''}ত্রিভুজের বাহুগুলো ধনাত্মক পূর্ণসংখ্যা এবং যোগফল ${p}। এমন কতগুলো ত্রিভুজ সম্ভব?`],
      ]);
      return mk({
        en: tpl[0], bn: tpl[1], ans: n, wrong: [n + 1, n + 2, sc ? all : Math.max(1, n - 1)].filter((v) => v !== n),
        steps: ['ধরি a ≤ b ≤ c; ত্রিভুজ হতে হলে a + b > c, অর্থাৎ c < p/2', `c-এর মান ${Math.ceil(p / 3)} থেকে ${Math.ceil(p / 2) - 1} পর্যন্ত${sc ? ' (তিন বাহু আলাদা)' : ''}`, ...(rows.length <= 4 ? rows : [0, 1, 2, 3].map((i) => rows.slice(Math.ceil((rows.length * i) / 4), Math.ceil((rows.length * (i + 1)) / 4)).join('; ')).filter(Boolean)), `মোট = ${n}টি`],
        trick: sc ? 'বিষমবাহু: সব ত্রিভুজ গুনে সমদ্বিবাহু/সমবাহুগুলো বাদ — বা a < b < c রেখে c < p/2 দিয়ে গোনো।' : 'সূত্র: p জোড় হলে p²/48, বিজোড় হলে (p + 3)²/48 — নিকটতম পূর্ণসংখ্যাই উত্তর।',
        fig: triFig(triS(10, 8.5, 7), { s: ['c', 'a', 'b'], txt: [note(`a + b + c = ${p}, a ≤ b ≤ c`), note2('c < p/2;  count = ?')], hide: ['A', 'B', 'C'], label: 'triangle with integer sides a, b, c' }),
      });
    },
  },
  {
    id: 'lines', lvl: 1, bn: 'কোণ: পূরক, সম্পূরক, রৈখিক জোড়, বিপ্রতীপ',
    gen() {
      const mode = pick(['sup', 'comp', 'diff', 'lin', 'vert', 'point']);
      const O = [0, 0], ray = (d) => polar(O, 1, d);
      if (mode === 'sup' || mode === 'comp') {
        const sup = mode === 'sup', k = pick(sup ? [1, 2, 3, 4, 5, 8, 9, 11, 14, 17] : [1, 2, 4, 5, 8, 9, 14, 17]), T = sup ? 180 : 90, x = (T * k) / (k + 1), w = sup ? 'supplement' : 'complement', wb = sup ? 'সম্পূরক' : 'পূরক';
        const Pt = sup ? { _a: ray(0), _b: ray(180), O, _c: ray(x) } : { _a: ray(0), _b: ray(90), O, _c: ray(x) };
        return mk({
          en: `An angle is ${k === 1 ? 'equal to' : k + ' times'} its ${w}. Find the angle.`,
          bn: `একটি কোণ তার ${wb} কোণের ${k === 1 ? 'সমান' : k + ' গুণ'}। কোণটি কত?`,
          ans: x, unit: '°', wrong: [T / (k + 1), ((sup ? 90 : 180) * k) / (k + 1), T - T / (k + 2)],
          steps: [`ধরি ${wb} কোণ = θ, কোণটি = ${k}θ`, `${k}θ + θ = ${T}° → θ = ${T}/${k + 1} = ${f(T / (k + 1))}°`, `কোণটি = ${k} × ${f(T / (k + 1))}° = ${f(x)}°`],
          trick: `কোণ = ${T} × ${k}/${k + 1} — ${sup ? 'সম্পূরক 180' : 'পূরক 90'}-কে ${k} : 1 অনুপাতে ভাগ।`,
          fig: scene(Pt, { seg: [['_a', 'O'], ['O', '_b', sup ? {} : { dash: true }], ['O', '_c', { accent: true }]], rt: sup ? [] : [['O', '_a', '_b']], ang: [['O', '_a', '_c', k === 1 ? 'θ' : `${k}θ`, { r: 26, lr: 22 }], ['O', '_c', '_b', 'θ', { r: 40, lr: 40 }]], hide: ['O'], txt: [note('angle = ?')], label: `an angle and its ${w}` }),
        });
      }
      if (mode === 'diff') {
        const k = pick([3, 4, 5, 6, 7, 10, 11, 19]), x = (90 * k - 180) / (k - 1);
        return mk({
          en: `The supplement of an angle is ${k} times its complement. Find the angle.`,
          bn: `একটি কোণের সম্পূরক কোণ তার পূরক কোণের ${k} গুণ। কোণটি কত?`,
          ans: x, unit: '°', wrong: [90 - x, 180 - x, (180 * k) / (k + 1) > 90 ? 90 / k + 30 : (180 * k) / (k + 1)],
          steps: [`180° − x = ${k}(90° − x)`, `180 − x = ${90 * k} − ${k}x → ${k - 1}x = ${90 * k - 180}`, `x = ${f(x)}°`],
          trick: 'সম্পূরক − পূরক = 90° সবসময়: (k − 1) × পূরক = 90 → পূরক = 90/(k − 1), কোণ = 90 − সেটা।',
          fig: scene({ _a: ray(0), _u: ray(90), _l: ray(180), O, _c: ray(x) }, { seg: [['_l', '_a'], ['O', '_u', { dash: true }], ['O', '_c', { accent: true }]], rt: [['O', '_a', '_u']], ang: [['O', '_a', '_c', 'x', { r: 22 }]], hide: ['O'], txt: [note(`180° − x = ${k}(90° − x)`), note2('x = ?')], label: 'an angle with its complement and supplement' }),
        });
      }
      if (mode === 'lin' || mode === 'vert') {
        let p, q, a, b, x, A1, A2;
        do {
          p = ri(2, 6); q = ri(1, 5); x = ri(8, 30); a = ri(-15, 30);
          A1 = p * x + a;
          if (mode === 'lin') { A2 = 180 - A1; b = A2 - q * x; } else { A2 = A1; b = A1 - q * x; }
        } while (p === q || A1 < 30 || A1 > 150 || A1 === 90 || b < -20 || b > 60 || b === 0 || a === 0 || A2 <= 0);
        const ex = (c, d) => `(${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)})°`;
        const askAdj = mode === 'vert' && Math.random() < 0.5;
        const ans = mode === 'lin' ? Math.max(A1, A2) : askAdj ? 180 - A1 : x;
        const P = { _r: ray(0), _l: ray(180), O, _c: ray(A1), _d: ray(A1 + 180) };
        return mk({
          en: mode === 'lin' ? `Ray OC stands on line AB. If ∠AOC = ${ex(q, b)} and ∠COB = ${ex(p, a)}, find the larger of the two angles.` : `Two straight lines intersect at O. A pair of vertically opposite angles are ${ex(p, a)} and ${ex(q, b)}. Find ${askAdj ? 'each of the other two angles' : 'x'}.`,
          bn: mode === 'lin' ? `AB সরলরেখার উপর OC রশ্মি দাঁড়িয়ে। ∠AOC = ${ex(q, b)} ও ∠COB = ${ex(p, a)} হলে বড় কোণটি কত?` : `দুটি সরলরেখা O বিন্দুতে ছেদ করে। এক জোড়া বিপ্রতীপ কোণ ${ex(p, a)} ও ${ex(q, b)}। ${askAdj ? 'বাকি দুটো কোণের প্রতিটি' : 'x'} কত?`,
          ans, unit: mode === 'vert' && !askAdj ? '' : '°', wrong: mode === 'lin' ? [Math.min(A1, A2), x, 90 + x] : askAdj ? [A1, 90, 180 - x] : [x + 2, Math.abs(a - b), Math.round((180 - a - b) / (p + q))],
          steps: mode === 'lin'
            ? ['রৈখিক জোড়: ∠AOC + ∠COB = 180°', `${p + q}x ${a + b < 0 ? '−' : '+'} ${Math.abs(a + b)} = 180 → x = ${x}`, `কোণ দুটি ${A2}° ও ${A1}°; বড়টি = ${Math.max(A1, A2)}°`]
            : ['বিপ্রতীপ কোণ সমান', `${p}x ${a < 0 ? '−' : '+'} ${Math.abs(a)} = ${q}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} → x = ${x}`, ...(askAdj ? [`কোণটি = ${A1}°, পাশের কোণ = 180° − ${A1}° = ${180 - A1}°`] : [`x = ${x}`])],
          trick: mode === 'lin' ? 'রৈখিক জোড়ে যোগ 180, বিপ্রতীপে সমান — সমীকরণ বসিয়ে x; তারপর অপশনে যোগফল 180 মেলাও।' : 'বিপ্রতীপ কোণ সমান — দুই রাশি সমান বসাও; পাশের কোণ = 180° − সেটা।',
          fig: mode === 'lin'
            ? scene({ A: ray(180), B: ray(0), O, C: ray(180 - A2) }, { seg: [['A', 'B'], ['O', 'C', { accent: true }]], ang: [['O', 'C', 'A', ex(q, b), { r: 24, lr: 52 }], ['O', 'B', 'C', ex(p, a), { r: 18, lr: 56 }]], off: { O: [0, 16], A: [0, 16], B: [0, 16] }, label: 'ray OC on line AB' })
            : scene(P, { seg: [['_l', '_r'], ['_c', '_d', { accent: true }]], ang: [['O', '_r', '_c', ex(p, a), { r: 22, lr: 50 }], ['O', '_l', '_d', ex(q, b), { r: 22, lr: 50 }], ...(askAdj ? [['O', '_c', '_l', '?', { r: 22 }]] : [])], off: { O: [0, 16] }, label: 'two intersecting lines' }),
        });
      }
      const R = pick([[1, 2, 3, 4], [2, 3, 4, 3], [1, 2, 4, 5], [3, 4, 5, 6], [2, 3, 5, 8], [1, 3, 5, 3], [4, 5, 6, 3], [2, 4, 5, 7]]), S = R.reduce((x, y) => x + y, 0), u = 360 / S;
      if (!Number.isInteger(u * 2)) return this.gen();
      let d = 15; const rays = [d];
      for (const r of R.slice(0, 3)) { d += r * u; rays.push(d); }
      const Pt = { O };
      rays.forEach((dd, i) => { Pt['_' + i] = ray(dd); });
      return mk({
        en: `Four rays drawn from a point O divide the complete angle around O into four angles in the ratio ${R.join(' : ')}. Find the largest angle.`,
        bn: `O বিন্দু থেকে চারটি রশ্মি O-র চারপাশে ${R.join(' : ')} অনুপাতে চারটি কোণ তৈরি করে। বৃহত্তম কোণ কত?`,
        ans: Math.max(...R) * u, unit: '°', wrong: [(Math.max(...R) * 180) / S, Math.min(...R) * u, Math.max(...R) * u + u],
        steps: ['একটি বিন্দুর চারপাশের কোণের যোগফল = 360°', `${S} ভাগ = 360° → 1 ভাগ = ${f(u)}°`, `বৃহত্তম = ${Math.max(...R)} × ${f(u)}° = ${f(Math.max(...R) * u)}°`],
        trick: 'বিন্দুর চারপাশে 360°, সরলরেখায় 180° — ভুল মোট দিয়ে ভাগ কোরো না।',
        fig: scene(Pt, { seg: rays.map((_, i) => ['O', '_' + i]), ang: rays.map((_, i) => ['O', '_' + i, '_' + ((i + 1) % 4), R[i] === 1 ? 'x' : `${R[i]}x`, { r: 18 + 3 * (i % 2), lr: 16 }]), hide: ['O'], txt: [note('largest = ?')], label: 'four angles around a point' }),
      });
    },
  },
  {
    id: 'isochase', lvl: 2, bn: 'সমদ্বিবাহু ত্রিভুজে কোণ খোঁজা (চিত্রভিত্তিক)',
    gen() {
      const mode = pick(['adbd', 'xaya', 'altA', 'rtalt', 'pbis', 'ratio']);
      if (mode === 'adbd') {
        const b = ri(12, 40), C = ri(30, 70);
        if (b + C > 150) return this.gen();
        const T = triA(b, C), D = [dist(T.A, T.B) / (2 * Math.cos(b * D2R)), 0];
        return mk({
          en: `In △ABC, ∠ABC = ${b}°. D is a point on BC such that AD = BD. Find ∠ADC.`,
          bn: `△ABC-তে ∠ABC = ${b}°। BC-র উপর D এমন বিন্দু যে AD = BD। ∠ADC কত?`,
          ans: 2 * b, unit: '°', wrong: [b, 180 - 2 * b, 90 - b],
          steps: ['AD = BD → △ABD সমদ্বিবাহু → ∠BAD = ∠ABD', `∠BAD = ${b}°`, `∠ADC (বহিঃস্থ কোণ) = ∠ABD + ∠BAD = 2 × ${b}°`, `= ${2 * b}°`],
          trick: 'সমান বাহু দেখলেই সমান কোণ, তারপর বহিঃস্থ কোণ = দুই বিপরীত কোণের যোগ → 2b।',
          fig: scene({ ...T, D }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], tk: [['A', 'D'], ['B', 'D']], ang: [['B', 'D', 'A', dg(b)], ['D', 'C', 'A', '?', { r: 20 }]], off: { D: [0, 16] }, label: 'triangle ABC with AD = BD' }),
        });
      }
      if (mode === 'xaya') {
        let p, q;
        do { p = ri(25, 65); q = ri(10, 50); } while (180 - 2 * p - q < 15);
        const T = triA(p, 180 - 2 * p - q), A = lerp(T.B, T.C, dist(T.A, T.B) / (2 * Math.cos(p * D2R)) / dist(T.B, T.C));
        const P = { X: T.A, Y: T.B, Z: T.C, A };
        return mk({
          en: `In △XYZ, A is a point on YZ such that XA = YA. If ∠XYA = ${p}° and ∠AXZ = ${q}°, find ∠XZA.`,
          bn: `△XYZ-এ YZ-এর উপর A এমন বিন্দু যে XA = YA। ∠XYA = ${p}° ও ∠AXZ = ${q}° হলে ∠XZA কত?`,
          ans: 180 - 2 * p - q, unit: '°', wrong: [180 - p - q, 2 * p - q > 0 ? 2 * p - q : p + q, 90 - q],
          steps: [`XA = YA → ∠YXA = ∠XYA = ${p}°`, `∠XAZ (বহিঃস্থ) = ${p}° + ${p}° = ${2 * p}°`, `△XAZ-এ ∠XZA = 180° − ${2 * p}° − ${q}° = ${180 - 2 * p - q}°`],
          trick: 'সরাসরি: ∠Z = 180° − 2 × (সমান কোণ) − (দেওয়া কোণ)।',
          fig: scene(P, { poly: [['X', 'Y', 'Z']], cen: ['X', 'Y', 'Z'], seg: [['X', 'A', { accent: true }]], tk: [['X', 'A'], ['Y', 'A']], ang: [['Y', 'Z', 'X', dg(p)], ['X', 'A', 'Z', dg(q), { r: 30 }], ['Z', 'X', 'Y', '?']], off: { A: [0, 16] }, label: 'triangle XYZ with XA = YA' }),
        });
      }
      if (mode === 'altA') {
        const x = 2 * ri(15, 40), b = 90 - x / 2, T = triA(b, b), D = foot(T.B, T.C, T.A);
        return mk({
          en: `In △ABC, AB = AC and ∠BAC = ${x}°. BD is perpendicular to AC. Find ∠DBC.`,
          bn: `△ABC-তে AB = AC এবং ∠BAC = ${x}°। BD, AC-র উপর লম্ব। ∠DBC কত?`,
          ans: x / 2, unit: '°', wrong: [90 - x / 2, x, 90 - x],
          steps: [`∠C = (180° − ${x}°)/2 = ${b}°`, '△BDC-তে ∠BDC = 90°', `∠DBC = 90° − ${b}° = ${x / 2}°`],
          trick: 'সমদ্বিবাহু ত্রিভুজে ভূমির প্রান্ত থেকে উচ্চতা ও ভূমির মাঝের কোণ = শীর্ষকোণের অর্ধেক।',
          fig: scene({ ...T, D }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['B', 'D', { dash: true, accent: true }]], rt: [['D', 'C', 'B']], tk: [['A', 'B'], ['A', 'C']], ang: [['A', 'B', 'C', dg(x)], ['B', 'C', 'D', '?', { r: 34 }]], label: 'isosceles triangle with altitude BD' }),
        });
      }
      if (mode === 'rtalt') {
        const p = ri(20, 70), nm = pick([['A', 'B', 'C', 'P'], ['P', 'Q', 'R', 'S'], ['X', 'Y', 'Z', 'M']]), [A, B, C, P] = nm;
        const pt = { [B]: [0, 0], [A]: [0, 1] };
        pt[C] = [Math.tan(p * D2R), 0]; pt[P] = foot(pt[B], pt[A], pt[C]);
        return mk({
          en: `In △${A}${B}${C}, ∠${A}${B}${C} = 90° and ${B}${P} is perpendicular to ${A}${C}. If ∠${B}${A}${P} = ${p}°, find ∠${P}${B}${C}.`,
          bn: `△${A}${B}${C}-তে ∠${A}${B}${C} = 90° এবং ${B}${P}, ${A}${C}-র উপর লম্ব। ∠${B}${A}${P} = ${p}° হলে ∠${P}${B}${C} কত?`,
          ans: p, unit: '°', wrong: [90 - p, 180 - 2 * p > 0 ? 180 - 2 * p : p + 10, p / 2],
          steps: [`△${A}${B}${P}-তে ∠${A}${B}${P} = 90° − ${p}° = ${90 - p}°`, `∠${P}${B}${C} = 90° − ∠${A}${B}${P}`, `= 90° − ${90 - p}° = ${p}°`],
          trick: 'সমকোণ থেকে অতিভুজে লম্ব টানলে দুই সদৃশ ত্রিভুজ: ∠PBC = ∠A — কোনো হিসাবই লাগে না।',
          fig: scene(pt, { poly: [[A, B, C]], cen: [A, B, C], seg: [[B, P, { dash: true, accent: true }]], rt: [[B, A, C], [P, C, B]], ang: [[A, B, P, dg(p)], [B, P, C, '?', { r: 30 }]], label: 'right triangle with altitude to hypotenuse' }),
        });
      }
      if (mode === 'pbis') {
        let r, t, Q;
        do { r = ri(40, 80); t = ri(15, 50); Q = (180 - r - t) / 2; } while (!Number.isInteger(Q) || Q < 20 || Q + t + r !== 180 - Q);
        const T = triA(Q, r), Tq = lerp(T.B, T.C, dist(T.A, T.B) / (2 * Math.cos(Q * D2R)) / dist(T.B, T.C)), S = mid(T.A, T.B);
        return mk({
          en: `In △PQR, ∠R = ${r}°. The perpendicular bisector of PQ (at S) meets QR at T. If ∠TPR = ${t}°, find ∠PQR.`,
          bn: `△PQR-এ ∠R = ${r}°। PQ-র লম্বসমদ্বিখণ্ডক (S বিন্দুতে) QR-কে T বিন্দুতে ছেদ করে। ∠TPR = ${t}° হলে ∠PQR কত?`,
          ans: Q, unit: '°', wrong: [180 - r - t, 90 - t, Q + t],
          steps: ['T লম্বসমদ্বিখণ্ডকের উপর → TP = TQ → ∠TPQ = ∠Q', `∠P = ∠Q + ${t}°`, `∠Q + (∠Q + ${t}°) + ${r}° = 180° → 2∠Q = ${180 - r - t}°`, `∠Q = ${Q}°`],
          trick: 'লম্বসমদ্বিখণ্ডকের বিন্দু দুই প্রান্ত থেকে সমদূরে → সমদ্বিবাহু; ∠Q = (180 − R − দেওয়া কোণ)/2।',
          fig: scene({ P: T.A, Q: T.B, R: T.C, T: Tq, S }, { poly: [['P', 'Q', 'R']], cen: ['P', 'Q', 'R'], seg: [['S', 'T', { dash: true }], ['P', 'T', { accent: true }]], rt: [['S', 'T', 'P']], tk: [['P', 'S'], ['S', 'Q']], ang: [['R', 'P', 'Q', dg(r)], ['P', 'T', 'R', dg(t), { r: 34 }], ['Q', 'R', 'P', '?']], off: { T: [0, 16] }, label: 'perpendicular bisector of PQ meets QR at T' }),
        });
      }
      // ratio of vertex angle and base angle in an isosceles triangle
      const vt = Math.random() < 0.5;
      const k = pick(vt ? [1, 2, 4, 7] : [1, 2, 3, 4, 7, 8, 10]);
      const P = vt ? 180 / (2 * k + 1) : (180 * k) / (k + 2), Qa = vt ? k * P : 180 / (k + 2);
      const T = triA(Qa, Qa);
      return mk({
        en: vt ? `In △PQR, PQ = PR and ∠Q is ${k === 1 ? 'equal to' : k + ' times'} ∠P. Find ∠Q.` : `In △PQR, PQ = PR and ∠P is ${k === 1 ? 'equal to' : k + ' times'} ∠Q. Find ∠P.`,
        bn: vt ? `△PQR-এ PQ = PR এবং ∠Q, ∠P-র ${k === 1 ? 'সমান' : k + ' গুণ'}। ∠Q কত?` : `△PQR-এ PQ = PR এবং ∠P, ∠Q-র ${k === 1 ? 'সমান' : k + ' গুণ'}। ∠P কত?`,
        ans: vt ? Qa : P, unit: '°', wrong: vt ? [P, 180 / (k + 2), 180 - 2 * Qa > 0 && 180 - 2 * Qa !== P ? 180 - 2 * Qa : Qa + 6] : [Qa, 180 / (2 * k + 1), 90 - Qa / 2],
        steps: ['PQ = PR → ∠Q = ∠R', vt ? `∠P + 2 × ${k}∠P = 180° → ∠P = 180°/${2 * k + 1} = ${f(P)}°` : `${k}∠Q + 2∠Q = 180° → ∠Q = 180°/${k + 2} = ${f(Qa)}°`, vt ? `∠Q = ${k} × ${f(P)}° = ${f(Qa)}°` : `∠P = ${k} × ${f(Qa)}° = ${f(P)}°`],
        trick: 'সমান বাহুর বিপরীত কোণ দুটো সমান — মোট ভাগ (শীর্ষ 1 ভাগ + দুই ভূমি) গুনে 180 ভাগ করো।',
        fig: scene({ P: T.A, Q: T.B, R: T.C }, { poly: [['P', 'Q', 'R']], tk: [['P', 'Q'], ['P', 'R']], ang: vt ? [['P', 'Q', 'R', 'x'], ['Q', 'R', 'P', `${k}x`], ['R', 'P', 'Q', `${k}x`]] : [['P', 'Q', 'R', `${k}y`], ['Q', 'R', 'P', 'y'], ['R', 'P', 'Q', 'y']], txt: [note(vt ? '∠Q = ?' : '∠P = ?')], label: 'isosceles triangle PQR with PQ = PR' }),
      });
    },
  },
  {
    id: 'chase3', lvl: 3, bn: 'চিত্রে কোণ: তারা, তীর, প্রজাপতি ও শৃঙ্খল',
    gen() {
      const mode = pick(['star', 'dart', 'bow', 'chain']);
      if (mode === 'star') {
        let t;
        do { t = [ri(20, 50), ri(20, 50), ri(20, 50), ri(20, 50)]; } while (180 - t[0] - t[1] - t[2] - t[3] < 18 || 180 - t[0] - t[1] - t[2] - t[3] > 55);
        t.push(180 - t[0] - t[1] - t[2] - t[3]);
        // tip at V_i subtends arc V_{i+2} → V_{i+3}; arcs[j] = arc from V_j to V_{j+1} = 2 × tip at V_{j-2}
        const ang = []; let d = 90;
        for (let j = 0; j < 5; j++) { ang.push(d); d -= 2 * t[(j + 3) % 5]; }
        const nm = ['A', 'B', 'C', 'D', 'E'], P = {};
        nm.forEach((n, i) => { P[n] = polar([0, 0], 1, ang[i]); });
        const order = [0, 2, 4, 1, 3].map((i) => nm[i]);
        return mk({
          en: `In the five-pointed star ABCDE (A joined to C, C to E, E to B, B to D, D to A), ∠A = ${t[0]}°, ∠B = ${t[1]}°, ∠C = ${t[2]}° and ∠D = ${t[3]}°. Find ∠E.`,
          bn: `পাঁচ কোণা তারা ABCDE-তে (A–C, C–E, E–B, B–D, D–A যুক্ত) ∠A = ${t[0]}°, ∠B = ${t[1]}°, ∠C = ${t[2]}° ও ∠D = ${t[3]}°। ∠E কত?`,
          ans: t[4], unit: '°', wrong: [360 - t[0] - t[1] - t[2] - t[3], 36, t[4] + 10],
          steps: ['তারার পাঁচ শীর্ষকোণের যোগফল = 180° (বহিঃস্থ কোণ জুড়ে একটি ত্রিভুজ হয়)', `∠E = 180° − (${t[0]}° + ${t[1]}° + ${t[2]}° + ${t[3]}°)`, `= 180° − ${t[0] + t[1] + t[2] + t[3]}° = ${t[4]}°`],
          trick: 'যেকোনো পাঁচ কোণা তারার শীর্ষকোণের যোগফল 180° — মুখস্থ ফল।',
          fig: scene(P, { poly: [order], ang: nm.map((n, i) => [n, nm[(i + 2) % 5], nm[(i + 3) % 5], i === 4 ? '?' : dg(t[i]), { r: 22 }]), label: 'five-pointed star' }),
        });
      }
      if (mode === 'dart') {
        let A, b1, c1, B, C;
        do { A = ri(35, 80); b1 = ri(15, 40); c1 = ri(15, 40); B = ri(b1 + 20, 90); C = 180 - A - B; } while (C < c1 + 20 || A + b1 + c1 >= 170);
        const T = triA(B, C), D = meet(T.B, polar(T.B, 1, B - b1), T.C, polar(T.C, 1, 180 - (C - c1)));
        const rev = Math.random() < 0.4;
        return mk({
          en: rev ? `D is a point inside △ABC such that ∠BDC = ${A + b1 + c1}°, ∠ABD = ${b1}° and ∠ACD = ${c1}°. Find ∠BAC.` : `D is a point inside △ABC. If ∠BAC = ${A}°, ∠ABD = ${b1}° and ∠ACD = ${c1}°, find ∠BDC.`,
          bn: rev ? `△ABC-র ভেতরে D এমন বিন্দু যে ∠BDC = ${A + b1 + c1}°, ∠ABD = ${b1}° ও ∠ACD = ${c1}°। ∠BAC কত?` : `△ABC-র ভেতরে D একটি বিন্দু। ∠BAC = ${A}°, ∠ABD = ${b1}° ও ∠ACD = ${c1}° হলে ∠BDC কত?`,
          ans: rev ? A : A + b1 + c1, unit: '°', wrong: rev ? [180 - (A + b1 + c1) + b1, A + b1, 180 - A - b1 - c1 > 0 ? 180 - A - b1 - c1 : A + 10] : [180 - A, 90 + A / 2, A + b1 + c1 - 20],
          steps: ['AD যোগ করে বাড়ালে দুটো বহিঃস্থ কোণ তৈরি হয়', '∠BDC = ∠BAC + ∠ABD + ∠ACD ("তীর/ডার্ট" নিয়ম)', rev ? `∠BAC = ${A + b1 + c1}° − ${b1}° − ${c1}° = ${A}°` : `= ${A}° + ${b1}° + ${c1}° = ${A + b1 + c1}°`],
          trick: 'তীরের ভেতরের কোণ = বাকি তিন কোণের যোগফল (∠BDC = A + ∠ABD + ∠ACD)।',
          fig: scene({ ...T, D }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['B', 'D', { accent: true }], ['C', 'D', { accent: true }]], ang: [['A', 'B', 'C', rev ? '?' : dg(A)], ['B', 'D', 'A', dg(b1), { r: 34 }], ['C', 'A', 'D', dg(c1), { r: 34 }], ['D', 'B', 'C', rev ? dg(A + b1 + c1) : '?', { r: 18 }]], off: { D: [0, -16] }, label: 'point D inside triangle ABC' }),
        });
      }
      if (mode === 'bow') {
        let phi, a, c, b;
        do { phi = ri(40, 90); a = ri(30, 80); b = 180 - phi - a; c = ri(30, 85); } while (b < 25 || 180 - phi - c < 25 || a + b - c < 20 || c === a);
        const dd = 180 - phi - c, s = 0.8;
        const P = { O: [0, 0], A: polar([0, 0], Math.sin(b * D2R), 90 + phi / 2), B: polar([0, 0], Math.sin(a * D2R), 90 - phi / 2) };
        P.D = polar([0, 0], s * Math.sin(c * D2R), 270 + phi / 2); P.C = polar([0, 0], s * Math.sin(dd * D2R), 270 - phi / 2);
        return mk({
          en: `Lines AD and BC intersect at O, forming triangles OAB and OCD. If ∠OAB = ${a}°, ∠OBA = ${b}° and ∠OCD = ${c}°, find ∠ODC.`,
          bn: `AD ও BC রেখা O বিন্দুতে ছেদ করে △OAB ও △OCD তৈরি করে। ∠OAB = ${a}°, ∠OBA = ${b}° ও ∠OCD = ${c}° হলে ∠ODC কত?`,
          ans: dd, unit: '°', wrong: [c, 180 - a - b - c > 0 ? 180 - a - b - c : a, a + b],
          steps: [`∠AOB = 180° − ${a}° − ${b}° = ${phi}°`, `∠COD = ∠AOB = ${phi}° (বিপ্রতীপ)`, `∠ODC = 180° − ${phi}° − ${c}° = ${dd}°`],
          trick: 'প্রজাপতি নিয়ম: ∠A + ∠B = ∠C + ∠D (বিপ্রতীপ কোণ বাদ দিলে) → ∠D = a + b − c।',
          fig: scene(P, { poly: [['O', 'A', 'B'], ['O', 'C', 'D']], groups: [['O', 'A', 'B'], ['O', 'C', 'D']], ang: [['A', 'B', 'O', dg(a)], ['B', 'O', 'A', dg(b)], ['C', 'O', 'D', dg(c)], ['D', 'C', 'O', '?']], off: { O: [16, 0] }, label: 'two triangles with vertically opposite angles at O' }),
        });
      }
      const x = 2 * ri(10, 26), be = 90 - x / 2, T = triA(be, be), L = 2 * dist(T.B, T.C) * Math.cos(be * D2R), D = lerp(T.C, T.A, L / dist(T.C, T.A));
      const askABD = Math.random() < 0.5;
      return mk({
        en: `In △ABC, AB = AC and ∠A = ${x}°. D is a point on AC such that BD = BC. Find ${askABD ? '∠ABD' : '∠DBC'}.`,
        bn: `△ABC-তে AB = AC এবং ∠A = ${x}°। AC-র উপর D এমন বিন্দু যে BD = BC। ${askABD ? '∠ABD' : '∠DBC'} কত?`,
        ans: askABD ? 90 - (3 * x) / 2 : x, unit: '°', wrong: askABD ? [x, be, 90 - x / 2 - x / 2 === 90 - (3 * x) / 2 ? 45 : 90 - x] : [be, 180 - 2 * x, 90 - (3 * x) / 2],
        steps: [`∠B = ∠C = (180° − ${x}°)/2 = ${f(be)}°`, `BD = BC → ∠BDC = ∠C = ${f(be)}° → ∠DBC = 180° − 2 × ${f(be)}° = ${x}°`, ...(askABD ? [`∠ABD = ${f(be)}° − ${x}° = ${f(90 - (3 * x) / 2)}°`] : [`∠DBC = ${x}°`])],
        trick: 'শৃঙ্খল নিয়ম: AB = AC ও BD = BC হলে ∠DBC = ∠A (△BDC ∼ △ABC); ∠ABD = ∠B − ∠A।',
        fig: scene({ ...T, D }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['B', 'D', { accent: true }]], tk: [['A', 'B'], ['A', 'C'], ['B', 'D', 2], ['B', 'C', 2]], ang: [['A', 'B', 'C', dg(x)], askABD ? ['B', 'D', 'A', '?', { r: 34 }] : ['B', 'C', 'D', '?', { r: 30 }]], label: 'isosceles triangle with BD = BC' }),
      });
    },
  },
];

const G = (body, label) => `<svg viewBox="0 0 330 195" role="img" aria-label="${label}">${body}</svg>`;
const FIG_PAR = G(
  `<g stroke="currentColor" stroke-width="2.5"><path d="M20 60H310M20 140H310"/></g><path d="M120 20L220 180" stroke="var(--c)" stroke-width="2.5"/><g fill="currentColor"><text x="12" y="52">A</text><text x="300" y="52">B</text><text x="12" y="132">C</text><text x="300" y="132">D</text><text x="150" y="54">P</text><text x="186" y="160">Q</text><text x="96" y="80" font-size="13">∠APQ</text><text x="200" y="128" font-size="13">∠PQD</text><text x="20" y="188">alternate ∠ equal, co-interior sum 180°</text></g>`,
  'দুটি সমান্তরাল রেখা AB ও CD, ছেদক PQ',
);
const FIG_EXT = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M30 160L250 160L110 30Z"/><path d="M250 160H315" stroke-dasharray="6 5"/></g><path d="M282 160A32 32 0 0 0 226.5 138.2" fill="none" stroke="var(--c)" stroke-width="3"/><g fill="currentColor"><text x="104" y="22">A</text><text x="14" y="178">B</text><text x="244" y="182">C</text><text x="310" y="182">D</text><text x="175" y="60" fill="var(--c)">∠ACD = ∠A + ∠B</text></g>`,
  'ত্রিভুজ ABC, BC বাহু D পর্যন্ত বাড়ানো, বহিঃস্থ কোণ ACD',
);
const FIG_BPT = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M30 170L300 170L140 25Z"/></g><path d="M85 97.5L220 97.5" stroke="var(--c)" stroke-width="3"/><g fill="currentColor"><text x="134" y="18">A</text><text x="14" y="186">B</text><text x="296" y="186">C</text><text x="66" y="100">D</text><text x="226" y="100">E</text><text x="200" y="40">DE ∥ BC</text><text x="196" y="60">AD/DB = AE/EC</text></g>`,
  'ত্রিভুজ ABC-তে DE, BC-র সমান্তরাল',
);
const FIG_PY = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M40 165L250 165L40 35Z"/><path d="M40 150H55V165"/></g><path d="M250 165L40 35" stroke="var(--c)" stroke-width="3.5"/><g fill="currentColor"><text x="14" y="105">a</text><text x="140" y="186">b</text><text x="150" y="92" fill="var(--c)">c</text><text x="190" y="40">c² = a² + b²</text></g>`,
  'সমকোণী ত্রিভুজ: লম্ব a, ভূমি b, অতিভুজ c',
);
const FIG_MED = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M30 165L290 165L120 25Z"/></g><path d="M120 25L160 165" stroke="var(--c)" stroke-width="3"/><circle cx="133.3" cy="71.7" r="5" fill="var(--c)"/><g fill="currentColor"><text x="114" y="18">A</text><text x="14" y="182">B</text><text x="286" y="182">C</text><text x="154" y="184">D</text><text x="140" y="78">G</text><text x="190" y="60">AG : GD = 2 : 1</text></g>`,
  'ত্রিভুজ ABC, মধ্যমা AD, ভরকেন্দ্র G',
);

// worked-example figures (numbers match the example text)
const zigFig = (a, c, lab) => {
  const s0 = 1 / (Math.sin(a * D2R) + Math.cos(a * D2R) * Math.tan(c * D2R)), P0 = [s0 * Math.cos(a * D2R), 1 - s0 * Math.sin(a * D2R)];
  return scene({ A: [0, 1], B: [P0[0] + 1, 1], C: [0, 0], D: [P0[0] + 1, 0], P: P0 }, { seg: [['A', 'B'], ['C', 'D'], ['A', 'P', { accent: true }], ['C', 'P', { accent: true }]], ang: [['A', 'B', 'P', dg(a)], ['C', 'P', 'D', dg(c)], ['P', 'A', 'C', lab]], off: { A: [0, -13], B: [0, -13], C: [0, 14], D: [0, 14], P: [14, 0] }, label: 'zig-zag between parallel lines' });
};
const dartFig = (A, b1, c1, B, lab) => { const C = 180 - A - B, T = triA(B, C), D = meet(T.B, polar(T.B, 1, B - b1), T.C, polar(T.C, 1, 180 - (C - c1))); return scene({ ...T, D }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['B', 'D', { accent: true }], ['C', 'D', { accent: true }]], ang: [['A', 'B', 'C', dg(A)], ['B', 'D', 'A', dg(b1), { r: 34 }], ['C', 'A', 'D', dg(c1), { r: 34 }], ['D', 'B', 'C', lab, { r: 18 }]], off: { D: [0, -16] }, label: 'arrowhead: point D inside triangle ABC' }); };
const EX = {
  zig: zigFig(40, 55, '?'),
  ext: extFig(65, 115, ['50°', '?', '115°']),
  bpt: bptFig(0.4, [['A', 'D', '4 cm'], ['D', 'B', '6 cm'], ['A', 'E', '6 cm'], ['E', 'C', '?']]),
  ladder: scene({ _w: [0, 0], _t: [0, 28], _g0: [-2, 0], _g1: [9, 0], _top: [0, 24], _ft: [7, 0] }, { seg: [['_w', '_t', { w: 5 }], ['_g0', '_g1'], ['_top', '_ft', { accent: true, w: 3.5 }]], rt: [['_w', '_t', '_g1']], sl: [['_top', '_ft', '25 m', { away: '_w' }], ['_w', '_top', '?', { away: '_ft' }], ['_w', '_ft', '7 m', { away: '_top' }]], label: 'ladder against a wall' }),
  heron: triFig(triS(14, 15, 13), { s: ['14 cm', '15 cm', '13 cm'], txt: [note('Area = ?')], label: 'triangle 13, 14, 15' }),
  med: (() => { const T = triS(8, 9, 7); return scene({ ...T, D: mid(T.B, T.C) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], tk: [['B', 'D'], ['D', 'C']], sl: [['A', 'B', '7 cm'], ['A', 'C', '9 cm'], ['A', 'D', '?', { away: 'C' }]], off: { D: [0, 16] }, txt: [note('BC = 8 cm')], label: 'median AD' }); })(),
  poly6: ngon(6, { full: true, mark: 'int', txt: ['n = 6'] }),
  cent: centreFig(70, 58, 'I', { al: ['70°'], ax: '?' }),
  altbis: (() => { const T = triA(70, 40), [a, b, c] = sides(T); return scene({ ...T, D: foot(T.A, T.B, T.C), E: lerp(T.B, T.C, c / (b + c)) }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { dash: true }], ['A', 'E', { accent: true }]], rt: [['D', 'C', 'A']], ang: [['B', 'C', 'A', '70°'], ['C', 'A', 'B', '40°'], ['A', 'D', 'E', '?', { r: 40 }]], off: { D: [-5, 16], E: [5, 16] }, label: 'altitude and bisector from A' }); })(),
  bis: (() => { const T = triS(5, 4, 6); return scene({ ...T, D: [3, 0] }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], sl: [['A', 'B', '6 cm'], ['A', 'C', '4 cm'], ['B', 'D', '?']], off: { D: [0, 16] }, txt: [note('BC = 5 cm')], label: 'angle bisector AD' }); })(),
  dart: dartFig(60, 20, 25, 75, '?'),
  star: (() => { const t = [36, 36, 36, 36, 36], P = {}, nm = ['A', 'B', 'C', 'D', 'E']; let d = 90; nm.forEach((n) => { P[n] = polar([0, 0], 1, d); d -= 72; }); return scene(P, { poly: [['A', 'C', 'E', 'B', 'D']], ang: nm.map((n, i) => [n, nm[(i + 2) % 5], nm[(i + 3) % 5], '', { r: 20 }]), txt: [note('∠A + ∠B + ∠C + ∠D + ∠E = 180°')], label: 'five-pointed star' }); })(),
  chain: (() => { const be = 72, T = triA(be, be), L = 2 * dist(T.B, T.C) * Math.cos(be * D2R), D = lerp(T.C, T.A, L / dist(T.C, T.A)); return scene({ ...T, D }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['B', 'D', { accent: true }]], tk: [['A', 'B'], ['A', 'C'], ['B', 'D', 2], ['B', 'C', 2]], ang: [['A', 'B', 'C', '36°'], ['B', 'C', 'D', '?', { r: 30 }]], label: 'AB = AC, BD = BC' }); })(),
};

const lessons = [
  {
    t: 'কোণ, সমান্তরাল রেখা ও ছেদক', lvl: 1, drill: ['lines', 'parallel', 'sum', 'ext'],
    points: [
      'পূরক কোণ (complementary): যোগফল 90°। সম্পূরক কোণ (supplementary): যোগফল 180°।',
      'দুটো রেখা ছেদ করলে বিপ্রতীপ কোণ (vertically opposite) সমান হয়। একটা বিন্দুর চারপাশে সব কোণের যোগফল 360°।',
      'দুটো সমান্তরাল রেখাকে একটা ছেদক কাটলে: একান্তর কোণ (alternate, Z আকার) সমান, অনুরূপ কোণ (corresponding, F আকার) সমান।',
      'ছেদকের একই পাশের অন্তঃস্থ কোণ (co-interior, C আকার) যোগে 180°।',
      'দুই সমান্তরাল রেখার মাঝে বিন্দু P থাকলে ∠APC = ∠BAP + ∠DCP — P দিয়ে আরেকটা সমান্তরাল রেখা টেনে প্রমাণ হয়।',
    ],
    fig: FIG_PAR,
    formula: ['Complementary: x + y = 90°', 'Supplementary: x + y = 180°', 'Alternate ∠ = Corresponding ∠ (সমান)', 'Co-interior: x + y = 180°', 'Zig-zag: ∠APC = ∠BAP + ∠DCP'],
    exs: [
      { q: 'একটি কোণ তার সম্পূরক কোণের 4 গুণ। কোণটি কত?', steps: ['ধরি সম্পূরক কোণ = x, কোণটি = 4x', 'x + 4x = 180° → 5x = 180°', 'x = 36°, কোণটি = 144°'] },
      { fig: EX.zig, q: 'AB ∥ CD, মাঝে বিন্দু P; ∠BAP = 40°, ∠DCP = 55°। ∠APC কত?', steps: ['P দিয়ে AB-র সমান্তরাল PQ টানি', '∠APQ = 40°, ∠QPC = 55° (একান্তর)', '∠APC = 40° + 55° = 95°'] },
    ],
  },
  {
    t: 'ত্রিভুজের কোণ ও বাহুর শর্ত', lvl: 1, drill: ['sum', 'ext', 'ineq3', 'isochase', 'acute'],
    points: [
      'যেকোনো ত্রিভুজের তিন কোণের যোগফল 180°।',
      'একটা বাহু বাড়ালে বহিঃস্থ কোণ = বিপরীত দুই অন্তঃস্থ কোণের যোগফল।',
      'বড় বাহুর বিপরীতে বড় কোণ; সমান বাহুর বিপরীতে সমান কোণ।',
      'ত্রিভুজের শর্ত: যেকোনো দুই বাহুর যোগফল > তৃতীয় বাহু > তাদের অন্তর।',
      'দুই বাহু a, b দিলে তৃতীয় বাহুর পূর্ণসংখ্যা মান 2 × min(a, b) − 1টি।',
    ],
    fig: FIG_EXT,
    formula: ['∠A + ∠B + ∠C = 180°', 'Exterior ∠ACD = ∠A + ∠B', '|a − b| < c < a + b', 'Integer values of c = 2 × min(a, b) − 1'],
    exs: [
      { q: 'ত্রিভুজের কোণগুলো 2 : 3 : 4 অনুপাতে। বৃহত্তম কোণ কত?', steps: ['মোট ভাগ = 2 + 3 + 4 = 9', '1 ভাগ = 180° ÷ 9 = 20°', 'বৃহত্তম = 4 × 20° = 80°'] },
      { fig: EX.ext, q: 'BC-কে D পর্যন্ত বাড়ানো হলো; ∠ACD = 115°, ∠A = 50°। ∠B কত?', steps: ['বহিঃস্থ কোণ = বিপরীত দুই অন্তঃস্থ কোণের যোগ', '∠B = 115° − 50°', '= 65°'] },
      { q: 'দুই বাহু 7 ও 12 সেমি। তৃতীয় বাহু কয়টি পূর্ণসংখ্যা মান নিতে পারে?', steps: ['12 − 7 < x < 12 + 7 → 5 < x < 19', 'x = 6, 7, …, 18', '= 13টি (= 2 × 7 − 1)'] },
    ],
  },
  {
    t: 'সর্বসমতা, সদৃশতা, BPT ও মধ্যবিন্দু উপপাদ্য', lvl: 1, drill: ['congr', 'bpt', 'similar'],
    points: [
      'সর্বসমতার শর্ত: SSS, SAS (কোণটা দুই বাহুর মাঝে), ASA, AAS, RHS (শুধু সমকোণী)। AAA বা SSA দিয়ে সর্বসমতা হয় না।',
      'সদৃশতার শর্ত: AA (দুই কোণ সমান), SSS (বাহু সমানুপাতী), SAS (দুই বাহু সমানুপাতী ও মাঝের কোণ সমান)।',
      'সদৃশ ত্রিভুজে বাহু, উচ্চতা, মধ্যমা, পরিসীমা সব একই অনুপাতে; ক্ষেত্রফল সেই অনুপাতের বর্গে।',
      'BPT (থেলস): DE ∥ BC হলে AD/DB = AE/EC এবং DE/BC = AD/AB।',
      'মধ্যবিন্দু উপপাদ্য: দুই বাহুর মধ্যবিন্দু যোগকারী রেখা তৃতীয় বাহুর সমান্তরাল ও অর্ধেক।',
    ],
    fig: FIG_BPT,
    formula: ['Area₁/Area₂ = (side₁/side₂)²', 'BPT: AD/DB = AE/EC', 'DE/BC = AD/AB', 'Mid-point: DE = BC/2, DE ∥ BC', '△DEF (mid-points) = △ABC/4'],
    exs: [
      { fig: EX.bpt, q: 'DE ∥ BC, AD = 4, DB = 6, AE = 6 সেমি। EC কত?', steps: ['AD/DB = AE/EC', '4/6 = 6/EC', 'EC = 36/4 = 9 সেমি'] },
      { q: 'DE ∥ BC এবং AD : DB = 2 : 3; △ADE = 12 বর্গ সেমি। ট্রাপিজিয়াম DBCE-এর ক্ষেত্রফল?', steps: ['AD : AB = 2 : 5', 'ক্ষেত্রফল ADE : ABC = 4 : 25 → △ABC = 75', 'DBCE = 75 − 12 = 63 বর্গ সেমি'] },
    ],
  },
  {
    t: 'পিথাগোরাস, কোণের ধরন ও বিশেষ ত্রিভুজ', lvl: 2, drill: ['pyth', 'acute', 'special', 'althyp'],
    points: [
      'অতিভুজ² = লম্ব² + ভূমি²। জনপ্রিয় ত্রয়ী (triplets) মুখস্থ রাখো — এদের গুণিতকও ত্রয়ী।',
      'বৃহত্তম বাহু c হলে: c² < a² + b² → সূক্ষ্মকোণী, c² = a² + b² → সমকোণী, c² > a² + b² → স্থূলকোণী।',
      '30-60-90 ত্রিভুজে বাহু x : x√3 : 2x (30°-এর বিপরীতে x)। 45-45-90 ত্রিভুজে a : a : a√2।',
      'সমকোণী △ABC (∠A = 90°), AD ⟂ BC হলে: AD = AB·AC/BC, AD² = BD·DC, AB² = BD·BC।',
    ],
    fig: FIG_PY,
    table: [['3, 4', '5'], ['5, 12', '13'], ['8, 15', '17'], ['7, 24', '25'], ['20, 21', '29'], ['9, 40', '41'], ['12, 35', '37'], ['11, 60', '61']],
    formula: ['c² = a² + b²', '30°-60°-90°: x : x√3 : 2x', '45°-45°-90°: a : a : a√2', 'AD = (AB × AC)/BC', 'AD² = BD × DC'],
    exs: [
      { fig: EX.ladder, q: 'একটি মই 25 মি লম্বা, দেয়াল থেকে মইয়ের গোড়া 7 মি দূরে। মই দেয়ালের কত উঁচুতে পৌঁছায়?', steps: ['(7, 24, 25) ত্রয়ী', 'অথবা √(625 − 49) = √576', '= 24 মিটার'] },
      { q: '∠B = 90°, ∠C = 30°, অতিভুজ AC = 18 সেমি। BC কত?', steps: ['30°-এর বিপরীত AB = 18/2 = 9', '60°-এর বিপরীত BC = 9√3', 'BC = 9√3 সেমি'] },
      { q: '8, 15, 16 সেমি বাহুর ত্রিভুজটি কোন ধরনের?', steps: ['16² = 256', '8² + 15² = 64 + 225 = 289', '256 < 289 → সূক্ষ্মকোণী'] },
    ],
  },
  {
    t: 'ত্রিভুজের ক্ষেত্রফল', lvl: 2, drill: ['heron', 'equi', 'arear'],
    points: [
      'সাধারণ সূত্র: ½ × ভূমি × উচ্চতা; দুই বাহু ও মাঝের কোণ জানা থাকলে ½ab sin C।',
      'তিন বাহু জানা থাকলে হেরনের সূত্র।',
      'সমবাহু ত্রিভুজ: ক্ষেত্রফল (√3/4)a², উচ্চতা (√3/2)a।',
      'একই উচ্চতার দুই ত্রিভুজের ক্ষেত্রফলের অনুপাত = ভূমির অনুপাত।',
      'একটি কোণ সাধারণ হলে ক্ষেত্রফলের অনুপাত = সেই কোণের দুই বাহুর গুণফলের অনুপাত।',
    ],
    formula: ['Area = ½ × base × height', 'Area = ½ab sin C', 'Heron: √[s(s − a)(s − b)(s − c)], s = (a + b + c)/2', 'Equilateral: (√3/4)a², h = (√3/2)a'],
    exs: [
      { fig: EX.heron, q: '13, 14, 15 সেমি বাহুর ত্রিভুজের ক্ষেত্রফল?', steps: ['s = 42/2 = 21', '√(21 × 8 × 7 × 6) = √7056', '= 84 বর্গ সেমি'] },
      { q: 'BC-র উপর D, BD : DC = 2 : 3, △ABD = 18। △ABC কত?', steps: ['একই উচ্চতা, তাই ক্ষেত্রফল ∝ ভূমি', 'ABD : ABC = 2 : 5', '△ABC = 18 × 5/2 = 45'] },
    ],
  },
  {
    t: 'মধ্যমা, ভরকেন্দ্র ও Apollonius', lvl: 2, drill: ['centroid', 'median', 'arear'],
    points: [
      'মধ্যমা: শীর্ষ থেকে বিপরীত বাহুর মধ্যবিন্দু পর্যন্ত রেখা। তিন মধ্যমার ছেদবিন্দু ভরকেন্দ্র (G)।',
      'G প্রতিটি মধ্যমাকে 2 : 1 অনুপাতে ভাগ করে (বড় অংশ শীর্ষের দিকে)।',
      'তিন মধ্যমা ত্রিভুজকে 6টি সমান ক্ষেত্রফলের ত্রিভুজে ভাগ করে; △BGC = △ABC/3।',
      'Apollonius: AB² + AC² = 2(AD² + BD²)।',
      'সমকোণী ত্রিভুজে অতিভুজের মধ্যমা = অতিভুজের অর্ধেক।',
    ],
    fig: FIG_MED,
    formula: ['AG : GD = 2 : 1', 'AB² + AC² = 2(AD² + BD²)', 'AD² = (2b² + 2c² − a²)/4', '3(a² + b² + c²) = 4(AD² + BE² + CF²)'],
    exs: [
      { fig: EX.med, q: 'AB = 7, AC = 9, BC = 8 সেমি। মধ্যমা AD কত?', steps: ['AD² = (2 × 49 + 2 × 81 − 64)/4', '= (98 + 162 − 64)/4 = 196/4 = 49', 'AD = 7 সেমি'] },
      { q: 'মধ্যমা AD = 12 সেমি। AG কত?', steps: ['AG : GD = 2 : 1', 'AG = 12 × 2/3', '= 8 সেমি'] },
    ],
  },
  {
    t: 'বহুভুজের কোণ ও কর্ণ', lvl: 2, drill: ['polyint', 'sides', 'diag'],
    points: [
      'n বাহুর বহুভুজকে (n − 2)টি ত্রিভুজে ভাগ করা যায়, তাই অন্তঃস্থ কোণের যোগফল (n − 2) × 180°।',
      'যেকোনো বহুভুজের বহিঃস্থ কোণগুলোর যোগফল সবসময় 360°।',
      'সুষম বহুভুজের প্রতিটি বহিঃস্থ কোণ 360°/n; অন্তঃস্থ কোণ = 180° − বহিঃস্থ।',
      'কর্ণের সংখ্যা n(n − 3)/2; এক শীর্ষ থেকে n − 3টি।',
    ],
    formula: ['Sum of interior ∠ = (n − 2) × 180°', 'Each exterior ∠ = 360°/n', 'Diagonals = n(n − 3)/2'],
    exs: [
      { fig: EX.poly6, q: 'সুষম ষড়ভুজের প্রতিটি অন্তঃস্থ কোণ কত?', steps: ['বহিঃস্থ কোণ = 360° ÷ 6 = 60°', 'অন্তঃস্থ = 180° − 60°', '= 120°'] },
      { q: 'একটি বহুভুজের 35টি কর্ণ। বাহু কয়টি?', steps: ['n(n − 3) = 70', '10 × 7 = 70', 'n = 10'] },
    ],
  },
  {
    t: 'চার কেন্দ্র: অন্তঃকেন্দ্র, পরিকেন্দ্র, লম্ববিন্দু, ভরকেন্দ্র', lvl: 3, drill: ['centres', 'exbis', 'rightr', 'rabc'],
    points: [
      'অন্তঃকেন্দ্র I (কোণের সমদ্বিখণ্ডক): ∠BIC = 90° + A/2; অন্তঃব্যাসার্ধ r = Δ/s।',
      'পরিকেন্দ্র O (লম্বসমদ্বিখণ্ডক): ∠BOC = 2A (সূক্ষ্মকোণী); R = abc/(4Δ); ∠OBC = 90° − A।',
      'লম্ববিন্দু H (উচ্চতা): ∠BHC = 180° − A। সমকোণী ত্রিভুজে H = সমকোণের শীর্ষ, O = অতিভুজের মধ্যবিন্দু।',
      'বহিঃকেন্দ্র (দুই বহিঃসমদ্বিখণ্ডক): ∠BOC = 90° − A/2; অন্তঃ-বহিঃ সমদ্বিখণ্ডকের কোণ = A/2।',
      'উচ্চতা AD ও সমদ্বিখণ্ডক AE-র মাঝের কোণ = (B − C)/2।',
      'সমবাহু ত্রিভুজে চার কেন্দ্র এক বিন্দুতে: r = a/(2√3), R = a/√3, R = 2r। সমকোণী ত্রিভুজে r = (a + b − c)/2, R = c/2।',
    ],
    formula: ['∠BIC = 90° + A/2', '∠BOC = 2A', '∠BHC = 180° − A', 'Excentre: ∠BOC = 90° − A/2', 'R = abc/(4Δ), r = Δ/s', '∠DAE = (B − C)/2', '∠BIC = 180° − (B + C)/2'],
    exs: [
      { q: '7, 24, 25 সেমি বাহুর ত্রিভুজের r ও R?', steps: ['সমকোণী (49 + 576 = 625)', 'r = (7 + 24 − 25)/2 = 3 সেমি', 'R = 25/2 = 12.5 সেমি'] },
      { q: '13, 14, 15 সেমি বাহুর ত্রিভুজের পরিব্যাসার্ধ?', steps: ['Δ = 84', 'R = (13 × 14 × 15)/(4 × 84) = 2730/336', '= 65/8 সেমি'] },
      { fig: EX.altbis, q: '∠B = 70°, ∠C = 40°; উচ্চতা AD ও সমদ্বিখণ্ডক AE-র মাঝের কোণ?', steps: ['∠DAE = (B − C)/2', '= (70° − 40°)/2', '= 15°'] },
    ],
  },
  {
    t: 'কোণের সমদ্বিখণ্ডক, ক্ষেত্রফলের অনুপাত ও ত্রিভুজ গোনা', lvl: 3, drill: ['bisector', 'arear', 'tricount'],
    points: [
      'অন্তঃসমদ্বিখণ্ডক: BD/DC = AB/AC (D বাহু BC-র উপর)।',
      'বহিঃসমদ্বিখণ্ডক: BE/CE = AB/AC (E বর্ধিত BC-র উপর, বাইরে)।',
      'D, AB-র উপর ও E, AC-র উপর হলে △ADE/△ABC = (AD/AB)(AE/AC)।',
      'পরিসীমা p ও পূর্ণসংখ্যা বাহু: a ≤ b ≤ c ধরে c < p/2 রেখে গুনে ফেলো; মোট সংখ্যা p জোড় হলে ≈ p²/48, বিজোড় হলে ≈ (p + 3)²/48।',
    ],
    formula: ['Internal: BD/DC = AB/AC', 'External: BE/CE = AB/AC', '△ADE/△ABC = (AD/AB) × (AE/AC)', 'Line through centroid ∥ BC: △ADE : DBCE = 4 : 5', 'Triangles with perimeter p: [p²/48] (p even), [(p + 3)²/48] (p odd)'],
    exs: [
      { fig: EX.bis, q: 'AB = 6, AC = 4, BC = 5 সেমি; ∠A-র সমদ্বিখণ্ডক BC-কে D-তে কাটে। BD?', steps: ['BD : DC = 6 : 4 = 3 : 2', 'BD = 5 × 3/5', '= 3 সেমি'] },
      { q: 'পরিসীমা 15 ও পূর্ণসংখ্যা বাহুর কয়টি ত্রিভুজ?', steps: ['c < 7.5 → c = 5, 6, 7', 'c = 5: (5,5,5); c = 6: (3,6,6), (4,5,6); c = 7: (1,7,7), (2,6,7), (3,5,7), (4,4,7)', 'মোট = 7টি (সূত্র: 18²/48 = 6.75 ≈ 7)'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['chase3', 'isochase', 'centres', 'exbis', 'similar'],
    points: [
      'ফলাফল মুখস্থ = সবচেয়ে দ্রুত: ∠BIC = 90 + A/2, ∠BHC = 180 − A, ∠BOC = 2A, বহিঃকেন্দ্র 90 − A/2, অন্তঃ-বহিঃ A/2, ∠DAE = (B − C)/2।',
      'মান ধরে নাও (assume-value): যে উত্তর কোণের মানের উপর নির্ভর করে না (যেমন সামান্তরিক রেখার মাঝের কোণ, তারার যোগফল), সেখানে সমবাহু/সহজ চিত্র কল্পনা করে উত্তর মেলাও।',
      'অনুপাত-স্কেলিং: সদৃশ চিত্রে বাহু k গুণ → ক্ষেত্রফল k² গুণ; একই উচ্চতা → ক্ষেত্রফল ∝ ভূমি; একই কোণ → ক্ষেত্রফল ∝ দুই বাহুর গুণফল।',
      'ত্রয়ী চেনো (3-4-5, 5-12-13, 8-15-17, 7-24-25) আর 13-14-15 (Δ = 84) — বর্গমূল করার আগেই উত্তর।',
      'অপশন বাদ: তিন কোণের যোগ 180 হয় না, তৃতীয় বাহু সীমার বাইরে, স্থূলকোণী ত্রিভুজে ∠BOC = 2A খাটে না — এগুলো আগে কেটে দাও।',
      'চিত্রে সমান্তরাল রেখা দেখলে: দুটোই সূক্ষ্ম/দুটোই স্থূল → সমান; একটি সূক্ষ্ম একটি স্থূল → যোগফল 180°।',
      'চিত্রের তৈরি ফল: তারার শীর্ষকোণের যোগ 180°; তীর (dart) ∠BDC = ∠A + ∠ABD + ∠ACD; প্রজাপতি ∠A + ∠B = ∠C + ∠D; AD = BD ⇒ ∠ADC = 2∠B; AB = AC, BD = BC ⇒ ∠DBC = ∠A।',
      'সমান বাহু (টিক চিহ্ন) দেখলেই বিপরীত কোণ সমান লেখো — চিত্রভিত্তিক প্রায় সব কোণ-অঙ্ক এখানেই খোলে।',
    ],
    formula: ['∠BIC = 90° + A/2', '∠BHC = 180° − A', '∠BOC = 2A', 'Excentre: ∠BOC = 90° − A/2', '∠DAE = (B − C)/2', 'Similar: Area ratio = k²', 'Right △: r = (a + b − c)/2, R = c/2, GH = c/3', 'Star: sum of tips = 180°', 'Dart: ∠BDC = ∠A + ∠ABD + ∠ACD'],
    exs: [
      { fig: EX.cent, q: '∠A = 70°; ∠BIC, ∠BHC, ∠BOC — তিনটেই 10 সেকেন্ডে?', steps: ['∠BIC = 90 + 35 = 125°', '∠BHC = 180 − 70 = 110°', '∠BOC = 2 × 70 = 140°'] },
      { fig: EX.dart, q: 'D, △ABC-র ভেতরে; ∠A = 60°, ∠ABD = 20°, ∠ACD = 25°। ∠BDC?', steps: ['তীর নিয়ম: ∠BDC = ∠A + ∠ABD + ∠ACD', '= 60° + 20° + 25°', '= 105°'] },
      { fig: EX.star, q: 'তারার চারটি শীর্ষকোণ 30°, 35°, 40°, 45°। পঞ্চমটি?', steps: ['যোগফল সবসময় 180° (সুষম তারায় 5 × 36° দিয়ে যাচাই)', '180 − 150', '= 30°'] },
    ],
  },
];


const notes = {
  concept: [
    'ত্রিভুজের তিন কোণের যোগফল 180°; বহিঃস্থ কোণ = বিপরীত দুই অন্তঃস্থ কোণের যোগফল।',
    'বাহুর শর্ত: যেকোনো দুই বাহুর যোগফল > তৃতীয় বাহু > দুই বাহুর অন্তর। বড় বাহুর বিপরীতে বড় কোণ।',
    'সমান্তরাল রেখায়: একান্তর ও অনুরূপ কোণ সমান, একই পাশের অন্তঃস্থ কোণের যোগফল 180°।',
    'সর্বসম = হুবহু এক (SSS, SAS, ASA, AAS, RHS); সদৃশ = একই আকার, ভিন্ন মাপ (AA যথেষ্ট) — সদৃশে বাহু অনুপাতে, ক্ষেত্রফল অনুপাতের বর্গে।',
    'সমকোণী ত্রিভুজ মানেই পিথাগোরাস: c² = a² + b²; ত্রয়ী মুখস্থ রাখো (3-4-5, 5-12-13, 8-15-17, 7-24-25)।',
    'চার কেন্দ্র: ভরকেন্দ্র G (মধ্যমা, 2 : 1), অন্তঃকেন্দ্র I (কোণের সমদ্বিখণ্ডক), পরিকেন্দ্র O (বাহুর লম্বসমদ্বিখণ্ডক), লম্ববিন্দু H (উচ্চতা)। সমবাহু ত্রিভুজে চারটিই এক বিন্দু।',
    'কেন্দ্রের কোণ: ∠BIC = 90° + A/2, ∠BOC = 2A, ∠BHC = 180° − A, বহিঃকেন্দ্রে 90° − A/2।',
    'ক্ষেত্রফলের অনুপাত: একই উচ্চতা → ভূমির অনুপাত; সদৃশ → বাহুর বর্গের অনুপাত; একই কোণ → সেই কোণের দুই বাহুর গুণফলের অনুপাত।',
    'বহুভুজ: বহিঃস্থ কোণের যোগফল সবসময় 360°; অন্তঃস্থ কোণের যোগফল (n − 2) × 180°।',
  ],
  patterns: [
    { name: 'তৃতীয় কোণ / অনুপাতে কোণ', identify: 'দেখলেই বুঝবে: দুই কোণ দেওয়া বা কোণগুলো 2 : 3 : 4 অনুপাতে।', method: ['যোগফল 180°', 'অনুপাত হলে 180 ÷ (অনুপাতের যোগ) × প্রতিটি অংশ'], shortcut: '180 ÷ (ভাগের যোগ) × দরকারি ভাগ — এক লাইনে', ex: { q: 'কোণগুলো 2 : 3 : 4। বৃহত্তম কোণ?', steps: ['180 ÷ 9 = 20', '4 × 20 = 80°'] }, types: ['sum'] },
    { name: 'বহিঃস্থ কোণ', identify: 'দেখলেই বুঝবে: "side BC is produced to D", exterior angle।', method: ['বহিঃস্থ কোণ = বিপরীত দুই অন্তঃস্থ কোণের যোগ', 'সন্নিহিত অন্তঃস্থ কোণ = 180° − বহিঃস্থ'], shortcut: 'অজানা অন্তঃস্থ = বহিঃস্থ − জানা অন্তঃস্থ; অনুপাত হলে বহিঃস্থকেই ভাগ', ex: { q: '∠ACD = 115°, ∠A = 50°। ∠B?', steps: ['∠B = 115° − 50°', '= 65°'] }, types: ['ext'] },
    { name: 'সমান্তরাল রেখা ও ছেদক / zig-zag', identify: 'দেখলেই বুঝবে: AB ∥ CD, transversal, মাঝে একটি বিন্দুতে কোণ।', method: ['একান্তর সমান, একই পাশের অন্তঃস্থ যোগ 180°', 'zig-zag: মাঝের কোণ = দুই পাশের কোণের যোগ'], shortcut: 'দুটো সূক্ষ্ম বা দুটো স্থূল → সমান; একটা করে → যোগ 180°; "<" মাঝের কোণ = দুই প্রান্তের যোগ, উল্টো দিকে হলে 360 − যোগ', ex: { q: 'AB ∥ CD, ∠BAP = 40°, ∠DCP = 30°। ∠APC?', steps: ['P দিয়ে সমান্তরাল রেখা', '40° + 30° = 70°'], fig: zigFig(40, 30, '?') }, types: ['parallel'] },
    { name: 'তৃতীয় বাহুর সম্ভাব্য পূর্ণসংখ্যা মান', identify: 'দেখলেই বুঝবে: "two sides are 7 and 11, how many integer values / which cannot be the third side"।', method: ['অন্তর < x < যোগফল', 'পূর্ণসংখ্যা গুনে নাও'], shortcut: 'সংখ্যা = 2 × ছোট বাহু − 1', ex: { q: '7 ও 11 — কতগুলো মান?', steps: ['4 < x < 18', '5 থেকে 17 → 13টি'] }, types: ['ineq3'] },
    { name: 'সর্বসমতার শর্ত', identify: 'দেখলেই বুঝবে: "which condition is NOT a congruence criterion", SSA / AAA।', method: ['বৈধ: SSS, SAS, ASA, AAS, RHS', 'অবৈধ: SSA, AAA'], shortcut: 'কোণটা দুই সমান বাহুর মাঝে? হ্যাঁ → SAS, না → SSA (অচল); AAA = শুধু সদৃশ', ex: { q: 'AAA কি সর্বসমতা দেয়?', steps: ['না', 'শুধু সদৃশতা দেয়'] }, types: ['congr'] },
    { name: 'পিথাগোরাস / ত্রয়ী', identify: 'দেখলেই বুঝবে: সমকোণী ত্রিভুজের দুই বাহু দিয়ে তৃতীয়টি।', method: ['c² = a² + b²', 'ত্রয়ীর গুণিতক চিনে নাও'], shortcut: 'ত্রয়ী × k চেনো: 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29', ex: { q: 'লম্ব 15, অতিভুজ 39। ভূমি?', steps: ['3 × (5, 12, 13)', 'ভূমি = 36'] }, types: ['pyth'] },
    { name: 'সূক্ষ্ম / সমকোণী / স্থূলকোণী', identify: 'দেখলেই বুঝবে: তিন বাহু দেওয়া, ধরন জানতে চায়।', method: ['আগে ত্রিভুজ হয় কিনা', 'c² তুলনা a² + b²-এর সঙ্গে'], shortcut: 'শুধু c² বনাম a² + b²; ত্রয়ীর পাশের সংখ্যা হলে মুখে মুখে', ex: { q: '6, 8, 11?', steps: ['121 > 36 + 64 = 100', 'স্থূলকোণী'] }, types: ['acute'] },
    { name: '30-60-90 ও 45-45-90 ত্রিভুজ', identify: 'দেখলেই বুঝবে: সমকোণী ত্রিভুজে একটি কোণ 30°/45°/60°।', method: ['30-60-90: x : x√3 : 2x', '45-45-90: a : a : a√2'], shortcut: 'x : x√3 : 2x এবং a : a : a√2 — দেওয়া বাহু ÷ তার অংশ = x', ex: { q: '∠B = 90°, ∠C = 30°, AC = 20। AB?', steps: ['AB 30°-এর বিপরীত', '= 20/2 = 10'] }, types: ['special'] },
    { name: 'অতিভুজের উপর লম্ব', identify: 'দেখলেই বুঝবে: সমকোণ A থেকে অতিভুজ BC-তে লম্ব AD।', method: ['AD = AB × AC/BC', 'AD² = BD × DC; AB² = BD × BC'], shortcut: 'AD = ab/c; AD² = BD·DC; AB² = BD·BC', ex: { q: 'AB = 6, AC = 8। AD?', steps: ['BC = 10', 'AD = 48/10 = 4.8'] }, types: ['althyp'] },
    { name: 'সমবাহু ত্রিভুজ', identify: 'দেখলেই বুঝবে: equilateral — ক্ষেত্রফল, উচ্চতা, r, R।', method: ['Area = (√3/4)a², h = (√3/2)a', 'r = a/(2√3) = h/3, R = a/√3 = 2h/3'], shortcut: 'r : R : h = 1 : 2 : 3; h = (√3/2)a, Area = (√3/4)a²', ex: { q: 'বাহু 12। R?', steps: ['R = 12/√3', '= 4√3'] }, types: ['equi'] },
    { name: 'হেরনের সূত্র', identify: 'দেখলেই বুঝবে: তিন বাহু দিয়ে ক্ষেত্রফল।', method: ['s = (a + b + c)/2', 'Area = √[s(s − a)(s − b)(s − c)]'], shortcut: '13-14-15 → 84; সমদ্বিবাহু হলে ভূমির অর্ধেক নিয়ে পিথাগোরাস', ex: { q: '5, 5, 6?', steps: ['উচ্চতা = √(25 − 9) = 4', '½ × 6 × 4 = 12'] }, types: ['heron'] },
    { name: 'BPT ও মধ্যবিন্দু উপপাদ্য', identify: 'দেখলেই বুঝবে: DE ∥ BC, বা তিন বাহুর মধ্যবিন্দু যোগ।', method: ['AD/DB = AE/EC; DE/BC = AD/AB', 'মধ্যবিন্দু: DE = BC/2, △DEF = △ABC/4'], shortcut: 'EC = AE × DB/AD; DE = BC × AD/AB; মধ্যবিন্দু ত্রিভুজ = ¼ ক্ষেত্রফল, ½ পরিসীমা', ex: { q: 'AD = 6, DB = 4, AE = 9। EC?', steps: ['6/4 = 9/EC', 'EC = 6'] }, types: ['bpt'] },
    { name: 'সদৃশ ত্রিভুজ: ক্ষেত্রফল ও বাহু / মধ্যমা / উচ্চতা', identify: 'দেখলেই বুঝবে: similar triangles, ক্ষেত্রফল বা অনুরূপ বাহু/মধ্যমা/উচ্চতা।', method: ['ক্ষেত্রফলের অনুপাত = (বাহু/মধ্যমা/উচ্চতা/পরিসীমা)² অনুপাত', 'বাহু চাইলে ক্ষেত্রফলের অনুপাতের বর্গমূল'], trap: 'ক্ষেত্রফলের অনুপাতকে সরাসরি বাহুর অনুপাত ধরা।', shortcut: 'ক্ষেত্রফল = (রৈখিক অনুপাত)²; বাহু = √(ক্ষেত্রফলের অনুপাত)', ex: { q: 'মধ্যমা 2 : 3। ক্ষেত্রফল?', steps: ['(2/3)²', '= 4 : 9'] }, types: ['similar'] },
    { name: 'মধ্যমা ও ভরকেন্দ্র', identify: 'দেখলেই বুঝবে: centroid G, median AD, AG বা GD চাওয়া।', method: ['AG : GD = 2 : 1', 'AG = 2/3 AD'], shortcut: 'AG = ⅔AD, GD = ⅓AD', ex: { q: 'AG = 10। AD?', steps: ['GD = 5', 'AD = 15'] }, types: ['centroid'] },
    { name: 'মধ্যমার দৈর্ঘ্য (Apollonius)', identify: 'দেখলেই বুঝবে: তিন বাহু দিয়ে মধ্যমা, বা মধ্যমাগুলোর বর্গের যোগ।', method: ['AB² + AC² = 2(AD² + BD²)', '3(a² + b² + c²) = 4(মধ্যমার বর্গের যোগ)'], shortcut: 'সমকোণী ত্রিভুজে অতিভুজের মধ্যমা = অতিভুজ/2', ex: { q: 'AB = 7, AC = 9, BC = 8। AD?', steps: ['49 + 81 = 2(AD² + 16)', 'AD² = 49', 'AD = 7'] }, types: ['median'] },
    { name: 'ভরকেন্দ্র ও ক্ষেত্রফল ভাগ', identify: 'দেখলেই বুঝবে: "area of △BGC", "△AGB", ভরকেন্দ্র দিয়ে ছোট ত্রিভুজ।', method: ['তিন মধ্যমা 6টি সমান ত্রিভুজ বানায়', '△BGC = △ABC/3, প্রতিটি টুকরো /6'], shortcut: '△BGC = S/3, ছয় টুকরো S/6, △FGE = S/12', ex: { q: '△ABC = 96। △GBC?', steps: ['96 ÷ 3', '= 32'] }, types: ['arear'] },
    { name: 'ভরকেন্দ্রগামী সমান্তরাল রেখা', identify: 'দেখলেই বুঝবে: "line through the centroid parallel to BC meets AB at D, AC at E"।', method: ['AD : AB = 2 : 3', '△ADE = 4/9 △ABC, DBCE = 5/9'], shortcut: '4/9 ও 5/9 → 4 : 5', ex: { q: '△ADE : DBCE?', steps: ['4/9 ও 5/9', '= 4 : 5'] }, types: ['arear'] },
    { name: 'বাহুর বিন্দু থেকে ক্ষেত্রফলের অনুপাত', identify: 'দেখলেই বুঝবে: BD : DC দেওয়া, বা AD : DB ও AE : EC দেওয়া।', method: ['একই উচ্চতা → ক্ষেত্রফল ∝ ভূমি', 'একই কোণ A → △ADE/△ABC = (AD/AB)(AE/AC)'], shortcut: '△ADE/△ABC = (AD/AB)(AE/AC); একই উচ্চতা → ভূমির অনুপাত', ex: { q: 'AD : DB = 1 : 2, AE : EC = 1 : 1, △ABC = 60। △ADE?', steps: ['(1/3)(1/2) = 1/6', '= 10'] }, types: ['arear'] },
    { name: 'অন্তঃকেন্দ্র, পরিকেন্দ্র, লম্ববিন্দুর কোণ', identify: 'দেখলেই বুঝবে: incentre/orthocentre/circumcentre দিয়ে ∠BIC, ∠BOC, ∠BHC।', method: ['∠BIC = 90° + A/2', '∠BOC = 2A (সূক্ষ্মকোণী)', '∠BHC = 180° − A'], trap: 'কোন কেন্দ্রের কোন সূত্র — গুলিয়ে ফেলা।', shortcut: '∠BIC = 90 + A/2, ∠BHC = 180 − A, ∠BOC = 2A', ex: { q: '∠BIC = 125°। ∠A?', steps: ['A/2 = 35°', '∠A = 70°'], fig: centreFig(70, 58, 'I', { al: ['?'], ax: '125°' }) }, types: ['centres'] },
    { name: 'উল্টো প্রশ্ন: কেন্দ্রের কোণ থেকে ∠A / ∠B ও ∠C থেকে ∠BIC', identify: 'দেখলেই বুঝবে: "∠BHC = 130°, find ∠A" বা "∠B = 70°, ∠C = 50°, find ∠BIC"।', method: ['সূত্র উল্টে ∠A', 'অথবা △BIC-তে 180° − B/2 − C/2'], shortcut: 'A = 2(∠BIC − 90) = 180 − ∠BHC = ∠BOC/2; ∠BIC = 180 − (B + C)/2', ex: { q: '∠B = 70°, ∠C = 50°। ∠BIC?', steps: ['180° − 35° − 25°', '= 120°'] }, types: ['centres'] },
    { name: 'বহিঃসমদ্বিখণ্ডক / উচ্চতা ও সমদ্বিখণ্ডকের মধ্যবর্তী কোণ', identify: 'দেখলেই বুঝবে: exterior bisectors of B and C meet at O; altitude AD ও bisector AE।', method: ['বহিঃকেন্দ্রে ∠BOC = 90° − A/2', '∠DAE = (B − C)/2'], shortcut: 'বহিঃ-বহিঃ 90 − A/2, অন্তঃ-বহিঃ A/2, ∠DAE = (B − C)/2', ex: { q: '∠B = 70°, ∠C = 30°। ∠DAE?', steps: ['(70 − 30)/2', '= 20°'] }, types: ['exbis'] },
    { name: 'কোণের সমদ্বিখণ্ডক উপপাদ্য', identify: 'দেখলেই বুঝবে: AD bisects ∠A, BD ও DC চাওয়া।', method: ['BD/DC = AB/AC', 'BD = BC × AB/(AB + AC)'], shortcut: 'BD = BC × c/(b + c); বহিঃ: CE = BC × b/(c − b)', ex: { q: 'AB = 6, AC = 9, BC = 10। BD?', steps: ['10 × 6/15', '= 4'], fig: (() => { const T = triS(10, 9, 6); return scene({ ...T, D: [4, 0] }, { poly: [['A', 'B', 'C']], cen: ['A', 'B', 'C'], seg: [['A', 'D', { accent: true }]], sl: [['A', 'B', '6'], ['A', 'C', '9'], ['B', 'D', '?']], off: { D: [0, 16] }, txt: [note('BC = 10')], label: 'angle bisector AD' }); })() }, types: ['bisector'] },
    { name: 'সমকোণী ত্রিভুজের r ও R', identify: 'দেখলেই বুঝবে: right triangle-এর inradius / circumradius।', method: ['R = অতিভুজ/2', 'r = (a + b − c)/2'], shortcut: 'r = (a + b − c)/2, R = c/2', ex: { q: '5, 12, 13। r ও R?', steps: ['r = (5 + 12 − 13)/2 = 2', 'R = 6.5'] }, types: ['rightr'] },
    { name: 'যেকোনো ত্রিভুজের R ও r', identify: 'দেখলেই বুঝবে: তিন বাহু দিয়ে circumradius বা inradius।', method: ['Δ হেরন দিয়ে', 'R = abc/(4Δ), r = Δ/s'], shortcut: 'R = abc/4Δ, r = Δ/s (Δ চেনা ত্রিভুজ থেকে)', ex: { q: '13, 14, 15। R?', steps: ['Δ = 84', 'R = 2730/336 = 8.125'] }, types: ['rabc'] },
    { name: 'সুষম বহুভুজের কোণ ও বাহুর সংখ্যা', identify: 'দেখলেই বুঝবে: regular polygon, each interior/exterior angle।', method: ['বহিঃস্থ = 360°/n', 'অন্তঃস্থ = 180° − বহিঃস্থ', 'n = 360 ÷ বহিঃস্থ'], shortcut: 'অন্তঃস্থ : বহিঃস্থ = k : 1 → n = 2(k + 1)', ex: { q: 'অন্তঃস্থ কোণ 156°। n?', steps: ['বহিঃস্থ = 24°', 'n = 15'] }, types: ['polyint', 'sides'] },
    { name: 'কর্ণের সংখ্যা', identify: 'দেখলেই বুঝবে: diagonals of a polygon।', method: ['n(n − 3)/2', 'উল্টো: n(n − 3) = 2D'], shortcut: 'n(n − 3)/2; উল্টো: অন্তর 3-এর দুই সংখ্যার গুণফল = 2D', ex: { q: '10 বাহু?', steps: ['10 × 7/2', '= 35'] }, types: ['diag'] },
    { name: 'নির্দিষ্ট পরিসীমায় ত্রিভুজ গোনা', identify: 'দেখলেই বুঝবে: integer sides, perimeter p, matchsticks।', method: ['a ≤ b ≤ c, c < p/2', 'প্রতিটি c-এর জন্য (a, b) জোড়া গোনো'], shortcut: 'p জোড়: [p²/48]; বিজোড়: [(p + 3)²/48] (নিকটতম পূর্ণসংখ্যা)', ex: { q: 'p = 12?', steps: ['(2, 5, 5), (3, 4, 5), (4, 4, 4)', '3টি'] }, types: ['tricount'] },
    { name: 'সমদ্বিবাহু ত্রিভুজে কোণ', identify: 'দেখলেই বুঝবে: AB = AC, শীর্ষকোণ বা ভূমিকোণ দেওয়া।', method: ['ভূমিকোণ দুটি সমান', 'ভূমিকোণ = (180° − শীর্ষকোণ)/2'], shortcut: 'ভূমিকোণ = 90 − শীর্ষকোণ/2', ex: { q: 'শীর্ষকোণ 40°। ভূমিকোণ?', steps: ['(180 − 40)/2', '= 70°'] } },
    { name: 'পূরক / সম্পূরক কোণ', identify: 'দেখলেই বুঝবে: "an angle is k times its supplement/complement", "supplement is k times the complement"।', method: ['কোণ = kθ, অন্যটি θ ধরে যোগফল 180 বা 90', 'সম্পূরক − পূরক = 90° সবসময়'], shortcut: 'কোণ = 180k/(k + 1) বা 90k/(k + 1); "সম্পূরক = k × পূরক" হলে পূরক = 90/(k − 1)', ex: { q: 'সম্পূরক কোণ পূরকের 4 গুণ। কোণ?', steps: ['পূরক = 90/3 = 30°', 'কোণ = 90 − 30', '= 60°'] }, types: ['lines'] },
    { name: 'রৈখিক জোড় / বিপ্রতীপ / বিন্দুর চারপাশে', identify: 'দেখলেই বুঝবে: (3x + 10)° ও (2x − 5)° একই রেখায় বা X আকারে মুখোমুখি; কয়েকটি রশ্মি একটি বিন্দু থেকে।', method: ['রেখার উপর যোগ 180°', 'বিপ্রতীপ কোণ সমান', 'বিন্দুর চারপাশে 360°'], shortcut: 'সমীকরণ থেকে x; উত্তর বসিয়ে যোগফল 180/360 মিলিয়ে নাও', ex: { q: '(5x + 40)° ও (6x + 8)° রৈখিক জোড়। বড় কোণ?', steps: ['11x + 48 = 180 → x = 12', 'কোণ 100° ও 80°', 'বড় = 100°'] }, types: ['lines'] },
    { name: 'AD = BD / XA = YA (সমদ্বিবাহু থেকে বহিঃস্থ কোণ)', identify: 'দেখলেই বুঝবে: "D is a point on BC such that AD = BD", "XA = YA"।', method: ['সমান বাহুর বিপরীত কোণ সমান', 'বহিঃস্থ কোণ = দুই সমান কোণের যোগ', 'বাকি ত্রিভুজে 180 থেকে বিয়োগ'], shortcut: '∠ADC = 2∠B; ∠XZA = 180 − 2p − q', ex: { q: '∠ABC = 15°, AD = BD। ∠ADC?', steps: ['∠BAD = 15°', '∠ADC = 15 + 15', '= 30°'] }, types: ['isochase'] },
    { name: 'সমদ্বিবাহু/সমকোণী ত্রিভুজে উচ্চতার কোণ', identify: 'দেখলেই বুঝবে: "AB = AC, BD ⟂ AC, find ∠DBC" বা "∠B = 90°, BP ⟂ AC, ∠BAP দিয়ে ∠PBC"।', method: ['উচ্চতার ত্রিভুজে 90° বসাও', 'ভূমিকোণ = 90 − A/2', 'বাকিটা 90 থেকে বিয়োগ'], shortcut: '∠DBC = ∠A/2; ∠PBC = ∠BAP', ex: { q: 'AB = AC, ∠A = 40°, BD ⟂ AC। ∠DBC?', steps: ['∠C = 70°', '∠DBC = 90 − 70', '= 20° (= 40/2)'] }, types: ['isochase'] },
    { name: 'লম্বসমদ্বিখণ্ডক দিয়ে সমদ্বিবাহু', identify: 'দেখলেই বুঝবে: "perpendicular bisector of PQ meets QR at T", ∠TPR দেওয়া।', method: ['TP = TQ → ∠TPQ = ∠Q', '∠P = ∠Q + ∠TPR', 'তিন কোণের যোগ 180'], shortcut: '∠Q = (180 − ∠R − ∠TPR)/2', ex: { q: '∠R = 62°, ∠TPR = 38°। ∠Q?', steps: ['2∠Q = 180 − 62 − 38 = 80', '∠Q = 40°', 'উত্তর 40°'] }, types: ['isochase'] },
    { name: 'সমদ্বিবাহু ত্রিভুজে কোণের গুণিতক', identify: 'দেখলেই বুঝবে: "PQ = PR and ∠Q is twice ∠P"।', method: ['∠Q = ∠R', 'মোট ভাগ গুনে 180 ভাগ'], shortcut: '∠Q = k∠P ⇒ ∠P = 180/(2k + 1)', ex: { q: 'PQ = PR, ∠Q = 2∠P। ∠Q?', steps: ['P + 2P + 2P = 180', 'P = 36°', '∠Q = 72°'] }, types: ['isochase'] },
    { name: 'তারা (pentagram) ও তীর (dart)', identify: 'দেখলেই বুঝবে: পাঁচ কোণা তারার শীর্ষকোণ; ত্রিভুজের ভেতরের বিন্দু D থেকে B, C যুক্ত।', method: ['তারা: শীর্ষকোণের যোগ 180°', 'তীর: AD টেনে বাড়ালে দুই বহিঃস্থ কোণ', '∠BDC = ∠A + ∠ABD + ∠ACD'], shortcut: 'তারা 180°; তীরের ভেতরের কোণ = বাকি তিনটির যোগ', ex: { q: '∠A = 50°, ∠ABD = 25°, ∠ACD = 30°। ∠BDC?', steps: ['50 + 25 + 30', '= 105°', 'উত্তর 105°'], fig: EX.dart }, types: ['chase3'] },
    { name: 'প্রজাপতি (বিপ্রতীপ কোণে দুই ত্রিভুজ)', identify: 'দেখলেই বুঝবে: দুটো রেখা O-তে কেটে উপরে-নিচে দুটি ত্রিভুজ।', method: ['O-তে বিপ্রতীপ কোণ সমান', 'তাই বাকি দুই কোণের যোগও সমান'], shortcut: '∠A + ∠B = ∠C + ∠D', ex: { q: '∠A = 52°, ∠B = 73°, ∠C = 73°। ∠D?', steps: ['52 + 73 = 125', '∠D = 125 − 73', '= 52°'] }, types: ['chase3'] },
    { name: 'শৃঙ্খল: AB = AC ও BD = BC', identify: 'দেখলেই বুঝবে: সমদ্বিবাহু ত্রিভুজে AC-র উপর D, যেখানে BD = BC।', method: ['△BDC ∼ △ABC', '∠DBC = ∠A', '∠ABD = ∠B − ∠A'], shortcut: '∠DBC = ∠A', ex: { q: 'AB = AC, ∠A = 36°, BD = BC। ∠ABD?', steps: ['∠B = 72°', '∠DBC = 36°', '∠ABD = 36°'], fig: EX.chain }, types: ['chase3'] },
    { name: 'X-আকারে সদৃশ ত্রিভুজ (AB ∥ CD)', identify: 'দেখলেই বুঝবে: "AB ∥ CD, AD and BC intersect at O"।', method: ['একান্তর + বিপ্রতীপ কোণ → △OAB ∼ △ODC', 'অনুরূপ বাহু মেলাও (A ↔ D, B ↔ C)'], shortcut: 'CD = AB × OD/OA', ex: { q: 'AO = 6, OD = 9, AB = 8। CD?', steps: ['অনুপাত 9/6 = 1.5', 'CD = 8 × 1.5', '= 12'] }, types: ['similar'] },
    { name: 'সদৃশ ত্রিভুজ: পরিসীমার অনুপাত', identify: 'দেখলেই বুঝবে: "perimeters of two similar triangles are 36 and 24, PQ = 10, find AB"।', method: ['পরিসীমার অনুপাত = বাহুর অনুপাত (বর্গ নয়)'], shortcut: 'AB = PQ × P₁/P₂', ex: { q: 'পরিসীমা 36 ও 24, PQ = 10। AB?', steps: ['36/24 = 3/2', 'AB = 10 × 3/2', '= 15'] }, types: ['similar'] },
    { name: 'মধ্যমা পরস্পর লম্ব', identify: 'দেখলেই বুঝবে: "medians AD and BE intersect at right angles"।', method: ['AG = ⅔AD, BG = ⅔BE', '△AGB সমকোণী → পিথাগোরাস'], shortcut: 'AB = ⅔√(AD² + BE²)', ex: { q: 'AD = 12, BE = 9 (লম্ব)। AB?', steps: ['AG = 8, BG = 6', 'AB = √(64 + 36)', '= 10'] }, types: ['median'] },
    { name: 'সমকোণী ত্রিভুজে কেন্দ্রের দূরত্ব', identify: 'দেখলেই বুঝবে: right triangle-এ centroid–orthocentre / circumcentre–orthocentre দূরত্ব।', method: ['H = সমকোণী শীর্ষ, O = অতিভুজের মধ্যবিন্দু', 'G, HO মধ্যমার উপর (H থেকে ⅔)'], shortcut: 'OH = c/2, GH = c/3, OG = c/6', ex: { q: 'বাহু 6 ও 8। GH?', steps: ['c = 10', 'GH = 10/3', '≈ 3.33'] }, types: ['rightr'] },
    { name: 'সর্বসম ত্রিভুজে অনুরূপ অংশ', identify: 'দেখলেই বুঝবে: "△ABC ≅ △QPR, ∠A = .., find ∠P + ∠C"।', method: ['অক্ষরের ক্রমই মিল: A ↔ Q, B ↔ P, C ↔ R', 'অনুরূপ কোণ/বাহু সমান বসাও'], shortcut: 'ক্রম মিলিয়ে বসাও — ছবি লাগে না', ex: { q: '△ABC ≅ △QPR, ∠A = 50°, ∠B = 60°। ∠P + ∠C?', steps: ['∠P = ∠B = 60°', '∠C = 70°', 'যোগ = 130°'] }, types: ['congr'] },
    { name: 'সমদ্বিবাহু ত্রিভুজে উচ্চতা দিয়ে ভূমি', identify: 'দেখলেই বুঝবে: "PQ = PR = 17, PT ⟂ QR, PT = 15, find QR"।', method: ['উচ্চতা ভূমিকে সমদ্বিখণ্ডিত করে', 'অর্ধ-ভূমি = √(বাহু² − উচ্চতা²)', '× 2'], shortcut: 'ত্রয়ী (8-15-17) চিনে অর্ধেক ভূমি, তারপর দ্বিগুণ', ex: { q: 'PQ = PR = 17, PT = 15। QR?', steps: ['QT = 8', 'QR = 16', 'উত্তর 16'] }, types: ['pyth'] },
  ],
  mistakes: [
    'বহিঃস্থ কোণকে সন্নিহিত অন্তঃস্থ কোণের সঙ্গে যোগ করা — বহিঃস্থ = বিপরীত দুই কোণের যোগ।',
    'তৃতীয় বাহুর শর্তে সমান চিহ্ন রাখা (c = a + b হলে ত্রিভুজ হয় না)।',
    'সদৃশ ত্রিভুজে ক্ষেত্রফলের অনুপাতকে বাহুর অনুপাত ধরা।',
    'AG : GD উল্টে 1 : 2 লেখা।',
    '∠BIC, ∠BOC, ∠BHC-এর সূত্র গুলিয়ে ফেলা।',
    'সমবাহু ত্রিভুজে r আর R উল্টে ফেলা (R = 2r)।',
    'স্থূলকোণী ত্রিভুজে ∠BOC = 2A প্রয়োগ (পরিকেন্দ্র বাইরে চলে যায়)।',
    'হেরনে s-এর বদলে পরিসীমা বসানো।',
    'বহুভুজে অন্তঃস্থ কোণ থেকে সরাসরি n বের করতে গিয়ে ভুল — আগে বহিঃস্থ কোণ নাও।',
  ],
  revise: [
    '∠A + ∠B + ∠C = 180°; exterior = sum of opposite interior angles',
    '|a − b| < c < a + b',
    'c² = a² + b² (right); c² < a² + b² (acute); c² > a² + b² (obtuse)',
    '30-60-90: x : x√3 : 2x; 45-45-90: a : a : a√2',
    'Equilateral: Area = (√3/4)a², h = (√3/2)a, R = a/√3, r = a/(2√3)',
    'Heron: Δ = √[s(s − a)(s − b)(s − c)]',
    'Similar: area ratio = (side ratio)²',
    'BPT: AD/DB = AE/EC; mid-point segment = ½ third side',
    'AG : GD = 2 : 1; △GBC = △ABC/3',
    'Apollonius: AB² + AC² = 2(AD² + BD²)',
    '∠BIC = 90° + A/2; ∠BOC = 2A; ∠BHC = 180° − A; excentre 90° − A/2',
    'Angle bisector: BD/DC = AB/AC',
    'Right △: R = hyp/2, r = (a + b − c)/2; altitude to hyp = ab/c',
    'R = abc/(4Δ); r = Δ/s',
    'Polygon: interior sum (n − 2)180°; exterior each 360°/n; diagonals n(n − 3)/2',
    'Line through centroid ∥ BC: △ADE : DBCE = 4 : 5',
    'Star: tips sum 180°; Dart: ∠BDC = A + ∠ABD + ∠ACD; Butterfly: A + B = C + D',
    'AD = BD ⇒ ∠ADC = 2B; AB = AC, BD ⟂ AC ⇒ ∠DBC = A/2',
    'Medians AD ⟂ BE ⇒ AB = (2/3)√(AD² + BE²)',
  ],
};
const calcs = [
  {
    id: 'third', name: 'তৃতীয় কোণ', fields: [{ k: 'a', l: 'প্রথম কোণ (°)', d: 65 }, { k: 'b', l: 'দ্বিতীয় কোণ (°)', d: 48 }],
    run: ({ a, b }) => (a + b >= 180 || a <= 0 || b <= 0 ? null : { ans: f(180 - a - b) + '°', steps: ['তিন কোণের যোগফল = 180°', `তৃতীয় কোণ = 180° − (${f(a)}° + ${f(b)}°)`, `= ${f(180 - a - b)}°`] }),
  },
  {
    id: 'pyth', name: 'পিথাগোরাস (অতিভুজ)', fields: [{ k: 'a', l: 'লম্ব', d: 9 }, { k: 'b', l: 'ভূমি', d: 12 }],
    run: ({ a, b }) => (a > 0 && b > 0 ? { ans: f(Math.sqrt(a * a + b * b)), steps: ['অতিভুজ² = লম্ব² + ভূমি²', `= ${f(a * a)} + ${f(b * b)} = ${f(a * a + b * b)}`, `অতিভুজ = √${f(a * a + b * b)} = ${f(Math.sqrt(a * a + b * b))}`] } : null),
  },
  {
    id: 'heron', name: 'তিন বাহু থেকে ক্ষেত্রফল', fields: [{ k: 'a', l: 'বাহু a', d: 13 }, { k: 'b', l: 'বাহু b', d: 14 }, { k: 'c', l: 'বাহু c', d: 15 }],
    run: ({ a, b, c }) => {
      const s = (a + b + c) / 2, p = s * (s - a) * (s - b) * (s - c);
      if (!(a > 0 && b > 0 && c > 0) || p <= 0) return null;
      return { ans: f(Math.sqrt(p)), steps: [`s = (${f(a)} + ${f(b)} + ${f(c)})/2 = ${f(s)}`, `s − a = ${f(s - a)}, s − b = ${f(s - b)}, s − c = ${f(s - c)}`, `ক্ষেত্রফল = √(${f(s)} × ${f(s - a)} × ${f(s - b)} × ${f(s - c)})`, `= √${f(p)} = ${f(Math.sqrt(p))}`] };
    },
  },
  {
    id: 'centres', name: 'তিন বাহু থেকে r, R, মধ্যমা ও ধরন', fields: [{ k: 'a', l: 'বাহু a (BC)', d: 13 }, { k: 'b', l: 'বাহু b (CA)', d: 14 }, { k: 'c', l: 'বাহু c (AB)', d: 15 }],
    run: ({ a, b, c }) => {
      const s = (a + b + c) / 2, p = s * (s - a) * (s - b) * (s - c);
      if (!(a > 0 && b > 0 && c > 0) || p <= 0) return null;
      const D = Math.sqrt(p), mx = Math.max(a, b, c), rest = a * a + b * b + c * c - mx * mx, d = mx * mx - rest;
      const kind = Math.abs(d) < 1e-9 ? 'সমকোণী' : d < 0 ? 'সূক্ষ্মকোণী' : 'স্থূলকোণী';
      return { ans: `r = ${f(D / s)}, R = ${f((a * b * c) / (4 * D))} (${kind})`, steps: [`s = ${f(s)}, Δ = ${f(D)}`, `r = Δ/s = ${f(D)}/${f(s)} = ${f(D / s)}`, `R = abc/(4Δ) = ${f(a * b * c)}/${f(4 * D)} = ${f((a * b * c) / (4 * D))}`, `মধ্যমা AD = √[(2b² + 2c² − a²)/4] = ${f(Math.sqrt((2 * b * b + 2 * c * c - a * a) / 4))}`, `বৃহত্তম বাহু² = ${f(mx * mx)}, বাকি দুটোর বর্গের যোগফল = ${f(rest)} → ${kind}`] };
    },
  },
  {
    id: 'poly', name: 'সুষম বহুভুজ', fields: [{ k: 'n', l: 'বাহুর সংখ্যা (n)', d: 8 }],
    run: ({ n }) => {
      if (!Number.isInteger(n) || n < 3) return null;
      return { ans: `প্রতিটি অন্তঃস্থ কোণ ${f(180 - 360 / n)}°`, steps: [`অন্তঃস্থ কোণের যোগফল = (${n} − 2) × 180° = ${f((n - 2) * 180)}°`, `প্রতিটি বহিঃস্থ কোণ = 360°/${n} = ${f(360 / n)}°`, `প্রতিটি অন্তঃস্থ কোণ = 180° − ${f(360 / n)}° = ${f(180 - 360 / n)}°`, `কর্ণের সংখ্যা = ${n} × ${n - 3}/2 = ${f((n * (n - 3)) / 2)}`] };
    },
  },
];

export default { id: 'triangles', icon: '△', en: 'Lines, Angles & Triangles', bn: 'রেখা, কোণ ও ত্রিভুজ', color: '#7a4cc9', types, lessons, calcs, notes };
