import { ri, pick, gcd, fmt as f, mk as mk0, mkS } from '../util.js';

// integer answers get integer distractors (a stray decimal would give the answer away)
const mk = (o) => mk0({ ...o, wrong: Number.isInteger(o.ans) ? (o.wrong || []).map(Math.round) : o.wrong });

const lcm = (a, b) => (a / gcd(a, b)) * b;
const fr = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const KIND = {
  n: { st: 1, en: 'consecutive natural numbers', bn: 'ক্রমিক স্বাভাবিক সংখ্যা' },
  e: { st: 2, en: 'consecutive even numbers', bn: 'ক্রমিক জোড় সংখ্যা' },
  o: { st: 2, en: 'consecutive odd numbers', bn: 'ক্রমিক বিজোড় সংখ্যা' },
};
const parity = (x, k) => (k === 'e' && x % 2 ? x + 1 : k === 'o' && x % 2 === 0 ? x + 1 : x);
const cf = (n) => (n === 1 ? '' : n);
const sg = (n) => (n < 0 ? `−${-n}` : `${n}`);
const properFrac = (dens) => { let p, q; do { q = pick(dens); p = ri(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; };

// two-digit numbers that are an exact multiple of their digit sum (digits non-zero, not equal)
const MULT = [];
for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (a !== b && (10 * a + b) % (a + b) === 0) MULT.push([a, b, (10 * a + b) / (a + b)]);

const types = [
  {
    id: 'sumdiff', lvl: 1, bn: 'যোগফল ও অন্তর থেকে সংখ্যা',
    gen() {
      let a, b;
      do { a = ri(15, 160); b = ri(4, 150); } while (b >= a);
      const S = a + b, D = a - b, big = Math.random() < 0.5;
      return mk({
        en: `The sum of two numbers is ${S} and their difference is ${D}. Find the ${big ? 'larger' : 'smaller'} number.`,
        bn: `দুটি সংখ্যার যোগফল ${S} এবং অন্তর ${D}। ${big ? 'বড়' : 'ছোট'} সংখ্যাটি কত?`,
        ans: big ? a : b, wrong: [big ? b : a, big ? S + D : S - D, S / 2, D],
        steps: [
          `বড় + ছোট = ${S}, বড় − ছোট = ${D}`,
          big ? `দুটো সমীকরণ যোগ করে: 2 × বড় = ${S} + ${D} = ${S + D}` : `প্রথমটা থেকে দ্বিতীয়টা বিয়োগ করে: 2 × ছোট = ${S} − ${D} = ${S - D}`,
          big ? `বড় = ${S + D} ÷ 2 = ${a}` : `ছোট = ${S - D} ÷ 2 = ${b}`,
        ],
        trick: 'বড় = (যোগফল + অন্তর)/2, ছোট = (যোগফল − অন্তর)/2। 2 দিয়ে ভাগ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'consec', lvl: 1, bn: 'ক্রমিক সংখ্যার যোগফল',
    gen() {
      const k = pick(['n', 'e', 'o']), { st } = KIND[k], n = pick([3, 4, 5]);
      const x = parity(ri(5, 80), k), c = (st * n * (n - 1)) / 2, S = n * x + c, last = x + st * (n - 1), big = Math.random() < 0.5;
      const terms = Array.from({ length: n }, (_, i) => (i === 0 ? 'x' : `(x + ${st * i})`)).join(' + ');
      return mk({
        en: `The sum of ${n} ${KIND[k].en} is ${S}. Find the ${big ? 'largest' : 'smallest'} of them.`,
        bn: `${n}টি ${KIND[k].bn}র যোগফল ${S}। এদের মধ্যে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} সংখ্যাটি কত?`,
        ans: big ? last : x, wrong: big ? [x, last + st, Math.round(S / n)] : [last, x + st, Math.round(S / n)],
        steps: [
          `ধরি ক্ষুদ্রতম সংখ্যা x; পরপর সংখ্যার ব্যবধান ${st}`,
          `${terms} = ${S}`,
          `${n}x + ${c} = ${S} → ${n}x = ${S - c} → x = ${x}`,
          big ? `বৃহত্তম = x + ${st * (n - 1)} = ${last}` : `ক্ষুদ্রতম = ${x}`,
        ],
        trick: `গড় = ${S} ÷ ${n} = ${f(S / n)}, এটাই মাঝের মান। মাঝ থেকে দুই দিকে ${st} করে সরে সংখ্যাগুলো পাওয়া যায়।`,
      });
    },
  },
  {
    id: 'frac', lvl: 1, bn: 'সংখ্যার ভগ্নাংশ',
    gen() {
      let p, q, r, s;
      do { [p, q] = properFrac([3, 4, 5, 6, 7, 8, 9]); [r, s] = properFrac([3, 4, 5, 6, 8]); } while (p * s === r * q);
      const N = lcm(q, s) * ri(2, 12), V = (N * p) / q, A = (N * r) / s;
      return mk({
        en: `If ${p}/${q} of a number is ${V}, what is ${r}/${s} of that number?`,
        bn: `কোনো সংখ্যার ${p}/${q} অংশ ${V} হলে, সংখ্যাটির ${r}/${s} অংশ কত?`,
        ans: A, wrong: [N, (V * r) / s, Math.abs(V - A)],
        steps: [`ধরি সংখ্যাটি x; (${p}/${q}) × x = ${V}`, `x = ${V} × ${q}/${p} = ${N}`, `${r}/${s} × ${N} = ${A}`],
        trick: 'আগে পুরো সংখ্যাটা বের করো, তারপর নতুন ভগ্নাংশ নাও। প্রদত্ত মানের উপর সরাসরি নতুন ভগ্নাংশ বসানো ভুল।',
      });
    },
  },
  {
    id: 'linear', lvl: 1, bn: 'কথা থেকে সমীকরণ',
    gen() {
      let a, c, x, b, d;
      do { a = ri(3, 9); c = ri(1, a - 1); x = ri(3, 40); b = ri(1, 30); d = (a - c) * x - b; } while (d < 1);
      const cEn = c === 1 ? 'the number' : `${c} times the number`, cBn = c === 1 ? 'সংখ্যাটির' : `সংখ্যাটির ${c} গুণের`;
      return mk({
        en: `If ${a} times a number is decreased by ${b}, the result is equal to ${cEn} increased by ${d}. Find the number.`,
        bn: `কোনো সংখ্যার ${a} গুণ থেকে ${b} বিয়োগ করলে যা হয়, তা ${cBn} সাথে ${d} যোগ করলে যা হয় তার সমান। সংখ্যাটি কত?`,
        ans: x, wrong: [(d - b) / (a - c), (b + d) / (a + c), b + d, (b + d) / a],
        steps: ['ধরি সংখ্যাটি x', `${a}x − ${b} = ${c === 1 ? '' : c}x + ${d}`, `${a}x − ${c === 1 ? '' : c}x = ${d} + ${b} → ${a - c}x = ${b + d}`, `x = ${b + d} ÷ ${a - c} = ${x}`],
        trick: 'x-যুক্ত পদ এক দিকে, সংখ্যা অন্য দিকে। পক্ষ বদলালে চিহ্ন বদলায় — −b বাঁ থেকে ডানে গেলে +b হয়।',
      });
    },
  },
  {
    id: 'prodsum', lvl: 2, bn: 'যোগফল ও গুণফল থেকে বর্গের যোগ/অন্তর',
    gen() {
      let a, b;
      do { a = ri(3, 30); b = ri(3, 30); } while (a <= b);
      const S = a + b, P = a * b, sq = Math.random() < 0.6;
      if (sq) return mk({
        en: `The sum of two numbers is ${S} and their product is ${P}. Find the sum of their squares.`,
        bn: `দুটি সংখ্যার যোগফল ${S} এবং গুণফল ${P}। সংখ্যা দুটির বর্গের যোগফল কত?`,
        ans: a * a + b * b, wrong: [S * S - P, S * S + 2 * P, S * S],
        steps: ['সূত্র: a² + b² = (a + b)² − 2ab', `= ${S}² − 2 × ${P}`, `= ${S * S} − ${2 * P} = ${a * a + b * b}`],
        trick: 'সংখ্যা দুটো আলাদা করে বের করার দরকার নেই — সরাসরি সূত্রে বসাও।',
      });
      return mk({
        en: `The sum of two numbers is ${S} and their product is ${P}. Find the difference between the numbers.`,
        bn: `দুটি সংখ্যার যোগফল ${S} এবং গুণফল ${P}। সংখ্যা দুটির অন্তর কত?`,
        ans: a - b, wrong: [S * S - 4 * P, S - Math.round(Math.sqrt(P)), Math.round(Math.sqrt(S * S - 2 * P))],
        steps: ['সূত্র: (a − b)² = (a + b)² − 4ab', `= ${S}² − 4 × ${P} = ${S * S} − ${4 * P} = ${(a - b) ** 2}`, `a − b = √${(a - b) ** 2} = ${a - b}`],
        trick: '(a − b)² পাওয়ার পর বর্গমূল নিতে ভুলো না — ওটাই সবচেয়ে সাধারণ ভুল।',
      });
    },
  },
  {
    id: 'recip', lvl: 2, bn: 'বিপরীত সংখ্যার যোগফল',
    gen() {
      const a = ri(3, 25), b = ri(3, 25), S = a + b, P = a * b;
      return mkS({
        en: `The sum of two numbers is ${S} and their product is ${P}. Find the sum of their reciprocals.`,
        bn: `দুটি সংখ্যার যোগফল ${S} এবং গুণফল ${P}। সংখ্যা দুটির অন্যোন্যক (reciprocal)-এর যোগফল কত?`,
        ans: fr(S, P), wrong: [fr(P, S), fr(1, S), fr(2, S), fr(1, P)],
        steps: ['1/a + 1/b = (b + a)/(ab)', `= যোগফল/গুণফল = ${S}/${P}`, `= ${fr(S, P)}`],
        trick: 'অন্যোন্যকের যোগফল = যোগফল ÷ গুণফল। উল্টো (গুণফল ÷ যোগফল) লিখে ফেলা সাধারণ ভুল।',
      });
    },
  },
  {
    id: 'digits', lvl: 2, bn: 'দুই অঙ্কের সংখ্যা ও অঙ্ক উল্টানো',
    gen() {
      let a, b;
      do { a = ri(1, 9); b = ri(1, 9); } while (a === b);
      const N = 10 * a + b, R = 10 * b + a, s = a + b, D = 9 * Math.abs(a - b), up = b > a;
      return mk({
        en: Math.random() < 0.5 ? `The sum of the digits of a two-digit number is ${s}. The number obtained by interchanging its digits is ${up ? 'greater' : 'less'} than the original number by ${D}. Find the number.` : `A two-digit number has digit sum ${s}. When its digits are reversed, the new number is ${D} ${up ? 'more' : 'less'} than the original. Find the original number.`,
        bn: `একটি দুই অঙ্কের সংখ্যার অঙ্কদুটির যোগফল ${s}। অঙ্কদুটি স্থান বদল করলে যে সংখ্যা পাওয়া যায়, তা মূল সংখ্যার চেয়ে ${D} ${up ? 'বেশি' : 'কম'}। সংখ্যাটি কত?`,
        ans: N, wrong: [R, N + 9, N - 9],
        steps: [
          'ধরি দশকের অঙ্ক x, এককের অঙ্ক y; সংখ্যা = 10x + y',
          `x + y = ${s}`,
          up ? `(10y + x) − (10x + y) = 9(y − x) = ${D} → y − x = ${D / 9}` : `(10x + y) − (10y + x) = 9(x − y) = ${D} → x − y = ${D / 9}`,
          `সমাধান: x = ${a}, y = ${b}`,
          `সংখ্যা = ${N}`,
        ],
        trick: `উল্টানো সংখ্যা ও মূল সংখ্যার পার্থক্য সবসময় 9 × (অঙ্কের পার্থক্য)। তাই ${D} ÷ 9 = ${D / 9} হলো অঙ্কের পার্থক্য।`,
      });
    },
  },
  {
    id: 'sqdiff', lvl: 2, bn: 'বর্গের অন্তর',
    gen() {
      const a = ri(10, 60), b = ri(2, a - 1), D = a - b, E = a * a - b * b, big = Math.random() < 0.5;
      return mk({
        en: `The difference between two numbers is ${D} and the difference between their squares is ${E}. Find the ${big ? 'larger' : 'smaller'} number.`,
        bn: `দুটি সংখ্যার অন্তর ${D} এবং তাদের বর্গের অন্তর ${E}। ${big ? 'বড়' : 'ছোট'} সংখ্যাটি কত?`,
        ans: big ? a : b, wrong: [big ? b : a, a + b, E / (2 * D)],
        steps: ['a² − b² = (a + b)(a − b)', `${E} = (a + b) × ${D} → a + b = ${E / D}`, `a − b = ${D}`, big ? `a = (${a + b} + ${D})/2 = ${a}` : `b = (${a + b} − ${D})/2 = ${b}`],
        trick: 'বর্গের অন্তর ÷ সংখ্যার অন্তর = সংখ্যার যোগফল। তারপর যোগফল-অন্তরের সাধারণ নিয়ম।',
      });
    },
  },
  {
    id: 'digratio', lvl: 3, bn: 'অঙ্কের শর্ত থেকে সংখ্যা',
    gen() {
      if (Math.random() < 0.5) {
        const [a, b, k] = pick(MULT), N = 10 * a + b, R = 10 * b + a, D = Math.abs(R - N), up = b > a;
        const g = gcd(k - 1, 10 - k), u = (k - 1) / g, v = (10 - k) / g, t = a / u;
        const others = MULT.filter((m) => m[2] === k && m[0] !== a).map((m) => 10 * m[0] + m[1]);
        return mk({
          en: `A two-digit number is ${k} times the sum of its digits. If ${D} is ${up ? 'added to' : 'subtracted from'} the number, its digits are reversed. Find the number.`,
          bn: `একটি দুই অঙ্কের সংখ্যা তার অঙ্কদুটির যোগফলের ${k} গুণ। সংখ্যাটির সাথে ${D} ${up ? 'যোগ' : 'বিয়োগ'} করলে অঙ্কদুটি উল্টে যায়। সংখ্যাটি কত?`,
          ans: N, wrong: [R, ...others, N + 9],
          steps: [
            'ধরি দশকের অঙ্ক x, এককের অঙ্ক y',
            `10x + y = ${k}(x + y) → ${10 - k}x = ${k - 1}y → x : y = ${u} : ${v}`,
            `অঙ্ক উল্টালে পার্থক্য 9 × |x − y| = ${D} → |x − y| = ${D / 9}`,
            `x = ${u}t, y = ${v}t → ${Math.abs(u - v)}t = ${D / 9} → t = ${t}`,
            `x = ${a}, y = ${b} → সংখ্যা = ${N}`,
          ],
          trick: 'অপশন থেকে মিলিয়ে নাও: অঙ্কের যোগফল দিয়ে ভাগ করে দেখো, আর উল্টে পার্থক্য দেখো।',
        });
      }
      let p, q, t;
      do { p = ri(1, 9); q = ri(1, 9); } while (p === q || gcd(p, q) !== 1 || Math.max(p, q) > 9);
      do { t = ri(1, 9); } while (Math.max(p, q) * t > 9);
      const a = p * t, b = q * t, N = 10 * a + b, R = 10 * b + a, D = Math.abs(N - R);
      return mk({
        en: `In a two-digit number, the ratio of the tens digit to the units digit is ${p} : ${q}. The difference between the number and the number formed by reversing its digits is ${D}. Find the number.`,
        bn: `একটি দুই অঙ্কের সংখ্যায় দশকের অঙ্ক ও এককের অঙ্কের অনুপাত ${p} : ${q}। সংখ্যাটি ও অঙ্ক উল্টে পাওয়া সংখ্যার পার্থক্য ${D}। সংখ্যাটি কত?`,
        ans: N, wrong: [R, 10 * p + q !== N ? 10 * p + q : N + 9, N - 9],
        steps: [`দশকের অঙ্ক = ${p}t, এককের অঙ্ক = ${q}t`, `পার্থক্য = 9 × |${p}t − ${q}t| = ${9 * Math.abs(p - q)}t`, `${9 * Math.abs(p - q)}t = ${D} → t = ${t}`, `অঙ্ক ${a} ও ${b} → সংখ্যা = ${N}`],
        trick: 'অনুপাতের দিকটা খেয়াল করো — দশকের অঙ্ক আগে। উল্টো বসালে উল্টানো সংখ্যাটাই উত্তর হয়ে যায় (ফাঁদ)।',
      });
    },
  },
  {
    id: 'parts', lvl: 3, bn: 'সংখ্যাকে দুই ভাগে ভাগ',
    gen() {
      let x, y, p, q, r1, r2;
      do {
        [x, y] = properFrac([2, 3, 4, 5, 6]); [p, q] = properFrac([2, 3, 4, 5, 6, 7]);
        const g = gcd(p * y, q * x); r1 = (p * y) / g; r2 = (q * x) / g;
      } while (r1 === r2 || r1 + r2 > 25);
      const k = ri(2, Math.max(2, Math.floor(400 / (r1 + r2)))), N = (r1 + r2) * k, A = r1 * k;
      return mk({
        en: `Divide ${N} into two parts such that ${x}/${y} of the first part is equal to ${p}/${q} of the second part. Find the first part.`,
        bn: `${N}-কে এমন দুই ভাগে ভাগ করো যাতে প্রথম ভাগের ${x}/${y} অংশ দ্বিতীয় ভাগের ${p}/${q} অংশের সমান। প্রথম ভাগটি কত?`,
        ans: A, wrong: [r2 * k, N / 2, Math.round((N * x) / y)],
        steps: [`(${x}/${y}) × A = (${p}/${q}) × B`, `A : B = (${p}/${q}) : (${x}/${y}) = ${p * y} : ${q * x} = ${r1} : ${r2}`, `মোট ভাগ = ${r1 + r2}, 1 ভাগ = ${N} ÷ ${r1 + r2} = ${k}`, `প্রথম ভাগ = ${r1} × ${k} = ${A}`],
        trick: 'aA = bB হলে A : B = b : a — অনুপাত উল্টে যায়। এখানেই বেশিরভাগ ভুল হয়।',
      });
    },
  },
  {
    id: 'fracdiff', lvl: 3, bn: 'দুই ভগ্নাংশের পার্থক্য',
    gen() {
      let p, q, r, s;
      do { [p, q] = properFrac([2, 3, 4, 5, 6, 7, 8]); [r, s] = properFrac([3, 4, 5, 6, 7, 8, 9]); } while (p * s <= r * q);
      const L = lcm(q, s), N = L * ri(2, 15), V = N * (p / q - r / s), num = p * s - r * q, den = q * s;
      return mk({
        en: `The difference between ${p}/${q} of a number and ${r}/${s} of the same number is ${f(V)}. Find the number.`,
        bn: `কোনো সংখ্যার ${p}/${q} অংশ ও ${r}/${s} অংশের পার্থক্য ${f(V)}। সংখ্যাটি কত?`,
        ans: N, wrong: [(V * den) / (p * s + r * q), (V * q) / p, (V * s) / r],
        steps: [`ধরি সংখ্যাটি x; (${p}/${q})x − (${r}/${s})x = ${f(V)}`, `x × (${p * s} − ${r * q})/${den} = ${f(V)} → x × ${fr(num, den)} = ${f(V)}`, `x = ${f(V)} × ${fr(den, num)} = ${N}`],
        trick: 'ভগ্নাংশ দুটো আগে বিয়োগ করে একটা ভগ্নাংশ বানাও, তারপর উল্টে গুণ করো।',
      });
    },
  },
  {
    id: 'consecprod', lvl: 3, bn: 'ক্রমিক সংখ্যার গুণফল',
    gen() {
      const k = pick(['n', 'e', 'o']), { st } = KIND[k], x = parity(ri(6, 99), k), y = x + st, P = x * y;
      return mk({
        en: `The product of two ${KIND[k].en} is ${P}. Find their sum.`,
        bn: `দুটি ${KIND[k].bn}র গুণফল ${P}। সংখ্যা দুটির যোগফল কত?`,
        ans: x + y, wrong: [x, y, 2 * x + 2 * st, 2 * x - st],
        steps: [`ধরি সংখ্যা দুটি x ও x + ${st}`, `√${P} ≈ ${f(Math.sqrt(P))}, তাই সংখ্যাগুলো এর দুই পাশে`, `${x} × ${y} = ${P} ✓`, `যোগফল = ${x} + ${y} = ${x + y}`],
        trick: 'দুই ক্রমিক সংখ্যার গুণফলের বর্গমূল প্রায় তাদের গড়। তাই যোগফল ≈ 2√P।',
      });
    },
  },
  {
    id: 'ratiosum', lvl: 1, bn: 'অনুপাত ও যোগফল/অন্তর',
    gen() {
      let p, q;
      do { p = ri(1, 9); q = ri(2, 11); } while (p >= q || gcd(p, q) !== 1);
      const k = ri(3, 25), A = p * k, B = q * k, useSum = Math.random() < 0.5, V = useSum ? A + B : B - A, big = Math.random() < 0.5, ans = big ? B : A;
      return mk({
        en: `Two numbers are in the ratio ${p} : ${q}. If their ${useSum ? 'sum' : 'difference'} is ${V}, find the ${big ? 'larger' : 'smaller'} number.`,
        bn: `দুটি সংখ্যার অনুপাত ${p} : ${q}। তাদের ${useSum ? 'যোগফল' : 'অন্তর'} ${V} হলে ${big ? 'বড়' : 'ছোট'} সংখ্যাটি কত?`,
        ans, wrong: [big ? A : B, k, (V / (useSum ? q - p : p + q)) * (big ? q : p), V * (big ? q : p)],
        steps: [`ধরি সংখ্যা দুটি ${p}k ও ${q}k`, useSum ? `${p}k + ${q}k = ${p + q}k = ${V}` : `${q}k − ${p}k = ${q - p}k = ${V}`, `k = ${V} ÷ ${useSum ? p + q : q - p} = ${k}`, `${big ? 'বড়' : 'ছোট'} সংখ্যা = ${big ? q : p} × ${k} = ${ans}`],
        trick: `${useSum ? 'যোগফল ÷ মোট ভাগ' : 'অন্তর ÷ ভাগের অন্তর'} = 1 ভাগ। ${useSum ? '' : 'অন্তর দেওয়া থাকলে মোট ভাগ দিয়ে ভাগ করা ভুল।'}`.trim(),
      });
    },
  },
  {
    id: 'pctnum', lvl: 1, bn: 'শতাংশ দিয়ে সংখ্যা',
    gen() {
      const p = pick([10, 15, 20, 25, 30, 35, 40, 45, 60, 75]), x = 20 * ri(2, 40), b = (x * (100 - p)) / 100, t = ri(0, 2);
      const en = [
        `When ${p}% of a number is added to ${b}, the result is the number itself. Find the number.`,
        `A number is decreased by ${p}% of itself and the result is ${b}. Find the number.`,
        `${b} is ${p}% less than a number. Find the number.`,
      ][t];
      const bn = [
        `কোনো সংখ্যার ${p}%-এর সাথে ${b} যোগ করলে সংখ্যাটিই পাওয়া যায়। সংখ্যাটি কত?`,
        `একটি সংখ্যা থেকে তার নিজের ${p}% বাদ দিলে ${b} থাকে। সংখ্যাটি কত?`,
        `${b} একটি সংখ্যার চেয়ে ${p}% কম। সংখ্যাটি কত?`,
      ][t];
      return mk({
        en, bn, ans: x, wrong: [(b * (100 + p)) / 100, b + p, (b * 100) / p],
        steps: ['ধরি সংখ্যাটি x', t === 0 ? `(${p}/100)x + ${b} = x → x − ${p / 100}x = ${b}` : `x − (${p}/100)x = ${b}`, `(${100 - p}/100)x = ${b}`, `x = ${b} × 100/${100 - p} = ${x}`],
        trick: `সংখ্যার ${100 - p}% = ${b} → 100% = ${b} × 100 ÷ ${100 - p}। ${b}-এর সাথে ${p}% যোগ করা (${f((b * (100 + p)) / 100)}) সবচেয়ে সাধারণ ভুল।`,
      });
    },
  },
  {
    id: 'wrongop', lvl: 2, bn: 'ভুল গুণ / ভুল ভাগ',
    gen() {
      let a, b;
      do { a = ri(2, 7); b = ri(3, 9); } while (a >= b || gcd(a, b) !== 1);
      const k = ri(1, 12), x = a * b * k, D = k * (b * b - a * a), up = Math.random() < 0.5, div = Math.random() < 0.5;
      // up: correct factor a/b, used b/a -> got more. else correct b/a, used a/b -> got less
      const [cn, cd] = up ? [a, b] : [b, a], [un, ud] = up ? [b, a] : [a, b];
      const how = div ? `divided it by ${cn}/${cd} instead` : `multiplied it by ${un}/${ud} instead`, howBn = div ? `ভুল করে ${cn}/${cd} দিয়ে ভাগ করল` : `ভুল করে ${un}/${ud} দিয়ে গুণ করল`;
      return mk({
        en: `A student was asked to multiply a number by ${cn}/${cd}, but he ${how}. His answer was ${D} ${up ? 'more' : 'less'} than the correct answer. Find the number.`,
        bn: `একজন ছাত্রকে একটি সংখ্যাকে ${cn}/${cd} দিয়ে গুণ করতে বলা হলো, কিন্তু সে ${howBn}। তার উত্তর সঠিক উত্তরের চেয়ে ${D} ${up ? 'বেশি' : 'কম'} হলো। সংখ্যাটি কত?`,
        ans: x, wrong: [(D * a * b) / ((b - a) * (b - a)), (D * cd) / cn, D * a, x + a * b],
        steps: ['ধরি সংখ্যাটি x', div ? `${cn}/${cd} দিয়ে ভাগ = ${un}/${ud} দিয়ে গুণ` : `ভুল গুণক ${un}/${ud}, সঠিক গুণক ${cn}/${cd}`, `${up ? `(${un}/${ud})x − (${cn}/${cd})x` : `(${cn}/${cd})x − (${un}/${ud})x`} = ${D}`, `x × (${b * b} − ${a * a})/${a * b} = ${D} → x × ${b * b - a * a}/${a * b} = ${D}`, `x = ${D} × ${a * b}/${b * b - a * a} = ${x}`],
        trick: `p/q ও q/p-এর পার্থক্য = (q² − p²)/pq। তাই x = D × pq/(q² − p²) = ${D} × ${a * b}/${b * b - a * a}।`,
      });
    },
  },
  {
    id: 'recipx', lvl: 2, bn: 'সংখ্যা ও তার reciprocal',
    gen() {
      const md = ri(0, 2);
      if (md === 2) {
        const x = ri(2, 30), n2 = x ** 4 + 1, d2 = x * x;
        return mkS({
          en: `If x + 1/x = ${x * x + 1}/${x}, find the value of x² + 1/x².`,
          bn: `x + 1/x = ${x * x + 1}/${x} হলে x² + 1/x²-এর মান কত?`,
          ans: `${n2}/${d2}`, wrong: [`${(x * x + 1) ** 2}/${d2}`, `${n2 + 2 * d2}/${d2}`, `${x * x + 1}/${d2}`, `${n2 - 1}/${d2}`],
          steps: ['x² + 1/x² = (x + 1/x)² − 2', `= (${x * x + 1}/${x})² − 2 = ${(x * x + 1) ** 2}/${d2} − 2`, `= (${(x * x + 1) ** 2} − ${2 * d2})/${d2} = ${n2}/${d2}`],
          trick: `সরাসরি: x = ${x}, তাই x² + 1/x² = ${d2} + 1/${d2} = ${n2}/${d2}। বর্গ করার পর 2 বিয়োগ করতে ভুলো না।`,
        });
      }
      const x = ri(2, 50), plus = md === 0, num = plus ? x * x + 1 : x * x - 1, w = Math.random() < 0.5;
      return mk({
        en: w ? `The ${plus ? 'sum of a positive integer and its reciprocal' : 'difference between a positive integer and its reciprocal'} is ${num}/${x}. Find the integer.`
          : `When the reciprocal of a natural number is ${plus ? 'added to' : 'subtracted from'} the number, the result is ${num}/${x}. Find the number.`,
        bn: w ? `একটি ধনাত্মক পূর্ণসংখ্যা ও তার reciprocal-এর ${plus ? 'যোগফল' : 'পার্থক্য'} ${num}/${x}। পূর্ণসংখ্যাটি কত?`
          : `একটি স্বাভাবিক সংখ্যা থেকে তার reciprocal ${plus ? 'যোগ' : 'বিয়োগ'} করলে ${num}/${x} পাওয়া যায়। সংখ্যাটি কত?`,
        ans: x, wrong: [x + 1, x - 1, x * x, x + 2],
        steps: [`ধরি সংখ্যাটি x; x ${plus ? '+' : '−'} 1/x = (x² ${plus ? '+' : '−'} 1)/x`, `(x² ${plus ? '+' : '−'} 1)/x = ${num}/${x}`, `হর মিলিয়ে x = ${x} (চেক: ${x}² ${plus ? '+' : '−'} 1 = ${num})`],
        trick: `x ${plus ? '+' : '−'} 1/x আকারে ভাঙো: ${num}/${x} = ${x} ${plus ? '+' : '−'} 1/${x}। হরই সংখ্যাটি।`,
      });
    },
  },
  {
    id: 'consecsq', lvl: 2, bn: 'ক্রমিক সংখ্যার বর্গের যোগফল',
    gen() {
      if (Math.random() < 0.5) {
        const m = ri(4, 70), S = 3 * m * m + 2, askSum = Math.random() < 0.5, ans = askSum ? 3 * m : m + 1;
        return mk({
          en: `The sum of the squares of three consecutive natural numbers is ${S}. Find ${askSum ? 'the sum of the numbers' : 'the largest number'}.`,
          bn: `তিনটি ক্রমিক স্বাভাবিক সংখ্যার বর্গের যোগফল ${S}। ${askSum ? 'সংখ্যা তিনটির যোগফল' : 'বৃহত্তম সংখ্যাটি'} কত?`,
          ans, wrong: askSum ? [3 * m + 3, m, 3 * m - 3] : [m, m + 2, m - 1],
          steps: ['ধরি সংখ্যাগুলো (m − 1), m, (m + 1)', `(m − 1)² + m² + (m + 1)² = 3m² + 2 = ${S}`, `3m² = ${S - 2} → m² = ${m * m} → m = ${m}`, `সংখ্যাগুলো ${m - 1}, ${m}, ${m + 1} → ${askSum ? `যোগফল = ${3 * m}` : `বৃহত্তম = ${m + 1}`}`],
          trick: 'মাঝের সংখ্যাকে m ধরলে বর্গের যোগফল 3m² + 2 — এক ধাপে m।',
        });
      }
      const x = ri(5, 80), S = x * x + (x + 1) * (x + 1);
      return mk({
        en: `The sum of the squares of two consecutive natural numbers is ${S}. Find the larger number.`,
        bn: `দুটি ক্রমিক স্বাভাবিক সংখ্যার বর্গের যোগফল ${S}। বড় সংখ্যাটি কত?`,
        ans: x + 1, wrong: [x, x + 2, 2 * x + 1],
        steps: ['ধরি সংখ্যা দুটি x ও x + 1', `x² + (x + 1)² = 2x² + 2x + 1 = ${S}`, `${S} ÷ 2 = ${f(S / 2)}, √${f(S / 2)} ≈ ${f(Math.sqrt(S / 2))} → সংখ্যা দুটি ${x} ও ${x + 1}`, `চেক: ${x * x} + ${(x + 1) * (x + 1)} = ${S} ✓ → বড় = ${x + 1}`],
        trick: 'S ÷ 2-এর বর্গমূল দুটো সংখ্যার ঠিক মাঝে থাকে — তার দুই পাশের পূর্ণসংখ্যাই উত্তর।',
      });
    },
  },
  {
    id: 'ratiochain', lvl: 2, bn: 'তিন সংখ্যার অনুপাত-শৃঙ্খল',
    gen() {
      let a, b, c, d, u;
      do {
        a = ri(1, 7); b = ri(2, 8); c = ri(2, 8); d = ri(2, 9);
        u = [a * c, b * c, b * d];
        const g = gcd(gcd(u[0], u[1]), u[2]); u = u.map((v) => v / g);
      } while (a === b || c === d || u[0] + u[1] + u[2] > 40 || gcd(a, b) !== 1 || gcd(c, d) !== 1);
      const U = u[0] + u[1] + u[2], k = ri(2, Math.max(2, Math.floor(600 / U))), S = U * k, w = ri(0, 2), nm = ['first', 'second', 'third'][w], nmB = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][w];
      return mk({
        en: `The sum of three numbers is ${S}. The ratio of the first to the second is ${a} : ${b} and that of the second to the third is ${c} : ${d}. Find the ${nm} number.`,
        bn: `তিনটি সংখ্যার যোগফল ${S}। প্রথম ও দ্বিতীয়ের অনুপাত ${a} : ${b} এবং দ্বিতীয় ও তৃতীয়ের অনুপাত ${c} : ${d}। ${nmB} সংখ্যাটি কত?`,
        ans: u[w] * k, wrong: [[a, b, d][w] * Math.round(S / (a + b + d)), u[(w + 1) % 3] * k, Math.round(S / 3)],
        steps: [`A : B = ${a} : ${b}, B : C = ${c} : ${d}`, `B দুই অনুপাতে মেলাতে: A : B : C = ${a}×${c} : ${b}×${c} : ${b}×${d} = ${u.join(' : ')}`, `মোট ভাগ = ${U}, 1 ভাগ = ${S} ÷ ${U} = ${k}`, `${nmB} সংখ্যা = ${u[w]} × ${k} = ${u[w] * k}`],
        trick: 'মাঝের সংখ্যাটি (B) দুই অনুপাতে সমান করো: প্রথম অনুপাতকে c দিয়ে, দ্বিতীয়টাকে b দিয়ে গুণ।',
      });
    },
  },
  {
    id: 'avg3', lvl: 2, bn: 'গুণিতক সম্পর্কে তিন সংখ্যা',
    gen() {
      let k1, k2;
      do { k1 = ri(2, 6); k2 = ri(2, 6); } while (k1 >= k2);
      const M = lcm(k1, k2), u = [M, M / k1, M / k2], U = u[0] + u[1] + u[2], t = ri(1, Math.max(1, Math.floor(30 / U * 3))) * (3 / gcd(U, 3));
      const nums = u.map((v) => v * t), useAvg = Math.random() < 0.5, V = useAvg ? (U * t) / 3 : U * t, big = Math.random() < 0.5, ans = big ? nums[0] : nums[2];
      const k = (n) => (n === 2 ? 'twice' : n === 3 ? 'thrice' : `${n} times`);
      return mk({
        en: `Of three numbers, the first is ${k(k1)} the second and ${k(k2)} the third. If the ${useAvg ? 'average' : 'sum'} of the three numbers is ${V}, find the ${big ? 'largest' : 'smallest'} number.`,
        bn: `তিনটি সংখ্যার মধ্যে প্রথমটি দ্বিতীয়টির ${k1} গুণ এবং তৃতীয়টির ${k2} গুণ। তিনটি সংখ্যার ${useAvg ? 'গড়' : 'যোগফল'} ${V} হলে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} সংখ্যাটি কত?`,
        ans, wrong: [big ? nums[2] : nums[0], nums[1], Math.round((3 * V) / (1 + k1 + k2)), V],
        steps: [`ধরি প্রথম সংখ্যা = ${M}x (LCM(${k1}, ${k2}) = ${M})`, `দ্বিতীয় = ${M}x/${k1} = ${u[1]}x, তৃতীয় = ${M}x/${k2} = ${u[2]}x`, `যোগফল = ${U}x = ${useAvg ? `3 × ${V} = ` : ''}${U * t} → x = ${t}`, `${big ? 'বৃহত্তম (প্রথম)' : 'ক্ষুদ্রতম (তৃতীয়)'} = ${big ? u[0] : u[2]} × ${t} = ${ans}`],
        trick: 'প্রথম সংখ্যাকে k-গুলোর LCM ধরলে ভগ্নাংশ আসে না। গড় দেওয়া থাকলে আগে 3 দিয়ে গুণ করে যোগফল বানাও।',
      });
    },
  },
  {
    id: 'fracfind', lvl: 2, bn: 'ভগ্নাংশটি নির্ণয়',
    gen() {
      for (;;) {
        const q = ri(3, 25), p = ri(1, q - 1), a = ri(1, 5), b = ri(1, 3);
        if (gcd(p, q) !== 1 || p - b < 1) continue;
        const g1 = gcd(p + a, q + a), r1 = (p + a) / g1, s1 = (q + a) / g1, g2 = gcd(p - b, q - b), r2 = (p - b) / g2, s2 = (q - b) / g2;
        if (g1 === 1 || g2 === 1 || r1 * s2 === r2 * s1) continue;
        const wrong = [`${q}/${p}`, `${p + 1}/${q + 1}`, `${p}/${q + 1}`, `${p + 1}/${q}`, `${r1}/${s1}`].filter((w) => w !== `${p}/${q}`);
        return mkS({
          en: `If ${a} is added to both the numerator and the denominator of a fraction, it becomes ${r1}/${s1}. If ${b} is subtracted from both, it becomes ${r2}/${s2}. Find the fraction.`,
          bn: `একটি ভগ্নাংশের লব ও হর দুটোতেই ${a} যোগ করলে ভগ্নাংশটি ${r1}/${s1} হয়। দুটো থেকেই ${b} বিয়োগ করলে হয় ${r2}/${s2}। ভগ্নাংশটি কত?`,
          ans: `${p}/${q}`, wrong,
          steps: ['ধরি ভগ্নাংশ x/y', `(x + ${a})/(y + ${a}) = ${r1}/${s1} → ${s1}(x + ${a}) = ${r1}(y + ${a}) → ${cf(s1)}x − ${cf(r1)}y = ${sg((r1 - s1) * a)}`, `(x − ${b})/(y − ${b}) = ${r2}/${s2} → ${s2}(x − ${b}) = ${r2}(y − ${b}) → ${cf(s2)}x − ${cf(r2)}y = ${sg((s2 - r2) * b)}`, `সমাধান করে x = ${p}, y = ${q}`, `ভগ্নাংশ = ${p}/${q}`],
          trick: 'অপশন বসিয়ে দেখো — দুটো শর্তই মিলতে হবে। একটা মিললেই থেমো না।',
        });
      }
    },
  },
  {
    id: 'threedig', lvl: 3, bn: 'তিন অঙ্কের সংখ্যা',
    gen() {
      for (;;) {
        const md = ri(0, 2), a = ri(1, 9), c = ri(1, 9);
        let b, k, cond, condBn, s2;
        if (md === 0) { b = a + c; cond = 'its tens digit is equal to the sum of the other two digits'; condBn = 'দশকের অঙ্কটি বাকি দুই অঙ্কের যোগফলের সমান'; }
        else if (md === 1) { if ((a + c) % 2) continue; b = (a + c) / 2; cond = 'its digits are in arithmetic progression'; condBn = 'অঙ্কগুলো সমান্তর প্রগতিতে (AP) আছে'; }
        else { k = ri(2, 4); if (a !== k * c) continue; b = ri(0, 9); cond = `its hundreds digit is ${k} times its units digit`; condBn = `শতকের অঙ্কটি এককের অঙ্কের ${k} গুণ`; }
        if (a === c || b > 9) continue;
        const N = 100 * a + 10 * b + c, R = 100 * c + 10 * b + a, D = Math.abs(N - R), S = a + b + c, down = a > c, dd = D / 99;
        if (md === 0) s2 = [`b = a + c → 2b = ${S} → b = ${b}`, `a + c = ${b}, ${down ? 'a − c' : 'c − a'} = ${dd} → a = ${a}, c = ${c}`];
        else if (md === 1) s2 = [`AP-তে a + c = 2b → 3b = ${S} → b = ${b}`, `a + c = ${2 * b}, ${down ? 'a − c' : 'c − a'} = ${dd} → a = ${a}, c = ${c}`];
        else s2 = [`a = ${k}c → a − c = ${k - 1}c = ${dd} → c = ${c}, a = ${a}`, `b = ${S} − ${a} − ${c} = ${b}`];
        return mk({
          en: `The sum of the digits of a three-digit number is ${S}, and ${cond}. If the digits are reversed, the number ${down ? 'decreases' : 'increases'} by ${D}. Find the number.`,
          bn: `একটি তিন অঙ্কের সংখ্যার অঙ্কগুলোর যোগফল ${S} এবং ${condBn}। অঙ্কগুলো উল্টে লিখলে সংখ্যাটি ${D} ${down ? 'কমে যায়' : 'বেড়ে যায়'}। সংখ্যাটি কত?`,
          ans: N, wrong: [R, 100 * b + 10 * a + c, 100 * a + 10 * c + b, N + 99],
          steps: ['ধরি সংখ্যা = 100a + 10b + c', `উল্টালে পার্থক্য = 99|a − c| = ${D} → |a − c| = ${dd}${down ? ' (কমে, তাই a > c)' : ' (বাড়ে, তাই c > a)'}`, ...s2, `সংখ্যা = ${N}`],
          trick: 'তিন অঙ্কের সংখ্যা উল্টালে পার্থক্য = 99 × (প্রথম − শেষ অঙ্ক); মাঝের অঙ্ক বাদ যায়।',
        });
      }
    },
  },
  {
    id: 'digprod', lvl: 3, bn: 'অঙ্কের গুণফল ও উল্টানো',
    gen() {
      let a, b;
      do { a = ri(1, 9); b = ri(1, 9); } while (a === b);
      const N = 10 * a + b, R = 10 * b + a, P = a * b, D = Math.abs(R - N), add = b > a, w = Math.random() < 0.5, dd = D / 9;
      const others = [];
      for (let x = 1; x <= 9; x++) for (let y = 1; y <= 9; y++) if (x * y === P && 10 * x + y !== N) others.push(10 * x + y);
      return mk({
        en: w ? `The product of the digits of a two-digit number is ${P}. When ${D} is ${add ? 'added to' : 'subtracted from'} the number, the digits interchange their places. Find the number.`
          : `A two-digit number has digits whose product is ${P}. ${add ? `Adding ${D} to it` : `Subtracting ${D} from it`} reverses its digits. What is the number?`,
        bn: w ? `একটি দুই অঙ্কের সংখ্যার অঙ্কদুটির গুণফল ${P}। সংখ্যাটির সাথে ${D} ${add ? 'যোগ' : 'বিয়োগ'} করলে অঙ্কদুটি স্থান বদল করে। সংখ্যাটি কত?`
          : `একটি দুই অঙ্কের সংখ্যার অঙ্কের গুণফল ${P}। সংখ্যাটি থেকে ${D} ${add ? 'বাড়ালে' : 'কমালে'} অঙ্কগুলো উল্টে যায়। সংখ্যাটি কত?`,
        ans: N, wrong: [R, ...others, N + 9, N - 9],
        steps: ['ধরি দশকের অঙ্ক x, এককের অঙ্ক y', `xy = ${P}`, add ? `9(y − x) = ${D} → y − x = ${dd}` : `9(x − y) = ${D} → x − y = ${dd}`, `(x + y)² = (x − y)² + 4xy = ${dd * dd} + ${4 * P} = ${(a + b) ** 2} → x + y = ${a + b}`, `x = ${a}, y = ${b} → সংখ্যা = ${N}`],
        trick: `${add ? 'যোগ করলে উল্টে যায় মানে এককের অঙ্ক বড়' : 'বিয়োগ করলে উল্টে যায় মানে দশকের অঙ্ক বড়'}। গুণফল ${P}-এর জোড়াগুলোর মধ্যে অঙ্কের পার্থক্য ${dd} যেটায়, সেটাই।`,
      });
    },
  },
  {
    id: 'cubes', lvl: 3, bn: 'ঘনের যোগফল/অন্তর',
    gen() {
      let a, b;
      do { a = ri(3, 20); b = ri(1, 15); } while (a <= b);
      const P = a * b;
      if (Math.random() < 0.5) {
        const S = a + b, ans = a ** 3 + b ** 3;
        return mk({
          en: `The sum of two numbers is ${S} and their product is ${P}. Find the sum of their cubes.`,
          bn: `দুটি সংখ্যার যোগফল ${S} এবং গুণফল ${P}। সংখ্যা দুটির ঘনের যোগফল কত?`,
          ans, wrong: [S ** 3 - P * S, S ** 3 + 3 * P * S, S ** 3 - 3 * P],
          steps: ['a³ + b³ = (a + b)³ − 3ab(a + b)', `= ${S}³ − 3 × ${P} × ${S}`, `= ${S ** 3} − ${3 * P * S} = ${ans}`],
          trick: '(a + b)³-এর থেকে 3ab(a + b) বাদ — 3ab বাদ দিয়ে (a + b) দিয়ে গুণ করতে ভুলো না।',
        });
      }
      const D = a - b, ans = a ** 3 - b ** 3;
      return mk({
        en: `The difference between two numbers is ${D} and their product is ${P}. Find the difference between their cubes.`,
        bn: `দুটি সংখ্যার অন্তর ${D} এবং গুণফল ${P}। সংখ্যা দুটির ঘনের অন্তর কত?`,
        ans, wrong: [D ** 3 - 3 * P * D, D ** 3 + P * D, D ** 3 + 3 * P],
        steps: ['a³ − b³ = (a − b)³ + 3ab(a − b)', `= ${D}³ + 3 × ${P} × ${D}`, `= ${D ** 3} + ${3 * P * D} = ${ans}`],
        trick: 'অন্তরের ক্ষেত্রে চিহ্ন + : (a − b)³ + 3ab(a − b)।',
      });
    },
  },
  {
    id: 'digmul', lvl: 3, bn: 'সংখ্যা × অঙ্কের যোগফল (দুই গুণফল)',
    gen() {
      let a, b;
      do { a = ri(1, 9); b = ri(1, 9); } while (a === b);
      const s = a + b, N = 10 * a + b, R = 10 * b + a, P = N * s, Q = R * s, askNum = Math.random() < 0.5, alt = Math.random() < 0.5;
      const what = askNum ? ['the number', 'সংখ্যাটি'] : ['the sum of its digits', 'অঙ্কদুটির যোগফল'];
      const steps = [
        'ধরি সংখ্যা = 10x + y, অঙ্কের যোগফল s = x + y',
        '(10x + y)s + (10y + x)s = 11(x + y) × s = 11s²',
        `11s² = ${P} + ${Q} = ${P + Q}`,
        `s² = ${P + Q} ÷ 11 = ${s * s} → s = ${s}`,
      ];
      if (askNum) steps.push(`সংখ্যা = ${P} ÷ ${s} = ${N}`);
      else steps.push(`যাচাই: ${P} ÷ ${s} = ${N} ও ${Q} ÷ ${s} = ${R} — পরস্পর উল্টো ✓`, `অঙ্কদুটির যোগফল = ${s}`);
      return mk({
        en: alt
          ? `A two-digit number multiplied by the sum of its digits gives ${P}. The number obtained by interchanging its digits, multiplied by the same sum, gives ${Q}. Find ${what[0]}.`
          : `The product of a two-digit number and the sum of its digits is ${P}, and the product of the reversed number and the same sum is ${Q}. What is ${what[0]}?`,
        bn: `একটি দুই অঙ্কের সংখ্যাকে তার অঙ্কদুটির যোগফল দিয়ে গুণ করলে ${P} হয়। অঙ্ক উল্টে পাওয়া সংখ্যাকে ওই যোগফল দিয়ে গুণ করলে ${Q} হয়। ${what[1]} কত?`,
        ans: askNum ? N : s,
        wrong: askNum ? [R, N + 10, N + 9 * (a > b ? -1 : 1)] : [s * s, Math.abs(a - b), s + 1, (P - Q > 0 ? P - Q : Q - P) / 9 / s],
        steps,
        trick: 'দুটো গুণফল যোগ করো: (সংখ্যা + উল্টো) × s = 11s × s = 11s²। তাই s = √((P + Q)/11), সংখ্যা = P ÷ s।',
      });
    },
  },
  {
    id: 'cubesum', lvl: 3, bn: 'যোগফল ও ঘনের যোগফল থেকে গুণফল/অন্তর',
    gen() {
      let a, b;
      do { a = ri(3, 25); b = ri(1, 20); } while (a <= b);
      const S = a + b, C = a ** 3 + b ** 3, P = a * b, D = a - b, mode = pick(['p', 'd', 'c']);
      const ask = { p: ['the product of the two numbers', 'সংখ্যা দুটির গুণফল'], d: ['the positive difference between the two numbers', 'সংখ্যা দুটির ধনাত্মক অন্তর'], c: ['the positive difference between their cubes', 'তাদের ঘনের ধনাত্মক অন্তর'] }[mode];
      const steps = [
        'a³ + b³ = (a + b)³ − 3ab(a + b)',
        `${C} = ${S}³ − 3ab × ${S} = ${S ** 3} − ${3 * S}ab`,
        `${3 * S}ab = ${S ** 3} − ${C} = ${S ** 3 - C} → ab = ${P}`,
      ];
      if (mode !== 'p') steps.push(`(a − b)² = (a + b)² − 4ab = ${S * S} − ${4 * P} = ${D * D}`, `a − b = √${D * D} = ${D}`);
      if (mode === 'c') steps.push(`a = (${S} + ${D})/2 = ${a}, b = ${S} − ${a} = ${b}`, `a³ − b³ = ${a ** 3} − ${b ** 3} = ${a ** 3 - b ** 3}`);
      const ans = mode === 'p' ? P : mode === 'd' ? D : a ** 3 - b ** 3;
      return mk({
        en: `The sum of two numbers is ${S} and the sum of their cubes is ${C}. Find ${ask[0]}.`,
        bn: `দুটি সংখ্যার যোগফল ${S} এবং তাদের ঘনের যোগফল ${C}। ${ask[1]} কত?`,
        ans,
        wrong: mode === 'p' ? [3 * P, P * S, P + S] : mode === 'd' ? [D * D, 2 * b, S - 2] : [D ** 3, D * (S * S - 2 * P), a ** 3],
        steps,
        trick: 'ab = [(a + b)³ − (a³ + b³)] ÷ 3(a + b)। তারপর (a − b)² = (a + b)² − 4ab।',
      });
    },
  },
];

const FIG_DIG = `<svg viewBox="0 0 340 160" role="img" aria-label="দুই অঙ্কের সংখ্যা: দশকের অঙ্ক x, এককের অঙ্ক y"><g fill="none" stroke="currentColor" stroke-width="2.5"><rect x="20" y="25" width="60" height="60" rx="6"/><rect x="80" y="25" width="60" height="60" rx="6" stroke="var(--c)"/></g><g fill="currentColor" font-size="15"><text x="43" y="62" font-size="22">x</text><text x="104" y="62" font-size="22" fill="var(--c)">y</text><text x="28" y="108">দশক</text><text x="92" y="108">একক</text><text x="160" y="40">সংখ্যা = 10x + y</text><text x="160" y="70">উল্টালে = 10y + x</text><text x="160" y="100">পার্থক্য = 9(x − y)</text><text x="160" y="130">যোগফল = 11(x + y)</text></g></svg>`;

const lessons = [
  {
    t: 'কথাকে সমীকরণে রূপান্তর', lvl: 1, drill: ['linear', 'frac', 'fracdiff'],
    points: [
      'অজানা সংখ্যাকে x ধরো।',
      '"x-এর 3 গুণ থেকে 5 কম" → 3x − 5। "x-এর চেয়ে 5 কম-এর 3 গুণ" → 3(x − 5)।',
      '"x-এর 2/3 অংশ" → (2/3) × x।',
      'সমীকরণের এক পক্ষ থেকে অন্য পক্ষে নিলে + হয় −, × হয় ÷।',
      'উত্তর পেলে মূল কথায় বসিয়ে মিলিয়ে নাও।',
    ],
    formula: ['ax − b = cx + d → x = (b + d)/(a − c)'],
    exs: [
      { q: 'কোনো সংখ্যার 5 গুণ থেকে 8 বিয়োগ করলে সংখ্যাটির 3 গুণের সাথে 12 যোগ করার সমান হয়। সংখ্যাটি কত?', steps: ['5x − 8 = 3x + 12', '5x − 3x = 12 + 8 → 2x = 20', 'x = 10'] },
      { q: 'কোনো সংখ্যার 3/4 অংশ 36 হলে সংখ্যাটির 5/6 অংশ কত?', steps: ['(3/4)x = 36', 'x = 36 × 4/3 = 48', '(5/6) × 48 = 40'] },
    ],
  },
  {
    t: 'অনুপাত ও শতাংশ দিয়ে সংখ্যা', lvl: 1, drill: ['ratiosum', 'pctnum', 'sumdiff'],
    points: [
      'অনুপাত p : q হলে সংখ্যা দুটি pk ও qk ধরো।',
      'যোগফল দেওয়া থাকলে k = যোগফল ÷ (p + q); অন্তর দেওয়া থাকলে k = অন্তর ÷ (q − p)।',
      'কোনো সংখ্যার p% কম = সংখ্যার (100 − p)%।',
      '"x-এর p% যোগ b = x" মানে x-এর (100 − p)% = b।',
    ],
    formula: ['Numbers = pk, qk', 'k = Sum/(p + q) = Difference/(q − p)', 'x = b × 100/(100 − p)'],
    exs: [
      { q: 'দুটি সংখ্যার অনুপাত 3 : 7, অন্তর 48। বড় সংখ্যাটি কত?', steps: ['7k − 3k = 4k = 48', 'k = 12', 'বড় = 7 × 12 = 84'] },
      { q: 'কোনো সংখ্যার 40%-এর সাথে 54 যোগ করলে সংখ্যাটিই পাওয়া যায়। সংখ্যাটি কত?', steps: ['x − 0.4x = 54', '0.6x = 54', 'x = 54 × 100/60 = 90'] },
    ],
  },
  {
    t: 'যোগফল, অন্তর, গুণফল ও বীজগণিতের সূত্র', lvl: 2, drill: ['prodsum', 'sqdiff', 'recip', 'cubes', 'cubesum'],
    points: [
      'যোগফল S ও অন্তর D জানা থাকলে: বড় = (S + D)/2, ছোট = (S − D)/2।',
      'যোগফল ও গুণফল থেকে বর্গের যোগফল, অন্তর বা ঘন পাওয়া যায় — সংখ্যা আলাদা করে বের করতে হয় না।',
      'বর্গের অন্তর ÷ সংখ্যার অন্তর = সংখ্যার যোগফল।',
      'Reciprocal-এর যোগফল = যোগফল ÷ গুণফল।',
    ],
    formula: ['a² + b² = (a + b)² − 2ab', '(a − b)² = (a + b)² − 4ab', 'a² − b² = (a + b)(a − b)', '1/a + 1/b = (a + b)/ab', 'a³ + b³ = (a + b)³ − 3ab(a + b)', 'a³ − b³ = (a − b)³ + 3ab(a − b)'],
    exs: [
      { q: 'দুটি সংখ্যার যোগফল 20, গুণফল 84। বর্গের যোগফল কত?', steps: ['a² + b² = 20² − 2 × 84', '= 400 − 168', '= 232'] },
      { q: 'দুটি সংখ্যার যোগফল 12, গুণফল 32। ঘনের যোগফল কত?', steps: ['a³ + b³ = 12³ − 3 × 32 × 12', '= 1728 − 1152', '= 576'] },
    ],
  },
  {
    t: 'ক্রমিক সংখ্যা', lvl: 2, drill: ['consec', 'consecsq', 'consecprod'],
    points: [
      'ক্রমিক স্বাভাবিক সংখ্যা: x, x + 1, x + 2, …',
      'ক্রমিক জোড় বা বিজোড় সংখ্যা: x, x + 2, x + 4, … (ব্যবধান 2)।',
      'বিজোড় সংখ্যক ক্রমিক সংখ্যার যোগফল ÷ সংখ্যা = মাঝের সংখ্যা।',
      'তিনটি ক্রমিক সংখ্যার মাঝেরটা m হলে বর্গের যোগফল = 3m² + 2।',
      'দুটি ক্রমিক সংখ্যার গুণফল P হলে সংখ্যা দুটি √P-এর দুই পাশে।',
    ],
    table: [['স্বাভাবিক', 'x, x+1, x+2'], ['জোড়', 'x, x+2, x+4 (x জোড়)'], ['বিজোড়', 'x, x+2, x+4 (x বিজোড়)']],
    formula: ['1 + 2 + … + n = n(n + 1)/2', '(m − 1)² + m² + (m + 1)² = 3m² + 2'],
    exs: [
      { q: '5টি ক্রমিক বিজোড় সংখ্যার যোগফল 125। বৃহত্তম সংখ্যা কত?', steps: ['মাঝের সংখ্যা = 125 ÷ 5 = 25', 'সংখ্যাগুলো 21, 23, 25, 27, 29', 'বৃহত্তম = 29'] },
      { q: 'তিনটি ক্রমিক স্বাভাবিক সংখ্যার বর্গের যোগফল 434। মাঝের সংখ্যাটি কত?', steps: ['3m² + 2 = 434', '3m² = 432 → m² = 144', 'm = 12'] },
    ],
  },
  {
    t: 'দুই অঙ্কের সংখ্যা', lvl: 2, drill: ['digits', 'digratio', 'digmul'],
    points: [
      'দশকের অঙ্ক x ও এককের অঙ্ক y হলে সংখ্যা = 10x + y (x + y নয়!)।',
      'অঙ্ক উল্টালে নতুন সংখ্যা = 10y + x।',
      'মূল ও উল্টানো সংখ্যার পার্থক্য = 9 × অঙ্কের পার্থক্য।',
      'মূল ও উল্টানো সংখ্যার যোগফল = 11 × অঙ্কের যোগফল।',
      'কোনো সংখ্যা যোগ করলে অঙ্ক উল্টে গেলে এককের অঙ্ক বড়; বিয়োগ করলে দশকের অঙ্ক বড়।',
    ],
    fig: FIG_DIG,
    formula: ['Number = 10x + y', '(10x + y) − (10y + x) = 9(x − y)', '(10x + y) + (10y + x) = 11(x + y)'],
    exs: [
      { q: 'দুই অঙ্কের সংখ্যার অঙ্কের যোগফল 9; অঙ্ক উল্টালে সংখ্যা 27 বাড়ে। সংখ্যাটি কত?', steps: ['x + y = 9', '9(y − x) = 27 → y − x = 3', 'y = 6, x = 3 → সংখ্যা 36'] },
      { q: 'একটি দুই অঙ্কের সংখ্যা তার অঙ্কের যোগফলের 4 গুণ; 27 যোগ করলে অঙ্ক উল্টে যায়। সংখ্যাটি কত?', steps: ['10x + y = 4(x + y) → 6x = 3y → y = 2x', '9(y − x) = 27 → y − x = 3', 'x = 3, y = 6 → সংখ্যা 36'] },
    ],
  },
  {
    t: 'ভগ্নাংশ, reciprocal ও ভুল গুণ', lvl: 2, drill: ['fracfind', 'recipx', 'wrongop'],
    points: [
      'ভগ্নাংশ খুঁজতে লব x, হর y ধরে দুটো শর্ত থেকে দুটো সমীকরণ বানাও।',
      'x + 1/x = (x² + 1)/x — তাই (x² + 1)/x আকারের ভগ্নাংশে হরই সংখ্যাটি।',
      'p/q-এর বদলে q/p দিয়ে গুণ করলে পার্থক্য = x × (q² − p²)/pq।',
      'কোনো ভগ্নাংশ দিয়ে ভাগ করা = উল্টো ভগ্নাংশ দিয়ে গুণ করা।',
    ],
    formula: ['x + 1/x = (x² + 1)/x', 'x × (q/p − p/q) = x × (q² − p²)/pq'],
    exs: [
      { q: 'একজন ছাত্র একটি সংখ্যাকে 3/5 দিয়ে গুণ করার বদলে 5/3 দিয়ে গুণ করল, উত্তর 32 বেশি হলো। সংখ্যাটি কত?', steps: ['x(5/3 − 3/5) = 32', 'x × 16/15 = 32', 'x = 30'] },
      { q: 'একটি ভগ্নাংশের লব ও হরে 1 যোগ করলে 1/2 হয়, 1 বিয়োগ করলে 1/3 হয়। ভগ্নাংশটি কত?', steps: ['2(x + 1) = y + 1 → 2x − y = −1', '3(x − 1) = y − 1 → 3x − y = 2', 'x = 3, y = 7 → 3/7'] },
    ],
  },
  {
    t: 'অনুপাত-শৃঙ্খল ও তিন সংখ্যা', lvl: 3, drill: ['ratiochain', 'avg3', 'parts'],
    points: [
      'A : B = a : b ও B : C = c : d হলে A : B : C = ac : bc : bd।',
      '"প্রথমটি দ্বিতীয়টির k₁ গুণ, তৃতীয়টির k₂ গুণ" — প্রথমটিকে LCM(k₁, k₂) ধরো।',
      'গড় দেওয়া থাকলে আগে গড় × সংখ্যা = যোগফল বানাও।',
      'aA = bB হলে A : B = b : a — অনুপাত উল্টো হয়।',
    ],
    formula: ['A : B : C = ac : bc : bd', 'aA = bB → A : B = b : a'],
    exs: [
      { q: 'তিনটি সংখ্যার মধ্যে প্রথমটি দ্বিতীয়টির 2 গুণ এবং তৃতীয়টির 3 গুণ। গড় 44 হলে বৃহত্তম সংখ্যা কত?', steps: ['প্রথম = 6x, দ্বিতীয় = 3x, তৃতীয় = 2x', 'যোগফল = 11x = 3 × 44 = 132 → x = 12', 'বৃহত্তম = 6 × 12 = 72'] },
      { q: '391-কে এমন দুই ভাগে ভাগ করো যাতে প্রথম ভাগের 2/3 দ্বিতীয় ভাগের 3/4-এর সমান। প্রথম ভাগ কত?', steps: ['(2/3)A = (3/4)B → A : B = 3/4 : 2/3 = 9 : 8', '1 ভাগ = 391 ÷ 17 = 23', 'প্রথম ভাগ = 9 × 23 = 207'] },
    ],
  },
  {
    t: 'কঠিন অঙ্কের প্যাটার্ন (তিন অঙ্ক, গুণফল)', lvl: 3, drill: ['threedig', 'digprod', 'digmul', 'cubesum'],
    points: [
      'তিন অঙ্কের সংখ্যা = 100a + 10b + c; উল্টালে পার্থক্য = 99(a − c)।',
      'অঙ্কের গুণফল xy ও পার্থক্য দেওয়া থাকলে (x + y)² = (x − y)² + 4xy দিয়ে যোগফল বের করো।',
      'অঙ্কের মান 0–9 — সমীকরণের সমাধান এই সীমার বাইরে গেলে কোথাও ভুল হয়েছে।',
      'MCQ-তে দ্রুততম পদ্ধতি: প্রতিটি অপশনে সব শর্ত বসিয়ে দেখা।',
    ],
    formula: ['100a + 10b + c − (100c + 10b + a) = 99(a − c)', '(x + y)² = (x − y)² + 4xy'],
    exs: [
      { q: 'একটি দুই অঙ্কের সংখ্যার অঙ্কের গুণফল 8; 18 যোগ করলে অঙ্ক উল্টে যায়। সংখ্যাটি কত?', steps: ['9(y − x) = 18 → y − x = 2', 'xy = 8 → (x + y)² = 4 + 32 = 36 → x + y = 6', 'x = 2, y = 4 → সংখ্যা 24'] },
      { q: 'তিন অঙ্কের সংখ্যার অঙ্কের যোগফল 14, দশকের অঙ্ক = বাকি দুটোর যোগফল; উল্টালে 297 কমে। সংখ্যাটি কত?', steps: ['2b = 14 → b = 7', '99(a − c) = 297 → a − c = 3; a + c = 7', 'a = 5, c = 2 → সংখ্যা 572'] },
    ],
  },
];

const calcs = [
  {
    id: 'sd', name: 'যোগফল ও অন্তর থেকে দুই সংখ্যা', fields: [{ k: 's', l: 'যোগফল', d: 84 }, { k: 'd', l: 'অন্তর', d: 22 }],
    run: ({ s, d }) => ({ ans: `${f((s + d) / 2)} ও ${f((s - d) / 2)}`, steps: [`বড় = (${f(s)} + ${f(d)})/2 = ${f((s + d) / 2)}`, `ছোট = (${f(s)} − ${f(d)})/2 = ${f((s - d) / 2)}`] }),
  },
  {
    id: 'sp', name: 'যোগফল ও গুণফল থেকে বর্গ/ঘন', fields: [{ k: 's', l: 'যোগফল (a + b)', d: 12 }, { k: 'p', l: 'গুণফল (ab)', d: 32 }],
    run: ({ s, p }) => {
      const sq = s * s - 2 * p, d2 = s * s - 4 * p;
      if (d2 < 0) return null;
      return { ans: `a² + b² = ${f(sq)}, a − b = ${f(Math.sqrt(d2))}, a³ + b³ = ${f(s ** 3 - 3 * p * s)}`, steps: [`a² + b² = ${f(s)}² − 2 × ${f(p)} = ${f(sq)}`, `(a − b)² = ${f(s)}² − 4 × ${f(p)} = ${f(d2)} → a − b = ${f(Math.sqrt(d2))}`, `a³ + b³ = ${f(s)}³ − 3 × ${f(p)} × ${f(s)} = ${f(s ** 3 - 3 * p * s)}`] };
    },
  },
  {
    id: 'two', name: 'দুই অঙ্কের সংখ্যা (অঙ্কের যোগফল ও উল্টানোর পার্থক্য)', fields: [{ k: 's', l: 'অঙ্কদুটির যোগফল', d: 11 }, { k: 'd', l: 'উল্টানো − মূল (কম হলে −)', d: 27 }],
    run: ({ s, d }) => {
      if (d % 9 !== 0) return null;
      const y = (s + d / 9) / 2, x = s - y;
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 1 || x > 9 || y < 0 || y > 9) return null;
      return { ans: `${10 * x + y}`, steps: [`x + y = ${f(s)}`, `9(y − x) = ${f(d)} → y − x = ${f(d / 9)}`, `y = (${f(s)} + ${f(d / 9)})/2 = ${y}, x = ${x}`, `সংখ্যা = 10 × ${x} + ${y} = ${10 * x + y}`] };
    },
  },
  {
    id: 'cs', name: 'ক্রমিক সংখ্যা (যোগফল থেকে)', fields: [{ k: 'n', l: 'কয়টি সংখ্যা', d: 5 }, { k: 's', l: 'যোগফল', d: 75 }, { k: 'st', l: 'ব্যবধান (1 বা 2)', d: 2 }],
    run: ({ n, s, st }) => {
      if (!Number.isInteger(n) || n < 2 || st <= 0) return null;
      const c = (st * n * (n - 1)) / 2, x = (s - c) / n;
      const list = Array.from({ length: n }, (_, i) => f(x + st * i)).join(', ');
      return { ans: list, steps: [`ধরি প্রথম সংখ্যা x`, `${n}x + ${f(c)} = ${f(s)}`, `x = (${f(s)} − ${f(c)}) ÷ ${n} = ${f(x)}`, `সংখ্যাগুলো: ${list}`] };
    },
  },
];

const notes = {
  concept: [
    'অজানা সংখ্যাকে x (দুটো হলে x ও y) ধরো। প্রতিটা শর্ত = একটা সমীকরণ; যতগুলো অজানা, ততগুলো শর্ত লাগে।',
    'শব্দ → চিহ্ন: "of" = গুণ, "more than" = যোগ, "less than" = বিয়োগ, "times" = গুণ, "is / gives" = সমান।',
    '"x-এর 3 গুণ থেকে 5 কম" = 3x − 5, কিন্তু "5 কম x-এর 3 গুণ" = 3(x − 5) — বন্ধনী বদলালে উত্তর বদলায়।',
    'অনুপাত p : q দিলে সংখ্যা pk ও qk; যোগফল বা অন্তর থেকে k বের করো।',
    'দুই অঙ্কের সংখ্যা = 10x + y (স্থানীয় মান)। উল্টালে 10y + x। পার্থক্য সবসময় 9-এর গুণিতক, যোগফল 11-এর গুণিতক।',
    'ক্রমিক সংখ্যায় মাঝের সংখ্যাই গড় — যোগফল ÷ সংখ্যা।',
    'যোগফল (a + b) ও গুণফল (ab) জানলে a² + b², a − b, a³ + b³, 1/a + 1/b — সব identity দিয়ে পাওয়া যায়, a ও b আলাদা করে লাগে না।',
    'কঠিন অঙ্কে সবচেয়ে দ্রুত পথ: option বসিয়ে দেখা (back-substitution) — সব শর্ত মেলে এমন option-ই উত্তর।',
    'অঙ্কের মান 0–9 এবং দশকের অঙ্ক 0 নয় — সমাধান এর বাইরে গেলে কোথাও ভুল।',
    'উত্তর পেলে মূল কথায় বসিয়ে মিলিয়ে নাও, আর প্রশ্ন কী চেয়েছে (বড়/ছোট, সংখ্যা/যোগফল) আবার পড়ো।',
  ],
  patterns: [
    {
      name: 'যোগফল ও অন্তর থেকে দুই সংখ্যা',
      identify: 'দেখলেই বুঝবে: "sum is S and difference is D"।',
      method: ['বড় + ছোট = S, বড় − ছোট = D', 'যোগ করে 2 × বড় = S + D', 'বিয়োগ করে 2 × ছোট = S − D'],
      shortcut: 'Larger = (S + D)/2, Smaller = (S − D)/2',
      trap: '2 দিয়ে ভাগ করতে ভুলে S + D-কেই উত্তর ধরা।',
      ex: { q: 'দুটি সংখ্যার যোগফল 96, অন্তর 28। সংখ্যা দুটি কত?', steps: ['বড় = (96 + 28)/2 = 62', 'ছোট = (96 − 28)/2 = 34', 'সংখ্যা দুটি 62 ও 34'] },
      types: ['sumdiff'],
    },
    {
      name: 'অনুপাত ও যোগফল/অন্তর',
      identify: 'দেখলেই বুঝবে: "in the ratio p : q" সাথে যোগফল বা অন্তর।',
      method: ['সংখ্যা pk ও qk ধরো', 'যোগফল দিলে (p + q)k = S; অন্তর দিলে (q − p)k = D', 'k বের করে যেটা চাই সেটা গুণ করো'],
      shortcut: 'k = Sum/(p + q) = Difference/(q − p)',
      trap: 'অন্তর দেওয়া থাকলে (p + q) দিয়ে ভাগ করে ফেলা।',
      ex: { q: 'দুটি সংখ্যার অনুপাত 4 : 9, যোগফল 195। বড় সংখ্যাটি কত?', steps: ['13k = 195', 'k = 15', 'বড় = 9 × 15 = 135'] },
      types: ['ratiosum'],
    },
    {
      name: 'এক ভগ্নাংশ জানা, অন্য ভগ্নাংশ চাই',
      identify: 'দেখলেই বুঝবে: "p/q of a number is V, find r/s of it"।',
      method: ['আগে পুরো সংখ্যা: x = V × q/p', 'তারপর r/s × x'],
      shortcut: 'Answer = V × (q/p) × (r/s)',
      trap: 'প্রদত্ত মান V-এর উপর সরাসরি r/s বসানো।',
      ex: { q: 'কোনো সংখ্যার 2/5 অংশ 48 হলে তার 3/4 অংশ কত?', steps: ['x = 48 × 5/2 = 120', '3/4 × 120 = 90', 'উত্তর 90'] },
      types: ['frac'],
    },
    {
      name: 'একই সংখ্যার দুই ভগ্নাংশের পার্থক্য',
      identify: 'দেখলেই বুঝবে: "difference between p/q of a number and r/s of the same number is D"।',
      method: ['x(p/q − r/s) = D', 'ভগ্নাংশ দুটো একই হরে এনে বিয়োগ', 'x = D ÷ (পার্থক্যের ভগ্নাংশ)'],
      ex: { q: 'কোনো সংখ্যার 3/4 ও 2/3-এর পার্থক্য 15। সংখ্যাটি কত?', steps: ['3/4 − 2/3 = (9 − 8)/12 = 1/12', 'x/12 = 15', 'x = 180'] },
      types: ['fracdiff'],
    },
    {
      name: 'কথা থেকে সরল সমীকরণ',
      identify: 'দেখলেই বুঝবে: "k times a number decreased/increased by … equals …"।',
      method: ['সংখ্যা = x ধরে বাক্যটা হুবহু চিহ্নে লেখো', 'x-যুক্ত পদ এক দিকে, সংখ্যা অন্য দিকে', 'পক্ষ বদলালে চিহ্ন বদলায়'],
      shortcut: 'ax − b = cx + d → x = (b + d)/(a − c)',
      ex: { q: 'কোনো সংখ্যার 5 গুণ থেকে 7 কম, তার 3 গুণের চেয়ে 9 বেশির সমান। সংখ্যাটি কত?', steps: ['5x − 7 = 3x + 9', '2x = 16', 'x = 8'] },
      types: ['linear'],
    },
    {
      name: 'শতাংশ বাড়িয়ে/কমিয়ে সংখ্যা',
      identify: 'দেখলেই বুঝবে: "a number increased by p% becomes V" বা "p% of a number added to V gives the number"।',
      method: ['বাড়লে x × (100 + p)/100 = V; কমলে x × (100 − p)/100 = V', 'x = V × 100/(100 ± p)'],
      trap: 'V-এর p% বাদ দিয়ে উত্তর বের করা (ভিত্তি x, V নয়)।',
      ex: { q: 'একটি সংখ্যা 25% বাড়ালে 150 হয়। সংখ্যাটি কত?', steps: ['x × 125/100 = 150', 'x = 150 × 100/125', 'x = 120'] },
      types: ['pctnum'],
    },
    {
      name: 'যোগফল ও গুণফল → বর্গের যোগফল / অন্তর',
      identify: 'দেখলেই বুঝবে: "sum is S and product is P; find sum of squares / difference"।',
      method: ['a² + b² = S² − 2P', '(a − b)² = S² − 4P, তারপর বর্গমূল'],
      shortcut: 'a² + b² = (a + b)² − 2ab; a − b = √((a + b)² − 4ab)',
      trap: '(a − b)² পেয়ে বর্গমূল না নিয়েই উত্তর লেখা।',
      ex: { q: 'দুটি সংখ্যার যোগফল 17, গুণফল 72। বর্গের যোগফল ও অন্তর কত?', steps: ['a² + b² = 289 − 144 = 145', '(a − b)² = 289 − 288 = 1', 'a − b = 1'] },
      types: ['prodsum'],
    },
    {
      name: 'অন্তর ও বর্গের অন্তর',
      identify: 'দেখলেই বুঝবে: "difference of two numbers is D and difference of their squares is Q"।',
      method: ['a² − b² = (a + b)(a − b)', 'a + b = Q ÷ D', 'যোগফল ও অন্তর থেকে বড়/ছোট'],
      ex: { q: 'দুটি সংখ্যার অন্তর 6, বর্গের অন্তর 300। বড় সংখ্যাটি কত?', steps: ['a + b = 300 ÷ 6 = 50', 'a − b = 6', 'বড় = (50 + 6)/2 = 28'] },
      types: ['sqdiff'],
    },
    {
      name: 'Reciprocal-এর যোগফল (এবং উল্টো প্রশ্ন)',
      identify: 'দেখলেই বুঝবে: "sum of reciprocals"। উল্টো রূপ: যোগফল ও reciprocal-এর যোগফল দিয়ে সংখ্যা চাওয়া, বা "divide N into two parts whose reciprocals add to r"।',
      method: ['1/a + 1/b = (a + b)/ab', 'উল্টো রূপে: ab = (a + b) ÷ (1/a + 1/b)', 'তারপর (a − b)² = (a + b)² − 4ab'],
      shortcut: 'ab = Sum ÷ (Sum of reciprocals)',
      ex: { q: 'দুটি সংখ্যার যোগফল 12, তাদের reciprocal-এর যোগফল 3/8। সংখ্যা দুটি কত?', steps: ['ab = 12 ÷ 3/8 = 32', '(a − b)² = 144 − 128 = 16 → a − b = 4', 'সংখ্যা দুটি 8 ও 4'] },
      types: ['recip'],
    },
    {
      name: 'যোগফল ও গুণফল → ঘনের যোগফল/অন্তর',
      identify: 'দেখলেই বুঝবে: "sum (or difference) and product given, find sum (or difference) of cubes"।',
      method: ['যোগফল দিলে a³ + b³ = S³ − 3PS', 'অন্তর দিলে a³ − b³ = D³ + 3PD'],
      shortcut: 'a³ + b³ = (a + b)³ − 3ab(a + b)',
      trap: '3ab বাদ দিয়ে (a + b) দিয়ে গুণ করতে ভুলে যাওয়া।',
      ex: { q: 'দুটি সংখ্যার যোগফল 10, গুণফল 21। ঘনের যোগফল কত?', steps: ['a³ + b³ = 10³ − 3 × 21 × 10', '= 1000 − 630', '= 370'] },
      types: ['cubes'],
    },
    {
      name: 'যোগফল ও ঘনের যোগফল → গুণফল/অন্তর (উল্টো ঘন)',
      identify: 'দেখলেই বুঝবে: "sum of two numbers is S and sum of their cubes is C; find product / difference / difference of cubes"।',
      method: ['3ab × S = S³ − C → ab', '(a − b)² = S² − 4ab → a − b', 'দরকার হলে a, b আলাদা করে ঘনের অন্তর'],
      shortcut: 'ab = (S³ − C)/(3S)',
      ex: { q: 'দুটি সংখ্যার যোগফল 13, ঘনের যোগফল 1027। সংখ্যা দুটির অন্তর কত?', steps: ['39ab = 2197 − 1027 = 1170 → ab = 30', '(a − b)² = 169 − 120 = 49', 'a − b = 7'] },
      types: ['cubesum'],
    },
    {
      name: 'ক্রমিক সংখ্যার যোগফল',
      identify: 'দেখলেই বুঝবে: "sum of n consecutive (even/odd) numbers is S"।',
      method: ['n বিজোড় হলে মাঝের সংখ্যা = S ÷ n', 'মাঝ থেকে ব্যবধান (1 বা 2) করে দুই দিকে সরো', 'n জোড় হলে x, x + d, … লিখে সমীকরণ'],
      trap: 'জোড়/বিজোড় ক্রমিকে ব্যবধান 1 ধরা।',
      ex: { q: '5টি ক্রমিক জোড় সংখ্যার যোগফল 160। বৃহত্তম কত?', steps: ['মাঝের সংখ্যা = 160 ÷ 5 = 32', 'সংখ্যাগুলো 28, 30, 32, 34, 36', 'বৃহত্তম = 36'] },
      types: ['consec'],
    },
    {
      name: 'ক্রমিক সংখ্যার বর্গের যোগফল',
      identify: 'দেখলেই বুঝবে: "sum of squares of three consecutive numbers is Q"।',
      method: ['সংখ্যা (m − 1), m, (m + 1) ধরো', '3m² + 2 = Q', 'm বের করে যা চাই'],
      shortcut: '(m − 1)² + m² + (m + 1)² = 3m² + 2',
      ex: { q: 'তিনটি ক্রমিক স্বাভাবিক সংখ্যার বর্গের যোগফল 245। মাঝের সংখ্যা কত?', steps: ['3m² + 2 = 245', 'm² = 81', 'm = 9'] },
      types: ['consecsq'],
    },
    {
      name: 'ক্রমিক সংখ্যার গুণফল',
      identify: 'দেখলেই বুঝবে: "product of two consecutive (odd/even) numbers is P"।',
      method: ['√P-এর কাছাকাছি দুই পাশের সংখ্যা নাও', 'গুণ করে মিলিয়ে দেখো', 'যোগফল/বড় সংখ্যা যা চাই'],
      ex: { q: 'দুটি ক্রমিক জোড় সংখ্যার গুণফল 168। যোগফল কত?', steps: ['√168 ≈ 12.96', '12 × 14 = 168 ✓', 'যোগফল = 26'] },
      types: ['consecprod'],
    },
    {
      name: 'অঙ্কের যোগফল ও উল্টানোর পার্থক্য',
      identify: 'দেখলেই বুঝবে: "sum of digits is s; on reversing, the number increases/decreases by D"।',
      method: ['x + y = s', '9(x − y) = D → অঙ্কের পার্থক্য = D/9', 'বাড়লে এককের অঙ্ক বড়, কমলে দশকের অঙ্ক বড়'],
      trap: '"বাড়ে" ও "কমে" উল্টো ধরে উল্টো সংখ্যাটা উত্তর দেওয়া।',
      ex: { q: 'অঙ্কের যোগফল 11; অঙ্ক উল্টালে সংখ্যা 45 বাড়ে। সংখ্যাটি কত?', steps: ['y − x = 45 ÷ 9 = 5', 'x + y = 11 → y = 8, x = 3', 'সংখ্যা = 38'] },
      types: ['digits'],
    },
    {
      name: 'সংখ্যা + উল্টানো সংখ্যার যোগফল',
      identify: 'দেখলেই বুঝবে: "sum of a two-digit number and the number formed by reversing it is T"।',
      method: ['11(x + y) = T → x + y = T/11', 'আরেকটা শর্ত (অঙ্কের পার্থক্য) থেকে x, y', 'শর্তে বড়/ছোট না বললে দুটো উত্তরই সম্ভব'],
      trap: '"Both" option মিস করা — অঙ্কের পার্থক্য দিলে 74 ও 47 দুটোই খাটে।',
      ex: { q: 'একটি দুই অঙ্কের সংখ্যা ও তার উল্টোর যোগফল 121, অঙ্কদুটির পার্থক্য 3। সংখ্যাটি কত?', steps: ['x + y = 121 ÷ 11 = 11', 'x − y = ±3', 'সংখ্যা 74 বা 47 (দুটোই)'] },
      types: ['digits'],
    },
    {
      name: 'সংখ্যা = k × অঙ্কের যোগফল / অঙ্কের অনুপাত',
      identify: 'দেখলেই বুঝবে: "number is k times the sum of its digits" বা "digits are in ratio a : b"।',
      method: ['10x + y = k(x + y) থেকে x ও y-এর সম্পর্ক', 'অনুপাত দিলে অঙ্ক = at, bt', 'দ্বিতীয় শর্ত (উল্টানো/যোগ) বসিয়ে মান'],
      ex: { q: 'একটি দুই অঙ্কের সংখ্যা তার অঙ্কের যোগফলের 4 গুণ; 18 যোগ করলে অঙ্ক উল্টে যায়। সংখ্যাটি কত?', steps: ['10x + y = 4x + 4y → y = 2x', '9(y − x) = 18 → y − x = 2', 'x = 2, y = 4 → সংখ্যা 24'] },
      types: ['digratio'],
    },
    {
      name: 'অঙ্কের গুণফল ও উল্টানো',
      identify: 'দেখলেই বুঝবে: "product of the digits is P; adding/subtracting D reverses the digits"।',
      method: ['9 × অঙ্কের পার্থক্য = D', '(x + y)² = (x − y)² + 4xy', 'যোগফল ও পার্থক্য থেকে অঙ্ক'],
      ex: { q: 'অঙ্কের গুণফল 18; সংখ্যা থেকে 27 বিয়োগ করলে অঙ্ক উল্টে যায়। সংখ্যাটি কত?', steps: ['x − y = 27 ÷ 9 = 3', '(x + y)² = 9 + 72 = 81 → x + y = 9', 'x = 6, y = 3 → সংখ্যা 63'] },
      types: ['digprod'],
    },
    {
      name: 'সংখ্যা × অঙ্কের যোগফল (দুটো গুণফল দেওয়া)',
      identify: 'দেখলেই বুঝবে: "number × digit sum = P and reversed number × digit sum = Q"।',
      method: ['দুটো গুণফল যোগ: (10x + y + 10y + x) × s = 11s²', 's = √((P + Q)/11)', 'সংখ্যা = P ÷ s'],
      shortcut: '11s² = P + Q',
      ex: { q: 'একটি দুই অঙ্কের সংখ্যাকে অঙ্কের যোগফল দিয়ে গুণ করলে 648, উল্টো সংখ্যাকে গুণ করলে 243। অঙ্কের যোগফল কত?', steps: ['11s² = 648 + 243 = 891', 's² = 81 → s = 9', 'সংখ্যা = 648 ÷ 9 = 72 (যাচাই 243 ÷ 9 = 27 ✓)'] },
      types: ['digmul'],
    },
    {
      name: 'তিন অঙ্কের সংখ্যা',
      identify: 'দেখলেই বুঝবে: "three-digit number … middle digit … reversed, decreases by D"।',
      method: ['সংখ্যা = 100a + 10b + c', 'উল্টালে পার্থক্য = 99(a − c)', 'মাঝের অঙ্কের শর্ত থেকে b'],
      shortcut: '100a + 10b + c − (100c + 10b + a) = 99(a − c)',
      ex: { q: 'অঙ্কের যোগফল 16, মাঝের অঙ্ক বাকি দুটোর যোগফলের সমান; উল্টালে 396 কমে। সংখ্যাটি কত?', steps: ['2b = 16 → b = 8, a + c = 8', '99(a − c) = 396 → a − c = 4', 'a = 6, c = 2 → সংখ্যা 682'] },
      types: ['threedig'],
    },
    {
      name: 'ভুল গুণ / ভুল ভাগ',
      identify: 'দেখলেই বুঝবে: "instead of multiplying by p/q he divided by p/q (or multiplied by q/p), answer was more by D"।',
      method: ['p/q দিয়ে ভাগ = q/p দিয়ে গুণ', 'x(q/p − p/q) = D', 'x = D × pq/(q² − p²)'],
      shortcut: 'x(q/p − p/q) = x(q² − p²)/pq',
      trap: 'ভুলটা "কম" হলে বিয়োগের ক্রম উল্টে যায়।',
      ex: { q: 'একটি সংখ্যাকে 3/4 দিয়ে গুণ করার বদলে 3/4 দিয়ে ভাগ করায় উত্তর 70 বেশি হলো। সংখ্যাটি কত?', steps: ['x(4/3 − 3/4) = 70', 'x × 7/12 = 70', 'x = 120'] },
      types: ['wrongop'],
    },
    {
      name: 'সংখ্যা ও তার reciprocal',
      identify: 'দেখলেই বুঝবে: "x + 1/x = …" বা "sum of a number and its reciprocal is (n² + 1)/n"।',
      method: ['(n² + 1)/n আকার হলে সংখ্যাটি n', 'x² + 1/x² = (x + 1/x)² − 2', 'x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x)'],
      ex: { q: 'x + 1/x = 10/3 হলে x² + 1/x² কত?', steps: ['x² + 1/x² = (10/3)² − 2', '= 100/9 − 18/9', '= 82/9'] },
      types: ['recipx'],
    },
    {
      name: 'লব ও হর বদলে ভগ্নাংশ খোঁজা',
      identify: 'দেখলেই বুঝবে: "if 1 is added to numerator and denominator the fraction becomes …"।',
      method: ['ভগ্নাংশ x/y ধরো', 'প্রতিটা শর্ত আড়গুণ করে সরল সমীকরণ', 'দুটো সমীকরণ সমাধান'],
      trap: 'MCQ-তে option-এ শর্ত বসিয়ে দেখা দ্রুততম।',
      ex: { q: 'লব ও হরে 1 যোগ করলে 2/3, 1 বিয়োগ করলে 1/2 হয়। ভগ্নাংশটি কত?', steps: ['3(x + 1) = 2(y + 1) → 3x − 2y = −1', '2(x − 1) = y − 1 → 2x − y = 1', 'x = 3, y = 5 → 3/5'] },
      types: ['fracfind'],
    },
    {
      name: 'তিন সংখ্যার অনুপাত-শৃঙ্খল',
      identify: 'দেখলেই বুঝবে: "ratio of first to second is a : b and second to third is c : d"।',
      method: ['মাঝের পদ B দুই অনুপাতে সমান করো', 'A : B : C = ac : bc : bd', 'মোট ভাগ দিয়ে যোগফল ভাগ করো'],
      ex: { q: 'A : B = 2 : 3, B : C = 4 : 5, যোগফল 140। C কত?', steps: ['A : B : C = 8 : 12 : 15 (মোট 35)', '1 ভাগ = 140 ÷ 35 = 4', 'C = 15 × 4 = 60'] },
      types: ['ratiochain'],
    },
    {
      name: 'গুণিতক সম্পর্কে তিন সংখ্যা ও গড়',
      identify: 'দেখলেই বুঝবে: "first is k₁ times the second and k₂ times the third; average is A"।',
      method: ['প্রথমটি = LCM(k₁, k₂) × x', 'বাকিগুলো ভাগ করে', 'যোগফল = 3 × গড়'],
      ex: { q: 'প্রথম সংখ্যা দ্বিতীয়টির 3 গুণ ও তৃতীয়টির 4 গুণ; গড় 38। প্রথম সংখ্যা কত?', steps: ['প্রথম = 12x, দ্বিতীয় = 4x, তৃতীয় = 3x', '19x = 3 × 38 = 114 → x = 6', 'প্রথম = 72'] },
      types: ['avg3'],
    },
    {
      name: 'সংখ্যাকে দুই ভাগে ভাগ (ভগ্নাংশ সমান)',
      identify: 'দেখলেই বুঝবে: "divide N into two parts such that p/q of first equals r/s of second"।',
      method: ['(p/q)A = (r/s)B → A : B = r/s : p/q', 'অনুপাত পূর্ণসংখ্যায়', 'N ÷ মোট ভাগ'],
      shortcut: 'aA = bB → A : B = b : a',
      trap: 'A : B = p/q : r/s লিখে ফেলা (উল্টো হবে)।',
      ex: { q: '132-কে দুই ভাগে ভাগ করো যাতে প্রথম ভাগের 2/3 দ্বিতীয় ভাগের 4/5-এর সমান। প্রথম ভাগ কত?', steps: ['A : B = 4/5 : 2/3 = 12 : 10 = 6 : 5', '1 ভাগ = 132 ÷ 11 = 12', 'প্রথম ভাগ = 72'] },
      types: ['parts'],
    },
    {
      name: 'সংখ্যা ও তার বর্গ / বর্গমূল (দ্বিঘাত)',
      identify: 'দেখলেই বুঝবে: "a number exceeds its square root by D" বা "sum of a number and its square is T"।',
      method: ['√x = t ধরো (বা x নিজেই)', 't² − t = D বা x² + x = T — দ্বিঘাত', 'উৎপাদকে ভেঙে বা option বসিয়ে ধনাত্মক মান'],
      ex: { q: 'একটি সংখ্যা তার বর্গমূলের চেয়ে 30 বেশি। সংখ্যাটি কত?', steps: ['t² − t = 30 (t = √x)', '(t − 6)(t + 5) = 0 → t = 6', 'x = 36'] },
    },
  ],
  mistakes: [
    'দুই অঙ্কের সংখ্যাকে x + y লেখা — আসলে 10x + y।',
    '(a − b)² পাওয়ার পর বর্গমূল না নেওয়া।',
    '"3 গুণ থেকে 5 কম" (3x − 5) আর "5 কম-এর 3 গুণ" (3(x − 5)) গুলিয়ে ফেলা।',
    'ক্রমিক জোড়/বিজোড় সংখ্যায় ব্যবধান 1 ধরা।',
    'ভগ্নাংশ দিয়ে ভাগকে সেই ভগ্নাংশ দিয়ে গুণ ভাবা — আসলে উল্টো ভগ্নাংশ দিয়ে গুণ।',
    'অঙ্ক উল্টালে "বাড়ে" মানে এককের অঙ্ক বড় — উল্টো ধরে উল্টো সংখ্যা উত্তর দেওয়া।',
    'অনুপাত-শৃঙ্খলে মাঝের পদ সমান না করেই অনুপাত জুড়ে দেওয়া।',
    'aA = bB থেকে A : B = a : b লেখা — আসলে b : a।',
    'a³ + b³ সূত্রে 3ab-কে (a + b) দিয়ে গুণ করতে ভুলে যাওয়া।',
    'প্রশ্ন বড় না ছোট, সংখ্যা না যোগফল চাইছে — শেষে না মিলিয়ে উত্তর দাগানো।',
  ],
  revise: [
    'Larger = (S + D)/2, Smaller = (S − D)/2',
    'Ratio p : q → pk, qk; k = Sum/(p + q) = Difference/(q − p)',
    'a² + b² = (a + b)² − 2ab',
    '(a − b)² = (a + b)² − 4ab',
    'a² − b² = (a + b)(a − b) → Sum = (difference of squares) ÷ difference',
    '1/a + 1/b = (a + b)/ab; ab = Sum ÷ (sum of reciprocals)',
    'a³ + b³ = (a + b)³ − 3ab(a + b); a³ − b³ = (a − b)³ + 3ab(a − b)',
    'x² + 1/x² = (x + 1/x)² − 2',
    'Two-digit = 10x + y; reverse difference = 9(x − y); reverse sum = 11(x + y)',
    'Three-digit = 100a + 10b + c; reverse difference = 99(a − c)',
    'N × s = P, reversed × s = Q → 11s² = P + Q',
    'Consecutive numbers (odd count): middle = Sum ÷ n',
    '(m − 1)² + m² + (m + 1)² = 3m² + 2',
    'A : B = a : b, B : C = c : d → A : B : C = ac : bc : bd',
    'aA = bB → A : B = b : a',
    'Wrong multiply: x(q/p − p/q) = x(q² − p²)/pq',
    'কঠিন হলে option বসিয়ে যাচাই — সব শর্ত মেলাতে হবে।',
  ],
};

export default { id: 'numbers', icon: '12', en: 'Problems on Numbers', bn: 'সংখ্যা সংক্রান্ত সমস্যা', color: '#4f46e5', types, lessons, calcs, notes };
