import { ri, pick, gcd, shuffle, fmt as f, mkS } from '../util.js';

// The five standard Data Sufficiency answers
const O = [
  'Statement I alone is sufficient (শুধু I যথেষ্ট)',
  'Statement II alone is sufficient (শুধু II যথেষ্ট)',
  'Either I alone or II alone is sufficient (যেকোনো একটি যথেষ্ট)',
  'Both I and II together are needed (দুটো একসাথে লাগবে)',
  'Even I and II together are not sufficient (দুটো মিলেও যথেষ্ট নয়)',
];
const st = (en, bn, why) => ({ en, bn, why });
const OK = ' → যথেষ্ট', NO = ' → যথেষ্ট নয়';
const rat = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}`; };
const lcm = (a, b) => (a / gcd(a, b)) * b;
const S = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));

// Build a DS question. S: statements sufficient alone (≥ 2), P: [{a, b, both}] pairs needed together, N: [{a, b, both}] pairs insufficient even together.
function ds({ q, S: SS, P, N, trick, cats = [0, 1, 2, 3, 4] }) {
  const cat = pick(cats);
  let I, II, extra = null;
  const solo = () => pick([...P.flatMap((p) => [p.a, p.b]), ...N.flatMap((n) => [n.a, n.b])]);
  if (cat <= 1) { const s = pick(SS), x = solo(); [I, II] = cat === 0 ? [s, x] : [x, s]; }
  else if (cat === 2) { [I, II] = shuffle(SS).slice(0, 2); }
  else { const pr = pick(cat === 3 ? P : N); [I, II] = Math.random() < 0.5 ? [pr.a, pr.b] : [pr.b, pr.a]; extra = pr.both; }
  return mkS({
    en: `${q[0]} Statement I: ${I.en} Statement II: ${II.en}`,
    bn: `${q[1]} বিবৃতি I: ${I.bn} বিবৃতি II: ${II.bn}`,
    ans: O[cat], wrong: shuffle(O.filter((_, i) => i !== cat)),
    steps: [`শুধু I: ${I.why}`, `শুধু II: ${II.why}`, ...(extra ? [`I + II: ${extra}`] : []), `উত্তর: ${O[cat]}`],
    trick,
  });
}

const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
const NM = [['A', 'A'], ['Ravi', 'রবি'], ['Mohan', 'মোহন'], ['Sita', 'সীতা'], ['Amit', 'অমিত'], ['Rina', 'রিনা']];

const types = [
  {
    id: 'ds_num', lvl: 1, bn: 'দুটি সংখ্যা (যোগ, অন্তর, অনুপাত)',
    gen() {
      const b = ri(4, 40), a = b + ri(3, 30), g = gcd(a, b), ra = a / g, rb = b / g, s = a + b, d = a - b, pr = a * b, r = `${ra} : ${rb}`;
      const sum = st(`Their sum is ${s}.`, `সংখ্যা দুটির যোগফল ${s}।`, `শুধু যোগফল থেকে দুটো সংখ্যা আলাদা হয় না${NO}`);
      const dif = st(`Their difference is ${d}.`, `সংখ্যা দুটির অন্তর ${d}।`, `শুধু অন্তর থেকে সংখ্যা পাওয়া যায় না${NO}`);
      const rto = st(`The numbers are in the ratio ${r}.`, `সংখ্যা দুটির অনুপাত ${r}।`, `অনুপাত জানা, কিন্তু আসল মান নয়${NO}`);
      const prd = st(`Their product is ${pr}.`, `সংখ্যা দুটির গুণফল ${pr}।`, `একই গুণফলের অনেক জোড়া সম্ভব${NO}`);
      return ds({
        q: ['What is the larger of two positive numbers?', 'দুটি ধনাত্মক সংখ্যার বড়টি কত?'],
        S: [
          st(`Their sum is ${s} and their difference is ${d}.`, `যোগফল ${s} এবং অন্তর ${d}।`, `বড়টি = (${s} + ${d}) ÷ 2 = ${a}${OK}`),
          st(`They are in the ratio ${r} and their sum is ${s}.`, `অনুপাত ${r} এবং যোগফল ${s}।`, `বড়টি = ${s} × ${ra}/${ra + rb} = ${a}${OK}`),
          st(`They are in the ratio ${r} and their difference is ${d}.`, `অনুপাত ${r} এবং অন্তর ${d}।`, `বড়টি = ${d} × ${ra}/${ra - rb} = ${a}${OK}`),
        ],
        P: [
          { a: sum, b: dif, both: `বড়টি = (${s} + ${d}) ÷ 2 = ${a}${OK}` },
          { a: rto, b: prd, both: `${ra}k × ${rb}k = ${pr} ⇒ k² = ${g * g} ⇒ k = ${g} ⇒ বড়টি = ${a}${OK}` },
          { a: rto, b: dif, both: `(${ra} − ${rb})k = ${d} ⇒ k = ${g} ⇒ বড়টি = ${a}${OK}` },
        ],
        N: [
          { a: rto, b: st(`The smaller number is ${rb}/${ra} of the larger.`, `ছোটটি বড়টির ${rb}/${ra} অংশ।`, `এটাও শুধু অনুপাত${NO}`), both: 'দুটো বিবৃতিই একই অনুপাত দেয় — মান বের হয় না' },
          { a: sum, b: st(`The average of the two numbers is ${f(s / 2)}.`, `সংখ্যা দুটির গড় ${f(s / 2)}।`, `গড় থেকে শুধু যোগফল পাওয়া যায়${NO}`), both: 'গড় × 2 = যোগফল — একই তথ্য দুবার' },
          { a: dif, b: st(`The larger number exceeds the smaller one by ${d}.`, `বড়টি ছোটটির চেয়ে ${d} বেশি।`, `এটাও শুধু অন্তর${NO}`), both: 'দুটোই অন্তর — যোগফল বা অনুপাত নেই' },
        ],
        trick: 'দুটো অজানা সংখ্যার জন্য দুটো স্বাধীন তথ্য লাগে; একই তথ্য দুভাবে বললে (অনুপাত ও ভগ্নাংশ, যোগফল ও গড়) তা একটাই।',
      });
    },
  },
  {
    id: 'ds_avg', lvl: 1, bn: 'গড়',
    gen() {
      let w = [0, 0, 0, 0].map(() => ri(40, 85));
      if (w[0] < w[1]) [w[0], w[1]] = [w[1], w[0]];
      if (w[0] === w[1]) w[0] += 2;
      const r3 = (w[0] + w[1] + w[2]) % 3; if (r3) w[2] += 3 - r3;
      const W = w[0] + w[1] + w[2] + w[3], ab = w[0] + w[1], cd = w[2] + w[3], m3 = (w[0] + w[1] + w[2]) / 3, avg = W / 4;
      const sAB = st(`A and B together weigh ${ab} kg.`, `A ও B-র মোট ওজন ${ab} kg।`, `C ও D-র ওজন জানা নেই${NO}`);
      return ds({
        q: ['What is the average weight of A, B, C and D?', 'A, B, C ও D-র গড় ওজন কত?'],
        S: [
          st(`The total weight of A, B, C and D is ${W} kg.`, `A, B, C ও D-র মোট ওজন ${W} kg।`, `গড় = ${W} ÷ 4 = ${f(avg)} kg${OK}`),
          st(`A and B together weigh ${ab} kg, and C and D together weigh ${cd} kg.`, `A ও B মিলে ${ab} kg, C ও D মিলে ${cd} kg।`, `গড় = (${ab} + ${cd}) ÷ 4 = ${f(avg)} kg${OK}`),
          st(`The average weight of A, B and C is ${m3} kg and D weighs ${w[3]} kg.`, `A, B, C-র গড় ওজন ${m3} kg এবং D-র ওজন ${w[3]} kg।`, `মোট = ${m3} × 3 + ${w[3]} = ${W} ⇒ গড় ${f(avg)} kg${OK}`),
        ],
        P: [
          { a: sAB, b: st(`C and D together weigh ${cd} kg.`, `C ও D-র মোট ওজন ${cd} kg।`, `A ও B-র ওজন জানা নেই${NO}`), both: `গড় = (${ab} + ${cd}) ÷ 4 = ${f(avg)} kg${OK}` },
          { a: st(`The average weight of A, B and C is ${m3} kg.`, `A, B, C-র গড় ওজন ${m3} kg।`, `D-র ওজন জানা নেই${NO}`), b: st(`D weighs ${w[3]} kg.`, `D-র ওজন ${w[3]} kg।`, `বাকিদের ওজন জানা নেই${NO}`), both: `মোট = ${m3 * 3} + ${w[3]} = ${W} ⇒ গড় ${f(avg)} kg${OK}` },
        ],
        N: [
          { a: sAB, b: st(`A is ${w[0] - w[1]} kg heavier than B.`, `A, B-র চেয়ে ${w[0] - w[1]} kg ভারী।`, `শুধু A ও B-র সম্পর্ক${NO}`), both: 'A ও B-র ওজন পাওয়া যায়, কিন্তু C ও D অজানা' },
          { a: sAB, b: st(`The average weight of A and B is ${f(ab / 2)} kg.`, `A ও B-র গড় ওজন ${f(ab / 2)} kg।`, `C ও D-র ওজন জানা নেই${NO}`), both: 'একই তথ্য দুবার (A + B), C ও D অজানা' },
        ],
        trick: 'গড়ের জন্য শুধু মোট ও সংখ্যা লাগে — আলাদা আলাদা ওজন জানার দরকার নেই।',
      });
    },
  },
  {
    id: 'ds_pct', lvl: 1, bn: 'শতাংশ (ছাত্রী সংখ্যা)',
    gen() {
      const N = 20 * ri(2, 15), p = pick([20, 25, 30, 35, 40, 45]), G = (N * p) / 100, Bo = N - G, r = rat(Bo, G);
      const tot = st(`The class has ${N} students.`, `ক্লাসে ${N} জন ছাত্রছাত্রী।`, `ছাত্রীর অংশ জানা নেই${NO}`);
      const pc = st(`${p}% of the students are girls.`, `${p}% ছাত্রী।`, `মোট সংখ্যা জানা নেই${NO}`);
      const boys = st(`There are ${Bo} boys in the class.`, `ক্লাসে ${Bo} জন ছাত্র।`, `ছাত্রীর সম্পর্কে কিছু নেই${NO}`);
      const rt = st(`The ratio of boys to girls is ${r}.`, `ছাত্র : ছাত্রী = ${r}।`, `শুধু অনুপাত, সংখ্যা নয়${NO}`);
      return ds({
        q: ['How many girls are there in a class?', 'একটি ক্লাসে কতজন ছাত্রী আছে?'],
        S: [
          st(`There are ${N} students, of whom ${p}% are girls.`, `${N} জন ছাত্রছাত্রীর ${p}% ছাত্রী।`, `ছাত্রী = ${N} × ${p}/100 = ${G}${OK}`),
          st(`There are ${Bo} boys, and boys form ${100 - p}% of the class.`, `${Bo} জন ছাত্র, যারা ক্লাসের ${100 - p}%।`, `মোট = ${Bo} × 100 ÷ ${100 - p} = ${N}, ছাত্রী = ${G}${OK}`),
          st(`There are ${Bo} boys and the ratio of boys to girls is ${r}.`, `${Bo} জন ছাত্র এবং ছাত্র : ছাত্রী = ${r}।`, `ছাত্রী = ${Bo} × ${r.split(' : ')[1]}/${r.split(' : ')[0]} = ${G}${OK}`),
        ],
        P: [
          { a: tot, b: pc, both: `ছাত্রী = ${N} × ${p}% = ${G}${OK}` },
          { a: boys, b: rt, both: `ছাত্রী = ${Bo} × ${r.split(' : ')[1]}/${r.split(' : ')[0]} = ${G}${OK}` },
          { a: tot, b: st(`There are ${Bo - G} more boys than girls.`, `ছাত্র ছাত্রীর চেয়ে ${Bo - G} জন বেশি।`, `মোট জানা নেই${NO}`), both: `ছাত্রী = (${N} − ${Bo - G}) ÷ 2 = ${G}${OK}` },
        ],
        N: [
          { a: pc, b: rt, both: `${p}% ছাত্রী আর ${r} অনুপাত একই তথ্য — মোট সংখ্যা নেই` },
          { a: boys, b: st('The boys outnumber the girls.', 'ছাত্র ছাত্রীর চেয়ে বেশি।', `কোনো সংখ্যা নেই${NO}`), both: 'ছাত্রী সংখ্যা ছাত্রের চেয়ে কম — এটুকুই জানা, নির্দিষ্ট সংখ্যা নয়' },
        ],
        trick: 'শতাংশ ও অনুপাত একই তথ্যের দুই রূপ — একটা প্রকৃত সংখ্যা (মোট বা কোনো অংশ) না থাকলে উত্তর মেলে না।',
      });
    },
  },
  {
    id: 'ds_age', lvl: 1, bn: 'বয়স',
    gen() {
      const [nE, nB] = pick(NM.slice(1)), B = ri(8, 40), A = B + ri(3, 25), g = gcd(A, B), rA = A / g, rB = B / g, n = ri(2, 10), n2 = ri(2, 12), d = A - B, s = A + B;
      const dif = st(`${nE} is ${d} years older than B.`, `${nB} B-র চেয়ে ${d} বছরের বড়।`, `শুধু বয়সের পার্থক্য${NO}`);
      const sum = st(`The sum of the present ages of ${nE} and B is ${s} years.`, `${nB} ও B-র বর্তমান বয়সের যোগফল ${s} বছর।`, `শুধু যোগফল${NO}`);
      const rto = st(`The ratio of the present ages of ${nE} and B is ${rA} : ${rB}.`, `${nB} ও B-র বর্তমান বয়সের অনুপাত ${rA} : ${rB}।`, `শুধু অনুপাত${NO}`);
      return ds({
        q: [`What is the present age of ${nE}?`, `${nB}-র বর্তমান বয়স কত?`],
        S: [
          st(`${n} years ago, ${nE} was ${A - n} years old.`, `${n} বছর আগে ${nB}-র বয়স ছিল ${A - n} বছর।`, `এখন = ${A - n} + ${n} = ${A}${OK}`),
          st(`After ${n2} years, ${nE} will be ${A + n2} years old.`, `${n2} বছর পরে ${nB}-র বয়স হবে ${A + n2} বছর।`, `এখন = ${A + n2} − ${n2} = ${A}${OK}`),
          st(`${nE} is ${d} years older than B, and B is ${B} years old now.`, `${nB} B-র চেয়ে ${d} বছরের বড়, B-র বয়স এখন ${B}।`, `${B} + ${d} = ${A}${OK}`),
        ],
        P: [
          { a: dif, b: sum, both: `${nE} = (${s} + ${d}) ÷ 2 = ${A}${OK}` },
          { a: rto, b: dif, both: `(${rA} − ${rB})k = ${d} ⇒ k = ${g} ⇒ ${nE} = ${rA} × ${g} = ${A}${OK}` },
          { a: rto, b: sum, both: `${nE} = ${s} × ${rA}/${rA + rB} = ${A}${OK}` },
        ],
        N: [
          { a: rto, b: st(`B's age is ${rB}/${rA} of ${nE}'s age.`, `B-র বয়স ${nB}-র বয়সের ${rB}/${rA} অংশ।`, `এটাও শুধু অনুপাত${NO}`), both: 'দুটো বিবৃতিই একই অনুপাত — আসল বয়স মেলে না' },
          { a: sum, b: st(`The average of their present ages is ${f(s / 2)} years.`, `তাদের বর্তমান বয়সের গড় ${f(s / 2)} বছর।`, `গড় থেকে শুধু যোগফল${NO}`), both: 'গড় × 2 = যোগফল — একই তথ্য দুবার' },
        ],
        trick: 'যোগফল + পার্থক্য, অনুপাত + পার্থক্য, অনুপাত + যোগফল — যেকোনো দুটো স্বাধীন তথ্যে বয়স বের হয়।',
      });
    },
  },
  {
    id: 'ds_rect', lvl: 1, bn: 'আয়তক্ষেত্রের ক্ষেত্রফল',
    gen() {
      const t = pick(TRI), k = ri(1, 4), [w, l, dg] = t.map((x) => x * k), Pm = 2 * (l + w), A = l * w, g = gcd(l, w);
      const per = st(`Its perimeter is ${Pm} cm.`, `পরিসীমা ${Pm} cm।`, `শুধু l + b জানা${NO}`);
      const len = st(`Its length is ${l} cm.`, `দৈর্ঘ্য ${l} cm।`, `প্রস্থ জানা নেই${NO}`);
      const dia = st(`Its diagonal is ${dg} cm.`, `কর্ণ ${dg} cm।`, `শুধু l² + b² জানা${NO}`);
      const br = st(`Its breadth is ${w} cm.`, `প্রস্থ ${w} cm।`, `দৈর্ঘ্য জানা নেই${NO}`);
      const rto = st(`Its length and breadth are in the ratio ${l / g} : ${w / g}.`, `দৈর্ঘ্য : প্রস্থ = ${l / g} : ${w / g}।`, `শুধু অনুপাত${NO}`);
      return ds({
        q: ['What is the area of a rectangle?', 'একটি আয়তক্ষেত্রের ক্ষেত্রফল কত?'],
        S: [
          st(`Its length is ${l} cm and its perimeter is ${Pm} cm.`, `দৈর্ঘ্য ${l} cm, পরিসীমা ${Pm} cm।`, `প্রস্থ = ${Pm / 2} − ${l} = ${w}, ক্ষেত্রফল = ${A}${OK}`),
          st(`Its diagonal is ${dg} cm and its breadth is ${w} cm.`, `কর্ণ ${dg} cm, প্রস্থ ${w} cm।`, `দৈর্ঘ্য = √(${dg * dg} − ${w * w}) = ${l}, ক্ষেত্রফল = ${A}${OK}`),
          st(`Its perimeter is ${Pm} cm and its diagonal is ${dg} cm.`, `পরিসীমা ${Pm} cm, কর্ণ ${dg} cm।`, `2lb = (l + b)² − (l² + b²) = ${(l + w) ** 2} − ${dg * dg} = ${2 * A} ⇒ ক্ষেত্রফল ${A}${OK}`),
        ],
        P: [
          { a: per, b: len, both: `প্রস্থ = ${Pm / 2} − ${l} = ${w} ⇒ ক্ষেত্রফল = ${A} cm²${OK}` },
          { a: dia, b: br, both: `দৈর্ঘ্য = √(${dg * dg} − ${w * w}) = ${l} ⇒ ক্ষেত্রফল = ${A} cm²${OK}` },
          { a: per, b: dia, both: `2lb = ${(l + w) ** 2} − ${dg * dg} = ${2 * A} ⇒ ক্ষেত্রফল = ${A} cm²${OK}` },
          { a: rto, b: per, both: `l = ${Pm / 2} × ${l / g}/${(l + w) / g} = ${l}, b = ${w} ⇒ ${A} cm²${OK}` },
        ],
        N: [
          { a: rto, b: st(`Its length is ${l / g}/${w / g} times its breadth.`, `দৈর্ঘ্য প্রস্থের ${l / g}/${w / g} গুণ।`, `এটাও শুধু অনুপাত${NO}`), both: 'একই অনুপাত দুবার — কোনো দৈর্ঘ্য জানা নেই' },
          { a: per, b: st(`The sum of its length and breadth is ${l + w} cm.`, `দৈর্ঘ্য ও প্রস্থের যোগফল ${l + w} cm।`, `শুধু l + b${NO}`), both: 'পরিসীমা ÷ 2 = l + b — একই তথ্য দুবার' },
        ],
        trick: 'ফাঁদ: পরিসীমা + কর্ণ একসাথে যথেষ্ট, কারণ (l + b)² − (l² + b²) = 2lb — l, b আলাদা করে বের করতে হয় না।',
      });
    },
  },
  {
    id: 'ds_pl', lvl: 2, bn: 'লাভ-ক্ষতি',
    gen() {
      const c = 20 * ri(5, 50), p = pick([10, 20, 25, 30, 40, 50]), s = (c * (100 + p)) / 100, g = gcd(100 + p, 100), x = (100 + p) / g, y = 100 / g;
      const cp = st(`Its cost price is ₹${f(c)}.`, `CP ₹${f(c)}।`, `SP বা লাভ জানা নেই${NO}`);
      const sp = st(`It is sold for ₹${f(s)}.`, `SP ₹${f(s)}।`, `CP জানা নেই${NO}`);
      const dd = [10, 20, 25, 5].find((q) => Number.isInteger((s * 100) / (100 - q))), M = dd ? (s * 100) / (100 - dd) : 0;
      const P = [
        { a: cp, b: sp, both: `লাভ = ${f(s - c)}, P% = ${f(s - c)} ÷ ${f(c)} × 100 = ${p}%${OK}` },
        { a: cp, b: st(`The profit earned is ₹${f(s - c)}.`, `লাভ ₹${f(s - c)}।`, `CP জানা নেই${NO}`), both: `P% = ${f(s - c)} ÷ ${f(c)} × 100 = ${p}%${OK}` },
      ];
      if (dd) P.push({ a: st(`Its marked price is ₹${f(M)} and a discount of ${dd}% is given.`, `MP ₹${f(M)}, ছাড় ${dd}%।`, `SP = ₹${f(s)} পাওয়া যায়, কিন্তু CP নেই${NO}`), b: cp, both: `SP = ${f(M)} × ${100 - dd}% = ${f(s)} ⇒ P% = ${p}%${OK}` });
      const mu = pick([20, 40, 60]);
      return ds({
        q: ['What is the profit percentage on an article?', 'একটি জিনিস বিক্রি করে শতকরা লাভ কত?'],
        S: [
          st(`Its cost price is ₹${f(c)} and it is sold for ₹${f(s)}.`, `CP ₹${f(c)} ও SP ₹${f(s)}।`, `P% = ${f(s - c)} ÷ ${f(c)} × 100 = ${p}%${OK}`),
          st(`It is sold for ₹${f(s)}, earning a profit of ₹${f(s - c)}.`, `SP ₹${f(s)}, লাভ ₹${f(s - c)}।`, `CP = ${f(s)} − ${f(s - c)} = ${f(c)} ⇒ P% = ${p}%${OK}`),
          st(`The cost price of ${x} such articles equals the selling price of ${y} articles.`, `${x}টির CP = ${y}টির SP।`, `P% = (${x} − ${y}) ÷ ${y} × 100 = ${p}%${OK}`),
        ],
        P,
        N: [
          { a: cp, b: st(`It is marked ${mu}% above the cost price.`, `MP, CP-র চেয়ে ${mu}% বেশি।`, `ছাড় কত জানা নেই${NO}`), both: 'MP জানা গেলেও ছাড় অজানা, তাই SP অজানা' },
          { a: sp, b: st('A discount is given on the marked price.', 'MP-র উপর ছাড় দেওয়া হয়।', `কোনো সংখ্যা নেই${NO}`), both: 'CP কোথাও নেই — লাভ% বের হয় না' },
        ],
        trick: '"x টির CP = y টির SP" একাই যথেষ্ট: লাভ% = (x − y)/y × 100 — কোনো টাকার অঙ্ক লাগে না।',
      });
    },
  },
  {
    id: 'ds_si', lvl: 2, bn: 'সরল সুদের হার',
    gen() {
      const P0 = 100 * ri(5, 100), R = pick([4, 5, 6, 8, 10, 12, 15]), T0 = ri(2, 5), I = (P0 * R * T0) / 100, A = P0 + I;
      const t1 = ri(2, 4), t2 = t1 + ri(2, 4), A1 = P0 + (P0 * R * t1) / 100, A2 = P0 + (P0 * R * t2) / 100, Iy = (P0 * R) / 100;
      const SS = [
        st(`A sum of ₹${f(P0)} amounts to ₹${f(A)} in ${T0} years at simple interest.`, `₹${f(P0)} সরল সুদে ${T0} বছরে ₹${f(A)} হয়।`, `SI = ${f(I)}, R = ${f(I)} × 100 ÷ (${f(P0)} × ${T0}) = ${R}%${OK}`),
        st(`The simple interest on ₹${f(P0)} for ${T0} years is ₹${f(I)}.`, `₹${f(P0)}-এর ${T0} বছরের সরল সুদ ₹${f(I)}।`, `R = ${f(I)} × 100 ÷ (${f(P0)} × ${T0}) = ${R}%${OK}`),
        st(`At simple interest a sum amounts to ₹${f(A1)} in ${t1} years and to ₹${f(A2)} in ${t2} years.`, `সরল সুদে একটি টাকা ${t1} বছরে ₹${f(A1)} ও ${t2} বছরে ₹${f(A2)} হয়।`, `বছরে সুদ = ${f(A2 - A1)} ÷ ${t2 - t1} = ${f(Iy)}, P = ${f(A1)} − ${t1} × ${f(Iy)} = ${f(P0)}, R = ${R}%${OK}`),
      ];
      if (100 % R === 0) SS.push(st(`A sum doubles itself in ${100 / R} years at simple interest.`, `সরল সুদে একটি টাকা ${100 / R} বছরে দ্বিগুণ হয়।`, `SI = P, R = 100 ÷ ${100 / R} = ${R}%${OK}`));
      return ds({
        q: ['What is the rate of simple interest per annum?', 'বার্ষিক সরল সুদের হার কত?'],
        S: SS,
        P: [
          { a: st(`The principal is ₹${f(P0)}.`, `আসল ₹${f(P0)}।`, `সুদ বা সময়ের তথ্য নেই${NO}`), b: st(`The amount after ${T0} years is ₹${f(A)}.`, `${T0} বছর পর সমূল ₹${f(A)}।`, `আসল জানা নেই${NO}`), both: `SI = ${f(I)} ⇒ R = ${R}%${OK}` },
          { a: st(`The amount after ${t1} years is ₹${f(A1)}.`, `${t1} বছর পর সমূল ₹${f(A1)}।`, `আসল ও হার দুটোই অজানা${NO}`), b: st(`The amount after ${t2} years is ₹${f(A2)}.`, `${t2} বছর পর সমূল ₹${f(A2)}।`, `আসল ও হার দুটোই অজানা${NO}`), both: `বছরে সুদ ${f(Iy)}, P = ${f(P0)} ⇒ R = ${R}%${OK}` },
        ],
        N: [
          { a: st(`The principal is ₹${f(P0)}.`, `আসল ₹${f(P0)}।`, `সুদের তথ্য নেই${NO}`), b: st(`The sum was lent for ${T0} years.`, `টাকাটা ${T0} বছরের জন্য ধার দেওয়া হয়।`, `সুদের তথ্য নেই${NO}`), both: 'P ও T জানা, কিন্তু সুদ বা সমূল নেই' },
          { a: st(`The simple interest for ${T0} years is ₹${f(I)}.`, `${T0} বছরের সরল সুদ ₹${f(I)}।`, `আসল জানা নেই${NO}`), b: st(`The simple interest for 1 year is ₹${f(Iy)}.`, `1 বছরের সরল সুদ ₹${f(Iy)}।`, `আসল জানা নেই${NO}`), both: 'দুটোই একই তথ্য (বছরে সুদ) — আসল অজানা' },
        ],
        trick: 'দুটো ভিন্ন সময়ের সমূল দিলে: পার্থক্য ÷ বছরের পার্থক্য = বার্ষিক সুদ — সেখান থেকে P ও R দুটোই।',
      });
    },
  },
  {
    id: 'ds_speed', lvl: 2, bn: 'ট্রেনের দৈর্ঘ্য',
    gen() {
      const k = ri(2, 6), v = 18 * k, ms = 5 * k, t = ri(6, 20), L = ms * t, tp = t + ri(5, 20), p = ms * (tp - t);
      const spd = st(`The speed of the train is ${v} km/h.`, `ট্রেনের গতিবেগ ${v} km/h।`, `সময়/দূরত্ব নেই${NO}`);
      const pole = st(`The train crosses a pole in ${t} seconds.`, `ট্রেনটি একটি খুঁটি ${t} সেকেন্ডে পার হয়।`, `গতিবেগ জানা নেই${NO}`);
      const plat = st(`The train crosses a ${p} m long platform in ${tp} seconds.`, `ট্রেনটি ${p} m লম্বা প্ল্যাটফর্ম ${tp} সেকেন্ডে পার হয়।`, `L + ${p} = গতি × ${tp}, দুই অজানা${NO}`);
      return ds({
        q: ['What is the length of the train?', 'ট্রেনটির দৈর্ঘ্য কত?'],
        S: [
          st(`Running at ${v} km/h, the train crosses a pole in ${t} seconds.`, `${v} km/h বেগে ট্রেনটি একটি খুঁটি ${t} সেকেন্ডে পার হয়।`, `L = ${v} × 5/18 × ${t} = ${ms} × ${t} = ${L} m${OK}`),
          st(`It crosses a pole in ${t} seconds and a ${p} m long platform in ${tp} seconds.`, `খুঁটি ${t} সেকেন্ডে এবং ${p} m প্ল্যাটফর্ম ${tp} সেকেন্ডে পার হয়।`, `গতি = ${p} ÷ (${tp} − ${t}) = ${ms} m/s ⇒ L = ${ms} × ${t} = ${L} m${OK}`),
        ],
        P: [
          { a: spd, b: pole, both: `L = ${ms} m/s × ${t} = ${L} m${OK}` },
          { a: pole, b: plat, both: `গতি = ${p} ÷ ${tp - t} = ${ms} m/s ⇒ L = ${L} m${OK}` },
          { a: spd, b: plat, both: `L = ${ms} × ${tp} − ${p} = ${L} m${OK}` },
        ],
        N: [
          { a: spd, b: st(`The train crosses a platform in ${tp} seconds.`, `ট্রেনটি একটি প্ল্যাটফর্ম ${tp} সেকেন্ডে পার হয়।`, `প্ল্যাটফর্মের দৈর্ঘ্য জানা নেই${NO}`), both: `L + প্ল্যাটফর্ম = ${ms * tp} m — দুটো আলাদা হয় না` },
          { a: pole, b: st(`The train is ${v - 18} km/h faster than a goods train.`, `ট্রেনটি একটি মালগাড়ির চেয়ে ${v - 18} km/h দ্রুত।`, `মালগাড়ির গতি জানা নেই${NO}`), both: 'ট্রেনের গতি তবুও অজানা' },
        ],
        trick: 'খুঁটি পার হতে ট্রেন নিজের দৈর্ঘ্য যায়; প্ল্যাটফর্মে L + প্ল্যাটফর্ম। দুই সময়ের পার্থক্য = প্ল্যাটফর্ম ÷ গতি।',
      });
    },
  },
  {
    id: 'ds_work', lvl: 2, bn: 'কাজ ও সময়',
    gen() {
      const base = [[12, 24], [10, 15], [20, 30], [6, 12], [18, 9], [24, 8], [40, 10], [36, 12], [28, 21], [60, 30], [45, 30], [14, 35], [16, 48], [20, 5], [15, 10], [30, 20], [9, 18], [8, 24], [10, 40], [12, 36], [21, 28], [30, 60], [35, 14], [48, 16], [5, 20]];
      const [a0, b0] = pick(base), m = ri(1, 3), a = a0 * m, b = b0 * m, T = (a * b) / (a + b), g = gcd(a, b);
      const dv = [2, 3, 4, 5, 6].find((q) => a % q === 0) || a, x = ri(2, b - 1);
      const bAl = st(`B alone can do the work in ${b} days.`, `B একা কাজটি ${b} দিনে করে।`, `A-র সম্পর্কে কিছু নেই${NO}`);
      const tog = st(`A and B together can do the work in ${f(T)} days.`, `A ও B একসাথে কাজটি ${f(T)} দিনে করে।`, `B-র হার জানা নেই${NO}`);
      return ds({
        q: ['In how many days can A alone complete a piece of work?', 'A একা কাজটি কত দিনে শেষ করবে?'],
        S: [
          st(`B alone can do it in ${b} days, and A and B together can do it in ${f(T)} days.`, `B একা ${b} দিনে, A ও B একসাথে ${f(T)} দিনে করে।`, `A-র 1 দিনের কাজ = 1/${f(T)} − 1/${b} = 1/${a} ⇒ ${a} দিন${OK}`),
          st(`A can complete 1/${dv} of the work in ${a / dv} days.`, `A কাজের 1/${dv} অংশ ${a / dv} দিনে করে।`, `পুরো কাজ = ${a / dv} × ${dv} = ${a} দিন${OK}`),
        ],
        P: [
          { a: bAl, b: tog, both: `1/${f(T)} − 1/${b} = 1/${a} ⇒ ${a} দিন${OK}` },
          { a: tog, b: st(`The efficiencies of A and B are in the ratio ${b / g} : ${a / g}.`, `A ও B-র কর্মদক্ষতার অনুপাত ${b / g} : ${a / g}।`, `শুধু অনুপাত${NO}`), both: `A = ${f(T)} × (${b / g} + ${a / g}) ÷ ${b / g} = ${a} দিন${OK}` },
        ],
        N: [
          { a: tog, b: st(`${a < b ? 'A' : 'B'} is more efficient than ${a < b ? 'B' : 'A'}.`, `${a < b ? 'A' : 'B'}, ${a < b ? 'B' : 'A'}-র চেয়ে বেশি দক্ষ।`, `কোনো সংখ্যা নেই${NO}`), both: 'একসাথের সময় জানা, কিন্তু ভাগাভাগি জানা নেই' },
          { a: bAl, b: st(`B and C together can do the work in ${x} days.`, `B ও C একসাথে কাজটি ${x} দিনে করে।`, `A-র সম্পর্কে কিছু নেই${NO}`), both: 'C-র হার পাওয়া যায়, কিন্তু A-র নয়' },
        ],
        trick: 'A-র সময় বের করতে A-র হার বা (A+B)-র হার ও B-র হার লাগে; C এলে তা অপ্রাসঙ্গিক।',
      });
    },
  },
  {
    id: 'ds_ratio', lvl: 2, bn: 'অনুপাত ও ভাগ',
    gen() {
      let x, y, z; do { [x, y, z] = [ri(1, 7), ri(1, 7), ri(1, 7)]; } while (new Set([x, y, z]).size < 3 || gcd(gcd(x, y), z) !== 1);
      const u = 50 * ri(2, 40), A = x * u, B = y * u, C = z * u, tot = A + B + C, mx = ['A', 'B', 'C'][[x, y, z].indexOf(Math.max(x, y, z))];
      const ttl = st(`The total amount is ₹${f(tot)}.`, `মোট টাকা ₹${f(tot)}।`, `ভাগের নিয়ম জানা নেই${NO}`);
      const r3 = st(`The shares of A, B and C are in the ratio ${x} : ${y} : ${z}.`, `A : B : C = ${x} : ${y} : ${z}।`, `শুধু অনুপাত${NO}`);
      return ds({
        q: ['An amount is divided among A, B and C. What is A\'s share?', 'একটি টাকা A, B ও C-র মধ্যে ভাগ করা হয়। A-র ভাগ কত?'],
        S: [
          st(`₹${f(tot)} is divided among them in the ratio ${x} : ${y} : ${z}.`, `₹${f(tot)} কে ${x} : ${y} : ${z} অনুপাতে ভাগ করা হয়।`, `A = ${f(tot)} × ${x}/${x + y + z} = ${f(A)}${OK}`),
          st(`B gets ₹${f(B)} and A : B = ${rat(x, y)}.`, `B পায় ₹${f(B)} এবং A : B = ${rat(x, y)}।`, `A = ${f(B)} × ${x}/${y} = ${f(A)}${OK}`),
          st(`Out of a total of ₹${f(tot)}, B and C together get ₹${f(B + C)}.`, `মোট ₹${f(tot)}-এর মধ্যে B ও C মিলে পায় ₹${f(B + C)}।`, `A = ${f(tot)} − ${f(B + C)} = ${f(A)}${OK}`),
        ],
        P: [
          { a: ttl, b: r3, both: `A = ${f(tot)} × ${x}/${x + y + z} = ${f(A)}${OK}` },
          { a: st(`B gets ₹${f(B)}.`, `B পায় ₹${f(B)}।`, `A-র সাথে সম্পর্ক নেই${NO}`), b: st(`A : B = ${rat(x, y)}.`, `A : B = ${rat(x, y)}।`, `শুধু অনুপাত${NO}`), both: `A = ${f(B)} × ${x}/${y} = ${f(A)}${OK}` },
          { a: ttl, b: st(`B and C together get ₹${f(B + C)}.`, `B ও C মিলে পায় ₹${f(B + C)}।`, `মোট জানা নেই${NO}`), both: `A = ${f(tot)} − ${f(B + C)} = ${f(A)}${OK}` },
        ],
        N: [
          { a: r3, b: st(`${mx} gets the largest share.`, `${mx} সবচেয়ে বেশি পায়।`, `কোনো টাকার অঙ্ক নেই${NO}`), both: 'অনুপাত জানা, কিন্তু কোনো প্রকৃত টাকা নেই' },
          { a: ttl, b: st(`C gets ₹${f(C)}.`, `C পায় ₹${f(C)}।`, `শুধু C-র ভাগ${NO}`), both: `A + B = ${f(A + B)} জানা যায়, কিন্তু A আলাদা হয় না` },
          { a: st(`A : B = ${rat(x, y)}.`, `A : B = ${rat(x, y)}।`, `শুধু অনুপাত${NO}`), b: st(`B : C = ${rat(y, z)}.`, `B : C = ${rat(y, z)}।`, `শুধু অনুপাত${NO}`), both: 'দুটো মিলে শুধু A : B : C পাওয়া যায় — টাকা নেই' },
        ],
        trick: 'অনুপাত যত খুশি দাও, অন্তত একটা প্রকৃত মান (মোট বা কারো ভাগ) না থাকলে উত্তর হয় না।',
      });
    },
  },
  {
    id: 'ds_lin', lvl: 2, bn: 'সমীকরণ (x-এর মান)',
    gen() {
      const x = ri(1, 15), y = ri(1, 15), z = ri(1, 15);
      let a1, b1, a2, b2; do { [a1, b1, a2, b2] = [ri(1, 6), ri(1, 6), ri(1, 6), ri(1, 6)]; } while (a1 * b2 === a2 * b1);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y, k = ri(2, 9), mm = ri(1, 20), cx = (q) => (q === 1 ? '' : q);
      const e1 = `${cx(a1)}x + ${cx(b1)}y = ${c1}`, e2 = `${cx(a2)}x + ${cx(b2)}y = ${c2}`, eq = (e) => st(`${e}.`, `${e}।`, `এক সমীকরণে দুই অজানা${NO}`);
      const d = x - y;
      return ds({
        q: ['What is the value of x?', 'x-এর মান কত?'],
        S: [
          st(`${e1} and ${e2}.`, `${e1} এবং ${e2}।`, `দুটো স্বাধীন সমীকরণ (${a1}×${b2} ≠ ${a2}×${b1}) ⇒ x = ${x}${OK}`),
          st(`${k}x − ${mm} = ${S(k * x - mm)}.`, `${k}x − ${mm} = ${S(k * x - mm)}।`, `x = (${S(k * x - mm)} + ${mm}) ÷ ${k} = ${x}${OK}`),
        ],
        P: [
          { a: eq(e1), b: eq(e2), both: `সমাধান করে x = ${x}${OK}` },
          { a: st(`x² = ${x * x}.`, `x² = ${x * x}।`, `x = ±${x}, দুটো মান${NO}`), b: st('x is positive.', 'x ধনাত্মক।', `কোনো মান নেই${NO}`), both: `x = +${x}${OK}` },
          { a: st(`x + y = ${x + y}.`, `x + y = ${x + y}।`, `দুই অজানা${NO}`), b: st(`x − y = ${S(d)}.`, `x − y = ${S(d)}।`, `দুই অজানা${NO}`), both: `x = (${x + y} ${d < 0 ? '−' : '+'} ${Math.abs(d)}) ÷ 2 = ${x}${OK}` },
        ],
        N: [
          { a: eq(e1), b: st(`${2 * a1}x + ${2 * b1}y = ${2 * c1}.`, `${2 * a1}x + ${2 * b1}y = ${2 * c1}।`, `এক সমীকরণে দুই অজানা${NO}`), both: 'II = 2 × I — একই সমীকরণ, স্বাধীন নয়' },
          { a: st(`x + y = ${x + y}.`, `x + y = ${x + y}।`, `দুই অজানা${NO}`), b: st(`y + z = ${y + z}.`, `y + z = ${y + z}।`, `দুই অজানা${NO}`), both: 'তিন অজানা (x, y, z), দুটো সমীকরণ — যথেষ্ট নয়' },
          { a: st(`x² = ${x * x}.`, `x² = ${x * x}।`, `x = ±${x}${NO}`), b: st('x is an integer.', 'x একটি পূর্ণসংখ্যা।', `কোনো মান নেই${NO}`), both: `+${x} ও −${x} দুটোই পূর্ণসংখ্যা` },
        ],
        trick: 'একটা সমীকরণ অন্যটার গুণিতক হলে তা নতুন তথ্য নয়; x² থেকে ±x — চিহ্ন না জানলে যথেষ্ট নয়।',
      });
    },
  },
  {
    id: 'ds_circle', lvl: 2, bn: 'বৃত্তের ক্ষেত্রফল',
    gen() {
      const r = 7 * ri(1, 6), C = (44 * r) / 7, A = (22 * r * r) / 7;
      const ins = st('The circle is inscribed in a square.', 'বৃত্তটি একটি বর্গক্ষেত্রের ভেতরে অন্তর্লিখিত।', `কোনো মাপ নেই${NO}`);
      return ds({
        q: ['What is the area of a circle? (π = 22/7)', 'একটি বৃত্তের ক্ষেত্রফল কত? (π = 22/7)'],
        S: [
          st(`Its circumference is ${C} cm.`, `পরিধি ${C} cm।`, `r = ${C} × 7 ÷ 44 = ${r} ⇒ ক্ষেত্রফল = ${A} cm²${OK}`),
          st(`Its diameter is ${2 * r} cm.`, `ব্যাস ${2 * r} cm।`, `r = ${r} ⇒ ক্ষেত্রফল = ${A} cm²${OK}`),
          st(`The area of the square inscribed in it is ${2 * r * r} cm².`, `বৃত্তের ভেতরে অন্তর্লিখিত বর্গের ক্ষেত্রফল ${2 * r * r} cm²।`, `বর্গ = (2r)²/2 = 2r² ⇒ r² = ${r * r} ⇒ ক্ষেত্রফল ${A} cm²${OK}`),
        ],
        P: [
          { a: ins, b: st(`The perimeter of that square is ${8 * r} cm.`, `ওই বর্গের পরিসীমা ${8 * r} cm।`, `বৃত্তের সাথে সম্পর্ক জানা নেই${NO}`), both: `বর্গের বাহু = ${2 * r} = ব্যাস ⇒ r = ${r}, ক্ষেত্রফল ${A}${OK}` },
          { a: st('Its radius equals the side of an equilateral triangle.', 'এর ব্যাসার্ধ একটি সমবাহু ত্রিভুজের বাহুর সমান।', `ত্রিভুজের মাপ নেই${NO}`), b: st(`The perimeter of that triangle is ${3 * r} cm.`, `ওই ত্রিভুজের পরিসীমা ${3 * r} cm।`, `বৃত্তের সাথে সম্পর্ক জানা নেই${NO}`), both: `বাহু = ${r} = r ⇒ ক্ষেত্রফল ${A}${OK}` },
        ],
        N: [
          { a: ins, b: st('The area of the square is more than the area of the circle.', 'বর্গের ক্ষেত্রফল বৃত্তের চেয়ে বেশি।', `সবসময়ই সত্য, মাপ নেই${NO}`), both: 'কোনো সংখ্যা নেই' },
          { a: st('Its radius is a multiple of 7 cm.', 'ব্যাসার্ধ 7 cm-এর গুণিতক।', `অনেক মান সম্ভব${NO}`), b: st(`Its diameter is less than ${2 * r + 20} cm.`, `ব্যাস ${2 * r + 20} cm-এর কম।`, `শুধু সীমা${NO}`), both: `r = ${r > 7 ? `${r - 7}, ${r}` : `${r}`}, ${r + 7} … একাধিক মান সম্ভব` },
        ],
        trick: 'বৃত্তে একটা মাপই যথেষ্ট: r, d, পরিধি, ক্ষেত্রফল বা অন্তর্লিখিত/পরিলিখিত বর্গের কোনো মাপ।',
      });
    },
  },
  {
    id: 'ds_ci', lvl: 3, bn: 'চক্রবৃদ্ধি সুদ (CI − SI)',
    gen() {
      const P0 = 100 * ri(10, 200), R = pick([4, 5, 8, 10, 15, 20]), SI2 = (2 * P0 * R) / 100, D = (P0 * R * R) / 10000, CI = SI2 + D;
      const rt = st(`The rate of interest is ${R}% per annum.`, `সুদের হার বার্ষিক ${R}%।`, `আসল জানা নেই${NO}`);
      const si = st(`The simple interest on it for 2 years is ₹${f(SI2)}.`, `2 বছরের সরল সুদ ₹${f(SI2)}।`, `হার জানা নেই${NO}`);
      const df = st(`The difference between CI and SI on it for 2 years is ₹${f(D)}.`, `2 বছরের CI ও SI-এর পার্থক্য ₹${f(D)}।`, `আসল ও হার দুটোই অজানা${NO}`);
      return ds({
        q: ['What is the compound interest on a sum for 2 years, compounded annually?', 'একটি টাকার উপর 2 বছরের চক্রবৃদ্ধি সুদ (বার্ষিক) কত?'],
        S: [
          st(`The simple interest on it for 2 years at ${R}% per annum is ₹${f(SI2)}.`, `বার্ষিক ${R}% হারে 2 বছরের সরল সুদ ₹${f(SI2)}।`, `P = ${f(SI2)} × 100 ÷ (2 × ${R}) = ${f(P0)} ⇒ CI = ${f(CI)}${OK}`),
          st(`For 2 years, CI − SI on it is ₹${f(D)} and SI is ₹${f(SI2)}.`, `2 বছরে CI − SI = ₹${f(D)} এবং SI = ₹${f(SI2)}।`, `CI = SI + (CI − SI) = ${f(SI2)} + ${f(D)} = ${f(CI)}${OK}`),
          st(`The sum is ₹${f(P0)} and the rate is ${R}% per annum.`, `আসল ₹${f(P0)}, হার বার্ষিক ${R}%।`, `CI = ${f(P0)} × [(1 + ${R}/100)² − 1] = ${f(CI)}${OK}`),
        ],
        P: [
          { a: st(`The sum is ₹${f(P0)}.`, `আসল ₹${f(P0)}।`, `হার জানা নেই${NO}`), b: rt, both: `CI = ${f(P0)} × [(1 + ${R}/100)² − 1] = ${f(CI)}${OK}` },
          { a: si, b: rt, both: `P = ${f(P0)} ⇒ CI = ${f(CI)}${OK}` },
          { a: df, b: rt, both: `P = ${f(D)} ÷ (${R}/100)² = ${f(P0)} ⇒ CI = ${f(CI)}${OK}` },
          { a: df, b: si, both: `CI = SI + পার্থক্য = ${f(SI2)} + ${f(D)} = ${f(CI)}${OK}` },
        ],
        N: [
          { a: rt, b: st('Interest is compounded annually.', 'সুদ বার্ষিক চক্রবৃদ্ধি।', `কোনো টাকার অঙ্ক নেই${NO}`), both: 'হার জানা, আসল অজানা' },
          { a: si, b: st(`The simple interest on it for 1 year is ₹${f(SI2 / 2)}.`, `1 বছরের সরল সুদ ₹${f(SI2 / 2)}।`, `হার জানা নেই${NO}`), both: 'একই তথ্য দুবার — P × R জানা, কিন্তু আলাদা করে P ও R নয়' },
        ],
        trick: '2 বছরে CI = SI + P(R/100)²; আর (CI − SI) ÷ SI = R/200 — তাই পার্থক্য ও SI একসাথে থাকলে সব বের হয়।',
      });
    },
  },
  {
    id: 'ds_boat', lvl: 3, bn: 'নৌকা ও স্রোত',
    gen() {
      const b = ri(6, 25), s = ri(1, b - 2), D = b + s, U = b - s, t1 = ri(1, 5), t2 = ri(1, 5), d1 = D * t1, d2 = U * t2;
      const dn = st(`Its downstream speed is ${D} km/h.`, `স্রোতের অনুকূলে বেগ ${D} km/h।`, `স্রোতের বেগ জানা নেই${NO}`);
      const sw = st(`The speed of the stream is ${s} km/h.`, `স্রোতের বেগ ${s} km/h।`, `নৌকার কোনো তথ্য নেই${NO}`);
      const up = st(`It goes ${d2} km upstream in ${t2} hours.`, `স্রোতের প্রতিকূলে ${d2} km যায় ${t2} ঘণ্টায়।`, `U = ${U}, কিন্তু স্রোত অজানা${NO}`);
      const dw = st(`It goes ${d1} km downstream in ${t1} hours.`, `স্রোতের অনুকূলে ${d1} km যায় ${t1} ঘণ্টায়।`, `D = ${D}, কিন্তু স্রোত অজানা${NO}`);
      return ds({
        q: ['What is the speed of a boat in still water?', 'স্থির জলে নৌকার বেগ কত?'],
        S: [
          st(`The boat goes ${d1} km downstream in ${t1} hours and ${d2} km upstream in ${t2} hours.`, `নৌকা অনুকূলে ${d1} km ${t1} ঘণ্টায় এবং প্রতিকূলে ${d2} km ${t2} ঘণ্টায় যায়।`, `D = ${D}, U = ${U} ⇒ b = (${D} + ${U}) ÷ 2 = ${b}${OK}`),
          st(`Its downstream speed is ${D} km/h and its upstream speed is ${U} km/h.`, `অনুকূলে ${D} km/h ও প্রতিকূলে ${U} km/h।`, `b = (${D} + ${U}) ÷ 2 = ${b} km/h${OK}`),
          st(`Its downstream speed is ${D} km/h and the stream flows at ${s} km/h.`, `অনুকূলে ${D} km/h ও স্রোত ${s} km/h।`, `b = ${D} − ${s} = ${b} km/h${OK}`),
        ],
        P: [
          { a: dn, b: sw, both: `b = ${D} − ${s} = ${b} km/h${OK}` },
          { a: up, b: sw, both: `b = ${U} + ${s} = ${b} km/h${OK}` },
          { a: dw, b: up, both: `b = (${D} + ${U}) ÷ 2 = ${b} km/h${OK}` },
        ],
        N: [
          { a: sw, b: st('The boat is faster than the stream.', 'নৌকার বেগ স্রোতের চেয়ে বেশি।', `কোনো সংখ্যা নেই${NO}`), both: 'নৌকার বেগ স্রোতের বেশি — নির্দিষ্ট মান নয়' },
          { a: dn, b: dw, both: 'দুটোই অনুকূলের বেগ — b + s জানা, আলাদা নয়' },
        ],
        trick: 'b = (D + U)/2, s = (D − U)/2 — D ও U দুটো, বা যেকোনো একটা আর স্রোতের বেগ লাগে।',
      });
    },
  },
  {
    id: 'ds_tri', lvl: 3, bn: 'সমকোণী ত্রিভুজের ক্ষেত্রফল',
    gen() {
      const t = pick(TRI), k = ri(1, 3), [a, b, c] = t.map((x) => x * k), Ar = (a * b) / 2, p = a + b + c, g = gcd(a, b);
      const hy = st(`Its hypotenuse is ${c} cm.`, `অতিভুজ ${c} cm।`, `অন্য বাহু জানা নেই${NO}`);
      const leg = st(`One of the sides containing the right angle is ${a} cm.`, `সমকোণ সংলগ্ন একটি বাহু ${a} cm।`, `অন্য বাহু জানা নেই${NO}`);
      const per = st(`Its perimeter is ${p} cm.`, `পরিসীমা ${p} cm।`, `শুধু যোগফল${NO}`);
      const rl = st(`The two shorter sides are in the ratio ${a / g} : ${b / g}.`, `ছোট দুই বাহুর অনুপাত ${a / g} : ${b / g}।`, `শুধু অনুপাত${NO}`);
      return ds({
        q: ['What is the area of a right-angled triangle?', 'একটি সমকোণী ত্রিভুজের ক্ষেত্রফল কত?'],
        S: [
          st(`Its hypotenuse is ${c} cm and one of the other sides is ${a} cm.`, `অতিভুজ ${c} cm ও একটি বাহু ${a} cm।`, `অন্য বাহু = √(${c * c} − ${a * a}) = ${b} ⇒ ক্ষেত্রফল ${f(Ar)}${OK}`),
          st(`Its perimeter is ${p} cm and its hypotenuse is ${c} cm.`, `পরিসীমা ${p} cm ও অতিভুজ ${c} cm।`, `a + b = ${a + b}, 2ab = ${(a + b) ** 2} − ${c * c} = ${2 * a * b} ⇒ ক্ষেত্রফল = ${f(Ar)}${OK}`),
          st(`Its shorter sides are in the ratio ${a / g} : ${b / g} and its hypotenuse is ${c} cm.`, `ছোট দুই বাহুর অনুপাত ${a / g} : ${b / g} ও অতিভুজ ${c} cm।`, `বাহু ${a / g}k, ${b / g}k, অতিভুজ ${c / g}k = ${c} ⇒ k = ${g} ⇒ ক্ষেত্রফল ${f(Ar)}${OK}`),
        ],
        P: [
          { a: hy, b: leg, both: `অন্য বাহু ${b} ⇒ ক্ষেত্রফল = ½ × ${a} × ${b} = ${f(Ar)}${OK}` },
          { a: per, b: hy, both: `a + b = ${a + b} ⇒ ab = (${(a + b) ** 2} − ${c * c}) ÷ 2 = ${a * b} ⇒ ক্ষেত্রফল ${f(Ar)}${OK}` },
          { a: rl, b: hy, both: `k = ${g} ⇒ বাহু ${a}, ${b} ⇒ ক্ষেত্রফল ${f(Ar)}${OK}` },
        ],
        N: [
          { a: hy, b: st('The hypotenuse is its longest side.', 'অতিভুজই বৃহত্তম বাহু।', `সবসময় সত্য${NO}`), both: 'নতুন কোনো তথ্য নেই — একটা বাহুই জানা' },
          { a: rl, b: st(`Its sides are in the ratio ${a / gcd(g, c)} : ${b / gcd(g, c)} : ${c / gcd(g, c)}.`, `বাহুগুলোর অনুপাত ${a / gcd(g, c)} : ${b / gcd(g, c)} : ${c / gcd(g, c)}।`, `শুধু অনুপাত${NO}`), both: 'দুটোই অনুপাত — আকার জানা, মাপ নয়' },
        ],
        trick: 'পরিসীমা + অতিভুজ একসাথে যথেষ্ট: (a + b)² − c² = 2ab, তাই ক্ষেত্রফল = [(p − c)² − c²] ÷ 4।',
      });
    },
  },
  {
    id: 'ds_digit', lvl: 3, bn: 'দুই অঙ্কের সংখ্যা',
    gen() {
      let t, u; do { u = ri(1, 8); t = u + ri(1, 7); } while (t > 9);
      const s = t + u, d = t - u, n = 10 * t + u;
      const sm = st(`The sum of its digits is ${s}.`, `অঙ্ক দুটির যোগফল ${s}।`, `একাধিক সংখ্যা সম্ভব${NO}`);
      const rv = st(`The number exceeds the number formed by reversing its digits by ${9 * d}.`, `সংখ্যাটি অঙ্ক উল্টে পাওয়া সংখ্যার চেয়ে ${9 * d} বেশি।`, `শুধু দশক − একক = ${d}${NO}`);
      const df = st(`The tens digit exceeds the units digit by ${d}.`, `দশকের অঙ্ক এককের চেয়ে ${d} বেশি।`, `একাধিক সংখ্যা সম্ভব${NO}`);
      return ds({
        q: ['What is the two-digit number?', 'দুই অঙ্কের সংখ্যাটি কত?'],
        S: [
          st(`The sum of its digits is ${s} and the tens digit exceeds the units digit by ${d}.`, `অঙ্কের যোগফল ${s} এবং দশকের অঙ্ক এককের চেয়ে ${d} বেশি।`, `দশক = (${s} + ${d}) ÷ 2 = ${t}, একক = ${u} ⇒ ${n}${OK}`),
          st(`The sum of its digits is ${s}, and it is ${9 * d} more than the number formed by reversing its digits.`, `অঙ্কের যোগফল ${s} এবং সংখ্যাটি উল্টানো সংখ্যার চেয়ে ${9 * d} বেশি।`, `9(t − u) = ${9 * d} ⇒ t − u = ${d}, t + u = ${s} ⇒ ${n}${OK}`),
        ],
        P: [
          { a: sm, b: rv, both: `t − u = ${9 * d} ÷ 9 = ${d}, t + u = ${s} ⇒ ${n}${OK}` },
          { a: sm, b: df, both: `t = (${s} + ${d}) ÷ 2 = ${t}, u = ${u} ⇒ ${n}${OK}` },
        ],
        N: [
          { a: rv, b: df, both: `দুটোই বলে t − u = ${d} — যেমন ${10 * (u + d) + u}, ${u + d + 1 <= 9 ? 10 * (u + d + 1) + u + 1 : 10 * (u + d - 1) + u - 1} … একাধিক সংখ্যা` },
          { a: sm, b: st('The number is greater than 10.', 'সংখ্যাটি 10-এর চেয়ে বড়।', `অনেক সংখ্যা সম্ভব${NO}`), both: `যেমন ${n} ও ${10 * u + t} — দুটোরই অঙ্কের যোগফল ${s}` },
        ],
        trick: 'সংখ্যা − উল্টো সংখ্যা = 9 × (অঙ্কের পার্থক্য) — তাই এটা আর "অঙ্কের পার্থক্য" একই তথ্য।',
      });
    },
  },
  {
    id: 'ds_yesno', lvl: 3, bn: 'হ্যাঁ/না প্রশ্ন: বিভাজ্যতা',
    gen() {
      const T = pick([12, 18, 20, 24, 30, 36, 40, 45, 60, 72]), v = pick(['n', 'N', 'x', 'k', 'p']);
      const dv = []; for (let i = 2; i < T; i++) if (T % i === 0) dv.push(i);
      const pairs = []; for (let i = 0; i < dv.length; i++) for (let j = i + 1; j < dv.length; j++) pairs.push([dv[i], dv[j]]);
      const Pp = pairs.filter(([a, b]) => lcm(a, b) === T), Np = pairs.filter(([a, b]) => lcm(a, b) !== T);
      const by = (a) => st(`${v} is divisible by ${a}.`, `${v}, ${a} দিয়ে বিভাজ্য।`, `${a} দিয়ে বিভাজ্য হলেও ${T} দিয়ে নাও হতে পারে (যেমন ${v} = ${a})${NO}`);
      const m = ri(2, 5), q0 = ri(2, 30), np = (pr) => ({ a: by(pr[0]), b: by(pr[1]), both: `LCM(${pr[0]}, ${pr[1]}) = ${lcm(pr[0], pr[1])} — ${v} = ${lcm(pr[0], pr[1])} হলে ${T} দিয়ে বিভাজ্য নয়, ${v} = ${T} হলে বিভাজ্য → নিশ্চিত নয়` });
      const q = [`Is the positive integer ${v} divisible by ${T}?`, `ধনাত্মক পূর্ণসংখ্যা ${v} কি ${T} দিয়ে বিভাজ্য?`];
      if (Math.random() < 0.3) {
        // the true answer is "No": v = T·m + L, where L = LCM of an insufficient pair (so both of its statements stay true)
        const pr = pick(Np), L = lcm(pr[0], pr[1]);
        return ds({
          q, cats: [0, 1, 2, 4], P: [], N: [np(pr)],
          S: [
            st(`${v} leaves a remainder of ${L} when divided by ${T}.`, `${v}-কে ${T} দিয়ে ভাগ করলে ভাগশেষ ${L}।`, `ভাগশেষ ≠ 0 ⇒ নিশ্চিত উত্তর "না" — নিশ্চিত "না"-ও যথেষ্ট${OK}`),
            st(`${v} = ${T}m + ${L} for some integer m.`, `কোনো পূর্ণসংখ্যা m-এর জন্য ${v} = ${T}m + ${L}।`, `ভাগশেষ ${L} ≠ 0 ⇒ নিশ্চিত "না"${OK}`),
            st(`${v} − ${L} is divisible by ${T}.`, `${v} − ${L}, ${T} দিয়ে বিভাজ্য।`, `${v} = ${T}-এর গুণিতক + ${L} ⇒ নিশ্চিত "না"${OK}`),
          ],
          trick: 'নিশ্চিত "না" উত্তরও যথেষ্ট — DS-এ প্রশ্ন হলো উত্তর নির্দিষ্ট কিনা, হ্যাঁ কিনা নয়।',
        });
      }
      return ds({
        q,
        S: [
          st(`${v} is divisible by ${m * T}.`, `${v}, ${m * T} দিয়ে বিভাজ্য।`, `${m * T} = ${m} × ${T}, তাই নিশ্চিত হ্যাঁ${OK}`),
          st(`${v} = ${q0 * T}.`, `${v} = ${q0 * T}।`, `${q0 * T} = ${q0} × ${T} ⇒ হ্যাঁ${OK}`),
          st(`${v} is a multiple of ${T * T}.`, `${v}, ${T * T}-এর গুণিতক।`, `${T * T} = ${T} × ${T} ⇒ হ্যাঁ${OK}`),
        ],
        P: shuffle(Pp).slice(0, 3).map(([a, b]) => ({ a: by(a), b: by(b), both: `LCM(${a}, ${b}) = ${T} ⇒ ${v} অবশ্যই ${T} দিয়ে বিভাজ্য${OK}` })),
        N: shuffle(Np).slice(0, 3).map(np),
        trick: 'দুটো বিভাজ্যতা মিলে LCM দিয়ে বিভাজ্যতা দেয় (গুণফল দিয়ে নয়): 4 ও 6 → 12, কিন্তু 24 নয়। নিশ্চিত "না"-ও যথেষ্ট উত্তর।',
      });
    },
  },
  {
    id: 'ds_int', lvl: 3, bn: 'পূর্ণসংখ্যা m: অসমতা + দ্বিঘাত সমীকরণ',
    gen() {
      const m0 = ri(3, 12), r2 = m0 + ri(3, 8), X = m0 + ri(1, r2 - m0), a = ri(2, 5), b = ri(1, 9);
      const rng = st(`${m0 - 2} < m < ${m0 + 2}.`, `${m0 - 2} < m < ${m0 + 2}।`, `m = ${m0 - 1}, ${m0} বা ${m0 + 1} — তিনটি পূর্ণসংখ্যা সম্ভব${NO}`);
      const quad = st(`m² − ${m0 + r2}m + ${m0 * r2} = 0.`, `m² − ${m0 + r2}m + ${m0 * r2} = 0।`, `(m − ${m0})(m − ${r2}) = 0 ⇒ m = ${m0} বা ${r2}${NO}`);
      return ds({
        q: ['What is the value of the integer m?', 'পূর্ণসংখ্যা m-এর মান কত?'],
        S: [
          st(`${a}m − ${b} = ${a * m0 - b}.`, `${a}m − ${b} = ${a * m0 - b}।`, `${a}m = ${a * m0} ⇒ m = ${m0}${OK}`),
          st(`m² = ${m0 * m0} and m > 0.`, `m² = ${m0 * m0} এবং m > 0।`, `m = ${m0} (ঋণাত্মক মূল বাদ)${OK}`),
          st(`m + ${r2} = ${m0 + r2}.`, `m + ${r2} = ${m0 + r2}।`, `m = ${m0}${OK}`),
        ],
        P: [
          { a: rng, b: quad, both: `II থেকে m = ${m0} বা ${r2}; I-এর পরিসরে শুধু ${m0} ⇒ m = ${m0}${OK}` },
          { a: quad, b: st(`m < ${X}.`, `m < ${X}।`, `m < ${X} — অসংখ্য পূর্ণসংখ্যা${NO}`), both: `${r2} ≥ ${X} বাদ, থাকে m = ${m0}${OK}` },
        ],
        N: [
          { a: quad, b: st('m is a positive integer.', 'm একটি ধনাত্মক পূর্ণসংখ্যা।', `অসংখ্য ধনাত্মক পূর্ণসংখ্যা${NO}`), both: `${m0} ও ${r2} দুটোই ধনাত্মক — একটা বাছা যায় না` },
          { a: rng, b: st(`m ≠ ${m0 - 1}.`, `m ≠ ${m0 - 1}।`, `শুধু একটা মান বাদ — বাকি অসংখ্য${NO}`), both: `তবু m = ${m0} বা ${m0 + 1} — দুটো সম্ভব` },
        ],
        trick: 'দ্বিঘাত সমীকরণ দুটো মান দেয় — অন্য বিবৃতি একটাকে বাদ দিতে পারলে তবেই একসাথে যথেষ্ট।',
      });
    },
  },
  {
    id: 'ds_yn', lvl: 3, bn: 'হ্যাঁ/না: জোড়-বিজোড় ও x > y',
    gen() {
      if (Math.random() < 0.5) {
        const c = 2 * ri(1, 9), d = ri(1, 20), e = ri(1, 20), g = ri(1, 20), k = ri(2, 30);
        const xPar = (e + 1) % 2 === 0 ? 'জোড়' : 'বিজোড়', ans1 = (e + 1) % 2 === 0 ? 'হ্যাঁ' : 'না', xP2 = g % 2 === 0 ? 'জোড়' : 'বিজোড়', ans2 = g % 2 === 0 ? 'হ্যাঁ' : 'না';
        const isInt = st(`X − ${d} is an integer.`, `X − ${d} একটি পূর্ণসংখ্যা।`, `X পূর্ণসংখ্যা, কিন্তু জোড় না বিজোড় জানা নেই${NO}`);
        return ds({
          q: [`X is a real number. Is (X − ${c}) an even integer?`, `X একটি বাস্তব সংখ্যা। (X − ${c}) কি একটি জোড় পূর্ণসংখ্যা?`],
          S: [
            st(`X − ${e} is an odd integer.`, `X − ${e} একটি বিজোড় পূর্ণসংখ্যা।`, `X = বিজোড় + ${e} ⇒ X ${xPar} ⇒ X − ${c} ${xPar} — নিশ্চিত "${ans1}"${OK}`),
            st(`X + ${g} is an even integer.`, `X + ${g} একটি জোড় পূর্ণসংখ্যা।`, `X = জোড় − ${g} ⇒ X ${xP2} ⇒ নিশ্চিত "${ans2}"${OK}`),
          ],
          P: [{ a: isInt, b: st('X² is an even integer.', 'X² একটি জোড় পূর্ণসংখ্যা।', `X = √2 হলে "না", X = 2 হলে "হ্যাঁ"${NO}`), both: `X পূর্ণসংখ্যা ও X² জোড় ⇒ X জোড় ⇒ X − ${c} জোড়${OK}` }],
          N: [
            { a: isInt, b: st('X is a multiple of 3.', 'X, 3-এর গুণিতক।', `X = 3 বা 6 হতে পারে — জোড়/বিজোড় অজানা${NO}`), both: 'X = 3 হলে "না", X = 6 হলে "হ্যাঁ"' },
            { a: isInt, b: st(`X > ${k}.`, `X > ${k}।`, `অসংখ্য মান${NO}`), both: `X = ${k + 1} ও ${k + 2} — একটি জোড়, একটি বিজোড়` },
          ],
          trick: 'X বাস্তব সংখ্যা বলা থাকলে আগে দেখো X আদৌ পূর্ণসংখ্যা কিনা; "বিজোড় পূর্ণসংখ্যা" বললে জোড়/বিজোড় দুটোই ঠিক হয়।',
        });
      }
      const k = ri(1, 15), a = ri(1, 9), m = ri(2, 6);
      return ds({
        q: ['x and y are real numbers. Is x > y?', 'x ও y বাস্তব সংখ্যা। x কি y-এর চেয়ে বড়?'],
        S: [
          st(`x − y = ${k}.`, `x − y = ${k}।`, `x − y > 0 ⇒ নিশ্চিত "হ্যাঁ"${OK}`),
          st(`x + ${a} < y.`, `x + ${a} < y।`, `x < y − ${a} < y ⇒ নিশ্চিত "না"${OK}`),
          st(`${m}x − ${m}y = ${m * k}.`, `${m}x − ${m}y = ${m * k}।`, `x − y = ${k} > 0 ⇒ "হ্যাঁ"${OK}`),
        ],
        P: [
          { a: st('x² > y².', 'x² > y²।', `x = 3, y = 1 হলে হ্যাঁ; x = −3, y = 1 হলে না${NO}`), b: st('x and y are both positive.', 'x ও y দুটোই ধনাত্মক।', `শুধু চিহ্ন জানা, তুলনা নয়${NO}`), both: `ধনাত্মক সংখ্যায় x² > y² ⇒ x > y${OK}` },
          { a: st(`x = ${m}y.`, `x = ${m}y।`, `y ধনাত্মক হলে হ্যাঁ, ঋণাত্মক হলে না${NO}`), b: st('y > 0.', 'y > 0।', `x সম্পর্কে কিছু নেই${NO}`), both: `y > 0 ⇒ ${m}y > y ⇒ x > y${OK}` },
        ],
        N: [
          { a: st('x² > y².', 'x² > y²।', `চিহ্ন অজানা${NO}`), b: st('x + y ≠ 0.', 'x + y ≠ 0।', `অসংখ্য জোড়া${NO}`), both: 'x = 3, y = 1 (হ্যাঁ) ও x = −3, y = 1 (না) — দুটোই খাটে' },
          { a: st('xy > 0.', 'xy > 0।', `শুধু একই চিহ্ন${NO}`), b: st('x + y > 0.', 'x + y > 0।', `শুধু যোগফল ধনাত্মক${NO}`), both: 'দুটোই ধনাত্মক, কিন্তু কে বড় জানা নেই (1, 2 বা 2, 1)' },
        ],
        trick: 'x² > y² থেকে x > y হয় না — চিহ্ন জানা লাগে। একটা প্রতি-উদাহরণ (counter-example) দিয়েই "যথেষ্ট নয়" প্রমাণ হয়।',
      });
    },
  },
  {
    id: 'ds_angle', lvl: 2, bn: 'ত্রিভুজের কোণ',
    gen() {
      let p, r; do { p = ri(1, 5); r = ri(1, 5); } while (180 % (1 + p + r) !== 0 || (p === 1 && r === 1));
      const B = 180 / (1 + p + r), A = p * B, C = r * B, K = (k) => (k === 1 ? '' : k);
      const aB = st(`∠A = ${K(p)}∠B.`, `∠A = ${K(p)}∠B।`, `দুটো কোণের সম্পর্ক, মান নয়${NO}`), cB = st(`∠C = ${K(r)}∠B.`, `∠C = ${K(r)}∠B।`, `দুটো কোণের সম্পর্ক, মান নয়${NO}`);
      const aV = st(`∠A = ${A}°.`, `∠A = ${A}°।`, `∠B ও ∠C অজানা${NO}`), bV = st(`∠B = ${B}°.`, `∠B = ${B}°।`, `∠A অজানা${NO}`);
      return ds({
        q: ['In triangle ABC, what is the measure of ∠C?', 'ত্রিভুজ ABC-তে ∠C-এর মান কত?'],
        S: [
          st(`∠A + ∠B = ${A + B}°.`, `∠A + ∠B = ${A + B}°।`, `∠C = 180° − ${A + B}° = ${C}°${OK}`),
          st(`The exterior angle at C is ${180 - C}°.`, `C-তে বহিঃস্থ কোণ ${180 - C}°।`, `∠C = 180° − ${180 - C}° = ${C}°${OK}`),
          st(`∠A = ${A}° and ∠B = ${B}°.`, `∠A = ${A}° এবং ∠B = ${B}°।`, `∠C = 180° − ${A + B}° = ${C}°${OK}`),
        ],
        P: [
          { a: aB, b: cB, both: `∠B(1 + ${p} + ${r}) = 180° ⇒ ∠B = ${B}° ⇒ ∠C = ${C}°${OK}` },
          { a: aV, b: bV, both: `∠C = 180° − ${A}° − ${B}° = ${C}°${OK}` },
        ],
        N: [
          { a: aB, b: st('The triangle is not equilateral.', 'ত্রিভুজটি সমবাহু নয়।', `কোনো মান দেয় না${NO}`), both: 'তিনটি অজানা কোণে মাত্র একটা সম্পর্ক' },
          { a: cB, b: st('∠A + ∠B + ∠C = 180°.', '∠A + ∠B + ∠C = 180°।', `এটা সব ত্রিভুজেই সত্য — নতুন তথ্য নয়${NO}`), both: `∠A + ${1 + r}∠B = 180° — দুই অজানা, এক সমীকরণ` },
        ],
        trick: '∠A + ∠B + ∠C = 180° জানা কথা — বিবৃতিতে এটা থাকলে সেটা নতুন তথ্য নয়।',
      });
    },
  },
  {
    id: 'ds_line', lvl: 2, bn: 'সরলরেখার ঢাল (slope)',
    gen() {
      let m; do { m = ri(-4, 5); } while (m === 0);
      const c0 = ri(-6, 8), x1 = ri(1, 5), x2 = x1 + ri(1, 4), y1 = m * x1 + c0, y2 = m * x2 + c0;
      const sg = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`), mx = (k) => (k === 1 ? 'x' : k === -1 ? '−x' : `${S(k)}x`), W = (n) => (n < 0 ? `(${S(n)})` : `${n}`);
      const eq = `${mx(m)} − y${c0 ? ` ${sg(c0)}` : ''} = 0`, par = `${mx(2 * m)} − 2y ${sg(7)} = 0`;
      const p1 = st(`L passes through (${x1}, ${S(y1)}).`, `L, (${x1}, ${S(y1)}) বিন্দু দিয়ে যায়।`, `একটা বিন্দু দিয়ে অসংখ্য রেখা যায়${NO}`), p2 = st(`L passes through (${x2}, ${S(y2)}).`, `L, (${x2}, ${S(y2)}) বিন্দু দিয়ে যায়।`, `একটা বিন্দু — ঢাল অজানা${NO}`);
      const ic = st(`The y-intercept of L is ${S(c0)}.`, `L-এর y-ছেদাংশ ${S(c0)}।`, `শুধু একটা বিন্দু (0, ${S(c0)})${NO}`);
      return ds({
        q: ['What is the slope of the line L?', 'সরলরেখা L-এর ঢাল কত?'],
        S: [
          st(`L passes through (${x1}, ${S(y1)}) and (${x2}, ${S(y2)}).`, `L, (${x1}, ${S(y1)}) ও (${x2}, ${S(y2)}) বিন্দু দিয়ে যায়।`, `ঢাল = (${S(y2)} − ${W(y1)})/(${x2} − ${x1}) = ${S(m)}${OK}`),
          st(`The equation of L is ${eq}.`, `L-এর সমীকরণ ${eq}।`, `y = ${mx(m)}${c0 ? ` ${sg(c0)}` : ''} ⇒ ঢাল ${S(m)}${OK}`),
          st(`L is parallel to the line ${par}.`, `L, ${par} রেখার সমান্তরাল।`, `সমান্তরাল রেখার ঢাল সমান = ${S(m)}${OK}`),
        ],
        P: [
          { a: p1, b: p2, both: `দুই বিন্দু ⇒ ঢাল = (${S(y2)} − ${W(y1)})/${x2 - x1} = ${S(m)}${OK}` },
          { a: ic, b: p2, both: `(0, ${S(c0)}) ও (${x2}, ${S(y2)}) ⇒ ঢাল = (${S(y2)} − ${W(c0)})/${x2} = ${S(m)}${OK}` },
        ],
        N: [
          { a: p1, b: st(`L makes an ${m > 0 ? 'acute' : 'obtuse'} angle with the positive x-axis.`, `L ধনাত্মক x-অক্ষের সাথে ${m > 0 ? 'সূক্ষ্মকোণ' : 'স্থূলকোণ'} করে।`, `শুধু ঢালের চিহ্ন জানা${NO}`), both: 'একটা বিন্দু ও ঢালের চিহ্ন — তবু অসংখ্য রেখা' },
          { a: ic, b: st(`L passes through (0, ${S(c0)}).`, `L, (0, ${S(c0)}) বিন্দু দিয়ে যায়।`, `একটা বিন্দু${NO}`), both: 'দুটো একই তথ্য — y-ছেদাংশ মানেই (0, c) বিন্দু' },
        ],
        trick: 'ঢালের জন্য দুটো আলাদা বিন্দু, বা পুরো সমীকরণ, বা সমান্তরাল/লম্ব রেখা লাগে।',
      });
    },
  },
];

const lessons = [
  {
    t: 'DS কী: পাঁচটি উত্তর ও পরীক্ষার ক্রম', lvl: 1, drill: ['ds_num', 'ds_avg', 'ds_age'],
    points: [
      'Data Sufficiency-তে উত্তর বের করা নয়, উত্তর বের করা "সম্ভব কিনা" দেখা — হিসাব শেষ পর্যন্ত করার দরকার নেই।',
      'ধাপ 1: শুধু I দিয়ে চেষ্টা। ধাপ 2: শুধু II দিয়ে (I ভুলে গিয়ে)। ধাপ 3: দুটোই যথেষ্ট না হলে তবেই I + II।',
      'I একা যথেষ্ট আর II একাও যথেষ্ট হলে উত্তর "যেকোনো একটি" — "দুটো লাগবে" নয়।',
      'একটা একাই যথেষ্ট হলে আর একসাথে দেখার দরকার নেই।',
    ],
    table: [['A', 'শুধু I যথেষ্ট, II নয়'], ['B', 'শুধু II যথেষ্ট, I নয়'], ['C', 'I বা II যেকোনো একটি একাই যথেষ্ট'], ['D', 'একা কেউ নয়, দুটো একসাথে যথেষ্ট'], ['E', 'দুটো মিলেও যথেষ্ট নয়']],
    exs: [
      { q: 'A-র বয়স কত? I: 5 বছর আগে A-র বয়স 20। II: A ও B-র বয়সের যোগফল 50।', steps: ['শুধু I: এখন 20 + 5 = 25 → যথেষ্ট', 'শুধু II: B অজানা → যথেষ্ট নয়', 'উত্তর: শুধু I যথেষ্ট'] },
    ],
  },
  {
    t: 'অজানা গোনো: n অজানা → n স্বাধীন তথ্য', lvl: 1, drill: ['ds_lin', 'ds_ratio', 'ds_pct'],
    points: [
      'যত অজানা, তত স্বাধীন সমীকরণ লাগে: দুটি সংখ্যা → দুটো তথ্য (যোগফল + অন্তর, অনুপাত + যোগফল …)।',
      'প্রশ্নে যা চাওয়া হয়েছে শুধু সেটাই বের হলে চলে — সব অজানা আলাদা করে লাগে না (যেমন গড়ের জন্য মোটই যথেষ্ট)।',
      'অনুপাত একটা তথ্য, কিন্তু মাপ নয় — অনুপাতের সাথে একটা প্রকৃত মান লাগে।',
    ],
    formula: ['n unknowns need n independent equations', 'Average = Total / Count'],
    exs: [
      { q: 'A, B, C-র গড় ওজন? I: A + B = 110 kg। II: C = 58 kg।', steps: ['শুধু I: C অজানা → নয়', 'শুধু II: A + B অজানা → নয়', 'I + II: মোট 168 ⇒ গড় 56 → দুটো একসাথে লাগবে'] },
    ],
  },
  {
    t: 'ফাঁদ: একই তথ্য দুবার, ± মান, শুধু অনুপাত', lvl: 2, drill: ['ds_num', 'ds_ratio', 'ds_int'],
    points: [
      'একই তথ্য দুই রূপে: 2x + 3y = 12 ও 4x + 6y = 24; যোগফল ও গড়; % ও অনুপাত — মিলেও নতুন কিছু নয়।',
      'x² = 49 থেকে x = ±7 — চিহ্ন না জানলে যথেষ্ট নয়; "x ধনাত্মক" যোগ হলে যথেষ্ট।',
      'শুধু অনুপাত (A : B : C, বাহুর অনুপাত) কখনো মাপ দেয় না।',
      'সবসময় সত্য এমন বাক্য ("অতিভুজ বৃহত্তম বাহু") কোনো তথ্য দেয় না।',
      'দ্বিঘাত সমীকরণ দুটো মান দেয় (m = 3 বা 8); অন্য বিবৃতি (পরিসর, চিহ্ন) একটাকে বাদ দিলে তবেই একসাথে যথেষ্ট।',
      'ছদ্মবেশী একই তথ্য: X − 2Y = 5 এবং X² − 4XY + 4Y² = 25 — দ্বিতীয়টি (X − 2Y)² = 25, নতুন কিছু নয়।',
    ],
    formula: ['a₁x + b₁y = c₁ and a₂x + b₂y = c₂ are independent if a₁b₂ ≠ a₂b₁'],
    exs: [
      { q: 'x = ? I: 3x + 2y = 18। II: 6x + 4y = 36।', steps: ['II = 2 × I — একই সমীকরণ', 'দুটো মিলেও এক সমীকরণ, দুই অজানা', 'উত্তর: দুটো মিলেও যথেষ্ট নয়'] },
      { q: 'x = ? I: x² = 64। II: x < 0।', steps: ['I: x = ±8 → নয়', 'II: কোনো মান নেই → নয়', 'I + II: x = −8 → দুটো একসাথে লাগবে'] },
    ],
  },
  {
    t: 'পাটিগণিতে DS: লাভ-ক্ষতি, সুদ, কাজ, গতি', lvl: 2, drill: ['ds_pl', 'ds_si', 'ds_speed', 'ds_work', 'ds_boat'],
    points: [
      'লাভ%: CP ও SP (বা CP ও লাভ, বা SP ও লাভ) লাগে; "x টির CP = y টির SP" একাই যথেষ্ট।',
      'সরল সুদের হার: P, T আর SI/সমূল; বা দুটো ভিন্ন সময়ের সমূল; "n বছরে দ্বিগুণ" একাই যথেষ্ট।',
      'কাজ: A-র সময় পেতে A-র হার, বা (A + B)-র সময় ও B-র সময়।',
      'ট্রেনের দৈর্ঘ্য: গতি + খুঁটি পার হওয়ার সময়, বা খুঁটি ও প্ল্যাটফর্ম (দৈর্ঘ্যসহ) দুটোর সময়।',
    ],
    table: [['Profit %', 'CP + SP / CP + profit / x CP = y SP'], ['SI rate', 'P + T + SI / A₁ at t₁ + A₂ at t₂'], ['Time (work)', 'B alone + (A + B) together'], ['Train length', 'speed + pole time / pole time + platform (length, time)'], ['Boat speed', 'D + U / D + stream / U + stream']],
    formula: ['Profit% = (x − y) / y × 100, when CP of x = SP of y', 'SI per year = (A₂ − A₁) / (t₂ − t₁)', 'L = speed × pole time'],
    exs: [
      { q: 'সরল সুদের হার? I: 3 বছরে সমূল ₹6,500। II: 5 বছরে সমূল ₹7,500।', steps: ['একা কোনোটাই নয় (P, R দুটো অজানা)', 'I + II: বছরে সুদ = 1000 ÷ 2 = 500, P = 6500 − 1500 = 5000', 'R = 500 ÷ 5000 × 100 = 10% → দুটো একসাথে লাগবে'] },
    ],
  },
  {
    t: 'জ্যামিতি ও পরিমিতিতে DS', lvl: 2, drill: ['ds_rect', 'ds_circle', 'ds_tri', 'ds_angle', 'ds_line'],
    points: [
      'বৃত্ত: r, d, পরিধি, ক্ষেত্রফল — যেকোনো একটা থেকেই বাকি সব।',
      'আয়তক্ষেত্রের ক্ষেত্রফল: দুই বাহু, বা একটা বাহু + পরিসীমা/কর্ণ, বা পরিসীমা + কর্ণ।',
      'সমকোণী ত্রিভুজ: যেকোনো দুটো বাহু; বা পরিসীমা + অতিভুজ; বা বাহুর অনুপাত + একটা বাহু।',
      'বর্গক্ষেত্র: একটা মাপই যথেষ্ট (বাহু, কর্ণ, পরিসীমা বা ক্ষেত্রফল)।',
      'ত্রিভুজের কোণ: দুটো কোণের মান, বা দুটো কোণের যোগফল, বা বহিঃস্থ কোণ — যেকোনো একটা থেকে তৃতীয় কোণ। শুধু সম্পর্ক (∠A = 2∠B) হলে দুটো সম্পর্ক লাগে।',
      'সরলরেখার ঢাল: দুটো বিন্দু, বা পুরো সমীকরণ, বা সমান্তরাল রেখা। y-ছেদাংশ ও (0, c) বিন্দু একই তথ্য।',
    ],
    formula: ['2lb = (l + b)² − (l² + b²)', 'Area (right triangle) = [(p − c)² − c²] / 4', 'Inscribed square area = 2r²'],
    exs: [
      { q: 'আয়তক্ষেত্রের ক্ষেত্রফল? I: পরিসীমা 46 cm। II: কর্ণ 17 cm।', steps: ['একা কোনোটাই নয়', 'I + II: l + b = 23, l² + b² = 289', '2lb = 529 − 289 = 240 ⇒ ক্ষেত্রফল 120 cm² → দুটো একসাথে লাগবে'] },
    ],
  },
  {
    t: 'হ্যাঁ/না প্রশ্ন: নিশ্চিত "না"-ও যথেষ্ট', lvl: 3, drill: ['ds_yesno', 'ds_yn'],
    points: [
      '"Is n divisible by 12?" ধরনের প্রশ্নে নিশ্চিত হ্যাঁ বা নিশ্চিত না — দুটোই "যথেষ্ট"।',
      'কখনো হ্যাঁ কখনো না হলে যথেষ্ট নয় — একটা হ্যাঁ ও একটা না-এর উদাহরণ দিয়ে দেখাও।',
      'দুটো বিভাজ্যতা মিলে LCM দিয়ে বিভাজ্যতা: 4 ও 6 → 12; 2 ও 6 → 6 মাত্র।',
      'ভাগশেষ ≠ 0 দেওয়া থাকলে উত্তর নিশ্চিত "না"।',
      'x² > y² থেকে x > y বলা যায় না (x = −3, y = 1); x, y ধনাত্মক জানা থাকলে তবেই।',
      'X বাস্তব সংখ্যা হলে "X − 5 জোড়?" প্রশ্নে আগে দেখো X পূর্ণসংখ্যা কিনা; "X − 10 বিজোড় পূর্ণসংখ্যা" একাই যথেষ্ট।',
    ],
    formula: ['If a | n and b | n then LCM(a, b) | n'],
    exs: [
      { q: 'n কি 24 দিয়ে বিভাজ্য? I: n, 6 দিয়ে বিভাজ্য। II: n, 8 দিয়ে বিভাজ্য।', steps: ['I: n = 6 (না), n = 24 (হ্যাঁ) → নয়', 'II: n = 8 (না), n = 24 (হ্যাঁ) → নয়', 'I + II: LCM(6, 8) = 24 ⇒ হ্যাঁ → দুটো একসাথে লাগবে'] },
      { q: 'n কি 12 দিয়ে বিভাজ্য? I: n, 2 দিয়ে বিভাজ্য। II: n, 6 দিয়ে বিভাজ্য।', steps: ['LCM(2, 6) = 6', 'n = 6 (না), n = 12 (হ্যাঁ)', 'উত্তর: দুটো মিলেও যথেষ্ট নয়'] },
    ],
  },
  {
    t: 'কঠিন জোড়া: CI − SI, সংখ্যা − উল্টো সংখ্যা, পরিসীমা + অতিভুজ', lvl: 3, drill: ['ds_ci', 'ds_digit', 'ds_tri', 'ds_int'],
    points: [
      '2 বছরে CI − SI = P(R/100)² আর SI = 2PR/100 — দুটো থেকে R = 200 × (CI − SI)/SI।',
      'দুই অঙ্কের সংখ্যা − উল্টো সংখ্যা = 9 × (দশক − একক) — এটা আর অঙ্কের পার্থক্য একই তথ্য।',
      'অঙ্কের যোগফল + অঙ্কের পার্থক্য (বা উল্টানোর পার্থক্য) → সংখ্যা নির্দিষ্ট।',
      'পরিসীমা + অতিভুজ → ক্ষেত্রফল নির্দিষ্ট, বাহু আলাদা না করেও।',
    ],
    formula: ['CI − SI (2 years) = P(R / 100)²', 'R = 200 × (CI − SI) / SI', '(10t + u) − (10u + t) = 9(t − u)'],
    exs: [
      { q: '2 বছরের CI? I: 2 বছরে CI − SI = ₹25। II: 2 বছরের SI = ₹500।', steps: ['একা: P ও R দুটো অজানা → নয়', 'I + II: CI = SI + পার্থক্য = 500 + 25 = ₹525', 'দুটো একসাথে লাগবে'] },
      { q: 'সংখ্যাটি? I: উল্টানো সংখ্যার চেয়ে 36 বেশি। II: দশকের অঙ্ক এককের চেয়ে 4 বেশি।', steps: ['I: t − u = 4; II: t − u = 4', 'একই তথ্য — 51, 62, 73, 84, 95 সবই সম্ভব', 'দুটো মিলেও যথেষ্ট নয়'] },
    ],
  },
];

const calcs = [
  {
    id: 'lin2', name: 'দুটি সমীকরণ: স্বাধীন কিনা ও সমাধান', fields: [{ k: 'a1', l: 'a₁', d: 2 }, { k: 'b1', l: 'b₁', d: 3 }, { k: 'c1', l: 'c₁', d: 12 }, { k: 'a2', l: 'a₂', d: 1 }, { k: 'b2', l: 'b₂', d: -1 }, { k: 'c2', l: 'c₂', d: 1 }],
    run: ({ a1, b1, c1, a2, b2, c2 }) => {
      if (![a1, b1, c1, a2, b2, c2].every(isFinite)) return null;
      const D = a1 * b2 - a2 * b1;
      if (!D) return { ans: 'সমীকরণ দুটি স্বাধীন নয় → যথেষ্ট নয়', steps: [`a₁b₂ − a₂b₁ = ${f(a1 * b2)} − ${f(a2 * b1)} = 0`, 'একই রেখা বা সমান্তরাল রেখা — অনন্য সমাধান নেই'] };
      const x = (c1 * b2 - c2 * b1) / D, y = (a1 * c2 - a2 * c1) / D;
      return { ans: `x = ${f(x)}, y = ${f(y)} (যথেষ্ট)`, steps: [`a₁b₂ − a₂b₁ = ${f(D)} ≠ 0 → স্বাধীন`, `x = (c₁b₂ − c₂b₁) ÷ D = ${f(x)}`, `y = (a₁c₂ − a₂c₁) ÷ D = ${f(y)}`] };
    },
  },
  {
    id: 'rtri', name: 'সমকোণী ত্রিভুজ: পরিসীমা + অতিভুজ', fields: [{ k: 'p', l: 'পরিসীমা p', d: 30 }, { k: 'c', l: 'অতিভুজ c', d: 13 }],
    run: ({ p, c }) => {
      if (!(p > 0 && c > 0 && p > 2 * c)) return null;
      const s = p - c, ab = (s * s - c * c) / 2;
      if (ab <= 0 || s * s - 4 * ab < 0) return null;
      const r = Math.sqrt(s * s - 4 * ab), a = (s + r) / 2, b = (s - r) / 2;
      return { ans: `ক্ষেত্রফল ${f(ab / 2)}, বাহু ${f(a)} ও ${f(b)}`, steps: [`a + b = ${f(p)} − ${f(c)} = ${f(s)}`, `2ab = ${f(s * s)} − ${f(c * c)} = ${f(2 * ab)}`, `ক্ষেত্রফল = ab ÷ 2 = ${f(ab / 2)}`] };
    },
  },
  {
    id: 'si2', name: 'সরল সুদ: দুই সময়ের সমূল থেকে P ও R', fields: [{ k: 't1', l: 't₁ (বছর)', d: 3 }, { k: 'a1', l: 'A₁', d: 6500 }, { k: 't2', l: 't₂ (বছর)', d: 5 }, { k: 'a2', l: 'A₂', d: 7500 }],
    run: ({ t1, a1, t2, a2 }) => {
      if (t2 === t1 || !(a1 > 0 && a2 > 0)) return null;
      const I = (a2 - a1) / (t2 - t1), P0 = a1 - t1 * I;
      if (!(P0 > 0)) return null;
      return { ans: `P = ₹${f(P0)}, R = ${f((I / P0) * 100)}%`, steps: [`বছরে সুদ = (${f(a2)} − ${f(a1)}) ÷ (${t2} − ${t1}) = ${f(I)}`, `P = ${f(a1)} − ${t1} × ${f(I)} = ${f(P0)}`, `R = ${f(I)} ÷ ${f(P0)} × 100 = ${f((I / P0) * 100)}%`] };
    },
  },
  {
    id: 'cisi', name: 'CI − SI (2 বছর) ও SI থেকে P, R, CI', fields: [{ k: 'd', l: 'CI − SI', d: 25 }, { k: 's', l: '2 বছরের SI', d: 500 }],
    run: ({ d, s }) => {
      if (!(d > 0 && s > 0)) return null;
      const R = (200 * d) / s, P0 = (s * 100) / (2 * R);
      return { ans: `R = ${f(R)}%, P = ₹${f(P0)}, CI = ₹${f(s + d)}`, steps: [`R = 200 × ${f(d)} ÷ ${f(s)} = ${f(R)}%`, `P = SI × 100 ÷ (2R) = ${f(s)} × 100 ÷ ${f(2 * R)} = ${f(P0)}`, `CI = SI + পার্থক্য = ${f(s + d)}`] };
    },
  },
  {
    id: 'div', name: 'বিভাজ্যতা: দুই শর্ত মিলে যথেষ্ট?', fields: [{ k: 'a', l: 'n, a দিয়ে বিভাজ্য: a', d: 6 }, { k: 'b', l: 'n, b দিয়ে বিভাজ্য: b', d: 8 }, { k: 't', l: 'প্রশ্ন: n কি T দিয়ে বিভাজ্য? T', d: 24 }],
    run: ({ a, b, t }) => {
      if (![a, b, t].every((x) => Number.isInteger(x) && x > 0)) return null;
      const L = lcm(a, b), yes = L % t === 0;
      return { ans: yes ? 'যথেষ্ট — উত্তর "হ্যাঁ"' : 'যথেষ্ট নয়', steps: [`LCM(${a}, ${b}) = ${L}`, yes ? `${L}, ${t}-এর গুণিতক ⇒ n সবসময় ${t} দিয়ে বিভাজ্য` : `n = ${L} হলে ${t} দিয়ে বিভাজ্য নয়, n = ${lcm(L, t)} হলে বিভাজ্য → নিশ্চিত নয়`] };
    },
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'DS-এ উত্তরটা বের করা লক্ষ্য নয় — দেওয়া তথ্যে উত্তর একটাই (নির্দিষ্ট) হয় কিনা, সেটাই প্রশ্ন।',
    'পাঁচটা উত্তর: শুধু I, শুধু II, যেকোনো একটি, দুটো একসাথে, দুটো মিলেও নয়।',
    'ক্রম সবসময়: (1) শুধু I দেখো, (2) শুধু II দেখো, (3) দুটোই একা না পারলে তবেই একসাথে দেখো।',
    'মূল নিয়ম: n অজানার জন্য n স্বাধীন তথ্য লাগে। দুটো অজানা সংখ্যা → দুটো আলাদা সম্পর্ক।',
    'একই তথ্য দুই রূপে (যোগফল ও গড়, 2x + 3y = 12 ও 4x + 6y = 24, অনুপাত ও ভগ্নাংশ) মিলেও একটাই তথ্য।',
    'শুধু অনুপাত কখনো আসল মান দেয় না; অনুপাত + যেকোনো একটা আসল মান হলে সব পাওয়া যায়।',
    'হ্যাঁ/না প্রশ্নে নিশ্চিত "না"-ও যথেষ্ট। কখনো হ্যাঁ কখনো না হলে তবেই যথেষ্ট নয়।',
    '"যথেষ্ট নয়" প্রমাণ করতে দুটো উদাহরণ দাও যারা বিবৃতি মানে কিন্তু আলাদা উত্তর দেয় (counter-example)।',
    'x² = k থেকে ±√k — চিহ্ন/পরিসর জানা না থাকলে দুটো মান; দ্বিঘাত সমীকরণও দুটো মান দেয়।',
    'সবসময় সত্য কথা (কোণের যোগফল 180°, অতিভুজ বৃহত্তম) কোনো নতুন তথ্য নয়। বিবৃতিগুলো পরস্পরবিরোধী হয় না — ধরে নাও দুটোই সত্য।',
  ],
  patterns: [
    P('একটি অজানা: কোন বিবৃতি একাই পারে', 'দেখলেই বুঝবে: "x কত?" — একটি অজানা।', ['প্রতিটি বিবৃতি থেকে আলাদা করে x বের করো', 'একটাই মান এলে যথেষ্ট, ±/দুটো মান এলে নয়'], { q: 'x কত? I: 2x + 3 = 11; II: x² = 16', steps: ['I: x = 4 → যথেষ্ট', 'II: x = ±4 → যথেষ্ট নয়', 'উত্তর: শুধু I'] }, ['ds_lin', 'ds_int'], undefined, 'x² = 16 দেখে 4 ধরে নেওয়া।'),
    P('দুটি সংখ্যা: যোগফল + অন্তর', 'দেখলেই বুঝবে: দুটো অজানা সংখ্যা, বিবৃতিতে যোগ/অন্তর/অনুপাত/গুণফল।', ['প্রতিটি বিবৃতি একটা সম্পর্ক', 'দুটো স্বাধীন সম্পর্ক একসাথে → যথেষ্ট'], { q: 'বড় সংখ্যাটি? I: যোগফল 30; II: অন্তর 6', steps: ['একা কোনোটাই নয়', 'একসাথে: (30 + 6)/2 = 18', 'উত্তর: দুটো একসাথে'] }, ['ds_num']),
    P('অনুপাত + একটি আসল মান', 'দেখলেই বুঝবে: একটা বিবৃতিতে অনুপাত, অন্যটায় যোগ/অন্তর/একটা মান।', ['অনুপাত → 3k, 2k', 'আসল মান থেকে k'], { q: 'বড়টি? I: অনুপাত 3 : 2; II: অন্তর 10', steps: ['k = 10', 'বড়টি 30', 'উত্তর: দুটো একসাথে'] }, ['ds_num', 'ds_ratio']),
    P('একই তথ্য দুবার (যোগফল ও গড়)', 'দেখলেই বুঝবে: দুটো বিবৃতি আলাদা দেখায় কিন্তু একটা থেকে অন্যটা পাওয়া যায়।', ['একটাকে অন্যটায় রূপান্তর করে দেখো', 'একই হলে মিলেও একটা তথ্য'], { q: 'বড়টি? I: যোগফল 40; II: গড় 20', steps: ['গড় × 2 = যোগফল', 'নতুন তথ্য নেই', 'উত্তর: দুটো মিলেও নয়'] }, ['ds_num']),
    P('গড় / মোট', 'দেখলেই বুঝবে: "average of X, Y, Z" — মোটটা জানলেই চলে।', ['গড় = মোট ÷ সংখ্যা', 'কোন বিবৃতি মোট দেয় দেখো'], { q: 'X, Y, Z-এর গড় মজুরি? I: Y = (X + Z)/2; II: X + Y = Z + 40, Z = 500', steps: ['I: শুধু সম্পর্ক → নয়', 'II: X + Y = 540 → মোট 1040 → গড় পাওয়া যায়', 'উত্তর: শুধু II'] }, ['ds_avg']),
    P('শতাংশ / ছাত্রী সংখ্যা', 'দেখলেই বুঝবে: "how many girls" — মোট ও শতাংশ/অনুপাত লাগে।', ['শুধু % বা অনুপাত → নয়', 'মোট + % → যথেষ্ট'], { q: 'ছাত্রী কত? I: মোট 60 জন; II: ছেলে : মেয়ে = 3 : 2', steps: ['একা কোনোটাই নয়', 'একসাথে 60 × 2/5 = 24', 'উত্তর: দুটো একসাথে'] }, ['ds_pct']),
    P('বয়সের অনুপাত (এখন ও পরে)', 'দেখলেই বুঝবে: বর্তমান অনুপাত আর কয়েক বছর পরের/আগের অনুপাত।', ['বর্তমান 3k, 4k', 'পরের অনুপাত দিয়ে k'], { q: 'A-র বয়স? I: A : B = 3 : 4; II: 5 বছর পর 4 : 5', steps: ['(3k + 5)/(4k + 5) = 4/5', 'k = 5', 'A = 15 → দুটো একসাথে'] }, ['ds_age']),
    P('নির্ভরশীল সমীকরণ', 'দেখলেই বুঝবে: দুটো সমীকরণের সহগ সমানুপাতিক (x + 2y = 6, 3x + 6y = 18)।', ['a₁/a₂ = b₁/b₂ = c₁/c₂ হলে একই সমীকরণ', 'দুই অজানায় একটা সমীকরণ → নয়'], { q: 'x কত? I: x + 2y = 6; II: 3x + 6y = 18', steps: ['II = 3 × I', 'আসলে একটা সমীকরণ', 'উত্তর: দুটো মিলেও নয়'] }, ['ds_lin'], 'a₁b₂ ≠ a₂b₁ ⇒ independent'),
    P('তিন অজানা, দুই সমীকরণ', 'দেখলেই বুঝবে: x, y, z তিনটিই চাই।', ['অজানা গোনো', 'স্বাধীন সমীকরণ কম হলে যথেষ্ট নয়'], { q: 'x, y, z? I: 2x + 3y + z = 16; II: x = y', steps: ['3 অজানা, 2 সমীকরণ', 'উত্তর: দুটো মিলেও নয়'] }, ['ds_lin']),
    P('ছদ্মবেশী একই তথ্য (বর্গ রূপে)', 'দেখলেই বুঝবে: একটা রৈখিক, অন্যটা তারই বর্গের বিস্তার।', ['দ্বিতীয়টি উৎপাদকে ভাঙো', 'প্রথমটার বর্গ হলে নতুন তথ্য নেই'], { q: 'X + Y? I: X − 2Y = 5; II: X² − 4XY + 4Y² = 25', steps: ['II = (X − 2Y)² = 25', 'I-এর তথ্যই', 'উত্তর: দুটো মিলেও নয়'] }, ['ds_lin']),
    P('পূর্ণসংখ্যা: পরিসর + দ্বিঘাত', 'দেখলেই বুঝবে: একটা অসমতা (পরিসর), একটা দ্বিঘাত সমীকরণ।', ['দ্বিঘাতের দুই মূল বের করো', 'পরিসরে একটাই পড়লে একসাথে যথেষ্ট'], { q: 'পূর্ণসংখ্যা m? I: 2 < m < 6; II: m² − 13m + 40 = 0', steps: ['I: 3, 4, 5 → নয়', 'II: 5 বা 8 → নয়', 'একসাথে m = 5'] }, ['ds_int']),
    P('লাভ-ক্ষতি', 'দেখলেই বুঝবে: "profit percent" — CP ও লাভ (বা SP) লাগে।', ['লাভ% = লাভ/CP × 100', 'কোন বিবৃতি CP ও লাভ দেয় দেখো'], { q: 'লাভ%? I: SP = ₹600; II: লাভ = ₹100', steps: ['একা কোনোটাই নয়', 'CP = 500 → 20%', 'উত্তর: দুটো একসাথে'] }, ['ds_pl']),
    P('সরল সুদের হার', 'দেখলেই বুঝবে: R চাই — P, SI, T তিনটিই লাগে।', ['R = SI × 100/(P × T)', 'দুই সময়ের সমূল থেকেও P, R পাওয়া যায়'], { q: 'হার? I: 3 বছরে সমূল ₹6500; II: 5 বছরে সমূল ₹7500', steps: ['2 বছরের SI = 1000 → বছরে 500', 'P = 6500 − 1500 = 5000 → R = 10%', 'উত্তর: দুটো একসাথে'] }, ['ds_si']),
    P('ট্রেনের দৈর্ঘ্য', 'দেখলেই বুঝবে: খুঁটি পার হওয়ার সময় ও প্ল্যাটফর্ম পার হওয়ার সময়।', ['খুঁটি: L = v × t₁', 'প্ল্যাটফর্ম: L + P = v × t₂', 'দুটো মিলে v ও L'], { q: 'ট্রেনের দৈর্ঘ্য? I: খুঁটি পার 12 s; II: 180 m প্ল্যাটফর্ম পার 21 s', steps: ['v = 180/9 = 20 m/s', 'L = 240 m', 'উত্তর: দুটো একসাথে'] }, ['ds_speed']),
    P('কাজ ও সময়', 'দেখলেই বুঝবে: B একা কত দিনে — A-র ও A + B-র সময় লাগে।', ['1/B = 1/(A + B) − 1/A'], { q: 'B একা? I: A একা 12 দিন; II: A + B 8 দিন', steps: ['1/8 − 1/12 = 1/24', 'B = 24 দিন', 'উত্তর: দুটো একসাথে'] }, ['ds_work']),
    P('নৌকা ও স্রোত', 'দেখলেই বুঝবে: স্থির জলে গতি — অনুকূল ও প্রতিকূল দুটোই লাগে।', ['স্থির জল = (D + U)/2', 'স্রোত = (D − U)/2'], { q: 'স্থির জলে গতি? I: অনুকূলে 15 km/h; II: প্রতিকূলে 9 km/h', steps: ['(15 + 9)/2', '= 12 km/h', 'উত্তর: দুটো একসাথে'] }, ['ds_boat']),
    P('CI − SI (2 বছর)', 'দেখলেই বুঝবে: CI ও SI-এর পার্থক্য দেওয়া।', ['CI − SI = SI × R/200 (2 বছরে)', 'SI জানা থাকলে R, তারপর P'], { q: 'মূলধন? I: 2 বছরে CI − SI = ₹25; II: 2 বছরের SI = ₹500', steps: ['25 = 500 × R/200 → R = 10%', 'P = 500/(2 × 0.1) = 2500', 'উত্তর: দুটো একসাথে'] }, ['ds_ci']),
    P('দুই অঙ্কের সংখ্যা', 'দেখলেই বুঝবে: অঙ্কের যোগফল ও উল্টো সংখ্যার পার্থক্য।', ['সংখ্যা − উল্টো = 9(x − y)', 'যোগফল + অন্তর থেকে অঙ্ক'], { q: 'সংখ্যাটি? I: অঙ্কের যোগফল 9; II: সংখ্যা − উল্টো = 27', steps: ['x − y = 3, x + y = 9', '63', 'উত্তর: দুটো একসাথে'] }, ['ds_digit'], undefined, 'শুধু II থেকে x − y = 3 — অনেক সংখ্যা (41, 52, 63…)।'),
    P('আয়তক্ষেত্রের ক্ষেত্রফল', 'দেখলেই বুঝবে: পরিসীমা, কর্ণ, একটা বাহু — কোন দুটো দেওয়া।', ['2lb = (l + b)² − (l² + b²)', 'পরিসীমা + কর্ণ → ক্ষেত্রফল'], { q: 'ক্ষেত্রফল? I: পরিসীমা 34; II: কর্ণ 13', steps: ['l + b = 17, l² + b² = 169', '2lb = 289 − 169 = 120', 'ক্ষেত্রফল 60 → দুটো একসাথে'] }, ['ds_rect']),
    P('বৃত্ত: যেকোনো একটা মাপ', 'দেখলেই বুঝবে: r, d, পরিধি বা ক্ষেত্রফল — যেকোনোটা।', ['একটা মাপ থেকেই r'], { q: 'ক্ষেত্রফল? I: পরিধি 44; II: ব্যাস 14', steps: ['I: r = 7 → যথেষ্ট', 'II: r = 7 → যথেষ্ট', 'উত্তর: যেকোনো একটি'] }, ['ds_circle']),
    P('সমকোণী ত্রিভুজ: পরিসীমা + অতিভুজ', 'দেখলেই বুঝবে: ক্ষেত্রফল চাই, পরিসীমা ও অতিভুজ দেওয়া।', ['a + b = p − c', '2ab = (a + b)² − c²'], { q: 'ক্ষেত্রফল? I: পরিসীমা 30; II: অতিভুজ 13', steps: ['a + b = 17', '2ab = 289 − 169 = 120 → ক্ষেত্রফল 30', 'উত্তর: দুটো একসাথে'] }, ['ds_tri'], 'Area = [(p − c)² − c²]/4'),
    P('ত্রিভুজের কোণ', 'দেখলেই বুঝবে: ∠C চাই, বিবৃতিতে কোণের সম্পর্ক বা মান।', ['একটা সম্পর্ক → নয়', 'দুটো সম্পর্ক + 180° → যথেষ্ট'], { q: '∠C? I: ∠A = 2∠B; II: ∠C = 3∠B', steps: ['6∠B = 180° → ∠B = 30°', '∠C = 90°', 'উত্তর: দুটো একসাথে'] }, ['ds_angle']),
    P('ত্রিভুজ সমকোণী কিনা (হ্যাঁ/না)', 'দেখলেই বুঝবে: "Is ΔABC right-angled?"', ['সব কোণ বের করো', 'নিশ্চিত "না"-ও যথেষ্ট'], { q: 'সমকোণী? I: ∠A = 2∠B; II: ∠B = (2/3)∠C', steps: ['∠B = 40°, ∠A = 80°, ∠C = 60°', 'নিশ্চিত "না"', 'উত্তর: দুটো একসাথে'] }, ['ds_angle']),
    P('সরলরেখার ঢাল', 'দেখলেই বুঝবে: slope m চাই।', ['দুটো বিন্দু বা পুরো সমীকরণ লাগে', 'y-ছেদাংশ + একটা বিন্দু = দুটো বিন্দু'], { q: 'ঢাল m? I: y = mx + 2; II: রেখাটি (2, 1) দিয়ে যায়', steps: ['1 = 2m + 2', 'm = −1/2', 'উত্তর: দুটো একসাথে'] }, ['ds_line']),
    P('বিভাজ্যতা (LCM)', 'দেখলেই বুঝবে: "Is n divisible by 12?" — দুটো বিভাজ্যতা দেওয়া।', ['দুটো মিলে LCM দিয়ে বিভাজ্য', 'LCM = প্রশ্নের সংখ্যা (বা তার গুণিতক) হলে যথেষ্ট'], { q: 'n কি 12 দিয়ে বিভাজ্য? I: 4 দিয়ে; II: 6 দিয়ে', steps: ['LCM(4, 6) = 12', 'নিশ্চিত হ্যাঁ', 'উত্তর: দুটো একসাথে'] }, ['ds_yesno'], undefined, '2 ও 6 দিয়ে বিভাজ্য → শুধু 6 দিয়ে, 12 নয়।'),
    P('নিশ্চিত "না" (ভাগশেষ)', 'দেখলেই বুঝবে: বিবৃতিতে ভাগশেষ ≠ 0।', ['ভাগশেষ ≠ 0 ⇒ বিভাজ্য নয়', 'নিশ্চিত উত্তর → যথেষ্ট'], { q: 'n কি 15 দিয়ে বিভাজ্য? I: n-কে 15 দিয়ে ভাগ করলে ভাগশেষ 5', steps: ['নিশ্চিত "না"', 'I একাই যথেষ্ট'] }, ['ds_yesno']),
    P('জোড়-বিজোড় (X বাস্তব)', 'দেখলেই বুঝবে: "X is a real number. Is X − 5 even?"', ['আগে X পূর্ণসংখ্যা কিনা', '"X − 10 বিজোড় পূর্ণসংখ্যা" → X বিজোড় → X − 5 জোড়'], { q: 'X − 5 জোড়? I: X − 15 পূর্ণসংখ্যা; II: X − 10 বিজোড় পূর্ণসংখ্যা', steps: ['I: জোড়/বিজোড় অজানা → নয়', 'II: X বিজোড় → X − 5 জোড় → যথেষ্ট', 'উত্তর: শুধু II'] }, ['ds_yn']),
    P('x > y? (বর্গের ফাঁদ)', 'দেখলেই বুঝবে: বিবৃতিতে x² > y² বা xy > 0।', ['চিহ্ন অজানা হলে counter-example খোঁজো (3, 1) ও (−3, 1)', 'দুটো ধনাত্মক জানা থাকলে তবেই'], { q: 'x > y? I: x² > y²; II: x, y ধনাত্মক', steps: ['I: x = −3, y = 1 → না; x = 3, y = 1 → হ্যাঁ', 'একসাথে: ধনাত্মক হলে x > y', 'উত্তর: দুটো একসাথে'] }, ['ds_yn']),
    P('a% of b = s% of t?', 'দেখলেই বুঝবে: দুই শতাংশের সমতা জিজ্ঞাসা।', ['a% of b = ab/100', 'তাই প্রশ্ন আসলে ab = st কিনা'], { q: 'a% of b = s% of t? I: a + b = s + t; II: ab ≠ st', steps: ['I: যোগফল সমান — গুণফল অজানা → নয়', 'II: নিশ্চিত "না" → যথেষ্ট', 'উত্তর: শুধু II'] }),
    P('কল্পিত গড় (assumed mean)', 'দেখলেই বুঝবে: পরিসংখ্যানে A দেওয়া, Σf, Σfd, শ্রেণির সীমা — কোনগুলো লাগে।', ['Mean = A + Σfd/Σf', 'Σf ও Σfd দুটোই লাগে; শ্রেণির শুরু অপ্রয়োজনীয়'], { q: 'A = 50 হলে গড়? I: Σf = 100; II: Σfd = 250', steps: ['50 + 250/100', '= 52.5', 'উত্তর: দুটো একসাথে'] }),
    P('মোট বিক্রয় (অনুমান নয়)', 'দেখলেই বুঝবে: একটা বিবৃতিতে সংখ্যা × দাম, অন্যটায় "অন্য কোনো পণ্য নেই"।', ['শুধু একটা পণ্যের বিক্রি জানা', 'অন্য পণ্য না থাকা নিশ্চিত হলে তবেই মোট'], { q: 'কোম্পানির মোট বিক্রয়? I: 75000 সাবান ₹70 দরে; II: আর কোনো পণ্য নেই', steps: ['I একা: অন্য পণ্য থাকতে পারে → নয়', 'একসাথে: 75000 × 70 = ₹52,50,000', 'উত্তর: দুটো একসাথে'] }),
    P('দুটো বিবৃতি আলাদাভাবে একই উত্তর', 'দেখলেই বুঝবে: দুটো বিবৃতিই আলাদা পথে একই মান দেয়।', ['প্রতিটি একা পরীক্ষা', 'দুটোই পারলে "যেকোনো একটি"'], { q: 'সমান ওজনের 6টি বাক্সের মোট ওজন? I: প্রতিটির 1/3 = 2 kg; II: 4টি বাক্স 2টির চেয়ে 12 kg বেশি', steps: ['I: প্রতিটি 6 kg → 36 kg', 'II: 2টি = 12 kg → প্রতিটি 6 → 36 kg', 'উত্তর: যেকোনো একটি'] }),
  ],
  mistakes: [
    'উত্তর পুরো হিসাব করতে বসে যাওয়া — শুধু "নির্দিষ্ট মান পাওয়া যাবে কিনা" দেখলেই চলে।',
    'শুধু I যথেষ্ট হলে II না দেখেই উত্তর দেওয়া — "যেকোনো একটি" হতে পারে।',
    'একা যথেষ্ট বিবৃতির সাথে অন্যটা মিলিয়ে "দুটো একসাথে" বেছে নেওয়া।',
    'একই তথ্যের দুই রূপকে দুটো আলাদা তথ্য ভাবা।',
    'x² = k বা দ্বিঘাত থেকে একটা মান ধরে নেওয়া।',
    'নিশ্চিত "না"-কে "যথেষ্ট নয়" ভাবা।',
    'নিজের জানা সাধারণ তথ্য (যেমন কোম্পানির অন্য পণ্য নেই) অনুমান করে নেওয়া।',
    'শুধু অনুপাত থেকে মান বের হয় ভাবা।',
    'নির্ভরশীল সমীকরণ (একটা অন্যটার গুণিতক) না চেনা।',
  ],
  revise: [
    'Order: I alone → II alone → both together',
    'n unknowns need n independent equations',
    'a₁/a₂ = b₁/b₂ = c₁/c₂ ⇒ same equation (not independent)',
    'Ratio + any one actual value ⇒ all values',
    'Sum & average, % & ratio = same information',
    'Definite "No" = sufficient',
    'x² = k ⇒ ±√k: sign needed',
    'If a | n and b | n then LCM(a, b) | n',
    'Rectangle: 2lb = (l + b)² − d²',
    'Right triangle: Area = [(p − c)² − c²]/4',
    'CI − SI (2 years) = SI × R/200 = P(R/100)²',
    'Number − reversed (2-digit) = 9(x − y)',
    'Still water = (D + U)/2; stream = (D − U)/2',
    '∠A + ∠B + ∠C = 180° is never new information',
    'Slope needs two points, or full equation, or a parallel/perpendicular line',
  ],
};

export default { id: 'ds', icon: '?', en: 'Data Sufficiency', bn: 'তথ্য পর্যাপ্ততা', color: '#7c2d12', types, lessons, calcs, notes };
