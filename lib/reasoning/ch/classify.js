import { pos, L, opp, sample } from '../kit.js';
import { ri, pick, shuffle, mkS } from '../../util.js';
import { PAIRS, relText } from './analogy.js';

// ---------- helpers ----------
const retry = (f) => { for (let i = 0; i < 3000; i++) { const r = f(); if (r) return r; } throw new Error('retry failed'); };
const ok = (p) => p >= 1 && p <= 26;
const sg = (k) => (k < 0 ? `−${-k}` : `+${k}`);
const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const isSq = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
const isCube = (n) => n >= 0 && Math.round(Math.cbrt(n)) ** 3 === n;
const digits = (n) => String(n).split('').map(Number);
const dsum = (n) => digits(n).reduce((a, b) => a + b, 0);
const dprod = (n) => digits(n).reduce((a, b) => a * b, 1);
const isTri = (n) => isSq(8 * n + 1);
const VOW = 'AEIOU';
const hasV = (s) => [...s].some((c) => VOW.includes(c));

// minority index of a boolean feature, or -1 if the feature does not single out exactly one item
const minority = (vals) => {
  const t = vals.filter(Boolean).length;
  if (t === 1) return vals.indexOf(true);
  if (t === vals.length - 1) return vals.indexOf(false);
  return -1;
};
// true when no feature in `feats` singles out an item other than `ans`
const clean = (items, ans, feats) => feats.every((f) => { const m = minority(items.map(f)); return m === -1 || m === ans; });
const NUMF = [isPrime, isSq, isCube, (n) => n % 2 === 0, (n) => n % 3 === 0, (n) => n % 4 === 0, (n) => n % 5 === 0, (n) => n % 7 === 0, (n) => n % 9 === 0, (n) => n % 11 === 0, (n) => n % 13 === 0, (n) => String(n).length > 2, isTri];

const OQ = (list) => {
  const v = ri(0, 2);
  return {
    en: [`Select the odd one out: ${list}`, `Three of the following four are alike in a certain way and one is different. Pick the odd one out. ${list}`, `Which one does not belong to the group? ${list}`][v],
    bn: [`বেমানানটি বেছে নাও: ${list}`, `নিচের চারটির মধ্যে তিনটি একভাবে সদৃশ, একটি আলাদা — সেটি বেছে নাও। ${list}`, `কোনটি দলের সাথে খাপ খায় না? ${list}`][v],
  };
};
// build an odd-one-out MCQ from 3 "good" items + 1 odd item
function oddQ({ good, odd, show = String, feats = [], steps, trick }) {
  const items = shuffle([...good, odd]), ans = items.indexOf(odd);
  if (new Set(items.map(show)).size < 4) return null;
  if (!clean(items, ans, feats)) return null;
  const strs = items.map(show);
  return mkS({ ...OQ(strs.join(', ')), ans: show(odd), wrong: strs.filter((_, i) => i !== ans), steps, trick });
}

const PR2 = Array.from({ length: 190 }, (_, i) => i + 11).filter(isPrime);
const FAKEP = [51, 57, 87, 91, 93, 111, 119, 133, 143, 161, 169, 187, 203, 209, 217, 221, 247, 253, 289, 299, 323, 69, 77, 39, 49];

// ================= word category bank =================
// name | members | foil name | foil members
const WSETS = `তার-বাদ্যযন্ত্র (string instruments)|Sitar,Violin,Guitar,Sarod,Veena,Cello|বায়ু-বাদ্যযন্ত্র (wind)|Flute,Shehnai,Trumpet,Clarinet,Saxophone
গ্রহ (planet)|Mercury,Venus,Mars,Jupiter,Saturn,Neptune|গ্রহ নয় (নক্ষত্র/উপগ্রহ)|Moon,Sun,Titan,Europa
পূর্ববাহিনী নদী (বঙ্গোপসাগরে পড়ে)|Ganga,Godavari,Krishna,Mahanadi,Kaveri|পশ্চিমবাহিনী নদী (আরব সাগরে পড়ে)|Narmada,Tapti,Sabarmati,Mahi
মাটির নিচে জন্মায় এমন সবজি|Potato,Carrot,Radish,Beetroot,Turnip|মাটির উপরে জন্মায় এমন সবজি|Brinjal,Cabbage,Pumpkin,Cauliflower,Okra
স্তন্যপায়ী (mammal)|Whale,Bat,Dolphin,Elephant,Kangaroo,Tiger|স্তন্যপায়ী নয়|Shark,Penguin,Crocodile,Ostrich,Frog
উড়তে পারে না এমন পাখি|Ostrich,Emu,Kiwi,Penguin,Cassowary|উড়তে পারে এমন পাখি|Eagle,Sparrow,Pigeon,Parrot,Crow
ফল|Mango,Apple,Banana,Guava,Papaya,Litchi|সবজি|Potato,Spinach,Cabbage,Onion
দৈর্ঘ্যের একক|Metre,Mile,Furlong,Yard,Inch,Kilometre|ভরের একক|Gram,Pound,Tonne,Quintal
ধাতু (metal)|Iron,Copper,Zinc,Silver,Gold,Aluminium|অধাতু (non-metal)|Sulphur,Carbon,Phosphorus,Iodine
ভারতের রাজ্য|Bihar,Kerala,Odisha,Punjab,Assam,Goa|কেন্দ্রশাসিত অঞ্চল (UT)|Chandigarh,Puducherry,Lakshadweep,Ladakh
শরীরের ভেতরের অঙ্গ|Heart,Liver,Kidney,Lungs,Pancreas,Spleen|শরীরের বাইরের অঙ্গ|Nose,Ear,Elbow,Knee,Chin
রামধনুর রং|Red,Orange,Yellow,Green,Blue,Violet,Indigo|রামধনুতে নেই এমন রং|Pink,Brown,Black,White,Grey
তৃণভোজী (herbivore)|Cow,Deer,Goat,Horse,Rabbit,Giraffe|মাংসাশী (carnivore)|Tiger,Lion,Wolf,Leopard,Hyena
পতঙ্গ (insect, ছয় পা)|Ant,Bee,Butterfly,Mosquito,Housefly,Cockroach|পতঙ্গ নয় (ছয় পা নেই)|Spider,Scorpion,Centipede,Earthworm
31 দিনের মাস|January,March,May,July,August,October,December|31 দিনের নয় এমন মাস|April,June,September,November,February
রবি শস্য (শীতকালীন)|Wheat,Barley,Mustard,Gram,Peas|খরিফ শস্য (বর্ষাকালীন)|Rice,Maize,Cotton,Jowar,Groundnut
শাস্ত্রীয় নৃত্য (classical)|Kathak,Kathakali,Odissi,Kuchipudi,Bharatanatyam,Manipuri|লোকনৃত্য (folk)|Bihu,Garba,Bhangra,Ghoomar,Lavani
বল দিয়ে খেলা|Cricket,Football,Hockey,Tennis,Volleyball,Basketball|বল ছাড়া খেলা|Chess,Carrom,Badminton,Boxing,Archery
দ্বিমাত্রিক (2D) আকার|Square,Circle,Triangle,Rectangle,Rhombus,Pentagon|ত্রিমাত্রিক (3D) ঘনবস্তু|Cube,Sphere,Cone,Cylinder,Prism
মহাসাগর (ocean)|Pacific Ocean,Atlantic Ocean,Indian Ocean,Arctic Ocean|সাগর (sea)|Arabian Sea,Red Sea,Black Sea,Caspian Sea
সাধারণ তাপমাত্রায় গ্যাস|Oxygen,Nitrogen,Hydrogen,Helium,Neon,Chlorine|সাধারণ তাপমাত্রায় তরল|Mercury,Bromine,Water,Petrol
লেখার সরঞ্জাম|Pen,Pencil,Chalk,Marker,Crayon|লেখার সরঞ্জাম নয়|Eraser,Sharpener,Ruler,Stapler
এশিয়ার দেশ|India,Japan,Nepal,Thailand,Iran,Vietnam|আফ্রিকার দেশ|Kenya,Nigeria,Ghana,Ethiopia,Uganda
"আনন্দিত" অর্থের শব্দ|Glad,Cheerful,Joyful,Delighted,Merry|"দুঃখিত" অর্থের শব্দ|Gloomy,Sorrowful,Dejected,Miserable
"সাহসী" অর্থের শব্দ|Bold,Courageous,Fearless,Valiant,Daring|"ভীরু" অর্থের শব্দ|Timid,Cowardly,Fearful,Meek
পায়ে পরার জিনিস|Sandal,Boot,Slipper,Shoe,Sneaker|পায়ে পরার নয়|Glove,Cap,Scarf,Belt
কম্পিউটারের input device|Keyboard,Mouse,Scanner,Microphone,Joystick|output device|Monitor,Printer,Speaker,Projector
উভচর (amphibian)|Frog,Toad,Salamander,Newt|সরীসৃপ (reptile)|Lizard,Snake,Crocodile,Tortoise
রত্ন (gemstone)|Diamond,Ruby,Emerald,Sapphire,Topaz|ধাতু|Gold,Silver,Platinum,Copper
শস্য (cereal)|Rice,Wheat,Maize,Barley,Millet|ডাল (pulse)|Lentil,Moong,Arhar,Urad
রাজ্যের রাজধানী|Patna,Jaipur,Bhopal,Lucknow,Kolkata,Chennai|রাজধানী নয় এমন বড় শহর|Indore,Kanpur,Surat,Nagpur,Coimbatore
আঘাতে বাজে এমন যন্ত্র (percussion)|Tabla,Drum,Mridangam,Dholak,Pakhawaj|আঘাতে বাজে না|Harmonium,Sitar,Flute,Veena
কিছু মাপার যন্ত্র|Thermometer,Barometer,Hygrometer,Anemometer,Ammeter|দেখার যন্ত্র (মাপে না)|Microscope,Telescope,Periscope,Binoculars
জলযান|Ship,Boat,Yacht,Submarine,Ferry|স্থলযান|Train,Bus,Truck,Tram
সময়ের একক|Second,Minute,Hour,Week,Decade|সময়ের একক নয়|Metre,Litre,Gram,Ampere
হাড় (bone)|Skull,Femur,Rib,Tibia,Humerus|পেশি (muscle)|Biceps,Triceps,Deltoid,Hamstring
মাছ|Rohu,Catla,Hilsa,Pomfret,Salmon|নামে মাছ কিন্তু মাছ নয়|Prawn,Crab,Starfish,Jellyfish,Octopus
মহাদেশ|Asia,Africa,Europe,Antarctica|দেশ|India,Brazil,Canada,China
ফুল|Rose,Lotus,Jasmine,Lily,Marigold,Sunflower|গাছ (tree)|Neem,Banyan,Peepal,Teak
রান্নার বাসন|Pan,Kettle,Ladle,Spatula,Tawa|আসবাব (furniture)|Chair,Table,Sofa,Bed,Almirah`.split('\n').map((l) => { const [n, m, fn, fm] = l.split('|'); return { n, m: m.split(','), fn, fm: fm.split(',') }; });

// ================= number-pair / triple rules =================
const R = (id, f, lab, e) => ({ id, f, lab, e });
const PR1 = [
  R('sq', (n) => n * n, 'n → n²', (n) => `${n}² = ${n * n}`),
  R('cu', (n) => n ** 3, 'n → n³', (n) => `${n}³ = ${n ** 3}`),
  R('sqp1', (n) => n * n + 1, 'n → n² + 1', (n) => `${n}² + 1 = ${n * n + 1}`),
  R('sqm1', (n) => n * n - 1, 'n → n² − 1', (n) => `${n}² − 1 = ${n * n - 1}`),
  R('cum1', (n) => n ** 3 - 1, 'n → n³ − 1', (n) => `${n}³ − 1 = ${n ** 3 - 1}`),
  R('cup1', (n) => n ** 3 + 1, 'n → n³ + 1', (n) => `${n}³ + 1 = ${n ** 3 + 1}`),
  R('nn1', (n) => n * (n + 1), 'n → n(n + 1)', (n) => `${n} × ${n + 1} = ${n * (n + 1)}`),
  R('x7', (n) => 7 * n, 'n → 7n', (n) => `${n} × 7 = ${7 * n}`),
  R('x8', (n) => 8 * n, 'n → 8n', (n) => `${n} × 8 = ${8 * n}`),
  R('x9', (n) => 9 * n, 'n → 9n', (n) => `${n} × 9 = ${9 * n}`),
];
const PR3 = [
  R('cumn', (n) => n ** 3 - n, 'n → n³ − n', (n) => `${n}³ − ${n} = ${n ** 3 - n}`),
  R('cupn', (n) => n ** 3 + n, 'n → n³ + n', (n) => `${n}³ + ${n} = ${n ** 3 + n}`),
  R('cusq', (n) => n ** 3 + n * n, 'n → n³ + n²', (n) => `${n}³ + ${n}² = ${n ** 3 + n * n}`),
  R('sqn1', (n) => n * n + n + 1, 'n → n² + n + 1', (n) => `${n}² + ${n} + 1 = ${n * n + n + 1}`),
  R('tsqm1', (n) => 2 * n * n - 1, 'n → 2n² − 1', (n) => `2 × ${n}² − 1 = ${2 * n * n - 1}`),
  R('nsqmn', (n) => n * n - n, 'n → n² − n', (n) => `${n}² − ${n} = ${n * n - n}`),
];
const TR = [
  R('xy', (x, y) => x * y, 'তৃতীয় = ১ম × ২য়', (x, y) => `${x} × ${y} = ${x * y}`),
  R('xy2', (x, y) => (x + y) * 2, 'তৃতীয় = (১ম + ২য়) × 2', (x, y) => `(${x} + ${y}) × 2 = ${(x + y) * 2}`),
  R('ssq', (x, y) => x * x + y * y, 'তৃতীয় = ১ম² + ২য়²', (x, y) => `${x}² + ${y}² = ${x * x + y * y}`),
  R('x2y', (x, y) => x * x + y, 'তৃতীয় = ১ম² + ২য়', (x, y) => `${x}² + ${y} = ${x * x + y}`),
  R('sqs', (x, y) => (x + y) ** 2, 'তৃতীয় = (১ম + ২য়)²', (x, y) => `(${x} + ${y})² = ${(x + y) ** 2}`),
  R('xypx', (x, y) => x * y + x, 'তৃতীয় = ১ম × ২য় + ১ম', (x, y) => `${x} × ${y} + ${x} = ${x * y + x}`),
];

const gapv = (s) => [...s].slice(1).map((c, i) => pos(c) - pos(s[i])).join(',');
const showGaps = (s) => `${s}: ${[...s].map((c) => `${c}(${pos(c)})`).join(' ')} → ফাঁক ${gapv(s).split(',').map(Number).map(sg).join(', ')}`;
const word = (p) => p.join('');

const types = [
  {
    id: 'cprime', lvl: 1, bn: 'মৌলিক সংখ্যা বনাম যৌগিক সংখ্যা',
    gen: () => retry(() => {
      const v = Math.random() < 0.7;
      const good = v ? sample(PR2, 3) : sample(FAKEP, 3), odd = v ? pick(FAKEP) : pick(PR2);
      if (good.includes(odd)) return null;
      const fac = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return `${i} × ${n / i}`; return ''; };
      return oddQ({
        good, odd, feats: NUMF.filter((f) => f !== isPrime),
        steps: [
          'প্রতিটি সংখ্যার উৎপাদক খোঁজো (√n পর্যন্ত মৌলিক দিয়ে ভাগ করে)',
          v ? `${good.join(', ')} — কোনো উৎপাদক নেই, তাই মৌলিক` : `${good.map((n) => `${n} = ${fac(n)}`).join(', ')} — যৌগিক`,
          v ? `${odd} = ${fac(odd)} — যৌগিক` : `${odd}-এর কোনো উৎপাদক নেই — মৌলিক`,
          'কেন কাজ করে: n যৌগিক হলে তার একটা উৎপাদক √n-এর চেয়ে ছোট হবেই, তাই √n পর্যন্ত পরীক্ষাই যথেষ্ট',
          `উত্তর ${odd}`,
        ],
        trick: '91 = 7×13, 119 = 7×17, 133 = 7×19, 143 = 11×13, 187 = 11×17, 209 = 11×19, 221 = 13×17 — "মৌলিকের মতো দেখতে" যৌগিক সংখ্যাগুলো মুখস্থ রাখো।',
      });
    }),
  },
  {
    id: 'csq', lvl: 1, bn: 'পূর্ণবর্গ / পূর্ণঘন বনাম অন্যটি',
    gen: () => retry(() => {
      const cube = Math.random() < 0.4;
      const ns = cube ? sample([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 4) : sample(Array.from({ length: 28 }, (_, i) => i + 4), 4);
      const good = ns.slice(0, 3).map((n) => (cube ? n ** 3 : n * n)), b = ns[3], odd = (cube ? b ** 3 : b * b) + pick([-1, 1, 2, -2]);
      return oddQ({
        good, odd, feats: NUMF.filter((f) => f !== (cube ? isCube : isSq)),
        steps: [
          `প্রতিটি সংখ্যা কোনো পূর্ণ${cube ? 'ঘন' : 'বর্গ'} কিনা দেখো`,
          `${good.map((g) => `${g} = ${Math.round(cube ? Math.cbrt(g) : Math.sqrt(g))}${cube ? '³' : '²'}`).join(', ')}`,
          `${odd} — ${cube ? `${b}³ = ${b ** 3}` : `${b}² = ${b * b}`}-এর কাছাকাছি, কিন্তু নিজে পূর্ণ${cube ? 'ঘন' : 'বর্গ'} নয়`,
          `কেন কাজ করে: পূর্ণবর্গের একক অঙ্ক কখনো 2, 3, 7, 8 হয় না — তাই একক অঙ্কেই অনেক সময় ধরা পড়ে`,
          `উত্তর ${odd}`,
        ],
        trick: 'পূর্ণবর্গের একক অঙ্ক শুধু 0, 1, 4, 5, 6, 9 — একক অঙ্ক 2, 3, 7, 8 দেখলেই সেটা বর্গ নয়।',
      });
    }),
  },
  {
    id: 'cdiv', lvl: 1, bn: 'একটি সংখ্যা দিয়ে বিভাজ্য নয়',
    gen: () => retry(() => {
      const k = pick([3, 4, 6, 7, 8, 9, 11, 12, 13]), good = sample(Array.from({ length: 30 }, (_, i) => (i + 3) * k).filter((n) => n < 400), 3);
      const odd = pick(good) + pick([1, 2, -1, -2, k > 5 ? 3 : 1]);
      if (odd % k === 0) return null;
      return oddQ({
        good, odd, feats: NUMF,
        steps: [
          `সংখ্যাগুলোর মধ্যে সাধারণ উৎপাদক খোঁজো`,
          `${good.map((g) => `${g} = ${k} × ${g / k}`).join(', ')} — সবগুলো ${k} দিয়ে বিভাজ্য`,
          `${odd} ÷ ${k} = ${Math.floor(odd / k)}, ভাগশেষ ${((odd % k) + k) % k} — বিভাজ্য নয়`,
          `কেন কাজ করে: তিনটি সংখ্যার একটা সাধারণ গুণ (${k}-এর গুণিতক) থাকলে, যেটায় সেটা নেই সেটাই বেমানান`,
          `উত্তর ${odd}`,
        ],
        trick: 'বিভাজ্যতার নিয়ম: 3/9 — অঙ্কের যোগফল; 4 — শেষ দুই অঙ্ক; 8 — শেষ তিন অঙ্ক; 11 — একান্তর অঙ্কের যোগের পার্থক্য।',
      });
    }),
  },
  {
    id: 'cgap', lvl: 1, bn: 'অক্ষরগুচ্ছে একই ফাঁক (ACE, GIK …)',
    gen: () => retry(() => {
      const len = pick([3, 3, 4]), gs = Array.from({ length: len - 1 }, () => pick([-1, 1]) * ri(1, 4));
      const mkG = (g) => {
        const cum = [0]; g.forEach((d) => cum.push(cum[cum.length - 1] + d));
        const lo = 1 - Math.min(...cum), hi = 26 - Math.max(...cum);
        if (lo > hi) return null;
        const st = ri(lo, hi);
        return word(cum.map((c) => L(st + c)));
      };
      const good = [mkG(gs), mkG(gs), mkG(gs)], j = ri(0, len - 2), og = [...gs]; og[j] += pick([-1, 1]);
      if (og[j] === 0) return null;
      const odd = mkG(og);
      if (!odd || good.some((g) => !g)) return null;
      return oddQ({
        good, odd, feats: [hasV, (s) => VOW.includes(s[0])],
        steps: [
          'প্রতিটি গুচ্ছের অক্ষরগুলোর position ও পরপর ফাঁক লেখো',
          ...good.map(showGaps),
          showGaps(odd) + ' — আলাদা',
          'কেন কাজ করে: তিনটি গুচ্ছ একই ফাঁকের ছাঁচে তৈরি; ছাঁচ ভাঙা গুচ্ছই বেমানান',
          `উত্তর ${odd}`,
        ],
        trick: 'শুধু প্রথম দুই অক্ষরের ফাঁক মেলাও — তিনটে মিলে একটা না মিললে সেটাই প্রায় উত্তর; না হলে পরের ফাঁক।',
      });
    }),
  },
  {
    id: 'cword', lvl: 1, bn: 'শব্দের শ্রেণিবিভাগ (word classification)',
    gen: () => retry(() => {
      const s = pick(WSETS), good = sample(s.m, 3), odd = pick(s.fm);
      if (good.includes(odd)) return null;
      return oddQ({
        good, odd,
        steps: [
          'প্রতিটি শব্দ কোন দলের তা ভাবো',
          `${good.join(', ')} — ${s.n}`,
          `${odd} — ${s.fn}`,
          'কেন কাজ করে: যে বৈশিষ্ট্য তিনটির মধ্যে আছে কিন্তু চতুর্থটিতে নেই, সেটাই শ্রেণিবিভাগের ভিত্তি — সবচেয়ে নির্দিষ্ট (narrow) দলটা খোঁজো',
          `উত্তর ${odd}`,
        ],
        trick: 'প্রথমে বড় দল (প্রাণী/বস্তু) দেখো, তারপর ছোট দল (পাখি → উড়তে পারে কিনা) — যত নির্দিষ্ট, তত নিশ্চিত।',
      });
    }),
  },
  {
    id: 'cdsum', lvl: 2, bn: 'অঙ্কের যোগফল / গুণফল একই',
    gen: () => retry(() => {
      const prodV = Math.random() < 0.35, f = prodV ? dprod : dsum, lab = prodV ? 'অঙ্কগুলোর গুণফল' : 'অঙ্কগুলোর যোগফল';
      const three = Math.random() < 0.6, nums = three ? Array.from({ length: 900 }, (_, i) => i + 100) : Array.from({ length: 90 }, (_, i) => i + 10);
      const t = f(pick(nums)), pool = nums.filter((n) => f(n) === t && !/0/.test(String(n)));
      if (pool.length < 3 || t < 4) return null;
      const good = sample(pool, 3), oddPool = nums.filter((n) => Math.abs(f(n) - t) === 1 && !/0/.test(String(n)) && !good.includes(n));
      if (!oddPool.length) return null;
      const odd = pick(oddPool), op = prodV ? ' × ' : ' + ';
      return oddQ({
        good, odd, feats: [...NUMF, (n) => String(n).length === 3],
        steps: [
          `সরাসরি গুণ/বর্গ মেলে না, তাই প্রতিটির ${lab} দেখো`,
          good.map((g) => `${digits(g).join(op)} = ${t}`).join('; '),
          `${odd}: ${digits(odd).join(op)} = ${f(odd)}`,
          `কেন কাজ করে: সংখ্যাগুলো আলাদা দেখতে হলেও তাদের অঙ্কের ${prodV ? 'গুণফল' : 'যোগফল'} একই — এটাই লুকানো মিল`,
          `উত্তর ${odd}`,
        ],
        trick: 'মৌলিক/বর্গ/বিভাজ্যতা কোনোটা না মিললে অঙ্কের যোগফল লেখো — SSC-তে এটা খুব প্রিয় ছদ্মবেশ।',
      });
    }),
  },
  {
    id: 'cpair', lvl: 2, bn: 'সংখ্যা-জোড়ার বেমানান (odd pair)',
    gen: () => pairQ(PR1, 2),
  },
  {
    id: 'copp', lvl: 2, bn: 'অক্ষর-জোড়া: বিপরীত / একই ফাঁক',
    gen: () => retry(() => {
      const v = ri(0, 1);
      const oppP = (a) => L(a) + L(27 - a), gapP = (a, k) => L(a) + L(a + k);
      const isOpp = (s) => pos(s[0]) + pos(s[1]) === 27;
      let good, odd, rule, k;
      if (v === 0) {
        const as = sample(Array.from({ length: 25 }, (_, i) => i + 1).filter((a) => a !== 13.5), 4);
        good = as.slice(0, 3).map(oppP); const a = as[3], d = pick([-1, 1]); if (!ok(27 - a + d) || 27 - a + d === a) return null; odd = L(a) + L(27 - a + d);
        rule = 'প্রতিটি জোড়ার দুই অক্ষরের position যোগফল 27 (বিপরীত অক্ষর)';
      } else {
        k = pick([-1, 1]) * ri(2, 6); const as = sample(Array.from({ length: 26 }, (_, i) => i + 1).filter((a) => ok(a + k) && ok(a + k + 1) && ok(a + k - 1)), 4);
        if (as.length < 4) return null;
        good = as.slice(0, 3).map((a) => gapP(a, k)); odd = gapP(as[3], k + pick([-1, 1]));
        if (odd[0] === odd[1]) return null;
        rule = `প্রতিটি জোড়ায় ২য় অক্ষর = ১ম অক্ষর ${sg(k)}`;
      }
      const g = (s) => pos(s[1]) - pos(s[0]);
      return oddQ({
        good, odd, feats: [isOpp, hasV, (s) => g(s) > 0, (s) => Math.abs(g(s)) === Math.abs(g(good[0]))],
        steps: [
          'প্রতিটি জোড়ার দুই অক্ষরের position লেখো',
          [...good, odd].map((s) => `${s}: ${pos(s[0])}, ${pos(s[1])} (যোগ ${pos(s[0]) + pos(s[1])}, ফাঁক ${sg(g(s))})`).join('; '),
          `নিয়ম: ${rule}; ${odd} এটা মানে না`,
          'কেন কাজ করে: জোড়ার দুই অক্ষরের সম্পর্ক (যোগফল বা ফাঁক) তিনটিতে একই হলে সেটাই দলের নিয়ম',
          `উত্তর ${odd}`,
        ],
        trick: 'জোড়া দেখলেই দুটো জিনিস যাচাই: যোগফল 27 কিনা, আর ফাঁক সমান কিনা।',
      });
    }),
  },
  {
    id: 'ctriple', lvl: 2, bn: 'সংখ্যা-গুচ্ছ (triplet) বেমানান',
    gen: () => retry(() => {
      const r = pick(TR), xs = Array.from({ length: 4 }, () => [ri(2, 11), ri(2, 11)]);
      const good = xs.slice(0, 3).map(([x, y]) => [x, y, r.f(x, y)]), [ox, oy] = xs[3], oz = r.f(ox, oy) + pick([-2, -1, 1, 2, 3]);
      if (oz <= 0) return null;
      const odd = [ox, oy, oz], show = (t) => `(${t.join(', ')})`;
      const feats = TR.filter((g) => g.id !== r.id).map((g) => (t) => g.f(t[0], t[1]) === t[2]);
      return oddQ({
        good, odd, show, feats,
        steps: [
          'প্রতিটি সেটে প্রথম দুই সংখ্যা দিয়ে তৃতীয়টা বানানোর চেষ্টা করো',
          good.map((t) => r.e(t[0], t[1])).join('; '),
          `নিয়ম: ${r.lab}; কিন্তু ${r.e(ox, oy)} ≠ ${oz}`,
          'কেন কাজ করে: তিনটি সেটে একই অপারেশন মেলায় নিয়মটা নিশ্চিত; চতুর্থটায় না মিললে সেটাই বেমানান',
          `উত্তর ${show(odd)}`,
        ],
        trick: 'প্রথমে ১ম × ২য় দেখো (সবচেয়ে সাধারণ), তারপর বর্গের যোগ; এক-দুই কম/বেশিই বেমানানের চিহ্ন।',
      });
    }),
  },
  {
    id: 'cwpair', lvl: 2, bn: 'শব্দ-জোড়ার বেমানান (odd word pair)',
    gen: () => retry(() => {
      const k = pick([...new Set(PAIRS.map((p) => p.k))]), same = PAIRS.filter((p) => p.k === k);
      if (same.length < 3) return null;
      const rev = same.length >= 4 && Math.random() < 0.3, four = sample(same, 4);
      const g3 = four.slice(0, 3), others = PAIRS.filter((p) => p.g !== g3[0].g && !g3.some((g) => g.a === p.a || g.b === p.b));
      const odd = rev ? { ...four[3], a: four[3].b, b: four[3].a } : pick(others);
      const good = g3;
      const show = (p) => `${p.a} : ${p.b}`;
      return oddQ({
        good, odd, show,
        steps: [
          'প্রতিটি জোড়ার সম্পর্ক এক বাক্যে বলো',
          good.map((p) => relText(p)).join('; '),
          rev ? `${show(odd)} — একই ধরনের শব্দ, কিন্তু ক্রম উল্টো (${odd.a} আগে), তাই সম্পর্কের দিক আলাদা` : `${show(odd)} — ${relText(odd)}; সম্পর্ক আলাদা`,
          'কেন কাজ করে: জোড়ার শ্রেণিবিভাগে শব্দের বিষয় নয়, দুই শব্দের সম্পর্ক ও তার দিক মেলাতে হয়',
          `উত্তর ${show(odd)}`,
        ],
        trick: 'প্রতিটি জোড়ায় একই বাক্য ("A কাজ করে B দিয়ে") বসাও — যেখানে বাক্য অর্থহীন বা উল্টো, সেটাই বেমানান।',
      });
    }),
  },
  {
    id: 'cnl', lvl: 2, bn: 'অক্ষর-সংখ্যা জোড়া (C3, F6 …)',
    gen: () => retry(() => {
      const v = ri(0, 2), f = [(p) => p, (p) => 27 - p, (p) => 2 * p][v], lab = ['অক্ষরের position', 'অক্ষরের reverse position (27 − position)', 'অক্ষরের position × 2'][v];
      const ps = sample(Array.from({ length: 26 }, (_, i) => i + 1), 4), mkI = (p, n) => `${L(p)}${n}`;
      const good = ps.slice(0, 3).map((p) => mkI(p, f(p))), on = f(ps[3]) + pick([-1, 1, 2]);
      if (on <= 0) return null;
      const odd = mkI(ps[3], on), feats = [(s) => VOW.includes(s[0]), (s) => Number(s.slice(1)) % 2 === 0, (s) => Number(s.slice(1)) > 9, (s) => Number(s.slice(1)) === pos(s[0]), (s) => Number(s.slice(1)) === 27 - pos(s[0])];
      return oddQ({
        good, odd, feats,
        steps: [
          'প্রতিটি জোড়ায় অক্ষরের position ও পাশের সংখ্যা মিলিয়ে দেখো',
          good.map((s) => `${s}: ${s[0]} → ${f(pos(s[0]))}`).join('; '),
          `নিয়ম: সংখ্যা = ${lab}; ${odd}-এ ${odd[0]} → ${f(pos(odd[0]))}, কিন্তু দেওয়া ${on}`,
          'কেন কাজ করে: অক্ষর ও সংখ্যা একসাথে থাকলে সংখ্যাটা প্রায় সবসময় অক্ষরের position থেকে তৈরি',
          `উত্তর ${odd}`,
        ],
        trick: 'EJOTY দিয়ে position মিলিয়ে নাও; না মিললে 27 − position (reverse) দেখো।',
      });
    }),
  },
  {
    id: 'cmulti', lvl: 3, bn: 'বহু-বৈশিষ্ট্যের সংখ্যা বেমানান (বর্গের ধরন, n² ± 1, গুণিতক)',
    gen: () => retry(() => {
      const v = ri(0, 4);
      let good, odd, sGood, sOdd, why, extra = [];
      if (v === 0) {
        const odds = sample([3, 5, 7, 9, 11, 13, 15, 17, 19], 3), ev = pick([4, 6, 8, 10, 12, 14, 16, 18]);
        good = odds.map((n) => n * n); odd = ev * ev; sGood = `${odds.map((n) => `${n}²`).join(', ')} — বিজোড় সংখ্যার বর্গ`; sOdd = `${ev}² — জোড় সংখ্যার বর্গ`; why = 'সবগুলোই পূর্ণবর্গ, তাই "বর্গ" দিয়ে আলাদা হয় না — এক ধাপ গভীরে (কোন সংখ্যার বর্গ) যেতে হয়';
        extra = [isSq];
      } else if (v === 1) {
        const ns = sample(Array.from({ length: 16 }, (_, i) => i + 3), 4);
        good = ns.slice(0, 3).map((n) => n * n + 1); odd = ns[3] * ns[3] - 1; sGood = `${ns.slice(0, 3).map((n) => `${n}² + 1`).join(', ')}`; sOdd = `${ns[3]}² − 1`; why = 'চারটিই বর্গের পাশে, তাই "বর্গ ± 1" দেখে দিকটা (+1 না −1) মেলাতে হয়';
        extra = [(n) => isSq(n - 1), (n) => isSq(n + 1)];
      } else if (v === 2) {
        const ms = sample(Array.from({ length: 25 }, (_, i) => (i + 2) * 12), 3), o = pick(Array.from({ length: 30 }, (_, i) => (2 * i + 3) * 6).filter((n) => n < 320));
        good = ms; odd = o; sGood = `${ms.map((n) => `${n} = 12 × ${n / 12}`).join(', ')}`; sOdd = `${o} = 6 × ${o / 6} — 6-এর গুণিতক, কিন্তু 12-র নয় (4 দিয়ে বিভাজ্য নয়)`; why = 'চারটিই 2, 3, 6 দিয়ে বিভাজ্য — তাই শুধু 4 (অর্থাৎ 12) দিয়েই পার্থক্য হয়';
        extra = [(n) => n % 6 === 0, (n) => n % 12 === 0];
      } else if (v === 3) {
        const ns = sample([2, 3, 4, 5, 6, 7, 8, 9, 10], 4);
        good = ns.slice(0, 3).map((n) => n ** 3 + 1); odd = ns[3] ** 3 - 1; sGood = `${ns.slice(0, 3).map((n) => `${n}³ + 1`).join(', ')}`; sOdd = `${ns[3]}³ − 1`; why = 'সবগুলো ঘনের পাশে — ঘন থেকে +1 না −1 সেটাই আসল পার্থক্য';
        extra = [(n) => isCube(n - 1), (n) => isCube(n + 1)];
      } else {
        const ts = sample(Array.from({ length: 20 }, (_, i) => i + 4), 4);
        good = ts.slice(0, 3).map((n) => (n * (n + 1)) / 2); odd = (ts[3] * (ts[3] + 1)) / 2 + pick([1, -1, 2]);
        if (isTri(odd)) return null;
        sGood = `${ts.slice(0, 3).map((n) => `${n}×${n + 1}÷2`).join(', ')} — ত্রিভুজ সংখ্যা n(n + 1)/2`; sOdd = `${odd} — ত্রিভুজ সংখ্যা নয়`; why = 'ত্রিভুজ সংখ্যা = 1 + 2 + … + n; পরীক্ষা: 8n + 1 পূর্ণবর্গ কিনা';
      }
      return oddQ({
        good, odd, feats: [...NUMF, ...extra].filter((f) => !(v === 0 && f === isSq) && !(v === 4 && f === isTri)),
        steps: ['সরল বৈশিষ্ট্য (মৌলিক, বর্গ, বিভাজ্যতা) চারটিতেই একই রকম — তাই দ্বিতীয় স্তরের বৈশিষ্ট্য খোঁজো', sGood, sOdd, `কেন কাজ করে: ${why}`, `উত্তর ${odd}`],
        trick: 'প্রথম পরীক্ষায় সব এক হলে "কেন এক?" প্রশ্ন করো — কোন সংখ্যার বর্গ, কত দিয়ে বিভাজ্য, + না − — সেখানেই বেমানান লুকিয়ে।',
      });
    }),
  },
  { id: 'cpair3', lvl: 3, bn: 'দুই স্তরের নিয়মে সংখ্যা-জোড়া বেমানান', gen: () => pairQ(PR3, 3) },
  {
    id: 'clet3', lvl: 3, bn: 'চার অক্ষরের গুচ্ছ: বিপরীত-কাঠামো / ফাঁকের ছাঁচ',
    gen: () => retry(() => {
      const v = ri(0, 1);
      const S1 = (s) => pos(s[0]) + pos(s[3]) === 27 && pos(s[1]) + pos(s[2]) === 27;
      const S2 = (s) => pos(s[0]) + pos(s[1]) === 27 && pos(s[2]) + pos(s[3]) === 27;
      let good, odd, rule;
      if (v === 0) {
        const g = ri(1, 4), as = sample(Array.from({ length: 12 }, (_, i) => i + 1).filter((a) => a + g <= 12), 4);
        if (as.length < 4) return null;
        const mk = (a) => L(a) + L(a + g) + L(27 - a - g) + L(27 - a);
        good = as.slice(0, 3).map(mk); const o = mk(as[3]), j = pick([2, 3]), d = pick([-1, 1]); odd = o.slice(0, j) + L(pos(o[j]) + d) + o.slice(j + 1);
        rule = '১ম ও ৪র্থ অক্ষর বিপরীত (যোগ 27), ২য় ও ৩য় অক্ষর বিপরীত (যোগ 27) — আয়নার মতো গঠন';
      } else {
        const k = ri(2, 6), as = sample(Array.from({ length: 13 }, (_, i) => i + 1).filter((a) => a + k <= 13), 4);
        if (as.length < 4) return null;
        const mk = (a) => L(a) + L(27 - a) + L(a + k) + L(27 - a - k);
        good = as.slice(0, 3).map(mk); const o = mk(as[3]), j = pick([1, 3]), d = pick([-1, 1]); odd = o.slice(0, j) + L(pos(o[j]) + d) + o.slice(j + 1);
        rule = `১ম-২য় বিপরীত জোড়া, ৩য়-৪র্থ বিপরীত জোড়া, আর ৩য় = ১ম + ${k}`;
      }
      if (new Set(odd).size < 4) return null;
      return oddQ({
        good, odd, feats: [hasV, v === 0 ? S2 : S1],
        steps: [
          'প্রতিটি গুচ্ছের অক্ষরের position লেখো',
          [...good, odd].map((s) => `${s}: ${[...s].map(pos).join(', ')}`).join('; '),
          `সাধারণ গঠন: ${rule}`,
          `${odd}-এ এই গঠন ভাঙে (একটা অক্ষর এক ঘর সরানো)`,
          'কেন কাজ করে: ফাঁক এলোমেলো দেখালে বিপরীত জোড়ার (যোগ 27) গঠন খোঁজো — কঠিন প্রশ্নের প্রিয় ছাঁচ',
          `উত্তর ${odd}`,
        ],
        trick: 'চার অক্ষরের গুচ্ছে আগে ১ম+৪র্থ আর ২য়+৩য় যোগ করো, তারপর ১ম+২য় ও ৩য়+৪র্থ — 27 যেখানে আসে সেটাই গঠন।',
      });
    }),
  },
  {
    id: 'cdig3', lvl: 3, bn: 'তিন অঙ্কের সংখ্যা: অঙ্কের মধ্যে সম্পর্ক',
    gen: () => retry(() => {
      const RS = [
        [(a, b, c) => b === a + c, 'মাঝের অঙ্ক = দুই প্রান্তের অঙ্কের যোগফল', (a, b, c) => `${a} + ${c} = ${b}`],
        [(a, b, c) => b === a * c, 'মাঝের অঙ্ক = দুই প্রান্তের অঙ্কের গুণফল', (a, b, c) => `${a} × ${c} = ${b}`],
        [(a, b, c) => c === a + b, 'শেষ অঙ্ক = প্রথম দুই অঙ্কের যোগফল', (a, b, c) => `${a} + ${b} = ${c}`],
        [(a, b, c) => a === b + c, 'প্রথম অঙ্ক = শেষ দুই অঙ্কের যোগফল', (a, b, c) => `${b} + ${c} = ${a}`],
      ];
      const ri_ = ri(0, RS.length - 1), [f, lab, e] = RS[ri_];
      const all = Array.from({ length: 900 }, (_, i) => i + 100).filter((n) => !/0/.test(String(n)));
      const dg = (n) => digits(n);
      const good = sample(all.filter((n) => f(...dg(n))), 3), oddPool = all.filter((n) => !f(...dg(n)) && RS.every(([g], j) => j === ri_ || !g(...dg(n))) && (() => { const [a, b, c] = dg(n); return Math.abs(b - a - c) <= 1 || Math.abs(c - a - b) <= 1; })());
      if (good.length < 3 || !oddPool.length) return null;
      const odd = pick(oddPool);
      const feats = RS.filter((_, j) => j !== ri_).map(([g]) => (n) => g(...dg(n)));
      return oddQ({
        good, odd, feats: [...feats, (n) => n % 2 === 0, (n) => n % 3 === 0, (n) => n % 5 === 0, isPrime, isSq],
        steps: [
          'তিন অঙ্কের সংখ্যায় অঙ্কগুলো আলাদা করে সম্পর্ক খোঁজো',
          good.map((n) => `${n}: ${e(...dg(n))}`).join('; '),
          `নিয়ম: ${lab}; ${odd}: ${dg(odd).join(', ')} — মেলে না`,
          'কেন কাজ করে: পুরো সংখ্যার কোনো সাধারণ বৈশিষ্ট্য না পেলে অঙ্কগুলোর ভেতরের সম্পর্কই দলের নিয়ম',
          `উত্তর ${odd}`,
        ],
        trick: 'তিন অঙ্কে সবার আগে মাঝের অঙ্ক = দুই পাশের যোগ/গুণ কিনা দেখো — SSC-র সবচেয়ে প্রিয় ছাঁচ।',
      });
    }),
  },
];

// number-pair odd one out (shared by cpair / cpair3)
function pairQ(pool, lvl) {
  return retry(() => {
    const r = pick(pool), xs = sample(lvl === 3 ? [2, 3, 4, 5, 6, 7, 8, 9] : [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 4);
    const good = xs.slice(0, 3).map((n) => [n, r.f(n)]), o = xs[3], oz = r.f(o) + pick([-2, -1, 1, 2]);
    const odd = [o, oz], show = (p) => `${p[0]} : ${p[1]}`;
    const feats = pool.concat(PR1, PR3).filter((g) => g.id !== r.id).map((g) => (p) => g.f(p[0]) === p[1]);
    return oddQ({
      good, odd, show, feats,
      steps: [
        'প্রতিটি জোড়ার বাম সংখ্যা থেকে ডানের সংখ্যা কীভাবে আসে দেখো',
        good.map(([n]) => r.e(n)).join('; '),
        `নিয়ম: ${r.lab}; কিন্তু ${r.e(o)}, দেওয়া আছে ${oz}`,
        'কেন কাজ করে: তিনটি জোড়ায় একই নিয়ম মেলায় সেটা কাকতালীয় নয়; যেটায় মেলে না সেটাই বেমানান',
        `উত্তর ${show(odd)}`,
      ],
      trick: lvl === 3 ? 'বড় ডান সংখ্যা: আগে n³ বাদ দাও, বাকিটা n না n² দেখো।' : 'বাম সংখ্যার বর্গ/ঘন আগে কষো; ডানের সংখ্যা ±1 কিনা দেখো।',
    });
  });
}

// ---------- lessons ----------
const lessons = [
  {
    t: 'শূন্য থেকে শুরু: শ্রেণিবিভাগ (odd one out) কী', lvl: 1, drill: ['cword', 'cprime'],
    points: [
      'প্রশ্নের চেহারা: চারটি জিনিস — তিনটি একটা নিয়মে এক দলের, একটি আলাদা; আলাদাটা বেছে নিতে হবে।',
      'মূল কৌশল: "এদের মধ্যে মিল কী?" — সবচেয়ে নির্দিষ্ট (narrow) মিলটা খোঁজো যা ঠিক তিনটিতে আছে।',
      'কেন কাজ করে: একটা বৈশিষ্ট্য যদি ঠিক তিনটির থাকে আর একটির না থাকে, তবে সেই একটাই দলের বাইরে।',
      'সংখ্যায়: মৌলিক, বর্গ, ঘন, বিভাজ্যতা, অঙ্কের যোগফল; অক্ষরে: ফাঁক, বিপরীত, স্বরবর্ণ; শব্দে: শ্রেণি/সম্পর্ক।',
      'নিয়ম পেলে যাচাই: বাকি তিনটি সত্যিই সেই নিয়ম মানে তো?',
    ],
    exs: [
      { q: 'Sitar, Violin, Flute, Sarod', steps: ['Sitar, Violin, Sarod — তারের যন্ত্র', 'Flute — বায়ু-যন্ত্র', 'উত্তর Flute'] },
      { q: '23, 29, 31, 39', steps: ['23, 29, 31 মৌলিক', '39 = 3 × 13 যৌগিক', 'উত্তর 39'] },
    ],
  },
  {
    t: 'সংখ্যার শ্রেণিবিভাগ: মৌলিক, বর্গ, ঘন, বিভাজ্যতা', lvl: 1, drill: ['cprime', 'csq', 'cdiv'],
    points: [
      'মৌলিক যাচাই: √n পর্যন্ত মৌলিক সংখ্যা (2, 3, 5, 7, 11, 13, 17) দিয়ে ভাগ করো।',
      'কেন কাজ করে: n = a × b হলে a বা b-র একটা অবশ্যই ≤ √n, তাই √n-এর পরে নতুন উৎপাদক থাকতে পারে না।',
      'পূর্ণবর্গের একক অঙ্ক 0, 1, 4, 5, 6, 9 ছাড়া হয় না।',
      'বিভাজ্যতা: 3/9 — অঙ্কের যোগফল; 4 — শেষ দুই অঙ্ক; 11 — একান্তর অঙ্কের যোগের পার্থক্য 0 বা 11-এর গুণিতক।',
      '"মৌলিকের মতো দেখতে" যৌগিক: 51, 57, 87, 91, 119, 133, 143, 161, 187, 209, 221।',
    ],
    table: [['7-এর ফাঁদ', '91 = 7×13, 119 = 7×17, 133 = 7×19, 161 = 7×23'], ['11/13-এর ফাঁদ', '143 = 11×13, 187 = 11×17, 221 = 13×17, 247 = 13×19'], ['3-এর ফাঁদ', '51 = 3×17, 57 = 3×19, 87 = 3×29, 111 = 3×37']],
    exs: [
      { q: '121, 169, 225, 290', steps: ['11², 13², 15²', '290 — 17² = 289-এর পাশে, বর্গ নয় (একক অঙ্ক 0 হলেও 290 বর্গ নয়)', 'উত্তর 290'] },
      { q: '84, 126, 154, 161 (7 দিয়ে সবাই বিভাজ্য — তাহলে?)', steps: ['সবাই 7-এর গুণিতক, তাই 7 নিয়ম নয়', '84, 126, 154 জোড়; 161 বিজোড়', 'উত্তর 161'] },
    ],
  },
  {
    t: 'অক্ষরগুচ্ছের শ্রেণিবিভাগ: ফাঁক, বিপরীত, স্বরবর্ণ', lvl: 1, drill: ['cgap', 'copp'],
    points: [
      'প্রতিটি গুচ্ছের অক্ষরের position লেখো এবং পরপর ফাঁক বের করো।',
      'তিনটি গুচ্ছের ফাঁকের ছাঁচ (+2, +2) এক হলে চতুর্থটা আলাদা।',
      'জোড়া অক্ষরে: যোগফল 27 (বিপরীত) বা সমান ফাঁক দেখো।',
      'কেন কাজ করে: অক্ষরগুলো আলাদা দেখালেও তাদের "দূরত্ব" একই হলে তারা একই ছাঁচে তৈরি।',
      'স্বরবর্ণের সংখ্যা/অবস্থানও কখনো নিয়ম হয় (A, E, I, O, U)।',
    ],
    exs: [
      { q: 'ACE, GIK, MOQ, RTW', steps: ['ACE: +2, +2; GIK: +2, +2; MOQ: +2, +2', 'RTW: +2, +3', 'উত্তর RTW'] },
      { q: 'AZ, CX, EV, GS', steps: ['A+Z = 27, C+X = 27, E+V = 27', 'G+S = 7 + 19 = 26', 'উত্তর GS'] },
    ],
  },
  {
    t: 'শব্দের শ্রেণিবিভাগ: দল, উপদল ও ফাঁদ', lvl: 1, drill: ['cword'],
    points: [
      'প্রথমে বড় দল (প্রাণী, যন্ত্র, স্থান), তারপর উপদল (পাখি → উড়তে পারে না)।',
      'কেন কাজ করে: বড় দলে প্রায়ই চারটিই পড়ে যায়; উপদলেই একটা আলাদা হয় — তাই যত নির্দিষ্ট, তত নিশ্চিত।',
      'প্রিয় ফাঁদ: Whale/Bat (স্তন্যপায়ী), Penguin/Ostrich (উড়তে পারে না), Spider (পতঙ্গ নয়), Prawn/Starfish (মাছ নয়), Tomato।',
      'ভূগোল: পূর্ববাহিনী বনাম পশ্চিমবাহিনী নদী, রাজ্য বনাম UT, রাজধানী বনাম বড় শহর।',
      'শব্দার্থ: সমার্থক তিনটি, বিপরীত একটি।',
    ],
    exs: [
      { q: 'Spider, Ant, Bee, Mosquito', steps: ['Ant, Bee, Mosquito — পতঙ্গ (ছয় পা)', 'Spider — আট পা, arachnid', 'উত্তর Spider'] },
      { q: 'Ganga, Godavari, Narmada, Mahanadi', steps: ['Ganga, Godavari, Mahanadi বঙ্গোপসাগরে পড়ে', 'Narmada পশ্চিমে আরব সাগরে', 'উত্তর Narmada'] },
    ],
  },
  {
    t: 'জোড়া ও গুচ্ছের শ্রেণিবিভাগ (number pair / triplet / word pair)', lvl: 2, drill: ['cpair', 'ctriple', 'cwpair', 'cnl'],
    points: [
      'জোড়া/সেটে প্রতিটি জোড়ার ভেতরের সম্পর্ক বের করো; তিনটিতে যেটা মেলে সেটাই নিয়ম।',
      'সংখ্যা-জোড়া: n², n³, n² ± 1, n(n + 1), kn; সেট: z = x × y, x² + y², (x + y)²।',
      'শব্দ-জোড়া: একই বাক্য বসাও (A কাজ করে B দিয়ে); উল্টো ক্রমের জোড়াও বেমানান।',
      'অক্ষর-সংখ্যা (C3, F6): সংখ্যা = position / reverse / × 2।',
      'কেন কাজ করে: জোড়ার শ্রেণিবিভাগে আলাদা জিনিস নয়, "সম্পর্ক" তুলনা হয় — তাই প্রতিটি জোড়াকে একটা ছোট analogy ভাবো।',
    ],
    exs: [
      { q: '4 : 17, 6 : 37, 8 : 65, 9 : 80', steps: ['4² + 1 = 17, 6² + 1 = 37, 8² + 1 = 65', '9² + 1 = 82 ≠ 80', 'উত্তর 9 : 80'] },
      { q: '(3, 4, 25), (5, 12, 169), (6, 8, 100), (2, 7, 54)', steps: ['3² + 4² = 25, 5² + 12² = 169, 6² + 8² = 100', '2² + 7² = 53 ≠ 54', 'উত্তর (2, 7, 54)'] },
    ],
  },
  {
    t: 'লুকানো মিল: অঙ্কের যোগফল ও অঙ্কের সম্পর্ক', lvl: 2, drill: ['cdsum', 'cdig3'],
    points: [
      'সংখ্যাগুলোর কোনো সরল বৈশিষ্ট্য না মিললে অঙ্কের যোগফল বা গুণফল দেখো।',
      'তিন অঙ্কের সংখ্যায়: মাঝের অঙ্ক = দুই পাশের যোগ/গুণ, শেষ অঙ্ক = প্রথম দুইয়ের যোগ।',
      'কেন কাজ করে: প্রশ্নকর্তা পুরো সংখ্যার বৈশিষ্ট্য লুকাতে অঙ্কের ভেতরে নিয়ম রাখেন — সংখ্যা ভাঙলেই নিয়ম বেরিয়ে আসে।',
      'অঙ্কের যোগফল একই হলে সংখ্যাগুলো 9 দিয়ে ভাগ করলে একই ভাগশেষ দেয় — দ্রুত যাচাই।',
    ],
    exs: [
      { q: '253, 495, 132, 476', steps: ['253: 2 + 3 = 5 = মাঝের অঙ্ক ✓', '495: 4 + 5 = 9 ✓; 132: 1 + 2 = 3 ✓', '476: 4 + 6 = 10 ≠ 7 ✗', 'উত্তর 476'] },
      { q: '235, 352, 523, 433', steps: ['2 + 3 + 5 = 10, 3 + 5 + 2 = 10, 5 + 2 + 3 = 10', '4 + 3 + 3 = 10 — মেলে! তাই অঙ্কের সেট দেখো', 'প্রথম তিনটি একই অঙ্ক {2, 3, 5} দিয়ে তৈরি', 'উত্তর 433'] },
    ],
  },
  {
    t: 'কঠিন শ্রেণিবিভাগ: দ্বিতীয় স্তরের বৈশিষ্ট্য', lvl: 3, drill: ['cmulti', 'cpair3', 'clet3'],
    points: [
      'চারটিই বর্গ হলে: কোনটা বিজোড়ের বর্গ, কোনটা জোড়ের; চারটিই বর্গের পাশে হলে: +1 না −1।',
      'চারটিই 6-এর গুণিতক হলে 12 (বা 4) দিয়ে দেখো।',
      'কেন কাজ করে: প্রথম স্তরের বৈশিষ্ট্য ইচ্ছে করে সবার মধ্যে রাখা হয় যাতে ফাঁদে পড়ো — "কেন এক?" প্রশ্ন করলেই দ্বিতীয় স্তর বেরিয়ে আসে।',
      'চার অক্ষরের গুচ্ছে বিপরীত-জোড়ার গঠন (১ম+৪র্থ = 27, ২য়+৩য় = 27) খোঁজো।',
      'জোড়ায় n³ − n, n³ + n², n² + n + 1, 2n² − 1।',
    ],
    exs: [
      { q: '49, 81, 121, 144', steps: ['সবাই পূর্ণবর্গ — প্রথম স্তরে আলাদা নয়', '7², 9², 11² — বিজোড়ের বর্গ; 12² — জোড়ের বর্গ', 'উত্তর 144'] },
      { q: 'BDWY, CEVX, FHSU, GIQT', steps: ['B+Y = 27, D+W = 27; C+X, E+V = 27; F+U, H+S = 27', 'G+T = 27 কিন্তু I+Q = 9 + 17 = 26', 'উত্তর GIQT'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['cprime', 'csq', 'cgap', 'cpair', 'cmulti'],
    points: [
      'সংখ্যায় পরীক্ষার ক্রম: জোড়/বিজোড় → মৌলিক → বর্গ/ঘন → বিভাজ্যতা → অঙ্কের যোগফল → দ্বিতীয় স্তর।',
      'একক অঙ্ক দিয়ে বর্গ বাদ: 2, 3, 7, 8 একক অঙ্ক হলে বর্গ নয়।',
      'অক্ষরে প্রথম ফাঁক দিয়েই প্রায় উত্তর।',
      'শব্দে সবচেয়ে নির্দিষ্ট দল।',
      'কেন কাজ করে: সবচেয়ে সস্তা পরীক্ষা আগে করলে বেশিরভাগ প্রশ্ন প্রথম ২–৩ ধাপেই মিটে যায়; কঠিন পরীক্ষা শুধু বাকি প্রশ্নে লাগে।',
      'উত্তর পেলে বাকি তিনটি নিয়মটা মানে কিনা একবার যাচাই — দুটো "বেমানান" পেলে নিয়ম ভুল।',
    ],
    exs: [
      { q: '27, 64, 125, 196 (১০ সেকেন্ডে)', steps: ['27 = 3³, 64 = 4³, 125 = 5³', '196 = 14², ঘন নয়', 'উত্তর 196'] },
    ],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Classification = চারটির মধ্যে তিনটির একটা সাধারণ বৈশিষ্ট্য আছে, একটির নেই — সেই একটাই উত্তর।',
    'সবচেয়ে নির্দিষ্ট মিল খোঁজো: যত নির্দিষ্ট নিয়ম, তত কম ভুলের সুযোগ।',
    'একটা বৈশিষ্ট্য দুটো বা চারটে জিনিসে থাকলে সেটা নিয়ম নয় — ঠিক তিনটিতে থাকতে হবে।',
    'সংখ্যা: মৌলিক, বর্গ, ঘন, বিভাজ্যতা, অঙ্কের যোগফল/গুণফল, অঙ্কের ভেতরের সম্পর্ক।',
    'অক্ষর: ফাঁকের ছাঁচ, বিপরীত (যোগ 27), স্বরবর্ণ, position-এর সাথে সংখ্যা।',
    'জোড়া/সেট: প্রতিটির ভেতরের সম্পর্ক তুলনা করো, আলাদা সদস্য নয়।',
    'শব্দ: বড় দল → উপদল; বৈজ্ঞানিক/ভৌগোলিক তথ্যের ফাঁদ।',
    'চারটিই প্রথম পরীক্ষায় এক হলে দ্বিতীয় স্তরে যাও।',
  ],
  patterns: [
    P('মৌলিক বনাম যৌগিক', 'দেখলেই বুঝবে: সব বিজোড়, দেখতে মৌলিক।', ['√n পর্যন্ত মৌলিক দিয়ে ভাগ'], { q: '67, 71, 83, 91', steps: ['91 = 7 × 13', 'উত্তর 91'] }, ['cprime'], '7, 11, 13-এর গুণিতক মুখস্থ।'),
    P('বর্গ / ঘন', 'দেখলেই বুঝবে: পরিচিত বর্গ/ঘন সংখ্যা।', ['প্রতিটির বর্গমূল/ঘনমূল'], { q: '216, 343, 512, 720', steps: ['6³, 7³, 8³', '720 ঘন নয়'] }, ['csq']),
    P('বিভাজ্যতা', 'দেখলেই বুঝবে: সংখ্যাগুলোর একটা সাধারণ উৎপাদক।', ['ছোট মৌলিক দিয়ে ভাগ করে সাধারণ উৎপাদক খোঁজো'], { q: '39, 65, 91, 111', steps: ['39, 65, 91 — 13-এর গুণিতক', '111 = 3 × 37 → উত্তর 111'] }, ['cdiv']),
    P('অঙ্কের যোগফল / গুণফল', 'দেখলেই বুঝবে: কোনো সরল বৈশিষ্ট্য মেলে না।', ['অঙ্ক যোগ/গুণ করো'], { q: '342, 513, 621, 452', steps: ['3+4+2 = 9, 5+1+3 = 9, 6+2+1 = 9', '4+5+2 = 11 → উত্তর 452'] }, ['cdsum'], undefined, 'একই যোগফল দুই রকম নিয়ম দিতে পারে — সবচেয়ে পরিষ্কার নিয়ম বেছে নাও।'),
    P('তিন অঙ্কের ভেতরের সম্পর্ক', 'দেখলেই বুঝবে: সব তিন অঙ্কের সংখ্যা।', ['মাঝের অঙ্ক = পাশের যোগ/গুণ?', 'শেষ = প্রথম দুইয়ের যোগ?'], { q: '242, 363, 484, 573', steps: ['2+2 = 4 ✓, 3+3 = 6 ✓, 4+4 = 8 ✓ (মাঝের অঙ্ক = পাশের দুইয়ের যোগ)', '5+3 = 8 ≠ 7 → উত্তর 573'] }, ['cdig3']),
    P('দ্বিতীয় স্তর: কার বর্গ', 'দেখলেই বুঝবে: চারটিই পূর্ণবর্গ।', ['বর্গমূল জোড় না বিজোড়', 'মৌলিকের বর্গ কিনা'], { q: '25, 49, 121, 64', steps: ['5², 7², 11² — মৌলিক সংখ্যার বর্গ', '64 = 8² → উত্তর 64'] }, ['cmulti']),
    P('দ্বিতীয় স্তর: + না −', 'দেখলেই বুঝবে: চারটিই বর্গ/ঘনের পাশে।', ['প্রতিটির নিকটতম বর্গ/ঘন', '+1 না −1'], { q: '26, 50, 82, 99', steps: ['5²+1, 7²+1, 9²+1', '99 = 10² − 1 → উত্তর 99'] }, ['cmulti']),
    P('ত্রিভুজ সংখ্যা', 'দেখলেই বুঝবে: 10, 15, 21, 28, 36…', ['8n + 1 পূর্ণবর্গ কিনা'], { q: '21, 28, 36, 40', steps: ['8×40 + 1 = 321 বর্গ নয়', 'উত্তর 40'] }, ['cmulti']),
    P('অক্ষরগুচ্ছের ফাঁক', 'দেখলেই বুঝবে: ৩–৪ অক্ষরের গুচ্ছ।', ['পরপর ফাঁক লেখো', 'ছাঁচ মেলাও'], { q: 'BDF, KMO, PRT, UWZ', steps: ['+2, +2 তিনটিতে', 'UWZ: +2, +3 → উত্তর'] }, ['cgap']),
    P('বিপরীত অক্ষরের জোড়া', 'দেখলেই বুঝবে: দুই অক্ষরের জোড়া, বর্ণমালার দুই প্রান্ত থেকে।', ['যোগফল 27 কিনা'], { q: 'DW, FU, JQ, LN', steps: ['4+23, 6+21, 10+17 = 27', 'L+N = 26 → উত্তর LN'] }, ['copp']),
    P('বিপরীত-কাঠামোর চার অক্ষর', 'দেখলেই বুঝবে: চার অক্ষর, দুটো শুরুর দিকের, দুটো শেষের দিকের।', ['১ম+৪র্থ, ২য়+৩য় যোগ করো'], { q: 'AZBY, CXDW, EVFU, GTHR', steps: ['A+Z, B+Y = 27 …', 'H+R = 26 → GTHR'] }, ['clet3']),
    P('অক্ষর-সংখ্যা জোড়া', 'দেখলেই বুঝবে: C3, F6 ধরনের।', ['position মেলাও', 'reverse / ×2 দেখো'], { q: 'B2, E5, H8, K12', steps: ['B=2, E=5, H=8', 'K=11 ≠ 12 → উত্তর K12'] }, ['cnl']),
    P('সংখ্যা-জোড়া', 'দেখলেই বুঝবে: a : b আকারের চারটি জোড়া।', ['প্রতিটির নিয়ম', 'যেটায় এক-দুই কম/বেশি'], { q: '3 : 28, 4 : 65, 5 : 124, 6 : 217', steps: ['n³ + 1: 28, 65, 126?', '5³ + 1 = 126 ≠ 124 → উত্তর 5 : 124'] }, ['cpair', 'cpair3']),
    P('সংখ্যা-সেট (triplet)', 'দেখলেই বুঝবে: (a, b, c) সেট।', ['তৃতীয় = ১ম ও ২য় দিয়ে অপারেশন'], { q: '(2, 5, 14), (3, 4, 14), (6, 1, 14), (4, 4, 15)', steps: ['(2+5)×2, (3+4)×2, (6+1)×2 = 14', '(4+4)×2 = 16 ≠ 15'] }, ['ctriple']),
    P('শব্দের দল', 'দেখলেই বুঝবে: চারটি অর্থপূর্ণ শব্দ।', ['বড় দল', 'উপদল'], { q: 'Whale, Dolphin, Shark, Bat', steps: ['Whale, Dolphin, Bat — স্তন্যপায়ী', 'Shark — মাছ'] }, ['cword'], undefined, '"জলে থাকে" ভেবে Bat-কে বেমানান ভাবা।'),
    P('শব্দ-জোড়ার বেমানান', 'দেখলেই বুঝবে: চারটি শব্দজোড়া।', ['প্রতিটিতে একই বাক্য বসাও'], { q: 'Dog : Puppy, Cat : Kitten, Cow : Calf, Hen : Coop', steps: ['প্রথম তিনটি প্রাণী : শাবক', 'Hen : Coop — বাসস্থান → উত্তর'] }, ['cwpair']),
  ],
  mistakes: [
    'দুটো জিনিসে থাকা বৈশিষ্ট্যকে নিয়ম ভাবা।',
    '1 ও 2-কে নিয়ে ভুল: 1 মৌলিক নয়, 2 একমাত্র জোড় মৌলিক।',
    '91, 119, 133, 143-কে মৌলিক ভাবা।',
    'শব্দে সাধারণ ধারণায় ভুল (Bat পাখি, Whale মাছ, Spider পতঙ্গ)।',
    'জোড়ার শ্রেণিবিভাগে সম্পর্কের দিক না দেখা।',
    'প্রথম মিলেই থেমে যাওয়া — বাকি তিনটি যাচাই না করা।',
    'অক্ষরের ফাঁক গোনায় এক ঘর ভুল।',
  ],
  revise: [
    'ঠিক তিনটিতে থাকা বৈশিষ্ট্যই নিয়ম।',
    '√n পর্যন্ত ভাগ করে মৌলিক যাচাই।',
    'বর্গের একক অঙ্ক: 0, 1, 4, 5, 6, 9।',
    '91 = 7×13, 143 = 11×13, 221 = 13×17।',
    '3/9: অঙ্কের যোগ; 4: শেষ দুই অঙ্ক; 11: একান্তর যোগের পার্থক্য।',
    'ত্রিভুজ সংখ্যা: 8n + 1 পূর্ণবর্গ।',
    'বিপরীত অক্ষর: যোগ 27।',
    'স্তন্যপায়ী: Whale, Dolphin, Bat; উড়তে পারে না: Ostrich, Emu, Kiwi, Penguin।',
    'পশ্চিমবাহিনী নদী: Narmada, Tapti, Sabarmati, Mahi।',
    'চারটিই এক হলে দ্বিতীয় স্তর।',
  ],
};

const calcs = [
  {
    id: 'nprop', name: 'সংখ্যার বৈশিষ্ট্য-তালিকা', fields: [{ k: 's', l: 'সংখ্যাগুলো (কমা দিয়ে)', d: '91, 97, 101, 103', text: true }],
    run: ({ s }) => {
      const ns = String(s).split(/[^0-9]+/).filter(Boolean).map(Number);
      if (!ns.length) return null;
      const steps = ns.map((n) => `${n}: ${[isPrime(n) ? 'মৌলিক' : 'যৌগিক', isSq(n) ? 'পূর্ণবর্গ' : '', isCube(n) ? 'পূর্ণঘন' : '', n % 2 ? 'বিজোড়' : 'জোড়', `অঙ্কের যোগফল ${dsum(n)}`, `গুণফল ${dprod(n)}`].filter(Boolean).join(', ')}`);
      const labs = [[isPrime, 'মৌলিক'], [isSq, 'পূর্ণবর্গ'], [isCube, 'পূর্ণঘন'], [(n) => n % 2 === 0, 'জোড়'], [(n) => n % 3 === 0, '3 দিয়ে বিভাজ্য'], [(n) => n % 7 === 0, '7 দিয়ে বিভাজ্য']];
      const hits = ns.length === 4 ? labs.map(([f, l]) => { const m = minority(ns.map(f)); return m >= 0 ? `"${l}" অনুযায়ী আলাদা: ${ns[m]}` : ''; }).filter(Boolean) : [];
      return { ans: hits.length ? hits.join('; ') : 'বৈশিষ্ট্যগুলো দেখে নিয়ম ঠিক করো', steps };
    },
  },
];

export default { id: 'classify', icon: '≠', en: 'Classification (Odd One Out)', bn: 'শ্রেণিবিভাগ (বেমানান খোঁজা)', color: '#be123c', types, lessons, notes, calcs };
