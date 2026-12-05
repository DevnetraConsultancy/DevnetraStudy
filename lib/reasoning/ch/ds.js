// Reasoning data sufficiency. Every question is decided by computation:
// the question is solved with Statement I only, Statement II only and both together.
// World-based domains (ranking, order, day, date, age, coding) enumerate every possible world;
// blood relation and direction use structural checks on the generated family / map.
import { ri, pick, shuffle, sample, fixed, seg, label, shape, svgWrap } from '../kit.js';
import { fam, rel, basic, nb, randPath, LB, lab, W, letters, par } from './blood.js';

// ---------- the fixed 4-option set (same wording everywhere) ----------
const OPTS = [
  'Statement I alone is sufficient (শুধু I যথেষ্ট)',
  'Statement II alone is sufficient (শুধু II যথেষ্ট)',
  'Both I and II together are needed (I ও II দুটোই লাগবে)',
  'Neither I nor II, even together, is sufficient (দুটো মিলেও যথেষ্ট নয়)',
];
/** -1 = each alone sufficient (not in this option set → regenerate). */
const cat = (a, b, both) => (a && b ? -1 : a ? 0 : b ? 1 : both ? 2 : 3);
const WHY = [
  'I একাই একটি নির্দিষ্ট উত্তর দেয়, II একা দেয় না',
  'II একাই একটি নির্দিষ্ট উত্তর দেয়, I একা দেয় না',
  'কোনোটাই একা পারে না, কিন্তু দুটো মিলে একটি উত্তর দেয়',
  'দুটো মিলেও একাধিক উত্তর সম্ভব থাকে',
];
const MN = ['Ravi', 'Amit', 'Sourav', 'Rahul', 'Arjun', 'Vikram', 'Sanjay', 'Kunal', 'Rohit', 'Tapan', 'Arnab', 'Manoj'];
const FN = ['Rita', 'Sima', 'Priya', 'Ananya', 'Mousumi', 'Kavita', 'Neha', 'Puja', 'Rina', 'Sunita', 'Tania', 'Payel'];
const NAMES = [...MN, ...FN];
const ord = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
const bo = (n) => `${n}${{ 1: 'ম', 2: 'য়', 3: 'য়', 4: 'র্থ', 6: 'ষ্ঠ' }[n] || 'তম'}`;
const F = (en, bn, ok) => ({ en, bn, ok });
const join = (fs, k) => fs.map((f) => f[k]).join(k === 'en' ? '; ' : '; ');

/**
 * Generic DS question. build() → { stemEn, stemBn, qEn, qBn, pool: [{en, bn}], ev(idxs) → {ok, why} }.
 * Picks a target option, then splits pool facts into I and II until the computed category matches.
 */
function makeDS(build, trick, o = {}) {
  for (let t = 0; t < 50; t++) {
    const B = build(), n = B.pool.length, memo = new Map();
    const ev = (ix) => { const key = [...ix].sort().join(); if (!memo.has(key)) memo.set(key, B.ev(ix)); return memo.get(key); };
    // sample many I/II splits, bucket them by the computed option, then pick a random available option
    const byCat = [[], [], [], []];
    for (let k = 0; k < 50; k++) {
      const idx = shuffle([...Array(n).keys()]), a = Math.random() < 0.3 && n >= 4 ? 2 : 1, b = Math.random() < 0.3 && n >= a + 2 ? 2 : 1;
      const I = idx.slice(0, a), II = idx.slice(a, a + b);
      const rI = ev(I), rII = ev(II), rB = ev([...I, ...II]), c = cat(rI.ok, rII.ok, rB.ok);
      if (c >= 0) byCat[c].push({ I, II, rI, rII, rB });
    }
    const avail = [0, 1, 2, 3].filter((c) => byCat[c].length);
    if (!avail.length) continue;
    const want = ri(0, 3);
    if (!avail.includes(want) && t < 6) continue;
    const c = avail.includes(want) ? want : pick(avail);
    const { I, II, rI, rII, rB } = pick(byCat[c]);
    const fI = I.map((i) => B.pool[i]), fII = II.map((i) => B.pool[i]);
    return fixed({
      en: `${B.stemEn ? B.stemEn + ' ' : ''}${B.qEn} Statement I: ${join(fI, 'en')}. Statement II: ${join(fII, 'en')}.`,
      bn: `${B.stemBn ? B.stemBn + ' ' : ''}${B.qBn} বিবৃতি I: ${join(fI, 'bn')}। বিবৃতি II: ${join(fII, 'bn')}।`,
      fig: B.fig,
      opts: OPTS, ans: OPTS[c],
      steps: [`শুধু I: ${rI.why}`, `শুধু II: ${rII.why}`, c <= 1 ? 'একটি বিবৃতি একাই যথেষ্ট, তাই অন্যটি মেলানোর দরকার নেই' : `I + II একসাথে: ${rB.why}`, `সিদ্ধান্ত: ${WHY[c]} → ${OPTS[c]}`],
      trick,
    });
  }
  throw new Error('makeDS');
}

/** World-enumeration evaluator. */
function worldEval(worlds, pool, val, show = String) {
  const masks = [], V = worlds.map(val), n = worlds.length;
  const mask = (k) => { if (!masks[k]) { const m = new Uint8Array(n), f = pool[k].ok; for (let i = 0; i < n; i++) m[i] = f(worlds[i]) ? 1 : 0; masks[k] = m; } return masks[k]; };
  return (idxs) => {
    const s = new Set(), ms = idxs.map(mask);
    outer: for (let i = 0; i < n; i++) { for (const m of ms) if (!m[i]) continue outer; s.add(V[i]); if (s.size > 9) break; }
    const arr = [...s];
    if (arr.length === 1) return { ok: true, why: `একটাই সম্ভাব্য উত্তর: ${show(arr[0])} → যথেষ্ট ✓` };
    return { ok: false, why: arr.length > 8 ? `অনেক সম্ভাব্য উত্তর (যেমন ${arr.slice(0, 3).map(show).join(', ')} …) → যথেষ্ট নয় ✗` : `${arr.length}টি সম্ভাব্য উত্তর: ${arr.map(show).join(', ')} → যথেষ্ট নয় ✗` };
  };
}

// ---------- ranking ----------
const RANK_W = (() => { const w = []; for (let n = 2; n <= 26; n++) for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (a !== b) w.push({ n, a, b }); return w; })();
function rankBuild(lvl) {
  const [X, Y] = sample(NAMES, 2), N = ri(10, 20), x = ri(2, N - 1);
  let y; do { y = ri(1, N); } while (y === x);
  const pool = [
    F(`${X} is ${ord(x)} from the left`, `${X} বাঁ দিক থেকে ${bo(x)}`, (w) => w.a === x),
    F(`${X} is ${ord(N - x + 1)} from the right`, `${X} ডান দিক থেকে ${bo(N - x + 1)}`, (w) => w.n - w.a === N - x),
    F(`there are ${N} students in the row`, `সারিতে ${N} জন ছাত্র আছে`, (w) => w.n === N),
    F(`${Y} is ${ord(y)} from the left`, `${Y} বাঁ দিক থেকে ${bo(y)}`, (w) => w.b === y),
  ];
  if (lvl >= 2) {
    pool.push(F(`${Y} is ${ord(N - y + 1)} from the right`, `${Y} ডান দিক থেকে ${bo(N - y + 1)}`, (w) => w.n - w.b === N - y));
    pool.push(F(`${Y} is ${Math.abs(y - x)} place${Math.abs(y - x) > 1 ? 's' : ''} to the ${y > x ? 'right' : 'left'} of ${X}`, `${Y}, ${X}-এর ${Math.abs(y - x)} ঘর ${y > x ? 'ডানে' : 'বাঁয়ে'}`, (w) => w.b - w.a === y - x));
  }
  if (lvl >= 3) {
    pool.push(F(`there are ${Math.abs(y - x) - 1} students between ${X} and ${Y}`, `${X} ও ${Y}-এর মাঝে ${Math.abs(y - x) - 1} জন`, (w) => Math.abs(w.a - w.b) === Math.abs(x - y)));
    if (N % 2 === 1 && x === (N + 1) / 2) pool.push(F(`${X} is exactly in the middle of the row`, `${X} সারির ঠিক মাঝখানে`, (w) => 2 * w.a - 1 === w.n));
    pool.push(F(`if ${X} and ${Y} interchange places, ${X} becomes ${ord(y)} from the left`, `${X} ও ${Y} জায়গা বদলালে ${X} বাঁ থেকে ${bo(y)} হয়`, (w) => w.b === y));
    pool.push(F(`${X} is to the ${x < y ? 'left' : 'right'} of ${Y}`, `${X}, ${Y}-এর ${x < y ? 'বাঁয়ে' : 'ডানে'}`, (w) => (w.a < w.b) === (x < y)));
  }
  const qs = lvl === 1
    ? [[`How many students are there in the row?`, 'সারিতে মোট কতজন?', (w) => w.n], [`What is ${X}'s position from the right?`, `ডান দিক থেকে ${X} কততম?`, (w) => w.n - w.a + 1]]
    : lvl === 2
      ? [[`How many students are there in the row?`, 'সারিতে মোট কতজন?', (w) => w.n], [`What is ${Y}'s position from the left?`, `বাঁ দিক থেকে ${Y} কততম?`, (w) => w.b], [`What is ${X}'s position from the right?`, `ডান দিক থেকে ${X} কততম?`, (w) => w.n - w.a + 1]]
      : [[`How many students are there between ${X} and ${Y}?`, `${X} ও ${Y}-এর মাঝে কতজন?`, (w) => Math.abs(w.a - w.b) - 1], [`What is ${Y}'s position from the right?`, `ডান দিক থেকে ${Y} কততম?`, (w) => w.n - w.b + 1], [`How many students are there in the row?`, 'সারিতে মোট কতজন?', (w) => w.n]];
  const [qEn, qBn, val] = pick(qs);
  return { stemEn: `${X} and ${Y} are standing in a row of students facing North.`, stemBn: `উত্তরমুখী এক সারি ছাত্রের মধ্যে ${X} ও ${Y} দাঁড়িয়ে।`, qEn, qBn, pool, ev: worldEval(RANK_W, pool, val) };
}

// ---------- order (comparison) ----------
const PERM_CACHE = {};
const permsN = (n) => (PERM_CACHE[n] ||= perms([...Array(n).keys()]));
function perms(a) {
  if (a.length <= 1) return [a];
  const out = [];
  a.forEach((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).forEach((p) => out.push([x, ...p])));
  return out;
}
const ATTR = [
  ['taller', 'shorter', 'tallest', 'লম্বা', 'সবচেয়ে লম্বা'],
  ['heavier', 'lighter', 'heaviest', 'ভারী', 'সবচেয়ে ভারী'],
  ['older', 'younger', 'oldest', 'বয়সে বড়', 'সবচেয়ে বড়'],
  ['richer', 'poorer', 'richest', 'ধনী', 'সবচেয়ে ধনী'],
];
function orderBuild(lvl) {
  const n = lvl === 3 ? 6 : 5, P = sample(NAMES, n), T = shuffle(P), A = pick(ATTR), r = (p, x) => p.indexOf(x);
  const pool = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const x = T[i], y = T[j];
    pool.push(Math.random() < 0.5 ? F(`${x} is ${A[0]} than ${y}`, `${x}, ${y}-এর চেয়ে ${A[3]}`, (p) => r(p, x) < r(p, y)) : F(`${y} is ${A[1]} than ${x}`, `${x}, ${y}-এর চেয়ে ${A[3]}`, (p) => r(p, x) < r(p, y)));
  }
  if (lvl === 3) {
    for (let i = 1; i < n - 1; i++) pool.push(F(`only ${i} person${i > 1 ? 's are' : ' is'} ${A[0]} than ${T[i]}`, `${T[i]}-এর চেয়ে ${A[3]} কেবল ${i} জন`, (p) => r(p, T[i]) === i));
    pool.push(F(`${T[0]} is the ${A[2]}`, `${T[0]} ${A[4]}`, (p) => r(p, T[0]) === 0));
    const z = T[ri(1, n - 2)];
    pool.push(F(`${z} is neither the ${A[2]} nor the least`, `${z} ${A[4]}ও নয়, সবচেয়ে কমও নয়`, (p) => r(p, z) > 0 && r(p, z) < n - 1));
  }
  const keep = shuffle(pool).slice(0, lvl === 3 ? 9 : 7);
  const k = ri(1, lvl === 3 ? 3 : 2);
  const q = k === 1 ? [`Who is the ${A[2]} among ${P.join(', ')}?`, `${P.join(', ')}-এর মধ্যে ${A[4]} কে?`] : [`Who is the ${ord(k)} ${A[2]} among ${P.join(', ')}?`, `${P.join(', ')}-এর মধ্যে ${bo(k)} ${A[3]} কে?`];
  return { qEn: q[0], qBn: q[1], pool: keep, ev: worldEval(permsN(n).map((ix) => ix.map((i) => P[i])), keep, (p) => p[k - 1]) };
}

// ---------- day of week ----------
const DAYS = [['Monday', 'সোমবার'], ['Tuesday', 'মঙ্গলবার'], ['Wednesday', 'বুধবার'], ['Thursday', 'বৃহস্পতিবার'], ['Friday', 'শুক্রবার'], ['Saturday', 'শনিবার'], ['Sunday', 'রবিবার']];
const DAY_W = (() => { const w = []; for (let b = 0; b < 7; b++) for (let c = 0; c < 7; c++) for (let t = 0; t < 7; t++) w.push({ b, c, t }); return w; })();
function dayBuild(lvl) {
  const [X, Y] = sample(NAMES, 2), b = ri(0, 6);
  let c; do { c = ri(0, 6); } while (c === b);
  const t = ri(0, 6), k = (b - c + 7) % 7, dl = (b - t + 7) % 7;
  const rel = { 0: ['is today', 'আজ'], 1: ['is tomorrow', 'আগামীকাল'], 2: ['is the day after tomorrow', 'পরশু'], 6: ['was yesterday', 'গতকাল ছিল'], 5: ['was the day before yesterday', 'গত পরশু ছিল'] }[dl] || [`is ${dl} days after today`, `আজ থেকে ${dl} দিন পরে`];
  const pool = [
    F(`${Y}'s birthday is on ${DAYS[c][0]}`, `${Y}-এর জন্মদিন ${DAYS[c][1]}`, (w) => w.c === c),
    F(`${X}'s birthday is ${k} day${k > 1 ? 's' : ''} after ${Y}'s birthday (in the same week)`, `${X}-এর জন্মদিন ${Y}-এর জন্মদিনের ${k} দিন পরে (একই সপ্তাহে)`, (w) => (w.b - w.c + 7) % 7 === k),
    F(`today is ${DAYS[t][0]}`, `আজ ${DAYS[t][1]}`, (w) => w.t === t),
    F(`${X}'s birthday ${rel[0]}`, `${X}-এর জন্মদিন ${rel[1]}`, (w) => (w.b - w.t + 7) % 7 === dl),
    b >= 5 ? F(`${X}'s birthday falls on a weekend`, `${X}-এর জন্মদিন সপ্তাহান্তে (শনি/রবি)`, (w) => w.b >= 5) : F(`${X}'s birthday does not fall on a weekend`, `${X}-এর জন্মদিন শনি/রবিবার নয়`, (w) => w.b < 5),
  ];
  if (lvl === 1) pool.push(F(`${X}'s birthday is on ${DAYS[b][0]}`, `${X}-এর জন্মদিন ${DAYS[b][1]}`, (w) => w.b === b));
  return { qEn: `On which day of the week is ${X}'s birthday?`, qBn: `${X}-এর জন্মদিন সপ্তাহের কোন দিনে?`, pool, ev: worldEval(DAY_W, pool, (w) => w.b, (v) => DAYS[v][0]) };
}

// ---------- date in a month ----------
const DATE_W = (() => { const w = []; for (let d = 1; d <= 30; d++) for (let e = 1; e <= 30; e++) w.push({ d, e }); return w; })();
const isPrime = (n) => n > 1 && [...Array(Math.max(0, Math.floor(Math.sqrt(n)) - 1)).keys()].every((i) => n % (i + 2) !== 0);
function dateBuild() {
  const [X, Y] = sample(NAMES, 2), d = ri(6, 26), k = ri(2, 5), e = d - k;
  const mon = pick([['March', 'মার্চ'], ['August', 'আগস্ট'], ['November', 'নভেম্বর']]);
  const a1 = d - ri(1, 4), b1 = d + ri(1, 4), a2 = d - ri(1, 4), b2 = d + ri(1, 3);
  const pool = [
    F(`${X} remembers that the date is after ${ord(a1)} but before ${ord(b1)} ${mon[0]}`, `${X}-এর মনে আছে তারিখটা ${a1}-এর পরে কিন্তু ${b1}-এর আগে`, (w) => w.d > a1 && w.d < b1),
    F(`${Y} remembers that it is after ${ord(a2)} but before ${ord(b2)} ${mon[0]}`, `${Y}-এর মনে আছে ${a2}-এর পরে কিন্তু ${b2}-এর আগে`, (w) => w.d > a2 && w.d < b2),
    F(`the date is an ${d % 2 ? 'odd' : 'even'} number`, `তারিখটি ${d % 2 ? 'বিজোড়' : 'জোড়'}`, (w) => w.d % 2 === d % 2),
    F(`the meeting is ${k} days after ${Y}'s birthday`, `মিটিং ${Y}-এর জন্মদিনের ${k} দিন পরে`, (w) => w.d - w.e === k),
    F(`${Y}'s birthday is on ${ord(e)} ${mon[0]}`, `${Y}-এর জন্মদিন ${mon[1]}-এর ${e} তারিখে`, (w) => w.e === e),
    isPrime(d) ? F('the date is a prime number', 'তারিখটি একটি মৌলিক সংখ্যা', (w) => isPrime(w.d)) : F(`the date is a multiple of ${d % 3 === 0 ? 3 : d % 5 === 0 ? 5 : 2}`, `তারিখটি ${d % 3 === 0 ? 3 : d % 5 === 0 ? 5 : 2}-এর গুণিতক`, (w) => w.d % (d % 3 === 0 ? 3 : d % 5 === 0 ? 5 : 2) === 0),
  ];
  return { qEn: `On which date of ${mon[0]} is the meeting?`, qBn: `${mon[1]}-এর কোন তারিখে মিটিং?`, pool, ev: worldEval(DATE_W, pool, (w) => w.d, (v) => `${v} তারিখ`) };
}

// ---------- age ----------
const AGE_W = (() => { const w = []; for (let A = 1; A <= 90; A++) for (let B = 1; B <= 90; B++) w.push({ A, B }); return w; })();
function ageBuild() {
  const [X, Y] = sample(NAMES, 2);
  let A, B, p, q;
  do { [p, q] = pick([[3, 2], [4, 3], [5, 3], [5, 4], [7, 4], [2, 1], [3, 1], [5, 2], [7, 3]]); const t = ri(2, 12); A = p * t; B = q * t; } while (A > 80 || B < 4);
  const pool = [
    F(`${X} is ${A - B} years older than ${Y}`, `${X}, ${Y}-এর চেয়ে ${A - B} বছরের বড়`, (w) => w.A - w.B === A - B),
    F(`the ratio of the present ages of ${X} and ${Y} is ${p} : ${q}`, `${X} ও ${Y}-এর বর্তমান বয়সের অনুপাত ${p} : ${q}`, (w) => w.A * q === w.B * p),
    F(`the sum of their present ages is ${A + B} years`, `দুজনের বর্তমান বয়সের যোগফল ${A + B} বছর`, (w) => w.A + w.B === A + B),
    F(`${Y} is ${B} years old now`, `${Y}-এর বর্তমান বয়স ${B} বছর`, (w) => w.B === B),
    F(`${X} is older than ${Y}`, `${X}, ${Y}-এর চেয়ে বড়`, (w) => w.A > w.B),
  ];
  if (A > 2 * B) { const n = A - 2 * B; pool.push(F(`after ${n} years ${X} will be twice as old as ${Y}`, `${n} বছর পরে ${X}-এর বয়স ${Y}-এর দ্বিগুণ হবে`, (w) => w.A + n === 2 * (w.B + n))); }
  for (let n = 1; n < B; n++) { const r = (A - n) / (B - n); if (Number.isInteger(r) && r >= 2 && r <= 5) { pool.push(F(`${n} years ago ${X} was ${r} times as old as ${Y}`, `${n} বছর আগে ${X}-এর বয়স ছিল ${Y}-এর ${r} গুণ`, (w) => w.B > n && w.A - n === r * (w.B - n))); break; } }
  return { qEn: `What is ${X}'s present age?`, qBn: `${X}-এর বর্তমান বয়স কত?`, pool, ev: worldEval(AGE_W, pool, (w) => w.A, (v) => `${v} বছর`) };
}

// ---------- coding (word ↔ code, order scrambled) ----------
const VOC = ['sky', 'is', 'blue', 'birds', 'fly', 'high', 'sun', 'rises', 'red', 'tree', 'green', 'grows', 'tall', 'river', 'flows', 'fast'];
const CODES = ['ka', 'la', 'ma', 'na', 'pa', 'ta', 'ra', 'sa', 'da', 'ja', 'zo', 'mi'];
function codingBuild() {
  const words = sample(VOC, 6), codes = sample(CODES, 6), code = Object.fromEntries(words.map((w, i) => [w, codes[i]]));
  const stem = sample(words, 3), target = stem[0];
  const sentences = [];
  for (let t = 0; t < 30 && sentences.length < 4; t++) {
    const s = sample(words, ri(2, 3));
    if (!s.some((w) => stem.includes(w)) || s.every((w) => stem.includes(w)) && s.length === 3) continue;
    if (sentences.some((x) => x.join() === s.join())) continue;
    sentences.push(s);
  }
  const fmt = (s) => [`'${s.join(' ')}' is written as '${shuffle(s.map((w) => code[w])).join(' ')}'`, `'${s.join(' ')}' লেখা হয় '${shuffle(s.map((w) => code[w])).join(' ')}'`];
  const pool = sentences.map((s) => { const [en, bn] = fmt(s); return { en, bn, s }; });
  const st = fmt(stem);
  const ev = (idxs) => {
    const ss = [stem, ...idxs.map((i) => pool[i].s)], U = [...new Set(ss.flat())], C = U.map((w) => code[w]);
    const vals = new Set();
    for (const p of perms(C)) {
      const m = Object.fromEntries(U.map((w, i) => [w, p[i]]));
      if (ss.every((s) => { const a = s.map((w) => m[w]).sort().join(), b = s.map((w) => code[w]).sort().join(); return a === b; })) vals.add(m[target]);
    }
    const arr = [...vals];
    return arr.length === 1 ? { ok: true, why: `'${target}' কেবল একটি কোডের সাথে সব বাক্যে মেলে: '${arr[0]}' → যথেষ্ট ✓` } : { ok: false, why: `'${target}'-এর কোড ${arr.map((x) => `'${x}'`).join(' বা ')} হতে পারে → যথেষ্ট নয় ✗` };
  };
  return { stemEn: `In a certain code language, ${st[0]} (the order of codes may differ).`, stemBn: `একটি সাংকেতিক ভাষায় ${st[1]} (কোডের ক্রম আলাদা হতে পারে)।`, qEn: `What is the code for '${target}'?`, qBn: `'${target}'-এর কোড কী?`, pool, ev };
}

// ---------- blood relation (structural) ----------
function bloodBuild(lvl) {
  for (;;) {
    const P = fam({ max: 12 }), nm = letters(P), n = lvl === 1 ? 2 : ri(2, 3), path = randPath(P, n);
    if (!path) continue;
    const a = path[0], b = path[n];
    const link = (x, y) => ({ x, y, w: basic(P, x, y) });
    const pool = [];
    path.slice(0, -1).forEach((x, i) => {
      const y = path[i + 1];
      pool.push(lvl === 3 && i === 0 && Math.random() < 0.6 ? link(y, x) : Math.random() < 0.75 ? link(x, y) : link(y, x));
    });
    // distractor facts around the path
    for (const z of shuffle(path)) { const o = nb(P, z).filter((v) => !path.includes(v)); if (o.length && pool.length < n + 2) pool.push(Math.random() < 0.5 ? link(pick(o), z) : link(z, pick(o))); }
    if (lvl >= 2) pool.push({ x: a, g: P[a].g });
    const facts = pool.map((f) => (f.g ? { ...f, en: `${nm[f.x]} is ${f.g === 'M' ? 'a male' : 'a female'}`, bn: `${nm[f.x]} ${f.g === 'M' ? 'পুরুষ' : 'মহিলা'}` } : { ...f, en: `${nm[f.x]} is the ${W[f.w][0]} of ${nm[f.y]}`, bn: `${nm[f.x]}, ${nm[f.y]}-এর ${W[f.w][1]}` }));
    const kT = rel(P, a, b);
    const ev = (idxs) => {
      const fs = idxs.map((i) => facts[i]), links = fs.filter((f) => !f.g);
      const adj = {};
      for (const f of links) { (adj[f.x] ||= []).push(f.y); (adj[f.y] ||= []).push(f.x); }
      const seen = { [a]: -1 }, q = [a];
      while (q.length) { const u = q.shift(); for (const v of adj[u] || []) if (!(v in seen)) { seen[v] = u; q.push(v); } }
      const gk = fs.some((f) => (f.g && f.x === a) || (!f.g && f.x === a) || (!f.g && f.y === a && (f.w === 'husband' || f.w === 'wife')));
      if (!(b in seen)) return { ok: false, why: `${nm[a]} থেকে ${nm[b]} পর্যন্ত কোনো সম্পর্কের শিকল নেই → যথেষ্ট নয় ✗` };
      const ch = []; for (let x = b; x !== -1; x = seen[x]) ch.unshift(nm[x]);
      if (!gk) {
        const kM = rel(P, a, b, 'M'), kF = rel(P, a, b, 'F');
        return { ok: false, why: `শিকল ${ch.join(' – ')} পাওয়া যায়, কিন্তু ${nm[a]}-এর লিঙ্গ অজানা${kM && kF ? ` (${lab(kM)} না ${lab(kF)}?)` : ''} → যথেষ্ট নয় ✗` };
      }
      return { ok: true, why: `শিকল ${ch.join(' – ')} এবং ${nm[a]}-এর লিঙ্গ জানা → ${nm[a]} = ${nm[b]}-এর ${lab(kT)} → যথেষ্ট ✓` };
    };
    return { qEn: `How is ${nm[a]} related to ${nm[b]}?`, qBn: `${nm[a]}, ${nm[b]}-এর কে হন?`, pool: facts, ev };
  }
}

// ---------- direction (structural, signs and magnitudes) ----------
const DN = { N: ['North', 'উত্তর', 0, 1], S: ['South', 'দক্ষিণ', 0, -1], E: ['East', 'পূর্ব', 1, 0], W: ['West', 'পশ্চিম', -1, 0] };
const TRI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]];
function dirName(sx, sy) {
  const ns = sy > 0 ? ['North', 'উত্তর'] : sy < 0 ? ['South', 'দক্ষিণ'] : null, ew = sx > 0 ? ['East', 'পূর্ব'] : sx < 0 ? ['West', 'পশ্চিম'] : null;
  if (ns && ew) return [`${ns[0]}-${ew[0]}`, `${ns[1]}-${ew[1]}`];
  return ns || ew || ['same point', 'একই বিন্দু'];
}
function dirBuild(lvl, askDist) {
  const L = sample('ABCDEFGHJKLMNRTUVWXYZ'.split(''), 5), [Pn, Qn, R, S, T] = L;
  const [u, v] = shuffle(pick(TRI).slice(0, 2)), vert = Math.random() < 0.5;
  // Q → R → P (two perpendicular legs), or Q → R → S → P with the second axis split
  const legs = [];
  const ax1 = vert ? 'y' : 'x', s1 = pick([1, -1]), s2 = pick([1, -1]);
  if (lvl === 1 || Math.random() < 0.5) { legs.push([Qn, R, ax1, s1 * u], [R, Pn, ax1 === 'y' ? 'x' : 'y', s2 * v]); }
  else { const v1 = ri(1, v - 1); legs.push([Qn, R, ax1, s1 * u], [R, S, ax1 === 'y' ? 'x' : 'y', s2 * v1], [S, Pn, ax1 === 'y' ? 'x' : 'y', s2 * (v - v1)]); }
  const dname = (ax, d) => (ax === 'y' ? (d > 0 ? 'N' : 'S') : (d > 0 ? 'E' : 'W'));
  const fact = (from, to, ax, d, withD) => {
    const k = dname(ax, d);
    return { a: to, b: from, ax, d, known: withD, en: withD ? `${to} is ${Math.abs(d)} m to the ${DN[k][0]} of ${from}` : `${to} is to the ${DN[k][0]} of ${from}`, bn: withD ? `${to}, ${from}-এর ${Math.abs(d)} মি. ${DN[k][1]}ে` : `${to}, ${from}-এর ${DN[k][1]} দিকে` };
  };
  const pool = [];
  for (const [f, t, ax, d] of legs) pool.push(fact(f, t, ax, d, lvl === 1 ? true : Math.random() < 0.7));
  if (lvl >= 2) { const [f, t, ax, d] = pick(legs); pool.push(fact(f, t, ax, d, !pool.find((x) => x.a === t && x.b === f).known)); }
  // distractor: T hangs off P or Q
  const base = pick([Pn, Qn]), dd = ri(2, 9) * pick([1, -1]), tax = pick(['x', 'y']);
  pool.push(fact(base, T, tax, dd, true));
  const sx = Math.sign(legs.filter((l) => l[2] === 'x').reduce((s, l) => s + l[3], 0)), sy = Math.sign(legs.filter((l) => l[2] === 'y').reduce((s, l) => s + l[3], 0));
  const ev = (idxs) => {
    const fs = idxs.map((i) => pool[i]), adj = {};
    for (const f of fs) { (adj[f.b] ||= []).push(f); (adj[f.a] ||= []).push(f); }
    const seen = { [Qn]: null }, q = [Qn];
    while (q.length) { const x = q.shift(); for (const f of adj[x] || []) { const y = f.a === x ? f.b : f.a; if (!(y in seen)) { seen[y] = { f, from: x }; q.push(y); } } }
    if (!(Pn in seen)) return { ok: false, why: `${Qn} থেকে ${Pn} পর্যন্ত যোগসূত্র নেই → যথেষ্ট নয় ✗` };
    const terms = [];
    for (let x = Pn; x !== Qn; x = seen[x].from) {
      const { f, from } = seen[x], sgn = f.a === x ? 1 : -1; // travelling from → x
      // merge knowledge of the same pair from other facts
      const known = fs.some((g) => ((g.a === f.a && g.b === f.b) || (g.a === f.b && g.b === f.a)) && g.known);
      terms.push({ ax: f.ax, s: Math.sign(f.d) * sgn, m: known ? Math.abs(f.d) : null });
    }
    const axis = (ax) => {
      const ts = terms.filter((t) => t.ax === ax), K = ts.filter((t) => t.m != null).reduce((s, t) => s + t.s * t.m, 0), U = ts.filter((t) => t.m == null);
      if (!U.length) return { sign: Math.sign(K), val: K };
      if (U.every((t) => t.s > 0) && K >= 0) return { sign: 1, val: null };
      if (U.every((t) => t.s < 0) && K <= 0) return { sign: -1, val: null };
      return { sign: null, val: null };
    };
    const X = axis('x'), Y = axis('y');
    if (askDist) {
      if (X.val == null || Y.val == null) return { ok: false, why: 'পথ আছে, কিন্তু কোনো ধাপের দূরত্ব অজানা → সরলরেখা দূরত্ব বের হয় না ✗' };
      return { ok: true, why: `x = ${X.val}, y = ${Y.val} → দূরত্ব = √(${X.val}² + ${Y.val}²) = ${Math.hypot(X.val, Y.val)} মি. → যথেষ্ট ✓` };
    }
    if (X.sign == null || Y.sign == null) return { ok: false, why: 'একই অক্ষে উল্টো দিকের অজানা দূরত্ব আছে → কোন দিক বড় জানা যায় না ✗' };
    const nmD = dirName(X.sign, Y.sign);
    return { ok: true, why: `পূর্ব-পশ্চিমে ${X.sign > 0 ? 'পূর্ব' : X.sign < 0 ? 'পশ্চিম' : 'শূন্য'}, উত্তর-দক্ষিণে ${Y.sign > 0 ? 'উত্তর' : Y.sign < 0 ? 'দক্ষিণ' : 'শূন্য'} (দূরত্ব না জেনেও চিহ্ন নিশ্চিত) → ${nmD[1]} → যথেষ্ট ✓` };
  };
  const fig = svgWrap(seg([360, 52], [360, 20], { w: 2 }) + label(346, 20, 'N', { size: 13 }) + shape('dot', 120, 110, { r: 5 }) + label(120, 132, Qn, { size: 14 }) + shape('dot', 250, 110, { r: 5, accent: true }) + label(250, 132, Pn, { size: 14, accent: true }) + label(185, 100, '?', { size: 20, accent: true }), `${Qn} থেকে ${Pn}: প্রশ্ন`, 400, 160);
  return { qEn: askDist ? `What is the shortest distance between ${Pn} and ${Qn}?` : `In which direction is ${Pn} with respect to ${Qn}?`, qBn: askDist ? `${Pn} ও ${Qn}-এর সরলরেখা দূরত্ব কত?` : `${Qn}-এর সাপেক্ষে ${Pn} কোন দিকে?`, pool, ev, fig, _ok: sx || sy };
}

// ---------- types ----------
const T_RANK = 'প্রশ্নের উত্তর বের করার আগে শুধু দেখো "একটাই মান আসে কি না" — L + R − 1 লাগলে দুই দিকের অবস্থান একই মানুষের হতে হবে।';
const types = [
  { id: 'dsrank1', lvl: 1, bn: 'DS সূচনা: সারিতে অবস্থান / মোট', gen: () => makeDS(() => rankBuild(1), T_RANK) },
  { id: 'dsday1', lvl: 1, bn: 'DS সূচনা: সপ্তাহের কোন দিন', gen: () => makeDS(() => dayBuild(1), '"আজ কী বার" না জানলে "গতকাল ছিল" কোনো কাজে আসে না — আপেক্ষিক তথ্যের সাথে একটা নির্দিষ্ট দিন চাই।') },
  { id: 'dsdir1', lvl: 1, bn: 'DS সূচনা: দিক (দূরত্বসহ)', gen: () => makeDS(() => dirBuild(1, false), 'শুরু আর শেষ বিন্দু একটা শিকলে যুক্ত হলেই দিক পাওয়া যায় — অপ্রাসঙ্গিক বিন্দুর তথ্য বাদ দাও।') },
  { id: 'dsblood1', lvl: 1, bn: 'DS সূচনা: রক্তের সম্পর্ক', gen: () => makeDS(() => bloodBuild(1), 'দুটো শর্ত: (১) দুজনকে জোড়ার শিকল, (২) প্রশ্নের মানুষটির লিঙ্গ।') },
  { id: 'dsrank', lvl: 2, bn: 'Ranking DS: মোট / অবস্থান / আপেক্ষিক অবস্থান', gen: () => makeDS(() => rankBuild(2), T_RANK) },
  { id: 'dsorder', lvl: 2, bn: 'তুলনা DS: কে সবচেয়ে লম্বা / ২য় ভারী', gen: () => makeDS(() => orderBuild(2), 'প্রশ্নের জায়গাটুকু (যেমন সবচেয়ে লম্বা) নিশ্চিত হলেই যথেষ্ট — পুরো ক্রম লাগে না।') },
  { id: 'dsblood', lvl: 2, bn: 'Blood relation DS (৩ প্রজন্মের শিকল)', gen: () => makeDS(() => bloodBuild(2), 'শিকল + লিঙ্গ: "P is the son of Q" P-এর লিঙ্গ দেয়, Q-এর নয়।') },
  { id: 'dsdir', lvl: 2, bn: 'Direction DS: কোন দিকে (দূরত্ব না জেনেও?)', gen: () => makeDS(() => dirBuild(2, false), 'দিকের জন্য শুধু চিহ্ন লাগে: সব পূর্বমুখী ধাপ হলে দূরত্ব না জেনেও "পূর্বে" নিশ্চিত।') },
  { id: 'dsday', lvl: 2, bn: 'দিন (বার) নির্ণয়ের DS', gen: () => makeDS(() => dayBuild(2), 'আপেক্ষিক তথ্য (k দিন পরে) + একটা নির্দিষ্ট বার = উত্তর; শুধু আপেক্ষিক তথ্যে 7টা সম্ভাবনা থাকে।') },
  { id: 'dsdate', lvl: 2, bn: 'তারিখ নির্ণয়ের DS (মনে রাখা পরিসর)', gen: () => makeDS(dateBuild, 'দুই পরিসরের ছেদ একটাই তারিখ হলে যথেষ্ট; "জোড়/বিজোড়" শুধু ছাঁকনি।') },
  { id: 'dsdist', lvl: 3, bn: 'Direction DS: সরলরেখা দূরত্ব', gen: () => makeDS(() => dirBuild(3, true), 'দূরত্বের জন্য পথের প্রতিটি ধাপের মাপ লাগে — একটা ধাপের দূরত্ব না থাকলেই যথেষ্ট নয়।') },
  { id: 'dsrank3', lvl: 3, bn: 'Ranking DS: মাঝে কতজন, জায়গা বদল, মাঝের ব্যক্তি', gen: () => makeDS(() => rankBuild(3), '"মাঝে k জন" তথ্যে কে বাঁয়ে তা জানা যায় না — দুই case-এ দুটো উত্তর আসে কি না দেখো।') },
  { id: 'dsorder3', lvl: 3, bn: 'তুলনা DS (৬ জন, "only k are taller")', gen: () => makeDS(() => orderBuild(3), '"only k are taller than X" X-এর স্থান স্থির করে; সেটা প্রশ্নের স্থান হলে এক বাক্যেই উত্তর।') },
  { id: 'dsbloodg', lvl: 3, bn: 'Blood relation DS: লিঙ্গের ফাঁদ', gen: () => makeDS(() => bloodBuild(3), 'প্রশ্নের প্রথম নামটি কোনো বাক্যে subject হিসেবে না এলে তার লিঙ্গ অজানা — উত্তর তখন দুটো।') },
  { id: 'dsage', lvl: 3, bn: 'বয়সের DS (দুটি অজানা, দুটি সমীকরণ)', gen: () => makeDS(ageBuild, 'দুটো অজানা (দুজনের বয়স) → সাধারণত দুটো স্বাধীন তথ্য লাগে; "B-এর বয়স" + একটা সম্পর্ক হলে একটা বাক্যেই হতে পারে।') },
  { id: 'dscoding', lvl: 3, bn: 'Coding DS: শব্দের কোড বের হয় কি না', gen: () => makeDS(codingBuild, 'প্রশ্নের শব্দটি যত বাক্যে আছে তাদের সাধারণ কোড খোঁজো; অন্য বাক্য দিয়ে বাকি শব্দের কোড বাদ দিয়ে একটায় নামলে যথেষ্ট।') },
];

// ---------- lessons ----------
const OPT_TABLE = [['I একা ✓, II একা ✗', 'শুধু I যথেষ্ট'], ['I একা ✗, II একা ✓', 'শুধু II যথেষ্ট'], ['I একা ✗, II একা ✗, I + II ✓', 'দুটোই লাগবে'], ['I + II মিলেও ✗', 'দুটো মিলেও যথেষ্ট নয়']];
const FIG_FLOW = svgWrap(
  [['I একা?', 60], ['II একা?', 160], ['I + II?', 260]].map(([t, y], i) => shape('rect', 110, y - 20, { r: 52, w: 2 }) + label(110, y - 20, t, { size: 13 }) + (i < 2 ? seg([110, y + 12], [110, y + 48], { w: 2 }) + label(128, y + 30, '✗', { size: 13, anchor: 'start', bold: false }) : '')).join('') +
  seg([166, 40], [230, 40], { w: 2, accent: true }) + label(300, 40, '✓ → শুধু I (II দেখো: সেটাও ✓ হলে "দুটোই আলাদাভাবে")', { size: 11, accent: true }) +
  seg([166, 140], [230, 140], { w: 2, accent: true }) + label(300, 140, '✓ → শুধু II', { size: 12, accent: true }) +
  seg([166, 240], [230, 240], { w: 2, accent: true }) + label(300, 228, '✓ → দুটোই লাগবে', { size: 12, accent: true }) + label(300, 252, '✗ → দুটো মিলেও নয়', { size: 12 }),
  'Data sufficiency-র ধাপ: আগে I একা, তারপর II একা, তারপর দুটো একসাথে', 400, 270);

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: Data Sufficiency কী', lvl: 1, drill: ['dsrank1', 'dsday1'],
    points: [
      'প্রশ্ন দেখতে এমন: একটা প্রশ্ন, তার নিচে দুটো বিবৃতি I ও II। তোমাকে উত্তর বের করতে হবে না — শুধু বলতে হবে কোন বিবৃতি(গুলো) দিয়ে উত্তর নিশ্চিতভাবে বের করা যায়।',
      '"যথেষ্ট" মানে: সেই তথ্য দিয়ে ঠিক একটাই উত্তর পাওয়া যায়। দুটো বা বেশি উত্তর সম্ভব থাকলে যথেষ্ট নয়।',
      'এই অ্যাপের চারটি option সবসময় একই: শুধু I / শুধু II / দুটোই লাগবে / দুটো মিলেও নয়।',
      'কেন কাজ করে: প্রতিটি বিবৃতি সম্ভাবনার তালিকা ছাঁটে; তালিকায় একটাই সম্ভাবনা থাকলে উত্তর নিশ্চিত।',
      'Bank পরীক্ষায় পঞ্চম option "either I or II alone" থাকে — যখন দুটো বিবৃতিই আলাদাভাবে যথেষ্ট। এখানে সেই ধরন আসে না, কিন্তু পরীক্ষায় দেখলে চিনবে।',
    ],
    table: OPT_TABLE,
    exs: [
      { q: 'রবি সারির বাঁ থেকে কততম? I: রবি ডান থেকে 8ম। II: সারিতে 20 জন।', steps: ['শুধু I: মোট জানা নেই → অনেক উত্তর ✗', 'শুধু II: রবির অবস্থান নেই ✗', 'I + II: 20 − 8 + 1 = 13 ✓', 'উত্তর: দুটোই লাগবে'] },
      { q: 'আজ কী বার? I: গতকাল রবিবার ছিল। II: পরশু ছুটি।', steps: ['শুধু I: আজ সোমবার ✓', 'শুধু II: ছুটি কোন বার জানা নেই ✗', 'উত্তর: শুধু I'] },
    ],
  },
  {
    t: 'তিন ধাপের পদ্ধতি: I একা → II একা → দুটো একসাথে', lvl: 1, drill: ['dsdir1', 'dsblood1'],
    points: [
      'ধাপ ১: II ঢেকে রাখো, শুধু I দিয়ে চেষ্টা করো। ধাপ ২: I ভুলে যাও, শুধু II দিয়ে। ধাপ ৩: কোনোটাই একা না পারলে দুটো মিলিয়ে।',
      'সবচেয়ে বড় ভুল: I পড়ার পর II-এর তথ্য মাথায় রেখে "I যথেষ্ট" বলে ফেলা। প্রতিটি একা পরীক্ষার সময় অন্যটা সম্পূর্ণ ভুলে যাও।',
      'প্রশ্নের ভেতরের তথ্য (stem) সবসময় ব্যবহার করা যায় — শুধু I ও II আলাদা।',
      'কেন কাজ করে: option-গুলো ঠিক এই তিনটে পরীক্ষার ফলাফলের সম্ভাব্য মিল — তাই এই ক্রমে করলে উত্তর সরাসরি টেবিল থেকে পড়া যায়।',
    ],
    fig: FIG_FLOW,
    exs: [
      { q: 'P থেকে Q কোন দিকে? I: R, Q-এর 5 মি. উত্তরে। II: P, R-এর 12 মি. পূর্বে।', steps: ['শুধু I: P নেই ✗', 'শুধু II: Q নেই ✗', 'I + II: Q থেকে উত্তরে, তারপর পূর্বে → উত্তর-পূর্ব ✓', 'উত্তর: দুটোই লাগবে'], fig: FIG_FLOW },
    ],
  },
  {
    t: 'Ranking ও তুলনার DS', lvl: 2, drill: ['dsrank', 'dsorder', 'dsrank3'],
    points: [
      'মোট সংখ্যার জন্য একই মানুষের দুই দিকের অবস্থান লাগে (L + R − 1), অথবা সরাসরি মোট।',
      'দুজনের মাঝে কতজন — দুজনকে একই দিক থেকে জানতে হবে; "মাঝে k জন" থেকে কে বাঁয়ে জানা যায় না।',
      'তুলনায় প্রশ্ন শুধু একটা জায়গা চায় (যেমন সবচেয়ে লম্বা) — বাকিদের ক্রম অনির্দিষ্ট থাকলেও চলে।',
      'কেন কাজ করে: যথেষ্টতা মানে প্রশ্নের উত্তরটুকু নিশ্চিত হওয়া, পুরো ছবি নয়।',
    ],
    exs: [
      { q: '5 জনের মধ্যে সবচেয়ে লম্বা কে? I: A > B, C > D। II: A > C, E < D।', steps: ['শুধু I: A বা C, দুজনেই সম্ভব ✗', 'শুধু II: A বা B বা …? B-এর তুলনা নেই ✗', 'I + II: A > C > D > E, A > B → A সবচেয়ে লম্বা ✓', 'উত্তর: দুটোই লাগবে'] },
    ],
  },
  {
    t: 'Blood relation DS: শিকল + লিঙ্গ', lvl: 2, drill: ['dsblood', 'dsbloodg'],
    points: [
      'সম্পর্ক নিশ্চিত করতে দুটো জিনিস লাগে: প্রশ্নের দুজনকে জোড়ার শিকল, আর প্রথম জনের লিঙ্গ।',
      '"X is the brother of Y" X-এর লিঙ্গ দেয়; Y-এর লিঙ্গ দেয় না।',
      'স্বামী/স্ত্রী বাক্য থেকে দুজনেরই লিঙ্গ পাওয়া যায় (একজন পুরুষ হলে অন্যজন মহিলা)।',
      'কেন কাজ করে: শিকল প্রজন্ম ও দিক ঠিক করে, লিঙ্গ নামটা (Uncle/Aunt) ঠিক করে — দুটোর একটা না থাকলেই দুটো উত্তর।',
    ],
    exs: [
      { q: 'P, Q-এর কে? I: P, R-এর ছেলে। II: R, Q-এর বোন।', steps: ['শুধু I: Q নেই ✗', 'শুধু II: P নেই ✗', 'I + II: P = Q-এর বোনের ছেলে, P পুরুষ → ভাগ্নে ✓', 'উত্তর: দুটোই লাগবে'] },
      { q: 'P, Q-এর কে? I: R, P-এর ভাই। II: R, Q-এর বাবা।', steps: ['I + II: P = Q-এর বাবার ভাই-বোন', 'P-এর লিঙ্গ কোথাও নেই → কাকা না পিসি?', 'উত্তর: দুটো মিলেও যথেষ্ট নয়'] },
    ],
  },
  {
    t: 'Direction DS: দিক বনাম দূরত্ব', lvl: 2, drill: ['dsdir', 'dsdist', 'dsdir1'],
    points: [
      'দিকের জন্য প্রতিটি অক্ষে (উত্তর-দক্ষিণ, পূর্ব-পশ্চিম) নেট চিহ্ন জানা দরকার — দূরত্ব সবসময় লাগে না।',
      'একই অক্ষে উল্টো দিকের দুই ধাপের একটার দূরত্ব অজানা হলে কোনটা বড় জানা যায় না → দিক অনিশ্চিত।',
      'সরলরেখা দূরত্বের জন্য পথের প্রতিটি ধাপের দূরত্ব লাগে।',
      'কেন কাজ করে: দিক = (x, y)-এর চিহ্ন; দূরত্ব = √(x² + y²) — চিহ্ন বের করতে মাপ না লাগলেও মান বের করতে লাগে।',
    ],
    exs: [
      { q: 'Q থেকে P কোন দিকে? I: R, Q-এর পূর্বে। II: P, R-এর উত্তরে।', steps: ['কোনো দূরত্ব নেই, কিন্তু দুটো ধাপই ধনাত্মক দিকে', 'I + II: পূর্ব + উত্তর → উত্তর-পূর্ব ✓ (দূরত্ব না জেনেও)', 'উত্তর: দুটোই লাগবে'] },
    ],
  },
  {
    t: 'দিন, তারিখ ও বয়সের DS', lvl: 2, drill: ['dsday', 'dsdate', 'dsage'],
    points: [
      'বার: আপেক্ষিক তথ্য ("জন্মদিন গতকাল ছিল") + একটা নির্দিষ্ট বার ("আজ বুধবার") লাগে।',
      'তারিখ: দুজনের মনে রাখা পরিসরের ছেদ একটাই হলে যথেষ্ট।',
      'বয়স: দুই অজানার জন্য দুটো স্বাধীন সম্পর্ক (পার্থক্য + অনুপাত, যোগফল + পার্থক্য …)। একজনের বয়স সরাসরি জানা থাকলে একটাই সম্পর্ক যথেষ্ট।',
      'কেন কাজ করে: প্রতিটি সমীকরণ একটা অজানা কমায়; অজানা সংখ্যা = স্বাধীন সমীকরণ সংখ্যা হলে উত্তর একটাই।',
      'Trap: "A, B-এর চেয়ে বড়" ধরনের অসমতা কখনো একক মান দেয় না।',
    ],
    exs: [
      { q: 'A-এর বয়স কত? I: A, B-এর চেয়ে 6 বছরের বড়। II: অনুপাত 5 : 3।', steps: ['শুধু I: অসংখ্য জোড়া ✗', 'শুধু II: 5k, 3k ✗', 'I + II: 2k = 6 → k = 3 → A = 15 ✓', 'উত্তর: দুটোই লাগবে'] },
    ],
  },
  {
    t: 'Coding DS', lvl: 3, drill: ['dscoding'],
    points: [
      'শব্দ-কোড প্রশ্নে কোডের ক্রম এলোমেলো থাকে; দুই বাক্যে সাধারণ শব্দ ↔ সাধারণ কোড।',
      'প্রশ্নের শব্দের কোড একটায় নামাতে হলে তার বাক্যের বাকি শব্দগুলোর কোড অন্য বাক্য দিয়ে সরাতে হয়।',
      'কেন কাজ করে: প্রতিটি শব্দের একটাই কোড; দুই বাক্যে একই শব্দ থাকলে একই কোডও দুই জায়গায় থাকবে।',
    ],
    exs: [
      { q: "'sky is blue' = 'ka la ma'। 'sky'-এর কোড? I: 'blue birds' = 'la na'। II: 'is high' = 'pa ma'।", steps: ["শুধু I: blue = la → sky হলো ka বা ma ✗", "শুধু II: is = ma → sky হলো ka বা la ✗", 'I + II: blue = la, is = ma → sky = ka ✓', 'উত্তর: দুটোই লাগবে'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['dsrank3', 'dsbloodg', 'dsdist', 'dsage'],
    points: [
      'পুরো উত্তর বের কোরো না — "একটাই মান আসবে কি না" বুঝলেই থামো।',
      'অজানা গোনো: যত অজানা, ততগুলো স্বাধীন তথ্য লাগে (বয়স, সারির মোট)।',
      'Blood: প্রথম নামের লিঙ্গ আছে কি না আগে দেখো — না থাকলে সরাসরি "দুটো মিলেও নয়"-এর দিকে।',
      'Direction: প্রশ্ন দিক চায় না দূরত্ব চায় — দিক হলে চিহ্ন, দূরত্ব হলে প্রতিটি মাপ।',
      'অপ্রাসঙ্গিক বিন্দু/মানুষের তথ্য (প্রশ্নের দুজনের সাথে যুক্ত নয়) দেখলেই বাদ।',
      'কেন কাজ করে: DS-এর উত্তর তথ্যের গঠনে, সংখ্যায় নয় — গঠন দেখলেই সময় বাঁচে।',
    ],
    exs: [
      { q: 'X ও Y-এর মাঝে কতজন? I: X বাঁ থেকে 8ম, Y ডান থেকে 5ম। II: সারিতে 20 জন।', steps: ['শুধু I: মোট অজানা ✗', 'শুধু II: অবস্থান নেই ✗', 'I + II: Y বাঁ থেকে 16 → মাঝে 7 ✓', 'উত্তর: দুটোই লাগবে'] },
    ],
  },
];

const PT = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'DS-এ উত্তর বের করতে হয় না — শুধু তথ্য যথেষ্ট কি না।',
    'যথেষ্ট = সম্ভাব্য উত্তর ঠিক একটা।',
    'ধাপ: I একা → II একা → দুটো একসাথে; প্রতিটি একা পরীক্ষার সময় অন্যটা ভুলে যাও।',
    'প্রশ্নের stem-এর তথ্য সবসময় ব্যবহারযোগ্য।',
    'এই অ্যাপের option সবসময়: শুধু I / শুধু II / দুটোই লাগবে / দুটো মিলেও নয়।',
    'Bank-এর ৫-option সেটে "Either I or II alone" থাকে — দুটোই আলাদাভাবে যথেষ্ট হলে।',
    'অজানা সংখ্যা = প্রয়োজনীয় স্বাধীন তথ্যের সংখ্যা (সাধারণ নিয়ম)।',
    'অসমতা (বড়/ছোট, আগে/পরে) সাধারণত পরিসর দেয়, একক মান দেয় না।',
  ],
  patterns: [
    PT('সারির মোট', 'দেখলেই বুঝবে: "How many students in the row?"', ['একই মানুষের দুই দিকের অবস্থান লাগবে', 'অথবা সরাসরি মোট'], { q: 'মোট? I: A বাঁ থেকে 7ম। II: A ডান থেকে 9ম।', steps: ['একা কোনোটাই নয়', 'দুটো: 7 + 9 − 1 = 15', 'দুটোই লাগবে'] }, ['dsrank1', 'dsrank']),
    PT('অন্য দিক থেকে অবস্থান', 'দেখলেই বুঝবে: "position from the right?"', ['এক দিকের অবস্থান + মোট লাগবে'], { q: 'B ডান থেকে? I: B বাঁ থেকে 4র্থ। II: মোট 18।', steps: ['দুটো মিলে 15', 'দুটোই লাগবে'] }, ['dsrank']),
    PT('মাঝে কতজন', 'দেখলেই বুঝবে: "How many between X and Y?"', ['দুজনের অবস্থান একই দিক থেকে', '"Y, X-এর k ঘর ডানে" একাই যথেষ্ট'], { q: 'মাঝে? I: Y, X-এর 5 ঘর ডানে। II: X বাঁ থেকে 3য়।', steps: ['I একাই: 4 জন', 'শুধু I'] }, ['dsrank3'], undefined, '"মাঝে k জন" দেওয়া থাকলে সেটাই উত্তর — কিন্তু কে বাঁয়ে জানা যায় না।'),
    PT('সবচেয়ে লম্বা কে', 'দেখলেই বুঝবে: comparison DS', ['সব তুলনা ">" শিকলে', 'শীর্ষে একজন নিশ্চিত হলেই যথেষ্ট'], { q: 'P, Q, R-এর মধ্যে সবচেয়ে লম্বা? I: P > Q। II: R < Q।', steps: ['একা: দুজন প্রার্থী', 'দুটো: P > Q > R', 'দুটোই লাগবে'] }, ['dsorder']),
    PT('"Only k are taller"', 'দেখলেই বুঝবে: only two persons are …', ['স্থান = k + 1', 'প্রশ্ন সেই স্থান চাইলে এক বাক্যেই'], { q: '৩য় লম্বা কে? I: শুধু 2 জন A-এর চেয়ে লম্বা।', steps: ['A = ৩য়', 'শুধু I'] }, ['dsorder3']),
    PT('রক্তের সম্পর্ক: শিকল', 'দেখলেই বুঝবে: "How is P related to Q?"', ['দুই বিবৃতি জোড়া লাগিয়ে শিকল', 'একটা না থাকলে যোগসূত্র নেই'], { q: 'P, Q-এর কে? I: P, R-এর মেয়ে। II: R, Q-এর ভাই।', steps: ['দুটো: P = Q-এর ভাইয়ের মেয়ে = ভাইঝি', 'দুটোই লাগবে'] }, ['dsblood1', 'dsblood']),
    PT('রক্তের সম্পর্ক: লিঙ্গের ফাঁদ', 'দেখলেই বুঝবে: প্রশ্নের প্রথম নাম শুধু "of"-এর পরে আসে', ['লিঙ্গের উৎস খোঁজো', 'না থাকলে দুটো উত্তর'], { q: 'P, Q-এর কে? I: R, P-এর বাবা। II: R, Q-এর বাবা।', steps: ['P ও Q ভাই-বোন', 'P-এর লিঙ্গ অজানা', 'দুটো মিলেও নয়'] }, ['dsbloodg'], undefined, '"P is a male" ধরনের বাক্য এলে তবেই যথেষ্ট।'),
    PT('দিক: চিহ্ন যথেষ্ট', 'দেখলেই বুঝবে: দূরত্বহীন "to the east of"', ['প্রতি অক্ষের নেট চিহ্ন', 'উল্টো চিহ্নের অজানা মাপ থাকলে অনিশ্চিত'], { q: 'Q থেকে P? I: R, Q-এর পশ্চিমে। II: P, R-এর দক্ষিণে।', steps: ['পশ্চিম + দক্ষিণ', 'দক্ষিণ-পশ্চিম', 'দুটোই লাগবে'] }, ['dsdir', 'dsdir1']),
    PT('দিক: উল্টো দিকের ধাপ', 'দেখলেই বুঝবে: একই অক্ষে + ও − ধাপ, একটার দূরত্ব নেই', ['কোনটা বড় জানা যায় না', 'যথেষ্ট নয়'], { q: 'R, Q-এর 5 মি. পূর্বে; P, R-এর পশ্চিমে (দূরত্ব নেই)', steps: ['P, Q-এর পূর্বে না পশ্চিমে?', 'অনিশ্চিত'] }, ['dsdir']),
    PT('সরলরেখা দূরত্ব', 'দেখলেই বুঝবে: "shortest distance between"', ['পথের প্রতিটি ধাপের মাপ লাগবে'], { q: 'P-Q দূরত্ব? I: R, Q-এর 6 মি. উত্তরে। II: P, R-এর 8 মি. পূর্বে।', steps: ['দুটো মিলে √(36 + 64) = 10', 'দুটোই লাগবে'] }, ['dsdist']),
    PT('সপ্তাহের বার', 'দেখলেই বুঝবে: "On which day …"', ['একটা নির্দিষ্ট বার + আপেক্ষিক তথ্য'], { q: 'X-এর জন্মদিন কোন বার? I: আজ শুক্রবার। II: জন্মদিন গতকাল ছিল।', steps: ['দুটো মিলে বৃহস্পতিবার', 'দুটোই লাগবে'] }, ['dsday1', 'dsday']),
    PT('তারিখের পরিসর', 'দেখলেই বুঝবে: "after … but before …"', ['প্রত্যেকের পরিসর', 'ছেদ একটাই হলে যথেষ্ট'], { q: 'তারিখ? I: 10-এর পরে 14-র আগে। II: 12-র পরে 16-র আগে।', steps: ['11–13 ও 13–15', 'ছেদ 13', 'দুটোই লাগবে'] }, ['dsdate']),
    PT('বয়স: দুই সমীকরণ', 'দেখলেই বুঝবে: ratio, sum, difference', ['অজানা 2টি', 'দুটো স্বাধীন তথ্য'], { q: 'A-এর বয়স? I: অনুপাত 4 : 3। II: যোগফল 49।', steps: ['7k = 49 → k = 7', 'A = 28', 'দুটোই লাগবে'] }, ['dsage']),
    PT('বয়স: একজনের বয়স জানা', 'দেখলেই বুঝবে: "B is 20 years old"', ['B জানা হলে যে কোনো একটা সম্পর্ক যথেষ্ট'], { q: 'A? I: B-এর বয়স 20। II: A, B-এর চেয়ে বড়।', steps: ['II অসমতা → একক মান নয়', 'দুটো মিলেও নয়'] }, ['dsage'], undefined, 'অসমতা দেখে "যথেষ্ট" ভাবা।'),
    PT('কোডিং DS', 'দেখলেই বুঝবে: "What is the code for …?"', ['শব্দের বাক্যগুলোর সাধারণ কোড', 'বাকি শব্দের কোড সরাও'], { q: "'a b c' = '1 2 3'; 'a'? I: 'b d' = '2 4'। II: 'c e' = '3 5'।", steps: ['দুটো মিলে b = 2, c = 3', 'a = 1', 'দুটোই লাগবে'] }, ['dscoding']),
    PT('অপ্রাসঙ্গিক তথ্য', 'দেখলেই বুঝবে: বিবৃতি এমন মানুষ/বিন্দু নিয়ে যা প্রশ্নের দুজনের সাথে যুক্ত নয়', ['যোগসূত্র না থাকলে বাদ'], { q: 'P থেকে Q? I: T, P-এর পূর্বে। II: Q, R-এর উত্তরে।', steps: ['Q ও P কোথাও যুক্ত নয়', 'দুটো মিলেও নয়'] }, ['dsdir']),
  ],
  mistakes: [
    'I একা পরীক্ষার সময় II-এর তথ্য ব্যবহার করে ফেলা।',
    'পুরো উত্তর কষতে বসে সময় নষ্ট করা।',
    'Stem-এর তথ্য ভুলে যাওয়া।',
    'লিঙ্গ অজানা থাকলেও সম্পর্ক যথেষ্ট ধরা।',
    'দিকের প্রশ্নে দূরত্ব না থাকায় "যথেষ্ট নয়" বলে দেওয়া — চিহ্নই যথেষ্ট হতে পারে।',
    'অসমতা (বড়/ছোট) দিয়ে একক মান ধরে নেওয়া।',
    '"মাঝে k জন" থেকে কে বাঁয়ে তা ধরে নেওয়া।',
  ],
  revise: [
    'যথেষ্ট = ঠিক একটা উত্তর।',
    'ক্রম: I একা → II একা → I + II।',
    'Options: শুধু I / শুধু II / দুটোই লাগবে / দুটো মিলেও নয়।',
    'Total = L + R − 1 (একই মানুষ)।',
    'Blood: শিকল + প্রথম জনের লিঙ্গ।',
    'Direction: দিক = চিহ্ন; দূরত্ব = সব মাপ।',
    'বার: নির্দিষ্ট বার + আপেক্ষিক তথ্য।',
    'বয়স: 2 অজানা → 2 স্বাধীন সমীকরণ।',
    'অসমতা → একক মান নয়।',
  ],
};

export default { id: 'ds', icon: 'I|II', en: 'Data Sufficiency (Reasoning)', bn: 'ডেটা সাফিসিয়েন্সি (রিজনিং)', color: '#be185d', types, lessons, calcs: [], notes };
