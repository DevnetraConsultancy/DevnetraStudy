import { pos, L, shift, opp, sample } from '../kit.js';
import { ri, pick, shuffle, mk, mkS } from '../../util.js';

// ---------- helpers ----------
const sg = (k) => (k < 0 ? `−${-k}` : `+${k}`);
const ok = (p) => p >= 1 && p <= 26;
const retry = (f) => { for (let i = 0; i < 1500; i++) { const r = f(); if (r) return r; } throw new Error('retry failed'); };
const uniq = (a) => [...new Set(a)];
const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;

// ================= WORD PAIR BANK (exported, reused by classify.js) =================
// g = relation group (pairs from the same group are never used as each other's distractors)
const CATS = [
  { k: 'tool', g: 'tool', rel: '{a} কাজ করেন {b} দিয়ে (কারিগর : যন্ত্র)', en: 'worker : tool', items: 'Carpenter:Saw|Tailor:Needle|Farmer:Plough|Surgeon:Scalpel|Painter:Brush|Barber:Razor|Blacksmith:Anvil|Woodcutter:Axe|Mason:Trowel|Writer:Pen|Sculptor:Chisel|Fisherman:Net|Cobbler:Awl|Doctor:Stethoscope|Gardener:Spade' },
  { k: 'place', g: 'place', rel: '{a} কাজ করেন {b}-এ (কর্মী : কর্মস্থল)', en: 'worker : workplace', items: 'Teacher:School|Chef:Kitchen|Pilot:Cockpit|Judge:Court|Actor:Stage|Sailor:Ship|Clerk:Office|Scientist:Laboratory|Miner:Mine|Priest:Temple|Nurse:Hospital|Monk:Monastery|Grocer:Shop' },
  { k: 'make', g: 'make', rel: '{a} তৈরি করেন {b} (স্রষ্টা : সৃষ্টি)', en: 'maker : product', items: 'Poet:Poem|Author:Book|Cobbler:Shoes|Potter:Pot|Baker:Bread|Goldsmith:Ornament|Weaver:Cloth|Composer:Music|Architect:Blueprint|Spider:Web|Bee:Honey|Silkworm:Silk|Mason:Wall' },
  { k: 'raw', g: 'raw', rel: '{a} তৈরি হয় {b} থেকে (দ্রব্য : কাঁচামাল)', en: 'product : raw material', items: 'Paper:Pulp|Butter:Cream|Glass:Sand|Furniture:Wood|Jaggery:Sugarcane|Wine:Grapes|Tyre:Rubber|Curd:Milk|Steel:Iron|Gunny bag:Jute|Brick:Clay|Rope:Fibre' },
  { k: 'cap', g: 'cap', rel: '{b} হলো {a}-এর রাজধানী (দেশ/রাজ্য : রাজধানী)', en: 'country/state : capital', items: 'Japan:Tokyo|France:Paris|Nepal:Kathmandu|Bangladesh:Dhaka|Russia:Moscow|Egypt:Cairo|Australia:Canberra|Canada:Ottawa|Bhutan:Thimphu|Germany:Berlin|Italy:Rome|West Bengal:Kolkata|Bihar:Patna|Odisha:Bhubaneswar|Assam:Dispur|Rajasthan:Jaipur|Gujarat:Gandhinagar|Jharkhand:Ranchi' },
  { k: 'cur', g: 'cur', rel: '{b} হলো {a}-এর মুদ্রা (দেশ : মুদ্রা)', en: 'country : currency', items: 'India:Rupee|USA:Dollar|UK:Pound|China:Yuan|Bhutan:Ngultrum|Thailand:Baht|Saudi Arabia:Riyal|Bangladesh:Taka|Japan:Yen|Russia:Rouble|Germany:Euro' },
  { k: 'young', g: 'young', rel: '{b} হলো {a}-এর শাবক (প্রাণী : শাবক)', en: 'animal : young one', items: 'Dog:Puppy|Cat:Kitten|Cow:Calf|Horse:Foal|Sheep:Lamb|Lion:Cub|Goat:Kid|Frog:Tadpole|Hen:Chick|Duck:Duckling|Kangaroo:Joey|Deer:Fawn|Swan:Cygnet' },
  { k: 'sound', g: 'sound', rel: '{a}-এর ডাককে বলে {b} (প্রাণী : ডাক)', en: 'animal : sound', items: 'Lion:Roar|Dog:Bark|Horse:Neigh|Elephant:Trumpet|Snake:Hiss|Frog:Croak|Owl:Hoot|Donkey:Bray|Crow:Caw|Bee:Buzz|Sheep:Bleat|Cat:Mew' },
  { k: 'home', g: 'home', rel: '{a} থাকে {b}-এ (প্রাণী : বাসস্থান)', en: 'animal : dwelling', items: 'Bird:Nest|Bee:Hive|Lion:Den|Horse:Stable|Rabbit:Burrow|Dog:Kennel|Pig:Sty|Eagle:Eyrie|Hen:Coop|Ant:Anthill|Cow:Shed' },
  { k: 'gender', g: 'gender', rel: '{b} হলো {a}-এর স্ত্রীলিঙ্গ (পুরুষ : স্ত্রী)', en: 'male : female', items: 'Horse:Mare|Lion:Lioness|Bull:Cow|Cock:Hen|Tiger:Tigress|King:Queen|Nephew:Niece|Gander:Goose|Stag:Doe|Ram:Ewe|Drake:Duck|Hero:Heroine' },
  { k: 'group', g: 'group', rel: 'অনেক {a} মিলে হয় {b} (একক : দল)', en: 'individual : group', items: 'Cattle:Herd|Fish:Shoal|Bee:Swarm|Sheep:Flock|Soldier:Army|Singer:Choir|Player:Team|Ship:Fleet|Star:Galaxy|Grape:Bunch|Wolf:Pack|Island:Archipelago' },
  { k: 'part', g: 'part', rel: '{a} হলো {b}-এর একটা অংশ (অংশ : সমগ্র)', en: 'part : whole', items: 'Petal:Flower|Page:Book|Wheel:Car|Finger:Hand|Leaf:Tree|Room:House|Brick:Wall|Key:Keyboard|Toe:Foot|Chapter:Novel|Spoke:Wheel|Lens:Camera' },
  { k: 'meter', g: 'meter', rel: '{a} দিয়ে মাপা হয় {b} (যন্ত্র : যা মাপে)', en: 'instrument : what it measures', items: 'Thermometer:Temperature|Barometer:Atmospheric pressure|Odometer:Distance|Ammeter:Current|Voltmeter:Voltage|Hygrometer:Humidity|Seismograph:Earthquake|Speedometer:Speed|Anemometer:Wind speed|Lactometer:Purity of milk|Rain gauge:Rainfall|Altimeter:Altitude|Sphygmomanometer:Blood pressure' },
  { k: 'unit', g: 'unit', rel: '{a}-এর SI একক {b} (রাশি : একক)', en: 'quantity : unit', items: 'Length:Metre|Mass:Kilogram|Time:Second|Force:Newton|Energy:Joule|Power:Watt|Current:Ampere|Temperature:Kelvin|Pressure:Pascal|Resistance:Ohm|Frequency:Hertz' },
  { k: 'func', g: 'func', rel: '{a}-এর কাজ {b} (বস্তু/অঙ্গ : কাজ)', en: 'object/organ : function', items: 'Pen:Write|Knife:Cut|Broom:Sweep|Needle:Sew|Spade:Dig|Oven:Bake|Eraser:Rub|Ladder:Climb|Eye:See|Ear:Hear|Nose:Smell|Tongue:Taste|Lungs:Breathe' },
  { k: 'dis', g: 'health', rel: '{b} রোগ হয় {a}-তে (অঙ্গ : রোগ)', en: 'organ : disease', items: 'Eye:Cataract|Liver:Hepatitis|Lungs:Pneumonia|Skin:Eczema|Kidney:Nephritis|Joints:Arthritis|Gums:Pyorrhoea|Bones:Osteoporosis|Brain:Meningitis' },
  { k: 'vit', g: 'health', rel: '{a}-এর অভাবে হয় {b} (পুষ্টি উপাদান : অভাবজনিত রোগ)', en: 'nutrient : deficiency disease', items: 'Vitamin C:Scurvy|Vitamin D:Rickets|Vitamin A:Night blindness|Vitamin B1:Beriberi|Iodine:Goitre|Iron:Anaemia|Vitamin K:Poor clotting|Protein:Kwashiorkor' },
  { k: 'game', g: 'place', rel: '{a} খেলা হয় {b}-এ (খেলা : খেলার জায়গা)', en: 'game : playing area', items: 'Tennis:Court|Boxing:Ring|Cricket:Pitch|Golf:Course|Skating:Rink|Swimming:Pool|Athletics:Track|Chess:Board|Wrestling:Mat|Football:Field' },
  { k: 'dance', g: 'dance', rel: '{a} হলো {b}-এর নৃত্য (নৃত্য : রাজ্য)', en: 'dance : state', items: 'Kathakali:Kerala|Bharatanatyam:Tamil Nadu|Kuchipudi:Andhra Pradesh|Odissi:Odisha|Bihu:Assam|Garba:Gujarat|Bhangra:Punjab|Ghoomar:Rajasthan|Lavani:Maharashtra|Yakshagana:Karnataka|Manipuri:Manipur' },
  { k: 'syn', g: 'meaning', rel: '{a} ও {b} সমার্থক (synonym)', en: 'synonyms', items: 'Brave:Courageous|Huge:Enormous|Begin:Commence|Quick:Rapid|Happy:Joyful|Honest:Truthful|Abundant:Plentiful|Wealthy:Rich|Silent:Quiet|Famous:Renowned|Error:Mistake|Ancient:Archaic' },
  { k: 'ant', g: 'ant', rel: '{a} ও {b} বিপরীতার্থক (antonym)', en: 'antonyms', items: 'Victory:Defeat|Generous:Miserly|Expand:Contract|Rigid:Flexible|Optimist:Pessimist|Increase:Decrease|Friend:Foe|Accept:Reject|Ascend:Descend|Major:Minor|Ancient:Modern|Hot:Cold' },
  { k: 'deg', g: 'meaning', rel: '{b} হলো {a}-এর আরও তীব্র/বড় রূপ (মাত্রা)', en: 'degree / intensity', items: 'Warm:Hot|Drizzle:Downpour|Smile:Laugh|Breeze:Gale|Hill:Mountain|Stream:River|Whisper:Shout|Pebble:Boulder|Annoyed:Furious|Like:Adore' },
];
export const PAIRS = CATS.flatMap((c) => c.items.split('|').map((s) => { const [a, b] = s.split(':'); return { a, b, k: c.k, g: c.g, rel: c.rel, en: c.en }; }));
export const relText = (p, a = p.a, b = p.b) => p.rel.replace('{a}', a).replace('{b}', b);
const byCat = (k) => PAIRS.filter((p) => p.k === k);
const twoFrom = () => { const c = pick(CATS); const [x, y] = sample(byCat(c.k), 2); return [x, y]; };
// tempting wrong words for "c : ?" — words that c is linked to by OTHER relations, then random words from other groups
const trapsFor = (p) => shuffle(PAIRS.filter((q) => q.a === p.a && q.g !== p.g).map((q) => q.b));
const otherWords = (p, n) => sample(PAIRS.filter((q) => q.g !== p.g && q.b !== p.b), n).map((q) => q.b);

// ================= NUMBER RULES =================
const R = (id, f, lab, e) => ({ id, f, lab, e });
const ALLR = [
  R('sq', (n) => n * n, 'n²', (n) => `${n}² = ${n * n}`),
  R('cu', (n) => n ** 3, 'n³', (n) => `${n}³ = ${n ** 3}`),
  R('sqp1', (n) => n * n + 1, 'n² + 1', (n) => `${n}² + 1 = ${n * n + 1}`),
  R('sqm1', (n) => n * n - 1, 'n² − 1', (n) => `${n}² − 1 = ${n * n - 1}`),
  R('cup1', (n) => n ** 3 + 1, 'n³ + 1', (n) => `${n}³ + 1 = ${n ** 3 + 1}`),
  R('cum1', (n) => n ** 3 - 1, 'n³ − 1', (n) => `${n}³ − 1 = ${n ** 3 - 1}`),
  R('nn1', (n) => n * (n + 1), 'n × (n + 1)', (n) => `${n} × ${n + 1} = ${n * (n + 1)}`),
  R('sqn1', (n) => (n + 1) ** 2, '(n + 1)²', (n) => `(${n} + 1)² = ${n + 1}² = ${(n + 1) ** 2}`),
  R('nm1', (n) => n * (n - 1), 'n × (n − 1)', (n) => `${n} × ${n - 1} = ${n * (n - 1)}`),
  R('sqnm1', (n) => (n - 1) ** 2, '(n − 1)²', (n) => `(${n} − 1)² = ${n - 1}² = ${(n - 1) ** 2}`),
  R('tsq', (n) => 2 * n * n, '2n²', (n) => `2 × ${n}² = ${2 * n * n}`),
  R('sqp2', (n) => n * n + 2, 'n² + 2', (n) => `${n}² + 2 = ${n * n + 2}`),
  R('sqm2', (n) => n * n - 2, 'n² − 2', (n) => `${n}² − 2 = ${n * n - 2}`),
  R('cup2', (n) => n ** 3 + 2, 'n³ + 2', (n) => `${n}³ + 2 = ${n ** 3 + 2}`),
  R('sq2n', (n) => n * n + 2 * n, 'n² + 2n', (n) => `${n}² + 2×${n} = ${n * n + 2 * n}`),
  R('cusq', (n) => n ** 3 + n * n, 'n³ + n²', (n) => `${n}³ + ${n}² = ${n ** 3} + ${n * n} = ${n ** 3 + n * n}`),
  R('cumsq', (n) => n ** 3 - n * n, 'n³ − n²', (n) => `${n}³ − ${n}² = ${n ** 3} − ${n * n} = ${n ** 3 - n * n}`),
  R('cupn', (n) => n ** 3 + n, 'n³ + n', (n) => `${n}³ + ${n} = ${n ** 3 + n}`),
  R('cumn', (n) => n ** 3 - n, 'n³ − n', (n) => `${n}³ − ${n} = ${n ** 3 - n}`),
  R('tsqp1', (n) => 2 * n * n + 1, '2n² + 1', (n) => `2 × ${n}² + 1 = ${2 * n * n + 1}`),
  R('sq3n', (n) => n * n + 3 * n, 'n² + 3n', (n) => `${n}² + 3×${n} = ${n * n + 3 * n}`),
  R('half', (n) => (n * n) / 2, 'n² ÷ 2', (n) => `${n}² ÷ 2 = ${(n * n) / 2}`),
];
const RID = Object.fromEntries(ALLR.map((r) => [r.id, r]));
const POOL1 = ['sq', 'cu', 'sqp1', 'sqm1', 'cup1', 'cum1', 'nn1', 'sqn1'];
const POOL2 = [...POOL1, 'nm1', 'sqnm1', 'tsq', 'sqp2', 'sqm2', 'cup2', 'sq2n'];
const POOL3 = ['cusq', 'cumsq', 'cupn', 'cumn', 'tsqp1', 'sq3n', 'half', 'sq2n', 'cup2'];
const rng = (id) => (/^cu/.test(id) ? [2, 9] : ['cusq', 'cumsq', 'cupn', 'cumn'].includes(id) ? [2, 9] : [3, 19]);

const digits = (n) => String(n).split('').map(Number);
const rev = (n) => Number(String(n).split('').reverse().join(''));
const DR = [
  R('rev', rev, 'অঙ্ক উল্টে লেখা', (n) => `${n} উল্টে = ${rev(n)}`),
  R('dsum2', (n) => digits(n).reduce((a, b) => a + b, 0) ** 2, '(অঙ্কের যোগফল)²', (n) => `(${digits(n).join(' + ')})² = ${digits(n).reduce((a, b) => a + b, 0)}² = ${digits(n).reduce((a, b) => a + b, 0) ** 2}`),
  R('dprod', (n) => digits(n).reduce((a, b) => a * b, 1), 'অঙ্কগুলোর গুণফল', (n) => `${digits(n).join(' × ')} = ${digits(n).reduce((a, b) => a * b, 1)}`),
  R('nrev', (n) => n + rev(n), 'সংখ্যা + উল্টো সংখ্যা', (n) => `${n} + ${rev(n)} = ${n + rev(n)}`),
  R('sqsum', (n) => digits(n).reduce((a, b) => a + b * b, 0), 'অঙ্কগুলোর বর্গের যোগফল', (n) => `${digits(n).map((d) => d + '²').join(' + ')} = ${digits(n).reduce((a, b) => a + b * b, 0)}`),
  R('sxp', (n) => digits(n).reduce((a, b) => a + b, 0) * digits(n).reduce((a, b) => a * b, 1), 'অঙ্কের যোগফল × অঙ্কের গুণফল', (n) => `(${digits(n).join(' + ')}) × (${digits(n).join(' × ')}) = ${digits(n).reduce((a, b) => a + b, 0)} × ${digits(n).reduce((a, b) => a * b, 1)} = ${digits(n).reduce((a, b) => a + b, 0) * digits(n).reduce((a, b) => a * b, 1)}`),
  R('nmds', (n) => n - digits(n).reduce((a, b) => a + b, 0), 'সংখ্যা − অঙ্কের যোগফল', (n) => `${n} − (${digits(n).join(' + ')}) = ${n - digits(n).reduce((a, b) => a + b, 0)}`),
  R('dsqd', (n) => { const [x, y] = digits(n); return x * x - y * y; }, '(দশকের অঙ্ক)² − (এককের অঙ্ক)²', (n) => { const [x, y] = digits(n); return `${x}² − ${y}² = ${x * x - y * y}`; }),
];
const ALLX = [...ALLR, ...DR];
// rules (from a list) consistent with all example pairs
const fitting = (rules, pairs) => rules.filter((r) => pairs.every(([a, b]) => r.f(a) === b));
// natural integer line through the example pairs (null if none)
const lineThrough = (pairs) => {
  if (pairs.length < 2) return null;
  const [[a1, b1], [a2, b2]] = pairs;
  if (a1 === a2) return null;
  const k = (b2 - b1) / (a2 - a1), m = b1 - k * a1;
  // only a 'natural' linear rule (n × k ± m with small k, m) competes with a named rule
  if (!isInt(k) || !isInt(m) || k < 1 || k > 9 || Math.abs(m) > 9 || !pairs.every(([a, b]) => k * a + m === b)) return null;
  return (x) => k * x + m;
};

// ---------- letter helpers ----------
const rndCluster = (len, lo = 1, hi = 26) => { let s = ''; while (s.length < len) { const ch = L(ri(lo, hi)); if (!s.includes(ch)) s += ch; } return s; };
const shiftAll = (s, ks) => [...s].map((ch, i) => L(pos(ch) + (Array.isArray(ks) ? ks[i] : ks))).join('');
const inRange = (s, ks) => [...s].every((ch, i) => ok(pos(ch) + (Array.isArray(ks) ? ks[i] : ks)));
const vec = (x, y) => [...x].map((ch, i) => pos(y[i]) - pos(ch));
const showVec = (x, y) => [...x].map((ch, i) => `${ch}→${y[i]} (${sg(pos(y[i]) - pos(ch))})`).join(', ');
const nearC = (s) => { const o = []; for (let i = 0; i < s.length; i++) for (const d of [1, -1, 2]) o.push(s.slice(0, i) + shift(s[i], d) + s.slice(i + 1)); return shuffle(o); };
const revS = (s) => [...s].reverse().join('');
const oppS = (s) => [...s].map(opp).join('');

const WORDS = ['CAT', 'DOG', 'SUN', 'PEN', 'CUP', 'BAT', 'HEN', 'BUS', 'MAP', 'JAR', 'BOOK', 'TREE', 'FISH', 'BIRD', 'LAMP', 'RAIN', 'MILK', 'DESK', 'GOLD', 'ROSE', 'KING', 'FARM', 'SHIP', 'NEST', 'COLD', 'HAND', 'MOON', 'STAR', 'BELL', 'DRUM', 'WIND', 'GIFT', 'LION', 'BOAT', 'CHAIR', 'TABLE', 'WATER', 'PLANT', 'HOUSE', 'MANGO', 'TIGER', 'RIVER', 'CLOUD', 'TRAIN'];
const WR = [
  R('sum', (w) => [...w].reduce((a, c) => a + pos(c), 0), 'অক্ষরগুলোর position-এর যোগফল', (w) => `${[...w].map(pos).join(' + ')} = ${[...w].reduce((a, c) => a + pos(c), 0)}`),
  R('rsum', (w) => [...w].reduce((a, c) => a + 27 - pos(c), 0), 'অক্ষরগুলোর reverse position (27 − position)-এর যোগফল', (w) => `${[...w].map((c) => 27 - pos(c)).join(' + ')} = ${[...w].reduce((a, c) => a + 27 - pos(c), 0)}`),
  R('sum2', (w) => 2 * [...w].reduce((a, c) => a + pos(c), 0), 'position-এর যোগফল × 2', (w) => `(${[...w].map(pos).join(' + ')}) × 2 = ${2 * [...w].reduce((a, c) => a + pos(c), 0)}`),
  R('sumL', (w) => [...w].reduce((a, c) => a + pos(c), 0) + w.length, 'position-এর যোগফল + অক্ষর সংখ্যা', (w) => `${[...w].reduce((a, c) => a + pos(c), 0)} + ${w.length} = ${[...w].reduce((a, c) => a + pos(c), 0) + w.length}`),
  R('fl', (w) => pos(w[0]) * pos(w[w.length - 1]), 'প্রথম ও শেষ অক্ষরের position-এর গুণফল', (w) => `${pos(w[0])} × ${pos(w[w.length - 1])} = ${pos(w[0]) * pos(w[w.length - 1])}`),
  R('sumxL', (w) => [...w].reduce((a, c) => a + pos(c), 0) * w.length, 'position-এর যোগফল × অক্ষর সংখ্যা', (w) => `${[...w].reduce((a, c) => a + pos(c), 0)} × ${w.length} = ${[...w].reduce((a, c) => a + pos(c), 0) * w.length}`),
];

const QA = (lhs) => {
  const v = ri(0, 2);
  return {
    en: [`Select the option that best completes the analogy: ${lhs}`, `Find the missing term: ${lhs}`, `Choose the option that replaces the question mark (?): ${lhs}`][v],
    bn: [`সাদৃশ্যটি সম্পূর্ণ করো: ${lhs}`, `হারানো পদটি বের করো: ${lhs}`, `প্রশ্নচিহ্ন (?)-এর জায়গায় কোনটি বসবে? ${lhs}`][v],
  };
};

// ---------- number generators ----------
function numFill(pool, nPairs) {
  return retry(() => {
    const r = RID[pick(pool)], [lo, hi] = rng(r.id), xs = sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), nPairs + 1);
    const ex = xs.slice(0, nPairs).map((a) => [a, r.f(a)]), c = xs[nPairs], ans = r.f(c);
    if (!isInt(ans) || ans <= 0 || ex.some(([, b]) => !isInt(b) || b <= 0)) return null;
    const F = fitting(ALLR, ex);
    if (F.some((g) => g.f(c) !== ans)) return null;
    const ln = lineThrough(ex);
    if (ln && ln(c) !== ans) return null;
    const lhs = ex.map(([a, b]) => `${a} : ${b}`).join(' :: ') + ` :: ${c} : ?`;
    const others = ALLR.filter((g) => g.id !== r.id).map((g) => g.f(c)).filter((v) => isInt(v) && v > 0 && v !== ans);
    return mk({
      ...QA(lhs), ans, wrong: [...shuffle(others).slice(0, 2), ans + c, ans - 1],
      steps: [
        `প্রথম জোড়া দেখো: ${ex[0][0]} থেকে ${ex[0][1]} কীভাবে আসে? — ${r.e(ex[0][0])}`,
        ...(nPairs > 1 ? [`দ্বিতীয় জোড়ায় যাচাই: ${r.e(ex[1][0])} ✓ — নিয়ম n → ${r.lab}`] : [`নিয়ম: n → ${r.lab}`]),
        'কেন কাজ করে: সাদৃশ্য (analogy) মানে দুই দিকের জোড়ায় একই সম্পর্ক — তাই একই নিয়ম ? -এর জন্যও খাটবে',
        `${c} → ${r.e(c)}`,
        `উত্তর ${ans}`,
      ],
      trick: '1–30-এর বর্গ ও 1–12-এর ঘন মুখস্থ রাখো; ডানের সংখ্যাটা বর্গ/ঘনের ঠিক পাশে (±1, ±2) কিনা প্রথমেই দেখো।',
    });
  });
}

function numPick(pool, lvl) {
  return retry(() => {
    const r = RID[pick(pool)], [lo, hi] = rng(r.id), xs = sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), 6);
    const ex = xs.slice(0, 2).map((a) => [a, r.f(a)]);
    if (ex.some(([, b]) => !isInt(b) || b <= 0)) return null;
    const F = fitting(ALLR, ex), ln = lineThrough(ex);
    const good = (a, b) => r.f(a) === b;
    const fitsAny = (a, b) => F.some((g) => g.f(a) === b) || (ln && ln(a) === b);
    const c = xs[2], ans = `${c} : ${r.f(c)}`;
    if (!isInt(r.f(c))) return null;
    const wr = [];
    for (const d of xs.slice(3)) {
      const cands = shuffle([...ALLR.filter((g) => g.id !== r.id).map((g) => g.f(d)), r.f(d) + 1, r.f(d) - 1, r.f(d) + 2]).filter((z) => isInt(z) && z > 0);
      const z = cands.find((zz) => !good(d, zz) && !fitsAny(d, zz));
      if (z == null) return null;
      wr.push(`${d} : ${z}`);
    }
    const v = ri(0, 1);
    return mkS({
      en: [`Select the option in which the numbers share the same relationship as that shared by the given pairs: ${ex.map(([a, b]) => `${a} : ${b}`).join(', ')}`, `Which number pair is related in the same way as ${ex.map(([a, b]) => `${a} : ${b}`).join(' and ')}?`][v],
      bn: [`যে অপশনে সংখ্যাগুলোর সম্পর্ক প্রদত্ত জোড়াগুলোর মতোই, সেটি বেছে নাও: ${ex.map(([a, b]) => `${a} : ${b}`).join(', ')}`, `কোন সংখ্যা-জোড়া ${ex.map(([a, b]) => `${a} : ${b}`).join(' ও ')}-এর মতো একই নিয়মে সম্পর্কিত?`][v],
      ans, wrong: wr,
      steps: [
        `প্রদত্ত জোড়া থেকে নিয়ম: ${r.e(ex[0][0])}; ${r.e(ex[1][0])} → n → ${r.lab}`,
        'কেন কাজ করে: দুটো জোড়ায় মিলে গেলে নিয়মটা কাকতালীয় নয় — সেটাই প্রশ্নকর্তার সম্পর্ক',
        `প্রতিটি অপশনের বাম সংখ্যায় নিয়ম লাগিয়ে ডানের সাথে মেলাও: ${c} → ${r.e(c)} ✓`,
        `বাকিগুলো মেলে না: ${wr.map((w) => { const [d, z] = w.split(' : ').map(Number); return `${d} → ${r.f(d)} ≠ ${z}`; }).join('; ')}`,
        `উত্তর ${ans}`,
      ],
      trick: lvl === 3 ? 'বড় সংখ্যা দেখলে আগে nearest ঘন খোঁজো (n³), তারপর বাকিটা n² না n — এভাবে দুই স্তরের নিয়ম ধরা পড়ে।' : 'প্রতিটি অপশনে শুধু বাম সংখ্যার বর্গ/ঘন কষে ডানের সাথে মেলাও — ১০ সেকেন্ডের কাজ।',
    });
  });
}

// triples (x, y, z)
const TR = [
  R('xy', (x, y) => x * y, 'তৃতীয় = ১ম × ২য়', (x, y) => `${x} × ${y} = ${x * y}`),
  R('xy2', (x, y) => (x + y) * 2, 'তৃতীয় = (১ম + ২য়) × 2', (x, y) => `(${x} + ${y}) × 2 = ${(x + y) * 2}`),
  R('x2y', (x, y) => x * x + y, 'তৃতীয় = ১ম² + ২য়', (x, y) => `${x}² + ${y} = ${x * x + y}`),
  R('xy2b', (x, y) => x + y * y, 'তৃতীয় = ১ম + ২য়²', (x, y) => `${x} + ${y}² = ${x + y * y}`),
  R('ssq', (x, y) => x * x + y * y, 'তৃতীয় = ১ম² + ২য়²', (x, y) => `${x}² + ${y}² = ${x * x + y * y}`),
  R('sqs', (x, y) => (x + y) ** 2, 'তৃতীয় = (১ম + ২য়)²', (x, y) => `(${x} + ${y})² = ${(x + y) ** 2}`),
  R('xypx', (x, y) => x * y + x, 'তৃতীয় = ১ম × ২য় + ১ম', (x, y) => `${x} × ${y} + ${x} = ${x * y + x}`),
  R('xymy', (x, y) => x * y - y, 'তৃতীয় = ১ম × ২য় − ২য়', (x, y) => `${x} × ${y} − ${y} = ${x * y - y}`),
  R('x3', (x, y) => x * y * 3, 'তৃতীয় = ১ম × ২য় × 3', (x, y) => `${x} × ${y} × 3 = ${x * y * 3}`),
];

const types = [
  { id: 'nsq', lvl: 1, bn: 'সংখ্যা সাদৃশ্য: বর্গ/ঘন ± 1', gen: () => numFill(POOL1, 1) },
  {
    id: 'lshift', lvl: 1, bn: 'অক্ষর সাদৃশ্য: সব অক্ষর সমান সরে',
    gen: () => retry(() => {
      const len = pick([2, 3, 3, 4]), k = pick([-1, 1]) * ri(1, 6), x = rndCluster(len), c = rndCluster(len);
      if (x === c || !inRange(x, k) || !inRange(c, k)) return null;
      const y = shiftAll(x, k), ans = shiftAll(c, k);
      return mkS({
        ...QA(`${x} : ${y} :: ${c} : ?`), ans, wrong: [shiftAll(c, -k), shiftAll(c, k + Math.sign(k)), revS(ans), ...nearC(ans)].filter((w) => w !== ans),
        steps: [
          `প্রথম জোড়ায় প্রতিটি অক্ষরের সরণ মাপো: ${showVec(x, y)}`,
          `সবগুলো সমান: প্রতিটি অক্ষর ${sg(k)}`,
          'কেন কাজ করে: একই সম্পর্ক দ্বিতীয় জোড়াতেও — তাই প্রতিটি অক্ষরকে একই পরিমাণ সরাও',
          `${c} → ${[...c].map((ch, i) => `${ch}${sg(k)}=${ans[i]}`).join(', ')}`,
          `উত্তর ${ans}`,
        ],
        trick: 'শুধু প্রথম অক্ষরের সরণ বের করে অপশনের প্রথম অক্ষর মেলাও — বেশিরভাগ অপশন সেখানেই বাদ।',
      });
    }),
  },
  {
    id: 'lopp', lvl: 1, bn: 'অক্ষর সাদৃশ্য: বিপরীত অক্ষর / উল্টো ক্রম',
    gen: () => retry(() => {
      const len = pick([3, 4, 4, 5]), v = ri(0, 2), x = rndCluster(len), c = rndCluster(len);
      if (x === c) return null;
      const T = [oppS, revS, (s) => revS(oppS(s))][v], lab = ['প্রতিটি অক্ষরের বিপরীত অক্ষর (যোগফল 27), ক্রম একই', 'অক্ষরগুলো উল্টো ক্রমে লেখা', 'বিপরীত অক্ষর নিয়ে উল্টো ক্রমে লেখা'][v];
      const y = T(x), ans = T(c);
      if (y === x || ans === c) return null;
      const alts = [oppS(c), revS(c), revS(oppS(c)), c].filter((w) => w !== ans);
      return mkS({
        ...QA(`${x} : ${y} :: ${c} : ?`), ans, wrong: [...alts, ...nearC(ans)],
        steps: [
          `প্রথম জোড়া: ${x} → ${y}`,
          v === 1 ? `${y} হলো ${x}-এর অক্ষরগুলো শেষ থেকে পড়া` : `position যোগ করে দেখো: ${[...x].map((ch) => `${ch}+${opp(ch)}=27`).slice(0, 3).join(', ')} → বিপরীত অক্ষর`,
          `নিয়ম: ${lab}`,
          'কেন কাজ করে: সরণ এলোমেলো লাগলে (কোনোটা +20, কোনোটা −7) বুঝবে প্রতিটি অক্ষর আয়নার মতো উল্টো দিকে গেছে — তাই বিপরীত বা উল্টো ক্রম',
          `${c} → ${ans}`,
        ],
        trick: 'বিপরীত জোড়া মুখস্থ: AZ BY CX DW EV FU GT HS IR JQ KP LO MN — এক নজরে চেনা যায়।',
      });
    }),
  },
  {
    id: 'wan', lvl: 1, bn: 'শব্দ সাদৃশ্য (word analogy)',
    gen: () => {
      const [p, q] = twoFrom();
      const wrong = uniq([...trapsFor(q), ...otherWords(q, 4)]).filter((w) => w !== q.b);
      const v = ri(0, 1);
      return mkS({
        en: [`Select the word that completes the analogy: ${p.a} : ${p.b} :: ${q.a} : ?`, `${p.a} is related to ${p.b} in the same way as ${q.a} is related to ?`][v],
        bn: [`সাদৃশ্যটি সম্পূর্ণ করো: ${p.a} : ${p.b} :: ${q.a} : ?`, `${p.a} যেভাবে ${p.b}-এর সাথে সম্পর্কিত, ${q.a} সেভাবে কার সাথে সম্পর্কিত?`][v],
        ans: q.b, wrong,
        steps: [
          `প্রথম জোড়ার সম্পর্ক এক বাক্যে বলো: ${relText(p)}`,
          `সম্পর্কের ধরন: ${p.en}`,
          'কেন কাজ করে: একই বাক্যে দ্বিতীয় শব্দ বসালে যে উত্তর অর্থপূর্ণ হয়, সেটাই একই সম্পর্ক রাখে',
          `একই বাক্য: ${relText(q)}`,
          `উত্তর ${q.b}${trapsFor(q).length ? ` (ফাঁদ: ${trapsFor(q)[0]} — ${q.a}-এর সাথে যুক্ত, কিন্তু অন্য সম্পর্কে)` : ''}`,
        ],
        trick: 'সম্পর্কটা একটা ছোট বাক্যে বলো ("A কাজ করে B দিয়ে"), তারপর সেই বাক্যেই অপশন বসাও।',
      });
    },
  },
  { id: 'npick', lvl: 2, bn: 'একই সম্পর্কের সংখ্যা-জোড়া বাছাই', gen: () => numPick(POOL2, 2) },
  {
    id: 'ntwo', lvl: 2, bn: 'দুই উদাহরণ থেকে নিয়ম (a : b :: c : d :: e : ?)',
    gen: () => {
      if (Math.random() < 0.55) return numFill(POOL2, 2);
      return retry(() => {
        const k = ri(2, 9), m = pick([-1, 1]) * ri(1, 9), xs = sample(Array.from({ length: 18 }, (_, i) => i + 2), 3), f = (n) => k * n + m;
        const ex = xs.slice(0, 2).map((a) => [a, f(a)]), c = xs[2], ans = f(c);
        if (ex.some(([, b]) => b <= 0) || ans <= 0) return null;
        if (fitting(ALLR, ex).length) return null;
        const lhs = ex.map(([a, b]) => `${a} : ${b}`).join(' :: ') + ` :: ${c} : ?`;
        return mk({
          ...QA(lhs), ans, wrong: [k * c, k * c - m, (k + 1) * c + m, ans + k],
          steps: [
            `বর্গ/ঘন মেলে না, তাই গুণ করে দেখো: ${ex[0][0]} × ${k} = ${ex[0][0] * k}, বাকি ${sg(m)}`,
            `দ্বিতীয় জোড়ায় যাচাই: ${ex[1][0]} × ${k} ${sg(m)} = ${ex[1][1]} ✓ — নিয়ম n × ${k} ${sg(m)}`,
            `কেন কাজ করে: দুটো জোড়ায় ডানের সংখ্যার পার্থক্য (${ex[1][1] - ex[0][1]}) ÷ বামের পার্থক্য (${ex[1][0] - ex[0][0]}) = ${k} — এটাই গুণক`,
            `${c} × ${k} ${sg(m)} = ${ans}`,
            `উত্তর ${ans}`,
          ],
          trick: 'গুণক k = (ডানের পার্থক্য) ÷ (বামের পার্থক্য); তারপর একটা জোড়া থেকে যোগ/বিয়োগ অংশ।',
        });
      });
    },
  },
  {
    id: 'ngroup', lvl: 2, bn: 'সংখ্যা-গুচ্ছ (triplet) সাদৃশ্য',
    gen: () => retry(() => {
      const r = pick(TR), sets = Array.from({ length: 6 }, () => [ri(2, 12), ri(2, 12)]);
      const ex = sets.slice(0, 2).map(([x, y]) => [x, y, r.f(x, y)]);
      const F = TR.filter((g) => ex.every(([x, y, z]) => g.f(x, y) === z));
      const [cx, cy] = sets[2], ans = `(${cx}, ${cy}, ${r.f(cx, cy)})`;
      const wr = [];
      for (const [x, y] of sets.slice(3)) {
        const z = shuffle([...TR.map((g) => g.f(x, y)), r.f(x, y) + 1, r.f(x, y) - 2]).find((zz) => zz > 0 && !F.some((g) => g.f(x, y) === zz));
        if (z == null) return null;
        wr.push(`(${x}, ${y}, ${z})`);
      }
      if (new Set([ans, ...wr]).size < 4) return null;
      const exs = ex.map((t) => `(${t.join(', ')})`).join(', ');
      return mkS({
        en: `Select the set in which the numbers are related in the same way as are the numbers of the following sets: ${exs}`,
        bn: `যে সেটে সংখ্যাগুলো প্রদত্ত সেটগুলোর মতো একই নিয়মে সম্পর্কিত, সেটি বেছে নাও: ${exs}`,
        ans, wrong: wr,
        steps: [
          `১ম সেট: ${r.e(ex[0][0], ex[0][1])}; ২য় সেট: ${r.e(ex[1][0], ex[1][1])}`,
          `নিয়ম: ${r.lab}`,
          'কেন কাজ করে: দুই সেটেই একই অপারেশন মিললে সেটাই সম্পর্ক; সংখ্যা ভেঙে (digits আলাদা করে) কাজ করা যাবে না',
          `অপশন যাচাই: ${r.e(cx, cy)} ✓; বাকিগুলোর তৃতীয় সংখ্যা নিয়ম মানে না`,
          `উত্তর ${ans}`,
        ],
        trick: 'তৃতীয় সংখ্যাটা ১ম × ২য়-এর কাছাকাছি কিনা আগে দেখো; না হলে বর্গের যোগফল / যোগফলের বর্গ।',
      });
    }),
  },
  {
    id: 'lclust', lvl: 2, bn: 'অক্ষরগুচ্ছ সাদৃশ্য: প্রতিটি অক্ষরের আলাদা সরণ',
    gen: () => retry(() => {
      const len = pick([3, 4]), v = ri(0, 2);
      const ks = v === 0 ? Array.from({ length: len }, (_, i) => i + 1) : v === 1 ? Array.from({ length: len }, (_, i) => (i % 2 ? -1 : 1) * ri(1, 4)) : Array.from({ length: len }, () => pick([-1, 1]) * ri(1, 5));
      if (new Set(ks).size < 2) return null;
      const x = rndCluster(len), c = rndCluster(len);
      if (x === c || !inRange(x, ks) || !inRange(c, ks)) return null;
      const y = shiftAll(x, ks), ans = shiftAll(c, ks);
      return mkS({
        ...QA(`${x} : ${y} :: ${c} : ?`), ans, wrong: [shiftAll(c, ks[0]), shiftAll(c, ks.map((k) => -k)), ...nearC(ans)].filter((w) => w !== ans),
        steps: [
          `প্রথম জোড়ার প্রতিটি অবস্থানে সরণ: ${showVec(x, y)}`,
          `সরণের ক্রম: ${ks.map(sg).join(', ')}`,
          'কেন কাজ করে: প্রতিটি অবস্থানের নিজের সরণ আছে; দ্বিতীয় জোড়ায় সেই একই অবস্থানে একই সরণ বসবে',
          `${c} → ${[...c].map((ch, i) => `${ch}${sg(ks[i])}=${ans[i]}`).join(', ')}`,
          `উত্তর ${ans}`,
        ],
        trick: 'সরণগুলো লিখে রাখো (+1, +2, +3…) — অপশনে প্রতিটি অবস্থান একবারে মিলিয়ে নাও।',
      });
    }),
  },
  {
    id: 'lposnum', lvl: 2, bn: 'শব্দ → সংখ্যা সাদৃশ্য (position-এর যোগফল ইত্যাদি)',
    gen: () => retry(() => {
      const r = pick(WR), [w1, w2] = sample(WORDS, 2), b = r.f(w1), ans = r.f(w2);
      const F = WR.filter((g) => g.f(w1) === b);
      if (F.some((g) => g.f(w2) !== ans)) return null;
      return mk({
        ...QA(`${w1} : ${b} :: ${w2} : ?`), ans, wrong: [...WR.filter((g) => g.id !== r.id).map((g) => g.f(w2)), ans + 1, ans - 2],
        steps: [
          `${w1}-এর position: ${[...w1].map((ch) => `${ch}=${pos(ch)}`).join(', ')}`,
          `${b} কীভাবে আসে? — ${r.e(w1)} → নিয়ম: ${r.lab}`,
          'কেন কাজ করে: শব্দ থেকে সংখ্যা মানেই অক্ষরের position নিয়ে কোনো হিসাব — যোগফল সবচেয়ে সাধারণ, না মিললে reverse বা গুণ',
          `${w2}: ${r.e(w2)}`,
          `উত্তর ${ans}`,
        ],
        trick: 'EJOTY দিয়ে position মনে মনে যোগ করো; যোগফল না মিললে 27 × অক্ষর সংখ্যা − যোগফল = reverse যোগফল।',
      });
    }),
  },
  {
    id: 'wpair', lvl: 2, bn: 'একই সম্পর্কের শব্দ-জোড়া বাছাই',
    gen: () => {
      const [p, q] = twoFrom();
      const trap = trapsFor(q)[0];
      const others = sample(PAIRS.filter((r) => r.g !== p.g && r.a !== q.a), 3).map((r) => `${r.a} : ${r.b}`);
      const wr = [`${q.b} : ${q.a}`, ...(trap ? [`${q.a} : ${trap}`] : []), ...others];
      return mkS({
        en: `Select the option in which the words share the same relationship as that shared by the given pair: ${p.a} : ${p.b}`,
        bn: `যে অপশনের শব্দজোড়ায় ${p.a} : ${p.b}-এর মতো একই সম্পর্ক আছে, সেটি বেছে নাও।`,
        ans: `${q.a} : ${q.b}`, wrong: wr,
        steps: [
          `প্রদত্ত জোড়ার সম্পর্ক: ${relText(p)}`,
          `অপশনে একই বাক্য বসাও: ${relText(q)} ✓`,
          `"${q.b} : ${q.a}" — শব্দ একই কিন্তু ক্রম উল্টো; সাদৃশ্যে ক্রম গুরুত্বপূর্ণ, তাই ভুল`,
          'কেন কাজ করে: সম্পর্কের দিক (কে কার যন্ত্র/শাবক/অংশ) না মিললে সম্পর্ক এক নয়',
          `উত্তর ${q.a} : ${q.b}`,
        ],
        trick: 'উল্টো ক্রমের জোড়া (B : A) সবচেয়ে বড় ফাঁদ — বাক্য বানিয়ে দিক মিলিয়ে নাও।',
      });
    },
  },
  {
    id: 'wdouble', lvl: 2, bn: 'দুই ফাঁকার শব্দ সাদৃশ্য (? : B :: C : ?)',
    gen: () => {
      const [p, q] = twoFrom();
      const trap = trapsFor(q)[0] || otherWords(q, 1)[0];
      const fa = pick(PAIRS.filter((r) => r.g !== p.g && r.a !== p.a)).a;
      const wr = [`${p.a}, ${trap}`, `${fa}, ${q.b}`, `${p.a}, ${otherWords(q, 1)[0]}`, `${p.b}, ${q.a}`];
      return mkS({
        en: `Select the pair of words that fills the blanks: ? : ${p.b} :: ${q.a} : ?`,
        bn: `ফাঁকা দুটি পূরণ করার শব্দজোড়া বেছে নাও: ? : ${p.b} :: ${q.a} : ?`,
        ans: `${p.a}, ${q.b}`, wrong: wr,
        steps: [
          `অপশনের ১ম শব্দ বসিয়ে বাম জোড়া পূর্ণ করো: ${p.a} : ${p.b} → ${relText(p)}`,
          `একই সম্পর্ক ডান জোড়ায়: ${q.a} : ${q.b} → ${relText(q)}`,
          'কেন কাজ করে: দুটি ফাঁকা থাকলে দুটো জোড়াকেই একই বাক্যে পড়তে হবে — একটাও না মিললে অপশন বাদ',
          `উত্তর ${p.a}, ${q.b}`,
        ],
        trick: 'আগে যেকোনো একটা ফাঁকা মেলাও — অর্ধেক অপশন বাদ; বাকি দুটোয় দ্বিতীয় ফাঁকা।',
      });
    },
  },
  {
    id: 'ndigit', lvl: 3, bn: 'অঙ্কভিত্তিক সংখ্যা সাদৃশ্য (digits নিয়ে কাজ)',
    gen: () => retry(() => {
      const r = pick(DR), mkN = () => { const x = ri(1, 9), y = ri(1, 9); return x === y ? null : 10 * x + y; };
      const a = mkN(), c = mkN();
      if (!a || !c || a === c) return null;
      const b = r.f(a), ans = r.f(c);
      if (b <= 0 || ans <= 0 || b === a) return null;
      if (fitting(ALLX, [[a, b]]).some((g) => g.f(c) !== ans)) return null;
      return mk({
        ...QA(`${a} : ${b} :: ${c} : ?`), ans, wrong: shuffle(DR.filter((g) => g.id !== r.id).map((g) => g.f(c))).concat([ans + 9, ans + 1]),
        steps: [
          `${a} : ${b} — বর্গ/ঘন/গুণ মেলে না, তাই অঙ্ক (digits) আলাদা করো: ${digits(a).join(', ')}`,
          `যাচাই: ${r.e(a)} ✓ → নিয়ম: ${r.lab}`,
          'কেন কাজ করে: সংখ্যাটাকে একক হিসেবে দেখলে সম্পর্ক না মিললে প্রশ্নকর্তা প্রায়ই তার অঙ্কগুলো নিয়ে খেলেন',
          `${c}: ${r.e(c)}`,
          `উত্তর ${ans}`,
        ],
        trick: 'ডানের সংখ্যা ছোট হলে অঙ্কের গুণ/যোগ, সমান দৈর্ঘ্যের হলে উল্টো সংখ্যা, বড় হলে সংখ্যা + উল্টো — আগে এটা আন্দাজ করো।',
      });
    }),
  },
  { id: 'npick3', lvl: 3, bn: 'দুই স্তরের নিয়মে সংখ্যা-জোড়া বাছাই (n³ ± n² ইত্যাদি)', gen: () => numPick(POOL3, 3) },
  {
    id: 'lmix3', lvl: 3, bn: 'অক্ষর সাদৃশ্য: উল্টো ক্রম/জোড়া বদল + সরণ',
    gen: () => retry(() => {
      const len = pick([4, 4, 5]), v = ri(0, 2), k = pick([-1, 1]) * ri(1, 3);
      const swap = (s) => { const a = [...s]; for (let i = 0; i + 1 < a.length; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(''); };
      const T = [(s) => shiftAll(revS(s), k), (s) => shiftAll(swap(s), k), (s) => shiftAll(oppS(s), k)][v];
      const lab = [`উল্টো ক্রমে লিখে প্রতিটি অক্ষর ${sg(k)}`, `পাশাপাশি জোড়া অদলবদল (১↔২, ৩↔৪) করে প্রতিটি ${sg(k)}`, `প্রতিটির বিপরীত অক্ষর নিয়ে ${sg(k)}`][v];
      const x = rndCluster(len, 3, 24), c = rndCluster(len, 3, 24);
      if (x === c) return null;
      const y = T(x), ans = T(c);
      // per-letter-shift reading of the example must not land on another option
      const naive = shiftAll(c, vec(x, y).map((d) => d));
      const wrong = uniq([shiftAll(c, k), [revS, swap, oppS][v](c), shiftAll([revS, swap, oppS][(v + 1) % 3](c), k), shiftAll([revS, swap, oppS][v](c), -k), ...nearC(ans)]).filter((w) => w !== ans && w !== naive && w !== T(c));
      return mkS({
        ...QA(`${x} : ${y} :: ${c} : ?`), ans, wrong,
        steps: [
          `সরাসরি সরণ এলোমেলো: ${showVec(x, y)} — তাই আগে ক্রম/বিপরীত দেখো`,
          `${x} → ${[revS, swap, oppS][v](x)} (${['উল্টো ক্রম', 'জোড়া অদলবদল', 'বিপরীত অক্ষর'][v]}) → ${sg(k)} → ${y} ✓`,
          `নিয়ম: ${lab}`,
          'কেন কাজ করে: দুই ধাপের নিয়মে প্রথম ধাপ (সাজানো বদল) ধরা পড়লে দ্বিতীয় ধাপে সব অক্ষরের সরণ সমান হয়ে যায় — সেটাই প্রমাণ',
          `${c} → ${[revS, swap, oppS][v](c)} → ${ans}`,
        ],
        trick: 'সরণ এলোমেলো হলে ডানের গুচ্ছটা উল্টো করে পড়ো — হঠাৎ সমান সরণ দেখা দিলে নিয়ম পাওয়া গেল।',
      });
    }),
  },
  {
    id: 'lpick', lvl: 3, bn: 'একই নিয়মের অক্ষরগুচ্ছ-জোড়া বাছাই',
    gen: () => retry(() => {
      const len = pick([3, 4]), v = ri(0, 2), k = pick([-1, 1]) * ri(1, 4);
      const Ts = [(s) => shiftAll(s, k), (s) => shiftAll(revS(s), k), (s) => oppS(s)];
      const labs = [`প্রতিটি অক্ষর ${sg(k)}`, `উল্টো ক্রমে লিখে প্রতিটি ${sg(k)}`, 'প্রতিটির বিপরীত অক্ষর'];
      const T = Ts[v], x = rndCluster(len, 6, 21);
      const y = T(x), vx = vec(x, y).join();
      const c = rndCluster(len, 6, 21), ans = `${c} : ${T(c)}`;
      if (c === x) return null;
      const wr = [];
      for (let t = 0; t < 30 && wr.length < 3; t++) {
        const d = rndCluster(len, 6, 21), u = Ts[(v + 1 + (t % 2)) % 3], z = Math.random() < 0.5 ? u(d) : shiftAll(T(d), pick([1, -1]));
        if (z !== T(d) && vec(d, z).join() !== vx && !wr.some((w) => w.startsWith(d))) wr.push(`${d} : ${z}`);
      }
      if (wr.length < 3) return null;
      return mkS({
        en: `Select the letter-cluster pair that follows the same pattern as ${x} : ${y}`,
        bn: `${x} : ${y}-এর মতো একই নিয়ম মানে এমন অক্ষরগুচ্ছ-জোড়া বেছে নাও।`,
        ans, wrong: wr,
        steps: [
          `প্রদত্ত জোড়া: ${x} → ${y}`,
          `নিয়ম খোঁজো: ${labs[v]} (${showVec(v === 1 ? revS(x) : x, y)})`,
          'কেন কাজ করে: নিয়মটা প্রতিটি অপশনের বাম গুচ্ছে প্রয়োগ করো — যার ফল ডান গুচ্ছের সাথে হুবহু মেলে, শুধু সেটাই একই সম্পর্ক',
          `${c} → ${T(c)} ✓; বাকি অপশনে নিয়ম প্রয়োগ করলে ডান গুচ্ছ মেলে না`,
          `উত্তর ${ans}`,
        ],
        trick: 'প্রতিটি অপশনে শুধু প্রথম অক্ষর পরীক্ষা করো — নিয়ম অনুযায়ী ডানের প্রথম অক্ষর না এলে অপশন বাদ।',
      });
    }),
  },
];

// ---------- lessons ----------
const lessons = [
  {
    t: 'শূন্য থেকে শুরু: সাদৃশ্য (analogy) কী', lvl: 1, drill: ['wan', 'nsq'],
    points: [
      'প্রশ্নের চেহারা: A : B :: C : ? — পড়ো "A যেমন B-র সাথে সম্পর্কিত, C তেমন কার সাথে?"',
      '":" মানে "সম্পর্কিত", "::" মানে "একই রকম সম্পর্ক"।',
      'মূল কৌশল: প্রথম জোড়ার সম্পর্কটা একটা ছোট বাক্যে বলো, তারপর সেই বাক্যে C বসিয়ে উত্তর খোঁজো।',
      'কেন কাজ করে: বাক্য বানালে সম্পর্কের "দিক" (কে কাকে কী করে) পরিষ্কার হয় — তাই উল্টো বা কাছাকাছি সম্পর্কের ফাঁদ এড়ানো যায়।',
      'তিন ধরনের সাদৃশ্য: শব্দ (Carpenter : Saw), সংখ্যা (5 : 25), অক্ষর (ABC : DEF)।',
      'উত্তর খুঁজে শেষে দুই জোড়া একসাথে পড়ে যাচাই করো।',
    ],
    exs: [
      { q: 'Carpenter : Saw :: Tailor : ?', steps: ['বাক্য: Carpenter কাজ করে Saw দিয়ে', 'একই বাক্যে Tailor: Tailor কাজ করে … দিয়ে', 'Needle (Cloth নয় — সেটা কাঁচামাল)', 'উত্তর Needle'] },
      { q: '6 : 36 :: 9 : ?', steps: ['6² = 36 → নিয়ম n²', '9² = 81', 'উত্তর 81'] },
    ],
  },
  {
    t: 'শব্দ সাদৃশ্যের সম্পর্ক-তালিকা', lvl: 1, drill: ['wan', 'wpair'],
    points: [
      'সবচেয়ে বেশি আসা সম্পর্ক: কারিগর : যন্ত্র, কর্মী : কর্মস্থল, দ্রব্য : কাঁচামাল, দেশ : রাজধানী/মুদ্রা, প্রাণী : শাবক/ডাক/বাসস্থান।',
      'আরও: অংশ : সমগ্র, একক : দল, যন্ত্র : যা মাপে, রাশি : SI একক, অঙ্গ : রোগ, ভিটামিন : অভাবজনিত রোগ, খেলা : মাঠ, নৃত্য : রাজ্য।',
      'অর্থভিত্তিক: সমার্থক, বিপরীতার্থক, মাত্রা (Warm : Hot)।',
      'কেন কাজ করে: সম্পর্কের নাম দিতে পারলে অপশনগুলোর প্রতিটির সম্পর্কের নাম দাও — একমাত্র যেটার নাম মেলে, সেটাই উত্তর।',
      'ক্রম গুরুত্বপূর্ণ: Saw : Carpenter আর Carpenter : Saw এক নয়।',
    ],
    table: [['কারিগর : যন্ত্র', 'Surgeon : Scalpel, Mason : Trowel'], ['দ্রব্য : কাঁচামাল', 'Glass : Sand, Paper : Pulp'], ['প্রাণী : শাবক', 'Horse : Foal, Swan : Cygnet'], ['যন্ত্র : যা মাপে', 'Hygrometer : Humidity'], ['ভিটামিন : রোগ', 'Vitamin D : Rickets, Vitamin C : Scurvy'], ['একক : দল', 'Fish : Shoal, Wolf : Pack']],
    exs: [
      { q: 'Paper : Pulp — নিচের কোনটি একই সম্পর্কের? (a) Glass : Sand (b) Sand : Glass (c) Pen : Ink (d) Book : Page', steps: ['সম্পর্ক: Paper তৈরি হয় Pulp থেকে', '(a) Glass তৈরি হয় Sand থেকে ✓', '(b) ক্রম উল্টো; (c) Pen-এ Ink থাকে, তৈরি হয় না; (d) অংশ : সমগ্র উল্টো', 'উত্তর (a)'] },
    ],
  },
  {
    t: 'সংখ্যা সাদৃশ্য: বর্গ, ঘন ও তার পাশের সংখ্যা', lvl: 1, drill: ['nsq', 'ntwo'],
    points: [
      'ডানের সংখ্যা বামের বর্গ বা ঘনের কাছাকাছি কিনা প্রথমে দেখো: n², n³, n² ± 1, n³ ± 1, n(n + 1)।',
      '1–30-এর বর্গ ও 1–12-এর ঘন মুখস্থ — এখানে সবচেয়ে বড় অস্ত্র।',
      'কেন কাজ করে: প্রশ্নকর্তা "সুন্দর" সম্পর্ক বেছে নেন; বড় সংখ্যা মানেই প্রায়ই বর্গ/ঘন।',
      'দুটি উদাহরণ থাকলে নিয়মটা দুটোতেই যাচাই করো; না মিললে × k ± m: k = (ডানের পার্থক্য) ÷ (বামের পার্থক্য)।',
    ],
    formula: ['n(n + 1) = n² + n', '(n + 1)² = n² + 2n + 1', 'Linear rule: k = (b₂ − b₁) / (a₂ − a₁), m = b₁ − k × a₁'],
    exs: [
      { q: '7 : 50 :: 11 : ?', steps: ['7² = 49, 49 + 1 = 50 → n² + 1', '11² + 1 = 122', 'উত্তর 122'] },
      { q: '4 : 17 :: 6 : 25 :: 9 : ?', steps: ['বর্গ মেলে না (16 + 1 = 17 কিন্তু 36 + 1 ≠ 25)', 'k = (25 − 17) ÷ (6 − 4) = 4; 4 × 4 + 1 = 17', 'নিয়ম 4n + 1 → 9 × 4 + 1 = 37', 'উত্তর 37'] },
    ],
  },
  {
    t: 'একই সম্পর্কের জোড়া / সেট বাছাই (choose the similar pair)', lvl: 2, drill: ['npick', 'ngroup', 'wpair'],
    points: [
      'প্রশ্ন: প্রদত্ত জোড়া/সেটের মতো একই নিয়ম মানে এমন অপশন বেছে নাও।',
      'ধাপ: প্রদত্ত উদাহরণ থেকে নিয়ম → প্রতিটি অপশনের বাম সংখ্যায় নিয়ম লাগাও → ডানের সাথে মেলাও।',
      'কেন কাজ করে: নিয়ম একটাই হলে তা কেবল একটা অপশনেই খাটে; বাকিগুলো ইচ্ছে করে এক-দুই কম/বেশি রাখা।',
      'Triplet (x, y, z): z = x × y, (x + y) × 2, x² + y², (x + y)² ইত্যাদি — দুটো সেটেই মেলাও।',
      'SSC নির্দেশ: সংখ্যা ভেঙে অঙ্ক আলাদা করা নিষেধ থাকলে পুরো সংখ্যা নিয়েই কাজ করো।',
    ],
    exs: [
      { q: '5 : 124 ও 3 : 26 — নিচের কোনটি একই? (a) 4 : 65 (b) 6 : 214 (c) 7 : 342 (d) 2 : 9', steps: ['5³ − 1 = 124, 3³ − 1 = 26 → n³ − 1', '(a) 4³ − 1 = 63 ≠ 65; (b) 6³ − 1 = 215 ≠ 214', '(c) 7³ − 1 = 342 ✓; (d) 2³ − 1 = 7 ≠ 9', 'উত্তর (c) — সব অপশন যাচাই করো, এক-দুই কম/বেশি রাখাই ফাঁদ'] },
      { q: '(3, 5, 15), (4, 7, 28) — কোনটি একই? (a) (6, 2, 14) (b) (5, 6, 30) (c) (2, 9, 20) (d) (8, 3, 21)', steps: ['3 × 5 = 15, 4 × 7 = 28 → z = x × y', '(b) 5 × 6 = 30 ✓', '(a) 12 ≠ 14, (c) 18 ≠ 20, (d) 24 ≠ 21', 'উত্তর (b)'] },
    ],
  },
  {
    t: 'অক্ষর সাদৃশ্য: সরণ, বিপরীত, উল্টো ক্রম', lvl: 2, drill: ['lshift', 'lopp', 'lclust'],
    points: [
      'প্রথম জোড়ার প্রতিটি অবস্থানে সরণ (+k/−k) লেখো।',
      'সব সমান → সব অক্ষর একসাথে সরে; আলাদা কিন্তু নিয়মিত (+1, +2, +3) → অবস্থানভিত্তিক সরণ।',
      'সরণ এলোমেলো (কোথাও +21, কোথাও −9) → বিপরীত অক্ষর (যোগফল 27) বা উল্টো ক্রম পরীক্ষা করো।',
      'কেন কাজ করে: বিপরীত অক্ষর নিলে A বেশি সরে, M কম সরে — তাই সরণ এলোমেলো দেখায়; যোগফল 27 মিললে নিশ্চিত।',
    ],
    exs: [
      { q: 'BEH : DGJ :: KNQ : ?', steps: ['B→D, E→G, H→J: সব +2', 'K+2 = M, N+2 = P, Q+2 = S', 'উত্তর MPS'] },
      { q: 'GLOW : TOLD :: FARM : ?', steps: ['G+T = 7+20 = 27, L+O = 27, O+L = 27, W+D = 27 → বিপরীত অক্ষর', 'F→U, A→Z, R→I, M→N', 'উত্তর UZIN'] },
    ],
  },
  {
    t: 'শব্দ → সংখ্যা ও অঙ্কভিত্তিক সাদৃশ্য', lvl: 2, drill: ['lposnum', 'ndigit'],
    points: [
      'CAT : 24 ধরনের প্রশ্নে অক্ষরের position-এর যোগফল সবচেয়ে সাধারণ (3 + 1 + 20 = 24)।',
      'না মিললে: reverse position-এর যোগফল, যোগফল × 2, যোগফল + অক্ষর সংখ্যা, প্রথম × শেষ।',
      'কেন কাজ করে: অক্ষরকে সংখ্যায় বদলানোর এক ও একমাত্র সেতু হলো position — তাই সব নিয়মের শুরু সেখান থেকে।',
      'সংখ্যা : সংখ্যায় বর্গ/ঘন না মিললে অঙ্কগুলো আলাদা করো: অঙ্কের যোগফল², গুণফল, উল্টো সংখ্যা, সংখ্যা + উল্টো।',
    ],
    formula: ['Reverse sum = 27 × (letters) − Position sum'],
    exs: [
      { q: 'BOOK : 43 :: DESK : ?', steps: ['B + O + O + K = 2 + 15 + 15 + 11 = 43 → position-এর যোগফল', 'D + E + S + K = 4 + 5 + 19 + 11', '= 39', 'উত্তর 39'] },
      { q: '34 : 49 :: 53 : ?', steps: ['34 → (3 + 4)² = 49 (অঙ্কের যোগফলের বর্গ)', '53 → (5 + 3)² = 8²', '= 64', 'উত্তর 64'] },
    ],
  },
  {
    t: 'দুই ফাঁকার সাদৃশ্য ও জোড়া বাছাইয়ের কৌশল', lvl: 2, drill: ['wdouble', 'wpair'],
    points: [
      '? : B :: C : ? — অপশনে দুটি শব্দ; ১মটি বাম জোড়া, ২য়টি ডান জোড়া পূর্ণ করে।',
      'একটা ফাঁকা মেলালেই অর্ধেক অপশন বাদ যায়, বাকিগুলোয় অন্য ফাঁকা পরীক্ষা করো।',
      'কেন কাজ করে: দুটো জোড়াই একই বাক্যে পড়তে হবে; একটা জোড়াও বাক্যে না খাটলে অপশনটা সম্পর্ক ভাঙে।',
      'ফাঁদ: C-এর সাথে যুক্ত অন্য সম্পর্কের শব্দ (Horse : Stable বনাম Horse : Foal)।',
    ],
    exs: [
      { q: '? : Puppy :: Cow : ? — (a) Dog, Calf (b) Dog, Shed (c) Cat, Calf (d) Puppy, Cow', steps: ['Dog : Puppy (প্রাণী : শাবক)', 'Cow : Calf — একই সম্পর্ক', '(b) Shed বাসস্থান, (c) Cat : Puppy ভুল', 'উত্তর (a)'] },
    ],
  },
  {
    t: 'কঠিন সাদৃশ্য: দুই স্তরের নিয়ম', lvl: 3, drill: ['npick3', 'lmix3', 'lpick', 'ndigit'],
    points: [
      'n³ + n², n³ − n, 2n² + 1, n² + 3n — বড় সংখ্যায় আগে nearest ঘন/বর্গ বের করো, তারপর বাকিটা n, n² না ধ্রুবক দেখো।',
      'অক্ষরে দুই ধাপ: আগে সাজানো বদল (উল্টো ক্রম / জোড়া অদলবদল / বিপরীত), তারপর সমান সরণ।',
      'কেন কাজ করে: প্রথম ধাপ ঠিক ধরলে দ্বিতীয় ধাপে সব অক্ষরের সরণ সমান হয়ে যায় — সমান সরণই প্রমাণ যে নিয়ম ঠিক।',
      'জোড়া বাছাইয়ে প্রতিটি অপশনে নিয়ম প্রয়োগ করো; শুধু চেহারা দেখে বেছো না।',
    ],
    exs: [
      { q: '4 : 80 :: 6 : ?', steps: ['4³ = 64, 80 − 64 = 16 = 4² → n³ + n²', '6³ + 6² = 216 + 36', '= 252', 'উত্তর 252'] },
      { q: 'MILK : LMJN :: SOFT : ?', steps: ['সরাসরি সরণ: M→L (−1), I→M (+4), L→J (−2), K→N (+3) — এলোমেলো', 'MILK উল্টো = KLIM; K→L, L→M, I→J, M→N: সব +1 ✓', 'নিয়ম: উল্টো ক্রম, তারপর +1', 'SOFT উল্টো = TFOS → +1 → UGPT', 'উত্তর UGPT'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['nsq', 'npick', 'lshift', 'wan', 'lmix3'],
    points: [
      'শব্দে: সম্পর্ক → ছোট বাক্য → অপশন বসাও। দিক উল্টো হলে বাদ।',
      'সংখ্যায়: বর্গ/ঘন ± 1 → n(n ± 1) → × k ± m → অঙ্ক — এই ক্রমে ভাবো।',
      'জোড়া বাছাইয়ে অপশনের শুধু একক অঙ্ক (unit digit) মিলিয়ে দেখো — n² + 1-এ একক অঙ্ক দ্রুত মিলে যায়।',
      'অক্ষরে প্রথম অক্ষরের সরণ দিয়েই অপশন ছাঁটো।',
      'কেন কাজ করে: প্রতিটি কৌশল পুরো হিসাব না করে নিয়মের একটা ছোট অংশ (একক অঙ্ক / প্রথম অক্ষর) দিয়ে ভুল অপশন বাদ দেয় — বাকি থাকে একটাই।',
      'শেষে উত্তর বসিয়ে দুই জোড়া একসাথে পড়ে যাচাই।',
    ],
    exs: [
      { q: '13 : 170 — কোনটি একই? (a) 11 : 120 (b) 15 : 226 (c) 12 : 140 (d) 9 : 81', steps: ['13² + 1 = 170 → n² + 1', 'একক অঙ্ক: 11² + 1-এর একক 2 ≠ 0; 15² + 1-এর একক 6 ✓', '15² + 1 = 226 ✓', 'উত্তর (b)'] },
    ],
  },
];

// ---------- notes ----------
const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Analogy = দুই জোড়ার মধ্যে একই সম্পর্ক। A : B :: C : D পড়ো "A যেমন B-র, C তেমন D-র"।',
    'প্রথম জোড়ার সম্পর্ক এক বাক্যে বলো — সেটাই চাবি; দ্বিতীয় জোড়ায় সেই বাক্য বসাও।',
    'সম্পর্কের দিক (direction) গুরুত্বপূর্ণ: Doctor : Hospital ≠ Hospital : Doctor।',
    'সংখ্যায় প্রথমে বর্গ/ঘন ও তার ± 1, তারপর n(n ± 1), তারপর × k ± m, শেষে অঙ্কভিত্তিক নিয়ম।',
    'অক্ষরে প্রতিটি অবস্থানের সরণ লেখো; এলোমেলো হলে বিপরীত (যোগফল 27) বা উল্টো ক্রম।',
    'শব্দ → সংখ্যা মানে অক্ষরের position নিয়ে হিসাব (যোগ, reverse, গুণ)।',
    '"Choose the similar pair" প্রশ্নে নিয়মটা প্রতিটি অপশনে প্রয়োগ করো — যেটায় হুবহু মেলে।',
    'দুটি উদাহরণ থাকলে নিয়ম দুটোতেই মিলতে হবে; একটায় মিললে যথেষ্ট নয়।',
  ],
  patterns: [
    P('কারিগর : যন্ত্র', 'দেখলেই বুঝবে: পেশার নাম : জিনিস।', ['বাক্য: A কাজ করে B দিয়ে', 'C-এর যন্ত্র খোঁজো'], { q: 'Surgeon : Scalpel :: Mason : ?', steps: ['Surgeon কাজ করে Scalpel দিয়ে', 'Mason → Trowel'] }, ['wan', 'wpair'], undefined, 'কাঁচামাল (Cement) বা উৎপাদন (Wall) ফাঁদ।'),
    P('দ্রব্য : কাঁচামাল', 'দেখলেই বুঝবে: তৈরি জিনিস : উৎস।', ['A তৈরি হয় B থেকে', 'C-এর উৎস খোঁজো'], { q: 'Glass : Sand :: Tyre : ?', steps: ['Glass তৈরি হয় Sand থেকে', 'Tyre → Rubber'] }, ['wan']),
    P('প্রাণী : শাবক / ডাক / বাসস্থান', 'দেখলেই বুঝবে: প্রাণীর নাম প্রথমে।', ['দ্বিতীয় শব্দটা শাবক, ডাক না ঘর ঠিক করো'], { q: 'Horse : Foal :: Deer : ?', steps: ['Foal = ঘোড়ার শাবক', 'Deer → Fawn'] }, ['wan', 'wdouble'], undefined, 'একই প্রাণীর অন্য সম্পর্কের শব্দ (Horse : Stable) অপশনে থাকে।'),
    P('দেশ/রাজ্য : রাজধানী / মুদ্রা', 'দেখলেই বুঝবে: দেশ বা রাজ্যের নাম।', ['রাজধানী না মুদ্রা ঠিক করো', 'বড় শহর ≠ রাজধানী'], { q: 'Australia : Canberra :: Canada : ?', steps: ['রাজধানী সম্পর্ক', 'Ottawa (Toronto নয়)'] }, ['wan'], undefined, 'সবচেয়ে বড় শহর (Sydney, Toronto) রাজধানী নয়।'),
    P('যন্ত্র : যা মাপে / রাশি : একক', 'দেখলেই বুঝবে: -meter শব্দ বা ভৌত রাশি।', ['যন্ত্র → যা মাপে', 'রাশি → SI একক'], { q: 'Hygrometer : Humidity :: Anemometer : ?', steps: ['মাপার যন্ত্র', 'Wind speed'] }, ['wan']),
    P('অংশ : সমগ্র / একক : দল', 'দেখলেই বুঝবে: Petal : Flower, Fish : Shoal।', ['অংশ না সদস্য ঠিক করো'], { q: 'Wolf : Pack :: Bee : ?', steps: ['অনেক Wolf মিলে Pack', 'অনেক Bee → Swarm'] }, ['wan', 'wpair']),
    P('অঙ্গ : রোগ / ভিটামিন : অভাবজনিত রোগ', 'দেখলেই বুঝবে: চিকিৎসা-সংক্রান্ত শব্দ।', ['কোন অঙ্গে/কোন অভাবে রোগ'], { q: 'Vitamin D : Rickets :: Vitamin C : ?', steps: ['অভাবজনিত রোগ', 'Scurvy'] }, ['wan']),
    P('সমার্থক / বিপরীতার্থক / মাত্রা', 'দেখলেই বুঝবে: দুটো বিশেষণ বা ক্রিয়া।', ['অর্থ এক, উল্টো না তীব্রতা বাড়ছে'], { q: 'Breeze : Gale :: Drizzle : ?', steps: ['মৃদু → তীব্র রূপ', 'Downpour'] }, ['wan', 'wpair']),
    P('উল্টো ক্রমের ফাঁদ (জোড়া বাছাই)', 'দেখলেই বুঝবে: অপশনে একই শব্দজোড়া উল্টো ক্রমে।', ['বাক্য বানিয়ে দিক মেলাও'], { q: 'Author : Book — (a) Book : Author (b) Potter : Pot', steps: ['Author তৈরি করেন Book', '(b) Potter তৈরি করেন Pot ✓'] }, ['wpair'], undefined, 'শব্দ মিল দেখে উল্টো জোড়া বেছে নেওয়া।'),
    P('n² / n³ ± k', 'দেখলেই বুঝবে: ডানের সংখ্যা বামের বর্গ/ঘনের পাশে।', ['বর্গ/ঘন কষো', 'পার্থক্য ধ্রুবক কিনা দেখো'], { q: '8 : 63 :: 12 : ?', steps: ['8² − 1 = 63', '12² − 1 = 143'] }, ['nsq', 'ntwo'], 'বর্গ 1–30, ঘন 1–12 মুখস্থ।'),
    P('n × k ± m (রৈখিক)', 'দেখলেই বুঝবে: দুই উদাহরণ, বর্গ/ঘন মেলে না।', ['k = ডানের পার্থক্য ÷ বামের পার্থক্য', 'm = b − k × a'], { q: '3 : 11 :: 5 : 17 :: 8 : ?', steps: ['k = 6 ÷ 2 = 3, m = 11 − 9 = 2', '8 × 3 + 2 = 26'] }, ['ntwo']),
    P('দুই স্তর (n³ ± n², n³ ± n)', 'দেখলেই বুঝবে: খুব বড় সংখ্যা, ঘনের একটু বেশি/কম।', ['নিকটতম ঘন বাদ দাও', 'বাকিটা n² না n দেখো'], { q: '5 : 150 :: 7 : ?', steps: ['125 + 25 = 150 → n³ + n²', '343 + 49 = 392'] }, ['npick3']),
    P('Triplet সেট সাদৃশ্য', 'দেখলেই বুঝবে: (a, b, c) আকারের সেট।', ['তৃতীয় সংখ্যা = ১ম ও ২য় দিয়ে কোনো অপারেশন', 'দুই সেটে যাচাই'], { q: '(2, 3, 13), (4, 1, 17) → ?', steps: ['2² + 3² = 13, 4² + 1² = 17', 'z = x² + y²'] }, ['ngroup']),
    P('অঙ্কভিত্তিক (digits)', 'দেখলেই বুঝবে: দুই অঙ্কের সংখ্যা, কোনো বর্গ/ঘন সম্পর্ক নেই।', ['অঙ্ক আলাদা করো', 'যোগ², গুণ, উল্টো, সংখ্যা + উল্টো পরীক্ষা'], { q: '23 : 55 :: 41 : ?', steps: ['23 + 32 = 55', '41 + 14 = 55'] }, ['ndigit']),
    P('শব্দ → সংখ্যা', 'দেখলেই বুঝবে: CAT : 24 ধরনের।', ['position-এর যোগফল', 'না মিললে reverse / × 2 / + অক্ষর সংখ্যা'], { q: 'CAT : 24 :: DOG : ?', steps: ['3 + 1 + 20 = 24', '4 + 15 + 7 = 26'] }, ['lposnum']),
    P('অক্ষরের সমান সরণ', 'দেখলেই বুঝবে: প্রতিটি অক্ষর একই পরিমাণ সরে।', ['সরণ k বের করো', 'C-এর প্রতিটিতে k'], { q: 'ACE : DFH :: GIK : ?', steps: ['+3 প্রতিটি', 'JLN'] }, ['lshift']),
    P('অবস্থানভিত্তিক সরণ', 'দেখলেই বুঝবে: সরণ +1, +2, +3 বা +2, −2।', ['প্রতিটি অবস্থানের সরণ আলাদা লেখো'], { q: 'PQR : QSU :: BCD : ?', steps: ['+1, +2, +3', 'CEG'] }, ['lclust']),
    P('বিপরীত অক্ষর / উল্টো ক্রম', 'দেখলেই বুঝবে: সরণ এলোমেলো।', ['যোগফল 27 যাচাই', 'উল্টো পড়ে দেখো'], { q: 'ABC : ZYX :: DEF : ?', steps: ['বিপরীত অক্ষর', 'WVU'] }, ['lopp']),
    P('দুই ধাপের অক্ষর নিয়ম', 'দেখলেই বুঝবে: সরণ এলোমেলো কিন্তু বিপরীতও নয়।', ['উল্টো ক্রম/অদলবদল করে দেখো', 'তারপর সমান সরণ'], { q: 'BEAD : EBFC :: ?', steps: ['BEAD উল্টো = DAEB', '+1 → EBFC ✓'] }, ['lmix3', 'lpick']),
  ],
  mistakes: [
    'সম্পর্কের দিক উল্টে ফেলা (B : A বেছে নেওয়া)।',
    'কাছাকাছি সম্পর্ক গুলিয়ে ফেলা: কারিগর : যন্ত্র বনাম কারিগর : উৎপাদন।',
    'দেশের বড় শহরকে রাজধানী ভাবা।',
    'সংখ্যায় একটা উদাহরণে মিলিয়েই থেমে যাওয়া — দ্বিতীয় উদাহরণে যাচাই না করা।',
    'অক্ষরের position গুনতে এক ঘর ভুল।',
    'জোড়া বাছাইয়ে প্রথম মেলা অপশনেই থেমে যাওয়া।',
    'অক্ষর সাদৃশ্যে উল্টো ক্রমের সম্ভাবনা না দেখা।',
  ],
  revise: [
    'A : B :: C : D — সম্পর্ক এক বাক্যে।',
    'দিক (direction) বজায় রাখো।',
    'সংখ্যা: n², n³, ± 1, n(n ± 1), kn ± m, digits।',
    'k = (b₂ − b₁) ÷ (a₂ − a₁)।',
    'বিপরীত অক্ষর: যোগফল 27।',
    'শব্দ → সংখ্যা: position-এর যোগফল আগে।',
    'Triplet: x × y, x² + y², (x + y)²।',
    'Vitamin C — Scurvy, D — Rickets, A — Night blindness, B1 — Beriberi।',
    'Swan — Cygnet, Deer — Fawn, Kangaroo — Joey।',
    'Hygrometer — Humidity, Anemometer — Wind speed, Lactometer — Purity of milk।',
  ],
};

const calcs = [
  {
    id: 'nrel', name: 'সংখ্যা-জোড়ার সম্ভাব্য সম্পর্ক', fields: [{ k: 'a', l: 'বাম সংখ্যা (a)', d: 7 }, { k: 'b', l: 'ডান সংখ্যা (b)', d: 50 }],
    run: ({ a, b }) => {
      a = Number(a); b = Number(b);
      if (!isFinite(a) || !isFinite(b) || a <= 0) return null;
      const F = ALLX.filter((r) => { try { return r.f(a) === b; } catch (e) { return false; } });
      const steps = F.map((r) => `${r.lab}: ${r.e(a)}`);
      if (isInt(b / a)) steps.push(`b = a × ${b / a}`);
      steps.push(`b − a = ${b - a}`);
      return { ans: F.length ? F.map((r) => r.lab).join(', ') : 'তালিকার কোনো বিশেষ নিয়ম মেলেনি', steps };
    },
  },
  {
    id: 'wsum', name: 'শব্দের position-এর যোগফল', fields: [{ k: 'w', l: 'শব্দ', d: 'TABLE', text: true }],
    run: ({ w }) => {
      const s = String(w).toUpperCase().replace(/[^A-Z]/g, '');
      if (!s) return null;
      return { ans: `যোগফল ${WR[0].f(s)}, reverse যোগফল ${WR[1].f(s)}`, steps: WR.map((r) => `${r.lab}: ${r.e(s)}`) };
    },
  },
];

export default { id: 'analogy', icon: '∷', en: 'Analogy', bn: 'সাদৃশ্য (Analogy)', color: '#7c3aed', types, lessons, notes, calcs };
