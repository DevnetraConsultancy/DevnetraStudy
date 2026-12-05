import { ri, pick, fmt as f, mk } from '../util.js';

const nice = (x) => Math.abs(Math.round(x * 100) - x * 100) < 1e-6;
const ORD = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th'}`;
const GRP = [['students', 'ছাত্র', 'marks', 'নম্বর'], ['workers', 'কর্মী', 'wages (₹)', 'মজুরি (₹)'], ['players', 'খেলোয়াড়', 'weight (kg)', 'ওজন (কেজি)'], ['boys', 'ছেলে', 'height (cm)', 'উচ্চতা (সেমি)']];

const types = [
  {
    id: 'list', lvl: 1, bn: 'সংখ্যাগুলোর গড়',
    gen() {
      let n, avg, off;
      do { n = ri(4, 7); avg = ri(15, 90); off = Array.from({ length: n - 1 }, () => ri(-12, 12)); off.push(-off.reduce((s, v) => s + v, 0)); } while (off.some((v) => avg + v <= 0 || Math.abs(v) > 20));
      const nums = off.map((v) => avg + v), S = avg * n;
      return mk({
        en: `Find the average of ${nums.join(', ')}.`, bn: `${nums.join(', ')} — এই সংখ্যাগুলোর গড় কত?`,
        ans: avg, wrong: [S / (n - 1), S / (n + 1), avg + 2],
        steps: [`যোগফল = ${nums.join(' + ')} = ${S}`, `সংখ্যা আছে ${n}টি`, `গড় = ${S} ÷ ${n} = ${avg}`],
        trick: `Deviation method: ${avg} ধরে প্রতিটির বেশি/কম (${off.map((v) => (v >= 0 ? '+' + v : v)).join(', ')}) যোগ করো — যোগফল 0, তাই গড় ${avg}।`,
      });
    },
  },
  {
    id: 'series', lvl: 1, bn: 'প্রথম n সংখ্যার গড়',
    gen() {
      const k = pick(['natural', 'even', 'odd', 'sq']), n = k === 'natural' ? 2 * ri(3, 60) + 1 : k === 'sq' ? pick([5, 8, 11, 14, 17, 20, 23, 26, 29]) : ri(5, 120);
      const a = k === 'natural' ? (n + 1) / 2 : k === 'even' ? n + 1 : k === 'odd' ? n : ((n + 1) * (2 * n + 1)) / 6;
      const bn = { natural: 'স্বাভাবিক', even: 'জোড়', odd: 'বিজোড়', sq: 'স্বাভাবিক সংখ্যার বর্গ' }[k];
      const en = { natural: 'natural numbers', even: 'even numbers', odd: 'odd numbers', sq: 'natural numbers' }[k];
      const fm = { natural: '(n + 1)/2', even: 'n + 1', odd: 'n', sq: '(n + 1)(2n + 1)/6' }[k];
      return mk({
        en: k === 'sq' ? `Find the average of the squares of the first ${n} natural numbers.` : `Find the average of the first ${n} ${en}.`,
        bn: k === 'sq' ? `প্রথম ${n}টি স্বাভাবিক সংখ্যার বর্গের গড় কত?` : `প্রথম ${n}টি ${bn} সংখ্যার গড় কত?`,
        ans: a, wrong: [n, n + 1, (n + 1) / 2, n / 2, n - 1, (n * (n + 1)) / 2],
        steps: [`Formula: ${fm}`, `এখানে n = ${n}`, `গড় = ${f(a)}`],
        trick: 'স্বাভাবিক → (n + 1)/2, জোড় → n + 1, বিজোড় → n, বর্গ → (n + 1)(2n + 1)/6।',
      });
    },
  },
  {
    id: 'mult', lvl: 1, bn: 'গুণিতক / সমান্তর ধারার গড়',
    gen() {
      if (Math.random() < 0.5) {
        const k = ri(2, 15), n = ri(5, 40), a = (k * (n + 1)) / 2;
        return mk({
          en: `Find the average of the first ${n} multiples of ${k}.`, bn: `${k}-এর প্রথম ${n}টি গুণিতকের গড় কত?`,
          ans: a, wrong: [(k * n) / 2, k * n, k * (n + 1)],
          steps: [`গুণিতকগুলো: ${k}, ${2 * k}, …, ${k * n}`, `সমান ব্যবধান → গড় = (প্রথম + শেষ)/2`, `= (${k} + ${k * n})/2 = ${f(a)}`],
          trick: `k-এর প্রথম n গুণিতকের গড় = k(n + 1)/2।`,
        });
      }
      let lo, hi, k;
      do { k = pick([3, 4, 5, 6, 7, 8, 9, 11]); lo = ri(10, 200); hi = lo + ri(30, 300); } while (Math.ceil(lo / k) * k > hi);
      const first = Math.ceil(lo / k) * k, last = Math.floor(hi / k) * k, a = (first + last) / 2;
      return mk({
        en: `Find the average of all the numbers between ${lo} and ${hi} which are divisible by ${k}.`, bn: `${lo} ও ${hi}-এর মধ্যে ${k} দিয়ে বিভাজ্য সব সংখ্যার গড় কত?`,
        ans: a, wrong: [(lo + hi) / 2, first + last, a + k],
        steps: [`প্রথম সংখ্যা = ${first}, শেষ সংখ্যা = ${last}`, 'সমান ব্যবধান (AP) → গড় = (প্রথম + শেষ)/2', `= (${first} + ${last})/2 = ${f(a)}`],
        trick: 'AP-র গড় = প্রথম ও শেষ পদের গড় — কয়টা পদ আছে জানারও দরকার নেই।',
      });
    },
  },
  {
    id: 'add', lvl: 1, bn: 'নতুন সংখ্যা যোগ হলে গড়',
    gen() {
      let n, A, d, x;
      do { n = ri(4, 20); A = ri(10, 80); d = pick([-3, -2, -1, 1, 2, 3, 4]); x = A + (n + 1) * d; } while (x <= 0);
      return mk({
        en: `The average of ${n} numbers is ${A}. If one more number ${x} is included, find the new average.`,
        bn: `${n}টি সংখ্যার গড় ${A}। আরও একটি সংখ্যা ${x} যোগ করলে নতুন গড় কত?`,
        ans: A + d, wrong: [(A + x) / 2, A - d, A],
        steps: [`পুরনো যোগফল = ${n} × ${A} = ${n * A}`, `নতুন যোগফল = ${n * A} + ${x} = ${n * A + x}`, `নতুন গড় = ${n * A + x} ÷ ${n + 1} = ${A + d}`],
        trick: `নতুন সংখ্যাটা গড়ের চেয়ে ${Math.abs(x - A)} ${x > A ? 'বেশি' : 'কম'}; এটা ${n + 1} জনে ভাগ হলে গড় ${Math.abs(d)} ${d > 0 ? 'বাড়ে' : 'কমে'}।`,
      });
    },
  },
  {
    id: 'excl', lvl: 1, bn: 'একটি সংখ্যা বাদ দিলে',
    gen() {
      let n, A, B, x;
      do { n = ri(5, 25); A = ri(15, 80); B = A + pick([-3, -2, -1, 1, 2, 3]); x = n * A - (n - 1) * B; } while (x <= 0);
      return mk({
        en: `The average of ${n} numbers is ${A}. If one number is excluded, the average of the remaining numbers becomes ${B}. Find the excluded number.`,
        bn: `${n}টি সংখ্যার গড় ${A}। একটি সংখ্যা বাদ দিলে বাকিগুলোর গড় হয় ${B}। বাদ দেওয়া সংখ্যাটি কত?`,
        ans: x, wrong: [Math.abs(A - B) * n || A, A + B, n * A - n * B > 0 ? n * A - n * B : A + n],
        steps: [`${n}টির যোগফল = ${n} × ${A} = ${n * A}`, `বাকি ${n - 1}টির যোগফল = ${n - 1} × ${B} = ${(n - 1) * B}`, `বাদ দেওয়া = ${n * A} − ${(n - 1) * B} = ${x}`],
        trick: 'দুটো যোগফলের পার্থক্যই বাদ পড়া সংখ্যা; সংখ্যা গোনায় (n − 1) খেয়াল রাখো।',
      });
    },
  },
  {
    id: 'combined', lvl: 2, bn: 'দুই দলের মিলিত গড়',
    gen() {
      let n1, n2, a1, a2;
      do { n1 = ri(2, 12) * 5; n2 = ri(2, 12) * 5; a1 = ri(30, 90); a2 = ri(30, 90); } while (n1 === n2 || a1 === a2 || (n1 * a1 + n2 * a2) % (n1 + n2));
      const a = (n1 * a1 + n2 * a2) / (n1 + n2), [ge, gb, qe, qb] = pick(GRP);
      return mk({
        en: `The average ${qe} of ${n1} ${ge} of group A is ${a1} and that of ${n2} ${ge} of group B is ${a2}. Find the average ${qe} of all the ${ge}.`,
        bn: `A দলের ${n1} জন ${gb}-র গড় ${qb} ${a1} এবং B দলের ${n2} জনের গড় ${a2}। সবার গড় ${qb} কত?`,
        ans: a, wrong: [(a1 + a2) / 2, a + 1, a - 1],
        steps: [`A-র যোগফল = ${n1} × ${a1} = ${n1 * a1}`, `B-র যোগফল = ${n2} × ${a2} = ${n2 * a2}`, `মোট = ${n1 * a1 + n2 * a2}, মোট জন = ${n1 + n2}`, `গড় = ${n1 * a1 + n2 * a2} ÷ ${n1 + n2} = ${f(a)}`],
        trick: `(${a1} + ${a2})/2 ভুল — দুই দলের সংখ্যা সমান নয়; গড় বড় দলের দিকে ঝোঁকে।`,
      });
    },
  },
  {
    id: 'weighted', lvl: 2, bn: 'ভারযুক্ত গড় (Weighted average)',
    gen() {
      let q, p, S, Q;
      do { q = [ri(2, 20), ri(2, 20), ri(2, 20)]; p = [ri(20, 90), ri(20, 90), ri(20, 90)]; S = q[0] * p[0] + q[1] * p[1] + q[2] * p[2]; Q = q[0] + q[1] + q[2]; } while (S % Q || new Set(p).size < 3);
      const it = pick([['rice', 'চাল'], ['tea', 'চা'], ['sugar', 'চিনি'], ['pulses', 'ডাল']]), a = S / Q;
      return mk({
        en: `A shopkeeper mixes ${q[0]} kg of ${it[0]} at ₹${p[0]}/kg, ${q[1]} kg at ₹${p[1]}/kg and ${q[2]} kg at ₹${p[2]}/kg. Find the average price per kg of the mixture.`,
        bn: `এক দোকানদার ₹${p[0]}/কেজি দামের ${q[0]} কেজি, ₹${p[1]}/কেজি দামের ${q[1]} কেজি এবং ₹${p[2]}/কেজি দামের ${q[2]} কেজি ${it[1]} মেশালেন। মিশ্রণের গড় দাম প্রতি কেজি কত?`,
        ans: a, pre: '₹', wrong: [(p[0] + p[1] + p[2]) / 3, S / 3, a + 2],
        steps: [`মোট দাম = ${q.map((v, i) => `${v} × ${p[i]}`).join(' + ')} = ₹${S}`, `মোট পরিমাণ = ${Q} কেজি`, `গড় দাম = ${S} ÷ ${Q} = ₹${f(a)}/kg`],
        trick: 'দামগুলোর সাধারণ গড় নয় — পরিমাণ (weight) দিয়ে গুণ করে যোগ, তারপর মোট পরিমাণ দিয়ে ভাগ।',
      });
    },
  },
  {
    id: 'part', lvl: 2, bn: 'অংশের গড় থেকে বাকিদের গড়',
    gen() {
      let n, A, k, B, C;
      do { n = ri(10, 50); A = ri(20, 80); k = ri(3, n - 3); B = A + ri(-10, 10); C = (n * A - k * B) / (n - k); } while (!Number.isInteger(C) || C <= 0 || B === A);
      const [ge, gb, qe, qb] = pick(GRP);
      return mk({
        en: `The average ${qe} of ${n} ${ge} is ${A}. The average of ${k} of them is ${B}. Find the average ${qe} of the remaining ${ge}.`,
        bn: `${n} জন ${gb}-র গড় ${qb} ${A}। তাদের ${k} জনের গড় ${B}। বাকিদের গড় ${qb} কত?`,
        ans: C, wrong: [2 * A - B > 0 ? 2 * A - B : A + 1, (n * A - k * B) / n, A + B - C > 0 ? A + B - C : C + 3],
        steps: [`মোট = ${n} × ${A} = ${n * A}`, `${k} জনের মোট = ${k} × ${B} = ${k * B}`, `বাকি ${n - k} জনের মোট = ${n * A - k * B}`, `গড় = ${n * A - k * B} ÷ ${n - k} = ${C}`],
        trick: 'Total method: মোট − অংশের মোট = বাকিদের মোট।',
      });
    },
  },
  {
    id: 'replace', lvl: 2, bn: 'একজন বদলালে গড়',
    gen() {
      const n = ri(5, 20), d = pick([0.5, 1, 1.5, 2, 2.5, 3, -1, -1.5, -2]), w = ri(40, 80), a = w + n * d;
      const [ge, gb] = pick([['persons', 'জনের'], ['men', 'পুরুষের'], ['students', 'ছাত্রের']]);
      return mk({
        en: `The average weight of ${n} ${ge} ${d > 0 ? 'increases' : 'decreases'} by ${Math.abs(d)} kg when a new person comes in place of one of them weighing ${w} kg. Find the weight of the new person.`,
        bn: `${n} ${gb} দলে ${w} কেজি ওজনের একজনের বদলে নতুন একজন এলে গড় ওজন ${Math.abs(d)} কেজি ${d > 0 ? 'বাড়ে' : 'কমে'}। নতুন জনের ওজন কত?`,
        ans: a, unit: ' kg', wrong: [w + d, w - n * d, Math.abs(n * d)],
        steps: [`মোট ওজনের পরিবর্তন = ${n} × ${d} = ${f(n * d)} কেজি`, 'এই পরিবর্তন এনেছে নতুন জন', `নতুন জন = ${w} ${d > 0 ? '+' : '−'} ${f(Math.abs(n * d))} = ${f(a)} কেজি`],
        trick: 'নতুন = পুরনো ± (সংখ্যা × গড়ের পরিবর্তন)। গড় বাড়লে যোগ, কমলে বিয়োগ।',
      });
    },
  },
  {
    id: 'speed', lvl: 2, bn: 'গড় গতিবেগ',
    gen() {
      const t = ri(0, 2), veh = pick([['A man', 'এক ব্যক্তি'], ['A car', 'একটি গাড়ি'], ['A cyclist', 'এক সাইকেল-আরোহী'], ['A bus', 'একটি বাস']]);
      if (t === 0) {
        let x, y, a;
        do { x = ri(2, 18) * 5; y = ri(2, 18) * 5; a = (2 * x * y) / (x + y); } while (x === y || !nice(a));
        return mk({
          en: `${veh[0]} travels from P to Q at ${x} km/h and returns at ${y} km/h. Find the average speed for the whole journey.`,
          bn: `${veh[1]} P থেকে Q-তে ${x} কিমি/ঘণ্টা বেগে গিয়ে ${y} কিমি/ঘণ্টা বেগে ফিরল। পুরো যাত্রার গড় গতিবেগ কত?`,
          ans: a, unit: ' km/h', wrong: [(x + y) / 2, a + 2, a - 2],
          steps: ['দূরত্ব সমান → Average speed = 2xy/(x + y)', `= 2 × ${x} × ${y}/(${x} + ${y})`, `= ${2 * x * y}/${x + y} = ${f(a)} km/h`],
          trick: `(${x} + ${y})/2 = ${f((x + y) / 2)} — ফাঁদ! ধীর গতিতে বেশি সময় লাগে, তাই গড় ছোট গতির দিকে ঝোঁকে।`,
        });
      }
      if (t === 1) {
        let s, a;
        do { s = [ri(2, 12) * 5, ri(2, 12) * 5, ri(2, 12) * 5]; a = (3 * s[0] * s[1] * s[2]) / (s[0] * s[1] + s[1] * s[2] + s[2] * s[0]); } while (new Set(s).size < 3 || !nice(a));
        return mk({
          en: `${veh[0]} covers three equal distances at speeds of ${s[0]}, ${s[1]} and ${s[2]} km/h. Find the average speed for the whole journey.`,
          bn: `${veh[1]} তিনটি সমান দূরত্ব ${s[0]}, ${s[1]} ও ${s[2]} কিমি/ঘণ্টা বেগে অতিক্রম করল। পুরো যাত্রার গড় গতিবেগ কত?`,
          ans: a, unit: ' km/h', wrong: [(s[0] + s[1] + s[2]) / 3, a + 3, a - 3],
          steps: ['তিনটি সমান দূরত্ব → Average speed = 3xyz/(xy + yz + zx)', `= 3 × ${s[0]} × ${s[1]} × ${s[2]}/(${s[0] * s[1]} + ${s[1] * s[2]} + ${s[2] * s[0]})`, `= ${f(a)} km/h`],
          trick: 'LCM পদ্ধতি: দূরত্ব = তিন গতির LCM ধরো, তারপর মোট দূরত্ব ÷ মোট সময়।',
        });
      }
      let s1, s2, t1, t2, a;
      do { s1 = ri(2, 15) * 5; s2 = ri(2, 15) * 5; t1 = ri(1, 6); t2 = ri(1, 6); a = (s1 * t1 + s2 * t2) / (t1 + t2); } while (s1 === s2 || t1 === t2 || !nice(a));
      return mk({
        en: `${veh[0]} travels for ${t1} hours at ${s1} km/h and then for ${t2} hours at ${s2} km/h. Find the average speed.`,
        bn: `${veh[1]} ${t1} ঘণ্টা ${s1} কিমি/ঘণ্টা বেগে এবং তারপর ${t2} ঘণ্টা ${s2} কিমি/ঘণ্টা বেগে চলল। গড় গতিবেগ কত?`,
        ans: a, unit: ' km/h', wrong: [(s1 + s2) / 2, (2 * s1 * s2) / (s1 + s2), a + 2],
        steps: [`মোট দূরত্ব = ${s1} × ${t1} + ${s2} × ${t2} = ${s1 * t1 + s2 * t2} km`, `মোট সময় = ${t1 + t2} ঘণ্টা`, `গড় = ${s1 * t1 + s2 * t2} ÷ ${t1 + t2} = ${f(a)} km/h`],
        trick: 'সময় দেওয়া থাকলে 2xy/(x + y) খাটে না — Average speed = মোট দূরত্ব ÷ মোট সময়।',
      });
    },
  },
  {
    id: 'consec', lvl: 2, bn: 'পরপর সংখ্যার গড়',
    gen() {
      const kind = pick(['odd', 'even', 'nat']), c = pick([3, 5, 7, 9]), step = kind === 'nat' ? 1 : 2;
      const A = kind === 'nat' ? ri(10, 90) : 2 * ri(5, 60) + (kind === 'odd' ? 1 : 0), big = Math.random() < 0.5, h = ((c - 1) / 2) * step;
      const kb = { odd: 'বিজোড়', even: 'জোড়', nat: 'স্বাভাবিক' }[kind], ke = { odd: 'odd', even: 'even', nat: 'natural' }[kind];
      const seq = Array.from({ length: c }, (_, i) => A - h + i * step);
      return mk({
        en: `The average of ${c} consecutive ${ke} numbers is ${A}. Find the ${big ? 'largest' : 'smallest'} number.`,
        bn: `${c}টি পরপর ${kb} সংখ্যার গড় ${A}। ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} সংখ্যাটি কত?`,
        ans: big ? A + h : A - h, wrong: [A + step, A - step, big ? A - h : A + h, A + c, A + 2 * h],
        steps: ['পরপর সংখ্যার গড় = ঠিক মাঝের সংখ্যা', `${c}টি সংখ্যা: ${seq.join(', ')}`, `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} = ${big ? A + h : A - h}`],
        trick: `মাঝের সংখ্যা ${A}; দুই দিকে ${(c - 1) / 2}টি করে, প্রতিটার ব্যবধান ${step}।`,
      });
    },
  },
  {
    id: 'teacher', lvl: 2, bn: 'শিক্ষক যোগ হলে গড়',
    gen() {
      const n = ri(15, 50), A = ri(10, 18), d = pick([0.5, 1, 1, 2]), a = A + (n + 1) * d;
      return mk({
        en: `The average age of ${n} students in a class is ${A} years. If the teacher's age is also included, the average increases by ${d} year${d === 1 ? '' : 's'}. Find the teacher's age.`,
        bn: `একটি ক্লাসের ${n} জন ছাত্রের গড় বয়স ${A} বছর। শিক্ষকের বয়স ধরলে গড় ${d} বছর বাড়ে। শিক্ষকের বয়স কত?`,
        ans: a, unit: ' years', wrong: [A + n * d, A + d, (n + 1) * d],
        steps: [`ছাত্রদের মোট বয়স = ${n} × ${A} = ${n * A}`, `শিক্ষকসহ ${n + 1} জনের গড় ${f(A + d)} → মোট = ${f((n + 1) * (A + d))}`, `শিক্ষকের বয়স = ${f((n + 1) * (A + d))} − ${n * A} = ${f(a)} বছর`],
        trick: `শিক্ষক = পুরনো গড় + (মোট নতুন সংখ্যা × বৃদ্ধি) = ${A} + ${n + 1} × ${d} = ${f(a)}।`,
      });
    },
  },
  {
    id: 'age', lvl: 2, bn: 'বয়সভিত্তিক গড়',
    gen() {
      if (Math.random() < 0.5) {
        let n, A, y, r;
        do { n = ri(4, 8); A = ri(18, 40); y = ri(1, 10); r = (n * (A - y)) / (n - 1); } while (!Number.isInteger(r));
        return mk({
          en: `The average age of a family of ${n} members is ${A} years. If the age of the youngest member is ${y} years, what was the average age of the family at the time of the birth of the youngest member?`,
          bn: `${n} সদস্যের একটি পরিবারের গড় বয়স ${A} বছর। সবচেয়ে ছোট সদস্যের বয়স ${y} বছর হলে, তার জন্মের সময় পরিবারের গড় বয়স কত ছিল?`,
          ans: r, unit: ' years', wrong: [A - y, (n * A - y) / (n - 1), A],
          steps: [`এখন মোট বয়স = ${n} × ${A} = ${n * A}`, `${y} বছর আগে বাকি ${n - 1} জনের প্রত্যেকে ${y} বছর ছোট ছিল, আর ছোটজন ছিলই না`, `তখন মোট = ${n * A} − ${y} − ${n - 1} × ${y} = ${n * A - n * y}`, `গড় = ${n * A - n * y} ÷ ${n - 1} = ${r} বছর`],
          trick: 'জন্মের সময় সদস্য একজন কম — শুধু A − y বললে ভুল (সেটা n জনের হিসাব)।',
        });
      }
      let A, x, c, B;
      do { A = ri(20, 30); x = ri(2, 12); c = ri(1, x); B = (2 * (A + x) + c) / 3; } while (!Number.isInteger(B));
      return mk({
        en: `The average age of a husband and his wife was ${A} years at the time of their marriage. After ${x} years they have a child of ${c} year${c > 1 ? 's' : ''}. What is the present average age of the family?`,
        bn: `বিয়ের সময় স্বামী-স্ত্রীর গড় বয়স ছিল ${A} বছর। ${x} বছর পর তাদের ${c} বছরের একটি সন্তান আছে। পরিবারের বর্তমান গড় বয়স কত?`,
        ans: B, unit: ' years', wrong: [A + x, (2 * A + c) / 3, (A + x + c) / 2],
        steps: [`বিয়ের সময় দুজনের মোট = 2 × ${A} = ${2 * A}`, `${x} বছর পর দুজনের মোট = ${2 * A} + 2 × ${x} = ${2 * (A + x)}`, `সন্তানসহ মোট = ${2 * (A + x)} + ${c} = ${2 * (A + x) + c}`, `গড় = ${2 * (A + x) + c} ÷ 3 = ${B} বছর`],
        trick: 'প্রত্যেক বছর প্রত্যেকের বয়স 1 বাড়ে — দুজনের মোট 2x বাড়ে।',
      });
    },
  },
  {
    id: 'batsman', lvl: 3, bn: 'ব্যাটসম্যানের গড়',
    gen() {
      const n = ri(8, 30), A = ri(20, 60), d = ri(1, 5), s = A + (n + 1) * d;
      return mk({
        en: `A batsman scores ${s} runs in his ${ORD(n + 1)} innings and thereby increases his average by ${d}. Find his average after the ${ORD(n + 1)} innings.`,
        bn: `এক ব্যাটসম্যান তাঁর ${n + 1}-তম ইনিংসে ${s} রান করায় গড় ${d} বাড়ল। ${n + 1}-তম ইনিংসের পর তাঁর গড় কত?`,
        ans: A + d, wrong: [A, A + 2 * d, s / 2, s - n * d - 2 * d > 0 ? s - n * d - 2 * d : A + 3 * d],
        steps: [`ধরি আগের ${n} ইনিংসের গড় = x`, `(${n}x + ${s})/${n + 1} = x + ${d}`, `${n}x + ${s} = ${n + 1}x + ${(n + 1) * d} → x = ${A}`, `নতুন গড় = ${A} + ${d} = ${A + d}`],
        trick: `শর্টকাট: নতুন গড় = রান − (আগের ইনিংস × বৃদ্ধি) = ${s} − ${n} × ${d} = ${A + d}।`,
      });
    },
  },
  {
    id: 'batsman2', lvl: 3, bn: 'গড় বাড়াতে কত রান লাগবে',
    gen() {
      const n = ri(8, 40), A = ri(20, 55), d = ri(1, 6), need = A + (n + 1) * d, drop = Math.random() < 0.35;
      if (drop) {
        let dd, r, n = ri(5, 15), A = ri(30, 60);
        do { n = ri(5, 15); A = ri(30, 60); dd = ri(1, 3); r = A - (n + 1) * dd; } while (r < 0);
        return mk({
          en: `A batsman has an average of ${A} runs after ${n} innings. In the next innings he is out for ${r} runs. Find his new average.`,
          bn: `${n} ইনিংসের পর এক ব্যাটসম্যানের গড় ${A}। পরের ইনিংসে তিনি ${r} রানে আউট হলেন। তাঁর নতুন গড় কত?`,
          ans: A - dd, wrong: [A, (A + r) / 2, A - 2 * dd > 0 ? A - 2 * dd : A + dd],
          steps: [`আগের মোট = ${n} × ${A} = ${n * A}`, `নতুন মোট = ${n * A} + ${r} = ${n * A + r}`, `নতুন গড় = ${n * A + r} ÷ ${n + 1} = ${A - dd}`],
          trick: `গড়ের চেয়ে ${A - r} কম রান → ${n + 1} ইনিংসে ভাগ হয়ে গড় ${dd} কমে।`,
        });
      }
      return mk({
        en: `The average score of a cricketer in ${n} innings is ${A}. How many runs must he score in the next innings to raise his average to ${A + d}?`,
        bn: `এক ক্রিকেটারের ${n} ইনিংসে গড় রান ${A}। পরের ইনিংসে কত রান করলে গড় ${A + d} হবে?`,
        ans: need, unit: ' runs', wrong: [A + d, A + n * d, (n + 1) * (A + d)],
        steps: [`এখন মোট = ${n} × ${A} = ${n * A}`, `চাই ${n + 1} ইনিংসে মোট = ${n + 1} × ${A + d} = ${(n + 1) * (A + d)}`, `দরকার = ${(n + 1) * (A + d)} − ${n * A} = ${need}`],
        trick: `দরকারি রান = নতুন গড় + আগের ইনিংস × বৃদ্ধি = ${A + d} + ${n} × ${d} = ${need}।`,
      });
    },
  },
  {
    id: 'cricket', lvl: 3, bn: 'বোলারের গড় (রান প্রতি উইকেট)',
    gen() {
      let A, d, x, w, r;
      do { A = ri(10, 20) + pick([0, 0.5]); d = pick([0.2, 0.4, 0.5, 1]); x = ri(20, 150); w = ri(2, 7); r = (A - d) * (x + w) - A * x; } while (!(r > 0) || !nice(r) || !Number.isInteger(r));
      return mk({
        en: `A bowler's average is ${A} runs per wicket. He takes ${w} wickets for ${r} runs in a match, and his average decreases by ${d}. How many wickets had he taken before this match?`,
        bn: `এক বোলারের গড় প্রতি উইকেটে ${A} রান। একটি ম্যাচে তিনি ${r} রান দিয়ে ${w} উইকেট নিলেন, ফলে গড় ${d} কমে গেল। এই ম্যাচের আগে তিনি কত উইকেট নিয়েছিলেন?`,
        ans: x, wrong: [x + w, Math.round(x / 2) || x + 2, x - w > 0 ? x - w : x + 2 * w],
        steps: [`ধরি আগে x উইকেট → রান = ${A}x`, `(${A}x + ${r})/(x + ${w}) = ${f(A - d)}`, `${A}x + ${r} = ${f(A - d)}x + ${f((A - d) * w)}`, `${d}x = ${f((A - d) * w - r)} → x = ${x}`],
        trick: `শর্টকাট: x = (নতুন গড় × ${w} − ${r}) ÷ ${d} = (${f((A - d) * w)} − ${r}) ÷ ${d}।`,
      });
    },
  },
  {
    id: 'misread', lvl: 3, bn: 'ভুল পড়া সংখ্যা',
    gen() {
      const n = pick([10, 20, 25, 30, 40, 50]), A = ri(20, 80), t = Math.random() < 0.7;
      if (t) {
        const dv = n * pick([0.5, 1, 1.5, 2, -1, -2, -0.5]);
        const y = ri(10, 90) + (dv < 0 ? -dv : 0), x = y + dv, a = A + dv / n;
        return mk({
          en: `The average of ${n} numbers was calculated as ${A}. Later it was found that the number ${x} was misread as ${y}. Find the correct average.`,
          bn: `${n}টি সংখ্যার গড় হিসাব করা হলো ${A}। পরে দেখা গেল ${x}-কে ভুল করে ${y} পড়া হয়েছিল। সঠিক গড় কত?`,
          ans: a, wrong: [A - dv / n, A + dv, A],
          steps: [`ভুল যোগফল = ${n} × ${A} = ${n * A}`, `সঠিক যোগফল = ${n * A} − ${y} + ${x} = ${n * A + dv}`, `সঠিক গড় = ${n * A + dv} ÷ ${n} = ${f(a)}`],
          trick: `গড়ের পরিবর্তন = (সঠিক − ভুল)/n = (${x} − ${y})/${n} = ${f(dv / n)}।`,
        });
      }
      let x1, y1, x2, y2, D;
      do { x1 = ri(20, 90); y1 = ri(10, 90); x2 = ri(20, 90); y2 = ri(10, 90); D = x1 - y1 + x2 - y2; } while (D % n || D === 0 || x1 === y1 || x2 === y2);
      const a = A + D / n;
      return mk({
        en: `The average of ${n} observations is ${A}. It was later found that two observations ${x1} and ${x2} were wrongly taken as ${y1} and ${y2}. Find the correct average.`,
        bn: `${n}টি পর্যবেক্ষণের গড় ${A}। পরে দেখা গেল দুটি মান ${x1} ও ${x2}-কে ভুল করে ${y1} ও ${y2} নেওয়া হয়েছিল। সঠিক গড় কত?`,
        ans: a, wrong: [A - D / n, A + D, A],
        steps: [`ভুল যোগফল = ${n * A}`, `সংশোধন = (${x1} + ${x2}) − (${y1} + ${y2}) = ${D}`, `সঠিক গড় = (${n * A} + (${D})) ÷ ${n} = ${f(a)}`],
        trick: 'সব ভুল একসাথে: (সঠিক মানগুলোর যোগ − ভুল মানগুলোর যোগ)/n।',
      });
    },
  },
  {
    id: 'sixth', lvl: 3, bn: 'মাঝের ফল (দুবার গোনা)',
    gen() {
      let N, k, A, B, C, s;
      do { k = ri(4, 12); N = 2 * k - 1; A = ri(30, 70); B = ri(30, 70); C = ri(30, 70); s = k * B + k * C - N * A; } while (s < 10 || s > 150);
      return mk({
        en: `The average of ${N} results is ${A}. If the average of the first ${k} results is ${B} and that of the last ${k} is ${C}, find the ${ORD(k)} result.`,
        bn: `${N}টি ফলের গড় ${A}। প্রথম ${k}টির গড় ${B} এবং শেষ ${k}টির গড় ${C} হলে ${k}-তম ফলটি কত?`,
        ans: s, wrong: [B + C - A, N * A - (k - 1) * B - (k - 1) * C > 0 ? N * A - (k - 1) * B - (k - 1) * C : A + 5, A],
        steps: [`${N}টির যোগফল = ${N} × ${A} = ${N * A}`, `প্রথম ${k}টি = ${k * B}, শেষ ${k}টি = ${k * C}`, `${k}-তম ফল দুই দলেই গোনা (${k} + ${k} = ${2 * k}, কিন্তু আছে ${N}টি)`, `${k}-তম = ${k * B} + ${k * C} − ${N * A} = ${s}`],
        trick: 'দুবার গোনা সংখ্যা = দুই দলের যোগফল − মোট যোগফল।',
      });
    },
  },
  {
    id: 'groupleave', lvl: 3, bn: 'দল চলে গেলে/এলে নতুন গড়',
    gen() {
      let n, A, k, B, C, join;
      do { n = ri(20, 60); A = ri(30, 80); k = ri(3, 15); B = A + ri(-15, 15); join = Math.random() < 0.5; C = join ? (n * A + k * B) / (n + k) : (n * A - k * B) / (n - k); } while (!Number.isInteger(C) || C <= 0 || B === A || k >= n);
      return mk({
        en: `The average marks of a class of ${n} students is ${A}. If ${k} students whose average marks is ${B} ${join ? 'join the class' : 'leave the class'}, find the new average of the class.`,
        bn: `${n} জন ছাত্রের একটি ক্লাসের গড় নম্বর ${A}। গড় ${B} নম্বরের ${k} জন ছাত্র ${join ? 'ক্লাসে ভর্তি হলে' : 'ক্লাস ছেড়ে গেলে'} নতুন গড় কত?`,
        ans: C, wrong: [(A + B) / 2, join ? (n * A + k * B) / n : (n * A - k * B) / n, 2 * A - C > 0 ? 2 * A - C : C + 2],
        steps: [`মোট = ${n} × ${A} = ${n * A}`, `${k} জনের মোট = ${k * B}`, `নতুন মোট = ${n * A} ${join ? '+' : '−'} ${k * B} = ${join ? n * A + k * B : n * A - k * B}`, `নতুন গড় = ÷ ${join ? n + k : n - k} = ${C}`],
        trick: 'জন-সংখ্যা বদলেছে — নতুন মোটকে নতুন জন-সংখ্যা দিয়ে ভাগ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'replace2', lvl: 3, bn: 'দুজনের বদলে দুজন',
    gen() {
      let n, d, p, q, W;
      do { n = ri(6, 20); d = pick([1, 1.5, 2, 2.5, 3]); p = ri(20, 60); q = ri(20, 60); W = (p + q + n * d) / 2; } while (!nice(W) || p === q);
      return mk({
        en: `The average age of ${n} men increases by ${d} years when two of them, aged ${p} and ${q} years, are replaced by two women. Find the average age of the two women.`,
        bn: `${n} জন পুরুষের গড় বয়স ${d} বছর বাড়ে যখন ${p} ও ${q} বছর বয়সী দুজনের বদলে দুজন মহিলা আসেন। মহিলা দুজনের গড় বয়স কত?`,
        ans: W, unit: ' years', wrong: [p + q + n * d, (p + q) / 2 + d, (p + q + 2 * d) / 2],
        steps: [`মোট বয়স বাড়ল = ${n} × ${d} = ${f(n * d)}`, `দুই মহিলার মোট = ${p} + ${q} + ${f(n * d)} = ${f(p + q + n * d)}`, `গড় = ${f(p + q + n * d)} ÷ 2 = ${f(W)} বছর`],
        trick: 'আগে দুজনের মোট বের করো, তারপর 2 দিয়ে ভাগ — প্রশ্ন গড় চাইছে না মোট, খেয়াল রাখো।',
      });
    },
  },
  {
    id: 'salary', lvl: 3, bn: 'মিশ্র দলের গড় থেকে সংখ্যা',
    gen() {
      let N, t, T, R, W;
      do { N = ri(10, 60); t = ri(3, N - 3); T = ri(15, 40) * 1000; R = ri(5, 14) * 1000; W = (t * T + (N - t) * R) / N; } while (!Number.isInteger(W / 10) || T <= R);
      return mk({
        en: `The average salary of all the workers in a workshop is ₹${f(W)}. The average salary of ${t} technicians is ₹${f(T)} and that of the rest is ₹${f(R)}. Find the total number of workers in the workshop.`,
        bn: `একটি কারখানার সব কর্মীর গড় বেতন ₹${f(W)}। ${t} জন টেকনিশিয়ানের গড় বেতন ₹${f(T)} এবং বাকিদের ₹${f(R)}। কারখানায় মোট কর্মী কত?`,
        ans: N, wrong: [N - t, N + t, Math.round((t * T) / W)],
        steps: ['ধরি মোট কর্মী N', `N × ${f(W)} = ${t} × ${f(T)} + (N − ${t}) × ${f(R)}`, `N(${f(W)} − ${f(R)}) = ${t}(${f(T)} − ${f(R)})`, `N = ${t} × ${f(T - R)}/${f(W - R)} = ${N}`],
        trick: `Deviation: টেকনিশিয়ানরা গড়ের চেয়ে ${f(T - W)} বেশি, বাকিরা ${f(W - R)} কম — দুই দিকের মোট বিচ্যুতি সমান।`,
      });
    },
  },
  {
    id: 'extreme', lvl: 2, bn: 'সবচেয়ে বড় ও ছোট বাদ দিলে',
    gen() {
      let n, B, L, S, T;
      do { n = ri(6, 15); B = ri(20, 80); L = B + ri(5, 40); S = B - ri(3, 18); T = (n - 2) * B + L + S; } while (S <= 0 || T % n !== 0);
      const A = T / n, s2 = L + S;
      if (Math.random() < 0.55) return mk({
        en: `The average of ${n} numbers is ${A}. If the largest and the smallest numbers are excluded, the average of the remaining numbers becomes ${B}. If the largest number is ${L}, find the smallest number.`,
        bn: `${n}টি সংখ্যার গড় ${A}। সবচেয়ে বড় ও সবচেয়ে ছোট সংখ্যা বাদ দিলে বাকিগুলোর গড় হয় ${B}। বড় সংখ্যাটি ${L} হলে ছোট সংখ্যাটি কত?`,
        ans: S, wrong: [s2, s2 / 2, Math.abs(L - s2) === S ? S + 3 : L - S],
        steps: [`মোট = ${n} × ${A} = ${T}`, `বাকি ${n - 2}টির মোট = ${n - 2} × ${B} = ${(n - 2) * B}`, `বড় + ছোট = ${T} − ${(n - 2) * B} = ${s2}`, `ছোট = ${s2} − ${L} = ${S}`],
        trick: 'দুটো বাদ গেছে — তাই বাকি থাকে n − 2টি, n − 1টি নয়।',
      });
      const D = L - S;
      return mk({
        en: `The average of ${n} numbers is ${A}. When the largest and the smallest numbers are removed, the average of the rest is ${B}. If the largest number exceeds the smallest by ${D}, find the largest number.`,
        bn: `${n}টি সংখ্যার গড় ${A}। সবচেয়ে বড় ও ছোট সংখ্যা সরালে বাকিগুলোর গড় ${B}। বড়টি ছোটটির চেয়ে ${D} বেশি হলে বড় সংখ্যাটি কত?`,
        ans: L, wrong: [S, s2, (s2 + D) / 2 + D],
        steps: [`মোট = ${n} × ${A} = ${T}`, `বাকি ${n - 2}টির মোট = ${(n - 2) * B}`, `বড় + ছোট = ${s2}, বড় − ছোট = ${D}`, `বড় = (${s2} + ${D})/2 = ${L}`],
        trick: 'যোগফল ও পার্থক্য জানা → বড় = (যোগ + পার্থক্য)/2।',
      });
    },
  },
  {
    id: 'errn', lvl: 2, bn: 'ভুল এন্ট্রিতে গড় বদল → মোট সংখ্যা',
    gen() {
      const [ge, gb, qe, qb] = pick(GRP);
      if (Math.random() < 0.5) {
        let p, q, d, n;
        do { p = ri(1, 8); q = ri(p + 1, 9); d = pick([0.5, 1, 1.5, 2, 3, 4.5]); n = (9 * (q - p)) / d; } while (!Number.isInteger(n) || n < 4 || n > 60);
        const x = 10 * p + q, y = 10 * q + p;
        return mk({
          en: `While calculating the average ${qe} of a group of ${ge}, a value ${x} was wrongly written as ${y} (digits reversed). Due to this the average increased by ${d}. How many ${ge} are there in the group?`,
          bn: `একদল ${gb}-এর গড় ${qb} হিসাব করার সময় ${x}-কে ভুল করে ${y} লেখা হলো (অঙ্ক উল্টে)। এতে গড় ${d} বেড়ে গেল। দলে কতজন ${gb}?`,
          ans: n, wrong: [Math.round((y - x) * d) || n + 3, 9 * (q - p), n * 2],
          steps: [`ভুলে মোট বেড়েছে = ${y} − ${x} = ${y - x}`, `গড় বৃদ্ধি = মোট বৃদ্ধি ÷ সংখ্যা`, `${d} = ${y - x}/n`, `n = ${y - x} ÷ ${d} = ${n}`],
          trick: 'অঙ্ক উল্টালে পার্থক্য সবসময় 9 × (অঙ্কের পার্থক্য)।',
        });
      }
      let x, y, d, n;
      do { x = ri(10, 90); y = ri(x + 5, 160); d = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]); n = (y - x) / d; } while (!Number.isInteger(n) || n < 4 || n > 80);
      const down = Math.random() < 0.4;
      return mk({
        en: down
          ? `In a test, the score of a student was entered as ${x} instead of ${y}. Due to this, the class average went down by ${d}. Find the number of students in the class.`
          : `In a test, the score of a student was entered as ${y} instead of ${x}. Due to this, the class average went up by ${d}. Find the number of students in the class.`,
        bn: down
          ? `একটি পরীক্ষায় এক ছাত্রের নম্বর ${y}-এর বদলে ${x} লেখা হলো। এতে ক্লাসের গড় ${d} কমে গেল। ক্লাসে ছাত্র কতজন?`
          : `একটি পরীক্ষায় এক ছাত্রের নম্বর ${x}-এর বদলে ${y} লেখা হলো। এতে ক্লাসের গড় ${d} বেড়ে গেল। ক্লাসে ছাত্র কতজন?`,
        ans: n, wrong: [(y - x) * d, n + 2, Math.round((y + x) / d) === n ? n * 2 : Math.round((y + x) / d)],
        steps: [`মোটে ভুল = ${y} − ${x} = ${y - x}`, `এই ভুল সব ছাত্রে ভাগ হয়ে গড়ে ${d} ${down ? 'কমেছে' : 'বেড়েছে'}`, `সংখ্যা = ${y - x} ÷ ${d}`, `= ${n}`],
        trick: 'n = মোটের ভুল ÷ গড়ের পরিবর্তন।',
      });
    },
  },
  {
    id: 'relavg', lvl: 3, bn: 'একজন = বাকিদের গড় ± x',
    gen() {
      let n, j, x, A, more, m, v;
      do { n = ri(5, 12); j = ri(1, 4); x = n * j; A = ri(30, 80); more = Math.random() < 0.65; m = more ? A - j : A + j; v = more ? m + x : m - x; } while (v < 0.6 * A);
      const [en0, bn0, u] = pick([['men', 'জন পুরুষের', ' kg'], ['students', 'জন ছাত্রের', ' marks'], ['players', 'জন খেলোয়াড়ের', ' years']]);
      const what = u === ' kg' ? ['weight', 'ওজন'] : u === ' marks' ? ['marks', 'নম্বর'] : ['age', 'বয়স'];
      return mk({
        en: `The average ${what[0]} of ${n} ${en0} is ${A}${u}. The ${what[0]} of one of them is ${x}${u} ${more ? 'more' : 'less'} than the average ${what[0]} of the remaining ${n - 1}. Find the ${what[0]} of that person.`,
        bn: `${n} ${bn0} গড় ${what[1]} ${A}${u}। তাদের একজনের ${what[1]} বাকি ${n - 1} জনের গড়ের চেয়ে ${x}${u} ${more ? 'বেশি' : 'কম'}। সেই ব্যক্তির ${what[1]} কত?`,
        ans: v, unit: u, wrong: [more ? A + x : A - x, more ? A + j : A - j, m],
        steps: [`ধরি বাকি ${n - 1} জনের গড় = m → তার মান = m ${more ? '+' : '−'} ${x}`, `মোট = ${n - 1}m + m ${more ? '+' : '−'} ${x} = ${n}m ${more ? '+' : '−'} ${x} = ${n} × ${A} = ${n * A}`, `m = (${n * A} ${more ? '−' : '+'} ${x})/${n} = ${m}`, `তার মান = ${m} ${more ? '+' : '−'} ${x} = ${v}`],
        trick: `Shortcut: A ${more ? '+' : '−'} x(n − 1)/n = ${A} ${more ? '+' : '−'} ${x} × ${n - 1}/${n} = ${v}।`,
      });
    },
  },
  {
    id: 'pctgrp', lvl: 3, bn: 'দলের অনুপাত + একদলের গড় p% কম',
    gen() {
      let a, b, p, B, G, A;
      do { [a, b] = pick([[2, 3], [3, 2], [1, 2], [2, 1], [3, 5], [5, 3], [1, 3], [3, 1], [4, 1], [3, 4]]); p = pick([10, 20, 25, 30, 40, 50]); B = ri(20, 90); G = (B * (100 - p)) / 100; A = (a * B + b * G) / (a + b); } while (!Number.isInteger(G) || !nice(A));
      const askB = Math.random() < 0.6;
      return mk({
        en: `In a class, the ratio of the number of boys to girls is ${a} : ${b}. The average marks of the girls is ${p}% less than that of the boys. If the average marks of the whole class is ${f(A)}, find the average marks of the ${askB ? 'boys' : 'girls'}.`,
        bn: `একটি ক্লাসে ছেলে ও মেয়ের সংখ্যার অনুপাত ${a} : ${b}। মেয়েদের গড় নম্বর ছেলেদের চেয়ে ${p}% কম। পুরো ক্লাসের গড় ${f(A)} হলে ${askB ? 'ছেলেদের' : 'মেয়েদের'} গড় নম্বর কত?`,
        ans: askB ? B : G, wrong: askB ? [G, (A * (100 + p)) / 100, A + p] : [B, (A * (100 - p)) / 100, A],
        steps: [`ধরি ছেলেদের গড় = 100y → মেয়েদের = ${100 - p}y`, `ক্লাসের গড় = (${a} × 100y + ${b} × ${100 - p}y)/${a + b} = ${f((100 * a + (100 - p) * b) / (a + b))}y`, `${f((100 * a + (100 - p) * b) / (a + b))}y = ${f(A)} → y = ${f(B / 100)}`, `ছেলে = ${B}, মেয়ে = ${G} → উত্তর ${askB ? B : G}`],
        trick: 'অনুপাতকে দলের সংখ্যা ধরে ভারযুক্ত গড়; সরাসরি A-র উপর p% কমানো/বাড়ানো ভুল।',
      });
    },
  },
  {
    id: 'mess', lvl: 3, bn: 'হোস্টেল মেস: লোক বাড়ল, খরচ বাড়ল, গড় কমল',
    gen() {
      let n, k, a, d, X;
      do { n = ri(20, 60); k = ri(3, 15); a = ri(20, 80); d = pick([1, 2, 3, 4, 5]); X = k * a - (n + k) * d; } while (X <= 0);
      return mk({
        en: `There were ${n} students in a hostel. When ${k} new students were admitted, the expenses of the mess increased by ₹${X} per day, while the average expenditure per head decreased by ₹${d}. What was the original daily expenditure of the mess?`,
        bn: `একটি হোস্টেলে ${n} জন ছাত্র ছিল। ${k} জন নতুন ছাত্র ভর্তি হওয়ায় মেসের দৈনিক খরচ ₹${X} বাড়ল, কিন্তু মাথাপিছু গড় খরচ ₹${d} কমল। মেসের আগের দৈনিক খরচ কত ছিল?`,
        ans: n * a, pre: '₹', wrong: [(n + k) * (a - d), n * a + X, a * (n + k)],
        steps: [`ধরি আগের গড় খরচ = ₹a → আগের মোট = ${n}a`, `নতুন মোট = ${n}a + ${X} = ${n + k}(a − ${d})`, `${n}a + ${X} = ${n + k}a − ${(n + k) * d} → ${k}a = ${X + (n + k) * d}`, `a = ₹${a}`, `আগের মোট খরচ = ${n} × ${a} = ₹${f(n * a)}`],
        trick: 'মোট খরচ বাড়ে কিন্তু মাথাপিছু কমে — দুই অবস্থার মোট খরচ সমীকরণে বসাও।',
      });
    },
  },
];

const lessons = [
  {
    t: 'গড় (Average) কী?', lvl: 1, drill: ['list', 'add', 'excl'],
    points: [
      'গড় মানে সব মান সমান ভাগে ভাগ করে দিলে প্রত্যেকে কত পায়।',
      'সবচেয়ে দরকারি কথা: যোগফল = গড় × সংখ্যা (Total method)।',
      'গড় সবসময় সবচেয়ে ছোট ও সবচেয়ে বড় মানের মাঝখানে থাকে।',
      'সব সংখ্যায় একই মান যোগ/বিয়োগ/গুণ করলে গড়েও তাই হয়।',
      'Deviation method: একটা আন্দাজ গড় ধরে প্রতিটির বিচ্যুতি যোগ করো; বিচ্যুতির গড় আন্দাজের সাথে যোগ করলেই আসল গড়।',
    ],
    formula: ['Average = Sum / Number of items', 'Sum = Average × Number', 'Average = Assumed mean + (Sum of deviations / n)'],
    exs: [
      { q: '12, 18, 20, 30-এর গড়?', steps: ['যোগফল = 12 + 18 + 20 + 30 = 80', 'সংখ্যা আছে 4টি', 'গড় = 80 ÷ 4 = 20'] },
      { q: '47, 52, 49, 56, 51-এর গড় (deviation method)?', steps: ['আন্দাজ 50 ধরি: বিচ্যুতি −3, +2, −1, +6, +1', 'যোগ = +5 → গড় বিচ্যুতি = 1', 'গড় = 50 + 1 = 51'] },
    ],
  },
  {
    t: 'বিশেষ ধারার গড়', lvl: 1, drill: ['series', 'mult', 'consec'],
    points: [
      'প্রথম n স্বাভাবিক সংখ্যার গড় = (n + 1)/2; জোড় = n + 1; বিজোড় = n।',
      'প্রথম n স্বাভাবিক সংখ্যার বর্গের গড় = (n + 1)(2n + 1)/6।',
      'সমান ব্যবধানের (AP) সংখ্যার গড় = (প্রথম + শেষ)/2 = মাঝের সংখ্যা।',
      'k-এর প্রথম n গুণিতকের গড় = k(n + 1)/2।',
    ],
    formula: ['Natural: (n + 1)/2', 'Even: n + 1', 'Odd: n', 'Squares: (n + 1)(2n + 1)/6', 'AP: (first + last)/2'],
    exs: [
      { q: 'প্রথম 20টি জোড় সংখ্যার গড়?', steps: ['প্রথম n জোড় সংখ্যা: 2, 4, …, 2n (সমান্তর ধারা)', 'গড় = (প্রথম + শেষ)/2 = (2 + 40)/2', '= 21 (সূত্র: n + 1)'] },
      { q: '7টি পরপর বিজোড় সংখ্যার গড় 33। বৃহত্তম?', steps: ['মাঝের সংখ্যা 33', 'দুই দিকে 3টি করে, ব্যবধান 2', 'বৃহত্তম = 33 + 6 = 39'] },
    ],
  },
  {
    t: 'যোগ, বাদ ও বদল', lvl: 2, drill: ['replace', 'teacher', 'extreme', 'groupleave'],
    points: [
      'নতুন কেউ এলে/গেলে: নতুন যোগফল − পুরনো যোগফল = সেই জনের মান।',
      'বদল হলে: নতুন জন = পুরনো জন ± (সংখ্যা × গড়ের পরিবর্তন)।',
      'শিক্ষক যোগ হলে: শিক্ষক = পুরনো গড় + (নতুন মোট সংখ্যা × বৃদ্ধি)।',
      'দুজনের বদলে দুজন: নতুন দুজনের মোট = পুরনো দুজনের মোট ± n × পরিবর্তন।',
    ],
    formula: ['New = Old + n × (change in average)', 'Teacher = Old average + (n + 1) × increase'],
    exs: [
      { q: '8 জনের গড় ওজন 2.5 কেজি বাড়ে, 65 কেজির একজনের বদলে নতুন জন এলে। নতুন জনের ওজন?', steps: ['গড় 2.5 বাড়া মানে মোট ওজন বাড়ল 8 × 2.5 = 20 কেজি', 'এই বাড়তি এসেছে নতুন জনের কাছ থেকে', 'নতুন জন = 65 + 20 = 85 কেজি'] },
      { q: '30 জন ছাত্রের গড় বয়স 14; শিক্ষক যোগ হলে গড় 1 বাড়ে। শিক্ষকের বয়স?', steps: ['আগের মোট = 30 × 14 = 420', 'শিক্ষকসহ মোট = 31 × 15 = 465', 'শিক্ষক = 465 − 420 = 45 (শর্টকাট: 14 + 31 × 1)'] },
    ],
  },
  {
    t: 'মিলিত ও ভারযুক্ত গড়', lvl: 2, drill: ['combined', 'weighted', 'part', 'salary', 'pctgrp'],
    points: [
      'মিলিত গড় = (n₁a₁ + n₂a₂)/(n₁ + n₂) — দুই গড়ের সাধারণ গড় নয়।',
      'ভারযুক্ত গড়: প্রতিটা মানকে তার "ওজন" (সংখ্যা/পরিমাণ) দিয়ে গুণ করে যোগ, তারপর মোট ওজন দিয়ে ভাগ।',
      'মিলিত গড় সবসময় দুই গড়ের মাঝে, বড় দলের দিকে ঝুঁকে।',
      'উল্টো প্রশ্নে deviation: n₁(a₁ − A) = n₂(A − a₂)।',
    ],
    formula: ['Combined average = (n₁a₁ + n₂a₂) / (n₁ + n₂)', 'Weighted average = Σ(wᵢ·xᵢ) / Σwᵢ', 'n₁ / n₂ = (A − a₂) / (a₁ − A)'],
    exs: [
      { q: '20 জনের গড় 60, 30 জনের গড় 70। মোট গড়?', steps: ['মোট = 20 × 60 + 30 × 70 = 1200 + 2100 = 3300', 'মোট জন = 50', 'গড় = 3300/50 = 66'] },
      { q: 'সবার গড় বেতন ₹8000; 7 টেকনিশিয়ানের গড় ₹12000, বাকিদের ₹6000। মোট কর্মী?', steps: ['টেকনিশিয়ানরা গড়ের চেয়ে 4000 বেশি, বাকিরা 2000 কম', 'Deviation: 7 × 4000 = (N − 7) × 2000', 'N − 7 = 14 → N = 21'] },
    ],
  },
  {
    t: 'গড় গতিবেগ (Average speed)', lvl: 2, drill: ['speed'],
    points: [
      'Average speed = মোট দূরত্ব ÷ মোট সময় — এটাই আসল সংজ্ঞা।',
      'সমান দূরত্ব দুই গতিতে: 2xy/(x + y) (harmonic mean)।',
      'সমান দূরত্ব তিন গতিতে: 3xyz/(xy + yz + zx)।',
      'সমান সময় দুই গতিতে: তবেই (x + y)/2।',
    ],
    formula: ['Average speed = Total distance / Total time', 'Equal distances: 2xy / (x + y)', 'Three equal distances: 3xyz / (xy + yz + zx)'],
    exs: [
      { q: '40 ও 60 কিমি/ঘণ্টা বেগে সমান দূরত্ব গেলে গড় গতি?', steps: ['সমান দূরত্ব → Average speed = 2xy/(x + y)', '= 2 × 40 × 60/(40 + 60) = 4800/100', '= 48 km/h'] },
      { q: '2 ঘণ্টা 30 km/h, 3 ঘণ্টা 40 km/h। গড় গতি?', steps: ['দূরত্ব = 60 + 120 = 180', 'সময় = 5', 'গড় = 36 km/h'] },
    ],
  },
  {
    t: 'বয়সের গড়', lvl: 2, drill: ['age', 'replace2', 'relavg'],
    points: [
      'প্রতি বছর প্রত্যেকের বয়স 1 বাড়ে → n জনের মোট বয়স বছরে n বাড়ে।',
      'গড় বয়স x বছর পরে x বাড়ে (একই দল হলে)।',
      'কারও জন্মের আগের হিসাবে সদস্যসংখ্যা এক কম।',
    ],
    formula: ['Total age after t years = Present total + n × t'],
    exs: [
      { q: '5 জনের পরিবারের গড় বয়স 24; ছোটজন 4 বছর। তার জন্মের সময় গড়?', steps: ['এখন মোট 120', 'তখন = 120 − 4 − 4 × 4 = 100', 'গড় = 100/4 = 25'] },
    ],
  },
  {
    t: 'ক্রিকেট: ব্যাটসম্যান ও বোলার', lvl: 3, drill: ['batsman', 'batsman2', 'cricket'],
    points: [
      'Batting average = মোট রান ÷ ইনিংস।',
      'n+1-তম ইনিংসে R রান করে গড় d বাড়লে: নতুন গড় = R − n·d।',
      'গড় d বাড়াতে দরকারি রান = নতুন গড় + n·d।',
      'Bowling average = দেওয়া রান ÷ উইকেট; কম হওয়া ভালো।',
      'বোলার: আগের উইকেট x = (নতুন গড় × w − r)/d।',
    ],
    formula: ['New average = R − n·d', 'Runs needed = (n + 1)(A + d) − n·A', 'x = ((A − d)·w − r) / d'],
    exs: [
      { q: '16-তম ইনিংসে 85 রান করে গড় 3 বাড়ল। নতুন গড়?', steps: ['ধরি আগের গড় = x → নতুন গড় = x + 3', '15x + 85 = 16(x + 3) → x = 85 − 48 = 37', 'নতুন গড় = 40 (শর্টকাট: 85 − 15 × 3)'] },
      { q: 'বোলারের গড় 12.4; 5 উইকেট 26 রানে নিয়ে গড় 0.4 কমল। আগে কত উইকেট?', steps: ['(12.4x + 26)/(x + 5) = 12', '0.4x = 60 − 26 = 34', 'x = 85'] },
    ],
  },
  {
    t: 'কঠিন PYQ ধরন: দুবার গোনা ও ভুল পড়া', lvl: 3, drill: ['misread', 'errn', 'sixth', 'mess'],
    points: [
      '(2k − 1)টি ফলের প্রথম k ও শেষ k-র গড় দিলে k-তম ফল = kB + kC − (2k − 1)A।',
      'ভুল পড়া: সঠিক গড় = ভুল গড় + Σ(সঠিক − ভুল)/n।',
      'অংশের গড় দিলে বাকিদের মোট = সবার মোট − অংশের মোট।',
      'সবসময় "মোট" (sum) নিয়ে কাজ করো — গড় নিয়ে সরাসরি যোগ-বিয়োগ করা যায় না।',
    ],
    formula: ['Middle result = k·B + k·C − (2k − 1)·A', 'Correct avg = Wrong avg + (Σ correct − Σ wrong) / n'],
    exs: [
      { q: '11টি ফলের গড় 50; প্রথম 6টির গড় 49, শেষ 6টির 52। 6-তম ফল?', steps: ['প্রথম 6টির মোট = 294, শেষ 6টির মোট = 312', '6-তম ফলটি দুবার গোনা হয়েছে; সব 11টির মোট = 550', '6-তম = 294 + 312 − 550 = 56'] },
      { q: '50টি সংখ্যার গড় 36; 48-কে 23 পড়া হয়েছিল। সঠিক গড়?', steps: ['মোট কম ধরা হয়েছিল 48 − 23 = 25', 'গড়ে পরিবর্তন = 25/50 = 0.5', 'সঠিক গড় = 36 + 0.5 = 36.5'] },
    ],
  },
];

const notes = {
  concept: [
    'Average = মোট ÷ সংখ্যা। উল্টোভাবে: মোট = গড় × সংখ্যা — প্রায় সব প্রশ্ন এই এক লাইনে সমাধান হয়।',
    'Mental model ("Total method"): প্রতিটা অবস্থার মোট লেখো (আগে ও পরে), দুই মোটের পার্থক্যই নতুন/বাদ/বদলানো মান।',
    'Deviation method: একটা আন্দাজের সংখ্যা ধরো, প্রত্যেকের বিচ্যুতি যোগ করে গড়ে ভাগ করো, আন্দাজের সাথে যোগ।',
    'গড়ের পরিবর্তন × মোট সংখ্যা = মোটের পরিবর্তন।',
    'সমান্তর ধারার গড় = (প্রথম + শেষ)/2 = মাঝের পদ।',
    'দুই দলের মিলিত গড় = ভারযুক্ত গড়, সংখ্যা দিয়ে ভার; এটা সবসময় দুই গড়ের মাঝে থাকে।',
    'গড় গতি = মোট দূরত্ব ÷ মোট সময় — গতিগুলোর গড় নয়।',
    'সময় গেলে প্রত্যেকের বয়স সমান বাড়ে — তাই গড় বয়সও ঠিক ততটাই বাড়ে।',
    'একটা মান কেউ "দুবার গোনা" হলে (প্রথম k ও শেষ k) — দুই অংশের মোট − সবার মোট = সেই মান।',
  ],
  patterns: [
    { name: 'সংখ্যাগুলোর গড় (deviation method)', identify: 'দেখলেই বুঝবে: কয়েকটা কাছাকাছি সংখ্যা দেওয়া', method: ['একটা গোল সংখ্যা আন্দাজ ধরো', 'বিচ্যুতিগুলো যোগ করো', 'গড় = আন্দাজ + বিচ্যুতির যোগ/n'], ex: { q: '68, 72, 75, 69, 71-এর গড়?', steps: ['আন্দাজ 70: −2, +2, +5, −1, +1', 'যোগ = 5 → 5/5 = 1', 'গড় = 71'] }, types: ['list'] },
    { name: 'প্রথম n সংখ্যা / গুণিতক / বর্গের গড়', identify: 'দেখলেই বুঝবে: "first n natural/odd/even numbers", "first n multiples of k", "between a and b divisible by k"', method: ['স্বাভাবিক: (n + 1)/2; বিজোড়: n; জোড়: n + 1', 'গুণিতক: k(n + 1)/2', 'যেকোনো AP: (প্রথম + শেষ)/2'], shortcut: 'Squares: (n + 1)(2n + 1)/6; Cubes: n(n + 1)²/4', ex: { q: '10 থেকে 100-এর মধ্যে 7-এর গুণিতকদের গড়?', steps: ['প্রথম 14, শেষ 98', '(14 + 98)/2', '= 56'] }, types: ['series', 'mult'] },
    { name: 'পরপর সংখ্যার গড় থেকে বড়/ছোট সংখ্যা', identify: 'দেখলেই বুঝবে: "average of 7 consecutive odd numbers is 33"', method: ['গড় = মাঝের পদ', 'বড় = মাঝ + (n − 1)/2 × ব্যবধান'], ex: { q: '9টি পরপর জোড় সংখ্যার গড় 40। বৃহত্তম?', steps: ['মাঝের পদ = 40', 'দুই দিকে 4টি, ব্যবধান 2', 'বৃহত্তম = 40 + 8 = 48'] }, types: ['consec'] },
    { name: 'নতুন সংখ্যা যোগ / একটি বাদ', identify: 'দেখলেই বুঝবে: "one more number is included", "if one number is excluded the average becomes …"', method: ['আগের মোট = n × A', 'নতুন মোট = (n ± 1) × B', 'পার্থক্য = যোগ/বাদ হওয়া সংখ্যা'], ex: { q: '10টির গড় 25; একটি বাদ দিলে গড় 24। বাদ সংখ্যা?', steps: ['250 − 9 × 24', '= 250 − 216', '= 34'] }, types: ['add', 'excl'] },
    { name: 'শিক্ষক/নতুন সদস্য যোগে গড় বাড়ে', identify: 'দেখলেই বুঝবে: "if the teacher\'s age is included the average increases by d"', method: ['নতুন জন = পুরনো গড় + (n + 1) × d'], shortcut: 'New member = old avg + (n + 1) × change', ex: { q: '24 জনের গড় 12; শিক্ষক যোগে গড় 1 বাড়ল। শিক্ষকের বয়স?', steps: ['12 + 25 × 1', '= 37', 'বছর'] }, types: ['teacher'] },
    { name: 'একজনের বদলে নতুন জন', identify: 'দেখলেই বুঝবে: "a new person comes in place of one weighing w kg, average increases by d"', method: ['মোটের পরিবর্তন = n × d', 'নতুন জন = পুরনো জন ± n × d'], trap: 'n + 1 দিয়ে গুণ করা — সংখ্যা একই থাকে।', ex: { q: '10 জনের গড় 1.5 কমল, 70 কেজির একজনের বদলে নতুন জন আসায়। নতুন জন?', steps: ['মোট কমল = 15', 'নতুন = 70 − 15', '= 55 কেজি'] }, types: ['replace'] },
    { name: 'দুজনের বদলে দুজন', identify: 'দেখলেই বুঝবে: "two men aged p and q are replaced by two women, average increases by d"', method: ['দুই নতুনের মোট = p + q + n × d', 'তাদের গড় = মোট/2'], ex: { q: '8 জনের গড় 2 বাড়ল, 20 ও 24 বছরের দুজনের বদলে দুজন মহিলা এলে। মহিলাদের গড়?', steps: ['মোট = 44 + 16 = 60', 'গড় = 60/2', '= 30 বছর'] }, types: ['replace2'] },
    { name: 'সবচেয়ে বড় ও ছোট বাদ', identify: 'দেখলেই বুঝবে: "if the largest and smallest are excluded, average of the rest becomes …"', method: ['বড় + ছোট = nA − (n − 2)B', 'একটা জানা থাকলে অন্যটা; পার্থক্য জানা থাকলে (যোগ ± পার্থক্য)/2'], trap: 'বাকি n − 1 ধরা।', ex: { q: '10টির গড় 50; বড়-ছোট বাদে গড় 48; বড় 70। ছোট?', steps: ['500 − 8 × 48 = 116', 'ছোট = 116 − 70', '= 46'] }, types: ['extreme'] },
    { name: 'দল চলে গেলে/এলে', identify: 'দেখলেই বুঝবে: "k students whose average is B leave/join the class"', method: ['নতুন মোট = nA ∓ kB', 'নতুন সংখ্যা = n ∓ k', 'নতুন গড় = মোট ÷ সংখ্যা'], ex: { q: '40 জনের গড় 60; গড় 45-এর 10 জন চলে গেল। নতুন গড়?', steps: ['2400 − 450 = 1950', '÷ 30', '= 65'] }, types: ['groupleave'] },
    { name: 'দুই দলের মিলিত গড়', identify: 'দেখলেই বুঝবে: দুই দলের সংখ্যা ও গড় দেওয়া, সবার গড় চাই', method: ['মোট = n₁a₁ + n₂a₂', 'গড় = মোট/(n₁ + n₂)'], trap: '(a₁ + a₂)/2 নেওয়া।', ex: { q: '30 জনের গড় 50, 20 জনের গড় 60। সবার গড়?', steps: ['1500 + 1200 = 2700', '÷ 50', '= 54'] }, types: ['combined'] },
    { name: 'ভারযুক্ত গড় (দামের মিশ্রণ, পাস %)', identify: 'দেখলেই বুঝবে: কয়েক kg কয়েক দামে মেশানো, বা দুই কেন্দ্রের পাস %', method: ['প্রতিটা মান × তার ভার', 'যোগ ÷ মোট ভার'], ex: { q: '2 kg ₹40, 3 kg ₹50, 5 kg ₹60 মেশালে গড় দাম?', steps: ['80 + 150 + 300 = 530', '÷ 10', '= ₹53/kg'] }, types: ['weighted'] },
    { name: 'অংশের গড় থেকে বাকিদের গড়', identify: 'দেখলেই বুঝবে: "average of n is A, of k of them is B, find the average of the rest"', method: ['বাকিদের মোট = nA − kB', 'গড় = মোট/(n − k)'], ex: { q: '25 জনের গড় 40; 10 জনের গড় 46। বাকিদের গড়?', steps: ['1000 − 460 = 540', '÷ 15', '= 36'] }, types: ['part'] },
    { name: 'মিশ্র দল থেকে সংখ্যা (alligation for counts)', identify: 'দেখলেই বুঝবে: "average salary of all is W, of t technicians T, rest R, find total workers"', method: ['বিচ্যুতি: t(T − W) = (N − t)(W − R)', 'N বের করো'], shortcut: 'Alligation: counts ∝ distance from overall average (উল্টোভাবে)', ex: { q: 'সবার গড় ₹9000; 6 জনের ₹15000, বাকিদের ₹7000। মোট?', steps: ['6 × 6000 = (N − 6) × 2000', 'N − 6 = 18', 'N = 24'] }, types: ['salary'] },
    { name: 'দলের অনুপাত + একদলের গড় p% কম/বেশি', identify: 'দেখলেই বুঝবে: "boys : girls = a : b, girls\' average is p% less than boys\'"', method: ['ছেলেদের গড় 100y, মেয়েদের (100 − p)y', 'ভারযুক্ত গড় = দেওয়া ক্লাসের গড়', 'y বের করো'], ex: { q: 'ছেলে : মেয়ে = 3 : 2; মেয়েদের গড় 20% কম; ক্লাসের গড় 69। ছেলেদের গড়?', steps: ['(300y + 160y)/5 = 92y', '92y = 69 → y = 0.75', 'ছেলে = 75'] }, types: ['pctgrp'] },
    { name: 'একজন = বাকিদের গড় ± x', identify: 'দেখলেই বুঝবে: "one\'s weight is x kg more than the average of the remaining"', method: ['বাকিদের গড় m ধরো', 'nm ± x = nA → m', 'তার মান = m ± x'], shortcut: 'Value = A ± x(n − 1)/n', ex: { q: '6 জনের গড় 50; একজন বাকি 5 জনের গড়ের চেয়ে 12 বেশি। তার মান?', steps: ['50 + 12 × 5/6', '= 50 + 10', '= 60'] }, types: ['relavg'] },
    { name: 'গড় গতি (সমান দূরত্ব / ভিন্ন সময়)', identify: 'দেখলেই বুঝবে: "goes at x km/h and returns at y km/h", "three equal distances", "t₁ hours at s₁ and t₂ hours at s₂"', method: ['সমান দূরত্ব: 2xy/(x + y)', 'তিন সমান দূরত্ব: 3xyz/(xy + yz + zx)', 'সময় দেওয়া: (s₁t₁ + s₂t₂)/(t₁ + t₂)'], trap: '(x + y)/2 নেওয়া।', ex: { q: '30 ও 60 km/h-এ সমান দূরত্ব। গড় গতি?', steps: ['2 × 30 × 60/90', '= 3600/90', '= 40 km/h'] }, types: ['speed'] },
    { name: 'বয়সের গড় (সময়ের সাথে)', identify: 'দেখলেই বুঝবে: "average age of family", "at the time of birth of the youngest", "at marriage, after x years with a child"', method: ['এখনকার মোট বের করো', 'আগের সময়ে: প্রত্যেকের থেকে বছর বাদ, আর তখন যারা ছিল না তাদের বাদ', 'পরে: প্রত্যেকে x বছর বাড়ে, নতুন সদস্য যোগ'], ex: { q: 'বিয়ের সময় স্বামী-স্ত্রীর গড় 25; 6 বছর পর 2 বছরের সন্তান। এখন গড়?', steps: ['এখন দুজনের মোট = 50 + 12 = 62', '+ সন্তান 2 = 64', '÷ 3 = 21⅓ বছর'] }, types: ['age'] },
    { name: 'ব্যাটসম্যান: এক ইনিংসে গড় বদল', identify: 'দেখলেই বুঝবে: "scores r runs in the (n + 1)th innings and increases his average by d"', method: ['নতুন গড় = r − n × d', 'অথবা আগের গড় x: nx + r = (n + 1)(x + d)'], shortcut: 'New avg = r − n × d', ex: { q: '12-তম ইনিংসে 90 রান করে গড় 4 বাড়ল। নতুন গড়?', steps: ['90 − 11 × 4', '= 90 − 44', '= 46'] }, types: ['batsman'] },
    { name: 'গড় তুলতে কত রান লাগবে', identify: 'দেখলেই বুঝবে: "how many runs in the next innings to raise average to …"', method: ['দরকারি রান = নতুন গড় × (n + 1) − পুরনো মোট', 'শর্টকাট: নতুন গড় + n × বৃদ্ধি'], ex: { q: '10 ইনিংসে গড় 32; গড় 36 করতে পরের ইনিংসে?', steps: ['36 × 11 − 320', '= 396 − 320', '= 76'] }, types: ['batsman2'] },
    { name: 'বোলারের গড় (রান প্রতি উইকেট)', identify: 'দেখলেই বুঝবে: "bowling average", "takes w wickets for r runs, average decreases by d"', method: ['আগের উইকেট x: (Ax + r)/(x + w) = A − d', 'x বের করো'], trap: 'বোলারের গড় কমা মানে ভালো — চিহ্ন গুলিয়ো না।', ex: { q: 'গড় 12.4; 26 রানে 5 উইকেট নিয়ে গড় 0.4 কমল। আগের উইকেট?', steps: ['12.4x + 26 = 12(x + 5)', '0.4x = 34', 'x = 85'] }, types: ['cricket'] },
    { name: 'ভুল পড়া সংখ্যা → সঠিক গড়', identify: 'দেখলেই বুঝবে: "the number x was misread as y", "two observations wrongly taken as …"', method: ['মোটের ভুল = সঠিক − ভুল', 'সঠিক গড় = ভুল গড় + মোটের ভুল/n'], ex: { q: '20টির গড় 45; 65-কে 56 পড়া হয়েছিল। সঠিক গড়?', steps: ['ভুল = 9 কম ধরা', '9/20 = 0.45', 'সঠিক = 45.45'] }, types: ['misread'] },
    { name: 'ভুল এন্ট্রি → সংখ্যা কত (উল্টো প্রশ্ন)', identify: 'দেখলেই বুঝবে: "36 was written as 63 and the average increased by 1.5, find the number of observations"', method: ['মোটের ভুল = |ভুল − সঠিক|', 'n = মোটের ভুল ÷ গড়ের পরিবর্তন'], shortcut: 'Digits reversed: error = 9 × (digit difference)', ex: { q: '47-কে 74 লেখায় গড় 0.5 বাড়ল। কতগুলো সংখ্যা?', steps: ['ভুল = 27', '27 ÷ 0.5', '= 54'] }, types: ['errn'] },
    { name: 'মাঝের ফল দুবার গোনা', identify: 'দেখলেই বুঝবে: "average of 11 results is A, first 6 is B, last 6 is C, find the 6th"', method: ['প্রথম k-এর মোট + শেষ k-এর মোট − সবার মোট', '= দুবার গোনা মানটি'], ex: { q: '13টির গড় 60; প্রথম 7টির 57, শেষ 7টির 65। 7-তম?', steps: ['399 + 455 − 780', '= 854 − 780', '= 74'] }, types: ['sixth'] },
    { name: 'মাঝের মান বের করে বাদ দিলে নতুন গড় (twisted)', identify: 'দেখলেই বুঝবে: দুবার-গোনা ধরনের তথ্য, তারপর "if that number is removed, find the average"', method: ['আগে দুবার-গোনা মানটা বের করো', 'বাকি মোট = সবার মোট − সেই মান', 'নতুন গড় = বাকি মোট/(n − 1)'], ex: { q: '9টির গড় 30; প্রথম 5টির 28, শেষ 5টির 34। 5-তমটি বাদ দিলে গড়?', steps: ['5-তম = 140 + 170 − 270 = 40', 'বাকি মোট = 230', '230/8 = 28.75'] }, types: ['sixth'] },
    { name: 'মেস খরচ: লোক বাড়ল, মোট বাড়ল, গড় কমল', identify: 'দেখলেই বুঝবে: "k new students admitted, expenses increased by ₹X, average expenditure diminished by ₹d"', method: ['আগের গড় a: na + X = (n + k)(a − d)', 'ka = X + (n + k)d', 'আগের মোট = na'], ex: { q: '35 জন; 7 জন এলে খরচ ₹42 বাড়ল, গড় ₹1 কমল। আগের খরচ?', steps: ['35a + 42 = 42(a − 1)', '7a = 84 → a = 12', 'আগের খরচ = ₹420'] }, types: ['mess'] },
  ],
  mistakes: [
    'গড় থেকে মোটে যেতে ভুলে যাওয়া — সবসময় মোট দিয়ে কাজ করো।',
    'গড় গতিতে (x + y)/2 নেওয়া।',
    'বদলের প্রশ্নে (একজনের বদলে একজন) n + 1 দিয়ে গুণ করা।',
    'শিক্ষক যোগের প্রশ্নে n দিয়ে গুণ করা (সঠিক n + 1)।',
    'দুই দলের গড়ের সাধারণ গড় নেওয়া — সংখ্যা দিয়ে ভার দিতে হয়।',
    'বয়সের প্রশ্নে তখন যারা জন্মায়নি তাদের সংখ্যা থেকে বাদ না দেওয়া।',
    'বড়-ছোট দুটো বাদে বাকি n − 1 ধরা।',
    'বোলারের গড়ে (রান/উইকেট) ব্যাটসম্যানের মতো ভাবা।',
  ],
  revise: [
    'Average = Sum ÷ Count; Sum = Average × Count',
    'First n natural: (n + 1)/2; odd: n; even: n + 1',
    'AP average = (first + last)/2',
    'New member = old avg + (n + 1) × increase',
    'Replacement: new = old ± n × change',
    'Combined: (n₁a₁ + n₂a₂)/(n₁ + n₂)',
    'Equal distances: 2xy/(x + y); three: 3xyz/(xy + yz + zx)',
    'Batsman: new avg = runs − n × increase',
    'Misread: correct avg = wrong avg + (correct − wrong)/n',
    'Count from error: n = total error ÷ change in average',
    'Middle result counted twice = sum of parts − total',
    'One = A ± x(n − 1)/n (x more/less than the rest\'s average)',
  ],
};

const calcs = [
  {
    id: 'list', name: 'সংখ্যাগুলোর গড়', fields: [{ k: 's', l: 'সংখ্যাগুলো (কমা দিয়ে)', d: '12, 18, 20, 30', text: true }],
    run: ({ s }) => {
      const a = String(s).split(/[,\s]+/).filter(Boolean).map(Number);
      if (!a.length || a.some((v) => !isFinite(v))) return null;
      const S = a.reduce((x, y) => x + y, 0);
      return { ans: f(S / a.length), steps: [`যোগফল = ${a.map(f).join(' + ')} = ${f(S)}`, `সংখ্যা আছে ${a.length}টি`, `গড় = ${f(S)} ÷ ${a.length} = ${f(S / a.length)}`] };
    },
  },
  {
    id: 'comb', name: 'মিলিত গড়', fields: [{ k: 'n1', l: 'প্রথম দলের সংখ্যা', d: 20 }, { k: 'a1', l: 'প্রথম দলের গড়', d: 60 }, { k: 'n2', l: 'দ্বিতীয় দলের সংখ্যা', d: 30 }, { k: 'a2', l: 'দ্বিতীয় দলের গড়', d: 70 }],
    run: ({ n1, a1, n2, a2 }) => (n1 + n2 === 0 ? null : { ans: f((n1 * a1 + n2 * a2) / (n1 + n2)), steps: [`প্রথম দলের যোগফল = ${f(n1)} × ${f(a1)} = ${f(n1 * a1)}`, `দ্বিতীয় দলের যোগফল = ${f(n2)} × ${f(a2)} = ${f(n2 * a2)}`, `মোট = ${f(n1 * a1 + n2 * a2)}, মোট সংখ্যা = ${f(n1 + n2)}`, `গড় = ${f((n1 * a1 + n2 * a2) / (n1 + n2))}`] }),
  },
  {
    id: 'speed', name: 'গড় গতিবেগ (সমান দূরত্ব)', fields: [{ k: 'x', l: 'যাওয়ার গতি', d: 40 }, { k: 'y', l: 'ফেরার গতি', d: 60 }],
    run: ({ x, y }) => (x + y === 0 ? null : { ans: f((2 * x * y) / (x + y)), steps: ['Average speed = 2xy/(x + y)', `= 2 × ${f(x)} × ${f(y)} / (${f(x)} + ${f(y)})`, `= ${f(2 * x * y)}/${f(x + y)}`, `= ${f((2 * x * y) / (x + y))}`] }),
  },
  {
    id: 'rep', name: 'বদল হলে নতুন জন', fields: [{ k: 'n', l: 'মোট জন', d: 8 }, { k: 'w', l: 'যে গেল তার মান', d: 65 }, { k: 'd', l: 'গড়ের বৃদ্ধি (কমলে −)', d: 2.5 }],
    run: ({ n, w, d }) => ({ ans: f(w + n * d), steps: [`মোট পরিবর্তন = ${f(n)} × ${f(d)} = ${f(n * d)}`, 'নতুন জন = পুরনো জন + মোট পরিবর্তন', `= ${f(w)} + (${f(n * d)}) = ${f(w + n * d)}`] }),
  },
  {
    id: 'bat', name: 'গড় বাড়াতে দরকারি রান', fields: [{ k: 'n', l: 'খেলা ইনিংস (n)', d: 10 }, { k: 'a', l: 'বর্তমান গড়', d: 32 }, { k: 't', l: 'চাওয়া নতুন গড়', d: 36 }],
    run: ({ n, a, t }) => ({ ans: f((n + 1) * t - n * a) + ' রান', steps: [`এখন মোট = ${f(n)} × ${f(a)} = ${f(n * a)}`, `চাই মোট = ${f(n + 1)} × ${f(t)} = ${f((n + 1) * t)}`, `দরকার = ${f((n + 1) * t)} − ${f(n * a)} = ${f((n + 1) * t - n * a)}`] }),
  },
];

export default { id: 'average', icon: 'x̄', en: 'Average', bn: 'গড়', color: '#d99a00', types, lessons, calcs, notes };
