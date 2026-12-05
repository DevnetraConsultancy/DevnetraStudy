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


// ---------- quadrilateral / polygon figure helpers ----------
const Qf = (P, nm, o = {}) => { const v = typeof nm === 'string' ? nm.split('') : nm; return scene(P, { poly: [v], cen: v, label: `quadrilateral ${v.join('')}`, ...o, poly: [v, ...(o.poly || []).filter((x) => !Array.isArray(x))] }); };
// angle marks at the four vertices (in order round the figure)
const qal = (nm, al) => { const v = typeof nm === 'string' ? nm.split('') : nm; return al.map((l, i) => (l ? [v[i], v[(i + 1) % 4], v[(i + 3) % 4], l] : null)).filter(Boolean); };
const rn = (Q, nm) => ({ [nm[0]]: Q.A, [nm[1]]: Q.B, [nm[2]]: Q.C, [nm[3]]: Q.D });
// convex quadrilateral ABCD (anticlockwise) with interior angles a, b, c at A, B, C
function quadAng(a, b, c) {
  let best = null, bs = -1;
  for (let L = 0.3; L <= 2.5; L += 0.05) {
    const A = [0, 0], B = [1, 0], C = polar(B, L, 180 - b), D = meet(A, polar(A, 1, a), C, polar(C, 1, 360 - b - c));
    const t1 = D[0] * Math.cos(a * D2R) + D[1] * Math.sin(a * D2R), t2 = (D[0] - C[0]) * Math.cos((360 - b - c) * D2R) + (D[1] - C[1]) * Math.sin((360 - b - c) * D2R);
    if (!(t1 > 0 && t2 > 0)) continue;
    const sd = [1, L, t2, t1], sc = Math.min(...sd) / Math.max(...sd);
    if (sc > bs) { bs = sc; best = { A, B, C, D }; }
  }
  return best || { A: [0, 0], B: [1, 0], C: [1.1, 0.8], D: [0.1, 0.9] };
}
const pgm = (th, a = 1.4, b = 0.9) => { const D = polar([0, 0], b, th); return { A: [0, 0], B: [a, 0], C: [a + D[0], D[1]], D }; };
const rect = (l, b0) => { const b = Math.min(Math.max(b0, l * 0.4), l * 2.2); return { A: [0, 0], B: [l, 0], C: [l, b], D: [0, b] }; };
const rhombus = (p, q) => ({ A: [-p, 0], B: [0, -q], C: [p, 0], D: [0, q], _o: [0, 0] });
const trapP = (a, b, h, sk = 0) => ({ A: [0, 0], B: [a, 0], C: [(a + b) / 2 + sk, h], D: [(a - b) / 2 + sk, h] });
// a point on the internal bisector at V of the angle U-V-W
const bisAt = (V, U, W) => { const u = (X) => { const L = dist(V, X) || 1; return [(X[0] - V[0]) / L, (X[1] - V[1]) / L]; }; const a = u(U), c = u(W); return [V[0] + a[0] + c[0], V[1] + a[1] + c[1]]; };
// quadrilateral with diagonal AC = d and perpendiculars BE (h1) and DF from B, D
function qaF(d, h1, lab2, nt) {
  const P = { A: [0, 0], C: [d, 0], B: [0.6 * d, -Math.max(h1, d * 0.18)], D: [0.35 * d, d * 0.3], E: [0.6 * d, 0], F: [0.35 * d, 0] };
  return scene(P, { poly: [['A', 'B', 'C', 'D']], cen: ['A', 'B', 'C', 'D'], seg: [['A', 'C', { accent: true }], ['B', 'E', { dash: true }], ['D', 'F', { dash: true }]], rt: [['E', 'C', 'B'], ['F', 'A', 'D']], sl: [['B', 'E', cm(h1), { away: 'A' }], ['D', 'F', lab2, { away: 'A' }]], hide: ['E', 'F'], txt: [note(`AC = ${d} cm`), note2(nt)], label: 'quadrilateral with diagonal AC and offsets' });
}
// mid-point quadrilateral PQRS of ABCD
function midF(Q, txt, sl = [], diag = false) {
  const P = { ...Q, P: mid(Q.A, Q.B), Q: mid(Q.B, Q.C), R: mid(Q.C, Q.D), S: mid(Q.D, Q.A) };
  return scene(P, { poly: [['A', 'B', 'C', 'D'], { p: ['P', 'Q', 'R', 'S'], accent: true, fill: true }], cen: ['A', 'B', 'C', 'D'], seg: diag ? [['A', 'C', { dash: true }], ['B', 'D', { dash: true }]] : [], sl, txt, label: 'mid-point quadrilateral PQRS' });
}
// regular hexagon ABCDEF: six (spokes), long / short diagonal labels, circumcircle, inner hexagon (ratio), sl [[i, j, label]] with -1 = centre
function hexF(o = {}) {
  const P = { O: [0, 0] };
  const v = 'ABCDEF'.split('');
  v.forEach((n, i) => { P[n] = polar([0, 0], 1, 240 + 60 * i); });
  const g = (i) => (i < 0 ? 'O' : v[i]);
  const parts = { poly: [{ p: v, fill: !!o.inner }], seg: [], sl: (o.sl || []).map(([i, j, l]) => [g(i), g(j), l, { away: i < 0 ? 'C' : 'O' }]), circ: [], extra: [], hide: ['O'], txt: o.txt || [], dot: [] };
  if (o.six) v.forEach((n) => parts.seg.push(['O', n, { dash: true, accent: true }]));
  if (o.long) { parts.seg.push(['A', 'D', { accent: true }]); parts.sl.push(['A', 'D', o.long, { away: 'C' }]); }
  if (o.short) { parts.seg.push(['A', 'C', { accent: true }]); parts.sl.push(['A', 'C', o.short, { away: 'O' }]); }
  if (o.circ) { parts.circ.push(['O', 1, { accent: true, dash: true }]); parts.extra.push([-1, -1], [1, 1]); parts.dot.push('O'); }
  if (o.inner) { const k = o.inner; v.forEach((n, i) => { P['_' + n] = polar([0, 0], k, 240 + 60 * i); }); parts.poly.push(v.map((n) => '_' + n)); parts.hide = ['O', ...v]; }
  return scene(P, { ...parts, label: 'regular hexagon ABCDEF' });
}
// square of side s with corners cut to a regular octagon
function octCutF(s) {
  const x = 1 / (2 + Math.SQRT2), P = { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] };
  const oc = [[x, 0], [1 - x, 0], [1, x], [1, 1 - x], [1 - x, 1], [x, 1], [0, 1 - x], [0, x]];
  oc.forEach((q, i) => { P['_' + i] = q; });
  return scene(P, { poly: [{ p: ['A', 'B', 'C', 'D'], dash: true }, { p: oc.map((_, i) => '_' + i), accent: true }], cen: ['A', 'B', 'C', 'D'], sl: [['A', 'D', `${s} cm`, { d: 14 }], ['_0', '_1', '?', { away: 'C' }]], label: 'square with corners cut to form a regular octagon' });
}
// parallelogram with sides a (AB), b (AD) and diagonal BD = d1
function pd2F(a, b, d1, sl, txt) {
  const th = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d1 * d1) / (2 * a * b)))) / D2R, T = pgm(th, a, b);
  return scene(T, { poly: [['A', 'B', 'C', 'D']], cen: ['A', 'B', 'C', 'D'], seg: [['A', 'C', { dash: true, accent: true }], ['B', 'D', { dash: true, accent: true }]], sl, txt, label: 'parallelogram with both diagonals' });
}
// two regular polygons side by side (n1 sides scale s1, n2 sides scale s2)
function twoNgonF(n1, n2, s1, s2, nts) {
  const P = {}, r1 = s1 / (2 * Math.sin(Math.PI / n1)), r2 = s2 / (2 * Math.sin(Math.PI / n2)), gap = r1 + r2 + 0.35 * Math.max(r1, r2);
  const a = [], b = [];
  for (let k = 0; k < n1; k++) { P['_a' + k] = polar([0, 0], r1, -90 - 180 / n1 + (k * 360) / n1); a.push('_a' + k); }
  for (let k = 0; k < n2; k++) { P['_b' + k] = polar([gap, 0], r2, -90 - 180 / n2 + (k * 360) / n2); b.push('_b' + k); }
  return scene(P, { poly: [a, { p: b, fill: true }], txt: nts.map((t, i) => (i ? note2(t) : note(t))), label: 'two regular polygons' });
}

const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const trip = (max = 60) => {
  let t, k;
  do { t = pick(TRIP); k = ri(1, 6); } while (t[2] * k > max);
  if (Math.random() < 0.5) t = [t[1], t[0], t[2]];
  return t.map((v) => v * k);
};
const clean = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const sur = (c, q, u = ' cm') => (q === 1 ? `${f(c)}${u}` : `${c === 1 ? '' : f(c)}√${q}${u}`);
const NP = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90];
// parallelograms with integer sides and diagonals [a, b, d1, d2], d1 < d2
const PGM = [];
for (let a = 3; a <= 25; a++) for (let b = a; b <= 25; b++) for (let d1 = b - a + 1; d1 < a + b; d1++) {
  const d2s = 2 * (a * a + b * b) - d1 * d1, d2 = Math.round(Math.sqrt(d2s));
  if (d2 > d1 && d2 * d2 === d2s && d2 < a + b && d1 * d1 + d2 * d2 !== 4 * a * a) PGM.push([a, b, d1, d2]);
}

const types = [
  {
    id: 'qsum', lvl: 1, bn: 'চতুর্ভুজের কোণের যোগফল',
    gen() {
      const mode = pick(['three', 'ratio', 'ap', 'part']);
      if (mode === 'part') {
        const R = pick([[1, 2, 3], [2, 3, 4], [1, 3, 5], [2, 3, 5], [3, 4, 5], [1, 2, 5], [2, 4, 6], [1, 4, 7], [3, 5, 7], [1, 1, 2], [2, 5, 8]]), S = R[0] + R[1] + R[2];
        let D, u, g = 0;
        do { D = 5 * ri(8, 36); u = (360 - D) / S; } while ((!Number.isInteger(u) || u * R[2] >= 180 || u < 10) && g++ < 200);
        if (!Number.isInteger(u) || u * R[2] >= 180) return this.gen();
        return mk({
          en: `In a quadrilateral ABCD, ∠A, ∠B and ∠C are in the ratio ${R.join(' : ')}. If ∠D = ${D}°, find ∠A.`,
          bn: `চতুর্ভুজ ABCD-তে ∠A, ∠B ও ∠C-র অনুপাত ${R.join(' : ')}। ∠D = ${D}° হলে ∠A কত?`,
          ans: R[0] * u, unit: '°', wrong: [(R[0] * 360) / S, R[1] * u, (R[0] * (180 - D > 0 ? 180 - D : D)) / S],
          steps: [`∠A + ∠B + ∠C = 360° − ${D}° = ${360 - D}°`, `${S} ভাগ = ${360 - D}° → 1 ভাগ = ${f(u)}°`, `∠A = ${R[0]} × ${f(u)}°`, `= ${f(R[0] * u)}°`],
          trick: 'আগে চতুর্থ কোণ বাদ দাও, তারপর বাকিটা অনুপাতে ভাগ।',
          fig: Qf(quadAng(R[0] * u, R[1] * u, R[2] * u), 'ABCD', { ang: qal('ABCD', [...R.map((r) => (r === 1 ? 'x' : `${r}x`)), dg(D)]), txt: [note('∠A = ?')] }),
        });
      }
      if (mode === 'ratio') {
        const R = pick([[1, 2, 3, 4], [2, 3, 4, 6], [3, 4, 5, 6], [1, 3, 5, 6], [2, 3, 5, 8], [3, 5, 7, 9], [4, 5, 6, 9], [1, 2, 4, 5], [2, 4, 5, 7], [5, 6, 7, 12], [3, 4, 6, 11], [2, 3, 6, 9], [4, 7, 8, 11], [1, 4, 5, 8]]);
        const S = R.reduce((x, y) => x + y, 0), u = 360 / S;
        if (!clean(u)) return this.gen();
        const big = Math.random() < 0.6, R2 = shuffle(R);
        return mk({
          en: `The angles of a quadrilateral are in the ratio ${R2.join(' : ')}. Find the ${big ? 'largest' : 'smallest'} angle.`,
          bn: `একটি চতুর্ভুজের কোণগুলোর অনুপাত ${R2.join(' : ')}। ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোণ কত?`,
          ans: (big ? R[3] : R[0]) * u, unit: '°', wrong: [(big ? R[3] : R[0]) * (180 / S), (big ? R[0] : R[3]) * u, (big ? R[2] : R[1]) * u],
          steps: [`মোট ভাগ = ${S}`, `1 ভাগ = 360° ÷ ${S} = ${f(u)}°`, `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} = ${big ? R[3] : R[0]} × ${f(u)}° = ${f((big ? R[3] : R[0]) * u)}°`],
          trick: 'চতুর্ভুজে 360°, ত্রিভুজে 180° — ভুল সংখ্যা দিয়ে ভাগ কোরো না।',
          fig: Qf(quadAng(R2[0] * u, R2[1] * u, R2[2] * u), 'ABCD', { ang: qal('ABCD', R2.map((r) => (r === 1 ? 'x' : `${r}x`))), txt: [note(big ? 'largest = ?' : 'smallest = ?')] }),
        });
      }
      if (mode === 'ap') {
        const d = pick([5, 10, 15, 20, 6, 12]), a = (360 - 6 * d) / 4;
        if (a <= 10) return this.gen();
        return mk({
          en: `The angles of a quadrilateral are x°, (x + ${d})°, (x + ${2 * d})° and (x + ${3 * d})°. Find the largest angle.`,
          bn: `একটি চতুর্ভুজের কোণগুলো x°, (x + ${d})°, (x + ${2 * d})° ও (x + ${3 * d})°। বৃহত্তম কোণ কত?`,
          ans: a + 3 * d, unit: '°', wrong: [a, a + 2 * d, (180 - 6 * d) / 4 + 3 * d],
          steps: [`4x + ${6 * d} = 360`, `4x = ${360 - 6 * d} → x = ${f(a)}`, `বৃহত্তম = x + ${3 * d} = ${f(a + 3 * d)}°`],
          trick: 'সমান্তর কোণ হলে গড় কোণ = 90°, তাই বৃহত্তম = 90° + 1.5d।',
          fig: Qf(quadAng(a, a + d, a + 2 * d), 'ABCD', { ang: qal('ABCD', ['x', `x + ${d}`, `x + ${2 * d}`, `x + ${3 * d}`]), txt: [note('largest = ?')] }),
        });
      }
      let A, B, C;
      do { A = ri(50, 140); B = ri(50, 140); C = ri(50, 140); } while (A + B + C >= 340 || A + B + C <= 200);
      const nm = pick(['ABCD', 'PQRS', 'WXYZ']);
      return mk({
        en: `In quadrilateral ${nm}, ∠${nm[0]} = ${A}°, ∠${nm[1]} = ${B}° and ∠${nm[2]} = ${C}°. Find ∠${nm[3]}.`,
        bn: `চতুর্ভুজ ${nm}-তে ∠${nm[0]} = ${A}°, ∠${nm[1]} = ${B}° ও ∠${nm[2]} = ${C}°। ∠${nm[3]} কত?`,
        ans: 360 - A - B - C, unit: '°', wrong: [180 - (A + B + C - 180), 360 - A - B, A + B + C - 180 === 360 - A - B - C ? 90 : A + B + C - 180],
        steps: ['চতুর্ভুজের চার কোণের যোগফল = 360°', `∠${nm[3]} = 360° − (${A}° + ${B}° + ${C}°)`, `= 360° − ${A + B + C}° = ${360 - A - B - C}°`],
        trick: 'একটা কর্ণ চতুর্ভুজকে দুটো ত্রিভুজে ভাগ করে: 2 × 180° = 360°।',
        fig: Qf(rn(quadAng(A, B, C), nm), nm, { ang: qal(nm, [dg(A), dg(B), dg(C), '?']) }),
      });
    },
  },
  {
    id: 'para', lvl: 1, bn: 'সামান্তরিকের কোণ',
    gen() {
      const mode = pick(['diff', 'ratio', 'opp', 'mult', 'bis', 'dang']);
      if (mode === 'bis') {
        let a, b, th;
        do { b = ri(4, 20); a = b + ri(2, 15); th = 2 * ri(25, 60); } while (a > 32);
        const T = pgm(th, a / Math.max(a, 1) * 1.5, (b / a) * 1.5), E = [T.D[0] + (b / a) * 1.5, T.D[1]];
        return mk({
          en: `In parallelogram ABCD, AB = ${a} cm and AD = ${b} cm. The bisector of ∠A meets DC at E. Find EC.`,
          bn: `সামান্তরিক ABCD-তে AB = ${a} সেমি ও AD = ${b} সেমি। ∠A-র সমদ্বিখণ্ডক DC-কে E বিন্দুতে ছেদ করে। EC কত?`,
          ans: a - b, unit: ' cm', wrong: [b, a / 2, a + b],
          steps: ['AB ∥ DC → ∠DEA = ∠EAB (একান্তর) = ∠DAE', `তাই △ADE সমদ্বিবাহু → DE = AD = ${b}`, `EC = DC − DE = ${a} − ${b} = ${a - b} সেমি`],
          trick: 'সমান্তরাল রেখায় কোণের সমদ্বিখণ্ডক সবসময় সমদ্বিবাহু ত্রিভুজ বানায়: DE = AD, তাই EC = AB − AD।',
          fig: Qf({ ...T, E }, 'ABCD', { seg: [['A', 'E', { accent: true }]], tk: [['A', 'D'], ['D', 'E']], ang: [['A', 'B', 'E', '', { r: 22 }], ['A', 'E', 'D', '', { r: 28 }]], sl: [['A', 'B', cm(a)], ['A', 'D', cm(b)], ['E', 'C', '?', { away: 'A' }]], off: { E: [0, -14] } }),
        });
      }
      if (mode === 'dang') {
        let x, y;
        do { x = ri(50, 120); y = ri(20, 70); } while (x + y > 160);
        const askAlt = Math.random() < 0.5;
        // rebuild with the true triangle ABD: ∠A = x, ∠ADB = y
        const AB = 1.5, AD = (AB * Math.sin((180 - x - y) * D2R)) / Math.sin(y * D2R), T2 = pgm(x, AB, AD);
        return mk({
          en: `In parallelogram ABCD, ∠DAB = ${x}° and ∠ADB = ${y}°. Find ${askAlt ? '∠DBC' : '∠BDC'}.`,
          bn: `সামান্তরিক ABCD-তে ∠DAB = ${x}° এবং ∠ADB = ${y}°। ${askAlt ? '∠DBC' : '∠BDC'} কত?`,
          ans: askAlt ? y : 180 - x - y, unit: '°', wrong: askAlt ? [180 - x - y, x - y > 0 ? x - y : x, 180 - x] : [y, x, 180 - x],
          steps: askAlt ? ['AD ∥ BC, BD ছেদক', `∠DBC = ∠ADB (একান্তর)`, `= ${y}°`] : [`△ABD-তে ∠ABD = 180° − ${x}° − ${y}° = ${180 - x - y}°`, 'AB ∥ DC → ∠BDC = ∠ABD (একান্তর)', `= ${180 - x - y}°`],
          trick: 'কর্ণ ছেদক: ∠DBC = ∠ADB আর ∠BDC = ∠ABD — Z আকার খোঁজো।',
          fig: Qf(T2, 'ABCD', { seg: [['B', 'D', { accent: true }]], ang: [['A', 'B', 'D', dg(x)], ['D', 'A', 'B', dg(y), { r: 30 }], askAlt ? ['B', 'D', 'C', '?', { r: 30 }] : ['D', 'B', 'C', '?', { r: 30 }]] }),
        });
      }
      if (mode === 'diff') {
        const d = 2 * ri(5, 50), s = (180 - d) / 2, big = Math.random() < 0.5;
        return mk({
          en: `In a parallelogram, one angle is ${d}° more than its adjacent angle. Find the ${big ? 'larger' : 'smaller'} angle.`,
          bn: `একটি সামান্তরিকের একটি কোণ তার সন্নিহিত কোণের চেয়ে ${d}° বেশি। ${big ? 'বড়' : 'ছোট'} কোণটি কত?`,
          ans: big ? s + d : s, unit: '°', wrong: [big ? s : s + d, (360 - d) / 2, 180 - d],
          steps: ['সামান্তরিকের সন্নিহিত কোণ সম্পূরক: x + (x + d) = 180°', `2x = 180° − ${d}° = ${180 - d}° → x = ${s}°`, `${big ? `বড় = ${s}° + ${d}° = ${s + d}°` : `ছোট = ${s}°`}`],
          trick: 'সন্নিহিত কোণ যোগে 180°, বিপরীত কোণ সমান।',
          fig: Qf(pgm(s), 'ABCD', { ang: qal('ABCD', ['x', `x + ${d}`, '', '']), txt: [note(big ? 'larger = ?' : 'smaller = ?')] }),
        });
      }
      if (mode === 'ratio' || mode === 'mult') {
        const [p, q] = mode === 'mult' ? [1, pick([2, 3, 4, 5, 8, 9, 11, 14, 17])] : pick([[2, 3], [3, 7], [4, 5], [1, 2], [7, 8], [5, 7], [2, 7], [5, 13], [4, 11], [7, 11], [1, 5], [3, 5]]);
        const u = 180 / (p + q);
        if (!clean(u)) return this.gen();
        if (mode === 'mult') return mk({
          en: `In parallelogram ABCD, ∠B = ${q} × ∠A. Find ∠C.`, bn: `সামান্তরিক ABCD-তে ∠B = ${q} × ∠A। ∠C কত?`,
          ans: u, unit: '°', wrong: [q * u, 180 - u / 2, 90 - u / 2 > 0 ? 90 - u / 2 : u + 10],
          steps: ['∠A + ∠B = 180° (সন্নিহিত)', `∠A + ${q}∠A = 180° → ∠A = 180°/${q + 1} = ${f(u)}°`, `∠C = ∠A (বিপরীত কোণ) = ${f(u)}°`],
          trick: 'সামান্তরিকে ∠A = ∠C, ∠B = ∠D — ∠C চাইলে ∠B নয়।',
          fig: Qf(pgm(u), 'ABCD', { ang: qal('ABCD', ['x', `${q}x`, '?', '']) }),
        });
        return mk({
          en: `Two adjacent angles of a parallelogram are in the ratio ${p} : ${q}. Find the larger angle.`,
          bn: `একটি সামান্তরিকের দুই সন্নিহিত কোণের অনুপাত ${p} : ${q}। বড় কোণটি কত?`,
          ans: q * u, unit: '°', wrong: [p * u, (360 * q) / (p + q), 180 - (p * u) / 2],
          steps: ['সন্নিহিত কোণ যোগে 180°', `${p + q} ভাগ = 180° → 1 ভাগ = ${f(u)}°`, `বড় কোণ = ${q} × ${f(u)}° = ${f(q * u)}°`],
          trick: 'সন্নিহিত কোণের অনুপাতে 180-কে ভাগ করো, 360-কে নয়।',
          fig: Qf(pgm(p * u), 'ABCD', { ang: qal('ABCD', [`${p}x`, `${q}x`, '', '']), txt: [note('larger = ?')] }),
        });
      }
      const A = ri(40, 140);
      if (A === 90) return this.gen();
      const ask = pick(['B', 'C', 'D']);
      return mk({
        en: `In parallelogram ABCD, ∠A = ${A}°. Find ∠${ask}.`, bn: `সামান্তরিক ABCD-তে ∠A = ${A}°। ∠${ask} কত?`,
        ans: ask === 'C' ? A : 180 - A, unit: '°', wrong: [ask === 'C' ? 180 - A : A, 360 - 2 * A > 0 ? 360 - 2 * A : 90, 90],
        steps: ['সামান্তরিকে বিপরীত কোণ সমান, সন্নিহিত কোণ সম্পূরক', ask === 'C' ? '∠C, ∠A-র বিপরীত' : `∠${ask}, ∠A-র সন্নিহিত`, `∠${ask} = ${ask === 'C' ? A : 180 - A}°`],
        trick: 'A-র বিপরীতে C; পাশে B ও D।',
        fig: Qf(pgm(A), 'ABCD', { ang: qal('ABCD', [dg(A), ask === 'B' ? '?' : '', ask === 'C' ? '?' : '', ask === 'D' ? '?' : '']) }),
      });
    },
  },
  {
    id: 'rectd', lvl: 1, bn: 'আয়তক্ষেত্রের কর্ণ ও বাহু',
    gen() {
      const [l, b, d] = trip(), mode = pick(['diag', 'side', 'area', 'pd']);
      if (mode === 'diag') return mk({
        en: `Find the length of a diagonal of a rectangle whose sides are ${l} cm and ${b} cm.`, bn: `${l} সেমি ও ${b} সেমি বাহুর আয়তক্ষেত্রের কর্ণ কত?`,
        ans: d, unit: ' cm', wrong: [l + b, d + 2, Math.abs(l - b) + d],
        steps: ['কর্ণ = √(l² + b²)', `= √(${l * l} + ${b * b}) = √${d * d}`, `= ${d} সেমি`],
        trick: 'দুই বাহু কোনো ত্রয়ীর গুণিতক কিনা দেখো।',
        fig: Qf(rect(l, b), 'ABCD', { seg: [['A', 'C', { accent: true }]], rt: [['B', 'A', 'C']], sl: [['A', 'B', cm(l)], ['B', 'C', cm(b)], ['A', 'C', '?', { away: 'B' }]] }),
      });
      if (mode === 'side' || mode === 'area') {
        const isA = mode === 'area';
        return mk({
          en: `The diagonal of a rectangle is ${d} cm and one side is ${l} cm. Find ${isA ? 'its area' : 'the other side'}.`,
          bn: `একটি আয়তক্ষেত্রের কর্ণ ${d} সেমি এবং একটি বাহু ${l} সেমি। ${isA ? 'ক্ষেত্রফল' : 'অন্য বাহু'} কত?`,
          ans: isA ? l * b : b, unit: isA ? ' cm²' : ' cm', wrong: isA ? [l * d, (l * d) / 2, l * (d - l)] : [d - l, d + l, b + 3],
          steps: ['আয়তে কর্ণ দুই বাহুর সাথে সমকোণী ত্রিভুজ বানায় (কর্ণ = অতিভুজ)', `অন্য বাহু = √(${d}² − ${l}²) = √(${d * d} − ${l * l}) = ${b}`, ...(isA ? [`ক্ষেত্রফল = ${l} × ${b} = ${l * b} বর্গ সেমি`] : [`= ${b} সেমি`])],
          trick: 'কর্ণ অতিভুজ, বাহুগুলো লম্ব ও ভূমি।',
          fig: Qf(rect(l, b), 'ABCD', { seg: [['A', 'C', { accent: true }]], rt: [['B', 'A', 'C']], sl: [['A', 'B', cm(l)], ['B', 'C', isA ? '' : '?'], ['A', 'C', cm(d), { away: 'B' }]].filter((x) => x[2]), txt: isA ? [note('Area = ?')] : [] }),
        });
      }
      const P = 2 * (l + b);
      return mk({
        en: `The perimeter of a rectangle is ${P} cm and its diagonal is ${d} cm. Find its area.`,
        bn: `একটি আয়তক্ষেত্রের পরিসীমা ${P} সেমি এবং কর্ণ ${d} সেমি। ক্ষেত্রফল কত?`,
        ans: l * b, unit: ' cm²', wrong: [((P / 2) ** 2 - d * d), (P / 2) ** 2 / 4, ((P / 2) ** 2 + d * d) / 2],
        steps: [`l + b = ${P}/2 = ${P / 2}`, '(l + b)² = l² + b² + 2lb → 2lb = (l + b)² − d²', `2lb = ${(P / 2) ** 2} − ${d * d} = ${2 * l * b}`, `ক্ষেত্রফল lb = ${l * b} বর্গ সেমি`],
        trick: 'বাহু আলাদা করে বের করতে হয় না — (l + b)² − d² = 2 × ক্ষেত্রফল।',
        fig: Qf(rect(l, b), 'ABCD', { seg: [['A', 'C', { accent: true }]], rt: [['B', 'A', 'C']], sl: [['A', 'C', cm(d), { away: 'B' }]], txt: [note(`perimeter = ${P} cm`), note2('Area = ?')] }),
      });
    },
  },
  {
    id: 'sqr', lvl: 1, bn: 'বর্গের কর্ণ ও বাহু',
    gen() {
      const mode = pick(['s2d', 'd2a', 'p2d', 'a2d']), a = ri(3, 40);
      if (mode === 's2d') return mkS({
        en: `Find the diagonal of a square of side ${a} cm.`, bn: `${a} সেমি বাহুর বর্গের কর্ণ কত?`,
        ans: sur(a, 2), wrong: [sur(a, 3), sur(2 * a, 1), sur(2 * a, 2), sur(a / 2, 2)],
        steps: ['বর্গের কর্ণ দুই বাহুর সাথে সমকোণী ত্রিভুজ বানায়', 'কর্ণ = √(a² + a²) = a√2', `= ${a}√2 = ${sur(a, 2, ' সেমি')}`],
        trick: 'বর্গের কর্ণ a√2, ঘনকের কর্ণ a√3।',
        fig: Qf(rect(1, 1), 'ABCD', { seg: [['A', 'C', { accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], rt: [['B', 'A', 'C']], sl: [['A', 'B', cm(a)], ['A', 'C', '?', { away: 'B' }]] }),
      });
      if (mode === 'p2d') return mkS({
        en: `The perimeter of a square is ${4 * a} cm. Find its diagonal.`, bn: `একটি বর্গের পরিসীমা ${4 * a} সেমি। কর্ণ কত?`,
        ans: sur(a, 2), wrong: [sur(4 * a, 2), sur(a, 3), sur(2 * a, 1), sur(2 * a, 2)],
        steps: [`বাহু = ${4 * a}/4 = ${a}`, `কর্ণ = ${a}√2`, `= ${sur(a, 2, ' সেমি')}`],
        trick: 'আগে বাহু, তারপর √2 দিয়ে গুণ।',
        fig: Qf(rect(1, 1), 'ABCD', { seg: [['A', 'C', { accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], sl: [['A', 'C', '?', { away: 'B' }]], txt: [note(`perimeter = ${4 * a} cm`)] }),
      });
      if (mode === 'a2d') return mk({
        en: `The area of a square is ${2 * a * a} cm². Find the length of its diagonal.`, bn: `একটি বর্গের ক্ষেত্রফল ${2 * a * a} বর্গ সেমি। কর্ণের দৈর্ঘ্য কত?`,
        ans: 2 * a, unit: ' cm', wrong: [a, Math.round(Math.sqrt(2) * a * 100) / 100, 4 * a],
        steps: ['ক্ষেত্রফল = d²/2', `d² = 2 × ${2 * a * a} = ${4 * a * a}`, `d = ${2 * a} সেমি`],
        trick: 'd = √(2 × ক্ষেত্রফল)।',
        fig: Qf(rect(1, 1), 'ABCD', { seg: [['A', 'C', { accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], sl: [['A', 'C', '?', { away: 'B' }]], txt: [note(`Area = ${2 * a * a} cm²`)] }),
      });
      const d = ri(4, 50);
      return mk({
        en: `The diagonal of a square is ${d} cm. Find its area.`, bn: `একটি বর্গের কর্ণ ${d} সেমি। ক্ষেত্রফল কত?`,
        ans: (d * d) / 2, unit: ' cm²', wrong: [d * d, (d * d) / 4, 2 * d * d],
        steps: ['বর্গের ক্ষেত্রফল = কর্ণ²/2', `= ${d}²/2 = ${d * d}/2`, `= ${f((d * d) / 2)} বর্গ সেমি`],
        trick: 'বাহু বের না করেই ক্ষেত্রফল = d²/2।',
        fig: Qf(rect(1, 1), 'ABCD', { poly: [{ p: ['A', 'B', 'C', 'D'], fill: true }], seg: [['A', 'C', { accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], sl: [['A', 'C', cm(d), { away: 'B' }]], txt: [note('Area = ?')] }),
      });
    },
  },
  {
    id: 'kite', lvl: 1, bn: 'ঘুড়ি (Kite)',
    gen() {
      const rk = Math.random();
      if (rk < 0.3) {
        // kite symmetric about diagonal BD: AB = CB, AD = CD
        let pa, qa;
        do { pa = ri(30, 70); qa = ri(25, 65); } while (pa + qa > 150 || pa === qa);
        const xy = Math.random() < 0.45, AD = Math.sin(pa * D2R) / Math.sin((180 - pa - qa) * D2R), A = polar([1, 0], AD, 180 - qa), Cc = [A[0], -A[1]];
        const P = { B: [0, 0], A, D: [1, 0], C: Cc };
        if (xy) {
          const xv = (pa - 2) / 3, yv = (qa + 7) / 2;
          if (!Number.isInteger(xv) || !Number.isInteger(yv)) return this.gen();
          return mk({
            en: `In quadrilateral ABCD, AB = BC and AD = DC. If ∠ABD = ${pa}°, ∠ADB = (2y − 7)°, ∠BDC = ${qa}° and ∠DBC = (3x + 2)°, find 2x + 3y.`,
            bn: `চতুর্ভুজ ABCD-তে AB = BC এবং AD = DC। ∠ABD = ${pa}°, ∠ADB = (2y − 7)°, ∠BDC = ${qa}° এবং ∠DBC = (3x + 2)° হলে 2x + 3y কত?`,
            ans: 2 * xv + 3 * yv, wrong: [3 * xv + 2 * yv, 2 * xv + 3 * yv + 6, xv + yv],
            steps: ['AB = BC, AD = DC → △ABD ≅ △CBD (SSS), BD প্রতিসাম্য অক্ষ', `∠DBC = ∠ABD → 3x + 2 = ${pa} → x = ${xv}`, `∠ADB = ∠BDC → 2y − 7 = ${qa} → y = ${yv}`, `2x + 3y = ${2 * xv} + ${3 * yv} = ${2 * xv + 3 * yv}`],
            trick: 'ঘুড়িতে প্রতিসাম্য অক্ষের দুই পাশের কোণ সমান — দুই রাশি সমান বসাও, x ও y সরাসরি।',
            fig: Qf(P, 'ABCD', { seg: [['B', 'D', { dash: true, accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['A', 'D', 2], ['D', 'C', 2]], ang: [['B', 'D', 'A', dg(pa), { r: 30 }], ['B', 'C', 'D', '3x + 2', { r: 30 }], ['D', 'A', 'B', '2y − 7', { r: 26 }], ['D', 'B', 'C', dg(qa), { r: 26 }]] }),
          });
        }
        return mk({
          en: `In kite ABCD, AB = CB and AD = CD, and diagonal BD is drawn. If ∠ABD = ${pa}° and ∠ADB = ${qa}°, find ∠DCB.`,
          bn: `ঘুড়ি ABCD-তে AB = CB ও AD = CD এবং কর্ণ BD আঁকা হলো। ∠ABD = ${pa}° ও ∠ADB = ${qa}° হলে ∠DCB কত?`,
          ans: 180 - pa - qa, unit: '°', wrong: [pa + qa, 2 * pa, 180 - 2 * qa > 0 ? 180 - 2 * qa : 90],
          steps: ['△ABD ≅ △CBD (SSS) → ∠DCB = ∠DAB', `∠DAB = 180° − ${pa}° − ${qa}°`, `= ${180 - pa - qa}°`],
          trick: 'প্রতিসাম্য: ∠C = ∠A = 180° − (দেওয়া দুই কোণ)।',
          fig: Qf(P, 'ABCD', { seg: [['B', 'D', { dash: true, accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['A', 'D', 2], ['D', 'C', 2]], ang: [['B', 'D', 'A', dg(pa), { r: 30 }], ['D', 'A', 'B', dg(qa), { r: 26 }], ['C', 'D', 'B', '?']] }),
        });
      }
      if (rk < 0.65) {
        const d1 = ri(4, 40), d2 = 2 * ri(3, 25);
        return mk({
          en: `The diagonals of a kite are ${d1} cm and ${d2} cm. Find its area.`, bn: `একটি ঘুড়ির কর্ণ দুটি ${d1} সেমি ও ${d2} সেমি। ক্ষেত্রফল কত?`,
          ans: (d1 * d2) / 2, unit: ' cm²', wrong: [d1 * d2, (d1 * d2) / 4, d1 + d2],
          steps: ['ঘুড়ির কর্ণ পরস্পর লম্ব', 'ক্ষেত্রফল = ½ × d₁ × d₂', `= ½ × ${d1} × ${d2} = ${f((d1 * d2) / 2)} বর্গ সেমি`],
          trick: 'রম্বস, বর্গ, ঘুড়ি — লম্ব কর্ণ হলেই ½d₁d₂।',
          fig: Qf({ A: [0, 0.3 * d1], B: [-d2 / 2, 0], C: [0, -0.7 * d1], D: [d2 / 2, 0], _o: [0, 0] }, 'ABCD', { seg: [['A', 'C', { dash: true, accent: true }], ['B', 'D', { dash: true, accent: true }]], rt: [['_o', 'A', 'D']], tk: [['A', 'B'], ['A', 'D'], ['C', 'B', 2], ['C', 'D', 2]], txt: [note(`d₁ = ${d1} cm, d₂ = ${d2} cm`), note2('Area = ?')] }),
        });
      }
      let x, y;
      do { x = ri(60, 130); y = ri(40, 140); } while (360 - 2 * x - y < 30 || 360 - 2 * x - y > 170 || 360 - 2 * x - y === y);
      return mk({
        en: `ABCD is a kite with AB = AD and CB = CD. If ∠B = ∠D = ${x}° and ∠A = ${y}°, find ∠C.`,
        bn: `ABCD একটি ঘুড়ি যেখানে AB = AD ও CB = CD। ∠B = ∠D = ${x}° এবং ∠A = ${y}° হলে ∠C কত?`,
        ans: 360 - 2 * x - y, unit: '°', wrong: [360 - x - y, 180 - y, 180 - x],
        steps: ['ঘুড়িতে অসমান বাহুর মাঝের কোণ দুটি (∠B, ∠D) সমান', `∠C = 360° − 2 × ${x}° − ${y}°`, `= ${360 - 2 * x - y}°`],
        trick: 'ঘুড়িতে শুধু এক জোড়া বিপরীত কোণ সমান — ∠B আর ∠D।',
        fig: (() => { const C = 360 - 2 * x - y, w = 1; return Qf({ A: [0, w / Math.tan((y / 2) * D2R)], B: [-w, 0], C: [0, -w / Math.tan((C / 2) * D2R)], D: [w, 0] }, 'ABCD', { tk: [['A', 'B'], ['A', 'D'], ['C', 'B', 2], ['C', 'D', 2]], ang: qal('ABCD', [dg(y), dg(x), '?', dg(x)]) }); })(),
      });
    },
  },
  {
    id: 'polyext', lvl: 1, bn: 'সুষম বহুভুজের বহিঃস্থ কোণ',
    gen() {
      const n = pick(NP), E = 360 / n, mode = pick(['e2n', 'e2sum', 'n2e', 'diff']);
      if (mode === 'e2sum') return mk({
        en: `Each exterior angle of a regular polygon is ${f(E)}°. Find the sum of its interior angles.`, bn: `একটি সুষম বহুভুজের প্রতিটি বহিঃস্থ কোণ ${f(E)}°। অন্তঃস্থ কোণগুলোর যোগফল কত?`,
        ans: (n - 2) * 180, unit: '°', wrong: [n * 180, (n - 1) * 180, 360],
        steps: [`n = 360 ÷ ${f(E)} = ${n}`, `যোগফল = (n − 2) × 180° = ${n - 2} × 180°`, `= ${f((n - 2) * 180)}°`],
        trick: 'আগে n, তারপর (n − 2) × 180।',
        fig: ngon(n, { mark: 'ext', lab: dg(E), txt: ['Σ interior = ?'] }),
      });
      if (mode === 'diff') {
        const I = 180 - E;
        if (I <= E) return this.gen();
        return mk({
          en: `In a regular polygon, each interior angle exceeds each exterior angle by ${f(I - E)}°. Find the number of sides.`,
          bn: `একটি সুষম বহুভুজের প্রতিটি অন্তঃস্থ কোণ প্রতিটি বহিঃস্থ কোণের চেয়ে ${f(I - E)}° বেশি। বাহুর সংখ্যা কত?`,
          ans: n, wrong: [n + 2, n - 1, 2 * n],
          steps: ['I + E = 180°, I − E = ' + f(I - E) + '°', `2E = 180° − ${f(I - E)}° → E = ${f(E)}°`, `n = 360 ÷ ${f(E)} = ${n}`],
          trick: 'যোগফল 180 আর অন্তর জানা — দুই সমীকরণ যোগ/বিয়োগ করো।',
          fig: ngon(n, { mark: 'both', lab: 'I', lab2: 'E', txt: [`I − E = ${f(I - E)}°`, 'n = ?'] }),
        });
      }
      if (mode === 'n2e') return mk({
        en: `Find each exterior angle of a regular polygon with ${n} sides.`,
        bn: `${n} বাহুর সুষম বহুভুজের প্রতিটি বহিঃস্থ কোণ কত?`,
        ans: E, unit: '°', wrong: [180 - E, 360 / (n - 2), E * 2],
        steps: ['সব বহিঃস্থ কোণের যোগফল = 360° (যেকোনো বহুভুজে)', `প্রতিটি = 360°/${n}`, `= ${f(E)}°`],
        trick: 'বহিঃস্থ কোণের যোগফল বাহুর সংখ্যার উপর নির্ভর করে না — সবসময় 360°।',
        fig: ngon(n, { full: n <= 16, mark: 'ext', txt: [`n = ${n}`] }),
      });
      return mk({
        en: `Each exterior angle of a regular polygon is ${f(E)}°. How many sides does it have?`, bn: `একটি সুষম বহুভুজের প্রতিটি বহিঃস্থ কোণ ${f(E)}°। বাহু কয়টি?`,
        ans: n, wrong: [n + 1, n - 1, 180 / E > 2 ? 180 / E : n + 2],
        steps: ['n = 360° ÷ বহিঃস্থ কোণ', `= 360 ÷ ${f(E)}`, `= ${n}`],
        trick: '360-কে বহিঃস্থ কোণ দিয়ে ভাগ — এক ধাপ।',
        fig: ngon(n, { mark: 'ext', lab: dg(E), txt: ['n = ?'] }),
      });
    },
  },
  {
    id: 'rhomb', lvl: 2, bn: 'রম্বস: কর্ণ, বাহু, ক্ষেত্রফল',
    gen() {
      const [p, q, c] = trip(50), d1 = 2 * p, d2 = 2 * q, mode = pick(['side', 'per', 'other', 'area2']);
      if (mode === 'side' || mode === 'per') {
        const per = mode === 'per';
        return mk({
          en: `The diagonals of a rhombus are ${d1} cm and ${d2} cm. Find its ${per ? 'perimeter' : 'side'}.`, bn: `একটি রম্বসের কর্ণ দুটি ${d1} সেমি ও ${d2} সেমি। এর ${per ? 'পরিসীমা' : 'বাহু'} কত?`,
          ans: per ? 4 * c : c, unit: ' cm', wrong: per ? [2 * (d1 + d2), 8 * c, 4 * (p + q)] : [2 * c, (d1 + d2) / 2, p + q],
          steps: ['রম্বসের কর্ণ পরস্পরকে লম্বভাবে সমদ্বিখণ্ডিত করে', `অর্ধ-কর্ণ = ${p} ও ${q}`, `বাহু = √(${p * p} + ${q * q}) = ${c} সেমি`, ...(per ? [`পরিসীমা = 4 × ${c} = ${4 * c} সেমি`] : [])],
          trick: 'পুরো কর্ণ নয়, অর্ধেক কর্ণ দিয়ে পিথাগোরাস: 4a² = d₁² + d₂²।',
          fig: Qf(rhombus(p, q), 'ABCD', { seg: [['A', 'C', { dash: true }], ['B', 'D', { dash: true }]], rt: [['_o', 'C', 'D']], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], sl: per ? [] : [['A', 'B', '?']], txt: [note(`d₁ = ${d1} cm, d₂ = ${d2} cm`), ...(per ? [note2('perimeter = ?')] : [])] }),
        });
      }
      if (mode === 'other') return mk({
        en: `The side of a rhombus is ${c} cm and one diagonal is ${d1} cm. Find the other diagonal.`, bn: `একটি রম্বসের বাহু ${c} সেমি এবং একটি কর্ণ ${d1} সেমি। অন্য কর্ণটি কত?`,
        ans: d2, unit: ' cm', wrong: [q, 2 * c - d1 > 0 ? 2 * c - d1 : d2 + 4, d2 + 2],
        steps: [`অর্ধ-কর্ণ = ${p}`, `অন্য অর্ধ-কর্ণ = √(${c}² − ${p}²) = √(${c * c} − ${p * p}) = ${q}`, `অন্য কর্ণ = 2 × ${q} = ${d2} সেমি`],
        trick: 'শেষে 2 দিয়ে গুণ — অর্ধ-কর্ণ বের হয় পিথাগোরাস থেকে।',
        fig: Qf(rhombus(p, q), 'ABCD', { seg: [['A', 'C', { dash: true }], ['B', 'D', { dash: true, accent: true }]], rt: [['_o', 'C', 'D']], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], sl: [['A', 'B', cm(c)]], txt: [note(`AC = ${d1} cm, BD = ?`)] }),
      });
      return mk({
        en: `The perimeter of a rhombus is ${4 * c} cm and one of its diagonals is ${d1} cm. Find its area.`, bn: `একটি রম্বসের পরিসীমা ${4 * c} সেমি এবং একটি কর্ণ ${d1} সেমি। ক্ষেত্রফল কত?`,
        ans: (d1 * d2) / 2, unit: ' cm²', wrong: [d1 * d2, c * d1, (c * c)],
        steps: [`বাহু = ${4 * c}/4 = ${c}`, `অন্য অর্ধ-কর্ণ = √(${c * c} − ${p * p}) = ${q} → কর্ণ ${d2}`, `ক্ষেত্রফল = ½ × ${d1} × ${d2} = ${(d1 * d2) / 2} বর্গ সেমি`],
        trick: 'পরিসীমা → বাহু → অন্য কর্ণ → ½d₁d₂।',
        fig: Qf(rhombus(p, q), 'ABCD', { seg: [['A', 'C', { dash: true }], ['B', 'D', { dash: true }]], rt: [['_o', 'C', 'D']], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], txt: [note(`perimeter = ${4 * c} cm, AC = ${d1} cm`), note2('Area = ?')] }),
      });
    },
  },
  {
    id: 'trapz', lvl: 2, bn: 'ট্রাপিজিয়াম (সমদ্বিবাহু সহ)',
    gen() {
      const mode = pick(['area', 'h', 'mid', 'iso', 'iso', 'ratio', 'ang']);
      if (mode === 'ang') {
        let x, y;
        do { x = ri(45, 130); y = ri(45, 130); } while (x === y || x === 90 || y === 90);
        const ask = pick(['C', 'D']), hh = 0.9, T = { A: [0, 0], B: [2.4, 0], D: [hh / Math.tan(x * D2R), hh], C: [2.4 - hh / Math.tan(y * D2R), hh] };
        if (T.C[0] - T.D[0] < 0.5) return this.gen();
        return mk({
          en: `In trapezium ABCD, AB ∥ DC, ∠A = ${x}° and ∠B = ${y}°. Find ∠${ask}.`,
          bn: `ট্রাপিজিয়াম ABCD-তে AB ∥ DC, ∠A = ${x}° ও ∠B = ${y}°। ∠${ask} কত?`,
          ans: ask === 'D' ? 180 - x : 180 - y, unit: '°', wrong: ask === 'D' ? [x, 180 - y, 360 - x - y] : [y, 180 - x, 360 - x - y],
          steps: ['AB ∥ DC, তাই একই অসমান্তরাল বাহুর দুই কোণ সম্পূরক', ask === 'D' ? '∠A + ∠D = 180°' : '∠B + ∠C = 180°', ask === 'D' ? `∠D = 180° − ${x}° = ${180 - x}°` : `∠C = 180° − ${y}° = ${180 - y}°`],
          trick: 'ট্রাপিজিয়ামে জোড়া হয় একই "পা"-এর দুই কোণ (A–D, B–C), বিপরীত কোণ নয়।',
          fig: Qf(T, 'ABCD', { ang: qal('ABCD', [dg(x), dg(y), ask === 'C' ? '?' : '', ask === 'D' ? '?' : '']), txt: [note('AB ∥ DC')] }),
        });
      }
      if (mode === 'ratio') {
        const [p, q] = pick([[3, 5], [2, 3], [3, 4], [4, 5], [1, 2], [2, 5], [5, 7], [3, 7]]), k = ri(1, 8), h = 2 * ri(2, 10), A = ((p + q) * k * h) / 2, big = Math.random() < 0.5;
        return mk({
          en: `The parallel sides of a trapezium are in the ratio ${p} : ${q}. If its height is ${h} cm and area is ${A} cm², find the ${big ? 'longer' : 'shorter'} parallel side.`,
          bn: `একটি ট্রাপিজিয়ামের সমান্তরাল বাহু দুটির অনুপাত ${p} : ${q}। উচ্চতা ${h} সেমি ও ক্ষেত্রফল ${A} বর্গ সেমি হলে ${big ? 'বড়' : 'ছোট'} সমান্তরাল বাহু কত?`,
          ans: (big ? q : p) * k, unit: ' cm', wrong: [(big ? p : q) * k, (big ? q : p) * k * 2, (p + q) * k],
          steps: ['বাহু দুটি ' + p + 'x ও ' + q + 'x ধরি', `½ × ${p + q}x × ${h} = ${A}`, `${((p + q) * h) / 2}x = ${A} → x = ${k}`, `${big ? 'বড়' : 'ছোট'} বাহু = ${big ? q : p} × ${k} = ${(big ? q : p) * k} সেমি`],
          trick: 'সমান্তরাল বাহুর যোগফল = 2 × ক্ষেত্রফল / উচ্চতা, তারপর অনুপাতে ভাগ।',
          fig: Qf(trapP(q, p, (h / (k * (p + q))) * 2.2, 0.1 * q), 'ABCD', { sl: [['A', 'B', `${q}x`], ['D', 'C', `${p}x`]], txt: [note(`h = ${h} cm, Area = ${A} cm²`), note2(big ? 'longer side = ?' : 'shorter side = ?')] }),
        });
      }
      if (mode === 'iso') {
        const [x, h, c] = trip(40), b = ri(4, 30), a = b + 2 * x;
        return mk({
          en: `An isosceles trapezium has parallel sides ${a} cm and ${b} cm, and each non-parallel side is ${c} cm. Find its area.`,
          bn: `একটি সমদ্বিবাহু ট্রাপিজিয়ামের সমান্তরাল বাহু ${a} সেমি ও ${b} সেমি এবং প্রতিটি অসমান্তরাল বাহু ${c} সেমি। ক্ষেত্রফল কত?`,
          ans: ((a + b) * h) / 2, unit: ' cm²', wrong: [((a + b) * c) / 2, (a + b) * h, ((a + b) * x) / 2],
          steps: [`প্রতিটি পাশে বাড়তি অংশ = (${a} − ${b})/2 = ${x}`, `উচ্চতা = √(${c}² − ${x}²) = √(${c * c} − ${x * x}) = ${h}`, `ক্ষেত্রফল = ½ × (${a} + ${b}) × ${h} = ${f(((a + b) * h) / 2)} বর্গ সেমি`],
          trick: 'উপরের বাহুর দুই প্রান্ত থেকে লম্ব ফেললে দুই পাশে সমান টুকরো (a − b)/2 পড়ে।',
          fig: Qf(trapP(a, b, h), 'ABCD', { sl: [['A', 'B', cm(a)], ['D', 'C', cm(b)], ['B', 'C', cm(c)], ['A', 'D', cm(c)]], tk: [['B', 'C'], ['A', 'D']], txt: [note('Area = ?')] }),
        });
      }
      let a, b;
      do { a = ri(6, 50); b = ri(4, 50); } while (a === b);
      const h = 2 * ri(2, 18), A = ((a + b) * h) / 2;
      if (mode === 'mid') return mk({
        en: `The parallel sides of a trapezium are ${a} cm and ${b} cm. Find the length of the line segment joining the mid-points of its non-parallel sides.`,
        bn: `একটি ট্রাপিজিয়ামের সমান্তরাল বাহু ${a} সেমি ও ${b} সেমি। অসমান্তরাল বাহু দুটির মধ্যবিন্দু যোগকারী রেখাংশের দৈর্ঘ্য কত?`,
        ans: (a + b) / 2, unit: ' cm', wrong: [Math.abs(a - b) / 2, a + b, Math.abs(a - b)],
        steps: ['মধ্যরেখা (median) = সমান্তরাল বাহুর গড়', `= (${a} + ${b})/2`, `= ${f((a + b) / 2)} সেমি`],
        trick: 'মধ্যরেখা × উচ্চতা = ট্রাপিজিয়ামের ক্ষেত্রফল।',
        fig: (() => { const lo = Math.max(a, b), hi = Math.min(a, b), T = trapP(lo, hi, lo * 0.45, lo * 0.08); return Qf({ ...T, M: mid(T.A, T.D), N: mid(T.B, T.C) }, 'ABCD', { seg: [['M', 'N', { accent: true, dash: true }]], tk: [['A', 'M'], ['M', 'D'], ['B', 'N', 2], ['N', 'C', 2]], sl: [['A', 'B', cm(lo)], ['D', 'C', cm(hi)], ['M', 'N', '?', { away: 'A' }]] }); })(),
      });
      if (mode === 'h') return mk({
        en: `The area of a trapezium is ${A} cm² and its parallel sides are ${a} cm and ${b} cm. Find the distance between the parallel sides.`,
        bn: `একটি ট্রাপিজিয়ামের ক্ষেত্রফল ${A} বর্গ সেমি এবং সমান্তরাল বাহু ${a} সেমি ও ${b} সেমি। সমান্তরাল বাহু দুটির মধ্যে দূরত্ব কত?`,
        ans: h, unit: ' cm', wrong: [h / 2, 2 * h, A / Math.max(a, b)],
        steps: ['উচ্চতা = 2 × ক্ষেত্রফল/(a + b)', `= 2 × ${A}/(${a} + ${b})`, `= ${2 * A}/${a + b} = ${h} সেমি`],
        trick: 'সূত্রে ½ আছে বলে উচ্চতা বের করতে ক্ষেত্রফলকে 2 দিয়ে গুণ করতে হয়।',
        fig: (() => { const lo = Math.max(a, b), hi = Math.min(a, b), T = trapP(lo, hi, lo * 0.45, lo * 0.08); return Qf({ ...T, H: [T.D[0], 0] }, 'ABCD', { seg: [['D', 'H', { dash: true, accent: true }]], rt: [['H', 'B', 'D']], sl: [['A', 'B', cm(lo)], ['D', 'C', cm(hi)], ['D', 'H', '?', { away: 'A' }]], hide: ['H'], txt: [note(`Area = ${A} cm²`)] }); })(),
      });
      return mk({
        en: `The parallel sides of a trapezium are ${a} cm and ${b} cm, and the distance between them is ${h} cm. Find its area.`,
        bn: `একটি ট্রাপিজিয়ামের সমান্তরাল বাহু ${a} সেমি ও ${b} সেমি এবং এদের মধ্যে দূরত্ব ${h} সেমি। ক্ষেত্রফল কত?`,
        ans: A, unit: ' cm²', wrong: [(a + b) * h, A + h, (Math.max(a, b) * h) / 2],
        steps: ['ক্ষেত্রফল = ½ × (সমান্তরাল বাহুর যোগফল) × উচ্চতা', `= ½ × (${a} + ${b}) × ${h}`, `= ${A} বর্গ সেমি`],
        trick: 'দুই সমান্তরাল বাহুর গড় × উচ্চতা।',
        fig: (() => { const lo = Math.max(a, b), hi = Math.min(a, b), T = trapP(lo, hi, h, lo * 0.08); return Qf({ ...T, H: [T.D[0], 0] }, 'ABCD', { seg: [['D', 'H', { dash: true, accent: true }]], rt: [['H', 'B', 'D']], sl: [['A', 'B', cm(lo)], ['D', 'C', cm(hi)], ['D', 'H', cm(h), { away: 'A' }]], hide: ['H'], txt: [note('Area = ?')] }); })(),
      });
    },
  },
  {
    id: 'ratioie', lvl: 2, bn: 'অন্তঃস্থ : বহিঃস্থ কোণের অনুপাত',
    gen() {
      const n = pick([5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60, 72, 80, 90, 100, 120, 144, 180]), g = gcd(n - 2, 2), p = (n - 2) / g, q = 2 / g, mode = pick(['ratio', 'times', 'rev']);
      if (mode === 'rev') return mkS({
        en: `Find the ratio of each interior angle to each exterior angle of a regular polygon with ${n} sides.`, bn: `${n} বাহুর সুষম বহুভুজের প্রতিটি অন্তঃস্থ ও বহিঃস্থ কোণের অনুপাত কত?`,
        ans: `${p} : ${q}`, wrong: [`${q} : ${p}`, `${n} : 2`, `${n - 1} : ${q}`, `${n - 3} : 1`],
        steps: [`বহিঃস্থ = 360/${n} = ${f(360 / n)}°, অন্তঃস্থ = ${f(180 - 360 / n)}°`, `অনুপাত = ${f(180 - 360 / n)} : ${f(360 / n)}`, `= (n − 2) : 2 = ${p} : ${q}`],
        trick: 'অন্তঃস্থ : বহিঃস্থ = (n − 2) : 2।',
        fig: ngon(n, { mark: 'both', lab: 'I', lab2: 'E', txt: [`n = ${n}`, 'I : E = ?'] }),
      });
      if (mode === 'times' && q === 1) return mk({
        en: `Each interior angle of a regular polygon is ${p} times its exterior angle. Find the number of sides.`, bn: `একটি সুষম বহুভুজের প্রতিটি অন্তঃস্থ কোণ বহিঃস্থ কোণের ${p} গুণ। বাহুর সংখ্যা কত?`,
        ans: n, wrong: [p + 1, 2 * p, n + 2],
        steps: ['I = k × E এবং I + E = 180° → E = 180/(k + 1)', `E = 180/${p + 1} = ${f(360 / n)}°`, `n = 360/E = 2(k + 1) = ${n}`],
        trick: 'শর্টকাট: n = 2(k + 1)।',
        fig: ngon(n, { mark: 'both', lab: 'I', lab2: 'E', txt: [`I = ${p} × E`, 'n = ?'] }),
      });
      return mk({
        en: `The ratio of each interior angle to each exterior angle of a regular polygon is ${p} : ${q}. Find the number of sides.`,
        bn: `একটি সুষম বহুভুজের প্রতিটি অন্তঃস্থ ও বহিঃস্থ কোণের অনুপাত ${p} : ${q}। বাহুর সংখ্যা কত?`,
        ans: n, wrong: [p + q, n + 2, 2 * p],
        steps: [`I + E = 180°, তাই E = 180 × ${q}/${p + q} = ${f(360 / n)}°`, 'n = 360/E', `= ${n}`],
        trick: 'n = 2(p + q)/q — বা সরাসরি (n − 2) : 2 থেকে মিলিয়ে নাও।',
        fig: ngon(n, { mark: 'both', lab: 'I', lab2: 'E', txt: [`I : E = ${p} : ${q}`, 'n = ?'] }),
      });
    },
  },
  {
    id: 'pdiag', lvl: 2, bn: 'কর্ণ ও বাহুর সম্পর্ক',
    gen() {
      const mode = pick(['times', 'exceed', 'rev', 'sum']);
      if (mode === 'times') {
        const k = ri(1, 12), n = 2 * k + 3;
        return mk({
          en: `The number of diagonals of a polygon is ${k === 1 ? 'equal to' : k + ' times'} the number of its sides. Find the number of sides.`,
          bn: `একটি বহুভুজের কর্ণের সংখ্যা বাহুর সংখ্যার ${k === 1 ? 'সমান' : k + ' গুণ'}। বাহুর সংখ্যা কত?`,
          ans: n, wrong: [2 * k, 2 * k + 1, 3 * k + 3],
          steps: [`n(n − 3)/2 = ${k}n`, `n − 3 = ${2 * k}`, `n = ${n}`],
          trick: 'n(n − 3)/2 = kn → n = 2k + 3।',
          fig: ngon(n, { txt: [`diagonals = ${k === 1 ? '' : k + ' × '}sides`, 'n = ?'] }),
        });
      }
      const n = ri(5, 30), D = (n * (n - 3)) / 2;
      if (mode === 'exceed') {
        if (D <= n) return this.gen();
        return mk({
          en: `The number of diagonals of a polygon exceeds the number of its sides by ${D - n}. Find the number of sides.`,
          bn: `একটি বহুভুজের কর্ণের সংখ্যা বাহুর সংখ্যার চেয়ে ${D - n} বেশি। বাহুর সংখ্যা কত?`,
          ans: n, wrong: [n + 1, n - 1, n + 3],
          steps: [`n(n − 3)/2 − n = ${D - n}`, `n² − 5n = ${2 * (D - n)} → n(n − 5) = ${2 * (D - n)}`, `${n} × ${n - 5} = ${2 * (D - n)} → n = ${n}`],
          trick: 'n(n − 5) = 2 × অন্তর — পাশাপাশি নয়, 5 অন্তরের দুই সংখ্যা খোঁজো।',
          fig: ngon(n, { txt: [`diagonals − sides = ${D - n}`, 'n = ?'] }),
        });
      }
      if (mode === 'sum') {
        const S = (n - 2) * 180;
        return mk({
          en: `The sum of the interior angles of a polygon is ${f(S)}°. How many diagonals does it have?`, bn: `একটি বহুভুজের অন্তঃস্থ কোণের যোগফল ${f(S)}°। কর্ণ কয়টি?`,
          ans: D, wrong: [(n * (n - 1)) / 2, D + n, ((n - 2) * (n - 5)) / 2 > 0 ? ((n - 2) * (n - 5)) / 2 : D + 2].filter(Number.isInteger),
          steps: [`n − 2 = ${f(S)}/180 = ${n - 2} → n = ${n}`, `কর্ণ = n(n − 3)/2 = ${n} × ${n - 3}/2`, `= ${D}`],
          trick: 'দুই সূত্র জোড়া: আগে যোগফল থেকে n, তারপর n(n − 3)/2।',
          fig: ngon(n, { txt: [`Σ interior = ${f(S)}°`, 'diagonals = ?'] }),
        });
      }
      return mk({
        en: `A polygon has ${D} diagonals. Find each interior angle if the polygon is regular.`, bn: `একটি সুষম বহুভুজের ${D}টি কর্ণ আছে। এর প্রতিটি অন্তঃস্থ কোণ কত?`,
        ans: 180 - 360 / n, unit: '°', wrong: [360 / n, 180 - 180 / n, 180 - 360 / (n + 1)],
        steps: [`n(n − 3) = ${2 * D} → n = ${n}`, `বহিঃস্থ = 360/${n} = ${f(360 / n)}°`, `অন্তঃস্থ = 180° − ${f(360 / n)}° = ${f(180 - 360 / n)}°`],
        trick: 'কর্ণ থেকে n, তারপর বহিঃস্থ কোণ দিয়ে শুরু।',
        fig: ngon(n, { mark: 'int', txt: [`diagonals = ${D}`] }),
      });
    },
  },
  {
    id: 'quadarea', lvl: 2, bn: 'কর্ণ ও লম্ব দিয়ে চতুর্ভুজের ক্ষেত্রফল',
    gen() {
      const d = ri(8, 60), h1 = ri(3, 30), h2 = ri(3, 30), A = (d * (h1 + h2)) / 2;
      if (!clean(A)) return this.gen();
      if (Math.random() < 0.35) return mk({
        en: `The area of a quadrilateral is ${f(A)} cm². One diagonal is ${d} cm and the perpendicular on it from one opposite vertex is ${h1} cm. Find the perpendicular from the other opposite vertex.`,
        bn: `একটি চতুর্ভুজের ক্ষেত্রফল ${f(A)} বর্গ সেমি, একটি কর্ণ ${d} সেমি এবং একটি বিপরীত শীর্ষ থেকে তার উপর লম্ব ${h1} সেমি। অন্য বিপরীত শীর্ষ থেকে লম্ব কত?`,
        ans: h2, unit: ' cm', wrong: [(A / d) - h1, h1 + h2 / 2, (2 * A) / d],
        steps: ['ক্ষেত্রফল = ½ × d × (h₁ + h₂)', `h₁ + h₂ = 2 × ${f(A)}/${d} = ${h1 + h2}`, `h₂ = ${h1 + h2} − ${h1} = ${h2} সেমি`],
        trick: 'ক্ষেত্রফলকে 2 দিয়ে গুণ করে কর্ণ দিয়ে ভাগ — লম্ব দুটোর যোগফল।',
        fig: qaF(d, h1, '?', `Area = ${f(A)} cm²`),
      });
      return mk({
        en: `In quadrilateral ABCD, diagonal AC = ${d} cm and the perpendiculars from B and D on AC are ${h1} cm and ${h2} cm. Find the area of ABCD.`,
        bn: `চতুর্ভুজ ABCD-তে কর্ণ AC = ${d} সেমি এবং B ও D থেকে AC-র উপর লম্ব যথাক্রমে ${h1} সেমি ও ${h2} সেমি। ABCD-এর ক্ষেত্রফল কত?`,
        ans: A, unit: ' cm²', wrong: [d * (h1 + h2), (d * h1 * h2) / (h1 + h2), A + d],
        steps: ['ABCD = △ABC + △ADC', `= ½ × ${d} × ${h1} + ½ × ${d} × ${h2}`, `= ½ × ${d} × ${h1 + h2} = ${f(A)} বর্গ সেমি`],
        trick: 'কর্ণ চতুর্ভুজকে দুই ত্রিভুজে ভাগ করে; ভূমি একই (কর্ণ)।',
        fig: qaF(d, h1, cm(h2), 'Area = ?'),
      });
    },
  },
  {
    id: 'rh60', lvl: 2, bn: '60° কোণের রম্বস',
    gen() {
      const a = ri(2, 30), mode = pick(['short', 'long', 'area']);
      if (mode === 'short') return mk({
        en: `Each side of a rhombus is ${a} cm and one of its angles is 60°. Find the shorter diagonal.`, bn: `একটি রম্বসের প্রতিটি বাহু ${a} সেমি এবং একটি কোণ 60°। ছোট কর্ণটি কত?`,
        ans: a, unit: ' cm', wrong: [2 * a, a / 2, a + 2],
        steps: ['ছোট কর্ণ 60° কোণের বিপরীতে থাকে', '60° কোণের দুই বাহু (দুটোই a) আর ছোট কর্ণ মিলে সমবাহু ত্রিভুজ', `ছোট কর্ণ = বাহু = ${a} সেমি`],
        trick: '60° রম্বস = দুটো সমবাহু ত্রিভুজ জোড়া।',
        fig: Qf(pgm(60, 1, 1), 'ABCD', { seg: [['B', 'D', { accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], ang: qal('ABCD', ['60°', '', '', '']), sl: [['A', 'B', cm(a)], ['B', 'D', '?', { away: 'A' }]] }),
      });
      if (mode === 'long') return mkS({
        en: `Each side of a rhombus is ${a} cm and one of its angles is 120°. Find the longer diagonal.`, bn: `একটি রম্বসের প্রতিটি বাহু ${a} সেমি এবং একটি কোণ 120°। বড় কর্ণটি কত?`,
        ans: sur(a, 3), wrong: [sur(a, 2), sur(2 * a, 1), sur(2 * a, 3), sur(a, 1)],
        steps: ['ছোট কর্ণ = a (সমবাহু ত্রিভুজ)', `বড় কর্ণ = 2 × সমবাহু ত্রিভুজের উচ্চতা = 2 × (√3/2) × ${a}`, `= ${sur(a, 3, ' সেমি')}`],
        trick: 'কর্ণ দুটি a ও a√3।',
        fig: Qf(pgm(120, 1, 1), 'ABCD', { seg: [['B', 'D', { accent: true }]], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], ang: qal('ABCD', ['120°', '', '', '']), sl: [['A', 'B', cm(a)], ['B', 'D', '?', { away: 'A' }]] }),
      });
      const ev = a % 2 === 0;
      return mkS({
        en: `Find the area of a rhombus of side ${a} cm with one angle 60°.`, bn: `${a} সেমি বাহু ও একটি কোণ 60° এমন রম্বসের ক্ষেত্রফল কত?`,
        ans: ev ? sur((a * a) / 2, 3, ' cm²') : `(${a * a}√3)/2 cm²`, wrong: ev ? [sur((a * a) / 4, 3, ' cm²'), sur(a * a, 3, ' cm²'), sur((a * a) / 2, 2, ' cm²'), `${(a * a) / 2} cm²`] : [`(${a * a}√3)/4 cm²`, sur(a * a, 3, ' cm²'), `(${a * a}√2)/2 cm²`, `${a * a} cm²`],
        steps: ['ক্ষেত্রফল = a² sin 60° = (√3/2)a²', `= (√3/2) × ${a * a}`, `= ${ev ? sur((a * a) / 2, 3, ' বর্গ সেমি') : `(${a * a}√3)/2 বর্গ সেমি`}`],
        trick: '= দুটো সমবাহু ত্রিভুজ = 2 × (√3/4)a²।',
        fig: Qf(pgm(60, 1, 1), 'ABCD', { poly: [{ p: ['A', 'B', 'C', 'D'], fill: true }], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], ang: qal('ABCD', ['60°', '', '', '']), sl: [['A', 'B', cm(a)]], txt: [note('Area = ?')] }),
      });
    },
  },
  {
    id: 'parea', lvl: 2, bn: 'সামান্তরিকের ক্ষেত্রফল ও উচ্চতা',
    gen() {
      const mode = pick(['ang', 'ang', 'alt']);
      if (mode === 'alt') {
        let a, b, h;
        do { a = ri(6, 40); b = ri(5, a - 1); h = ri(3, b); } while (!clean((a * h) / b) || a === b);
        return mk({
          en: `The adjacent sides of a parallelogram are ${a} cm and ${b} cm. If the distance between the longer sides is ${h} cm, find the distance between the shorter sides.`,
          bn: `একটি সামান্তরিকের সন্নিহিত বাহু ${a} সেমি ও ${b} সেমি। বড় বাহু দুটির মধ্যে দূরত্ব ${h} সেমি হলে ছোট বাহু দুটির মধ্যে দূরত্ব কত?`,
          ans: (a * h) / b, unit: ' cm', wrong: [(b * h) / a, h, (a * b) / h],
          steps: [`ক্ষেত্রফল = ${a} × ${h} = ${a * h} বর্গ সেমি`, `একই ক্ষেত্রফল = ${b} × উচ্চতা₂`, `উচ্চতা₂ = ${a * h}/${b} = ${f((a * h) / b)} সেমি`],
          trick: 'ভূমি × উচ্চতা যেকোনো জোড়ায় একই — ছোট বাহুর উচ্চতা বড়।',
          fig: (() => { const th = Math.max(50, Math.asin(Math.min(1, h / b)) / D2R), T = pgm(th, a, b), E = [T.D[0], 0], F = foot(T.B, T.A, T.D); return Qf({ ...T, E, F }, 'ABCD', { seg: [['D', 'E', { dash: true }], ['B', 'F', { dash: true, accent: true }]], rt: [['E', 'B', 'D'], ['F', 'B', 'D']], sl: [['A', 'B', cm(a)], ['A', 'D', cm(b), { away: 'C' }], ['D', 'E', cm(h), { away: 'C' }], ['B', 'F', '?', { away: 'A' }]], hide: ['E', 'F'] }); })(),
        });
      }
      let a, b;
      do { a = ri(3, 25); b = ri(3, 25); } while (a === b);
      const th = pick([30, 45, 60, 90, 120, 135, 150]);
      const s = th === 30 || th === 150 ? [a * b / 2, 1] : th === 90 ? [a * b, 1] : th === 45 || th === 135 ? [a * b / 2, 2] : [a * b / 2, 3];
      const show = (c, q) => (q === 1 ? `${f(c)} cm²` : `${c === 1 ? '' : f(c)}√${q} cm²`);
      const ans = show(...s);
      return mkS({
        en: `Two adjacent sides of a parallelogram are ${a} cm and ${b} cm and the angle between them is ${th}°. Find its area.`,
        bn: `একটি সামান্তরিকের দুই সন্নিহিত বাহু ${a} সেমি ও ${b} সেমি এবং তাদের মধ্যবর্তী কোণ ${th}°। ক্ষেত্রফল কত?`,
        ans, wrong: [show(a * b, 1), show(a * b / 2, 1), show(a * b / 2, 3), show(a * b / 2, 2), show(a * b, 3), show(a * b / 4, 1)],
        steps: ['ক্ষেত্রফল = ab sin θ', `sin ${th}° = ${{ 30: '1/2', 150: '1/2', 90: '1', 45: '1/√2', 135: '1/√2', 60: '√3/2', 120: '√3/2' }[th]}`, `= ${a} × ${b} × sin ${th}° = ${ans.replace('cm²', 'বর্গ সেমি')}`],
        trick: 'ত্রিভুজে ½ab sin θ, সামান্তরিকে ab sin θ (দুই ত্রিভুজ)।',
        fig: Qf(pgm(th, 1.3, Math.max(0.55, (0.9 * Math.min(a, b)) / Math.max(a, b))), 'ABCD', { sl: [['A', 'B', cm(Math.max(a, b))], ['A', 'D', cm(Math.min(a, b))]], ang: qal('ABCD', [dg(th), '', '', '']), txt: [note('Area = ?')] }),
      });
    },
  },
  {
    id: 'sqmid', lvl: 2, bn: 'মধ্যবিন্দু যোগ করে তৈরি চতুর্ভুজ',
    gen() {
      const mode = pick(['area', 'rect', 'per']);
      if (mode === 'area') {
        const A = 2 * ri(10, 300), shape = pick([['quadrilateral', 'চতুর্ভুজ'], ['parallelogram', 'সামান্তরিক'], ['rhombus', 'রম্বস'], ['square', 'বর্গ']]);
        return mk({
          en: `The mid-points of the sides of a ${shape[0]} of area ${A} cm² are joined in order. Find the area of the figure so formed.`,
          bn: `${A} বর্গ সেমি ক্ষেত্রফলের একটি ${shape[1]}-এর বাহুগুলোর মধ্যবিন্দু ক্রমানুসারে যোগ করা হলো। নতুন চিত্রের ক্ষেত্রফল কত?`,
          ans: A / 2, unit: ' cm²', wrong: [A / 4, A, (3 * A) / 4],
          steps: ['যেকোনো চতুর্ভুজের মধ্যবিন্দু যোগ করলে সামান্তরিক হয় (Varignon)', 'প্রতিটি কোণে কাটা ত্রিভুজ = সংশ্লিষ্ট অর্ধেকের 1/4, মোট বাদ = অর্ধেক', `নতুন ক্ষেত্রফল = ${A}/2 = ${A / 2} বর্গ সেমি`],
          trick: 'চতুর্ভুজে মধ্যবিন্দু-চিত্র = ½, ত্রিভুজে = ¼।',
          fig: midF({ A: [0, 0], B: [1.5, -0.1], C: [1.25, 1], D: [0.2, 0.85] }, [note(`ABCD = ${A} cm²`), note2('PQRS = ?')]),
        });
      }
      const [l, b, d] = trip(60);
      if (mode === 'rect') return mk({
        en: `The mid-points of the sides of a rectangle ${l} cm × ${b} cm are joined in order. Find the perimeter of the figure formed.`,
        bn: `${l} সেমি × ${b} সেমি আয়তক্ষেত্রের বাহুগুলোর মধ্যবিন্দু ক্রমানুসারে যোগ করা হলো। নতুন চিত্রের পরিসীমা কত?`,
        ans: 2 * d, unit: ' cm', wrong: [d, l + b, 4 * d],
        steps: ['আয়তের মধ্যবিন্দু-চিত্র রম্বস; প্রতিটি বাহু = কর্ণ/2', `কর্ণ = √(${l * l} + ${b * b}) = ${d}, বাহু = ${f(d / 2)}`, `পরিসীমা = 4 × ${f(d / 2)} = ${2 * d} সেমি`],
        trick: 'মধ্যবিন্দু-চিত্রের পরিসীমা = দুই কর্ণের যোগফল।',
        fig: midF(rect(l, b), [note('perimeter of PQRS = ?')], [['A', 'B', cm(l)], ['B', 'C', cm(b)]]),
      });
      const d1 = ri(6, 40), d2 = ri(6, 40);
      return mk({
        en: `The diagonals of a quadrilateral are ${d1} cm and ${d2} cm. Find the perimeter of the quadrilateral formed by joining the mid-points of its sides.`,
        bn: `একটি চতুর্ভুজের কর্ণ দুটি ${d1} সেমি ও ${d2} সেমি। বাহুগুলোর মধ্যবিন্দু যোগ করে তৈরি চতুর্ভুজের পরিসীমা কত?`,
        ans: d1 + d2, unit: ' cm', wrong: [(d1 + d2) / 2, 2 * (d1 + d2), (d1 * d2) / 2],
        steps: ['মধ্যবিন্দু উপপাদ্য: প্রতিটি বাহু = সংশ্লিষ্ট কর্ণের অর্ধেক', `দুই বাহু ${f(d1 / 2)} ও দুই বাহু ${f(d2 / 2)}`, `পরিসীমা = ${d1} + ${d2} = ${d1 + d2} সেমি`],
        trick: 'পরিসীমা = d₁ + d₂, ক্ষেত্রফল = মূলের অর্ধেক।',
        fig: midF({ A: [0, 0], B: [1.5, -0.1], C: [1.25, 1], D: [0.2, 0.85] }, [note(`AC = ${d1} cm, BD = ${d2} cm`), note2('perimeter of PQRS = ?')], [], true),
      });
    },
  },
  {
    id: 'hexa', lvl: 3, bn: 'সুষম ষড়ভুজ',
    gen() {
      const a = 2 * ri(1, 25), mode = pick(['area', 'long', 'short', 'rev']);
      const A = (3 * a * a) / 2;
      if (mode === 'area') return mkS({
        en: `Find the area of a regular hexagon of side ${a} cm.`, bn: `${a} সেমি বাহুর সুষম ষড়ভুজের ক্ষেত্রফল কত?`,
        ans: sur(A, 3, ' cm²'), wrong: [sur(A / 2, 3, ' cm²'), sur(6 * a * a, 3, ' cm²'), sur(A, 2, ' cm²'), sur((a * a) / 4, 3, ' cm²')],
        steps: ['ষড়ভুজ = 6টি সমবাহু ত্রিভুজ', `ক্ষেত্রফল = 6 × (√3/4) × ${a}² = (3√3/2) × ${a * a}`, `= ${sur(A, 3, ' বর্গ সেমি')}`],
        trick: 'ষড়ভুজ = 6 × সমবাহু ত্রিভুজ।',
        fig: hexF({ six: true, sl: [[0, 1, cm(a)]], txt: [note('Area = ?')] }),
      });
      if (mode === 'long') return mk({
        en: `Find the length of the longest diagonal of a regular hexagon whose perimeter is ${6 * a} cm.`, bn: `${6 * a} সেমি পরিসীমার সুষম ষড়ভুজের সবচেয়ে বড় কর্ণ কত?`,
        ans: 2 * a, unit: ' cm', wrong: [a, 3 * a, 6 * a],
        steps: [`বাহু = ${6 * a}/6 = ${a}`, 'বড় কর্ণ কেন্দ্র দিয়ে যায় = 2 × বাহু', `= ${2 * a} সেমি`],
        trick: 'ষড়ভুজের পরিব্যাসার্ধ = বাহু, তাই বড় কর্ণ = 2a।',
        fig: hexF({ long: '?', txt: [note(`perimeter = ${6 * a} cm`)] }),
      });
      if (mode === 'short') return mkS({
        en: `Find the length of a shorter diagonal of a regular hexagon of side ${a} cm.`, bn: `${a} সেমি বাহুর সুষম ষড়ভুজের ছোট কর্ণ কত?`,
        ans: sur(a, 3), wrong: [sur(2 * a, 1), sur(a, 2), sur(2 * a, 3), sur(a / 2, 3)],
        steps: ['ছোট কর্ণ দুই পাশের বাহুর সঙ্গে 120° কোণের ত্রিভুজ বানায়', `কর্ণ² = a² + a² − 2a²cos120° = 3a²`, `কর্ণ = ${a}√3 = ${sur(a, 3, ' সেমি')}`],
        trick: 'ষড়ভুজে তিন রকম দৈর্ঘ্য: বাহু a, ছোট কর্ণ a√3, বড় কর্ণ 2a।',
        fig: hexF({ short: '?', sl: [[0, 1, cm(a)]] }),
      });
      return mk({
        en: `The area of a regular hexagon is ${f(A)}√3 cm². Find its perimeter.`, bn: `একটি সুষম ষড়ভুজের ক্ষেত্রফল ${f(A)}√3 বর্গ সেমি। পরিসীমা কত?`,
        ans: 6 * a, unit: ' cm', wrong: [a, 3 * a, 4 * a],
        steps: [`(3√3/2)a² = ${f(A)}√3`, `a² = ${f(A)} × 2/3 = ${a * a} → a = ${a}`, `পরিসীমা = 6 × ${a} = ${6 * a} সেমি`],
        trick: '√3 দুপাশে কেটে যায়।',
        fig: hexF({ six: true, txt: [note(`Area = ${f(A)}√3 cm²`), note2('perimeter = ?')] }),
      });
    },
  },
  {
    id: 'octa', lvl: 3, bn: 'সুষম অষ্টভুজ',
    gen() {
      const mode = pick(['area', 'cut', 'ang']);
      if (mode === 'ang') {
        const ask = pick([['each interior angle', 'প্রতিটি অন্তঃস্থ কোণ', 135], ['each exterior angle', 'প্রতিটি বহিঃস্থ কোণ', 45], ['the sum of interior angles', 'অন্তঃস্থ কোণের যোগফল', 1080], ['the number of diagonals', 'কর্ণের সংখ্যা', 20]]);
        const nm = pick([['regular octagon', 'সুষম অষ্টভুজ'], ['regular 8-sided STOP sign', '8 বাহুর সুষম STOP সাইন']]);
        return mk({
          en: `For a ${nm[0]}, find ${ask[0]}.`, bn: `একটি ${nm[1]}-এর ${ask[1]} কত?`,
          ans: ask[2], unit: ask[2] === 20 ? '' : '°', wrong: [135, 45, 1080, 20, 1440, 40].filter((v) => v !== ask[2]),
          steps: ['n = 8', 'বহিঃস্থ = 360/8 = 45°, অন্তঃস্থ = 135°', 'যোগফল = 6 × 180° = 1080°, কর্ণ = 8 × 5/2 = 20', `উত্তর = ${ask[2]}`],
          trick: 'অষ্টভুজ: 135°, 45°, 1080°, 20টি কর্ণ — চারটেই মুখস্থ রাখো।',
          fig: ngon(8, { full: true, mark: ask[2] === 135 ? 'int' : ask[2] === 45 ? 'ext' : 'none', diag: ask[2] === 20 ? 2 : 0, txt: [ask[2] === 1080 ? 'Σ interior = ?' : ask[2] === 20 ? 'diagonals = ?' : 'n = 8'] }),
        });
      }
      const s = ri(2, 30);
      if (mode === 'cut') return mkS({
        en: `Equal right isosceles triangles are cut off from the four corners of a square of side ${s} cm to form a regular octagon. Find the side of the octagon.`,
        bn: `${s} সেমি বাহুর বর্গের চার কোণ থেকে সমান সমদ্বিবাহু সমকোণী ত্রিভুজ কেটে একটি সুষম অষ্টভুজ বানানো হলো। অষ্টভুজের বাহু কত?`,
        ans: `${s}(√2 − 1) cm`, wrong: [`${s}(√2 + 1) cm`, `${s}/√2 cm`, `${s}(2 − √2) cm`, `${s}/3 cm`],
        steps: ['কাটা ত্রিভুজের সমান বাহু x হলে অষ্টভুজের বাহু = x√2', `বর্গের বাহু: x + x√2 + x = ${s} → x = ${s}/(2 + √2)`, `অষ্টভুজের বাহু = x√2 = ${s}√2/(2 + √2) = ${s}/(√2 + 1) = ${s}(√2 − 1) সেমি`],
        trick: 'a = s(√2 − 1) ≈ 0.414s।',
        fig: octCutF(s),
      });
      return mkS({
        en: `Find the area of a regular octagon of side ${s} cm.`, bn: `${s} সেমি বাহুর সুষম অষ্টভুজের ক্ষেত্রফল কত?`,
        ans: `${2 * s * s}(1 + √2) cm²`, wrong: [`${s * s}(1 + √2) cm²`, `${2 * s * s}(√2 − 1) cm²`, `${4 * s * s}(1 + √2) cm²`, `${2 * s * s}√2 cm²`],
        steps: ['অষ্টভুজ = বড় বর্গ − চার কোণের ত্রিভুজ; বড় বর্গের বাহু = a(1 + √2)', 'ক্ষেত্রফল = a²(1 + √2)² − 4 × ½(a/√2)² = a²(3 + 2√2) − a² = 2a²(1 + √2)', `= 2 × ${s * s}(1 + √2) = ${2 * s * s}(1 + √2) বর্গ সেমি`],
        trick: 'সূত্র: 2(1 + √2)a² ≈ 4.83a²।',
        fig: ngon(8, { full: true, txt: [`side = ${s} cm`, 'Area = ?'] }),
      });
    },
  },
  {
    id: 'bisq', lvl: 3, bn: 'চতুর্ভুজে কোণের সমদ্বিখণ্ডকের মাঝের কোণ',
    gen() {
      const mode = pick(['quad', 'quad', 'para', 'trap']);
      if (mode === 'quad') {
        let C, D;
        do { C = ri(50, 150); D = ri(50, 150); } while ((C + D) % 2 || C + D > 240 || C + D <= 120);
        return mk({
          en: `In quadrilateral ABCD, ∠C = ${C}° and ∠D = ${D}°. The bisectors of ∠A and ∠B meet at O. Find ∠AOB.`,
          bn: `চতুর্ভুজ ABCD-তে ∠C = ${C}° ও ∠D = ${D}°। ∠A ও ∠B-র সমদ্বিখণ্ডক O বিন্দুতে মিলিত হয়। ∠AOB কত?`,
          ans: (C + D) / 2, unit: '°', wrong: [180 - (C + D) / 2, C + D - 90, 360 - C - D],
          steps: [`∠A + ∠B = 360° − ${C}° − ${D}° = ${360 - C - D}°`, `△AOB-তে ∠AOB = 180° − (∠A + ∠B)/2 = 180° − ${(360 - C - D) / 2}°`, `= ${(C + D) / 2}°`],
          trick: 'শর্টকাট: ∠AOB = (∠C + ∠D)/2।',
          fig: (() => { const AB = (360 - C - D) / 2, Q = quadAng(AB, AB, C), O = meet(Q.A, polar(Q.A, 1, AB / 2), Q.B, polar(Q.B, 1, 180 - AB / 2)); return Qf({ ...Q, O }, 'ABCD', { seg: [['A', 'O', { accent: true }], ['B', 'O', { accent: true }]], ang: [...qal('ABCD', ['', '', dg(C), dg(D)]), ['O', 'A', 'B', '?', { r: 18 }]], off: { O: [0, -14] } }); })(),
        });
      }
      const nm = mode === 'para' ? ['parallelogram ABCD', 'সামান্তরিক ABCD', '∠A and ∠B', '∠A ও ∠B', 'AD ∥ BC বলে ∠A + ∠B = 180°'] : ['trapezium ABCD with AB ∥ DC', 'ট্রাপিজিয়াম ABCD (AB ∥ DC)', '∠A and ∠D', '∠A ও ∠D', 'AB ∥ DC বলে ∠A + ∠D = 180°'];
      const x = ri(50, 130);
      return mk({
        en: `In ${nm[0]}, ∠A = ${x}°. The bisectors of ${nm[2]} meet at P. Find the angle at P between the bisectors.`,
        bn: `${nm[1]}-এ ∠A = ${x}°। ${nm[3]}-র সমদ্বিখণ্ডক P বিন্দুতে মিলিত হয়। P-তে সমদ্বিখণ্ডক দুটির মধ্যবর্তী কোণ কত?`,
        ans: 90, unit: '°', wrong: [x / 2 + 45, 180 - x, x],
        steps: [nm[4], 'অর্ধেক নিলে দুই অর্ধ-কোণের যোগফল 90°', 'P-তে কোণ = 180° − 90° = 90°'],
        trick: 'সমান্তরাল রেখার একই পাশের দুই কোণের সমদ্বিখণ্ডক সবসময় লম্বভাবে মেলে — দেওয়া কোণের মান লাগেই না।',
        fig: (() => { const pa = mode === 'para', Q = pa ? pgm(x) : trapP(1.6, 0.8, 0.8, 0.8 / Math.tan(x * D2R) - 0.4), [p1, p2] = pa ? ['A', 'B'] : ['A', 'D']; const P = pa ? meet(Q.A, bisAt(Q.A, Q.B, Q.D), Q.B, bisAt(Q.B, Q.A, Q.C)) : meet(Q.A, bisAt(Q.A, Q.B, Q.D), Q.D, bisAt(Q.D, Q.A, Q.C)); return Qf({ ...Q, P }, 'ABCD', { seg: [[p1, 'P', { accent: true }], [p2, 'P', { accent: true }]], ang: [...qal('ABCD', [dg(x), '', '', '']), ['P', p1, p2, '?', { r: 16 }]], off: { P: [0, -14] } }); })(),
      });
    },
  },
  {
    id: 'pdiag2', lvl: 3, bn: 'সামান্তরিকের কর্ণ: d₁² + d₂² = 2(a² + b²)',
    gen() {
      const [a, b, d1, d2] = pick(PGM), mode = pick(['d2', 'd2', 'side']);
      if (mode === 'side') return mk({
        en: `The diagonals of a parallelogram are ${d1} cm and ${d2} cm and one side is ${a} cm. Find the other side.`,
        bn: `একটি সামান্তরিকের কর্ণ ${d1} সেমি ও ${d2} সেমি এবং একটি বাহু ${a} সেমি। অন্য বাহু কত?`,
        ans: b, unit: ' cm', wrong: [b + 1, (d1 + d2) / 2 - a > 0 ? (d1 + d2) / 2 - a : b + 2, Math.round(Math.sqrt((d1 * d1 + d2 * d2) / 4) * 100) / 100],
        steps: ['d₁² + d₂² = 2(a² + b²)', `${d1 * d1} + ${d2 * d2} = 2(${a * a} + b²)`, `b² = ${(d1 * d1 + d2 * d2) / 2} − ${a * a} = ${b * b}`, `b = ${b} সেমি`],
        trick: 'কর্ণের বর্গের যোগফল = বাহুর বর্গের যোগফলের দ্বিগুণ (Parallelogram law)।',
        fig: pd2F(a, b, d1, [['A', 'B', cm(a)], ['A', 'D', '?']], [note(`AC = ${d2} cm, BD = ${d1} cm`)]),
      });
      return mk({
        en: `The adjacent sides of a parallelogram are ${a} cm and ${b} cm and one of its diagonals is ${d1} cm. Find the other diagonal.`,
        bn: `একটি সামান্তরিকের সন্নিহিত বাহু ${a} সেমি ও ${b} সেমি এবং একটি কর্ণ ${d1} সেমি। অন্য কর্ণটি কত?`,
        ans: d2, unit: ' cm', wrong: [a + b, d2 + 1, Math.round(Math.sqrt(a * a + b * b) * 100) / 100],
        steps: ['d₁² + d₂² = 2(a² + b²)', `d₂² = 2(${a * a} + ${b * b}) − ${d1 * d1} = ${2 * (a * a + b * b)} − ${d1 * d1}`, `= ${d2 * d2} → d₂ = ${d2} সেমি`],
        trick: 'আসলে এটা দুই মধ্যমার Apollonius উপপাদ্য — কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে।',
        fig: pd2F(a, b, d1, [['A', 'B', cm(a)], ['A', 'D', cm(b)]], [note(`BD = ${d1} cm, AC = ?`)]),
      });
    },
  },
  {
    id: 'twopoly', lvl: 3, bn: 'দুই সুষম বহুভুজের তুলনা',
    gen() {
      if (Math.random() < 0.5) {
        let p, q, k, D;
        do { q = ri(1, 5); p = ri(q + 1, 6); k = ri(1, 12); D = 360 / (q * k) - 360 / (p * k); } while (gcd(p, q) !== 1 || q * k < 3 || !clean(D) || D <= 0);
        const big = Math.random() < 0.5;
        return mk({
          en: `The numbers of sides of two regular polygons are in the ratio ${p} : ${q} and their interior angles differ by ${f(D)}°. Find the number of sides of the ${big ? 'polygon with more sides' : 'polygon with fewer sides'}.`,
          bn: `দুটি সুষম বহুভুজের বাহুর সংখ্যার অনুপাত ${p} : ${q} এবং তাদের অন্তঃস্থ কোণের পার্থক্য ${f(D)}°। ${big ? 'বেশি বাহুর' : 'কম বাহুর'} বহুভুজের বাহুর সংখ্যা কত?`,
          ans: big ? p * k : q * k, wrong: [big ? q * k : p * k, (big ? p : q) * (k + 1), (big ? p : q) * Math.max(1, k - 1) + 1],
          steps: [`বাহু ${p}k ও ${q}k ধরি; অন্তঃস্থ কোণের পার্থক্য = বহিঃস্থ কোণের পার্থক্য`, `360/(${q}k) − 360/(${p}k) = ${f(D)}`, `${f((360 * (p - q)) / (p * q))}/k = ${f(D)} → k = ${k}`, `বাহু = ${p * k} ও ${q * k}; উত্তর ${big ? p * k : q * k}`],
          trick: 'অন্তঃস্থের পার্থক্য আর বহিঃস্থের পার্থক্য একই (180 − E)।',
          fig: ngon(p * k, { mark: 'int', lab: 'I₁', txt: [`n₁ : n₂ = ${p} : ${q}, I₁ − I₂ = ${f(D)}°`, big ? 'n₁ = ?' : 'n₂ = ?'] }),
        });
      }
      let n, d, e;
      do { n = ri(3, 24); d = ri(1, 12); e = 360 / n - 360 / (n + d); } while (!clean(e) || e <= 0);
      return mk({
        en: `Two regular polygons differ in their number of sides by ${d}, and each exterior angle of one exceeds that of the other by ${f(e)}°. Find the number of sides of the smaller polygon.`,
        bn: `দুটি সুষম বহুভুজের বাহুর সংখ্যার পার্থক্য ${d} এবং একটির বহিঃস্থ কোণ অন্যটির চেয়ে ${f(e)}° বেশি। কম বাহুর বহুভুজের বাহু কয়টি?`,
        ans: n, wrong: [n + d, n + 1, Math.max(3, n - 1) === n ? n + 2 : Math.max(3, n - 1)],
        steps: [`360/n − 360/(n + ${d}) = ${f(e)}`, `360 × ${d} = ${f(e)} × n(n + ${d}) → n(n + ${d}) = ${f((360 * d) / e)}`, `${n} × ${n + d} = ${n * (n + d)} → n = ${n}`],
        trick: 'n(n + d) = 360d/e — অপশন বসিয়ে মিলিয়ে নেওয়াই সবচেয়ে দ্রুত।',
        fig: ngon(n, { mark: 'ext', lab: 'E₁', txt: [`n₂ − n₁ = ${d}, E₁ − E₂ = ${f(e)}°`, 'n₁ = ?'] }),
      });
    },
  },
  {
    id: 'polysum', lvl: 1, bn: 'বহুভুজের কোণের যোগফল ও হারানো কোণ',
    gen() {
      const mode = pick(['n2s', 's2n', 'k', 'miss', 'tri', 'cmp']);
      if (mode === 'n2s' || mode === 's2n') {
        const n = ri(5, 24), S = (n - 2) * 180;
        if (mode === 's2n') return mk({
          en: `The sum of the interior angles of a polygon is ${f(S)}°. How many sides does it have?`,
          bn: `একটি বহুভুজের অন্তঃস্থ কোণগুলোর যোগফল ${f(S)}°। বাহু কয়টি?`,
          ans: n, wrong: [n - 2, n + 2, S / 180],
          steps: ['(n − 2) × 180° = যোগফল', `n − 2 = ${f(S)}/180 = ${n - 2}`, `n = ${n}`],
          trick: '180 দিয়ে ভাগ করে 2 যোগ করো।',
          fig: ngon(n, { txt: [`Σ interior = ${f(S)}°`, 'n = ?'] }),
        });
        return mk({
          en: `Find the sum of the interior angles of ${[8, 11, 18].includes(n) ? 'an' : 'a'} ${n}-sided polygon.`,
          bn: `${n} বাহুর বহুভুজের অন্তঃস্থ কোণগুলোর যোগফল কত?`,
          ans: S, unit: '°', wrong: [n * 180, (n - 1) * 180, (n - 3) * 180],
          steps: ['একটা শীর্ষ থেকে কর্ণ টানলে (n − 2)টি ত্রিভুজ', `যোগফল = (${n} − 2) × 180°`, `= ${f(S)}°`],
          trick: 'রেডিয়ানে চাইলে (n − 2)π।',
          fig: ngon(n, { full: true, diag: n - 3, txt: [`n = ${n}`, 'Σ interior = ?'] }),
        });
      }
      if (mode === 'k') {
        const k = ri(2, 12), n = 2 * k + 2, askD = Math.random() < 0.5;
        return mk({
          en: `The sum of the interior angles of a polygon is ${k} times the sum of its exterior angles. Find ${askD ? 'the number of its diagonals' : 'the number of its sides'}.`,
          bn: `একটি বহুভুজের অন্তঃস্থ কোণের যোগফল বহিঃস্থ কোণের যোগফলের ${k} গুণ। ${askD ? 'কর্ণের সংখ্যা' : 'বাহুর সংখ্যা'} কত?`,
          ans: askD ? (n * (n - 3)) / 2 : n, wrong: askD ? [n * (n - 1) / 2, n, (n * (n - 3))] : [2 * k, 2 * k + 3, k + 2],
          steps: [`(n − 2) × 180 = ${k} × 360`, `n − 2 = ${2 * k} → n = ${n}`, ...(askD ? [`কর্ণ = n(n − 3)/2 = ${n} × ${n - 3}/2 = ${(n * (n - 3)) / 2}`] : [`বাহু = ${n}`])],
          trick: 'বহিঃস্থ যোগফল সবসময় 360°, তাই n = 2k + 2।',
          fig: ngon(n, { mark: 'both', lab: 'I', lab2: 'E', txt: [`ΣI = ${k} × ΣE`, askD ? 'diagonals = ?' : 'n = ?'] }),
        });
      }
      if (mode === 'miss') {
        const n = ri(5, 12), S = (n - 2) * 180, I = ri(70, 170), askE = Math.random() < 0.6;
        return mk({
          en: `The sum of ${n - 1} interior angles of ${[8, 11, 18].includes(n) ? 'an' : 'a'} ${n}-sided polygon is ${S - I}°. Find the ${askE ? 'exterior' : 'interior'} angle at the remaining vertex.`,
          bn: `একটি ${n} বাহুর বহুভুজের ${n - 1}টি অন্তঃস্থ কোণের যোগফল ${S - I}°। বাকি শীর্ষের ${askE ? 'বহিঃস্থ' : 'অন্তঃস্থ'} কোণ কত?`,
          ans: askE ? 180 - I : I, unit: '°', wrong: [askE ? I : 180 - I, Math.abs(360 - I) || 200, I === 90 ? 100 : 180 - (180 - I) / 2],
          steps: [`মোট অন্তঃস্থ = (${n} − 2) × 180° = ${S}°`, `বাকি অন্তঃস্থ কোণ = ${S}° − ${S - I}° = ${I}°`, ...(askE ? [`বহিঃস্থ = 180° − ${I}° = ${180 - I}°`] : [`উত্তর = ${I}°`])],
          trick: 'পুরো যোগফল থেকে দেওয়া যোগফল বাদ — তারপর 180 থেকে বিয়োগ।',
          fig: ngon(n, { full: true, mark: askE ? 'ext' : 'int', txt: [`n = ${n}, other angles sum ${S - I}°`] }),
        });
      }
      if (mode === 'tri') {
        const n = ri(5, 20), nm = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 10: 'decagon', 12: 'dodecagon' }[n] || `${n}-sided polygon`, askT = Math.random() < 0.5;
        return mk({
          en: `How many ${askT ? 'triangles are formed by drawing all diagonals from one vertex' : 'diagonals can be drawn from one vertex'} of ${/^(8|11|18)/.test(nm) ? 'an' : 'a'} ${nm}?`,
          bn: `একটি ${n} বাহুর বহুভুজের একটি শীর্ষ থেকে ${askT ? 'সব কর্ণ টানলে কয়টি ত্রিভুজ তৈরি হয়' : 'কয়টি কর্ণ টানা যায়'}?`,
          ans: askT ? n - 2 : n - 3, wrong: [askT ? n - 3 : n - 2, n - 1, (n * (n - 3)) / 2],
          steps: ['একটি শীর্ষ নিজে ও পাশের দুই শীর্ষে কর্ণ যায় না', `কর্ণ = n − 3 = ${n - 3}`, askT ? `ত্রিভুজ = কর্ণ + 1 = n − 2 = ${n - 2}` : `উত্তর = ${n - 3}`],
          trick: 'এক শীর্ষ থেকে কর্ণ n − 3, ত্রিভুজ n − 2।',
          fig: ngon(n, { full: true, diag: askT ? 2 : 0, txt: [`n = ${n}`, askT ? 'triangles = ?' : 'diagonals from one vertex = ?'] }),
        });
      }
      const NS = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
      let n1, n2;
      do { n1 = pick(NS); n2 = pick(NS); } while (n1 >= n2);
      const I1 = 180 - 360 / n1, I2 = 180 - 360 / n2, g = gcd(I1, I2), ans = `${I1 / g} : ${I2 / g}`;
      const g2 = gcd(n2, n1), g3 = gcd(n1 - 2, n2 - 2);
      return mkS({
        en: `Find the ratio of each interior angle of a regular polygon of ${n1} sides to that of a regular polygon of ${n2} sides.`,
        bn: `${n1} বাহু ও ${n2} বাহুর দুটি সুষম বহুভুজের প্রতিটি অন্তঃস্থ কোণের অনুপাত কত?`,
        ans, wrong: [`${I2 / g} : ${I1 / g}`, `${n2 / g2} : ${n1 / g2}`, `${(n1 - 2) / g3} : ${(n2 - 2) / g3}`, `${n1 / g2} : ${n2 / g2}`, `${I1 / g + 1} : ${I2 / g + 1}`, `${I1 / g} : ${I2 / g + I1 / g}`].filter((x) => x !== ans),
        steps: [`${n1} বাহু: I = 180° − 360°/${n1} = ${I1}°`, `${n2} বাহু: I = 180° − 360°/${n2} = ${I2}°`, `অনুপাত = ${I1} : ${I2} = ${ans}`],
        trick: 'আগে বহিঃস্থ কোণ (360/n), তারপর 180 থেকে বাদ।',
        fig: twoNgonF(n1, n2, 1, 1, [`n = ${n1} and n = ${n2}`, 'I₁ : I₂ = ?']),
      });
    },
  },
  {
    id: 'polyarea', lvl: 3, bn: 'সুষম বহুভুজের ক্ষেত্রফল: অনুপাত, % ও বৃত্তে ষড়ভুজ',
    gen() {
      const mode = pick(['simil', 'pct', 'hexcirc', 'nut', 'eq']);
      if (mode === 'simil') {
        let p, q;
        do { p = ri(1, 8); q = ri(2, 9); } while (p >= q || gcd(p, q) !== 1);
        const m = ri(1, 12), A = p * p * m, nm = pick([['hexagons', 'ষড়ভুজ'], ['pentagons', 'পঞ্চভুজ'], ['octagons', 'অষ্টভুজ'], ['equilateral triangles', 'সমবাহু ত্রিভুজ']]);
        return mk({
          en: `Two regular ${nm[0]} have perimeters in the ratio ${p} : ${q}. If the area of the smaller one is ${A} cm², find the area of the larger one.`,
          bn: `দুটি সুষম ${nm[1]}-এর পরিসীমার অনুপাত ${p} : ${q}। ছোটটির ক্ষেত্রফল ${A} বর্গ সেমি হলে বড়টির ক্ষেত্রফল কত?`,
          ans: q * q * m, unit: ' cm²', wrong: [(A * q) / p, q * q * q * m, A + (q - p) * m],
          steps: ['একই ধরনের সুষম বহুভুজ সদৃশ: ক্ষেত্রফল ∝ (বাহু)² ∝ (পরিসীমা)²', `ক্ষেত্রফলের অনুপাত = ${p * p} : ${q * q}`, `বড়টি = ${A} × ${q * q}/${p * p}`, `= ${q * q * m} বর্গ সেমি`],
          trick: 'পরিসীমা/বাহুর অনুপাত বর্গ করলে ক্ষেত্রফলের অনুপাত।',
          fig: twoNgonF(...Array(2).fill({ hexagons: 6, pentagons: 5, octagons: 8, 'equilateral triangles': 3 }[nm[0]]), p, q, [`perimeters ${p} : ${q}`, `small = ${A} cm², large = ?`]),
        });
      }
      if (mode === 'pct') {
        const s = pick([10, 20, 30, 40, 50, 60, 80, 100, 25, 5, 15]), A = ((100 + s) ** 2) / 100 - 100, nm = pick([['an equilateral triangle', 'সমবাহু ত্রিভুজ'], ['a square', 'বর্গ'], ['a regular hexagon', 'সুষম ষড়ভুজ']]);
        if (Math.random() < 0.5) return mk({
          en: `The area of ${nm[0]} increases by ${f(A)}%. By what percentage does its side increase?`,
          bn: `একটি ${nm[1]}-এর ক্ষেত্রফল ${f(A)}% বাড়ল। বাহু কত শতাংশ বাড়ল?`,
          ans: s, unit: '%', wrong: [A / 2, A, Math.sqrt(A)],
          steps: [`নতুন ক্ষেত্রফল = মূলের ${f(100 + A)}%`, `বাহুর অনুপাত = √(${f(100 + A)}/100) = ${(100 + s) / 10}/10 = ${f((100 + s) / 100)}`, `বাহু বৃদ্ধি = ${s}%`],
          trick: 'ক্ষেত্রফল ∝ বাহু² — 44% → 20%, 21% → 10%, 69% → 30%।',
          fig: twoNgonF(...Array(2).fill(nm[0].includes('triangle') ? 3 : nm[0].includes('square') ? 4 : 6), 10, 10 + s / 10, [`area +${f(A)}%`, 'side + ?%']),
        });
        return mk({
          en: `Each side of ${nm[0]} is increased by ${s}%. Find the percentage increase in its area.`,
          bn: `একটি ${nm[1]}-এর প্রতিটি বাহু ${s}% বাড়ানো হলো। ক্ষেত্রফল কত শতাংশ বাড়বে?`,
          ans: A, unit: '%', wrong: [2 * s, s, A + s],
          steps: ['ক্ষেত্রফল ∝ বাহু²', `বৃদ্ধি = ${s} + ${s} + (${s} × ${s})/100`, `= ${f(A)}%`],
          trick: 'সব সুষম আকারে একই নিয়ম: 2x + x²/100।',
          fig: twoNgonF(...Array(2).fill(nm[0].includes('triangle') ? 3 : nm[0].includes('square') ? 4 : 6), 10, 10 + s / 10, [`side +${s}%`, 'area + ?%']),
        });
      }
      const a = 2 * ri(1, 15);
      if (mode === 'hexcirc') return mkS({
        en: `A regular hexagon is inscribed in a circle of radius ${a} cm. Find the area of the hexagon.`,
        bn: `${a} সেমি ব্যাসার্ধের বৃত্তে একটি সুষম ষড়ভুজ অন্তর্লিখিত। ষড়ভুজের ক্ষেত্রফল কত?`,
        ans: sur((3 * a * a) / 2, 3, ' cm²'), wrong: [sur((3 * a * a) / 4, 3, ' cm²'), sur(3 * a * a, 3, ' cm²'), sur((a * a) / 4, 3, ' cm²'), sur(6 * a * a, 1, ' cm²')],
        steps: ['বৃত্তে ষড়ভুজের বাহু = ব্যাসার্ধ = ' + a, `ক্ষেত্রফল = 6 × (√3/4) × ${a}²`, `= (3√3/2) × ${a * a} = ${sur((3 * a * a) / 2, 3, ' বর্গ সেমি')}`],
        trick: 'ষড়ভুজের পরিব্যাসার্ধ = বাহু।',
        fig: hexF({ circ: true, six: true, sl: [[-1, 0, `r = ${a} cm`]], txt: [note('Area of hexagon = ?')] }),
      });
      if (mode === 'nut') {
        const b = 2 * ri(1, a / 2 - 0.5 > 0 ? Math.floor(a / 2) : 1);
        if (b >= a) return this.gen();
        return mkS({
          en: `A regular hexagonal nut has an outer side of ${a} cm and a hexagonal hole of side ${b} cm. Find the area of the material in its cross-section.`,
          bn: `একটি সুষম ষড়ভুজাকার নাটের বাইরের বাহু ${a} সেমি এবং ভেতরের ষড়ভুজাকার ফুটোর বাহু ${b} সেমি। প্রস্থচ্ছেদে ধাতুর ক্ষেত্রফল কত?`,
          ans: sur((3 * (a * a - b * b)) / 2, 3, ' cm²'), wrong: [sur((3 * (a - b) ** 2) / 2, 3, ' cm²'), sur((3 * a * a) / 2, 3, ' cm²'), sur((3 * (a * a - b * b)) / 4, 3, ' cm²'), sur(3 * (a * a - b * b), 3, ' cm²')],
          steps: ['ক্ষেত্রফল = (3√3/2)(a² − b²)', `= (3√3/2)(${a * a} − ${b * b})`, `= (3√3/2) × ${a * a - b * b} = ${sur((3 * (a * a - b * b)) / 2, 3, ' বর্গ সেমি')}`],
          trick: 'বাহুর অন্তর (a − b)² নয় — বর্গের অন্তর (a² − b²)।',
          fig: hexF({ inner: b / a, sl: [[0, 1, cm(a)]], txt: [note(`hole side = ${b} cm`), note2('shaded area = ?')] }),
        });
      }
      const c = pick([
        ['An equilateral triangle and a regular hexagon have equal areas. Find the ratio of the side of the triangle to the side of the hexagon.', 'একটি সমবাহু ত্রিভুজ ও একটি সুষম ষড়ভুজের ক্ষেত্রফল সমান। ত্রিভুজের বাহু : ষড়ভুজের বাহু কত?', '√6 : 1', ['(√3/4)a² = 6 × (√3/4)b²', 'a² = 6b²', 'a : b = √6 : 1']],
        ['An equilateral triangle and a regular hexagon have equal perimeters. Find the ratio of the area of the triangle to the area of the hexagon.', 'একটি সমবাহু ত্রিভুজ ও একটি সুষম ষড়ভুজের পরিসীমা সমান। ত্রিভুজ : ষড়ভুজের ক্ষেত্রফল কত?', '2 : 3', ['3a = 6b → a = 2b', 'ত্রিভুজ = (√3/4)(2b)² = √3b², ষড়ভুজ = (3√3/2)b²', 'অনুপাত = 1 : 3/2 = 2 : 3']],
        ['Find the ratio of the area of a regular hexagon to that of an equilateral triangle with the same side.', 'একই বাহুর সুষম ষড়ভুজ ও সমবাহু ত্রিভুজের ক্ষেত্রফলের অনুপাত কত?', '6 : 1', ['ষড়ভুজ = 6টি সমবাহু ত্রিভুজ', 'প্রতিটির বাহু ত্রিভুজের বাহুর সমান', 'অনুপাত = 6 : 1']],
        ['A square and a regular hexagon have equal perimeters. Find the ratio of the area of the square to that of the hexagon.', 'একটি বর্গ ও একটি সুষম ষড়ভুজের পরিসীমা সমান। বর্গ : ষড়ভুজের ক্ষেত্রফল কত?', '√3 : 2', ['4a = 6b → a = 1.5b', 'বর্গ = 2.25b², ষড়ভুজ = (3√3/2)b²', 'অনুপাত = 2.25 : 1.5√3 = 3 : 2√3 = √3 : 2']],
      ]);
      return mkS({
        en: c[0], bn: c[1], ans: c[2], wrong: ['√6 : 1', '2 : 3', '6 : 1', '√3 : 2', '3 : 2', '1 : 6', '√3 : 1'].filter((x) => x !== c[2]),
        steps: c[3], trick: 'ষড়ভুজ = 6টি সমবাহু ত্রিভুজ — সব তুলনা এখান থেকে।',
        fig: c[0].includes('square') ? twoNgonF(4, 6, 1.5, 1, ['equal perimeters', 'area ratio = ?']) : c[0].includes('equal areas') ? twoNgonF(3, 6, Math.sqrt(6), 1, ['equal areas', 'side ratio = ?']) : c[0].includes('equal perimeters') ? twoNgonF(3, 6, 2, 1, ['equal perimeters', 'area ratio = ?']) : twoNgonF(6, 3, 1, 1, ['same side', 'area ratio = ?']),
      });
    },
  },
  {
    id: 'qang', lvl: 2, bn: 'রম্বস, আয়ত ও বর্গে কর্ণ দিয়ে কোণ',
    gen() {
      const mode = pick(['rh', 'rh', 'rect', 'rect', 'sqeq', 'rhpt']);
      if (mode === 'rh') {
        const x = 2 * ri(20, 70), ask = pick(['ABD', 'ACD', 'AOB']);
        const ans = { ABD: 90 - x / 2, ACD: x / 2, AOB: 90 }[ask];
        return mk({
          en: `In rhombus ABCD, ∠DAB = ${x}° and the diagonals meet at O. Find ∠${ask}.`,
          bn: `রম্বস ABCD-তে ∠DAB = ${x}° এবং কর্ণ দুটি O বিন্দুতে মিলিত হয়। ∠${ask} কত?`,
          ans, unit: '°', wrong: [x, 180 - x, x / 2, 90 - x / 2, 90 + x / 2].filter((v) => v !== ans),
          steps: ['রম্বসের কর্ণ শীর্ষকোণকে সমদ্বিখণ্ডিত করে এবং পরস্পর লম্ব', `∠ABC = 180° − ${x}° = ${180 - x}°, তাই ∠ABD = ${90 - x / 2}°; ∠CAB = ∠ACD = ${x / 2}°`, `∠AOB = 90°`, `∠${ask} = ${ans}°`],
          trick: 'রম্বসে কর্ণ ⟂, আর প্রতিটি কর্ণ কোণকে অর্ধেক করে।',
          fig: (() => { const R = rhombus(Math.cos((x / 2) * D2R), Math.sin((x / 2) * D2R)); return Qf({ ...R, O: [0, 0] }, 'ABCD', { seg: [['A', 'C'], ['B', 'D']], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], ang: [['A', 'B', 'D', dg(x), { r: 30 }], ask === 'ABD' ? ['B', 'A', 'D', '?', { r: 22 }] : ask === 'ACD' ? ['C', 'D', 'A', '?', { r: 22 }] : ['O', 'A', 'B', '?', { r: 16 }]], off: { O: [14, -10] } }); })(),
        });
      }
      if (mode === 'rect') {
        const y = 2 * ri(20, 75), ask = Math.random() < 0.5 ? 'OAB' : 'OBC';
        const ans = ask === 'OAB' ? 90 - y / 2 : y / 2;
        return mk({
          en: `The diagonals of rectangle ABCD meet at O. If ∠AOB = ${y}°, find ∠${ask}.`,
          bn: `আয়তক্ষেত্র ABCD-র কর্ণ দুটি O বিন্দুতে মিলিত হয়। ∠AOB = ${y}° হলে ∠${ask} কত?`,
          ans, unit: '°', wrong: [180 - y, y, ask === 'OAB' ? y / 2 : 90 - y / 2],
          steps: ['আয়তের কর্ণ সমান ও পরস্পরকে সমদ্বিখণ্ডিত করে, তাই OA = OB', `∠OAB = ∠OBA = (180° − ${y}°)/2 = ${90 - y / 2}°`, ...(ask === 'OBC' ? [`∠OBC = 90° − ${90 - y / 2}° = ${y / 2}°`] : [`উত্তর = ${90 - y / 2}°`])],
          trick: 'আয়তে OA = OB = OC = OD — চারটে সমদ্বিবাহু ত্রিভুজ।',
          fig: (() => { const l = 1, w = Math.tan((90 - y / 2) * D2R); return Qf({ ...rect(l, w), O: [l / 2, w / 2] }, 'ABCD', { seg: [['A', 'C'], ['B', 'D']], ang: [['O', 'B', 'A', dg(y), { r: 18 }], ask === 'OAB' ? ['A', 'B', 'O', '?', { r: 26 }] : ['B', 'O', 'C', '?', { r: 26 }]], off: { O: [0, -14] }, extra: [] }); })(),
        });
      }
      if (mode === 'rhpt') {
        const nm = pick(['ABCD', 'PQRS', 'WXYZ']), [A, B, C, D] = nm.split('');
        return mk({
          en: `In rhombus ${nm}, O is an interior point such that O${A} = O${C}. Find the measure of ∠${D}O${B}.`,
          bn: `রম্বস ${nm}-এর ভেতরে O এমন একটি বিন্দু যে O${A} = O${C}। ∠${D}O${B} কত?`,
          ans: 180, unit: '°', wrong: [90, 120, 60],
          steps: [`O${A} = O${C}, তাই O বিন্দু ${A}${C}-র লম্ব সমদ্বিখণ্ডকের উপর`, `রম্বসে ${A}${C}-র লম্ব সমদ্বিখণ্ডক = অন্য কর্ণ ${B}${D}`, `তাই ${D}, O, ${B} একই সরলরেখায় → ∠${D}O${B} = 180°`],
          trick: 'সমান দূরত্ব = লম্ব সমদ্বিখণ্ডক = অন্য কর্ণ।',
          fig: (() => { const R = rhombus(1, 0.62); return scene({ [A]: R.A, [B]: R.B, [C]: R.C, [D]: R.D, O: [0, 0.28] }, { poly: [[A, B, C, D]], cen: [A, B, C, D], seg: [[A, 'O', { accent: true }], [C, 'O', { accent: true }], [D, 'O', { dash: true }], [B, 'O', { dash: true }]], tk: [[A, 'O', 2], [C, 'O', 2]], ang: [['O', D, B, '?', { r: 14 }]], off: { O: [14, -8] }, label: 'rhombus with interior point O' }); })(),
        });
      }
      const inside = Math.random() < 0.5, nm = pick(['M', 'E', 'P']);
      return mk({
        en: `ABCD is a square and △${nm}AB is an equilateral triangle drawn ${inside ? 'inside' : 'outside'} the square on side AB. ${nm}D and ${nm}C are joined. Find ∠${nm}DC.`,
        bn: `ABCD একটি বর্গ এবং বাহু AB-র উপর বর্গের ${inside ? 'ভেতরে' : 'বাইরে'} সমবাহু ত্রিভুজ ${nm}AB আঁকা হলো। ${nm}D ও ${nm}C যোগ করা হলো। ∠${nm}DC কত?`,
        ans: inside ? 15 : 75, unit: '°', wrong: [inside ? 75 : 15, 30, 60, 45],
        steps: [`A${nm} = AB = AD, তাই △AD${nm} সমদ্বিবাহু`, `∠DA${nm} = 90° ${inside ? '−' : '+'} 60° = ${inside ? 30 : 150}°`, `∠AD${nm} = (180° − ${inside ? 30 : 150}°)/2 = ${inside ? 75 : 15}°`, `∠${nm}DC = 90° − ${inside ? 75 : 15}° = ${inside ? 15 : 75}°`],
        trick: 'বর্গের বাহু = ত্রিভুজের বাহু — সমদ্বিবাহু ত্রিভুজ খোঁজো।',
        fig: (() => { const M = [0.5, inside ? Math.sqrt(3) / 2 : -Math.sqrt(3) / 2]; return scene({ A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1], [nm]: M }, { poly: [['A', 'B', 'C', 'D'], { p: ['A', 'B', nm], accent: true }], cen: ['A', 'B', 'C', 'D'], seg: [[nm, 'D'], [nm, 'C']], tk: [['A', nm], ['B', nm]], ang: [['D', nm, 'C', '?', { r: 22 }]], off: { [nm]: inside ? [0, -14] : [0, 16], A: [-12, inside ? 10 : -10], B: [12, inside ? 10 : -10] }, label: 'square with an equilateral triangle on AB' }); })(),
      });
    },
  },
  {
    id: 'trapdiag', lvl: 3, bn: 'ট্রাপিজিয়ামের কর্ণ: অংশ ও ত্রিভুজের ক্ষেত্রফল',
    gen() {
      const mode = pick(['seg', 'area', 'side', 'total']);
      let p, q;
      do { p = ri(1, 5); q = ri(2, 7); } while (p >= q || gcd(p, q) !== 1);
      const T = trapP(2.4, (2.4 * p) / q, 1.1, 0.15), O = meet(T.A, T.C, T.B, T.D);
      const base = { ...T, O };
      const F = (o) => Qf(base, 'ABCD', { seg: [['A', 'C'], ['B', 'D']], off: { O: [16, 0] }, ...o });
      if (mode === 'seg') {
        const k = ri(1, 6), AC = (p + q) * k * (Math.random() < 0.5 ? 1 : 2), u = ri(2, 6);
        return mk({
          en: `In trapezium ABCD, AB ∥ DC with AB = ${q * u} cm and DC = ${p * u} cm. The diagonals meet at O. If AC = ${AC} cm, find AO.`,
          bn: `ট্রাপিজিয়াম ABCD-তে AB ∥ DC, AB = ${q * u} সেমি ও DC = ${p * u} সেমি। কর্ণ দুটি O বিন্দুতে মিলিত। AC = ${AC} সেমি হলে AO কত?`,
          ans: (AC * q) / (p + q), unit: ' cm', wrong: [(AC * p) / (p + q), AC / 2, (AC * q) / p > AC ? AC - 1 : (AC * q) / p],
          steps: ['△AOB ∼ △COD (একান্তর কোণ)', `AO : OC = AB : DC = ${q} : ${p}`, `AO = ${AC} × ${q}/${p + q} = ${f((AC * q) / (p + q))} সেমি`],
          trick: 'কর্ণ একে অপরকে সমান্তরাল বাহুর অনুপাতে কাটে: AO : OC = AB : DC।',
          fig: F({ sl: [['A', 'B', cm(q * u)], ['D', 'C', cm(p * u)], ['A', 'O', '?', { away: 'B' }]], txt: [note(`AC = ${AC} cm`)] }),
        });
      }
      const m = ri(1, 6), AOB = q * q * m, COD = p * p * m, AOD = p * q * m;
      if (mode === 'area') return mk({
        en: `In trapezium ABCD, AB ∥ DC and AB : DC = ${q} : ${p}. The diagonals meet at O. If the area of △AOB is ${AOB} cm², find the area of △COD.`,
        bn: `ট্রাপিজিয়াম ABCD-তে AB ∥ DC এবং AB : DC = ${q} : ${p}। কর্ণ দুটি O-তে মিলিত। △AOB-এর ক্ষেত্রফল ${AOB} বর্গ সেমি হলে △COD-এর ক্ষেত্রফল কত?`,
        ans: COD, unit: ' cm²', wrong: [AOD, (AOB * p) / q, COD * 2],
        steps: ['△AOB ∼ △COD', `ক্ষেত্রফল অনুপাত = (AB/DC)² = ${q * q} : ${p * p}`, `△COD = ${AOB} × ${p * p}/${q * q} = ${COD} বর্গ সেমি`],
        trick: 'সদৃশ ত্রিভুজ: ক্ষেত্রফল = (বাহুর অনুপাত)² — √ ভুলে সরল অনুপাত নিও না।',
        fig: F({ poly: [{ p: ['A', 'O', 'B'], fill: true }, { p: ['C', 'O', 'D'], fill: true }], txt: [note(`AB : DC = ${q} : ${p}`), note2(`△AOB = ${AOB} cm², △COD = ?`)] }),
      });
      if (mode === 'side') return mk({
        en: `The diagonals of trapezium ABCD (AB ∥ DC) meet at O. If area(△AOB) = ${AOB} cm² and area(△COD) = ${COD} cm², find the area of △AOD.`,
        bn: `ট্রাপিজিয়াম ABCD-র (AB ∥ DC) কর্ণ O-তে মিলিত। △AOB = ${AOB} বর্গ সেমি ও △COD = ${COD} বর্গ সেমি হলে △AOD-এর ক্ষেত্রফল কত?`,
        ans: AOD, unit: ' cm²', wrong: [(AOB + COD) / 2, Math.abs(AOB - COD) || AOD + m, AOB],
        steps: [`AO : OC = AB : DC = √${AOB} : √${COD} = ${q} : ${p}`, `△AOD : △COD = AO : OC (একই উচ্চতা) = ${q} : ${p}`, `△AOD = ${COD} × ${q}/${p} = ${AOD} বর্গ সেমি`],
        trick: 'পাশের দুই ত্রিভুজ সমান: △AOD = △BOC = √(△AOB × △COD) — গুণোত্তর গড়।',
        fig: F({ poly: [{ p: ['A', 'O', 'D'], fill: true }], txt: [note(`△AOB = ${AOB}, △COD = ${COD} cm²`), note2('△AOD = ?')] }),
      });
      return mk({
        en: `The diagonals of trapezium ABCD (AB ∥ DC) meet at O. If area(△AOB) = ${AOB} cm² and area(△COD) = ${COD} cm², find the area of the trapezium.`,
        bn: `ট্রাপিজিয়াম ABCD-র (AB ∥ DC) কর্ণ O-তে মিলিত। △AOB = ${AOB} বর্গ সেমি ও △COD = ${COD} বর্গ সেমি হলে ট্রাপিজিয়ামের ক্ষেত্রফল কত?`,
        ans: (p + q) * (p + q) * m, unit: ' cm²', wrong: [AOB + COD, AOB + COD + AOD, 2 * (AOB + COD)],
        steps: [`△AOD = △BOC = √(${AOB} × ${COD}) = ${AOD}`, `মোট = ${AOB} + ${COD} + 2 × ${AOD}`, `= ${(p + q) * (p + q) * m} বর্গ সেমি`],
        trick: 'মোট = (√△AOB + √△COD)² — এক লাইনে।',
        fig: F({ txt: [note(`△AOB = ${AOB}, △COD = ${COD} cm²`), note2('ABCD = ?')] }),
      });
    },
  },
  {
    id: 'pgtri', lvl: 2, bn: 'সামান্তরিকের ভেতরে ত্রিভুজের ক্ষেত্রফল',
    gen() {
      const mode = pick(['side', 'inner', 'diag', 'mid']), S = 4 * ri(6, 60), th = ri(55, 75), T = pgm(th, 1.6, 1);
      if (mode === 'side') {
        const t = ri(2, 8) / 10, P = lerp(T.D, T.C, t), askP = Math.random() < 0.5;
        return mk({
          en: askP ? `P is any point on side DC of parallelogram ABCD. If the area of ABCD is ${S} cm², find the area of △APB.` : `P is a point on side DC of parallelogram ABCD and the area of △APB is ${S / 2} cm². Find the area of ABCD.`,
          bn: askP ? `সামান্তরিক ABCD-র DC বাহুর উপর যেকোনো বিন্দু P। ABCD-এর ক্ষেত্রফল ${S} বর্গ সেমি হলে △APB-এর ক্ষেত্রফল কত?` : `সামান্তরিক ABCD-র DC বাহুর উপর P বিন্দু এবং △APB-এর ক্ষেত্রফল ${S / 2} বর্গ সেমি। ABCD-এর ক্ষেত্রফল কত?`,
          ans: askP ? S / 2 : S, unit: ' cm²', wrong: askP ? [S / 4, S / 3, S] : [S / 2, (3 * S) / 2, S / 4],
          steps: ['△APB ও ABCD-র ভূমি একই (AB) এবং একই সমান্তরাল রেখার মাঝে', '△APB = ½ × AB × h, ABCD = AB × h', askP ? `△APB = ${S}/2 = ${S / 2} বর্গ সেমি` : `ABCD = 2 × ${S / 2} = ${S} বর্গ সেমি`],
          trick: 'একই ভূমি, একই সমান্তরালে ত্রিভুজ = সামান্তরিকের অর্ধেক — P কোথায় তা গুরুত্বহীন।',
          fig: Qf({ ...T, P }, 'ABCD', { poly: [{ p: ['A', 'P', 'B'], fill: true, accent: true }], off: { P: [0, -14] }, txt: [note(askP ? `ABCD = ${S} cm², △APB = ?` : `△APB = ${S / 2} cm², ABCD = ?`)] }),
        });
      }
      if (mode === 'inner') {
        const a1 = ri(1, S / 2 - 1), P = [0.75 + 0.3 * Math.cos(th * D2R), 0.35];
        return mk({
          en: `P is a point inside parallelogram ABCD of area ${S} cm². If the area of △APB is ${a1} cm², find the area of △CPD.`,
          bn: `${S} বর্গ সেমি ক্ষেত্রফলের সামান্তরিক ABCD-র ভেতরে P একটি বিন্দু। △APB-এর ক্ষেত্রফল ${a1} বর্গ সেমি হলে △CPD-এর ক্ষেত্রফল কত?`,
          ans: S / 2 - a1, unit: ' cm²', wrong: [S - a1, a1, S / 4],
          steps: ['△APB + △CPD-র উচ্চতার যোগ = AB ও DC-র দূরত্ব', 'তাই △APB + △CPD = ½ × ABCD', `△CPD = ${S / 2} − ${a1} = ${S / 2 - a1} বর্গ সেমি`],
          trick: 'বিপরীত দুই ত্রিভুজের যোগফল সবসময় অর্ধেক: △APB + △CPD = △APD + △BPC = ½ ABCD।',
          fig: Qf({ ...T, P }, 'ABCD', { poly: [{ p: ['A', 'P', 'B'], fill: true }, { p: ['C', 'P', 'D'], fill: true, accent: true }], off: { P: [14, 0] }, txt: [note(`ABCD = ${S} cm², △APB = ${a1} cm²`), note2('△CPD = ?')] }),
        });
      }
      if (mode === 'diag') {
        const O = mid(T.A, T.C);
        return mk({
          en: `The diagonals of parallelogram ABCD intersect at O. If the area of ABCD is ${S} cm², find the area of △AOB.`,
          bn: `সামান্তরিক ABCD-র কর্ণ দুটি O বিন্দুতে ছেদ করে। ABCD-এর ক্ষেত্রফল ${S} বর্গ সেমি হলে △AOB-এর ক্ষেত্রফল কত?`,
          ans: S / 4, unit: ' cm²', wrong: [S / 2, S / 3, S / 8],
          steps: ['কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে', 'চারটি ত্রিভুজের ক্ষেত্রফল সমান (মধ্যমা ক্ষেত্রফল সমান ভাগ করে)', `△AOB = ${S}/4 = ${S / 4} বর্গ সেমি`],
          trick: 'দুই কর্ণ = চারটি সমান ক্ষেত্রফলের ত্রিভুজ (আকৃতি আলাদা হলেও)।',
          fig: Qf({ ...T, O }, 'ABCD', { seg: [['A', 'C'], ['B', 'D']], poly: [{ p: ['A', 'O', 'B'], fill: true, accent: true }], off: { O: [0, -14] }, txt: [note(`ABCD = ${S} cm², △AOB = ?`)] }),
        });
      }
      const E = mid(T.B, T.C), which = pick([['ABE', 4], ['AED', 2], ['ECD', 4]]);
      return mk({
        en: `E is the mid-point of side BC of parallelogram ABCD whose area is ${S} cm². Find the area of △${which[0]}.`,
        bn: `${S} বর্গ সেমি ক্ষেত্রফলের সামান্তরিক ABCD-র BC বাহুর মধ্যবিন্দু E। △${which[0]}-এর ক্ষেত্রফল কত?`,
        ans: S / which[1], unit: ' cm²', wrong: [S / (which[1] === 4 ? 2 : 4), S / 3, S / 8],
        steps: which[1] === 2 ? ['△AED ও ABCD-র ভূমি AD একই এবং একই সমান্তরালের মাঝে', '△AED = ½ × AD × h, ABCD = AD × h', `△AED = ½ × ${S} = ${S / 2} বর্গ সেমি`]
          : which[0] === 'ABE' ? ['△ABC = ½ ABCD (কর্ণ AC সামান্তরিককে সমান দুভাগ করে)', 'AE হলো △ABC-র মধ্যমা → △ABE = ½ △ABC', `△ABE = ¼ × ${S} = ${S / 4} বর্গ সেমি`]
          : ['△BCD = ½ ABCD (কর্ণ BD সামান্তরিককে সমান দুভাগ করে)', 'DE হলো △BCD-র মধ্যমা → △ECD = ½ △BCD', `△ECD = ¼ × ${S} = ${S / 4} বর্গ সেমি`],
        trick: 'মধ্যবিন্দুর ত্রিভুজ: কোণের দিকের ছোট ত্রিভুজ = ¼, AD-ভূমির ত্রিভুজ = ½।',
        fig: Qf({ ...T, E }, 'ABCD', { seg: [['A', 'E'], ['E', 'D']], poly: [{ p: which[0].split(''), fill: true, accent: true }], tk: [['B', 'E'], ['E', 'C']], txt: [note(`ABCD = ${S} cm², △${which[0]} = ?`)] }),
      });
    },
  },
  {
    id: 'polyang', lvl: 3, bn: 'সুষম বহুভুজের শীর্ষ যোগ করে কোণ',
    gen() {
      const n = pick([5, 5, 6, 6, 8, 8, 9, 10, 12]), nm = 'ABCDEFGHIJKL'.slice(0, n).split(''), w = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' }[n];
      let i, j, k;
      do { [i, j, k] = shuffle([...Array(n).keys()]).slice(0, 3); } while (Math.abs(i - k) === 0);
      // angle at j subtending i, k = (steps on the arc i→k not containing j) × 180/n
      const cw = (x, y) => (y - x + n) % n;
      const st = cw(i, j) < cw(i, k) ? n - cw(i, k) : cw(i, k);
      const ans = (st * 180) / n;
      const P = {};
      nm.forEach((v, t) => { P[v] = polar([0, 0], 1, 90 + (t * 360) / n); });
      const I = 180 - 360 / n;
      return mk({
        en: `ABC… is a regular ${w} (${n} sides, vertices labelled in order). Find ∠${nm[i]}${nm[j]}${nm[k]}.`,
        bn: `ABC… একটি সুষম ${n} বাহুর বহুভুজ (শীর্ষগুলো ক্রমানুসারে চিহ্নিত)। ∠${nm[i]}${nm[j]}${nm[k]} কত?`,
        ans, unit: '°', wrong: [I, (st * 360) / n, ans === 180 / n ? 360 / n + 180 / n : 180 / n].filter((v) => v !== ans),
        steps: [`সুষম বহুভুজ একটি বৃত্তে অন্তর্লিখিত; প্রতিটি বাহু কেন্দ্রে 360°/${n} = ${f(360 / n)}° আর পরিধিতে ${f(180 / n)}° কোণ তৈরি করে`, `∠${nm[i]}${nm[j]}${nm[k]}-এর বিপরীতে (${nm[j]} ছাড়া) চাপে ${st}টি বাহু`, `কোণ = ${st} × ${f(180 / n)}° = ${f(ans)}°`],
        trick: `প্রতিটি বাহু পরিধিতে 180°/n কোণ দেয় — বিপরীত চাপের বাহু গুনে গুণ করো (অন্তঃস্থ কোণ = (n − 2) × 180°/n)।`,
        fig: scene(P, { poly: [nm], seg: [[nm[j], nm[i], { accent: true }], [nm[j], nm[k], { accent: true }]], ang: [[nm[j], nm[i], nm[k], '?', { r: 22 }]], cen: nm, label: `regular polygon with ${n} sides` }),
      });
    },
  },
];

const G = (body, label) => `<svg viewBox="0 0 360 190" role="img" aria-label="${label}">${body}</svg>`;
const FIG_FAM = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M20 80L95 80L115 25L40 25Z"/><path d="M140 80H215V25H140Z"/><path d="M280 20L315 52L280 84L245 52Z"/><path d="M30 170L120 170L100 120L50 120Z"/><path d="M200 150L240 110L280 150L240 180Z"/></g><g stroke="var(--c)" stroke-width="2" stroke-dasharray="5 4"><path d="M20 80L115 25M40 25L95 80"/><path d="M280 20V84M245 52H315"/></g><g fill="currentColor" font-size="13"><text x="30" y="100">parallelogram</text><text x="148" y="100">rectangle</text><text x="254" y="104">rhombus</text><text x="36" y="184">trapezium</text><text x="222" y="184" font-size="13">kite</text></g>`,
  'সামান্তরিক, আয়তক্ষেত্র, রম্বস, ট্রাপিজিয়াম ও ঘুড়ি',
);
const FIG_TRAP = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M40 160L320 160L250 50L110 50Z"/></g><path d="M110 50V160M250 50V160" stroke="var(--c)" stroke-width="2" stroke-dasharray="5 4"/><path d="M75 105H285" stroke="var(--c)" stroke-width="2.5"/><g fill="currentColor"><text x="172" y="42">b</text><text x="172" y="182">a</text><text x="116" y="140">h</text><text x="52" y="140">c</text><text x="60" y="182">(a − b)/2</text><text x="180" y="100">(a + b)/2</text></g>`,
  'সমদ্বিবাহু ট্রাপিজিয়াম: সমান্তরাল বাহু a ও b, উচ্চতা h, মধ্যরেখা',
);
const FIG_HEX = G(
  `<path d="M120 20L172 50V110L120 140L68 110V50Z" fill="none" stroke="currentColor" stroke-width="2.5"/><g stroke="var(--c)" stroke-width="1.8"><path d="M120 80L120 20M120 80L172 50M120 80L172 110M120 80L120 140M120 80L68 110M120 80L68 50"/></g><path d="M250 30H290L318 58V98L290 126H250L222 98V58Z" fill="none" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor"><text x="124" y="74">O</text><text x="146" y="30">a</text><text x="66" y="170">6 equilateral △</text><text x="230" y="160">2(1 + √2)a²</text></g>`,
  'সুষম ষড়ভুজ ছয়টি সমবাহু ত্রিভুজে ভাগ এবং সুষম অষ্টভুজ',
);

// worked-example figures (numbers match the example text)
const QX = {
  ratio: Qf(quadAng(48, 72, 96), 'ABCD', { ang: qal('ABCD', ['2x', '3x', '4x', '6x']), txt: [note('largest = ?')] }),
  offs: qaF(20, 7, '5 cm', 'Area = ?'),
  pdiff: Qf(pgm(75), 'ABCD', { ang: qal('ABCD', ['x', 'x + 30°', '', '']) }),
  rh: Qf(rhombus(12, 5), 'ABCD', { seg: [['A', 'C', { dash: true }], ['B', 'D', { dash: true }]], rt: [['_o', 'C', 'D']], tk: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], sl: [['A', 'B', '?']], txt: [note('d₁ = 24 cm, d₂ = 10 cm')] }),
  iso: Qf(trapP(22, 10, 8), 'ABCD', { sl: [['A', 'B', '22 cm'], ['D', 'C', '10 cm'], ['B', 'C', '10 cm'], ['A', 'D', '10 cm']], tk: [['B', 'C'], ['A', 'D']], txt: [note('Area = ?')] }),
  bis: (() => { const Q = quadAng(100, 100, 100), O = meet(Q.A, polar(Q.A, 1, 50), Q.B, polar(Q.B, 1, 130)); return Qf({ ...Q, O }, 'ABCD', { seg: [['A', 'O', { accent: true }], ['B', 'O', { accent: true }]], ang: [...qal('ABCD', ['', '', '100°', '60°']), ['O', 'A', 'B', '?', { r: 18 }]], off: { O: [0, -14] } }); })(),
  ie: ngon(12, { mark: 'both', lab: 'I', lab2: 'E', txt: ['I : E = 5 : 1', 'n = ?'] }),
  hex: hexF({ six: true, sl: [[0, 1, '4 cm']], txt: [note('Area = ?')] }),
  pd2: pd2F(5, 7, 6, [['A', 'B', '5 cm'], ['A', 'D', '7 cm']], [note('BD = 6 cm, AC = ?')]),
  trapd: (() => { const T = trapP(2.4, 1.2, 1.1, 0.15), O = meet(T.A, T.C, T.B, T.D); return Qf({ ...T, O }, 'ABCD', { seg: [['A', 'C'], ['B', 'D']], poly: [{ p: ['A', 'O', 'B'], fill: true }, { p: ['C', 'O', 'D'], fill: true }], off: { O: [16, 0] }, txt: [note('△AOB = 36, △COD = 9 cm²'), note2('ABCD = ?')] }); })(),
  pgt: (() => { const T = pgm(65, 1.6, 1), P = [0.95, 0.4]; return Qf({ ...T, P }, 'ABCD', { poly: [{ p: ['A', 'P', 'B'], fill: true }, { p: ['C', 'P', 'D'], fill: true, accent: true }], off: { P: [14, 0] }, txt: [note('ABCD = 120 cm², △APB = 45 cm²'), note2('△CPD = ?')] }); })(),
  pent: (() => { const P = {}, v = 'ABCDE'.split(''); v.forEach((n, t) => { P[n] = polar([0, 0], 1, 90 + t * 72); }); return scene(P, { poly: [v], seg: [['C', 'A', { accent: true }], ['C', 'E', { accent: true }]], ang: [['C', 'A', 'E', '?', { r: 22 }]], label: 'regular pentagon' }); })(),
  sqeq: scene({ A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1], M: [0.5, Math.sqrt(3) / 2] }, { poly: [['A', 'B', 'C', 'D'], { p: ['A', 'B', 'M'], accent: true }], cen: ['A', 'B', 'C', 'D'], seg: [['M', 'D'], ['M', 'C']], ang: [['D', 'M', 'C', '?', { r: 22 }]], off: { M: [0, -14], A: [-12, 10], B: [12, 10] }, label: 'square with equilateral triangle inside' }),
};

const lessons = [
  {
    t: 'চতুর্ভুজের মূল কথা', lvl: 1, drill: ['qsum', 'quadarea'],
    points: [
      'চার বাহু ও চার কোণের বহুভুজ চতুর্ভুজ; একটা কর্ণ একে দুটি ত্রিভুজে ভাগ করে, তাই কোণের যোগফল 360°।',
      'পরিবার: সামান্তরিক → আয়তক্ষেত্র (সব কোণ 90°) ও রম্বস (সব বাহু সমান) → বর্গ (দুটোই)। ট্রাপিজিয়াম: শুধু এক জোড়া বাহু সমান্তরাল। ঘুড়ি: দুই জোড়া সন্নিহিত বাহু সমান।',
      'যেকোনো চতুর্ভুজের ক্ষেত্রফল = ½ × একটি কর্ণ × (বিপরীত দুই শীর্ষ থেকে সেই কর্ণের উপর লম্বের যোগফল)।',
      'কর্ণ পরস্পর লম্ব হলে (রম্বস, বর্গ, ঘুড়ি) ক্ষেত্রফল = ½ d₁d₂।',
    ],
    fig: FIG_FAM,
    formula: ['∠A + ∠B + ∠C + ∠D = 360°', 'Area = ½ × d × (h₁ + h₂)', 'Perpendicular diagonals: Area = ½ × d₁ × d₂'],
    exs: [
      { fig: QX.ratio, q: 'চতুর্ভুজের কোণগুলো 2 : 3 : 4 : 6 অনুপাতে। বৃহত্তম কোণ?', steps: ['মোট ভাগ 15', '1 ভাগ = 360/15 = 24°', 'বৃহত্তম = 6 × 24° = 144°'] },
      { fig: QX.offs, q: 'কর্ণ AC = 20 সেমি, B ও D থেকে লম্ব 7 ও 5 সেমি। ক্ষেত্রফল?', steps: ['½ × 20 × (7 + 5)', '= 10 × 12', '= 120 বর্গ সেমি'] },
    ],
  },
  {
    t: 'সামান্তরিক ও আয়তক্ষেত্র', lvl: 1, drill: ['para', 'rectd', 'parea', 'pgtri', 'qang'],
    points: [
      'সামান্তরিক: বিপরীত বাহু সমান ও সমান্তরাল; বিপরীত কোণ সমান; সন্নিহিত কোণ সম্পূরক; কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে।',
      'ক্ষেত্রফল = ভূমি × উচ্চতা = ab sin θ। একই ক্ষেত্রফল বলে a × h₁ = b × h₂।',
      'আয়তক্ষেত্র: কর্ণ সমান, d = √(l² + b²); (l + b)² − d² = 2lb = 2 × ক্ষেত্রফল।',
      'কর্ণ টানলে সামান্তরিক দুটি সর্বসম ত্রিভুজে ভাগ হয়; দুই কর্ণ মিলে চারটি সমান ক্ষেত্রফলের ত্রিভুজ।',
      'একই ভূমি ও একই সমান্তরালের মাঝে ত্রিভুজ = সামান্তরিকের অর্ধেক; ভেতরের বিন্দু P-র জন্য △APB + △CPD = ½ ABCD।',
      '∠A-র সমদ্বিখণ্ডক DC-কে E-তে কাটলে DE = AD (সমদ্বিবাহু), তাই EC = AB − AD।',
      'আয়তের কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে বলে OA = OB = OC = OD: ∠AOB = y হলে ∠OAB = 90° − y/2, ∠OBC = y/2।',
    ],
    formula: ['Parallelogram: Area = b × h = ab sin θ', '∠A + ∠B = 180°', 'Rectangle: d = √(l² + b²)', '2lb = (l + b)² − d²'],
    exs: [
      { fig: QX.pdiff, q: 'সামান্তরিকের একটি কোণ সন্নিহিত কোণের চেয়ে 30° বেশি। কোণগুলো?', steps: ['x + x + 30 = 180', 'x = 75°', 'কোণ 75°, 105°, 75°, 105°'] },
      { q: 'আয়তের পরিসীমা 34 সেমি, কর্ণ 13 সেমি। ক্ষেত্রফল?', steps: ['l + b = 17', '2lb = 289 − 169 = 120', 'ক্ষেত্রফল = 60 বর্গ সেমি'] },
    ],
  },
  {
    t: 'বর্গ, রম্বস ও ঘুড়ি', lvl: 1, drill: ['sqr', 'rhomb', 'kite', 'rh60', 'qang'],
    points: [
      'বর্গ: কর্ণ = a√2, ক্ষেত্রফল = a² = d²/2।',
      'রম্বস: কর্ণ পরস্পরকে লম্বভাবে সমদ্বিখণ্ডিত করে; 4a² = d₁² + d₂²; ক্ষেত্রফল ½d₁d₂ = a² sin θ।',
      'একটি কোণ 60° হলে রম্বস = দুটি সমবাহু ত্রিভুজ: কর্ণ a ও a√3, ক্ষেত্রফল (√3/2)a²।',
      'ঘুড়ি: AB = AD, CB = CD; কর্ণ লম্ব; শুধু ∠B = ∠D।',
      'রম্বসের কর্ণ শীর্ষকোণকে সমদ্বিখণ্ডিত করে: ∠A = x হলে ∠ABD = 90° − x/2। বর্গের ভেতরে AB-র উপর সমবাহু ত্রিভুজ MAB হলে ∠MDC = 15°, বাইরে হলে 75°।',
    ],
    formula: ['Square: d = a√2, Area = d²/2', 'Rhombus: 4a² = d₁² + d₂²', 'Rhombus: Area = ½d₁d₂ = a² sin θ', 'Kite: Area = ½d₁d₂'],
    exs: [
      { fig: QX.rh, q: 'রম্বসের কর্ণ 24 ও 10 সেমি। পরিসীমা?', steps: ['অর্ধ-কর্ণ 12 ও 5', 'বাহু = √(144 + 25) = 13', 'পরিসীমা = 52 সেমি'] },
      { q: 'রম্বসের বাহু 10 সেমি, একটি কর্ণ 12 সেমি। ক্ষেত্রফল?', steps: ['অর্ধ-কর্ণ 6, অন্যটি √(100 − 36) = 8', 'কর্ণ 12 ও 16', 'ক্ষেত্রফল = ½ × 12 × 16 = 96 বর্গ সেমি'] },
    ],
  },
  {
    t: 'ট্রাপিজিয়াম', lvl: 2, drill: ['trapz', 'trapdiag'],
    points: [
      'ক্ষেত্রফল = ½ × (সমান্তরাল বাহুর যোগফল) × উচ্চতা = মধ্যরেখা × উচ্চতা।',
      'অসমান্তরাল বাহুদ্বয়ের মধ্যবিন্দু যোগকারী রেখা (মধ্যরেখা) = (a + b)/2 এবং সমান্তরাল বাহুর সমান্তরাল।',
      'সমদ্বিবাহু ট্রাপিজিয়াম: উপরের বাহুর প্রান্ত থেকে লম্ব ফেললে দুই পাশে (a − b)/2 করে পড়ে; h = √[c² − ((a − b)/2)²]।',
      'সমদ্বিবাহু ট্রাপিজিয়ামের কর্ণ সমান এবং এটি বৃত্তস্থ।',
      'কর্ণ O-তে মিললে AO : OC = BO : OD = AB : DC; △AOB : △COD = (AB/DC)²; △AOD = △BOC = √(△AOB × △COD); মোট = (√△AOB + √△COD)²।',
      'একই অসমান্তরাল বাহুর দুই কোণ সম্পূরক: ∠A + ∠D = 180°, ∠B + ∠C = 180° (AB ∥ DC)।',
    ],
    fig: FIG_TRAP,
    formula: ['Area = ½(a + b)h', 'Median = (a + b)/2', 'Isosceles: h = √[c² − ((a − b)/2)²]'],
    exs: [
      { fig: QX.trapd, q: 'ট্রাপিজিয়ামের কর্ণ O-তে মেলে; △AOB = 36, △COD = 9 বর্গ সেমি। ট্রাপিজিয়ামের ক্ষেত্রফল?', steps: ['△AOD = △BOC = √(36 × 9) = 18', 'মোট = 36 + 9 + 2 × 18', '= 81 বর্গ সেমি (= (6 + 3)²)'] },
      { fig: QX.iso, q: 'সমদ্বিবাহু ট্রাপিজিয়ামের সমান্তরাল বাহু 22 ও 10 সেমি, অসমান্তরাল বাহু 10 সেমি। ক্ষেত্রফল?', steps: ['(22 − 10)/2 = 6', 'h = √(100 − 36) = 8', 'ক্ষেত্রফল = ½ × 32 × 8 = 128 বর্গ সেমি'] },
    ],
  },
  {
    t: 'মধ্যবিন্দু-চতুর্ভুজ ও কোণের সমদ্বিখণ্ডক', lvl: 2, drill: ['sqmid', 'bisq'],
    points: [
      'যেকোনো চতুর্ভুজের বাহুর মধ্যবিন্দু যোগ করলে সামান্তরিক হয় (Varignon); ক্ষেত্রফল মূলের অর্ধেক, পরিসীমা = d₁ + d₂।',
      'আয়তের মধ্যবিন্দু-চিত্র রম্বস; রম্বসের মধ্যবিন্দু-চিত্র আয়ত; বর্গের মধ্যবিন্দু-চিত্র বর্গ।',
      'চতুর্ভুজ ABCD-তে ∠A ও ∠B-র সমদ্বিখণ্ডকের মাঝের কোণ = (∠C + ∠D)/2।',
      'সামান্তরিকে সন্নিহিত দুই কোণের সমদ্বিখণ্ডক 90°-তে মেলে; চারটি সমদ্বিখণ্ডক মিলে একটি আয়তক্ষেত্র বানায়।',
    ],
    formula: ['Mid-point figure: Area = ½ × Area', 'Mid-point figure: Perimeter = d₁ + d₂', '∠AOB = (∠C + ∠D)/2'],
    exs: [
      { fig: QX.bis, q: '∠C = 100°, ∠D = 60°; ∠A ও ∠B-র সমদ্বিখণ্ডক O-তে মেলে। ∠AOB?', steps: ['∠A + ∠B = 360 − 160 = 200°', '∠AOB = 180° − 100°', '= 80° (= (100 + 60)/2)'] },
      { q: '8 × 6 সেমি আয়তের মধ্যবিন্দু-চিত্রের পরিসীমা?', steps: ['কর্ণ = 10', 'রম্বসের বাহু = 5', 'পরিসীমা = 20 সেমি'] },
    ],
  },
  {
    t: 'বহুভুজ: কোণের অনুপাত ও কর্ণ', lvl: 2, drill: ['polyext', 'ratioie', 'pdiag', 'polysum'],
    points: [
      'সুষম বহুভুজে বহিঃস্থ E = 360°/n, অন্তঃস্থ I = 180° − E; I : E = (n − 2) : 2।',
      'অন্তঃস্থ কোণ বহিঃস্থের k গুণ হলে n = 2(k + 1)।',
      'কর্ণ = n(n − 3)/2। কর্ণ = k × বাহু হলে n = 2k + 3।',
      'বহিঃস্থ কোণের যোগফল সবসময় 360°, বাহু যতই হোক। অন্তঃস্থ যোগফল = k × বহিঃস্থ যোগফল হলে n = 2k + 2।',
      'এক শীর্ষ থেকে কর্ণ n − 3টি, তৈরি ত্রিভুজ n − 2টি। হারানো কোণ: (n − 2) × 180° থেকে বাকিগুলোর যোগফল বাদ।',
    ],
    formula: ['Sum of interior ∠ = (n − 2) × 180°', 'E = 360°/n, I = 180° − E', 'I : E = (n − 2) : 2', 'ΣI = k × ΣE ⇒ n = 2k + 2', 'I = kE ⇒ n = 2(k + 1)', 'Diagonals = n(n − 3)/2', 'Diagonals = kn ⇒ n = 2k + 3'],
    exs: [
      { fig: QX.ie, q: 'অন্তঃস্থ : বহিঃস্থ = 5 : 1। বাহু কয়টি?', steps: ['n = 2(5 + 1)', '= 12', 'যাচাই: E = 30°, I = 150°'] },
      { q: 'কর্ণের সংখ্যা বাহুর 3 গুণ। বাহু?', steps: ['n(n − 3)/2 = 3n', 'n − 3 = 6', 'n = 9'] },
    ],
  },
  {
    t: 'সুষম ষড়ভুজ ও অষ্টভুজ', lvl: 3, drill: ['hexa', 'octa', 'polyarea', 'polyang'],
    points: [
      'ষড়ভুজ: কেন্দ্র থেকে শীর্ষে যোগ করলে 6টি সমবাহু ত্রিভুজ; ক্ষেত্রফল (3√3/2)a²।',
      'ষড়ভুজে বাহু a, ছোট কর্ণ a√3, বড় কর্ণ 2a; পরিব্যাসার্ধ a, অন্তঃব্যাসার্ধ (√3/2)a; অন্তঃস্থ কোণ 120°।',
      'অষ্টভুজ: অন্তঃস্থ কোণ 135°, কর্ণ 20টি; ক্ষেত্রফল 2(1 + √2)a²।',
      'বর্গের কোণ কেটে অষ্টভুজ: অষ্টভুজের বাহু = s(√2 − 1), কাটা ত্রিভুজের বাহু = a/√2।',
      'একই n-এর সুষম বহুভুজ সদৃশ: ক্ষেত্রফল ∝ বাহু² ∝ পরিসীমা²। বৃত্তে অন্তর্লিখিত ষড়ভুজের বাহু = ব্যাসার্ধ।',
      'সুষম বহুভুজের তিন শীর্ষে তৈরি কোণ = (বিপরীত চাপের বাহুর সংখ্যা) × 180°/n — যেমন পঞ্চভুজে ∠ACE = 36°।',
      'সমান ক্ষেত্রফলের সমবাহু ত্রিভুজ ও ষড়ভুজ: বাহু √6 : 1; সমান পরিসীমায় ক্ষেত্রফল 2 : 3।',
    ],
    fig: FIG_HEX,
    formula: ['Similar polygons: A₁/A₂ = (a₁/a₂)²', 'Hexagonal ring: Area = (3√3/2)(a² − b²)', 'Hexagon: Area = (3√3/2)a²', 'Hexagon: long diagonal = 2a, short = a√3', 'Octagon: Area = 2(1 + √2)a²', 'Octagon from square: a = s(√2 − 1)'],
    exs: [
      { fig: QX.hex, q: '4 সেমি বাহুর সুষম ষড়ভুজের ক্ষেত্রফল?', steps: ['(3√3/2) × 16', '= 24√3', 'বর্গ সেমি'] },
      { q: '2 সেমি বাহুর সুষম অষ্টভুজের ক্ষেত্রফল?', steps: ['2(1 + √2) × 4', '= 8(1 + √2)', '≈ 19.31 বর্গ সেমি'] },
    ],
  },
  {
    t: 'কঠিন PYQ: সামান্তরিকের কর্ণ ও দুই বহুভুজ', lvl: 3, drill: ['pdiag2', 'twopoly', 'polyarea'],
    points: [
      'Parallelogram law: d₁² + d₂² = 2(a² + b²) — কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে বলে Apollonius থেকে আসে।',
      'রম্বসে a = b, তাই d₁² + d₂² = 4a²; আয়তে d₁ = d₂, তাই d² = a² + b²।',
      'দুই সুষম বহুভুজের অন্তঃস্থ কোণের পার্থক্য = বহিঃস্থ কোণের পার্থক্য = 360/n₂ − 360/n₁।',
      'বাহুর অনুপাত p : q দিলে pk ও qk ধরে k বের করো।',
    ],
    formula: ['d₁² + d₂² = 2(a² + b²)', 'I₁ − I₂ = 360/n₂ − 360/n₁', 'n(n + d) = 360d/e'],
    exs: [
      { fig: QX.pd2, q: 'সামান্তরিকের বাহু 5 ও 7 সেমি, একটি কর্ণ 6 সেমি। অন্য কর্ণ?', steps: ['d₂² = 2(25 + 49) − 36', '= 148 − 36 = 112', 'd₂ = √112 = 4√7 সেমি'] },
      { q: 'দুই সুষম বহুভুজের বাহু 5 : 4, অন্তঃস্থ কোণের পার্থক্য 6°। বাহু?', steps: ['360/(4k) − 360/(5k) = 6', '18/k = 6 → k = 3', 'বাহু 15 ও 12'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['pgtri', 'trapdiag', 'polyang', 'bisq', 'qang'],
    points: [
      'বহুভুজে সবসময় বহিঃস্থ কোণ দিয়ে শুরু: E = 360/n, I = 180 − E, n = 360/E — (n − 2) × 180 দিয়ে ঘোরার দরকার নেই।',
      'তৈরি সূত্র মুখস্থ: I = kE ⇒ n = 2(k + 1); ΣI = kΣE ⇒ n = 2k + 2; কর্ণ = k × বাহু ⇒ n = 2k + 3।',
      'ক্ষেত্রফলের অর্ধেক নিয়ম: একই ভূমি-সমান্তরালে ত্রিভুজ = ½ সামান্তরিক; ভেতরের বিন্দুতে বিপরীত দুই ত্রিভুজের যোগ = ½; মধ্যবিন্দু-চতুর্ভুজ = ½।',
      'ট্রাপিজিয়ামের কর্ণ: মোট = (√△AOB + √△COD)², পাশের দুই ত্রিভুজ = √(গুণফল)।',
      'সমদ্বিখণ্ডক: চতুর্ভুজে ∠AOB = (∠C + ∠D)/2; সমান্তরাল বাহুর দুই কোণের সমদ্বিখণ্ডক → 90° (মান লাগে না)।',
      'বর্গে সমবাহু ত্রিভুজ: ভেতরে 15°/150°, বাইরে 75° — সমদ্বিবাহু ত্রিভুজ চিনে মুখে মুখে।',
      'সুষম বহুভুজের শীর্ষের কোণ: প্রতিটি বাহু পরিধিতে 180°/n — বিপরীত চাপের বাহু গুনে গুণ।',
      'অপশন বাদ: চতুর্ভুজের কোণ 180-এর বেশি (উত্তল হলে) হয় না; কর্ণের সংখ্যা পূর্ণসংখ্যা না হলে বাদ; n বসিয়ে 360/n মিলিয়ে নাও।',
    ],
    formula: ['n = 360/E', 'I = kE ⇒ n = 2(k + 1)', 'Diagonals = kn ⇒ n = 2k + 3', 'Area(△APB) = ½ Area(ABCD)', 'Trapezium: Area = (√△AOB + √△COD)²', '∠AOB = (∠C + ∠D)/2', 'Regular polygon: angle at a vertex = (arc sides) × 180°/n'],
    exs: [
      { fig: QX.pgt, q: 'সামান্তরিক ABCD = 120 বর্গ সেমি, ভেতরের বিন্দু P; △APB = 45। △CPD?', steps: ['△APB + △CPD = ½ × 120 = 60', '△CPD = 60 − 45', '= 15 বর্গ সেমি'] },
      { fig: QX.pent, q: 'সুষম পঞ্চভুজ ABCDE-তে ∠ACE কত?', steps: ['প্রতিটি বাহু পরিধিতে 180°/5 = 36°', 'চাপ AE-তে (C ছাড়া) 1টি বাহু', '∠ACE = 36°'] },
      { fig: QX.sqeq, q: 'বর্গ ABCD-র ভেতরে সমবাহু △MAB। ∠DMC?', steps: ['AM = AD → ∠ADM = ∠AMD = 75°, ∠MDC = 15°', 'একইভাবে ∠MCD = 15°', '∠DMC = 180 − 30 = 150°'] },
    ],
  },
];

const calcs = [
  {
    id: 'rhombus', name: 'রম্বস (দুই কর্ণ থেকে)', fields: [{ k: 'p', l: 'কর্ণ d₁', d: 24 }, { k: 'q', l: 'কর্ণ d₂', d: 10 }],
    run: ({ p, q }) => {
      if (!(p > 0 && q > 0)) return null;
      const a = Math.sqrt((p * p + q * q) / 4);
      return { ans: `বাহু ${f(a)}, ক্ষেত্রফল ${f((p * q) / 2)}`, steps: [`অর্ধ-কর্ণ = ${f(p / 2)} ও ${f(q / 2)}`, `বাহু = √(${f((p * p) / 4)} + ${f((q * q) / 4)}) = ${f(a)}`, `পরিসীমা = 4 × ${f(a)} = ${f(4 * a)}`, `ক্ষেত্রফল = ½ × ${f(p)} × ${f(q)} = ${f((p * q) / 2)}`] };
    },
  },
  {
    id: 'para', name: 'সামান্তরিক (দুই বাহু ও কোণ)', fields: [{ k: 'a', l: 'বাহু a', d: 8 }, { k: 'b', l: 'বাহু b', d: 6 }, { k: 't', l: 'মধ্যবর্তী কোণ θ (°)', d: 60 }],
    run: ({ a, b, t }) => {
      if (!(a > 0 && b > 0 && t > 0 && t < 180)) return null;
      const r = (t * Math.PI) / 180, A = a * b * Math.sin(r), d1 = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(r)), d2 = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(r));
      return { ans: `ক্ষেত্রফল ${f(A)}`, steps: [`ক্ষেত্রফল = ab sin θ = ${f(a)} × ${f(b)} × ${f(Math.sin(r))} = ${f(A)}`, `কর্ণ₁ = √(a² + b² − 2ab cos θ) = ${f(d1)}`, `কর্ণ₂ = √(a² + b² + 2ab cos θ) = ${f(d2)}`, `যাচাই: d₁² + d₂² = ${f(d1 * d1 + d2 * d2)} = 2(a² + b²) = ${f(2 * (a * a + b * b))}`] };
    },
  },
  {
    id: 'trap', name: 'ট্রাপিজিয়াম', fields: [{ k: 'a', l: 'সমান্তরাল বাহু a', d: 22 }, { k: 'b', l: 'সমান্তরাল বাহু b', d: 10 }, { k: 'h', l: 'উচ্চতা h', d: 8 }],
    run: ({ a, b, h }) => (a > 0 && b > 0 && h > 0 ? { ans: `ক্ষেত্রফল ${f(((a + b) * h) / 2)}`, steps: [`মধ্যরেখা = (${f(a)} + ${f(b)})/2 = ${f((a + b) / 2)}`, `ক্ষেত্রফল = মধ্যরেখা × উচ্চতা = ${f((a + b) / 2)} × ${f(h)}`, `= ${f(((a + b) * h) / 2)}`, `সমদ্বিবাহু হলে অসমান্তরাল বাহু = √(${f(h)}² + ${f(Math.abs(a - b) / 2)}²) = ${f(Math.sqrt(h * h + ((a - b) / 2) ** 2))}`] } : null),
  },
  {
    id: 'poly', name: 'সুষম বহুভুজ (n ও বাহু)', fields: [{ k: 'n', l: 'বাহুর সংখ্যা n', d: 6 }, { k: 'a', l: 'বাহুর দৈর্ঘ্য a', d: 4 }],
    run: ({ n, a }) => {
      if (!Number.isInteger(n) || n < 3 || !(a > 0)) return null;
      const A = (n * a * a) / (4 * Math.tan(Math.PI / n));
      return { ans: `অন্তঃস্থ কোণ ${f(180 - 360 / n)}°, ক্ষেত্রফল ${f(A)}`, steps: [`বহিঃস্থ কোণ = 360/${n} = ${f(360 / n)}°, অন্তঃস্থ = ${f(180 - 360 / n)}°`, `অন্তঃস্থ কোণের যোগফল = ${f((n - 2) * 180)}°, কর্ণ = ${f((n * (n - 3)) / 2)}টি`, `ক্ষেত্রফল = n a²/(4 tan(180°/n)) = ${f(A)}`, `পরিসীমা = ${f(n * a)}`] };
    },
  },
];

const notes = {
  concept: [
    'যেকোনো বহুভুজকে এক শীর্ষ থেকে কর্ণ টেনে (n − 2)টি ত্রিভুজে ভাগ করা যায় — তাই অন্তঃস্থ কোণের যোগফল (n − 2) × 180°।',
    'বহিঃস্থ কোণের যোগফল সবসময় 360°; সুষম বহুভুজে প্রতিটি E = 360°/n, আর I = 180° − E। প্রায় সব বহুভুজ-অঙ্ক E দিয়ে শুরু করলে এক ধাপে হয়।',
    'চতুর্ভুজ পরিবার: সামান্তরিক (বিপরীত বাহু ∥) → আয়ত (কোণ 90°) ও রম্বস (বাহু সমান) → বর্গ (দুটোই)। ট্রাপিজিয়াম: এক জোড়া ∥; ঘুড়ি: দুই জোড়া সন্নিহিত বাহু সমান।',
    'সামান্তরিকে কর্ণ পরস্পরকে সমদ্বিখণ্ডিত করে; আয়তে কর্ণ সমানও; রম্বসে কর্ণ পরস্পর লম্ব ও কোণকে সমদ্বিখণ্ডিত করে; বর্গে সবকিছু।',
    'কর্ণ লম্ব হলে (রম্বস, বর্গ, ঘুড়ি) ক্ষেত্রফল = ½d₁d₂ আর বাহু = অর্ধ-কর্ণ দিয়ে পিথাগোরাস।',
    'যেকোনো চতুর্ভুজের ক্ষেত্রফল = ½ × কর্ণ × (দুই লম্বের যোগফল); সামান্তরিকে = ভূমি × উচ্চতা = ab sin θ।',
    'ট্রাপিজিয়ামের ক্ষেত্রফল = মধ্যরেখা × উচ্চতা; সমদ্বিবাহু হলে দুই পাশে (a − b)/2 করে টুকরো পড়ে।',
    'সুষম ষড়ভুজ = 6টি সমবাহু ত্রিভুজ; অষ্টভুজ = বর্গ থেকে চার কোণ কাটা — এই দুটো ছবি মনে রাখলেই সূত্র মুখস্থ লাগে না।',
    'সদৃশ চিত্রে ক্ষেত্রফল ∝ বাহু², তাই বাহু x% বাড়লে ক্ষেত্রফল 2x + x²/100 % বাড়ে।',
  ],
  patterns: [
    {
      name: 'চতুর্ভুজের কোণ: অনুপাত/সমান্তর/তিন কোণ', identify: 'দেখলেই বুঝবে: "angles of a quadrilateral are in the ratio", x, x + d, ..., অথবা তিনটে কোণ দিয়ে চতুর্থটি।',
      method: ['মোট 360°', 'অনুপাতে: 1 ভাগ = 360/(মোট ভাগ)', 'তিন কোণের অনুপাত + চতুর্থ কোণ দিলে আগে 360 থেকে চতুর্থটি বাদ দাও'],
      trap: 'ত্রিভুজের মতো 180 দিয়ে ভাগ করা।',
      shortcut: '360 ÷ (ভাগের যোগ) × দরকারি ভাগ; সমান্তর হলে গড় 90° → বৃহত্তম = 90 + 1.5d',
      ex: { q: 'ABCD-তে ∠A : ∠B : ∠C = 1 : 2 : 3, ∠D = 120°। ∠A?', steps: ['∠A + ∠B + ∠C = 240°', '6 ভাগ = 240 → 1 ভাগ = 40°', '∠A = 40°'] },
      types: ['qsum'],
    },
    {
      name: 'সামান্তরিকের কোণ', identify: 'দেখলেই বুঝবে: "parallelogram", সন্নিহিত কোণের অনুপাত/পার্থক্য, ∠B = k∠A।',
      method: ['সন্নিহিত কোণ যোগে 180°', 'বিপরীত কোণ সমান', 'অনুপাত হলে 180-কে ভাগ করো'],
      trap: '∠C চাইলে ∠A-র সমান, ∠B-র নয়।',
      shortcut: 'সন্নিহিত অনুপাত p : q → 180 × q/(p + q); ∠C = ∠A',
      ex: { q: 'সামান্তরিকে ∠B = 3∠A। ∠C?', steps: ['∠A + 3∠A = 180°', '∠A = 45°', '∠C = ∠A = 45°'] },
      types: ['para'],
    },
    {
      name: 'আয়ত: কর্ণ, বাহু, (l + b)² − d²', identify: 'দেখলেই বুঝবে: আয়তের কর্ণ ও একটি বাহু, অথবা পরিসীমা ও কর্ণ দিয়ে ক্ষেত্রফল।',
      method: ['d² = l² + b²', 'পরিসীমা + কর্ণ: 2lb = (l + b)² − d²', 'ক্ষেত্রফল = lb'],
      shortcut: 'Area = [(P/2)² − d²]/2',
      ex: { q: 'আয়তের পরিসীমা 46 সেমি, কর্ণ 17 সেমি। ক্ষেত্রফল?', steps: ['l + b = 23', '2lb = 529 − 289 = 240', 'ক্ষেত্রফল = 120 বর্গ সেমি'] },
      types: ['rectd'],
    },
    {
      name: 'আয়ত/রম্বসে কর্ণ দিয়ে কোণ', identify: 'দেখলেই বুঝবে: "diagonals meet at O", ∠AOB দিয়ে ∠OAB/∠OBC, রম্বসে ∠A দিয়ে ∠ABD।',
      method: ['আয়তে OA = OB → সমদ্বিবাহু ত্রিভুজ', 'রম্বসে কর্ণ ⟂ এবং কোণ সমদ্বিখণ্ডক', 'রম্বসে OA = OC হলে O অন্য কর্ণের উপর → ∠DOB = 180°'],
      shortcut: 'Rectangle: ∠OBC = ∠AOB/2; Rhombus: ∠ABD = 90° − ∠A/2',
      ex: { q: 'রম্বস ABCD-তে ∠A = 70°। ∠ABD?', steps: ['∠B = 110°', 'কর্ণ BD ∠B-কে অর্ধেক করে', '∠ABD = 55°'] },
      types: ['qang'],
    },
    {
      name: 'বর্গের ভেতরে/বাইরে সমবাহু ত্রিভুজ', identify: 'দেখলেই বুঝবে: "ABCD is a square and △MAB is equilateral", ∠MDC বা ∠DMC চাওয়া।',
      method: ['AM = AB = AD → △ADM সমদ্বিবাহু', 'ভেতরে: ∠DAM = 30°, বাইরে: 150°', 'ভূমি-কোণ বের করে 90° থেকে বাদ'],
      shortcut: 'Inside: ∠MDC = 15°, ∠DMC = 150°; Outside: ∠MDC = 75°',
      ex: { q: 'বর্গ ABCD-র ভেতরে সমবাহু △MAB। ∠DMC?', steps: ['∠MDC = ∠MCD = 15°', '∠DMC = 180° − 30°', '= 150°'] },
      types: ['qang'],
    },
    {
      name: 'বর্গ: কর্ণ, পরিসীমা, ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: বর্গের কর্ণ দিয়ে ক্ষেত্রফল, বা ক্ষেত্রফল k গুণ হলে নতুন কর্ণ।',
      method: ['কর্ণ = a√2', 'ক্ষেত্রফল = d²/2', 'ক্ষেত্রফল k গুণ হলে কর্ণ √k গুণ'],
      shortcut: 'Area = d²/2; d = a√2',
      ex: { q: 'বর্গের কর্ণ 8√2 সেমি। তিনগুণ ক্ষেত্রফলের বর্গের কর্ণ?', steps: ['মূল ক্ষেত্রফল = 128/2 = 64', 'নতুন = 192', 'কর্ণ = √384 = 8√6 সেমি'] },
      types: ['sqr'],
    },
    {
      name: 'রম্বস: কর্ণ ↔ বাহু ↔ ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: "rhombus", কর্ণ দুটি, বা পরিসীমা + এক কর্ণ।',
      method: ['অর্ধ-কর্ণ দিয়ে পিথাগোরাস: 4a² = d₁² + d₂²', 'ক্ষেত্রফল = ½d₁d₂', 'পরিসীমা → বাহু → অন্য কর্ণ → ক্ষেত্রফল'],
      trap: 'পুরো কর্ণ দিয়ে পিথাগোরাস করা।',
      shortcut: 'a = ½√(d₁² + d₂²); Area = ½d₁d₂',
      ex: { q: 'রম্বসের পরিসীমা 40 সেমি, এক কর্ণ 16 সেমি। ক্ষেত্রফল?', steps: ['বাহু 10, অর্ধ-কর্ণ 8', 'অন্য অর্ধ-কর্ণ 6 → কর্ণ 12', 'ক্ষেত্রফল = ½ × 16 × 12 = 96 বর্গ সেমি'] },
      types: ['rhomb'],
    },
    {
      name: '60°/120° রম্বস', identify: 'দেখলেই বুঝবে: রম্বসের একটি কোণ 60° বা 120°।',
      method: ['রম্বস = দুটি সমবাহু ত্রিভুজ', 'ছোট কর্ণ = a, বড় কর্ণ = a√3', 'ক্ষেত্রফল = (√3/2)a²'],
      shortcut: 'কর্ণ a ও a√3; Area = (√3/2)a²',
      ex: { q: '6 সেমি বাহু, 60° কোণের রম্বসের ক্ষেত্রফল?', steps: ['(√3/2) × 36', '= 18√3', 'বর্গ সেমি'] },
      types: ['rh60'],
    },
    {
      name: 'ঘুড়ি', identify: 'দেখলেই বুঝবে: "kite", AB = AD, CB = CD।',
      method: ['কর্ণ লম্ব → ক্ষেত্রফল ½d₁d₂', 'শুধু অসমান বাহুর মাঝের কোণ দুটি (∠B, ∠D) সমান', 'লম্বা কর্ণ ছোট কর্ণকে সমদ্বিখণ্ডিত করে'],
      shortcut: '∠C = 360 − 2∠B − ∠A; Area = ½d₁d₂',
      ex: { q: 'ঘুড়ি ABCD-তে ∠B = ∠D = 110°, ∠A = 80°। ∠C?', steps: ['360 − 220 − 80', '= 60°', '∠C = 60°'] },
      types: ['kite'],
    },
    {
      name: 'সামান্তরিকের ক্ষেত্রফল ও দুই উচ্চতা', identify: 'দেখলেই বুঝবে: দুই বাহু ও মাঝের কোণ, অথবা এক জোড়া বাহুর দূরত্ব দিয়ে অন্য জোড়ার দূরত্ব।',
      method: ['ক্ষেত্রফল = ab sin θ', 'a × h₁ = b × h₂', 'ত্রিভুজ ও সামান্তরিক একই ভূমি ও ক্ষেত্রফলে: ত্রিভুজের উচ্চতা = 2 × সামান্তরিকের উচ্চতা'],
      shortcut: 'a·h₁ = b·h₂; Area = ab sin θ',
      ex: { q: 'ত্রিভুজ ও সামান্তরিকের ভূমি 28 সেমি ও ক্ষেত্রফল সমান; সামান্তরিকের উচ্চতা 12। ত্রিভুজের উচ্চতা?', steps: ['½ × 28 × h = 28 × 12', 'h = 24', 'সেমি'] },
      types: ['parea'],
    },
    {
      name: 'সামান্তরিকের কর্ণ (Parallelogram law)', identify: 'দেখলেই বুঝবে: দুই বাহু আর একটা কর্ণ দিয়ে অন্য কর্ণ।',
      method: ['d₁² + d₂² = 2(a² + b²)', 'অজানাটা বের করো', 'রম্বসে 4a², আয়তে d₁ = d₂'],
      shortcut: 'd₂ = √[2(a² + b²) − d₁²]',
      ex: { q: 'বাহু 5 ও 7, এক কর্ণ 6। অন্য কর্ণ?', steps: ['d₂² = 148 − 36 = 112', 'd₂ = √112', '= 4√7 সেমি'] },
      types: ['pdiag2'],
    },
    {
      name: 'ট্রাপিজিয়াম: ক্ষেত্রফল, উচ্চতা, অনুপাত, সমদ্বিবাহু', identify: 'দেখলেই বুঝবে: "trapezium/trapezoid", সমান্তরাল বাহু, উচ্চতা; বাহুর অনুপাত দিয়ে বাহু চাওয়া।',
      method: ['ক্ষেত্রফল = ½(a + b)h', 'অনুপাত p : q হলে ½(p + q)x × h = ক্ষেত্রফল', 'সমদ্বিবাহু: h = √[c² − ((a − b)/2)²]', 'মধ্যরেখা = (a + b)/2'],
      shortcut: 'Area = মধ্যরেখা × h; h = 2A/(a + b)',
      ex: { q: 'সমান্তরাল বাহু 3 : 5, উচ্চতা 10, ক্ষেত্রফল 240। বাহু?', steps: ['½ × 8x × 10 = 240', 'x = 6', 'বাহু 18 ও 30 সেমি'] },
      types: ['trapz'],
    },
    {
      name: 'কর্ণ ও লম্ব দিয়ে চতুর্ভুজের ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: একটা কর্ণ আর বিপরীত শীর্ষ থেকে তার উপর লম্ব (offsets)।',
      method: ['ক্ষেত্রফল = ½ × d × (h₁ + h₂)', 'উল্টো: h₁ + h₂ = 2A/d'],
      shortcut: 'Area = ½ d (h₁ + h₂)',
      ex: { q: 'কর্ণ 24, লম্ব 9 ও 7। ক্ষেত্রফল?', steps: ['½ × 24 × 16', '= 192', 'বর্গ সেমি'] },
      types: ['quadarea'],
    },
    {
      name: 'মধ্যবিন্দু যোগ করা চিত্র', identify: 'দেখলেই বুঝবে: "mid-points of the sides are joined"।',
      method: ['যেকোনো চতুর্ভুজ → সামান্তরিক, ক্ষেত্রফল অর্ধেক', 'পরিসীমা = d₁ + d₂', 'আয়ত → রম্বস, রম্বস → আয়ত, বর্গ → বর্গ'],
      trap: 'ত্রিভুজে মধ্যবিন্দু-চিত্র ¼, চতুর্ভুজে ½।',
      shortcut: 'Area ½, perimeter = d₁ + d₂',
      ex: { q: '10 × 24 আয়তের মধ্যবিন্দু-চিত্রের পরিসীমা?', steps: ['কর্ণ = 26', 'বাহু = 13', 'পরিসীমা = 52'] },
      types: ['sqmid'],
    },
    {
      name: 'কোণের সমদ্বিখণ্ডকের মাঝের কোণ', identify: 'দেখলেই বুঝবে: "bisectors of ∠A and ∠B meet at O"।',
      method: ['∠AOB = 180° − (∠A + ∠B)/2', '= (∠C + ∠D)/2', 'সামান্তরিক/ট্রাপিজিয়ামে সন্নিহিত সম্পূরক কোণের সমদ্বিখণ্ডক → 90°'],
      shortcut: '∠AOB = (∠C + ∠D)/2',
      ex: { q: '∠C = 100°, ∠D = 60°। ∠AOB?', steps: ['(100 + 60)/2', '= 80°', 'উত্তর 80°'] },
      types: ['bisq'],
    },
    {
      name: 'সুষম বহুভুজ: বহিঃস্থ কোণ থেকে n', identify: 'দেখলেই বুঝবে: "each exterior/interior angle is", "interior exceeds exterior by"।',
      method: ['n = 360/E', 'I − E = d হলে 2E = 180 − d', 'অন্তঃস্থ দিলে E = 180 − I'],
      shortcut: 'n = 360/E; I − E = d ⇒ E = (180 − d)/2',
      ex: { q: 'অন্তঃস্থ − বহিঃস্থ = 100°। n?', steps: ['2E = 80 → E = 40°', 'n = 360/40', '= 9'] },
      types: ['polyext'],
    },
    {
      name: 'অন্তঃস্থ : বহিঃস্থ অনুপাত / k গুণ', identify: 'দেখলেই বুঝবে: "interior angle is k times the exterior", "ratio of interior to exterior"।',
      method: ['I : E = (n − 2) : 2', 'I = kE হলে n = 2(k + 1)'],
      shortcut: 'n = 2(k + 1); I : E = (n − 2) : 2',
      ex: { q: 'অন্তঃস্থ = 11 × বহিঃস্থ। n?', steps: ['n = 2(11 + 1)', '= 24', 'যাচাই: E = 15°'] },
      types: ['ratioie'],
    },
    {
      name: 'কোণের যোগফল: n ↔ যোগফল, k গুণ, হারানো কোণ', identify: 'দেখলেই বুঝবে: "sum of interior angles is k times the sum of exterior", "sum of 7 angles of an octagon is ..."।',
      method: ['ΣI = (n − 2) × 180°', 'ΣI = k × 360° → n = 2k + 2', 'হারানো অন্তঃস্থ = ΣI − দেওয়া যোগফল, বহিঃস্থ = 180° − সেটা'],
      shortcut: 'n = ΣI/180 + 2; ΣI = kΣE ⇒ n = 2k + 2',
      ex: { q: '8 বাহুর বহুভুজের 7টি কোণের যোগফল 1000°। 8ম বহিঃস্থ কোণ?', steps: ['ΣI = 1080°', '8ম অন্তঃস্থ = 80°', 'বহিঃস্থ = 100°'] },
      types: ['polysum'],
    },
    {
      name: 'কর্ণের সংখ্যা', identify: 'দেখলেই বুঝবে: "number of diagonals", "diagonals are k times sides", "exceeds sides by"।',
      method: ['D = n(n − 3)/2', 'D = kn → n = 2k + 3', 'D − n = x → n(n − 5) = 2x', 'এক শীর্ষ থেকে কর্ণ n − 3, ত্রিভুজ n − 2'],
      shortcut: 'D = kn ⇒ n = 2k + 3; D − n = x ⇒ n(n − 5) = 2x',
      ex: { q: 'অন্তঃস্থ কোণ 135° এমন সুষম বহুভুজের কর্ণ?', steps: ['E = 45° → n = 8', 'D = 8 × 5/2', '= 20'] },
      types: ['pdiag', 'polysum'],
    },
    {
      name: 'দুই সুষম বহুভুজ তুলনা', identify: 'দেখলেই বুঝবে: বাহুর অনুপাত + কোণের পার্থক্য, অথবা বাহুর পার্থক্য + বহিঃস্থ কোণের পার্থক্য; অন্তঃস্থ কোণের অনুপাত।',
      method: ['অন্তঃস্থের পার্থক্য = বহিঃস্থের পার্থক্য', 'pk ও qk ধরে 360/(qk) − 360/(pk) = d', 'অনুপাত চাইলে দুটো অন্তঃস্থ কোণ আলাদা বের করে ভাগ'],
      shortcut: 'I₁ − I₂ = E₂ − E₁ = 360/n₂ − 360/n₁',
      ex: { q: 'ষড়ভুজ ও 12 বাহুর বহুভুজের অন্তঃস্থ কোণের অনুপাত?', steps: ['120° ও 150°', '120 : 150', '= 4 : 5'] },
      types: ['twopoly', 'polysum'],
    },
    {
      name: 'সুষম ষড়ভুজ', identify: 'দেখলেই বুঝবে: "regular hexagon", পরিসীমা দিয়ে ক্ষেত্রফল, বড়/ছোট কর্ণ।',
      method: ['ক্ষেত্রফল = (3√3/2)a²', 'বড় কর্ণ 2a, ছোট কর্ণ a√3', 'বৃত্তে অন্তর্লিখিত হলে a = r'],
      shortcut: 'Area = (3√3/2)a² = 6 × (√3/4)a²',
      ex: { q: 'পরিসীমা 72 সেমি। ক্ষেত্রফল?', steps: ['a = 12', '(3√3/2) × 144', '= 216√3 বর্গ সেমি'] },
      types: ['hexa', 'polyarea'],
    },
    {
      name: 'সুষম অষ্টভুজ ও বর্গ কেটে অষ্টভুজ', identify: 'দেখলেই বুঝবে: "regular octagon", বর্গের কোণ কেটে অষ্টভুজ।',
      method: ['I = 135°, D = 20', 'ক্ষেত্রফল = 2(1 + √2)a²', 'বর্গ s থেকে: a = s(√2 − 1)'],
      shortcut: 'Area = 2(1 + √2)a²; a = s(√2 − 1)',
      ex: { q: 'বর্গের পরিসীমা 20 সেমি; অষ্টভুজের বাহু বর্গের অর্ধেক। অষ্টভুজের পরিসীমা?', steps: ['বর্গের বাহু 5', 'অষ্টভুজের বাহু 2.5', 'পরিসীমা = 8 × 2.5 = 20 সেমি'] },
      types: ['octa'],
    },
    {
      name: 'সদৃশ বহুভুজের ক্ষেত্রফল ও % পরিবর্তন', identify: 'দেখলেই বুঝবে: "two similar hexagons, perimeters in ratio", "area increases by 44%, side?"।',
      method: ['ক্ষেত্রফলের অনুপাত = (বাহু/পরিসীমার অনুপাত)²', 'বাহু x% বাড়লে ক্ষেত্রফল 2x + x²/100 %', 'উল্টো: √(1 + A/100) − 1'],
      shortcut: 'বাহু x% ⇒ ক্ষেত্রফল (2x + x²/100)%',
      ex: { q: 'দুই সদৃশ ষড়ভুজের পরিসীমা 5 : 7, ছোটটির ক্ষেত্রফল 75। বড়টি?', steps: ['অনুপাত 25 : 49', '75 × 49/25', '= 147 বর্গ সেমি'] },
      types: ['polyarea'],
    },
    {
      name: 'ত্রিভুজ-ষড়ভুজ-বর্গ তুলনা', identify: 'দেখলেই বুঝবে: সমান ক্ষেত্রফল বা সমান পরিসীমার সমবাহু ত্রিভুজ ও ষড়ভুজ।',
      method: ['ষড়ভুজ = 6 × (√3/4)b²', 'সমান ক্ষেত্রফল → a² = 6b² → √6 : 1', 'সমান পরিসীমা → a = 2b → ক্ষেত্রফল 2 : 3'],
      shortcut: 'সমান ক্ষেত্রফল ⇒ √6 : 1; সমান পরিসীমা ⇒ 2 : 3',
      ex: { q: 'সমবাহু ত্রিভুজ ও ষড়ভুজের ক্ষেত্রফল সমান। বাহুর অনুপাত?', steps: ['(√3/4)a² = (6√3/4)b²', 'a² = 6b²', 'a : b = √6 : 1'] },
      types: ['polyarea'],
    },
    {
      name: 'সামান্তরিকে রেখা বাড়িয়ে অনুপাত (অনিয়মিত)', identify: 'দেখলেই বুঝবে: "MN is produced to Q such that MN = NQ; PQ meets ON at R"।',
      method: ['সমান্তরাল রেখা → সদৃশ ত্রিভুজ খোঁজো', 'NQ = MN = PO, আর PO ∥ NQ', 'তাই △RNQ ≅ △ROP → R, ON-এর মধ্যবিন্দু (1 : 1)'],
      shortcut: 'সর্বসম ত্রিভুজ ⇒ R মধ্যবিন্দু, ON : RN = 2 : 1',
      ex: { q: 'সামান্তরিক MNOP-তে MN-কে Q পর্যন্ত বাড়ানো হলো (MN = NQ); PQ, ON-কে R-এ কাটে। ON : RN?', steps: ['△RNQ ও △ROP-তে NQ = OP, কোণগুলো একান্তর', 'সর্বসম → RN = RO', 'ON : RN = 2 : 1'] },
    },
    {
      name: 'সামান্তরিকে কোণের সমদ্বিখণ্ডক বাহুতে মেলে', identify: 'দেখলেই বুঝবে: "bisector of ∠A meets DC at E", AB ও AD দেওয়া।',
      method: ['AB ∥ DC → ∠DEA = ∠EAB = ∠DAE', '△ADE সমদ্বিবাহু → DE = AD', 'EC = DC − DE'],
      shortcut: 'EC = AB − AD',
      ex: { q: 'AB = 12, AD = 7। EC?', steps: ['DE = 7', 'EC = 12 − 7', '= 5 সেমি'] },
      types: ['para'],
    },
    {
      name: 'সামান্তরিকের কর্ণে একান্তর কোণ', identify: 'দেখলেই বুঝবে: "∠DAB = x, ∠ADB = y, find ∠DBC / ∠BDC"।',
      method: ['AD ∥ BC → ∠DBC = ∠ADB', 'AB ∥ DC → ∠BDC = ∠ABD = 180 − x − y'],
      shortcut: 'Z আকার খুঁজে একান্তর কোণ বসাও',
      ex: { q: '∠A = 70°, ∠ADB = 40°। ∠BDC?', steps: ['∠ABD = 70°', '∠BDC = ∠ABD', '= 70°'] },
      types: ['para'],
    },
    {
      name: 'ট্রাপিজিয়ামের কোণ (একই পায়ের কোণ)', identify: 'দেখলেই বুঝবে: "AB ∥ DC, ∠A = .., ∠B = .., find ∠D/∠C"।',
      method: ['∠A + ∠D = 180°', '∠B + ∠C = 180°'],
      shortcut: '∠D = 180 − ∠A',
      ex: { q: 'AB ∥ DC, ∠A = 65°, ∠B = 110°। ∠C?', steps: ['∠B + ∠C = 180°', '∠C = 70°', 'উত্তর 70°'] },
      types: ['trapz'],
    },
    {
      name: 'ট্রাপিজিয়ামের কর্ণ: অংশ ও ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: "diagonals of trapezium meet at O", △AOB, △COD-এর ক্ষেত্রফল বা AO চাওয়া।',
      method: ['△AOB ∼ △COD → AO : OC = AB : DC', 'ক্ষেত্রফল অনুপাত = (AB/DC)²', '△AOD = △BOC = √(△AOB·△COD)'],
      shortcut: 'Total = (√△AOB + √△COD)²',
      ex: { q: '△AOB = 49, △COD = 16। ABCD?', steps: ['(7 + 4)²', '= 121', 'বর্গ সেমি'], fig: QX.trapd },
      types: ['trapdiag'],
    },
    {
      name: 'সামান্তরিকের ভেতরে ত্রিভুজ', identify: 'দেখলেই বুঝবে: "P is any point on DC / inside parallelogram", "E is the mid-point of BC", "diagonals meet at O"।',
      method: ['একই ভূমি ও সমান্তরাল → ½', 'ভেতরের বিন্দু: বিপরীত দুই ত্রিভুজের যোগ = ½', 'কর্ণের চার ত্রিভুজ প্রতিটি ¼; কোণের মধ্যবিন্দু-ত্রিভুজ ¼'],
      shortcut: '½ ও ¼ — প্রায় সব উত্তর এই দুটো',
      ex: { q: 'ABCD = 120, △APB = 45 (P ভেতরে)। △CPD?', steps: ['60 − 45', '= 15', 'বর্গ সেমি'], fig: QX.pgt },
      types: ['pgtri'],
    },
    {
      name: 'সুষম বহুভুজের শীর্ষ যোগ করে কোণ', identify: 'দেখলেই বুঝবে: "regular pentagon/hexagon/octagon ABCDE…, find ∠ACD / ∠BAD"।',
      method: ['বহুভুজকে বৃত্তে অন্তর্লিখিত ভাবো', 'প্রতিটি বাহু পরিধিতে 180°/n কোণ দেয়', 'কোণের বিপরীত চাপে কয়টি বাহু গুনে গুণ করো'],
      shortcut: 'angle = (sides on the opposite arc) × 180°/n',
      ex: { q: 'সুষম পঞ্চভুজ ABCDE-তে ∠ACE?', steps: ['প্রতি বাহু 180/5 = 36°', 'চাপ EA-তে (C ছাড়া) 1টি বাহু', '= 36°'], fig: QX.pent },
      types: ['polyang'],
    },
    {
      name: 'ঘুড়িতে কর্ণ ও x, y', identify: 'দেখলেই বুঝবে: "kite ABCD (AB = CB, AD = CD), diagonal BD, ∠ABD = 54°, ∠ADB = 50°", বা কোণ x, y দিয়ে লেখা।',
      method: ['প্রতিসাম্য অক্ষ BD: △ABD ≅ △CBD', '∠ABD = ∠CBD, ∠ADB = ∠CDB, ∠BAD = ∠BCD'],
      shortcut: '∠DCB = ∠DAB = 180 − ∠ABD − ∠ADB',
      ex: { q: '∠ABD = 54°, ∠ADB = 50°। ∠DCB?', steps: ['∠DAB = 76°', '∠DCB = ∠DAB', '= 76°'] },
      types: ['kite'],
    },
  ],
  mistakes: [
    'চতুর্ভুজের কোণের অনুপাতে 180 দিয়ে ভাগ করা (হবে 360)।',
    'সামান্তরিকে সন্নিহিত কোণের অনুপাতে 360 দিয়ে ভাগ করা (হবে 180)।',
    'রম্বসে পুরো কর্ণ দিয়ে পিথাগোরাস করা।',
    'ট্রাপিজিয়ামের সূত্রে ½ ভুলে যাওয়া, উল্টো প্রশ্নে 2 দিয়ে গুণ না করা।',
    'বহিঃস্থ কোণের যোগফল (n − 2) × 180 ধরা — এটা সবসময় 360°।',
    'কর্ণের সংখ্যায় n(n − 1)/2 লেখা (ওটা সব রেখাংশ, বাহুসহ)।',
    'ষড়ভুজের নাটে (a − b)² নেওয়া, (a² − b²) নয়।',
    'ক্ষেত্রফল 44% বাড়লে বাহু 22% বাড়ে ভাবা (আসলে 20%)।',
    'মধ্যবিন্দু-চিত্রে ত্রিভুজের ¼ নিয়ম চতুর্ভুজে লাগানো।',
  ],
  revise: [
    'ΣI = (n − 2) × 180°, ΣE = 360°',
    'E = 360°/n, I = 180° − E, I : E = (n − 2) : 2',
    'I = kE ⇒ n = 2(k + 1); ΣI = kΣE ⇒ n = 2k + 2',
    'Diagonals = n(n − 3)/2; from one vertex n − 3; triangles n − 2',
    'Parallelogram: adjacent ∠ sum 180°, area = ab sin θ, d₁² + d₂² = 2(a² + b²)',
    'Rectangle: d = √(l² + b²), 2lb = (l + b)² − d²',
    'Square: d = a√2, area = d²/2',
    'Rhombus: 4a² = d₁² + d₂², area = ½d₁d₂ = a² sin θ',
    'Trapezium: area = ½(a + b)h, median = (a + b)/2',
    'Any quad: area = ½ × d × (h₁ + h₂)',
    'Mid-point figure: area ½, perimeter d₁ + d₂',
    '∠AOB (bisectors of A, B) = (∠C + ∠D)/2',
    'Hexagon: (3√3/2)a², long diag 2a, short a√3',
    'Octagon: I = 135°, area 2(1 + √2)a², from square a = s(√2 − 1)',
    'Similar polygons: area ratio = (side ratio)²',
    'Square + inner equilateral △: ∠MDC = 15°; outer: 75°',
    'Trapezium diagonals: AO : OC = AB : DC; total = (√△AOB + √△COD)²',
    'Parallelogram: △ on same base = ½; P inside: △APB + △CPD = ½',
    'Regular polygon vertex angle = (arc sides) × 180°/n',
  ],
};

export default { id: 'quadri', icon: '▱', en: 'Quadrilaterals & Polygons', bn: 'চতুর্ভুজ ও বহুভুজ', color: '#9a3412', types, lessons, calcs, notes };
