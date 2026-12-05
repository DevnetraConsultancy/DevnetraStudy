// Machine input–output. Every rule is a real step simulator; the illustration and the asked input are
// both produced by the same simulator, and every answer is read from the simulated steps.
import { ri, pick, shuffle, sample } from '../kit.js';
import { mkS } from '../../util.js';
import { seeded } from './linear.js';

const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const WORDS = ['apple', 'brave', 'cloud', 'dream', 'eagle', 'flame', 'grape', 'house', 'india', 'joker', 'kite', 'lemon', 'mango', 'night', 'ocean', 'piano', 'queen', 'river', 'stone', 'tiger', 'umbra', 'voice', 'water', 'yacht', 'zebra', 'bold', 'cart', 'desk', 'echo', 'fort', 'gold', 'hill', 'iron', 'jump', 'king', 'lamp', 'mist', 'nest', 'oval', 'pink', 'quiz', 'rain', 'sand', 'tree', 'unit', 'vase', 'wind', 'year', 'zone', 'about', 'bring', 'cover', 'drive', 'enjoy', 'focus', 'giant', 'happy', 'image', 'jolly', 'knife'];
const ORDE = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
const isNum = (v) => typeof v === 'number';
const show = (a) => a.join(' ');
const wordsN = (k) => { // distinct first letters keep the order easy to read
  for (;;) { const w = sample(WORDS, k); if (new Set(w.map((x) => x[0])).size === k) return w; }
};
const numsN = (k, lo = 11, hi = 98) => { for (;;) { const v = Array.from({ length: k }, () => ri(lo, hi)); if (new Set(v).size === k) return v; } };

// ---------- comparison keys ----------
const KEYS = {
  alpha: { f: (a, b) => (a < b ? -1 : a > b ? 1 : 0), en: 'dictionary order', bn: 'অভিধানের ক্রম (A → Z)' },
  ralpha: { f: (a, b) => (a < b ? 1 : a > b ? -1 : 0), en: 'reverse dictionary order', bn: 'উল্টো অভিধান ক্রম (Z → A)' },
  asc: { f: (a, b) => a - b, en: 'ascending order', bn: 'ছোট থেকে বড়' },
  desc: { f: (a, b) => b - a, en: 'descending order', bn: 'বড় থেকে ছোট' },
  len: { f: (a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0), en: 'increasing number of letters (dictionary order for a tie)', bn: 'অক্ষর-সংখ্যা কম থেকে বেশি (সমান হলে অভিধান ক্রম)' },
};
const minBy = (arr, f) => arr.reduce((m, v) => (f(v, m) < 0 ? v : m));

// ---------- rearrangement rules (step i is 1-based; state = array) ----------
// Each rule: { kind, make(), step(state, i), desc: [bn lines], fin(state)?: final }
const RULES = {
  // one element per step to the LEFT side (after those already placed)
  left: (key, mode) => ({
    make: () => (mode === 'w' ? wordsN(ri(5, 6)) : numsN(ri(5, 6))),
    step(a, i) { const rest = a.slice(i - 1), e = minBy(rest, KEYS[key].f), b = a.slice(0, i - 1).concat(rest.filter((v) => v !== e)); b.splice(i - 1, 0, e); return b; },
    total: (n) => n - 1,
    desc: `প্রতি ধাপে বাকি ${mode === 'w' ? 'শব্দগুলোর' : 'সংখ্যাগুলোর'} মধ্যে ${KEYS[key].bn} অনুযায়ী প্রথমটি বাঁ দিকে (আগে সাজানোগুলোর ঠিক ডানে) যায়; বাকিরা ক্রম না বদলে ডানে সরে।`,
    why: 'কেন: প্রতি ধাপে একটা করে উপাদান স্থায়ী জায়গা পায়, তাই n উপাদানে বড়জোর n − 1 ধাপ।',
  }),
  // one element per step to the RIGHT side (growing leftwards)
  right: (key, mode) => ({
    make: () => (mode === 'w' ? wordsN(ri(5, 6)) : numsN(ri(5, 6))),
    step(a, i) { const n = a.length, rest = a.slice(0, n - i + 1), e = minBy(rest, KEYS[key].f), b = rest.filter((v) => v !== e).concat([e], a.slice(n - i + 1)); return b; },
    total: (n) => n - 1,
    desc: `প্রতি ধাপে বাকি ${mode === 'w' ? 'শব্দগুলোর' : 'সংখ্যাগুলোর'} মধ্যে ${KEYS[key].bn} অনুযায়ী প্রথমটি ডান প্রান্তে (আগে সাজানোগুলোর ঠিক বাঁয়ে) যায়।`,
    why: 'কেন: ডান দিক থেকে সাজানো হয়, তাই শেষ ধাপে বাঁ দিকে একটা সাজানো ক্রম তৈরি হয়।',
  }),
  // two per step: smallest to the left side, largest to the right side
  both: (key, mode) => ({
    make: () => (mode === 'w' ? wordsN(ri(6, 7)) : numsN(ri(6, 7))),
    step(a, i) {
      const n = a.length, mid = a.slice(i - 1, n - i + 1);
      if (mid.length < 2) return a;
      const lo = minBy(mid, KEYS[key].f), hi = minBy(mid, (x, y) => -KEYS[key].f(x, y));
      const rest = mid.filter((v) => v !== lo && v !== hi);
      return a.slice(0, i - 1).concat([lo], rest, [hi], a.slice(n - i + 1));
    },
    total: (n) => Math.floor(n / 2),
    desc: `প্রতি ধাপে বাকিদের মধ্যে ${KEYS[key].bn} অনুযায়ী প্রথমটি বাঁ দিকে আর শেষটি ডান দিকে যায় — একসাথে দুটো।`,
    why: 'কেন: প্রতি ধাপে দুই প্রান্তে দুটো উপাদান বসে, তাই প্রায় n/2 ধাপেই কাজ শেষ।',
  }),
  // words and numbers together: one word to the left side and one number to the right side per step
  mix: (wkey, nkey) => ({
    make: () => { const k = ri(3, 4); return shuffle([...wordsN(k), ...numsN(k)]); },
    step(a, i) {
      const n = a.length, mid = a.slice(i - 1, n - i + 1), ws = mid.filter((v) => !isNum(v)), ns = mid.filter(isNum);
      if (!ws.length || !ns.length) return a;
      const w = minBy(ws, KEYS[wkey].f), x = minBy(ns, KEYS[nkey].f), rest = mid.filter((v) => v !== w && v !== x);
      return a.slice(0, i - 1).concat([w], rest, [x], a.slice(n - i + 1));
    },
    total: (n) => n / 2,
    desc: `প্রতি ধাপে একটি শব্দ (${KEYS[wkey].bn}) বাঁ দিকে আর একটি সংখ্যা (${KEYS[nkey].bn}) ডান দিকে যায়।`,
    why: 'কেন: শব্দ আর সংখ্যা আলাদা ক্রমে চলে; তাই দুটো আলাদা তালিকা বানিয়ে রাখলে প্রতিটি ধাপ এক নজরে লেখা যায়।',
  }),
  // alternate ends: odd steps place the next element on the left, even steps on the right
  alt: (key, mode) => ({
    make: () => (mode === 'w' ? wordsN(6) : numsN(6)),
    step(a, i) {
      const n = a.length, L = Math.ceil((i - 1) / 2), Rr = Math.floor((i - 1) / 2), mid = a.slice(L, n - Rr), e = minBy(mid, KEYS[key].f), rest = mid.filter((v) => v !== e);
      return i % 2 ? a.slice(0, L).concat([e], rest, a.slice(n - Rr)) : a.slice(0, L).concat(rest, [e], a.slice(n - Rr));
    },
    total: (n) => n - 1,
    desc: `${KEYS[key].bn} অনুযায়ী পরের উপাদানটি পালাক্রমে বসে: বিজোড় ধাপে বাঁ দিকে, জোড় ধাপে ডান দিকে।`,
    why: 'কেন: একই ক্রমের উপাদান দুই প্রান্তে ভাগ হয় — তাই শেষে বাঁ দিকে 1ম, 3য়, 5ম আর ডান দিকে (ভিতর থেকে) 2য়, 4র্থ … ।',
  }),
};

/** Simulate a rule from an input; null if some step changes nothing (ambiguous step count). */
function run(R, inp) {
  const st = [inp];
  let a = inp;
  for (let i = 1; i <= R.total(inp.length); i++) {
    const b = R.step(a, i);
    if (show(b) === show(a)) {
      // already final? then the machine has stopped
      const fin = finalOf(R, inp);
      if (show(a) === show(fin)) break;
      return null;
    }
    st.push(b);
    a = b;
  }
  if (st.length < 4) return null;
  return st;
}
function finalOf(R, inp) { let a = inp; for (let i = 1; i <= R.total(inp.length); i++) a = R.step(a, i); return a; }
const ruleSet = {
  left: () => { const m = pick(['w', 'n']); return { R: RULES.left(m === 'w' ? pick(['alpha', 'ralpha']) : pick(['asc', 'desc']), m) }; },
  right: () => { const m = pick(['w', 'n']); return { R: RULES.right(m === 'w' ? pick(['alpha', 'ralpha']) : pick(['asc', 'desc']), m) }; },
  both: () => { const m = pick(['w', 'n']); return { R: RULES.both(m === 'w' ? 'alpha' : pick(['asc', 'desc']), m) }; },
  mix: () => ({ R: RULES.mix(pick(['alpha', 'ralpha']), pick(['asc', 'desc'])) }),
  alt: () => { const m = pick(['w', 'n']); return { R: RULES.alt(m === 'w' ? 'alpha' : 'asc', m) }; },
  len: () => ({ R: { ...RULES.left('len', 'w'), make: () => { for (;;) { const w = wordsN(6); if (new Set(w.map((x) => x.length)).size >= 2) return w; } } } }),
};

const head = { en: 'A word and number arrangement machine, when given an input line of words and numbers, rearranges them following a particular rule in each step. The following is an illustration of input and rearrangement.', bn: 'একটি শব্দ ও সংখ্যা সাজানোর machine-এ একটি input লাইন দিলে প্রতি ধাপে একটি নির্দিষ্ট নিয়মে সাজায়। নিচে একটি উদাহরণ দেওয়া হলো।' };
const illus = (st) => st.map((s, i) => `${i ? 'Step ' + ROM[i] : 'Input'}: ${show(s)}`).join('; ');
const tail = { en: 'As per the rules followed in the above steps, answer the question for the following input.', bn: 'উপরের ধাপের নিয়ম মেনে নিচের input-এর জন্য প্রশ্নের উত্তর দাও।' };

function sortQ(o) {
  for (let t = 0; t < 500; t++) {
    const { R } = ruleSet[pick(o.rules)]();
    const A = run(R, R.make()), Bst = run(R, R.make());
    if (!A || !Bst) continue;
    const last = Bst.length - 1, inp = show(Bst[0]);
    let q;
    const v = pick(o.q);
    if (v === 'step') {
      const k = ri(2, last), ans = show(Bst[k]);
      const sw = [...Bst[k]]; const j = ri(0, sw.length - 2); [sw[j], sw[j + 1]] = [sw[j + 1], sw[j]];
      q = { en: `Which of the following is Step ${ROM[k]}?`, bn: `নিচের কোনটি Step ${ROM[k]}?`, ans, wrong: [show(Bst[k - 1]), k < last ? show(Bst[k + 1]) : null, show(sw), show(Bst[0].slice().reverse())].filter(Boolean), why: [`Step ${ROM[k - 1]}: ${show(Bst[k - 1])}`, `Step ${ROM[k]}: ${ans}`] };
    } else if (v === 'which') {
      const k = ri(1, last);
      q = { en: `Which step is the following arrangement: "${show(Bst[k])}"?`, bn: `"${show(Bst[k])}" — এটি কোন ধাপ?`, ans: `Step ${ROM[k]}`, wrong: shuffle([k - 1, k + 1, k + 2, k - 2].filter((s) => s >= 1 && s <= Math.max(last, 4))).map((s) => `Step ${ROM[s]}`).concat(['There is no such step']), why: [`ধাপে ধাপে লিখলে: ${Bst.slice(1, k + 1).map((s, i) => `Step ${ROM[i + 1]}: ${show(s)}`).join('; ')}`, `মিলে যায় Step ${ROM[k]}-এর সাথে।`] };
    } else if (v === 'last') {
      q = { en: 'How many steps are needed to complete the arrangement for this input?', bn: 'এই input সাজাতে মোট কতগুলো ধাপ লাগবে?', ans: String(last), wrong: [last + 1, last - 1, last + 2, Bst[0].length, last - 2].filter((x) => x > 0 && x !== last).map(String), why: [`শেষ ধাপ: ${show(Bst[last])}`, `সব উপাদান নিজের জায়গায় পৌঁছায় Step ${ROM[last]}-এ, তাই ${last}টি ধাপ (যে উপাদান আগে থেকেই ঠিক জায়গায়, তার জন্য আলাদা ধাপ লাগে না)।`] };
    } else if (v === 'pos') {
      const k = ri(1, last), s = Bst[k], j = ri(0, s.length - 1), fromR = Math.random() < 0.5, idx = fromR ? s.length - 1 - j : j, ans = String(s[idx]);
      q = { en: `In Step ${ROM[k]}, which element is ${ORDE[j + 1]} from the ${fromR ? 'right' : 'left'} end?`, bn: `Step ${ROM[k]}-এ ${fromR ? 'ডান' : 'বাঁ'} প্রান্ত থেকে ${j + 1} নম্বর উপাদান কোনটি?`, ans, wrong: [s[fromR ? idx - 1 : idx + 1], s[fromR ? idx + 1 : idx - 1], Bst[k - 1][idx], k < last ? Bst[k + 1][idx] : null, s[s.length - 1 - idx], ...s].filter((x) => x != null).map(String), why: [`Step ${ROM[k]}: ${show(s)}`, `${fromR ? 'ডান' : 'বাঁ'} থেকে ${j + 1} নম্বর = ${ans}।`] };
    } else {
      const fin = Bst[last], [x, y] = sample(fin, 2), g = Math.abs(fin.indexOf(x) - fin.indexOf(y)) - 1;
      q = { en: `In the last step, how many elements are there between "${x}" and "${y}"?`, bn: `শেষ ধাপে "${x}" ও "${y}"-এর মাঝে কতগুলো উপাদান?`, ans: String(g), wrong: [g + 1, g - 1, g + 2, fin.length - 2 - g].filter((z) => z >= 0 && z !== g).map(String), why: [`শেষ ধাপ (Step ${ROM[last]}): ${show(fin)}`, `মাঝে = |অবস্থানের পার্থক্য| − 1 = ${g}।`] };
    }
    const wrong = [...new Set(q.wrong)].filter((w) => w !== q.ans);
    if (wrong.length < 3) continue;
    const r = mkS({
      en: `${head.en} Input: ${show(A[0])}; ${illus(A.slice(1)).replace(/^/, '')}. ${tail.en} Input: ${inp}. ${q.en}`,
      bn: `${head.bn} ${illus(A)}। ${tail.bn} Input: ${inp}। ${q.bn}`,
      ans: q.ans, wrong,
      steps: [`উদাহরণ থেকে নিয়ম: ${R.desc}`, R.why, ...q.why, `উত্তর: ${q.ans}`],
      trick: o.trick,
    });
    // illus(A) for en already lists Input — avoid printing it twice
    r.en = `${head.en} ${illus(A)}. ${tail.en} Input: ${inp}. ${q.en}`;
    return o.raw ? { q: r, A, B: Bst, R } : r;
  }
  throw new Error('sort machine failed');
}

// ---------- given an intermediate step, find a later step ----------
function givenQ(raw) {
  for (let t = 0; t < 300; t++) {
    const { R } = ruleSet[pick(['left', 'both', 'mix', 'right'])]();
    const A = run(R, R.make()), Bst = run(R, R.make());
    if (!A || !Bst || Bst.length < 4) continue;
    const last = Bst.length - 1, g = ri(1, Math.max(1, Math.min(2, last - 2))), k = ri(g + 1, last), ans = show(Bst[k]);
    const wrong = [show(Bst[k - 1]), k < last ? show(Bst[k + 1]) : show(Bst[g].slice().reverse()), show(Bst[g]), (() => { const s = [...Bst[k]]; const j = ri(0, s.length - 2); [s[j], s[j + 1]] = [s[j + 1], s[j]]; return show(s); })()];
    const W = [...new Set(wrong)].filter((w) => w !== ans);
    if (W.length < 3) continue;
    const q = mkS({
      en: `${head.en} ${illus(A)}. ${tail.en} Step ${ROM[g]} of an input is: ${show(Bst[g])}. What will be Step ${ROM[k]}?`,
      bn: `${head.bn} ${illus(A)}। ${tail.bn} কোনো input-এর Step ${ROM[g]}: ${show(Bst[g])}। তাহলে Step ${ROM[k]} কী হবে?`,
      ans, wrong: W,
      steps: [`উদাহরণ থেকে নিয়ম: ${R.desc}`, `Step ${ROM[g]}-এ প্রথম ${g} ধাপের কাজ হয়ে গেছে — তাই input না জেনেও Step ${ROM[g + 1]} থেকে চালিয়ে যাওয়া যায় (কেন: প্রতিটি ধাপ শুধু আগের ধাপের উপর নির্ভর করে)।`, ...Bst.slice(g + 1, k + 1).map((s, i) => `Step ${ROM[g + 1 + i]}: ${show(s)}`).slice(-3), `উত্তর: ${ans}`],
      trick: 'আগের ধাপ থেকে পরের ধাপ বানানো যায়, কিন্তু উল্টোটা (Step থেকে Input) সব সময় নিশ্চিত নয় — তাই "Input কী ছিল" প্রশ্নে "নির্ণয় করা যায় না" উত্তর হতে পারে।',
    });
    return raw ? { q } : q;
  }
  throw new Error('given failed');
}

// ---------- fixed positional shuffle (same permutation every step) ----------
const lcm = (a, b) => { const g = (x, y) => (y ? g(y, x % y) : x); return (a * b) / g(a, b); };
function permQ(raw) {
  for (let t = 0; t < 60; t++) {
    const n = 6, sig = shuffle([...Array(n).keys()]); // new[sig[j]] = old[j]
    if (sig.some((v, j) => v === j) && Math.random() < 0.7) continue;
    const ap = (a) => { const b = Array(n); a.forEach((v, j) => (b[sig[j]] = v)); return b; };
    let order = 1; { const seen = Array(n).fill(false); for (let j = 0; j < n; j++) if (!seen[j]) { let L = 0, x = j; while (!seen[x]) { seen[x] = true; x = sig[x]; L++; } order = lcm(order, L); } }
    if (order < 3) continue;
    const mode = pick(['w', 'n']), mkIn = () => (mode === 'w' ? wordsN(n) : numsN(n));
    const A = [mkIn()]; for (let i = 0; i < 3; i++) A.push(ap(A[i]));
    const B = [mkIn()]; for (let i = 0; i < 8; i++) B.push(ap(B[i]));
    const mapTxt = sig.map((v, j) => `${j + 1}→${v + 1}`).join(', ');
    const v = ri(0, 1);
    let q;
    if (v === 0) {
      const k = ri(3, 5), ans = show(B[k]);
      q = { en: `What will be Step ${ROM[k]}?`, bn: `Step ${ROM[k]} কী হবে?`, ans, wrong: [show(B[k - 1]), show(B[k + 1]), show(B[k].slice().reverse()), show(B[1])], why: [`Step ${ROM[k - 1]}: ${show(B[k - 1])}`, `একই অবস্থান-বদল আরেকবার → Step ${ROM[k]}: ${ans}`] };
    } else {
      q = { en: 'After how many steps will the input arrangement appear again for the first time?', bn: 'কত ধাপ পরে প্রথমবার আবার input-এর বিন্যাস ফিরে আসবে?', ans: String(order), wrong: [order + 1, order - 1, order * 2, n, order + 2].filter((x) => x > 0 && x !== order).map(String), why: [`অবস্থান-বদলকে চক্রে ভাঙো (cycle): প্রতিটি চক্র তার দৈর্ঘ্যের ধাপ পরে ফিরে আসে।`, `সব চক্র একসাথে ফেরে LCM(চক্রের দৈর্ঘ্য) = ${order} ধাপ পরে (কেন: প্রতিটি দৈর্ঘ্যের গুণিতক হতে হবে)।`] };
    }
    const wrong = [...new Set(q.wrong)].filter((w) => w !== q.ans);
    if (wrong.length < 3) continue;
    const r = mkS({
      en: `A machine rearranges an input line by shifting the positions of its elements in the same way in every step. Illustration — ${illus(A)}. As per the same rule, for the input: ${show(B[0])}. ${q.en}`,
      bn: `একটি machine প্রতি ধাপে একই ভাবে উপাদানগুলোর অবস্থান বদলায়। উদাহরণ — ${illus(A)}। একই নিয়মে input: ${show(B[0])}। ${q.bn}`,
      ans: q.ans, wrong,
      steps: [`উদাহরণের Input ও Step I মিলিয়ে নিয়ম: অবস্থান ${mapTxt} (বাঁ থেকে গোনা)।`, 'কেন কাজ করে: নিয়মটা উপাদানের মানের উপর নয়, শুধু অবস্থানের উপর — তাই নতুন input-এও একই অবস্থান-বদল চলবে।', ...q.why, `উত্তর: ${q.ans}`],
      trick: 'অবস্থান-বদলের machine-এ একটা উপাদানকে অনুসরণ করো (যেমন 1ম অবস্থানেরটা কোথায় যায়) — পুরো লাইন বারবার লিখতে হয় না।',
    });
    return raw ? { q: r } : r;
  }
  throw new Error('perm failed');
}

// ---------- arithmetic machine (every number changes each step) ----------
const ds = (x) => String(x).split('').reduce((s, d) => s + +d, 0);
const rev = (x) => +String(x).split('').reverse().join('');
const OPS = [
  { f: (x) => x + ds(x), d: 'প্রতিটি সংখ্যা + তার অঙ্কগুলোর যোগফল', e: 'n + digit sum' },
  { f: (x) => rev(x), d: 'প্রতিটি সংখ্যার অঙ্ক উল্টে লেখা', e: 'reverse digits' },
  { f: (x) => (x % 2 ? x + 3 : x - 2), d: 'বিজোড় সংখ্যা + 3, জোড় সংখ্যা − 2', e: 'odd +3, even −2' },
  { f: (x) => (x % 2 ? x - 1 : x + 5), d: 'বিজোড় সংখ্যা − 1, জোড় সংখ্যা + 5', e: 'odd −1, even +5' },
  { f: (x) => ds(x) * 2, d: 'অঙ্কগুলোর যোগফল × 2', e: '2 × digit sum' },
  { f: (x) => x * 2 - ds(x), d: '2 × সংখ্যা − অঙ্কের যোগফল', e: '2n − digit sum' },
  { f: (x) => String(x).split('').reduce((p, d) => p * +d, 1) + ds(x), d: 'অঙ্কগুলোর গুণফল + অঙ্কগুলোর যোগফল', e: 'digit product + digit sum' },
];
function arithQ(o) {
  for (let t = 0; t < 80; t++) {
    const ops = sample(OPS, o.k), n = 5;
    const sim = (inp) => { const st = [inp]; for (const op of ops) st.push(st[st.length - 1].map(op.f)); return st; };
    const ok = (st) => st.every((s) => s.every((x) => x >= 10 && x < 1000)) && st.slice(1).every((s, i) => show(s) !== show(st[i]));
    const A = sim(numsN(n, 12, 98)), B = sim(numsN(n, 12, 98));
    if (!ok(A) || !ok(B)) continue;
    const last = ops.length, v = ri(0, 2), k = ri(1, last);
    let q;
    if (v === 0) { const j = ri(0, n - 1), ans = B[k][j]; q = { en: `In Step ${ROM[k]}, which number is ${ORDE[j + 1]} from the left end?`, bn: `Step ${ROM[k]}-এ বাঁ থেকে ${j + 1} নম্বর সংখ্যা কোনটি?`, ans, wrong: [B[k - 1][j], k < last ? B[k + 1][j] : B[k][j] + 1, B[k][(j + 1) % n], B[k][(j + n - 1) % n], ans + 2, ans - 1] }; }
    else if (v === 1) { const s = B[k].reduce((a, b) => a + b, 0); q = { en: `What is the sum of all the numbers in Step ${ROM[k]}?`, bn: `Step ${ROM[k]}-এর সব সংখ্যার যোগফল কত?`, ans: s, wrong: [B[k - 1].reduce((a, b) => a + b, 0), s + 1, s - 2, s + 10, s - 9] }; }
    else { const mx = Math.max(...B[k]), mn = Math.min(...B[k]), d = mx - mn; q = { en: `What is the difference between the largest and the smallest number in Step ${ROM[k]}?`, bn: `Step ${ROM[k]}-এর সবচেয়ে বড় ও সবচেয়ে ছোট সংখ্যার পার্থক্য কত?`, ans: d, wrong: [Math.max(...B[k - 1]) - Math.min(...B[k - 1]), d + 1, d - 1, d + 2, mx] }; }
    const wrong = [...new Set(q.wrong.filter((w) => w >= 0).map(String))].filter((w) => w !== String(q.ans));
    if (wrong.length < 3) continue;
    const ex = B[0][0];
    const r = mkS({
      en: `A number machine changes every number of the input in each step following a fixed rule for that step. Illustration — ${illus(A)}. For the input: ${show(B[0])}. ${q.en}`,
      bn: `একটি সংখ্যা-machine প্রতি ধাপে প্রতিটি সংখ্যাকে সেই ধাপের নির্দিষ্ট নিয়মে বদলায়। উদাহরণ — ${illus(A)}। Input: ${show(B[0])}। ${q.bn}`,
      ans: String(q.ans), wrong,
      steps: [
        `উদাহরণের প্রথম সংখ্যা দিয়ে নিয়ম ধরো: ${ops.map((op, i) => `Step ${ROM[i + 1]} = ${op.d}`).join('; ')}।`,
        `যাচাই (নতুন input-এর প্রথম সংখ্যা ${ex}): ${ops.reduce((acc, op) => { const prev = acc.v; const nx = op.f(prev); acc.s.push(`${prev} → ${nx}`); acc.v = nx; return acc; }, { v: ex, s: [] }).s.join(', ')}।`,
        ...B.slice(1, k + 1).map((s, i) => `Step ${ROM[i + 1]}: ${show(s)}`).slice(-2),
        `উত্তর: ${q.ans}`,
      ],
      trick: 'নিয়ম ধরতে উদাহরণের একটি সংখ্যা ধরে সব ধাপ অনুসরণ করো; তারপর দ্বিতীয় একটি সংখ্যায় যাচাই — দুটোতে মিললে নিয়ম নিশ্চিত।',
    });
    return o.raw ? { q: r } : r;
  }
  throw new Error('arith failed');
}

// ---------- letter machine (every word changes each step) ----------
const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const sh = (c, k) => UP[(UP.indexOf(c) + k + 26) % 26];
const WOPS = [
  { f: (w) => w.split('').map((c) => sh(c, 1)).join(''), d: 'প্রতিটি অক্ষর তার পরের অক্ষর (+1)' },
  { f: (w) => w.split('').map((c) => sh(c, -1)).join(''), d: 'প্রতিটি অক্ষর তার আগের অক্ষর (−1)' },
  { f: (w) => w.split('').reverse().join(''), d: 'শব্দটি উল্টে লেখা' },
  { f: (w) => w[w.length - 1] + w.slice(1, -1) + w[0], d: 'প্রথম ও শেষ অক্ষর অদলবদল' },
  { f: (w) => w.slice(1) + w[0], d: 'প্রথম অক্ষর শেষে চলে যায়' },
  { f: (w) => w.split('').map((c) => UP[25 - UP.indexOf(c)]).join(''), d: 'প্রতিটি অক্ষরের বিপরীত অক্ষর (A↔Z, B↔Y …)' },
  { f: (w) => w.split('').map((c, i) => sh(c, i % 2 ? -1 : 1)).join(''), d: 'বিজোড় অবস্থানের অক্ষর +1, জোড় অবস্থানের −1' },
];
function letterQ(raw) {
  for (let t = 0; t < 60; t++) {
    const ops = sample(WOPS, 3), n = 4;
    const sim = (inp) => { const st = [inp]; for (const op of ops) st.push(st[st.length - 1].map(op.f)); return st; };
    const A = sim(wordsN(n).map((w) => w.toUpperCase())), B = sim(wordsN(n).map((w) => w.toUpperCase()));
    if (A.slice(1).some((s, i) => show(s) === show(A[i])) || B.slice(1).some((s, i) => show(s) === show(B[i]))) continue;
    const k = ri(2, 3), j = ri(0, n - 1), ans = B[k][j];
    const wrongs = [B[k - 1][j], k < 3 ? B[k + 1][j] : B[k][j].split('').reverse().join(''), B[k][(j + 1) % n], ops[k - 1].f(B[k - 1][(j + 1) % n]), B[k][j].split('').map((c) => sh(c, 1)).join('')];
    const wrong = [...new Set(wrongs)].filter((w) => w !== ans);
    if (wrong.length < 3) continue;
    const r = mkS({
      en: `A word machine changes every word in each step following a fixed rule for that step. Illustration — ${illus(A)}. For the input: ${show(B[0])}. In Step ${ROM[k]}, what is the ${ORDE[j + 1]} word from the left?`,
      bn: `একটি শব্দ-machine প্রতি ধাপে প্রতিটি শব্দকে সেই ধাপের নিয়মে বদলায়। উদাহরণ — ${illus(A)}। Input: ${show(B[0])}। Step ${ROM[k]}-এ বাঁ থেকে ${j + 1} নম্বর শব্দ কী?`,
      ans, wrong,
      steps: [`উদাহরণের প্রথম শব্দ অনুসরণ করে নিয়ম: ${ops.map((op, i) => `Step ${ROM[i + 1]} = ${op.d}`).join('; ')}।`, 'কেন কাজ করে: প্রতিটি ধাপের নিয়ম সব শব্দে একই — তাই শুধু প্রশ্নের শব্দটাকে অনুসরণ করলেই হয়।', `${B[0][j]} → ${B.slice(1, k + 1).map((s) => s[j]).join(' → ')}`, `উত্তর: ${ans}`],
      trick: 'শুধু প্রশ্নে চাওয়া শব্দটাকে ধাপে ধাপে বদলাও — পুরো লাইন লেখার দরকার নেই।',
    });
    return raw ? { q: r } : r;
  }
  throw new Error('letter failed');
}

// ---------- sort + transform: the placed number is also changed ----------
function sortArithQ(raw) {
  for (let t = 0; t < 80; t++) {
    const n = 5, op = pick([OPS[0], OPS[1], OPS[2], OPS[3]]), big = Math.random() < 0.5;
    const R = {
      total: () => n,
      step(a, i, orig) { const rest = a.slice(i - 1), e = big ? Math.max(...rest.map((x) => orig.get(x))) : Math.min(...rest.map((x) => orig.get(x))), el = rest.find((x) => orig.get(x) === e); const b = a.slice(0, i - 1).concat(rest.filter((x) => x !== el)); b.splice(i - 1, 0, el); return b; },
    };
    // elements are objects {v, done}; display value changes once placed
    const mkRun = (vals) => {
      const objs = vals.map((v) => ({ v })), orig = new Map(objs.map((o) => [o, o.v]));
      const st = [vals.slice()];
      let a = objs.slice();
      for (let i = 1; i <= n; i++) { a = R.step(a, i, orig); a[i - 1].v = op.f(orig.get(a[i - 1])); st.push(a.map((o) => o.v)); }
      return st;
    };
    const A = mkRun(numsN(n, 12, 98)), B = mkRun(numsN(n, 12, 98));
    const okS = (st) => st.slice(1).every((s, i) => show(s) !== show(st[i])) && st.every((s) => s.every((x) => x > 0 && x < 1000)) && new Set(st[st.length - 1]).size === n;
    if (!okS(A) || !okS(B)) continue;
    const k = ri(2, n), ans = show(B[k]);
    const wrong = [show(B[k - 1]), k < n ? show(B[k + 1]) : show(B[k].slice().reverse()), (() => { const s = [...B[k]]; s[k - 1] = s[k - 1] + 1; return show(s); })(), show(B[0])].filter((w) => w !== ans);
    if (new Set(wrong).size < 3) continue;
    const r = mkS({
      en: `A number machine, in each step, picks the ${big ? 'largest' : 'smallest'} of the remaining original numbers, moves it to the left side (just right of the numbers already placed) and changes it. Illustration — ${illus(A)}. For the input: ${show(B[0])}. What will be Step ${ROM[k]}?`,
      bn: `একটি সংখ্যা-machine প্রতি ধাপে বাকি আসল সংখ্যাগুলোর মধ্যে ${big ? 'সবচেয়ে বড়' : 'সবচেয়ে ছোট'}টিকে বাঁ দিকে (আগে বসানোগুলোর ঠিক ডানে) এনে বদলে দেয়। উদাহরণ — ${illus(A)}। Input: ${show(B[0])}। Step ${ROM[k]} কী হবে?`,
      ans, wrong,
      steps: [`উদাহরণ থেকে নিয়ম: বাঁ দিকে আনা সংখ্যাটি বদলায় এভাবে — ${op.d}; বাকিরা অপরিবর্তিত থেকে ডানে সরে।`, 'কেন কাজ করে: যে সংখ্যা বসে গেছে সেটাই শুধু বদলায় — তাই বাকিদের আসল মান দেখে পরের বাছাই করা যায়।', ...B.slice(1, k + 1).map((s, i) => `Step ${ROM[i + 1]}: ${show(s)}`).slice(-3), `উত্তর: ${ans}`],
      trick: 'বাছাই করো আসল মান দিয়ে, বদলানো মান দিয়ে নয় — এটাই সবচেয়ে বড় ফাঁদ।',
    });
    return raw ? { q: r } : r;
  }
  throw new Error('sortarith failed');
}

const TRK = {
  one: 'প্রতি ধাপে একটাই উপাদান সরে — উদাহরণের Step I-এ কোনটা সরেছে আর কোথায়, শুধু সেটা দেখো; বাকিরা ক্রম বজায় রেখে সরে।',
  both: 'দুই প্রান্তে একসাথে দুটো — বাঁয়ে সবচেয়ে ছোট, ডানে সবচেয়ে বড়। মাঝের উপাদানগুলোর ক্রম বদলায় না।',
  mix: 'শব্দ ও সংখ্যার দুটো আলাদা সাজানো তালিকা আগে লিখে নাও — তারপর প্রতিটি ধাপ এক লাইনে।',
};
const types = [
  { id: 'io_wordleft', lvl: 1, bn: 'শব্দ সাজানো (এক প্রান্তে, প্রতি ধাপে একটি)', gen: () => sortQ({ rules: ['left'], q: ['step', 'pos', 'step'], trick: TRK.one }) },
  { id: 'io_last', lvl: 1, bn: 'কতগুলো ধাপ লাগবে', gen: () => sortQ({ rules: ['left', 'right'], q: ['last'], trick: 'প্রতি ধাপে একটা করে বসে; যে উপাদান আগেই ঠিক জায়গায়, তার জন্য ধাপ লাগে না — তাই ধাপ ≤ n − 1।' }) },
  { id: 'io_right', lvl: 1, bn: 'ডান প্রান্ত থেকে সাজানো', gen: () => sortQ({ rules: ['right'], q: ['step', 'pos', 'between'], trick: TRK.one }) },
  { id: 'io_arith1', lvl: 1, bn: 'সংখ্যা-machine (প্রতি ধাপে গণিত)', gen: () => arithQ({ k: 2 }) },
  { id: 'io_both', lvl: 2, bn: 'দুই প্রান্তে একসাথে সাজানো', gen: () => sortQ({ rules: ['both'], q: ['step', 'which', 'last', 'pos'], trick: TRK.both }) },
  { id: 'io_mix', lvl: 2, bn: 'শব্দ বাঁয়ে, সংখ্যা ডানে', gen: () => sortQ({ rules: ['mix'], q: ['step', 'which', 'pos', 'between'], trick: TRK.mix }) },
  { id: 'io_alt', lvl: 2, bn: 'পালাক্রমে দুই প্রান্তে', gen: () => sortQ({ rules: ['alt'], q: ['step', 'pos', 'last'], trick: 'বিজোড় ধাপ বাঁয়ে, জোড় ধাপ ডানে — ক্রমের তালিকা আগে লিখে 1ম, 3য়, 5ম বাঁয়ে আর 2য়, 4র্থ ডানে বসাও।' }) },
  { id: 'io_which', lvl: 2, bn: 'এটি কোন ধাপ', gen: () => sortQ({ rules: ['left', 'right', 'both'], q: ['which'], trick: 'বাঁ (বা ডান) প্রান্তে কতগুলো উপাদান সাজানো ক্রমে বসে গেছে গোনো — সেটাই ধাপের নম্বর (দুই প্রান্তে হলে জোড়া গোনো)।' }) },
  { id: 'io_letter', lvl: 2, bn: 'শব্দের অক্ষর বদলানো machine', gen: () => letterQ() },
  { id: 'io_arith', lvl: 2, bn: 'তিন ধাপের সংখ্যা-machine', gen: () => arithQ({ k: 3 }) },
  { id: 'io_perm', lvl: 2, bn: 'অবস্থান-বদল (shifting) machine', gen: () => permQ() },
  { id: 'io_given', lvl: 3, bn: 'Step দেওয়া, পরের Step বের করো', gen: () => givenQ() },
  { id: 'io_len', lvl: 3, bn: 'অক্ষর-সংখ্যা অনুযায়ী শব্দ সাজানো', gen: () => sortQ({ rules: ['len'], q: ['step', 'which', 'pos', 'last'], trick: 'আগে প্রতিটি শব্দের অক্ষর গুনে পাশে লেখো; সমান হলে অভিধান ক্রম। তারপর বাঁ থেকে একটা একটা বসাও।' }) },
  { id: 'io_mixhard', lvl: 3, bn: 'মিশ্র লাইন — সব ধরনের প্রশ্ন', gen: () => sortQ({ rules: ['mix', 'both', 'alt'], q: ['step', 'which', 'last', 'pos', 'between'], trick: 'নিয়ম ধরার জন্য উদাহরণের Step I ও Step II তুলনা করো: কোন উপাদান কোথায় গেল আর কেন (সবচেয়ে ছোট? প্রথম শব্দ?)।' }) },
  { id: 'io_sortarith', lvl: 3, bn: 'সাজানো + মান বদলানো একসাথে', gen: () => sortArithQ() },
];

// ---------- lessons & notes ----------
const D = (seed, fn) => seeded(seed, fn);
const y1 = D(2, () => sortQ({ rules: ['left'], q: ['step'], trick: TRK.one, raw: true }));
const y2 = D(4, () => sortQ({ rules: ['right'], q: ['pos'], trick: TRK.one, raw: true }));
const y3 = D(6, () => sortQ({ rules: ['both'], q: ['which'], trick: TRK.both, raw: true }));
const y4 = D(8, () => sortQ({ rules: ['mix'], q: ['step'], trick: TRK.mix, raw: true }));
const y5 = D(10, () => sortQ({ rules: ['alt'], q: ['step'], trick: TRK.one, raw: true }));
const y6 = D(12, () => sortQ({ rules: ['left', 'right'], q: ['last'], trick: TRK.one, raw: true }));
const y7 = D(14, () => givenQ(true));
const y8 = D(16, () => permQ(true));
const y9 = D(18, () => arithQ({ k: 2, raw: true }));
const y10 = D(20, () => arithQ({ k: 3, raw: true }));
const y11 = D(22, () => letterQ(true));
const y12 = D(24, () => sortQ({ rules: ['len'], q: ['step'], trick: TRK.one, raw: true }));
const y13 = D(26, () => sortArithQ(true));
const y14 = D(28, () => sortQ({ rules: ['mix'], q: ['between'], trick: TRK.mix, raw: true }));
const y15 = D(30, () => sortQ({ rules: ['both'], q: ['pos'], trick: TRK.both, raw: true }));
const EX = (r) => ({ q: `${r.q.bn} (বিকল্প: ${r.q.opts.join(' / ')})`, steps: r.q.steps });

const lessons = [
  {
    t: 'Input–Output কী — একদম শুরু থেকে', lvl: 1, drill: ['io_wordleft', 'io_last'],
    points: [
      'প্রশ্নের চেহারা: একটা machine একটা লাইন (শব্দ/সংখ্যা) নেয় আর প্রতি ধাপে (Step I, II, …) একটা নিয়মে বদলায়।',
      'প্রথমে একটা উদাহরণ (illustration) দেওয়া থাকে — সেখান থেকে নিয়মটা ধরতে হয়; তারপর নতুন input-এ সেই নিয়ম চালাতে হয়।',
      'সবচেয়ে সাধারণ নিয়ম: প্রতি ধাপে অভিধান ক্রমে প্রথম শব্দ (বা সবচেয়ে ছোট সংখ্যা) বাঁ দিকে আসে; বাকিরা নিজেদের ক্রম না বদলে ডানে সরে।',
      'নিয়ম ধরার কৌশল: Input আর Step I পাশাপাশি রাখো — কোন উপাদান জায়গা বদলেছে? সেটা বাকিদের মধ্যে কী দিক থেকে বিশেষ (প্রথম/ছোট/বড়)?',
      'কেন কাজ করে: machine প্রতিবার একই নিয়ম মানে; তাই একটা উদাহরণে নিয়ম মিললে যেকোনো input-এ সেটা খাটে।',
    ],
    exs: [
      { q: 'Input: 63 17 88 25 42। নিয়ম: প্রতি ধাপে বাকিদের মধ্যে সবচেয়ে ছোট সংখ্যা বাঁ দিকে (আগে বসানোগুলোর ঠিক ডানে) আসে। Step III কী, আর মোট কত ধাপ?', steps: ['Step I: সবচেয়ে ছোট 17 → একদম বাঁয়ে; বাকিরা ক্রম না বদলে সরে: 17 63 88 25 42', 'Step II: বাকি (63 88 25 42)-এর সবচেয়ে ছোট 25 → দ্বিতীয় স্থানে: 17 25 63 88 42', 'Step III: বাকি (63 88 42)-এর সবচেয়ে ছোট 42 → তৃতীয় স্থানে: 17 25 42 63 88', 'এখন বাকি 63, 88 আগে থেকেই ঠিক ক্রমে — তাই machine এখানেই থামে (কেন: যে ধাপে কিছু বদলায় না, সেটা গোনা হয় না)।', 'উত্তর: Step III = 17 25 42 63 88; মোট 3টি ধাপ'] },
      EX(y1),
    ],
  },
  {
    t: 'ডান প্রান্তে সাজানো ও "কত ধাপ"', lvl: 1, drill: ['io_right', 'io_last'],
    points: [
      'কিছু machine উপাদান ডান প্রান্তে বসায়: প্রথমটা একদম ডানে, পরেরটা তার বাঁয়ে।',
      'n উপাদানে বড়জোর n − 1 ধাপ — শেষটা নিজে নিজেই জায়গায় থাকে।',
      'কোনো উপাদান আগে থেকেই ঠিক জায়গায় থাকলে ধাপ কমে যায়।',
      'কেন কাজ করে: প্রতি ধাপে একটা করে উপাদানের স্থায়ী জায়গা ঠিক হয়; n − 1 জন বসলে শেষ জনের একটাই জায়গা বাকি।',
    ],
    exs: [EX(y2), EX(y6)],
  },
  {
    t: 'দুই প্রান্তে একসাথে ও পালাক্রমে', lvl: 2, drill: ['io_both', 'io_alt', 'io_which'],
    points: [
      'দুই প্রান্ত: প্রতি ধাপে সবচেয়ে ছোট বাঁয়ে, সবচেয়ে বড় ডানে — একসাথে দুটো।',
      'পালাক্রম: Step I বাঁয়ে, Step II ডানে, Step III আবার বাঁয়ে … (একটা করে)।',
      '"এটি কোন ধাপ" — বাঁ/ডান প্রান্তে কতগুলো ঠিক ক্রমে বসেছে গোনো।',
      'কেন কাজ করে: যে উপাদান বসে যায় সে আর নড়ে না, তাই প্রান্তে বসা উপাদানের সংখ্যাই বলে দেয় কত ধাপ হয়েছে।',
    ],
    exs: [EX(y3), EX(y5), EX(y15)],
  },
  {
    t: 'শব্দ + সংখ্যা মেশানো লাইন', lvl: 2, drill: ['io_mix', 'io_mixhard'],
    points: [
      'শব্দ আর সংখ্যা আলাদা নিয়মে চলে: যেমন শব্দ অভিধান ক্রমে বাঁয়ে, সংখ্যা বড় → ছোট ডানে।',
      'শুরুতেই দুটো তালিকা লিখে ফেলো: শব্দের সাজানো ক্রম, সংখ্যার সাজানো ক্রম।',
      'প্রতি ধাপে তালিকা থেকে পরের শব্দ ও পরের সংখ্যা তুলে দুই প্রান্তে বসাও।',
      'কেন কাজ করে: দুটো তালিকা আগে থেকে জানা থাকলে প্রতিটি ধাপ শুধু "পরেরটা নাও" — খোঁজাখুঁজি লাগে না।',
    ],
    exs: [EX(y4), EX(y14)],
  },
  {
    t: 'সংখ্যা-machine ও শব্দ-machine (মান বদলায়)', lvl: 2, drill: ['io_arith1', 'io_arith', 'io_letter'],
    points: [
      'এখানে অবস্থান নয়, মান বদলায়: প্রতি ধাপে প্রতিটি সংখ্যায় একই গণিত (যেমন + অঙ্কের যোগফল)।',
      'নিয়ম ধরতে উদাহরণের একটি সংখ্যা অনুসরণ করো: 23 → 28 (+5 = 2 + 3) → 82 (উল্টো) …; তারপর আরেকটিতে যাচাই।',
      'শব্দ-machine: অক্ষর +1/−1, উল্টো লেখা, বিপরীত অক্ষর (A↔Z), প্রথম-শেষ অদলবদল।',
      'কেন কাজ করে: প্রতিটি ধাপের নিয়ম সব উপাদানে একই — একটায় মিললে সবগুলোয় খাটবে; দুটোয় যাচাই করলে ভুল নিয়ম ধরার সম্ভাবনা কমে।',
    ],
    exs: [EX(y9), EX(y10), EX(y11)],
  },
  {
    t: 'অবস্থান-বদল (shifting) machine', lvl: 2, drill: ['io_perm'],
    points: [
      'প্রতি ধাপে উপাদানের মান নয়, শুধু অবস্থান একই নিয়মে বদলায় (যেমন 1ম → 3য়, 2য় → 5ম …)।',
      'Input আর Step I মিলিয়ে অবস্থানের মানচিত্র লেখো।',
      'কত ধাপ পরে input ফিরে আসবে = চক্রগুলোর দৈর্ঘ্যের LCM।',
      'কেন কাজ করে: অবস্থান-বদল কয়েকটা বন্ধ চক্রে ভাগ হয়; প্রতিটি চক্র নিজের দৈর্ঘ্যের পরে শুরুতে ফেরে, সব একসাথে ফেরে LCM-এ।',
    ],
    exs: [EX(y8)],
  },
  {
    t: 'Step দেওয়া থাকলে ও কঠিন রূপ', lvl: 3, drill: ['io_given', 'io_len', 'io_sortarith'],
    points: [
      '"কোনো input-এর Step II হলো …, Step V কী?" — input লাগে না; Step II থেকেই নিয়ম চালাও।',
      'উল্টো প্রশ্ন ("Step III থেকে input কী?") সাধারণত নিশ্চিত করা যায় না — কারণ অনেক input একই Step III দিতে পারে।',
      'অক্ষর-সংখ্যা অনুযায়ী সাজানো: আগে প্রতিটি শব্দের দৈর্ঘ্য লেখো, সমান হলে অভিধান ক্রম।',
      'সাজানো + মান বদল: বাছাই হয় আসল মান দিয়ে, বসার পর মান বদলায়।',
      'কেন কাজ করে: প্রতিটি ধাপ শুধু আগের ধাপের উপর নির্ভর করে (Markov-এর মতো), তাই মাঝের যেকোনো ধাপ থেকে সামনে চলা যায়।',
    ],
    exs: [EX(y7), EX(y12), EX(y13)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['io_mixhard', 'io_which', 'io_given', 'io_last'],
    points: [
      'নিয়ম ধরতে শুধু Input → Step I → Step II দেখো; পুরো উদাহরণ পড়ার দরকার নেই।',
      'শব্দ/সংখ্যার সাজানো তালিকা আগে বানিয়ে রাখো — প্রতিটি প্রশ্নে কাজে লাগে।',
      'শেষ ধাপ সরাসরি লেখা যায় (সাজানো তালিকা থেকে) — "শেষ ধাপে কে কোথায়" প্রশ্নে মাঝের ধাপ লাগে না।',
      '"Step k কী" প্রশ্নে: প্রথম k টা উপাদান জায়গায়, বাকিরা input-এর ক্রমে — এক লাইনে লিখে ফেলো।',
      'বিকল্প থেকে বাদ দাও: প্রান্তে ভুল উপাদান থাকলেই বিকল্প বাতিল।',
      'কেন কাজ করে: সাজানো machine-এ k ধাপ পরে প্রথম k উপাদান স্থির আর বাকিরা আপেক্ষিক ক্রম ধরে রাখে — তাই মাঝের ধাপ না লিখেই Step k বানানো যায়।',
    ],
    exs: [EX(y6), EX(y3)],
  },
];
const P = (name, identify, method, r, ty, extra = {}) => ({ name, identify, method, ex: EX(r), types: ty, ...extra });
const notes = {
  concept: [
    'Input–Output = নিয়ম মেনে একটা লাইন ধাপে ধাপে বদলানো; উদাহরণ থেকে নিয়ম ধরে নতুন input-এ চালাতে হয়।',
    'দুই ধরনের machine: (1) সাজানো (অবস্থান বদলায়), (2) রূপান্তর (মান বদলায়)।',
    'সাজানো machine-এ বসে যাওয়া উপাদান আর নড়ে না; বাকিরা নিজেদের ক্রম ধরে রাখে।',
    'n উপাদান একটা করে সাজালে বড়জোর n − 1 ধাপ; আগে থেকে ঠিক জায়গায় থাকলে কম।',
    'দুই প্রান্তে একসাথে সাজালে প্রায় n/2 ধাপ।',
    'মেশানো লাইনে শব্দ ও সংখ্যার নিয়ম আলাদা — দুটো তালিকা আগে বানাও।',
    'রূপান্তর machine-এ একটা উপাদান অনুসরণ করে নিয়ম ধরো, আরেকটায় যাচাই করো।',
    'অবস্থান-বদল machine-এ input ফিরে আসে চক্র-দৈর্ঘ্যের LCM ধাপে।',
    'মাঝের Step থেকে সামনে যাওয়া যায়; পেছনে (input) যাওয়া সাধারণত নিশ্চিত নয়।',
  ],
  patterns: [
    P('এক প্রান্তে শব্দ সাজানো', 'Step I-এ অভিধানের প্রথম শব্দ বাঁয়ে', ['শব্দের সাজানো তালিকা', 'Step k = প্রথম k শব্দ + বাকিরা input ক্রমে'], y1, ['io_wordleft'], { shortcut: 'Step k: first k sorted + rest in input order' }),
    P('ডান প্রান্তে সাজানো', 'Step I-এ একটা উপাদান একদম ডানে', ['প্রথম বসা = একদম ডানে', 'পরেরটা তার বাঁয়ে'], y2, ['io_right']),
    P('কত ধাপ লাগবে', '"How many steps"', ['সিমুলেট করো', 'যে ধাপে বদল নেই সেটা গোনা হয় না'], y6, ['io_last'], { trap: 'চোখ বুজে n − 1 বলে দেওয়া।' }),
    P('দুই প্রান্তে একসাথে', 'Step I-এ দুটো উপাদান দুই প্রান্তে', ['ছোট বাঁয়ে, বড় ডানে', 'মাঝের ক্রম অপরিবর্তিত'], y3, ['io_both']),
    P('দুই প্রান্ত — অবস্থান প্রশ্ন', '"which element is 3rd from the right in Step II"', ['Step লেখো', 'প্রান্ত থেকে গোনো'], y15, ['io_both']),
    P('পালাক্রমে দুই প্রান্ত', 'Step I বাঁয়ে, Step II ডানে', ['সাজানো তালিকা', '1ম, 3য় বাঁয়ে; 2য়, 4র্থ ডানে'], y5, ['io_alt']),
    P('শব্দ বাঁয়ে, সংখ্যা ডানে', 'মেশানো লাইন, প্রতি ধাপে একটি শব্দ + একটি সংখ্যা', ['দুটো তালিকা', 'প্রতি ধাপে দুই প্রান্তে'], y4, ['io_mix']),
    P('মেশানো — মাঝে কতগুলো', '"how many elements between … in the last step"', ['শেষ ধাপ সরাসরি লেখো', '|পার্থক্য| − 1'], y14, ['io_mix', 'io_mixhard']),
    P('এটি কোন ধাপ', '"Which step is the following arrangement"', ['প্রান্তে কতগুলো বসে গেছে গোনো'], y3, ['io_which']),
    P('Step দেওয়া — পরের Step', '"Step II of an input is …"', ['Step II থেকে নিয়ম চালাও', 'input লাগে না'], y7, ['io_given'], { trap: 'উল্টো দিকে input বের করা যায় ভেবে নেওয়া।' }),
    P('অক্ষর-সংখ্যা অনুযায়ী', 'ছোট শব্দ আগে বাঁয়ে আসছে', ['দৈর্ঘ্য লেখো', 'সমান হলে অভিধান ক্রম'], y12, ['io_len']),
    P('অবস্থান-বদল machine', 'মান একই, শুধু অবস্থান ঘুরছে', ['Input ও Step I মিলিয়ে মানচিত্র', 'চক্র ভাঙো', 'ফিরে আসা = LCM'], y8, ['io_perm'], { shortcut: 'Return after LCM(cycle lengths) steps' }),
    P('সংখ্যা-machine (দুই ধাপ)', 'প্রতি ধাপে সব সংখ্যা বদলায়', ['একটি সংখ্যা অনুসরণ', 'আরেকটিতে যাচাই'], y9, ['io_arith1']),
    P('সংখ্যা-machine (তিন ধাপ)', 'তিনটি আলাদা গণিত', ['প্রতি ধাপের নিয়ম আলাদা লেখো', 'প্রশ্নের সংখ্যাটাই অনুসরণ'], y10, ['io_arith']),
    P('শব্দ-machine', 'অক্ষর বদলাচ্ছে (+1, উল্টো, A↔Z)', ['প্রথম শব্দ অনুসরণ করে নিয়ম', 'প্রশ্নের শব্দে প্রয়োগ'], y11, ['io_letter']),
    P('সাজানো + মান বদল', 'বাঁয়ে আসা সংখ্যার মানও বদলাচ্ছে', ['বাছাই আসল মান দিয়ে', 'বসার পর রূপান্তর'], y13, ['io_sortarith'], { trap: 'বদলানো মান দেখে পরের সংখ্যা বাছা।' }),
  ],
  mistakes: [
    'নিয়ম শুধু Step I দেখে ধরে নেওয়া — Step II দিয়ে যাচাই না করা।',
    'বসানোর সময় বাকি উপাদানগুলোর ক্রম বদলে ফেলা।',
    'যে ধাপে কিছুই বদলায় না সেটাকেও ধাপ হিসেবে গোনা।',
    'মেশানো লাইনে শব্দ ও সংখ্যার দিক গুলিয়ে ফেলা।',
    'রূপান্তর machine-এ নিয়ম একটা সংখ্যায় মিলিয়েই চালিয়ে দেওয়া।',
    'Step থেকে input বের করা যায় ধরে নেওয়া।',
    'অবস্থান-বদলে মান দেখে নিয়ম খোঁজা (আসলে শুধু অবস্থান)।',
  ],
  revise: [
    'Sorting machine: placed elements never move again',
    'One per step ⇒ at most n − 1 steps; both ends ⇒ about n/2 steps',
    'Step k (one end) = first k sorted + rest in input order',
    'Mixed line: word list and number list separately',
    'Transform machine: follow one element, verify with a second',
    'Shifting machine: input returns after LCM(cycle lengths) steps',
    'Forward from any step is possible; backward to input usually not',
    'Length rule: fewer letters first, tie → dictionary order',
    'Sort + transform: choose by original value',
  ],
};

export default {
  id: 'inputoutput', icon: '⚙️', en: 'Machine Input–Output', bn: 'ইনপুট–আউটপুট (machine)', color: '#4d7c0f',
  types, lessons, notes, calcs: [],
};
