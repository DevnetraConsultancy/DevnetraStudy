import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';

const lcm = (a, b) => (a * b) / gcd(a, b);
const clean = (x) => Math.abs(Math.round(x * 100) - x * 100) < 1e-7;
const rat = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}`; };
const GEN = { A: 'A-র', B: 'B-র', C: 'C-র', Ravi: 'Ravi-র', Amit: 'Amit-এর', Priya: 'Priya-র', Neha: 'Neha-র', Karan: 'Karan-এর', Mohan: 'Mohan-এর', Sumit: 'Sumit-এর', Rahul: 'Rahul-এর', রবি: 'রবির', অমিত: 'অমিতের', প্রিয়া: 'প্রিয়ার', নেহা: 'নেহার', করণ: 'করণের', মোহন: 'মোহনের', সুমিত: 'সুমিতের', রাহুল: 'রাহুলের' };
const G = (n) => GEN[n] || `${n}-এর`;
const LEN = [100, 200, 400, 500, 1000];
const GAME = [['billiards', 'বিলিয়ার্ড'], ['table tennis', 'টেবিল টেনিস'], ['carrom', 'ক্যারম'], ['snooker', 'স্নুকার']];
const NM = [['A', 'B'], ['Ravi', 'Amit'], ['Priya', 'Neha'], ['Karan', 'Mohan']];
const NMB = { A: 'A', B: 'B', Ravi: 'রবি', Amit: 'অমিত', Priya: 'প্রিয়া', Neha: 'নেহা', Karan: 'করণ', Mohan: 'মোহন' };
// "বুঝিয়ে সমাধান" builder: every caller passes lines built from the question's own numbers.
const EX = ({ given, find, rule, steps, ans, check, mistake, fast }) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${given}`,
  `🎯 আমাদের বের করতে হবে: ${find}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${rule}`,
  ...steps.map((s, i) => `✏️ ধাপ ${i + 1}: ${s}`),
  `✅ উত্তর: ${ans}`,
  `🔍 মিলিয়ে দেখি: ${check}`,
  `⚠️ সাধারণ ভুল: ${mistake}`,
  ...(fast ? [`⚡ দ্রুত উপায়: ${fast}`] : []),
];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
// prime factorisation string, e.g. 72 -> "2³ × 3²"
const fac = (n) => {
  const out = [];
  for (let p = 2; n > 1; p++) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    if (e) out.push(e > 1 ? p + String(e).split('').map((d) => SUP[d]).join('') : `${p}`);
  }
  return out.join(' × ');
};
const dec = (v) => String(+v.toFixed(6));

const types = [
  {
    id: 'ratio', lvl: 1, bn: 'হারানো / start থেকে গতির অনুপাত',
    gen() {
      const L = pick(LEN), x = ri(1, 9) * (L / 50), start = Math.random() < 0.5, [p, q] = pick(NM), pb = NMB[p], qb = NMB[q];
      const ans = rat(L, L - x);
      return mkS({
        en: start ? `In a ${L} m race, ${p} can give ${q} a start of ${x} m and they finish together. Find the ratio of the speeds of ${p} and ${q}.` : `In a ${L} m race, ${p} beats ${q} by ${x} m. Find the ratio of the speeds of ${p} and ${q}.`,
        bn: start ? `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটার এগিয়ে থেকে শুরু করতে দিলে দুজনে একসাথে শেষ করে। ${pb} ও ${G(qb)} গতির অনুপাত কত?` : `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটারে হারায়। ${pb} ও ${G(qb)} গতির অনুপাত কত?`,
        ans, wrong: [rat(L - x, L), rat(L, x), rat(L + x, L), rat(L + x, L - x)],
        steps: [`${p} যখন ${L} m দৌড়ায়, ${q} তখন দৌড়ায় ${L} − ${x} = ${L - x} m`, 'একই সময়ে দূরত্বের অনুপাত = গতির অনুপাত', `${p} : ${q} = ${L} : ${L - x}`, `= ${ans}`],
        trick: '"A beats B by x m" আর "A gives B x m start (dead heat)" — দুটোতেই A : B = L : (L − x)।',
        explain: (() => {
          const g = gcd(L, L - x);
          return EX({
            given: start ? `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটার এগিয়ে থেকে শুরু করতে দেয় (start), তবুও দুজনে একসাথে শেষ করে (dead heat)।` : `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটারে হারায়, মানে ${pb} যখন শেষ-সীমা ছোঁয়, ${qb} তখনও শেষ-সীমা থেকে ${x} মিটার পিছনে।`,
            find: `${pb} ও ${G(qb)} গতির অনুপাত (speed ratio)।`,
            rule: `দুজনে একই সময় ধরে দৌড়ালে যে জোরে দৌড়ায় সে বেশি দূর যায়, তাই একই সময়ে Distance ratio = Speed ratio। ${pb} যতক্ষণে ${L} m যায়, ঠিক ততক্ষণে ${qb} কত m যায় — সেটা বের করলেই অনুপাত পাওয়া যাবে।`,
            steps: [
              start ? `${qb} শুরু করেছে ${x} m এগিয়ে, তাই তাকে দৌড়াতে হয়েছে ${L} − ${x} = ${L - x} m। দুজনে একসাথে শেষ করেছে, মানে একই সময়ে ${pb} ${L} m আর ${qb} ${L - x} m গেছে।` : `${pb} ${L} m শেষ করার মুহূর্তে ${qb} গেছে ${L} − ${x} = ${L - x} m, কারণ সে ${x} m পিছনে ছিল।`,
              `একই সময়ের দূরত্ব, তাই ${pb} : ${qb} = ${L} : ${L - x}।`,
              `${L} আর ${L - x}-এর HCF = ${g}; দুটোকেই ${g} দিয়ে ভাগ করি: ${L} ÷ ${g} = ${L / g}, ${L - x} ÷ ${g} = ${(L - x) / g}।`,
              `সরলতম রূপ = ${ans}।`,
            ],
            ans,
            check: `${pb} যতক্ষণে ${L} m যায়, ${qb} ততক্ষণে ${L} × ${(L - x) / g}/${L / g} = ${L - x} m যায় — ঠিক ${x} m কম, প্রশ্নের সাথে মিলেছে ✓`,
            mistake: `উল্টো লিখে ${rat(L - x, L)} বলা (দ্রুতজনের ভাগ বড় হবেই), বা ${L} : ${x} লেখা — ${x} তো ${G(qb)} দৌড়ানো দূরত্ব নয়, পিছিয়ে থাকা দূরত্ব।`,
          });
        })(),
      });
    },
  },
  {
    id: 'beatdist', lvl: 1, bn: 'সময় থেকে কত মিটারে হারায়',
    gen() {
      let L, tB, d, x;
      do { L = pick(LEN); tB = ri(L / 10, L / 4); d = ri(1, Math.max(2, Math.floor(tB / 8))); x = (L * d) / tB; } while (!clean(x) || x <= 0 || tB - d <= 0);
      const tA = tB - d, [p, q] = pick(NM), pb = NMB[p], qb = NMB[q];
      return mk({
        en: `In a ${L} m race, ${p} finishes in ${tA} seconds and ${q} in ${tB} seconds. By how many metres does ${p} beat ${q}?`,
        bn: `${L} মিটার দৌড়ে ${pb} ${tA} সেকেন্ডে এবং ${qb} ${tB} সেকেন্ডে শেষ করে। ${pb}, ${qb}-কে কত মিটারে হারায়?`,
        ans: x, unit: ' m', wrong: [(L * d) / tA, d * 10, L / tB],
        steps: [`${G(q)} গতি = ${L} ÷ ${tB} = ${f(L / tB)} m/s`, `${p} শেষ করার পরেও ${G(q)} বাকি সময় = ${tB} − ${tA} = ${d} s`, `ওই ${d} সেকেন্ডে ${q} যায় ${f(L / tB)} × ${d}`, `= ${f(x)} মিটার`],
        trick: 'হারানোর দূরত্ব = ধীর জনের গতি × সময়ের পার্থক্য। দ্রুতজনের গতি দিয়ে গুণ করা সাধারণ ভুল। (dead heat-এর start-ও একই সংখ্যা)',
        explain: EX({
          given: `দৌড় ${L} m লম্বা; ${pb} শেষ করে ${tA} সেকেন্ডে, ${qb} শেষ করে ${tB} সেকেন্ডে।`,
          find: `${pb} যখন শেষ-সীমা ছোঁয়, ${qb} তখন শেষ-সীমা থেকে কত মিটার পিছনে।`,
          rule: `${pb} শেষ করার পরেও ${qb}-কে আরও কিছু সময় দৌড়াতে হয়। ওই বাড়তি সময়ে ${qb} যতটা পথ যায়, ঠিক ততটাই সে পিছিয়ে ছিল। তাই Beat (m) = ধীরজনের গতি × সময়ের পার্থক্য, যেখানে Speed = Distance ÷ Time।`,
          steps: [
            `${G(qb)} গতি = ${L} ÷ ${tB} = ${L}/${tB} m/s${clean(L / tB) ? ` = ${f(L / tB)} m/s` : ' (ভগ্নাংশ রেখে দিলে হিসাব নির্ভুল থাকে)'}।`,
            `সময়ের পার্থক্য = ${tB} − ${tA} = ${d} s — ${pb} থেমে যাওয়ার পর ${qb} আরও ${d} s দৌড়ায়।`,
            `ওই ${d} সেকেন্ডে ${qb} যায় ${L}/${tB} × ${d} = ${L * d}/${tB} m।`,
            `${L * d} ÷ ${tB} = ${f(x)} m — এটাই পিছিয়ে থাকা দূরত্ব।`,
          ],
          ans: `${f(x)} m`,
          check: `${tA} সেকেন্ডে ${qb} যায় ${L}/${tB} × ${tA} = ${f(L - x)} m; ${L} − ${f(L - x)} = ${f(x)} m বাকি থাকে ✓`,
          mistake: `${G(pb)} গতি (${L}/${tA}) দিয়ে ${d} গুণ করে ${f((L * d) / tA)} m বলা — ভুল, কারণ শেষ ${d} সেকেন্ডে দৌড়াচ্ছে ধীর ${qb}, ${pb} তো ততক্ষণে থেমে গেছে।`,
          fast: `Beat = L × (tB − tA)/tB = ${L} × ${d}/${tB} = ${f(x)} m।`,
        }),
      });
    },
  },
  {
    id: 'beatratio', lvl: 1, bn: 'গতির অনুপাত থেকে কত সেকেন্ডে হারায়',
    gen() {
      let p, q, k;
      do { p = ri(3, 9); q = ri(2, p - 1); k = ri(2, 15); } while (gcd(p, q) !== 1 || q * k < 10);
      const L = pick(LEN), tA = q * k, d = (p - q) * k, [a, b] = pick(NM), ab = NMB[a], bb = NMB[b];
      return mk({
        en: `The speeds of ${a} and ${b} are in the ratio ${p} : ${q}. In a ${L} m race, ${a} finishes in ${tA} seconds. By how many seconds does ${a} beat ${b}?`,
        bn: `${ab} ও ${G(bb)} গতির অনুপাত ${p} : ${q}। ${L} মিটার দৌড়ে ${ab} ${tA} সেকেন্ডে শেষ করে। ${ab}, ${bb}-কে কত সেকেন্ডে হারায়?`,
        ans: d, unit: ' s', wrong: [(tA * (p - q)) / p, (tA * q) / p, p * k],
        steps: [`গতি ${p} : ${q} → সময় ${q} : ${p}`, `${q} ভাগ = ${tA} s → 1 ভাগ = ${k} s`, `${G(b)} সময় = ${p} × ${k} = ${p * k} s`, `পার্থক্য = ${p * k} − ${tA} = ${d} সেকেন্ড`],
        trick: 'দৌড়ের দৈর্ঘ্য এখানে লাগে না — সময় গতির উল্টো অনুপাতে, পার্থক্য (p − q) ভাগ।',
        explain: EX({
          given: `${ab} ও ${G(bb)} গতির অনুপাত ${p} : ${q}; দৌড় ${L} m; ${ab} শেষ করে ${tA} সেকেন্ডে।`,
          find: `${ab} শেষ করার কত সেকেন্ড পরে ${bb} শেষ করে।`,
          rule: `দুজনেই একই দূরত্ব (${L} m) দৌড়ায়। একই দূরত্বে যে দ্রুত তার কম সময় লাগে, তাই Time ratio = Speed ratio-র উল্টো। যেমন কেউ ${p} m/s আর কেউ ${q} m/s বেগে ${p * q} m গেলে সময় লাগে ${q} s আর ${p} s — উল্টো অনুপাত।`,
          steps: [
            `গতি ${ab} : ${bb} = ${p} : ${q}, তাই সময় ${ab} : ${bb} = ${q} : ${p}।`,
            `${G(ab)} সময় ${q} ভাগ = ${tA} s, তাই 1 ভাগ = ${tA} ÷ ${q} = ${k} s।`,
            `${G(bb)} সময় = ${p} ভাগ = ${p} × ${k} = ${p * k} s।`,
            `পার্থক্য = ${p * k} − ${tA} = ${d} s (সোজা পথে: (${p} − ${q}) ভাগ = ${p - q} × ${k} = ${d} s)।`,
          ],
          ans: `${f(d)} s`,
          check: `গতি = দূরত্ব ÷ সময়, তাই গতির অনুপাত = ${L}/${tA} : ${L}/${p * k} = ${p * k} : ${tA} = ${p} : ${q} ✓`,
          mistake: `সময়কেও ${p} : ${q} ধরে ${tA}-কে ${p} ভাগ ভাবা, তাতে ${f((tA * (p - q)) / p)} s আসে — ভুল, সময় গতির উল্টো অনুপাতে চলে। দৌড়ের দৈর্ঘ্য ${L} m এখানে লাগেই না।`,
        }),
      });
    },
  },
  {
    id: 'gamept', lvl: 1, bn: 'খেলার পয়েন্ট (game of points)',
    gen() {
      const L = pick([50, 60, 80, 90, 100, 120, 150, 200]), [g, gb] = pick(GAME), [p, q] = pick(NM), pb = NMB[p], qb = NMB[q];
      let x, y;
      if (Math.random() < 0.5) {
        do { x = ri(1, 9) * (L / 10); y = ri(2, 9) * (L / 10); } while (x >= L / 2 || y >= L || !clean((y * (L - x)) / L));
        const ans = (y * (L - x)) / L;
        return mk({
          en: `In a game of ${g}, ${p} can give ${q} ${x} points in ${L}. How many points does ${q} score while ${p} scores ${y}?`,
          bn: `${gb} খেলায় ${pb}, ${qb}-কে ${L}-এর মধ্যে ${x} পয়েন্ট দিতে পারে। ${pb} যখন ${y} পয়েন্ট পায়, ${qb} তখন কত পায়?`,
          ans, wrong: [y - x > 0 ? y - x : ans + 5, (y * L) / (L - x), (y * x) / L],
          steps: [`${p} ${L} পেলে ${q} পায় ${L} − ${x} = ${L - x}`, `${p} : ${q} = ${L} : ${L - x}`, `${p} ${y} পেলে ${q} = ${y} × ${L - x}/${L}`, `= ${f(ans)} পয়েন্ট`],
          trick: `সরাসরি ${y} − ${x} বিয়োগ করা ভুল — "${x} points in ${L}" একটা অনুপাত, পুরো খেলার জন্য।`,
          explain: EX({
            given: `${gb} খেলায় ${pb}, ${qb}-কে ${L}-এর মধ্যে ${x} পয়েন্ট দেয়: মানে ${pb} যখন ${L} পয়েন্ট করে, ${qb} তখন করে ${L} − ${x} = ${L - x}। এখন ${pb} করেছে ${y} পয়েন্ট।`,
            find: `${pb} ${y} পয়েন্ট পেলে ${qb} কত পয়েন্ট পায়।`,
            rule: `খেলার পয়েন্ট দৌড়ের মিটারের মতো: একই সময়ে দুজনের পয়েন্টের অনুপাত সবসময় এক থাকে। তাই ${pb} : ${qb} = ${L} : ${L - x}, আর এই অনুপাত দিয়ে যেকোনো স্কোরে হিসাব করা যায় (Unitary method)।`,
            steps: [
              `${pb} ${L} পেলে ${qb} পায় ${L - x}, তাই ${pb} : ${qb} = ${L} : ${L - x}।`,
              `${pb} 1 পয়েন্ট পেলে ${qb} পায় ${L - x}/${L} পয়েন্ট।`,
              `${pb} ${y} পেলে ${qb} পায় ${y} × ${L - x}/${L} = ${y * (L - x)}/${L}।`,
              `${y * (L - x)} ÷ ${L} = ${f(ans)} পয়েন্ট।`,
            ],
            ans: f(ans),
            check: `অনুপাত মেলাই: ${f(ans)} × ${L} = ${f(ans * L)} আর ${y} × ${L - x} = ${y * (L - x)} — সমান, তাই ${y} : ${f(ans)} = ${L} : ${L - x} ✓`,
            mistake: `${y} − ${x} = ${y - x} বলা — ভুল, কারণ "${x} points in ${L}" পুরো ${L}-এর খেলার হিসাব; ${pb} মাত্র ${y} পেলে ${qb} পিছিয়ে থাকে কম: ${y} × ${x}/${L} = ${f(y - ans)} পয়েন্ট।`,
          }),
        });
      }
      let M;
      do { x = ri(1, 9) * (L / 10); M = pick([50, 60, 80, 90, 100, 120, 150, 200]); } while (x >= L / 2 || M === L || !clean((M * x) / L));
      return mk({
        en: `In a game of ${g}, ${p} can give ${q} ${x} points in a game of ${L}. How many points can ${p} give ${q} in a game of ${M}?`,
        bn: `${gb} খেলায় ${pb}, ${qb}-কে ${L} পয়েন্টের খেলায় ${x} পয়েন্ট দিতে পারে। ${M} পয়েন্টের খেলায় কত পয়েন্ট দিতে পারবে?`,
        ans: (M * x) / L, wrong: [x, (M * x) / (L - x), Math.abs(M - L) + x],
        steps: [`${p} ${L} পেলে ${q} পায় ${L - x}`, `${p} ${M} পেলে ${q} = ${M} × ${L - x}/${L} = ${f((M * (L - x)) / L)}`, `${p} দিতে পারে = ${M} − ${f((M * (L - x)) / L)}`, `= ${f((M * x) / L)} পয়েন্ট`],
        trick: 'দেওয়া পয়েন্ট খেলার দৈর্ঘ্যের সমানুপাতে বদলায়: নতুন = x × M/L।',
        explain: EX({
          given: `${L} পয়েন্টের খেলায় ${pb}, ${qb}-কে ${x} পয়েন্ট দেয়: ${pb} ${L} পেলে ${qb} পায় ${L} − ${x} = ${L - x}। নতুন খেলাটা ${M} পয়েন্টের।`,
          find: `${M} পয়েন্টের খেলায় ${pb}, ${qb}-কে কত পয়েন্ট দিতে পারে, মানে ${pb} ${M} পেলে ${qb} কত কম পায়।`,
          rule: `দুজনের পয়েন্টের অনুপাত ${L} : ${L - x} সব খেলায় একই থাকে। ${pb} ${M} পেলে ${qb} কত পায় বের করে ${M} থেকে বাদ দিলেই "কত পয়েন্ট দেয়" পাওয়া যাবে। ছোট খেলায় দেওয়া পয়েন্ট কম, বড় খেলায় বেশি — সমানুপাতে।`,
          steps: [
            `${pb} : ${qb} = ${L} : ${L - x}।`,
            `${pb} ${M} পেলে ${qb} পায় ${M} × ${L - x}/${L} = ${M * (L - x)}/${L} = ${f((M * (L - x)) / L)}।`,
            `${pb} দিতে পারে = ${M} − ${f((M * (L - x)) / L)} = ${f((M * x) / L)} পয়েন্ট।`,
            `সোজা পথেও একই: ${x} × ${M}/${L} = ${M * x}/${L} = ${f((M * x) / L)}।`,
          ],
          ans: f((M * x) / L),
          check: `${M} × ${L - x} = ${M * (L - x)} আর ${f((M * (L - x)) / L)} × ${L} = ${f(M * (L - x))} — সমান, তাই নতুন খেলাতেও অনুপাত ${L} : ${L - x} ✓`,
          mistake: `খেলা বদলালেও ${x} পয়েন্টই দেয় ভাবা — ভুল, ${M} পয়েন্টের খেলায় দেওয়া পয়েন্ট ${M}/${L} গুণ হয়।`,
        }),
      });
    },
  },
  {
    id: 'circmeet', lvl: 1, bn: 'বৃত্তাকার পথে প্রথম দেখা',
    gen() {
      let a, b, opp, rel, t, C;
      do { a = ri(2, 9); b = ri(2, 9); opp = Math.random() < 0.5; rel = opp ? a + b : Math.abs(a - b); t = ri(2, 40) * 5; C = rel * t; } while (a === b || C < 200 || C > 2000);
      const [p, q] = pick(NM);
      return mk({
        en: `${p} and ${q} start together from the same point on a circular track of ${C} m and run in ${opp ? 'opposite directions' : 'the same direction'} at ${a} m/s and ${b} m/s. After how many seconds will they meet for the first time?`,
        bn: `${C} মিটার বৃত্তাকার পথে ${NMB[p]} ও ${NMB[q]} একই বিন্দু থেকে ${opp ? 'বিপরীত দিকে' : 'একই দিকে'} ${a} m/s ও ${b} m/s বেগে দৌড় শুরু করে। কত সেকেন্ড পরে প্রথম দেখা হবে?`,
        ans: t, unit: ' s', wrong: [C / (opp ? Math.abs(a - b) : a + b), C / Math.max(a, b), C / Math.min(a, b)],
        steps: [opp ? `বিপরীত দিকে relative speed = ${a} + ${b} = ${rel} m/s` : `একই দিকে relative speed = ${Math.max(a, b)} − ${Math.min(a, b)} = ${rel} m/s`, opp ? 'দুজনে মিলে এক পাক (C মিটার) শেষ করলে দেখা হয়' : 'দ্রুতজন ধীরজনের চেয়ে ঠিক এক পাক বেশি দৌড়ালে দেখা হয়', `সময় = ${C} ÷ ${rel}`, `= ${t} সেকেন্ড`],
        trick: 'প্রথম দেখা = পরিধি ÷ relative speed। বিপরীতে যোগ, একই দিকে বিয়োগ।',
        explain: (() => {
          const pb = NMB[p], qb = NMB[q], hi = Math.max(a, b), lo = Math.min(a, b);
          return EX({
            given: `বৃত্তাকার পথের পরিধি ${C} m; ${pb} ${a} m/s আর ${qb} ${b} m/s বেগে একই বিন্দু থেকে ${opp ? 'বিপরীত দিকে' : 'একই দিকে'} দৌড় শুরু করে।`,
            find: 'প্রথমবার দেখা হতে কত সেকেন্ড লাগবে।',
            rule: opp ? `বিপরীত দিকে দৌড়ালে দুজনে একে অপরের দিকে এগোয়, তাই প্রতি সেকেন্ডে তাদের মাঝের ফাঁক কমে ${a} + ${b} m (relative speed = যোগফল)। দুজনে মিলে পুরো এক পাক (${C} m) ঢেকে ফেললেই মুখোমুখি দেখা। Formula: Time = C ÷ (a + b)।` : `একই দিকে দৌড়ালে দ্রুতজন প্রতি সেকেন্ডে ধীরজনের চেয়ে ${hi} − ${lo} m বেশি এগোয় (relative speed = বিয়োগফল)। দ্রুতজন যখন ঠিক এক পাক (${C} m) বেশি দৌড়ায়, তখনই পিছন থেকে ধীরজনকে ধরে ফেলে। Formula: Time = C ÷ (a − b)।`,
            steps: [
              opp ? `relative speed = ${a} + ${b} = ${rel} m/s।` : `relative speed = ${hi} − ${lo} = ${rel} m/s।`,
              `দেখা হতে আপেক্ষিক দূরত্ব ঢাকতে হবে ঠিক এক পাক = ${C} m।`,
              `সময় = দূরত্ব ÷ গতি = ${C} ÷ ${rel} = ${t} s।`,
            ],
            ans: `${t} s`,
            check: opp ? `${t} s-এ ${pb} যায় ${a} × ${t} = ${a * t} m, ${qb} যায় ${b} × ${t} = ${b * t} m; মোট ${a * t} + ${b * t} = ${C} m, ঠিক এক পাক ✓` : `${t} s-এ দ্রুতজন যায় ${hi} × ${t} = ${hi * t} m, ধীরজন ${lo} × ${t} = ${lo * t} m; পার্থক্য ${hi * t} − ${lo * t} = ${C} m, ঠিক এক পাক ✓`,
            mistake: opp ? `বিপরীত দিকেও গতি বিয়োগ করে ${C} ÷ ${Math.abs(a - b)} = ${f(C / Math.abs(a - b))} s বলা — ভুল, মুখোমুখি এলে ফাঁক কমে দুজনের গতির যোগফলে।` : `একই দিকে গতি যোগ করে ${C} ÷ ${a + b} = ${f(C / (a + b))} s বলা — ভুল, একই দিকে চললে ফাঁক তৈরি হয় শুধু গতির পার্থক্যে।`,
          });
        })(),
      });
    },
  },
  {
    id: 'beattime', lvl: 2, bn: 'মিটার ও সেকেন্ড দুটোতেই হারানো',
    gen() {
      let L, vB, t, x, tB;
      do { L = pick(LEN); vB = pick([4, 5, 6, 8, 10]); t = ri(2, 12); x = vB * t; tB = L / vB; } while (!Number.isInteger(tB) || x >= L / 4);
      const tA = tB - t, [p, q] = pick(NM), pb = NMB[p], qb = NMB[q], askB = Math.random() < 0.3;
      return mk({
        en: `In a ${L} m race, ${p} beats ${q} by ${x} m or ${t} seconds. Find the time taken by ${askB ? q : p} to complete the race.`,
        bn: `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটার বা ${t} সেকেন্ডে হারায়। দৌড় শেষ করতে ${G(askB ? qb : pb)} কত সময় লাগে?`,
        ans: askB ? tB : tA, unit: ' s', wrong: askB ? [tA, tB + t, (L * t) / (L - x)] : [tB, tB + t, (L * t) / (L - x)],
        steps: [`${q} ${x} m যায় ${t} সেকেন্ডে → ${G(q)} গতি = ${x} ÷ ${t} = ${vB} m/s`, `${G(q)} পুরো সময় = ${L} ÷ ${vB} = ${tB} s`, askB ? `উত্তর = ${tB} s` : `${G(p)} সময় = ${tB} − ${t}`, askB ? `(${G(p)} সময় হতো ${tA} s)` : `= ${tA} সেকেন্ড`],
        trick: '"x মিটার বা t সেকেন্ড" — দুটোই ধীরজনের (B-র) কথা: B x মিটার দৌড়াতে t সেকেন্ড নেয়।',
      });
    },
  },
  {
    id: 'beatsec', lvl: 2, bn: 'মিটারে হারানো থেকে সেকেন্ডে হারানো',
    gen() {
      let L, x, tA, d;
      do { L = pick(LEN); x = ri(1, 10) * (L / 50); tA = ri(L / 10, L / 4); d = (x * tA) / (L - x); } while (!clean(d) || x >= L / 4 || d < 1);
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q], askT = Math.random() < 0.4;
      return mk({
        en: `In a ${L} m race, ${p} beats ${q} by ${x} m. If ${p} takes ${tA} seconds to finish, ${askT ? `how long does ${q} take to finish` : `by how many seconds does ${p} beat ${q}`}?`,
        bn: `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটারে হারায়। ${G(pb)} শেষ করতে ${tA} সেকেন্ড লাগলে ${askT ? `${G(qb)} কত সময় লাগে` : `${pb}, ${qb}-কে কত সেকেন্ডে হারায়`}?`,
        ans: askT ? tA + d : d, unit: ' s', wrong: askT ? [(tA * (L - x)) / L, tA + (x * tA) / L, tA + d + 1] : [(x * tA) / L, x / (L / tA), d + 2],
        steps: [`${tA} সেকেন্ডে ${q} যায় ${L} − ${x} = ${L - x} m → ${G(q)} গতি = ${L - x}/${tA} m/s`, `বাকি ${x} m যেতে ${G(q)} লাগে ${x} × ${tA}/${L - x}`, `= ${f(d)} সেকেন্ড`, askT ? `${G(q)} মোট সময় = ${tA} + ${f(d)} = ${f(tA + d)} s` : `উত্তর = ${f(d)} সেকেন্ড`],
        trick: `বাকি পথটা ধীরজন নিজের গতিতে দৌড়ায় — ${x}/(A-র গতি) নয়, ${x}/(B-র গতি)।`,
      });
    },
  },
  {
    id: 'chain', lvl: 2, bn: 'A–B ও A–C থেকে B–C',
    gen() {
      let L, a, b, y, game;
      do {
        game = Math.random() < 0.4; L = game ? pick([40, 60, 80, 100, 120, 160, 200]) : pick([100, 200, 400, 500, 1000]);
        a = ri(1, 8) * (L / 20); b = a + ri(1, 6) * (L / 20); y = L - (L * (L - b)) / (L - a);
      } while (b >= L / 2 || !clean(y));
      const [X, Y, Z] = pick([['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z']]);
      const u = game ? 'points' : 'm', ub = game ? 'পয়েন্ট' : 'মিটার', beat = !game && Math.random() < 0.5;
      return mk({
        en: game ? `In a game of ${L} points, ${X} can give ${Y} ${a} points and ${Z} ${b} points. How many points can ${Y} give ${Z} in a game of ${L}?` : beat ? `In a ${L} m race, ${X} beats ${Y} by ${a} m and beats ${Z} by ${b} m. By how many metres will ${Y} beat ${Z} in a ${L} m race?` : `In a ${L} m race, ${X} can give ${Y} a start of ${a} m and ${Z} a start of ${b} m. How much start can ${Y} give ${Z} in a ${L} m race?`,
        bn: game ? `${L} পয়েন্টের খেলায় ${X}, ${Y}-কে ${a} পয়েন্ট এবং ${Z}-কে ${b} পয়েন্ট দিতে পারে। ${L} পয়েন্টের খেলায় ${Y}, ${Z}-কে কত পয়েন্ট দিতে পারে?` : beat ? `${L} মিটার দৌড়ে ${X}, ${Y}-কে ${a} মিটারে এবং ${Z}-কে ${b} মিটারে হারায়। ${L} মিটার দৌড়ে ${Y}, ${Z}-কে কত মিটারে হারাবে?` : `${L} মিটার দৌড়ে ${X}, ${Y}-কে ${a} মিটার এবং ${Z}-কে ${b} মিটার এগিয়ে শুরু করতে দিতে পারে। ${L} মিটার দৌড়ে ${Y}, ${Z}-কে কত মিটার এগিয়ে দিতে পারে?`,
        ans: y, unit: ` ${u}`, wrong: [b - a, b + a, (L * (b - a)) / (L - b)],
        steps: [`${X} : ${Y} : ${Z} = ${L} : ${L - a} : ${L - b}`, `${Y} যখন ${L - a}, ${Z} তখন ${L - b}; ${Y} ${L} হলে ${Z} = ${L} × ${L - b}/${L - a} = ${f(L - y)}`, `${Y}, ${Z}-কে ${beat ? 'হারায়' : 'দিতে পারে'} = ${L} − ${f(L - y)}`, `= ${f(y)} ${ub}`],
        trick: `${b} − ${a} = ${b - a} সরাসরি বিয়োগ করলে ভুল — ${Y}-র দৌড় ${L - a} থেকে ${L}-এ বাড়ানোর অনুপাত লাগে।`,
      });
    },
  },
  {
    id: 'deadheat', lvl: 2, bn: 'Dead heat-এর জন্য start',
    gen() {
      const [p, q] = pick([[5, 3], [4, 3], [3, 2], [5, 4], [7, 4], [7, 5], [8, 5], [6, 5], [5, 2], [9, 7], [8, 7]]), L = p * ri(2, 20) * 10, x = (L * (p - q)) / p;
      const pct = { '5,4': 25, '4,3': 33.33, '3,2': 50, '6,5': 20, '9,7': null, '8,7': null }[`${p},${q}`], usePct = pct === 25 || pct === 50 || pct === 20 ? Math.random() < 0.4 : false;
      return mk({
        en: usePct ? `A runs ${pct}% faster than B. How much start should A give B in a ${L} m race so that the race ends in a dead heat?` : `A can run ${p}/${q} times as fast as B. How much start should A give B in a ${L} m race so that the race ends in a dead heat?`,
        bn: usePct ? `A, B-র চেয়ে ${pct}% দ্রুত দৌড়ায়। ${L} মিটার দৌড়ে দুজনকে একসাথে শেষ করাতে (dead heat) A, B-কে কত মিটার এগিয়ে দেবে?` : `A, B-র ${p}/${q} গুণ দ্রুত দৌড়াতে পারে। ${L} মিটার দৌড়ে দুজনকে একসাথে শেষ করাতে (dead heat) A, B-কে কত মিটার এগিয়ে দেবে?`,
        ans: x, unit: ' m', wrong: [(L * (p - q)) / q, (L * q) / p, L / p],
        steps: [`গতির অনুপাত A : B = ${p} : ${q}${usePct ? ` (${pct}% দ্রুত = ${p}/${q} গুণ)` : ''}`, `A ${L} m দৌড়ালে B = ${L} × ${q}/${p} = ${(L * q) / p} m`, `start = ${L} − ${(L * q) / p}`, `= ${f(x)} মিটার`],
        trick: `start = L × (p − q)/p। ভাগ হবে দ্রুতজনের অংশ (${p}) দিয়ে, ${q} দিয়ে নয়${usePct ? ` — ${pct}% দ্রুত হলেও start ${pct}% নয়` : ''}।`,
      });
    },
  },
  {
    id: 'startbeat', lvl: 2, bn: 'start দিয়েও হারায়',
    gen() {
      let L, x, y, M, z;
      do { L = pick(LEN); x = ri(1, 6) * (L / 50); y = ri(1, 6) * (L / 50); M = pick(LEN); z = (M * (x + y)) / L; } while (x + y >= L / 3 || !clean(z));
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q];
      if (Math.random() < 0.4) {
        const ans = rat(L, L - x - y);
        return mkS({
          en: `In a ${L} m race, ${p} gives ${q} a start of ${x} m and still beats ${q} by ${y} m. Find the ratio of the speeds of ${p} and ${q}.`,
          bn: `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটার এগিয়ে দিয়েও ${y} মিটারে হারায়। ${pb} ও ${G(qb)} গতির অনুপাত কত?`,
          ans, wrong: [rat(L, L - x), rat(L, L - y), rat(L - x, L - y > L - x ? L - y : L - x - y), rat(L - x - y, L), rat(L + x, L - y)],
          steps: [`${q} শুরু করে ${x} m এগিয়ে, শেষে ${y} m পিছিয়ে`, `${p} ${L} m দৌড়ায়, ${q} দৌড়ায় ${L} − ${x} − ${y} = ${L - x - y} m`, `${p} : ${q} = ${L} : ${L - x - y}`, `= ${ans}`],
          trick: 'start আর হারানোর মিটার দুটোই B-র দৌড় থেকে বাদ যায়: B = L − x − y।',
        });
      }
      return mk({
        en: `In a ${L} m race, ${p} gives ${q} a start of ${x} m and still beats ${q} by ${y} m. By how many metres would ${p} beat ${q} in a ${M} m race without any start?`,
        bn: `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটার এগিয়ে দিয়েও ${y} মিটারে হারায়। কোনো start ছাড়া ${M} মিটার দৌড়ে ${pb}, ${qb}-কে কত মিটারে হারাবে?`,
        ans: z, unit: ' m', wrong: [x + y, (M * y) / L, (M * x) / L].map((v) => (v === z ? z + 10 : v)),
        steps: [`${p} ${L} m গেলে ${q} যায় ${L - x - y} m → ${p} : ${q} = ${L} : ${L - x - y}`, `${p} ${M} m গেলে ${q} = ${M} × ${L - x - y}/${L} = ${f(M - z)} m`, `হারায় = ${M} − ${f(M - z)}`, `= ${f(z)} মিটার`],
        trick: `${L} m দৌড়ে মোট এগিয়ে থাকা (${x} + ${y}) m; ${M} m দৌড়ে তা ${M}/${L} গুণ।`,
      });
    },
  },
  {
    id: 'bspeed', lvl: 2, bn: 'A-র গতি জানা: B-র সময়',
    gen() {
      let L, k, v, tA, x, tB;
      do { L = pick([100, 200, 300, 400, 500, 800, 1000, 1500]); k = ri(2, 12); v = 9 * k; tA = L / (2.5 * k); x = ri(1, 10) * (L / 50); tB = (tA * L) / (L - x); } while (!clean(tA) || !clean(tB) || x >= L / 4 || tA < 10);
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q];
      if (Math.random() < 0.4) return mk({
        en: `${p} runs at ${v} km/h and beats ${q} by ${x} m in a ${L} m race. Find ${G(q).replace(/-(র|এর)$/, "'s")} speed in km/h.`,
        bn: `${pb} ${v} কিমি/ঘণ্টা বেগে দৌড়ায় এবং ${L} মিটার দৌড়ে ${qb}-কে ${x} মিটারে হারায়। ${G(qb)} গতি কত কিমি/ঘণ্টা?`,
        ans: (v * (L - x)) / L, unit: ' km/h', wrong: [(v * L) / (L - x), (v * L) / (L + x), (v * x) / L],
        steps: ['একই সময়ে দূরত্বের অনুপাত = গতির অনুপাত', `${p} ${L} m গেলে ${q} যায় ${L - x} m`, `${G(q)} গতি = ${v} × ${L - x}/${L}`, `= ${f((v * (L - x)) / L)} km/h`],
        trick: 'km/h-এ উত্তর চাইলে m/s-এ যাওয়ার দরকারই নেই — সরাসরি অনুপাত।',
      });
      return mk({
        en: `${p} runs at ${v} km/h and beats ${q} by ${x} m in a ${L} m race. How many seconds does ${q} take to complete the race?`,
        bn: `${pb} ${v} কিমি/ঘণ্টা বেগে দৌড়ায় এবং ${L} মিটার দৌড়ে ${qb}-কে ${x} মিটারে হারায়। দৌড় শেষ করতে ${G(qb)} কত সেকেন্ড লাগে?`,
        ans: tB, unit: ' s', wrong: [tA, (tA * (L - x)) / L, tA + x / (2.5 * k)],
        steps: [`${G(p)} গতি = ${v} × 5/18 = ${f(2.5 * k)} m/s → ${G(p)} সময় = ${L} ÷ ${f(2.5 * k)} = ${f(tA)} s`, `${f(tA)} সেকেন্ডে ${q} যায় ${L - x} m`, `${G(q)} সময় = ${f(tA)} × ${L}/${L - x}`, `= ${f(tB)} সেকেন্ড`],
        trick: 'B-র সময় = A-র সময় × L/(L − x) — কারণ একই সময়ে B কম দূরত্ব যায়।',
      });
    },
  },
  {
    id: 'circstart', lvl: 2, bn: 'শুরুর বিন্দুতে আবার কখন',
    gen() {
      let n, ts, L;
      do { n = pick([2, 3]); ts = Array.from({ length: n }, () => ri(4, 30) * 2); L = ts.reduce(lcm); } while (new Set(ts).size !== n || L > 3600 || L === Math.max(...ts));
      const names = ['A', 'B', 'C'].slice(0, n), list = ts.map((t, i) => `${names[i]} in ${t} s`).join(', '), listB = ts.map((t, i) => `${names[i]} ${t} সেকেন্ডে`).join(', ');
      const sum = ts.reduce((s, t) => s + t, 0), prod = ts.reduce((s, t) => s * t, 1);
      return mk({
        en: `On a circular track, ${n === 2 ? 'two' : 'three'} runners complete one round: ${list}. If they start together from the same point in the same direction, after how many seconds will ${n === 2 ? 'both' : 'all three'} meet again at the starting point?`,
        bn: `একটি বৃত্তাকার পথে ${n === 2 ? 'দুজন' : 'তিনজন'} দৌড়বিদ এক পাক শেষ করে: ${listB}। একসাথে একই বিন্দু থেকে শুরু করলে কত সেকেন্ড পরে সবাই আবার শুরুর বিন্দুতে মিলবে?`,
        ans: L, unit: ' s', wrong: [prod <= 100000 ? prod : L * 2, sum, Math.max(...ts) * n],
        steps: [`প্রত্যেকে শুরুর বিন্দুতে ফেরে নিজের সময়ের গুণিতকে: ${ts.join(', ')}-এর গুণিতকে`, 'সবাই একসাথে ফিরবে এদের LCM সময়ে', `LCM(${ts.join(', ')})`, `= ${L} সেকেন্ড`],
        trick: 'শুরুর বিন্দুতে মিলন = এক পাকের সময়গুলোর LCM; যেকোনো জায়গায় প্রথম মিলন = পরিধি ÷ relative speed।',
      });
    },
  },
  {
    id: 'circspeed', lvl: 2, bn: 'মিলনের সময় থেকে দুজনের গতি',
    gen() {
      let a, b, C;
      do { a = ri(3, 12); b = ri(2, a - 1); C = lcm(a + b, a - b) * ri(1, 6) * pick([1, 2, 5]); } while (C < 200 || C > 2400 || C / (a - b) > 1200);
      const t1 = C / (a + b), t2 = C / (a - b), askF = Math.random() < 0.6, [p, q] = pick(NM);
      return mk({
        en: `${p} and ${q} run on a circular track of length ${C} m, starting together from the same point. Running in opposite directions they meet every ${t1} seconds, and running in the same direction they meet every ${t2} seconds. Find the speed of the ${askF ? 'faster' : 'slower'} runner.`,
        bn: `${C} মিটার দৈর্ঘ্যের বৃত্তাকার পথে ${NMB[p]} ও ${NMB[q]} একই বিন্দু থেকে দৌড়ায়। বিপরীত দিকে দৌড়ালে প্রতি ${t1} সেকেন্ডে, আর একই দিকে দৌড়ালে প্রতি ${t2} সেকেন্ডে তাদের দেখা হয়। ${askF ? 'দ্রুততর' : 'ধীরতর'} জনের গতি কত?`,
        ans: askF ? a : b, unit: ' m/s', wrong: [a + b, a - b === (askF ? a : b) ? a + b + 1 : a - b, askF ? b : a],
        steps: [`বিপরীত দিকে: a + b = ${C} ÷ ${t1} = ${a + b} m/s`, `একই দিকে: a − b = ${C} ÷ ${t2} = ${a - b} m/s`, askF ? `a = (${a + b} + ${a - b})/2` : `b = (${a + b} − ${a - b})/2`, `= ${askF ? a : b} m/s`],
        trick: 'নৌকা-স্রোতের মতো: যোগফল ও বিয়োগফল জানা — যোগ করে 2 দিয়ে ভাগ = দ্রুত, বিয়োগ করে 2 দিয়ে ভাগ = ধীর।',
      });
    },
  },
  {
    id: 'abc', lvl: 3, bn: 'A–B ও B–C থেকে A–C',
    gen() {
      let L, x, y, z;
      do { L = pick([100, 200, 400, 500, 1000]); x = ri(1, 10) * (L / 50); y = ri(1, 10) * (L / 50); z = x + y - (x * y) / L; } while (!clean(z) || x === y);
      const start = Math.random() < 0.4;
      return mk({
        en: start ? `In a ${L} m race, A can give B a start of ${x} m, and B can give C a start of ${y} m. How much start can A give C in a ${L} m race?` : `In a ${L} m race, A beats B by ${x} m and B beats C by ${y} m. By how many metres does A beat C?`,
        bn: start ? `${L} মিটার দৌড়ে A, B-কে ${x} মিটার এবং B, C-কে ${y} মিটার এগিয়ে দিতে পারে। ${L} মিটার দৌড়ে A, C-কে কত মিটার এগিয়ে দিতে পারে?` : `${L} মিটার দৌড়ে A, B-কে ${x} মিটারে এবং B, C-কে ${y} মিটারে হারায়। A, C-কে কত মিটারে হারাবে?`,
        ans: z, unit: ' m', wrong: [x + y, x + y + (x * y) / L, Math.abs(x - y)],
        steps: [`A ${L} m গেলে B যায় ${L - x} m`, `B ${L} m গেলে C যায় ${L - y} m; তাই B ${L - x} m গেলে C = ${L - x} × ${L - y}/${L} = ${f(L - z)} m`, `A, C-কে ${start ? 'দিতে পারে' : 'হারায়'} ${L} − ${f(L - z)}`, `= ${f(z)} মিটার`],
        trick: `সংক্ষেপে: x + y − xy/L = ${x} + ${y} − ${f((x * y) / L)}। শুধু যোগ (${x + y}) করলে ভুল।`,
      });
    },
  },
  {
    id: 'chain2', lvl: 3, bn: 'ভিন্ন দৈর্ঘ্যের খেলা/দৌড় থেকে B–C',
    gen() {
      let L1, x, L2, y, L3, rB, rC, z, game;
      do {
        game = Math.random() < 0.5;
        const S = game ? [50, 60, 75, 80, 90, 100, 120] : [100, 200, 400, 500, 1000];
        L1 = pick(S); L2 = pick(S); L3 = pick(S); x = ri(1, 8) * (L1 / 20); y = ri(1, 8) * (L2 / 20);
        rB = (L1 - x) / L1; rC = (L2 - y) / L2; z = L3 * (1 - rC / rB);
      } while (L1 === L2 || rC >= rB || !clean(z) || !clean(x) || !clean(y) || z < 1);
      const [g, gb] = pick(GAME), u = game ? 'points' : 'm', ub = game ? 'পয়েন্ট' : 'মিটার';
      return mk({
        en: game ? `In a game of ${g}, A can give B ${f(x)} points in ${L1}, and A can give C ${f(y)} points in ${L2}. How many points can B give C in a game of ${L3}?` : `A can beat B by ${f(x)} m in a ${L1} m race and A can beat C by ${f(y)} m in a ${L2} m race. By how many metres can B beat C in a ${L3} m race?`,
        bn: game ? `${gb} খেলায় A, B-কে ${L1}-এর মধ্যে ${f(x)} পয়েন্ট এবং C-কে ${L2}-এর মধ্যে ${f(y)} পয়েন্ট দিতে পারে। ${L3} পয়েন্টের খেলায় B, C-কে কত পয়েন্ট দিতে পারে?` : `A, ${L1} মিটার দৌড়ে B-কে ${f(x)} মিটারে এবং ${L2} মিটার দৌড়ে C-কে ${f(y)} মিটারে হারায়। ${L3} মিটার দৌড়ে B, C-কে কত মিটারে হারাবে?`,
        ans: z, unit: ` ${u}`, wrong: [Math.abs((y * L3) / L2 - (x * L3) / L1), Math.abs(y - x) || z + 5, z * 2],
        steps: [`A : B = ${L1} : ${f(L1 - x)} → B = ${f(rB)} × A`, `A : C = ${L2} : ${f(L2 - y)} → C = ${f(rC)} × A`, `B ${L3} পেলে C = ${L3} × ${f(L2 - y)}/${L2} × ${L1}/${f(L1 - x)} = ${f(L3 - z)}`, `B দিতে পারে = ${L3} − ${f(L3 - z)} = ${f(z)} ${ub}`],
        trick: 'দৈর্ঘ্য আলাদা হলে আগে প্রত্যেকের A-র সাপেক্ষে অনুপাত (ভগ্নাংশ) বের করো, তারপর ভাগ করে B : C।',
      });
    },
  },
  {
    id: 'points', lvl: 3, bn: 'বৃত্তাকার পথে কয়টি ভিন্ন মিলনবিন্দু',
    gen() {
      let a, b;
      do { a = ri(2, 9); b = ri(1, a - 1); } while (gcd(a, b) !== 1);
      const k = pick([2, 3, 4, 5, 6]), opp = Math.random() < 0.5, ans = opp ? a + b : a - b, v1 = a * k, v2 = b * k;
      const [w, wb] = pick([['Two cyclists', 'দুজন সাইকেল আরোহী'], ['Two runners', 'দুজন দৌড়বিদ'], ['Two cars', 'দুটি গাড়ি']]);
      return mk({
        en: `${w} start together from the same point on a circular track at ${v1} km/h and ${v2} km/h, moving in ${opp ? 'opposite directions' : 'the same direction'}. At how many distinct points on the track will they meet?`,
        bn: `${wb} একটি বৃত্তাকার পথে একই বিন্দু থেকে ${opp ? 'বিপরীত দিকে' : 'একই দিকে'} ${v1} কিমি/ঘণ্টা ও ${v2} কিমি/ঘণ্টা বেগে চলা শুরু করে। পথে কয়টি ভিন্ন বিন্দুতে তাদের দেখা হবে?`,
        ans, wrong: [opp ? a - b : a + b, opp ? v1 + v2 : v1 - v2, a * b, a],
        steps: [`গতির অনুপাত = ${v1} : ${v2} = ${a} : ${b} (সরলতম রূপ)`, opp ? 'বিপরীত দিকে ভিন্ন মিলনবিন্দু = a + b' : 'একই দিকে ভিন্ন মিলনবিন্দু = a − b', opp ? `= ${a} + ${b}` : `= ${a} − ${b}`, `= ${ans}টি বিন্দু`],
        trick: 'আগে অনুপাতকে সরলতম রূপে আনো — না আনলে বড় ভুল সংখ্যা আসে।',
      });
    },
  },
  {
    id: 'circnth', lvl: 3, bn: 'n-তম মিলন / নির্দিষ্ট সময়ে কতবার দেখা',
    gen() {
      let a, b, opp, rel, C, t0;
      do { a = ri(2, 10); b = ri(2, 10); opp = Math.random() < 0.5; rel = opp ? a + b : Math.abs(a - b); C = pick([200, 240, 300, 360, 400, 450, 480, 500, 600, 720, 800, 900, 1000, 1200]); t0 = C / rel; } while (a === b || !clean(t0) || t0 > 600);
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q], dir = opp ? 'opposite directions' : 'the same direction', dirb = opp ? 'বিপরীত দিকে' : 'একই দিকে';
      if (Math.random() < 0.5) {
        const n = ri(2, 6), ord = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n], ordb = ['', 'প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ'][n];
        return mk({
          en: `${p} and ${q} start running together from the same point on a ${C} m circular track in ${dir} at ${a} m/s and ${b} m/s. After how many seconds will they meet for the ${ord} time?`,
          bn: `${C} মিটার বৃত্তাকার পথে ${pb} ও ${qb} একই বিন্দু থেকে ${dirb} ${a} m/s ও ${b} m/s বেগে দৌড় শুরু করে। কত সেকেন্ড পরে তাদের ${ordb}বার দেখা হবে?`,
          ans: n * t0, unit: ' s', wrong: [t0, (n - 1) * t0, (n * C) / (opp ? Math.abs(a - b) : a + b)],
          steps: [`relative speed = ${opp ? `${a} + ${b}` : `${Math.max(a, b)} − ${Math.min(a, b)}`} = ${rel} m/s`, `প্রতি মিলনের মাঝে সময় = ${C} ÷ ${rel} = ${f(t0)} s`, `${ordb}বার দেখা = ${n} × ${f(t0)}`, `= ${f(n * t0)} সেকেন্ড`],
          trick: 'প্রতিটি মিলনের পর আবার ঠিক এক পাকের আপেক্ষিক দূরত্ব — n-তম মিলন = n × C/relative speed।',
        });
      }
      const n = ri(3, 12), T = Math.round((n + pick([0.2, 0.4, 0.5, 0.6, 0.8])) * t0);
      const cnt = Math.floor(T / t0);
      return mk({
        en: `${p} and ${q} start running together from the same point on a ${C} m circular track in ${dir} at ${a} m/s and ${b} m/s. How many times will they meet in the first ${T} seconds (not counting the start)?`,
        bn: `${C} মিটার বৃত্তাকার পথে ${pb} ও ${qb} একই বিন্দু থেকে ${dirb} ${a} m/s ও ${b} m/s বেগে দৌড় শুরু করে। প্রথম ${T} সেকেন্ডে (শুরুটা বাদে) কতবার দেখা হবে?`,
        ans: cnt, wrong: [cnt + 1, cnt - 1, Math.floor((T * (opp ? Math.abs(a - b) : a + b)) / C) || cnt + 2],
        steps: [`relative speed = ${rel} m/s`, `${T} সেকেন্ডে আপেক্ষিক দূরত্ব = ${rel} × ${T} = ${rel * T} m`, `পূর্ণ পাক = ${rel * T} ÷ ${C} = ${f((rel * T) / C)}`, `পূর্ণসংখ্যা অংশ = ${cnt} বার`],
        trick: 'মিলনের সংখ্যা = ⌊relative speed × সময় ÷ পরিধি⌋ — ভগ্নাংশ অংশ বাদ।',
      });
    },
  },
  {
    id: 'deadlen', lvl: 3, bn: 'start দিয়ে দৌড়ের দৈর্ঘ্য',
    gen() {
      const [p, q] = pick([[5, 3], [4, 3], [3, 2], [5, 4], [7, 4], [7, 5], [8, 5], [6, 5], [5, 2], [9, 7], [8, 7]]), x = (p - q) * ri(4, 30) * 2, L = (x * p) / (p - q);
      return mk({
        en: `A runs ${p}/${q} times as fast as B. If A gives B a start of ${x} m, how far must the winning post be so that A and B reach it at the same time?`,
        bn: `A, B-র ${p}/${q} গুণ দ্রুত দৌড়ায়। A যদি B-কে ${x} মিটার এগিয়ে দেয়, তাহলে শেষ-সীমা কত দূরে হলে দুজনে একসাথে পৌঁছাবে?`,
        ans: L, unit: ' m', wrong: [(x * q) / (p - q), (x * p) / q, (x * (p + q)) / (p - q)],
        steps: [`গতি ${p} : ${q} → A ${p} m দৌড়ালে B দৌড়ায় ${q} m, A এগোয় ${p - q} m বেশি`, `${p - q} m বেশি → দৌড় ${p} m`, `${x} m বেশি → দৌড় ${x} × ${p}/${p - q}`, `= ${f(L)} মিটার`],
        trick: `দৌড়ের দৈর্ঘ্য = start × p/(p − q)। ${p - q} ভাগ = ${x} মিটার, পুরো দৌড় = ${p} ভাগ।`,
      });
    },
  },
  {
    id: 'twostart', lvl: 3, bn: 'দুই রকম start থেকে A-র সময় (Mains)',
    gen() {
      let L, vB, tA, u1, d, u2, x1, x2;
      do {
        L = pick([400, 500, 800, 1000]); vB = pick([4, 5, 8, 10]); tA = ri(L / 10, L / 4); u1 = ri(2, 12); d = ri(2, 12); u2 = u1 - d;
        x1 = L - vB * (tA + u1); x2 = L - vB * (tA + u2);
      } while (x1 < 10 || x2 > L / 4 || !Number.isInteger(tA));
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q];
      const c2 = u2 === 0 ? ['the race ends in a dead heat', 'দৌড় dead heat-এ (দুজনে একসাথে) শেষ হয়'] : u2 > 0 ? [`still beats ${q} by ${u2} seconds`, `তবুও ${u2} সেকেন্ডে হারায়`] : [`is beaten by ${q} by ${-u2} seconds`, `নিজেই ${-u2} সেকেন্ডে হেরে যায়`];
      return mk({
        en: `In a ${L} m race, if ${p} gives ${q} a start of ${x1} m, ${p} beats ${q} by ${u1} seconds. If ${p} gives ${q} a start of ${x2} m, ${p} ${c2[0]}. How many seconds does ${p} take to run ${L} m?`,
        bn: `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x1} মিটার এগিয়ে দিলে ${u1} সেকেন্ডে হারায়। ${x2} মিটার এগিয়ে দিলে ${pb} ${c2[1]}। ${L} মিটার দৌড়াতে ${G(pb)} কত সেকেন্ড লাগে?`,
        ans: tA, unit: ' s', wrong: [tA + u1, L / vB, tA + u2 > 0 && tA + u2 !== tA ? tA + u2 : tA + 5],
        steps: [`বাড়তি start ${x2} − ${x1} = ${x2 - x1} m-এ ${G(q)} সময় বাঁচে ${u2 === 0 ? `${u1} − 0` : `${u1} ${u2 > 0 ? '−' : '+'} ${Math.abs(u2)}`} = ${d} s`, `${G(q)} গতি = ${x2 - x1} ÷ ${d} = ${vB} m/s`, `প্রথম ক্ষেত্রে ${q} দৌড়ায় ${L - x1} m, সময় = ${L - x1} ÷ ${vB} = ${(L - x1) / vB} s`, `${G(p)} সময় = ${(L - x1) / vB} − ${u1} = ${tA} সেকেন্ড`],
        trick: 'দুই start-এর পার্থক্য ÷ দুই ফলের সময়-পার্থক্য = B-র গতি; "হেরে যায়" হলে সময় যোগ হয়।',
      });
    },
  },
  {
    id: 'beatspeed', lvl: 2, bn: 'x মিটার বা t সেকেন্ডে হারানো: গতি ও গতির পার্থক্য',
    gen() {
      let L, vB, t, x, tB, tA, vA;
      do { L = pick(LEN); vB = pick([4, 5, 6, 8, 10]); t = ri(2, 12); x = vB * t; tB = L / vB; tA = tB - t; vA = L / tA; } while (!Number.isInteger(tB) || x >= L / 4 || !clean(vA));
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q], ask = pick(['A', 'B', 'D']);
      const Q = ask === 'A' ? [`the speed of ${p}`, `${G(pb)} গতি`] : ask === 'B' ? [`the speed of ${q}`, `${G(qb)} গতি`] : [`the difference between the speeds of ${p} and ${q}`, `দুজনের গতির পার্থক্য`];
      const ans = ask === 'A' ? vA : ask === 'B' ? vB : vA - vB;
      return mk({
        en: `In a ${L} m race, ${p} beats ${q} by ${x} m or ${t} seconds. Find ${Q[0]} (in m/s).`,
        bn: `${L} মিটার দৌড়ে ${pb}, ${qb}-কে ${x} মিটার বা ${t} সেকেন্ডে হারায়। ${Q[1]} কত (m/s)?`,
        ans, unit: ' m/s', wrong: ask === 'D' ? [vB, x / tA, (vA - vB) * 2] : ask === 'A' ? [vB, L / tB + 1, x / t + t] : [vA, L / tA, x / (t + 1)],
        steps: [`${q} ${x} m যায় ${t} সেকেন্ডে → ${G(q)} গতি = ${x} ÷ ${t} = ${vB} m/s`, `${G(q)} সময় = ${L} ÷ ${vB} = ${tB} s`, `${G(p)} সময় = ${tB} − ${t} = ${tA} s → ${G(p)} গতি = ${L} ÷ ${tA} = ${f(vA)} m/s`, ask === 'D' ? `পার্থক্য = ${f(vA)} − ${vB} = ${f(vA - vB)} m/s` : `উত্তর = ${f(ans)} m/s`],
        trick: '"x m বা t s" → আগে ধীরজনের গতি x/t, তারপর তার সময়, তারপর দ্রুতজনের সময় = সেটা − t।',
      });
    },
  },
  {
    id: 'headsec', lvl: 2, bn: 'সেকেন্ডে start (head start in seconds)',
    gen() {
      let L, vA, t0, x, tA, vB;
      do { L = pick([200, 300, 400, 500, 600, 800, 900, 1000]); vA = pick([4, 5, 6, 8, 10]); t0 = ri(2, 30); x = ri(1, 20) * 5; tA = L / vA; vB = (L - x) / (tA + t0); } while (!Number.isInteger(tA) || x >= L / 4 || !clean(vB) || vB < 2);
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q], kmh = vA % 5 === 0 && Math.random() < 0.5, askT = Math.random() < 0.35;
      const sp = kmh ? `${(vA * 18) / 5} km/h` : `${vA} m/s`;
      return mk({
        en: `In a ${L} m race, ${p} runs at ${sp}. ${p} gives ${q} a head start of ${t0} seconds and still beats ${q} by ${x} m. ${askT ? `How many seconds does ${q} take to run the full ${L} m?` : `Find the speed of ${q} in m/s.`}`,
        bn: `${L} মিটার দৌড়ে ${pb} ${sp} বেগে দৌড়ায়। ${pb}, ${qb}-কে ${t0} সেকেন্ড আগে শুরু করতে দিয়েও ${x} মিটারে হারায়। ${askT ? `পুরো ${L} মিটার দৌড়াতে ${G(qb)} কত সেকেন্ড লাগে?` : `${G(qb)} গতি কত m/s?`}`,
        ans: askT ? L / vB : vB, unit: askT ? ' s' : ' m/s', wrong: askT ? [tA + t0, L / ((L - x) / tA), tA + t0 + x / vA] : [(L - x) / tA, L / (tA + t0), vA - 1 === vB ? vA + 1 : vA - 1],
        steps: [`${kmh ? `${(vA * 18) / 5} × 5/18 = ${vA} m/s; ` : ''}${G(p)} সময় = ${L} ÷ ${vA} = ${tA} s`, `${q} দৌড়েছে ${tA} + ${t0} = ${tA + t0} s (আগে শুরু করেছে)`, `ওই সময়ে ${q} গেছে ${L} − ${x} = ${L - x} m → গতি = ${L - x} ÷ ${tA + t0} = ${f(vB)} m/s`, askT ? `পুরো ${L} m = ${L} ÷ ${f(vB)} = ${f(L / vB)} সেকেন্ড` : `উত্তর = ${f(vB)} m/s`],
        trick: 'সেকেন্ডের start মানে B বেশি সময় দৌড়ায় (tA + t₀), কিন্তু দূরত্ব কম (L − x)।',
      });
    },
  },
  {
    id: 'circrev', lvl: 2, bn: 'গতির অনুপাত ও মিলনের সময় থেকে গতি',
    gen() {
      const KW = { 2: ['twice', 'দ্বিগুণ'], 3: ['thrice', 'তিনগুণ'], 4: ['four times', 'চারগুণ'], 5: ['five times', 'পাঁচগুণ'] };
      let k, v, opp, t, rel, C;
      do { k = pick([2, 3, 4, 5]); v = ri(1, 8); opp = Math.random() < 0.4; t = ri(2, 12); rel = opp ? k + 1 : k - 1; C = rel * v * t * 60; } while (C > 6000 || C < 300);
      const [p, q] = pick(NM), pb = NMB[p], qb = NMB[q], askF = Math.random() < 0.5;
      return mk({
        en: `${p} and ${q} start together from the same point on a circular track of ${C} m and run in ${opp ? 'opposite directions' : 'the same direction'}. The speed of ${p} is ${KW[k][0]} the speed of ${q}. If they meet for the first time after ${t} minutes, find the speed of ${askF ? p : q} in m/s.`,
        bn: `${C} মিটার বৃত্তাকার পথে ${pb} ও ${qb} একই বিন্দু থেকে ${opp ? 'বিপরীত দিকে' : 'একই দিকে'} দৌড় শুরু করে। ${G(pb)} গতি ${G(qb)} ${KW[k][1]}। ${t} মিনিট পরে প্রথম দেখা হলে ${G(askF ? pb : qb)} গতি কত m/s?`,
        ans: askF ? k * v : v, unit: ' m/s', wrong: askF ? [v, (k * C) / ((opp ? k - 1 : k + 1) * t * 60), k * v + v] : [k * v, C / ((opp ? Math.max(k - 1, 1) : k + 1) * t * 60), C / (t * 60)],
        steps: [`ধরি ${G(q)} গতি v, ${G(p)} গতি ${k}v`, opp ? `বিপরীত দিকে relative speed = ${k}v + v = ${rel}v` : `একই দিকে relative speed = ${k}v − v = ${rel === 1 ? '' : rel}v`, `${t} মিনিট = ${t * 60} s → ${rel === 1 ? '' : rel}v × ${t * 60} = ${C}`, `v = ${C} ÷ ${rel * t * 60} = ${v} m/s`, askF ? `${G(p)} গতি = ${k} × ${v} = ${k * v} m/s` : `উত্তর = ${v} m/s`],
        trick: 'প্রথম দেখা = C ÷ relative speed — উল্টে relative speed = C ÷ সময়; মিনিটকে সেকেন্ডে আনতে ভুলো না।',
      });
    },
  },
  {
    id: 'abc2', lvl: 3, bn: 'ভিন্ন দৈর্ঘ্যে A–B ও B–C থেকে A–C',
    gen() {
      const S = [100, 200, 400, 500, 600, 800, 1000];
      let L1, L2, L3, x, y, z;
      do { L1 = pick(S); L2 = pick(S); L3 = pick(S); x = ri(1, 5) * (L1 / 20); y = ri(1, 5) * (L2 / 20); z = L3 * (1 - ((L1 - x) / L1) * ((L2 - y) / L2)); } while (L1 === L2 || L3 < 200 || !clean(z) || !clean(L3 - z));
      return mk({
        en: `In a ${L1} m race A beats B by ${x} m, and in a ${L2} m race B beats C by ${y} m. By how many metres will A beat C in a ${L3} m race?`,
        bn: `${L1} মিটার দৌড়ে A, B-কে ${x} মিটারে হারায় এবং ${L2} মিটার দৌড়ে B, C-কে ${y} মিটারে হারায়। ${L3} মিটার দৌড়ে A, C-কে কত মিটারে হারাবে?`,
        ans: z, unit: ' m', wrong: [((x / L1) + (y / L2)) * L3, x + y, Math.abs(z - (x * L3) / L1) || z + 10],
        steps: [`A ${L1} m গেলে B যায় ${L1 - x} m → B = A × ${L1 - x}/${L1}`, `B ${L2} m গেলে C যায় ${L2 - y} m → C = B × ${L2 - y}/${L2}`, `A ${L3} m গেলে C যায় ${L3} × ${L1 - x}/${L1} × ${L2 - y}/${L2} = ${f(L3 - z)} m`, `A, C-কে হারায় ${L3} − ${f(L3 - z)} = ${f(z)} মিটার`],
        trick: 'অনুপাত গুণ করো (A→B→C), শতাংশের মতো যোগ নয়: (x/L₁ + y/L₂) × L₃ ভুল উত্তর।',
      });
    },
  },
  {
    id: 'circ3', lvl: 3, bn: 'তিনজন বৃত্তাকার পথে: সবাই প্রথম কখন একসাথে',
    gen() {
      let a, b, c, opp, C, t1, t2, T;
      do {
        a = ri(1, 9); b = ri(1, 9); c = ri(1, 9); opp = Math.random() < 0.5; C = pick([240, 300, 360, 400, 480, 600, 720, 800, 900, 1000, 1200, 1500]);
        t1 = C / Math.abs(a - b); t2 = C / (opp ? a + c : Math.abs(a - c)); T = Number.isInteger(t1) && Number.isInteger(t2) ? lcm(t1, t2) : 0;
      } while (new Set([a, b, c]).size < 3 || !T || T > 3600 || T === Math.max(t1, t2));
      return mk({
        en: `A, B and C start running together from the same point on a circular track of ${C} m at ${a} m/s, ${b} m/s and ${c} m/s respectively. ${opp ? 'A and B run in the same direction while C runs in the opposite direction.' : 'All three run in the same direction.'} After how many seconds will all three meet for the first time anywhere on the track?`,
        bn: `${C} মিটার বৃত্তাকার পথে A, B ও C একই বিন্দু থেকে যথাক্রমে ${a}, ${b} ও ${c} m/s বেগে দৌড় শুরু করে। ${opp ? 'A ও B একই দিকে, C উল্টো দিকে দৌড়ায়।' : 'তিনজনই একই দিকে দৌড়ায়।'} কত সেকেন্ড পরে তিনজনের প্রথমবার পথের যেকোনো জায়গায় একসাথে দেখা হবে?`,
        ans: T, unit: ' s', wrong: [Math.min(t1, t2), Math.max(t1, t2), T * 2, T + Math.min(t1, t2)],
        steps: [`A–B: relative speed = |${a} − ${b}| = ${Math.abs(a - b)} m/s → প্রতি ${t1} s-এ দেখা`, `A–C: relative speed = ${opp ? `${a} + ${c}` : `|${a} − ${c}|`} = ${C / t2} m/s → প্রতি ${t2} s-এ দেখা`, `তিনজন একসাথে = দুই মিলন-সময়ের LCM = LCM(${t1}, ${t2})`, `= ${T} সেকেন্ড`],
        trick: 'যেকোনো জায়গায় তিনজনের মিলন = জোড়ায় জোড়ায় মিলন-সময়ের LCM; শুরুর বিন্দুতে মিলন হলে এক পাকের সময়ের LCM।',
      });
    },
  },
];

const FIG = `<svg viewBox="0 0 360 170" role="img" aria-label="বৃত্তাকার পথে দুজন দৌড়বিদ: বিপরীত দিকে আপেক্ষিক গতি যোগ, একই দিকে বিয়োগ">
<circle cx="90" cy="85" r="60" fill="none" stroke="currentColor" stroke-width="2.5"/>
<circle cx="90" cy="25" r="5" fill="var(--c)"/>
<g fill="none" stroke="var(--c)" stroke-width="2.5"><path d="M118 32A60 60 0 0 1 145 60"/><path d="M138 52L145 60L148 49"/><path d="M62 32A60 60 0 0 0 35 60"/><path d="M42 52L35 60L32 49"/></g>
<g fill="currentColor" font-size="13"><text x="78" y="16">শুরু</text><text x="62" y="90">C মিটার</text><text x="175" y="50">বিপরীত দিকে:</text><text x="175" y="68">t = C ÷ (a + b)</text><text x="175" y="105">একই দিকে:</text><text x="175" y="123">t = C ÷ (a − b)</text><text x="175" y="155">শুরুতে মিলন = LCM</text></g>
</svg>`;

const FIG_LINE = `<svg viewBox="0 0 380 110" role="img" aria-label="A শেষ করার মুহূর্তে B, শেষ-সীমা থেকে x মিটার পিছনে">
<g stroke="currentColor" stroke-width="2"><path d="M20 70H360M20 60V80M360 50V90"/></g>
<circle cx="360" cy="40" r="6" fill="var(--c)"/><circle cx="290" cy="70" r="6" fill="currentColor"/>
<g stroke="var(--c)" stroke-width="1.5"><path d="M290 90H360M290 85V95M360 85V95"/></g>
<g fill="currentColor" font-size="13"><text x="14" y="100">শুরু</text><text x="330" y="22">A (শেষ)</text><text x="278" y="58">B</text><text x="315" y="106">x</text><text x="120" y="56">L মিটার</text></g>
</svg>`;

const lessons = [
  {
    t: 'দৌড়ের ভাষা', lvl: 1, drill: ['ratio', 'beatdist'],
    points: [
      '"A beats B by x m": A শেষ করার মুহূর্তে B শেষ-সীমা থেকে x মিটার পিছনে।',
      '"A beats B by t s": A শেষ করার t সেকেন্ড পরে B শেষ করে।',
      '"A gives B a start of x m": B শুরু করে x মিটার এগিয়ে থেকে, অর্থাৎ B দৌড়ায় L − x মিটার।',
      '"A gives B a start of t s": B, A-র t সেকেন্ড আগে দৌড় শুরু করে।',
      '"Dead heat": দুজনে ঠিক একসাথে শেষ করে।',
    ],
    fig: FIG_LINE,
    formula: ['A : B (speed) = L : (L − x)', 'Same time ⇒ Distance ratio = Speed ratio'],
    exs: [
      { q: '100 মি দৌড়ে A, B-কে 20 মিটারে হারায়। গতির অনুপাত?', steps: ['A 100 m গেলে B যায় 80 m', 'A : B = 100 : 80', '= 5 : 4'] },
      { q: '500 মি দৌড়ে A, B-কে 50 মি start দিলে dead heat হয়। A 500 m গেলে B কত যায়?', steps: ['B দৌড়ায় 500 − 50 = 450 m', 'A : B = 500 : 450 = 10 : 9', 'A 500 m গেলে B যায় 450 m'] },
    ],
  },
  {
    t: 'গতির অনুপাত ও খেলার পয়েন্ট', lvl: 1, drill: ['beatratio', 'gamept'],
    points: [
      'একই সময়ে দূরত্ব ∝ গতি; একই দূরত্বে সময় ∝ 1/গতি।',
      'গতি p : q হলে সময় q : p — কত সেকেন্ডে হারায় = (p − q) ভাগ।',
      'খেলায় "A gives B x points in L" মানে A L পেলে B পায় L − x — দৌড়ের মতো অনুপাত।',
      'অন্য দৈর্ঘ্যের খেলায় দেওয়া পয়েন্ট সমানুপাতে বদলায়: x × M/L।',
    ],
    formula: ['Speed p : q ⇒ Time q : p', 'Game: A : B = L : (L − x)', 'Points in game of M = x × M / L'],
    exs: [
      { q: 'A ও B-র গতি 5 : 4; A 400 m দৌড় 60 সেকেন্ডে শেষ করে। A, B-কে কত সেকেন্ডে হারায়?', steps: ['সময় 4 : 5 → 4 ভাগ = 60 → 1 ভাগ = 15', 'B-র সময় = 75 s', 'পার্থক্য = 15 সেকেন্ড'] },
      { q: '60 পয়েন্টের বিলিয়ার্ডে A, B-কে 12 পয়েন্ট দেয়। A 40 পেলে B কত পায়?', steps: ['A : B = 60 : 48 = 5 : 4', 'A 40 → B = 40 × 4/5', '= 32 পয়েন্ট'] },
    ],
  },
  {
    t: 'মিটার ও সেকেন্ডের সম্পর্ক', lvl: 2, drill: ['beattime', 'beatspeed', 'beatsec', 'bspeed'],
    points: [
      'A, B-কে x মিটার বা t সেকেন্ডে হারালে: B-র গতি = x/t।',
      'B-র মোট সময় = L ÷ B-র গতি; A-র সময় = B-র সময় − t।',
      'সময় দেওয়া থাকলে হারানোর দূরত্ব = B-র গতি × সময়ের পার্থক্য।',
      'শুধু মিটারে হারানো ও A-র সময় জানা: B বাকি x m যায় x × tA/(L − x) সেকেন্ডে।',
      'গতির পার্থক্য চাইলে: B-র গতি x/t, A-র গতি L ÷ (A-র সময়) — দুটো বের করে বিয়োগ।',
    ],
    formula: ['Speed of B = x / t', "A's time = L·t/x − t", 'Seconds beaten = x × tA / (L − x)'],
    exs: [
      { q: '1000 মি দৌড়ে A, B-কে 50 মি বা 10 সে-তে হারায়। A-র সময়?', steps: ['B-র গতি = 50/10 = 5 m/s', 'B-র সময় = 1000/5 = 200 s', 'A-র সময় = 200 − 10 = 190 সেকেন্ড'] },
      { q: '400 মি দৌড়ে A, B-কে 80 মিটারে হারায়; A-র সময় 64 সে। কত সেকেন্ডে হারায়?', steps: ['64 সে-তে B যায় 320 m → B-র গতি = 5 m/s', 'বাকি 80 m যেতে 80 ÷ 5 = 16 s', 'A, B-কে 16 সেকেন্ডে হারায়'] },
    ],
  },
  {
    t: 'Start ও Dead heat', lvl: 2, drill: ['deadheat', 'deadlen', 'startbeat', 'headsec'],
    points: [
      'A, B-র p/q গুণ দ্রুত হলে dead heat-এর start = L × (p − q)/p।',
      'start x দেওয়া থাকলে dead heat-এর দৌড়ের দৈর্ঘ্য = x × p/(p − q)।',
      'start x দিয়েও y মিটারে হারালে B দৌড়ায় L − x − y; A : B = L : (L − x − y)।',
      '"A, B-র চেয়ে 25% দ্রুত" মানে গতি 5 : 4 — start 25% নয়, L/5 = 20%।',
      'সেকেন্ডে start (B, t₀ সেকেন্ড আগে শুরু করে): B দৌড়ায় (A-র সময় + t₀) সেকেন্ড ধরে।',
    ],
    formula: ['Start for dead heat = L × (p − q)/p', 'Race length = Start × p/(p − q)', 'Start + beat: A : B = L : (L − x − y)'],
    exs: [
      { q: 'A, B-র 5/3 গুণ দ্রুত। 200 মি দৌড়ে dead heat-এর জন্য কত start?', steps: ['A 5 m গেলে B 3 m', 'A 200 → B 120 m', 'start = 200 − 120 = 80 m'] },
      { q: '500 মি দৌড়ে A, B-কে 40 মি start দিয়েও 20 মিটারে হারায়। 1000 মি দৌড়ে (start ছাড়া) কত মিটারে হারাবে?', steps: ['B দৌড়ায় 440 m → A : B = 500 : 440 = 25 : 22', 'A 1000 গেলে B = 880 m', 'হারায় 120 m'] },
      { q: '400 m দৌড়ে A 8 m/s বেগে দৌড়ায়, B-কে 10 সেকেন্ড আগে শুরু করতে দিয়েও 40 m-এ হারায়। B-র গতি?', steps: ['A-র সময় = 400 ÷ 8 = 50 s', 'B দৌড়েছে 50 + 10 = 60 s-এ 360 m', 'B-র গতি = 360 ÷ 60 = 6 m/s'] },
    ],
  },
  {
    t: 'বৃত্তাকার পথ (Circular track)', lvl: 2, drill: ['circmeet', 'circstart', 'circspeed', 'circrev'],
    points: [
      'বিপরীত দিকে প্রথম দেখা: পরিধি ÷ (a + b)।',
      'একই দিকে প্রথম দেখা: পরিধি ÷ (a − b) — দ্রুতজন ঠিক এক পাক বেশি দৌড়ালে।',
      'শুরুর বিন্দুতে আবার মিলন: প্রত্যেকের এক পাকের সময়ের LCM।',
      'বিপরীতে t₁ ও একই দিকে t₂ পরপর দেখা হলে: a + b = C/t₁, a − b = C/t₂।',
      'গতির অনুপাত (যেমন A = 3 × B) আর প্রথম মিলনের সময় দিলে: relative speed = C ÷ সময়, তারপর (k − 1)v বা (k + 1)v।',
    ],
    fig: FIG,
    formula: ['First meeting = C / Relative speed', 'Meeting at start = LCM(lap times)', 'a + b = C/t₁, a − b = C/t₂', 'Relative speed = C / (first meeting time)'],
    exs: [
      { q: '600 মি পথে 5 ও 7 মি/সে বেগে একই দিকে দৌড়ালে প্রথম দেখা কখন?', steps: ['relative speed = 7 − 5 = 2 m/s', 'সময় = 600 ÷ 2', '= 300 সেকেন্ড'] },
      { q: '400 মি পথে বিপরীতে দৌড়ালে প্রতি 40 সে-তে, একই দিকে প্রতি 200 সে-তে দেখা হয়। গতি দুটো?', steps: ['a + b = 400/40 = 10', 'a − b = 400/200 = 2', 'a = 6 m/s, b = 4 m/s'] },
    ],
  },
  {
    t: 'তিনজনের তুলনা ও ভিন্ন দৈর্ঘ্যের খেলা', lvl: 3, drill: ['chain', 'abc', 'chain2', 'abc2'],
    points: [
      'A, B-কে a আর C-কে b দিতে পারলে A : B : C = L : (L − a) : (L − b)।',
      'B, C-কে দিতে পারে = L − L(L − b)/(L − a)।',
      'A, B-কে x মিটারে আর B, C-কে y মিটারে হারালে A, C-কে হারায় x + y − xy/L মিটারে।',
      'দৈর্ঘ্য আলাদা হলে প্রত্যেকের A-র সাপেক্ষে ভগ্নাংশ বের করো (B = (L₁ − x)/L₁ × A), তারপর B : C।',
      'A–B ও B–C ভিন্ন দৈর্ঘ্যে দিলে ভগ্নাংশ গুণ করো: C = A × (L₁ − x)/L₁ × (L₂ − y)/L₂।',
    ],
    formula: ['A : B : C = L : (L − a) : (L − b)', 'A beats C by x + y − xy/L', 'B : C = [(L₁ − x)/L₁] : [(L₂ − y)/L₂]'],
    exs: [
      { q: '100 পয়েন্টের খেলায় A, B-কে 20 আর C-কে 28 পয়েন্ট দেয়। B, C-কে কত দেবে?', steps: ['A : B : C = 100 : 80 : 72', 'B 100 হলে C = 100 × 72/80 = 90', 'B, C-কে দেবে 100 − 90 = 10 পয়েন্ট'] },
      { q: 'A, 100 m দৌড়ে B-কে 10 m-এ এবং 200 m দৌড়ে C-কে 38 m-এ হারায়। 300 m দৌড়ে B, C-কে কত মিটারে হারাবে?', steps: ['B = 90/100 = 0.9 × A, C = 162/200 = 0.81 × A', 'B 300 m গেলে C = 300 × 0.81/0.9 = 270 m', 'B হারায় 30 m'] },
    ],
  },
  {
    t: 'উন্নত প্যাটার্ন: মিলনবিন্দু, n-তম মিলন, দুই start', lvl: 3, drill: ['points', 'circnth', 'circ3', 'twostart'],
    points: [
      'গতির সরলতম অনুপাত a : b হলে ভিন্ন মিলনবিন্দু: একই দিকে a − b, বিপরীত দিকে a + b।',
      'n-তম মিলন = n × C/relative speed; T সময়ে মিলনের সংখ্যা = ⌊relative speed × T ÷ C⌋।',
      'দুই রকম start-এ দুই ফল দিলে: start-এর পার্থক্য ÷ সময়-ফলের পার্থক্য = B-র গতি।',
      '"B জেতে" মানে সময়ের চিহ্ন উল্টে যায় — পার্থক্য তখন যোগফল।',
      'তিনজন বৃত্তাকার পথে যেকোনো জায়গায় একসাথে: (A–B মিলন-সময়, A–C মিলন-সময়)-এর LCM।',
    ],
    formula: ['Distinct meeting points: a − b (same), a + b (opposite)', 'n-th meeting = n × C / Relative speed', 'Speed of B = (x₂ − x₁)/(u₁ − u₂)'],
    exs: [
      { q: '18 ও 12 km/h বেগে একই দিকে বৃত্তাকার পথে চললে কয়টি ভিন্ন বিন্দুতে দেখা?', steps: ['অনুপাত 18 : 12 = 3 : 2', 'একই দিকে = 3 − 2', '= 1টি বিন্দু'] },
      { q: '600 m পথে A 3 m/s ও B 5 m/s একই দিকে, C 7 m/s উল্টো দিকে। তিনজন প্রথম কখন একসাথে?', steps: ['A–B: 600 ÷ 2 = 300 s', 'A–C: 600 ÷ 10 = 60 s', 'LCM(300, 60) = 300 সেকেন্ড'] },
      { q: '1000 m দৌড়ে A, B-কে 40 m start দিলে 19 সে-তে হারায়; 100 m start দিলে 7 সে-তে হারায়। A-র সময়?', steps: ['60 m বাড়তি start-এ B-র 12 s বাঁচে → B-র গতি = 5 m/s', 'প্রথম ক্ষেত্রে B দৌড়ায় 960 m = 192 s', 'A-র সময় = 192 − 19 = 173 s'] },
    ],
  },
];

const calcs = [
  {
    id: 'ratio', name: 'হারানো থেকে গতির অনুপাত', fields: [{ k: 'l', l: 'দৌড়ের দৈর্ঘ্য L', d: 100 }, { k: 'x', l: 'কত মিটারে হারায় (x)', d: 20 }],
    run: ({ l, x }) => (l <= 0 || x < 0 || x >= l || !Number.isInteger(l) || !Number.isInteger(x) ? null : { ans: rat(l, l - x), steps: [`A ${f(l)} গেলে B যায় ${f(l)} − ${f(x)} = ${f(l - x)}`, `A : B = ${f(l)} : ${f(l - x)}`, `= ${rat(l, l - x)}`] }),
  },
  {
    id: 'abc', name: 'A–B ও B–C থেকে A–C', fields: [{ k: 'l', l: 'দৌড়ের দৈর্ঘ্য L', d: 1000 }, { k: 'x', l: 'A, B-কে হারায় (মি)', d: 100 }, { k: 'y', l: 'B, C-কে হারায় (মি)', d: 50 }],
    run: ({ l, x, y }) => {
      if (l <= 0 || x < 0 || y < 0 || x >= l || y >= l) return null;
      const z = x + y - (x * y) / l;
      return { ans: `${f(z)} মিটার`, steps: [`C-র দূরত্ব = (${f(l)} − ${f(x)}) × (${f(l)} − ${f(y)})/${f(l)} = ${f(l - z)}`, `A, C-কে হারায় = ${f(l)} − ${f(l - z)}`, `= ${f(z)} মিটার`] };
    },
  },
  {
    id: 'circ', name: 'বৃত্তাকার পথে প্রথম দেখা', fields: [{ k: 'c', l: 'পরিধি (মি)', d: 600 }, { k: 'a', l: 'প্রথমের গতি (m/s)', d: 7 }, { k: 'b', l: 'দ্বিতীয়ের গতি (m/s)', d: 5 }],
    run: ({ c, a, b }) => {
      if (c <= 0 || a <= 0 || b <= 0) return null;
      const st = [`বিপরীত দিকে: ${f(c)} ÷ (${f(a)} + ${f(b)}) = ${f(c / (a + b))} সেকেন্ড`];
      if (a !== b) st.push(`একই দিকে: ${f(c)} ÷ |${f(a)} − ${f(b)}| = ${f(c / Math.abs(a - b))} সেকেন্ড`);
      else st.push('একই দিকে সমান গতিতে কখনো দেখা হবে না');
      return { ans: `বিপরীত ${f(c / (a + b))} সে${a !== b ? `, একই দিক ${f(c / Math.abs(a - b))} সে` : ''}`, steps: st };
    },
  },
  {
    id: 'dead', name: 'গতির অনুপাত থেকে dead heat-এর start', fields: [{ k: 'p', l: 'A-র গতির ভাগ p', d: 5 }, { k: 'q', l: 'B-র গতির ভাগ q', d: 3 }, { k: 'l', l: 'দৌড়ের দৈর্ঘ্য L (মি)', d: 200 }],
    run: ({ p, q, l }) => {
      if (p <= q || q <= 0 || l <= 0) return null;
      const x = (l * (p - q)) / p;
      return { ans: `${f(x)} মিটার`, steps: [`A ${f(l)} m গেলে B যায় ${f(l)} × ${f(q)}/${f(p)} = ${f(l - x)} m`, `start = ${f(l)} − ${f(l - x)}`, `= ${f(x)} মিটার`] };
    },
  },
];

const notes = {
  concept: [
    'দৌড়ের অঙ্ক আসলে গতি-সময়-দূরত্ব: একই সময়ে দূরত্বের অনুপাত = গতির অনুপাত, একই দূরত্বে সময়ের অনুপাত = গতির উল্টো অনুপাত।',
    'মূল ছবি: A শেষ-সীমা ছোঁয়ার মুহূর্তে B কোথায় আছে — সেখান থেকেই "beats by x m" (B পিছনে x m) বা "beats by t s" (B আরও t s নেয়)।',
    '"A beats B by x m" ও "A gives B x m start, dead heat" — দুটোতেই A : B = L : (L − x)।',
    '"x m বা t s"-এ দুটো তথ্যই ধীরজনের (B-র): B x মিটার যায় t সেকেন্ডে → B-র গতি = x/t।',
    'Start মিটারে দিলে B কম দূরত্ব দৌড়ায় (L − x); start সেকেন্ডে দিলে B বেশি সময় দৌড়ায় (A-র সময় + t₀)।',
    'তিনজনের তুলনায় অনুপাত গুণ হয় (A → B → C), যোগ-বিয়োগ নয়।',
    'খেলার পয়েন্ট (billiards, carrom) হুবহু দৌড়ের মতো: "x points in L" মানে A L পেলে B পায় L − x।',
    'বৃত্তাকার পথে relative speed: বিপরীত দিকে যোগ, একই দিকে বিয়োগ; প্রথম দেখা = পরিধি ÷ relative speed।',
    'শুরুর বিন্দুতে মিলন = এক পাকের সময়ের LCM; যেকোনো জায়গায় মিলন = জোড়া-মিলনের সময়ের LCM।',
    'বড় সংখ্যা এলে আগে অনুপাতকে সরলতম রূপে আনো — সব হিসাব ছোট হয়ে যায়।',
  ],
  patterns: [
    {
      name: 'হারানো / start থেকে গতির অনুপাত', identify: 'দেখলেই বুঝবে: "beats by x m" বা "gives a start of x m and they finish together" — অনুপাত চাওয়া।',
      method: ['A L m গেলে B যায় L − x m', 'A : B = L : (L − x)', 'সরল করো'],
      ex: { q: '400 m দৌড়ে A, B-কে 40 m-এ হারায়। গতির অনুপাত?', steps: ['A : B = 400 : 360', '= 10 : 9'] }, types: ['ratio'],
    },
    {
      name: 'দুজনের সময় থেকে কত মিটারে হারায়', identify: 'দেখলেই বুঝবে: দুজনের শেষ করার সময় দেওয়া, মিটারে হারানো চাওয়া।',
      method: ['ধীরজনের গতি = L ÷ তার সময়', 'সময়ের পার্থক্য বের করো', 'হারানো = ধীরজনের গতি × পার্থক্য'], shortcut: 'Beat (m) = L × (tB − tA)/tB',
      trap: 'দ্রুতজনের গতি দিয়ে গুণ করা।',
      ex: { q: '200 m দৌড়ে A 25 s, B 32 s। A কত মিটারে জেতে?', steps: ['B-র গতি = 200 ÷ 32 = 6.25 m/s', 'পার্থক্য = 7 s', 'হারায় = 6.25 × 7 = 43.75 m'] }, types: ['beatdist'],
    },
    {
      name: 'গতির অনুপাত থেকে কত সেকেন্ডে হারায়', identify: 'দেখলেই বুঝবে: গতির অনুপাত ও A-র সময় দেওয়া, সেকেন্ডে হারানো চাওয়া।',
      method: ['গতি p : q → সময় q : p', 'A-র সময় = q ভাগ → এক ভাগ', 'পার্থক্য = (p − q) ভাগ'],
      ex: { q: 'গতি 6 : 5; 300 m-এ A-র সময় 50 s। কত সেকেন্ডে হারায়?', steps: ['সময় 5 : 6 → 5 ভাগ = 50 → 1 ভাগ = 10', 'B-র সময় = 60 s', 'পার্থক্য = 10 s'] }, types: ['beatratio'],
    },
    {
      name: 'x মিটার বা t সেকেন্ডে হারানো → সময়', identify: 'দেখলেই বুঝবে: "beats by x m or t seconds" — A বা B-র সময় চাওয়া।',
      method: ['B-র গতি = x ÷ t', 'B-র সময় = L ÷ B-র গতি', 'A-র সময় = B-র সময় − t'], shortcut: "A's time = L·t/x − t",
      ex: { q: '800 m দৌড়ে A, B-কে 64 m বা 8 s-এ হারায়। A-র সময়?', steps: ['B-র গতি = 64 ÷ 8 = 8 m/s', 'B-র সময় = 100 s', 'A-র সময় = 92 s'] }, types: ['beattime'],
    },
    {
      name: 'x মিটার বা t সেকেন্ড → গতি / গতির পার্থক্য', identify: 'দেখলেই বুঝবে: একই তথ্য, কিন্তু A-র গতি বা দুজনের গতির পার্থক্য চাওয়া।',
      method: ['B-র গতি = x/t', 'B-র সময় → A-র সময়', 'A-র গতি = L ÷ A-র সময়; দরকারে বিয়োগ'],
      ex: { q: '400 m দৌড়ে A, B-কে 80 m বা 16 s-এ হারায়। গতির পার্থক্য?', steps: ['B-র গতি = 5 m/s, সময় = 80 s', 'A-র সময় = 64 s → গতি = 6.25 m/s', 'পার্থক্য = 1.25 m/s'] }, types: ['beatspeed'],
    },
    {
      name: 'মিটারে হারানো + A-র সময় → সেকেন্ডে হারানো', identify: 'দেখলেই বুঝবে: "beats by x m; A finishes in t s" — কত সেকেন্ডে হারায় বা B-র সময় চাওয়া।',
      method: ['A-র সময়ে B যায় L − x', 'B-র গতি = (L − x)/tA', 'বাকি x m-এর সময় = x ÷ B-র গতি'], shortcut: 'Seconds = x × tA/(L − x)',
      ex: { q: '500 m দৌড়ে A, B-কে 50 m-এ হারায়; A-র সময় 90 s। কত সেকেন্ডে?', steps: ['90 s-এ B যায় 450 m → 5 m/s', '50 m-এ লাগে 10 s', 'উত্তর 10 সেকেন্ড'] }, types: ['beatsec'],
    },
    {
      name: 'A-র গতি km/h-এ, B-র সময়/গতি', identify: 'দেখলেই বুঝবে: "A runs at 18 km/h and beats B by x m"।',
      method: ['km/h × 5/18 = m/s', 'A-র সময় = L ÷ A-র গতি', 'B-র সময় = A-র সময় × L/(L − x)'],
      ex: { q: 'A 18 km/h, 400 m দৌড়ে B-কে 80 m-এ হারায়। B-র সময়?', steps: ['A = 5 m/s → সময় 80 s', '80 s-এ B যায় 320 m', 'B-র সময় = 80 × 400/320 = 100 s'] }, types: ['bspeed'],
    },
    {
      name: 'Dead heat-এর start (গুণ বা % দ্রুত)', identify: 'দেখলেই বুঝবে: "A runs p/q times (বা x%) as fast as B; how much start for a dead heat"।',
      method: ['A : B = p : q (x% দ্রুত হলে (100 + x) : 100)', 'A L m গেলে B = L × q/p', 'start = L − L × q/p'], shortcut: 'Start = L × (p − q)/p',
      trap: '25% দ্রুত হলেও start 25% নয়, 20%।',
      ex: { q: 'A, B-র 7/4 গুণ দ্রুত। 700 m-এ dead heat-এর start?', steps: ['start = 700 × 3/7', '= 300 m'] }, types: ['deadheat'],
    },
    {
      name: 'Start দিয়ে দৌড়ের দৈর্ঘ্য', identify: 'দেখলেই বুঝবে: start দেওয়া, "how far must the winning post be" (dead heat)।',
      method: ['A p m গেলে B q m — A এগোয় (p − q) m', '(p − q) ভাগ = start', 'দৌড় = p ভাগ'], shortcut: 'L = start × p/(p − q)',
      ex: { q: 'A, B-র 5/3 গুণ দ্রুত; start 60 m। দৌড়ের দৈর্ঘ্য?', steps: ['2 ভাগ = 60 → 1 ভাগ = 30', 'দৌড় = 5 × 30 = 150 m'] }, types: ['deadlen'],
    },
    {
      name: 'Start দিয়েও হারায়', identify: 'দেখলেই বুঝবে: "gives a start of x m and still beats by y m"।',
      method: ['B দৌড়ায় L − x − y', 'A : B = L : (L − x − y)', 'অন্য দৈর্ঘ্যে: হারানো = M × (x + y)/L'],
      ex: { q: '600 m-এ A, B-কে 30 m start দিয়েও 60 m-এ হারায়। 400 m-এ (start ছাড়া)?', steps: ['B দৌড়ায় 510 → A : B = 600 : 510', 'মোট এগিয়ে 90 m প্রতি 600 m', '400 m-এ = 400 × 90/600 = 60 m'] }, types: ['startbeat'],
    },
    {
      name: 'সেকেন্ডে start (head start in seconds)', identify: 'দেখলেই বুঝবে: "gives a head start of t₀ seconds and still beats by x m"।',
      method: ['A-র সময় = L ÷ A-র গতি', 'B দৌড়েছে A-র সময় + t₀', 'B-র গতি = (L − x) ÷ (A-র সময় + t₀)'],
      trap: 't₀ বিয়োগ করা — B আগে শুরু করেছে, তাই বেশি সময় দৌড়েছে।',
      ex: { q: '400 m, A 8 m/s; B-কে 10 s আগে ছেড়েও 40 m-এ হারায়। B-র গতি?', steps: ['A-র সময় = 50 s', 'B দৌড়েছে 60 s-এ 360 m', 'B = 6 m/s'] }, types: ['headsec'],
    },
    {
      name: 'দুই রকম start, দুই ফল (dead heat সহ)', identify: 'দেখলেই বুঝবে: "start x₁ m → A wins by u₁ s; start x₂ m → dead heat / A loses by u₂ s"।',
      method: ['বাড়তি start (x₂ − x₁) m-এ B-র সময়ের লাভ = u₁ − u₂ (হারলে u₁ + u₂, dead heat হলে u₁)', 'B-র গতি = বাড়তি start ÷ সময়-লাভ', 'প্রথম ক্ষেত্রে B-র সময় = (L − x₁) ÷ গতি', 'A-র সময় = সেটা − u₁'],
      ex: { q: '500 m; 40 m start → A 8 s-এ জেতে; 80 m start → dead heat। A-র সময়?', steps: ['40 m বাড়তি = 8 s → B = 5 m/s', 'dead heat-এ B দৌড়ায় 420 m = 84 s', 'A-র সময় = 84 s'] }, types: ['twostart'],
    },
    {
      name: 'একই দৈর্ঘ্যে A–B, A–C → B–C', identify: 'দেখলেই বুঝবে: "A can give B a start of a m and C a start of b m; how much can B give C"।',
      method: ['A : B : C = L : (L − a) : (L − b)', 'B L গেলে C = L(L − b)/(L − a)', 'B দেয় L − সেটা'],
      trap: 'b − a সরাসরি বিয়োগ।',
      ex: { q: '200 m-এ A, B-কে 20 m ও C-কে 38 m দেয়। B, C-কে?', steps: ['A : B : C = 200 : 180 : 162', 'B 200 → C = 180', 'B দেয় 20 m'] }, types: ['chain'],
    },
    {
      name: 'একই দৈর্ঘ্যে A–B, B–C → A–C', identify: 'দেখলেই বুঝবে: "A beats B by x m and B beats C by y m (same race)"।',
      method: ['A L → B L − x', 'B L → C L − y, তাই B (L − x) → C (L − x)(L − y)/L', 'A হারায় L − সেটা'], shortcut: 'x + y − xy/L',
      ex: { q: '100 m-এ A, B-কে 10 m-এ, B, C-কে 10 m-এ হারায়। A, C-কে?', steps: ['10 + 10 − 100/100', '= 19 m'] }, types: ['abc'],
    },
    {
      name: 'ভিন্ন দৈর্ঘ্যে A–B, A–C → B–C', identify: 'দেখলেই বুঝবে: দুটো আলাদা দৈর্ঘ্যের দৌড়/খেলায় A-র সাথে B ও C-র তুলনা।',
      method: ['B = A × (L₁ − x)/L₁', 'C = A × (L₂ − y)/L₂', 'C/B ভাগ করে নতুন দৈর্ঘ্যে বসাও'],
      ex: { q: 'A, 400 m-এ B-কে 20 m-এ ও 200 m-এ C-কে 30 m-এ হারায়। 380 m-এ B, C-কে?', steps: ['B = 0.95A, C = 0.85A', 'C/B = 17/19 → B 380 গেলে C 340', 'B হারায় 40 m'] }, types: ['chain2'],
    },
    {
      name: 'ভিন্ন দৈর্ঘ্যে A–B, B–C → A–C', identify: 'দেখলেই বুঝবে: "in a L₁ m race A beats B by x; in a L₂ m race B beats C by y; find A vs C in L₃"।',
      method: ['B/A = (L₁ − x)/L₁', 'C/B = (L₂ − y)/L₂', 'C/A = গুণফল → L₃ × (1 − C/A)'],
      trap: '(x/L₁ + y/L₂) × L₃ — যোগ করা ভুল।',
      ex: { q: '400 m-এ A, B-কে 40 m-এ; 500 m-এ B, C-কে 100 m-এ। 1000 m-এ A, C-কে?', steps: ['B/A = 0.9, C/B = 0.8', 'C/A = 0.72', 'হারায় = 1000 × 0.28 = 280 m'] }, types: ['abc2'],
    },
    {
      name: 'খেলার পয়েন্ট', identify: 'দেখলেই বুঝবে: billiards / carrom-এ "A can give B x points in L"।',
      method: ['A : B = L : (L − x)', 'A y পেলে B = y(L − x)/L', 'অন্য দৈর্ঘ্যের খেলায় দেওয়া পয়েন্ট = x × M/L'],
      trap: 'y − x সরাসরি বিয়োগ।',
      ex: { q: '90 পয়েন্টের খেলায় A, B-কে 18 দেয়। A 60 পেলে B?', steps: ['A : B = 90 : 72 = 5 : 4', 'B = 60 × 4/5 = 48'] }, types: ['gamept', 'chain'],
    },
    {
      name: 'বৃত্তাকার পথে প্রথম দেখা', identify: 'দেখলেই বুঝবে: circular track, একই বিন্দু থেকে শুরু, "meet for the first time"।',
      method: ['relative speed: বিপরীতে a + b, একই দিকে a − b', 'সময় = পরিধি ÷ relative speed', 'km/h থাকলে m/s-এ আনো'],
      ex: { q: '900 m পথে 4 ও 6 m/s বিপরীতে। প্রথম দেখা?', steps: ['relative = 10 m/s', 'সময় = 900 ÷ 10 = 90 s'] }, types: ['circmeet'],
    },
    {
      name: 'শুরুর বিন্দুতে আবার মিলন', identify: 'দেখলেই বুঝবে: "meet again at the starting point"।',
      method: ['প্রত্যেকের এক পাকের সময় = C ÷ গতি', 'সেগুলোর LCM'],
      trap: 'relative speed দিয়ে ভাগ করা — সেটা যেকোনো জায়গায় মিলনের জন্য।',
      ex: { q: 'এক পাক: A 40 s, B 60 s। শুরুর বিন্দুতে কখন?', steps: ['LCM(40, 60) = 120 s'] }, types: ['circstart'],
    },
    {
      name: 'দুই দিকের মিলন-সময় থেকে দুজনের গতি', identify: 'দেখলেই বুঝবে: "opposite directions → meet every t₁ s; same direction → every t₂ s"।',
      method: ['a + b = C/t₁', 'a − b = C/t₂', 'যোগ-বিয়োগ করে ÷ 2'],
      ex: { q: '600 m; বিপরীতে প্রতি 30 s, একই দিকে প্রতি 150 s। গতি?', steps: ['a + b = 20, a − b = 4', 'a = 12, b = 8 m/s'] }, types: ['circspeed'],
    },
    {
      name: 'গতির অনুপাত + প্রথম মিলনের সময় → গতি', identify: 'দেখলেই বুঝবে: "speed of A is thrice that of B; they meet first after t minutes"।',
      method: ['B = v, A = kv', 'relative = (k − 1)v বা (k + 1)v', 'relative × সময় = C'],
      ex: { q: '1200 m, একই দিকে, A = 3B, 5 মিনিটে প্রথম দেখা। A-র গতি?', steps: ['2v × 300 = 1200 → v = 2', 'A = 6 m/s'] }, types: ['circrev'],
    },
    {
      name: 'কয়টি ভিন্ন মিলনবিন্দু', identify: 'দেখলেই বুঝবে: "at how many distinct points will they meet"।',
      method: ['গতির সরলতম অনুপাত a : b', 'একই দিকে a − b, বিপরীতে a + b'],
      trap: 'অনুপাত সরল না করে বসানো।',
      ex: { q: '15 ও 10 km/h বিপরীতে। ভিন্ন বিন্দু?', steps: ['15 : 10 = 3 : 2', '3 + 2 = 5টি'] }, types: ['points'],
    },
    {
      name: 'n-তম মিলন / T সময়ে কতবার', identify: 'দেখলেই বুঝবে: "meet for the 5th time" বা "how many times in T seconds"।',
      method: ['এক মিলনের ব্যবধান t₀ = C ÷ relative speed', 'n-তম = n × t₀', 'সংখ্যা = ⌊T ÷ t₀⌋'],
      ex: { q: '500 m, 7 ও 3 m/s একই দিকে। তৃতীয়বার দেখা?', steps: ['t₀ = 500 ÷ 4 = 125 s', '3 × 125 = 375 s'] }, types: ['circnth'],
    },
    {
      name: 'তিনজন: যেকোনো জায়গায় একসাথে', identify: 'দেখলেই বুঝবে: তিনজন বৃত্তাকার পথে, "when will all three meet for the first time" (starting point বলা নেই)।',
      method: ['A–B মিলন-সময় = C ÷ |vA − vB| (উল্টো দিকে যোগ)', 'A–C মিলন-সময় একইভাবে', 'দুটোর LCM'],
      ex: { q: '600 m; A 3, B 5 একই দিকে, C 7 উল্টো। তিনজন একসাথে?', steps: ['A–B: 300 s', 'A–C: 600 ÷ 10 = 60 s', 'LCM = 300 s'] }, types: ['circ3'],
    },
    {
      name: 'দৌড় শেষের আগে শেষ মিলন', identify: 'দেখলেই বুঝবে: "race of D km on a track of C m … meet for the last time"।',
      method: ['মিলনের ব্যবধান t₀ = C ÷ relative speed', 'দ্রুতজনের দৌড় শেষ = D ÷ তার গতি', 'শেষ মিলন = ওই সময়ের মধ্যে t₀-র বৃহত্তম গুণিতক'],
      ex: { q: '11 km দৌড়, 600 m পথ, এক পাক 120 s ও 150 s। শেষ মিলন কখন?', steps: ['গতি 5 ও 4 m/s → t₀ = 600 ÷ 1 = 600 s', 'দ্রুতজন শেষ করে 11000 ÷ 5 = 2200 s-এ', 'শেষ মিলন = 3 × 600 = 1800 s'] },
    },
  ],
  mistakes: [
    '"x m বা t s"-কে A-র তথ্য ভাবা — দুটোই B-র।',
    'হারানোর দূরত্ব বের করতে দ্রুতজনের গতি দিয়ে গুণ করা।',
    'চেইনে (A–B–C) হারানোর মিটার সরাসরি যোগ বা বিয়োগ করা।',
    'Dead heat-এর start বের করতে q দিয়ে ভাগ করা (ঠিক হলো p দিয়ে)।',
    '"x% দ্রুত" মানে start x% ধরে নেওয়া।',
    'সেকেন্ডের head start-এ B-র সময় থেকে t₀ বিয়োগ করা।',
    'বৃত্তাকার পথে একই দিকে গতি যোগ করা / বিপরীতে বিয়োগ করা।',
    'শুরুর বিন্দুতে মিলন আর যেকোনো জায়গায় মিলন গুলিয়ে ফেলা।',
    'km/h ও m/s বা মিনিট ও সেকেন্ড না মিলিয়ে ভাগ করা।',
  ],
  revise: [
    'Beat by x m ⇒ A : B = L : (L − x)',
    'Speed p : q ⇒ Time q : p',
    'Beat by x m or t s ⇒ Speed of B = x/t',
    'Beat (m) = Speed of B × (tB − tA)',
    'Seconds beaten = x × tA/(L − x)',
    'Start for dead heat = L × (p − q)/p',
    'Race length = Start × p/(p − q)',
    'Start x and still beats by y ⇒ A : B = L : (L − x − y)',
    'A beats C by x + y − xy/L (same L)',
    'Different lengths: C/A = [(L₁ − x)/L₁] × [(L₂ − y)/L₂]',
    'Game: points given in M = x × M/L',
    'First meeting = C / (a ± b)',
    'Meeting at start = LCM(lap times)',
    'Distinct meeting points = a − b (same), a + b (opposite)',
    'n-th meeting = n × C / Relative speed',
    'km/h × 5/18 = m/s',
  ],
};

export default { id: 'races', icon: '🏁', en: 'Races & Games', bn: 'দৌড় ও খেলা', color: '#be123c', types, lessons, calcs, notes };
