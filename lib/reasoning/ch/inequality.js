import { pick, ri, shuffle, sample, fixed } from '../kit.js';
import { mkS } from '../../util.js';

// ---------- relation evaluator ----------
// Statements are edges [x, op, y]. Closure G[x][y]: 0 = nothing known, 1 = x ≥ y forced, 2 = x > y forced.
// A relation x ? y is POSSIBLE unless it would close a cycle containing a strict edge:
//   x > y possible ⇔ not (y ≥ x forced);  x = y possible ⇔ neither strict path;  x < y possible ⇔ not (x ≥ y forced).
// This is exact for any consistent set of ≥ / > / = constraints.
const RELS = ['>', '≥', '=', '≤', '<'];
const FLIP = { '>': '<', '≥': '≤', '=': '=', '≤': '≥', '<': '>' };
const SAT = { '>': ['gt'], '≥': ['gt', 'eq'], '=': ['eq'], '≤': ['eq', 'lt'], '<': ['lt'] };
function closure(edges) {
  const V = [...new Set(edges.flatMap((e) => [e[0], e[2]]))], G = {};
  for (const a of V) { G[a] = {}; for (const b of V) G[a][b] = 0; }
  const add = (a, b, s) => { if (s > G[a][b]) G[a][b] = s; };
  for (const [x, op, y] of edges) {
    if (op === '>') add(x, y, 2); else if (op === '≥') add(x, y, 1); else if (op === '<') add(y, x, 2); else if (op === '≤') add(y, x, 1); else { add(x, y, 1); add(y, x, 1); }
  }
  for (const k of V) for (const i of V) for (const j of V) if (G[i][k] && G[k][j]) add(i, j, Math.max(G[i][k], G[k][j]));
  return G;
}
/** Set of relations still possible between x and y: subset of {gt, eq, lt}. */
const possible = (G, x, y) => {
  const P = [];
  if (!G[y][x]) P.push('gt');
  if (G[x][y] !== 2 && G[y][x] !== 2) P.push('eq');
  if (!G[x][y]) P.push('lt');
  return P;
};
const defTrue = (G, c) => possible(G, c[0], c[2]).every((r) => SAT[c[1]].includes(r));
const defFalse = (G, c) => possible(G, c[0], c[2]).every((r) => !SAT[c[1]].includes(r));
const samePair = (a, b) => (a[0] === b[0] && a[2] === b[2]) || (a[0] === b[2] && a[2] === b[0]);
const norm = (c, x) => (c[0] === x ? c : [c[2], FLIP[c[1]], c[0]]);
/** Either–or: same pair, neither definitely true, mutually exclusive, and together they cover every possibility. */
const eitherOr = (G, a, b) => {
  if (!samePair(a, b) || defTrue(G, a) || defTrue(G, b)) return false;
  const b2 = norm(b, a[0]), s1 = SAT[a[1]], s2 = SAT[b2[1]];
  return !s1.some((r) => s2.includes(r)) && possible(G, a[0], a[2]).every((r) => s1.includes(r) || s2.includes(r));
};
const ANS5 = ['Only I is true', 'Only II is true', 'Either I or II is true', 'Neither I nor II is true', 'Both I and II are true'];
function verdict(G, c1, c2) {
  const t1 = defTrue(G, c1), t2 = defTrue(G, c2);
  if (t1 && t2) return ANS5[4];
  if (t1) return ANS5[0];
  if (t2) return ANS5[1];
  if (eitherOr(G, c1, c2)) return ANS5[2];
  return ANS5[3];
}
const fiveToFour = (ans) => { const drop = pick(ANS5.filter((x) => x !== ans)); return ANS5.filter((x) => x !== drop); };
const strongest = (G, x, y) => {
  const P = possible(G, x, y).join();
  return { gt: '>', 'gt,eq': '≥', eq: '=', 'eq,lt': '≤', lt: '<' }[P] || null;
};

// ---------- statement generation (tree-shaped, so every pair has one path) ----------
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split('');
const W5 = ['>', '>', '≥', '≥', '=', '≤', '≤', '<', '<'];
function genChains(lens, o = {}) {
  const pool = shuffle(LET), used = [], chains = [];
  for (const n of lens) {
    let ch;
    if (!used.length) { ch = pool.splice(0, n); }
    else { const fresh = pool.splice(0, n - 1), sh = pick(used), at = ri(0, n - 1); ch = [...fresh.slice(0, at), sh, ...fresh.slice(at)]; }
    const dir = o.oneDir ? pick(['>', '<']) : null;
    const ops = Array.from({ length: n - 1 }, () => (dir ? pick(dir === '>' ? ['>', '≥', '≥', '=', '>'] : ['<', '≤', '≤', '=', '<']) : pick(W5)));
    if (ops.every((x) => x === '=')) ops[0] = pick(['>', '<']);
    used.push(...ch.filter((x) => !used.includes(x)));
    chains.push({ ch, ops });
  }
  const edges = chains.flatMap(({ ch, ops }) => ops.map((op, i) => [ch[i], op, ch[i + 1]]));
  return { chains, edges, vars: used };
}
const chainTxt = ({ ch, ops }) => ch.map((x, i) => (i ? ` ${ops[i - 1]} ${x}` : x)).join('');
const stTxt = (S) => S.chains.map(chainTxt).join('; ');
const cTxt = (c) => `${c[0]} ${c[1]} ${c[2]}`;

// Path explanation (the "same-direction" rule) — exact on tree-shaped statements.
function pathOf(edges, x, y) {
  const adj = {};
  for (const [a, op, b] of edges) { (adj[a] = adj[a] || []).push([b, op]); (adj[b] = adj[b] || []).push([a, FLIP[op]]); }
  const prev = { [x]: null }, q = [x];
  while (q.length) { const u = q.shift(); if (u === y) break; for (const [v, op] of adj[u] || []) if (!(v in prev)) { prev[v] = [u, op]; q.push(v); } }
  if (!(y in prev)) return null;
  const seq = [];
  for (let v = y; prev[v]; v = prev[v][0]) seq.unshift([prev[v][0], prev[v][1], v]);
  return seq;
}
function explain(S, c) {
  const p = pathOf(S.edges, c[0], c[2]);
  if (!p) return `${cTxt(c)}: ${c[0]} ও ${c[2]}-এর মধ্যে কোনো যোগসূত্র নেই → নিশ্চিত নয়`;
  const ops = p.map((e) => e[1]), chain = p.map((e, i) => (i ? ` ${e[1]} ${e[2]}` : `${e[0]} ${e[1]} ${e[2]}`)).join('');
  const down = ops.some((o) => o === '>' || o === '≥'), up = ops.some((o) => o === '<' || o === '≤');
  let rel;
  if (down && up) rel = 'বিপরীত দিকের চিহ্ন → কোনো নিশ্চিত সম্পর্ক নেই';
  else { const s = down ? (ops.includes('>') ? '>' : '≥') : up ? (ops.includes('<') ? '<' : '≤') : '='; rel = `একই দিকের চিহ্ন → ${c[0]} ${s} ${c[2]}`; }
  const res = defTrue(closure(S.edges), c) ? 'সত্য ✓' : 'নিশ্চিতভাবে সত্য নয় ✗';
  return `${cTxt(c)}: ${chain} → ${rel} → ${res}`;
}

const pathLine = (S, x, y) => `${x} ও ${y}-এর পথ: ` + explain(S, [x, '>', y]).replace(/^[^:]*: /, '').replace(/ → (সত্য ✓|নিশ্চিতভাবে সত্য নয় ✗)$/, '');

/** Make a conclusion about a random pair with the wanted status: 'T' definitely true, 'N' not definitely true. */
function conc(S, G, want, avoidAdj = true) {
  for (let g = 0; g < 60; g++) {
    const [x, y] = sample(S.vars, 2);
    if (avoidAdj && g < 40 && S.edges.some((e) => samePair(e, [x, '', y]))) continue;
    const ops = shuffle(RELS).filter((op) => (want === 'T' ? defTrue(G, [x, op, y]) : !defTrue(G, [x, op, y])));
    if (ops.length) { const c = [x, ops[0], y]; return Math.random() < 0.3 ? norm(c, y) : c; }
  }
  return null;
}
function eitherPair(S, G) {
  for (let g = 0; g < 60; g++) {
    const [x, y] = sample(S.vars, 2), P = possible(G, x, y).join();
    const opts = { 'gt,eq': [['>', '=']], 'eq,lt': [['<', '=']], 'gt,eq,lt': [['≥', '<'], ['≤', '>']] }[P];
    if (!opts) continue;
    const [o1, o2] = pick(opts), pr = shuffle([[x, o1, y], [x, o2, y]]);
    return pr.map((c) => (Math.random() < 0.3 ? norm(c, c[2]) : c));
  }
  return null;
}
/** Two-conclusion question aiming for a random verdict; the verdict is always recomputed by the evaluator. */
function twoConc(lens, o = {}) {
  for (;;) {
    const S = genChains(lens, o), G = closure(S.edges), want = pick(o.targets || ANS5);
    let c1, c2;
    if (want === ANS5[2]) { const pr = eitherPair(S, G); if (!pr) continue; [c1, c2] = pr; }
    else {
      const w1 = want === ANS5[0] || want === ANS5[4] ? 'T' : 'N', w2 = want === ANS5[1] || want === ANS5[4] ? 'T' : 'N';
      c1 = conc(S, G, w1); c2 = conc(S, G, w2);
      if (!c1 || !c2 || samePair(c1, c2) && want !== ANS5[3]) continue;
    }
    if (cTxt(c1) === cTxt(c2)) continue;
    const v = verdict(G, c1, c2);
    if (o.noEither && v === ANS5[2]) continue;
    return { S, G, c1, c2, v };
  }
}
const whyEither = (G, c1, c2) => `I ও II একই জোড়া (${c1[0]}, ${c1[2]}); কোনোটিই একা নিশ্চিত নয়, কিন্তু দুটো মিলে সব সম্ভাবনা ঢাকে এবং একসাথে সত্য হতে পারে না → Either I or II`;
function twoSteps(Q, codeNote) {
  const { S, G, c1, c2, v } = Q;
  const st = [];
  if (codeNote) st.push(codeNote);
  st.push('নিয়ম: দুই অক্ষরের মাঝের পথে সব চিহ্ন একই দিকের হলে সম্পর্ক টানা যায় (একটিও > থাকলে ফল >); বিপরীত দিকের চিহ্ন এলে সম্পর্ক অনিশ্চিত — কারণ মাঝের অক্ষরটি দুজনের চেয়েই বড় (বা ছোট) হলে দুই প্রান্তের তুলনা জানা যায় না');
  st.push(`I. ${explain(S, c1)}`, `II. ${explain(S, c2)}`);
  if (v === ANS5[2]) st.push(whyEither(G, c1, c2));
  st.push(`উত্তর: ${v}`);
  return st;
}

// ---------- coded symbols ----------
const MEAN = {
  '>': ['is neither smaller than nor equal to', 'ছোটও নয়, সমানও নয়'],
  '≥': ['is not smaller than', 'ছোট নয়'],
  '=': ['is neither greater than nor smaller than', 'বড়ও নয়, ছোটও নয়'],
  '≤': ['is not greater than', 'বড় নয়'],
  '<': ['is neither greater than nor equal to', 'বড়ও নয়, সমানও নয়'],
};
const CSYM = ['@', '#', '$', '%', '★', '©', '&', 'δ'];
function codeBook() {
  const sy = sample(CSYM, 5), m = Object.fromEntries(RELS.map((r, i) => [r, sy[i]]));
  const order = shuffle(RELS);
  return {
    m,
    en: order.map((r) => `'P ${m[r]} Q' means 'P ${MEAN[r][0]} Q'`).join('; '),
    bn: order.map((r) => `'P ${m[r]} Q' মানে 'P, Q-এর চেয়ে ${MEAN[r][1]}'`).join('; '),
    note: `সংকেত খুলে লেখো: ${order.map((r) => `${m[r]} = ${r}`).join(', ')} (যেমন "ছোট নয়" = ≥, কারণ বড় বা সমান যেকোনোটি হতে পারে)`,
  };
}
const codeChain = (S, m) => S.chains.map(({ ch, ops }) => ch.map((x, i) => (i ? ` ${m[ops[i - 1]]} ${x}` : x)).join('')).join('; ');
const codeC = (c, m) => `${c[0]} ${m[c[1]]} ${c[2]}`;

function directQ(Q, lvlNote) {
  return fixed({
    en: `Statements: ${stTxt(Q.S)}. Conclusions: I. ${cTxt(Q.c1)} II. ${cTxt(Q.c2)}`,
    bn: `বিবৃতি: ${stTxt(Q.S)}। সিদ্ধান্ত: I. ${cTxt(Q.c1)} II. ${cTxt(Q.c2)} — কোনটি নিশ্চিতভাবে সত্য?`,
    opts: fiveToFour(Q.v), ans: Q.v, steps: twoSteps(Q),
    trick: lvlNote || 'শুধু দুই অক্ষরের মাঝের পথটুকু দেখো; বিপরীত দিকের চিহ্ন দেখলেই "সত্য নয়" — পুরো রাশি পড়ার দরকার নেই।',
  });
}
function codedQ(Q) {
  const B = codeBook();
  return fixed({
    en: `In the following question, ${B.en}. Statements: ${codeChain(Q.S, B.m)}. Conclusions: I. ${codeC(Q.c1, B.m)} II. ${codeC(Q.c2, B.m)}`,
    bn: `নিচের প্রশ্নে ${B.bn}। বিবৃতি: ${codeChain(Q.S, B.m)}। সিদ্ধান্ত: I. ${codeC(Q.c1, B.m)} II. ${codeC(Q.c2, B.m)}`,
    opts: fiveToFour(Q.v), ans: Q.v, steps: twoSteps(Q, `${B.note} → বিবৃতি: ${stTxt(Q.S)}`).slice(0, 7),
    trick: 'আগে প্রতিটি প্রতীকের পাশে আসল চিহ্ন লিখে নাও; তারপর সাধারণ inequality-র মতো সমাধান।',
  });
}

/** Pick targets (conclusions) so that exactly one candidate makes all of them definitely true. */
function chooseTargets(cands, evalG, vars) {
  const allT = [];
  for (const x of vars) for (const y of vars) if (x < y) for (const op of RELS) allT.push([x, op, y]);
  const Gs = cands.map(evalG);
  const W = allT.map((t) => cands.map((c, i) => (defTrue(Gs[i], t) ? i : -1)).filter((i) => i >= 0)).map((w, i) => ({ t: allT[i], w }));
  const useful = W.filter((x) => x.w.length >= 1 && x.w.length < cands.length);
  for (const a of shuffle(useful)) {
    if (a.w.length === 1 && Math.random() < 0.5) return { ts: [a.t], win: a.w[0] };
    for (const b of shuffle(useful).slice(0, 30)) {
      if (b === a || samePair(a.t, b.t)) continue;
      const both = a.w.filter((i) => b.w.includes(i));
      if (both.length === 1) return { ts: [a.t, b.t], win: both[0] };
    }
  }
  return null;
}

const types = [
  {
    id: 'direct2', lvl: 1, bn: 'সরল inequality: একটি শৃঙ্খল, দুই সিদ্ধান্ত',
    gen: () => directQ(twoConc([ri(4, 5)], { oneDir: Math.random() < 0.6, noEither: true, targets: [ANS5[0], ANS5[1], ANS5[3], ANS5[4]] }), 'একই দিকের চিহ্নে একটিও > থাকলে ফল >, সব ≥/= হলে ফল ≥ — চিহ্নগুলো গুনে নাও।'),
  },
  {
    id: 'relpair', lvl: 1, bn: 'দুই অক্ষরের নিশ্চিত সম্পর্ক কী',
    gen() {
      for (;;) {
        const S = genChains([ri(4, 6)]), G = closure(S.edges), [x, y] = sample(S.vars, 2);
        if (S.edges.some((e) => samePair(e, [x, '', y]))) continue;
        const s = strongest(G, x, y), none = 'No definite relation';
        const ans = s ? `${x} ${s} ${y}` : none;
        const all = [...RELS.map((r) => `${x} ${r} ${y}`), none];
        const keep = new Set([ans, ...sample(all.filter((a) => a !== ans), 3)]);
        return fixed({
          en: `Statement: ${stTxt(S)}. What is the definite relation between ${x} and ${y}?`,
          bn: `বিবৃতি: ${stTxt(S)}। ${x} ও ${y}-এর মধ্যে নিশ্চিত সম্পর্ক কোনটি?`,
          opts: all.filter((a) => keep.has(a)), ans,
          steps: ['শুধু দুই অক্ষরের মাঝের অংশটুকু নাও', pathLine(S, x, y), s ? `কেন ${s}: পথের সবচেয়ে "শক্ত" চিহ্নটাই ফল ঠিক করে (> থাকলে >, না থাকলে ≥, সব = হলে =)` : 'কেন সম্পর্ক নেই: মাঝের অক্ষরটি দুজনের চেয়েই বড়/ছোট, তাই দুই প্রান্তের যেকোনো সম্পর্ক সম্ভব', `উত্তর: ${ans}`],
          trick: 'পথে > ও < (বা ≥ ও ≤) দুটোই থাকলে উত্তর সবসময় "No definite relation"।',
        });
      }
    },
  },
  {
    id: 'deftrue', lvl: 1, bn: 'কোন সিদ্ধান্তটি নিশ্চিতভাবে সত্য',
    gen() {
      for (;;) {
        const S = genChains([ri(5, 6)]), G = closure(S.edges);
        const t = conc(S, G, 'T');
        if (!t) continue;
        const f = [];
        for (let g = 0; g < 40 && f.length < 3; g++) { const c = conc(S, G, 'N'); if (c && !f.some((x) => cTxt(x) === cTxt(c)) && cTxt(c) !== cTxt(t)) f.push(c); }
        if (f.length < 3) continue;
        const ans = cTxt(t);
        return mkS({
          en: `Statement: ${stTxt(S)}. Which of the following is definitely true?`,
          bn: `বিবৃতি: ${stTxt(S)}। নিচের কোনটি নিশ্চিতভাবে সত্য?`,
          ans, wrong: f.map(cTxt),
          steps: ['প্রতিটি অপশনের দুই অক্ষরের মাঝের পথ দেখো', explain(S, t), ...f.slice(0, 2).map((c) => explain(S, c)), `উত্তর ${ans}`],
          trick: 'যে অপশনে পথের চিহ্ন বিপরীতমুখী, বা ≥ থাকা সত্ত্বেও > দাবি করা — সেগুলো আগে বাদ।',
        });
      }
    },
  },
  {
    id: 'decodeq', lvl: 1, bn: 'সংকেত খুলে সরল রূপ লেখা',
    gen() {
      const S = genChains([ri(4, 5)]), B = codeBook(), ans = stTxt(S);
      const [a, b] = sample(RELS.filter((r) => S.chains[0].ops.includes(r)).concat(RELS).slice(0, 5), 2);
      const swap = (r) => (r === a ? b : r === b ? a : r);
      const mut = (f) => S.chains.map(({ ch, ops }) => chainTxt({ ch, ops: ops.map(f) })).join('; ');
      const wrong = [mut(swap), mut((r) => FLIP[r]), mut((r) => (r === '≥' ? '>' : r === '≤' ? '<' : r === '>' ? '≥' : r === '<' ? '≤' : r))].filter((x) => x !== ans);
      return mkS({
        en: `${B.en}. Which of the following is the correct direct form of '${codeChain(S, B.m)}'?`,
        bn: `${B.bn}। '${codeChain(S, B.m)}'-এর সঠিক সরল রূপ কোনটি?`,
        ans, wrong: [...wrong, mut((r) => (r === '=' ? '≥' : r)), S.chains.map(({ ch, ops }) => chainTxt({ ch, ops: ops.map((r, i) => (i === 0 ? FLIP[r] === r ? '>' : FLIP[r] : r)) })).join('; '), S.chains.map(({ ch, ops }) => chainTxt({ ch, ops: ops.map((r, i) => (i === ops.length - 1 ? (r === '=' ? '<' : FLIP[r]) : r)) })).join('; ')],
        steps: [B.note, 'কেন: "ছোট নয়" মানে বড় অথবা সমান (≥); "বড়ও নয়, সমানও নয়" মানে শুধু ছোট (<) — প্রতিটি "নয়" একটি সম্ভাবনা বাদ দেয়', `প্রতিটি প্রতীক বদলে: ${ans}`, `উত্তর ${ans}`],
        trick: '"neither … nor" থাকলে দুটি সম্ভাবনা বাদ → একটিই বাকি (>, = বা <); একটি "not" থাকলে দুটি বাকি (≥ বা ≤)।',
      });
    },
  },
  {
    id: 'direct', lvl: 2, bn: 'মিশ্র বিবৃতি ও Either–or',
    gen: () => directQ(twoConc([ri(3, 4), ri(3, 4)])),
  },
  {
    id: 'coded', lvl: 2, bn: 'সংকেতযুক্ত inequality (@ # $ …)',
    gen: () => codedQ(twoConc([ri(3, 4), 3])),
  },
  {
    id: 'deffalse', lvl: 2, bn: 'কোনটি নিশ্চিতভাবে মিথ্যা',
    gen() {
      for (;;) {
        const S = genChains([ri(3, 4), ri(3, 4)]), G = closure(S.edges);
        let t = null;
        for (let g = 0; g < 40 && !t; g++) { const [x, y] = sample(S.vars, 2), op = pick(RELS); if (defFalse(G, [x, op, y]) && !S.edges.some((e) => samePair(e, [x, '', y]))) t = [x, op, y]; }
        if (!t) continue;
        const f = [];
        for (let g = 0; g < 60 && f.length < 3; g++) { const [x, y] = sample(S.vars, 2), c = [x, pick(RELS), y]; if (!defFalse(G, c) && !f.some((z) => cTxt(z) === cTxt(c)) && cTxt(c) !== cTxt(t)) f.push(c); }
        if (f.length < 3) continue;
        const neg = strongest(G, t[0], t[2]);
        return mkS({
          en: `Statements: ${stTxt(S)}. Which of the following is definitely false?`,
          bn: `বিবৃতি: ${stTxt(S)}। নিচের কোনটি নিশ্চিতভাবে মিথ্যা?`,
          ans: cTxt(t), wrong: f.map(cTxt),
          steps: ['"নিশ্চিতভাবে মিথ্যা" মানে আসল নিশ্চিত সম্পর্ক অপশনের ঠিক উল্টো — শুধু "সত্য নয়" হলেই চলবে না', `${t[0]} ও ${t[2]}-এর নিশ্চিত সম্পর্ক: ${t[0]} ${neg} ${t[2]}`, `তাই ${cTxt(t)} কখনোই সত্য হতে পারে না → নিশ্চিতভাবে মিথ্যা`, `অন্য অপশনগুলো কোনো না কোনো ক্ষেত্রে সত্য হতে পারে (যেমন ${cTxt(f[0])})`, `উত্তর ${cTxt(t)}`],
          trick: 'সম্পর্কহীন (বিপরীত চিহ্নের) জোড়া কখনো "নিশ্চিত মিথ্যা" নয় — সেগুলো আগে বাদ দাও।',
        });
      }
    },
  },
  {
    id: 'blank', lvl: 2, bn: 'ফাঁকা ঘরে কোন চিহ্ন বসবে',
    gen() {
      for (;;) {
        const S = genChains([ri(5, 6)]), k = ri(0, S.chains[0].ops.length - 1);
        const withOp = (op) => S.chains[0].ops.map((o, i) => (i === k ? op : o));
        const evalG = (op) => closure(S.chains[0].ops.map((o, i) => [S.chains[0].ch[i], i === k ? op : o, S.chains[0].ch[i + 1]]));
        const pick1 = chooseTargets(RELS, evalG, S.vars);
        if (!pick1) continue;
        const ans = RELS[pick1.win], opts = RELS.filter((r) => r === ans || Math.random() < 0.9).slice(0, 5);
        const keep = new Set([ans, ...sample(RELS.filter((r) => r !== ans), 3)]);
        const shown = S.chains[0].ch.map((x, i) => (i ? ` ${i - 1 === k ? '_' : S.chains[0].ops[i - 1]} ${x}` : x)).join('');
        const filled = chainTxt({ ch: S.chains[0].ch, ops: withOp(ans) });
        const tsT = pick1.ts.map(cTxt).join(' এবং '), tsE = pick1.ts.map(cTxt).join("' and '");
        return fixed({
          en: `Which sign should be placed in the blank so that '${tsE}' ${pick1.ts.length > 1 ? 'are' : 'is'} definitely true? ${shown}`,
          bn: `ফাঁকা ঘরে কোন চিহ্ন বসালে '${tsT}' নিশ্চিতভাবে সত্য হবে? ${shown}`,
          opts: RELS.filter((r) => keep.has(r)), ans,
          steps: ['প্রতিটি অপশনের চিহ্ন বসিয়ে লক্ষ্য-সিদ্ধান্তের পথ যাচাই করো', `"${ans}" বসালে: ${filled}`, ...pick1.ts.map((t) => explain({ edges: S.chains[0].ops.map((o, i) => [S.chains[0].ch[i], i === k ? ans : o, S.chains[0].ch[i + 1]]) }, t)), 'বাকি চিহ্নে অন্তত একটি সিদ্ধান্ত নিশ্চিত হয় না (দিক উল্টে যায় বা = এর জায়গায় >/≥ প্রয়োজন)', `উত্তর ${ans}`],
          trick: 'লক্ষ্যে > চাইলে পথে অন্তত একটি strict চিহ্ন লাগবে; = চাইলে পথের সব চিহ্ন = হতে হবে।',
        });
      }
    },
  },
  {
    id: 'count', lvl: 2, bn: 'কতগুলো সিদ্ধান্ত সত্য',
    gen() {
      const LBL = ['None', 'Only one', 'Only two', 'Only three', 'All four'];
      for (;;) {
        const S = genChains([ri(3, 4), ri(3, 4)]), G = closure(S.edges), n = ri(0, 4), cs = [];
        for (let i = 0; i < 4; i++) { const c = conc(S, G, i < n ? 'T' : 'N'); if (c && !cs.some((z) => samePair(z, c))) cs.push(c); }
        if (cs.length < 4) continue;
        const sh = shuffle(cs), k = sh.filter((c) => defTrue(G, c)).length, ans = LBL[k], drop = pick(LBL.filter((x) => x !== ans));
        return fixed({
          en: `Statements: ${stTxt(S)}. How many of the following conclusions are definitely true? ${sh.map((c, i) => `${['I', 'II', 'III', 'IV'][i]}. ${cTxt(c)}`).join(' ')}`,
          bn: `বিবৃতি: ${stTxt(S)}। নিচের কতগুলো সিদ্ধান্ত নিশ্চিতভাবে সত্য? ${sh.map((c, i) => `${['I', 'II', 'III', 'IV'][i]}. ${cTxt(c)}`).join(' ')}`,
          opts: LBL.filter((x) => x !== drop), ans,
          steps: ['প্রতিটি সিদ্ধান্ত আলাদা করে পথ-নিয়মে যাচাই করো', ...sh.map((c) => explain(S, c)), `সত্য: ${k}টি → উত্তর ${ans}`],
          trick: 'বিবৃতিতে নেই এমন অক্ষর-জোড়া, বা বিপরীত চিহ্নের পথ — এক নজরে মিথ্যা; শুধু বাকিগুলো খুঁটিয়ে দেখো।',
        });
      }
    },
  },
  {
    id: 'eitherpair', lvl: 2, bn: 'কোন জোড়া Either–or তৈরি করে',
    gen() {
      for (;;) {
        const S = genChains([ri(3, 4), ri(3, 4)]), G = closure(S.edges), pr = eitherPair(S, G);
        if (!pr) continue;
        const ans = `${cTxt(pr[0])}, ${cTxt(pr[1])}`, bad = [];
        for (let g = 0; g < 80 && bad.length < 3; g++) {
          const [x, y] = sample(S.vars, 2), o1 = pick(RELS), o2 = pick(RELS.filter((r) => r !== o1));
          const c1 = [x, o1, y], c2 = Math.random() < 0.8 ? [x, o2, y] : [y, o2, x];
          const t = `${cTxt(c1)}, ${cTxt(c2)}`;
          if (!eitherOr(G, c1, c2) && t !== ans && !bad.includes(t)) bad.push(t);
        }
        if (bad.length < 3) continue;
        const P = possible(G, pr[0][0], pr[0][2]);
        return mkS({
          en: `Statements: ${stTxt(S)}. Which pair of conclusions forms an 'Either–or' case?`,
          bn: `বিবৃতি: ${stTxt(S)}। কোন সিদ্ধান্ত-জোড়া 'Either–or' গঠন করে?`,
          ans, wrong: bad,
          steps: ['Either–or-এর তিন শর্ত: (1) একই দুই অক্ষর, (2) কোনোটিই একা নিশ্চিত নয়, (3) দুটো মিলে সব সম্ভাবনা ঢাকে কিন্তু একসাথে সত্য হয় না', pathLine(S, pr[0][0], pr[0][2]), `সম্ভাব্য সম্পর্ক: ${P.map((r) => ({ gt: '>', eq: '=', lt: '<' })[r]).join(', ')}`, `${ans}: দুটো মিলে ঠিক এই সম্ভাবনাগুলো ঢাকে → Either–or`, `উত্তর ${ans}`],
          trick: 'সাধারণ জোড়া: (≥ জানা) → ">" ও "="; (সম্পর্ক নেই) → "≥" ও "<" বা "≤" ও ">"।',
        });
      }
    },
  },
  {
    id: 'combined3', lvl: 3, bn: 'তিন বিবৃতি একসাথে (Mains)',
    gen: () => directQ(twoConc([ri(3, 4), ri(3, 4), 3]), 'বড় রাশিতে আগে দুই অক্ষরের মাঝের পথটুকু আলাদা করে লেখো — বাকি বিবৃতি উপেক্ষা করো।'),
  },
  {
    id: 'coded3', lvl: 3, bn: 'সংকেতযুক্ত মিশ্র বিবৃতি (Mains)',
    gen: () => codedQ(twoConc([ri(3, 4), ri(3, 4), 3])),
  },
  {
    id: 'whichexp', lvl: 3, bn: 'কোন রাশিতে সিদ্ধান্তগুলো নিশ্চিত সত্য',
    gen() {
      for (;;) {
        const vars = sample(LET, ri(5, 6));
        const mkChain = () => { const ch = shuffle(vars), ops = Array.from({ length: ch.length - 1 }, () => pick(W5)); return { ch, ops }; };
        const right = mkChain(), cands = [right];
        for (let g = 0; g < 30 && cands.length < 4; g++) {
          const c = Math.random() < 0.6 ? { ch: right.ch, ops: right.ops.map((o) => (Math.random() < 0.35 ? pick(RELS) : o)) } : mkChain();
          if (!cands.some((x) => chainTxt(x) === chainTxt(c))) cands.push(c);
        }
        if (cands.length < 4) continue;
        const eg = (c) => closure(c.ops.map((o, i) => [c.ch[i], o, c.ch[i + 1]]));
        const ch = chooseTargets(cands, eg, vars);
        if (!ch) continue;
        const win = cands[ch.win], ans = chainTxt(win), tsE = ch.ts.map(cTxt).join("' and '"), tsB = ch.ts.map(cTxt).join(' এবং ');
        const loser = cands.find((c) => c !== win);
        const eW = { edges: win.ops.map((o, i) => [win.ch[i], o, win.ch[i + 1]]) }, eL = { edges: loser.ops.map((o, i) => [loser.ch[i], o, loser.ch[i + 1]]) };
        const failT = ch.ts.find((t) => !defTrue(closure(eL.edges), t)) || ch.ts[0];
        return mkS({
          en: `Which of the following expressions makes '${tsE}' definitely true?`,
          bn: `নিচের কোন রাশিতে '${tsB}' নিশ্চিতভাবে সত্য হবে?`,
          ans, wrong: cands.filter((c) => c !== win).map(chainTxt),
          steps: ['প্রতিটি অপশনে লক্ষ্য-সিদ্ধান্তের দুই অক্ষরের মাঝের পথ দেখো; একটিও ব্যর্থ হলে অপশন বাদ', ...ch.ts.map((t) => explain(eW, t)), `ভুল অপশনের উদাহরণ: ${chainTxt(loser)} → ${explain(eL, failT)}`, `উত্তর ${ans}`],
          trick: 'প্রথম লক্ষ্য দিয়ে সব অপশন ছাঁকো, তারপর বাকি অপশনে দ্বিতীয় লক্ষ্য — দুই ধাপে দ্রুত হয়।',
        });
      }
    },
  },
  {
    id: 'falseexp', lvl: 3, bn: 'কোন রাশিতে সিদ্ধান্তটি নিশ্চিত মিথ্যা',
    gen() {
      for (;;) {
        const vars = sample(LET, ri(5, 6)), [x, y] = sample(vars, 2), op = pick(['≥', '≤', '>', '<']), t = [x, op, y];
        const mkChain = () => { const ch = shuffle(vars), ops = Array.from({ length: ch.length - 1 }, () => pick(W5)); return { ch, ops }; };
        const eg = (c) => closure(c.ops.map((o, i) => [c.ch[i], o, c.ch[i + 1]]));
        const cands = [];
        for (let g = 0; g < 200 && cands.length < 40; g++) cands.push(mkChain());
        const F = cands.filter((c) => defFalse(eg(c), t)), NF = cands.filter((c) => !defFalse(eg(c), t));
        if (!F.length || NF.length < 3) continue;
        const win = F[0], wr = NF.slice(0, 3), ans = chainTxt(win);
        const eW = { edges: win.ops.map((o, i) => [win.ch[i], o, win.ch[i + 1]]) }, real = strongest(eg(win), x, y);
        return mkS({
          en: `In which of the following expressions will the expression '${cTxt(t)}' be definitely false?`,
          bn: `নিচের কোন রাশিতে '${cTxt(t)}' নিশ্চিতভাবে মিথ্যা হবে?`,
          ans, wrong: wr.map(chainTxt),
          steps: [`'${cTxt(t)}' নিশ্চিত মিথ্যা মানে উল্টো সম্পর্ক ${x} ${{ '≥': '<', '≤': '>', '>': '≤', '<': '≥' }[op]} ${y} সব ক্ষেত্রে সত্য হতে হবে`, pathLine(eW, x, y), `${ans}-এ ${x} ${real} ${y} নিশ্চিত, তাই ${cTxt(t)} কখনো সত্য নয়`, 'অন্য অপশনে পথের চিহ্ন বিপরীতমুখী বা দুর্বল, তাই সিদ্ধান্তটি কখনো কখনো সত্য হতে পারে', `উত্তর ${ans}`],
          trick: `${cTxt(t)} মিথ্যা প্রমাণ করতে ${x} ${{ '≥': '<', '≤': '>', '>': '≤', '<': '≥' }[op]} ${y} নিশ্চিত কিনা খোঁজো — "সম্পর্ক নেই" মানে মিথ্যা নয়।`,
        });
      }
    },
  },
  {
    id: 'blank2', lvl: 3, bn: 'দুটি ফাঁকা ঘরে চিহ্ন-জোড়া',
    gen() {
      for (;;) {
        const S = genChains([ri(5, 6)]), n = S.chains[0].ops.length, [k1, k2] = sample([...Array(n).keys()], 2).sort((a, b) => a - b);
        const pairs = [];
        for (const a of RELS) for (const b of RELS) pairs.push([a, b]);
        const cand = shuffle(pairs).slice(0, 12);
        const opsOf = (p) => S.chains[0].ops.map((o, i) => (i === k1 ? p[0] : i === k2 ? p[1] : o));
        const evalG = (p) => closure(opsOf(p).map((o, i) => [S.chains[0].ch[i], o, S.chains[0].ch[i + 1]]));
        const ch = chooseTargets(cand, evalG, S.vars);
        if (!ch) continue;
        const win = cand[ch.win], others = cand.filter((p, i) => i !== ch.win && !ch.ts.every((t) => defTrue(evalG(p), t)));
        if (others.length < 3) continue;
        const fmt = (p) => `${p[0]}, ${p[1]}`, ans = fmt(win);
        const shown = S.chains[0].ch.map((x, i) => (i ? ` ${i - 1 === k1 || i - 1 === k2 ? '_' : S.chains[0].ops[i - 1]} ${x}` : x)).join('');
        const tsE = ch.ts.map(cTxt).join("' and '"), tsB = ch.ts.map(cTxt).join(' এবং ');
        const eW = { edges: opsOf(win).map((o, i) => [S.chains[0].ch[i], o, S.chains[0].ch[i + 1]]) };
        return mkS({
          en: `Which of the following pairs of signs should be placed in the two blanks (in the same order) so that '${tsE}' ${ch.ts.length > 1 ? 'are' : 'is'} definitely true? ${shown}`,
          bn: `দুটি ফাঁকা ঘরে (একই ক্রমে) কোন চিহ্ন-জোড়া বসালে '${tsB}' নিশ্চিতভাবে সত্য হবে? ${shown}`,
          ans, wrong: shuffle(others).slice(0, 3).map(fmt),
          steps: ['প্রতিটি অপশনের চিহ্ন-জোড়া বসিয়ে লক্ষ্যের পথ দেখো', `"${ans}" বসালে: ${chainTxt({ ch: S.chains[0].ch, ops: opsOf(win) })}`, ...ch.ts.map((t) => explain(eW, t)), 'অন্য জোড়ায় অন্তত একটি সিদ্ধান্তের পথে দিক উল্টে যায় বা প্রয়োজনীয় strict চিহ্ন থাকে না', `উত্তর ${ans}`],
          trick: 'লক্ষ্যের পথে যে ফাঁকা ঘর পড়ে না, সেখানে যেকোনো চিহ্ন চলে — তাই আগে পথে পড়া ঘরটি ঠিক করো।',
        });
      }
    },
  },
];

const lessons = [
  {
    t: 'শূন্য থেকে: inequality-র চিহ্ন ও প্রশ্নের ধরন', lvl: 1, drill: ['relpair', 'direct2'],
    points: [
      'প্রশ্ন দেখতে কেমন: "A > B ≥ C = D" দেওয়া, তারপর জিজ্ঞাসা "A > D কি নিশ্চিত সত্য?"',
      'চিহ্নগুলো: > (বড়), < (ছোট), ≥ (বড় অথবা সমান), ≤ (ছোট অথবা সমান), = (সমান)।',
      '"নিশ্চিতভাবে সত্য" মানে যেকোনো সম্ভাব্য মান বসালেও সত্য — একটিও ব্যতিক্রম চলবে না।',
      'মূল নিয়ম: দুই অক্ষরের মাঝের পথে সব চিহ্ন একই দিকের (> ≥ = বা < ≤ =) হলে সম্পর্ক টানা যায়।',
      'কেন কাজ করে: A > B এবং B ≥ C হলে A, B-এর চেয়ে বড় আর B, C-এর চেয়ে কম নয় — তাই A নিশ্চয়ই C-এর চেয়ে বড়; সিঁড়ির মতো এক দিকে নামছি।',
      'ফলের চিহ্ন: পথে একটিও > থাকলে ফল >; কোনো > নেই কিন্তু ≥ আছে তো ফল ≥; সব = হলে ফল =।',
      'বিপরীত দিকের চিহ্ন (A > B < C) এলে A ও C-এর কোনো নিশ্চিত সম্পর্ক নেই — কেন: B দুজনের চেয়েই ছোট, কিন্তু A আর C-এর মধ্যে কে বড় বলা যায় না।',
    ],
    formula: ['Same direction (> ≥ =): any > ⇒ result >, else ≥, all = ⇒ =', 'Opposite directions (> with <, ≥ with ≤): no definite relation', '"Definitely true" = true in every possible case'],
    exs: [
      { q: 'A > B ≥ C = D: A ও D-এর সম্পর্ক?', steps: ['পথ: A > B ≥ C = D', 'সব চিহ্ন একই দিকে, একটি > আছে', 'A > D নিশ্চিত'] },
      { q: 'P ≥ Q < R: P ও R?', steps: ['পথে ≥ আর < — বিপরীত দিক', 'Q দুজনের চেয়েই ছোট/সমান, তাই P ও R-এর তুলনা জানা নেই', 'কোনো নিশ্চিত সম্পর্ক নেই'] },
    ],
  },
  {
    t: 'সিদ্ধান্ত যাচাই: সত্য, মিথ্যা, নিশ্চিত নয়', lvl: 1, drill: ['deftrue', 'deffalse', 'direct2'],
    points: [
      'তিন অবস্থা: নিশ্চিত সত্য (সব ক্ষেত্রে সত্য), নিশ্চিত মিথ্যা (কোনো ক্ষেত্রেই সত্য নয়), অনিশ্চিত (কখনো সত্য, কখনো নয়)।',
      'A ≥ C জানা থাকলে "A > C" নিশ্চিত সত্য নয় — কারণ A = C-ও সম্ভব।',
      'A > C জানা থাকলে "A ≥ C" নিশ্চিত সত্য — কারণ > হলে ≥ এমনিতেই সত্য (≥ মানে বড় অথবা সমান, বড় তো আছেই)।',
      '"নিশ্চিত মিথ্যা" হতে হলে আসল সম্পর্ক ঠিক উল্টো হতে হবে (যেমন A > C জানা, সিদ্ধান্ত A ≤ C)।',
      'সম্পর্কহীন জোড়ার যেকোনো সিদ্ধান্ত অনিশ্চিত — সত্যও নয়, মিথ্যাও নয়।',
    ],
    exs: [
      { q: 'K ≥ L = M > N: (i) K > N (ii) L ≥ N (iii) K > M', steps: ['K → N: ≥, =, > → একটি > আছে → K > N ✓', 'L → N: =, > → L > N, তাই L ≥ N-ও ✓', 'K → M: ≥, = → K ≥ M; K > M নিশ্চিত নয় ✗'] },
    ],
  },
  {
    t: 'Either–or: কখন দুটো মিলে উত্তর', lvl: 2, drill: ['eitherpair', 'direct'],
    points: [
      'দুটি সিদ্ধান্ত একা নিশ্চিত নয়, কিন্তু দুটোর একটি অবশ্যই সত্য — তখন "Either I or II"।',
      'তিন শর্ত: (1) একই দুই অক্ষর, (2) কোনোটিই একা নিশ্চিত নয়, (3) দুটো মিলে সব সম্ভাবনা ঢাকে এবং একসাথে সত্য হয় না।',
      'সাধারণ রূপ 1: A ≥ B জানা → I: A > B, II: A = B → Either (কারণ ≥ মানে ঠিক এই দুটি সম্ভাবনা)।',
      'সাধারণ রূপ 2: A ও B-এর সম্পর্ক নেই → I: A ≥ B, II: A < B → Either (দুটো মিলে >, =, < সব ঢাকে)।',
      'কেন অন্য অক্ষর-জোড়ায় Either হয় না: আলাদা জোড়ার সিদ্ধান্ত একে অপরের পরিপূরক হতে পারে না।',
      'ফাঁদ: I: A > B, II: A < B (সম্পর্কহীন হলে) — = বাদ পড়ে, তাই Either নয়।',
    ],
    exs: [
      { q: 'P ≥ Q = R; I: P > R, II: P = R', steps: ['P → R: ≥, = → P ≥ R', 'P > R নিশ্চিত নয়, P = R-ও নিশ্চিত নয়', 'দুটো মিলে ≥ পুরোটা ঢাকে → Either I or II'] },
      { q: 'A > B < C; I: A ≥ C, II: A < C', steps: ['A → C: >, < → সম্পর্ক নেই', 'I ও II একই জোড়া, একসাথে সত্য হয় না, মিলে সব ঢাকে', 'Either I or II'] },
    ],
  },
  {
    t: 'মিশ্র ও একাধিক বিবৃতি', lvl: 2, drill: ['direct', 'count', 'combined3'],
    points: [
      'একাধিক বিবৃতি থাকলে সাধারণ অক্ষর দিয়ে জুড়ে একটি বড় শৃঙ্খল/গাছ কল্পনা করো।',
      'সিদ্ধান্তের দুই অক্ষর খুঁজে তাদের মাঝের পথটুকু লেখো — বাকি অংশ অপ্রয়োজনীয়।',
      'কেন শুধু পথ: এই প্রশ্নগুলোতে দুই অক্ষর একটিমাত্র পথে যুক্ত; পথের বাইরের অক্ষর তাদের তুলনায় কোনো তথ্য দেয় না।',
      'পথে বিবৃতির চিহ্নকে উল্টো দিক থেকে পড়লে চিহ্নও উল্টে যায় (B < A মানে A > B)।',
    ],
    exs: [
      { q: 'A ≥ B > C; D < B ≤ E: A ও D?', steps: ['পথ: A ≥ B, B > D (D < B উল্টে)', 'একই দিক, > আছে', 'A > D'] },
    ],
  },
  {
    t: 'সংকেতযুক্ত inequality (Coded)', lvl: 2, drill: ['decodeq', 'coded', 'coded3'],
    points: [
      'প্রতীকগুলো (@ # $ % ★) শব্দে সংজ্ঞায়িত: যেমন "P @ Q মানে P, Q-এর চেয়ে ছোট নয়"।',
      'অনুবাদের নিয়ম: "ছোট নয়" = ≥, "বড় নয়" = ≤; "ছোটও নয়, সমানও নয়" = >; "বড়ও নয়, সমানও নয়" = <; "বড়ও নয়, ছোটও নয়" = =।',
      'কেন: তিনটি সম্ভাবনা (বড়, সমান, ছোট) থেকে প্রতিটি "নয়" একটি করে বাদ দেয়; যা বাকি থাকে সেটাই চিহ্ন।',
      'ধাপ: আগে প্রতীক-টেবিল লেখো, তারপর বিবৃতি ও সিদ্ধান্ত দুটোই সরল রূপে রূপান্তর করো, তারপর সাধারণ পদ্ধতি।',
    ],
    formula: ['not smaller ⇒ ≥', 'not greater ⇒ ≤', 'neither smaller nor equal ⇒ >', 'neither greater nor equal ⇒ <', 'neither greater nor smaller ⇒ ='],
    exs: [
      { q: "'P # Q' = P ছোট নয়, 'P $ Q' = P বড়ও নয় সমানও নয়। A # B $ C?", steps: ['# = ≥, $ = <', 'A ≥ B < C', 'A ও C: বিপরীত দিক → সম্পর্ক নেই'] },
    ],
  },
  {
    t: 'ফাঁকা ঘর ও কোন রাশি সঠিক', lvl: 3, drill: ['blank', 'blank2', 'whichexp', 'falseexp'],
    points: [
      'ফাঁকা ঘরের প্রশ্ন: প্রতিটি অপশনের চিহ্ন বসিয়ে লক্ষ্য-সিদ্ধান্ত পরীক্ষা করো।',
      'লক্ষ্যে > চাইলে পথে অন্তত একটি > লাগবে এবং কোনো বিপরীত চিহ্ন চলবে না; = চাইলে পথের সব চিহ্ন =।',
      'লক্ষ্যে ≥ চাইলে পথে <, ≤ চলবে না; > বা ≥ বা = সবই চলবে — তাই এক চিহ্নের উত্তর পেতে দুটি লক্ষ্য দেওয়া হয়।',
      '"কোন রাশিতে সত্য" প্রশ্নে প্রথম লক্ষ্য দিয়ে সব অপশন ছাঁকো, তারপর বাকিগুলোতে দ্বিতীয়।',
      '"নিশ্চিত মিথ্যা" প্রশ্নে উল্টো সম্পর্ক নিশ্চিত কিনা খোঁজো (A ≥ B মিথ্যা ⇔ A < B নিশ্চিত)।',
    ],
    exs: [
      { q: 'A > B _ C ≥ D: কোন চিহ্নে B ≥ D এবং C ≥ B দুটোই নিশ্চিত? (অপশন: >, <, =, ≤)', steps: ['C ≥ B চাই → ফাঁকায় = বা ≤ (B ≤ C) লাগবে; > বাদ', 'B ≥ D চাই → পথ B _ C ≥ D একই দিকে হতে হবে → < ও ≤ বাদ (দিক উল্টে যায়)', 'দুটো শর্তেই টেকে শুধু =: A > B = C ≥ D', 'উত্তর ='] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['combined3', 'coded3', 'whichexp', 'eitherpair'],
    points: [
      'শুধু পথ: সিদ্ধান্তের দুই অক্ষরের মাঝের অংশটুকুতে চোখ রাখো।',
      'বিপরীত দিকের চিহ্ন দেখলেই "সত্য নয়" — বাকি হিসাবের দরকার নেই।',
      'Either চেক তখনই করো যখন I ও II একই অক্ষর-জোড়া নিয়ে এবং দুটোই একা ব্যর্থ।',
      'Coded প্রশ্নে প্রতীক-টেবিল একবার লিখে নাও; প্রতিটি প্রশ্নে আবার পড়ো না।',
      'অপশন বাদ: "সম্পর্কহীন জোড়া" কখনো নিশ্চিত সত্য বা নিশ্চিত মিথ্যা নয়।',
      'স্মৃতি-সূত্র: "এক দিকে নামো, একটা > পেলেই >"।',
    ],
    exs: [
      { q: 'M ≥ N > O; O = P ≤ Q; Q < R — I: M > P, II: R > O', steps: ['M → P: ≥, >, = → M > P ✓', 'R → O: R > Q (Q < R উল্টে), Q ≥ P (P ≤ Q উল্টে), P = O → >, ≥, = → R > O ✓', 'Both I and II'] },
    ],
  },
];

const notes = {
  concept: [
    'Inequality-তে অক্ষরগুলোর মান জানা নেই, শুধু তুলনা জানা — প্রশ্ন হলো কোন তুলনা "সব ক্ষেত্রে" সত্য।',
    'পাঁচ চিহ্ন: >, ≥, =, ≤, <; ≥ মানে "ছোট নয়", ≤ মানে "বড় নয়"।',
    'পথ-নিয়ম: একই দিকের চিহ্ন হলে সম্পর্ক এগোয়; একটি > থাকলেই ফল >।',
    'বিপরীত দিকের চিহ্ন হলে সম্পর্ক নেই।',
    'নিশ্চিত সত্য, নিশ্চিত মিথ্যা ও অনিশ্চিত — তিনটি আলাদা অবস্থা।',
    'Either–or: একই জোড়া, কেউ একা নিশ্চিত নয়, দুটো মিলে সব সম্ভাবনা ঢাকে ও পরস্পর বর্জনশীল।',
    'Coded প্রশ্ন আসলে সাধারণ প্রশ্ন — অনুবাদ করলেই হয়।',
    'ফাঁকা ঘর / কোন রাশি: অপশন বসিয়ে পথ-নিয়মে যাচাই।',
  ],
  patterns: [
    { name: 'সরল শৃঙ্খল, দুই সিদ্ধান্ত', identify: 'একটি লাইনে A > B ≥ C … এবং I, II', method: ['প্রতিটি সিদ্ধান্তের পথ', 'দিক ও শক্তি দেখো'], ex: { q: 'A ≥ B > C = D; I: A > D, II: B ≥ D', steps: ['A → D: ≥ > = → A > D ✓', 'B → D: > = → B > D ⇒ B ≥ D ✓', 'Both'] }, types: ['direct2'] },
    { name: 'দুই অক্ষরের নিশ্চিত সম্পর্ক', identify: '"What is the relation between A and E?"', method: ['পথ লেখো', 'সবচেয়ে শক্ত চিহ্ন'], ex: { q: 'A = B ≥ C ≥ D: A ও D?', steps: ['=, ≥, ≥', 'A ≥ D'] }, types: ['relpair'] },
    { name: 'কোনটি নিশ্চিত সত্য', identify: 'চার অপশনে চারটি সম্পর্ক', method: ['বিপরীত-চিহ্নের অপশন বাদ', 'দুর্বল চিহ্নে শক্ত দাবি বাদ'], ex: { q: 'P > Q ≥ R: P ≥ R? P > R?', steps: ['P → R: >, ≥ → P > R', 'দুটোই সত্য (P > R ⇒ P ≥ R)'] }, types: ['deftrue'] },
    { name: 'কোনটি নিশ্চিত মিথ্যা', identify: '"definitely false"', method: ['নিশ্চিত সম্পর্ক বের করো', 'তার উল্টো দাবিই নিশ্চিত মিথ্যা'], trap: 'সম্পর্কহীন জোড়াকে মিথ্যা ধরা', ex: { q: 'A > B = C: C ≥ A?', steps: ['C < A নিশ্চিত', 'C ≥ A কখনো সত্য নয় → নিশ্চিত মিথ্যা'] }, types: ['deffalse'] },
    { name: 'Either–or (≥ ভাঙা)', identify: 'পথ থেকে ≥ বা ≤ পাওয়া যায়, সিদ্ধান্তে > ও =', method: ['একই জোড়া কিনা দেখো', 'দুটো মিলে ≥ কিনা'], ex: { q: 'A ≥ B = C; I: A > C, II: A = C', steps: ['A ≥ C', 'Either I or II'] }, types: ['direct', 'eitherpair'] },
    { name: 'Either–or (সম্পর্কহীন)', identify: 'পথে বিপরীত চিহ্ন, সিদ্ধান্তে ≥ ও < (বা ≤ ও >)', method: ['সম্পর্ক নেই নিশ্চিত করো', 'সিদ্ধান্ত দুটো পরিপূরক কিনা'], trap: '> ও < জোড়া (= বাদ পড়ে) Either নয়', ex: { q: 'A > B < C; I: A ≥ C, II: A < C', steps: ['সম্পর্ক নেই', 'পরিপূরক → Either'] }, types: ['eitherpair'] },
    { name: 'মিশ্র বিবৃতি (দুই লাইন)', identify: 'দুটি আলাদা বিবৃতি, একটি সাধারণ অক্ষর', method: ['সাধারণ অক্ষরে জোড়া দাও', 'পথ-নিয়ম'], ex: { q: 'A > B ≥ C; D ≤ B', steps: ['A → D: A > B ≥ D', 'A > D'] }, types: ['direct'] },
    { name: 'তিন বিবৃতি (Mains)', identify: 'তিনটি বিবৃতি, 7–9টি অক্ষর', method: ['শুধু প্রয়োজনীয় পথ বের করো'], ex: { q: 'P ≥ Q; Q > R = S; S ≤ T', steps: ['P → S: ≥, >, = → P > S'] }, types: ['combined3'] },
    { name: 'কতগুলো সিদ্ধান্ত সত্য', identify: '"How many of the conclusions are true"', method: ['প্রতিটি আলাদা যাচাই', 'গোনো'], ex: { q: 'A > B > C: A > C, C < B, A = B, B ≥ A', steps: ['সত্য: A > C, C < B', 'উত্তর 2'] }, types: ['count'] },
    { name: 'সংকেত অনুবাদ', identify: "'P @ Q means P is not greater than Q' ধরনের সংজ্ঞা", method: ['প্রতিটি "নয়" একটি সম্ভাবনা বাদ', 'যা বাকি সেটাই চিহ্ন'], ex: { q: '"neither greater than nor equal to"', steps: ['বড় বাদ, সমান বাদ', 'বাকি: ছোট → <'] }, types: ['decodeq'] },
    { name: 'Coded inequality', identify: 'বিবৃতি ও সিদ্ধান্ত প্রতীকে', method: ['প্রতীক-টেবিল', 'সরল রূপে রূপান্তর', 'পথ-নিয়ম'], ex: { q: '@ = ≥, % = <: A @ B % C; I: A % C', steps: ['A ≥ B < C', 'বিপরীত দিক → A < C নিশ্চিত নয়'] }, types: ['coded', 'coded3'] },
    { name: 'এক ফাঁকা ঘরে চিহ্ন', identify: '"Which sign should replace the blank"', method: ['অপশন বসাও', 'লক্ষ্যের পথ যাচাই'], shortcut: 'লক্ষ্যে > চাইলে পথে strict চিহ্ন বাধ্যতামূলক', ex: { q: 'A ≥ B _ C = D; A > D চাই', steps: ['≥ ও = থাকায় strict চিহ্ন দরকার', 'ফাঁকায় > বসালে A > D ✓'] }, types: ['blank'] },
    { name: 'দুই ফাঁকা ঘরে চিহ্ন-জোড়া', identify: 'দুটি blank, অপশনে চিহ্ন-জোড়া', method: ['লক্ষ্যের পথে পড়া ঘর আগে', 'তারপর দ্বিতীয় ঘর'], ex: { q: 'P _ Q ≥ R _ S; P > S ও Q ≥ S চাই', steps: ['Q → S: ≥, _ → দ্বিতীয় ঘর ≥/>/=', 'P → S: প্রথম ঘর বা দ্বিতীয় ঘরে > দরকার', 'যেমন (>, =)'] }, types: ['blank2'] },
    { name: 'কোন রাশিতে সিদ্ধান্ত সত্য', identify: '"Which expression makes A > D and C ≤ E definitely true"', method: ['প্রথম লক্ষ্যে অপশন ছাঁকো', 'বাকিগুলোতে দ্বিতীয়'], ex: { q: 'অপশন: A > B ≥ D; A ≥ B < D', steps: ['প্রথমটিতে A > D ✓', 'দ্বিতীয়টিতে বিপরীত দিক ✗'] }, types: ['whichexp'] },
    { name: 'কোন রাশিতে সিদ্ধান্ত নিশ্চিত মিথ্যা', identify: '"In which expression will X ≥ Y be definitely false"', method: ['উল্টো সম্পর্ক (X < Y) নিশ্চিত কিনা খোঁজো'], ex: { q: 'X ≥ Y মিথ্যা চাই: X < Z ≤ Y', steps: ['X → Y: <, ≤ → X < Y', 'X ≥ Y নিশ্চিত মিথ্যা'] }, types: ['falseexp'] },
    { name: 'সংখ্যাসূচক inequality', identify: 'বিবৃতিতে সংখ্যা ও অক্ষর (যেমন A > 5 ≥ B)', method: ['সংখ্যাকে একটি স্থির অক্ষর ধরো', 'একই পথ-নিয়ম'], ex: { q: 'A > 5 ≥ B; A > B?', steps: ['A > 5 ≥ B', 'একই দিক, > আছে → A > B ✓'] } },
  ],
  mistakes: [
    'A ≥ C থেকে A > C নিশ্চিত ধরে নেওয়া।',
    'বিপরীত দিকের চিহ্ন থাকা সত্ত্বেও সম্পর্ক টানা।',
    'বিবৃতি উল্টো দিক থেকে পড়ার সময় চিহ্ন উল্টাতে ভুলে যাওয়া।',
    'আলাদা অক্ষর-জোড়ার সিদ্ধান্তে Either দেওয়া।',
    'A > C এবং A < C (সম্পর্কহীন) জোড়াকে Either ধরা — = বাদ পড়ে।',
    'Coded প্রশ্নে "not smaller" কে > ধরা (আসলে ≥)।',
    'সম্পর্কহীন সিদ্ধান্তকে "নিশ্চিত মিথ্যা" বলা।',
  ],
  revise: [
    'Same direction ⇒ relation flows; any > ⇒ >',
    'No > but ≥ present ⇒ ≥; all = ⇒ =',
    'Opposite signs on the path ⇒ no relation',
    'A > B ⇒ A ≥ B is also true',
    'A ≥ B ⇒ A > B is NOT definite',
    'Either–or: same pair, both fail alone, together cover all, mutually exclusive',
    'Either pairs: (>, =) from ≥; (≥, <) or (≤, >) when unrelated',
    'not smaller = ≥; not greater = ≤',
    'neither smaller nor equal = >; neither greater nor equal = <; neither greater nor smaller = =',
    'Definitely false ⇔ the opposite relation is definite',
    'Blank questions: target > needs a strict sign on the path',
  ],
};

const calcs = [
  {
    id: 'rel', name: 'দুই অক্ষরের নিশ্চিত সম্পর্ক', fields: [{ k: 's', l: 'বিবৃতি (যেমন A>B>=C=D; E<=C)', d: 'A>B>=C=D; E<=C', text: true }, { k: 'p', l: 'জোড়া (যেমন A,E)', d: 'A,E', text: true }],
    run: ({ s, p }) => {
      const txt = String(s).toUpperCase().replace(/>=/g, '≥').replace(/<=/g, '≤').replace(/\s+/g, '');
      const edges = [];
      for (const part of txt.split(/[;,]/).filter(Boolean)) {
        const t = part.match(/[A-Z]|[<>=≥≤]/g) || [];
        for (let i = 1; i + 1 < t.length; i += 2) { if (!RELS.includes(t[i]) || !/[A-Z]/.test(t[i - 1]) || !/[A-Z]/.test(t[i + 1])) return null; edges.push([t[i - 1], t[i], t[i + 1]]); }
      }
      const [x, y] = String(p).toUpperCase().split(/[,\s]+/).filter(Boolean);
      if (!edges.length || !x || !y) return null;
      const G = closure(edges);
      if (!G[x] || !G[y]) return null;
      const st = strongest(G, x, y);
      return { ans: st ? `${x} ${st} ${y}` : 'কোনো নিশ্চিত সম্পর্ক নেই', steps: [pathLine({ edges }, x, y), `সম্ভাব্য সম্পর্ক: ${possible(G, x, y).map((r) => ({ gt: '>', eq: '=', lt: '<' })[r]).join(', ')}`, st ? 'একটিমাত্র দিকে সম্পর্ক — নিশ্চিত' : 'দুই দিকই সম্ভব — Either–or-এর জন্য (≥, <) বা (≤, >) জোড়া দেখো'] };
    },
  },
];

export default { id: 'inequality', icon: '≷', en: 'Inequalities (Direct & Coded)', bn: 'অসমতা (সরল ও সংকেতযুক্ত)', color: '#be123c', types, lessons, notes, calcs };
