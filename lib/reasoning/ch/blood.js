// Blood relations: every question is generated from a real family graph (gender, parents, spouse),
// relations are computed from the graph, statements are produced from graph edges.
import { ri, pick, shuffle, sample, fixed, shape, seg, label, svgWrap } from '../kit.js';
import { mkS } from '../../util.js';

// ---------- relation vocabulary ----------
// basic words: [en, bn noun, bn possessive]
const W = {
  father: ['father', 'বাবা', 'বাবার'], mother: ['mother', 'মা', 'মায়ের'], son: ['son', 'ছেলে', 'ছেলের'], daughter: ['daughter', 'মেয়ে', 'মেয়ের'],
  brother: ['brother', 'ভাই', 'ভাইয়ের'], sister: ['sister', 'বোন', 'বোনের'], husband: ['husband', 'স্বামী', 'স্বামীর'], wife: ['wife', 'স্ত্রী', 'স্ত্রীর'],
};
const WORDS = Object.keys(W);
// relation labels: [en, bn short, bn gloss, gender, generation difference (x minus y, + = above)]
const LB = {
  father: ['Father', 'বাবা', 'বাবা', 'M', 1], mother: ['Mother', 'মা', 'মা', 'F', 1],
  son: ['Son', 'ছেলে', 'ছেলে', 'M', -1], daughter: ['Daughter', 'মেয়ে', 'মেয়ে', 'F', -1],
  brother: ['Brother', 'ভাই', 'ভাই', 'M', 0], sister: ['Sister', 'বোন', 'বোন', 'F', 0],
  husband: ['Husband', 'স্বামী', 'স্বামী', 'M', 0], wife: ['Wife', 'স্ত্রী', 'স্ত্রী', 'F', 0],
  gfP: ['Grandfather', 'ঠাকুরদা', 'ঠাকুরদা — বাবার বাবা', 'M', 2], gfM: ['Grandfather', 'দাদামশাই', 'দাদামশাই — মায়ের বাবা', 'M', 2],
  gmP: ['Grandmother', 'ঠাকুমা', 'ঠাকুমা — বাবার মা', 'F', 2], gmM: ['Grandmother', 'দিদিমা', 'দিদিমা — মায়ের মা', 'F', 2],
  grandson: ['Grandson', 'নাতি', 'নাতি — ছেলে/মেয়ের ছেলে', 'M', -2], granddaughter: ['Granddaughter', 'নাতনি', 'নাতনি — ছেলে/মেয়ের মেয়ে', 'F', -2],
  ggf: ['Great-grandfather', 'প্রপিতামহ', 'প্রপিতামহ — দাদুর বাবা', 'M', 3], ggm: ['Great-grandmother', 'প্রপিতামহী', 'প্রপিতামহী — দাদুর মা', 'F', 3],
  ggs: ['Great-grandson', 'প্রপৌত্র', 'প্রপৌত্র — নাতি/নাতনির ছেলে', 'M', -3], ggd: ['Great-granddaughter', 'প্রপৌত্রী', 'প্রপৌত্রী — নাতি/নাতনির মেয়ে', 'F', -3],
  uncleF: ['Uncle', 'কাকা/জ্যাঠা', 'কাকা/জ্যাঠা — বাবার ভাই', 'M', 1], auntF: ['Aunt', 'পিসি', 'পিসি — বাবার বোন', 'F', 1],
  uncleMo: ['Uncle', 'মামা', 'মামা — মায়ের ভাই', 'M', 1], auntMo: ['Aunt', 'মাসি', 'মাসি — মায়ের বোন', 'F', 1],
  auntFB: ['Aunt', 'কাকিমা/জেঠিমা', 'কাকিমা/জেঠিমা — বাবার ভাইয়ের স্ত্রী', 'F', 1], uncleFS: ['Uncle', 'পিসেমশাই', 'পিসেমশাই — বাবার বোনের স্বামী', 'M', 1],
  auntMB: ['Aunt', 'মামিমা', 'মামিমা — মায়ের ভাইয়ের স্ত্রী', 'F', 1], uncleMS: ['Uncle', 'মেসোমশাই', 'মেসোমশাই — মায়ের বোনের স্বামী', 'M', 1],
  nephewB: ['Nephew', 'ভাইপো', 'ভাইপো — ভাইয়ের ছেলে', 'M', -1], nieceB: ['Niece', 'ভাইঝি', 'ভাইঝি — ভাইয়ের মেয়ে', 'F', -1],
  nephewS: ['Nephew', 'ভাগ্নে', 'ভাগ্নে — বোনের ছেলে', 'M', -1], nieceS: ['Niece', 'ভাগ্নি', 'ভাগ্নি — বোনের মেয়ে', 'F', -1],
  nephew: ['Nephew', 'স্বামী/স্ত্রীর দিকের ভাইপো-ভাগ্নে', 'স্বামী/স্ত্রীর ভাই-বোনের ছেলে', 'M', -1], niece: ['Niece', 'স্বামী/স্ত্রীর দিকের ভাইঝি-ভাগ্নি', 'স্বামী/স্ত্রীর ভাই-বোনের মেয়ে', 'F', -1],
  fil: ['Father-in-law', 'শ্বশুর', 'শ্বশুর — স্বামী/স্ত্রীর বাবা', 'M', 1], mil: ['Mother-in-law', 'শাশুড়ি', 'শাশুড়ি — স্বামী/স্ত্রীর মা', 'F', 1],
  sil: ['Son-in-law', 'জামাই', 'জামাই — মেয়ের স্বামী', 'M', -1], dil: ['Daughter-in-law', 'পুত্রবধূ', 'পুত্রবধূ — ছেলের স্ত্রী', 'F', -1],
  bilHB: ['Brother-in-law', 'দেওর/ভাশুর', 'দেওর/ভাশুর — স্বামীর ভাই', 'M', 0], bilWB: ['Brother-in-law', 'শ্যালক', 'শ্যালক — স্ত্রীর ভাই', 'M', 0],
  bilSH: ['Brother-in-law', 'ভগ্নীপতি', 'ভগ্নীপতি — বোনের স্বামী', 'M', 0],
  silHS: ['Sister-in-law', 'ননদ', 'ননদ — স্বামীর বোন', 'F', 0], silWS: ['Sister-in-law', 'শ্যালিকা', 'শ্যালিকা — স্ত্রীর বোন', 'F', 0],
  silBW: ['Sister-in-law', 'বৌদি/ভ্রাতৃবধূ', 'বৌদি/ভ্রাতৃবধূ — ভাইয়ের স্ত্রী', 'F', 0],
  cousinM: ['Cousin', 'তুতো ভাই', 'তুতো ভাই — কাকা/মামা/পিসি/মাসির ছেলে', 'M', 0], cousinF: ['Cousin', 'তুতো বোন', 'তুতো বোন — কাকা/মামা/পিসি/মাসির মেয়ে', 'F', 0],
};
const lab = (k) => `${LB[k][0]} (${LB[k][1]})`;
const CBD = 'Cannot be determined (নির্ণয় করা যায় না)';
const POOL = Object.keys(LB).filter((k) => k !== 'nephew' && k !== 'niece');
/** Distractor labels: same gender & generation first (the tempting ones), then neighbours. */
function wrongRel(k, extra = []) {
  const g = LB[k][3], d = LB[k][4];
  const same = shuffle(POOL.filter((x) => x !== k && LB[x][3] === g && LB[x][4] === d));
  const near = shuffle(POOL.filter((x) => x !== k && LB[x][3] === g && Math.abs(LB[x][4] - d) === 1));
  const opp = shuffle(POOL.filter((x) => LB[x][3] !== g && Math.abs(LB[x][4] - d) <= 1));
  return [...extra, ...same.slice(0, 2), ...near.slice(0, 2), ...opp, ...shuffle(POOL)].map((x) => (LB[x] ? lab(x) : x)).filter((s) => s !== lab(k));
}

// ---------- family graph ----------
const par = (P, x) => [P[x].f, P[x].m].filter((v) => v != null);
const kids = (P, x) => P.filter((p) => p.f === x || p.m === x).map((p) => p.id);
const sibs = (P, x) => {
  const fx = P[x].f, mx = P[x].m;
  if (fx == null && mx == null) return [];
  return P.filter((p) => p.id !== x && ((fx != null && p.f === fx) || (mx != null && p.m === mx))).map((p) => p.id);
};
const nb = (P, x) => [...new Set([P[x].sp, ...par(P, x), ...kids(P, x), ...sibs(P, x)].filter((v) => v != null))];
/** basic word: x is y's ___ (only for neighbours). */
function basic(P, x, y) {
  const M = P[x].g === 'M';
  if (P[y].sp === x) return M ? 'husband' : 'wife';
  if (par(P, y).includes(x)) return M ? 'father' : 'mother';
  if (par(P, x).includes(y)) return M ? 'son' : 'daughter';
  if (sibs(P, y).includes(x)) return M ? 'brother' : 'sister';
  return null;
}
/** Full relation key: x is y's ___ (g overrides x's gender). null if no standard name. */
function rel(P, x, y, g = P[x].g) {
  if (x === y) return null;
  const M = g === 'M', py = par(P, y), sp = P[y].sp;
  if (sp === x) return M ? 'husband' : 'wife';
  if (py.includes(x)) return M ? 'father' : 'mother';
  if (par(P, x).includes(y)) return M ? 'son' : 'daughter';
  if (sibs(P, y).includes(x)) return M ? 'brother' : 'sister';
  for (const p of py) if (par(P, p).includes(x)) return (M ? 'gf' : 'gm') + (P[p].g === 'M' ? 'P' : 'M');
  for (const c of kids(P, y)) if (kids(P, c).includes(x)) return M ? 'grandson' : 'granddaughter';
  for (const p of py) for (const q of par(P, p)) if (par(P, q).includes(x)) return M ? 'ggf' : 'ggm';
  for (const c of kids(P, y)) for (const d of kids(P, c)) if (kids(P, d).includes(x)) return M ? 'ggs' : 'ggd';
  for (const p of py) if (sibs(P, p).includes(x)) return P[p].g === 'M' ? (M ? 'uncleF' : 'auntF') : (M ? 'uncleMo' : 'auntMo');
  for (const p of py) for (const s of sibs(P, p)) if (P[s].sp === x) return P[p].g === 'M' ? (P[s].g === 'M' ? 'auntFB' : 'uncleFS') : (P[s].g === 'M' ? 'auntMB' : 'uncleMS');
  for (const s of sibs(P, y)) if (kids(P, s).includes(x)) return P[s].g === 'M' ? (M ? 'nephewB' : 'nieceB') : (M ? 'nephewS' : 'nieceS');
  if (sp != null) for (const s of sibs(P, sp)) if (kids(P, s).includes(x)) return M ? 'nephew' : 'niece';
  if (sp != null && par(P, sp).includes(x)) return M ? 'fil' : 'mil';
  for (const c of kids(P, y)) if (P[c].sp === x) return M ? 'sil' : 'dil';
  if (sp != null && sibs(P, sp).includes(x)) return M ? (P[y].g === 'F' ? 'bilHB' : 'bilWB') : (P[y].g === 'F' ? 'silHS' : 'silWS');
  for (const s of sibs(P, y)) if (P[s].sp === x) return P[s].g === 'F' ? (M ? 'bilSH' : null) : (M ? null : 'silBW');
  for (const p of py) for (const s of sibs(P, p)) if (kids(P, s).includes(x)) return M ? 'cousinM' : 'cousinF';
  return null;
}

/** Random 3–4 generation family. o.small → 6–8 members; o.noOut → no in-law parents (drawable); o.max → size cap. */
function fam(o = {}) {
  for (let t = 0; t < 500; t++) {
    const P = [];
    const add = (g, gen, f = null, m = null) => { P.push({ id: P.length, g, gen, f, m, sp: null }); return P.length - 1; };
    const marry = (a, b) => { P[a].sp = b; P[b].sp = a; };
    const og = (g) => (g === 'M' ? 'F' : 'M');
    const rg = () => pick(['M', 'F']);
    const a1 = add('M', 1), a2 = add('F', 1); marry(a1, a2);
    const k2 = Array.from({ length: o.small ? ri(2, 3) : ri(2, 4) }, () => add(rg(), 2, a1, a2));
    const couples = [];
    for (const k of k2) if (Math.random() < (o.small ? 0.6 : 0.75)) { marry(k, add(og(P[k].g), 2)); couples.push(k); }
    const k3 = [];
    for (const k of couples) {
      const fa = P[k].g === 'M' ? k : P[k].sp, mo = P[k].g === 'F' ? k : P[k].sp;
      for (let i = 0, n = o.small ? ri(0, 2) : ri(0, 3); i < n; i++) k3.push(add(rg(), 3, fa, mo));
    }
    if (!o.small && k3.length && Math.random() < 0.3) {
      const k = pick(k3); marry(k, add(og(P[k].g), 3));
      const fa = P[k].g === 'M' ? k : P[k].sp, mo = P[k].g === 'F' ? k : P[k].sp;
      add(rg(), 4, fa, mo);
    }
    if (!o.small && !o.noOut && couples.length && Math.random() < 0.6) {
      const s = P[pick(couples)].sp, a = add('M', 1), b = add('F', 1); marry(a, b);
      P[s].f = a; P[s].m = b; add(rg(), 2, a, b);
    }
    if (!couples.length || !k3.length) continue;
    if (o.small && (P.length < 6 || P.length > 8)) continue;
    if (!o.small && P.length < 8) continue;
    if (P.length > (o.max || 16)) continue;
    return P;
  }
  throw new Error('fam');
}

const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split('');
const MN = ['Ravi', 'Amit', 'Sourav', 'Rahul', 'Arjun', 'Vikram', 'Sanjay', 'Kunal', 'Rohit', 'Tapan', 'Arnab', 'Debashis', 'Manoj', 'Prakash', 'Nikhil', 'Suresh', 'Anil', 'Gopal'];
const FN = ['Rita', 'Sima', 'Priya', 'Ananya', 'Mousumi', 'Kavita', 'Neha', 'Puja', 'Rina', 'Sunita', 'Tania', 'Mitali', 'Payel', 'Shreya', 'Nandini', 'Lata', 'Jaya', 'Kakoli'];
const letters = (P) => sample(LET, P.length);
const names = (P) => { const m = shuffle(MN), f = shuffle(FN); return P.map((p) => (p.g === 'M' ? m.pop() : f.pop())); };

/** Random simple path with `len` links whose end-to-end relation is named. */
function randPath(P, len, ok = () => true) {
  for (let t = 0; t < 300; t++) {
    const path = [ri(0, P.length - 1)];
    while (path.length < len + 1) {
      const c = nb(P, path[path.length - 1]).filter((x) => !path.includes(x));
      if (!c.length) break;
      path.push(pick(c));
    }
    if (path.length === len + 1 && rel(P, path[0], path[len]) && ok(path)) return path;
  }
  return null;
}
/** Shortest path a → b. */
function spath(P, a, b) {
  const prev = { [a]: -1 }, q = [a];
  while (q.length) { const x = q.shift(); if (x === b) break; for (const y of nb(P, x)) if (!(y in prev)) { prev[y] = x; q.push(y); } }
  const out = [];
  for (let x = b; x !== -1; x = prev[x]) out.unshift(x);
  return out;
}

const stEn = (a, w, b) => `${a} is the ${W[w][0]} of ${b}.`;
const stBn = (a, w, b) => `${a}, ${b}-এর ${W[w][1]}।`;
const ASKen = (a, b) => `How is ${a} related to ${b}?`;
const ASKbn = (a, b) => `${a}, ${b}-এর কে হন?`;
const genTxt = (d) => (d > 0 ? `${d} প্রজন্ম ওপরে (+${d})` : d < 0 ? `${-d} প্রজন্ম নিচে (${d})` : 'একই প্রজন্মে (0)');
function genLine(P, nm, x, y, k) {
  return `প্রজন্ম যাচাই: ${nm[x]}, ${nm[y]}-এর থেকে ${genTxt(P[y].gen - P[x].gen)}, ${LB[k][3] === 'M' ? 'পুরুষ' : 'মহিলা'} → ${LB[k][0]} মিলে যায়`;
}
const ansLine = (nm, x, y, k) => `উত্তর: ${nm[x]}, ${nm[y]}-এর ${lab(k)} — ${LB[k][2]}`;

/** Steps that read a chain X0 → … → Xn from the person asked about (Xn) backwards. */
function chainSteps(P, nm, path) {
  const n = path.length - 1, end = path[n], out = [];
  let chain = [];
  for (let i = n - 1; i >= 0; i--) {
    const w = basic(P, path[i], path[i + 1]);
    chain = [...chain, w];
    const txt = chain.map((c, j) => (j === chain.length - 1 ? W[c][1] : W[c][2])).join(' ');
    const r = rel(P, path[i], end);
    const simp = i < n - 1 && r ? ` = ${LB[r][1]}` : '';
    out.push(`${nm[path[i]]}, ${nm[path[i + 1]]}-এর ${W[w][1]} → ${nm[path[i]]} = ${nm[end]}-এর ${txt}${simp}`);
  }
  return out;
}

// ---------- phrase (possessive chain) machinery ----------
/** Hop list along a node list: each hop says "next is the (only) <word> of current". */
function hopsOf(P, list) {
  const h = [];
  for (let i = 1; i < list.length; i++) {
    const c = list[i - 1], z = list[i], w = basic(P, z, c);
    let only = false;
    if (w === 'son' || w === 'daughter') only = kids(P, c).filter((k) => P[k].g === P[z].g).length === 1;
    if (w === 'brother' || w === 'sister') only = sibs(P, c).filter((k) => P[k].g === P[z].g).length === 1;
    h.push({ w, only });
  }
  return h;
}
/** Everybody the phrase can denote (set semantics on the graph). */
function evalHops(P, s, hops) {
  let cur = [s];
  for (const h of hops) {
    const nx = new Set();
    for (const c of cur) {
      const cand = P.filter((z) => basic(P, z.id, c) === h.w).map((z) => z.id);
      if (h.only && cand.length !== 1) continue;
      cand.forEach((z) => nx.add(z));
    }
    cur = [...nx];
  }
  return cur;
}
function walk(P, s, len) {
  const list = [s];
  for (let i = 0; i < len; i++) list.push(pick(nb(P, list[i])));
  return list;
}
const phEn = (hops) => hops.map((h) => (h.only ? 'only ' : '') + W[h.w][0]).join("'s ");
const phBn = (hops) => hops.map((h, i) => (h.only ? 'একমাত্র ' : '') + W[h.w][i === hops.length - 1 ? 1 : 2]).join(' ');
/** A phrase from s that names one relation unambiguously. */
function phraseQ(P, lo, hi) {
  for (let t = 0; t < 400; t++) {
    const s = ri(0, P.length - 1), list = walk(P, s, ri(lo, hi)), hops = hopsOf(P, list), T = list[list.length - 1];
    const set = evalHops(P, s, hops);
    if (!set.length || set.includes(s)) continue;
    const ks = new Set(set.map((z) => rel(P, z, s)));
    if (ks.size !== 1 || !rel(P, T, s)) continue;
    if (hops.length > 1 && basic(P, T, s)) { if (Math.random() < 0.6) continue; }
    return { s, list, hops, T };
  }
  return null;
}
function phraseSteps(P, nm, s, list, hops) {
  const out = [];
  for (let i = 1; i < list.length; i++) {
    const z = list[i], r = rel(P, z, s);
    const who = z === s ? `${nm[s]} নিজেই` : i === 1 ? 'সরাসরি সম্পর্ক, প্রথম ধাপ' : r ? `${nm[s]}-এর ${LB[r][1]}` : '(এক জন আত্মীয়)';
    out.push(`${nm[s]}-এর ${phBn(hops.slice(0, i))} = ${who}`);
  }
  return out;
}

// ---------- coded relations ----------
const SYM2 = ['+', '−', '×', '÷'], SYM3 = ['@', '#', '$', '%', '&', '★'];
function codeMap(words, n, syms) {
  const ws = shuffle([...new Set([...words, ...shuffle(WORDS)])].slice(0, Math.max(n, new Set(words).size)));
  const ss = sample(syms, ws.length);
  return Object.fromEntries(ws.map((w, i) => [w, ss[i]]));
}
const codeDefEn = (cm, a = 'P', b = 'Q') => Object.entries(cm).map(([w, s]) => `'${a} ${s} ${b}' means '${a} is the ${W[w][0]} of ${b}'`).join('; ');
const codeDefBn = (cm, a = 'P', b = 'Q') => Object.entries(cm).map(([w, s]) => `'${a} ${s} ${b}' মানে '${a}, ${b}-এর ${W[w][1]}'`).join('; ');
const exprOf = (P, nm, path, cm) => path.map((x, i) => (i ? `${cm[basic(P, path[i - 1], x)]} ${nm[x]}` : nm[x])).join(' ');
function allPaths(P, len, okWord) {
  const out = [];
  const rec = (path) => {
    if (path.length === len + 1) { out.push([...path]); return; }
    const last = path[path.length - 1];
    for (const y of nb(P, last)) if (!path.includes(y) && okWord(basic(P, last, y))) { path.push(y); rec(path); path.pop(); }
  };
  P.forEach((p) => rec([p.id]));
  return out;
}

// ---------- family-tree figure ----------
function famFig(P, nm, aria, o = {}) {
  const root = P.find((p) => p.gen === 1 && p.g === 'M' && p.f == null && kids(P, p.id).length);
  const wid = (id) => Math.max(P[id].sp != null ? 2 : 1, kids(P, id).reduce((s, k) => s + wid(k), 0));
  const pos = {};
  const place = (id, x0) => {
    const w = wid(id), c = x0 + w / 2;
    if (P[id].sp != null) { pos[id] = c - 0.5; pos[P[id].sp] = c + 0.5; } else pos[id] = c;
    let x = x0;
    for (const k of kids(P, id)) { place(k, x); x += wid(k); }
  };
  place(root.id, 0);
  const tw = wid(root.id), sw = Math.min(62, 372 / tw), left = (400 - tw * sw) / 2;
  const maxG = Math.max(...P.filter((p) => p.id in pos).map((p) => p.gen));
  const Y = (g) => 30 + (g - 1) * 72, X = (s) => left + s * sw, r = Math.min(14, sw * 0.32);
  const H = Y(maxG) + 50;
  let body = '';
  const done = new Set();
  for (const p of P) {
    if (!(p.id in pos)) continue;
    const y = Y(p.gen);
    if (p.sp != null && !done.has(p.id)) {
      done.add(p.id); done.add(p.sp);
      const [a, b] = [X(pos[p.id]), X(pos[p.sp])].sort((u, v) => u - v);
      body += seg([a + r, y - 3], [b - r, y - 3], { w: 2 }) + seg([a + r, y + 3], [b - r, y + 3], { w: 2 });
      const ks = kids(P, p.id);
      if (ks.length) {
        const mx = (a + b) / 2, bar = y + 36, xs = ks.map((k) => X(pos[k]));
        body += seg([mx, y + 3], [mx, bar], { w: 2 }) + seg([Math.min(mx, ...xs), bar], [Math.max(mx, ...xs), bar], { w: 2 });
        for (const x of xs) body += seg([x, bar], [x, Y(p.gen + 1) - r], { w: 2 });
      }
    }
  }
  for (const p of P) {
    if (!(p.id in pos)) continue;
    const x = X(pos[p.id]), y = Y(p.gen), hl = (o.hl || []).includes(p.id);
    body += shape(p.g === 'M' ? 'square' : 'circle', x, y, { r, w: 2.5, accent: hl, fill: hl ? 'light' : false });
    body += label(x, y + 1, nm[p.id], { size: Math.round(r * 1.15), accent: hl });
  }
  body += label(200, H - 12, '□ পুরুষ   ○ মহিলা   = দম্পতি   │ সন্তান', { size: 12, bold: false });
  return svgWrap(body, aria, 400, Math.round(H));
}

// a fixed teaching family: A=B; children C (M), D (F); C=E; D=F; C-E: G (M), H (F); D-F: J (M)
const FX = (() => {
  const P = [];
  const add = (g, gen, f = null, m = null) => { P.push({ id: P.length, g, gen, f, m, sp: null }); return P.length - 1; };
  const marry = (a, b) => { P[a].sp = b; P[b].sp = a; };
  const A = add('M', 1), B = add('F', 1); marry(A, B);
  const C = add('M', 2, A, B), D = add('F', 2, A, B), E = add('F', 2), F = add('M', 2); marry(C, E); marry(D, F);
  add('M', 3, C, E); add('F', 3, C, E); add('M', 3, F, D);
  return P;
})();
const FXN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'];
const FIG_FX = famFig(FX, FXN, 'উদাহরণ পরিবার: A ও B দম্পতি; তাদের ছেলে C ও মেয়ে D; C-এর স্ত্রী E, D-এর স্বামী F; C-E-র সন্তান G ও H; D-F-এর ছেলে J');
// small coded-relation illustration: P + Q − R
const FIG_CODE = svgWrap(
  shape('square', 80, 40, { r: 14, w: 2.5 }) + label(80, 41, 'P', { size: 15 }) + seg([80, 54], [80, 96], { w: 2 }) +
  shape('circle', 80, 110, { r: 14, w: 2.5 }) + label(80, 111, 'Q', { size: 15 }) + seg([94, 107], [146, 107], { w: 2 }) + seg([94, 113], [146, 113], { w: 2 }) +
  shape('square', 160, 110, { r: 14, w: 2.5, accent: true, fill: 'light' }) + label(160, 111, 'R', { size: 15, accent: true }) +
  label(290, 40, "'P + Q' = P, Q-এর বাবা", { size: 13, bold: false }) + label(290, 70, "'Q − R' = Q, R-এর স্ত্রী", { size: 13, bold: false }) +
  label(290, 110, '→ P, R-এর শ্বশুর (Father-in-law)', { size: 13, accent: true }) + label(290, 140, 'R-এর লিঙ্গ জানা যায় স্ত্রী থেকে (পুরুষ)', { size: 12, bold: false }),
  'কোডেড সম্পর্কের ছবি: P বাবা, Q মেয়ে, R তার স্বামী; P হলো R-এর শ্বশুর', 400, 160,
);

// ---------- statements for a whole family (puzzle) ----------
function familyStatements(P, nm) {
  const n = P.length, inT = new Set([ri(0, n - 1)]), edges = [];
  while (inT.size < n) {
    const cand = [];
    for (const a of inT) for (const b of nb(P, a)) if (!inT.has(b)) cand.push([a, b]);
    const [a, b] = pick(cand); edges.push([a, b]); inT.add(b);
  }
  const subj = new Set(), st = [];
  for (const [a, b] of shuffle(edges)) {
    let x = a, y = b;
    if ((subj.has(a) && !subj.has(b)) || (!subj.has(a) && !subj.has(b) && Math.random() < 0.5)) { x = b; y = a; }
    subj.add(x); st.push({ x, y, w: basic(P, x, y) });
  }
  const known = new Set(subj);
  for (const s of st) if (s.w === 'husband' || s.w === 'wife') known.add(s.y);
  const out = st.map((s) => ({ en: stEn(nm[s.x], s.w, nm[s.y]), bn: stBn(nm[s.x], s.w, nm[s.y]), s }));
  for (const p of P) if (!known.has(p.id)) out.push({ en: `${nm[p.id]} is a ${p.g === 'M' ? 'male' : 'female'} member.`, bn: `${nm[p.id]} একজন ${p.g === 'M' ? 'পুরুষ' : 'মহিলা'}।` });
  return shuffle(out);
}
const treeLine = (P, nm) => 'Tree সাজাও: ' + P.filter((p) => p.sp != null && p.g === 'M').map((p) => {
  const ks = kids(P, p.id);
  return `${nm[p.id]}=${nm[p.sp]}${ks.length ? ` → সন্তান ${ks.map((k) => nm[k] + (P[k].g === 'M' ? '♂' : '♀')).join(', ')}` : ''}`;
}).join('; ');
const isAdj = (P, a, b) => nb(P, a).includes(b);
function puzzleIntro(P) {
  const gens = new Set(P.map((p) => p.gen)).size, cp = P.filter((p) => p.sp != null).length / 2;
  return {
    en: `In a family of ${P.length} members spanning ${gens} generations there are ${cp} married couple${cp > 1 ? 's' : ''}.`,
    bn: `${P.length} জনের একটি পরিবারে ${gens}টি প্রজন্ম ও ${cp}টি বিবাহিত দম্পতি আছে।`,
  };
}

// ---------- types ----------
const types = [
  {
    id: 'basic', lvl: 1, bn: 'সম্পর্কের নাম: "মায়ের ভাই" = ?',
    gen() {
      const P = fam(), nm = names(P), q = phraseQ(P, 2, 2), k = rel(P, q.T, q.s), S = nm[q.s];
      return mkS({
        en: `How is ${S}'s ${phEn(q.hops)} related to ${S}?`,
        bn: `${S}-এর ${phBn(q.hops)} ${S}-এর কে হন?`,
        ans: lab(k), wrong: wrongRel(k),
        steps: [...phraseSteps(P, nm, q.s, q.list, q.hops), `প্রজন্ম: ${S}-এর থেকে ${genTxt(P[q.s].gen - P[q.T].gen)}, ${LB[k][3] === 'M' ? 'পুরুষ' : 'মহিলা'}`, `কেন কাজ করে: প্রতিটি "-এর" এক ধাপ সরায়; শেষ ধাপের লিঙ্গ + মোট প্রজন্ম = সম্পর্কের নাম`, `উত্তর: ${lab(k)} — ${LB[k][2]}`],
        trick: 'বাঁ দিক থেকে এক এক ধাপ ভাঙো: প্রথমে "মা", তারপর "মায়ের ভাই" — প্রতিবার সরল নামে বদলাও।',
      });
    },
  },
  {
    id: 'direct', lvl: 1, bn: 'দুই বাক্যের সরল সম্পর্ক (A is the brother of B …)',
    gen() {
      const P = fam(), nm = letters(P), p = randPath(P, 2), [a, b, c] = p, k = rel(P, a, c);
      const w1 = basic(P, a, b), w2 = basic(P, b, c);
      return mkS({
        en: `${stEn(nm[a], w1, nm[b])} ${stEn(nm[b], w2, nm[c])} ${ASKen(nm[a], nm[c])}`,
        bn: `${stBn(nm[a], w1, nm[b])} ${stBn(nm[b], w2, nm[c])} ${ASKbn(nm[a], nm[c])}`,
        ans: lab(k), wrong: wrongRel(k),
        steps: [`যার সাপেক্ষে প্রশ্ন, সেই ${nm[c]} থেকে শুরু করো`, ...chainSteps(P, nm, p), genLine(P, nm, a, c, k), ansLine(nm, a, c, k)],
        trick: `"${nm[a]} = ${nm[c]}-এর ${W[w2][2]} ${W[w1][1]}" — দুটি সম্পর্ক জুড়ে একটি নাম বানাও।`,
      });
    },
  },
  {
    id: 'treefig', lvl: 1, bn: 'ফ্যামিলি ট্রি (ছবি) দেখে সম্পর্ক',
    gen() {
      const P = fam({ noOut: true, max: 12 }), nm = letters(P);
      let a, b, k;
      for (let t = 0; t < 200; t++) { a = ri(0, P.length - 1); b = ri(0, P.length - 1); k = rel(P, a, b); if (k && !isAdj(P, a, b)) break; }
      if (!k) { const p = randPath(P, 2); [a, b] = [p[0], p[2]]; k = rel(P, a, b); }
      const p = spath(P, a, b);
      return mkS({
        en: `Study the family tree (square = male, circle = female, double line = married couple, line down = children). ${ASKen(nm[a], nm[b])}`,
        bn: `ফ্যামিলি ট্রি দেখো (বর্গ = পুরুষ, বৃত্ত = মহিলা, জোড়া দাগ = দম্পতি, নিচের দাগ = সন্তান)। ${ASKbn(nm[a], nm[b])}`,
        fig: famFig(P, nm, `ফ্যামিলি ট্রি; প্রশ্ন: ${nm[a]}, ${nm[b]}-এর কে`, { hl: [a, b] }),
        ans: lab(k), wrong: wrongRel(k),
        steps: [`ছবিতে ${nm[b]} থেকে ${nm[a]} পর্যন্ত দাগ ধরে চলো`, ...chainSteps(P, nm, p).slice(-4), genLine(P, nm, a, b, k), ansLine(nm, a, b, k)],
        trick: 'একই সারি = একই প্রজন্ম; এক সারি ওপরে = +1। আকার (□/○) থেকে লিঙ্গ, সারি থেকে প্রজন্ম — দুটো মিলিয়ে নাম।',
      });
    },
  },
  {
    id: 'pointing', lvl: 2, bn: 'ছবির দিকে ইঙ্গিত / পরিচয় করানো',
    gen() {
      const P = fam(), nm = names(P), q = phraseQ(P, 2, 4), S = nm[q.s], T = q.T, k1 = rel(P, T, q.s), k2 = rel(P, q.s, T);
      const he = P[T].g === 'M', obj = he ? pick(['man', 'gentleman']) : pick(['woman', 'lady']);
      const objBn = he ? 'একজন পুরুষ' : 'একজন মহিলা';
      const frame = pick([
        [`Pointing to a photograph of a ${obj}, ${S} said, "${he ? 'He' : 'She'} is my ${phEn(q.hops)}."`, `${objBn}র ছবির দিকে দেখিয়ে ${S} বলল, "ইনি আমার ${phBn(q.hops)}।"`],
        [`Introducing a ${obj}, ${S} said, "${he ? 'He' : 'She'} is my ${phEn(q.hops)}."`, `${objBn}কে পরিচয় করাতে গিয়ে ${S} বলল, "ইনি আমার ${phBn(q.hops)}।"`],
        [`Pointing to a ${obj} in the park, ${S} said, "${he ? 'He' : 'She'} is my ${phEn(q.hops)}."`, `পার্কে ${objBn}কে দেখিয়ে ${S} বলল, "ইনি আমার ${phBn(q.hops)}।"`],
      ]);
      const rev = Math.random() < 0.35 && k2, k = rev ? k2 : k1;
      return mkS({
        en: `${frame[0]} ${rev ? `How is ${S} related to the ${obj}?` : `How is the ${obj} related to ${S}?`}`,
        bn: `${frame[1]} ${rev ? `${S}, ওই ব্যক্তির কে হন?` : `ওই ব্যক্তি ${S}-এর কে হন?`}`,
        ans: lab(k), wrong: wrongRel(k),
        steps: ['"my" = বক্তা নিজে; "my"-র দিক থেকে এক এক ধাপ ভাঙো', ...phraseSteps(P, nm, q.s, q.list, q.hops), rev ? `উল্টো প্রশ্ন: ওই ব্যক্তি ${S}-এর ${LB[k1][1]} → ${S} তাঁর ${LB[k][1]} (${S}-এর লিঙ্গ নাম থেকে)` : `প্রজন্ম: ${genTxt(P[q.s].gen - P[T].gen)}, ${he ? 'পুরুষ' : 'মহিলা'}`, `উত্তর: ${lab(k)}`].slice(-7),
        trick: '"only son of my father" (বক্তা পুরুষ হলে) = বক্তা নিজেই — এই ফাঁদটা আগে খোঁজো।',
      });
    },
  },
  {
    id: 'statements', lvl: 2, bn: 'এলোমেলো ৩–৪টি বাক্য থেকে সম্পর্ক',
    gen() {
      const P = fam(), nm = letters(P), n = ri(3, 4), p = randPath(P, n, (pp) => !isAdj(P, pp[0], pp[pp.length - 1])) || randPath(P, n);
      const st = p.slice(0, -1).map((x, i) => { const w = basic(P, x, p[i + 1]); return [stEn(nm[x], w, nm[p[i + 1]]), stBn(nm[x], w, nm[p[i + 1]])]; });
      const sh = shuffle(st), a = p[0], b = p[n], k = rel(P, a, b);
      return mkS({
        en: `${sh.map((s) => s[0]).join(' ')} ${ASKen(nm[a], nm[b])}`,
        bn: `${sh.map((s) => s[1]).join(' ')} ${ASKbn(nm[a], nm[b])}`,
        ans: lab(k), wrong: wrongRel(k),
        steps: [`বাক্যগুলো শিকলের মতো সাজাও: ${p.map((x) => nm[x]).join(' – ')} (${nm[b]} থেকে শুরু)`, ...chainSteps(P, nm, p), genLine(P, nm, a, b, k), ansLine(nm, a, b, k)].slice(-7),
        trick: 'বাক্যের ক্রম যেমনই হোক, যে নাম দুটো বাক্যে আছে সেটাই "জোড়া" — সেটা ধরে শিকল বানাও।',
      });
    },
  },
  {
    id: 'phrase', lvl: 2, bn: 'লম্বা সম্পর্ক-শৃঙ্খল (father\'s only son\'s wife …)',
    gen() {
      const P = fam(), nm = names(P), q = phraseQ(P, 3, 4), S = nm[q.s], T = q.T, k1 = rel(P, T, q.s), k2 = rel(P, q.s, T);
      const rev = Math.random() < 0.4 && k2, k = rev ? k2 : k1, X = nm[T];
      return mkS({
        en: rev ? `${X} is ${S}'s ${phEn(q.hops)}. How is ${S} related to ${X}?` : `How is ${S}'s ${phEn(q.hops)} related to ${S}?`,
        bn: rev ? `${X}, ${S}-এর ${phBn(q.hops)}। ${S}, ${X}-এর কে হন?` : `${S}-এর ${phBn(q.hops)} ${S}-এর কে হন?`,
        ans: lab(k), wrong: wrongRel(k),
        steps: [...phraseSteps(P, nm, q.s, q.list, q.hops), rev ? `${X} = ${S}-এর ${LB[k1][1]} → উল্টো দিকে ${S} = ${X}-এর ${LB[k][1]} (${S}-এর লিঙ্গ ধরে)` : `প্রজন্ম: ${genTxt(P[q.s].gen - P[T].gen)}`, `কেন কাজ করে: প্রতি ধাপে চেনা নাম বসালে লম্বা শৃঙ্খল ছোট হয়ে যায়`, `উত্তর: ${lab(k)}`],
        trick: '"son\'s father" = নিজে বা স্বামী, "father\'s son" = নিজে বা ভাই — লিঙ্গ দেখে কাটো।',
      });
    },
  },
  {
    id: 'gender', lvl: 2, bn: 'লিঙ্গ নির্ধারণ ও "নির্ণয় করা যায় না"',
    gen() {
      const P = fam(), nm = letters(P), n = ri(2, 3);
      // the last person must stay gender-free: not a spouse in the last link, and not the "other parent" of someone already named
      const p = randPath(P, n, (pp) => {
        const w = basic(P, pp[n - 1], pp[n]);
        if (w === 'husband' || w === 'wife') return false;
        if ((w === 'son' || w === 'daughter') && pp.slice(0, n - 1).some((z) => par(P, pp[n - 1]).includes(z))) return false;
        return rel(P, pp[n], pp[0], 'M') && rel(P, pp[n], pp[0], 'F');
      });
      const a = p[0], b = p[n];
      const st = p.slice(0, -1).map((x, i) => { const w = basic(P, x, p[i + 1]); return [stEn(nm[x], w, nm[p[i + 1]]), stBn(nm[x], w, nm[p[i + 1]])]; });
      const hintTo = nb(P, b).find((z) => !p.includes(z));
      const hint = Math.random() < 0.5 && hintTo != null;
      if (hint) { const w = basic(P, b, hintTo); st.push([stEn(nm[b], w, nm[hintTo]), stBn(nm[b], w, nm[hintTo])]); }
      const kM = rel(P, b, a, 'M'), kF = rel(P, b, a, 'F'), k = rel(P, b, a), sh = shuffle(st);
      const ans = hint ? lab(k) : CBD;
      const why = hint ? `শেষ বাক্যে ${nm[b]}, ${nm[hintTo]}-এর ${W[basic(P, b, hintTo)][1]} → ${nm[b]} ${P[b].g === 'M' ? 'পুরুষ' : 'মহিলা'}` : `${nm[b]}-কে কোনো বাক্যে লিঙ্গবাচক শব্দে বলা হয়নি (সে কেবল বাক্যের শেষে বসেছে)`;
      return mkS({
        en: `${sh.map((s) => s[0]).join(' ')} How is ${nm[b]} related to ${nm[a]}?`,
        bn: `${sh.map((s) => s[1]).join(' ')} ${nm[b]}, ${nm[a]}-এর কে হন?`,
        ans, wrong: shuffle([lab(kM), lab(kF), CBD, ...wrongRel(k)]).filter((x) => x !== ans),
        steps: [`শিকল: ${p.map((x) => nm[x]).join(' – ')}; ${nm[a]} থেকে ${nm[b]} পর্যন্ত গঠন: ${nm[b]} = ${nm[a]}-এর ${LB[kM][4] === 0 ? 'একই প্রজন্মের' : genTxt(P[a].gen - P[b].gen)} আত্মীয়`, `${nm[b]}-এর লিঙ্গ: ${why}`, `পুরুষ হলে ${lab(kM)}, মহিলা হলে ${lab(kF)}`, hint ? `লিঙ্গ জানা, তাই উত্তর ${lab(k)}` : 'কেন কাজ করে: "A is the brother of B" কেবল A-র লিঙ্গ বলে, B-র নয় — তাই উত্তর একটাতে নামানো যায় না', `উত্তর: ${ans}`],
        trick: 'প্রতিটি ব্যক্তির লিঙ্গ কোথা থেকে জানলে তা চিহ্নিত করো; "of B" অংশের B-র লিঙ্গ কখনো জানা যায় না।',
      });
    },
  },
  {
    id: 'coded', lvl: 2, bn: 'কোডেড সম্পর্ক (P + Q মানে …)',
    gen() {
      const P = fam(), nm = letters(P), n = ri(2, 3), p = randPath(P, n);
      const cm = codeMap(p.slice(0, -1).map((x, i) => basic(P, x, p[i + 1])), 4, Math.random() < 0.5 ? SYM2 : SYM3);
      const a = p[0], b = p[n], k = rel(P, a, b), ex = exprOf(P, nm, p, cm);
      return mkS({
        en: `${codeDefEn(cm)}. If ${ex}, how is ${nm[a]} related to ${nm[b]}?`,
        bn: `${codeDefBn(cm)}। যদি ${ex} হয়, তবে ${nm[a]}, ${nm[b]}-এর কে হন?`,
        ans: lab(k), wrong: wrongRel(k),
        steps: [`ভাঙো: ${p.slice(0, -1).map((x, i) => `${nm[x]} ${cm[basic(P, x, p[i + 1])]} ${nm[p[i + 1]]} = ${nm[x]}, ${nm[p[i + 1]]}-এর ${W[basic(P, x, p[i + 1])][1]}`).join('; ')}`, ...chainSteps(P, nm, p), genLine(P, nm, a, b, k), ansLine(nm, a, b, k)].slice(0, 7),
        trick: 'প্রতিটি চিহ্নকে আগে বাক্যে বদলাও, তারপর সাধারণ শিকলের মতো ডান দিক (শেষ নাম) থেকে পড়ো।',
      });
    },
  },
  {
    id: 'conversation', lvl: 2, bn: 'কথোপকথন: "তোমার মা আমার মায়ের একমাত্র মেয়ে"',
    gen() {
      for (;;) {
        const P = fam(), nm = names(P), M = ri(0, P.length - 1);
        const ly = walk(P, M, ri(1, 2)).reverse(), lx = walk(P, M, ri(1, 2)).reverse();
        const Y = ly[0], X = lx[0];
        if (X === Y || X === M || Y === M || ly.slice(1, -1).includes(M) || lx.slice(1, -1).includes(M)) continue;
        const hy = hopsOf(P, ly), hx = hopsOf(P, lx);
        const sy = evalHops(P, Y, hy), sx = evalHops(P, X, hx);
        if (sy.length !== 1 || sx.length !== 1 || sy[0] !== M || sx[0] !== M) continue;
        const k = rel(P, X, Y), rmY = rel(P, M, Y), rmX = rel(P, M, X);
        if (!k || !rmY || !rmX) continue;
        return mkS({
          en: `${nm[X]} said to ${nm[Y]}, "Your ${phEn(hy)} is my ${phEn(hx)}." How is ${nm[X]} related to ${nm[Y]}?`,
          bn: `${nm[X]}, ${nm[Y]}-কে বলল, "তোমার ${phBn(hy)} আমার ${phBn(hx)}।" ${nm[X]}, ${nm[Y]}-এর কে হন?`,
          ans: lab(k), wrong: wrongRel(k),
          steps: [`"তোমার" = ${nm[Y]}: ${nm[Y]}-এর ${phBn(hy)} = ${nm[Y]}-এর ${LB[rmY][1]} (ধরি M)`, `"আমার" = ${nm[X]}: ${nm[X]}-এর ${phBn(hx)} = ${nm[X]}-এর ${LB[rmX][1]} = সেই একই M`, `M-কে মাঝে রেখে জোড়ো: ${nm[X]} → M (${nm[X]}-এর ${LB[rmX][1]}) → ${nm[Y]} (M যার ${LB[rmY][1]})`, genLine(P, nm, X, Y, k), ansLine(nm, X, Y, k)],
          trick: 'দুই দিকের বর্ণনা একই মানুষ (M) — M-কে দুজনের সাথে আলাদা করে বসিয়ে তারপর জোড়ো।',
        });
      }
    },
  },
  {
    id: 'codedwhich', lvl: 3, bn: 'কোন এক্সপ্রেশন মানে "P is the niece of S"?',
    gen() {
      for (;;) {
        const P = fam(), cm = codeMap(sample(WORDS, 5), 5, pick([SYM2.concat(['%', '$']), SYM3]));
        const paths = allPaths(P, 3, (w) => w in cm).filter((pp) => rel(P, pp[0], pp[3]));
        const groups = {};
        for (const pp of paths) (groups[rel(P, pp[0], pp[3])] ||= []).push(pp);
        const keys = Object.keys(groups);
        const tgt = pick(keys);
        const others = shuffle(keys.filter((x) => LB[x][0] !== LB[tgt][0]));
        if (others.length < 3) continue;
        const L4 = sample(LET, 4), nmOf = (pp) => Object.fromEntries(pp.map((x, i) => [x, L4[i]]));
        const right = pick(groups[tgt]), wr = others.slice(0, 3).map((x) => pick(groups[x]));
        const ex = (pp) => exprOf(P, nmOf(pp), pp, cm);
        const opts = [ex(right), ...wr.map(ex)];
        if (new Set(opts).size < 4) continue;
        const nmR = nmOf(right), [a, , , d] = right;
        return mkS({
          en: `${codeDefEn(cm)}. Which of the following means '${L4[0]} is the ${LB[tgt][0].toLowerCase()} (${LB[tgt][1]}) of ${L4[3]}'?`,
          bn: `${codeDefBn(cm)}। নিচের কোনটির অর্থ '${L4[0]}, ${L4[3]}-এর ${LB[tgt][1]}'?`,
          ans: opts[0], wrong: opts.slice(1),
          steps: [`সঠিক option ভাঙো: ${opts[0]}`, ...chainSteps(P, nmR, right), `${L4[0]} = ${L4[3]}-এর ${LB[tgt][2]} ✓`, `বাকিগুলো: ${wr.map((pp, i) => `${opts[i + 1]} → ${LB[rel(P, pp[0], pp[3])][1]}`).join('; ')} ✗`, `উত্তর: ${opts[0]}`].slice(-7),
          trick: 'আগে লক্ষ্যের লিঙ্গ মেলাও: প্রথম চিহ্নটি (প্রথম ব্যক্তির সম্পর্ক) ভুল লিঙ্গের হলে option সাথে সাথে বাদ।',
        });
      }
    },
  },
  {
    id: 'codedtrue', lvl: 3, bn: 'কোডেড এক্সপ্রেশন থেকে কোন বিবৃতি সত্য',
    gen() {
      for (;;) {
        const P = fam(), nm = letters(P), n = ri(3, 4), p = randPath(P, n);
        const cm = codeMap(p.slice(0, -1).map((x, i) => basic(P, x, p[i + 1])), 5, SYM3);
        const pairs = [];
        for (let i = 0; i < n; i++) for (let j = i + 1; j <= n; j++) { const r = rel(P, p[i], p[j]); if (r) pairs.push([p[i], p[j], r]); }
        const far = pairs.filter(([x, y]) => !isAdj(P, x, y));
        if (!far.length || pairs.length < 3) continue;
        const [tx, ty, tk] = pick(far);
        const st = (x, y, key) => `${nm[x]} is the ${LB[key][0].toLowerCase()} (${LB[key][1]}) of ${nm[y]}`;
        const wrongs = [];
        for (const [x, y, r] of shuffle(pairs)) {
          const alt = shuffle(POOL.filter((z) => LB[z][3] === P[x].g && LB[z][0] !== LB[r][0] && Math.abs(LB[z][4] - LB[r][4]) <= 1));
          if (alt.length) wrongs.push(st(x, y, alt[0]));
        }
        const ans = st(tx, ty, tk), ex = exprOf(P, nm, p, cm);
        if (new Set([ans, ...wrongs]).size < 4) continue;
        return mkS({
          en: `${codeDefEn(cm)}. If ${ex}, which of the following is true?`,
          bn: `${codeDefBn(cm)}। যদি ${ex} হয়, তবে নিচের কোনটি সত্য?`,
          ans, wrong: wrongs,
          steps: [`এক্সপ্রেশন ভাঙো: ${p.slice(0, -1).map((x, i) => `${nm[x]}, ${nm[p[i + 1]]}-এর ${W[basic(P, x, p[i + 1])][1]}`).join('; ')}`, `লিঙ্গ: ${p.slice(0, -1).map((x) => `${nm[x]}${P[x].g === 'M' ? '♂' : '♀'}`).join(', ')}; ${nm[p[n]]}-এর লিঙ্গ অজানা`, ...chainSteps(P, nm, spath(P, tx, ty)).slice(-3), `${nm[tx]} = ${nm[ty]}-এর ${LB[tk][2]} → বিবৃতিটি সত্য; বাকিগুলোর সম্পর্কের নাম/প্রজন্ম মেলে না`, `উত্তর: ${ans}`].filter(Boolean).slice(0, 7),
          trick: 'প্রতিটি option-এ শুধু দুটো নাম দেখো, শিকলে তাদের মাঝের অংশ জুড়ে প্রজন্ম ও লিঙ্গ মিলাও — একটাও না মিললে বাদ।',
        });
      }
    },
  },
  {
    id: 'puzzle', lvl: 3, bn: 'পরিবার পাজল (৬–৮ জন, ৩ প্রজন্ম): সম্পর্ক',
    gen() {
      const P = fam({ small: true }), nm = letters(P), st = familyStatements(P, nm), I = puzzleIntro(P);
      let a, b, k;
      for (let t = 0; t < 300; t++) { a = ri(0, P.length - 1); b = ri(0, P.length - 1); k = rel(P, a, b); if (k && !isAdj(P, a, b)) break; }
      if (!k || isAdj(P, a, b)) { const p = randPath(P, 2); a = p[0]; b = p[2]; k = rel(P, a, b); }
      return mkS({
        en: `${I.en} ${st.map((s) => s.en).join(' ')} ${ASKen(nm[a], nm[b])}`,
        bn: `${I.bn} ${st.map((s) => s.bn).join(' ')} ${ASKbn(nm[a], nm[b])}`,
        ans: lab(k), wrong: wrongRel(k),
        steps: ['দম্পতি (=) ও বাবা-মা-সন্তান বাক্যগুলো আগে বসাও, তারপর ভাই-বোন; লিঙ্গ □/○ দিয়ে চিহ্নিত করো', treeLine(P, nm), ...chainSteps(P, nm, spath(P, a, b)).slice(-3), genLine(P, nm, a, b, k), ansLine(nm, a, b, k)],
        trick: 'স্বামী-স্ত্রীর একজনের সন্তান মানেই দুজনের সন্তান (exam convention) — এটা ধরে tree সম্পূর্ণ করো।',
      });
    },
  },
  {
    id: 'puzzleq', lvl: 3, bn: 'পরিবার পাজল: কে / কতজন পুরুষ / কতজন নাতি-নাতনি',
    gen() {
      const P = fam({ small: true }), nm = letters(P), st = familyStatements(P, nm), I = puzzleIntro(P), head = st.map((s) => s.en).join(' '), headB = st.map((s) => s.bn).join(' ');
      const v = ri(0, 3);
      if (v === 0) {
        // who is the <rel> of Y? (unique)
        const c = [];
        for (const y of P) for (const z of P) { const r = rel(P, z.id, y.id); if (r && !isAdj(P, z.id, y.id) && P.filter((u) => rel(P, u.id, y.id) === r).length === 1) c.push([z.id, y.id, r]); }
        if (c.length) {
          const [z, y, r] = pick(c);
          const p = spath(P, z, y);
          return mkS({
            en: `${I.en} ${head} Who is the ${LB[r][0].toLowerCase()} (${LB[r][1]}) of ${nm[y]}?`,
            bn: `${I.bn} ${headB} ${nm[y]}-এর ${LB[r][1]} কে?`,
            ans: nm[z], wrong: shuffle(P.filter((u) => u.id !== z && u.id !== y).map((u) => nm[u.id])),
            steps: [treeLine(P, nm), `${nm[y]}-এর ${LB[r][2]} খোঁজো`, ...chainSteps(P, nm, p).slice(-3), `এমন একজনই আছে → ${nm[z]}`],
            trick: 'সম্পর্কের সংজ্ঞা থেকে খোঁজার পথ বানাও (যেমন শাশুড়ি = স্বামী/স্ত্রীর মা) — তারপর tree-তে সেই পথে চলো।',
          });
        }
      }
      if (v <= 1) {
        const male = Math.random() < 0.5, cnt = P.filter((p) => (p.g === 'M') === male).length;
        return mkS({
          en: `${I.en} ${head} How many ${male ? 'male' : 'female'} members are there in the family?`,
          bn: `${I.bn} ${headB} পরিবারে ${male ? 'পুরুষ' : 'মহিলা'} সদস্য কতজন?`,
          ans: String(cnt), wrong: [cnt + 1, cnt - 1, cnt + 2, cnt - 2, P.length - cnt].filter((x) => x > 0 && x !== cnt).map(String),
          steps: ['প্রতিটি বাক্যে প্রথম নামের লিঙ্গ শব্দ থেকে জানা যায় (brother/son/father … = পুরুষ)', 'husband/wife বাক্য থেকে অন্যজনের লিঙ্গও বের হয় (উল্টো লিঙ্গ)', `পুরুষ: ${P.filter((p) => p.g === 'M').map((p) => nm[p.id]).join(', ')}; মহিলা: ${P.filter((p) => p.g === 'F').map((p) => nm[p.id]).join(', ')}`, `উত্তর: ${cnt}`],
          trick: 'সবার পাশে ♂/♀ লিখে ফেলো — গোনা তখন ২ সেকেন্ডের কাজ।',
        });
      }
      if (v === 2) {
        const r0 = P[0], gc = P.filter((p) => p.gen === 3 && (rel(P, p.id, 0) === 'grandson' || rel(P, p.id, 0) === 'granddaughter')).length;
        const ch = kids(P, 0).length;
        const askKids = Math.random() < 0.4;
        const ans = askKids ? ch : gc;
        return mkS({
          en: `${I.en} ${head} How many ${askKids ? 'children' : 'grandchildren'} does ${nm[r0.id]} have?`,
          bn: `${I.bn} ${headB} ${nm[r0.id]}-এর ${askKids ? 'সন্তান' : 'নাতি-নাতনি'} কতজন?`,
          ans: String(ans), wrong: [ans + 1, ans - 1, ans + 2, ans + 3, P.length - ans - 2].filter((x) => x > 0 && x !== ans).map(String),
          steps: [treeLine(P, nm), `${nm[r0.id]} সবার ওপরের প্রজন্মে (দম্পতির কারো বাবা-মা দেওয়া নেই)`, askKids ? `${nm[r0.id]}-এর ঠিক নিচের সারির রক্তের সন্তান: ${kids(P, 0).map((k) => nm[k]).join(', ')}` : `দুই সারি নিচের সবাই: ${P.filter((p) => p.gen === 3).map((p) => nm[p.id]).join(', ')}`, 'জামাই/পুত্রবধূ সন্তান হিসেবে গোনা হয় না', `উত্তর: ${ans}`],
          trick: 'জামাই/বউমা একই সারিতে থাকলেও "সন্তান" নয় — গোনার সময় শুধু রক্তের দাগ (│) ধরো।',
        });
      }
      const gens = [1, 2, 3].map((g) => P.filter((p) => p.gen === g).map((p) => p.id));
      const g = pick(gens.filter((x) => x.length >= 2)), [a, b] = sample(g, 2), right = `${nm[a]} and ${nm[b]}`;
      const wr = [];
      for (let t = 0; t < 100 && wr.length < 6; t++) { const [x, y] = sample(P, 2); if (x.gen !== y.gen) wr.push(`${nm[x.id]} and ${nm[y.id]}`); }
      return mkS({
        en: `${I.en} ${head} Which of the following pairs belongs to the same generation?`,
        bn: `${I.bn} ${headB} নিচের কোন জুটি একই প্রজন্মের?`,
        ans: right, wrong: wr,
        steps: [treeLine(P, nm), `প্রজন্ম ১: ${gens[0].map((x) => nm[x]).join(', ')}; ২: ${gens[1].map((x) => nm[x]).join(', ')}; ৩: ${gens[2].map((x) => nm[x]).join(', ')}`, 'কেন কাজ করে: দম্পতি ও ভাই-বোন একই সারিতে, সন্তান এক সারি নিচে', `উত্তর: ${right}`],
        trick: 'স্বামী-স্ত্রী, ভাই-বোন, তুতো ভাই-বোন, শ্যালক/বৌদি — সবাই একই প্রজন্ম (0)।',
      });
    },
  },
  {
    id: 'samegen', lvl: 3, bn: 'প্রজন্ম পদ্ধতি: কে কোন প্রজন্মে / প্রজন্ম ব্যবধান',
    gen() {
      const P = fam(), nm = letters(P), n = ri(3, 4), p = randPath(P, n);
      const st = p.slice(0, -1).map((x, i) => { const w = basic(P, x, p[i + 1]); return [stEn(nm[x], w, nm[p[i + 1]]), stBn(nm[x], w, nm[p[i + 1]])]; });
      const a = p[0], b = p[n], d = P[b].gen - P[a].gen, sh = shuffle(st);
      const show = (x) => (x > 0 ? `${nm[a]} is ${x} generation${x > 1 ? 's' : ''} above ${nm[b]}` : x < 0 ? `${nm[a]} is ${-x} generation${x < -1 ? 's' : ''} below ${nm[b]}` : `${nm[a]} and ${nm[b]} are of the same generation`);
      const ans = show(d);
      const lines = p.slice(0, -1).map((x, i) => { const dd = P[p[i + 1]].gen - P[x].gen; return `${nm[x]} → ${nm[p[i + 1]]}: ${W[basic(P, x, p[i + 1])][1]} (${dd > 0 ? '+' + dd : dd})`; });
      return mkS({
        en: `${sh.map((s) => s[0]).join(' ')} Which of the following is correct?`,
        bn: `${sh.map((s) => s[1]).join(' ')} নিচের কোনটি ঠিক?`,
        ans, wrong: [show(d + 1), show(d - 1), show(-d), show(d + 2), show(d - 2)],
        steps: ['প্রজন্ম পদ্ধতি: বাবা/মা = +1, ছেলে/মেয়ে = −1, ভাই/বোন/স্বামী/স্ত্রী = 0', lines.join('; '), `যোগফল = ${d > 0 ? '+' + d : d} → ${nm[a]}, ${nm[b]}-এর থেকে ${genTxt(d)}`, 'কেন কাজ করে: প্রতিটি ধাপ প্রজন্মের সিঁড়িতে এক ধাপ ওঠা/নামা, তাই যোগ করলেই মোট ব্যবধান', `উত্তর: ${ans}`],
        trick: 'নাম বা লিঙ্গ লাগবে না — শুধু +1/−1/0 যোগ করো।',
      });
    },
  },
];

// ---------- lessons ----------
const lessons = [
  {
    t: 'শূন্য থেকে শুরু: সম্পর্কের নাম = লিঙ্গ + প্রজন্ম + দিক', lvl: 1, drill: ['basic', 'samegen'],
    points: [
      'প্রশ্নটা দেখতে এমন: "A, B-এর ভাই; B, C-এর বাবা — A, C-এর কে?" — কয়েকটা ছোট সম্পর্ক জুড়ে একটা বড় সম্পর্কের নাম বের করতে হয়।',
      'যে কোনো সম্পর্কের নাম ঠিক হয় তিনটে জিনিসে: (1) লিঙ্গ — পুরুষ না মহিলা, (2) প্রজন্ম — ওপরে/নিচে/একই সারি, (3) দিক — বাবার দিক না মায়ের দিক।',
      'উদাহরণ: বাবার ভাই = পুরুষ, +1 প্রজন্ম, বাবার দিক → কাকা/জ্যাঠা (Uncle)। মায়ের ভাই = পুরুষ, +1, মায়ের দিক → মামা (Uncle)।',
      'কেন কাজ করে: ইংরেজিতে Uncle একটাই শব্দ, কিন্তু বাংলায় দিক অনুযায়ী আলাদা — তাই উত্তরে দিকও দেখো।',
      '"X, Y-এর কে?" মানে Y-কে কেন্দ্রে রেখে X-এর নাম — উল্টো প্রশ্ন (Y, X-এর কে?) হলে উত্তর বদলে যায়।',
      'শ্বশুরবাড়ির সম্পর্ক (in-law) বিয়ের মাধ্যমে আসে: স্ত্রীর ভাই = শ্যালক, বোনের স্বামী = ভগ্নীপতি — দুটোই Brother-in-law।',
    ],
    table: [['বাবার বাবা / মা', 'ঠাকুরদা / ঠাকুমা (+2)'], ['মায়ের বাবা / মা', 'দাদামশাই / দিদিমা (+2)'], ['বাবার ভাই / বোন', 'কাকা-জ্যাঠা / পিসি (+1)'], ['মায়ের ভাই / বোন', 'মামা / মাসি (+1)'], ['ভাইয়ের ছেলে / মেয়ে', 'ভাইপো / ভাইঝি (−1)'], ['বোনের ছেলে / মেয়ে', 'ভাগ্নে / ভাগ্নি (−1)'], ['স্বামী/স্ত্রীর বাবা / মা', 'শ্বশুর / শাশুড়ি (+1)'], ['মেয়ের স্বামী / ছেলের স্ত্রী', 'জামাই / পুত্রবধূ (−1)'], ['কাকা/মামা/পিসি/মাসির সন্তান', 'তুতো ভাই-বোন, Cousin (0)']],
    fig: FIG_FX,
    exs: [
      { q: 'ছবির পরিবারে G-এর কাছে D কে?', steps: ['G-এর বাবা C', 'D হলো C-এর বোন → G-এর বাবার বোন', 'মহিলা, +1, বাবার দিক → পিসি (Aunt)'], fig: FIG_FX },
      { q: 'J-এর কাছে C কে?', steps: ['J-এর মা D', 'C হলো D-এর ভাই → J-এর মায়ের ভাই', 'পুরুষ, +1, মায়ের দিক → মামা (Uncle)'] },
    ],
  },
  {
    t: 'ফ্যামিলি ট্রি আঁকার প্রতীক পদ্ধতি', lvl: 1, drill: ['direct', 'treefig'],
    points: [
      'প্রতীক: □ = পুরুষ, ○ = মহিলা, জোড়া দাগ (=) = স্বামী-স্ত্রী, খাড়া দাগ (│) = বাবা-মা থেকে সন্তান, এক সারির অনুভূমিক দাগ = ভাই-বোন।',
      'নিয়ম: একই প্রজন্মের সবাই একই সারিতে; ওপরের সারি = আগের প্রজন্ম।',
      'লিঙ্গ জানা না থাকলে নামের পাশে "?" রাখো — পরে কোনো বাক্যে জানা গেলে বসাও।',
      'কেন কাজ করে: মাথায় শিকল ধরে রাখা কঠিন, কিন্তু ছবিতে সারি গুনলে প্রজন্ম আর আকার দেখলে লিঙ্গ সাথে সাথে পাওয়া যায়।',
      'যার সাপেক্ষে প্রশ্ন (Y) — তাকে থেকে শুরু করে X পর্যন্ত দাগ ধরে চলো।',
    ],
    fig: FIG_FX,
    exs: [
      { q: 'A is the brother of B. B is the mother of C. A, C-এর কে?', steps: ['C থেকে শুরু: B = C-এর মা', 'A = B-এর ভাই → A = C-এর মায়ের ভাই', 'প্রজন্ম +1, পুরুষ, মায়ের দিক → মামা (Uncle)'] },
      { q: 'P is the wife of Q. Q is the son of R. P, R-এর কে?', steps: ['R থেকে শুরু: Q = R-এর ছেলে', 'P = Q-এর স্ত্রী → R-এর ছেলের স্ত্রী', 'প্রজন্ম −1, মহিলা → পুত্রবধূ (Daughter-in-law)'] },
    ],
  },
  {
    t: 'প্রজন্ম পদ্ধতি (+1 / −1 / 0)', lvl: 2, drill: ['samegen', 'statements', 'phrase'],
    points: [
      'প্রতিটি সম্পর্কের একটা প্রজন্ম-মান: বাবা/মা/কাকা/শ্বশুর = +1, দাদু = +2, ছেলে/মেয়ে/ভাইপো/জামাই = −1, নাতি = −2, ভাই/বোন/স্বামী/স্ত্রী/তুতো = 0।',
      'শিকলের সব ধাপের মান যোগ করলে X আর Y-এর মোট প্রজন্ম ব্যবধান পাওয়া যায়।',
      'তারপর শুধু ওই প্রজন্মের সম্পর্কের নামগুলোর মধ্যে থেকে লিঙ্গ ও দিক মিলিয়ে বেছে নাও।',
      'কেন কাজ করে: প্রজন্ম যোগ হয় (সিঁড়ি ওঠা-নামার মতো), তাই উত্তর আসার আগেই অর্ধেক option বাদ যায়।',
      'সাবধান: ব্যবধান 0 হলেও ভাই, তুতো ভাই, শ্যালক, স্বামী — অনেক কিছু হতে পারে; তখন পথ দেখে ঠিক করো।',
    ],
    formula: ['Generation gap = Σ (step values): parent +1, child −1, sibling/spouse 0'],
    exs: [
      { q: 'A is the son of B. B is the sister of C. C is the father of D. A, D-এর কে?', steps: ['D → C: C, D-এর বাবা (+1)', 'C → B: B, C-এর বোন (0) → B = D-এর পিসি', 'B → A: A, B-এর ছেলে (−1) → মোট 0', 'পিসির ছেলে, একই প্রজন্ম, পুরুষ → তুতো ভাই (Cousin)'] },
      { q: 'Ravi-র বাবার একমাত্র ছেলের ছেলে Ravi-র কে? (Ravi পুরুষ)', steps: ['বাবার একমাত্র ছেলে = Ravi নিজে (0)', 'নিজের ছেলে (−1)', 'উত্তর: ছেলে (Son)'] },
    ],
  },
  {
    t: 'ছবির দিকে ইঙ্গিত / পরিচয় করানো (Pointing type)', lvl: 2, drill: ['pointing', 'basic', 'phrase'],
    points: [
      'গঠন: "Pointing to a man, Rita said, \'He is the son of my grandfather\'s only son.\'" — বক্তা (Rita) কেন্দ্রে।',
      'পদ্ধতি: "my" থেকে শুরু করো, একেকটা "\'s"/"of" ধরে এক ধাপ করে এগোও, প্রতিবার চেনা নাম বসাও।',
      '"my father\'s only son" — বক্তা পুরুষ হলে বক্তা নিজেই; মহিলা হলে তার একমাত্র ভাই।',
      '"my mother\'s husband" = বাবা; "my son\'s father" = বক্তা নিজে (পুরুষ) বা স্বামী (মহিলা)।',
      'কেন কাজ করে: প্রতি ধাপে একটা চেনা মানুষ বসালে লম্বা বাক্য ছোট হয়ে শেষে একটাই সম্পর্ক থাকে।',
      'প্রশ্নে "How is the man related to Rita?" আর "How is Rita related to the man?" আলাদা — শেষ লাইনটা দু-বার পড়ো।',
    ],
    exs: [
      { q: 'একজন পুরুষকে দেখিয়ে Sima বলল, "He is the only son of my mother\'s father." পুরুষটি Sima-র কে?', steps: ['Sima-র মায়ের বাবা = দাদামশাই', 'দাদামশাইয়ের একমাত্র ছেলে = মায়ের ভাই', 'মায়ের ভাই = মামা (Uncle)'] },
      { q: 'Amit একটি ছবি দেখিয়ে বলল, "She is the wife of my father\'s only son." (Amit পুরুষ)', steps: ['বাবার একমাত্র ছেলে = Amit নিজেই', 'Amit-এর স্ত্রী', 'উত্তর: Wife'] },
    ],
  },
  {
    t: 'কথোপকথন ও লম্বা শৃঙ্খল', lvl: 2, drill: ['conversation', 'phrase'],
    points: [
      '"X said to Y, \'Your mother is my mother\'s only daughter\'" — এখানে দুটো বর্ণনা একই মানুষকে বোঝায়।',
      'পদ্ধতি: সেই মানুষটিকে M ধরো। M-কে Y-এর দিক থেকে বসাও, তারপর X-এর দিক থেকে — দুই দিক M-এ মিলবে।',
      '"my mother\'s only daughter" — বক্তা মহিলা হলে নিজেই! তখন X নিজেই Y-এর মা।',
      'কেন কাজ করে: দুটো আলাদা শিকল একই বিন্দুতে মিললে, পুরো পথ X → M → Y একটা শিকল হয়ে যায়।',
    ],
    exs: [
      { q: 'Rahul, Payel-কে বলল, "Your mother is my mother\'s only daughter." Rahul, Payel-এর কে?', steps: ['M = Payel-এর মা', 'Rahul-এর মায়ের একমাত্র মেয়ে = Rahul-এর বোন (Rahul পুরুষ) = M', 'Rahul = Payel-এর মায়ের ভাই', 'উত্তর: মামা (Uncle)'] },
    ],
  },
  {
    t: 'লিঙ্গ নির্ধারণ: কখন "Cannot be determined"', lvl: 2, drill: ['gender'],
    points: [
      '"A is the brother of B" থেকে শুধু A-র লিঙ্গ জানা যায় (পুরুষ); B ছেলে না মেয়ে — জানা যায় না।',
      'লিঙ্গ জানার উৎস: নিজের সম্পর্কের শব্দ (son, mother …), স্বামী/স্ত্রীর লিঙ্গ (উল্টো), বা আলাদা বাক্য।',
      'প্রশ্নে যার সম্পর্ক জানতে চাওয়া হয়েছে তার লিঙ্গ অজানা থাকলে উত্তর "Cannot be determined" — ভাইপো/ভাইঝি দুটোই হতে পারে।',
      'কেন কাজ করে: সম্পর্কের নামের অর্ধেক তথ্যই লিঙ্গ; সেটা না থাকলে নাম একটাতে নামে না।',
      'Trap: "A is the son of B" — B বাবা না মা? জানা যায় না! B-র লিঙ্গ লাগলে অন্য বাক্য খোঁজো।',
    ],
    exs: [
      { q: 'P is the sister of Q. Q is the father of R. R, P-এর কে?', steps: ['R, Q-এর সন্তান; Q, P-এর ভাই', 'R = P-এর ভাইয়ের সন্তান', 'R-এর লিঙ্গ কোথাও দেওয়া নেই → ভাইপো না ভাইঝি জানা যায় না', 'উত্তর: Cannot be determined'] },
    ],
  },
  {
    t: 'কোডেড সম্পর্ক (A + B মানে A, B-এর বাবা …)', lvl: 2, drill: ['coded', 'codedwhich', 'codedtrue'],
    points: [
      'চিহ্ন → সম্পর্ক তালিকা দেওয়া থাকে। এক্সপ্রেশন "P + Q − R" মানে দুটো বাক্য: P + Q এবং Q − R (মাঝের অক্ষর দুটো বাক্যেই)।',
      'পদ্ধতি: প্রতিটি চিহ্নকে বাক্যে লেখো → ছোট tree আঁকো → প্রথম আর শেষ নামের সম্পর্ক পড়ো।',
      '"কোনটির অর্থ P, S-এর ভাইঝি?" — প্রথম চিহ্নেই P-এর লিঙ্গ ঠিক হয়; P-কে পুরুষ বানানো option সাথে সাথে বাদ।',
      'শেষ অক্ষরের লিঙ্গ অজানা থাকে (সে শুধু "of" অংশে) — তাকে নিয়ে "সে কে" জাতীয় option-এর উত্তর প্রায়ই নির্ণয়যোগ্য নয়।',
      'কেন কাজ করে: চিহ্ন শুধু ছদ্মবেশ — ভাঙলে এটা সাধারণ শিকল প্রশ্ন।',
    ],
    fig: FIG_CODE,
    exs: [
      { q: "'P + Q' = P, Q-এর বাবা; 'P − Q' = P, Q-এর স্ত্রী। A + B − C হলে A, C-এর কে?", steps: ['A + B → A, B-এর বাবা', 'B − C → B, C-এর স্ত্রী', 'A = C-এর স্ত্রীর বাবা', 'উত্তর: শ্বশুর (Father-in-law)'], fig: FIG_CODE },
    ],
  },
  {
    t: 'পরিবার পাজল (৬–৮ জন, ৩ প্রজন্ম)', lvl: 3, drill: ['puzzle', 'puzzleq'],
    points: [
      'ধাপ ১: সব নাম লিখে লিঙ্গ বসাও (♂/♀) — কোন বাক্য থেকে জানলে সেটা মনে রাখো।',
      'ধাপ ২: দম্পতিদের (=) আগে বসাও; তারপর বাবা-মা → সন্তান খাড়া দাগ; তারপর ভাই-বোন।',
      'Convention: বিবাহিত কারো সন্তান মানে দম্পতির দুজনেরই সন্তান; পরিবারের বাইরে কেউ নেই (closed family)।',
      'ধাপ ৩: প্রশ্ন অনুযায়ী পড়ো — সম্পর্ক, পুরুষ কতজন, কার শাশুড়ি কে, কোন জুটি একই প্রজন্মের।',
      'কেন কাজ করে: পুরো tree একবার আঁকলে সব উপপ্রশ্ন (৩–৫টা) একই ছবি থেকে উত্তর হয় — প্রতিবার নতুন করে ভাবতে হয় না।',
    ],
    fig: FIG_FX,
    exs: [
      { q: 'আট জনের পরিবারে: A=B; C ও D, A-র সন্তান; E, C-এর স্ত্রী; F, D-এর স্বামী; G ও H, C-এর সন্তান; J, F-এর ছেলে। E, J-এর কে? পুরুষ কতজন?', steps: ['Tree: A=B → C, D; C=E → G, H; D=F → J', 'J-এর মা D, D-এর ভাই C, C-এর স্ত্রী E → মায়ের ভাইয়ের স্ত্রী', 'E = J-এর মামিমা (Aunt)', 'পুরুষ: A, C, F, G, J = 5 জন'], fig: FIG_FX },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['pointing', 'codedwhich', 'puzzle', 'gender'],
    points: [
      'শেষ থেকে পড়ো: "A, C-এর কে?" — C থেকে শুরু করে A-তে পৌঁছাও; উল্টো দিকে পড়লে সম্পর্কও উল্টে যায়।',
      'আগে লিঙ্গ দিয়ে option কাটো (A পুরুষ হলে Aunt/Niece/Sister বাদ), তারপর প্রজন্ম দিয়ে (ব্যবধান 0 হলে Uncle/Nephew বাদ)।',
      '"only son of my father" = নিজে (বক্তা পুরুষ) — প্রথমেই এই ফাঁদ খোঁজো।',
      'কোডেড "which expression" প্রশ্নে প্রথম চিহ্ন দেখেই লিঙ্গ মেলাও, শেষ চিহ্ন দেখে প্রজন্ম — প্রায়ই পুরোটা ভাঙার দরকার পড়ে না।',
      'পাজলে প্রথমে শুধু দম্পতি আর লিঙ্গ বসাও — ৮০% প্রশ্ন এতেই মিটে যায়।',
      'কেন কাজ করে: প্রতিটি option একটা (লিঙ্গ, প্রজন্ম, দিক) — তিনটে ছাঁকনিতে পরপর ছাঁকলে সাধারণত একটা option-ই থাকে।',
    ],
    exs: [
      { q: 'Options: Uncle, Nephew, Brother, Aunt — প্রশ্ন: "P is the son of Q\'s sister. Q, P-এর কে?" (Q পুরুষ)', steps: ['Q পুরুষ → Aunt বাদ', 'Q, P-এর মায়ের ভাই → +1 প্রজন্ম → Nephew, Brother বাদ', 'উত্তর: Uncle (মামা)'] },
    ],
  },
];

// ---------- calculator ----------
function solvePhrase(gS, words) {
  const P = [{ id: 0, g: gS, gen: 0, f: null, m: null, sp: null }];
  const add = (g, gen, f = null, m = null) => { P.push({ id: P.length, g, gen, f, m, sp: null }); return P.length - 1; };
  const parents = (x) => { if (P[x].f == null) { const a = add('M', P[x].gen - 1), b = add('F', P[x].gen - 1); P[a].sp = b; P[b].sp = a; P[x].f = a; P[x].m = b; } };
  const spouse = (x) => { if (P[x].sp == null) { const s = add(P[x].g === 'M' ? 'F' : 'M', P[x].gen); P[x].sp = s; P[s].sp = x; } };
  let cur = 0;
  const trail = [];
  for (const w of words) {
    if (w === 'father' || w === 'mother') { parents(cur); cur = w === 'father' ? P[cur].f : P[cur].m; }
    else if (w === 'son' || w === 'daughter') { spouse(cur); const fa = P[cur].g === 'M' ? cur : P[cur].sp, mo = P[cur].g === 'F' ? cur : P[cur].sp; cur = add(w === 'son' ? 'M' : 'F', P[cur].gen + 1, fa, mo); }
    else if (w === 'brother' || w === 'sister') { parents(cur); cur = add(w === 'brother' ? 'M' : 'F', P[cur].gen, P[cur].f, P[cur].m); }
    else if (w === 'husband' || w === 'wife') { if ((w === 'husband') === (P[cur].g === 'M')) return null; spouse(cur); cur = P[cur].sp; }
    else return null;
    trail.push(`${W[w][2]} → ${cur === 0 ? 'নিজে' : rel(P, cur, 0) ? LB[rel(P, cur, 0)][1] : '…'}`);
  }
  return { k: cur === 0 ? 'self' : rel(P, cur, 0), trail };
}
const calcs = [
  {
    id: 'phrase', name: "সম্পর্ক-শৃঙ্খল সমাধান (father's sister's husband …)",
    fields: [{ k: 'g', l: 'যার দিক থেকে (M / F)', d: 'M', text: true }, { k: 'p', l: "শৃঙ্খল (ইংরেজিতে, 's দিয়ে)", d: "mother's brother's wife", text: true }],
    run: ({ g, p }) => {
      const gs = String(g).trim().toUpperCase()[0];
      if (gs !== 'M' && gs !== 'F') return null;
      const words = String(p).toLowerCase().replace(/'s/g, ' ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter((x) => x && x !== 'my' && x !== 'of' && x !== 'the' && x !== 'only');
      if (!words.length) return null;
      const r = solvePhrase(gs, words);
      if (!r || !r.k) return { ans: 'প্রচলিত একক নাম নেই', steps: r ? r.trail : ['শৃঙ্খলে অসম্ভব ধাপ (যেমন পুরুষের husband)'] };
      return { ans: r.k === 'self' ? 'নিজে' : `${lab(r.k)} — ${LB[r.k][2]}`, steps: ['প্রতিটি ধাপে নতুন মানুষ ধরা হয় ("father\'s son" = ভাই, নিজে নয়)', ...r.trail] };
    },
  },
];

// ---------- notes ----------
const PT = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Blood relation প্রশ্নে কয়েকটা ছোট সম্পর্ক জুড়ে একটা বড় সম্পর্কের নাম বের করতে হয় — "X, Y-এর কে?"।',
    'যে কোনো সম্পর্ক = লিঙ্গ (পুরুষ/মহিলা) + প্রজন্ম (+2, +1, 0, −1, −2) + দিক (বাবার দিক/মায়ের দিক/বিয়ের দিক)।',
    'প্রজন্ম-মান: বাবা-মা +1, সন্তান −1, ভাই-বোন ও স্বামী-স্ত্রী 0 — শিকলের সব মান যোগ করলে মোট ব্যবধান।',
    'সবসময় "যার সাপেক্ষে" (of-এর পরের নাম) তাকে থেকে শুরু করো, তারপর প্রশ্নের মানুষটিতে পৌঁছাও।',
    'Tree প্রতীক: □ পুরুষ, ○ মহিলা, = দম্পতি, │ সন্তান, একই সারি = একই প্রজন্ম।',
    '"A is the brother of B" শুধু A-র লিঙ্গ বলে; B-র লিঙ্গ অন্য কোথাও না থাকলে অজানা।',
    'Exam convention: বিবাহিত মানুষের সন্তান দুজনেরই সন্তান; ভাই-বোনের বাবা-মা একই; পরিবারের বাইরে কেউ নেই।',
    'কোডেড প্রশ্ন শুধু ছদ্মবেশ: প্রতিটি চিহ্ন একটা বাক্য — ভাঙলে সাধারণ শিকল।',
    '"only son of my father" = বক্তা নিজে (যদি বক্তা পুরুষ) — এটাই সবচেয়ে বেশি ধরা ফাঁদ।',
    'ইংরেজি Uncle/Aunt/Nephew/Brother-in-law একাধিক বাংলা সম্পর্ককে বোঝায় (কাকা/মামা/পিসেমশাই …) — option-এ দিক মিলিয়ে নাও।',
  ],
  patterns: [
    PT('সরল দুই-বাক্যের শিকল', 'দেখলেই বুঝবে: "A is the brother of B. B is the father of C. A, C-এর কে?"', ['C থেকে শুরু: B = C-এর বাবা', 'A = বাবার ভাই', 'নাম বসাও: কাকা/জ্যাঠা'], { q: 'A is the sister of B. B is the son of C. A, C-এর কে?', steps: ['B = C-এর ছেলে', 'A = C-এর ছেলের বোন = C-এর মেয়ে', 'উত্তর: Daughter'] }, ['direct'], 'X-এর সম্পর্ক = (শেষ নাম)-এর … (প্রথম সম্পর্ক)'),
    PT('এলোমেলো অনেক বাক্য', 'দেখলেই বুঝবে: ৩–৫টা বাক্য ক্রম ছাড়া, প্রশ্ন দুই প্রান্তের দুজনকে নিয়ে।', ['যে নাম দুটো বাক্যে আছে সেটা দিয়ে জোড়া লাগাও', 'শিকল বানিয়ে শেষ থেকে পড়ো', 'প্রজন্ম যোগ করে যাচাই'], { q: 'C is the father of D. A is the son of B. B is the sister of C. A, D-এর কে?', steps: ['শিকল: A – B – C – D', 'D-এর বাবা C, তার বোন B (পিসি), তার ছেলে A', 'প্রজন্ম 0, পুরুষ → Cousin (তুতো ভাই)'] }, ['statements']),
    PT('"-এর" শৃঙ্খল (mother\'s brother\'s son)', 'দেখলেই বুঝবে: possessive-এর লম্বা লাইন, নাম মাত্র একজন।', ['বাঁ দিক থেকে এক এক ধাপ', 'প্রতি ধাপে চেনা নাম বসাও'], { q: 'Rita-র বাবার বোনের স্বামী Rita-র কে?', steps: ['বাবার বোন = পিসি', 'পিসির স্বামী = পিসেমশাই', 'উত্তর: Uncle (পিসেমশাই)'] }, ['basic', 'phrase']),
    PT('Pointing to a photograph', 'দেখলেই বুঝবে: "Pointing to a photograph, X said, \'He is …\'"', ['বক্তা = "my"', '"my" থেকে ধাপে ধাপে', 'শেষে প্রশ্নটা কোন দিক থেকে দেখো'], { q: 'ছবি দেখিয়ে Ravi বলল, "He is the son of my father\'s only daughter."', steps: ['বাবার একমাত্র মেয়ে = Ravi-র বোন', 'বোনের ছেলে', 'উত্তর: Nephew (ভাগ্নে)'] }, ['pointing'], undefined, '"He is my …" বললে ছবির মানুষ কে তা জানতে চাইছে; "How is X related to him" হলে উল্টো।'),
    PT('Introducing type', 'দেখলেই বুঝবে: "Introducing a woman, Amit said …"', ['Pointing-এর মতোই', 'পরিচিত মানুষের লিঙ্গ "man/woman" থেকে'], { q: 'এক মহিলাকে পরিচয় করাতে Amit বলল, "She is the wife of my mother\'s only son."', steps: ['মায়ের একমাত্র ছেলে = Amit নিজে', 'Amit-এর স্ত্রী', 'উত্তর: Wife'] }, ['pointing']),
    PT('"only son of my father" = নিজে', 'দেখলেই বুঝবে: "only son/daughter of my father/mother"', ['বক্তার লিঙ্গ দেখো', 'একই লিঙ্গ হলে বক্তা নিজেই'], { q: 'Neha বলল, "His mother is the only daughter of my mother."', steps: ['Neha মহিলা → মায়ের একমাত্র মেয়ে = Neha', 'ছেলেটির মা = Neha', 'ছেলেটি Neha-র Son'] }, ['pointing', 'phrase'], undefined, 'অনেকে এখানে "বোন" ধরে Nephew লেখে — ভুল।'),
    PT('কথোপকথন: "Your X is my Y"', 'দেখলেই বুঝবে: "A said to B, \'Your mother is …\'"', ['দুই বর্ণনার মানুষ = M', 'M-কে B-এর দিক থেকে, তারপর A-এর দিক থেকে বসাও', 'A → M → B জোড়ো'], { q: 'Arjun, Tania-কে বলল, "Your father is my father\'s only son\'s son." (Arjun পুরুষ)', steps: ['Arjun-এর বাবার একমাত্র ছেলে = Arjun নিজেই', 'তার ছেলে = Arjun-এর ছেলে = Tania-র বাবা (M)', 'Arjun = Tania-র বাবার বাবা = ঠাকুরদা (Grandfather)'] }, ['conversation']),
    PT('লিঙ্গ অজানা → Cannot be determined', 'দেখলেই বুঝবে: প্রশ্নের মানুষটি কোনো বাক্যে শুধু "of"-এর পরে এসেছে।', ['প্রত্যেকের লিঙ্গের উৎস খোঁজো', 'না পেলে দুটো সম্ভাবনা লেখো', 'দুটো আলাদা হলে "নির্ণয় করা যায় না"'], { q: 'A is the brother of B. B is the mother of C. C, A-এর কে?', steps: ['C = A-এর বোনের সন্তান', 'C-এর লিঙ্গ অজানা', 'ভাগ্নে বা ভাগ্নি → Cannot be determined'] }, ['gender'], undefined, 'B-কে mother বলায় B মহিলা জানা যায়, কিন্তু C নয়।'),
    PT('কোডেড: এক্সপ্রেশন থেকে সম্পর্ক', 'দেখলেই বুঝবে: "If P + Q means …, then A + B − C × D, A, D-এর কে?"', ['প্রতিটি চিহ্ন বাক্যে বদলাও', 'ছোট tree আঁকো', 'প্রথম ও শেষের সম্পর্ক পড়ো'], { q: "'×' = brother, '+' = father, '−' = wife. A − B + C × D হলে A, D-এর কে?", steps: ['A, B-এর স্ত্রী; B, C-এর বাবা; C, D-এর ভাই', 'B = D-এর বাবা (C ও D ভাই-বোন)', 'A = D-এর বাবার স্ত্রী = মা (Mother)'] }, ['coded']),
    PT('কোডেড: কোন এক্সপ্রেশন মানে …', 'দেখলেই বুঝবে: "Which of the following means P is the niece of S?"', ['লক্ষ্য সম্পর্কের লিঙ্গ: প্রথম চিহ্ন P-এর লিঙ্গ ঠিক করে', 'লক্ষ্য প্রজন্ম: চিহ্নগুলোর +1/−1 যোগ', 'যেটা দুটোই মেলে সেটাকে পুরো ভেঙে যাচাই'], { q: "+ = father, − = sister, × = son. কোনটি মানে P, S-এর ভাগ্নে? (a) P + Q − S (b) P × Q + S (c) P × Q − S", steps: ['ভাগ্নে = পুরুষ, −1 প্রজন্ম → প্রথম চিহ্ন × (son) হতে হবে → (a) বাদ (P বাবা, +1)', '(b): P, Q-এর ছেলে; Q, S-এর বাবা → P, S-এর ভাই (0) ✗', '(c): P, Q-এর ছেলে; Q, S-এর বোন → P = বোনের ছেলে = ভাগ্নে ✓'] }, ['codedwhich']),
    PT('কোডেড: কোন বিবৃতি সত্য', 'দেখলেই বুঝবে: "If A @ B # C $ D, which of the following is true?"', ['এক্সপ্রেশন থেকে tree', 'প্রতিটি option-এর দুই নাম tree-তে খুঁজে নাম মিলাও', 'শেষ নামের লিঙ্গ অজানা — সাবধান'], { q: '@ = mother, # = brother. A @ B # C হলে কোনটি সত্য: A, C-এর মা / C, B-এর ভাই?', steps: ['A, B-এর মা; B, C-এর ভাই', 'C-ও A-এর সন্তান → A, C-এর মা ✓', 'C-এর লিঙ্গ অজানা → "C, B-এর ভাই" নিশ্চিত নয়'] }, ['codedtrue']),
    PT('পরিবার পাজল: সম্পর্ক', 'দেখলেই বুঝবে: "In a family of eight members …" এবং ৬–১০টা বাক্য।', ['লিঙ্গ বসাও', 'দম্পতি → সন্তান → ভাই-বোন ক্রমে tree', 'প্রশ্নের জুটি tree-তে পড়ো'], { q: 'A=B; C, D তাদের সন্তান; E, C-এর স্ত্রী; G, E-এর ছেলে। D, G-এর কে? (D মহিলা)', steps: ['G-এর বাবা C', 'D, C-এর বোন', 'উত্তর: পিসি (Aunt)'], fig: FIG_FX }, ['puzzle']),
    PT('পাজল: কতজন পুরুষ/মহিলা', 'দেখলেই বুঝবে: "How many male members are there?"', ['প্রতিটি নামের পাশে ♂/♀', 'স্বামী/স্ত্রী থেকে উল্টো লিঙ্গ', 'গুনে ফেলো'], { q: 'A, B-এর স্বামী; C, A-এর মেয়ে; D, C-এর ভাই। পুরুষ কতজন?', steps: ['A ♂, B ♀ (A-এর স্ত্রী)', 'C ♀, D ♂', 'পুরুষ = 2'] }, ['puzzleq'], undefined, 'যার লিঙ্গ কোথাও নেই তাকে আন্দাজে গুনবে না।'),
    PT('পাজল: "X-এর শাশুড়ি কে?"', 'দেখলেই বুঝবে: "Who is the mother-in-law of E?"', ['সংজ্ঞা: শাশুড়ি = স্বামী/স্ত্রীর মা', 'tree-তে সেই পথে চলো'], { q: 'চিত্রের পরিবারে E-এর শাশুড়ি কে?', steps: ['E-এর স্বামী C', 'C-এর মা B', 'উত্তর: B'], fig: FIG_FX }, ['puzzleq']),
    PT('একই প্রজন্মের জুটি', 'দেখলেই বুঝবে: "Which pair belongs to the same generation?"', ['প্রত্যেককে সারি নম্বর দাও (১, ২, ৩)', 'স্বামী-স্ত্রী ও ভাই-বোন একই সারি'], { q: 'চিত্রে E আর D একই প্রজন্মের?', steps: ['E, C-এর স্ত্রী → সারি ২', 'D, C-এর বোন → সারি ২', 'হ্যাঁ, একই প্রজন্ম'], fig: FIG_FX }, ['puzzleq', 'samegen']),
    PT('প্রজন্ম ব্যবধান', 'দেখলেই বুঝবে: "A is how many generations above/below D?"', ['প্রতিটি ধাপে +1/−1/0', 'যোগফল = ব্যবধান'], { q: 'A, B-এর বাবা; B, C-এর ভাই; C, D-এর মা। A, D-এর থেকে কত প্রজন্ম ওপরে?', steps: ['A → B +1, B → C 0, C → D +1', 'মোট +2', 'A, D-এর দাদামশাই'] }, ['samegen'], 'Gap = Σ step values'),
    PT('ফ্যামিলি ট্রি (ছবি) পড়া', 'দেখলেই বুঝবে: প্রশ্নে □/○ দিয়ে আঁকা tree।', ['সারি গুনে প্রজন্ম', 'আকার দেখে লিঙ্গ', 'দাগ ধরে পথ'], { q: 'চিত্রে H, J-এর কে?', steps: ['H-এর বাবা C, J-এর মা D', 'C ও D ভাই-বোন', 'H = J-এর মামার মেয়ে = তুতো বোন (Cousin)'], fig: FIG_FX }, ['treefig']),
    PT('শ্বশুরবাড়ির সম্পর্ক (in-laws)', 'দেখলেই বুঝবে: brother-in-law / sister-in-law / father-in-law শব্দ।', ['বিয়ের দাগ (=) কোথায় পার হলো দেখো', 'স্বামী/স্ত্রীর দিকের সম্পর্ক = -in-law'], { q: 'Sima-র স্বামীর ভাই Sima-র কে?', steps: ['স্বামীর ভাই = দেওর/ভাশুর', 'ইংরেজিতে Brother-in-law', 'প্রজন্ম 0'] }, ['basic', 'phrase'], undefined, 'বোনের স্বামী (ভগ্নীপতি) আর স্ত্রীর ভাই (শ্যালক) — দুটোই Brother-in-law।'),
    PT('Blood relation + direction (মিশ্র)', 'দেখলেই বুঝবে: "A is to the north of B, B is A\'s father …" — দিক ও সম্পর্ক একসাথে।', ['আলাদা দুটো ছবি: একটা দিকের, একটা tree', 'প্রশ্ন যেটা চায় সেই ছবি থেকে পড়ো'], { q: 'P, Q-এর উত্তরে; Q, P-এর বাবা; R, Q-এর পূর্বে এবং Q-এর স্ত্রী। P থেকে R কোন দিকে, P-এর কে?', steps: ['দিক: Q থেকে P উত্তরে, R পূর্বে → P থেকে R দক্ষিণ-পূর্বে', 'সম্পর্ক: R, P-এর বাবার স্ত্রী', 'উত্তর: দক্ষিণ-পূর্ব, মা'] }),
  ],
  mistakes: [
    'উল্টো দিক থেকে পড়া: "A, C-এর কে?" প্রশ্নে A থেকে শুরু করলে সম্পর্ক উল্টে যায় (কাকা ↔ ভাইপো)।',
    '"of"-এর পরের মানুষের লিঙ্গ ধরে নেওয়া — "A is the son of B" থেকে B বাবা না মা জানা যায় না।',
    '"only son of my father"-কে ভাই ধরা — বক্তা পুরুষ হলে সেটা বক্তা নিজেই।',
    'কাকা আর মামা গুলিয়ে ফেলা — দিক (বাবার না মায়ের) না দেখে শুধু Uncle লেখা।',
    'জামাই/পুত্রবধূকে "সন্তান" হিসেবে গোনা।',
    'কোডেড প্রশ্নে চিহ্নের সংজ্ঞা উল্টো পড়া (P + Q = P, Q-এর বাবা; Q, P-এর বাবা নয়)।',
    'প্রজন্ম যাচাই না করা — ব্যবধান +1 হলে উত্তর কখনো Brother/Cousin হতে পারে না।',
    'পাজলে সব বাক্য না পড়েই tree শুরু করা — পরে কোনো লিঙ্গ-বাক্য এলে পুরো ছবি বদলাতে হয়।',
  ],
  revise: [
    'সম্পর্ক = লিঙ্গ + প্রজন্ম + দিক।',
    'Generation: parent +1, child −1, sibling/spouse 0।',
    'বাবার ভাই কাকা/জ্যাঠা, বোন পিসি; মায়ের ভাই মামা, বোন মাসি।',
    'ভাইয়ের সন্তান ভাইপো/ভাইঝি; বোনের সন্তান ভাগ্নে/ভাগ্নি।',
    'স্ত্রীর ভাই শ্যালক, বোনের স্বামী ভগ্নীপতি, স্বামীর ভাই দেওর/ভাশুর — সব Brother-in-law।',
    'ভাইয়ের স্ত্রী বৌদি, স্বামীর বোন ননদ, স্ত্রীর বোন শ্যালিকা — সব Sister-in-law।',
    '"of"-এর পরের নাম থেকে শুরু করো।',
    '"only son of my father" (বক্তা পুরুষ) = নিজে।',
    '"of B" অংশের B-এর লিঙ্গ অজানা।',
    'Tree: □ পুরুষ, ○ মহিলা, = দম্পতি, একই সারি = একই প্রজন্ম।',
    'বিবাহিত কারো সন্তান = দম্পতির সন্তান (convention)।',
    'কোডেড: চিহ্ন → বাক্য → tree → উত্তর।',
  ],
};

export default { id: 'blood', icon: '👪', en: 'Blood Relations', bn: 'রক্তের সম্পর্ক', color: '#b45309', types, lessons, calcs, notes };

// shared with the data-sufficiency chapter
export { fam, rel, basic, nb, randPath, spath, LB, lab, W, letters, par };
