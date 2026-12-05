// Arithmetical reasoning (R.S. Aggarwal "Arithmetical Reasoning", Arihant "Mathematical Reasoning").
// Every question is generated from fresh numbers and the answer is computed by code.
import { ri, pick, shuffle } from '../kit.js';
import { gcd, fmt as f, mk, mkS } from '../../util.js';

const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const lcm = (a, b) => (a / gcd(a, b)) * b;
const lcmAll = (arr) => arr.reduce((x, y) => lcm(x, y), 1);
const digitsUpTo = (n) => { let s = 0; for (let i = 1; i <= n; i++) s += String(i).length; return s; };
const posOnly = (arr, ans) => arr.filter((v) => v > 0 && v !== ans && Number.isFinite(v));

// ---------- 1. heads & legs ----------
const HL = [
  { A: ['hens', 'মুরগি'], a: 2, B: ['cows', 'গরু'], b: 4, P: ['farm', 'খামার'], h: ['heads', 'মাথা'], l: ['legs', 'পা'], ani: 1 },
  { A: ['ducks', 'হাঁস'], a: 2, B: ['goats', 'ছাগল'], b: 4, P: ['village yard', 'গ্রামের উঠোন'], h: ['heads', 'মাথা'], l: ['legs', 'পা'], ani: 1 },
  { A: ['pigeons', 'পায়রা'], a: 2, B: ['rabbits', 'খরগোশ'], b: 4, P: ['pet shop', 'পোষ্য প্রাণীর দোকান'], h: ['heads', 'মাথা'], l: ['legs', 'পা'], ani: 1 },
  { A: ['peacocks', 'ময়ূর'], a: 2, B: ['deer', 'হরিণ'], b: 4, P: ['zoo', 'চিড়িয়াখানা'], h: ['heads', 'মাথা'], l: ['legs', 'পা'], ani: 1 },
  { A: ['bicycles', 'সাইকেল'], a: 2, B: ['cars', 'গাড়ি'], b: 4, P: ['parking lot', 'পার্কিং'], h: ['vehicles', 'যান'], l: ['wheels', 'চাকা'] },
  { A: ['bicycles', 'সাইকেল'], a: 2, B: ['auto-rickshaws', 'অটো-রিকশা'], b: 3, P: ['stand', 'স্ট্যান্ড'], h: ['vehicles', 'যান'], l: ['wheels', 'চাকা'] },
  { A: ['ants', 'পিঁপড়ে'], a: 6, B: ['spiders', 'মাকড়সা'], b: 8, P: ['glass box', 'কাচের বাক্স'], h: ['creatures', 'প্রাণী'], l: ['legs', 'পা'] },
  { A: ['scooters', 'স্কুটার'], a: 2, B: ['six-wheeled trucks', 'ছয় চাকার ট্রাক'], b: 6, P: ['toll plaza queue', 'টোল প্লাজার লাইন'], h: ['vehicles', 'যান'], l: ['wheels', 'চাকা'] },
];

function headlegs() {
  const c = pick(HL);
  if (c.ani && Math.random() < 0.3) {
    const y = ri(4, 40), k = 2 * y, x = ri(5, 60);
    return mk({
      en: `In a ${c.P[0]} there are some ${c.A[0]} and ${c.B[0]}. The number of legs is ${k} more than twice the number of heads. How many ${c.B[0]} are there?`,
      bn: `একটি ${c.P[1]}-এ কিছু ${c.A[1]} ও ${c.B[1]} আছে। পায়ের সংখ্যা মাথার সংখ্যার দ্বিগুণের চেয়ে ${k} বেশি। ${c.B[1]} কতগুলো?`,
      ans: y, wrong: [k, k / 4 > 0 && k % 4 === 0 ? k / 4 : k + 2, y + x, 2 * k],
      steps: [`মাথা পিছু 2টি পা ধরলে মোট পা = 2 × মাথা`, `বাড়তি ${k}টি পা আসে শুধু ${c.B[1]} থেকে, কারণ প্রতিটি ${c.B[1]}-র 4টি পা = 2 + 2 বাড়তি`, `${c.B[1]} = ${k} ÷ 2 = ${y}`, `${c.A[1]}-র সংখ্যা জানা যায় না, দরকারও নেই`],
      trick: `Legs − 2 × Heads = 2 × (চার-পেয়ের সংখ্যা) → উত্তর = ${k} ÷ 2।`,
    });
  }
  const x = ri(5, 60), y = ri(4, 50), H = x + y, Lg = c.a * x + c.b * y, askB = Math.random() < 0.6, ans = askB ? y : x;
  const extra = Lg - c.a * H;
  return mk({
    en: `In a ${c.P[0]} there are some ${c.A[0]} and ${c.B[0]}. The total number of ${c.h[0]} is ${H} and the total number of ${c.l[0]} is ${Lg}. How many ${askB ? c.B[0] : c.A[0]} are there?`,
    bn: `একটি ${c.P[1]}-এ কিছু ${c.A[1]} ও ${c.B[1]} আছে। মোট ${c.h[1]} ${H}টি এবং মোট ${c.l[1]} ${Lg}টি। ${askB ? c.B[1] : c.A[1]} কতগুলো?`,
    ans, wrong: posOnly([askB ? x : y, Math.round(Lg / c.b), Math.round(extra / c.b), H - Math.round(Lg / c.b)], ans),
    steps: [
      `ধরি সবাই ${c.A[1]} (প্রতিটির ${c.a}টি ${c.l[1]}): মোট ${c.l[1]} হতো ${H} × ${c.a} = ${c.a * H}`,
      `বাস্তবে ${Lg}টি → বাড়তি = ${Lg} − ${c.a * H} = ${extra}`,
      `প্রতিটি ${c.B[1]} একটি ${c.A[1]}-র চেয়ে ${c.b - c.a}টি বেশি দেয়, তাই ${c.B[1]} = ${extra} ÷ ${c.b - c.a} = ${y}`,
      `${c.A[1]} = ${H} − ${y} = ${x}`,
      `যাচাই: ${x} × ${c.a} + ${y} × ${c.b} = ${Lg} ✓ → উত্তর ${ans}`,
    ],
    trick: `Assumption method: বেশি-পা-ওয়ালা = (মোট পা − ছোট পা × মাথা) ÷ (পায়ের পার্থক্য)।`,
  });
}

// ---------- 2. handshakes / matches ----------
function handshake() {
  const v = ri(0, 4), n = ri(5, 30), hs = (n * (n - 1)) / 2;
  if (v === 0) {
    const ctx = pick([['party', 'পার্টিতে'], ['meeting', 'মিটিংয়ে'], ['reunion', 'পুনর্মিলন অনুষ্ঠানে']]);
    return mk({
      en: `At a ${ctx[0]}, each of the ${n} people shakes hands exactly once with every other person. How many handshakes take place?`,
      bn: `একটি ${ctx[1]} ${n} জন উপস্থিত; প্রত্যেকে বাকি প্রত্যেকের সাথে ঠিক একবার করমর্দন করে। মোট কতবার করমর্দন হয়?`,
      ans: hs, wrong: [n * (n - 1), n * n, (n * (n + 1)) / 2],
      steps: [`প্রত্যেকে বাকি ${n - 1} জনের সাথে হাত মেলায় → ${n} × ${n - 1} = ${n * (n - 1)}`, 'কিন্তু A–B আর B–A একই করমর্দন, তাই প্রতিটি দুবার গোনা হয়েছে', `মোট = ${n * (n - 1)} ÷ 2 = ${hs}`],
      trick: 'Handshakes = nC2 = n(n − 1)/2।',
    });
  }
  if (v === 1) {
    return mk({
      en: `At a gathering, every person shook hands once with every other person. If there were ${hs} handshakes in all, how many people were present?`,
      bn: `একটি সভায় প্রত্যেকে প্রত্যেকের সাথে একবার করমর্দন করেছে। মোট ${hs}টি করমর্দন হলে কতজন উপস্থিত ছিল?`,
      ans: n, wrong: [n - 1, n + 1, Math.round(hs / 2)],
      steps: [`n(n − 1)/2 = ${hs} → n(n − 1) = ${2 * hs}`, `পরপর দুটি সংখ্যার গুণফল ${2 * hs} = ${n} × ${n - 1}`, `তাই n = ${n}`],
      trick: `2 × handshakes = n(n − 1) — √${2 * hs} ≈ ${Math.round(Math.sqrt(2 * hs))}-এর কাছের পরপর দুটি সংখ্যা খোঁজো।`,
    });
  }
  if (v === 2) {
    const tw = pick([1, 2]);
    return mk({
      en: `In a ${tw === 1 ? 'league' : 'double round-robin league'}, each of ${n} teams plays every other team ${tw === 1 ? 'exactly once' : 'twice (home and away)'}. How many matches are played?`,
      bn: `একটি লিগে ${n}টি দল প্রত্যেকে অন্য প্রত্যেক দলের সাথে ${tw === 1 ? 'একবার' : 'দুবার (হোম ও অ্যাওয়ে)'} খেলে। মোট কতগুলো ম্যাচ হয়?`,
      ans: hs * tw, wrong: [tw === 1 ? n * (n - 1) : hs, n * n, hs * tw + n],
      steps: [`প্রতিটি জোড়া দল = একটি ম্যাচ (একবার খেললে)`, `জোড়ার সংখ্যা = ${n}C2 = ${n} × ${n - 1} ÷ 2 = ${hs}`, tw === 1 ? `মোট ম্যাচ = ${hs}` : `প্রতিটি জোড়া দুবার খেলে → ${hs} × 2 = ${hs * 2}`],
      trick: tw === 1 ? 'Round-robin = nC2।' : 'Home-away হলে প্রতিটি জোড়া দুবার = n(n − 1)।',
    });
  }
  if (v === 3) {
    return mk({
      en: `In a class of ${n} friends, each one sends a greeting card to every other friend. How many cards are sent in all?`,
      bn: `${n} জন বন্ধুর প্রত্যেকে বাকি প্রত্যেককে একটি করে শুভেচ্ছা কার্ড পাঠায়। মোট কতগুলো কার্ড পাঠানো হয়?`,
      ans: n * (n - 1), wrong: [hs, n * n, n * (n + 1)],
      steps: [`প্রত্যেকে ${n - 1}টি কার্ড পাঠায়`, `A → B আর B → A দুটি আলাদা কার্ড, তাই 2 দিয়ে ভাগ নয়`, `মোট = ${n} × ${n - 1} = ${n * (n - 1)}`],
      trick: 'Handshake-এ দুজনের একটাই ঘটনা (÷ 2), কার্ড/উপহারে দিক আছে (÷ 2 নয়)।',
    });
  }
  const m = ri(3, 15), k = ri(3, 15);
  return mk({
    en: `${m} boys and ${k} girls attend a meeting. Every boy shakes hands with every girl once (boys do not shake hands with boys, nor girls with girls). How many handshakes?`,
    bn: `একটি সভায় ${m} জন ছেলে ও ${k} জন মেয়ে আছে। প্রতিটি ছেলে প্রতিটি মেয়ের সাথে একবার করমর্দন করে (ছেলে-ছেলে বা মেয়ে-মেয়ে নয়)। মোট করমর্দন কত?`,
    ans: m * k, wrong: [((m + k) * (m + k - 1)) / 2, m + k, m * k * 2],
    steps: [`প্রতিটি ছেলে ${k} জন মেয়ের সাথে হাত মেলায়`, `${m} জন ছেলে → ${m} × ${k}`, `= ${m * k} (প্রতিটি ছেলে–মেয়ে জোড়া একবারই আসে)`],
    trick: 'দুই আলাদা দলের মধ্যে করমর্দন = m × n, nC2 নয়।',
  });
}

// ---------- 3. trees / poles ----------
function trees() {
  const v = ri(0, 3), d = pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25]), k = ri(6, 60), Ln = d * k;
  const obj = pick([['trees', 'গাছ'], ['electric poles', 'বিদ্যুতের খুঁটি'], ['lamp posts', 'ল্যাম্পপোস্ট'], ['flag poles', 'পতাকা-দণ্ড']]);
  if (v === 0 || v === 1) {
    const both = v === 1, ans = (k + 1) * (both ? 2 : 1);
    return mk({
      en: `${obj[0][0].toUpperCase() + obj[0].slice(1)} are planted ${d} m apart along ${both ? 'both sides of' : 'one side of'} a ${Ln} m long road, with one at each end. How many ${obj[0]} are needed?`,
      bn: `${Ln} মিটার লম্বা একটি রাস্তার ${both ? 'দুই ধারে' : 'এক ধারে'} ${d} মিটার অন্তর ${obj[1]} বসানো হবে, দুই প্রান্তেও একটি করে থাকবে। কতগুলো ${obj[1]} লাগবে?`,
      ans, wrong: [k * (both ? 2 : 1), (k - 1) * (both ? 2 : 1), both ? k + 1 : k + 2, both ? 2 * k + 1 : 2 * (k + 1)],
      steps: [`ফাঁকের সংখ্যা = ${Ln} ÷ ${d} = ${k}`, `সোজা লাইনে দুই প্রান্তে বসালে ${obj[1]} = ফাঁক + 1 = ${k + 1} (প্রথমটি বাড়তি, কারণ প্রতিটি ফাঁকের ডান প্রান্তে একটি, আর শুরুতে একটি)`, both ? `দুই ধারে → ${k + 1} × 2 = ${ans}` : `উত্তর ${ans}`],
      trick: 'Fence-post rule: সোজা লাইনে (দুই প্রান্ত সহ) = L/d + 1; বৃত্তে = L/d; প্রান্ত বাদে = L/d − 1।',
    });
  }
  if (v === 2) {
    return mk({
      en: `${obj[0][0].toUpperCase() + obj[0].slice(1)} are to be fixed ${d} m apart along the boundary of a circular park of perimeter ${Ln} m. How many are needed?`,
      bn: `${Ln} মিটার পরিধির একটি গোলাকার পার্কের সীমানা বরাবর ${d} মিটার অন্তর ${obj[1]} বসানো হবে। কতগুলো লাগবে?`,
      ans: k, wrong: [k + 1, k - 1, 2 * k],
      steps: [`ফাঁকের সংখ্যা = ${Ln} ÷ ${d} = ${k}`, 'বন্ধ পথে (বৃত্ত/বর্গের সীমানা) শেষের খুঁটিটিই প্রথম খুঁটি — তাই + 1 লাগে না', `উত্তর ${k}`],
      trick: 'বন্ধ সীমানায় খুঁটি = ফাঁকের সংখ্যা।',
    });
  }
  return mk({
    en: `Between two buildings ${Ln} m apart, ${obj[0]} are placed every ${d} m, but none is placed at either building. How many ${obj[0]} are there?`,
    bn: `${Ln} মিটার দূরের দুটি বাড়ির মাঝে প্রতি ${d} মিটারে ${obj[1]} বসানো আছে, কিন্তু বাড়ির গায়ে (দুই প্রান্তে) নেই। কতগুলো ${obj[1]}?`,
    ans: k - 1, wrong: [k, k + 1, k - 2],
    steps: [`ফাঁক = ${Ln} ÷ ${d} = ${k}`, `দুই প্রান্তে থাকলে হতো ${k + 1}`, `দুই প্রান্ত বাদ → ${k + 1} − 2 = ${k - 1}`],
    trick: 'প্রান্ত বাদে = ফাঁক − 1।',
  });
}

// ---------- 4. cutting ----------
function cut() {
  const v = ri(0, 2), p = ri(2, 9), n = ri(4, 15), t = ri(2, 9);
  if (v === 0) {
    const it = pick([['log of wood', 'কাঠের গুঁড়ি'], ['iron rod', 'লোহার রড'], ['pipe', 'পাইপ']]);
    return mk({
      en: `A ${it[0]} ${p * n} m long is cut into pieces of ${p} m each. Each cut takes ${t} minutes. How many minutes are needed in all?`,
      bn: `${p * n} মিটার লম্বা একটি ${it[1]} ${p} মিটার করে টুকরো করা হবে। প্রতিটি কাটায় ${t} মিনিট লাগে। মোট কত মিনিট লাগবে?`,
      ans: (n - 1) * t, unit: ' min', wrong: [n * t, (n + 1) * t, (n - 2) * t],
      steps: [`টুকরো = ${p * n} ÷ ${p} = ${n}`, `কাটার সংখ্যা = টুকরো − 1 = ${n - 1} (শেষ টুকরোটা আপনিই থেকে যায়, কাটতে হয় না)`, `সময় = ${n - 1} × ${t} = ${(n - 1) * t} মিনিট`],
      trick: 'সোজা জিনিসে cuts = pieces − 1; গোলাকার রিং কাটলে cuts = pieces।',
    });
  }
  if (v === 1) {
    return mk({
      en: `A ring-shaped cake is cut into ${n} equal pieces by straight cuts from the centre to the rim. Each cut takes ${t} seconds. How many seconds are needed?`,
      bn: `একটি আংটি-আকৃতির (গোল) কেক কেন্দ্র থেকে কিনারা পর্যন্ত সোজা কাট দিয়ে ${n}টি সমান টুকরো করা হবে। প্রতিটি কাটায় ${t} সেকেন্ড লাগে। মোট কত সেকেন্ড?`,
      ans: n * t, unit: ' s', wrong: [(n - 1) * t, (n + 1) * t, (n / 2) * t > 0 && n % 2 === 0 ? (n / 2) * t : (n + 2) * t],
      steps: ['কেন্দ্র থেকে কিনারায় প্রতিটি কাট একটি "দেয়াল" — বৃত্তে n টুকরো = n দেয়াল', `কাট = ${n}`, `সময় = ${n} × ${t} = ${n * t} সেকেন্ড`],
      trick: 'বন্ধ (গোল) জিনিসে pieces = cuts।',
    });
  }
  const floors = ri(4, 12), ft = ri(2, 6) * 5;
  return mk({
    en: `A man takes ${ft} seconds to climb from the ground floor to the 1st floor. At the same speed, how many seconds will he take to climb from the ground floor to the ${ord(floors)} floor?`,
    bn: `একজন লোক নিচতলা (ground floor) থেকে ১ম তলায় উঠতে ${ft} সেকেন্ড নেন। একই গতিতে নিচতলা থেকে ${floors} তলায় উঠতে কত সেকেন্ড লাগবে?`,
    ans: floors * ft, unit: ' s', wrong: [(floors - 1) * ft, (floors + 1) * ft, floors * ft + ft / 5],
    steps: ['প্রতি সিঁড়ির ধাপ (এক তলা ওঠা) = একটা ফাঁক', `ground → ${floors} তলা মানে ${floors}টি ফাঁক`, `সময় = ${floors} × ${ft} = ${floors * ft} সেকেন্ড`],
    trick: 'Ground floor থাকলে তলার নম্বর = ফাঁকের সংখ্যা; 1st floor থেকে শুরু হলে ফাঁক = নম্বর − 1।',
  });
}

// ---------- 5. queue / row patterns ----------
function queue() {
  const v = ri(0, 3);
  if (v === 0) {
    const n = ri(6, 40);
    return mk({
      en: `Boys and girls stand in a row alternately. The row starts and ends with a boy. If there are ${n} boys, how many children are in the row?`,
      bn: `একটি সারিতে ছেলে ও মেয়ে পালাক্রমে দাঁড়িয়েছে। সারি ছেলে দিয়ে শুরু ও ছেলে দিয়েই শেষ। ছেলে ${n} জন হলে মোট কতজন শিশু?`,
      ans: 2 * n - 1, wrong: [2 * n, 2 * n + 1, n - 1],
      steps: [`দুটি পাশাপাশি ছেলের মাঝে একজন মেয়ে — ছেলেরা "খুঁটি", মেয়েরা "ফাঁক"`, `${n} জন ছেলের মাঝে ফাঁক = ${n - 1} → মেয়ে ${n - 1}`, `মোট = ${n} + ${n - 1} = ${2 * n - 1}`],
      trick: 'দুই প্রান্তে X হলে X = Y + 1 (fence-post)।',
    });
  }
  if (v === 1) {
    const N = ri(8, 60), d = pick([1, 2, 3, 1.5, 0.5].filter((x) => Number.isInteger(x * N) || true));
    const dist = Math.round((N - 1) * d * 10) / 10;
    return mk({
      en: `${N} students stand in a straight line, each ${d} m behind the one in front. What is the distance between the first and the last student?`,
      bn: `${N} জন ছাত্র সোজা লাইনে দাঁড়িয়ে, প্রত্যেকে সামনের জনের ${d} মিটার পেছনে। প্রথম ও শেষ ছাত্রের দূরত্ব কত?`,
      ans: dist, unit: ' m', wrong: [N * d, (N + 1) * d, (N - 2) * d],
      steps: [`${N} জন মানুষের মাঝে ফাঁক = ${N} − 1 = ${N - 1}`, `প্রতিটি ফাঁক ${d} মিটার`, `দূরত্ব = ${N - 1} × ${d} = ${f(dist)} মিটার`],
      trick: 'দূরত্ব = (মানুষ − 1) × ফাঁক — মানুষ গোনো না, ফাঁক গোনো।',
    });
  }
  if (v === 2) {
    const N = ri(40, 200), k = ri(3, 9), ans = Math.floor(N / k);
    return mk({
      en: `In a queue of ${N} people, every ${ord(k)} person (the ${ord(k)}, ${ord(2 * k)}, …) gets a free ticket. How many people get a free ticket?`,
      bn: `${N} জনের একটি লাইনে প্রতি ${k}-তম ব্যক্তি (${k}-তম, ${2 * k}-তম, …) একটি বিনামূল্যের টিকিট পান। কতজন টিকিট পাবেন?`,
      ans, wrong: posOnly([ans + 1, Math.ceil(N / k) === ans ? ans - 1 : Math.ceil(N / k), N - ans], ans),
      steps: [`টিকিট পান ${k}-এর গুণিতক নম্বরের মানুষ`, `${N} পর্যন্ত ${k}-এর গুণিতক = ⌊${N} ÷ ${k}⌋`, `= ${ans}`],
      trick: '1 থেকে N-এ k-এর গুণিতক = N ÷ k-এর ভাগফল (ভাগশেষ বাদ)।',
    });
  }
  let a, b; do { a = ri(2, 6); b = ri(3, 9); } while (a >= b || b % a === 0);
  const N = ri(60, 300), l = lcm(a, b), both = Math.floor(N / l);
  return mk({
    en: `In a line of ${N} soldiers, every ${ord(a)} soldier gets a cap and every ${ord(b)} soldier gets a badge. How many soldiers get both?`,
    bn: `${N} জন সৈন্যের লাইনে প্রতি ${a}-তম জন টুপি এবং প্রতি ${b}-তম জন ব্যাজ পান। কতজন দুটোই পাবেন?`,
    ans: both || 1, wrong: posOnly([Math.floor(N / (a * b)) === both ? both + 1 : Math.floor(N / (a * b)), Math.floor(N / a), Math.floor(N / b), both + 2], both),
    steps: [`দুটোই পায় যার নম্বর ${a} ও ${b} দুটিরই গুণিতক`, `অর্থাৎ LCM(${a}, ${b}) = ${l}-এর গুণিতক`, `⌊${N} ÷ ${l}⌋ = ${both}`],
    trick: 'দুই শর্ত একসাথে → LCM-এর গুণিতক গোনো (a × b নয়, যদি a, b সহমৌলিক না হয়)।',
  });
}

// ---------- 6. climbing with slip ----------
function climb() {
  let a, b, H, n;
  do { a = ri(3, 12); b = ri(1, a - 1); H = ri(a + 5, 80); n = Math.ceil((H - a) / (a - b)) + 1; } while (n < 3 || n > 40);
  const who = pick([['monkey', 'বানর', 'a greased pole', 'তেল-মাখানো খুঁটি'], ['frog', 'ব্যাঙ', 'a well', 'কুয়ো'], ['snail', 'শামুক', 'a wall', 'দেয়াল']]);
  const naive = Math.ceil(H / (a - b));
  return mk({
    en: `A ${who[0]} climbing ${who[2]} ${H} m high goes up ${a} m in a minute and slips down ${b} m in the next minute. In which minute does it reach the top?`,
    bn: `একটি ${who[1]} ${H} মিটার উঁচু ${who[3]} বেয়ে ওঠে: এক মিনিটে ${a} মিটার ওঠে, পরের মিনিটে ${b} মিটার নেমে যায়। কততম মিনিটে সে চূড়ায় পৌঁছাবে?`,
    ans: 2 * n - 1, wrong: posOnly([2 * naive, 2 * n, 2 * n - 3, naive], 2 * n - 1),
    steps: [
      `শেষ লাফে ${a} মিটার উঠেই পৌঁছে যাবে — তখন আর পিছলাবে না`,
      `তাই আগে পৌঁছাতে হবে ${H} − ${a} = ${H - a} মিটার, প্রতি 2 মিনিটে নিট ${a - b} মিটার`,
      `পুরো চক্র = ⌈${H - a} ÷ ${a - b}⌉ = ${n - 1} (মোট ${2 * (n - 1)} মিনিট)`,
      `তারপর আরেক মিনিটে ${a} মিটার → ${2 * (n - 1)} + 1 = ${2 * n - 1}-তম মিনিট`,
    ],
    trick: 'ফাঁদ: H ÷ (a − b) নয়; শেষ ওঠাটা আলাদা — (H − a) ÷ (a − b) চক্র + শেষ ওঠা।',
  });
}

// ---------- 7. pages & digits ----------
function pages() {
  const v = ri(0, 2), N = ri(100, 999), D = digitsUpTo(N);
  const brk = (n) => n >= 100 ? [`1–9: 9 × 1 = 9 অঙ্ক`, `10–99: 90 × 2 = 180 অঙ্ক`, `100–${n}: ${n - 99} × 3 = ${(n - 99) * 3} অঙ্ক`] : [`1–9: 9 × 1 = 9`, `10–${n}: ${n - 9} × 2 = ${(n - 9) * 2}`];
  if (v === 0) {
    return mk({
      en: `How many digits are used in numbering the pages of a book having ${N} pages?`,
      bn: `${N} পৃষ্ঠার একটি বইয়ের পৃষ্ঠা নম্বর দিতে মোট কতগুলো অঙ্ক (digit) লাগবে?`,
      ans: D, wrong: [N * 3, D - 9, D + 90, 3 * (N - 99) + 90],
      steps: [...brk(N), `মোট = 9 + 180 + ${(N - 99) * 3} = ${D}`],
      trick: '3-অঙ্কের N পর্যন্ত অঙ্ক = 3N − 108 (কারণ 9 + 180 − 3 × 99 = −108)।',
    });
  }
  if (v === 1) {
    return mk({
      en: `A total of ${D} digits were used to number the pages of a book. How many pages does the book have?`,
      bn: `একটি বইয়ের পৃষ্ঠা নম্বর দিতে মোট ${D}টি অঙ্ক লেগেছে। বইটিতে কত পৃষ্ঠা?`,
      ans: N, wrong: [Math.floor(D / 3), (D - 189) / 3, N + 9, N - 9],
      steps: ['1–99 পর্যন্ত অঙ্ক = 9 + 180 = 189', `বাকি অঙ্ক = ${D} − 189 = ${D - 189}, প্রতিটি পৃষ্ঠায় 3টি`, `3-অঙ্কের পৃষ্ঠা = ${D - 189} ÷ 3 = ${N - 99}`, `মোট পৃষ্ঠা = 99 + ${N - 99} = ${N}`],
      trick: `শর্টকাট: N = (D + 108) ÷ 3 = (${D} + 108) ÷ 3 = ${N}।`,
    });
  }
  const A = ri(20, 98), B = ri(150, 600), DD = digitsUpTo(B) - digitsUpTo(A - 1);
  return mk({
    en: `How many digits are needed to print the page numbers from page ${A} to page ${B} (both inclusive)?`,
    bn: `${A} নম্বর থেকে ${B} নম্বর পৃষ্ঠা পর্যন্ত (দুটোই সহ) পৃষ্ঠা নম্বর ছাপতে কতগুলো অঙ্ক লাগবে?`,
    ans: DD, wrong: [DD - 2, DD + 3, (B - A + 1) * 3, DD - 3],
    steps: [`${A}–99: ${100 - A}টি পৃষ্ঠা × 2 = ${(100 - A) * 2}`, `100–${B}: ${B - 99}টি পৃষ্ঠা × 3 = ${(B - 99) * 3}`, `মোট = ${(100 - A) * 2} + ${(B - 99) * 3} = ${DD}`],
    trick: 'পৃষ্ঠা গোনার সময় দুই প্রান্তই ধরো: A থেকে 99 = 100 − A টি।',
  });
}

// ---------- 8. digit occurrence ----------
function digitcount() {
  const d = ri(1, 9), N = pick([99, 100, 150, 200, 250, 300, 500, 1000]);
  const at = (p) => { let c = 0; for (let i = 1; i <= N; i++) if (Math.floor(i / p) % 10 === d && i >= p) c++; return c; };
  const places = [[1, 'একক (units)'], [10, 'দশক (tens)'], [100, 'শতক (hundreds)']].filter(([p]) => p <= N);
  const cnt = places.map(([p]) => at(p)), occ = cnt.reduce((x, y) => x + y, 0);
  let nums = 0; for (let i = 1; i <= N; i++) if (String(i).includes(String(d))) nums++;
  if (Math.random() < 0.6) {
    return mk({
      en: `How many times does the digit ${d} appear when all the numbers from 1 to ${N} are written?`,
      bn: `1 থেকে ${N} পর্যন্ত সব সংখ্যা লিখলে ${d} অঙ্কটি মোট কতবার লেখা হবে?`,
      ans: occ, wrong: posOnly([nums, cnt[0], occ + 1, occ - 1], occ),
      steps: [...places.map(([, nm], i) => `${nm} ঘরে ${d}: ${cnt[i]} বার`), `মোট = ${cnt.join(' + ')} = ${occ}`, `(${d}${d}-এর মতো সংখ্যায় ${d} দুবার লেখা হয়, তাই দুবারই গোনা হয়েছে)`],
      trick: '1–99-এ 1–9 যেকোনো অঙ্ক ঠিক 20 বার আসে (units 10 + tens 10)।',
    });
  }
  return mk({
    en: `How many numbers from 1 to ${N} contain the digit ${d} at least once?`,
    bn: `1 থেকে ${N}-এর মধ্যে কতগুলো সংখ্যায় ${d} অঙ্কটি অন্তত একবার আছে?`,
    ans: nums, wrong: posOnly([occ, nums + 1, cnt[0], nums - 1], nums),
    steps: [...places.map(([, nm], i) => `${nm} ঘরে ${d} আছে এমন সংখ্যা: ${cnt[i]}`), `ঘরগুলো যোগ করলে ${occ}, কিন্তু যে সংখ্যায় ${d} একাধিক ঘরে আছে তা একাধিকবার গোনা হয়েছে`, `দ্বিগুণ গোনা বাদ দিলে সংখ্যা = ${nums}`],
    trick: '"কতবার লেখা হয়" (occurrence) আর "কতগুলো সংখ্যায় আছে" আলাদা — দ্বিতীয়টিতে overlap বাদ দাও।',
  });
}

// ---------- 9. coins & notes ----------
function coins() {
  const v = ri(0, 2);
  if (v === 0) {
    const a = ri(1, 5), b = ri(1, 5), c = ri(1, 6), k = 4 * ri(2, 15), T = (k * (4 * a + 2 * b + c)) / 4;
    const which = ri(0, 2), ans = k * [a, b, c][which], nm = [['₹1', '₹1-এর'], ['50 paise', '50 পয়সার'], ['25 paise', '25 পয়সার']][which];
    return mk({
      en: `A bag contains ₹1, 50 paise and 25 paise coins in the ratio ${a} : ${b} : ${c}. The total amount is ₹${T}. How many ${nm[0]} coins are there?`,
      bn: `একটি থলিতে ₹1, 50 পয়সা ও 25 পয়সার মুদ্রা ${a} : ${b} : ${c} অনুপাতে আছে। মোট টাকা ₹${T}। ${nm[1]} মুদ্রা কতগুলো?`,
      ans, wrong: posOnly([[a, b, c][which] * Math.round(T / (a + b + c)), k, ans * 2, Math.round(ans / 2)], ans),
      steps: [`মুদ্রা ${a}x, ${b}x, ${c}x ধরি`, `মূল্য (টাকায়) = ${a}x × 1 + ${b}x × 0.5 + ${c}x × 0.25 = ${(4 * a + 2 * b + c) / 4}x`, `${(4 * a + 2 * b + c) / 4}x = ${T} → x = ${k}`, `${nm[1]} মুদ্রা = ${[a, b, c][which]} × ${k} = ${ans}`],
      trick: 'সংখ্যার অনুপাত ≠ মূল্যের অনুপাত — প্রতিটি সংখ্যাকে তার মূল্য দিয়ে গুণ করে তবে মেলাও।',
    });
  }
  if (v === 1) {
    const den = pick([[10, 20, 50], [5, 10, 20], [20, 50, 100], [10, 50, 100]]), s = den.reduce((x, y) => x + y, 0), n = ri(5, 40), T = n * s;
    return mk({
      en: `A man has ₹${T} in ₹${den[0]}, ₹${den[1]} and ₹${den[2]} notes, the number of notes of each kind being equal. What is the total number of notes?`,
      bn: `একজনের কাছে ₹${T} আছে ₹${den[0]}, ₹${den[1]} ও ₹${den[2]}-এর নোটে, প্রতিটির নোট-সংখ্যা সমান। মোট নোট কতগুলো?`,
      ans: 3 * n, wrong: [n, Math.round(T / den[1]), 2 * n],
      steps: [`প্রতিটির নোট n ধরি → মূল্য = n(${den.join(' + ')}) = ${s}n`, `${s}n = ${T} → n = ${n}`, `মোট নোট = 3 × ${n} = ${3 * n}`],
      trick: 'সমান সংখ্যার নোট → একটি "সেট"-এর মূল্য দিয়ে ভাগ করো, তারপর × সেটে নোট-সংখ্যা (ফাঁদ: শুধু n লেখা)।',
    });
  }
  const p = pick([2, 5]), q = pick([10, 20].filter((x) => x > p)), x = ri(5, 40), y = ri(5, 40), N = x + y, V = p * x + q * y;
  return mk({
    en: `A purse has ${N} coins/notes of ₹${p} and ₹${q} only, totalling ₹${V}. How many ₹${q} pieces are there?`,
    bn: `একটি পার্সে শুধু ₹${p} ও ₹${q}-এর মোট ${N}টি মুদ্রা/নোট আছে, মোট মূল্য ₹${V}। ₹${q}-এর কতগুলো?`,
    ans: y, wrong: posOnly([x, Math.round(V / q), Math.round((V - p * N) / q)], y),
    steps: [`সবগুলো ₹${p} ধরলে মূল্য = ${N} × ${p} = ${p * N}`, `বাড়তি = ${V} − ${p * N} = ${V - p * N}`, `প্রতিটি ₹${q} একটি ₹${p}-র চেয়ে ₹${q - p} বেশি → ₹${q}-এর সংখ্যা = ${V - p * N} ÷ ${q - p} = ${y}`],
    trick: 'এটা আসলে মাথা-পা প্রশ্ন: "মাথা" = মুদ্রার সংখ্যা, "পা" = টাকা।',
  });
}

// ---------- 10. ages ----------
function ages() {
  const v = ri(0, 2);
  if (v === 0) {
    let s, k, n, m;
    do { s = ri(4, 20); k = ri(2, 6); n = ri(2, 20); m = (k * s + n) / (s + n); } while (!Number.isInteger(m) || m < 2 || m >= k);
    const askS = Math.random() < 0.6, ans = askS ? s : k * s;
    return mk({
      en: `A father is ${k} times as old as his son. After ${n} years, he will be ${m} times as old as his son. What is the ${askS ? "son's" : "father's"} present age (in years)?`,
      bn: `বাবার বয়স ছেলের বয়সের ${k} গুণ। ${n} বছর পরে বাবার বয়স ছেলের ${m} গুণ হবে। ${askS ? 'ছেলের' : 'বাবার'} বর্তমান বয়স কত (বছর)?`,
      ans, unit: ' yrs', wrong: posOnly(askS ? [k * s, s + n, s - 1 > 0 ? s + 2 : s + 3] : [s, k * s + n, (k * s) - n], ans),
      steps: [`ছেলে = x, বাবা = ${k}x`, `${n} বছর পরে: ${k}x + ${n} = ${m}(x + ${n})`, `${k}x − ${m}x = ${m * n} − ${n} → ${k - m}x = ${(m - 1) * n}`, `x = ${s} → ছেলে ${s}, বাবা ${k * s}`, `যাচাই: ${k * s + n} = ${m} × ${s + n} ✓`],
      trick: 'অপশন বসিয়ে দেখো: x ও kx নিয়ে n বছর পরের অনুপাত মেলে কিনা — 10 সেকেন্ডে হয়।',
    });
  }
  if (v === 1) {
    let a, b, n, p, q;
    do { b = ri(5, 30); a = b + ri(3, 25); n = ri(2, Math.min(b - 1, 12)); const g = gcd(a - n, b - n); p = (a - n) / g; q = (b - n) / g; } while (p > 9 || q > 9 || p === q);
    return mk({
      en: `The sum of the present ages of A and B is ${a + b} years. ${n} years ago, their ages were in the ratio ${p} : ${q}. What is A's present age?`,
      bn: `A ও B-র বর্তমান বয়সের যোগফল ${a + b} বছর। ${n} বছর আগে তাদের বয়সের অনুপাত ছিল ${p} : ${q}। A-র বর্তমান বয়স কত?`,
      ans: a, unit: ' yrs', wrong: posOnly([a - n, b, Math.round(((a + b) * p) / (p + q))], a),
      steps: [`${n} বছর আগে যোগফল = ${a + b} − 2 × ${n} = ${a + b - 2 * n} (দুজনেরই ${n} বছর কম)`, `সেই যোগফল ${p} : ${q} অনুপাতে → A তখন = ${a + b - 2 * n} × ${p}/${p + q} = ${a - n}`, `A এখন = ${a - n} + ${n} = ${a}`],
      trick: 'ফাঁদ: অতীতের যোগফল থেকে 2n বাদ দিতে ভুলে যাওয়া।',
    });
  }
  const B = ri(10, 40), d = ri(2, 15), A = B + d, C = A + d;
  return mk({
    en: `A is as much older than B as he is younger than C. If the sum of the ages of B and C is ${B + C} years, what is A's age?`,
    bn: `A, B-র থেকে যত বছরের বড়, C-র থেকে ঠিক তত বছরের ছোট। B ও C-র বয়সের যোগফল ${B + C} বছর হলে A-র বয়স কত?`,
    ans: A, unit: ' yrs', wrong: [B, C, A + d],
    steps: ['A − B = C − A (সমান ব্যবধান)', `2A = B + C = ${B + C}`, `A = ${A}`],
    trick: 'সমান ব্যবধান মানে A ঠিক মাঝখানে → A = (B + C)/2।',
  });
}

// ---------- 11. points: win/loss, marks, wages ----------
function points() {
  const v = ri(0, 2);
  if (v === 0) {
    let G, p, q, W, P; do { G = ri(10, 40); p = pick([2, 3, 4, 5]); q = pick([1, 2]); W = ri(Math.ceil(G / 3), G - 1); P = p * W - q * (G - W); } while (P <= 0);
    return mk({
      en: `In a tournament a team gets ${p} points for a win and loses ${q} point${q > 1 ? 's' : ''} for a defeat (no match is drawn). After ${G} matches it has ${P} points. How many matches did it win?`,
      bn: `একটি প্রতিযোগিতায় জিতলে ${p} পয়েন্ট পাওয়া যায় এবং হারলে ${q} পয়েন্ট কাটা যায় (কোনো ড্র নেই)। ${G}টি ম্যাচের পর একটি দলের ${P} পয়েন্ট। দলটি কতগুলো ম্যাচ জিতেছে?`,
      ans: W, wrong: posOnly([G - W, Math.round(P / p), Math.round((P + G) / p)], W),
      steps: [`জয় = W ধরি, হার = ${G} − W`, `${p}W − ${q}(${G} − W) = ${P}`, `${p + q}W = ${P} + ${q * G} = ${P + q * G}`, `W = ${W}`],
      trick: `প্রতিটি হারকে জয়ে বদলালে ${p + q} পয়েন্ট বাড়ে → জয় = (P + qG) ÷ (p + q)।`,
    });
  }
  if (v === 1) {
    let N, a, b, c, S; do { N = pick([50, 60, 75, 80, 100, 120]); a = pick([1, 2, 3, 4]); b = pick([0.25, 0.5, 1]); c = ri(Math.ceil(N / 3), N - 2); S = a * c - b * (N - c); } while (S <= 0 || !Number.isInteger(S));
    return mk({
      en: `In a test of ${N} questions, ${a} mark${a > 1 ? 's are' : ' is'} given for each correct answer and ${b} mark is deducted for each wrong answer. A student attempted all questions and scored ${S}. How many answers were correct?`,
      bn: `${N}টি প্রশ্নের পরীক্ষায় প্রতি সঠিক উত্তরে ${a} নম্বর এবং প্রতি ভুলে ${b} নম্বর কাটা যায়। একজন ছাত্র সব প্রশ্নের উত্তর দিয়ে ${S} পেয়েছে। কতগুলো সঠিক?`,
      ans: c, wrong: posOnly([N - c, Math.round(S / a), c + 4], c),
      steps: [`সঠিক = x, ভুল = ${N} − x`, `${a}x − ${b}(${N} − x) = ${S}`, `${a + b}x = ${S} + ${b * N} = ${S + b * N}`, `x = ${c}`],
      trick: 'সব সঠিক ধরলে কত হতো, সেখান থেকে প্রতি ভুলে (a + b) কমে — ভুল = (aN − S) ÷ (a + b)।',
    });
  }
  let D, a, b, w, R; do { D = pick([20, 24, 25, 30, 31, 40]); a = pick([100, 150, 200, 250, 300, 400]); b = pick([20, 25, 50, 75, 100]); w = ri(Math.ceil(D / 2), D - 1); R = a * w - b * (D - w); } while (R <= 0);
  return mk({
    en: `A contractor engages a worker for ${D} days on the condition that he gets ₹${a} for each day he works and is fined ₹${b} for each day he is absent. At the end he receives ₹${R}. For how many days was he absent?`,
    bn: `একজন ঠিকাদার একজন শ্রমিককে ${D} দিনের জন্য রাখেন: কাজের প্রতিদিন ₹${a}, অনুপস্থিত প্রতিদিন ₹${b} জরিমানা। শেষে শ্রমিক ₹${R} পান। তিনি কত দিন অনুপস্থিত ছিলেন?`,
    ans: D - w, unit: ' days', wrong: posOnly([w, Math.round((a * D - R) / a), D - w + 2], D - w),
    steps: [`সব দিন কাজ করলে পেতেন ${D} × ${a} = ${a * D}`, `কম পেয়েছেন ${a * D} − ${R} = ${a * D - R}`, `প্রতিটি অনুপস্থিত দিনে ক্ষতি = ${a} (মজুরি) + ${b} (জরিমানা) = ${a + b}`, `অনুপস্থিত = ${a * D - R} ÷ ${a + b} = ${D - w}`],
    trick: 'অনুপস্থিত দিনে দুটো ক্ষতি — না-পাওয়া মজুরি ও জরিমানা — তাই (a + b) দিয়ে ভাগ।',
  });
}

// ---------- 12. money distribution ----------
function money() {
  const v = ri(0, 2);
  if (v === 0) {
    const c = 10 * ri(3, 40), d = 10 * ri(1, 15), k = ri(2, 4), b = c + d, a = k * b, T = a + b + c, w = ri(0, 2), ans = [a, b, c][w];
    return mk({
      en: `₹${T} is divided among A, B and C such that A gets ${k} times as much as B, and B gets ₹${d} more than C. How much does ${'ABC'[w]} get?`,
      bn: `₹${T} A, B ও C-র মধ্যে এমনভাবে ভাগ হলো যে A পায় B-র ${k} গুণ এবং B পায় C-র চেয়ে ₹${d} বেশি। ${'ABC'[w]} কত পায়?`,
      ans, pre: '₹', wrong: posOnly([a, b, c, Math.round(T / 3)].filter((x) => x !== ans), ans),
      steps: [`C = x ধরি → B = x + ${d}, A = ${k}(x + ${d})`, `মোট: x + (x + ${d}) + ${k}(x + ${d}) = ${T}`, `${k + 2}x + ${d * (k + 1)} = ${T} → x = ${c}`, `C = ${c}, B = ${b}, A = ${a}`, `${'ABC'[w]} পায় ₹${ans}`],
      trick: 'সবচেয়ে ছোট অংশকে x ধরো — ভগ্নাংশ এড়ানো যায়।',
    });
  }
  if (v === 1) {
    const T = 120 * ri(2, 25), A = T / 3, B = T / 4, C = T - A - B, w = ri(0, 2), ans = [A, B, C][w];
    return mk({
      en: `₹${T} is divided among A, B and C so that A gets one-half of what B and C together get, and B gets one-third of what A and C together get. What is ${'ABC'[w]}'s share?`,
      bn: `₹${T} A, B, C-র মধ্যে ভাগ হলো: A পায় B ও C-র মিলিত অংশের অর্ধেক, B পায় A ও C-র মিলিত অংশের এক-তৃতীয়াংশ। ${'ABC'[w]}-র অংশ কত?`,
      ans, pre: '₹', wrong: posOnly([A, B, C, T / 2, T / 5].filter((x) => x !== ans), ans),
      steps: [`A = ½(B + C) → A ভাগ 1, বাকিরা 2 → A = T × 1/3 = ${A}`, `B = ⅓(A + C) → B ভাগ 1, বাকিরা 3 → B = T × 1/4 = ${B}`, `C = ${T} − ${A} − ${B} = ${C}`, `${'ABC'[w]} = ₹${ans}`],
      trick: 'X = (1/k) × বাকিদের মোট হলে X = মোট × 1/(k + 1)।',
    });
  }
  const c = ri(2, 30) * 10, mul1 = ri(2, 4), mul2 = ri(2, 3), b = mul1 * c, a = mul2 * b, T = a + b + c;
  return mk({
    en: `A has ${mul2} times as much money as B, and B has ${mul1} times as much as C. Together they have ₹${T}. How much does B have?`,
    bn: `A-র কাছে B-র ${mul2} গুণ টাকা, B-র কাছে C-র ${mul1} গুণ। তিনজনের মোট ₹${T}। B-র কাছে কত?`,
    ans: b, pre: '₹', wrong: posOnly([a, c, Math.round(T / 3)], b),
    steps: [`C = 1 ভাগ → B = ${mul1} ভাগ → A = ${mul1 * mul2} ভাগ`, `মোট ভাগ = ${1 + mul1 + mul1 * mul2} = ₹${T} → 1 ভাগ = ₹${c}`, `B = ${mul1} × ${c} = ₹${b}`],
    trick: 'শৃঙ্খল অনুপাতে সবচেয়ে ছোটটিকে 1 ভাগ ধরো।',
  });
}

// ---------- 13. rows / square formations ----------
function rows() {
  const v = ri(0, 2);
  if (v === 0) {
    const k = ri(15, 60), r = ri(1, 2 * k), N = k * k + r;
    const ask = Math.random() < 0.5;
    const ans = ask ? k : (k + 1) ** 2 - N;
    return mk({
      en: ask
        ? `A gardener plants ${N} saplings in rows so that the number of rows equals the number of saplings in each row. He finds ${r} saplings left over. How many saplings are in each row?`
        : `A general wants to arrange ${N} soldiers in a complete square (rows = soldiers per row). What is the minimum number of additional soldiers he needs?`,
      bn: ask
        ? `একজন মালী ${N}টি চারা এমনভাবে সারিতে লাগান যে সারির সংখ্যা = প্রতি সারিতে চারার সংখ্যা। ${r}টি চারা বেঁচে যায়। প্রতি সারিতে কতটি চারা?`
        : `একজন সেনাপতি ${N} জন সৈন্যকে পূর্ণ বর্গাকারে (সারি = প্রতি সারিতে সৈন্য) সাজাতে চান। অন্তত আর কতজন সৈন্য লাগবে?`,
      ans, wrong: ask ? [k + 1, k - 1, Math.round(Math.sqrt(N)) === k ? k + 2 : Math.round(Math.sqrt(N))] : posOnly([N - k * k, (k + 1) ** 2 - N + 1, 2 * k + 1], ans),
      steps: ask
        ? [`ব্যবহৃত চারা = ${N} − ${r} = ${k * k}`, `সারি = প্রতি সারির চারা → মোট একটি পূর্ণবর্গ`, `√${k * k} = ${k}`]
        : [`${k}² = ${k * k} < ${N} < ${(k + 1) ** 2} = ${k + 1}²`, `পরের পূর্ণবর্গ ${(k + 1) ** 2}`, `দরকার = ${(k + 1) ** 2} − ${N} = ${ans}`],
      trick: 'বর্গাকার সাজানো = পূর্ণবর্গ; বেশি থাকলে নিচের বর্গ, কম থাকলে উপরের বর্গ।',
    });
  }
  if (v === 1) {
    const k = ri(4, 40);
    return mk({
      en: `Children stand along the four sides of a square, with ${k} children on each side (counting the corner children on both sides they belong to). How many children are there in all?`,
      bn: `একটি বর্গের চার বাহু বরাবর শিশুরা দাঁড়িয়েছে, প্রতি বাহুতে ${k} জন (কোণের শিশুকে দুই বাহুতেই গোনা হয়েছে)। মোট কতজন শিশু?`,
      ans: 4 * k - 4, wrong: [4 * k, 4 * k - 2, 4 * k + 4],
      steps: [`4 বাহু × ${k} = ${4 * k} — কিন্তু 4 কোণের শিশু দুবার গোনা হয়েছে`, `মোট = ${4 * k} − 4`, `= ${4 * k - 4}`],
      trick: 'বর্গের সীমানায় প্রতি বাহুতে k জন → মোট 4(k − 1)।',
    });
  }
  const k = ri(5, 30);
  return mk({
    en: `Soldiers are arranged in a solid square with ${k} soldiers in each row. How many soldiers stand on the outermost boundary of the square?`,
    bn: `সৈন্যরা ভরাট বর্গাকারে দাঁড়িয়েছে, প্রতি সারিতে ${k} জন। বর্গের একেবারে বাইরের সীমানায় কতজন সৈন্য আছে?`,
    ans: 4 * k - 4, wrong: [4 * k, k * k - (k - 2) * (k - 2) + 4, (k - 2) * (k - 2)],
    steps: [`মোট সৈন্য = ${k}² = ${k * k}`, `ভেতরের বর্গ = (${k} − 2)² = ${(k - 2) ** 2}`, `সীমানায় = ${k * k} − ${(k - 2) ** 2} = ${4 * k - 4}`],
    trick: 'সীমানা = 4k − 4 — সরাসরি।',
  });
}

// ---------- 14. minimum number with remainders ----------
const DIVS = [[4, 5, 6], [3, 4, 5], [6, 8, 12], [5, 6, 8], [2, 3, 4, 5, 6], [6, 9, 15], [8, 10, 12], [9, 12, 15], [4, 6, 9], [10, 12, 15]];
function minnum() {
  const v = ri(0, 2), ds = pick(DIVS), Lc = lcmAll(ds), mn = Math.min(...ds);
  if (v === 0) {
    const r = ri(1, mn - 1), ctx = pick([['students', 'ছাত্র'], ['oranges', 'কমলা'], ['chairs', 'চেয়ার']]);
    return mk({
      en: `What is the least number of ${ctx[0]} (more than ${Math.max(...ds)}) which, when grouped in ${ds.join(', ')}, leaves ${r} left over every time?`,
      bn: `কমপক্ষে কতগুলো ${ctx[1]} (${Math.max(...ds)}-এর বেশি) থাকলে ${ds.join(', ')} করে দল করলে প্রতিবার ${r}টি বেঁচে যায়?`,
      ans: Lc + r, wrong: posOnly([Lc, Lc - r, ds.reduce((x, y) => x * y, 1) + r, 2 * Lc + r], Lc + r),
      steps: [`প্রতিবার ${r} বাঁচে মানে (সংখ্যা − ${r}) সব ভাজক দিয়েই বিভাজ্য`, `তাই সংখ্যা − ${r} = LCM(${ds.join(', ')}) = ${Lc}-এর গুণিতক`, `ক্ষুদ্রতম = ${Lc} + ${r} = ${Lc + r}`],
      trick: 'একই ভাগশেষ r → উত্তর = k × LCM + r।',
    });
  }
  if (v === 1) {
    const r = ri(1, mn - 1), m = pick([7, 11, 13].filter((x) => gcd(x, Lc) === 1));
    let k = 1; while ((k * Lc + r) % m) k++;
    const ans = k * Lc + r;
    return mk({
      en: `Find the least number which, when divided by ${ds.join(', ')}, leaves a remainder ${r} in each case, but is exactly divisible by ${m}.`,
      bn: `ক্ষুদ্রতম কোন সংখ্যাকে ${ds.join(', ')} দিয়ে ভাগ করলে প্রতিবার ভাগশেষ ${r} থাকে, কিন্তু ${m} দিয়ে সম্পূর্ণ বিভাজ্য?`,
      ans, wrong: posOnly([Lc + r, Lc * m, (k + 1) * Lc + r, ans - Lc], ans),
      steps: [`সংখ্যা = ${Lc}k + ${r} (LCM = ${Lc})`, `${Lc} ÷ ${m}-এর ভাগশেষ ${Lc % m}, তাই শর্ত: (${Lc % m}k + ${r}) ${m} দিয়ে বিভাজ্য`, `k = 1, 2, 3… বসিয়ে প্রথম মেলে k = ${k}`, `সংখ্যা = ${Lc} × ${k} + ${r} = ${ans}`, `যাচাই: ${ans} ÷ ${m} = ${ans / m} ✓`],
      trick: 'অপশন থেকে: যেটা m দিয়ে বিভাজ্য এবং (উত্তর − r) LCM দিয়ে বিভাজ্য, সেটাই।',
    });
  }
  const kk = ri(1, mn - 1);
  return mk({
    en: `Find the least number which, when divided by ${ds.join(', ')}, leaves remainders ${ds.map((x) => x - kk).join(', ')} respectively.`,
    bn: `ক্ষুদ্রতম কোন সংখ্যাকে ${ds.join(', ')} দিয়ে ভাগ করলে যথাক্রমে ${ds.map((x) => x - kk).join(', ')} ভাগশেষ থাকে?`,
    ans: Lc - kk, wrong: posOnly([Lc + kk, Lc, 2 * Lc - kk, Lc - kk + 1], Lc - kk),
    steps: [`প্রতিটি ক্ষেত্রে ভাজক − ভাগশেষ = ${kk} (স্থির ঘাটতি)`, `অর্থাৎ সংখ্যা + ${kk} সব ভাজক দিয়ে বিভাজ্য`, `সংখ্যা = LCM − ${kk} = ${Lc} − ${kk} = ${Lc - kk}`],
    trick: 'ভাজক − ভাগশেষ সব সমান (k) হলে উত্তর = LCM − k।',
  });
}

// ---------- 15. fruits / backward working ----------
function fruits() {
  const v = ri(0, 1);
  if (v === 0) {
    let x, fr, c, n, seq;
    for (;;) {
      fr = pick([2, 3]); c = ri(1, 3); n = pick([2, 3]); x = ri(15, 240); seq = [x]; let ok = true, cur = x;
      for (let i = 0; i < n; i++) { if (cur % fr) { ok = false; break; } const give = cur / fr + c; cur -= give; if (cur <= 0) { ok = false; break; } seq.push(cur); }
      if (ok) break;
    }
    const R = seq[n], fn = fr === 2 ? ['half', 'অর্ধেক'] : ['one-third', 'এক-তৃতীয়াংশ'];
    const it = pick([['mangoes', 'আম'], ['apples', 'আপেল'], ['oranges', 'কমলা']]);
    const back = seq.slice().reverse().slice(1).map((v_, i) => `${seq[n - i]} + ${c} = ${seq[n - i] + c} হলো আগের ${fr === 2 ? 'অর্ধেক' : '২/৩ অংশ'} → আগে ছিল ${v_}`);
    return mk({
      en: `A fruit seller sold ${fn[0]} of his ${it[0]} plus ${c} more to the first customer, ${fn[0]} of the remaining plus ${c} more to the second customer${n === 3 ? `, and ${fn[0]} of the rest plus ${c} more to the third customer` : ''}. He was then left with ${R} ${it[0]}. How many did he have at first?`,
      bn: `একজন ফলওয়ালা প্রথম ক্রেতাকে তার ${it[1]}-এর ${fn[1]} এবং আরও ${c}টি, দ্বিতীয় ক্রেতাকে বাকির ${fn[1]} এবং আরও ${c}টি${n === 3 ? `, তৃতীয় ক্রেতাকে অবশিষ্টের ${fn[1]} এবং আরও ${c}টি` : ''} বিক্রি করলেন। শেষে তার কাছে ${R}টি রইল। শুরুতে কতগুলো ছিল?`,
      ans: x, wrong: posOnly([seq[1], x + c * 2, x - fr, Math.round(R * fr ** n)], x),
      steps: [`উল্টো দিক থেকে কাজ: প্রতি ধাপে "বাকি + ${c}" = আগের সংখ্যার ${fr === 2 ? 'অর্ধেক' : '২/৩ অংশ'}`, ...back.slice(0, 4), `উত্তর ${x}`],
      trick: 'শেষ থেকে শুরু করো: + c করো, তারপর বিক্রির উল্টো (× 2 বা × 3/2)। অপশন বসিয়ে সামনে চালানোও দ্রুত।',
    });
  }
  const n = pick([2, 3, 4]), k = ri(1, 6), y = k * 2 ** n, x = (y * (2 ** n - 1)) / 2 ** n;
  return mk({
    en: `A devotee had some flowers. Before each of ${n} temples there is a magic pond that doubles the flowers dipped in it. He dips all his flowers, then offers ${y} flowers at the temple, and repeats this at every temple. After the ${["", "1st", "2nd", "3rd", "4th"][n]} temple he has no flowers left. How many flowers did he start with?`,
    bn: `একজন ভক্তের কাছে কিছু ফুল ছিল। ${n}টি মন্দিরের প্রতিটির সামনে একটি জাদু-পুকুর আছে যেখানে ফুল ডোবালে দ্বিগুণ হয়। তিনি সব ফুল ডুবিয়ে মন্দিরে ${y}টি ফুল দেন — প্রতিটি মন্দিরে এভাবে। ${n}-তম মন্দিরের পর আর ফুল থাকে না। শুরুতে কত ফুল ছিল?`,
    ans: x, wrong: posOnly([y, y / 2, x + k, (y * (2 ** n - 1)) / 2 ** (n - 1)], x),
    steps: [`শেষ মন্দিরে ${y} দেওয়ার পর 0 → দ্বিগুণের পর ছিল ${y}, তাই ডোবানোর আগে ${y / 2}`, `প্রতিটি আগের ধাপ: (পরের সংখ্যা + ${y}) ÷ 2`, `সূত্র: x = y(2ⁿ − 1)/2ⁿ = ${y} × ${2 ** n - 1}/${2 ** n}`, `x = ${x}`],
    trick: 'Doubling-pond প্রশ্নে x = y × (2ⁿ − 1)/2ⁿ।',
  });
}

// ---------- 16. how many numbers ----------
function howmany() {
  let a, b; do { a = pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]); b = pick([3, 4, 5, 6, 7, 9, 10, 11, 13]); } while (a === b || a % b === 0 || b % a === 0);
  const N = ri(100, 1000), l = lcm(a, b), na = Math.floor(N / a), nb = Math.floor(N / b), nl = Math.floor(N / l);
  const v = ri(0, 3), lab = ['either', 'aonly', 'neither', 'both'][v];
  const ans = { either: na + nb - nl, aonly: na - nl, neither: N - (na + nb - nl), both: nl }[lab];
  const q = { either: [`divisible by ${a} or ${b}`, `${a} অথবা ${b} দিয়ে বিভাজ্য`], aonly: [`divisible by ${a} but not by ${b}`, `${a} দিয়ে বিভাজ্য কিন্তু ${b} দিয়ে নয়`], neither: [`divisible by neither ${a} nor ${b}`, `${a} বা ${b} কোনোটি দিয়েই বিভাজ্য নয়`], both: [`divisible by both ${a} and ${b}`, `${a} ও ${b} দুটি দিয়েই বিভাজ্য`] }[lab];
  return mk({
    en: `How many numbers from 1 to ${N} are ${q[0]}?`,
    bn: `1 থেকে ${N}-এর মধ্যে কতগুলো সংখ্যা ${q[1]}?`,
    ans: ans || 1, wrong: posOnly([na + nb, na, nb, Math.floor(N / (a * b)) + (lab === 'both' ? 1 : 0), N - na - nb, ans + nl], ans),
    steps: [`${a}-এর গুণিতক: ⌊${N}/${a}⌋ = ${na}; ${b}-এর গুণিতক: ⌊${N}/${b}⌋ = ${nb}`, `দুটিরই গুণিতক = LCM(${a}, ${b}) = ${l}-এর গুণিতক: ⌊${N}/${l}⌋ = ${nl}`, {
      either: `${a} বা ${b} = ${na} + ${nb} − ${nl} = ${ans} (দুটিতেই যারা, তারা দুবার গোনা হয়েছিল)`,
      aonly: `শুধু ${a} = ${na} − ${nl} = ${ans}`,
      neither: `কোনোটিই নয় = ${N} − (${na} + ${nb} − ${nl}) = ${ans}`,
      both: `দুটিই = ${nl}`,
    }[lab]],
    trick: 'Inclusion–exclusion: n(A ∪ B) = n(A) + n(B) − n(A ∩ B); ∩-এর জন্য LCM নাও।',
  });
}

// ---------- 17. divisibility puzzles ----------
function divis() {
  const v = ri(0, 2);
  if (v === 0) {
    const ds = pick([[12, 15, 20], [8, 12, 18], [6, 10, 14], [15, 25, 40], [9, 12, 16], [10, 14, 21], [16, 24, 36]]), Lc = lcmAll(ds);
    const big = Math.random() < 0.5;
    const ans = big ? Math.floor(9999 / Lc) * Lc : Math.ceil(1000 / Lc) * Lc;
    return mk({
      en: `Find the ${big ? 'greatest' : 'smallest'} 4-digit number that is exactly divisible by each of ${ds.join(', ')}.`,
      bn: `${ds.join(', ')} প্রত্যেকটি দিয়ে সম্পূর্ণ বিভাজ্য ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} 4-অঙ্কের সংখ্যা কোনটি?`,
      ans, wrong: posOnly([big ? ans - Lc : ans + Lc, ans + (big ? -ds[0] : ds[0]), Lc * (big ? 9 : 2), big ? 9999 - (9999 % ds[2]) : Lc], ans),
      steps: [`সবগুলো দিয়ে বিভাজ্য মানে LCM-এর গুণিতক: LCM(${ds.join(', ')}) = ${Lc}`, big ? `9999 ÷ ${Lc}-এর ভাগশেষ ${9999 % Lc}` : `1000 ÷ ${Lc}-এর ভাগশেষ ${1000 % Lc}`, big ? `বৃহত্তম = 9999 − ${9999 % Lc} = ${ans}` : `ক্ষুদ্রতম = ${Lc} × ${ans / Lc} = ${ans} (1000 বা তার পরের প্রথম গুণিতক)`],
      trick: 'সবগুলো দিয়ে বিভাজ্য = LCM-এর গুণিতক; বৃহত্তমের জন্য 9999 থেকে ভাগশেষ বাদ দাও।',
    });
  }
  if (v === 1) {
    const k = ri(11, 97), r = ri(1, Math.min(k - 1, 9)), big = Math.random() < 0.5;
    const ans = big ? (Math.floor((999 - r) / k) * k + r) : (Math.ceil((100 - r) / k) * k + r);
    return mk({
      en: `Find the ${big ? 'largest' : 'smallest'} 3-digit number which leaves a remainder ${r} when divided by ${k}.`,
      bn: `${k} দিয়ে ভাগ করলে ${r} ভাগশেষ থাকে এমন ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} 3-অঙ্কের সংখ্যা কোনটি?`,
      ans, wrong: posOnly([ans - r, big ? ans - k : ans + k, ans + r, big ? 999 - (999 % k) : 100 + ((k - (100 % k)) % k)], ans),
      steps: [`সংখ্যা = ${k}q + ${r}`, big ? `${k}q + ${r} ≤ 999 → q ≤ ${Math.floor((999 - r) / k)}` : `${k}q + ${r} ≥ 100 → q ≥ ${Math.ceil((100 - r) / k)}`, `q = ${(ans - r) / k} → ${k} × ${(ans - r) / k} + ${r} = ${ans}`],
      trick: 'আগে k-এর গুণিতক বের করো, তারপর + r; সীমা ছাড়িয়ে গেলে এক গুণিতক পিছিয়ে যাও।',
    });
  }
  const m = pick([3, 9, 11, 4, 8]);
  let digs, gap, ans;
  for (;;) {
    digs = Array.from({ length: m === 4 || m === 8 ? 5 : 6 }, () => ri(0, 9)); digs[0] = ri(1, 9); gap = m === 4 ? digs.length - 2 : m === 8 ? digs.length - 3 : ri(1, digs.length - 1);
    const ok = [];
    for (let d = 0; d <= 9; d++) { const s = digs.slice(); s[gap] = d; if (BigInt(s.join('')) % BigInt(m) === 0n) ok.push(d); }
    if (ok.length && ok.length <= 5) { ans = ok[0]; break; }
  }
  const shown = digs.map((d, i) => (i === gap ? '_' : d)).join(' ');
  const full = digs.slice(); full[gap] = ans;
  const rule = { 3: 'অঙ্কের যোগফল 3 দিয়ে বিভাজ্য', 9: 'অঙ্কের যোগফল 9 দিয়ে বিভাজ্য', 11: '(বিজোড় স্থানের অঙ্কের যোগ − জোড় স্থানের অঙ্কের যোগ) 0 বা 11-এর গুণিতক', 4: 'শেষ দুই অঙ্কের সংখ্যা 4 দিয়ে বিভাজ্য', 8: 'শেষ তিন অঙ্কের সংখ্যা 8 দিয়ে বিভাজ্য' }[m];
  const wr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== ans).map(String);
  return mkS({
    en: `What is the smallest digit that can replace the blank in ${shown} so that the number is divisible by ${m}?`,
    bn: `${shown} সংখ্যাটির ফাঁকা ঘরে সবচেয়ে ছোট কোন অঙ্ক বসালে সংখ্যাটি ${m} দিয়ে বিভাজ্য হবে?`,
    ans: String(ans), wrong: shuffle(wr),
    steps: [`নিয়ম: ${rule}`, `ফাঁকায় 0, 1, 2… ক্রমে বসিয়ে দেখি`, `${ans} বসালে ${full.join('')} → ${full.join('')} ÷ ${m} = ${BigInt(full.join('')) / BigInt(m)} ✓`, `এর চেয়ে ছোট কোনো অঙ্কে বিভাজ্য হয় না → উত্তর ${ans}`],
    trick: 'বিভাজ্যতার নিয়ম দিয়ে শুধু দরকারি অঙ্কগুলো দেখো — পুরো ভাগ করতে হয় না।',
  });
}

// ---------- 18. bells / lights together ----------
function bells() {
  const v = ri(0, 1), ints = pick([[2, 4, 6, 8], [3, 4, 6], [4, 6, 9], [5, 6, 10], [6, 8, 12], [9, 12, 15], [10, 15, 20], [12, 16, 20], [2, 3, 5]]), Lc = lcmAll(ints);
  if (v === 0) {
    const T = pick([10, 15, 20, 30, 45, 60]), secs = T * 60;
    const ans = Math.floor(secs / Lc) + 1;
    return mk({
      en: `${ints.length} bells toll at intervals of ${ints.join(', ')} seconds respectively. They toll together at the start. How many times will they toll together in ${T} minutes, including the first toll?`,
      bn: `${ints.length}টি ঘণ্টা যথাক্রমে ${ints.join(', ')} সেকেন্ড অন্তর বাজে। শুরুতে একসাথে বাজল। প্রথমবার সহ ${T} মিনিটে কতবার একসাথে বাজবে?`,
      ans, wrong: posOnly([ans - 1, ans + 1, Math.floor(secs / ints.reduce((x, y) => x * y, 1)) + 1], ans),
      steps: [`একসাথে বাজবে প্রতি LCM(${ints.join(', ')}) = ${Lc} সেকেন্ডে`, `${T} মিনিট = ${secs} সেকেন্ড → ${secs} ÷ ${Lc} = ${Math.floor(secs / Lc)} বার (শুরুর পরে)`, `শুরুর বাজনা সহ = ${Math.floor(secs / Lc)} + 1 = ${ans}`],
      trick: '"প্রথমবার সহ" থাকলে + 1 — এটাই প্রধান ফাঁদ।',
    });
  }
  const h = ri(6, 11), m0 = pick([0, 15, 30]), base = h * 60 + m0, mins = ints.map((x) => x * pick([1])), Lm = lcmAll(mins), t = base + Lm;
  const hh = Math.floor(t / 60) % 24, mm = t % 60, fmtT = (H, M) => `${((H + 11) % 12) + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`;
  const ans = fmtT(hh, mm);
  const alt = (dt) => { const x = base + dt; return fmtT(Math.floor(x / 60) % 24, x % 60); };
  return mkS({
    en: `${mins.length} traffic signals change at intervals of ${mins.join(', ')} minutes respectively. If they change together at ${fmtT(h, m0)}, when will they next change together?`,
    bn: `${mins.length}টি ট্রাফিক সিগন্যাল যথাক্রমে ${mins.join(', ')} মিনিট অন্তর বদলায়। ${fmtT(h, m0)}-এ একসাথে বদলালে আবার কখন একসাথে বদলাবে?`,
    ans, wrong: [alt(mins.reduce((x, y) => x * y, 1) % 600 || Lm * 2), alt(Lm * 2), alt(Lm + 10), alt(Math.max(...mins) * 2 === Lm ? Lm + 5 : Math.max(...mins) * 2)],
    steps: [`একসাথে বদলাবে প্রতি LCM(${mins.join(', ')}) = ${Lm} মিনিটে`, `${Lm} মিনিট = ${Math.floor(Lm / 60)} ঘণ্টা ${Lm % 60} মিনিট`, `${fmtT(h, m0)} + ${Lm} মিনিট = ${ans}`],
    trick: 'পরের একসাথে = শুরু + LCM।',
  });
}

// ---------- 19. three-kind heads/legs ----------
function legs3() {
  const v = ri(0, 1);
  if (v === 0) {
    const hens = ri(5, 40), cows = ri(3, 30), K = ri(2, 9), H = hens + cows + K, Lg = 2 * hens + 4 * cows + 2 * K, askC = Math.random() < 0.6;
    const ans = askC ? cows : hens;
    return mk({
      en: `In a cattle shed there are some hens and cows looked after by ${K} keepers. Counting everyone, there are ${H} heads and ${Lg} legs. How many ${askC ? 'cows' : 'hens'} are there?`,
      bn: `একটি গোয়ালে কিছু মুরগি ও গরু আছে, দেখাশোনা করেন ${K} জন রক্ষক। সবাইকে গুনে মোট মাথা ${H}টি ও পা ${Lg}টি। ${askC ? 'গরু' : 'মুরগি'} কতগুলো?`,
      ans, wrong: posOnly([askC ? hens : cows, askC ? (Lg - 2 * (H - K)) / 2 + K : hens + K, askC ? cows + K : H - cows, Math.round((Lg - 2 * H) / 4)], ans),
      steps: [`রক্ষকরাও মাথা ও 2টি পা যোগ করেন — তারা 2-পেয়ে দলের সাথে যায়`, `সবাইকে 2-পেয়ে ধরলে পা = ${H} × 2 = ${2 * H}; বাড়তি = ${Lg} − ${2 * H} = ${Lg - 2 * H}`, `গরু = ${Lg - 2 * H} ÷ 2 = ${cows}`, `মুরগি = ${H} − ${cows} − ${K} = ${hens}`, `উত্তর ${ans}`],
      trick: 'মানুষ (রক্ষক) মাথা ও পা দুটোতেই আসে — ভুলে বাদ দিলেই ভুল উত্তর।',
    });
  }
  const n = ri(4, 40), Lg = 5 * n;
  return mk({
    en: `A man has some horses and an equal number of grooms. Half of the grooms ride their horses, and the other half lead their horses on foot. If ${Lg} legs are walking on the ground, how many horses does he have?`,
    bn: `একজন লোকের কিছু ঘোড়া ও সমান সংখ্যক সহিস আছে। অর্ধেক সহিস ঘোড়ায় চড়ে, বাকি অর্ধেক পাশে হেঁটে ঘোড়া নিয়ে যায়। মাটিতে ${Lg}টি পা হাঁটছে। ঘোড়া কতগুলো?`,
    ans: 2 * n, wrong: [n, Math.round(Lg / 6), Math.round(Lg / 4), 2 * n + 2],
    steps: ['চড়ে-থাকা জোড়া (ঘোড়া + সহিস): মাটিতে শুধু ঘোড়ার 4 পা', 'হাঁটা জোড়া: ঘোড়ার 4 + সহিসের 2 = 6 পা', `দুই রকম জোড়া সমান সংখ্যক → প্রতি 2 জোড়ায় 10 পা → জোড়া-জোড়া = ${Lg} ÷ 10 = ${n}`, `ঘোড়া = 2 × ${n} = ${2 * n}`],
    trick: 'গড়ে প্রতি ঘোড়া-সহিস জোড়ায় 5 পা → ঘোড়া = পা ÷ 5।',
  });
}

const types = [
  { id: 'headlegs', lvl: 1, bn: 'মাথা ও পা (assumption method)', gen: headlegs },
  { id: 'handshake', lvl: 1, bn: 'করমর্দন, ম্যাচ ও কার্ড (nC2)', gen: handshake },
  { id: 'trees', lvl: 1, bn: 'গাছ/খুঁটির সংখ্যা (fence-post)', gen: trees },
  { id: 'cut', lvl: 1, bn: 'কাটা ও তলা ওঠা (ফাঁক গোনা)', gen: cut },
  { id: 'queue', lvl: 2, bn: 'সারি/লাইনের বিন্যাস', gen: queue },
  { id: 'climb', lvl: 2, bn: 'বানর-খুঁটি: উঠে পিছলে যাওয়া', gen: climb },
  { id: 'pages', lvl: 2, bn: 'পৃষ্ঠা নম্বরে অঙ্কের সংখ্যা', gen: pages },
  { id: 'digitcount', lvl: 2, bn: 'একটি অঙ্ক কতবার আসে', gen: digitcount },
  { id: 'coins', lvl: 2, bn: 'মুদ্রা ও নোট', gen: coins },
  { id: 'ages', lvl: 2, bn: 'বয়সের ধাঁধা', gen: ages },
  { id: 'points', lvl: 2, bn: 'জয়-পরাজয় পয়েন্ট / নেগেটিভ মার্কিং / মজুরি-জরিমানা', gen: points },
  { id: 'money', lvl: 2, bn: 'টাকা ভাগ', gen: money },
  { id: 'rows', lvl: 2, bn: 'বর্গাকারে সাজানো (সারি = প্রতি সারি)', gen: rows },
  { id: 'minnum', lvl: 3, bn: 'শর্ত মেনে ক্ষুদ্রতম সংখ্যা (LCM + ভাগশেষ)', gen: minnum },
  { id: 'fruits', lvl: 3, bn: 'ফল ভাগ / ফুল দ্বিগুণ — উল্টো দিক থেকে', gen: fruits },
  { id: 'howmany', lvl: 3, bn: 'কতগুলো সংখ্যা (বিভাজ্য / বিভাজ্য নয়)', gen: howmany },
  { id: 'divis', lvl: 3, bn: 'বিভাজ্যতার ধাঁধা', gen: divis },
  { id: 'bells', lvl: 3, bn: 'ঘণ্টা/সিগন্যাল একসাথে (LCM)', gen: bells },
  { id: 'legs3', lvl: 3, bn: 'তিন রকম মাথা-পা (রক্ষক, ঘোড়া-সহিস)', gen: legs3 },
];

const SV = (body, label, h = 150) => `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_POST = SV(
  `<line x1="30" y1="70" x2="330" y2="70" stroke="currentColor" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${26 + i * 60}" y="50" width="8" height="40" fill="var(--c)"/><text x="${30 + i * 60}" y="108" text-anchor="middle" font-size="13" fill="currentColor">${i + 1}</text>`).join('')}${[0, 1, 2, 3, 4].map((i) => `<text x="${60 + i * 60}" y="40" text-anchor="middle" font-size="12" fill="currentColor">ফাঁক ${i + 1}</text>`).join('')}<text x="180" y="135" text-anchor="middle" font-size="13" fill="currentColor">5টি ফাঁক → 6টি খুঁটি (খুঁটি = ফাঁক + 1)</text>`,
  'সোজা লাইনে 5টি ফাঁক ও 6টি খুঁটি',
);

const lessons = [
  {
    t: 'শূন্য থেকে: Arithmetical Reasoning কী', lvl: 1, drill: ['headlegs', 'handshake', 'trees'],
    points: [
      'প্রশ্নগুলো গল্পের মতো: খামারে মুরগি-গরু, লাইনে মানুষ, রাস্তায় গাছ — ভেতরে লুকিয়ে আছে সহজ অঙ্ক।',
      'পরীক্ষা করা হয় অঙ্কের দক্ষতা নয়, "কী গুনতে হবে" সেটা বোঝার ক্ষমতা — মাথা না পা, মানুষ না ফাঁক, সংখ্যা না মূল্য।',
      'ধাপ ১: প্রশ্নে কী জানা, কী চাওয়া — আলাদা লেখো। ধাপ ২: কোন জিনিস দুবার গোনা হচ্ছে বা বাদ যাচ্ছে খোঁজো। ধাপ ৩: ছোট সংখ্যা দিয়ে নিয়ম যাচাই করো।',
      'কেন কাজ করে: ছোট উদাহরণে (3টি খুঁটি, 2টি ফাঁক) নিয়মটা চোখে দেখা যায়, বড় সংখ্যায় সেই নিয়মই খাটে।',
      'অপশন বসিয়ে দেখা (back-substitution) এই অধ্যায়ে খুব কাজের — উত্তর বসালে শর্ত মেলে কিনা 10 সেকেন্ডে দেখা যায়।',
    ],
    fig: FIG_POST,
    exs: [
      { q: '20 মিটার রাস্তায় 5 মিটার অন্তর দুই প্রান্ত সহ খুঁটি — কতগুলো?', steps: ['ফাঁক = 20 ÷ 5 = 4', 'ছবি আঁকো: |—|—|—|—| → 5টি খুঁটি', 'নিয়ম: খুঁটি = ফাঁক + 1 = 5'] },
      { q: '4 জন বন্ধু প্রত্যেকে প্রত্যেকের সাথে একবার করমর্দন করে। কতবার?', steps: ['A: B, C, D (3); B: C, D (2); C: D (1)', 'মোট = 3 + 2 + 1 = 6', 'সূত্রে: 4 × 3 ÷ 2 = 6 ✓'] },
    ],
  },
  {
    t: 'মাথা-পা পদ্ধতি (Assumption method)', lvl: 1, drill: ['headlegs', 'coins', 'legs3'],
    points: [
      'দুই রকম জিনিস, মোট সংখ্যা (মাথা) আর মোট "মান" (পা/চাকা/টাকা) দেওয়া থাকে।',
      'ধরো সবাই ছোট-মানের (2 পা)। তাহলে মোট পা হতো 2 × মাথা।',
      'আসল পা বেশি — এই বাড়তিটা এসেছে শুধু বড়-মানের জিনিস থেকে, প্রত্যেকটি (4 − 2) = 2 করে বাড়তি দেয়।',
      'কেন কাজ করে: একটি মুরগিকে গরুতে বদলালে মাথা একই থাকে কিন্তু পা ঠিক 2 বাড়ে — তাই বাড়তি ÷ 2 = কতগুলো বদলাতে হয়েছে = গরু।',
      'একই পদ্ধতি: মুদ্রা (সংখ্যা ও টাকা), নেগেটিভ মার্কিং (প্রশ্ন ও নম্বর), জয়-পরাজয় (ম্যাচ ও পয়েন্ট)।',
      'মানুষ (রক্ষক/মালিক) থাকলে তারাও মাথা ও 2 পা যোগ করে — 2-পেয়ে দলে ধরো।',
    ],
    formula: ['Big-kind = (Total legs − small legs × Heads) / (big legs − small legs)', 'Legs − 2 × Heads = 2 × (four-legged)'],
    exs: [
      { q: 'মুরগি ও গরু মিলে 30টি মাথা, 84টি পা। গরু কত?', steps: ['সব মুরগি ধরলে পা = 60', 'বাড়তি = 84 − 60 = 24', 'গরু = 24 ÷ 2 = 12, মুরগি = 18', 'যাচাই: 36 + 48 = 84 ✓'] },
      { q: 'সমীকরণ পদ্ধতিতে একই প্রশ্ন', steps: ['x + y = 30, 2x + 4y = 84', 'প্রথমটিকে 2 দিয়ে গুণ: 2x + 2y = 60', 'বিয়োগ: 2y = 24 → y = 12 (একই উত্তর — assumption আসলে এই বিয়োগটাই)'] },
    ],
  },
  {
    t: 'ফাঁক গোনা: গাছ, খুঁটি, কাটা, সারি', lvl: 1, drill: ['trees', 'cut', 'queue'],
    points: [
      'জিনিস আর তাদের মাঝের ফাঁক আলাদা জিনিস — দূরত্ব/সময় নির্ভর করে ফাঁকের উপর।',
      'সোজা লাইন, দুই প্রান্ত সহ: জিনিস = ফাঁক + 1। কেন: প্রতিটি ফাঁকের ডান প্রান্তে একটি জিনিস, আর একেবারে শুরুতে একটি বাড়তি।',
      'বন্ধ পথ (বৃত্ত, বর্গের সীমানা): জিনিস = ফাঁক, কারণ শেষেরটাই প্রথমটি।',
      'দুই প্রান্ত বাদ: জিনিস = ফাঁক − 1। দুই ধারে লাগালে × 2।',
      'কাটা: সোজা রডে cuts = pieces − 1; গোল রিংয়ে cuts = pieces।',
      'তলা: ground floor থেকে n তলা = n ফাঁক; 1st floor থেকে n তলা = n − 1 ফাঁক।',
    ],
    formula: ['Straight line (both ends): n = L/d + 1', 'Closed loop: n = P/d', 'Cuts (rod) = pieces − 1', 'Square boundary with k per side = 4(k − 1)'],
    exs: [
      { q: '60 মিটার রাস্তার দুই ধারে 4 মিটার অন্তর গাছ (দুই প্রান্ত সহ)।', steps: ['ফাঁক = 60 ÷ 4 = 15', 'এক ধারে = 15 + 1 = 16', 'দুই ধারে = 32'] },
      { q: '12 মিটার রড 3 মিটার করে কাটতে প্রতি কাটে 5 মিনিট।', steps: ['টুকরো = 4', 'কাটা = 3 (শেষ টুকরো আপনিই থাকে)', 'সময় = 15 মিনিট'] },
    ],
  },
  {
    t: 'জোড়া গোনা: করমর্দন, ম্যাচ ও একসাথে ঘটা (LCM)', lvl: 2, drill: ['handshake', 'bells', 'queue'],
    points: [
      'n জনের মধ্যে প্রতিটি জোড়া একবার = nC2 = n(n − 1)/2। কেন: প্রত্যেকে (n − 1) জনকে ধরে n(n − 1), কিন্তু A–B ও B–A একই — তাই ÷ 2।',
      'দিক থাকলে (কার্ড পাঠানো, home-away ম্যাচ) ÷ 2 নয়: n(n − 1)।',
      'দুই আলাদা দলের মধ্যে (ছেলে ↔ মেয়ে) = m × n।',
      'কয়েকটি ঘটনা আলাদা ব্যবধানে ঘটলে একসাথে ঘটে প্রতি LCM সময় পর। কেন: LCM-ই প্রথম সংখ্যা যা সব ব্যবধানের গুণিতক।',
      '"শুরু সহ" কতবার = ⌊মোট সময় ÷ LCM⌋ + 1।',
    ],
    formula: ['Handshakes = n(n − 1)/2', 'Directed pairs = n(n − 1)', 'Together every LCM(a, b, c)', 'Times together (incl. start) = floor(T / LCM) + 1'],
    exs: [
      { q: '45টি করমর্দন হলে কতজন?', steps: ['n(n − 1) = 90', '10 × 9 = 90', 'n = 10'] },
      { q: '4, 6, 8 সেকেন্ড অন্তর বাজা ঘণ্টা 2 মিনিটে কতবার একসাথে (শুরু সহ)?', steps: ['LCM = 24 সেকেন্ড', '120 ÷ 24 = 5', 'শুরু সহ 5 + 1 = 6'] },
    ],
  },
  {
    t: 'পৃষ্ঠা নম্বর ও অঙ্ক গোনা', lvl: 2, drill: ['pages', 'digitcount'],
    points: [
      '1–9: 9টি এক-অঙ্কের (9 digit); 10–99: 90টি দুই-অঙ্কের (180 digit); 100–999: 900টি তিন-অঙ্কের (2700 digit)।',
      'N পৃষ্ঠা (3-অঙ্কের) = 9 + 180 + 3(N − 99) = 3N − 108। উল্টো: N = (D + 108)/3।',
      'একটি অঙ্ক কতবার আসে — ঘর ধরে গোনো (একক, দশক, শতক)। কেন: প্রতিটি ঘরে অঙ্কটি নিয়মিত ছন্দে আসে (প্রতি 10-এ একবার এককে, প্রতি 100-এ টানা 10 বার দশকে)।',
      '1–99-এ 1 থেকে 9 যেকোনো অঙ্ক 20 বার (একক 10 + দশক 10); 1–100-এ 1 আসে 21 বার।',
      '"কতবার লেখা হয়" বনাম "কতগুলো সংখ্যায় আছে": 77-এ 7 দুবার লেখা, কিন্তু সংখ্যা একটাই।',
    ],
    formula: ['Digits for N pages (100 ≤ N ≤ 999) = 3N − 108', 'N = (D + 108) / 3', 'Digit d (1–9) in 1–99 = 20 times'],
    exs: [
      { q: '250 পৃষ্ঠায় কত অঙ্ক?', steps: ['9 + 180 = 189', '100–250: 151 × 3 = 453', 'মোট 642 (বা 3 × 250 − 108 = 642)'] },
      { q: '1–100-এ কতগুলো সংখ্যায় 5 আছে?', steps: ['এককে 5: 10টি; দশকে 5: 10টি', '55 দুবার গোনা হয়েছে', 'মোট সংখ্যা = 10 + 10 − 1 = 19'] },
    ],
  },
  {
    t: 'টাকা, মুদ্রা ও পয়েন্টের প্রশ্ন', lvl: 2, drill: ['coins', 'points', 'money'],
    points: [
      'মুদ্রার সংখ্যার অনুপাত আর মূল্যের অনুপাত আলাদা: সংখ্যা × মূল্য = টাকা।',
      'সমান সংখ্যক নোট: একটি করে নোটের "সেট"-এর মূল্য বের করো, মোট ÷ সেট-মূল্য = প্রতি রকমের নোট।',
      'জয়-পরাজয়/নেগেটিভ মার্কিং: একটি হারকে জয়ে বদলালে পয়েন্ট (p + q) বাড়ে — তাই জয় = (P + qG)/(p + q)।',
      'মজুরি-জরিমানা: অনুপস্থিত দিনে দুই ক্ষতি (মজুরি + জরিমানা)।',
      'টাকা ভাগ: সবচেয়ে ছোট অংশকে x বা "1 ভাগ" ধরো। "A পায় বাকিদের 1/k" → A = মোট/(k + 1)।',
      'কেন কাজ করে: সবই আসলে মাথা-পা পদ্ধতি — "সব একরকম ধরে বাড়তি/ঘাটতি ভাগ করা"।',
    ],
    formula: ['Wins = (P + q × G) / (p + q)', 'Absent days = (a × D − R) / (a + b)', 'A = (1/k)(B + C) ⇒ A = Total / (k + 1)'],
    exs: [
      { q: '20 ম্যাচ, জয়ে +3, হারে −1, পয়েন্ট 40। জয়?', steps: ['3W − (20 − W) = 40', '4W = 60', 'W = 15'] },
      { q: '₹1, 50p, 25p মুদ্রা 1 : 2 : 4, মোট ₹60।', steps: ['মূল্য = x + x + x = 3x (1 + 2 × 0.5 + 4 × 0.25)', '3x = 60 → x = 20', '₹1 = 20, 50p = 40, 25p = 80'] },
    ],
  },
  {
    t: 'বয়স, উঠে-পিছলানো ও উল্টো দিক থেকে কাজ', lvl: 2, drill: ['ages', 'climb', 'fruits'],
    points: [
      'বয়সে সবার বয়স সমান হারে বাড়ে — দুজনের পার্থক্য কখনো বদলায় না, যোগফল প্রতি বছর 2 বাড়ে।',
      'n বছর আগের যোগফল = এখনকার যোগফল − 2n (দুজনের)।',
      'বানর-খুঁটি: শেষ ওঠায় চূড়ায় পৌঁছালে আর পিছলায় না — তাই শেষ ওঠাটা আলাদা গোনো: চক্র = ⌈(H − a)/(a − b)⌉, তারপর +1 ওঠা।',
      'ফল ভাগ ("অর্ধেক + 1"): শেষ থেকে শুরু করো — প্রতি ধাপে + 1, তারপর × 2। কেন: প্রতিটি ক্রিয়ার উল্টো ক্রিয়া উল্টো ক্রমে করলে শুরুতে ফেরা যায়।',
      'দ্বিগুণ-পুকুর: x = y(2ⁿ − 1)/2ⁿ।',
    ],
    formula: ['Climb: minutes = 2 × ceil((H − a)/(a − b)) + 1', 'Sum n years ago = Sum now − 2n', 'Doubling pond: x = y(2^n − 1) / 2^n'],
    exs: [
      { q: '20 মি খুঁটি, বানর 5 মি ওঠে, 3 মি পিছলায় (পালাক্রমে মিনিটে)।', steps: ['শেষ ওঠার আগে দরকার 20 − 5 = 15 মি', 'প্রতি চক্রে নিট 2 মি → ⌈15/2⌉ = 8 চক্র = 16 মিনিট', '17-তম মিনিটে চূড়ায়'] },
      { q: 'অর্ধেক + 1 করে 3 জনকে দিয়ে 1টি রইল।', steps: ['(1 + 1) × 2 = 4', '(4 + 1) × 2 = 10', '(10 + 1) × 2 = 22 → শুরুতে 22'] },
    ],
  },
  {
    t: 'সংখ্যার শর্ত: ক্ষুদ্রতম সংখ্যা, কতগুলো সংখ্যা, বিভাজ্যতা', lvl: 3, drill: ['minnum', 'howmany', 'divis', 'rows'],
    points: [
      'প্রতিবার একই ভাগশেষ r → সংখ্যা − r সব ভাজকের গুণিতক → সংখ্যা = k × LCM + r।',
      'ভাজক − ভাগশেষ সব সমান (k) → সংখ্যা + k সব ভাজকের গুণিতক → LCM − k।',
      'আবার m দিয়ে সম্পূর্ণ বিভাজ্য হতে হলে k = 1, 2, 3… বসাও যতক্ষণ না m দিয়ে ভাগ যায়।',
      'কতগুলো সংখ্যা a বা b দিয়ে বিভাজ্য: ⌊N/a⌋ + ⌊N/b⌋ − ⌊N/LCM⌋। কেন: দুটিরই গুণিতক দুবার গোনা হয়, একবার বাদ দিতে হয়।',
      'বিভাজ্যতা নিয়ম: 3/9 → অঙ্কের যোগফল; 4 → শেষ দুই অঙ্ক; 8 → শেষ তিন অঙ্ক; 11 → বিজোড়-জোড় স্থানের যোগের পার্থক্য।',
      'বর্গাকার সাজানো: মোট = পূর্ণবর্গ; বাড়তি থাকলে নিচের বর্গ, ঘাটতি থাকলে উপরের বর্গ।',
    ],
    formula: ['N = k × LCM + r', 'N = LCM − (d − r) when d − r is constant', 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)'],
    exs: [
      { q: '4, 5, 6 দিয়ে ভাগে 3 থাকে, 7 দিয়ে বিভাজ্য — ক্ষুদ্রতম?', steps: ['LCM = 60 → সংখ্যা = 60k + 3', '60 ÷ 7 ভাগশেষ 4 → 4k + 3 ≡ 0 (mod 7)', 'k = 1: 7 ✓ → 63', 'উত্তর 63'] },
      { q: '1–300-এ 4 বা 6 দিয়ে বিভাজ্য কতগুলো?', steps: ['⌊300/4⌋ = 75, ⌊300/6⌋ = 50', 'LCM 12: ⌊300/12⌋ = 25', '75 + 50 − 25 = 100'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['minnum', 'fruits', 'legs3', 'howmany', 'climb'],
    points: [
      'অপশন বসাও: বয়স, ফল-ভাগ, ক্ষুদ্রতম সংখ্যা — উত্তর বসিয়ে সামনে চালালে 15 সেকেন্ডে মেলে।',
      'এককের অঙ্ক/বিভাজ্যতা দিয়ে অপশন কাটো: "7 দিয়ে বিভাজ্য" হলে যেটা 7 দিয়ে যায় না, বাদ।',
      'Legs − 2 × Heads = 2 × চার-পেয়ে — এক লাইনে উত্তর।',
      'খুঁটি/মানুষ বনাম ফাঁক: আঁকো |—|—| ছোট ছবি, তারপর সূত্র।',
      'বানর-খুঁটি: প্রথমেই H − a করে নাও — তারপর নিট উঠায় ভাগ।',
      '"শুরু সহ", "দুই প্রান্ত সহ", "দুই ধারে" — এই তিনটি শব্দেই ±1 আর × 2-এর ফাঁদ।',
    ],
    formula: ['Pages D → N = (D + 108)/3', 'Horses & grooms (half ride): horses = walking legs / 5'],
    exs: [
      { q: 'মাথা 50, পা 140 (মুরগি-গরু)', steps: ['140 − 2 × 50 = 40', 'গরু = 40 ÷ 2 = 20', 'মুরগি = 30'] },
      { q: 'অপশন: 6, 10, 22, 46 — অর্ধেক + 1 করে 3 জন, শেষে 1।', steps: ['22: 22 → 22 − 12 = 10 → 10 − 6 = 4 → 4 − 3 = 1 ✓', 'উত্তর 22'] },
    ],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Arithmetical reasoning = গল্পের ভেতরে সহজ অঙ্ক; আসল কাজ "কী গুনব" ঠিক করা।',
    'দুই রকম জিনিস + মোট সংখ্যা + মোট মান → সবসময় assumption method (সব একরকম ধরো, বাড়তি ÷ পার্থক্য)।',
    'জিনিস ও ফাঁক আলাদা: সোজা লাইনে জিনিস = ফাঁক + 1, বন্ধ পথে = ফাঁক।',
    'জোড়া গোনা: দিক নেই → n(n − 1)/2; দিক আছে → n(n − 1); দুই দল → m × n।',
    'একসাথে ঘটে LCM পরপর; একই ভাগশেষ → LCM + r।',
    'বয়সে পার্থক্য স্থির, যোগফল প্রতি বছর 2 বাড়ে (দুজনের)।',
    'শেষ অবস্থা দেওয়া থাকলে উল্টো দিক থেকে কাজ করো — ক্রিয়ার উল্টো, ক্রমের উল্টো।',
    'অঙ্ক গোনায় ঘর ধরে গোনো (একক, দশক, শতক) এবং overlap সাবধানে বাদ দাও।',
  ],
  patterns: [
    P('মাথা ও পা', 'দেখলেই বুঝবে: দুই রকম প্রাণী/যান, মোট মাথা ও মোট পা/চাকা।', ['সব ছোট-মানের ধরো', 'বাড়তি = আসল − ধরা', 'বাড়তি ÷ পার্থক্য = বড়-মানের সংখ্যা'], { q: 'সাইকেল ও গাড়ি 40টি, চাকা 110।', steps: ['সব সাইকেল: 80 চাকা', 'বাড়তি 30', 'গাড়ি = 30 ÷ 2 = 15, সাইকেল 25'] }, ['headlegs'], 'Big = (L − aH)/(b − a)'),
    P('পা = 2 × মাথা + k', 'দেখলেই বুঝবে: "legs are 14 more than twice the heads"।', ['বাড়তি k শুধু চার-পেয়ে থেকে', 'চার-পেয়ে = k ÷ 2'], { q: 'পা মাথার দ্বিগুণের চেয়ে 24 বেশি। গরু?', steps: ['প্রতি গরু 2 বাড়তি', '24 ÷ 2 = 12'] }, ['headlegs'], undefined, 'মুরগির সংখ্যা জানা যায় না — অপশনে থাকলেও বেছো না।'),
    P('রক্ষক/মানুষ সহ মাথা-পা', 'দেখলেই বুঝবে: "with their keepers", "including the owner"।', ['মানুষকে 2-পেয়ে দলে ধরো', 'L − 2H = 2 × চার-পেয়ে', 'মুরগি = H − গরু − মানুষ'], { q: 'মাথা 50 (3 জন রক্ষক সহ), পা 136।', steps: ['136 − 100 = 36 → গরু 18', 'মুরগি = 50 − 18 − 3 = 29'] }, ['legs3']),
    P('ঘোড়া-সহিস (অর্ধেক চড়ে)', 'দেখলেই বুঝবে: equal horses and grooms, half ride, legs walking।', ['চড়া জোড়ায় 4, হাঁটা জোড়ায় 6', 'গড় 5 প্রতি জোড়া', 'ঘোড়া = পা ÷ 5'], { q: 'মাটিতে 70 পা।', steps: ['70 ÷ 5 = 14 ঘোড়া'] }, ['legs3'], 'Horses = legs on ground / 5'),
    P('করমর্দন / লিগ ম্যাচ', 'দেখলেই বুঝবে: "each shakes hands with every other", "each team plays every other"।', ['nC2 = n(n − 1)/2', 'উল্টো প্রশ্নে n(n − 1) = 2H'], { q: '66টি করমর্দন হলে কতজন?', steps: ['n(n − 1) = 132 = 12 × 11', 'n = 12'] }, ['handshake'], undefined, 'কার্ড/উপহার পাঠানো হলে ÷ 2 নয়।'),
    P('গাছ/খুঁটি (fence-post)', 'দেখলেই বুঝবে: "at a distance of d m along a road", "at both ends"।', ['ফাঁক = L/d', 'সোজা + দুই প্রান্ত: +1; বৃত্ত: 0; প্রান্ত বাদ: −1', 'দুই ধারে × 2'], { q: '100 মি রাস্তায় 10 মি অন্তর, দুই প্রান্ত সহ।', steps: ['ফাঁক 10', 'গাছ 11'] }, ['trees']),
    P('কাটা ও তলা', 'দেখলেই বুঝবে: "cut into pieces", "time per cut", "reach the nth floor"।', ['রডে cuts = pieces − 1', 'রিংয়ে cuts = pieces', 'ground থেকে n তলা = n ফাঁক'], { q: '10 টুকরো করতে প্রতি কাটে 2 মিনিট।', steps: ['কাটা 9', '18 মিনিট'] }, ['cut']),
    P('সারি: পালাক্রম, দূরত্ব, প্রতি k-তম', 'দেখলেই বুঝবে: "alternately", "each d m apart", "every kth person"।', ['দুই প্রান্তে X → Y = X − 1', 'দূরত্ব = (মানুষ − 1) × d', 'প্রতি k-তম = ⌊N/k⌋; দুই শর্ত = ⌊N/LCM⌋'], { q: '30 জন, প্রতি 2 মি অন্তর।', steps: ['ফাঁক 29', 'দূরত্ব 58 মি'] }, ['queue']),
    P('বানর-খুঁটি', 'দেখলেই বুঝবে: climbs a, slips b, height H।', ['H − a বাদ দাও', 'চক্র = ⌈(H − a)/(a − b)⌉', 'শেষ ওঠা যোগ করো'], { q: '30 মি, 6 উঠে 4 নামে (প্রতি মিনিটে পালাক্রমে)।', steps: ['30 − 6 = 24, চক্র 12 = 24 মিনিট', '25-তম মিনিটে চূড়া'] }, ['climb'], undefined, 'H/(a − b) = 15 চক্র = 30 মিনিট — এই ভুল উত্তর অপশনে থাকে।'),
    P('পৃষ্ঠার অঙ্ক', 'দেখলেই বুঝবে: "digits used in numbering pages"।', ['1–9: 9, 10–99: 180', '100 থেকে: প্রতি পৃষ্ঠা 3', 'উল্টো: (D − 189)/3 + 99'], { q: '1000 অঙ্কে কত পৃষ্ঠা?', steps: ['(1000 + 108)/3 = 369.33 — পূর্ণসংখ্যা নয়', 'তাই 1000 অঙ্কে পৃষ্ঠা নম্বর শেষ হতে পারে না (প্রশ্নে সঠিক D থাকে)'] }, ['pages'], 'N = (D + 108)/3'),
    P('অঙ্ক কতবার / কতগুলো সংখ্যায়', 'দেখলেই বুঝবে: "how many times digit 7 is written", "how many numbers contain 7"।', ['ঘর ধরে গোনো', 'কতবার → সব যোগ', 'কতগুলো সংখ্যায় → overlap বাদ'], { q: '1–100-এ 9 কতবার?', steps: ['এককে 10, দশকে 10', 'মোট 20'] }, ['digitcount']),
    P('মুদ্রার অনুপাত', 'দেখলেই বুঝবে: "coins in the ratio … total ₹ …"।', ['সংখ্যা ax, bx, cx', 'মূল্য যোগ করে x', 'প্রয়োজনীয় মুদ্রা'], { q: '₹1 : 50p = 2 : 3, মোট ₹70।', steps: ['2x + 1.5x = 3.5x = 70', 'x = 20 → ₹1 = 40, 50p = 60'] }, ['coins']),
    P('জয়-পরাজয় / নেগেটিভ মার্কিং / মজুরি', 'দেখলেই বুঝবে: "+p for win, −q for loss", "fined for each absent day"।', ['x ধনাত্মক, (মোট − x) ঋণাত্মক', 'px − q(G − x) = P', 'x = (P + qG)/(p + q)'], { q: '50 প্রশ্ন, +2/−0.5, স্কোর 75।', steps: ['2.5x − 25 = 75', 'x = 40'] }, ['points']),
    P('বয়সের ধাঁধা', 'দেখলেই বুঝবে: "k times as old", "after n years", "n years ago ratio"।', ['বর্তমান x, kx', 'n বছর পরে/আগে সমীকরণ', 'অথবা অপশন বসাও'], { q: 'বাবা ছেলের 4 গুণ; 5 বছর পরে 3 গুণ।', steps: ['4x + 5 = 3(x + 5)', 'x = 10'] }, ['ages'], undefined, 'অতীতের যোগফলে 2n বাদ দিতে ভোলা।'),
    P('টাকা ভাগ', 'দেখলেই বুঝবে: "A gets twice B, B gets ₹d more than C", "A gets half of B and C together"।', ['ছোট অংশ x', 'সব x দিয়ে লেখো', 'যোগ = মোট'], { q: '₹600; A = ½(B + C)।', steps: ['A = 600/3 = 200'] }, ['money'], 'A = (1/k)(rest) ⇒ A = T/(k + 1)'),
    P('বর্গাকার সাজানো', 'দেখলেই বুঝবে: "rows = number in each row", "square formation"।', ['পূর্ণবর্গ খোঁজো', 'বাড়তি → নিচের বর্গ, দরকার → উপরের বর্গ', 'সীমানা = 4k − 4'], { q: '1000 সৈন্য, পূর্ণ বর্গে আর কতজন লাগবে?', steps: ['31² = 961, 32² = 1024', 'দরকার 24'] }, ['rows']),
    P('LCM + ভাগশেষ', 'দেখলেই বুঝবে: "leaves remainder r in each case", "exactly divisible by m"।', ['সংখ্যা = k × LCM + r', 'm দিয়ে বিভাজ্যতার জন্য k বাড়াও', 'ঘাটতি সমান হলে LCM − k'], { q: '6, 9, 15 দিয়ে ভাগে 4 থাকে — ক্ষুদ্রতম (>15)?', steps: ['LCM 90', '90 + 4 = 94'] }, ['minnum']),
    P('ফল ভাগ (উল্টো দিক থেকে)', 'দেখলেই বুঝবে: "half of his mangoes plus one", "left with …"।', ['শেষ সংখ্যা থেকে শুরু', '+ c, তারপর × 2 (বা × 3/2)', 'যতজন ক্রেতা ততবার'], { q: 'অর্ধেক + 2 করে 2 জনকে, শেষে 3।', steps: ['(3 + 2) × 2 = 10', '(10 + 2) × 2 = 24'] }, ['fruits']),
    P('কতগুলো সংখ্যা বিভাজ্য', 'দেখলেই বুঝবে: "how many numbers between 1 and N are divisible by a or b / not by b"।', ['⌊N/a⌋, ⌊N/b⌋, ⌊N/LCM⌋', 'or → যোগ − common', 'but not → বিয়োগ common', 'neither → N − or'], { q: '1–200-এ 3 দিয়ে কিন্তু 5 দিয়ে নয়?', steps: ['66 − 13 = 53'] }, ['howmany']),
    P('বিভাজ্যতার ধাঁধা', 'দেখলেই বুঝবে: "smallest digit in the blank", "greatest 4-digit number divisible by …"।', ['বিভাজ্যতার নিয়ম লেখো', 'ফাঁকায় 0 থেকে বসাও', 'বৃহত্তম: 9999 − ভাগশেষ'], { q: '4 _ 2 5 সংখ্যাটি 9 দিয়ে বিভাজ্য করতে ক্ষুদ্রতম অঙ্ক?', steps: ['4 + 2 + 5 = 11', '11 + 7 = 18 → 7'] }, ['divis']),
    P('ঘণ্টা/সিগন্যাল একসাথে', 'দেখলেই বুঝবে: "toll together", "change simultaneously"।', ['LCM বের করো', 'সময় ÷ LCM', 'শুরু সহ হলে + 1'], { q: '6, 8, 12 সেকেন্ড, 1 ঘণ্টায় শুরু সহ?', steps: ['LCM 24', '3600/24 = 150', '151'] }, ['bells']),
  ],
  mistakes: [
    'খুঁটি = ফাঁক (সোজা লাইনে) লিখে +1 ভুলে যাওয়া; বৃত্তে আবার +1 করে ফেলা।',
    'কাটার সংখ্যা = টুকরোর সংখ্যা ধরা (সোজা রডে)।',
    'করমর্দনে 2 দিয়ে ভাগ না করা, বা কার্ড পাঠানোয় 2 দিয়ে ভাগ করা।',
    'বানর-খুঁটিতে শেষ ওঠা আলাদা না করা।',
    'মুদ্রার সংখ্যার অনুপাতকে টাকার অনুপাত ভাবা।',
    'মজুরি-জরিমানায় অনুপস্থিত দিনে শুধু জরিমানা ধরা (না-পাওয়া মজুরি ভোলা)।',
    '"শুরু সহ" ঘণ্টা গোনায় +1 না করা।',
    '"কতবার লেখা হয়" আর "কতগুলো সংখ্যায়" গুলিয়ে ফেলা।',
    'মাথা-পায় রক্ষক/মালিকের মাথা-পা বাদ দেওয়া।',
  ],
  revise: [
    'Big-kind = (L − small × H) ÷ (big − small)',
    'Straight: n = L/d + 1; closed: n = P/d; ends excluded: L/d − 1',
    'Handshakes = n(n − 1)/2; cards = n(n − 1); two groups = m × n',
    'Cuts (rod) = pieces − 1; ring = pieces',
    'Pages: D = 3N − 108 (3-digit N)',
    '1–99: any digit 1–9 appears 20 times',
    'Wins = (P + qG)/(p + q)',
    'Climb: 2⌈(H − a)/(a − b)⌉ + 1 minutes',
    'Same remainder r: k × LCM + r; constant gap k: LCM − k',
    'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',
    'Square boundary = 4k − 4',
    'Doubling pond: x = y(2ⁿ − 1)/2ⁿ',
    'Together incl. start = ⌊T/LCM⌋ + 1',
  ],
};

const calcs = [
  {
    id: 'hl', name: 'মাথা-পা সমাধানকারী', fields: [{ k: 'H', l: 'মোট মাথা', d: 30 }, { k: 'L', l: 'মোট পা', d: 84 }, { k: 'a', l: 'ছোট দলের পা', d: 2 }, { k: 'b', l: 'বড় দলের পা', d: 4 }],
    run: ({ H, L, a, b }) => {
      if (![H, L, a, b].every(Number.isFinite) || b <= a || H <= 0) return null;
      const y = (L - a * H) / (b - a), x = H - y;
      if (y < 0 || x < 0 || !Number.isInteger(y)) return null;
      return { ans: `বড়-পায়ের দল = ${y}, ছোট-পায়ের দল = ${x}`, steps: [`সব ছোট ধরলে পা = ${H} × ${a} = ${a * H}`, `বাড়তি = ${L} − ${a * H} = ${L - a * H}`, `বড় দল = ${L - a * H} ÷ ${b - a} = ${y}`, `ছোট দল = ${H} − ${y} = ${x}`] };
    },
  },
  {
    id: 'pg', name: 'পৃষ্ঠা নম্বরে অঙ্ক', fields: [{ k: 'N', l: 'পৃষ্ঠা সংখ্যা', d: 250 }],
    run: ({ N }) => {
      if (!Number.isInteger(N) || N < 1 || N > 99999) return null;
      const st = []; let tot = 0;
      for (let d = 1, lo = 1; lo <= N; d++, lo *= 10) { const hi = Math.min(N, lo * 10 - 1), c = hi - lo + 1; tot += c * d; st.push(`${lo}–${hi}: ${c} × ${d} = ${c * d}`); }
      return { ans: `${f(tot)}টি অঙ্ক`, steps: [...st, `মোট = ${f(tot)}`] };
    },
  },
];

export default { id: 'arith', icon: '🧮', en: 'Arithmetical Reasoning', bn: 'পাটিগণিতিক যুক্তি', color: '#b45309', types, lessons, notes, calcs };
