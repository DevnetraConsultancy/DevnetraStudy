import { shape, seg, polyg, label, figq, cells, svgWrap, fixed, ngon, ri, pick, shuffle } from '../kit.js';

// =====================================================================================
// Shared figure engine (also imported by figanalogy.js, figclass.js, mirror.js).
// A cell = array of element states. Every element is normalised (canon) before drawing, so two
// figures that LOOK the same always render to the SAME string — that is how distractors are
// checked to be visibly different from the answer and from each other.
// element: { k, x, y, r, rot (deg clockwise), m (mirrored 0/1), fill: false|true|'light', acc, w, z }
//   k = any kit shape | 'ng' (regular n-gon, n) | 'hand' (len, tip) | 'stk' (len, n ticks)
//       | 'g' (glyph c, size) | 'pie' (n sectors, sh [[i,'S'|'L']], off, sq) | 'sg' (segment a,b)
// =====================================================================================
const r2 = (v) => Math.round(v * 100) / 100;
const nrm = (a, p) => (p <= 1 ? 0 : (((r2(a) % p) + p) % p));
// [rotational period, mirror axis of the unrotated shape: 'v' = left-right symmetric, 'h' = top-bottom, null = chiral]
const KD = {
  circle: [1, 'v'], ring: [1, 'v'], dot: [1, 'v'], oval: [180, 'v'], square: [90, 'v'], rect: [180, 'v'], diamond: [180, 'v'],
  triangle: [120, 'v'], pentagon: [72, 'v'], hexagon: [60, 'v'], trapezium: [360, 'v'], star: [72, 'v'], plus: [90, 'v'], cross: [90, 'v'],
  arrow: [360, 'v'], line: [180, 'v'], T: [360, 'v'], semicircle: [360, 'v'], heart: [360, 'v'], moon: [360, 'h'], L: [360, null], flag: [360, null],
  hand: [360, 'v'], stk: [360, 'v'],
};
export const VSYM = new Set('AHIMOTUVWXY08'); // look the same in a left-right (plane) mirror
export const HSYM = new Set('BCDEHIKOX038'); // look the same in water (top-bottom)
const RSYM = new Set('HINOSXZ08');
const symOf = (e) => {
  if (e.k === 'g') return [RSYM.has(e.c) ? 180 : 360, VSYM.has(e.c) ? 'v' : HSYM.has(e.c) ? 'h' : null];
  if (e.k === 'ng') return [360 / e.n, 'v'];
  return KD[e.k];
};
export function canon(e) {
  if (e.k === 'sg') {
    const a = [r2(e.a[0]), r2(e.a[1])], b = [r2(e.b[0]), r2(e.b[1])];
    return a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? { ...e, a, b } : { ...e, a: b, b: a };
  }
  if (e.k === 'pie') {
    const n = e.n, w = 360 / n;
    let O = (e.m ? -(e.off || 0) : e.off || 0) + (e.rot || 0);
    const k = Math.floor(r2(O) / w + 1e-9);
    O = r2(O - k * w);
    const sh = e.sh.map(([i, f]) => [((((e.m ? -(i + 1) : i) + k) % n) + n) % n, f]).sort((p, q) => p[0] - q[0]);
    return { ...e, x: r2(e.x), y: r2(e.y), off: O, rot: 0, m: 0, orot: nrm(e.rot || 0, 90), sh };
  }
  const [per, ax] = symOf(e);
  let rot = e.rot || 0, m = e.m ? 1 : 0;
  if (m && ax === 'v') m = 0;
  else if (m && ax === 'h') { m = 0; rot += 180; }
  return { ...e, x: r2(e.x), y: r2(e.y), rot: nrm(rot, per), m };
}
const rp = ([x, y], deg) => {
  const a = (deg * Math.PI) / 180, dx = x - 50, dy = y - 50;
  return [r2(50 + dx * Math.cos(a) - dy * Math.sin(a)), r2(50 + dx * Math.sin(a) + dy * Math.cos(a))];
};
const pol = (x, y, len, deg) => [x + len * Math.sin((deg * Math.PI) / 180), y - len * Math.cos((deg * Math.PI) / 180)];
/** Whole-cell transforms (about the cell centre). */
export const rotC = (els, deg) => els.map((e) => (e.k === 'sg' ? { ...e, a: rp(e.a, deg), b: rp(e.b, deg) } : (() => { const [x, y] = rp([e.x, e.y], deg); return { ...e, x, y, rot: (e.rot || 0) + deg }; })()));
export const mirXC = (els) => els.map((e) => (e.k === 'sg' ? { ...e, a: [100 - e.a[0], e.a[1]], b: [100 - e.b[0], e.b[1]] } : { ...e, x: 100 - e.x, m: e.m ? 0 : 1, rot: -(e.rot || 0) }));
export const mirYC = (els) => els.map((e) => (e.k === 'sg' ? { ...e, a: [e.a[0], 100 - e.a[1]], b: [e.b[0], 100 - e.b[1]] } : { ...e, y: 100 - e.y, m: e.m ? 0 : 1, rot: 180 - (e.rot || 0) }));

function piePts(e, a0, a1) {
  // boundary points of the outline between angles a0..a1 (clockwise from top)
  const angs = new Set([a0, a1]);
  for (let a = Math.ceil(a0 / 10) * 10; a < a1; a += 10) angs.add(a);
  if (e.sq) for (let c = e.orot + 45 - 720; c < a1; c += 90) if (c > a0) angs.add(c);
  return [...angs].sort((p, q) => p - q).map((a) => {
    if (!e.sq) return pol(e.x, e.y, e.r, a);
    const l = ((a - e.orot) * Math.PI) / 180, t = e.r / Math.max(Math.abs(Math.sin(l)), Math.abs(Math.cos(l)));
    return pol(e.x, e.y, t, a);
  });
}
function draw(e) {
  const o = { r: e.r, rot: e.rot, fill: e.fill, accent: e.acc, w: e.w };
  let s;
  switch (e.k) {
    case 'sg': return seg(e.a, e.b, { w: e.w || 3.5, accent: e.acc });
    case 'pie': {
      const w = 360 / e.n;
      s = e.sq ? polyg(ngon(4, e.x, e.y, e.r * Math.SQRT2, e.orot + 45)) : `<circle cx="${e.x}" cy="${e.y}" r="${e.r}" fill="none" stroke="currentColor" stroke-width="3"/>`;
      for (const [i, f] of e.sh) s += polyg([[e.x, e.y], ...piePts(e, e.off + i * w, e.off + (i + 1) * w)], { fill: f === 'L' ? 'light' : true, w: 1.5, accent: f === 'L' });
      for (let i = 0; i < e.n; i++) s += seg([e.x, e.y], piePts(e, e.off + i * w, e.off + i * w)[0], { w: 2.5 });
      return s;
    }
    case 'ng': s = polyg(ngon(e.n, e.x, e.y, e.r, e.rot), o); break;
    case 'hand': {
      const end = pol(e.x, e.y, e.len, e.rot);
      s = seg([e.x, e.y], end, { w: e.w || 3.5, accent: e.acc });
      if (e.tip === 'arrow') s += polyg([pol(e.x, e.y, e.len + 7, e.rot), pol(end[0], end[1], 6, e.rot + 90), pol(end[0], end[1], 6, e.rot - 90)], { fill: true, accent: e.acc, w: 1.5 });
      else if (e.tip === 'dot') s += shape('dot', end[0], end[1], { r: 5, accent: e.acc });
      else if (e.tip === 'bar') s += seg(pol(end[0], end[1], 7, e.rot + 90), pol(end[0], end[1], 7, e.rot - 90), { w: 3.5, accent: e.acc });
      break;
    }
    case 'stk': {
      const end = pol(e.x, e.y, e.len, e.rot);
      s = seg([e.x, e.y], end, { w: 3.5 }) + shape('dot', e.x, e.y, { r: 4 });
      for (let j = 0; j < e.n; j++) {
        const c = pol(e.x, e.y, (e.len * (j + 1.6)) / (e.n + 1.4), e.rot);
        s += seg(pol(c[0], c[1], 7, e.rot + 90), pol(c[0], c[1], 7, e.rot - 90), { w: 3 });
      }
      break;
    }
    case 'g': {
      s = label(e.x, e.y, e.c, { size: e.size || 20, font: 'monospace', accent: e.acc });
      if (e.m) s = `<g transform="translate(${r2(2 * e.x)} 0) scale(-1 1)">${s}</g>`;
      if (e.rot) s = `<g transform="rotate(${e.rot} ${e.x} ${e.y})">${s}</g>`;
      return s;
    }
    default: s = shape(e.k, e.x, e.y, { ...o, rot: e.m ? 0 : e.rot });
  }
  if (e.m) s = `<g transform="rotate(${e.rot} ${e.x} ${e.y})"><g transform="translate(${r2(2 * e.x)} 0) scale(-1 1)">${e.k === 'ng' ? polyg(ngon(e.n, e.x, e.y, e.r, 0), o) : s}</g></g>`;
  return s;
}
/** Render a cell (array of elements) to an SVG fragment. Same look ⇒ same string. */
export function R(els) {
  return els.map(canon).map((e) => [e.z || 0, -(e.r || e.len || 0), draw(e)]).sort((p, q) => p[0] - q[0] || p[1] - q[1] || (p[2] < q[2] ? -1 : 1)).map((p) => p[2]).join('');
}
export class Skip extends Error {}
/** gen() wrapper: retries when a random draw cannot give 3 visibly different distractors. */
export const RT = (f) => () => {
  for (let i = 0; i < 80; i++) {
    try { return f(); } catch (e) { if (!(e instanceof Skip)) throw e; }
  }
  throw new Error('retry exhausted');
};
/** Render candidates, drop ones equal to the answer / each other, need ≥ n. */
export function wrongs(right, cands, n = 3) {
  const out = [];
  for (const c of cands) { const s = typeof c === 'string' ? c : R(c); if (s !== right && !out.includes(s)) out.push(s); }
  if (out.length < n) throw new Skip('few');
  return out.slice(0, n + 2);
}
/** Deterministic randomness for module-level lesson / notes examples (same on server and client). */
export function seeded(seed, fn) {
  const M = Math.random;
  let s = seed >>> 0;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = M; }
}
/** Example for a lesson / notes pattern from a type generator (seeded). */
export const EXF = (gen, seed, q) => seeded(seed, () => { const r = gen(); return { q: q || r.bn, steps: r.steps, fig: r.fig }; });

// ---- names & descriptions ----
export const NB = { circle: 'বৃত্ত', ring: 'বলয়', dot: 'বিন্দু', oval: 'উপবৃত্ত', square: 'বর্গ', rect: 'আয়তক্ষেত্র', diamond: 'রম্বস', triangle: 'ত্রিভুজ', pentagon: 'পঞ্চভুজ', hexagon: 'ষড়ভুজ', trapezium: 'ট্রাপিজিয়াম', star: 'তারা', plus: 'যোগচিহ্ন', cross: 'গুণচিহ্ন', arrow: 'তীর', line: 'রেখা', T: 'T-চিহ্ন', semicircle: 'অর্ধবৃত্ত', heart: 'হৃদয়', moon: 'চাঁদ', L: 'L-চিহ্ন', flag: 'পতাকা', hand: 'কাঁটা', stk: 'দণ্ড', pie: 'ভাগ করা বৃত্ত', g: 'অক্ষর' };
export const NE = { circle: 'circle', ring: 'ring', dot: 'dot', oval: 'oval', square: 'square', rect: 'rectangle', diamond: 'rhombus', triangle: 'triangle', pentagon: 'pentagon', hexagon: 'hexagon', trapezium: 'trapezium', star: 'star', plus: 'plus sign', cross: 'cross', arrow: 'arrow', line: 'line', T: 'T-sign', semicircle: 'semicircle', heart: 'heart', moon: 'crescent', L: 'L-sign', flag: 'flag', hand: 'pointer', stk: 'stick', pie: 'divided figure', g: 'letter' };
export const SIDE = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
export const nbn = (e) => (e.k === 'ng' ? `${e.n}-ভুজ` : NB[e.k]);
export const nen = (e) => (e.k === 'ng' ? SIDE[e.n] || `${e.n}-gon` : NE[e.k]);
const PN = [[25, 25, 'top-left', 'উপর-বাঁ'], [50, 20, 'top', 'উপর-মাঝ'], [75, 25, 'top-right', 'উপর-ডান'], [20, 50, 'left', 'বাঁ-মাঝ'], [50, 50, 'centre', 'মাঝখান'], [80, 50, 'right', 'ডান-মাঝ'], [25, 75, 'bottom-left', 'নিচ-বাঁ'], [50, 80, 'bottom', 'নিচ-মাঝ'], [75, 75, 'bottom-right', 'নিচ-ডান']];
const near = (x, y) => PN.reduce((b, p) => ((p[0] - x) ** 2 + (p[1] - y) ** 2 < (b[0] - x) ** 2 + (b[1] - y) ** 2 ? p : b));
export const posEn = (x, y) => near(x, y)[2];
export const posBn = (x, y) => near(x, y)[3];
const COMP = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const DIRB = ['উপরে (↑)', 'উপর-ডানে (↗)', 'ডানে (→)', 'নিচ-ডানে (↘)', 'নিচে (↓)', 'নিচ-বাঁয়ে (↙)', 'বাঁয়ে (←)', 'উপর-বাঁয়ে (↖)'];
export const dirB = (a) => DIRB[Math.round(nrm(a, 360) / 45) % 8];
export function desc(els) {
  const out = [];
  const nl = els.filter((e) => e.k === 'sg').length;
  for (const e0 of els) {
    if (e0.k === 'sg') continue;
    const e = canon(e0);
    if (e.k === 'pie') { out.push(`${e.sq ? 'square' : 'circle'} in ${e.n} parts, shaded towards ${e.sh.map(([i, f]) => (f === 'L' ? 'light ' : '') + COMP[Math.round(nrm(e.off + (i + 0.5) * (360 / e.n), 360) / 45) % 8]).join(' & ')}`); continue; }
    if (e.k === 'g') continue;
    let s = (e.fill === true ? 'shaded ' : e.fill === 'light' ? 'light ' : '') + nen(e);
    if (e.k === 'stk') s += ` with ${e.n} ticks`;
    const many = els.filter((q) => q.k !== 'sg' && q.k !== 'g').length > 3 && (e.r || 0) < 12;
    if (!many && (Math.abs(e.x - 50) > 6 || Math.abs(e.y - 50) > 6)) s += ` at ${posEn(e.x, e.y)}`;
    if (['arrow', 'hand', 'stk'].includes(e.k)) s += ` pointing ${COMP[Math.round(e.rot / 45) % 8]}`;
    else if (e.rot && symOf(e)[0] > 1) s += ` turned ${Math.round(e.rot)}°`;
    out.push(s);
  }
  const g = els.filter((e) => e.k === 'g').map((e) => e.c).join('');
  if (g) out.push(`text ${g}`);
  if (nl) out.push(`${nl} line${nl > 1 ? 's' : ''}`);
  const cnt = {};
  const res = [];
  for (const s of out) cnt[s] = (cnt[s] || 0) + 1;
  for (const s of Object.keys(cnt)) res.push(cnt[s] > 1 ? `${cnt[s]} × ${s}` : s);
  return res.join(', ');
}
export const CW = (d) => (d > 0 ? 'ঘড়ির কাঁটার দিকে (clockwise)' : 'ঘড়ির কাঁটার উল্টো দিকে (anticlockwise)');
export const CWe = (d) => (d > 0 ? 'clockwise' : 'anticlockwise');
// 8 positions round the box, clockwise from top-left
export const R8 = [[20, 20], [50, 18], [80, 20], [82, 50], [80, 80], [50, 82], [20, 80], [18, 50]];
export const R8B = ['উপর-বাঁ কোণ', 'উপর-মাঝ', 'উপর-ডান কোণ', 'ডান-মাঝ', 'নিচ-ডান কোণ', 'নিচ-মাঝ', 'নিচ-বাঁ কোণ', 'বাঁ-মাঝ'];
export const m8 = (i) => ((i % 8) + 8) % 8;
export const GRID9 = [[25, 25], [50, 25], [75, 25], [25, 50], [50, 50], [75, 50], [25, 75], [50, 75], [75, 75]];
export const ASYM = ['arrow', 'flag', 'L', 'T', 'moon', 'semicircle', 'heart'];
export const SMALL = ['circle', 'star', 'triangle', 'square', 'heart', 'diamond', 'plus'];
export const SMF = (k) => ({ k, fill: k === 'circle' || k === 'square' ? true : false });

// ---- series question assembly ----
const TPL = [
  ['Which answer figure will continue the series of problem figures?', 'প্রশ্ন-চিত্রের ধারাটি কোন উত্তর-চিত্র দিয়ে এগোবে?'],
  ['Select the figure that comes next in the given figure series.', 'প্রদত্ত চিত্র-ধারায় পরের চিত্রটি বেছে নাও।'],
  ['Which figure should replace the question mark (?) in the series?', 'ধারায় প্রশ্নচিহ্নের (?) জায়গায় কোন চিত্র বসবে?'],
];
function SQ({ at, L, q = L, right, wrong, steps, trick, en, bn }) {
  const T = q === L ? L + 1 : L;
  const problem = Array.from({ length: T }, (_, i) => (i === q ? null : R(at(i))));
  const rs = R(right || at(q));
  const ws = wrongs(rs, wrong);
  const [te, tb] = q === L ? pick(TPL) : TPL[2];
  const d = desc(at(q === 0 ? 1 : 0));
  return figq({
    en: `${en || te} [Fig. ${q === 0 ? 2 : 1}: ${d}]`,
    bn: `${bn || tb} [চিত্র ${q === 0 ? 2 : 1}: ${d}]`,
    problem, right: rs, wrong: ws, steps, trick,
  });
}

// ---------- 1. rotation by a fixed angle ----------
const g_rot = RT(() => {
  const k = pick(ASYM), a0 = 45 * ri(0, 7), s = pick([45, 90, 90, 135]), d = pick([1, -1]), L = pick([4, 5]);
  const at = (i, dd = d, ss = s) => [{ k, x: 50, y: 50, r: 27, rot: a0 + dd * ss * i }];
  const last = a0 + d * s * (L - 1);
  const chiral = k === 'flag' || k === 'L';
  return SQ({
    at, L,
    wrong: [[{ k, x: 50, y: 50, r: 27, rot: last - d * s }], at(L + 1), at(L - 1), [{ k, x: 50, y: 50, r: 27, rot: last + d * (s + 45) }], ...(chiral ? [[{ k, x: 50, y: 50, r: 27, rot: last + d * s, m: 1 }]] : []), [{ k, x: 50, y: 50, r: 27, rot: last + 180 + d * s }]],
    steps: [
      `চিত্র 1 → 2 → 3 মেলাও: ${NB[k]}টি প্রতি ধাপে ${s}° ${CW(d)} ঘুরছে, আর কিছু বদলাচ্ছে না`,
      'কেন কাজ করে: ধারায় প্রতি ধাপে একই পরিবর্তন হয়, তাই শেষ চিত্রে সেই পরিবর্তন আর একবার করলেই পরের চিত্র',
      `শেষ প্রশ্ন-চিত্রে মুখ ${dirB(last)} → আরও ${s}° ${CWe(d)} ঘোরালে মুখ ${dirB(last + d * s)}`,
      `যাচাই: উল্টো দিকে ঘোরানো বা দুই ধাপ (${2 * s}°) ঘোরানো চিত্র নিয়ম ভাঙে${chiral ? '; উল্টে যাওয়া (mirror) চিত্র ঘুরিয়ে কখনো পাওয়া যায় না' : ''}`,
      'উত্তর {ans}',
    ],
    trick: `শুধু শেষ চিত্র দেখো: ${s}° ${CWe(d)} — চোখ বা আঙুল দিয়ে মুখের দিক (কোনো একটি কোণ) ধরে ঘোরাও।`,
  });
});

// ---------- 2. rotation by increasing / alternating angles ----------
const g_rotinc = RT(() => {
  const k = pick(ASYM), a0 = 45 * ri(0, 7), d = pick([1, -1]), v = pick(['inc', 'inc', 'alt']), L = 4;
  const st = v === 'inc' ? (i) => 45 * (i + 1) : (i) => (i % 2 ? -d * 45 : d * 90); // step from fig i to i+1
  const ang = [a0];
  for (let i = 0; i < 6; i++) ang.push(ang[i] + (v === 'inc' ? d * st(i) : st(i)));
  const at = (i) => [{ k, x: 50, y: 50, r: 27, rot: ang[i] }];
  const last = ang[L - 1], nxt = v === 'inc' ? d * st(L - 1) : st(L - 1), prev = v === 'inc' ? d * st(L - 2) : st(L - 2);
  const one = (a, m) => [{ k, x: 50, y: 50, r: 27, rot: a, m }];
  return SQ({
    at, L,
    wrong: [one(last + prev), one(last - nxt), one(last + nxt + d * 45), one(last), one(last + nxt + 180), one(last - prev)],
    steps: v === 'inc'
      ? [`কোণ মাপো: 1→2 ${45}°, 2→3 ${90}°, 3→4 ${135}° — সব ${CW(d)}`, 'নিয়ম: ঘোরার কোণ প্রতি ধাপে 45° করে বাড়ছে (45°, 90°, 135°, 180° …)', 'কেন কাজ করে: পার্থক্যের ধারাটাই (45, 90, 135) নিজে একটা সমান্তর ধারা — তাই পরের পার্থক্য 180°', `শেষ চিত্রে মুখ ${dirB(last)} → 180° ঘোরালে মুখ ${dirB(last + nxt)}`, 'ফাঁদ: আবার 135° ঘোরানো (স্থির কোণ ধরে নেওয়া) চিত্রটি ভুল', 'উত্তর {ans}']
      : [`1→2: 90° ${CWe(d)}, 2→3: 45° ${CWe(-d)}, 3→4: আবার 90° ${CWe(d)}`, `নিয়ম: পালাক্রমে 90° ${CWe(d)} আর 45° ${CWe(-d)}`, 'কেন কাজ করে: দুটি পরিবর্তন পালা করে আসছে, তাই পরের ধাপটি আগের ধাপের ঠিক উল্টো পালার', `পরের পালা 45° ${CWe(-d)} → মুখ ${dirB(last + nxt)}`, 'ফাঁদ: আবার 90° ঘোরানো চিত্রটি নিয়মের পালা ভুলেছে', 'উত্তর {ans}'],
    trick: 'পরপর তিনটি ধাপের কোণ লিখে ফেলো (45, 90, 135 / 90, −45, 90) — সংখ্যার ধারার মতো পরের কোণ বের হয়।',
  });
});

// ---------- 3. element moving round the box ----------
const mover = () => { const k = pick(SMALL); return { ...SMF(k), r: 9 }; };
const BGK = ['circle', 'square', 'diamond', 'hexagon'];
const g_move = RT(() => {
  const el = mover(), bg = { k: pick(BGK), x: 50, y: 50, r: 18 }, p0 = ri(0, 7), k = pick([1, 1, 2, 3]), d = pick([1, -1]), L = pick([4, 5]);
  const P = (i) => m8(i);
  const cell = (p) => [bg, { ...el, x: R8[P(p)][0], y: R8[P(p)][1] }];
  const at = (i) => cell(p0 + d * k * i);
  const last = p0 + d * k * (L - 1);
  return SQ({
    at, L,
    wrong: [cell(last - d * k), cell(last + d * (k + 1)), cell(last + d * (k - 1)), cell(last + 2 * d * k), cell(last + 4)],
    steps: [
      `ছোট ${NB[el.k]}টির জায়গা দেখো: ${R8B[P(p0)]} → ${R8B[P(p0 + d * k)]} → ${R8B[P(p0 + 2 * d * k)]}`,
      `নিয়ম: প্রতি ধাপে ${k} ঘর ${CW(d)} সরে (বাক্সের ধারে 8টি ঘর: 4 কোণ + 4 মাঝ)`,
      'কেন কাজ করে: ঘরগুলো একটা বৃত্তের মতো ঘোরে, তাই সমান ধাপে সরলে পরের ঘর নিশ্চিতভাবে গোনা যায়',
      `শেষ চিত্রে ${R8B[P(last)]} → ${k} ঘর ${CWe(d)} → ${R8B[P(last + d * k)]}; মাঝের ${NB[bg.k]} একই থাকে`,
      'উত্তর {ans}',
    ],
    trick: 'কোণ ও বাহুর মাঝ মিলিয়ে 8টি ঘর ধরো, প্রথম দুই চিত্র থেকে ধাপ (কত ঘর, কোন দিকে) বের করে শেষ চিত্রে প্রয়োগ।',
  });
});

// ---------- 4. moving by increasing / alternating steps ----------
const g_moveinc = RT(() => {
  const el = mover(), bg = { k: pick(BGK), x: 50, y: 50, r: 18 }, p0 = ri(0, 7), d = pick([1, -1]), v = pick(['inc', 'alt']), L = 4;
  const stp = v === 'inc' ? (i) => i + 1 : (i) => (i % 2 ? 2 : 1);
  const ps = [p0];
  for (let i = 0; i < 6; i++) ps.push(ps[i] + d * stp(i));
  const cell = (p) => [bg, { ...el, x: R8[m8(p)][0], y: R8[m8(p)][1] }];
  const last = ps[L - 1], nk = stp(L - 1), pk = stp(L - 2);
  return SQ({
    at: (i) => cell(ps[i]), L,
    wrong: [cell(last + d * pk), cell(last - d * nk), cell(last + d * (nk + 1)), cell(last), cell(last + d * (nk + 2))],
    steps: [
      v === 'inc' ? `ধাপ গোনো: 1→2-তে 1 ঘর, 2→3-তে 2 ঘর, 3→4-তে 3 ঘর (${CW(d)})` : `ধাপ গোনো: 1 ঘর, 2 ঘর, 1 ঘর … পালাক্রমে (${CW(d)})`,
      v === 'inc' ? 'নিয়ম: প্রতিবার আগের চেয়ে 1 ঘর বেশি সরে' : 'নিয়ম: পালাক্রমে 1 ঘর ও 2 ঘর সরে',
      'কেন কাজ করে: ধাপের সংখ্যাগুলো নিজেই একটা ধারা — সেই ধারার পরের সংখ্যাই পরের লাফ',
      `পরের লাফ ${nk} ঘর → ${R8B[m8(last)]} থেকে ${R8B[m8(last + d * nk)]}`,
      'ফাঁদ: আগের লাফের সমান ঘর সরানো চিত্রটি ভুল',
      'উত্তর {ans}',
    ],
    trick: 'প্রতিটি লাফের ঘর-সংখ্যা চিত্রের নিচে লিখে ফেলো (1, 2, 3 / 1, 2, 1) — পরের লাফ চোখের সামনে।',
  });
});

// ---------- 5. two elements in opposite directions ----------
const g_twoopp = RT(() => {
  const [ka, kb] = shuffle(SMALL).slice(0, 2);
  const A = { ...SMF(ka), r: 9 }, B = { ...SMF(kb), r: 9, fill: SMF(kb).fill ? false : 'light' };
  const pa = ri(0, 7), pb = ri(0, 7), sa = pick([1, 2]), sb = pick([1, 2, 3]), L = 4;
  const cell = (a, b) => { if (m8(a) === m8(b)) throw new Skip('clash'); return [{ ...A, x: R8[m8(a)][0], y: R8[m8(a)][1] }, { ...B, x: R8[m8(b)][0], y: R8[m8(b)][1] }]; };
  const ok = (a, b) => m8(a) !== m8(b);
  for (let i = 0; i <= L; i++) if (!ok(pa + sa * i, pb - sb * i)) throw new Skip('clash');
  const la = pa + sa * (L - 1), lb = pb - sb * (L - 1);
  const W = [];
  const tryC = (a, b) => { if (ok(a, b)) W.push(cell(a, b)); };
  tryC(la - sa, lb - sb); tryC(la + sa, lb + sb); tryC(lb - sb, la + sa); tryC(la + sa, lb - sb - 1); tryC(la + sa + 1, lb - sb); tryC(la, lb);
  // swapped identities
  if (ok(la + sa, lb - sb)) W.splice(2, 0, [{ ...A, x: R8[m8(lb - sb)][0], y: R8[m8(lb - sb)][1] }, { ...B, x: R8[m8(la + sa)][0], y: R8[m8(la + sa)][1] }]);
  return SQ({
    at: (i) => cell(pa + sa * i, pb - sb * i), L,
    wrong: W,
    steps: [
      `দুটি উপাদান আলাদা করে দেখো — ${NB[ka]}: প্রতি ধাপে ${sa} ঘর clockwise`,
      `${NB[kb]}: প্রতি ধাপে ${sb} ঘর anticlockwise (উল্টো দিকে)`,
      'কেন কাজ করে: প্রতিটি উপাদান নিজের নিয়ম মানে; একসাথে দেখলে বিভ্রান্তি, আলাদা দেখলে প্রত্যেকটা সরল ধারা',
      `পরের চিত্রে ${NB[ka]} ${R8B[m8(la + sa)]}-এ, ${NB[kb]} ${R8B[m8(lb - sb)]}-এ`,
      'যাচাই: যে বিকল্পে একটির দিক উল্টো বা দুটির জায়গা অদলবদল — সেটি বাদ',
      'উত্তর {ans}',
    ],
    trick: 'একটা উপাদান ধরে বিকল্প বাদ দাও (2টি বাদ যাবে), তারপর দ্বিতীয়টি দিয়ে বাকি থেকে একটিকে বেছে নাও।',
  });
});

// ---------- 6. shading moving in a divided figure ----------
export const PIE = (n, sh, sq, off = 0) => [{ k: 'pie', x: 50, y: 50, r: 34, n, sh, sq, off }];
const g_shade = RT(() => {
  const n = pick([4, 6, 8, 8]), sq = n !== 6 && Math.random() < 0.4, off = sq && n === 4 ? 45 : 0, i0 = ri(0, n - 1), k = pick(n === 4 ? [1] : [1, 2]), d = pick([1, -1]), L = pick([4, 5]);
  const f = pick(['S', 'L']);
  const at = (i) => PIE(n, [[i0 + d * k * i, f]], sq, off);
  const last = i0 + d * k * (L - 1);
  return SQ({
    at, L,
    wrong: [PIE(n, [[last - d * k, f]], sq, off), PIE(n, [[last + d * (k + 1), f]], sq, off), PIE(n, [[last + d * k, f], [last, f]], sq, off), PIE(n, [[last + d * k, f === 'S' ? 'L' : 'S']], sq, off), PIE(n, [[last, f]], sq, off)],
    steps: [
      `চিত্রটি ${n}টি সমান ভাগে ভাগ; প্রতি চিত্রে একটি ভাগ ছায়া করা`,
      `ছায়া প্রতি ধাপে ${k} ভাগ ${CW(d)} সরছে`,
      'কেন কাজ করে: ভাগগুলো ঘড়ির ঘরের মতো — একই দিকে সমান ভাগ সরলে পরের অবস্থান নির্দিষ্ট',
      `শেষ চিত্র থেকে আর ${k} ভাগ ${CWe(d)} → ছায়া সেখানে, ছায়ার ধরনও (${f === 'S' ? 'গাঢ়' : 'হালকা'}) একই`,
      'যাচাই: দুটি ভাগ ছায়া বা ছায়ার রং বদলানো বিকল্প নিয়ম ভাঙে',
      'উত্তর {ans}',
    ],
    trick: 'ছায়া-করা ভাগে একটা নম্বর দাও (1, 2, 3…) — প্রতি চিত্রে নম্বরের পার্থক্যই নিয়ম।',
  });
});

// ---------- 7. number of elements increasing / decreasing ----------
const g_count = RT(() => {
  const k = pick(['circle', 'star', 'triangle', 'square', 'heart', 'plus', 'diamond']), fill = pick([false, true]) && k !== 'star' && k !== 'plus', d = pick([1, 1, -1, 2]), L = 4;
  const c0 = d > 0 ? ri(1, 9 - d * L) : ri(L + 1, 9);
  const cell = (c, kk = k, ff = fill) => GRID9.slice(0, c).map(([x, y]) => ({ k: kk, x, y, r: 8, fill: ff }));
  const last = c0 + d * (L - 1), nx = last + d;
  const other = pick(['circle', 'star', 'triangle', 'square', 'heart'].filter((x) => x !== k));
  return SQ({
    at: (i) => cell(c0 + d * i), L,
    wrong: [cell(nx + 1), cell(nx - 1), cell(nx, other), cell(nx, k, !fill), cell(last)],
    steps: [
      `গোনো: ${[0, 1, 2, 3].map((i) => c0 + d * i).join(', ')} টি ${NB[k]}`,
      `নিয়ম: প্রতি ধাপে ${Math.abs(d)}টি করে ${d > 0 ? 'বাড়ে' : 'কমে'}`,
      'কেন কাজ করে: গোনা সংখ্যাগুলো একটা সমান্তর ধারা (AP) — সংখ্যা ধারার নিয়মই এখানে খাটে',
      `পরের চিত্রে ${nx}টি ${NB[k]}, আকার ও ছায়া আগের মতোই`,
      'যাচাই: সংখ্যা ঠিক কিন্তু আকার/ছায়া বদলে গেলে সেটিও ভুল',
      'উত্তর {ans}',
    ],
    trick: 'প্রতিটি চিত্রের নিচে সংখ্যা লেখো — সংখ্যার ধারা মেলালেই অর্ধেক বিকল্প বাদ।',
  });
});

// ---------- 8. number of sides changing ----------
const g_sides = RT(() => {
  const d = pick([1, 1, -1]), L = 4, n0 = d > 0 ? ri(3, 4) : ri(7, 8), fill = pick([false, 'light']);
  const ik = pick(SMALL), ir = pick([0, 0, 180]);
  const P = (n, f = fill) => [{ k: 'ng', n, x: 50, y: 52, r: 34, fill: f, rot: ir }, { ...SMF(ik), x: 50, y: 52, r: 8 }];
  const nx = n0 + d * L;
  return SQ({
    at: (i) => P(n0 + d * i), L,
    wrong: [P(nx + d), P(nx - d), P(nx, fill ? false : 'light'), P(nx + 2 * d)],
    steps: [
      `বাহু গোনো: ${[0, 1, 2, 3].map((i) => n0 + d * i).join(', ')}`,
      `নিয়ম: প্রতি চিত্রে বাহু 1টি করে ${d > 0 ? 'বাড়ছে' : 'কমছে'}`,
      'কেন কাজ করে: আকারের নাম না দেখে বাহুর সংখ্যা গুনলে চিত্র-ধারা সংখ্যা-ধারা হয়ে যায়',
      `পরের চিত্র = ${nx}টি বাহুর বহুভুজ (${SIDE[nx] || nx + '-gon'}), ছায়া একই`,
      'উত্তর {ans}',
    ],
    trick: 'কোণ গোনা = বাহু গোনা; একটি কোণে আঙুল রেখে ঘুরে গুনলে ভুল হয় না।',
  });
});

// ---------- 9. lines added / removed ----------
const g_lines = RT(() => {
  const a0 = 45 * ri(0, 7), d = pick([1, -1]), add = Math.random() < 0.65, L = 4;
  const c0 = add ? ri(1, 3) : ri(6, 8);
  const sp = (c, flip = false) => [{ k: 'circle', x: 50, y: 50, r: 40 }, ...Array.from({ length: c }, (_, j) => ({ k: 'hand', x: 50, y: 50, len: 40, tip: 'none', rot: a0 + d * 45 * j }))].map((e, j) => (flip && j === c ? { ...e, rot: a0 - d * 45 } : e));
  const nc = c0 + (add ? 1 : -1) * L;
  const alt = add
    ? [...sp(nc - 1), { k: 'hand', x: 50, y: 50, len: 40, tip: 'none', rot: a0 - d * 45 }]
    : [{ k: 'circle', x: 50, y: 50, r: 40 }, ...Array.from({ length: nc }, (_, j) => ({ k: 'hand', x: 50, y: 50, len: 40, tip: 'none', rot: a0 + d * 45 * (j + 1) }))];
  return SQ({
    at: (i) => sp(c0 + (add ? 1 : -1) * i), L,
    wrong: [sp(nc - (add ? 1 : -1)), sp(nc + (add ? 1 : -1)), alt, sp(nc + (add ? 2 : -2))],
    steps: [
      `রেখা গোনো: ${[0, 1, 2, 3].map((i) => c0 + (add ? 1 : -1) * i).join(', ')}`,
      add ? `নিয়ম: প্রতি ধাপে একটি করে নতুন রেখা যোগ হয়, আগের রেখার ঠিক পাশে ${CW(d)}` : `নিয়ম: প্রতি ধাপে একটি রেখা মুছে যায় — শেষে যোগ হওয়া (${CW(d)} প্রান্তের) রেখাটি`,
      'কেন কাজ করে: শুধু সংখ্যা নয়, কোথায় যোগ/বাদ হচ্ছে সেটাও নিয়মের অংশ — তাই দুটোই মেলাতে হয়',
      `পরের চিত্রে ${nc}টি রেখা, সঠিক প্রান্তে`,
      'যাচাই: সংখ্যা ঠিক কিন্তু রেখা উল্টো প্রান্তে বা ভুল জায়গায় — বাদ',
      'উত্তর {ans}',
    ],
    trick: 'প্রথমে গুনে দুটি বিকল্প বাদ দাও; বাকি দুটির মধ্যে নতুন/মুছে যাওয়া রেখার জায়গা মেলাও।',
  });
});

// ---------- 10. alternate-figure series ----------
const g_alt = RT(() => {
  const [kp, kq] = shuffle(ASYM).slice(0, 2), ap = 45 * ri(0, 7), aq = 45 * ri(0, 7), dp = pick([1, -1]), dq = pick([1, -1]), sp = pick([45, 90]), sq = pick([45, 90, 135]);
  const P = (j) => [{ k: kp, x: 50, y: 50, r: 27, rot: ap + dp * sp * j }];
  const Q = (j, dd = dq) => [{ k: kq, x: 50, y: 50, r: 27, rot: aq + dd * sq * j }];
  const at = (i) => (i % 2 === 0 ? P(i / 2) : Q((i - 1) / 2));
  return SQ({
    at, L: 5,
    wrong: [Q(1), Q(2, -dq), P(3), Q(3), [{ k: kp, x: 50, y: 50, r: 27, rot: aq + dq * sq * 2 }]],
    steps: [
      `চিত্র 1, 3, 5-এ ${NB[kp]} (প্রতিবার ${sp}° ${CWe(dp)}); চিত্র 2, 4-এ ${NB[kq]}`,
      `নিয়ম: বিকল্প চিত্র দুটি আলাদা ধারা — ${NB[kq]} প্রতিবার ${sq}° ${CW(dq)} ঘোরে`,
      'কেন কাজ করে: দুটি ধারা পালা করে বসানো, তাই 6 নম্বর চিত্র জোড় ধারার (2, 4, 6) পরের সদস্য',
      `চিত্র 4-এর ${NB[kq]}টিকে আরও ${sq}° ${CWe(dq)} → চিত্র 6`,
      `ফাঁদ: চিত্র 5-এর পরের ধাপ (${NB[kp]}) — ওটা বিজোড় ধারার, 7 নম্বরে আসবে`,
      'উত্তর {ans}',
    ],
    trick: 'পাশাপাশি চিত্রে মিল না পেলে 1-3-5 আর 2-4-6 আলাদা করে দেখো।',
  });
});

// ---------- 11. missing figure in the middle ----------
const BASES = {
  rot() {
    const k = pick(ASYM), a0 = 45 * ri(0, 7), s = pick([45, 90, 135]), d = pick([1, -1]);
    return { f: (t) => [{ k, x: 50, y: 50, r: 27, rot: a0 + d * s * t }], txt: `${NB[k]} প্রতি ধাপে ${s}° ${CW(d)} ঘোরে`, mir: (t) => [{ k, x: 50, y: 50, r: 27, rot: a0 + d * s * t, m: 1 }], bad: (t) => [{ k, x: 50, y: 50, r: 27, rot: a0 + d * s * t + 180 }] };
  },
  move() {
    const el = mover(), bg = { k: pick(BGK), x: 50, y: 50, r: 18 }, p0 = ri(0, 7), k = pick([1, 2, 3]), d = pick([1, -1]);
    const c = (p) => [bg, { ...el, x: R8[m8(p)][0], y: R8[m8(p)][1] }];
    return { f: (t) => c(p0 + d * k * t), txt: `ছোট ${NB[el.k]} প্রতি ধাপে ${k} ঘর ${CW(d)} সরে`, mir: (t) => c(p0 + d * k * t + 4), bad: (t) => c(p0 + d * k * t + 1) };
  },
  shade() {
    const n = pick([6, 8]), i0 = ri(0, n - 1), k = pick([1, 2]), d = pick([1, -1]);
    return { f: (t) => PIE(n, [[i0 + d * k * t, 'S']], false), txt: `${n} ভাগের বৃত্তে ছায়া প্রতি ধাপে ${k} ভাগ ${CW(d)} সরে`, mir: (t) => PIE(n, [[i0 + d * k * t, 'L']], false), bad: (t) => PIE(n, [[i0 + d * k * t, 'S'], [i0 + d * k * t + n / 2, 'S']], false) };
  },
};
const g_middle = RT(() => {
  const b = BASES[pick(['rot', 'move', 'shade'])](), q = ri(1, 3);
  return SQ({
    at: b.f, L: 5, q,
    wrong: [b.f(q - 1), b.f(q + 1), b.f(q - 2), b.f(q + 2), b.mir(q), b.bad(q)],
    steps: [
      `? -এর আগে ও পরের চিত্র থেকে নিয়ম ধরো: ${b.txt}`,
      `তাই ? = চিত্র ${q}-এর পরের ধাপ, এবং ? -এর পরের ধাপ চিত্র ${q + 2}`,
      'কেন কাজ করে: মাঝের ফাঁকা চিত্র দুই দিক থেকেই নিয়ম মানে — বাঁ দিক থেকে এক ধাপ এগোলে ও ডান দিক থেকে এক ধাপ পিছোলে একই চিত্র আসে',
      'যাচাই: বিকল্পটি থেকে আর এক ধাপ এগোলে ঠিক পরের প্রশ্ন-চিত্র পাওয়া যায় কিনা দেখো',
      'ফাঁদ: পাশের প্রশ্ন-চিত্রের হুবহু কপি বিকল্পে রাখা থাকে — সেটি বাদ',
      'উত্তর {ans}',
    ],
    trick: 'মাঝের ? হলে দুই দিক থেকে মেলাও — দুই দিকেই মিললে তবেই উত্তর পাকা।',
  });
});

// ---------- 12. two shaded parts moving opposite ways ----------
const g_shade2 = RT(() => {
  const n = 8, a = ri(0, 7), b = ri(0, 7), sa = pick([1, 2]), sb = pick([1, 2, 3]), L = 4;
  const ok = (x, y) => m8(x) !== m8(y);
  for (let i = 0; i <= L; i++) if (!ok(a + sa * i, b - sb * i)) throw new Skip('clash');
  const C = (x, y) => PIE(n, ok(x, y) ? [[x, 'S'], [y, 'L']] : [[x, 'S']], false);
  const la = a + sa * (L - 1), lb = b - sb * (L - 1);
  return SQ({
    at: (i) => C(a + sa * i, b - sb * i), L,
    wrong: [C(la - sa, lb - sb), C(la + sa, lb + sb), C(lb - sb, la + sa), C(la + sa, lb), C(la, lb - sb), C(la + sa + 1, lb - sb)],
    steps: [
      `গাঢ় ভাগ: প্রতি ধাপে ${sa} ভাগ clockwise`,
      `হালকা ভাগ: প্রতি ধাপে ${sb} ভাগ anticlockwise`,
      'কেন কাজ করে: দুটি ছায়া দুটি স্বাধীন ধারা — একসাথে নয়, আলাদা আলাদা করে এগিয়ে নিতে হয়',
      'দুটির নতুন অবস্থান একসাথে মেলে এমন বিকল্প একটাই',
      'যাচাই: রং অদলবদল (গাঢ় ↔ হালকা) বিকল্পটিও ভুল',
      'উত্তর {ans}',
    ],
    trick: 'আগে গাঢ় ভাগ দিয়ে বিকল্প ছাঁটো, তারপর হালকা ভাগ দিয়ে।',
  });
});

// ---------- 13. two hands at different rates ----------
const g_hands = RT(() => {
  const a = 45 * ri(0, 7), b = 45 * ri(0, 7), sa = pick([45, 90]), sb = pick([45, 90, 135]), da = pick([1, -1]), db = pick([1, -1]), L = 4;
  const C = (x, y) => [{ k: 'circle', x: 50, y: 50, r: 42, w: 2 }, { k: 'hand', x: 50, y: 50, len: 36, tip: 'arrow', rot: x }, { k: 'hand', x: 50, y: 50, len: 22, tip: 'dot', rot: y, acc: true }];
  for (let i = 0; i <= L; i++) if (nrm(a + da * sa * i, 360) === nrm(b + db * sb * i, 360)) throw new Skip('overlap');
  const la = a + da * sa * (L - 1), lb = b + db * sb * (L - 1);
  return SQ({
    at: (i) => C(a + da * sa * i, b + db * sb * i), L,
    wrong: [C(la - da * sa, lb + db * sb), C(la + da * sa, lb - db * sb), C(lb + db * sb, la + da * sa), C(la + da * sa, lb), C(la + 2 * da * sa, lb + db * sb)],
    steps: [
      `লম্বা তীর-কাঁটা: প্রতি ধাপে ${sa}° ${CW(da)}`,
      `ছোট বিন্দু-কাঁটা: প্রতি ধাপে ${sb}° ${CW(db)}`,
      'কেন কাজ করে: দুটি কাঁটা আলাদা গতিতে ঘোরে, যেমন ঘড়ির ঘণ্টা ও মিনিটের কাঁটা — প্রতিটিকে আলাদা ধারা ধরো',
      `পরের চিত্রে তীর-কাঁটা ${dirB(la + da * sa)}, বিন্দু-কাঁটা ${dirB(lb + db * sb)}`,
      'যাচাই: কাঁটা দুটির জায়গা বদলানো বিকল্পও ভুল',
      'উত্তর {ans}',
    ],
    trick: 'একটা কাঁটা মিলিয়ে দুটি বিকল্প বাদ, অন্যটি দিয়ে বাকি।',
  });
});

// ---------- 14. three properties together ----------
const g_multi = RT(() => {
  const ka = pick(['arrow', 'flag', 'T', 'L']), a0 = 45 * ri(0, 7), sa = pick([45, 90]), da = pick([1, -1]);
  const km = pick(['circle', 'square', 'triangle', 'heart', 'diamond']), p0 = 2 * ri(0, 3), dm = pick([1, -1]), f0 = Math.random() < 0.5;
  const L = 4;
  const C = (ang, p, fl, kk = km) => [{ k: ka, x: 50, y: 50, r: 20, rot: ang }, { k: kk, x: R8[m8(p)][0], y: R8[m8(p)][1], r: 9, fill: fl }];
  const at = (i) => C(a0 + da * sa * i, p0 + 2 * dm * i, i % 2 ? !f0 : f0);
  const la = a0 + da * sa * (L - 1), lp = p0 + 2 * dm * (L - 1), nf = L % 2 ? !f0 : f0;
  const other = pick(['circle', 'square', 'triangle', 'heart', 'diamond'].filter((x) => x !== km));
  return SQ({
    at, L,
    wrong: [C(la - da * sa, lp + 2 * dm, nf), C(la + da * sa, lp - 2 * dm, nf), C(la + da * sa, lp + 2 * dm, !nf), C(la + da * sa, lp + 2 * dm, nf, other), C(la + 2 * da * sa, lp + 2 * dm, nf)],
    steps: [
      `বড় ${NB[ka]}: প্রতি ধাপে ${sa}° ${CW(da)}`,
      `ছোট ${NB[km]}: প্রতি ধাপে এক কোণ ${CW(dm)} সরে, আর ছায়া পালাক্রমে আসে-যায়`,
      'কেন কাজ করে: প্রতিটি বৈশিষ্ট্য (দিক, অবস্থান, ছায়া) আলাদা নিয়ম মানে — প্রতিটি বিকল্প ঠিক একটি বৈশিষ্ট্যে ভুল করে',
      `পরের চিত্র: ${NB[ka]} মুখ ${dirB(la + da * sa)}, ${NB[km]} ${R8B[m8(lp + 2 * dm)]}-এ, ${nf ? 'ছায়া-করা' : 'ফাঁকা'}`,
      'এক এক বৈশিষ্ট্য ধরে বাদ: দিক → অবস্থান → ছায়া → আকার',
      'উত্তর {ans}',
    ],
    trick: 'Elimination: সবচেয়ে সহজে দেখা যায় এমন বৈশিষ্ট্য (ছায়া/অবস্থান) আগে মেলাও।',
  });
});

// ---------- 15. symbols interchanging positions ----------
const OPS = {
  H: { p: [1, 0, 3, 2], t: 'উপর-জোড়া ও নিচ-জোড়া পাশাপাশি অদলবদল' },
  V: { p: [3, 2, 1, 0], t: 'উপর-নিচ অদলবদল' },
  D: { p: [2, 3, 0, 1], t: 'কোণাকুণি অদলবদল' },
  C: { p: [3, 0, 1, 2], t: 'সবাই এক কোণ clockwise' },
  A: { p: [1, 2, 3, 0], t: 'সবাই এক কোণ anticlockwise' },
};
const CO = [[25, 25], [75, 25], [75, 75], [25, 75]]; // tl tr br bl
const g_swap = RT(() => {
  const ks = shuffle(['circle', 'star', 'triangle', 'square', 'heart', 'diamond', 'plus', 'moon']).slice(0, 4).map((k, i) => ({ k, r: 11, fill: i === 0 && (k === 'circle' || k === 'square') }));
  const [x, y] = shuffle(Object.keys(OPS)).slice(0, 2), L = 4;
  // state: arr[pos] = symbol index; new[pos] = old[p[pos]]
  const ap = (s, op) => OPS[op].p.map((j) => s[j]);
  const st = [[0, 1, 2, 3]];
  for (let i = 0; i < 6; i++) st.push(ap(st[i], i % 2 ? y : x));
  const C = (s) => s.map((j, pIdx) => ({ ...ks[j], x: CO[pIdx][0], y: CO[pIdx][1] }));
  const last = st[L - 1], nop = (L - 1) % 2 ? y : x, pop = nop === x ? y : x;
  const others = Object.keys(OPS).filter((o) => o !== nop && o !== pop);
  return SQ({
    at: (i) => C(st[i]), L,
    wrong: [C(ap(last, pop)), C(last), ...others.map((o) => C(ap(last, o))), C(ap(ap(last, nop), pop))],
    steps: [
      `চিত্র 1→2: ${OPS[x].t}`,
      `চিত্র 2→3: ${OPS[y].t}; 3→4: আবার ${OPS[x].t}`,
      'নিয়ম: দুটি অদলবদল পালাক্রমে ঘটে',
      'কেন কাজ করে: প্রতিটি প্রতীক কোথায় যায় তা ট্র্যাক করলে পালার ক্রম স্পষ্ট হয়; পরের পালা আগের পালার উল্টো',
      `4→5: ${OPS[nop].t}`,
      'উত্তর {ans}',
    ],
    trick: 'একটি প্রতীক (যেমন ছায়া-করা) বেছে শুধু তার যাত্রাপথ দেখো — তারপর বাকিদের দিয়ে যাচাই।',
  });
});

// ---------- 16. stick rotates and gains ticks ----------
const g_growrot = RT(() => {
  const a0 = 45 * ri(0, 7), s = pick([45, 90, 135]), d = pick([1, -1]), n0 = ri(0, 1), L = 4;
  const C = (a, n) => [{ k: 'stk', x: 50, y: 50, len: 38, rot: a, n }];
  const la = a0 + d * s * (L - 1), nn = n0 + L;
  return SQ({
    at: (i) => C(a0 + d * s * i, n0 + i), L,
    wrong: [C(la + d * s, nn - 1), C(la - d * s, nn), C(la + d * s, nn + 1), C(la + 2 * d * s, nn), C(la, nn)],
    steps: [
      `দণ্ডের দিক: প্রতি ধাপে ${s}° ${CW(d)}`,
      `দাগ গোনো: ${[0, 1, 2, 3].map((i) => n0 + i).join(', ')} → প্রতি ধাপে 1টি করে বাড়ে`,
      'কেন কাজ করে: একসাথে দুটি পরিবর্তন — ঘোরা আর সংখ্যা বৃদ্ধি; দুটিকে আলাদা ধারা ধরলে পরের চিত্র নির্দিষ্ট',
      `পরের চিত্র: দণ্ড ${dirB(la + d * s)}, ${nn}টি দাগ`,
      'উত্তর {ans}',
    ],
    trick: 'দাগ গুনে দুটি বিকল্প বাদ, দিক মিলিয়ে বাকিটা।',
  });
});

// ---------- 17. rule detection: which set follows the rule ----------
const RULES = [
  () => {
    const k = pick(['arrow', 'flag', 'L']), a0 = 45 * ri(0, 7), d = pick([1, -1]);
    const set = (st, dd, skip) => [0, 1, 2, 3].map((i) => ([{ k, x: 50, y: 50, r: 26, rot: a0 + dd * st * i + (skip && i === 3 ? dd * st : 0) }]));
    return { en: `The ${NE[k]} rotates 45° ${CWe(d)} in each step.`, bn: `প্রতি ধাপে ${NB[k]} 45° ${CWe(d)} ঘোরে।`, ok: set(45, d), bad: [set(45, -d), set(90, d), set(45, d, true), set(135, d)], why: ['উল্টো দিকে ঘোরে', '90° করে ঘোরে', 'শেষ ধাপে লাফ দেয়', '135° করে ঘোরে'] };
  },
  () => {
    const el = mover(), p0 = 2 * ri(0, 3), d = pick([1, -1]);
    const set = (st, dd, rev) => [0, 1, 2, 3].map((i) => ([{ k: 'square', x: 50, y: 50, r: 36, w: 2 }, { ...el, x: R8[m8(p0 + dd * st * i * (rev && i === 2 ? -1 : 1))][0], y: R8[m8(p0 + dd * st * i * (rev && i === 2 ? -1 : 1))][1] }]));
    return { en: `A small ${NE[el.k]} moves one corner ${CWe(d)} in each step.`, bn: `ছোট ${NB[el.k]} প্রতি ধাপে এক কোণ ${CWe(d)} সরে।`, ok: set(2, d), bad: [set(2, -d), set(1, d), set(4, d), set(2, d, true)], why: ['উল্টো দিকে সরে', 'অর্ধেক ধাপ (বাহুর মাঝে) সরে', 'দুই কোণ সরে', 'মাঝপথে উল্টো দিকে যায়'] };
  },
  () => {
    const k = pick(['circle', 'triangle', 'square', 'star']), c0 = ri(1, 2);
    const set = (seq) => seq.map((c) => (GRID9.slice(0, c).map(([x, y]) => ({ k, x, y, r: 8 }))));
    return { en: `The number of ${NE[k]}s increases by one in each step.`, bn: `প্রতি ধাপে ${NB[k]}-এর সংখ্যা 1 করে বাড়ে।`, ok: set([c0, c0 + 1, c0 + 2, c0 + 3]), bad: [set([c0, c0 + 2, c0 + 4, c0 + 6]), set([c0 + 3, c0 + 2, c0 + 1, c0]), set([c0, c0 + 1, c0 + 1, c0 + 2]), set([c0, c0 + 1, c0 + 3, c0 + 4])], why: ['2 করে বাড়ে', 'কমছে', 'একবার একই থাকে', 'মাঝে 2 বাড়ে'] };
  },
  () => {
    const n = 8, i0 = ri(0, 7), d = pick([1, -1]);
    const set = (st, dd, two) => [0, 1, 2, 3].map((i) => (PIE(n, two && i === 2 ? [[i0 + dd * st * i, 'S'], [i0 + dd * st * i + 4, 'S']] : [[i0 + dd * st * i, 'S']], false)));
    return { en: `The shaded part moves two parts ${CWe(d)} in each step.`, bn: `ছায়া-করা অংশ প্রতি ধাপে দুই ভাগ ${CWe(d)} সরে।`, ok: set(2, d), bad: [set(2, -d), set(1, d), set(3, d), set(2, d, true)], why: ['উল্টো দিকে সরে', '1 ভাগ করে সরে', '3 ভাগ করে সরে', 'একটি চিত্রে দুটি ভাগ ছায়া'] };
  },
];
const g_rule = RT(() => {
  const r = pick(RULES)();
  const bi = shuffle([0, 1, 2, 3]).slice(0, 3);
  const rows = shuffle([{ c: r.ok, ok: true }, ...bi.map((i) => ({ c: r.bad[i], why: r.why[i] }))]);
  const keys = rows.map((x) => x.c.map(R).join('|'));
  if (new Set(keys).size < 4) throw new Skip('dup');
  const L4 = ['(a)', '(b)', '(c)', '(d)'];
  const k = rows.findIndex((x) => x.ok);
  const fig = cells(rows.map((x, i) => x.c.map((b, j) => ({ body: R(b), cap: j === 0 ? L4[i] : String(j + 1) }))), 'Rule detection: four sets of figures');
  return fixed({
    en: `Rule: ${r.en} Which set of figures (a)–(d) follows this rule? [Set (a), fig. 2: ${desc(rows[0].c[1])}]`,
    bn: `নিয়ম: ${r.bn} কোন চিত্র-সেট (a)–(d) এই নিয়ম মানে? [সেট (a), চিত্র 2: ${desc(rows[0].c[1])}]`,
    opts: L4, ans: L4[k], fig,
    steps: [
      'প্রতিটি সেটে চিত্র 1→2, 2→3, 3→4 — তিনটি ধাপই নিয়মের সাথে মেলাও',
      'কেন কাজ করে: নিয়ম "প্রতি ধাপে" খাটতে হবে, তাই একটি ধাপও না মিললে সেট বাদ',
      ...rows.map((x, i) => (x.ok ? null : `${L4[i]} বাদ: ${x.why}`)).filter(Boolean),
      `উত্তর ${L4[k]}`,
    ],
    trick: 'প্রথম ধাপ (1→2) মিলিয়ে বেশিরভাগ সেট বাদ দাও, বাকিগুলোয় সব ধাপ যাচাই।',
  });
});

export const types = [
  { id: 'rot', lvl: 1, bn: 'নির্দিষ্ট কোণে ঘূর্ণন', gen: g_rot },
  { id: 'move', lvl: 1, bn: 'বাক্সের ধারে উপাদানের চলন', gen: g_move },
  { id: 'shade', lvl: 1, bn: 'ছায়া-করা ভাগের চলন', gen: g_shade },
  { id: 'count', lvl: 1, bn: 'উপাদানের সংখ্যা বাড়া/কমা', gen: g_count },
  { id: 'sides', lvl: 1, bn: 'বাহুর সংখ্যা বাড়া/কমা', gen: g_sides },
  { id: 'rotinc', lvl: 2, bn: 'বর্ধমান / পালাক্রমিক কোণে ঘূর্ণন', gen: g_rotinc },
  { id: 'moveinc', lvl: 2, bn: 'বর্ধমান / পালাক্রমিক ধাপে চলন', gen: g_moveinc },
  { id: 'twoopp', lvl: 2, bn: 'দুটি উপাদান উল্টো দিকে', gen: g_twoopp },
  { id: 'lines', lvl: 2, bn: 'রেখা যোগ / বিয়োগ', gen: g_lines },
  { id: 'alt', lvl: 2, bn: 'বিকল্প চিত্রের ধারা (1-3-5, 2-4-6)', gen: g_alt },
  { id: 'shade2', lvl: 2, bn: 'দুটি ছায়া উল্টো দিকে', gen: g_shade2 },
  { id: 'hands', lvl: 2, bn: 'দুটি কাঁটা আলাদা গতিতে', gen: g_hands },
  { id: 'middle', lvl: 3, bn: 'মাঝের অনুপস্থিত চিত্র (?)', gen: g_middle },
  { id: 'multi', lvl: 3, bn: 'তিনটি বৈশিষ্ট্য একসাথে', gen: g_multi },
  { id: 'swap', lvl: 3, bn: 'প্রতীকের স্থান অদলবদল (পালাক্রমে)', gen: g_swap },
  { id: 'growrot', lvl: 3, bn: 'ঘূর্ণন + সংখ্যা বৃদ্ধি', gen: g_growrot },
  { id: 'rule', lvl: 3, bn: 'নিয়ম শনাক্তকরণ (Rule detection)', gen: g_rule },
];

// ---------- lesson figures ----------
const ringFig = svgWrap(
  `<g transform="translate(20 10) scale(1.6)">${R([{ k: 'square', x: 50, y: 50, r: 38, w: 2 }])}${R8.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="8" fill="currentColor">${i + 1}</text>`).join('')}</g>` +
  `<g transform="translate(220 10) scale(1.6)">${R([{ k: 'circle', x: 50, y: 50, r: 34 }, { k: 'hand', x: 50, y: 50, len: 30, tip: 'arrow', rot: 0 }, { k: 'hand', x: 50, y: 50, len: 30, tip: 'arrow', rot: 90, acc: true }])}</g>` +
  `<text x="100" y="186" text-anchor="middle" font-size="12" fill="currentColor">8 ঘর (clockwise 1→8)</text><text x="300" y="186" text-anchor="middle" font-size="12" fill="currentColor">90° clockwise: ↑ → →</text>`,
  'Eight positions around a box and a 90 degree clockwise turn', 400, 196,
);
const angFig = cells([[0, 45, 90, 135, 180].map((a) => ({ body: R([{ k: 'arrow', x: 50, y: 50, r: 28, rot: a }]), cap: a + '°' }))], 'Arrow turned 0, 45, 90, 135, 180 degrees clockwise');

export const lessons = [
  {
    t: 'চিত্র-ধারা কী? (একদম শুরু থেকে)', lvl: 1, drill: ['rot', 'count'], fig: angFig,
    points: [
      'প্রশ্নে 4টি বা 5টি "প্রশ্ন-চিত্র" (problem figures) পাশাপাশি থাকে; নিচে 4টি "উত্তর-চিত্র" (a)–(d)। কাজ: ধারার পরের চিত্র বা ? -এর চিত্র বাছা।',
      'প্রতিটি চিত্র আগেরটির থেকে একটা নির্দিষ্ট নিয়মে বদলায় — যেমন ঘোরা, সরা, ছায়া সরা, সংখ্যা বাড়া।',
      'মূল ধারণা: সংখ্যা ধারায় যেমন "+3 প্রতি ধাপে", চিত্র ধারায় তেমনই "45° clockwise প্রতি ধাপে"।',
      'কেন কাজ করে: পরীক্ষক একটাই নিয়ম বারবার প্রয়োগ করে চিত্রগুলো বানিয়েছেন — 1→2 আর 2→3-এ যে পরিবর্তন, 4→5-এও সেটাই হবে।',
      'Clockwise = ঘড়ির কাঁটা যেদিকে ঘোরে (উপর → ডান → নিচ → বাঁ); anticlockwise তার উল্টো।',
      'কোণ মনে রাখো: 45° = আট ভাগের এক পাক, 90° = চার ভাগের এক পাক, 180° = আধা পাক, 360° = পুরো পাক (আগের জায়গায় ফেরত)।',
      'কৌশল: একবারে একটাই জিনিস দেখো — প্রথমে আকার, তারপর দিক, তারপর অবস্থান, তারপর ছায়া, তারপর সংখ্যা।',
    ],
    exs: [EXF(g_rot, 11), EXF(g_count, 12)],
  },
  {
    t: 'ঘূর্ণন: স্থির, বর্ধমান ও পালাক্রমিক কোণ', lvl: 1, drill: ['rot', 'rotinc', 'growrot'],
    points: [
      'ধাপ 1: চিত্র 1 ও 2-তে আকারটির একটি চিহ্নিত অংশ (তীরের মাথা, পতাকার কাপড়) কোথায় আছে দেখো।',
      'ধাপ 2: কত ডিগ্রি ও কোন দিকে ঘুরল মাপো (45°-এর গুণিতকে)। 2→3-তে একই কিনা যাচাই।',
      'স্থির কোণ: প্রতিবার একই কোণ। বর্ধমান: 45°, 90°, 135° … । পালাক্রমিক: 90° CW, 45° ACW, 90° CW …',
      'কেন কাজ করে: কোণগুলো একটা সংখ্যা ধারা — সংখ্যা ধারার নিয়মে পরের কোণ বের করে চিত্রে বসাও।',
      '135° clockwise = 225° anticlockwise; 180° দুই দিকেই সমান — তাই 180°-এ দিক দেখার দরকার নেই।',
      'ফাঁদ: পতাকা/L-এর মতো অসম আকারের উল্টো (mirror) রূপ ঘুরিয়ে কখনো পাওয়া যায় না — উত্তরে তা থাকলে বাদ।',
    ],
    exs: [EXF(g_rotinc, 21), EXF(g_growrot, 22)],
  },
  {
    t: 'চলন: কোণ ও বাহুর মাঝ বরাবর সরা', lvl: 1, drill: ['move', 'moveinc', 'twoopp'], fig: ringFig,
    points: [
      'বাক্সের ধারে 8টি ঘর: 4টি কোণ + 4টি বাহুর মাঝ। ঘরগুলোকে 1–8 নম্বর দাও (clockwise)।',
      'প্রতি ধাপে উপাদান কত ঘর সরল আর কোন দিকে — এটাই নিয়ম। "অর্ধেক ধাপ" = কোণ থেকে বাহুর মাঝ।',
      'কেন কাজ করে: নম্বর দিলে চলন একটা সংখ্যা ধারা হয়ে যায় (mod 8) — 7 + 3 = 10 → 10 − 8 = 2 নম্বর ঘর।',
      'বর্ধমান ধাপ: 1, 2, 3 ঘর …; পালাক্রমিক: 1, 2, 1, 2 …',
      'দুটি উপাদান থাকলে প্রতিটির ধারা আলাদা করে লেখো — প্রায়ই একটা CW আর অন্যটা ACW।',
    ],
    exs: [EXF(g_move, 31), EXF(g_twoopp, 32)],
  },
  {
    t: 'ছায়া, সংখ্যা ও রেখা: গুনে ফেলার পদ্ধতি', lvl: 2, drill: ['shade', 'shade2', 'count', 'sides', 'lines'],
    points: [
      'ছায়া সরা: ভাগ-করা বৃত্ত/বর্গে ছায়া-করা ভাগকে নম্বর দাও; প্রতি চিত্রে নম্বরের পার্থক্যই নিয়ম।',
      'সংখ্যা: প্রতিটি চিত্রের উপাদান গুনে নিচে লেখো — 2, 3, 4, 5 বা 7, 5, 3 — এটা সাধারণ সংখ্যা ধারা।',
      'বাহু: ত্রিভুজ (3) → বর্গ (4) → পঞ্চভুজ (5) — আকারের নাম নয়, বাহুর সংখ্যা ধরো।',
      'রেখা যোগ/বিয়োগ: কটা রেখা আর কোথায় — দুটোই নিয়মের অংশ।',
      'কেন কাজ করে: যা গোনা যায় তা সংখ্যায় বদলালে চোখের ভুল কমে, আর সংখ্যা ধারার জানা নিয়ম খাটানো যায়।',
      'ফাঁদ: সংখ্যা ঠিক কিন্তু আকার/ছায়া বদলানো বিকল্প — একটা বৈশিষ্ট্য মিললেই উত্তর নয়।',
    ],
    exs: [EXF(g_shade, 41), EXF(g_lines, 42)],
  },
  {
    t: 'বিকল্প ধারা ও মাঝের ? চিত্র', lvl: 2, drill: ['alt', 'middle', 'hands'],
    points: [
      'পাশাপাশি চিত্রে মিল না পেলে 1, 3, 5 আর 2, 4, 6 আলাদা করে দেখো — দুটি ধারা পালা করে বসানো।',
      'পরের চিত্র কোন ধারার পালা, সেটা আগে ঠিক করো: 6 নম্বর হলে জোড় ধারা (2, 4 থেকে)।',
      '? মাঝখানে হলে: বাঁ দিক থেকে এক ধাপ এগিয়ে উত্তর বের করো, তারপর সেখান থেকে আর এক ধাপ এগিয়ে ডানের চিত্র মেলে কিনা দেখো।',
      'কেন কাজ করে: সঠিক চিত্র দুই প্রতিবেশীর সাথেই নিয়মে বাঁধা — দুই দিক থেকে যাচাই হলে ভুলের সুযোগ থাকে না।',
      'ফাঁদ: বিকল্পে পাশের প্রশ্ন-চিত্রের হুবহু কপি থাকে।',
    ],
    exs: [EXF(g_alt, 51), EXF(g_middle, 52)],
  },
  {
    t: 'বহু-উপাদান: প্রতিটি বৈশিষ্ট্য আলাদা ধারা', lvl: 3, drill: ['multi', 'swap', 'twoopp', 'shade2'],
    points: [
      'চিত্রে 2–4টি উপাদান থাকলে প্রত্যেকটার জন্য আলাদা লাইন লেখো: কী বদলায় (দিক/অবস্থান/ছায়া/সংখ্যা) ও কীভাবে।',
      'অদলবদল (interchange): একটি প্রতীক ধরে তার যাত্রাপথ দেখো — উপর-নিচ, পাশাপাশি, কোণাকুণি বা এক কোণ ঘোরা।',
      'কেন কাজ করে: প্রতিটি উপাদান স্বাধীনভাবে নিজের নিয়ম মানে; সব মিলিয়ে একটাই বিকল্প প্রতিটি নিয়ম মানে।',
      'Elimination ক্রম: সবচেয়ে সহজ বৈশিষ্ট্য (ছায়া/সংখ্যা) → অবস্থান → দিক।',
      'প্রতিটি ভুল বিকল্প সাধারণত ঠিক একটি বৈশিষ্ট্যে ভুল — তাই প্রতি বৈশিষ্ট্যে অন্তত একটি বিকল্প বাদ যায়।',
    ],
    exs: [EXF(g_multi, 61), EXF(g_swap, 62)],
  },
  {
    t: 'নিয়ম শনাক্তকরণ (Rule detection)', lvl: 3, drill: ['rule'],
    points: [
      'এখানে নিয়মটা বলা থাকে, আর 4টি চিত্র-সেট দেওয়া থাকে — যে সেট প্রতিটি ধাপে নিয়ম মানে সেটাই উত্তর।',
      'প্রতিটি সেটে 1→2, 2→3, 3→4 — তিনটি ধাপই যাচাই করো; একটিও না মিললে বাদ।',
      'কেন কাজ করে: "প্রতি ধাপে" মানে সব ধাপে — একটি ব্যতিক্রমই নিয়ম ভাঙার জন্য যথেষ্ট।',
      'নিয়মের শব্দ খুঁটিয়ে পড়ো: clockwise/anticlockwise, 45°/90°, "এক কোণ" (মাঝের ঘর নয়), "এক করে"।',
    ],
    exs: [EXF(g_rule, 71)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['rot', 'move', 'multi', 'middle', 'rule'],
    points: [
      'শুধু শেষ দুটি প্রশ্ন-চিত্র থেকে নিয়ম ধরো, প্রথম দুটি দিয়ে যাচাই — সময় বাঁচে।',
      'সবচেয়ে সহজ বৈশিষ্ট্য দিয়ে শুরু: সংখ্যা/ছায়া দেখে 2টি বিকল্প বাদ, তারপর দিক/অবস্থান।',
      'কোণের আন্দাজ: তীরের মাথা 8টি দিকের কোনটিতে — ↑ ↗ → ↘ ↓ ↙ ← ↖ — নাম দিয়ে লেখো।',
      'ঘরে নম্বর দাও (mod 8): চলনকে যোগ-বিয়োগে বদলাও।',
      'কেন কাজ করে: প্রতিটি ভুল বিকল্প সাধারণত একটি বৈশিষ্ট্যে ভুল, তাই বৈশিষ্ট্য-ধরে-বাদ (elimination) সবচেয়ে দ্রুত।',
      'মিল না পেলে: বিকল্প ধারা (1-3-5) → বর্ধমান ধাপ (1, 2, 3) → দুটি উপাদান উল্টো দিকে — এই ক্রমে ভাবো।',
    ],
    exs: [EXF(g_hands, 81), EXF(g_growrot, 82)],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, types, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
export const notes = {
  concept: [
    'চিত্র-ধারা = সংখ্যা-ধারার ছবি সংস্করণ: প্রতি ধাপে একটা নির্দিষ্ট পরিবর্তন বারবার ঘটে।',
    'পরিবর্তন মাত্র কয়েক ধরনের: ঘোরা, সরা, ছায়া বদলানো/সরা, সংখ্যা বাড়া-কমা, যোগ-বিয়োগ, অদলবদল।',
    'প্রতিটি উপাদানকে আলাদা দেখো — দুটি উপাদান দুটি আলাদা নিয়ম মানতে পারে।',
    'Clockwise (CW) = ঘড়ির কাঁটার দিক; anticlockwise (ACW) = উল্টো। 45° = 1/8 পাক, 90° = 1/4 পাক।',
    'বাক্সের ধারে 8টি ঘর (কোণ + বাহুর মাঝ); নম্বর দিলে চলন যোগ-বিয়োগ (mod 8)।',
    'কোণ/ধাপ/সংখ্যা নিজেরাই ধারা হতে পারে: 45, 90, 135 বা 1, 2, 3 বা 1, 2, 1, 2।',
    'মিল না পেলে বিকল্প চিত্রের ধারা (1-3-5 / 2-4-6) দেখো।',
    'উত্তর পেয়ে উল্টো দিক থেকে যাচাই করো (মাঝের ?-তে দুই দিক থেকে)।',
    'Rule detection-এ নিয়ম দেওয়া থাকে — প্রতিটি ধাপে যাচাই করে সেট বাছো।',
  ],
  patterns: [
    P('স্থির কোণে ঘূর্ণন', 'দেখলেই বুঝবে: একটাই আকার, প্রতি চিত্রে শুধু মুখের দিক বদলায়।', ['চিহ্নিত অংশের দিক 1→2 মাপো', '2→3-এ একই কিনা যাচাই', 'শেষ চিত্রে আর একবার ঘোরাও'], EXF(g_rot, 101), ['rot'], '8টি দিক ↑ ↗ → ↘ ↓ ↙ ← ↖ ক্রমে গোনো', 'উল্টো (mirror) রূপকে ঘোরানো রূপ ভেবো না'),
    P('বর্ধমান কোণে ঘূর্ণন', 'দেখলেই বুঝবে: 1→2 ছোট ঘোরা, পরে বড় বড় ঘোরা।', ['প্রতি ধাপের কোণ লেখো', 'কোণের ধারা (45, 90, 135…) থেকে পরের কোণ', 'প্রয়োগ করো'], EXF(g_rotinc, 102), ['rotinc'], 'কোণের পার্থক্য AP', 'শেষ কোণ আবার প্রয়োগ করা'),
    P('পালাক্রমিক ঘূর্ণন', 'দেখলেই বুঝবে: একবার এক দিকে, পরের বার উল্টো দিকে।', ['দুটি আলাদা ধাপ চিহ্নিত করো', 'পরের ধাপ কোন পালার দেখো'], EXF(g_rotinc, 103), ['rotinc']),
    P('এক উপাদানের চলন', 'দেখলেই বুঝবে: ছোট একটা আকার বাক্সের ধারে জায়গা বদলায়।', ['8টি ঘরে নম্বর দাও', 'প্রতি ধাপের ঘর-পার্থক্য', 'শেষ ঘর + ধাপ (mod 8)'], EXF(g_move, 104), ['move'], 'কোণ থেকে কোণ = 2 ঘর'),
    P('বর্ধমান/পালাক্রমিক চলন', 'দেখলেই বুঝবে: লাফ ক্রমশ বড় হয় বা ছোট-বড় পালা করে।', ['লাফগুলো লেখো (1, 2, 3 / 1, 2, 1)', 'পরের লাফ বের করো'], EXF(g_moveinc, 105), ['moveinc']),
    P('দুটি উপাদান উল্টো দিকে', 'দেখলেই বুঝবে: দুটি ছোট আকার, একটি CW অন্যটি ACW।', ['প্রথমটি ধরে বিকল্প বাদ', 'দ্বিতীয়টি ধরে বাকি বাদ'], EXF(g_twoopp, 106), ['twoopp'], undefined, 'দুটির জায়গা অদলবদল করা বিকল্প'),
    P('ছায়া সরা', 'দেখলেই বুঝবে: ভাগ-করা বৃত্ত/বর্গে একটা ভাগ কালো, সেটা জায়গা বদলায়।', ['ভাগে নম্বর দাও', 'প্রতি ধাপে কত ভাগ সরে', 'প্রয়োগ'], EXF(g_shade, 107), ['shade']),
    P('দুটি ছায়া দুই দিকে', 'দেখলেই বুঝবে: গাঢ় ও হালকা দুটি ভাগ, আলাদা গতিতে।', ['গাঢ়টির নিয়ম', 'হালকাটির নিয়ম', 'দুটো একসাথে মেলে এমন বিকল্প'], EXF(g_shade2, 108), ['shade2']),
    P('সংখ্যা বাড়া/কমা', 'দেখলেই বুঝবে: একই আকার, প্রতি চিত্রে সংখ্যা বদলায়।', ['গুনে সংখ্যা ধারা লেখো', 'পরের সংখ্যা', 'আকার/ছায়া অপরিবর্তিত কিনা দেখো'], EXF(g_count, 109), ['count']),
    P('বাহুর সংখ্যা', 'দেখলেই বুঝবে: ত্রিভুজ → চতুর্ভুজ → পঞ্চভুজ…', ['বাহু গোনো', 'পরের সংখ্যা'], EXF(g_sides, 110), ['sides']),
    P('রেখা যোগ/বিয়োগ', 'দেখলেই বুঝবে: প্রতি চিত্রে একটা করে রেখা বাড়ে বা কমে।', ['রেখা গোনো', 'কোন প্রান্তে যোগ/বাদ দেখো'], EXF(g_lines, 111), ['lines'], undefined, 'সংখ্যা ঠিক কিন্তু ভুল প্রান্তে রেখা'),
    P('বিকল্প চিত্রের ধারা', 'দেখলেই বুঝবে: পাশাপাশি চিত্রে মিল নেই, কিন্তু 1, 3, 5 একে অপরের মতো।', ['বিজোড় ও জোড় চিত্র আলাদা করো', 'যে ধারার পালা তার নিয়ম প্রয়োগ'], EXF(g_alt, 112), ['alt']),
    P('মাঝের ? চিত্র', 'দেখলেই বুঝবে: ? প্রথম বা মাঝের দিকে।', ['বাকি চিত্র থেকে নিয়ম', 'বাঁ দিক থেকে এক ধাপ', 'ডান দিক দিয়ে যাচাই'], EXF(g_middle, 113), ['middle']),
    P('দুটি কাঁটা', 'দেখলেই বুঝবে: বৃত্তে দুটি কাঁটা, আলাদা গতিতে ঘোরে।', ['প্রতিটি কাঁটার কোণ আলাদা মাপো', 'প্রয়োগ'], EXF(g_hands, 114), ['hands']),
    P('তিন বৈশিষ্ট্য একসাথে', 'দেখলেই বুঝবে: ঘোরা + সরা + ছায়া — সব একসাথে।', ['প্রতিটি বৈশিষ্ট্যের নিয়ম আলাদা লেখো', 'এক এক করে বিকল্প বাদ'], EXF(g_multi, 115), ['multi'], 'ছায়া → অবস্থান → দিক ক্রমে বাদ'),
    P('প্রতীক অদলবদল', 'দেখলেই বুঝবে: চার কোণে চারটি আলাদা প্রতীক, জায়গা বদলায়।', ['একটি প্রতীকের পথ ধরো', 'কোন অদলবদল (উপর-নিচ/পাশাপাশি/কোণাকুণি) চিহ্নিত করো', 'পালার ক্রম মেনে পরের ধাপ'], EXF(g_swap, 116), ['swap']),
    P('ঘোরা + সংখ্যা বৃদ্ধি', 'দেখলেই বুঝবে: দণ্ড ঘোরে আর প্রতিবার দাগ বাড়ে।', ['দাগ গোনো', 'দিক মাপো'], EXF(g_growrot, 117), ['growrot']),
    P('নিয়ম শনাক্তকরণ', 'দেখলেই বুঝবে: প্রশ্নেই নিয়ম লেখা, বিকল্পগুলো পুরো চিত্র-সেট।', ['প্রতিটি সেটের প্রতিটি ধাপ যাচাই', 'একটি ধাপ না মিললেই বাদ'], EXF(g_rule, 118), ['rule']),
  ],
  mistakes: [
    'Clockwise আর anticlockwise গুলিয়ে ফেলা — ঘড়ির কাঁটা: উপর → ডান → নিচ।',
    'শুধু 1→2 দেখে নিয়ম ধরা; 2→3-এ যাচাই না করা।',
    'দুটি উপাদানকে একসাথে ভাবা — আলাদা না দেখলে উল্টো-দিকের নিয়ম চোখে পড়ে না।',
    'সংখ্যা মিলেছে বলে উত্তর বাছা, অথচ আকার/ছায়া বদলে গেছে।',
    'বিকল্প ধারায় ভুল পালার নিয়ম প্রয়োগ করা।',
    'উল্টে যাওয়া (mirror) চিত্রকে ঘোরানো চিত্র ভাবা।',
    'মাঝের ?-তে পাশের প্রশ্ন-চিত্রের কপি বেছে নেওয়া।',
  ],
  revise: [
    'Clockwise: ↑ → ↗ → → → ↘ → ↓ → ↙ → ← → ↖',
    '45° = 1/8 turn, 90° = 1/4 turn, 180° = 1/2 turn, 360° = full turn',
    '135° CW = 225° ACW; 180° CW = 180° ACW',
    'Box has 8 positions: 4 corners + 4 mid-sides; corner to next corner = 2 positions',
    'Position after k steps = (start + k × step) mod 8',
    'Angles/steps can form a series: 45, 90, 135 … or 1, 2, 1, 2 …',
    'No pattern in neighbours ⇒ check figures 1-3-5 and 2-4-6 separately',
    'Several elements ⇒ one rule per element',
    'Middle ? ⇒ verify from both sides',
    'Elimination order: count/shading → position → direction',
  ],
};

export default { id: 'figseries', icon: '▸◆', en: 'Figure Series (Non-Verbal)', bn: 'চিত্র-ধারা', color: '#0e7490', types, lessons, notes, calcs: [] };
