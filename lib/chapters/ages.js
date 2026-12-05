import { ri, pick, gcd, fmt as f, mk as mk0, mkS } from '../util.js';

// integer answers get integer distractors (a stray decimal would give the answer away)
const mk = (o) => mk0({ ...o, wrong: Number.isInteger(o.ans) ? (o.wrong || []).map(Math.round) : o.wrong });

const rt = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}`; };
const lcm = (a, b) => (a / gcd(a, b)) * b;
const red = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
const coprime = (lo, hi) => { let p, q; do { p = ri(lo, hi); q = ri(lo, hi); } while (p === q || gcd(p, q) !== 1); return [p, q]; };
const gen = (w) => ({ বাবা: 'বাবার', ছেলে: 'ছেলের', মা: 'মায়ের', মেয়ে: 'মেয়ের' }[w] || `${w}-এর`);
const BN = { father: 'বাবা', mother: 'মা', son: 'ছেলে', daughter: 'মেয়ে' };
const NM = [['A', 'B'], ['Ram', 'Shyam'], ['Rina', 'Mina'], ['Amit', 'Sumit']];
const cx = (k) => (k === 1 ? '' : k);
const NMB = { A: 'A', B: 'B', Ram: 'রাম', Shyam: 'শ্যাম', Rina: 'রিনা', Mina: 'মিনা', Amit: 'অমিত', Sumit: 'সুমিত' };
// Round 5 "বুঝিয়ে সমাধান": g given, t target, r rule & why, s steps, a exact answer, c check, m common mistake, q shortcut.
const EX = ({ g, t, r, s, a, c, m, q }) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${g}`,
  `🎯 আমাদের বের করতে হবে: ${t}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${r}`,
  ...s.map((x, i) => `✏️ ধাপ ${i + 1}: ${x}`),
  `✅ উত্তর: ${a}`,
  `🔍 মিলিয়ে দেখি: ${c}`,
  `⚠️ সাধারণ ভুল: ${m}`,
  ...(q ? [`⚡ দ্রুত উপায়: ${q}`] : []),
];
const YR = (v) => `${f(v)} yrs`;

const types = [
  {
    id: 'ratiosum', lvl: 1, bn: 'অনুপাত ও যোগফল থেকে বয়স',
    gen() {
      const [p, q] = coprime(2, 9), k = ri(2, 9), S = (p + q) * k, [X, Y] = pick(NM), first = Math.random() < 0.5;
      const who = first ? X : Y, ans = (first ? p : q) * k;
      return mk({
        en: `The ratio of the present ages of ${X} and ${Y} is ${p} : ${q}. If the sum of their ages is ${S} years, find the present age of ${who}.`,
        bn: `${NMB[X]} ও ${NMB[Y]}-এর বর্তমান বয়সের অনুপাত ${p} : ${q}। তাদের বয়সের যোগফল ${S} বছর হলে ${NMB[who]}-এর বর্তমান বয়স কত?`,
        ans, unit: ' yrs', wrong: [(first ? q : p) * k, S / 2, Math.abs(p - q) * k],
        steps: [`বয়স ধরি ${p}x ও ${q}x`, `${p}x + ${q}x = ${S} → ${p + q}x = ${S}`, `x = ${k}`, `${NMB[who]}-এর বয়স = ${first ? p : q} × ${k} = ${ans} বছর`],
        trick: `মোট ভাগ ${p + q}, 1 ভাগ = ${S} ÷ ${p + q} = ${k}। সরাসরি ভাগ গুণ করো।`,
        explain: EX({
          g: `${NMB[X]} : ${NMB[Y]}-এর বর্তমান বয়সের অনুপাত ${p} : ${q}, আর দুজনের বয়সের যোগফল ${S} বছর।`,
          t: `${NMB[who]}-এর বর্তমান বয়স।`,
          r: `অনুপাত ${p} : ${q} মানে মোট বয়সটাকে ${p + q}টা সমান ভাগে ভাগ করলে ${NMB[X]} পায় ${p} ভাগ আর ${NMB[Y]} পায় ${q} ভাগ। তাই বয়স ধরি ${p}x ও ${q}x, যেখানে x = 1 ভাগের মান। Formula: Age = (own ratio term ÷ sum of terms) × Total।`,
          s: [`দুজনের বয়স যোগ করি: ${p}x + ${q}x = ${p + q}x। এটাই যোগফল, তাই ${p + q}x = ${S}।`, `x = ${S} ÷ ${p + q} = ${k}, মানে 1 ভাগ = ${k} বছর।`, `${NMB[who]}-এর ভাগ ${first ? p : q}টা, তাই বয়স = ${first ? p : q} × ${k} = ${ans} বছর।`],
          a: YR(ans),
          c: `অন্যজনের বয়স = ${first ? q : p} × ${k} = ${(first ? q : p) * k}; ${p * k} + ${q * k} = ${S} ✓ আর ${p * k} : ${q * k} = ${p} : ${q} ✓`,
          m: `অন্যজনের ভাগ ${first ? q : p} দিয়ে গুণ করে ${(first ? q : p) * k} লেখা, বা যোগফলকে সোজা 2 দিয়ে ভাগ করা — অনুপাত সমান না হলে বয়স সমান ভাগ হয় না।`,
          q: `${S} ÷ ${p + q} × ${first ? p : q} = ${ans} — এক লাইনেই।`,
        }),
      });
    },
  },
  {
    id: 'sumdiff', lvl: 1, bn: 'বয়সের যোগফল ও পার্থক্য',
    gen() {
      const b = ri(5, 40), d = ri(2, 30), a = b + d, S = a + b, [X, Y] = pick(NM), older = Math.random() < 0.5;
      return mk({
        en: `${X} is ${d} years older than ${Y}. The sum of their present ages is ${S} years. Find the present age of ${older ? X : Y}.`,
        bn: `${NMB[X]} ${NMB[Y]}-এর চেয়ে ${d} বছরের বড়। তাদের বর্তমান বয়সের যোগফল ${S} বছর। ${NMB[older ? X : Y]}-এর বর্তমান বয়স কত?`,
        ans: older ? a : b, unit: ' yrs', wrong: [older ? b : a, S / 2, older ? S - d : S + d],
        steps: [`${NMB[Y]}-এর বয়স x হলে ${NMB[X]}-এর বয়স x + ${d}`, `x + x + ${d} = ${S} → 2x = ${S - d}`, `x = ${b}`, older ? `${NMB[X]}-এর বয়স = ${b} + ${d} = ${a} বছর` : `${NMB[Y]}-এর বয়স = ${b} বছর`],
        trick: 'বড় = (যোগফল + পার্থক্য)/2, ছোট = (যোগফল − পার্থক্য)/2।',
        explain: EX({
          g: `${NMB[X]} ${NMB[Y]}-এর চেয়ে ${d} বছরের বড় (পার্থক্য D = ${d}), আর দুজনের বয়সের যোগফল S = ${S} বছর।`,
          t: `${NMB[older ? X : Y]}-এর বর্তমান বয়স।`,
          r: `যোগফল থেকে পার্থক্যটা বাদ দিলে দুজনকে সমান করে ফেলা যায়, তখন 2 দিয়ে ভাগ করলে ছোটজনের বয়স আসে। Formula: Smaller = (S − D)/2, Larger = (S + D)/2, যেখানে S = যোগফল, D = পার্থক্য।`,
          s: [`${NMB[Y]}-এর বয়স x ধরি; সে ছোট, তাই ${NMB[X]}-এর বয়স x + ${d}।`, `যোগফল: x + (x + ${d}) = ${S} → 2x + ${d} = ${S}।`, `দুদিক থেকে ${d} বাদ: 2x = ${S} − ${d} = ${S - d}।`, `x = ${S - d} ÷ 2 = ${b}, মানে ${NMB[Y]} = ${b} বছর।`, older ? `${NMB[X]} = ${b} + ${d} = ${a} বছর।` : `প্রশ্ন ${NMB[Y]}-এর বয়স চাইছে, তাই উত্তর ${b} বছর।`],
          a: YR(older ? a : b),
          c: `${a} + ${b} = ${S} ✓ এবং ${a} − ${b} = ${d} ✓`,
          m: `কার বয়স চাইছে না দেখে অন্যজনের বয়স ${older ? b : a} দাগানো, অথবা যোগফল ÷ 2 = ${f(S / 2)} লেখা (পার্থক্যটা ভুলে যাওয়া)।`,
        }),
      });
    },
  },
  {
    id: 'future', lvl: 1, bn: 'n বছর পরের অনুপাত',
    gen() {
      const [p, q] = coprime(1, 9), k = ri(2, 9), n = ri(2, 12), S = (p + q) * k, A = p * k, B = q * k;
      return mkS({
        en: `The present ages of A and B are in the ratio ${p} : ${q} and the sum of their ages is ${S} years. What will be the ratio of their ages after ${n} years?`,
        bn: `A ও B-এর বর্তমান বয়সের অনুপাত ${p} : ${q} এবং বয়সের যোগফল ${S} বছর। ${n} বছর পর তাদের বয়সের অনুপাত কত হবে?`,
        ans: rt(A + n, B + n), wrong: [rt(p + n, q + n), rt(p, q), rt(B + n, A + n), rt(A + 2 * n, B + 2 * n), rt(A + n, B)],
        steps: [`1 ভাগ = ${S} ÷ ${p + q} = ${k}`, `এখন A = ${A}, B = ${B}`, `${n} বছর পর A = ${A + n}, B = ${B + n}`, `অনুপাত = ${A + n} : ${B + n} = ${rt(A + n, B + n)}`],
        trick: 'অনুপাতের সংখ্যার (3 : 5) সাথে সরাসরি বছর যোগ করা যায় না — আগে আসল বয়স বের করো।',
        explain: EX({
          g: `A : B = ${p} : ${q} (এখন), দুজনের বয়সের যোগফল ${S} বছর।`,
          t: `${n} বছর পরে A ও B-এর বয়সের অনুপাত।`,
          r: `অনুপাতের ${p} আর ${q} আসল বয়স নয়, শুধু ভাগের সংখ্যা। ${n} বছর পরে আসল বয়স ${n} করে বাড়ে। তাই আগে 1 ভাগ = S ÷ (p + q) দিয়ে আসল বয়স বের করি, তারপর দুজনের বয়সে ${n} যোগ করে নতুন অনুপাত বানাই।`,
          s: [`মোট ভাগ = ${p} + ${q} = ${p + q}; 1 ভাগ = ${S} ÷ ${p + q} = ${k} বছর।`, `A = ${p} × ${k} = ${A} বছর, B = ${q} × ${k} = ${B} বছর।`, `${n} বছর পরে A = ${A} + ${n} = ${A + n}, B = ${B} + ${n} = ${B + n}।`, gcd(A + n, B + n) > 1 ? `অনুপাত = ${A + n} : ${B + n}; দুটোকেই GCD ${gcd(A + n, B + n)} দিয়ে ভাগ করে = ${rt(A + n, B + n)}।` : `অনুপাত = ${A + n} : ${B + n}; এদের কোনো common factor নেই, তাই এটাই সরলতম রূপ।`],
          a: rt(A + n, B + n),
          c: `${rt(A + n, B + n)}-এর দুই পদকে ${gcd(A + n, B + n)} দিয়ে গুণ করলে ${A + n} : ${B + n} ফিরে আসে, আর ${A + n} − ${n} = ${A}, ${B + n} − ${n} = ${B} ✓`,
          m: `অনুপাতের সংখ্যাতেই ${n} যোগ করে ${p + n} : ${q + n} লেখা — ভুল, কারণ ${p} বছর বা ${q} বছর কারো বয়স নয়।`,
        }),
      });
    },
  },
  {
    id: 'self', lvl: 1, bn: 'নিজের আগের ও পরের বয়স',
    gen() {
      let x, k, m, n;
      do { x = ri(10, 50); k = pick([2, 3]); m = ri(2, 12); n = k * (x - m) - x; } while (x - m < 2 || n < 2 || n > 40);
      return mk({
        en: `${n} years hence, a man's age will be ${k === 2 ? 'twice' : 'three times'} his age ${m} years ago. Find his present age.`,
        bn: `${n} বছর পর একজন লোকের বয়স হবে ${m} বছর আগের বয়সের ${k} গুণ। তার বর্তমান বয়স কত?`,
        ans: x, unit: ' yrs', wrong: [(n + m) / (k - 1), (n + k * m) / k, x + n, x - m],
        steps: ['ধরি বর্তমান বয়স x', `x + ${n} = ${k}(x − ${m})`, `x + ${n} = ${k}x − ${k * m}`, `${k}x − x = ${n} + ${k * m}${k > 2 ? ` → ${k - 1}x = ${n + k * m}` : ""}`, `x = ${x} বছর`],
        trick: 'উত্তর বসিয়ে মিলিয়ে নাও: (উত্তর + পরের বছর) = গুণ × (উত্তর − আগের বছর)।',
        explain: EX({
          g: `${n} বছর পরের বয়স = ${m} বছর আগের বয়সের ${k} গুণ।`,
          t: 'লোকটির বর্তমান বয়স।',
          r: `সব কিছু বর্তমান বয়স x দিয়ে লিখি: ${n} বছর পরে বয়স x + ${n}, ${m} বছর আগে বয়স x − ${m}। "${k} গুণ" কথাটাকে সমীকরণে লিখি: x + ${n} = ${k}(x − ${m})। General formula: x = (n + k·m)/(k − 1)।`,
          s: [`সমীকরণ: x + ${n} = ${k}(x − ${m})।`, `ডানদিকের bracket খুলি, ভেতরের দুটো পদকেই ${k} দিয়ে গুণ: ${k}x − ${k} × ${m} = ${k}x − ${k * m}।`, `x-গুলো এক দিকে, সংখ্যা অন্য দিকে: ${k}x − x = ${n} + ${k * m} → ${cx(k - 1)}x = ${n + k * m}।`, `x = ${n + k * m} ÷ ${k - 1} = ${x}।`],
          a: YR(x),
          c: `${m} বছর আগে ${x} − ${m} = ${x - m}, ${n} বছর পরে ${x} + ${n} = ${x + n}; ${k} × ${x - m} = ${k * (x - m)} ✓`,
          m: `bracket খোলার সময় শুধু x-কে ${k} দিয়ে গুণ করে ${m}-কে না করা, অথবা ${n} বছর পরের বয়স ${x + n} উত্তর লেখা।`,
        }),
      });
    },
  },
  {
    id: 'after', lvl: 2, bn: 'এখনকার ও পরের অনুপাত',
    gen() {
      let p, q, k, n, c, d;
      do { [p, q] = coprime(1, 9); k = ri(2, 10); n = ri(3, 15); [c, d] = red(p * k + n, q * k + n); } while (Math.max(c, d) > 15);
      const [X, Y] = pick(NM), first = Math.random() < 0.5;
      const L = d * p, R = c * q, ans = (first ? p : q) * k;
      return mk({
        en: `The ratio of the present ages of ${X} and ${Y} is ${p} : ${q}. After ${n} years, the ratio will become ${c} : ${d}. Find the present age of ${first ? X : Y}.`,
        bn: `${NMB[X]} ও ${NMB[Y]}-এর বর্তমান বয়সের অনুপাত ${p} : ${q}। ${n} বছর পর অনুপাত হবে ${c} : ${d}। ${NMB[first ? X : Y]}-এর বর্তমান বয়স কত?`,
        ans, unit: ' yrs', wrong: [(first ? q : p) * k, ans + n, Math.abs(ans - n)],
        steps: [
          `বর্তমান বয়স ${p}x ও ${q}x`,
          `(${p}x + ${n}) : (${q}x + ${n}) = ${c} : ${d}`,
          `${d}(${p}x + ${n}) = ${c}(${q}x + ${n}) → ${L}x + ${d * n} = ${R}x + ${c * n}`,
          `${cx(Math.abs(L - R))}x = ${Math.abs(c * n - d * n)} → x = ${k}`,
          `${NMB[first ? X : Y]}-এর বয়স = ${first ? p : q} × ${k} = ${ans} বছর`,
        ],
        trick: `শর্টকাট: অনুপাতের পার্থক্য সমান করো। এখন ${p} : ${q}, পরে ${c} : ${d}; বয়সের পার্থক্য বদলায় না।`,
        explain: EX({
          g: `এখন ${NMB[X]} : ${NMB[Y]} = ${p} : ${q}; ${n} বছর পরে অনুপাত হবে ${c} : ${d}।`,
          t: `${NMB[first ? X : Y]}-এর বর্তমান বয়স।`,
          r: `বর্তমান বয়স ${p}x ও ${q}x ধরি (x = 1 ভাগ)। ${n} বছর পরে দুজনেরই বয়স ${n} বাড়বে, তাই তখন (${p}x + ${n}) ও (${q}x + ${n})। দুটো ভগ্নাংশ সমান হলে আড়গুণ (cross multiply) করা যায়: (px + n)/(qx + n) = c/d → d(px + n) = c(qx + n)।`,
          s: [`(${p}x + ${n}) / (${q}x + ${n}) = ${c} / ${d}।`, `আড়গুণ: ${d}(${p}x + ${n}) = ${c}(${q}x + ${n})।`, `bracket খুলি: ${L}x + ${d * n} = ${R}x + ${c * n}।`, `x-গুলো এক দিকে, সংখ্যা অন্য দিকে: ${cx(Math.abs(L - R))}x = ${Math.abs(c * n - d * n)}।`, `x = ${Math.abs(c * n - d * n)} ÷ ${Math.abs(L - R)} = ${k}।`, `${NMB[first ? X : Y]}-এর বয়স = ${first ? p : q} × ${k} = ${ans} বছর।`],
          a: YR(ans),
          c: `এখন ${p * k} ও ${q * k}; ${n} বছর পরে ${p * k + n} : ${q * k + n} = ${rt(p * k + n, q * k + n)} ✓ (প্রশ্নের ${c} : ${d})`,
          m: `অন্যজনের বয়স ${(first ? q : p) * k} দাগানো, বা ${n} বছর পরের বয়স ${ans + n} লেখা — প্রশ্ন বর্তমান বয়স চাইছে।`,
          q: `অপশনটা বসাও: অপশন ÷ ${first ? p : q} = x, তারপর দুজনের বয়সে ${n} যোগ করে অনুপাত ${c} : ${d} হয় কিনা দেখো।`,
        }),
      });
    },
  },
  {
    id: 'ago', lvl: 2, bn: 'আগের ও এখনকার অনুপাত',
    gen() {
      let p, q, k, n;
      let c, d;
      do { [p, q] = coprime(1, 9); k = ri(2, 10); n = ri(2, 12); [c, d] = red(p * k - n, q * k - n); } while (Math.min(p, q) * k - n < 2 || Math.max(c, d) > 15);
      const T = (p + q) * k, L = d * p, R = c * q;
      return mk({
        en: `${n} years ago, the ratio of the ages of A and B was ${c} : ${d}. The ratio of their present ages is ${p} : ${q}. Find the sum of their present ages.`,
        bn: `${n} বছর আগে A ও B-এর বয়সের অনুপাত ছিল ${c} : ${d}। এখন তাদের বয়সের অনুপাত ${p} : ${q}। তাদের বর্তমান বয়সের যোগফল কত?`,
        ans: T, unit: ' yrs', wrong: [T - 2 * n, T + 2 * n, T - n],
        steps: [
          `বর্তমান বয়স ${p}x ও ${q}x`,
          `(${p}x − ${n}) : (${q}x − ${n}) = ${c} : ${d}`,
          `${d}(${p}x − ${n}) = ${c}(${q}x − ${n}) → ${L}x − ${d * n} = ${R}x − ${c * n}`,
          `${cx(Math.abs(L - R))}x = ${Math.abs(d * n - c * n)} → x = ${k}`,
          `বয়স ${p * k} ও ${q * k}; যোগফল = ${T} বছর`,
        ],
        trick: 'যোগফল চাইলে শেষে দুজনের বর্তমান বয়স যোগ করো — n বছর আগের বয়স যোগ করে ফেলা সাধারণ ভুল।',
        explain: EX({
          g: `${n} বছর আগে A : B = ${c} : ${d}; এখন A : B = ${p} : ${q}।`,
          t: 'A ও B-এর বর্তমান বয়সের যোগফল।',
          r: `বর্তমান বয়স ${p}x ও ${q}x ধরি। ${n} বছর আগে দুজনেই ${n} বছর ছোট ছিল: (${p}x − ${n}) ও (${q}x − ${n})। তখনকার অনুপাত দেওয়া, তাই আড়গুণ: d(px − n) = c(qx − n)।`,
          s: [`(${p}x − ${n}) / (${q}x − ${n}) = ${c} / ${d}।`, `আড়গুণ: ${d}(${p}x − ${n}) = ${c}(${q}x − ${n})।`, `bracket খুলি: ${L}x − ${d * n} = ${R}x − ${c * n}।`, `x এক দিকে, সংখ্যা অন্য দিকে: ${cx(Math.abs(L - R))}x = ${Math.abs(d * n - c * n)} → x = ${k}।`, `বর্তমান বয়স: A = ${p} × ${k} = ${p * k}, B = ${q} × ${k} = ${q * k}।`, `যোগফল = ${p * k} + ${q * k} = ${T} বছর।`],
          a: YR(T),
          c: `${n} বছর আগে ${p * k - n} : ${q * k - n} = ${rt(p * k - n, q * k - n)} ✓`,
          m: `${n} বছর আগের বয়স যোগ করে ${T - 2 * n} লেখা — প্রশ্ন বর্তমান যোগফল চাইছে।`,
        }),
      });
    },
  },
  {
    id: 'times', lvl: 2, bn: 'বাবা-ছেলে: গুণ থেকে বয়স',
    gen() {
      let s, m, p, n;
      do { s = ri(4, 20); m = pick([3, 4, 5]); p = ri(2, m - 1); n = (s * (m - p)) / (p - 1); } while (!Number.isInteger(n) || n < 2 || n > 25 || m * s > 65 || m * s < 24);
      const father = Math.random() < 0.6, ans = father ? m * s : s, [P, C] = pick([['father', 'son'], ['mother', 'daughter'], ['father', 'daughter'], ['mother', 'son']]);
      return mk({
        en: `A ${P} is ${m} times as old as ${P === 'mother' ? 'her' : 'his'} ${C}. After ${n} years, the ${P} will be ${p} times as old as the ${C}. Find the present age of the ${father ? P : C}.`,
        bn: `${gen(BN[P])} বয়স ${gen(BN[C])} বয়সের ${m} গুণ। ${n} বছর পর ${gen(BN[P])} বয়স ${gen(BN[C])} বয়সের ${p} গুণ হবে। ${gen(BN[father ? P : C])} বর্তমান বয়স কত?`,
        ans, unit: ' yrs', wrong: [father ? s : m * s, father ? m * s + n : s + n, father ? p * s : m * n],
        steps: [`${gen(BN[C])} বয়স x, ${gen(BN[P])} বয়স ${m}x`, `${m}x + ${n} = ${p}(x + ${n})`, `${m}x + ${n} = ${p}x + ${p * n} → ${cx(m - p)}x = ${(p - 1) * n}`, `x = ${s}`, father ? `${gen(BN[P])} বয়স = ${m} × ${s} = ${m * s} বছর` : `${gen(BN[C])} বয়স = ${s} বছর`],
        trick: `সূত্র: ছেলের বয়স = n(p − 1)/(m − p) = ${n} × ${p - 1}/${m - p} = ${s}।`,
        explain: EX({
          g: `এখন ${BN[P]} = ${m} × ${BN[C]}; ${n} বছর পরে ${BN[P]} = ${p} × ${BN[C]}।`,
          t: `${gen(BN[father ? P : C])} বর্তমান বয়স।`,
          r: `${gen(BN[C])} বর্তমান বয়স x ধরলে ${gen(BN[P])} বয়স ${m}x। ${n} বছর পরে দুজনেরই বয়স ${n} বাড়ে: ${m}x + ${n} ও x + ${n}। তখন ${p} গুণ, তাই ${m}x + ${n} = ${p}(x + ${n})। এটা থেকে general formula: child = n(p − 1)/(m − p)।`,
          s: [`সমীকরণ: ${m}x + ${n} = ${p}(x + ${n})।`, `ডানদিক খুলি: ${p}x + ${p} × ${n} = ${p}x + ${p * n}।`, `x এক দিকে: ${m}x − ${p}x = ${p * n} − ${n} → ${cx(m - p)}x = ${(p - 1) * n}।`, `x = ${(p - 1) * n} ÷ ${m - p} = ${s}, মানে ${BN[C]} এখন ${s} বছর।`, father ? `${BN[P]} = ${m} × ${s} = ${m * s} বছর।` : `প্রশ্ন ${gen(BN[C])} বয়স চাইছে, তাই ${s} বছর।`],
          a: YR(ans),
          c: `এখন ${m * s} = ${m} × ${s} ✓; ${n} বছর পরে ${m * s + n} ও ${s + n}, ${p} × ${s + n} = ${p * (s + n)} ✓`,
          m: `শুধু ${BN[P]}-র বয়সে ${n} যোগ করে ${BN[C]}-র বয়সে না করা, অথবা ${n} বছর পরের বয়স ${father ? m * s + n : s + n} দাগানো।`,
        }),
      });
    },
  },
  {
    id: 'linear', lvl: 2, bn: 'দুই শর্তের সমীকরণ',
    gen() {
      let S, a, b, n, c, e;
      do { S = ri(5, 20); a = pick([3, 4]); b = ri(2, 9); n = ri(2, 10); c = ri(2, a - 1); e = a * S + b + n - c * (S + n); } while (e < 2 || e > 20 || a * S + b > 75);
      const F = a * S + b, rhs = c * n + e - b - n;
      return mk({
        en: `A father's present age is ${b} years more than ${a} times his son's age. ${n} years hence, the father's age will be ${e} years more than ${c} times the son's age. Find the father's present age.`,
        bn: `বাবার বর্তমান বয়স ছেলের বয়সের ${a} গুণের চেয়ে ${b} বছর বেশি। ${n} বছর পর বাবার বয়স ছেলের বয়সের ${c} গুণের চেয়ে ${e} বছর বেশি হবে। বাবার বর্তমান বয়স কত?`,
        ans: F, unit: ' yrs', wrong: [S, F + n, a * S],
        steps: [`ছেলের বয়স x, বাবার বয়স ${a}x + ${b}`, `${n} বছর পর: (${a}x + ${b}) + ${n} = ${c}(x + ${n}) + ${e}`, `${a}x + ${b + n} = ${c}x + ${c * n + e}`, `${cx(a - c)}x = ${rhs} → x = ${S}`, `বাবার বয়স = ${a} × ${S} + ${b} = ${F} বছর`],
        trick: 'n বছর পর ছেলে ও বাবা — দুজনের বয়সেই n যোগ করতে হয়।',
        explain: EX({
          g: `এখন বাবা = ${a} × ছেলে + ${b}; ${n} বছর পরে বাবা = ${c} × ছেলে + ${e}।`,
          t: 'বাবার বর্তমান বয়স।',
          r: `ছেলের বর্তমান বয়স x ধরলে বাবা ${a}x + ${b}। ${n} বছর পরে দুজনেরই ${n} বাড়ে: বাবা ${a}x + ${b} + ${n}, ছেলে x + ${n}। দ্বিতীয় শর্তটা সমীকরণে লিখলেই x পাওয়া যায়।`,
          s: [`সমীকরণ: (${a}x + ${b}) + ${n} = ${c}(x + ${n}) + ${e}।`, `বাঁদিক: ${a}x + ${b + n}; ডানদিক: ${c}x + ${c * n} + ${e} = ${c}x + ${c * n + e}।`, `x এক দিকে: ${a}x − ${c}x = ${c * n + e} − ${b + n} → ${cx(a - c)}x = ${rhs}।`, `x = ${rhs} ÷ ${a - c} = ${S}, মানে ছেলে এখন ${S} বছর।`, `বাবা = ${a} × ${S} + ${b} = ${a * S} + ${b} = ${F} বছর।`],
          a: YR(F),
          c: `${n} বছর পরে বাবা ${F + n}, ছেলে ${S + n}; ${c} × ${S + n} + ${e} = ${c * (S + n) + e} ✓`,
          m: `x = ${S} পেয়েই উত্তর লিখে ফেলা — ওটা ছেলের বয়স; অথবা ${n} বছর পরের বয়স ${F + n} দাগানো।`,
        }),
      });
    },
  },
  {
    id: 'three', lvl: 3, bn: 'তিনজনের বয়স',
    gen() {
      const c = ri(3, 15), m = pick([2, 3]), d = ri(1, 6), B = m * c, A = B + d, T = A + B + c;
      return mk({
        en: `A is ${d} years older than B, who is ${m === 2 ? 'twice' : 'three times'} as old as C. If the total of the ages of A, B and C is ${T} years, how old is B?`,
        bn: `A, B-এর চেয়ে ${d} বছরের বড়, আর B-এর বয়স C-এর ${m} গুণ। A, B ও C-এর বয়সের মোট যোগফল ${T} বছর হলে B-এর বয়স কত?`,
        ans: B, unit: ' yrs', wrong: [c, A, Math.round(T / 3)],
        steps: [`C = x, B = ${m}x, A = ${m}x + ${d}`, `x + ${m}x + ${m}x + ${d} = ${T}`, `${2 * m + 1}x = ${T - d} → x = ${c}`, `B = ${m} × ${c} = ${B} বছর`],
        trick: 'যার সাথে সবার তুলনা হয়েছে (এখানে C), তাকেই x ধরো।',
        explain: EX({
          g: `A = B + ${d}, B = ${m} × C, আর A + B + C = ${T} বছর।`,
          t: 'B-এর বয়স।',
          r: `তিনজনকে একটাই অজানা দিয়ে লিখতে হবে। শৃঙ্খলের শেষে আছে C (B-কে C দিয়ে, A-কে B দিয়ে বলা হয়েছে), তাই C = x ধরলে সবাইকে x দিয়ে লেখা যায়, তারপর যোগফলের সমীকরণ।`,
          s: [`C = x; B = ${m}x (C-র ${m} গুণ); A = B + ${d} = ${m}x + ${d}।`, `যোগ: x + ${m}x + (${m}x + ${d}) = ${T} → ${2 * m + 1}x + ${d} = ${T}।`, `${2 * m + 1}x = ${T} − ${d} = ${T - d}।`, `x = ${T - d} ÷ ${2 * m + 1} = ${c}, মানে C = ${c}।`, `B = ${m} × ${c} = ${B} বছর।`],
          a: YR(B),
          c: `C = ${c}, B = ${B}, A = ${A}; ${A} + ${B} + ${c} = ${T} ✓`,
          m: `x-কেই (C-র বয়স ${c}) উত্তর লেখা, বা ${T} ÷ 3 করা — তিনজনের বয়স সমান নয়, তাই সোজা 3 দিয়ে ভাগ চলে না।`,
        }),
      });
    },
  },
  {
    id: 'marriage', lvl: 3, bn: 'বিয়ের সময় গড় ও সন্তানের বয়স',
    gen() {
      let a, m, c, b;
      do { a = ri(20, 30); m = ri(3, 10); c = ri(1, m - 1); b = (2 * a + 2 * m + c) / 3; } while (!Number.isInteger(b));
      return mk({
        en: `The average age of a husband and wife was ${a} years when they were married ${m} years ago. The average age of the husband, the wife and their child is ${b} years now. Find the present age of the child.`,
        bn: `${m} বছর আগে বিয়ের সময় স্বামী-স্ত্রীর গড় বয়স ছিল ${a} বছর। এখন স্বামী, স্ত্রী ও তাদের সন্তানের গড় বয়স ${b} বছর। সন্তানের বর্তমান বয়স কত?`,
        ans: c, unit: ' yrs', wrong: [3 * b - 2 * a, b - a, m, 3 * b - 2 * a - m],
        steps: [`বিয়ের সময় দুজনের মোট বয়স = 2 × ${a} = ${2 * a}`, `${m} বছরে দুজনের মোট বয়স বাড়ে 2 × ${m} = ${2 * m} → এখন ${2 * a + 2 * m}`, `এখন তিনজনের মোট = 3 × ${b} = ${3 * b}`, `সন্তানের বয়স = ${3 * b} − ${2 * a + 2 * m} = ${c} বছর`],
        trick: 'প্রতি বছর মোট বয়স বাড়ে সদস্য-সংখ্যার সমান। দুজনের জন্য m বছরে 2m।',
        explain: EX({
          g: `${m} বছর আগে বিয়ের সময় স্বামী-স্ত্রীর গড় বয়স ${a}; এখন স্বামী, স্ত্রী ও সন্তান — তিনজনের গড় ${b}।`,
          t: 'সন্তানের বর্তমান বয়স।',
          r: `গড় থেকে কারো বয়স সরাসরি পাওয়া যায় না, আগে মোট বানাতে হয়: Total = Average × number of persons। আর সময় গেলে প্রত্যেকের বয়স সেই কয় বছর বাড়ে, তাই দুজনের মোট বাড়ে 2 × (বছর)।`,
          s: [`বিয়ের সময় দুজনের মোট বয়স = 2 × ${a} = ${2 * a}।`, `${m} বছরে স্বামী ${m} বছর, স্ত্রী ${m} বছর বড় হয়েছেন → মোট বাড়ল 2 × ${m} = ${2 * m}; আজ দুজনের মোট = ${2 * a} + ${2 * m} = ${2 * a + 2 * m}।`, `আজ তিনজনের মোট = 3 × ${b} = ${3 * b}।`, `সন্তানের বয়স = তিনজনের মোট − দুজনের মোট = ${3 * b} − ${2 * a + 2 * m} = ${c} বছর।`],
          a: YR(c),
          c: `(${2 * a + 2 * m} + ${c}) ÷ 3 = ${3 * b} ÷ 3 = ${b} ✓; আর ${c} < ${m}, মানে সন্তান বিয়ের পরেই জন্মেছে ✓`,
          m: `স্বামী-স্ত্রীর মোট বয়স ${m} বছরে বাড়াতে ভুলে ${3 * b} − ${2 * a} = ${3 * b - 2 * a} লেখা।`,
        }),
      });
    },
  },
  {
    id: 'youngest', lvl: 3, bn: 'কনিষ্ঠের জন্মের সময় গড় বয়স',
    gen() {
      const N = ri(4, 7), y = ri(2, 10), t = ri(3, 6), A = y + (N - 1) * t, ans = N * t;
      return mk({
        en: `The average age of a family of ${N} members is ${A} years. If the age of the youngest member is ${y} years, what was the average age of the family at the time of the birth of the youngest member?`,
        bn: `${N} সদস্যের একটি পরিবারের গড় বয়স ${A} বছর। কনিষ্ঠ সদস্যের বয়স ${y} বছর হলে, তার জন্মের সময় পরিবারের গড় বয়স কত ছিল?`,
        ans, unit: ' yrs', wrong: [A - y, (N * A - y) / (N - 1), (N * A - N * y) / N],
        steps: [`এখন মোট বয়স = ${N} × ${A} = ${N * A}`, `${y} বছর আগে বাকি ${N - 1} জনের প্রত্যেকে ${y} বছর ছোট ছিল, কনিষ্ঠ তখন জন্মায়নি`, `তখন মোট = ${N * A} − ${y} (কনিষ্ঠ) − ${N - 1} × ${y} = ${N * A - N * y}`, `গড় = ${N * A - N * y} ÷ ${N - 1} = ${ans} বছর`],
        trick: `সূত্র: N(গড় − কনিষ্ঠের বয়স)/(N − 1) = ${N} × ${A - y}/${N - 1}। শুধু গড় থেকে ${y} বিয়োগ করা ভুল — তখন সদস্য ${N - 1} জন ছিল।`,
        explain: EX({
          g: `পরিবারে ${N} জন, এখন গড় বয়স ${A}; কনিষ্ঠের বয়স ${y}।`,
          t: `${y} বছর আগে (কনিষ্ঠের জন্মের মুহূর্তে) পরিবারের গড় বয়স।`,
          r: `Total = Average × N। কনিষ্ঠের জন্ম হয়েছে ${y} বছর আগে, তাই তখন বাকি ${N - 1} জনের প্রত্যেকে ${y} বছর ছোট ছিল, আর কনিষ্ঠ নিজে তখন ছিলই না (বয়স 0, সদস্যও নয়)। Formula: Average then = N(A − y)/(N − 1)।`,
          s: [`এখন মোট বয়স = ${N} × ${A} = ${N * A}।`, `এই মোট থেকে কনিষ্ঠের নিজের ${y} বছর বাদ: ${N * A} − ${y} = ${N * A - y} (বাকি ${N - 1} জনের এখনকার মোট)।`, `${y} বছর আগে ওই ${N - 1} জনের প্রত্যেকে ${y} ছোট: ${N - 1} × ${y} = ${(N - 1) * y} বাদ → ${N * A - y} − ${(N - 1) * y} = ${N * A - N * y}।`, `তখন সদস্য ${N - 1} জন, তাই গড় = ${N * A - N * y} ÷ ${N - 1} = ${ans} বছর।`],
          a: YR(ans),
          c: `সূত্রে: ${N} × (${A} − ${y}) ÷ ${N - 1} = ${N} × ${A - y} ÷ ${N - 1} = ${ans} ✓`,
          m: `গড় থেকে সোজা ${y} বিয়োগ করে ${A - y} লেখা — তখন সদস্য ${N - 1} জন ছিল, তাই ${N - 1} দিয়ে ভাগ করতে হয়।`,
        }),
      });
    },
  },
  {
    id: 'when', lvl: 1, bn: 'কত বছর আগে/পরে k গুণ',
    gen() {
      for (;;) {
        const k = pick([2, 3, 4]), s = ri(3, 20), n = ri(2, 15), fut = Math.random() < 0.5;
        if (fut && s - n < 1) continue;
        const B = fut ? s - n : s + n, A = fut ? k * s - n : k * s + n;
        if (A > 90 || A === B) continue;
        const fam = Math.random() < 0.5, [X, Y] = fam ? ['the father', 'the son'] : pick(NM), [XB, YB] = fam ? ['বাবা', 'ছেলে'] : [NMB[X], NMB[Y]];
        const kk = k === 2 ? 'twice' : k === 3 ? 'three times' : 'four times';
        return mk({
          en: fam ? `The present age of a father is ${A} years and that of his son is ${B} years. ${fut ? `After how many years will the father be ${kk} as old as the son?` : `How many years ago was the father ${kk} as old as the son?`}`
            : `${X} is ${A} years old and ${Y} is ${B} years old. ${fut ? `After how many years will ${X} be ${kk} as old as ${Y}?` : `How many years ago was ${X} ${kk} as old as ${Y}?`}`,
          bn: `${gen(XB)} বর্তমান বয়স ${A} বছর এবং ${gen(YB)} ${B} বছর। ${fut ? `কত বছর পরে ${gen(XB)} বয়স ${gen(YB)} ${k} গুণ হবে?` : `কত বছর আগে ${gen(XB)} বয়স ${gen(YB)} ${k} গুণ ছিল?`}`,
          ans: n, unit: ' yrs', wrong: [Math.abs(A - k * B), Math.round((A - B) / k), n + k, Math.abs(n - k)],
          steps: [`ধরি ${fut ? 'n বছর পরে' : 'n বছর আগে'}: ${fut ? `${A} + n = ${k}(${B} + n)` : `${A} − n = ${k}(${B} − n)`}`, fut ? `${A} + n = ${k * B} + ${k}n → ${cx(k - 1)}n = ${A - k * B}` : `${A} − n = ${k * B} − ${k}n → ${cx(k - 1)}n = ${k * B - A}`, `n = ${n} বছর`, `চেক: ${fut ? `${A + n} = ${k} × ${B + n}` : `${A - n} = ${k} × ${B - n}`} ✓ → উত্তর ${n} বছর`],
          trick: `অপশন বসাও: ${fut ? 'দুজনের বয়সে যোগ' : 'দুজনের বয়স থেকে বিয়োগ'} করে দেখো ${k} গুণ হয় কিনা। শুধু একজনের বয়স বদলানো ভুল।`,
          explain: EX({
            g: `${gen(XB)} বয়স ${A} বছর, ${gen(YB)} বয়স ${B} বছর।`,
            t: `কত বছর ${fut ? 'পরে' : 'আগে'} ${gen(XB)} বয়স ${gen(YB)} ${k} গুণ ${fut ? 'হবে' : 'ছিল'}।`,
            r: `অজানা বছর n ধরি। ${fut ? `n বছর পরে দুজনেরই বয়স n বাড়বে: ${A} + n ও ${B} + n` : `n বছর আগে দুজনেই n বছর ছোট ছিল: ${A} − n ও ${B} − n`}। "${k} গুণ" লিখে সমীকরণ বানাই। Formula: ${fut ? 'n = (A − kB)/(k − 1)' : 'n = (kB − A)/(k − 1)'}।`,
            s: fut
              ? [`সমীকরণ: ${A} + n = ${k}(${B} + n)।`, `ডানদিক খুলি: ${k} × ${B} + ${k}n = ${k * B} + ${k}n।`, `n এক দিকে: ${A} − ${k * B} = ${k}n − n → ${cx(k - 1)}n = ${A - k * B}।`, `n = ${A - k * B} ÷ ${k - 1} = ${n}।`]
              : [`সমীকরণ: ${A} − n = ${k}(${B} − n)।`, `ডানদিক খুলি: ${k * B} − ${k}n।`, `n এক দিকে: ${k}n − n = ${k * B} − ${A} → ${cx(k - 1)}n = ${k * B - A}।`, `n = ${k * B - A} ÷ ${k - 1} = ${n}।`],
            a: YR(n),
            c: fut ? `${n} বছর পরে ${A + n} ও ${B + n}; ${k} × ${B + n} = ${k * (B + n)} ✓` : `${n} বছর আগে ${A - n} ও ${B - n}; ${k} × ${B - n} = ${k * (B - n)} ✓`,
            m: `শুধু ${gen(XB)} বয়স বদলে ${gen(YB)} বয়স না বদলানো (তাতে ${Math.abs(A - k * B)} আসে) — সময় দুজনের জন্যই সমান যায়।`,
          }),
        });
      }
    },
  },
  {
    id: 'born', lvl: 1, bn: 'জন্মের সময় বাবা/মায়ের বয়স',
    gen() {
      if (Math.random() < 0.5) {
        let k, s, d;
        do { k = ri(2, 5); s = ri(4, 25); d = (k - 1) * s; } while (d < 18 || d > 42);
        const askF = Math.random() < 0.5, mom = Math.random() < 0.5, P = mom ? 'mother' : 'father', PB = mom ? 'মা' : 'বাবা', C = mom ? 'daughter' : 'son', CB = mom ? 'মেয়ে' : 'ছেলে', ans = askF ? k * s : s;
        return mk({
          en: `A ${P} was ${d} years old when ${mom ? 'her' : 'his'} ${C} was born. Now the ${P} is ${k} times as old as the ${C}. Find the present age of the ${askF ? P : C}.`,
          bn: `${gen(CB)} জন্মের সময় ${gen(PB)} বয়স ছিল ${d} বছর। এখন ${gen(PB)} বয়স ${gen(CB)} বয়সের ${k} গুণ। ${gen(askF ? PB : CB)} বর্তমান বয়স কত?`,
          ans, unit: ' yrs', wrong: askF ? [d + k, d * k, s, d + s + k] : [d / k, k * s, s + k],
          steps: [`পার্থক্য সবসময় ${d} বছর`, `${CB} = x, ${PB} = ${k}x → ${k}x − x = ${d}`, `${cx(k - 1)}x = ${d} → x = ${s}`, askF ? `${PB} = ${k} × ${s} = ${k * s} বছর` : `${CB} = ${s} বছর`],
          trick: `জন্মের সময়ের বয়সই চিরকালের পার্থক্য: সন্তান = পার্থক্য ÷ (k − 1) = ${d} ÷ ${k - 1}।`,
          explain: EX({
            g: `${gen(CB)} জন্মের সময় ${gen(PB)} বয়স ${d} বছর; এখন ${PB} = ${k} × ${CB}।`,
            t: `${gen(askF ? PB : CB)} বর্তমান বয়স।`,
            r: `সন্তানের জন্মের দিনে সন্তানের বয়স 0 আর ${gen(PB)} ${d}, তাই দুজনের বয়সের পার্থক্য ${d}। দুজনেই প্রতি বছর 1 করে বড় হয়, তাই এই পার্থক্য চিরকাল ${d} থাকে। এখন ${CB} = x হলে ${PB} = ${k}x, পার্থক্য ${k}x − x = (k − 1)x। Formula: child = difference ÷ (k − 1)।`,
            s: [`পার্থক্য = ${d} বছর (জন্মের সময়ের বয়স)।`, `${CB} = x, ${PB} = ${k}x → ${k}x − x = ${d}।`, `${cx(k - 1)}x = ${d} → x = ${d} ÷ ${k - 1} = ${s}।`, askF ? `${PB} = ${k} × ${s} = ${k * s} বছর।` : `প্রশ্ন ${gen(CB)} বয়স চাইছে: ${s} বছর।`],
            a: YR(ans),
            c: `${PB} ${k * s}, ${CB} ${s}; ${k * s} − ${s} = ${d} ✓ এবং ${k * s} = ${k} × ${s} ✓`,
            m: `${d} × ${k} = ${d * k} বা ${d} + ${k} লেখা — ${d} হলো দুজনের পার্থক্য, ${gen(PB)} এখনকার বয়স নয়।`,
          }),
        });
      }
      const d = ri(20, 35), x = ri(3, 25), n = Math.random() < 0.25 ? 0 : ri(2, 10), S = 2 * x + d + 2 * n, askC = Math.random() < 0.5, ans = askC ? x : x + d;
      return mk({
        en: `A mother was ${d} years old when her son was born. The sum of their ages ${n ? `${n} years hence` : 'now'} ${n ? 'will be' : 'is'} ${S} years. Find the present age of the ${askC ? 'son' : 'mother'}.`,
        bn: `ছেলের জন্মের সময় মায়ের বয়স ছিল ${d} বছর। ${n ? `${n} বছর পরে` : 'এখন'} তাদের বয়সের যোগফল ${S} বছর${n ? ' হবে' : ''}। ${askC ? 'ছেলের' : 'মায়ের'} বর্তমান বয়স কত?`,
        ans, unit: ' yrs', wrong: askC ? [(S - d) / 2, x + n, (S - 2 * n) / 2] : [(S + d) / 2, x + d + n, (S - 2 * n) / 2],
        steps: [`ছেলে = x, মা = x + ${d}`, n ? `${n} বছর পরে: (x + ${n}) + (x + ${d} + ${n}) = ${S}` : `x + x + ${d} = ${S}`, `2x = ${S - d - 2 * n} → x = ${x}`, askC ? `ছেলে = ${x} বছর` : `মা = ${x} + ${d} = ${x + d} বছর`],
        trick: n ? `${n} বছর পরে দুজনেরই বয়স বাড়ে — যোগফল থেকে 2 × ${n} বাদ দিয়ে তারপর হিসাব।` : 'বড় = (যোগফল + পার্থক্য)/2।',
        explain: EX({
          g: `ছেলের জন্মের সময় মায়ের বয়স ${d} (মানে মা সবসময় ছেলের চেয়ে ${d} বছরের বড়); ${n ? `${n} বছর পরে` : 'এখন'} দুজনের বয়সের যোগফল ${S}।`,
          t: `${askC ? 'ছেলের' : 'মায়ের'} বর্তমান বয়স।`,
          r: `জন্মের সময়ের বয়সই চিরকালের পার্থক্য। ছেলে = x ধরলে মা = x + ${d}।${n ? ` ${n} বছর পরে দুজনেরই ${n} বাড়বে, তাই যোগফলে মোট 2 × ${n} = ${2 * n} বেশি থাকে।` : ''} তারপর Smaller = (S − D)/2 ধরনের হিসাব।`,
          s: [`ছেলে = x, মা = x + ${d}।`, n ? `${n} বছর পরে: (x + ${n}) + (x + ${d} + ${n}) = ${S} → 2x + ${d + 2 * n} = ${S}।` : `x + (x + ${d}) = ${S} → 2x + ${d} = ${S}।`, `2x = ${S} − ${d + 2 * n} = ${S - d - 2 * n}।`, `x = ${S - d - 2 * n} ÷ 2 = ${x}, মানে ছেলে এখন ${x} বছর।`, askC ? `প্রশ্ন ছেলের বয়স চাইছে: ${x} বছর।` : `মা = ${x} + ${d} = ${x + d} বছর।`],
          a: YR(ans),
          c: n ? `${n} বছর পরে ছেলে ${x + n}, মা ${x + d + n}; ${x + n} + ${x + d + n} = ${S} ✓` : `${x} + ${x + d} = ${S} ✓, পার্থক্য ${d} ✓`,
          m: n ? `${n} বছর পরে দুজনেরই বয়স বাড়ে, তাই যোগফল থেকে ${2 * n} বাদ দিতে হয়; সেটা না করে সরাসরি (${S} − ${d}) ÷ 2 লেখা ভুল।` : `পার্থক্য বাদ না দিয়েই ${S} ÷ 2 = ${f(S / 2)} লেখা।`,
        }),
      });
    },
  },
  {
    id: 'decade', lvl: 2, bn: 'এক দশক আগে ও পরে',
    gen() {
      for (;;) {
        const s = ri(12, 30), k = ri(3, 6), F = k * (s - 10) + 10;
        if (F > 85 || s - 10 < 1) continue;
        const ps = [];
        for (let p = 2; p < k; p++) { const n = (F - p * s) / (p - 1); if (Number.isInteger(n) && n >= 2 && n <= 25) ps.push([p, n]); }
        if (!ps.length) continue;
        const [p, n] = pick(ps), askF = Math.random() < 0.5, ans = askF ? F : s, w = Math.random() < 0.5;
        return mk({
          en: `${w ? 'A decade ago' : 'Ten years ago'}, a father was ${k} times as old as his son. ${n} years from now, he will be ${p} times as old as his son. Find the present age of the ${askF ? 'father' : 'son'}.`,
          bn: `${w ? 'এক দশক' : '10 বছর'} আগে বাবার বয়স ছিল ছেলের ${k} গুণ। ${n} বছর পরে বাবার বয়স হবে ছেলের ${p} গুণ। ${askF ? 'বাবার' : 'ছেলের'} বর্তমান বয়স কত?`,
          ans, unit: ' yrs', wrong: askF ? [k * s, F - 10, F + n] : [s - 10, s + n, (F - 10) / k],
          steps: ['ধরি ছেলের বর্তমান বয়স x', `10 বছর আগে: বাবা − 10 = ${k}(x − 10) → বাবা = ${k}x − ${10 * k - 10}`, `${n} বছর পরে: ${k}x − ${10 * k - 10} + ${n} = ${p}(x + ${n})`, `${cx(k - p)}x = ${p * n} + ${10 * k - 10} − ${n} = ${p * n + 10 * k - 10 - n} → x = ${s}`, askF ? `বাবা = ${k} × ${s} − ${10 * k - 10} = ${F} বছর` : `ছেলে = ${s} বছর`],
          trick: '"দশক" মানে 10 বছর। দুই শর্তেই বাবা ও ছেলে দুজনের বয়স বদলাও।',
          explain: EX({
            g: `10 বছর আগে বাবা = ${k} × ছেলে; ${n} বছর পরে বাবা = ${p} × ছেলে।`,
            t: `${askF ? 'বাবার' : 'ছেলের'} বর্তমান বয়স।`,
            r: `ছেলের বর্তমান বয়স x ধরি। প্রথম শর্ত থেকে বাবার বয়স x দিয়ে লিখি, তারপর সেটা দ্বিতীয় শর্তে বসাই — দুই সময়ের শর্তেই বাবা ও ছেলে দুজনের বয়স বদলাতে হবে ("দশক" = 10 বছর)।`,
            s: [`10 বছর আগে: বাবা − 10 = ${k}(x − 10) = ${k}x − ${10 * k} → বাবা = ${k}x − ${10 * k} + 10 = ${k}x − ${10 * k - 10}।`, `${n} বছর পরে: (${k}x − ${10 * k - 10}) + ${n} = ${p}(x + ${n}) = ${p}x + ${p * n}।`, `x এক দিকে: ${k}x − ${p}x = ${p * n} + ${10 * k - 10} − ${n} → ${cx(k - p)}x = ${p * n + 10 * k - 10 - n}।`, `x = ${p * n + 10 * k - 10 - n} ÷ ${k - p} = ${s}, মানে ছেলে এখন ${s} বছর।`, askF ? `বাবা = ${k} × ${s} − ${10 * k - 10} = ${k * s} − ${10 * k - 10} = ${F} বছর।` : `প্রশ্ন ছেলের বয়স চাইছে: ${s} বছর।`],
            a: YR(ans),
            c: `10 বছর আগে ${F - 10} ও ${s - 10}: ${k} × ${s - 10} = ${k * (s - 10)} ✓; ${n} বছর পরে ${F + n} ও ${s + n}: ${p} × ${s + n} = ${p * (s + n)} ✓`,
            m: `10 বছর আগের শর্তে শুধু বাবার বয়স থেকে 10 বাদ দেওয়া, ছেলের থেকে না দেওয়া; অথবা ${askF ? `10 বছর আগের বয়স ${F - 10}` : `${n} বছর পরের বয়স ${s + n}`} দাগানো।`,
          }),
        });
      }
    },
  },
  {
    id: 'avgfam', lvl: 2, bn: 'শিশুর জন্ম ও পরিবারের গড়',
    gen() {
      for (;;) {
        const N = ri(3, 7), n = ri(2, 8), b = ri(1, n - 1), same = Math.random() < 0.4;
        let P, Q;
        if (same) { P = N * n + b; Q = P; }
        else { P = ri(15, 40); const tot = N * (P + n) + b; if (tot % (N + 1)) continue; Q = tot / (N + 1); }
        return mk({
          en: `The average age of a family of ${N} members ${n} years ago was ${P} years. A baby has been born since then, and the average age of the family today is ${same ? 'the same' : `${Q} years`}. Find the present age of the baby.`,
          bn: `${n} বছর আগে ${N} সদস্যের একটি পরিবারের গড় বয়স ছিল ${P} বছর। এর মধ্যে একটি শিশুর জন্ম হয়েছে এবং আজ পরিবারের গড় বয়স ${same ? 'আগের মতোই' : `${Q} বছর`}। শিশুর বর্তমান বয়স কত?`,
          ans: b, unit: ' yrs', wrong: [(N + 1) * Q - N * P, Math.abs(Q - P) + 1, n, Q - P - n > 0 ? Q - P - n : b + 1],
          steps: [`${n} বছর আগে মোট = ${N} × ${P} = ${N * P}`, `আজ ওই ${N} জনের মোট = ${N * P} + ${N} × ${n} = ${N * (P + n)}`, `আজ ${N + 1} জনের মোট = ${N + 1} × ${Q} = ${(N + 1) * Q}`, `শিশুর বয়স = ${(N + 1) * Q} − ${N * (P + n)} = ${b} বছর`],
          trick: `পুরনো সদস্যদের বয়স n বছরে বাড়াতে ভুলো না: ${N} × ${n} = ${N * n} যোগ করো।`,
          explain: EX({
            g: `${n} বছর আগে ${N} জনের গড় বয়স ${P}; তারপর একটি শিশু জন্মেছে; আজ ${N + 1} জনের গড় ${Q}।`,
            t: 'শিশুর বর্তমান বয়স।',
            r: `Total = Average × number of members। পুরনো ${N} জনের প্রত্যেকে ${n} বছরে ${n} করে বড় হয়েছে, তাই তাদের মোট বাড়ে ${N} × ${n}। আজকের ${N + 1} জনের মোট থেকে পুরনো ${N} জনের আজকের মোট বাদ দিলে যা থাকে সেটাই শিশুর বয়স।`,
            s: [`${n} বছর আগে মোট = ${N} × ${P} = ${N * P}।`, `আজ ওই ${N} জনের মোট = ${N * P} + ${N} × ${n} = ${N * P} + ${N * n} = ${N * (P + n)}।`, `আজ ${N + 1} জনের মোট = ${N + 1} × ${Q} = ${(N + 1) * Q}।`, `শিশুর বয়স = ${(N + 1) * Q} − ${N * (P + n)} = ${b} বছর।`],
            a: YR(b),
            c: `(${N * (P + n)} + ${b}) ÷ ${N + 1} = ${(N + 1) * Q} ÷ ${N + 1} = ${Q} ✓, আর ${b} < ${n} (শিশু পরে জন্মেছে) ✓`,
            m: `পুরনো সদস্যদের বয়স না বাড়িয়ে ${(N + 1) * Q} − ${N * P} = ${(N + 1) * Q - N * P} লেখা।`,
          }),
        });
      }
    },
  },
  {
    id: 'ratio3', lvl: 2, bn: 'তিনজনের অনুপাত (আগে/পরে যোগফল)',
    gen() {
      for (;;) {
        let u, rs, rsB, how;
        if (Math.random() < 0.5) {
          u = [ri(1, 9), ri(1, 9), ri(1, 9)];
          if (new Set(u).size < 3 || gcd(gcd(u[0], u[1]), u[2]) !== 1) continue;
          rs = `the ratio of the present ages of A, B and C is ${u.join(' : ')}`; rsB = `A, B ও C-এর বর্তমান বয়সের অনুপাত ${u.join(' : ')}`; how = `অনুপাত সরাসরি দেওয়া: A : B : C = ${u.join(' : ')}।`;
        } else {
          const a = ri(1, 7), b = ri(2, 8), c = ri(2, 8), d = ri(2, 9);
          if (a === b || c === d || gcd(a, b) !== 1 || gcd(c, d) !== 1) continue;
          u = [a * c, b * c, b * d]; const g = gcd(gcd(u[0], u[1]), u[2]); u = u.map((v) => v / g);
          how = `B দুই অনুপাতেই আছে, তাই B-কে সমান করি: A : B = ${a} : ${b}-কে ${c} দিয়ে আর B : C = ${c} : ${d}-কে ${b} দিয়ে গুণ করে A : B : C = ${a * c} : ${b * c} : ${b * d}${g > 1 ? ` = ${u.join(' : ')} (GCD ${g} দিয়ে ভাগ)` : ''}।`;
          rs = `the present ages of A and B are in the ratio ${a} : ${b}, and those of B and C in the ratio ${c} : ${d}`; rsB = `A ও B-এর বর্তমান বয়সের অনুপাত ${a} : ${b} এবং B ও C-এর ${c} : ${d}`;
        }
        const U = u[0] + u[1] + u[2], k = ri(2, 8), n = ri(2, 8), past = Math.random() < 0.5;
        if (U * k > 150 || Math.min(...u) * k - n < 1) continue;
        const S = U * k + (past ? -3 * n : 3 * n), w = ri(0, 2), ans = u[w] * k;
        return mk({
          en: `If ${rs}, and the sum of their ages ${past ? `${n} years ago was` : `${n} years hence will be`} ${S} years, find the present age of ${'ABC'[w]}.`,
          bn: `${rsB}। ${past ? `${n} বছর আগে` : `${n} বছর পরে`} তাদের বয়সের যোগফল ${past ? 'ছিল' : 'হবে'} ${S} বছর। ${'ABC'[w]}-এর বর্তমান বয়স কত?`,
          ans, unit: ' yrs', wrong: [Math.round((u[w] * S) / U), Math.round((u[w] * (S + (past ? n : -n))) / U), u[(w + 1) % 3] * k],
          steps: [`A : B : C = ${u.join(' : ')} → বয়স ${u.map((v) => `${v}x`).join(', ')}`, `এখনকার যোগফল = ${S} ${past ? '+' : '−'} 3 × ${n} = ${U * k}`, `${U}x = ${U * k} → x = ${k}`, `${'ABC'[w]} = ${u[w]} × ${k} = ${ans} বছর`],
          trick: `তিনজনের যোগফল প্রতি বছরে 3 করে বদলায় — ${n} বছরে 3 × ${n} = ${3 * n}। শুধু ${n} যোগ/বিয়োগ করা ভুল।`,
          explain: EX({
            g: `${rsB}; ${past ? `${n} বছর আগে` : `${n} বছর পরে`} তিনজনের বয়সের যোগফল ${S}।`,
            t: `${'ABC'[w]}-এর বর্তমান বয়স।`,
            r: `আগে A : B : C একটাই অনুপাতে আনি, তারপর বয়স ${u[0]}x, ${u[1]}x, ${u[2]}x। ${past ? `${n} বছর আগে` : `${n} বছর পরে`} তিনজনের প্রত্যেকের বয়স ${n} করে ${past ? 'কম' : 'বেশি'} ছিল/হবে, তাই যোগফল বদলায় 3 × ${n} = ${3 * n}। এই বদল সরিয়ে বর্তমান যোগফল বের করে x।`,
            s: [how, `বর্তমান যোগফল = ${S} ${past ? '+' : '−'} 3 × ${n} = ${S} ${past ? '+' : '−'} ${3 * n} = ${U * k}।`, `${u.join(' + ')} = ${U}, তাই ${U}x = ${U * k} → x = ${U * k} ÷ ${U} = ${k}।`, `${'ABC'[w]} = ${u[w]} × ${k} = ${ans} বছর।`],
            a: YR(ans),
            c: `বয়স ${u.map((v) => v * k).join(', ')}; ${past ? `${n} বছর আগে` : `${n} বছর পরে`} যোগফল = ${U * k} ${past ? '−' : '+'} ${3 * n} = ${S} ✓`,
            m: `যোগফলে শুধু ${n} ${past ? 'যোগ' : 'বিয়োগ'} করা, বা কিছুই না করে ${S}-কেই অনুপাতে ভাগ করা — তিনজনের প্রত্যেকের বয়স বদলায়, তাই মোট বদল ${3 * n}।`,
          }),
        });
      }
    },
  },
  {
    id: 'prodage', lvl: 2, bn: 'অনুপাত ও গুণফল',
    gen() {
      const [p, q] = coprime(1, 9), k = ri(2, 12), P = p * q * k * k, [X, Y] = pick(NM), first = Math.random() < 0.5, ans = (first ? p : q) * k;
      if (Math.random() < 0.5) return mk({
        en: `The ages of ${X} and ${Y} are in the ratio ${p} : ${q}, and the product of their ages is ${P}. Find the age of ${first ? X : Y}.`,
        bn: `${NMB[X]} ও ${NMB[Y]}-এর বয়সের অনুপাত ${p} : ${q} এবং তাদের বয়সের গুণফল ${P}। ${NMB[first ? X : Y]}-এর বয়স কত?`,
        ans, unit: ' yrs', wrong: [(first ? q : p) * k, k, Math.round(Math.sqrt(P))],
        steps: [`বয়স ${p}x ও ${q}x`, `${p}x × ${q}x = ${p * q}x² = ${P}`, `x² = ${k * k} → x = ${k}`, `${NMB[first ? X : Y]} = ${first ? p : q} × ${k} = ${ans} বছর`],
        trick: 'গুণফল দিলে x² আসে — বর্গমূল নিতে ভুলো না।',
        explain: EX({
          g: `${NMB[X]} : ${NMB[Y]} = ${p} : ${q}, আর দুজনের বয়সের গুণফল ${P}।`,
          t: `${NMB[first ? X : Y]}-এর বয়স।`,
          r: `বয়স ${p}x ও ${q}x ধরি। দুটো গুণ করলে ${p}x × ${q}x = ${p * q}x² — x দুবার গুণ হয় বলে x² আসে। তাই x² বের করে বর্গমূল নিতে হবে। Formula: x = √(Product ÷ pq)।`,
          s: [`${p}x × ${q}x = ${p * q}x² = ${P}।`, `x² = ${P} ÷ ${p * q} = ${k * k}।`, `x = √${k * k} = ${k} (বয়স ধনাত্মক, তাই শুধু + মূল)।`, `${NMB[first ? X : Y]} = ${first ? p : q} × ${k} = ${ans} বছর।`],
          a: YR(ans),
          c: `${p * k} × ${q * k} = ${P} ✓ আর ${p * k} : ${q * k} = ${p} : ${q} ✓`,
          m: `x² = ${k * k}-কেই x ধরে ফেলা, অথবা সোজা √${P} নেওয়া — অনুপাতের ${p * q} দিয়ে আগে ভাগ করতে হয়।`,
        }),
      });
      const n = ri(2, 10), A = p * k, B = q * k;
      return mk({
        en: `The present ages of ${X} and ${Y} are in the ratio ${p} : ${q} and the product of their present ages is ${P}. What will be the sum of their ages after ${n} years?`,
        bn: `${NMB[X]} ও ${NMB[Y]}-এর বর্তমান বয়সের অনুপাত ${p} : ${q} এবং বর্তমান বয়সের গুণফল ${P}। ${n} বছর পরে তাদের বয়সের যোগফল কত হবে?`,
        ans: A + B + 2 * n, unit: ' yrs', wrong: [A + B, A + B + n, (p + q) * k * k],
        steps: [`${p * q}x² = ${P} → x = ${k}`, `বয়স ${A} ও ${B}`, `${n} বছর পরে যোগফল = ${A + B} + 2 × ${n} = ${A + B + 2 * n} বছর`],
        trick: 'দুজনের যোগফল n বছরে 2n বাড়ে।',
        explain: EX({
          g: `${NMB[X]} : ${NMB[Y]} = ${p} : ${q} (এখন), বর্তমান বয়সের গুণফল ${P}।`,
          t: `${n} বছর পরে দুজনের বয়সের যোগফল।`,
          r: `বয়স ${p}x ও ${q}x; গুণ করলে ${p * q}x² = ${P}, সেখান থেকে x। ${n} বছর পরে দুজনেই ${n} বছর বড় হবে, তাই যোগফল বাড়বে 2 × ${n}।`,
          s: [`${p * q}x² = ${P} → x² = ${P} ÷ ${p * q} = ${k * k} → x = ${k}।`, `বর্তমান বয়স: ${p} × ${k} = ${A} ও ${q} × ${k} = ${B}।`, `বর্তমান যোগফল = ${A} + ${B} = ${A + B}।`, `${n} বছর পরে যোগফল = ${A + B} + 2 × ${n} = ${A + B} + ${2 * n} = ${A + B + 2 * n} বছর।`],
          a: YR(A + B + 2 * n),
          c: `${n} বছর পরে বয়স ${A + n} ও ${B + n}; ${A + n} + ${B + n} = ${A + B + 2 * n} ✓`,
          m: `যোগফলে শুধু ${n} যোগ করে ${A + B + n} লেখা, বা বর্তমান যোগফল ${A + B}-ই দাগানো।`,
        }),
      });
    },
  },
  {
    id: 'swap', lvl: 3, bn: '"যখন আমি তোমার বয়সী ছিলাম" ধাঁধা',
    gen() {
      const x = ri(2, 20), d = ri(3, 15), B = x + d, A = x + 2 * d, y = x + 3 * d, [X, Y] = pick(NM), md = ri(0, 2), ans = [A, B, A + B][md];
      const q = [`${X}'s present age`, `${Y}'s present age`, 'the sum of their present ages'][md], qB = [`${NMB[X]}-এর বর্তমান বয়স`, `${NMB[Y]}-এর বর্তমান বয়স`, 'দুজনের বর্তমান বয়সের যোগফল'][md];
      return mk({
        en: `${X} said to ${Y}, "When I was as old as you are now, you were ${x} years old. When you become as old as I am now, I shall be ${y} years old." Find ${q}.`,
        bn: `${NMB[X]} ${NMB[Y]}-কে বলল, "আমি যখন তোমার এখনকার বয়সী ছিলাম, তখন তোমার বয়স ছিল ${x} বছর। তুমি যখন আমার এখনকার বয়সী হবে, তখন আমার বয়স হবে ${y} বছর।" ${qB} কত?`,
        ans, unit: ' yrs', wrong: [[B, A, A + B + d][md], [(x + y) / 2, (x + y) / 2 - d, x + y][md], [y - d + 1, x + 2 * d - 1, A + B - d][md]],
        steps: [`ধরি বয়সের পার্থক্য d; ${NMB[X]} = ${NMB[Y]} + d`, `"আমি তোমার বয়সী ছিলাম" = d বছর আগে; তখন ${NMB[Y]} = ${NMB[Y]} − d = ${x}`, `"তুমি আমার বয়সী হবে" = d বছর পরে; তখন ${NMB[X]} = ${NMB[X]} + d = ${y}`, `${x} থেকে ${y}: ${NMB[Y]} − d → ${NMB[X]} + d, ব্যবধান 3d = ${y} − ${x} = ${3 * d} → d = ${d}`, `${NMB[Y]} = ${x} + ${d} = ${B}, ${NMB[X]} = ${B} + ${d} = ${A}${md === 2 ? ` → যোগফল = ${A + B}` : ''}`],
          trick: 'ছোটর অতীত বয়স থেকে বড়র ভবিষ্যৎ বয়স পর্যন্ত ঠিক 3 বার পার্থক্য: 3d = y − x।',
        explain: EX({
          g: `${NMB[X]} বড় (সে বলছে "আমি যখন তোমার বয়সী ছিলাম")। তখন ${NMB[Y]} ছিল ${x}; ${NMB[Y]} যখন ${NMB[X]}-এর এখনকার বয়সী হবে, তখন ${NMB[X]} হবে ${y}।`,
          t: qB + '।',
          r: `বয়সের পার্থক্য d ধরি (${NMB[X]} = ${NMB[Y]} + d)। ${NMB[X]} ${NMB[Y]}-এর এখনকার বয়সে ছিল ঠিক d বছর আগে; ${NMB[Y]} ${NMB[X]}-এর এখনকার বয়সে পৌঁছবে ঠিক d বছর পরে। ছোটর d বছর আগের বয়স (${NMB[Y]} − d) থেকে বড়র d বছর পরের বয়স (${NMB[Y]} + 2d) পর্যন্ত ফারাক 3d।`,
          s: [`d বছর আগে ${NMB[Y]} = ${NMB[Y]} − d = ${x}।`, `d বছর পরে ${NMB[X]} = ${NMB[Y]} + d + d = ${NMB[Y]} + 2d = ${y}।`, `দ্বিতীয়টা থেকে প্রথমটা বিয়োগ: 3d = ${y} − ${x} = ${3 * d} → d = ${d}।`, `${NMB[Y]} = ${x} + ${d} = ${B}; ${NMB[X]} = ${B} + ${d} = ${A}।`, md === 2 ? `যোগফল = ${A} + ${B} = ${A + B}।` : `প্রশ্ন ${md ? NMB[Y] : NMB[X]}-এর বয়স চাইছে: ${ans}।`],
          a: YR(ans),
          c: `d = ${d} বছর আগে ${NMB[X]} ছিল ${A - d} = ${NMB[Y]}-এর এখনকার বয়স ✓, তখন ${NMB[Y]} ${B - d} = ${x} ✓; ${d} বছর পরে ${NMB[Y]} ${B + d} = ${A} ✓, ${NMB[X]} ${A + d} = ${y} ✓`,
          m: `(${x} + ${y}) ÷ 2 = ${f((x + y) / 2)}-কে কারো বয়স ভাবা — ফারাক 2d নয়, 3d।`,
        }),
      });
    },
  },
  {
    id: 'pastfut', lvl: 3, bn: 'আগের ও পরের অনুপাত থেকে বয়স',
    gen() {
      for (;;) {
        const B = ri(6, 40), A = B + ri(2, 25), n1 = ri(2, Math.min(15, B - 2)), n2 = ri(2, 15);
        const [a, b] = red(A - n1, B - n1), [c, d] = red(A + n2, B + n2);
        if (Math.max(a, b, c, d) > 15 || a * d === b * c) continue;
        const L = lcm(a - b, c - d), m1 = L / (a - b), m2 = L / (c - d), a2 = a * m1, b2 = b * m1, c2 = c * m2, d2 = d * m2, part = (n1 + n2) / (c2 - a2);
        if (!Number.isInteger(part)) continue;
        const askA = Math.random() < 0.5, ans = askA ? A : B;
        return mk({
          en: `${n1} years ago, the ratio of the ages of P and Q was ${a} : ${b}. ${n2} years hence, the ratio of their ages will be ${c} : ${d}. Find the present age of ${askA ? 'P' : 'Q'}.`,
          bn: `${n1} বছর আগে P ও Q-এর বয়সের অনুপাত ছিল ${a} : ${b}। ${n2} বছর পরে তাদের বয়সের অনুপাত হবে ${c} : ${d}। ${askA ? 'P' : 'Q'}-এর বর্তমান বয়স কত?`,
          ans, unit: ' yrs', wrong: askA ? [B, A - n1, A + n2] : [A, B - n1, B + n2],
          steps: [`বয়সের পার্থক্য স্থির: আগে ${a} − ${b} = ${a - b} ভাগ, পরে ${c} − ${d} = ${c - d} ভাগ`, `পার্থক্য সমান করি (LCM ${L}): আগে ${a2} : ${b2}, পরে ${c2} : ${d2}`, `P-এর বয়স ${a2} ভাগ থেকে ${c2} ভাগ হলো ${n1} + ${n2} = ${n1 + n2} বছরে → ${c2 - a2} ভাগ = ${n1 + n2} → 1 ভাগ = ${part}`, askA ? `P = ${a2} × ${part} + ${n1} = ${A} বছর` : `Q = ${b2} × ${part} + ${n1} = ${B} বছর`],
          trick: 'অনুপাতের পার্থক্য সমান করো (বয়সের পার্থক্য বদলায় না) — তারপর মোট সময়ের ব্যবধান দিয়ে 1 ভাগ।',
          explain: EX({
            g: `${n1} বছর আগে P : Q = ${a} : ${b}; ${n2} বছর পরে P : Q = ${c} : ${d}।`,
            t: `${askA ? 'P' : 'Q'}-এর বর্তমান বয়স।`,
            r: `P আর Q-এর বয়সের পার্থক্য কখনো বদলায় না। তাই দুই অনুপাতে "পার্থক্যের ভাগ" সমান করে নিলে দুই অনুপাতের 1 ভাগ একই বয়স বোঝায়। তারপর একই ব্যক্তির ভাগ যতটা বেড়েছে, সেটা = মাঝের মোট সময় ${n1} + ${n2} বছর। Formula: 1 part = (n₁ + n₂) ÷ (change in parts)।`,
            s: [`আগে পার্থক্য ${a} − ${b} = ${a - b} ভাগ, পরে ${c} − ${d} = ${c - d} ভাগ।`, m1 === 1 && m2 === 1 ? `দুটোতেই পার্থক্য ${L} ভাগ, তাই অনুপাত যেমন আছে তেমনই রাখি: ${a2} : ${b2} ও ${c2} : ${d2}।` : `দুটোকে LCM ${L}-এ আনি: আগে ${a} : ${b} × ${m1} = ${a2} : ${b2}, পরে ${c} : ${d} × ${m2} = ${c2} : ${d2}।`, `P ${a2} ভাগ থেকে ${c2} ভাগ হলো, মানে ${c2} − ${a2} = ${c2 - a2} ভাগ = ${n1} + ${n2} = ${n1 + n2} বছর।`, `1 ভাগ = ${n1 + n2} ÷ ${c2 - a2} = ${part} বছর।`, askA ? `${n1} বছর আগে P = ${a2} × ${part} = ${a2 * part}; এখন P = ${a2 * part} + ${n1} = ${A} বছর।` : `${n1} বছর আগে Q = ${b2} × ${part} = ${b2 * part}; এখন Q = ${b2 * part} + ${n1} = ${B} বছর।`],
            a: YR(ans),
            c: `এখন P = ${A}, Q = ${B}; ${n1} বছর আগে ${A - n1} : ${B - n1} = ${rt(A - n1, B - n1)} ✓; ${n2} বছর পরে ${A + n2} : ${B + n2} = ${rt(A + n2, B + n2)} ✓`,
            m: `${n1} বছর আগের বয়স (${askA ? A - n1 : B - n1}) বা ${n2} বছর পরের বয়স (${askA ? A + n2 : B + n2}) উত্তর লেখা; অথবা পার্থক্যের ভাগ সমান না করেই ভাগ তুলনা করা।`,
          }),
        });
      }
    },
  },
  {
    id: 'square', lvl: 3, bn: 'বয়স = আগের বয়সের বর্গ',
    gen() {
      for (;;) {
        const y = ri(3, 9), m = ri(1, y * y - y - 1), n = y * y - y - m, x = y + m;
        if (x > 80 || n < 1) continue;
        const w = Math.random() < 0.5;
        return mk({
          en: w ? `A man's age ${n} years from now will be the square of what his age was ${m} years ago. Find his present age.` : `${n} years hence, Ravi's age will be the square of his age ${m} years ago. What is Ravi's present age?`,
          bn: w ? `একজন লোকের ${n} বছর পরের বয়স হবে তার ${m} বছর আগের বয়সের বর্গের সমান। তার বর্তমান বয়স কত?` : `${n} বছর পরে রবির বয়স হবে ${m} বছর আগের বয়সের বর্গ। রবির বর্তমান বয়স কত?`,
          ans: x, unit: ' yrs', wrong: [y, y * y, x + n, x - 1],
          steps: [`ধরি ${m} বছর আগে বয়স y → এখন y + ${m}, ${n} বছর পরে y + ${m + n}`, `y + ${m + n} = y² → y² − y − ${m + n} = 0`, `(y − ${y})(y + ${y - 1}) = 0 → y = ${y}`, `বর্তমান বয়স = ${y} + ${m} = ${x} বছর`],
          trick: 'অপশন থেকে: (উত্তর + n) একটা পূর্ণবর্গ হবে এবং তার বর্গমূল = উত্তর − m।',
          explain: EX({
            g: `${n} বছর পরের বয়স = (${m} বছর আগের বয়স)²।`,
            t: 'বর্তমান বয়স।',
            r: `${m} বছর আগের বয়স y ধরলে হিসাব সহজ হয়: এখন y + ${m}, আর ${n} বছর পরে y + ${m} + ${n} = y + ${m + n}। "বর্গ" কথাটা থেকে দ্বিঘাত সমীকরণ y + ${m + n} = y² আসে, যেটা উৎপাদকে ভেঙে সমাধান করি।`,
            s: [`y + ${m + n} = y² → y² − y − ${m + n} = 0।`, `এমন দুটো সংখ্যা খুঁজি যাদের গুণফল −${m + n} আর যোগফল −1: −${y} ও +${y - 1} (কারণ ${y} × ${y - 1} = ${m + n}, আর −${y} + ${y - 1} = −1)।`, `(y − ${y})(y + ${y - 1}) = 0 → y = ${y} অথবা y = −${y - 1}; বয়স ঋণাত্মক হয় না, তাই y = ${y}।`, `বর্তমান বয়স = y + ${m} = ${y} + ${m} = ${x} বছর।`],
            a: YR(x),
            c: `${m} বছর আগে ${x - m} = ${y}; ${n} বছর পরে ${x + n}; ${y}² = ${y * y} = ${x + n} ✓`,
            m: `y = ${y}-কেই উত্তর লিখে ফেলা — ওটা ${m} বছর আগের বয়স, এখনকার নয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'replace', lvl: 2, bn: 'সদস্য বদলে গড় বয়স',
    gen() {
      const N = ri(5, 12), [gE, gB] = pick([['committee', 'কমিটির'], ['team', 'দলের'], ['group of teachers', 'শিক্ষকদলের'], ['board', 'বোর্ডের']]);
      if (Math.random() < 0.4) {
        const t = ri(2, 8);
        return mk({
          en: `The average age of a ${gE} of ${N} members is the same as it was ${t} years ago, because an old member has been replaced by a younger one. How much younger is the new member than the member replaced?`,
          bn: `${N} সদস্যের একটি ${gB} গড় বয়স ${t} বছর আগে যা ছিল আজও তাই, কারণ একজন বয়স্ক সদস্যের জায়গায় একজন কমবয়সী সদস্য এসেছেন। নতুন সদস্য পুরনো সদস্যের চেয়ে কত বছরের ছোট?`,
          ans: N * t, unit: ' yrs', wrong: [t, (N - 1) * t, (N + 1) * t, N + t],
          steps: [`${t} বছরে ${N} জনের প্রত্যেকের বয়স ${t} করে বাড়ে → মোট বাড়ার কথা ${N} × ${t} = ${N * t}`, 'গড় একই আছে মানে মোট বয়সও আগের মতোই', `সেই বাড়তি ${N * t} বছর বদলের ফলে বাদ গেছে`, `নতুন সদস্য ${N * t} বছরের ছোট`],
          trick: 'পার্থক্য = সদস্য সংখ্যা × বছর। (N − 1) নয় — বদলি সদস্যসহ পুরো দলের হিসাব।',
          explain: EX({
            g: `${N} সদস্যের দল; আজকের গড় বয়স ${t} বছর আগের গড়ের সমান, কারণ একজন বয়স্ক সদস্যকে একজন কমবয়সী দিয়ে বদলানো হয়েছে।`,
            t: 'নতুন সদস্য পুরনো সদস্যের চেয়ে কত বছরের ছোট।',
            r: `গড় একই মানে মোট বয়সও একই (Total = Average × N, আর N বদলায়নি)। কিন্তু ${t} বছরে ${N} জনের প্রত্যেকে ${t} করে বড় হওয়ায় মোট ${N} × ${t} বাড়ার কথা ছিল। সেই বাড়তিটুকু "কাটা" গেছে বদলের ফলে, তাই পুরনো − নতুন = N × t।`,
            s: [`বদল না হলে ${t} বছরে মোট বাড়ত ${N} × ${t} = ${N * t} বছর।`, 'কিন্তু গড় একই, মানে মোট একটুও বাড়েনি।', `তাহলে বদলের ফলে মোট থেকে ঠিক ${N * t} বছর কমেছে: পুরনো সদস্যের বয়স − নতুন সদস্যের বয়স = ${N * t}।`],
            a: YR(N * t),
            c: `${t} বছরে সবার বয়স বাড়ায় মোট +${N * t}, বদলের ফলে মোট −${N * t}; মোট বদল = ${N * t} − ${N * t} = 0, তাই গড় অপরিবর্তিত ✓`,
            m: `শুধু ${t} বছর বা (N − 1) × ${t} = ${(N - 1) * t} লেখা — বদলি হওয়া সদস্যের নিজের বয়সও ওই ${t} বছরে বাড়ত, তাই পুরো ${N} জন গুনতে হয়।`,
          }),
        });
      }
      for (;;) {
        const A = ri(28, 55), d = pick([1, 2, 3]), dec = Math.random() < 0.65, X = dec ? ri(50, 72) : ri(20, 35), Y = dec ? X - N * d : X + N * d;
        if (Y < 18 || Y > 80) continue;
        return mk({
          en: `The average age of ${N} members of a ${gE} is ${A} years. A member aged ${X} years is replaced by a new member, and the average age ${dec ? 'decreases' : 'increases'} by ${d} year${d > 1 ? 's' : ''}. Find the age of the new member.`,
          bn: `একটি ${gB} ${N} জন সদস্যের গড় বয়স ${A} বছর। ${X} বছর বয়সী একজন সদস্যের জায়গায় নতুন একজন আসায় গড় বয়স ${d} বছর ${dec ? 'কমে' : 'বেড়ে'} গেল। নতুন সদস্যের বয়স কত?`,
          ans: Y, unit: ' yrs', wrong: [dec ? X - d : X + d, dec ? X + N * d : X - N * d, dec ? X - (N - 1) * d : X + (N - 1) * d, A + (dec ? -d : d)],
          steps: [`আগে মোট = ${N} × ${A} = ${N * A}`, `এখন মোট = ${N} × ${dec ? A - d : A + d} = ${N * (dec ? A - d : A + d)}`, `মোট ${dec ? 'কমেছে' : 'বেড়েছে'} ${N} × ${d} = ${N * d} বছর`, `নতুন সদস্য = ${X} ${dec ? '−' : '+'} ${N * d} = ${Y} বছর`],
          trick: `নতুন = পুরনো ${dec ? '−' : '+'} (সদস্য সংখ্যা × গড়ের পরিবর্তন)। গড় ${A} আসলে লাগেই না।`,
          explain: EX({
            g: `${N} জনের গড় বয়স ${A}; ${X} বছরের একজনের জায়গায় নতুন একজন এলেন, গড় ${d} ${dec ? 'কমল' : 'বাড়ল'}।`,
            t: 'নতুন সদস্যের বয়স।',
            r: `Total = Average × N। সদস্য সংখ্যা একই (${N}), তাই গড় ${d} ${dec ? 'কমা' : 'বাড়া'} মানে মোট ${N} × ${d} ${dec ? 'কমেছে' : 'বেড়েছে'}। মোটের এই বদল এসেছে শুধু একজনকে বদলানোর জন্য, তাই New = Old ${dec ? '−' : '+'} N × (change in average)।`,
            s: [`আগে মোট = ${N} × ${A} = ${N * A}।`, `এখন মোট = ${N} × ${dec ? A - d : A + d} = ${N * (dec ? A - d : A + d)}।`, `মোট ${dec ? 'কমেছে' : 'বেড়েছে'} ${Math.abs(N * A - N * (dec ? A - d : A + d))} = ${N} × ${d}।`, `নতুন সদস্য = ${X} ${dec ? '−' : '+'} ${N * d} = ${Y} বছর।`],
            a: YR(Y),
            c: `নতুন মোট = ${N * A} − ${X} + ${Y} = ${N * A - X + Y}; ÷ ${N} = ${f((N * A - X + Y) / N)} = ${A} ${dec ? '−' : '+'} ${d} ✓`,
            m: `শুধু ${d} ${dec ? 'বিয়োগ' : 'যোগ'} করে ${dec ? X - d : X + d} লেখা, বা (N − 1) দিয়ে গুণ করা — গড় সব ${N} জনের উপর ছড়ানো, তাই N × ${d}।`,
          }),
        });
      }
    },
  },
  {
    id: 'pairavg', lvl: 2, bn: 'জোড়ায় জোড়ায় গড় বয়স',
    gen() {
      const L = pick([['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z']]);
      if (Math.random() < 0.5) {
        let a, b, c;
        do { a = ri(10, 60); b = ri(10, 60); c = ri(10, 60); } while ((a + b) % 2 || (b + c) % 2 || a === b || b === c || a === c);
        const ab = (a + b) / 2, bc = (b + c) / 2, ca = (c + a) / 2, T = a + b + c, w = ri(0, 2), ans = [a, b, c][w];
        const other = [b + c, c + a, a + b][w], oName = [`${L[1]} + ${L[2]}`, `${L[2]} + ${L[0]}`, `${L[0]} + ${L[1]}`][w];
        return mk({
          en: `The average age of ${L[0]} and ${L[1]} is ${ab} years, that of ${L[1]} and ${L[2]} is ${bc} years, and that of ${L[2]} and ${L[0]} is ${ca} years. Find the age of ${L[w]}.`,
          bn: `${L[0]} ও ${L[1]}-এর গড় বয়স ${ab} বছর, ${L[1]} ও ${L[2]}-এর ${bc} বছর এবং ${L[2]} ও ${L[0]}-এর ${ca} বছর। ${L[w]}-এর বয়স কত?`,
          ans, unit: ' yrs', wrong: [Math.round(T / 3), [bc, ca, ab][w], other / 2 + 2, 2 * T / 3 - ans],
          steps: [`${L[0]} + ${L[1]} = ${2 * ab}, ${L[1]} + ${L[2]} = ${2 * bc}, ${L[2]} + ${L[0]} = ${2 * ca}`, `তিনটে যোগ: 2(${L.join(' + ')}) = ${2 * T}`, `${L.join(' + ')} = ${T}`, `${L[w]} = ${T} − (${oName}) = ${T} − ${other} = ${ans} বছর`],
          trick: 'তিন জোড়ার যোগফল যোগ করলে প্রত্যেকে দুবার আসে — তাই মোট ÷ 2।',
          explain: EX({
            g: `${L[0]}, ${L[1]}-এর গড় ${ab}; ${L[1]}, ${L[2]}-এর গড় ${bc}; ${L[2]}, ${L[0]}-এর গড় ${ca}।`,
            t: `${L[w]}-এর বয়স।`,
            r: `দুজনের গড় × 2 = দুজনের যোগফল। তিন জোড়ার যোগফল যোগ করলে প্রত্যেকে ঠিক দুবার আসে, তাই সেটাকে 2 দিয়ে ভাগ করলে তিনজনের মোট পাওয়া যায়। তারপর মোট থেকে অন্য দুজনের জোড়াটা বাদ দিলে একজন বাকি থাকে।`,
            s: [`${L[0]} + ${L[1]} = 2 × ${ab} = ${2 * ab}; ${L[1]} + ${L[2]} = 2 × ${bc} = ${2 * bc}; ${L[2]} + ${L[0]} = 2 × ${ca} = ${2 * ca}।`, `তিনটে যোগ: 2(${L.join(' + ')}) = ${2 * ab} + ${2 * bc} + ${2 * ca} = ${2 * T}।`, `${L.join(' + ')} = ${2 * T} ÷ 2 = ${T}।`, `${L[w]} = ${T} − (${oName}) = ${T} − ${other} = ${ans} বছর।`],
            a: YR(ans),
            c: `বয়স ${L[0]} = ${a}, ${L[1]} = ${b}, ${L[2]} = ${c}; (${a} + ${b}) ÷ 2 = ${ab} ✓, (${b} + ${c}) ÷ 2 = ${bc} ✓, (${c} + ${a}) ÷ 2 = ${ca} ✓`,
            m: `তিনটে জোড়ার যোগফল ${2 * T}-কে 2 দিয়ে ভাগ করতে ভুলে যাওয়া, বা মোট ÷ 3 = ${f(T / 3)} কে উত্তর ভাবা।`,
          }),
        });
      }
      let a, b, c;
      do { a = ri(10, 60); b = ri(10, 60); c = ri(10, 60); } while ((a + b) % 2 || (b + c) % 2 || (a + b + c) % 3 || a === b || b === c);
      const M = (a + b + c) / 3, x = (a + b) / 2, y = (b + c) / 2;
      return mk({
        en: `The average age of ${L[0]}, ${L[1]} and ${L[2]} is ${M} years. If the average age of ${L[0]} and ${L[1]} is ${x} years and that of ${L[1]} and ${L[2]} is ${y} years, find the age of ${L[1]}.`,
        bn: `${L[0]}, ${L[1]} ও ${L[2]}-এর গড় বয়স ${M} বছর। ${L[0]} ও ${L[1]}-এর গড় ${x} বছর এবং ${L[1]} ও ${L[2]}-এর গড় ${y} বছর হলে ${L[1]}-এর বয়স কত?`,
        ans: b, unit: ' yrs', wrong: [x + y - M, M, 2 * (x + y) - 2 * M, Math.abs(3 * M - 2 * x)],
        steps: [`${L.join(' + ')} = 3 × ${M} = ${3 * M}`, `${L[0]} + ${L[1]} = ${2 * x}, ${L[1]} + ${L[2]} = ${2 * y}`, `যোগ করলে ${L[1]} দুবার আসে: ${3 * M} + ${L[1]} = ${2 * x + 2 * y}`, `${L[1]} = ${2 * x + 2 * y} − ${3 * M} = ${b} বছর`],
        trick: 'মাঝের জন = (দুই জোড়ার মোট) − (তিনজনের মোট)।',
        explain: EX({
          g: `${L.join(', ')}-এর গড় ${M}; ${L[0]}, ${L[1]}-এর গড় ${x}; ${L[1]}, ${L[2]}-এর গড় ${y}।`,
          t: `${L[1]}-এর বয়স।`,
          r: `গড় × সংখ্যা = মোট। দুই জোড়ার মোট যোগ করলে ${L[1]} দুবার আসে আর ${L[0]}, ${L[2]} একবার করে; তাই সেখান থেকে তিনজনের মোট বাদ দিলে শুধু ${L[1]} থাকে।`,
          s: [`তিনজনের মোট = 3 × ${M} = ${3 * M}।`, `${L[0]} + ${L[1]} = 2 × ${x} = ${2 * x}; ${L[1]} + ${L[2]} = 2 × ${y} = ${2 * y}।`, `দুটো যোগ: ${L[0]} + 2·${L[1]} + ${L[2]} = ${2 * x + 2 * y}।`, `${L[1]} = ${2 * x + 2 * y} − ${3 * M} = ${b} বছর।`],
          a: YR(b),
          c: `${L[0]} = ${2 * x} − ${b} = ${a}, ${L[2]} = ${2 * y} − ${b} = ${c}; ${a} + ${b} + ${c} = ${3 * M} ✓`,
          m: `গড়গুলোকেই যোগ-বিয়োগ করে ${x} + ${y} − ${M} = ${x + y - M} লেখা — আগে মোট (গড় × সংখ্যা) বানাতে হয়।`,
        }),
      });
    },
  },
  {
    id: 'kids', lvl: 3, bn: 'বাবা/মা বনাম সন্তানদের বয়সের যোগফল',
    gen() {
      for (;;) {
        const c = pick([2, 3]), p = pick([1, 1, 2]), k = p + ri(1, 3), n = ri(4, 30), num = n * (c * p - 1), den = k - p;
        if (num % den) continue;
        const S = num / den, M = k * S;
        if (S < 3 * c || M < 26 || M > 75) continue;
        const man = Math.random() < 0.5, [wE, hE, wB] = man ? ['man', 'his', 'লোকটির'] : ['woman', 'her', 'মহিলার'];
        const kk = k === 2 ? 'twice' : `${k} times`, cn = c === 2 ? 'two' : 'three', askS = Math.random() < 0.3;
        return mk({
          en: `A ${wE}'s present age is ${kk} the sum of the ages of ${hE} ${cn} children. After ${n} years, ${hE} age will be ${p === 1 ? 'equal to' : 'twice'} the sum of the ages of ${hE} children. Find ${askS ? `the present sum of the children's ages` : `the ${wE}'s present age`}.`,
          bn: `একজন ${man ? 'লোকের' : 'মহিলার'} বর্তমান বয়স তার ${c}টি সন্তানের বয়সের যোগফলের ${k} গুণ। ${n} বছর পরে তার বয়স হবে সন্তানদের বয়সের যোগফলের ${p === 1 ? 'সমান' : '2 গুণ'}। ${askS ? 'সন্তানদের বর্তমান বয়সের যোগফল' : `${wB} বর্তমান বয়স`} কত?`,
          ans: askS ? S : M, unit: ' yrs', wrong: askS ? [M, n, S + c * n, 2 * S] : [S, M + n, k * n, M + c * n],
          steps: [
            `সন্তানদের বয়সের যোগফল এখন S ধরি → ${wB} বয়স ${k}S`,
            `${n} বছর পরে ${wB} বয়স ${k}S + ${n}; ${c} সন্তানের প্রত্যেকে ${n} বছর বড় → যোগফল S + ${c * n}`,
            `${k}S + ${n} = ${p === 1 ? '' : p}${p === 1 ? `S + ${c * n}` : `(S + ${c * n})`}`,
            `${cx(den)}S = ${p * c * n} − ${n} = ${num} → S = ${S}`,
            askS ? `সন্তানদের বর্তমান বয়সের যোগফল = ${S} বছর` : `${wB} বর্তমান বয়স = ${k} × ${S} = ${M} বছর`,
          ],
          trick: `n বছরে ${c} সন্তানের যোগফল বাড়ে ${c} × n, শুধু n নয় — এখানেই সবাই ভুল করে।`,
          explain: EX({
            g: `এখন ${wB} বয়স = ${k} × (${c} সন্তানের বয়সের যোগফল); ${n} বছর পরে ${wB} বয়স = ${p === 1 ? '' : '2 × '}(সন্তানদের যোগফল)।`,
            t: askS ? 'সন্তানদের বর্তমান বয়সের যোগফল।' : `${wB} বর্তমান বয়স।`,
            r: `সন্তানদের বর্তমান যোগফল S ধরি, তাহলে ${wB} বয়স ${k}S। ${n} বছর পরে ${wB} বয়স বাড়বে মাত্র ${n}, কিন্তু ${c}টি সন্তানের প্রত্যেকে ${n} বছর বড় হবে, তাই তাদের যোগফল বাড়বে ${c} × ${n} = ${c * n}।`,
            s: [`${n} বছর পরে ${wB} বয়স = ${k}S + ${n}; সন্তানদের যোগফল = S + ${c * n}।`, `শর্ত: ${k}S + ${n} = ${p === 1 ? `S + ${c * n}` : `2(S + ${c * n}) = 2S + ${2 * c * n}`}।`, `S এক দিকে: ${k}S − ${p === 1 ? '' : 2}S = ${p * c * n} − ${n} → ${cx(den)}S = ${num}।`, `S = ${num} ÷ ${den} = ${S}।`, askS ? `সন্তানদের বর্তমান যোগফল = ${S} বছর।` : `${wB} বয়স = ${k} × ${S} = ${M} বছর।`],
            a: YR(askS ? S : M),
            c: `${n} বছর পরে ${wB} ${M + n}, সন্তানদের যোগফল ${S} + ${c * n} = ${S + c * n}; ${p === 1 ? `${M + n} = ${S + c * n}` : `2 × ${S + c * n} = ${2 * (S + c * n)} = ${M + n}`} ✓`,
            m: `সন্তানদের যোগফলে শুধু ${n} যোগ করা (${c} × ${n} = ${c * n} নয়) — প্রত্যেক সন্তানই বড় হয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'interval', lvl: 2, bn: 'সমান ব্যবধানে জন্মানো সন্তানদের বয়স',
    gen() {
      const N = pick([3, 4, 5, 6]), g = ri(2, 5), y = ri(1, 14), eld = Math.random() < 0.5, S = N * y + (g * N * (N - 1)) / 2, E = y + (N - 1) * g, ans = eld ? E : y;
      const ages = Array.from({ length: N }, (_, i) => y + i * g), kid = pick([['children', 'সন্তান'], ['brothers', 'ভাই'], ['sisters', 'বোন']]);
      const series = ages.map((_, i) => (i ? `x + ${i * g}` : 'x')).join(', ');
      return mk({
        en: `The sum of the ages of ${N} ${kid[0]}, born at intervals of ${g} years each, is ${S} years. What is the age of the ${eld ? 'eldest' : 'youngest'} ${kid[0].replace(/ren$|s$/, '')}?`,
        bn: `${g} বছর অন্তর জন্মানো ${N} জন ${kid[1]}-এর বয়সের যোগফল ${S} বছর। ${eld ? 'সবচেয়ে বড়' : 'সবচেয়ে ছোট'} জনের বয়স কত?`,
        ans, unit: ' yrs', wrong: [Math.round(S / N), eld ? E - g : y + g, eld ? y : E, eld ? E + g : y + 2 * g],
        steps: [`সবচেয়ে ছোট x ধরি → বয়স ${series}`, `যোগফল = ${N}x + ${g} × (0 + 1 + … + ${N - 1}) = ${N}x + ${(g * N * (N - 1)) / 2}`, `${N}x = ${S} − ${(g * N * (N - 1)) / 2} = ${N * y} → x = ${y}`, eld ? `বড় = ${y} + ${N - 1} × ${g} = ${E} বছর` : `ছোট = ${y} বছর`],
        trick: N % 2 ? `বিজোড় সংখ্যক হলে মাঝের জন = ${S} ÷ ${N} = ${S / N}; সেখান থেকে ${g} করে এগোও/পিছোও।` : `গড় ${f(S / N)} = মাঝের দুজনের গড়; সবচেয়ে ছোট = গড় − ${f(((N - 1) * g) / 2)}।`,
        explain: EX({
          g: `${N} জন ${kid[1]}, প্রত্যেকে আগের জনের ${g} বছর পরে জন্মেছে; সবার বয়সের যোগফল ${S}।`,
          t: `${eld ? 'সবচেয়ে বড়' : 'সবচেয়ে ছোট'} জনের বয়স।`,
          r: `"${g} বছর অন্তর জন্ম" মানে পরপর দুজনের বয়সের পার্থক্য ${g}। সবচেয়ে ছোট x হলে বয়সগুলো ${series} — একটা সমান্তর শ্রেণি। Formula: Sum = N·x + g × (0 + 1 + … + (N − 1)) = N·x + g·N(N − 1)/2।`,
          s: [`বাড়তি অংশ = ${g} × (${Array.from({ length: N }, (_, i) => i).join(' + ')}) = ${g} × ${(N * (N - 1)) / 2} = ${(g * N * (N - 1)) / 2}।`, `যোগফল: ${N}x + ${(g * N * (N - 1)) / 2} = ${S}।`, `${N}x = ${S} − ${(g * N * (N - 1)) / 2} = ${N * y} → x = ${N * y} ÷ ${N} = ${y}।`, eld ? `সবচেয়ে বড় = x + ${N - 1} × ${g} = ${y} + ${(N - 1) * g} = ${E} বছর।` : `সবচেয়ে ছোট = x = ${y} বছর।`],
          a: YR(ans),
          c: `বয়স ${ages.join(', ')}; যোগফল = ${ages.join(' + ')} = ${S} ✓`,
          m: `যোগফল ÷ ${N} = ${f(S / N)}-কে উত্তর ভাবা — ওটা গড় বয়স (মাঝামাঝি জন), সবচেয়ে ${eld ? 'বড়' : 'ছোট'} জন নয়।`,
          q: `গড় = ${S} ÷ ${N} = ${f(S / N)} = মাঝখানের বয়স; সবচেয়ে ছোট = গড় − ${f(((N - 1) * g) / 2)}, সবচেয়ে বড় = গড় + ${f(((N - 1) * g) / 2)}।`,
        }),
      });
    },
  },
  {
    id: 'ratiodiff', lvl: 1, bn: 'অনুপাত ও পার্থক্য থেকে বয়স',
    gen() {
      let [p, q] = coprime(1, 9);
      if (p > q) [p, q] = [q, p];
      const k = ri(2, 9), D = (q - p) * k, [X, Y] = pick(NM), first = Math.random() < 0.5, ans = (first ? p : q) * k;
      return mk({
        en: `The ages of ${X} and ${Y} are in the ratio ${p} : ${q}. If ${Y} is ${D} years older than ${X}, find the age of ${first ? X : Y}.`,
        bn: `${NMB[X]} ও ${NMB[Y]}-এর বয়সের অনুপাত ${p} : ${q}। ${NMB[Y]} যদি ${NMB[X]}-এর চেয়ে ${D} বছরের বড় হয়, তবে ${NMB[first ? X : Y]}-এর বয়স কত?`,
        ans, unit: ' yrs', wrong: [(first ? q : p) * k, (first ? p : q) * D, D + (first ? p : q), (p + q) * k],
        steps: [`বয়স ${p}x ও ${q}x`, `পার্থক্য: ${q}x − ${p}x = ${cx(q - p)}x = ${D}`, `x = ${D} ÷ ${q - p} = ${k}`, `${NMB[first ? X : Y]} = ${first ? p : q} × ${k} = ${ans} বছর`],
        trick: `পার্থক্যের ভাগ ${q} − ${p} = ${q - p} = ${D} বছর → 1 ভাগ ${k}; চাওয়া ভাগ দিয়ে গুণ।`,
        explain: EX({
          g: `${NMB[X]} : ${NMB[Y]} = ${p} : ${q}; ${NMB[Y]} ${NMB[X]}-এর চেয়ে ${D} বছরের বড়।`,
          t: `${NMB[first ? X : Y]}-এর বয়স।`,
          r: `বয়স ${p}x ও ${q}x ধরি। দুজনের পার্থক্য ${q}x − ${p}x = ${q - p}x — মানে পার্থক্যটা ${q - p} ভাগের সমান। পার্থক্য দেওয়া আছে, তাই 1 ভাগ বের করা যায়। Formula: 1 part = Difference ÷ (q − p)।`,
          s: [`পার্থক্য: ${q}x − ${p}x = ${cx(q - p)}x।`, `${cx(q - p)}x = ${D} → x = ${D} ÷ ${q - p} = ${k}।`, `${NMB[first ? X : Y]}-এর ভাগ ${first ? p : q}টা → বয়স = ${first ? p : q} × ${k} = ${ans} বছর।`],
          a: YR(ans),
          c: `${NMB[X]} = ${p * k}, ${NMB[Y]} = ${q * k}; ${q * k} − ${p * k} = ${D} ✓, ${p * k} : ${q * k} = ${p} : ${q} ✓`,
          m: `পার্থক্যকে যোগফল ভেবে ${D} ÷ ${p + q} করা, বা পার্থক্যটাকেই ভাগ দিয়ে গুণ করে ${(first ? p : q) * D} লেখা।`,
        }),
      });
    },
  },
  {
    id: 'whenratio', lvl: 2, bn: 'কত বছর পরে/আগে অনুপাত c : d',
    gen() {
      for (;;) {
        const B = ri(5, 30), A = B + ri(3, 25), n = ri(2, 15), fut = Math.random() < 0.5;
        if (!fut && B - n < 2) continue;
        const [c, d] = red(fut ? A + n : A - n, fut ? B + n : B - n);
        if (Math.max(c, d) > 13) continue;
        const [X, Y] = pick(NM), part = (A - B) / (c - d);
        return mk({
          en: `The present ages of ${X} and ${Y} are ${A} years and ${B} years respectively. ${fut ? `After how many years will the ratio of their ages be ${c} : ${d}?` : `How many years ago was the ratio of their ages ${c} : ${d}?`}`,
          bn: `${NMB[X]} ও ${NMB[Y]}-এর বর্তমান বয়স যথাক্রমে ${A} বছর ও ${B} বছর। ${fut ? `কত বছর পরে তাদের বয়সের অনুপাত ${c} : ${d} হবে?` : `কত বছর আগে তাদের বয়সের অনুপাত ${c} : ${d} ছিল?`}`,
          ans: n, unit: ' yrs', wrong: [n + (A - B), Math.abs(c * part - B) || n + 1, 2 * n, n + c - d + 1],
          steps: [fut ? `${d}(${A} + n) = ${c}(${B} + n)` : `${d}(${A} − n) = ${c}(${B} − n)`, fut ? `${d * A} + ${d}n = ${c * B} + ${c}n` : `${d * A} − ${d}n = ${c * B} − ${c}n`, fut ? `${cx(c - d)}n = ${d * A - c * B}` : `${cx(c - d)}n = ${c * B - d * A}`, `n = ${n} বছর`],
          trick: `পার্থক্য ${A - B} = ${c - d} ভাগ → 1 ভাগ ${f(part)}; তখন ${NMB[X]} = ${c} × ${f(part)} = ${f(c * part)}, তাই n = ${fut ? `${f(c * part)} − ${A}` : `${A} − ${f(c * part)}`} = ${n}।`,
          explain: EX({
            g: `${NMB[X]} = ${A} বছর, ${NMB[Y]} = ${B} বছর (এখন)।`,
            t: `কত বছর ${fut ? 'পরে' : 'আগে'} অনুপাত ${c} : ${d} ${fut ? 'হবে' : 'ছিল'}।`,
            r: `n বছর ${fut ? 'পরে দুজনের বয়সেই n যোগ' : 'আগে দুজনের বয়স থেকেই n বিয়োগ'} হবে, তারপর অনুপাত সমান ধরে আড়গুণ। আরেকটা উপায়: বয়সের পার্থক্য ${A} − ${B} = ${A - B} কখনো বদলায় না, আর অনুপাত ${c} : ${d}-এ পার্থক্য ${c - d} ভাগ — তাই 1 ভাগ = ${A - B} ÷ ${c - d}।`,
            s: [fut ? `(${A} + n) / (${B} + n) = ${c} / ${d} → আড়গুণ: ${d}(${A} + n) = ${c}(${B} + n)।` : `(${A} − n) / (${B} − n) = ${c} / ${d} → আড়গুণ: ${d}(${A} − n) = ${c}(${B} − n)।`, fut ? `খুলি: ${d * A} + ${d}n = ${c * B} + ${c}n।` : `খুলি: ${d * A} − ${d}n = ${c * B} − ${c}n।`, fut ? `n এক দিকে: ${c}n − ${d}n = ${d * A} − ${c * B} → ${cx(c - d)}n = ${d * A - c * B}।` : `n এক দিকে: ${c}n − ${d}n = ${c * B} − ${d * A} → ${cx(c - d)}n = ${c * B - d * A}।`, `n = ${fut ? d * A - c * B : c * B - d * A} ÷ ${c - d} = ${n}।`],
            a: YR(n),
            c: fut ? `${n} বছর পরে ${A + n} : ${B + n} = ${rt(A + n, B + n)} ✓` : `${n} বছর আগে ${A - n} : ${B - n} = ${rt(A - n, B - n)} ✓`,
            m: `শুধু একজনের বয়সে n ${fut ? 'যোগ' : 'বিয়োগ'} করা, বা 1 ভাগ পেয়ে সেটাকেই উত্তর ভাবা — 1 ভাগ ${f(part)}, কিন্তু উত্তর হলো বয়সের বদল।`,
            q: `পার্থক্যের কৌশল: 1 ভাগ = ${A - B} ÷ ${c - d} = ${f(part)}; তখন ${NMB[X]} = ${c} × ${f(part)} = ${f(c * part)} → n = ${fut ? `${f(c * part)} − ${A}` : `${A} − ${f(c * part)}`} = ${n}।`,
          }),
        });
      }
    },
  },
];

const FIG_TL =`<svg viewBox="0 0 360 130" role="img" aria-label="সময়রেখা: n বছর আগে, এখন, n বছর পরে"><path d="M20 60H340" stroke="currentColor" stroke-width="2.5"/><g stroke="currentColor" stroke-width="2.5"><path d="M60 50V70"/><path d="M300 50V70"/></g><path d="M180 45V75" stroke="var(--c)" stroke-width="4"/><g fill="currentColor" font-size="15" text-anchor="middle"><text x="60" y="35">n বছর আগে</text><text x="180" y="30" fill="var(--c)">এখন</text><text x="300" y="35">n বছর পরে</text><text x="60" y="98">x − n</text><text x="180" y="98" fill="var(--c)">x</text><text x="300" y="98">x + n</text><text x="180" y="124" font-size="13">দুজনের বয়সের পার্থক্য সবসময় একই</text></g></svg>`;

const lessons = [
  {
    t: 'বয়সের অঙ্কের মূল নিয়ম', lvl: 1, drill: ['sumdiff', 'ratiosum', 'ratiodiff', 'born'],
    explain: [
      'বয়সের অঙ্কে তিনটে সময় থাকে: "এখন" (present), "n বছর আগে" (n years ago) আর "n বছর পরে" (n years hence / after n years)। একটা সরলরেখা আঁকো — বাঁদিকে অতীত, মাঝে এখন, ডানদিকে ভবিষ্যৎ। কারো বর্তমান বয়স x হলে n বছর পরে সে x + n, আর n বছর আগে সে ছিল x − n। যেমন রিনার বয়স এখন 12; 5 বছর পরে 12 + 5 = 17, 5 বছর আগে 12 − 5 = 7।',
      'সবচেয়ে কাজের সত্য: দুজনের বয়সের পার্থক্য (difference) কখনো বদলায় না। কারণ প্রতি বছর দুজনেই ঠিক 1 বছর করে বড় হয়। বাবা 40, ছেলে 10 হলে পার্থক্য 30; 5 বছর পরে 45 আর 15 — পার্থক্য এখনো 30। তাই সন্তানের জন্মের সময় বাবা/মায়ের যে বয়স ছিল, সেটাই চিরকালের পার্থক্য (জন্মের দিনে সন্তানের বয়স 0)।',
      'যোগফল (sum) S আর পার্থক্য (difference) D দেওয়া থাকলে: ছোটজনকে x ধরলে বড়জন x + D, তাই x + x + D = S → 2x = S − D। Formula: Smaller = (S − D)/2, Larger = (S + D)/2। ছোট উদাহরণে দেখো — 7 আর 3: যোগফল 10, পার্থক্য 4; (10 − 4)/2 = 3 আর (10 + 4)/2 = 7 ✓। যুক্তি: যোগফল থেকে বাড়তি D কেটে দিলে দুজন সমান হয়ে যায়, তখন অর্ধেক করলেই ছোটজন।',
      'অনুপাত (ratio) p : q দিলে বয়স px ও qx ধরো, এখানে x = 1 ভাগের মান (কত বছরে এক ভাগ)। যোগফল S দিলে (p + q)x = S → x = S/(p + q); পার্থক্য D দিলে (q − p)x = D → x = D/(q − p)। মনে রাখো, p আর q নিজেরা বয়স নয় — 2 : 3 মানে বয়স 2 বছর আর 3 বছর নয়, 2 ভাগ আর 3 ভাগ।',
      'কবে কোনটা: প্রশ্নে "older than / younger than" থাকলে পার্থক্যের নিয়ম; "ratio" থাকলে px, qx; "when … was born" থাকলে জন্মের সময়ের বয়স = পার্থক্য। সাধারণ ভুল: কার বয়স চাইছে (বড়, ছোট, এখন না পরে) শেষে মিলিয়ে না দেখা, আর অনুপাতের সংখ্যাকে আসল বয়স ভাবা।',
    ],
    points: [
      'বর্তমান বয়স x হলে n বছর পরে x + n, n বছর আগে x − n।',
      'n বছর পরে সবার বয়স ঠিক n করে বাড়ে।',
      'দুজনের বয়সের পার্থক্য কখনো বদলায় না — সন্তানের জন্মের সময় বাবা/মায়ের বয়সই সেই পার্থক্য।',
      'প্রতি বছর একটি দলের মোট বয়স বাড়ে সদস্য-সংখ্যার সমান।',
      '"দশক" = 10 বছর।',
    ],
    fig: FIG_TL,
    formula: ['Age after n years = x + n', 'Age n years ago = x − n', 'Difference (A − B) = constant', 'Smaller = (S − D)/2, Larger = (S + D)/2 (S = sum, D = difference)', 'Ratio p : q → ages px, qx; x = S/(p + q) or x = D/(q − p)'],
    exs: [
      { q: 'রাম শ্যামের চেয়ে 6 বছরের বড়। দুজনের বয়সের যোগফল 40। রামের বয়স কত?', steps: ['Formula: Larger = (S + D)/2, যেখানে S = যোগফল = 40, D = পার্থক্য = 6।', 'কেন: শ্যাম = x ধরলে রাম = x + 6, তাই x + (x + 6) = 40।', '2x + 6 = 40 → দুদিক থেকে 6 বাদ: 2x = 34 → x = 17, মানে শ্যাম 17।', 'রাম = 17 + 6 = 23 বছর (Formula দিয়েও (40 + 6)/2 = 46/2 = 23)।', 'উত্তর: রাম 23 বছর। চেক: 23 + 17 = 40 ✓, 23 − 17 = 6 ✓'] },
      { q: 'A ও B-এর বয়সের অনুপাত 4 : 7, আর যোগফল 55। B-এর বয়স কত?', steps: ['অনুপাত 4 : 7 মানে বয়স 4x ও 7x (x = 1 ভাগ)।', 'যোগফল: 4x + 7x = 11x = 55।', 'x = 55 ÷ 11 = 5, মানে 1 ভাগ = 5 বছর।', 'B = 7 × 5 = 35 বছর (A = 4 × 5 = 20)।', 'উত্তর: 35 বছর। চেক: 20 + 35 = 55 ✓, 20 : 35 = 4 : 7 ✓'] },
      { q: 'ছেলের জন্মের সময় বাবার বয়স ছিল 30। এখন বাবা ছেলের 4 গুণ। ছেলের বয়স কত?', steps: ['জন্মের সময় ছেলে 0, বাবা 30 → পার্থক্য 30, এটা চিরকাল একই।', 'এখন ছেলে x, বাবা 4x; পার্থক্য 4x − x = 3x।', '3x = 30 → x = 30 ÷ 3 = 10।', 'উত্তর: ছেলে 10 বছর (বাবা 40)। চেক: 40 − 10 = 30 ✓, 40 = 4 × 10 ✓'] },
    ],
  },
  {
    t: 'কত বছর আগে বা পরে k গুণ', lvl: 1, drill: ['when', 'self'],
    explain: [
      'এই ধরনের প্রশ্নে দুজনের বর্তমান বয়স জানা, কিন্তু "কবে" একজন অন্যজনের k গুণ ছিল বা হবে সেটা অজানা। অজানা বছরটাকে n ধরো। Lesson 1-এর মূল কথাই এখানে কাজ করে: n বছর পরে দুজনেরই বয়সে n যোগ, n বছর আগে দুজনেরই বয়স থেকে n বিয়োগ।',
      'পরে হলে: A + n = k(B + n)। bracket খুলে A + n = kB + kn → A − kB = kn − n = (k − 1)n → n = (A − kB)/(k − 1)। আগে হলে: A − n = k(B − n) → n = (kB − A)/(k − 1)। এখানে A = বড়জনের বর্তমান বয়স, B = ছোটজনের, k = কত গুণ। ছোট সংখ্যায় দেখো: A = 30, B = 10, কবে 2 গুণ? n = (30 − 20)/(2 − 1) = 10 বছর পরে → 40 আর 20 ✓।',
      'একই ধাঁচের আরেকটা প্রশ্ন একজন মানুষের নিজের দুই সময়ের বয়স নিয়ে: "n বছর পরের বয়স m বছর আগের বয়সের k গুণ"। বর্তমান বয়স x ধরলে x + n = k(x − m) → x = (n + km)/(k − 1)।',
      'Formula-য় উত্তর ঋণাত্মক এলে বুঝবে ঘটনাটা উল্টো দিকে (পরের বদলে আগে)। শর্টকাট: MCQ-তে অপশন থেকে একটা n নিয়ে দুজনের বয়সেই যোগ/বিয়োগ করে দেখো k গুণ হয় কিনা — এটা কাজ করে কারণ ঠিক উত্তর শর্তটা অবশ্যই মেলাবে।',
      'সাধারণ ভুল: শুধু একজনের বয়স বদলানো (সময় দুজনের জন্যই সমান যায়), আর bracket খোলার সময় k দিয়ে দুটো পদকেই গুণ না করা।',
    ],
    points: [
      'অজানা বছর n ধরো; দুজনের বয়সেই n যোগ (পরে) বা বিয়োগ (আগে) করো।',
      'A + n = k(B + n) থেকে n = (A − kB)/(k − 1)।',
      'A − n = k(B − n) থেকে n = (kB − A)/(k − 1)।',
      'উত্তর ঋণাত্মক এলে প্রশ্নের দিক (আগে/পরে) উল্টো।',
    ],
    formula: ['After n years: A + n = k(B + n) → n = (A − kB)/(k − 1)', 'n years ago: A − n = k(B − n) → n = (kB − A)/(k − 1)', 'Own age: x + n = k(x − m) → x = (n + km)/(k − 1)'],
    exs: [
      { q: 'বাবা 50, ছেলে 20। কত বছর আগে বাবা ছেলের 4 গুণ ছিলেন?', steps: ['Formula: n years ago → A − n = k(B − n), এখানে A = 50, B = 20, k = 4।', 'সমীকরণ: 50 − n = 4(20 − n)।', 'ডানদিক খুলি: 4 × 20 − 4n = 80 − 4n।', 'n এক দিকে: 4n − n = 80 − 50 → 3n = 30।', 'n = 30 ÷ 3 = 10 বছর আগে।', 'চেক: 10 বছর আগে বাবা 40, ছেলে 10; 40 = 4 × 10 ✓'] },
      { q: '12 বছর পরে একজনের বয়স হবে 4 বছর আগের বয়সের 3 গুণ। বর্তমান বয়স কত?', steps: ['বর্তমান বয়স x; 12 বছর পরে x + 12, 4 বছর আগে x − 4।', 'শর্ত: x + 12 = 3(x − 4)।', 'খুলি: x + 12 = 3x − 12।', 'x এক দিকে: 12 + 12 = 3x − x → 2x = 24।', 'x = 12 বছর।', 'চেক: 4 বছর আগে 8, 12 বছর পরে 24; 24 = 3 × 8 ✓'] },
    ],
  },
  {
    t: 'অনুপাতের অঙ্ক', lvl: 2, drill: ['future', 'after', 'ago', 'ratio3', 'prodage', 'whenratio'],
    explain: [
      'Lesson 1-এ অনুপাত p : q থেকে বয়স px, qx ধরতে শিখেছি। এখন অনুপাতের সাথে সময় যোগ হয়: "এখন 3 : 5, 10 বছর পরে 5 : 7"। চাবিকাঠি: সময় গেলে আসল বয়স (px, qx) বদলায়, অনুপাতের সংখ্যা নয়। তাই n বছর পরের বয়স (px + n) ও (qx + n) লিখি।',
      'তখনকার অনুপাত c : d হলে (px + n)/(qx + n) = c/d। দুটো ভগ্নাংশ সমান হলে আড়গুণ (cross multiply) করা যায় — কারণ a/b = c/d মানে দুদিককে bd দিয়ে গুণ করলে ad = bc। তাই d(px + n) = c(qx + n), এটা x-এর একঘাত সমীকরণ। n বছর আগের জন্য + এর জায়গায় −।',
      'উদাহরণ: এখন 3 : 5, 10 বছর পরে 5 : 7। 7(3x + 10) = 5(5x + 10) → 21x + 70 = 25x + 50 → 4x = 20 → x = 5 → বয়স 15 ও 25। মিলিয়ে দেখি: 25 : 35 = 5 : 7 ✓। উল্টো প্রশ্ন — বয়স জানা, "কত বছর পরে অনুপাত c : d" — একই আড়গুণ, শুধু অজানা n।',
      'অন্য রূপ: (১) গুণফল দিলে px × qx = pq·x² = গুণফল → x = √(গুণফল/pq) — x² আসে, বর্গমূল নিতে ভুলো না। (২) তিনজন হলে যোগফল প্রতি বছর 3 করে বদলায়। (৩) A : B = a : b, B : C = c : d দিলে B-কে দুই অনুপাতে সমান করো: A : B : C = ac : bc : bd।',
      'শর্টকাট ও কেন চলে: বয়সের পার্থক্য স্থির, তাই অনুপাতের পার্থক্যের ভাগ (q − p আর d − c) সমান করে নিলে একই "1 ভাগ" দুই সময়ে একই বয়স বোঝায় — এই কৌশল Lesson 6-এ বিস্তারিত। সাধারণ ভুল: 3 : 5-এর সাথে সরাসরি 10 যোগ করে 13 : 15 লেখা।',
    ],
    points: [
      'অনুপাত p : q দিলে বয়স ধরো px ও qx।',
      'n বছর পরের অনুপাত দিলে (px + n) : (qx + n) লিখে আড়াআড়ি গুণ করো।',
      'অনুপাতের সংখ্যার সাথে সরাসরি বছর যোগ করা যায় না।',
      'গুণফল দিলে pq·x² = গুণফল → x = √(গুণফল/pq)।',
      'তিনজনের যোগফল প্রতি বছর 3 করে বদলায়; A : B ও B : C থেকে A : B : C = ac : bc : bd।',
    ],
    formula: ['(px + n)/(qx + n) = c/d → d(px + n) = c(qx + n)', 'A : B : C = ac : bc : bd', 'Product: pq·x² = P → x = √(P/pq)'],
    exs: [
      { q: 'বর্তমান অনুপাত 3 : 5; 10 বছর পর 5 : 7। বর্তমান বয়স কত?', steps: ['বর্তমান বয়স 3x ও 5x; 10 বছর পরে দুজনেরই 10 বাড়ে: 3x + 10 ও 5x + 10।', 'শর্ত: (3x + 10)/(5x + 10) = 5/7।', 'আড়গুণ: 7(3x + 10) = 5(5x + 10) → 21x + 70 = 25x + 50।', 'x এক দিকে: 70 − 50 = 25x − 21x → 4x = 20 → x = 5।', 'বয়স = 3 × 5 = 15 ও 5 × 5 = 25 বছর।', 'চেক: 10 বছর পরে 25 : 35 = 5 : 7 ✓'] },
      { q: 'A : B : C = 2 : 3 : 4; 5 বছর আগে তাদের বয়সের যোগফল ছিল 57। B-এর বর্তমান বয়স?', steps: ['বয়স 2x, 3x, 4x → বর্তমান যোগফল 9x।', '5 বছর আগে তিনজনেই 5 করে ছোট ছিল, তাই যোগফল কম ছিল 3 × 5 = 15।', 'বর্তমান যোগফল = 57 + 15 = 72।', '9x = 72 → x = 8।', 'B = 3 × 8 = 24 বছর।', 'চেক: বয়স 16, 24, 32; 5 বছর আগে 11 + 19 + 27 = 57 ✓'] },
    ],
  },
  {
    t: '"গুণ" এর অঙ্ক (বাবা-ছেলে)', lvl: 2, drill: ['times', 'linear', 'decade', 'three'],
    explain: [
      '"বাবার বয়স ছেলের 3 গুণ" মানে ছেলে x হলে বাবা 3x। যার সাথে তুলনা হচ্ছে (ছেলে), তাকেই x ধরলে ভগ্নাংশ আসে না। তিনজনের শৃঙ্খলে (A, B-এর চেয়ে বড়; B, C-এর দ্বিগুণ) শৃঙ্খলের শেষজনকে (C) x ধরো।',
      'এখন m গুণ, n বছর পরে p গুণ: mx + n = p(x + n)। Lesson 2-এর মতোই দুজনের বয়সেই n যোগ। খুলে mx + n = px + pn → (m − p)x = (p − 1)n → Son = n(p − 1)/(m − p)। কেন এই formula সত্য: বাঁদিকে বাবার ভবিষ্যৎ বয়স, ডানদিকে ছেলের ভবিষ্যৎ বয়সের p গুণ — দুটো সমান, বাকিটা শুধু সাজানো। উদাহরণ: m = 3, p = 2, n = 15 → ছেলে = 15 × 1/1 = 15, বাবা 45; 15 বছর পরে 60 = 2 × 30 ✓।',
      '"k গুণের চেয়ে b বেশি" ধরনের শর্ত হলে বাবা = kx + b লেখো। দুটো শর্ত দুই আলাদা সময়ের হলে (যেমন "এক দশক আগে" আর "n বছর পরে"), ছেলের বর্তমান বয়স x ধরে প্রথম শর্ত থেকে বাবার বর্তমান বয়স x দিয়ে বের করো, তারপর দ্বিতীয় শর্তে বসাও।',
      'সাধারণ ভুল: n বছর পরে শুধু বাবার বয়সে n যোগ করা; x পেয়েই সেটা উত্তর লেখা যখন প্রশ্ন বাবার বয়স চাইছে; "দশক" = 10 বছর ভুলে যাওয়া।',
    ],
    points: [
      '"বাবা ছেলের m গুণ" → ছেলে x, বাবা mx।',
      'n বছর পরের শর্তে দুজনের বয়সেই n যোগ করো।',
      'বাবা এখন m গুণ, n বছর পর p গুণ হলে ছেলের বয়স = n(p − 1)/(m − p)।',
      'দুই শর্ত দুই সময়ে (যেমন 10 বছর আগে ও n বছর পরে) হলে ছেলের বর্তমান বয়স x ধরে দুটো শর্ত থেকে বাবার বয়স লেখো ও সমান করো।',
    ],
    formula: ['mx + n = p(x + n)', 'Son = n(p − 1)/(m − p)'],
    exs: [
      { q: 'বাবা ছেলের 3 গুণ; 15 বছর পর বাবা ছেলের 2 গুণ হবে। বাবার বয়স কত?', steps: ['ছেলে x, বাবা 3x (এখন)।', '15 বছর পরে: বাবা 3x + 15, ছেলে x + 15; শর্ত 3x + 15 = 2(x + 15)।', 'খুলি: 3x + 15 = 2x + 30।', 'x এক দিকে: 3x − 2x = 30 − 15 → x = 15।', 'বাবা = 3 × 15 = 45 বছর।', 'চেক: 15 বছর পরে 60 আর 30, 60 = 2 × 30 ✓ (Formula: n(p − 1)/(m − p) = 15 × 1/1 = 15 ✓)'] },
      { q: 'এক দশক আগে বাবা ছেলের 4 গুণ ছিলেন; 10 বছর পরে হবেন 2 গুণ। ছেলের বর্তমান বয়স?', steps: ['ছেলের বর্তমান বয়স x।', '10 বছর আগে: বাবা − 10 = 4(x − 10) = 4x − 40 → বাবা = 4x − 30।', '10 বছর পরে: (4x − 30) + 10 = 2(x + 10) → 4x − 20 = 2x + 20।', '2x = 40 → x = 20।', 'ছেলে 20 বছর, বাবা = 4 × 20 − 30 = 50।', 'চেক: 10 বছর আগে 40 = 4 × 10 ✓; 10 বছর পরে 60 = 2 × 30 ✓'] },
    ],
  },
  {
    t: 'পরিবারের গড় বয়স', lvl: 2, drill: ['marriage', 'youngest', 'avgfam', 'replace', 'pairavg', 'interval'],
    explain: [
      'গড় (average) মানে মোটকে সমান ভাগ করা: Average = Total ÷ N, তাই Total = Average × N। গড়ের অঙ্কে গড় দিয়ে সরাসরি কিছু করা যায় না — সবসময় আগে মোট বয়স বানাও, তারপর যোগ-বিয়োগ, শেষে আবার ভাগ।',
      'সময় গেলে মোট বয়স কত বাড়ে? N জনের প্রত্যেকে n বছর বড় হয়, তাই মোট বাড়ে N × n। যেমন 4 জনের মোট 100, 3 বছর পরে মোট 100 + 4 × 3 = 112। এই নিয়মেই বিয়ের অঙ্ক (দুজনের মোট m বছরে 2m বাড়ে) আর নতুন শিশুর অঙ্ক (আজকের মোট − পুরনোদের আজকের মোট = শিশুর বয়স)।',
      'কনিষ্ঠের জন্মের সময়ের গড়: কনিষ্ঠের বয়স y মানে y বছর আগে সে ছিল না। তখন বাকি N − 1 জনের প্রত্যেকে y ছোট। তখনকার মোট = NA − y − (N − 1)y = N(A − y), সদস্য N − 1 → গড় = N(A − y)/(N − 1)।',
      'সদস্য বদলের অঙ্ক: সদস্য সংখ্যা N একই থাকলে গড় d বদলানো মানে মোট N × d বদলানো — আর সেই পুরো বদল এসেছে একজনকে বদলানোর জন্য। তাই New = Old ± N × d। জোড়ায় জোড়ায় গড় দিলে প্রতিটা গড় × 2 = জোড়ার যোগফল; তিন জোড়া যোগ করলে প্রত্যেকে দুবার আসে।',
      'সমান ব্যবধানে জন্ম: ছোটজন x, তারপর x + g, x + 2g … — যোগফল = Nx + g·N(N − 1)/2। বিজোড় সংখ্যক হলে মাঝের জন = গড়। সাধারণ ভুল: সময়ের সাথে পুরনো সদস্যদের বয়স না বাড়ানো, আর কনিষ্ঠের জন্মের সময় N দিয়ে ভাগ করা।',
    ],
    points: [
      'মোট বয়স = গড় × সদস্য সংখ্যা।',
      'n বছর পরে N জনের মোট বয়স বাড়ে N × n।',
      'নতুন শিশুর বয়স = আজকের মোট − পুরনো সদস্যদের আজকের মোট।',
      'কনিষ্ঠের জন্মের সময় সে ছিল না — তাই তখন সদস্য একজন কম।',
      'বিয়ের সময়ের গড় থেকে: আজ দুজনের মোট = 2 × (গড় + বিয়ের পর কত বছর)।',
      'সমান ব্যবধানে জন্ম: বয়স x, x + g, x + 2g, …; বিজোড় সংখ্যক হলে মাঝের জন = গড়।',
    ],
    formula: ['Total = Average × N', 'Average at youngest birth = N(A − y)/(N − 1)', 'Replacement: New = Old ± N × (change in average)', 'Intervals: Sum = N·x + g·N(N − 1)/2'],
    exs: [
      { q: '5 সদস্যের গড় বয়স 30; কনিষ্ঠের বয়স 10। তার জন্মের সময় গড় বয়স?', steps: ['এখন মোট = 5 × 30 = 150।', 'কনিষ্ঠের 10 বছর বাদ: 150 − 10 = 140 (বাকি 4 জনের এখনকার মোট)।', '10 বছর আগে ওই 4 জন প্রত্যেকে 10 ছোট: 140 − 4 × 10 = 100।', 'তখন সদস্য 4 জন: গড় = 100 ÷ 4 = 25 বছর।', 'চেক (Formula): 5 × (30 − 10)/4 = 100/4 = 25 ✓'] },
      { q: '3 বছর আগে 5 সদস্যের গড় বয়স 17 ছিল। একটি শিশু জন্মেছে, আজ গড় আগের মতোই 17। শিশুর বয়স?', steps: ['3 বছর আগে মোট = 5 × 17 = 85।', 'আজ ওই 5 জনের মোট = 85 + 5 × 3 = 100 (প্রত্যেকে 3 বছর বড়)।', 'আজ 6 জনের মোট = 6 × 17 = 102।', 'শিশু = 102 − 100 = 2 বছর।', 'চেক: 102 ÷ 6 = 17 ✓, আর 2 < 3 তাই শিশু ওই 3 বছরের মধ্যেই জন্মেছে ✓'] },
    ],
  },
  {
    t: 'দুই সময়ের অনুপাত: পার্থক্য সমান করার কৌশল', lvl: 3, drill: ['pastfut', 'after', 'ago', 'whenratio'],
    explain: [
      'Lesson 3-এ আড়গুণ দিয়ে অনুপাতের অঙ্ক করেছি। কিন্তু দুটো অনুপাতই অতীত আর ভবিষ্যতের হলে (n₁ বছর আগে a : b, n₂ বছর পরে c : d) সমীকরণ লম্বা হয়। দ্রুত উপায় আসে Lesson 1-এর সত্য থেকে: বয়সের পার্থক্য কখনো বদলায় না।',
      'a : b-তে পার্থক্য (a − b) ভাগ, c : d-তে (c − d) ভাগ। দুটো "পার্থক্যের ভাগ" সমান করে নাও (LCM দিয়ে গুণ করে)। এখন দুই অনুপাতে 1 ভাগ একই সংখ্যক বছর, কারণ একই পার্থক্য সমান সংখ্যক ভাগে লেখা। তারপর একই ব্যক্তির ভাগ যতটা বাড়ল, সেটা = মাঝের মোট সময় n₁ + n₂। Formula: 1 part = (n₁ + n₂)/(change in parts)।',
      'উদাহরণ: 6 বছর আগে 5 : 3, 6 বছর পরে 4 : 3। পার্থক্য 2 ভাগ ও 1 ভাগ → দ্বিতীয়টাকে 2 দিয়ে গুণ: 8 : 6। P 5 ভাগ থেকে 8 ভাগ = 3 ভাগ = 6 + 6 = 12 বছর → 1 ভাগ = 4। P এখন = 5 × 4 + 6 = 26। আড়গুণ দিয়েও একই উত্তর আসবে, কিন্তু এভাবে মুখে মুখে হয়।',
      'কেন কাজ করে, ছোট সংখ্যায়: P = 26, Q = 18 (পার্থক্য 8)। 6 বছর আগে 20 : 12, 6 বছর পরে 32 : 24 — দুটোতেই পার্থক্য 8 = 2 ভাগ, তাই 1 ভাগ = 4। সাধারণ ভুল: পার্থক্যের ভাগ সমান না করেই 5 থেকে 4 "ভাগ কমল" ভেবে বসা, আর শেষে n₁ যোগ করতে ভুলে যাওয়া (তাহলে অতীতের বয়স আসে)।',
    ],
    points: [
      'বয়সের পার্থক্য স্থির, তাই দুটো অনুপাতের "পার্থক্যের ভাগ" সমান করে নাও।',
      'যেমন আগে 5 : 3 (পার্থক্য 2 ভাগ), পরে 4 : 3 (পার্থক্য 1 ভাগ) → পরেরটাকে 2 দিয়ে গুণ: 8 : 6।',
      'এখন একই ব্যক্তির ভাগ যতটা বদলেছে = মাঝের মোট বছর।',
      'এতে সমীকরণ ছাড়াই 1 ভাগের মান পাওয়া যায়।',
    ],
    formula: ['1 part = (n₁ + n₂)/(change in parts)', 'Present ages known: 1 part = (A − B)/(c − d)'],
    exs: [
      { q: '5 বছর আগে P : Q = 3 : 2; 5 বছর পরে হবে 5 : 4। P-এর বর্তমান বয়স?', steps: ['পার্থক্যের ভাগ: 3 − 2 = 1, 5 − 4 = 1 — আগে থেকেই সমান, তাই অনুপাত বদলাতে হবে না।', 'P 3 ভাগ থেকে 5 ভাগ হলো → 2 ভাগ বাড়ল।', 'এই বৃদ্ধি ঘটেছে 5 + 5 = 10 বছরে, তাই 2 ভাগ = 10 → 1 ভাগ = 5।', '5 বছর আগে P = 3 × 5 = 15; এখন P = 15 + 5 = 20 বছর।', 'চেক: Q এখন 2 × 5 + 5 = 15; 5 বছর আগে 15 : 10 = 3 : 2 ✓, 5 বছর পরে 25 : 20 = 5 : 4 ✓'] },
      { q: '6 বছর আগে P : Q = 5 : 3; 6 বছর পরে হবে 4 : 3। P-এর বর্তমান বয়স?', steps: ['পার্থক্যের ভাগ: 5 − 3 = 2, 4 − 3 = 1 — সমান নয়।', 'LCM 2: দ্বিতীয়টাকে 2 দিয়ে গুণ → 8 : 6 (এখন দুটোতেই পার্থক্য 2 ভাগ)।', 'P 5 ভাগ থেকে 8 ভাগ → 3 ভাগ = 6 + 6 = 12 বছর → 1 ভাগ = 4।', '6 বছর আগে P = 5 × 4 = 20; এখন P = 20 + 6 = 26 বছর।', 'চেক: Q এখন 3 × 4 + 6 = 18; 20 : 12 = 5 : 3 ✓, 32 : 24 = 4 : 3 ✓'] },
    ],
  },
  {
    t: 'কথোপকথন ও বর্গের ধাঁধা', lvl: 3, drill: ['swap', 'square', 'kids'],
    explain: [
      '"আমি যখন তোমার বয়সী ছিলাম" — বড়জন ছোটজনের এখনকার বয়সে ছিল ঠিক d বছর আগে, যেখানে d = দুজনের বয়সের পার্থক্য (Lesson 1-এর স্থির পার্থক্য)। "তুমি যখন আমার বয়সী হবে" — ছোটজন বড়জনের এখনকার বয়সে পৌঁছবে ঠিক d বছর পরে।',
      'ছোটজন B, বড়জন A = B + d। d বছর আগে ছোটজন ছিল B − d, d বছর পরে বড়জন হবে A + d = B + 2d। দুটোর ফারাক = (B + 2d) − (B − d) = 3d। তাই প্রশ্নের দুটো সংখ্যার বিয়োগফল ÷ 3 = d। উদাহরণ: তখন ছোট 4, পরে বড় 40 → 3d = 36 → d = 12 → B = 4 + 12 = 16, A = 28।',
      'বর্গের ধাঁধা: "n বছর পরের বয়স m বছর আগের বয়সের বর্গ"। m বছর আগের বয়স y ধরলে এখন y + m, n বছর পরে y + m + n, তাই y + m + n = y² — দ্বিঘাত সমীকরণ। উৎপাদকে ভাঙো (দুটো সংখ্যা যাদের গুণফল m + n আর পার্থক্য 1), ধনাত্মক মূল নাও, শেষে m যোগ করো।',
      'কয়েক সন্তানের যোগফলের অঙ্ক: c সন্তানের যোগফল n বছরে c × n বাড়ে, কারণ প্রত্যেক সন্তান n বছর বড় হয় — বাবা/মা নিজে বাড়েন শুধু n। শর্টকাট: বর্গের ধাঁধায় অপশন বসাও — (অপশন + n) পূর্ণবর্গ হবে আর তার বর্গমূল = অপশন − m। সাধারণ ভুল: 3d-এর বদলে 2d ধরা, আর বর্গের অঙ্কে y-কেই উত্তর লেখা।',
    ],
    points: [
      '"আমি যখন তোমার বয়সী ছিলাম" = d বছর আগে (d = বয়সের পার্থক্য)।',
      '"তুমি যখন আমার বয়সী হবে" = d বছর পরে।',
      'ছোটর d বছর আগের বয়স থেকে বড়র d বছর পরের বয়স পর্যন্ত ব্যবধান 3d।',
      'বয়স বর্গের শর্তে দ্বিঘাত সমীকরণ আসে; MCQ-তে অপশন বসানো দ্রুততম।',
      'c সন্তানের বয়সের যোগফল n বছরে c × n বাড়ে।',
    ],
    formula: ['3d = (elder after d years) − (younger d years ago)', 'Square: y + m + n = y² (y = age m years ago)', 'c children: their total rises by c × n in n years'],
    exs: [
      { q: 'A, B-কে বলল: "আমি যখন তোমার বয়সী ছিলাম তুমি 4 বছরের ছিলে; তুমি যখন আমার বয়সী হবে আমি হব 40।" A-র বয়স?', steps: ['পার্থক্য d; "তোমার বয়সী ছিলাম" = d বছর আগে, তখন B = B − d = 4।', '"আমার বয়সী হবে" = d বছর পরে, তখন A = A + d = B + 2d = 40।', 'বিয়োগ: (B + 2d) − (B − d) = 3d = 40 − 4 = 36 → d = 12।', 'B = 4 + 12 = 16; A = 16 + 12 = 28 বছর।', 'চেক: 12 বছর আগে A ছিল 16 (= B এখন) আর B ছিল 4 ✓; 12 বছর পরে B হবে 28 (= A এখন) আর A হবে 40 ✓'] },
      { q: '13 বছর পরে একজনের বয়স হবে 7 বছর আগের বয়সের বর্গ। বর্তমান বয়স?', steps: ['7 বছর আগের বয়স y; এখন y + 7; 13 বছর পরে y + 20।', 'শর্ত: y + 20 = y² → y² − y − 20 = 0।', 'গুণফল 20, পার্থক্য 1 — 5 আর 4: (y − 5)(y + 4) = 0।', 'y = 5 (y = −4 বয়স হতে পারে না)।', 'বর্তমান = 5 + 7 = 12 বছর।', 'চেক: 7 বছর আগে 5, 13 বছর পরে 25 = 5² ✓'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['after', 'times', 'square', 'interval', 'whenratio'],
    explain: [
      'পরীক্ষায় বয়সের প্রশ্নে সময় বাঁচানোর তিনটে বড় অস্ত্র: (১) অপশন বসানো, (২) স্থির পার্থক্যের কৌশল, (৩) তৈরি formula। প্রতিটা কেন বৈধ সেটা বুঝলে ভুলের ভয় থাকে না।',
      'অপশন বসানো: MCQ-তে ঠিক উত্তরটা অবশ্যই প্রশ্নের প্রত্যেকটা শর্ত মেলাবে। তাই অপশন থেকে বয়স নিয়ে শর্তগুলো মুখে মুখে যাচাই করো। অনুপাতের অঙ্কে আগে দেখো অপশনটা অনুপাতের ভাগ (যেমন 3-এর গুণিতক) কিনা — যেটা নয় সেটা সঙ্গে সঙ্গে বাদ।',
      'স্থির পার্থক্য: দুজনের বয়সের পার্থক্য সব সময়ে একই, তাই অনুপাতের "পার্থক্যের ভাগ" সমান করলে 1 ভাগ বের হয়। বর্তমান বয়স A, B জানা আর জানতে চাওয়া "কবে অনুপাত c : d" — 1 ভাগ = (A − B)/(c − d), তখন বড়জন = c × 1 ভাগ, আর n = সেই বয়স − A।',
      'তৈরি formula (Lesson 2, 4-এর সমীকরণ থেকেই এসেছে): Son = n(p − 1)/(m − p); n = (A − kB)/(k − 1); x = (n + km)/(k − 1); কনিষ্ঠের জন্মে গড় = N(A − y)/(N − 1); সদস্য বদল = N × d। সমান ব্যবধানের অঙ্কে গড় = মাঝের জন, সবচেয়ে ছোট = গড় − (N − 1)g/2।',
      'সতর্কতা: formula মুখস্থ করার আগে প্রতিটার উৎস সমীকরণটা একবার লিখে দেখো — প্রশ্নের শব্দ একটু বদলালে (আগে/পরে, গুণ/বেশি) formula-র চিহ্ন বদলে যায়, কিন্তু সমীকরণের পদ্ধতি একই থাকে।',
    ],
    points: [
      'অপশন বসাও: অনুপাতের ভাগের গুণিতক নয় এমন অপশন আগে বাদ দাও।',
      'বর্তমান বয়স জানা, কবে অনুপাত c : d → 1 ভাগ = (A − B)/(c − d)।',
      'বাবা এখন m গুণ, n বছর পরে p গুণ → ছেলে = n(p − 1)/(m − p)।',
      'বর্গের ধাঁধা: (অপশন + n) পূর্ণবর্গ এবং √ = অপশন − m।',
      'সমান ব্যবধান: গড় = মাঝের জন; ছোট = গড় − (N − 1)g/2।',
    ],
    formula: ['1 part = (A − B)/(c − d)', 'Son = n(p − 1)/(m − p)', 'Youngest = S/N − (N − 1)g/2'],
    exs: [
      { q: 'বয়স 40 ও 25। কত বছর পরে অনুপাত 5 : 4 হবে?', steps: ['পার্থক্য স্থির: 40 − 25 = 15।', 'অনুপাত 5 : 4-এ পার্থক্য 5 − 4 = 1 ভাগ, তাই 1 ভাগ = 15 বছর।', 'তখন বড়জন = 5 × 15 = 75, ছোটজন = 4 × 15 = 60।', 'n = 75 − 40 = 35 বছর (ছোটজনের দিক থেকেও 60 − 25 = 35 ✓)।', 'চেক: 35 বছর পরে 75 : 60 = 5 : 4 ✓'] },
      { q: '4 বছর অন্তর জন্মানো 5 ভাইবোনের বয়সের যোগফল 70। সবচেয়ে ছোটজনের বয়স?', steps: ['গড় = 70 ÷ 5 = 14 — বিজোড় সংখ্যক বলে এটাই মাঝের (3য়) জনের বয়স।', 'মাঝের জন থেকে সবচেয়ে ছোট 2 ধাপ পিছনে: 14 − 2 × 4 = 6।', 'Formula দিয়ে: ছোট = 14 − (5 − 1) × 4/2 = 14 − 8 = 6।', 'বয়স 6, 10, 14, 18, 22।', 'চেক: 6 + 10 + 14 + 18 + 22 = 70 ✓'] },
      { q: 'বাবা এখন ছেলের 4 গুণ; 6 বছর পরে হবেন 3 গুণ। ছেলের বয়স?', steps: ['Formula: Son = n(p − 1)/(m − p), m = 4, p = 3, n = 6।', 'Son = 6 × (3 − 1)/(4 − 3) = 6 × 2/1 = 12।', 'বাবা = 4 × 12 = 48।', 'চেক: 6 বছর পরে 54 আর 18, 54 = 3 × 18 ✓'] },
    ],
  },
];

const calcs = [
  {
    id: 'ratio', name: 'এখনকার ও n বছর পরের অনুপাত থেকে বয়স',
    fields: [{ k: 'p', l: 'এখন অনুপাত p', d: 3 }, { k: 'q', l: 'এখন অনুপাত q', d: 5 }, { k: 'n', l: 'কত বছর পরে (আগে হলে −)', d: 10 }, { k: 'c', l: 'তখন অনুপাত c', d: 5 }, { k: 'd', l: 'তখন অনুপাত d', d: 7 }],
    run: ({ p, q, n, c, d }) => {
      const den = d * p - c * q;
      if (den === 0) return null;
      const x = (n * (c - d)) / den;
      if (!(x > 0)) return null;
      return { ans: `${f(p * x)} ও ${f(q * x)} বছর`, steps: [`বয়স ${f(p)}x ও ${f(q)}x`, `${f(d)}(${f(p)}x + ${f(n)}) = ${f(c)}(${f(q)}x + ${f(n)})`, `${f(den)}x = ${f(n * (c - d))} → x = ${f(x)}`, `বয়স = ${f(p * x)} ও ${f(q * x)} বছর`] };
    },
  },
  {
    id: 'times', name: 'বাবা এখন m গুণ, n বছর পরে p গুণ',
    fields: [{ k: 'm', l: 'এখন কত গুণ (m)', d: 3 }, { k: 'n', l: 'কত বছর পরে (n)', d: 15 }, { k: 'p', l: 'তখন কত গুণ (p)', d: 2 }],
    run: ({ m, n, p }) => {
      if (m <= p || p <= 1 || n <= 0) return null;
      const x = (n * (p - 1)) / (m - p);
      return { ans: `ছেলে ${f(x)}, বাবা ${f(m * x)} বছর`, steps: [`${f(m)}x + ${f(n)} = ${f(p)}(x + ${f(n)})`, `${f(m - p)}x = ${f(n * (p - 1))}`, `x = ${f(x)}`, `বাবা = ${f(m)} × ${f(x)} = ${f(m * x)}`] };
    },
  },
  {
    id: 'when', name: 'কত বছর পরে/আগে A, B-এর k গুণ',
    fields: [{ k: 'A', l: 'A-র বয়স', d: 50 }, { k: 'B', l: 'B-র বয়স', d: 20 }, { k: 'k', l: 'কত গুণ (k)', d: 4 }],
    run: ({ A, B, k }) => {
      if (k <= 1 || A <= 0 || B <= 0) return null;
      const n = (A - k * B) / (k - 1);
      if (n === 0) return { ans: 'এখনই', steps: [`${f(A)} = ${f(k)} × ${f(B)}`] };
      return { ans: n > 0 ? `${f(n)} বছর পরে` : `${f(-n)} বছর আগে`, steps: [`${f(A)} + n = ${f(k)}(${f(B)} + n)`, `${f(k - 1)}n = ${f(A)} − ${f(k * B)} = ${f(A - k * B)}`, `n = ${f(n)} → ${n > 0 ? 'ধনাত্মক, তাই পরে' : 'ঋণাত্মক, তাই আগে'}`] };
    },
  },
  {
    id: 'young', name: 'কনিষ্ঠের জন্মের সময় গড় বয়স',
    fields: [{ k: 'N', l: 'সদস্য সংখ্যা', d: 5 }, { k: 'A', l: 'এখন গড় বয়স', d: 30 }, { k: 'y', l: 'কনিষ্ঠের বয়স', d: 10 }],
    run: ({ N, A, y }) => {
      if (N < 2 || y < 0 || y > A) return null;
      const v = (N * (A - y)) / (N - 1);
      return { ans: `${f(v)} বছর`, steps: [`এখন মোট = ${f(N)} × ${f(A)} = ${f(N * A)}`, `তখন মোট = ${f(N * A)} − ${f(N)} × ${f(y)} = ${f(N * A - N * y)}`, `গড় = ${f(N * A - N * y)} ÷ ${f(N - 1)} = ${f(v)}`] };
    },
  },
];

const notes = {
  concept: [
    'বর্তমান বয়স x হলে n বছর পরে x + n, n বছর আগে x − n — একটা সময়রেখা (আগে ← এখন → পরে) এঁকে নাও।',
    'সময় যতই যাক, দুজনের বয়সের পার্থক্য কখনো বদলায় না। সন্তানের জন্মের সময় বাবা/মায়ের বয়স = সেই পার্থক্য।',
    'n বছরে প্রত্যেকের বয়স ঠিক n করে বাড়ে — তাই N জনের মোট বয়স বাড়ে N × n।',
    'অনুপাত p : q দিলে বয়স px ও qx; অনুপাতের সংখ্যায় সরাসরি বছর যোগ করা যায় না, আগে px + n লিখতে হয়।',
    '"k গুণ" মানে গুণ — "বাবা ছেলের 3 গুণ" → ছেলে x, বাবা 3x।',
    'প্রতিটা শর্ত কোন সময়ের (আগে/এখন/পরে) সেটা আলাদা করে লেখো, তারপর সব কিছু বর্তমান বয়সে প্রকাশ করো।',
    'গড়ের অঙ্কে আগে মোট বয়স (গড় × সদস্য) বানাও, তারপর বছর যোগ/বিয়োগ করো।',
    'দুটো অনুপাত দুই সময়ের হলে "পার্থক্যের ভাগ" সমান করে নিলে সমীকরণ ছাড়াই 1 ভাগ পাওয়া যায়।',
    'MCQ-তে option বসিয়ে সব শর্ত মেলানো প্রায়ই সবচেয়ে দ্রুত।',
  ],
  patterns: [
    {
      name: 'অনুপাত ও যোগফল থেকে বয়স',
      identify: 'দেখলেই বুঝবে: "ratio of present ages is p : q and sum is S"।',
      method: ['বয়স px ও qx', '(p + q)x = S', 'x বের করে যার বয়স চাই'],
      ex: { q: 'দুজনের বর্তমান বয়সের অনুপাত 4 : 5, যোগফল 63। ছোটজনের বয়স কত?', steps: ['9x = 63', 'x = 7', 'ছোট = 4 × 7 = 28 বছর'] },
      types: ['ratiosum'],
    },
    {
      name: 'পার্থক্য ও যোগফল থেকে বয়স',
      identify: 'দেখলেই বুঝবে: "A is d years older than B; sum of their ages is S"।',
      method: ['B = x, A = x + d', '2x + d = S', 'x = (S − d)/2'],
      ex: { q: 'A, B-এর চেয়ে 8 বছরের বড়; বয়সের যোগফল 52। A-র বয়স কত?', steps: ['2x + 8 = 52', 'x = 22 (B)', 'A = 30 বছর'] },
      types: ['sumdiff'],
    },
    {
      name: 'বর্তমান অনুপাত থেকে n বছর পরের অনুপাত',
      identify: 'দেখলেই বুঝবে: "present ratio and sum given; what will be the ratio after n years"।',
      method: ['আগে বর্তমান বয়স দুটো বের করো', 'দুজনের বয়সেই n যোগ', 'নতুন অনুপাত সরল করো'],
      trap: 'অনুপাতের সংখ্যায় (3 : 1) সরাসরি n যোগ করা।',
      ex: { q: 'A : B = 3 : 1, যোগফল 48। 6 বছর পরে অনুপাত কত?', steps: ['এখন A = 36, B = 12', '6 বছর পরে 42 ও 18', 'অনুপাত = 7 : 3'] },
      types: ['future'],
    },
    {
      name: 'নিজের আগের ও পরের বয়স',
      identify: 'দেখলেই বুঝবে: "n years hence a man\'s age will be k times his age m years ago"।',
      method: ['x + n = k(x − m)', 'x-পদ এক দিকে', 'x = (n + km)/(k − 1)'],
      shortcut: 'x = (n + km)/(k − 1)',
      ex: { q: '12 বছর পরে একজনের বয়স হবে 8 বছর আগের বয়সের 3 গুণ। বর্তমান বয়স?', steps: ['x + 12 = 3(x − 8)', '2x = 12 + 24 = 36', 'x = 18 বছর'] },
      types: ['self'],
    },
    {
      name: 'কত বছর পরে/আগে k গুণ হবে',
      identify: 'দেখলেই বুঝবে: "after how many years / how many years ago will A be k times as old as B"।',
      method: ['পরে: A + n = k(B + n); আগে: A − n = k(B − n)', 'n-এর সরল সমীকরণ', 'উত্তর বসিয়ে যাচাই'],
      shortcut: 'n = (A − kB)/(k − 1) (after) ; n = (kB − A)/(k − 1) (ago)',
      trap: 'শুধু একজনের বয়সে n যোগ করা।',
      ex: { q: 'বাবা 44, ছেলে 12। কত বছর পরে বাবা ছেলের 3 গুণ হবেন?', steps: ['44 + n = 3(12 + n)', '44 + n = 36 + 3n → 2n = 8', 'n = 4 বছর (48 = 3 × 16 ✓)'] },
      types: ['when'],
    },
    {
      name: 'জন্মের সময়ের বয়স = পার্থক্য',
      identify: 'দেখলেই বুঝবে: "father/mother was d years old when the child was born"।',
      method: ['বয়সের পার্থক্য = d (চিরকাল)', 'এখনকার গুণ/অনুপাত দিয়ে (k − 1)x = d', 'x বের করো'],
      ex: { q: 'মেয়ের জন্মের সময় মায়ের বয়স 24; এখন মা মেয়ের 3 গুণ। মেয়ের বয়স?', steps: ['3x − x = 24', '2x = 24', 'x = 12 বছর'] },
      types: ['born'],
    },
    {
      name: 'এখন ও n বছর পরের অনুপাত',
      identify: 'দেখলেই বুঝবে: "present ratio p : q; after n years ratio becomes c : d"।',
      method: ['(px + n) : (qx + n) = c : d', 'আড়গুণ: d(px + n) = c(qx + n)', 'x বের করে বয়স'],
      ex: { q: 'বর্তমান অনুপাত 4 : 7; 9 বছর পরে 7 : 10। বড়জনের বয়স?', steps: ['10(4x + 9) = 7(7x + 9)', '40x + 90 = 49x + 63 → 9x = 27 → x = 3', 'বড় = 7 × 3 = 21 বছর'] },
      types: ['after'],
    },
    {
      name: 'n বছর আগের ও এখনকার অনুপাত',
      identify: 'দেখলেই বুঝবে: "n years ago ratio was c : d; present ratio p : q"।',
      method: ['(px − n) : (qx − n) = c : d', 'আড়গুণ করে x', 'বয়স বা যোগফল যা চাই'],
      ex: { q: '6 বছর আগে অনুপাত 2 : 5, এখন 4 : 7। বর্তমান বয়সের যোগফল?', steps: ['5(4x − 6) = 2(7x − 6)', '20x − 30 = 14x − 12 → x = 3', 'বয়স 12 ও 21 → যোগফল 33 বছর'] },
      types: ['ago'],
    },
    {
      name: 'আগের ও পরের অনুপাত (পার্থক্য সমান করার কৌশল)',
      identify: 'দেখলেই বুঝবে: "m years ago ratio a : b; n years hence ratio c : d" — বর্তমান অনুপাত দেওয়া নেই।',
      method: ['দুই অনুপাতের পার্থক্যের ভাগ (a − b, c − d) সমান করো', 'একই লোকের ভাগ কতটা বদলাল দেখো', 'সেই ভাগ-বদল = m + n বছর → 1 ভাগ'],
      shortcut: '1 part = (m + n)/(change in parts)',
      ex: { q: '4 বছর আগে A : B = 3 : 1; 6 বছর পরে হবে 2 : 1। A-র বর্তমান বয়স?', steps: ['পার্থক্য 2 ভাগ ও 1 ভাগ → 2 : 1-কে 4 : 2 লিখি', 'A: 3 ভাগ → 4 ভাগ = 10 বছর → 1 ভাগ = 10', 'A = 3 × 10 + 4 = 34 বছর'] },
      types: ['pastfut'],
    },
    {
      name: 'বাবা এখন m গুণ, n বছর পরে p গুণ',
      identify: 'দেখলেই বুঝবে: "father is m times as old as son; after n years he will be p times"।',
      method: ['ছেলে x, বাবা mx', 'mx + n = p(x + n)', 'x = n(p − 1)/(m − p)'],
      shortcut: 'Son = n(p − 1)/(m − p)',
      ex: { q: 'বাবা ছেলের 4 গুণ; 6 বছর পরে 3 গুণ হবেন। বাবার বয়স?', steps: ['4x + 6 = 3(x + 6)', 'x = 12', 'বাবা = 48 বছর'] },
      types: ['times'],
    },
    {
      name: '"k গুণের চেয়ে b বেশি" — দুই শর্তের সমীকরণ',
      identify: 'দেখলেই বুঝবে: "father\'s age is b years more than a times the son\'s; after n years it will be e more than c times"।',
      method: ['বাবা = ax + b', 'n বছর পরে (ax + b + n) = c(x + n) + e', 'x বের করে বাবার বয়স'],
      ex: { q: 'বাবা = ছেলের 3 গুণ + 4; 6 বছর পরে বাবা = ছেলের 2 গুণ + 16। বাবার বয়স?', steps: ['3x + 10 = 2(x + 6) + 16', 'x = 18', 'বাবা = 3 × 18 + 4 = 58 বছর'] },
      types: ['linear'],
    },
    {
      name: 'দুই আলাদা সময়ের গুণ (এক দশক আগে ও পরে)',
      identify: 'দেখলেই বুঝবে: "ten years ago father was k times …; ten years hence he will be p times …"।',
      method: ['ছেলের বর্তমান বয়স x', 'প্রথম শর্ত থেকে বাবার বয়স x-এ লেখো', 'দ্বিতীয় শর্তে বসাও'],
      ex: { q: '10 বছর আগে বাবা ছেলের 3 গুণ ছিলেন; 10 বছর পরে 2 গুণ হবেন। ছেলের বয়স?', steps: ['বাবা − 10 = 3(x − 10) → বাবা = 3x − 20', '3x − 20 + 10 = 2(x + 10)', 'x = 30 বছর (বাবা 70)'] },
      types: ['decade'],
    },
    {
      name: 'তিনজনের শৃঙ্খল সম্পর্ক',
      identify: 'দেখলেই বুঝবে: "A is d years older than B, who is twice as old as C; total is T"।',
      method: ['সবচেয়ে ছোট সম্পর্কের জনকে x ধরো', 'বাকিদের x-এ লেখো', 'যোগফল = T'],
      ex: { q: 'A, B-র চেয়ে 2 বছরের বড়; B, C-র দ্বিগুণ; তিনজনের মোট 27। B-র বয়স?', steps: ['C = x, B = 2x, A = 2x + 2', '5x + 2 = 27 → x = 5', 'B = 10 বছর'] },
      types: ['three'],
    },
    {
      name: 'তিনজনের অনুপাত ও আগের/পরের যোগফল',
      identify: 'দেখলেই বুঝবে: "ratio A : B : C and sum of ages n years ago/hence"।',
      method: ['এখনকার যোগফল = প্রদত্ত যোগফল ± 3n', 'মোট ভাগ দিয়ে ভাগ', 'যার বয়স চাই'],
      trap: '3n না করে শুধু n যোগ/বিয়োগ।',
      ex: { q: 'A : B : C = 2 : 3 : 5; 4 বছর আগে যোগফল 48। C-র বয়স?', steps: ['এখন যোগফল = 48 + 12 = 60', '10x = 60 → x = 6', 'C = 30 বছর'] },
      types: ['ratio3'],
    },
    {
      name: 'অনুপাত ও গুণফল',
      identify: 'দেখলেই বুঝবে: "ratio p : q and product of ages is P"।',
      method: ['pq·x² = P', 'x = √(P/pq)', 'বয়স বা n বছর পরের যোগফল (যোগফল + 2n)'],
      ex: { q: 'অনুপাত 5 : 6, গুণফল 480। বয়স দুটি?', steps: ['30x² = 480', 'x² = 16 → x = 4', 'বয়স 20 ও 24 বছর'] },
      types: ['prodage'],
    },
    {
      name: 'বিয়ের সময়ের গড় ও সন্তানের বয়স',
      identify: 'দেখলেই বুঝবে: "average age of husband and wife at marriage n years ago; now average with child(ren)"।',
      method: ['বিয়ের সময় দুজনের মোট = 2 × গড়', 'আজ দুজনের মোট = সেটা + 2n', 'সন্তান = আজকের সবার মোট − দুজনের মোট'],
      ex: { q: '5 বছর আগে বিয়ের সময় দম্পতির গড় বয়স 24; আজ দম্পতি ও সন্তানের গড় 21। সন্তানের বয়স?', steps: ['আজ দম্পতির মোট = 48 + 10 = 58', 'আজ তিনজনের মোট = 63', 'সন্তান = 5 বছর'] },
      types: ['marriage'],
    },
    {
      name: 'কনিষ্ঠের জন্মের সময় গড় বয়স',
      identify: 'দেখলেই বুঝবে: "average age of N members is A; youngest is y; average at the time of birth of the youngest"।',
      method: ['এখন মোট = N × A', 'y বছর আগে: কনিষ্ঠ ছিল না, বাকি (N − 1) জন y করে ছোট', 'তখনের মোট ÷ (N − 1)'],
      shortcut: 'Average then = N(A − y)/(N − 1)',
      trap: 'N দিয়ে ভাগ করা — তখন সদস্য একজন কম।',
      ex: { q: '6 সদস্যের গড় 25, কনিষ্ঠ 5 বছরের। তার জন্মের সময় গড়?', steps: ['এখন মোট = 150', 'তখন মোট = 150 − 6 × 5 = 120', 'গড় = 120 ÷ 5 = 24 বছর'] },
      types: ['youngest'],
    },
    {
      name: 'শিশু জন্মের পরও গড় একই',
      identify: 'দেখলেই বুঝবে: "n years ago average of N members was A; a baby was born; average today is same"।',
      method: ['আজ পুরনো N জনের মোট = N × A + N × n', 'আজ (N + 1) জনের মোট = (N + 1) × A', 'শিশু = পার্থক্য'],
      ex: { q: '3 বছর আগে 4 জনের গড় 15; একটি শিশু জন্মেছে, আজও গড় 15। শিশুর বয়স?', steps: ['আজ 4 জনের মোট = 60 + 12 = 72', 'আজ 5 জনের মোট = 75', 'শিশু = 3 বছর'] },
      types: ['avgfam'],
    },
    {
      name: 'সদস্য বদলে গড় বয়সের পরিবর্তন',
      identify: 'দেখলেই বুঝবে: "a member aged X is replaced by a new member; average decreases by d" বা "average is same as t years ago because an old member was replaced"।',
      method: ['মোটের পরিবর্তন = N × d', 'নতুন = পুরনো ∓ N × d', 'গড় t বছর আগের মতো থাকলে পার্থক্য = N × t'],
      shortcut: 'New = Old − N × (fall in average)',
      trap: '(N − 1) দিয়ে গুণ করা।',
      ex: { q: '8 সদস্যের দলে 60 বছরের একজনের জায়গায় নতুন আসায় গড় 2 বছর কমল। নতুনের বয়স?', steps: ['মোট কমেছে 8 × 2 = 16', 'নতুন = 60 − 16', '= 44 বছর'] },
      types: ['replace'],
    },
    {
      name: 'জোড়ায় জোড়ায় গড় বয়স',
      identify: 'দেখলেই বুঝবে: "average of A & B, B & C, C & A given" বা "average of all three and of two pairs"।',
      method: ['প্রতিটা গড় × 2 = জোড়ার মোট', 'তিন জোড়া যোগ = 2 × (A + B + C)', 'যার বয়স চাই = মোট − বাকি জোড়া'],
      shortcut: 'Middle one B = (A + B) + (B + C) − (A + B + C)',
      ex: { q: 'A-B গড় 30, B-C গড় 25, C-A গড় 27। B-র বয়স?', steps: ['জোড়ার মোট 60, 50, 54 → যোগ 164', 'A + B + C = 82', 'B = 82 − 54 = 28 বছর'] },
      types: ['pairavg'],
    },
    {
      name: 'বাবা/মা বনাম কয়েক সন্তানের বয়সের যোগফল',
      identify: 'দেখলেই বুঝবে: "man\'s age is k times the sum of ages of his two/three children; after n years equal to (or p times) their sum"।',
      method: ['সন্তানদের যোগফল S → বাবা kS', 'n বছর পরে বাবা kS + n, সন্তানদের যোগফল S + c·n', 'kS + n = p(S + cn) থেকে S'],
      trap: 'সন্তানদের যোগফলে শুধু n যোগ করা (c × n হবে)।',
      ex: { q: 'একজন লোকের বয়স তার দুই সন্তানের বয়সের যোগফলের 3 গুণ; 20 বছর পরে তা সন্তানদের যোগফলের সমান হবে। লোকটির বয়স?', steps: ['3S + 20 = S + 40', '2S = 20 → S = 10', 'লোকটি = 30 বছর'] },
      types: ['kids'],
    },
    {
      name: 'কথোপকথনের ধাঁধা ("আমি যখন তোমার বয়সী ছিলাম")',
      identify: 'দেখলেই বুঝবে: "When I was as old as you are now, you were p; when you are as old as I am now, I will be q"।',
      method: ['বয়সের পার্থক্য d', 'ছোটর d বছর আগের বয়স p থেকে বড়র d বছর পরের বয়স q পর্যন্ত ব্যবধান 3d', 'ছোট = p + d, বড় = p + 2d'],
      shortcut: '3d = q − p',
      ex: { q: '"আমি যখন তোমার বয়সী ছিলাম তুমি 5 বছরের ছিলে; তুমি যখন আমার বয়সী হবে আমি হব 41।" দুজনের বয়স?', steps: ['3d = 41 − 5 = 36 → d = 12', 'ছোট = 5 + 12 = 17', 'বড় = 29 বছর'] },
      types: ['swap'],
    },
    {
      name: 'বয়স = আগের বয়সের বর্গ (দ্বিঘাত)',
      identify: 'দেখলেই বুঝবে: "n years hence age will be the square of age m years ago"।',
      method: ['m বছর আগের বয়স y', 'y + m + n = y²', 'উৎপাদক করে ধনাত্মক y, বর্তমান = y + m'],
      trap: 'y-কেই উত্তর লিখে ফেলা — বর্তমান বয়স y + m।',
      ex: { q: '10 বছর পরে বয়স হবে 10 বছর আগের বয়সের বর্গ। বর্তমান বয়স?', steps: ['y + 20 = y²', '(y − 5)(y + 4) = 0 → y = 5', 'বর্তমান = 15 বছর'] },
      types: ['square'],
    },
    {
      name: 'কত বছর পরে অনুপাত c : d হবে',
      identify: 'দেখলেই বুঝবে: "present ages known (or ratio + sum); after how many years will the ratio be c : d"।',
      method: ['বর্তমান বয়স A, B বের করো', '(A + n) : (B + n) = c : d', 'আড়গুণ করে n'],
      ex: { q: 'বয়স 25 ও 15। কত বছর পরে অনুপাত 7 : 5 হবে?', steps: ['5(25 + n) = 7(15 + n)', '125 + 5n = 105 + 7n → 2n = 20', 'n = 10 বছর'] },
      types: ['after', 'whenratio'],
    },
    {
      name: 'সমান ব্যবধানে জন্ম (সমান্তর শ্রেণি)',
      identify: 'দেখলেই বুঝবে: "children born at intervals of d years; sum of their ages is S"।',
      method: ['বয়স x, x + d, x + 2d, …', 'যোগফল = nx + d(0 + 1 + … + (n − 1))', 'বিজোড় সংখ্যক হলে মাঝের জন = S ÷ n'],
      ex: { q: '3 বছর অন্তর জন্মানো 3 ভাইবোনের বয়সের যোগফল 36। কনিষ্ঠের বয়স?', steps: ['মাঝের জন = 36 ÷ 3 = 12', 'বয়স 9, 12, 15', 'কনিষ্ঠ = 9 বছর'] },
      types: ['interval'],
    },
    {
      name: 'অনুপাত ও পার্থক্য থেকে বয়স',
      identify: 'দেখলেই বুঝবে: "ages in the ratio p : q, and one is D years older"।',
      method: ['বয়স px ও qx ধরো।', 'পার্থক্য (q − p)x = D থেকে x = D ÷ (q − p) বের করো।', 'যার বয়স চাই তার ভাগ দিয়ে x-কে গুণ করো।'],
      shortcut: '1 part = D/(q − p)',
      trap: 'পার্থক্যকে যোগফল ভেবে (p + q) দিয়ে ভাগ করা।',
      ex: { q: 'বয়সের অনুপাত 3 : 7, বড়জন 20 বছরের বড়। ছোটজনের বয়স?', steps: ['বয়স 3x ও 7x; পার্থক্য 7x − 3x = 4x।', '4x = 20 → x = 5।', 'ছোটজন = 3 × 5 = 15 বছর।', 'চেক: 35 − 15 = 20 ✓'] },
      types: ['ratiodiff'],
    },
  ],
  mistakes: [
    'অনুপাতের সংখ্যায় সরাসরি বছর যোগ করা (3 : 5 → 6 বছর পরে 9 : 11 ভাবা)।',
    'n বছর পরে শুধু একজনের বয়সে n যোগ করা।',
    'N জনের দলের মোট বয়স n বছরে N × n বাড়ে — শুধু n ধরা।',
    'কনিষ্ঠের জন্মের সময় সদস্য একজন কম — তবু N দিয়ে ভাগ করা।',
    'কয়েক সন্তানের বয়সের যোগফল n বছরে c × n বাড়ে — শুধু n যোগ করা।',
    '"কত বছর আগে" প্রশ্নে বিয়োগের বদলে যোগ করা।',
    'সদস্য বদলের অঙ্কে (N − 1) দিয়ে গুণ করা।',
    'বর্গের ধাঁধায় y-কেই বর্তমান বয়স লিখে ফেলা।',
    'দুই অনুপাতের কৌশলে পার্থক্যের ভাগ সমান না করেই ভাগ তুলনা করা।',
    'প্রশ্ন কার বয়স চাইছে (বাবা না ছেলে, এখন না পরে) — শেষে না মিলিয়ে দাগানো।',
  ],
  revise: [
    'Age after n years = x + n; n years ago = x − n',
    'Difference of two ages never changes',
    'Ratio p : q → px, qx; (px + n)/(qx + n) = c/d → cross multiply',
    'A + n = k(B + n) → n = (A − kB)/(k − 1)',
    'Father m × son now, p × after n years → Son = n(p − 1)/(m − p)',
    'x + n = k(x − m) → x = (n + km)/(k − 1)',
    'Group of N: total rises by N × n in n years',
    'Average at youngest birth = N(A − y)/(N − 1)',
    'Replacement: New = Old − N × (fall in average)',
    'Same average as t years ago → Old − New = N × t',
    'Pair averages: A + B + C = (sum of the three pair totals)/2',
    'c children: their total rises by c × n in n years',
    'Puzzle: 3d = (elder later) − (younger earlier)',
    'Ratio + product: pq·x² = Product',
    'Ages m years ago and n years hence: 1 part = (m + n)/(change in parts)',
    'বর্গ ধাঁধা: option + n পূর্ণবর্গ কিনা দেখো।',
  ],
};

export default { id: 'ages', icon: '⌛', en: 'Problems on Ages', bn: 'বয়স সংক্রান্ত সমস্যা', color: '#9333ea', types, lessons, calcs, notes };
