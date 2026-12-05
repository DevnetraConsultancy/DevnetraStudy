// Circular / square / rectangular table seating. Engine shared with linear.js.
import { ri, pick } from '../kit.js';
import {
  perms, cached, withFaces, CIR, buildPuzzle, ask, pickAtt, introList, introListBn, WN, WNB, cap, seeded, tableFig,
} from './linear.js';

const circBase = (n, mix) => cached(`cir${n}${mix ? 'm' : ''}`, () => {
  const L = perms(n).filter((p) => p[0] === 0).map((p) => ({ p })); // rotation fixed: first person in seat 0
  return mix ? withFaces(L, n) : L;
});
const squareBase = () => cached('sq8', () => perms(8).filter((p) => p[0] < 2).map((p) => ({ p }))); // 90° turns fixed
const rectBase = (n) => cached('rect' + n, () => perms(n).filter((p) => p[0] < n / 2).map((p) => ({ p }))); // 180° turn fixed

const FACE_INTRO = {
  in: { en: 'facing the centre', bn: 'কেন্দ্রের দিকে মুখ করে' },
  out: { en: 'facing outside (away from the centre)', bn: 'বাইরের দিকে (কেন্দ্রের উল্টো দিকে) মুখ করে' },
  mix: { en: '; some of them face the centre and some face outside', bn: '— কেউ কেন্দ্রমুখী, কেউ বাইরের দিকে মুখ করে —' },
};
function intro(Z, trick) {
  const n = Z.n, T = Z.T, l = introList(Z.nm), lb = introListBn(Z.nm);
  const at = Z.att ? { en: ` Each of them likes a different ${Z.att.en}: ${introList(Z.att.items)}.`, bn: ` প্রত্যেকে আলাদা ${Z.att.en} পছন্দ করে — ${introListBn(Z.att.items)}।` } : { en: '', bn: '' };
  let en, bn;
  if (T.shape === 'square') {
    const fe = T.mode === 'in' ? 'All of them face the centre.' : T.mode === 'cornerIn' ? 'Those sitting at the corners face the centre, while those sitting in the middle of the sides face outside.' : 'Those sitting at the corners face outside, while those sitting in the middle of the sides face the centre.';
    const fb = T.mode === 'in' ? 'সবাই কেন্দ্রমুখী।' : T.mode === 'cornerIn' ? 'কোণে বসা লোকেরা কেন্দ্রমুখী, বাহুর মাঝে বসা লোকেরা বাইরের দিকে মুখ করে।' : 'কোণে বসা লোকেরা বাইরের দিকে মুখ করে, বাহুর মাঝে বসা লোকেরা কেন্দ্রমুখী।';
    en = `Eight persons ${l} sit around a square table — four at the corners and four in the middle of the four sides (not necessarily in the same order). ${fe}`;
    bn = `আটজন — ${lb} — একটি বর্গাকার টেবিলের চারপাশে বসে: চারজন চার কোণে, চারজন চার বাহুর মাঝখানে (এই ক্রমে নয়)। ${fb}`;
  } else if (T.shape === 'rect') {
    const lay = n === 6 ? 'two on each of the longer sides and one at each of the shorter ends' : 'three on each of the longer sides and one at each of the shorter ends';
    const layb = n === 6 ? 'দুই লম্বা বাহুতে দুজন করে, দুই ছোট বাহুতে একজন করে' : 'দুই লম্বা বাহুতে তিনজন করে, দুই ছোট বাহুতে একজন করে';
    en = `${cap(WN[n])} persons ${l} sit around a rectangular table — ${lay} — all facing the centre (not necessarily in the same order).`;
    bn = `${WNB[n]}জন — ${lb} — একটি আয়তাকার টেবিলের চারপাশে কেন্দ্রমুখী হয়ে বসে: ${layb} (এই ক্রমে নয়)।`;
  } else {
    const f = FACE_INTRO[T.mode];
    en = T.mode === 'mix' ? `${cap(WN[n])} persons ${l} sit around a circular table at equal distances${f.en} (not necessarily in the same order).` : `${cap(WN[n])} persons ${l} sit around a circular table at equal distances ${f.en} (not necessarily in the same order).`;
    bn = `${WNB[n]}জন — ${lb} — একটি গোল টেবিলের চারপাশে সমান দূরত্বে ${f.bn} বসে আছে (এই ক্রমে নয়)।`;
  }
  return { en: en + at.en, bn: bn + at.bn, trick };
}

const TR_IN = 'কেন্দ্রমুখী হলে: ডান = anticlockwise, বাঁ = clockwise (মনে রাখো "ভিতরে মুখ → ঘড়ির উল্টো দিকে ডান")।';
const TR_OUT = 'বাইরেমুখী হলে সব উল্টো: ডান = clockwise, বাঁ = anticlockwise।';
const TR_MIX = 'মিশ্র দিকে প্রতিটা clue-এ শুধু রেফারেন্স ব্যক্তির মুখ দেখো: ভিতরমুখীর ডান anticlockwise, বাইরেমুখীর ডান clockwise।';
const TR_SQ = 'বর্গাকার টেবিলে কোণ (corner) আর বাহুর মাঝ পালাক্রমে আসে — কোণ, মাঝ, কোণ, মাঝ…; "X কোণে বসে" clue দিয়ে অর্ধেক আসন বাদ।';

function circQ(o) {
  for (let t = 0; t < 15; t++) {
    const shape = o.shape || 'circle', n = shape === 'square' ? 8 : o.n(), mode = o.mode();
    let T, base;
    if (shape === 'square') { T = CIR(8, mode, 'square'); base = squareBase(); }
    else if (shape === 'rect') { T = CIR(n, 'in', 'rect'); T.ends = n === 6 ? [2, 5] : [3, 7]; base = rectBase(n); }
    else { T = CIR(n, mode); base = circBase(n, mode === 'mix'); }
    const att = o.att ? pickAtt(n) : null;
    const Z = buildPuzzle({ T, n, base, mix: mode === 'mix', att, attK: n, maxClues: o.maxClues || 13 });
    if (!Z) continue;
    const q = ask(Z, intro(Z, o.trick), o.q);
    if (q) return o.raw ? { q, Z } : q;
  }
  throw new Error('circular: could not build');
}

const types = [
  { id: 'cr_centre', lvl: 1, bn: 'গোল টেবিল, সবাই কেন্দ্রমুখী', gen: () => circQ({ n: () => ri(5, 6), mode: () => 'in', q: ['kth', 'kth', 'nbrs', 'opp'], trick: TR_IN, maxClues: 9 }) },
  { id: 'cr_outside', lvl: 1, bn: 'গোল টেবিল, সবাই বাইরেমুখী', gen: () => circQ({ n: () => ri(5, 6), mode: () => 'out', q: ['kth', 'kth', 'nbrs'], trick: TR_OUT, maxClues: 9 }) },
  { id: 'cr_between', lvl: 1, bn: 'মাঝে কতজন / বিপরীতে কে / neighbour', gen: () => circQ({ n: () => ri(6, 7), mode: () => pick(['in', 'in', 'out']), q: ['betw', 'opp', 'nbrs', 'pair'], trick: 'গোল টেবিলে "মাঝে কতজন" দুই দিক দিয়ে আলাদা — প্রশ্নে কার কোন দিক থেকে গুনতে বলেছে দেখো; দুই দিকের যোগফল = n − 2।', maxClues: 11 }) },
  { id: 'cr_big', lvl: 2, bn: '৭-৮ জনের গোল টেবিল', gen: () => circQ({ n: () => ri(7, 8), mode: () => pick(['in', 'in', 'out']), q: ['kth', 'betw', 'nbrs', 'opp', 'pair'], trick: 'প্রথম বসা লোককে উপরে (12টার জায়গায়) বসাও — গোল টেবিলে ঘোরালেও বিন্যাস একই, তাই একজনকে স্থির ধরা যায়।', maxClues: 13 }) },
  { id: 'cr_colour', lvl: 2, bn: 'গোল টেবিল + পছন্দ', gen: () => circQ({ n: () => ri(5, 6), mode: () => pick(['in', 'out']), att: true, q: ['attr', 'attr', 'kth'], trick: 'বৃত্তের বাইরে নাম, ভিতরে পছন্দ লেখো — একই আসনের দুই তথ্য পাশাপাশি থাকে।', maxClues: 14 }) },
  { id: 'cr_mixed', lvl: 2, bn: 'কেউ কেন্দ্রমুখী, কেউ বাইরেমুখী', gen: () => circQ({ n: () => 6, mode: () => 'mix', q: ['kth', 'face', 'nbrs', 'betw'], trick: TR_MIX, maxClues: 13 }) },
  { id: 'cr_square', lvl: 2, bn: 'বর্গাকার টেবিল (কোণ ও বাহুর মাঝ)', gen: () => circQ({ shape: 'square', mode: () => 'in', q: ['kth', 'corner', 'opp', 'nbrs'], trick: TR_SQ, maxClues: 13 }) },
  { id: 'cr_odd', lvl: 2, bn: 'পাঁচটির চারটি একরকম (odd pair)', gen: () => circQ({ n: () => ri(7, 8), mode: () => pick(['in', 'out']), q: ['odd'], trick: 'প্রতিটি জোড়ায় দ্বিতীয়জন প্রথমজনের কোন দিকে কত ঘর লেখো — গোল টেবিলে একই জোড়া দুই দিক থেকে আলাদা গোনা হয়, তাই প্রশ্নের দিক মেনে চলো।', maxClues: 12 }) },
  { id: 'cr_true', lvl: 2, bn: 'কোন বিবৃতি সত্য', gen: () => circQ({ n: () => ri(6, 8), mode: () => pick(['in', 'out']), q: ['truth'], trick: 'প্রতিটি বিকল্প চূড়ান্ত বৃত্তে মিলিয়ে দেখো; "immediate neighbour" সবচেয়ে দ্রুত যাচাই হয়।', maxClues: 12 }) },
  { id: 'cr_rect', lvl: 3, bn: 'আয়তাকার টেবিল (লম্বা ও ছোট বাহু)', gen: () => circQ({ shape: 'rect', n: () => pick([6, 8]), mode: () => 'in', q: ['kth', 'betw', 'nbrs', 'truth'], trick: 'আয়তাকার টেবিলেও গোল টেবিলের মতো clockwise ক্রমে আসন গোনো; শুধু "ছোট বাহু" দুটো আসন আলাদা করে চিহ্নিত করো।', maxClues: 13 }) },
  { id: 'cr_sqmixed', lvl: 3, bn: 'বর্গ টেবিল: কোণে ভিতরমুখী, মাঝে বাইরেমুখী', gen: () => circQ({ shape: 'square', mode: () => pick(['cornerIn', 'cornerOut']), q: ['kth', 'corner', 'betw', 'truth'], trick: 'আগে ঠিক করো কে কোণে বসে — তাতেই তার মুখের দিক জানা যায়, তারপর সেই অনুযায়ী ডান-বাঁ।', maxClues: 14 }) },
  { id: 'cr_mixattr', lvl: 3, bn: 'মিশ্র দিক + পছন্দ', gen: () => circQ({ n: () => ri(5, 6), mode: () => 'mix', att: true, q: ['attr', 'kth', 'face', 'truth'], trick: TR_MIX, maxClues: 15 }) },
  { id: 'cr_swap', lvl: 3, bn: 'জায়গা বদল করলে কে কোথায়', gen: () => circQ({ n: () => ri(6, 8), mode: () => pick(['in', 'out']), q: ['swap'], trick: 'মূল বৃত্ত নিশ্চিত করে শুধু দুজনের নাম অদলবদল করো; তারপর নতুন বৃত্তে গোনো।', maxClues: 12 }) },
];

// ---------- deterministic examples ----------
const D = (seed, o) => seeded(seed, () => circQ({ ...o, raw: true }));
const e1 = D(5, { n: () => 6, mode: () => 'in', q: ['kth'], trick: TR_IN, maxClues: 9 });
const e2 = D(7, { n: () => 6, mode: () => 'out', q: ['kth'], trick: TR_OUT, maxClues: 9 });
const e3 = D(9, { n: () => 7, mode: () => 'in', q: ['betw'], trick: TR_IN, maxClues: 11 });
const e4 = D(13, { n: () => 8, mode: () => 'in', q: ['opp'], trick: TR_IN, maxClues: 12 });
const e5 = D(17, { n: () => 6, mode: () => 'in', att: true, q: ['attr'], trick: TR_IN, maxClues: 14 });
const e6 = D(19, { n: () => 6, mode: () => 'mix', q: ['face'], trick: TR_MIX, maxClues: 13 });
const e7 = D(29, { shape: 'square', mode: () => 'in', q: ['corner'], trick: TR_SQ, maxClues: 13 });
const e8 = D(31, { shape: 'square', mode: () => 'cornerIn', q: ['kth'], trick: TR_SQ, maxClues: 14 });
const e9 = D(43, { shape: 'rect', n: () => 8, mode: () => 'in', q: ['kth'], trick: TR_IN, maxClues: 13 });
const e10 = D(47, { n: () => 7, mode: () => 'in', q: ['odd'], trick: TR_IN, maxClues: 12 });
const e11 = D(59, { n: () => 7, mode: () => 'out', q: ['truth'], trick: TR_OUT, maxClues: 12 });
const e12 = D(61, { n: () => 6, mode: () => 'mix', att: true, q: ['attr'], trick: TR_MIX, maxClues: 15 });
const e13 = D(71, { n: () => 7, mode: () => 'in', q: ['swap'], trick: TR_IN, maxClues: 12 });
const e14 = D(73, { n: () => 8, mode: () => 'out', q: ['nbrs'], trick: TR_OUT, maxClues: 12 });
const e15 = D(89, { shape: 'rect', n: () => 6, mode: () => 'in', q: ['betw'], trick: TR_IN, maxClues: 12 });
const e16 = D(91, { shape: 'square', mode: () => 'cornerOut', q: ['betw'], trick: TR_SQ, maxClues: 14 });
const X = (r) => ({ q: `${r.q.bn} (বিকল্প: ${r.q.opts.join(' / ')})`, steps: r.q.steps, fig: tableFig(r.Z) });

const lessons = [
  {
    t: 'গোল টেবিল — একদম শুরু থেকে', lvl: 1, drill: ['cr_centre', 'cr_between'],
    points: [
      'প্রশ্নের চেহারা: কয়েকজন গোল টেবিলের চারপাশে সমান দূরত্বে বসে; clue মেনে কে কোথায় তা বের করতে হয়।',
      'গোল টেবিলে কোনো "প্রান্ত" নেই — তাই প্রথম লোককে যেকোনো আসনে (উপরে) বসিয়ে নিতে পারো।',
      'কেন্দ্রমুখী লোকের ডান হাত = anticlockwise দিক, বাঁ হাত = clockwise দিক।',
      'কেন কাজ করে: টেবিলের নিচের দিকে বসা লোক উপরের দিকে (কেন্দ্রে) তাকালে তার ডান হাত পূর্ব দিকে — বৃত্তে নিচ থেকে পূর্বে যাওয়া মানেই ঘড়ির কাঁটার উল্টো দিক।',
      'n জনের টেবিলে X-এর k-তম ডান = X থেকে ডান দিকে k ঘর; একই লোক X-এর (n − k)-তম বাঁ-ও।',
      'বিপরীত (opposite) শুধু জোড় n-এ: n/2 ঘর দূরে।',
    ],
    fig: tableFig(e1.Z),
    exs: [
      { q: 'ছয়জন A–F গোল টেবিলে কেন্দ্রমুখী। B, A-এর ঠিক ডানে। C, B-এর বিপরীতে। D, A-এর দ্বিতীয় ডানে। E, A-এর ঠিক বাঁয়ে। C-এর দ্বিতীয় বাঁয়ে কে?', steps: ['A-কে উপরে বসাও (আসন 0), clockwise আসন 0–5। কেন্দ্রমুখী → ডান = anticlockwise, বাঁ = clockwise।', 'B = A-এর ঠিক ডানে = anticlockwise 1 ঘর = আসন 5; C = B-এর বিপরীতে = 5 + 3 = আসন 2 (6 জনে বিপরীত = 3 ঘর)।', 'D = A-এর দ্বিতীয় ডানে = আসন 4; E = A-এর ঠিক বাঁয়ে = clockwise 1 ঘর = আসন 1; বাকি আসন 3-এ F।', 'C (আসন 2)-এর বাঁ = clockwise; দুই ঘর গেলে আসন 4 = D।', 'উত্তর: D (যাচাই: প্রতিটি clue বৃত্তে মিলছে)'] },
      X(e1),
    ],
  },
  {
    t: 'বাইরেমুখী টেবিল — কেন সব উল্টে যায়', lvl: 1, drill: ['cr_outside'],
    points: [
      'বাইরের দিকে মুখ করলে ডান হাত = clockwise, বাঁ হাত = anticlockwise।',
      'কেন কাজ করে: মুখ 180° ঘুরলে ডান-বাঁ অদলবদল হয়; কেন্দ্রমুখীর anticlockwise-ডান তখন clockwise-ডান হয়ে যায়।',
      'কৌশল: কাগজে সব নাম clockwise লেখো; প্রতিটা "ডান" clue-এ বাইরেমুখীর জন্য clockwise এগোও।',
      '"মাঝে কতজন" আর "বিপরীতে কে" মুখের দিকের উপর নির্ভর করে না — শুধু ডান/বাঁ নির্ভর করে।',
    ],
    exs: [X(e2), X(e14)],
  },
  {
    t: 'মাঝে কতজন, বিপরীত, neighbour', lvl: 2, drill: ['cr_between', 'cr_big'],
    points: [
      'গোল টেবিলে দুজনের মাঝে দুই দিক দিয়ে আলাদা সংখ্যক লোক থাকে; দুই দিকের যোগফল = n − 2।',
      'তাই পরীক্ষায় লেখা থাকে "X-এর ডান দিক থেকে গুনলে" — সেই দিকেই গোনো।',
      'X-এর দুই immediate neighbour = X-এর দুই পাশের আসন।',
      'কেন কাজ করে: বৃত্তে n টা আসন একটা বন্ধ চক্র; X আর Y বাদ দিলে বাকি n − 2 জন দুই ভাগে ভাগ হয়।',
    ],
    exs: [X(e3), X(e4)],
  },
  {
    t: 'গোল টেবিল + পছন্দ', lvl: 2, drill: ['cr_colour'],
    points: [
      'বৃত্তের বাইরে নাম, ভিতরে পছন্দ লেখো।',
      '"Mango-প্রেমী, B-এর ঠিক ডানে" → আসন জানা, নাম নয় — আসনটায় শুধু Mango লেখো।',
      '"X likes Y" ধরনের সরাসরি clue দুই স্তর জোড়ে; "না-পছন্দ" clue শেষে ছাঁকনি।',
      'কেন কাজ করে: প্রতিটা আসনের দুটো ঘর (নাম, পছন্দ) — যে clue যেটা জানায় সেটাই ভরাও, তাহলে অনুমান করতে হয় না।',
    ],
    exs: [X(e5)],
  },
  {
    t: 'মিশ্র দিক — কেউ ভিতরে, কেউ বাইরে', lvl: 2, drill: ['cr_mixed', 'cr_mixattr'],
    points: [
      'প্রত্যেকের পাশে তীর আঁকো: ভিতরের দিকে (কেন্দ্রমুখী) নাকি বাইরে।',
      'clue যার সাপেক্ষে বলা, শুধু তার তীর দেখে ডান-বাঁ ঠিক করো।',
      '"X-এর দুই neighbour বিপরীত দিকে মুখ করে", "কেবল তিনজন কেন্দ্রমুখী" — এগুলো তীর ঠিক করার clue।',
      'কেন কাজ করে: প্রতিটা relative clue শুধু রেফারেন্স ব্যক্তির শরীরের দিকে নির্ভর করে, অন্যের দিকে নয়।',
    ],
    exs: [X(e6), X(e12)],
  },
  {
    t: 'বর্গাকার ও আয়তাকার টেবিল', lvl: 2, drill: ['cr_square', 'cr_rect', 'cr_sqmixed'],
    points: [
      'বর্গাকার টেবিলে 8 আসন: কোণ, বাহুর মাঝ, কোণ, বাহুর মাঝ … পালাক্রমে (clockwise)।',
      'তাই কোণের লোকের দুই neighbour-ই বাহুর মাঝে বসে, আর উল্টোটাও সত্য।',
      'অনেক প্রশ্নে কোণের লোক কেন্দ্রমুখী, মাঝের লোক বাইরেমুখী (বা উল্টো) — আসন জানলেই দিক জানা।',
      'আয়তাকার টেবিল: লম্বা বাহুতে বেশি, ছোট বাহুতে কম লোক; clockwise ক্রমে গোল টেবিলের মতোই গোনা যায়।',
      'কেন কাজ করে: সব আকৃতির টেবিলই আসলে বন্ধ চক্র — শুধু কিছু আসনের বিশেষ নাম (কোণ, ছোট বাহু) থাকে, যা অতিরিক্ত clue হিসেবে কাজ করে।',
    ],
    exs: [X(e7), X(e8), X(e9)],
  },
  {
    t: 'Odd pair, সত্য বিবৃতি, জায়গা বদল', lvl: 3, drill: ['cr_odd', 'cr_true', 'cr_swap'],
    points: [
      'Odd pair: প্রতিটি "X–Y" জোড়ায় Y কোথায় (X-এর কোন দিকে কত ঘর) লেখো; চারটিতে একই নিয়ম।',
      'সত্য বিবৃতি: চূড়ান্ত বৃত্ত বানিয়ে প্রতিটি বিকল্প আলাদা যাচাই।',
      'জায়গা বদল: শুধু দুজনের নাম অদলবদল, তারপর নতুন বৃত্তে গোনো।',
      'কেন কাজ করে: একটাই বিন্যাস নিশ্চিত হলে প্রতিটি প্রশ্ন শুধু সেই ছবি পড়ার ব্যাপার।',
    ],
    exs: [X(e10), X(e11), X(e13)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['cr_big', 'cr_sqmixed', 'cr_mixattr', 'cr_odd'],
    points: [
      'প্রথম clue-এর লোককে উপরে বসাও — ঘোরালে একই বৃত্ত, তাই এক জায়গায় স্থির ধরা নিরাপদ।',
      'ভিতরমুখী: ডান = anticlockwise। মনে রাখার কৌশল: "ভিতরে ডান — ঘড়ির উল্টো"।',
      'k-তম ডান = (n − k)-তম বাঁ: 8 জনে 3rd right = 5th left — বড় সংখ্যা এলে ছোট দিকে গোনো।',
      'বর্গ টেবিলে "X কোণে" clue পেলেই আধা আসন বাদ; কোণ-মাঝ পালাক্রম মাথায় রাখো।',
      'Case দুটো হলে দুটো ছোট বৃত্ত পাশাপাশি আঁকো; negative clue দিয়ে একটায় ✗ দাও।',
      'কেন কাজ করে: বৃত্তে ঘূর্ণন বাদ দিলে সম্ভাব্য বিন্যাস (n − 1)! — 8 জনে 5040 — প্রথম clue-এই এর বেশিরভাগ বাদ যায়।',
    ],
    exs: [X(e16), X(e15)],
  },
];

const pat = (name, identify, method, r, types_, extra = {}) => ({ name, identify, method, ex: X(r), types: types_, ...extra });
const notes = {
  concept: [
    'Circular arrangement = বন্ধ চক্রে বসানো; কোনো প্রান্ত নেই।',
    'ঘোরালে একই বিন্যাস — তাই প্রথম লোককে যেকোনো আসনে স্থির ধরে নিতে পারো।',
    'কেন্দ্রমুখী: ডান = anticlockwise, বাঁ = clockwise।',
    'বাইরেমুখী: ডান = clockwise, বাঁ = anticlockwise।',
    'k-তম ডান = (n − k)-তম বাঁ।',
    'দুজনের মাঝে দুই দিকের লোকসংখ্যার যোগফল = n − 2।',
    'জোড় n-এ বিপরীত আসন = n/2 ঘর দূরে।',
    'বর্গ টেবিলে কোণ ও বাহুর মাঝ পালাক্রমে আসে।',
    'মিশ্র দিকে প্রতিটি clue-এ শুধু রেফারেন্স ব্যক্তির দিক গুরুত্বপূর্ণ।',
    'পছন্দ থাকলে প্রতিটি আসনে দুটো তথ্য: নাম ও পছন্দ।',
  ],
  patterns: [
    pat('কেন্দ্রমুখী: k-তম ডান/বাঁ', '"facing the centre … second to the right of"', ['একজনকে উপরে বসাও', 'ডান = anticlockwise', 'k ঘর গোনো'], e1, ['cr_centre'], { shortcut: 'Centre-facing: right = anticlockwise', trap: 'ডান-কে clockwise ধরে ফেলা।' }),
    pat('বাইরেমুখী', '"facing outside"', ['ডান = clockwise', 'বাকিটা একই'], e2, ['cr_outside'], { shortcut: 'Outside-facing: right = clockwise' }),
    pat('মাঝে কতজন (দিক উল্লেখ করে)', '"counted from the left of X"', ['X-এর ওই দিক clockwise না anticlockwise ঠিক করো', 'সেই দিকে Y পর্যন্ত ঘর − 1'], e3, ['cr_between'], { shortcut: 'one side + other side = n − 2' }),
    pat('বিপরীতে কে', '"sits opposite"', ['n/2 ঘর দূরে'], e4, ['cr_between', 'cr_big']),
    pat('Immediate neighbours', '"immediate neighbours of X"', ['X-এর দুই পাশের আসন'], e14, ['cr_outside', 'cr_big']),
    pat('গোল টেবিল + পছন্দ', '"likes a different colour"', ['নাম বাইরে, পছন্দ ভিতরে', 'সরাসরি clue দিয়ে জোড়া', 'না-পছন্দ শেষে'], e5, ['cr_colour']),
    pat('মিশ্র দিক', '"some face the centre and some face outside"', ['প্রত্যেকের তীর আঁকো', 'রেফারেন্স ব্যক্তির দিক দেখে গোনো'], e6, ['cr_mixed']),
    pat('মিশ্র দিক + পছন্দ', 'মিশ্র দিক আর পছন্দ একসাথে', ['আগে আসন ও দিক', 'তারপর পছন্দ'], e12, ['cr_mixattr']),
    pat('বর্গ টেবিল (সবাই কেন্দ্রমুখী)', '"square table … corners … middle of the sides"', ['কোণ-মাঝ পালাক্রম আঁকো', '"কোণে" clue দিয়ে আধা আসন বাদ'], e7, ['cr_square']),
    pat('বর্গ টেবিল: কোণে ভিতরমুখী, মাঝে বাইরেমুখী', '"those at the corners face the centre …"', ['আসন থেকে দিক', 'দিক থেকে ডান-বাঁ'], e8, ['cr_sqmixed'], { trap: 'মাঝের লোকের ডান clockwise — কোণের মতো ধরলে ভুল।' }),
    pat('বর্গ টেবিল: কোণে বাইরেমুখী', '"corners face outside"', ['উল্টো নিয়ম: কোণের ডান clockwise'], e16, ['cr_sqmixed']),
    pat('আয়তাকার টেবিল (8 জন)', '"rectangular table … three on each longer side"', ['clockwise আসন নম্বর', 'ছোট বাহুর দুটো আসন চিহ্নিত'], e9, ['cr_rect']),
    pat('আয়তাকার টেবিল (6 জন)', '"two on each longer side, one at each shorter end"', ['একই পদ্ধতি, 6 আসন'], e15, ['cr_rect']),
    pat('পাঁচটির চারটি একরকম', '"Four of the following five are alike"', ['প্রতিটি জোড়ার সম্পর্ক লেখো', 'আলাদাটা উত্তর'], e10, ['cr_odd']),
    pat('কোন বিবৃতি সত্য', '"Which of the following is true"', ['চূড়ান্ত বৃত্তে প্রতিটি বিকল্প যাচাই'], e11, ['cr_true']),
    pat('জায়গা বদল', '"If X and Y interchange their places"', ['শুধু দুজনকে অদলবদল', 'নতুন বৃত্তে উত্তর'], e13, ['cr_swap']),
  ],
  mistakes: [
    'কেন্দ্রমুখী লোকের ডান-কে clockwise ধরা।',
    'বাইরেমুখী টেবিলেও কেন্দ্রমুখীর নিয়ম চালিয়ে দেওয়া।',
    '"মাঝে কতজন" প্রশ্নে কোন দিক থেকে গুনতে হবে তা না দেখা।',
    'মিশ্র দিকে অন্য লোকের মুখের দিক দেখে ডান-বাঁ ঠিক করা।',
    'বর্গ টেবিলে কোণ-মাঝ পালাক্রম ভুলে যাওয়া।',
    'জায়গা বদলের পর পুরনো বৃত্ত থেকে উত্তর দেওয়া।',
  ],
  revise: [
    'Centre-facing: right = anticlockwise, left = clockwise',
    'Outside-facing: right = clockwise, left = anticlockwise',
    'k-th right = (n − k)-th left',
    'Between on both sides: a + b = n − 2',
    'Opposite (even n): n/2 seats away',
    'Square table: corner, middle, corner, middle … (clockwise)',
    'Rotation does not change a circular arrangement — fix one person first',
    'Possible arrangements of n around a table (one fixed) = (n − 1)!',
    'মিশ্র দিকে: শুধু রেফারেন্স ব্যক্তির মুখ দেখো',
  ],
};

export default {
  id: 'circular', icon: '⭕', en: 'Circular & Table Seating', bn: 'গোল/বর্গ/আয়ত টেবিলে বসা', color: '#9333ea',
  types, lessons, notes, calcs: [],
};
