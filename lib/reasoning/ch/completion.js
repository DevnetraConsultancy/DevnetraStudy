// Embedded figures, completion of incomplete figures/patterns, figure matrix.
// Figures are modelled as data (lattice edges, polygons with fill, attribute grids); the right answer and every
// distractor are computed and checked from the model (containment search, symmetry test, row rules).
import { ri, pick, shuffle, figq, shape, label, one, svgWrap, r1, sample } from '../kit.js';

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
const retry = (f) => { for (let g = 0; g < 200; g++) { const q = f(); if (q) return q; } throw new Error('generation failed'); };

// ---------- lattice edge model ----------
const ek = (a, b) => { const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a]; return `${p[0]},${p[1]},${q[0]},${q[1]}`; };
const kpts = (k) => { const v = k.split(',').map(Number); return [[v[0], v[1]], [v[2], v[3]]]; };
const mapSet = (S, f) => new Set([...S].map((k) => { const [a, b] = kpts(k); return ek(f(a), f(b)); }));
const sameSet = (A, B) => A.size === B.size && [...A].every((k) => B.has(k));
const setKey = (S) => [...S].sort().join('|');
const TR = (N) => ({
  id: (p) => p, mx: (p) => [N - p[0], p[1]], my: (p) => [p[0], N - p[1]], r90: (p) => [N - p[1], p[0]],
  r180: (p) => [N - p[0], N - p[1]], r270: (p) => [p[1], N - p[0]], d1: (p) => [p[1], p[0]], d2: (p) => [N - p[1], N - p[0]],
});
const SYMS = ['mx', 'my', 'r90', 'r180', 'r270', 'd1', 'd2'];
const symsOf = (S, N, dots = new Set()) => SYMS.filter((g) => sameSet(mapSet(S, TR(N)[g]), S) && sameSet(mapDots(dots, TR(N)[g]), dots));
const mapDots = (D, f) => new Set([...D].map((k) => { const v = k.split(',').map(Number); const p = f([v[0], v[1]]); return `${p[0]},${p[1]}`; }));
const strokeDesc = (S) => {
  let h = 0, v = 0, d = 0;
  for (const k of S) { const [a, b] = kpts(k); if (a[1] === b[1]) h++; else if (a[0] === b[0]) v++; else d++; }
  return { en: `${h} horizontal, ${v} vertical and ${d} slanting unit strokes`, bn: `${h}টি আড়াআড়ি, ${v}টি খাড়া ও ${d}টি তেরছা ছোট দাগ` };
};
const drawEdges = (S, map, o = {}) => [...S].map((k) => { const [a, b] = kpts(k).map(map); return `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${o.accent ? 'var(--c)' : 'currentColor'}" stroke-width="${o.w || 3}" stroke-linecap="round"/>`; }).join('');
const drawDots = (D, map, r = 3.6) => [...D].map((k) => { const v = k.split(',').map(Number); const p = map([v[0], v[1]]); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="var(--c)"/>`; }).join('');
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
function walk(n, box, start) { // random lattice walk inside box [x0,x1]x[y0,y1]
  const S = new Set();
  let p = start || [ri(box[0], box[1]), ri(box[2], box[3])];
  for (let g = 0; g < 60 && S.size < n; g++) {
    const d = pick(DIRS), q = [p[0] + d[0], p[1] + d[1]];
    if (q[0] < box[0] || q[0] > box[1] || q[1] < box[2] || q[1] > box[3]) continue;
    if (box.ok && !box.ok(p, q)) continue;
    // avoid two crossing diagonals in one unit cell (they meet off-lattice)
    if (d[0] && d[1]) { const cx = Math.min(p[0], q[0]), cy = Math.min(p[1], q[1]); const other = d[0] === d[1] ? ek([cx + 1, cy], [cx, cy + 1]) : ek([cx, cy], [cx + 1, cy + 1]); if (S.has(other)) continue; }
    S.add(ek(p, q));
    p = q;
  }
  return S;
}
const union = (...Ss) => new Set(Ss.flatMap((S) => [...S]));
const shiftSet = (S, dx, dy) => mapSet(S, (p) => [p[0] + dx, p[1] + dy]);
const bbox = (S) => { const ps = [...S].flatMap(kpts); return [Math.min(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1])), Math.max(...ps.map((p) => p[1]))]; };
const norm = (S) => { const b = bbox(S); return shiftSet(S, -b[0], -b[2]); };

// ---------- 1. half figure (mirror completion) ----------
function halfQ() {
  const N = 4, horiz = Math.random() < 0.4;
  // build in "left half" coordinates then rotate for horizontal axis
  const ok = (p, q) => !(p[0] === 2 && q[0] === 2);
  let L = union(walk(ri(3, 4), Object.assign([0, 2, 0, 4], { ok })), walk(ri(2, 3), Object.assign([0, 2, 0, 4], { ok })));
  if (L.size < 4) return null;
  const T = TR(N), f = horiz ? T.d1 : T.id; // d1 turns the left half into the top half
  const mirror = (S) => mapSet(S, T.mx);
  const right = mirror(L);
  const cands = shuffle([
    shiftSet(L, 2, 0), mapSet(right, T.my), mapSet(L, T.r180), new Set([...right].slice(1)),
    union(right, walk(1, Object.assign([2, 4, 0, 4], { ok }))), mapSet(shiftSet(L, 2, 0), T.my),
  ]);
  const inRight = (S) => [...S].every((k) => kpts(k).every((p) => p[0] >= 2 && p[0] <= 4 && p[1] >= 0 && p[1] <= 4)) && ![...S].some((k) => { const [a, b] = kpts(k); return a[0] === 2 && b[0] === 2; });
  const ws = [], seen = [right];
  for (const c of cands) {
    if (!c.size || !inRight(c)) continue;
    if (seen.every((s) => !sameSet(s, c))) { ws.push(c); seen.push(c); }
    if (ws.length === 3) break;
  }
  if (ws.length < 3) return null;
  const map = (p) => { const q = f(p); return [14 + 18 * q[0], 14 + 18 * q[1]]; };
  const axis = horiz ? `<line x1="6" y1="50" x2="94" y2="50" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4"/>` : `<line x1="50" y1="6" x2="50" y2="94" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  const cell = (S) => axis + drawEdges(mapSet(S, (p) => p), map);
  const d = strokeDesc(mapSet(L, f));
  return figq({
    en: `The figure is symmetric about the dotted line, but only one half is drawn (${d.en}). Which answer figure completes it?`,
    bn: `ছবিটি ড্যাশ রেখার সাপেক্ষে প্রতিসম (symmetric), কিন্তু শুধু অর্ধেক আঁকা আছে (${d.bn})। কোন উত্তর-ছবি বাকি অর্ধেক সম্পূর্ণ করবে?`,
    problem: [cell(L)], right: cell(right), wrong: ws.map(cell),
    steps: [
      `ড্যাশ রেখা = আয়না; ${horiz ? 'ওপরের অর্ধেকের প্রতিটি দাগ নিচে' : 'বাঁ অর্ধেকের প্রতিটি দাগ ডানে'} সমান দূরত্বে উল্টে বসবে।`,
      `${horiz ? 'ওপর-নিচ উল্টায়, বাঁ-ডান একই থাকে' : 'বাঁ-ডান উল্টায়, ওপর-নিচ একই থাকে'} — যে দাগ ${horiz ? 'বাঁ দিকে' : 'ওপরের দিকে'} হেলে ছিল, আয়নায় সেটা উল্টো দিকে হেলে যায়।`,
      'কেন কাজ করে: প্রতিসম মানে রেখার দুই পাশ ভাঁজ করলে হুবহু মিলে যায় — তাই প্রতিটি বিন্দুর জোড়া রেখার ওপারে লম্ব দূরত্বে।',
      `যাচাই: দাগের সংখ্যা ${L.size} — option-এও ঠিক ${L.size}টি, আর আয়নার রেখার গায়ে লাগা দাগগুলো রেখার গায়েই থাকবে।`,
      'উত্তর {ans}',
    ],
    trick: 'আয়না-রেখার একদম কাছের দাগটা আগে মেলাও — শুধু সরানো (না উল্টানো) বা উল্টো দিকে উল্টানো option এক নজরে বাদ।',
  });
}

// ---------- 2. complete the square (missing quadrant) ----------
const QN = 6; // full lattice 0..6, quadrants 3x3
const QO = { TL: [0, 0], TR: [3, 0], BL: [0, 3], BR: [3, 3] };
const QBN = { TL: 'ওপর-বাঁ', TR: 'ওপর-ডান', BL: 'নিচ-বাঁ', BR: 'নিচ-ডান' };
const QEN = { TL: 'top-left', TR: 'top-right', BL: 'bottom-left', BR: 'bottom-right' };
const quadOk = (p, q) => !((p[0] === q[0] && p[0] % 3 === 0) || (p[1] === q[1] && p[1] % 3 === 0));
function quadPattern(o, n) {
  const box = Object.assign([o[0], o[0] + 3, o[1], o[1] + 3], { ok: quadOk });
  const S = union(walk(n, box), walk(ri(1, 2), box));
  const D = new Set(); // dots at unit-cell centres (stored doubled to stay integer)
  if (Math.random() < 0.6) D.add(`${2 * o[0] + 2 * ri(0, 2) + 1},${2 * o[1] + 2 * ri(0, 2) + 1}`);
  return { S, D };
}
const whichQ = (S, D) => { const p = S.size ? kpts([...S][0])[0] : [...D][0].split(',').map((v) => v / 2); const m = S.size ? [(kpts([...S][0])[0][0] + kpts([...S][0])[1][0]) / 2, (kpts([...S][0])[0][1] + kpts([...S][0])[1][1]) / 2] : p; return (m[1] < 3 ? 'T' : 'B') + (m[0] < 3 ? 'L' : 'R'); };
const dotT = (f) => (p) => { const q = f([p[0] / 2, p[1] / 2]); return [q[0] * 2, q[1] * 2]; };
const tf = (pat, f) => ({ S: mapSet(pat.S, f), D: mapDots(pat.D, dotT(f)) });
const shiftPat = (pat, dx, dy) => ({ S: shiftSet(pat.S, dx, dy), D: mapDots(pat.D, (p) => [p[0] + 2 * dx, p[1] + 2 * dy]) });
const patEq = (a, b) => sameSet(a.S, b.S) && sameSet(a.D, b.D);
const patU = (...ps) => ({ S: union(...ps.map((p) => p.S)), D: union(...ps.map((p) => p.D)) });
const patKeyOK = (pat, q) => [...pat.S].every((k) => kpts(k).every((p) => p[0] >= QO[q][0] && p[0] <= QO[q][0] + 3 && p[1] >= QO[q][1] && p[1] <= QO[q][1] + 3));
function quadQ(kind) {
  const T = TR(QN);
  let quads;
  if (kind === 'mirror') {
    const P = quadPattern(QO.TL, ri(3, 4));
    quads = { TL: P, TR: tf(P, T.mx), BL: tf(P, T.my), BR: tf(P, T.r180) };
  } else if (kind === 'rot') {
    const P = quadPattern(QO.TL, ri(3, 4));
    quads = { TL: P, TR: tf(P, T.r90), BR: tf(P, T.r180), BL: tf(P, T.r270) };
  } else {
    const P0 = quadPattern(QO.TL, ri(2, 3)), Q0 = quadPattern(QO.TR, ri(2, 3));
    const P = patU(P0, tf(P0, T.d1)), Q = patU(Q0, tf(Q0, T.d2));
    quads = { TL: P, BR: tf(P, T.d2), TR: Q, BL: tf(Q, T.d1) };
  }
  const m = pick(['TL', 'TR', 'BL', 'BR']);
  const R = quads[m];
  if (R.S.size < 3) return null;
  const full = patU(...Object.values(quads));
  const need = kind === 'mirror' ? ['mx', 'my'] : kind === 'rot' ? ['r90'] : ['d1', 'd2'];
  const fs = symsOf(full.S, QN, full.D);
  if (!need.every((g) => fs.includes(g))) return null;
  if (kind !== 'mirror' && (fs.includes('mx') || fs.includes('my'))) return null;
  // candidates: every symmetry image of every shown quadrant, moved into the gap, plus small edits
  const cands = [];
  for (const q of Object.keys(quads)) if (q !== m) for (const g of ['id', ...SYMS]) {
    const img = tf(quads[q], T[g]);
    const at = whichQ(img.S, img.D);
    cands.push(shiftPat(img, QO[m][0] - QO[at][0], QO[m][1] - QO[at][1]));
  }
  cands.push({ S: new Set([...R.S].slice(1)), D: R.D }, { S: R.S, D: R.D.size ? new Set() : mapDots(new Set([`${2 * QO[m][0] + 3},${2 * QO[m][1] + 3}`]), (p) => p) });
  const rest = patU(...Object.keys(quads).filter((q) => q !== m).map((q) => quads[q]));
  const ws = [], seen = [R];
  for (const c of shuffle(cands)) {
    if (!c.S.size || !patKeyOK(c, m)) continue;
    if (seen.some((s) => patEq(s, c))) continue;
    const F = patU(rest, c);
    if (symsOf(F.S, QN, F.D).length) continue; // a wrong piece must leave the square without any symmetry
    ws.push(c); seen.push(c);
    if (ws.length === 3) break;
  }
  if (ws.length < 3) return null;
  const mapF = (p) => [10 + (80 * p[0]) / QN, 10 + (80 * p[1]) / QN];
  const mapFd = (p) => mapF([p[0] / 2, p[1] / 2]);
  const o = QO[m], gap = [mapF(o), mapF([o[0] + 3, o[1] + 3])];
  const prob = `<rect x="10" y="10" width="80" height="80" fill="none" stroke="currentColor" stroke-width="2.4"/>` + drawEdges(rest.S, mapF, { w: 2.4 }) + drawDots(rest.D, mapFd, 3) +
    `<rect x="${r1(gap[0][0] + 1)}" y="${r1(gap[0][1] + 1)}" width="${r1(gap[1][0] - gap[0][0] - 2)}" height="${r1(gap[1][1] - gap[0][1] - 2)}" fill="var(--paper, #fff)" stroke="var(--c)" stroke-width="1.6" stroke-dasharray="4 3"/>` +
    label((gap[0][0] + gap[1][0]) / 2, (gap[0][1] + gap[1][1]) / 2, '?', { size: 22, accent: true });
  const mapQ = (p) => [14 + (72 * (p[0] - o[0])) / 3, 14 + (72 * (p[1] - o[1])) / 3];
  const mapQd = (p) => mapQ([p[0] / 2, p[1] / 2]);
  const cell = (pat) => `<rect x="14" y="14" width="72" height="72" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>` + drawEdges(pat.S, mapQ) + drawDots(pat.D, mapQd, 4.5);
  const partner = kind === 'mirror' ? { TL: 'TR', TR: 'TL', BL: 'BR', BR: 'BL' }[m] : kind === 'rot' ? { TL: 'BL', TR: 'TL', BR: 'TR', BL: 'BR' }[m] : { TL: 'BR', BR: 'TL', TR: 'BL', BL: 'TR' }[m];
  const how = kind === 'mirror' ? 'পাশের অংশের আয়না-প্রতিবিম্ব (বাঁ-ডান উল্টে)' : kind === 'rot' ? 'আগের অংশকে 90° ঘড়ির কাঁটার দিকে ঘোরানো' : 'কোণাকুণি উল্টো দিকের অংশকে কর্ণ বরাবর উল্টানো (দুই কর্ণই আয়না)';
  const why = kind === 'mirror' ? 'দুই মাঝরেখাই আয়না হলে প্রতিটি কোয়ার্টার তার পাশেরটার mirror' : kind === 'rot' ? 'পুরো ছবি 90° ঘোরালে একই থাকে, তাই প্রতিটি কোয়ার্টার আগেরটা 90° ঘুরিয়ে পাওয়া' : 'দুই কর্ণ আয়না হলে কর্ণের দুই পাশের অংশ পরস্পরের mirror';
  const d = strokeDesc(rest.S);
  return figq({
    en: `Select the figure which completes the square pattern (the ${QEN[m]} part is missing; the visible parts contain ${d.en}).`,
    bn: `কোন উত্তর-ছবিটি বসালে বর্গাকার নকশাটি সম্পূর্ণ হবে? (${QBN[m]} অংশ নেই; দেখা অংশে ${d.bn})`,
    problem: [prob], right: cell(R), wrong: ws.map(cell), size: 84,
    steps: [
      `তিনটি দেখা অংশ মিলিয়ে নিয়ম খোঁজো: ${kind === 'mirror' ? 'বাঁ-ডান ও ওপর-নিচ দুই দিকেই আয়না-প্রতিসাম্য' : kind === 'rot' ? 'প্রতিটি অংশ আগেরটাকে 90° ঘড়ির দিকে ঘোরালে পাওয়া যায় (ঘূর্ণন প্রতিসাম্য)' : 'দুই কর্ণ বরাবর আয়না-প্রতিসাম্য'}।`,
      `কেন কাজ করে: ${why}।`,
      `তাই ${QBN[m]} অংশ = ${QBN[partner]} অংশের ${how}।`,
      'যাচাই: বসানোর পর পুরো বর্গ ওই নিয়মে মেলে; বাকি option বসালে কোনো প্রতিসাম্যই থাকে না।',
      'উত্তর {ans}',
    ],
    trick: 'কেন্দ্রের কাছের দাগ (মাঝের বিন্দু ছোঁয়া দাগ) আগে মেলাও — ঘূর্ণন আর আয়না দুটোতে এই দাগের দিক আলাদা হয়।',
  });
}

// ---------- 3. symmetric tile mosaic (missing tile) ----------
const MOTIF = {
  tri: { bn: 'অর্ধেক-ভরা ত্রিভুজ', en: 'half-shaded triangles', p: [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9]] },
  quarter: { bn: 'কোণার বৃত্তাংশ', en: 'corner quarter-circles', p: [[0.1, 0.1], ...Array.from({ length: 7 }, (_, i) => [0.1 + 0.7 * Math.cos((i * Math.PI) / 12), 0.1 + 0.7 * Math.sin((i * Math.PI) / 12)])] },
  arrow: { bn: 'তীর', en: 'arrows', p: [[0.15, 0.4], [0.55, 0.4], [0.55, 0.2], [0.88, 0.5], [0.55, 0.8], [0.55, 0.6], [0.15, 0.6]] },
  flag: { bn: 'পতাকা', en: 'flags', p: [[0.2, 0.9], [0.2, 0.1], [0.85, 0.3], [0.32, 0.5], [0.32, 0.9]] },
  ell: { bn: 'L-আকৃতি', en: 'L-shapes', p: [[0.15, 0.1], [0.38, 0.1], [0.38, 0.65], [0.85, 0.65], [0.85, 0.88], [0.15, 0.88]] },
  wedge: { bn: 'কীলক', en: 'wedges', p: [[0.1, 0.1], [0.9, 0.5], [0.1, 0.6]] },
};
const TT = { id: (p) => p, mx: (p) => [1 - p[0], p[1]], my: (p) => [p[0], 1 - p[1]], r90: (p) => [1 - p[1], p[0]], r180: (p) => [1 - p[0], 1 - p[1]], r270: (p) => [p[1], 1 - p[0]], d1: (p) => [p[1], p[0]], d2: (p) => [1 - p[1], 1 - p[0]] };
const ptsEq = (A, B) => A.length === B.length && A.every((p) => B.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.02));
function tileQ() {
  const kinds = sample(Object.keys(MOTIF), 2);
  const base = [[0, 0], [0, 1], [1, 0], [1, 1]].map(() => { const k = pick(kinds); return { k, p: MOTIF[k].p.map(TT[pick(Object.keys(TT))]) }; });
  const tile = (r, c) => { const b = base[(r < 2 ? r : 3 - r) * 2 + (c < 2 ? c : 3 - c)]; let p = b.p; if (c >= 2) p = p.map(TT.mx); if (r >= 2) p = p.map(TT.my); return { k: b.k, p }; };
  const mr = ri(0, 3), mc = ri(0, 3), R = tile(mr, mc);
  const cands = shuffle(['mx', 'my', 'r90', 'r180', 'r270', 'd1', 'd2'].map((g) => R.p.map(TT[g])).concat([base[(mr < 2 ? mr : 3 - mr) * 2 + (mc < 2 ? mc : 3 - mc)].p]));
  const ws = [], seen = [R.p];
  for (const c of cands) { if (seen.every((s) => !ptsEq(s, c))) { ws.push(c); seen.push(c); } if (ws.length === 3) break; }
  if (ws.length < 3) return null;
  const poly = (P, x0, y0, s) => `<polygon points="${P.map((q) => `${r1(x0 + q[0] * s)},${r1(y0 + q[1] * s)}`).join(' ')}" fill="var(--c)" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`;
  let prob = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const x = 10 + 20 * c, y = 10 + 20 * r;
    if (r === mr && c === mc) { prob += `<rect x="${x}" y="${y}" width="20" height="20" fill="none" stroke="var(--c)" stroke-width="1.4" stroke-dasharray="3 2"/>` + label(x + 10, y + 10.5, '?', { size: 13, accent: true }); continue; }
    prob += `<rect x="${x}" y="${y}" width="20" height="20" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="0.8"/>` + poly(tile(r, c).p, x, y, 20);
  }
  const cell = (P) => `<rect x="18" y="18" width="64" height="64" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1"/>` + poly(P, 18, 18, 64);
  const pr = mr, pc = 3 - mc;
  return figq({
    en: `A square mosaic of 16 tiles with ${kinds.map((k) => MOTIF[k].en).join(' and ')} is symmetric about both its middle lines. The tile in row ${mr + 1}, column ${mc + 1} is missing. Which tile completes it?`,
    bn: `${kinds.map((k) => MOTIF[k].bn).join(' ও ')} দিয়ে তৈরি 16 টালির একটি বর্গ নকশা দুই মাঝরেখার সাপেক্ষেই প্রতিসম। ${mr + 1} নং সারি, ${mc + 1} নং কলামের টালিটি নেই। কোন টালি বসবে?`,
    problem: [prob], right: cell(R.p), wrong: ws.map(cell), size: 92,
    steps: [
      'নকশাটি খাড়া মাঝরেখা ও আড়াআড়ি মাঝরেখা — দুটোর সাপেক্ষেই আয়না-প্রতিসম।',
      `খালি ঘর (${mr + 1}, ${mc + 1})-এর বাঁ-ডান আয়না-জোড়া হলো ঘর (${pr + 1}, ${pc + 1}) — সেটার টালিকে বাঁ-ডান উল্টে দিলেই উত্তর।`,
      'কেন কাজ করে: খাড়া মাঝরেখায় আয়না থাকলে একই সারির দুই প্রান্তের ঘর পরস্পরের mirror image।',
      `যাচাই: ওপর-নিচ জোড়া ঘর (${3 - mr + 1}, ${mc + 1})-এর টালি ওপর-নিচ উল্টালেও একই টালি পাওয়া যায়।`,
      'উত্তর {ans}',
    ],
    trick: 'খালি ঘরের আয়না-জোড়া ঘর খুঁজে তার টালি উল্টাও — ঘোরানো (rotate) টালি দেখতে কাছাকাছি হলেও ভুল।',
  });
}

// ---------- 4. embedded figures ----------
function contains(big, small) {
  const s = norm(small), b = bbox(s), B = bbox(big);
  for (let dx = B[0]; dx <= B[1] - b[1]; dx++) for (let dy = B[2]; dy <= B[3] - b[3]; dy++) {
    let ok = true;
    for (const k of s) { const [p, q] = kpts(k); if (!big.has(ek([p[0] + dx, p[1] + dy], [q[0] + dx, q[1] + dy]))) { ok = false; break; } }
    if (ok) return [dx, dy];
  }
  return null;
}
const longLine = (A, B) => { // unit edges along a horizontal/vertical/45° segment
  const S = new Set(), n = Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1])), d = [(B[0] - A[0]) / n, (B[1] - A[1]) / n];
  for (let i = 0; i < n; i++) S.add(ek([A[0] + d[0] * i, A[1] + d[1] * i], [A[0] + d[0] * (i + 1), A[1] + d[1] * (i + 1)]));
  return S;
};
const crossOK = (S) => { // reject two crossing unit diagonals in one cell (meeting point not on lattice)
  for (const k of S) { const [a, b] = kpts(k); if (a[0] !== b[0] && a[1] !== b[1]) { const cx = Math.min(a[0], b[0]), cy = Math.min(a[1], b[1]); const o = (b[1] - a[1]) * (b[0] - a[0]) > 0 ? ek([cx + 1, cy], [cx, cy + 1]) : ek([cx, cy], [cx + 1, cy + 1]); if (S.has(o)) return false; } }
  return true;
};
function embedQ(hard) {
  const N = hard ? 6 : 5, tw = hard ? 3 : 2;
  const X = norm(walk(hard ? ri(5, 7) : ri(4, 6), [0, tw, 0, tw]));
  if (X.size < (hard ? 5 : 4)) return null;
  const T = TR(tw);
  const variants = ['mx', 'my', 'r90', 'r180', 'r270', 'd1', 'd2'].map((g) => norm(mapSet(X, T[g])));
  if (variants.some((v) => sameSet(v, X))) return null; // target must look different after any flip/turn
  const noise = () => {
    const S = new Set();
    const lines = [[[0, 0], [N, N]], [[N, 0], [0, N]], [[0, ri(1, N - 1)], [N, null]], [[ri(1, N - 1), 0], [null, N]]];
    for (const [A, B] of sample(lines, hard ? 2 : 1)) { const b = [B[0] ?? A[0], B[1] ?? A[1]]; for (const k of longLine(A, b)) S.add(k); }
    for (const k of walk(hard ? ri(6, 9) : ri(3, 5), [0, N, 0, N])) S.add(k);
    for (const k of longLine([0, 0], [N, 0])) S.add(k);
    for (const k of longLine([0, N], [N, N])) S.add(k);
    for (const k of longLine([0, 0], [0, N])) S.add(k);
    for (const k of longLine([N, 0], [N, N])) S.add(k);
    return S;
  };
  const place = (P) => { const b = bbox(P); return shiftSet(P, ri(0, N - b[1]), ri(0, N - b[3])); };
  const right = union(noise(), place(X));
  if (!contains(right, X) || !crossOK(right)) return null;
  const drop = (S) => { const a = [...S]; a.splice(ri(0, a.length - 1), 1); return new Set(a); };
  const wrongs = [];
  for (const c of shuffle([...variants.map((v) => union(noise(), place(v))), union(noise(), place(drop(X))), union(noise(), place(drop(X)))])) {
    if (contains(c, X) || !crossOK(c)) continue;
    if (wrongs.some((w) => sameSet(w, c)) || sameSet(c, right)) continue;
    wrongs.push(c);
    if (wrongs.length === 3) break;
  }
  if (wrongs.length < 3) return null;
  const s = 76 / N, map = (p) => [12 + s * p[0], 12 + s * p[1]];
  const b = bbox(X), ox = 50 - (s * b[1]) / 2, oy = 50 - (s * b[3]) / 2;
  const prob = drawEdges(X, (p) => [ox + s * p[0], oy + s * p[1]], { w: 3 });
  const cell = (S) => drawEdges(S, map, { w: 2.2 });
  const d = strokeDesc(X);
  return figq({
    en: `Find the answer figure in which the given figure X (${d.en}, spanning ${b[1]} × ${b[3]} squares) is embedded (same size and same orientation).`,
    bn: `X ছবিটি (${d.bn}) কোন উত্তর-ছবির মধ্যে লুকিয়ে আছে? (একই মাপ, একই দিকে মুখ করা)`,
    problem: [prob], probCaps: ['X'], right: cell(right), wrong: wrongs.map(cell), size: hard ? 92 : 84,
    steps: [
      'X-এর সবচেয়ে চোখে পড়া অংশ (তেরছা দাগ বা কোণা) বেছে নাও — সেটাই option-এ আগে খোঁজো।',
      `X-এর ${X.size}টি ছোট দাগ ঠিক একই মাপে, একই দিকে, একই জোড়ায় option-এ থাকতে হবে।`,
      'কেন কাজ করে: embedded মানে X-কে না ঘুরিয়ে, না উল্টে, না বড়-ছোট করে বসানো যায় — তাই শুধু একই দিকের কপি গণ্য।',
      'ভুল option-গুলোয় X উল্টানো/ঘোরানো আকারে আছে বা একটা দাগ কম — তাই সেখানে X পুরোপুরি বসে না।',
      'উত্তর {ans}',
    ],
    trick: 'X-এর একটা অসমান কোণা (যেমন তেরছা দাগ কোন দিকে হেলে) মনে রাখো — mirror করা কপি ঠিক এখানেই ধরা পড়ে।',
  });
}

// ---------- 5. figure matrix ----------
const SH = ['circle', 'square', 'triangle', 'pentagon', 'hexagon', 'star', 'diamond', 'heart', 'plus'];
const SHB = { circle: 'বৃত্ত', square: 'বর্গ', triangle: 'ত্রিভুজ', pentagon: 'পঞ্চভুজ', hexagon: 'ষড়ভুজ', star: 'তারা', diamond: 'রম্বস', heart: 'হৃদয়', plus: 'যোগচিহ্ন', arrow: 'তীর', flag: 'পতাকা', L: 'L', T: 'T', dot: 'বিন্দু' };
const SHE = { circle: 'circles', square: 'squares', triangle: 'triangles', pentagon: 'pentagons', hexagon: 'hexagons', star: 'stars', diamond: 'diamonds', heart: 'hearts', plus: 'plus signs', arrow: 'arrows', flag: 'flags', L: 'L-shapes', T: 'T-shapes', dot: 'dots' };
const FILLS = [false, 'light', true], FB = ['ফাঁপা', 'হালকা ভরা', 'পুরো ভরা'];
const latin = () => { const a = shuffle([0, 1, 2]), b = shuffle([0, 1, 2]); return [0, 1, 2].map((r) => [0, 1, 2].map((c) => a[(b[r] + c) % 3])); };
function matrixLatin() {
  const shs = sample(SH, 3), Ls = latin(), Lf = latin();
  const cellOf = (s, f) => shape(shs[s], 50, 50, { r: 26, fill: FILLS[f] });
  const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === 2 && c === 2 ? null : cellOf(Ls[r][c], Lf[r][c]))));
  const s = Ls[2][2], f = Lf[2][2];
  const others = [0, 1, 2].filter((x) => x !== s), of = [0, 1, 2].filter((x) => x !== f);
  const extra = pick(SH.filter((k) => !shs.includes(k)));
  const wrong = shuffle([cellOf(s, of[0]), cellOf(s, of[1]), cellOf(others[0], f), cellOf(others[1], f), shape(extra, 50, 50, { r: 26, fill: FILLS[f] })]);
  return figq({
    en: `In the 3 × 3 matrix of ${shs.map((k) => SHE[k]).join(', ')}, which figure replaces the question mark?`,
    bn: `${shs.map((k) => SHB[k]).join(', ')} দিয়ে তৈরি 3 × 3 ছবির ম্যাট্রিক্সে প্রশ্নচিহ্নের জায়গায় কোন ছবি বসবে?`,
    problem: grid, right: cellOf(s, f), wrong, size: 64,
    steps: [
      `প্রতিটি সারিতে তিনটি আকৃতিই (${shs.map((k) => SHB[k]).join(', ')}) একবার করে আছে, আর তিন রকম ভরাট (ফাঁপা, হালকা, পুরো) একবার করে।`,
      `তৃতীয় সারিতে ${[0, 1].map((c) => SHB[shs[Ls[2][c]]]).join(' ও ')} আছে → বাকি আকৃতি ${SHB[shs[s]]}।`,
      `ভরাট: ${[0, 1].map((c) => FB[Lf[2][c]]).join(' ও ')} আছে → বাকি ${FB[f]}।`,
      'কেন কাজ করে: Latin-square নিয়মে প্রতিটি সারি (ও কলাম) একই সেট থেকে একবার করে নেয় — যেটা নেই সেটাই খালি ঘরে।',
      'যাচাই: তৃতীয় কলামেও একই হিসাবে মেলে → উত্তর {ans}',
    ],
    trick: 'সারিতে কোনটা "নেই" খোঁজো — আকৃতি আর ভরাট আলাদা আলাদা করে; দুটোই মিললে উত্তর।',
  });
}
const POS = { 1: [[50, 50]], 2: [[33, 50], [67, 50]], 3: [[30, 30], [70, 30], [50, 70]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[25, 32], [50, 32], [75, 32], [25, 68], [50, 68], [75, 68]], 7: [[25, 25], [50, 25], [75, 25], [25, 50], [50, 50], [75, 50], [50, 75]], 8: [[25, 25], [50, 25], [75, 25], [25, 50], [75, 50], [25, 75], [50, 75], [75, 75]], 9: [[25, 25], [50, 25], [75, 25], [25, 50], [50, 50], [75, 50], [25, 75], [50, 75], [75, 75]] };
const many = (k, n) => POS[n].map(([x, y]) => shape(k, x, y, { r: n <= 2 ? 14 : n <= 4 ? 11 : 8, fill: k === 'dot' ? true : 'light' })).join('');
function matrixProg() {
  if (Math.random() < 0.5) {
    const shs = sample(['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'dot'], 3), d = pick([1, 1, -1]);
    const st = [0, 1, 2].map(() => (d > 0 ? ri(1, 4) : ri(4, 7)));
    const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === 2 && c === 2 ? null : many(shs[r], st[r] + d * c))));
    const n = st[2] + 2 * d;
    const wrong = [n + 1, n - 1, st[2] + d].filter((x) => x >= 1 && x <= 9 && x !== n).map((x) => many(shs[2], x)).concat([many(shs[1], n), many(shs[0], n)]);
    return figq({
      en: `Each row of the matrix shows ${shs.map((k) => SHE[k]).join(', ')} in turn. Which figure replaces the question mark?`,
      bn: `ম্যাট্রিক্সের সারিগুলোতে যথাক্রমে ${shs.map((k) => SHB[k]).join(', ')} আছে। প্রশ্নচিহ্নের জায়গায় কোন ছবি বসবে?`,
      problem: grid, right: many(shs[2], n), wrong, size: 64,
      steps: [
        `প্রথম সারি: ${[0, 1, 2].map((c) => st[0] + d * c).join(' → ')}টি ${SHB[shs[0]]} — প্রতি ঘরে ${d > 0 ? '1টি বাড়ে' : '1টি কমে'}।`,
        `দ্বিতীয় সারিতেও একই: ${[0, 1, 2].map((c) => st[1] + d * c).join(' → ')}।`,
        'কেন কাজ করে: ম্যাট্রিক্সে সারির নিয়ম প্রতিটি সারিতে একই থাকে — দুই সারিতে মিললে তৃতীয় সারিতেও খাটবে।',
        `তৃতীয় সারি: ${st[2]}, ${st[2] + d}, ? → ${n}টি ${SHB[shs[2]]}।`,
        'উত্তর {ans}',
      ],
      trick: 'আগে আকৃতি দেখো (সারির আকৃতি একই থাকবে), তারপর গোনো — দুই ধাপে 2টি করে option বাদ।',
    });
  }
  const k = pick(['arrow', 'flag', 'L', 'T']), step = pick([45, 90, -45, -90]);
  const st = [0, 1, 2].map(() => 45 * ri(0, 7));
  const fig = (a, extra = '') => shape(k, 50, 50, { r: 26, rot: a, fill: k === 'arrow' ? 'light' : false }) + extra;
  const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === 2 && c === 2 ? null : fig(st[r] + step * c))));
  const a = st[2] + 2 * step, md = (x) => ((x % 360) + 360) % 360;
  const angs = [a - 2 * step, a + step, a + 180, a - step].filter((x, i, arr) => md(x) !== md(a) && arr.findIndex((y) => md(y) === md(x)) === i);
  const wrong = angs.map((x) => fig(x));
  if (k === 'flag' || k === 'L') wrong.push(`<g transform="translate(100 0) scale(-1 1)">${fig(-a)}</g>`);
  const dir = step > 0 ? 'ঘড়ির কাঁটার দিকে' : 'ঘড়ির কাঁটার উল্টো দিকে';
  return figq({
    en: `Each row of the matrix shows a ${SHE[k].replace(/s$/, '')} in different positions. Which figure replaces the question mark?`,
    bn: `ম্যাট্রিক্সের প্রতিটি ঘরে একটি ${SHB[k]} বিভিন্ন অবস্থানে আছে। প্রশ্নচিহ্নের জায়গায় কোন ছবি বসবে?`,
    problem: grid, right: fig(a), wrong, size: 64,
    steps: [
      `প্রথম সারিতে ${SHB[k]} প্রতি ঘরে ${Math.abs(step)}° ${dir} ঘোরে।`,
      'দ্বিতীয় সারিতেও একই ঘূর্ণন — শুরুর অবস্থান আলাদা হলেও ধাপ একই।',
      'কেন কাজ করে: প্রতিটি সারি একই নিয়ম মানে; তাই তৃতীয় সারির দ্বিতীয় ঘর থেকে আরেক ধাপ ঘোরালেই উত্তর।',
      `তৃতীয় সারির মাঝের ঘর থেকে আরও ${Math.abs(step)}° ${dir} ঘোরাও।`,
      'উত্তর {ans}',
    ],
    trick: `${SHB[k]}-এর মাথা (ডগা) কোন দিকে তা ঘড়ির কাঁটার মতো পড়ো: প্রতি ঘরে কত ঘণ্টা সরছে (45° = দেড় ঘণ্টা, 90° = 3 ঘণ্টা)।`,
  });
}
function matrixCount() {
  const shs = sample(['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'dot'], 3);
  const op = pick(['add', 'add', 'sub']);
  const row = () => { for (;;) { const a = ri(1, 6), b = ri(1, 5); const c = op === 'add' ? a + b : a - b; if (c >= 1 && c <= 9 && a <= 9 && (op === 'add' || a > b)) return op === 'add' ? [a, b, c] : [a, b, c]; } };
  const rows = [row(), row(), row()];
  const grid = rows.map((r, i) => r.map((n, c) => (i === 2 && c === 2 ? null : many(shs[i], n))));
  const [a, b, n] = rows[2];
  const alt = [n + 1, n - 1, op === 'add' ? Math.abs(a - b) : a + b, a * b].filter((x, i, arr) => x >= 1 && x <= 9 && x !== n && arr.indexOf(x) === i);
  const wrong = alt.map((x) => many(shs[2], x)).concat([many(shs[0], n)]);
  if (wrong.length < 3) return null;
  return figq({
    en: `The rows of the matrix contain ${shs.map((k) => SHE[k]).join(', ')}; the first row has ${rows[0].join(', ')} of them. Which figure replaces the question mark?`,
    bn: `ম্যাট্রিক্সের সারিগুলোতে ${shs.map((k) => SHB[k]).join(', ')} আছে; প্রথম সারিতে যথাক্রমে ${rows[0].join(', ')}টি। প্রশ্নচিহ্নের জায়গায় কোন ছবি বসবে?`,
    problem: grid, right: many(shs[2], n), wrong, size: 64,
    steps: [
      `প্রথম সারি: ${rows[0][0]} ${op === 'add' ? '+' : '−'} ${rows[0][1]} = ${rows[0][2]}; দ্বিতীয় সারি: ${rows[1][0]} ${op === 'add' ? '+' : '−'} ${rows[1][1]} = ${rows[1][2]}।`,
      `নিয়ম: তৃতীয় ঘরের সংখ্যা = প্রথম ${op === 'add' ? '+' : '−'} দ্বিতীয়।`,
      'কেন কাজ করে: দুটো সারিতে একই সম্পর্ক মিললে সেটাই ম্যাট্রিক্সের নিয়ম — তৃতীয় সারিতেও খাটবে।',
      `তৃতীয় সারি: ${a} ${op === 'add' ? '+' : '−'} ${b} = ${n}টি ${SHB[shs[2]]}।`,
      'উত্তর {ans}',
    ],
    trick: 'প্রতিটি ঘরের সংখ্যা লিখে ফেলো — সংখ্যার সারি বানালে নিয়ম (যোগ/বিয়োগ/সমান ধাপ) সঙ্গে সঙ্গে চোখে পড়ে।',
  });
}
const STROKES = [[[20, 20], [80, 20]], [[20, 80], [80, 80]], [[20, 20], [20, 80]], [[80, 20], [80, 80]], [[20, 20], [80, 80]], [[80, 20], [20, 80]], [[50, 12], [50, 88]], [[12, 50], [88, 50]]];
const SNB = ['ওপরের দাগ', 'নিচের দাগ', 'বাঁ দাগ', 'ডান দাগ', '\\ কর্ণ', '/ কর্ণ', 'খাড়া মাঝরেখা', 'আড়াআড়ি মাঝরেখা'];
const drawStrokes = (s) => [...s].sort().map((i) => `<line x1="${STROKES[i][0][0]}" y1="${STROKES[i][0][1]}" x2="${STROKES[i][1][0]}" y2="${STROKES[i][1][1]}" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`).join('');
function matrixXor() {
  const sub_ = () => new Set(sample([0, 1, 2, 3, 4, 5, 6, 7], ri(2, 4)));
  const row = () => { for (let g = 0; g < 100; g++) { const a = sub_(), b = sub_(); const c = new Set([...a, ...b].filter((x) => !(a.has(x) && b.has(x)))); const com = [...a].filter((x) => b.has(x)); if (com.length >= 1 && c.size >= 2 && !sameSet(a, b)) return [a, b, c, com]; } return null; };
  const rows = [row(), row(), row()];
  if (rows.some((r) => !r)) return null;
  const [a, b, c, com] = rows[2];
  const or = new Set([...a, ...b]), and = new Set(com);
  const plus = new Set([...c, pick([0, 1, 2, 3, 4, 5, 6, 7].filter((x) => !c.has(x)))]);
  const minus = new Set([...c].slice(1));
  const cands = [or, and, plus, minus, a, b];
  const ws = [], seen = [c];
  for (const w of cands) { if (w.size && seen.every((s) => !sameSet(s, w))) { ws.push(w); seen.push(w); } if (ws.length === 3) break; }
  const grid = rows.map((r, i) => [r[0], r[1], r[2]].map((s, j) => (i === 2 && j === 2 ? null : drawStrokes(s))));
  return figq({
    en: `Each figure of the matrix is made of straight strokes (the rows use ${rows.map((r) => r[0].size + r[1].size).join(', ')} strokes in their first two figures). Which figure replaces the question mark?`,
    bn: `ম্যাট্রিক্সের প্রতিটি ছবি কয়েকটি সোজা দাগ দিয়ে তৈরি (প্রথম দুই ছবিতে মোট দাগ সারিভেদে ${rows.map((r) => r[0].size + r[1].size).join(', ')}টি)। প্রশ্নচিহ্নের জায়গায় কোন ছবি বসবে?`,
    problem: grid, right: drawStrokes(c), wrong: ws.map(drawStrokes), size: 64,
    steps: [
      'প্রথম সারির ১ম ও ২য় ছবি একটার ওপর আরেকটা বসাও (superimpose) — তৃতীয় ছবির সাথে মেলাও।',
      `দেখা যায়: দুই ছবিতে যে দাগ দুটোতেই আছে সেটা মুছে যায়, বাকি দাগ থাকে (দ্বিতীয় সারিতেও তাই)।`,
      'কেন কাজ করে: একই নিয়ম দুই সারিতে মিললে তৃতীয় সারিতেও খাটবে — এটা "common lines disappear" নিয়ম।',
      `তৃতীয় সারিতে দুটোতেই আছে: ${com.map((i) => SNB[i]).join(', ')} → মুছে যাবে; থাকবে ${[...c].map((i) => SNB[i]).join(', ')}।`,
      'উত্তর {ans}',
    ],
    trick: 'শুধু যোগ (union) করলে সাধারণ দাগটাও থেকে যায় — option-এ সেই দাগ থাকলে বাদ; দাগ গুনে মিলিয়ে নাও।',
  });
}
// polygon figure model for analogy matrix
const PK = {
  arrow: [[0, -1], [0.7, -0.2], [0.28, -0.2], [0.28, 1], [-0.28, 1], [-0.28, -0.2], [-0.7, -0.2]],
  flag: [[-0.5, 1], [-0.5, -1], [0.8, -0.55], [-0.25, -0.1], [-0.25, 1]],
  rtri: [[-0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]],
  ell: [[-0.7, -1], [-0.25, -1], [-0.25, 0.55], [0.8, 0.55], [0.8, 1], [-0.7, 1]],
  semi: Array.from({ length: 9 }, (_, i) => [Math.cos((i * Math.PI) / 8), -Math.sin((i * Math.PI) / 8) + 0.3]),
  sq: [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]],
  circ: Array.from({ length: 16 }, (_, i) => [0.75 * Math.cos((i * Math.PI) / 8), 0.75 * Math.sin((i * Math.PI) / 8)]),
};
const PKB = { arrow: 'তীর', flag: 'পতাকা', rtri: 'সমকোণী ত্রিভুজ', ell: 'L-আকৃতি', semi: 'অর্ধবৃত্ত', sq: 'বর্গ', circ: 'বৃত্ত' };
const PKE = { arrow: 'an arrow', flag: 'a flag', rtri: 'a right triangle', ell: 'an L-shape', semi: 'a semicircle', sq: 'a square', circ: 'a circle' };
const mkEl = (k, cx, cy, r, rot, fill) => { const a = (rot * Math.PI) / 180; return { k, fill, pts: PK[k].map(([x, y]) => [cx + r * (x * Math.cos(a) - y * Math.sin(a)), cy + r * (x * Math.sin(a) + y * Math.cos(a))]) }; };
const FT = { r90: (p) => [100 - p[1], p[0]], r270: (p) => [p[1], 100 - p[0]], r180: (p) => [100 - p[0], 100 - p[1]], mx: (p) => [100 - p[0], p[1]], my: (p) => [p[0], 100 - p[1]] };
const FTB = { r90: '90° ঘড়ির কাঁটার দিকে ঘোরানো', r270: '90° ঘড়ির কাঁটার উল্টো দিকে ঘোরানো', r180: '180° ঘোরানো', mx: 'বাঁ-ডান আয়না (mirror)', my: 'ওপর-নিচ উল্টানো (water image)', inv: 'ভরাট উল্টে দেওয়া (ফাঁপা ↔ ভরা)' };
const applyT = (F, t) => (t === 'inv' ? F.map((e) => ({ ...e, fill: 2 - e.fill })) : F.map((e) => ({ ...e, pts: e.pts.map(FT[t]) })));
const figEq = (A, B) => A.length === B.length && A.every((e) => B.some((f) => f.fill === e.fill && e.pts.length === f.pts.length && e.pts.every((p) => f.pts.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5))));
const drawFig = (F) => F.map((e) => `<polygon points="${e.pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' ')}" fill="${e.fill ? 'var(--c)' : 'none'}"${e.fill === 1 ? ' fill-opacity="0.35"' : ''} stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>`).join('');
function randFig() {
  const ks = sample(Object.keys(PK), 2), slots = sample([[30, 30], [70, 30], [30, 70], [70, 70], [50, 50]], 2);
  return ks.map((k, i) => mkEl(k, slots[i][0], slots[i][1], i === 0 ? 17 : 12, 45 * ri(0, 7), pick([0, 2])));
}
function matrixQuad() {
  const t = pick(Object.keys(FTB)), A = randFig(), C = randFig();
  const B = applyT(A, t), R = applyT(C, t);
  const others = Object.keys(FTB).filter((x) => x !== t);
  if (others.some((x) => figEq(applyT(A, x), B))) return null; // the example must point to one rule only
  if (figEq(A, B) || figEq(C, R)) return null;
  const cands = shuffle([...others.map((x) => applyT(C, x)), C, applyT(applyT(C, t), 'inv')]);
  const ws = [], seen = [R];
  for (const w of cands) { if (seen.every((s) => !figEq(s, w))) { ws.push(w); seen.push(w); } if (ws.length === 3) break; }
  if (ws.length < 3) return null;
  const nm = (F) => F.map((e) => PKE[e.k]).join(' and ');
  return figq({
    en: `In the 2 × 2 matrix, the second figure is related to the first in the same way as the missing figure is related to the third (third figure: ${nm(C)}). Which figure replaces the question mark?`,
    bn: `2 × 2 ম্যাট্রিক্সে প্রথম ছবি থেকে দ্বিতীয় ছবি যেভাবে তৈরি, তৃতীয় ছবি (${C.map((e) => PKB[e.k]).join(' ও ')}) থেকে প্রশ্নচিহ্নের ছবিও সেভাবে তৈরি। কোন ছবি বসবে?`,
    problem: [[drawFig(A), drawFig(B)], [drawFig(C), null]], right: drawFig(R), wrong: ws.map(drawFig), size: 70,
    steps: [
      'প্রথম সারিতে দেখো ১ম ছবির প্রতিটি অংশ ২য় ছবিতে কোথায় গেল আর কোন দিকে মুখ করল।',
      `নিয়ম: ${FTB[t]}।`,
      'কেন কাজ করে: অন্য কোনো ঘোরানো/উল্টানো দিয়ে ১ম ছবি থেকে ২য় ছবি হুবহু হয় না — তাই নিয়ম একটাই।',
      `একই নিয়ম তৃতীয় ছবিতে প্রয়োগ করো: ${FTB[t]}।`,
      'উত্তর {ans}',
    ],
    trick: 'একটা অসমান অংশ (তীরের ডগা/পতাকার মাথা) বেছে তার অবস্থান ও দিক মিলিয়ে নাও — ঘোরানো আর আয়নার পার্থক্য এতেই ধরা পড়ে।',
  });
}

const types = [
  { id: 'half', lvl: 1, bn: 'অর্ধেক ছবি সম্পূর্ণ করো (আয়না-প্রতিসাম্য)', gen: () => retry(halfQ) },
  { id: 'sqmirror', lvl: 1, bn: 'বর্গ সম্পূর্ণ করো — দুই অক্ষে আয়না', gen: () => retry(() => quadQ('mirror')) },
  { id: 'latin', lvl: 1, bn: 'ফিগার ম্যাট্রিক্স — প্রতি সারিতে একবার করে', gen: () => retry(matrixLatin) },
  { id: 'sqrot', lvl: 2, bn: 'বর্গ সম্পূর্ণ করো — ঘূর্ণন প্রতিসাম্য', gen: () => retry(() => quadQ('rot')) },
  { id: 'tile', lvl: 2, bn: 'প্রতিসম টালির নকশায় হারানো টালি', gen: () => retry(tileQ) },
  { id: 'embed', lvl: 2, bn: 'লুকানো ছবি খোঁজো (Embedded figure)', gen: () => retry(() => embedQ(false)) },
  { id: 'prog', lvl: 2, bn: 'ফিগার ম্যাট্রিক্স — সংখ্যা/ঘূর্ণনের ধাপ', gen: () => retry(matrixProg) },
  { id: 'count', lvl: 2, bn: 'ফিগার ম্যাট্রিক্স — সংখ্যার যোগ/বিয়োগ', gen: () => retry(matrixCount) },
  { id: 'quad', lvl: 2, bn: '2 × 2 ম্যাট্রিক্স (সাদৃশ্য নিয়ম)', gen: () => retry(matrixQuad) },
  { id: 'embedhard', lvl: 3, bn: 'জটিল ছবিতে লুকানো ছবি', gen: () => retry(() => embedQ(true)) },
  { id: 'xor', lvl: 3, bn: 'ম্যাট্রিক্স — সাধারণ দাগ মুছে যায় (superimpose)', gen: () => retry(matrixXor) },
  { id: 'sqdiag', lvl: 3, bn: 'বর্গ সম্পূর্ণ করো — কর্ণ বরাবর প্রতিসাম্য', gen: () => retry(() => quadQ('diag')) },
];
const TY = Object.fromEntries(types.map((t) => [t.id, t]));
const exOf = (id, seed) => seeded(seed, () => { const g = TY[id].gen(); return { q: g.bn, steps: g.steps, fig: g.fig }; });

// ---------- lesson figures ----------
const lfig1 = svgWrap(
  `<g transform="translate(10 5)">${drawEdges(new Set([ek([0, 0], [1, 1]), ek([1, 1], [2, 1]), ek([0, 3], [1, 2])]), (p) => [14 + 18 * p[0], 14 + 18 * p[1]])}<line x1="50" y1="6" x2="50" y2="94" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4"/>${drawEdges(new Set([ek([4, 0], [3, 1]), ek([3, 1], [2, 1]), ek([4, 3], [3, 2])]), (p) => [14 + 18 * p[0], 14 + 18 * p[1]], { accent: true })}</g>` +
  label(60, 118, 'বাঁ অর্ধেক + আয়না = ডান অর্ধেক', { size: 12 }),
  'আয়না-প্রতিসাম্য দিয়ে অর্ধেক ছবি সম্পূর্ণ করা', 140, 130);
const lfigX = svgWrap(
  `<g transform="translate(10 10)">${drawEdges(new Set([ek([0, 0], [1, 0]), ek([1, 0], [2, 1]), ek([2, 1], [2, 2])]), (p) => [20 + 20 * p[0], 20 + 20 * p[1]], { w: 3 })}</g>` +
  `<g transform="translate(120 10)">${drawEdges(union(longLine([0, 0], [4, 0]), longLine([0, 0], [0, 4]), longLine([4, 0], [4, 4]), longLine([0, 4], [4, 4]), longLine([0, 0], [4, 4]), new Set([ek([1, 1], [2, 1]), ek([2, 1], [3, 2]), ek([3, 2], [3, 3])])), (p) => [5 + 20 * p[0], 5 + 20 * p[1]], { w: 2 })}${drawEdges(new Set([ek([1, 1], [2, 1]), ek([2, 1], [3, 2]), ek([3, 2], [3, 3])]), (p) => [5 + 20 * p[0], 5 + 20 * p[1]], { w: 3.4, accent: true })}</g>` +
  label(50, 112, 'X', { size: 14 }) + label(170, 112, 'X লুকিয়ে আছে (রঙিন)', { size: 12 }),
  'লুকানো ছবি খোঁজা', 240, 125);

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: অসম্পূর্ণ ছবি সম্পূর্ণ করা', lvl: 1, drill: ['half', 'sqmirror'],
    points: [
      'প্রশ্নের চেহারা: একটা ছবির কিছু অংশ নেই (খালি জায়গায় ?), নিচে (a)–(d) চারটি টুকরো — কোনটা বসালে ছবি সম্পূর্ণ হয়?',
      'কী পরীক্ষা হয়: ছবির ভেতরের নিয়ম (প্রতিসাম্য, ঘূর্ণন, পুনরাবৃত্তি) চিনতে পারা।',
      'মূল ধারণা — প্রতিসাম্য (symmetry): একটা রেখা বরাবর ভাঁজ করলে দুই পাশ হুবহু মিলে গেলে ছবিটা সেই রেখায় প্রতিসম। রেখাটাকে আয়না ভাবো।',
      'কেন কাজ করে: আয়নায় প্রতিটি বিন্দু রেখা থেকে সমান দূরত্বে উল্টো পাশে দেখা যায় — তাই এক পাশ জানলে অন্য পাশ হুবহু আঁকা যায়।',
      'খাড়া আয়না বাঁ-ডান উল্টায় (ওপর-নিচ একই থাকে); আড়াআড়ি আয়না ওপর-নিচ উল্টায়।',
      'ছোট উদাহরণ: বাঁ দিকে "\\" দাগ থাকলে খাড়া আয়নার ওপারে সেটা "/" হয়ে যাবে।',
    ],
    fig: lfig1,
    exs: [exOf('half', 3), exOf('sqmirror', 5)],
  },
  {
    t: 'বর্গ সম্পূর্ণ করা: আয়না, ঘূর্ণন, কর্ণ', lvl: 2, drill: ['sqmirror', 'sqrot', 'sqdiag'],
    points: [
      'তিনটি দেখা কোয়ার্টার থেকে আগে নিয়ম চেনো — পাশাপাশি দুটো অংশ আয়না? নাকি একটা থেকে আরেকটা 90° ঘোরানো?',
      'দুই-অক্ষ আয়না: পাশের অংশকে বাঁ-ডান উল্টাও (বা ওপর-নিচের অংশকে ওপর-নিচ উল্টাও) — দুটো পথেই একই উত্তর আসবে।',
      'ঘূর্ণন (90°): ওপর-বাঁ → ওপর-ডান → নিচ-ডান → নিচ-বাঁ; প্রতি ধাপে 90° ঘড়ির দিকে।',
      'কর্ণ প্রতিসাম্য: কর্ণের দুই পাশের অংশ পরস্পরের mirror — x ও y অদলবদল।',
      'কেন কাজ করে: পুরো ছবির প্রতিসাম্য থাকলে প্রতিটি কোয়ার্টার অন্য একটা কোয়ার্টার থেকে নির্দিষ্ট রূপান্তরে আসে — খালি অংশ তার জোড়া থেকে বের হয়।',
      'ফাঁদ: ঘূর্ণন আর আয়না দেখতে কাছাকাছি; কেন্দ্রের কাছের তেরছা দাগটা কোন দিকে হেলে আছে সেটা দিয়ে তফাত করো।',
    ],
    exs: [exOf('sqrot', 7), exOf('sqdiag', 9)],
  },
  {
    t: 'নকশা সম্পূর্ণ করা (Pattern completion)', lvl: 2, drill: ['tile', 'sqmirror'],
    points: [
      'বড় নকশা (টালি/মোজাইক) সাধারণত দুই মাঝরেখায় প্রতিসম — খালি টালির আয়না-জোড়া টালি খুঁজে উল্টে বসাও।',
      'একই সারির দুই প্রান্ত = বাঁ-ডান আয়না; একই কলামের দুই প্রান্ত = ওপর-নিচ আয়না।',
      'কেন কাজ করে: প্রতিসম নকশায় প্রতিটি টালির জোড়া আছে; জোড়া দেখা গেলে খালিটার চেহারা নির্দিষ্ট।',
      'যাচাই দুই দিক থেকে: বাঁ-ডান জোড়া আর ওপর-নিচ জোড়া — দুটো থেকেই একই টালি পাওয়া উচিত।',
    ],
    exs: [exOf('tile', 4)],
  },
  {
    t: 'লুকানো ছবি (Embedded figures)', lvl: 2, drill: ['embed', 'embedhard'],
    points: [
      'প্রশ্ন: X ছবিটি কোন option-এর মধ্যে হুবহু লুকিয়ে আছে? X-কে ঘোরানো/উল্টানো/বড়-ছোট করা যাবে না।',
      'পদ্ধতি: X-এর সবচেয়ে আলাদা অংশ (একটা তেরছা দাগ, একটা কোণা) বেছে নাও → option-এ সেটা খোঁজো → সেখান থেকে X-এর বাকি দাগ একে একে মেলাও।',
      'কেন কাজ করে: একটা অনন্য অংশ ধরে শুরু করলে X কোথায় বসতে পারে তা কয়েকটা জায়গায় সীমিত হয় — সেখানে বাকি দাগ যাচাই সহজ।',
      'ভুল option-এ সাধারণত X-এর mirror image বা ঘোরানো রূপ, অথবা একটা দাগ কম থাকে।',
      'দাগের দৈর্ঘ্য ও কোণ মাপো: X-এর দাগ 1 ঘর লম্বা হলে option-এও ঠিক 1 ঘর।',
    ],
    fig: lfigX,
    exs: [exOf('embed', 11), exOf('embedhard', 13)],
  },
  {
    t: 'ফিগার ম্যাট্রিক্স: সারির নিয়ম', lvl: 1, drill: ['latin', 'prog', 'count'],
    points: [
      '3 × 3 ম্যাট্রিক্সে প্রতিটি সারি (কখনো কলাম) একই নিয়ম মানে — প্রথম দুই সারি থেকে নিয়ম বের করে তৃতীয় সারিতে বসাও।',
      'Latin নিয়ম: প্রতিটি সারিতে একই তিনটি আকৃতি/ভরাট একবার করে — যেটা নেই সেটাই উত্তর।',
      'ধাপের নিয়ম: সংখ্যা +1/−1 করে বদলায়, বা আকৃতি সমান কোণে ঘোরে।',
      'গাণিতিক নিয়ম: তৃতীয় ঘর = প্রথম + দ্বিতীয় (বা −)।',
      'কেন কাজ করে: একই নিয়ম দুই সারিতে মিললে সেটা কাকতালীয় নয় — পরীক্ষক সেই নিয়মেই তৃতীয় সারি বানিয়েছেন।',
      'কলাম দিয়ে যাচাই করো — Latin নিয়মে কলামেও একবার করে থাকে।',
    ],
    exs: [exOf('latin', 2), exOf('prog', 6), exOf('count', 8)],
  },
  {
    t: '2 × 2 ম্যাট্রিক্স ও রূপান্তর', lvl: 2, drill: ['quad', 'prog'],
    points: [
      'A : B :: C : ? — A থেকে B কোন রূপান্তরে এল (ঘোরানো 90°/180°, আয়না, water image, ভরাট উল্টানো) চিনে C-তে প্রয়োগ।',
      '90° ঘড়ির দিকে: ওপরের অংশ ডানে যায়; আয়না (mirror): বাঁ-ডান অদলবদল, ওপর-নিচ একই; water image: ওপর-নিচ অদলবদল।',
      'কেন কাজ করে: প্রতিটি রূপান্তর প্রতিটি অংশের অবস্থান ও দিক একটা নির্দিষ্ট নিয়মে বদলায় — একটা অংশ মিলিয়েই রূপান্তর ধরা যায়।',
      'ফাঁদ: 180° ঘোরানো আর water image দুটোতেই জিনিস নিচে নামে — কিন্তু 180°-এ বাঁ-ডানও উল্টায়।',
    ],
    exs: [exOf('quad', 10)],
  },
  {
    t: 'সাধারণ দাগ মুছে যায় (Superimposition)', lvl: 3, drill: ['xor'],
    points: [
      '১ম ও ২য় ছবি একটার ওপর আরেকটা বসালে ৩য় ছবি — কিন্তু যে দাগ দুটোতেই আছে সেটা মুছে যায়।',
      'পদ্ধতি: প্রতিটি দাগের নাম দাও (ওপর, নিচ, কর্ণ…) → কোনটা দুটোতেই আছে দাগাও → বাকিগুলো একসাথে।',
      'কেন কাজ করে: এটা "XOR" নিয়ম — দুইবার আসা দাগ বাতিল, একবার আসা দাগ থাকে; প্রথম দুই সারিতে মিলিয়ে নিশ্চিত হও।',
      'ফাঁদ: শুধু যোগ (union) করা option — সাধারণ দাগটাও সেখানে থাকে।',
    ],
    exs: [exOf('xor', 12)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['sqrot', 'embedhard', 'xor', 'sqdiag'],
    points: [
      'প্রতিসাম্যের প্রশ্নে কেন্দ্রের কাছের/আয়নার কাছের দাগটা আগে মেলাও — ভুল option-এর 80% সেখানেই ধরা পড়ে।',
      'Embedded: X-এর অসমান কোণাটা মনে রাখো; option-এ তার mirror দেখলে সাথে সাথে বাদ।',
      'ম্যাট্রিক্স: একসাথে সব দেখো না — আকৃতি, সংখ্যা, ভরাট, দিক — একটা করে বৈশিষ্ট্য ধরে option কাটো।',
      'দাগ গোনো: superimpose/half প্রশ্নে সঠিক উত্তরের দাগের সংখ্যা আগে হিসাব করো।',
      'কেন কাজ করে: প্রতিটি বৈশিষ্ট্য আলাদা নিয়ম মানে; একটা বৈশিষ্ট্যে ভুল থাকলেই option বাতিল — তাই এক এক করে দেখলে দ্রুত হয়।',
    ],
    exs: [exOf('sqrot', 21), exOf('embedhard', 23)],
  },
];

const PT = (name, identify, method, ex, types_, shortcut, trap) => ({ name, identify, method, ex, types: types_, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'অসম্পূর্ণ ছবি সম্পূর্ণ করা মানে ছবির ভেতরের নিয়ম (প্রতিসাম্য/ঘূর্ণন/পুনরাবৃত্তি) খুঁজে খালি অংশে প্রয়োগ।',
    'আয়না-প্রতিসাম্য: রেখার দুই পাশ ভাঁজে মিলে যায়; খাড়া আয়না বাঁ-ডান উল্টায়, আড়াআড়ি আয়না ওপর-নিচ।',
    'ঘূর্ণন-প্রতিসাম্য: ছবি 90° ঘোরালে একই থাকে — প্রতিটি কোয়ার্টার আগেরটা ঘুরিয়ে পাওয়া।',
    'কর্ণ-প্রতিসাম্য: x ↔ y অদলবদল; খাড়া দাগ আড়াআড়ি হয়।',
    'Embedded figure: X-কে না ঘুরিয়ে, না উল্টে, একই মাপে option-এ খুঁজতে হয়।',
    'ফিগার ম্যাট্রিক্স: সারি/কলামে একই নিয়ম — Latin (একবার করে), ধাপ (+1, ঘূর্ণন), গাণিতিক (+/−), superimpose।',
    'প্রতিটি বৈশিষ্ট্য (আকৃতি, সংখ্যা, ভরাট, দিক, অবস্থান) আলাদা করে দেখো।',
    'যাচাই: উত্তর বসিয়ে পুরো ছবি/সারি নিয়ম মানছে কিনা দেখো — শুধু সঠিক উত্তরেই মানবে।',
  ],
  patterns: [
    PT('অর্ধেক ছবি — খাড়া আয়না', 'দেখলেই বুঝবে: খাড়া ড্যাশ রেখা, এক পাশে ছবি।', ['প্রতিটি দাগ রেখার ওপারে সমান দূরে', 'হেলানো দাগের দিক উল্টে যায়'], exOf('half', 31), ['half'], undefined, 'আয়না না করে শুধু সরিয়ে দেওয়া'),
    PT('অর্ধেক ছবি — আড়াআড়ি আয়না', 'দেখলেই বুঝবে: আড়াআড়ি ড্যাশ রেখা, ওপরে ছবি।', ['ওপর-নিচ উল্টাও', 'বাঁ-ডান অবস্থান একই'], exOf('half', 32), ['half']),
    PT('বর্গ সম্পূর্ণ — দুই অক্ষে আয়না', 'দেখলেই বুঝবে: পাশাপাশি কোয়ার্টার পরস্পরের mirror।', ['খালির পাশের অংশ বাঁ-ডান উল্টাও', 'ওপর/নিচের অংশ দিয়ে যাচাই'], exOf('sqmirror', 33), ['sqmirror'], 'দুই দিক থেকে একই টুকরো আসবে'),
    PT('বর্গ সম্পূর্ণ — 90° ঘূর্ণন', 'দেখলেই বুঝবে: পাশাপাশি অংশ mirror নয়, ঘোরানো।', ['ঘড়ির দিকে আগের কোয়ার্টার খোঁজো', 'সেটা 90° ঘোরাও'], exOf('sqrot', 34), ['sqrot'], undefined, 'আয়না আর ঘূর্ণন গুলিয়ে ফেলা'),
    PT('বর্গ সম্পূর্ণ — কর্ণ প্রতিসাম্য', 'দেখলেই বুঝবে: কর্ণের দুই পাশের নকশা মিলে যায়।', ['কর্ণ-জোড়া কোয়ার্টার খোঁজো', 'x ↔ y অদলবদল করো'], exOf('sqdiag', 35), ['sqdiag']),
    PT('টালির মোজাইক', 'দেখলেই বুঝবে: 4 × 4 টালি, একটা খালি।', ['একই সারির উল্টো প্রান্তের টালি নাও', 'বাঁ-ডান উল্টাও'], exOf('tile', 36), ['tile'], 'জোড়া ঘর = (r, 5 − c)'),
    PT('লুকানো ছবি (সহজ)', 'দেখলেই বুঝবে: "X is embedded in"।', ['X-এর অনন্য অংশ খোঁজো', 'বাকি দাগ মেলাও', 'দিক যাচাই'], exOf('embed', 37), ['embed'], undefined, 'mirror কপিকে সঠিক ধরা'),
    PT('লুকানো ছবি (জটিল)', 'দেখলেই বুঝবে: অনেক দাগের জালে X।', ['কর্ণ/মাঝরেখা বাদ দিয়ে ভাবো', 'X-এর দাগ সংখ্যা মেলাও'], exOf('embedhard', 38), ['embedhard']),
    PT('ম্যাট্রিক্স — Latin square', 'দেখলেই বুঝবে: প্রতি সারিতে একই তিনটি আকৃতি।', ['সারিতে যা নেই', 'ভরাটেও যা নেই'], exOf('latin', 39), ['latin'], 'কলামেও যাচাই'),
    PT('ম্যাট্রিক্স — সংখ্যার ধাপ', 'দেখলেই বুঝবে: ঘরে ঘরে আকৃতির সংখ্যা বাড়ে/কমে।', ['প্রতিটি ঘরের সংখ্যা লেখো', 'ধাপ বের করো'], exOf('prog', 40), ['prog']),
    PT('ম্যাট্রিক্স — ঘূর্ণনের ধাপ', 'দেখলেই বুঝবে: একই আকৃতি বিভিন্ন দিকে।', ['প্রতি ঘরে কত ডিগ্রি ঘোরে', 'দিক (ঘড়ির/উল্টো) ঠিক করো'], exOf('prog', 41), ['prog'], undefined, 'উল্টো দিকে ঘোরানো option'),
    PT('ম্যাট্রিক্স — যোগ/বিয়োগ', 'দেখলেই বুঝবে: তৃতীয় ঘরে বেশি/কম আকৃতি।', ['সংখ্যা লেখো', 'a + b = c বা a − b = c পরীক্ষা'], exOf('count', 42), ['count']),
    PT('2 × 2 সাদৃশ্য ম্যাট্রিক্স', 'দেখলেই বুঝবে: চারটি ঘর, A থেকে B রূপান্তর।', ['রূপান্তর চেনো (ঘোরানো/আয়না/ভরাট)', 'C-তে প্রয়োগ'], exOf('quad', 43), ['quad']),
    PT('সাধারণ দাগ মুছে যায়', 'দেখলেই বুঝবে: তৃতীয় ছবি প্রথম দুটো মিলিয়ে, কিন্তু কিছু দাগ নেই।', ['সাধারণ দাগ খোঁজো', 'বাকি দাগ একসাথে'], exOf('xor', 44), ['xor'], undefined, 'union option'),
    PT('কোয়ার্টার নকশায় ঘূর্ণন বনাম আয়নার তফাত', 'দেখলেই বুঝবে: দুটো option প্রায় একরকম, একটা অন্যটার mirror।', ['পুরো বর্গের নিয়ম ঠিক করো', 'কেন্দ্রের দাগের দিক দেখে বাছো'], exOf('sqrot', 45), ['sqrot', 'sqmirror']),
  ],
  mistakes: [
    'আয়নার বদলে শুধু সরিয়ে দেওয়া (translation)।',
    'ঘূর্ণন-প্রতিসাম্যকে আয়না ভাবা (বা উল্টো)।',
    'Embedded-এ X-কে ঘুরিয়ে/উল্টে খোঁজা।',
    'ম্যাট্রিক্সে শুধু এক সারি দেখে নিয়ম ধরা।',
    'একসাথে সব বৈশিষ্ট্য দেখে গুলিয়ে ফেলা।',
    'Superimpose-এ সাধারণ দাগ রেখে দেওয়া।',
    'দাগের সংখ্যা না গুনে উত্তর দেওয়া।',
  ],
  revise: [
    'Vertical mirror: left ↔ right; horizontal mirror (water): top ↔ bottom',
    'Diagonal mirror: x ↔ y',
    '90° clockwise: top → right → bottom → left',
    'Missing quadrant = transformed partner quadrant',
    'Embedded: same size, same orientation, no rotation',
    'Matrix: rule from rows 1 and 2, apply to row 3, check with columns',
    'Latin square: each item once per row and column',
    'Superimpose rule: common lines vanish (XOR)',
    'Count lines/elements first to cut options',
    '2 × 2 matrix: A → B transformation applied to C',
  ],
};

export default { id: 'completion', icon: '◩', en: 'Embedded Figures, Figure Completion & Figure Matrix', bn: 'লুকানো ছবি, ছবি সম্পূর্ণ করা ও ফিগার ম্যাট্রিক্স', color: '#7c3aed', types, lessons, notes, calcs: [] };
