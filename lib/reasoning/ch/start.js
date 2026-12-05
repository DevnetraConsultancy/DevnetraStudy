// "শুরু এখান থেকে" — the entry chapter of Reasoning: a beginner's map of the whole subject, the universal
// solving method, exam weightage, and a full-syllabus mixed practice / mock built from every other chapter.
import { pick } from '../../util.js';
import series from '../../chapters/series.js';
import clock from '../../chapters/clock.js';
import calendar from '../../chapters/calendar.js';
import letterseries from './letterseries.js';
import analogy from './analogy.js';
import classify from './classify.js';
import missingnum from './missingnum.js';
import wordseq from './wordseq.js';
import alphabet from './alphabet.js';
import coding from './coding.js';
import mathops from './mathops.js';
import arith from './arith.js';
import blood from './blood.js';
import direction from './direction.js';
import ranking from './ranking.js';
import linear from './linear.js';
import circular from './circular.js';
import puzzle from './puzzle.js';
import inputoutput from './inputoutput.js';
import inequality from './inequality.js';
import syllogism from './syllogism.js';
import venn from './venn.js';
import statements from './statements.js';
import critical from './critical.js';
import truth from './truth.js';
import situation from './situation.js';
import ds from './ds.js';
import figseries from './figseries.js';
import figanalogy from './figanalogy.js';
import figclass from './figclass.js';
import mirror from './mirror.js';
import paperfold from './paperfold.js';
import completion from './completion.js';
import counting from './counting.js';
import cubes from './cubes.js';
import dotsit from './dotsit.js';
import construct from './construct.js';

// [chapter, level used for this chapter's mixed type]
const VERBAL = [
  [series, 1], [letterseries, 1], [analogy, 1], [classify, 1], [missingnum, 2], [wordseq, 1], [alphabet, 1], [coding, 2], [mathops, 2], [arith, 2],
  [blood, 2], [direction, 1], [ranking, 1], [linear, 3], [circular, 3], [puzzle, 3], [inputoutput, 3], [inequality, 2], [syllogism, 3], [venn, 2],
  [statements, 2], [critical, 3], [truth, 2], [situation, 1], [ds, 3], [clock, 2], [calendar, 2],
];
const NONVERBAL = [[figseries, 2], [figanalogy, 2], [figclass, 2], [mirror, 1], [paperfold, 3], [completion, 2], [counting, 1], [cubes, 3], [dotsit, 3], [construct, 3]];
const tid = (c) => 'm_' + c.id;

const mixType = ([c, lvl]) => ({
  id: tid(c), lvl, bn: `${c.bn} — মিশ্র`,
  gen() {
    const t = pick(c.types);
    const q = t.gen();
    return { ...q, steps: [`অধ্যায়: ${c.bn} · ধরন: ${t.bn}`, ...q.steps] };
  },
});
const types = [...VERBAL, ...NONVERBAL].map(mixType);
const V = VERBAL.map(([c]) => tid(c)), NV = NONVERBAL.map(([c]) => tid(c));
const ids = (...cs) => cs.map(tid);

const lessons = [
  {
    t: 'রিজনিং আসলে কী পরীক্ষা করে', lvl: 1,
    points: [
      'রিজনিং মানে মুখস্থ নয় — দেওয়া তথ্য থেকে একটা নিয়ম (pattern) খুঁজে বের করা, তারপর সেই নিয়মটা নতুন জায়গায় প্রয়োগ করা।',
      'প্রায় প্রতিটা প্রশ্নের ভেতরে একটাই প্রশ্ন লুকিয়ে থাকে: "কোন নিয়মে এগুলো তৈরি হয়েছে?" নিয়ম পেলে উত্তর আপনিই বেরিয়ে আসে।',
      'কেন শেখা যায়: পরীক্ষার প্রশ্ন সীমিত কয়েকটা "পরিবার" (family) থেকে আসে — সিরিজ, কোডিং, সম্পর্ক, দিক, বিন্যাস, সিদ্ধান্ত, আর ছবির নিয়ম। প্রতিটা পরিবারের নিয়মের তালিকা ছোট, তাই অনুশীলনে দ্রুত চেনা যায়।',
      'দুই ভাগ: Verbal (শব্দ, অক্ষর, সংখ্যা, বাক্য দিয়ে) আর Non-verbal (শুধু ছবি দিয়ে)।',
      'এই অ্যাপে প্রতিটা অধ্যায়: 📖 শেখো (শূন্য থেকে) → 📝 নোটস (সব প্যাটার্ন) → 🎯 অনুশীলন → 🎮 খেলা → ⏱ কুইজ।',
      'এই অধ্যায়ের অনুশীলন/কুইজ পুরো সিলেবাস থেকে প্রশ্ন দেয় — এটাই তোমার মিশ্র মক টেস্ট।',
    ],
    exs: [{
      q: 'ধারা: 3, 6, 12, 24, ? — পরের সংখ্যা কত?',
      steps: ['প্রশ্নের পরিবার চেনো: সংখ্যা-ধারা (Number series)', 'নিয়ম খোঁজো: পাশাপাশি পদের অনুপাত দেখো — 6/3 = 2, 12/6 = 2, 24/12 = 2', 'নিয়ম: প্রতিটা পদ × 2', 'প্রয়োগ: 24 × 2 = 48', 'যাচাই: 3 → 6 → 12 → 24 → 48 সব জায়গায় × 2 মিলছে ✓'],
    }],
    drill: ids(series, analogy, classify, direction),
  },
  {
    t: 'Verbal রিজনিং-এর পুরো মানচিত্র', lvl: 1,
    points: [
      'সিরিজ ও সাদৃশ্য: সংখ্যা/অক্ষর ধারা, Analogy, Classification (বেমানান), হারানো সংখ্যা, শব্দের যৌক্তিক ক্রম।',
      'বর্ণ ও কোড: বর্ণমালা পরীক্ষা, শব্দ গঠন, কোডিং-ডিকোডিং, গাণিতিক চিহ্ন, পাটিগণিতিক যুক্তি।',
      'সম্পর্ক ও অবস্থান: রক্তের সম্পর্ক, দিক নির্ণয়, র‍্যাঙ্কিং/ক্রম।',
      'বিন্যাস ও পাজল: সারিতে বসা, গোল/বর্গ টেবিল, তলা-দিন-বাক্স পাজল, ইনপুট–আউটপুট।',
      'যুক্তি (Logic): অসমতা (Inequality), সিলোজিজম, ভেন চিত্র, Statement–Assumption/Conclusion, Argument, Course of Action, Cause–Effect, Decision Making, সত্যতা যাচাই, পরিস্থিতি-প্রতিক্রিয়া, Data Sufficiency।',
      'ঘড়ি ও ক্যালেন্ডার: কাঁটার কোণ, আয়নায় ঘড়ি, বিজোড় দিন পদ্ধতি।',
      'কেন এই ক্রমে পড়বে: আগের অধ্যায়ের দক্ষতা পরেরটায় লাগে — যেমন বর্ণমালার অবস্থান (A=1…Z=26) কোডিং ও সিরিজে লাগে; দিক নির্ণয়ের ছবি আঁকা বসার বিন্যাসে লাগে।',
    ],
    table: [['A=1 … Z=26', 'বর্ণের অবস্থান (EJOTY: E5 J10 O15 T20 Y25)'], ['Opposite letter', 'A↔Z, B↔Y … (দুটোর অবস্থানের যোগফল 27)'], ['Total in a row', 'বাঁ দিক থেকে + ডান দিক থেকে − 1'], ['Syllogism', 'সব সম্ভাব্য ভেন-চিত্রে সত্য হলেই "follows"']],
    exs: [{
      q: 'কোডে CAT = DBU হলে DOG = ?',
      steps: ['পরিবার: কোডিং (অক্ষর সরানো)', 'C→D, A→B, T→U: প্রতিটা অক্ষর +1', 'কেন কাজ করে: একই নিয়ম সব অক্ষরে প্রয়োগ হয়েছে, তাই নতুন শব্দেও প্রয়োগ হবে', 'D→E, O→P, G→H', 'উত্তর: EPH'],
    }],
    drill: ids(letterseries, coding, blood, alphabet, syllogism),
  },
  {
    t: 'Non-verbal রিজনিং-এর পুরো মানচিত্র', lvl: 1,
    points: [
      'ছবির প্রশ্নে শব্দ নেই, কিন্তু নিয়ম আছে — প্রতিটা ছবির উপাদান (element) আলাদা করে দেখো: আকার, সংখ্যা, অবস্থান, ঘোরা (rotation), ছায়া (shading)।',
      'চিত্র-ধারা, চিত্র-সাদৃশ্য, চিত্র-শ্রেণিবিভাগ: এক ছবি থেকে পরের ছবিতে কী বদলাল সেটাই নিয়ম।',
      'আয়না ও জলের প্রতিবিম্ব: আয়না (ডানে/বাঁয়ে) = বাঁ-ডান উল্টায়, উপর-নিচ একই; জল = উপর-নিচ উল্টায়।',
      'কাগজ ভাঁজ ও কাটা: খোলার সময় প্রতিটা ভাঁজ-রেখায় ফুটোর প্রতিফলন (reflection) হয় — তাই ফুটোর সংখ্যা প্রতি ভাঁজে দ্বিগুণ।',
      'লুকানো ছবি, ছবি সম্পূর্ণ করা, ফিগার ম্যাট্রিক্স, ত্রিভুজ/বর্গ গোনা, ঘনক ও পাশা, বিন্দু-পরিস্থিতি (Dot situation), বর্গ/ত্রিভুজ গঠন।',
      'কেন এক-এক করে দেখবে: একসাথে সব দেখলে চোখ বিভ্রান্ত হয়; একটা উপাদান ধরে অপশন বাদ দিলে দ্রুত এক উত্তরে পৌঁছানো যায়।',
    ],
    exs: [{
      q: 'একটা তীর প্রতি ধাপে 90° ঘড়ির কাঁটার দিকে ঘোরে: ↑, →, ↓, ? — পরেরটা কী?',
      steps: ['উপাদান: একটা তীর, বদলাচ্ছে শুধু দিক', '↑ → → → ↓: প্রতি ধাপে 90° clockwise', 'পরের ধাপ: ↓ থেকে 90° clockwise = ←', 'উত্তর: ← (বাঁ দিকে মুখ করা তীর)'],
    }],
    drill: ids(figseries, mirror, counting, figanalogy),
  },
  {
    t: 'যেকোনো প্রশ্ন সমাধানের ৫-ধাপ পদ্ধতি', lvl: 2,
    points: [
      '১) পরিবার চেনো — প্রশ্নের চেহারা দেখে বলো এটা কোন অধ্যায়ের (📝 নোটস ট্যাবে প্রতিটা অধ্যায়ের "চিনবে" লাইন আছে)।',
      '২) তথ্য সাজাও — ছবি, টেবিল বা চিহ্নে লেখো (পরিবার-গাছ, দিকের নকশা, বসার ছক, ভেন চিত্র)। কেন: মাথায় 5-6টা তথ্য একসাথে রাখা যায় না, কাগজে রাখলে ভুল কমে।',
      '৩) নিয়ম খোঁজো — সবচেয়ে সহজ নিয়ম আগে পরীক্ষা করো (পার্থক্য, অনুপাত, +1 সরানো, 90° ঘোরা), তারপর জটিলটা।',
      '৪) প্রয়োগ করো — একই নিয়ম প্রশ্নের অংশে প্রয়োগ করো।',
      '৫) যাচাই করো ও অপশন বাদ দাও — নিয়মটা সব দেওয়া পদে মিলছে কিনা দেখো; না মিললে নিয়মটা ভুল।',
      'বিন্যাস/পাজলে: নিশ্চিত তথ্য (fixed clue) আগে বসাও, শর্তসাপেক্ষ তথ্যে কেস (Case 1, Case 2) বানাও, নেতিবাচক তথ্য ("পাশে বসে না") শেষে কেস বাদ দিতে ব্যবহার করো।',
    ],
    exs: [{
      q: 'A, B-র পূর্বে; C, A-র উত্তরে। B থেকে C কোন দিকে?',
      steps: ['পরিবার: দিক নির্ণয়', 'ছবি আঁকো: B বিন্দু, তার পূর্বে A, A-র উত্তরে C', 'B থেকে C: পূর্বে + উত্তরে গেছে', 'উত্তর: উত্তর-পূর্ব (North-East)', 'যাচাই: C, B-র ডানদিকে ও উপরে ✓'],
    }],
    drill: ids(direction, ranking, linear, inequality),
  },
  {
    t: 'পরীক্ষাভিত্তিক গুরুত্ব ও সময় ভাগ', lvl: 2,
    points: [
      'SSC CGL Tier 1 ও CHSL Tier 1: General Intelligence & Reasoning — 25 প্রশ্ন, 50 নম্বর। Non-verbal (ছবি) প্রশ্ন বেশি আসে, তাই ছবির অধ্যায় বাদ দিও না।',
      'Railway NTPC / Group D: Reasoning ~30 প্রশ্ন — সিরিজ, কোডিং, সম্পর্ক, সিলোজিজম, ঘড়ি-ক্যালেন্ডার, আয়না বেশি।',
      'Bank PO / Clerk Prelims: Reasoning 35 প্রশ্ন — বসার বিন্যাস ও পাজল সবচেয়ে বেশি নম্বরের; তারপর অসমতা, সিলোজিজম, রক্তের সম্পর্ক, দিক, কোডিং।',
      'WBCS ও রাজ্য PSC: Mental ability অংশে সিরিজ, কোডিং, সম্পর্ক, দিক, সিলোজিজম, ঘড়ি-ক্যালেন্ডার।',
      'UPSC CSAT: সিদ্ধান্ত-ভিত্তিক যুক্তি (Statement, Assumption, Conclusion), Data sufficiency, পাজল, সিলোজিজম, ঘনক — বোঝার গভীরতা বেশি লাগে।',
      'সময়: সহজ প্রশ্ন (সিরিজ, অ্যানালজি, আয়না, গোনা) 20–30 সেকেন্ডে; বড় পাজল একবারে 4-5টা প্রশ্নের জন্য 4-5 মিনিট। কঠিন প্রশ্নে আটকে গেলে পরে ফিরে এসো।',
    ],
    exs: [{
      q: '25 প্রশ্নের রিজনিং অংশে 15 মিনিট সময়। গড়ে প্রতি প্রশ্নে কত সময়?',
      steps: ['15 মিনিট = 900 সেকেন্ড', '900 ÷ 25 = 36 সেকেন্ড', 'কৌশল: সহজ 15টা 20 সেকেন্ডে করলে বাঁচে 15 × 16 = 240 সেকেন্ড', 'সেই সময় কঠিন 10টায় খরচ করো: প্রতিটায় 36 + 24 = 60 সেকেন্ড'],
    }],
    drill: ids(mirror, counting, calendar, clock),
  },
  {
    t: '৩০ দিনের মাস্টার প্ল্যান', lvl: 2,
    points: [
      'দিন 1–7: সিরিজ, অক্ষর-ধারা, অ্যানালজি, শ্রেণিবিভাগ, বর্ণমালা, কোডিং — রোজ দুটো অধ্যায়: 📖 শেখো + 🎯 অনুশীলনে প্রতিটা ধরনে ⭐ (৫টা সঠিক, 70% নির্ভুল)।',
      'দিন 8–14: রক্তের সম্পর্ক, দিক, র‍্যাঙ্কিং, গাণিতিক চিহ্ন, ঘড়ি, ক্যালেন্ডার, পাটিগণিতিক যুক্তি।',
      'দিন 15–21: বসার বিন্যাস, পাজল, ইনপুট–আউটপুট, অসমতা, সিলোজিজম, ভেন, Data sufficiency।',
      'দিন 22–26: সব Non-verbal অধ্যায় — প্রতিটায় 🎮 বস ব্যাটল জেতা লক্ষ্য।',
      'দিন 27–30: Statement-ভিত্তিক অধ্যায় + এই অধ্যায়ের ⏱ কুইজ (পুরো সিলেবাস মিশ্র) রোজ ৩ বার; হোমের "দুর্বল জায়গা" ধরে আবার অনুশীলন।',
      'কেন কাজ করে: অল্প অল্প করে রোজ অনুশীলন (spaced practice) আর ভুল থেকে ফিরে দেখা (দুর্বল জায়গা) — এই দুটোই দ্রুত দক্ষতা বাড়ায়।',
    ],
    exs: [{
      q: 'একটা অধ্যায়ে 15টা ধরন। রোজ 5টা ধরনে ⭐ পেলে অধ্যায় শেষ হতে কত দিন?',
      steps: ['মোট ধরন = 15', 'রোজ ⭐ = 5টা', 'দিন = 15 ÷ 5 = 3', 'উত্তর: 3 দিন'],
    }],
    drill: ids(puzzle, syllogism, cubes, paperfold),
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3,
    points: [
      'অপশন থেকে উল্টো দিকে কাজ: সিরিজ, কোডিং, গাণিতিক চিহ্নে অপশন বসিয়ে দেখা প্রায়ই নিয়ম খোঁজার চেয়ে দ্রুত।',
      'একটা উপাদান ধরে বাদ দাও: ছবির প্রশ্নে প্রথমে শুধু সংখ্যা বা শুধু দিক মেলাও — 2-3টা অপশন সঙ্গে সঙ্গে বাদ।',
      'স্মৃতি-কৌশল: EJOTY (5,10,15,20,25), opposite pair-এর যোগফল 27, পাশার বিপরীত তল যোগফল 7 (standard die), 100 বছরে 5 বিজোড় দিন।',
      'বিন্যাসে "নিশ্চিত তথ্য আগে": এমন ক্লু খোঁজো যেটা একজনকে নির্দিষ্ট জায়গায় বসায় (প্রান্তে, মাঝখানে)।',
      'সিলোজিজমে: কোনো "No" বা "Some not" থাকলে "All" ধরনের উপসংহার প্রায়ই follow করে না — আগে সেটা পরীক্ষা করো।',
      'Statement প্রশ্নে: চরম শব্দ (only, always, all, never) থাকা অপশন সাধারণত দুর্বল — কেন: এক উদাহরণেই চরম দাবি ভাঙে।',
    ],
    exs: [{
      q: 'যদি "+" মানে "×", "×" মানে "−", "−" মানে "÷", "÷" মানে "+" হয়, তবে 6 + 4 × 18 − 3 ÷ 2 = ?',
      steps: ['চিহ্ন বদলাও: 6 × 4 − 18 ÷ 3 + 2', 'BODMAS: আগে ÷ ও ×: 6 × 4 = 24, 18 ÷ 3 = 6', '24 − 6 + 2 = 20', 'উত্তর: 20'],
    }],
    drill: ids(mathops, critical, ds, construct, dotsit),
  },
];

const notes = {
  concept: [
    'রিজনিং = তথ্য থেকে নিয়ম খোঁজা, তারপর সেই নিয়ম প্রয়োগ করা।',
    'প্রতিটা প্রশ্ন কোনো এক "পরিবারের" — পরিবার চিনলেই সেই অধ্যায়ের নিয়মের ছোট তালিকা থেকে খুঁজতে হয়।',
    'Verbal: শব্দ, অক্ষর, সংখ্যা ও বাক্য; Non-verbal: শুধু ছবি।',
    'সবসময় তথ্য কাগজে সাজাও: গাছ (সম্পর্ক), নকশা (দিক), ছক (বিন্যাস), ভেন (সিলোজিজম)।',
    'নিয়ম পেলে সব দেওয়া পদে যাচাই করো — একটা পদেও না মিললে নিয়ম ভুল।',
    'অপশন বাদ দেওয়া একটা পূর্ণ পদ্ধতি — 4টার 3টা বাদ গেলে বাকিটাই উত্তর।',
    'নিচের প্রতিটা প্যাটার্ন একটা অধ্যায়ের প্রবেশদ্বার: "চিনবে" দেখে অধ্যায় চেনো, তারপর সেই অধ্যায়ের নোটসে পুরো প্যাটার্ন তালিকা আছে।',
  ],
  patterns: [...VERBAL, ...NONVERBAL].map(([c]) => {
    const p = c.notes?.patterns?.[0];
    return {
      name: c.bn,
      identify: p?.identify || c.en,
      method: p?.method?.length ? p.method : ['এই অধ্যায়ের 📖 শেখো ট্যাব থেকে শুরু করো'],
      shortcut: p?.shortcut,
      trap: p?.trap,
      ex: p?.ex || { q: c.lessons[0].exs[0].q, steps: c.lessons[0].exs[0].steps },
      types: [tid(c)],
    };
  }),
  mistakes: [
    'প্রশ্ন পুরো না পড়ে উত্তর দেওয়া — বিশেষ করে "NOT", "except", "cannot" শব্দ চোখ এড়িয়ে যায়।',
    'একটা পদে নিয়ম মিললেই উত্তর ধরে নেওয়া — সব পদে যাচাই না করা।',
    'দিক ও বসার প্রশ্নে ছবি না এঁকে মাথায় করা।',
    'রক্তের সম্পর্কে লিঙ্গ (gender) নিশ্চিত না হয়েই "ভাই/বোন" ধরে নেওয়া।',
    'আয়না ও জলের প্রতিবিম্ব গুলিয়ে ফেলা।',
    'সিলোজিজমে নিজের সাধারণ জ্ঞান দিয়ে বিচার — শুধু দেওয়া বাক্যই সত্য ধরতে হয়।',
    'কঠিন একটা প্রশ্নে বেশি সময় দিয়ে সহজ প্রশ্ন ছেড়ে দেওয়া।',
  ],
  revise: [
    'A=1 … Z=26; EJOTY = 5, 10, 15, 20, 25; opposite letter: position sum = 27',
    'Total in row = Left rank + Right rank − 1',
    'Mirror (vertical) = left↔right; Water image = top↔bottom',
    'Standard die: opposite faces sum = 7',
    'Holes after unfolding = holes punched × 2^(number of folds)',
    'Odd days: 100 yrs = 5, 200 = 3, 300 = 1, 400 = 0',
    'Clock angle = |30H − 5.5M|',
    'Syllogism: "follows" only if true in every possible Venn diagram',
    'Painted cube n×n×n: 3 faces = 8, 2 faces = 12(n − 2), 1 face = 6(n − 2)², 0 face = (n − 2)³',
    'Puzzle: fixed clues first, cases for conditional clues, negative clues last',
  ],
};

export default { id: 'start', icon: '🚀', en: 'Start here · Full-syllabus mixed practice & mock', bn: 'শুরু এখান থেকে', color: '#0d9488', types, lessons, notes, calcs: [] };
