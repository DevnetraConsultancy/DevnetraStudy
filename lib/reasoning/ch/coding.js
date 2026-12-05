import { AZ, pos, rpos, L, shift, opp, pick, ri, shuffle, sample, svgWrap, label, seg } from '../kit.js';
import { mk, mkS } from '../../util.js';
import { WORDS, isV, wl } from './alphabet.js';

// ---------- helpers ----------
const WC = WORDS.filter((w) => w.length >= 4 && w.length <= 7);
const enc = (w, f) => w.split('').map(f).join('');
const sh = (w, k) => enc(w, (c) => shift(c, k));
const sg = (k) => (k > 0 ? `+${k}` : `−${-k}`);
const rev = (w) => w.split('').reverse().join('');
const swapP = (w) => { const a = w.split(''); for (let i = 0; i + 1 < a.length; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(''); };
const halfR = (w) => { const h = Math.floor(w.length / 2); return rev(w.slice(0, h)) + (w.length % 2 ? w[h] : '') + rev(w.slice(w.length - h)); };
const S = (w) => w.split('').reduce((t, c) => t + pos(c), 0);
const RS = (w) => w.split('').reduce((t, c) => t + rpos(c), 0);
const mapStr = (a, b) => a.split('').map((c, i) => `${c}→${b[i]}`).join(', ');
const diffStr = (a, b) => a.split('').map((c, i) => { let d = pos(b[i]) - pos(c); if (d > 13) d -= 26; if (d < -13) d += 26; return d === 0 ? '0' : sg(d); }).join(', ');
const two = (k) => () => { let a, b; do { a = pick(WC); b = pick(WC); } while (a === b || (k && (a.length !== b.length))); return [a, b]; };

// A coding rule = { bn (how it works), f(word) → code, why(word) → explanation line }
const R = {
  shift: (k) => ({ bn: `প্রতিটি অক্ষর ${sg(k)}`, f: (w) => sh(w, k), why: (w) => `${mapStr(w, sh(w, k))} (প্রতিটি ${sg(k)})` }),
  opp: () => ({ bn: 'প্রতিটি অক্ষরের বিপরীত অক্ষর (A↔Z)', f: (w) => enc(w, opp), why: (w) => `${mapStr(w, enc(w, opp))} (প্রতিটি জোড়ার position-যোগফল 27)` }),
  rev: () => ({ bn: 'শব্দটি উল্টো লেখা', f: rev, why: (w) => `${w} উল্টো = ${rev(w)}` }),
  revShift: (k) => ({ bn: `শব্দ উল্টে প্রতিটি অক্ষর ${sg(k)}`, f: (w) => sh(rev(w), k), why: (w) => `উল্টো: ${rev(w)} → প্রতিটি ${sg(k)}: ${sh(rev(w), k)}` }),
  revOpp: () => ({ bn: 'শব্দ উল্টে প্রতিটি অক্ষরের বিপরীত', f: (w) => enc(rev(w), opp), why: (w) => `উল্টো: ${rev(w)} → বিপরীত: ${enc(rev(w), opp)}` }),
  inc: (st, d) => ({ bn: `অক্ষরগুলো ক্রমে ${[0, 1, 2, 3].map((i) => sg(st + i * d)).join(', ')} …`, f: (w) => w.split('').map((c, i) => shift(c, st + i * d)).join(''), why: (w) => `${mapStr(w, w.split('').map((c, i) => shift(c, st + i * d)).join(''))} (${w.split('').map((c, i) => sg(st + i * d)).join(', ')})` }),
  alt: (a, b) => ({ bn: `বিজোড় স্থানের অক্ষর ${sg(a)}, জোড় স্থানের অক্ষর ${sg(b)}`, f: (w) => w.split('').map((c, i) => shift(c, i % 2 ? b : a)).join(''), why: (w) => `${mapStr(w, w.split('').map((c, i) => shift(c, i % 2 ? b : a)).join(''))} (বিজোড় স্থানে ${sg(a)}, জোড় স্থানে ${sg(b)})` }),
  vc: (a, b) => ({ bn: `vowel ${sg(a)}, consonant ${sg(b)}`, f: (w) => enc(w, (c) => shift(c, isV(c) ? a : b)), why: (w) => `${mapStr(w, enc(w, (c) => shift(c, isV(c) ? a : b)))} (vowel ${sg(a)}, consonant ${sg(b)})` }),
  swap: (k = 0) => ({ bn: `পাশাপাশি জোড়া অদলবদল${k ? `, তারপর প্রতিটি ${sg(k)}` : ''}`, f: (w) => sh(swapP(w), k), why: (w) => `জোড়া অদলবদল: ${swapP(w)}${k ? ` → প্রতিটি ${sg(k)}: ${sh(swapP(w), k)}` : ''}` }),
  half: (k = 0) => ({ bn: `দুই অর্ধেক আলাদাভাবে উল্টো${k ? `, তারপর প্রতিটি ${sg(k)}` : ''}`, f: (w) => sh(halfR(w), k), why: (w) => `অর্ধেক উল্টো: ${halfR(w)}${k ? ` → প্রতিটি ${sg(k)}: ${sh(halfR(w), k)}` : ''}` }),
  oppShift: (k) => ({ bn: `বিপরীত অক্ষর নিয়ে তারপর ${sg(k)}`, f: (w) => sh(enc(w, opp), k), why: (w) => `বিপরীত: ${enc(w, opp)} → ${sg(k)}: ${sh(enc(w, opp), k)}` }),
  vcOpp: () => ({ bn: 'vowel অপরিবর্তিত, consonant-এর বিপরীত অক্ষর', f: (w) => enc(w, (c) => (isV(c) ? c : opp(c))), why: (w) => `${mapStr(w, enc(w, (c) => (isV(c) ? c : opp(c))))} (vowel একই, consonant বিপরীত)` }),
};
const KS = [-3, -2, -1, 1, 2, 3, 4];
// Pool of every rule a student might guess — used to prove the example fixes exactly one rule and to make distractors.
const POOL = () => [
  ...KS.map(R.shift), R.opp(), R.rev(), ...KS.map(R.revShift), R.revOpp(), R.inc(1, 1), R.inc(-1, -1), R.inc(0, 1), R.inc(2, 1), R.alt(1, -1), R.alt(2, -2), R.alt(-1, 1),
  R.vc(1, -1), R.vc(2, 1), R.vc(-1, 1), R.swap(), R.swap(1), R.swap(-1), R.half(), R.half(1), R.half(-1), R.oppShift(1), R.oppShift(-1), R.vcOpp(),
];

/** Example word → code, then code a new word with the same rule. Proves uniqueness against POOL. */
function ruleQ(rule, o = {}) {
  let E, T, cE, others;
  for (let g = 0; g < 200; g++) {
    [E, T] = two(o.same)();
    cE = rule.f(E);
    others = POOL().filter((r) => r.f(E) !== cE || r.f(T) === rule.f(T));
    if (POOL().every((r) => r.f(E) !== cE || r.f(T) === rule.f(T))) break;
  }
  const ans = rule.f(T);
  const wrong = shuffle([...new Set(POOL().map((r) => r.f(T)).filter((x) => x !== ans))]);
  const near = (o.near || []).map((f) => f(T)).filter((x) => x && x !== ans);
  return mkS({
    en: `In a certain code language, ${E} is written as ${cE}. How is ${T} written in that code language?`,
    bn: `কোনো এক সংকেত ভাষায় ${E}-কে লেখা হয় ${cE}। ওই ভাষায় ${T}-কে কীভাবে লেখা হবে?`,
    ans, wrong: [...near, ...wrong],
    steps: [`উদাহরণ মেলাও: ${E} → ${cE}`, `${o.hint || 'প্রথমে অক্ষর-ধরে position পার্থক্য দেখো'}: ${diffStr(E, cE).length < 40 && !o.noDiff ? `পার্থক্য ${diffStr(E, cE)}` : rule.why(E)}`, `নিয়ম: ${rule.bn} — কেন কাজ করে: একই সংকেত ভাষায় সব শব্দে একই নিয়ম খাটে`, `${T}: ${rule.why(T)}`, `উত্তর ${ans}`],
    trick: o.trick || 'প্রথম দুটি অক্ষর মিলিয়ে নিয়ম ধরো, তারপর অপশনের প্রথম/শেষ অক্ষর দেখে বাদ দাও।',
  });
}

// ---------- substitution ----------
const THINGS = [
  ['water', 'What do we drink when we are thirsty?', 'তেষ্টা পেলে আমরা কী পান করি?'],
  ['sky', 'Where do the birds fly?', 'পাখিরা কোথায় ওড়ে?'],
  ['milk', 'What does a cow give us?', 'গরু আমাদের কী দেয়?'],
  ['air', 'What do we breathe in to live?', 'বাঁচার জন্য আমরা কী শ্বাসে নিই?'],
  ['pen', 'What do we write with?', 'আমরা কী দিয়ে লিখি?'],
  ['chair', 'What do we sit on?', 'আমরা কীসের উপর বসি?'],
  ['bed', 'What do we sleep on?', 'আমরা কীসের উপর ঘুমাই?'],
  ['sun', 'What gives us light during the day?', 'দিনের বেলা আমাদের আলো দেয় কে?'],
  ['road', 'On what does a bus run?', 'বাস কীসের উপর দিয়ে চলে?'],
  ['book', 'What do we read?', 'আমরা কী পড়ি?'],
  ['fire', 'What is used to cook food?', 'রান্না করতে কী লাগে?'],
  ['eye', 'With what do we see?', 'আমরা কী দিয়ে দেখি?'],
  ['ear', 'With what do we hear?', 'আমরা কী দিয়ে শুনি?'],
  ['rain', 'What falls from the clouds?', 'মেঘ থেকে কী পড়ে?'],
  ['green', 'What is the colour of fresh leaves?', 'তাজা পাতার রং কী?'],
];

// ---------- coded sentences (solver by elimination) ----------
const VOC = ['good', 'sweet', 'fruit', 'red', 'rose', 'is', 'very', 'big', 'tree', 'eat', 'fresh', 'mango', 'blue', 'sky', 'high', 'go', 'home', 'now', 'come', 'here', 'work', 'hard', 'play', 'well', 'bright', 'sun', 'cold', 'water'];
const SYL = ['ka', 'ta', 'mo', 'pi', 'zu', 'ne', 'ro', 'la', 'si', 'ga', 'fe', 'do', 'ju', 'be', 'xo', 'ri'];
/** For each item: candidate codes = ∩(codes of sentences containing it) − ∪(codes of sentences without it), then propagate singletons. Sound: the true code always survives. */
function domains(sents, codes, items) {
  const D = {};
  for (const x of items) {
    let d = null;
    sents.forEach((s, i) => { if (s.includes(x)) d = d ? d.filter((c) => codes[i].includes(c)) : [...codes[i]]; });
    sents.forEach((s, i) => { if (!s.includes(x)) d = d.filter((c) => !codes[i].includes(c)); });
    D[x] = d;
  }
  for (let ch = true; ch;) {
    ch = false;
    for (const x of items) if (D[x].length === 1) for (const y of items) if (y !== x && D[y].includes(D[x][0])) { D[y] = D[y].filter((c) => c !== D[x][0]); ch = true; }
  }
  return D;
}
function buildSents(pool, codePool, nS, sz, need) {
  for (let g = 0; g < 400; g++) {
    const vocab = sample(pool, ri(5, 7)), code = Object.fromEntries(vocab.map((w, i) => [w, codePool[i]]));
    const sents = Array.from({ length: nS }, () => sample(vocab, sz));
    const items = [...new Set(sents.flat())];
    const codes = sents.map((s) => shuffle(s.map((w) => code[w])));
    const D = domains(sents, codes, items);
    const ok = items.filter((x) => D[x].length === 1 && sents.filter((s) => s.includes(x)).length >= 2);
    if (ok.length >= need) return { sents, codes, items, code, D, ok, unk: items.filter((x) => D[x].length > 1) };
  }
  return null;
}
const whyCode = (x, B, fmtS, fmtC) => {
  const inS = B.sents.map((s, i) => (s.includes(x) ? i : -1)).filter((i) => i >= 0), outS = B.sents.map((s, i) => (s.includes(x) ? -1 : i)).filter((i) => i >= 0);
  const common = B.codes[inS[0]].filter((c) => inS.every((i) => B.codes[i].includes(c)));
  return [
    `${fmtS(x)} আছে উদাহরণ ${inS.map((i) => i + 1).join(' ও ')}-এ → তার code ওই উদাহরণগুলোর সাধারণ code-এর মধ্যে থাকবেই (কারণ একই শব্দের code সব জায়গায় এক)`,
    `সাধারণ code: ${common.map(fmtC).join(', ')}`,
    common.length > 1 ? `যেসব উদাহরণে ${fmtS(x)} নেই (${outS.map((i) => i + 1).join(', ')}), সেখানকার code বাদ দাও; অন্য শব্দের নিশ্চিত code-ও বাদ` : `একটিই সাধারণ code — সেটিই উত্তর`,
    `${fmtS(x)} = ${fmtC(B.code[x])}`,
  ];
};

// ---------- conditional (bank) coding ----------
const CODEPOOL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '@', '#', '$', '%', '&'];
const LCOND = [
  { t: (f, l) => isV(f) && !isV(l), en: 'If the first letter is a vowel and the last letter is a consonant, their codes are interchanged.', bn: 'প্রথম অক্ষর vowel ও শেষ অক্ষর consonant হলে দুটির code অদলবদল হবে।', ap: (a) => { const b = [...a]; [b[0], b[b.length - 1]] = [b[b.length - 1], b[0]]; return b; } },
  { t: (f, l) => !isV(f) && !isV(l), en: 'If both the first and the last letters are consonants, both are coded as the code of the last letter.', bn: 'প্রথম ও শেষ দুটিই consonant হলে দুটিকেই শেষ অক্ষরের code দেওয়া হবে।', ap: (a) => { const b = [...a]; b[0] = b[b.length - 1]; return b; } },
  { t: (f, l) => isV(f) && isV(l), en: 'If both the first and the last letters are vowels, both are coded as ©.', bn: 'প্রথম ও শেষ দুটিই vowel হলে দুটিকেই © লেখা হবে।', ap: (a) => { const b = [...a]; b[0] = '©'; b[b.length - 1] = '©'; return b; } },
  { t: (f, l) => !isV(f) && isV(l), en: 'If the first letter is a consonant and the last letter is a vowel, the first is coded as ★ and the last as the code of the first letter.', bn: 'প্রথম অক্ষর consonant ও শেষ অক্ষর vowel হলে প্রথমটিকে ★ এবং শেষটিকে প্রথম অক্ষরের code দেওয়া হবে।', ap: (a) => { const b = [...a]; b[b.length - 1] = b[0]; b[0] = '★'; return b; } },
];
const odd = (d) => +d % 2 === 1;
const DCOND = [
  { t: (f, l) => odd(f) && !odd(l), en: 'If the first digit is odd and the last digit is even, their codes are interchanged.', bn: 'প্রথম digit বিজোড় ও শেষ digit জোড় হলে দুটির code অদলবদল হবে।', ap: LCOND[0].ap },
  { t: (f, l) => !odd(f) && !odd(l), en: 'If both the first and the last digits are even, both are coded as the code of the first digit.', bn: 'প্রথম ও শেষ দুটিই জোড় হলে দুটিকেই প্রথম digit-এর code দেওয়া হবে।', ap: (a) => { const b = [...a]; b[b.length - 1] = b[0]; return b; } },
  { t: (f, l) => odd(f) && odd(l), en: 'If both the first and the last digits are odd, both are coded as Z.', bn: 'প্রথম ও শেষ দুটিই বিজোড় হলে দুটিকেই Z লেখা হবে।', ap: (a) => { const b = [...a]; b[0] = 'Z'; b[b.length - 1] = 'Z'; return b; } },
  { t: (f, l) => !odd(f) && odd(l), en: 'If the first digit is even and the last digit is odd, the first is coded as X and the last is coded as Y.', bn: 'প্রথম digit জোড় ও শেষ digit বিজোড় হলে প্রথমটিকে X ও শেষটিকে Y লেখা হবে।', ap: (a) => { const b = [...a]; b[0] = 'X'; b[b.length - 1] = 'Y'; return b; } },
];
function condQ(isLetter) {
  const CONDS = isLetter ? LCOND : DCOND;
  const keys = isLetter ? [...sample('AEIOU'.split(''), 3), ...sample(AZ.split('').filter((c) => !isV(c)), 7)] : '0123456789'.split('');
  const vals = isLetter ? sample(CODEPOOL, 10) : sample(AZ.split('').filter((c) => !'XYZ'.includes(c)), 10);
  const tab = Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
  const ci = sample([0, 1, 2, 3], 3), chosen = ci.map((i) => CONDS[i]);
  const target = Math.random() < 0.75 ? pick(ci) : [0, 1, 2, 3].find((i) => !ci.includes(i));
  const cl = (x) => (isLetter ? isV(x) : odd(x));
  // choose a group whose first/last match the target condition
  let g;
  for (;;) { g = sample(keys, 6); if (CONDS[target].t(g[0], g[5])) break; }
  const base = g.map((x) => tab[x]);
  const hit = chosen.find((c) => c.t(g[0], g[5]));
  const ansA = hit ? hit.ap(base) : base, ans = ansA.join('');
  const wrong = [base.join(''), ...CONDS.filter((c) => c !== hit).map((c) => c.ap(base).join('')), [...ansA].reverse().join('')];
  const kindW = (x) => (isLetter ? (isV(x) ? 'vowel' : 'consonant') : odd(x) ? 'বিজোড়' : 'জোড়');
  const tabTxt = keys.slice().sort().map((k) => `${k}=${tab[k]}`).join(', ');
  const what = isLetter ? 'letter group' : 'number';
  return mkS({
    en: `${isLetter ? 'Letters' : 'Digits'} are coded as: ${tabTxt}. Conditions: (i) ${chosen[0].en} (ii) ${chosen[1].en} (iii) ${chosen[2].en} If no condition applies, code as per the table. What is the code for the ${what} ${g.join('')}?`,
    bn: `${isLetter ? 'অক্ষরের' : 'digit-এর'} code: ${tabTxt}। শর্ত: (i) ${chosen[0].bn} (ii) ${chosen[1].bn} (iii) ${chosen[2].bn} কোনো শর্ত না খাটলে টেবিল অনুযায়ী code। ${g.join('')}-এর code কী?`,
    ans, wrong,
    steps: [
      `টেবিল থেকে সরাসরি code: ${g.join(' ')} → ${base.join(' ')}`,
      `প্রথম ${g[0]} (${kindW(g[0])}), শেষ ${g[5]} (${kindW(g[5])}) — শর্তগুলো শুধু প্রথম ও শেষের ধরন দেখে, তাই আগে এটা ঠিক করো`,
      hit ? `শর্ত (${['i', 'ii', 'iii'][chosen.indexOf(hit)]}) খাটে: ${hit.bn}` : 'দেওয়া কোনো শর্তই এই জোড়ার সাথে মেলে না → টেবিলের code-ই থাকবে',
      `চূড়ান্ত code: ${ansA.join(' ')}`,
      `উত্তর ${ans}`,
    ],
    trick: 'প্রথমে অপশনের মাঝের code (2য়–5ম) টেবিলের সাথে মেলাও — বেশিরভাগ ভুল অপশন সেখানেই বাদ; তারপর শুধু দুই প্রান্ত দেখো।',
  });
}

// ---------- matrix coding figure ----------
function matrixFig(M1, M2) {
  let b = label(110, 12, 'MATRIX I', { size: 12 }) + label(300, 12, 'MATRIX II', { size: 12 });
  const draw = (M, x0, off) => {
    for (let c = 0; c < 5; c++) b += label(x0 + c * 30 + 15, 32, String(c + off), { size: 12, accent: true });
    for (let r = 0; r < 5; r++) {
      b += label(x0 - 12, 54 + r * 26, String(r + off), { size: 12, accent: true });
      for (let c = 0; c < 5; c++) b += label(x0 + c * 30 + 15, 54 + r * 26, M[r][c], { size: 14 });
    }
    b += seg([x0, 42], [x0 + 150, 42], { w: 1 }) + seg([x0, 42], [x0, 172], { w: 1 });
  };
  draw(M1, 35, 0); draw(M2, 225, 5);
  return svgWrap(b, 'দুটি 5×5 অক্ষর-ম্যাট্রিক্স: ম্যাট্রিক্স I-এর সারি ও কলাম 0–4, ম্যাট্রিক্স II-এর 5–9', 400, 180);
}

// ---------- new-pattern word codes ----------
const lc = (s) => s.toLowerCase();
const NP = [
  { bn: '(প্রথম অক্ষরের পরের অক্ষর)(অক্ষর সংখ্যা)(শেষ অক্ষরের আগের অক্ষর)', f: (w) => lc(shift(w[0], 1) + w.length + shift(w[w.length - 1], -1)) },
  { bn: '(প্রথম অক্ষরের বিপরীত)(অক্ষর সংখ্যা)(শেষ অক্ষরের বিপরীত)', f: (w) => lc(opp(w[0]) + w.length + opp(w[w.length - 1])) },
  { bn: '(শেষ অক্ষরের পরের অক্ষর)(অক্ষর সংখ্যা)(প্রথম অক্ষরের পরের অক্ষর)', f: (w) => lc(shift(w[w.length - 1], 1) + w.length + shift(w[0], 1)) },
  { bn: '(অক্ষর সংখ্যা)(প্রথম অক্ষরের আগের অক্ষর)(শেষ অক্ষরের পরের দ্বিতীয় অক্ষর)', f: (w) => lc(w.length + shift(w[0], -1) + shift(w[w.length - 1], 2)) },
  { bn: '(দ্বিতীয় অক্ষর)(অক্ষর সংখ্যা)(শেষের আগের অক্ষরের বিপরীত)', f: (w) => lc(w[1] + w.length + opp(w[w.length - 2])) },
  { bn: '(প্রথম অক্ষর)(অক্ষর সংখ্যা + 1)(শেষ অক্ষর)', f: (w) => lc(w[0] + (w.length + 1) + w[w.length - 1]) },
];
const NPW = ['GRAND', 'TOTAL', 'AMOUNT', 'BANK', 'LOAN', 'MONEY', 'MARKET', 'PRICE', 'STOCK', 'GROWTH', 'POLICY', 'RATE', 'TAX', 'FUND', 'CREDIT', 'DEBIT', 'TRADE', 'EXPORT', 'IMPORT', 'VALUE', 'PROFIT', 'SAVING', 'INCOME', 'BUDGET', 'CAPITAL', 'INDEX', 'SHARE', 'DIGITAL', 'PAYMENT', 'RURAL', 'URBAN', 'SCHEME'];

// ---------- number value rules ----------
const NR = [
  { bn: 'position-যোগফল × 2', f: (w) => 2 * S(w), why: (w) => `যোগফল ${S(w)} × 2 = ${2 * S(w)}` },
  { bn: 'position-যোগফল + অক্ষর সংখ্যা', f: (w) => S(w) + w.length, why: (w) => `${S(w)} + ${w.length} = ${S(w) + w.length}` },
  { bn: 'উল্টো position (A = 26 … Z = 1)-এর যোগফল', f: RS, why: (w) => `${w.split('').map(rpos).join(' + ')} = ${RS(w)}` },
  { bn: 'position-যোগফল − অক্ষর সংখ্যা', f: (w) => S(w) - w.length, why: (w) => `${S(w)} − ${w.length} = ${S(w) - w.length}` },
  { bn: 'position-যোগফল × অক্ষর সংখ্যা', f: (w) => S(w) * w.length, why: (w) => `${S(w)} × ${w.length} = ${S(w) * w.length}` },
  { bn: '(প্রথম + শেষ অক্ষরের position) × অক্ষর সংখ্যা', f: (w) => (pos(w[0]) + pos(w[w.length - 1])) * w.length, why: (w) => `(${pos(w[0])} + ${pos(w[w.length - 1])}) × ${w.length} = ${(pos(w[0]) + pos(w[w.length - 1])) * w.length}` },
  { bn: 'position-যোগফল + 10', f: (w) => S(w) + 10, why: (w) => `${S(w)} + 10 = ${S(w) + 10}` },
];

const types = [
  {
    id: 'shiftc', lvl: 1, bn: 'অক্ষর সরিয়ে কোডিং (+k / −k)',
    gen: () => { const k = pick(KS); return ruleQ(R.shift(k), { hint: 'প্রতিটি অক্ষর কত ঘর সরেছে দেখো', trick: `প্রথম অক্ষরের পার্থক্যই নিয়ম (${sg(k)}); অপশনের শুধু প্রথম ও শেষ অক্ষর মিলিয়ে উত্তর বের করো।` }); },
  },
  {
    id: 'oppc', lvl: 1, bn: 'বিপরীত অক্ষর কোডিং (A↔Z)',
    gen: () => ruleQ(Math.random() < 0.7 ? R.opp() : R.revOpp(), { noDiff: true, hint: 'position-যোগফল 27 কিনা দেখো (A+Z, B+Y …)', trick: 'জোড়া মুখস্থ: AZ BY CX DW EV FU GT HS IR JQ KP LO MN — এক নজরে code লেখা যায়।' }),
  },
  {
    id: 'possum', lvl: 1, bn: 'অক্ষরের position দিয়ে সংখ্যা-কোড',
    gen() {
      const [E, T] = two()(), v = ri(0, 2);
      if (v === 2) {
        const c = (w) => w.split('').map(pos).join('');
        return mkS({
          en: `If CAT is written as 3120 in a code, how will ${T} be written in that code?`, bn: `কোনো কোডে CAT-কে 3120 লেখা হলে ${T}-কে কী লেখা হবে?`,
          ans: c(T), wrong: [T.split('').map(rpos).join(''), T.split('').map((x) => pos(x) + 1).join(''), rev(T).split('').map(pos).join(''), T.split('').map((x) => pos(x) - 1).join(''), T.split('').map((x) => pos(x) + 2).join('')],
          steps: ['C = 3, A = 1, T = 20 → 3 | 1 | 20 → 3120: প্রতিটি অক্ষরের position পাশাপাশি লেখা হয়েছে', `${T}: ${T.split('').map((x) => `${x} = ${pos(x)}`).join(', ')}`, 'position-গুলো পরপর বসাও (যোগ নয়)', `উত্তর ${c(T)}`],
          trick: 'অপশনের শুরুর অংশ প্রথম অক্ষরের position-এর সাথে মেলাও।',
        });
      }
      const f = v ? RS : S, nm = v ? 'উল্টো position (A = 26, Z = 1)' : 'position (A = 1)';
      return mk({
        en: `In a certain code, ${E} is written as ${f(E)}. How is ${T} written in that code?`, bn: `কোনো কোডে ${E}-কে লেখা হয় ${f(E)}। ওই কোডে ${T}-কে কী লেখা হবে?`,
        ans: f(T), wrong: [v ? S(T) : RS(T), f(T) + 1, f(T) - 2],
        steps: [`${E}: ${E.split('').map((x) => `${x}${v ? rpos(x) : pos(x)}`).join(' + ')} = ${f(E)} — অর্থাৎ ${nm}-এর যোগফল`, `কেন যাচাই জরুরি: সাধারণ position-যোগফল ${S(E)}, উল্টো ${RS(E)} — কোনটি মেলে সেটাই নিয়ম`, `${T}: ${T.split('').map((x) => (v ? rpos(x) : pos(x))).join(' + ')}`, `= ${f(T)}`],
        trick: 'উল্টো position = 27 − position; n অক্ষরের শব্দে উল্টো যোগফল = 27n − সাধারণ যোগফল।',
      });
    },
  },
  {
    id: 'subst', lvl: 1, bn: 'নাম বদল (substitution) কোডিং',
    gen() {
      const ch = sample(THINGS, 6), ai = ri(0, 4), [aw, q, bq] = ch[ai], ans = ch[ai + 1][0];
      const chain = ch.slice(0, 5).map((t, i) => `'${t[0]}' is called '${ch[i + 1][0]}'`).join(', ');
      const chainB = ch.slice(0, 5).map((t, i) => `'${t[0]}'-কে বলা হয় '${ch[i + 1][0]}'`).join(', ');
      return mkS({
        en: `If ${chain}, then ${q}`, bn: `যদি ${chainB}, তবে ${bq}`,
        ans, wrong: [aw, ai ? ch[ai - 1][0] : ch[5][0], ch[(ai + 2) % 6][0]],
        steps: [`আসল উত্তর (বাস্তবে) = '${aw}'`, `কিন্তু এই ভাষায় '${aw}'-এর নাম বদলে গেছে: '${aw}'-কে বলা হয় '${ans}'`, 'কেন: প্রশ্ন এই ভাষায় করা, তাই উত্তরও এই ভাষার নামেই দিতে হবে', `উত্তর '${ans}'`],
        trick: 'প্রথমে বাস্তব উত্তর ভাবো, তারপর তালিকায় "X is called …" খোঁজো — উল্টো দিকে ("… is called X") দেখা সবচেয়ে বড় ফাঁদ।',
      });
    },
  },
  {
    id: 'decnum', lvl: 1, bn: 'সংখ্যা থেকে শব্দ উদ্ধার',
    gen() {
      const [E, T] = two()(), v = ri(0, 2), f = [pos, rpos, (c) => pos(c) + 1][v], nm = ['A = 1, B = 2 …', 'উল্টো: A = 26, Z = 1', 'position + 1 (A = 2 …)'][v];
      const code = (w) => w.split('').map(f).join('-'), back = (n) => [L(n), L(27 - n), L(n - 1)][v];
      const cT = code(T), others = [0, 1, 2].filter((x) => x !== v).map((x) => cT.split('-').map((n) => [L(+n), L(27 - +n), L(+n - 1)][x]).join(''));
      return mkS({
        en: `In a certain code, ${E} is written as ${code(E)}. Which word is written as ${cT} in that code?`, bn: `কোনো কোডে ${E}-কে লেখা হয় ${code(E)}। ওই কোডে ${cT} কোন শব্দ?`,
        ans: T, wrong: [...others, sh(T, 1), rev(T), sh(T, -1), sh(T, 2)],
        steps: [`${E}: ${E.split('').map((x) => `${x} → ${f(x)}`).join(', ')} → নিয়ম ${nm}`, 'ডিকোড করতে নিয়ম উল্টো দিকে চালাও: সংখ্যা → অক্ষর', `${cT.split('-').map((n) => `${n} → ${back(+n)}`).join(', ')}`, `উত্তর ${T}`],
        trick: 'প্রথম সংখ্যাটি ডিকোড করেই অপশনের প্রথম অক্ষর মিলিয়ে নাও — বেশিরভাগ অপশন বাদ।',
      });
    },
  },
  {
    id: 'revshift', lvl: 2, bn: 'উল্টো লিখে অক্ষর সরানো',
    gen: () => { const k = pick(KS); return ruleQ(R.revShift(k), { noDiff: true, hint: 'code-টা উল্টো দিক থেকে পড়ে মেলাও', near: [(w) => sh(w, k), rev], trick: 'code-এর শেষ অক্ষর মূল শব্দের প্রথম অক্ষরের কাছাকাছি হলে বুঝবে শব্দ উল্টানো হয়েছে।' }); },
  },
  {
    id: 'incshift', lvl: 2, bn: 'ক্রমবর্ধমান / পর্যায়ক্রমিক shift',
    gen() {
      const v = ri(0, 3), rule = [R.inc(1, 1), R.inc(-1, -1), R.alt(pick([1, 2]), pick([-1, -2])), R.inc(1, 2)][v];
      return ruleQ(rule, { hint: 'প্রতিটি অক্ষরের shift আলাদা করে লেখো', trick: 'shift-গুলো সারি করে লেখো (+1, +2, +3 … বা +1, −1, +1 …) — নিয়ম এক নজরে ধরা পড়ে।' });
    },
  },
  {
    id: 'rearr', lvl: 2, bn: 'অক্ষরের স্থান বদল (অর্ধেক উল্টো / জোড়া অদলবদল)',
    gen() {
      const k = pick([0, 0, 1, -1]), rule = pick([R.half(k), R.swap(k)]);
      return ruleQ(rule, { noDiff: true, hint: 'code-এ মূল শব্দের অক্ষরগুলোই আছে কিনা দেখো (থাকলে শুধু স্থান বদলেছে)', trick: 'অক্ষর একই থাকলে স্থান-বদলের নিয়ম; দুই অর্ধেক আলাদা করে দাগ টেনে দেখো।' });
    },
  },
  {
    id: 'mapcode', lvl: 2, bn: 'অক্ষর-প্রতীক টেবিল থেকে কোড',
    gen() {
      const mask = (w) => w.split('').reduce((m, c) => m | (1 << (pos(c) - 1)), 0);
      let A, B, T;
      for (;;) {
        T = pick(WC.filter((w) => w.length <= 6)); const mt = mask(T);
        const cand = shuffle(WC.filter((w) => w !== T));
        let found = false;
        for (let i = 0; i < 60 && !found; i++) for (let j = i + 1; j < cand.length && !found; j++) if ((mt & ~(mask(cand[i]) | mask(cand[j]))) === 0 && cand[j] !== T) { A = cand[i]; B = cand[j]; found = true; }
        if (found) break;
      }
      const lets = [...new Set((A + B).split(''))], sym = sample(['1', '2', '3', '4', '5', '6', '7', '8', '9', '@', '#', '$', '%', '&', '*', '©', '★', '!', '?', '¥'], lets.length);
      const m = Object.fromEntries(lets.map((c, i) => [c, sym[i]])), c = (w) => enc(w, (x) => m[x]);
      const ans = c(T), sw = (i, j) => { const a = ans.split(''); [a[i], a[j]] = [a[j], a[i]]; return a.join(''); };
      const other = lets.filter((x) => !T.includes(x));
      const bad = other.length ? ans.slice(0, -1) + m[pick(other)] : ans + '#';
      return mkS({
        en: `In a certain code, ${A} is written as ${c(A)} and ${B} is written as ${c(B)}. How is ${T} written in that code?`,
        bn: `কোনো কোডে ${A}-কে লেখা হয় ${c(A)} এবং ${B}-কে ${c(B)}। ওই কোডে ${T}-কে কী লেখা হবে?`,
        ans, wrong: [sw(0, 1), sw(1, 2), bad, rev(ans), sw(0, T.length - 1)],
        steps: [`${A}: ${A.split('').map((x) => `${x}=${m[x]}`).join(', ')}`, `${B}: ${B.split('').map((x) => `${x}=${m[x]}`).join(', ')}`, 'কেন কাজ করে: প্রতিটি অক্ষরের নিজস্ব স্থায়ী code — তাই টেবিল বানিয়ে নিলে যেকোনো শব্দ লেখা যায়', `${T}: ${T.split('').map((x) => `${x}=${m[x]}`).join(', ')}`, `উত্তর ${ans}`],
        trick: 'অপশনগুলো প্রায়ই একই প্রতীকের ভিন্ন ক্রম — শুধু 2য় ও 3য় অক্ষরের code মেলালেই উত্তর বের হয়।',
      });
    },
  },
  {
    id: 'sentence', lvl: 2, bn: 'বাক্য কোডিং (সাধারণ শব্দ → সাধারণ code)',
    gen() {
      let B;
      do { B = buildSents(VOC, sample(SYL, 8), 3, 3, 1); } while (!B);
      const fmtS = (x) => `'${x}'`, fmtC = (x) => `'${x}'`;
      const intro = B.sents.map((s, i) => `'${s.join(' ')}' is written as '${B.codes[i].join(' ')}'`).join('; ');
      const introB = B.sents.map((s, i) => `'${s.join(' ')}' লেখা হয় '${B.codes[i].join(' ')}'`).join('; ');
      const x = pick(B.ok), byCode = Math.random() < 0.35;
      if (byCode) {
        const ans = x, c = B.code[x];
        return mkS({
          en: `In a certain code language, ${intro}. Which word is coded as '${c}'?`, bn: `কোনো সংকেত ভাষায় ${introB}। কোন শব্দের code '${c}'?`,
          ans, wrong: shuffle(B.items.filter((y) => y !== x)),
          steps: [...whyCode(x, B, fmtS, fmtC).slice(0, 3), `তাই '${c}' = '${x}'`, `উত্তর '${x}'`].slice(0, 5).map((s) => s.replace(/'/g, '\'')),
          trick: "যে বাক্যগুলোতে code-টি আছে সেগুলোর সাধারণ শব্দই উত্তর — উল্টো দিক থেকে একই intersection।",
        });
      }
      const ans = B.code[x];
      return mkS({
        en: `In a certain code language, ${intro}. What is the code for '${x}'?`, bn: `কোনো সংকেত ভাষায় ${introB}। '${x}'-এর code কী?`,
        ans, wrong: shuffle([...new Set(B.codes.flat())].filter((c) => c !== ans)),
        steps: [...whyCode(x, B, fmtS, fmtC), `উত্তর '${ans}'`],
        trick: 'শব্দটি যে দুটি বাক্যে আছে শুধু সেই দুটি মেলাও — সাধারণ code একটি হলেই কাজ শেষ।',
      });
    },
  },
  {
    id: 'posmix', lvl: 2, bn: 'অক্ষর-মান দিয়ে মিশ্র সংখ্যা-কোড',
    gen() {
      let E, T, r;
      for (;;) { [E, T] = two()(); r = pick(NR); const v = r.f(E); if (NR.filter((x) => x.f(E) === v).length === 1 && new Set(NR.map((x) => x.f(T))).size >= 4) break; }
      const ans = r.f(T);
      return mk({
        en: `In a certain code, ${E} is written as ${r.f(E)}. How is ${T} written in that code?`, bn: `কোনো কোডে ${E}-কে লেখা হয় ${r.f(E)}। ওই কোডে ${T}-কে কী লেখা হবে?`,
        ans, wrong: NR.filter((x) => x !== r).map((x) => x.f(T)).filter((x) => x > 0 && x !== ans),
        steps: [`${E}: position ${E.split('').map(pos).join(' + ')} = ${S(E)}, অক্ষর ${E.length}টি`, `${r.f(E)} কীভাবে আসে পরীক্ষা করো: ${r.why(E)} → নিয়ম: ${r.bn}`, 'কেন যাচাই: যোগফল, অক্ষর সংখ্যা, উল্টো মান — সব সম্ভাবনা পরীক্ষা করে যেটি মেলে সেটি নাও', `${T}: ${r.why(T)}`, `উত্তর ${ans}`],
        trick: 'আগে position-যোগফল বের করো; code তার দ্বিগুণ/কাছাকাছি/গুণিতক কিনা দেখলেই নিয়ম ধরা পড়ে।',
      });
    },
  },
  {
    id: 'decode', lvl: 2, bn: 'কোড থেকে আসল শব্দ (ডিকোডিং)',
    gen() {
      const k = pick(KS), v = ri(0, 2);
      const rule = [R.shift(k), R.opp(), R.revShift(k)][v], inv = [(w) => sh(w, -k), (w) => enc(w, opp), (w) => rev(sh(w, -k))][v];
      const [E, T] = two()(), cE = rule.f(E), cT = rule.f(T);
      return mkS({
        en: `In a certain code, ${E} is written as ${cE}. Which word is written as ${cT} in that code?`, bn: `কোনো কোডে ${E}-কে লেখা হয় ${cE}। ওই কোডে ${cT} কোন শব্দের code?`,
        ans: T, wrong: [rule.f(cT), sh(cT, k), rev(cT), sh(T, 1), enc(cT, opp)],
        steps: [`উদাহরণ: ${rule.why(E)}`, `নিয়ম: ${rule.bn}`, 'ডিকোড = নিয়মকে উল্টো দিকে চালানো (যেমন +k হলে −k, উল্টো লেখা হলে আবার উল্টো) — কারণ code থেকে মূল শব্দে ফিরতে হবে', `${cT} → ${inv(cT)}`, `উত্তর ${T}`],
        trick: 'অপশনের শব্দগুলোকেই কোড করে দেখো — যেটির code প্রশ্নের code-এর সাথে মেলে সেটিই উত্তর।',
      });
    },
  },
  {
    id: 'matrix', lvl: 2, bn: 'ম্যাট্রিক্স কোডিং (সারি-কলাম সংখ্যা)',
    gen() {
      const T = pick(WC.filter((w) => w.length <= 5)), extra = sample(AZ.split('').filter((c) => !T.includes(c)), 6), poolL = [...new Set(T.split('')), ...extra];
      const cells = [];
      for (let m = 0; m < 2; m++) for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) cells.push([m, r, c]);
      const grid = cells.map(() => pick(poolL));
      const tl = [...new Set(T.split(''))];
      const slots = shuffle(cells.map((x, i) => i)).slice(0, tl.length * 2);
      tl.forEach((ch, i) => { grid[slots[2 * i]] = ch; grid[slots[2 * i + 1]] = ch; });
      const code = (i) => { const [m, r, c] = cells[i]; return `${r + 5 * m}${c + 5 * m}`; };
      const pickCell = (ch) => pick(cells.map((x, i) => i).filter((i) => grid[i] === ch));
      const right = T.split('').map(pickCell), ans = right.map(code).join(', ');
      const wrong = [];
      for (let g = 0; g < 50 && wrong.length < 4; g++) {
        const w = [...right], j = ri(0, T.length - 1);
        w[j] = pick(cells.map((x, i) => i).filter((i) => grid[i] !== T[j]));
        const s = w.map(code).join(', ');
        if (s !== ans && !wrong.includes(s)) wrong.push(s);
      }
      const M = (m) => [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => grid[m * 25 + r * 5 + c]));
      return mkS({
        en: `A word is represented by only one set of numbers as given in the options. The letters are represented by two matrices (Matrix I: rows and columns 0–4; Matrix II: rows and columns 5–9); a letter is coded by its row number followed by its column number. Identify the set for the word ${T}.`,
        bn: `ছবির দুটি ম্যাট্রিক্সে প্রতিটি অক্ষরকে আগে সারি-সংখ্যা, পরে কলাম-সংখ্যা দিয়ে লেখা হয় (ম্যাট্রিক্স I: 0–4, ম্যাট্রিক্স II: 5–9)। ${T} শব্দের সঠিক সংখ্যা-সেট কোনটি?`,
        ans, wrong, fig: matrixFig(M(0), M(1)),
        steps: ['প্রতিটি সংখ্যা-জোড়ার প্রথম অঙ্ক = সারি, দ্বিতীয় = কলাম; একই অক্ষর একাধিক ঘরে থাকতে পারে, তাই যেকোনো একটি ঘর সঠিক', `সঠিক সেট যাচাই: ${right.map((i, j) => `${code(i)} → ${T[j]}`).join(', ')}`, 'ভুল অপশনে অন্তত একটি জোড়া অন্য অক্ষরে পড়ে — প্রতিটি অপশনে একটি করে জোড়া পরীক্ষা করলেই বাদ যায়', `উত্তর ${ans}`],
        trick: 'অপশনগুলোর যে স্থানে সংখ্যা আলাদা শুধু সেই জোড়াগুলো পরীক্ষা করো — একই জোড়া বারবার দেখার দরকার নেই।',
      });
    },
  },
  {
    id: 'bank', lvl: 3, bn: 'শর্তসাপেক্ষ অক্ষর-প্রতীক কোডিং (IBPS)',
    gen: () => condQ(true),
  },
  {
    id: 'bankdig', lvl: 3, bn: 'শর্তসাপেক্ষ digit-অক্ষর কোডিং (IBPS)',
    gen: () => condQ(false),
  },
  {
    id: 'numsent', lvl: 3, bn: 'সংখ্যা-কোডেড বাক্য ও এলোমেলো অক্ষর-কোড',
    gen() {
      const v = ri(0, 2);
      if (v === 2) {
        // letters coded in jumbled order
        const W = WC.filter((w) => new Set(w).size === w.length && w.length <= 5);
        let B;
        do {
          const ws = sample(W, 4), lets = [...new Set(ws.join(''))];
          if (lets.length > 10) { B = null; continue; }
          const cd = Object.fromEntries(lets.map((c, i) => [c, String(i)]));
          const sents = ws.map((w) => w.split('')), codes = sents.map((s) => shuffle(s.map((c) => cd[c])));
          const D = domains(sents, codes, lets), ok = lets.filter((x) => D[x].length === 1 && sents.filter((s) => s.includes(x)).length >= 2);
          B = ok.length ? { sents, codes, items: lets, code: cd, D, ok, ws } : null;
        } while (!B);
        const x = pick(B.ok), ans = B.code[x];
        return mkS({
          en: `In a certain code, the letters of each word are coded by digits but the digits are NOT in the same order as the letters: ${B.ws.map((w, i) => `${w} → ${B.codes[i].join('')}`).join(', ')}. What is the code for the letter ${x}?`,
          bn: `কোনো কোডে প্রতিটি শব্দের অক্ষরকে digit দিয়ে লেখা হয়, কিন্তু digit-গুলো অক্ষরের ক্রমে নয়: ${B.ws.map((w, i) => `${w} → ${B.codes[i].join('')}`).join(', ')}। ${x} অক্ষরের code কী?`,
          ans, wrong: shuffle([...new Set(B.codes.flat())].filter((c) => c !== ans)),
          steps: [...whyCode(x, B, (y) => y, (y) => y), `উত্তর ${ans}`],
          trick: 'ক্রম এলোমেলো হলে শুধু "কোন শব্দে আছে/নেই" দিয়ে অক্ষর-ধরে intersection নাও — position দেখে লাভ নেই।',
        });
      }
      let B;
      do { B = buildSents(VOC, sample(['1', '2', '3', '4', '5', '6', '7', '8', '9'], 8), 3, 3, 1); } while (!B);
      const intro = B.sents.map((s, i) => `'${B.codes[i].join('')}' means '${s.join(' ')}'`).join(', ');
      const introB = B.sents.map((s, i) => `'${B.codes[i].join('')}' মানে '${s.join(' ')}'`).join(', ');
      const x = pick(B.ok);
      if (v === 0) {
        const ans = B.code[x];
        return mkS({
          en: `In a certain code, ${intro}. Which digit stands for '${x}'?`, bn: `কোনো কোডে ${introB}। কোন digit '${x}' বোঝায়?`,
          ans, wrong: shuffle([...new Set(B.codes.flat())].filter((c) => c !== ans)),
          steps: [...whyCode(x, B, (y) => `'${y}'`, (y) => y), `উত্তর ${ans}`],
          trick: 'যে দুই সংখ্যায় শব্দটি আছে তাদের সাধারণ digit — বাকি সব অপশন এক নজরে বাদ।',
        });
      }
      // new word added: which code may represent "x newword"?
      const used = [...new Set(B.codes.flat())], fresh = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].filter((d) => !used.includes(d));
      const nw = pick(VOC.filter((w) => !B.items.includes(w))), cx = B.code[x], f1 = pick(fresh);
      const oth = pick(used.filter((d) => d !== cx)), wrongX = pick(B.items.filter((y) => y !== x).map((y) => B.code[y]));
      const ans = `${cx}${f1}`;
      return mkS({
        en: `In a certain code, ${intro}. Which of the following may represent '${x} ${nw}'?`, bn: `কোনো কোডে ${introB}। '${x} ${nw}'-এর code কোনটি হতে পারে?`,
        ans, wrong: [`${cx}${oth}`, `${wrongX}${f1}`, `${f1}${fresh.find((d) => d !== f1) || oth}`].filter((s) => s !== ans).concat([`${oth}${wrongX}`]),
        steps: [...whyCode(x, B, (y) => `'${y}'`, (y) => y).slice(0, 2), `'${x}' = ${cx}`, `'${nw}' নতুন শব্দ, তাই তার code এমন digit যা কোনো দেওয়া code-এ নেই (${fresh.join(', ')})`, `অপশনে ${cx} এবং একটি নতুন digit আছে এমনটি: ${ans}`],
        trick: 'নতুন শব্দের code কখনো পুরনো digit হতে পারে না — কারণ পুরনো digit-গুলো অন্য শব্দের দখলে।',
      });
    },
  },
  {
    id: 'mixshift', lvl: 3, bn: 'vowel/consonant বা স্থানভেদে ভিন্ন নিয়ম',
    gen() {
      const v = ri(0, 3);
      const rule = [R.vc(pick([1, 2]), pick([-1, -2])), R.alt(pick([1, 2, 3]), pick([-1, -2])), R.vcOpp(), R.vc(-1, 2)][v];
      return ruleQ(rule, { hint: 'vowel আর consonant আলাদা রঙে দাগাও, তারপর shift লেখো', trick: 'vowel-গুলোর shift আর consonant-গুলোর shift আলাদা করে দেখো — দুই রকম পার্থক্য পেলেই এই ধাঁচ।' });
    },
  },
  {
    id: 'twostep', lvl: 3, bn: 'দুই ধাপের কোডিং (উল্টো + বিপরীত + shift)',
    gen() {
      const v = ri(0, 4), k = pick([1, -1, 2]);
      const rule = [R.revOpp(), R.oppShift(k), R.swap(k), R.half(k), R.revShift(k)][v];
      return ruleQ(rule, { noDiff: true, hint: 'আগে দেখো অক্ষর একই আছে (শুধু স্থান বদল) নাকি বদলেছে; তারপর বাকি ধাপ', trick: 'একটি করে ধাপ খোলো: আগে উল্টো/অদলবদল ধরো, তারপর shift বা বিপরীত — এক ধাপে ধরতে গেলে ভুল হয়।' });
    },
  },
  {
    id: 'newpat', lvl: 3, bn: 'নতুন ধাঁচ: শব্দের কোড = অক্ষর + সংখ্যা (Mains)',
    gen() {
      let r, ex, T;
      for (;;) {
        r = pick(NP); ex = sample(NPW, 3); T = pick(NPW.filter((w) => !ex.includes(w)));
        const others = NP.filter((x) => x !== r);
        if (others.every((x) => ex.some((w) => x.f(w) !== r.f(w))) && new Set(ex.map(r.f)).size === 3 && others.filter((x) => x.f(T) !== r.f(T)).length >= 3) break;
      }
      const codes = shuffle(ex.map(r.f)), ans = r.f(T);
      return mkS({
        en: `In a certain code language, '${ex.join(' ').toLowerCase()}' is coded as '${codes.join(' ')}' (codes not necessarily in the same order). What is the code for '${T.toLowerCase()}'?`,
        bn: `কোনো সংকেত ভাষায় '${ex.join(' ').toLowerCase()}'-কে লেখা হয় '${codes.join(' ')}' (code-গুলো একই ক্রমে নাও থাকতে পারে)। '${T.toLowerCase()}'-এর code কী?`,
        ans, wrong: NP.filter((x) => x !== r).map((x) => x.f(T)),
        steps: [`code-এর সংখ্যাটি দেখে শব্দ মেলাও (সংখ্যা ↔ অক্ষর সংখ্যা): ${ex.map((w) => `${w.toLowerCase()} → ${r.f(w)}`).join(', ')}`, `অক্ষরগুলো শব্দের কোন অক্ষর থেকে এসেছে দেখো → নিয়ম: ${r.bn}`, 'কেন: তিনটি উদাহরণেই একই নিয়ম মেলে, অন্য কোনো নিয়ম তিনটিতে একসাথে মেলে না', `${T.toLowerCase()} (${T.length} অক্ষর): ${ans}`, `উত্তর ${ans}`],
        trick: 'code-এর সংখ্যা = অক্ষর সংখ্যা (বা ±1) — এটা দিয়েই এলোমেলো code-গুলো শব্দের সাথে জোড়া লাগাও।',
      });
    },
  },
];

const lessons = [
  {
    t: 'শূন্য থেকে: কোডিং-ডিকোডিং কী এবং অক্ষর সরানো', lvl: 1, drill: ['shiftc', 'oppc'],
    points: [
      'প্রশ্ন দেখতে কেমন: "কোনো ভাষায় COLD-কে FROG লেখা হয়, তবে HEAT-কে কী লেখা হবে?" — একটি উদাহরণ থেকে গোপন নিয়ম বের করে নতুন শব্দে বসাতে হয়।',
      'কী পরীক্ষা করা হয়: নিয়ম খোঁজার ক্ষমতা। নিয়ম সবসময় position-ভিত্তিক (A = 1 … Z = 26), তাই EJOTY মুখস্থ থাকলে অর্ধেক কাজ শেষ।',
      'ধাপ 1: মূল শব্দ ও code উপর-নিচে লেখো। ধাপ 2: প্রতিটি অক্ষর কত ঘর সরেছে (+/−) লেখো। ধাপ 3: সেই নিয়ম নতুন শব্দে বসাও।',
      'কেন কাজ করে: একটি সংকেত ভাষার নিয়ম সব শব্দের জন্য এক — উদাহরণ থেকে যা পাওয়া যায়, নতুন শব্দেও তাই খাটে।',
      'Z-এর পরে আবার A (চক্রাকার): Y + 3 = B।',
      'বিপরীত কোডিং: প্রতিটি অক্ষর তার বিপরীত (A↔Z) — চেনার উপায়: মূল ও code অক্ষরের position-যোগফল 27।',
    ],
    formula: ['Code letter = position + k (wrap after Z)', 'Opposite: pos(X) + pos(code) = 27', 'Decoding: apply the inverse (+k ↔ −k)'],
    exs: [
      { q: 'COLD → FROG হলে HEAT → ?', steps: ['C→F (+3), O→R (+3), L→O (+3), D→G (+3)', 'নিয়ম: প্রতিটি অক্ষর +3', 'H→K, E→H, A→D, T→W', 'উত্তর KHDW'] },
      { q: 'GIRL → TRIO হলে BOY → ?', steps: ['G(7) + T(20) = 27, I + R = 27 … → বিপরীত অক্ষর', 'B↔Y, O↔L, Y↔B', 'উত্তর YLB'] },
    ],
  },
  {
    t: 'সংখ্যা-কোড ও নাম বদল', lvl: 1, drill: ['possum', 'decnum', 'subst'],
    points: [
      'সংখ্যা-কোডে অক্ষরের position-ই আসল চাবি: হয় position পাশাপাশি লেখা (CAT = 3120), নয়তো যোগফল (CAT = 24)।',
      'উল্টো position (A = 26) দিয়েও হয়: n অক্ষরের শব্দে উল্টো যোগফল = 27n − সাধারণ যোগফল।',
      'কেন দুটোই পরীক্ষা করবে: একই code দুই নিয়মে আসে না — উদাহরণের সংখ্যা যেটির সাথে মেলে সেটিই নিয়ম।',
      'নাম বদল (substitution): "water-কে বলা হয় air" — প্রশ্নের বাস্তব উত্তর বের করে তার নতুন নাম লেখো।',
      'ফাঁদ: বাস্তব উত্তরটাই (water) বা উল্টো দিকের নাম বেছে ফেলা।',
    ],
    exs: [
      { q: "'sky'-কে 'sea', 'sea'-কে 'water', 'water'-কে 'air' বলা হলে পাখিরা কোথায় ওড়ে?", steps: ['বাস্তব উত্তর: sky', "এই ভাষায় 'sky'-কে বলা হয় 'sea'", "উত্তর 'sea'"] },
      { q: 'DOG = 26 (যোগফল) হলে CAT = ?', steps: ['D4 + O15 + G7 = 26 → position-যোগফল', 'C3 + A1 + T20', '= 24'] },
    ],
  },
  {
    t: 'উল্টো লেখা, স্থান বদল ও ক্রমবর্ধমান shift', lvl: 2, drill: ['revshift', 'rearr', 'incshift'],
    points: [
      'code-এর অক্ষরগুলো মূল শব্দেরই অক্ষর (শুধু ক্রম আলাদা) হলে বুঝবে স্থান বদল — উল্টো লেখা, অর্ধেক উল্টো বা জোড়া অদলবদল।',
      'অক্ষর বদলেছে কিন্তু code-এর শেষ অক্ষর মূল শব্দের প্রথম অক্ষরের কাছাকাছি হলে: আগে উল্টো, তারপর shift।',
      'shift সমান না হলে সারি করে লেখো: +1, +2, +3 … (ক্রমবর্ধমান) বা +1, −1, +1 … (পর্যায়ক্রমিক)।',
      'কেন shift-সারি লেখা জরুরি: নিয়মটা অক্ষর নয়, "স্থান"-এর উপর নির্ভর করে; সারিটা দেখলেই স্থান-নির্ভরতা ধরা পড়ে।',
      'অর্ধেক উল্টো: MONKEY → NOM | YEK (দুই ভাগ আলাদা করে উল্টো)।',
    ],
    exs: [
      { q: 'PAPER → SFQBQ হলে (উল্টো + 1) BOOK → ?', steps: ['PAPER উল্টো = REPAP', '+1: S F Q B Q ✓', 'BOOK উল্টো = KOOB → +1 = LPPC'] },
      { q: 'CAT → DCW হলে DOG → ?', steps: ['C→D (+1), A→C (+2), T→W (+3)', 'নিয়ম +1, +2, +3', 'D→E, O→Q, G→J → EQJ'] },
    ],
  },
  {
    t: 'টেবিল বানানো: অক্ষর-প্রতীক কোড ও ম্যাট্রিক্স', lvl: 2, drill: ['mapcode', 'matrix', 'decode'],
    points: [
      'দুই উদাহরণ থেকে প্রতিটি অক্ষরের code-টেবিল বানাও (ROSE = 6821 → R = 6, O = 8, S = 2, E = 1)।',
      'কেন কাজ করে: এই ধাঁচে প্রতিটি অক্ষরের code স্থায়ী, স্থান বদলালেও বদলায় না।',
      'ম্যাট্রিক্স কোডে প্রতিটি অক্ষর = (সারি)(কলাম); একই অক্ষর অনেক ঘরে থাকতে পারে, তাই যেকোনো ঘর বৈধ।',
      'ম্যাট্রিক্স অপশন যাচাই: প্রতিটি অপশনে শুধু যে জোড়াগুলো অন্য অপশন থেকে আলাদা সেগুলো দেখো।',
      'ডিকোডিং: নিয়মকে উল্টো দিকে চালাও; অথবা অপশনের শব্দগুলোকে কোড করে প্রশ্নের code-এর সাথে মেলাও।',
    ],
    exs: [
      { q: 'ROSE = 6821, CHAIR = 73456 হলে SEARCH = ?', steps: ['R6 O8 S2 E1; C7 H3 A4 I5 R6', 'S2 E1 A4 R6 C7 H3', 'উত্তর 214673'] },
    ],
  },
  {
    t: 'বাক্য কোডিং: সাধারণ শব্দ ↔ সাধারণ code', lvl: 2, drill: ['sentence', 'numsent'],
    points: [
      'তিনটি কোডেড বাক্য দেওয়া থাকে; একটি শব্দের code বের করতে হয়।',
      'পদ্ধতি: শব্দটি যে দুটি বাক্যে আছে সেগুলোর code মেলাও; দুটোর সাধারণ code-ই শব্দটির code।',
      'কেন কাজ করে: একই শব্দের code সব বাক্যে এক, তাই যে বাক্যে শব্দটি আছে সেখানে তার code থাকতেই হবে — intersection ছাড়া আর কোথাও থাকতে পারে না।',
      'সাধারণ code দুটি হলে: যে বাক্যে শব্দটি নেই সেখানকার code বাদ দাও, অথবা অন্য শব্দের আগে-বের-করা code বাদ দাও।',
      'নতুন শব্দ যুক্ত হলে তার code হবে এমন কিছু যা কোনো দেওয়া বাক্যে নেই।',
      'Code ক্রম এলোমেলো থাকে — তাই স্থান দেখে কখনো code ধরবে না।',
    ],
    exs: [
      { q: "'pit na sa' = 'you are good', 'na ka da' = 'good and bad', 'ta da pit' = 'they are bad' → 'good'?", steps: ["'good' আছে বাক্য 1 ও 2-এ", "সাধারণ code: 'na'", "উত্তর 'na'"] },
      { q: "'246' = 'good sweet fruit', '256' = 'good red rose', '247' = 'sweet fruit and'? → 'good'?", steps: ["'good' আছে 1 ও 2-এ → সাধারণ digit 2, 6", "'sweet fruit' আছে 1 ও 3-এ → সাধারণ 2, 4 → তাই 2 = sweet বা fruit", "'good' = 6"] },
    ],
  },
  {
    t: 'সংখ্যা-মান কোড ও মিশ্র নিয়ম', lvl: 2, drill: ['posmix', 'mixshift'],
    points: [
      'সংখ্যা-কোডে প্রথমে position-যোগফল বের করো; তারপর code তার × 2, + অক্ষর সংখ্যা, × অক্ষর সংখ্যা, উল্টো যোগফল কিনা পরীক্ষা করো।',
      'কেন পরীক্ষার ক্রম গুরুত্বপূর্ণ নয় কিন্তু যাচাই গুরুত্বপূর্ণ: একটি উদাহরণ থেকে নিয়ম অনুমান করলে অন্য নিয়মও মিলতে পারে — তাই অন্তত একবার সংখ্যাটা পুনরায় হিসাব করে দেখো।',
      'vowel আর consonant আলাদা shift পেলে মিশ্র নিয়ম: যেমন vowel +1, consonant −1।',
      'বিজোড় স্থান ও জোড় স্থানে আলাদা shift: +2, −2, +2, −2 …',
    ],
    exs: [
      { q: 'BAT = 46 হলে CUP = ?', steps: ['BAT: 2 + 1 + 20 = 23', '46 = 23 × 2 → নিয়ম যোগফল × 2', 'CUP: 3 + 21 + 16 = 40 → 80'] },
      { q: 'MOTHER → LPSGFQ হলে SISTER → ?', steps: ['M→L (−1), O→P (+1), T→S (−1), H→G (−1), E→F (+1), R→Q (−1)', 'vowel (O, E) +1, consonant −1 — প্রতিটি অক্ষরে যাচাই করা হলো', 'SISTER: S→R, I→J, S→R, T→S, E→F, R→Q', 'উত্তর RJRSFQ'] },
    ],
  },
  {
    t: 'Bank Mains: শর্তসাপেক্ষ কোডিং ও নতুন ধাঁচ', lvl: 3, drill: ['bank', 'bankdig', 'newpat', 'twostep'],
    points: [
      'শর্তসাপেক্ষ কোডিং: টেবিল + 3টি শর্ত; শর্তগুলো সাধারণত শুধু প্রথম ও শেষ অক্ষরের ধরন (vowel/consonant বা জোড়/বিজোড়) দেখে।',
      'ধাপ: (1) টেবিল থেকে সরাসরি code লেখো, (2) প্রথম ও শেষের ধরন দেখো, (3) কোন শর্ত খাটে বের করো, (4) শুধু দুই প্রান্ত বদলাও।',
      'কেন দ্রুত হয়: মাঝের অক্ষরগুলো কখনো বদলায় না, তাই মাঝের code দিয়েই বেশিরভাগ অপশন বাদ যায়।',
      'কোনো শর্ত না খাটলে টেবিলের code-ই উত্তর — "শর্ত খাটছে না" ব্যাপারটা নিজেই একটা উত্তর।',
      'নতুন ধাঁচ (word → অক্ষর + সংখ্যা + অক্ষর): code-এর সংখ্যা দেখে শব্দ মেলাও (সংখ্যা = অক্ষর সংখ্যা), তারপর অক্ষরগুলোর উৎস খোঁজো।',
      'দুই ধাপের নিয়ম: আগে দেখো অক্ষরগুলো একই কিনা (স্থান বদল), তারপর shift/বিপরীত।',
    ],
    exs: [
      { q: 'টেবিল: E=7 K=% M=3 P=@ R=1; শর্ত: প্রথম vowel ও শেষ consonant হলে দুটির code অদলবদল। EKMPR-এর code?', steps: ['সরাসরি: 7 % 3 @ 1', 'প্রথম E vowel, শেষ R consonant → শর্ত খাটে', 'অদলবদল: 1 % 3 @ 7 → 1%3@7'] },
      { q: "'grand total amount' = 'b6s u5k h5c' (এলোমেলো) — নিয়ম?", steps: ['6 অক্ষরের শব্দ একটিই: AMOUNT → b6s', 'A+1 = B, T−1 = S → নিয়ম (প্রথম+1)(অক্ষর সংখ্যা)(শেষ−1)', 'যাচাই: GRAND → h5c, TOTAL → u5k ✓'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['shiftc', 'sentence', 'bank', 'twostep', 'posmix'],
    points: [
      'অপশন-ভিত্তিক বাদ: নিয়ম ধরার পর শুধু প্রথম ও শেষ অক্ষর কোড করে অপশন মেলাও।',
      'বাক্য কোডিং: শুধু যে দুটি বাক্যে শব্দটি আছে সেগুলো দেখো — বাকিগুলো দরকার হলে তবেই।',
      'শর্তসাপেক্ষ কোডিং: মাঝের code মিলিয়ে আগে 2টি অপশন বাদ, তারপর প্রান্ত।',
      'অক্ষর-প্রতীক টেবিল: অপশনগুলো একই প্রতীকের ক্রম বদল হলে শুধু যে স্থানে আলাদা সেই স্থানের অক্ষরটি দেখো।',
      'সংখ্যা-কোড: position-যোগফল আগে; code ≈ 2 × যোগফল, যোগফল + n, 27n − যোগফল — তিনটি সবচেয়ে সাধারণ।',
      'ডিকোডিং: উল্টো হিসাব না করে অপশনের শব্দকে কোড করে মেলানো প্রায়ই দ্রুততর।',
    ],
    exs: [
      { q: 'FRIEND → HUMJTK হলে (+2, +3, +4 …) CANDLE-এর প্রথম ও শেষ অক্ষর?', steps: ['F+2 = H, R+3 = U, I+4 = M … → +2, +3, +4, +5, +6, +7', 'C+2 = E, শেষ E+7 = L', 'অপশনে E…L খোঁজো → EDRIRL'] },
    ],
  },
];

const notes = {
  concept: [
    'কোডিং-ডিকোডিং = উদাহরণ থেকে গোপন নিয়ম বের করে নতুন শব্দে বসানো।',
    'প্রায় সব নিয়মের ভিত্তি অক্ষরের position (A = 1) — EJOTY ও বিপরীত জোড়া মুখস্থ রাখো।',
    'নিয়মের তিন পরিবার: (1) অক্ষর বদল (shift, বিপরীত), (2) স্থান বদল (উল্টো, অর্ধেক উল্টো, জোড়া অদলবদল), (3) দুটো একসাথে।',
    'সংখ্যা-কোড: position পাশাপাশি লেখা, যোগফল, বা যোগফলের উপর আরেকটি ক্রিয়া।',
    'টেবিল কোড: প্রতিটি অক্ষরের স্থায়ী code — দুই উদাহরণ থেকে টেবিল বানাও।',
    'বাক্য কোড: একই শব্দের code সব বাক্যে এক, তাই বাক্যগুলোর intersection-ই code।',
    'শর্তসাপেক্ষ (Bank) কোড: টেবিল + প্রথম/শেষের ধরনভিত্তিক শর্ত; মাঝের অক্ষর কখনো বদলায় না।',
    'ডিকোডিং = নিয়মের উল্টো প্রয়োগ।',
    'নাম বদল: বাস্তব উত্তর বের করে নতুন নামে লেখো।',
    'যাচাই: নিয়মটি উদাহরণের প্রতিটি অক্ষরে মেলে কিনা দেখে তবেই প্রয়োগ করো।',
  ],
  patterns: [
    { name: 'সমান shift', identify: 'code-এর প্রতিটি অক্ষর মূল অক্ষর থেকে একই দূরত্বে', method: ['প্রথম অক্ষরের পার্থক্য বের করো', 'বাকিগুলোতে যাচাই', 'নতুন শব্দে প্রয়োগ'], shortcut: 'শুধু প্রথম ও শেষ অক্ষর কোড করে অপশন মেলাও', ex: { q: 'LAMP → NCOR হলে DESK → ?', steps: ['L→N +2, A→C +2 …', 'D+2 = F, E+2 = G, S+2 = U, K+2 = M', 'FGUM'] }, types: ['shiftc'] },
    { name: 'বিপরীত অক্ষর', identify: 'মূল ও code অক্ষরের position-যোগফল 27', method: ['জোড়া তালিকা ব্যবহার'], shortcut: 'AZ BY CX DW EV FU GT HS IR JQ KP LO MN', ex: { q: 'MAN → ?', steps: ['M↔N, A↔Z, N↔M', 'NZM'] }, types: ['oppc'] },
    { name: 'উল্টো + shift', identify: 'code-এর শেষ অক্ষর মূল শব্দের প্রথম অক্ষরের কাছে', method: ['মূল শব্দ উল্টো লেখো', 'তারপর shift মেলাও'], ex: { q: 'TEA → BFU হলে SUN → ?', steps: ['TEA উল্টো AET → +1 = BFU ✓', 'SUN উল্টো NUS → +1 = OVT'] }, types: ['revshift', 'twostep'] },
    { name: 'ক্রমবর্ধমান / পর্যায়ক্রমিক shift', identify: 'shift-গুলো আলাদা: +1, +2, +3 … বা +2, −2, +2 …', method: ['প্রতিটি অক্ষরের shift সারি করে লেখো', 'সারির নিয়ম বের করো'], trap: 'শুধু প্রথম অক্ষর দেখে সমান shift ধরে নেওয়া', ex: { q: 'BOOK → CQRO হলে?', steps: ['+1, +2, +3, +4', 'নিয়ম ক্রমবর্ধমান'] }, types: ['incshift'] },
    { name: 'স্থান বদল (অর্ধেক উল্টো, জোড়া অদলবদল)', identify: 'code-এ মূল শব্দেরই অক্ষর, শুধু ক্রম আলাদা', method: ['শব্দ দুই ভাগে/জোড়ায় ভাগ করো', 'কোন অংশ কোথায় গেছে মেলাও'], ex: { q: 'MONKEY → NOMYEK হলে TABLES → ?', steps: ['MON|KEY → NOM|YEK (প্রতি অর্ধেক উল্টো)', 'TAB|LES → BAT|SEL', 'BATSEL'] }, types: ['rearr'] },
    { name: 'vowel/consonant মিশ্র নিয়ম', identify: 'vowel-গুলোর shift আর consonant-গুলোর shift আলাদা', method: ['vowel ও consonant আলাদা দাগাও', 'দুই রকম shift বের করো'], ex: { q: 'vowel +1, consonant −1: PEN → ?', steps: ['P−1 = O, E+1 = F, N−1 = M', 'OFM'] }, types: ['mixshift'] },
    { name: 'position পাশাপাশি / যোগফল', identify: 'code সংখ্যা; শব্দ ছোট', method: ['position লেখো', 'পাশাপাশি না যোগফল — উদাহরণে মেলাও'], ex: { q: 'BAD = 214 হলে CAB = ?', steps: ['B2 A1 D4 পাশাপাশি', 'C3 A1 B2 → 312'] }, types: ['possum'] },
    { name: 'যোগফলের উপর ক্রিয়া', identify: 'code সংখ্যা position-যোগফলের কাছাকাছি বা গুণিতক', method: ['যোগফল বের করো', '× 2, + n, × n, উল্টো যোগফল পরীক্ষা'], trap: 'একটি মিল পেয়েই থেমে যাওয়া', ex: { q: 'PEN = 38 হলে INK = ?', steps: ['PEN: 16 + 5 + 14 = 35', '38 − 35 = 3 = অক্ষর সংখ্যা → নিয়ম যোগফল + n', 'INK: 9 + 14 + 11 = 34 + 3 = 37'] }, types: ['posmix'] },
    { name: 'সংখ্যা থেকে শব্দ (ডিকোড)', identify: '"Which word is written as 3-1-20?"', method: ['উদাহরণ থেকে নিয়ম', 'সংখ্যাকে অক্ষরে ফেরাও'], ex: { q: 'A = 1 নিয়মে 19-21-14 = ?', steps: ['19 = S, 21 = U, 14 = N', 'SUN'] }, types: ['decnum', 'decode'] },
    { name: 'নাম বদল (substitution)', identify: '"If water is called air, air is called …"', method: ['বাস্তব উত্তর বের করো', 'তার নতুন নাম খোঁজো'], trap: 'বাস্তব নামটাই উত্তর দেওয়া', ex: { q: "'cloud'-কে 'white', 'white'-কে 'rain' বললে দুধের রং?", steps: ['বাস্তব উত্তর: white', "'white'-কে বলা হয় 'rain'", "উত্তর 'rain'"] }, types: ['subst'] },
    { name: 'অক্ষর-প্রতীক টেবিল', identify: 'দুই-তিনটি শব্দ ও তাদের প্রতীক-code দেওয়া', method: ['অক্ষর ধরে টেবিল বানাও', 'নতুন শব্দ টেবিল থেকে লেখো'], ex: { q: 'TEAM = 2@5#, MATE = #52@ হলে MEAT = ?', steps: ['T2 E@ A5 M#', 'M# E@ A5 T2', '#@52'] }, types: ['mapcode'] },
    { name: 'ম্যাট্রিক্স কোডিং', identify: 'দুটি 5×5 অক্ষর-ম্যাট্রিক্স, অপশনে দুই অঙ্কের জোড়া', method: ['প্রতিটি জোড়া = সারি, কলাম', 'অপশনের আলাদা জোড়াগুলো যাচাই'], ex: { q: 'অপশন: 01, 57, 33 — 01 মানে?', steps: ['প্রথম অঙ্ক 0 = সারি 0, দ্বিতীয় 1 = কলাম 1', 'ম্যাট্রিক্স I-এর সেই ঘরের অক্ষর'] }, types: ['matrix'] },
    { name: 'বাক্য কোডিং (শব্দ ↔ code)', identify: "'pit na sa' means 'you are good' …", method: ['শব্দটি যে বাক্যগুলোতে আছে খোঁজো', 'সাধারণ code নাও', 'দুটি হলে অন্য বাক্য দিয়ে বাদ'], ex: { q: "'ka la ta' = 'tea is hot', 'ta pi ma' = 'hot and cold' → 'hot'?", steps: ["'hot' আছে দুটিতে", "সাধারণ code 'ta'"] }, types: ['sentence'] },
    { name: 'সংখ্যা-কোডেড বাক্য ও নতুন শব্দ', identify: "'246' means 'good sweet fruit' …; 'Which may represent X new?'", method: ['intersection দিয়ে digit', 'নতুন শব্দের code = অব্যবহৃত digit'], ex: { q: "'124' = 'big red ball', '346' = 'red hot tea' → 'red ink'?", steps: ["'red' = সাধারণ digit 4", "'ink' নতুন → 1, 2, 3, 6 ছাড়া অন্য digit", "যেমন '48'"] }, types: ['numsent'] },
    { name: 'এলোমেলো ক্রমে অক্ষর-কোড', identify: 'শব্দ → digit, কিন্তু "not in the same order"', method: ['প্রতিটি অক্ষরকে শব্দের মতো ধরো', 'কোন শব্দে আছে/নেই দিয়ে intersection'], ex: { q: 'TEAM → 3851, MEAN → 2581, TEN → 823, MEN → 128 (digit এলোমেলো) — A-র code?', steps: ['A আছে TEAM ও MEAN-এ → সাধারণ digit 8, 5, 1', 'A নেই TEN ও MEN-এ → সেখানকার 8, 2, 3, 1 বাদ', 'বাকি থাকে 5 → A = 5'] }, types: ['numsent'] },
    { name: 'শর্তসাপেক্ষ অক্ষর কোডিং (IBPS)', identify: 'অক্ষর-code টেবিল + "If the first letter is a vowel…" শর্ত', method: ['সরাসরি code লেখো', 'প্রথম/শেষের ধরন দেখো', 'খাটে এমন শর্ত প্রয়োগ'], shortcut: 'মাঝের code দিয়ে আগে অপশন বাদ', trap: 'কোনো শর্ত না খাটলেও একটি শর্ত জোর করে লাগানো', ex: { q: 'AKPR → ? (শর্ত: প্রথম vowel ও শেষ consonant → অদলবদল; A=4 K=% P=7 R=@)', steps: ['সরাসরি 4%7@', 'A vowel, R consonant → অদলবদল', '@%74'] }, types: ['bank'] },
    { name: 'শর্তসাপেক্ষ digit কোডিং', identify: 'digit → অক্ষর টেবিল + জোড়/বিজোড় শর্ত', method: ['সরাসরি code', 'প্রথম/শেষ digit জোড় না বিজোড়', 'শর্ত প্রয়োগ'], ex: { q: '3 = K, 5 = M, 8 = T; শর্ত: দুটোই বিজোড় → দুটিকেই Z। 385?', steps: ['সরাসরি KTM', '3 ও 5 বিজোড় → Z T Z', 'ZTZ'] }, types: ['bankdig'] },
    { name: 'নতুন ধাঁচ: অক্ষর + সংখ্যা + অক্ষর', identify: "'bank loan rate' = 'c4m m4o s4d' ধরনের ছোট code", method: ['code-এর সংখ্যা = অক্ষর সংখ্যা ধরে শব্দ মেলাও', 'অক্ষর দুটি শব্দের কোন অক্ষর থেকে এসেছে খোঁজো'], ex: { q: 'BANK → c4j হলে LOAN → ?', steps: ['B+1 = C, 4 অক্ষর, K−1 = J', 'L+1 = M, 4, N−1 = M', 'm4m'] }, types: ['newpat'] },
  ],
  mistakes: [
    'একটি অক্ষর দেখে নিয়ম ধরে নেওয়া — সব অক্ষরে যাচাই না করা।',
    'Z-এর পরে A-তে ফেরা (wrap) ভুলে যাওয়া।',
    'ডিকোডিং-এ নিয়ম আবার সামনের দিকে চালানো (−k-এর বদলে +k)।',
    'বাক্য কোডিং-এ code-এর স্থান দেখে উত্তর দেওয়া (code এলোমেলো থাকে)।',
    'নাম বদলে বাস্তব উত্তরটাই দেওয়া।',
    'শর্তসাপেক্ষ কোডিং-এ কোনো শর্ত না খাটলেও শর্ত লাগানো।',
    'position পাশাপাশি লেখা আর যোগফল গুলিয়ে ফেলা।',
    'নতুন শব্দের code হিসেবে পুরনো code বেছে নেওয়া।',
  ],
  revise: [
    'E5 J10 O15 T20 Y25 (EJOTY)',
    'Opposite: pos + pos = 27',
    'Shift: code = letter + k (wrap after Z)',
    'Reverse word first if code’s last letter ≈ word’s first letter',
    'Same letters, new order → position-change rule',
    'Different shifts → write the shift row (+1,+2,+3 / +k,−k)',
    'Number code: concatenated positions or sum (× 2, + n, × n, 27n − sum)',
    'Sentence code: intersection of the sentences containing the word',
    'New word code = an unused code',
    'Bank conditions look only at first & last letter type',
    'Decoding = inverse of the rule',
    'Substitution: answer with the new name',
  ],
};

const calcs = [
  {
    id: 'shift', name: 'অক্ষর shift কোডার', fields: [{ k: 'w', l: 'শব্দ', d: 'COLD', text: true }, { k: 'k', l: 'shift k (+/−)', d: 3 }],
    run: ({ w, k }) => {
      const s = String(w).toUpperCase().replace(/[^A-Z]/g, '');
      if (!s || !Number.isInteger(k)) return null;
      return { ans: sh(s, k), steps: [`প্রতিটি অক্ষর ${sg(k) || 0}`, mapStr(s, sh(s, k)), `উল্টো লিখলে: ${rev(sh(s, k))}; বিপরীত অক্ষরে: ${enc(s, opp)}`] };
    },
  },
  {
    id: 'find', name: 'দুই শব্দ থেকে নিয়ম খোঁজো', fields: [{ k: 'a', l: 'মূল শব্দ', d: 'PAPER', text: true }, { k: 'b', l: 'code', d: 'SFQBQ', text: true }],
    run: ({ a, b }) => {
      const x = String(a).toUpperCase().replace(/[^A-Z]/g, ''), y = String(b).toUpperCase().replace(/[^A-Z]/g, '');
      if (!x || x.length !== y.length) return null;
      const hit = POOL().filter((r) => r.f(x) === y);
      return { ans: hit.length ? hit.map((r) => r.bn).join(' / ') : 'পরিচিত নিয়ম মেলেনি', steps: [`সরাসরি shift: ${diffStr(x, y)}`, `উল্টো শব্দের সাথে shift: ${diffStr(rev(x), y)}`, hit.length ? `মিলেছে: ${hit[0].why(x)}` : 'টেবিল (অক্ষর → code) পদ্ধতি চেষ্টা করো'] };
    },
  },
  {
    id: 'sum', name: 'শব্দের position-মান', fields: [{ k: 'w', l: 'শব্দ', d: 'CAT', text: true }],
    run: ({ w }) => {
      const s = String(w).toUpperCase().replace(/[^A-Z]/g, '');
      if (!s) return null;
      return { ans: `যোগফল ${S(s)}, উল্টো যোগফল ${RS(s)}`, steps: [`position: ${s.split('').map((c) => c + pos(c)).join(' ')} → পাশাপাশি ${s.split('').map(pos).join('')}`, `যোগফল ${S(s)}; × 2 = ${2 * S(s)}; + n = ${S(s) + s.length}; × n = ${S(s) * s.length}`, `উল্টো (A = 26): ${s.split('').map(rpos).join(' + ')} = ${RS(s)}`] };
    },
  },
];

export default { id: 'coding', icon: '🔐', en: 'Coding–Decoding', bn: 'কোডিং-ডিকোডিং', color: '#7c3aed', types, lessons, notes, calcs };
