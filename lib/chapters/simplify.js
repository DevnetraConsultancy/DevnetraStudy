import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';

const M = '−';
const fr = (n, d) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(Math.abs(n), d) || 1; n /= g; d /= g;
  return (n < 0 ? M : '') + (d === 1 ? `${Math.abs(n)}` : `${Math.abs(n)}/${d}`);
};
const mixed = (n, d) => {
  const g = gcd(n, d); n /= g; d /= g;
  const w = Math.floor(n / d), r = n % d;
  return r === 0 ? `${w}` : w === 0 ? `${r}/${d}` : `${w} ${r}/${d}`;
};
const dec = (n, k) => (n / 10 ** k).toFixed(k).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
const bar = (s) => s.split('').map((c) => c + '̅').join('');
const lcm = (a, b) => (a / gcd(a, b)) * b;
const factorise = (n) => { const r = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) r.push([p, e]); } if (n > 1) r.push([n, 1]); return r; };
// String MCQ padded with generated fillers (fillers must never equal the answer; mkS drops exact duplicates).
const mkF = (o, fill) => {
  const w = [...o.wrong];
  for (let g = 0; g < 60; g++) w.push(fill());
  return mkS({ ...o, wrong: w });
};
// Full worked explanation ("বুঝিয়ে সমাধান") built from a question's own numbers.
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
// Exact long division n/d truncated to k decimal places (no float rounding), e.g. 37/99 → "0.37373".
const longDiv = (n, d, k) => { let s = `${Math.floor(n / d)}.`, r = n % d; for (let i = 0; i < k; i++) { r *= 10; s += Math.floor(r / d); r %= d; } return s; };
const digs = (n) => String(n).split('').join(' + ');

const types = [
  {
    id: 'bodmas', lvl: 1, bn: 'BODMAS',
    gen() {
      const v = pick(['t1', 't2', 't3']);
      if (v === 't1') {
        let a, b, c, e, k, d, ans;
        do { a = ri(5, 60); b = ri(3, 15); c = ri(3, 15); e = ri(2, 9); k = ri(2, 12); d = e * k; ans = a + b * c - k; } while (ans <= 0);
        return mk({
          en: `Simplify: ${a} + ${b} × ${c} − ${d} ÷ ${e}`, bn: `সরল করো: ${a} + ${b} × ${c} − ${d} ÷ ${e}`,
          ans, wrong: [((a + b) * c - d) / e, (a + b) * c - k, a + b * c - d, a + b * (c - k)].filter(Number.isInteger),
          steps: ['BODMAS: আগে ভাগ ও গুণ (বাঁ থেকে ডানে), তারপর যোগ-বিয়োগ', `${d} ÷ ${e} = ${k}, ${b} × ${c} = ${b * c}`, `${a} + ${b * c} − ${k}`, `= ${ans}`],
          trick: 'বাঁ থেকে ডানে সোজা হিসাব করলে ভুল হয় — যোগ-বিয়োগের আগে গুণ-ভাগ।',
        });
      }
      if (v === 't2') {
        const b = ri(2, 12), k = ri(2, 15), a = b * k, c = ri(2, 9), d = ri(2, 30);
        return mk({
          en: `Simplify: ${a} ÷ ${b} × ${c} + ${d}`, bn: `সরল করো: ${a} ÷ ${b} × ${c} + ${d}`,
          ans: k * c + d, wrong: [a / (b * c) + d, k * (c + d), a / b + c + d, (a / (b * c)) * (b + d)].filter((x) => Number.isInteger(x)),
          steps: ['ভাগ ও গুণের মান সমান; যেটা আগে আসে সেটা আগে (বাঁ থেকে ডানে)', `${a} ÷ ${b} = ${k}`, `${k} × ${c} = ${k * c}`, `${k * c} + ${d} = ${k * c + d}`],
          trick: `${a} ÷ ${b} × ${c} মানে (${a} ÷ ${b}) × ${c}, ${a} ÷ (${b} × ${c}) নয়।`,
        });
      }
      let a, b, c, d, e, ans;
      do { a = ri(30, 99); b = ri(15, 60); c = ri(10, 40); d = ri(5, 25); e = ri(1, d - 1); ans = a - (b - (c - (d - e))); } while (ans <= 0 || c - (d - e) <= 0 || b - (c - (d - e)) <= 0);
      const inner = d - e, mid = c - inner, out = b - mid;
      return mk({
        en: `Simplify: ${a} − [${b} − {${c} − (${d} − ${e})}]`, bn: `সরল করো: ${a} − [${b} − {${c} − (${d} − ${e})}]`,
        ans, wrong: [a - b - c - d - e > 0 ? a - b - c - d - e : a - (b - c - inner), a - (b - (c - d - e)), a - b + c - d + e + 2, a - (b - c + d + e)],
        steps: [`প্রথম বন্ধনী: ${d} − ${e} = ${inner}`, `দ্বিতীয় বন্ধনী: ${c} − ${inner} = ${mid}`, `তৃতীয় বন্ধনী: ${b} − ${mid} = ${out}`, `${a} − ${out} = ${ans}`],
        trick: 'ভেতরের বন্ধনী থেকে বাইরে: ( ) → { } → [ ]। বন্ধনীর আগে বিয়োগ থাকলে ভেতরের সব চিহ্ন উল্টে যায়।',
      });
    },
  },
  {
    id: 'fracop', lvl: 1, bn: 'মিশ্র ভগ্নাংশের যোগ-বিয়োগ',
    gen() {
      const D = [2, 3, 4, 5, 6, 8, 9, 10, 12];
      let t, N, Dn;
      do {
        t = [0, 1, 2].map(() => { const d = pick(D); let n; do { n = ri(1, d - 1); } while (gcd(n, d) !== 1); return [ri(1, 6), n, d]; });
        Dn = t.reduce((x, [, , d]) => lcm(x, d), 1);
        N = t.map(([w, n, d]) => ((w * d + n) * Dn) / d);
      } while (N[0] + N[1] - N[2] <= 0 || t[0][2] === t[1][2]);
      const num = N[0] + N[1] - N[2], ans = mixed(num, Dn);
      const show = t.map(([w, n, d]) => `${w} ${n}/${d}`);
      const naiveW = t[0][0] + t[1][0] - t[2][0], naiveN = t[0][1] + t[1][1] - t[2][1], naiveD = t[0][2] + t[1][2] - t[2][2];
      const alt = (x) => (x > 0 ? mixed(x, Dn) : null);
      return mkF({
        en: `Simplify: ${show[0]} + ${show[1]} − ${show[2]}`, bn: `সরল করো: ${show[0]} + ${show[1]} − ${show[2]}`,
        ans, wrong: [alt(N[0] + N[1] + N[2]), alt(num + Dn), alt(num - Dn), naiveW > 0 && naiveN > 0 && naiveN < naiveD ? `${naiveW} ${fr(naiveN, naiveD)}` : null].filter(Boolean),
        steps: [`অপ্রকৃত ভগ্নাংশে: ${t.map(([w, n, d]) => `${w * d + n}/${d}`).join(', ')}`, `হরগুলোর LCM = ${Dn}`, `= (${N[0]} + ${N[1]} − ${N[2]})/${Dn} = ${num}/${Dn}`, `= ${ans}`],
        trick: 'পূর্ণ অংশ আলাদা যোগ-বিয়োগ করে নিতে পারো, কিন্তু ভগ্নাংশ অংশে হর কখনো সরাসরি যোগ করবে না।',
      }, () => alt(num + pick([1, -1]) * ri(1, Dn - 1)) || mixed(num + ri(1, Dn - 1), Dn));
    },
  },
  {
    id: 'of', lvl: 1, bn: 'ভগ্নাংশের ভগ্নাংশ ("of")',
    gen() {
      const F = () => { const d = ri(2, 9); let n; do { n = ri(1, d - 1); } while (gcd(n, d) !== 1); return [n, d]; };
      const [a, b] = F(), [c, d] = F(), [e, g] = F();
      const k = ri(1, 12), N = (b * d * g * k) / gcd(gcd(b * d * g, a * c * e), b * d * g), ans = (N * a * c * e) / (b * d * g);
      return mk({
        en: `Find the value of ${a}/${b} of ${c}/${d} of ${e}/${g} of ${f(N)}.`, bn: `${f(N)}-এর ${e}/${g}-এর ${c}/${d}-এর ${a}/${b} কত?`,
        ans, wrong: [(N * a * c) / (b * d), (N * a) / b, (N * e) / g, ans * 2],
        steps: ['"of / এর" মানে গুণ', `= ${a}/${b} × ${c}/${d} × ${e}/${g} × ${f(N)}`, `= ${f(N * a * c * e)}/${b * d * g}`, `= ${f(ans)}`],
        trick: 'গুণ করার আগে লব-হর কাটাকাটি করে নাও — বড় সংখ্যা গুণ করতে হয় না।',
      });
    },
  },
  {
    id: 'dec', lvl: 1, bn: 'দশমিকের গুণ-ভাগ',
    gen() {
      let a, b, c;
      do { a = ri(2, 9); b = ri(2, 99); const ab = a * b; const ds = []; for (let x = 2; x < ab; x++) if (ab % x === 0 && x % 10) ds.push(x); c = ds.length ? pick(ds) : 0; } while (!c || b % 10 === 0);
      const ans = (a * b) / c;
      return mk({
        en: `Simplify: (${dec(a, 1)} × ${dec(b, 2)}) ÷ ${dec(c, 3)}`, bn: `সরল করো: (${dec(a, 1)} × ${dec(b, 2)}) ÷ ${dec(c, 3)}`,
        ans, wrong: [ans / 10, ans * 10, ans / 100],
        steps: [`${dec(a, 1)} × ${dec(b, 2)}: আগে ${a} × ${b} = ${a * b}, দশমিকের পর 1 + 2 = 3 ঘর → ${dec(a * b, 3)}`, `${dec(a * b, 3)} ÷ ${dec(c, 3)}: দুটোতেই 3 ঘর, তাই 1000 দিয়ে গুণ করে = ${a * b} ÷ ${c}`, `= ${f(ans)}`],
        trick: 'গুণে দশমিকের ঘর যোগ হয়; ভাগে আগে দুটোকে সমান ঘর করে নাও, তারপর দশমিক মুছে দাও।',
      });
    },
  },
  {
    id: 'recur', lvl: 2, bn: 'আবৃত্ত দশমিক থেকে ভগ্নাংশ',
    gen() {
      const I = pick([0, 0, 0, 1, 2, 3]), pure = Math.random() < 0.5;
      let nr = '', rp;
      if (pure) { do { rp = Math.random() < 0.4 ? String(ri(1, 8)) : String(ri(1, 98)).padStart(2, '0'); } while (/^(\d)\1$/.test(rp)); }
      else { nr = String(ri(1, 9)); do { rp = String(ri(1, 9)); } while (rp === nr); }
      const all = +(nr + rp), head = nr ? +nr : 0, k = rp.length, m = nr.length;
      const den = (10 ** k - 1) * 10 ** m, num = all - head + I * den;
      const ans = fr(num, den);
      const shown = `${I}.${nr}${bar(rp)}`, expand = `${I}.${nr}${rp.repeat(4 - (k === 2 ? 2 : 0))}...`;
      const W = pure ? [fr(all + I * 10 ** k, 10 ** k), fr(all + I * (10 ** k - 2), 10 ** k - 2 || 1), fr(all + I * 9 * 10 ** k, 9 * 10 ** k)] : [fr(all + I * 90, 90), fr(all - head + I * 99, 99), fr(all - head + I * 900, 900), fr(all + I * 100, 100)];
      return mkF({
        en: `Express ${shown} (= ${expand}) as a fraction.`, bn: `${shown} (= ${expand}) কে ভগ্নাংশে প্রকাশ করো।`,
        ans, wrong: W,
        steps: pure
          ? [`বিশুদ্ধ আবৃত্ত দশমিক: যতগুলো অঙ্ক আবৃত্ত, হরে ততগুলো 9`, `0.${bar(rp)} = ${rp}/${10 ** k - 1}`, ...(I ? [`${I} + ${rp}/${10 ** k - 1} = ${num}/${den}`] : []), `= ${ans}`]
          : [`মিশ্র আবৃত্ত দশমিক: লব = (সব অঙ্ক) − (অনাবৃত্ত অঙ্ক) = ${all} − ${head} = ${all - head}`, `হর = আবৃত্ত অঙ্কের জন্য 9, অনাবৃত্ত অঙ্কের জন্য 0 → ${den}`, `0.${nr}${bar(rp)} = ${all - head}/${den}`, ...(I ? [`${I} + ${all - head}/${den} = ${num}/${den}`] : []), `= ${ans}`],
        trick: 'হরে আবৃত্ত অঙ্কের সংখ্যা = 9-এর সংখ্যা, অনাবৃত্ত অঙ্কের সংখ্যা = 0-এর সংখ্যা।',
      }, () => fr(num + ri(1, 9), den));
    },
  },
  {
    id: 'cmp', lvl: 2, bn: 'ভগ্নাংশের তুলনা',
    gen() {
      let fs;
      for (;;) {
        fs = [];
        while (fs.length < 4) { const d = ri(3, 17); const n = ri(1, d - 1); if (gcd(n, d) === 1 && !fs.some(([a, b]) => a * d === n * b)) fs.push([n, d]); }
        const v = fs.map(([a, b]) => a / b).sort((x, y) => x - y);
        if (v[3] - v[0] < 0.3 && v.every((x, i) => i === 0 || x - v[i - 1] > 0.004)) break;
      }
      const big = Math.random() < 0.5;
      const sorted = [...fs].sort((p, q) => p[0] / p[1] - q[0] / q[1]);
      const A = big ? sorted[3] : sorted[0];
      const S = (x) => `${x[0]}/${x[1]}`;
      return mkS({
        en: `Which of the following fractions is the ${big ? 'largest' : 'smallest'}: ${shuffle(fs).map(S).join(', ')}?`,
        bn: `নিচের ভগ্নাংশগুলোর মধ্যে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} কোনটি: ${fs.map(S).join(', ')}?`,
        ans: S(A), wrong: fs.filter((x) => x !== A).map(S),
        steps: ['প্রতিটিকে দশমিকে আনো (লব ÷ হর)', ...sorted.map((x) => `${S(x)} = ${(x[0] / x[1]).toFixed(3)}`), `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} = ${S(A)}`],
        trick: 'দুটো করে তুলনা: a/b > c/d যদি a × d > b × c (আড়াআড়ি গুণ)।',
      });
    },
  },
  {
    id: 'approx', lvl: 2, bn: 'আসন্ন মান (Approximation)',
    gen() {
      let P, N, a, b, dd, m, ans;
      do { P = pick([10, 20, 25, 40, 50, 60, 75]); N = ri(4, 40) * 20; a = ri(11, 30); b = ri(5, 20); dd = ri(5, 25); m = ri(3, 20); ans = (P * N) / 100 + a * b - m; } while (ans <= 0);
      const c = dd * m, z = (x) => (x + pick([1, -1]) * ri(1, 5) / 100).toFixed(2);
      const [zP, zN, za, zb, zc, zd] = [P, N, a, b, c, dd].map(z);
      return mk({
        en: `Find the approximate value of: ${zP}% of ${zN} + ${za} × ${zb} − ${zc} ÷ ${zd}`,
        bn: `আসন্ন মান নির্ণয় করো: ${zN}-এর ${zP}% + ${za} × ${zb} − ${zc} ÷ ${zd}`,
        ans, wrong: [ans + 10, ans - 10, ans + 20, ans - 20, ans + 2 * m],
        steps: [`কাছের পূর্ণসংখ্যায় আনো: ${P}% of ${N} + ${a} × ${b} − ${c} ÷ ${dd}`, `${P}% of ${N} = ${(P * N) / 100}`, `${a} × ${b} = ${a * b}, ${c} ÷ ${dd} = ${m}`, `${(P * N) / 100} + ${a * b} − ${m} ≈ ${ans}`],
        trick: 'প্রতিটি সংখ্যাকে আগে কাছের সহজ সংখ্যায় গোল করো, তারপর BODMAS।',
      });
    },
  },
  {
    id: 'ident', lvl: 2, bn: 'বীজগাণিতিক সূত্রে সরলীকরণ',
    gen() {
      const v = pick(['sq', 'cu+', 'cu-']), useDec = Math.random() < 0.5;
      let A, B;
      do { A = useDec ? ri(11, 99) : ri(101, 999); B = useDec ? ri(11, 99) : ri(101, 999); } while (A <= B || (useDec && (A % 10 === 0 || B % 10 === 0)));
      const sh = (x) => (useDec ? dec(x, 2) : `${x}`), a = sh(A), b = sh(B), k = useDec ? 2 : 0;
      const sum = dec(A + B, k), dif = dec(A - B, k), S = (A + B) / 10 ** k, Dv = (A - B) / 10 ** k;
      if (v === 'sq') return mk({
        en: `Simplify: (${a} × ${a} − ${b} × ${b}) ÷ (${a} − ${b})`, bn: `সরল করো: (${a} × ${a} − ${b} × ${b}) ÷ (${a} − ${b})`,
        ans: S, wrong: [Dv, S * 2, Dv * 2],
        steps: ['সূত্র: a² − b² = (a + b)(a − b)', `(a² − b²) ÷ (a − b) = a + b`, `= ${a} + ${b}`, `= ${sum}`],
        trick: 'বর্গ করে হিসাব কোরো না — ছাঁচটা চিনলেই উত্তর এক লাইনে।',
      });
      if (v === 'cu+') return mk({
        en: `Simplify: (${a} × ${a} × ${a} + ${b} × ${b} × ${b}) ÷ (${a} × ${a} − ${a} × ${b} + ${b} × ${b})`,
        bn: `সরল করো: (${a} × ${a} × ${a} + ${b} × ${b} × ${b}) ÷ (${a} × ${a} − ${a} × ${b} + ${b} × ${b})`,
        ans: S, wrong: [Dv, S * S, Dv * 2],
        steps: ['সূত্র: a³ + b³ = (a + b)(a² − ab + b²)', 'তাই (a³ + b³) ÷ (a² − ab + b²) = a + b', `= ${a} + ${b}`, `= ${sum}`],
        trick: 'হরে মাঝের চিহ্ন − থাকলে উত্তর a + b; + থাকলে (a³ − b³ ক্ষেত্রে) উত্তর a − b।',
      });
      return mk({
        en: `Simplify: (${a} × ${a} × ${a} − ${b} × ${b} × ${b}) ÷ (${a} × ${a} + ${a} × ${b} + ${b} × ${b})`,
        bn: `সরল করো: (${a} × ${a} × ${a} − ${b} × ${b} × ${b}) ÷ (${a} × ${a} + ${a} × ${b} + ${b} × ${b})`,
        ans: Dv, wrong: [S, Dv * Dv, Dv * 2],
        steps: ['সূত্র: a³ − b³ = (a − b)(a² + ab + b²)', 'তাই (a³ − b³) ÷ (a² + ab + b²) = a − b', `= ${a} − ${b}`, `= ${dif}`],
        trick: 'হরে মাঝের চিহ্ন + থাকলে উত্তর a − b।',
      });
    },
  },
  {
    id: 'contfrac', lvl: 3, bn: 'বিস্তৃত ভগ্নাংশ (Continued fraction)',
    gen() {
      const a = ri(1, 5), b = ri(1, 6), c = ri(1, 6), d = ri(2, 7);
      const inN = c * d + 1, midD = b * inN + d;
      const ans = fr(a * midD + inN, midD);
      return mkF({
        en: `Simplify: ${a} + 1/(${b} + 1/(${c} + 1/${d}))`, bn: `সরল করো: ${a} + 1/(${b} + 1/(${c} + 1/${d}))`,
        ans, wrong: [fr(a * inN + midD, inN), fr(a * (b * d + c * d + 1) + d, b * d + c * d + 1), fr((a + 1) * midD + inN, midD), fr(a * midD + d, midD)],
        steps: [`সবচেয়ে ভেতর থেকে: ${c} + 1/${d} = ${inN}/${d}`, `1 ÷ (${inN}/${d}) = ${d}/${inN}`, `${b} + ${d}/${inN} = ${midD}/${inN}, তার উল্টো = ${inN}/${midD}`, `${a} + ${inN}/${midD} = ${a * midD + inN}/${midD}`, `= ${ans}`],
        trick: 'নিচ থেকে ওপরে ওঠো; প্রতিটি ধাপে "1 ÷ ভগ্নাংশ" মানে ভগ্নাংশটা উল্টে দেওয়া।',
      }, () => fr(a * midD + inN + ri(1, 9), midD));
    },
  },
  {
    id: 'findx', lvl: 3, bn: 'অজানা সংখ্যা (?) নির্ণয়',
    gen() {
      let p, q, X, r, N, Mv;
      do { q = ri(2, 9); p = ri(1, q - 1); if (gcd(p, q) !== 1) continue; X = q * ri(3, 40); r = pick([10, 20, 25, 40, 50, 75]); N = ri(2, 20) * 20; Mv = (p * X) / q - (r * N) / 100; } while (!(Mv > 0) || gcd(p, q) !== 1);
      const R = (r * N) / 100;
      return mk({
        en: `Find the value of ?: ${p}/${q} of ? − ${r}% of ${N} = ${f(Mv)}`, bn: `? চিহ্নিত স্থানে কী বসবে: ?-এর ${p}/${q} − ${N}-এর ${r}% = ${f(Mv)}`,
        ans: X, wrong: [((Mv - R) * q) / p, ((Mv + R) * p) / q, X + q, (Mv * q) / p],
        steps: [`${r}% of ${N} = ${f(R)}`, `${p}/${q} × ? − ${f(R)} = ${f(Mv)}`, `${p}/${q} × ? = ${f(Mv)} + ${f(R)} = ${f(Mv + R)}`, `? = ${f(Mv + R)} × ${q}/${p} = ${f(X)}`],
        trick: 'বিয়োগ করা অংশ অন্য পাশে গেলে যোগ হয়; তারপর ভগ্নাংশ উল্টে গুণ।',
      });
    },
  },
  {
    id: 'series', lvl: 3, bn: 'ভগ্নাংশের শ্রেণি (টেলিস্কোপিং)',
    gen() {
      const v = pick(['k', 'k', 'odd', 'minus', 'plus']);
      if (v === 'k') {
        const a = ri(1, 12), b = a + ri(5, 40);
        const ans = fr(b + 1 - a, a * (b + 1));
        return mkF({
          en: `Find the sum: 1/(${a}×${a + 1}) + 1/(${a + 1}×${a + 2}) + ... + 1/(${b}×${b + 1})`, bn: `যোগফল নির্ণয় করো: 1/(${a}×${a + 1}) + 1/(${a + 1}×${a + 2}) + ... + 1/(${b}×${b + 1})`,
          ans, wrong: [fr(b - a, a * (b + 1)), fr(b + 1 - a, b + 1), fr(b - a + 1, a * b), fr(1, a * (b + 1))],
          steps: ['প্রতিটি পদ: 1/(n(n + 1)) = 1/n − 1/(n + 1)', `যোগফল = (1/${a} − 1/${a + 1}) + (1/${a + 1} − 1/${a + 2}) + ... + (1/${b} − 1/${b + 1})`, `মাঝের সব কাটা যায়: 1/${a} − 1/${b + 1}`, `= ${b + 1 - a}/${a * (b + 1)} = ${ans}`],
          trick: 'হরের দুই গুণনীয়কের পার্থক্য 1 হলে প্রতিটি পদ = (ছোটটির উল্টো − বড়টির উল্টো)।',
        }, () => fr(b + 1 - a + ri(1, 5), a * (b + 1)));
      }
      if (v === 'odd') {
        const n = ri(4, 30), L = 2 * n - 1;
        return mkF({
          en: `Find the sum: 1/(1×3) + 1/(3×5) + 1/(5×7) + ... + 1/(${L}×${L + 2})`, bn: `যোগফল নির্ণয় করো: 1/(1×3) + 1/(3×5) + 1/(5×7) + ... + 1/(${L}×${L + 2})`,
          ans: fr(n, 2 * n + 1), wrong: [fr(2 * n, 2 * n + 1), fr(n, 2 * n - 1), fr(n + 1, 2 * n + 1), fr(n, 4 * n + 2)],
          steps: ['পার্থক্য 2, তাই 1/(n(n + 2)) = ½ × (1/n − 1/(n + 2))', `যোগফল = ½ × (1 − 1/${L + 2})`, `= ½ × ${L + 1}/${L + 2}`, `= ${fr(n, 2 * n + 1)}`],
          trick: 'হরের গুণনীয়কের পার্থক্য d হলে সামনে 1/d গুণ করতে ভুলো না।',
        }, () => fr(n + ri(2, 6), 2 * n + 1));
      }
      const n = ri(8, 120);
      if (v === 'minus') return mkF({
        en: `Find the value of (1 − 1/2)(1 − 1/3)(1 − 1/4) ... (1 − 1/${n})`, bn: `(1 − 1/2)(1 − 1/3)(1 − 1/4) ... (1 − 1/${n})-এর মান কত?`,
        ans: fr(1, n), wrong: [fr(1, n - 1), fr(n - 1, n), fr(2, n), fr(1, 2 * n)],
        steps: ['প্রতিটি বন্ধনী: 1/2, 2/3, 3/4, ..., ' + `${n - 1}/${n}`, 'গুণ করলে লব আর পরের হর কাটাকাটি যায়', `থাকে প্রথম লব 1 আর শেষ হর ${n}`, `= 1/${n}`],
        trick: 'এমন গুণফলে শুধু প্রথম লব ও শেষ হর টিকে থাকে।',
      }, () => fr(ri(1, 3), n + ri(1, 9)));
      return mkF({
        en: `Find the value of (1 + 1/2)(1 + 1/3)(1 + 1/4) ... (1 + 1/${n})`, bn: `(1 + 1/2)(1 + 1/3)(1 + 1/4) ... (1 + 1/${n})-এর মান কত?`,
        ans: fr(n + 1, 2), wrong: [fr(n, 2), fr(n + 1, n), fr(n + 2, 2), fr(n - 1, 2)],
        steps: ['প্রতিটি বন্ধনী: 3/2, 4/3, 5/4, ..., ' + `${n + 1}/${n}`, 'গুণ করলে প্রতিটি লব পরের হরের সাথে কাটা যায়', `থাকে শেষ লব ${n + 1} আর প্রথম হর 2`, `= ${fr(n + 1, 2)}`],
        trick: 'শেষ লব ÷ প্রথম হর।',
      }, () => fr(n + ri(3, 9), 2));
    },
  },
  {
    id: 'ofdiv', lvl: 1, bn: '"of" বনাম "÷" (BODMAS ফাঁদ)',
    gen() {
      if (Math.random() < 0.55) {
        let b, c, k, A, d, e, g, ans; do { b = ri(2, 9); c = ri(2, 9); k = ri(2, 12); A = b * c * k; d = ri(2, 15); e = ri(2, 12); g = ri(1, 40); ans = k + d * e - g; } while (ans <= 0 || b === c);
        return mk({
          en: `Simplify: ${A} ÷ ${b} of ${c} + ${d} × ${e} − ${g}`, bn: `সরল করো: ${A} ÷ ${b} of ${c} + ${d} × ${e} − ${g}`,
          ans, wrong: [(A / b) * c + d * e - g, k + d * (e - g) > 0 ? k + d * (e - g) : ans + 10, (k + d) * e - g, A / (b * c + d) * e - g].filter((x) => Number.isInteger(x) && x > 0),
          steps: ['"of" আগে, তারপর ÷ ও ×, শেষে + ও −', `${b} of ${c} = ${b * c}`, `${A} ÷ ${b * c} = ${k}, ${d} × ${e} = ${d * e}`, `${k} + ${d * e} − ${g} = ${ans}`],
          trick: `${A} ÷ ${b} of ${c} মানে ${A} ÷ (${b} × ${c}); "of" সাধারণ ÷-এর চেয়ে শক্ত বাঁধন।`,
        });
      }
      let p, q, N, m, n, ans; do { q = ri(2, 9); p = ri(1, q - 1); m = ri(2, 6); N = q * m * ri(2, 9); n = ri(2, 8); ans = (p * N) / q / m * n; } while (gcd(p, q) !== 1 || !Number.isInteger(ans) || !Number.isInteger((p * N) / q / m));
      const of = (p * N) / q;
      return mk({
        en: `Simplify: ${p}/${q} of ${N} ÷ ${m} × ${n}`, bn: `সরল করো: ${N}-এর ${p}/${q} ÷ ${m} × ${n}  (অর্থাৎ ${p}/${q} of ${N} ÷ ${m} × ${n})`,
        ans, wrong: [of / (m * n), (p * N) / (q * m * n) * m, (N / m) * n, of * m * n].filter((x) => Number.isInteger(x) && x > 0 && x !== ans),
        steps: [`আগে of: ${p}/${q} × ${N} = ${of}`, `তারপর বাঁ থেকে ডানে: ${of} ÷ ${m} = ${of / m}`, `${of / m} × ${n} = ${ans}`],
        trick: '÷ ও × পাশাপাশি থাকলে বাঁ থেকে ডানে; "of" সবার আগে।',
      });
    },
  },
  {
    id: 'decfrac', lvl: 1, bn: 'দশমিক ↔ ভগ্নাংশ',
    gen() {
      const Q = [2, 4, 5, 8, 16, 20, 25, 40, 50, 80, 125, 200];
      let p, q, w; do { q = pick(Q); p = ri(1, q - 1); w = pick([0, 0, 1, 2, 3]); } while (gcd(p, q) !== 1);
      const N = w * q + p, D = String(+(N / q).toFixed(6)), F = fr(N, q), toF = Math.random() < 0.55;
      if (toF) return mkF({
        en: `Express ${D} as a fraction in its lowest terms.`, bn: `${D}-কে লঘিষ্ঠ আকারের ভগ্নাংশে প্রকাশ করো।`,
        ans: F, wrong: [fr(N + 1, q), fr(N, q * 2), fr(q, N), `${N * (10 ** (D.split('.')[1] || '').length / q)}/${10 ** (D.split('.')[1] || '').length * 10}`, fr(N - 1 > 0 ? N - 1 : N + 2, q)],
        steps: [`দশমিকের পর ${(D.split('.')[1] || '').length} ঘর → হর ${10 ** (D.split('.')[1] || '').length}`, `${D} = ${Math.round(+D * 10 ** (D.split('.')[1] || '').length)}/${10 ** (D.split('.')[1] || '').length}`, `লব-হরকে HCF দিয়ে ভাগ: = ${F}`],
        trick: 'দশমিকের পর যত ঘর, হরে 1-এর পর তত শূন্য; তারপর কাটাকাটি।',
      }, () => fr(N + ri(2, 9), q));
      const toD = (x) => String(+x.toFixed(6));
      return mkF({
        en: `Express ${F} as a decimal.`, bn: `${F}-কে দশমিকে প্রকাশ করো।`,
        ans: D, wrong: [toD(N / q / 10), toD(N / q * 10), toD(q / N), toD((N + 1) / q), toD(N / (q + 1))],
        steps: [`${q} = ${factorise(q).map(([a, e]) => (e > 1 ? `${a}^${e}` : a)).join(' × ')} → হরে শুধু 2 ও 5, তাই সসীম দশমিক`, `${F} = ${N} ÷ ${q}`, `= ${D}`],
        trick: 'হরকে 10, 100, 1000 বানাতে লব-হর একই সংখ্যা দিয়ে গুণ করো (যেমন 7/8 = 875/1000)।',
      }, () => toD((N + ri(2, 9)) / q));
    },
  },
  {
    id: 'vinc', lvl: 2, bn: 'রেখা-বন্ধনী (Vinculum) ও জটিল বন্ধনী',
    gen() {
      let a, b, c, d, e, g, v, i1, i2, i3, ans;
      do { e = ri(5, 30); g = ri(1, e - 1); v = e - g; d = ri(v + 1, v + 30); i1 = d - v; c = ri(i1 + 1, i1 + 40); i2 = c - i1; b = ri(2, 40); i3 = b + i2; a = ri(i3 + 1, i3 + 60); ans = a - i3; } while (ans <= 0);
      const vin = bar(`${e} − ${g}`);
      const wrongI1 = d - e - g, wI3 = b + (c - wrongI1);
      return mk({
        en: `Simplify: ${a} − [${b} + {${c} − (${d} − ${vin})}]   (the bar over ${e} − ${g} is a vinculum)`, bn: `সরল করো: ${a} − [${b} + {${c} − (${d} − ${vin})}]   (${e} − ${g}-এর ওপরের দাগটি রেখা-বন্ধনী)`,
        ans, wrong: [a - wI3, a - (b + c - i1) + 2 * b, a - b + c - i1, a - (b + c + i1)].filter((x) => x > 0 && x !== ans),
        steps: [`রেখা-বন্ধনী সবার আগে: ${e} − ${g} = ${v}`, `( ): ${d} − ${v} = ${i1}`, `{ }: ${c} − ${i1} = ${i2}`, `[ ]: ${b} + ${i2} = ${i3}`, `${a} − ${i3} = ${ans}`],
        trick: `রেখা-বন্ধনী ভুলে ${d} − ${e} − ${g} করলে মান ${2 * g} কমে যায় — এটাই ফাঁদ।`,
      });
    },
  },
  {
    id: 'recadd', lvl: 2, bn: 'আবৃত্ত দশমিকের যোগ-বিয়োগ',
    gen() {
      const term = () => {
        const pure = Math.random() < 0.6;
        if (pure) { let rp; do { rp = Math.random() < 0.5 ? String(ri(1, 8)) : String(ri(10, 98)); } while (/^(\d)\1$/.test(rp)); return { s: `0.${bar(rp)}`, n: +rp, d: 10 ** rp.length - 1, why: `0.${bar(rp)} = ${rp}/${10 ** rp.length - 1}` }; }
        const nr = ri(1, 9); let r; do { r = ri(1, 9); } while (r === nr);
        return { s: `0.${nr}${bar(String(r))}`, n: 10 * nr + r - nr, d: 90, why: `0.${nr}${bar(String(r))} = (${10 * nr + r} − ${nr})/90 = ${10 * nr + r - nr}/90` };
      };
      const A = term(), B = term(), plus = Math.random() < 0.65;
      const num = plus ? A.n * B.d + B.n * A.d : A.n * B.d - B.n * A.d, den = A.d * B.d;
      if (num <= 0 || A.s === B.s) return types.find((t) => t.id === 'recadd').gen();
      const ans = fr(num, den);
      return mkF({
        en: `Express ${A.s} ${plus ? '+' : '−'} ${B.s} as a fraction.`, bn: `${A.s} ${plus ? '+' : '−'} ${B.s}-কে ভগ্নাংশে প্রকাশ করো।`,
        ans, wrong: [fr(plus ? A.n * 10 ** String(B.d).length + B.n * 10 ** String(A.d).length : Math.abs(A.n * 10 ** String(B.d).length - B.n * 10 ** String(A.d).length) || 1, 10 ** (String(A.d).length + String(B.d).length)), fr(num + den / 9, den), fr(A.n + B.n, A.d + B.d), fr(num, den * 10)],
        steps: [A.why, B.why, `${plus ? 'যোগ' : 'বিয়োগ'}: ${fr(A.n, A.d)} ${plus ? '+' : '−'} ${fr(B.n, B.d)} = ${num}/${den}`, `= ${ans}`],
        trick: 'আবৃত্ত দশমিককে আগে ভগ্নাংশে বদলাও, তারপর যোগ-বিয়োগ; দশমিক কেটে সসীম ধরলে ভুল উত্তর।',
      }, () => fr(num + ri(1, 9), den));
    },
  },
  {
    id: 'digitsum', lvl: 2, bn: 'অঙ্কের যোগফল দিয়ে উত্তর যাচাই',
    gen() {
      let a, b, ans; do { a = ri(1001, 9999); b = ri(101, 999); ans = a * b; } while (a % 10 === 0 || b % 10 === 0);
      const ds = (n) => { let s = n; while (s > 9) s = String(s).split('').reduce((x, y) => x + +y, 0); return s; };
      const W = shuffle([ans + 10, ans - 10, ans + 100, ans - 100, ans + 20, ans - 20, ans + 1000]).filter((x) => ds(x) !== ds(ans)).slice(0, 3);
      return mk({
        en: `Find the value of ${f(a)} × ${b}.`, bn: `${f(a)} × ${b}-এর মান কত?`,
        ans, wrong: W,
        steps: [`সব বিকল্পের একক অঙ্ক একই (${ans % 10}), তাই অঙ্কের যোগফল (digit-sum, 9 বাদ দিয়ে) দেখো`, `${a} → ${ds(a)}, ${b} → ${ds(b)}`, `গুণফলের digit-sum = ${ds(a)} × ${ds(b)} = ${ds(a) * ds(b)} → ${ds(ds(a) * ds(b))}`, ...W.map((x) => `${f(x)} → ${ds(x)} (মেলে না)`), `${f(ans)} → ${ds(ans)} মেলে; উত্তর ${f(ans)}`],
        trick: 'বড় গুণ না করে: digit-sum(a) × digit-sum(b)-এর digit-sum = উত্তরের digit-sum (casting out nines)।',
      });
    },
  },
  {
    id: 'fracword', lvl: 2, bn: 'ভগ্নাংশের শব্দ-সমস্যা',
    gen() {
      const v = pick(['spend', 'spend', 'mistake', 'part']);
      if (v === 'spend') {
        let a, b, c, d; do { b = ri(3, 8); a = ri(1, b - 2); d = ri(3, 8); c = ri(1, d - 2); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1);
        const I = b * d * ri(2, 40) * 10, s1 = (I * a) / b, rem = I - s1, s2 = (rem * c) / d, left = rem - s2;
        if (!Number.isInteger(s1) || !Number.isInteger(s2) || left <= 0) return types.find((t) => t.id === 'fracword').gen();
        return mk({
          en: `A man spends ${a}/${b} of his monthly income on food and ${c}/${d} of the remaining on rent. He is left with ₹${f(left)}. Find his monthly income.`,
          bn: `একজন লোক মাসিক আয়ের ${a}/${b} অংশ খাবারে এবং বাকির ${c}/${d} অংশ ভাড়ায় খরচ করেন। তাঁর কাছে ₹${f(left)} থাকে। তাঁর মাসিক আয় কত?`,
          ans: I, pre: '₹', wrong: [Math.round(left / (1 - a / b - c / d)) > 0 && Number.isInteger(left / (1 - a / b - c / d)) ? left / (1 - a / b - c / d) : I + lcm(b, d) * 10, (left * d) / (d - c), I - left, I + s2],
          steps: [`খাবারের পর থাকে 1 − ${a}/${b} = ${b - a}/${b}`, `ভাড়ার পর থাকে ${b - a}/${b} × (1 − ${c}/${d}) = ${fr((b - a) * (d - c), b * d)} অংশ`, `${fr((b - a) * (d - c), b * d)} × আয় = ₹${f(left)}`, `আয় = ${f(left)} × ${fr(b * d, (b - a) * (d - c))} = ₹${f(I)}`],
          trick: '"বাকির" অংশ সবসময় অবশিষ্টের ওপর — মোট আয়ের ওপর নয়। থাকা অংশগুলো গুণ করো।',
        });
      }
      if (v === 'mistake') {
        let p, q; do { p = ri(2, 9); q = ri(1, p - 1); } while (gcd(p, q) !== 1);
        const k = ri(2, 15), N = k * p * q, X = k * (p * p - q * q);
        return mk({
          en: `A student was asked to divide a number by ${p}/${q}. By mistake, he multiplied it by ${p}/${q} and got ${f(X)} more than the correct answer. Find the number.`,
          bn: `একজন ছাত্রকে একটি সংখ্যাকে ${p}/${q} দিয়ে ভাগ করতে বলা হয়েছিল। ভুল করে সে ${p}/${q} দিয়ে গুণ করে সঠিক উত্তরের চেয়ে ${f(X)} বেশি পেল। সংখ্যাটি কত?`,
          ans: N, wrong: [X, (X * q) / p > 0 && Number.isInteger((X * q) / p) ? (X * q) / p : N + p * q, N * 2, k * (p * p + q * q)],
          steps: [`সংখ্যা = x; ভুল উত্তর = ${p}x/${q}, সঠিক = ${q}x/${p}`, `${p}x/${q} − ${q}x/${p} = ${f(X)} → x(${p * p} − ${q * q})/${p * q} = ${f(X)}`, `x = ${f(X)} × ${p * q}/${p * p - q * q}`, `= ${f(N)}`],
          trick: 'গুণ আর ভাগের পার্থক্য = x(p² − q²)/pq।',
        });
      }
      let a, b, c, d; do { b = ri(3, 12); a = ri(1, b - 1); d = ri(3, 12); c = ri(1, d - 1); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a * d === b * c);
      const ans = fr(c * b, d * a);
      return mkF({
        en: `What fraction of ${a}/${b} is ${c}/${d}?`, bn: `${c}/${d}, ${a}/${b}-এর কত অংশ?`,
        ans, wrong: [fr(a * d, b * c), fr(a * c, b * d), fr(c * a, d * b * 2), fr(c, a)],
        steps: [`ধরি x × ${a}/${b} = ${c}/${d}`, `x = ${c}/${d} ÷ ${a}/${b} = ${c}/${d} × ${b}/${a}`, `= ${c * b}/${d * a} = ${ans}`],
        trick: '"A, B-এর কত অংশ" → A ÷ B।',
      }, () => fr(c * b + ri(1, 5), d * a));
    },
  },
  {
    id: 'nested', lvl: 3, bn: 'বিস্তৃত ভগ্নাংশে অজানা x',
    gen() {
      const a = ri(1, 4), b = ri(1, 5), x = ri(2, 9), N1 = b * x + 1, Dn = a * N1 + x;
      const plus = Math.random() < 0.5, k = ri(1, 3), rhs = plus ? fr(k * Dn + N1, Dn) : fr(N1, Dn);
      return mk({
        en: `If ${plus ? `${k} + ` : ''}1/(${a} + 1/(${b} + 1/x)) = ${rhs}, find x.`, bn: `${plus ? `${k} + ` : ''}1/(${a} + 1/(${b} + 1/x)) = ${rhs} হলে x-এর মান কত?`,
        ans: x, wrong: [x + 1, N1, Dn > 50 ? x + 2 : Dn, b * x],
        steps: [...(plus ? [`${k} বিয়োগ করো: 1/(${a} + 1/(${b} + 1/x)) = ${fr(N1, Dn)}`] : []), `উল্টে: ${a} + 1/(${b} + 1/x) = ${fr(Dn, N1)}`, `1/(${b} + 1/x) = ${fr(Dn, N1)} − ${a} = ${fr(x, N1)}`, `${b} + 1/x = ${fr(N1, x)} → 1/x = ${fr(N1, x)} − ${b} = ${fr(1, x)}`, `x = ${x}`],
        trick: 'প্রতিটি ধাপে পূর্ণ অংশ বিয়োগ করো, তারপর ভগ্নাংশ উল্টাও — বাইরে থেকে ভেতরে।',
      });
    },
  },
  {
    id: 'bigid', lvl: 3, bn: 'তিন চলকের অভেদ ও (a ± b)³ ছাঁচ',
    gen() {
      const v = pick(['abc', 'abc', 'cube', 'two']);
      const D2 = (x) => (x / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      if (v === 'abc') {
        let A, B, C; do { A = ri(11, 99); B = ri(11, 99); C = ri(11, 99); } while (new Set([A, B, C]).size < 3);
        const dec = Math.random() < 0.5, S = (x) => (dec ? D2(x) : `${x}`), s = dec ? (A + B + C) / 100 : A + B + C;
        const [a, b, c] = [A, B, C].map(S);
        return mk({
          en: `Simplify: (${a}³ + ${b}³ + ${c}³ − 3 × ${a} × ${b} × ${c}) ÷ (${a}² + ${b}² + ${c}² − ${a} × ${b} − ${b} × ${c} − ${c} × ${a})`,
          bn: `সরল করো: (${a}³ + ${b}³ + ${c}³ − 3 × ${a} × ${b} × ${c}) ÷ (${a}² + ${b}² + ${c}² − ${a} × ${b} − ${b} × ${c} − ${c} × ${a})`,
          ans: s, wrong: [s * 2, dec ? (A + B - C) / 100 : A + B - C, dec ? (A * B * C) / 1e6 : s * 3, dec ? s / 10 : s + 10].filter((x) => x > 0),
          steps: ['সূত্র: a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)', 'তাই ভাগফল = a + b + c', `= ${a} + ${b} + ${c}`, `= ${f(s)}`],
          trick: 'লবে "−3abc" আর হরে "−ab − bc − ca" দেখলেই উত্তর a + b + c।',
        });
      }
      if (v === 'cube') {
        const plus = Math.random() < 0.5, s = pick([100, 100, 200, 300]);
        let A; do { A = ri(11, s - 11); } while (A * 2 === s || A % 10 === 0);
        const a = plus ? A : A + s, b = plus ? s - A : A;
        const [sa, sb] = [a, b].map(D2), r = s / 100, ans = r ** 3;
        return mk({
          en: plus ? `Simplify: ${sa}³ + ${sb}³ + 3 × ${sa} × ${sb} × (${sa} + ${sb})` : `Simplify: ${sa}³ − ${sb}³ − 3 × ${sa} × ${sb} × (${sa} − ${sb})`,
          bn: plus ? `সরল করো: ${sa}³ + ${sb}³ + 3 × ${sa} × ${sb} × (${sa} + ${sb})` : `সরল করো: ${sa}³ − ${sb}³ − 3 × ${sa} × ${sb} × (${sa} − ${sb})`,
          ans, wrong: [r, r * r, ans * 2, r * 3].filter((x) => x !== ans && x > 0),
          steps: [plus ? 'সূত্র: a³ + b³ + 3ab(a + b) = (a + b)³' : 'সূত্র: a³ − b³ − 3ab(a − b) = (a − b)³', plus ? `a + b = ${sa} + ${sb} = ${r}` : `a − b = ${sa} − ${sb} = ${r}`, `${r}³ = ${f(ans)}`],
          trick: 'পুরো রাশিটা (a ± b)³-এর বিস্তার কিনা দেখো; তখন শুধু a ± b বের করে ঘন।',
        });
      }
      let A, B; do { A = ri(11, 99); B = ri(11, 99); } while (A === B);
      const [a, b] = [A, B].map((x) => (Math.random() < 0.5 ? D2(x) : `${x}`)), four = Math.random() < 0.5;
      return mk({
        en: four ? `Simplify: [(${a} + ${b})² − (${a} − ${b})²] ÷ (${a} × ${b})` : `Simplify: [(${a} + ${b})² + (${a} − ${b})²] ÷ (${a}² + ${b}²)`,
        bn: four ? `সরল করো: [(${a} + ${b})² − (${a} − ${b})²] ÷ (${a} × ${b})` : `সরল করো: [(${a} + ${b})² + (${a} − ${b})²] ÷ (${a}² + ${b}²)`,
        ans: four ? 4 : 2, wrong: four ? [2, 1, 8] : [4, 1, 0.5],
        steps: [four ? '(a + b)² − (a − b)² = 4ab' : '(a + b)² + (a − b)² = 2(a² + b²)', four ? '4ab ÷ ab' : '2(a² + b²) ÷ (a² + b²)', `= ${four ? 4 : 2}`],
        trick: 'সংখ্যা যাই হোক, এই ছাঁচের উত্তর ধ্রুবক: যোগে 2, বিয়োগে 4।',
      });
    },
  },
  {
    id: 'shift', lvl: 2, bn: 'দেওয়া ফল থেকে দশমিক সরানো',
    gen() {
      const sh = (Q, e) => (e >= 0 ? String(Q * 10 ** e) : dec(Q, -e));
      const T = ri(0, 1);
      if (Math.random() < 0.5) {
        let A, B; do { A = ri(12, 999); B = ri(11, 99); } while (A % 10 === 0 || B % 10 === 0);
        const P = A * B;
        let a, b; do { a = ri(0, 3); b = ri(0, 3); } while (a + b === 0);
        const As = dec(A, a), Bs = dec(B, b), k = a + b, ans = dec(P, k);
        return mkF({
          en: [`If ${A} × ${B} = ${P}, then ${As} × ${Bs} = ?`, `Given that ${A} × ${B} = ${P}, find the value of ${As} × ${Bs}.`][T],
          bn: [`${A} × ${B} = ${P} হলে ${As} × ${Bs} = ?`, `${A} × ${B} = ${P} দেওয়া আছে; ${As} × ${Bs}-এর মান কত?`][T],
          ans, wrong: [dec(P, k + 1), k > 1 ? dec(P, k - 1) : String(P * 10), dec(P, k + 2), k > 1 ? dec(P, k - 2) : String(P)],
          steps: [`অঙ্কগুলো একই, শুধু দশমিক বিন্দু সরেছে`, `${As}-এ দশমিকের পর ${a} ঘর, ${Bs}-এ ${b} ঘর`, `গুণফলে মোট ${a} + ${b} = ${k} ঘর দশমিক`, `${P} → ${ans}`],
          trick: 'গুণে দুই সংখ্যার দশমিক ঘর যোগ করো, তারপর দেওয়া গুণফলে ততো ঘর দশমিক বসাও।',
        }, () => dec(P, ri(0, 5)));
      }
      let Q, D; do { Q = ri(12, 999); D = ri(11, 99); } while (D % 10 === 0 || (Q * D) % 10 === 0);
      const N = Q * D;
      let a, b; do { a = ri(0, 3); b = ri(0, 3); } while (a === 0 && b === 0);
      const Ns = dec(N, a), Ds = dec(D, b), e = b - a, ans = sh(Q, e);
      return mkF({
        en: [`If ${N} ÷ ${D} = ${Q}, then ${Ns} ÷ ${Ds} = ?`, `Given that ${N} ÷ ${D} = ${Q}, find the value of ${Ns} ÷ ${Ds}.`][T],
        bn: [`${N} ÷ ${D} = ${Q} হলে ${Ns} ÷ ${Ds} = ?`, `${N} ÷ ${D} = ${Q} দেওয়া আছে; ${Ns} ÷ ${Ds}-এর মান কত?`][T],
        ans, wrong: [sh(Q, e + 1), sh(Q, e - 1), sh(Q, -e), sh(Q, e + 2)],
        steps: [`লব ${Ns} = ${N} ÷ 10^${a}, হর ${Ds} = ${D} ÷ 10^${b}`, `ভাগফল = ${Q} × 10^${b} ÷ 10^${a} = ${Q} × 10^(${b} − ${a})`, e === 0 ? 'ঘাত 0, তাই ভাগফল বদলায় না' : `${Q} × 10^${e < 0 ? `(${M}${-e})` : e}`, `= ${ans}`],
        trick: 'ভাগে: লবের দশমিক ঘর ভাগফলকে ছোট করে, হরের দশমিক ঘর বড় করে — 10^(হরের ঘর − লবের ঘর) দিয়ে গুণ।',
      }, () => sh(Q, ri(-4, 3)));
    },
  },
  {
    id: 'mixsum', lvl: 2, bn: 'মিশ্র সংখ্যার শ্রেণি ও (N − 1/m) × m',
    gen() {
      const T = ri(0, 1);
      if (Math.random() < 0.6) {
        const d = pick([5, 7, 9, 11, 13]), W = pick([99, 999, 9999, 49, 199, 499, ri(11, 98)]), n = d - 1, S = (n * (n + 1)) / 2;
        const ans = mixed(2 * W * n * d + 2 * S, 2 * d);
        const terms = [1, 2, n].map((k) => `${W} ${k}/${d}`);
        return mkF({
          en: [`Find the value of ${terms[0]} + ${terms[1]} + ... + ${terms[2]}.`, `Simplify: ${terms[0]} + ${terms[1]} + ... + ${terms[2]}`][T],
          bn: [`${terms[0]} + ${terms[1]} + ... + ${terms[2]}-এর মান কত?`, `সরল করো: ${terms[0]} + ${terms[1]} + ... + ${terms[2]}`][T],
          ans, wrong: [mixed(2 * W * n * d + 2 * S + 2 * d, 2 * d), mixed(2 * W * n * d + 2 * d * 2, 2 * d), mixed(2 * W * (n + 1) * d + 2 * S, 2 * d), mixed(2 * W * n * d + S, 2 * d), `${W * n}`],
          steps: [`মোট পদ ${n}টি; প্রতিটির পূর্ণ অংশ ${W}`, `পূর্ণ অংশের যোগফল = ${W} × ${n} = ${W * n}`, `ভগ্নাংশের যোগফল = (1 + 2 + ... + ${n})/${d} = ${S}/${d} = ${mixed(S, d)}`, `মোট = ${W * n} + ${mixed(S, d)} = ${ans}`],
          trick: 'পূর্ণ অংশ আর ভগ্নাংশ আলাদা যোগ করো; ভগ্নাংশের লব 1 + 2 + … + n = n(n + 1)/2।',
        }, () => mixed(2 * W * n * d + 2 * S + d * ri(-6, 6) * 2 || 1, 2 * d));
      }
      const m = pick([9, 99, 999, 11, 19, 49, 101, ri(12, 60)]), N = pick([m + 1, ri(10, 200)]), W = N - 1, ans = N * m - 1;
      return mkF({
        en: [`Find the value of ${W} ${m - 1}/${m} × ${m}.`, `Simplify: ${W} ${m - 1}/${m} × ${m}`][T],
        bn: [`${W} ${m - 1}/${m} × ${m}-এর মান কত?`, `সরল করো: ${W} ${m - 1}/${m} × ${m}`][T],
        ans: String(ans), wrong: [String(W * m + m), String(W * m), String(ans - m + 1), String(N * m), String(ans + 2)],
        steps: [`${W} ${m - 1}/${m} = ${N} − 1/${m}`, `(${N} − 1/${m}) × ${m} = ${N} × ${m} − 1`, `= ${N * m} − 1`, `= ${ans}`],
        trick: 'মিশ্র সংখ্যাকে (পরের পূর্ণসংখ্যা − ছোট ভগ্নাংশ) লেখো, তারপর বণ্টন সূত্রে গুণ করো।',
      }, () => String(ans + ri(-9, 9) * 10 || ans + 3));
    },
  },
];

const lessons = [
  {
    t: 'BODMAS ও রেখা-বন্ধনী', lvl: 1,
    points: [
      'ক্রম: V (Vinculum, ওপরের দাগ) → B (Bracket) → O (Of) → D (÷) → M (×) → A (+) → S (−)।',
      'বন্ধনীর ক্রম: আগে ( ), তারপর { }, তারপর [ ]।',
      '÷ ও ×-এর মান সমান — বাঁ থেকে ডানে যেটা আগে আসে সেটা আগে। + ও − একইভাবে।',
      '"of" মানে গুণ, কিন্তু সাধারণ ÷-এর আগে হয়: 12 ÷ 2 of 3 = 12 ÷ 6 = 2, কিন্তু 12 ÷ 2 × 3 = 18।',
      'বন্ধনীর আগে বিয়োগ চিহ্ন থাকলে বন্ধনী খোলার সময় ভেতরের সব চিহ্ন উল্টে যায়।',
    ],
    formula: ['V → B → O → D/M (left to right) → A/S (left to right)'],
    exs: [
      { q: '48 ÷ 6 × 2 + 15 − 3 × 4 = ?', steps: ['বাঁ থেকে ডানে ÷, ×: 48 ÷ 6 = 8, 8 × 2 = 16', '3 × 4 = 12', '16 + 15 − 12 = 19'] },
      { q: '36 ÷ 3 of 4 + 5 × 2 = ?', steps: ['of আগে: 3 of 4 = 12', '36 ÷ 12 = 3, 5 × 2 = 10', '3 + 10 = 13'] },
    ],
  },
  {
    t: 'ভগ্নাংশ: যোগ, বিয়োগ, গুণ, ভাগ ও "of"', lvl: 1,
    points: [
      'প্রকৃত ভগ্নাংশ: লব < হর (3/5)। অপ্রকৃত: লব ≥ হর (7/4)। মিশ্র: পূর্ণ + প্রকৃত (1 3/4 = 7/4)।',
      'যোগ-বিয়োগ: হরগুলোর LCM নিয়ে সব ভগ্নাংশের হর সমান করো, তারপর লব যোগ-বিয়োগ।',
      'মিশ্র ভগ্নাংশে পূর্ণ অংশ আলাদা যোগ-বিয়োগ করা যায়, তারপর ভগ্নাংশ অংশ।',
      'গুণ: লব × লব, হর × হর — আগে কাটাকাটি। ভাগ: দ্বিতীয়টি উল্টে গুণ।',
      '"A, B-এর কত অংশ" → A ÷ B।',
      'মিশ্র সংখ্যার শ্রেণি (999 1/7 + 999 2/7 + … + 999 6/7): পূর্ণ অংশ × পদসংখ্যা + ভগ্নাংশগুলোর যোগফল; (N − 1) (m − 1)/m × m = Nm − 1।',
    ],
    formula: ['a/b + c/d = (ad + bc)/bd', 'a/b ÷ c/d = ad/bc', 'p/q of N = (p × N)/q'],
    exs: [
      { q: '2 1/3 + 1 3/4 = ?', steps: ['পূর্ণ অংশ: 2 + 1 = 3', 'ভগ্নাংশ: 1/3 + 3/4 = 4/12 + 9/12 = 13/12 = 1 1/12', 'মোট = 3 + 1 1/12 = 4 1/12'] },
    ],
  },
  {
    t: 'দশমিক: রূপান্তর, গুণ ও ভাগ', lvl: 1,
    points: [
      'দশমিক → ভগ্নাংশ: দশমিকের পর যত ঘর, হরে 1-এর পর তত শূন্য; তারপর লঘিষ্ঠ করো (0.875 = 875/1000 = 7/8)।',
      'ভগ্নাংশ → দশমিক: হরে শুধু 2 ও 5 থাকলে সসীম দশমিক; হরকে 10ⁿ বানাও।',
      'মুখস্থ: 1/8 = 0.125, 3/8 = 0.375, 5/8 = 0.625, 7/8 = 0.875, 1/16 = 0.0625।',
      'গুণে দশমিকের ঘর যোগ হয়; ভাগে দুটোকে সমান ঘরে এনে দশমিক মুছে দাও।',
      'দেওয়া ফল থেকে (যেমন 2994 ÷ 14.5 = 172): অঙ্ক একই থাকে, শুধু দশমিক বিন্দু সরে — গুণে ঘর যোগ, ভাগে লবের ঘর − হরের ঘর।',
    ],
    table: [['1/2', '0.5'], ['1/4', '0.25'], ['1/5', '0.2'], ['1/8', '0.125'], ['1/16', '0.0625'], ['1/20', '0.05'], ['1/25', '0.04'], ['1/40', '0.025']],
    exs: [
      { q: '(0.3 × 0.48) ÷ 0.012 = ?', steps: ['0.3 × 0.48: 3 × 48 = 144, 3 ঘর → 0.144', '0.144 ÷ 0.012 = 144 ÷ 12', '= 12'] },
    ],
  },
  {
    t: 'আবৃত্ত দশমিক', lvl: 2,
    points: [
      'বিশুদ্ধ আবৃত্ত (0.3̅ = 0.333...): লব = আবৃত্ত অঙ্ক, হরে ততগুলো 9।',
      'মিশ্র আবৃত্ত (0.43̅ = 0.4333...): লব = সব অঙ্ক − অনাবৃত্ত অঙ্ক; হরে আবৃত্তের জন্য 9, অনাবৃত্তের জন্য 0।',
      'যোগ-বিয়োগের আগে প্রতিটিকে ভগ্নাংশে বদলাও; 0.3̅ + 0.6̅ = 1।',
      'পূর্ণ অংশ থাকলে আলাদা রেখে শেষে যোগ করো: 2.4̅ = 2 + 4/9 = 22/9।',
    ],
    formula: ['0.ab̅ (pure) = ab/99', '0.ab̅ (b recurring) = (ab − a)/90'],
    table: [['0.3̅', '3/9 = 1/3'], ['0.4̅5̅', '45/99 = 5/11'], ['0.43̅', '(43 − 4)/90 = 13/30'], ['0.12̅3̅', '(123 − 1)/990 = 61/495'], ['1.6̅', '1 + 6/9 = 5/3']],
    exs: [
      { q: '0.27̅ (= 0.2777...) কে ভগ্নাংশে লেখো।', steps: ['লব = 27 − 2 = 25', 'হর = 90 (একটা আবৃত্ত, একটা অনাবৃত্ত)', '25/90 = 5/18'] },
      { q: '0.3̅ + 0.4̅5̅ = ?', steps: ['0.3̅ = 1/3, 0.4̅5̅ = 45/99 = 5/11', '1/3 + 5/11 = 11/33 + 15/33', '= 26/33'] },
    ],
  },
  {
    t: 'ভগ্নাংশের তুলনা', lvl: 2,
    points: [
      'হর সমান হলে যার লব বড়, সেটা বড়। লব সমান হলে যার হর ছোট, সেটা বড়।',
      'আড়াআড়ি গুণ: a/b ও c/d-এ ad > bc হলে a/b বড়।',
      'দশমিকে রূপান্তর সবচেয়ে নিশ্চিত উপায় (3 ঘর পর্যন্ত যথেষ্ট)।',
      'প্রকৃত ভগ্নাংশের লব ও হরে একই সংখ্যা যোগ করলে মান বাড়ে: 2/3 < 3/4 < 4/5।',
      '1 থেকে পার্থক্য দেখো: 7/8 = 1 − 1/8 আর 9/10 = 1 − 1/10, তাই 9/10 বড়।',
    ],
    exs: [
      { q: '5/7 ও 7/10-এর মধ্যে কোনটি বড়?', steps: ['আড়াআড়ি গুণ: 5 × 10 = 50, 7 × 7 = 49', '50 > 49', 'তাই 5/7 বড়'] },
    ],
  },
  {
    t: 'আসন্ন মান ও digit-sum যাচাই', lvl: 2,
    points: [
      'আসন্ন মানের প্রশ্নে প্রতিটি সংখ্যা কাছের সহজ সংখ্যায় গোল করো: 39.98 → 40, 15.03 → 15।',
      'বিকল্পগুলো কাছাকাছি হলে একক অঙ্ক মিলিয়ে দেখো।',
      'একক অঙ্কও এক হলে digit-sum (9 বাদ দিয়ে অঙ্কের যোগফল) ব্যবহার করো: digit-sum(a × b) = digit-sum(digit-sum(a) × digit-sum(b))।',
      'যোগ-বিয়োগেও একই নিয়ম খাটে।',
    ],
    formula: ['DS(a × b) = DS(DS(a) × DS(b))', 'DS(a + b) = DS(DS(a) + DS(b))'],
    exs: [
      { q: '3,467 × 238 = ? (বিকল্প 8,25,146 / 8,25,156 / 8,25,246)', steps: ['3467 → 2, 238 → 4', '2 × 4 = 8 → উত্তরের digit-sum 8', '8,25,146 → 26 → 8 ✓; 8,25,156 ও 8,25,246 → 27 → 9 ✗', 'উত্তর 8,25,146'] },
    ],
  },
  {
    t: 'বীজগাণিতিক সূত্রে সরলীকরণ', lvl: 2,
    points: [
      'বড় সংখ্যা বা দশমিকের লম্বা গুণ দেখলে আগে কোনো সূত্রের ছাঁচ খোঁজো।',
      'a × a − b × b দেখলে (a + b)(a − b); a³ + b³ দেখলে (a + b)(a² − ab + b²)।',
      'a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)।',
      'a³ + b³ + 3ab(a + b) = (a + b)³ — a + b = 1 হলে উত্তর 1।',
      '(a + b)² + (a − b)² = 2(a² + b²), (a + b)² − (a − b)² = 4ab — তাই ভাগফল ধ্রুবক 2 বা 4।',
    ],
    formula: ['a² − b² = (a + b)(a − b)', 'a³ + b³ = (a + b)(a² − ab + b²)', 'a³ − b³ = (a − b)(a² + ab + b²)', 'a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)', '(a + b)³ = a³ + b³ + 3ab(a + b)'],
    exs: [
      { q: '(0.87 × 0.87 − 0.13 × 0.13) ÷ (0.87 − 0.13) = ?', steps: ['ছাঁচ: (a² − b²) ÷ (a − b)', '= a + b', '= 0.87 + 0.13 = 1'] },
      { q: '0.67³ + 0.33³ + 3 × 0.67 × 0.33 = ?', steps: ['a + b = 1, তাই 3ab = 3ab(a + b)', '= (a + b)³', '= 1³ = 1'] },
    ],
  },
  {
    t: 'ভগ্নাংশের শব্দ-সমস্যা', lvl: 2,
    points: [
      '"বাকির p/q অংশ" মানে আগের খরচের পর যা থাকে তার p/q — থাকা অংশগুলো গুণ করো।',
      'শেষে যা থাকে = মোট × (1 − প্রথম অংশ) × (1 − দ্বিতীয় অংশ)।',
      'ভাগের বদলে ভুল করে গুণ: পার্থক্য = x(p/q − q/p) = x(p² − q²)/pq।',
    ],
    formula: ['Left = Total × (1 − a/b) × (1 − c/d)', 'x × p/q − x × q/p = x(p² − q²)/(pq)'],
    exs: [
      { q: 'আয়ের 1/3 খাবারে, বাকির 1/4 ভাড়ায়; থাকে ₹6000। আয়?', steps: ['থাকে (2/3) × (3/4) = 1/2 অংশ', '1/2 × আয় = 6000', 'আয় = ₹12,000'] },
    ],
  },
  {
    t: 'বিস্তৃত ভগ্নাংশ, টেলিস্কোপিং ও গুণফল-শ্রেণি', lvl: 3,
    points: [
      'বিস্তৃত ভগ্নাংশ (continued fraction): সবচেয়ে নিচ থেকে ওপরে ওঠো; প্রতিটি ধাপে "1 ÷ ভগ্নাংশ" = উল্টে দেওয়া।',
      'অজানা x থাকলে উল্টো দিকে: পূর্ণ অংশ বিয়োগ, তারপর উল্টাও — বারবার।',
      'টেলিস্কোপিং: 1/(n(n + 1)) = 1/n − 1/(n + 1); হরের পার্থক্য d হলে সামনে 1/d গুণ।',
      '(1 − 1/2)(1 − 1/3)...(1 − 1/n) = 1/n; (1 + 1/2)(1 + 1/3)...(1 + 1/n) = (n + 1)/2।',
    ],
    formula: ['1/(n(n + d)) = (1/d)(1/n − 1/(n + d))', 'Σ 1/(k(k + 1)), k = a..b = 1/a − 1/(b + 1)'],
    exs: [
      { q: '2 + 1/(3 + 1/(4 + 1/5)) = ?', steps: ['4 + 1/5 = 21/5', '3 + 5/21 = 68/21', '2 + 21/68 = 157/68'] },
      { q: '1/(1×2) + 1/(2×3) + ... + 1/(9×10) = ?', steps: ['প্রতিটি পদ = 1/n − 1/(n + 1)', 'যোগফল = 1 − 1/10', '= 9/10'] },
      { q: '1/(2 + 1/(1 + 1/x)) = 5/12 হলে x = ?', steps: ['উল্টে: 2 + 1/(1 + 1/x) = 12/5', '1/(1 + 1/x) = 2/5 → 1 + 1/x = 5/2', '1/x = 3/2 → x = 2/3'] },
    ],
  },
];

const DRILL = [
  ['bodmas', 'ofdiv', 'vinc'],
  ['fracop', 'of', 'mixsum'],
  ['dec', 'decfrac', 'shift'],
  ['recur', 'recadd'],
  ['cmp'],
  ['approx', 'digitsum'],
  ['ident', 'bigid'],
  ['fracword', 'findx'],
  ['contfrac', 'nested', 'series'],
];
lessons.forEach((L, i) => { L.drill = DRILL[i]; });

const notes = {
  concept: [
    'সরলীকরণ মানে নিয়ম মেনে ধাপে ধাপে কাটা: ক্রম VBODMAS — Vinculum → Bracket ( ) { } [ ] → Of → ÷ ও × (বাঁ থেকে ডানে) → + ও − (বাঁ থেকে ডানে)।',
    '"of" গুণ, কিন্তু সাধারণ ÷-এর আগে কাজ করে: 12 ÷ 2 of 3 = 12 ÷ 6 = 2।',
    'ভগ্নাংশে কাজ: যোগ-বিয়োগে হর সমান (LCM), গুণে আগে কাটাকাটি, ভাগে উল্টে গুণ।',
    'দশমিক = হর 10, 100, 1000-এর ভগ্নাংশ; গুণে ঘর যোগ হয়, ভাগে ঘর সমান করে দশমিক মুছে দাও।',
    'আবৃত্ত দশমিক সবসময় মূলদ: আবৃত্ত অঙ্কের জন্য হরে 9, অনাবৃত্ত অঙ্কের জন্য 0।',
    'বড় সংখ্যার হিসাব দেখলেই আগে অভেদ খোঁজো: a² − b², (a ± b)², a³ ± b³, a³ + b³ + c³ − 3abc — প্রায়ই পুরো রাশি কেটে যায়।',
    'অপশন থেকে উল্টো কাজ: আসন্ন মানে কাছের সুবিধাজনক সংখ্যা নাও; সঠিক মানে digit-sum বা একক অঙ্ক দিয়ে ভুল বিকল্প বাদ দাও।',
    'বিস্তৃত ভগ্নাংশ ও শ্রেণি: ভেতর থেকে বাইরে কাজ করো; টেলিস্কোপিং-এ পদ ভেঙে পরপর কাটাকাটি করো।',
  ],
  patterns: [
    { name: 'BODMAS ও বন্ধনীর ক্রম', identify: 'দেখলেই বুঝবে: ( ), { }, [ ] সহ লম্বা রাশি, ÷ ও × মেশানো।', method: ['সবচেয়ে ভেতরের ( ) আগে, তারপর { }, তারপর [ ]', 'প্রতিটি বন্ধনীর ভেতরে আবার ÷/× আগে, +/− পরে', '÷ ও × বাঁ থেকে ডানে পরপর'], trap: '÷ আর × একসাথে থাকলে আগে গুণ করে ফেলা — আসলে যেটা বাঁয়ে সেটা আগে।', ex: { q: '240 + 176 ÷ [100 − {6 × 7 + (50 − 3 × 12)}] = ?', steps: ['( ): 50 − 36 = 14', '{ }: 42 + 14 = 56', '[ ]: 100 − 56 = 44', '176 ÷ 44 = 4', '240 + 4 = 244'] }, types: ['bodmas'] },
    { name: '"of" বনাম ÷ (BODMAS ফাঁদ)', identify: 'দেখলেই বুঝবে: একই রাশিতে "÷" ও "of" দুটোই আছে (18 ÷ 3 of 2 × 5)।', method: ['আগে সব "of" গুণ করে ফেলো', 'তারপর ÷ ও × বাঁ থেকে ডানে', 'শেষে + ও −'], trap: '"of"-কে সাধারণ × ধরে বাঁ থেকে ডানে করলে উত্তর বদলে যায়।', ex: { q: '84 ÷ 7 of 3 × 2 + 10 = ?', steps: ['7 of 3 = 21', '84 ÷ 21 = 4', '4 × 2 = 8', '8 + 10 = 18'] }, types: ['ofdiv'] },
    { name: 'রেখা-বন্ধনী (Vinculum)', identify: 'দেখলেই বুঝবে: সংখ্যার ওপরে দাগ (bar) দেওয়া অংশ, যেমন 6 − (5 − 3)-এর ওপর দাগ।', method: ['দাগের নিচের অংশ সবার আগে সরল করো', 'তারপর ( ) → { } → [ ]', 'বন্ধনীর আগে − থাকলে খোলার সময় চিহ্ন উল্টাও'], ex: { q: '30 − [12 − {8 − (6 − ‾5 − 3‾)}] = ? (5 − 3-এর ওপর দাগ)', steps: ['দাগ: 5 − 3 = 2', '( ): 6 − 2 = 4', '{ }: 8 − 4 = 4', '[ ]: 12 − 4 = 8', '30 − 8 = 22'] }, types: ['vinc'] },
    { name: 'মিশ্র ভগ্নাংশের যোগ-বিয়োগ', identify: 'দেখলেই বুঝবে: 5 1/2 − 2 2/3 + 1 1/4 ধরনের রাশি।', method: ['পূর্ণ অংশ আলাদা যোগ-বিয়োগ করো', 'ভগ্নাংশ অংশ LCM দিয়ে সমান হরে আনো', 'ভগ্নাংশ ঋণাত্মক হলে পূর্ণ অংশ থেকে 1 ধার নাও', 'দুটো মিলিয়ে লেখো'], ex: { q: '5 1/2 − 2 2/3 + 1 1/4 = ?', steps: ['পূর্ণ অংশ: 5 − 2 + 1 = 4', 'ভগ্নাংশ: 6/12 − 8/12 + 3/12 = 1/12', 'মোট = 4 1/12'] }, types: ['fracop'] },
    { name: 'ভগ্নাংশের ভগ্নাংশ ("of" শৃঙ্খল)', identify: 'দেখলেই বুঝবে: "3/4 of 2/5 of 1/3 of 600"।', method: ['"of" = গুণ', 'সংখ্যার সাথে আগে কাটাকাটি করো', 'ধাপে ধাপে গুণ করো'], ex: { q: '3/4 of 2/5 of 1/3 of 600 = ?', steps: ['1/3 of 600 = 200', '2/5 of 200 = 80', '3/4 of 80 = 60'] }, types: ['of'] },
    { name: 'মিশ্র সংখ্যার শ্রেণি', identify: 'দেখলেই বুঝবে: "999 1/5 + 999 2/5 + 999 3/5 + 999 4/5" — একই পূর্ণ অংশ, ভগ্নাংশ বাড়ছে।', method: ['পূর্ণ অংশ × পদসংখ্যা', 'ভগ্নাংশগুলোর লব যোগ: 1 + 2 + … + n', 'লবের যোগ ÷ হর', 'দুটো যোগ করো'], ex: { q: '999 1/5 + 999 2/5 + 999 3/5 + 999 4/5 = ?', steps: ['পূর্ণ অংশ: 999 × 4 = 3996', 'ভগ্নাংশ: (1 + 2 + 3 + 4)/5 = 10/5 = 2', 'মোট = 3998'] }, types: ['mixsum'] },
    { name: '(N − 1/m) × m ধরনের গুণ', identify: 'দেখলেই বুঝবে: "99 98/99 × 99", "999 998/999 × 999"।', method: ['মিশ্র সংখ্যা = পরের পূর্ণসংখ্যা − 1/m', 'বণ্টন সূত্রে গুণ: N × m − 1'], ex: { q: '99 98/99 × 99 = ?', steps: ['99 98/99 = 100 − 1/99', '(100 − 1/99) × 99 = 9900 − 1', '= 9899'] }, types: ['mixsum'] },
    { name: 'দশমিকের গুণ-ভাগ', identify: 'দেখলেই বুঝবে: "(0.6 × 0.06) ÷ 0.0012", ছোট দশমিকের গুণ বা ভাগ।', method: ['দশমিক ছাড়া অঙ্কগুলো গুণ করো', 'গুণে মোট দশমিক ঘর = দুই সংখ্যার ঘরের যোগ', 'ভাগে লব-হরকে একই 10ⁿ দিয়ে গুণ করে দশমিক মুছে দাও'], ex: { q: '(0.6 × 0.06) ÷ 0.0012 = ?', steps: ['0.6 × 0.06 = 0.036 (6 × 6 = 36, 3 ঘর)', '0.036 ÷ 0.0012 = 360 ÷ 12', '= 30'] }, types: ['dec'] },
    { name: 'দশমিক ↔ ভগ্নাংশ', identify: 'দেখলেই বুঝবে: "express 2.375 as a fraction in lowest terms"।', method: ['দশমিকের পর যত ঘর, হরে 1-এর পর তত 0', 'লব-হরকে HCF দিয়ে ভাগ', 'মুখস্থ: 0.125 = 1/8, 0.375 = 3/8, 0.0625 = 1/16'], ex: { q: '2.375-কে লঘিষ্ঠ ভগ্নাংশে লেখো।', steps: ['2.375 = 2375/1000', 'HCF 125 দিয়ে ভাগ: 19/8', 'উত্তর 19/8'] }, types: ['decfrac'] },
    { name: 'দেওয়া ফল থেকে দশমিক সরানো', identify: 'দেখলেই বুঝবে: "If 2994 ÷ 14.5 = 172, then 29.94 ÷ 1.45 = ?" বা "if 1/3.718 = 0.2689 …"।', method: ['অঙ্ক একই কিনা মিলিয়ে নাও, শুধু দশমিক বিন্দু সরেছে', 'গুণে: দুই সংখ্যার নতুন ঘর যোগ করে উত্তরে বসাও', 'ভাগে: লব যত ঘর বাঁয়ে গেছে, উত্তর তত ঘর ছোট; হর যত ঘর বাঁয়ে গেছে, উত্তর তত ঘর বড়'], ex: { q: '2994 ÷ 14.5 = 172 হলে 29.94 ÷ 1.45 = ?', steps: ['লব 2994 → 29.94: 100 দিয়ে ভাগ', 'হর 14.5 → 1.45: 10 দিয়ে ভাগ', 'ভাগফল = 172 × 10 ÷ 100', '= 17.2'] }, types: ['shift'] },
    { name: 'আবৃত্ত দশমিক → ভগ্নাংশ', identify: 'দেখলেই বুঝবে: সংখ্যার ওপর দাগ (0.3̅, 2.47̅) বা "…" দিয়ে পুনরাবৃত্তি।', method: ['বিশুদ্ধ: লব = আবৃত্ত অঙ্ক, হরে ততগুলো 9', 'মিশ্র: লব = (সব অঙ্ক − অনাবৃত্ত অংশ), হরে আবৃত্তের জন্য 9, অনাবৃত্তের জন্য 0', 'পূর্ণ অংশ আলাদা যোগ করো'], ex: { q: '2.47̅ (= 2.4777…)-কে ভগ্নাংশে লেখো।', steps: ['0.47̅ = (47 − 4)/90 = 43/90', '2 + 43/90', '= 2 43/90 = 223/90'] }, types: ['recur'] },
    { name: 'আবৃত্ত দশমিকের যোগ-বিয়োগ', identify: 'দেখলেই বুঝবে: "0.3̅ + 0.6̅ + 0.7̅", "0.98̅ − 0.87̅"।', method: ['প্রতিটিকে ভগ্নাংশে বদলাও', 'হর সমান করে যোগ-বিয়োগ', 'দরকারে আবার আবৃত্ত দশমিকে লেখো'], trap: 'দশমিকের মতো সরাসরি যোগ করলে carry ভুল হয় (0.6̅ + 0.7̅ ≠ 1.3̅)।', ex: { q: '0.3̅ + 0.6̅ + 0.7̅ = ?', steps: ['= 3/9 + 6/9 + 7/9', '= 16/9', '= 1 7/9 = 1.7̅'] }, types: ['recadd'] },
    { name: 'ভগ্নাংশের তুলনা ও ক্রম', identify: 'দেখলেই বুঝবে: "which is the largest/smallest", "arrange in ascending order"।', method: ['প্রতিটিকে দশমিকে বা শতাংশে আনো (লব ÷ হর)', 'অথবা আড়াআড়ি গুণ: a/b > c/d হলে ad > bc', 'লব-হরের পার্থক্য সমান হলে বড় সংখ্যার ভগ্নাংশ বড় (প্রকৃত ভগ্নাংশে)'], ex: { q: '3/7, 5/9, 4/11, 7/13-এর বৃহত্তম কোনটি?', steps: ['3/7 ≈ 0.429, 5/9 ≈ 0.556', '4/11 ≈ 0.364, 7/13 ≈ 0.538', 'বৃহত্তম 5/9'] }, types: ['cmp'] },
    { name: 'আসন্ন মান (Approximation)', identify: 'দেখলেই বুঝবে: "approximate value", 24.97%, 640.12, 18.03-এর মতো প্রায়-পূর্ণ সংখ্যা।', method: ['প্রতিটি সংখ্যা কাছের সুবিধাজনক সংখ্যায় আনো (24.97% → 25%)', 'শতাংশকে ভগ্নাংশে বদলাও', 'BODMAS মেনে হিসাব করে কাছের বিকল্প বাছো'], ex: { q: '24.97% of 640.12 + 18.03 × 4.98 ≈ ?', steps: ['25% of 640 = 160', '18 × 5 = 90', '160 + 90 ≈ 250'] }, types: ['approx'] },
    { name: 'digit-sum দিয়ে সঠিক বিকল্প', identify: 'দেখলেই বুঝবে: বড় গুণ/যোগ, চারটি বিকল্প কাছাকাছি এবং একক অঙ্ক একই।', method: ['প্রতিটি সংখ্যার digit-sum (9 বাদ দিয়ে) বের করো', 'একই কাজ digit-sum-এ করো', 'যে বিকল্পের digit-sum মেলে সেটাই উত্তর'], ex: { q: '347 × 28 = ? (9716, 9706, 9726, 9616)', steps: ['347 → 14 → 5; 28 → 10 → 1', '5 × 1 = 5', '9716 → 23 → 5 ✓ (বাকিগুলো 4, 6, 4)'] }, types: ['digitsum'] },
    { name: 'a² − b² ও (a ± b)² অভেদে সরলীকরণ', identify: 'দেখলেই বুঝবে: "(5.67 × 5.67 − 4.33 × 4.33)/1.34", একই সংখ্যার বর্গ বারবার।', method: ['রাশিতে a, b চিনে নাও', 'a² − b² = (a + b)(a − b); a² + 2ab + b² = (a + b)²', 'হরের সাথে কাটাকাটি করো'], ex: { q: '(5.67 × 5.67 − 4.33 × 4.33) ÷ 1.34 = ?', steps: ['a = 5.67, b = 4.33 → a − b = 1.34', '(a + b)(a − b) ÷ (a − b)', '= a + b = 10'] }, types: ['ident'] },
    { name: 'a³ ± b³ অভেদ', identify: 'দেখলেই বুঝবে: লবে ঘন, হরে a² − ab + b² বা a² + ab + b²।', method: ['a³ + b³ = (a + b)(a² − ab + b²)', 'a³ − b³ = (a − b)(a² + ab + b²)', 'হরের সাথে মিলিয়ে কাটো'], ex: { q: '(0.8³ + 0.2³) ÷ (0.8² − 0.8 × 0.2 + 0.2²) = ?', steps: ['a = 0.8, b = 0.2', '(a³ + b³) ÷ (a² − ab + b²) = a + b', '= 1'] }, types: ['ident'] },
    { name: '(a + b)² ± (a − b)² ছাঁচ', identify: 'দেখলেই বুঝবে: "[(63 + 37)² − (63 − 37)²] ÷ (63 × 37)" বা যোগ চিহ্নে ÷ (a² + b²)।', method: ['(a + b)² − (a − b)² = 4ab', '(a + b)² + (a − b)² = 2(a² + b²)', 'হর দিয়ে ভাগ করলে 4 বা 2'], ex: { q: '[(63 + 37)² − (63 − 37)²] ÷ (63 × 37) = ?', steps: ['লব = 4 × 63 × 37', '÷ (63 × 37)', '= 4'] }, types: ['bigid'] },
    { name: 'a³ + b³ + c³ − 3abc (যখন a + b + c = 0)', identify: 'দেখলেই বুঝবে: তিনটি সংখ্যার ঘনের যোগ, যোগফল 0 বা হরে a² + b² + c² − ab − bc − ca।', method: ['a + b + c = 0 হলে a³ + b³ + c³ = 3abc', 'সাধারণভাবে a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)', 'হরের সাথে মিলিয়ে কাটো'], ex: { q: '(0.3)³ + (−0.5)³ + (0.2)³ = ?', steps: ['0.3 − 0.5 + 0.2 = 0', 'তাই যোগফল = 3abc = 3 × 0.3 × (−0.5) × 0.2', '= −0.09'] }, types: ['bigid'] },
    { name: 'ভগ্নাংশের শব্দ-সমস্যা (অবশিষ্টের ভগ্নাংশ)', identify: 'দেখলেই বুঝবে: "spends 1/4 on food and 2/3 of the remaining on rent; left with ₹1500"।', method: ['প্রতিটি খরচের পর অবশিষ্ট ভগ্নাংশ লেখো (1 − খরচ)', '"অবশিষ্টের" হলে আগের অবশিষ্টের সাথে গুণ', 'শেষ অবশিষ্ট ভগ্নাংশ × মোট = দেওয়া টাকা'], trap: '"অবশিষ্টের 2/3"-কে মোটের 2/3 ধরা।', ex: { q: 'আয়ের 1/4 খাবারে, অবশিষ্টের 2/3 ভাড়ায়; থাকে ₹1500। আয় কত?', steps: ['খাবারের পর থাকে 3/4', 'ভাড়ার পর থাকে 3/4 × 1/3 = 1/4', '1/4 × আয় = 1500', 'আয় = ₹6000'] }, types: ['fracword'] },
    { name: 'অজানা সংখ্যা (?) নির্ণয়', identify: 'দেখলেই বুঝবে: সমীকরণের মাঝে "?" — "3/5 of ? + 15% of 200 = 90"।', method: ['জানা অংশগুলো আগে হিসাব করো', '? যুক্ত পদ এক পাশে রাখো', 'উল্টো কাজ (গুণের বদলে ভাগ) করে ? বের করো'], ex: { q: '3/5 of ? + 15% of 200 = 90', steps: ['15% of 200 = 30', '3/5 × ? = 90 − 30 = 60', '? = 60 × 5/3 = 100'] }, types: ['findx'] },
    { name: 'বিস্তৃত ভগ্নাংশ (Continued fraction)', identify: 'দেখলেই বুঝবে: 1 + 1/(1 + 1/(1 + 1/2)) — ভগ্নাংশের ভেতরে ভগ্নাংশ।', method: ['সবচেয়ে নিচের (ভেতরের) অংশ থেকে শুরু', 'প্রতি ধাপে "সংখ্যা + ভগ্নাংশ" এক ভগ্নাংশে লেখো', 'তার উল্টো নিয়ে ওপরের ধাপে যাও'], ex: { q: '1 + 1/(1 + 1/(1 + 1/2)) = ?', steps: ['1 + 1/2 = 3/2 → উল্টো 2/3', '1 + 2/3 = 5/3 → উল্টো 3/5', '1 + 3/5 = 8/5'] }, types: ['contfrac'] },
    { name: 'বিস্তৃত ভগ্নাংশে অজানা x', identify: 'দেখলেই বুঝবে: "2 + 1/(1 + 1/(3 + 1/x)) = 25/9, find x"।', method: ['ডান দিকের মান থেকে বাইরের পূর্ণসংখ্যা বাদ দাও', 'বাকি ভগ্নাংশ উল্টাও', 'আবার পূর্ণ অংশ বাদ দিয়ে উল্টাও — x না আসা পর্যন্ত'], ex: { q: '2 + 1/(1 + 1/(3 + 1/x)) = 25/9 হলে x কত?', steps: ['25/9 − 2 = 7/9 → উল্টো 9/7', '9/7 − 1 = 2/7 → উল্টো 7/2', '7/2 − 3 = 1/2 = 1/x', 'x = 2'] }, types: ['nested'] },
    { name: 'টেলিস্কোপিং গুণ (1 − 1/n)', identify: 'দেখলেই বুঝবে: "(1 − 1/3)(1 − 1/4) … (1 − 1/100)" বা (1 + 1/n)-এর গুণ।', method: ['প্রতিটি বন্ধনী এক ভগ্নাংশে লেখো (2/3, 3/4, …)', 'পরপর লব-হর কাটাকাটি', 'প্রথম লব ÷ শেষ হর থাকে'], ex: { q: '(1 − 1/3)(1 − 1/4) … (1 − 1/100) = ?', steps: ['= 2/3 × 3/4 × … × 99/100', 'মাঝের সব কেটে যায়', '= 2/100 = 1/50'] }, types: ['series'] },
    { name: 'টেলিস্কোপিং যোগ 1/(n(n + k))', identify: 'দেখলেই বুঝবে: "1/(1 × 2) + 1/(2 × 3) + …", "1/(3 × 5) + 1/(5 × 7) + …"।', method: ['1/(n(n + k)) = (1/k)(1/n − 1/(n + k))', 'পরপর পদ কেটে যায়', '(1/k)(প্রথম − শেষ) থাকে'], shortcut: '1/(n(n + k)) = (1/k) × (1/n − 1/(n + k))', ex: { q: '1/(3 × 5) + 1/(5 × 7) + … + 1/(19 × 21) = ?', steps: ['k = 2 → (1/2)(1/3 − 1/5 + 1/5 − … − 1/21)', '= (1/2)(1/3 − 1/21)', '= (1/2)(6/21) = 1/7'] }, types: ['series'] },
  ],
  mistakes: [
    '÷ ও ×-এ আগে গুণ করে ফেলা — বাঁ থেকে ডানে যেটা আগে সেটা আগে।',
    '"of"-কে ÷-এর পরে করা; "of" সবসময় ÷-এর আগে।',
    'বন্ধনীর আগে − চিহ্ন থাকলে ভেতরের চিহ্ন না উল্টানো।',
    'মিশ্র আবৃত্ত দশমিকে হরে 0 বসাতে ভুলে যাওয়া (0.43̅ = 39/90, 43/99 নয়)।',
    '"অবশিষ্টের ভগ্নাংশ"-কে মোটের ভগ্নাংশ ধরা।',
    'দশমিকের ভাগে শুধু লবের দশমিক সরানো, হরের ঘর না মেলানো।',
    'আসন্ন মানে অনেক বেশি গোল করে ফেলা (24.97 × 18.03-তে দুটোই একদিকে বাড়ালে ভুল বিকল্প)।',
    'বিস্তৃত ভগ্নাংশ ওপর থেকে শুরু করা — সবসময় নিচ (ভেতর) থেকে।',
    'টেলিস্কোপিং যোগে 1/k গুণক ভুলে যাওয়া (পার্থক্য 2 হলে 1/2)।',
  ],
  revise: [
    'V → B → O → D/M (left to right) → A/S (left to right)',
    'a/b + c/d = (ad + bc)/bd; a/b ÷ c/d = ad/bc',
    '0.ab̅ (pure) = ab/99; 0.ab̅ (mixed, b repeating) = (ab − a)/90',
    '1/8 = 0.125, 3/8 = 0.375, 5/8 = 0.625, 7/8 = 0.875, 1/16 = 0.0625',
    'Decimal places in product = sum of decimal places',
    'a² − b² = (a + b)(a − b)',
    '(a + b)² − (a − b)² = 4ab; (a + b)² + (a − b)² = 2(a² + b²)',
    '(a³ + b³)/(a² − ab + b²) = a + b; (a³ − b³)/(a² + ab + b²) = a − b',
    'a + b + c = 0 ⇒ a³ + b³ + c³ = 3abc',
    '1/(n(n + k)) = (1/k)(1/n − 1/(n + k))',
    '(1 − 1/2)(1 − 1/3) … (1 − 1/n) = 1/n',
    '(1 + 1/2)(1 + 1/3) … (1 + 1/n) = (n + 1)/2',
    'W 1/d + W 2/d + … + W (d − 1)/d = W(d − 1) + (d − 1)/2',
    '(N − 1/m) × m = Nm − 1',
    'a/b > c/d ⇔ ad > bc (positive b, d)',
  ],
};

const calcs = [
  {
    id: 'fr', name: 'দুটি ভগ্নাংশে যোগ/বিয়োগ/গুণ/ভাগ', fields: [{ k: 'a', l: 'প্রথম লব', d: 7 }, { k: 'b', l: 'প্রথম হর', d: 12 }, { k: 'op', l: 'চিহ্ন (+, −, ×, ÷)', d: '+', text: true }, { k: 'c', l: 'দ্বিতীয় লব', d: 5 }, { k: 'd', l: 'দ্বিতীয় হর', d: 18 }],
    run: ({ a, b, op, c, d }) => {
      if (![a, b, c, d].every(Number.isInteger) || b === 0 || d === 0) return null;
      const o = String(op).trim().replace('-', '−').replace('*', '×').replace('x', '×').replace('/', '÷');
      if (o === '+' || o === '−') {
        const l = lcm(Math.abs(b), Math.abs(d)), n1 = a * (l / b), n2 = c * (l / d), n = o === '+' ? n1 + n2 : n1 - n2;
        return { ans: fr(n, l), steps: [`হরের LCM = ${l}`, `${a}/${b} = ${n1}/${l}, ${c}/${d} = ${n2}/${l}`, `(${n1} ${o} ${n2})/${l} = ${n}/${l}`, `লঘিষ্ঠ আকার = ${fr(n, l)}`] };
      }
      if (o === '×') return { ans: fr(a * c, b * d), steps: [`লব × লব = ${a} × ${c} = ${a * c}`, `হর × হর = ${b} × ${d} = ${b * d}`, `${a * c}/${b * d} = ${fr(a * c, b * d)}`] };
      if (o === '÷') return c === 0 ? null : { ans: fr(a * d, b * c), steps: [`দ্বিতীয়টি উল্টে গুণ: ${a}/${b} × ${d}/${c}`, `= ${a * d}/${b * c}`, `= ${fr(a * d, b * c)}`] };
      return null;
    },
  },
  {
    id: 'rec', name: 'আবৃত্ত দশমিক → ভগ্নাংশ', fields: [{ k: 'i', l: 'পূর্ণ অংশ', d: 0 }, { k: 'nr', l: 'অনাবৃত্ত অঙ্ক (না থাকলে ফাঁকা)', d: '2', text: true }, { k: 'rp', l: 'আবৃত্ত অঙ্ক', d: '7', text: true }],
    run: ({ i, nr, rp }) => {
      nr = String(nr ?? '').trim(); rp = String(rp ?? '').trim();
      if (!Number.isInteger(i) || i < 0 || !/^\d*$/.test(nr) || !/^\d+$/.test(rp) || nr.length + rp.length > 9) return null;
      const all = +(nr + rp), head = nr ? +nr : 0, den = (10 ** rp.length - 1) * 10 ** nr.length, num = all - head + i * den;
      return { ans: fr(num, den), steps: [`${i}.${nr}${bar(rp)} = ${i}.${nr}${rp}${rp}...`, `লব = ${nr + rp} − ${head} = ${all - head}`, `হর = ${'9'.repeat(rp.length)}${'0'.repeat(nr.length)} (আবৃত্ত অঙ্কে 9, অনাবৃত্তে 0)`, ...(i ? [`পূর্ণ অংশ যোগ: ${i} + ${all - head}/${den} = ${num}/${den}`] : []), `= ${fr(num, den)}`] };
    },
  },
  {
    id: 'cmp', name: 'দুটি ভগ্নাংশের তুলনা', fields: [{ k: 'a', l: 'প্রথম লব', d: 5 }, { k: 'b', l: 'প্রথম হর', d: 7 }, { k: 'c', l: 'দ্বিতীয় লব', d: 7 }, { k: 'd', l: 'দ্বিতীয় হর', d: 10 }],
    run: ({ a, b, c, d }) => {
      if (b <= 0 || d <= 0) return null;
      const x = a * d, y = b * c, s = x > y ? '>' : x < y ? '<' : '=';
      return { ans: `${f(a)}/${f(b)} ${s} ${f(c)}/${f(d)}`, steps: [`আড়াআড়ি গুণ: ${f(a)} × ${f(d)} = ${f(x)}`, `${f(b)} × ${f(c)} = ${f(y)}`, `${f(x)} ${s} ${f(y)}`, `তাই ${f(a)}/${f(b)} ${s} ${f(c)}/${f(d)}`] };
    },
  },
  {
    id: 'd2f', name: 'দশমিক → লঘিষ্ঠ ভগ্নাংশ', fields: [{ k: 'x', l: 'দশমিক সংখ্যা (যেমন 2.45)', d: '2.45', text: true }],
    run: ({ x }) => {
      const s = String(x).trim();
      if (!/^\d+(\.\d{1,8})?$/.test(s)) return null;
      const k = (s.split('.')[1] || '').length, den = 10 ** k, num = Math.round(+s * den), g = gcd(num, den) || 1;
      return { ans: fr(num, den), steps: [`দশমিকের পর ${k} ঘর → হর ${den}`, `${s} = ${num}/${den}`, `HCF(${num}, ${den}) = ${g}`, `= ${fr(num, den)}`] };
    },
  },
  {
    id: 'dsum', name: 'digit-sum দিয়ে গুণফল যাচাই', fields: [{ k: 'a', l: 'প্রথম সংখ্যা', d: 3467 }, { k: 'b', l: 'দ্বিতীয় সংখ্যা', d: 238 }, { k: 'c', l: 'যাচাই করার উত্তর', d: 825146 }],
    run: ({ a, b, c }) => {
      if (![a, b, c].every((v) => Number.isInteger(v) && v > 0)) return null;
      const ds = (n) => { let t = n; while (t > 9) t = String(t).split('').reduce((p, q) => p + +q, 0); return t; };
      const want = ds(ds(a) * ds(b)), ok = want === ds(c) && (a * b) % 10 === c % 10;
      return { ans: ok ? 'সম্ভবত সঠিক (digit-sum ও একক অঙ্ক মেলে)' : 'ভুল', steps: [`digit-sum: ${a} → ${ds(a)}, ${b} → ${ds(b)}`, `${ds(a)} × ${ds(b)} = ${ds(a) * ds(b)} → ${want}`, `${c} → ${ds(c)}; একক অঙ্ক ${(a * b) % 10} বনাম ${c % 10}`, `আসল গুণফল = ${f(a * b)}`] };
    },
  },
];

export default { id: 'simplify', icon: '=', en: 'Simplification, Decimals & Fractions', bn: 'সরলীকরণ, দশমিক ও ভগ্নাংশ', color: '#b8860b', types, lessons, calcs, notes };
