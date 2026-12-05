// Paper folding, paper cutting / punching, transparent-sheet folding.
// Model: paper = convex polygons in unit coords (0..1, y down). A fold reflects the flap side of every layer
// across the fold line; holes punched in the folded paper are unfolded by reflecting them back across
// every fold line (last fold first). Answers and distractors are computed from this model.
import { ri, pick, shuffle, figq, cells, svgWrap, one, label, r1 } from '../kit.js';
import { mk } from '../../util.js';

// ---------- seeded examples (lessons / notes stay identical on server and client) ----------
function seeded(seed, fn) {
  const R = Math.random;
  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { return fn(); } finally { Math.random = R; }
}

// ---------- 2-D geometry ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const len = (a) => Math.hypot(a[0], a[1]);
const lineAB = (A, B) => ({ p: A, d: sub(B, A) });
const side = (L, x) => L.d[0] * (x[1] - L.p[1]) - L.d[1] * (x[0] - L.p[0]);
const refl = (L, x) => {
  const t = dot(sub(x, L.p), L.d) / dot(L.d, L.d);
  const f = add(L.p, mul(L.d, t));
  return sub(mul(f, 2), x);
};
const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const centroid = (P) => mul(P.reduce((s, p) => add(s, p), [0, 0]), 1 / P.length);
function clip(P, L, sgn) { // keep the part with sgn*side >= 0
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], sa = sgn * side(L, a), sb = sgn * side(L, b);
    if (sa >= -1e-9) out.push(a);
    if ((sa > 1e-9 && sb < -1e-9) || (sa < -1e-9 && sb > 1e-9)) out.push(add(a, mul(sub(b, a), sa / (sa - sb))));
  }
  return out.length >= 3 ? out : [];
}
const inPoly = (P, x) => { let s = 0; for (let i = 0; i < P.length; i++) { const c = side(lineAB(P[i], P[(i + 1) % P.length]), x); if (Math.abs(c) < 1e-9) continue; if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };
const distSeg = (x, A, B) => { const d = sub(B, A), t = Math.max(0, Math.min(1, dot(sub(x, A), d) / dot(d, d))); return len(sub(x, add(A, mul(d, t)))); };
const edgeDist = (P, x) => Math.min(...P.map((a, i) => distSeg(x, a, P[(i + 1) % P.length])));
function chord(P, L) { // the part of line L inside polygon P
  const pts = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], sa = side(L, a), sb = side(L, b);
    if (Math.abs(sa) < 1e-9) pts.push(a);
    else if (sa * sb < -1e-18 && Math.abs(sb) > 1e-9) pts.push(add(a, mul(sub(b, a), sa / (sa - sb))));
  }
  pts.sort((u, v) => dot(u, L.d) - dot(v, L.d));
  return [pts[0], pts[pts.length - 1]];
}

// ---------- folding engine ----------
const sheet = (poly) => [{ poly, tr: [] }];
function fold(layers, L, flap) {
  const keep = [], top = [];
  for (const ly of layers) {
    const k = clip(ly.poly, L, -flap), f = clip(ly.poly, L, flap);
    if (k.length && area(k) > 1e-6) keep.push({ poly: k, tr: ly.tr });
    if (f.length && area(f) > 1e-6) top.unshift({ poly: f.map((x) => refl(L, x)), tr: [...ly.tr, L] });
  }
  return [...keep, ...top];
}
const flapOf = (layers, L, flap) => layers.map((ly) => clip(ly.poly, L, flap)).filter((p) => p.length && area(p) > 1e-6);
const keepOf = (layers, L, flap) => layers.map((ly) => clip(ly.poly, L, -flap)).filter((p) => p.length && area(p) > 1e-6).map((poly) => ({ poly, tr: [] }));
// raster signature: how many layers cover each sample point
const GRID = 40;
function sig(layers) {
  const s = [];
  for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) {
    const x = [-0.15 + (1.3 * (i + 0.5)) / GRID, -0.15 + (1.3 * (j + 0.5)) / GRID];
    s.push(layers.filter((ly) => inPoly(ly.poly, x)).length);
  }
  return s;
}
const sigDiff = (a, b) => a.reduce((n, v, i) => n + (Math.min(v, 2) !== Math.min(b[i], 2) ? 1 : 0), 0);
// pick wrong layer-sets that are visibly different from the right one and from each other
const inBox = (ls) => ls.every((ly) => ly.poly.every((x) => x[0] > -0.11 && x[0] < 1.11 && x[1] > -0.11 && x[1] < 1.11));
function pickVisible(right, cands, need = 3) {
  if (!inBox(right)) return null;
  const rs = sig(right), chosen = [], sigs = [rs];
  for (const c of cands) {
    if (!c || !c.length || !inBox(c)) continue;
    const s = sig(c);
    if (sigs.every((t) => sigDiff(s, t) >= 45)) { chosen.push(c); sigs.push(s); }
    if (chosen.length === need) break;
  }
  return chosen.length === need ? chosen : null;
}

// ---------- drawing ----------
const M = (u) => [10 + 80 * u[0], 10 + 80 * u[1]];
const ptsStr = (P) => P.map((u) => { const m = M(u); return `${r1(m[0])},${r1(m[1])}`; }).join(' ');
const drawLayers = (layers, o = {}) => layers.map((ly) => `<polygon points="${ptsStr(ly.poly)}" fill="${o.clear ? 'none' : 'var(--c)'}" fill-opacity="0.22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`).join('');
const outline = (P) => `<polygon points="${ptsStr(P)}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`;
const dashLine = (A, B) => { const a = M(A), b = M(B); return `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>`; };
function arrow(from, to) { // curved accent arrow (unit coords)
  const a = M(from), b = M(to), d = sub(b, a), n = [-d[1], d[0]], c = add(mul(add(a, b), 0.5), mul(n, 0.35));
  c[0] = Math.max(3, Math.min(97, c[0])); c[1] = Math.max(3, Math.min(97, c[1]));
  const dir = sub(b, c), dl = len(dir) || 1, u = mul(dir, 1 / dl), pr = [-u[1], u[0]];
  const h1 = add(sub(b, mul(u, 6)), mul(pr, 3.5)), h2 = sub(sub(b, mul(u, 6)), mul(pr, 3.5));
  return `<path d="M${r1(a[0])} ${r1(a[1])} Q${r1(c[0])} ${r1(c[1])} ${r1(b[0])} ${r1(b[1])}" fill="none" stroke="var(--c)" stroke-width="2.2"/>` +
    `<polygon points="${r1(b[0])},${r1(b[1])} ${r1(h1[0])},${r1(h1[1])} ${r1(h2[0])},${r1(h2[1])}" fill="var(--c)"/>`;
}
function foldMarks(polyForChord, L, flap, flapPolys) { // dashed fold line + arrow from flap to its landing place
  const [A, B] = chord(polyForChord, L);
  const big = flapPolys.reduce((m, p) => (area(p) > area(m) ? p : m), flapPolys[0]);
  const c = centroid(big);
  return dashLine(A, B) + arrow(c, refl(L, c));
}
const holeSvg = (H) => `<polygon points="${ptsStr(H)}" fill="var(--c)"/>`;

// ---------- papers ----------
const SQ = [[0, 0], [1, 0], [1, 1], [0, 1]];
const SHAPES = [
  { n: 'আয়তাকার', en: 'rectangular', p: [[0, 0.15], [1, 0.15], [1, 0.85], [0, 0.85]] },
  { n: 'বাড়ির মতো পঞ্চভুজ', en: 'pentagonal', p: [[0.5, 0], [1, 0.4], [1, 1], [0, 1], [0, 0.4]] },
  { n: 'ট্রাপিজিয়াম', en: 'trapezium-shaped', p: [[0.25, 0.1], [0.75, 0.1], [1, 0.9], [0, 0.9]] },
  { n: 'ষড়ভুজ', en: 'hexagonal', p: [[0.25, 0.05], [0.75, 0.05], [1, 0.5], [0.75, 0.95], [0.25, 0.95], [0, 0.5]] },
  { n: 'সমকোণী ত্রিভুজ', en: 'right-triangular', p: [[0, 0], [1, 1], [0, 1]] },
  { n: 'রম্বস', en: 'rhombus-shaped', p: [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]] },
  { n: 'বর্গাকার', en: 'square', p: SQ },
];

// candidate wrong results for a fold of `before` along L (flap side `flap`)
function foldWrongs(before, L, flap) {
  const fl = flapOf(before, L, flap), keep = keepOf(before, L, flap);
  const all = fl.flat(), c = centroid(all), v = sub(refl(L, c), c);
  const [A, B] = chord(before[0].poly, L), mid = mul(add(A, B), 0.5);
  const perp = { p: mid, d: [-L.d[1], L.d[0]] };
  const shifted = { p: add(L.p, mul([-L.d[1], L.d[0]], 0.1 / len(L.d) * flap)), d: L.d };
  return shuffle([
    fold(before, L, -flap),
    keep,
    [...keep, ...fl.map((p) => ({ poly: p.map((x) => add(x, v)), tr: [] }))],
    [...keep, ...fl.map((p) => ({ poly: p.map((x) => refl(perp, refl(L, x))), tr: [] }))],
    before.map((ly) => ({ poly: ly.poly, tr: [] })),
    fold(before, shifted, flap),
    fold(before, perp, 1),
  ]);
}
function randomLine(P, lo = 0.14, hi = 0.42) {
  for (let g = 0; g < 200; g++) {
    const i = ri(0, P.length - 1);
    let j = ri(0, P.length - 1);
    if (j === i) continue;
    const A = add(P[i], mul(sub(P[(i + 1) % P.length], P[i]), 0.2 + Math.random() * 0.6));
    const B = add(P[j], mul(sub(P[(j + 1) % P.length], P[j]), 0.2 + Math.random() * 0.6));
    if (len(sub(A, B)) < 0.3) continue;
    const L = lineAB(A, B), a1 = area(clip(P, L, 1) || []), a2 = area(clip(P, L, -1) || []), tot = area(P);
    const flap = a1 < a2 ? 1 : -1, fa = Math.min(a1, a2) / tot;
    if (fa < lo || fa > hi) continue;
    return { L, flap, fa };
  }
  return null;
}
const pct = (x) => Math.round(x * 100);
const posName = (u) => {
  const r = u[1] < 0.36 ? 0 : u[1] > 0.64 ? 2 : 1, c = u[0] < 0.36 ? 0 : u[0] > 0.64 ? 2 : 1;
  const en = [['top-left', 'top', 'top-right'], ['left', 'centre', 'right'], ['bottom-left', 'bottom', 'bottom-right']][r][c];
  const bn = [['ওপর-বাঁ', 'ওপর', 'ওপর-ডান'], ['বাঁ', 'মাঝ', 'ডান'], ['নিচ-বাঁ', 'নিচ', 'নিচ-ডান']][r][c];
  return { en, bn };
};

function foldQuestion({ paper, paperBn, paperEn, L, flap, lvlNote, dEn, dBn }) {
  const before = sheet(paper);
  const right = fold(before, L, flap);
  const wr = pickVisible(right, foldWrongs(before, L, flap));
  if (!wr) return null;
  const fl = flapOf(before, L, flap), fa = fl.reduce((s, p) => s + area(p), 0) / area(paper);
  const prob = drawLayers(before) + foldMarks(paper, L, flap, fl);
  return figq({
    en: `A ${paperEn} sheet of paper is folded along the dotted line in the direction of the arrow (${dEn}). Which answer figure shows the folded paper?`,
    bn: `একটি ${paperBn} কাগজ ড্যাশ রেখা বরাবর তীর চিহ্নের দিকে ভাঁজ করা হলো (${dBn})। ভাঁজ করার পর কাগজটি কেমন দেখাবে?`,
    problem: [prob], right: drawLayers(right), wrong: wr.map((w) => drawLayers(w)), size: 84,
    steps: [
      `তীর দেখাচ্ছে কোন অংশ উল্টে আসবে — সেটা কাগজের প্রায় ${pct(fa)}% (ছোট অংশ)।`,
      'যে অংশ নড়ে না তার outline হুবহু থাকবে — option-এ সেটাই আগে মেলাও।',
      'ভাঁজ করা অংশ ভাঁজ রেখার ওপর আয়নার মতো উল্টে পড়ে (reflection): রেখা থেকে যে বিন্দু যত দূরে ছিল, অন্য পাশে ঠিক ততটা দূরে যায়।',
      'কেন কাজ করে: ভাঁজ রেখা কব্জার মতো — কাগজ ঘুরে রেখার ওপারে সমান দূরত্বে নামে, তাই উল্টানো অংশটা ভাঁজ রেখার গায়েই লেগে থাকে।',
      `দুই স্তর (গাঢ়) অংশ = উল্টানো অংশ${lvlNote ? '; ' + lvlNote : ''}।`,
      'উত্তর {ans}',
    ],
    trick: 'ভুল option চেনো: উল্টো দিক ভাঁজ হয়েছে, অংশটা কেটে বাদ গেছে, না-উল্টে শুধু সরানো হয়েছে, অথবা ভাঁজ রেখা থেকে আলাদা হয়ে গেছে।',
  });
}
const retry = (f) => { for (let g = 0; g < 60; g++) { const q = f(); if (q) return q; } throw new Error('generation failed'); };

// ---------- transparent sheet with a design ----------
// element = list of polylines (unit coords) + dots
const ELN = [['L-আকৃতি', 'an L-shape'], ['ত্রিভুজ', 'a triangle'], ['তীর', 'an arrow'], ['হুক ও বিন্দু', 'a hook with a dot'], ['শেভরন ও বিন্দু', 'a chevron with a dot'], ['কোণাচে দাগ', 'an angled stroke'], ['ধাপ', 'a step']];
const ELS = [
  { lines: [[[-1, 1], [-1, -1], [1, -1]]] }, // L-corner
  { lines: [[[-1, 1], [1, 1], [-1, -1], [-1, 1]]] }, // right triangle
  { lines: [[[-1, 0], [1, 0]], [[0.3, -0.7], [1, 0], [0.3, 0.7]]] }, // arrow
  { lines: [[[-1, -1], [1, -1], [1, 0.2]]], dots: [[-0.6, 0.6]] }, // hook + dot
  { lines: [[[-1, 1], [0, -1], [1, 1]]], dots: [[0.9, -0.9]] },
  { lines: [[[-1, -1], [1, 1]], [[-1, -1], [-1, 0.2]]] },
  { lines: [[[-1, 0.8], [-1, -0.8], [0.4, -0.8], [1, 0]]] },
];
const elAt = (el, c, s, rotDeg) => {
  const a = (rotDeg * Math.PI) / 180, R = (p) => [c[0] + s * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), c[1] + s * (p[0] * Math.sin(a) + p[1] * Math.cos(a))];
  return { lines: el.lines.map((l) => l.map(R)), dots: (el.dots || []).map(R), nm: ELN[ELS.indexOf(el)] };
};
const mapEl = (e, f) => ({ lines: e.lines.map((l) => l.map(f)), dots: e.dots.map(f) });
const elPts = (e) => [...e.lines.flat(), ...e.dots];
const drawEls = (els) => els.map((e) => e.lines.map((l) => `<polyline points="${ptsStr(l)}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`).join('') + e.dots.map((d) => { const m = M(d); return `<circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="3" fill="currentColor"/>`; }).join('')).join('');
function samples(els) {
  const out = [];
  for (const e of els) {
    for (const l of e.lines) for (let i = 0; i + 1 < l.length; i++) { const n = Math.ceil(len(sub(l[i + 1], l[i])) / 0.02); for (let k = 0; k <= n; k++) out.push(add(l[i], mul(sub(l[i + 1], l[i]), k / n))); }
    for (const d of e.dots) out.push(d, add(d, [0.03, 0]), add(d, [-0.03, 0]));
  }
  return out;
}
const sampDiff = (A, B) => A.some((p) => B.every((q) => len(sub(p, q)) > 0.05)) || B.some((p) => A.every((q) => len(sub(p, q)) > 0.05));
// midline folds of the unit square
const MIDS = [
  { k: 'V', L: lineAB([0.5, 0], [0.5, 1]), sides: { 1: ['ডান', 'right'], '-1': ['বাঁ', 'left'] } },
  { k: 'H', L: lineAB([0, 0.5], [1, 0.5]), sides: { 1: ['ওপরের', 'upper'], '-1': ['নিচের', 'lower'] } },
  { k: 'D1', L: lineAB([0, 0], [1, 1]), sides: {} },
  { k: 'D2', L: lineAB([1, 0], [0, 1]), sides: {} },
];
const sideName = (L, flap) => { // Bengali + English name of the flap half (for the square)
  const c = centroid(clip(SQ, L, flap));
  const v = c[1] < 0.45 ? ['ওপর', 'top'] : c[1] > 0.55 ? ['নিচ', 'bottom'] : ['', ''];
  const h = c[0] < 0.45 ? ['বাঁ', 'left'] : c[0] > 0.55 ? ['ডান', 'right'] : ['', ''];
  const bn = [v[0], h[0]].filter(Boolean).join('-'), en = [v[1], h[1]].filter(Boolean).join('-');
  return [bn + ' অংশ', en + ' part'];
};
function transpQ(diag) {
  const F = diag ? pick(MIDS.slice(2)) : pick(MIDS.slice(0, 2)), L = F.L, flap = pick([1, -1]);
  const half = (s) => clip(SQ, L, s);
  const place = (s) => {
    for (let g = 0; g < 80; g++) {
      const e = elAt(pick(ELS), [0.12 + Math.random() * 0.76, 0.12 + Math.random() * 0.76], 0.1 + Math.random() * 0.04, 45 * ri(0, 7));
      const pts = elPts(e);
      if (pts.every((p) => p[0] > 0.05 && p[0] < 0.95 && p[1] > 0.05 && p[1] < 0.95 && s * side(L, p) > 0.05 * len(L.d))) return e;
    }
    return null;
  };
  const nmE = (es) => es.map((e) => e.nm[1]).join(' and '), nmB = (es) => es.map((e) => e.nm[0]).join(' ও ');
  const fEls = [place(flap), ...(Math.random() < 0.4 ? [place(flap)] : [])], sEls = [place(-flap)];
  if ([...fEls, ...sEls].some((e) => !e)) return null;
  const R = (e) => mapEl(e, (x) => refl(L, x));
  const ctr = [0.5, 0.5], pointRef = (e) => mapEl(e, (x) => sub(mul(ctr, 2), x));
  const trans = (e) => { const c = centroid(elPts(e)), v = sub(refl(L, c), c); return mapEl(e, (x) => add(x, v)); };
  const perpL = { p: [0.5, 0.5], d: [-L.d[1], L.d[0]] };
  const right = [...sEls, ...fEls.map(R)];
  const cands = shuffle([
    [...sEls, ...fEls.map(trans)],
    [...sEls, ...fEls.map(pointRef)],
    [...sEls],
    [...fEls.map(R)],
    [...sEls.map((e) => mapEl(e, (x) => refl(perpL, x))), ...fEls.map(R)],
    [...sEls, ...fEls.map((e) => mapEl(R(e), (x) => refl(perpL, x)))],
  ]);
  const rs = samples(right), chosen = [], cs = [rs];
  for (const c of cands) {
    const s = samples(c);
    // a wrong option must stay on the visible half and differ visibly from all others
    if (!c.length) continue;
    if (s.some((p) => -flap * side(L, p) < -1e-6 || p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1)) continue;
    if (cs.every((t) => sampDiff(s, t))) { chosen.push(c); cs.push(s); }
    if (chosen.length === 3) break;
  }
  if (chosen.length < 3) return null;
  const H = half(-flap), [sb, se] = sideName(L, flap);
  const draw = (els) => outline(H) + drawEls(els);
  const fl = [half(flap)];
  return figq({
    en: `A transparent square sheet carrying ${nmE(fEls)} on the ${se} and ${nmE(sEls)} on the other part is folded along the dotted line (the ${se} is folded over). How will it appear?`,
    bn: `একটি স্বচ্ছ (transparent) বর্গাকার শিটের ${sb}-এ ${nmB(fEls)} এবং অন্য অংশে ${nmB(sEls)} আঁকা। শিটটি ড্যাশ রেখা বরাবর ভাঁজ করা হলো (${sb} তীরের দিকে উল্টে আসে)। ভাঁজের পর শিটটি কেমন দেখাবে?`,
    problem: [outline(SQ) + drawEls([...sEls, ...fEls]) + foldMarks(SQ, L, flap, fl)], right: draw(right), wrong: chosen.map(draw), size: 84,
    steps: [
      `ভাঁজ রেখা ${diag ? 'কর্ণ (diagonal)' : F.k === 'V' ? 'খাড়া মাঝরেখা' : 'আড়াআড়ি মাঝরেখা'}; ${sb} উল্টে বাকি অর্ধেকের ওপর পড়ে।`,
      'যে অর্ধেক নড়ে না, তার নকশা একই জায়গায় একই রকম থাকে।',
      `উল্টানো অর্ধেকের নকশা ভাঁজ রেখার সাপেক্ষে mirror image হয়ে যায় — ${diag ? 'কর্ণ ভাঁজে x ও y অদলবদল হয় (খাড়া দাগ আড়াআড়ি হয়ে যায়)' : F.k === 'V' ? 'বাঁ-ডান উল্টে যায়, ওপর-নিচ একই থাকে' : 'ওপর-নিচ উল্টে যায়, বাঁ-ডান একই থাকে'}।`,
      'কেন কাজ করে: শিট স্বচ্ছ, তাই উল্টানো অংশের দাগও দেখা যায় — আর উল্টানো মানেই ভাঁজ রেখাকে আয়না ধরে প্রতিফলন।',
      'দুই অর্ধেকের নকশা একসাথে (superimpose) দেখা যাবে।',
      'উত্তর {ans}',
    ],
    trick: 'উল্টানো নকশা শুধু জায়গা বদলালে (না উল্টে) ভুল; নকশার কোনো অংশ হারালে ভুল; স্থির অর্ধেকের নকশা বদলে গেলে ভুল।',
  });
}

// ---------- punching / cutting ----------
// symmetry lines of a polygon (through centroid and a vertex or an edge midpoint)
function symLines(P) {
  const c = centroid(P), out = [];
  const cands = [...P, ...P.map((p, i) => mul(add(p, P[(i + 1) % P.length]), 0.5))];
  for (const q of cands) {
    if (len(sub(q, c)) < 1e-6) continue;
    const L = lineAB(c, q);
    const ok = P.every((p) => P.some((r) => len(sub(refl(L, p), r)) < 1e-6));
    const dir = L.d[0] / len(L.d), diry = L.d[1] / len(L.d);
    if (ok && !out.some((M2) => Math.abs(Math.abs(dot(M2.d, L.d)) / (len(M2.d) * len(L.d)) - 1) < 1e-6)) out.push({ p: c, d: [dir, diry] });
  }
  return out;
}
const foldWords = (P, L, flap) => {
  const c = centroid(clip(P, L, flap)), o = centroid(P), d = sub(c, o);
  const v = d[1] < -0.02 ? ['ওপর', 'top'] : d[1] > 0.02 ? ['নিচ', 'bottom'] : ['', ''];
  const h = d[0] < -0.02 ? ['বাঁ', 'left'] : d[0] > 0.02 ? ['ডান', 'right'] : ['', ''];
  const t = Math.abs(L.d[0]) < 1e-6 ? ['খাড়া', 'vertical'] : Math.abs(L.d[1]) < 1e-6 ? ['আড়াআড়ি', 'horizontal'] : ['কোণাকুণি', 'diagonal'];
  return { bn: `${t[0]} রেখায় ${[v[0], h[0]].filter(Boolean).join('-')} অংশ উল্টে`, en: `${t[1]} fold, ${[v[1], h[1]].filter(Boolean).join('-')} part over`, kind: t[0] };
};
function foldSeq(k, allowDiag = true) {
  let P = SQ;
  const seq = [];
  for (let i = 0; i < k; i++) {
    let ls = symLines(P);
    if (!allowDiag) ls = ls.filter((L) => Math.abs(L.d[0]) < 1e-6 || Math.abs(L.d[1]) < 1e-6);
    if (!ls.length) return null;
    const L = pick(ls), flap = pick([1, -1]);
    seq.push({ P, L, flap, w: foldWords(P, L, flap) });
    P = clip(P, L, -flap);
  }
  return { seq, final: P };
}
const HOLE = {
  circle: (c, r) => Array.from({ length: 14 }, (_, i) => add(c, [r * Math.cos((i * Math.PI) / 7), r * Math.sin((i * Math.PI) / 7)])),
  square: (c, r) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((p) => add(c, mul(p, r * 0.85))),
  tri: (c, r, a) => [0, 1, 2].map((i) => add(c, [r * 1.15 * Math.cos(a + (i * 2 * Math.PI) / 3), r * 1.15 * Math.sin(a + (i * 2 * Math.PI) / 3)])),
  flag: (c, r, a) => [[-1, -1], [1, -0.4], [-0.3, 0.1], [-0.3, 1], [-1, 1]].map((p) => add(c, [r * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), r * (p[0] * Math.sin(a) + p[1] * Math.cos(a))])),
  rtri: (c, r, a) => [[-1, -1], [1, 1], [-1, 1]].map((p) => add(c, [r * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), r * (p[0] * Math.sin(a) + p[1] * Math.cos(a))])),
};
const HE = { circle: 'circular hole', square: 'square hole', tri: 'triangular hole', flag: 'flag-shaped cut', rtri: 'right-triangle cut', semi: 'semicircular cut', notch: 'triangular notch' };
const holeTxt = (hs) => ({ en: hs.map((h) => `a ${HE[h.kind]} near the ${posName(centroid(h.poly)).en}`).join(' and '), bn: hs.map((h) => `${posName(centroid(h.poly)).bn} দিকে ${HN[h.kind]}`).join(' ও ') });
const seqTxtEn = (seq) => seq.map((s) => s.w.en).join('; then ');
const HN = { circle: 'গোল ছিদ্র', square: 'চৌকো ছিদ্র', tri: 'ত্রিভুজাকার ছিদ্র', flag: 'পতাকা-আকৃতির কাটা', rtri: 'সমকোণী ত্রিভুজ কাটা', semi: 'অর্ধবৃত্ত কাটা', notch: 'ত্রিভুজ খাঁজ' };
function placeHoles(P, n, kinds, r) {
  const hs = [];
  for (let g = 0; g < 400 && hs.length < n; g++) {
    const bx = [Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0]))], by = [Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[1]))];
    const c = [bx[0] + Math.random() * (bx[1] - bx[0]), by[0] + Math.random() * (by[1] - by[0])];
    if (!inPoly(P, c) || edgeDist(P, c) < r * 1.35 + 0.025) continue;
    if (hs.some((h) => len(sub(centroid(h.poly), c)) < 2.6 * r + 0.03)) continue;
    const kind = pick(kinds);
    hs.push({ kind, poly: HOLE[kind](c, r, (Math.PI / 4) * ri(0, 7) + (kind === 'tri' ? Math.PI / 12 : 0)) });
  }
  return hs.length === n ? hs : null;
}
// unfold: reflect holes across fold lines, last fold first. mode: 'ok' | 'skip' (index) | 'trans' (index) | 'perp' (index)
function unfold(holes, seq, mode = {}) {
  let cur = holes.map((h) => h.poly);
  for (let i = seq.length - 1; i >= 0; i--) {
    if (mode.skip === i) continue;
    let L = seq[i].L;
    if (mode.perp === i) L = { p: L.p, d: [-L.d[1], L.d[0]] };
    const img = mode.trans === i
      ? cur.map((h) => { const c = centroid(h), v = sub(refl(L, c), c); return h.map((x) => add(x, v)); })
      : cur.map((h) => h.map((x) => refl(L, x)));
    cur = [...cur, ...img];
  }
  return cur;
}
// visible difference between two hole sets
function holesDiffer(A, B) {
  if (A.length !== B.length) return true;
  const one_ = (X, Y) => X.some((h) => {
    const c = centroid(h);
    const near = Y.filter((g) => len(sub(centroid(g), c)) < 0.06);
    if (!near.length) return true;
    return near.every((g) => h.some((p) => g.every((q) => len(sub(p, q)) > 0.03)));
  });
  return one_(A, B) || one_(B, A);
}
const inSq = (H) => H.every((p) => p[0] > 0.01 && p[0] < 0.99 && p[1] > 0.01 && p[1] < 0.99);
function pickHoleSets(right, cands) {
  const chosen = [], all = [right];
  for (const c of cands) {
    if (!c || !c.length || !c.every(inSq)) continue;
    if (all.every((t) => holesDiffer(c, t))) { chosen.push(c); all.push(c); }
    if (chosen.length === 3) break;
  }
  return chosen.length === 3 ? chosen : null;
}
const seqCells = (seq, final, holes) => [
  ...seq.map((s) => outline(s.P) + foldMarks(s.P, s.L, s.flap, [clip(s.P, s.L, s.flap)])),
  outline(final) + (holes || []).map((h) => holeSvg(h.poly)).join(''),
];
const sheetWith = (hs) => outline(SQ) + hs.map(holeSvg).join('');

function punchQ({ k, n, kinds, diag, lvl }) {
  const F = foldSeq(k, diag);
  if (!F) return null;
  const r = (k === 1 ? 0.06 : k === 2 ? 0.05 : 0.045) * (kinds.includes('flag') ? 1.45 : 1);
  const holes = placeHoles(F.final, n, kinds, r);
  if (!holes) return null;
  const right = unfold(holes, F.seq);
  if (!right.every(inSq)) return null;
  const extra = (() => { const h = placeHoles(SQ, 1, ['circle'], r); return h ? [...right, h[0].poly] : null; })();
  const cands = shuffle([
    ...F.seq.map((_, i) => unfold(holes, F.seq, { skip: i })),
    ...F.seq.map((_, i) => unfold(holes, F.seq, { perp: i })),
    ...F.seq.map((_, i) => unfold(holes, F.seq, { trans: i })),
    right.slice(1), extra,
  ]);
  const wr = pickHoleSets(right, cands);
  if (!wr) return null;
  const tot = right.length;
  const seqTxt = F.seq.map((s, i) => `${i + 1}) ${s.w.bn}`).join(', ');
  return figq({
    en: `A square sheet is folded as shown (${seqTxtEn(F.seq)}) and then ${holeTxt(holes).en} is made as in the last figure. How will it look when unfolded?`,
    bn: `একটি বর্গাকার কাগজ ছবির মতো ${k > 1 ? 'পরপর ' : ''}ভাঁজ করে (${seqTxt}) শেষ ছবির মতো ${holeTxt(holes).bn} করা হলো। কাগজটি খুললে কেমন দেখাবে?`,
    problem: seqCells(F.seq, F.final, holes), right: sheetWith(right), wrong: wr.map(sheetWith), size: k >= 3 ? 76 : 84,
    steps: [
      `ভাঁজের ক্রম: ${seqTxt}।`,
      `প্রতিটি ভাঁজে কাগজের স্তর দ্বিগুণ হয়: ${k} ভাঁজ → 2^${k} = ${2 ** k} স্তর; ${n}টি ছিদ্র × ${2 ** k} = মোট ${tot}টি ছিদ্র।`,
      'খোলার নিয়ম: শেষ ভাঁজ আগে খোলো — প্রতিটি ছিদ্রের প্রতিবিম্ব (mirror) ভাঁজ রেখার ওপারে সমান দূরত্বে বসাও।',
      'কেন কাজ করে: ছিদ্র সব স্তর ফুঁড়ে যায়; খুললে নিচের স্তরটা ভাঁজ রেখার ওপারে ফিরে যায়, তাই তার ছিদ্র আয়না-প্রতিবিম্বের জায়গায় থাকে।',
      `উত্তর যাচাই করো: খোলা কাগজের নকশা প্রতিটি ভাঁজ রেখার সাপেক্ষে প্রতিসম, আর ছিদ্র ${tot}টি → উত্তর {ans}`,
    ],
    trick: `আগে ছিদ্র গোনো (${n} × 2^${k} = ${tot}) — কম/বেশি থাকা option বাদ; তারপর ভাঁজ রেখার সাপেক্ষে প্রতিসাম্য দেখো (শুধু সরানো বা ভুল অক্ষে উল্টানো option বাদ)।`,
  });
}

function cutEdgeQ() {
  const k = pick([1, 2, 2]);
  const F = foldSeq(k, true);
  if (!F) return null;
  const P = F.final, r = k === 1 ? 0.08 : 0.065;
  const onFold = (A, B) => F.seq.some((s) => Math.abs(side(s.L, A)) < 1e-6 && Math.abs(side(s.L, B)) < 1e-6);
  const edges = P.map((a, i) => [a, P[(i + 1) % P.length]]).filter(([a, b]) => onFold(a, b) && len(sub(b, a)) > 3 * r);
  if (!edges.length) return null;
  const [A, B] = pick(edges), kind = pick(['semi', 'notch']);
  const t = 0.3 + Math.random() * 0.4, c = add(A, mul(sub(B, A), t)), u = mul(sub(B, A), 1 / len(sub(B, A)));
  let nrm = [-u[1], u[0]];
  if (!inPoly(P, add(c, mul(nrm, 0.01)))) nrm = mul(nrm, -1);
  const poly = kind === 'semi'
    ? Array.from({ length: 9 }, (_, i) => add(c, add(mul(u, r * Math.cos((i * Math.PI) / 8)), mul(nrm, r * Math.sin((i * Math.PI) / 8)))))
    : [add(c, mul(u, r)), add(c, mul(nrm, r * 1.2)), sub(c, mul(u, r))];
  // the cut must stay clear of the other edges
  const others = P.map((a, i) => [a, P[(i + 1) % P.length]]).filter(([a, b]) => !(a === A && b === B));
  if (poly.some((p) => others.some(([a, b]) => distSeg(p, a, b) < 0.02 && distSeg(p, A, B) > 1e-6))) return null;
  const holes = [{ kind, poly }];
  if (Math.random() < 0.5) { const h2 = placeHoles(P, 2, ['circle'], 0.045); if (h2 && h2.every((h) => len(sub(centroid(h.poly), c)) > 0.17)) holes.push(h2[0]); }
  const right = unfold(holes, F.seq);
  if (!right.every(inSq)) return null;
  const cands = shuffle([
    ...F.seq.map((_, i) => unfold(holes, F.seq, { trans: i })),
    ...F.seq.map((_, i) => unfold(holes, F.seq, { skip: i })),
    ...F.seq.map((_, i) => unfold(holes, F.seq, { perp: i })),
    unfold([{ kind, poly: poly.map((x) => add(x, mul(nrm, 0.09))) }, ...holes.slice(1)], F.seq),
  ]);
  const wr = pickHoleSets(right, cands);
  if (!wr) return null;
  const whole = kind === 'semi' ? 'পূর্ণ বৃত্ত' : 'রম্বস (diamond)';
  return figq({
    en: `A square sheet is folded as shown (${seqTxtEn(F.seq)}) and ${holeTxt(holes).en} is made, the first one on the folded edge. How will the sheet look when unfolded?`,
    bn: `একটি বর্গাকার কাগজ ছবির মতো ভাঁজ করে ভাঁজের ধারে (folded edge) কাটা হলো (${holeTxt(holes).bn})। খুললে কাগজটি কেমন দেখাবে?`,
    problem: seqCells(F.seq, F.final, holes), right: sheetWith(right), wrong: wr.map(sheetWith), size: 84,
    steps: [
      `ভাঁজের ক্রম: ${F.seq.map((s, i) => `${i + 1}) ${s.w.bn}`).join(', ')}।`,
      `${HN[kind]}টি ভাঁজ রেখার ঠিক ওপরে — খুললে তার প্রতিবিম্ব রেখার ওপারে গায়ে গায়ে বসে, দুটো মিলে একটা ${whole} হয়।`,
      'কেন কাজ করে: ভাঁজের ধারে কাটলে দুই স্তর একসাথে কাটে, আর স্তর দুটো ভাঁজ রেখায় জোড়া — তাই খুললে অর্ধেক দুটো জুড়ে যায়।',
      'বাকি ভাঁজ খুলতে প্রতিটি কাটা অংশ আবার ভাঁজ রেখার সাপেক্ষে mirror করো।',
      'উত্তর {ans}',
    ],
    trick: 'ভাঁজের ধারে অর্ধেক আকৃতি = খুললে পূর্ণ আকৃতি (অর্ধবৃত্ত → বৃত্ত, ত্রিভুজ খাঁজ → রম্বস); option-এ আলাদা আলাদা অর্ধেক দেখলে সেটা ভুল।',
  });
}

function reverseQ() {
  const k = pick([1, 2, 2]);
  const F = foldSeq(k, true);
  if (!F) return null;
  const r = k === 1 ? 0.06 : 0.05;
  const holes = placeHoles(F.final, pick([1, 2]), ['circle', 'square', 'tri'], r);
  if (!holes) return null;
  const target = unfold(holes, F.seq);
  if (!target.every(inSq)) return null;
  const fin = F.final, ls = symLines(fin);
  const moved = (f) => holes.map((h) => ({ kind: h.kind, poly: h.poly.map(f) }));
  const cands = [];
  for (const L of ls) cands.push(moved((x) => refl(L, x)));
  for (let g = 0; g < 6; g++) { const h = placeHoles(fin, holes.length, holes.map((x) => x.kind), r); if (h) cands.push(h); }
  { const h = placeHoles(fin, holes.length + 1, ['circle'], r); if (h) cands.push(h); }
  const good = [], seen = [target];
  for (const c of shuffle(cands)) {
    if (!c.every((h) => inPoly(fin, centroid(h.poly)) && edgeDist(fin, centroid(h.poly)) > r)) continue;
    const u = unfold(c, F.seq);
    if (!u.every(inSq)) continue;
    if (seen.every((t) => holesDiffer(u, t))) { good.push(c); seen.push(u); }
    if (good.length === 3) break;
  }
  if (good.length < 3) return null;
  const draw = (hs) => outline(fin) + hs.map((h) => holeSvg(h.poly)).join('');
  return figq({
    en: `The figures show how a square sheet was folded (${seqTxtEn(F.seq)}); the last figure shows the sheet after unfolding, with ${target.length} holes (one of them near the ${posName(centroid(holes[0].poly)).en}). Where were the holes punched in the folded sheet?`,
    bn: 'ছবিতে একটি বর্গাকার কাগজ কীভাবে ভাঁজ করা হয়েছে দেখানো আছে; শেষ ছবিটি ছিদ্র করার পর খোলা কাগজ। ভাঁজ করা অবস্থায় ছিদ্রগুলো কোথায় করা হয়েছিল?',
    problem: [...F.seq.map((s) => outline(s.P) + foldMarks(s.P, s.L, s.flap, [clip(s.P, s.L, s.flap)])), sheetWith(target)], right: draw(holes), wrong: good.map(draw), size: 80,
    steps: [
      `ভাঁজ করা কাগজটা আসল বর্গের কোন অংশ জুড়ে থাকে দেখো (শেষ ভাঁজের পর ${k === 1 ? 'অর্ধেক' : 'এক-চতুর্থাংশ'})।`,
      'খোলা কাগজের যেসব ছিদ্র ঠিক ওই অংশের ভেতরে পড়ে, সেগুলোই ভাঁজ অবস্থায় ছিদ্রের জায়গা।',
      'কেন কাজ করে: ভাঁজ করা অংশ কখনো নড়ে না — উপরের স্তরের ছিদ্র যেখানে করা হয়েছে, খোলার পরও ঠিক সেখানেই থাকে; বাকিগুলো তার প্রতিবিম্ব।',
      `যাচাই: প্রতিটি option খুলে দেখো (mirror করে) — শুধু সঠিকটায় খোলা নকশার ${target.length}টি ছিদ্রই মেলে।`,
      'উত্তর {ans}',
    ],
    trick: 'খোলা কাগজের ছবিতে ভাঁজ-করা অংশের জায়গাটা মনে মনে ঘিরে নাও — তার ভেতরের ছিদ্রগুলোই উত্তর।',
  });
}

function countQ() {
  const k = pick([1, 2, 2, 3]), n = pick([1, 1, 2, 2, 3]);
  const F = foldSeq(k, true);
  if (!F) return null;
  const holes = placeHoles(F.final, n, ['circle'], k === 3 ? 0.04 : 0.05);
  if (!holes) return null;
  const tot = n * 2 ** k;
  const q = mk({
    en: `A square sheet is folded ${k} time${k > 1 ? 's' : ''} as shown (${seqTxtEn(F.seq)}) and ${n} hole${n > 1 ? 's are' : ' is'} punched. How many holes will the unfolded sheet have?`,
    bn: `একটি বর্গাকার কাগজ ছবির মতো ${k} বার ভাঁজ করে ${n}টি ছিদ্র করা হলো। খুললে কাগজে মোট কতগুলো ছিদ্র থাকবে?`,
    ans: tot, wrong: [n * 2 * k, n * 2 ** (k - 1), n * 2 ** (k + 1), tot + n, n + k],
    steps: [
      `প্রতিটি ভাঁজে স্তর দ্বিগুণ: 1 → 2${k > 1 ? ' → 4' : ''}${k > 2 ? ' → 8' : ''}; ${k} ভাঁজে 2^${k} = ${2 ** k} স্তর।`,
      'কেন কাজ করে: একটা ছিদ্র সব স্তর ফুঁড়ে যায়, আর প্রতিটি স্তর খুললে আলাদা জায়গায় পড়ে।',
      `মোট ছিদ্র = ছিদ্র × স্তর = ${n} × ${2 ** k} = ${tot}।`,
      `উত্তর: ${tot}`,
    ],
    trick: 'Holes = punched × 2^(folds) — যদি ছিদ্র ভাঁজের ধারে না থাকে (ধারে থাকলে দুটো মিলে একটা হয়)।',
  });
  q.fig = cells([seqCells(F.seq, F.final, holes)], 'ভাঁজ ও ছিদ্রের ধাপ', { size: 80 });
  return q;
}

// ---------- types ----------
const T = {
  strip() {
    const rect = Math.random() < 0.4, vert = Math.random() < 0.5, t = pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45]), fromLow = Math.random() < 0.5;
    const paper = rect ? SHAPES[0].p : SQ, y0 = rect ? 0.15 : 0, h = rect ? 0.7 : 1;
    const pos = fromLow ? t : 1 - t;
    const L = vert ? lineAB([pos, 0], [pos, 1]) : lineAB([0, y0 + pos * h], [1, y0 + pos * h]);
    const flap = Math.sign(side(L, vert ? [fromLow ? 0 : 1, 0.5] : [0.5, fromLow ? y0 : y0 + h]));
    const edge = vert ? (fromLow ? ['বাঁ', 'left'] : ['ডান', 'right']) : fromLow ? ['ওপরের', 'top'] : ['নিচের', 'bottom'];
    return foldQuestion({ paper, paperBn: rect ? 'আয়তাকার' : 'বর্গাকার', paperEn: rect ? 'rectangular' : 'square', L, flap,
      dEn: `${vert ? 'vertical' : 'horizontal'} fold line ${pct(t)}% from the ${edge[1]} edge`, dBn: `${edge[0]} কিনারা থেকে ${pct(t)}% দূরে ${vert ? 'খাড়া' : 'আড়াআড়ি'} ভাঁজ রেখা`,
      lvlNote: `ফালিটা ${pct(t)}% চওড়া, তাই কাগজের বাকি অংশ ${100 - pct(t)}% চওড়া থাকে` });
  },
  corner() {
    let a = pick([0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6]), b;
    do { b = pick([0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7]); } while (Math.abs(a - b) < 0.15);
    const ci = ri(0, 3), C = SQ[ci], P1 = SQ[(ci + 1) % 4], P3 = SQ[(ci + 3) % 4];
    const A = add(C, mul(sub(P1, C), a)), B = add(C, mul(sub(P3, C), b));
    const L = lineAB(A, B), flap = Math.sign(side(L, C)), pn = posName(C);
    return foldQuestion({ paper: SQ, paperBn: 'বর্গাকার', paperEn: 'square', L, flap, dEn: `${pn.en} corner, fold line ${pct(a)}% and ${pct(b)}% along the two edges`, dBn: `${pn.bn} কোণা, ভাঁজ রেখা দুই বাহুর ${pct(a)}% ও ${pct(b)}% দূরে`, lvlNote: 'কোণাটা ভাঁজ রেখার ওপারে সমান দূরত্বে পড়ে, ত্রিভুজের দুই বাহু অসমান বলে উল্টানো ত্রিভুজটাও হেলে থাকে' });
  },
  shape() {
    const S = pick(SHAPES), rl = randomLine(S.p);
    if (!rl) return null;
    const pn = posName(centroid(clip(S.p, rl.L, rl.flap)));
    return foldQuestion({ paper: S.p, paperBn: S.n, paperEn: S.en, L: rl.L, flap: rl.flap, dEn: `the ${pn.en} part, about ${pct(rl.fa)}% of the sheet, is folded`, dBn: `${pn.bn} দিকের প্রায় ${pct(rl.fa)}% অংশ ভাঁজ হয়`, lvlNote: 'outline-এর কোণাগুলো একে একে mirror করে মেলাও' });
  },
  fold2() {
    const F1 = pick(MIDS), f1 = pick([1, -1]);
    const before = sheet(SQ), mid = fold(before, F1.L, f1);
    const half = clip(SQ, F1.L, -f1), rl = randomLine(half, 0.15, 0.42);
    if (!rl) return null;
    const right = fold(mid, rl.L, rl.flap);
    const ax = { p: centroid(half), d: [-F1.L.d[1], F1.L.d[0]] };
    const symAx = symLines(half).find((L) => Math.abs(dot(L.d, F1.L.d)) < 1e-6 || true);
    const mirL = { p: refl(symAx, rl.L.p), d: refl({ p: [0, 0], d: symAx.d }, rl.L.d) };
    const cands = shuffle([
      fold(mid, rl.L, -rl.flap),
      keepOf(mid, rl.L, rl.flap),
      fold(before, rl.L, rl.flap),
      fold(mid, mirL, Math.sign(side(mirL, refl(symAx, centroid(clip(half, rl.L, rl.flap)))))),
      mid.map((l) => ({ poly: l.poly, tr: [] })),
      ...foldWrongs(mid, rl.L, rl.flap),
      fold(mid, ax, 1),
    ]);
    const wr = pickVisible(right, cands);
    if (!wr) return null;
    const fl1 = [clip(SQ, F1.L, f1)], fl2 = flapOf(mid, rl.L, rl.flap);
    return figq({
      en: `A square sheet is folded first as in figure X (${sideName(F1.L, f1)[1]} over) and then as in figure Y (about ${pct(rl.fa)}% of the folded sheet, the ${posName(centroid(clip(half, rl.L, rl.flap))).en} part). Which answer figure shows the paper after both folds?`,
      bn: `একটি বর্গাকার কাগজ প্রথমে X ছবির মতো (${sideName(F1.L, f1)[0]} উল্টে), তারপর Y ছবির মতো (${posName(centroid(clip(half, rl.L, rl.flap))).bn} দিকের প্রায় ${pct(rl.fa)}%) ভাঁজ করা হলো। দুটো ভাঁজের পর কাগজটি কেমন দেখাবে?`,
      problem: [drawLayers(before) + foldMarks(SQ, F1.L, f1, fl1), drawLayers(mid) + foldMarks(half, rl.L, rl.flap, fl2)], probCaps: ['X', 'Y'],
      right: drawLayers(right), wrong: wr.map((w) => drawLayers(w)), size: 84,
      steps: [
        'প্রথম ভাঁজ মাঝরেখায় — কাগজ অর্ধেক হয়ে দুই স্তর হয় (Y ছবিতে সেটাই দেখানো)।',
        'দ্বিতীয় ভাঁজে দুই স্তরের ছোট অংশটা একসাথে ভাঁজ রেখার ওপর উল্টে আসে।',
        'নিয়ম: উল্টানো অংশ ভাঁজ রেখার আয়না-প্রতিবিম্ব; যে অংশ নড়ে না তার outline হুবহু থাকে।',
        'কেন কাজ করে: প্রতিটি ভাঁজ একটা প্রতিফলন — দুটো ভাঁজ মানে পরপর দুটো প্রতিফলন, প্রথমটার ফল নিয়ে দ্বিতীয়টা।',
        'উত্তর {ans}',
      ],
      trick: 'Y ছবির outline থেকে শুরু করো (X আর দরকার নেই) — দ্বিতীয় ভাঁজের রেখা ধরে ছোট অংশটা উল্টাও; option-এ পুরো বর্গ বা ভুল দিকের ভাঁজ থাকলে বাদ।',
    });
  },
};

const types = [
  { id: 'strip', lvl: 1, bn: 'ফালি ভাঁজ — সোজা রেখায় ভাঁজ করা কাগজ', gen: () => retry(T.strip) },
  { id: 'corner', lvl: 1, bn: 'কোণা ভাঁজ — বর্গের একটা কোণা ভাঁজ', gen: () => retry(T.corner) },
  { id: 'shape', lvl: 2, bn: 'নানা আকৃতির কাগজ ভাঁজ', gen: () => retry(T.shape) },
  { id: 'fold2', lvl: 3, bn: 'দুবার ভাঁজ (X তারপর Y)', gen: () => retry(T.fold2) },
  { id: 'transp', lvl: 2, bn: 'স্বচ্ছ শিট ভাঁজ (মাঝরেখা)', gen: () => retry(() => transpQ(false)) },
  { id: 'transpdiag', lvl: 3, bn: 'স্বচ্ছ শিট ভাঁজ (কর্ণ বরাবর)', gen: () => retry(() => transpQ(true)) },
  { id: 'punch1', lvl: 1, bn: 'একবার ভাঁজ করে ছিদ্র — খুললে কেমন', gen: () => retry(() => punchQ({ k: 1, n: pick([1, 2]), kinds: ['circle', 'square', 'tri'], diag: true })) },
  { id: 'punchcount', lvl: 1, bn: 'খুললে মোট কয়টি ছিদ্র', gen: () => retry(countQ) },
  { id: 'punch2', lvl: 2, bn: 'দুবার ভাঁজ করে ছিদ্র', gen: () => retry(() => punchQ({ k: 2, n: pick([1, 2]), kinds: ['circle', 'square', 'tri'], diag: true })) },
  { id: 'cutedge', lvl: 2, bn: 'ভাঁজের ধারে কাটা (অর্ধেক → পূর্ণ আকৃতি)', gen: () => retry(cutEdgeQ) },
  { id: 'punch3', lvl: 3, bn: 'তিনবার ভাঁজ (কর্ণ সহ) করে ছিদ্র', gen: () => retry(() => punchQ({ k: 3, n: pick([1, 1, 2]), kinds: ['circle', 'square'], diag: true })) },
  { id: 'punchasym', lvl: 3, bn: 'অপ্রতিসম কাটা (দিক উল্টে যায়)', gen: () => retry(() => punchQ({ k: pick([1, 2]), n: 1, kinds: ['flag', 'rtri'], diag: true })) },
  { id: 'reverse', lvl: 3, bn: 'উল্টো প্রশ্ন — খোলা নকশা দেখে ছিদ্রের জায়গা', gen: () => retry(reverseQ) },
];
const TY = Object.fromEntries(types.map((t) => [t.id, t]));
const exOf = (id, seed) => seeded(seed, () => {
  const g = TY[id].gen();
  const optTxt = g.opts[0].startsWith('(') ? '' : ` (বিকল্প: ${g.opts.join(' / ')})`;
  return { q: g.bn + optTxt, steps: g.steps, fig: g.fig };
});

// ---------- lesson figures ----------
const lfigHalf = svgWrap(
  `<g transform="translate(20 8)">${outline([[0.5, 0], [1, 0], [1, 1], [0.5, 1]])}${dashLine([0.5, 0], [0.5, 1])}${holeSvg(HOLE.circle([0.75, 0.3], 0.07))}</g>` +
  `<g transform="translate(190 8)">${outline(SQ)}${dashLine([0.5, 0], [0.5, 1])}${holeSvg(HOLE.circle([0.25, 0.3], 0.07))}${holeSvg(HOLE.circle([0.75, 0.3], 0.07))}</g>` +
  `<path d="M135 58 L175 58" stroke="var(--c)" stroke-width="2.2"/><polygon points="178,58 170,54 170,62" fill="var(--c)"/>` +
  label(70, 125, 'ভাঁজ অবস্থা: 1টি ছিদ্র', { size: 12 }) + label(240, 125, 'খুললে: 2টি (আয়না)', { size: 12 }),
  'ভাঁজ রেখা আয়নার মতো কাজ করে', 320, 140);

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: কাগজ ভাঁজ মানে আয়না', lvl: 1, drill: ['strip', 'punch1', 'punchcount'],
    points: [
      'প্রশ্নের চেহারা: প্রথমে একটা কাগজের ছবি, তার ওপর ড্যাশ (- - -) রেখা = ভাঁজ রেখা, আর বাঁকা তীর = কোন অংশ কোন দিকে উল্টে আসবে।',
      'কী পরীক্ষা হয়: মনের মধ্যে ছবি ঘোরানোর ক্ষমতা (visualisation) — হাতে কাগজ না নিয়েই বলতে পারা ভাঁজের পর বা খোলার পর কী হবে।',
      'মূল ধারণা: ভাঁজ রেখা একটা আয়না। ভাঁজ করা অংশের প্রতিটি বিন্দু রেখা থেকে যত দূরে ছিল, ভাঁজের পর রেখার ওপারে ঠিক ততটা দূরে পড়ে।',
      'কেন কাজ করে: ভাঁজ রেখা কব্জা (hinge)-র মতো; কাগজ রেখার চারপাশে আধপাক (180°) ঘোরে, তাই প্রতিটি বিন্দু রেখার সাথে লম্বভাবে সরে সমান দূরত্বে নামে — এটাই প্রতিফলন (reflection)।',
      'যে অংশ ভাঁজ হয় না, সেটা একটুও নড়ে না — উত্তর মেলানোর সময় আগে এই স্থির অংশটা মেলাও।',
      'ছোট উদাহরণ: বর্গ কাগজ খাড়া মাঝরেখায় ভাঁজ করে ডান অর্ধেকে একটা ছিদ্র করলে, খুললে বাঁ অর্ধেকেও ঠিক আয়নার জায়গায় আরেকটা ছিদ্র থাকবে।',
    ],
    fig: lfigHalf,
    exs: [
      { q: 'বর্গাকার কাগজ খাড়া মাঝরেখায় ভাঁজ (বাঁ অর্ধেক ডানে) করে ডান অর্ধেকের ওপর-ডান দিকে একটা ছিদ্র করা হলো। খুললে কী দেখবে?', steps: ['ভাঁজের পর দুই স্তর — ছিদ্র দুই স্তরেই হয়।', 'খুললে নিচের স্তরটা (বাঁ অর্ধেক) ফিরে যায়, তার ছিদ্র ভাঁজ রেখার ওপারে সমান দূরত্বে।', 'তাই ওপর-ডানে একটি, ওপর-বাঁয়ে একটি — ওপর-নিচ অবস্থান একই থাকে।', 'উত্তর: একই উচ্চতায় দুই পাশে দুটি ছিদ্র।'], fig: lfigHalf },
      exOf('strip', 3),
    ],
  },
  {
    t: 'ভাঁজ করা কাগজ কেমন দেখাবে (Paper folding)', lvl: 1, drill: ['strip', 'corner', 'shape'],
    points: [
      'ধাপ 1: তীর দেখে বুঝে নাও কোন অংশ (flap) উল্টাবে; ধাপ 2: স্থির অংশের outline হুবহু রাখো; ধাপ 3: flap-কে ভাঁজ রেখার সাপেক্ষে mirror করে বসাও।',
      'ভাঁজ করা flap সবসময় ভাঁজ রেখার গায়ে লেগে থাকে — কোনো option-এ flap ভাঁজ রেখা থেকে আলাদা হয়ে থাকলে সেটা ভুল।',
      'ফালি ভাঁজ: বাঁ দিকের ¼ অংশ ডানে ভাঁজ করলে কাগজের প্রস্থ ¾ হয়, আর বাঁ ধারে ¼ চওড়া দুই-স্তরের ফালি থাকে।',
      'কোণা ভাঁজ: ভাঁজ রেখা দুই বাহুকে অসমান দূরত্বে কাটলে উল্টানো ত্রিভুজটা হেলে পড়ে — তার শীর্ষ (কোণা) ভাঁজ রেখার ওপারে কোণার আয়না-বিন্দুতে।',
      'কেন কাজ করে: প্রতিফলনে দূরত্ব ও কোণ বদলায় না, শুধু দিক উল্টে যায় — তাই flap-এর আকার একই থাকে কিন্তু mirror হয়ে যায়।',
      'ফাঁদ: flap-কে না উল্টে শুধু সরিয়ে দেওয়া (translation) — অসমান ত্রিভুজে এটা স্পষ্ট ভুল দেখায়।',
    ],
    exs: [exOf('corner', 5), exOf('shape', 7)],
  },
  {
    t: 'স্বচ্ছ শিট ভাঁজ (Transparent sheet folding)', lvl: 2, drill: ['transp', 'transpdiag'],
    points: [
      'স্বচ্ছ শিটে আঁকা নকশা ভাঁজের পর দুই অর্ধেক একসাথে দেখা যায় — স্থির অর্ধেক হুবহু, উল্টানো অর্ধেক mirror হয়ে।',
      'খাড়া রেখায় ভাঁজ: বাঁ-ডান উল্টায়, ওপর-নিচ একই। আড়াআড়ি রেখায়: ওপর-নিচ উল্টায়, বাঁ-ডান একই।',
      'কর্ণ (diagonal) বরাবর ভাঁজ: x আর y অদলবদল হয় — খাড়া দাগ আড়াআড়ি হয়ে যায়, ডান দিকে মুখ করা তীর নিচের দিকে মুখ করে (\\ কর্ণে)।',
      'কেন কাজ করে: স্বচ্ছ বলে উল্টানো অংশের দাগ ঢেকে যায় না; আর উল্টানো = প্রতিফলন, তাই নকশার mirror image স্থির অংশের ওপর বসে।',
      'যাচাই: প্রতিটি দাগের ভাঁজ রেখা থেকে দূরত্ব মাপো — উল্টানোর পরও দূরত্ব একই থাকবে।',
    ],
    exs: [exOf('transp', 2), exOf('transpdiag', 4)],
  },
  {
    t: 'কাগজ কাটা ও ছিদ্র: খোলার নিয়ম (Unfold by reflection)', lvl: 1, drill: ['punch1', 'punchcount', 'punch2'],
    points: [
      'ছিদ্র করলে কাগজের সব স্তর একসাথে ফুটো হয়; খুললে প্রতিটি স্তর নিজের জায়গায় ফিরে যায়।',
      'নিয়ম: শেষ ভাঁজ আগে খোলো। প্রতিটি ছিদ্রের প্রতিবিম্ব ভাঁজ রেখার ওপারে বসাও; তারপর আগের ভাঁজ খোলো — এবার পুরোনো ও নতুন সব ছিদ্রের প্রতিবিম্ব।',
      'গোনার সূত্র: ছিদ্র মোট = ছিদ্র × 2^(ভাঁজ সংখ্যা) — কারণ প্রতিটি ভাঁজে স্তর দ্বিগুণ হয় (1 → 2 → 4 → 8)।',
      'কেন কাজ করে: খোলা মানে ভাঁজের উল্টো কাজ — ভাঁজ ছিল প্রতিফলন, তাই খোলাও একই রেখায় প্রতিফলন।',
      'খোলা কাগজের নকশা প্রতিটি ভাঁজ রেখার সাপেক্ষে প্রতিসম (symmetric) হবেই — এটা দিয়েই দ্রুত ভুল option বাদ দাও।',
    ],
    exs: [exOf('punch1', 9), exOf('punch2', 12)],
  },
  {
    t: 'ভাঁজের ধারে কাটা ও অপ্রতিসম কাটা', lvl: 2, drill: ['cutedge', 'punchasym'],
    points: [
      'ভাঁজের ধার (folded edge) বরাবর অর্ধেক আকৃতি কাটলে খুললে পূর্ণ আকৃতি হয়: অর্ধবৃত্ত → বৃত্ত, ত্রিভুজ খাঁজ → রম্বস, অর্ধেক বর্গ → আয়ত।',
      'কেন কাজ করে: ভাঁজের ধারে দুই স্তর জোড়া থাকে; কাটা অংশের দুই অর্ধেক ভাঁজ রেখায় মিলে যায়, মাঝখানে কোনো ফাঁক থাকে না।',
      'খোলা ধারে (open edge — যেখানে কাগজের আসল কিনারা) কাটলে খুললে দুটো আলাদা খাঁজ হয়, জোড়া লাগে না।',
      'অপ্রতিসম ছিদ্র (পতাকা, সমকোণী ত্রিভুজ): খুললে প্রতিবিম্বের দিক উল্টে যায় — ডানে মুখ করা পতাকা বাঁয়ে মুখ করবে।',
      'ফাঁদ: শুধু ছিদ্রের জায়গা মিলিয়ে উত্তর দেওয়া — অপ্রতিসম আকৃতিতে দিকও মিলাতে হবে।',
    ],
    exs: [exOf('cutedge', 6), exOf('punchasym', 8)],
  },
  {
    t: 'একাধিক ভাঁজ ও কর্ণ ভাঁজ', lvl: 3, drill: ['fold2', 'punch3', 'punch2'],
    points: [
      'প্রতিটি ভাঁজের পর নতুন outline আঁকো (মনে মনে) — পরের ভাঁজের রেখা সেই নতুন outline-এর ওপর।',
      'কর্ণ ভাঁজে বর্গ → সমকোণী ত্রিভুজ; ত্রিভুজকে আবার তার প্রতিসাম্য অক্ষে ভাঁজ করলে ছোট ত্রিভুজ।',
      'খোলার সময় ক্রম উল্টো: শেষ ভাঁজ (সবচেয়ে ছোট আকৃতি) থেকে শুরু করে প্রথম ভাঁজে ফিরে যাও।',
      'কেন কাজ করে: ভাঁজগুলো স্তরের মতো জমা হয়; সবচেয়ে শেষের স্তর সবার ওপরে, তাই আগে খোলে।',
      'তিন ভাঁজ → 8 স্তর: এক ছিদ্র → 8টি ছিদ্র; option-এ গুনে দেখলেই অর্ধেক কাজ শেষ।',
    ],
    exs: [exOf('fold2', 10), exOf('punch3', 14)],
  },
  {
    t: 'উল্টো প্রশ্ন: খোলা নকশা থেকে ভাঁজ অবস্থা', lvl: 3, drill: ['reverse'],
    points: [
      'খোলা কাগজের ছবি দেওয়া, জিজ্ঞেস — ভাঁজ অবস্থায় ছিদ্র কোথায় ছিল?',
      'পদ্ধতি: ভাঁজ করা কাগজটা আসল বর্গের কোন অংশে থাকে খুঁজে নাও (ভাঁজের পরও যে অংশ নড়েনি)।',
      'খোলা নকশার যেসব ছিদ্র ওই অংশের ভেতরে পড়ে, ঠিক সেগুলোই উত্তর।',
      'কেন কাজ করে: সবচেয়ে নিচের (স্থির) স্তর কখনো সরে না — তার ছিদ্র খোলার পরেও একই জায়গায় থাকে।',
      'যাচাই: বাছাই করা option থেকে খুলে (mirror করে) দেখো দেওয়া নকশা ফিরে আসে কিনা।',
    ],
    exs: [exOf('reverse', 5)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['punch3', 'cutedge', 'fold2', 'reverse'],
    points: [
      'গোনো আগে: ছিদ্র = n × 2^k — সংখ্যায় না মিললে option সরাসরি বাদ (১০ সেকেন্ডে ২টা option কাটে)।',
      'প্রতিসাম্য পরীক্ষা: খোলা কাগজ প্রতিটি ভাঁজ রেখায় প্রতিসম — যে option ভাঁজ রেখার দুই পাশে মেলে না সেটা বাদ।',
      'স্থির অংশ নীতি: ভাঁজ বা খোলায় যে অংশ নড়ে না সেখানে ছিদ্র/outline হুবহু থাকবে — সেটা দিয়ে বাকি option কাটো।',
      'ধারে কাটা = জোড়া আকৃতি; আসল কিনারায় কাটা = আলাদা খাঁজ।',
      'অপ্রতিসম আকৃতির দিক: প্রতিটি খোলায় দিক একবার উল্টায় — জোড় সংখ্যক উল্টানোয় আসল দিক ফিরে আসে।',
      'কেন কাজ করে: সব কৌশলই একটা সত্য থেকে আসে — ভাঁজ ও খোলা দুটোই প্রতিফলন, আর প্রতিফলন দূরত্ব রাখে, দিক উল্টায়।',
    ],
    exs: [exOf('punchcount', 3), exOf('punch2', 21)],
  },
];

const PT = (name, identify, method, ex, types_, shortcut, trap) => ({ name, identify, method, ex, types: types_, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'ভাঁজ রেখা = আয়না: ভাঁজ করা অংশের প্রতিটি বিন্দু রেখা থেকে সমান দূরত্বে অন্য পাশে যায় (reflection)।',
    'ভাঁজে যে অংশ নড়ে না, তার আকার ও নকশা হুবহু থাকে — সব প্রশ্নে এখান থেকে শুরু।',
    'প্রতিটি ভাঁজে স্তর দ্বিগুণ হয়: k ভাঁজে 2^k স্তর; একটি ছিদ্র খুললে 2^k ছিদ্র।',
    'খোলা = ভাঁজের উল্টো: শেষ ভাঁজ আগে খোলে, প্রতিটি খোলায় সব ছিদ্রের প্রতিবিম্ব যোগ হয়।',
    'খোলা কাগজ প্রতিটি ভাঁজ রেখার সাপেক্ষে প্রতিসম — এটাই সবচেয়ে বড় যাচাই।',
    'ভাঁজের ধারে অর্ধেক কাটলে খুললে পূর্ণ আকৃতি; আসল কিনারায় কাটলে আলাদা খাঁজ।',
    'স্বচ্ছ শিট: দুই অর্ধেকের নকশা একসাথে দেখা যায়, উল্টানো অর্ধেক mirror হয়ে।',
    'খাড়া ভাঁজ বাঁ-ডান উল্টায়; আড়াআড়ি ভাঁজ ওপর-নিচ উল্টায়; কর্ণ ভাঁজ x ↔ y অদলবদল করে।',
  ],
  patterns: [
    PT('সোজা ফালি ভাঁজ', 'দেখলেই বুঝবে: খাড়া/আড়াআড়ি ড্যাশ রেখা কাগজের কিনারার কাছে।', ['তীর দেখে ফালি চিহ্নিত করো', 'বাকি অংশের outline রাখো', 'ফালি ভাঁজ রেখার গায়ে, সমান চওড়া, দুই স্তর'], exOf('strip', 31), ['strip'], 'বাকি প্রস্থ = 1 − ফালির প্রস্থ', 'ফালি ভুল কিনারায় বসানো'),
    PT('কোণা ভাঁজ (অসমান)', 'দেখলেই বুঝবে: ড্যাশ রেখা একটা কোণাকে কেটে গেছে।', ['কোণাটার আয়না-বিন্দু খোঁজো', 'উল্টানো ত্রিভুজ ভাঁজ রেখায় লাগানো', 'বাকি অংশ পঞ্চভুজ'], exOf('corner', 32), ['corner'], undefined, 'ত্রিভুজকে না উল্টে সরানো'),
    PT('নানা আকৃতির কাগজ (পঞ্চভুজ, ষড়ভুজ, ট্রাপিজিয়াম)', 'দেখলেই বুঝবে: কাগজ বর্গ নয়, ভাঁজ রেখা তেরছা।', ['ছোট অংশটা flap', 'flap-এর প্রতিটি কোণা mirror করো', 'স্থির অংশ মেলাও'], exOf('shape', 33), ['shape']),
    PT('দুই ধাপে ভাঁজ (X → Y)', 'দেখলেই বুঝবে: দুটো প্রশ্ন-ছবি, দ্বিতীয়টায় অর্ধেক কাগজ।', ['Y-এর outline থেকে শুরু', 'দ্বিতীয় ভাঁজের flap mirror', 'দুই স্তরের অংশ একসাথে উল্টায়'], exOf('fold2', 34), ['fold2'], 'X-কে উপেক্ষা করে সরাসরি Y থেকে কাজ করো'),
    PT('স্বচ্ছ শিট — মাঝরেখা ভাঁজ', 'দেখলেই বুঝবে: "transparent sheet", নকশা সহ বর্গ, মাঝে ড্যাশ রেখা।', ['স্থির অর্ধেকের নকশা হুবহু', 'উল্টানো অর্ধেকের নকশা mirror', 'দুটো একসাথে'], exOf('transp', 35), ['transp'], undefined, 'উল্টানো নকশা না-উল্টে বসানো'),
    PT('স্বচ্ছ শিট — কর্ণ ভাঁজ', 'দেখলেই বুঝবে: ড্যাশ রেখা কোণা থেকে কোণায়।', ['কর্ণ ভাঁজে x ↔ y অদলবদল', 'খাড়া দাগ আড়াআড়ি হয়', 'স্থির ত্রিভুজের নকশা একই'], exOf('transpdiag', 36), ['transpdiag']),
    PT('একবার ভাঁজ, ছিদ্র', 'দেখলেই বুঝবে: অর্ধেক কাগজে ছিদ্র।', ['ছিদ্রের সংখ্যা ×2', 'প্রতিটির mirror বসাও'], exOf('punch1', 37), ['punch1'], 'Holes = n × 2'),
    PT('দুবার ভাঁজ, ছিদ্র', 'দেখলেই বুঝবে: তিনটি প্রশ্ন-ছবি — দুটো ভাঁজ, শেষটায় ছিদ্র।', ['শেষ ভাঁজ আগে খোলো', 'তারপর প্রথম ভাঁজ', 'মোট n × 4'], exOf('punch2', 38), ['punch2'], 'চারটি কোয়ার্টারে একই নকশা, mirror হয়ে'),
    PT('তিনবার ভাঁজ (কর্ণ সহ)', 'দেখলেই বুঝবে: শেষ ছবিতে ছোট ত্রিভুজ বা ছোট বর্গ।', ['ক্রম উল্টে খোলো', 'প্রতি ধাপে ছিদ্র দ্বিগুণ', 'মোট n × 8'], exOf('punch3', 39), ['punch3'], undefined, 'কর্ণ ভাঁজের প্রতিবিম্ব খাড়া/আড়াআড়ি ভাবা'),
    PT('কতগুলো ছিদ্র (সংখ্যা)', 'দেখলেই বুঝবে: "how many holes"।', ['ভাঁজ গোনো k', 'ছিদ্র গোনো n', 'n × 2^k'], exOf('punchcount', 40), ['punchcount'], 'n × 2^k', 'ভাঁজের ধারের ছিদ্র জোড়া লাগে — তখন কম হয়'),
    PT('ভাঁজের ধারে অর্ধবৃত্ত/খাঁজ', 'দেখলেই বুঝবে: কাটা আকৃতি ভাঁজের কিনারা ছুঁয়ে আছে।', ['ধারের অর্ধেক + তার mirror = পূর্ণ আকৃতি', 'বাকি ভাঁজ স্বাভাবিকভাবে খোলো'], exOf('cutedge', 41), ['cutedge'], 'অর্ধবৃত্ত → বৃত্ত, ত্রিভুজ → রম্বস'),
    PT('অপ্রতিসম ছিদ্র (দিক উল্টায়)', 'দেখলেই বুঝবে: পতাকা, তীর, সমকোণী ত্রিভুজ আকৃতির কাটা।', ['প্রতিবিম্বে দিক উল্টায়', 'দুবার খুললে কোণাকুণি কপিতে আসল দিক'], exOf('punchasym', 42), ['punchasym'], undefined, 'শুধু জায়গা দেখে দিক না মেলানো'),
    PT('উল্টো প্রশ্ন (খোলা নকশা → ছিদ্রের জায়গা)', 'দেখলেই বুঝবে: শেষ প্রশ্ন-ছবি খোলা কাগজ, option-এ ভাঁজ করা কাগজ।', ['ভাঁজ করা অংশ আসল বর্গের কোথায় দেখো', 'সেই অংশের ভেতরের ছিদ্রই উত্তর'], exOf('reverse', 43), ['reverse']),
    PT('প্রতিসাম্য দিয়ে বাদ দেওয়া', 'দেখলেই বুঝবে: option-গুলো প্রায় একরকম, শুধু ছিদ্রের জায়গা আলাদা।', ['প্রতিটি ভাঁজ রেখা option-এ কল্পনা করো', 'রেখার দুই পাশ আয়না না হলে বাদ'], exOf('punch2', 44), ['punch2', 'punch3']),
    PT('কাগজ কেটে বাদ বনাম ভাঁজ', 'দেখলেই বুঝবে: option-এ flap নেই (কেটে ফেলা) বা পুরো কাগজ।', ['ভাঁজে কাগজ হারায় না — flap থাকবেই', 'ভাঁজের পর outline ছোট হবে'], exOf('corner', 45), ['corner', 'strip'], undefined, '"cut" আর "fold" গুলিয়ে ফেলা'),
  ],
  mistakes: [
    'flap-কে না উল্টে শুধু সরিয়ে দেওয়া (translation) — mirror করতে হবে।',
    'খোলার সময় ভাঁজের ক্রম ভুল — শেষ ভাঁজ আগে খুলতে হয়।',
    'কর্ণ ভাঁজের প্রতিবিম্বকে খাড়া/আড়াআড়ি ভাঁজের মতো ধরা।',
    'ভাঁজের ধারের অর্ধেক কাটাকে দুটো আলাদা ছিদ্র ভাবা।',
    'ছিদ্রের সংখ্যা না গুনে শুধু চেহারা দেখে option বাছা।',
    'স্বচ্ছ শিটে স্থির অর্ধেকের নকশাও উল্টে ফেলা।',
    'অপ্রতিসম আকৃতির দিক না মেলানো।',
    'তীর না দেখে ভুল অংশকে flap ধরা।',
  ],
  revise: [
    'Fold = reflection in the fold line',
    'Unfold: last fold first, reflect every hole',
    'Holes after unfolding = n × 2^k (k folds)',
    'Hole on a folded edge + its mirror = one full shape',
    'Unfolded sheet is symmetric about every fold line',
    'Vertical fold: left ↔ right; horizontal: top ↔ bottom; diagonal: x ↔ y',
    'Fixed part never moves — match it first',
    'Transparent sheet: fixed half as is + mirrored folded half',
    'Asymmetric cut flips direction at every unfold',
    'Reverse question: the holes inside the folded region are the punched ones',
  ],
};

const calcs = [
  {
    id: 'holes', name: 'খুললে ছিদ্রের সংখ্যা', fields: [{ k: 'n', l: 'ভাঁজ অবস্থায় ছিদ্র', d: 2 }, { k: 'k', l: 'ভাঁজ সংখ্যা', d: 3 }, { k: 'e', l: 'এর মধ্যে ভাঁজের ধারে কাটা', d: 0 }],
    run: ({ n, k, e }) => {
      if (![n, k, e].every((x) => Number.isInteger(x) && x >= 0) || e > n || k > 6) return null;
      const layers = 2 ** k, inner = (n - e) * layers, edge = e * layers / 2;
      return { ans: `${inner + edge}টি`, steps: [`স্তর = 2^${k} = ${layers}`, `ভেতরের ছিদ্র: ${n - e} × ${layers} = ${inner}`, `ভাঁজের ধারের কাটা: প্রতিটি জোড়া লাগে → ${e} × ${layers} ÷ 2 = ${edge}`, `মোট = ${inner + edge}`] };
    },
  },
];

export default { id: 'paperfold', icon: '📄', en: 'Paper Folding, Cutting & Transparent Sheets', bn: 'কাগজ ভাঁজ, কাটা ও স্বচ্ছ শিট', color: '#0e7490', types, lessons, notes, calcs };
