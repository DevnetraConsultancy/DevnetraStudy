import { AZ, pos, rpos, L, shift, opp, pick, ri, shuffle, sample, svgWrap, label, seg } from '../kit.js';
import { mk, mkS } from '../../util.js';

// ---------- shared helpers (also imported by coding.js) ----------
export const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export const VOW = 'AEIOU';
export const isV = (c) => VOW.includes(c);
export const isLet = (c) => /^[A-Z]$/.test(c);
export const isCon = (c) => isLet(c) && !isV(c);
const isDig = (c) => /^[0-9]$/.test(c);
const isSym = (c) => !isLet(c) && !isDig(c);
const SIDE = { left: 'বাঁদিক', right: 'ডানদিক' };
// wrong-option helpers: letters / counts
export const wl = (ans, c) => {
  const out = [];
  for (const x of [...c, ...[1, -1, 2, -2, 3, -3, 5].map((d) => shift(ans, d))]) if (x && x !== ans && !out.includes(x)) out.push(x);
  return out;
};
export const wn = (ans, c = []) => {
  const a = +ans, out = [];
  for (const x of [...c, a + 1, a - 1, a + 2, a - 2, a + 3, a + 4]) if (Number.isInteger(x) && x >= 0 && x !== a && !out.includes(String(x))) out.push(String(x));
  return out;
};
const wsGen = (ans, c, fb) => { const out = []; for (const x of [...c, ...fb]) if (x != null && x !== ans && !out.includes(x)) out.push(x); return out; };

export const WORDS = (
  'ABLE ACID ACTOR ADULT AGENT ALARM ALBUM ANGEL ANGER ANGLE ANKLE APPLE APRON ARENA ARMY ARROW ATOM AUNT BADGE BAKER BALL BAND BANK BASE BATH BEAM BEAN BEAR BELT BENCH BIRD BLADE BLAME BLAST BLIND BLOOD BOARD BOAT BONE BOOK BORDER BOTTLE BRAIN BRAND BREAD BRICK BRIDE BRUSH CABLE CAMEL CAMP CANAL CANDLE CAPE CARD CARPET CART CASE CASH CASTLE CHAIN CHAIR CHALK CHART CHEST CHIEF CHILD CITY CLAIM CLASS CLOCK CLOTH COAST COIN COLD COMET CORAL CORN COTTON COUNT COURT CREAM CRIME CROP CROWN DANCE DATE DEAL DEMAND DENT DIAMOND DINNER DOOR DREAM DRESS DRINK DRUM EAGLE EARTH EDGE ENEMY ENTRY EVENT FACE FAIR FAITH FARM FIELD FILM FINE FIRE FISH FLAG FLAME FLOOR FOREST FORM FRAME FRUIT GAME GATE GIANT GLASS GOAL GOLD GRAIN GRASS GROUP GUARD GUEST GUIDE HABIT HAND HEART HONEY HOTEL HOUR HUMAN IDEA IMAGE INDEX IRON ISSUE JOINT JUDGE JUICE KING KNIFE LABEL LAMP LAND LEMON LEVEL LIGHT LINE LION LIST LOAN MAIN MANGO MARCH MEAT METAL MILK MIND MINE MODEL MONEY MONTH MOTOR MOUSE MUSIC NAME NATION NERVE NIGHT NOISE NOTE OCEAN OFFER ORDER OWNER PAINT PAPER PARENT PARTY PATH PEACE PEARL PILOT PIPE PLACE PLAN PLANT PLATE POEM POET POINT POND PORT POST POWER PRICE PRIDE PRINT PRIZE PROOF QUEEN RADIO RAIN RANGE RATE REST RICE RIDE RING RIVER ROAD ROCK ROLE ROOM ROOT ROPE ROSE ROUND ROUTE RULE SALT SAND SCENE SCORE SEAT SENSE SHAPE SHARE SHEET SHIP SHIRT SHOE SIGN SILK SKILL SLEEP SMILE SNAKE SOIL SOUND SPACE SPEED SPORT STAGE STAR STATE STEAM STEEL STONE STORM STORY SUGAR TABLE TASTE TEAM TEAR TENT TEST THEME TIGER TIME TITLE TOAST TOOTH TOPIC TOWER TOWN TRADE TRAIN TREE TRUCK TRUST TRUTH UNCLE UNION UNIT VALUE VOICE WATER WHEAT WHEEL WINDOW WINTER WOMAN WORD WORLD YOUTH ZONE MEDIA TRIP SAINT PRINCE PATIENT MOTION NATIVE PIANO PIRATE MARKET POCKET JACKET MONKEY DONKEY PENCIL GARDEN SILVER FATHER MOTHER DOCTOR FARMER TEMPLE JUNGLE ISLAND CAMERA MOBILE SPRING WINTER SUMMER PLANET COUNTRY HOLIDAY KITCHEN LIBRARY PICTURE PROBLEM STUDENT TEACHER'
).split(' ').filter((w, i, a) => a.indexOf(w) === i);

const DCL = [
  ['PRESENT', 'PREVENT', 'PRESIDENT', 'PRETEND', 'PRESS', 'PREACH', 'PREFER', 'PREMIUM', 'PRECISE'],
  ['CONSTANT', 'CONTRACT', 'CONSIDER', 'CONTAIN', 'CONTEST', 'CONSENT', 'CONVERT', 'CONDUCT', 'CONFIRM'],
  ['STATION', 'STATUS', 'STATUE', 'STABLE', 'STAMP', 'STANDARD', 'STAFF', 'STAGE', 'STAIR'],
  ['MOTHER', 'MOTION', 'MOTIVE', 'MOTOR', 'MOUNTAIN', 'MOUSE', 'MOUTH', 'MOVIE', 'MOTTO'],
  ['BRAIN', 'BRANCH', 'BRAND', 'BRAVE', 'BREAD', 'BREAK', 'BREATH', 'BRIDGE', 'BRIEF'],
  ['PLANT', 'PLANE', 'PLANET', 'PLASTIC', 'PLATE', 'PLAYER', 'PLAIN', 'PLAN', 'PLACE'],
  ['GRAND', 'GRANT', 'GRAPE', 'GRAPH', 'GRASS', 'GRAVE', 'GRAIN', 'GRADE', 'GRACE'],
  ['ACCEPT', 'ACCESS', 'ACCIDENT', 'ACCOUNT', 'ACCURATE', 'ACCUSE', 'ACCORD', 'ACCENT'],
  ['TRAIN', 'TRADE', 'TRAFFIC', 'TRAGIC', 'TRAIL', 'TRAVEL', 'TRACK', 'TRAP', 'TRAY'],
  ['SHORT', 'SHORE', 'SHOOT', 'SHOULDER', 'SHOUT', 'SHOW', 'SHOP', 'SHOCK', 'SHOE'],
  ['DESIGN', 'DESIRE', 'DESK', 'DESERT', 'DESCRIBE', 'DESTROY', 'DETAIL', 'DETECT', 'DEVELOP'],
  ['INSIDE', 'INSECT', 'INSPECT', 'INSTANT', 'INSTALL', 'INSULT', 'INSURE', 'INSIST', 'INSTEAD'],
  ['MARKET', 'MARK', 'MARRY', 'MARBLE', 'MARCH', 'MARGIN', 'MARINE', 'MARS', 'MARVEL'],
  ['COMPARE', 'COMPANY', 'COMPLETE', 'COMPUTER', 'COMPOSE', 'COMMAND', 'COMMON', 'COMMIT', 'COMMENT'],
  ['REACT', 'REASON', 'RECORD', 'REDUCE', 'REFORM', 'REFUND', 'REGION', 'RELATE', 'REMAIN'],
];
const dictWhy = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === a.length) return `${a} আগে, ${b} পরে — ${b}-এর শুরুটা পুরো ${a}; ছোট শব্দ আগে বসে`;
  return `${a} → ${b}: প্রথম ${i}টি অক্ষর এক, ${i + 1}-তম অক্ষরে ${a[i]} (${pos(a[i])}) < ${b[i]} (${pos(b[i])})`;
};

const isOrd = (w) => w.split('').every((c, i) => !i || w[i - 1] <= c);
const isRevOrd = (w) => w.split('').every((c, i) => !i || w[i - 1] >= c);
const ORDW = ['ALMOST', 'BEGIN', 'CHINTZ', 'BIJOU', 'DIRT', 'FORT', 'GHOST', 'BEFIT', 'ABBEY', 'ACCEPT', 'BILLOW', 'CHIMPS', 'BELLOW', 'ADEPT', 'AGLOW', 'CHILLY', 'DEFT', 'FLOOR', 'GLORY', 'KNOT', 'BOOST', 'ABORT', 'FIRST', 'ACCESS', 'EGGS', 'DIRTY', 'ALLOT', 'BELOW', 'EFFORT', 'BEST', 'HOST', 'LOST', 'MOST', 'CHOPS', 'DEMO', 'FLOP', 'GLOW', 'ALMS', 'BOSS', 'CELLS', 'FILMS', 'BELT', 'COST', 'DENT', 'GIRT', 'HILLS', 'EMPTY'].filter(isOrd);
const REVW = ['SPOKED', 'WRONGED', 'SPONGE', 'TROLLED', 'SPIKED', 'ONCE', 'MILKED', 'POLICE', 'SOLED', 'ROLLED', 'SPIKE', 'WOMB', 'YOKED', 'SPONGED', 'ZONED', 'TONED', 'POKED', 'MILE', 'SNIFFED', 'TROLL', 'SPIED', 'VOICED', 'WIFE', 'UTMOST', 'SOME', 'SNOB', 'TOKE', 'ROLE', 'POLE', 'MOLE', 'SPED', 'TREE'].filter(isRevOrd);
const UNORD = WORDS.filter((w) => !isOrd(w) && !isRevOrd(w) && w.length >= 4 && w.length <= 7);

// jumbled words — curated so that the letter set forms only this common word
const JUMBLE = [
  ['MONKEY', 0], ['DONKEY', 0], ['TIGER', 0], ['CAMEL', 0], ['ZEBRA', 0], ['RABBIT', 0], ['JACKAL', 0], ['LIZARD', 0], ['PARROT', 0], ['DOLPHIN', 0], ['TURTLE', 0], ['GIRAFFE', 0], ['BUFFALO', 0], ['ELEPHANT', 0], ['KANGAROO', 0], ['SQUIRREL', 0],
  ['BANANA', 1], ['CHERRY', 1], ['PAPAYA', 1], ['GUAVA', 1], ['APPLE', 1], ['LITCHI', 1], ['COCONUT', 1], ['PINEAPPLE', 1], ['APRICOT', 1], ['WALNUT', 1],
  ['DOCTOR', 2], ['TAILOR', 2], ['PILOT', 2], ['LAWYER', 2], ['ENGINEER', 2], ['PLUMBER', 2], ['DENTIST', 2], ['BUTCHER', 2], ['DRIVER', 2], ['CARPENTER', 2], ['JUDGE', 2], ['POSTMAN', 2],
  ['PENCIL', 3], ['JACKET', 3], ['POCKET', 3], ['WINDOW', 3], ['BOTTLE', 3], ['CHAIR', 3], ['CLOCK', 3], ['PIANO', 3], ['CAMERA', 3], ['MOBILE', 3], ['LADDER', 3], ['BUCKET', 3], ['BASKET', 3], ['BLANKET', 3], ['UMBRELLA', 3], ['MIRROR', 3],
  ['RIVER', 4], ['ISLAND', 4], ['JUNGLE', 4], ['VALLEY', 4], ['MOUNTAIN', 4], ['VOLCANO', 4], ['COUNTRY', 4], ['VILLAGE', 4], ['HARBOUR', 4],
];
const CAT = [['an animal', 'প্রাণী'], ['a fruit', 'ফল'], ['a profession', 'পেশা'], ['an object', 'জিনিস'], ['a place / nature', 'স্থান / প্রকৃতি']];
const scramble = (w) => { let s; do { s = shuffle(w.split('')).join(''); } while (s === w); return s; };

const SRC = ['DEPARTMENT', 'CONSTITUTION', 'ESTABLISHMENT', 'ORGANISATION', 'TRANSPORTATION', 'INTERNATIONAL', 'PARLIAMENTARY', 'COMMUNICATION', 'DEMONSTRATION', 'REPRESENTATIVE', 'EXAMINATION', 'INFORMATION', 'TEMPERATURE', 'PERSONALITY', 'CHAMPIONSHIP', 'ADMINISTRATION', 'REGISTRATION', 'PHOTOGRAPHER', 'UNIVERSITY', 'MANAGEMENT', 'DISTRIBUTION', 'EXPERIMENT', 'CELEBRATION', 'CONVERSATION', 'RELATIONSHIP', 'INDEPENDENCE', 'AGRICULTURE', 'ENVIRONMENT', 'GOVERNMENT', 'DEVELOPMENT'];
const cnt = (w) => { const m = {}; for (const c of w) m[c] = (m[c] || 0) + 1; return m; };
const deficit = (src, w) => { const s = cnt(src), n = cnt(w); let d = 0, why = ''; for (const c in n) if (n[c] > (s[c] || 0)) { d += n[c] - (s[c] || 0); why = (s[c] || 0) ? `'${c}' লাগবে ${n[c]}টি, কিন্তু ${src}-এ আছে ${s[c]}টি` : `'${c}' অক্ষরটি ${src}-এ নেই`; } return [d, why]; };

// Generic "a-th to the right/left of the b-th from the left/right" on an array of letters.
const comboIdx = (n, b, bs, a, dir) => { const p = bs === 'left' ? b - 1 : n - b; return dir === 'right' ? p + a : p - a; };

// ---------- mixed letter-digit-symbol sequences ----------
const SYM = ['@', '#', '$', '%', '&', '*', '©', '★'];
const CONS = AZ.split('').filter((c) => !isV(c));
const mkSeq = (n) => Array.from({ length: n }, () => { const r = Math.random(); return r < 0.15 ? pick(VOW.split('')) : r < 0.45 ? pick(CONS) : r < 0.72 ? String(ri(1, 9)) : pick(SYM); });
const kind = (c) => (c == null ? '' : isV(c) ? 'vowel' : isCon(c) ? 'consonant' : isDig(c) ? 'digit' : 'symbol');
const C2 = [
  { en: 'vowels, each of which is immediately followed by a consonant', bn: 'এমন vowel, যার ঠিক পরেই একটি consonant', f: (p, c, n) => isV(c) && isCon(n) },
  { en: 'consonants, each of which is immediately preceded by a digit', bn: 'এমন consonant, যার ঠিক আগে একটি digit', f: (p, c, n) => isCon(c) && isDig(p) },
  { en: 'digits, each of which is immediately followed by a symbol', bn: 'এমন digit, যার ঠিক পরেই একটি symbol', f: (p, c, n) => isDig(c) && n != null && isSym(n) },
  { en: 'symbols, each of which is immediately preceded by a consonant', bn: 'এমন symbol, যার ঠিক আগে একটি consonant', f: (p, c, n) => isSym(c) && isCon(p) },
  { en: 'even digits, each of which is immediately followed by a letter', bn: 'এমন জোড় digit, যার ঠিক পরেই একটি letter', f: (p, c, n) => isDig(c) && +c % 2 === 0 && isLet(n) },
  { en: 'letters, each of which is immediately preceded by a symbol', bn: 'এমন letter, যার ঠিক আগে একটি symbol', f: (p, c, n) => isLet(c) && p != null && isSym(p) },
  { en: 'odd digits, each of which is immediately preceded by a letter', bn: 'এমন বিজোড় digit, যার ঠিক আগে একটি letter', f: (p, c, n) => isDig(c) && +c % 2 === 1 && isLet(p) },
];
const C3 = [
  { en: 'consonants, each of which is immediately preceded by a digit and immediately followed by a symbol', bn: 'এমন consonant, যার ঠিক আগে digit এবং ঠিক পরে symbol', f: (p, c, n) => isCon(c) && isDig(p) && n != null && isSym(n), half: (p, c, n) => isCon(c) && isDig(p) },
  { en: 'symbols, each of which is immediately preceded by a letter and immediately followed by a digit', bn: 'এমন symbol, যার ঠিক আগে letter এবং ঠিক পরে digit', f: (p, c, n) => isSym(c) && isLet(p) && isDig(n), half: (p, c, n) => isSym(c) && isLet(p) },
  { en: 'digits, each of which is immediately preceded by a symbol and immediately followed by a consonant', bn: 'এমন digit, যার ঠিক আগে symbol এবং ঠিক পরে consonant', f: (p, c, n) => isDig(c) && p != null && isSym(p) && isCon(n), half: (p, c, n) => isDig(c) && p != null && isSym(p) },
  { en: 'letters, each of which is immediately followed by a digit but not immediately preceded by a symbol', bn: 'এমন letter, যার ঠিক পরে digit কিন্তু ঠিক আগে symbol নেই', f: (p, c, n) => isLet(c) && isDig(n) && !(p != null && isSym(p)), half: (p, c, n) => isLet(c) && isDig(n) },
  { en: 'odd digits, each of which is immediately preceded by a consonant but not immediately followed by a symbol', bn: 'এমন বিজোড় digit, যার ঠিক আগে consonant কিন্তু ঠিক পরে symbol নেই', f: (p, c, n) => isDig(c) && +c % 2 === 1 && isCon(p) && !(n != null && isSym(n)), half: (p, c, n) => isDig(c) && +c % 2 === 1 && isCon(p) },
  { en: 'digits, each of which is immediately preceded by a consonant and immediately followed by a vowel or a symbol', bn: 'এমন digit, যার ঠিক আগে consonant এবং ঠিক পরে vowel বা symbol', f: (p, c, n) => isDig(c) && isCon(p) && n != null && (isV(n) || isSym(n)), half: (p, c, n) => isDig(c) && isCon(p) },
];
const scan = (s, f) => s.map((c, i) => (f(s[i - 1], c, s[i + 1]) ? i : -1)).filter((i) => i >= 0);
const trip = (s, i) => [s[i - 1], s[i], s[i + 1]].filter((x) => x != null).join('');

// ---------- word operations ----------
const WOPS = {
  next: { en: 'each letter is replaced by the next letter of the English alphabet', bn: 'প্রতিটি অক্ষরকে alphabet-এর পরের অক্ষর দিয়ে বদলানো হলো', f: (w) => w.split('').map((c) => shift(c, 1)).join('') },
  prev: { en: 'each letter is replaced by the previous letter of the English alphabet', bn: 'প্রতিটি অক্ষরকে alphabet-এর আগের অক্ষর দিয়ে বদলানো হলো', f: (w) => w.split('').map((c) => shift(c, -1)).join('') },
  vc: { en: 'each vowel is changed to the next letter and each consonant to the previous letter of the alphabet', bn: 'প্রতিটি vowel-কে পরের অক্ষর এবং প্রতিটি consonant-কে আগের অক্ষর দিয়ে বদলানো হলো', f: (w) => w.split('').map((c) => (isV(c) ? shift(c, 1) : shift(c, -1))).join('') },
  opp: { en: 'each letter is replaced by its opposite letter (A↔Z, B↔Y, …)', bn: 'প্রতিটি অক্ষরকে তার বিপরীত অক্ষর (A↔Z, B↔Y …) দিয়ে বদলানো হলো', f: (w) => w.split('').map(opp).join('') },
  sort: { en: 'the letters are arranged in alphabetical order', bn: 'অক্ষরগুলো alphabet-এর ক্রমে সাজানো হলো', f: (w) => w.split('').sort().join('') },
  rev: { en: 'the letters are written in reverse order', bn: 'অক্ষরগুলো উল্টো ক্রমে লেখা হলো', f: (w) => w.split('').reverse().join('') },
  swap: { en: 'the 1st and 2nd letters are interchanged, the 3rd and 4th are interchanged, and so on', bn: '১ম-২য়, ৩য়-৪র্থ … অক্ষর জোড়ায় জোড়ায় অদলবদল করা হলো', f: (w) => { const a = w.split(''); for (let i = 0; i + 1 < a.length; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(''); } },
};
const LONGW = WORDS.filter((w) => w.length >= 6 && w.length <= 8);

// ---------- modified alphabets ----------
const MODS = [
  { en: 'the first half of the English alphabet (A–M) is written in reverse order', bn: 'alphabet-এর প্রথম অর্ধেক (A–M) উল্টো ক্রমে লেখা হলো', a: () => [...AZ.slice(0, 13)].reverse().concat([...AZ.slice(13)]) },
  { en: 'the second half of the English alphabet (N–Z) is written in reverse order', bn: 'alphabet-এর দ্বিতীয় অর্ধেক (N–Z) উল্টো ক্রমে লেখা হলো', a: () => [...AZ.slice(0, 13)].concat([...AZ.slice(13)].reverse()) },
  { en: 'both halves of the English alphabet (A–M and N–Z) are written in reverse order', bn: 'alphabet-এর দুই অর্ধেকই (A–M ও N–Z) আলাদাভাবে উল্টো ক্রমে লেখা হলো', a: () => [...AZ.slice(0, 13)].reverse().concat([...AZ.slice(13)].reverse()) },
  { en: 'all the vowels are dropped from the English alphabet', bn: 'alphabet থেকে সব vowel বাদ দেওয়া হলো', a: () => [...AZ].filter((c) => !isV(c)) },
  { en: 'every second letter of the English alphabet (B, D, F, …) is dropped', bn: 'alphabet-এর প্রতি দ্বিতীয় অক্ষর (B, D, F, …) বাদ দেওয়া হলো', a: () => [...AZ].filter((c, i) => i % 2 === 0) },
  { en: 'the English alphabet is written in reverse order', bn: 'পুরো alphabet উল্টো ক্রমে (Z থেকে A) লেখা হলো', a: () => [...AZ].reverse() },
  { en: 'each pair of letters of the English alphabet is interchanged (BADCFE…)', bn: 'alphabet-এর অক্ষরগুলো জোড়ায় জোড়ায় অদলবদল করা হলো (BADCFE…)', a: () => WOPS.swap.f(AZ).split('') },
];

const types = [
  {
    id: 'kth', lvl: 1, bn: 'বাঁ/ডান দিক থেকে k-তম অক্ষর',
    gen() {
      const k = ri(1, 26), s = pick(['left', 'right']), p = s === 'left' ? k : 27 - k, ans = L(p);
      return mkS({
        en: `Which letter is the ${ord(k)} letter from the ${s} in the English alphabet?`,
        bn: `English alphabet-এ ${SIDE[s]} থেকে ${k}-তম অক্ষর কোনটি?`,
        ans, wrong: wl(ans, [L(27 - p), L(p + 1), L(p - 1)]),
        steps: s === 'left'
          ? [`বাঁদিক থেকে গোনা মানে A = 1, B = 2 … — অর্থাৎ সরাসরি position ${k}`, `EJOTY মনে রাখো: E = 5, J = 10, O = 15, T = 20, Y = 25`, `position ${k} = ${ans}`]
          : [`ডানদিক থেকে k-তম = বাঁদিক থেকে (27 − k)-তম`, `কেন কাজ করে: বাঁদিকের position + ডানদিকের position = 27 (মোট 26 অক্ষর + 1)`, `27 − ${k} = ${p}`, `বাঁদিক থেকে ${p}-তম = ${ans}`],
        trick: 'EJOTY (5, 10, 15, 20, 25) থেকে কাছের অক্ষরে গিয়ে ±1, ±2 করো; ডানদিক হলে আগে 27 − k।',
      });
    },
  },
  {
    id: 'posval', lvl: 1, bn: 'অক্ষরের position ও বিপরীত অক্ষর',
    gen() {
      const c = L(ri(1, 26)), v = ri(0, 2);
      if (v === 0) {
        return mk({
          en: `What is the position of the letter ${c} when counted from the right end of the English alphabet?`,
          bn: `English alphabet-এর ডান প্রান্ত থেকে গুনলে ${c} অক্ষরটির position কত?`,
          ans: rpos(c), wrong: [pos(c), rpos(c) + 1, rpos(c) - 1 || 3, 26 - pos(c)],
          steps: [`বাঁদিক থেকে ${c}-এর position = ${pos(c)}`, 'বাঁ position + ডান position = 27 (কারণ দুই দিকের গোনায় অক্ষরটি নিজে একবারই থাকে, মোট 26)', `ডান position = 27 − ${pos(c)} = ${rpos(c)}`],
          trick: 'ডান position = 27 − বাঁ position; 26 − নয়, 27 − (সবচেয়ে সাধারণ ভুল)।',
        });
      }
      if (v === 1) {
        const ans = opp(c);
        return mkS({
          en: `If A is paired with Z, B with Y, C with X and so on, which letter is paired with ${c}?`,
          bn: `A-র জোড়া Z, B-র জোড়া Y, C-র জোড়া X — এভাবে চললে ${c}-এর জোড়া কোন অক্ষর?`,
          ans, wrong: wl(ans, [shift(ans, 1), shift(ans, -1), L(26 - pos(c))]),
          steps: [`বিপরীত জোড়ার দুটি অক্ষরের position-এর যোগফল সবসময় 27 (A1 + Z26 = 27)`, `${c} = ${pos(c)}`, `জোড়া = 27 − ${pos(c)} = ${27 - pos(c)} = ${ans}`],
          trick: 'জোড়া মুখস্থ: AZ BY CX DW EV FU GT HS IR JQ KP LO MN — "BoY", "GT road", "HSBC", "LOve", "MN".',
        });
      }
      const w = pick(WORDS.filter((x) => x.length <= 5)), s = w.split('').reduce((t, ch) => t + pos(ch), 0);
      return mk({
        en: `If each letter is given its position value (A = 1, B = 2, …, Z = 26), what is the total value of the word ${w}?`,
        bn: `প্রতিটি অক্ষরের মান তার position (A = 1, B = 2, …, Z = 26) হলে ${w} শব্দটির মোট মান কত?`,
        ans: s, wrong: [w.split('').reduce((t, ch) => t + rpos(ch), 0), s + 1, s - 2],
        steps: [`অক্ষরগুলোর position: ${w.split('').map((ch) => `${ch} = ${pos(ch)}`).join(', ')}`, 'EJOTY থেকে position দ্রুত বের হয় (যেমন T = 20 → S = 19)', `যোগফল = ${w.split('').map(pos).join(' + ')} = ${s}`],
        trick: 'প্রতিটি অক্ষরের position EJOTY দিয়ে বের করে যোগ করো; উল্টো মান (A = 26) চাইলে প্রতিটি 27 − position।',
      });
    },
  },
  {
    id: 'midway', lvl: 1, bn: 'দুই অক্ষরের ঠিক মাঝের অক্ষর',
    gen() {
      let a, b;
      do { a = ri(1, 24); b = ri(a + 4, 26); } while ((a + b) % 2);
      const m = (a + b) / 2, ans = L(m);
      if (Math.random() < 0.5) {
        return mkS({
          en: `Which letter lies exactly midway between ${L(a)} and ${L(b)} in the English alphabet?`,
          bn: `English alphabet-এ ${L(a)} ও ${L(b)}-এর ঠিক মাঝখানে কোন অক্ষর?`,
          ans, wrong: wl(ans, [L(m + 1), L(m - 1), L(27 - m)]),
          steps: [`${L(a)} = ${a}, ${L(b)} = ${b}`, 'মাঝের position = দুই position-এর গড়, কারণ দুই দিক থেকে সমান দূরত্ব', `(${a} + ${b}) ÷ 2 = ${m}`, `position ${m} = ${ans}`],
          trick: 'গড় নাও: (প্রথম + দ্বিতীয়) ÷ 2 — গুনে গুনে যাওয়ার দরকার নেই।',
        });
      }
      const k2 = 27 - b;
      return mkS({
        en: `Which letter is exactly midway between the ${ord(a)} letter from the left and the ${ord(k2)} letter from the right of the English alphabet?`,
        bn: `English alphabet-এ বাঁদিক থেকে ${a}-তম এবং ডানদিক থেকে ${k2}-তম অক্ষরের ঠিক মাঝখানে কোন অক্ষর?`,
        ans, wrong: wl(ans, [L((a + k2) / 2 | 0), L(m + 1), L(m - 1)]),
        steps: [`বাঁদিক থেকে ${a}-তম = ${L(a)} (position ${a})`, `ডানদিক থেকে ${k2}-তম = বাঁদিক থেকে 27 − ${k2} = ${b}-তম = ${L(b)}`, `মাঝের position = (${a} + ${b}) ÷ 2 = ${m}`, `উত্তর ${ans}`],
        trick: 'আগে দুটোকেই বাঁদিকের position-এ আনো, তারপর গড়।',
      });
    },
  },
  {
    id: 'between', lvl: 1, bn: 'দুই অক্ষরের মাঝে কতগুলো অক্ষর',
    gen() {
      let a, b;
      do { a = ri(1, 26); b = ri(1, 26); } while (Math.abs(a - b) < 3);
      const n = Math.abs(a - b) - 1;
      if (Math.random() < 0.5) {
        return mk({
          en: `How many letters are there between ${L(a)} and ${L(b)} in the English alphabet?`,
          bn: `English alphabet-এ ${L(a)} ও ${L(b)}-এর মাঝে কতগুলো অক্ষর আছে?`,
          ans: n, wrong: [n + 1, n + 2, n - 1],
          steps: [`${L(a)} = ${a}, ${L(b)} = ${b}`, `পার্থক্য = ${Math.abs(a - b)}`, 'মাঝের অক্ষর = পার্থক্য − 1, কারণ পার্থক্যে শেষ অক্ষরটিও গোনা হয়ে যায়', `= ${n}`],
          trick: 'মাঝে = পার্থক্য − 1; "including both" চাইলে পার্থক্য + 1।',
        });
      }
      const k = 27 - b;
      return mk({
        en: `How many letters are there between the ${ord(a)} letter from the left and the ${ord(k)} letter from the right of the English alphabet?`,
        bn: `English alphabet-এ বাঁদিক থেকে ${a}-তম ও ডানদিক থেকে ${k}-তম অক্ষরের মাঝে কতগুলো অক্ষর আছে?`,
        ans: n, wrong: [n + 1, Math.abs(a - k) || n + 3, n - 1],
        steps: [`বাঁদিক থেকে ${a}-তম = ${L(a)}`, `ডানদিক থেকে ${k}-তম = বাঁদিক থেকে ${27 - k}-তম = ${L(b)}`, `মাঝে = |${a} − ${b}| − 1 = ${n}`],
        trick: 'দুটো position এক দিকে (বাঁদিক) এনে তারপর পার্থক্য − 1।',
      });
    },
  },
  {
    id: 'dict', lvl: 1, bn: 'Dictionary ক্রমে কোন শব্দ কোথায়',
    gen() {
      const ws = sample(pick(DCL), 5), so = [...ws].sort(), rv = Math.random() < 0.25, arr = rv ? [...so].reverse() : so;
      const k = ri(1, 5), ans = arr[k - 1];
      const at = k === 5 ? 'last' : ord(k);
      return mkS({
        en: `If the following words are arranged in ${rv ? 'reverse ' : ''}dictionary order, which word will come ${at}? ${ws.join(', ')}`,
        bn: `নিচের শব্দগুলো ${rv ? 'উল্টো ' : ''}dictionary ক্রমে সাজালে ${k === 5 ? 'শেষে' : `${k}-তম স্থানে`} কোন শব্দ আসবে? ${ws.join(', ')}`,
        ans, wrong: ws.filter((w) => w !== ans),
        steps: ['প্রথম অক্ষর থেকে তুলনা শুরু করো; মিললে পরের অক্ষর দেখো', ...so.slice(0, 4).map((w, i) => dictWhy(w, so[i + 1])).slice(0, 3), `Dictionary ক্রম: ${so.join(' → ')}`, `${rv ? 'উল্টো ক্রমে ' : ''}${k === 5 ? 'শেষ' : `${k}-তম`} = ${ans}`],
        trick: 'সব শব্দের সাধারণ শুরু (prefix) বাদ দিয়ে শুধু প্রথম আলাদা অক্ষরের তুলনা করো।',
      });
    },
  },
  {
    id: 'inorder', lvl: 1, bn: 'অক্ষর alphabet-ক্রমে আছে এমন শব্দ',
    gen() {
      const rv = Math.random() < 0.35, ans = pick(rv ? REVW : ORDW), wr = sample(UNORD, 3);
      return mkS({
        en: `In which of the following words are the letters arranged in ${rv ? 'reverse ' : ''}alphabetical order? ${shuffle([ans, ...wr]).join(', ')}`,
        bn: `নিচের কোন শব্দের অক্ষরগুলো ${rv ? 'উল্টো ' : ''}alphabet-ক্রমে সাজানো আছে? ${[ans, ...wr].sort().join(', ')}`,
        ans, wrong: wr,
        steps: [`প্রতিটি পরপর জোড়া দেখো: পরের অক্ষর আগেরটির ${rv ? 'আগে বা সমান' : 'পরে বা সমান'} হতে হবে`, `${ans}: ${ans.split('').map((c) => `${c}(${pos(c)})`).join(' ')} → সংখ্যাগুলো ${rv ? 'কমছে' : 'বাড়ছে'}`, ...wr.slice(0, 2).map((w) => { const i = w.split('').findIndex((c, j) => j && (rv ? w[j - 1] < c : w[j - 1] > c)); return `${w}: ${w[i - 1]} → ${w[i]} এ ক্রম ভেঙেছে`; }), `উত্তর ${ans}`],
        trick: 'প্রথম যে জোড়ায় ক্রম ভাঙে সেখানেই অপশন বাদ — পুরো শব্দ পড়ার দরকার নেই।',
      });
    },
  },
  {
    id: 'kthcombo', lvl: 2, bn: 'k-তম অক্ষরের ডানে/বাঁয়ে m-তম',
    gen() {
      let b, bs, a, dir, t;
      do { b = ri(2, 24); bs = pick(['left', 'right']); a = ri(2, 12); dir = pick(['left', 'right']); t = comboIdx(26, b, bs, a, dir); } while (t < 0 || t > 25);
      const p = bs === 'left' ? b : 27 - b, ans = AZ[t];
      const alt1 = AZ[comboIdx(26, b, bs, a, dir === 'left' ? 'right' : 'left')], alt2 = AZ[comboIdx(26, b, bs === 'left' ? 'right' : 'left', a, dir)];
      return mkS({
        en: `Which letter is the ${ord(a)} to the ${dir} of the ${ord(b)} letter from the ${bs} in the English alphabet?`,
        bn: `English alphabet-এ ${SIDE[bs]} থেকে ${b}-তম অক্ষরের ${SIDE[dir]}ে ${a}-তম অক্ষর কোনটি?`,
        ans, wrong: wl(ans, [alt1, alt2, AZ[t + 1], AZ[t - 1]]),
        steps: [`${SIDE[bs]} থেকে ${b}-তম = বাঁদিকের position ${p} (${L(p)})${bs === 'right' ? ` [27 − ${b}]` : ''}`, `ডানে গেলে position বাড়ে, বাঁয়ে গেলে কমে — কারণ alphabet বাঁ থেকে ডানে লেখা`, `${p} ${dir === 'right' ? '+' : '−'} ${a} = ${t + 1}`, `position ${t + 1} = ${ans}`],
        trick: 'নিয়ম: ডানে = +, বাঁয়ে = −; সব হিসাব বাঁদিকের position-এ করো।',
      });
    },
  },
  {
    id: 'revcombo', lvl: 2, bn: 'উল্টো alphabet-এ অবস্থান',
    gen() {
      const R = [...AZ].reverse();
      let b, bs, a, dir, t;
      do { b = ri(2, 24); bs = pick(['left', 'right']); a = ri(2, 10); dir = pick(['left', 'right']); t = comboIdx(26, b, bs, a, dir); } while (t < 0 || t > 25);
      const ans = R[t], normal = AZ[t];
      const p = bs === 'left' ? b : 27 - b;
      return mkS({
        en: `If the English alphabet is written in reverse order (Z to A), which letter will be the ${ord(a)} to the ${dir} of the ${ord(b)} letter from the ${bs}?`,
        bn: `English alphabet উল্টো ক্রমে (Z থেকে A) লিখলে ${SIDE[bs]} থেকে ${b}-তম অক্ষরের ${SIDE[dir]}ে ${a}-তম অক্ষর কোনটি?`,
        ans, wrong: wl(ans, [normal, R[t + 1], R[t - 1], R[comboIdx(26, b, bs, a, dir === 'left' ? 'right' : 'left')]]),
        steps: [`উল্টো alphabet-এ বাঁদিক থেকে i-তম অক্ষর = সাধারণ alphabet-এর (27 − i)-তম`, `উল্টো সারিতে ${SIDE[bs]} থেকে ${b}-তম = বাঁদিক থেকে ${p}-তম`, `${p} ${dir === 'right' ? '+' : '−'} ${a} = ${t + 1}-তম (উল্টো সারিতে)`, `উল্টো সারির ${t + 1}-তম = সাধারণ 27 − ${t + 1} = ${27 - (t + 1)}-তম = ${ans}`],
        trick: 'প্রশ্নটা আগে সাধারণ সারির মতো সমাধান করো, শেষে উত্তর অক্ষরের বিপরীত (opposite) নাও।',
      });
    },
  },
  {
    id: 'modalpha', lvl: 3, bn: 'পরিবর্তিত alphabet-এ অবস্থান',
    gen() {
      const M = pick(MODS), A = M.a(), n = A.length, v = ri(0, 2);
      let en, bn, t, st;
      if (v === 0) {
        const k = ri(2, n - 1), s = pick(['left', 'right']);
        t = s === 'left' ? k - 1 : n - k;
        en = `If ${M.en}, which letter will be the ${ord(k)} from the ${s}?`; bn = `যদি ${M.bn}, তবে ${SIDE[s]} থেকে ${k}-তম অক্ষর কোনটি?`;
        st = `${SIDE[s]} থেকে ${k}-তম = বাঁদিক থেকে ${t + 1}-তম${s === 'right' ? ` (মোট ${n} অক্ষর, তাই ${n} + 1 − ${k})` : ''}`;
      } else if (v === 1) {
        let b, bs, a, dir;
        do { b = ri(2, n - 2); bs = pick(['left', 'right']); a = ri(2, 9); dir = pick(['left', 'right']); t = comboIdx(n, b, bs, a, dir); } while (t < 0 || t >= n);
        const p = bs === 'left' ? b : n + 1 - b;
        en = `If ${M.en}, which letter will be the ${ord(a)} to the ${dir} of the ${ord(b)} letter from the ${bs}?`; bn = `যদি ${M.bn}, তবে ${SIDE[bs]} থেকে ${b}-তম অক্ষরের ${SIDE[dir]}ে ${a}-তম অক্ষর কোনটি?`;
        st = `${SIDE[bs]} থেকে ${b}-তম = বাঁদিক থেকে ${p}-তম; ${p} ${dir === 'right' ? '+' : '−'} ${a} = ${t + 1}-তম`;
      } else {
        let i, a, dir;
        do { i = ri(0, n - 1); a = ri(2, 9); dir = pick(['left', 'right']); t = dir === 'right' ? i + a : i - a; } while (t < 0 || t >= n);
        en = `If ${M.en}, which letter will be the ${ord(a)} to the ${dir} of ${A[i]}?`; bn = `যদি ${M.bn}, তবে ${A[i]}-এর ${SIDE[dir]}ে ${a}-তম অক্ষর কোনটি?`;
        st = `নতুন সারিতে ${A[i]} আছে ${i + 1}-তম স্থানে; ${i + 1} ${dir === 'right' ? '+' : '−'} ${a} = ${t + 1}-তম`;
      }
      const ans = A[t];
      return mkS({
        en, bn, ans, wrong: wl(ans, [A[t + 1], A[t - 1], AZ[t], A[n - 1 - t]]),
        steps: ['আগে নতুন সারিটি লিখে ফেলো — পুরনো position আর খাটে না, কারণ অক্ষরগুলোর জায়গা বদলেছে', `নতুন সারি (${n}টি অক্ষর): ${A.join('')}`, st, `সেই স্থানে আছে ${ans}`],
        trick: 'অর্ধেক উল্টো হলে A–M অংশে i-তম অক্ষর = 14 − i (M→A); শুধু যে অংশে গণনা পড়ছে সেটুকু লিখলেই হয়।',
      });
    },
  },
  {
    id: 'samepos', lvl: 2, bn: 'সাজানোর পর একই স্থানে থাকা অক্ষর',
    gen() {
      const v = ri(0, 2);
      if (v < 2) {
        let w, so, same;
        do { w = pick(LONGW); so = w.split('').sort(); if (v === 1) so.reverse(); same = w.split('').map((c, i) => (so[i] === c ? i : -1)).filter((i) => i >= 0); } while (same.length > 4);
        const ans = String(same.length), other = (v ? [...so].reverse() : [...so].reverse());
        const sameOther = w.split('').filter((c, i) => other[i] === c).length;
        return mkS({
          en: `If the letters of the word ${w} are arranged in ${v ? 'reverse ' : ''}alphabetical order, how many letters will remain at the same position?`,
          bn: `${w} শব্দের অক্ষরগুলো ${v ? 'উল্টো ' : ''}alphabet-ক্রমে সাজালে কতগুলো অক্ষর আগের জায়গাতেই থাকবে?`,
          ans, wrong: wn(ans, [sameOther]),
          steps: [`আসল শব্দ: ${w.split('').join(' ')}`, `সাজানোর পর: ${so.join(' ')}`, 'দুই সারি উপর-নিচে রেখে প্রতিটি স্থান মেলাও — একই অক্ষর হলে সেটি জায়গা বদলায়নি', same.length ? `মিল: ${same.map((i) => `${i + 1}-তম স্থানে ${w[i]}`).join(', ')}` : 'কোনো স্থানে মিল নেই', `উত্তর ${ans}`],
          trick: 'দুই সারি উপর-নিচে লিখে কলাম ধরে মেলাও — মনে মনে করলে ভুল হয়।',
        });
      }
      let w, hit;
      do { w = pick(WORDS.filter((x) => x.length >= 5)); hit = w.split('').map((c, i) => (pos(c) === i + 1 || rpos(c) === i + 1 ? i : -1)).filter((i) => i >= 0); } while (hit.length > 3);
      const ans = String(hit.length);
      return mkS({
        en: `How many letters in the word ${w} are as far from the beginning of the word as they are from the beginning or the end of the English alphabet?`,
        bn: `${w} শব্দে এমন কতগুলো অক্ষর আছে, যেগুলো শব্দের শুরু থেকে ঠিক ততটা দূরে, যতটা alphabet-এর শুরু বা শেষ থেকে?`,
        ans, wrong: wn(ans, []),
        steps: [`শব্দে স্থান: ${w.split('').map((c, i) => `${c}=${i + 1}`).join(', ')}`, `alphabet-এ বাঁ/ডান position: ${w.split('').map((c) => `${c}=${pos(c)}/${rpos(c)}`).join(', ')}`, 'শব্দের স্থান যেকোনো একটি position-এর সমান হলেই অক্ষরটি গোনা হবে', hit.length ? `মিল: ${hit.map((i) => w[i]).join(', ')}` : 'কোনো মিল নেই', `উত্তর ${ans}`],
        trick: 'শব্দ ছোট (≤ 8 অক্ষর), তাই শুধু A–H আর S–Z অক্ষরগুলো দেখলেই চলে — বাকিরা কখনো মিলবে না।',
      });
    },
  },
  {
    id: 'pairs', lvl: 3, bn: 'অক্ষর-জোড়া (শব্দে ও alphabet-এ সমান ফাঁক)',
    gen() {
      let w, P, fw;
      do {
        w = pick(WORDS.filter((x) => x.length >= 5 && x.length <= 9));
        P = []; fw = 0;
        for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) { const d = pos(w[j]) - pos(w[i]); if (Math.abs(d) === j - i) { P.push([i, j]); if (d > 0) fw++; } }
      } while (P.length < 1 || P.length > 5);
      const ans = String(P.length);
      return mkS({
        en: `How many pairs of letters are there in the word ${w} which have as many letters between them in the word as in the English alphabet (in either direction)?`,
        bn: `${w} শব্দে এমন কতগুলো অক্ষর-জোড়া আছে, যাদের মাঝে শব্দে যতগুলো অক্ষর, alphabet-এও ঠিক ততগুলো (যেকোনো দিকে)?`,
        ans, wrong: wn(ans, [fw !== P.length ? fw : P.length + 1, P.length - 1, P.length + 2]),
        steps: [`position লেখো: ${w.split('').map((c) => `${c}${pos(c)}`).join(' ')}`, 'শর্ত: শব্দে দূরত্ব (j − i) = alphabet-এ দূরত্ব |pos পার্থক্য| — কারণ মাঝের অক্ষর = দূরত্ব − 1 দুই জায়গাতেই', 'প্রতিটি অক্ষর থেকে ডানে একে একে দেখো (1 ঘর দূরে → পার্থক্য 1, 2 ঘর দূরে → পার্থক্য 2 …)', `জোড়া: ${P.map(([i, j]) => `${w[i]}${w[j]} (দূরত্ব ${j - i})`).join(', ')}`, `মোট ${P.length}টি জোড়া${fw !== P.length ? ` (শুধু সামনের দিকে ${fw}টি — উল্টো দিকেরগুলোও ধরতে হবে)` : ''}`],
        trick: 'প্রতিটি অক্ষর থেকে শুধু ডানদিকে যাও; উল্টো দিকের জোড়া (যেমন O…M) মিস করা সবচেয়ে বড় ফাঁদ।',
      });
    },
  },
  {
    id: 'wordform', lvl: 2, bn: 'প্রদত্ত শব্দের অক্ষর দিয়ে শব্দ গঠন',
    gen() {
      let src, ok, near;
      do {
        src = pick(SRC);
        ok = WORDS.filter((w) => w.length >= 4 && deficit(src, w)[0] === 0);
        near = WORDS.filter((w) => w.length >= 4 && deficit(src, w)[0] === 1);
      } while (ok.length < 3 || near.length < 3);
      const can = Math.random() < 0.35;
      const ans = can ? pick(ok) : pick(near), wr = can ? sample(near, 3) : sample(ok, 3);
      const why = can ? deficit(src, wr[0])[1] : deficit(src, ans)[1];
      return mkS({
        en: can ? `Which of the following words can be formed using the letters of the word ${src} (each letter used only as many times as it appears)?` : `Which of the following words cannot be formed using the letters of the word ${src}?`,
        bn: can ? `${src} শব্দের অক্ষর দিয়ে (যে অক্ষর যতবার আছে ততবারই ব্যবহার করে) নিচের কোন শব্দটি গঠন করা যায়?` : `${src} শব্দের অক্ষর দিয়ে নিচের কোন শব্দটি গঠন করা যায় না?`,
        ans, wrong: wr,
        steps: [`${src}-এর অক্ষর গোনো: ${Object.entries(cnt(src)).map(([c, k]) => (k > 1 ? `${c}×${k}` : c)).join(' ')}`, 'প্রতিটি অপশনের প্রতিটি অক্ষর — এবং যতবার আছে ততবার — মূল শব্দে আছে কিনা দেখো', can ? `${wr[0]}: ${why} → বাদ` : `${ans}: ${why}`, can ? `${ans}-এর সব অক্ষর ${src}-এ পাওয়া যায়` : `বাকি অপশনগুলোর সব অক্ষর ${src}-এ আছে`, `উত্তর ${ans}`],
        trick: 'আগে মূল শব্দে নেই এমন "দুর্লভ" অক্ষর (K, W, Y, Z, J …) খোঁজো, তারপর দ্বিগুণ অক্ষর (EE, LL, SS) গুনে দেখো।',
      });
    },
  },
  {
    id: 'dictseq', lvl: 2, bn: 'Dictionary ক্রমের সঠিক সংখ্যা-ক্রম',
    gen() {
      const ws = sample(pick(DCL), 5), so = [...ws].sort(), num = (w) => ws.indexOf(w) + 1;
      const ansA = so.map(num), ans = ansA.join(', ');
      const swp = (i) => { const a = [...ansA]; [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(', '); };
      return mkS({
        en: `Arrange the following words in the order in which they appear in a dictionary: ${ws.map((w, i) => `(${i + 1}) ${w}`).join(', ')}`,
        bn: `নিচের শব্দগুলো dictionary-তে যে ক্রমে আসে সেই ক্রমে সাজাও: ${ws.map((w, i) => `(${i + 1}) ${w}`).join(', ')}`,
        ans, wrong: shuffle([0, 1, 2, 3].map(swp)).concat([[...ansA].reverse().join(', ')]),
        steps: ['সাধারণ prefix বাদ দিয়ে প্রথম আলাদা অক্ষর তুলনা করো', ...so.slice(0, 4).map((w, i) => dictWhy(w, so[i + 1])).slice(0, 3), `ক্রম: ${so.map((w) => `${w} (${num(w)})`).join(' → ')}`, `উত্তর ${ans}`],
        trick: 'প্রথম আর শেষ শব্দটা বের করলেই সাধারণত 2টি অপশন বাদ পড়ে যায়।',
      });
    },
  },
  {
    id: 'jumble', lvl: 2, bn: 'এলোমেলো অক্ষর থেকে অর্থপূর্ণ শব্দ',
    gen() {
      const v = ri(0, 2);
      if (v === 0) {
        const [w] = pick(JUMBLE.filter(([x]) => new Set(x).size === x.length && x.length <= 7)), lt = scramble(w).split('');
        const ansA = w.split('').map((c) => lt.indexOf(c) + 1), ans = ansA.join(' ');
        const swp = (i, j) => { const a = [...ansA]; [a[i], a[j]] = [a[j], a[i]]; return a.join(' '); };
        return mkS({
          en: `Select the combination of numbers so that the letters arranged accordingly form a meaningful word: ${lt.map((c, i) => `${c}(${i + 1})`).join(' ')}`,
          bn: `এমন সংখ্যা-ক্রম বাছো যাতে অক্ষরগুলো সেই ক্রমে সাজালে একটি অর্থপূর্ণ শব্দ হয়: ${lt.map((c, i) => `${c}(${i + 1})`).join(' ')}`,
          ans, wrong: [swp(0, 1), swp(1, 2), swp(2, 3), swp(0, w.length - 1)],
          steps: [`অক্ষরগুলো: ${lt.join(', ')}`, 'vowel-consonant মিলিয়ে চেনা শব্দ খোঁজো (প্রথমে সম্ভাব্য শুরুর অক্ষর ভাবো)', `শব্দ = ${w}`, `${w.split('').map((c) => `${c} → ${lt.indexOf(c) + 1}`).join(', ')}`, `উত্তর ${ans}`],
          trick: 'শব্দ বের না হলেও অপশনের প্রথম 2–3 সংখ্যা বসিয়ে দেখো — যে শুরুটা অর্থবহ, সেটিই উত্তর।',
        });
      }
      const [w, c] = pick(JUMBLE), lt = scramble(w);
      if (v === 1) {
        const ans = CAT[c][0], wr = CAT.filter((x, i) => i !== c).map((x) => x[0]);
        return mkS({
          en: `The letters ${lt} can be rearranged to form a meaningful word. The word is the name of —`,
          bn: `${lt} অক্ষরগুলো সাজালে একটি অর্থপূর্ণ শব্দ হয়। শব্দটি কোনটির নাম?`,
          ans, wrong: wr,
          steps: [`অক্ষর: ${lt.split('').join(', ')} (মোট ${w.length}টি)`, 'vowel ও সাধারণ শেষাংশ (-ER, -EY, -ET, -AN) দেখে শব্দ খোঁজো', `শব্দ = ${w}`, `${w} হলো ${CAT[c][1]} → উত্তর ${ans}`],
          trick: 'শেষাংশ চেনো: -KEY/-RET → প্রাণী, -ER/-OR/-IST → পেশা, -ET/-LE → জিনিস।',
        });
      }
      const k = ri(1, w.length), s = pick(['left', 'right']), idx = s === 'left' ? k - 1 : w.length - k, ans = w[idx];
      return mkS({
        en: `If the letters ${lt} are rearranged to form a meaningful word, which letter will be ${s === 'left' ? 'the ' + ord(k) + ' from the left' : 'the ' + ord(k) + ' from the right'}?`,
        bn: `${lt} অক্ষরগুলো সাজিয়ে অর্থপূর্ণ শব্দ বানালে ${SIDE[s]} থেকে ${k}-তম অক্ষর কোনটি হবে?`,
        ans, wrong: wl(ans, shuffle(lt.split('').filter((x) => x !== ans))),
        steps: [`অক্ষর: ${lt.split('').join(', ')}`, 'vowel-এর চারপাশে consonant বসিয়ে চেনা শব্দ খোঁজো', `শব্দ = ${w}`, `${SIDE[s]} থেকে ${k}-তম অক্ষর = ${ans}`],
        trick: 'শব্দটা চেনার পর আবার গুনে দেখো — ডানদিক থেকে গোনায় অনেকেই 1 ঘর ভুল করে।',
      });
    },
  },
  {
    id: 'wordop1', lvl: 2, bn: 'শব্দের অক্ষর বদলে নতুন অবস্থান',
    gen() {
      const w = pick(LONGW), key = pick(['next', 'prev', 'vc', 'opp', 'sort', 'rev', 'swap']), O = WOPS[key], nw = O.f(w);
      const k = ri(1, w.length), s = pick(['left', 'right']), idx = s === 'left' ? k - 1 : w.length - k, ans = nw[idx];
      return mkS({
        en: `If in the word ${w}, ${O.en}, which letter will be ${ord(k)} from the ${s} in the new arrangement?`,
        bn: `${w} শব্দে যদি ${O.bn}, তবে নতুন বিন্যাসে ${SIDE[s]} থেকে ${k}-তম অক্ষর কোনটি?`,
        ans, wrong: wl(ans, [w[idx], nw[idx + 1], nw[idx - 1], nw[w.length - 1 - idx]]),
        steps: [`আসল শব্দ: ${w.split('').join(' ')}`, `নিয়ম প্রয়োগ: ${O.bn}`, `নতুন: ${nw.split('').join(' ')}`, `${SIDE[s]} থেকে ${k}-তম = ${ans}`],
        trick: 'পুরো শব্দ না বদলে শুধু দরকারি স্থানের অক্ষরটি বদলাও (sort/rev ছাড়া বাকি নিয়মে স্থান বদলায় না)।',
      });
    },
  },
  {
    id: 'wordops2', lvl: 3, bn: 'দুই ধাপে শব্দ বদল (IBPS ধাঁচ)',
    gen() {
      const w = pick(LONGW), k1 = pick(['next', 'prev', 'vc', 'opp']), k2 = pick(['sort', 'rev', 'swap']), first = Math.random() < 0.5;
      const A = first ? WOPS[k1] : WOPS[k2], B = first ? WOPS[k2] : WOPS[k1], mid = A.f(w), nw = B.f(mid), v = ri(0, 2);
      let en, bn, ans, wrong, last;
      if (v === 0) {
        const k = ri(1, w.length), s = pick(['left', 'right']), idx = s === 'left' ? k - 1 : w.length - k;
        ans = nw[idx]; wrong = wl(ans, [mid[idx], WOPS[k2].f(w)[idx], nw[idx + 1], nw[idx - 1]]);
        en = `which letter will be ${ord(k)} from the ${s}?`; bn = `${SIDE[s]} থেকে ${k}-তম অক্ষর কোনটি?`; last = `${SIDE[s]} থেকে ${k}-তম = ${ans}`;
      } else if (v === 1) {
        const n = nw.split('').filter(isV).length; ans = String(n); wrong = wn(ans, [w.split('').filter(isV).length]);
        en = 'how many vowels will there be?'; bn = 'কতগুলো vowel থাকবে?'; last = `vowel: ${nw.split('').filter(isV).join(', ') || 'নেই'} → ${n}টি`;
      } else {
        const m = cnt(nw), rep = Object.keys(m).filter((c) => m[c] > 1), n = rep.length; ans = String(n); wrong = wn(ans, []);
        en = 'how many letters will appear more than once?'; bn = 'কতগুলো অক্ষর একাধিকবার আসবে?'; last = n ? `একাধিকবার: ${rep.join(', ')} → ${n}টি` : 'কোনো অক্ষর একাধিকবার নেই → 0';
      }
      return mkS({
        en: `In the word ${w}, first ${A.en}, and then ${B.en}. In the final arrangement, ${en}`,
        bn: `${w} শব্দে প্রথমে ${A.bn}, তারপর ${B.bn}। শেষ বিন্যাসে ${bn}`,
        ans, wrong,
        steps: [`আসল: ${w.split('').join(' ')}`, `ধাপ 1 (${A.bn}): ${mid.split('').join(' ')}`, `ধাপ 2 (${B.bn}): ${nw.split('').join(' ')}`, 'ধাপের ক্রম বদলালে ফল বদলাতে পারে, তাই প্রশ্নের ক্রমেই করতে হবে', last],
        trick: 'প্রতিটি ধাপের ফল আলাদা লাইনে লেখো; ধাপ উল্টে ফেলাই IBPS-এর ফাঁদ।',
      });
    },
  },
  {
    id: 'seqcond', lvl: 2, bn: 'অক্ষর-সংখ্যা-চিহ্নের সারিতে শর্ত গোনা',
    gen() {
      let s, C, hit;
      do { s = mkSeq(ri(18, 22)); C = pick(C2); hit = scan(s, C.f); } while (hit.length < 1 || hit.length > 5);
      const ans = String(hit.length);
      const loose = s.filter((c, i) => C.f(s[i - 1], c, s[i + 1]) || (kind(c) === kind(s[hit[0]]) && i > 0 && kind(s[i - 1]) === kind(s[hit[0] - 1]))).length;
      return mkS({
        en: `In the arrangement below, how many such ${C.en} are there? ${s.join(' ')}`,
        bn: `নিচের সারিতে ${C.bn} — এমন কতগুলো আছে? ${s.join(' ')}`,
        ans, wrong: wn(ans, [loose]),
        steps: ['শর্তের "মূল" জিনিস (যাকে গোনা হবে) আগে খুঁজে চিহ্ন দাও', 'তারপর তার ঠিক আগের/পরের ঘর পরীক্ষা করো — "immediately" মানে ঠিক পাশের ঘর', `মিলেছে: ${hit.map((i) => trip(s, i)).join(', ')}`, `উত্তর ${ans}`],
        trick: 'মূল জিনিসটা (যেমন vowel) সংখ্যায় কম হলে সেটি থেকেই শুরু করো — কম ঘর দেখতে হয়।',
      });
    },
  },
  {
    id: 'seqcond3', lvl: 3, bn: 'দুই-পাশের শর্ত (আগে ও পরে)',
    gen() {
      let s, C, hit, half;
      do { s = mkSeq(ri(20, 24)); C = pick(C3); hit = scan(s, C.f); half = scan(s, C.half); } while (hit.length < 1 || hit.length > 4 || half.length === hit.length);
      const ans = String(hit.length);
      return mkS({
        en: `In the arrangement below, how many such ${C.en} are there? ${s.join(' ')}`,
        bn: `নিচের সারিতে ${C.bn} — এমন কতগুলো আছে? ${s.join(' ')}`,
        ans, wrong: wn(ans, [half.length]),
        steps: ['দুই অংশের শর্ত: আগে প্রথম অংশ মেলে এমন সব ঘর বের করো', `প্রথম অংশ মেলে: ${half.map((i) => trip(s, i)).join(', ')} (${half.length}টি)`, 'এবার দ্বিতীয় অংশ (পরের/আগের ঘর) দিয়ে ছাঁকো — দুটো একসাথে সত্য হতে হবে', `দুটোই মেলে: ${hit.map((i) => trip(s, i)).join(', ')}`, `উত্তর ${ans}`],
        trick: `শুধু এক অংশ মিলিয়ে ${half.length} বলাই ফাঁদ — "and"/"but not" দুটো শর্তই পরীক্ষা করো।`,
      });
    },
  },
  {
    id: 'seqpos', lvl: 3, bn: 'মিশ্র সারিতে অবস্থান',
    gen() {
      const s = mkSeq(ri(20, 24)), n = s.length, v = ri(0, 3);
      let en, bn, t, st, arr = s;
      if (v === 0) {
        let b, bs, a, dir;
        do { b = ri(2, n - 2); bs = pick(['left', 'right']); a = ri(2, 9); dir = pick(['left', 'right']); t = comboIdx(n, b, bs, a, dir); } while (t < 0 || t >= n);
        const p = bs === 'left' ? b : n + 1 - b;
        en = `Which element is the ${ord(a)} to the ${dir} of the ${ord(b)} element from the ${bs} in the arrangement below?`; bn = `নিচের সারিতে ${SIDE[bs]} থেকে ${b}-তম উপাদানের ${SIDE[dir]}ে ${a}-তম উপাদান কোনটি?`;
        st = `${SIDE[bs]} থেকে ${b}-তম = বাঁদিক থেকে ${p}-তম (মোট ${n}; ডান থেকে হলে ${n} + 1 − ${b}); ${p} ${dir === 'right' ? '+' : '−'} ${a} = ${t + 1}`;
      } else if (v === 1) {
        arr = s.filter((c) => !isSym(c));
        const m = arr.length, k = ri(2, Math.min(12, m)); t = m - k;
        en = `If all the symbols are dropped from the arrangement below, which element will be the ${ord(k)} from the right?`; bn = `নিচের সারি থেকে সব symbol বাদ দিলে ডানদিক থেকে ${k}-তম উপাদান কোনটি হবে?`;
        st = `symbol বাদে সারি (${m}টি): ${arr.join(' ')}; ডান থেকে ${k}-তম = বাঁ থেকে ${m + 1 - k}-তম`;
      } else if (v === 2) {
        arr = s.filter((c) => !isDig(c));
        const m = arr.length, k = ri(2, Math.min(12, m)); t = k - 1;
        en = `If all the digits are dropped from the arrangement below, which element will be the ${ord(k)} from the left?`; bn = `নিচের সারি থেকে সব digit বাদ দিলে বাঁদিক থেকে ${k}-তম উপাদান কোনটি হবে?`;
        st = `digit বাদে সারি (${m}টি): ${arr.join(' ')}; বাঁ থেকে ${k}-তম গুনে দেখো`;
      } else {
        let k1, k2, i1, i2;
        do { k1 = ri(1, 10); k2 = ri(1, 10); i1 = k1 - 1; i2 = n - k2; } while (i2 - i1 < 4 || (i2 - i1) % 2);
        t = (i1 + i2) / 2;
        en = `Which element is exactly midway between the ${ord(k1)} element from the left and the ${ord(k2)} element from the right in the arrangement below?`; bn = `নিচের সারিতে বাঁদিক থেকে ${k1}-তম ও ডানদিক থেকে ${k2}-তম উপাদানের ঠিক মাঝখানে কোনটি?`;
        st = `বাঁ থেকে ${k1}-তম (স্থান ${i1 + 1}) ও ডান থেকে ${k2}-তম (স্থান ${i2 + 1}); মাঝ = (${i1 + 1} + ${i2 + 1}) ÷ 2 = ${t + 1}`;
      }
      const ans = arr[t];
      return mkS({
        en: `${en} ${s.join(' ')}`, bn: `${bn} ${s.join(' ')}`,
        ans, wrong: wsGen(ans, [arr[t + 1], arr[t - 1], s[t], arr[t + 2], arr[t - 2]], ['@', '7', 'K', '#', '3', 'M']),
        steps: ['সব হিসাব বাঁদিকের স্থান-সংখ্যায় আনো: ডান থেকে k-তম = (মোট + 1 − k)-তম, কারণ দুই দিকের গোনায় উপাদানটি নিজে একবার গোনা হয়', st, `সেই স্থানে আছে ${ans}`],
        trick: 'উপাদান বাদ দেওয়ার প্রশ্নে আগে নতুন সারিটি লিখে নাও — পুরনো স্থান-সংখ্যা আর খাটে না।',
      });
    },
  },
];

// ---------- figures ----------
const FIG_AZ = (() => {
  let b = '';
  for (let i = 0; i < 26; i++) {
    const r = i < 13 ? 0 : 1, c = i < 13 ? i : 25 - i, x = 18 + c * 28.5, y = 40 + r * 70;
    b += label(x, y, AZ[i], { size: 15, accent: [4, 9, 14, 19, 24].includes(i) });
    b += label(x, y + (r ? 22 : -20), String(i + 1), { size: 10, bold: false });
  }
  for (let c = 0; c < 13; c++) b += seg([18 + c * 28.5, 50], [18 + c * 28.5, 100], { w: 1 });
  return svgWrap(b, 'A থেকে M উপরে, N থেকে Z নিচে উল্টো করে — উপর-নিচের প্রতিটি জোড়া বিপরীত অক্ষর (যোগফল 27)', 400, 140);
})();

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: alphabet-এর position ও EJOTY', lvl: 1, drill: ['kth', 'posval'],
    points: [
      'প্রশ্ন দেখতে কেমন: "বাঁদিক থেকে 18-তম অক্ষর কোনটি?", "ডানদিক থেকে গুনলে K কত নম্বরে?" — অর্থাৎ অক্ষরের ক্রমিক নম্বর নিয়ে খেলা।',
      'বাঁদিক থেকে position: A = 1, B = 2, …, Z = 26। এটাই সব প্রশ্নের ভিত্তি।',
      'EJOTY মুখস্থ করো: E = 5, J = 10, O = 15, T = 20, Y = 25। যেকোনো অক্ষর এর থেকে 1–2 ঘর দূরে।',
      'ডানদিক থেকে position = 27 − বাঁদিকের position। কেন কাজ করে: মোট 26টি অক্ষর; একটি অক্ষরের বাঁয়ে (p − 1)টি, ডানে (26 − p)টি, তাই ডান থেকে তার নম্বর 26 − p + 1 = 27 − p।',
      'বিপরীত জোড়া (A↔Z, B↔Y …): দুটির position-এর যোগফল 27। উপরের ছবিতে উপর-নিচের অক্ষরগুলোই জোড়া।',
      'মনে রাখার কৌশল: AZ BY CX DW EV FU GT HS IR JQ KP LO MN — "BoY", "GT road", "HSBC bank", "LOve", "MaN"।',
    ],
    formula: ['Position from right = 27 − Position from left', 'Opposite letter of X = letter at position (27 − pos(X))', 'E = 5, J = 10, O = 15, T = 20, Y = 25 (EJOTY)'],
    fig: FIG_AZ,
    exs: [
      { q: 'বাঁদিক থেকে 18-তম অক্ষর কোনটি?', steps: ['EJOTY: T = 20', '18 = 20 − 2', 'T থেকে 2 ঘর পিছনে: S, R', 'উত্তর R'] },
      { q: 'ডানদিক থেকে 9-তম অক্ষর কোনটি? তার বিপরীত অক্ষর কী?', steps: ['ডান থেকে 9-তম = বাঁ থেকে 27 − 9 = 18-তম = R', 'R-এর বিপরীত = 27 − 18 = 9-তম = I', 'যাচাই: IR জোড়া (তালিকায় আছে) ✓'] },
    ],
  },
  {
    t: 'ডানে/বাঁয়ে সরা, মাঝের অক্ষর ও মাঝে কতগুলো', lvl: 1, drill: ['kthcombo', 'midway', 'between'],
    points: [
      '"X-এর ডানে 5-তম" মানে X-এর position + 5; "বাঁয়ে 5-তম" মানে − 5। কেন: alphabet বাঁ থেকে ডানে লেখা, ডানে গেলে নম্বর বাড়ে।',
      'সব হিসাব প্রথমে বাঁদিকের position-এ আনো (ডান থেকে k-তম = 27 − k), তারপর + / − করো।',
      'দুই অক্ষরের ঠিক মাঝের অক্ষর = (p₁ + p₂) ÷ 2। কেন: মাঝের বিন্দু দুই দিক থেকে সমান দূরে — গড় ঠিক সেটাই।',
      'দুই অক্ষরের মাঝে কতগুলো অক্ষর = |p₁ − p₂| − 1। কেন: পার্থক্যে শেষ অক্ষরটিও গোনা হয়, মাঝে সেটি পড়ে না।',
      'সাধারণ ভুল: "ডান থেকে" গোনার সময় 26 − k করা (সঠিক 27 − k)।',
    ],
    formula: ['k-th to the right of X = pos(X) + k', 'k-th to the left of X = pos(X) − k', 'Midway letter = (p1 + p2) / 2', 'Letters between = |p1 − p2| − 1'],
    exs: [
      { q: 'ডানদিক থেকে 10-তম অক্ষরের বাঁয়ে 6-তম অক্ষর কোনটি?', steps: ['ডান থেকে 10-তম = বাঁ থেকে 27 − 10 = 17-তম (Q)', 'বাঁয়ে 6-তম = 17 − 6 = 11', '11-তম = K'] },
      { q: 'D ও R-এর ঠিক মাঝে কোন অক্ষর, আর তাদের মাঝে কতগুলো অক্ষর?', steps: ['D = 4, R = 18', 'মাঝ = (4 + 18) ÷ 2 = 11 = K', 'মাঝে অক্ষর = 18 − 4 − 1 = 13', 'যাচাই: K থেকে D ও R দুই দিকেই 7 ঘর ✓'] },
    ],
  },
  {
    t: 'উল্টো ও পরিবর্তিত alphabet', lvl: 2, drill: ['revcombo', 'modalpha'],
    points: [
      'উল্টো alphabet (Z → A)-এ বাঁদিক থেকে i-তম অক্ষর = সাধারণ alphabet-এর (27 − i)-তম, অর্থাৎ উল্টো সারির প্রতিটি অক্ষর সাধারণ সারির "বিপরীত"।',
      'কৌশল: প্রশ্নটা সাধারণ সারির মতো সমাধান করে প্রাপ্ত position p বের করো; উল্টো সারিতে উত্তর = 27 − p-তম অক্ষর।',
      'অর্ধেক উল্টো (A–M উল্টো): প্রথম 13টি স্থানে M, L, K … A; i-তম (i ≤ 13) অক্ষর = 14 − i-তম। N–Z আগের মতোই।',
      'অক্ষর বাদ দিলে (vowel বা প্রতি দ্বিতীয় অক্ষর) নতুন সারি লিখে নাও — কারণ বাদ পড়া অক্ষরের পরের সবার position সরে যায়।',
      'কেন নতুন সারি লেখা জরুরি: position-সূত্রগুলো (27 − k ইত্যাদি) শুধু পূর্ণ 26-অক্ষরের সারিতে খাটে; নতুন সারিতে মোট সংখ্যা n হলে ডান থেকে k-তম = n + 1 − k।',
    ],
    formula: ['Reverse alphabet: i-th letter = opposite of i-th letter', 'First half reversed: i-th letter (i ≤ 13) = letter at (14 − i)', 'In a row of n items: k-th from right = (n + 1 − k)-th from left'],
    exs: [
      { q: 'alphabet উল্টো লিখলে বাঁদিক থেকে 8-তম অক্ষরের ডানে 5-তম অক্ষর কোনটি?', steps: ['উল্টো সারিতে স্থান = 8 + 5 = 13', '13-তম উল্টো অক্ষর = সাধারণ 27 − 13 = 14-তম', '= N'] },
      { q: 'alphabet থেকে সব vowel বাদ দিলে ডানদিক থেকে 6-তম অক্ষর কোনটি?', steps: ['vowel বাদে অক্ষর = 21টি: BCDFGHJKLMNPQRSTVWXYZ', 'ডান থেকে 6-তম = বাঁ থেকে 21 + 1 − 6 = 16-তম', 'গুনে: … R(14) S(15) T(16)', 'উত্তর T'] },
    ],
  },
  {
    t: 'Dictionary ক্রম ও alphabet-ক্রমের শব্দ', lvl: 1, drill: ['dict', 'dictseq', 'inorder'],
    points: [
      'Dictionary ক্রম: প্রথম অক্ষর মেলাও; এক হলে দ্বিতীয়, তারপর তৃতীয় … — প্রথম যেখানে আলাদা, সেখানেই ঠিক হয়।',
      'কেন কাজ করে: dictionary শব্দগুলোকে বাঁদিক থেকে অক্ষর ধরে ধরে সাজায়, তাই আগের মিল থাকা অংশ ক্রমে কোনো প্রভাব ফেলে না।',
      'একটি শব্দ অন্যটির শুরু হলে (MARK, MARKET) ছোট শব্দটি আগে আসে — কারণ "কিছু না" যেকোনো অক্ষরের আগে।',
      'সব শব্দের সাধারণ prefix (যেমন PRE-, CON-) কেটে বাদ দাও; বাকি অংশ তুলনা করো।',
      '"অক্ষর alphabet-ক্রমে আছে" মানে শব্দের প্রতিটি অক্ষর আগেরটির সমান বা পরে (যেমন ALMOST: A ≤ L ≤ M ≤ O ≤ S ≤ T)।',
    ],
    exs: [
      { q: 'সাজাও: (1) PRESS (2) PREACH (3) PRETEND (4) PRESENT (5) PREFER', steps: ['সাধারণ prefix PRE বাদ: SS, ACH, TEND, SENT, FER', '4র্থ অক্ষর তুলনা: A < F < S = S < T', 'S-এর দুটিতে 5ম অক্ষর: E (PRESENT) < S (PRESS)', 'ক্রম: PREACH, PREFER, PRESENT, PRESS, PRETEND → 2, 5, 4, 1, 3'] },
      { q: 'কোন শব্দের অক্ষর alphabet-ক্রমে আছে: FIRST, FRIST? (প্রথমটি দেখো)', steps: ['F(6) I(9) R(18) S(19) T(20)', 'প্রতিটি সংখ্যা আগেরটির চেয়ে বড়', 'তাই FIRST-এর অক্ষর alphabet-ক্রমে'] },
    ],
  },
  {
    t: 'শব্দের ভিতরে অক্ষর: জোড়া গোনা ও একই স্থান', lvl: 2, drill: ['pairs', 'samepos'],
    points: [
      'অক্ষর-জোড়া প্রশ্ন: শব্দে দুটি অক্ষরের মাঝে যতগুলো অক্ষর, alphabet-এও যদি ঠিক ততগুলো থাকে, তবে সেটি একটি জোড়া।',
      'শর্তটা সহজ করে লেখো: শব্দে দূরত্ব (স্থান-পার্থক্য) = alphabet-এ দূরত্ব (position-পার্থক্য)। কেন: দুই জায়গাতেই মাঝের অক্ষর = দূরত্ব − 1।',
      'পদ্ধতি: প্রতিটি অক্ষরের নিচে position লেখো; প্রথম অক্ষর থেকে ডানে 1, 2, 3 … ঘর দূরের অক্ষরের সাথে পার্থক্য মেলাও; তারপর দ্বিতীয় অক্ষর থেকে … ।',
      'দুই দিকই গুনতে হয় (যেমন শব্দে M…O এবং O…M দুটোই জোড়া, যদি দূরত্ব মেলে)।',
      '"সাজানোর পর একই স্থানে" প্রশ্নে আসল ও সাজানো সারি উপর-নিচে লিখে কলাম ধরে মেলাও।',
    ],
    exs: [
      { q: 'MONKEY শব্দে কতগুলো অক্ষর-জোড়া?', steps: ['M13 O15 N14 K11 E5 Y25', 'M-N: শব্দে দূরত্ব 2, alphabet-এ |13 − 14| = 1 ✗; O-N: দূরত্ব 1, পার্থক্য 1 ✓', 'M-O: দূরত্ব 1, পার্থক্য 2 ✗; M-K: দূরত্ব 3, পার্থক্য 2 ✗; N-K: দূরত্ব 1, পার্থক্য 3 ✗', 'বাকি জোড়াগুলোতেও মিল নেই → উত্তর 1 (ON)'] },
    ],
  },
  {
    t: 'শব্দ গঠন ও এলোমেলো অক্ষর থেকে শব্দ', lvl: 2, drill: ['wordform', 'jumble'],
    points: [
      'শব্দ গঠন: অপশনের প্রতিটি অক্ষর মূল শব্দে থাকতে হবে, এবং যতবার লাগে ততবার থাকতে হবে।',
      'কেন দ্রুত হয়: একটি অনুপস্থিত অক্ষর পেলেই অপশন বাদ — পুরো শব্দ মেলাতে হয় না।',
      'আগে দুর্লভ অক্ষর (K, W, Y, Z, J, V, Q) খোঁজো, তারপর দ্বিগুণ অক্ষর (EE, SS, LL) গোনো।',
      'এলোমেলো অক্ষর: vowel কটি আছে দেখো; সাধারণ শুরু/শেষ (-ER, -EY, -ET, -ION, -AN, PL-, BR-, CH-) খোঁজো।',
      'সংখ্যা-ক্রম অপশন থাকলে শব্দ না পেলেও অপশনের প্রথম 2–3টি অক্ষর বসিয়ে দেখো — অর্থহীন শুরু বাদ।',
    ],
    exs: [
      { q: 'DEPARTMENT থেকে কোনটি গঠন করা যায় না: TRADE, PARENT, TEMPT, PAINT?', steps: ['DEPARTMENT: D E×2 P A R T×2 M N', 'TRADE ✓, PARENT ✓ (E 1টি, T 1টি)', 'TEMPT: T×2, E, M, P ✓', "PAINT: 'I' অক্ষরটি DEPARTMENT-এ নেই → উত্তর PAINT"] },
      { q: 'K Y E N O M অক্ষর থেকে শব্দ', steps: ['vowel: E, O', 'শেষে -EY বসিয়ে দেখো: _ _ _ _ E Y', 'বাকি M, O, N, K → MONKEY'] },
    ],
  },
  {
    t: 'শব্দের অক্ষর বদলে নতুন বিন্যাস (Bank ধাঁচ)', lvl: 3, drill: ['wordop1', 'wordops2'],
    points: [
      'নিয়ম ধরে শব্দটা নতুন করে লেখো, তারপর প্রশ্ন করা স্থান গোনো।',
      '"প্রতিটি অক্ষর পরের অক্ষরে বদলাও" — স্থান বদলায় না, শুধু অক্ষর বদলায়; তাই শুধু দরকারি স্থানের অক্ষর বদলালেই চলে।',
      '"alphabet-ক্রমে সাজাও", "উল্টো লেখো", "জোড়ায় অদলবদল" — স্থান বদলায়, তাই পুরো নতুন সারি লেখা জরুরি।',
      'দুই ধাপের প্রশ্নে ক্রম মানতেই হবে: আগে বদলে পরে সাজানো আর আগে সাজিয়ে পরে বদলানো আলাদা ফল দিতে পারে (vowel/consonant নিয়মে)।',
      'কেন: vowel/consonant-ভিত্তিক নিয়মে কোন অক্ষর কী হবে তা নির্ভর করে সেই মুহূর্তের অক্ষরের উপর।',
    ],
    exs: [
      { q: 'PLANET-এ প্রতিটি vowel পরের অক্ষরে ও consonant আগের অক্ষরে বদলে alphabet-ক্রমে সাজালে ডান থেকে 2য় অক্ষর?', steps: ['P→O, L→K, A→B, N→M, E→F, T→S', 'নতুন: O K B M F S', 'সাজিয়ে: B F K M O S', 'ডান থেকে 2য় = O'] },
    ],
  },
  {
    t: 'অক্ষর-সংখ্যা-চিহ্নের মিশ্র সারি', lvl: 2, drill: ['seqcond', 'seqcond3', 'seqpos'],
    points: [
      'সারিতে অক্ষর, digit ও symbol মেশানো থাকে; প্রশ্ন হয় শর্ত মেলানো উপাদান গোনা বা অবস্থান বের করা।',
      '"immediately followed by" মানে ঠিক পরের ঘর; "immediately preceded by" মানে ঠিক আগের ঘর।',
      'পদ্ধতি: যাকে গোনা হবে (মূল উপাদান) আগে চিহ্নিত করো, তারপর পাশের ঘর পরীক্ষা করো। কেন: মূল উপাদান সাধারণত কম, তাই কম ঘর দেখতে হয়।',
      'দুই অংশের শর্তে ("preceded by … and followed by …") দুটোই সত্য হতে হবে; "but not" থাকলে দ্বিতীয় অংশ মিথ্যা হতে হবে।',
      'উপাদান বাদ দিলে (সব symbol বাদ) নতুন সারি লিখে তারপর গোনো; ডান থেকে k-তম = (মোট + 1 − k)-তম।',
    ],
    formula: ['k-th from right = (n + 1 − k)-th from left', 'Midway element = ((i1 + i2) / 2)-th element'],
    exs: [
      { q: 'সারি: R 4 E K @ 7 A M 3 # U P 9 $ — কতগুলো vowel-এর ঠিক পরে consonant?', steps: ['vowel খোঁজো: E, A, U', 'E-এর পরে K (consonant) ✓; A-এর পরে M ✓; U-এর পরে P ✓', 'উত্তর 3'] },
      { q: 'একই সারিতে কতগুলো digit-এর ঠিক আগে consonant এবং ঠিক পরে symbol?', steps: ['digit: 4, 7, 3, 9', '4: আগে R ✓, পরে E ✗; 7: আগে @ ✗', '3: আগে M ✓, পরে # ✓; 9: আগে P ✓, পরে $ ✓', 'উত্তর 2'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['kthcombo', 'modalpha', 'pairs', 'seqcond3', 'wordops2'],
    points: [
      'EJOTY + বিপরীত জোড়া মুখস্থ থাকলে position-এর প্রশ্ন 10 সেকেন্ডে হয়।',
      'ডান-বাঁ মেশানো প্রশ্ন: সব বাঁদিকের position-এ রূপান্তর → ডানে +, বাঁয়ে − → উত্তর।',
      'উল্টো alphabet: সাধারণভাবে সমাধান করে শেষে বিপরীত অক্ষর নাও।',
      'শব্দ গঠন: দুর্লভ অক্ষর → দ্বিগুণ অক্ষর → বাকি; প্রথম অমিলেই অপশন বাদ।',
      'অক্ষর-জোড়া: প্রতিটি অক্ষর থেকে শুধু ডানদিকে দেখো এবং |পার্থক্য| ব্যবহার করো — দুই দিক একসাথে ধরা পড়ে।',
      'মিশ্র সারি: অপশন দেখে নাও; মূল উপাদান সংখ্যায় কম হলে সেখান থেকে শুরু করো।',
    ],
    exs: [
      { q: 'বাঁদিক থেকে 20-তম অক্ষরের বাঁয়ে 7-তম অক্ষরের বিপরীত অক্ষর কোনটি?', steps: ['20 − 7 = 13 = M', 'বিপরীত = 27 − 13 = 14 = N', 'উত্তর N (MN জোড়া)'] },
    ],
  },
];

const notes = {
  concept: [
    'Alphabet-এর প্রতিটি অক্ষরের দুটি নম্বর: বাঁদিক থেকে p (A = 1) এবং ডানদিক থেকে 27 − p (A = 26)।',
    'EJOTY (5, 10, 15, 20, 25) হলো পথের মাইলফলক — যেকোনো অক্ষর এর থেকে সর্বোচ্চ 2 ঘর দূরে।',
    'বিপরীত অক্ষর = 27 − p; জোড়া AZ BY CX DW EV FU GT HS IR JQ KP LO MN।',
    'ডানে সরা = position যোগ, বাঁয়ে সরা = বিয়োগ — কারণ alphabet বাঁ থেকে ডানে বাড়ে।',
    'মাঝের অক্ষর = position-এর গড়; মাঝে অক্ষর সংখ্যা = পার্থক্য − 1।',
    'সারি পরিবর্তন হলে (উল্টো, অর্ধেক উল্টো, অক্ষর বাদ) নতুন সারি লিখে নতুন position গোনো।',
    'Dictionary ক্রম: প্রথম অমিল অক্ষরই ক্রম ঠিক করে; ছোট শব্দ (prefix) আগে।',
    'অক্ষর-জোড়া: শব্দের স্থান-পার্থক্য = alphabet-এর position-পার্থক্য (দুই দিকেই)।',
    'শব্দ গঠন: অক্ষর এবং তার সংখ্যা দুটোই মূল শব্দে থাকতে হবে।',
    'মিশ্র সারি: "immediately" মানে ঠিক পাশের ঘর; দুই অংশের শর্তে দুটোই মেলাতে হবে।',
  ],
  patterns: [
    { name: 'k-তম অক্ষর (বাঁ/ডান)', identify: 'দেখলেই বুঝবে: "…th letter from the left/right"', method: ['বাঁ হলে সরাসরি position', 'ডান হলে 27 − k', 'EJOTY দিয়ে অক্ষর'], shortcut: 'Right k-th = Left (27 − k)-th', trap: '26 − k করা', ex: { q: 'ডান থেকে 7-তম অক্ষর?', steps: ['27 − 7 = 20', '20 = T'] }, types: ['kth'] },
    { name: 'ডান/বাঁ মেশানো অবস্থান', identify: '"…th to the right of the …th from the left"', method: ['আগে ভিত্তি অক্ষরটির বাঁদিকের position', 'ডানে +, বাঁয়ে −'], shortcut: 'pos = base ± k', trap: 'ভিত্তি ডান থেকে হলে রূপান্তর ভুলে যাওয়া', ex: { q: 'বাঁ থেকে 11-তম অক্ষরের ডানে 8-তম?', steps: ['11 + 8 = 19', '19 = S'] }, types: ['kthcombo'] },
    { name: 'বিপরীত অক্ষর / ডান position', identify: '"opposite letter", "position from the right end"', method: ['27 − p'], shortcut: 'জোড়া তালিকা মুখস্থ', ex: { q: 'G-এর বিপরীত?', steps: ['G = 7', '27 − 7 = 20 = T (GT road)'] }, types: ['posval'] },
    { name: 'মাঝের অক্ষর', identify: '"exactly midway between"', method: ['দুটি position বের করো', 'গড় নাও'], shortcut: 'Midway = (p1 + p2)/2', ex: { q: 'F ও T-এর মাঝ?', steps: ['(6 + 20)/2 = 13', '= M'] }, types: ['midway'] },
    { name: 'মাঝে কতগুলো অক্ষর', identify: '"how many letters between"', method: ['পার্থক্য − 1'], trap: '"including both" হলে পার্থক্য + 1', ex: { q: 'C ও W-এর মাঝে কটি অক্ষর?', steps: ['23 − 3 = 20', '20 − 1 = 19'] }, types: ['between'] },
    { name: 'উল্টো alphabet-এ অবস্থান', identify: '"if the alphabet is written in reverse order"', method: ['সাধারণ সারির মতো স্থান বের করো', 'উত্তর = সেই স্থানের অক্ষরের বিপরীত'], shortcut: 'Reverse i-th = opposite of normal i-th', ex: { q: 'উল্টো alphabet-এ বাঁ থেকে 5-তম?', steps: ['সাধারণ 5-তম = E', 'বিপরীত = V'] }, types: ['revcombo'] },
    { name: 'অর্ধেক উল্টো / অক্ষর বাদ দেওয়া alphabet', identify: '"first half reversed", "vowels dropped", "every alternate letter dropped"', method: ['নতুন সারি লেখো', 'নতুন মোট n দিয়ে ডান থেকে = n + 1 − k'], trap: 'পুরনো 27 − k সূত্র লাগানো', ex: { q: 'A–M উল্টো লিখলে বাঁ থেকে 4-তম?', steps: ['14 − 4 = 10', '10 = J'] }, types: ['modalpha'] },
    { name: 'Dictionary ক্রমে n-তম শব্দ', identify: '"arranged in dictionary order, which comes third/last"', method: ['সাধারণ prefix বাদ', 'প্রথম অমিল অক্ষর তুলনা'], ex: { q: 'STAMP, STAFF, STAGE — কোনটি প্রথম?', steps: ['ST A বাদ: MP, FF, GE', 'F < G < M', 'STAFF প্রথম'] }, types: ['dict'] },
    { name: 'Dictionary সংখ্যা-ক্রম', identify: 'শব্দের পাশে (1)…(5) এবং অপশনে সংখ্যার ক্রম', method: ['প্রথম ও শেষ শব্দ বের করো', 'অপশন বাদ দাও'], shortcut: 'প্রথম শব্দ দিয়েই প্রায়ই 2টি অপশন বাদ', ex: { q: '(1) BREAK (2) BRAIN (3) BRAVE', steps: ['BRA-: BRAIN (I) < BRAVE (V)', 'তারপর BRE-: BREAK', '2, 3, 1'] }, types: ['dictseq'] },
    { name: 'alphabet-ক্রমে অক্ষর থাকা শব্দ', identify: '"letters are in alphabetical order"', method: ['পরপর জোড়া তুলনা', 'প্রথম ভাঙনেই বাদ'], ex: { q: 'GHOST-এর অক্ষর alphabet-ক্রমে?', steps: ['G7 H8 O15 S19 T20', 'বাড়ছে → হ্যাঁ'] }, types: ['inorder'] },
    { name: 'অক্ষর-জোড়া গোনা', identify: '"as many letters between them in the word as in the alphabet"', method: ['position লেখো', 'প্রতিটি অক্ষর থেকে ডানে দূরত্ব d-তে |পার্থক্য| = d কিনা দেখো'], trap: 'উল্টো দিকের জোড়া বাদ পড়া', ex: { q: 'STRONG-এ কটি জোড়া?', steps: ['S19 T20 R18 O15 N14 G7', 'ST (1,1) ✓, SR (2,1) ✗, TR (1,2) ✗, RO (1,3) ✗, ON (1,1) ✓', 'SO (3,4) ✗, TO (2,5) ✗, RN (2,4) ✗ … বাকিগুলোও ✗', 'উত্তর 2 (ST, ON)'] }, types: ['pairs'] },
    { name: 'সাজানোর পর একই স্থানে অক্ষর', identify: '"arranged alphabetically, how many remain at the same position"', method: ['আসল ও সাজানো সারি উপর-নিচে', 'কলাম মেলাও'], ex: { q: 'BRAIN সাজালে?', steps: ['BRAIN / ABINR', 'কলাম: B-A, R-B, A-I, I-N, N-R', 'কোনোটি মেলে না → 0'] }, types: ['samepos'] },
    { name: 'শব্দ গঠন করা যায় / যায় না', identify: '"which word cannot be formed from the letters of …"', method: ['মূল শব্দের অক্ষর গুনে লেখো', 'অপশনে দুর্লভ ও দ্বিগুণ অক্ষর পরীক্ষা'], trap: 'অক্ষর আছে কিন্তু সংখ্যায় কম — যেমন EE লাগবে, আছে একটি E', ex: { q: 'EXAMINATION থেকে MOTION হয়?', steps: ['O লাগবে 2টি', 'EXAMINATION-এ O 1টি', 'হয় না'] }, types: ['wordform'] },
    { name: 'এলোমেলো অক্ষর থেকে শব্দ / বিভাগ', identify: '"rearrange to form a meaningful word", "the word is the name of a …"', method: ['vowel গোনো', 'সাধারণ শেষাংশ বসাও', 'শব্দ বের করে প্রশ্নের উত্তর'], ex: { q: 'L E T T O B', steps: ['শেষে -LE: _ _ _ _ L E', 'B O T T → BOTTLE', 'বিভাগ: জিনিস'] }, types: ['jumble'] },
    { name: 'নির্দিষ্ট অক্ষর দিয়ে অর্থপূর্ণ শব্দ (কতগুলো সম্ভব)', identify: '"using the 2nd, 4th, 6th and 8th letters of the word, how many meaningful words can be formed? If none, answer X; if more than one, answer M"', method: ['নির্দিষ্ট স্থানের অক্ষর তুলে লেখো', 'সব সম্ভাব্য অর্থপূর্ণ শব্দ ভাবো', 'একটি হলে তার চাওয়া অক্ষর, একাধিক হলে M, না হলে X'], trap: 'একটি শব্দ পেয়েই থেমে যাওয়া — anagram (যেমন EARTH/HEART) থাকলে উত্তর M', ex: { q: 'TEMPORARY শব্দের 1ম, 2য়, 5ম ও 9ম অক্ষর দিয়ে কটি শব্দ?', steps: ['অক্ষর: T, E, O, Y', 'TOYE? অর্থহীন; YETO? অর্থহীন', 'অর্থপূর্ণ শব্দ নেই → উত্তর X'] } },
    { name: 'শব্দের অক্ষর বদলে নতুন অবস্থান', identify: '"each vowel is changed to the next letter… then arranged alphabetically"', method: ['ধাপে ধাপে নতুন শব্দ লেখো', 'তারপর স্থান গোনো'], trap: 'ধাপের ক্রম উল্টে ফেলা', ex: { q: 'GARDEN-এ প্রতিটি অক্ষর পরের অক্ষরে বদলে বাঁ থেকে 3য়?', steps: ['G→H, A→B, R→S …', 'HBSEFO', '3য় = S'] }, types: ['wordop1', 'wordops2'] },
    { name: 'মিশ্র সারিতে শর্ত গোনা', identify: '"how many such consonants are immediately preceded by a digit…"', method: ['মূল উপাদান চিহ্নিত', 'আগের/পরের ঘর মেলাও', 'দুই শর্ত হলে দুটোই'], ex: { q: '3 K # E 7 M @ — কতগুলো consonant-এর আগে digit?', steps: ['consonant: K, M', 'K-এর আগে 3 ✓, M-এর আগে 7 ✓', 'উত্তর 2'] }, types: ['seqcond', 'seqcond3'] },
    { name: 'মিশ্র সারিতে অবস্থান ও বাদ দেওয়া', identify: '"which element is 5th to the right of the 12th from the left", "if all symbols are dropped"', method: ['বাদ থাকলে নতুন সারি', 'n + 1 − k সূত্র', 'ডানে +, বাঁয়ে −'], ex: { q: '20 উপাদানের সারিতে ডান থেকে 6-তম কোন স্থানে?', steps: ['20 + 1 − 6 = 15', 'বাঁ থেকে 15-তম'] }, types: ['seqpos'] },
  ],
  mistakes: [
    'ডান থেকে position = 26 − k ধরা (সঠিক 27 − k)।',
    '"মাঝে কতগুলো" প্রশ্নে পার্থক্যকেই উত্তর ধরা (− 1 করতে হয়)।',
    'উল্টো/পরিবর্তিত alphabet-এ পুরনো position ব্যবহার করা।',
    'Dictionary ক্রমে ছোট শব্দকে (MARK) বড় শব্দের (MARKET) পরে বসানো।',
    'অক্ষর-জোড়ায় শুধু সামনের দিকের জোড়া গোনা।',
    'শব্দ গঠনে দ্বিগুণ অক্ষরের সংখ্যা না গোনা।',
    'দুই ধাপের শব্দ-বদলে ধাপের ক্রম উল্টে ফেলা।',
    'মিশ্র সারিতে "immediately" না মেনে দূরের উপাদান ধরা।',
  ],
  revise: [
    'EJOTY: E5 J10 O15 T20 Y25',
    'Right position = 27 − Left position',
    'Opposite pairs: AZ BY CX DW EV FU GT HS IR JQ KP LO MN',
    'Right of X = +, Left of X = −',
    'Midway = (p1 + p2)/2; Between = |p1 − p2| − 1',
    'Reverse alphabet answer = opposite of normal answer',
    'First half reversed: i-th = (14 − i)-th',
    'n items in a row: k-th from right = (n + 1 − k)-th from left',
    'Dictionary: first differing letter decides; prefix word first',
    'Letter pair: word gap = alphabet gap (both directions)',
    'Word formation: check rare letters, then double letters',
    'Mixed sequence: find the main element first, then neighbours',
  ],
};

const calcs = [
  {
    id: 'letter', name: 'অক্ষর ↔ position, বিপরীত অক্ষর', fields: [{ k: 'x', l: 'অক্ষর বা সংখ্যা (1–26)', d: 'R', text: true }],
    run: ({ x }) => {
      const s = String(x).trim().toUpperCase();
      const p = /^\d+$/.test(s) ? +s : s.length === 1 && isLet(s) ? pos(s) : 0;
      if (p < 1 || p > 26) return null;
      const c = L(p);
      return { ans: `${c}: বাঁ থেকে ${p}, ডান থেকে ${27 - p}, বিপরীত ${opp(c)}`, steps: [`বাঁ position = ${p} (কাছের EJOTY: ${L(Math.max(5, Math.round(p / 5) * 5))} = ${Math.max(5, Math.round(p / 5) * 5)})`, `ডান position = 27 − ${p} = ${27 - p}`, `বিপরীত অক্ষর = 27 − ${p} = ${27 - p}-তম = ${opp(c)}`] };
    },
  },
  {
    id: 'pairs', name: 'অক্ষর-জোড়া গণনা', fields: [{ k: 'w', l: 'শব্দ', d: 'MONKEY', text: true }],
    run: ({ w }) => {
      const s = String(w).toUpperCase().replace(/[^A-Z]/g, '');
      if (s.length < 2) return null;
      const P = [];
      for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) if (Math.abs(pos(s[j]) - pos(s[i])) === j - i) P.push(`${s[i]}${s[j]}`);
      return { ans: `${P.length}টি জোড়া`, steps: [`position: ${s.split('').map((c) => c + pos(c)).join(' ')}`, 'শর্ত: শব্দে দূরত্ব = |position পার্থক্য|', P.length ? `জোড়া: ${P.join(', ')}` : 'কোনো জোড়া নেই'] };
    },
  },
  {
    id: 'dict', name: 'Dictionary ক্রমে সাজাও', fields: [{ k: 'w', l: 'শব্দগুলো (কমা দিয়ে)', d: 'PRESS, PREACH, PRETEND, PRESENT, PREFER', text: true }],
    run: ({ w }) => {
      const ws = String(w).toUpperCase().split(/[,\s]+/).filter((x) => /^[A-Z]+$/.test(x));
      if (ws.length < 2) return null;
      const so = [...ws].sort();
      return { ans: so.join(' → '), steps: [...so.slice(0, -1).map((a, i) => dictWhy(a, so[i + 1])), `ক্রম: ${so.join(', ')}`] };
    },
  },
];

export default { id: 'alphabet', icon: 'A→', en: 'Alphabet Test & Word Order', bn: 'বর্ণমালা পরীক্ষা ও শব্দ বিন্যাস', color: '#0e7490', types, lessons, notes, calcs };
