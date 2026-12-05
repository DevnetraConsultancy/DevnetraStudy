// Syllogism — every verdict comes from a real Venn-model evaluator:
// a "model" = which of the 2ⁿ − 1 Venn regions are non-empty (every term non-empty).
// Definitely follows = true in every model that satisfies the statements; possibility = true in at least one.
// Either–or = two conclusions on the same pair, neither follows, and in every model exactly one is true.
import { ri, pick, shuffle, fixed, sample } from '../kit.js';
import { mkS } from '../../util.js';
import { LABELLED, layFig } from './venn.js';

// ---------------------------------------------------------------- terms
const W = [
  ['pens', 'pen', 'কলম'], ['books', 'book', 'বই'], ['chairs', 'chair', 'চেয়ার'], ['tables', 'table', 'টেবিল'], ['cats', 'cat', 'বিড়াল'],
  ['dogs', 'dog', 'কুকুর'], ['rivers', 'river', 'নদী'], ['ponds', 'pond', 'পুকুর'], ['trees', 'tree', 'গাছ'], ['flowers', 'flower', 'ফুল'],
  ['birds', 'bird', 'পাখি'], ['doctors', 'doctor', 'ডাক্তার'], ['teachers', 'teacher', 'শিক্ষক'], ['singers', 'singer', 'গায়ক'], ['phones', 'phone', 'ফোন'],
  ['bags', 'bag', 'ব্যাগ'], ['cars', 'car', 'গাড়ি'], ['buses', 'bus', 'বাস'], ['stones', 'stone', 'পাথর'], ['rings', 'ring', 'আংটি'],
  ['boxes', 'box', 'বাক্স'], ['fans', 'fan', 'পাখা'], ['shirts', 'shirt', 'জামা'], ['mangoes', 'mango', 'আম'], ['apples', 'apple', 'আপেল'],
  ['kites', 'kite', 'ঘুড়ি'], ['clocks', 'clock', 'ঘড়ি'], ['roads', 'road', 'রাস্তা'], ['houses', 'house', 'বাড়ি'], ['lamps', 'lamp', 'প্রদীপ'],
  ['engineers', 'engineer', 'ইঞ্জিনিয়ার'], ['actors', 'actor', 'অভিনেতা'], ['rats', 'rat', 'ইঁদুর'], ['cups', 'cup', 'কাপ'], ['glasses', 'glass', 'গ্লাস'],
].map(([p, s, b]) => ({ p, s: (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s, b }));
const LET = 'ABCDE';

// ---------------------------------------------------------------- evaluator
const MODELS = {};
function models(n) {
  if (MODELS[n]) return MODELS[n];
  const R = (1 << n) - 1, out = [];
  for (let m = 2; m < 2 ** (R + 1); m += 2) {
    let cov = 0;
    for (let r = 1; r <= R; r++) if ((m >> r) & 1) cov |= r;
    if (cov === R) out.push(m);
  }
  return (MODELS[n] = Int32Array.from(out));
}
const regMask = (n, f) => { let M = 0; for (let r = 1; r < 1 << n; r++) if (f(r)) M |= 1 << r; return M; };
const MC = {};
const XY = (n, x, y) => MC[`a${n}${x}${y}`] ?? (MC[`a${n}${x}${y}`] = regMask(n, (r) => (r >> x) & 1 && (r >> y) & 1));
const XnY = (n, x, y) => MC[`b${n}${x}${y}`] ?? (MC[`b${n}${x}${y}`] = regMask(n, (r) => (r >> x) & 1 && !((r >> y) & 1)));
// base truth of a categorical proposition in model m
function base(n, k, x, y, m) {
  switch (k) {
    case 'all': return !(m & XnY(n, x, y));
    case 'only': return !(m & XnY(n, y, x)); // Only X are Y = All Y are X
    case 'no': return !(m & XY(n, x, y));
    case 'some': case 'atl': return !!(m & XY(n, x, y));
    case 'not': return !!(m & XnY(n, x, y));
    case 'few': return !!(m & XY(n, x, y)) && !!(m & XnY(n, x, y));
    default: throw new Error('kind ' + k);
  }
}
const POSS = { pAll: 'all', pSome: 'some', pNo: 'no', pNot: 'not' };
const isPoss = (k) => k in POSS;
const holds = (n, p, m) => base(n, isPoss(p.k) ? POSS[p.k] : p.k, p.x, p.y, m);
/** consistent models for a statement list */
const SATC = new Map();
function sat(n, S) {
  const key = n + S.map((p) => p.k + p.x + p.y).join();
  if (SATC.has(key)) return SATC.get(key);
  const M = models(n), out = [];
  // compile each statement to (mask, mode): mode 0 = region set must be empty, 1 = must be non-empty
  const cs = [];
  for (const p of S) {
    const k = isPoss(p.k) ? POSS[p.k] : p.k;
    if (k === 'all') cs.push([XnY(n, p.x, p.y), 0]); else if (k === 'only') cs.push([XnY(n, p.y, p.x), 0]);
    else if (k === 'no') cs.push([XY(n, p.x, p.y), 0]); else if (k === 'some' || k === 'atl') cs.push([XY(n, p.x, p.y), 1]);
    else if (k === 'not') cs.push([XnY(n, p.x, p.y), 1]); else { cs.push([XY(n, p.x, p.y), 1]); cs.push([XnY(n, p.x, p.y), 1]); }
  }
  for (let i = 0; i < M.length; i++) {
    const m = M[i];
    let ok = true;
    for (const [mk_, md] of cs) if ((md === 0) === !!(m & mk_)) { ok = false; break; }
    if (ok) out.push(m);
  }
  SATC.set(key, out);
  return out;
}
/** verdict of a conclusion over the consistent models */
function verdict(n, Ms, c) {
  if (isPoss(c.k)) return Ms.some((m) => holds(n, c, m));
  return Ms.every((m) => holds(n, c, m));
}
const always = (n, Ms, k, x, y) => Ms.every((m) => base(n, k, x, y, m));
const never = (n, Ms, k, x, y) => !Ms.some((m) => base(n, k, x, y, m));
/** exactly one of two (non-possibility) conclusions true in every model */
const complementary = (n, Ms, a, b) => !isPoss(a.k) && !isPoss(b.k) && [a.x, a.y].sort().join() === [b.x, b.y].sort().join() && Ms.every((m) => holds(n, a, m) !== holds(n, b, m));

// ---------------------------------------------------------------- text
const art = (t) => t.s;
function en(p, T) {
  const X = T[p.x], Y = T[p.y];
  switch (p.k) {
    case 'all': return `All ${X.p} are ${Y.p}.`;
    case 'only': return `Only ${X.p} are ${Y.p}.`;
    case 'some': return `Some ${X.p} are ${Y.p}.`;
    case 'atl': return `At least some ${X.p} are ${Y.p}.`;
    case 'no': return `No ${X.s.split(' ')[1]} is ${art(Y)}.`;
    case 'not': return `Some ${X.p} are not ${Y.p}.`;
    case 'few': return `Only a few ${X.p} are ${Y.p}.`;
    case 'pAll': return p.alt ? `All ${X.p} can be ${Y.p}.` : `All ${X.p} being ${Y.p} is a possibility.`;
    case 'pSome': return p.alt ? `Some ${X.p} can be ${Y.p}.` : `Some ${X.p} being ${Y.p} is a possibility.`;
    case 'pNo': return `No ${X.s.split(' ')[1]} being ${art(Y)} is a possibility.`;
    case 'pNot': return `Some ${X.p} not being ${Y.p} is a possibility.`;
  }
}
function bn(p, T) {
  const x = T[p.x].b, y = T[p.y].b;
  switch (p.k) {
    case 'all': return `সব ${x}-ই ${y}।`;
    case 'only': return `কেবল ${x}-ই ${y} (অর্থাৎ সব ${y}-ই ${x})।`;
    case 'some': return `কিছু ${x} হলো ${y}।`;
    case 'atl': return `অন্তত কিছু ${x} হলো ${y}।`;
    case 'no': return `কোনো ${x} ${y} নয়।`;
    case 'not': return `কিছু ${x} ${y} নয়।`;
    case 'few': return `মাত্র কয়েকটি ${x} হলো ${y}।`;
    case 'pAll': return `এমন সম্ভাবনা আছে যে সব ${x}-ই ${y}।`;
    case 'pSome': return `এমন সম্ভাবনা আছে যে কিছু ${x} হলো ${y}।`;
    case 'pNo': return `এমন সম্ভাবনা আছে যে কোনো ${x} ${y} নয়।`;
    case 'pNot': return `এমন সম্ভাবনা আছে যে কিছু ${x} ${y} নয়।`;
  }
}
const ROM = ['I', 'II', 'III', 'IV'];

// ---------------------------------------------------------------- rule (table) method: closure with reasons
const q = (s) => `"${s.replace(/\.$/, '')}"`;
function closure(S, T) {
  const F = new Map();
  const nm = (i) => T[i].p;
  const put = (k, x, y, why) => { const key = `${k}:${x}:${y}`; if (x === y || F.has(key)) return false; F.set(key, { k, x, y, why }); return true; };
  const tx = (k, x, y) => ({ all: `All ${nm(x)} are ${nm(y)}`, some: `Some ${nm(x)} are ${nm(y)}`, no: `No ${nm(x)} are ${nm(y)}`, not: `Some ${nm(x)} are not ${nm(y)}` })[k];
  for (const p of S) {
    if (p.k === 'few') { put('some', p.x, p.y, `${q(en(p, T))} মানে ${q(tx('some', p.x, p.y))} এবং ${q(tx('not', p.x, p.y))}`); put('not', p.x, p.y, `${q(en(p, T))} মানে কিছু ${nm(p.x)} ${nm(p.y)} নয়`); }
    else if (p.k === 'atl') put('some', p.x, p.y, `${q(en(p, T))} = ${q(tx('some', p.x, p.y))}`);
    else if (p.k === 'only') put('all', p.y, p.x, `${q(en(p, T))} মানে ${q(tx('all', p.y, p.x))}`);
    else put(p.k, p.x, p.y, 'statement');
  }
  for (let it = 0; it < 6; it++) {
    let ch = false;
    for (const f of [...F.values()]) {
      const t = tx(f.k, f.x, f.y);
      if (f.k === 'some') ch = put('some', f.y, f.x, `${q(t)} উল্টে লেখা যায় (Some ↔ Some)`) || ch;
      if (f.k === 'no') ch = put('no', f.y, f.x, `${q(t)} উল্টে লেখা যায় (No ↔ No)`) || ch;
      if (f.k === 'all') { ch = put('some', f.y, f.x, `${q(t)} উল্টালে ${q(tx('some', f.y, f.x))} (All উল্টালে Some)`) || ch; ch = put('some', f.x, f.y, `${q(t)} ⇒ ${q(tx('some', f.x, f.y))}`) || ch; }
      if (f.k === 'no') ch = put('not', f.x, f.y, `${q(t)} ⇒ ${q(tx('not', f.x, f.y))}`) || ch;
    }
    const L = [...F.values()];
    for (const a of L) for (const b of L) {
      const ta = tx(a.k, a.x, a.y), tb = tx(b.k, b.x, b.y);
      if (a.y === b.x) {
        const r = { 'all,all': 'all', 'all,no': 'no', 'some,all': 'some', 'some,no': 'not' }[`${a.k},${b.k}`];
        if (r) ch = put(r, a.x, b.y, `${q(ta)} + ${q(tb)} ⇒ ${q(tx(r, a.x, b.y))} (${a.k === 'all' ? 'All' : 'Some'} + ${b.k === 'all' ? 'All' : 'No'} = ${{ all: 'All', no: 'No', some: 'Some', not: 'Some not' }[r]})`) || ch;
      }
      if (a.k === 'not' && b.k === 'all' && b.y === a.y && b.x !== a.x) ch = put('not', a.x, b.x, `${q(ta)} + ${q(tb)} ⇒ ${q(tx('not', a.x, b.x))} (যে ${nm(a.x)} ${nm(a.y)} নয়, সে কোনো ${nm(b.x)} হতে পারে না)`) || ch;
      if (a.k === 'not' && b.k === 'all' && b.x === a.x && b.y !== a.y) ch = put('not', b.y, a.y, `${q(ta)} + ${q(tb)} ⇒ ${q(tx('not', b.y, a.y))}`) || ch;
    }
    if (!ch) break;
  }
  return F;
}
function ruleWhy(F, c) {
  const g = (k, x, y) => F.get(`${k}:${x}:${y}`);
  const k = c.k === 'atl' ? 'some' : c.k;
  let f = null;
  if (k === 'few') { const a = g('some', c.x, c.y), b = g('not', c.x, c.y); if (a && b) return `${a.why === 'statement' ? 'statement' : a.why}; ${b.why === 'statement' ? 'statement' : b.why}`; return null; }
  f = g(k, c.x, c.y) || (k === 'some' || k === 'no' ? g(k, c.y, c.x) : null);
  if (!f) return null;
  return f.why === 'statement' ? 'সরাসরি statement-এই আছে' : f.why;
}

// ---------------------------------------------------------------- explanation of one conclusion
const CON = { all: 'not', not: 'all', some: 'no', no: 'some', atl: 'no' };
function explain(n, Ms, c, T, F, ok) {
  const X = T[c.x].p, Y = T[c.y].p;
  const tag = (s) => `${en(c, T)} → ${s}`;
  if (isPoss(c.k)) {
    const b = POSS[c.k];
    if (ok) return tag(`✔ সম্ভব: কোনো statement এটা নিষেধ করে না, তাই এমন একটি Venn আঁকা যায় যেখানে এটা সত্য (কিন্তু নিশ্চিত নয়)`);
    const contra = { all: 'not', some: 'no', no: 'some', not: 'all' }[b];
    const ct = en({ k: contra, x: c.x, y: c.y }, T);
    const w = ruleWhy(F, { k: contra, x: c.x, y: c.y });
    return tag(`✘ অসম্ভব, কারণ ${q(ct)} নিশ্চিত সত্য${w && !w.startsWith('সরাসরি') ? ` (${w})` : w ? ' (statement)' : ''}`);
  }
  if (ok) { const w = ruleWhy(F, c); return tag(`✔ follows: ${w || 'যেভাবেই আঁকো, সব সম্ভাব্য Venn-এ এটা সত্য'}`); }
  const k = c.k === 'atl' ? 'some' : c.k;
  if (k === 'few') {
    const sm = always(n, Ms, 'some', c.x, c.y);
    if (never(n, Ms, 'some', c.x, c.y) || never(n, Ms, 'not', c.x, c.y)) return tag(`✘ মিথ্যা: ${sm ? `সব ${X}-ই ${Y} হতে বাধ্য` : `কোনো ${X} ${Y} হতে পারে না`}`);
    return tag(`✘ নিশ্চিত নয়: ${sm ? `সব ${X}-কে ${Y}-এর ভেতরে রাখা যায়` : `${X} ও ${Y}-কে পুরো আলাদা রাখা যায়`}`);
  }
  const opp = CON[k];
  if (always(n, Ms, opp, c.x, c.y)) return tag(`✘ মিথ্যা: উল্টোটা ${q(en({ k: opp, x: c.x, y: c.y }, T))} নিশ্চিত সত্য`);
  const why = { all: `${X}-এর কিছু অংশ ${Y}-এর বাইরে রেখেও সব statement সত্য থাকে`, some: `${X} ও ${Y}-কে পুরো আলাদা এঁকেও সব statement সত্য থাকে`, no: `${X} ও ${Y}-এর মিল থাকলেও কোনো statement ভাঙে না`, not: `সব ${X}-কে ${Y}-এর ভেতরে রাখলেও কোনো statement ভাঙে না` }[k];
  return tag(`✘ নিশ্চিত নয়: ${why}`);
}

// ---------------------------------------------------------------- generation helpers
const DEF = ['all', 'some', 'no', 'not'];
function terms(n) { return sample(W, n); }
/** chain statements T0–T1–…: kinds from list, random direction */
function chainStatements(n, kinds) {
  const S = [];
  for (let i = 0; i < n - 1; i++) {
    const k = pick(kinds), flip = Math.random() < 0.4 && k !== 'not' && k !== 'few' && k !== 'only';
    S.push(flip ? { k, x: i + 1, y: i } : { k, x: i, y: i + 1 });
  }
  return S;
}
const sameP = (a, b) => a.k === b.k && a.x === b.x && a.y === b.y;
function randConc(n, S, Ms, kinds, pairs) {
  for (let g = 0; g < 50; g++) {
    const [x, y] = shuffle(pick(pairs)), k = pick(kinds), c = { k, x, y, alt: Math.random() < 0.3 };
    if (S.some((s) => sameP(s, c))) continue;
    if (isPoss(k) && Ms.every((m) => holds(n, c, m))) continue; // possibility that is already definite — avoided (exam convention differs)
    return c;
  }
  return null;
}
const ORDER2 = ['I', 'II', 'E', 'N', 'B'];
const TXT2 = { I: 'Only conclusion I follows', II: 'Only conclusion II follows', E: 'Either I or II follows', N: 'Neither I nor II follows', B: 'Both I and II follow' };
function code2(n, Ms, C) {
  const v = C.map((c) => verdict(n, Ms, c));
  if (v[0] && v[1]) return 'B';
  if (v[0]) return 'I';
  if (v[1]) return 'II';
  return complementary(n, Ms, C[0], C[1]) ? 'E' : 'N';
}
function optsFor(ans, either) {
  if (!either && ans !== 'E') return ['I', 'II', 'B', 'N'].map((c) => TXT2[c]);
  const drop = pick(ORDER2.filter((c) => c !== ans && c !== 'E'));
  return ORDER2.filter((c) => c !== drop).map((c) => TXT2[c]);
}
function diagramFor(S, T) {
  const ok = LABELLED.filter((d) => { const m = d.S.reduce((a, r) => a | (1 << r), 0); return S.every((p) => holds(3, p, m)); });
  if (!ok.length) return undefined;
  ok.sort((a, b) => b.S.length - a.S.length); // most general picture: assume nothing extra
  const d = ok[0];
  return layFig(d.key, [0, 1, 2].map((i) => T[d.p[i]].p.slice(0, 8)), 'one possible Venn diagram for the statements');
}
const head = (S, T, C) => ({
  en: `Statements: ${S.map((s) => en(s, T)).join(' ')} Conclusions: ${C.map((c, i) => `${ROM[i]}. ${en(c, T)}`).join(' ')}`,
  bn: `বিবৃতি: ${S.map((s) => bn(s, T)).join(' ')} সিদ্ধান্ত: ${C.map((c, i) => `${ROM[i]}. ${bn(c, T)}`).join(' ')}`,
});

/** generic two-conclusion question. o: { n, kinds (statement kinds), ckinds, targets, either, poss, pairs } */
function twoQ(o) {
  const n = o.n, target = pick(o.targets);
  let best = null;
  for (let g = 0; g < 80; g++) {
    const T = terms(n);
    const S = o.stmts ? o.stmts() : chainStatements(n, o.kinds);
    const Ms = sat(n, S);
    if (!Ms.length) continue;
    const C = [];
    for (let i = 0; i < 2; i++) {
      const c = randConc(n, S, Ms, i === 0 && o.firstKinds ? o.firstKinds : o.ckinds, o.pairs);
      if (!c || C.some((d) => sameP(d, c))) break;
      C.push(c);
    }
    if (C.length < 2) continue;
    if (o.poss && !C.some((c) => isPoss(c.k))) continue;
    if (o.mustKind && !S.some((s) => o.mustKind.includes(s.k))) continue;
    const ans = code2(n, Ms, C);
    if (ans === 'E' && !o.either) continue;
    best = { T, S, Ms, C, ans };
    if (ans === target) break;
  }
  const { T, S, Ms, C, ans } = best;
  const F = closure(S, T);
  const fig = n === 3 && !o.noFig ? diagramFor(S, T) : undefined;
  const steps = [];
  steps.push(n === 3 ? 'প্রথমে statement-গুলো দিয়ে basic Venn আঁকো (চিত্রে একটি সম্ভাব্য অবস্থা), তারপর প্রতিটি সিদ্ধান্ত ভাঙার চেষ্টা করো' : 'statement-গুলো শিকলের মতো জোড়ো: পাশাপাশি দুটি statement থেকে rule table দিয়ে নতুন সিদ্ধান্ত বের করো');
  C.forEach((c, i) => steps.push(`${ROM[i]}. ${explain(n, Ms, c, T, F, verdict(n, Ms, c))}`));
  if (ans === 'E') steps.push('I ও II একই দুটি term নিয়ে পরস্পরবিরোধী জোড়া — একটা মিথ্যা হলে অন্যটা সত্যি হতেই হবে, আর আলাদাভাবে কোনোটাই নিশ্চিত নয় → Either–or');
  steps.push(`উত্তর: ${TXT2[ans]}`);
  return fixed({ ...head(S, T, C), opts: optsFor(ans, o.either), ans: TXT2[ans], steps, fig, trick: o.trick });
}

// combo answers for 3–4 conclusions
function comboText(F, E) {
  const nF = F.map((i) => ROM[i]);
  const parts = [];
  if (nF.length) parts.push(nF.join(' and '));
  for (const [a, b] of E) parts.push(`either ${ROM[a]} or ${ROM[b]}`);
  if (!parts.length) return 'None follows';
  const s = parts.join(' and ');
  return nF.length ? `Only ${s} follow${nF.length + E.length > 1 ? '' : 's'}` : s[0].toUpperCase() + s.slice(1) + ' follows';
}
function multiQ(o) {
  const n = o.n, pairs = n === 4 ? P4 : P3;
  for (let g = 0; g < 200; g++) {
    const T = terms(n), S = chainStatements(n, o.kinds), Ms = sat(n, S);
    if (!Ms.length) continue;
    const k = o.nc, C = [];
    for (let i = 0; i < k * 3 && C.length < k; i++) {
      const c = randConc(n, S, Ms, o.ckinds, pairs);
      if (c && !C.some((d) => sameP(d, c) || (d.x === c.x && d.y === c.y && d.k === c.k))) C.push(c);
    }
    if (C.length < k) continue;
    const v = C.map((c) => verdict(n, Ms, c));
    const Fl = v.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
    const E = [];
    const used = new Set();
    for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) if (!v[a] && !v[b] && !used.has(a) && !used.has(b) && complementary(n, Ms, C[a], C[b])) { E.push([a, b]); used.add(a); used.add(b); }
    if (Fl.length === k && Math.random() < 0.7) continue;
    if (!Fl.length && !E.length && Math.random() < 0.6) continue;
    const ans = Fl.length === k ? 'All follow' : comboText(Fl, E);
    const cand = new Set();
    for (let t = 0; t < 40 && cand.size < 3; t++) {
      const sub = [...Array(k).keys()].filter(() => Math.random() < 0.45);
      const altE = [];
      if (Math.random() < 0.35) { const a = ri(0, k - 1), b = ri(0, k - 1); if (a < b && !sub.includes(a) && !sub.includes(b)) altE.push([a, b]); }
      const s = sub.length === k ? 'All follow' : comboText(sub, altE);
      if (s !== ans) cand.add(s);
    }
    if (cand.size < 3) continue;
    const F = closure(S, T);
    const steps = [`${n === 4 ? '4টি term-এর শিকল' : 'তিনটি term'}: পাশাপাশি statement থেকে rule table-এ সিদ্ধান্ত বের করো, possibility-গুলো Venn-এ যাচাই`];
    C.forEach((c, i) => steps.push(`${ROM[i]}. ${explain(n, Ms, c, T, F, v[i])}`));
    if (E.length) steps.push(`${E.map(([a, b]) => `${ROM[a]} ও ${ROM[b]}`).join(', ')}: একই দুই term-এর পরস্পরবিরোধী জোড়া, কোনোটাই আলাদা নিশ্চিত নয় → either–or`);
    steps.push(`উত্তর: ${ans}`);
    if (steps.length > 7) continue;
    return mkS({ ...head(S, T, C), ans, wrong: [...cand], steps, trick: o.trick });
  }
  throw new Error('multiQ failed');
}

const P3 = [[0, 2], [0, 2], [0, 2], [0, 1], [1, 2]];
const P4 = [[0, 2], [0, 3], [1, 3], [0, 3], [0, 2], [1, 2]];

// one statement → which conclusion definitely follows (immediate inference)
function immQ() {
  for (let g = 0; g < 50; g++) {
    const T = terms(2), k = pick(['all', 'some', 'no', 'few', 'all', 'no', 'only']), flip = Math.random() < 0.5;
    const s = flip ? { k, x: 1, y: 0 } : { k, x: 0, y: 1 }, Ms = sat(2, [s]);
    const cands = [];
    for (const kk of DEF) for (const [x, y] of [[0, 1], [1, 0]]) { const c = { k: kk, x, y }; if (!sameP(c, s)) cands.push(c); }
    const good = cands.filter((c) => verdict(2, Ms, c)), bad = cands.filter((c) => !verdict(2, Ms, c));
    if (!good.length || bad.length < 3) continue;
    const c = pick(good), F = closure([s], T), wr = sample(bad, 3);
    return mkS({
      en: `Statement: ${en(s, T)} Which of the following conclusions definitely follows?`, bn: `বিবৃতি: ${bn(s, T)} নিচের কোন সিদ্ধান্তটি নিশ্চিতভাবে আসে?`,
      ans: en(c, T), wrong: wr.map((w) => en(w, T)),
      steps: [
        `${k === 'all' ? 'All X are Y উল্টালে শুধু Some Y are X (সব Y-ই X নাও হতে পারে)' : k === 'no' ? 'No উল্টালেও No থাকে; আর No থেকে Some not-ও আসে' : k === 'some' ? 'Some উল্টালেও Some থাকে' : k === 'only' ? '"Only X are Y" মানে সব Y-ই X (X নয়, Y পুরোটা X-এর ভেতরে)' : '"Only a few X are Y" = কিছু X, Y এবং কিছু X, Y নয়'}`,
        explain(2, Ms, c, T, F, true),
        ...wr.slice(0, 2).map((w) => explain(2, Ms, w, T, F, false)),
        `উত্তর: ${en(c, T)}`,
      ],
      trick: 'কেন কাজ করে: Some ও No দুদিক থেকে একই (প্রতিসম); All উল্টালে Some হয়ে যায়; Some not কখনো উল্টানো যায় না।',
    });
  }
  throw new Error('immQ');
}
// which conclusion follows / which is impossible (4 options)
function pickOneQ(mode) {
  for (let g = 0; g < 100; g++) {
    const n = 3, T = terms(n), S = chainStatements(n, ['all', 'all', 'some', 'no', 'not']), Ms = sat(n, S);
    if (!Ms.length) continue;
    const pool = [];
    for (const k of DEF) for (const [x, y] of [[0, 2], [2, 0], [0, 1], [1, 0], [1, 2], [2, 1]]) { const c = { k, x, y }; if (!S.some((s) => sameP(s, c))) pool.push(c); }
    const isRight = mode === 'follow' ? (c) => verdict(n, Ms, c) : (c) => !Ms.some((m) => holds(n, c, m));
    const right = shuffle(pool.filter(isRight).filter((c) => c.x !== 1 || c.y !== 1)).sort((a, b) => (b.x !== 1 && b.y !== 1) - (a.x !== 1 && a.y !== 1))[0];
    const wrong = pool.filter((c) => !isRight(c));
    if (!right || wrong.length < 3) continue;
    const wr = sample(wrong, 3), F = closure(S, T);
    const why = mode === 'follow' ? explain(n, Ms, right, T, F, true) : `${en(right, T)} → ✘ অসম্ভব: উল্টোটা ${q(en({ k: CON[right.k], x: right.x, y: right.y }, T))} নিশ্চিত সত্য${ruleWhy(F, { k: CON[right.k], x: right.x, y: right.y }) ? ` (${ruleWhy(F, { k: CON[right.k], x: right.x, y: right.y })})` : ''}`;
    return mkS({
      en: `Statements: ${S.map((s) => en(s, T)).join(' ')} ${mode === 'follow' ? 'Which of the following conclusions definitely follows?' : 'Which of the following can NEVER be true?'}`,
      bn: `বিবৃতি: ${S.map((s) => bn(s, T)).join(' ')} ${mode === 'follow' ? 'কোন সিদ্ধান্তটি নিশ্চিতভাবে আসে?' : 'কোনটি কখনোই সত্য হতে পারে না?'}`,
      ans: en(right, T), wrong: wr.map((w) => en(w, T)), fig: diagramFor(S, T),
      steps: [
        mode === 'follow' ? 'প্রতিটি বিকল্পকে "ভাঙার" চেষ্টা করো — যেটা কোনো সম্ভাব্য চিত্রেই ভাঙা যায় না সেটাই নিশ্চিত' : 'যেটা কোনো সম্ভাব্য চিত্রেই সত্য করা যায় না, সেটাই "কখনোই সত্য নয়"',
        why,
        ...wr.slice(0, 2).map((w) => (mode === 'follow' ? explain(n, Ms, w, T, F, false) : `${en(w, T)} → সম্ভব (অন্তত একটি চিত্রে সত্য)`)),
        `উত্তর: ${en(right, T)}`,
      ],
      trick: mode === 'follow' ? 'কেন কাজ করে: "নিশ্চিত" মানে সব সম্ভাব্য চিত্রে সত্য — একটা চিত্রেও ভাঙলে বাদ। Rule table দিয়ে সরাসরি বের করো।' : 'কেন কাজ করে: কোনো নিশ্চিত সত্যের উল্টোটাই কখনো সত্য হতে পারে না (All ↔ Some not, Some ↔ No)।',
    });
  }
  throw new Error('pickOneQ');
}
// reverse: which statement-set makes the conclusions true
function reverseQ() {
  for (let g = 0; g < 200; g++) {
    const n = 3, T = terms(n);
    const mkSet = () => chainStatements(n, ['all', 'all', 'some', 'no', 'not', 'some']);
    const S0 = mkSet(), M0 = sat(n, S0);
    if (!M0.length) continue;
    const pool = [];
    for (const k of DEF) for (const [x, y] of [[0, 2], [2, 0]]) { const c = { k, x, y }; if (verdict(n, M0, c)) pool.push(c); }
    if (!pool.length) continue;
    const C = sample(pool, Math.min(pool.length, pick([1, 2])));
    const key = (S) => S.map((s) => en(s, T)).join(' ');
    const bad = [];
    for (let t = 0; t < 60 && bad.length < 3; t++) {
      const S = mkSet(), Ms = sat(n, S);
      if (!Ms.length || key(S) === key(S0) || bad.some((b) => key(b.S) === key(S))) continue;
      const fail = C.find((c) => !verdict(n, Ms, c));
      if (fail) bad.push({ S, fail, Ms });
    }
    if (bad.length < 3) continue;
    const F = closure(S0, T);
    const ct = C.map((c) => en(c, T).replace(/\.$/, ''));
    return mkS({
      en: `Which set of statements makes the conclusion${C.length > 1 ? 's' : ''} ${ct.map((s) => `"${s}"`).join(' and ')} definitely true?`,
      bn: `কোন statement-জোড়া থেকে ${C.map((c) => `"${bn(c, T).replace(/।$/, '')}"`).join(' এবং ')} সিদ্ধান্ত নিশ্চিতভাবে আসে?`,
      ans: key(S0), wrong: bad.map((b) => key(b.S)),
      steps: [
        'উল্টো প্রশ্ন: প্রতিটি বিকল্প statement-জোড়া নিয়ে দেখো সিদ্ধান্ত নিশ্চিত আসে কিনা (elimination)',
        ...C.map((c) => `সঠিক জোড়ায়: ${explain(n, M0, c, T, F, true)}`),
        ...bad.slice(0, 2).map((b) => `"${key(b.S)}" → ${q(en(b.fail, T))} নিশ্চিত নয় (${explain(n, b.Ms, b.fail, T, closure(b.S, T), false).split('→ ')[1]})`),
        `উত্তর: ${key(S0)}`,
      ],
      trick: 'কেন কাজ করে: Some-সিদ্ধান্তের জন্য অন্তত একটি All/Some-শিকল লাগে; No-সিদ্ধান্তের জন্য All + No; Some not-এর জন্য Some + No — তাই এই কাঠামো নেই এমন বিকল্প সরাসরি বাদ।',
    });
  }
  throw new Error('reverseQ');
}
// which two conclusions form an either-or pair
function pairQ() {
  for (let g = 0; g < 300; g++) {
    const n = 3, T = terms(n), S = chainStatements(n, ['all', 'some', 'no', 'not', 'all']), Ms = sat(n, S);
    if (!Ms.length) continue;
    const C = [];
    for (let i = 0; i < 12 && C.length < 4; i++) { const c = randConc(n, S, Ms, DEF, [[0, 2], [0, 2], [0, 1], [1, 2]]); if (c && !verdict(n, Ms, c) && !C.some((d) => sameP(d, c))) C.push(c); }
    if (C.length < 4) continue;
    const prs = [];
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) prs.push([a, b]);
    const comp = prs.filter(([a, b]) => complementary(n, Ms, C[a], C[b]));
    if (comp.length !== 1) continue;
    const [a, b] = comp[0], F = closure(S, T), lab = ([x, y]) => `${ROM[x]} and ${ROM[y]}`;
    const wrongPairs = prs.filter((p) => p !== comp[0]);
    return mkS({
      en: `Statements: ${S.map((s) => en(s, T)).join(' ')} Conclusions: ${C.map((c, i) => `${ROM[i]}. ${en(c, T)}`).join(' ')} None of the conclusions follows on its own. Which pair of conclusions forms an "either–or" (complementary) pair?`,
      bn: `বিবৃতি: ${S.map((s) => bn(s, T)).join(' ')} সিদ্ধান্ত: ${C.map((c, i) => `${ROM[i]}. ${bn(c, T)}`).join(' ')} কোনো সিদ্ধান্তই আলাদা করে আসে না। কোন জোড়াটি "either–or" (পরিপূরক) জোড়া?`,
      ans: lab(comp[0]), wrong: shuffle(wrongPairs).map(lab),
      steps: [
        'Either–or-এর তিন শর্ত: (১) দুটির term একই, (২) কোনোটাই আলাদা নিশ্চিত নয়, (৩) একটি সত্য হলে অন্যটি মিথ্যা আর দুটো একসাথে মিথ্যা হয় না',
        'কেন কাজ করে: Some ↔ No এবং All ↔ Some not পরস্পরের ঠিক উল্টো — এদের একটা সত্য হবেই',
        `${ROM[a]}. ${en(C[a], T)} আর ${ROM[b]}. ${en(C[b], T)} — একই term, পরস্পরবিরোধী`,
        'অন্য জোড়াগুলোর হয় term আলাদা, নয়তো দুটো একসাথে সত্য/মিথ্যা হতে পারে',
        `উত্তর: ${lab(comp[0])}`,
      ],
      trick: 'Some + No বা All + Some not, একই দুই term — এই জোড়া খোঁজো; "Some A are B" ও "Some A are not B" either নয় (দুটো একসাথে সত্য হতে পারে)।',
    });
  }
  throw new Error('pairQ');
}
// coded syllogism
const SYM = ['@', '#', '$', '%', '&', '*', '©'];
function codedQ() {
  const sy = sample(SYM, 4), code = { all: sy[0], some: sy[1], no: sy[2], not: sy[3] };
  const meaning = { all: 'All P are Q', some: 'Some P are Q', no: 'No P is Q', not: 'Some P are not Q' };
  const mbn = { all: 'সব P-ই Q', some: 'কিছু P হলো Q', no: 'কোনো P Q নয়', not: 'কিছু P Q নয়' };
  for (let g = 0; g < 100; g++) {
    const n = 3, S = chainStatements(n, ['all', 'some', 'no', 'all', 'not']), Ms = sat(n, S);
    if (!Ms.length) continue;
    const C = [randConc(n, S, Ms, DEF, P3), randConc(n, S, Ms, DEF, P3)];
    if (!C[0] || !C[1] || sameP(C[0], C[1])) continue;
    const ans = code2(n, Ms, C);
    const Tn = [0, 1, 2].map((i) => ({ p: LET[i], s: (i ? 'a ' : 'an ') + LET[i], b: LET[i] }));
    const cd = (p) => `${LET[p.x]} ${code[p.k]} ${LET[p.y]}`;
    const F = closure(S, Tn);
    const key = DEF.map((k) => `'P ${code[k]} Q' means '${meaning[k]}'`).join(', ');
    return fixed({
      en: `In a code, ${key}. Statements: ${S.map(cd).join(', ')}. Conclusions: I. ${cd(C[0])} II. ${cd(C[1])}`,
      bn: `সংকেতে ${DEF.map((k) => `'P ${code[k]} Q' মানে '${mbn[k]}'`).join(', ')}। বিবৃতি: ${S.map(cd).join(', ')}। সিদ্ধান্ত: I. ${cd(C[0])} II. ${cd(C[1])}`,
      opts: optsFor(ans, true), ans: TXT2[ans],
      steps: [
        `ডিকোড: ${S.map((s) => en(s, Tn)).join(' ')}`,
        `সিদ্ধান্ত ডিকোড: I. ${en(C[0], Tn)} II. ${en(C[1], Tn)}`,
        `I. ${explain(n, Ms, C[0], Tn, F, verdict(n, Ms, C[0]))}`,
        `II. ${explain(n, Ms, C[1], Tn, F, verdict(n, Ms, C[1]))}`,
        ...(ans === 'E' ? ['I ও II পরস্পরবিরোধী জোড়া, কোনোটাই আলাদা নিশ্চিত নয় → Either'] : []),
        `উত্তর: ${TXT2[ans]}`,
      ],
      trick: 'আগে প্রতিটি চিহ্নের পাশে All/Some/No/Some not লিখে নাও, তারপর সাধারণ syllogism-এর মতো সমাধান — সংকেত শুধু ছদ্মবেশ।',
    });
  }
  throw new Error('codedQ');
}
// Venn diagram (letters) for statements: which diagram is a valid case
import { cellBody } from './venn.js';
import { figq } from '../kit.js';
function vennPickQ() {
  for (let g = 0; g < 200; g++) {
    const T = terms(3), S = chainStatements(3, ['all', 'some', 'no', 'all', 'no']), Ms = sat(3, S);
    if (!Ms.length) continue;
    const L = ['A', 'B', 'C'];
    const ok = (d) => { const m = d.S.reduce((a, r) => a | (1 << r), 0); return S.every((p) => holds(3, p, m)); };
    const good = LABELLED.filter(ok), bad = LABELLED.filter((d) => !ok(d));
    if (!good.length) continue;
    const right = pick(good), wr = sample(bad, 3);
    const body = (d) => cellBody(d.key, [0, 1, 2].map((i) => L[d.p[i]]));
    if (new Set([body(right), ...wr.map(body)]).size < 4) continue;
    const broke = (d) => S.find((p) => { const m = d.S.reduce((a, r) => a | (1 << r), 0); return !holds(3, p, m); });
    return figq({
      en: `Let A = ${T[0].p}, B = ${T[1].p}, C = ${T[2].p}. Statements: ${S.map((s) => en(s, T)).join(' ')} Which diagram shows a situation in which all the statements are true?`,
      bn: `ধরো A = ${T[0].b}, B = ${T[1].b}, C = ${T[2].b}। বিবৃতি: ${S.map((s) => bn(s, T)).join(' ')} কোন চিত্রে সব বিবৃতি সত্য?`,
      problem: [], noProblem: true, right: body(right), wrong: wr.map(body),
      steps: [
        `বিবৃতিগুলো অক্ষরে: ${S.map((s) => en(s, [{ p: 'A', s: 'an A' }, { p: 'B', s: 'a B' }, { p: 'C', s: 'a C' }])).join(' ')}`,
        'কেন কাজ করে: "All" = এক বৃত্ত অন্যটির ভেতরে, "No" = বৃত্ত আলাদা, "Some" = সাধারণ অংশ থাকতেই হবে',
        `ভুল চিত্রগুলো যথাক্রমে ${wr.map((d) => q(en(broke(d), [{ p: 'A', s: 'an A' }, { p: 'B', s: 'a B' }, { p: 'C', s: 'a C' }]))).join(', ')} ভাঙে`,
        'যে চিত্রে কোনো বিবৃতি ভাঙে না: উত্তর {ans}',
      ],
      trick: 'প্রথমে "No" দেখে যে চিত্রে ওই দুটি বৃত্ত কাটে সেগুলো বাদ, তারপর "All" দেখে যেখানে ভেতরে নেই সেগুলো বাদ।',
    });
  }
  throw new Error('vennPickQ');
}

// ---------------------------------------------------------------- types
const TR_BASIC = 'কেন কাজ করে: statement সত্য ধরে সিদ্ধান্তকে ভাঙার চেষ্টা করো — একটা চিত্রেও ভাঙলে "follow করে না"। All+All=All, All+No=No, Some+All=Some, Some+No=Some not।';
const types = [
  { id: 'simm', lvl: 1, bn: 'এক statement → নিশ্চিত সিদ্ধান্ত (উল্টে লেখা)', gen: immQ },
  { id: 's2basic', lvl: 1, bn: 'দুই statement, দুই সিদ্ধান্ত (মৌলিক)', gen: () => twoQ({ n: 3, kinds: ['all', 'all', 'some', 'no', 'not'], ckinds: DEF, targets: ['I', 'II', 'B', 'N'], pairs: P3, either: false, trick: TR_BASIC }) },
  { id: 'swhich', lvl: 1, bn: 'কোন সিদ্ধান্তটি নিশ্চিত আসে (চার বিকল্প)', gen: () => pickOneQ('follow') },
  { id: 'svenn', lvl: 1, bn: 'বিবৃতি → সম্ভাব্য Venn চিত্র', gen: vennPickQ },
  { id: 's2either', lvl: 2, bn: 'Either–or (পরিপূরক জোড়া) সহ', gen: () => twoQ({ n: 3, kinds: ['all', 'some', 'no', 'not', 'some'], ckinds: DEF, targets: ['E', 'E', 'I', 'II', 'N', 'B'], pairs: [[0, 2], [0, 2], [0, 2], [0, 1]], either: true, trick: 'Either–or: একই দুই term, Some ↔ No বা All ↔ Some not, আর কোনোটাই আলাদা নিশ্চিত নয়। কেন: এই জোড়ার একটা সত্য হবেই।' }) },
  { id: 's2poss', lvl: 2, bn: 'সম্ভাবনা (possibility) সিদ্ধান্ত', gen: () => twoQ({ n: 3, kinds: ['all', 'some', 'no', 'all', 'no'], ckinds: ['pAll', 'pSome', 'pNo', 'pNot', 'pAll', 'some', 'no', 'all'], firstKinds: ['pAll', 'pSome', 'pNo', 'pNot'], targets: ['I', 'II', 'B', 'N'], pairs: P3, either: false, poss: true, trick: 'Possibility follows যদি কোনো statement সেটা নিষেধ না করে; "No" দেওয়া থাকলে ওই দুটির মিল-সম্ভাবনা কখনো নয়, "All" দেওয়া থাকলে "Some not"-সম্ভাবনা কখনো নয়।' }) },
  { id: 's2few', lvl: 2, bn: '"Only a few", "At least some", "Only" statement', gen: () => twoQ({ n: 3, kinds: ['few', 'atl', 'only', 'all', 'no', 'few'], mustKind: ['few', 'atl', 'only'], ckinds: ['all', 'some', 'not', 'no', 'pAll', 'pNot', 'few'], targets: ['I', 'II', 'B', 'N'], pairs: P3, either: false, trick: '"Only a few X are Y" = Some X are Y + Some X are not Y, তাই "All X are Y" অসম্ভব। "Only X are Y" = সব Y-ই X।' }) },
  { id: 's3', lvl: 2, bn: 'তিন statement (4 term), দুই সিদ্ধান্ত', gen: () => twoQ({ n: 4, kinds: ['all', 'all', 'some', 'no', 'some'], ckinds: ['all', 'some', 'no', 'not', 'pAll', 'pSome'], targets: ['I', 'II', 'B', 'N', 'E'], pairs: P4, either: true, noFig: true, trick: 'শিকল পদ্ধতি: A–B, B–C, C–D জোড়ায় rule table চালাও; "Some"-এর পরে "Some" এলে শিকল ভেঙে যায়।' }) },
  { id: 'snot', lvl: 2, bn: 'কোনটি কখনোই সত্য নয় (অসম্ভব)', gen: () => pickOneQ('never') },
  { id: 's3multi', lvl: 3, bn: 'তিন/চার সিদ্ধান্ত, মিশ্র উত্তর (Bank Mains)', gen: () => multiQ({ n: pick([3, 4]), kinds: ['all', 'some', 'no', 'not', 'few', 'all'], ckinds: ['all', 'some', 'no', 'not', 'pAll', 'pSome', 'pNot'], nc: pick([3, 4]), pairs: P4, trick: 'প্রতিটি সিদ্ধান্ত আলাদা যাচাই; তারপর বাদ পড়াদের মধ্যে Some/No বা All/Some not জোড়া খুঁজে either যোগ করো।' }) },
  { id: 'schain', lvl: 3, bn: '4-term শিকল: দূরের term নিয়ে সিদ্ধান্ত', gen: () => twoQ({ n: 4, kinds: ['all', 'all', 'some', 'no', 'all'], ckinds: ['all', 'some', 'no', 'not', 'pAll', 'pNo'], targets: ['I', 'II', 'B', 'N'], pairs: [[0, 3], [0, 3], [0, 2], [1, 3]], either: true, noFig: true, trick: 'দূরের term (প্রথম ও শেষ) জুড়তে প্রতিটি ধাপে সংযোগ লাগে: All-All-All হলে All; মাঝে একটা No থাকলে No/Some not; দুটো Some পরপর এলে কিছুই নিশ্চিত নয়।' }) },
  { id: 'srev', lvl: 3, bn: 'উল্টো প্রশ্ন: কোন statement থেকে সিদ্ধান্ত আসে', gen: reverseQ },
  { id: 'spair', lvl: 3, bn: 'কোন দুটি সিদ্ধান্ত either–or জোড়া', gen: pairQ },
  { id: 'scoded', lvl: 3, bn: 'সংকেত (coded) syllogism', gen: codedQ },
];

// ---------------------------------------------------------------- figures for lessons
import { svgWrap } from '../kit.js';
const c2 = (x, y, r, acc) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${acc ? 'var(--c)' : 'currentColor'}" stroke-width="2.5"/>`;
const t2 = (x, y, s, z = 13) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-size="${z}" font-weight="700">${s}</text>`;
const FIG4 = svgWrap(
  `${c2(50, 55, 38, 1)}${c2(50, 64, 18)}${t2(50, 28, 'B')}${t2(50, 64, 'A')}${t2(50, 112, 'All A are B', 11)}` +
  `${c2(128, 55, 26, 1)}${c2(160, 55, 26)}${t2(118, 55, 'A')}${t2(170, 55, 'B')}${t2(144, 112, 'Some A are B', 11)}` +
  `${c2(222, 55, 22, 1)}${c2(276, 55, 22)}${t2(222, 55, 'A')}${t2(276, 55, 'B')}${t2(249, 112, 'No A is B', 11)}` +
  `${c2(336, 55, 26, 1)}${c2(366, 55, 26)}${t2(326, 55, 'A')}${t2(376, 55, 'B')}${t2(354, 112, 'Some A not B', 11)}`,
  'four standard statements as Venn diagrams', 400, 124);
const FIGEX = layFig('inSep', ['books', 'pens', 'chairs'], 'All pens are books, no book is a chair');

const lessons = [
  {
    t: 'Syllogism কী — একদম শুরু থেকে', lvl: 1, drill: ['simm', 's2basic'],
    points: [
      'প্রশ্নে কয়েকটি বিবৃতি (Statements) আর কয়েকটি সিদ্ধান্ত (Conclusions) থাকে। জানতে চাওয়া হয়: কোন সিদ্ধান্ত বিবৃতি থেকে নিশ্চিতভাবে আসে (follows)।',
      'বিবৃতি অবাস্তব হলেও (যেমন "সব কলম বই") সেগুলো সত্য ধরে নিতে হয় — বাস্তব জ্ঞান ব্যবহার নিষেধ।',
      '"Follows" মানে: বিবৃতিগুলো সত্য রেখে যত রকম অবস্থা সম্ভব, সবগুলোতে সিদ্ধান্ত সত্য।',
      'কেন কাজ করে: একটা অবস্থাতেও সিদ্ধান্ত মিথ্যা হলে বিবৃতি সেটা নিশ্চিত করে না — তাই আমরা সবসময় সিদ্ধান্ত "ভাঙার" চেষ্টা করি।',
      'চার ধরনের বিবৃতি: All (সব), Some (কিছু), No (কোনো … নয়), Some not (কিছু … নয়)। "Some" মানে অন্তত একটি — সব হলেও "Some" সত্য।',
    ],
    fig: FIG4,
    exs: [
      { q: 'বিবৃতি: সব কলম বই। সিদ্ধান্ত: I. কিছু বই কলম। II. সব বই কলম।', steps: ['কলমের বৃত্ত বইয়ের ভেতরে আঁকো', 'I: বইয়ের ভেতরে কলম আছে → কিছু বই কলম ✔', 'II: বইয়ের যে অংশে কলম নেই সেটাও থাকতে পারে → নিশ্চিত নয় ✘', 'উত্তর: শুধু I'] },
    ],
  },
  {
    t: 'চার বিবৃতি, উল্টে লেখা (Conversion) ও নিষেধ', lvl: 1, drill: ['simm', 'snot'],
    points: [
      'All A are B → উল্টালে শুধু "Some B are A" (সব B, A নাও হতে পারে)।',
      'Some A are B ↔ Some B are A (প্রতিসম)। No A is B ↔ No B is A (প্রতিসম)।',
      'Some A are not B — উল্টানো যায় না ("Some B are not A" আসে না)।',
      'বিরোধী জোড়া: All ↔ Some not, Some ↔ No। একটা নিশ্চিত সত্য হলে অন্যটা নিশ্চিত মিথ্যা।',
      'কেন কাজ করে: Some ও No কেবল "সাধারণ অংশ আছে/নেই" বলে — দুই বৃত্তের ক্রম বদলালে সাধারণ অংশ বদলায় না। কিন্তু All বলে A পুরো B-র ভেতরে — উল্টো দিক থেকে সেটা সত্য নাও হতে পারে।',
    ],
    table: [['All A are B', 'Some A are B, Some B are A'], ['Some A are B', 'Some B are A'], ['No A is B', 'No B is A, Some A are not B'], ['Some A are not B', 'কিছুই উল্টে আসে না']],
    exs: [{ q: 'বিবৃতি: কোনো ঘড়ি প্রদীপ নয়। কোনটি নিশ্চিত?', steps: ['No উল্টালেও No: কোনো প্রদীপ ঘড়ি নয় ✔', 'No থেকে Some not-ও আসে: কিছু ঘড়ি প্রদীপ নয় ✔', '"কিছু ঘড়ি প্রদীপ" অসম্ভব (উল্টোটা নিশ্চিত)'] }],
  },
  {
    t: 'দুই বিবৃতি: Venn পদ্ধতি', lvl: 1, drill: ['s2basic', 'svenn', 'swhich'],
    points: [
      'ধাপ ১: বিবৃতিগুলো দিয়ে সবচেয়ে সাধারণ (basic) চিত্র আঁকো — যতটুকু বলা আছে শুধু ততটুকু।',
      'ধাপ ২: প্রতিটি সিদ্ধান্তের জন্য চিত্র বদলে (বৃত্ত সরিয়ে, বড়-ছোট করে) সিদ্ধান্তকে মিথ্যা করার চেষ্টা করো — কোনো বিবৃতি না ভেঙে।',
      'ধাপ ৩: ভাঙা গেলে "follow করে না", কোনোভাবেই না ভাঙলে "follows"।',
      'কেন কাজ করে: Venn-এর প্রতিটি সম্ভাব্য চিত্র = বিবৃতির সাথে মেলে এমন একটি জগৎ। সব জগতে সত্য = নিশ্চিত।',
      'ফাঁদ: "Some" দেখে দুটি বৃত্ত কাটাকাটি এঁকে ভাবা যে "Some not"-ও নিশ্চিত — না, একটা আরেকটার ভেতরেও থাকতে পারে।',
    ],
    fig: FIGEX,
    exs: [{ q: 'বিবৃতি: সব কলম বই। কোনো বই চেয়ার নয়। সিদ্ধান্ত: I. কোনো কলম চেয়ার নয়। II. কিছু চেয়ার কলম।', steps: ['কলম ⊂ বই, চেয়ার বই থেকে আলাদা (চিত্র)', 'চেয়ার বইকে ছুঁতে পারে না, তাই বইয়ের ভেতরের কলমকেও নয় → I ✔', 'II হলো I-এর উল্টো → মিথ্যা ✘', 'উত্তর: শুধু I'], fig: FIGEX }],
  },
  {
    t: 'Rule (table) পদ্ধতি: চিত্র ছাড়াই', lvl: 2, drill: ['s2basic', 'swhich', 's3'],
    points: [
      'দুটি বিবৃতির সাধারণ term (মাঝের term) এমনভাবে সাজাও: প্রথমটার শেষে, দ্বিতীয়টার শুরুতে (A–B, B–C)। দরকার হলে Some/No উল্টে নাও।',
      'All + All = All; All + No = No; Some + All = Some; Some + No = Some not (উল্টো দিক, C থেকে A নয়)।',
      'All + Some = কিছু নিশ্চিত নয়; Some + Some = কিছু নয়; No + No = কিছু নয়।',
      'No + All (A–B No, B–C All) → Some C are not A (উল্টো দিকের Some not)।',
      'কেন কাজ করে: সিদ্ধান্ত আসে কেবল তখন, যখন মাঝের term পুরোটা (All/No দিয়ে) একটা দিকের সাথে বাঁধা — আংশিক (Some) দুটো মিললে মাঝের term-এর ভিন্ন ভিন্ন অংশ জড়িত হতে পারে।',
    ],
    table: [['All + All', 'All'], ['All + No', 'No'], ['Some + All', 'Some'], ['Some + No', 'Some not (reverse)'], ['No + All', 'Some not (reverse: C – A)'], ['All + Some / Some + Some / No + No', 'No definite conclusion']],
    exs: [
      { q: 'কিছু গাছ ফুল। সব ফুল পাখি। → ?', steps: ['A–B: Some, B–C: All', 'Some + All = Some', 'কিছু গাছ পাখি (নিশ্চিত)'] },
      { q: 'সব বিড়াল কুকুর। কোনো কুকুর ইঁদুর নয়। → ?', steps: ['All + No = No', 'কোনো বিড়াল ইঁদুর নয়', 'উল্টে: কোনো ইঁদুর বিড়াল নয়; আর Some ইঁদুর বিড়াল নয়'] },
    ],
  },
  {
    t: 'Either–or (পরিপূরক জোড়া)', lvl: 2, drill: ['s2either', 'spair'],
    points: [
      'দুটি সিদ্ধান্ত আলাদাভাবে কেউ follow না করলেও তারা মিলে "Either I or II" হতে পারে।',
      'শর্ত: (১) একই দুটি term, (২) একটি ইতিবাচক একটি নেতিবাচক জোড়া — Some + No বা All + Some not, (৩) কোনোটিই আলাদা নিশ্চিত নয়।',
      'কেন কাজ করে: A আর B-এর মধ্যে হয় কিছু মিল আছে (Some), নয়তো একদম নেই (No) — তৃতীয় কোনো সম্ভাবনা নেই; তাই একটা সত্য হতেই হবে।',
      'ফাঁদ: "Some A are B" ও "Some A are not B" either নয় — দুটো একসাথে সত্য হতে পারে।',
      'একটি সিদ্ধান্ত নিজেই follow করলে আর either বলা যায় না।',
    ],
    exs: [{ q: 'বিবৃতি: সব কাপ গ্লাস। কিছু গ্লাস বাক্স। সিদ্ধান্ত: I. কিছু কাপ বাক্স। II. কোনো কাপ বাক্স নয়।', steps: ['All + Some = নিশ্চিত কিছু নয় → I, II কোনোটাই আলাদা নয়', 'I (Some) ও II (No) একই term, পরস্পরবিরোধী', 'উত্তর: Either I or II'] }],
  },
  {
    t: 'সম্ভাবনা (Possibility) সিদ্ধান্ত', lvl: 2, drill: ['s2poss', 'snot'],
    points: [
      '"All A being B is a possibility" / "All A can be B" — follow করে যদি এমন অন্তত একটি চিত্র আঁকা যায় যেখানে এটা সত্য।',
      'কেন কাজ করে: সম্ভাবনা মানে "একটা জগতেও সম্ভব কি?" — নিশ্চিত হওয়ার দরকার নেই, শুধু কোনো বিবৃতি যেন নিষেধ না করে।',
      'নিষেধ চেনো: "No A is B" থাকলে A–B-এর কোনো মিলের সম্ভাবনা নেই; "All A are B" থাকলে "Some A not B"-এর সম্ভাবনা নেই; "Some A are not B" থাকলে "All A are B"-এর সম্ভাবনা নেই।',
      'নিষেধ পরোক্ষও হয়: All A are B + No B is C ⇒ A–C মিল অসম্ভব।',
      'যে দুটি term-এর মধ্যে সরাসরি কোনো বাঁধন নেই, তাদের প্রায় সব possibility follow করে।',
    ],
    exs: [{ q: 'সব পাখা ঘড়ি। কোনো ঘড়ি বাক্স নয়। I. কিছু পাখা বাক্স হওয়ার সম্ভাবনা আছে। II. সব বাক্স ঘড়ি হওয়ার সম্ভাবনা আছে।', steps: ['পাখা ⊂ ঘড়ি, ঘড়ি ও বাক্স আলাদা', 'I: পাখা ঘড়ির ভেতরে, বাক্স ঘড়িকে ছোঁয় না → অসম্ভব ✘', 'II: বাক্স ঘড়িকে ছুঁতেই পারে না → অসম্ভব ✘', 'উত্তর: কোনোটাই নয়'] }],
  },
  {
    t: '"Only a few", "At least some", "Only"', lvl: 2, drill: ['s2few'],
    points: [
      '"Only a few A are B" = কিছু A, B এবং কিছু A, B নয় (দুটোই নিশ্চিত)। তাই "All A are B" অসম্ভব।',
      '"At least some A are B" = "Some A are B" (সব হতেও পারে)।',
      '"Only A are B" = সব B-ই A (B-এর বৃত্ত A-এর ভেতরে)। কেন: B হতে পারে শুধু A-রাই, তাই কোনো B, A-এর বাইরে নেই।',
      '"Only a few" সিদ্ধান্ত follow করতে Some আর Some not দুটোই নিশ্চিত হতে হবে।',
    ],
    exs: [{ q: 'মাত্র কয়েকটি আম আপেল। সব আপেল জামা। I. সব আম আপেল হওয়ার সম্ভাবনা আছে। II. কিছু আম জামা।', steps: ['"মাত্র কয়েকটি" = Some + Some not', 'I: Some not নিশ্চিত, তাই "সব আম আপেল" অসম্ভব ✘', 'II: Some + All = Some ✔', 'উত্তর: শুধু II'] }],
  },
  {
    t: 'তিন বিবৃতি, 4-term শিকল, উল্টো ও সংকেত প্রশ্ন', lvl: 3, drill: ['s3', 'schain', 'srev', 'scoded', 's3multi'],
    points: [
      'তিন বিবৃতি A–B, B–C, C–D: প্রথমে (A–B, B–C) থেকে A–C বের করো, তারপর (A–C, C–D) থেকে A–D।',
      'শিকলের কোনো ধাপে সিদ্ধান্ত না এলে, তার পরের দূরের term নিয়ে নিশ্চিত কিছু আসে না (possibility বাদে)।',
      'উল্টো (reverse) প্রশ্নে প্রতিটি বিকল্প বিবৃতি-জোড়ায় rule table চালাও; সিদ্ধান্ত না এলে বাদ।',
      'সংকেত প্রশ্নে আগে চিহ্নগুলো ডিকোড করে সাধারণ বিবৃতি বানাও।',
      'কেন কাজ করে: প্রতিটি দূরের সিদ্ধান্ত আসলে পাশাপাশি দুটি বিবৃতির সিদ্ধান্তের শিকল — তাই এক ধাপে ভাঙলে পুরো শিকল ভাঙে।',
    ],
    exs: [{ q: 'সব রাস্তা বাড়ি। সব বাড়ি গাছ। কিছু গাছ নদী। I. সব রাস্তা গাছ। II. কিছু রাস্তা নদী।', steps: ['All + All = All → সব রাস্তা গাছ ✔', 'All (রাস্তা–গাছ) + Some (গাছ–নদী) → নিশ্চিত কিছু নয়', 'II ✘ (রাস্তা ও নদী আলাদা রাখা যায়)', 'উত্তর: শুধু I'] }],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['s3multi', 's2either', 's2poss', 'srev'],
    points: [
      'দুটি নেতিবাচক (No/Some not) বিবৃতি থেকে কোনো নিশ্চিত সিদ্ধান্ত আসে না; দুটি Some থেকেও না।',
      'বিবৃতিতে কোনো "No" না থাকলে কোনো নেতিবাচক নিশ্চিত সিদ্ধান্ত (No / Some not) আসে না (Only a few / Some not ছাড়া)।',
      'বিবৃতিতে "No" থাকলে ইতিবাচক নিশ্চিত সিদ্ধান্ত সাধারণত শুধু অন্য জোড়া থেকে আসে — নেতিবাচক জোড়ার term নিয়ে Some/All কখনো নয়।',
      'Possibility: আগে দেখো দুটি term-এর মধ্যে কোনো "No" বা "All"-শিকল আছে কিনা; না থাকলে possibility follow করে।',
      'Either চেক শেষে করো: বাদ পড়া দুটি সিদ্ধান্তের term এক এবং Some/No বা All/Some not কিনা।',
      'উত্তর যাচাই: যে সিদ্ধান্তকে "follows" বলছ, তার উল্টোটা দিয়ে একটা চিত্র আঁকার চেষ্টা করো — না পারলে উত্তর ঠিক।',
    ],
    exs: [
      { q: 'কিছু বাস গাড়ি। কোনো গাড়ি রাস্তা নয়। I. কিছু বাস রাস্তা নয়। II. কিছু রাস্তা বাস নয়।', steps: ['Some + No = Some not (প্রথম term থেকে)', 'I ✔', 'II: Some not উল্টে আসে না, রাস্তা সব বাসের ভেতরে হতে পারে ✘', 'উত্তর: শুধু I'] },
      { q: 'সব ফুল গাছ। কিছু গাছ পাখি। I. সব ফুল পাখি হওয়ার সম্ভাবনা আছে। II. কোনো ফুল পাখি নয়।', steps: ['ফুল–পাখি সরাসরি কোনো নিষেধ নেই → I ✔ (possibility)', 'II নিশ্চিত নয় ✘', 'উত্তর: শুধু I'] },
    ],
  },
];

// ---------------------------------------------------------------- notes
const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'বিবৃতি সত্য ধরে নাও (বাস্তবে অদ্ভুত হলেও); শুধু বিবৃতি থেকে যা আসে তা-ই সিদ্ধান্ত।',
    '"Follows" = সব সম্ভাব্য Venn-চিত্রে সত্য; "possibility follows" = অন্তত একটি চিত্রে সত্য।',
    'চার মূল বিবৃতি: All, Some, No, Some not। Some মানে অন্তত একটি, সবও হতে পারে।',
    'Some ও No প্রতিসম (উল্টে লেখা যায়); All উল্টালে Some; Some not উল্টানো যায় না।',
    'বিরোধী জোড়া: All ↔ Some not, Some ↔ No — একটির সত্যতা অন্যটিকে মিথ্যা করে, আর একটা সত্য হবেই।',
    'Rule table: All+All=All, All+No=No, Some+All=Some, Some+No=Some not; বাকিগুলো থেকে নিশ্চিত কিছু আসে না।',
    'Either–or: একই term, বিরোধী জোড়া, আর কোনোটাই আলাদা নিশ্চিত নয়।',
    '"Only a few" = Some + Some not; "At least some" = Some; "Only A are B" = All B are A।',
  ],
  patterns: [
    P('এক বিবৃতি থেকে উল্টে লেখা', 'দেখলেই বুঝবে: একটি মাত্র বিবৃতি, প্রশ্ন "কোনটি নিশ্চিত"।', ['All → Some (উল্টো)', 'Some ↔ Some, No ↔ No', 'Some not উল্টানো যায় না'], { q: 'সব আংটি বাক্স। কোনটি নিশ্চিত?', steps: ['উল্টে: কিছু বাক্স আংটি ✔', '"সব বাক্স আংটি" নিশ্চিত নয়'] }, ['simm']),
    P('All + All', 'দেখলেই বুঝবে: A–B All, B–C All।', ['A ⊂ B ⊂ C', 'সব A-ই C; কিছু C, A'], { q: 'সব পাখা ঘড়ি, সব ঘড়ি বাক্স', steps: ['সব পাখা বাক্স ✔', 'কিছু বাক্স পাখা ✔'] }, ['s2basic'], 'All + All = All'),
    P('All + No', 'দেখলেই বুঝবে: প্রথমটি All, দ্বিতীয়টি No (মাঝের term দিয়ে যুক্ত)।', ['A ⊂ B, B আর C আলাদা', 'কোনো A, C নয়'], { q: 'সব কাপ গ্লাস, কোনো গ্লাস বাক্স নয়', steps: ['কোনো কাপ বাক্স নয় ✔', 'কিছু বাক্স কাপ নয় ✔'] }, ['s2basic'], 'All + No = No'),
    P('Some + All', 'দেখলেই বুঝবে: Some দিয়ে শুরু, পরে All।', ['A–B-এর সাধারণ অংশ C-এর ভেতরে', 'কিছু A, C'], { q: 'কিছু গাছ ফুল, সব ফুল পাখি', steps: ['কিছু গাছ পাখি ✔'] }, ['s2basic', 'swhich'], 'Some + All = Some'),
    P('Some + No', 'দেখলেই বুঝবে: Some দিয়ে শুরু, পরে No।', ['A-র যে অংশ B, সেটা C নয়', 'কিছু A, C নয় (শুধু এই দিকে)'], { q: 'কিছু বাস গাড়ি, কোনো গাড়ি রাস্তা নয়', steps: ['কিছু বাস রাস্তা নয় ✔', 'কিছু রাস্তা বাস নয় ✘'] }, ['s2basic'], 'Some + No = Some not', '"Some not" উল্টে লিখে ফেলা।'),
    P('All + Some / Some + Some (কিছু আসে না)', 'দেখলেই বুঝবে: মাঝের term দুবারই আংশিক (Some) বা All-এর পর Some।', ['নিশ্চিত কিছু নয়', 'বিরোধী জোড়া থাকলে either'], { q: 'সব কাপ গ্লাস, কিছু গ্লাস বাক্স: I. কিছু কাপ বাক্স II. কোনো কাপ বাক্স নয়', steps: ['নিশ্চিত কিছু নয়', 'I–II: Some/No জোড়া → Either'] }, ['s2either']),
    P('Either–or', 'দেখলেই বুঝবে: দুটি সিদ্ধান্ত একই দুই term নিয়ে, একটা ইতিবাচক একটা নেতিবাচক।', ['আগে দেখো আলাদাভাবে কেউ follow করে কিনা', 'না করলে Some/No বা All/Some not জোড়া কিনা'], { q: 'I. কিছু A, B II. কোনো A, B নয় (কোনোটাই নিশ্চিত নয়)', steps: ['একই term, বিরোধী', 'Either I or II'] }, ['s2either', 'spair'], undefined, '"Some A are B" + "Some A are not B" কে either বলা।'),
    P('Possibility: সরাসরি নিষেধ', 'দেখলেই বুঝবে: "can be", "is a possibility"।', ['দুটি term-এর মধ্যে No থাকলে মিল-সম্ভাবনা নয়', 'All থাকলে "Some not"-সম্ভাবনা নয়'], { q: 'কোনো ফুল পাখি নয়: "কিছু ফুল পাখি হওয়ার সম্ভাবনা"?', steps: ['No সরাসরি নিষেধ করে', 'follow করে না'] }, ['s2poss']),
    P('Possibility: পরোক্ষ নিষেধ', 'দেখলেই বুঝবে: All + No শিকলের দুই প্রান্তের term নিয়ে possibility।', ['All + No ⇒ No (নিশ্চিত)', 'তাই মিলের possibility অসম্ভব'], { q: 'সব পাখা ঘড়ি, কোনো ঘড়ি বাক্স নয়: "সব পাখা বাক্স হতে পারে"?', steps: ['পাখা ঘড়ির ভেতরে, বাক্স ঘড়ির বাইরে', 'অসম্ভব'] }, ['s2poss']),
    P('Possibility: কোনো বাঁধন নেই', 'দেখলেই বুঝবে: দুটি term-এর মধ্যে নিশ্চিত কোনো সম্পর্ক বের হয় না।', ['সব ধরনের possibility (All/Some/No/Some not) follow করে'], { q: 'সব আম আপেল, কিছু আপেল জামা: "সব জামা আম হতে পারে"?', steps: ['আম–জামা কোনো নিষেধ নেই', 'follow করে'] }, ['s2poss']),
    P('Only a few', 'দেখলেই বুঝবে: "Only a few A are B"।', ['= Some A are B + Some A are not B', '"All A are B" ও তার possibility অসম্ভব'], { q: 'মাত্র কয়েকটি গাছ ফুল: "সব গাছ ফুল হতে পারে"?', steps: ['Some not নিশ্চিত', 'অসম্ভব'] }, ['s2few']),
    P('Only / At least some', 'দেখলেই বুঝবে: "Only A are B" বা "At least some"।', ['Only A are B = All B are A', 'At least some = Some'], { q: 'কেবল ডাক্তাররাই গায়ক: কোনটি নিশ্চিত?', steps: ['সব গায়ক ডাক্তার', 'কিছু ডাক্তার গায়ক'] }, ['s2few']),
    P('তিন বিবৃতি / 4-term শিকল', 'দেখলেই বুঝবে: A–B, B–C, C–D; সিদ্ধান্ত A–D বা B–D।', ['জোড়ায় জোড়ায় rule table', 'কোনো ধাপে ভাঙলে দূরে নিশ্চিত কিছু নয়'], { q: 'সব A, B; সব B, C; কোনো C, D নয়: A–D?', steps: ['সব A, C', 'All + No = কোনো A, D নয় ✔'] }, ['s3', 'schain']),
    P('মিশ্র উত্তর (3–4 সিদ্ধান্ত)', 'দেখলেই বুঝবে: বিকল্পে "Only I and either II or IV" ধরনের লেখা।', ['প্রতিটি আলাদা যাচাই', 'বাদ পড়াদের মধ্যে either জোড়া খোঁজো', 'বিকল্প মিলিয়ে নাও'], { q: 'I ✔, II ✘, III ✘, IV ✘; II–III Some/No জোড়া', steps: ['Only I and either II or III follow'] }, ['s3multi']),
    P('উল্টো (Reverse) প্রশ্ন', 'দেখলেই বুঝবে: সিদ্ধান্ত দেওয়া, প্রশ্ন "কোন বিবৃতি থেকে আসে"।', ['প্রতিটি বিকল্পে rule table', 'Some-সিদ্ধান্তে Some+All বা All+All চাই; No-তে All+No'], { q: '"কিছু A, C নয়" — কোন জোড়া?', steps: ['Some + No বা All(A–B) + No(B–C) খোঁজো'] }, ['srev']),
    P('কখনোই সত্য নয়', 'দেখলেই বুঝবে: "Which can never be true / is impossible"।', ['নিশ্চিত সিদ্ধান্তগুলো বের করো', 'তাদের বিরোধীটাই অসম্ভব'], { q: 'সব কলম বই, কোনো বই চেয়ার নয়: অসম্ভব কোনটি?', steps: ['নিশ্চিত: কোনো কলম চেয়ার নয়', 'অসম্ভব: কিছু কলম চেয়ার'] }, ['snot']),
    P('সংকেত (Coded) syllogism', 'দেখলেই বুঝবে: @, #, $ চিহ্ন দিয়ে বিবৃতি।', ['চিহ্ন ডিকোড', 'সাধারণ নিয়মে সমাধান'], { q: '@ = All, $ = No: A @ B, B $ C → A ? C', steps: ['All + No = No', 'A $ C'] }, ['scoded']),
  ],
  mistakes: [
    'বাস্তব জ্ঞান দিয়ে বিচার করা ("কলম তো বই নয়!")।',
    'All A are B থেকে All B are A ধরে নেওয়া।',
    'Some not উল্টে লেখা।',
    '"Some" মানে "সব নয়" ভাবা — Some সব হলেও সত্য।',
    'Either–or-এ term না মিলিয়ে বা একটা আগেই follow করলেও either বলা।',
    'Possibility-তে পরোক্ষ নিষেধ (All + No) চোখ এড়ানো।',
    '"Only a few"-কে শুধু Some ধরা (Some not অংশটা ভুলে যাওয়া)।',
  ],
  revise: [
    'All + All = All', 'All + No = No', 'Some + All = Some', 'Some + No = Some not (reverse নয়)',
    'Some + Some / All + Some / No + No = কিছু নয়',
    'All A are B → Some B are A', 'Some ↔ Some, No ↔ No, Some not ✘ conversion',
    'বিরোধী: All ↔ Some not, Some ↔ No',
    'Either: একই term + বিরোধী জোড়া + কেউ আলাদা নয়',
    'Possibility: কোনো নিষেধ না থাকলেই follow',
    'Only a few = Some + Some not', 'Only A are B = All B are A',
  ],
};

export default { id: 'syllogism', icon: '∴', en: 'Syllogism', bn: 'সিলোজিজম (ন্যায়বাক্য)', color: '#7c3aed', types, lessons, notes, calcs: [] };
