import { figq, cells, seg, ri, pick, shuffle } from '../kit.js';
import { R, RT, Skip, wrongs, EXF, rotC, mirXC, mirYC, desc, NB, R8, ASYM, SMALL, SMF, VSYM, HSYM } from './figseries.js';

// ---------- text cells (each letter is its own glyph element, so flips are exact) ----------
const txt = (s, y = 50) => {
  const n = s.length, sp = Math.min(13, 80 / n), size = Math.min(20, sp / 0.62);
  return [...s].map((c, i) => ({ k: 'g', c, x: 50 + (i - (n - 1) / 2) * sp, y, size, z: 2 }));
};
const flipH = (els) => els.map((e) => (e.k === 'g' ? { ...e, m: e.m ? 0 : 1, rot: -(e.rot || 0) } : e)); // each letter flipped in place
const flipV = (els) => els.map((e) => (e.k === 'g' ? { ...e, m: e.m ? 0 : 1, rot: 180 - (e.rot || 0) } : e));
const turn = (els) => els.map((e) => (e.k === 'g' ? { ...e, rot: (e.rot || 0) + 180 } : e));
const revPos = (els) => els.map((e) => ({ ...e, x: 100 - e.x })); // order reversed, letters NOT flipped
const vPos = (els) => els.map((e) => ({ ...e, y: 100 - e.y }));
const LINE = { r: seg([94, 8], [94, 92], { w: 2, dash: true, accent: true }), l: seg([6, 8], [6, 92], { w: 2, dash: true, accent: true }), b: seg([8, 90], [92, 90], { w: 2, dash: true, accent: true }), t: seg([8, 10], [92, 10], { w: 2, dash: true, accent: true }) };
const SIDE = { r: ['on the right', 'ডানে'], l: ['on the left', 'বাঁয়ে'], b: ['below', 'নিচে'], t: ['above', 'উপরে'] };
const symIn = (s, set) => [...new Set(s)].filter((c) => set.has(c));
const WORDS = ['REASON', 'PLANET', 'BRIGHT', 'SECURE', 'FLOWER', 'JUNGLE', 'KNIGHT', 'DRAGON', 'VELVET', 'GROUND', 'TRAVEL', 'SPRING', 'POCKET', 'FROZEN', 'BUCKET', 'PENCIL', 'CANDLE', 'GARDEN', 'MARKET', 'SILVER', 'WINTER', 'LEGEND', 'NATION', 'JUSTICE', 'FREEDOM', 'COUNTRY', 'PRESENT', 'KITCHEN', 'STRANGE', 'DISTANT', 'PICTURE', 'QUALITY', 'HOSTEL', 'BRANCH', 'FIGURE', 'RANKED', 'PUZZLE', 'ZEBRA', 'NORTH', 'SOUTH', 'BENGAL', 'KOLKATA', 'DELHI', 'GANGES', 'HIMALAYA', 'EXAMS', 'RIVERS', 'SCHOOL', 'TEACHER', 'STUDENT'];
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ', DIG = '23456789';
const rstr = (n) => { let s = ''; for (let i = 0; i < n; i++) s += Math.random() < 0.45 ? pick([...DIG]) : pick([...LET]); return /\d/.test(s) && /[A-Z]/.test(s) ? s : rstr(n); };

function textQ({ s, kind, side, en, bn, stepsExtra }) {
  const base = txt(s), right = kind === 'mir' ? mirXC(base) : mirYC(base);
  const wrong = kind === 'mir'
    ? [revPos(base), flipH(base), mirYC(base), rotC(base, 180), base, vPos(flipH(base))]
    : [flipV(revPos(base)), turn(base), mirXC(base), rotC(base, 180), base, vPos(flipH(base))];
  const rs = R(right), ws = wrongs(rs, wrong);
  const vs = symIn(s, VSYM), hs = symIn(s, HSYM);
  return figq({
    en, bn, problem: [R(base) + LINE[side]], right: rs, wrong: ws,
    steps: kind === 'mir'
      ? [
        `আয়না খাড়া, ${SIDE[side][1]}: প্রতিবিম্বে বাঁ-ডান উল্টে যায়, উপর-নিচ একই থাকে`,
        `তাই অক্ষরের ক্রম উল্টো হয় — শেষ অক্ষর "${s[s.length - 1]}" প্রতিবিম্বে সবার বাঁয়ে, আর প্রতিটি অক্ষর নিজেও উল্টো মুখী`,
        'কেন কাজ করে: আয়নার সবচেয়ে কাছের অক্ষরের প্রতিবিম্বও আয়নার সবচেয়ে কাছে থাকে; আয়না বাঁয়ে হোক বা ডানে, ছবি একই',
        vs.length ? `খাড়া-প্রতিসম অক্ষর (${vs.join(', ')}) উল্টেও একই দেখায় — বাকিগুলো উল্টো দেখাবে` : 'এই শব্দে কোনো খাড়া-প্রতিসম অক্ষর নেই — সবকটি উল্টো দেখাবে',
        ...(stepsExtra || []),
        'ফাঁদ: শুধু ক্রম উল্টানো (অক্ষর সোজা) বা শুধু অক্ষর উল্টানো (ক্রম একই) বা উপর-নিচ উল্টানো',
        'উত্তর {ans}',
      ]
      : [
        `জলের তল আড়াআড়ি, ${SIDE[side][1]}: জলছবিতে উপর-নিচ উল্টে যায়, বাঁ-ডান একই থাকে`,
        'তাই অক্ষরের ক্রম একই থাকে, প্রতিটি অক্ষর উল্টে মাথা নিচে যায়',
        'কেন কাজ করে: জলের তল থেকে যে অংশ দূরে, ছবিতেও তা দূরে — বাঁ-ডানের সঙ্গে জলের কোনো সম্পর্ক নেই',
        hs.length ? `আড়াআড়ি-প্রতিসম অক্ষর (${hs.join(', ')}) জলছবিতেও একই দেখায়` : 'এই লেখায় কোনো আড়াআড়ি-প্রতিসম অক্ষর নেই — সবকটি উল্টো দেখাবে',
        ...(stepsExtra || []),
        'ফাঁদ: 180° ঘোরানো (ক্রমও উল্টে যায়) বা আয়না-প্রতিবিম্ব',
        'উত্তর {ans}',
      ],
    trick: kind === 'mir' ? 'প্রথম ও শেষ অক্ষর দেখো: উত্তরে শেষ অক্ষরটি বাঁয়ে এবং উল্টো মুখী — এতেই 2–3টি বিকল্প বাদ।' : 'প্রথম অক্ষর বাঁয়েই থাকবে কিন্তু মাথা নিচে — এতে 180° ঘোরানো ও আয়না-প্রতিবিম্ব বাদ।',
  });
}
const g_word = RT(() => {
  const s = pick(WORDS), side = pick(['r', 'l']);
  return textQ({ s, kind: 'mir', side, en: `A mirror is placed vertically ${SIDE[side][0]} of the word "${s}". Which answer figure is its mirror image?`, bn: `"${s}" শব্দটির ${SIDE[side][1]} একটি খাড়া আয়না রাখা আছে। কোন উত্তর-চিত্রটি এর আয়না-প্রতিবিম্ব?` });
});
const g_water = RT(() => {
  const s = pick(WORDS), side = pick(['b', 'b', 't']);
  return textQ({ s, kind: 'wat', side, en: `Which answer figure is the water image of "${s}" (water surface ${SIDE[side][0]})?`, bn: `"${s}"-এর জলছবি (water image) কোনটি? (জলের তল ${SIDE[side][1]})` });
});
const g_num = RT(() => {
  const s = rstr(ri(5, 7)), side = pick(['r', 'l']);
  return textQ({ s, kind: 'mir', side, en: `Which is the mirror image of "${s}" when the mirror is held vertically ${SIDE[side][0]}?`, bn: `খাড়া আয়না ${SIDE[side][1]} রাখলে "${s}"-এর আয়না-প্রতিবিম্ব কোনটি?`, stepsExtra: ['সংখ্যাও অক্ষরের মতোই উল্টায়: 2, 3, 4, 5, 6, 7, 9 উল্টো দেখায়; 8 ও 0 একই থাকে'] });
});
const g_numw = RT(() => {
  const s = rstr(ri(5, 7)), side = pick(['b', 't']);
  return textQ({ s, kind: 'wat', side, en: `Find the water image of "${s}".`, bn: `"${s}"-এর জলছবি বের করো।`, stepsExtra: ['সংখ্যায়: 3, 8, 0 জলছবিতে একই; 6 ও 9 জলছবিতে একে অপরের মতো নয় — সাবধানে দেখো'] });
});

// ---------- letters that look the same ----------
const HWORDS = ['BOX', 'CODE', 'HIDE', 'DECK', 'KID', 'BED', 'ICE', 'COOK', 'BOOK', 'DICE', 'ECHO', 'HOOK', 'CHOICE', 'DOCK', 'BIKE', 'HIKE', 'COKE', 'EXCEED', 'DIODE', 'BEDECK', 'CHECK', 'KICKED', 'OBOE', 'CHIDE', 'EBB', 'ODD', 'HEED', 'DEED', 'BOXED', 'COBB'];
const OWORDS = ['BOAT', 'CAKE', 'DOOR', 'BLOCK', 'CHEST', 'DREAM', 'KNIFE', 'CLOUD', 'HORSE', 'BREAD', 'CHAIR', 'BRICK', 'DUCK', 'GOOD', 'BEAD', 'COIN', 'HELD', 'CODE', 'MOOD', 'TOTE'];
const VS = [...'AHIMOTUVWXY'], NS = [...'BCDEFGJKLNPQRSZ'];
const pal = (pool, n) => { const h = Array.from({ length: Math.ceil(n / 2) }, () => pick(pool)); return [...h, ...h.slice(0, Math.floor(n / 2)).reverse()].join(''); };
const sameM = (s) => R(mirXC(txt(s))) === R(txt(s));
const sameW = (s) => R(mirYC(txt(s))) === R(txt(s));
const g_symlet = RT(() => {
  const w = Math.random() < 0.5;
  let right, wr;
  if (w) {
    right = pick(HWORDS);
    wr = shuffle(OWORDS).filter((x) => !sameW(x)).slice(0, 3);
  } else {
    const n = ri(3, 5);
    right = pal(VS, n);
    wr = [pal([...NS, ...VS], n), shuffle(VS).slice(0, n).join(''), (() => { const a = [...pal(VS, n)]; a[0] = pick(NS); return a.join(''); })(), pal(VS, n).slice(1) + pick(NS)].filter((x) => !sameM(x));
  }
  if (!(w ? sameW(right) : sameM(right)) || wr.length < 3) throw new Skip('sym');
  const rs = R(txt(right)), ws = wrongs(rs, wr.map((x) => txt(x)));
  return figq({
    en: w ? `Which of the following words will look exactly the same in its water image? [options: ${[right, ...wr.slice(0, 3)].sort().join(', ')}]` : `Which letter group will look exactly the same in a vertical (plane) mirror? [options: ${[right, ...wr.slice(0, 3)].sort().join(', ')}]`,
    bn: w ? `কোন শব্দটি জলছবিতে হুবহু একই দেখাবে? [বিকল্প: ${[right, ...wr.slice(0, 3)].sort().join(', ')}]` : `কোন অক্ষর-গুচ্ছটি খাড়া আয়নায় হুবহু একই দেখাবে? [বিকল্প: ${[right, ...wr.slice(0, 3)].sort().join(', ')}]`,
    problem: [], noProblem: true, right: rs, wrong: ws,
    steps: w
      ? ['জলছবিতে অক্ষরের ক্রম একই থাকে, শুধু প্রতিটি অক্ষর উপর-নিচ উল্টায়', 'তাই শব্দ একই দেখাবে যদি প্রতিটি অক্ষর আড়াআড়ি-প্রতিসম হয়: B C D E H I K O X', 'কেন কাজ করে: যে অক্ষরের উপর-অর্ধেক আর নিচ-অর্ধেক একই, উল্টালে সেটা বদলায় না', `"${right}"-এর সব অক্ষর এই তালিকায়; বাকি শব্দে অন্তত একটি অক্ষর (যেমন A, R, T, N …) তালিকার বাইরে`, 'উত্তর {ans}']
      : ['আয়নায় ক্রম উল্টায় এবং প্রতিটি অক্ষর বাঁ-ডান উল্টায়', 'একই দেখাতে হলে দুটি শর্ত: (i) সব অক্ষর খাড়া-প্রতিসম (A H I M O T U V W X Y), (ii) গুচ্ছটি palindrome (উল্টো দিক থেকেও একই)', 'কেন কাজ করে: (i) অক্ষর উল্টে একই থাকে, (ii) ক্রম উল্টেও একই থাকে — দুটো একসাথে হলেই পুরোটা একই', `"${right}" দুই শর্তই মানে; বাকিগুলো কোনো একটি শর্ত ভাঙে`, 'উত্তর {ans}'],
    trick: w ? 'তালিকা মুখস্থ: B C D E H I K O X (water-symmetric)।' : 'আগে palindrome কিনা দেখো, তারপর সব অক্ষর A H I M O T U V W X Y কিনা।',
  });
});
const g_symboth = RT(() => {
  const n = ri(3, 5), right = pal([...'HIOX'], n);
  const c1 = pal([...'AMTUVWY'], n), c2 = shuffle([...'BCDEK']).slice(0, n).join(''), c3 = (() => { const a = [...pal([...'HIOX'], n)]; a[a.length - 1] = pick([...'AMTUVWYBCDEK']); return a.join(''); })(), c4 = pal([...'BCDEK'], n);
  const wr = [c1, c2, c3, c4].filter((x) => !(sameM(x) && sameW(x)));
  if (!(sameM(right) && sameW(right)) || wr.length < 3) throw new Skip('x');
  const rs = R(txt(right)), ws = wrongs(rs, wr.map((x) => txt(x)));
  const why = (x) => `${x}: ${sameM(x) ? 'আয়নায় একই' : 'আয়নায় বদলায়'}, ${sameW(x) ? 'জলছবিতে একই' : 'জলছবিতে বদলায়'}`;
  return figq({
    en: `Which letter group looks exactly the same both in a plane mirror and in water? [options: ${[right, ...wr.slice(0, 3)].sort().join(', ')}]`,
    bn: `কোন অক্ষর-গুচ্ছ আয়না ও জল — দুই প্রতিবিম্বেই হুবহু একই দেখায়? [বিকল্প: ${[right, ...wr.slice(0, 3)].sort().join(', ')}]`,
    problem: [], noProblem: true, right: rs, wrong: ws,
    steps: [
      'আয়নায় একই: সব অক্ষর A H I M O T U V W X Y এবং গুচ্ছটি palindrome',
      'জলে একই: সব অক্ষর B C D E H I K O X (ক্রম বদলায় না)',
      'দুটোতেই একই হতে হলে অক্ষর দুই তালিকাতেই থাকতে হবে: H, I, O, X — আর গুচ্ছ palindrome',
      'কেন কাজ করে: দুই শর্তের ছেদ (common part) নিলে তবেই দুই প্রতিবিম্বে অপরিবর্তিত',
      ...wr.slice(0, 3).map(why),
      'উত্তর {ans}',
    ],
    trick: 'H I O X — এই চারটি অক্ষর ছাড়া অন্য কিছু থাকলেই বাদ, তারপর palindrome পরীক্ষা।',
  });
});

// ---------- clocks ----------
const TICKS = Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180, big = i % 3 === 0, r0 = big ? 32 : 36; return { k: 'sg', a: [50 + r0 * Math.sin(a), 50 - r0 * Math.cos(a)], b: [50 + 41 * Math.sin(a), 50 - 41 * Math.cos(a)], w: big ? 3.5 : 2 }; });
const FACE = [{ k: 'circle', x: 50, y: 50, r: 44, w: 2.5 }, ...TICKS, { k: 'dot', x: 50, y: 50, r: 3.5, z: 3 }];
const clock = (hA, mA) => [...FACE, { k: 'hand', x: 50, y: 50, len: 22, w: 6, tip: 'none', rot: hA, z: 1 }, { k: 'hand', x: 50, y: 50, len: 35, w: 3, tip: 'none', rot: mA, z: 1 }];
const ang = (T) => [0.5 * T, 6 * (T % 60)]; // T minutes after 12:00
const tm = (T) => { T = ((T % 720) + 720) % 720; const h = Math.floor(T / 60), m = T % 60; return `${h === 0 ? 12 : h}:${String(m).padStart(2, '0')}`; };
const clockOK = (T) => { const [h, m] = ang(T); const d = Math.abs(((h - m) % 360) + 360) % 360; return Math.min(d, 360 - d) > 14; };
function clockQ(kind) {
  const T = ri(0, 143) * 5;
  if (!clockOK(T)) throw new Skip('overlap');
  const [h, m] = ang(T), C = clock(h, m);
  const sw = (els) => els.map((e) => (e.k === 'hand' ? { ...e, len: e.len === 22 ? 35 : 22, w: e.w === 6 ? 3 : 6 } : e));
  const mirT = 720 - T, watT = 1110 - T;
  if (kind === 'rev') {
    const img = mirXC(C);
    const rs = R(C), ws = wrongs(rs, [mirYC(img), rotC(img, 180), img, sw(C), sw(img)]);
    return figq({
      en: `The mirror image of a clock (mirror held vertically) is shown. Which answer figure shows the actual time? [image reads ${tm(mirT)}]`,
      bn: `একটি ঘড়ির আয়না-প্রতিবিম্ব (খাড়া আয়না) দেখানো হলো। কোন উত্তর-চিত্র আসল সময় দেখায়? [প্রতিবিম্বে সময় ${tm(mirT)}]`,
      problem: [R(img)], right: rs, wrong: ws,
      steps: [
        `প্রতিবিম্বে সময় পড়ো: ${tm(mirT)}`,
        'আয়নার প্রতিবিম্বের প্রতিবিম্ব = আসল জিনিস, তাই একই সূত্র উল্টো দিকেও খাটে: আসল সময় = 11:60 − প্রতিবিম্বের সময়',
        `11:60 − ${tm(mirT)} = ${tm(T)}`,
        'কেন কাজ করে: আয়না 12–6 রেখার দুই দিক অদলবদল করে; কাঁটা 12-এর ডানে যত কোণে, প্রতিবিম্বে বাঁয়ে তত কোণে — তাই দুই সময়ের যোগফল সবসময় 12:00',
        `যাচাই: ${tm(T)} + ${tm(mirT)} = 12:00 ✓`,
        'উত্তর {ans}',
      ],
      trick: 'সংক্ষেপে: আসল + প্রতিবিম্ব = 12:00 (মিনিট থাকলে 11:60 থেকে বিয়োগ)।',
    });
  }
  const right = kind === 'mir' ? mirXC(C) : mirYC(C);
  const rs = R(right), ws = wrongs(rs, [kind === 'mir' ? mirYC(C) : mirXC(C), rotC(C, 180), C, sw(right), rotC(C, 90)]);
  return figq({
    en: kind === 'mir' ? `A clock shows ${tm(T)}. Which answer figure is its mirror image (mirror held vertically)?` : `A clock shows ${tm(T)}. Which answer figure is its water image?`,
    bn: kind === 'mir' ? `একটি ঘড়িতে সময় ${tm(T)}। খাড়া আয়নায় এর প্রতিবিম্ব কোন উত্তর-চিত্র?` : `একটি ঘড়িতে সময় ${tm(T)}। এর জলছবি কোন উত্তর-চিত্র?`,
    problem: [R(C)], right: rs, wrong: ws,
    steps: kind === 'mir'
      ? [
        `আসল সময় ${tm(T)}`,
        `আয়নার সময় = 11:60 − ${tm(T)} = ${tm(mirT)}`,
        'কেন কাজ করে: খাড়া আয়নায় 12 ও 6 নিজের জায়গায় থাকে, 3 ↔ 9 অদলবদল হয়; কাঁটা 12 থেকে যত কোণ clockwise ছিল, প্রতিবিম্বে তত কোণ anticlockwise — তাই আসল + প্রতিবিম্ব = 12:00',
        `চিত্রে: মিনিটের (লম্বা) কাঁটা ${T % 60} মিনিটের দাগ থেকে ${(60 - (T % 60)) % 60} মিনিটের দাগে, ঘণ্টার কাঁটাও বাঁ-ডান উল্টে`,
        'ফাঁদ: জলছবি (12 ↔ 6 উল্টানো) বা 180° ঘোরানো ঘড়ি, বা কাঁটা অদলবদল',
        'উত্তর {ans}',
      ]
      : [
        `আসল সময় ${tm(T)}`,
        'জলছবিতে 3 ও 9 নিজের জায়গায় থাকে, 12 ↔ 6 অদলবদল হয়',
        `মিনিটের কাঁটা: ${T % 60} মিনিট → ${(90 - (T % 60)) % 60} মিনিটের দাগে (30 − m, ঋণাত্মক হলে + 60)`,
        `সূত্র: জলছবির সময় ≈ 18:30 − ${tm(T)} = ${tm(watT)} (ঘণ্টার কাঁটা দুই ঘণ্টার দাগের মাঝামাঝি পড়ে)`,
        'কেন কাজ করে: জলের তল আড়াআড়ি, তাই 3–9 রেখার উপর-নিচ অদলবদল হয়; কোণ 180° − θ হয়ে যায়',
        'উত্তর {ans}',
      ],
    trick: kind === 'mir' ? 'Mirror time = 11:60 − time; শুধু মিনিটের কাঁটা দেখেই প্রায় সব বিকল্প বাদ যায়।' : 'Water time ≈ 18:30 − time; মিনিটের কাঁটা 30 − m।',
  });
}
const g_clock = RT(() => clockQ('mir'));
const g_clockw = RT(() => clockQ('wat'));
const g_clockrev = RT(() => clockQ('rev'));

// ---------- figures ----------
const R8S = R8.map(([x, y]) => [50 + (x - 50) * 0.9, 50 + (y - 50) * 0.9]);
const compFig = (withText) => {
  const [p, q] = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2);
  const big = { k: pick(ASYM), x: 50, y: 50, r: 16, rot: 45 * ri(0, 7) };
  const els = [big, { ...SMF(pick(SMALL)), x: R8S[p][0], y: R8S[p][1], r: 8 }, { k: pick(['flag', 'L', 'arrow', 'moon']), x: R8S[q][0], y: R8S[q][1], r: 9, rot: 90 * ri(0, 3) }];
  if (withText) {
    const pf = shuffle([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i !== p && i !== q))[0];
    els[0] = { k: pick(['square', 'circle', 'hexagon', 'pentagon']), x: 50, y: 50, r: 16 };
    els.push({ k: 'g', c: pick([...'FGJKLNPQRSZ']), x: 50, y: 51, size: 17, z: 2 }, { k: 'g', c: pick([...'2345679']), x: R8S[pf][0], y: R8S[pf][1], size: 16, z: 2 });
  }
  return els;
};
function figMirQ(kind, withText) {
  const base = compFig(withText), side = kind === 'mir' ? pick(['r', 'l']) : pick(['b', 't']);
  const T = kind === 'mir' ? mirXC : mirYC, O = kind === 'mir' ? mirYC : mirXC;
  const right = T(base);
  const partial = right.map((e, i) => (i === 0 ? { ...base[0], x: right[0].x, y: right[0].y } : e));
  const textStay = withText ? T(base).map((e, i) => (e.k === 'g' ? { ...base[i], x: right[i].x, y: right[i].y } : e)) : null;
  const rs = R(right), ws = wrongs(rs, [...(textStay ? [textStay] : []), O(base), rotC(base, 180), partial, base, rotC(base, 90)]);
  if (R(base) === rs) throw new Skip('sym');
  return figq({
    en: `If a ${kind === 'mir' ? 'mirror is placed vertically' : 'water surface lies horizontally'} ${SIDE[side][0]} (dashed line), which answer figure is the correct image? [figure: ${desc(base)}]`,
    bn: `${kind === 'mir' ? 'খাড়া আয়না' : 'জলের তল'} ${SIDE[side][1]} (ড্যাশ রেখা) থাকলে সঠিক প্রতিবিম্ব কোন উত্তর-চিত্র? [চিত্র: ${desc(base)}]`,
    problem: [R(base) + LINE[side]], right: rs, wrong: ws,
    steps: [
      kind === 'mir' ? 'খাড়া আয়না: প্রতিটি অংশ বাঁ ↔ ডান সরে যায়, উচ্চতা একই থাকে' : 'জলের তল: প্রতিটি অংশ উপর ↔ নিচ সরে যায়, বাঁ-ডান একই থাকে',
      `ছোট ${NB[base[1].k]} প্রতিবিম্বে ${kind === 'mir' ? (base[1].x < 50 ? 'ডান' : 'বাঁ') : base[1].y < 50 ? 'নিচ' : 'উপর'} দিকে যাবে`,
      'প্রতিটি অসম অংশ (তীর, পতাকা, L, চাঁদ) নিজেও উল্টে যাবে — শুধু জায়গা বদলালে হবে না',
      withText ? 'অক্ষর ও সংখ্যাও উল্টো মুখী হবে (F, R, 7 … উল্টো দেখায়)' : 'কেন কাজ করে: প্রতিবিম্ব প্রতিটি বিন্দুকে আয়না-রেখা থেকে সমান দূরে উল্টো দিকে বসায় — অবস্থান আর মুখ দুটোই উল্টায়',
      'ফাঁদ: 180° ঘোরানো চিত্র, বা একটি অংশ না উল্টানো চিত্র',
      'উত্তর {ans}',
    ],
    trick: 'সবচেয়ে অসম অংশ বেছে নাও (পতাকা/তীর) — শুধু তার জায়গা আর মুখ মেলাও।',
  });
}
const g_fig = RT(() => figMirQ('mir', false));
const g_figw = RT(() => figMirQ('wat', false));
const g_fig3 = RT(() => figMirQ(pick(['mir', 'wat']), true));

// mirror image of the water image (= 180° rotation)
const g_mirwater = RT(() => {
  const useText = Math.random() < 0.5, s = useText ? pick(Math.random() < 0.5 ? WORDS : [rstr(5), rstr(6)]) : '';
  const base = useText ? txt(s) : compFig(false), right = rotC(base, 180);
  const wr = useText ? [mirXC(base), mirYC(base), turn(base), base, revPos(base)] : [mirXC(base), mirYC(base), base, rotC(base, 90), rotC(base, -90)];
  const rs = R(right), ws = wrongs(rs, wr);
  const first = pick([true, false]);
  return figq({
    en: `Which answer figure is the ${first ? 'mirror image of the water image' : 'water image of the mirror image'} of the given ${useText ? `text "${s}"` : 'figure'}?${useText ? '' : ` [figure: ${desc(base)}]`}`,
    bn: `প্রদত্ত ${useText ? `লেখা "${s}"` : 'চিত্র'}-এর ${first ? 'জলছবির আয়না-প্রতিবিম্ব' : 'আয়না-প্রতিবিম্বের জলছবি'} কোনটি?${useText ? '' : ` [চিত্র: ${desc(base)}]`}`,
    problem: [R(base)], right: rs, wrong: ws,
    steps: [
      first ? 'ধাপ 1: জলছবি — উপর-নিচ উল্টাও' : 'ধাপ 1: আয়না-প্রতিবিম্ব — বাঁ-ডান উল্টাও',
      first ? 'ধাপ 2: তার আয়না-প্রতিবিম্ব — বাঁ-ডান উল্টাও' : 'ধাপ 2: তার জলছবি — উপর-নিচ উল্টাও',
      'দুটো উল্টানো মিলে = 180° ঘোরানো (ক্রম যাই হোক, ফল একই)',
      'কেন কাজ করে: বাঁ-ডান আর উপর-নিচ দুটোই উল্টালে প্রতিটি বিন্দু কেন্দ্রের ঠিক উল্টো দিকে যায় — এটাই আধা পাক ঘোরা',
      useText ? 'তাই লেখার ক্রম উল্টো এবং প্রতিটি অক্ষর মাথা-নিচে (উল্টো করে ধরা কাগজের মতো)' : 'তাই চিত্রটিকে বইয়ের মতো উল্টো করে ধরলে যা দেখায় সেটাই উত্তর',
      'উত্তর {ans}',
    ],
    trick: 'Mirror + Water = 180° — খাতা উল্টো করে ধরার মতো ভাবো।',
  });
});

export const types = [
  { id: 'word', lvl: 1, bn: 'শব্দের আয়না-প্রতিবিম্ব', gen: g_word },
  { id: 'water', lvl: 1, bn: 'শব্দের জলছবি', gen: g_water },
  { id: 'num', lvl: 1, bn: 'অক্ষর-সংখ্যার আয়না-প্রতিবিম্ব', gen: g_num },
  { id: 'symlet', lvl: 1, bn: 'যে শব্দ/অক্ষর প্রতিবিম্বে একই দেখায়', gen: g_symlet },
  { id: 'numw', lvl: 2, bn: 'অক্ষর-সংখ্যার জলছবি', gen: g_numw },
  { id: 'clock', lvl: 2, bn: 'ঘড়ির আয়না-প্রতিবিম্ব', gen: g_clock },
  { id: 'clockw', lvl: 2, bn: 'ঘড়ির জলছবি', gen: g_clockw },
  { id: 'fig', lvl: 2, bn: 'চিত্রের আয়না-প্রতিবিম্ব', gen: g_fig },
  { id: 'figw', lvl: 2, bn: 'চিত্রের জলছবি', gen: g_figw },
  { id: 'mirwater', lvl: 3, bn: 'আয়না + জল (দুবার প্রতিবিম্ব)', gen: g_mirwater },
  { id: 'clockrev', lvl: 3, bn: 'প্রতিবিম্ব থেকে আসল সময়', gen: g_clockrev },
  { id: 'fig3', lvl: 3, bn: 'অক্ষর-সংখ্যা সহ যৌগিক চিত্র', gen: g_fig3 },
  { id: 'symboth', lvl: 3, bn: 'আয়না ও জল দুটোতেই একই', gen: g_symboth },
];

// ---------- lesson figures ----------
const demoWord = (() => {
  const b = txt('FIGURE');
  return cells([[{ body: R(b), cap: 'মূল' }, { body: R(mirXC(b)), cap: 'আয়না (mirror)' }, { body: R(mirYC(b)), cap: 'জল (water)' }, { body: R(rotC(b, 180)), cap: 'দুটোই = 180°' }]], 'The word FIGURE, its mirror image, water image and both');
})();
const demoClock = (() => {
  const T = 260, [h, m] = ang(T), C = clock(h, m);
  return cells([[{ body: R(C), cap: '4:20' }, { body: R(mirXC(C)), cap: 'আয়না 7:40' }, { body: R(mirYC(C)), cap: 'জল ≈ 2:10' }]], 'A clock at 4:20 with its mirror image and water image');
})();
const demoLet = cells([[{ body: R(txt('AHIMOTUVWXY'.slice(0, 6))), cap: 'আয়নায় একই' }, { body: R(txt('TUVWXY')), cap: 'আয়নায় একই' }, { body: R(txt('BCDEK')), cap: 'জলে একই' }, { body: R(txt('HIOX')), cap: 'দুটোতেই' }]], 'Letters that look the same in mirror, in water, and in both');

export const lessons = [
  {
    t: 'আয়না ও জল-প্রতিবিম্ব কী? (একদম শুরু থেকে)', lvl: 1, drill: ['word', 'water'], fig: demoWord,
    points: [
      'আয়না-প্রতিবিম্ব (mirror image): খাড়া আয়নায় যা দেখা যায় — বাঁ আর ডান অদলবদল হয়, উপর-নিচ একই থাকে। আয়না বাঁয়ে বা ডানে যেখানেই থাকুক, ছবি একই।',
      'জলছবি (water image): জলে যা দেখা যায় — উপর আর নিচ অদলবদল হয়, বাঁ-ডান একই থাকে।',
      'কেন কাজ করে: প্রতিবিম্বে প্রতিটি বিন্দু আয়না-রেখা থেকে ঠিক সমান দূরে, রেখার উল্টো দিকে যায় — তাই রেখার সমান্তরাল দিকটা বদলায় না, লম্ব দিকটা উল্টে যায়।',
      'শব্দের আয়না-প্রতিবিম্ব: অক্ষরের ক্রম উল্টো + প্রতিটি অক্ষর উল্টো মুখী। জলছবি: ক্রম একই + প্রতিটি অক্ষর মাথা-নিচে।',
      'ছোট উদাহরণ: "CAT"-এর আয়না-প্রতিবিম্বে বাঁ থেকে প্রথমে উল্টো T (একই দেখায়), তারপর A (একই), শেষে উল্টো C।',
      'নিজে পরীক্ষা: কাগজে লিখে আলোর দিকে উল্টো দিক থেকে দেখো = আয়না; কাগজ উপর-নিচ উল্টে পেছন থেকে দেখো = জল।',
    ],
    exs: [EXF(g_word, 601), EXF(g_water, 602)],
  },
  {
    t: 'অক্ষর-সংখ্যার লেখা (Letter–number strings)', lvl: 1, drill: ['num', 'numw'],
    points: [
      'ধাপ 1: ক্রম ঠিক করো — আয়নায় উল্টো, জলে একই।',
      'ধাপ 2: প্রতিটি অক্ষর/সংখ্যা আলাদা করে উল্টাও — আয়নায় বাঁ-ডান, জলে উপর-নিচ।',
      'ধাপ 3: প্রতিসম অক্ষর চিনে রাখো — তারা উল্টেও একই, তাই বিকল্প বাদ দিতে কাজে লাগে না; অসম অক্ষর (F, G, J, L, N, P, Q, R, S, Z, 2–7, 9) দিয়ে বাদ দাও।',
      'কেন কাজ করে: বিকল্পগুলো সাধারণত শুধু একটা ধাপ ভুল করে (ক্রম বা অক্ষর) — অসম অক্ষরেই সেই ভুল ধরা পড়ে।',
    ],
    exs: [EXF(g_num, 611), EXF(g_numw, 612)],
  },
  {
    t: 'যে অক্ষর প্রতিবিম্বে একই দেখায়', lvl: 1, drill: ['symlet', 'symboth'], fig: demoLet,
    table: [['আয়নায় একই (vertical symmetry)', 'A H I M O T U V W X Y'], ['জলে একই (horizontal symmetry)', 'B C D E H I K O X'], ['দুটোতেই একই', 'H I O X'], ['সংখ্যা: আয়নায় একই', '0 8'], ['সংখ্যা: জলে একই', '0 3 8']],
    points: [
      'অক্ষর আয়নায় একই দেখায় যদি তার বাঁ-অর্ধেক আর ডান-অর্ধেক একই (খাড়া প্রতিসাম্য)।',
      'অক্ষর জলে একই দেখায় যদি তার উপর-অর্ধেক আর নিচ-অর্ধেক একই (আড়াআড়ি প্রতিসাম্য)।',
      'পুরো শব্দ আয়নায় একই: সব অক্ষর খাড়া-প্রতিসম এবং শব্দটা palindrome (যেমন MOM, WOW, TOOT)।',
      'পুরো শব্দ জলে একই: সব অক্ষর আড়াআড়ি-প্রতিসম — ক্রম লাগে না (যেমন BOX, CODE, DECK)।',
      'কেন কাজ করে: আয়না ক্রমও উল্টায় তাই palindrome লাগে; জল ক্রম উল্টায় না তাই লাগে না।',
      'মনে রাখার কৌশল: "MOTHER-এর ঘরের TV" — M, O, T, H, … ; জলের জন্য "BOX-এ DICE, HOOK"।',
    ],
    exs: [EXF(g_symlet, 621), EXF(g_symboth, 622)],
  },
  {
    t: 'ঘড়ির আয়না-প্রতিবিম্ব ও জলছবি', lvl: 2, drill: ['clock', 'clockw', 'clockrev'], fig: demoClock,
    formula: ['Mirror time = 11:60 − actual time (12:00 − time)', 'Actual time = 11:60 − mirror time', 'Water time ≈ 18:30 − actual time', 'If result > 12, subtract 12'],
    points: [
      'খাড়া আয়নায় ঘড়ির 12 ও 6 জায়গায় থাকে, 3 ↔ 9, 2 ↔ 10, 1 ↔ 11 অদলবদল হয়।',
      'তাই আসল সময় + প্রতিবিম্বের সময় = 12:00 ⇒ প্রতিবিম্ব = 11:60 − আসল (মিনিট থাকলে 11:60 থেকে বিয়োগ সহজ)।',
      'কেন কাজ করে: কাঁটা 12 থেকে θ কোণ clockwise থাকলে প্রতিবিম্বে θ কোণ anticlockwise = (360° − θ) clockwise — অর্থাৎ 12 ঘণ্টা থেকে বাকি সময়।',
      'জলছবিতে 3 ও 9 জায়গায় থাকে, 12 ↔ 6 অদলবদল হয়; মিনিট m → 30 − m (ঋণাত্মক হলে + 60); সময় ≈ 18:30 − আসল।',
      'প্রতিবিম্ব থেকে আসল সময়: একই সূত্র (আয়নার আয়না = আসল)।',
      'যাচাই: 4:20 → আয়নায় 7:40 (4:20 + 7:40 = 12:00 ✓)।',
    ],
    exs: [EXF(g_clock, 631), EXF(g_clockrev, 632)],
  },
  {
    t: 'চিত্রের প্রতিবিম্ব', lvl: 2, drill: ['fig', 'figw', 'fig3'],
    points: [
      'ধাপ 1: আয়না-রেখা কোথায় দেখো (ড্যাশ রেখা MN) — খাড়া হলে বাঁ-ডান, আড়াআড়ি হলে উপর-নিচ উল্টাবে।',
      'ধাপ 2: প্রতিটি অংশের অবস্থান উল্টাও (রেখার কাছের অংশ কাছেই থাকে)।',
      'ধাপ 3: প্রতিটি অসম অংশের মুখও উল্টাও — তীর ডানে মুখ করা থাকলে আয়নায় বাঁয়ে।',
      'কেন কাজ করে: প্রতিবিম্ব পুরো চিত্রের প্রতিটি বিন্দুতে একই নিয়ম খাটায় — অবস্থান আর মুখ আলাদা কিছু নয়।',
      'ফাঁদ: অংশগুলো ঠিক জায়গায় কিন্তু একটি অংশ উল্টানো হয়নি; বা 180° ঘোরানো চিত্র।',
    ],
    exs: [EXF(g_fig, 641), EXF(g_figw, 642)],
  },
  {
    t: 'দুবার প্রতিবিম্ব: আয়না + জল', lvl: 3, drill: ['mirwater'],
    formula: ['Mirror image of mirror image = original', 'Water image of water image = original', 'Mirror + Water (any order) = 180° rotation'],
    points: [
      'একই আয়নায় দুবার প্রতিবিম্ব = আসল জিনিস।',
      'আয়না তারপর জল (বা জল তারপর আয়না) = 180° ঘোরানো — খাতা উল্টো করে ধরলে যেমন দেখায়।',
      'কেন কাজ করে: বাঁ-ডান উল্টানো আর উপর-নিচ উল্টানো একসাথে মানে প্রতিটি বিন্দু কেন্দ্রের উল্টো দিকে — এটাই আধা পাক ঘোরা।',
      'লেখায়: ক্রম উল্টো এবং প্রতিটি অক্ষর মাথা-নিচে; H, I, N, O, S, X, Z, 0, 8 আধা পাক ঘুরেও একই দেখায়।',
    ],
    exs: [EXF(g_mirwater, 651)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['word', 'clock', 'fig', 'fig3', 'mirwater'],
    points: [
      'আয়না: শুধু প্রথম ও শেষ অক্ষর দেখো — উত্তরে শেষ অক্ষর বাঁয়ে ও উল্টো মুখী।',
      'জল: প্রথম অক্ষর বাঁয়েই কিন্তু মাথা-নিচে।',
      'অসম অক্ষর/অংশ বেছে নাও (F, R, J, পতাকা, তীর) — প্রতিসম অক্ষর দিয়ে কিছু বোঝা যায় না।',
      'ঘড়ি: 11:60 − সময়; শুধু মিনিটের কাঁটা দেখেই বেশিরভাগ বিকল্প বাদ।',
      'কেন কাজ করে: ভুল বিকল্পগুলো সাধারণত একটা নির্দিষ্ট ভুল (ক্রম, মুখ, ভুল অক্ষ, 180°) — একটি অসম অংশেই সেটা ধরা পড়ে।',
      'যাচাই: উত্তর-চিত্রটি আবার একই আয়নায় উল্টালে প্রশ্ন-চিত্র ফিরে আসে কিনা।',
    ],
    exs: [EXF(g_fig3, 661), EXF(g_clockw, 662)],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, types, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
export const notes = {
  concept: [
    'আয়না-প্রতিবিম্ব: বাঁ ↔ ডান, উপর-নিচ একই; আয়না বাঁয়ে বা ডানে — ছবি একই।',
    'জলছবি: উপর ↔ নিচ, বাঁ-ডান একই; জল নিচে বা উপরে — ছবি একই।',
    'শব্দ আয়নায়: ক্রম উল্টো + প্রতিটি অক্ষর বাঁ-ডান উল্টো।',
    'শব্দ জলে: ক্রম একই + প্রতিটি অক্ষর উপর-নিচ উল্টো।',
    'আয়নায় একই অক্ষর: A H I M O T U V W X Y; জলে একই: B C D E H I K O X; দুটোতেই: H I O X।',
    'ঘড়ি: mirror = 11:60 − t; water ≈ 18:30 − t।',
    'আয়না + জল = 180° ঘোরা; একই আয়নায় দুবার = আসল।',
    'চিত্রে অবস্থান ও মুখ দুটোই উল্টায়।',
  ],
  patterns: [
    P('শব্দের আয়না-প্রতিবিম্ব', 'দেখলেই বুঝবে: শব্দের ডানে/বাঁয়ে খাড়া রেখা MN।', ['ক্রম উল্টাও', 'প্রতিটি অক্ষর বাঁ-ডান উল্টাও'], EXF(g_word, 701), ['word'], 'শেষ অক্ষর বাঁয়ে ও উল্টো', 'শুধু ক্রম উল্টানো বিকল্প'),
    P('শব্দের জলছবি', 'দেখলেই বুঝবে: শব্দের নিচে আড়াআড়ি রেখা / "water image"।', ['ক্রম রাখো', 'প্রতিটি অক্ষর মাথা-নিচে'], EXF(g_water, 702), ['water'], undefined, '180° ঘোরানো বিকল্প'),
    P('অক্ষর-সংখ্যার আয়না-প্রতিবিম্ব', 'দেখলেই বুঝবে: অক্ষর ও সংখ্যা মেশানো কোড।', ['ক্রম উল্টাও', 'অসম অক্ষর-সংখ্যা মিলিয়ে বাদ'], EXF(g_num, 703), ['num']),
    P('অক্ষর-সংখ্যার জলছবি', 'দেখলেই বুঝবে: কোডের water image।', ['ক্রম একই', 'প্রতিটি মাথা-নিচে'], EXF(g_numw, 704), ['numw']),
    P('জলে একই শব্দ', 'দেখলেই বুঝবে: "which word looks the same in water"।', ['প্রতিটি অক্ষর B C D E H I K O X কিনা দেখো'], EXF(g_symlet, 705), ['symlet']),
    P('আয়নায় একই অক্ষর-গুচ্ছ', 'দেখলেই বুঝবে: "looks the same in mirror"।', ['palindrome কিনা', 'সব অক্ষর A H I M O T U V W X Y কিনা'], EXF(g_symlet, 706), ['symlet']),
    P('দুটোতেই একই', 'দেখলেই বুঝবে: "both mirror and water"।', ['অক্ষর শুধু H I O X', 'palindrome'], EXF(g_symboth, 707), ['symboth']),
    P('ঘড়ির আয়না-সময়', 'দেখলেই বুঝবে: ঘড়ির ছবি/সময় + mirror।', ['11:60 − t', 'ফল > 12 হলে − 12'], EXF(g_clock, 708), ['clock'], 'Mirror = 11:60 − t'),
    P('ঘড়ির জলছবি', 'দেখলেই বুঝবে: ঘড়ি + water image।', ['মিনিট: 30 − m', 'সময় ≈ 18:30 − t'], EXF(g_clockw, 709), ['clockw'], 'Water ≈ 18:30 − t'),
    P('প্রতিবিম্ব থেকে আসল সময়', 'দেখলেই বুঝবে: "the mirror image shows …, what is the actual time?"', ['একই সূত্র: 11:60 − প্রতিবিম্ব'], EXF(g_clockrev, 710), ['clockrev'], undefined, 'প্রতিবিম্বের সময়কেই উত্তর ধরা'),
    P('চিত্রের আয়না-প্রতিবিম্ব (MN খাড়া)', 'দেখলেই বুঝবে: চিত্রের পাশে খাড়া ড্যাশ রেখা।', ['অবস্থান বাঁ-ডান উল্টাও', 'প্রতিটি অসম অংশের মুখ উল্টাও'], EXF(g_fig, 711), ['fig']),
    P('চিত্রের জলছবি (MN আড়াআড়ি)', 'দেখলেই বুঝবে: চিত্রের নিচে আড়াআড়ি রেখা।', ['অবস্থান উপর-নিচ উল্টাও', 'মুখ উল্টাও'], EXF(g_figw, 712), ['figw']),
    P('অক্ষর সহ চিত্র', 'দেখলেই বুঝবে: চিত্রের ভেতরে অক্ষর/সংখ্যা।', ['আকারের অবস্থান উল্টাও', 'অক্ষরও উল্টো মুখী করো'], EXF(g_fig3, 713), ['fig3'], undefined, 'অক্ষর সোজা রেখে দেওয়া'),
    P('আয়না + জল', 'দেখলেই বুঝবে: "mirror image of the water image"।', ['180° ঘোরাও'], EXF(g_mirwater, 714), ['mirwater'], 'Mirror + Water = 180°'),
    P('আয়না বাঁয়ে বনাম ডানে', 'দেখলেই বুঝবে: MN রেখা চিত্রের বাঁ পাশে।', ['আয়না যেদিকেই থাকুক, খাড়া হলে প্রতিবিম্ব একই'], EXF(g_word, 715), ['word', 'fig'], undefined, 'বাঁ-আয়নার জন্য আলাদা উত্তর খোঁজা'),
    P('মূল লেখা থেকে প্রতিবিম্ব নয়, প্রতিবিম্ব থেকে মূল', 'দেখলেই বুঝবে: প্রতিবিম্ব দেওয়া, আসল চাওয়া।', ['আবার একই প্রতিবিম্ব নাও — দুবার প্রতিবিম্ব = আসল'], EXF(g_clockrev, 716), ['clockrev', 'word']),
  ],
  mistakes: [
    'আয়নায় শুধু অক্ষরের ক্রম উল্টানো, অক্ষর নিজে না উল্টানো।',
    'জলছবিতে ক্রম উল্টে ফেলা।',
    'আয়না বাঁয়ে থাকলে উত্তর আলাদা ভাবা।',
    'ঘড়িতে 12:00 − t-এর জায়গায় 12:60 − t লেখা।',
    'Mirror + water-কে আসল চিত্র ভাবা (আসলে 180°)।',
    'চিত্রে অবস্থান উল্টে মুখ না উল্টানো।',
    'প্রতিসম অক্ষরের তালিকা গুলিয়ে ফেলা (B, C, D, E, K আয়নায় একই নয় — জলে একই)।',
  ],
  revise: [
    'Mirror: left ↔ right, top-bottom unchanged',
    'Water: top ↔ bottom, left-right unchanged',
    'Mirror-symmetric letters: A H I M O T U V W X Y',
    'Water-symmetric letters: B C D E H I K O X',
    'Both: H I O X; digits 0, 8 (water also 3)',
    'Word same in mirror ⇒ palindrome of mirror-symmetric letters',
    'Word same in water ⇒ all letters water-symmetric',
    'Mirror time = 11:60 − t; actual = 11:60 − mirror time',
    'Water time ≈ 18:30 − t',
    'Mirror + Water = 180° rotation',
    'Image of an image (same mirror) = original',
  ],
};

export default { id: 'mirror', icon: '⟷', en: 'Mirror & Water Images', bn: 'আয়না ও জল-প্রতিবিম্ব', color: '#0369a1', types, lessons, notes, calcs: [] };
