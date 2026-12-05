// Logical Venn diagrams: class-relationship diagrams, reading numbers in a figure, shaded regions,
// statements → diagram, and two/three-set survey, percentage and minimum/maximum problems.
// The diagram engine below is also used by syllogism.js (named exports).
import { ri, pick, shuffle, figq, svgWrap, sample, fixed } from '../kit.js';
import { mk, mkS } from '../../util.js';

// ---------------------------------------------------------------- geometry engine
// A shape is { k:'c', x, y, r } | { k:'r', x0, y0, x1, y1 } | { k:'t', p:[[x,y],[x,y],[x,y]] }.
// sd() = signed distance (positive inside). regs() samples a grid and returns, for every region mask that
// really exists in the drawing, its size and the deepest point (used to place numbers / labels).
const sd = (s, x, y) => {
  if (s.k === 'c') return s.r - Math.hypot(x - s.x, y - s.y);
  if (s.k === 'r') return Math.min(x - s.x0, s.x1 - x, y - s.y0, s.y1 - y);
  const P = s.p, o = Math.sign((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]));
  let m = Infinity;
  for (let i = 0; i < 3; i++) {
    const A = P[i], B = P[(i + 1) % 3], len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    m = Math.min(m, (o * ((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]))) / len);
  }
  return m;
};
export function regs(shapes, W = 100, H = 100, st = 1) {
  const R = {};
  for (let x = 0; x <= W; x += st) for (let y = 0; y <= H; y += st) {
    const d = shapes.map((s) => sd(s, x, y));
    if (d.some((v) => Math.abs(v) < 1.2)) continue;
    let m = 0;
    d.forEach((v, i) => { if (v > 0) m |= 1 << i; });
    if (!m) continue;
    const dep = Math.min(...d.map(Math.abs));
    const e = R[m] || (R[m] = { n: 0, dep: -1, pts: [] });
    e.n++;
    e.pts.push([x, y]);
    if (dep > e.dep) { e.dep = dep; e.x = x; e.y = y; }
  }
  for (const k in R) if (R[k].n < 4) delete R[k];
  return R;
}
const C = (x, y, r) => ({ k: 'c', x, y, r });
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
/** map a circle-bit mask through permutation p (circle i → term p[i]) */
export const remap = (m, p) => [0, 1, 2].reduce((a, i) => a | (((m >> i) & 1) << p[i]), 0);
/** canonical form of a 3-set region list (same string ⇔ same diagram up to relabelling) */
export const canon = (ms) => PERMS.map((p) => ms.map((m) => remap(m, p)).sort((a, b) => a - b).join(',')).sort()[0];

// The standard 3-class diagrams (100-box, circles 0,1,2).
export const LAY = {
  sep: { c: [C(19, 50, 15), C(50, 50, 15), C(81, 50, 15)], bn: 'তিনটি আলাদা বৃত্ত (কোনো মিল নেই)' },
  nest: { c: [C(50, 50, 44), C(50, 58, 30), C(50, 66, 14)], bn: 'একটির ভেতরে আরেকটি, তার ভেতরে তৃতীয়টি (পরপর ভেতরে)' },
  in2: { c: [C(50, 50, 44), C(31, 52, 15), C(69, 52, 15)], bn: 'একটি বড় বৃত্তের ভেতরে দুটি আলাদা বৃত্ত' },
  in2o: { c: [C(50, 50, 44), C(39, 54, 19), C(61, 54, 19)], bn: 'একটি বড় বৃত্তের ভেতরে দুটি কাটাকাটি করা বৃত্ত' },
  inSep: { c: [C(32, 50, 27), C(32, 58, 13), C(81, 50, 15)], bn: 'একটি বৃত্ত আরেকটির ভেতরে, তৃতীয়টি একদম আলাদা' },
  inTouchBig: { c: [C(36, 50, 31), C(25, 50, 13), C(76, 50, 21)], bn: 'একটি বৃত্ত আরেকটির ভেতরে, তৃতীয়টি শুধু বড়টিকে কাটে (ছোটটিকে নয়)' },
  inCross: { c: [C(37, 50, 32), C(50, 50, 13), C(74, 50, 22)], bn: 'একটি বৃত্ত আরেকটির ভেতরে, তৃতীয়টি দুটোকেই কাটে' },
  twoSep: { c: [C(23, 50, 18), C(47, 50, 18), C(83, 50, 13)], bn: 'দুটি বৃত্ত কাটাকাটি, তৃতীয়টি আলাদা' },
  three: { c: [C(37, 38, 25), C(63, 38, 25), C(50, 62, 25)], bn: 'তিনটি বৃত্তই পরস্পরকে কাটে (পূর্ণ Venn)' },
  chain: { c: [C(20, 50, 20), C(50, 50, 20), C(80, 50, 20)], bn: 'মাঝের বৃত্তটি দুপাশের দুটিকে কাটে, দুপাশের দুটি আলাদা (শিকল)' },
  inLens: { c: [C(36, 50, 28), C(64, 50, 28), C(50, 50, 9)], bn: 'দুটি কাটাকাটি বৃত্ত, তৃতীয়টি তাদের সাধারণ অংশের ভেতরে' },
};
for (const k in LAY) {
  const R = regs(LAY[k].c);
  LAY[k].ms = Object.keys(R).map(Number);
  LAY[k].cf = canon(LAY[k].ms);
  // label point for circle i: the deepest point of the region that contains i with the fewest other circles
  LAY[k].lab = [0, 1, 2].map((i) => {
    const cand = Object.entries(R).filter(([m]) => (m >> i) & 1).sort((a, b) => bc(+a[0]) - bc(+b[0]) || b[1].dep - a[1].dep);
    return [cand[0][1].x, cand[0][1].y, cand[0][1].dep];
  });
}
function bc(m) { return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); }
if (new Set(Object.values(LAY).map((l) => l.cf)).size !== Object.keys(LAY).length) throw new Error('venn: duplicate layouts');
export const layoutOf = (cf) => Object.keys(LAY).find((k) => LAY[k].cf === cf);

const r1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const circ = (c, o = {}) => `<circle cx="${r1(c.x)}" cy="${r1(c.y)}" r="${r1(c.r)}" fill="${o.fill || 'none'}"${o.fill ? ' fill-opacity="0.1"' : ''} stroke="${o.acc ? 'var(--c)' : 'currentColor'}" stroke-width="${o.w || 2.5}"/>`;
const txt = (x, y, s, sz = 11, acc = false) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" dominant-baseline="central" fill="${acc ? 'var(--c)' : 'currentColor'}" font-size="${sz}" font-weight="700">${esc(s)}</text>`;
/** One diagram cell (100-box). labels: optional [l0,l1,l2] written at each circle's own spot; p = circle→label order. */
export function cellBody(key, labels) {
  const L = LAY[key];
  return L.c.map((c, i) => circ(c, { acc: i === 0 })).join('') + (labels ? L.c.map((_, i) => txt(L.lab[i][0], L.lab[i][1], labels[i], r1(Math.min(11, (1.75 * L.lab[i][2]) / (0.62 * String(labels[i]).length))))).join('') : '');
}
/** Big labelled lesson/notes figure of a layout. */
export const layFig = (key, labels, aria) => svgWrap(`<g transform="translate(10 5) scale(1.9)">${cellBody(key, labels)}</g>`, aria, 210, 200);

// ---------------------------------------------------------------- class-relationship bank (regions over A,B,C)
const RG = (s) => s.split(' ').map((w) => [...w].reduce((a, ch) => a | (1 << 'ABC'.indexOf(ch)), 0));
const CL = [
  ['Doctors|Women|Mothers', 'ডাক্তার|মহিলা|মা', 'A B AB BC ABC'],
  ['India|West Bengal|Kolkata', 'ভারত|পশ্চিমবঙ্গ|কলকাতা', 'A AB ABC'],
  ['Fruits|Mangoes|Potatoes', 'ফল|আম|আলু', 'A AB C'],
  ['Animals|Dogs|Cats', 'প্রাণী|কুকুর|বিড়াল', 'A AB AC'],
  ['Teachers|Singers|Dancers', 'শিক্ষক|গায়ক|নৃত্যশিল্পী', 'A B C AB AC BC ABC'],
  ['Pens|Pencils|Erasers', 'কলম|পেনসিল|ইরেজার', 'A B C'],
  ['Games|Cricket|Football', 'খেলা|ক্রিকেট|ফুটবল', 'A AB AC'],
  ['Indians|Kolkata residents|Doctors', 'ভারতীয়|কলকাতার বাসিন্দা|ডাক্তার', 'A C AB AC ABC'],
  ['Mammals|Whales|Fishes', 'স্তন্যপায়ী|তিমি|মাছ', 'A AB C'],
  ['Musicians|Guitarists|Pianists', 'সংগীতশিল্পী|গিটারবাদক|পিয়ানোবাদক', 'A AB AC ABC'],
  ['Rivers|Ganga|Lakes', 'নদী|গঙ্গা|হ্রদ', 'A AB C'],
  ['Earth|Moon|Sun', 'পৃথিবী|চাঁদ|সূর্য', 'A B C'],
  ['Women|Engineers|Mothers', 'মহিলা|ইঞ্জিনিয়ার|মা', 'A B AB AC ABC'],
  ['Universe|Earth|India', 'মহাবিশ্ব|পৃথিবী|ভারত', 'A AB ABC'],
  ['Tables|Furniture|Chairs', 'টেবিল|আসবাবপত্র|চেয়ার', 'AB B BC'],
  ['Cricketers|Footballers|Hockey players', 'ক্রিকেটার|ফুটবলার|হকি খেলোয়াড়', 'A B C AB AC BC ABC'],
  ['Lawyers|Politicians|Social workers', 'আইনজীবী|রাজনীতিবিদ|সমাজকর্মী', 'A B C AB AC BC ABC'],
  ['Cows|Goats|Herbivores', 'গরু|ছাগল|তৃণভোজী', 'AC BC C'],
  ['Fathers|Men|Doctors', 'বাবা|পুরুষ|ডাক্তার', 'AB B ABC BC C'],
  ['Sun|Stars|Planets', 'সূর্য|নক্ষত্র|গ্রহ', 'AB B C'],
  ['Copper|Metals|Wood', 'তামা|ধাতু|কাঠ', 'AB B C'],
  ['Gold|Silver|Ornaments', 'সোনা|রুপো|অলংকার', 'A B C AC BC'],
  ['Nose|Ears|Body parts', 'নাক|কান|শরীরের অঙ্গ', 'AC BC C'],
  ['Pigeons|Birds|Dogs', 'পায়রা|পাখি|কুকুর', 'AB B C'],
  ['Parrots|Crows|Birds', 'টিয়া|কাক|পাখি', 'AC BC C'],
  ['Clerks|Officers|Graduates', 'কেরানি|অফিসার|স্নাতক', 'A B C AC BC'],
  ['Buses|Cars|Vehicles', 'বাস|মোটরগাড়ি|যানবাহন', 'AC BC C'],
  ['Mothers|Sisters|Women', 'মা|বোন|মহিলা', 'AC BC ABC C'],
  ['Squares|Rectangles|Quadrilaterals', 'বর্গক্ষেত্র|আয়তক্ষেত্র|চতুর্ভুজ', 'ABC BC C'],
  ['Triangles|Circles|Geometric figures', 'ত্রিভুজ|বৃত্ত|জ্যামিতিক চিত্র', 'AC BC C'],
  ['Asia|India|Delhi', 'এশিয়া|ভারত|দিল্লি', 'A AB ABC'],
  ['Insects|Flies|Spiders', 'কীটপতঙ্গ|মাছি|মাকড়সা', 'A AB C'],
  ['Professors|Scientists|Researchers', 'অধ্যাপক|বিজ্ঞানী|গবেষক', 'A B C AB AC BC ABC'],
  ['Kerala|Tamil Nadu|India', 'কেরালা|তামিলনাড়ু|ভারত', 'AC BC C'],
  ['Indians|Asians|Europeans', 'ভারতীয়|এশীয়|ইউরোপীয়', 'AB B C'],
  ['Fishes|Sharks|Whales', 'মাছ|হাঙর|তিমি', 'A AB C'],
  ['Rice|Wheat|Cereals', 'চাল|গম|দানাশস্য', 'AC BC C'],
  ['Lions|Tigers|Carnivores', 'সিংহ|বাঘ|মাংসাশী', 'AC BC C'],
  ['Moon|Satellites|Planets', 'চাঁদ|উপগ্রহ|গ্রহ', 'AB B C'],
  ['Doctors|Patients|Human beings', 'ডাক্তার|রোগী|মানুষ', 'AC BC ABC C'],
  ['Students|Hostellers|Footballers', 'ছাত্র|হস্টেলবাসী (ছাত্র)|ফুটবলার', 'A AB AC ABC C'],
  ['Pulses|Cereals|Rice', 'ডাল|দানাশস্য|চাল', 'A B BC'],
  ['Painters|Engineers|Women', 'চিত্রশিল্পী|ইঞ্জিনিয়ার|মহিলা', 'A B C AB AC BC ABC'],
  ['Clothes|Shirts|Trousers', 'পোশাক|শার্ট|প্যান্ট', 'A AB AC'],
  ['Smartphones|Phones|Laptops', 'স্মার্টফোন|ফোন|ল্যাপটপ', 'AB B C'],
  ['Liquids|Milk|Petrol', 'তরল|দুধ|পেট্রোল', 'A AB AC'],
  ['Metals|Gold|Liquids', 'ধাতু|সোনা|তরল', 'A AB AC C'],
  ['Living beings|Trees|Flying objects', 'জীব|গাছ|উড়ন্ত বস্তু', 'A AB AC C'],
  ['Vegetables|Green things|Potatoes', 'সবজি|সবুজ জিনিস|আলু', 'A B AB AC'],
  ['Children|Players|Newborn babies', 'শিশু|খেলোয়াড়|সদ্যোজাত শিশু', 'A B AB AC'],
  ['Doctors|Lawyers|Tables', 'ডাক্তার|আইনজীবী|টেবিল', 'A B AB C'],
  ['Graduates|Clerks|Birds', 'স্নাতক|কেরানি|পাখি', 'A B AB C'],
  ['Nurses|Women|Pens', 'নার্স|মহিলা|কলম', 'A B AB C'],
  ['Indians|Sportspersons|Indian cricketers', 'ভারতীয়|খেলোয়াড়|ভারতীয় ক্রিকেটার', 'A B AB ABC'],
  ['Women|Doctors|Female surgeons', 'মহিলা|ডাক্তার|মহিলা সার্জন', 'A B AB ABC'],
  ['Bengalis|Writers|Bengali poets', 'বাঙালি|লেখক|বাঙালি কবি', 'A B AB ABC'],
  ['Cars|Buses|Red things', 'মোটরগাড়ি|বাস|লাল জিনিস', 'A B C AC BC'],
  ['Iron|Copper|Wires', 'লোহা|তামা|তার', 'A B C AC BC'],
  ['Doctors|Surgeons|Children', 'ডাক্তার|সার্জন|শিশু', 'A AB C'],
  ['Teachers|Graduates|Tigers', 'শিক্ষক|স্নাতক|বাঘ', 'A B AB C'],
  ['Kolkata|Mumbai|Indian cities', 'কলকাতা|মুম্বই|ভারতের শহর', 'AC BC C'],
  ['Hockey|Sports|Chess', 'হকি|খেলা|দাবা', 'AB B BC'],
].map(([en, bn, rg]) => {
  const ms = RG(rg), lay = layoutOf(canon(ms));
  if (!lay) throw new Error('venn bank: no layout for ' + en);
  return { en: en.split('|'), bn: bn.split('|'), ms, lay };
});

// pairwise relation of classes i, j from the region list (computed, never typed by hand)
function rel(ms, i, j, nm) {
  const has = (f) => ms.some(f), X = nm[i], Y = nm[j];
  const xy = has((m) => (m >> i) & 1 && (m >> j) & 1), xn = has((m) => (m >> i) & 1 && !((m >> j) & 1)), yn = has((m) => (m >> j) & 1 && !((m >> i) & 1));
  if (!xy) return `${X} ও ${Y}-এর মধ্যে কোনো মিল নেই → আলাদা বৃত্ত`;
  if (!xn && !yn) return `${X} আর ${Y} একই শ্রেণি → একই বৃত্ত`;
  if (!xn) return `সব ${X}-ই ${Y} → ${X}-এর বৃত্ত ${Y}-এর ভেতরে`;
  if (!yn) return `সব ${Y}-ই ${X} → ${Y}-এর বৃত্ত ${X}-এর ভেতরে`;
  return `কিছু ${X} ${Y}, কিছু নয় → বৃত্ত দুটো আংশিক কাটে`;
}
const relLines = (ms, nm) => [rel(ms, 0, 1, nm), rel(ms, 0, 2, nm), rel(ms, 1, 2, nm)];

const KEYS = Object.keys(LAY);
const diagQ = (it) => {
  const wrongKeys = sample(KEYS.filter((k) => k !== it.lay), 3);
  return figq({
    en: `Which of the following diagrams best represents the relationship among: ${it.en.join(', ')}?`,
    bn: `${it.bn.join(', ')} — এই তিনটি শ্রেণির সম্পর্ক কোন চিত্রে সবচেয়ে ভালোভাবে দেখানো হয়েছে?`,
    problem: [], noProblem: true,
    right: cellBody(it.lay), wrong: wrongKeys.map((k) => cellBody(k)),
    steps: [...relLines(it.ms, it.bn), `তিনটি জোড়া মিলিয়ে চিত্র: ${LAY[it.lay].bn}`, 'উত্তর {ans}'],
    trick: 'কেন কাজ করে: তিনটি জোড়ার (1-2, 1-3, 2-3) সম্পর্ক — ভেতরে / আংশিক / আলাদা — ঠিক হলে চিত্র একটাই দাঁড়ায়। আগে "সব X-ই Y" জোড়াটা খোঁজো।',
  });
};

// ---------------------------------------------------------------- numbered 3-circle figure (vcount)
const W3 = 300, H3 = 222;
const THREE = [C(120, 88, 58), C(180, 88, 58), C(150, 140, 58)];
const R3 = regs(THREE, W3, H3, 2);
const GROUPS = [
  ['Cricket', 'Football', 'Hockey', 'ক্রিকেট', 'ফুটবল', 'হকি', 'play', 'খেলে'],
  ['Tea', 'Coffee', 'Milk', 'চা', 'কফি', 'দুধ', 'drink', 'পান করে'],
  ['Hindi', 'English', 'Bengali', 'হিন্দি', 'ইংরেজি', 'বাংলা', 'speak', 'বলতে পারে'],
  ['Newspaper A', 'Newspaper B', 'Newspaper C', 'সংবাদপত্র A', 'সংবাদপত্র B', 'সংবাদপত্র C', 'read', 'পড়ে'],
  ['Maths', 'Physics', 'Chemistry', 'অঙ্ক', 'পদার্থবিদ্যা', 'রসায়ন', 'like', 'পছন্দ করে'],
  ['Bus', 'Train', 'Metro', 'বাস', 'ট্রেন', 'মেট্রো', 'use', 'ব্যবহার করে'],
  ['Singing', 'Dancing', 'Painting', 'গান', 'নাচ', 'ছবি আঁকা', 'learn', 'শেখে'],
  ['Mango', 'Banana', 'Apple', 'আম', 'কলা', 'আপেল', 'like', 'পছন্দ করে'],
];
function countFig(G, nums, aria) {
  let b = THREE.map((c, i) => circ(c, { acc: i === 0 })).join('');
  b += txt(62, 18, G[0], 13) + txt(238, 18, G[1], 13) + txt(150, 211, G[2], 13);
  for (const m in nums) b += txt(R3[m].x, R3[m].y, nums[m], 14, true);
  return svgWrap(b, aria, W3, H3);
}
const onlyM = [1, 2, 4], pairM = [3, 5, 6];
const sumOf = (N, ms) => ms.reduce((a, m) => a + N[m], 0);
function countQ(hard) {
  const G = pick(GROUPS), N = {};
  const vals = shuffle(Array.from({ length: 30 }, (_, i) => i + 2)).slice(0, 7);
  [1, 2, 3, 4, 5, 6, 7].forEach((m, i) => { N[m] = vals[i]; });
  const [i, j, k] = shuffle([0, 1, 2]), b = (t) => 1 << t, X = G[i], Y = G[j], Z = G[k], Xb = G[3 + i], Yb = G[3 + j], Zb = G[3 + k];
  const v = G[6], vb = G[7];
  const qs = hard ? [
    { en: `How many people ${v} at least two of the three?`, bn: `কতজন তিনটির মধ্যে অন্তত দুটি ${vb}?`, ms: [3, 5, 6, 7], why: 'অন্তত দুটি = ঠিক দুটি (তিনটি জোড়া-অংশ) + তিনটিই (মাঝের অংশ)', wr: [[3, 5, 6], [7], [1, 2, 4]] },
    { en: `How many people ${v} exactly one of the three?`, bn: `কতজন ঠিক একটি ${vb}?`, ms: [1, 2, 4], why: 'ঠিক একটি = শুধু-একটি বৃত্তের তিনটি বাইরের অংশ', wr: [[1, 2, 4, 7], [3, 5, 6], [1, 2]] },
    { en: `How many people ${v} ${X} or ${Y} but not ${Z}?`, bn: `কতজন ${Xb} বা ${Yb} ${vb} কিন্তু ${Zb} নয়?`, ms: [b(i), b(j), b(i) | b(j)], why: `${Xb} বা ${Yb}-এর অংশ থেকে ${Zb}-বৃত্তের ভেতরের সব অংশ বাদ`, wr: [[b(i), b(j)], [b(i), b(j), b(i) | b(j), 7], [b(i) | b(j)]] },
    { en: `How many people ${v} ${X} but neither ${Y} nor ${Z}, more than those who ${v} only ${Y}?`, bn: `শুধু ${Xb} ${vb} এমন লোক শুধু ${Yb} ${vb} এমন লোকের থেকে কতজন বেশি/কম (পার্থক্য)?`, diff: true },
    { en: `How many people ${v} ${X} but not ${Y}?`, bn: `কতজন ${Xb} ${vb} কিন্তু ${Yb} নয়?`, ms: [b(i), b(i) | b(k)], why: `${Xb}-বৃত্তের যে অংশ ${Yb}-বৃত্তের বাইরে: শুধু ${Xb} + (${Xb} ও ${Zb}, ${Yb} ছাড়া)`, wr: [[b(i)], [b(i), b(i) | b(k), 7], [b(i), b(i) | b(j)]] },
  ] : [
    { en: `How many people ${v} only ${X}?`, bn: `কতজন শুধু ${Xb} ${vb}?`, ms: [b(i)], why: `শুধু ${Xb} = ${Xb}-বৃত্তের যে অংশ অন্য কোনো বৃত্তে নেই`, wr: [[b(i), b(i) | b(j)], [b(j)], [b(i) | b(j) | b(k)]] },
    { en: `How many people ${v} ${X} and ${Y} but not ${Z}?`, bn: `কতজন ${Xb} ও ${Yb} দুটোই ${vb} কিন্তু ${Zb} নয়?`, ms: [b(i) | b(j)], why: `${Xb} ও ${Yb}-এর সাধারণ অংশ থেকে মাঝের (তিনটিরই) অংশ বাদ`, wr: [[b(i) | b(j), 7], [7], [b(i) | b(k)]] },
    { en: `How many people ${v} all three?`, bn: `কতজন তিনটিই ${vb}?`, ms: [7], why: 'তিনটি বৃত্তের সাধারণ অংশ = একদম মাঝের অংশ', wr: [[3], [5], [6]] },
    { en: `How many people in all ${v} ${X}?`, bn: `মোট কতজন ${Xb} ${vb}?`, ms: [b(i), b(i) | b(j), b(i) | b(k), 7], why: `${Xb}-বৃত্তের ভেতরের চারটি অংশই যোগ করতে হবে`, wr: [[b(i)], [b(i), b(i) | b(j), b(i) | b(k)], [b(i), 7]] },
    { en: `How many people ${v} exactly two of the three?`, bn: `কতজন ঠিক দুটি ${vb}?`, ms: [3, 5, 6], why: 'ঠিক দুটি = তিনটি জোড়া-অংশ, মাঝের অংশ বাদ', wr: [[3, 5, 6, 7], [7], [1, 2, 4]] },
  ];
  const q = pick(qs);
  const fig = countFig(G, N, `Venn diagram: ${G[0]}, ${G[1]}, ${G[2]}`);
  const head = `The diagram shows how many people ${v} ${G[0]}, ${G[1]} and ${G[2]}. `;
  const bhead = `চিত্রে দেখানো হয়েছে কতজন ${G[3]}, ${G[4]} ও ${G[5]} ${vb}। `;
  if (q.diff) {
    const a = N[b(i)], c = N[b(j)];
    if (a === c) return countQ(hard);
    const ans = Math.abs(a - c);
    return mk({ en: head + `What is the difference between the number of people who ${v} only ${X} and those who ${v} only ${Y}?`, bn: bhead + `শুধু ${Xb} আর শুধু ${Yb} ${vb} — এই দুই দলের সংখ্যার পার্থক্য কত?`, ans, wrong: [a + c, N[b(i) | b(j)], Math.abs(a - N[b(j) | b(k)])], fig,
      steps: [`শুধু ${Xb} = ${Xb}-বৃত্তের একক অংশ = ${a}`, `শুধু ${Yb} = ${Yb}-বৃত্তের একক অংশ = ${c}`, `পার্থক্য = ${Math.max(a, c)} − ${Math.min(a, c)} = ${ans}`],
      trick: '"শুধু" মানে কেবল একটি বৃত্তের ভেতরে, অন্য কোনো বৃত্তে নয়।' });
  }
  const ans = sumOf(N, q.ms), parts = q.ms.map((m) => N[m]);
  return mk({
    en: head + q.en, bn: bhead + q.bn, ans, fig,
    wrong: q.wr.map((w) => sumOf(N, w)),
    steps: [q.why, parts.length > 1 ? `সংশ্লিষ্ট অংশের সংখ্যা: ${parts.join(', ')}` : `ওই অংশে লেখা সংখ্যা ${ans}`, ...(parts.length > 1 ? [`যোগফল = ${parts.join(' + ')} = ${ans}`] : []), `উত্তর যাচাই: প্রতিটি অংশ একবারই নেওয়া হয়েছে → ${ans}`],
    trick: 'কেন কাজ করে: Venn-এর প্রতিটি ছোট অংশে আলাদা লোক — কেউ দুটো অংশে নেই, তাই সঠিক অংশগুলো একবার করে যোগ করলেই হয়।',
  });
}

// ---------------------------------------------------------------- shapes figure (rectangle, circle, triangle) with region numbers
const W4 = 300, H4 = 222;
const SHP = [{ k: 'r', x0: 25, y0: 40, x1: 170, y1: 160 }, C(190, 105, 65), { k: 't', p: [[105, 70], [250, 210], [35, 210]] }];
const R4 = regs(SHP, W4, H4, 2);
const SHN = ['rectangle', 'circle', 'triangle'], SHB = ['আয়তক্ষেত্র', 'বৃত্ত', 'ত্রিভুজ'];
const CATS = [
  ['doctors', 'women', 'urban people', 'ডাক্তার', 'মহিলা', 'শহরবাসী'],
  ['teachers', 'graduates', 'Bengali speakers', 'শিক্ষক', 'স্নাতক', 'বাংলাভাষী'],
  ['players', 'students', 'singers', 'খেলোয়াড়', 'ছাত্র', 'গায়ক'],
  ['honest people', 'educated people', 'rich people', 'সৎ মানুষ', 'শিক্ষিত মানুষ', 'ধনী মানুষ'],
  ['employed people', 'married people', 'young people', 'চাকরিজীবী', 'বিবাহিত', 'তরুণ'],
  ['farmers', 'voters', 'landowners', 'কৃষক', 'ভোটার', 'জমির মালিক'],
  ['engineers', 'cricketers', 'Kolkata residents', 'ইঞ্জিনিয়ার', 'ক্রিকেটার', 'কলকাতার বাসিন্দা'],
  ['dancers', 'actors', 'politicians', 'নৃত্যশিল্পী', 'অভিনেতা', 'রাজনীতিবিদ'],
  ['vegetarians', 'athletes', 'office workers', 'নিরামিষাশী', 'ক্রীড়াবিদ', 'অফিসকর্মী'],
  ['writers', 'teachers', 'women', 'লেখক', 'শিক্ষক', 'মহিলা'],
];
const shapeBase = () => {
  let b = `<rect x="25" y="40" width="145" height="120" fill="none" stroke="var(--c)" stroke-width="2.5"/>`;
  b += circ(SHP[1]) + `<polygon points="105,70 250,210 35,210" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="7 4"/>`;
  return b;
};
const desc = (m, nm) => {
  const ins = [0, 1, 2].filter((t) => (m >> t) & 1).map((t) => nm[t]), out = [0, 1, 2].filter((t) => !((m >> t) & 1)).map((t) => nm[t]);
  return { ins, out };
};
const enDesc = (m, nm) => { const { ins, out } = desc(m, nm); return `${ins.join(' and ')}${out.length ? ` but not ${out.join(' or ')}` : ''}`; };
const bnDesc = (m, nm) => { const { ins, out } = desc(m, nm); return `${ins.join(' ও ')}${ins.length === 2 ? ' (দুটোই)' : ins.length === 3 ? ' (তিনটিই)' : ''}${out.length ? `, কিন্তু ${out.join(' বা ')} নয়` : ''}`; };
function shapeQ() {
  const cat = pick(CATS), p = shuffle([0, 1, 2]); // shape s represents category p[s]
  const nm = [0, 1, 2].map((s) => cat[p[s]]), nb = [0, 1, 2].map((s) => cat[3 + p[s]]);
  const vals = shuffle(Array.from({ length: 19 }, (_, i) => i + 1)).slice(0, 7), N = {};
  [1, 2, 3, 4, 5, 6, 7].forEach((m, i) => { N[m] = vals[i]; });
  let b = shapeBase();
  for (const m in N) b += txt(R4[m].x, R4[m].y, N[m], 14, true);
  const fig = svgWrap(b, 'rectangle, circle and triangle with numbers', W4, H4);
  const m = pick([3, 5, 6, 7, 1, 2, 4, 3, 5, 6]);
  const near = [1, 2, 3, 4, 5, 6, 7].filter((x) => x !== m).sort((a, c) => bc(a ^ m) - bc(c ^ m));
  const wrong = [...near.slice(0, 2), pick(near.slice(2))].map((x) => String(N[x]));
  const map = [0, 1, 2].map((s) => `${SHN[s]} = ${nm[s]}`).join(', ');
  return mkS({
    en: `In the figure, the ${map}. Which number represents ${enDesc(m, nm)}?`,
    bn: `চিত্রে ${[0, 1, 2].map((s) => `${SHB[s]} = ${nb[s]}`).join(', ')}। কোন সংখ্যাটি ${bnDesc(m, nb)} — এমন লোকদের বোঝায়?`,
    ans: String(N[m]), wrong, fig,
    steps: [
      `যাদের হতে হবে: ${desc(m, nb).ins.map((x, t) => x).join(', ')} → ওই আকারগুলোর ভেতরে`,
      desc(m, nb).out.length ? `যাদের হওয়া চলবে না: ${desc(m, nb).out.join(', ')} → ওই আকারের বাইরে` : 'তিনটি আকারেরই ভেতরে থাকতে হবে → তিনটির সাধারণ অংশ',
      `এই শর্ত একসাথে মানে কেবল একটি অংশ, সেখানে লেখা ${N[m]}`,
      `উত্তর ${N[m]}`,
    ],
    trick: 'কেন কাজ করে: প্রতিটি সংখ্যা ঠিক একটি অংশে, আর প্রতিটি অংশ = "কোন আকারের ভেতরে + কোনগুলোর বাইরে" এই জোড়া দিয়ে একমাত্রভাবে চেনা যায়।',
  });
}

// ---------------------------------------------------------------- shaded region (vshade)
const shadePath = (R, ms) => {
  let d = '';
  for (const m of ms) for (const [x, y] of R[m].pts) if ((x + y) % 4 === 0) d += `M${x - 1} ${y - 1}h2.4v2.4h-2.4z`;
  return `<path d="${d}" fill="var(--c)" fill-opacity="0.75"/>`;
};
const SH_SETS = [
  { ms: [7], en: (n) => `${n[0]}, ${n[1]} and ${n[2]} — all three`, bn: (n) => `${n[0]}, ${n[1]} ও ${n[2]} — তিনটিই` },
  ...[0, 1, 2].map((t) => ({ ms: [1 << t], en: (n) => `only ${n[t]}`, bn: (n) => `শুধু ${n[t]}` })),
  ...[3, 5, 6].map((m) => ({ ms: [m], en: (n) => enDesc(m, n), bn: (n) => bnDesc(m, n) })),
  ...[0, 1, 2].map((t) => ({ ms: [1 << t, (1 << t) | (1 << ((t + 1) % 3))], en: (n) => `${n[t]} but not ${n[(t + 2) % 3]}`, bn: (n) => `${n[t]}, কিন্তু ${n[(t + 2) % 3]} নয়` })),
  { ms: [3, 5, 6], en: (n) => 'exactly two of the three groups', bn: () => 'তিনটির মধ্যে ঠিক দুটি দলে' },
  { ms: [1, 2, 4], en: (n) => 'exactly one of the three groups', bn: () => 'তিনটির মধ্যে ঠিক একটি দলে' },
];
function shadeQ() {
  const cat = pick(CATS), p = shuffle([0, 1, 2]);
  const nm = [0, 1, 2].map((s) => cat[p[s]]), nb = [0, 1, 2].map((s) => cat[3 + p[s]]);
  const right = pick(SH_SETS), key = (s) => s.ms.slice().sort().join();
  const others = sample(SH_SETS.filter((s) => key(s) !== key(right)), 3);
  const fig = svgWrap(shapeBase() + shadePath(R4, right.ms), 'figure with a shaded region', W4, H4);
  const map = [0, 1, 2].map((s) => `${SHN[s]} = ${nm[s]}`).join(', ');
  const inside = (m) => [0, 1, 2].filter((t) => (m >> t) & 1).map((t) => SHB[t]).join(' + ');
  return mkS({
    en: `In the figure, the ${map}. The shaded part represents:`,
    bn: `চিত্রে ${[0, 1, 2].map((s) => `${SHB[s]} = ${nb[s]}`).join(', ')}। দাগানো (shaded) অংশটি কাদের বোঝায়?`,
    ans: right.en(nm), wrong: others.map((s) => s.en(nm)), fig,
    steps: [
      `দাগানো অংশ কোন কোন আকারের ভেতরে: ${right.ms.map(inside).join(' | ')}`,
      'যে আকারের বাইরে দাগ আছে, সেই দল বাদ ("but not"); সব দাগে যে আকার আছে, সেটি আবশ্যিক',
      `তাই দাগানো অংশ = ${right.bn(nb)}`,
      `অন্য বিকল্পগুলো আরো বেশি বা কম অংশ নেয় → বাদ`,
    ],
    trick: 'কেন কাজ করে: দাগের প্রতিটি টুকরোর জন্য "কোন আকারের ভেতরে / বাইরে" লেখো — যে দল সব টুকরোয় ভেতরে সেটা "and", যে দল সব টুকরোয় বাইরে সেটা "not"।',
  });
}

// ---------------------------------------------------------------- statements → labelled diagram (vstat)
const ST = {
  all: (x, y) => ({ t: 'all', x, y, en: `All ${x} are ${y}`, ok: (S, a, b) => S.every((m) => !((m >> a) & 1) || ((m >> b) & 1)) }),
  some: (x, y) => ({ t: 'some', x, y, en: `Some ${x} are ${y}`, ok: (S, a, b) => S.some((m) => ((m >> a) & 1) && ((m >> b) & 1)) }),
  no: (x, y) => ({ t: 'no', x, y, en: `No ${x} is ${y}`, ok: (S, a, b) => S.every((m) => !(((m >> a) & 1) && ((m >> b) & 1))) }),
  not: (x, y) => ({ t: 'not', x, y, en: `Some ${x} are not ${y}`, ok: (S, a, b) => S.some((m) => ((m >> a) & 1) && !((m >> b) & 1)) }),
};
export const STB = { all: (x, y) => `সব ${x}-ই ${y}`, some: (x, y) => `কিছু ${x} হলো ${y}`, no: (x, y) => `কোনো ${x} ${y} নয়`, not: (x, y) => `কিছু ${x} ${y} নয়` };
/** all labelled diagrams: { key, p, S } where S = region list in term bits (term t = letter t). */
export const LABELLED = KEYS.flatMap((key) => PERMS.map((p) => ({ key, p, S: LAY[key].ms.map((m) => remap(m, p)) })));
const labCell = (d, names) => cellBody(d.key, [0, 1, 2].map((i) => names[d.p[i]]));
function statQ() {
  const T = ['A', 'B', 'C'];
  for (let g = 0; g < 200; g++) {
    const k1 = pick(['all', 'all', 'some', 'no', 'not']), k2 = pick(['all', 'some', 'no', 'no', 'all']);
    const [a, b, c] = shuffle([0, 1, 2]);
    const s1 = ST[k1](T[a], T[b]), s2 = ST[k2](T[b], T[c]);
    const sat = (d) => s1.ok(d.S, a, b) && s2.ok(d.S, b, c);
    const good = LABELLED.filter(sat), bad = LABELLED.filter((d) => !sat(d));
    if (!good.length || bad.length < 3) continue;
    const right = pick(good), wrongs = sample(bad, 3);
    const wb = wrongs.map((d) => labCell(d, T));
    const rb = labCell(right, T);
    if (new Set([rb, ...wb]).size < 4) continue;
    const fails = (d) => (!s1.ok(d.S, a, b) ? `"${s1.en}"` : `"${s2.en}"`);
    return figq({
      en: `Which diagram correctly represents the statements: "${s1.en}" and "${s2.en}"?`,
      bn: `কোন চিত্রটি এই দুটি বিবৃতিকে ঠিকভাবে দেখায়: "${STB[k1](T[a], T[b])}" এবং "${STB[k2](T[b], T[c])}"?`,
      problem: [], noProblem: true, right: rb, wrong: wb,
      steps: [
        `প্রথম বিবৃতি: ${s1.en} → ${k1 === 'all' ? `${T[a]}-বৃত্ত পুরোটা ${T[b]}-এর ভেতরে` : k1 === 'no' ? `${T[a]} ও ${T[b]} একদম আলাদা` : k1 === 'some' ? `${T[a]} ও ${T[b]}-এর অন্তত কিছুটা সাধারণ অংশ` : `${T[a]}-এর কিছু অংশ ${T[b]}-এর বাইরে`}`,
        `দ্বিতীয় বিবৃতি: ${s2.en} → ${k2 === 'all' ? `${T[b]}-বৃত্ত পুরোটা ${T[c]}-এর ভেতরে` : k2 === 'no' ? `${T[b]} ও ${T[c]} একদম আলাদা` : k2 === 'some' ? `${T[b]} ও ${T[c]}-এর অন্তত কিছুটা সাধারণ অংশ` : `${T[b]}-এর কিছু অংশ ${T[c]}-এর বাইরে`}`,
        `প্রতিটি বিকল্প পরীক্ষা: বাকি তিনটি চিত্র যথাক্রমে ${wrongs.map(fails).join(', ')} ভাঙে`,
        `যে চিত্রে দুটি বিবৃতিই সত্য সেটাই ঠিক: উত্তর {ans}`,
      ],
      trick: 'কেন কাজ করে: একটি চিত্র ঠিক মানে তাতে প্রতিটি বিবৃতি সত্য — তাই প্রতিটি বিকল্পে প্রথমে "All/No" (সবচেয়ে কড়া শর্ত) যাচাই করো, তারপর "Some"।',
    });
  }
  throw new Error('statQ failed');
}

// ---------------------------------------------------------------- number problems
const NAMES2 = [
  ['Hindi', 'English', 'হিন্দি', 'ইংরেজি', 'speak', 'বলতে পারে', 'persons', 'জন লোকের'],
  ['tea', 'coffee', 'চা', 'কফি', 'like', 'পছন্দ করে', 'people', 'জন লোকের'],
  ['cricket', 'football', 'ক্রিকেট', 'ফুটবল', 'play', 'খেলে', 'students', 'জন ছাত্রের'],
  ['newspaper P', 'newspaper Q', 'সংবাদপত্র P', 'সংবাদপত্র Q', 'read', 'পড়ে', 'families', 'টি পরিবারের'],
  ['Maths', 'Science', 'অঙ্কে', 'বিজ্ঞানে', 'passed in', 'পাস করেছে', 'students', 'জন ছাত্রের'],
];
function vs2() {
  const T = pick(NAMES2), both = ri(5, 40), a = both + ri(5, 60), b = both + ri(5, 60), none = ri(0, 30), N = a + b - both + none;
  const v = ri(0, 3);
  const hd = `In a group of ${N} ${T[6]}, ${a} ${T[4]} ${T[0]} and ${b} ${T[4]} ${T[1]}`;
  const bh = `${N} ${T[7]} মধ্যে ${a} জন ${T[2]} ${T[5]} এবং ${b} জন ${T[3]} ${T[5]}`;
  const f = 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)';
  const why = 'কেন: দুটোই যারা করে তারা n(A) আর n(B) — দুবার গোনা হয়েছে, তাই একবার বাদ দিতে হয়';
  if (v === 0) {
    if (!none) return vs2();
    return mk({ en: `${hd}; ${both} ${T[4]} both. How many ${T[4]} neither?`, bn: `${bh}; ${both} জন দুটোই ${T[5]}। কতজন কোনোটাই ${T[5]} না?`, ans: none, wrong: [N - a - b + 2 * both, N - a - b + both + both, Math.abs(N - a - b)].filter((x) => x !== none),
      steps: [`${f} — ${why}`, `অন্তত একটি = ${a} + ${b} − ${both} = ${a + b - both}`, `কোনোটাই নয় = মোট − অন্তত একটি = ${N} − ${a + b - both} = ${none}`],
      trick: 'Neither = Total − (A + B − Both)।' });
  }
  if (v === 1) {
    return mk({ en: `${hd}; ${none} ${T[4]} neither. How many ${T[4]} both?`, bn: `${bh}; ${none} জন কোনোটাই ${T[5]} না। কতজন দুটোই ${T[5]}?`, ans: both, wrong: [a + b - N, N - none - a, both + none],
      steps: [`অন্তত একটি = মোট − কোনোটাই নয় = ${N} − ${none} = ${N - none}`, `${f} → ${N - none} = ${a} + ${b} − Both — ${why}`, `Both = ${a} + ${b} − ${N - none} = ${both}`, `যাচাই: ${a - both} + ${b - both} + ${both} + ${none} = ${N} ✓`],
      trick: 'Both = A + B − (Total − Neither)। "অতিরিক্ত গোনা"-টাই Both।' });
  }
  if (v === 2) {
    return mk({ en: `${hd}; ${both} ${T[4]} both. How many ${T[4]} only ${T[0]}?`, bn: `${bh}; ${both} জন দুটোই ${T[5]}। কতজন শুধু ${T[2]} ${T[5]}?`, ans: a - both, wrong: [a, b - both, a - both + none],
      steps: [`${T[2]} ${T[5]} এমন ${a} জনের মধ্যে ${both} জন ${T[3]}-ও ${T[5]}`, `শুধু ${T[2]} = ${a} − ${both} = ${a - both}`, `কেন: "শুধু" মানে দুটোই-যারা তাদের বাদ দিয়ে বাকি অংশ`],
      trick: 'Only A = n(A) − n(A ∩ B)।' });
  }
  return mk({ en: `${hd}; ${both} ${T[4]} both and ${none} ${T[4]} neither. How many ${T[4]} exactly one of the two?`, bn: `${bh}; ${both} জন দুটোই, ${none} জন কোনোটাই ${T[5]} না। কতজন ঠিক একটি ${T[5]}?`, ans: a + b - 2 * both, wrong: [a + b - both, a + b, N - both],
    steps: [`শুধু ${T[2]} = ${a} − ${both} = ${a - both}`, `শুধু ${T[3]} = ${b} − ${both} = ${b - both}`, `ঠিক একটি = ${a - both} + ${b - both} = ${a + b - 2 * both}`, `কেন: "ঠিক একটি" থেকে both দুই দিক থেকেই বাদ যায় → A + B − 2 × Both`],
    trick: 'Exactly one = A + B − 2 × Both।' });
}
function vpct() {
  const v = ri(0, 2), s = pick([['Hindi', 'English', 'হিন্দি', 'ইংরেজি'], ['Maths', 'Science', 'অঙ্ক', 'বিজ্ঞান'], ['Paper I', 'Paper II', 'পেপার I', 'পেপার II']]);
  const both = ri(2, 15) * 1, a = both + ri(5, 35), b = both + ri(5, 35);
  if (a + b - both >= 95) return vpct();
  const pass = 100 - (a + b - both);
  if (v === 0) return mk({
    en: `In an examination, ${a}% of the candidates failed in ${s[0]}, ${b}% failed in ${s[1]} and ${both}% failed in both. What percentage passed in both subjects?`,
    bn: `একটি পরীক্ষায় ${a}% পরীক্ষার্থী ${s[2]}-তে, ${b}% ${s[3]}-তে এবং ${both}% দুটোতেই ফেল করেছে। কত শতাংশ দুটোতেই পাস করেছে?`,
    ans: pass, unit: '%', wrong: [100 - a - b, 100 - a - b + 2 * both, a + b - both],
    steps: [`অন্তত একটিতে ফেল = ${a} + ${b} − ${both} = ${a + b - both}% (দুটোতেই ফেল করা ${both}% দুবার গোনা হয়েছিল)`, `যারা অন্তত একটিতে ফেল করেনি তারাই দুটোতে পাস`, `দুটোতেই পাস = 100 − ${a + b - both} = ${pass}%`],
    trick: 'Pass in both = 100 − (F₁ + F₂ − F both)।' });
  const k = pick([2, 4, 5, 10, 20]), passN = pass * k, total = 100 * k;
  if (v === 1) return mk({
    en: `In an examination, ${a}% failed in ${s[0]}, ${b}% failed in ${s[1]} and ${both}% failed in both. If ${passN} candidates passed in both, how many candidates appeared?`,
    bn: `পরীক্ষায় ${a}% ${s[2]}-তে, ${b}% ${s[3]}-তে ও ${both}% দুটোতেই ফেল। দুটোতে পাস করেছে ${passN} জন হলে মোট পরীক্ষার্থী কত?`,
    ans: total, wrong: [Math.round((passN * 100) / (100 - a - b + 2 * both)) || total + 100, passN + a + b, Math.round(passN * 100 / (100 - both))],
    steps: [`দুটোতে পাস % = 100 − (${a} + ${b} − ${both}) = ${pass}%`, `${pass}% = ${passN} জন`, `মোট = ${passN} × 100 ÷ ${pass} = ${total}`],
    trick: 'আগে Pass-both % বের করো, তারপর ঐকিক নিয়ম।' });
  return mk({
    en: `In a survey, ${100 - a}% people like ${s[0]} and ${100 - b}% like ${s[1]}. If ${pass}% like both, what percentage like neither?`,
    bn: `একটি সমীক্ষায় ${100 - a}% লোক ${s[2]} এবং ${100 - b}% লোক ${s[3]} পছন্দ করে। ${pass}% দুটোই পছন্দ করলে কত শতাংশ কোনোটাই পছন্দ করে না?`,
    ans: both, unit: '%', wrong: [a + b - both, 100 - pass, Math.abs(a - b) + 1],
    steps: [`অন্তত একটি পছন্দ = ${100 - a} + ${100 - b} − ${pass} = ${100 - both}% (দুটোই-যারা দুবার গোনা)`, `কোনোটাই নয় = 100 − ${100 - both}`, `= ${both}%`],
    trick: 'Neither % = 100 − (A% + B% − Both%)।' });
}
const N3 = [
  ['Hindi', 'English', 'Bengali', 'হিন্দি', 'ইংরেজি', 'বাংলা', 'read', 'পড়ে'],
  ['cricket', 'football', 'hockey', 'ক্রিকেট', 'ফুটবল', 'হকি', 'play', 'খেলে'],
  ['tea', 'coffee', 'juice', 'চা', 'কফি', 'জুস', 'like', 'পছন্দ করে'],
  ['newspaper A', 'newspaper B', 'newspaper C', 'সংবাদপত্র A', 'সংবাদপত্র B', 'সংবাদপত্র C', 'read', 'পড়ে'],
];
const rand3 = () => { const R = {}; [1, 2, 4].forEach((m) => { R[m] = ri(8, 40); }); [3, 5, 6].forEach((m) => { R[m] = ri(2, 15); }); R[7] = ri(1, 10); R[0] = ri(0, 25); return R; };
const tot = (R, t) => [1, 2, 3, 4, 5, 6, 7].filter((m) => (m >> t) & 1).reduce((s, m) => s + R[m], 0);
const pairT = (R, m) => R[m] + R[7];
function vs3() {
  const T = pick(N3), R = rand3(), A = tot(R, 0), B = tot(R, 1), Cc = tot(R, 2), AB = pairT(R, 3), AC = pairT(R, 5), BC = pairT(R, 6), U = A + B + Cc - AB - AC - BC + R[7], N = U + R[0];
  const hd = `In a survey of ${N} people, ${A} ${T[6]} ${T[0]}, ${B} ${T[6]} ${T[1]}, ${Cc} ${T[6]} ${T[2]}; ${AB} ${T[6]} ${T[0]} and ${T[1]}, ${BC} ${T[6]} ${T[1]} and ${T[2]}, ${AC} ${T[6]} ${T[0]} and ${T[2]}, and ${R[7]} ${T[6]} all three.`;
  const bh = `${N} জনের সমীক্ষায় ${A} জন ${T[3]}, ${B} জন ${T[4]}, ${Cc} জন ${T[5]} ${T[7]}; ${AB} জন ${T[3]} ও ${T[4]}, ${BC} জন ${T[4]} ও ${T[5]}, ${AC} জন ${T[3]} ও ${T[5]} ${T[7]}, এবং ${R[7]} জন তিনটিই ${T[7]}।`;
  const v = ri(0, 3);
  const fu = `n(A∪B∪C) = ${A} + ${B} + ${Cc} − ${AB} − ${BC} − ${AC} + ${R[7]} = ${U}`;
  const why = 'কেন: জোড়ায় থাকা লোক দুবার গোনা হয় তাই জোড়া বাদ; কিন্তু তিনটিতে থাকা লোক 3 বার যোগ হয়ে 3 বার বাদ গেছে — তাই একবার ফেরত যোগ';
  if (v === 0 && R[0] > 0) return mk({ en: `${hd} How many ${T[6]} none of the three?`, bn: `${bh} কতজন কোনোটাই ${T[7]} না?`, ans: R[0], wrong: [N - (A + B + Cc - AB - AC - BC), N - (A + B + Cc), N - U + R[7]].map(Math.abs),
    steps: [why, fu, `কোনোটাই নয় = ${N} − ${U} = ${R[0]}`], trick: 'None = Total − n(A∪B∪C); শেষে +n(all three) ভুলো না।' });
  if (v === 1 || v === 0) return mk({ en: `${hd} How many ${T[6]} only ${T[0]}?`, bn: `${bh} কতজন শুধু ${T[3]} ${T[7]}?`, ans: R[1], wrong: [A - AB - AC, A - AB, A - R[7]],
    steps: [`শুধু ${T[3]} = n(A) − n(A∩B) − n(A∩C) + n(A∩B∩C)`, `কেন: A∩B আর A∩C দুটোতেই তিনটিই-যারা আছে, তাই তারা দুবার বাদ গেছে — একবার ফেরত দিতে হয়`, `= ${A} − ${AB} − ${AC} + ${R[7]} = ${R[1]}`], trick: 'Only A = A − AB − AC + ABC।' });
  if (v === 2) { const ex2 = AB + BC + AC - 3 * R[7]; return mk({ en: `${hd} How many ${T[6]} exactly two of the three?`, bn: `${bh} কতজন ঠিক দুটি ${T[7]}?`, ans: ex2, wrong: [AB + BC + AC - R[7], AB + BC + AC, AB + BC + AC - 2 * R[7]],
    steps: [`প্রতিটি জোড়া সংখ্যায় (AB, BC, AC) তিনটিই-যারা ${R[7]} জন করে আছে`, `ঠিক দুটি = (AB + BC + AC) − 3 × ABC`, `= ${AB + BC + AC} − ${3 * R[7]} = ${ex2}`], trick: 'Exactly two = ΣPairs − 3 × All three।' }); }
  return mk({ en: `${hd} How many ${T[6]} at least one of the three?`, bn: `${bh} কতজন অন্তত একটি ${T[7]}?`, ans: U, wrong: [A + B + Cc - AB - AC - BC, A + B + Cc, U + R[7]],
    steps: [why, fu, `অন্তত একটি = ${U}`], trick: 'n(A∪B∪C) = ΣA − ΣAB + ABC।' });
}
function vexact() {
  const T = pick(N3), R = rand3(), A = tot(R, 0), B = tot(R, 1), Cc = tot(R, 2), e2 = R[3] + R[5] + R[6], t3 = R[7], e1 = R[1] + R[2] + R[4], U = e1 + e2 + t3, N = U + R[0];
  const v = ri(0, 2);
  const hd = `In a group of ${N} people, ${A} ${T[6]} ${T[0]}, ${B} ${T[6]} ${T[1]} and ${Cc} ${T[6]} ${T[2]}. ${e2} people ${T[6]} exactly two of these and ${t3} ${T[6]} all three.`;
  const bh = `${N} জনের দলে ${A} জন ${T[3]}, ${B} জন ${T[4]}, ${Cc} জন ${T[5]} ${T[7]}। ঠিক দুটি ${T[7]} ${e2} জন এবং তিনটিই ${t3} জন।`;
  const key = `ΣA = ${A} + ${B} + ${Cc} = ${A + B + Cc}; এখানে ঠিক-একটি-ওয়ালা 1 বার, ঠিক-দুটি-ওয়ালা 2 বার, তিনটি-ওয়ালা 3 বার গোনা`;
  if (v === 0) return mk({ en: `${hd} How many ${T[6]} exactly one?`, bn: `${bh} কতজন ঠিক একটি ${T[7]}?`, ans: e1, wrong: [A + B + Cc - e2 - t3, A + B + Cc - 2 * e2, U],
    steps: [key, `ঠিক একটি = ΣA − 2 × (ঠিক দুটি) − 3 × (তিনটি)`, `= ${A + B + Cc} − ${2 * e2} − ${3 * t3} = ${e1}`], trick: 'E1 + 2E2 + 3E3 = A + B + C।' });
  if (v === 1 && R[0] > 0) return mk({ en: `${hd} How many ${T[6]} none of the three?`, bn: `${bh} কতজন কোনোটাই ${T[7]} না?`, ans: R[0], wrong: [Math.abs(N - (A + B + Cc - e2 - t3)), Math.abs(N - (A + B + Cc - e2 - 3 * t3)), Math.abs(N - (A + B + Cc - 2 * e2 - 2 * t3)) + 1],
    steps: [key, `অন্তত একটি = ΣA − (ঠিক দুটি) − 2 × (তিনটি) = ${A + B + Cc} − ${e2} − ${2 * t3} = ${U}`, `কোনোটাই নয় = ${N} − ${U} = ${R[0]}`], trick: 'Union = ΣA − E2 − 2E3 (কারণ E2 একবার আর E3 দুবার বেশি গোনা)।' });
  return mk({ en: `${hd} How many ${T[6]} at least one of them?`, bn: `${bh} কতজন অন্তত একটি ${T[7]}?`, ans: U, wrong: [A + B + Cc - e2 - t3, A + B + Cc - 2 * e2 - 3 * t3, A + B + Cc - 2 * e2 - 2 * t3],
    steps: [key, 'অন্তত একটি = ΣA − E2 − 2 × E3, কারণ ঠিক-দুটি-ওয়ালারা 1 বার আর তিনটি-ওয়ালারা 2 বার বেশি গোনা হয়েছে', `= ${A + B + Cc} − ${e2} − ${2 * t3} = ${U}`], trick: 'Union = ΣA − E2 − 2E3।' });
}
function vmm2() {
  const N = ri(5, 20) * 10, a = ri(Math.ceil(N * 0.4), Math.floor(N * 0.9)), b = ri(Math.ceil(N * 0.4), Math.floor(N * 0.9)), s = pick(NAMES2);
  const mn = Math.max(0, a + b - N), mx = Math.min(a, b), v = mn > 0 ? ri(0, 2) : ri(1, 2);
  const hd = `Out of ${N} ${s[6]}, ${a} ${s[4]} ${s[0]} and ${b} ${s[4]} ${s[1]}.`, bh = `${N} ${s[7]} মধ্যে ${a} জন ${s[2]} ও ${b} জন ${s[3]} ${s[5]}।`;
  if (v === 0) return mk({ en: `${hd} What is the minimum number who ${s[4]} both?`, bn: `${bh} দুটোই ${s[5]} এমন লোক কমপক্ষে কতজন?`, ans: mn, wrong: [mx, N - mx, Math.abs(a - b)],
    steps: [`যত সম্ভব কম মিল চাইলে দুই দলকে যতটা পারা যায় আলাদা রাখো`, `${a} + ${b} = ${a + b} কিন্তু মোট লোক মাত্র ${N}`, `বাড়তি ${a + b} − ${N} = ${mn} জনকে দুটো দলেই থাকতেই হবে → minimum = ${mn}`], trick: 'Min both = A + B − Total (ঋণাত্মক হলে 0)।' });
  if (v === 1) return mk({ en: `${hd} What is the maximum number who ${s[4]} both?`, bn: `${bh} দুটোই ${s[5]} এমন লোক সর্বোচ্চ কতজন হতে পারে?`, ans: mx, wrong: [mn || mx + 5, a + b - mx, N - Math.max(a, b) || mx - 5],
    steps: ['সর্বোচ্চ মিল তখন, যখন ছোট দলটি পুরোপুরি বড় দলের ভেতরে', `ছোট দল = min(${a}, ${b}) = ${mx}`, `তাই maximum both = ${mx}`], trick: 'Max both = min(A, B)।' });
  const mxN = N - Math.max(a, b);
  if (mxN <= 0) return vmm2();
  return mk({ en: `${hd} What is the maximum number who ${s[4]} neither?`, bn: `${bh} কোনোটাই ${s[5]} না — এমন লোক সর্বোচ্চ কতজন?`, ans: mxN, wrong: [N - a - b + mn || mxN + 5, N - Math.min(a, b), mxN + mn || mxN + 10].filter((x) => x !== mxN),
    steps: ['কোনোটাই-না সর্বোচ্চ হবে যখন "অন্তত একটি" সবচেয়ে কম — অর্থাৎ ছোট দলটি বড় দলের ভেতরে', `তখন অন্তত একটি = max(${a}, ${b}) = ${Math.max(a, b)}`, `সর্বোচ্চ কোনোটাই নয় = ${N} − ${Math.max(a, b)} = ${mxN}`], trick: 'Max neither = Total − max(A, B)।' });
}
function vmm3() {
  const N = 100, a = ri(55, 95), b = ri(55, 95), c = ri(55, 95), it = pick([['newspaper A', 'newspaper B', 'newspaper C', 'সংবাদপত্র A', 'সংবাদপত্র B', 'সংবাদপত্র C', 'read'], ['tea', 'coffee', 'milk', 'চা', 'কফি', 'দুধ', 'like'], ['Maths', 'Physics', 'Chemistry', 'অঙ্ক', 'পদার্থবিদ্যা', 'রসায়ন', 'passed in']]);
  const mn = a + b + c - 2 * N;
  if (mn <= 0) return vmm3();
  const pct = Math.random() < 0.5;
  const u = pct ? '%' : '';
  return mk({
    en: pct ? `In a town, ${a}% of the people ${it[6]} ${it[0]}, ${b}% ${it[6]} ${it[1]} and ${c}% ${it[6]} ${it[2]}. What is the minimum percentage of people who ${it[6]} all three?`
      : `Out of 100 students, ${a} ${it[6]} ${it[0]}, ${b} ${it[6]} ${it[1]} and ${c} ${it[6]} ${it[2]}. At least how many students ${it[6]} all three?`,
    bn: pct ? `একটি শহরের ${a}% লোক ${it[3]}, ${b}% লোক ${it[4]} ও ${c}% লোক ${it[5]} — এর সাথে যুক্ত। তিনটির সাথেই যুক্ত লোক কমপক্ষে কত শতাংশ?` : `100 জন ছাত্রের মধ্যে ${a} জন ${it[3]}, ${b} জন ${it[4]}, ${c} জন ${it[5]}। তিনটিতেই কমপক্ষে কতজন?`,
    ans: mn, unit: u, wrong: [a + b - N, a + b + c - N, Math.min(a, b, c) - (N - Math.max(a, b, c))].map((x) => Math.abs(x) || 1),
    steps: [
      `যারা ${it[3]} নয়: ${N - a}, ${it[4]} নয়: ${N - b}, ${it[5]} নয়: ${N - c}`,
      `কেন কাজ করে: "অন্তত একটিতে নেই" এমন লোক বড়জোর ${N - a} + ${N - b} + ${N - c} = ${3 * N - a - b - c} (যদি কারো সাথে কারো মিল না থাকে)`,
      `তাই তিনটিতেই আছে কমপক্ষে ${N} − ${3 * N - a - b - c} = ${mn}`,
      `সূত্র: min(A∩B∩C) = A + B + C − 2 × Total = ${mn}${u}`,
    ],
    trick: 'Min all three = A + B + C − 2N (ফাঁকগুলো যোগ করে মোট থেকে বাদ)।',
  });
}

// ---------------------------------------------------------------- figures for lessons / notes
const FIG_REL = svgWrap(
  `<g transform="translate(6 10) scale(0.9)">${circ(C(40, 50, 32), { acc: true })}${circ(C(40, 55, 16))}${txt(40, 26, 'B', 12)}${txt(40, 57, 'A', 12)}${txt(40, 98, 'All A are B', 10)}</g>` +
  `<g transform="translate(106 10) scale(0.9)">${circ(C(30, 50, 22), { acc: true })}${circ(C(58, 50, 22))}${txt(22, 50, 'A', 12)}${txt(66, 50, 'B', 12)}${txt(44, 98, 'Some A are B', 10)}</g>` +
  `<g transform="translate(206 10) scale(0.9)">${circ(C(24, 50, 18), { acc: true })}${circ(C(70, 50, 18))}${txt(24, 50, 'A', 12)}${txt(70, 50, 'B', 12)}${txt(47, 98, 'No A is B', 10)}</g>` +
  `<g transform="translate(306 10) scale(0.9)">${circ(C(44, 50, 30))}${circ(C(44, 50, 30))}${txt(44, 50, 'A = B', 12)}${txt(44, 98, 'Same class', 10)}</g>`,
  'four basic two-class relations', 400, 110);
const FIG_COUNT = (() => {
  const N = { 1: 12, 2: 9, 4: 15, 3: 4, 5: 6, 6: 3, 7: 2 };
  return countFig(GROUPS[0], N, 'cricket football hockey numbered Venn');
})();
const FIG_SHAPE = (() => {
  let b = shapeBase();
  const N = { 1: 7, 2: 11, 3: 5, 4: 9, 5: 3, 6: 8, 7: 4 };
  for (const m in N) b += txt(R4[m].x, R4[m].y, N[m], 14, true);
  return svgWrap(b, 'rectangle circle triangle numbered figure', W4, H4);
})();
const FIG_SHADE = svgWrap(shapeBase() + shadePath(R4, [3]), 'rectangle and circle common part shaded', W4, H4);
const FIG_2SET = svgWrap(`${circ(C(120, 80, 60), { acc: true })}${circ(C(200, 80, 60))}${txt(85, 80, 'A only', 13)}${txt(160, 80, 'A∩B', 13, true)}${txt(235, 80, 'B only', 13)}${txt(160, 165, 'Neither = Total − (A + B − A∩B)', 12)}`, 'two set Venn', 320, 180);

// ---------------------------------------------------------------- types
const types = [
  { id: 'vdiag', lvl: 1, bn: 'তিন শ্রেণির সম্পর্ক → সঠিক Venn চিত্র', gen: () => diagQ(pick(CL)) },
  { id: 'vcount', lvl: 1, bn: 'চিত্রের সংখ্যা পড়া (শুধু / দুটো / সব)', gen: () => countQ(false) },
  { id: 'vs2', lvl: 1, bn: 'দুই সেটের সমীক্ষা (Neither / Both / Only)', gen: vs2 },
  { id: 'vrel2', lvl: 1, bn: 'দুটি শ্রেণির সম্পর্ক চেনা', gen() {
    const it = pick(CL), [i, j] = shuffle([0, 1, 2]).slice(0, 2), r = rel(it.ms, i, j, it.en);
    const lab = r.includes('কোনো মিল নেই') ? 'Disjoint (no common member)' : r.includes('একই শ্রেণি') ? 'Same class' : r.startsWith(`সব ${it.en[i]}`) ? `All ${it.en[i]} come under ${it.en[j]}` : r.startsWith(`সব ${it.en[j]}`) ? `All ${it.en[j]} come under ${it.en[i]}` : 'Partly overlapping';
    const all = ['Disjoint (no common member)', `All ${it.en[i]} come under ${it.en[j]}`, `All ${it.en[j]} come under ${it.en[i]}`, 'Partly overlapping'];
    return fixed({ en: `What is the relationship between "${it.en[i]}" and "${it.en[j]}"?`, bn: `"${it.bn[i]}" আর "${it.bn[j]}"-এর সম্পর্ক কী?`, opts: all, ans: lab,
      steps: [`প্রশ্ন ১: সব ${it.bn[i]} কি ${it.bn[j]}? প্রশ্ন ২: সব ${it.bn[j]} কি ${it.bn[i]}? প্রশ্ন ৩: কোনো মিল আছে কি?`, rel(it.ms, i, j, it.bn), `তাই সম্পর্ক: ${lab}`],
      trick: 'কেন কাজ করে: দুটি শ্রেণির মধ্যে মাত্র ৪ রকম সম্পর্ক হয় — ভেতরে (দুদিকের যেকোনো), আংশিক, আলাদা। "সব X কি Y?" দুদিক থেকে জিজ্ঞেস করলেই ধরা যায়।' });
  } },
  { id: 'vshape', lvl: 2, bn: 'আয়ত-বৃত্ত-ত্রিভুজ চিত্রে সংখ্যা খোঁজা', gen: shapeQ },
  { id: 'vshade', lvl: 2, bn: 'দাগানো (shaded) অংশ কাদের বোঝায়', gen: shadeQ },
  { id: 'vstat', lvl: 2, bn: 'বিবৃতি → সঠিক চিত্র (A, B, C)', gen: statQ },
  { id: 'vs3', lvl: 2, bn: 'তিন সেটের সমীক্ষা (সূত্র)', gen: vs3 },
  { id: 'vpct', lvl: 2, bn: 'শতাংশে Venn (পাস/ফেল)', gen: vpct },
  { id: 'vmm2', lvl: 2, bn: 'দুই সেটে সর্বনিম্ন / সর্বোচ্চ', gen: vmm2 },
  { id: 'vcountx', lvl: 3, bn: 'চিত্রের সংখ্যা: অন্তত দুটি / ঠিক একটি / "বা … কিন্তু নয়"', gen: () => countQ(true) },
  { id: 'vexact', lvl: 3, bn: '"ঠিক দুটি" ও "তিনটিই" দেওয়া সমীক্ষা', gen: vexact },
  { id: 'vmm3', lvl: 3, bn: 'তিন সেটে "কমপক্ষে তিনটিই"', gen: vmm3 },
];

// ---------------------------------------------------------------- lessons
const ex1 = CL[0], ex2 = CL.find((c) => c.lay === 'inTouchBig'), ex3 = CL.find((c) => c.lay === 'chain');
const lessons = [
  {
    t: 'Venn চিত্র কী — একদম শুরু থেকে', lvl: 1, drill: ['vrel2', 'vdiag'],
    points: [
      'একটি শ্রেণি (class) = একই ধরনের জিনিসের দল, যেমন "ডাক্তার", "মহিলা", "ফল"। প্রতিটি শ্রেণিকে একটি বৃত্ত দিয়ে আঁকা হয়।',
      'দুটি বৃত্ত কাটাকাটি করলে মাঝের সাধারণ অংশে থাকে যারা দুটো দলেই আছে (যেমন মহিলা ডাক্তার)।',
      'একটি বৃত্ত আরেকটির ভেতরে মানে ছোট দলের সবাই বড় দলের সদস্য (সব আম-ই ফল)।',
      'আলাদা বৃত্ত মানে কোনো সাধারণ সদস্য নেই (কোনো কলম পেনসিল নয়)।',
      'কেন কাজ করে: বৃত্তের ভেতর = দলের সদস্য, বাইরে = সদস্য নয় — তাই "ভেতরে/বাইরে" দেখে যেকোনো প্রশ্নের উত্তর পড়া যায়।',
      'পরীক্ষায় প্রশ্ন আসে: (১) তিনটি শ্রেণির জন্য সঠিক চিত্র, (২) চিত্রে লেখা সংখ্যা পড়া, (৩) সংখ্যার হিসাব (সমীক্ষা)।',
    ],
    fig: FIG_REL,
    exs: [
      { q: 'Mangoes ও Fruits — কোন চিত্র?', steps: ['প্রশ্ন: সব আম কি ফল? — হ্যাঁ', 'সব ফল কি আম? — না', 'তাই আম-এর ছোট বৃত্ত ফল-এর বড় বৃত্তের ভেতরে'] },
      { q: 'Doctors ও Women — কোন চিত্র?', steps: ['কিছু ডাক্তার মহিলা (মহিলা ডাক্তার আছেন)', 'কিছু ডাক্তার মহিলা নন, কিছু মহিলা ডাক্তার নন', 'তাই দুটি বৃত্ত আংশিক কাটাকাটি'] },
    ],
  },
  {
    t: 'তিনটি শ্রেণি: জোড়ায় জোড়ায় ভাবো', lvl: 1, drill: ['vdiag', 'vrel2'],
    points: [
      'তিনটি শ্রেণি X, Y, Z থাকলে তিনটি জোড়া: (X, Y), (X, Z), (Y, Z)। প্রতিটি জোড়ার সম্পর্ক আলাদা করে লেখো।',
      'প্রথমে "ভেতরে" সম্পর্কটা (সব X-ই Y) আঁকো, তারপর আংশিক, শেষে আলাদা।',
      'চেনা চিত্রগুলো: তিনটি আলাদা; পরপর ভেতরে (ভারত ⊃ পশ্চিমবঙ্গ ⊃ কলকাতা); বড়টির ভেতরে দুটি আলাদা (প্রাণী: কুকুর, বিড়াল); একটির ভেতরে আরেকটি + তৃতীয়টি দুটোকে কাটে (মহিলা ⊃ মা, ডাক্তার কাটে); শিকল (সোনা — অলংকার — রুপো)।',
      'কেন কাজ করে: তিনটি বৃত্তের যেকোনো চিত্র তার তিনটি জোড়া-সম্পর্ক (আর দরকার হলে তিনটির সাধারণ অংশ) দিয়েই পুরো নির্ধারিত হয়।',
      'ফাঁদ: "মা" আর "ডাক্তার" — মা ডাক্তার হতে পারেন, তাই আলাদা বৃত্ত নয়; বাস্তব জীবনে সম্ভব হলে কাটাকাটি আঁকতে হয়।',
    ],
    fig: layFig('inCross', ['Women', 'Mothers', 'Doctors'], 'Women contains Mothers, Doctors cuts both'),
    exs: [
      { q: `${ex1.en.join(', ')}`, steps: relLines(ex1.ms, ex1.bn).concat([`চিত্র: ${LAY[ex1.lay].bn}`]) },
      { q: `${ex3.en.join(', ')}`, steps: relLines(ex3.ms, ex3.bn).concat([`চিত্র: ${LAY[ex3.lay].bn}`]), fig: layFig(ex3.lay, ex3.en.map((s) => s.slice(0, 6)), 'chain diagram') },
    ],
  },
  {
    t: 'চিত্রে লেখা সংখ্যা ও আকার পড়া', lvl: 1, drill: ['vcount', 'vshape', 'vshade'],
    points: [
      'চিত্রে প্রতিটি ছোট অংশ (region) এক দল আলাদা মানুষ — কেউ দুটো অংশে থাকে না।',
      '"শুধু X" = X-এর যে অংশ অন্য কোনো আকারে নেই। "X ও Y কিন্তু Z নয়" = X-Y-এর সাধারণ অংশ, Z-এর বাইরে।',
      'মোট X = X-আকারের ভেতরের সব অংশের যোগফল (তিন সেটে 4টি অংশ)।',
      'আকার-ভিত্তিক প্রশ্নে (আয়ত = ডাক্তার, বৃত্ত = মহিলা…) আগে শর্ত লেখো: কোন আকারের ভেতরে, কোনগুলোর বাইরে — তারপর মিলিয়ে অংশ খোঁজো।',
      'কেন কাজ করে: n টি আকারে 2ⁿ − 1 টি অংশ; প্রতিটি অংশ "ভেতরে/বাইরে"-র একটি আলাদা জোড়া, তাই শর্ত মেলালে একটাই অংশ মেলে।',
    ],
    fig: FIG_COUNT,
    exs: [
      { q: 'চিত্রে (ক্রিকেট 12, ফুটবল 9, হকি 15 শুধু; ক্রিকেট-ফুটবল 4, ক্রিকেট-হকি 6, ফুটবল-হকি 3, তিনটিই 2) — কতজন ঠিক দুটি খেলে?', steps: ['ঠিক দুটি = তিনটি জোড়া-অংশ, মাঝেরটা বাদ', '4 + 6 + 3 = 13'] },
      { q: 'আয়ত = ডাক্তার, বৃত্ত = মহিলা, ত্রিভুজ = শহরবাসী। মহিলা ডাক্তার যারা শহরবাসী নন — কোন অংশ?', steps: ['ভেতরে: আয়ত ও বৃত্ত', 'বাইরে: ত্রিভুজ', 'আয়ত-বৃত্তের সাধারণ অংশের যে টুকরো ত্রিভুজের বাইরে'], fig: FIG_SHAPE },
    ],
  },
  {
    t: 'দুই সেটের সূত্র: কেন A + B − Both', lvl: 1, drill: ['vs2', 'vpct'],
    points: [
      'n(A ∪ B) = অন্তত একটিতে আছে এমন লোক। n(A ∩ B) = দুটোতেই আছে।',
      'কেন কাজ করে: n(A) + n(B) যোগ করলে দুটোতেই-যারা তাদের দুবার গোনা হয় — তাই একবার বাদ দিলে প্রত্যেকে ঠিক একবার গোনা হয়।',
      'Neither = Total − n(A ∪ B)। Only A = n(A) − Both। Exactly one = A + B − 2 × Both।',
      'শতাংশের প্রশ্নে Total = 100 ধরে একই সূত্র চালাও।',
    ],
    formula: ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B)', 'Neither = Total − n(A ∪ B)', 'Only A = n(A) − n(A ∩ B)', 'Exactly one = n(A) + n(B) − 2 × n(A ∩ B)'],
    fig: FIG_2SET,
    exs: [
      { q: '60 জনের মধ্যে 35 জন চা, 30 জন কফি, 15 জন দুটোই পছন্দ করে। কতজন কোনোটাই নয়?', steps: ['অন্তত একটি = 35 + 30 − 15 = 50', 'কোনোটাই নয় = 60 − 50 = 10', 'যাচাই: 20 + 15 + 15 + 10 = 60 ✓'] },
      { q: 'হিন্দিতে 30%, ইংরেজিতে 35%, দুটোতে 15% ফেল। দুটোতেই পাস কত %?', steps: ['অন্তত একটিতে ফেল = 30 + 35 − 15 = 50%', 'দুটোতেই পাস = 100 − 50 = 50%'] },
    ],
  },
  {
    t: 'তিন সেটের সূত্র ও "ঠিক দুটি"', lvl: 2, drill: ['vs3', 'vexact', 'vcountx'],
    points: [
      'n(A∪B∪C) = A + B + C − (AB + BC + CA) + ABC।',
      'কেন কাজ করে: তিনটিতে থাকা লোক প্রথমে 3 বার যোগ, তারপর তিনটি জোড়ায় 3 বার বাদ — শেষে 0 বার; তাই ABC একবার ফেরত যোগ করি।',
      'জোড়া সংখ্যা (AB) সাধারণত "তিনটিই"-দেরও ধরে। ঠিক দুটি = ΣAB − 3 × ABC।',
      '"ঠিক একটি (E1), ঠিক দুটি (E2), তিনটি (E3)" পদ্ধতি: A + B + C = E1 + 2E2 + 3E3, Union = E1 + E2 + E3।',
      'Only A = A − AB − AC + ABC।',
    ],
    formula: ['n(A ∪ B ∪ C) = ΣA − ΣAB + n(A ∩ B ∩ C)', 'Exactly two = ΣAB − 3 × n(A ∩ B ∩ C)', 'ΣA = E1 + 2E2 + 3E3', 'Union = E1 + E2 + E3 = ΣA − E2 − 2E3'],
    exs: [
      { q: 'A 40, B 35, C 30; AB 12, BC 10, CA 8; ABC 5; মোট 100। কেউ পড়ে না কতজন?', steps: ['Union = 105 − 30 + 5 = 80', 'কেউ নয় = 100 − 80 = 20'] },
      { q: 'A + B + C = 120, ঠিক দুটি 20, তিনটিই 6। ঠিক একটি কত?', steps: ['E1 + 2 × 20 + 3 × 6 = 120', 'E1 = 120 − 40 − 18 = 62'] },
    ],
  },
  {
    t: 'বিবৃতি থেকে চিত্র (All / Some / No)', lvl: 2, drill: ['vstat', 'vdiag'],
    points: [
      'All A are B → A-বৃত্ত পুরোপুরি B-এর ভেতরে (A = B-ও হতে পারে)।',
      'Some A are B → অন্তত কিছুটা সাধারণ অংশ (আংশিক, বা একটা আরেকটার ভেতরে — সবই চলে)।',
      'No A is B → সম্পূর্ণ আলাদা। Some A are not B → A-র কিছু অংশ B-র বাইরে।',
      'কেন কাজ করে: "All" ও "No" হলো নিষেধ (কোন অংশ ফাঁকা থাকবে), "Some" হলো দাবি (কোন অংশে কেউ আছে) — চিত্র ঠিক হলে সব নিষেধ ও দাবি একসাথে মানে।',
      'বিকল্প যাচাই: প্রথমে "All / No" দেখে বাদ দাও, তারপর "Some"।',
    ],
    exs: [{ q: 'All A are B, No B is C — কোন চিত্র?', steps: ['A ⊂ B', 'C, B-এর বাইরে — তাই A-রও বাইরে', 'চিত্র: B-এর ভেতরে A, আর C আলাদা'], fig: layFig('inSep', ['B', 'A', 'C'], 'A inside B, C separate') }],
  },
  {
    t: 'সর্বনিম্ন ও সর্বোচ্চ (Min / Max)', lvl: 3, drill: ['vmm2', 'vmm3'],
    points: [
      'Max both = min(A, B) — ছোট দলটাকে বড়টার ভেতরে বসিয়ে দাও।',
      'Min both = A + B − Total (≥ 0) — দুই দলকে যতটা সম্ভব আলাদা রাখো, তবু যা বাড়তি থাকে সেটা মিলতেই হবে।',
      'Max neither = Total − max(A, B)। Min neither = Total − min(Total, A + B)।',
      'তিন সেটে min(সবগুলো) = A + B + C − 2 × Total (ঋণাত্মক হলে 0)।',
      'কেন কাজ করে: যারা কোনো একটিতে "নেই" তাদের সংখ্যা যোগ করলে সর্বোচ্চ কতজন "অন্তত একটিতে নেই" পাওয়া যায় — বাকিরা নিশ্চিতভাবে সবগুলোতে আছে।',
    ],
    formula: ['Max (A ∩ B) = min(A, B)', 'Min (A ∩ B) = A + B − N', 'Min (A ∩ B ∩ C) = A + B + C − 2N'],
    exs: [
      { q: '100 জনের 70 জন চা, 60 জন কফি — দুটোই কমপক্ষে ও সর্বোচ্চ কত?', steps: ['Min = 70 + 60 − 100 = 30', 'Max = min(70, 60) = 60'] },
      { q: '80%, 75%, 70% লোক যথাক্রমে A, B, C পড়ে। তিনটিই কমপক্ষে কত %?', steps: ['না-পড়ে: 20 + 25 + 30 = 75%', 'তাই কমপক্ষে 100 − 75 = 25% তিনটিই পড়ে'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['vdiag', 'vcountx', 'vexact', 'vmm3'],
    points: [
      'চিত্র-বাছাই: প্রথমে "সব X-ই Y" জোড়া খোঁজো → যে বিকল্পে বৃত্ত ভেতরে নেই সেগুলো সঙ্গে সঙ্গে বাদ।',
      'আলাদা জোড়া (কোনো মিল নেই, যেমন কলম–গাছ) থাকলে যে বিকল্পে ওই দুটি কাটে তা বাদ।',
      'সংখ্যা-চিত্র: "অন্তত দুটি" = মোট জোড়া-অংশ + মাঝ; "ঠিক একটি" = বাইরের তিন অংশ।',
      'সমীক্ষায় Venn-এ মাঝখান থেকে ভরাট করো: ABC → জোড়া-অংশ (AB − ABC) → শুধু-অংশ।',
      'Min-all-three: 100 থেকে "না"-গুলো বাদ: 100 − Σ(100 − x)।',
      'উত্তর যাচাই: সব অংশ + কেউ-নয় = মোট — মিললে উত্তর ঠিক।',
    ],
    exs: [
      { q: ex2.en.join(', '), steps: relLines(ex2.ms, ex2.bn).concat([`চিত্র: ${LAY[ex2.lay].bn}`]) },
      { q: 'A 50, B 40, C 30, ঠিক দুটি 15, তিনটিই 5, মোট 100। কেউ নয়?', steps: ['Union = 120 − 15 − 2 × 5 = 95', 'কেউ নয় = 100 − 95 = 5'] },
    ],
  },
];

// ---------------------------------------------------------------- notes
const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const pex = (it) => ({ q: `চিত্র বাছো: ${it.en.join(', ')}`, steps: relLines(it.ms, it.bn).concat([`চিত্র: ${LAY[it.lay].bn}`]), fig: layFig(it.lay, it.en.map((s) => s.split(' ')[0].slice(0, 7)), it.en.join(', ')) });
const byLay = (k) => CL.find((c) => c.lay === k);
const notes = {
  concept: [
    'Venn চিত্রে প্রতিটি শ্রেণি একটি বৃত্ত; ভেতরে = সদস্য, বাইরে = সদস্য নয়।',
    'দুটি শ্রেণির মাত্র চার রকম সম্পর্ক: একটি আরেকটির ভেতরে (দুই দিকের যেকোনো), আংশিক কাটাকাটি, সম্পূর্ণ আলাদা, অথবা একই শ্রেণি।',
    'তিনটি শ্রেণির চিত্র = তিনটি জোড়া-সম্পর্ক একসাথে; বাস্তবে সম্ভব হলে "কাটাকাটি" ধরতে হয় (মা ডাক্তার হতে পারেন)।',
    'চিত্রের প্রতিটি ছোট অংশ আলাদা দল — কেউ দুই অংশে থাকে না; তাই প্রশ্নের অংশগুলো একবার করে যোগ করলেই উত্তর।',
    'n(A ∪ B) = A + B − Both, কারণ Both দুবার গোনা হয়েছিল।',
    'তিন সেটে ABC একবার ফেরত যোগ হয়, কারণ সে 3 বার যোগ হয়ে 3 বার বাদ গিয়েছিল।',
    'E1 + 2E2 + 3E3 = A + B + C — প্রত্যেকে যতগুলো দলে আছে ততবার গোনা হয়।',
    'Min/Max: সর্বোচ্চ মিল = ছোট দলটা বড়টার ভেতরে; সর্বনিম্ন মিল = যতটা পারা যায় আলাদা রাখা।',
  ],
  patterns: [
    P('একটির ভেতরে আরেকটি, তৃতীয়টি দুটোকে কাটে', 'দেখলেই বুঝবে: একটি শ্রেণি আরেকটির অংশ (মা ⊂ মহিলা), তৃতীয়টি পেশা (ডাক্তার)।', ['ছোট ⊂ বড় আঁকো', 'পেশা দুটোতেই কিছু, বাইরেও কিছু → দুটোকেই কাটে'], pex(CL[0]), ['vdiag'], undefined, 'পেশা-কে আলাদা বৃত্ত আঁকা — মা-ও ডাক্তার হতে পারেন।'),
    P('পরপর ভেতরে (Nested)', 'দেখলেই বুঝবে: দেশ–রাজ্য–শহর, মহাবিশ্ব–পৃথিবী–দেশ।', ['বড় থেকে ছোট সাজাও', 'প্রতিটি পরেরটি আগেরটির ভেতরে'], pex(byLay('nest')), ['vdiag']),
    P('বড়টির ভেতরে দুটি আলাদা', 'দেখলেই বুঝবে: একটি সাধারণ শ্রেণি আর তার দুটি আলাদা প্রকার (প্রাণী–কুকুর–বিড়াল)।', ['সাধারণ শ্রেণি = বড় বৃত্ত', 'দুটি প্রকারের কোনো মিল নেই'], pex(byLay('in2')), ['vdiag']),
    P('বড়টির ভেতরে দুটি কাটাকাটি', 'দেখলেই বুঝবে: দুটি উপশ্রেণির মধ্যে মিল সম্ভব (মা ও বোন, গিটার ও পিয়ানো বাদক)।', ['দুটোই বড়টির ভেতরে', 'একজন দুটোই হতে পারে → কাটাকাটি'], pex(byLay('in2o')), ['vdiag']),
    P('একটি ভেতরে, তৃতীয়টি আলাদা', 'দেখলেই বুঝবে: আম–ফল–আলু, তামা–ধাতু–কাঠ।', ['ছোট ⊂ বড়', 'তৃতীয়টির সাথে কোনো মিল নেই'], pex(byLay('inSep')), ['vdiag']),
    P('একটি ভেতরে, তৃতীয়টি শুধু বড়টাকে কাটে', 'দেখলেই বুঝবে: ধাতু–সোনা–তরল (পারদ তরল ধাতু, কিন্তু সোনা তরল নয়)।', ['ছোট ⊂ বড়', 'তৃতীয়টি বড়টার সাথে মেলে কিন্তু ছোটটার সাথে নয়'], pex(byLay('inTouchBig')), ['vdiag'], undefined, 'তৃতীয়টিকে ছোট বৃত্তের সাথেও কাটিয়ে দেওয়া।'),
    P('শিকল (Chain)', 'দেখলেই বুঝবে: দুটি আলাদা শ্রেণি আর একটি "মাঝের" শ্রেণি যা দুটোর সাথেই মেলে (সোনা–অলংকার–রুপো)।', ['আলাদা দুটি দুপাশে', 'মাঝেরটি দুটোকেই কাটে'], pex(byLay('chain')), ['vdiag']),
    P('দুটি কাটাকাটি, তৃতীয়টি আলাদা', 'দেখলেই বুঝবে: দুটি মানুষের শ্রেণি + একটি জড় বস্তু (ডাক্তার–আইনজীবী–টেবিল)।', ['মানুষের দুটি শ্রেণি কাটে', 'বস্তুটি আলাদা'], pex(byLay('twoSep')), ['vdiag']),
    P('তৃতীয়টি দুটির সাধারণ অংশের ভেতরে', 'দেখলেই বুঝবে: তৃতীয় শ্রেণির নামেই প্রথম দুটি আছে (ভারতীয় ক্রিকেটার, মহিলা সার্জন)।', ['প্রথম দুটি কাটে', 'তৃতীয়টি তাদের মিলনস্থলে'], pex(byLay('inLens')), ['vdiag']),
    P('চিত্রে সংখ্যা পড়া', 'দেখলেই বুঝবে: বৃত্তে বৃত্তে সংখ্যা লেখা, প্রশ্ন "শুধু / দুটো / অন্তত"।', ['প্রশ্নের শর্তে কোন অংশ পড়ে চিহ্নিত করো', 'অংশগুলোর সংখ্যা যোগ'], { q: 'চিত্রে শুধু-অংশ 12, 9, 15; জোড়া 4, 6, 3; মাঝ 2। অন্তত দুটি?', steps: ['জোড়া 4 + 6 + 3 = 13', 'মাঝ 2', 'অন্তত দুটি = 15'], fig: FIG_COUNT }, ['vcount', 'vcountx']),
    P('আকার-চিত্রে নির্দিষ্ট দল', 'দেখলেই বুঝবে: আয়ত/বৃত্ত/ত্রিভুজ বিভিন্ন দল, প্রশ্ন "কোন সংখ্যা … কিন্তু … নয়"।', ['ভেতরে থাকতে হবে এমন আকার লেখো', 'বাইরে থাকতে হবে এমন আকার লেখো', 'দুটো শর্ত মেলে এমন একমাত্র অংশ'], { q: 'আয়ত = ডাক্তার, বৃত্ত = মহিলা, ত্রিভুজ = শহরবাসী। শহরবাসী মহিলা যারা ডাক্তার নন?', steps: ['ভেতরে: বৃত্ত, ত্রিভুজ', 'বাইরে: আয়ত', 'বৃত্ত-ত্রিভুজের সাধারণ অংশ, আয়তের বাইরে'], fig: FIG_SHAPE }, ['vshape']),
    P('দাগানো অংশের মানে', 'দেখলেই বুঝবে: চিত্রে এক বা একাধিক অংশ দাগানো, বিকল্পে বর্ণনা।', ['দাগ যে আকারগুলোর ভেতরে → "and"', 'দাগ যে আকারের বাইরে → "not"'], { q: 'আয়ত ও বৃত্তের সাধারণ অংশ (ত্রিভুজের বাইরে) দাগানো', steps: ['ভেতরে: আয়ত, বৃত্ত', 'বাইরে: ত্রিভুজ', 'মানে: আয়ত ও বৃত্ত, কিন্তু ত্রিভুজ নয়'], fig: FIG_SHADE }, ['vshade']),
    P('দুই সেট: Neither / Both', 'দেখলেই বুঝবে: মোট, A, B আর Both/Neither-এর একটা দেওয়া।', ['Union = A + B − Both', 'Neither = Total − Union'], { q: '120 জন, 70 হিন্দি, 65 ইংরেজি, 30 দুটোই। কোনোটাই নয়?', steps: ['Union = 70 + 65 − 30 = 105', 'Neither = 120 − 105 = 15'] }, ['vs2'], 'Neither = N − A − B + Both'),
    P('পাস-ফেল শতাংশ', 'দেখলেই বুঝবে: x% এক বিষয়ে ফেল, y% অন্যটায়, z% দুটোতে।', ['অন্তত একটিতে ফেল = x + y − z', 'দুটোতে পাস = 100 − সেটা', 'সংখ্যা দেওয়া থাকলে ঐকিক নিয়ম'], { q: '25% অঙ্কে, 35% বিজ্ঞানে, 10% দুটোতে ফেল; দুটোতে পাস 250 জন। মোট?', steps: ['পাস-দুটো = 100 − 50 = 50%', '50% = 250', 'মোট = 500'] }, ['vpct'], undefined, 'x + y বাদ দিয়ে z যোগ করতে ভুলে যাওয়া।'),
    P('তিন সেট: জোড়া সংখ্যা দেওয়া', 'দেখলেই বুঝবে: A, B, C, AB, BC, CA, ABC সব দেওয়া।', ['Union = ΣA − ΣAB + ABC', 'Only A = A − AB − AC + ABC', 'Exactly two = ΣAB − 3ABC'], { q: 'A 50, B 45, C 40, AB 15, BC 12, CA 10, ABC 5', steps: ['Union = 135 − 37 + 5 = 103', 'Exactly two = 37 − 15 = 22'] }, ['vs3']),
    P('তিন সেট: "ঠিক দুটি" দেওয়া', 'দেখলেই বুঝবে: জোড়া আলাদা নয়, "exactly two" একসাথে দেওয়া।', ['ΣA = E1 + 2E2 + 3E3', 'Union = ΣA − E2 − 2E3'], { q: 'ΣA = 150, E2 = 25, E3 = 10', steps: ['E1 = 150 − 50 − 30 = 70', 'Union = 70 + 25 + 10 = 105'] }, ['vexact'], undefined, 'জোড়ার সূত্র (− ΣAB + ABC) এখানে খাটিয়ে ফেলা।'),
    P('দুই সেটে Min / Max', 'দেখলেই বুঝবে: "at least / at most / minimum / maximum both"।', ['Max = min(A, B)', 'Min = A + B − N'], { q: '50 জনে 35 ও 30 — দুটোই কমপক্ষে?', steps: ['35 + 30 − 50 = 15'] }, ['vmm2']),
    P('তিন সেটে "কমপক্ষে সবগুলো"', 'দেখলেই বুঝবে: তিনটি বড় শতাংশ, প্রশ্ন minimum all three।', ['না-গুলো যোগ', '100 থেকে বাদ'], { q: '90%, 85%, 80% — তিনটিই কমপক্ষে?', steps: ['না: 10 + 15 + 20 = 45', '100 − 45 = 55%'] }, ['vmm3'], 'Min = A + B + C − 2N'),
    P('বিবৃতি থেকে চিত্র', 'দেখলেই বুঝবে: All A are B, No B is C… — কোন চিত্র ঠিক?', ['All/No দিয়ে বাদ দাও', 'Some দিয়ে নিশ্চিত হও'], { q: 'All A are B; Some B are C', steps: ['A ⊂ B', 'B ও C-এর সাধারণ অংশ চাই', 'A-র সাথে C-এর সম্পর্ক যেকোনো হতে পারে'] }, ['vstat']),
  ],
  mistakes: [
    'বাস্তবে সম্ভব এমন মিলকে (মা–ডাক্তার) আলাদা বৃত্ত আঁকা।',
    '"শুধু X" বলতে পুরো X-বৃত্ত নেওয়া।',
    'জোড়া-সংখ্যা (AB) থেকে তিনটিই-দের বাদ না দিয়ে "ঠিক দুটি" ধরা।',
    'তিন সেটের সূত্রে শেষে + ABC ভুলে যাওয়া।',
    '"ঠিক দুটি" দেওয়া প্রশ্নে জোড়ার সূত্র ব্যবহার করা।',
    'শতাংশে Neither বের করতে 100 থেকে বাদ না দেওয়া।',
    'Max both-এ বড় দলটা নেওয়া (আসলে ছোটটা)।',
  ],
  revise: [
    'n(A ∪ B) = A + B − A∩B',
    'Neither = Total − Union',
    'Exactly one (2 sets) = A + B − 2 × Both',
    'n(A∪B∪C) = ΣA − ΣAB + ABC',
    'Exactly two = ΣAB − 3 × ABC',
    'ΣA = E1 + 2E2 + 3E3',
    'Max both = min(A, B); Min both = A + B − N',
    'Min all three = A + B + C − 2N',
    'তিন বৃত্তে 7 অংশ; n বৃত্তে 2ⁿ − 1',
    'চিত্র-বাছাই: আগে "সব X-ই Y", তারপর "কোনো মিল নেই"',
  ],
};

// ---------------------------------------------------------------- calculators
const calcs = [
  { id: 'v2', name: 'দুই সেট (A, B, Both, Total)', fields: [{ k: 'n', l: 'Total', d: 100 }, { k: 'a', l: 'n(A)', d: 60 }, { k: 'b', l: 'n(B)', d: 50 }, { k: 'c', l: 'n(A ∩ B)', d: 20 }],
    run(v) { const n = +v.n, a = +v.a, b = +v.b, c = +v.c; if (![n, a, b, c].every(isFinite) || c > Math.min(a, b)) return null; const u = a + b - c;
      return { ans: `Union = ${u}, Neither = ${n - u}`, steps: [`Union = ${a} + ${b} − ${c} = ${u}`, `Only A = ${a - c}, Only B = ${b - c}`, `Neither = ${n} − ${u} = ${n - u}`, `Min both = ${Math.max(0, a + b - n)}, Max both = ${Math.min(a, b)}`] }; } },
  { id: 'v3', name: 'তিন সেট (জোড়া সংখ্যা দিয়ে)', fields: [{ k: 'a', l: 'A', d: 40 }, { k: 'b', l: 'B', d: 35 }, { k: 'c', l: 'C', d: 30 }, { k: 'ab', l: 'A∩B', d: 12 }, { k: 'bc', l: 'B∩C', d: 10 }, { k: 'ca', l: 'C∩A', d: 8 }, { k: 'abc', l: 'A∩B∩C', d: 5 }],
    run(v) { const [a, b, c, ab, bc, ca, t] = ['a', 'b', 'c', 'ab', 'bc', 'ca', 'abc'].map((k) => +v[k]); if (![a, b, c, ab, bc, ca, t].every(isFinite)) return null; const u = a + b + c - ab - bc - ca + t;
      return { ans: `Union = ${u}`, steps: [`Union = ${a + b + c} − ${ab + bc + ca} + ${t} = ${u}`, `Exactly two = ${ab + bc + ca} − ${3 * t} = ${ab + bc + ca - 3 * t}`, `Only A = ${a - ab - ca + t}, Only B = ${b - ab - bc + t}, Only C = ${c - bc - ca + t}`] }; } },
];

export default { id: 'venn', icon: '◎', en: 'Logical Venn Diagrams', bn: 'লজিক্যাল ভেন চিত্র', color: '#0f766e', types, lessons, notes, calcs };
