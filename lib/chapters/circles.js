import { ri, pick, gcd, fmt as f, mk as mk0, mkS as mkS0, shuffle } from '../util.js';
// Round 5: explain helper. The ✅ line carries §A§, replaced by the question's exact ans string after mk/mkS formats it.
const fixA = (q) => (q.explain ? { ...q, explain: q.explain.map((l) => l.replace('§A§', q.ans)) } : q);
const mk = (o) => fixA(mk0(o));
const mkS = (o) => fixA(mkS0(o));
// g: given, f: find, r: rule + why, s: steps (with reasons), a: optional note after answer, c: check, m: common mistake, q: optional shortcut
const EX = (o) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${o.g}`,
  `🎯 আমাদের বের করতে হবে: ${o.f}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${o.r}`,
  ...o.s.map((x, i) => `✏️ ধাপ ${i + 1}: ${x}`),
  `✅ উত্তর: §A§${o.a ? ` (${o.a})` : ''}`,
  `🔍 মিলিয়ে দেখি: ${o.c}`,
  `⚠️ সাধারণ ভুল: ${o.m}`,
  ...(o.q ? [`⚡ দ্রুত উপায়: ${o.q}`] : []),
];
import { svg, fit, polar, line, poly, path, circle, dot, text, centroid, seglabel, angle, right, ticks } from '../fig.js';

const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const trip = (max = 65) => {
  let t, k;
  do { t = pick(TRIP); k = ri(1, 6); } while (t[2] * k > max);
  if (Math.random() < 0.5) t = [t[1], t[0], t[2]];
  return t.map((v) => v * k);
};
const sur = (c, q, u = ' cm') => (q === 1 ? `${f(c)}${u}` : `${c === 1 ? '' : f(c)}√${q}${u}`);
// legs of integer right triangles grouped by hypotenuse: R -> [[x, y], ...]
const LEGS = {};
for (let R = 5; R <= 65; R++) for (let x = 1; x < R; x++) {
  const y = Math.round(Math.sqrt(R * R - x * x));
  if (y > 0 && x * x + y * y === R * R) (LEGS[R] = LEGS[R] || []).push([x, y]);
}
const RS = Object.keys(LEGS).map(Number);
// for half common chord h: list of [d, r] with d² + h² = r²
const HC = {};
for (let h = 3; h <= 40; h++) for (let d = 1; d <= 60; d++) {
  const r = Math.round(Math.sqrt(d * d + h * h));
  if (r * r === d * d + h * h) (HC[h] = HC[h] || []).push([d, r]);
}
const HS = Object.keys(HC).map(Number).filter((h) => HC[h].length >= 2);

// ---------- figure kit (lib/fig.js) wrappers: everything drawn from the question's own numbers ----------
const rd = (n) => Math.round(n * 10) / 10;
const pol = (deg, r = 1, C = [0, 0]) => polar(C, r, deg);
const SUB = (n) => (/^[A-Z][123]$/.test(n) ? n[0] + '₀₁₂₃'[+n[1]] : n);
const xsect = (P1, P2, P3, P4) => {
  const d = (P1[0] - P2[0]) * (P3[1] - P4[1]) - (P1[1] - P2[1]) * (P3[0] - P4[0]);
  const a = P1[0] * P2[1] - P1[1] * P2[0], b = P3[0] * P4[1] - P3[1] * P4[0];
  return [(a * (P3[0] - P4[0]) - (P1[0] - P2[0]) * b) / d, (a * (P3[1] - P4[1]) - (P1[1] - P2[1]) * b) / d];
};
const arcP = (C, r, a1, a2, n = 28) => Array.from({ length: n + 1 }, (_, i) => pol(a1 + ((a2 - a1) * i) / n, r, C));
// four points on the unit circle from consecutive arcs (degrees, counter-clockwise)
const onC = (names, arcs, s0 = 110) => {
  const o = {};
  let a = s0;
  names.forEach((n, i) => { o[n] = pol(a); a += arcs[i] || 0; });
  return o;
};
// arcs AB, BC, CD, DA of a cyclic quadrilateral with given ∠A and ∠B
const cycArcs = (A, B) => {
  const lo = Math.max(8, 2 * A + 2 * B - 352), hi = Math.min(2 * A, 2 * B) - 8, c = (lo + hi) / 2;
  return [360 - 2 * A - 2 * B + c, 2 * A - c, c, 2 * B - c];
};
/**
 * Declarative figure: pts in math coords (y up). Entries refer to points by name or by raw [x, y].
 * circles [c, r, opt], segs [a, b, opt], arcs [c, r, a1, a2, opt], fills [[names|pts...] | fn(S)], rights [v, a, b],
 * angs [v, a, b, label, opt], ticks [a, b, n], labs [a, b, text, awayPoint?], names: 'A' | [p, text?, dx, dy, anchor], caps [text].
 */
function cfig(o) {
  const ex = [...(o.extra || [])];
  const P0 = (n) => (typeof n === 'string' ? o.pts[n] : n);
  for (const [c, r] of o.circles || []) { const C = P0(c); ex.push([C[0] - r, C[1] - r], [C[0] + r, C[1] + r]); }
  const S = fit(o.pts, { extra: ex, pad: o.pad || 36 });
  const k0 = Object.keys(o.pts)[0], p0 = o.pts[k0], s0 = S[k0];
  const m = (p) => [rd(s0[0] + (p[0] - p0[0]) * S.k), rd(s0[1] - (p[1] - p0[1]) * S.k)];
  const P = (n) => (typeof n === 'string' ? S[n] : m(n));
  const ctr = o.ctr ? P(o.ctr) : centroid(Object.keys(o.pts).map((n) => S[n]));
  const q = (s) => /\?/.test(String(s));
  const b = [];
  for (const f of o.fills || []) b.push(poly(typeof f === 'function' ? f(m) : f.map(P), { fill: true, w: 0.01 }));
  for (const [c, r, op = {}] of o.circles || []) b.push(circle(P(c), r * S.k, op));
  for (const [c, r, a1, a2, op = {}] of o.arcs || []) b.push(path(arcP(P0(c), r, a1, a2).map(m), op));
  for (const [a, c, op = {}] of o.segs || []) b.push(line(P(a), P(c), op));
  for (const [v, a, c] of o.rights || []) b.push(right(P(v), P(a), P(c)));
  for (const [v, a, c, s, op = {}] of o.angs || []) b.push(angle(P(v), P(a), P(c), s, op));
  for (const [a, c, n = 1] of o.ticks || []) b.push(ticks(P(a), P(c), n));
  for (const d of o.dots || []) b.push(dot(P(d)));
  for (const [a, c, s, away] of o.labs || []) if (s !== '' && s != null) b.push(seglabel(P(a), P(c), s, { away: away ? P(away) : ctr, accent: q(s) }));
  for (const n of o.names || []) {
    if (typeof n === 'string') b.push(text(vl(S[n], ctr), SUB(n), { bold: true }));
    else { const [p, s = p, dx = 0, dy = 0, anchor] = n; b.push(text(P(p), typeof s === 'string' && s.length <= 2 ? SUB(s) : s, { dx, dy, anchor, bold: true, accent: q(s) })); }
  }
  (o.caps || []).forEach((s, i) => b.push(text([10, i ? 244 : 16], s, { anchor: 'start', accent: q(s), size: 14 })));
  return svg(b, o.label || 'বৃত্তের চিত্র');
}
const vl = (P, c, d = 15) => { const vx = P[0] - c[0], vy = P[1] - c[1], L = Math.hypot(vx, vy) || 1; return [P[0] + (vx / L) * d, P[1] + (vy / L) * d]; };
const dg = (v) => `${f(v)}°`;
const NO = ['O', 'O', -12, -11];

const FIG = {
  // chord AB at distance d from centre O (radius r)
  chord({ r, d, rl = '', dl = '', cl = '', dia = false, caps = [] }) {
    const h = Math.sqrt(r * r - d * d);
    return cfig({
      pts: { O: [0, 0], A: [-h, -d], B: [h, -d], M: [0, -d] }, circles: [['O', r]], ctr: 'O',
      segs: [['A', 'B', { accent: true }], ['O', 'M', { w: 1.8, dash: true }], ['O', 'B', { w: 2 }], ...(dia ? [[[-r, 0], [r, 0], { w: 1.6, dash: true }]] : [])],
      rights: [['M', 'B', 'O']], dots: ['O'],
      labs: [['O', 'B', rl, 'A'], ['O', 'M', dl, 'B'], ['A', 'M', cl, [0, -2 * r]], ...(dia ? [[[-r, 0], 'O', '?', 'M']] : [])],
      names: [NO, 'A', 'B', 'M'], caps, label: 'বৃত্তে জ্যা AB, কেন্দ্র O থেকে লম্ব OM',
    });
  },
  concen({ R, r, Rl = '', rl = '', cl = '', ring = false }) {
    const h = Math.sqrt(R * R - r * r);
    const ann = (m) => [...arcP([0, 0], R, 0, 360, 48), ...arcP([0, 0], r, 360, 0, 40)].map(m);
    return cfig({
      pts: { O: [0, 0], A: [-h, -r], B: [h, -r], M: [0, -r] }, circles: [['O', R], ['O', r, { w: 2 }]], ctr: 'O', fills: ring ? [ann] : [],
      segs: [['A', 'B', { accent: true }], ['O', 'M', { w: 1.8 }], ['O', 'B', { w: 1.8, dash: true }]], rights: [['M', 'B', 'O']], dots: ['O'],
      labs: [['O', 'B', Rl, 'A'], ['O', 'M', rl, 'B'], ['A', 'M', cl, [0, -2 * R]]], names: [NO, 'A', 'B', 'M'],
      caps: ring ? ['Ring area = ?'] : [], label: 'এককেন্দ্রিক দুই বৃত্ত, বড় বৃত্তের জ্যা ছোট বৃত্তকে M বিন্দুতে স্পর্শ করে',
    });
  },
  parch({ R, h1, h2, d1, d2, same }) {
    const y1 = -d1, y2 = same ? -d2 : d2, gx = -Math.min(h1, h2) * 0.35;
    return cfig({
      pts: { O: [0, 0], A: [-h1, y1], B: [h1, y1], C: [-h2, y2], D: [h2, y2] }, circles: [['O', R]], ctr: 'O',
      segs: [['A', 'B', { accent: true }], ['C', 'D', { accent: true }], ['O', 'B', { w: 1.6 }], [[gx, y1], [gx, y2], { w: 1.6, dash: true }]], dots: ['O'],
      labs: [['O', 'B', `${R}`, 'A'], [[gx, y1], [gx, y2], '?', 'B']],
      names: [NO, ['B', `${2 * h1}`, 8, 0, 'start'], ['D', `${2 * h2}`, 8, 0, 'start']], label: 'বৃত্তে দুই সমান্তরাল জ্যা',
    });
  },
  // chord AB subtending th at centre, C on major/minor arc
  arc({ th, side = 'major', lo = '', lc = '', oab = '', ab = '', oa = '', chord = true, radii = true, noC = false }) {
    if (noC) return cfig({ pts: { O: [0, 0], A: pol(270 - th / 2), B: pol(270 + th / 2) }, circles: [['O', 1]], ctr: 'O', segs: [['O', 'A', { w: 2 }], ['O', 'B', { w: 2 }], ['A', 'B', { accent: true }]], dots: ['O'], angs: [lo && ['O', 'A', 'B', lo], oab && ['A', 'O', 'B', oab, { r: 20 }]].filter(Boolean), labs: [['A', 'B', ab, 'O'], ['O', 'A', oa, 'B']], names: [NO, 'A', 'B'], label: 'কেন্দ্র O, জ্যা AB' });
    const C = side === 'major' ? pol(115) : pol(270 + th / 6);
    return cfig({
      pts: { O: [0, 0], A: pol(270 - th / 2), B: pol(270 + th / 2), C }, circles: [['O', 1]], ctr: 'O',
      segs: [...(radii ? [['O', 'A', { w: 2 }], ['O', 'B', { w: 2 }]] : []), ['C', 'A', { w: 2 }], ['C', 'B', { w: 2 }], ...(chord ? [['A', 'B', { accent: true }]] : [])],
      angs: [lo && ['O', 'A', 'B', lo], lc && ['C', 'A', 'B', lc], oab && ['A', 'O', 'B', oab, { r: 20 }]].filter(Boolean), dots: ['O'],
      labs: [['A', 'B', ab, side === 'minor' ? 'C' : 'O'], ['O', 'A', oa, 'B']], names: [NO, 'A', 'B', 'C'], label: 'বৃত্তে জ্যা AB, কেন্দ্র O ও পরিধির বিন্দু C',
    });
  },
  semi({ a, la = '', lb = '', cap = '' }) {
    return cfig({
      pts: { A: [-1, 0], B: [1, 0], O: [0, 0], C: pol(2 * a) }, circles: [['O', 1]], ctr: 'O',
      segs: [['A', 'B', { accent: true }], ['A', 'C', { w: 2 }], ['B', 'C', { w: 2 }]], rights: [['C', 'A', 'B']], dots: ['O'],
      angs: [la && ['A', 'C', 'B', la], lb && ['B', 'C', 'A', lb]].filter(Boolean), names: ['A', 'B', 'C', ['O', 'O', 0, 14]], caps: cap ? [cap] : [],
      label: 'ব্যাস AB-র উপর অর্ধবৃত্তস্থ কোণ ACB',
    });
  },
  // generic four points on a circle + diagonals meeting at P
  four({ arcs, segs, angs = [], ticks: tk = [], P = false, names = ['A', 'B', 'C', 'D'], ext = null, caps = [], O = false, s0 = 110, marks = [] }) {
    const pts = onC(names, arcs, s0);
    if (P) pts.P = typeof P === 'function' ? P(pts) : xsect(pts[names[0]], pts[names[2]], pts[names[1]], pts[names[3]]);
    if (ext) pts[ext[2]] = [pts[ext[1]][0] + (pts[ext[1]][0] - pts[ext[0]][0]) * 0.5, pts[ext[1]][1] + (pts[ext[1]][1] - pts[ext[0]][1]) * 0.5];
    if (O) pts.O = [0, 0];
    const nm = Object.keys(pts).filter((n) => n !== 'O' && !(P && n === 'P'));
    return cfig({
      pts, circles: [[[0, 0], 1]], ctr: [0, 0], segs: segs.map((s) => [s[0], s[1], s[2] || { w: 2 }]), angs, ticks: tk, dots: O ? ['O'] : [],
      extra: marks.map(([a1, a2]) => pol((a1 + a2) / 2, 1.25)), arcs: marks.map(([a1, a2]) => [[0, 0], 1, a1, a2, { accent: true, w: 4.5 }]),
      names: [...nm, ...(P ? [['P', 'P', 0, -14]] : []), ...(O ? [['O', 'O', -12, 12]] : []), ...marks.map(([a1, a2, s]) => [pol((a1 + a2) / 2, 1.16), s, 0, 0])], caps, label: 'বৃত্তের উপর চারটি বিন্দু',
    });
  },
  tangent({ r, d, rl = '', tl = '', dl = '', aP = '', aO = '', P = 'P', T = 'T' }) {
    const t = Math.sqrt(d * d - r * r);
    return cfig({
      pts: { O: [0, 0], [P]: [d, 0], [T]: [(r * r) / d, (r * t) / d] }, circles: [['O', r]], ctr: [d / 2, -r],
      segs: [['O', T, { w: 2 }], [T, P, { accent: true }], ['O', P, { w: 1.8, dash: true }]], rights: [[T, 'O', P]], dots: ['O', P],
      angs: [aP && [P, T, 'O', aP, { r: 30 }], aO && ['O', T, P, aO]].filter(Boolean),
      labs: [['O', T, rl, P], [T, P, tl, 'O'], ['O', P, dl, T]], names: [['O', 'O', -14, 0], [P, P, 12, 0], [T, T, 0, -14]], label: 'বহিঃস্থ বিন্দু থেকে বৃত্তে স্পর্শক',
    });
  },
  plain({ r, kind = 'r', lab = '', caps = [], sector = 0 }) {
    const E = kind === 'd' ? [-r, 0] : pol(25, r);
    return cfig({
      pts: { O: [0, 0], X: [r, 0], E }, circles: [['O', r, sector ? {} : { fill: true }]], ctr: [0, -r], fills: [],
      segs: [[kind === 'd' ? 'X' : 'O', 'E', { accent: true, w: 2.2 }]], dots: ['O'], labs: [[kind === 'd' ? 'X' : 'O', 'E', lab, [0, -r]]],
      names: [['O', 'O', -4, 14]], caps, label: 'বৃত্ত ও তার ব্যাসার্ধ',
    });
  },
  // two circles: centres O1(0,0) radius R and O2(d,0) radius r
  two({ R, r, d, Rl = '', rl = '', dl = '', tan = null, tl = '', chord = false, cl = '', caps = [], tan2 = null, tl2 = '' }) {
    const pts = { O1: [0, 0], O2: [d, 0] };
    const segs = [], rights = [], labs = [], more = {};
    const addTan = (kind, lab, sgn) => {
      const n = kind === 'direct' ? 'T' : 'U', c = kind === 'direct' ? (R - r) / d : (R + r) / d, a = (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI * sgn;
      more[n + '1'] = pol(a, R); more[n + '2'] = kind === 'direct' ? pol(a, r, [d, 0]) : pol(a + 180, r, [d, 0]);
      segs.push([n + '1', n + '2', { accent: true }], ['O1', n + '1', { w: 1.6 }], ['O2', n + '2', { w: 1.6 }]);
      rights.push([n + '1', 'O1', n + '2'], [n + '2', 'O2', n + '1']);
      labs.push([n + '1', n + '2', lab, kind === 'direct' ? [d / 2, 0] : 'O2']);
    };
    if (tan) addTan(tan, tl, 1);
    if (tan2) addTan(tan2, tl2, -1);
    if (chord) { const x = (d * d + R * R - r * r) / (2 * d), h = Math.sqrt(Math.max(0, R * R - x * x)); more.P = [x, h]; more.Q = [x, -h]; segs.push(['P', 'Q', { accent: true }], ['O1', 'P', { w: 1.6 }], ['O2', 'P', { w: 1.6 }]); labs.push(['P', [x, 0], cl, 'O2']); more.X = [x, 0]; }
    Object.assign(pts, more);
    const rA = pol(tan || chord ? 215 : 125, R), rB = pol(tan || chord ? -35 : 55, r, [d, 0]);
    if (Rl) { segs.push(['O1', rA, { w: 1.6 }]); labs.push(['O1', rA, Rl, [d, 0]]); }
    if (rl) { segs.push(['O2', rB, { w: 1.6 }]); labs.push(['O2', rB, rl, [0, 0]]); }
    if (d > 0) { segs.push(['O1', 'O2', { w: 1.6, dash: true }]); labs.push(['O1', chord ? 'X' : 'O2', dl, [d / 2, -R]]); }
    const nm = [['O1', 'O1', 0, 14], ...(d > 0 ? [['O2', 'O2', 0, 14]] : [])];
    if (chord) nm.push('P', 'Q');
    return cfig({ pts, circles: [['O1', R], ['O2', r]], ctr: [d / 2, 0], segs, rights, labs, dots: ['O1', 'O2'], names: nm, caps, label: 'দুটি বৃত্ত ও তাদের কেন্দ্র O₁, O₂' });
  },
  // three mutually touching circles with radii a, b, c (centres A, B, C)
  three({ a, b, c, mode = 'r', la = [], caps = [], shade = false, rt = false }) {
    const AB = a + b, BC = b + c, CA = c + a, x = (CA * CA - BC * BC + AB * AB) / (2 * AB);
    const A = [0, 0], B = [AB, 0], C = [x, Math.sqrt(Math.max(0, CA * CA - x * x))];
    const dir = (P, Q) => (Math.atan2(Q[1] - P[1], Q[0] - P[0]) * 180) / Math.PI;
    const tp = (P, Q, r) => pol(dir(P, Q), r, P);
    const pts = { A, B, C, X: tp(A, B, a), Y: tp(B, C, b), Z: tp(C, A, c) };
    const short = (P, r, Q1, Q2) => { let a1 = dir(P, Q1), a2 = dir(P, Q2); while (a2 - a1 > 180) a2 -= 360; while (a1 - a2 > 180) a2 += 360; return arcP(P, r, a1, a2, 16); };
    const reg = (m) => [...short(A, a, B, C), ...short(C, c, A, B), ...short(B, b, C, A)].map(m);
    const L = mode === 'r' ? [['A', 'X', la[0] ?? `${a}`, 'C'], ['X', 'B', la[1] ?? `${b}`, 'C'], ['B', 'Y', la[2] ?? `${b}`, 'A'], ['Y', 'C', la[3] ?? `${c}`, 'A'], ['C', 'Z', la[4] ?? `${c}`, 'B'], ['Z', 'A', la[5] ?? `${a}`, 'B']] : [['A', 'B', `${AB}`, 'C'], ['B', 'C', `${BC}`, 'A'], ['C', 'A', `${CA}`, 'B']];
    return cfig({
      pts, circles: [['A', a], ['B', b], ['C', c]], ctr: centroidM([A, B, C]), fills: shade ? [reg] : [],
      segs: [['A', 'B', { w: 1.6, dash: true }], ['B', 'C', { w: 1.6, dash: true }], ['C', 'A', { w: 1.6, dash: true }]], dots: ['A', 'B', 'C'],
      rights: rt ? [['C', 'A', 'B']] : [], labs: shade ? [] : L, names: shade ? [] : [['A', 'A', -4, 14], ['B', 'B', 4, 14], ['C', 'C', 0, -14]], caps, label: 'পরস্পরকে স্পর্শকারী তিনটি বৃত্ত',
    });
  },
  // external point P (on +x axis), circle radius R; secants [{a, b, n:['A','B'], s:+1}], tangent side ts
  sec({ R, D, secs = [], ts = 0, T = 'T', labs = [], caps = [] }) {
    const pts = { O: [0, 0], P: [D, 0] }, segs = [];
    for (const s of secs) {
      const h = Math.sqrt(Math.max(0, R * R - ((s.b - s.a) / 2) ** 2)), ph = Math.asin(Math.min(1, h / D)), u = [-Math.cos(ph), s.s * Math.sin(ph)];
      pts[s.n[0]] = [D + s.a * u[0], s.a * u[1]]; pts[s.n[1]] = [D + s.b * u[0], s.b * u[1]];
      segs.push(['P', s.n[1], { w: 2 }], [s.n[0], s.n[1], { accent: true }]);
    }
    if (ts) { const t = Math.sqrt(D * D - R * R); pts[T] = [(R * R) / D, (ts * R * t) / D]; segs.push(['P', T, { accent: true }], ['O', T, { w: 1.5, dash: true }]); }
    return cfig({
      pts, circles: [['O', R]], ctr: 'O', segs: [...segs, ['O', 'P', { w: 1.3, dash: true }]], dots: ['O', 'P'], rights: ts ? [[T, 'O', 'P']] : [], labs,
      names: [['O', 'O', -12, 0], ['P', 'P', 12, 0], ...Object.keys(pts).filter((n) => n !== 'O' && n !== 'P')], caps, label: 'বহিঃস্থ বিন্দু P থেকে ছেদক ও স্পর্শক',
    });
  },
  // chords AB, CD through inner point P with PA=a, PB=b, PC=c, PD=d
  inner({ a, b, c, d, la = [a, b, c, d], right: rt = false, caps = [] }) {
    const e = Math.max(Math.abs(a - b), Math.abs(c - d)) / 2 + 0.3 * Math.sqrt(a * b), R = Math.sqrt(a * b + e * e), Pm = [e, 0];
    const chord = (p, q, sg) => {
      const h = Math.sqrt(Math.max(0, e * e - ((p - q) / 2) ** 2)), ph = Math.asin(Math.min(1, h / e)), u = [Math.cos(ph), sg * Math.sin(ph)];
      const B2 = e * u[0], disc = Math.sqrt(B2 * B2 + p * q), t1 = -B2 + disc, t2 = -B2 - disc;
      const [tp, tq] = Math.abs(Math.abs(t2) - p) < Math.abs(Math.abs(t1) - p) ? [t2, t1] : [t1, t2];
      return [[e + tp * u[0], tp * u[1]], [e + tq * u[0], tq * u[1]]];
    };
    const [A, B] = chord(a, b, 1), [C, D] = chord(c, d, -1);
    return cfig({
      pts: { A, B, C, D, P: Pm }, circles: [[[0, 0], R]], ctr: [0, 0], segs: [['A', 'B', { accent: true }], ['C', 'D', { w: 2.2 }]], dots: ['P'],
      labs: [['P', 'A', `${la[0]}`, 'C'], ['P', 'B', `${la[1]}`, 'D'], ['P', 'C', `${la[2]}`, 'B'], ['P', 'D', `${la[3]}`, 'A']].filter((x) => x[2] !== ''),
      names: ['A', 'B', 'C', 'D', ['P', 'P', 0, -14]], rights: rt ? [['P', 'A', 'C']] : [], caps, label: 'বৃত্তের ভেতরে দুই জ্যা AB ও CD, P বিন্দুতে ছেদ',
    });
  },
  // perpendicular chords: P(p, q), horizontal chord half u, vertical chord half v
  perp({ p, q, u, v, la, caps = [], R = '' }) {
    const pts = { A: [u, q], B: [-u, q], C: [p, v], D: [p, -v], P: [p, q], O: [0, 0] };
    return cfig({
      pts, circles: [['O', Math.hypot(u, q)]], ctr: 'O', segs: [['A', 'B', { accent: true }], ['C', 'D', { w: 2.2 }], ...(R ? [['O', 'A', { w: 1.6, dash: true }]] : [])], dots: ['P', 'O'],
      rights: [['P', 'A', 'C']], labs: [['P', 'A', la[0], 'D'], ['P', 'B', la[1], 'C'], ['P', 'C', la[2], 'A'], ['P', 'D', la[3], 'B'], ...(R ? [['O', 'A', R, 'P']] : [])],
      names: ['A', 'B', 'C', 'D', ['P', 'P', -10, -12], ['O', 'O', -12, 12]], caps, label: 'বৃত্তে পরস্পর লম্ব দুই জ্যা AB ও CD',
    });
  },
  // tangents PA, PB from P with angle x at P (radius 1) or with given r, D
  twoTan({ x, r = 1, D, pn = 'P', an = ['A', 'B'], aP = '', aO = '', aA = '', aOA = '', aC = '', chord = false, third = false, quad = false, labs = [], caps = [], OP = false }) {
    const [A, B] = an;
    if (D == null) D = r / Math.sin((x * Math.PI) / 360);
    const al = (Math.acos(r / D) * 180) / Math.PI;
    const pts = { O: [0, 0], [pn]: [D, 0], [A]: pol(al, r), [B]: pol(-al, r) };
    const segs = [[pn, A, { accent: true }], [pn, B, { accent: true }], ['O', A, { w: 1.8 }], ['O', B, { w: 1.8 }]];
    if (chord) segs.push([A, B, { w: 2 }]);
    if (OP) segs.push(['O', pn, { w: 1.4, dash: true }]);
    if (aC) { pts.C = pol(180, r); segs.push(['C', A, { w: 1.8 }], ['C', B, { w: 1.8 }]); }
    if (third) { pts.Q = [r, 0]; pts.R = xsect(pts[pn], pts[A], [r, 0], [r, 1]); pts.S = xsect(pts[pn], pts[B], [r, 0], [r, 1]); segs.push(['R', 'S', { w: 2.2 }]); }
    return cfig({
      pts, circles: [['O', r]], ctr: 'O', fills: quad ? [['O', A, pn, B]] : [], segs, rights: [[A, 'O', pn], [B, 'O', pn]], dots: ['O'],
      angs: [aP && [pn, A, B, aP, { r: 26 }], aO && ['O', A, B, aO, { r: 18 }], aA && [A, pn, B, aA, { r: 20 }], aOA && [A, 'O', B, aOA, { r: 30 }], aC && ['C', A, B, aC]].filter(Boolean),
      labs, names: [['O', 'O', -14, 0], [pn, pn, 12, 0], A, B, ...(aC ? ['C'] : []), ...(third ? [['Q', 'Q', 10, 0], 'R', 'S'] : [])], caps, label: 'বহিঃস্থ বিন্দু থেকে বৃত্তে দুটি স্পর্শক',
    });
  },
  altseg({ x, side, lq = '', lc = '' }) {
    const C = side === 'major' ? pol(90 + x) : pol(270 + x);
    return cfig({
      pts: { A: [0, -1], B: pol(270 + 2 * x), C, P: [-1.75, -1], Q: [1.75, -1] }, circles: [[[0, 0], 1]], ctr: [0, 0],
      segs: [['P', 'Q', { w: 2.2 }], ['A', 'B', { accent: true }], ['C', 'A', { w: 2 }], ['C', 'B', { w: 2 }]],
      angs: [lq && ['A', 'B', 'Q', lq, { r: 30 }], lc && ['C', 'A', 'B', lc]].filter(Boolean), names: [['A', 'A', 0, 15], 'B', 'C', ['P', 'P', 0, 15], ['Q', 'Q', 0, 15]],
      label: 'A বিন্দুতে স্পর্শক PQ ও জ্যা AB',
    });
  },
  sector({ r, th, rl = `${r}`, tl = '', al = '', caps = [] }) {
    const a1 = 90 - th / 2, a2 = 90 + th / 2, arc = arcP([0, 0], r, a1, a2, 40);
    const pts = { O: [0, 0], A: pol(a2, r), B: pol(a1, r) };
    const big = th >= 180, mark = big ? arcP([0, 0], r * 0.22, a1, a2, 30) : null;
    return cfig({
      pts, extra: [...arc, pol(90, r * 1.15)], ctr: [0, -r], fills: [(m) => [[0, 0], ...arc].map(m)],
      arcs: [[[0, 0], r, a1, a2, { accent: true, w: 3.5 }], ...(big ? [[[0, 0], r * 0.22, a1, a2, { accent: true, w: 2 }]] : [])], segs: [['O', 'A', { w: 2 }], ['O', 'B', { w: 2 }]],
      angs: !big && tl ? [['O', 'B', 'A', tl, { r: 22 }]] : [], labs: [['O', 'B', rl, 'A']],
      names: [['O', 'O', 0, big ? -14 : 14], ...(al ? [[pol(90, r * 1.09), al, 0, 0]] : []), ...(big && tl ? [[pol(90, r * 0.36), tl, 0, 0]] : [])], caps, label: 'বৃত্তকলা (sector)',
      dots: mark ? [] : [],
    });
  },
  incirc({ a, b, c, ask }) {
    const x = (c * c - b * b + a * a) / (2 * a), A = [x, Math.sqrt(c * c - x * x)], B = [0, 0], C = [a, 0], s = (a + b + c) / 2;
    const I = [(a * A[0] + b * B[0] + c * C[0]) / (2 * s), (a * A[1] + b * B[1] + c * C[1]) / (2 * s)], rr = I[1];
    const at = (P, Q, t) => { const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [P[0] + ((Q[0] - P[0]) * t) / L, P[1] + ((Q[1] - P[1]) * t) / L]; };
    const pts = { A, B, C, D: at(B, C, s - b), E: at(C, A, s - c), F: at(A, B, s - a) };
    const [p1, p2] = ask.split('');
    const M = [(pts[p1][0] + pts[p2][0]) / 2, (pts[p1][1] + pts[p2][1]) / 2];
    return cfig({
      pts, circles: [[I, rr, { w: 2 }]], ctr: I, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], [p1, p2, { accent: true, w: 4 }]], dots: ['D', 'E', 'F'],
      labs: [['B', 'C', `${a}`], ['C', 'A', `${b}`], ['A', 'B', `${c}`], [p1, p2, '?', [2 * M[0] - I[0], 2 * M[1] - I[1]]]], names: ['A', 'B', 'C', 'D', 'E', 'F'], label: 'ত্রিভুজের অন্তর্বৃত্ত',
    });
  },
  tquad({ AB, BC, CD }) {
    const lo = Math.max(0, BC - CD), hi = Math.min(AB, BC), y = lo < hi ? (lo + hi) / 2 : hi / 2;
    const t = [AB - y, y, BC - y, CD - BC + y];
    let L = 1e-3, H = 1e4;
    for (let i = 0; i < 80; i++) { const m = (L + H) / 2; t.reduce((s, v) => s + Math.atan(v / m), 0) > Math.PI ? (L = m) : (H = m); }
    const r = (L + H) / 2, th = t.map((v) => (Math.atan(v / r) * 180) / Math.PI), pts = {};
    let ang = -90 - th[0];
    ['A', 'B', 'C', 'D'].forEach((n, i) => { pts[n] = pol(ang, Math.hypot(r, t[i])); ang += th[i] + th[(i + 1) % 4]; });
    return cfig({
      pts, circles: [[[0, 0], r, { w: 2 }]], ctr: [0, 0], segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A', { accent: true }]],
      labs: [['A', 'B', `${AB}`], ['B', 'C', `${BC}`], ['C', 'D', `${CD}`], ['D', 'A', '?']], names: ['A', 'B', 'C', 'D'], label: 'চার বাহু স্পর্শ করা বৃত্তসহ চতুর্ভুজ ABCD',
    });
  },
  poly({ n, R, rot, lab = [], caps = [], incircle = false, fill = false, diag = '' }) {
    const pts = { O: [0, 0] }, names = 'ABCDEF'.slice(0, n).split('');
    names.forEach((nm, i) => { pts[nm] = pol(rot + (360 * i) / n, R); });
    const segs = names.map((nm, i) => [nm, names[(i + 1) % n], { w: 2.2 }]);
    if (diag) segs.push(['A', 'C', { w: 1.6, dash: true }]);
    return cfig({
      pts, circles: [['O', R], ...(incircle ? [['O', R * Math.cos(Math.PI / n), { w: 1.8, dash: true }]] : [])], ctr: 'O', fills: fill ? [names] : [], segs, dots: ['O'],
      labs: [...lab, ...(diag ? [['A', 'C', diag, 'B']] : [])], names: [...names, ['O', 'O', -12, -10]], caps, label: 'বৃত্তে অন্তর্লিখিত সুষম বহুভুজ',
    });
  },
};
FIG.cut = ({ a, b }) => {
  const dd = b * 0.8, R = Math.hypot(dd, a), r = Math.hypot(dd, b);
  return cfig({
    pts: { O: [0, 0], A: [-a, -dd], B: [a, -dd], C: [-b, -dd], D: [b, -dd], M: [0, -dd] }, circles: [['O', R], ['O', r, { w: 2 }]], ctr: 'O',
    segs: [['A', 'B', { accent: true }], ['O', 'M', { w: 1.6, dash: true }], ['O', 'B', { w: 1.5 }], ['O', 'D', { w: 1.5 }]], rights: [['M', 'B', 'O']], dots: ['O'],
    names: [NO, ['A', 'A', -6, 14], ['B', 'B', 6, 14], ['C', 'C', 0, 14], ['D', 'D', 0, 14]], caps: [`AB = ${2 * a}, CD = ${2 * b}`, 'R² − r² = ?'], label: 'একটি রেখা দুই এককেন্দ্রিক বৃত্তকে ছেদ করে',
  });
};
FIG.pqr = (r) => cfig({
  pts: { O: [0, 0], P: pol(150), Q: pol(90), R: pol(30) }, circles: [['O', 1]], ctr: 'O', dots: ['O'],
  segs: [['P', 'Q', { w: 2.2 }], ['Q', 'R', { w: 2.2 }], ['P', 'R', { accent: true }], ['O', 'P', { w: 1.5 }], ['O', 'Q', { w: 1.5 }], ['O', 'R', { w: 1.5 }]],
  ticks: [['P', 'Q'], ['Q', 'R']], labs: [['P', 'Q', `${r}`, 'O'], ['Q', 'R', `${r}`, 'O'], ['P', 'R', '?', 'Q'], ['O', 'R', `${r}`, 'P']], names: ['P', 'Q', 'R', ['O', 'O', 0, 14]], label: 'বৃত্তে PQ = QR = r',
});
FIG.rect = (l, b) => cfig({
  pts: { O: [0, 0], A: [-l / 2, -b / 2], B: [l / 2, -b / 2], C: [l / 2, b / 2], D: [-l / 2, b / 2] }, circles: [['O', Math.hypot(l, b) / 2]], ctr: 'O',
  segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['O', 'C', { accent: true }]], dots: ['O'], labs: [['A', 'B', `${l}`], ['B', 'C', `${b}`], ['O', 'C', '?', 'D']], names: ['A', 'B', 'C', 'D', ['O', 'O', 0, 14]], label: 'বৃত্তে অন্তর্লিখিত আয়তক্ষেত্র',
});
// tangent PT + secant PAB (PT² = PA·PB), and two secants (PA·PB = PC·PD), drawn to scale
const TS = (a, b, labs, caps = []) => { const R = Math.max((b - a) * 0.62, Math.sqrt(a * b) * 0.6); return FIG.sec({ R, D: Math.sqrt(R * R + a * b), secs: [{ a, b, n: ['A', 'B'], s: 1 }], ts: -1, labs, caps }); };
const TT = (a, b, c, d, labs, caps = []) => { const R = Math.max(b - a, d - c) * 0.62, D = Math.sqrt(R * R + a * b); return FIG.sec({ R, D, secs: [{ a, b, n: ['A', 'B'], s: 1 }, { a: c, b: d, n: ['C', 'D'], s: -1 }], labs, caps }); };
// shaded-region figures
FIG.shade = (mode, r, lab) => {
  if (mode === 'sq') {
    const corner = (cx, cy, a1) => (m) => [[cx * r, cy * r], ...arcP([0, 0], r, a1, a1 + 90, 14)].map(m);
    return cfig({
      pts: { A: [-r, -r], B: [r, -r], C: [r, r], D: [-r, r], O: [0, 0] }, circles: [['O', r, { w: 2 }]], ctr: 'O', fills: [corner(1, 1, 0), corner(-1, 1, 90), corner(-1, -1, 180), corner(1, -1, 270)],
      segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['O', [r, 0], { w: 1.6, dash: true }]], dots: ['O'], labs: [['O', [r, 0], lab, 'C']], names: ['A', 'B', 'C', 'D'], caps: ['', 'Shaded area = ?'], label: 'বর্গের ভেতরে বৃত্ত, কোণের অংশ ছায়াকৃত',
    });
  }
  if (mode === 'quarter') {
    const mid = (m) => [...arcP([0, 0], r, 0, 90, 14), ...arcP([0, 2 * r], r, 270, 360, 14), ...arcP([2 * r, 2 * r], r, 180, 270, 14), ...arcP([2 * r, 0], r, 90, 180, 14)].map(m);
    return cfig({
      pts: { A: [0, 0], B: [2 * r, 0], C: [2 * r, 2 * r], D: [0, 2 * r] }, ctr: [r, r], fills: [mid],
      arcs: [[[0, 0], r, 0, 90], [[2 * r, 0], r, 90, 180], [[2 * r, 2 * r], r, 180, 270], [[0, 2 * r], r, 270, 360]], segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']],
      labs: [['A', 'B', lab]], names: ['A', 'B', 'C', 'D'], caps: ['', 'Shaded area = ?'], label: 'বর্গের চার কোণে চারটি পাদবৃত্ত, মাঝের অংশ ছায়াকৃত',
    });
  }
  return cfig({
    pts: { O: [0, 0], A: pol(0, r), B: pol(90, r) }, circles: [['O', r]], ctr: 'O', fills: [(m) => arcP([0, 0], r, 0, 90, 24).map(m)],
    segs: [['O', 'A', { w: 2 }], ['O', 'B', { w: 2 }], ['A', 'B', { accent: true }]], rights: [['O', 'A', 'B']], dots: ['O'], labs: [['O', 'A', lab, 'B']], names: ['A', 'B', ['O', 'O', -12, -10]], caps: ['Segment area = ?'], label: 'বৃত্তাংশ (90° জ্যা ও ক্ষুদ্র চাপ)',
  });
};

const centroidM = (ps) => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

const types = [
  {
    id: 'chord', lvl: 1, bn: 'জ্যা ও কেন্দ্র থেকে দূরত্ব',
    gen() {
      const [d, h, r] = trip(), L = 2 * h, mode = pick(['len', 'dist', 'rad']);
      if (mode === 'len') return mk({
        en: `The radius of a circle is ${r} cm and a chord is at a distance of ${d} cm from the centre. Find the length of the chord.`,
        bn: `একটি বৃত্তের ব্যাসার্ধ ${r} সেমি এবং একটি জ্যা কেন্দ্র থেকে ${d} সেমি দূরে। জ্যা-এর দৈর্ঘ্য কত?`,
        ans: L, unit: ' cm', wrong: [h, 2 * d, 2 * (r - d)],
        steps: ['কেন্দ্র থেকে জ্যা-এর উপর লম্ব জ্যাকে সমান দুভাগে ভাগ করে', `অর্ধ-জ্যা² = r² − d² = ${r * r} − ${d * d} = ${h * h}`, `অর্ধ-জ্যা = ${h} সেমি`, `জ্যা = 2 × ${h} = ${L} সেমি`],
        fig: FIG.chord({ r, d, rl: `${r}`, dl: `${d}`, cl: 'AB = ?' }),
        trick: 'Triplet চেনো: (d, অর্ধ-জ্যা, r) = 3-4-5 / 5-12-13 / 8-15-17-এর গুণিতক — অর্ধ-জ্যা সরাসরি লিখে ×2।',
        explain: EX({
          g: `ব্যাসার্ধ r = ${r} cm, আর জ্যা AB কেন্দ্র O থেকে d = ${d} cm দূরে (মানে O থেকে AB-র উপর টানা লম্বের দৈর্ঘ্য ${d} cm)।`,
          f: `জ্যা AB-র পুরো দৈর্ঘ্য।`,
          r: `কেন্দ্র থেকে জ্যা-এর উপর লম্ব টানলে সেটা জ্যাকে ঠিক মাঝখানে কাটে। তখন O, লম্বের পাদবিন্দু M আর জ্যা-এর এক প্রান্ত A মিলে একটা সমকোণী ত্রিভুজ হয়, যার অতিভুজ OA = r। তাই Pythagoras: (half chord)² = r² − d², আর chord = 2 × half chord।`,
          s: [`সমকোণী △OMA-তে OA = ${r} (অতিভুজ, কারণ A বৃত্তের উপর), OM = ${d}, AM = অর্ধ-জ্যা।`,
            `AM² = OA² − OM² = ${r}² − ${d}² = ${r * r} − ${d * d} = ${h * h}।`,
            `AM = √${h * h} = ${h} cm — এটা জ্যা-এর শুধু অর্ধেক।`,
            `লম্ব জ্যাকে সমান দুভাগ করে, তাই AB = 2 × AM = 2 × ${h} = ${L} cm।`],
          c: `${d}² + ${h}² = ${d * d} + ${h * h} = ${r * r} = ${r}² ✓, তাই (${d}, ${h}, ${r}) একটা সঠিক Pythagoras triplet।`,
          m: `অর্ধ-জ্যা ${h} পেয়ে সেটাকেই উত্তর লেখা — ভুল, কারণ Pythagoras থেকে শুধু অর্ধেকটা আসে; শেষে 2 দিয়ে গুণ করতেই হবে।`,
          q: `(d, ?, r) = (${d}, ?, ${r}) — triplet চিনে অর্ধ-জ্যা ${h} সরাসরি লেখো, তারপর ×2।`,
        }),
      });
      if (mode === 'rad') return mk({
        en: `A chord of length ${L} cm is at a distance of ${d} cm from the centre of a circle. Find the diameter of the circle.`,
        bn: `একটি বৃত্তে ${L} সেমি দৈর্ঘ্যের জ্যা কেন্দ্র থেকে ${d} সেমি দূরে। বৃত্তের ব্যাস কত?`,
        ans: 2 * r, unit: ' cm', wrong: [r, L + d, 2 * (h + d)],
        steps: [`অর্ধ-জ্যা = ${h}`, `r² = ${h}² + ${d}² = ${h * h} + ${d * d} = ${r * r}`, `r = ${r}, ব্যাস = ${2 * r} সেমি`],
        fig: FIG.chord({ r, d, dl: `${d}`, cl: `AB = ${L}`, dia: true }),
        trick: '(অর্ধ-জ্যা, d) triplet-এর দুই বাহু — অতিভুজই r; শেষে ×2 করে ব্যাস।',
        explain: EX({
          g: `জ্যা AB = ${L} cm, আর কেন্দ্র O থেকে জ্যা-এর লম্ব দূরত্ব d = ${d} cm।`,
          f: `বৃত্তের ব্যাস (diameter = 2r)।`,
          r: `কেন্দ্র থেকে জ্যা-এর উপর লম্ব জ্যাকে সমান দুভাগ করে। তাই অর্ধ-জ্যা, লম্ব দূরত্ব আর ব্যাসার্ধ মিলে সমকোণী ত্রিভুজ, যার অতিভুজ r। Formula: r² = (half chord)² + d², diameter = 2r।`,
          s: [`অর্ধ-জ্যা = ${L} ÷ 2 = ${h} cm (লম্ব জ্যাকে মাঝখানে কাটে বলে)।`,
            `r² = ${h}² + ${d}² = ${h * h} + ${d * d} = ${r * r}।`,
            `r = √${r * r} = ${r} cm।`,
            `প্রশ্ন ব্যাস চেয়েছে, তাই ব্যাস = 2 × ${r} = ${2 * r} cm।`],
          c: `r = ${r} হলে √(${r}² − ${d}²) = √${h * h} = ${h}, আর 2 × ${h} = ${L} = প্রদত্ত জ্যা ✓।`,
          m: `r = ${r} বের করে থেমে যাওয়া — প্রশ্নে ব্যাস চাওয়া হয়েছে, তাই আরও ×2 করতে হবে। আবার পুরো জ্যা ${L} দিয়ে Pythagoras করলেও ভুল হয়।`,
        }),
      });
      return mk({
        en: `A chord of length ${L} cm is drawn in a circle of radius ${r} cm. Find the distance of the chord from the centre.`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তে ${L} সেমি দৈর্ঘ্যের একটি জ্যা আছে। কেন্দ্র থেকে জ্যা-এর দূরত্ব কত?`,
        ans: d, unit: ' cm', wrong: [r - h, h, d + 2],
        steps: [`অর্ধ-জ্যা = ${L}/2 = ${h} সেমি`, 'দূরত্ব² = r² − (অর্ধ-জ্যা)²', `= ${r * r} − ${h * h} = ${d * d}`, `দূরত্ব = ${d} সেমি`],
        fig: FIG.chord({ r, d, rl: `${r}`, dl: '?', cl: `AB = ${L}` }),
        trick: '(অর্ধ-জ্যা, r) জোড়া দেখে triplet-এর তৃতীয় সংখ্যাই দূরত্ব — বর্গ কষার দরকার নেই।',
        explain: EX({
          g: `ব্যাসার্ধ r = ${r} cm, জ্যা AB = ${L} cm।`,
          f: `কেন্দ্র O থেকে জ্যা AB-র লম্ব দূরত্ব d।`,
          r: `"দূরত্ব" মানে সবসময় লম্ব দূরত্ব। O থেকে AB-র উপর লম্ব OM টানলে M জ্যা-এর মধ্যবিন্দু হয়, আর △OMA সমকোণী (অতিভুজ OA = r)। তাই d² = r² − (half chord)²।`,
          s: [`অর্ধ-জ্যা AM = ${L} ÷ 2 = ${h} cm।`,
            `d² = OA² − AM² = ${r}² − ${h}² = ${r * r} − ${h * h} = ${d * d}।`,
            `d = √${d * d} = ${d} cm।`],
          c: `${d}² + ${h}² = ${d * d + h * h} = ${r}² ✓।`,
          m: `r − অর্ধ-জ্যা = ${r} − ${h} বিয়োগ করে দেওয়া — দৈর্ঘ্য সরাসরি বিয়োগ হয় না, বর্গের বিয়োগ (Pythagoras) করতে হয়। পুরো জ্যা ${L} বসালেও ভুল আসে।`,
          q: `(${h}, ?, ${r}) triplet-এর বাকি সংখ্যাটাই d = ${d}।`,
        }),
      });
    },
  },
  {
    id: 'centre', lvl: 1, bn: 'কেন্দ্রস্থ ও পরিধিস্থ কোণ',
    gen() {
      const t = ri(20, 85), mode = pick(['c2a', 'a2c', 'minor']);
      if (mode === 'c2a') return mk({
        en: `In a circle with centre O, ∠ACB = ${t}°, where C is a point on the circle. Find ∠AOB.`,
        bn: `O কেন্দ্রবিশিষ্ট বৃত্তে C বৃত্তের উপর একটি বিন্দু এবং ∠ACB = ${t}°। ∠AOB কত?`,
        ans: 2 * t, unit: '°', wrong: [t, 180 - t, 180 - 2 * t],
        steps: ['একই চাপের উপর কেন্দ্রস্থ কোণ = পরিধিস্থ কোণের দ্বিগুণ', '∠AOB = 2 × ∠ACB', `= 2 × ${t}° = ${2 * t}°`],
        fig: FIG.arc({ th: 2 * t, lo: '?', lc: dg(t), chord: false }),
        trick: 'কেন্দ্রে বড়, পরিধিতে ছোট — "কেন্দ্র দ্বিগুণ"।',
        explain: EX({
          g: `C বৃত্তের উপর একটি বিন্দু, আর পরিধিস্থ কোণ ∠ACB = ${t}° (চাপ AB-কে C থেকে দেখা কোণ)।`,
          f: `কেন্দ্রস্থ কোণ ∠AOB (একই চাপ AB-কে কেন্দ্র O থেকে দেখা কোণ)।`,
          r: `একই চাপের উপর কেন্দ্রস্থ কোণ পরিধিস্থ কোণের দ্বিগুণ: ∠AOB = 2 × ∠ACB। কারণ: OC যোগ করলে OA = OC আর OB = OC (সব ব্যাসার্ধ), তাই দুটো সমদ্বিবাহু ত্রিভুজ হয়, আর তাদের বহিঃস্থ কোণ যোগ করলে O-তে ঠিক দ্বিগুণ কোণ পাওয়া যায়।`,
          s: [`∠ACB আর ∠AOB দুটোই একই চাপ AB-র উপর দাঁড়িয়ে আছে, তাই নিয়মটা খাটে।`,
            `∠AOB = 2 × ∠ACB = 2 × ${t}°।`,
            `2 × ${t} = ${2 * t}, তাই ∠AOB = ${2 * t}°।`],
          c: `উল্টো দিক থেকে: ${2 * t}° ÷ 2 = ${t}° = প্রদত্ত ∠ACB ✓।`,
          m: `কেন্দ্রস্থ কোণকেও ${t}° (সমান) ধরা, বা 180° − ${t}° = ${180 - t}° লেখা — ভুল। কেন্দ্র বিন্দুটা চাপের কাছে, তাই সেখান থেকে কোণ বড় দেখায় — ঠিক দ্বিগুণ।`,
        }),
      });
      const minor = mode === 'minor';
      return mk({
        en: `In a circle with centre O, ∠AOB = ${2 * t}°. Find ∠ACB, where C is a point on the ${minor ? 'minor' : 'major'} arc AB.`,
        bn: `O কেন্দ্রবিশিষ্ট বৃত্তে ∠AOB = ${2 * t}°। C ${minor ? 'ক্ষুদ্র' : 'বৃহৎ'} চাপ AB-র উপর একটি বিন্দু হলে ∠ACB কত?`,
        ans: minor ? 180 - t : t, unit: '°', wrong: [minor ? t : 180 - t, 2 * t, Math.abs(90 - t) || 45],
        steps: minor
          ? ['ক্ষুদ্র চাপের বিন্দু থেকে দেখা কোণ = বৃহৎ চাপের কোণের সম্পূরক', `বৃহৎ চাপে কোণ = ${2 * t}°/2 = ${t}°`, `∠ACB = 180° − ${t}° = ${180 - t}°`]
          : ['পরিধিস্থ কোণ = কেন্দ্রস্থ কোণের অর্ধেক', `∠ACB = ${2 * t}° ÷ 2`, `= ${t}°`],
        fig: FIG.arc({ th: 2 * t, side: minor ? 'minor' : 'major', lo: dg(2 * t), lc: '?', chord: false }),
        trick: 'C কোন চাপে আছে আগে দেখো: বৃহৎ চাপে θ/2, ক্ষুদ্র চাপে 180° − θ/2।',
        explain: EX({
          g: `কেন্দ্রস্থ কোণ ∠AOB = ${2 * t}°, আর C আছে ${minor ? 'ক্ষুদ্র (ছোট)' : 'বৃহৎ (বড়)'} চাপ AB-র উপর।`,
          f: `পরিধিস্থ কোণ ∠ACB।`,
          r: minor
            ? `C ছোট চাপে থাকলে ∠ACB দাঁড়ায় বড় চাপের উপর। বড় চাপের উপর পরিধিস্থ কোণ = ${2 * t}°/2, আর ACB-র সঙ্গে সেই বড় চাপের যেকোনো বিন্দু D নিলে ADBC একটা বৃত্তস্থ চতুর্ভুজ — বিপরীত কোণের যোগফল 180°। তাই ∠ACB = 180° − ∠AOB/2।`
            : `C বড় চাপে থাকলে ∠ACB আর ∠AOB একই ছোট চাপ AB-র উপর দাঁড়ায়। নিয়ম: পরিধিস্থ কোণ = কেন্দ্রস্থ কোণের অর্ধেক, ∠ACB = ∠AOB/2।`,
          s: minor
            ? [`প্রথমে বড় চাপের যেকোনো বিন্দু D থেকে কোণ: ∠ADB = ${2 * t}° ÷ 2 = ${t}°।`,
              `ADBC বৃত্তস্থ চতুর্ভুজ, তাই ∠ACB + ∠ADB = 180°।`,
              `∠ACB = 180° − ${t}° = ${180 - t}°।`]
            : [`∠ACB আর ∠AOB একই চাপ AB-র উপর, তাই ∠ACB = ∠AOB ÷ 2।`,
              `∠ACB = ${2 * t}° ÷ 2 = ${t}°।`,
              `C বড় চাপে, তাই আর কিছু বিয়োগ করতে হবে না।`],
          c: minor ? `C ছোট চাপে থাকলে কোণটা স্থূল (90°-এর বেশি) হবে — ${180 - t}° > 90° ✓।` : `C বড় চাপে থাকলে কোণ সূক্ষ্ম (90°-এর কম) — ${t}° < 90° ✓, আর 2 × ${t} = ${2 * t} ✓।`,
          m: minor ? `সরাসরি অর্ধেক ${t}° লেখা — এটা বড় চাপের বিন্দুর কোণ; C ছোট চাপে আছে, তাই 180° থেকে বিয়োগ করতে হবে।` : `180° − ${t}° = ${180 - t}° লেখা — এটা তখনই হত যদি C ছোট চাপে থাকত।`,
        }),
      });
    },
  },
  {
    id: 'semi', lvl: 1, bn: 'অর্ধবৃত্তস্থ কোণ ও একই বৃত্তাংশের কোণ',
    gen() {
      const mode = pick(['semi', 'ratio', 'seg', 'seg2']);
      if (mode === 'ratio') {
        const [p, q] = pick([[1, 2], [1, 3], [1, 5], [2, 3], [1, 4], [4, 5], [1, 8], [2, 7], [7, 8], [5, 13], [1, 9], [4, 11], [7, 11], [1, 14], [3, 7]]);
        const u = 90 / (p + q);
        if (!Number.isInteger(u * 2)) return this.gen();
        return mk({
          en: `AB is a diameter of a circle and C is a point on the circle. If ∠CAB : ∠CBA = ${p} : ${q}, find ∠CBA.`,
          bn: `AB বৃত্তের একটি ব্যাস এবং C বৃত্তের উপর একটি বিন্দু। ∠CAB : ∠CBA = ${p} : ${q} হলে ∠CBA কত?`,
          ans: q * u, unit: '°', wrong: [p * u, (180 * q) / (p + q), 90 - q * u / 2],
          steps: ['ব্যাসের উপর পরিধিস্থ কোণ ∠ACB = 90°', `বাকি দুই কোণের যোগফল = 90° = ${p + q} ভাগ`, `∠CBA = ${q} × ${f(u)}° = ${f(q * u)}°`],
          fig: FIG.semi({ a: p * u, la: `${p}k`, lb: `${q}k = ?` }),
          trick: 'দুই কোণ মিলে 90° — 90-কে p : q-তে ভাগ: ∠CBA = 90 × q/(p + q)।',
          explain: EX({
            g: `AB ব্যাস, C বৃত্তের উপর, আর ∠CAB : ∠CBA = ${p} : ${q}।`,
            f: `∠CBA।`,
            r: `অর্ধবৃত্তস্থ কোণ সবসময় 90°: ব্যাসের দুই প্রান্তকে বৃত্তের যেকোনো বিন্দুর সঙ্গে যোগ করলে সেখানে সমকোণ হয় (কেন্দ্রস্থ কোণ 180°, তার অর্ধেক 90°)। তাই △ABC-তে ∠C = 90°, আর বাকি দুই কোণের যোগফল 180° − 90° = 90°।`,
            s: [`∠ACB = 90° (ব্যাস AB-র উপর পরিধিস্থ কোণ)।`,
              `∠CAB + ∠CBA = 180° − 90° = 90°।`,
              `অনুপাত ${p} : ${q} মানে মোট ${p} + ${q} = ${p + q} ভাগ = 90°, তাই 1 ভাগ = 90 ÷ ${p + q} = ${f(u)}°।`,
              `∠CBA = ${q} ভাগ = ${q} × ${f(u)}° = ${f(q * u)}°।`],
            c: `∠CAB = ${p} × ${f(u)} = ${f(p * u)}°; ${f(p * u)} + ${f(q * u)} + 90 = 180 ✓।`,
            m: `180°-কে ${p} : ${q}-তে ভাগ করা (= ${f((180 * q) / (p + q))}°) — ভুল, কারণ 90° আগেই ∠C নিয়ে নিয়েছে; বাকি দুই কোণ ভাগ করে নেয় শুধু 90°।`,
          }),
        });
      }
      const x = ri(15, 75);
      if (mode === 'semi') return mk({
        en: `AB is a diameter of a circle and C is a point on the circle. If ∠CAB = ${x}°, find ∠CBA.`,
        bn: `AB বৃত্তের একটি ব্যাস, C বৃত্তের উপর একটি বিন্দু এবং ∠CAB = ${x}°। ∠CBA কত?`,
        ans: 90 - x, unit: '°', wrong: [180 - x, x, 180 - 2 * x],
        steps: ['ব্যাসের উপর কোণ ∠ACB = 90°', `∠CBA = 180° − 90° − ${x}°`, `= ${90 - x}°`],
        fig: FIG.semi({ a: x, la: dg(x), lb: '?' }),
        trick: 'সরাসরি 90° − প্রদত্ত কোণ (∠C = 90° ধরা আছে)।',
        explain: EX({
          g: `AB ব্যাস, C বৃত্তের উপর একটি বিন্দু, আর ∠CAB = ${x}°।`,
          f: `∠CBA।`,
          r: `ব্যাসের উপর পরিধিস্থ কোণ 90° (অর্ধবৃত্তস্থ কোণ), কারণ ব্যাস কেন্দ্রে 180° কোণ তৈরি করে আর পরিধিতে তার অর্ধেক 90°। তারপর ত্রিভুজের তিন কোণের যোগফল 180°।`,
          s: [`△ABC-তে ∠ACB = 90° (AB ব্যাস বলে)।`,
            `তিন কোণের যোগফল 180°: ∠CAB + ∠CBA + ∠ACB = 180°।`,
            `∠CBA = 180° − 90° − ${x}° = 90° − ${x}° = ${90 - x}°।`],
          c: `${x}° + ${90 - x}° + 90° = 180° ✓।`,
          m: `∠C = 90° ভুলে গিয়ে 180° − ${x}° = ${180 - x}° লেখা — ত্রিভুজের তৃতীয় কোণটাও বিয়োগ করতে হয়।`,
        }),
      });
      const y = ri(20, 70);
      if (mode === 'seg2') {
        const z = x + ri(15, 80);
        if (z >= 175) return this.gen();
        return mk({
          en: `A, B, C, D lie on a circle and chords AC and BD intersect at P. If ∠BAC = ${x}° and ∠BPC = ${z}°, find ∠ACD.`,
          bn: `বৃত্তের উপর A, B, C, D; জ্যা AC ও BD পরস্পরকে P বিন্দুতে ছেদ করে। ∠BAC = ${x}° এবং ∠BPC = ${z}° হলে ∠ACD কত?`,
          ans: z - x, unit: '°', wrong: [180 - z, z + x > 180 ? 360 - z - x : z + x, 180 - z + x],
          steps: [`∠BDC = ∠BAC = ${x}° (একই জ্যা BC-র উপর)`, '△PCD-তে বহিঃস্থ ∠BPC = ∠PDC + ∠PCD', `${z}° = ${x}° + ∠ACD`, `∠ACD = ${z - x}°`],
          fig: FIG.four({ arcs: [180 - z, 2 * x, 180 - z, 2 * (z - x)], P: true, segs: [['A', 'C'], ['B', 'D'], ['A', 'B'], ['C', 'D']], angs: [['A', 'B', 'C', dg(x)], ['P', 'B', 'C', dg(z), { r: 18 }], ['C', 'A', 'D', '?']] }),
          trick: 'এক লাইনে: ∠ACD = ∠BPC − ∠BAC (বহিঃস্থ কোণ = দূরের দুই অন্তঃস্থ কোণের যোগ)।',
          explain: EX({
            g: `A, B, C, D বৃত্তের উপর; জ্যা AC ও BD P-তে ছেদ করে; ∠BAC = ${x}°, ∠BPC = ${z}°।`,
            f: `∠ACD।`,
            r: `দুটো নিয়ম: (1) একই বৃত্তাংশের কোণ সমান — একই জ্যা BC-র উপর একই দিকে দাঁড়ানো ∠BAC আর ∠BDC সমান। (2) ত্রিভুজের বহিঃস্থ কোণ = দূরের দুই অন্তঃস্থ কোণের যোগফল। △PCD-তে P-র বহিঃস্থ কোণটাই ∠BPC (কারণ B, P, D এক সরলরেখায়)।`,
            s: [`∠BDC = ∠BAC = ${x}° (দুটোই জ্যা BC-র উপর একই বৃত্তাংশে)।`,
              `△PCD দেখো: এর কোণ ∠PDC (= ∠BDC = ${x}°), ∠PCD (= ∠ACD, যা চাই) আর ∠CPD।`,
              `BD সরলরেখা, তাই ∠BPC হল △PCD-র P-তে বহিঃস্থ কোণ = ∠PDC + ∠PCD।`,
              `${z}° = ${x}° + ∠ACD ⇒ ∠ACD = ${z}° − ${x}° = ${z - x}°।`],
            c: `△PCD-তে ∠CPD = 180° − ${z}° = ${180 - z}°; তিন কোণ ${x} + ${z - x} + ${180 - z} = 180 ✓।`,
            m: `180° − ${z}° = ${180 - z}° লিখে থামা — ওটা ∠CPD, ∠ACD নয়। ∠BDC = ∠BAC বসিয়ে বহিঃস্থ কোণের নিয়মটা লাগাতে হবে।`,
          }),
        });
      }
      if (x + y >= 170) return this.gen();
      return mk({
        en: `A, B, C, D are points on a circle such that AC and BD intersect at P. If ∠ADB = ${x}° and ∠BAC = ${y}°, find ∠ABC.`,
        bn: `বৃত্তের উপর A, B, C, D বিন্দু; AC ও BD পরস্পরকে P বিন্দুতে ছেদ করে। ∠ADB = ${x}° এবং ∠BAC = ${y}° হলে ∠ABC কত?`,
        ans: 180 - x - y, unit: '°', wrong: [x + y, 180 - x, 180 - y],
        steps: ['∠ACB = ∠ADB (একই জ্যা AB-র উপর) = ' + x + '°', '△ABC-তে ∠ABC = 180° − ∠BAC − ∠ACB', `= 180° − ${y}° − ${x}° = ${180 - x - y}°`],
        fig: FIG.four({ arcs: [2 * x, 2 * y, 180 - x - y, 180 - x - y], segs: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['B', 'D'], ['A', 'D']], angs: [['D', 'A', 'B', dg(x)], ['A', 'B', 'C', dg(y)], ['B', 'A', 'C', '?']] }),
        trick: 'সরাসরি: ∠ABC = 180° − (দুই প্রদত্ত কোণ), কারণ ∠ACB = ∠ADB।',
        explain: EX({
          g: `A, B, C, D বৃত্তের উপর; ∠ADB = ${x}°, ∠BAC = ${y}°।`,
          f: `∠ABC।`,
          r: `একই বৃত্তাংশের কোণ সমান: একই জ্যা AB-র উপর একই দিকে বৃত্তের দুই বিন্দু C আর D থেকে দেখা কোণ সমান, কারণ দুটোই একই চাপ AB-র কেন্দ্রস্থ কোণের অর্ধেক। তারপর △ABC-তে কোণের যোগফল 180°।`,
          s: [`∠ACB আর ∠ADB দুটোই জ্যা AB-র উপর, তাই ∠ACB = ∠ADB = ${x}°।`,
            `△ABC-তে ∠ABC + ∠BAC + ∠ACB = 180°।`,
            `∠ABC = 180° − ${y}° − ${x}° = 180° − ${x + y}° = ${180 - x - y}°।`],
          c: `${180 - x - y} + ${y} + ${x} = 180 ✓।`,
          m: `দুই প্রদত্ত কোণ যোগ করে ${x + y}° লেখা — ওটা ∠ABC নয়, ∠ABC হল 180° থেকে সেই যোগফল বাদ দিলে যা থাকে।`,
        }),
      });
    },
  },
  {
    id: 'cyclic', lvl: 1, bn: 'বৃত্তস্থ চতুর্ভুজ',
    gen() {
      const A = ri(55, 130), mode = pick(['opp', 'ext', 'ratio']);
      if (mode === 'ratio') {
        const [p, q] = pick([[1, 2], [2, 3], [1, 3], [3, 7], [4, 5], [2, 7], [1, 5], [5, 7], [7, 8], [1, 4], [4, 11], [5, 13]]);
        const u = 180 / (p + q);
        return mk({
          en: `In a cyclic quadrilateral ABCD, ∠B : ∠D = ${p} : ${q}. Find ∠D.`, bn: `বৃত্তস্থ চতুর্ভুজ ABCD-তে ∠B : ∠D = ${p} : ${q}। ∠D কত?`,
          ans: q * u, unit: '°', wrong: [p * u, (360 * q) / (p + q), 90 + p * u / 2],
          steps: ['বিপরীত কোণ ∠B + ∠D = 180°', `${p + q} ভাগ = 180° → 1 ভাগ = ${f(u)}°`, `∠D = ${q} × ${f(u)}° = ${f(q * u)}°`],
          fig: FIG.four({ arcs: cycArcs(88, p * u), segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], angs: [['B', 'A', 'C', p === 1 ? 'k' : `${p}k`], ['D', 'C', 'A', `${q}k = ?`]] }),
          trick: '∠D = 180 × q/(p + q) — এক লাইনে (360 নয়, 180)।',
        });
      }
      if (mode === 'opp') return mk({
        en: `ABCD is a cyclic quadrilateral. If ∠A = ${A}°, find ∠C.`, bn: `ABCD একটি বৃত্তস্থ চতুর্ভুজ। ∠A = ${A}° হলে ∠C কত?`,
        ans: 180 - A, unit: '°', wrong: [A, 90, 270 - A],
        steps: ['বৃত্তস্থ চতুর্ভুজের বিপরীত কোণগুলোর যোগফল 180°', '∠A + ∠C = 180°', `∠C = 180° − ${A}° = ${180 - A}°`],
        fig: FIG.four({ arcs: cycArcs(A, 92), segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], angs: [['A', 'B', 'D', dg(A)], ['C', 'D', 'B', '?']] }),
        trick: 'বিপরীত কোণ সম্পূরক: 180° থেকে বিয়োগ — হিসাব শেষ।',
      });
      return mk({
        en: `ABCD is a cyclic quadrilateral and side DC is produced to E. If ∠BAD = ${A}°, find ∠BCE.`,
        bn: `ABCD একটি বৃত্তস্থ চতুর্ভুজ এবং DC বাহুকে E পর্যন্ত বাড়ানো হলো। ∠BAD = ${A}° হলে ∠BCE কত?`,
        ans: A, unit: '°', wrong: [180 - A, 90, A / 2],
        steps: ['বৃত্তস্থ চতুর্ভুজের বহিঃস্থ কোণ = বিপরীত অন্তঃস্থ কোণ', '∠BCE = ∠BAD', `= ${A}°`],
        fig: FIG.four({ arcs: cycArcs(A, 95), ext: ['D', 'C', 'E'], segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['C', 'E']], angs: [['A', 'B', 'D', dg(A)], ['C', 'B', 'E', '?']] }),
        trick: 'বহিঃস্থ কোণ = বিপরীত অন্তঃস্থ কোণ — উত্তর প্রশ্নেই দেওয়া, কিছু কষতে হয় না।',
      });
    },
  },
  {
    id: 'tangent', lvl: 1, bn: 'স্পর্শকের দৈর্ঘ্য',
    gen() {
      const [r, t, d] = trip(), mode = pick(['pt', 'pt', 'rad', 'dist']);
      if (mode === 'rad') return mk({
        en: `The length of a tangent drawn from a point ${d} cm away from the centre of a circle is ${t} cm. Find the radius of the circle.`,
        bn: `বৃত্তের কেন্দ্র থেকে ${d} সেমি দূরের একটি বিন্দু থেকে আঁকা স্পর্শকের দৈর্ঘ্য ${t} সেমি। বৃত্তের ব্যাসার্ধ কত?`,
        ans: r, unit: ' cm', wrong: [d - t, d + t - r, r + 2],
        steps: ['OT ⟂ PT, তাই OP² = OT² + PT²', `r² = ${d}² − ${t}² = ${d * d} − ${t * t} = ${r * r}`, `r = ${r} সেমি`],
        fig: FIG.tangent({ r, d, rl: '?', tl: `${t}`, dl: `${d}` }),
        trick: 'OP অতিভুজ: (PT, OP) জোড়া দেখে triplet (3-4-5, 5-12-13, 7-24-25…) মেলাও।',
      });
      if (mode === 'dist') return mk({
        en: `From a point P, a tangent of length ${t} cm is drawn to a circle of radius ${r} cm. How far is P from the centre?`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তে বিন্দু P থেকে আঁকা স্পর্শকের দৈর্ঘ্য ${t} সেমি। কেন্দ্র থেকে P-এর দূরত্ব কত?`,
        ans: d, unit: ' cm', wrong: [r + t, d + 2, Math.abs(t - r) || d + 4],
        steps: ['OP² = OT² + PT²', `= ${r * r} + ${t * t} = ${d * d}`, `OP = ${d} সেমি`],
        fig: FIG.tangent({ r, d, rl: `${r}`, tl: `${t}`, dl: '?' }),
        trick: '(r, PT) দুই বাহু — triplet-এর অতিভুজই OP।',
      });
      return mk({
        en: `From a point P, ${d} cm away from the centre of a circle of radius ${r} cm, a tangent PT is drawn. Find the length of PT.`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তের কেন্দ্র থেকে ${d} সেমি দূরের বিন্দু P থেকে স্পর্শক PT আঁকা হলো। PT-এর দৈর্ঘ্য কত?`,
        ans: t, unit: ' cm', wrong: [d - r, d + r, t + 2],
        steps: ['স্পর্শবিন্দুতে ব্যাসার্ধ স্পর্শকের উপর লম্ব, তাই OTP সমকোণী ত্রিভুজ', 'PT² = OP² − OT²', `= ${d * d} − ${r * r} = ${t * t}`, `PT = ${t} সেমি`],
        fig: FIG.tangent({ r, d, rl: `${r}`, tl: '?', dl: `${d}` }),
        trick: 'PT = √(OP² − r²) = √[(OP − r)(OP + r)] — গুণফলে দ্রুত (যেমন 25, 7 → √(18 × 32) = 24)।',
      });
    },
  },
  {
    id: 'area', lvl: 1, bn: 'পরিধি ও ক্ষেত্রফল',
    gen() {
      const k = ri(1, 24), r = 3.5 * k, C = 22 * k, A = 38.5 * k * k, mode = pick(['c2a', 'a2c', 'r2a', 'd2c']);
      if (mode === 'r2a' || mode === 'd2c') {
        const isA = mode === 'r2a';
        return mk({
          en: `Find the ${isA ? 'area' : 'circumference'} of a circle of ${isA ? 'radius' : 'diameter'} ${f(isA ? r : 2 * r)} cm. (Take π = 22/7)`,
          bn: `${isA ? 'ব্যাসার্ধ' : 'ব্যাস'} ${f(isA ? r : 2 * r)} সেমি এমন বৃত্তের ${isA ? 'ক্ষেত্রফল' : 'পরিধি'} কত? (π = 22/7)`,
          ans: isA ? A : C, unit: isA ? ' cm²' : ' cm', wrong: isA ? [C, 4 * A, A / 2] : [2 * C, C / 2, A],
          steps: isA ? ['ক্ষেত্রফল = πr²', `= 22/7 × ${f(r)} × ${f(r)}`, `= ${f(A)} বর্গ সেমি`] : [`r = ${f(2 * r)}/2 = ${f(r)}`, 'পরিধি = 2πr = πd', `= 22/7 × ${f(2 * r)} = ${f(C)} সেমি`],
          fig: FIG.plain({ r, kind: isA ? 'r' : 'd', lab: f(isA ? r : 2 * r), caps: [isA ? 'Area = ?' : 'C = ?'] }),
          trick: 'r = 7 → C 44, A 154; r = 7n হলে C = 44n, A = 154n² — সরাসরি স্কেল করো।',
        });
      }
      if (mode === 'c2a') return mk({
        en: `The circumference of a circle is ${C} cm. Find its area. (Take π = 22/7)`, bn: `একটি বৃত্তের পরিধি ${C} সেমি। ক্ষেত্রফল কত? (π = 22/7)`,
        ans: A, unit: ' cm²', wrong: [A / 2, 4 * A, C * 7],
        steps: ['পরিধি = 2πr', `2 × 22/7 × r = ${C} → r = ${C} × 7/44 = ${f(r)} সেমি`, `ক্ষেত্রফল = πr² = 22/7 × ${f(r)}²`, `= ${f(A)} বর্গ সেমি`],
        fig: FIG.plain({ r, lab: 'r', caps: [`C = ${C}`, 'Area = ?'] }),
        trick: 'n = C ÷ 44 বের করো, তাহলে A = 154 × n² (r = 7n)।',
      });
      return mk({
        en: `The area of a circle is ${f(A)} cm². Find its circumference. (Take π = 22/7)`, bn: `একটি বৃত্তের ক্ষেত্রফল ${f(A)} বর্গ সেমি। পরিধি কত? (π = 22/7)`,
        ans: C, unit: ' cm', wrong: [C / 2, 2 * C, 7 * k],
        steps: ['ক্ষেত্রফল = πr²', `22/7 × r² = ${f(A)} → r² = ${f(A)} × 7/22 = ${f(r * r)}`, `r = ${f(r)} সেমি`, `পরিধি = 2πr = 2 × 22/7 × ${f(r)} = ${f(C)} সেমি`],
        fig: FIG.plain({ r, lab: 'r', caps: [`Area = ${f(A)}`, 'C = ?'] }),
        trick: 'n² = A ÷ 154 থেকে n, তাহলে C = 44n (r = 7n)।',
      });
    },
  },
  {
    id: 'touch', lvl: 1, bn: 'দুই বৃত্তের স্পর্শ ও সাধারণ স্পর্শকের সংখ্যা',
    gen() {
      const mode = pick(['ext', 'int', 'rev', 'ntan', 'ntan']);
      let R = ri(4, 30), r = ri(2, 25);
      if (r >= R) [R, r] = [r + 1, R];
      if (mode === 'ntan') {
        const kind = pick([0, 1, 2, 3, 4]);
        const d = [ri(0, R - r - 1), R - r, ri(R - r + 1, R + r - 1), R + r, R + r + ri(1, 15)][kind];
        const ans = String([0, 1, 2, 3, 4][kind]);
        const why = ['d < R − r → একটি অন্যটির ভেতরে, স্পর্শক নেই', 'd = R − r → অন্তঃস্পর্শ, 1টি সাধারণ স্পর্শক', 'R − r < d < R + r → দুই বিন্দুতে ছেদ, 2টি সাধারণ স্পর্শক', 'd = R + r → বহিঃস্পর্শ, 3টি সাধারণ স্পর্শক', 'd > R + r → সম্পূর্ণ আলাদা, 4টি সাধারণ স্পর্শক'][kind];
        return mkS({
          en: `Two circles have radii ${R} cm and ${r} cm, and the distance between their centres is ${d} cm. How many common tangents can be drawn?`,
          bn: `দুটি বৃত্তের ব্যাসার্ধ ${R} সেমি ও ${r} সেমি, কেন্দ্রদ্বয়ের দূরত্ব ${d} সেমি। কয়টি সাধারণ স্পর্শক আঁকা যাবে?`,
          ans, wrong: ['0', '1', '2', '3', '4'].filter((x) => x !== ans),
          steps: [`R + r = ${R + r}, R − r = ${R - r}, d = ${d}`, why, `উত্তর: ${ans}`],
          fig: FIG.two({ R, r, d, Rl: `${R}`, rl: `${r}`, dl: d > 0 ? `${d}` : '', caps: ['common tangents = ?'] }),
          trick: 'দূরে থাকলে 4, বাইরে ছুঁলে 3, কাটলে 2, ভেতরে ছুঁলে 1, ভেতরে থাকলে 0।',
        });
      }
      if (mode === 'rev') {
        const ext = Math.random() < 0.5, d = ext ? R + r : R - r;
        return mk({
          en: `Two circles touch each other ${ext ? 'externally' : 'internally'}. The distance between their centres is ${d} cm and the radius of the ${ext ? 'first' : 'larger'} circle is ${R} cm. Find the radius of the other circle.`,
          bn: `দুটি বৃত্ত পরস্পরকে ${ext ? 'বাইরে থেকে' : 'ভেতর থেকে'} স্পর্শ করে। কেন্দ্রদ্বয়ের দূরত্ব ${d} সেমি এবং ${ext ? 'প্রথম' : 'বড়'} বৃত্তের ব্যাসার্ধ ${R} সেমি। অন্য বৃত্তের ব্যাসার্ধ কত?`,
          ans: r, unit: ' cm', wrong: [ext ? R + d : R + d, d, d / 2],
          steps: [ext ? 'বহিঃস্পর্শে d = R + r' : 'অন্তঃস্পর্শে d = R − r', ext ? `r = ${d} − ${R}` : `r = ${R} − ${d}`, `= ${r} সেমি`],
          fig: FIG.two({ R, r, d, Rl: `${R}`, rl: '?', dl: `${d}` }),
          trick: 'বাইরে ছুঁলে r = d − R, ভেতরে ছুঁলে r = R − d — এক বিয়োগেই উত্তর।',
        });
      }
      const ext = mode === 'ext';
      return mk({
        en: `Two circles of radii ${R} cm and ${r} cm touch each other ${ext ? 'externally' : 'internally'}. Find the distance between their centres.`,
        bn: `${R} সেমি ও ${r} সেমি ব্যাসার্ধের দুটি বৃত্ত পরস্পরকে ${ext ? 'বাইরে থেকে' : 'ভেতর থেকে'} স্পর্শ করে। কেন্দ্রদ্বয়ের দূরত্ব কত?`,
        ans: ext ? R + r : R - r, unit: ' cm', wrong: [ext ? R - r : R + r, 2 * (R + r), R],
        steps: ['স্পর্শবিন্দু ও দুই কেন্দ্র একই সরলরেখায় থাকে', ext ? `d = R + r = ${R} + ${r}` : `d = R − r = ${R} − ${r}`, `= ${ext ? R + r : R - r} সেমি`],
        fig: FIG.two({ R, r, d: ext ? R + r : R - r, Rl: `${R}`, rl: `${r}`, dl: '?' }),
        trick: 'বাইরে ছুঁলে যোগ, ভেতরে ছুঁলে বিয়োগ।',
      });
    },
  },
  {
    id: 'twotan', lvl: 2, bn: 'বহিঃস্থ বিন্দু থেকে দুই স্পর্শক',
    gen() {
      const x = ri(30, 120), rev = Math.random() < 0.35;
      if (rev) return mk({
        en: `PA and PB are tangents from an external point P to a circle with centre O. If ∠AOB = ${180 - x}°, find ∠APB.`,
        bn: `O কেন্দ্রবিশিষ্ট বৃত্তে বহিঃস্থ বিন্দু P থেকে PA ও PB স্পর্শক। ∠AOB = ${180 - x}° হলে ∠APB কত?`,
        ans: x, unit: '°', wrong: [180 - x, (180 - x) / 2, 90 - x / 2],
        steps: ['∠OAP = ∠OBP = 90°', '∠APB + ∠AOB = 180°', `∠APB = 180° − ${180 - x}° = ${x}°`],
        fig: FIG.twoTan({ x, aO: dg(180 - x), aP: '?' }),
        trick: '∠P = 180° − ∠O — OAPB-র দুই 90° বাদ দিলেই হয়।',
      });
      return mk({
        en: `PA and PB are two tangents drawn from an external point P to a circle with centre O. If ∠APB = ${x}°, find ∠AOB.`,
        bn: `O কেন্দ্রবিশিষ্ট বৃত্তে বহিঃস্থ বিন্দু P থেকে PA ও PB দুটি স্পর্শক। ∠APB = ${x}° হলে ∠AOB কত?`,
        ans: 180 - x, unit: '°', wrong: [x, 2 * x, 90 - x / 2],
        steps: ['OAPB চতুর্ভুজে ∠OAP = ∠OBP = 90° (ব্যাসার্ধ ⟂ স্পর্শক)', 'চতুর্ভুজের কোণের যোগফল 360°', `∠AOB = 360° − 90° − 90° − ${x}°`, `= ${180 - x}°`],
        fig: FIG.twoTan({ x, aP: dg(x), aO: '?' }),
        trick: '∠O = 180° − ∠P — এক বিয়োগ।',
      });
    },
  },
  {
    id: 'chords', lvl: 2, bn: 'দুই জ্যা-এর ছেদ (লম্ব জ্যা সহ)',
    gen() {
      if (Math.random() < 0.4) {
        let R, m1, m2, g = 0;
        do { R = pick(RS); [m1, m2] = [pick(LEGS[R]), pick(LEGS[R])]; } while (!(m2[0] < m1[1] && m1[0] < m2[1]) && g++ < 200);
        if (!(m2[0] < m1[1] && m1[0] < m2[1])) return this.gen();
        const [q, u] = m1, [p, v] = m2, PA = u - p, PB = u + p, PC = v - q, PD = v + q;
        if (Math.random() < 0.55) return mk({
          en: `Two chords AB and CD of a circle intersect at right angles at P. If PA = ${PA} cm, PB = ${PB} cm, PC = ${PC} cm and PD = ${PD} cm, find the radius of the circle.`,
          bn: `একটি বৃত্তের দুটি জ্যা AB ও CD পরস্পরকে P বিন্দুতে সমকোণে ছেদ করে। PA = ${PA} সেমি, PB = ${PB} সেমি, PC = ${PC} সেমি ও PD = ${PD} সেমি হলে বৃত্তের ব্যাসার্ধ কত?`,
          ans: R, unit: ' cm', wrong: [2 * R, (PA + PB + PC + PD) / 4, Math.max(PB, PD) / 2 === R ? R + 2 : Math.max(PB, PD) / 2],
          steps: [`AB-র অর্ধেক = (PA + PB)/2 = ${u}`, `কেন্দ্র থেকে AB-র দূরত্ব = (PD − PC)/2 = ${q}`, `R² = ${u}² + ${q}² = ${R * R}`, `R = ${R} সেমি`],
          fig: FIG.perp({ p, q, u, v, la: [`${PA}`, `${PB}`, `${PC}`, `${PD}`], caps: ['r = ?'] }),
          trick: 'লম্ব জ্যা: 4R² = PA² + PB² + PC² + PD² — এক সূত্রে, কোনো চিত্র কষতে হয় না।',
        });
        const n = p * p + q * q, [c0, q0] = (() => { let c = 1, w = n; for (let i = 2; i * i <= w; i++) while (w % (i * i) === 0) { w /= i * i; c *= i; } return [c, w]; })();
        const ans = sur(c0, q0);
        if (n === 0) return this.gen();
        return mkS({
          en: `In a circle of radius ${R} cm, chords AB = ${2 * u} cm and CD = ${2 * v} cm intersect at right angles at P. Find the distance of P from the centre O.`,
          bn: `${R} সেমি ব্যাসার্ধের বৃত্তে জ্যা AB = ${2 * u} সেমি ও CD = ${2 * v} সেমি পরস্পরকে P বিন্দুতে সমকোণে ছেদ করে। কেন্দ্র O থেকে P-এর দূরত্ব কত?`,
          ans, wrong: [sur(p + q, 1), sur(c0, q0 === 2 ? 3 : 2), sur(2 * c0, q0), sur(Math.max(p, q), 1), sur(c0 + 1, q0)],
          steps: [`O থেকে AB-র দূরত্ব = √(${R}² − ${u}²) = ${q}`, `O থেকে CD-র দূরত্ব = √(${R}² − ${v}²) = ${p}`, 'এই দুই দূরত্ব OP-কে কর্ণ ধরে একটা আয়তক্ষেত্রের দুই বাহু', `OP = √(${q}² + ${p}²) = ${ans}`],
          fig: FIG.perp({ p, q, u, v, la: ['', '', '', ''], R: `${R}`, caps: [`AB = ${2 * u}, CD = ${2 * v}`, 'OP = ?'] }),
          trick: 'OP² = 2R² − (AB/2)² − (CD/2)² — সরাসরি বসাও।',
        });
      }
      let a, b, ds;
      do {
        a = ri(2, 12); b = ri(2, 15);
        const p = a * b;
        ds = [];
        for (let i = 2; i < p; i++) if (p % i === 0 && i !== a && i !== b) ds.push(i);
      } while (!ds.length);
      const PC = pick(ds), PD = (a * b) / PC, askCD = Math.random() < 0.4;
      return mk({
        en: `Two chords AB and CD of a circle intersect at a point P inside the circle. If PA = ${a} cm, PB = ${b} cm and PC = ${PC} cm, find ${askCD ? 'the length of chord CD' : 'PD'}.`,
        bn: `বৃত্তের দুটি জ্যা AB ও CD বৃত্তের ভেতরে P বিন্দুতে ছেদ করে। PA = ${a} সেমি, PB = ${b} সেমি এবং PC = ${PC} সেমি হলে ${askCD ? 'জ্যা CD-র দৈর্ঘ্য' : 'PD'} কত?`,
        ans: askCD ? PC + PD : PD, unit: ' cm', wrong: askCD ? [PD, a + b, PC + PD + 1] : [a + b - PC, (a * PC) / b, PD + 1],
        steps: ['দুই জ্যা ভেতরে ছেদ করলে: PA × PB = PC × PD', `${a} × ${b} = ${PC} × PD`, `PD = ${a * b}/${PC} = ${f(PD)} সেমি`, ...(askCD ? [`CD = ${PC} + ${f(PD)} = ${f(PC + PD)} সেমি`] : [])],
        fig: FIG.inner({ a, b, c: PC, d: PD, la: [a, b, PC, askCD ? '' : '?'], caps: askCD ? ['CD = ?'] : [] }),
        trick: 'PD = PA × PB ÷ PC — এক গুণ, এক ভাগ; CD চাইলে PC যোগ।',
      });
    },
  },
  {
    id: 'secant', lvl: 2, bn: 'স্পর্শক ও ছেদক',
    gen() {
      const mode = pick(['pt', 'pb', 'two', 'pa', 'rad']);
      if (mode === 'rad') {
        let r, a, b, d, g = 0;
        do { r = ri(3, 20); a = ri(2, 15); b = a + ri(2, 20); d = Math.sqrt(r * r + a * b); } while (!Number.isInteger(d) && g++ < 400);
        if (!Number.isInteger(d)) return this.gen();
        return mk({
          en: `A secant PAB from an external point P meets a circle with centre O at A and B. If OP = ${d} cm, PA = ${a} cm and PB = ${b} cm, find the radius of the circle.`,
          bn: `বহিঃস্থ বিন্দু P থেকে ছেদক PAB, O কেন্দ্রের বৃত্তকে A ও B বিন্দুতে ছেদ করে। OP = ${d} সেমি, PA = ${a} সেমি ও PB = ${b} সেমি হলে বৃত্তের ব্যাসার্ধ কত?`,
          ans: r, unit: ' cm', wrong: [Math.round(Math.sqrt(d * d - a * a)) || r + 2, (b - a) / 2, d - a],
          steps: ['P থেকে স্পর্শক PT ধরো: PT² = PA × PB', `PT² = ${a} × ${b} = ${a * b}`, `r² = OP² − PT² = ${d * d} − ${a * b} = ${r * r}`, `r = ${r} সেমি`],
          fig: FIG.sec({ R: r, D: d, secs: [{ a, b, n: ['A', 'B'], s: 1 }], labs: [['P', 'A', `${a}`, 'O'], ['O', 'P', `${d}`, 'A']], caps: [`PB = ${b}`, 'r = ?'] }),
          trick: 'r² = OP² − PA × PB — স্পর্শক কল্পনা করে নাও।',
        });
      }
      if (mode === 'pa') {
        const a = ri(1, 10), k = ri(2, 5), AB = a * (k * k - 1), PT = a * k;
        return mk({
          en: `From an external point P, a tangent PT and a secant PAB (A nearer to P) are drawn to a circle. If PT = ${PT} cm and chord AB = ${AB} cm, find PA.`,
          bn: `বহিঃস্থ বিন্দু P থেকে বৃত্তে স্পর্শক PT ও ছেদক PAB (A কাছে) আঁকা হলো। PT = ${PT} সেমি ও জ্যা AB = ${AB} সেমি হলে PA কত?`,
          ans: a, unit: ' cm', wrong: [PT - a, (PT * PT) / AB, a + AB],
          steps: ['PA = x ধরো, তাহলে PB = x + ' + AB, `PT² = PA × PB → x(x + ${AB}) = ${PT * PT}`, `x² + ${AB}x − ${PT * PT} = 0 → (x − ${a})(x + ${a * k * k}) = 0`, `PA = ${a} সেমি`],
          fig: TS(a, a + AB, [['P', 'T', `${PT}`, 'O'], ['A', 'B', `${AB}`, 'O'], ['P', 'A', '?', 'O']]),
          trick: 'অপশন বসিয়ে দেখো: x(x + AB) = PT² — দ্রুততম।',
        });
      }
      if (mode === 'two') {
        let a, b, c, d;
        do { a = ri(2, 10); b = a + ri(2, 15); c = ri(2, 10); d = (a * b) / c; } while (c === a || !Number.isInteger(d) || d <= c);
        return mk({
          en: `From an external point P, two secants PAB and PCD are drawn to a circle (A and C are nearer to P). If PA = ${a} cm, PB = ${b} cm and PC = ${c} cm, find PD.`,
          bn: `বহিঃস্থ বিন্দু P থেকে বৃত্তে দুটি ছেদক PAB ও PCD আঁকা হলো (A, C কাছের বিন্দু)। PA = ${a} সেমি, PB = ${b} সেমি, PC = ${c} সেমি হলে PD কত?`,
          ans: d, unit: ' cm', wrong: [a + b - c, (a * c) / b + b, d - c],
          steps: ['বাইরের বিন্দু থেকে দুই ছেদক: PA × PB = PC × PD', `${a} × ${b} = ${c} × PD`, `PD = ${a * b}/${c} = ${d} সেমি`],
          fig: TT(a, b, c, d, [['P', 'A', `${a}`, 'O'], ['P', 'C', `${c}`, 'O']], [`PB = ${b}`, 'PD = ?']),
          trick: 'PD = PA × PB ÷ PC — বাইরে থেকে মাপা পুরো দৈর্ঘ্য নাও, ভেতরের টুকরো নয়।',
        });
      }
      const a = ri(1, 10), k = ri(2, 5), PA = a, PB = a * k * k, PT = a * k;
      if (mode === 'pb') {
        const askAB = Math.random() < 0.5;
        return mk({
          en: `From an external point P, a tangent PT and a secant PAB are drawn to a circle. If PT = ${PT} cm and PA = ${PA} cm, find ${askAB ? 'the chord AB' : 'PB'}.`,
          bn: `বহিঃস্থ বিন্দু P থেকে বৃত্তে স্পর্শক PT ও ছেদক PAB আঁকা হলো। PT = ${PT} সেমি ও PA = ${PA} সেমি হলে ${askAB ? 'জ্যা AB' : 'PB'} কত?`,
          ans: askAB ? PB - PA : PB, unit: ' cm', wrong: askAB ? [PB, PT - PA, PT] : [PB - PA, PT + PA, 2 * PT],
          steps: ['স্পর্শক-ছেদক উপপাদ্য: PT² = PA × PB', `${PT}² = ${PA} × PB`, `PB = ${PT}²/${PA} = ${PT * PT}/${PA} = ${PB} সেমি`, ...(askAB ? [`AB = PB − PA = ${PB} − ${PA} = ${PB - PA} সেমি`] : [])],
          fig: TS(PA, PB, [['P', 'T', `${PT}`, 'O'], ['P', 'A', `${PA}`, 'O'], ...(askAB ? [['A', 'B', '?', 'O']] : [])], askAB ? [] : ['PB = ?']),
          trick: 'PB = PT² ÷ PA এক ধাপে; AB চাইলে তা থেকে PA বিয়োগ।',
        });
      }
      return mk({
        en: `From an external point P, a tangent PT and a secant PAB are drawn to a circle. If PA = ${PA} cm and PB = ${PB} cm, find PT.`,
        bn: `বহিঃস্থ বিন্দু P থেকে বৃত্তে স্পর্শক PT এবং ছেদক PAB আঁকা হলো। PA = ${PA} সেমি এবং PB = ${PB} সেমি হলে PT কত?`,
        ans: PT, unit: ' cm', wrong: [(PA + PB) / 2, PB - PA, PT + 2],
        steps: ['স্পর্শক-ছেদক উপপাদ্য: PT² = PA × PB', `PT² = ${PA} × ${PB} = ${PA * PB}`, `PT = √${PA * PB}`, `= ${PT} সেমি`],
        fig: TS(PA, PB, [['P', 'T', '?', 'O'], ['P', 'A', `${PA}`, 'O']], [`PB = ${PB}`]),
        trick: 'PT হলো PA ও PB-এর মধ্য সমানুপাতী — অনুপাত অধ্যায়ের √(ab) সূত্রই এখানে।',
      });
    },
  },
  {
    id: 'altseg', lvl: 2, bn: 'একান্তর বৃত্তাংশের কোণ',
    gen() {
      const x = ri(25, 85), mode = pick(['major', 'minor', 'rev']);
      if (mode === 'rev') return mk({
        en: `PQ is a tangent to a circle at A and AB is a chord. C is a point on the major arc AB with ∠ACB = ${x}°. Find ∠BAQ (Q on the side of B).`,
        bn: `PQ বৃত্তের A বিন্দুতে স্পর্শক এবং AB একটি জ্যা। বৃহৎ চাপের উপর C বিন্দুতে ∠ACB = ${x}°। ∠BAQ কত (Q, B-র দিকে)?`,
        ans: x, unit: '°', wrong: [180 - x, 90 - x / 2, 2 * x],
        steps: ['একান্তর বৃত্তাংশ উপপাদ্য', '∠BAQ = বিপরীত বৃত্তাংশের পরিধিস্থ কোণ ∠ACB', `= ${x}°`],
        fig: FIG.altseg({ x, side: 'major', lc: dg(x), lq: '?' }),
        trick: 'স্পর্শক-জ্যা কোণ = অন্য পাশের বৃত্তাংশের কোণ।',
      });
      const minor = mode === 'minor';
      return mk({
        en: `PQ is a tangent to a circle at A and AB is a chord. If ∠BAQ = ${x}° and C is a point on the ${minor ? 'minor' : 'major'} arc AB, find ∠ACB.`,
        bn: `PQ বৃত্তের A বিন্দুতে স্পর্শক এবং AB একটি জ্যা। ∠BAQ = ${x}° এবং C ${minor ? 'ক্ষুদ্র' : 'বৃহৎ'} চাপ AB-র উপর একটি বিন্দু হলে ∠ACB কত?`,
        ans: minor ? 180 - x : x, unit: '°', wrong: [minor ? x : 180 - x, 90 - x / 2, 2 * x],
        steps: ['একান্তর বৃত্তাংশ উপপাদ্য: স্পর্শক ও জ্যা-এর মধ্যবর্তী কোণ = বিপরীত (একান্তর) বৃত্তাংশের পরিধিস্থ কোণ', `বৃহৎ চাপে ∠ = ∠BAQ = ${x}°`, ...(minor ? [`ক্ষুদ্র চাপে ∠ACB = 180° − ${x}° = ${180 - x}°`] : [`∠ACB = ${x}°`])],
        fig: FIG.altseg({ x, side: minor ? 'minor' : 'major', lq: dg(x), lc: '?' }),
        trick: 'স্পর্শক-জ্যা কোণ = বিপরীত বৃত্তাংশের কোণ; C কোণের একই পাশে (ক্ষুদ্র চাপে) হলে 180° থেকে বিয়োগ।',
      });
    },
  },
  {
    id: 'sector', lvl: 2, bn: 'চাপের দৈর্ঘ্য ও বৃত্তকলা',
    gen() {
      const m = ri(1, 4), r = 7 * m, th = pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 72, 36]);
      const L = (th / 360) * 44 * m, A = (th / 360) * 154 * m * m, mode = pick(['arc', 'area', 'arc', 'area', 'ang', 'rad', 'per', 'la', 'seg']);
      if (mode === 'seg') return mk({
        en: `A chord of a circle of radius ${r} cm subtends a right angle at the centre. Find the area of the minor segment. (Take π = 22/7)`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তের একটি জ্যা কেন্দ্রে সমকোণ উৎপন্ন করে। ক্ষুদ্র বৃত্তাংশের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 14 * m * m, unit: ' cm²', wrong: [38.5 * m * m, 24.5 * m * m, 28 * m * m],
        steps: [`বৃত্তকলা (90°) = ¼ × 22/7 × ${r}² = ${f(38.5 * m * m)}`, `△OAB = ½ × ${r} × ${r} = ${f(24.5 * m * m)}`, `বৃত্তাংশ = ${f(38.5 * m * m)} − ${f(24.5 * m * m)}`, `= ${14 * m * m} বর্গ সেমি`],
        fig: FIG.shade('seg', r, `${r}`),
        trick: '90° বৃত্তাংশ = r²(π/4 − ½) = (2/7)r² → r = 7m হলে 14m²।',
      });
      if (mode === 'ang') return mk({
        en: `The area of a sector of a circle of radius ${r} cm is ${f(A)} cm². Find the central angle of the sector. (Take π = 22/7)`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তের একটি বৃত্তকলার ক্ষেত্রফল ${f(A)} বর্গ সেমি। বৃত্তকলার কেন্দ্রস্থ কোণ কত? (π = 22/7)`,
        ans: th, unit: '°', wrong: [th / 2, 2 * th, 360 - th],
        steps: [`পুরো বৃত্তের ক্ষেত্রফল = 22/7 × ${r}² = ${154 * m * m}`, `θ/360 = ${f(A)}/${154 * m * m}`, `θ = 360 × ${f(A)}/${154 * m * m}`, `= ${th}°`],
        fig: FIG.sector({ r, th, tl: '?', caps: [`Area = ${f(A)}`] }),
        trick: 'θ = 360 × (sector ÷ πr²) — ভগ্নাংশটা প্রায়ই 1/4, 1/3, 1/6 জাতীয়, মুখে মুখে।',
      });
      if (mode === 'rad') return mk({
        en: `A sector with central angle ${th}° has an area of ${f(A)} cm². Find the radius of the circle. (Take π = 22/7)`,
        bn: `${th}° কেন্দ্রস্থ কোণবিশিষ্ট একটি বৃত্তকলার ক্ষেত্রফল ${f(A)} বর্গ সেমি। বৃত্তের ব্যাসার্ধ কত? (π = 22/7)`,
        ans: r, unit: ' cm', wrong: [2 * r, r / 2, r + 7],
        steps: ['(θ/360) × πr² = ক্ষেত্রফল', `πr² = ${f(A)} × 360/${th} = ${154 * m * m}`, `r² = ${154 * m * m} × 7/22 = ${r * r}`, `r = ${r} সেমি`],
        fig: FIG.sector({ r, th, rl: '?', tl: dg(th), caps: [`Area = ${f(A)}`] }),
        trick: 'পুরো বৃত্ত = sector × 360/θ; তারপর 154-এর কত গুণ (n²) দেখে r = 7n।',
      });
      if (mode === 'per') return mk({
        en: `Find the perimeter of a sector of a circle of radius ${r} cm with central angle ${th}°. (Take π = 22/7)`,
        bn: `${r} সেমি ব্যাসার্ধ ও ${th}° কেন্দ্রস্থ কোণবিশিষ্ট বৃত্তকলার পরিসীমা কত? (π = 22/7)`,
        ans: L + 2 * r, unit: ' cm', wrong: [L, L + r, 44 * m + 2 * r],
        steps: [`চাপ = (${th}/360) × 2 × 22/7 × ${r} = ${f(L)}`, 'বৃত্তকলার পরিসীমা = চাপ + 2r', `= ${f(L)} + ${2 * r}`, `= ${f(L + 2 * r)} সেমি`],
        fig: FIG.sector({ r, th, tl: dg(th), caps: ['Perimeter = ?'] }),
        trick: 'পরিসীমায় দুই ব্যাসার্ধ যোগ করতে ভুলো না।',
      });
      if (mode === 'la') {
        const l = ri(3, 40);
        return mk({
          en: `The arc of a sector of a circle of radius ${r} cm is ${l} cm long. Find the area of the sector.`,
          bn: `${r} সেমি ব্যাসার্ধের বৃত্তের একটি বৃত্তকলার চাপের দৈর্ঘ্য ${l} সেমি। বৃত্তকলার ক্ষেত্রফল কত?`,
          ans: (l * r) / 2, unit: ' cm²', wrong: [l * r, (l * r) / 4, l * r * 2],
          steps: ['বৃত্তকলা = (θ/360)πr² = ½ × [(θ/360) × 2πr] × r', 'তাই বৃত্তকলা = ½ × চাপ × r', `= ½ × ${l} × ${r}`, `= ${f((l * r) / 2)} বর্গ সেমি`],
          fig: FIG.sector({ r, th: (l * 180) / (Math.PI * r), al: `${l}`, caps: ['Area = ?'] }),
          trick: 'চাপ জানা থাকলে কোণ লাগে না: A = ½ × l × r (ত্রিভুজের মতো)।',
        });
      }
      if (mode === 'arc') return mk({
        en: `Find the length of the arc of a circle of radius ${r} cm that subtends an angle of ${th}° at the centre. (Take π = 22/7)`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তে কেন্দ্রে ${th}° কোণ উৎপন্নকারী চাপের দৈর্ঘ্য কত? (π = 22/7)`,
        ans: L, unit: ' cm', wrong: [44 * m, 2 * L, L + 2 * r],
        steps: ['চাপের দৈর্ঘ্য = (θ/360°) × 2πr', `= (${th}/360) × 2 × 22/7 × ${r}`, `= (${th}/360) × ${44 * m}`, `= ${f(L)} সেমি`],
        fig: FIG.sector({ r, th, tl: dg(th), al: '?' }),
        trick: 'পুরো পরিধি 44 × (r/7), তারপর θ/360 ভগ্নাংশ — 60° = 1/6, 90° = 1/4।',
      });
      return mk({
        en: `Find the area of a sector of a circle of radius ${r} cm with central angle ${th}°. (Take π = 22/7)`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তের ${th}° কেন্দ্রস্থ কোণবিশিষ্ট বৃত্তকলার ক্ষেত্রফল কত? (π = 22/7)`,
        ans: A, unit: ' cm²', wrong: [154 * m * m, 2 * A, L],
        steps: ['বৃত্তকলার ক্ষেত্রফল = (θ/360°) × πr²', `= (${th}/360) × 22/7 × ${r}²`, `= (${th}/360) × ${154 * m * m}`, `= ${f(A)} বর্গ সেমি`],
        fig: FIG.sector({ r, th, tl: dg(th), caps: ['Area = ?'] }),
        trick: 'পুরো বৃত্ত 154 × (r/7)², তারপর θ/360 ভগ্নাংশ — বা আগে চাপ বের থাকলে ½ × l × r।',
      });
    },
  },
  {
    id: 'parch', lvl: 2, bn: 'দুই সমান্তরাল জ্যা-এর দূরত্ব',
    gen() {
      let R, L;
      do { R = pick(RS); L = LEGS[R]; } while (L.length < 2);
      const [p, q] = shuffle(L).slice(0, 2), [h1, d1] = p, [h2, d2] = q, same = Math.random() < 0.5;
      return mk({
        en: `Two parallel chords of lengths ${2 * h1} cm and ${2 * h2} cm are drawn in a circle of radius ${R} cm, on ${same ? 'the same side' : 'opposite sides'} of the centre. Find the distance between the chords.`,
        bn: `${R} সেমি ব্যাসার্ধের বৃত্তে কেন্দ্রের ${same ? 'একই পাশে' : 'বিপরীত পাশে'} ${2 * h1} সেমি ও ${2 * h2} সেমি দৈর্ঘ্যের দুটি সমান্তরাল জ্যা আছে। জ্যা দুটির মধ্যে দূরত্ব কত?`,
        ans: same ? Math.abs(d1 - d2) : d1 + d2, unit: ' cm', wrong: [same ? d1 + d2 : Math.abs(d1 - d2), Math.abs(h1 - h2), h1 + h2],
        steps: [`প্রথম জ্যা: কেন্দ্র থেকে দূরত্ব = √(${R}² − ${h1}²) = ${d1}`, `দ্বিতীয় জ্যা: √(${R}² − ${h2}²) = ${d2}`, same ? `একই পাশে: দূরত্ব = |${d1} − ${d2}| = ${Math.abs(d1 - d2)} সেমি` : `বিপরীত পাশে: দূরত্ব = ${d1} + ${d2} = ${d1 + d2} সেমি`],
        fig: FIG.parch({ R, h1, h2, d1, d2, same }),
        trick: 'Triplet থেকে d₁, d₂ এক নজরে (R = 25: 7-24, 15-20); একই পাশে বিয়োগ, বিপরীতে যোগ।',
      });
    },
  },
  {
    id: 'incirc', lvl: 2, bn: 'অন্তর্বৃত্তের স্পর্শক-দৈর্ঘ্য ও স্পর্শক চতুর্ভুজ',
    gen() {
      if (Math.random() < 0.4) {
        let AB, BC, CD, AD;
        do { AB = ri(5, 30); BC = ri(5, 30); CD = ri(5, 30); AD = AB + CD - BC; } while (AD < 3 || AD > 40);
        return mk({
          en: `A circle touches all four sides of a quadrilateral ABCD. If AB = ${AB} cm, BC = ${BC} cm and CD = ${CD} cm, find AD.`,
          bn: `একটি বৃত্ত চতুর্ভুজ ABCD-র চার বাহুকেই স্পর্শ করে। AB = ${AB} সেমি, BC = ${BC} সেমি ও CD = ${CD} সেমি হলে AD কত?`,
          ans: AD, unit: ' cm', wrong: [AB + BC - CD, BC + CD - AB, (AB + BC + CD) / 3].filter((v) => v !== AD),
          steps: ['বহিঃস্থ বিন্দু থেকে দুই স্পর্শক সমান, তাই AB + CD = BC + AD', `${AB} + ${CD} = ${BC} + AD`, `AD = ${AB + CD} − ${BC} = ${AD} সেমি`],
          fig: FIG.tquad({ AB, BC, CD }),
          trick: 'AD = AB + CD − BC সরাসরি (বিপরীত বাহুর যোগফল সমান)।',
        });
      }
      let a, b, c;
      do { a = ri(5, 30); b = ri(5, 30); c = ri(5, 30); } while (a + b <= c || b + c <= a || a + c <= b || (a + b + c) % 2);
      const s = (a + b + c) / 2, q = pick([['BD', s - b, 'B'], ['CD', s - c, 'C'], ['AF', s - a, 'A'], ['CE', s - c, 'C'], ['BF', s - b, 'B'], ['AE', s - a, 'A']]);
      return mk({
        en: `The incircle of △ABC touches BC, CA and AB at D, E and F respectively. If BC = ${a} cm, CA = ${b} cm and AB = ${c} cm, find ${q[0]}.`,
        bn: `△ABC-র অন্তর্বৃত্ত BC, CA ও AB-কে যথাক্রমে D, E ও F বিন্দুতে স্পর্শ করে। BC = ${a} সেমি, CA = ${b} সেমি ও AB = ${c} সেমি হলে ${q[0]} কত?`,
        ans: q[1], unit: ' cm', wrong: [s - a, s - b, s - c, s, a / 2].filter((v) => v !== q[1]),
        steps: [`s = (${a} + ${b} + ${c})/2 = ${s}`, `শীর্ষ ${q[2]} থেকে দুই স্পর্শক সমান = s − (${q[2]}-এর বিপরীত বাহু)`, `${q[0]} = ${s} − ${q[2] === 'A' ? a : q[2] === 'B' ? b : c} = ${q[1]} সেমি`],
        fig: FIG.incirc({ a, b, c, ask: q[0] }),
        trick: 'শীর্ষ থেকে স্পর্শক = s − বিপরীত বাহু; বা (শীর্ষের দুই বাহুর যোগ − বিপরীত বাহু)/2।',
      });
    },
  },
  {
    id: 'inscr', lvl: 2, bn: 'বৃত্তে অন্তর্লিখিত বর্গ, ত্রিভুজ, আয়ত',
    gen() {
      const mode = pick(['sqA', 'sqS', 'eqS', 'eqR', 'rect', 'ratio', 'shd', 'shd']);
      const k = ri(2, 20);
      if (mode === 'shd') {
        const m = ri(1, 5), r = 7 * m, quarter = Math.random() < 0.5;
        return mk({
          en: quarter ? `Four quarter circles of radius ${r} cm are drawn with centres at the four corners of a square of side ${2 * r} cm. Find the area of the square not covered by them. (Take π = 22/7)` : `A circle is inscribed in a square of side ${2 * r} cm. Find the area of the region inside the square but outside the circle. (Take π = 22/7)`,
          bn: quarter ? `${2 * r} সেমি বাহুর বর্গের চার কোণকে কেন্দ্র করে ${r} সেমি ব্যাসার্ধের চারটি পাদবৃত্ত আঁকা হলো। বর্গের যে অংশ ঢাকা পড়েনি তার ক্ষেত্রফল কত? (π = 22/7)` : `${2 * r} সেমি বাহুর বর্গে একটি বৃত্ত অন্তর্লিখিত। বর্গের ভেতরে কিন্তু বৃত্তের বাইরের অংশের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: 42 * m * m, unit: ' cm²', wrong: [154 * m * m, 196 * m * m, 21 * m * m],
          steps: [`বর্গের ক্ষেত্রফল = ${2 * r}² = ${196 * m * m}`, quarter ? `চার পাদবৃত্ত = 4 × ¼πr² = πr² = 22/7 × ${r}² = ${154 * m * m}` : `বৃত্ত = πr² = 22/7 × ${r}² = ${154 * m * m}`, `ছায়াকৃত অংশ = ${196 * m * m} − ${154 * m * m}`, `= ${42 * m * m} বর্গ সেমি`],
          fig: FIG.shade(quarter ? 'quarter' : 'sq', r, `${quarter ? 2 * r : r}`),
          trick: 'দুটো ছবিই এক উত্তর: (2r)² − πr² = (6/7)r² → r = 7m হলে 42m²।',
        });
      }
      if (mode === 'sqA') return mk({
        en: `A square is inscribed in a circle of radius ${k} cm. Find the area of the square.`, bn: `${k} সেমি ব্যাসার্ধের বৃত্তে একটি বর্গ অন্তর্লিখিত। বর্গের ক্ষেত্রফল কত?`,
        ans: 2 * k * k, unit: ' cm²', wrong: [4 * k * k, k * k, (22 / 7) * k * k],
        steps: ['বর্গের কর্ণ = বৃত্তের ব্যাস = ' + 2 * k, 'বর্গের ক্ষেত্রফল = কর্ণ²/2', `= ${4 * k * k}/2 = ${2 * k * k} বর্গ সেমি`],
        fig: FIG.poly({ n: 4, R: k, rot: 45, fill: true, lab: [['O', 'A', `${k}`, 'B']], caps: ['Area = ?'] }),
        trick: 'বৃত্তে বর্গ: ক্ষেত্রফল = d²/2 = 2r² — এক ধাপে।',
      });
      if (mode === 'sqS') return mkS({
        en: `A square is inscribed in a circle of diameter ${2 * k} cm. Find the side of the square.`, bn: `${2 * k} সেমি ব্যাসের বৃত্তে অন্তর্লিখিত বর্গের বাহু কত?`,
        ans: sur(k, 2), wrong: [sur(2 * k, 2), sur(k, 3), sur(2 * k, 1), sur(k, 1)],
        steps: ['বর্গের কর্ণ = ব্যাস = ' + 2 * k, 'বাহু = কর্ণ/√2', `= ${2 * k}/√2 = ${sur(k, 2, ' সেমি')}`],
        fig: FIG.poly({ n: 4, R: k, rot: 45, diag: `${2 * k}`, lab: [['A', 'B', '?', 'O']] }),
        trick: 'বাহু = কর্ণ/√2 = r√2 — ব্যাস দিলে অর্ধেক করে √2 লাগাও।',
      });
      if (mode === 'eqS') return mkS({
        en: `An equilateral triangle is inscribed in a circle of radius ${k} cm. Find the side of the triangle.`, bn: `${k} সেমি ব্যাসার্ধের বৃত্তে অন্তর্লিখিত সমবাহু ত্রিভুজের বাহু কত?`,
        ans: sur(k, 3), wrong: [sur(2 * k, 3), sur(k, 2), sur(3 * k, 1), sur(1.5 * k, 1)],
        steps: ['সমবাহু ত্রিভুজে R = a/√3', `a = R√3 = ${k}√3`, `= ${sur(k, 3, ' সেমি')}`],
        fig: FIG.poly({ n: 3, R: k, rot: 90, lab: [['O', 'A', `${k}`, 'B'], ['B', 'C', '?', 'O']] }),
        trick: 'সমবাহু ত্রিভুজ: a = R√3 = 2√3 r।',
      });
      if (mode === 'eqR') return mkS({
        en: `Find the radius of the circle circumscribing an equilateral triangle of side ${3 * k} cm.`, bn: `${3 * k} সেমি বাহুর সমবাহু ত্রিভুজের পরিবৃত্তের ব্যাসার্ধ কত?`,
        ans: sur(k, 3), wrong: [sur(3 * k, 3), sur(k, 2), sur(1.5 * k, 1), sur(k / 2, 3)],
        steps: ['R = a/√3', `= ${3 * k}/√3`, `= ${3 * k}√3/3 = ${sur(k, 3, ' সেমি')}`],
        fig: FIG.poly({ n: 3, R: k * Math.sqrt(3), rot: 90, lab: [['B', 'C', `${3 * k}`, 'O'], ['O', 'A', '?', 'B']] }),
        trick: 'R = a/√3 = a√3/3 — বাহু 3-এর গুণিতক হলে উত্তর (a/3)√3।',
      });
      if (mode === 'rect') {
        const [l, b, d] = trip(60);
        return mk({
          en: `A rectangle of sides ${l} cm and ${b} cm is inscribed in a circle. Find the radius of the circle.`, bn: `${l} সেমি ও ${b} সেমি বাহুর একটি আয়তক্ষেত্র বৃত্তে অন্তর্লিখিত। বৃত্তের ব্যাসার্ধ কত?`,
          ans: d / 2, unit: ' cm', wrong: [d, (l + b) / 2, Math.max(l, b) / 2],
          steps: ['আয়তক্ষেত্রের কর্ণ = বৃত্তের ব্যাস', `কর্ণ = √(${l * l} + ${b * b}) = ${d}`, `ব্যাসার্ধ = ${d}/2 = ${f(d / 2)} সেমি`],
          fig: FIG.rect(l, b),
          trick: 'বাহু দুটো triplet-এর অংশ হলে কর্ণ সরাসরি; ব্যাসার্ধ = কর্ণ/2।',
        });
      }
      const sh = pick([['a square', 'বর্গ', '2 : 1', 'R = a/√2, r = a/2 → R² : r² = 2 : 1'], ['an equilateral triangle', 'সমবাহু ত্রিভুজ', '4 : 1', 'R = 2r → R² : r² = 4 : 1'], ['a regular hexagon', 'সুষম ষড়ভুজ', '4 : 3', 'R = a, r = (√3/2)a → R² : r² = 4 : 3']]);
      return mkS({
        en: `Find the ratio of the area of the circumcircle to the area of the incircle of ${sh[0]}.`, bn: `একটি ${sh[1]}-এর পরিবৃত্ত ও অন্তর্বৃত্তের ক্ষেত্রফলের অনুপাত কত?`,
        ans: sh[2], wrong: ['2 : 1', '4 : 1', '4 : 3', '√2 : 1', '3 : 1'].filter((x) => x !== sh[2]),
        steps: ['বৃত্তের ক্ষেত্রফল ∝ ব্যাসার্ধ²', sh[3], `অনুপাত = ${sh[2]}`],
        fig: FIG.poly({ n: sh[2] === '2 : 1' ? 4 : sh[2] === '4 : 1' ? 3 : 6, R: 1, rot: sh[2] === '2 : 1' ? 45 : 90, incircle: true, caps: ['circumcircle : incircle = ?'] }),
        trick: 'বর্গ 2 : 1, সমবাহু ত্রিভুজ 4 : 1, ষড়ভুজ 4 : 3।',
      });
    },
  },
  {
    id: 'rchord', lvl: 2, bn: 'জ্যা দ্বারা উৎপন্ন কোণ',
    gen() {
      const mode = pick(['radius', 'theta', 'oab']);
      if (mode === 'radius') {
        const minor = Math.random() < 0.5, eq = pick([['equal to the radius', 'ব্যাসার্ধের সমান', 60], ['equal to r√2 (r = radius)', 'r√2-এর সমান (r = ব্যাসার্ধ)', 90], ['equal to r√3 (r = radius)', 'r√3-এর সমান (r = ব্যাসার্ধ)', 120]]);
        const th = eq[2];
        return mk({
          en: `A chord of a circle is ${eq[0]}. Find the angle subtended by the chord at a point on the ${minor ? 'minor' : 'major'} arc.`,
          bn: `একটি বৃত্তের জ্যা ${eq[1]}। ${minor ? 'ক্ষুদ্র' : 'বৃহৎ'} চাপের কোনো বিন্দুতে জ্যাটি কত কোণ উৎপন্ন করে?`,
          ans: minor ? 180 - th / 2 : th / 2, unit: '°', wrong: [minor ? th / 2 : 180 - th / 2, th, 180 - th],
          steps: ['জ্যা-এর দুই প্রান্ত কেন্দ্রের সাথে যোগ করো: OA = OB = r', `কেন্দ্রে কোণ = ${th}° (${th === 60 ? 'OAB সমবাহু' : th === 90 ? 'r² + r² = 2r²' : 'কোসাইন নিয়মে 3r² = 2r² − 2r²cosθ'})`, `বৃহৎ চাপে কোণ = ${th}°/2 = ${th / 2}°`, ...(minor ? [`ক্ষুদ্র চাপে = 180° − ${th / 2}° = ${180 - th / 2}°`] : [])],
          fig: FIG.arc({ th, side: minor ? 'minor' : 'major', ab: th === 60 ? 'r' : th === 90 ? 'r√2' : 'r√3', oa: 'r', lc: '?' }),
          trick: 'জ্যা = r → 30°/150°, r√2 → 45°/135°, r√3 → 60°/120°।',
        });
      }
      if (mode === 'oab') {
        const x = ri(20, 75);
        return mk({
          en: `AB is a chord of a circle with centre O and C is a point on the major arc. If ∠OAB = ${x}°, find ∠ACB.`,
          bn: `O কেন্দ্রবিশিষ্ট বৃত্তে AB একটি জ্যা এবং C বৃহৎ চাপের একটি বিন্দু। ∠OAB = ${x}° হলে ∠ACB কত?`,
          ans: 90 - x, unit: '°', wrong: [180 - 2 * x, x, 90 + x],
          steps: ['OA = OB, তাই ∠OBA = ∠OAB = ' + x + '°', `∠AOB = 180° − 2 × ${x}° = ${180 - 2 * x}°`, `∠ACB = ${180 - 2 * x}°/2 = ${90 - x}°`],
          fig: FIG.arc({ th: 180 - 2 * x, oab: dg(x), lc: '?' }),
          trick: 'শর্টকাট: ∠ACB = 90° − ∠OAB।',
        });
      }
      const th = 2 * ri(15, 80);
      return mk({
        en: `A chord AB of a circle with centre O subtends ∠AOB = ${th}°. Find ∠OAB.`, bn: `O কেন্দ্রবিশিষ্ট বৃত্তে জ্যা AB কেন্দ্রে ∠AOB = ${th}° উৎপন্ন করে। ∠OAB কত?`,
        ans: (180 - th) / 2, unit: '°', wrong: [th / 2, 180 - th, 90 + th / 2],
        steps: ['OA = OB (ব্যাসার্ধ), তাই △OAB সমদ্বিবাহু', `∠OAB = (180° − ${th}°)/2`, `= ${(180 - th) / 2}°`],
        fig: FIG.arc({ th, lo: dg(th), oab: '?', noC: true }),
        trick: 'সরাসরি: ∠OAB = 90° − θ/2।',
      });
    },
  },
  {
    id: 'common', lvl: 3, bn: 'দুই বৃত্তের সাধারণ স্পর্শক',
    gen() {
      if (Math.random() < 0.2) {
        let L, M;
        do { M = ri(2, 20); L = M + 2 * ri(1, 10); } while (L > 40);
        return mk({
          en: `For two circles, the length of a direct common tangent is ${L} cm and that of a transverse common tangent is ${M} cm. Find the product of their radii (in cm²).`,
          bn: `দুটি বৃত্তের সরল সাধারণ স্পর্শকের দৈর্ঘ্য ${L} সেমি এবং তির্যক সাধারণ স্পর্শকের দৈর্ঘ্য ${M} সেমি। দুই ব্যাসার্ধের গুণফল কত?`,
          ans: (L * L - M * M) / 4, wrong: [L * L - M * M, (L * L + M * M) / 4, (L * L - M * M) / 2],
          steps: [`L² = d² − (r₁ − r₂)², M² = d² − (r₁ + r₂)²`, 'L² − M² = (r₁ + r₂)² − (r₁ − r₂)² = 4r₁r₂', `r₁r₂ = (${L * L} − ${M * M})/4`, `= ${(L * L - M * M) / 4}`],
          fig: FIG.two({ R: Math.sqrt((L * L - M * M) / 4), r: Math.sqrt((L * L - M * M) / 4), d: L, tan: 'direct', tl: `${L}`, tan2: 'trans', tl2: `${M}`, caps: ['r₁ × r₂ = ?'] }),
          trick: 'L² − M² = 4r₁r₂ — d জানা লাগে না।',
        });
      }
      const [x, L, d] = trip(60), direct = Math.random() < 0.5;
      let r1, r2;
      if (direct) { r2 = ri(2, 12); r1 = r2 + x; } else { r2 = ri(1, x - 1); r1 = x - r2; }
      const other = Math.sqrt(Math.max(0, d * d - (direct ? (r1 + r2) ** 2 : (r1 - r2) ** 2)));
      if (Math.random() < 0.3) return mk({
        en: `The length of the ${direct ? 'direct' : 'transverse'} common tangent of two circles of radii ${r1} cm and ${r2} cm is ${L} cm. Find the distance between their centres.`,
        bn: `${r1} সেমি ও ${r2} সেমি ব্যাসার্ধের দুটি বৃত্তের ${direct ? 'সরল' : 'তির্যক'} সাধারণ স্পর্শকের দৈর্ঘ্য ${L} সেমি। কেন্দ্রদ্বয়ের দূরত্ব কত?`,
        ans: d, unit: ' cm', wrong: [L + x, Math.round(Math.sqrt(L * L + (direct ? (r1 + r2) ** 2 : (r1 - r2) ** 2)) * 100) / 100, d + 2],
        steps: [direct ? 'd² = L² + (r₁ − r₂)²' : 'd² = L² + (r₁ + r₂)²', `= ${L * L} + ${x * x} = ${d * d}`, `d = ${d} সেমি`],
        fig: FIG.two({ R: r1, r: r2, d, Rl: `${r1}`, rl: `${r2}`, dl: '?', tan: direct ? 'direct' : 'trans', tl: `${L}` }),
        trick: 'd² = L² + (r₁ ∓ r₂)² — প্রায়ই triplet (L, r₁ ∓ r₂, d) হয়, সরাসরি পড়ে নাও।',
      });
      return mk({
        en: `Two circles of radii ${r1} cm and ${r2} cm have their centres ${d} cm apart. Find the length of the ${direct ? 'direct' : 'transverse'} common tangent.`,
        bn: `${r1} সেমি ও ${r2} সেমি ব্যাসার্ধের দুটি বৃত্তের কেন্দ্রের দূরত্ব ${d} সেমি। ${direct ? 'সরল (direct)' : 'তির্যক (transverse)'} সাধারণ স্পর্শকের দৈর্ঘ্য কত?`,
        ans: L, unit: ' cm', wrong: [Math.round(other * 100) / 100, d, L + 2],
        steps: direct
          ? ['সরল সাধারণ স্পর্শক = √[d² − (r₁ − r₂)²]', `= √[${d}² − (${r1} − ${r2})²]`, `= √(${d * d} − ${x * x}) = √${L * L}`, `= ${L} সেমি`]
          : ['তির্যক সাধারণ স্পর্শক = √[d² − (r₁ + r₂)²]', `= √[${d}² − (${r1} + ${r2})²]`, `= √(${d * d} − ${x * x}) = √${L * L}`, `= ${L} সেমি`],
        fig: FIG.two({ R: r1, r: r2, d, Rl: `${r1}`, rl: `${r2}`, dl: `${d}`, tan: direct ? 'direct' : 'trans', tl: '?' }),
        trick: '(d, r₁ ∓ r₂) জোড়া দেখে triplet-এর বাকি বাহুই স্পর্শক; তির্যক "ক্রস" করে তাই যোগ।',
      });
    },
  },
  {
    id: 'dtcomm', lvl: 3, bn: 'স্পর্শকারী বৃত্ত: স্পর্শক 2√(r₁r₂) ও তিন বৃত্ত',
    gen() {
      const z = Math.random();
      if (z < 0.15) {
        const [p0, q0, h0] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), k = ri(1, 3);
        let [p, q, h] = [p0 * k, q0 * k, h0 * k];
        if (Math.random() < 0.5) [p, q] = [q, p];
        const x = (p + q - h) / 2, a = p - x, b = q - x;
        return mk({
          en: `Three circles with centres A, B and C touch one another externally. Their radii are ${a} cm, ${b} cm and x cm. If ∠ACB = 90°, find x.`,
          bn: `A, B, C কেন্দ্রবিশিষ্ট তিনটি বৃত্ত পরস্পরকে বাইরে থেকে স্পর্শ করে। ব্যাসার্ধ ${a} সেমি, ${b} সেমি ও x সেমি। ∠ACB = 90° হলে x কত?`,
          ans: x, unit: ' cm', wrong: [x + 1, Math.abs(a - b) === x ? x + 2 : Math.abs(a - b) || x + 2, (a + b) / 2 === x ? x + 3 : (a + b) / 2],
          steps: [`AC = ${a} + x, BC = ${b} + x, AB = ${a + b}`, `(${a} + x)² + (${b} + x)² = ${a + b}² → x² + ${a + b}x − ${a * b} = 0`, `(x − ${x})(x + ${a + b + x}) = 0`, `x = ${x} সেমি`],
          fig: FIG.three({ a, b, c: x, la: [`${a}`, `${b}`, `${b}`, 'x', 'x', `${a}`], rt: true, caps: ['x = ?'] }),
          trick: 'x² + (a + b)x = ab — অপশন বসিয়ে মেলাও; ছোট পূর্ণসংখ্যাই উত্তর।',
        });
      }
      if (z < 0.3) {
        const m = ri(1, 4), r = 7 * m, M = m * m;
        return mkS({
          en: `Three equal circles, each of radius ${r} cm, touch one another externally. Find the area of the region enclosed between them. (Take π = 22/7)`,
          bn: `${r} সেমি ব্যাসার্ধের তিনটি সমান বৃত্ত পরস্পরকে বাইরে থেকে স্পর্শ করে। তাদের মাঝে ঘেরা অংশের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: `(${49 * M}√3 − ${77 * M}) cm²`, wrong: [`(${196 * M}√3 − ${77 * M}) cm²`, `(${49 * M}√3 − ${154 * M}) cm²`, `(${98 * M}√3 − ${77 * M}) cm²`, `(${49 * M}√3 − ${38.5 * M}) cm²`],
          steps: [`কেন্দ্র তিনটি ${2 * r} বাহুর সমবাহু ত্রিভুজ: ক্ষেত্রফল = (√3/4) × ${2 * r}² = ${49 * M}√3`, 'তিন কোণে তিনটি 60° বৃত্তকলা = মোট 180° = অর্ধবৃত্ত', `অর্ধবৃত্ত = ½ × 22/7 × ${r}² = ${77 * M}`, `ঘেরা অংশ = (${49 * M}√3 − ${77 * M}) বর্গ সেমি`],
          fig: FIG.three({ a: r, b: r, c: r, shade: true, caps: [`r = ${r}`, 'Shaded area = ?'] }),
          trick: 'সূত্র: r²(√3 − π/2) — ত্রিভুজ √3r² থেকে অর্ধবৃত্ত বাদ।',
        });
      }
      if (Math.random() < 0.55) {
        let p, q;
        do { p = ri(1, 6); q = ri(1, 7); } while (p >= q);
        const t = ri(1, 4), r1 = q * q * t, r2 = p * p * t;
        return mk({
          en: `Two circles of radii ${r1} cm and ${r2} cm touch each other externally. Find the length of their direct common tangent.`,
          bn: `${r1} সেমি ও ${r2} সেমি ব্যাসার্ধের দুটি বৃত্ত পরস্পরকে বাইরে থেকে স্পর্শ করে। সরল সাধারণ স্পর্শকের দৈর্ঘ্য কত?`,
          ans: 2 * p * q * t, unit: ' cm', wrong: [p * q * t, r1 + r2, r1 - r2],
          steps: ['d = r₁ + r₂, তাই স্পর্শক² = (r₁ + r₂)² − (r₁ − r₂)² = 4r₁r₂', `স্পর্শক = 2√(${r1} × ${r2}) = 2√${r1 * r2}`, `= 2 × ${p * q * t} = ${2 * p * q * t} সেমি`],
          fig: FIG.two({ R: r1, r: r2, d: r1 + r2, Rl: `${r1}`, rl: `${r2}`, tan: 'direct', tl: '?' }),
          trick: '2√(r₁r₂): ব্যাসার্ধ পূর্ণবর্গের গুণিতক হলে মুখে মুখে (9 ও 4 → 2 × 6 = 12)।',
        });
      }
      let a, b, c;
      do { a = ri(2, 15); b = ri(2, 15); c = ri(2, 15); } while (new Set([a, b, c]).size < 2);
      const P = b + c, Q = c + a, Rr = a + b;
      const ask = pick(['per', 'rad']);
      if (ask === 'per') return mk({
        en: `Three circles of radii ${a} cm, ${b} cm and ${c} cm touch one another externally. Find the perimeter of the triangle formed by joining their centres.`,
        bn: `${a} সেমি, ${b} সেমি ও ${c} সেমি ব্যাসার্ধের তিনটি বৃত্ত পরস্পরকে বাইরে থেকে স্পর্শ করে। কেন্দ্রগুলো যোগ করে তৈরি ত্রিভুজের পরিসীমা কত?`,
        ans: 2 * (a + b + c), unit: ' cm', wrong: [a + b + c, 3 * (a + b + c), 4 * (a + b + c)],
        steps: ['দুই কেন্দ্রের দূরত্ব = দুই ব্যাসার্ধের যোগফল', `বাহু = ${a + b}, ${b + c}, ${c + a}`, `পরিসীমা = 2(${a} + ${b} + ${c}) = ${2 * (a + b + c)} সেমি`],
        fig: FIG.three({ a, b, c, caps: ['Perimeter = ?'] }),
        trick: 'পরিসীমা = 2(r₁ + r₂ + r₃) — যোগ করে দ্বিগুণ।',
      });
      return mk({
        en: `Three circles touch one another externally. The distances between their centres are ${Rr} cm, ${P} cm and ${Q} cm. Find the radius of the smallest circle.`,
        bn: `তিনটি বৃত্ত পরস্পরকে বাইরে থেকে স্পর্শ করে। কেন্দ্রগুলোর পারস্পরিক দূরত্ব ${Rr} সেমি, ${P} সেমি ও ${Q} সেমি। সবচেয়ে ছোট বৃত্তের ব্যাসার্ধ কত?`,
        ans: Math.min(a, b, c), unit: ' cm', wrong: [Math.max(a, b, c), (a + b + c) / 3, Math.min(P, Q, Rr) / 2].filter((v) => v !== Math.min(a, b, c)),
        steps: [`r₁ + r₂ + r₃ = (${Rr} + ${P} + ${Q})/2 = ${a + b + c}`, `প্রতিটি ব্যাসার্ধ = মোট − বিপরীত দূরত্ব: ${a + b + c} − ${P} = ${a}, ${a + b + c} − ${Q} = ${b}, ${a + b + c} − ${Rr} = ${c}`, `ক্ষুদ্রতম = ${Math.min(a, b, c)} সেমি`],
        fig: FIG.three({ a, b, c, mode: 'd', caps: ['smallest radius = ?'] }),
        trick: 'ক্ষুদ্রতম r = (মোট দূরত্ব)/2 − বৃহত্তম দূরত্ব (r = s − বিপরীত বাহু)।',
      });
    },
  },
  {
    id: 'cchord', lvl: 3, bn: 'দুই বৃত্তের সাধারণ জ্যা',
    gen() {
      if (Math.random() < 0.2) {
        const r = ri(3, 30);
        return mkS({
          en: `Two equal circles, each of radius ${r} cm, pass through each other's centres. Find the length of their common chord.`,
          bn: `${r} সেমি ব্যাসার্ধের দুটি সমান বৃত্ত পরস্পরের কেন্দ্র দিয়ে যায়। সাধারণ জ্যা-এর দৈর্ঘ্য কত?`,
          ans: sur(r, 3), wrong: [sur(r, 1), sur(r, 2), sur(2 * r, 3), sur(r / 2, 3)],
          steps: [`কেন্দ্রদ্বয়ের দূরত্ব = r = ${r}; সাধারণ জ্যা কেন্দ্র-রেখাকে মাঝখানে (${f(r / 2)} দূরে) লম্বভাবে কাটে`, `অর্ধ-জ্যা = √(${r}² − ${f(r / 2)}²) = (√3/2) × ${r}`, `জ্যা = ${sur(r, 3)}`],
          fig: FIG.two({ R: r, r, d: r, Rl: `${r}`, chord: true, cl: '?' }),
          trick: 'দুই কেন্দ্র আর ছেদবিন্দু মিলে সমবাহু ত্রিভুজ — জ্যা = 2 × উচ্চতা = r√3।',
        });
      }
      const h = pick(HS), [p, q] = shuffle(HC[h]).slice(0, 2), [d1, r1] = p, [d2, r2] = q, d = d1 + d2;
      if (Math.random() < 0.6) return mk({
        en: `Two circles of radii ${r1} cm and ${r2} cm intersect each other, and the distance between their centres is ${d} cm. Find the length of their common chord.`,
        bn: `${r1} সেমি ও ${r2} সেমি ব্যাসার্ধের দুটি বৃত্ত পরস্পরকে ছেদ করে এবং কেন্দ্রদ্বয়ের দূরত্ব ${d} সেমি। সাধারণ জ্যা-এর দৈর্ঘ্য কত?`,
        ans: 2 * h, unit: ' cm', wrong: [h, r1 + r2 - d, 2 * Math.min(r1, r2)],
        steps: ['সাধারণ জ্যা কেন্দ্র-রেখার উপর লম্ব ও তার দ্বারা সমদ্বিখণ্ডিত; অর্ধ-জ্যা = h', `কেন্দ্র থেকে জ্যা-এর দূরত্ব x ও ${d} − x: ${r1}² − x² = ${r2}² − (${d} − x)²`, `সমাধানে x = ${d1}, h = √(${r1}² − ${d1}²) = ${h}`, `জ্যা = 2 × ${h} = ${2 * h} সেমি`],
        fig: FIG.two({ R: r1, r: r2, d, Rl: `${r1}`, rl: `${r2}`, dl: `${d}`, chord: true, cl: '?' }),
        trick: 'Triplet জোড়া খোঁজো যাদের একটা বাহু একই (h): যেমন 9-12-15 ও 16-12-20 → d = 25, জ্যা = 24।',
      });
      return mk({
        en: `Two circles of radii ${r1} cm and ${r2} cm intersect, and their common chord is ${2 * h} cm long. Find the distance between their centres (centres on opposite sides of the chord).`,
        bn: `${r1} সেমি ও ${r2} সেমি ব্যাসার্ধের দুটি বৃত্ত ছেদ করে এবং সাধারণ জ্যা ${2 * h} সেমি। কেন্দ্রদ্বয়ের দূরত্ব কত (কেন্দ্র দুটি জ্যা-র দুই পাশে)?`,
        ans: d, unit: ' cm', wrong: [Math.abs(d1 - d2) || d + 3, r1 + r2, d1 * 2],
        steps: [`অর্ধ-জ্যা = ${h}`, `প্রথম কেন্দ্র থেকে জ্যা: √(${r1}² − ${h}²) = ${d1}`, `দ্বিতীয় কেন্দ্র থেকে: √(${r2}² − ${h}²) = ${d2}`, `দূরত্ব = ${d1} + ${d2} = ${d} সেমি`],
        fig: FIG.two({ R: r1, r: r2, d, Rl: `${r1}`, rl: `${r2}`, dl: '?', chord: true, cl: `${2 * h}` }),
        trick: 'অর্ধ-জ্যা h দিয়ে দুই triplet: d = √(r₁² − h²) + √(r₂² − h²) — একই পাশে হলে বিয়োগ।',
      });
    },
  },
  {
    id: 'cycang', lvl: 3, bn: 'বৃত্তস্থ চতুর্ভুজের কঠিন কোণ',
    gen() {
      const mode = pick(['diag', 'diam', 'iso', 'acd', 'xeq']);
      if (mode === 'acd') {
        const x = ri(15, 75);
        return mk({
          en: `ABCD is a cyclic quadrilateral in which AB is a diameter of the circle. If ∠ACD = ${x}°, find ∠BAD.`,
          bn: `ABCD একটি বৃত্তস্থ চতুর্ভুজ এবং AB বৃত্তের ব্যাস। ∠ACD = ${x}° হলে ∠BAD কত?`,
          ans: 90 - x, unit: '°', wrong: [x, 180 - x, 90 + x],
          steps: [`∠ABD = ∠ACD = ${x}° (একই জ্যা AD-র উপর)`, '∠ADB = 90° (অর্ধবৃত্তস্থ কোণ)', `∠BAD = 180° − 90° − ${x}°`, `= ${90 - x}°`],
          fig: FIG.four({ arcs: [180, 90 - x, 90 - x, 2 * x], s0: 180, O: true, segs: [['A', 'B', { accent: true }], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C'], ['B', 'D']], angs: [['C', 'A', 'D', dg(x)], ['A', 'B', 'D', '?']] }),
          trick: 'সরাসরি: ∠BAD = 90° − ∠ACD।',
        });
      }
      if (mode === 'xeq') {
        let x, p, q, g = 0;
        do { x = ri(2, 9); p = 2 * ri(3, 20); q = (180 - (p * x) / 2) / x; } while ((!Number.isInteger(q) || q <= p / 2 || p * x >= 180) && g++ < 300);
        if (!Number.isInteger(q) || p * x >= 180) return this.gen();
        return mk({
          en: `PQRS is a quadrilateral inscribed in a circle with centre O, with R on the minor arc QS. If ∠QOS = ${p}x° and ∠QRS = ${q}x°, find x.`,
          bn: `O কেন্দ্রের বৃত্তে PQRS অন্তর্লিখিত চতুর্ভুজ, R ক্ষুদ্র চাপ QS-এর উপর। ∠QOS = ${p}x° এবং ∠QRS = ${q}x° হলে x কত?`,
          ans: x, wrong: [x + 1, 2 * x, x + 2, Math.max(1, x - 1)],
          steps: [`∠QPS = ∠QOS/2 = ${p / 2}x° (P বৃহৎ চাপে)`, '∠QPS + ∠QRS = 180° (বিপরীত কোণ)', `${p / 2}x + ${q}x = 180 → ${p / 2 + q}x = 180`, `x = ${x}`],
          fig: FIG.four({ names: ['P', 'Q', 'R', 'S'], arcs: [180 - (p * x) / 2, (p * x) / 2, (p * x) / 2, 180 - (p * x) / 2], s0: 90, O: true, segs: [['P', 'Q'], ['Q', 'R'], ['R', 'S'], ['S', 'P'], ['O', 'Q', { w: 1.6 }], ['O', 'S', { w: 1.6 }]], angs: [['O', 'Q', 'S', `${p}x`, { r: 18 }], ['R', 'Q', 'S', `${q}x`]], caps: ['x = ?'] }),
          trick: 'কেন্দ্রের কোণের অর্ধেক + বিপরীত কোণ = 180°।',
        });
      }
      if (mode === 'diag') {
        let x, y;
        do { x = ri(20, 70); y = ri(20, 70); } while (x + y >= 150);
        return mk({
          en: `ABCD is a cyclic quadrilateral. If ∠BAC = ${x}° and ∠CAD = ${y}°, find ∠BCD.`,
          bn: `ABCD একটি বৃত্তস্থ চতুর্ভুজ। ∠BAC = ${x}° এবং ∠CAD = ${y}° হলে ∠BCD কত?`,
          ans: 180 - x - y, unit: '°', wrong: [x + y, 180 - x, 2 * (x + y) > 180 ? 360 - 2 * (x + y) : 2 * (x + y)],
          steps: [`∠BAD = ∠BAC + ∠CAD = ${x}° + ${y}° = ${x + y}°`, '∠BCD = 180° − ∠BAD (বিপরীত কোণ)', `= ${180 - x - y}°`],
          fig: FIG.four({ arcs: [180 - x - y, 2 * x, 2 * y, 180 - x - y], segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']], angs: [['A', 'B', 'C', dg(x), { r: 34 }], ['A', 'C', 'D', dg(y), { r: 20 }], ['C', 'B', 'D', '?']] }),
          trick: 'সরাসরি: ∠BCD = 180° − (x + y)।',
        });
      }
      if (mode === 'diam') {
        const x = ri(95, 165);
        return mk({
          en: `ABCD is a cyclic quadrilateral in which AB is a diameter of the circle. If ∠ADC = ${x}°, find ∠BAC.`,
          bn: `ABCD একটি বৃত্তস্থ চতুর্ভুজ এবং AB বৃত্তের ব্যাস। ∠ADC = ${x}° হলে ∠BAC কত?`,
          ans: x - 90, unit: '°', wrong: [180 - x, 90 - (x - 90) / 2, x / 2],
          steps: [`∠ABC = 180° − ${x}° = ${180 - x}° (বিপরীত কোণ)`, '∠ACB = 90° (অর্ধবৃত্তস্থ কোণ)', `∠BAC = 180° − 90° − ${180 - x}° = ${x - 90}°`],
          fig: FIG.four({ arcs: [180, 2 * x - 180, 180 - x, 180 - x], s0: 180, O: true, segs: [['A', 'B', { accent: true }], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']], angs: [['D', 'A', 'C', dg(x)], ['A', 'B', 'C', '?']] }),
          trick: 'শর্টকাট: ∠BAC = ∠ADC − 90°।',
        });
      }
      const x = 2 * ri(10, 40);
      return mk({
        en: `ABCD is a cyclic quadrilateral with AB = AD. If ∠BCD = ${180 - x}°, find ∠ABD.`,
        bn: `ABCD একটি বৃত্তস্থ চতুর্ভুজ এবং AB = AD। ∠BCD = ${180 - x}° হলে ∠ABD কত?`,
        ans: (180 - x) / 2, unit: '°', wrong: [x, x / 2, 180 - x],
        steps: [`∠BAD = 180° − ${180 - x}° = ${x}° (বিপরীত কোণ)`, 'AB = AD, তাই △ABD সমদ্বিবাহু', `∠ABD = (180° − ${x}°)/2 = ${(180 - x) / 2}°`],
        fig: FIG.four({ arcs: [180 - x / 2, x, x, 180 - x / 2].map((v, i) => (i === 0 || i === 3 ? 180 - x : v)), segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['B', 'D']], ticks: [['A', 'B'], ['A', 'D']], angs: [['C', 'B', 'D', dg(180 - x)], ['B', 'A', 'D', '?']] }),
        trick: 'সরাসরি: ∠ABD = ∠BCD/2 (সমান জ্যা AB = AD সমান কোণ দেয়)।',
      });
    },
  },
  {
    id: 'arcang', lvl: 3, bn: 'চাপ থেকে কোণ (ভেতরে/বাইরে ছেদ)',
    gen() {
      const mode = pick(['in', 'out', 'tan']);
      let a, b;
      do { a = 2 * ri(15, 80); b = 2 * ri(10, 70); } while (a === b || a + b >= 330 || (mode !== 'in' && Math.abs(a - b) < 50));
      if (mode === 'in') return mk({
        en: `Chords AB and CD of a circle with centre O intersect at P inside the circle. If arc AC subtends ${a}° and arc BD subtends ${b}° at the centre, find ∠APC.`,
        bn: `O কেন্দ্রের বৃত্তে জ্যা AB ও CD ভেতরে P বিন্দুতে ছেদ করে। চাপ AC কেন্দ্রে ${a}° এবং চাপ BD কেন্দ্রে ${b}° কোণ উৎপন্ন করলে ∠APC কত?`,
        ans: (a + b) / 2, unit: '°', wrong: [Math.abs(a - b) / 2, a + b, 180 - (a + b) / 2],
        steps: ['△APD-তে বহিঃস্থ কোণ ∠APC = ∠PAD + ∠PDA', `∠PDA = ∠CDA = চাপ AC-র অর্ধেক = ${a / 2}°, ∠PAD = ∠BAD = চাপ BD-র অর্ধেক = ${b / 2}°`, `∠APC = ${a / 2}° + ${b / 2}° = ${(a + b) / 2}°`],
        fig: FIG.four({ names: ['A', 'C', 'B', 'D'], arcs: [a, (360 - a - b) / 2, b, (360 - a - b) / 2], P: true, segs: [['A', 'B'], ['C', 'D']], angs: [['P', 'A', 'C', '?']], marks: [[110, 110 + a, `${a}°`], [110 + a + (360 - a - b) / 2, 110 + a + (360 - a - b) / 2 + b, `${b}°`]] }),
        trick: 'ভেতরে ছেদ → চাপের যোগফলের অর্ধেক; বাইরে ছেদ → অন্তরের অর্ধেক।',
      });
      const [big, small] = a > b ? [a, b] : [b, a];
      if (mode === 'out') return mk({
        en: `Two secants PAB and PCD are drawn from an external point P (A, C nearer to P). If arc BD subtends ${big}° and arc AC subtends ${small}° at the centre, find ∠BPD.`,
        bn: `বহিঃস্থ বিন্দু P থেকে দুই ছেদক PAB ও PCD (A, C কাছের বিন্দু)। চাপ BD কেন্দ্রে ${big}° এবং চাপ AC কেন্দ্রে ${small}° কোণ উৎপন্ন করলে ∠BPD কত?`,
        ans: (big - small) / 2, unit: '°', wrong: [(big + small) / 2, big - small, 180 - (big - small) / 2],
        steps: ['△PAD-তে বহিঃস্থ কোণ ∠BAD = ∠APD + ∠ADP', `∠BAD = চাপ BD-র অর্ধেক = ${big / 2}°, ∠ADP = ∠ADC = চাপ AC-র অর্ধেক = ${small / 2}°`, `∠BPD = ${big / 2}° − ${small / 2}° = ${(big - small) / 2}°`],
        fig: FIG.four({ names: ['A', 'C', 'D', 'B'], arcs: [small, (360 - big - small) / 2, big, (360 - big - small) / 2], P: (p) => xsect(p.A, p.B, p.C, p.D), segs: [['P', 'B'], ['P', 'D']], angs: [['P', 'B', 'D', '?', { r: 30 }]], marks: [[110, 110 + small, `${small}°`], [110 + small + (360 - big - small) / 2, 110 + small + (360 - big - small) / 2 + big, `${big}°`]] }),
        trick: 'দূরের চাপ − কাছের চাপ, তারপর অর্ধেক।',
      });
      return mk({
        en: `PT is a tangent to a circle at T and PAB is a secant (A nearer to P). If arc TB subtends ${big}° and arc TA subtends ${small}° at the centre, find ∠TPB.`,
        bn: `PT বৃত্তের T বিন্দুতে স্পর্শক এবং PAB একটি ছেদক (A কাছে)। চাপ TB কেন্দ্রে ${big}° ও চাপ TA কেন্দ্রে ${small}° কোণ উৎপন্ন করলে ∠TPB কত?`,
        ans: (big - small) / 2, unit: '°', wrong: [(big + small) / 2, big - small, big / 2],
        steps: ['স্পর্শক-ছেদক: ∠P = ½(দূরের চাপ − কাছের চাপ)', `= ½(${big}° − ${small}°)`, `= ${(big - small) / 2}°`],
        fig: FIG.four({ names: ['T', 'A', 'B'], arcs: [small, 360 - big - small, big], P: (p) => xsect(p.A, p.B, p.T, [p.T[0] - p.T[1], p.T[1] + p.T[0]]), segs: [['P', 'B'], ['P', 'T', { accent: true }]], angs: [['P', 'T', 'B', '?', { r: 30 }]], marks: [[110, 110 + small, `${small}°`], [470 - big, 470, `${big}°`]] }),
        trick: 'স্পর্শক হোক বা ছেদক — বাইরের কোণ সবসময় চাপের অন্তরের অর্ধেক।',
      });
    },
  },
  {
    id: 'tanang', lvl: 3, bn: 'স্পর্শক ও কেন্দ্রের কোণ',
    gen() {
      const x = 2 * ri(15, 65), mode = pick(['pab', 'oab', 'acb', 'top']);
      if (mode === 'top') {
        const y = ri(15, 75);
        return mk({
          en: `PT is a tangent at T to a circle with centre O. If ∠TPO = ${y}°, find ∠TOP.`, bn: `O কেন্দ্রের বৃত্তে T বিন্দুতে স্পর্শক PT। ∠TPO = ${y}° হলে ∠TOP কত?`,
          ans: 90 - y, unit: '°', wrong: [180 - y, 2 * y, 90 + y],
          steps: ['∠OTP = 90° (ব্যাসার্ধ ⟂ স্পর্শক)', `∠TOP = 180° − 90° − ${y}°`, `= ${90 - y}°`],
          fig: FIG.tangent({ r: 1, d: 1 / Math.sin((y * Math.PI) / 180), aP: dg(y), aO: '?' }),
          trick: 'সরাসরি 90° − প্রদত্ত কোণ।',
        });
      }
      const q = {
        pab: ['∠PAB', 'PA = PB, তাই △PAB সমদ্বিবাহু', `∠PAB = (180° − ${x}°)/2`, 90 - x / 2],
        oab: ['∠OAB', `∠PAB = 90° − ${x / 2}° = ${90 - x / 2}°`, `∠OAB = 90° − ∠PAB = 90° − ${90 - x / 2}°`, x / 2],
        acb: ['∠ACB (C on the major arc)', `∠AOB = 180° − ${x}° = ${180 - x}°`, `∠ACB = ∠AOB/2 = ${180 - x}°/2`, 90 - x / 2],
      }[mode];
      return mk({
        en: `PA and PB are tangents from an external point P to a circle with centre O. If ∠APB = ${x}°, find ${q[0]}.`,
        bn: `O কেন্দ্রের বৃত্তে বহিঃস্থ বিন্দু P থেকে PA ও PB স্পর্শক। ∠APB = ${x}° হলে ${q[0].replace('C on the major arc', 'C বৃহৎ চাপে')} কত?`,
        ans: q[3], unit: '°', wrong: [180 - x, x, x / 2, 90 - x / 2, 90 + x / 2].filter((v) => v !== q[3]),
        steps: [q[1], q[2], `= ${q[3]}°`],
        fig: FIG.twoTan({ x, aP: dg(x), ...(mode === 'pab' ? { aA: '?', chord: true } : mode === 'oab' ? { aOA: '?', chord: true } : { aC: '?' }) }),
        trick: '∠PAB = 90° − P/2 আর ∠OAB = P/2 — যোগে 90°।',
      });
    },
  },
  {
    id: 'thirdtan', lvl: 2, bn: 'স্পর্শক-দৈর্ঘ্য: তৃতীয় স্পর্শক, OAPB ও স্পর্শ-জ্যা',
    gen() {
      const mode = pick(['per', 'per', 'quad', 'cc', 'tc']);
      if (mode === 'per') {
        const a = ri(4, 45), rev = Math.random() < 0.4, [P, A, B] = pick([['P', 'A', 'B'], ['T', 'M', 'N'], ['X', 'L', 'K']]);
        if (rev) return mk({
          en: `${P}${A} and ${P}${B} are tangents to a circle from an external point ${P}. A third tangent touches the circle at Q on the minor arc and meets ${P}${A} at R and ${P}${B} at S. If the perimeter of △${P}RS is ${2 * a} cm, find ${P}${A}.`,
          bn: `বহিঃস্থ বিন্দু ${P} থেকে বৃত্তে ${P}${A} ও ${P}${B} স্পর্শক। ক্ষুদ্র চাপের Q বিন্দুতে তৃতীয় একটি স্পর্শক ${P}${A}-কে R ও ${P}${B}-কে S বিন্দুতে ছেদ করে। △${P}RS-এর পরিসীমা ${2 * a} সেমি হলে ${P}${A} কত?`,
          ans: a, unit: ' cm', wrong: [2 * a, a / 2, 4 * a],
          steps: ['RQ = R' + A + ', SQ = S' + B + ' (বহিঃস্থ বিন্দু থেকে দুই স্পর্শক সমান)', `পরিসীমা = ${P}R + RQ + QS + S${P} = ${P}${A} + ${P}${B}`, `${P}${A} = ${P}${B}, তাই 2 × ${P}${A} = ${2 * a}`, `${P}${A} = ${a} সেমি`],
          fig: FIG.twoTan({ x: 60, pn: P, an: [A, B], third: true, caps: [`Perimeter △${P}RS = ${2 * a}`, `${P}${A} = ?`] }),
          trick: 'স্পর্শক = পরিসীমা ÷ 2 — RS কোথায় তা অপ্রাসঙ্গিক।',
        });
        return mk({
          en: `From an external point ${P}, tangents ${P}${A} and ${P}${B} are drawn to a circle with ${P}${A} = ${a} cm. A third tangent touching the circle at Q (on the minor arc ${A}${B}) meets ${P}${A} at R and ${P}${B} at S. Find the perimeter of △${P}RS.`,
          bn: `বহিঃস্থ বিন্দু ${P} থেকে বৃত্তে ${P}${A} ও ${P}${B} স্পর্শক, ${P}${A} = ${a} সেমি। ক্ষুদ্র চাপ ${A}${B}-র Q বিন্দুতে তৃতীয় স্পর্শক ${P}${A}-কে R ও ${P}${B}-কে S বিন্দুতে ছেদ করে। △${P}RS-এর পরিসীমা কত?`,
          ans: 2 * a, unit: ' cm', wrong: [a, 4 * a, 3 * a],
          steps: ['RQ = R' + A + ' এবং SQ = S' + B + ' (বহিঃস্থ বিন্দু থেকে দুই স্পর্শক সমান)', `পরিসীমা = ${P}R + RQ + QS + S${P}`, `= ${P}R + R${A} + S${B} + S${P} = ${P}${A} + ${P}${B}`, `= ${a} + ${a} = ${2 * a} সেমি`],
          fig: FIG.twoTan({ x: 60, pn: P, an: [A, B], third: true, caps: [`${P}${A} = ${a}`, `Perimeter △${P}RS = ?`] }),
          trick: 'RS যেখানেই আঁকো, পরিসীমা = PA + PB = 2PA।',
        });
      }
      if (mode === 'quad') {
        const [r, t, d] = trip();
        return mk({
          en: `From a point P at a distance of ${d} cm from the centre O of a circle of radius ${r} cm, tangents PA and PB are drawn. Find the area of the quadrilateral OAPB.`,
          bn: `${r} সেমি ব্যাসার্ধের বৃত্তের কেন্দ্র O থেকে ${d} সেমি দূরের বিন্দু P থেকে PA ও PB স্পর্শক আঁকা হলো। চতুর্ভুজ OAPB-র ক্ষেত্রফল কত?`,
          ans: r * t, unit: ' cm²', wrong: [(r * t) / 2, 2 * r * t, d * r],
          steps: [`PA = √(${d}² − ${r}²) = √(${d * d} − ${r * r}) = ${t}`, 'OAPB = দুটি সমান সমকোণী ত্রিভুজ OAP ও OBP', `ক্ষেত্রফল = 2 × ½ × ${r} × ${t}`, `= ${r * t} বর্গ সেমি`],
          fig: FIG.twoTan({ r, D: d, quad: true, OP: true, labs: [['O', 'A', `${r}`, 'P'], ['O', 'P', `${d}`, 'A']], caps: ['Area OAPB = ?'] }),
          trick: 'Area = r × PA, আর PA triplet থেকে সরাসরি (r, PA, OP)।',
        });
      }
      let r, t, d, g = 0;
      if (mode === 'cc') {
        do { [r, t, d] = trip(); } while (((2 * r * t * 100) % d) && g++ < 50);
        if ((2 * r * t * 100) % d) return this.gen();
        const AM = (r * t) / d;
        return mk({
          en: `Tangents PA and PB are drawn from a point P to a circle of radius ${r} cm. If P is ${d} cm from the centre O, find the length of the chord of contact AB.`,
          bn: `${r} সেমি ব্যাসার্ধের বৃত্তে বিন্দু P থেকে PA ও PB স্পর্শক আঁকা হলো। কেন্দ্র O থেকে P-এর দূরত্ব ${d} সেমি হলে স্পর্শ-জ্যা AB-র দৈর্ঘ্য কত?`,
          ans: 2 * AM, unit: ' cm', wrong: [AM, t, 2 * t],
          steps: [`PA = √(${d}² − ${r}²) = ${t}`, 'OP, AB-কে M বিন্দুতে লম্বভাবে সমদ্বিখণ্ডিত করে; AM হলো △OAP-এর অতিভুজ OP-এর উপর লম্ব', `AM = (OA × PA)/OP = (${r} × ${t})/${d} = ${f(AM)}`, `AB = 2 × ${f(AM)} = ${f(2 * AM)} সেমি`],
          fig: FIG.twoTan({ r, D: d, chord: true, OP: true, labs: [['O', 'A', `${r}`, 'P'], ['O', 'P', `${d}`, 'B'], ['A', 'B', '?', 'P']] }),
          trick: 'AB = 2 × r × PA ÷ OP (সমকোণী ত্রিভুজের অতিভুজের উপর লম্ব = বাহুর গুণফল ÷ অতিভুজ)।',
        });
      }
      do { [d, t, r] = trip(); } while (((r * t * 100) % d) && g++ < 50);
      if ((r * t * 100) % d) return this.gen();
      const TA = (r * t) / d;
      return mk({
        en: `AB is a chord of length ${2 * t} cm of a circle of radius ${r} cm. The tangents at A and B meet at T. Find the length of TA.`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তে AB একটি ${2 * t} সেমি দৈর্ঘ্যের জ্যা। A ও B বিন্দুর স্পর্শক দুটি T বিন্দুতে মিলিত হয়। TA কত?`,
        ans: TA, unit: ' cm', wrong: [t, (r * d) / t, r + t - d],
        steps: [`কেন্দ্র থেকে জ্যা-এর দূরত্ব OM = √(${r}² − ${t}²) = ${d}`, '∠OAT = 90° এবং AM ⟂ OT, তাই △OMA ~ △OAT', `TA/OA = AM/OM → TA = ${r} × ${t}/${d}`, `TA = ${f(TA)} সেমি`],
        fig: FIG.twoTan({ r, D: (r * r) / d, pn: 'T', chord: true, labs: [['A', 'B', `${2 * t}`, 'T'], ['O', 'A', `${r}`, 'T'], ['T', 'A', '?', 'O']] }),
        trick: 'TA = r × (অর্ধ-জ্যা) / (কেন্দ্র থেকে জ্যা-এর দূরত্ব)।',
      });
    },
  },
  {
    id: 'concen', lvl: 2, bn: 'এককেন্দ্রিক বৃত্ত: স্পর্শক-জ্যা ও বলয়',
    gen() {
      const mode = pick(['chord', 'rev', 'ann', 'diff']);
      if (mode === 'ann') {
        const m = ri(1, 6), h = 7 * m, A = 154 * m * m;
        return mk({
          en: `A chord of the larger of two concentric circles is ${2 * h} cm long and touches the smaller circle. Find the area of the ring (annulus) between the two circles. (Take π = 22/7)`,
          bn: `দুটি এককেন্দ্রিক বৃত্তের বড়টির ${2 * h} সেমি দৈর্ঘ্যের একটি জ্যা ছোট বৃত্তকে স্পর্শ করে। দুই বৃত্তের মাঝের বলয়ের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: A, unit: ' cm²', wrong: [4 * A, A / 2, 2 * A],
          steps: ['স্পর্শবিন্দুতে ছোট ব্যাসার্ধ জ্যা-এর উপর লম্ব, তাই R² − r² = (অর্ধ-জ্যা)²', `R² − r² = ${h}² = ${h * h}`, `বলয় = π(R² − r²) = 22/7 × ${h * h}`, `= ${A} বর্গ সেমি`],
          fig: FIG.concen({ R: 1.25 * h, r: 0.75 * h, cl: `AB = ${2 * h}`, ring: true }),
          trick: 'R, r আলাদা লাগে না — বলয় = π × (অর্ধ-জ্যা)²।',
        });
      }
      if (mode === 'diff') {
        const a = ri(4, 25), b = ri(1, a - 1);
        return mk({
          en: `A straight line cuts two concentric circles, forming chords of lengths ${2 * a} cm (larger circle) and ${2 * b} cm (smaller circle). Find the difference of the squares of their radii.`,
          bn: `একটি সরলরেখা দুটি এককেন্দ্রিক বৃত্তকে ছেদ করে বড় বৃত্তে ${2 * a} সেমি ও ছোট বৃত্তে ${2 * b} সেমি জ্যা তৈরি করে। দুই ব্যাসার্ধের বর্গের অন্তর কত?`,
          ans: a * a - b * b, unit: ' cm²', wrong: [4 * (a * a - b * b), (a - b) ** 2, a * a + b * b],
          steps: ['কেন্দ্র থেকে রেখার দূরত্ব d দুই জ্যা-র জন্যই এক', `R² = d² + ${a}², r² = d² + ${b}²`, `R² − r² = ${a * a} − ${b * b}`, `= ${a * a - b * b}`],
          fig: FIG.cut({ a, b }),
          trick: 'দুই অর্ধ-জ্যা-র বর্গের অন্তর — d কাটাকাটি হয়ে যায়।',
        });
      }
      const [r, h, R] = trip();
      if (mode === 'rev') return mk({
        en: `The radius of the larger of two concentric circles is ${R} cm. A chord of the larger circle of length ${2 * h} cm touches the smaller circle. Find the radius of the smaller circle.`,
        bn: `দুটি এককেন্দ্রিক বৃত্তের বড়টির ব্যাসার্ধ ${R} সেমি। বড় বৃত্তের ${2 * h} সেমি দৈর্ঘ্যের একটি জ্যা ছোট বৃত্তকে স্পর্শ করে। ছোট বৃত্তের ব্যাসার্ধ কত?`,
        ans: r, unit: ' cm', wrong: [R - h, Math.abs(2 * h - R) || R + 2, r + 3],
        steps: [`অর্ধ-জ্যা = ${h}`, 'স্পর্শবিন্দুতে ছোট ব্যাসার্ধ ⟂ জ্যা: r² = R² − (অর্ধ-জ্যা)²', `r² = ${R * R} − ${h * h} = ${r * r}`, `r = ${r} সেমি`],
        fig: FIG.concen({ R, r, Rl: `${R}`, rl: '?', cl: `AB = ${2 * h}` }),
        trick: '(অর্ধ-জ্যা, R) triplet-এর বাকি বাহুই r।',
      });
      return mk({
        en: `Two concentric circles have radii ${R} cm and ${r} cm. Find the length of the chord of the larger circle that touches the smaller circle.`,
        bn: `দুটি এককেন্দ্রিক বৃত্তের ব্যাসার্ধ ${R} সেমি ও ${r} সেমি। বড় বৃত্তের যে জ্যা ছোট বৃত্তকে স্পর্শ করে তার দৈর্ঘ্য কত?`,
        ans: 2 * h, unit: ' cm', wrong: [h, R + r, 2 * (R - r)],
        steps: ['ছোট বৃত্তের ব্যাসার্ধ স্পর্শবিন্দুতে জ্যা-এর উপর লম্ব, তাই জ্যাকে সমদ্বিখণ্ডিত করে', `অর্ধ-জ্যা = √(${R}² − ${r}²) = √${R * R - r * r} = ${h}`, `জ্যা = 2 × ${h} = ${2 * h} সেমি`],
        fig: FIG.concen({ R, r, Rl: `${R}`, rl: `${r}`, cl: 'AB = ?' }),
        trick: 'জ্যা = 2√(R² − r²) = 2√[(R − r)(R + r)] — triplet হলে সরাসরি।',
      });
    },
  },
  {
    id: 'chordang', lvl: 2, bn: 'জ্যা, কোণ ও ব্যাসার্ধ (AB = 2R sinC)',
    gen() {
      const mode = pick(['len', 'rad', 'rad', 'dist', 'pqr']);
      if (mode === 'len') {
        const r = ri(3, 30), c = pick([[60, 1, 'OAB সমবাহু ত্রিভুজ, তাই জ্যা = r'], [90, 2, 'r² + r² = জ্যা², জ্যা = r√2'], [120, 3, 'জ্যা = 2r sin60° = r√3'], [180, 0, 'জ্যাটি ব্যাস, তাই জ্যা = 2r']]);
        const ans = c[1] === 0 ? sur(2 * r, 1) : sur(r, c[1]);
        return mkS({
          en: `A chord of a circle of radius ${r} cm subtends an angle of ${c[0]}° at the centre. Find the length of the chord.`,
          bn: `${r} সেমি ব্যাসার্ধের বৃত্তে একটি জ্যা কেন্দ্রে ${c[0]}° কোণ উৎপন্ন করে। জ্যা-এর দৈর্ঘ্য কত?`,
          ans, wrong: [sur(r, 1), sur(r, 2), sur(r, 3), sur(2 * r, 1), sur(r / 2, 3)].filter((x) => x !== ans),
          steps: ['জ্যা = 2r sin(θ/2)', `θ = ${c[0]}° → ${c[2]}`, `জ্যা = ${ans}`],
          fig: FIG.arc({ th: c[0], lo: dg(c[0]), oa: `${r}`, ab: '?', noC: true }),
          trick: '60° → r, 90° → r√2, 120° → r√3, 180° → 2r।',
        });
      }
      const L = 6 * ri(1, 8);
      if (mode === 'dist') return mkS({
        en: `A chord of length ${L} cm subtends an angle of 30° at a point on the major arc of a circle. Find the distance of the chord from the centre.`,
        bn: `একটি বৃত্তে ${L} সেমি দৈর্ঘ্যের জ্যা বৃহৎ চাপের একটি বিন্দুতে 30° কোণ উৎপন্ন করে। কেন্দ্র থেকে জ্যা-এর দূরত্ব কত?`,
        ans: sur(L / 2, 3), wrong: [sur(L, 3), sur(L / 2, 2), sur(L / 2, 1), sur(L, 1)],
        steps: ['কেন্দ্রে কোণ = 2 × 30° = 60°, তাই △OAB সমবাহু', `r = জ্যা = ${L} সেমি`, `দূরত্ব = √(${L}² − ${L / 2}²) = (√3/2) × ${L}`, `= ${sur(L / 2, 3)}`],
        fig: FIG.chord({ r: L, d: (L * Math.sqrt(3)) / 2, dl: '?', cl: `AB = ${L}`, caps: ['∠ACB = 30° (major arc)'] }),
        trick: 'পরিধিতে 30° মানেই ব্যাসার্ধ = জ্যা; দূরত্ব = সমবাহু ত্রিভুজের উচ্চতা।',
      });
      if (mode === 'pqr') {
        const r = ri(3, 30);
        return mkS({
          en: `P, Q, R lie on a circle of radius ${r} cm such that chords PQ = QR = ${r} cm. Find the length of chord PR.`,
          bn: `${r} সেমি ব্যাসার্ধের বৃত্তের উপর P, Q, R বিন্দু এবং জ্যা PQ = QR = ${r} সেমি। জ্যা PR-এর দৈর্ঘ্য কত?`,
          ans: sur(r, 3), wrong: [sur(2 * r, 1), sur(r, 2), sur(r, 1), sur(2 * r, 3)],
          steps: ['জ্যা = ব্যাসার্ধ হলে কেন্দ্রে 60°', '∠POR = 60° + 60° = 120°', `PR = 2r sin60° = ${r}√3`, `= ${sur(r, 3)}`],
          fig: FIG.pqr(r),
          trick: 'দুটো 60° জুড়ে 120° — জ্যা = r√3।',
        });
      }
      const c = pick([[30, 'L', (x) => sur(x, 1), 'R = L/(2 × ½) = L'], [45, '√2', (x) => sur(x / 2, 2), 'R = L/(2 × 1/√2) = L/√2'], [60, '√3', (x) => sur(x / 3, 3), 'R = L/(2 × √3/2) = L/√3'], [90, '2', (x) => sur(x / 2, 1), 'জ্যাটি ব্যাস, R = L/2']]);
      const ans = c[2](L);
      return mkS({
        en: `A chord AB of length ${L} cm subtends an angle of ${c[0]}° at a point C on the ${c[0] === 90 ? 'circle' : 'major arc of a circle'}. Find the radius of the circle.`,
        bn: `একটি বৃত্তে ${L} সেমি দৈর্ঘ্যের জ্যা AB বৃহৎ চাপের বিন্দু C-তে ${c[0]}° কোণ উৎপন্ন করে। বৃত্তের ব্যাসার্ধ কত?`,
        ans, wrong: [sur(L, 1), sur(L / 2, 2), sur(L / 3, 3), sur(L / 2, 1), sur(2 * L, 1), sur(L, 2)].filter((x) => x !== ans),
        steps: ['সাইন নিয়ম: AB = 2R sin C', `${L} = 2R × sin${c[0]}°`, c[3], `R = ${ans}`],
        fig: FIG.arc({ th: 2 * c[0], ab: `${L}`, lc: dg(c[0]), oa: '?' }),
        trick: 'R = জ্যা ÷ (2 sin C): 30° → R = জ্যা, 45° → জ্যা/√2, 60° → জ্যা/√3, 90° → জ্যা/2।',
      });
    },
  },
];

const G = (body, label) => `<svg viewBox="0 0 400 195" role="img" aria-label="${label}">${body}</svg>`;
const FIG_CHORD = G(
  `<circle cx="160" cy="95" r="75" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M100 140H220" stroke="var(--c)" stroke-width="3.5"/><g stroke="currentColor" stroke-width="2"><path d="M160 95V140"/><path d="M160 95L220 140"/><path d="M160 130H170V140" fill="none"/></g><circle cx="160" cy="95" r="3.5" fill="currentColor"/><g fill="currentColor"><text x="145" y="92">O</text><text x="152" y="160">M</text><text x="194" y="110">r</text><text x="146" y="124">d</text><text x="225" y="146">B</text><text x="84" y="146">A</text><text x="248" y="40">AM = MB</text></g>`,
  'বৃত্ত, জ্যা AB, কেন্দ্র O থেকে লম্ব OM',
);
const FIG_ANG = G(
  `<circle cx="160" cy="100" r="70" fill="none" stroke="currentColor" stroke-width="2.5"/><g stroke="currentColor" stroke-width="2"><path d="M160 30L94.2 123.9M160 30L225.8 123.9"/></g><g stroke="var(--c)" stroke-width="3"><path d="M160 100L94.2 123.9M160 100L225.8 123.9"/></g><circle cx="160" cy="100" r="3.5" fill="currentColor"/><g fill="currentColor"><text x="154" y="22">P</text><text x="78" y="136">A</text><text x="230" y="136">B</text><text x="164" y="96">O</text><text x="154" y="62">θ</text><text x="150" y="128" fill="var(--c)">2θ</text><text x="248" y="40">∠AOB = 2∠APB</text></g>`,
  'বৃত্তে কেন্দ্রস্থ কোণ AOB ও পরিধিস্থ কোণ APB',
);
const FIG_CYC = G(
  `<circle cx="160" cy="95" r="70" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M136.1 29.2L94.2 118.9L195 155.6L225.8 71.1Z" fill="none" stroke="var(--c)" stroke-width="3" stroke-linejoin="round"/><g fill="currentColor"><text x="126" y="22">A</text><text x="76" y="128">B</text><text x="196" y="174">C</text><text x="232" y="70">D</text><text x="10" y="186">∠A + ∠C = 180°</text></g>`,
  'বৃত্তস্থ চতুর্ভুজ ABCD',
);
const FIG_TAN = G(
  `<circle cx="100" cy="95" r="60" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M100 95L122.5 39.4" stroke="var(--c)" stroke-width="3"/><path d="M122.5 39.4L260 95" stroke="currentColor" stroke-width="2.5"/><path d="M100 95H260" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/><circle cx="100" cy="95" r="3.5" fill="currentColor"/><circle cx="260" cy="95" r="3.5" fill="currentColor"/><g fill="currentColor"><text x="84" y="100">O</text><text x="114" y="30">T</text><text x="266" y="100">P</text><text x="96" y="66">r</text><text x="140" y="180">PT² = OP² − r²</text></g>`,
  'বৃত্তে বহিঃস্থ বিন্দু P থেকে স্পর্শক PT',
);
const FIG_TWO = G(
  `<circle cx="110" cy="95" r="65" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="265" cy="95" r="35" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M110 95H265" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M116.6 30.3L268.6 60.2" stroke="var(--c)" stroke-width="2.5"/><path d="M110 95L116.6 30.3M265 95L268.6 60.2" stroke="currentColor" stroke-width="2"/><g fill="currentColor"><text x="100" y="112">O₁</text><text x="258" y="112">O₂</text><text x="96" y="66">r₁</text><text x="270" y="84">r₂</text><text x="180" y="112">d</text><text x="130" y="186">direct = √[d² − (r₁ − r₂)²]</text></g>`,
  'দুই বৃত্তের সরল সাধারণ স্পর্শক',
);

const lessons = [
  {
    t: 'বৃত্তের অংশ, পরিধি ও ক্ষেত্রফল', lvl: 1, drill: ['area', 'sector'],
    points: [
      'ব্যাসার্ধ (r): কেন্দ্র থেকে পরিধি পর্যন্ত। ব্যাস = 2r। জ্যা: পরিধির দুই বিন্দু যোগ করা রেখা; ব্যাস হলো সবচেয়ে বড় জ্যা।',
      'চাপ: পরিধির একটা অংশ। বৃত্তকলা (sector): দুই ব্যাসার্ধ ও চাপ দিয়ে ঘেরা অংশ। বৃত্তাংশ (segment): জ্যা ও চাপ দিয়ে ঘেরা অংশ।',
      'SSC-তে সাধারণত π = 22/7 আর r হয় 7 বা 3.5-এর গুণিতক, যাতে হিসাব মিলে যায়।',
      'চাপ বা বৃত্তকলা মানে পুরো বৃত্তের (θ/360) ভাগ। চাপ l জানা থাকলে বৃত্তকলা = ½ × l × r; বৃত্তকলার পরিসীমা = চাপ + 2r।',
    ],
    formula: ['C = 2πr = πd', 'A = πr²', 'Arc = (θ/360) × 2πr', 'Sector = (θ/360) × πr² = ½ × l × r', 'Sector perimeter = l + 2r'],
    table: [['r = 3.5', 'C 22, A 38.5'], ['r = 7', 'C 44, A 154'], ['r = 14', 'C 88, A 616'], ['r = 21', 'C 132, A 1386']],
    exs: [
      { q: '14 সেমি ব্যাসার্ধের বৃত্তের পরিধি ও ক্ষেত্রফল?', steps: ['পরিধি = 2 × 22/7 × 14 = 88 সেমি', 'ক্ষেত্রফল = 22/7 × 14 × 14', '= 616 বর্গ সেমি'] },
      { q: 'পরিধি 132 সেমি হলে ক্ষেত্রফল?', steps: ['r = 132 × 7/44 = 21', 'A = 22/7 × 441', '= 1386 বর্গ সেমি'] },
    ],
  },
  {
    t: 'জ্যা (Chord)', lvl: 1, drill: ['chord', 'parch', 'chords', 'concen'],
    points: [
      'কেন্দ্র থেকে জ্যা-এর উপর লম্ব জ্যাকে সমান দুভাগে ভাগ করে; উল্টোটাও সত্য।',
      'ব্যাসার্ধ, অর্ধ-জ্যা আর কেন্দ্র থেকে দূরত্ব একটা সমকোণী ত্রিভুজ বানায়; ব্যাসার্ধ অতিভুজ।',
      'সমান জ্যা কেন্দ্র থেকে সমান দূরে থাকে এবং কেন্দ্রে সমান কোণ উৎপন্ন করে; কেন্দ্রের যত কাছে, জ্যা তত বড়।',
      'দুই সমান্তরাল জ্যা: একই পাশে হলে দূরত্বের বিয়োগ, বিপরীত পাশে হলে যোগ।',
      'দুই জ্যা ভেতরে ছেদ করলে: PA × PB = PC × PD।',
      'এককেন্দ্রিক বৃত্ত: বড় বৃত্তের যে জ্যা ছোটটিকে ছোঁয় তার দৈর্ঘ্য 2√(R² − r²); বলয়ের ক্ষেত্রফল = π × (অর্ধ-জ্যা)²।',
    ],
    fig: FIG_CHORD,
    formula: ['r² = d² + (chord/2)²', 'PA × PB = PC × PD', 'Parallel chords: gap = d₁ ± d₂', 'Concentric: chord = 2√(R² − r²)'],
    exs: [
      { q: '13 সেমি ব্যাসার্ধের বৃত্তে 24 সেমি জ্যা কেন্দ্র থেকে কত দূরে?', steps: ['অর্ধ-জ্যা = 12', 'd² = 13² − 12² = 169 − 144 = 25', 'd = 5 সেমি'] },
      { q: '25 সেমি ব্যাসার্ধের বৃত্তে 14 ও 48 সেমি দুই সমান্তরাল জ্যা কেন্দ্রের বিপরীত পাশে। দূরত্ব?', steps: ['14-এর জন্য d₁ = √(625 − 49) = 24', '48-এর জন্য d₂ = √(625 − 576) = 7', 'দূরত্ব = 24 + 7 = 31 সেমি'] },
    ],
  },
  {
    t: 'বৃত্তের কোণ', lvl: 1, drill: ['centre', 'semi', 'rchord', 'chordang'],
    points: [
      'একই চাপের উপর কেন্দ্রস্থ কোণ = পরিধিস্থ কোণের দ্বিগুণ।',
      'একই বৃত্তাংশের সব পরিধিস্থ কোণ সমান।',
      'অর্ধবৃত্তস্থ কোণ (ব্যাসের উপর) সবসময় 90°।',
      'জ্যা কেন্দ্রে θ উৎপন্ন করলে বৃহৎ চাপে θ/2, ক্ষুদ্র চাপে 180° − θ/2।',
      'জ্যা = ব্যাসার্ধ হলে কেন্দ্রে 60°, তাই পরিধিতে 30° বা 150°।',
      'সাইন নিয়ম: জ্যা AB = 2R sinC (C পরিধির বিন্দু) — কেন্দ্রে θ হলে জ্যা = 2r sin(θ/2)।',
    ],
    fig: FIG_ANG,
    formula: ['Central ∠ = 2 × Inscribed ∠', 'Angle in semicircle = 90°', 'Minor-arc ∠ = 180° − θ/2', 'Chord = 2R sin C = 2r sin(θ/2)'],
    exs: [
      { q: 'AB ব্যাস, C বৃত্তের উপর একটি বিন্দু, ∠CAB = 35°। ∠CBA কত?', steps: ['ব্যাসের উপর কোণ ∠ACB = 90°', 'ত্রিভুজের যোগফল: ∠CBA = 180° − 90° − 35°', '= 55°'] },
      { q: '∠OAB = 25° (O কেন্দ্র), C বৃহৎ চাপে। ∠ACB?', steps: ['∠AOB = 180° − 50° = 130°', '∠ACB = 130°/2', '= 65° (= 90° − 25°)'] },
    ],
  },
  {
    t: 'বৃত্তস্থ চতুর্ভুজ (Cyclic Quadrilateral)', lvl: 2, drill: ['cyclic', 'cycang'],
    points: [
      'চারটি শীর্ষই বৃত্তের উপর থাকলে চতুর্ভুজটি বৃত্তস্থ।',
      'বিপরীত কোণগুলোর যোগফল 180°।',
      'একটা বাহু বাড়ালে বহিঃস্থ কোণ = বিপরীত অন্তঃস্থ কোণ।',
      'কর্ণ টানলে একই জ্যা-র উপর কোণগুলো সমান (যেমন ∠BAC = ∠BDC)।',
      'বৃত্তস্থ সামান্তরিক মানেই আয়তক্ষেত্র।',
    ],
    fig: FIG_CYC,
    formula: ['∠A + ∠C = 180°', '∠B + ∠D = 180°', 'Exterior ∠ = Interior opposite ∠'],
    exs: [
      { q: 'বৃত্তস্থ চতুর্ভুজে ∠B = 3 × ∠D। ∠D কত?', steps: ['∠B + ∠D = 180°', '3∠D + ∠D = 180° → 4∠D = 180°', '∠D = 45°'] },
      { q: 'ABCD বৃত্তস্থ, ∠BAC = 40°, ∠CAD = 35°। ∠BCD?', steps: ['∠BAD = 40° + 35° = 75°', '∠BCD = 180° − 75°', '= 105°'] },
    ],
  },
  {
    t: 'স্পর্শক (Tangent) ও ছেদক', lvl: 2, drill: ['tangent', 'twotan', 'secant', 'altseg', 'thirdtan'],
    points: [
      'স্পর্শক বৃত্তকে মাত্র একটা বিন্দুতে ছোঁয়; সেখানে ব্যাসার্ধ স্পর্শকের উপর লম্ব।',
      'বহিঃস্থ বিন্দু থেকে আঁকা দুটি স্পর্শকের দৈর্ঘ্য সমান; ∠APB + ∠AOB = 180°; ∠PAB = 90° − P/2।',
      'স্পর্শক-ছেদক: PT² = PA × PB। দুই ছেদক: PA × PB = PC × PD।',
      'একান্তর বৃত্তাংশ: স্পর্শক ও জ্যা-এর মধ্যবর্তী কোণ = বিপরীত বৃত্তাংশের পরিধিস্থ কোণ।',
      'তৃতীয় স্পর্শক RS হলে △PRS-এর পরিসীমা = 2PA; OAPB-র ক্ষেত্রফল = r × PA; স্পর্শ-জ্যা AB = 2 × r × PA/OP।',
      'ছেদক PAB ও কেন্দ্র O: r² = OP² − PA × PB।',
    ],
    fig: FIG_TAN,
    formula: ['PT² = OP² − r²', 'PT² = PA × PB', 'PA × PB = PC × PD (external)', '∠APB + ∠AOB = 180°', 'Perimeter △PRS = 2PA', 'Area OAPB = r × PA', 'AB (chord of contact) = 2 × r × PA / OP'],
    exs: [
      { q: 'কেন্দ্র থেকে 25 সেমি দূরের বিন্দু থেকে 7 সেমি ব্যাসার্ধের বৃত্তে স্পর্শকের দৈর্ঘ্য?', steps: ['PT² = 25² − 7²', '= 625 − 49 = 576', 'PT = 24 সেমি'] },
      { q: 'PT = 12, PA = 8 সেমি। জ্যা AB কত?', steps: ['PB = 144/8 = 18', 'AB = PB − PA', '= 10 সেমি'] },
    ],
  },
  {
    t: 'দুই বৃত্ত: স্পর্শ, সাধারণ স্পর্শক ও সাধারণ জ্যা', lvl: 2, drill: ['touch', 'common', 'dtcomm', 'cchord'],
    points: [
      'বাইরে স্পর্শ: d = R + r; ভেতরে স্পর্শ: d = R − r।',
      'সাধারণ স্পর্শকের সংখ্যা: d > R + r → 4; d = R + r → 3; ছেদ করলে 2; ভেতরে স্পর্শ 1; একটা আরেকটার ভেতরে 0।',
      'সরল (direct) সাধারণ স্পর্শক √[d² − (r₁ − r₂)²]; তির্যক (transverse) √[d² − (r₁ + r₂)²]।',
      'বাইরে ছোঁয়া দুই বৃত্তের সরল স্পর্শক = 2√(r₁r₂)।',
      'সাধারণ জ্যা কেন্দ্র-রেখার উপর লম্ব এবং কেন্দ্র-রেখা তাকে সমদ্বিখণ্ডিত করে। দুই সমান বৃত্ত পরস্পরের কেন্দ্র দিয়ে গেলে সাধারণ জ্যা = r√3।',
      'সরল L ও তির্যক M দুটোই দিলে: L² − M² = 4r₁r₂।',
    ],
    fig: FIG_TWO,
    formula: ['Direct = √[d² − (r₁ − r₂)²]', 'Transverse = √[d² − (r₁ + r₂)²]', 'Touching externally: direct = 2√(r₁r₂)', 'Common chord: d = √(r₁² − h²) + √(r₂² − h²)'],
    exs: [
      { q: '8 ও 3 সেমি ব্যাসার্ধ, কেন্দ্রের দূরত্ব 13 সেমি। সরল সাধারণ স্পর্শক?', steps: ['√[13² − (8 − 3)²]', '= √(169 − 25) = √144', '= 12 সেমি'] },
      { q: '15 ও 20 সেমি ব্যাসার্ধ, কেন্দ্রের দূরত্ব 25 সেমি। সাধারণ জ্যা?', steps: ['15² + 20² = 25², তাই কেন্দ্র-রেখা অতিভুজ', 'অর্ধ-জ্যা = (15 × 20)/25 = 12', 'জ্যা = 24 সেমি'] },
    ],
  },
  {
    t: 'বহুভুজের অন্তর্বৃত্ত ও পরিবৃত্ত', lvl: 3, drill: ['incirc', 'inscr'],
    points: [
      'ত্রিভুজের অন্তর্বৃত্ত: শীর্ষ A থেকে স্পর্শক-দৈর্ঘ্য = s − a (a = বিপরীত বাহু)।',
      'বৃত্ত চতুর্ভুজের চার বাহু ছুঁলে: AB + CD = BC + AD।',
      'বৃত্তে বর্গ: বাহু = r√2, ক্ষেত্রফল = 2r²। বর্গে বৃত্ত: r = a/2।',
      'সমবাহু ত্রিভুজ: R = a/√3, r = a/(2√3), R = 2r। সুষম ষড়ভুজ: R = a, r = (√3/2)a।',
      'পরিবৃত্ত : অন্তর্বৃত্ত ক্ষেত্রফল — বর্গ 2 : 1, সমবাহু ত্রিভুজ 4 : 1, ষড়ভুজ 4 : 3।',
    ],
    formula: ['Tangent length from A = s − a', 'Tangential quad: AB + CD = BC + AD', 'Square in circle: side = r√2, area = 2r²', 'Equilateral: R = a/√3, r = a/(2√3)', 'Hexagon: R = a'],
    exs: [
      { q: 'BC = 8, CA = 10, AB = 12 সেমি; অন্তর্বৃত্ত BC-কে D-তে ছোঁয়। BD?', steps: ['s = 15', 'BD = s − CA = 15 − 10', '= 5 সেমি'] },
      { q: '12 সেমি বাহুর সমবাহু ত্রিভুজের পরিব্যাসার্ধ?', steps: ['R = a/√3 = 12/√3', '= 12√3/3', '= 4√3 সেমি'] },
    ],
  },
  {
    t: 'কঠিন PYQ কোণ: চাপের নিয়ম ও স্পর্শকের কোণ', lvl: 3, drill: ['arcang', 'tanang', 'cycang'],
    points: [
      'দুই জ্যা ভেতরে ছেদ করলে ছেদকোণ = দুই বিপরীত চাপের (কেন্দ্রস্থ কোণের) যোগফলের অর্ধেক।',
      'বাইরের বিন্দুতে দুই ছেদক / ছেদক-স্পর্শক / দুই স্পর্শক: কোণ = দূরের চাপ − কাছের চাপ, তার অর্ধেক।',
      'AB ব্যাস হলে বৃত্তস্থ ABCD-তে ∠BAC = ∠ADC − 90°।',
      'স্পর্শক PA, PB: ∠OAB = P/2, ∠PAB = 90° − P/2; বৃহৎ চাপে ∠ACB = 90° − P/2।',
      'স্পর্শবিন্দুতে ∠OTP = 90° — প্রায় সব কঠিন অঙ্কের শুরু এখান থেকে।',
    ],
    formula: ['Inside: ∠ = ½(arc₁ + arc₂)', 'Outside: ∠ = ½(far arc − near arc)', '∠OAB = ∠APB/2', '∠BAC = ∠ADC − 90° (AB diameter)'],
    exs: [
      { q: 'দুই জ্যা ভেতরে ছেদ করে; বিপরীত চাপ দুটি কেন্দ্রে 100° ও 60°। ছেদকোণ?', steps: ['∠ = ½(100° + 60°)', '= ½ × 160°', '= 80°'] },
      { q: 'AB ব্যাস, ABCD বৃত্তস্থ, ∠ADC = 120°। ∠BAC?', steps: ['∠ABC = 180° − 120° = 60°', '∠ACB = 90°', '∠BAC = 30°'] },
      { q: 'PA, PB স্পর্শক, ∠APB = 70°। ∠OAB?', steps: ['∠PAB = (180° − 70°)/2 = 55°', '∠OAP = 90°', '∠OAB = 90° − 55° = 35°'] },
    ],
  },
];

const calcs = [
  {
    id: 'circle', name: 'পরিধি ও ক্ষেত্রফল', fields: [{ k: 'r', l: 'ব্যাসার্ধ (r)', d: 14 }],
    run: ({ r }) => (r <= 0 ? null : { ans: `পরিধি ${f((44 * r) / 7)}, ক্ষেত্রফল ${f((22 * r * r) / 7)}`, steps: [`পরিধি = 2πr = 2 × 22/7 × ${f(r)} = ${f((44 * r) / 7)}`, `ক্ষেত্রফল = πr² = 22/7 × ${f(r * r)} = ${f((22 * r * r) / 7)}`, `ব্যাস = 2r = ${f(2 * r)}`] }),
  },
  {
    id: 'sector', name: 'চাপ ও বৃত্তকলা', fields: [{ k: 'r', l: 'ব্যাসার্ধ (r)', d: 21 }, { k: 't', l: 'কেন্দ্রস্থ কোণ θ (°)', d: 60 }],
    run: ({ r, t }) => (r <= 0 || t <= 0 ? null : { ans: `চাপ ${f(((t / 360) * 44 * r) / 7)}, বৃত্তকলা ${f(((t / 360) * 22 * r * r) / 7)}`, steps: [`ভগ্নাংশ = θ/360 = ${f(t)}/360`, `চাপ = (θ/360) × 2πr = ${f(t / 360)} × ${f((44 * r) / 7)} = ${f(((t / 360) * 44 * r) / 7)}`, `বৃত্তকলা = (θ/360) × πr² = ${f(t / 360)} × ${f((22 * r * r) / 7)} = ${f(((t / 360) * 22 * r * r) / 7)}`] }),
  },
  {
    id: 'chord', name: 'জ্যা থেকে কেন্দ্রের দূরত্ব', fields: [{ k: 'r', l: 'ব্যাসার্ধ (r)', d: 13 }, { k: 'l', l: 'জ্যা-এর দৈর্ঘ্য', d: 24 }],
    run: ({ r, l }) => (l <= 0 || l > 2 * r ? null : { ans: f(Math.sqrt(r * r - (l * l) / 4)), steps: [`অর্ধ-জ্যা = ${f(l)}/2 = ${f(l / 2)}`, `d² = r² − (অর্ধ-জ্যা)² = ${f(r * r)} − ${f((l * l) / 4)} = ${f(r * r - (l * l) / 4)}`, `d = ${f(Math.sqrt(r * r - (l * l) / 4))}`] }),
  },
  {
    id: 'tan', name: 'স্পর্শকের দৈর্ঘ্য', fields: [{ k: 'd', l: 'কেন্দ্র থেকে বিন্দুর দূরত্ব', d: 25 }, { k: 'r', l: 'ব্যাসার্ধ (r)', d: 7 }],
    run: ({ d, r }) => (d <= r || r < 0 ? null : { ans: f(Math.sqrt(d * d - r * r)), steps: ['PT² = OP² − r²', `= ${f(d * d)} − ${f(r * r)} = ${f(d * d - r * r)}`, `PT = ${f(Math.sqrt(d * d - r * r))}`] }),
  },
  {
    id: 'common', name: 'দুই বৃত্ত: স্পর্শক ও সাধারণ জ্যা', fields: [{ k: 'd', l: 'কেন্দ্রের দূরত্ব (d)', d: 13 }, { k: 'a', l: 'ব্যাসার্ধ r₁', d: 8 }, { k: 'b', l: 'ব্যাসার্ধ r₂', d: 3 }],
    run: ({ d, a, b }) => {
      if (!(d > 0 && a > 0 && b > 0)) return null;
      const D = d * d - (a - b) ** 2, T = d * d - (a + b) ** 2;
      if (D < 0) return null;
      const steps = [`সরল = √[d² − (r₁ − r₂)²] = √(${f(d * d)} − ${f((a - b) ** 2)}) = ${f(Math.sqrt(D))}`, T >= 0 ? `তির্যক = √[d² − (r₁ + r₂)²] = √(${f(d * d)} − ${f((a + b) ** 2)}) = ${f(Math.sqrt(T))}` : 'বৃত্ত দুটি ছেদ করে বা স্পর্শ করে, তাই তির্যক স্পর্শক নেই'];
      if (d < a + b && d > Math.abs(a - b)) {
        const x = (d * d + a * a - b * b) / (2 * d), h = Math.sqrt(a * a - x * x);
        steps.push(`ছেদ করে: r₁-এর কেন্দ্র থেকে জ্যা = (d² + r₁² − r₂²)/(2d) = ${f(x)}`, `সাধারণ জ্যা = 2√(r₁² − ${f(x)}²) = ${f(2 * h)}`);
      }
      return { ans: `সরল ${f(Math.sqrt(D))}${T >= 0 ? `, তির্যক ${f(Math.sqrt(T))}` : ''}`, steps };
    },
  },
];

const notes = {
  concept: [
    'বৃত্তের প্রায় সব অঙ্ক তিনটে ছবিতে নামে: (1) সমকোণী ত্রিভুজ, (2) একই চাপের কোণ, (3) বাইরের বিন্দু থেকে গুণফল।',
    'সমকোণ লুকিয়ে থাকে তিন জায়গায়: কেন্দ্র থেকে জ্যা-এর লম্ব, স্পর্শবিন্দুতে ব্যাসার্ধ ⟂ স্পর্শক, আর অর্ধবৃত্তস্থ কোণ।',
    'কেন্দ্র থেকে জ্যা-এর লম্ব জ্যাকে সমান দুভাগ করে — তাই r² = d² + (অর্ধ-জ্যা)²; ব্যাসার্ধ সবসময় অতিভুজ।',
    'একই চাপের উপর কেন্দ্রস্থ কোণ = 2 × পরিধিস্থ কোণ; একই বৃত্তাংশে সব পরিধিস্থ কোণ সমান; উল্টো বৃত্তাংশে কোণ সম্পূরক।',
    'বৃত্তস্থ চতুর্ভুজ = দুই উল্টো বৃত্তাংশের কোণ, তাই বিপরীত কোণ যোগ 180°।',
    'বহিঃস্থ বিন্দু থেকে দুই স্পর্শক সমান — অন্তর্বৃত্ত, তৃতীয় স্পর্শক, স্পর্শক-চতুর্ভুজ সব এখান থেকে।',
    'কোনো বিন্দু থেকে বৃত্ত পর্যন্ত দুই টুকরোর গুণফল ধ্রুবক (power of point): ভেতরে PA·PB = PC·PD, বাইরে PA·PB = PT²।',
    'দুই বৃত্তের প্রশ্নে কেন্দ্র-রেখা d আঁকো: স্পর্শ (d = R ± r), সাধারণ স্পর্শক (√[d² − (r₁ ∓ r₂)²]), সাধারণ জ্যা (কেন্দ্র-রেখা ⟂ জ্যা)।',
    'কোণ চাপ দিয়ে মাপো: ভেতরে ছেদ → চাপের যোগফলের অর্ধেক, বাইরে ছেদ → চাপের অন্তরের অর্ধেক।',
    'π = 22/7 দিলে r 7-এর গুণিতক রাখো: r = 7 → পরিধি 44, ক্ষেত্রফল 154; চাপ/বৃত্তকলা = পুরোটার θ/360 ভাগ।',
  ],
  patterns: [
    {
      name: 'জ্যা, ব্যাসার্ধ ও কেন্দ্র থেকে দূরত্ব', identify: 'দেখলেই বুঝবে: জ্যা-এর দৈর্ঘ্য, ব্যাসার্ধ আর "distance from centre"-এর যেকোনো দুটো দেওয়া।',
      method: ['অর্ধ-জ্যা নাও', 'r² = d² + (অর্ধ-জ্যা)²', 'যেটা চাওয়া তা বের করো; জ্যা চাইলে শেষে ×2'],
      shortcut: 'r² = d² + (L/2)²', trap: 'অর্ধ-জ্যা বের করে ×2 করতে ভুলে যাওয়া; ব্যাস চাইলে r নয়।',
      ex: { q: '17 সেমি ব্যাসার্ধের বৃত্তে একটি জ্যা কেন্দ্র থেকে 8 সেমি দূরে। জ্যা কত?', steps: ['অর্ধ-জ্যা² = 17² − 8² = 289 − 64 = 225', 'অর্ধ-জ্যা = 15', 'জ্যা = 30 সেমি'] },
      types: ['chord'],
    },
    {
      name: 'দুই সমান্তরাল জ্যা (একই/বিপরীত পাশে)', identify: 'দেখলেই বুঝবে: "two parallel chords", "same side / opposite sides of the centre"।',
      method: ['প্রতিটি জ্যা-র জন্য কেন্দ্র থেকে দূরত্ব d₁, d₂ বের করো', 'একই পাশে → |d₁ − d₂|, বিপরীত পাশে → d₁ + d₂', 'উল্টো প্রশ্নে (দূরত্ব দিয়ে r চাইলে) d₁ = x ধরে r² = x² + a² = (k ± x)² + b² সমাধান'],
      trap: 'পাশ উল্লেখ না দেখে যোগ/বিয়োগ গুলিয়ে ফেলা।',
      ex: { q: 'বৃত্তে 24 ও 18 সেমি দুই সমান্তরাল জ্যা কেন্দ্রের বিপরীত পাশে, দূরত্ব 21 সেমি। ব্যাসার্ধ?', steps: ['12² + x² = 9² + (21 − x)²', '144 + x² = 81 + 441 − 42x + x²', '42x = 378 → x = 9', 'r² = 144 + 81 = 225 → r = 15 সেমি'] },
      types: ['parch'],
    },
    {
      name: 'সমান জ্যা ও কেন্দ্র থেকে দূরত্ব', identify: 'দেখলেই বুঝবে: "two equal chords", একটার দূরত্ব/কোণ দিয়ে অন্যটা চাওয়া।',
      method: ['সমান জ্যা কেন্দ্র থেকে সমান দূরে', 'সমান জ্যা কেন্দ্রে ও পরিধিতে সমান কোণ উৎপন্ন করে', 'সরাসরি একই মান লেখো'],
      trap: 'দূরত্ব সমান হলে জ্যা-ও সমান — উল্টোটাও সত্য; বড় জ্যা কেন্দ্রের কাছে।',
      ex: { q: '26 সেমি ব্যাসার্ধের বৃত্তে দুই সমান জ্যা কেন্দ্র থেকে 10 সেমি দূরে। জ্যা কত?', steps: ['অর্ধ-জ্যা = √(26² − 10²) = √576 = 24', 'জ্যা = 48 সেমি', 'দুটো জ্যা-ই 48 সেমি'] },
      types: ['chord'],
    },
    {
      name: 'এককেন্দ্রিক বৃত্তে স্পর্শক-জ্যা ও বলয়', identify: 'দেখলেই বুঝবে: "concentric circles", "chord of the larger touches the smaller", বলয় (annulus)।',
      method: ['ছোট ব্যাসার্ধ স্পর্শবিন্দুতে জ্যা-এর উপর লম্ব', 'অর্ধ-জ্যা² = R² − r²', 'বলয় = π(R² − r²) = π × অর্ধ-জ্যা²', 'একটা রেখা দুটোকে কাটলে: R² − r² = (L₁/2)² − (L₂/2)²'],
      shortcut: 'Chord = 2√(R² − r²)', trap: 'বলয়ের জন্য R, r আলাদা বের করার দরকার নেই।',
      ex: { q: 'এককেন্দ্রিক বৃত্তের ব্যাসার্ধ 26 ও 10 সেমি। বড়টির যে জ্যা ছোটটিকে ছোঁয় তার দৈর্ঘ্য?', steps: ['অর্ধ-জ্যা = √(676 − 100) = √576 = 24', 'জ্যা = 2 × 24', '= 48 সেমি'] },
      types: ['concen'],
    },
    {
      name: 'দুই জ্যা ভেতরে ছেদ: টুকরোর গুণফল', identify: 'দেখলেই বুঝবে: "chords AB and CD intersect at P inside", টুকরোর দৈর্ঘ্য বা অনুপাত।',
      method: ['PA × PB = PC × PD', 'অজানা টুকরো বের করো', 'পুরো জ্যা চাইলে দুই টুকরো যোগ করো'],
      trap: 'পুরো জ্যা AB দিলে আগে PA = AB − PB বের করো।',
      ex: { q: 'জ্যা AB ও CD ভেতরে P-তে ছেদ করে; AB = 18, PB = 6, CP = 4 সেমি। PD?', steps: ['PA = 18 − 6 = 12', '12 × 6 = 4 × PD', 'PD = 18 সেমি'] },
      types: ['chords'],
    },
    {
      name: 'কেন্দ্রস্থ বনাম পরিধিস্থ কোণ (বৃহৎ/ক্ষুদ্র চাপ)', identify: 'দেখলেই বুঝবে: "angle at the centre", "point on the major/minor arc", reflex কোণ।',
      method: ['বৃহৎ চাপের বিন্দুতে কোণ = θ/2', 'ক্ষুদ্র চাপের বিন্দুতে = 180° − θ/2', 'reflex কোণ = 360° − θ'],
      trap: 'বিন্দুটা কোন চাপে আছে না দেখে সরাসরি θ/2 লিখে ফেলা।',
      ex: { q: 'জ্যা কেন্দ্রে 70° কোণ উৎপন্ন করে। ক্ষুদ্র চাপের বিন্দুতে কোণ?', steps: ['বৃহৎ চাপে = 35°', 'ক্ষুদ্র চাপে = 180° − 35°', '= 145°'] },
      types: ['centre'],
    },
    {
      name: 'অর্ধবৃত্তস্থ কোণ ও একই বৃত্তাংশ', identify: 'দেখলেই বুঝবে: "AB is a diameter", "same segment", কর্ণ AC ও BD ছেদ।',
      method: ['ব্যাসের উপর পরিধিস্থ কোণ = 90°', 'একই জ্যা-র উপর কোণ সমান — কোণকে "সরিয়ে" ত্রিভুজে আনো', 'ত্রিভুজের যোগফল বা বহিঃস্থ কোণের নিয়ম লাগাও'],
      ex: { q: 'P, Q, R, S বৃত্তে; ∠RPS = 30°, ∠PQS = 40°। ∠PRS?', steps: ['∠PRS ও ∠PQS একই জ্যা PS-এর উপর', '∠PRS = ∠PQS', '= 40°'] },
      types: ['semi'],
    },
    {
      name: 'জ্যা থেকে সমদ্বিবাহু △OAB', identify: 'দেখলেই বুঝবে: ∠OAB বা ∠AOB দেওয়া, O কেন্দ্র।',
      method: ['OA = OB, তাই ∠OAB = ∠OBA', '∠AOB = 180° − 2∠OAB', 'বৃহৎ চাপে ∠ACB = 90° − ∠OAB'],
      shortcut: '∠ACB = 90° − ∠OAB', ex: { q: '∠OAB = 25°। বৃহৎ চাপে ∠ACB?', steps: ['∠AOB = 180° − 50° = 130°', '∠ACB = 65°', 'শর্টকাট: 90° − 25° = 65°'] },
      types: ['rchord'],
    },
    {
      name: 'জ্যা-কোণ-ব্যাসার্ধ (AB = 2R sinC)', identify: 'দেখলেই বুঝবে: জ্যা আর তার উৎপন্ন কোণ দিয়ে ব্যাসার্ধ বা দূরত্ব চাওয়া; "chord equal to radius"।',
      method: ['কেন্দ্রে θ হলে জ্যা = 2r sin(θ/2)', 'পরিধিতে C হলে জ্যা = 2R sinC', '30° → R = জ্যা; 45° → R = জ্যা/√2; 60° → R = জ্যা/√3; 90° → জ্যা = ব্যাস'],
      shortcut: '60° → r, 90° → r√2, 120° → r√3',
      ex: { q: '10 সেমি জ্যা বৃহৎ চাপে 30° কোণ উৎপন্ন করে। ব্যাসার্ধ?', steps: ['কেন্দ্রে কোণ 60°, △OAB সমবাহু', 'r = জ্যা', '= 10 সেমি'] },
      types: ['chordang', 'rchord'],
    },
    {
      name: 'বৃত্তস্থ চতুর্ভুজ: বিপরীত কোণ, বহিঃস্থ কোণ, অনুপাত', identify: 'দেখলেই বুঝবে: "cyclic quadrilateral", (2x + 10)° ও (3x − 5)° ধরনের বিপরীত কোণ, বাহু বাড়ানো।',
      method: ['বিপরীত কোণ যোগ = 180°', 'বহিঃস্থ কোণ = বিপরীত অন্তঃস্থ কোণ', 'অনুপাতে বিপরীত কোণ দিলে 180-কে ভাগ করো; চার কোণের অনুপাতে 1+3 = 2+4 মিলিয়ে দেখো'],
      trap: 'বিপরীত দুই কোণের অনুপাতে 360 ভাগ করা।',
      ex: { q: 'বৃত্তস্থ চতুর্ভুজে বিপরীত কোণ (2x + 10)° ও (3x − 5)°। বড় কোণ?', steps: ['2x + 10 + 3x − 5 = 180', '5x = 175 → x = 35', 'কোণ 80° ও 100° → বড় = 100°'] },
      types: ['cyclic'],
    },
    {
      name: 'বৃত্তস্থ চতুর্ভুজে কর্ণ/ব্যাস দিয়ে লুকানো কোণ', identify: 'দেখলেই বুঝবে: "AB is a diameter of the cyclic quadrilateral", ∠BAC, ∠ACD, ∠QOS = 20x ধরনের।',
      method: ['কর্ণ দিয়ে একই জ্যা-র কোণ সমান করো', 'ব্যাসের উপর কোণ 90°', 'কেন্দ্রের কোণ থাকলে অর্ধেক করে বিপরীত কোণের সাথে 180° মেলাও'],
      shortcut: 'AB diameter: ∠BAC = ∠ADC − 90°; ∠BAD = 90° − ∠ACD',
      ex: { q: 'ABCD বৃত্তস্থ, AB ব্যাস, ∠ACD = 40°। ∠BAD?', steps: ['∠ABD = ∠ACD = 40°', '∠ADB = 90°', '∠BAD = 180° − 90° − 40° = 50°'] },
      types: ['cycang'],
    },
    {
      name: 'স্পর্শকের দৈর্ঘ্য (পিথাগোরাস)', identify: 'দেখলেই বুঝবে: "length of tangent from a point at distance d", ব্যাসার্ধ বা দূরত্ব চাওয়া।',
      method: ['OT ⟂ PT', 'OP² = OT² + PT²', 'OP অতিভুজ — অজানাটা বের করো'],
      shortcut: 'PT = √(d² − r²)', trap: 'ব্যাস দিলে আগে r = ব্যাস/2।',
      ex: { q: 'কেন্দ্র থেকে 17 সেমি দূরের বিন্দু থেকে 8 সেমি ব্যাসার্ধের বৃত্তে স্পর্শক?', steps: ['PT² = 289 − 64', '= 225', 'PT = 15 সেমি'] },
      types: ['tangent'],
    },
    {
      name: 'দুই স্পর্শকের কোণ (∠APB + ∠AOB = 180°)', identify: 'দেখলেই বুঝবে: "PA and PB are tangents", ∠APB বা ∠AOB বা ∠OAB/∠PAB চাওয়া।',
      method: ['∠OAP = ∠OBP = 90°', '∠APB + ∠AOB = 180°', '∠PAB = 90° − P/2, ∠OAB = P/2; বৃহৎ চাপে ∠ACB = ∠AOB/2'],
      trap: '∠APB = 90° হলে OAPB বর্গ: OP = r√2।',
      ex: { q: 'PA, PB স্পর্শক, বৃহৎ চাপে ∠ACB = 50°। ∠APB?', steps: ['∠AOB = 100°', '∠APB = 180° − 100°', '= 80°'] },
      types: ['twotan', 'tanang'],
    },
    {
      name: 'তৃতীয় স্পর্শক, OAPB ক্ষেত্রফল ও স্পর্শ-জ্যা', identify: 'দেখলেই বুঝবে: "third tangent meets PA and PB at R and S", "area of quadrilateral OAPB", "tangents at A and B meet at T"।',
      method: ['RQ = RA, SQ = SB → △PRS পরিসীমা = 2PA', 'OAPB = 2 × ½ × r × PA = r × PA', 'স্পর্শ-জ্যা AB = 2 × r × PA/OP', 'জ্যা AB-র প্রান্তে স্পর্শক T-তে মিললে TA = r × (অর্ধ-জ্যা)/OM'],
      ex: { q: 'কেন্দ্র C থেকে 17 সেমি দূরের A বিন্দু থেকে 8 সেমি ব্যাসার্ধের বৃত্তে AB, AD স্পর্শক। ABCD-র ক্ষেত্রফল?', steps: ['AB = √(289 − 64) = 15', 'ক্ষেত্রফল = 2 × ½ × 8 × 15', '= 120 বর্গ সেমি'] },
      types: ['thirdtan'],
    },
    {
      name: 'স্পর্শক-ছেদক ও দুই ছেদক', identify: 'দেখলেই বুঝবে: "secant PAB", "PT is a tangent", PA, PB, AB বা BC দেওয়া।',
      method: ['বাইরের বিন্দু থেকে: PT² = PA × PB', 'দুই ছেদক: PA × PB = PC × PD', 'শুধু জ্যা AB দিলে PA = x ধরে x(x + AB) = PT²', 'কেন্দ্র থেকে দূরত্ব দিলে r² = OP² − PA × PB'],
      trap: 'PB মানে P থেকে দূরের বিন্দু পর্যন্ত পুরো দৈর্ঘ্য, জ্যা AB নয়।',
      ex: { q: 'স্পর্শক PA = 6 সেমি, ছেদক PBC-তে BC = 5 সেমি। PB?', steps: ['PB = x → x(x + 5) = 36', 'x² + 5x − 36 = 0 → (x + 9)(x − 4) = 0', 'PB = 4 সেমি'] },
      types: ['secant'],
    },
    {
      name: 'একান্তর বৃত্তাংশের কোণ', identify: 'দেখলেই বুঝবে: স্পর্শক আর স্পর্শবিন্দু থেকে জ্যা, তাদের মাঝের কোণ; "tangent at A, chord AB"।',
      method: ['স্পর্শক-জ্যা কোণ = বিপরীত বৃত্তাংশের পরিধিস্থ কোণ', 'বৃহৎ চাপে সেই কোণ, ক্ষুদ্র চাপে 180° − সেই কোণ', 'স্পর্শক ও জ্যা দিয়ে ব্যাসার্ধ চাইলে: কেন্দ্রে কোণ = 2 × স্পর্শক-জ্যা কোণ'],
      ex: { q: 'A-তে স্পর্শক, জ্যা AB স্পর্শকের সাথে 30° কোণ করে, AB = 8 সেমি। ব্যাসার্ধ?', steps: ['বৃহৎ চাপে কোণ = 30°', 'কেন্দ্রে কোণ = 60° → △OAB সমবাহু', 'r = 8 সেমি'] },
      types: ['altseg'],
    },
    {
      name: 'চাপ থেকে ছেদকোণ (ভেতরে/বাইরে)', identify: 'দেখলেই বুঝবে: দুই জ্যা/ছেদক/স্পর্শক ছেদ করে আর চাপের কেন্দ্রস্থ কোণ দেওয়া।',
      method: ['ভেতরে ছেদ: ∠ = ½(চাপ₁ + চাপ₂)', 'বাইরে ছেদ: ∠ = ½(দূরের চাপ − কাছের চাপ)', 'উল্টো প্রশ্নে একটা চাপ অজানা ধরে সমীকরণ'],
      ex: { q: 'জ্যা AB, CD ভেতরে P-তে ছেদ; ∠APC = 50°, চাপ AC কেন্দ্রে 60°। চাপ BD?', steps: ['50 = ½(60 + x)', '100 = 60 + x', 'x = 40°'] },
      types: ['arcang'],
    },
    {
      name: 'দুই বৃত্তের অবস্থান ও সাধারণ স্পর্শকের সংখ্যা', identify: 'দেখলেই বুঝবে: "how many common tangents", "touch externally/internally", "exactly three tangents"।',
      method: ['R + r ও R − r বের করো', 'd > R + r → 4; d = R + r → 3; R − r < d < R + r → 2; d = R − r → 1; d < R − r → 0', 'বাইরে স্পর্শ d = R + r, ভেতরে d = R − r'],
      trap: '"ঠিক 3টি স্পর্শক" মানে বাইরে স্পর্শ — d = R + r।',
      ex: { q: '6 ও 2 সেমি ব্যাসার্ধ, কেন্দ্রের দূরত্ব 8 সেমি। কয়টি সাধারণ স্পর্শক?', steps: ['R + r = 8 = d', 'বাইরে স্পর্শ', '3টি'] },
      types: ['touch'],
    },
    {
      name: 'সরল ও তির্যক সাধারণ স্পর্শক', identify: 'দেখলেই বুঝবে: "direct / transverse (internal) common tangent", d, r₁, r₂-এর যেকোনো তিনটে।',
      method: ['Direct² = d² − (r₁ − r₂)²', 'Transverse² = d² − (r₁ + r₂)²', 'L ও M দুটোই দিলে L² − M² = 4r₁r₂'],
      trap: 'তির্যকে যোগ, সরলে বিয়োগ — উল্টো করা সবচেয়ে কমন ভুল।',
      ex: { q: '9 ও 5 সেমি ব্যাসার্ধ, কেন্দ্রের দূরত্ব 17। তির্যক সাধারণ স্পর্শক?', steps: ['√[17² − (9 + 5)²]', '= √(289 − 196) = √93', '≈ 9.64 সেমি'] },
      types: ['common'],
    },
    {
      name: 'স্পর্শকারী বৃত্ত: 2√(r₁r₂) ও তিন বৃত্ত', identify: 'দেখলেই বুঝবে: "touch each other externally" + direct tangent; তিনটে বৃত্ত পরস্পরকে ছোঁয়।',
      method: ['বাইরে ছুঁলে সরল স্পর্শক = 2√(r₁r₂)', 'তিন বৃত্তে কেন্দ্রের দূরত্ব = ব্যাসার্ধের যোগফল', 'দূরত্বগুলো দিলে r₁ + r₂ + r₃ = (মোট)/2, তারপর বিয়োগ'],
      ex: { q: '18 ও 12 সেমি ব্যাসার্ধের বৃত্ত বাইরে স্পর্শ করে। সরল স্পর্শক?', steps: ['2√(18 × 12)', '= 2√216 = 2 × 6√6', '= 12√6 সেমি'] },
      types: ['dtcomm'],
    },
    {
      name: 'দুই বৃত্তের সাধারণ জ্যা', identify: 'দেখলেই বুঝবে: "two circles intersect", "common chord", অথবা "pass through each other\'s centre"।',
      method: ['কেন্দ্র-রেখা সাধারণ জ্যাকে লম্বভাবে সমদ্বিখণ্ডিত করে', 'অর্ধ-জ্যা h: √(r₁² − h²) + √(r₂² − h²) = d', 'কেন্দ্র-রেখা অতিভুজ হলে (r₁² + r₂² = d²) h = r₁r₂/d', 'সমান বৃত্ত পরস্পরের কেন্দ্র দিয়ে গেলে জ্যা = r√3'],
      ex: { q: '13 সেমি ব্যাসার্ধের দুই বৃত্ত পরস্পরের কেন্দ্র দিয়ে যায়। সাধারণ জ্যা?', steps: ['কেন্দ্রের দূরত্ব 13, জ্যা মাঝখানে 6.5 দূরে', 'অর্ধ-জ্যা = (√3/2) × 13', 'জ্যা = 13√3 সেমি'] },
      types: ['cchord'],
    },
    {
      name: 'অন্তর্বৃত্তের স্পর্শক-দৈর্ঘ্য ও স্পর্শক চতুর্ভুজ', identify: 'দেখলেই বুঝবে: "incircle touches BC at D", "circle touches all four sides of quadrilateral"।',
      method: ['s = (a + b + c)/2', 'শীর্ষ থেকে স্পর্শক = s − বিপরীত বাহু', 'চতুর্ভুজ: AB + CD = BC + AD'],
      ex: { q: 'AB = 12, BC = 8, AC = 10; অন্তর্বৃত্ত AB-কে D-তে ছোঁয়। AD?', steps: ['s = 15', 'AD = s − BC', '= 15 − 8 = 7 সেমি'] },
      types: ['incirc'],
    },
    {
      name: 'বৃত্তে অন্তর্লিখিত বর্গ/ত্রিভুজ/আয়ত/ষড়ভুজ', identify: 'দেখলেই বুঝবে: "inscribed in a circle", "circumscribing", পরিবৃত্ত : অন্তর্বৃত্ত।',
      method: ['বর্গ/আয়তের কর্ণ = ব্যাস', 'সমবাহু ত্রিভুজ: R = a/√3 = 2r', 'ষড়ভুজ: R = a', 'সমকোণী ত্রিভুজ: R = অতিভুজ/2, r = (a + b − c)/2'],
      shortcut: 'Circum : in-circle area — square 2 : 1, equilateral 4 : 1, hexagon 4 : 3',
      ex: { q: 'সমকোণী ত্রিভুজের বাহু 6, 8, 10 সেমি। পরিবৃত্ত ও অন্তর্বৃত্তের ব্যাসার্ধ?', steps: ['R = 10/2 = 5', 'r = (6 + 8 − 10)/2', '= 2 সেমি'] },
      types: ['inscr'],
    },
    {
      name: 'পরিধি, ক্ষেত্রফল ও ব্যাসার্ধের অনুপাত', identify: 'দেখলেই বুঝবে: পরিধি দিয়ে ক্ষেত্রফল, "radii in ratio", "sum of areas of two circles", বেড়ার খরচ।',
      method: ['পরিধি → r = C × 7/44', 'ক্ষেত্রফল ∝ r², পরিধি ∝ r', 'দুই বৃত্তের ক্ষেত্রফলের যোগফলের সমান বৃত্ত: R² = r₁² + r₂²'],
      trap: 'পরিধির অনুপাত 3 : 5 হলে ক্ষেত্রফল 9 : 25, 3 : 5 নয়।',
      ex: { q: '8 ও 15 সেমি ব্যাসার্ধের দুই বৃত্তের ক্ষেত্রফলের যোগফলের সমান বৃত্তের পরিধি?', steps: ['R² = 64 + 225 = 289', 'R = 17', 'পরিধি = 2π × 17 = 34π সেমি'] },
      types: ['area'],
    },
    {
      name: 'চাপ, বৃত্তকলা ও তার উল্টো প্রশ্ন', identify: 'দেখলেই বুঝবে: "sector", "arc length", "perimeter of the sector", ক্ষেত্রফল দিয়ে কোণ বা ব্যাসার্ধ চাওয়া।',
      method: ['চাপ = (θ/360) × 2πr, বৃত্তকলা = (θ/360) × πr²', 'চাপ l জানা থাকলে বৃত্তকলা = ½ × l × r', 'পরিসীমা = l + 2r', 'উল্টো: θ = 360 × (বৃত্তকলা/πr²)'],
      trap: 'বৃত্তকলার পরিসীমায় 2r যোগ না করা; রেডিয়ানে কোণ দিলে A = ½r²θ।',
      ex: { q: '14 সেমি ব্যাসার্ধের বৃত্তকলার ক্ষেত্রফল 154 বর্গ সেমি। কোণ?', steps: ['পুরো বৃত্ত = 616', '154/616 = 1/4', 'θ = 90°'] },
      types: ['sector'],
    },
  ],
  mistakes: [
    'অর্ধ-জ্যা দিয়ে পিথাগোরাস করে জ্যা-কে ×2 না করা।',
    'বিন্দুটা বৃহৎ না ক্ষুদ্র চাপে — না দেখে θ/2 লেখা।',
    'বৃত্তস্থ চতুর্ভুজের বিপরীত কোণের অনুপাতে 360 ভাগ করা (হবে 180)।',
    'স্পর্শক-ছেদকে PB-র বদলে জ্যা AB দিয়ে গুণ করা।',
    'সরল আর তির্যক স্পর্শকের সূত্রে (r₁ − r₂) আর (r₁ + r₂) উল্টে ফেলা।',
    'একই/বিপরীত পাশের সমান্তরাল জ্যায় যোগ-বিয়োগ গুলিয়ে ফেলা।',
    'ব্যাস দেওয়া থাকলে r = ব্যাস/2 না করে সরাসরি বসানো।',
    'বৃত্তকলার পরিসীমায় দুই ব্যাসার্ধ বাদ দেওয়া।',
    'ক্ষেত্রফলের অনুপাত = ব্যাসার্ধের অনুপাত ধরা (আসলে বর্গ)।',
  ],
  revise: [
    'r² = d² + (chord/2)²',
    'Central ∠ = 2 × inscribed ∠; semicircle ∠ = 90°; minor-arc ∠ = 180° − θ/2',
    'Chord = 2r sin(θ/2) = 2R sin C',
    'Cyclic quad: opposite ∠ sum 180°, exterior ∠ = interior opposite ∠',
    'PT² = OP² − r² = PA × PB',
    'Inside: PA × PB = PC × PD',
    '∠APB + ∠AOB = 180°; ∠OAB = ∠APB/2',
    '△PRS (third tangent) perimeter = 2PA; area OAPB = r × PA',
    'Concentric: chord = 2√(R² − r²); annulus = π(chord/2)²',
    'Inside angle = ½(arc₁ + arc₂); outside angle = ½(far − near)',
    'Direct = √[d² − (r₁ − r₂)²]; transverse = √[d² − (r₁ + r₂)²]; L² − M² = 4r₁r₂',
    'Touching externally: direct tangent = 2√(r₁r₂)',
    'Common tangents: 4 / 3 / 2 / 1 / 0',
    'Incircle tangent length = s − opposite side; tangential quad AB + CD = BC + AD',
    'Square in circle: side r√2, area 2r²; equilateral R = a/√3; hexagon R = a',
    'r = 7 → C = 44, A = 154; Sector = (θ/360)πr² = ½ l r',
  ],
};

// ---------- Round 4: figures on lessons / notes, 30-second shortcuts, speed lesson, new PYQ patterns ----------
{
  const LX = [
    [0, 0, FIG.plain({ r: 14, lab: '14', caps: ['C = ?, Area = ?'] })],
    [1, 0, FIG.chord({ r: 13, d: 5, rl: '13', dl: '?', cl: 'AB = 24' })],
    [1, 1, FIG.parch({ R: 25, h1: 7, h2: 24, d1: 24, d2: 7, same: false })],
    [2, 0, FIG.semi({ a: 35, la: '35°', lb: '?' })],
    [2, 1, FIG.arc({ th: 130, oab: '25°', lc: '?' })],
    [3, 1, FIG.four({ arcs: [105, 80, 70, 105], segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']], angs: [['A', 'B', 'C', '40°', { r: 34 }], ['A', 'C', 'D', '35°', { r: 20 }], ['C', 'B', 'D', '?']] })],
    [4, 0, FIG.tangent({ r: 7, d: 25, rl: '7', dl: '25', tl: '?' })],
    [4, 1, TS(8, 18, [['P', 'T', '12', 'O'], ['P', 'A', '8', 'O'], ['A', 'B', '?', 'O']])],
    [5, 0, FIG.two({ R: 8, r: 3, d: 13, Rl: '8', rl: '3', dl: '13', tan: 'direct', tl: '?' })],
    [5, 1, FIG.two({ R: 15, r: 20, d: 25, Rl: '15', rl: '20', dl: '25', chord: true, cl: '?' })],
    [6, 0, FIG.incirc({ a: 8, b: 10, c: 12, ask: 'BD' })],
    [7, 0, FIG.four({ names: ['A', 'C', 'B', 'D'], arcs: [100, 100, 60, 100], P: true, segs: [['A', 'B'], ['C', 'D']], angs: [['P', 'A', 'C', '?']], marks: [[110, 210, '100°'], [310, 370, '60°']] })],
    [7, 2, FIG.twoTan({ x: 70, aP: '70°', aOA: '?', chord: true })],
  ];
  for (const [l, e, fg] of LX) lessons[l].exs[e].fig = fg;

  lessons.push({
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['chords', 'dtcomm', 'tanang', 'inscr', 'sector'],
    points: [
      'Triplet আগে চেনো: 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29 (ও গুণিতক) — জ্যা, স্পর্শক, সাধারণ স্পর্শক, সাধারণ জ্যা সব প্রশ্নে বর্গমূল ছাড়াই উত্তর।',
      'PT = √[(OP − r)(OP + r)] — বড় বর্গ না কষে গুণফল: OP 25, r 7 → √(18 × 32) = 24।',
      'এক লাইনের কোণ-সূত্র: ∠APB + ∠AOB = 180°, ∠OAB = ∠P/2, বৃহৎ চাপে ∠ACB = 90° − ∠P/2, ∠ACB = 90° − ∠OAB, AB ব্যাস হলে ∠BAC = ∠ADC − 90°।',
      'কোণের উত্তর যদি বিন্দুর অবস্থানের উপর নির্ভর না করে, চিত্রটাকে সহজ বানাও (সমদ্বিবাহু / প্রতিসম ধরে) — উত্তর একই থাকে।',
      'Power of point: ভেতরে PA·PB = PC·PD, বাইরে PA·PB = PT² — অজানা দৈর্ঘ্যে অপশন বসিয়ে গুণফল মেলাও।',
      'দুই বৃত্ত: সরলে বিয়োগ, তির্যকে যোগ; বাইরে ছুঁলে সরল স্পর্শক = 2√(r₁r₂); দুটো স্পর্শক দিলে L² − M² = 4r₁r₂।',
      'লম্ব জ্যা: 4R² = PA² + PB² + PC² + PD²; OP² = 2R² − (AB/2)² − (CD/2)²।',
      'π = 22/7, r = 7m: C = 44m, A = 154m²; বর্গে বৃত্তের বাকি অংশ = 42m², 90° বৃত্তাংশ = 14m², তিন সমান বৃত্তের মাঝখান = r²(√3 − π/2)।',
    ],
    formula: ['PT = √[(OP − r)(OP + r)]', '4R² = PA² + PB² + PC² + PD² (perpendicular chords)', 'Direct tangent (touching) = 2√(r₁r₂)', 'L² − M² = 4r₁r₂', 'Square − inscribed circle = (6/7)r²', '90° segment = (2/7)r²', 'Gap of 3 equal touching circles = r²(√3 − π/2)'],
    exs: [
      { q: 'কেন্দ্র থেকে 25 সেমি দূরের বিন্দু থেকে 7 সেমি ব্যাসার্ধের বৃত্তে স্পর্শকের দৈর্ঘ্য?', steps: ['(7, ?, 25) — triplet 7-24-25', 'PT = 24 সেমি', 'যাচাই: √(18 × 32) = √576 = 24'], fig: FIG.tangent({ r: 7, d: 25, rl: '7', dl: '25', tl: '?' }) },
      { q: 'জ্যা AB ও CD পরস্পরকে P-তে সমকোণে কাটে; PA = 1, PB = 7, PC = 1, PD = 7 সেমি। ব্যাসার্ধ?', steps: ['4R² = 1² + 7² + 1² + 7²', '= 100 → R² = 25', 'R = 5 সেমি'], fig: FIG.perp({ p: 3, q: 3, u: 4, v: 4, la: ['1', '7', '1', '7'], caps: ['R = ?'] }) },
      { q: '9 ও 4 সেমি ব্যাসার্ধের দুই বৃত্ত বাইরে থেকে স্পর্শ করে। সরল সাধারণ স্পর্শক?', steps: ['স্পর্শক = 2√(r₁r₂)', '= 2√(9 × 4) = 2 × 6', '= 12 সেমি'], fig: FIG.two({ R: 9, r: 4, d: 13, Rl: '9', rl: '4', tan: 'direct', tl: '?' }) },
      { q: 'PA, PB স্পর্শক, ∠APB = 50°। বৃহৎ চাপের বিন্দু C-তে ∠ACB?', steps: ['শর্টকাট: ∠ACB = 90° − ∠P/2', '= 90° − 25°', '= 65°'], fig: FIG.twoTan({ x: 50, aP: '50°', aC: '?' }) },
    ],
  });

  const SC = {
    1: 'Gap = |d₁ − d₂| (same side) or d₁ + d₂ (opposite), d = √(R² − (L/2)²)', 2: 'Equal chords ⇔ equal distance from centre ⇔ equal central angle', 4: 'PD = PA × PB / PC',
    5: 'Major arc: θ/2; minor arc: 180° − θ/2', 6: 'Diameter: other angle = 90° − given; same chord ⇒ equal angles', 9: '∠D = 180 × q/(p + q); exterior ∠ = interior opposite ∠',
    12: '∠P = 180° − ∠O; ∠OAB = P/2; ∠ACB = 90° − P/2', 13: 'Perimeter △PRS = 2PA; Area OAPB = r × PA; AB = 2r × PA / OP', 14: 'PT² = PA × PB; r² = OP² − PA × PB',
    15: 'Tangent–chord angle = angle in alternate segment', 16: 'Inside: ½(arc₁ + arc₂); outside: ½(far − near)', 17: 'd > R + r: 4, = R + r: 3, between: 2, = R − r: 1, < R − r: 0',
    18: 'Direct² = d² − (r₁ − r₂)², transverse² = d² − (r₁ + r₂)², L² − M² = 4r₁r₂', 19: 'Direct = 2√(r₁r₂); perimeter of centres = 2(r₁ + r₂ + r₃)', 20: 'Right-angled centres (r₁² + r₂² = d²): chord = 2r₁r₂/d',
    21: 'Tangent from A = s − a; AD = AB + CD − BC', 23: 'r = 7m ⇒ C = 44m, A = 154m²', 24: 'Sector = ½ × l × r; θ = 360 × sector / πr²',
  };
  notes.patterns.forEach((p, i) => { if (!p.shortcut && SC[i]) p.shortcut = SC[i]; });
  const NX = {
    0: FIG.chord({ r: 17, d: 8, rl: '17', dl: '8', cl: 'AB = ?' }), 1: FIG.parch({ R: 15, h1: 12, h2: 9, d1: 9, d2: 12, same: false }),
    3: FIG.concen({ R: 26, r: 10, Rl: '26', rl: '10', cl: 'AB = ?' }), 4: FIG.inner({ a: 12, b: 6, c: 4, d: 18, la: ['12', '6', '4', '?'] }),
    11: FIG.tangent({ r: 8, d: 17, rl: '8', dl: '17', tl: '?' }), 12: FIG.twoTan({ x: 80, aC: '50°', aP: '?' }), 14: TS(4, 9, [['P', 'T', '6', 'O'], ['A', 'B', '5', 'O'], ['P', 'A', '?', 'O']]),
    15: FIG.altseg({ x: 30, side: 'major', lq: '30°' }),
    16: FIG.four({ names: ['A', 'C', 'B', 'D'], arcs: [60, 130, 40, 130], P: true, segs: [['A', 'B'], ['C', 'D']], angs: [['P', 'A', 'C', '50°']], marks: [[110, 170, '60°'], [300, 340, '?']] }),
    19: FIG.two({ R: 18, r: 12, d: 30, Rl: '18', rl: '12', tan: 'direct', tl: '?' }), 20: FIG.two({ R: 13, r: 13, d: 13, Rl: '13', chord: true, cl: '?' }),
    21: FIG.incirc({ a: 8, b: 10, c: 12, ask: 'AF' }), 24: FIG.sector({ r: 14, th: 90, tl: '?', caps: ['Area = 154'] }),
  };
  for (const [i, fg] of Object.entries(NX)) notes.patterns[i].ex.fig = fg;
  notes.patterns.push(
    {
      name: 'পরস্পর লম্ব দুই জ্যা', identify: 'দেখলেই বুঝবে: "two chords intersect at right angles", চার টুকরো দিয়ে ব্যাসার্ধ, বা দুই জ্যা দিয়ে কেন্দ্র থেকে ছেদবিন্দুর দূরত্ব।',
      method: ['কেন্দ্র থেকে দুই জ্যা-র উপর লম্ব টানো — একটা আয়তক্ষেত্র তৈরি হয়', 'AB-র অর্ধেক = (PA + PB)/2, কেন্দ্র থেকে AB-র দূরত্ব = (PD − PC)/2', 'R² = (অর্ধ-জ্যা)² + (দূরত্ব)²'],
      shortcut: '4R² = PA² + PB² + PC² + PD²; OP² = 2R² − (AB/2)² − (CD/2)²', trap: 'PA × PB = PC × PD সবসময় সত্য — কিন্তু ব্যাসার্ধের জন্য বর্গের যোগফল লাগে।',
      ex: { q: 'লম্ব জ্যা AB, CD; PA = 2, PB = 14, PC = 4, PD = 7 সেমি। ব্যাসার্ধ?', steps: ['4R² = 4 + 196 + 16 + 49 = 265', 'R² = 66.25', 'R = √66.25 ≈ 8.14 সেমি (যাচাই: PA × PB = 28 = PC × PD)'], fig: FIG.perp({ p: 6, q: 1.5, u: 8, v: 5.5, la: ['2', '14', '4', '7'], caps: ['R = ?'] }) },
      types: ['chords'],
    },
    {
      name: 'ছায়াকৃত অংশ: বর্গ-বৃত্ত, পাদবৃত্ত, বৃত্তাংশ', identify: 'দেখলেই বুঝবে: "shaded region", "area not covered", "minor segment", বর্গের কোণে পাদবৃত্ত।',
      method: ['বড় চিত্রের ক্ষেত্রফল থেকে ছোট চিত্র বিয়োগ', 'চার পাদবৃত্ত = একটা পুরো বৃত্ত', 'বৃত্তাংশ = বৃত্তকলা − ত্রিভুজ'],
      shortcut: 'Square − circle = (6/7)r²; 90° segment = (2/7)r² (π = 22/7)', trap: 'পাদবৃত্তের ব্যাসার্ধ = বর্গের বাহুর অর্ধেক, পুরো বাহু নয়।',
      ex: { q: '28 সেমি বাহুর বর্গে অন্তর্লিখিত বৃত্তের বাইরের অংশ?', steps: ['r = 14, বর্গ = 784, বৃত্ত = 616', '784 − 616', '= 168 বর্গ সেমি'], fig: FIG.shade('sq', 14, '14') },
      types: ['inscr', 'sector'],
    },
    {
      name: 'তিন স্পর্শকারী বৃত্ত: সমকোণ ও মাঝের অংশ', identify: 'দেখলেই বুঝবে: "three circles touch externally", "∠ACB = 90°", "area enclosed between the circles"।',
      method: ['কেন্দ্রের দূরত্ব = দুই ব্যাসার্ধের যোগ', 'সমকোণ থাকলে পিথাগোরাস: (a + x)² + (b + x)² = (a + b)²', 'মাঝের অংশ = কেন্দ্র-ত্রিভুজ − তিন বৃত্তকলা (মোট 180°)'],
      shortcut: 'x² + (a + b)x = ab; equal circles gap = r²(√3 − π/2)',
      ex: { q: 'ব্যাসার্ধ 4, 6, x; ∠ACB = 90°। x?', steps: ['x² + 10x − 24 = 0', '(x − 2)(x + 12) = 0', 'x = 2 সেমি'], fig: FIG.three({ a: 4, b: 6, c: 2, la: ['4', '6', '6', 'x', 'x', '4'], rt: true, caps: ['x = ?'] }) },
      types: ['dtcomm'],
    },
  );
}

export default { id: 'circles', icon: '◯', en: 'Circles', bn: 'বৃত্ত', color: '#d6336c', types, lessons, calcs, notes };
