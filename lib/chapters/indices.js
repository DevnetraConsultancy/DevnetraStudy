import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';

const M = '−';
const fr = (n, d) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(Math.abs(n), d) || 1; n /= g; d /= g;
  return (n < 0 ? M : '') + (d === 1 ? `${Math.abs(n)}` : `${Math.abs(n)}/${d}`);
};
const sn = (n) => (n < 0 ? `${M}${-n}` : `${n}`);
const mkF = (o, fill) => {
  const w = [...o.wrong];
  for (let g = 0; g < 60; g++) w.push(fill());
  return mkS({ ...o, wrong: w });
};
const lcm = (a, b) => (a / gcd(a, b)) * b;
const isSq = (n) => Number.isInteger(Math.sqrt(n));
const factorise = (n) => { const r = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) r.push([p, e]); } if (n > 1) r.push([n, 1]); return r; };
const surd = (N) => { let o = 1, i = 1; for (const [p, e] of factorise(N)) { o *= p ** Math.floor(e / 2); i *= p ** (e % 2); } return [o, i]; };
const T = (x) => { const [o, i] = surd(x); return i === 1 ? `${o}` : `${o === 1 ? '' : o}√${i}`; };
const RT = { 2: '√', 3: '∛', 4: '∜', 6: '⁶√' };
// value r^m as exact string (fraction for negative m)
const pw = (r, m) => (m >= 0 ? `${r ** m}` : `1/${r ** -m}`);
const ex = (k) => (k === 0 ? 'x' : k > 0 ? `x + ${k}` : `x − ${-k}`);
// full worked explanation in the chapter-wide structure
const X = (o) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${o.g}`,
  `🎯 আমাদের বের করতে হবে: ${o.f}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${o.r}`,
  ...o.s.map((x, i) => `✏️ ধাপ ${i + 1}: ${x}`),
  `✅ উত্তর: ${o.a}`,
  `🔍 মিলিয়ে দেখি: ${o.c}`,
  `⚠️ সাধারণ ভুল: ${o.m}`,
  ...(o.q ? [`⚡ দ্রুত উপায়: ${o.q}`] : []),
];
// a^k written out as repeated multiplication when short
const rep = (a, k) => (k >= 1 && k <= 5 ? Array(k).fill(a).join(' × ') : `${a}^${k}`);
const d4 = (v) => (Math.round(v * 10000) / 10000).toString();

const types = [
  {
    id: 'law', lvl: 1, bn: 'ঘাতের সূত্র',
    gen() {
      const a = pick([2, 2, 3, 3, 5, 7, 10]), K = { 2: 10, 3: 6, 5: 4, 7: 3, 10: 4 }[a], k = ri(1, K);
      if (Math.random() < 0.5) {
        const m = ri(3, 20), n = ri(3, 20), p = m + n - k;
        return mk({
          en: `Find the value of ${a}^${m} × ${a}^${n} ÷ ${a}^${p}.`, bn: `${a}^${m} × ${a}^${n} ÷ ${a}^${p}-এর মান কত?`,
          ans: a ** k, wrong: [a ** (k + 1), k * a, a ** Math.max(k - 1, 0) * (k > 1 ? 1 : 3), a * (m + n - p + 1)],
          steps: ['একই ভিত্তির গুণে ঘাত যোগ, ভাগে ঘাত বিয়োগ', `ঘাত = ${m} + ${n} − ${p} = ${k}`, `${a}^${k} = ${f(a ** k)}`],
          explain: X({
            g: `${a}^${m} × ${a}^${n} ÷ ${a}^${p} — তিনটে পদেরই ভিত্তি (base) ${a}, ঘাত (index) আলাদা।`, f: 'রাশির মান।',
            r: 'একই ভিত্তির সূত্র: aᵐ × aⁿ = a^(m + n) আর aᵐ ÷ aⁿ = a^(m − n)। কেন? aᵐ মানে a-কে m বার গুণ; আরও n বার গুণ করলে মোট m + n বার (2³ × 2² = (2 × 2 × 2) × (2 × 2) = 2⁵)। ভাগে উপর-নিচের একই a-গুলো কেটে m − n টা থাকে। তাই বড় সংখ্যাগুলো হিসাব না করে শুধু ঘাত যোগ-বিয়োগ করো।',
            s: [`গুণ: ${a}^${m} × ${a}^${n} = ${a}^(${m} + ${n}) = ${a}^${m + n}।`, `ভাগ: ${a}^${m + n} ÷ ${a}^${p} = ${a}^(${m + n} − ${p}) = ${a}^${k}।`, `${a}^${k} = ${rep(a, k)} = ${f(a ** k)}।`],
            a: f(a ** k), c: `উল্টো দিক থেকে: ${a}^${k} × ${a}^${p} = ${a}^${k + p} = ${a}^(${m} + ${n}) ✓`,
            m: `ঘাতগুলো গুণ করে ফেলা, বা ${a}^${k}-কে ${a} × ${k} = ${a * k} ভাবা — ঘাত মানে বারবার গুণ, ভিত্তি × ঘাত নয়।`,
          }),
          trick: 'ঘাতগুলো আলাদা হিসাব করে নাও; ভিত্তিগুলো গুণ করতে যেও না।',
        });
      }
      let m, n; do { m = ri(2, 6); n = ri(2, 6); } while (m * n - k < 1);
      const p = m * n - k;
      return mk({
        en: `Find the value of (${a}^${m})^${n} ÷ ${a}^${p}.`, bn: `(${a}^${m})^${n} ÷ ${a}^${p}-এর মান কত?`,
        ans: a ** k, wrong: [m + n - p > 0 ? a ** (m + n - p) : a ** (k + 1), k * a, a ** (k + 1), a ** k * a ** 2],
        steps: ['(aᵐ)ⁿ = a^(m × n)', `(${a}^${m})^${n} = ${a}^${m * n}`, `${a}^${m * n} ÷ ${a}^${p} = ${a}^${m * n - p} = ${a}^${k}`, `= ${f(a ** k)}`],
        explain: X({
          g: `(${a}^${m})^${n} ÷ ${a}^${p} — বন্ধনীর ভেতরে একটা ঘাত, বাইরে আরেকটা।`, f: 'রাশির মান।',
          r: 'Formula: (aᵐ)ⁿ = a^(m × n)। কেন? aᵐ-কে n বার গুণ করলে প্রতিবার m টা করে a আসে, মোট m × n টা ((2³)² = 2³ × 2³ = 2⁶)। তারপর একই ভিত্তির ভাগে ঘাত বিয়োগ: aᵐ ÷ aⁿ = a^(m − n)।',
          s: [`(${a}^${m})^${n} = ${a}^(${m} × ${n}) = ${a}^${m * n}।`, `${a}^${m * n} ÷ ${a}^${p} = ${a}^(${m * n} − ${p}) = ${a}^${k}।`, `${a}^${k} = ${rep(a, k)} = ${f(a ** k)}।`],
          a: f(a ** k), c: `${a}^${k} × ${a}^${p} = ${a}^${k + p} = ${a}^${m * n} = (${a}^${m})^${n} ✓`,
          m: `বন্ধনীর ঘাত যোগ করা (${m} + ${n} = ${m + n}) — বন্ধনীর বাইরের ঘাত ভেতরের ঘাতের সাথে গুণ হয়।`,
        }),
        trick: 'বন্ধনীর বাইরের ঘাত থাকলে গুণ হয় (m × n), যোগ নয়।',
      });
    },
  },
  {
    id: 'frac', lvl: 1, bn: 'ভগ্নাংশ ও ঋণাত্মক ঘাত',
    gen() {
      let r, n, m;
      do { r = ri(2, 9); n = ri(2, 4); m = pick([1, 2, 3, 4, 5, -1, -2, -3]); } while (gcd(Math.abs(m), n) !== 1 || r ** n > 2500 || r ** Math.abs(m) > 2500);
      const b = r ** n, ans = pw(r, m), E = fr(m, n);
      return mkF({
        en: `Find the value of ${b}^(${E}).`, bn: `${b}^(${E})-এর মান কত?`,
        ans, wrong: [pw(r, -m), pw(r, m + (m > 0 ? 1 : -1)), Number.isInteger((b * m) / n) && b * m / n > 0 ? `${(b * m) / n}` : pw(r, n), pw(r, m > 0 ? m - 1 : m + 1)],
        steps: [`${b} = ${r}^${n}`, `${b}^(${E}) = ${r}^(${n} × ${E}) = ${r}^${sn(m)}`, ...(m < 0 ? [`ঋণাত্মক ঘাত মানে উল্টো: ${r}^${sn(m)} = 1/${r}^${-m}`] : []), `= ${ans}`],
        explain: X({
          g: `${b}^(${E}) — ঘাতটা একটা ভগ্নাংশ${m < 0 ? ', আর ঋণাত্মক' : ''}।`, f: 'এর মান।',
          r: `Formula: a^(m/n) = (ⁿ√a)ᵐ — হর n মানে n-তম মূল, লব m মানে ঘাত। কেন? (a^(1/n))ⁿ = a^(n/n) = a, তাই a^(1/n) হলো সেই সংখ্যা যার n-তম ঘাত a, মানে ⁿ√a।${m < 0 ? ' ঋণাত্মক ঘাত: a^(−m) = 1/aᵐ, মানে উল্টে নেওয়া।' : ''} ভিত্তিকে মৌলিকের ঘাতে লিখলে মূল সহজে বেরোয়।`,
          s: [`${b}-কে ঘাতে লিখি: ${b} = ${r}^${n} (${rep(r, n)} = ${b})।`, `${b}^(${E}) = (${r}^${n})^(${E}) = ${r}^(${n} × ${E}) = ${r}^${sn(m)}।`, m < 0 ? `ঋণাত্মক ঘাত মানে উল্টো: ${r}^${sn(m)} = 1/${r}^${-m} = 1/${r ** -m}।` : `${r}^${m} = ${rep(r, m)} = ${r ** m}।`],
          a: ans, c: `(${ans})^${n} = ${m < 0 ? `1/${r}^${-m * n}` : `${r}^${m * n}`} = (${r}^${n})^${sn(m)} = ${b}^${sn(m)} — মানে ${ans} হলো ${b}^${sn(m)}-এর ${n}-তম মূল ✓`,
          m: m < 0 ? `ঋণাত্মক ঘাতে উত্তরের সামনে মাইনাস বসানো, বা উল্টাতে ভুলে ${pw(r, -m)} লেখা — মাইনাস ঘাত শুধু উল্টো (reciprocal) বোঝায়।` : `লব-হর গুলিয়ে ${n}-কে ঘাত আর ${m}-কে মূল ধরা, বা ${b} × ${E} গুণ করে ফেলা।`,
        }),
        trick: 'হর (n) মানে n-তম মূল, লব (m) মানে ঘাত। আগে মূল, পরে ঘাত — সংখ্যা ছোট থাকে।',
      }, () => pw(r + 1, m));
    },
  },
  {
    id: 'negexp', lvl: 1, bn: 'ভগ্নাংশের ঋণাত্মক ঘাত',
    gen() {
      let p, q, n;
      do { p = ri(2, 13); q = ri(2, 13); n = ri(2, 4); } while (gcd(p, q) !== 1 || q ** n > 5000 || p ** n > 5000);
      const ans = `${q ** n}/${p ** n}`;
      return mkF({
        en: `Find the value of (${p}/${q})^(${M}${n}).`, bn: `(${p}/${q})^(${M}${n})-এর মান কত?`,
        ans, wrong: [`${p ** n}/${q ** n}`, `${M}${q ** n}/${p ** n}`, `${q ** (n - 1)}/${p ** (n - 1)}`, `${q * n}/${p * n}`],
        steps: ['ঋণাত্মক ঘাত: (a/b)^(−n) = (b/a)ⁿ', `(${p}/${q})^(${M}${n}) = (${q}/${p})^${n}`, `= ${q}^${n}/${p}^${n} = ${ans}`],
        explain: X({
          g: `(${p}/${q})^(−${n}) — ভগ্নাংশের ঋণাত্মক ঘাত।`, f: 'এর মান।',
          r: 'Formula: (a/b)^(−n) = (b/a)ⁿ। কারণ x^(−n) = 1/xⁿ, আর 1/(a/b)ⁿ = (b/a)ⁿ। তাই ঘাতের মাইনাস ভগ্নাংশটা উল্টে দেয়, উত্তরকে ঋণাত্মক করে না। তারপর (b/a)ⁿ = bⁿ/aⁿ — লব আর হর দুটোকেই ঘাতে তোলো।',
          s: [`মাইনাস ঘাত → ভগ্নাংশ উল্টাও: (${p}/${q})^(−${n}) = (${q}/${p})^${n}।`, `লব: ${q}^${n} = ${rep(q, n)} = ${q ** n}।`, `হর: ${p}^${n} = ${rep(p, n)} = ${p ** n}।`, `উত্তর ${ans}।`],
          a: ans, c: `(${p}/${q})^${n} = ${p ** n}/${q ** n}; একে ${ans} দিয়ে গুণ করলে 1 হয় ✓ (কারণ x^n × x^(−n) = x⁰ = 1)`,
          m: `ভগ্নাংশ না উল্টে ${p ** n}/${q ** n} লেখা, বা সামনে মাইনাস বসিয়ে −${ans}।`,
        }),
        trick: 'ঘাতের মাইনাস চিহ্ন উত্তরকে ঋণাত্মক করে না — শুধু ভগ্নাংশটা উল্টে দেয়।',
      }, () => `${q ** n + ri(1, 9)}/${p ** n}`);
    },
  },
  {
    id: 'solvex', lvl: 2, bn: 'ঘাতের সমীকরণ (x নির্ণয়)',
    gen() {
      const c = pick([2, 3, 5]), MX = { 2: 6, 3: 4, 5: 3 }[c];
      if (Math.random() < 0.45) {
        let a, b, x, k;
        do { a = ri(1, 3); b = ri(-5, 5); x = ri(-3, 6); k = a * x + b; } while (Math.abs(k) > MX || k === 0 || b === 0);
        const shown = `${a === 1 ? '' : a}x${b ? (b > 0 ? ` + ${b}` : ` − ${-b}`) : ''}`;
        const rhs = k > 0 ? `${c ** k}` : `1/${c ** -k}`;
        return mkF({
          en: `Solve for x: ${c}^(${shown}) = ${rhs}`, bn: `x-এর মান নির্ণয় করো: ${c}^(${shown}) = ${rhs}`,
          ans: sn(x), wrong: [sn(x + 1), sn(-x || 2), sn(k), sn(x - 1)],
          explain: X({
            g: `সমীকরণ ${c}^(${shown}) = ${rhs}।`, f: 'x-এর মান।',
            r: `যদি দুই পাশের ভিত্তি একই হয়, তাহলে ঘাতও সমান: aˣ = aʸ ⇒ x = y (একই ভিত্তির আলাদা ঘাত আলাদা মান দেয়)। তাই আগে ডান পাশকে ${c}-এর ঘাতে লেখো; ভগ্নাংশ 1/cᵏ হলে সেটা c^(−k)।`,
            s: [`ডান পাশ: ${rhs} = ${k > 0 ? `${c}^${k}` : `1/${c}^${-k} = ${c}^${sn(k)}`}।`, `ভিত্তি সমান, তাই ঘাত সমান: ${shown} = ${sn(k)}।`, `${Math.abs(b)}-কে ডানে সরাই (চিহ্ন বদলে): ${a === 1 ? '' : a}x = ${sn(k)} ${b >= 0 ? '−' : '+'} ${Math.abs(b)} = ${sn(k - b)}।`, ...(a > 1 ? [`${a} দিয়ে ভাগ: x = ${sn(k - b)} ÷ ${a} = ${sn(x)}।`] : [])],
            a: sn(x), c: `x = ${sn(x)} বসাই: ঘাত = ${a === 1 ? '' : `${a} × `}(${sn(x)}) ${b > 0 ? '+' : '−'} ${Math.abs(b)} = ${sn(k)}, আর ${c}^${sn(k)} = ${rhs} ✓`,
            m: `ডান পাশকে ${c}-এর ঘাতে না লিখে ${shown} = ${rhs} বসানো, বা ${Math.abs(b)}-কে ডানে নেওয়ার সময় চিহ্ন না বদলানো।`,
          }),
          steps: [`ডান পাশকে ${c}-এর ঘাতে লেখো: ${rhs} = ${c}^${sn(k)}`, `ভিত্তি সমান, তাই ঘাত সমান: ${shown} = ${sn(k)}`, `${a === 1 ? '' : a}x = ${sn(k)} ${b >= 0 ? '−' : '+'} ${Math.abs(b)} = ${sn(k - b)}`, `x = ${sn(x)}`],
          trick: `ডান পাশের সংখ্যাকে আগে ${c}-এর ঘাতে লেখো; ভগ্নাংশ হলে ঘাত ঋণাত্মক হয়।`,
        }, () => sn(ri(-6, 9)));
      }
      let u, v, x, q, s;
      do { u = ri(1, MX > 4 ? 4 : MX); v = ri(1, MX > 4 ? 4 : MX); x = ri(-3, 8); q = ri(-4, 4); s = (u * (x + q) - v * x) / v; } while (u === v || !Number.isInteger(s) || Math.abs(s) > 6 || c ** u > 625 || c ** v > 625);
      const A = c ** u, B = c ** v;
      return mkF({
        en: `Solve for x: ${A}^(${ex(q)}) = ${B}^(${ex(s)})`, bn: `x-এর মান নির্ণয় করো: ${A}^(${ex(q)}) = ${B}^(${ex(s)})`,
        ans: sn(x), wrong: [sn(x + 1), sn(-x || 3), sn(s - q || 4), sn(x + 2)],
        explain: X({
          g: `সমীকরণ ${A}^(${ex(q)}) = ${B}^(${ex(s)}) — দুই পাশের ভিত্তি আলাদা।`, f: 'x-এর মান।',
          r: `${A} আর ${B} দুটোই ${c}-এর ঘাত। (aᵐ)ⁿ = a^(mn) দিয়ে দুই পাশকে ${c}-এর ঘাতে আনো; ভিত্তি এক হলে ঘাত সমান বসানো যায় (aˣ = aʸ ⇒ x = y), তখন একটা সরল সমীকরণ পাওয়া যায়।`,
          s: [`${A} = ${c}^${u}, ${B} = ${c}^${v}।`, `বাঁ পাশ: (${c}^${u})^(${ex(q)}) = ${c}^(${u}(${ex(q)})); ডান পাশ: ${c}^(${v}(${ex(s)}))।`, `ঘাত সমান: ${u}(${ex(q)}) = ${v}(${ex(s)}) → ${u}x ${u * q >= 0 ? '+' : '−'} ${Math.abs(u * q)} = ${v}x ${v * s >= 0 ? '+' : '−'} ${Math.abs(v * s)}।`, `x-গুলো বাঁয়ে, সংখ্যা ডানে: ${u}x − ${v}x = ${sn(v * s)} − (${sn(u * q)}) → ${sn(u - v)}x = ${sn(v * s - u * q)}।`, `x = ${sn(v * s - u * q)} ÷ ${sn(u - v)} = ${sn(x)}।`],
          a: sn(x), c: `x = ${sn(x)}: বাঁয়ের ঘাত ${u} × (${sn(x + q)}) = ${sn(u * (x + q))}, ডানের ঘাত ${v} × (${sn(x + s)}) = ${sn(v * (x + s))} — সমান ✓`,
          m: `ভিত্তি এক না করেই ${ex(q)} = ${ex(s)} বসানো, বা ${u}-কে শুধু x-এর সাথে গুণ করে বন্ধনীর সংখ্যাটার সাথে না করা।`,
        }),
        steps: [`${A} = ${c}^${u}, ${B} = ${c}^${v}`, `${c}^(${u}(${ex(q)})) = ${c}^(${v}(${ex(s)}))`, `${u}(${ex(q)}) = ${v}(${ex(s)}) → ${u}x ${u * q >= 0 ? '+' : '−'} ${Math.abs(u * q)} = ${v}x ${v * s >= 0 ? '+' : '−'} ${Math.abs(v * s)}`, `${sn(u - v)}x = ${sn(v * s - u * q)}`, `x = ${sn(x)}`],
        trick: 'দুই পাশকে একই ভিত্তিতে আনো (4 = 2², 8 = 2³, 27 = 3³), তারপর ঘাত সমান বসাও।',
      }, () => sn(ri(-6, 9)));
    },
  },
  {
    id: 'surdcmp', lvl: 2, bn: 'করণীর তুলনা',
    gen() {
      let S;
      for (;;) {
        const k = 4;
        S = [];
        while (S.length < k) { const n = pick([2, 3, 4, 6]), a = ri(2, 12); if (!S.some((s) => s[0] === n && s[1] === a)) S.push([n, a]); }
        if (new Set(S.map((s) => s[0])).size < 2) continue;
        const L = S.map((s) => s[0]).reduce(lcm), P = S.map(([n, a]) => a ** (L / n));
        if (new Set(P).size === S.length && S.every(([n, a]) => !Number.isInteger(Math.round(a ** (1 / n) * 1e9) / 1e9))) { S = S.map((s, i) => [...s, P[i], L]); break; }
      }
      const big = Math.random() < 0.5, L = S[0][3];
      const srt = [...S].sort((x, y) => x[2] - y[2]), A = big ? srt[srt.length - 1] : srt[0];
      const N = (s) => `${RT[s[0]]}${s[1]}`;
      return mkS({
        en: `Which is the ${big ? 'largest' : 'smallest'} among ${S.map(N).join(', ')}?`, bn: `${S.map(N).join(', ')}-এর মধ্যে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোনটি?`,
        ans: N(A), wrong: shuffle(S.filter((s) => s !== A).map(N)).concat(S.filter((s) => s !== A).map((s) => `${RT[s[0]]}${s[1] + 1}`)),
        steps: [`মূলের সূচক ${[...new Set(S.map((s) => s[0]))].join(', ')} → LCM = ${L}`, `প্রতিটিকে ${L} ঘাতে তোলো: ${S.map((s) => `(${N(s)})^${L} = ${s[1]}^${L / s[0]} = ${f(s[2])}`).join('; ')}`, `${big ? 'সবচেয়ে বড়' : 'সবচেয়ে ছোট'} ${f(A[2])} → ${N(A)}`],
        trick: 'ভিন্ন মূলের করণী তুলনা করতে সব সূচকের LCM ঘাতে তোলো; তখন সাধারণ সংখ্যা তুলনা করলেই হয়।',
      });
    },
  },
  {
    id: 'rat', lvl: 2, bn: 'হরের করণী দূর করা',
    gen() {
      let a, b;
      do { a = ri(3, 30); b = ri(1, a - 1); } while (isSq(a) && isSq(b));
      const d = a - b, t = ri(1, 4), k = d * t, minus = Math.random() < 0.5;
      const den = `${T(a)} ${minus ? '−' : '+'} ${T(b)}`, conj = `${T(a)} ${minus ? '+' : '−'} ${T(b)}`;
      const wrap = (c, s) => (c === 1 ? s : `${c}(${s})`);
      const ans = wrap(t, conj);
      return mkF({
        en: `Rationalise the denominator and simplify: ${k}/(${den})`, bn: `হরের করণী দূর করে সরল করো: ${k}/(${den})`,
        ans, wrong: [wrap(t, den), wrap(k, conj), wrap(t * 2, conj), `(${conj})/${t === 1 ? d : t}`],
        steps: [`হর ও লবকে (${conj}) দিয়ে গুণ করো`, `হর = (${den})(${conj}) = ${a} − ${b} = ${d}`, `= ${k}(${conj})/${d}`, `= ${ans}`],
        trick: '(√a + √b)(√a − √b) = a − b। হরের মাঝের চিহ্ন উল্টে দিয়ে গুণ করো।',
      }, () => wrap(t + ri(2, 5), conj));
    },
  },
  {
    id: 'simpsurd', lvl: 2, bn: 'সদৃশ করণীর যোগ-বিয়োগ',
    gen() {
      const p = pick([2, 3, 5, 6, 7]);
      let k1, k2, k3; do { k1 = ri(2, 9); k2 = ri(1, 8); k3 = ri(1, 7); } while (k1 + k2 - k3 < 1 || new Set([k1, k2, k3]).size < 3);
      const K = k1 + k2 - k3, S = (c) => (c === 1 ? `√${p}` : `${c}√${p}`);
      const tot = (k1 * k1 + k2 * k2 - k3 * k3) * p;
      return mkF({
        en: `Simplify: √${k1 * k1 * p} + √${k2 * k2 * p} − √${k3 * k3 * p}`, bn: `সরল করো: √${k1 * k1 * p} + √${k2 * k2 * p} − √${k3 * k3 * p}`,
        ans: S(K), wrong: [S(k1 + k2 + k3), tot > 0 ? `√${tot}` : S(K + 2), S(K + 1), `${K}√${2 * p}`],
        steps: [`√${k1 * k1 * p} = √(${k1 * k1} × ${p}) = ${S(k1)}`, `√${k2 * k2 * p} = ${S(k2)}, √${k3 * k3 * p} = ${S(k3)}`, `সদৃশ করণী: (${k1} + ${k2} − ${k3})√${p}`, `= ${S(K)}`],
        trick: '√a + √b ≠ √(a + b)। আগে প্রতিটিকে k√p আকারে আনো, তারপর সামনের সংখ্যা যোগ-বিয়োগ করো।',
      }, () => S(K + ri(3, 9)));
    },
  },
  {
    id: 'conj', lvl: 3, bn: 'x + 1/x ধরনের মান',
    gen() {
      if (Math.random() < 0.5) {
        const a = ri(2, 15), b = a * a - 1, cube = Math.random() < 0.5, s = 2 * a, mn = Math.random() < 0.4;
        const ans = cube ? s ** 3 - 3 * s : s * s - 2;
        return mk({
          en: `If x = ${a} ${mn ? '−' : '+'} √${b}, find the value of x${cube ? '³' : '²'} + 1/x${cube ? '³' : '²'}.`, bn: `x = ${a} ${mn ? '−' : '+'} √${b} হলে x${cube ? '³' : '²'} + 1/x${cube ? '³' : '²'}-এর মান কত?`,
          ans, wrong: cube ? [s ** 3, s ** 3 + 3 * s, s * s - 2] : [s * s, s * s + 2, 2 * s],
          steps: [`1/x = 1/(${a} ${mn ? '−' : '+'} √${b}) = (${a} ${mn ? '+' : '−'} √${b})/(${a * a} − ${b}) = ${a} ${mn ? '+' : '−'} √${b}`, `x + 1/x = ${s}`, cube ? `x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x) = ${s}³ − 3 × ${s}` : `x² + 1/x² = (x + 1/x)² − 2 = ${s}² − 2`, `= ${f(ans)}`],
          trick: `${a}² − ${b} = 1, তাই 1/x হলো সোজা ${a} − √${b}; এটা চোখে পড়লেই হিসাব শেষ।`,
        });
      }
      if (Math.random() < 0.45) {
        let A, B; do { A = ri(3, 15); B = A - pick([1, 2]); } while (isSq(A) && isSq(B));
        const d = A - B, s = (2 * (A + B)) / d, sq = Math.random() < 0.6, ans = sq ? s * s - 2 : s;
        return mk({
          en: `If x = (√${A} + √${B})/(√${A} − √${B}), find the value of ${sq ? 'x² + 1/x²' : 'x + 1/x'}.`, bn: `x = (√${A} + √${B})/(√${A} − √${B}) হলে ${sq ? 'x² + 1/x²' : 'x + 1/x'}-এর মান কত?`,
          ans, wrong: sq ? [s * s, s * s + 2, 2 * s] : [s / 2, s + 2, A + B],
          steps: [`1/x = (√${A} − √${B})/(√${A} + √${B})`, `x + 1/x = [(√${A} + √${B})² + (√${A} − √${B})²]/(${A} − ${B}) = 2(${A} + ${B})/${d} = ${s}`, ...(sq ? [`x² + 1/x² = (x + 1/x)² − 2 = ${s}² − 2`] : []), `= ${ans}`],
          trick: 'x + 1/x = 2(a + b)/(a − b) — x আলাদা করে মূলদ করার দরকার নেই।',
        });
      }
      const a = ri(2, 80), ans = 4 * a - 2;
      return mk({
        en: `If x = √${a} + √${a - 1}, find the value of x² + 1/x².`, bn: `x = √${a} + √${a - 1} হলে x² + 1/x²-এর মান কত?`,
        ans, wrong: [4 * a, 4 * a + 2, 2 * a - 1],
        steps: [`1/x = (√${a} − √${a - 1})/(${a} − ${a - 1}) = √${a} − √${a - 1}`, `x + 1/x = 2√${a}`, `x² + 1/x² = (x + 1/x)² − 2 = 4 × ${a} − 2`, `= ${ans}`],
        trick: 'পরপর দুটি সংখ্যার √ যোগফলের উল্টো = তাদের √ বিয়োগফল (কারণ হর = 1)।',
      });
    },
  },
  {
    id: 'expsum', lvl: 3, bn: 'ঘাতের যোগ-বিয়োগে x',
    gen() {
      const c = pick([2, 3, 5]), K = { 2: 10, 3: 6, 5: 4 }[c], k = ri(1, K), v = pick(['minus', 'plus', 'plus2', 'three', 'mm']);
      let lhs, mult, xs;
      if (v === 'minus') { lhs = `${c}^x − ${c}^(x − 1)`; mult = c - 1; xs = k + 1; }
      else if (v === 'plus') { lhs = `${c}^(x + 1) + ${c}^x`; mult = c + 1; xs = k; }
      else if (v === 'three') { lhs = `${c}^x + ${c}^(x + 1) + ${c}^(x + 2)`; mult = 1 + c + c * c; xs = k; }
      else if (v === 'mm') { lhs = `${c}^(x + 1) − ${c}^(x − 1)`; mult = c * c - 1; xs = k + 1; }
      else { lhs = `${c}^(x + 2) − ${c}^x`; mult = c * c - 1; xs = k; }
      const N = mult * c ** k;
      return mk({
        en: `If ${lhs} = ${f(N)}, find x.`, bn: `${lhs} = ${f(N)} হলে x-এর মান কত?`,
        ans: xs, wrong: [xs + 1, xs - 1 > 0 ? xs - 1 : xs + 2, v === 'minus' || v === 'mm' ? k : k + 2, Math.round(Math.log(N) / Math.log(c))],
        steps: v === 'minus' || v === 'mm'
          ? [`${c}^(x − 1) সাধারণ নাও: ${c}^(x − 1)(${v === 'mm' ? `${c}² − 1` : `${c} − 1`}) = ${f(N)}`, `${c}^(x − 1) = ${f(N)} ÷ ${mult} = ${f(c ** k)} = ${c}^${k}`, `x − 1 = ${k}`, `x = ${xs}`]
          : [`${c}^x সাধারণ নাও: ${c}^x(${v === 'plus' ? `${c} + 1` : v === 'three' ? `1 + ${c} + ${c}²` : `${c}² − 1`}) = ${f(N)}`, `${c}^x = ${f(N)} ÷ ${mult} = ${f(c ** k)} = ${c}^${k}`, `x = ${xs}`],
        trick: 'সবচেয়ে ছোট ঘাতটা সাধারণ উৎপাদক হিসেবে বের করো; বাকিটা একটা সাধারণ সংখ্যা হয়ে যায়।',
      });
    },
  },
  {
    id: 'powcmp', lvl: 3, bn: 'বড় ঘাতের তুলনা',
    gen() {
      let S;
      for (;;) {
        const ks = shuffle([2, 3, 4, 5, 6]).slice(0, 4);
        S = ks.map((k) => [pick([2, 3, 5, 6, 7]), k]);
        const V = S.map(([b, k]) => b ** k);
        if (new Set(V).size === S.length && new Set(S.map((s) => s[0])).size === S.length && Math.max(...V) / Math.min(...V) < 10) { S = S.map((s, i) => [...s, V[i]]); break; }
      }
      const G = pick([10, 20, 25, 30, 40, 50, 100]), big = Math.random() < 0.5;
      const N = (s) => `${s[0]}^${s[1] * G}`;
      const srt = [...S].sort((x, y) => x[2] - y[2]), A = big ? srt[srt.length - 1] : srt[0];
      return mkS({
        en: `Which is the ${big ? 'greatest' : 'smallest'} among ${S.map(N).join(', ')}?`, bn: `${S.map(N).join(', ')}-এর মধ্যে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোনটি?`,
        ans: N(A), wrong: S.filter((s) => s !== A).map(N),
        steps: [`সব ঘাতের সাধারণ উৎপাদক ${G}`, `প্রতিটিকে (…)^${G} আকারে লেখো: ${S.map((s) => `${N(s)} = (${s[0]}^${s[1]})^${G} = ${s[2]}^${G}`).join('; ')}`, `এখন শুধু ${S.map((s) => s[2]).join(', ')} তুলনা`, `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'}: ${A[2]} → ${N(A)}`],
        trick: 'বড় ঘাত দেখলে ঘাতগুলোর গ.সা.গু. বের করে বাইরে আনো; ভেতরের ছোট সংখ্যাগুলো তুলনা করো।',
      });
    },
  },
  {
    id: 'eqsys', lvl: 3, bn: 'ঘাতের যুগপৎ সমীকরণ',
    gen() {
      const c = pick([2, 3]), j = pick([1, 2]), B = c ** j, MX = c === 2 ? 10 : 6;
      let x, y; do { x = ri(2, 8); y = ri(1, x - 1); } while (x + y > MX || j * (x - y) > MX);
      const m = x + y, n = j * (x - y), ask = pick(['x', 'y', 'xy']);
      const ans = ask === 'x' ? x : ask === 'y' ? y : x * y;
      return mk({
        en: `If ${c}^(x + y) = ${f(c ** m)} and ${B}^(x − y) = ${f(c ** n)}, find the value of ${ask}.`,
        bn: `${c}^(x + y) = ${f(c ** m)} এবং ${B}^(x − y) = ${f(c ** n)} হলে ${ask}-এর মান কত?`,
        ans, wrong: ask === 'x' ? [y, m, x + 1] : ask === 'y' ? [x, n, y + 1] : [x + y, x * y + 1, (x + 1) * y],
        steps: [`${f(c ** m)} = ${c}^${m} → x + y = ${m}`, `${B}^(x − y) = ${c}^(${j}(x − y)) = ${c}^${n} → x − y = ${n / j}`, `যোগ করে 2x = ${m + n / j} → x = ${x}; তাই y = ${y}`, `${ask} = ${ans}`],
        trick: `${B === c ? '' : `${B} = ${c}^${j} — `}দুই সমীকরণকেই একই ভিত্তিতে আনো, তাহলে সাধারণ সরল সমীকরণ পাবে।`,
      });
    },
  },
  {
    id: 'surdmul', lvl: 1, bn: 'করণীর গুণ ও ভাগ',
    gen() {
      if (Math.random() < 0.3) {
        for (;;) {
          const c = ri(2, 12), N = c ** 3, ds = []; for (let d = 2; d < N; d++) if (N % d === 0 && !Number.isInteger(Math.round(Math.cbrt(d) * 1e9) / 1e9) && !Number.isInteger(Math.round(Math.cbrt(N / d) * 1e9) / 1e9)) ds.push(d);
          if (!ds.length) continue;
          const a = pick(ds), b = N / a;
          return mk({
            en: `Find the value of ∛${a} × ∛${b}.`, bn: `∛${a} × ∛${b}-এর মান কত?`,
            ans: c, wrong: [Math.round(Math.cbrt(a + b)) === c ? c + 1 : Math.round(Math.cbrt(a + b)), c * c, Math.round(Math.sqrt(N)) === c ? c + 2 : Math.round(Math.sqrt(N)), c + 1],
            steps: ['∛a × ∛b = ∛(ab)', `= ∛(${a} × ${b}) = ∛${N}`, `= ${c}`], trick: 'একই মূলের করণী গুণ করলে ভেতরের সংখ্যা গুণ হয়; ∛ ভেতরে পূর্ণঘন খোঁজো।',
          });
        }
      }
      let k1, k2, a, b; do { k1 = ri(1, 6); k2 = ri(1, 6); a = ri(2, 50); b = ri(2, 50); } while (isSq(a) || isSq(b) || a === b || isSq(a * b) && Math.random() < 0.4);
      const [o, i] = surd(a * b), coef = k1 * k2 * o, S = (c, r) => (r === 1 ? `${c}` : `${c === 1 ? '' : c}√${r}`);
      const div = Math.random() < 0.3 && (k1 * a) % (k2 * b) === 0 && a % b === 0;
      const A = (k) => (k === 1 ? '' : k);
      if (div) {
        const [o2, i2] = surd(a / b), c2 = (k1 / k2) * o2;
        if (Number.isInteger(c2)) return mkF({
          en: `Simplify: ${A(k1)}√${a} ÷ ${A(k2)}√${b}`, bn: `সরল করো: ${A(k1)}√${a} ÷ ${A(k2)}√${b}`,
          ans: S(c2, i2), wrong: [S(c2 * 2, i2), S(c2, i2 * 2), S(k1 * k2, a / b), S(c2 + 1, i2)],
          steps: ['√a ÷ √b = √(a/b)', `= (${k1}/${k2}) × √(${a}/${b}) = (${k1}/${k2}) × √${a / b}`, `= ${S(c2, i2)}`], trick: 'আগে সামনের সংখ্যা ভাগ, তারপর √-এর ভেতর ভাগ।',
        }, () => S(c2 + ri(2, 5), i2));
      }
      return mkF({
        en: `Simplify: ${A(k1)}√${a} × ${A(k2)}√${b}`, bn: `সরল করো: ${A(k1)}√${a} × ${A(k2)}√${b}`,
        ans: S(coef, i), wrong: [S(coef * 2, i), S((k1 + k2) * o, i), S(coef, i === 1 ? 2 : i * 2), S(k1 * k2, a + b), S(coef + 1, i)],
        steps: ['k√a × m√b = km√(ab)', `= ${k1 * k2}√(${a} × ${b}) = ${k1 * k2}√${a * b}`, `${a * b} = ${o * o} × ${i}${o > 1 ? ` → √${a * b} = ${S(o, i)}` : ''}`, `= ${S(coef, i)}`],
        trick: 'গুণ করার পর ভেতরের সংখ্যা থেকে পূর্ণবর্গ উৎপাদক বের করে আনতে ভুলো না।',
      }, () => S(coef + ri(2, 6), i));
    },
  },
  {
    id: 'expval', lvl: 1, bn: 'aˣ জানা থাকলে অন্য ঘাত',
    gen() {
      const c = pick([2, 3, 5, 7]), k = ri(2, 12), v = pick(['shift', 'sq', 'cube', 'mix']), m = ri(1, 3);
      const D = { shift: [`${c}^(x + ${m})`, k * c ** m, [`${c}^(x + ${m}) = ${c}^x × ${c}^${m}`, `= ${k} × ${c ** m}`], [k + c ** m, k * m, k ** m * c]], sq: [`${c * c}^x`, k * k, [`${c * c}^x = (${c}²)^x = (${c}^x)²`, `= ${k}²`], [2 * k, k * c, k + c * c]], cube: [`${c ** 3}^x`, k ** 3, [`${c ** 3}^x = (${c}³)^x = (${c}^x)³`, `= ${k}³`], [3 * k, k * k, k * c ** 3]], mix: [`${c * c}^(x + 1)`, k * k * c * c, [`${c * c}^(x + 1) = ${c * c}^x × ${c * c} = (${c}^x)² × ${c * c}`, `= ${k * k} × ${c * c}`], [k * k + c * c, (k + 1) ** 2, k * c * c]] }[v];
      return mk({
        en: `If ${c}^x = ${k}, find the value of ${D[0]}.`, bn: `${c}^x = ${k} হলে ${D[0]}-এর মান কত?`,
        ans: D[1], wrong: D[3],
        steps: [...D[2], `= ${f(D[1])}`], trick: 'নতুন রাশিটাকে (cˣ)-এর আকারে লেখো: aᵐ⁺ⁿ = aᵐ × aⁿ, (a²)ˣ = (aˣ)²।',
      });
    },
  },
  {
    id: 'surdval', lvl: 1, bn: 'দেওয়া √ মান দিয়ে হিসাব',
    gen() {
      const V = { 2: 1414, 3: 1732, 5: 2236, 6: 2449, 7: 2646 }, d3 = (x) => (x / 1000).toFixed(3);
      const v = pick(['div', 'div', 'conj', 'pow']);
      if (v === 'conj') {
        const p = pick([2, 3, 5]), num = { 2: 3000 + 2 * V[2], 3: 2000 + V[3], 5: (3000 + V[5]) / 2 }[p], minus = Math.random() < 0.5;
        const val = minus ? { 2: 3000 - 2 * V[2], 3: 2000 - V[3], 5: (3000 - V[5]) / 2 }[p] : num, form = { 2: minus ? '3 − 2√2' : '3 + 2√2', 3: minus ? '2 − √3' : '2 + √3', 5: minus ? '(3 − √5)/2' : '(3 + √5)/2' }[p];
        return mkF({
          en: `If √${p} = ${d3(V[p])}, find the value of (√${p} ${minus ? '−' : '+'} 1)/(√${p} ${minus ? '+' : '−'} 1).`, bn: `√${p} = ${d3(V[p])} হলে (√${p} ${minus ? '−' : '+'} 1)/(√${p} ${minus ? '+' : '−'} 1)-এর মান কত?`,
          ans: d3(val), wrong: [d3(minus ? num : { 2: 3000 - 2 * V[2], 3: 2000 - V[3], 5: (3000 - V[5]) / 2 }[p]), d3(val + 1000), d3(V[p] + 1000), d3(val * 2)],
          steps: [`লব-হরকে (√${p} ${minus ? '−' : '+'} 1) দিয়ে গুণ: হর = ${p} − 1 = ${p - 1}`, `লব = (√${p} ${minus ? '−' : '+'} 1)² = ${p + 1} ${minus ? '−' : '+'} 2√${p}`, `= ${form}`, `= ${d3(val)}`],
          trick: 'আগে হর মূলদ করো, তারপর মান বসাও — সরাসরি ভাগ করলে হিসাব লম্বা ও ভুলপ্রবণ।',
        }, () => d3(val + ri(1, 9) * 100));
      }
      if (v === 'pow') {
        const p = pick([2, 3, 5]), n = ri(3, 7), A = p ** Math.floor(n / 2), val = n % 2 ? A * V[p] : A * 1000;
        if (n % 2 === 0) return types.find((t) => t.id === 'surdval').gen();
        return mkF({
          en: `If √${p} = ${d3(V[p])}, find the value of (√${p})^${n}.`, bn: `√${p} = ${d3(V[p])} হলে (√${p})^${n}-এর মান কত?`,
          ans: d3(val), wrong: [d3(val * p), d3(A * 1000), d3(n * V[p]), d3((A / p) * V[p] * (A > p ? 1 : 2))],
          steps: [`(√${p})^${n} = (√${p})^${n - 1} × √${p} = ${p}^${(n - 1) / 2} × √${p}`, `= ${A}√${p}`, `= ${A} × ${d3(V[p])} = ${d3(val)}`],
          trick: '(√p)² = p — জোড়া জোড়া করে p বের করে আনো।',
        }, () => d3(val + ri(1, 9) * 100));
      }
      const p = pick([2, 3, 5, 6, 7]), t = ri(1, 20), k = p * t, val = t * V[p];
      return mkF({
        en: `If √${p} = ${d3(V[p])}, find the value of ${k}/√${p}.`, bn: `√${p} = ${d3(V[p])} হলে ${k}/√${p}-এর মান কত?`,
        ans: d3(val), wrong: [d3((k * 1e6) / V[p] / 1000 * 1000 + 1000), d3(k * V[p]), d3(val / p), d3(val + 1000)],
        steps: [`লব-হরকে √${p} দিয়ে গুণ: ${k}/√${p} = ${k}√${p}/${p}`, `= ${t}√${p}`, `= ${t} × ${d3(V[p])} = ${d3(val)}`],
        trick: 'হরে √ থাকলে আগে মূলদ করো: k/√p = k√p/p; তারপর গুণ — ভাগের চেয়ে সহজ।',
      }, () => d3(val + ri(1, 9) * 10));
    },
  },
  {
    id: 'surdsq', lvl: 2, bn: '(√a ± √b)²-এর বিস্তার',
    gen() {
      const P = [2, 3, 5, 6, 7, 10, 11];
      let p, q, k1, k2; do { [p, q] = shuffle(P).slice(0, 2); k1 = ri(1, 4); k2 = ri(1, 4); } while (surd(p * q)[1] !== p * q);
      const plus = Math.random() < 0.6, sg = plus ? '+' : '−', A = (k) => (k === 1 ? '' : k);
      const R = k1 * k1 * p + k2 * k2 * q, C = 2 * k1 * k2, ans = `${R} ${sg} ${C}√${p * q}`;
      return mkF({
        en: `Find the value of (${A(k1)}√${p} ${sg} ${A(k2)}√${q})².`, bn: `(${A(k1)}√${p} ${sg} ${A(k2)}√${q})²-এর মান কত?`,
        ans, wrong: [`${R}`, `${R} ${plus ? '−' : '+'} ${C}√${p * q}`, `${R} ${sg} ${k1 * k2}√${p * q}`, `${k1 * p + k2 * q} ${sg} ${C}√${p * q}`, `${R} ${sg} ${C}√${p + q}`],
        steps: [`(x ${sg} y)² = x² + y² ${sg} 2xy`, `x² = (${A(k1)}√${p})² = ${k1 * k1 * p}, y² = (${A(k2)}√${q})² = ${k2 * k2 * q}`, `2xy = 2 × ${k1 * k2}√${p * q} = ${C}√${p * q}`, `= ${ans}`],
        trick: '(√a + √b)² ≠ a + b — মাঝের 2√(ab) পদটাই প্রশ্নের মূল।',
      }, () => `${R + ri(1, 9)} ${sg} ${C}√${p * q}`);
    },
  },
  {
    id: 'xpowy', lvl: 2, bn: 'aˣ = bʸ = cᶻ ধরনের সম্পর্ক',
    gen() {
      const v = pick(['zero', 'harm', 'chain']);
      let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (a === b || gcd(a, b) !== 1);
      if (v === 'chain') {
        const ps = shuffle([2, 3, 5, 7, 11, 13]).slice(0, 3);
        return mkS({
          en: `If ${ps[0]}^x = ${ps[1]}, ${ps[1]}^y = ${ps[2]} and ${ps[2]}^z = ${ps[0]}, find the value of xyz.`, bn: `${ps[0]}^x = ${ps[1]}, ${ps[1]}^y = ${ps[2]} এবং ${ps[2]}^z = ${ps[0]} হলে xyz-এর মান কত?`,
          ans: '1', wrong: ['0', `${ps[0] * ps[1] * ps[2]}`, '−1', `${ps[0]}`],
          steps: [`${ps[0]} = ${ps[2]}^z = (${ps[1]}^y)^z = ((${ps[0]}^x)^y)^z = ${ps[0]}^(xyz)`, `${ps[0]}^1 = ${ps[0]}^(xyz)`, 'xyz = 1'],
          trick: 'শৃঙ্খলে একটা থেকে শুরু করে ঘুরে আবার সেখানে ফিরে এলে ঘাতের গুণফল 1।',
        });
      }
      const zero = v === 'zero', c = a * b;
      return mkS({
        en: zero ? `If ${a}^x = ${b}^y = ${c}^(−z), find the value of 1/x + 1/y + 1/z.` : `If ${a}^x = ${b}^y = ${c}^z, then z equals:`,
        bn: zero ? `${a}^x = ${b}^y = ${c}^(−z) হলে 1/x + 1/y + 1/z-এর মান কত?` : `${a}^x = ${b}^y = ${c}^z হলে z-এর মান কত?`,
        ans: zero ? '0' : 'xy/(x + y)', wrong: zero ? ['1', '−1', `${c}`, `1/${c}`] : ['x + y', '(x + y)/xy', 'xy', `${c}xy`],
        steps: ['ধরি সবগুলো = k', zero ? `${a} = k^(1/x), ${b} = k^(1/y), ${c} = k^(−1/z)` : `${a} = k^(1/x), ${b} = k^(1/y), ${c} = k^(1/z)`, `${a} × ${b} = ${c} → k^(1/x + 1/y) = k^(${zero ? '−' : ''}1/z)`, zero ? '1/x + 1/y = −1/z → 1/x + 1/y + 1/z = 0' : '1/z = 1/x + 1/y = (x + y)/xy → z = xy/(x + y)'],
        trick: 'সবগুলোকে একটা k ধরো; ভিত্তিগুলো k-এর ঘাতে লিখে তাদের গুণ-সম্পর্ক (a × b = c) কাজে লাগাও।',
      });
    },
  },
  {
    id: 'ratsum', lvl: 3, bn: 'করণীর টেলিস্কোপিং যোগফল',
    gen() {
      const R = (n) => (isSq(n) ? `${Math.sqrt(n)}` : `√${n}`);
      if (Math.random() < 0.35) {
        const [t, s] = pick([[2, 1], [3, 2], [4, 3], [5, 4]]), terms = [];
        for (let k = t * t - 1, i = 0; k >= s * s; k--, i++) terms.push(`${i ? (i % 2 ? ' − ' : ' + ') : ''}1/(${R(k + 1)} − ${R(k)})`);
        return mk({
          en: `Find the value of ${terms.join('')}.`, bn: `${terms.join('')}-এর মান কত?`,
          ans: t + s, wrong: [t - s, t * s, 2 * t, t + s + 1],
          steps: ['1/(√(k + 1) − √k) = √(k + 1) + √k (হর মূলদ করে, কারণ হর = 1)', 'চিহ্ন একবার + একবার − হওয়ায় মাঝের পদ কাটা যায়', `থাকে প্রথম ${R(t * t)} ও শেষ ${R(s * s)}`, `= ${t} + ${s} = ${t + s}`],
          trick: 'পরপর সংখ্যার √-এর অন্তরের উল্টো = তাদের √-এর যোগফল।',
        });
      }
      const two = Math.random() < 0.35;
      let s, t; do { s = ri(1, 12); t = s + ri(2, 15); } while (two && (s % 2 === 0 || t % 2 === 0));
      const a = s * s, b = t * t, step = two ? 2 : 1, n = (b - a) / step;
      const show = n <= 4 ? Array.from({ length: n }, (_, i) => `1/(${R(a + i * step)} + ${R(a + (i + 1) * step)})`).join(' + ') : `1/(${R(a)} + ${R(a + step)}) + 1/(${R(a + step)} + ${R(a + 2 * step)}) + ... + 1/(${R(b - step)} + ${R(b)})`;
      const ans = (t - s) / step;
      return mk({
        en: `Find the value of ${show}.`, bn: `${show}-এর মান কত?`,
        ans, wrong: [t - s + (two ? 0 : 1), t + s, ans + 1, two ? t - s : (t - s) * 2].filter((x) => x !== ans),
        steps: [`প্রতিটি পদ: 1/(√k + √(k + ${step})) = (√(k + ${step}) − √k)/${step}`, 'যোগ করলে মাঝের সব পদ কাটা যায়', `= (${R(b)} − ${R(a)})${two ? '/2' : ''}`, `= ${f(ans)}`],
        trick: two ? 'হরের দুই সংখ্যার পার্থক্য 2 — তাই শেষে 2 দিয়ে ভাগ।' : 'উত্তর = √শেষ − √প্রথম।',
      });
    },
  },
  {
    id: 'diffcmp', lvl: 3, bn: '√a − √b ও √a + √b-এর তুলনা',
    gen() {
      if (Math.random() < 0.5) {
        const d = pick([1, 2, 3]), ns = []; while (ns.length < 4) { const n = ri(2, 40); if (!ns.includes(n) && !ns.some((x) => Math.abs(x - n) < 1)) ns.push(n); }
        const big = Math.random() < 0.5, srt = [...ns].sort((x, y) => x - y), A = big ? srt[0] : srt[3], N = (n) => `√${n + d} − √${n}`;
        return mkS({
          en: `Which is the ${big ? 'greatest' : 'smallest'} among ${ns.map(N).join(', ')}?`, bn: `${ns.map(N).join(', ')}-এর মধ্যে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোনটি?`,
          ans: N(A), wrong: ns.filter((x) => x !== A).map(N),
          steps: [`√(n + ${d}) − √n = ${d}/(√(n + ${d}) + √n)`, 'লব একই, তাই হর যত ছোট মান তত বড়', `হর সবচেয়ে ${big ? 'ছোট' : 'বড়'} যখন n = ${A}`, `উত্তর: ${N(A)}`],
          trick: 'অন্তর সমান হলে ছোট সংখ্যাগুলোর √-এর পার্থক্য বড়।',
        });
      }
      const S = ri(12, 30), ps = []; while (ps.length < 4) { const x = ri(1, Math.floor((S - 1) / 2)); if (!ps.includes(x)) ps.push(x); }
      const big = Math.random() < 0.5, srt = [...ps].sort((x, y) => x - y), A = big ? srt[3] : srt[0], N = (x) => `√${S - x} + √${x}`;
      return mkS({
        en: `Which is the ${big ? 'greatest' : 'smallest'} among ${ps.map(N).join(', ')}?`, bn: `${ps.map(N).join(', ')}-এর মধ্যে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোনটি?`,
        ans: N(A), wrong: ps.filter((x) => x !== A).map(N),
        steps: [`প্রতিটিতে ভেতরের যোগফল ${S}`, `(√a + √b)² = ${S} + 2√(ab) → ab যত বড়, মান তত বড়`, `a ও b যত কাছাকাছি, ab তত বড়; ${big ? 'সবচেয়ে কাছাকাছি' : 'সবচেয়ে দূরে'}: ${S - A} ও ${A}`, `উত্তর: ${N(A)}`],
        trick: 'a + b স্থির থাকলে √a + √b বৃহত্তম যখন a, b সমান-কাছাকাছি।',
      });
    },
  },
  {
    id: 'cyclic', lvl: 3, bn: 'ঘাতের চক্রাকার অভেদ ও জটিল ভগ্নাংশ ঘাত',
    gen() {
      if (Math.random() < 0.5) {
        const C = [[2, [4, 8, 16, 32]], [3, [9, 27, 81]], [5, [25, 125]]];
        const parts = shuffle(C).slice(0, pick([2, 3])).map(([r, bs]) => { const B = pick(bs), n = Math.round(Math.log(B) / Math.log(r)); return [r, B, n, pick([1, 2, 3, -1, -2])]; });
        let num = 1, den = 1;
        parts.forEach(([r, , , m], i) => { const e = i === 2 ? -m : m; if (e > 0) num *= r ** e; else den *= r ** -e; });
        const ans = fr(num, den), ops = parts.map(([, B, n, m]) => `${B}^(${fr(m, n)})`);
        const expr = ops.length === 3 ? `${ops[0]} × ${ops[1]} ÷ ${ops[2]}` : `${ops[0]} × ${ops[1]}`;
        return mkF({
          en: `Simplify: ${expr}`, bn: `সরল করো: ${expr}`,
          ans, wrong: [fr(den, num), fr(num * 2, den), fr(num, den * 2), fr(num + den, den)],
          steps: [...parts.map(([r, B, n, m]) => `${B}^(${fr(m, n)}) = (${r}^${n})^(${fr(m, n)}) = ${r}^${sn(m)}`), parts.length === 3 ? `তৃতীয়টি দিয়ে ভাগ, তাই তার ঘাতের চিহ্ন উল্টো: ${parts.map(([r, , , m], i) => `${r}^${sn(i === 2 ? -m : m)}`).join(' × ')}` : `${parts.map(([r, , , m]) => `${r}^${sn(m)}`).join(' × ')}`, `= ${ans}`],
          trick: 'প্রতিটি ভিত্তিকে মৌলিকের ঘাতে লেখো; ভগ্নাংশ ঘাতের হর সেই ঘাতকে কেটে দেয়।',
        }, () => fr(num + ri(1, 9), den));
      }
      const [p, q, r] = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 3), v = pick(['sum', 'sq', 'frac']), x = pick(['x', 'a']);
      const P = (e) => `${x}^${e}`;
      const expr = v === 'sum' ? `(${P(p)}/${P(q)})^(${p + q}) × (${P(q)}/${P(r)})^(${q + r}) × (${P(r)}/${P(p)})^(${r + p})`
        : v === 'sq' ? `(${P(p)}/${P(q)})^(${p * p + p * q + q * q}) × (${P(q)}/${P(r)})^(${q * q + q * r + r * r}) × (${P(r)}/${P(p)})^(${r * r + r * p + p * p})`
          : `1/(1 + ${x}^(${sn(q - p)}) + ${x}^(${sn(r - p)})) + 1/(1 + ${x}^(${sn(p - q)}) + ${x}^(${sn(r - q)})) + 1/(1 + ${x}^(${sn(p - r)}) + ${x}^(${sn(q - r)}))`;
      return mkS({
        en: `Simplify: ${expr}`, bn: `সরল করো: ${expr}`,
        ans: '1', wrong: ['0', x, `${x}^${p + q + r}`, '3', `${x}^${2 * (p + q + r)}`],
        steps: v === 'sum' ? [`প্রথম পদ: ${x}^((${p} − ${q})(${p} + ${q})) = ${x}^(${p * p} − ${q * q})`, `একইভাবে: ${x}^(${q * q} − ${r * r}) এবং ${x}^(${r * r} − ${p * p})`, `ঘাতের যোগফল = ${p * p} − ${q * q} + ${q * q} − ${r * r} + ${r * r} − ${p * p} = 0`, `${x}^0 = 1`]
          : v === 'sq' ? [`(a − b)(a² + ab + b²) = a³ − b³`, `পদগুলো: ${x}^(${p ** 3} − ${q ** 3}), ${x}^(${q ** 3} − ${r ** 3}), ${x}^(${r ** 3} − ${p ** 3})`, 'ঘাতের যোগফল = 0', `${x}^0 = 1`]
            : [`প্রথম পদের লব-হরকে ${x}^${p} দিয়ে গুণ: ${x}^${p}/(${x}^${p} + ${x}^${q} + ${x}^${r})`, `একইভাবে বাকি দুটো: ${x}^${q}/(…), ${x}^${r}/(…) — হর একই`, `যোগফল = (${x}^${p} + ${x}^${q} + ${x}^${r})/(${x}^${p} + ${x}^${q} + ${x}^${r})`, '= 1'],
        trick: 'চক্রাকার (a → b → c → a) ঘাতের গুণফলে ঘাতের যোগফল সাধারণত 0, তাই উত্তর 1।',
      });
    },
  },
  {
    id: 'denest', lvl: 2, bn: 'নেস্টেড করণী √(a ± 2√b)',
    gen() {
      const R = (n) => (isSq(n) ? `${Math.sqrt(n)}` : `√${n}`), K = (c, n) => (isSq(n) ? `${c * Math.sqrt(n)}` : `${c}√${n}`);
      let p, q; do { p = ri(2, 15); q = ri(1, p - 1); } while (isSq(p * q) || (isSq(p) && isSq(q)));
      const a = p + q, inner = T(4 * p * q), pre = inner === `2√${p * q}` ? [] : [`${inner} = √${4 * p * q} = 2√${p * q}`];
      if (Math.random() < 0.6) {
        const minus = Math.random() < 0.5, sg = minus ? '−' : '+', ans = `${R(p)} ${sg} ${R(q)}`;
        return mkF({
          en: `Find the value of √(${a} ${sg} ${inner}).`, bn: `√(${a} ${sg} ${inner})-এর মান কত?`,
          ans, wrong: [`${R(p)} ${minus ? '+' : '−'} ${R(q)}`, `√${a} ${sg} √${p * q}`, `${R(p + 1)} ${sg} ${R(q)}`, `${R(p)} ${sg} ${R(q + 1)}`],
          steps: [...pre, `যোগফল ${a} ও গুণফল ${p * q} — এমন দুটি সংখ্যা: ${p} ও ${q}`, `${a} ${sg} 2√${p * q} = (${R(p)})² + (${R(q)})² ${sg} 2 × ${R(p)} × ${R(q)} = (${R(p)} ${sg} ${R(q)})²`, `বর্গমূল নিলে = ${ans}`],
          trick: '√(a ± 2√b): এমন দুটি সংখ্যা খোঁজো যাদের যোগফল a, গুণফল b — উত্তর √বড় ± √ছোট।',
        }, () => `${R(p + ri(2, 6))} ${sg} ${R(q)}`);
      }
      const sum = Math.random() < 0.5, ans = sum ? K(2, p) : K(2, q);
      return mkF({
        en: `Find the value of √(${a} + ${inner}) ${sum ? '+' : '−'} √(${a} − ${inner}).`, bn: `√(${a} + ${inner}) ${sum ? '+' : '−'} √(${a} − ${inner})-এর মান কত?`,
        ans, wrong: [sum ? K(2, q) : K(2, p), `2√${a}`, K(2, p * q), `${R(p)} + ${R(q)}`, '0'],
        steps: [...pre, `√(${a} + 2√${p * q}) = ${R(p)} + ${R(q)} (কারণ ${p} + ${q} = ${a}, ${p} × ${q} = ${p * q})`, `√(${a} − 2√${p * q}) = ${R(p)} − ${R(q)}`, sum ? `যোগ: (${R(p)} + ${R(q)}) + (${R(p)} − ${R(q)}) = 2 × ${R(p)}` : `বিয়োগ: (${R(p)} + ${R(q)}) − (${R(p)} − ${R(q)}) = 2 × ${R(q)}`, `= ${ans}`],
        trick: 'দুটোকে আলাদা করে √p ± √q আকারে খোলো; যোগে √q কাটে, বিয়োগে √p কাটে।',
      }, () => K(ri(3, 6), p));
    },
  },
  {
    id: 'xysym', lvl: 2, bn: 'x = √p + √q, y = √p − √q ধরনের রাশি',
    gen() {
      if (Math.random() < 0.25) {
        const a = ri(2, 12), b = a * a - 1, ans = T(4 * b);
        return mkF({
          en: `If x = 1/(${a} − √${b}), find the value of x − 1/x.`, bn: `x = 1/(${a} − √${b}) হলে x − 1/x-এর মান কত?`,
          ans, wrong: [`${2 * a}`, T(b), `${2 * a * a - 2}`, `2√${b + 1}`, '0'],
          steps: [`হর মূলদ: x = (${a} + √${b})/(${a * a} − ${b}) = ${a} + √${b}`, `1/x = ${a} − √${b}`, `x − 1/x = (${a} + √${b}) − (${a} − √${b}) = 2√${b}`, `= ${ans}`],
          trick: `${a}² − ${b} = 1 হলে x ও 1/x শুধু চিহ্নে আলাদা; বিয়োগে a কাটে, থাকে 2√b।`,
        }, () => T(4 * (b + ri(2, 9))));
      }
      let p, q, v;
      for (;;) {
        p = ri(3, 20); q = ri(2, p - 1); v = pick(['sum2', 'x2y2', 'mix', 'ratio']);
        if (isSq(p) || isSq(q)) continue;
        if (v === 'ratio' && (2 * (p + q)) % (p - q) !== 0) continue;
        break;
      }
      const S2 = 2 * (p + q), P = p - q;
      const D = { sum2: ['x² + y²', S2, [p + q, 4 * (p + q), S2 + P]], x2y2: ['x² + xy + y²', S2 + P, [S2, p + 3 * q, S2 + 2 * P]], mix: ['x² − xy + y²', S2 - P, [S2, S2 + P, p + q]], ratio: ['(x² + y²)/(xy)', S2 / P, [S2, (p + q) / P > 0 && Number.isInteger((p + q) / P) ? (p + q) / P : S2 / P + 2, S2 / P + 1]] }[v];
      return mk({
        en: `If x = √${p} + √${q} and y = √${p} − √${q}, find the value of ${D[0]}.`, bn: `x = √${p} + √${q} এবং y = √${p} − √${q} হলে ${D[0]}-এর মান কত?`,
        ans: D[1], wrong: D[2],
        steps: v === 'sum2' ? [`x² = (√${p} + √${q})² = ${p + q} + 2√${p * q}`, `y² = (√${p} − √${q})² = ${p + q} − 2√${p * q}`, `যোগ করলে 2√${p * q} কাটে: x² + y² = 2(${p} + ${q})`, `= ${S2}`] : [`x² = ${p + q} + 2√${p * q}, y² = ${p + q} − 2√${p * q}`, `x² + y² = 2(${p} + ${q}) = ${S2}`, `xy = (√${p})² − (√${q})² = ${P}`, v === 'x2y2' ? `x² + xy + y² = ${S2} + ${P}` : v === 'mix' ? `x² − xy + y² = ${S2} − ${P}` : `(x² + y²)/(xy) = ${S2}/${P}`, `= ${f(D[1])}`],
        trick: 'x ও y অনুবন্ধী হলে x² + y² = 2(p + q) এবং xy = p − q — এই দুটো দিয়েই সব রাশি হয়।',
      });
    },
  },
  {
    id: 'infrad', lvl: 2, bn: 'অসীম নেস্টেড করণী',
    gen() {
      const v = pick(['plus', 'plus', 'minus', 'mul']);
      if (v === 'mul') {
        const k = ri(2, 40);
        return mk({
          en: `Find the value of √(${k}√(${k}√(${k}√(${k} …)))).`, bn: `√(${k}√(${k}√(${k}√(${k} …))))-এর মান কত?`,
          ans: k, wrong: [k * k, 2 * k, k + 1],
          steps: [`ধরি x = √(${k}√(${k}√(${k} …)))`, `ভেতরের অংশও x, তাই x = √(${k}x)`, `x² = ${k}x → x(x − ${k}) = 0`, `x ≠ 0, তাই x = ${k}`],
          trick: '√(k√(k√(k…))) অসীম হলে উত্তর সোজা k।',
        });
      }
      const n = ri(2, 15), plus = v === 'plus', k = plus ? n * (n - 1) : n * (n + 1);
      return mk({
        en: `Find the value of √(${k} ${plus ? '+' : '−'} √(${k} ${plus ? '+' : '−'} √(${k} ${plus ? '+' : '−'} …))).`, bn: `√(${k} ${plus ? '+' : '−'} √(${k} ${plus ? '+' : '−'} √(${k} ${plus ? '+' : '−'} …)))-এর মান কত?`,
        ans: n, wrong: [plus ? n - 1 : n + 1, Math.round(Math.sqrt(k)) === n ? n + 2 : Math.round(Math.sqrt(k)), k],
        steps: [`ধরি x = পুরো রাশিটি; ভেতরের অংশও x`, `x = √(${k} ${plus ? '+' : '−'} x) → x² ${plus ? '−' : '+'} x − ${k} = 0`, plus ? `${k} = ${n} × ${n - 1} → (x − ${n})(x + ${n - 1}) = 0` : `${k} = ${n} × ${n + 1} → (x + ${n + 1})(x − ${n}) = 0`, `x ধনাত্মক, তাই x = ${n}`],
        trick: plus ? 'k = n(n − 1) হলে √(k + √(k + …)) = n — দুই পরপর সংখ্যার বড়টা।' : 'k = n(n + 1) হলে √(k − √(k − …)) = n — দুই পরপর সংখ্যার ছোটটা।',
      });
    },
  },
  {
    id: 'compdiv', lvl: 3, bn: 'Componendo-dividendo: [√(a + x) + √(a − x)]/[√(a + x) − √(a − x)] = k',
    gen() {
      const [k, base, T0] = pick([[2, 5, 4], [3, 5, 3], [4, 17, 8], [5, 13, 5], [7, 25, 7]]), t = ri(1, k === 4 || k === 7 ? 3 : 7);
      const a = base * t, x = T0 * t, askA = Math.random() < 0.3, A2 = (k + 1) ** 2, B2 = (k - 1) ** 2;
      const P = askA ? `a + ${x}` : `${a} + x`, Q = askA ? `a − ${x}` : `${a} − x`;
      return mk({
        en: `If [√(${P}) + √(${Q})]/[√(${P}) − √(${Q})] = ${k}, find the value of ${askA ? 'a' : 'x'}.`, bn: `[√(${P}) + √(${Q})]/[√(${P}) − √(${Q})] = ${k} হলে ${askA ? 'a' : 'x'}-এর মান কত?`,
        ans: askA ? a : x, wrong: askA ? [x * 2, a + x, a - x] : [a - x, 2 * x, a],
        steps: [`Componendo-dividendo: √(${P})/√(${Q}) = (${k} + 1)/(${k} − 1) = ${k + 1}/${k - 1}`, `বর্গ করে: (${P})/(${Q}) = ${A2}/${B2}`, `আবার C-D: a/x = (${A2} + ${B2})/(${A2} − ${B2}) = ${A2 + B2}/${A2 - B2}`, askA ? `a = ${x} × ${A2 + B2}/${A2 - B2}` : `x = ${a} × ${A2 - B2}/${A2 + B2}`, `= ${askA ? a : x}`],
        trick: 'দুবার componendo-dividendo: শেষে x = 2ak/(k² + 1)।',
      });
    },
  },
  {
    id: 'decexp', lvl: 2, bn: 'দশমিক ঘাত (b^0.13 × b^0.07)',
    gen() {
      const [r, n] = pick([[2, 5], [3, 5], [2, 4], [3, 4], [5, 4], [2, 2], [3, 2], [5, 2], [6, 2], [7, 2], [10, 2], [11, 2], [12, 2]]);
      const m = n === 2 ? 1 : ri(1, n - 1), S = Math.round((m / n) * 100), d1 = ri(1, S - 1), d2 = S - d1, b = r ** n;
      const D = (c) => `${c / 100}`, E = fr(m, n);
      if (Math.random() < 0.55) {
        return mk({
          en: `Find the value of ${b}^${D(d1)} × ${b}^${D(d2)}.`, bn: `${b}^${D(d1)} × ${b}^${D(d2)}-এর মান কত?`,
          ans: r ** m, wrong: [r ** (m + 1), m * r, r ** m + r],
          steps: [`একই ভিত্তি, তাই ঘাত যোগ: ${D(d1)} + ${D(d2)} = ${D(S)}`, `${D(S)} = ${E}`, `${b} = ${r}^${n} → ${b}^(${E}) = ${r}^(${n} × ${E}) = ${r}^${m}`, `= ${f(r ** m)}`],
          trick: 'দশমিক ঘাতকে ভগ্নাংশে বদলাও (0.2 = 1/5, 0.25 = 1/4, 0.5 = 1/2), তারপর ভিত্তির মূল নাও।',
        });
      }
      return mkS({
        en: `If ${b}^${D(d1)} × ${b}^? = ${f(r ** m)}, what comes in place of ?`, bn: `${b}^${D(d1)} × ${b}^? = ${f(r ** m)} হলে ?-এর জায়গায় কত বসবে?`,
        ans: D(d2), wrong: [D(S), D(S + d1), D(d2 + 10), D(Math.abs(d2 - d1) || d2 + 5), D(d2 + 5)],
        steps: [`${f(r ** m)} = ${r}^${m} = (${r}^${n})^(${E}) = ${b}^(${E})`, `${E} = ${D(S)}`, `ঘাত সমান: ${D(d1)} + ? = ${D(S)}`, `? = ${D(S)} − ${D(d1)} = ${D(d2)}`],
        trick: 'ডান পাশকে একই ভিত্তির ঘাতে লেখো; তারপর ঘাত সমান বসিয়ে বিয়োগ।',
      });
    },
  },
  {
    id: 'decsqrt', lvl: 1, bn: 'দশমিকের বর্গমূল ও নেস্টেড √',
    gen() {
      if (Math.random() < 0.5) {
        let n1, n2, n3; do { [n1, n2, n3] = [ri(1, 30), ri(1, 30), ri(1, 30)]; } while ([n1, n2, n3].some((n) => n % 10 === 0) || new Set([n1, n2, n3]).size < 3 || n1 + n2 - n3 <= 0);
        const D2 = (n) => f((n * n) / 100), ans = (n1 + n2 - n3) / 10;
        return mk({
          en: `Find the value of √${D2(n1)} + √${D2(n2)} − √${D2(n3)}.`, bn: `√${D2(n1)} + √${D2(n2)} − √${D2(n3)}-এর মান কত?`,
          ans, wrong: [(n1 + n2 + n3) / 10, (n1 + n2 - n3) / 100, ans + 1],
          steps: [`√${D2(n1)} = ${f(n1 / 10)} (দশমিকের পর 2 ঘর → মূলে 1 ঘর)`, `√${D2(n2)} = ${f(n2 / 10)}, √${D2(n3)} = ${f(n3 / 10)}`, `${f(n1 / 10)} + ${f(n2 / 10)} − ${f(n3 / 10)}`, `= ${f(ans)}`],
          trick: 'দশমিক সংখ্যার বর্গমূল: দশমিক সরিয়ে বর্গমূল নাও, তারপর ঘরসংখ্যা অর্ধেক করে দশমিক বসাও।',
        });
      }
      let a, b, c; do { c = ri(2, 20); b = ri(Math.floor(Math.sqrt(c)) + 1, 20); a = ri(Math.floor(Math.sqrt(b)) + 1, 30); } while (a === b || b === c || a === c);
      const B = b * b - c, A = a * a - b;
      return mk({
        en: `Find the value of √(${A} + √(${B} + √${c * c})).`, bn: `√(${A} + √(${B} + √${c * c}))-এর মান কত?`,
        ans: a, wrong: [b, c, a + 1],
        steps: [`ভেতর থেকে শুরু: √${c * c} = ${c}`, `${B} + ${c} = ${b * b} → √${b * b} = ${b}`, `${A} + ${b} = ${a * a} → √${a * a} = ${a}`, `= ${a}`],
        trick: 'নেস্টেড √ সবসময় সবচেয়ে ভেতরের মূল থেকে বাইরের দিকে খোলো।',
      });
    },
  },
];

// wording variety: alternate phrasings of the same question
const VARY = (q) => {
  let m = q.en.match(/^Find the value of (.*)\.$/);
  if (m) q.en = pick([`Find the value of ${m[1]}.`, `Evaluate: ${m[1]}`, `What is the value of ${m[1]}?`]);
  else if ((m = q.en.match(/^(If .*), find (?:the value of )?(.*)\.$/))) q.en = pick([`${m[1]}, find the value of ${m[2]}.`, `${m[1]}, then ${m[2]} = ?`, `${m[1]}, what is the value of ${m[2]}?`]);
  return q;
};
types.forEach((t) => { const g = t.gen; t.gen = () => VARY(g()); });

const lessons = [
  {
    t: 'ঘাতের মূল সূত্র', lvl: 1, drill: ['law', 'expval'],
    points: [
      'aⁿ মানে a-কে n বার গুণ: 2⁵ = 2 × 2 × 2 × 2 × 2 = 32। a = ভিত্তি (base), n = ঘাত (index)।',
      'একই ভিত্তির গুণে ঘাত যোগ হয়, ভাগে বিয়োগ।',
      'ঘাতের ঘাতে গুণ হয়: (a²)³ = a⁶। কিন্তু a^(2³) = a⁸ — বন্ধনী খেয়াল করো।',
      'ভিত্তি আলাদা কিন্তু ঘাত এক হলে: aⁿ × bⁿ = (ab)ⁿ।',
      'aˣ জানা থাকলে: a^(x + m) = aˣ × aᵐ, (a²)ˣ = (aˣ)²।',
    ],
    table: [['aᵐ × aⁿ', 'a^(m + n)'], ['aᵐ ÷ aⁿ', 'a^(m − n)'], ['(aᵐ)ⁿ', 'a^(mn)'], ['(ab)ⁿ', 'aⁿbⁿ'], ['(a/b)ⁿ', 'aⁿ/bⁿ'], ['a⁰', '1 (a ≠ 0)']],
    exs: [
      { q: '3⁷ × 3⁵ ÷ 3⁹ = ?', steps: ['ঘাত = 7 + 5 − 9 = 3', '3³', '= 27'] },
      { q: '2ˣ = 7 হলে 8ˣ = ?', steps: ['8ˣ = (2³)ˣ = (2ˣ)³', '= 7³', '= 343'] },
    ],
  },
  {
    t: 'শূন্য, ঋণাত্মক ও ভগ্নাংশ ঘাত', lvl: 1, drill: ['frac', 'negexp', 'decexp'],
    points: [
      'যেকোনো সংখ্যার (0 বাদে) শূন্য ঘাত = 1।',
      'ঋণাত্মক ঘাত মানে উল্টো: a^(−n) = 1/aⁿ; (a/b)^(−n) = (b/a)ⁿ। চিহ্ন বদলায় না।',
      'a^(1/n) = ⁿ√a। যেমন 8^(1/3) = ∛8 = 2।',
      'a^(m/n) = (ⁿ√a)ᵐ। আগে মূল, পরে ঘাত নিলে হিসাব ছোট থাকে।',
      'কয়েকটি ভগ্নাংশ ঘাতের গুণ-ভাগে প্রতিটি ভিত্তিকে মৌলিকের ঘাতে লেখো।',
    ],
    formula: ['a^(−n) = 1/aⁿ', 'a^(m/n) = (ⁿ√a)ᵐ'],
    exs: [
      { q: '(125)^(−2/3) = ?', steps: ['125 = 5³', '5^(3 × −2/3) = 5^(−2)', '= 1/25'] },
      { q: '27^(2/3) × 16^(−3/4) = ?', steps: ['27^(2/3) = 3² = 9', '16^(−3/4) = 2^(−3) = 1/8', '= 9/8'] },
    ],
  },
  {
    t: 'করণী (Surd): সরল, গুণ-ভাগ, যোগ-বিয়োগ', lvl: 1, drill: ['surdmul', 'simpsurd', 'surdsq', 'decsqrt'],
    points: [
      'যে মূল পুরোপুরি বের হয় না, সেটাই করণী: √2, ∛5।',
      '√(a²b) = a√b। যেমন √72 = √(36 × 2) = 6√2।',
      'একই মূলের গুণ-ভাগ: √a × √b = √(ab), √a ÷ √b = √(a/b)। গুণের পর আবার সরল করো।',
      'ভেতরের সংখ্যা একই হলে তবেই যোগ-বিয়োগ: 3√2 + 5√2 = 8√2; √2 + √3 আর সরল হয় না।',
      '(√a ± √b)² = a + b ± 2√(ab) — মাঝের পদ ভুলো না।',
    ],
    formula: ['√(a²b) = a√b', 'k√a × m√b = km√(ab)', '(√a ± √b)² = a + b ± 2√(ab)'],
    exs: [
      { q: '2√6 × 3√15 = ?', steps: ['= 6√90', '√90 = 3√10', '= 18√10'] },
      { q: '(2√3 − √5)² = ?', steps: ['12 + 5 − 2 × 2√15', '= 17 − 4√15'] },
    ],
  },
  {
    t: 'করণী ও বড় ঘাতের তুলনা', lvl: 2, drill: ['surdcmp', 'powcmp', 'diffcmp'],
    points: [
      'ভিন্ন মূলের করণী তুলনা: সব মূলের সূচকের LCM ঘাতে তোলো।',
      'বড় ঘাতের তুলনা: ঘাতগুলোর গ.সা.গু. বাইরে আনো: 2³⁰⁰ = 8¹⁰⁰, 3²⁰⁰ = 9¹⁰⁰।',
      '√(n + d) − √n = d/(√(n + d) + √n) — n বাড়লে অন্তর কমে।',
      'a + b স্থির থাকলে √a + √b বৃহত্তম যখন a ও b সবচেয়ে কাছাকাছি।',
    ],
    exs: [
      { q: '√3 ও ∛5-এর মধ্যে কোনটি বড়?', steps: ['সূচক 2 ও 3, LCM = 6', '(√3)⁶ = 3³ = 27, (∛5)⁶ = 5² = 25', '27 > 25, তাই √3 বড়'] },
      { q: '√7 − √5 না √11 − √9, কোনটি বড়?', steps: ['দুটোই 2/(দুই √-এর যোগফল)', '√7 + √5 < √11 + √9', 'তাই √7 − √5 বড়'] },
    ],
  },
  {
    t: 'হরের করণী দূর করা ও দেওয়া মান ব্যবহার', lvl: 2, drill: ['rat', 'surdval'],
    points: [
      'হরে √a থাকলে লব-হরকে √a দিয়ে গুণ করো: k/√a = k√a/a।',
      'হরে √a + √b থাকলে (√a − √b) দিয়ে গুণ করো (অনুবন্ধী, conjugate)।',
      '(√a + √b)(√a − √b) = a − b, তাই হর থেকে √ চলে যায়।',
      '√2 = 1.414-এর মতো মান দেওয়া থাকলে আগে হর মূলদ করো, তারপর মান বসাও।',
    ],
    formula: ['1/(√a + √b) = (√a − √b)/(a − b)', 'k/√a = k√a/a'],
    exs: [
      { q: '6/(√5 − √2) = ?', steps: ['লব ও হরকে (√5 + √2) দিয়ে গুণ', 'হর = 5 − 2 = 3', '6(√5 + √2)/3 = 2(√5 + √2)'] },
      { q: '√3 = 1.732 হলে 6/√3 = ?', steps: ['6/√3 = 6√3/3 = 2√3', '= 2 × 1.732 = 3.464'] },
    ],
  },
  {
    t: 'নেস্টেড ও অসীম করণী: √(a ± 2√b), √(k + √(k + …))', lvl: 2, drill: ['denest', 'infrad', 'decsqrt'],
    points: [
      '√(a + 2√b): এমন দুটি সংখ্যা p, q খোঁজো যাতে p + q = a এবং pq = b; তখন √(a + 2√b) = √p + √q।',
      '√(a − 2√b) = √p − √q (বড়টা আগে, যাতে উত্তর ধনাত্মক)।',
      'সামনে 2 না থাকলে আগে আনো: 7 + 4√3 = 7 + 2√12 → p + q = 7, pq = 12 → 4 ও 3 → 2 + √3।',
      'অসীম নেস্টেড: x = √(k + x) ধরে x² − x − k = 0। k = n(n − 1) হলে উত্তর n।',
      '√(k − √(k − …)): k = n(n + 1) হলে উত্তর n। √(k√(k√(k…))) = k।',
      'নেস্টেড সসীম √ (যেমন √(A + √(B + √C))) — সবসময় ভেতর থেকে খোলো।',
    ],
    formula: ['√(a + 2√b) = √p + √q, where p + q = a, pq = b', '√(k + √(k + …)) = n, if k = n(n − 1)', '√(k − √(k − …)) = n, if k = n(n + 1)', '√(k√(k√(k…))) = k'],
    exs: [
      { q: '√(11 + 2√30) = ?', steps: ['p + q = 11, pq = 30 → p = 6, q = 5', '11 + 2√30 = (√6 + √5)²', '= √6 + √5'] },
      { q: '√(9 − 4√5) = ?', steps: ['4√5 = 2√20', 'p + q = 9, pq = 20 → 5 ও 4', '√(9 − 2√20) = √5 − √4', '= √5 − 2'] },
      { q: '√(42 + √(42 + √(42 + …))) = ?', steps: ['x = √(42 + x) → x² − x − 42 = 0', '(x − 7)(x + 6) = 0', 'x = 7'] },
    ],
  },
  {
    t: 'ঘাতের সমীকরণ ও aˣ = bʸ = cᶻ', lvl: 2, drill: ['solvex', 'expsum', 'eqsys', 'xpowy'],
    points: [
      'দুই পাশের ভিত্তি এক হলে ঘাত সমান: aˣ = aʸ ⇒ x = y।',
      'আগে দুই পাশকে একই ভিত্তিতে আনো: 4 = 2², 8 = 2³, 16 = 2⁴, 27 = 3³, 125 = 5³।',
      'aˣ ± aˣ⁻¹ ধরনের হলে সবচেয়ে ছোট ঘাত সাধারণ উৎপাদক হিসেবে বের করো।',
      'aˣ = bʸ = cᶻ = k ধরো; a = k^(1/x) ইত্যাদি লিখে a, b, c-এর সম্পর্ক কাজে লাগাও। ab = c হলে 1/x + 1/y = 1/z।',
      'aˣ = b, bʸ = c, cᶻ = a হলে xyz = 1।',
    ],
    formula: ['aˣ = aʸ ⇒ x = y', 'aˣ = bʸ = (ab)ᶻ ⇒ 1/x + 1/y = 1/z'],
    exs: [
      { q: '4^(x + 1) = 8^(x − 1) হলে x = ?', steps: ['2^(2x + 2) = 2^(3x − 3)', '2x + 2 = 3x − 3', 'x = 5'] },
      { q: '2ˣ = 3ʸ = 6^(−z) হলে 1/x + 1/y + 1/z = ?', steps: ['ধরি = k: 2 = k^(1/x), 3 = k^(1/y), 6 = k^(−1/z)', '2 × 3 = 6 → 1/x + 1/y = −1/z', 'যোগফল = 0'] },
    ],
  },
  {
    t: 'x + 1/x ধরনের করণীর প্রশ্ন', lvl: 3, drill: ['conj', 'xysym'],
    points: [
      'x = a + √b এবং a² − b = 1 হলে 1/x = a − √b; তখন x + 1/x = 2a।',
      'x = √a + √(a − 1) হলে 1/x = √a − √(a − 1)।',
      'x = (√a + √b)/(√a − √b) হলে x + 1/x = 2(a + b)/(a − b)।',
      'x² + 1/x² = (x + 1/x)² − 2; x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x)।',
      'x − 1/x চাইলে: x = a + √b, 1/x = a − √b হলে x − 1/x = 2√b (a কাটে)।',
      'x = √p + √q, y = √p − √q হলে x² + y² = 2(p + q), xy = p − q — বাকি সব রাশি এই দুটো দিয়ে।',
    ],
    formula: ['x² + 1/x² = (x + 1/x)² − 2', 'x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x)'],
    exs: [
      { q: 'x = (√3 + √2)/(√3 − √2) হলে x² + 1/x² = ?', steps: ['x + 1/x = 2(3 + 2)/(3 − 2) = 10', 'x² + 1/x² = 10² − 2', '= 98'] },
      { q: 'x = 2 + √3 হলে x³ + 1/x³ = ?', steps: ['1/x = 2 − √3 (কারণ 4 − 3 = 1)', 'x + 1/x = 4', '4³ − 3 × 4 = 64 − 12 = 52'] },
    ],
  },
  {
    t: 'Advanced: টেলিস্কোপিং করণী ও চক্রাকার ঘাত', lvl: 3, drill: ['ratsum', 'cyclic', 'compdiv'],
    points: [
      '1/(√k + √(k + 1)) = √(k + 1) − √k — যোগ করলে মাঝের সব কাটা যায়: উত্তর √শেষ − √প্রথম।',
      'পার্থক্য 2 হলে (1/(√1 + √3) + 1/(√3 + √5) + …) শেষে 2 দিয়ে ভাগ।',
      '1/(√(k + 1) − √k) = √(k + 1) + √k; চিহ্ন +, −, + … হলে শুধু প্রথম ও শেষ থাকে।',
      'চক্রাকার ঘাত: (xᵃ/xᵇ)^(a + b) × (xᵇ/xᶜ)^(b + c) × (xᶜ/xᵃ)^(c + a) = 1, কারণ ঘাতের যোগফল 0।',
      '1/(1 + x^(b − a) + x^(c − a)) + … (চক্রাকারে) = 1 — প্রতিটি পদকে xᵃ, xᵇ, xᶜ দিয়ে গুণ করলে হর এক হয়।',
      '[√(a + x) + √(a − x)]/[√(a + x) − √(a − x)] = k হলে দুবার componendo-dividendo: x = 2ak/(k² + 1)।',
    ],
    formula: ['1/(√k + √(k + 1)) = √(k + 1) − √k', '(x^a/x^b)^(a + b) × (x^b/x^c)^(b + c) × (x^c/x^a)^(c + a) = 1'],
    exs: [
      { q: '1/(√1 + √2) + 1/(√2 + √3) + … + 1/(√99 + √100) = ?', steps: ['প্রতিটি পদ = √(k + 1) − √k', 'যোগফল = √100 − √1', '= 10 − 1 = 9'] },
      { q: '1/(3 − √8) − 1/(√8 − √7) + 1/(√7 − √6) − 1/(√6 − √5) + 1/(√5 − 2) = ?', steps: ['প্রতিটি 1/(√(k + 1) − √k) = √(k + 1) + √k', '(3 + √8) − (√8 + √7) + (√7 + √6) − (√6 + √5) + (√5 + 2)', '= 3 + 2 = 5'] },
    ],
  },
];

const calcs = [
  {
    id: 'pow', name: 'a^(m/n)-এর মান', fields: [{ k: 'a', l: 'ভিত্তি (a)', d: 125 }, { k: 'm', l: 'ঘাতের লব (m, ঋণাত্মক চলবে)', d: -2 }, { k: 'n', l: 'ঘাতের হর (n)', d: 3 }],
    run: ({ a, m, n }) => {
      if (!(a > 0) || !Number.isInteger(m) || !Number.isInteger(n) || n <= 0) return null;
      const r = Math.round(a ** (1 / n)), exact = Number.isInteger(a) && r ** n === a;
      const v = a ** (m / n);
      const st = [`a^(m/n) = (ⁿ√a)ᵐ`];
      if (exact) st.push(`${n}-তম মূল: ${a} = ${r}^${n} → ${r}`, `${r}^${sn(m)}${m < 0 ? ` = 1/${r}^${-m}` : ''}`, `= ${m >= 0 ? f(r ** m) : `1/${f(r ** -m)}`}${m < 0 ? ` ≈ ${f(v)}` : ''}`);
      else st.push(`${a}^(${fr(m, n)}) ≈ ${f(v)}`, 'ভিত্তিটি পূর্ণ n-তম ঘাত নয়, তাই আসন্ন মান দেখানো হলো');
      return { ans: exact ? (m >= 0 ? f(r ** m) : `1/${f(r ** -m)}`) : `≈ ${f(v)}`, steps: st };
    },
  },
  {
    id: 'rat', name: 'k/(√a ± √b)-র হর মূলদকরণ', fields: [{ k: 'k', l: 'লব (k)', d: 6 }, { k: 'a', l: 'a', d: 5 }, { k: 's', l: 'চিহ্ন (+ বা −)', d: '−', text: true }, { k: 'b', l: 'b', d: 2 }],
    run: ({ k, a, s, b }) => {
      const minus = /[-−]/.test(String(s));
      if (!(a > 0) || !(b > 0) || a === b || !Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(k)) return null;
      const d = a - b, conj = `√${a} ${minus ? '+' : '−'} √${b}`, g = gcd(Math.abs(k), Math.abs(d)), kk = k / g, dd = d / g;
      const res = dd === 1 ? `${kk === 1 ? '' : kk}(${conj})` : dd === -1 ? `${-kk}(${conj})` : `${kk}(${conj})/${dd}`;
      return { ans: res, steps: [`লব ও হরকে (${conj}) দিয়ে গুণ`, `হর = (√${a})² − (√${b})² = ${a} − ${b} = ${d}`, `= ${k}(${conj})/${d}`, `= ${res}`] };
    },
  },
  {
    id: 'cmp', name: 'দুটি করণীর তুলনা (ⁿ√a বনাম ᵐ√b)', fields: [{ k: 'a', l: 'a', d: 3 }, { k: 'n', l: 'a-এর মূল (n)', d: 2 }, { k: 'b', l: 'b', d: 5 }, { k: 'm', l: 'b-এর মূল (m)', d: 3 }],
    run: ({ a, n, b, m }) => {
      if (![n, m].every((x) => Number.isInteger(x) && x >= 2 && x <= 12) || !(a > 0) || !(b > 0)) return null;
      const L = lcm(n, m), A = a ** (L / n), B = b ** (L / m), s = A > B ? '>' : A < B ? '<' : '=';
      const R = (x, k) => (RT[k] ? `${RT[k]}${x}` : `${x}^(1/${k})`), X = R(a, n), Y = R(b, m);
      return { ans: `${X} ${s} ${Y}`, steps: [`সূচকের LCM(${n}, ${m}) = ${L}`, `(${X})^${L} = ${a}^${L / n} = ${f(A)}`, `(${Y})^${L} = ${b}^${L / m} = ${f(B)}`, `${f(A)} ${s} ${f(B)}, তাই ${X} ${s} ${Y}`] };
    },
  },
  {
    id: 'xrecip', name: 'x = a + √b হলে x + 1/x, x² + 1/x²', fields: [{ k: 'a', l: 'a', d: 2 }, { k: 'b', l: 'b', d: 3 }],
    run: ({ a, b }) => {
      if (!Number.isInteger(a) || !Number.isInteger(b) || a <= 0 || b <= 0 || isSq(b) || a * a === b) return null;
      const D = a * a - b, s = a + Math.sqrt(b) + (a - Math.sqrt(b)) / D;
      if (D === 1) return { ans: `x + 1/x = ${2 * a}, x² + 1/x² = ${4 * a * a - 2}, x³ + 1/x³ = ${8 * a ** 3 - 6 * a}`, steps: [`a² − b = ${a * a} − ${b} = 1`, `তাই 1/x = ${a} − √${b}`, `x + 1/x = ${2 * a}`, `x² + 1/x² = ${2 * a}² − 2 = ${4 * a * a - 2}`, `x³ + 1/x³ = ${2 * a}³ − 3 × ${2 * a} = ${8 * a ** 3 - 6 * a}`] };
      return { ans: `x + 1/x ≈ ${f(s)}, x² + 1/x² ≈ ${f(s * s - 2)}`, steps: [`1/x = (${a} − √${b})/(${a * a} − ${b}) = (${a} − √${b})/${D}`, `x + 1/x = ${a} + √${b} + (${a} − √${b})/${D} ≈ ${f(s)}`, `x² + 1/x² = (x + 1/x)² − 2 ≈ ${f(s * s - 2)}`] };
    },
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, types, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'ঘাত (index) মানে বারবার গুণ: aⁿ = a × a × … (n বার)। সব সূত্র এই এক সংজ্ঞা থেকেই আসে।',
    'একই ভিত্তি হলে ঘাত নিয়ে হিসাব: গুণে যোগ, ভাগে বিয়োগ, ঘাতের ঘাতে গুণ।',
    'a⁰ = 1, a^(−n) = 1/aⁿ, a^(1/n) = ⁿ√a, a^(m/n) = (ⁿ√a)ᵐ — শূন্য, ঋণাত্মক, ভগ্নাংশ ঘাত একই নিয়মের সম্প্রসারণ।',
    'প্রায় সব ঘাতের প্রশ্নের প্রথম কাজ: সংখ্যাগুলোকে মৌলিক ভিত্তির ঘাতে লেখা (8 = 2³, 81 = 3⁴, 625 = 5⁴)।',
    'ভিত্তি এক হলে ঘাত সমান বসানো যায়: aˣ = aʸ ⇒ x = y — এটাই সমীকরণের চাবি।',
    'করণী (surd) = যে মূল পুরো বের হয় না। √(a²b) = a√b করে সরল করো; একই √-এর ভেতরের সংখ্যা মিললে তবেই যোগ-বিয়োগ।',
    'হরে √ থাকলে অনুবন্ধী (conjugate) দিয়ে গুণ করো: (√a + √b)(√a − √b) = a − b।',
    'a² − b = 1 হলে a + √b ও a − √b পরস্পরের উল্টো — x + 1/x ধরনের প্রায় সব প্রশ্ন এখান থেকে।',
    'তুলনার প্রশ্নে সবাইকে একই মূল বা একই ঘাতে আনো (LCM বা HCF), তারপর সাধারণ সংখ্যা তুলনা।',
    'নেস্টেড √(a ± 2√b) = √p ± √q যেখানে p + q = a, pq = b; অসীম নেস্টেড হলে নিজেকেই x ধরে দ্বিঘাত সমীকরণ।',
  ],
  patterns: [
    P('একই ভিত্তির গুণ-ভাগ', 'দেখলেই বুঝবে: একই সংখ্যার বিভিন্ন ঘাত গুণ/ভাগ হচ্ছে।', ['ঘাতগুলো আলাদা লেখো', 'গুণে যোগ, ভাগে বিয়োগ', 'শেষে মান বের করো'], { q: '5⁹ × 5⁴ ÷ 5¹¹ = ?', steps: ['ঘাত = 9 + 4 − 11 = 2', '5² = 25'] }, ['law'], 'aᵐ × aⁿ ÷ aᵖ = a^(m + n − p)', 'ভিত্তি গুণ করে ফেলা (5 × 5 = 25-এর ঘাত) — ভুল।'),
    P('ঘাতের ঘাত', 'দেখলেই বুঝবে: (aᵐ)ⁿ বা a^(mⁿ) আকার।', ['বন্ধনী থাকলে ঘাত গুণ', 'বন্ধনী না থাকলে ওপরের ঘাত আগে হিসাব'], { q: '(2³)² ÷ 2⁴ = ?', steps: ['(2³)² = 2⁶', '2⁶ ÷ 2⁴ = 2²', '= 4'] }, ['law'], '(aᵐ)ⁿ = a^(mn)', '(2³)² = 2⁶ কিন্তু 2^(3²) = 2⁹।'),
    P('ভগ্নাংশ ঘাত a^(m/n)', 'দেখলেই বুঝবে: ঘাতে ভগ্নাংশ, ভিত্তি একটি পূর্ণ ঘাত সংখ্যা।', ['ভিত্তিকে rⁿ আকারে লেখো', 'আগে n-তম মূল, তারপর m ঘাত'], { q: '81^(3/4) = ?', steps: ['81 = 3⁴', '81^(3/4) = 3^(4 × 3/4) = 3³', '= 27'] }, ['frac', 'cyclic'], 'a^(m/n) = (ⁿ√a)ᵐ'),
    P('ভগ্নাংশের ঋণাত্মক ঘাত', 'দেখলেই বুঝবে: (p/q)^(−n)।', ['ভগ্নাংশ উল্টাও', 'ঘাত ধনাত্মক করো', 'লব-হর আলাদা ঘাতে তোলো'], { q: '(2/3)^(−3) = ?', steps: ['(2/3)^(−3) = (3/2)³', '= 27/8'] }, ['negexp'], '(a/b)^(−n) = (b/a)ⁿ', 'ঋণাত্মক ঘাত উত্তরকে ঋণাত্মক করে না।'),
    P('দশমিক ঘাত', 'দেখলেই বুঝবে: b^0.13 × b^0.07 বা b^0.2 ধরনের ঘাত।', ['একই ভিত্তির ঘাত যোগ করো', 'দশমিককে ভগ্নাংশে বদলাও (0.2 = 1/5, 0.25 = 1/4)', 'ভিত্তির সেই মূল নাও'], { q: '243^0.13 × 243^0.07 = ?', steps: ['ঘাত = 0.13 + 0.07 = 0.2 = 1/5', '243 = 3⁵', '243^(1/5) = 3'] }, ['decexp']),
    P('aˣ জানা, অন্য ঘাত চাই', 'দেখলেই বুঝবে: "If 3ˣ = 5, find 9^(x + 1)"।', ['নতুন রাশিকে (aˣ)-এর আকারে লেখো', 'aˣ-এর মান বসাও'], { q: '3ˣ = 5 হলে 9^(x + 1) = ?', steps: ['9^(x + 1) = 9ˣ × 9 = (3ˣ)² × 9', '= 25 × 9', '= 225'] }, ['expval'], 'a^(x + m) = aˣ × aᵐ, (a²)ˣ = (aˣ)²'),
    P('একই ভিত্তিতে এনে সমীকরণ', 'দেখলেই বুঝবে: দুই পাশে 4, 8, 9, 27 ইত্যাদির ঘাত, ঘাতে x।', ['দুই পাশকে একই মৌলিক ভিত্তিতে লেখো', 'ঘাত সমান বসাও', 'সরল সমীকরণ সমাধান'], { q: '9^(x − 1) = 27^(x − 3) হলে x = ?', steps: ['3^(2x − 2) = 3^(3x − 9)', '2x − 2 = 3x − 9', 'x = 7'] }, ['solvex'], 'aˣ = aʸ ⇒ x = y'),
    P('√ বা মূলের ভেতরে ঘাত', 'দেখলেই বুঝবে: √(5ⁿ) = 125 বা ∛(2ˣ) = 16 ধরনের।', ['√ মানে ঘাত 1/2, ∛ মানে 1/3', 'ডান পাশকে একই ভিত্তিতে লেখো', 'ঘাত সমান বসাও'], { q: '√(5ⁿ) = 125 হলে n = ?', steps: ['5^(n/2) = 5³', 'n/2 = 3', 'n = 6'] }, ['solvex']),
    P('ঘাতের যোগ-বিয়োগে x', 'দেখলেই বুঝবে: 2^(x + 2) − 2ˣ = 96 — একই ভিত্তির ঘাত যোগ/বিয়োগ।', ['সবচেয়ে ছোট ঘাত সাধারণ উৎপাদক নাও', 'বন্ধনীর ভেতরটা সংখ্যা হয়ে যায়', 'ভাগ করে aˣ বের করো'], { q: '2^(x + 2) − 2ˣ = 96 হলে x = ?', steps: ['2ˣ(2² − 1) = 96', '2ˣ = 32 = 2⁵', 'x = 5'] }, ['expsum'], undefined, 'ঘাত যোগ-বিয়োগের নিয়ম শুধু গুণ-ভাগে; এখানে 2^(x + 2) − 2ˣ ≠ 2².'),
    P('ঘাতের যুগপৎ সমীকরণ', 'দেখলেই বুঝবে: দুটো ঘাতের সমীকরণ, ঘাতে x + y ও x − y।', ['দুটোকেই একই ভিত্তিতে আনো', 'x + y ও x − y-এর মান পাও', 'যোগ-বিয়োগে x, y'], { q: '2^(x + y) = 64 এবং 4^(x − y) = 16 হলে x = ?', steps: ['x + y = 6', '2^(2(x − y)) = 2⁴ → x − y = 2', 'x = 4, y = 2'] }, ['eqsys']),
    P('aˣ = bʸ = cᶻ = k', 'দেখলেই বুঝবে: তিনটি ঘাত সমান, আর ভিত্তিগুলোর গুণ-সম্পর্ক আছে (3 × 5 = 15)।', ['সবগুলো = k ধরো', 'a = k^(1/x), b = k^(1/y), c = k^(1/z)', 'ab = c হলে 1/x + 1/y = 1/z'], { q: '3ˣ = 5ʸ = 15ᶻ হলে z = ?', steps: ['3 × 5 = 15 → k^(1/x + 1/y) = k^(1/z)', '1/z = (x + y)/xy', 'z = xy/(x + y)'] }, ['xpowy'], 'aˣ = bʸ = (ab)ᶻ ⇒ 1/x + 1/y = 1/z'),
    P('শৃঙ্খল ঘাত aˣ = b, bʸ = c, cᶻ = a', 'দেখলেই বুঝবে: একটার ফল পরেরটার ভিত্তি, ঘুরে প্রথমটায় ফেরে।', ['একটা থেকে শুরু করে পরপর বসাও', 'a = a^(xyz)', 'xyz = 1'], { q: '2ˣ = 3, 3ʸ = 5, 5ᶻ = 2 হলে xyz = ?', steps: ['2 = 5ᶻ = (3ʸ)ᶻ = (2ˣ)^(yz)', '2¹ = 2^(xyz)', 'xyz = 1'] }, ['xpowy']),
    P('করণী সরল করে যোগ-বিয়োগ', 'দেখলেই বুঝবে: √50 + √18 − √8 — ভেতরের সংখ্যা আলাদা কিন্তু একই করণীতে নামে।', ['প্রতিটি থেকে পূর্ণবর্গ বের করো', 'k√p আকারে লেখো', 'সামনের সংখ্যা যোগ-বিয়োগ'], { q: '√50 + √18 − √8 = ?', steps: ['5√2 + 3√2 − 2√2', '= 6√2'] }, ['simpsurd'], undefined, '√a + √b ≠ √(a + b)।'),
    P('করণীর গুণ-ভাগ', 'দেখলেই বুঝবে: k√a × m√b বা ∛a × ∛b।', ['সামনের সংখ্যা গুণ, ভেতরের সংখ্যা গুণ', 'ভেতর থেকে পূর্ণবর্গ/পূর্ণঘন বের করো'], { q: '3√6 × 2√10 = ?', steps: ['= 6√60', '√60 = 2√15', '= 12√15'] }, ['surdmul']),
    P('(√a ± √b)² বিস্তার', 'দেখলেই বুঝবে: দুই করণীর যোগ/বিয়োগের বর্গ।', ['a + b লেখো', 'মাঝের 2√(ab) যোগ বা বিয়োগ'], { q: '(√5 + √3)² = ?', steps: ['5 + 3 + 2√15', '= 8 + 2√15'] }, ['surdsq'], '(√a ± √b)² = a + b ± 2√(ab)'),
    P('দশমিকের বর্গমূল ও সসীম নেস্টেড √', 'দেখলেই বুঝবে: √6.25, √0.09 বা √(A + √(B + √C))।', ['দশমিক: দশমিকের পর ঘরসংখ্যা অর্ধেক', 'নেস্টেড: সবচেয়ে ভেতরের √ আগে'], { q: '√(40 + √(76 + √25)) = ?', steps: ['√25 = 5', '√(76 + 5) = √81 = 9', '√(40 + 9) = √49 = 7'] }, ['decsqrt']),
    P('হরের করণী দূর করা', 'দেখলেই বুঝবে: k/(√a ± √b) বা k/√a।', ['হরের অনুবন্ধী দিয়ে লব-হর গুণ', 'হর = a − b', 'লব সরল করো'], { q: '10/(√7 − √2) = ?', steps: ['লব-হর × (√7 + √2)', 'হর = 7 − 2 = 5', '= 2(√7 + √2)'] }, ['rat'], '1/(√a + √b) = (√a − √b)/(a − b)'),
    P('দেওয়া √ মান দিয়ে হিসাব', 'দেখলেই বুঝবে: "If √3 = 1.732, find …"।', ['আগে হর মূলদ করে সরল আকার আনো', 'শেষে মান বসাও'], { q: '√3 = 1.732 হলে (√3 + 1)/(√3 − 1) = ?', steps: ['লব-হর × (√3 + 1): (4 + 2√3)/2', '= 2 + √3', '= 3.732'] }, ['surdval'], undefined, 'সরাসরি দশমিক ভাগ করলে সময় নষ্ট ও ভুল।'),
    P('ভিন্ন মূলের করণীর তুলনা', 'দেখলেই বুঝবে: √3, ∛5, ∜10 ইত্যাদির বড়-ছোট।', ['মূলের সূচকগুলোর LCM নাও', 'সবাইকে সেই ঘাতে তোলো', 'সাধারণ সংখ্যা তুলনা'], { q: '∜10 ও ∛6-এর মধ্যে বড় কোনটি?', steps: ['LCM(4, 3) = 12', '(∜10)¹² = 10³ = 1000, (∛6)¹² = 6⁴ = 1296', '∛6 বড়'] }, ['surdcmp']),
    P('বড় ঘাতের তুলনা', 'দেখলেই বুঝবে: 2⁶⁰, 3⁴⁰, 5²⁰ — বিশাল ঘাত।', ['ঘাতগুলোর HCF বের করো', 'প্রতিটিকে (…)^HCF আকারে লেখো', 'ভেতরের ছোট সংখ্যা তুলনা'], { q: '2⁶⁰, 3⁴⁰, 5²⁰-এর মধ্যে বৃহত্তম কোনটি?', steps: ['HCF = 20', '8²⁰, 9²⁰, 5²⁰', '3⁴⁰ বৃহত্তম'] }, ['powcmp']),
    P('√a ± √b ধরনের রাশির তুলনা', 'দেখলেই বুঝবে: √12 − √10, √10 − √8 বা √7 + √5, √8 + √4 তুলনা।', ['অন্তর সমান হলে: √(n + d) − √n = d/(√(n + d) + √n), ছোট n-এর মান বড়', 'যোগফল স্থির হলে: বর্গ করে 2√(ab) তুলনা'], { q: '√7 + √5 ও √8 + √4-এর মধ্যে বড় কোনটি?', steps: ['বর্গ: 12 + 2√35 ও 12 + 2√32', '35 > 32', '√7 + √5 বড়'] }, ['diffcmp']),
    P('x = a + √b (a² − b = 1) হলে x + 1/x', 'দেখলেই বুঝবে: x = 3 + √8, 2 + √3, 5 − √24 ইত্যাদি।', ['a² − b = 1 যাচাই করো', '1/x = a − √b', 'x + 1/x = 2a, তারপর বর্গ/ঘনের সূত্র'], { q: 'x = 3 + √8 হলে x² + 1/x² = ?', steps: ['1/x = 3 − √8', 'x + 1/x = 6', '6² − 2 = 34'] }, ['conj'], 'x² + 1/x² = (x + 1/x)² − 2; x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x)'),
    P('x = (√a + √b)/(√a − √b)', 'দেখলেই বুঝবে: x ভগ্নাংশ, লব-হর পরস্পরের অনুবন্ধী।', ['1/x হলো উল্টো ভগ্নাংশ', 'x + 1/x = 2(a + b)/(a − b)'], { q: 'x = (√5 + √3)/(√5 − √3) হলে x² + 1/x² = ?', steps: ['x + 1/x = 2(5 + 3)/(5 − 3) = 8', '8² − 2', '= 62'] }, ['conj'], 'x + 1/x = 2(a + b)/(a − b)'),
    P('x − 1/x ও √(a + 2√b) − 1/√(a + 2√b)', 'দেখলেই বুঝবে: বিয়োগফল চাওয়া, x অনুবন্ধী জোড়ার একটি।', ['x ও 1/x খোলো (a² − b = 1 হলে শুধু চিহ্ন আলাদা)', 'বিয়োগে পূর্ণসংখ্যার অংশ কাটে'], { q: '√(3 + 2√2) − 1/√(3 + 2√2) = ?', steps: ['√(3 + 2√2) = √2 + 1', '1/(√2 + 1) = √2 − 1', 'বিয়োগ = 2'] }, ['xysym', 'denest']),
    P('অনুবন্ধী জোড়া x = √p + √q, y = √p − √q', 'দেখলেই বুঝবে: x, y দুটোই দেওয়া, চাওয়া x² + y², (x² + y²)/xy, x² + xy + y²।', ['x² + y² = 2(p + q)', 'xy = p − q', 'চাওয়া রাশিতে বসাও'], { q: 'x = √7 + √3, y = √7 − √3 হলে (x² + y²)/xy = ?', steps: ['x² + y² = 20', 'xy = 4', '= 5'] }, ['xysym']),
    P('উচ্চ ঘাত a⁶ + b⁶ (অনুবন্ধী জোড়া)', 'দেখলেই বুঝবে: a = √(7 + 4√3), b = √(7 − 4√3) ধরনের, a⁶ + b⁶ বা a⁴ + b⁴ চাওয়া।', ['a² + b² ও a²b² বের করো', 'u³ + v³ = (u + v)³ − 3uv(u + v), u = a², v = b²'], { q: 'a = √(7 + 4√3), b = √(7 − 4√3) হলে a⁶ + b⁶ = ?', steps: ['a² + b² = 14, a²b² = 49 − 48 = 1', 'a⁶ + b⁶ = 14³ − 3 × 1 × 14', '= 2744 − 42 = 2702'] }, ['conj']),
    P('নেস্টেড করণী √(a ± 2√b)', 'দেখলেই বুঝবে: √(8 + 2√15), √(7 − 4√3) — √-এর ভেতরে আবার √।', ['ভেতরের পদ 2√b আকারে আনো', 'p + q = a, pq = b এমন p, q খোঁজো', 'উত্তর √p ± √q'], { q: '√(7 − 4√3) = ?', steps: ['4√3 = 2√12', 'p + q = 7, pq = 12 → 4, 3', '= 2 − √3'] }, ['denest'], '√(a + 2√b) = √p + √q, p + q = a, pq = b'),
    P('দুই নেস্টেড করণীর যোগ/বিয়োগ', 'দেখলেই বুঝবে: √(a + 2√b) + √(a − 2√b)।', ['প্রতিটিকে √p ± √q আকারে খোলো', 'যোগে 2√p, বিয়োগে 2√q'], { q: '√(9 + 2√14) + √(9 − 2√14) = ?', steps: ['7 + 2 = 9, 7 × 2 = 14', '(√7 + √2) + (√7 − √2)', '= 2√7'] }, ['denest']),
    P('অসীম নেস্টেড করণী', 'দেখলেই বুঝবে: √(k + √(k + √(k + …))) বা √(k√(k√…)) — তিন বিন্দু (…) দিয়ে অসীম।', ['পুরো রাশি = x ধরো, ভেতরেও x', 'x² = k ± x বা x² = kx', 'ধনাত্মক মূল নাও'], { q: '√(30 − √(30 − √(30 − …))) = ?', steps: ['x² = 30 − x', 'x² + x − 30 = 0 → (x + 6)(x − 5) = 0', 'x = 5'] }, ['infrad'], 'k = n(n − 1): √(k + …) = n; k = n(n + 1): √(k − …) = n; √(k√(k…)) = k'),
    P('টেলিস্কোপিং করণী যোগফল', 'দেখলেই বুঝবে: 1/(√1 + √2) + 1/(√2 + √3) + … — পরপর সংখ্যার √ হরে।', ['প্রতিটি পদ মূলদ করো: √(k + 1) − √k', 'মাঝের পদ কাটে', 'উত্তর √শেষ − √প্রথম (অন্তর 2 হলে ÷ 2)'], { q: '1/(√1 + √2) + … + 1/(√48 + √49) = ?', steps: ['প্রতিটি = √(k + 1) − √k', '= √49 − √1', '= 6'] }, ['ratsum']),
    P('চক্রাকার ঘাতের গুণফল', 'দেখলেই বুঝবে: (xᵃ/xᵇ)^(a + b) × (xᵇ/xᶜ)^(b + c) × (xᶜ/xᵃ)^(c + a) বা 1/(1 + x^(b − a) + x^(c − a)) + …।', ['প্রতিটি পদের ঘাত বের করো', 'ঘাতের যোগফল 0 → উত্তর 1', 'ভগ্নাংশ ধরনে প্রতিটি পদকে xᵃ, xᵇ, xᶜ দিয়ে গুণ করে হর এক করো'], { q: '(x²/x³)⁵ × (x³/x⁴)⁷ × (x⁴/x²)⁶ = ?', steps: ['ঘাত: −5, −7, +12', 'যোগফল = 0', 'x⁰ = 1'] }, ['cyclic'], undefined, 'উত্তর 1, শূন্য নয় — x⁰ = 1।'),
    P('Componendo-dividendo করণী সমীকরণ', 'দেখলেই বুঝবে: [√(a + x) + √(a − x)]/[√(a + x) − √(a − x)] = k।', ['C-D: √(a + x)/√(a − x) = (k + 1)/(k − 1)', 'বর্গ করো', 'আবার C-D: a/x = (k² + 1)/2k'], { q: '[√(10 + x) + √(10 − x)]/[√(10 + x) − √(10 − x)] = 2 হলে x = ?', steps: ['√(10 + x)/√(10 − x) = 3', '(10 + x)/(10 − x) = 9', 'x = 8'] }, ['compdiv'], 'x = 2ak/(k² + 1)'),
    P('করণীর মধ্যসমানুপাতী (mean proportional)', 'দেখলেই বুঝবে: "mean proportional of (8 − 2√7) and (12 + 3√7)"।', ['মধ্যসমানুপাতী = √(দুটির গুণফল)', 'সাধারণ উৎপাদক বের করে অনুবন্ধী গুণ'], { q: '(8 − 2√7) ও (12 + 3√7)-এর মধ্যসমানুপাতী কত?', steps: ['গুণফল = 2(4 − √7) × 3(4 + √7) = 6 × 9 = 54', '√54', '= 3√6'] }),
    P('করণী সমীকরণ √(x + a) + √(x − b) = c', 'দেখলেই বুঝবে: দুই √-এর যোগফল একটা সংখ্যা।', ['u = √(x + a), v = √(x − b) ধরো', 'u² − v² = a + b → u − v = (a + b)/c', 'u + v = c ও u − v থেকে u, তারপর x'], { q: '√(x + 5) + √(x − 3) = 4 হলে x = ?', steps: ['u² − v² = 8, u + v = 4 → u − v = 2', 'u = 3 → x + 5 = 9', 'x = 4'] }),
  ],
  mistakes: [
    'aᵐ + aⁿ-কে a^(m + n) লেখা — ঘাতের যোগ শুধু গুণে।',
    '(aᵐ)ⁿ ও a^(mⁿ) গুলিয়ে ফেলা।',
    'ঋণাত্মক ঘাত দেখে উত্তর ঋণাত্মক ধরা: 2^(−3) = 1/8, −8 নয়।',
    '√a + √b = √(a + b) লেখা; (√a + √b)²-এ মাঝের 2√(ab) বাদ দেওয়া।',
    'হর মূলদ করার সময় হরের চিহ্ন না উল্টিয়ে একই রাশি দিয়ে গুণ।',
    'x + 1/x প্রশ্নে a² − b = 1 যাচাই না করেই 1/x = a − √b ধরা।',
    'x² + 1/x² = (x + 1/x)² − 2 — "− 2" ভুলে যাওয়া; ঘনে "− 3(x + 1/x)" ভুলে যাওয়া।',
    'অসীম নেস্টেড √-এ ঋণাত্মক মূলটাও উত্তর ধরা।',
    'করণী তুলনায় ভিন্ন সূচকের করণী সরাসরি ভেতরের সংখ্যা দেখে তুলনা (∛6 বনাম √5)।',
    'চক্রাকার ঘাতের উত্তর 0 লেখা — আসলে x⁰ = 1।',
  ],
  revise: [
    'aᵐ × aⁿ = a^(m + n), aᵐ ÷ aⁿ = a^(m − n), (aᵐ)ⁿ = a^(mn)',
    'a⁰ = 1, a^(−n) = 1/aⁿ, (a/b)^(−n) = (b/a)ⁿ',
    'a^(m/n) = (ⁿ√a)ᵐ; 0.2 = 1/5, 0.25 = 1/4, 0.5 = 1/2',
    'aˣ = aʸ ⇒ x = y (a ≠ 0, ±1)',
    'aˣ = bʸ = (ab)ᶻ ⇒ 1/x + 1/y = 1/z; aˣ = b, bʸ = c, cᶻ = a ⇒ xyz = 1',
    '√(a²b) = a√b; √a × √b = √(ab)',
    '(√a ± √b)² = a + b ± 2√(ab); (√a + √b)(√a − √b) = a − b',
    '1/(√(k + 1) + √k) = √(k + 1) − √k',
    'x = (√a + √b)/(√a − √b) ⇒ x + 1/x = 2(a + b)/(a − b)',
    'a² − b = 1 ⇒ 1/(a + √b) = a − √b',
    'x² + 1/x² = (x + 1/x)² − 2; x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x)',
    '√(a + 2√b) = √p + √q (p + q = a, pq = b)',
    '√(k + √(k + …)) = n (k = n(n − 1)); √(k − √(k − …)) = n (k = n(n + 1)); √(k√(k…)) = k',
    'Surd comparison: raise all to LCM of root indices',
    'Big power comparison: take HCF of exponents',
    '√(n + d) − √n decreases as n increases',
    'C-D: [√(a + x) + √(a − x)]/[√(a + x) − √(a − x)] = k ⇒ x = 2ak/(k² + 1)',
    'Cyclic index product = 1 (sum of exponents = 0)',
  ],
};

export default { id: 'indices', icon: 'aⁿ', en: 'Surds & Indices', bn: 'করণী ও সূচক', color: '#c2410c', types, lessons, calcs, notes };
