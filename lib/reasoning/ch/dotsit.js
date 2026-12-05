// Dot situation (R.S. Aggarwal Non-Verbal) — real geometry: every figure is a model of circles /
// squares / triangles / rectangles; regions are found by sampling points and testing membership, so the
// correct option provably has a region with the same membership set for every dot and wrong ones do not.
import { ri, pick, shuffle, shape, cells, polyg, label, one, svgWrap, ngon, r1 } from '../kit.js';
import { mkS } from '../../util.js';

// ---------- shape model ----------
const BIT = { circle: 1, square: 2, triangle: 4, rect: 8 };
const BITS = [1, 2, 4, 8];
const NM = { 1: 'বৃত্ত', 2: 'বর্গ', 4: 'ত্রিভুজ', 8: 'আয়তক্ষেত্র' };
const GEN = { 1: 'বৃত্তের', 2: 'বর্গের', 4: 'ত্রিভুজের', 8: 'আয়তক্ষেত্রের' };
const EN = { 1: 'circle', 2: 'square', 4: 'triangle', 8: 'rectangle' };
const bitsOf = (m) => BITS.filter((b) => m & b);
const pc = (m) => bitsOf(m).length;
const andJ = (a, w = ' ও ') => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + w + a[a.length - 1]);
const genJ = (bs) => andJ([...bs.slice(0, -1).map((b) => NM[b]), GEN[bs[bs.length - 1]]]);
const enJ = (bs) => andJ(bs.map((b) => EN[b]), ' and ');

function mkPoly(k, pts) {
  let a = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; });
  return { b: BIT[k], k, pts, orient: Math.sign(a) };
}
const mkCircle = (cx, cy, r) => ({ b: 1, k: 'circle', c: [cx, cy], r });
const mkSquare = (cx, cy, h) => mkPoly('square', [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]]);
const mkRect = (cx, cy, hw, hh) => mkPoly('rect', [[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh]]);
const mkTri = (cx, cy, R, deg) => mkPoly('triangle', ngon(3, cx, cy, R, deg));

function segDist(x, y, A, B) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy;
  let t = ((x - A[0]) * dx + (y - A[1]) * dy) / L2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - A[0] - t * dx, y - A[1] - t * dy);
}
/** signed distance to the shape's boundary: negative inside. */
function sd(s, x, y) {
  if (s.k === 'circle') return Math.hypot(x - s.c[0], y - s.c[1]) - s.r;
  const P = s.pts, n = P.length;
  let inside = true, m = Infinity;
  for (let i = 0; i < n; i++) {
    const A = P[i], B = P[(i + 1) % n];
    m = Math.min(m, segDist(x, y, A, B));
    if (((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])) * s.orient < 0) inside = false;
  }
  return inside ? -m : m;
}
function bsamples(s) {
  const out = [];
  if (s.k === 'circle') {
    const L = 2 * Math.PI * s.r, n = Math.ceil(L / 0.5);
    for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n; out.push([s.c[0] + s.r * Math.cos(a), s.c[1] + s.r * Math.sin(a), (L * i) / n]); }
    return { pts: out, per: L };
  }
  let arc = 0;
  s.pts.forEach((A, i) => {
    const B = s.pts[(i + 1) % s.pts.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.ceil(len / 0.5);
    for (let j = 0; j < m; j++) out.push([A[0] + ((B[0] - A[0]) * j) / m, A[1] + ((B[1] - A[1]) * j) / m, arc + (len * j) / m]);
    arc += len;
  });
  return { pts: out, per: arc };
}
const cyc = (a, b, per) => { const d = Math.abs(a - b) % per; return Math.min(d, per - d); };

/** Robustness: boundaries cross cleanly — no tangency, no near-parallel strips, no tiny lens / tip,
 *  no three boundaries nearly meeting at one point (those make tiny or ambiguous regions). */
function clean(shapes) {
  const X = new Map(); // "i,j" -> crossing points of shape i's boundary with shape j
  for (let ia = 0; ia < shapes.length; ia++) {
    const A = shapes[ia], { pts, per } = bsamples(A);
    for (let ib = 0; ib < shapes.length; ib++) {
      if (ib === ia) continue;
      const B = shapes[ib], v = pts.map((p) => sd(B, p[0], p[1])), cb = [];
      for (let i = 0; i < v.length; i++) { const j = (i + 1) % v.length; if (v[i] < 0 !== v[j] < 0) cb.push(pts[i]); }
      for (let i = 0; i < v.length; i++) if (Math.abs(v[i]) < 3 && !cb.some((c) => cyc(c[2], pts[i][2], per) <= 9)) return false;
      for (let i = 0; i < cb.length && cb.length > 1; i++) if (cyc(cb[i][2], cb[(i + 1) % cb.length][2], per) < 8) return false;
      X.set(ia + ',' + ib, cb);
    }
  }
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 8;
  for (let a = 0; a < shapes.length; a++) for (let b = a + 1; b < shapes.length; b++) for (let c = b + 1; c < shapes.length; c++)
    for (const p of X.get(a + ',' + b)) for (const q of X.get(a + ',' + c)) if (near(p, q)) for (const r of X.get(b + ',' + c)) if (near(p, r) && near(q, r)) return false;
  return true;
}

const G = 2, GN = 49; // grid 2..98 step 2
/** Regions = connected components of grid points with the same membership mask. */
function analyse(shapes) {
  if (!clean(shapes)) return null;
  const sig = new Int8Array(GN * GN), clr = new Float32Array(GN * GN);
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
    const x = 2 + i * G, y = 2 + j * G;
    let m = 0, c = Infinity;
    for (const s of shapes) { const d = sd(s, x, y); if (d < 0) m |= s.b; c = Math.min(c, Math.abs(d)); }
    sig[j * GN + i] = m; clr[j * GN + i] = c;
  }
  const seen = new Uint8Array(GN * GN), comps = [];
  for (let k0 = 0; k0 < GN * GN; k0++) {
    if (seen[k0]) continue;
    const m = sig[k0], st = [k0];
    seen[k0] = 1;
    let n = 0, best = -1, bk = k0, border = false;
    while (st.length) {
      const k = st.pop(), i = k % GN, j = (k - i) / GN;
      n++;
      if (clr[k] > best) { best = clr[k]; bk = k; }
      if (i === 0 || j === 0 || i === GN - 1 || j === GN - 1) border = true;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= GN || b >= GN) continue;
        const kk = b * GN + a;
        if (!seen[kk] && sig[kk] === m) { seen[kk] = 1; st.push(kk); }
      }
    }
    if (m === 0) { if (!border) return null; continue; } // enclosed empty hole → ambiguous, reject
    if (best < 4.5) return null; // sliver region → reject
    comps.push({ sig: m, n, clr: best, best: [2 + (bk % GN) * G, 2 + Math.floor(bk / GN) * G] });
  }
  const mask = shapes.reduce((a, s) => a | s.b, 0);
  return {
    shapes, mask, comps, sigs: new Set(comps.map((c) => c.sig)), minClr: Math.min(...comps.map((c) => c.clr)),
    body: shapes.map(drawShape).join(''),
  };
}
const drawShape = (s) => (s.k === 'circle' ? shape('circle', s.c[0], s.c[1], { r: s.r, w: 2.4 }) : polyg(s.pts, { w: 2.4 }));
const inBox = (s) => (s.k === 'circle' ? s.c[0] - s.r >= 4 && s.c[0] + s.r <= 96 && s.c[1] - s.r >= 4 && s.c[1] + s.r <= 96 : s.pts.every((p) => p[0] >= 4 && p[0] <= 96 && p[1] >= 4 && p[1] <= 96));

/** Shape from a compact token: c x,y,r | s x,y,h | r x,y,hw,hh | t x,y,R,deg. */
function fromTok(tok) {
  const k = tok[0], v = tok.slice(1).split(',').map(Number);
  if (k === 'c') return mkCircle(v[0], v[1], v[2]);
  if (k === 's') return mkSquare(v[0], v[1], v[2]);
  if (k === 'r') return mkRect(v[0], v[1], v[2], v[3]);
  return mkTri(v[0], v[1], v[2], v[3]);
}
/** Random figure (used offline to build SEEDS, see bottom of file). */
export function randomSeed(kinds) {
  const mode = pick(['overlap', 'overlap', 'overlap', 'spread', 'nest']);
  const off = mode === 'overlap' ? 16 : mode === 'spread' ? 27 : 7;
  const bx = 50 + ri(-6, 6), by = 50 + ri(-6, 6), z = kinds.length === 4 ? 0.8 : 1, R = (a, b) => Math.round(ri(a, b) * z);
  return kinds.map((k) => {
    const cx = bx + ri(-off, off), cy = by + ri(-off, off);
    const big = mode === 'nest' ? ri(0, 1) : 0;
    if (k === 'circle') return `c${cx},${cy},${big ? R(28, 36) : R(15, 27)}`;
    if (k === 'square') return `s${cx},${cy},${big ? R(26, 32) : R(13, 24)}`;
    if (k === 'rect') return Math.random() < 0.5 ? `r${cx},${cy},${R(26, 36)},${R(10, 15)}` : `r${cx},${cy},${R(10, 15)},${R(26, 36)}`;
    return `t${cx},${cy},${big ? R(30, 40) : R(20, 32)},${pick([0, 90, 180, 270])}`;
  }).join(' ');
}
export const seedShapes = (seed) => seed.split(' ').map(fromTok);

// Dihedral symmetry of the 100-box (rotate 90°·k about the centre, optional mirror). The sampling grid
// 2..98 is symmetric, so regions, counts and clearances are unchanged — only positions move.
const tfP = (p, t) => {
  let dx = p[0] - 50, dy = p[1] - 50;
  if (t >= 4) dx = -dx;
  for (let i = 0; i < t % 4; i++) [dx, dy] = [-dy, dx];
  return [50 + dx, 50 + dy];
};
function tfShape(s, t) {
  if (s.k === 'circle') { const c = tfP(s.c, t); return mkCircle(c[0], c[1], s.r); }
  return mkPoly(s.k, s.pts.map((p) => tfP(p, t)));
}
const BASE = {};
/** A figure of the given kinds satisfying pred (pred sees region data only), seed not in avoid. */
function getEntry(kinds, pred = () => true, avoid = []) {
  const key = kinds.join('+');
  const base = (BASE[key] ||= SEEDS[key].split('|').map((sd0, id) => ({ id, ...analyse(seedShapes(sd0)) })));
  const ids = avoid.map((e) => e.id);
  const cand = base.filter((e) => e.comps && pred(e) && !ids.includes(e.id));
  if (!cand.length) throw new Error('no figure for ' + key);
  const e = pick(cand), t = ri(0, 7), shapes = e.shapes.map((s) => tfShape(s, t));
  return { ...e, shapes, body: shapes.map(drawShape).join(''), comps: e.comps.map((c) => ({ ...c, best: tfP(c.best, t) })) };
}
const KSETS2 = [['circle', 'square'], ['circle', 'triangle'], ['square', 'triangle'], ['circle', 'rect'], ['triangle', 'rect']];
const KSETS3 = [['circle', 'square', 'triangle'], ['circle', 'square', 'triangle'], ['circle', 'triangle', 'rect']];
const KSET4 = ['circle', 'square', 'triangle', 'rect'];

// ---------- region wording ----------
/** Bengali description of a membership mask m inside a figure whose shapes are `mask`. */
function dsc(m, mask) {
  const ins = bitsOf(m), outs = bitsOf(mask & ~m);
  if (ins.length === 1) return outs.length ? `শুধু ${GEN[ins[0]]} ভিতরে (${genJ(outs)} বাইরে)` : `${GEN[ins[0]]} ভিতরে`;
  return outs.length ? `${genJ(ins)} common অংশে, কিন্তু ${genJ(outs)} বাইরে` : `${genJ(ins)} — সবগুলোর common অংশে`;
}
function dscEn(m, mask) {
  const ins = bitsOf(m), outs = bitsOf(mask & ~m);
  if (ins.length === 1) return outs.length ? `inside the ${EN[ins[0]]} only` : `inside the ${EN[ins[0]]}`;
  return outs.length ? `common to the ${enJ(ins)} but outside the ${enJ(outs)}` : `common to the ${enJ(ins)}`;
}
const short = (m) => bitsOf(m).map((b) => NM[b]).join(' ∩ ');

const ABCD = ['(a)', '(b)', '(c)', '(d)'];
/** figure MCQ whose steps may name each option: {R} = right label, {W0}..{W2} = wrong labels. */
function figQ(o) {
  const figs = [o.right, ...o.wrong.slice(0, 3)];
  if (new Set(figs).size < 4) throw new Error('figQ: option figures not distinct');
  const ord = shuffle([0, 1, 2, 3]), lab = [];
  ord.forEach((idx, p) => { lab[idx] = ABCD[p]; });
  const rep = (s) => s.replace(/\{R\}/g, lab[0]).replace(/\{W(\d)\}/g, (_, d) => lab[+d + 1]);
  const optRow = ord.map((idx, p) => ({ body: figs[idx], cap: ABCD[p] }));
  const rows = o.problem ? [o.problem.map((c, i) => ({ body: c, cap: (o.probCaps || [])[i] || '(X)' })), optRow] : [optRow];
  return { en: o.en, bn: o.bn, fig: cells(rows, o.en, { size: o.size || 84 }), ans: lab[0], opts: [...ABCD], steps: o.steps.map(rep), trick: rep(o.trick) };
}

const dotAt = (p) => shape('dot', p[0], p[1], { r: 3.4, accent: true });
const compOf = (e, m) => e.comps.filter((c) => c.sig === m).sort((a, b) => b.clr - a.clr)[0];
const withDots = (e, ms) => e.body + ms.map((m) => dotAt(compOf(e, m).best)).join('');
const enKinds = (ks) => enJ(shuffle(ks).map((k) => BIT[k]));
const bnKinds = (ks) => andJ(shuffle(ks).map((k) => NM[BIT[k]]));

const subset = (S, e) => S.every((m) => e.sigs.has(m));
const missing = (S, e) => S.filter((m) => !e.sigs.has(m));

const TPL = [
  (n, ke, kb) => [`In figure (X), ${n === 1 ? 'a dot is' : n + ' dots are'} placed among a ${ke}. Choose the answer figure in which ${n === 1 ? 'the dot' : 'the dots'} can be placed satisfying the same conditions.`, `চিত্র (X)-এ ${kb}-এর মধ্যে ${n === 1 ? 'একটি dot' : n + 'টি dot'} বসানো আছে। কোন উত্তর-চিত্রে একই শর্ত মেনে ${n === 1 ? 'dot-টি' : 'dot-গুলো'} বসানো যাবে?`],
  (n, ke, kb) => [`Study figure (X) made of a ${ke} with ${n === 1 ? 'one dot' : n + ' dots'}. Which answer figure has region(s) where the same placement is possible?`, `চিত্র (X)-এ ${kb} ও ${n === 1 ? 'একটি dot' : n + 'টি dot'} আছে। কোন উত্তর-চিত্রে ঠিক একই রকম জায়গা আছে যেখানে ${n === 1 ? 'dot-টি' : 'dot-গুলো'} বসানো যায়?`],
  (n, ke, kb) => [`Select the alternative in which the ${n === 1 ? 'dot' : n + ' dots'} can be placed under the same conditions as in figure (X) (figure has a ${ke}).`, `যে বিকল্পে চিত্র (X)-এর (${kb}) মতো একই শর্তে ${n === 1 ? 'dot-টি' : 'dot-গুলো'} বসানো যায় সেটি বেছে নাও।`],
  (n, ke, kb) => [`Dot situation: figure (X) shows a ${ke}. In which answer figure can ${n === 1 ? 'a dot' : n + ' dots'} be placed exactly as in (X)?`, `Dot situation: চিত্র (X)-এ ${kb} আছে। কোন উত্তর-চিত্রে (X)-এর মতো হুবহু শর্তে ${n === 1 ? 'dot' : n + 'টি dot'} বসানো সম্ভব?`],
  (n, ke, kb) => [`Choose from the answer figures the one in which the ${n === 1 ? 'dot' : n + ' dots'} of figure (X) (a ${ke}) can be placed with the same region conditions.`, `উত্তর-চিত্রগুলোর মধ্যে কোনটিতে চিত্র (X)-এর (${kb}) ${n === 1 ? 'dot-টির' : 'dot-গুলোর'} একই region-শর্ত মানা যায়?`],
];

/** Core "same conditions" question. nd dots in a figure of `kinds`; rev = "cannot be placed" version. */
function dotQ(kinds, nd, rev = false) {
  const P = getEntry(kinds, (e) => e.sigs.size >= nd + 1 && [...e.sigs].some((m) => pc(m) >= 2));
  const multi = shuffle([...P.sigs].filter((m) => pc(m) >= 2)), rest = shuffle([...P.sigs].filter((m) => !multi.slice(0, 1).includes(m)));
  const S = [multi[0], ...rest].slice(0, nd);
  const mask = P.mask;
  const has = (e) => e.id !== P.id && subset(S, e);
  const lacks = (e) => e.id !== P.id && !subset(S, e);
  const near = (e) => lacks(e) && (nd === 1 || missing(S, e).length === 1);
  let good, bad;
  if (!rev) {
    const R = getEntry(kinds, has);
    const W = [];
    for (let i = 0; i < 3; i++) W.push(getEntry(kinds, Math.random() < 0.7 ? near : lacks, [R, ...W]));
    good = [R]; bad = W;
  } else {
    const R = getEntry(kinds, Math.random() < 0.7 ? near : lacks);
    const W = [];
    for (let i = 0; i < 3; i++) W.push(getEntry(kinds, has, [R, ...W]));
    good = W; bad = [R];
  }
  const [en, bn] = pick(TPL)(nd, enKinds(kinds), bnKinds(kinds));
  const steps = [`(X)-এ প্রতিটি dot কোন কোন shape-এর ভিতরে আর কোনগুলোর বাইরে — সেটাই "শর্ত"।`];
  S.forEach((m, i) => steps.push(`${nd > 1 ? `Dot ${i + 1}` : 'Dot'}: ${dsc(m, mask)} (${short(m)})।`));
  const why = (e) => missing(S, e).map((m) => `"${dsc(m, mask)}"`).join(' ও ');
  if (!rev) {
    const ws = bad.map((e, i) => `{W${i}}: ${why(e)} অংশ নেই`);
    if (nd >= 3) steps.push(ws.join('; ') + ' → বাদ।'); else ws.forEach((w) => steps.push(w + ' → বাদ।'));
    steps.push(`{R}-তে ${nd > 1 ? 'সবকটি' : 'এই'} অংশ আছে → উত্তর {R}`);
  } else {
    steps.push(`{W0}, {W1}, {W2} — তিনটিতেই ${nd > 1 ? 'সবকটি' : 'এই'} অংশ খুঁজে পাওয়া যায় (শর্ত মানা যায়)।`);
    steps.push(`{R}-তে ${why(bad[0])} অংশ নেই — তাই এখানে dot বসানো যাবে না → উত্তর {R}`);
  }
  const right = rev ? bad[0].body : good[0].body;
  const wrong = rev ? good.map((e) => e.body) : bad.map((e) => e.body);
  return figQ({
    en: rev ? `In figure (X), ${nd === 1 ? 'a dot is' : nd + ' dots are'} placed among a ${enKinds(kinds)}. In which answer figure can the ${nd === 1 ? 'dot' : 'dots'} NOT be placed under the same conditions?` : en,
    bn: rev ? `চিত্র (X)-এ ${bnKinds(kinds)}-এর মধ্যে ${nd === 1 ? 'একটি dot' : nd + 'টি dot'} আছে। কোন উত্তর-চিত্রে একই শর্তে ${nd === 1 ? 'dot-টি' : 'dot-গুলো'} বসানো যাবে না?` : bn,
    problem: [withDots(P, S)], right, wrong, steps,
    trick: rev ? 'উল্টো প্রশ্ন: যে তিনটিতে সব region আছে সেগুলো বাদ — যেটায় একটি region নেই সেটাই উত্তর।' : `প্রতিটি dot-এর শর্ত (${S.map(short).join('; ')}) লিখে রাখো, তারপর অপশনে শুধু ওই overlap খোঁজো — যেটায় একটাও না পেলে সাথে সাথে বাদ।`,
  });
}

// ---------- numbered-region helpers ----------
const numberable = (min) => (e) => e.minClr >= 6 && e.comps.length >= min;
function numbered(e, vals) {
  const nums = vals || shuffle(e.comps.map((_, i) => i + 1));
  return { nums, body: e.body + e.comps.map((c, i) => label(c.best[0], c.best[1], String(nums[i]), { size: 12, accent: true })).join('') };
}
const uniqSig = (e, m) => e.comps.filter((c) => c.sig === m).length === 1;

// ---------- question types ----------
const types = [
  { id: 'dot2', lvl: 1, bn: 'দুটি shape, একটি dot — একই শর্ত', gen: () => dotQ(pick(KSETS2), 1) },
  { id: 'dot3one', lvl: 1, bn: 'তিনটি shape, একটি dot — একই শর্ত', gen: () => dotQ(pick(KSETS3), 1) },
  {
    id: 'pickdot', lvl: 1, bn: 'শর্ত দেওয়া — কোন চিত্রে dot ঠিক জায়গায়?',
    gen() {
      const ks = pick(KSETS3), e = getEntry(ks, (x) => x.sigs.size >= 4);
      const ms = shuffle([...e.sigs]), t = ms[0];
      return figQ({
        en: `In which answer figure is the dot placed in the region ${dscEn(t, e.mask)}?`,
        bn: `কোন উত্তর-চিত্রে dot-টি ${dsc(t, e.mask)} বসানো আছে?`,
        right: withDots(e, [t]), wrong: ms.slice(1, 4).map((m) => withDots(e, [m])),
        steps: [`চাই: dot থাকবে ${dsc(t, e.mask)}।`, ...ms.slice(1, 4).map((m, i) => `{W${i}}: dot আছে ${dsc(m, e.mask)} → মেলে না।`), 'উত্তর {R}'],
        trick: 'প্রতিটি অপশনে dot থেকে কল্পনায় বাইরে হাঁটো — কোন কোন রেখা পেরোতে হয় গুনে ভিতরের shape-গুলো লেখো।',
      });
    },
  },
  {
    id: 'numin', lvl: 1, bn: 'সংখ্যাযুক্ত region — কোন সংখ্যা নির্দিষ্ট অংশে?',
    gen() {
      const ks = pick(KSETS3), e = getEntry(ks, (x) => numberable(5)(x) && x.comps.some((c) => pc(c.sig) >= 2 && uniqSig(x, c.sig)));
      const { nums, body } = numbered(e);
      const ti = pick(e.comps.map((c, i) => i).filter((i) => pc(e.comps[i].sig) >= 2 && uniqSig(e, e.comps[i].sig)));
      const t = e.comps[ti].sig;
      const others = shuffle(e.comps.map((c, i) => i).filter((i) => e.comps[i].sig !== t)).slice(0, 3);
      return {
        ...mkS({
          en: `In the figure, which number lies in the region ${dscEn(t, e.mask)}?`,
          bn: `চিত্রে কোন সংখ্যাটি ${dsc(t, e.mask)} আছে?`,
          ans: String(nums[ti]), wrong: others.map((i) => String(nums[i])),
          steps: [`চাই: সংখ্যাটি থাকবে ${dsc(t, e.mask)}।`, ...others.map((i) => `${nums[i]}: ${dsc(e.comps[i].sig, e.mask)} → মেলে না।`), `${nums[ti]}: ঠিক এই অংশে → উত্তর ${nums[ti]}`],
          trick: 'আগে যে shape-এর বাইরে থাকতে হবে সেটার ভিতরের সংখ্যা কেটে দাও, তারপর বাকিদের মধ্যে overlap খোঁজো।',
        }),
        fig: one(body, 'numbered regions', 200),
      };
    },
  },
  {
    id: 'numwhere', lvl: 1, bn: 'সংখ্যাটি কোন region-এ আছে?',
    gen() {
      const ks = pick(KSETS3), e = getEntry(ks, numberable(4));
      const { nums, body } = numbered(e);
      const i = ri(0, e.comps.length - 1), t = e.comps[i].sig;
      const allM = []; for (let m = 1; m <= 15; m++) if ((m & e.mask) === m) allM.push(m);
      const wr = shuffle(allM.filter((m) => m !== t)).slice(0, 3);
      return {
        ...mkS({
          en: `${pick(['In the figure', 'In the given figure', 'In the figure of a ' + enKinds(ks)])}, the number ${nums[i]} lies in which region?`,
          bn: `চিত্রে ${nums[i]} সংখ্যাটি কোন অংশে আছে?`,
          ans: dsc(t, e.mask), wrong: wr.map((m) => dsc(m, e.mask)),
          steps: [`${nums[i]}-এর জায়গা থেকে প্রতিটি shape-এর রেখা দেখো — ভিতরে না বাইরে।`, ...bitsOf(e.mask).map((b) => `${NM[b]}: ${t & b ? 'ভিতরে' : 'বাইরে'}`), `তাই ${nums[i]} আছে ${dsc(t, e.mask)}`],
          trick: 'প্রতিটি shape আলাদা করে আঙুল দিয়ে ঘুরে দেখো — সংখ্যাটি তার সীমার ভিতরে কিনা।',
        }),
        fig: one(body, 'numbered regions', 200),
      };
    },
  },
  { id: 'dot3two', lvl: 2, bn: 'তিনটি shape, দুটি dot', gen: () => dotQ(pick(KSETS3), 2) },
  {
    id: 'cnt2', lvl: 2, bn: 'ঠিক দুটি shape-এর common region কয়টি?',
    gen() {
      const ks = pick(KSETS3), e = getEntry(ks, (x) => x.comps.some((c) => pc(c.sig) === 2));
      return countQ(e, (m) => pc(m) === 2, 'common to exactly two figures', 'ঠিক দুটি shape-এর common (তৃতীয়টির বাইরে)');
    },
  },
  {
    id: 'cntq', lvl: 2, bn: 'region গোনা (শুধু একটি / তিনটিই / মোট)',
    gen() {
      const ks = pick(KSETS3), e = getEntry(ks, (x) => x.comps.length >= 4);
      const [A, B] = shuffle(bitsOf(e.mask));
      const q = pick([
        [(m) => pc(m) === 1, 'that lie inside exactly one figure', 'ঠিক একটি shape-এর ভিতরে (বাকিদের বাইরে)'],
        [(m) => pc(m) === 3, 'common to all three figures', 'তিনটি shape-এরই common'],
        [() => true, 'in total (all closed regions)', 'মোট (সব বদ্ধ অংশ)'],
        [(m) => (m & A) && !(m & B), `inside the ${EN[A]} but outside the ${EN[B]}`, `${GEN[A]} ভিতরে কিন্তু ${GEN[B]} বাইরে`],
        [(m) => pc(m) >= 2, 'common to at least two figures', 'অন্তত দুটি shape-এর common'],
      ]);
      if (!e.comps.some((c) => q[0](c.sig))) return countQ(e, (m) => pc(m) === 1, 'that lie inside exactly one figure', 'ঠিক একটি shape-এর ভিতরে (বাকিদের বাইরে)');
      return countQ(e, ...q);
    },
  },
  { id: 'nodot', lvl: 2, bn: 'উল্টো প্রশ্ন — কোথায় dot বসানো যাবে না?', gen: () => dotQ(pick(KSETS3), ri(1, 2), true) },
  {
    id: 'numexact', lvl: 2, bn: 'কোন সংখ্যা ঠিক দুটি / তিনটিই / শুধু একটি shape-এ?',
    gen() {
      const ks = pick(KSETS3);
      for (let t = 0; t < 50; t++) {
        const e = getEntry(ks, numberable(5));
        const k = pick([1, 2, 3]);
        const hit = e.comps.map((c, i) => i).filter((i) => pc(e.comps[i].sig) === k);
        if (hit.length !== 1) continue;
        const { nums, body } = numbered(e);
        const others = shuffle(e.comps.map((c, i) => i).filter((i) => i !== hit[0])).slice(0, 3);
        const ke = ['', 'only one of the figures', 'exactly two of the figures', 'all three figures'][k], kb = ['', 'ঠিক একটি shape-এর', 'ঠিক দুটি shape-এর', 'তিনটি shape-এরই'][k];
        return {
          ...mkS({
            en: `${pick(['The figure shows', 'Look at the figure made of', 'Numbers are written inside'])} a ${enKinds(ks)}. Which number lies inside ${ke}?`, bn: `চিত্রে ${bnKinds(ks)} আছে। কোন সংখ্যাটি ${kb} ভিতরে আছে?`,
            ans: String(nums[hit[0]]), wrong: others.map((i) => String(nums[i])),
            steps: [`প্রতিটি সংখ্যা কয়টি shape-এর ভিতরে আছে গুনে দেখো।`, ...others.map((i) => `${nums[i]}: ${short(e.comps[i].sig)} → ${pc(e.comps[i].sig)}টি shape`), `${nums[hit[0]]}: ${short(e.comps[hit[0]].sig)} → ${k}টি shape → উত্তর ${nums[hit[0]]}`],
            trick: 'প্রতিটি সংখ্যার পাশে মনে মনে "কয়টি রেখার ভিতরে" লিখে নাও — গোনা শেষ হলেই উত্তর।',
          }),
          fig: one(body, 'numbered regions', 200),
        };
      }
      return types.find((x) => x.id === 'numin').gen();
    },
  },
  {
    id: 'pickdot2', lvl: 2, bn: 'দুটি শর্ত দেওয়া — কোন চিত্রে দুটি dot-ই ঠিক?',
    gen() {
      const ks = pick(KSETS3), e = getEntry(ks, (x) => x.sigs.size >= 4);
      const ms = shuffle([...e.sigs]), [a, b, c, d] = ms;
      const pairs = shuffle([[a, c], [c, b], [c, d], [a, d], [d, b]]).filter((p) => p[0] !== p[1]).slice(0, 3);
      return figQ({
        en: `In which answer figure is one dot ${dscEn(a, e.mask)} and the other dot ${dscEn(b, e.mask)}?`,
        bn: `কোন উত্তর-চিত্রে একটি dot ${dsc(a, e.mask)} এবং অন্য dot ${dsc(b, e.mask)} আছে?`,
        right: withDots(e, [a, b]), wrong: pairs.map((p) => withDots(e, p)),
        steps: [`চাই: একটি dot ${short(a)}-এ, অন্যটি ${short(b)}-এ (বাকি shape-গুলোর বাইরে)।`, ...pairs.map((p, i) => `{W${i}}: dot দুটি ${short(p[0])} ও ${short(p[1])}-এ → ${[p[0], p[1]].filter((m) => m !== a && m !== b).map(short).join(', ')} শর্ত ভাঙে।`), 'দুটি dot-ই ঠিক শুধু {R}-তে → উত্তর {R}'],
        trick: 'একটা dot-এর শর্ত দিয়ে আগে অপশন ছাঁকো, তারপর দ্বিতীয় dot দিয়ে বাকিগুলো।',
      });
    },
  },
  { id: 'dot3three', lvl: 3, bn: 'তিনটি shape, তিনটি dot', gen: () => dotQ(pick(KSETS3), 3) },
  { id: 'dot4', lvl: 3, bn: 'চারটি shape (বৃত্ত, বর্গ, ত্রিভুজ, আয়তক্ষেত্র), 2–3টি dot', gen() { for (let t = 0; t < 30; t++) { try { return dotQ(KSET4, ri(2, 3)); } catch (e) { /* too few 4-shape seeds for this condition; retry */ } } return dotQ(pick(KSETS3), 3); } },
  {
    id: 'numsum', lvl: 3, bn: 'শর্ত মেনে region-এর সংখ্যাগুলোর যোগফল',
    gen() {
      const ks = pick(KSETS3);
      for (let t = 0; t < 60; t++) {
        const e = getEntry(ks, numberable(5));
        const [A, B] = shuffle(bitsOf(e.mask));
        const vals = shuffle(Array.from({ length: 29 }, (_, i) => i + 2)).slice(0, e.comps.length);
        const q = pick([
          [(m) => (m & A) && !(m & B), `inside the ${EN[A]} but outside the ${EN[B]}`, `${GEN[A]} ভিতরে কিন্তু ${GEN[B]} বাইরে`, [(m) => !!(m & A), (m) => (m & A) && (m & B)]],
          [(m) => pc(m) === 2, 'inside exactly two figures', 'ঠিক দুটি shape-এর ভিতরে', [(m) => pc(m) >= 2, (m) => pc(m) === 1]],
          [(m) => (m & A) && (m & B), `common to the ${EN[A]} and the ${EN[B]}`, `${NM[A]} ও ${GEN[B]} common অংশে (তৃতীয়টির ভিতরে-বাইরে যাই হোক)`, [(m) => m === (A | B), (m) => !!(m & A)]],
        ]);
        const sel = e.comps.map((c, i) => i).filter((i) => q[0](e.comps[i].sig));
        if (sel.length < 2) continue;
        const sum = (f) => e.comps.reduce((s, c, i) => s + (f(c.sig) ? vals[i] : 0), 0);
        const ans = sum(q[0]), wrong = [...q[3].map(sum), ans + vals[sel[0]], ans - vals[sel[0]], ans + 1].filter((v) => v > 0 && v !== ans).map(String);
        if (new Set(wrong).size < 3) continue;
        const body = e.body + e.comps.map((c, i) => label(c.best[0], c.best[1], String(vals[i]), { size: 12, accent: true })).join('');
        return {
          ...mkS({
            en: `${pick(['In the figure', 'In the given figure', 'Looking at the figure'])} of a ${enKinds(ks)}, numbers ${vals.slice(0, 3).join(', ')}, … are written in the regions. What is the sum of the numbers that lie ${q[1]}?`, bn: `যে সংখ্যাগুলো ${q[2]} আছে তাদের যোগফল কত?`,
            ans: String(ans), wrong,
            steps: [`শর্ত: ${q[2]}।`, ...e.comps.map((c, i) => `${vals[i]}: ${short(c.sig)} → ${q[0](c.sig) ? 'নেবো' : 'নয়'}`).slice(0, 5), `যোগফল = ${sel.map((i) => vals[i]).join(' + ')} = ${ans}`],
            trick: '"বাইরে" শর্তের shape-এর ভিতরের সব সংখ্যা আগে কেটে দাও — তারপর বাকিগুলো যোগ করো।',
          }),
          fig: one(body, 'numbered regions', 200),
        };
      }
      return types.find((x) => x.id === 'numin').gen();
    },
  },
  {
    id: 'cnt4', lvl: 3, bn: 'চারটি shape-এর চিত্রে region গোনা',
    gen() {
      const e = getEntry(KSET4, (x) => x.comps.some((c) => pc(c.sig) >= 2) && x.comps.length >= 6);
      const q = pick([
        [(m) => pc(m) === 2, 'common to exactly two figures', 'ঠিক দুটি shape-এর common (বাকি দুটির বাইরে)'],
        [(m) => pc(m) >= 3, 'common to at least three figures', 'অন্তত তিনটি shape-এর common'],
        [(m) => pc(m) >= 2, 'common to at least two figures', 'অন্তত দুটি shape-এর common'],
        [(m) => pc(m) === 1, 'inside exactly one figure', 'ঠিক একটি shape-এর ভিতরে'],
      ]);
      if (!e.comps.some((c) => q[0](c.sig))) return countQ(e, (m) => pc(m) === 1, 'inside exactly one figure', 'ঠিক একটি shape-এর ভিতরে');
      return countQ(e, ...q);
    },
  },
];

/** "How many regions …" — counts connected regions (a membership set can appear as 2 separate pieces). */
function countQ(e, f, en, bn) {
  const hit = e.comps.filter((c) => f(c.sig));
  const ans = hit.length, kinds = new Set(hit.map((c) => c.sig)).size;
  const by = {};
  hit.forEach((c) => { by[c.sig] = (by[c.sig] || 0) + 1; });
  const lines = Object.entries(by).map(([m, n]) => `${short(+m)}${pc(e.mask & ~m) ? ` (${short(e.mask & ~m)}-এর বাইরে)` : ''}: ${n}টি${n > 1 ? ' (আলাদা আলাদা টুকরো — প্রতিটি আলাদা region)' : ''}`);
  const wrong = [kinds, ans + 1, ans - 1, ans + 2, e.comps.length].filter((v) => v >= 0 && v !== ans).map(String);
  const steps = [`প্রতিটি বদ্ধ অংশ কোন কোন shape-এর ভিতরে আছে লেখো; শর্ত: ${bn}।`, ...(lines.length > 4 ? [lines.join('; ')] : lines), `মোট = ${ans}${kinds !== ans ? ` (খেয়াল করো: একই ধরনের অংশ আলাদা জায়গায় থাকলে আলাদা গুনতে হয়)` : ''}`];
  return {
    ...mkS({
      en: `${pick(['The figure shows', 'The given figure has', 'Look at the figure with', 'Observe the figure made of'])} a ${enJ(shuffle(bitsOf(e.mask)))}. How many regions are ${en}?`, bn: `চিত্রে ${andJ(shuffle(bitsOf(e.mask)).map((b) => NM[b]))} আছে। কয়টি অংশ (region) ${bn}?`,
      ans: String(ans), wrong, steps: steps.length >= 3 ? steps : [...steps.slice(0, 1), 'শর্ত মানে এমন কোনো অংশ নেই', steps[steps.length - 1]],
      trick: 'প্রতিটি region-এ মনে মনে নাম লিখে দাও (C, CS, CST…) — তারপর শর্ত মেলানো নামগুলো গোনো; একই নাম দুই জায়গায় থাকলে দুটি গোনো।',
    }),
    fig: one(e.body, 'figure', 200),
  };
}

export { analyse, types as _types };
// SEEDS-BEGIN (precomputed clean figures: randomSeed() filtered by analyse())
const SEEDS = {"circle+square":"c50,59,23 s48,57,28|c58,31,26 s30,59,23|c52,48,25 s68,35,19|c76,68,16 s26,59,14|c47,65,24 s62,64,17|c43,48,36 s48,53,15|c53,36,18 s34,64,24|c43,56,20 s54,34,22|c43,50,22 s54,31,13|c69,28,24 s59,38,22|c55,57,25 s42,33,20|c45,71,22 s62,44,20|c50,40,21 s41,50,16|c38,56,25 s64,46,13|c38,39,26 s58,57,16|c45,65,19 s37,37,21|c32,44,24 s55,56,21|c52,68,20 s53,38,23|c36,32,25 s46,62,21|c50,51,21 s36,45,22|c39,41,17 s52,63,24|c43,50,27 s68,47,14|c52,62,26 s37,51,18|c22,71,18 s67,53,24|c56,50,16 s65,31,20|c30,57,18 s74,68,14|c62,69,19 s47,52,14|c46,65,26 s58,53,19|c49,53,19 s46,54,29|c33,38,25 s58,46,23|c56,35,24 s50,62,24|c43,45,16 s65,40,19|c49,58,25 s60,47,17|c53,66,24 s53,45,20|c58,50,19 s52,62,16|c37,64,19 s63,64,23|c51,67,22 s41,58,16|c71,69,17 s36,61,20|c38,42,22 s35,66,19|c60,78,15 s46,78,13|c51,32,20 s49,53,17|c60,34,25 s69,61,24|c42,64,18 s55,49,13|c57,78,18 s60,46,16|c72,51,19 s41,39,23|c53,41,18 s56,48,28|c38,64,26 s73,73,20|c66,57,18 s45,40,16|c65,61,20 s43,52,22|c52,30,20 s34,55,19|c65,30,26 s49,61,21|c48,54,17 s50,53,23|c40,62,27 s60,47,14|c62,46,16 s48,40,17|c35,62,23 s33,36,24|c29,78,17 s67,62,16|c39,51,25 s64,39,14|c40,49,22 s37,70,17|c66,53,27 s39,40,15|c31,42,21 s50,68,23|c50,55,31 s38,45,27|c59,33,15 s49,38,14|c34,51,18 s70,27,16|c49,48,22 s29,31,22|c41,57,22 s61,44,23|c51,64,21 s37,42,13|c31,50,21 s55,45,18|c45,75,16 s37,35,17|c39,42,26 s65,31,22|c52,51,18 s58,61,16|c50,52,19 s69,66,22|c42,54,18 s59,42,24|c51,32,24 s58,61,24|c63,69,18 s29,71,13|c42,66,22 s34,50,18|c34,50,21 s57,48,16|c50,64,21 s61,41,24|c38,42,19 s50,61,19|c65,38,15 s51,55,19|c67,50,17 s45,66,20|c36,43,21 s59,64,21|c38,61,26 s58,66,14|c37,31,15 s51,53,20|c38,52,18 s63,46,19|c44,64,18 s41,46,17|c47,38,19 s54,49,20|c42,59,27 s56,56,20|c26,47,16 s43,46,15|c47,55,19 s56,34,14|c53,50,16 s54,50,27|c44,69,18 s68,76,17|c41,59,17 s66,63,19|c41,43,20 s62,53,21|c39,69,26 s64,75,17|c67,29,24 s36,43,20|c61,32,24 s63,55,17|c59,40,23 s44,61,24|c45,31,24 s33,57,14|c35,37,23 s53,52,22|c27,22,15 s72,67,16|c60,61,26 s65,44,24|c33,61,23 s49,44,22|c47,31,23 s36,43,16|c60,54,16 s40,52,24|c32,50,17 s45,37,13|c54,65,17 s56,48,23|c59,61,26 s36,47,23|c69,58,20 s54,64,19|c48,46,21 s35,61,21|c41,50,16 s47,49,32|c51,44,23 s75,58,21|c40,44,15 s41,44,32|c67,54,17 s42,43,19|c56,52,20 s47,68,18|c40,54,19 s57,47,22|c39,58,22 s60,40,21|c33,71,19 s39,52,18|c35,43,22 s56,50,23|c43,40,17 s32,67,20|c42,31,23 s57,61,23",
  "circle+triangle":"c59,64,18 t60,39,28,180|c46,37,27 t61,58,25,0|c47,74,22 t43,55,25,270|c41,58,27 t67,57,20,180|c60,49,19 t33,61,32,90|c43,64,26 t27,47,24,0|c35,69,21 t57,37,21,180|c50,67,24 t63,42,21,180|c49,47,16 t65,54,32,0|c48,59,20 t40,36,28,270|c56,35,27 t63,61,28,0|c38,54,26 t54,44,29,90|c28,36,22 t65,56,21,270|c59,42,26 t31,47,23,90|c42,66,17 t50,48,24,90|c51,56,20 t32,54,30,0|c50,48,19 t61,53,26,270|c51,61,17 t46,72,25,270|c42,30,24 t41,59,26,0|c42,72,23 t47,52,24,270|c61,35,24 t46,56,21,270|c42,56,16 t52,31,21,0|c69,44,22 t41,52,28,180|c35,62,21 t61,63,31,90|c66,56,15 t41,24,20,180|c24,58,16 t35,70,22,90|c52,59,23 t60,42,25,90|c57,48,15 t53,61,24,0|c44,56,23 t53,47,30,0|c70,42,17 t71,56,24,90|c45,63,21 t56,44,26,0|c56,46,20 t49,64,23,0|c49,54,16 t34,47,30,180|c34,31,27 t55,53,30,270|c37,54,15 t50,48,20,0|c41,58,24 t60,47,23,270|c60,43,34 t51,47,22,90|c54,66,23 t63,55,28,0|c43,41,23 t56,59,21,180|c53,63,20 t56,45,30,180|c46,46,17 t45,63,23,90|c53,46,31 t59,51,21,180|c58,32,22 t49,59,29,0|c28,48,17 t43,42,27,270|c42,45,21 t47,63,31,0|c39,47,22 t59,34,23,270|c41,45,21 t50,67,30,90|c67,29,17 t38,50,25,0|c40,53,27 t53,36,29,180|c45,54,21 t60,45,25,90|c35,44,22 t57,42,32,0|c54,53,15 t64,60,31,0|c34,42,27 t53,37,31,0|c62,46,27 t42,65,25,270|c45,33,22 t58,52,22,90|c43,40,24 t59,54,30,180|c44,54,18 t33,66,23,270|c35,52,25 t50,39,26,0|c37,44,26 t54,65,24,270|c34,37,26 t49,48,27,90|c52,48,29 t51,52,21,0|c49,53,36 t51,54,23,0|c39,64,19 t33,47,24,180|c36,42,19 t58,54,28,180|c76,34,19 t36,56,32,270|c41,57,19 t60,47,24,0|c50,60,17 t52,42,28,0|c51,51,16 t66,51,28,270|c53,59,22 t61,40,30,90|c47,52,26 t52,36,31,90|c53,34,25 t52,36,20,270|c44,50,23 t46,34,29,90|c67,60,16 t52,55,21,0|c55,42,17 t39,70,24,90|c60,46,25 t71,68,20,90|c51,54,16 t70,49,22,0|c61,63,19 t48,47,23,90|c46,61,21 t60,54,24,90|c36,41,25 t40,69,21,0|c64,22,17 t24,69,28,90|c39,57,23 t69,53,28,0|c72,30,15 t31,44,20,180|c62,35,23 t45,47,26,270|c29,43,25 t52,33,24,270|c46,54,20 t57,49,25,270|c58,67,24 t40,55,25,0|c29,61,23 t41,57,31,270|c67,52,19 t61,35,30,270|c67,58,25 t50,37,21,180|c57,55,22 t45,69,24,0|c68,52,27 t43,36,30,90|c37,43,21 t49,33,26,0|c40,37,19 t32,54,28,90|c45,59,19 t59,58,23,0|c49,36,23 t72,38,21,270|c60,69,17 t45,50,25,270|c67,41,27 t48,64,31,270|c53,69,15 t73,40,27,270|c52,54,18 t34,56,23,180|c58,48,22 t45,33,26,180|c56,50,17 t47,39,30,90|c35,56,23 t62,39,30,90|c41,35,22 t56,43,21,270|c39,40,18 t60,41,32,270|c59,39,15 t73,35,22,270|c54,34,24 t45,51,24,180|c48,58,22 t64,61,27,270|c41,68,16 t57,55,26,0|c35,51,21 t50,69,24,270|c47,40,19 t57,57,27,0|c65,49,15 t71,66,27,0|c68,29,21 t47,46,23,270|c53,62,20 t41,58,24,90|c56,47,26 t64,65,23,0|c36,69,24 t39,43,25,0|c61,47,19 t51,34,26,270|c46,28,16 t57,66,25,180|c38,45,19 t55,39,21,90|c56,46,22 t51,60,25,0|c42,50,24 t62,42,24,90",
  "square+triangle":"s47,62,15 t46,42,22,270|s41,34,22 t66,42,23,180|s61,48,20 t46,68,21,90|s57,63,19 t40,55,31,90|s40,48,32 t50,51,22,270|s63,61,21 t61,41,31,270|s69,62,16 t55,76,23,90|s59,58,17 t44,46,32,0|s47,54,18 t63,36,20,90|s70,53,23 t38,49,30,90|s53,52,17 t64,38,21,270|s32,35,22 t63,44,28,270|s52,56,30 t52,57,26,180|s56,52,19 t40,36,25,0|s53,32,16 t37,43,22,180|s57,26,20 t46,42,26,270|s49,37,18 t52,56,22,270|s45,60,22 t58,43,26,90|s61,34,24 t32,52,27,0|s52,43,20 t64,63,27,270|s45,67,19 t65,62,29,0|s39,47,22 t51,61,30,0|s31,23,14 t30,61,29,180|s39,54,24 t63,61,27,270|s49,72,14 t57,49,28,180|s69,73,21 t29,56,20,270|s47,33,15 t68,43,24,180|s41,61,13 t35,40,31,180|s44,58,24 t48,32,27,90|s33,48,18 t62,39,32,0|s32,37,15 t33,57,24,0|s53,58,18 t62,43,23,90|s44,47,32 t41,51,22,0|s46,76,13 t45,59,27,180|s50,55,19 t31,52,31,90|s67,40,18 t45,51,31,90|s35,40,14 t50,37,23,0|s49,71,21 t37,47,24,180|s58,67,17 t60,46,24,180|s34,69,23 t59,46,27,270|s79,38,17 t32,42,23,180|s36,50,15 t54,63,31,180|s66,44,21 t49,62,31,90|s70,44,15 t43,37,29,90|s51,40,16 t46,56,26,270|s50,29,17 t65,76,22,270|s25,41,13 t57,75,22,270|s31,34,24 t55,54,28,180|s46,68,22 t61,49,26,180|s33,66,21 t58,62,26,180|s39,53,23 t61,49,23,180|s57,35,15 t34,40,24,90|s58,62,20 t39,45,23,90|s57,39,19 t39,51,29,0|s43,53,13 t57,55,29,0|s49,44,15 t45,58,30,90|s58,61,23 t28,56,25,180|s42,57,27 t45,56,24,270|s57,37,22 t34,49,25,270|s59,62,24 t37,43,27,0|s50,57,13 t71,35,21,0|s44,50,14 t59,63,25,270|s45,61,16 t60,45,31,0|s49,55,18 t66,40,20,0|s36,48,20 t60,59,29,270|s63,69,13 t59,33,22,270|s53,39,18 t68,47,25,180|s44,49,20 t45,31,25,180|s72,43,20 t50,47,28,180|s75,28,16 t28,69,22,270|s61,30,13 t30,61,29,0|s32,42,18 t43,67,28,90|s36,45,17 t53,63,28,90|s38,46,15 t53,56,23,180|s54,54,22 t32,60,30,90|s68,32,24 t59,56,32,180|s22,28,13 t61,52,24,0|s22,59,17 t66,35,23,270|s43,60,18 t38,39,21,180|s65,50,23 t68,27,21,90|s49,67,14 t63,54,23,270|s34,69,15 t77,63,21,180|s42,32,19 t61,53,31,90|s43,42,16 t63,51,24,0|s45,67,23 t47,41,22,180|s44,32,14 t44,47,26,0|s40,57,18 t65,66,29,180|s45,48,20 t67,49,24,270|s58,59,23 t59,34,23,270|s61,64,19 t42,54,31,90|s46,42,23 t35,62,29,0|s59,44,20 t38,55,31,0|s65,60,14 t46,64,27,0|s60,63,17 t45,49,26,90|s72,51,15 t37,52,32,270|s42,66,22 t58,51,28,180|s48,57,17 t68,54,25,270|s48,40,17 t39,53,28,270|s37,62,24 t62,65,29,180|s50,28,13 t42,68,25,180|s59,50,20 t43,60,29,180|s34,41,21 t56,43,21,0|s57,52,24 t33,46,24,180|s53,54,32 t57,42,24,180|s40,46,22 t67,43,32,270|s46,32,13 t37,42,21,180|s59,66,13 t42,59,27,90|s44,49,17 t58,49,26,270|s32,58,21 t60,53,28,270|s38,63,23 t59,49,21,0|s76,64,18 t33,60,24,0|s59,57,22 t33,52,20,90|s61,44,17 t42,59,32,180|s50,41,23 t61,61,32,180|s46,66,23 t65,39,28,270|s59,65,16 t50,44,27,270|s28,46,15 t44,33,25,90|s61,43,18 t41,30,29,270|s37,44,24 t39,66,26,0|s35,40,21 t59,44,25,180",
  "circle+rect":"c55,50,23 r45,36,28,15|c61,37,21 r43,55,14,27|c63,61,24 r41,43,26,15|c57,57,27 r40,47,14,36|c50,45,29 r61,45,32,14|c50,61,26 r64,63,28,15|c62,37,22 r45,57,14,33|c37,65,22 r39,40,14,26|c57,39,24 r52,60,36,11|c36,52,17 r50,67,36,11|c40,56,19 r39,43,27,14|c60,38,18 r51,45,13,35|c31,45,24 r59,62,27,15|c64,58,26 r44,50,10,31|c65,59,20 r47,46,29,10|c43,51,19 r50,63,30,12|c51,62,18 r69,54,27,15|c60,49,27 r63,58,10,29|c47,51,18 r48,43,28,13|c67,39,15 r52,51,13,32|c48,39,27 r54,58,35,15|c64,43,21 r51,54,26,13|c43,43,16 r40,57,33,11|c52,67,16 r42,62,14,31|c59,46,25 r52,65,33,11|c50,47,22 r45,36,36,14|c34,56,21 r58,38,30,15|c54,40,19 r71,59,13,26|c70,46,25 r40,30,27,10|c49,22,15 r51,55,36,11|c66,67,15 r31,51,15,27|c47,64,24 r72,53,11,28|c41,51,21 r53,68,12,27|c67,45,19 r64,57,31,11|c56,63,19 r32,55,15,32|c59,65,16 r55,39,35,11|c47,45,16 r61,65,14,31|c34,51,21 r35,39,28,14|c32,55,17 r53,36,34,15|c60,45,36 r47,56,33,12|c57,33,17 r48,49,27,14|c67,37,19 r50,52,29,11|c47,50,24 r60,53,14,33|c58,58,16 r44,42,32,12|c57,58,19 r52,41,34,13|c53,61,18 r60,69,34,13|c53,35,16 r56,47,26,11|c38,24,17 r80,59,10,36|c56,37,23 r42,41,13,32|c47,62,22 r38,49,33,13|c72,33,24 r49,71,35,11|c44,46,23 r70,39,14,26|c47,35,24 r46,59,12,35|c71,34,25 r41,57,26,13|c35,40,15 r44,42,13,29|c52,66,26 r61,45,11,27|c43,48,33 r52,45,33,11|c70,46,15 r44,41,26,13|c58,65,27 r65,45,11,27|c66,42,22 r65,61,27,11|c48,43,25 r67,38,11,32|c44,39,27 r66,46,10,31|c61,36,26 r67,58,12,29|c35,56,24 r44,39,34,11|c45,42,17 r35,60,26,12|c60,46,20 r57,32,31,11|c51,47,23 r48,66,32,14|c69,40,18 r62,42,14,27|c70,52,16 r42,60,28,12|c39,71,25 r55,45,15,31|c42,62,23 r53,38,32,14|c38,40,15 r42,53,35,11|c54,64,15 r56,35,13,26|c80,58,15 r57,47,28,11|c40,77,15 r62,67,26,11|c45,48,20 r65,39,10,34|c38,34,20 r56,39,26,10|c41,54,15 r37,46,30,13|c51,46,17 r54,55,35,13|c62,49,22 r42,51,14,29|c31,44,18 r38,61,32,11|c48,53,28 r49,43,10,29|c32,33,19 r45,39,10,34|c53,62,21 r31,47,14,32|c43,52,17 r54,34,10,26|c52,34,17 r38,55,15,26|c61,32,19 r61,42,32,12|c55,60,26 r52,49,35,14|c38,61,18 r48,57,15,26|c53,61,19 r49,48,29,14|c39,36,25 r34,60,15,29|c35,51,25 r44,71,32,10|c57,52,26 r38,69,27,12|c60,44,23 r46,61,34,14|c34,44,27 r35,55,14,26|c55,57,16 r41,48,13,34|c46,26,19 r43,66,34,12|c46,51,21 r58,31,29,15|c67,46,15 r53,57,10,36|c46,49,22 r46,53,11,36|c64,60,27 r38,58,26,11|c62,45,22 r40,43,13,32|c55,58,22 r53,45,36,12|c40,34,19 r58,35,12,31|c53,76,19 r52,56,10,28|c39,61,21 r58,60,15,36|c34,48,16 r45,57,33,10|c56,37,17 r49,48,14,34|c37,48,21 r40,30,29,10|c44,40,26 r64,59,28,11|c41,41,24 r41,63,15,29|c72,68,22 r54,58,10,32|c53,32,21 r39,60,14,31|c46,38,17 r57,39,11,32|c64,50,18 r56,50,15,26|c53,58,30 r42,58,33,11|c28,49,17 r38,18,34,11|c34,30,23 r34,52,15,31|c57,55,24 r52,39,28,14|c60,37,24 r40,60,11,35",
  "triangle+rect":"t40,30,25,90 r56,34,13,26|t40,58,21,90 r52,44,13,32|t51,64,30,180 r30,48,26,15|t57,48,32,270 r54,69,34,11|t37,61,31,90 r49,39,36,11|t50,41,36,180 r53,49,31,10|t46,49,21,180 r59,40,35,11|t41,50,29,90 r63,48,29,10|t34,34,23,0 r46,38,12,30|t42,69,20,180 r38,60,33,14|t36,66,27,90 r63,47,33,14|t58,50,23,90 r51,70,35,15|t54,40,23,180 r37,43,12,34|t30,39,24,90 r65,28,29,15|t59,38,27,90 r60,56,26,12|t51,54,27,270 r58,49,14,33|t34,33,25,0 r56,77,31,14|t35,56,32,180 r54,59,13,26|t54,49,20,90 r57,66,28,15|t56,51,27,270 r51,68,32,15|t64,44,21,0 r64,48,26,10|t39,55,23,180 r57,51,14,26|t45,48,23,90 r40,48,10,33|t44,47,27,0 r46,55,34,14|t48,35,20,0 r49,43,35,12|t68,48,21,180 r40,60,29,14|t30,67,25,0 r32,47,27,12|t66,70,32,0 r59,33,11,27|t47,61,25,270 r40,43,30,12|t62,40,23,180 r20,56,11,36|t33,43,25,0 r63,52,33,14|t56,41,28,270 r46,59,35,11|t39,66,31,270 r53,37,11,30|t38,40,32,270 r46,63,27,14|t46,41,26,180 r63,46,11,27|t40,59,23,0 r51,45,15,35|t46,55,23,180 r61,48,10,33|t46,45,25,180 r60,64,35,13|t43,47,22,270 r70,63,10,33|t59,50,21,0 r68,40,13,29|t37,73,22,270 r34,58,27,12|t62,42,27,270 r47,54,15,28|t37,56,28,0 r54,50,14,27|t66,48,22,180 r46,38,27,12|t28,36,22,180 r36,62,14,29|t37,45,26,0 r54,61,14,33|t39,41,31,0 r64,61,30,15|t60,28,27,90 r50,59,11,34|t54,53,23,180 r46,45,31,11|t60,65,26,90 r52,45,13,27|t51,48,23,270 r61,42,14,32|t55,39,32,180 r62,62,11,28|t58,53,24,0 r42,41,14,32|t27,42,21,180 r41,36,10,27|t35,40,23,180 r70,53,11,35|t51,55,23,180 r51,49,27,11|t38,35,21,270 r54,59,15,26|t53,59,28,90 r60,43,30,14|t44,46,26,270 r53,60,31,12|t65,63,30,180 r63,48,33,13|t41,51,23,180 r54,43,36,13|t32,45,26,90 r49,52,13,32|t53,60,23,270 r37,41,32,13|t40,32,30,180 r53,56,14,35|t48,51,24,180 r60,48,36,13|t48,39,20,180 r42,57,28,14|t37,58,20,180 r47,41,11,28|t31,52,21,90 r42,66,34,15|t62,57,26,0 r46,58,14,29|t37,52,28,270 r61,36,34,13|t43,63,20,180 r52,52,36,14|t64,70,29,270 r42,69,30,12|t58,39,26,270 r51,59,29,12|t38,42,20,180 r41,37,32,10|t42,42,21,270 r39,59,34,15|t67,65,29,90 r42,48,33,13|t64,46,30,270 r43,48,14,29|t71,36,20,180 r30,63,14,28|t34,38,30,90 r59,59,36,13|t31,48,29,90 r54,44,14,31|t67,35,25,90 r57,56,15,29|t65,67,24,0 r48,50,33,12|t63,46,30,90 r50,68,12,27|t50,49,31,0 r49,44,11,33|t64,65,32,0 r63,42,12,33|t44,58,20,180 r39,48,29,12|t65,46,23,90 r59,45,10,32|t59,41,22,180 r40,57,33,13|t51,64,25,90 r43,40,10,26|t37,42,32,180 r45,67,32,13|t30,51,28,0 r44,28,27,15|t45,44,25,0 r61,41,13,32|t50,46,25,0 r65,44,12,34|t56,54,37,270 r49,54,10,28|t37,67,32,0 r36,62,11,32|t57,50,22,180 r39,65,26,14|t50,43,32,0 r52,54,35,13|t64,62,22,180 r57,33,27,13|t54,64,30,270 r63,39,28,14|t40,46,32,0 r61,58,33,10|t69,50,20,90 r57,61,35,14|t48,44,26,270 r42,62,32,10|t61,49,30,270 r37,57,32,13|t40,50,20,90 r55,54,10,34|t78,32,25,270 r36,67,28,14|t59,64,20,270 r43,44,13,33|t49,50,27,270 r64,50,13,36|t67,52,32,0 r49,41,15,35|t46,57,23,90 r45,44,33,13|t41,60,26,0 r45,40,27,14|t56,58,25,90 r52,49,15,35|t38,62,31,90 r59,55,31,14|t41,67,28,90 r37,59,15,36|t64,35,28,180 r53,59,28,14|t45,57,28,270 r56,59,11,34|t54,54,23,180 r46,47,35,12|t47,49,22,0 r49,54,30,10|t37,36,25,180 r55,43,14,36|t49,55,21,0 r33,52,15,26|t45,45,39,0 r50,41,33,12",
  "circle+square+triangle":"c47,64,27 s49,37,13 t47,66,21,180|c32,69,17 s49,64,18 t60,43,24,270|c24,74,16 s38,35,19 t58,35,27,0|c51,60,27 s50,64,14 t39,43,29,180|c69,28,17 s72,63,14 t48,32,26,180|c66,70,25 s72,44,15 t52,28,22,0|c58,49,19 s59,69,13 t42,39,20,90|c56,37,19 s78,33,13 t42,44,23,180|c44,62,23 s56,47,18 t40,49,32,180|c58,40,24 s47,65,22 t62,55,31,0|c48,76,15 s38,66,14 t30,31,27,0|c54,36,27 s69,31,18 t38,55,27,270|c66,60,24 s46,68,17 t54,22,20,90|c69,30,17 s71,74,13 t52,64,25,90|c71,26,15 s42,60,17 t29,42,32,90|c74,66,15 s21,37,17 t41,23,31,180|c56,59,15 s53,47,32 t56,47,23,180|c26,23,17 s66,28,18 t43,71,21,90|c71,24,20 s47,61,13 t30,52,24,90|c60,40,19 s36,23,17 t52,54,21,180|c39,40,19 s48,66,23 t68,69,28,270|c57,68,17 s70,25,14 t78,67,32,270|c50,31,16 s32,65,15 t36,21,25,180|c47,53,20 s37,29,20 t59,68,24,180|c44,31,24 s59,55,20 t43,31,20,270|c44,62,15 s66,45,22 t49,31,23,0|c46,41,22 s59,70,24 t22,32,20,90|c43,45,20 s67,46,20 t49,60,27,90|c42,68,15 s31,32,17 t52,50,31,90|c60,35,16 s55,59,23 t31,54,22,90|c42,49,34 s52,59,29 t42,55,23,90|c42,55,24 s52,35,18 t62,52,31,0|c30,44,19 s58,51,24 t65,75,25,0|c64,37,21 s64,70,13 t37,36,26,0|c40,72,24 s70,74,18 t19,57,23,90|c49,30,22 s46,76,17 t66,31,23,180|c54,29,24 s26,43,17 t28,75,21,180|c53,58,27 s76,69,15 t28,61,21,90|c28,48,23 s76,22,14 t50,64,21,90|c65,68,21 s33,57,23 t26,28,22,180|c60,57,23 s79,76,16 t58,25,21,0|c37,37,26 s66,29,13 t37,59,25,0|c67,24,15 s53,24,13 t54,66,23,0|c56,66,24 s42,56,21 t26,33,24,180|c58,79,15 s52,29,14 t48,74,23,0|c58,34,25 s37,37,18 t19,73,21,90|c66,58,17 s47,61,16 t53,45,32,90|c71,71,17 s60,47,23 t39,66,20,270|c76,31,15 s55,57,24 t27,66,26,180|c36,64,19 s52,41,17 t67,39,29,270|c40,53,26 s62,69,23 t63,67,20,270|c51,69,22 s31,26,15 t46,44,26,180|c34,32,16 s70,25,17 t40,69,23,270|c28,71,24 s72,75,13 t50,34,21,180|c37,29,18 s41,71,14 t53,32,29,270|c54,70,23 s30,60,18 t65,46,26,90|c27,36,20 s72,28,14 t68,42,24,0|c70,59,18 s68,33,21 t42,38,21,180|c64,71,16 s31,46,14 t50,55,31,180|c68,59,19 s63,37,20 t42,33,21,180|c55,67,26 s55,67,15 t57,44,29,180|c48,43,34 s56,51,29 t55,48,21,270|c51,77,15 s33,29,14 t73,41,20,180|c67,43,18 s46,49,15 t31,57,22,0|c33,65,16 s70,61,16 t61,44,22,180|c40,39,25 s34,59,13 t58,31,23,270|c27,32,16 s67,67,20 t52,56,27,270|c62,31,15 s51,68,16 t66,51,31,270|c37,47,27 s58,35,13 t59,62,21,180|c76,67,15 s26,59,19 t75,30,24,0|c58,40,25 s49,80,16 t29,32,28,0|c66,69,25 s41,67,14 t70,40,24,180|c59,75,20 s36,24,18 t70,69,25,270|c59,62,17 s55,38,24 t30,33,30,180|c61,71,15 s23,62,15 t35,44,29,180|c45,53,27 s62,58,17 t45,53,23,90|c65,75,15 s79,71,13 t59,39,22,90|c75,69,15 s75,52,14 t30,53,26,270|c61,58,17 s50,43,16 t39,28,21,180|c56,71,23 s56,31,13 t36,67,24,90|c37,28,18 s66,27,21 t33,70,22,180|c50,27,22 s63,71,18 t45,60,27,0|c49,43,35 s58,40,15 t48,47,24,180|c70,37,18 s31,49,22 t43,66,29,0|c58,68,18 s78,35,13 t25,42,20,90|c51,48,16 s48,59,31 t56,60,30,270|c33,68,18 s33,47,22 t71,40,31,270|c38,48,22 s26,38,16 t75,64,24,0|c57,70,22 s46,43,24 t69,31,25,270|c54,75,17 s83,33,13 t72,75,22,270|c41,67,21 s64,65,14 t37,43,24,180|c50,51,17 s59,51,32 t60,57,31,0|c41,70,21 s45,41,23 t69,27,26,90|c45,46,21 s55,62,14 t29,38,22,90|c49,43,34 s38,51,31 t42,49,20,0|c39,33,17 s64,70,18 t45,48,31,270|c42,33,25 s50,55,23 t42,57,20,90|c63,67,25 s60,41,23 t60,36,22,180|c33,38,22 s20,24,15 t67,66,32,270|c23,66,17 s44,56,23 t68,72,23,0|c75,51,16 s72,31,14 t44,61,20,270|c48,53,36 s51,50,14 t61,61,20,180|c46,29,15 s42,59,17 t59,61,25,180|c50,34,24 s68,43,15 t39,55,21,270|c45,70,15 s47,67,23 t51,43,31,180|c66,32,27 s43,60,24 t64,63,31,270|c47,74,21 s29,29,21 t57,53,29,180|c53,72,21 s59,52,22 t72,30,29,270|c65,25,17 s66,69,16 t34,71,26,270|c29,37,22 s40,54,14 t67,32,20,180|c57,41,23 s68,70,23 t41,24,22,90|c41,63,19 s62,55,14 t66,34,21,180|c43,52,16 s54,60,32 t53,61,24,180|c50,40,26 s61,61,21 t40,61,31,0|c30,66,20 s56,58,23 t79,59,24,270|c50,54,25 s40,66,19 t55,28,21,270|c62,67,25 s34,56,13 t70,35,29,180|c54,52,25 s42,72,15 t63,27,24,180|c49,67,22 s73,65,18 t34,46,30,180|c43,38,16 s67,73,16 t24,41,23,90|c65,59,22 s56,32,20 t50,49,30,0|c81,74,15 s41,65,15 t34,80,22,0|c59,38,17 s74,57,16 t39,78,24,0|c65,49,27 s37,55,20 t56,65,30,270|c32,39,17 s47,53,15 t62,66,22,270|c56,41,20 s60,66,19 t45,47,28,180|c35,62,16 s19,45,15 t69,44,20,270|c50,45,22 s66,30,18 t32,33,21,270|c65,65,26 s20,52,13 t63,34,31,270|c31,54,23 s53,73,18 t43,38,23,0|c54,32,21 s34,56,24 t56,56,29,270|c56,64,27 s70,77,17 t67,39,22,0|c40,72,15 s32,36,18 t63,41,32,270|c52,79,15 s36,33,22 t67,31,29,180|c28,35,23 s45,53,22 t71,72,21,180|c63,31,21 s26,56,14 t63,73,24,90|c40,41,18 s51,64,24 t58,42,29,90|c26,35,19 s47,41,21 t72,56,30,270|c40,47,15 s63,42,18 t67,63,25,0|c63,47,24 s45,72,22 t47,44,31,90|c58,53,15 s60,73,21 t34,26,22,90|c64,43,22 s41,50,17 t34,66,24,0|c63,33,15 s47,43,16 t41,63,20,0|c56,32,19 s62,50,18 t37,62,23,90|c20,27,16 s29,58,16 t54,44,32,0|c70,37,17 s63,52,17 t50,66,24,90|c31,61,26 s57,38,24 t58,64,31,0|c24,70,16 s75,70,14 t35,29,23,270|c34,52,17 s73,25,19 t60,71,24,0|c67,58,22 s64,36,16 t54,54,30,0|c34,63,20 s74,68,16 t29,47,24,180|c42,48,19 s67,51,22 t51,65,27,270|c50,42,18 s43,66,22 t69,68,22,270|c42,52,22 s57,65,20 t63,43,31,90|c55,61,24 s44,77,14 t30,42,27,0|c76,40,20 s67,60,24 t38,60,21,0|c71,27,22 s46,34,18 t43,63,32,0|c44,63,17 s44,62,21 t34,39,26,180|c71,40,22 s62,56,24 t40,60,31,180|c60,54,23 s70,37,13 t42,34,21,270|c61,41,22 s35,62,20 t77,26,21,270|c26,48,21 s36,74,17 t76,65,20,90|c29,45,23 s48,69,19 t68,62,21,0|c22,31,18 s27,79,15 t40,42,29,0|c41,40,35 s51,49,32 t47,45,20,270|c65,30,16 s57,81,13 t70,74,23,0|c52,41,15 s43,44,32 t42,49,31,0|c71,32,15 s49,37,19 t40,55,23,270|c36,50,22 s74,21,16 t63,55,23,180|c65,41,25 s48,61,17 t40,45,30,180|c43,62,24 s55,19,14 t66,59,20,0|c36,45,23 s56,50,23 t33,68,28,90|c50,36,24 s68,48,19 t47,56,32,0|c66,42,20 s49,62,21 t43,39,29,270|c32,60,18 s59,38,23 t60,36,20,180|c31,69,26 s50,59,22 t71,39,20,0|c56,59,27 s40,25,18 t36,60,25,180|c36,72,20 s63,61,22 t53,35,21,180|c46,51,25 s57,63,20 t38,33,28,270|c32,69,23 s54,67,17 t47,25,22,270|c62,29,25 s41,52,24 t49,52,20,270|c78,31,16 s40,27,15 t38,56,30,0|c59,58,19 s58,60,24 t40,43,32,0|c72,65,20 s25,36,15 t37,74,20,0|c41,38,21 s54,27,16 t30,71,25,180|c46,58,19 s27,59,13 t62,40,30,90|c47,57,15 s37,70,15 t27,31,28,90|c37,30,23 s45,76,19 t49,55,28,90|c51,32,23 s70,78,13 t26,72,25,90|c48,49,15 s58,52,32 t58,56,20,90|c58,48,27 s42,71,14 t57,27,26,90|c48,67,22 s66,54,20 t45,45,29,90|c66,35,27 s79,57,14 t36,41,25,180|c49,32,21 s36,76,19 t57,54,26,90|c47,42,17 s52,67,20 t33,51,24,270|c50,45,25 s74,24,17 t64,70,22,180|c68,67,27 s53,24,13 t54,41,21,0|c72,71,20 s18,70,13 t72,43,27,270|c37,75,20 s67,28,14 t37,53,26,90|c67,28,21 s33,79,15 t48,39,27,270|c68,54,25 s35,34,24 t45,61,32,180|c69,47,18 s32,29,15 t55,33,25,180|c50,36,17 s52,73,13 t42,28,22,0|c33,45,19 s30,26,14 t38,69,24,90|c65,62,19 s24,39,18 t43,52,31,0|c48,33,15 s38,76,18 t33,32,26,90|c27,68,22 s67,62,15 t33,41,28,270|c43,68,26 s66,58,21 t50,42,30,270|c33,30,23 s38,56,21 t34,77,20,90|c62,42,23 s42,55,19 t44,40,31,90|c43,62,15 s51,76,16 t62,36,24,270|c47,46,22 s29,67,22 t58,64,32,0|c47,67,25 s57,41,18 t32,47,31,180|c50,48,20 s36,69,23 t35,41,30,90|c56,57,31 s46,50,28 t50,53,20,180|c74,36,16 s30,49,16 t52,33,28,0|c22,57,16 s67,43,18 t25,72,23,0|c25,70,18 s25,29,13 t75,47,23,270|c37,51,24 s66,50,24 t48,65,31,180|c56,56,25 s58,56,13 t52,36,31,90|c41,71,18 s41,45,19 t66,40,32,270|c40,65,19 s64,57,17 t61,39,21,270|c54,68,24 s71,34,22 t74,72,23,180|c42,31,17 s50,23,15 t70,67,29,270|c49,78,15 s29,74,18 t66,46,22,180|c29,41,20 s47,63,18 t69,61,24,270|c62,46,19 s24,56,20 t75,60,21,90|c29,44,18 s73,58,18 t50,45,32,90|c68,63,17 s54,51,14 t43,34,32,90|c45,57,24 s21,40,15 t68,52,31,180|c33,70,19 s30,27,18 t72,42,21,270|c44,71,21 s58,33,13 t24,68,28,90|c30,59,18 s77,70,16 t57,53,30,0|c43,33,25 s67,57,24 t65,35,32,180|c64,42,23 s44,62,21 t64,62,30,270|c49,42,26 s72,26,13 t32,70,27,0|c30,32,21 s75,35,15 t67,65,21,180|c39,75,20 s70,34,13 t38,27,23,270|c73,40,18 s60,51,17 t51,70,24,0|c66,23,17 s63,61,14 t38,63,31,90|c50,24,20 s30,69,14 t71,69,24,0|c62,59,15 s60,60,23 t53,34,30,270|c77,31,18 s29,28,17 t58,65,20,180|c60,30,20 s73,46,18 t34,67,20,90|c45,53,26 s72,65,17 t30,29,26,180|c75,63,17 s71,25,16 t31,60,26,0|c51,56,15 s54,53,23 t48,33,27,180|c54,61,26 s54,57,13 t34,47,23,0|c62,38,22 s21,39,13 t38,42,25,180|c76,52,18 s29,42,15 t61,55,26,90|c60,26,16 s45,48,22 t51,69,25,90|c30,33,17 s19,39,15 t65,48,30,0|c58,47,21 s34,45,22 t47,57,32,180|c39,57,17 s23,38,17 t65,67,31,270|c57,55,16 s43,43,13 t71,62,24,0|c63,43,26 s71,22,17 t46,67,24,270|c25,60,19 s74,52,17 t30,45,24,90|c55,72,22 s36,52,17 t54,50,26,270|c29,29,25 s73,47,15 t54,59,32,180|c52,75,18 s23,64,13 t64,62,21,90",
  "circle+triangle+rect":"c55,33,18 t61,76,21,90 r32,51,15,35|c78,55,17 t39,56,26,0 r70,72,26,13|c46,60,26 t22,58,27,90 r67,58,10,30|c76,52,20 t32,32,24,0 r52,70,33,11|c32,65,27 t66,30,26,180 r61,50,12,28|c79,49,15 t39,43,23,270 r51,57,27,13|c34,33,22 t33,57,27,270 r74,52,12,26|c40,41,17 t69,63,25,0 r53,50,11,36|c69,31,23 t68,51,31,0 r51,37,14,33|c48,58,24 t30,65,28,180 r53,34,34,11|c33,41,15 t62,55,21,0 r46,40,14,36|c79,24,17 t63,55,23,90 r67,65,26,13|c68,48,19 t42,41,24,0 r51,45,15,34|c44,66,19 t53,50,29,270 r61,69,14,26|c47,46,22 t53,66,27,0 r65,44,13,31|c45,64,26 t38,47,29,270 r49,21,36,14|c54,51,15 t37,48,23,90 r52,83,36,10|c69,49,21 t55,58,26,90 r22,52,14,29|c48,29,17 t35,70,22,0 r66,42,11,27|c65,58,16 t52,27,24,90 r49,42,27,15|c71,40,16 t31,69,20,0 r59,75,26,13|c34,58,17 t55,63,32,0 r73,64,15,29|c57,58,23 t64,33,23,90 r57,74,36,14|c46,66,20 t40,45,23,180 r75,50,11,32|c42,35,22 t41,55,32,90 r55,75,34,12|c63,40,17 t29,44,20,0 r44,55,13,28|c32,31,15 t52,66,22,0 r67,62,12,32|c49,56,19 t26,24,21,90 r66,59,14,33|c36,30,18 t61,43,30,180 r72,58,14,26|c35,69,24 t67,62,25,0 r57,19,28,14|c59,57,19 t39,31,21,90 r47,60,15,27|c61,49,19 t32,66,22,0 r50,65,15,30|c67,71,16 t18,50,21,90 r36,34,13,27|c73,48,23 t54,31,20,0 r58,74,28,13|c36,66,15 t65,57,23,180 r51,59,14,30|c35,39,16 t62,64,24,0 r52,49,26,14|c49,72,21 t68,33,24,180 r60,55,30,14|c46,40,22 t28,47,25,90 r37,61,26,15|c33,69,17 t28,21,24,180 r68,30,15,26|c37,38,15 t64,54,21,0 r52,49,15,33|c51,35,25 t28,51,24,180 r68,53,11,26|c53,37,20 t35,52,28,270 r42,47,15,34|c44,52,17 t24,56,27,90 r75,58,11,34|c74,76,19 t39,38,30,270 r56,56,13,26|c56,56,17 t43,69,21,180 r40,39,33,13|c45,47,21 t35,31,26,0 r45,69,26,13|c52,72,18 t56,39,20,0 r73,58,14,29|c48,67,16 t25,44,23,90 r50,80,30,10|c60,61,21 t35,63,32,180 r57,44,34,14|c60,29,25 t55,54,32,90 r40,72,28,15|c59,57,18 t71,41,21,90 r42,57,15,27|c66,77,18 t37,40,23,0 r50,60,12,29|c46,55,26 t28,36,22,270 r52,80,26,10|c33,39,23 t58,43,26,180 r58,31,33,10|c66,56,18 t28,65,20,270 r54,51,13,34|c70,50,17 t47,49,25,0 r26,67,14,26|c48,71,15 t73,38,24,180 r39,53,34,15|c43,38,17 t42,52,23,270 r71,53,12,31|c62,55,15 t44,58,31,270 r44,41,29,14|c63,76,15 t35,33,21,180 r24,55,12,28|c45,30,18 t32,82,21,0 r50,67,32,15|c37,28,15 t65,56,25,0 r59,63,36,11|c59,29,18 t76,36,20,180 r37,34,14,29|c74,28,17 t40,52,28,90 r64,38,31,13|c79,64,15 t39,37,25,270 r32,23,27,11|c60,55,27 t39,45,23,270 r68,31,11,26|c73,44,19 t66,68,26,270 r25,37,10,33|c62,63,17 t28,27,23,0 r63,35,11,29|c53,58,22 t33,45,28,0 r42,79,36,11|c55,43,27 t34,57,27,270 r63,64,12,29|c23,31,18 t46,71,22,180 r42,66,33,11|c81,44,15 t55,50,32,90 r47,73,27,12|c28,52,23 t66,68,25,0 r51,59,10,27|c37,64,17 t70,66,25,90 r24,48,11,30|c51,58,24 t42,37,24,0 r33,75,28,14|c31,34,22 t72,76,26,0 r29,51,14,26|c62,32,18 t43,35,21,180 r48,75,36,11|c65,29,19 t65,50,22,270 r28,52,10,27|c25,31,21 t29,61,29,90 r72,42,11,28|c56,22,16 t73,69,20,270 r55,58,33,10|c29,40,15 t67,28,27,180 r59,50,27,15|c47,54,27 t66,72,21,90 r27,39,12,34|c46,33,18 t27,30,20,90 r68,55,15,29|c61,66,25 t33,68,21,0 r67,44,13,28|c32,47,26 t31,70,23,90 r42,28,30,13|c79,32,16 t31,32,27,0 r71,60,13,33|c54,50,35 t49,52,20,270 r43,41,33,13|c54,69,17 t67,60,24,90 r55,23,31,12|c54,58,20 t66,42,23,90 r41,39,10,32|c77,58,18 t29,53,22,90 r44,70,34,15|c49,59,18 t34,41,22,270 r61,61,12,32|c43,32,15 t69,72,31,0 r37,68,33,13|c65,64,26 t37,26,24,90 r34,71,29,10|c63,58,15 t73,68,20,90 r54,22,26,12|c35,55,18 t37,39,24,90 r63,69,26,11|c69,68,18 t43,31,27,0 r41,82,26,11|c56,52,22 t55,27,22,270 r51,75,28,13|c45,52,36 t45,57,20,90 r57,45,32,13|c58,65,19 t56,36,23,0 r58,46,34,14|c62,38,22 t66,63,25,0 r29,62,12,28|c46,51,21 t58,62,30,90 r23,43,13,27|c75,39,15 t40,25,21,270 r27,41,11,34|c36,31,21 t68,67,29,0 r63,42,32,14|c72,43,15 t44,64,29,0 r61,54,14,30|c32,51,27 t22,74,20,180 r45,32,30,15|c30,56,26 t71,26,22,0 r58,73,35,13|c44,73,20 t55,26,21,270 r40,73,36,10|c56,55,22 t36,57,31,0 r78,39,12,26|c66,44,23 t66,24,21,270 r19,56,15,29|c68,45,18 t24,66,30,90 r50,79,29,11|c71,74,20 t47,62,30,0 r56,36,30,13|c34,27,22 t70,73,22,180 r62,42,32,15|c33,75,17 t71,26,20,90 r42,47,13,33|c49,34,26 t39,50,32,270 r69,49,10,33|c62,32,27 t55,52,32,0 r38,57,15,35|c44,33,27 t51,62,29,270 r61,83,30,10|c47,53,27 t65,69,22,90 r53,31,28,15|c24,70,16 t24,36,23,0 r74,57,11,26|c42,67,22 t32,46,23,270 r62,39,14,27|c44,58,27 t45,57,21,90 r61,40,15,34|c38,42,27 t67,32,25,0 r60,63,32,14|c48,46,22 t52,71,23,270 r42,24,32,11|c35,50,19 t61,26,25,180 r27,58,15,32|c57,36,21 t38,67,23,90 r66,60,27,14|c37,46,25 t48,24,20,180 r36,66,30,10|c58,73,19 t38,36,22,180 r72,66,12,29|c35,57,16 t76,62,21,0 r43,48,35,15|c44,57,17 t57,49,22,90 r29,36,11,27|c41,49,26 t62,61,31,270 r45,69,28,11|c23,70,17 t37,67,20,270 r52,28,34,15|c43,46,25 t68,35,24,180 r59,41,15,32|c35,27,20 t70,51,28,0 r54,44,13,31|c36,53,19 t64,72,22,0 r58,23,27,13|c31,56,21 t48,57,27,270 r44,41,28,14|c34,49,15 t51,39,26,0 r73,55,14,31|c54,54,25 t31,53,21,180 r66,80,26,12|c61,29,15 t66,54,25,0 r28,62,12,31|c46,32,23 t58,43,27,90 r25,59,14,30|c44,50,36 t50,49,26,180 r57,40,34,13|c30,59,20 t74,36,29,270 r51,57,13,30|c48,61,23 t73,24,26,180 r31,58,11,32|c44,62,19 t62,46,22,90 r32,49,11,36|c32,48,15 t61,68,23,270 r45,55,15,27|c58,52,16 t25,61,20,270 r39,32,15,28|c39,63,20 t57,64,30,180 r39,52,28,13|c56,56,19 t57,42,25,180 r44,46,13,36|c38,68,27 t33,34,26,270 r70,57,15,34|c43,33,20 t58,51,27,90 r29,42,10,26|c42,52,33 t41,62,20,270 r48,63,11,32|c41,60,18 t28,50,23,270 r69,37,11,32|c25,29,21 t30,60,22,180 r45,78,31,14|c76,78,17 t69,42,21,90 r52,28,31,12|c76,52,15 t35,36,22,270 r63,54,11,27|c46,38,26 t35,55,27,270 r52,55,14,27|c39,60,25 t67,67,27,90 r42,21,32,11|c48,57,25 t29,51,32,90 r49,34,29,15|c38,63,20 t70,37,28,180 r52,50,10,32|c64,44,21 t67,63,22,0 r25,51,11,34|c69,45,17 t35,63,31,0 r55,53,14,30|c33,27,21 t69,53,32,270 r47,70,31,14|c74,38,17 t26,44,24,0 r39,45,14,36|c71,63,15 t42,45,23,90 r57,67,12,27|c25,73,15 t62,38,20,180 r53,57,30,15|c33,45,17 t30,29,29,180 r66,50,10,31|c57,40,16 t32,70,24,90 r44,28,36,10|c38,60,15 t27,27,25,90 r71,40,11,34|c71,37,15 t40,56,22,0 r55,50,13,33|c35,22,17 t52,66,24,270 r56,42,15,28|c28,59,17 t74,30,23,180 r36,62,12,33|c39,33,17 t69,69,24,270 r49,60,14,27|c41,44,26 t67,54,27,90 r62,51,15,31|c60,52,24 t41,48,27,90 r52,34,35,14|c64,32,20 t42,34,28,180 r49,58,15,26|c50,38,25 t67,46,31,180 r36,37,26,13|c66,76,17 t53,66,24,270 r28,56,15,32|c29,57,25 t43,38,20,90 r55,81,28,13|c53,49,24 t59,69,28,90 r28,51,13,33|c59,29,16 t70,72,27,270 r24,63,14,32|c58,21,15 t39,61,31,90 r25,59,11,32|c33,59,16 t64,76,23,0 r69,28,27,12|c42,39,18 t60,36,31,90 r56,53,31,13|c45,72,19 t35,52,21,180 r59,22,26,15|c50,66,16 t35,36,30,0 r40,53,35,14|c45,64,17 t31,30,22,0 r73,42,12,27|c39,38,19 t57,56,31,0 r77,52,15,26|c61,60,19 t37,35,21,180 r57,51,31,15|c57,26,15 t52,40,23,0 r58,68,28,12|c57,36,25 t32,43,26,180 r73,60,12,32|c69,54,15 t40,36,21,270 r42,52,26,15|c44,25,18 t68,27,23,270 r26,39,15,28|c68,61,17 t68,47,30,0 r51,44,15,30|c70,31,19 t40,62,29,0 r58,58,13,28|c62,38,24 t40,35,31,90 r41,50,34,15|c69,63,25 t50,65,26,180 r61,38,27,11|c27,21,15 t44,61,30,180 r64,52,13,30|c70,30,16 t52,30,21,90 r45,75,29,12|c30,32,23 t46,33,31,270 r48,48,32,15|c71,74,19 t30,71,20,0 r25,39,10,30|c47,27,23 t72,71,20,180 r28,47,13,30|c49,37,17 t80,61,28,270 r32,58,11,30|c42,60,22 t72,30,24,180 r60,58,14,28|c78,62,16 t69,45,24,270 r54,29,30,11|c55,72,16 t40,28,22,270 r35,62,27,10|c57,65,20 t35,62,26,180 r58,47,34,12|c65,72,20 t51,30,26,0 r41,59,29,12|c46,32,17 t68,63,32,270 r35,65,30,11|c65,71,15 t29,33,27,90 r73,57,11,35|c51,60,27 t68,43,26,0 r26,51,11,36|c49,65,18 t45,51,25,270 r57,34,29,10|c72,75,15 t76,25,21,0 r48,68,28,15|c29,38,23 t53,76,25,0 r67,54,10,27|c29,35,18 t42,50,24,90 r46,67,34,11|c40,66,23 t70,38,21,270 r25,50,15,31|c74,39,17 t34,31,28,180 r21,49,11,26|c39,71,18 t46,41,31,180 r41,30,36,10|c29,67,20 t47,66,20,180 r82,44,12,36|c35,46,18 t42,59,20,180 r62,34,34,10|c36,35,15 t32,49,24,270 r62,51,12,29|c36,68,22 t20,62,25,90 r59,31,28,11|c39,61,15 t50,66,31,0 r67,41,10,34|c33,71,22 t36,51,24,90 r77,58,13,30|c40,60,15 t63,28,23,180 r62,73,30,15|c37,64,21 t63,29,23,0 r63,64,29,11|c46,50,26 t75,36,25,270 r43,73,29,11|c47,48,26 t30,24,21,180 r71,57,11,35|c63,49,22 t31,37,27,0 r80,59,15,30|c30,60,17 t57,35,23,270 r42,47,12,33|c68,24,15 t69,69,22,180 r56,54,12,32|c27,43,21 t61,65,21,0 r75,66,13,27|c29,27,17 t41,66,23,0 r43,73,31,12|c67,44,26 t41,58,25,270 r45,53,14,34|c37,49,18 t55,38,30,180 r45,58,33,15|c66,71,24 t34,32,32,180 r53,24,27,15|c40,50,20 t39,36,23,90 r66,65,27,10|c66,43,23 t25,68,21,90 r41,56,12,33|c45,70,19 t69,40,26,180 r55,42,15,30|c60,24,15 t30,73,21,0 r40,57,32,12|c55,60,18 t55,41,26,90 r51,52,36,15|c62,42,18 t58,62,30,0 r44,41,15,26|c52,33,18 t66,55,27,180 r58,42,35,15|c53,55,26 t28,67,25,0 r77,57,13,32|c72,36,15 t52,68,30,90 r22,32,10,27|c66,55,20 t21,34,31,90 r59,44,32,15|c52,60,27 t36,48,26,270 r65,62,30,12|c59,52,17 t39,33,27,0 r37,63,31,11|c56,51,19 t45,31,23,270 r72,59,12,36|c73,75,17 t50,30,20,180 r32,72,26,12|c25,75,20 t38,57,25,0 r59,35,35,12|c64,41,23 t43,72,22,90 r54,61,27,12|c41,51,21 t42,32,30,180 r55,50,13,28|c65,33,27 t65,59,26,270 r36,55,31,15|c73,28,20 t39,63,21,0 r81,60,15,27|c58,49,22 t48,66,21,180 r55,37,34,15|c70,74,17 t26,53,24,0 r67,32,29,10|c73,75,18 t65,34,23,0 r37,66,31,15|c35,66,25 t71,37,25,180 r51,24,26,13|c43,50,20 t67,53,22,180 r29,47,14,34|c40,39,27 t33,56,26,0 r54,35,28,12|c35,73,17 t33,34,24,270 r70,43,10,35|c45,37,26 t46,58,28,0 r62,56,14,33",
  "circle+square+triangle+rect":"c63,70,12 s71,34,15 t33,49,23,270 r30,68,9,21|c73,76,15 s36,34,10 t65,26,17,90 r25,72,11,21|c77,70,16 s31,27,11 t29,58,19,180 r64,60,8,29|c77,68,17 s77,36,12 t77,23,19,180 r26,29,10,23|c68,54,13 s51,68,18 t72,27,17,0 r36,56,9,25|c55,46,15 s44,26,17 t24,34,23,180 r63,70,9,21|c62,72,22 s24,22,12 t26,64,21,270 r71,42,12,21|c29,26,14 s24,63,19 t43,28,21,270 r53,66,26,10|c75,69,14 s26,28,11 t30,41,17,0 r33,68,22,12|c46,31,12 s47,66,17 t77,25,16,90 r73,62,22,10|c29,73,19 s81,23,13 t48,25,19,180 r70,75,8,21|c19,73,15 s68,24,18 t70,67,24,180 r54,36,27,10|c71,29,12 s69,62,12 t20,30,18,0 r61,41,10,28|c68,63,18 s53,19,11 t74,37,16,270 r34,55,8,22|c25,41,16 s35,27,12 t56,60,18,90 r74,68,22,9|c25,46,21 s33,27,18 t77,30,19,0 r45,43,10,24|c27,30,20 s29,29,10 t57,42,17,0 r34,68,28,10|c48,34,18 s26,75,18 t72,78,20,0 r73,36,22,12|c29,35,22 s41,77,17 t70,43,16,270 r50,74,21,9|c28,63,12 s26,29,18 t67,35,20,0 r66,67,22,8|c28,32,14 s23,56,11 t64,58,18,270 r69,48,8,29|c69,38,14 s39,25,12 t28,42,22,270 r65,52,22,12|c66,69,12 s77,55,16 t28,33,22,270 r35,61,9,29|c60,71,12 s53,33,16 t25,55,16,0 r68,37,23,9|c70,53,18 s27,53,18 t72,36,22,180 r37,38,12,22|c44,69,16 s38,19,11 t46,31,26,270 r33,70,11,21|c36,27,15 s83,34,10 t75,59,21,180 r33,68,11,21|c77,62,13 s54,33,10 t37,71,17,270 r37,41,22,8|c64,41,18 s26,38,13 t29,77,17,180 r33,32,10,26|c28,66,18 s78,26,18 t51,60,23,0 r65,69,11,21|c64,73,13 s30,67,18 t65,26,20,90 r28,40,10,23|c30,79,13 s21,71,10 t51,56,17,180 r73,46,22,11|c59,44,13 s61,75,10 t30,79,17,180 r38,54,26,12|c28,32,17 s22,51,16 t73,33,26,0 r56,73,12,22|c27,71,18 s78,33,15 t29,33,19,270 r78,57,8,26|c74,76,14 s37,58,15 t78,60,18,180 r35,40,10,23|c54,77,16 s51,27,12 t61,32,18,180 r56,64,21,9|c30,53,14 s70,34,13 t59,75,16,0 r58,30,9,22|c49,24,18 s30,23,14 t71,26,20,270 r44,63,12,22|c51,69,14 s66,70,18 t77,35,20,0 r26,39,21,10|c54,42,15 s63,27,12 t73,72,23,270 r44,70,26,8|c72,76,18 s67,32,13 t36,71,17,180 r25,71,11,21|c42,34,17 s78,20,12 t69,63,17,180 r26,49,22,8|c70,59,18 s24,37,17 t64,43,16,0 r25,61,9,22|c35,27,22 s23,70,17 t61,55,16,0 r19,45,10,28|c42,80,14 s32,45,18 t68,32,17,0 r77,51,9,26|c24,28,13 s77,69,19 t25,39,24,180 r62,67,27,10|c30,72,14 s58,40,18 t38,28,25,90 r73,69,9,27|c36,56,19 s26,67,16 t68,67,17,90 r53,39,21,8|c73,73,12 s75,75,18 t35,76,20,0 r37,27,23,8|c50,74,16 s51,27,18 t51,28,16,0 r18,47,9,21|c72,26,18 s80,47,16 t34,50,17,270 r32,79,21,10|c29,29,16 s72,30,14 t28,73,19,180 r48,41,22,8|c72,46,18 s25,27,13 t69,32,22,270 r32,73,22,10|c54,25,18 s29,26,18 t26,64,18,180 r36,71,10,24|c79,26,14 s29,28,18 t29,72,21,180 r73,37,23,12|c65,22,15 s50,21,13 t48,59,16,90 r20,30,11,25|c72,41,13 s24,69,16 t35,33,19,0 r35,58,21,11|c71,66,13 s35,36,13 t25,49,20,180 r67,73,26,9|c26,29,18 s64,31,14 t26,73,19,90 r49,41,22,10|c32,37,18 s27,53,10 t70,72,25,0 r64,54,8,26|c29,40,19 s27,60,16 t75,30,19,0 r43,73,21,8|c40,68,22 s66,24,11 t77,28,19,180 r63,76,29,10|c26,34,18 s68,35,16 t72,76,18,180 r29,67,22,10|c45,78,12 s73,76,12 t20,75,16,180 r66,32,29,10|c38,75,15 s72,45,18 t55,30,22,180 r27,65,9,22|c59,79,13 s69,73,10 t23,68,19,270 r61,26,25,12|c24,41,17 s42,54,14 t70,77,24,0 r57,73,12,21|c23,30,19 s58,29,11 t70,22,22,180 r59,74,28,9|c72,67,14 s60,24,10 t30,33,17,0 r36,68,11,22|c29,71,17 s24,55,10 t61,34,23,270 r45,28,24,8|c32,56,17 s48,21,15 t78,71,20,270 r45,64,9,24|c63,31,19 s24,73,16 t33,58,25,90 r75,63,10,27|c41,78,17 s72,76,15 t64,34,20,270 r69,31,9,26|c72,28,18 s67,71,12 t33,71,17,0 r41,35,26,9|c70,56,14 s28,65,13 t35,29,23,90 r52,70,22,11|c33,62,19 s75,22,18 t68,70,25,90 r70,47,9,21|c65,31,16 s54,47,18 t36,52,17,0 r51,81,24,11|c32,26,15 s20,62,13 t65,61,17,90 r64,27,29,11|c46,32,14 s77,45,11 t33,69,23,0 r53,77,23,12|c76,35,14 s69,24,12 t77,64,20,180 r24,42,10,22|c71,26,21 s27,35,12 t69,50,23,0 r35,55,8,24|c31,50,14 s66,71,14 t72,37,17,90 r33,41,26,12|c29,30,14 s23,68,14 t58,75,16,180 r26,38,21,10|c37,36,14 s73,66,19 t71,34,17,0 r52,66,26,8|c27,64,20 s70,63,18 t58,29,19,0 r27,76,22,12|c26,69,15 s30,53,13 t73,22,18,270 r75,72,8,22|c58,68,13 s24,33,10 t63,35,17,270 r49,76,26,10|c72,77,14 s31,72,13 t49,37,16,180 r77,54,10,22|c18,68,13 s41,26,12 t68,70,18,0 r63,20,22,11|c66,66,14 s68,72,19 t33,66,16,270 r43,31,25,10|c35,39,14 s56,79,14 t70,46,17,0 r24,47,11,25|c26,77,16 s69,42,14 t67,79,17,270 r67,29,22,11|c21,45,16 s60,71,18 t62,19,25,180 r60,40,9,26|c39,70,18 s38,20,14 t67,33,22,90 r63,72,24,8|c59,65,14 s24,67,16 t71,59,16,270 r27,23,21,10|c52,60,21 s71,48,11 t35,30,17,90 r43,78,23,8|c27,35,22 s40,52,10 t71,62,18,180 r54,29,26,9|c29,74,18 s51,62,19 t70,54,25,270 r30,26,24,12|c79,61,14 s41,47,19 t77,23,18,180 r45,56,10,22|c71,75,14 s28,31,10 t75,27,21,270 r66,68,22,10|c36,61,16 s31,73,17 t64,36,22,180 r48,24,22,11|c29,30,16 s45,76,16 t79,32,26,270 r56,66,22,12|c65,61,18 s46,20,11 t59,27,23,0 r49,59,26,8|c60,74,18 s31,21,11 t34,33,24,270 r71,26,12,22|c21,21,12 s33,63,17 t71,60,16,270 r68,31,28,12|c79,58,13 s25,32,18 t67,47,19,0 r28,58,8,26|c34,37,13 s51,38,14 t65,36,16,180 r39,70,26,10|c58,21,15 s26,59,16 t73,62,18,270 r37,64,12,26|c71,26,18 s34,38,13 t32,54,25,0 r56,67,22,10|c75,45,17 s68,30,10 t37,26,22,180 r41,74,26,10|c20,41,16 s59,32,10 t53,70,21,180 r22,64,8,25|c44,77,18 s72,42,13 t28,68,20,270 r67,70,22,12|c79,60,16 s76,34,12 t28,67,26,90 r52,58,28,8|c25,67,14 s39,32,12 t74,55,18,90 r54,21,21,11|c60,44,12 s70,76,12 t33,31,19,270 r45,70,26,10|c72,71,14 s74,32,18 t26,34,18,180 r28,77,23,12|c55,73,13 s78,22,18 t33,28,21,270 r77,52,11,24|c30,41,15 s71,29,19 t67,73,17,270 r39,45,10,25|c67,52,20 s53,36,11 t51,71,24,270 r31,72,12,21|c28,74,12 s66,71,18 t22,38,16,180 r70,35,26,11|c27,41,14 s72,65,19 t33,69,19,180 r74,44,10,26|c34,73,18 s69,73,14 t21,43,21,90 r65,31,22,8|c60,59,14 s71,27,14 t31,37,22,270 r30,62,8,23|c29,51,12 s76,48,13 t66,76,17,180 r36,29,24,11|c47,60,22 s23,48,14 t66,61,21,270 r26,23,22,8|c52,25,17 s65,71,16 t75,32,22,270 r30,68,11,22|c59,62,14 s31,80,12 t80,29,21,270 r50,53,25,8|c32,72,15 s73,59,18 t76,42,19,270 r42,48,10,23"};
// SEEDS-END

// ---------- lessons & notes (deterministic figures: fixed seeds, no random transform → same on server and client) ----------
const fixedFig = (key, idx) => {
  const list = SEEDS[key].split('|');
  for (let k = 0; k < list.length; k++) {
    const e = analyse(seedShapes(list[(idx + k) % list.length]));
    if (e && e.comps.length >= 4 && e.minClr >= 6) return e;
  }
  return analyse(seedShapes(list[0]));
};
function lessonEx(key, idx, nd) {
  const e = fixedFig(key, idx);
  const multi = [...e.sigs].filter((m) => pc(m) >= 2), rest = [...e.sigs].filter((m) => pc(m) < 2);
  const S = [...multi, ...rest].slice(0, nd);
  return {
    q: `চিত্রে ${andJ(bitsOf(e.mask).map((b) => NM[b]))} আছে, ${nd === 1 ? 'একটি dot' : nd + 'টি dot'} বসানো। প্রতিটি dot-এর "শর্ত" লেখো।`,
    fig: one(withDots(e, S), 'dot situation example', 200),
    steps: [
      'প্রতিটি dot থেকে প্রতিটি shape-এর রেখা দেখো — dot সেই shape-এর ভিতরে না বাইরে।',
      ...S.map((m, i) => `${nd > 1 ? `Dot ${i + 1}` : 'Dot'}: ${dsc(m, e.mask)} → সংক্ষেপে ${short(m)}`),
      'এখন উত্তর-চিত্রে ঠিক এই region(গুলো) আছে কিনা খুঁজবে — আকার বা অবস্থান নয়, শুধু ভিতরে/বাইরের সম্পর্ক মিলতে হবে।',
    ],
  };
}
function numberedEx(key, idx) {
  const e = fixedFig(key, idx);
  const body = e.body + e.comps.map((c, i) => label(c.best[0], c.best[1], String(i + 1), { size: 12, accent: true })).join('');
  return {
    q: 'চিত্রে প্রতিটি বদ্ধ অংশে একটি সংখ্যা আছে। প্রতিটি সংখ্যা কোন কোন shape-এর ভিতরে?',
    fig: one(body, 'numbered regions example', 200),
    steps: [...e.comps.map((c, i) => `${i + 1}: ${short(c.sig)} (${pc(c.sig)}টি shape-এর ভিতরে)`).slice(0, 6), `মোট region = ${e.comps.length}; ঠিক দুটি shape-এর common = ${e.comps.filter((c) => pc(c.sig) === 2).length}টি`],
  };
}
const K2 = 'circle+square', K3 = 'circle+square+triangle', K3b = 'circle+triangle+rect', K4 = 'circle+square+triangle+rect';

const lessons = [
  {
    t: 'Dot situation কী — শূন্য থেকে', lvl: 1,
    points: [
      'প্রশ্নে একটি চিত্র (X) থাকে: কয়েকটি shape (বৃত্ত, বর্গ, ত্রিভুজ, আয়তক্ষেত্র) একটার উপর আরেকটা পড়ে আছে, আর কোনো কোনো জায়গায় dot বসানো।',
      'প্রশ্ন: কোন উত্তর-চিত্রে dot-গুলো "একই শর্তে" বসানো যায়?',
      '"শর্ত" মানে: dot-টি কোন কোন shape-এর ভিতরে আর কোনগুলোর বাইরে।',
      'shape-এর আকার, অবস্থান, ঘোরানো — কিছুই মিলতে হবে না। শুধু ভিতরে/বাইরের সম্পর্ক মিলতে হবে।',
      'কেন কাজ করে: প্রতিটি dot আসলে একটা set-সম্পর্ক — ভেন চিত্রের মতো। উত্তর-চিত্রে সেই region থাকলেই dot বসানো যায়।',
    ],
    exs: [lessonEx(K2, 0, 1)],
    drill: ['dot2', 'pickdot'],
  },
  {
    t: 'Region-এর নাম দেওয়া (labelling) পদ্ধতি', lvl: 1,
    points: [
      'প্রতিটি বদ্ধ অংশকে নাম দাও — সে যে যে shape-এর ভিতরে তাদের আদ্যক্ষর: C (circle), S (square), T (triangle), R (rectangle)।',
      'যেমন বৃত্ত ও ত্রিভুজের common অংশ, বর্গের বাইরে = "CT"।',
      'region থেকে চিত্রের বাইরে কাল্পনিক রেখা টানো — যে যে shape-এর সীমানা পেরোতে হয়, region সেগুলোর ভিতরে।',
      'একই নামের region দুই জায়গায় থাকতে পারে — গোনার প্রশ্নে দুটিকেই আলাদা গোনো।',
      'কেন কাজ করে: নাম দিলে চোখের বিভ্রান্তি চলে যায় — উত্তর-চিত্রে শুধু ওই নামের জায়গা খুঁজলেই হয়।',
    ],
    exs: [numberedEx(K3, 3)],
    drill: ['numin', 'numwhere', 'pickdot'],
  },
  {
    t: 'একটি dot — শর্ত মিলিয়ে অপশন বাদ', lvl: 1,
    points: [
      'ধাপ ১: (X)-এ dot-এর নাম লেখো (যেমন CS = বৃত্ত ও বর্গের common, ত্রিভুজের বাইরে)।',
      'ধাপ ২: প্রতিটি অপশনে শুধু ওই নামের region খোঁজো।',
      'ধাপ ৩: যে অপশনে নেই সেটা বাদ।',
      'ফাঁদ: "বাইরে" শর্ত ভুলে CST region দেখে CS মিলেছে ভাবা।',
      'কেন কাজ করে: একটি dot-এর জন্য শুধু একটা region দরকার, তাই প্রতিটি অপশন "আছে / নেই" দিয়ে পরীক্ষা হয়।',
    ],
    exs: [lessonEx(K3, 7, 1)],
    drill: ['dot2', 'dot3one'],
  },
  {
    t: 'দুটি বা তিনটি dot', lvl: 2,
    points: [
      'প্রতিটি dot-এর আলাদা নাম লেখো (Dot 1 = CT, Dot 2 = S …)।',
      'সঠিক অপশনে সবকটি নামের region একসাথে থাকতে হবে — একটা না থাকলেই বাদ।',
      'বেশি shape-এর common (দুর্লভ) dot দিয়ে আগে ছাঁকো।',
      'কেন কাজ করে: প্রতিটি dot একটা স্বাধীন শর্ত; সব শর্ত একসাথে সত্য (AND) হতে হবে।',
    ],
    exs: [lessonEx(K3, 11, 2)],
    drill: ['dot3two', 'pickdot2'],
  },
  {
    t: 'উল্টো প্রশ্ন ও region গোনা', lvl: 2,
    points: [
      'উল্টো প্রশ্ন ("বসানো যাবে না"): যে তিনটিতে সব region আছে সেগুলো বাদ; যেখানে একটি নেই সেটা উত্তর।',
      '"ঠিক দুটি shape-এর common" = নামে ঠিক 2 অক্ষর; "অন্তত দুটি" = 2 বা বেশি; "শুধু একটি" = 1 অক্ষর।',
      '"A-র ভিতরে কিন্তু B-র বাইরে" = নামে A আছে, B নেই।',
      'কেন কাজ করে: নাম লিখলে প্রতিটি region একবারই গোনা হয় — ছাড় বা দুবার গোনার ভুল হয় না।',
    ],
    exs: [numberedEx(K3b, 5)],
    drill: ['nodot', 'cnt2', 'cntq', 'numexact'],
  },
  {
    t: 'চার shape ও সংখ্যাভিত্তিক প্রশ্ন', lvl: 3,
    points: [
      'চারটি shape-এ region অনেক — নাম দেওয়ার পদ্ধতি ছাড়া ভুল হবেই।',
      'সংখ্যার যোগফল: "বাইরে" শর্তের shape-এর ভিতরের সংখ্যা আগে কেটে দাও, বাকি শর্ত-মেলানো সংখ্যা যোগ করো।',
      'কেন কাজ করে: যত বেশি shape-এর common, region তত দুর্লভ — সেটা দিয়ে শুরু করলে দ্রুত বাদ পড়ে।',
    ],
    exs: [lessonEx(K4, 2, 2), numberedEx(K4, 5)],
    drill: ['dot3three', 'dot4', 'numsum', 'cnt4'],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3,
    points: [
      'প্রথম 5 সেকেন্ডে (X)-এর প্রতিটি dot-এর নাম লেখো (CS, T, CST …)।',
      'সবচেয়ে বেশি অক্ষরের নাম দিয়ে অপশন ছাঁকো।',
      'আকার/অবস্থান উপেক্ষা করো।',
      'উল্টো প্রশ্নে "নেই" খোঁজো।',
      'গোনার প্রশ্নে একই নামের আলাদা টুকরো দুটোই গোনো।',
    ],
    exs: [lessonEx(K3b, 9, 3)],
    drill: ['dot3three', 'nodot', 'dot4'],
  },
];

const pat = (name, identify, method, ex, types, o = {}) => ({ name, identify, method, ex, types, ...o });
const notes = {
  concept: [
    'Dot situation = shape-গুলোর ভিতরে/বাইরে সম্পর্ক মেলানো।',
    'প্রতিটি dot-এর "শর্ত" = সে কোন shape-এর ভিতরে আর কোনগুলোর বাইরে।',
    'উত্তর-চিত্রে সেই region থাকলেই dot বসানো যায় — আকার, অবস্থান, ঘোরানো অপ্রাসঙ্গিক।',
    'region-এর নাম দাও: যে shape-এর ভিতরে তাদের আদ্যক্ষর (C, S, T, R)।',
    'একাধিক dot = সব শর্ত একসাথে (AND)।',
    'একই নামের region একাধিক টুকরো হতে পারে — গোনার সময় আলাদা গোনো।',
  ],
  patterns: [
    pat('দুটি shape, একটি dot', 'দুটি overlap shape, একটি dot', ['dot-এর নাম লেখো', 'প্রতিটি অপশনে ওই region খোঁজো', 'না থাকলে বাদ'], lessonEx(K2, 0, 1), ['dot2'], { trap: 'শুধু-C আর CS গুলিয়ে ফেলা' }),
    pat('তিনটি shape, একটি dot', 'তিনটি shape, একটি dot', ['নাম লেখো', '"বাইরে" শর্তও মেলাও', 'অপশন ছাঁকো'], lessonEx(K3, 7, 1), ['dot3one'], { trap: 'CST region দেখে CS শর্ত মিলেছে ভাবা' }),
    pat('তিনটি shape, দুটি dot', 'দুটি dot, দুটি শর্ত', ['দুই dot-এর নাম লেখো', 'দুর্লভটি দিয়ে আগে ছাঁকো', 'দ্বিতীয় শর্ত মেলাও'], lessonEx(K3, 11, 2), ['dot3two']),
    pat('তিনটি shape, তিনটি dot', 'তিনটি dot', ['তিনটি নাম লেখো', 'বেশি অক্ষরের নাম দিয়ে শুরু', 'সব মিললে উত্তর'], lessonEx(K3b, 9, 3), ['dot3three']),
    pat('চারটি shape', 'বৃত্ত, বর্গ, ত্রিভুজ ও আয়তক্ষেত্র একসাথে', ['নাম 4 অক্ষর পর্যন্ত (CSTR)', 'দুর্লভ region আগে', 'অপশন ছাঁকো'], lessonEx(K4, 2, 2), ['dot4'], { trap: 'আয়তক্ষেত্র আর বর্গ গুলিয়ে ফেলা' }),
    pat('উল্টো প্রশ্ন', '"cannot be placed"', ['শর্ত লেখো', 'সব region আছে এমন অপশন বাদ', 'একটি নেই এমনটা উত্তর'], lessonEx(K3, 4, 2), ['nodot'], { trap: 'স্বাভাবিক প্রশ্নের মতো উত্তর বেছে ফেলা' }),
    pat('শর্ত দেওয়া — কোন চিত্রে dot ঠিক', 'প্রশ্নেই শর্ত লেখা', ['শর্তকে নামে বদলাও', 'অপশনে dot-এর region-এর নাম দাও', 'মিললে উত্তর'], lessonEx(K3, 15, 1), ['pickdot']),
    pat('দুটি শর্ত — দুটি dot-ই ঠিক', 'দুই dot, দুটি লিখিত শর্ত', ['দুই শর্ত নামে বদলাও', 'প্রথম dot দিয়ে ছাঁকো', 'দ্বিতীয়টি দিয়ে চূড়ান্ত'], lessonEx(K3, 19, 2), ['pickdot2']),
    pat('কোন সংখ্যা নির্দিষ্ট region-এ', 'region-এ সংখ্যা, শর্ত দেওয়া', ['বাইরে থাকার shape-এর ভিতরের সংখ্যা কাটো', 'বাকিদের মধ্যে overlap খোঁজো'], numberedEx(K3, 3), ['numin']),
    pat('সংখ্যাটি কোন region-এ', 'একটি সংখ্যার অবস্থান জিজ্ঞাসা', ['প্রতিটি shape আলাদা করে দেখো', 'নাম লেখো', 'বর্ণনার সাথে মেলাও'], numberedEx(K3b, 5), ['numwhere']),
    pat('ঠিক একটি / দুটি / তিনটি shape-এ কোন সংখ্যা', '"exactly two figures" ইত্যাদি', ['প্রতিটি নামের অক্ষর গোনো', 'চাওয়া সংখ্যা মেলাও'], numberedEx(K3, 9), ['numexact']),
    pat('ঠিক দুটি shape-এর common region কয়টি', 'region গোনা (exactly two)', ['সব region-এর নাম লেখো', 'ঠিক 2 অক্ষরের নাম গোনো', 'আলাদা টুকরো আলাদা গোনো'], numberedEx(K3, 13), ['cnt2'], { trap: 'তিনটিরই common region-কে গোনা' }),
    pat('region গোনা — শুধু একটি / অন্তত দুটি / মোট', '"only one", "at least two", "total"', ['নাম লেখো', 'অক্ষর-সংখ্যা ছাঁকো', 'গোনো'], numberedEx(K3b, 8), ['cntq']),
    pat('চার shape-এ region গোনা', 'চারটি shape-এর চিত্রে গোনা', ['region নম্বর দাও', 'নাম লেখো', 'শর্ত মেলাও'], numberedEx(K4, 5), ['cnt4']),
    pat('শর্ত মেনে সংখ্যার যোগফল', '"sum of numbers inside A but outside B"', ['শর্ত মেলানো region বাছো', 'সংখ্যা যোগ করো'], numberedEx(K3, 17), ['numsum'], { trap: '"বাইরে" শর্তের region-ও যোগ করে ফেলা' }),
  ],
  mistakes: [
    '"বাইরে" শর্ত উপেক্ষা করা — CS-এর জায়গায় CST নেওয়া।',
    'shape-এর আকার বা অবস্থান মেলাতে চেষ্টা করা।',
    'একই নামের দুটি আলাদা region-কে একটি গোনা।',
    'আয়তক্ষেত্র আর বর্গ গুলিয়ে ফেলা।',
    'উল্টো প্রশ্নে স্বাভাবিক উত্তর বেছে ফেলা।',
  ],
  revise: [
    'Dot condition = inside which shapes + outside which shapes',
    'Region name = initials of shapes containing it (C, S, T, R)',
    'Several dots → all regions must exist together (AND)',
    '"Cannot be placed" → the option missing a region',
    'Exactly two = names with 2 letters; at least two = 2 or more',
    'Same name in two separate pieces → count both',
    'Size, position and rotation of shapes do not matter',
    'Dot situation = Venn diagram drawn with shapes',
  ],
};

export default { id: 'dotsit', icon: '⊙•', en: 'Dot Situation', bn: 'বিন্দু পরিস্থিতি (Dot situation)', color: '#0891b2', types, lessons, notes, calcs: [] };
