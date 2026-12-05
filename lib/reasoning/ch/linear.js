// Linear seating arrangement. Also exports the arrangement engine used by circular.js and puzzle.js:
// random solution → clue pool generated from it → clues added until a brute-force filter over ALL
// assignments leaves exactly one → questions answered from that unique solution.
import { ri, pick, shuffle, sample, svgWrap, label, shape } from '../kit.js';
import { mkS, mk } from '../../util.js';

// ======================= ENGINE (shared) =======================
const PC = {}, PI = {}, BC = {};
/** All permutations of 0..n-1 as Int8Array (p[item] = slot). Cached. */
export function perms(n) {
  if (PC[n]) return PC[n];
  const out = [], a = [], used = Array(n).fill(false);
  (function rec() {
    if (a.length === n) { out.push(Int8Array.from(a)); return; }
    for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; a.push(i); rec(); a.pop(); used[i] = false; }
  })();
  return (PC[n] = out);
}
export function permInv(n) {
  if (PI[n]) return PI[n];
  return (PI[n] = perms(n).map((p) => { const q = new Int8Array(n); p.forEach((v, i) => (q[v] = i)); return q; }));
}
export const cached = (key, fn) => BC[key] || (BC[key] = fn());
const masks = (n) => cached('mask' + n, () => Array.from({ length: 1 << n }, (_, m) => Int8Array.from({ length: n }, (_, i) => (m >> i) & 1)));
export const withFaces = (list, n) => list.flatMap((c) => masks(n).map((f) => ({ p: c.p, f })));
/** Add an attribute layer: the first k persons get a permutation of k items. */
export const withAttr = (list, k) => {
  const P = perms(k), I = permInv(k);
  return list.flatMap((c) => P.map((a, i) => ({ p: c.p, f: c.f, a, ia: I[i] })));
};

/** Greedy clue adder: each round tries up to 3 fresh clues, keeps the one that removes most candidates. */
export function solve(cands, gen, target = 1, maxTries = 160) {
  const clues = [], trace = [], seen = new Set();
  for (let t = 0; t < maxTries && cands.length > target; t++) {
    let best = null, bestL = null;
    for (let b = 0; b < 3; b++) {
      const cl = gen();
      if (!cl || seen.has(cl.en)) continue;
      const Ls = cands.filter(cl.f);
      if (Ls.length < cands.length && (!bestL || Ls.length < bestL.length)) { best = cl; bestL = Ls; }
    }
    if (best) { seen.add(best.en); clues.push(best); trace.push(bestL.length); cands = bestL; }
  }
  return cands.length <= target ? { clues, trace, cands } : null;
}

/** Run fn with a seeded Math.random (deterministic lesson / notes examples). */
export function seeded(seed, fn) {
  const orig = Math.random;
  let s = seed >>> 0;
  Math.random = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = orig; }
}

// ---------- words ----------
export const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
export const ORDB = ['', 'প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ', 'সপ্তম', 'অষ্টম', 'নবম', 'দশম', 'একাদশ', 'দ্বাদশ'];
export const WN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const WNB = ['শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো'];
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const POS_EN = ['', 'Immediate', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'];
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split('');
const PEOPLE = ['Amit', 'Bina', 'Chetan', 'Dipa', 'Esha', 'Farhan', 'Gopal', 'Hema', 'Irfan', 'Jaya', 'Kunal', 'Lata', 'Mohan', 'Nisha', 'Om', 'Puja', 'Rahul', 'Sima', 'Tarun', 'Uma'];
/** n distinct names: single letters (sorted) or Indian first names. */
export function names(n, words = Math.random() < 0.25) {
  if (words) return sample(PEOPLE, n).sort();
  const start = ri(0, LETTERS.length - n);
  return Math.random() < 0.5 ? LETTERS.slice(start, start + n) : sample(LETTERS, n).sort();
}
export const ATTS = [
  { en: 'colour', items: ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black', 'Pink', 'Orange'] },
  { en: 'fruit', items: ['Apple', 'Mango', 'Banana', 'Guava', 'Grapes', 'Papaya', 'Litchi', 'Kiwi'] },
  { en: 'flower', items: ['Rose', 'Lily', 'Lotus', 'Jasmine', 'Tulip', 'Marigold', 'Daisy', 'Orchid'] },
  { en: 'sport', items: ['Cricket', 'Football', 'Hockey', 'Tennis', 'Chess', 'Kabaddi', 'Badminton', 'Golf'] },
];
export const pickAtt = (k) => { const A = pick(ATTS); return { en: A.en, items: sample(A.items, k) }; };

// ---------- refs: a person index or { a: itemIndex } ("the one who likes …") ----------
export const R = (c, r) => (typeof r === 'number' ? r : c.ia[r.a]);
export const P = (c, r) => c.p[R(c, r)];
export const E = (Z, r) => (typeof r === 'number' ? Z.nm[r] : `the one who likes ${Z.att.items[r.a]}`);
export const B = (Z, r) => (typeof r === 'number' ? Z.nm[r] : `${Z.att.items[r.a]}-প্রেমী`);
export const G = (Z, r) => (typeof r === 'number' ? `${Z.nm[r]}-এর` : `${Z.att.items[r.a]}-প্রেমীর`);
export const isAttr = (r) => typeof r !== 'number';
/** refs for persons xs; when A, at least one becomes an attribute ref (only persons < Z.attK carry items). */
export function refs(Z, xs, A) {
  const can = xs.map((x) => A && Z.att && x < Z.attK);
  const out = xs.map((x, i) => (can[i] && Math.random() < 0.45 ? { a: Z.S.a[x] } : x));
  if (A && !out.some(isAttr)) {
    const ok = can.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    if (!ok.length) return null;
    const i = pick(ok);
    out[i] = { a: Z.S.a[xs[i]] };
  }
  return out;
}
const sideEn = (s) => (s > 0 ? 'right' : 'left');
const sideBn = (s) => (s > 0 ? 'ডান' : 'বাঁ');
export const relEn = (k, s) => (k === 1 ? `immediately to the ${sideEn(s)} of` : `${ORD[k]} to the ${sideEn(s)} of`);
export const relBn = (k, s) => (k === 1 ? `ঠিক ${s > 0 ? 'ডানে' : 'বাঁয়ে'}` : `${sideBn(s)} দিক থেকে ${ORDB[k]} স্থানে`);
export const posTxt = (k, s) => (k === 1 ? `Immediate ${sideEn(s)}` : `${POS_EN[k]} to the ${sideEn(s)}`);

// ---------- topologies ----------
/** Single row, seats 0..n-1 from West to East. dir: 1 all face North, -1 all face South, 0 mixed (c.f[x]=1 → South). */
export const LIN = (n, dir) => ({
  kind: 'lin', n, dir, cyc: false,
  rd: dir ? () => dir : (c, x) => (c.f[x] ? -1 : 1),
  mv: (s, d) => (s + d >= 0 && s + d < n ? s + d : -1),
});
/** Round / square / rectangular table, seats 0..n-1 clockwise (seen from above). mode: 'in' | 'out' | 'mix' | 'cornerIn' | 'cornerOut'.
 *  Facing centre → right hand = anticlockwise (−1); facing outside → right = clockwise (+1). */
export const CIR = (n, mode, shape = 'circle') => ({
  kind: 'cir', n, mode, shape, cyc: true,
  rd: mode === 'in' ? () => -1 : mode === 'out' ? () => 1 : mode === 'mix' ? (c, x) => (c.f[x] ? 1 : -1)
    : mode === 'cornerIn' ? (c, x) => (c.p[x] % 2 === 0 ? -1 : 1) : (c, x) => (c.p[x] % 2 === 0 ? 1 : -1),
  mv: (s, d) => (((s + d) % n) + n) % n,
});
export const seatInv = (c, n) => { const v = Array(n).fill(null); c.p.forEach((s, x) => (v[s] = x)); return v; };
const FACE_EN = { lin: ['north', 'south'], cir: ['the centre', 'outside (away from the centre)'] };
const FACE_BN = { lin: ['উত্তরমুখী', 'দক্ষিণমুখী'], cir: ['কেন্দ্রমুখী', 'বাইরের দিকে মুখ করে'] };
export const faceOf = (Z, c, x) => (Z.T.kind === 'lin' ? (Z.T.dir ? (Z.T.dir > 0 ? 0 : 1) : c.f[x]) : Z.T.mode === 'in' ? 0 : Z.T.mode === 'out' ? 1 : Z.T.mode === 'mix' ? c.f[x] : (Z.T.rd(c, x) > 0 ? 1 : 0));
export const faceEn = (Z, x, c = Z.S) => FACE_EN[Z.T.kind][faceOf(Z, c, x)];
export const faceBn = (Z, x, c = Z.S) => FACE_BN[Z.T.kind][faceOf(Z, c, x)];

// ---------- clue kinds (row / table) ----------
const cyd = (T, a, b) => { const d = (((b - a) % T.n) + T.n) % T.n; return Math.min(d, T.n - d); };
const isAdj = (T, a, b) => (T.cyc ? cyd(T, a, b) === 1 : Math.abs(a - b) === 1);
const atEnd = (T, s) => s === 0 || s === T.n - 1;
const CK = {
  rel(Z, A) {
    const { T, S } = Z, y = ri(0, Z.n - 1), k = pick(T.cyc ? [1, 1, 2, 2, 3] : [1, 1, 2, 2, 3, 3, 4]), s = pick([1, -1]);
    const t = T.mv(S.p[y], k * s * T.rd(S, y));
    if (t < 0 || (T.cyc && k * 2 >= T.n)) return null;
    const x = Z.inv[t], rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    return {
      en: `${cap(E(Z, X))} sits ${relEn(k, s)} ${E(Z, Y)}.`, bn: `${B(Z, X)}, ${G(Z, Y)} ${relBn(k, s)} বসে।`,
      f: (c) => { const yy = R(c, Y), u = T.mv(c.p[yy], k * s * T.rd(c, yy)); return u >= 0 && u === P(c, X); },
    };
  },
  betw(Z, A) {
    const { T, S } = Z, [x, y] = sample([...Array(Z.n).keys()], 2), rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    if (!T.cyc) {
      const g = Math.abs(S.p[x] - S.p[y]) - 1;
      if (g < 1) return null;
      return {
        en: `Only ${g === 1 ? 'one person sits' : WN[g] + ' persons sit'} between ${E(Z, X)} and ${E(Z, Y)}.`,
        bn: `${B(Z, X)} ও ${G(Z, Y)} মাঝে কেবল ${g} জন বসে।`,
        f: (c) => Math.abs(P(c, X) - P(c, Y)) - 1 === g,
      };
    }
    const s = pick([1, -1]), d = (((S.p[y] - S.p[x]) * s * T.rd(S, x)) % T.n + T.n) % T.n, g = d - 1;
    if (g < 1) return null;
    return {
      en: `Only ${g === 1 ? 'one person sits' : WN[g] + ' persons sit'} between ${E(Z, X)} and ${E(Z, Y)} when counted from the ${sideEn(s)} of ${E(Z, X)}.`,
      bn: `${G(Z, X)} ${sideBn(s)} দিক থেকে গুনলে ${B(Z, X)} ও ${G(Z, Y)} মাঝে কেবল ${g} জন বসে।`,
      f: (c) => { const xx = R(c, X); return ((((P(c, Y) - c.p[xx]) * s * T.rd(c, xx)) % T.n) + T.n) % T.n === d; },
    };
  },
  adj(Z, A) {
    const { T, S } = Z, x = ri(0, Z.n - 1), nb = Z.inv.filter((v, s) => v != null && isAdj(T, S.p[x], s)), y = pick(nb);
    const rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    return { en: `${cap(E(Z, X))} sits next to ${E(Z, Y)}.`, bn: `${B(Z, X)} ও ${B(Z, Y)} পাশাপাশি (immediate neighbour) বসে।`, f: (c) => isAdj(T, P(c, X), P(c, Y)) };
  },
  nadj(Z, A) {
    const { T, S } = Z, [x, y] = sample([...Array(Z.n).keys()], 2);
    if (isAdj(T, S.p[x], S.p[y])) return null;
    const rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    return { en: `${cap(E(Z, X))} is not an immediate neighbour of ${E(Z, Y)}.`, bn: `${B(Z, X)}, ${G(Z, Y)} immediate neighbour নয়।`, f: (c) => !isAdj(T, P(c, X), P(c, Y)) };
  },
  neither(Z, A) {
    const { T, S } = Z, [z, x, y] = sample([...Array(Z.n).keys()], 3);
    if (isAdj(T, S.p[x], S.p[z]) || isAdj(T, S.p[y], S.p[z])) return null;
    const rr = refs(Z, [x, y, z], A);
    if (!rr) return null;
    const [X, Y, W] = rr;
    return {
      en: `Neither ${E(Z, X)} nor ${E(Z, Y)} sits next to ${E(Z, W)}.`, bn: `${B(Z, X)} বা ${B(Z, Y)} — কেউই ${G(Z, W)} পাশে বসে না।`,
      f: (c) => !isAdj(T, P(c, X), P(c, W)) && !isAdj(T, P(c, Y), P(c, W)),
    };
  },
  end(Z, A) {
    const { T, S } = Z;
    if (T.cyc) return null;
    const x = ri(0, Z.n - 1), e = atEnd(T, S.p[x]), rr = refs(Z, [x], A);
    if (!rr || (!e && Math.random() < 0.3)) return null;
    const [X] = rr;
    return e
      ? { en: `${cap(E(Z, X))} sits at one of the extreme ends of the row.`, bn: `${B(Z, X)} সারির কোনো এক প্রান্তে বসে।`, f: (c) => atEnd(T, P(c, X)) }
      : { en: `${cap(E(Z, X))} does not sit at any of the extreme ends.`, bn: `${B(Z, X)} কোনো প্রান্তে বসে না।`, f: (c) => !atEnd(T, P(c, X)) };
  },
  abs(Z, A) {
    const { T, S } = Z;
    if (T.cyc || !T.dir) return null;
    const x = ri(0, Z.n - 1), s = S.p[x], fromL = T.dir > 0 ? s + 1 : Z.n - s, fromR = Z.n + 1 - fromL;
    const useL = fromL <= fromR ? Math.random() < 0.8 : Math.random() < 0.2, k = useL ? fromL : fromR, w = useL ? 'left' : 'right';
    if (k > 4) return null;
    const rr = refs(Z, [x], A);
    if (!rr) return null;
    const [X] = rr;
    return {
      en: k === 1 ? `${cap(E(Z, X))} sits at the extreme ${w} end of the row.` : `${cap(E(Z, X))} sits ${ORD[k]} from the ${w} end of the row.`,
      bn: k === 1 ? `${B(Z, X)} সারির একদম ${w === 'left' ? 'বাঁ' : 'ডান'} প্রান্তে বসে।` : `${B(Z, X)} ${w === 'left' ? 'বাঁ' : 'ডান'} প্রান্ত থেকে ${ORDB[k]} স্থানে বসে।`,
      f: (c) => P(c, X) === s,
    };
  },
  same(Z, A) {
    const { T, S } = Z;
    if (T.cyc) return null;
    for (let t = 0; t < 12; t++) {
      const [x, y, u, v] = sample([...Array(Z.n).keys()], 4), g = Math.abs(S.p[x] - S.p[y]);
      if (g >= 2 && g === Math.abs(S.p[u] - S.p[v])) {
        const rr = refs(Z, [x, y, u, v], A);
        if (!rr) return null;
        const [X, Y, U, V] = rr;
        return {
          en: `As many persons sit between ${E(Z, X)} and ${E(Z, Y)} as between ${E(Z, U)} and ${E(Z, V)}.`,
          bn: `${B(Z, X)} ও ${G(Z, Y)} মাঝে যতজন বসে, ${B(Z, U)} ও ${G(Z, V)} মাঝেও ঠিক ততজন বসে।`,
          f: (c) => Math.abs(P(c, X) - P(c, Y)) === Math.abs(P(c, U) - P(c, V)),
        };
      }
    }
    return null;
  },
  side(Z, A) {
    const { T, S } = Z;
    if (T.cyc) return null;
    const [x, y] = sample([...Array(Z.n).keys()], 2), d = (S.p[x] - S.p[y]) * T.rd(S, y);
    if (Math.abs(d) < 2) return null;
    const s = d > 0 ? 1 : -1, rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    return {
      en: `${cap(E(Z, X))} sits somewhere to the ${sideEn(s)} of ${E(Z, Y)}.`, bn: `${B(Z, X)}, ${G(Z, Y)} ${sideBn(s)} দিকে কোথাও বসে (ঠিক পাশে নাও হতে পারে)।`,
      f: (c) => { const yy = R(c, Y); return (P(c, X) - c.p[yy]) * s * T.rd(c, yy) > 0; },
    };
  },
  cnt(Z, A) {
    const { T, S } = Z;
    if (T.cyc) return null;
    const x = ri(0, Z.n - 1), s = pick([1, -1]), dd = s * T.rd(S, x), k = dd > 0 ? Z.n - 1 - S.p[x] : S.p[x];
    const rr = refs(Z, [x], A);
    if (!rr) return null;
    const [X] = rr;
    return {
      en: k === 0 ? `No one sits to the ${sideEn(s)} of ${E(Z, X)}.` : `Only ${k === 1 ? 'one person sits' : WN[k] + ' persons sit'} to the ${sideEn(s)} of ${E(Z, X)}.`,
      bn: k === 0 ? `${G(Z, X)} ${sideBn(s)} দিকে কেউ বসে না।` : `${G(Z, X)} ${sideBn(s)} দিকে কেবল ${k} জন বসে।`,
      f: (c) => { const xx = R(c, X), q = s * T.rd(c, xx); return (q > 0 ? Z.n - 1 - c.p[xx] : c.p[xx]) === k; },
    };
  },
  nrel(Z, A) {
    const { T, S } = Z, [x, y] = sample([...Array(Z.n).keys()], 2), k = ri(1, 3), s = pick([1, -1]);
    if (T.mv(S.p[y], k * s * T.rd(S, y)) === S.p[x]) return null;
    const rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    return {
      en: `${cap(E(Z, X))} does not sit ${relEn(k, s)} ${E(Z, Y)}.`, bn: `${B(Z, X)}, ${G(Z, Y)} ${relBn(k, s)} বসে না।`,
      f: (c) => { const yy = R(c, Y); return T.mv(c.p[yy], k * s * T.rd(c, yy)) !== P(c, X); },
    };
  },
  opp(Z, A) {
    const { T, S } = Z;
    if (!T.cyc || T.n % 2 || T.shape === 'rect') return null;
    const x = ri(0, Z.n - 1), y = Z.inv[(S.p[x] + T.n / 2) % T.n], rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    return { en: `${cap(E(Z, X))} sits exactly opposite ${E(Z, Y)}.`, bn: `${B(Z, X)}, ${G(Z, Y)} ঠিক বিপরীতে (opposite) বসে।`, f: (c) => cyd(T, P(c, X), P(c, Y)) === T.n / 2 };
  },
  face(Z) {
    if (!Z.mix) return null;
    const x = ri(0, Z.n - 1), F = Z.S.f[x];
    return { en: `${Z.nm[x]} faces ${FACE_EN[Z.T.kind][F]}.`, bn: `${Z.nm[x]} ${FACE_BN[Z.T.kind][F]}।`, f: (c) => c.f[x] === F };
  },
  frel(Z) {
    if (!Z.mix) return null;
    const [x, y] = sample([...Array(Z.n).keys()], 2), same = Z.S.f[x] === Z.S.f[y];
    return {
      en: `${Z.nm[x]} and ${Z.nm[y]} face ${same ? 'the same direction' : 'opposite directions'}.`, bn: `${Z.nm[x]} ও ${Z.nm[y]} ${same ? 'একই' : 'বিপরীত'} দিকে মুখ করে বসে।`,
      f: (c) => (c.f[x] === c.f[y]) === same,
    };
  },
  nbf(Z) {
    if (!Z.mix) return null;
    const { T, S } = Z, x = ri(0, Z.n - 1), s = S.p[x];
    if (!T.cyc && atEnd(T, s)) return null;
    const a = Z.inv[T.mv(s, -1)], b = Z.inv[T.mv(s, 1)], same = S.f[a] === S.f[b], F = S.f[a];
    const fn = (c) => { const u = c.p[x], p1 = T.mv(u, -1), p2 = T.mv(u, 1); if (p1 < 0 || p2 < 0) return false; const q = seatOf(c, p1), r = seatOf(c, p2); return same ? c.f[q] === F && c.f[r] === F : c.f[q] !== c.f[r]; };
    return same
      ? { en: `Both the immediate neighbours of ${Z.nm[x]} face ${FACE_EN[T.kind][F]}.`, bn: `${G(Z, x)} দুই immediate neighbour-ই ${FACE_BN[T.kind][F]}।`, f: fn }
      : { en: `The immediate neighbours of ${Z.nm[x]} face opposite directions.`, bn: `${G(Z, x)} দুই immediate neighbour বিপরীত দিকে মুখ করে বসে।`, f: fn };
  },
  fcnt(Z) {
    if (!Z.mix) return null;
    const k = Z.S.f.reduce((s, v) => s + (v ? 0 : 1), 0);
    if (k < 1 || k >= Z.n) return null;
    return { en: `Only ${WN[k]} persons face ${FACE_EN[Z.T.kind][0]}.`.replace('Only one persons', 'Only one person'), bn: `কেবল ${k} জন ${FACE_BN[Z.T.kind][0]}।`, f: (c) => c.f.reduce((s, v) => s + (v ? 0 : 1), 0) === k };
  },
  corner(Z, A) {
    if (Z.T.shape !== 'square') return null;
    const x = ri(0, Z.n - 1), cr = Z.S.p[x] % 2 === 0, rr = refs(Z, [x], A);
    if (!rr) return null;
    const [X] = rr;
    return cr
      ? { en: `${cap(E(Z, X))} sits at one of the corners of the table.`, bn: `${B(Z, X)} টেবিলের কোনো এক কোণে (corner) বসে।`, f: (c) => P(c, X) % 2 === 0 }
      : { en: `${cap(E(Z, X))} sits in the middle of one of the sides of the table.`, bn: `${B(Z, X)} টেবিলের কোনো এক বাহুর মাঝখানে বসে।`, f: (c) => P(c, X) % 2 === 1 };
  },
  shortEnd(Z, A) {
    if (Z.T.shape !== 'rect') return null;
    const x = ri(0, Z.n - 1), se = Z.T.ends.includes(Z.S.p[x]), rr = refs(Z, [x], A);
    if (!rr) return null;
    const [X] = rr;
    return se
      ? { en: `${cap(E(Z, X))} sits at one of the shorter ends of the table.`, bn: `${B(Z, X)} টেবিলের কোনো এক ছোট বাহুতে (shorter end) বসে।`, f: (c) => Z.T.ends.includes(P(c, X)) }
      : { en: `${cap(E(Z, X))} sits on one of the longer sides of the table.`, bn: `${B(Z, X)} টেবিলের কোনো এক লম্বা বাহুতে বসে।`, f: (c) => !Z.T.ends.includes(P(c, X)) };
  },
  likes(Z) {
    if (!Z.att) return null;
    const x = ri(0, Z.attK - 1), a = Z.S.a[x];
    return { en: `${Z.nm[x]} likes ${Z.att.items[a]}.`, bn: `${Z.nm[x]} ${Z.att.items[a]} পছন্দ করে।`, f: (c) => c.a[x] === a };
  },
  nlikes(Z) {
    if (!Z.att) return null;
    const x = ri(0, Z.attK - 1), a = ri(0, Z.attK - 1);
    if (Z.S.a[x] === a) return null;
    if (Math.random() < 0.5) {
      const y = ri(0, Z.attK - 1);
      if (y === x || Z.S.a[y] === a) return null;
      return { en: `Neither ${Z.nm[x]} nor ${Z.nm[y]} likes ${Z.att.items[a]}.`, bn: `${Z.nm[x]} বা ${Z.nm[y]} — কেউই ${Z.att.items[a]} পছন্দ করে না।`, f: (c) => c.a[x] !== a && c.a[y] !== a };
    }
    return { en: `${Z.nm[x]} does not like ${Z.att.items[a]}.`, bn: `${Z.nm[x]} ${Z.att.items[a]} পছন্দ করে না।`, f: (c) => c.a[x] !== a };
  },
};
const seatOf = (c, s) => { for (let i = 0; i < c.p.length; i++) if (c.p[i] === s) return i; return -1; };
export { CK, isAdj, cyd };

const WSEAT = { rel: 6, betw: 4, adj: 2, nadj: 2, neither: 2, end: 2, abs: 1, same: 2, side: 2, cnt: 1, nrel: 1, opp: 2, face: 2, frel: 2, nbf: 2, fcnt: 1, corner: 3, shortEnd: 3 };
const WATT = { rel: 5, betw: 3, adj: 3, nadj: 1, neither: 1, end: 2, abs: 1, same: 1, side: 1, opp: 1, corner: 2, shortEnd: 2, likes: 1, nlikes: 3 };
const wpick = (W) => { const ks = Object.keys(W), tot = ks.reduce((s, k) => s + W[k], 0); let r = Math.random() * tot; for (const k of ks) if ((r -= W[k]) < 0) return k; return ks[0]; };
export const genFor = (Z, A, W) => () => { const k = wpick(W || (A ? WATT : WSEAT)); return CK[k] ? CK[k](Z, A) : null; };

/**
 * Build a unique puzzle. spec: { T, n, base: candidate list (all seatings), mix, att: {en, items} | null, attK, W }
 * Returns Z = { T, n, nm, att, S, inv, clues, trace, total } or null.
 */
export function buildPuzzle(spec) {
  const { T, n, base } = spec;
  for (let tries = 0; tries < 8; tries++) {
    const S0 = pick(base), Z = { T, n, nm: spec.nm || names(n), att: spec.att || null, attK: spec.attK ?? n, mix: !!spec.mix };
    let S = S0;
    if (Z.att) { const a = pick(perms(Z.attK)), ia = new Int8Array(Z.attK); a.forEach((v, i) => (ia[v] = i)); S = { p: S0.p, f: S0.f, a, ia }; }
    Z.S = S;
    Z.inv = seatInv(S, T.n);
    const st1 = solve(base, genFor(Z, false, spec.W), Z.att ? ri(1, 3) : 1);
    if (!st1) continue;
    let clues = st1.clues, trace = st1.trace, total = base.length;
    if (Z.att) {
      const joint = withAttr(st1.cands, Z.attK);
      const st2 = solve(joint, genFor(Z, true, spec.WA), 1);
      if (!st2) continue;
      total = base.length * perms(Z.attK).length;
      trace = [...trace, ...st2.trace];
      clues = [...clues, ...st2.clues];
    }
    if (clues.length > (spec.maxClues || 14)) continue;
    // interleave a little so attribute clues are not all at the end
    Z.clues = clues; Z.trace = trace; Z.total = total;
    return Z;
  }
  return null;
}

// ---------- text of the solved arrangement ----------
export function arrText(Z, c = Z.S) {
  const { T } = Z, inv = seatInv(c, T.n);
  const tag = (x) => (Z.att && x < Z.attK ? `(${Z.att.items[c.a[x]]})` : '');
  if (T.kind === 'lin') {
    const ar = (x) => (Z.mix ? (c.f[x] ? '↓' : '↑') : '');
    const body = inv.map((x) => (x == null ? '_' : Z.nm[x] + ar(x) + tag(x))).join('  ');
    return T.dir > 0 ? `বাঁ → ডান (সবাই উত্তরমুখী): ${body}` : T.dir < 0 ? `পশ্চিম → পূর্ব (সবাই দক্ষিণমুখী, তাই এদের ডান = পশ্চিম দিক): ${body}` : `পশ্চিম → পূর্ব (↑ উত্তরমুখী, ↓ দক্ষিণমুখী): ${body}`;
  }
  const mk_ = (s) => { const x = inv[s]; const fm = T.mode === 'mix' ? (c.f[x] ? '[বাইরে]' : '[ভিতরে]') : ''; const cr = T.shape === 'square' ? (s % 2 === 0 ? '{কোণ}' : '{মাঝ}') : T.shape === 'rect' && T.ends.includes(s) ? '{ছোট বাহু}' : ''; return Z.nm[x] + tag(x) + fm + cr; };
  const order = [...Array(T.n).keys()].map(mk_);
  const how = T.mode === 'in' ? 'সবাই কেন্দ্রমুখী → ডান = anticlockwise' : T.mode === 'out' ? 'সবাই বাইরের দিকে মুখ → ডান = clockwise' : T.mode === 'mix' ? 'ভিতরমুখীর ডান = anticlockwise, বাইরেমুখীর ডান = clockwise' : T.mode === 'cornerIn' ? 'কোণের লোক কেন্দ্রমুখী, মাঝের লোক বাইরেমুখী' : 'কোণের লোক বাইরেমুখী, মাঝের লোক কেন্দ্রমুখী';
  return `Clockwise ক্রমে: ${order.join(' → ')} → (আবার শুরু) [${how}]`;
}

/** Steps that explain how the clues pin down one arrangement (from the solver trace). */
export function solveSteps(Z) {
  const t = Z.trace, all = [Z.total, ...t];
  let bi = 0, br = 0;
  for (let i = 0; i < t.length; i++) { const r = all[i] / all[i + 1]; if (r > br) { br = r; bi = i; } }
  const chain = all.length > 7 ? [...all.slice(0, 3), '…', ...all.slice(-3)] : all;
  return [
    `সবচেয়ে বেশি তথ্য দেয় এমন (fixed) clue দিয়ে শুরু: "${Z.clues[bi].bn.replace(/।$/, '')}" — কেন: এটা একসাথে সবচেয়ে বেশি সম্ভাব্য বিন্যাস বাদ দেয়।`,
    `তারপর বাকি clue একটা একটা করে বসাও (negative clue শেষে)। সম্ভাব্য বিন্যাসের সংখ্যা কমে: ${chain.join(' → ')}; শেষে একটাই টেকে, তাই বিন্যাস নিশ্চিত।`,
    `চূড়ান্ত বিন্যাস — ${arrText(Z)}`,
  ];
}
export const introList = (nm) => nm.slice(0, -1).join(', ') + ' and ' + nm[nm.length - 1];
export const introListBn = (nm) => nm.slice(0, -1).join(', ') + ' ও ' + nm[nm.length - 1];

// ---------- questions (each returns { en, bn, ans, wrong, why } or null) ----------
const others = (Z, ex) => Z.nm.filter((v) => !ex.includes(v));
export const QK = {
  kth(Z) {
    const { T, S } = Z, x = ri(0, Z.n - 1), k = ri(1, T.cyc ? Math.min(3, Math.floor((T.n - 1) / 2)) : 3), s = pick([1, -1]), rd = T.rd(S, x);
    const t = T.mv(S.p[x], k * s * rd);
    if (t < 0) return null;
    const ans = Z.nm[Z.inv[t]], o = T.mv(S.p[x], -k * s * rd), n1 = T.mv(S.p[x], (k + 1) * s * rd), n2 = T.mv(S.p[x], (k - 1 || 2) * s * rd);
    const wrong = [o, n1, n2].filter((v) => v >= 0 && Z.inv[v] != null && Z.inv[v] !== x).map((v) => Z.nm[Z.inv[v]]);
    const dirTxt = T.kind === 'lin' ? (rd > 0 ? 'ডান = পূর্ব দিক' : 'ডান = পশ্চিম দিক') : rd > 0 ? 'ডান = clockwise' : 'ডান = anticlockwise';
    return {
      en: `Who sits ${ORD[k] === '1st' ? 'immediately' : ORD[k]} to the ${sideEn(s)} of ${Z.nm[x]}?`.replace('immediately to the', 'immediately to the'),
      bn: `${G(Z, x)} ${relBn(k, s)} কে বসে?`,
      ans, wrong: [...wrong, ...shuffle(others(Z, [ans, Z.nm[x]]))],
      why: [`${Z.nm[x]} ${faceBn(Z, x)}, তাই ${Z.nm[x]}-এর ${dirTxt} (কেন: মুখ যেদিকে, ডান হাত সেই অনুযায়ী ঘোরে)।`, `${Z.nm[x]} থেকে ${sideBn(s)} দিকে ${k} ঘর গুনলে পাই ${ans}।`],
    };
  },
  betw(Z) {
    const { T, S } = Z, [x, y] = sample([...Array(Z.n).keys()], 2);
    if (!T.cyc) {
      const a = S.p[x], b = S.p[y], g = Math.abs(a - b) - 1;
      return {
        en: `How many persons sit between ${Z.nm[x]} and ${Z.nm[y]}?`, bn: `${Z.nm[x]} ও ${Z.nm[y]}-এর মাঝে কতজন বসে?`,
        ans: String(g), wrong: [g + 1, g - 1, g + 2, Z.n - 2 - g, g + 3].filter((v) => v >= 0 && v !== g).map(String),
        why: [`পশ্চিম প্রান্ত থেকে ${Z.nm[x]} আছে ${a + 1} নম্বরে, ${Z.nm[y]} আছে ${b + 1} নম্বরে।`, `মাঝে = |${a + 1} − ${b + 1}| − 1 = ${g} (কেন −1: পার্থক্যের মধ্যে শেষ জন নিজেও গোনা হয়ে যায়)।`],
      };
    }
    const s = pick([1, -1]), d = ((((S.p[y] - S.p[x]) * s * T.rd(S, x)) % T.n) + T.n) % T.n, g = d - 1;
    return {
      en: `How many persons sit between ${Z.nm[x]} and ${Z.nm[y]} when counted from the ${sideEn(s)} of ${Z.nm[x]}?`, bn: `${G(Z, x)} ${sideBn(s)} দিক থেকে গুনলে ${Z.nm[x]} ও ${Z.nm[y]}-এর মাঝে কতজন বসে?`,
      ans: String(g), wrong: [T.n - 2 - g, g + 1, g - 1, g + 2].filter((v) => v >= 0 && v !== g).map(String),
      why: [`${Z.nm[x]} ${faceBn(Z, x)}, তাই তার ${sideBn(s)} দিক = ${s * T.rd(S, x) > 0 ? 'clockwise' : 'anticlockwise'}।`, `ওই দিকে ${Z.nm[y]} পর্যন্ত ${d} ধাপ, তাই মাঝে ${d} − 1 = ${g} জন (অন্য দিক দিয়ে গুনলে ${T.n - 2 - g} জন — এটাই ফাঁদ)।`],
    };
  },
  ends(Z) {
    const { T } = Z;
    if (T.cyc) return null;
    const a = Z.nm[Z.inv[0]], b = Z.nm[Z.inv[T.n - 1]], pr = (u, v) => [u, v].sort().join(', ');
    const ans = pr(a, b), w = [pr(a, Z.nm[Z.inv[T.n - 2]]), pr(Z.nm[Z.inv[1]], b), pr(Z.nm[Z.inv[1]], Z.nm[Z.inv[T.n - 2]]), pr(Z.nm[Z.inv[2]], b)];
    return { en: 'Who sit at the two extreme ends of the row?', bn: 'সারির দুই প্রান্তে কারা বসে?', ans, wrong: w, why: [`বিন্যাসের প্রথম ও শেষ নাম দুটোই প্রান্তের লোক: ${a} ও ${b}।`] };
  },
  middle(Z) {
    const { T } = Z;
    if (T.cyc || T.n % 2 === 0) return null;
    const m = (T.n - 1) / 2, ans = Z.nm[Z.inv[m]];
    return { en: 'Who sits exactly in the middle of the row?', bn: 'সারির ঠিক মাঝখানে কে বসে?', ans, wrong: [Z.nm[Z.inv[m - 1]], Z.nm[Z.inv[m + 1]], Z.nm[Z.inv[0]], Z.nm[Z.inv[T.n - 1]]], why: [`${T.n} জনের সারিতে মাঝের আসন = (${T.n} + 1) ÷ 2 = ${m + 1} নম্বর (দুই দিকেই ${m} জন)।`, `${m + 1} নম্বরে বসে ${ans}।`] };
  },
  pair(Z) {
    const { T, S } = Z, adj = [], non = [];
    for (let i = 0; i < Z.n; i++) for (let j = i + 1; j < Z.n; j++) (isAdj(T, S.p[i], S.p[j]) ? adj : non).push(`${Z.nm[i]}–${Z.nm[j]}`);
    const ans = pick(adj);
    return { en: 'Which of the following pairs sit next to each other (immediate neighbours)?', bn: 'নিচের কোন জোড়া পাশাপাশি (immediate neighbour) বসে?', ans, wrong: shuffle(non), why: [`বিন্যাসে ${ans.replace('–', ' ও ')} পাশাপাশি আসনে আছে; বাকি জোড়াগুলোর মাঝে অন্তত একজন বসে।`] };
  },
  nbrs(Z) {
    const { T, S } = Z, x = ri(0, Z.n - 1), s = S.p[x];
    if (!T.cyc && atEnd(T, s)) return null;
    const l = Z.nm[Z.inv[T.mv(s, -1)]], r = Z.nm[Z.inv[T.mv(s, 1)]], pr = (u, v) => [u, v].sort().join(', ');
    const ans = pr(l, r), far = (d) => { const v = T.mv(s, d); return v >= 0 ? Z.nm[Z.inv[v]] : null; };
    const w = [pr(l, far(2)), pr(r, far(-2)), pr(far(2), far(-2)), pr(l, pick(others(Z, [l, r, Z.nm[x]]))), pr(r, pick(others(Z, [l, r, Z.nm[x]])))].filter((v) => !v.includes('null') && v !== ans);
    return { en: `Who are the immediate neighbours of ${Z.nm[x]}?`, bn: `${G(Z, x)} দুই immediate neighbour কারা?`, ans, wrong: w, why: [`${Z.nm[x]}-এর ঠিক দুই পাশের আসনে বসে ${l} ও ${r}।`] };
  },
  pos(Z) {
    const { T, S } = Z;
    if (T.cyc) return null;
    const [x, y] = sample([...Array(Z.n).keys()], 2), d = (S.p[x] - S.p[y]) * T.rd(S, y), k = Math.abs(d), s = d > 0 ? 1 : -1;
    if (k > 5) return null;
    const ans = posTxt(k, s), w = [posTxt(k, -s), k > 1 ? posTxt(k - 1, s) : posTxt(2, s), posTxt(k + 1, s), posTxt(k + 1, -s)];
    return { en: `What is the position of ${Z.nm[x]} with respect to ${Z.nm[y]}?`, bn: `${Z.nm[y]}-এর সাপেক্ষে ${Z.nm[x]}-এর অবস্থান কী?`, ans, wrong: w, why: [`"X-এর অবস্থান Y-এর সাপেক্ষে" মানে Y-এর দিক থেকে দেখতে হবে; ${Z.nm[y]} ${faceBn(Z, y)}।`, `${Z.nm[y]} থেকে ${sideBn(s)} দিকে ${k} ঘর গেলে ${Z.nm[x]} → ${ans}।`] };
  },
  cnt(Z) {
    const { T, S } = Z;
    if (T.cyc) return null;
    const x = ri(0, Z.n - 1), s = pick([1, -1]), q = s * T.rd(S, x), k = q > 0 ? Z.n - 1 - S.p[x] : S.p[x];
    return { en: `How many persons sit to the ${sideEn(s)} of ${Z.nm[x]}?`, bn: `${G(Z, x)} ${sideBn(s)} দিকে কতজন বসে?`, ans: String(k), wrong: [Z.n - 1 - k, k + 1, k - 1, k + 2].filter((v) => v >= 0 && v !== k).map(String), why: [`${Z.nm[x]} ${faceBn(Z, x)}, তাই তার ${sideBn(s)} = ${q > 0 ? 'পূর্ব' : 'পশ্চিম'} দিক।`, `ওই দিকে বসা লোক = ${k} জন।`] };
  },
  odd(Z) {
    const { T, S } = Z, k = pick([1, 2, 2, 3]), s = pick([1, -1]), good = [], bad = [];
    for (let x = 0; x < Z.n; x++) for (let y = 0; y < Z.n; y++) {
      if (x === y) continue;
      const t = T.mv(S.p[x], k * s * T.rd(S, x));
      (t >= 0 && Z.inv[t] === y ? good : bad).push([x, y]);
    }
    if (good.length < 4) return null;
    const g4 = sample(good, 4);
    const near = bad.filter(([x, y]) => { const t1 = T.mv(S.p[x], (k + 1) * s * T.rd(S, x)), t2 = T.mv(S.p[x], -k * s * T.rd(S, x)); return (t1 >= 0 && Z.inv[t1] === y) || (t2 >= 0 && Z.inv[t2] === y); });
    const fresh = (arr) => arr.filter(([x, y]) => !g4.some(([u, v]) => u === y && v === x));
    const od = pick(fresh(near).length ? fresh(near) : fresh(bad)), lab = ([x, y]) => `${Z.nm[x]}–${Z.nm[y]}`;
    const five = shuffle([...g4, od]), list = five.map((p, i) => `(${['i', 'ii', 'iii', 'iv', 'v'][i]}) ${lab(p)}`).join('  ');
    return {
      en: `Four of the following five pairs are alike in a certain way based on their positions in the arrangement and so form a group. Which pair does not belong to the group? ${list}`,
      bn: `নিচের পাঁচটি জোড়ার চারটি বিন্যাসে অবস্থানের দিক থেকে একই রকম, তাই একটি দল গঠন করে। কোন জোড়াটি দলে পড়ে না? ${list}`,
      ans: lab(od), wrong: g4.slice(0, 3).map(lab),
      why: [`প্রতিটি জোড়া "X–Y" দেখো: ${g4.map(lab).join(', ')} — প্রতিটিতে Y বসে X-এর ${relBn(k, s)}।`, `${lab(od)}-এ এই নিয়ম খাটে না, তাই এটাই বেমানান।`],
    };
  },
  truth(Z) {
    const { T, S } = Z, st = [];
    for (let t = 0; t < 40 && st.length < 30; t++) {
      const [x, y] = sample([...Array(Z.n).keys()], 2), v = ri(0, T.cyc ? 1 : 2);
      if (v === 0) {
        const k = ri(1, 3), s = pick([1, -1]), u = T.mv(S.p[y], k * s * T.rd(S, y));
        st.push({ t: `${Z.nm[x]} sits ${relEn(k, s)} ${Z.nm[y]}`, ok: u === S.p[x] });
      } else if (v === 1) {
        st.push({ t: `${Z.nm[x]} and ${Z.nm[y]} are immediate neighbours`, ok: isAdj(T, S.p[x], S.p[y]) });
      } else {
        const g = Math.abs(S.p[x] - S.p[y]) - 1, gg = Math.random() < 0.4 ? g : Math.max(0, g + pick([-1, 1, 2]));
        st.push({ t: `${gg === 1 ? 'Only one person sits' : WN[gg] === 'zero' ? 'No one sits' : 'Only ' + WN[gg] + ' persons sit'} between ${Z.nm[x]} and ${Z.nm[y]}`, ok: gg === g });
      }
    }
    if (Z.att) for (let x = 0; x < Z.attK; x++) { const a = Math.random() < 0.3 ? Z.S.a[x] : ri(0, Z.attK - 1); st.push({ t: `${Z.nm[x]} likes ${Z.att.items[a]}`, ok: a === Z.S.a[x] }); }
    const tr = st.filter((v) => v.ok), fl = st.filter((v) => !v.ok);
    if (!tr.length || fl.length < 3) return null;
    const ans = pick(tr).t;
    return { en: 'Which of the following statements is true according to the arrangement?', bn: 'বিন্যাস অনুযায়ী নিচের কোন বিবৃতিটি সত্য?', ans, wrong: shuffle(fl.map((v) => v.t)), why: ['প্রতিটি বিকল্প চূড়ান্ত বিন্যাসের সাথে মিলিয়ে দেখো — একটাই সত্য।', `সত্য: "${ans}"; বাকি তিনটি বিন্যাসের সাথে মেলে না।`] };
  },
  attr(Z) {
    if (!Z.att) return null;
    const { T, S } = Z, v = ri(0, 2), it = Z.att.items;
    if (v === 0) {
      const x = ri(0, Z.attK - 1), ans = it[S.a[x]];
      return { en: `Which ${Z.att.en} does ${Z.nm[x]} like?`, bn: `${Z.nm[x]} কোন ${Z.att.en} পছন্দ করে?`, ans, wrong: shuffle(it.filter((w) => w !== ans)), why: [`চূড়ান্ত টেবিলে ${Z.nm[x]}-এর পাশে লেখা ${ans}।`] };
    }
    if (v === 1) {
      const a = ri(0, Z.attK - 1), x = S.ia[a], ans = Z.nm[x];
      return { en: `Who likes ${it[a]}?`, bn: `${it[a]} কে পছন্দ করে?`, ans, wrong: shuffle(Z.nm.filter((w, i) => w !== ans && i < Z.attK)).concat(shuffle(Z.nm.filter((w) => w !== ans))), why: [`চূড়ান্ত টেবিলে ${it[a]}-এর পাশে নাম ${ans}।`] };
    }
    const x = ri(0, Z.n - 1), k = ri(1, 2), s = pick([1, -1]), t = T.mv(S.p[x], k * s * T.rd(S, x));
    if (t < 0) return null;
    const y = Z.inv[t];
    if (y >= Z.attK) return null;
    const ans = it[S.a[y]];
    return { en: `Which ${Z.att.en} is liked by the person who sits ${relEn(k, s)} ${Z.nm[x]}?`, bn: `${G(Z, x)} ${relBn(k, s)} যে বসে, সে কোন ${Z.att.en} পছন্দ করে?`, ans, wrong: shuffle(it.filter((w) => w !== ans)), why: [`${Z.nm[x]} ${faceBn(Z, x)}; তার ${relBn(k, s)} বসে ${Z.nm[y]}।`, `${Z.nm[y]} পছন্দ করে ${ans}।`] };
  },
  face(Z) {
    if (!Z.mix) return null;
    const S = Z.S, so = [], no = [];
    for (let x = 0; x < Z.n; x++) (S.f[x] ? so : no).push(Z.nm[x]);
    if (Math.random() < 0.5) {
      const k = no.length;
      return { en: `How many persons face ${FACE_EN[Z.T.kind][0]}?`, bn: `কতজন ${FACE_BN[Z.T.kind][0]}?`, ans: String(k), wrong: [Z.n - k, k + 1, k - 1, k + 2].filter((v) => v >= 0 && v !== k).map(String), why: [`চূড়ান্ত বিন্যাসে ${FACE_BN[Z.T.kind][0]}: ${no.join(', ') || 'কেউ নয়'} → ${k} জন।`] };
    }
    const [grp, oth, F] = so.length === 1 || (no.length >= 3 && Math.random() < 0.5 && so.length) ? [so, no, 1] : [no, so, 0];
    if (!grp.length || oth.length < 3) return null;
    const ans = pick(grp);
    return { en: `Who among the following faces ${FACE_EN[Z.T.kind][F]}?`, bn: `নিচের কে ${FACE_BN[Z.T.kind][F]}?`, ans, wrong: shuffle(oth), why: [`বিন্যাসে ${FACE_BN[Z.T.kind][F]}: ${grp.join(', ')}।`] };
  },
  swap(Z) {
    const { T, S } = Z;
    if (Z.mix) return null;
    const [x, y, z] = sample([...Array(Z.n).keys()], 3), k = ri(1, 2), s = pick([1, -1]);
    const p2 = Int8Array.from(S.p);
    [p2[x], p2[y]] = [p2[y], p2[x]];
    const c2 = { p: p2, f: S.f }, t = T.mv(p2[z], k * s * T.rd(c2, z));
    if (t < 0) return null;
    const inv2 = seatInv(c2, T.n), ans = Z.nm[inv2[t]], old = T.mv(S.p[z], k * s * T.rd(S, z));
    const w = [old >= 0 ? Z.nm[Z.inv[old]] : null, ...shuffle(others(Z, [ans, Z.nm[z]]))].filter(Boolean);
    return {
      en: `If ${Z.nm[x]} and ${Z.nm[y]} interchange their places, who will sit ${relEn(k, s)} ${Z.nm[z]}?`, bn: `${Z.nm[x]} ও ${Z.nm[y]} জায়গা বদল করলে ${G(Z, z)} ${relBn(k, s)} কে বসবে?`,
      ans, wrong: w,
      why: [`জায়গা বদলের পর: ${inv2.map((v) => Z.nm[v]).join(' ')} (${T.kind === 'lin' ? 'পশ্চিম → পূর্ব' : 'clockwise'})।`, `নতুন বিন্যাসে ${G(Z, z)} ${relBn(k, s)} = ${ans} (পুরনো বিন্যাসের উত্তর ধরলেই ভুল)।`],
    };
  },
  opp(Z) {
    const { T, S } = Z;
    if (!T.cyc || T.n % 2 || T.shape === 'rect') return null;
    const x = ri(0, Z.n - 1), h = T.n / 2, ans = Z.nm[Z.inv[(S.p[x] + h) % T.n]];
    return { en: `Who sits exactly opposite ${Z.nm[x]}?`, bn: `${G(Z, x)} ঠিক বিপরীতে কে বসে?`, ans, wrong: [Z.nm[Z.inv[(S.p[x] + h + 1) % T.n]], Z.nm[Z.inv[(S.p[x] + h - 1) % T.n]], Z.nm[Z.inv[(S.p[x] + 1) % T.n]]], why: [`${T.n} জনের টেবিলে বিপরীত আসন = ${h} ধাপ দূরে (কেন: অর্ধেক টেবিল ঘুরলে মুখোমুখি)।`, `${Z.nm[x]} থেকে ${h} ধাপ গেলে ${ans}।`] };
  },
  corner(Z) {
    const { T, S } = Z;
    if (T.shape !== 'square') return null;
    const want = pick([0, 1]), grp = [], oth = [];
    for (let x = 0; x < Z.n; x++) (S.p[x] % 2 === want ? grp : oth).push(Z.nm[x]);
    const ans = pick(grp);
    return { en: `Who among the following sits ${want === 0 ? 'at a corner' : 'in the middle of a side'} of the table?`, bn: `নিচের কে টেবিলের ${want === 0 ? 'কোণে' : 'বাহুর মাঝখানে'} বসে?`, ans, wrong: shuffle(oth), why: [`${want === 0 ? 'কোণে' : 'বাহুর মাঝে'} বসে: ${grp.join(', ')}।`] };
  },
};

/** Turn a puzzle + a question into an MCQ. kinds: list of QK keys. */
export function ask(Z, intro, kinds) {
  for (let t = 0; t < 20; t++) {
    const q = QK[pick(kinds)](Z);
    if (!q) continue;
    const wrong = [...new Set(q.wrong.map(String))].filter((w) => w !== q.ans);
    if (wrong.length < 3) continue;
    const cl = Z.clues.map((c) => c.en).join(' '), clb = Z.clues.map((c) => c.bn).join(' ');
    return mkS({
      en: `${intro.en} ${cl} ${q.en}`, bn: `${intro.bn} ${clb} ${q.bn}`,
      ans: q.ans, wrong,
      steps: [...solveSteps(Z), ...q.why, `উত্তর: ${q.ans}`],
      trick: intro.trick || 'নির্দিষ্ট (fixed) clue আগে বসাও, দুই-তিনটে case পাশাপাশি লেখো, negative clue দিয়ে case কাটো।',
    });
  }
  return null;
}

// ---------- figures (lessons / notes only) ----------
export function rowFig(Z, c = Z.S) {
  const n = Z.T.n, inv = seatInv(c, n), W = 400, gap = (W - 80) / Math.max(1, n - 1);
  let b = label(16, 60, 'W', { size: 12 }) + label(W - 16, 60, 'E', { size: 12 });
  inv.forEach((x, i) => {
    const cx = 40 + i * gap;
    if (x == null) { b += label(cx, 40, '_', { size: 16 }); return; }
    const south = Z.T.dir < 0 || (Z.mix && c.f[x]);
    b += label(cx, 30, Z.nm[x].length > 3 ? Z.nm[x].slice(0, 3) : Z.nm[x], { size: 15 }) + shape('arrow', cx, 66, { r: 11, rot: south ? 180 : 0, accent: true, w: 2 });
    if (Z.att && x < Z.attK) b += label(cx, 98, Z.att.items[c.a[x]].slice(0, 6), { size: 10, bold: false });
  });
  return svgWrap(b, 'Final row arrangement (arrow = facing direction)', W, 112);
}
export function tableFig(Z, c = Z.S) {
  const T = Z.T, n = T.n, inv = seatInv(c, n), cx = 150, cy = 140;
  let pts, body;
  if (T.shape === 'square') {
    pts = [[60, 50], [150, 50], [240, 50], [240, 140], [240, 230], [150, 230], [60, 230], [60, 140]];
    body = `<rect x="60" y="50" width="180" height="180" fill="none" stroke="currentColor" stroke-width="2"/>`;
  } else if (T.shape === 'rect') {
    pts = n === 6 ? [[110, 70], [190, 70], [255, 140], [190, 210], [110, 210], [45, 140]] : [[90, 70], [150, 70], [210, 70], [255, 140], [210, 210], [150, 210], [90, 210], [45, 140]];
    body = `<rect x="45" y="70" width="210" height="140" fill="none" stroke="currentColor" stroke-width="2"/>`;
  } else {
    pts = Array.from({ length: n }, (_, i) => { const a = ((-90 + (360 * i) / n) * Math.PI) / 180; return [cx + 85 * Math.cos(a), cy + 85 * Math.sin(a)]; });
    body = `<circle cx="${cx}" cy="${cy}" r="85" fill="none" stroke="currentColor" stroke-width="2"/>`;
  }
  pts.forEach(([x, y], s) => {
    const p = inv[s];
    if (p == null) return;
    const th = (Math.atan2(y - cy, x - cx) * 180) / Math.PI, outward = T.rd(c, p) > 0;
    const ux = Math.cos((th * Math.PI) / 180), uy = Math.sin((th * Math.PI) / 180);
    body += shape('arrow', x, y, { r: 9, rot: outward ? th + 90 : th - 90, accent: true, w: 2 });
    body += label(x + ux * 26, y + uy * 22, Z.nm[p].slice(0, 3), { size: 14 });
    if (Z.att && p < Z.attK) body += label(x - ux * 30, y - uy * 26, Z.att.items[c.a[p]].slice(0, 6), { size: 9, bold: false });
  });
  return svgWrap(body, 'Final table arrangement (arrow = facing direction)', 300, 280);
}

// ======================= LINEAR CHAPTER =======================
const linBase = (n, mix) => cached(`lin${n}${mix ? 'm' : ''}`, () => (mix ? withFaces(perms(n).map((p) => ({ p })), n) : perms(n).map((p) => ({ p }))));
const NUMW = (n) => cap(WN[n]);
function linIntro(Z, dirWord) {
  const n = Z.n, l = introList(Z.nm), lb = introListBn(Z.nm);
  const fe = Z.T.dir > 0 ? 'facing north' : Z.T.dir < 0 ? 'facing south' : 'in a straight line; some of them face north and some face south';
  const fb = Z.T.dir > 0 ? 'উত্তরমুখী হয়ে' : Z.T.dir < 0 ? 'দক্ষিণমুখী হয়ে' : '(কেউ উত্তরমুখী, কেউ দক্ষিণমুখী)';
  const at = Z.att ? { en: ` Each of them likes a different ${Z.att.en}: ${introList(Z.att.items)}.`, bn: ` প্রত্যেকে আলাদা ${Z.att.en} পছন্দ করে — ${introListBn(Z.att.items)}।` } : { en: '', bn: '' };
  return {
    en: `${NUMW(n)} persons ${l} sit in a row ${fe} (not necessarily in the same order).${at.en}`,
    bn: `${WNB[n]}জন — ${lb} — একটি সারিতে ${fb} বসে আছে (এই ক্রমে নয়)।${at.bn}`,
    trick: dirWord,
  };
}
function linQ(o) {
  for (let t = 0; t < 15; t++) {
    const n = o.n(), mix = o.dir === 0, T = LIN(n, o.dir);
    const att = o.att ? pickAtt(n) : null;
    const Z = buildPuzzle({ T, n, base: linBase(n, mix), mix, att, attK: n, maxClues: o.maxClues });
    if (!Z) continue;
    const q = ask(Z, linIntro(Z, o.trick), o.q);
    if (q) return o.raw ? { q, Z } : q;
  }
  throw new Error('linear: could not build');
}
const TR_N = 'উত্তরমুখী সারিতে ব্যক্তির ডান = তোমার (পাঠকের) ডান; তাই কাগজে বাঁ→ডান লিখে সরাসরি গোনো।';
const TR_S = 'দক্ষিণমুখী সারিতে ব্যক্তির ডান = কাগজের বাঁ দিক — গোনার আগে দিক উল্টে নাও।';
const TR_M = 'মিশ্র দিকে প্রতিবার যার সাপেক্ষে বলা হচ্ছে তার মুখ দেখে ডান-বাঁ ঠিক করো: উত্তরমুখীর ডান = পূর্ব, দক্ষিণমুখীর ডান = পশ্চিম।';

// ---- two parallel rows facing each other ----
// seats 0..m-1 = Row 1 (faces South), m..2m-1 = Row 2 (faces North); column = seat % m (0 = West).
const rowsBase = (m) => cached('rows' + m, () => { const out = []; for (const a of perms(m)) for (const b of perms(m)) { const p = new Int8Array(2 * m); for (let i = 0; i < m; i++) { p[i] = a[i]; p[m + i] = m + b[i]; } out.push({ p }); } return out; });
function rowsCtx(m, att) {
  const nm = names(2 * m), Z = { m, n: 2 * m, nm, att, attK: m, rows: true };
  Z.T = { kind: 'rows', n: 2 * m, cyc: false, rd: (c, x) => (x < m ? -1 : 1), mv: (s, d) => { const r = s < m ? 0 : m, cc = s - r + d; return cc >= 0 && cc < m ? r + cc : -1; } };
  return Z;
}
const col = (Z, s) => s % Z.m;
const RK = {
  rel(Z, A) { const x = ri(0, Z.n - 1); const k = ri(1, Z.m - 1), s = pick([1, -1]); const t = Z.T.mv(Z.S.p[x], k * s * Z.T.rd(Z.S, x)); if (t < 0) return null; const y = Z.inv[t], rr = refs(Z, [y, x], A); if (!rr) return null; const [Y, X] = rr; return { en: `${cap(E(Z, Y))} sits ${relEn(k, s)} ${E(Z, X)}.`, bn: `${B(Z, Y)}, ${G(Z, X)} ${relBn(k, s)} বসে।`, f: (c) => { const xx = R(c, X), u = Z.T.mv(c.p[xx], k * s * Z.T.rd(c, xx)); return u >= 0 && u === P(c, Y); } }; },
  faces(Z, A) { const x = ri(0, Z.m - 1), y = Z.inv[Z.m + col(Z, Z.S.p[x])], rr = refs(Z, [x, y], A); if (!rr) return null; const [X, Y] = rr; return { en: `${cap(E(Z, X))} faces ${E(Z, Y)}.`, bn: `${B(Z, X)}, ${G(Z, Y)} মুখোমুখি বসে।`, f: (c) => col(Z, P(c, X)) === col(Z, P(c, Y)) }; },
  nfaces(Z, A) { const x = ri(0, Z.m - 1), y = ri(Z.m, Z.n - 1); if (col(Z, Z.S.p[x]) === col(Z, Z.S.p[y])) return null; const rr = refs(Z, [x, y], A); if (!rr) return null; const [X, Y] = rr; return { en: `${cap(E(Z, X))} does not face ${E(Z, Y)}.`, bn: `${B(Z, X)}, ${G(Z, Y)} মুখোমুখি নয়।`, f: (c) => col(Z, P(c, X)) !== col(Z, P(c, Y)) }; },
  facerel(Z, A) {
    const x = ri(0, Z.n - 1), other = x < Z.m ? Z.m : 0, fx = Z.inv[other + col(Z, Z.S.p[x])], k = ri(1, 2), s = pick([1, -1]);
    const t = Z.T.mv(Z.S.p[fx], -k * s * Z.T.rd(Z.S, fx)); // fx sits k-th s of y  ⇔ y = fx moved −k·s
    if (t < 0) return null;
    const y = Z.inv[t], rr = refs(Z, [x, y], A);
    if (!rr) return null;
    const [X, Y] = rr;
    return {
      en: `The person who faces ${E(Z, X)} sits ${relEn(k, s)} ${E(Z, Y)}.`, bn: `${B(Z, X)}-এর মুখোমুখি যে বসে, সে ${G(Z, Y)} ${relBn(k, s)} বসে।`,
      f: (c) => { const yy = R(c, Y), u = Z.T.mv(c.p[yy], k * s * Z.T.rd(c, yy)); if (u < 0) return false; const px = P(c, X); return (u < Z.m) !== (px < Z.m) && col(Z, u) === col(Z, px); },
    };
  },
  end(Z, A) { const x = ri(0, Z.n - 1), cc = col(Z, Z.S.p[x]), e = cc === 0 || cc === Z.m - 1, rr = refs(Z, [x], A); if (!rr) return null; const [X] = rr; const fe = (c) => { const q = col(Z, P(c, X)); return q === 0 || q === Z.m - 1; }; return e ? { en: `${cap(E(Z, X))} sits at an extreme end of a row.`, bn: `${B(Z, X)} কোনো এক সারির প্রান্তে বসে।`, f: fe } : { en: `${cap(E(Z, X))} does not sit at an extreme end of a row.`, bn: `${B(Z, X)} কোনো সারির প্রান্তে বসে না।`, f: (c) => !fe(c) }; },
  betw(Z, A) { const r = pick([0, Z.m]), [a, b] = sample([...Array(Z.m).keys()], 2), x = Z.inv[r + a], y = Z.inv[r + b], g = Math.abs(a - b) - 1; if (g < 1) return null; const rr = refs(Z, [x, y], A); if (!rr) return null; const [X, Y] = rr; return { en: `Only ${g === 1 ? 'one person sits' : WN[g] + ' persons sit'} between ${E(Z, X)} and ${E(Z, Y)}.`, bn: `${B(Z, X)} ও ${G(Z, Y)} মাঝে কেবল ${g} জন বসে।`, f: (c) => { const u = P(c, X), v = P(c, Y); return (u < Z.m) === (v < Z.m) && Math.abs(u - v) - 1 === g; } }; },
  diag(Z, A) { const x = ri(0, Z.m - 1), cx = col(Z, Z.S.p[x]); if (cx !== 0 && cx !== Z.m - 1) return null; const y = Z.inv[Z.m + (Z.m - 1 - cx)], rr = refs(Z, [x, y], A); if (!rr) return null; const [X, Y] = rr; return { en: `${cap(E(Z, X))} and ${E(Z, Y)} sit diagonally opposite each other at the extreme ends.`, bn: `${B(Z, X)} ও ${B(Z, Y)} প্রান্তে কোনাকুনি (diagonally opposite) বসে।`, f: (c) => { const u = P(c, X), v = P(c, Y); if ((u < Z.m) === (v < Z.m)) return false; const a = col(Z, u), b = col(Z, v); return (a === 0 && b === Z.m - 1) || (a === Z.m - 1 && b === 0); } }; },
  likes: (Z) => CK.likes(Z), nlikes: (Z) => CK.nlikes(Z),
};
const RW = { rel: 5, faces: 2, nfaces: 2, facerel: 4, end: 2, betw: 2, diag: 1 };
const RWA = { rel: 3, faces: 2, facerel: 3, end: 1, betw: 1, likes: 1, nlikes: 3 };
function rowsQ(o) {
  for (let t = 0; t < 15; t++) {
    const m = o.m(), att = o.att ? pickAtt(m) : null, Z = rowsCtx(m, att), base = rowsBase(m), S0 = pick(base);
    let S = S0;
    if (att) { const a = pick(perms(m)), ia = new Int8Array(m); a.forEach((v, i) => (ia[v] = i)); S = { p: S0.p, a, ia }; }
    Z.S = S; Z.inv = seatInv(S, 2 * m);
    const g1 = () => { const k = wpick(RW); return RK[k](Z, false); };
    const s1 = solve(base, g1, att ? ri(1, 3) : 1);
    if (!s1) continue;
    Z.clues = s1.clues; Z.trace = s1.trace; Z.total = base.length;
    if (att) {
      const g2 = () => { const k = wpick(RWA); return RK[k](Z, true); };
      const s2 = solve(withAttr(s1.cands, m), g2, 1);
      if (!s2) continue;
      Z.clues = [...Z.clues, ...s2.clues]; Z.trace = [...Z.trace, ...s2.trace]; Z.total = base.length * perms(m).length;
    }
    if (Z.clues.length > 14) continue;
    const q = rowsAsk(Z, o.q);
    if (q) return o.raw ? { q, Z } : q;
  }
  throw new Error('rows: could not build');
}
const rowsText = (Z, c = Z.S) => {
  const inv = seatInv(c, Z.n), tag = (x) => (Z.att && x < Z.attK ? `(${Z.att.items[c.a[x]]})` : '');
  const r1 = inv.slice(0, Z.m).map((x) => Z.nm[x] + tag(x)).join('  '), r2 = inv.slice(Z.m).map((x) => Z.nm[x]).join('  ');
  return `পশ্চিম → পূর্ব — Row 1 (দক্ষিণমুখী): ${r1} | Row 2 (উত্তরমুখী): ${r2} (একই কলামের দুজন মুখোমুখি)`;
};
function rowsAsk(Z, kinds) {
  const m = Z.m, S = Z.S, r1 = Z.nm.slice(0, m), r2 = Z.nm.slice(m);
  const QR = {
    faces() { const x = ri(0, Z.n - 1), y = Z.inv[(x < m ? m : 0) + col(Z, S.p[x])], ans = Z.nm[y]; const row = x < m ? r2 : r1; return { en: `Who faces ${Z.nm[x]}?`, bn: `${G(Z, x)} মুখোমুখি কে বসে?`, ans, wrong: shuffle(row.filter((v) => v !== ans)), why: [`${Z.nm[x]} আছে ${col(Z, S.p[x]) + 1} নম্বর কলামে (পশ্চিম থেকে); মুখোমুখি = অন্য সারির একই কলাম।`, `ওই আসনে ${ans}।`] }; },
    kth() { const x = ri(0, Z.n - 1), k = ri(1, 2), s = pick([1, -1]), t = Z.T.mv(S.p[x], k * s * Z.T.rd(S, x)); if (t < 0) return null; const ans = Z.nm[Z.inv[t]], row = x < m ? r1 : r2; return { en: `Who sits ${relEn(k, s)} ${Z.nm[x]}?`, bn: `${G(Z, x)} ${relBn(k, s)} কে বসে?`, ans, wrong: shuffle([...row, ...(x < m ? r2 : r1)].filter((v) => v !== ans && v !== Z.nm[x])), why: [`${Z.nm[x]} ${x < m ? 'Row 1-এ দক্ষিণমুখী, তাই তার ডান = পশ্চিম' : 'Row 2-এ উত্তরমুখী, তাই তার ডান = পূর্ব'}।`, `${sideBn(s)} দিকে ${k} ঘর গেলে ${ans}।`] }; },
    facekth() { const x = ri(0, Z.n - 1), k = ri(1, 2), s = pick([1, -1]), t = Z.T.mv(S.p[x], k * s * Z.T.rd(S, x)); if (t < 0) return null; const y = Z.inv[t], f = Z.inv[(y < m ? m : 0) + col(Z, t)], ans = Z.nm[f]; return { en: `Who faces the person who sits ${relEn(k, s)} ${Z.nm[x]}?`, bn: `${G(Z, x)} ${relBn(k, s)} যে বসে, তার মুখোমুখি কে?`, ans, wrong: shuffle(Z.nm.filter((v) => v !== ans && v !== Z.nm[y])), why: [`${G(Z, x)} ${relBn(k, s)} বসে ${Z.nm[y]} (${x < m ? 'Row 1 দক্ষিণমুখী: ডান = পশ্চিম' : 'Row 2 উত্তরমুখী: ডান = পূর্ব'})।`, `${Z.nm[y]}-এর মুখোমুখি ${ans}।`] }; },
    ends() { const r = pick([0, m]), a = Z.nm[Z.inv[r]], b = Z.nm[Z.inv[r + m - 1]], pr = (u, v) => [u, v].sort().join(', '), ans = pr(a, b); const w = [pr(a, Z.nm[Z.inv[r + 1]]), pr(Z.nm[Z.inv[r + 1]], b), pr(Z.nm[Z.inv[(m - r) + 0]], Z.nm[Z.inv[(m - r) + m - 1]]), pr(Z.nm[Z.inv[r + 1]], Z.nm[Z.inv[r + m - 2]])]; return { en: `Who sit at the extreme ends of Row ${r ? 2 : 1}?`, bn: `Row ${r ? 2 : 1}-এর দুই প্রান্তে কারা বসে?`, ans, wrong: w, why: [`Row ${r ? 2 : 1}-এর প্রথম ও শেষ আসন: ${a} ও ${b}।`] }; },
    pair() { const good = [], badp = []; for (let i = 0; i < m; i++) for (let j = m; j < Z.n; j++) (col(Z, S.p[i]) === col(Z, S.p[j]) ? good : badp).push(`${Z.nm[i]}–${Z.nm[j]}`); const ans = pick(good); return { en: 'Which of the following pairs face each other?', bn: 'নিচের কোন জোড়া মুখোমুখি বসে?', ans, wrong: shuffle(badp), why: [`মুখোমুখি জোড়া = একই কলামের দুজন: ${good.join(', ')}।`] }; },
    attr() { if (!Z.att) return null; const x = ri(0, m - 1), y = Z.inv[m + col(Z, S.p[x])], it = Z.att.items, ans = it[S.a[x]]; return { en: `Which ${Z.att.en} is liked by the person who faces ${Z.nm[y]}?`, bn: `${G(Z, y)} মুখোমুখি যে বসে, সে কোন ${Z.att.en} পছন্দ করে?`, ans, wrong: shuffle(it.filter((v) => v !== ans)), why: [`${G(Z, y)} মুখোমুখি ${Z.nm[x]}।`, `${Z.nm[x]} পছন্দ করে ${ans}।`] }; },
  };
  for (let t = 0; t < 20; t++) {
    const q = QR[pick(kinds)]();
    if (!q) continue;
    const wrong = [...new Set(q.wrong)].filter((w) => w !== q.ans);
    if (wrong.length < 3) continue;
    const at = Z.att ? { en: ` Each person in Row 1 likes a different ${Z.att.en}: ${introList(Z.att.items)}.`, bn: ` Row 1-এর প্রত্যেকে আলাদা ${Z.att.en} পছন্দ করে — ${introListBn(Z.att.items)}।` } : { en: '', bn: '' };
    const intro = {
      en: `${NUMW(Z.n)} persons sit in two parallel rows of ${WN[m]} each. In Row 1, ${introList(r1)} sit facing south; in Row 2, ${introList(r2)} sit facing north, so each person of one row faces a person of the other row.${at.en}`,
      bn: `${WNB[Z.n]}জন দুটি সমান্তরাল সারিতে ${m} জন করে বসে। Row 1-এ ${introListBn(r1)} দক্ষিণমুখী; Row 2-এ ${introListBn(r2)} উত্তরমুখী — তাই এক সারির প্রত্যেকে অন্য সারির একজনের মুখোমুখি।${at.bn}`,
    };
    const all = [Z.total, ...Z.trace];
    return mkS({
      en: `${intro.en} ${Z.clues.map((c) => c.en).join(' ')} ${q.en}`, bn: `${intro.bn} ${Z.clues.map((c) => c.bn).join(' ')} ${q.bn}`,
      ans: q.ans, wrong,
      steps: [
        'দুটো সারি আঁকো: উপরে Row 1 (দক্ষিণমুখী — এদের ডান = পশ্চিম), নিচে Row 2 (উত্তরমুখী — ডান = পূর্ব); একই কলাম = মুখোমুখি।',
        `"মুখোমুখি" clue আগে বসাও (দুই সারি জোড়া লাগে), তারপর একই সারির clue। সম্ভাব্য বিন্যাস কমে: ${all.length > 7 ? [...all.slice(0, 3), '…', ...all.slice(-3)].join(' → ') : all.join(' → ')}।`,
        `চূড়ান্ত — ${rowsText(Z)}`, ...q.why, `উত্তর: ${q.ans}`,
      ],
      trick: 'মুখোমুখি সারিতে দুই সারির "ডান" বিপরীত দিকে — Row 1-এর ডান = Row 2-এর বাঁ। "X faces Y" clue দিয়ে কলাম জোড়া লাগাও।',
    });
  }
  return null;
}

// ---- unknown number of persons ----
function unknownQ(raw) {
  for (let tries = 0; tries < 40; tries++) {
    const k = ri(5, 6), N = ri(10, 18), nm = names(k, false), pos = sample([...Array(N).keys()], k);
    const ord = [...Array(k).keys()].sort((a, b) => pos[a] - pos[b]);
    const clues = [];
    const fromL = (x) => pos[x] + 1, fromR = (x) => N - pos[x];
    // anchor near the left, anchor near the right
    const a = ord[0], b = ord[k - 1];
    clues.push({ en: `${nm[a]} sits ${fromL(a) === 1 ? 'at the extreme left end' : ORD[fromL(a)] + ' from the left end'}.`, bn: fromL(a) === 1 ? `${nm[a]} একদম বাঁ প্রান্তে বসে।` : `${nm[a]} বাঁ প্রান্ত থেকে ${ORDB[fromL(a)]} স্থানে বসে।`, f: (p) => p[a] === pos[a] });
    if (fromL(a) > 7) continue;
    const chain = [...ord];
    for (let i = 1; i < k; i++) {
      const x = chain[i], y = chain[i - 1], d = pos[x] - pos[y], v = Math.random();
      if (d <= 6 && v < 0.55) clues.push({ en: `${nm[x]} sits ${relEn(d, 1)} ${nm[y]}.`, bn: `${nm[x]}, ${nm[y]}-এর ${relBn(d, 1)} বসে।`, f: (p) => p[x] - p[y] === d, v: [x, y] });
      else {
        clues.push({ en: `Only ${d - 1 === 1 ? 'one person sits' : (WN[d - 1] || d - 1) + ' persons sit'} between ${nm[y]} and ${nm[x]}.`.replace('Only zero persons sit', 'No one sits'), bn: `${nm[y]} ও ${nm[x]}-এর মাঝে কেবল ${d - 1} জন বসে।`, f: (p) => Math.abs(p[x] - p[y]) === d, v: [x, y] });
        if (d - 1 > 11) continue;
      }
    }
    const rr = fromR(b);
    if (rr > 8) continue;
    clues.push({ en: rr === 1 ? `${nm[b]} sits at the extreme right end.` : `Only ${rr - 1 === 1 ? 'one person sits' : WN[rr - 1] + ' persons sit'} to the right of ${nm[b]}.`, bn: rr === 1 ? `${nm[b]} একদম ডান প্রান্তে বসে।` : `${nm[b]}-এর ডানে কেবল ${rr - 1} জন বসে।`, f: (p, NN) => NN - p[b] === rr });
    // solve: enumerate N and positions with DFS along the chain
    const sols = () => {
      const out = [];
      for (let NN = k; NN <= 40 && out.length < 3; NN++) {
        const p = Array(k).fill(-1);
        const rec = (i) => {
          if (out.length >= 3) return;
          if (i === k) { if (clues.every((c) => c.f(p, NN)) && new Set(p).size === k) out.push([NN, [...p]]); return; }
          const x = chain[i];
          for (let s = 0; s < NN; s++) {
            if (p.includes(s)) continue;
            p[x] = s;
            const ok = clues.every((c) => (c.v ? c.v.every((v) => p[v] >= 0) ? c.f(p, NN) : true : i === 0 && c === clues[0] ? c.f(p, NN) : true));
            if (ok) rec(i + 1);
            p[x] = -1;
          }
        };
        rec(0);
      }
      return out;
    };
    let S = sols();
    let guard = 0;
    while (S.length > 1 && guard++ < 4) {
      // disambiguate with "X sits to the right of Y" for a pair whose order differs between solutions
      const [, p1] = S[0], [, p2] = S[1];
      const pairs = [];
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (i !== j && (p1[i] - p1[j]) * (p2[i] - p2[j]) < 0) pairs.push([i, j]);
      if (!pairs.length) break;
      const [i, j] = pick(pairs), s = pos[i] > pos[j] ? 1 : -1;
      clues.push({ en: `${nm[i]} sits somewhere to the ${sideEn(s)} of ${nm[j]}.`, bn: `${nm[i]}, ${nm[j]}-এর ${sideBn(s)} দিকে কোথাও বসে।`, f: (p) => (p[i] - p[j]) * s > 0, v: [i, j] });
      S = sols();
    }
    if (S.length !== 1 || S[0][0] !== N) continue;
    const disp = shuffle(clues.slice(1, -1));
    const shown = [clues[0], ...disp, clues[clues.length - 1]];
    const lay = Array(N).fill('_');
    nm.forEach((v, i) => (lay[pos[i]] = v));
    const v = ri(0, 3);
    let q;
    if (v === 0) q = { en: 'How many persons sit in the row?', bn: 'সারিতে মোট কতজন বসে?', ans: N, wrong: [N - 1, N + 1, N - 2, N + 2], why: [`সবচেয়ে বাঁয়ের নামধারী ${nm[a]} বাঁ থেকে ${fromL(a)} নম্বরে, সবচেয়ে ডানের ${nm[b]}-এর ডানে ${rr - 1} জন।`, `মোট = ${pos[b] + 1} + ${rr - 1} = ${N} (কেন: ${nm[b]} পর্যন্ত গোনা + তার ডানের লোক)।`] };
    else if (v === 1) { const [x, y] = sample([...Array(k).keys()], 2), g = Math.abs(pos[x] - pos[y]) - 1; q = { en: `How many persons sit between ${nm[x]} and ${nm[y]}?`, bn: `${nm[x]} ও ${nm[y]}-এর মাঝে কতজন বসে?`, ans: g, wrong: [g + 1, g - 1, g + 2, g - 2], why: [`বাঁ থেকে ${nm[x]} = ${pos[x] + 1}, ${nm[y]} = ${pos[y] + 1}।`, `মাঝে = |${pos[x] + 1} − ${pos[y] + 1}| − 1 = ${g}।`] }; }
    else if (v === 2) { const x = ri(0, k - 1); q = { en: `What is the position of ${nm[x]} from the right end of the row?`, bn: `ডান প্রান্ত থেকে ${nm[x]}-এর অবস্থান কত নম্বর?`, ans: fromR(x), wrong: [fromL(x), fromR(x) + 1, fromR(x) - 1, fromR(x) + 2], why: [`বাঁ থেকে ${nm[x]} = ${fromL(x)} নম্বর, মোট ${N} জন।`, `ডান থেকে = ${N} − ${fromL(x)} + 1 = ${fromR(x)} (কেন +1: ${nm[x]} নিজে দুই দিকের গোনাতেই আছে)।`] }; }
    else { const x = ri(0, k - 1); q = { en: `How many persons sit to the left of ${nm[x]}?`, bn: `${nm[x]}-এর বাঁ দিকে কতজন বসে?`, ans: pos[x], wrong: [pos[x] + 1, N - pos[x] - 1, pos[x] - 1, pos[x] + 2], why: [`${nm[x]} বাঁ থেকে ${pos[x] + 1} নম্বরে।`, `তার বাঁয়ে = ${pos[x] + 1} − 1 = ${pos[x]} জন।`] }; }
    const wrong = [...new Set(q.wrong.filter((w) => w >= 0 && w !== q.ans).map(String))];
    if (wrong.length < 3) continue;
    const res = mkS({
      en: `Some persons sit in a row facing north. Only ${introList(nm)} are known by name. ${shown.map((c) => c.en).join(' ')} ${q.en}`,
      bn: `কিছু লোক একটি সারিতে উত্তরমুখী হয়ে বসে আছে; শুধু ${introListBn(nm)}-এর নাম জানা। ${shown.map((c) => c.bn).join(' ')} ${q.bn}`,
      ans: String(q.ans), wrong,
      steps: [
        `বাঁ প্রান্তের anchor দিয়ে শুরু: ${nm[a]} = বাঁ থেকে ${fromL(a)} নম্বর আসন।`,
        `তারপর chain ধরে এগোও (দূরত্ব d মানে মাঝে d − 1 জন); "মাঝে k জন" clue দুই দিকে হতে পারে — অন্য clue দিয়ে ঠিক দিকটা বাছো।`,
        `চূড়ান্ত (বাঁ → ডান, _ = নাম-না-জানা): ${lay.join(' ')}`, ...q.why, `উত্তর: ${q.ans}`,
      ],
      trick: 'অজানা সংখ্যায় মোট = (শেষ নামধারীর বাঁ থেকে অবস্থান) + (তার ডানের লোক)। দুটো anchor-ই সবার আগে খোঁজো।',
    });
    return raw ? { q: res, lay } : res;
  }
  throw new Error('unknown: could not build');
}

const KB = ['kth', 'betw', 'ends', 'middle', 'pair', 'nbrs'];
const types = [
  { id: 'ln_n5', lvl: 1, bn: '৫-৬ জন উত্তরমুখী: কে কার ডানে/বাঁয়ে', gen: () => linQ({ n: () => ri(5, 6), dir: 1, q: ['kth', 'kth', 'nbrs', 'middle'], trick: TR_N, maxClues: 9 }) },
  { id: 'ln_south', lvl: 1, bn: 'দক্ষিণমুখী সারি (ডান-বাঁ উল্টো)', gen: () => linQ({ n: () => ri(5, 6), dir: -1, q: ['kth', 'kth', 'nbrs', 'cnt'], trick: TR_S, maxClues: 9 }) },
  { id: 'ln_between', lvl: 1, bn: 'মাঝে কতজন / ডানে কতজন', gen: () => linQ({ n: () => ri(5, 7), dir: pick([1, 1, -1]), q: ['betw', 'cnt'], trick: 'মাঝে = |অবস্থানের পার্থক্য| − 1; ডানে কতজন = মুখের দিক দেখে প্রান্ত পর্যন্ত গোনো।', maxClues: 10 }) },
  { id: 'ln_ends', lvl: 1, bn: 'প্রান্তে / মাঝখানে / পাশাপাশি কারা', gen: () => linQ({ n: () => ri(5, 7), dir: pick([1, -1]), q: ['ends', 'middle', 'pair', 'nbrs'], trick: TR_N, maxClues: 10 }) },
  { id: 'ln_big', lvl: 2, bn: '৭-৮ জনের সারি (সব ধরনের প্রশ্ন)', gen: () => linQ({ n: () => ri(7, 8), dir: pick([1, -1]), q: KB, trick: 'বড় সারিতে প্রথমে প্রান্ত/নির্দিষ্ট আসনের clue, তারপর "মাঝে k জন" দিয়ে case 1, case 2 আলাদা টেবিলে।', maxClues: 13 }) },
  { id: 'ln_pos', lvl: 2, bn: 'X-এর সাপেক্ষে Y-এর অবস্থান', gen: () => linQ({ n: () => ri(6, 7), dir: pick([1, -1]), q: ['pos'], trick: '"A-র সাপেক্ষে B" — A-র চোখ দিয়ে দেখো: A-র মুখের দিক ঠিক করে, তারপর A থেকে B পর্যন্ত ঘর গোনো।', maxClues: 11 }) },
  { id: 'ln_colour', lvl: 2, bn: 'সারি + পছন্দ (colour/fruit ইত্যাদি)', gen: () => linQ({ n: () => ri(5, 6), dir: pick([1, -1]), att: true, q: ['attr', 'attr', 'kth', 'truth'], trick: 'দুই সারির টেবিল বানাও: উপরে নাম, নিচে পছন্দ। "Red-প্রেমী" clue এলে আগে নাম-স্তরে বসাও, পরে পছন্দ মিলাও।', maxClues: 14 }) },
  { id: 'ln_rows', lvl: 2, bn: 'মুখোমুখি দুই সারি', gen: () => rowsQ({ m: () => pick([4, 5]), q: ['faces', 'kth', 'facekth', 'ends', 'pair'] }) },
  { id: 'ln_odd', lvl: 2, bn: 'পাঁচটির চারটি একরকম (odd pair)', gen: () => linQ({ n: () => ri(6, 8), dir: pick([1, -1]), q: ['odd'], trick: 'প্রতিটি জোড়ায় দ্বিতীয়জন প্রথমজনের কোন দিকে কত ঘর — লিখে ফেলো; চারটিতে একই সম্পর্ক, একটিতে আলাদা।', maxClues: 12 }) },
  { id: 'ln_true', lvl: 2, bn: 'কোন বিবৃতি সত্য', gen: () => linQ({ n: () => ri(6, 7), dir: pick([1, -1]), q: ['truth'], trick: 'বিকল্পগুলো চূড়ান্ত বিন্যাসে একে একে যাচাই — প্রথম মিথ্যা অংশ পেলেই বিকল্প বাদ।', maxClues: 11 }) },
  { id: 'ln_mixed', lvl: 2, bn: 'কেউ উত্তরমুখী, কেউ দক্ষিণমুখী', gen: () => linQ({ n: () => 6, dir: 0, q: ['kth', 'face', 'betw', 'nbrs', 'ends'], trick: TR_M, maxClues: 13 }) },
  { id: 'ln_unknown', lvl: 3, bn: 'অজানা সংখ্যক ব্যক্তি (কতজন সারিতে)', gen: () => unknownQ() },
  { id: 'ln_mixattr', lvl: 3, bn: 'মিশ্র দিক + পছন্দ', gen: () => linQ({ n: () => ri(5, 6), dir: 0, att: true, q: ['attr', 'kth', 'face', 'truth'], trick: TR_M, maxClues: 15 }) },
  { id: 'ln_rowsattr', lvl: 3, bn: 'মুখোমুখি দুই সারি + পছন্দ', gen: () => rowsQ({ m: () => pick([4, 4, 5]), att: true, q: ['attr', 'faces', 'facekth', 'kth'] }) },
  { id: 'ln_swap', lvl: 3, bn: 'জায়গা বদল (interchange) করলে', gen: () => linQ({ n: () => ri(6, 8), dir: pick([1, -1]), q: ['swap'], trick: 'আগে মূল বিন্যাস নিশ্চিত করো, তারপর শুধু দুজনের নাম অদলবদল করে নতুন লাইন লেখো — বাকিরা নড়ে না।', maxClues: 12 }) },
];

// ---------- lessons / notes examples (deterministic) ----------
const demo = (seed, fn) => seeded(seed, fn);
const ex1 = demo(11, () => linQ({ n: () => 6, dir: 1, q: ['kth'], trick: TR_N, raw: true, maxClues: 9 }));
const ex2 = demo(23, () => linQ({ n: () => 6, dir: -1, q: ['kth'], trick: TR_S, raw: true, maxClues: 9 }));
const ex3 = demo(37, () => linQ({ n: () => 7, dir: 1, q: ['betw'], trick: TR_N, raw: true, maxClues: 12 }));
const ex4 = demo(41, () => linQ({ n: () => 5, dir: 1, att: true, q: ['attr'], trick: TR_N, raw: true, maxClues: 14 }));
const ex5 = demo(53, () => rowsQ({ m: () => 4, q: ['faces'], raw: true }));
const ex6 = demo(67, () => linQ({ n: () => 6, dir: 0, q: ['face'], trick: TR_M, raw: true, maxClues: 13 }));
const ex7 = demo(79, () => unknownQ(true));
const ex8 = demo(83, () => linQ({ n: () => 7, dir: 1, q: ['odd'], trick: TR_N, raw: true, maxClues: 12 }));
const ex9 = demo(97, () => linQ({ n: () => 7, dir: -1, q: ['truth'], trick: TR_S, raw: true, maxClues: 12 }));
const ex10 = demo(101, () => linQ({ n: () => 7, dir: 1, q: ['swap'], trick: TR_N, raw: true, maxClues: 12 }));
const ex11 = demo(113, () => linQ({ n: () => 6, dir: 1, q: ['pos'], trick: TR_N, raw: true, maxClues: 11 }));
const ex12 = demo(127, () => linQ({ n: () => 6, dir: 0, att: true, q: ['attr'], trick: TR_M, raw: true, maxClues: 15 }));
const ex13 = demo(131, () => rowsQ({ m: () => 4, att: true, q: ['attr'], raw: true }));
const ex14 = demo(139, () => linQ({ n: () => 7, dir: -1, q: ['ends'], trick: TR_S, raw: true, maxClues: 12 }));
const ex15 = demo(149, () => linQ({ n: () => 8, dir: 1, q: ['nbrs'], trick: TR_N, raw: true, maxClues: 13 }));
const asEx = (r, fig = true) => ({ q: `${r.q.bn} (বিকল্প: ${r.q.opts.join(' / ')})`, steps: r.q.steps, fig: fig && r.Z ? (r.Z.rows ? undefined : rowFig(r.Z)) : undefined });

const lessons = [
  {
    t: 'সারিতে বসা — একদম শুরু থেকে', lvl: 1, drill: ['ln_n5', 'ln_ends'],
    points: [
      'প্রশ্নের চেহারা: কয়েকজন একটা সোজা সারিতে বসে; কয়েকটা সূত্র (clue) দেওয়া থাকে; সব clue মেনে একটাই বসার ক্রম বের করে প্রশ্নের উত্তর দিতে হয়।',
      'কী পরীক্ষা হয়: ধাপে ধাপে যুক্তি — কোন তথ্য নিশ্চিত, কোনটা দুইভাবে হতে পারে, আর কোনটা বাদ দেয়।',
      'উত্তরমুখী (north) সারি: ব্যক্তির ডান হাত = পূর্ব = কাগজে তোমার ডান দিক। তাই কাগজে যেমন লেখো তেমনই গোনো।',
      '"A, B-এর ঠিক ডানে" = A বসে B-এর পাশের আসনে, B-এর ডান দিকে। "দ্বিতীয় ডানে" = মাঝে একজন রেখে।',
      'মাঝে কতজন = |দুজনের আসন নম্বরের পার্থক্য| − 1।',
      'কেন কাজ করে: আসনগুলোকে 1, 2, 3 … নম্বর দিলে প্রতিটা clue একটা ছোট অঙ্ক হয়ে যায় (যেমন A = B + 2) — অঙ্ক মেলানো সহজ।',
    ],
    fig: ex1.Z && rowFig(ex1.Z),
    exs: [
      { q: 'পাঁচজন A, B, C, D, E উত্তরমুখী। C ঠিক মাঝখানে। A, C-এর ঠিক বাঁয়ে। E একদম ডান প্রান্তে। D, A-এর পাশে বসে না। A-এর ডান দিক থেকে দ্বিতীয় কে?', steps: ['আসন 1–5 (বাঁ → ডান)। C মাঝখানে = আসন 3 (কেন: 5 জনের মাঝ = (5 + 1) ÷ 2)।', 'A, C-এর ঠিক বাঁয়ে = আসন 2; E একদম ডানে = আসন 5।', 'বাকি B, D-এর জন্য আসন 1 ও 4। আসন 1 A-এর পাশে, তাই D সেখানে বসতে পারে না → D = 4, B = 1।', 'বিন্যাস: B A C D E। A (আসন 2) থেকে ডানে দুই ঘর = আসন 4 = D।', 'উত্তর: D (যাচাই: সব clue মিলছে)'] },
      { q: asEx(ex1).q, steps: ex1.q.steps, fig: rowFig(ex1.Z) },
    ],
  },
  {
    t: 'দক্ষিণমুখী সারি — ডান-বাঁ উল্টে যায় কেন', lvl: 1, drill: ['ln_south', 'ln_between'],
    points: [
      'দক্ষিণমুখী ব্যক্তির ডান হাত পড়ে পশ্চিমে — অর্থাৎ কাগজে তোমার বাঁ দিকে (কাগজের উপর দিক = উত্তর ধরলে)।',
      'কৌশল ১: কাগজটা মনে মনে উল্টো করে ধরো — তখন তুমিও দক্ষিণমুখী, ডান-বাঁ সরাসরি মিলবে।',
      'কৌশল ২: সব clue-এ "ডান" ↔ "বাঁ" বদলে কাগজে উত্তরমুখীর মতো বসাও।',
      '"বাঁ প্রান্ত" কথাটাও ব্যক্তিদের বাঁ — দক্ষিণমুখী সারিতে সেটা পূর্ব প্রান্ত।',
      'কেন কাজ করে: ডান-বাঁ হলো শরীরের সাপেক্ষে; মুখ 180° ঘুরলে দুটো দিকও অদলবদল হয়, কিন্তু "মাঝে কতজন" বদলায় না।',
    ],
    exs: [
      { q: 'চারজন P, Q, R, S দক্ষিণমুখী। P একদম বাঁ প্রান্তে। Q, P-এর ঠিক ডানে। S, Q-এর পাশে নয়। R কোথায়?', steps: ['দক্ষিণমুখী → ব্যক্তির বাঁ প্রান্ত = পূর্ব প্রান্ত। পশ্চিম → পূর্ব আসন 1–4 ধরলে P = 4।', 'P-এর ডান = পশ্চিম দিক, তাই Q = 3।', 'S, Q-এর পাশে নয় → S আসন 2 হতে পারে না → S = 1, R = 2।', 'পশ্চিম → পূর্ব: S R Q P। R বসে Q-এর ডানে (পশ্চিমে) ঠিক পাশে।', 'উত্তর: R, Q-এর ঠিক ডানে (আসন 2)'] },
      { q: asEx(ex2).q, steps: ex2.q.steps, fig: rowFig(ex2.Z) },
    ],
  },
  {
    t: 'Fixed point আগে, তারপর case টেবিল', lvl: 2, drill: ['ln_big', 'ln_between', 'ln_pos'],
    points: [
      'ধাপ ১ — নিশ্চিত (fixed) তথ্য খোঁজো: "প্রান্তে", "বাঁ থেকে তৃতীয়", "ঠিক মাঝখানে"। এগুলো আসন সরাসরি দেয়।',
      'ধাপ ২ — fixed লোকের সাথে যুক্ত clue বসাও ("X, A-এর দ্বিতীয় ডানে")।',
      'ধাপ ৩ — যেখানে দুটো সম্ভাবনা ("মাঝে 2 জন" — বাঁয়েও হতে পারে, ডানেও) সেখানে Case 1, Case 2 আলাদা লাইনে লেখো।',
      'ধাপ ৪ — negative clue ("X পাশে বসে না", "প্রান্তে নয়") দিয়ে case কাটো; যে case-এ কোনো clue ভাঙে সেটা বাতিল।',
      'কেন কাজ করে: fixed তথ্য বিকল্পের সংখ্যা সবচেয়ে বেশি কমায়; negative clue একা কিছু বসায় না, তাই শেষে শুধু ছাঁকনি হিসেবে ব্যবহার করলে সময় বাঁচে।',
      'X-এর সাপেক্ষে Y-এর অবস্থান: X-এর মুখ দেখে X থেকে Y পর্যন্ত ঘর গোনো ("Y, X-এর তৃতীয় বাঁয়ে")।',
    ],
    exs: [
      { q: asEx(ex3).q, steps: ex3.q.steps, fig: rowFig(ex3.Z) },
      { q: asEx(ex11).q, steps: ex11.q.steps, fig: rowFig(ex11.Z) },
    ],
  },
  {
    t: 'Negative clue, "neither–nor", "যতজন … ততজন"', lvl: 2, drill: ['ln_true', 'ln_odd', 'ln_ends'],
    points: [
      '"X, Y-এর immediate neighbour নয়" → X-এর আসন Y-এর পাশের দুই আসন ছাড়া যেকোনো জায়গায়।',
      '"Neither X nor Y sits next to Z" = দুটো আলাদা negative clue একসাথে।',
      '"X ও Y-এর মাঝে যতজন, U ও V-এর মাঝেও ততজন" → |X − Y| = |U − V|; একটা জোড়া বসে গেলে অন্যটার দূরত্ব জানা।',
      '"X, Y-এর ডান দিকে কোথাও" → শুধু ক্রম জানায়, দূরত্ব নয়।',
      'পাঁচটির চারটি একরকম: প্রতিটি জোড়ায় "দ্বিতীয়জন প্রথমজনের কোন দিকে কত ঘর" লিখে মেলাও।',
      'কেন কাজ করে: এই clue-গুলো সম্ভাবনা বাদ দেয় কিন্তু নিজে কিছু বসায় না; তাই case টেবিল তৈরি হওয়ার পরই এগুলোর আসল কাজ।',
    ],
    exs: [
      { q: asEx(ex8).q, steps: ex8.q.steps, fig: rowFig(ex8.Z) },
      { q: asEx(ex9).q, steps: ex9.q.steps, fig: rowFig(ex9.Z) },
    ],
  },
  {
    t: 'সারি + পছন্দ (দুই স্তরের টেবিল)', lvl: 2, drill: ['ln_colour'],
    points: [
      'প্রত্যেকের একটা করে আলাদা পছন্দ (colour/fruit/sport) থাকলে টেবিলে দুটো লাইন রাখো: উপরে নাম, নিচে পছন্দ।',
      '"Red-প্রেমী, C-এর ঠিক ডানে" — এখানে নাম জানা নেই, শুধু আসন জানা; তাই নিচের লাইনে আসনে "Red" বসাও।',
      'সরাসরি clue ("B likes Mango") দুই লাইনকে জুড়ে দেয় — এগুলো খুব দামি।',
      '"B বা D কেউই Mango পছন্দ করে না" → Mango-র জন্য B, D-এর আসন বাদ।',
      'কেন কাজ করে: নাম আর পছন্দ — দুটোই একই আসনের দুই বৈশিষ্ট্য; আসনকে কেন্দ্র ধরলে দুই ধরনের clue একই টেবিলে মেলে।',
    ],
    exs: [{ q: asEx(ex4).q, steps: ex4.q.steps, fig: rowFig(ex4.Z) }],
  },
  {
    t: 'মুখোমুখি দুই সমান্তরাল সারি', lvl: 2, drill: ['ln_rows'],
    points: [
      'Row 1 দক্ষিণমুখী, Row 2 উত্তরমুখী — একই কলামে বসা দুজন একে অপরের মুখোমুখি।',
      'Row 1-এর লোকের ডান = পশ্চিম; Row 2-এর লোকের ডান = পূর্ব। অর্থাৎ মুখোমুখি দুজনের ডান হাত বিপরীত দিকে।',
      '"The person who faces X sits 2nd to the right of Y" → আগে X-এর কলাম খোঁজো, তারপর অন্য সারিতে সেই কলাম থেকে Y-কে খোঁজো।',
      'কোনাকুনি (diagonally opposite) = একটি সারির একদম পশ্চিম প্রান্ত আর অন্য সারির একদম পূর্ব প্রান্ত।',
      'কেন কাজ করে: কলাম নম্বর দুই সারিকে জুড়ে দেয় — "মুখোমুখি" মানে কলাম সমান, তাই একটা সারির তথ্য সরাসরি অন্যটায় যায়।',
    ],
    exs: [{ q: `${ex5.q.bn} (বিকল্প: ${ex5.q.opts.join(' / ')})`, steps: ex5.q.steps }, { q: `${ex13.q.bn} (বিকল্প: ${ex13.q.opts.join(' / ')})`, steps: ex13.q.steps }],
  },
  {
    t: 'মিশ্র দিক — কেউ উত্তরমুখী, কেউ দক্ষিণমুখী', lvl: 3, drill: ['ln_mixed', 'ln_mixattr'],
    points: [
      'প্রতিটা clue যার সাপেক্ষে বলা ("X, Y-এর দ্বিতীয় ডানে" → Y-এর সাপেক্ষে), শুধু তার মুখের দিক দেখো।',
      'উত্তরমুখীর ডান = পূর্ব; দক্ষিণমুখীর ডান = পশ্চিম। ছবিতে প্রত্যেকের নামের নিচে ↑ বা ↓ এঁকে রাখো।',
      '"X ও Y একই দিকে মুখ করে", "X-এর দুই neighbour বিপরীত দিকে" — এই clue দিয়ে ↑↓ ঠিক করো।',
      'মিশ্র দিকে "বাঁ প্রান্ত" বলা যায় না, তাই প্রশ্নে "কোনো এক প্রান্ত" আসে; কোনো একজনের দিক জানলেই পুরো ছবি স্থির হয়।',
      'কেন কাজ করে: পুরো সারি উল্টে সবার দিক বদলালে সব "ডান/বাঁ" clue একই থাকে — তাই অন্তত একটা দিক-clue ("A faces north") লাগে বিন্যাস অনন্য করতে।',
    ],
    exs: [{ q: asEx(ex6).q, steps: ex6.q.steps, fig: rowFig(ex6.Z) }, { q: asEx(ex12).q, steps: ex12.q.steps, fig: rowFig(ex12.Z) }],
  },
  {
    t: 'অজানা সংখ্যক ব্যক্তি (Uncertain number)', lvl: 3, drill: ['ln_unknown'],
    points: [
      'প্রশ্নে মোট কতজন বলা থাকে না; কয়েকজনের নাম আর তাদের মধ্যে দূরত্ব দেওয়া থাকে।',
      'বাঁ প্রান্তের anchor ("A বাঁ থেকে 4th") দিয়ে শুরু করো, chain ধরে ডানে যাও, শেষে ডান প্রান্তের anchor ("E-এর ডানে 3 জন") দিয়ে মোট বের করো।',
      '"X, Y-এর 4th ডানে" → মাঝে 3 জন। "মাঝে 3 জন" → দূরত্ব 4, কিন্তু দুই দিকেই হতে পারে।',
      'মোট = (বাঁ থেকে শেষ নামধারীর অবস্থান) + (তার ডানে যতজন)।',
      'কেন কাজ করে: নাম-না-জানা লোকেরা শুধু ফাঁকা ঘর ভরায়; দুই প্রান্তের anchor সারির দৈর্ঘ্য বেঁধে দেয়।',
    ],
    exs: [{ q: `${ex7.q.bn} (বিকল্প: ${ex7.q.opts.join(' / ')})`, steps: ex7.q.steps }],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['ln_swap', 'ln_true', 'ln_odd', 'ln_big'],
    points: [
      'পড়তে পড়তে এঁকো না — প্রথমে সব clue-কে তিন ভাগে দাগাও: fixed (আসন দেয়), relative (দুজনকে জোড়ে), negative (বাদ দেয়)।',
      'যে লোক সবচেয়ে বেশি clue-তে আছে, তাকে কেন্দ্র ধরো — তার আসন ঠিক হলে বাকি দ্রুত বসে।',
      'দুটো case হলে দুটো লাইন পাশাপাশি লেখো, মুছো না; পরের clue যে লাইন ভাঙে সেটায় ✗ দাও।',
      'প্রশ্ন যদি শুধু একজনের সম্পর্কে হয়, অনেক সময় পুরো বিন্যাস লাগে না — উত্তরটা সব টিকে থাকা case-এ একই কিনা দেখো।',
      '"জায়গা বদল" প্রশ্নে শুধু দুজনের নাম অদলবদল করো, বাকিরা একই আসনে থাকে।',
      'কেন কাজ করে: fixed → relative → negative ক্রমে বিকল্প সবচেয়ে দ্রুত কমে; একই কাজ উল্টো ক্রমে করলে অনেক বেশি case লিখতে হয়।',
    ],
    exs: [{ q: asEx(ex10).q, steps: ex10.q.steps, fig: rowFig(ex10.Z) }],
  },
];

const pat = (name, identify, method, r, typesL, extra = {}) => ({ name, identify, method, ex: r.Z && !r.Z.rows ? { q: `${r.q.bn} (বিকল্প: ${r.q.opts.join(' / ')})`, steps: r.q.steps, fig: rowFig(r.Z) } : { q: `${r.q.bn} (বিকল্প: ${r.q.opts.join(' / ')})`, steps: r.q.steps }, types: typesL, ...extra });
const notes = {
  concept: [
    'Linear arrangement = লোকজনকে একটা সোজা লাইনে বসানো, যাতে সব clue একসাথে সত্য হয়।',
    'আসনগুলোকে বাঁ থেকে 1, 2, 3 … নম্বর দাও; প্রতিটা clue তখন একটা সমীকরণ (A = B + 2) বা অসমতা (A ≠ B ± 1)।',
    'উত্তরমুখী: ব্যক্তির ডান = তোমার ডান। দক্ষিণমুখী: ব্যক্তির ডান = তোমার বাঁ।',
    'মাঝে কতজন = |আসন পার্থক্য| − 1; "k-তম ডানে" মানে মাঝে k − 1 জন।',
    'Fixed clue → relative clue → negative clue: এই ক্রমে বসালে সবচেয়ে কম case লিখতে হয়।',
    'একটা clue দুইভাবে বসলে Case 1 / Case 2 আলাদা লাইনে লেখো; পরে যেটা কোনো clue ভাঙে সেটা বাদ।',
    'পরীক্ষার ধাঁধায় সব clue মিলিয়ে ঠিক একটাই বিন্যাস টেকে — শেষে প্রতিটা clue আবার মিলিয়ে নাও।',
    'পছন্দ (colour ইত্যাদি) থাকলে দুই স্তরের টেবিল: নাম + পছন্দ একই আসনের দুই তথ্য।',
    'মুখোমুখি দুই সারিতে কলাম নম্বর দুই সারিকে জোড়ে; দুই সারির ডান হাত বিপরীত দিকে।',
    'অজানা সংখ্যায় মোট = বাঁ anchor থেকে শেষ নামধারী পর্যন্ত + তার ডানের লোক।',
  ],
  patterns: [
    pat('উত্তরমুখী সারিতে k-তম ডান/বাঁ', '"facing north … who sits second to the right of"', ['আসন 1…n বাঁ → ডান লেখো', 'fixed clue বসাও, তারপর relative', 'প্রশ্নের লোক থেকে ডানে k ঘর গোনো'], ex1, ['ln_n5'], { shortcut: 'North: right = +k seat number', trap: 'k-তম ডান মানে মাঝে k − 1 জন, k জন নয়।' }),
    pat('দক্ষিণমুখী সারি', '"facing south" — ডান-বাঁ উল্টো', ['কাগজে পশ্চিম → পূর্ব লেখো', 'ব্যক্তির ডান = পশ্চিম = কাগজের বাঁ', 'সব clue সেই অনুযায়ী বসাও'], ex2, ['ln_south'], { shortcut: 'South: right = −k seat number', trap: '"বাঁ প্রান্ত" = পূর্ব প্রান্ত (ব্যক্তিদের বাঁ)।' }),
    pat('মাঝে কতজন', '"How many persons sit between"', ['দুজনের আসন নম্বর বের করো', '|পার্থক্য| − 1'], ex3, ['ln_between'], { shortcut: 'between = |a − b| − 1' }),
    pat('X-এর সাপেক্ষে Y-এর অবস্থান', '"position of Y with respect to X"', ['X-এর মুখের দিক দেখো', 'X থেকে Y পর্যন্ত ঘর গোনো ও দিক লেখো'], ex11, ['ln_pos'], { trap: 'উল্টো পড়লে (Y-এর সাপেক্ষে X) উত্তর বিপরীত দিকে যায়।' }),
    pat('প্রান্ত / মাঝখান', '"extreme ends", "exactly in the middle"', ['চূড়ান্ত লাইনের প্রথম ও শেষ নাম = প্রান্ত', 'n বিজোড় হলে মাঝ = (n + 1)/2 নম্বর'], ex14, ['ln_ends']),
    pat('Immediate neighbours', '"immediate neighbours of X"', ['X-এর আসনের ঠিক দুই পাশ', 'প্রান্তে থাকলে একজনই neighbour'], ex15, ['ln_ends']),
    pat('পাঁচটির চারটি একরকম', '"Four of the following five are alike"', ['প্রতিটি জোড়ায় দ্বিতীয়জন প্রথমজনের কোথায় লেখো', 'চারটিতে একই সম্পর্ক — বাকিটা উত্তর'], ex8, ['ln_odd'], { trap: 'জোড়ার ক্রম উল্টালে সম্পর্কও উল্টো হয়।' }),
    pat('কোন বিবৃতি সত্য', '"Which of the following is true"', ['চূড়ান্ত বিন্যাস বানাও', 'প্রতিটি বিকল্প আলাদা আলাদা যাচাই'], ex9, ['ln_true']),
    pat('সারি + পছন্দ', '"Each of them likes a different colour"', ['নাম-স্তর ও পছন্দ-স্তর আলাদা লাইনে', 'সরাসরি clue দিয়ে দুই স্তর জোড়াও', '"না-পছন্দ" clue শেষে'], ex4, ['ln_colour']),
    pat('মুখোমুখি দুই সারি', '"two parallel rows … facing each other"', ['দুই সারি আঁকো, কলাম নম্বর দাও', '"faces" clue দিয়ে কলাম জোড়াও', 'Row 1 ডান = পশ্চিম, Row 2 ডান = পূর্ব'], ex5, ['ln_rows'], { trap: 'মুখোমুখি দুজনের ডান হাত বিপরীত দিকে — একই দিকে ধরলে ভুল।' }),
    pat('দুই সারি + পছন্দ', '"persons in Row 1 like different …"', ['আগে আসন, পরে পছন্দ', '"X-এর মুখোমুখি যে" → কলাম দিয়ে খোঁজো'], ex13, ['ln_rowsattr']),
    pat('মিশ্র দিক', '"some face north and some face south"', ['প্রত্যেকের নিচে ↑/↓ রাখো', 'relative clue-তে শুধু রেফারেন্স ব্যক্তির দিক দেখো', 'দিক-clue দিয়ে ↑↓ নিশ্চিত করো'], ex6, ['ln_mixed']),
    pat('মিশ্র দিক + পছন্দ', 'মিশ্র দিক আর "likes different …" একসাথে', ['আগে আসন + দিক', 'তারপর পছন্দ-স্তর'], ex12, ['ln_mixattr']),
    pat('অজানা সংখ্যক ব্যক্তি', '"Some persons sit in a row" — মোট সংখ্যা নেই', ['বাঁ anchor', 'chain ধরে দূরত্ব যোগ', 'ডান anchor দিয়ে মোট'], ex7, ['ln_unknown'], { shortcut: 'Total = (position of last named from left) + (persons to his right)', trap: '"মাঝে k জন" = দূরত্ব k + 1।' }),
    pat('জায়গা বদল (interchange)', '"If X and Y interchange their places"', ['মূল বিন্যাস বানাও', 'শুধু দুজনকে অদলবদল', 'নতুন লাইনে উত্তর গোনো'], ex10, ['ln_swap']),
    pat('ডানে/বাঁয়ে কতজন', '"How many persons sit to the right of X"', ['X-এর মুখের দিক দেখো', 'সেই দিকে প্রান্ত পর্যন্ত গোনো'], ex3, ['ln_between'], { shortcut: 'North: right count = n − position' }),
  ],
  mistakes: [
    'দক্ষিণমুখী লোকের ডান-বাঁ কাগজের মতো ধরে ফেলা।',
    '"দ্বিতীয় ডানে" মানে মাঝে দুজন ভাবা (আসলে একজন)।',
    '"মাঝে 2 জন" clue-কে শুধু এক দিকে বসানো — দুই দিকের case লেখা হয় না।',
    'negative clue প্রথমেই বসাতে গিয়ে সময় নষ্ট করা।',
    'মিশ্র দিকে প্রশ্নকারীর বদলে যার সাপেক্ষে বলা হয়েছে তার দিক না দেখা।',
    'জায়গা বদলের প্রশ্নে পুরনো বিন্যাস থেকে উত্তর দিয়ে ফেলা।',
    'অজানা সংখ্যায় মোট গুনতে গিয়ে শেষ নামধারীকে দুবার গোনা।',
  ],
  revise: [
    'between = |a − b| − 1',
    'k-th to the right ⇒ (k − 1) persons in between',
    'North-facing: right = East (paper right); South-facing: right = West (paper left)',
    'Middle seat (odd n) = (n + 1) / 2',
    'Order: fixed → relative → negative',
    'দুটো সম্ভাবনা = দুটো case লাইন; ভাঙা লাইনে ✗',
    'Two rows: same column ⇒ facing each other',
    'Unknown count: Total = last named position + persons to his right',
    'Position from right = n − (position from left) + 1',
    'শেষে প্রতিটা clue আবার মিলিয়ে নাও',
  ],
};

export default {
  id: 'linear', icon: '🪑', en: 'Linear Seating Arrangement', bn: 'সারিতে বসার বিন্যাস', color: '#0e7490',
  types, lessons, notes, calcs: [],
};
