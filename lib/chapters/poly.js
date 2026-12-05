import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';

// ---------- helpers ----------
const M = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
const fr = (n, d = 1) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(Math.abs(n), d) || 1;
  n /= g; d /= g;
  return d === 1 ? M(n) : `${M(n)}/${d}`;
};
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => String(n).split('').map((c) => SUPS[c]).join('');
const S = (ts) => {
  let s = '';
  for (const [c, v] of ts) {
    if (!c) continue;
    const a = Math.abs(c), body = v ? (a === 1 ? '' : a) + v : String(a);
    s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
  }
  return s || '0';
};
const pw = (p, v = 'x') => (p === 0 ? '' : p === 1 ? v : v + sup(p));
// polynomial from coefficients (highest degree first)
const P = (cs, v = 'x') => S(cs.map((c, i) => [c, pw(cs.length - 1 - i, v)]));
const ev = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
const mul = (A, B) => {
  const r = Array(A.length + B.length - 1).fill(0);
  A.forEach((a, i) => B.forEach((b, j) => { r[i + j] += a * b; }));
  return r;
};
const fromRoots = (rs, lead = 1) => rs.reduce((acc, r) => mul(acc, [1, -r]), [lead]);
const lf = (r, v = 'x') => (r === 0 ? v : `(${S([[1, v], [-r, '']])})`); // (x − r)
const lin = (p, q, v = 'x') => `(${S([[p, v], [q, '']])})`;
const nz = (lo, hi) => pick([-1, 1]) * ri(lo, hi);
const dW = (n) => [n + 2, n + 3, n - 2, n + 4].filter((x) => x >= 0).map(String);
const near = (v) => [M(v + 1), M(v - 1), M(v + 2), M(v - 2)];
const synth = (cs, a) => { const q = []; let acc = 0; for (const c of cs) { acc = acc * a + c; q.push(acc); } const r = q.pop(); return { q, r }; };
const distinct = (n, lo, hi, avoid0 = true) => {
  const s = new Set();
  while (s.size < n) { const v = ri(lo, hi); if (!(avoid0 && v === 0)) s.add(v); }
  return [...s];
};
// value of polynomial at x = n/d as reduced fraction string
const evFrac = (cs, n, d) => {
  const deg = cs.length - 1;
  let num = 0;
  cs.forEach((c, i) => { const p = deg - i; num += c * n ** p * d ** (deg - p); });
  return fr(num, d ** deg);
};
const factStr = (rs) => [...rs].sort((a, b) => a - b).map((r) => lf(r)).join('');
// polynomial text with "k" replacing the coefficient at index j
const Pk = (cs, j) => {
  const deg = cs.length - 1;
  let s = '';
  cs.forEach((c, i) => {
    const p = deg - i;
    if (i === j) { s += (s ? ' + ' : '') + 'k' + pw(p); return; }
    const t = S([[c, pw(p)]]);
    if (!c) return;
    s += s ? (c < 0 ? ' − ' : ' + ') + t.replace(/^−/, '') : t;
  });
  return s;
};

const types = [
  {
    id: 'deg', lvl: 1, bn: 'বহুপদীর মাত্রা (degree)',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        const d = ri(2, 9), n = ri(3, Math.min(5, d + 1)), pows = new Set([d]);
        while (pows.size < n) pows.add(ri(0, d - 1));
        const ts = shuffle([...pows]).map((p) => [nz(1, 9), pw(p)]);
        const e = S(ts);
        const first = [...pows].find((p) => pw(p) === ts[0][1]);
        return mkS({
          en: `What is the degree of the polynomial ${e}?`, bn: `${e} বহুপদীর মাত্রা (degree) কত?`,
          ans: String(d), wrong: [String(first === d ? d - 1 : first), String(n), String(d + 1), String(Math.abs(ts[0][0])), ...dW(d)],
          steps: ['Degree = চলকের সর্বোচ্চ ঘাত (পদগুলো যে ক্রমেই লেখা থাকুক)', `ঘাতগুলো: ${[...pows].sort((a, b) => b - a).join(', ')}`, `সর্বোচ্চ ঘাত = ${d}`],
          trick: 'প্রথম পদ দেখে উত্তর দিও না — সব পদের ঘাত দেখো।',
        });
      }
      if (t === 2) {
        const d1 = ri(2, 6), d2 = ri(1, 5), A = [1, ...Array(d1 - 1).fill(0), nz(1, 9)], B = [nz(1, 5), nz(1, 9)];
        const B2 = d2 === 1 ? B : [1, ...Array(d2 - 1).fill(0), nz(1, 9)];
        return mkS({
          en: `Find the degree of (${P(A)})(${P(B2)}).`, bn: `(${P(A)})(${P(B2)})-এর মাত্রা কত?`,
          ans: String(d1 + d2), wrong: [String(d1 * d2 === d1 + d2 ? d1 + d2 + 1 : d1 * d2), String(Math.max(d1, d2)), String(d1 + d2 - 1), String(d1 + d2 + 1), ...dW(d1 + d2)],
          steps: [`প্রথম বহুপদীর degree ${d1}, দ্বিতীয়টির ${d2}`, 'গুণফলের degree = দুই বহুপদীর degree-এর যোগফল', `${d1} + ${d2} = ${d1 + d2}`],
          trick: 'গুণ করলে degree যোগ হয়, গুণ হয় না।',
        });
      }
      const a = ri(1, 9), k = ri(2, 4);
      if (Math.random() < 0.5) {
        return mkS({
          en: `Find the degree of (x + ${a})² − x².`, bn: `(x + ${a})² − x²-এর মাত্রা কত?`,
          ans: '1', wrong: ['2', '0', '4', '3'],
          steps: [`(x + ${a})² = x² + ${2 * a}x + ${a * a}`, `বিয়োগ করলে x² কেটে যায়: ${2 * a}x + ${a * a}`, 'সর্বোচ্চ ঘাত 1'],
          trick: 'আগে সরল করো, তারপর degree দেখো — x² বাতিল হয়ে যেতে পারে।',
        });
      }
      return mkS({
        en: `Find the degree of (x${sup(k)} + ${a})(x${sup(k)} − ${a}) − x${sup(2 * k)}.`, bn: `(x${sup(k)} + ${a})(x${sup(k)} − ${a}) − x${sup(2 * k)}-এর মাত্রা কত?`,
        ans: '0', wrong: [String(2 * k), String(k), '1', String(k * k)],
        steps: [`(x${sup(k)} + ${a})(x${sup(k)} − ${a}) = x${sup(2 * k)} − ${a * a}`, `বিয়োগ করে = −${a * a}, একটা অশূন্য ধ্রুবক`, 'অশূন্য ধ্রুবক বহুপদীর degree = 0'],
        trick: 'অশূন্য ধ্রুবকের degree 0; শূন্য বহুপদীর degree সংজ্ঞায়িত নয়।',
      });
    },
  },
  {
    id: 'val', lvl: 1, bn: 'p(a)-এর মান বের করা',
    gen() {
      const deg = ri(2, 3), cs = [nz(1, 5), ...Array.from({ length: deg }, () => ri(-9, 9))], a = nz(1, 3), v = ev(cs, a);
      const nm = pick(['p', 'f', 'g', 'q']);
      return mkS({
        en: `If ${nm}(x) = ${P(cs)}, find ${nm}(${M(a)}).`, bn: `${nm}(x) = ${P(cs)} হলে ${nm}(${M(a)}) কত?`,
        ans: M(v), wrong: [M(ev(cs, -a)), M(-v), ...near(v)],
        steps: [`x = ${M(a)} বসাও`, `p(${M(a)}) = ` + cs.map((c, i) => (deg - i ? `${M(c)}×(${M(a)})${deg - i > 1 ? sup(deg - i) : ''}` : M(c))).join(' + ').replace(/\+ −/g, '− '), `= ${M(v)}`],
        trick: 'ঋণাত্মক সংখ্যার জোড় ঘাত ধনাত্মক, বিজোড় ঘাত ঋণাত্মক — চিহ্নেই ভুল হয়।',
      });
    },
  },
  {
    id: 'zero', lvl: 1, bn: 'বহুপদীর শূন্য (zero)',
    gen() {
      let a, b; do { a = nz(1, 9); b = nz(1, 12); } while (Math.abs(a) === Math.abs(b) || (gcd(Math.abs(a), Math.abs(b)) !== 1 && Math.random() < 0.5));
      if (Math.random() < 0.6) {
        return mkS({
          en: `Find the zero of the polynomial p(x) = ${S([[a, 'x'], [b, '']])}.`, bn: `p(x) = ${S([[a, 'x'], [b, '']])} বহুপদীর শূন্য (zero) কত?`,
          ans: fr(-b, a), wrong: [fr(b, a), fr(-a, b), fr(a, b), fr(-b - 1, a), fr(-b + 1, a), fr(-b, a + 1)],
          steps: ['p(x) = 0 বসাও', `${S([[a, 'x'], [b, '']])} = 0`, `${S([[a, 'x']])} = ${M(-b)}`, `x = ${fr(-b, a)}`],
          trick: 'ax + b-এর শূন্য সবসময় −b/a।',
        });
      }
      let c, d; do { c = ri(1, 5); d = nz(1, 9); } while (c * b === a * d);
      const z = [fr(-b, a), fr(-d, c)];
      return mkS({
        en: `Which of the following is a zero of ${lin(a, b)}${lin(c, d)}?`, bn: `নিচের কোনটি ${lin(a, b)}${lin(c, d)}-এর একটি শূন্য?`,
        ans: pick(z), wrong: [fr(b, a), fr(d, c), fr(-a, b), fr(-c, d), fr(a, -b), fr(-b + 1, a), fr(-d + 1, c)].filter((w) => !z.includes(w)),
        steps: ['গুণফল 0 হলে যেকোনো একটা উৎপাদক 0', `${S([[a, 'x'], [b, '']])} = 0 → x = ${z[0]}`, `${S([[c, 'x'], [d, '']])} = 0 → x = ${z[1]}`, `শূন্য দুটো: ${z[0]} ও ${z[1]}`],
        trick: 'প্রতিটা বন্ধনীকে আলাদা করে 0 বসাও।',
      });
    },
  },
  {
    id: 'rem', lvl: 1, bn: 'ভাগশেষ উপপাদ্য (remainder theorem)',
    gen() {
      const deg = ri(2, 4), cs = [nz(1, 4), ...Array.from({ length: deg }, () => ri(-9, 9))], a = nz(1, 3), r = ev(cs, a);
      return mkS({
        en: `Find the remainder when ${P(cs)} is divided by ${lf(a)}.`, bn: `${P(cs)}-কে ${lf(a)} দিয়ে ভাগ করলে ভাগশেষ কত?`,
        ans: M(r), wrong: [M(ev(cs, -a)), M(-r), ...near(r)],
        steps: ['Remainder theorem: p(x)-কে (x − a) দিয়ে ভাগ করলে ভাগশেষ = p(a)', `${lf(a)} = 0 → x = ${M(a)}`, `p(${M(a)}) = ${M(r)}`, `ভাগশেষ = ${M(r)}`],
        trick: '(x + a) দিয়ে ভাগ মানে x = −a বসাও — চিহ্ন উল্টাতে ভুলো না।',
      });
    },
  },
  {
    id: 'fac', lvl: 1, bn: 'উৎপাদক উপপাদ্য: কোনটি উৎপাদক',
    gen() {
      const rs = distinct(3, -5, 5), lead = pick([1, 1, 2]), cs = fromRoots(rs, lead), r = pick(rs);
      const wr = [...rs.map((x) => -x), ...rs.map((x) => x + 1), ...rs.map((x) => x - 1)].filter((x) => !rs.includes(x)).map((x) => lf(x));
      return mkS({
        en: `Which of the following is a factor of ${P(cs)}?`, bn: `নিচের কোনটি ${P(cs)}-এর একটি উৎপাদক?`,
        ans: lf(r), wrong: shuffle([...new Set(wr)]),
        steps: ['Factor theorem: p(a) = 0 হলে (x − a) একটি উৎপাদক', `x = ${M(r)} বসাও: p(${M(r)}) = 0`, `তাই ${lf(r)} উৎপাদক`, `(বাকি অপশনে বসালে p ≠ 0)`],
        trick: 'ধ্রুবক পদের উৎপাদকগুলো (±1, ±2, …) বসিয়ে দেখো কোনটায় 0 হয়।',
      });
    },
  },
  {
    id: 'split', lvl: 1, bn: 'মধ্যপদ বিশ্লেষণ (middle-term split)',
    gen() {
      let p, q, r, s; do { p = ri(1, 4); r = ri(1, 4); q = nz(1, 9); s = nz(1, 9); } while (gcd(p, Math.abs(q)) !== 1 || gcd(r, Math.abs(s)) !== 1 || p * s + q * r === 0);
      const cs = mul([p, q], [r, s]), key = (a, b, c, d) => mul([a, b], [c, d]).join(',');
      const ans = lin(p, q) + lin(r, s);
      const cand = [[p, -q, r, -s], [p, s, r, q], [p, -q, r, s], [p, q, r, -s], [r, q, p, s]].filter((c) => key(...c) !== cs.join(',')).map((c) => lin(c[0], c[1]) + lin(c[2], c[3]));
      return mkS({
        en: `Factorise: ${P(cs)}.`, bn: `উৎপাদকে বিশ্লেষণ করো: ${P(cs)}।`,
        ans, wrong: cand,
        steps: [`a × c = ${cs[0]} × ${M(cs[2])} = ${M(cs[0] * cs[2])}`, `এমন দুটো সংখ্যা যাদের গুণফল ${M(cs[0] * cs[2])} ও যোগফল ${M(cs[1])}: ${M(p * s)} ও ${M(q * r)}`, `${P(cs)} = ${S([[cs[0], 'x²'], [p * s, 'x'], [q * r, 'x'], [cs[2], '']])}`, `= ${ans}`],
        trick: 'উত্তর গুণ করে মিলিয়ে নাও — মাঝের পদ আর চিহ্ন দুটোই মিলতে হবে।',
      });
    },
  },
  {
    id: 'findk', lvl: 2, bn: '(x − a) উৎপাদক হলে k নির্ণয়',
    gen() {
      for (;;) {
        const a = nz(1, 4), cs = [ri(1, 3), ri(-9, 9), ri(-12, 12), ri(-20, 20)], j = ri(1, 3), pj = 3 - j;
        let rest = 0; cs.forEach((c, i) => { if (i !== j) rest += c * a ** (3 - i); });
        const k = -rest / a ** pj;
        if (!Number.isInteger(k) || k === 0 || Math.abs(k) > 60) continue;
        cs[j] = k;
        return mkS({
          en: `If ${lf(a)} is a factor of ${Pk(cs, j)}, find the value of k.`, bn: `${lf(a)} যদি ${Pk(cs, j)}-এর একটি উৎপাদক হয়, তবে k-এর মান কত?`,
          ans: M(k), wrong: [M(-k), ...near(k), M(2 * k)],
          steps: [`Factor theorem: p(${M(a)}) = 0`, `k ছাড়া বাকি পদের মান = ${M(rest)}`, `${M(rest)} + k × ${M(a ** pj)} = 0`, `k = ${M(k)}`],
          trick: '(x + a) উৎপাদক হলে x = −a বসাও; (x − a) হলে x = a।',
        });
      }
    },
  },
  {
    id: 'remk', lvl: 2, bn: 'ভাগশেষ দেওয়া থাকলে k নির্ণয়',
    gen() {
      for (;;) {
        const a = nz(1, 3), deg = ri(2, 3), cs = [ri(1, 3), ...Array.from({ length: deg }, () => ri(-9, 9))], j = ri(1, deg), pj = deg - j, R = ri(-20, 20);
        let rest = 0; cs.forEach((c, i) => { if (i !== j) rest += c * a ** (deg - i); });
        const k = (R - rest) / a ** pj;
        if (!Number.isInteger(k) || k === 0 || Math.abs(k) > 50) continue;
        cs[j] = k;
        return mkS({
          en: `When ${Pk(cs, j)} is divided by ${lf(a)}, the remainder is ${M(R)}. Find k.`, bn: `${Pk(cs, j)}-কে ${lf(a)} দিয়ে ভাগ করলে ভাগশেষ ${M(R)}। k কত?`,
          ans: M(k), wrong: [M(-k), M((-R - rest) / a ** pj === k ? k + 3 : Math.round(((-R - rest) / a ** pj) * 100) / 100), ...near(k)],
          steps: [`p(${M(a)}) = ${M(R)} (remainder theorem)`, `k ছাড়া বাকি পদের মান = ${M(rest)}`, `${M(rest)} + k × ${M(a ** pj)} = ${M(R)}`, `k = ${M(k)}`],
          trick: 'ভাগশেষ সমীকরণের ডানদিকে বসে — 0 নয়।',
        });
      }
    },
  },
  {
    id: 'cubesum', lvl: 2, bn: 'a³ + b³ ও a³ − b³ উৎপাদকে',
    gen() {
      let p, q; do { p = ri(1, 9); q = ri(1, 11); } while (gcd(p, q) !== 1 || (p === q && Math.random() < 0.8));
      const withY = Math.random() < 0.6, plus = Math.random() < 0.5, sg = plus ? 1 : -1, Y = withY ? 'y' : '';
      const e = S([[p ** 3, 'x³'], [sg * q ** 3, withY ? 'y³' : '']]);
      const f1 = (s) => `(${S([[p, 'x'], [s * q, Y]])})`, f2 = (s, k = 1) => `(${S([[p * p, 'x²'], [s * k * p * q, withY ? 'xy' : 'x'], [q * q, withY ? 'y²' : '']])})`;
      const ans = f1(sg) + f2(-sg);
      return mkS({
        en: `Factorise: ${e}.`, bn: `উৎপাদকে বিশ্লেষণ করো: ${e}।`,
        ans, wrong: [f1(sg) + f2(sg), f1(-sg) + f2(-sg), f1(-sg) + f2(sg), f1(sg) + f2(-sg, 2)],
        steps: [`${e} = (${p === 1 ? 'x' : p + 'x'})³ ${plus ? '+' : '−'} (${q === 1 && withY ? 'y' : q + Y})³`, plus ? 'a³ + b³ = (a + b)(a² − ab + b²)' : 'a³ − b³ = (a − b)(a² + ab + b²)', `a = ${p === 1 ? '' : p}x, b = ${q === 1 && withY ? '' : q}${Y}`, `= ${ans}`],
        trick: 'প্রথম বন্ধনীর চিহ্ন আসলের মতো, দ্বিতীয় বন্ধনীর মাঝের চিহ্ন উল্টো। শেষ পদ সবসময় +।',
      });
    },
  },
  {
    id: 'abc3', lvl: 2, bn: 'a³ + b³ + c³ − 3abc: উৎপাদক ও মান',
    gen() {
      if (Math.random() < 0.5) {
        let a, b, c; do { a = ri(10, 99); b = ri(10, 99); c = ri(10, 99); } while (a === b && b === c);
        return mk({
          en: `Find the value of (${a}³ + ${b}³ + ${c}³ − 3 × ${a} × ${b} × ${c}) / (${a}² + ${b}² + ${c}² − ${a} × ${b} − ${b} × ${c} − ${c} × ${a}).`,
          bn: `(${a}³ + ${b}³ + ${c}³ − 3 × ${a} × ${b} × ${c}) / (${a}² + ${b}² + ${c}² − ${a} × ${b} − ${b} × ${c} − ${c} × ${a})-এর মান কত?`,
          ans: a + b + c, wrong: [a * b * c > 99999 ? a + b + c + 10 : a * b * c, a + b + c - 10, 3 * (a + b + c)],
          steps: ['a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)', 'তাই ভাগফল = a + b + c', `= ${a} + ${b} + ${c} = ${a + b + c}`],
          trick: 'লব-হর দেখে সূত্র চেনো — কোনো হিসাব লাগে না।',
        });
      }
      const p = ri(1, 4), q = ri(1, 4), r = ri(1, 4);
      const e = `${S([[p ** 3, 'x³'], [q ** 3, 'y³'], [r ** 3, 'z³'], [-3 * p * q * r, 'xyz']])}`;
      const F = (a, b, c) => `(${S([[a, 'x'], [b, 'y'], [c, 'z']])})`;
      return mkS({
        en: `Which of the following is a factor of ${e}?`, bn: `নিচের কোনটি ${e}-এর একটি উৎপাদক?`,
        ans: F(p, q, r), wrong: [F(p, q, -r), F(p, -q, r), F(p * p, q * q, r * r), F(-p, q, r), F(p ** 3, q ** 3, r ** 3)],
        steps: [`${e} = (${S([[p, 'x']])})³ + (${S([[q, 'y']])})³ + (${S([[r, 'z']])})³ − 3(${S([[p, 'x']])})(${S([[q, 'y']])})(${S([[r, 'z']])})`, 'a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)', `একটি উৎপাদক = ${F(p, q, r)}`],
        trick: 'মাঝের পদ −3 × (ঘনমূলগুলোর গুণফল) মিললেই প্রথম উৎপাদক = ঘনমূলগুলোর যোগফল।',
      });
    },
  },
  {
    id: 'hcf', lvl: 2, bn: 'বহুপদীর গ.সা.গু (HCF)',
    gen() {
      if (Math.random() < 0.5) {
        const [r, s, t] = distinct(3, -7, 7), A = fromRoots([r, s]), B = fromRoots([r, t]);
        return mkS({
          en: `Find the HCF of ${P(A)} and ${P(B)}.`, bn: `${P(A)} এবং ${P(B)}-এর গ.সা.গু (HCF) কত?`,
          ans: lf(r), wrong: [lf(s), lf(t), lf(-r), factStr([r, s, t])],
          steps: [`${P(A)} = ${factStr([r, s])}`, `${P(B)} = ${factStr([r, t])}`, `সাধারণ উৎপাদক = ${lf(r)}`, `HCF = ${lf(r)}`],
          trick: 'দুটোকে উৎপাদকে ভাঙো, তারপর সাধারণ অংশ নাও।',
        });
      }
      const [r, s, t] = distinct(3, -6, 6), a = ri(1, 4), b = ri(1, 4), c = ri(1, 4), d = ri(1, 4), m = ri(1, 3);
      const fx = (x, p) => lf(x) + (p > 1 ? sup(p) : '');
      const A = fx(r, a) + fx(s, b), B = fx(r, c) + fx(s, d) + fx(t, m);
      const ans = fx(r, Math.min(a, c)) + fx(s, Math.min(b, d));
      return mkS({
        en: `Find the HCF of ${A} and ${B}.`, bn: `${A} এবং ${B}-এর HCF কত?`,
        ans, wrong: [fx(r, Math.max(a, c)) + fx(s, Math.max(b, d)), fx(r, Math.min(a, c)) + fx(s, Math.min(b, d)) + fx(t, m), fx(r, Math.min(a, c) + 1) + fx(s, Math.min(b, d)), fx(r, Math.min(a, c)), fx(s, Math.min(b, d))],
        steps: ['HCF = সাধারণ উৎপাদকগুলোর সর্বনিম্ন ঘাত', `${lf(r)}: ঘাত ${a} ও ${c} → ${Math.min(a, c)}`, `${lf(s)}: ঘাত ${b} ও ${d} → ${Math.min(b, d)}; ${lf(t)} শুধু একটায় আছে, বাদ`, `HCF = ${ans}`],
        trick: 'HCF → কম ঘাত (min), LCM → বেশি ঘাত (max)।',
      });
    },
  },
  {
    id: 'lcm', lvl: 2, bn: 'বহুপদীর ল.সা.গু (LCM)',
    gen() {
      if (Math.random() < 0.5) {
        const [r, s, t] = distinct(3, -7, 7), A = fromRoots([r, s]), B = fromRoots([r, t]);
        return mkS({
          en: `Find the LCM of ${P(A)} and ${P(B)}.`, bn: `${P(A)} এবং ${P(B)}-এর ল.সা.গু (LCM) কত?`,
          ans: factStr([r, s, t]), wrong: [factStr([r, r, s, t]), factStr([s, t]), lf(r), factStr([-r, s, t])],
          steps: [`${P(A)} = ${factStr([r, s])}`, `${P(B)} = ${factStr([r, t])}`, 'LCM = সব উৎপাদক, সাধারণটা একবার', `LCM = ${factStr([r, s, t])}`],
          trick: 'HCF × LCM = দুটো বহুপদীর গুণফল (ধ্রুবক গুণক বাদে)।',
        });
      }
      const [r, s, t] = distinct(3, -6, 6), a = ri(1, 4), b = ri(1, 4), c = ri(1, 4), d = ri(1, 4), m = ri(1, 3);
      const fx = (x, p) => lf(x) + (p > 1 ? sup(p) : '');
      const A = fx(r, a) + fx(s, b), B = fx(r, c) + fx(s, d) + fx(t, m);
      const ans = fx(r, Math.max(a, c)) + fx(s, Math.max(b, d)) + fx(t, m);
      return mkS({
        en: `Find the LCM of ${A} and ${B}.`, bn: `${A} এবং ${B}-এর LCM কত?`,
        ans, wrong: [fx(r, Math.min(a, c)) + fx(s, Math.min(b, d)) + fx(t, m), fx(r, Math.max(a, c)) + fx(s, Math.max(b, d)), fx(r, a + c) + fx(s, b + d) + fx(t, m), fx(r, Math.max(a, c) + 1) + fx(s, Math.max(b, d)) + fx(t, m)],
        steps: ['LCM = সব উৎপাদক, প্রত্যেকটার সর্বোচ্চ ঘাত', `${lf(r)} → ${Math.max(a, c)}, ${lf(s)} → ${Math.max(b, d)}, ${lf(t)} → ${m}`, `LCM = ${ans}`],
        trick: 'ঘাত যোগ করা (a + c) LCM নয় — শুধু বড়টা নাও।',
      });
    },
  },
  {
    id: 'div', lvl: 2, bn: 'ভাগ প্রক্রিয়া: ভাগফল ও কত বিয়োগ করতে হবে',
    gen() {
      const a = nz(1, 4), cs = [ri(1, 3), ri(-8, 8), ri(-10, 10), ri(-20, 20)], { q, r } = synth(cs, a);
      if (Math.random() < 0.5) {
        const w = synth(cs, -a).q;
        const alt = [w, q.map((c, i) => (i === 2 ? c + 1 : c)), q.map((c, i) => (i === 1 ? -c : c)), [q[0], q[1], q[2] + r], [q[0], q[1] + 1, q[2]], [q[0], q[1], q[2] - 1]];
        return mkS({
          en: `Find the quotient when ${P(cs)} is divided by ${lf(a)}.`, bn: `${P(cs)}-কে ${lf(a)} দিয়ে ভাগ করলে ভাগফল কত?`,
          ans: P(q), wrong: alt.map((c) => P(c)).filter((s) => s !== P(q)),
          steps: [`Synthetic division, x = ${M(a)}; সহগ: ${cs.map(M).join(', ')}`, `নামাও ${M(cs[0])}; ${M(cs[0])} × (${M(a)}) + (${M(cs[1])}) = ${M(q[1])}; ${M(q[1])} × (${M(a)}) + (${M(cs[2])}) = ${M(q[2])}`, `শেষ: ${M(q[2])} × (${M(a)}) + (${M(cs[3])}) = ${M(r)} (ভাগশেষ)`, `ভাগফল = ${P(q)}, ভাগশেষ = ${M(r)}`],
          trick: 'Dividend = Divisor × Quotient + Remainder দিয়ে উত্তর যাচাই করো।',
        });
      }
      return mkS({
        en: `What must be subtracted from ${P(cs)} so that it becomes exactly divisible by ${lf(a)}?`, bn: `${P(cs)} থেকে কত বিয়োগ করলে এটা ${lf(a)} দিয়ে সম্পূর্ণ বিভাজ্য হবে?`,
        ans: M(r), wrong: [M(-r), M(ev(cs, -a)), ...near(r)],
        steps: ['বিয়োগ করতে হবে ঠিক ভাগশেষটুকু', `ভাগশেষ = p(${M(a)})`, `= ${M(r)}`],
        trick: '"কত বিয়োগ" → ভাগশেষ; "কত যোগ" → ভাগশেষের ঋণাত্মক (−r)।',
      });
    },
  },
  {
    id: 'rel3', lvl: 2, bn: 'ঘন বহুপদীর শূন্য ও সহগের সম্পর্ক',
    gen() {
      const rs = distinct(3, -6, 6), lead = ri(1, 3), cs = fromRoots(rs, lead), [a, b, c, d] = cs, t = ri(1, 3);
      const what = ['α + β + γ', 'αβ + βγ + γα', 'αβγ'][t - 1], ans = [fr(-b, a), fr(c, a), fr(-d, a)][t - 1];
      return mkS({
        en: `If α, β, γ are the zeros of ${P(cs)}, find ${what}.`, bn: `${P(cs)}-এর শূন্য α, β, γ হলে ${what} কত?`,
        ans, wrong: [[fr(b, a), fr(-c, a), fr(d, a)][t - 1], [fr(c, a), fr(-b, a), fr(-c, a)][t - 1], [fr(-d, a), fr(-d, a), fr(b, a)][t - 1], fr(a, -b || 1), ...near(t * 7)],
        steps: ['ax³ + bx² + cx + d: α + β + γ = −b/a, αβ + βγ + γα = c/a, αβγ = −d/a', `এখানে a = ${M(a)}, b = ${M(b)}, c = ${M(c)}, d = ${M(d)}`, `${what} = ${ans}`],
        trick: 'চিহ্নের ক্রম মনে রাখো: −, +, − (যোগফল, জোড়া-গুণফল, গুণফল)।',
      });
    },
  },
  {
    id: 'recz', lvl: 2, bn: 'শূন্যের বিশেষ শর্ত থেকে k (reciprocal / বিপরীত / শূন্য)',
    gen() {
      const t = ri(1, 3), m = ri(1, 9), b = nz(1, 15);
      if (t === 1) {
        return mk({
          en: `If one zero of (k² + ${m * m})x² ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x + ${2 * m}k is the reciprocal of the other, find k.`,
          bn: `(k² + ${m * m})x² ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x + ${2 * m}k-এর একটি শূন্য অন্যটির অন্যোন্যক (reciprocal) হলে k কত?`,
          ans: m, wrong: [2 * m, m * m, m + 1],
          steps: ['একটা শূন্য অন্যটার reciprocal → গুণফল α × 1/α = 1', `c/a = 1 → ${2 * m}k = k² + ${m * m}`, `k² − ${2 * m}k + ${m * m} = 0 → (k − ${m})² = 0`, `k = ${m}`],
          trick: 'Reciprocal শূন্য ⇒ x²-এর সহগ = ধ্রুবক পদ।',
        });
      }
      if (t === 2) {
        const c = nz(1, 20);
        return mkS({
          en: `If the zeros of x² + (k ${b < 0 ? '+ ' + -b : '− ' + b})x ${c < 0 ? '− ' + -c : '+ ' + c} are equal in magnitude but opposite in sign, find k.`,
          bn: `x² + (k ${b < 0 ? '+ ' + -b : '− ' + b})x ${c < 0 ? '− ' + -c : '+ ' + c}-এর শূন্য দুটো মানে সমান কিন্তু চিহ্নে বিপরীত হলে k কত?`,
          ans: M(b), wrong: [M(-b), M(c), M(-c), ...near(b)],
          steps: ['α ও −α শূন্য হলে যোগফল = 0', `x-এর সহগ = 0 → k ${b < 0 ? '+ ' + -b : '− ' + b} = 0`, `k = ${M(b)}`],
          trick: 'বিপরীত চিহ্নের সমান শূন্য ⇒ x-এর সহগ শূন্য।',
        });
      }
      const a = ri(1, 5), c = nz(1, 20);
      return mkS({
        en: `If 0 is a zero of ${S([[a, 'x²'], [b, 'x']])} + (k ${c < 0 ? '+ ' + -c : '− ' + c}), find k.`,
        bn: `${S([[a, 'x²'], [b, 'x']])} + (k ${c < 0 ? '+ ' + -c : '− ' + c})-এর একটি শূন্য 0 হলে k কত?`,
        ans: M(c), wrong: [M(-c), M(b), M(-b), ...near(c)],
        steps: ['x = 0 বসালে শুধু ধ্রুবক পদ থাকে', `k ${c < 0 ? '+ ' + -c : '− ' + c} = 0`, `k = ${M(c)}`],
        trick: '0 শূন্য হলে ধ্রুবক পদ = 0।',
      });
    },
  },
  {
    id: 'remlin', lvl: 2, bn: '(ax − b) দিয়ে ভাগ করলে ভাগশেষ',
    gen() {
      let a, b; do { a = ri(2, 3); b = nz(1, 5); } while (gcd(a, Math.abs(b)) !== 1);
      const cs = [ri(1, 4) * a, ri(-9, 9), ri(-9, 9), ri(-9, 9)];
      const ans = evFrac(cs, b, a);
      return mkS({
        en: `Find the remainder when ${P(cs)} is divided by ${lin(a, -b)}.`, bn: `${P(cs)}-কে ${lin(a, -b)} দিয়ে ভাগ করলে ভাগশেষ কত?`,
        ans, wrong: [evFrac(cs, -b, a), evFrac(cs, a, b), M(ev(cs, b)), M(ev(cs, -b)), M(ev(cs, b) + 1), '0', '1', '−1'],
        steps: [`${S([[a, 'x'], [-b, '']])} = 0 → x = ${fr(b, a)}`, `ভাগশেষ = p(${fr(b, a)})`, `প্রতিটা পদে x = ${fr(b, a)} বসিয়ে যোগ করো`, `= ${ans}`],
        trick: '(ax − b) দিয়ে ভাগ করলে x = b/a বসাও, b নয়।',
      });
    },
  },
  {
    id: 'two', lvl: 3, bn: 'দুই অজানা (a, b): দুটো শর্ত থেকে',
    gen() {
      if (Math.random() < 0.5) {
        const [r, s, t] = distinct(3, -5, 5), [, A, B, C] = fromRoots([r, s, t]);
        const ask = pick(['a + b', 'a − b', 'ab']), ans = { 'a + b': A + B, 'a − b': A - B, ab: A * B }[ask];
        return mkS({
          en: `If ${lf(r)} and ${lf(s)} are both factors of x³ + ax² + bx ${C < 0 ? '− ' + -C : '+ ' + C}, find ${ask}.`,
          bn: `${lf(r)} ও ${lf(s)} দুটোই x³ + ax² + bx ${C < 0 ? '− ' + -C : '+ ' + C}-এর উৎপাদক হলে ${ask} কত?`,
          ans: M(ans), wrong: [M(-ans), M({ 'a + b': A - B, 'a − b': A + B, ab: A + B }[ask]), ...near(ans)],
          steps: [`p(${M(r)}) = 0: ${S([[r * r, 'a'], [r, 'b']])} = ${M(-(r ** 3) - C)}`, `p(${M(s)}) = 0: ${S([[s * s, 'a'], [s, 'b']])} = ${M(-(s ** 3) - C)}`, `সমাধান করে a = ${M(A)}, b = ${M(B)}`, `${ask} = ${M(ans)}`],
          trick: 'তৃতীয় শূন্য t = −(ধ্রুবক)/(r·s) বের করে (x − r)(x − s)(x − t) গুণ করলেও a, b আসে।',
        });
      }
      let a, b, t; do { a = nz(1, 9); b = nz(1, 9); t = nz(1, 4); } while (t === -1);
      const R1 = 2 * t * t + a * t + b, R2 = t * t + b * t + a;
      return mkS({
        en: `If 2x² + ax + b leaves remainder ${M(R1)} when divided by ${lf(t)}, and x² + bx + a leaves remainder ${M(R2)} when divided by ${lf(t)}, find a + b.`,
        bn: `2x² + ax + b-কে ${lf(t)} দিয়ে ভাগ করলে ভাগশেষ ${M(R1)}, আর x² + bx + a-কে ${lf(t)} দিয়ে ভাগ করলে ভাগশেষ ${M(R2)}। a + b কত?`,
        ans: M(a + b), wrong: [M(a - b), M(-(a + b)), ...near(a + b)],
        steps: [`p(${M(t)}): ${S([[t, 'a'], [1, 'b']])} = ${M(R1)} − ${2 * t * t} = ${M(R1 - 2 * t * t)}`, `q(${M(t)}): ${S([[1, 'a'], [t, 'b']])} = ${M(R2)} − ${t * t} = ${M(R2 - t * t)}`, `যোগ করে: ${t + 1}(a + b) = ${M(R1 - 2 * t * t + R2 - t * t)}`, `a + b = ${M(a + b)}`],
        trick: 'a + b চাইলে দুটো সমীকরণ যোগ করো — a, b আলাদা বের করার দরকার নেই।',
      });
    },
  },
  {
    id: 'cubefac', lvl: 3, bn: 'ঘন বহুপদীর পূর্ণ উৎপাদক বিশ্লেষণ',
    gen() {
      const rs = distinct(3, -6, 6), cs = fromRoots(rs), key = (a) => [...a].sort((x, y) => x - y).join(',');
      const cands = [...new Set([rs.map((x) => -x), [rs[0], rs[1], -rs[2]], [-rs[0], rs[1], rs[2]], [rs[0], rs[1], rs[2] + 1], [rs[0] - 1, rs[1], rs[2]], [rs[0], rs[1] + 1, rs[2]], [-rs[0], -rs[1], rs[2]], [rs[0] + 2, rs[1], rs[2]], [rs[0], rs[1], rs[2] - 2]].filter((c) => key(c) !== key(rs) && new Set(c).size === 3).map(factStr))];
      while (cands.length < 3) { const c = rs.map((x) => x + ri(-3, 3)); if (key(c) !== key(rs) && new Set(c).size === 3 && !cands.includes(factStr(c))) cands.push(factStr(c)); }
      return mkS({
        en: `Factorise completely: ${P(cs)}.`, bn: `সম্পূর্ণ উৎপাদকে বিশ্লেষণ করো: ${P(cs)}।`,
        ans: factStr(rs), wrong: cands,
        steps: [`ধ্রুবক ${M(cs[3])}-এর উৎপাদক বসিয়ে দেখো: p(${M(rs[0])}) = 0 → ${lf(rs[0])} উৎপাদক`, `ভাগ করে ভাগফল ${P(synth(cs, rs[0]).q)}`, `ভাগফলকে ভাঙো: ${factStr([rs[1], rs[2]])}`, `উত্তর: ${factStr(rs)}`],
        trick: 'শূন্যগুলোর যোগফল = −(x²-এর সহগ), গুণফল = −(ধ্রুবক) — অপশন দ্রুত বাদ দাও।',
      });
    },
  },
  {
    id: 'hl3', lvl: 3, bn: 'HCF × LCM = p(x) × q(x)',
    gen() {
      const [r, s, t] = distinct(3, -7, 7), A = fromRoots([r, s]), ans = P(fromRoots([r, t]));
      const W = [P(fromRoots([s, t])), P(fromRoots([-r, t])), P(fromRoots([r, -t])), P(fromRoots([r, s, t]).slice(1))].filter((w) => w !== ans);
      return mkS({
        en: `The HCF and LCM of two polynomials are ${lf(r)} and ${factStr([r, s, t])} respectively. If one polynomial is ${P(A)}, find the other.`,
        bn: `দুটো বহুপদীর HCF ও LCM যথাক্রমে ${lf(r)} ও ${factStr([r, s, t])}। একটি বহুপদী ${P(A)} হলে অন্যটি কী?`,
        ans, wrong: W,
        steps: ['অন্যটি = (HCF × LCM) ÷ প্রথমটি', `${P(A)} = ${factStr([r, s])}`, `অন্যটি = ${lf(r)} × ${factStr([r, s, t])} ÷ ${factStr([r, s])} = ${factStr([r, t])}`, `= ${ans}`],
        trick: 'অন্য বহুপদীতে HCF থাকবেই, আর LCM-এর যে উৎপাদক প্রথমটায় নেই সেটা থাকবে।',
      });
    },
  },
  {
    id: 'rel3h', lvl: 3, bn: 'ঘন বহুপদী: α² + β² + γ², 1/α + 1/β + 1/γ, AP-তে শূন্য',
    gen() {
      const t = ri(1, 3);
      if (t === 3) {
        const m = nz(1, 6), d = ri(1, 5), rs = [m - d, m, m + d], cs = fromRoots(rs), k = -cs[3];
        return mkS({
          en: `If the zeros of ${P(cs.slice(0, 3).concat([0]))} − k are in A.P., find k.`.replace(' + 0 −', ' −').replace(/x − k/, 'x − k'),
          bn: `${P(cs.slice(0, 3).concat([0]))} − k-এর শূন্যগুলো সমান্তর প্রগতিতে (A.P.) থাকলে k কত?`,
          ans: M(k), wrong: [M(-k), M(cs[2] * m), ...near(k)],
          steps: ['শূন্যগুলো a − d, a, a + d ধরো', `যোগফল 3a = ${M(-cs[1])} → a = ${M(m)}`, `a = ${M(m)} একটি শূন্য: p(${M(m)}) = 0`, `${M(m ** 3)} + (${M(cs[1] * m * m)}) + (${M(cs[2] * m)}) − k = 0 → k = ${M(k)}`],
          trick: 'AP-তে শূন্য ⇒ মাঝের শূন্য = যোগফল/3 = −b/3a; সেটাই বসাও।',
        });
      }
      const rs = distinct(3, -6, 6), cs = fromRoots(rs), [, b, c, d] = cs;
      if (t === 1) {
        const ans = b * b - 2 * c;
        return mkS({
          en: `If α, β, γ are the zeros of ${P(cs)}, find α² + β² + γ².`, bn: `${P(cs)}-এর শূন্য α, β, γ হলে α² + β² + γ² কত?`,
          ans: M(ans), wrong: [M(b * b + 2 * c), M(b * b - c), M(b * b), ...near(ans)],
          steps: ['α² + β² + γ² = (α + β + γ)² − 2(αβ + βγ + γα)', `α + β + γ = ${M(-b)}, αβ + βγ + γα = ${M(c)}`, `= ${b * b} − ${c < 0 ? '(' + M(2 * c) + ')' : 2 * c} = ${M(ans)}`],
          trick: 'বর্গের যোগফল = (যোগফল)² − 2 × (জোড়া-গুণফল)।',
        });
      }
      return mkS({
        en: `If α, β, γ are the zeros of ${P(cs)}, find 1/α + 1/β + 1/γ.`, bn: `${P(cs)}-এর শূন্য α, β, γ হলে 1/α + 1/β + 1/γ কত?`,
        ans: fr(c, -d), wrong: [fr(c, d), fr(-b, -d), fr(-d, c), fr(-b, c || 1), fr(c + 1, -d), fr(c - 1, -d)],
        steps: ['1/α + 1/β + 1/γ = (αβ + βγ + γα)/αβγ', `αβ + βγ + γα = ${M(c)}, αβγ = ${M(-d)}`, `= ${M(c)}/${M(-d)} = ${fr(c, -d)}`],
        trick: 'হর মেলালে লবে জোড়া-গুণফল, হরে তিনটের গুণফল।',
      });
    },
  },
  {
    id: 'quadrem', lvl: 3, bn: 'দ্বিঘাত ভাজক দিয়ে ভাগশেষ (দুটো ভাগশেষ থেকে)',
    gen() {
      const [a, b] = distinct(2, -5, 5), m = nz(1, 9), n = nz(0, 12), r1 = m * a + n, r2 = m * b + n;
      const dv = Math.random() < 0.5 ? factStr([a, b]) : `(${P(fromRoots([a, b]))})`;
      const ans = S([[m, 'x'], [n, '']]);
      return mkS({
        en: `When a polynomial p(x) is divided by ${lf(a)} the remainder is ${M(r1)}, and when divided by ${lf(b)} the remainder is ${M(r2)}. Find the remainder when p(x) is divided by ${dv}.`,
        bn: `একটি বহুপদী p(x)-কে ${lf(a)} দিয়ে ভাগ করলে ভাগশেষ ${M(r1)}, আর ${lf(b)} দিয়ে ভাগ করলে ভাগশেষ ${M(r2)}। p(x)-কে ${dv} দিয়ে ভাগ করলে ভাগশেষ কত?`,
        ans, wrong: [S([[n, 'x'], [m, '']]), S([[-m, 'x'], [n, '']]), S([[m, 'x'], [-n, '']]), S([[m + 1, 'x'], [n - a, '']]), M(r1 + r2)].filter((w) => w !== ans),
        steps: ['দ্বিঘাত দিয়ে ভাগ → ভাগশেষ রৈখিক: mx + n', `p(${M(a)}) = ${M(r1)} → ${S([[a, 'm']])} + n = ${M(r1)}`, `p(${M(b)}) = ${M(r2)} → ${S([[b, 'm']])} + n = ${M(r2)}`, `বিয়োগ: ${M(a - b)}m = ${M(r1 - r2)} → m = ${M(m)}, n = ${M(n)}`, `ভাগশেষ = ${ans}`],
        trick: 'অপশনের রৈখিক রাশিতে x = a ও x = b বসিয়ে দুটো ভাগশেষ মেলে কিনা দেখো।',
      });
    },
  },
  {
    id: 'bigpow', lvl: 3, bn: 'বড় ঘাতের বহুপদী: xⁿ ± c ভাগশেষ',
    gen() {
      const n = ri(11, 99), m = ri(2, 60), c = ri(1, 99), plus = Math.random() < 0.5, a = plus ? -1 : 1;
      const withM = Math.random() < 0.5;
      const val = a ** n + (withM ? a ** m : 0) + c;
      const e = `x${sup(n)}${withM ? ` + x${sup(m)}` : ''} + ${c}`;
      return mkS({
        en: `Find the remainder when ${e} is divided by ${lf(a)}.`, bn: `${e}-কে ${lf(a)} দিয়ে ভাগ করলে ভাগশেষ কত?`,
        ans: M(val), wrong: [M(c), M(c + (withM ? 2 : 1)), M(c - (withM ? 2 : 1)), M(-val), M(val + 1), M(val + 3), M(val - 3)].filter((w) => w !== M(val)),
        steps: [`x = ${M(a)} বসাও`, `(${M(a)})${sup(n)} = ${M(a ** n)}${withM ? `, (${M(a)})${sup(m)} = ${M(a ** m)}` : ''}${a < 0 ? ' (বিজোড় ঘাত → −1, জোড় → 1)' : ''}`, `ভাগশেষ = ${[a ** n, ...(withM ? [a ** m] : []), c].map(M).join(' + ').replace(/\+ −/g, '− ')} = ${M(val)}`],
        trick: 'x + 1 দিয়ে ভাগ → x = −1: ঘাত জোড় না বিজোড় দেখো।',
      });
    },
  },
];

// ---------- round 3: extra PYQ patterns ----------
const SURDS = [2, 3, 5, 6, 7, 10, 11, 13];
types.push(
  {
    id: 'fromz', lvl: 1, bn: 'শূন্য (বা যোগফল-গুণফল) থেকে দ্বিঘাত বহুপদী গঠন',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        const s = nz(1, 15), p = nz(1, 40);
        return mkS({
          en: `Find a quadratic polynomial whose sum of zeros is ${M(s)} and product of zeros is ${M(p)}.`,
          bn: `একটি দ্বিঘাত বহুপদী নির্ণয় করো যার শূন্যদ্বয়ের যোগফল ${M(s)} এবং গুণফল ${M(p)}।`,
          ans: P([1, -s, p]), wrong: [P([1, s, p]), P([1, -p, s]), P([1, -s, -p]), P([1, s, -p])],
          steps: ['শূন্য α, β হলে বহুপদী = x² − (α + β)x + αβ', `α + β = ${M(s)}, αβ = ${M(p)}`, `= x² − (${M(s)})x + (${M(p)})`, `= ${P([1, -s, p])}`],
          trick: 'x² − (যোগফল)x + (গুণফল) — মাঝের চিহ্ন যোগফলের উল্টো।',
        });
      }
      if (t === 2) {
        const a = nz(1, 9), b = pick(SURDS), R = '√' + b;
        return mkS({
          en: `Find the quadratic polynomial whose zeros are ${M(a)} + ${R} and ${M(a)} − ${R}.`,
          bn: `যে দ্বিঘাত বহুপদীর শূন্য ${M(a)} + ${R} ও ${M(a)} − ${R}, সেটি কী?`,
          ans: P([1, -2 * a, a * a - b]), wrong: [P([1, 2 * a, a * a - b]), P([1, -2 * a, a * a + b]), P([1, -a, a * a - b]), P([1, 2 * a, a * a + b])],
          steps: [`যোগফল = (${M(a)} + ${R}) + (${M(a)} − ${R}) = ${M(2 * a)}`, `গুণফল = (${M(a)})² − (${R})² = ${a * a} − ${b} = ${M(a * a - b)}`, `বহুপদী = x² − (${M(2 * a)})x + (${M(a * a - b)})`, `= ${P([1, -2 * a, a * a - b])}`],
          trick: 'করণী জোড়ায় এলে গুণফল (a + √b)(a − √b) = a² − b — মূলদ হয়ে যায়।',
        });
      }
      let d, s, p; do { d = ri(2, 6); s = nz(1, 15); p = nz(1, 15); } while (gcd(gcd(d, Math.abs(s)), Math.abs(p)) !== 1 || (s % d === 0 && p % d === 0));
      return mkS({
        en: `Find a quadratic polynomial (with integer coefficients) whose sum and product of zeros are ${fr(s, d)} and ${fr(p, d)} respectively.`,
        bn: `যে দ্বিঘাত বহুপদীর (পূর্ণসংখ্যা সহগ) শূন্যদ্বয়ের যোগফল ${fr(s, d)} ও গুণফল ${fr(p, d)}, সেটি কী?`,
        ans: P([d, -s, p]), wrong: [P([d, s, p]), P([d, -p, s]), P([d, -s, -p]), P([1, -s, p])],
        steps: [`x² − (${fr(s, d)})x + (${fr(p, d)})`, `ভগ্নাংশ সরাতে ${d} দিয়ে গুণ করো`, `= ${d}x² − (${M(s)})x + (${M(p)})`, `= ${P([d, -s, p])}`],
        trick: 'হর দিয়ে পুরো বহুপদী গুণ করলেও শূন্য বদলায় না।',
      });
    },
  },
  {
    id: 'sumcoef', lvl: 1, bn: 'সহগের যোগফল ও ধ্রুবক পদ (p(1), p(0), p(−1))',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        let a, b, n; do { a = ri(2, 9); b = nz(1, 9); n = ri(2, 7); } while (Math.abs(a + b) > 4 || a + b === 0);
        const ans = (a + b) ** n;
        return mkS({
          en: `Find the sum of all the coefficients in the expansion of (${S([[a, 'x'], [b, '']])})${sup(n)}.`,
          bn: `(${S([[a, 'x'], [b, '']])})${sup(n)}-এর বিস্তারে সব সহগের যোগফল কত?`,
          ans: M(ans), wrong: [M((a + Math.abs(b)) ** n), M(a ** n + b ** n), M(-ans), M(a + b), ...near(ans)],
          steps: ['সহগের যোগফল = p(1) (x = 1 বসালে প্রতিটা পদ শুধু সহগ থাকে)', `p(1) = (${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)})${sup(n)}`, `= (${M(a + b)})${sup(n)}`, `= ${M(ans)}`],
          trick: 'বিস্তার করতে হবে না — x = 1 বসাও।',
        });
      }
      if (t === 2) {
        const rs = distinct(3, -9, 9), cs = fromRoots(rs), ans = cs[3];
        return mkS({
          en: `Find the constant term of the polynomial ${factStr(rs)} when expanded.`,
          bn: `${factStr(rs)} বিস্তার করলে ধ্রুবক পদ কত হবে?`,
          ans: M(ans), wrong: [M(-ans), M(rs.reduce((x, y) => x * y, 1) || 1), M(-rs.reduce((s, r) => s + r, 0)), ...near(ans)],
          steps: ['ধ্রুবক পদ = p(0) (x = 0 বসাও)', `p(0) = ${rs.map((r) => `(${M(-r)})`).join(' × ')}`, `= ${M(ans)}`],
          trick: 'প্রতিটা বন্ধনীর ধ্রুবকগুলো চিহ্নসহ গুণ করো।',
        });
      }
      let a, b, n; do { a = ri(1, 3); b = nz(1, 3); n = ri(3, 6); } while (a + b === 0 || a - b === 0);
      const P1 = (a + b) ** n, Pm = (b - a) ** n, ev2 = (P1 + Pm) / 2, odd = (P1 - Pm) / 2, askEven = Math.random() < 0.5, ans = askEven ? ev2 : odd;
      return mkS({
        en: `In the expansion of (${S([[a, 'x'], [b, '']])})${sup(n)}, find the sum of the coefficients of the ${askEven ? 'even' : 'odd'} powers of x (constant term counts as power 0).`,
        bn: `(${S([[a, 'x'], [b, '']])})${sup(n)}-এর বিস্তারে x-এর ${askEven ? 'জোড়' : 'বিজোড়'} ঘাতের সহগগুলোর যোগফল কত (ধ্রুবক পদ = ঘাত 0)?`,
        ans: M(ans), wrong: [M(askEven ? odd : ev2), M(P1), M(Pm), M(P1 / 2 === Math.trunc(P1 / 2) ? P1 / 2 : P1 + 1), ...near(ans)],
        steps: [`p(1) = (${M(a + b)})${sup(n)} = ${M(P1)} (সব সহগের যোগফল)`, `p(−1) = (${M(b - a)})${sup(n)} = ${M(Pm)} (জোড় − বিজোড়)`, `${askEven ? 'জোড়' : 'বিজোড়'} ঘাতের যোগফল = [p(1) ${askEven ? '+' : '−'} p(−1)]/2`, `= (${M(P1)} ${askEven ? '+' : '−'} (${M(Pm)}))/2 = ${M(ans)}`],
        trick: 'জোড় = [p(1) + p(−1)]/2, বিজোড় = [p(1) − p(−1)]/2।',
      });
    },
  },
  {
    id: 'remsame', lvl: 2, bn: 'একই ভাগশেষ দেওয়া থাকলে k বা a নির্ণয়',
    gen() {
      if (Math.random() < 0.5) {
        let r, a, B, C, C2; do { r = nz(1, 4); a = nz(1, 6); B = nz(1, 6); C = nz(1, 15); C2 = a * (r ** 3 + r) - r ** 3 + B * r * r + C; } while (r ** 3 + r === 0 || Math.abs(C2) > 200 || !C2);
        const sg = (n) => (n < 0 ? '− ' : '+ ') + Math.abs(n), p = `ax³ ${B < 0 ? '−' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}x² ${sg(C)}`;
        const dv = lf(r), R1 = a * r ** 3 + B * r * r + C;
        return mkS({
          en: `The polynomials ${p} and x³ − ax ${C2 < 0 ? '− ' + -C2 : '+ ' + C2} leave the same remainder when divided by ${dv}. Find a.`,
          bn: `${p} ও x³ − ax ${C2 < 0 ? '− ' + -C2 : '+ ' + C2} বহুপদী দুটিকে ${dv} দিয়ে ভাগ করলে একই ভাগশেষ থাকে। a কত?`,
          ans: M(a), wrong: [M(-a), M(a + 1), M(a - 1), M(2 * a), ...near(a)],
          steps: [`ভাগশেষ সমান → দুটোতেই x = ${M(r)} বসিয়ে সমান করো`, `প্রথমটি: p(${M(r)}) = a(${M(r)})³ + (${M(B)})(${M(r)})² + (${M(C)}) = ${S([[r ** 3, 'a'], [B * r * r + C, '']])}`, `দ্বিতীয়টি: q(${M(r)}) = (${M(r)})³ − a(${M(r)}) + (${M(C2)}) = ${S([[-r, 'a'], [r ** 3 + C2, '']])}`, `সমান করে: ${S([[r ** 3 + r, 'a']])} = ${M(r ** 3 + C2 - B * r * r - C)} → a = ${M(a)}`],
          trick: 'বসানোর পর a-এর পদগুলো এক দিকে আনো — উত্তর বসিয়ে যাচাই: দুটো ভাগশেষই ' + M(R1) + '।',
        });
      }
      let r, s, c; do { r = ri(-9, 9); s = ri(-9, 9); c = nz(1, 20); } while (r === s || r + s === 0);
      const k = -(r + s);
      return mkS({
        en: `The polynomial x² + kx ${c < 0 ? '− ' + -c : '+ ' + c} leaves the same remainder when divided by ${lf(r)} and by ${lf(s)}. Find k.`,
        bn: `x² + kx ${c < 0 ? '− ' + -c : '+ ' + c}-কে ${lf(r)} ও ${lf(s)} দিয়ে ভাগ করলে একই ভাগশেষ থাকে। k কত?`,
        ans: M(k), wrong: [M(-k), M(r * s), M(r - s), M(s - r), ...near(k)],
        steps: [`p(${M(r)}) = p(${M(s)})`, `${r * r} + ${M(r)}k = ${s * s} + ${M(s)}k`, `(${M(r - s)})k = ${M(s * s - r * r)}`, `k = ${M(k)}`],
        trick: 'x² + kx + c-এ p(r) = p(s) হলে k = −(r + s) — c লাগেই না।',
      });
    },
  },
);

const FIG_PAR = `<svg viewBox="0 0 400 180" role="img" aria-label="বহুপদীর লেখচিত্র x-অক্ষকে যেখানে ছেদ করে সেগুলোই শূন্য"><g stroke="currentColor" stroke-width="1.5"><path d="M20 120H380M200 170V10"/></g><path d="M60 20Q200 260 340 20" fill="none" stroke="var(--c)" stroke-width="2.5"/><g fill="var(--c)"><circle cx="112" cy="120" r="5"/><circle cx="288" cy="120" r="5"/></g><g fill="currentColor" font-size="13"><text x="92" y="140">x = α</text><text x="270" y="140">x = β</text><text x="215" y="30">y = p(x)</text><text x="225" y="165">ছেদবিন্দু = zeros</text></g></svg>`;

const lessons = [
  {
    t: 'বহুপদী কী: পদ, সহগ, মাত্রা', lvl: 1, drill: ['deg', 'val', 'sumcoef'],
    points: [
      'বহুপদী (polynomial): চলকের অঋণাত্মক পূর্ণসংখ্যা ঘাতের পদের যোগফল, যেমন 3x³ − 2x + 5।',
      '√x, 1/x, x^(1/2) থাকলে সেটা বহুপদী নয়।',
      'Degree = সর্বোচ্চ ঘাত। Degree 1 → linear, 2 → quadratic, 3 → cubic।',
      'অশূন্য ধ্রুবকের degree 0; গুণ করলে degree যোগ হয়।',
      'p(a) মানে x-এর জায়গায় a বসিয়ে মান — এটাই সব উপপাদ্যের ভিত্তি।',
    ],
    formula: ['deg(p × q) = deg(p) + deg(q)', 'p(x) = aₙxⁿ + … + a₁x + a₀ (aₙ ≠ 0)'],
    exs: [
      { q: '4x² − 7x⁵ + 3-এর degree কত?', steps: ['ঘাতগুলো 2, 5, 0', 'সর্বোচ্চ 5', 'degree = 5'] },
      { q: 'p(x) = 2x³ − 3x + 4 হলে p(−2) কত?', steps: ['2(−8) − 3(−2) + 4', '= −16 + 6 + 4', '= −6'] },
    ],
  },
  {
    t: 'বহুপদীর শূন্য (zeros)', lvl: 1, drill: ['zero', 'fromz', 'recz'],
    points: [
      'p(a) = 0 হলে a হলো p(x)-এর শূন্য (zero/root)।',
      'লেখচিত্রে y = p(x) যেখানে x-অক্ষ ছেদ করে, সেই x-গুলোই শূন্য।',
      'Degree n বহুপদীর সর্বোচ্চ n টা বাস্তব শূন্য থাকে।',
      'ax + b-এর শূন্য = −b/a। উৎপাদকের গুণফল আকারে থাকলে প্রতিটা উৎপাদক = 0 বসাও।',
    ],
    fig: FIG_PAR,
    formula: ['Zero of ax + b = −b/a', 'p(a) = 0 ⇔ (x − a) is a factor'],
    exs: [
      { q: '3x − 5-এর শূন্য কত?', steps: ['3x − 5 = 0', 'x = 5/3'] },
      { q: '(2x + 3)(x − 4)-এর শূন্যগুলো?', steps: ['2x + 3 = 0 → x = −3/2', 'x − 4 = 0 → x = 4'] },
    ],
  },
  {
    t: 'ভাগশেষ উপপাদ্য (remainder theorem)', lvl: 1, drill: ['rem', 'remlin', 'bigpow', 'remk'],
    points: [
      'p(x)-কে (x − a) দিয়ে ভাগ করলে ভাগশেষ = p(a) — লম্বা ভাগ করতে হয় না।',
      '(x + a) দিয়ে ভাগ → p(−a); (ax − b) দিয়ে ভাগ → p(b/a)।',
      'xⁿ ধরনের বড় ঘাতে: (x + 1) দিয়ে ভাগ → x = −1, জোড় ঘাত 1, বিজোড় ঘাত −1।',
      'ভাগশেষ দেওয়া থাকলে p(a) = ভাগশেষ লিখে অজানা k বের করো।',
    ],
    formula: ['p(x) ÷ (x − a) ⇒ R = p(a)', 'p(x) ÷ (ax − b) ⇒ R = p(b/a)'],
    exs: [
      { q: 'x³ − 3x² + 4x − 5-কে (x − 2) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['p(2) = 8 − 12 + 8 − 5', '= −1'] },
      { q: 'x⁵¹ + 51-কে (x + 1) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['x = −1 বসাও', '(−1)⁵¹ + 51 = −1 + 51', '= 50'] },
      { q: '2x³ + x² − 3x + 1-কে (2x − 1) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['x = 1/2 বসাও', '2/8 + 1/4 − 3/2 + 1', '= 1/4 + 1/4 − 3/2 + 1 = 0'] },
    ],
  },
  {
    t: 'উৎপাদক উপপাদ্য ও k নির্ণয়', lvl: 2, drill: ['fac', 'findk', 'remsame'],
    points: [
      'Factor theorem: p(a) = 0 ⇔ (x − a) হলো p(x)-এর উৎপাদক।',
      'k বের করার ধাপ: উৎপাদক = 0 থেকে x-এর মান → p(x)-এ বসাও → = 0 লিখে k।',
      'দুটো উৎপাদক দিলে দুটো সমীকরণ → দুই অজানা (a, b) সমাধান।',
      'দুটো ভাগশেষের শর্ত থেকে a + b চাইলে সমীকরণ দুটো যোগ করাই প্রায়ই দ্রুত।',
      'পূর্ণসংখ্যা শূন্য খুঁজতে ধ্রুবক পদের উৎপাদক (±1, ±2, …) বসাও (rational root test)।',
    ],
    formula: ['(x − a) | p(x) ⇔ p(a) = 0'],
    exs: [
      { q: '(x − 2) যদি x³ − 4x² + kx − 6-এর উৎপাদক হয়, k কত?', steps: ['p(2) = 8 − 16 + 2k − 6 = 0', '2k − 14 = 0', 'k = 7'] },
      { q: '(x − 1) ও (x + 2) দুটোই x³ + ax² + bx − 6-এর উৎপাদক। a, b?', steps: ['p(1) = 1 + a + b − 6 = 0 → a + b = 5', 'p(−2) = −8 + 4a − 2b − 6 = 0 → 2a − b = 7', 'যোগ: 3a = 12 → a = 4, b = 1'] },
    ],
  },
  {
    t: 'উৎপাদকে বিশ্লেষণের পদ্ধতি', lvl: 2, drill: ['split', 'cubesum', 'abc3', 'cubefac'],
    points: [
      'মধ্যপদ বিশ্লেষণ: ax² + bx + c-তে a × c-কে এমন দুই ভাগে ভাঙো যাদের যোগফল b।',
      'সূত্র দিয়ে: a² − b², a³ + b³, a³ − b³, a³ + b³ + c³ − 3abc।',
      'Grouping: x³ + 2x² + 3x + 6 = x²(x + 2) + 3(x + 2) = (x + 2)(x² + 3)।',
      'ঘন বহুপদী: factor theorem দিয়ে একটা শূন্য খোঁজো, synthetic division করে দ্বিঘাতে নামাও, তারপর split।',
      'a³ + b³-এর দ্বিতীয় বন্ধনী (a² − ab + b²) আর ভাঙে না (বাস্তব সংখ্যায়)।',
    ],
    formula: ['a³ + b³ = (a + b)(a² − ab + b²)', 'a³ − b³ = (a − b)(a² + ab + b²)', 'a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)', 'ax² + bx + c: split b = p + q where pq = ac'],
    exs: [
      { q: '6x² − 5x − 6 উৎপাদকে ভাঙো।', steps: ['a × c = −36; যোগফল −5: −9 ও 4', '6x² − 9x + 4x − 6', '= 3x(2x − 3) + 2(2x − 3)', '= (2x − 3)(3x + 2)'] },
      { q: '27x³ − 8 উৎপাদকে ভাঙো।', steps: ['= (3x)³ − 2³', '= (3x − 2)(9x² + 6x + 4)'] },
      { q: 'x³ − 6x² + 11x − 6 সম্পূর্ণ উৎপাদকে ভাঙো।', steps: ['p(1) = 1 − 6 + 11 − 6 = 0 → (x − 1)', 'ভাগফল x² − 5x + 6', '= (x − 2)(x − 3)', 'উত্তর: (x − 1)(x − 2)(x − 3)'] },
    ],
  },
  {
    t: 'ভাগ প্রক্রিয়া ও synthetic division', lvl: 2, drill: ['div', 'remlin'],
    points: [
      'Division algorithm: p(x) = g(x) × q(x) + r(x), যেখানে deg r < deg g।',
      '(x − a) দিয়ে ভাগে synthetic division: সহগগুলো লেখো, প্রথমটা নামাও, a দিয়ে গুণ করে পরেরটার সাথে যোগ — শেষ সংখ্যাটা ভাগশেষ।',
      'কোনো ঘাত না থাকলে সেই জায়গায় 0 সহগ লিখতে ভুলো না।',
      '"কত বিয়োগ করলে বিভাজ্য" → ভাগশেষ; "কত যোগ করলে" → −ভাগশেষ।',
    ],
    formula: ['p(x) = g(x)·q(x) + r(x),  deg r < deg g'],
    exs: [
      { q: '2x³ − 3x² + 4x − 7 ÷ (x − 2): ভাগফল ও ভাগশেষ?', steps: ['সহগ: 2, −3, 4, −7; a = 2', 'নামাও 2; 2×2 − 3 = 1; 1×2 + 4 = 6; 6×2 − 7 = 5', 'ভাগফল 2x² + x + 6, ভাগশেষ 5', 'যাচাই: (x − 2)(2x² + x + 6) + 5 = 2x³ − 3x² + 4x − 7 ✓'] },
    ],
  },
  {
    t: 'বহুপদীর HCF ও LCM', lvl: 2, drill: ['hcf', 'lcm', 'hl3'],
    points: [
      'আগে প্রতিটা বহুপদীকে উৎপাদকে ভাঙো।',
      'HCF = সাধারণ উৎপাদকগুলো, প্রত্যেকটার সর্বনিম্ন ঘাতে।',
      'LCM = সব উৎপাদক, প্রত্যেকটার সর্বোচ্চ ঘাতে।',
      'HCF × LCM = p(x) × q(x) (ধ্রুবক গুণক বাদে) — একটা বহুপদী অজানা হলে এখান থেকে।',
    ],
    formula: ['HCF × LCM = p(x) × q(x)', 'HCF: min power, LCM: max power'],
    exs: [
      { q: 'x² − 5x + 6 ও x² − 4-এর HCF ও LCM?', steps: ['x² − 5x + 6 = (x − 2)(x − 3)', 'x² − 4 = (x − 2)(x + 2)', 'HCF = (x − 2)', 'LCM = (x − 2)(x − 3)(x + 2)'] },
      { q: '(x − 1)²(x + 2)³ ও (x − 1)³(x + 2)(x − 3)-এর HCF?', steps: ['(x − 1): min(2, 3) = 2', '(x + 2): min(3, 1) = 1', 'HCF = (x − 1)²(x + 2)'] },
    ],
  },
  {
    t: 'শূন্য ও সহগের সম্পর্ক (দ্বিঘাত ও ঘন)', lvl: 2, drill: ['rel3', 'rel3h', 'recz', 'fromz'],
    points: [
      'ax² + bx + c: α + β = −b/a, αβ = c/a।',
      'ax³ + bx² + cx + d: α + β + γ = −b/a, αβ + βγ + γα = c/a, αβγ = −d/a।',
      'Reciprocal শূন্য (α, 1/α) → c = a; সমান মানে বিপরীত চিহ্ন (α, −α) → b = 0; একটা শূন্য 0 → c (বা d) = 0।',
      'শূন্য AP-তে থাকলে a − d, a, a + d ধরো; মাঝেরটা = −b/3a।',
      'α² + β² + γ² = (Σα)² − 2Σαβ; 1/α + 1/β + 1/γ = Σαβ/αβγ।',
    ],
    formula: ['α + β + γ = −b/a', 'αβ + βγ + γα = c/a', 'αβγ = −d/a', 'α² + β² + γ² = (α + β + γ)² − 2(αβ + βγ + γα)'],
    exs: [
      { q: '2x³ − 5x² − 14x + 8-এর শূন্য α, β, γ হলে α + β + γ ও αβγ?', steps: ['α + β + γ = −(−5)/2 = 5/2', 'αβγ = −8/2 = −4'] },
      { q: 'x³ − 12x² + 39x − k-এর শূন্য AP-তে হলে k কত?', steps: ['3a = 12 → মাঝের শূন্য a = 4', 'p(4) = 64 − 192 + 156 − k = 0', 'k = 28'] },
    ],
  },
  {
    t: 'কঠিন PYQ ধরন: দ্বিঘাত ভাজক ও দুই অজানা', lvl: 3, drill: ['two', 'quadrem', 'remsame', 'cubefac'],
    points: [
      'p(x)-কে (x − a)(x − b) দিয়ে ভাগ করলে ভাগশেষ রৈখিক: mx + n।',
      'p(a) = ma + n, p(b) = mb + n — দুটো সমীকরণ থেকে m, n।',
      'ছদ্মবেশ: ভাজক x² − 3x + 2 দিলে আগে (x − 1)(x − 2) ভাঙো।',
      'MCQ-তে অপশনের mx + n-এ x = a, b বসিয়ে মিলিয়ে নেওয়া দ্রুততম।',
    ],
    formula: ['R(x) = mx + n, m = (p(a) − p(b))/(a − b), n = p(a) − ma'],
    exs: [
      { q: 'p(x)-কে (x − 1) দিয়ে ভাগ করলে ভাগশেষ 5, (x − 3) দিয়ে ভাগ করলে 11। (x − 1)(x − 3) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['ভাগশেষ = mx + n', 'm + n = 5, 3m + n = 11', 'বিয়োগ: 2m = 6 → m = 3, n = 2', 'ভাগশেষ = 3x + 2'] },
      { q: '2x² + ax + b-কে (x − 3) দিয়ে ভাগ করলে ভাগশেষ 31, x² + bx + a-কে (x − 3) দিয়ে ভাগ করলে 24। a + b?', steps: ['18 + 3a + b = 31 → 3a + b = 13', '9 + 3b + a = 24 → a + 3b = 15', 'যোগ: 4(a + b) = 28', 'a + b = 7'] },
    ],
  },
];

const parse = (s) => String(s).split(/[,\s]+/).filter(Boolean).map((x) => Number(x.replace('−', '-')));

const calcs = [
  {
    id: 'remth', name: 'ভাগশেষ: p(x) ÷ (x − a)', fields: [{ k: 'c', l: 'সহগগুলো (উচ্চ ঘাত থেকে, কমা দিয়ে)', d: '1, -3, 4, -5', text: true }, { k: 'a', l: 'a (ভাজক x − a)', d: 2 }],
    run: ({ c, a }) => {
      const cs = parse(c);
      if (!cs.length || cs.some((x) => !isFinite(x))) return null;
      const { q, r } = synth(cs, a);
      return { ans: `ভাগশেষ = ${f(r)}${r === 0 ? ' — (x − a) একটি উৎপাদক' : ''}`, steps: [`p(x) = ${P(cs)}`, `p(${f(a)}) = ${f(r)}`, `ভাগফল = ${q.length ? P(q) : '0'}`] };
    },
  },
  {
    id: 'synth', name: 'Synthetic division (ধাপে ধাপে)', fields: [{ k: 'c', l: 'সহগগুলো (কমা দিয়ে)', d: '2, -3, 4, -7', text: true }, { k: 'a', l: 'a (ভাজক x − a)', d: 2 }],
    run: ({ c, a }) => {
      const cs = parse(c);
      if (cs.length < 2 || cs.some((x) => !isFinite(x))) return null;
      const steps = [`সহগ: ${cs.map(f).join(', ')}`, `নামাও ${f(cs[0])}`];
      let acc = cs[0];
      const q = [acc];
      for (let i = 1; i < cs.length; i++) { const nxt = acc * a + cs[i]; steps.push(`${f(acc)} × ${f(a)} + ${f(cs[i])} = ${f(nxt)}`); acc = nxt; q.push(acc); }
      const r = q.pop();
      return { ans: `ভাগফল = ${P(q)}, ভাগশেষ = ${f(r)}`, steps };
    },
  },
  {
    id: 'cubic', name: 'ঘন বহুপদী ax³ + bx² + cx + d: শূন্যের সম্পর্ক', fields: [{ k: 'a', l: 'a', d: 1 }, { k: 'b', l: 'b', d: -6 }, { k: 'c', l: 'c', d: 11 }, { k: 'd', l: 'd', d: -6 }],
    run: ({ a, b, c, d }) => {
      if (!a) return null;
      const s = -b / a, q = c / a, p = -d / a, sq = s * s - 2 * q;
      const roots = [];
      for (let x = -50; x <= 50; x++) if (a * x ** 3 + b * x * x + c * x + d === 0) roots.push(x);
      return { ans: `α + β + γ = ${f(s)}, αβ + βγ + γα = ${f(q)}, αβγ = ${f(p)}`, steps: [`α + β + γ = −b/a = ${f(s)}`, `αβ + βγ + γα = c/a = ${f(q)}`, `αβγ = −d/a = ${f(p)}`, `α² + β² + γ² = ${f(s * s)} − ${f(2 * q)} = ${f(sq)}`, roots.length ? `পূর্ণসংখ্যা শূন্য: ${roots.join(', ')}` : '−50 থেকে 50-এর মধ্যে কোনো পূর্ণসংখ্যা শূন্য নেই'] };
    },
  },
  {
    id: 'split', name: 'ax² + bx + c-এর মধ্যপদ বিশ্লেষণ', fields: [{ k: 'a', l: 'a', d: 6 }, { k: 'b', l: 'b', d: -5 }, { k: 'c', l: 'c', d: -6 }],
    run: ({ a, b, c }) => {
      if (!a || ![a, b, c].every(Number.isInteger)) return null;
      const ac = a * c;
      for (let p = -Math.abs(ac) - 1; p <= Math.abs(ac) + 1; p++) {
        const q = b - p;
        if (p * q === ac) return { ans: `${f(b)} = ${f(p)} + ${f(q)} (গুণফল ${f(ac)})`, steps: [`a × c = ${f(ac)}`, `যোগফল ${f(b)}, গুণফল ${f(ac)}: ${f(p)} ও ${f(q)}`, `${P([a, b, c])} = ${S([[a, 'x²'], [p, 'x'], [q, 'x'], [c, '']])}`, 'এখন জোড়ায় জোড়ায় সাধারণ উৎপাদক বের করো'] };
      }
      return { ans: 'পূর্ণসংখ্যায় split হয় না', steps: [`a × c = ${f(ac)}`, `b² − 4ac = ${f(b * b - 4 * ac)} পূর্ণবর্গ নয়`, 'দ্বিঘাত সূত্র ব্যবহার করো'] };
    },
  },
];

const notes = {
  concept: [
    'বহুপদী (polynomial) = x-এর অ-ঋণাত্মক পূর্ণসংখ্যা ঘাতের পদের যোগফল; সর্বোচ্চ ঘাত = degree।',
    'p(a) মানে x-এর জায়গায় a বসানো — এই একটা কাজ দিয়েই অধ্যায়ের প্রায় সব প্রশ্ন হয়।',
    'Remainder theorem: p(x)-কে (x − a) দিয়ে ভাগ করলে ভাগশেষ = p(a)। Factor theorem: p(a) = 0 ⇔ (x − a) উৎপাদক।',
    'ভাজকের শূন্য বসাও: (x + 3) → x = −3, (2x − 1) → x = 1/2।',
    'শূন্য (zero) মানে যেখানে p(x) = 0 — লেখচিত্র x-অক্ষকে যেখানে ছেদ করে।',
    'দ্বিঘাত ax² + bx + c: α + β = −b/a, αβ = c/a। ঘন ax³ + bx² + cx + d: যোগফল −b/a, জোড়া-গুণফল c/a, গুণফল −d/a।',
    'Dividend = Divisor × Quotient + Remainder; ভাজক n-ঘাতের হলে ভাগশেষের ঘাত < n।',
    'উৎপাদকে ভাঙার চার অস্ত্র: সাধারণ উৎপাদক, grouping, middle-term split, অভেদ (a² − b², a³ ± b³, a³ + b³ + c³ − 3abc)।',
    'HCF = সাধারণ উৎপাদক সর্বনিম্ন ঘাতে, LCM = সব উৎপাদক সর্বোচ্চ ঘাতে; HCF × LCM = p × q।',
    'p(1) = সব সহগের যোগফল, p(0) = ধ্রুবক পদ — বিস্তার না করেই উত্তর।',
  ],
  patterns: [
    { name: 'গুণফল/যোগফলের degree', identify: 'দেখলেই বুঝবে: "degree of (…)(…)" বা দুটো বহুপদীর বিয়োগ।', method: ['গুণফলে degree যোগ হয়', 'যোগ/বিয়োগে সর্বোচ্চ পদ কেটে গেলে degree কমে — বিস্তার করে দেখো'], trap: 'সর্বোচ্চ পদ কাটাকাটি হয়ে যাওয়া খেয়াল না করা।', ex: { q: '(x³ + 2)(x⁴ − 1) − x⁷-এর degree কত?', steps: ['বিস্তার: x⁷ + 2x⁴ − x³ − 2 − x⁷', '= 2x⁴ − x³ − 2', 'degree = 4'] }, types: ['deg'] },
    { name: 'p(a)-এর মান', identify: 'দেখলেই বুঝবে: "find p(−1)", "value of the polynomial at"।', method: ['x = a বসাও', 'ঘাতের চিহ্ন সাবধানে (ঋণাত্মকের বিজোড় ঘাত ঋণাত্মক)'], ex: { q: 'p(x) = x³ − 2x² + 3 হলে p(−1) কত?', steps: ['(−1)³ − 2(−1)² + 3', '= −1 − 2 + 3', '= 0'] }, types: ['val'] },
    { name: 'রৈখিক বহুপদীর শূন্য', identify: 'দেখলেই বুঝবে: ax + b-এর zero।', method: ['ax + b = 0', 'x = −b/a'], ex: { q: '4x + 6-এর শূন্য কত?', steps: ['4x + 6 = 0', '4x = −6', 'x = −3/2'] }, types: ['zero'] },
    { name: 'ভাগশেষ: (x − a) দিয়ে', identify: 'দেখলেই বুঝবে: "remainder when … is divided by (x − 2)"।', method: ['ভাজক = 0 থেকে x = a', 'p(a) গোনো'], trap: '(x + 2) দিয়ে ভাগে x = 2 বসানো (হবে −2)।', ex: { q: 'x³ + 2x² − 5x + 1-কে (x − 2) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['p(2) = 8 + 8 − 10 + 1', '= 7', 'ভাগশেষ 7'] }, types: ['rem'] },
    { name: 'ভাগশেষ: (ax − b) দিয়ে', identify: 'দেখলেই বুঝবে: ভাজক 2x − 1, 3x + 2 ধরনের।', method: ['x = b/a বসাও', 'ভগ্নাংশ সাবধানে যোগ করো'], ex: { q: '4x³ − 2x + 3-কে (2x − 1) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['x = 1/2', '4/8 − 1 + 3', '= 5/2'] }, types: ['remlin'] },
    { name: 'বড় ঘাত: x¹⁰⁰ ± …', identify: 'দেখলেই বুঝবে: বিশাল ঘাত, ভাজক (x ± 1)।', method: ['x = 1 হলে সব ঘাত 1', 'x = −1 হলে জোড় ঘাত 1, বিজোড় −1'], ex: { q: 'x¹⁰⁰ + 2x⁵¹ + 3-কে (x + 1) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['x = −1', '1 + 2(−1) + 3', '= 2'] }, types: ['bigpow'] },
    { name: 'কোনটি উৎপাদক (অপশন থেকে)', identify: 'দেখলেই বুঝবে: "which of the following is a factor"।', method: ['প্রতিটা অপশনের শূন্য বসাও', 'যেখানে p = 0 সেটাই উৎপাদক', 'ধ্রুবক পদের উৎপাদক দিয়ে শুরু করো'], ex: { q: 'x³ − 7x + 6-এর একটি উৎপাদক কোনটি: (x − 1), (x + 1)?', steps: ['p(1) = 1 − 7 + 6 = 0', 'p(−1) = −1 + 7 + 6 = 12', '(x − 1) উৎপাদক'] }, types: ['fac'] },
    { name: 'উৎপাদক দেওয়া → k', identify: 'দেখলেই বুঝবে: "(x + 2) is a factor of … + kx² …, find k"।', method: ['ভাজকের শূন্য বসাও', 'ফল = 0 ধরে k সমাধান'], ex: { q: '(x + 2) যদি x³ + kx² − 4x − 8-এর উৎপাদক হয়, k কত?', steps: ['p(−2) = −8 + 4k + 8 − 8 = 0', '4k = 8', 'k = 2'] }, types: ['findk'] },
    { name: 'ভাগশেষ দেওয়া → k', identify: 'দেখলেই বুঝবে: "remainder is 7, find k"।', method: ['p(a) = দেওয়া ভাগশেষ (0 নয়)', 'k সমাধান'], ex: { q: 'x³ + kx − 5-কে (x − 2) দিয়ে ভাগ করলে ভাগশেষ 7। k কত?', steps: ['p(2) = 8 + 2k − 5 = 7', '2k = 4', 'k = 2'] }, types: ['remk'] },
    { name: 'দুটো উৎপাদক → a ও b', identify: 'দেখলেই বুঝবে: দুটো উৎপাদক দেওয়া, দুই অজানা a, b।', method: ['দুটো শূন্য বসিয়ে দুটো সমীকরণ', 'রৈখিক জোড়া সমাধান', 'প্রশ্নের রাশি (a + b, ab) গোনো'], ex: { q: '(x − 1) ও (x − 2) দুটোই x³ + ax² + bx + 4-এর উৎপাদক। a ও b?', steps: ['p(1): a + b = −5', 'p(2): 4a + 2b = −12 → 2a + b = −6', 'a = −1, b = −4'] }, types: ['two'] },
    { name: 'দুই বহুপদী/দুই ভাজকে একই ভাগশেষ', identify: 'দেখলেই বুঝবে: "leave the same remainder"।', method: ['দুটো ভাগশেষ লেখো', 'সমান করে অজানা সমাধান'], shortcut: 'x² + kx + c, (x − r) ও (x − s)-এ একই ভাগশেষ ⇒ k = −(r + s)', ex: { q: 'x² + kx + 7-কে (x − 2) ও (x − 5) দিয়ে ভাগ করলে একই ভাগশেষ। k কত?', steps: ['4 + 2k + 7 = 25 + 5k + 7', '−3k = 21', 'k = −7'] }, types: ['remsame'] },
    { name: 'দ্বিঘাত ভাজকে ভাগশেষ (দুটো ভাগশেষ থেকে)', identify: 'দেখলেই বুঝবে: (x − a) ও (x − b) দিয়ে ভাগশেষ দেওয়া, (x − a)(x − b) দিয়ে ভাগশেষ চাওয়া।', method: ['ভাগশেষ = mx + n ধরো', 'am + n = R₁, bm + n = R₂', 'm, n সমাধান'], ex: { q: '(x − 1) দিয়ে ভাগশেষ 3, (x − 3) দিয়ে 7। (x − 1)(x − 3) দিয়ে ভাগশেষ?', steps: ['m + n = 3, 3m + n = 7', '2m = 4 → m = 2, n = 1', 'ভাগশেষ = 2x + 1'] }, types: ['quadrem'] },
    { name: 'x² − 1 দিয়ে ভাগ: x² = 1 বসাও', identify: 'দেখলেই বুঝবে: ভাজক x² − 1 বা x² + 1, ভাজ্য বড় ঘাতের।', method: ['x² − 1 = 0 → x² = 1 বসিয়ে ঘাত কমাও', 'রৈখিক রাশি পর্যন্ত নামাও'], ex: { q: 'x⁵ + x³ + 1-কে (x² − 1) দিয়ে ভাগ করলে ভাগশেষ?', steps: ['x⁵ = x(x²)² → x, x³ = x · x² → x', 'ভাগশেষ = x + x + 1', '= 2x + 1'] }, types: ['quadrem'] },
    { name: 'মধ্যপদ বিশ্লেষণ', identify: 'দেখলেই বুঝবে: ax² + bx + c উৎপাদকে ভাঙতে বলা।', method: ['a × c বের করো', 'গুণফল ac, যোগফল b এমন দুটো সংখ্যা', 'মাঝের পদ ভাঙো, জোড়ায় সাধারণ নাও'], ex: { q: '3x² − 10x + 8 উৎপাদকে ভাঙো।', steps: ['ac = 24; −6 ও −4', '3x² − 6x − 4x + 8 = 3x(x − 2) − 4(x − 2)', '= (3x − 4)(x − 2)'] }, types: ['split'] },
    { name: 'a³ ± b³ উৎপাদক', identify: 'দেখলেই বুঝবে: দুটো পূর্ণ ঘনের যোগ/বিয়োগ (8x³ + 27)।', method: ['ঘনমূল a ও b চেনো', 'a³ + b³ = (a + b)(a² − ab + b²)', 'a³ − b³ = (a − b)(a² + ab + b²)'], ex: { q: '8x³ + 27 উৎপাদকে ভাঙো।', steps: ['= (2x)³ + 3³', '= (2x + 3)((2x)² − 2x · 3 + 3²)', '= (2x + 3)(4x² − 6x + 9)'] }, types: ['cubesum'] },
    { name: 'a³ + b³ + c³ − 3abc উৎপাদক', identify: 'দেখলেই বুঝবে: তিনটে ঘন আর একটা xyz পদ।', method: ['ঘনমূলগুলো a, b, c লেখো', '−3abc মেলে কিনা দেখো', 'উৎপাদক (a + b + c)'], ex: { q: '8x³ + y³ + 27z³ − 18xyz-এর একটি উৎপাদক?', steps: ['ঘনমূল 2x, y, 3z', '3 × 2x × y × 3z = 18xyz ✓', 'উৎপাদক (2x + y + 3z)'] }, types: ['abc3'] },
    { name: 'ঘন বহুপদী সম্পূর্ণ ভাঙা', identify: 'দেখলেই বুঝবে: x³ + … কে "completely factorise"।', method: ['ধ্রুবকের উৎপাদক বসিয়ে একটা শূন্য খোঁজো', 'synthetic division-এ ভাগফল', 'ভাগফল দ্বিঘাতকে ভাঙো'], ex: { q: 'x³ − 2x² − 5x + 6 উৎপাদকে ভাঙো।', steps: ['p(1) = 0 → (x − 1)', 'ভাগফল x² − x − 6', '= (x − 1)(x − 3)(x + 2)'] }, types: ['cubefac'] },
    { name: 'Grouping দিয়ে ভাঙা', identify: 'দেখলেই বুঝবে: চার পদ, প্রথম দুটো ও শেষ দুটোর অনুপাত একই (x³ + 3x² − 4x − 12)।', method: ['প্রথম জোড়া থেকে x², দ্বিতীয় জোড়া থেকে সংখ্যা বের করো', 'সাধারণ বন্ধনী নাও', 'a² − b² থাকলে আরও ভাঙো'], ex: { q: 'x³ + 3x² − 4x − 12 উৎপাদকে ভাঙো।', steps: ['x²(x + 3) − 4(x + 3)', '= (x + 3)(x² − 4)', '= (x + 3)(x − 2)(x + 2)'] }, types: ['cubefac'] },
    { name: 'কত বিয়োগ/যোগ করলে বিভাজ্য', identify: 'দেখলেই বুঝবে: "what must be subtracted / added so that it is exactly divisible"।', method: ['ভাগশেষ R = p(a) বের করো', 'বিয়োগ করতে হবে R; যোগ করতে হবে −R'], trap: 'যোগের প্রশ্নে চিহ্ন উল্টাতে ভোলা।', ex: { q: 'x² + 5x + 1-এর সাথে কত যোগ করলে (x + 2) দিয়ে বিভাজ্য হবে?', steps: ['p(−2) = 4 − 10 + 1 = −5', 'ভাগশেষ −5 শূন্য করতে +5 লাগবে', 'যোগ করতে হবে 5'] }, types: ['div'] },
    { name: 'Synthetic division: ভাগফল', identify: 'দেখলেই বুঝবে: (x − a) দিয়ে ভাগ করে quotient চাওয়া।', method: ['সহগ লেখো (অনুপস্থিত পদে 0)', 'নামাও, a দিয়ে গুণ করে পরের সহগে যোগ', 'শেষ সংখ্যা ভাগশেষ, বাকিগুলো ভাগফল'], trap: 'অনুপস্থিত ঘাতের জায়গায় 0 না বসানো।', ex: { q: 'x³ − 4x + 5 ÷ (x − 2)-এর ভাগফল?', steps: ['সহগ 1, 0, −4, 5', '1; 1×2 + 0 = 2; 2×2 − 4 = 0; 0×2 + 5 = 5', 'ভাগফল x² + 2x, ভাগশেষ 5'] }, types: ['div'] },
    { name: 'বহুপদীর HCF', identify: 'দেখলেই বুঝবে: দুটো বহুপদীর HCF/GCD।', method: ['দুটোকে উৎপাদকে ভাঙো', 'সাধারণ উৎপাদক সর্বনিম্ন ঘাতে'], ex: { q: 'x² − 9 ও x² + 5x + 6-এর HCF?', steps: ['x² − 9 = (x − 3)(x + 3)', 'x² + 5x + 6 = (x + 2)(x + 3)', 'HCF = (x + 3)'] }, types: ['hcf'] },
    { name: 'বহুপদীর LCM', identify: 'দেখলেই বুঝবে: দুটো বহুপদীর LCM।', method: ['উৎপাদকে ভাঙো', 'প্রতিটা উৎপাদক সর্বোচ্চ ঘাতে একবার'], ex: { q: 'x² − 9 ও x² + 5x + 6-এর LCM?', steps: ['(x − 3)(x + 3) ও (x + 2)(x + 3)', 'সব উৎপাদক একবার', 'LCM = (x − 3)(x + 3)(x + 2)'] }, types: ['lcm'] },
    { name: 'HCF × LCM = p × q', identify: 'দেখলেই বুঝবে: HCF, LCM ও একটি বহুপদী দেওয়া, অন্যটি চাওয়া।', method: ['অন্যটি = HCF × LCM ÷ প্রথমটি', 'উৎপাদকে ভেঙে কাটাকাটি'], ex: { q: 'HCF (x − 1), LCM (x − 1)(x + 2)(x − 4), একটি (x − 1)(x + 2)। অন্যটি?', steps: ['(x − 1) × (x − 1)(x + 2)(x − 4) ÷ (x − 1)(x + 2)', '= (x − 1)(x − 4)', '= x² − 5x + 4'] }, types: ['hl3'] },
    { name: 'দ্বিঘাতের শূন্য-সহগ সম্পর্ক', identify: 'দেখলেই বুঝবে: α, β দ্বিঘাত বহুপদীর শূন্য, যোগফল/গুণফল চাওয়া।', method: ['α + β = −b/a', 'αβ = c/a'], ex: { q: '2x² − 8x + 6-এর শূন্যদ্বয়ের যোগফল ও গুণফল?', steps: ['α + β = 8/2 = 4', 'αβ = 6/2 = 3', 'যোগফল 4, গুণফল 3'] }, types: ['fromz'] },
    { name: 'শূন্য থেকে বহুপদী গঠন', identify: 'দেখলেই বুঝবে: যোগফল-গুণফল বা দুটো শূন্য (করণীসহ) দেওয়া, বহুপদী চাওয়া।', method: ['x² − (S)x + P', 'ভগ্নাংশ থাকলে হর দিয়ে গুণ'], ex: { q: 'শূন্য 3 + √2 ও 3 − √2 হলে বহুপদী?', steps: ['S = 6, P = 9 − 2 = 7', 'x² − 6x + 7', 'উত্তর: x² − 6x + 7'] }, types: ['fromz'] },
    { name: 'শূন্যের বিশেষ শর্ত (reciprocal, opposite, শূন্য)', identify: 'দেখলেই বুঝবে: "one zero is reciprocal of other", "equal in magnitude, opposite in sign", "0 is a zero"।', method: ['Reciprocal → αβ = 1 → a = c', 'Opposite → α + β = 0 → b = 0', '0 শূন্য → ধ্রুবক পদ = 0'], ex: { q: 'x² + (k − 4)x + 7-এর শূন্য সমান মানের কিন্তু বিপরীত চিহ্নের। k কত?', steps: ['α + β = 0', '−(k − 4) = 0', 'k = 4'] }, types: ['recz'] },
    { name: 'ঘন বহুপদীর শূন্য-সহগ', identify: 'দেখলেই বুঝবে: α, β, γ তিনটে শূন্য।', method: ['α + β + γ = −b/a', 'αβ + βγ + γα = c/a', 'αβγ = −d/a'], trap: 'চিহ্নের ক্রম −, +, − গুলিয়ে ফেলা।', ex: { q: '2x³ − 6x² + 4x − 10-এর শূন্যগুলোর গুণফল?', steps: ['αβγ = −d/a', '= −(−10)/2', '= 5'] }, types: ['rel3'] },
    { name: 'ঘন: 1/α + 1/β + 1/γ, α² + β² + γ², AP শূন্য', identify: 'দেখলেই বুঝবে: শূন্যগুলোর symmetric রাশি বা AP/GP শর্ত।', method: ['1/α + … = (জোড়া-গুণফল)/(গুণফল)', 'α² + β² + γ² = (যোগফল)² − 2(জোড়া-গুণফল)', 'AP: মাঝের শূন্য = যোগফল/3, বসিয়ে k'], ex: { q: 'x³ − 6x² + 11x − 6-এর শূন্য α, β, γ হলে α² + β² + γ²?', steps: ['যোগফল 6, জোড়া-গুণফল 11', '36 − 22', '= 14'] }, types: ['rel3h'] },
    { name: 'সহগের যোগফল ও ধ্রুবক পদ', identify: 'দেখলেই বুঝবে: "sum of coefficients", "constant term" — বিস্তার না করে।', method: ['সহগের যোগফল = p(1)', 'ধ্রুবক পদ = p(0)'], ex: { q: '(3x − 2)⁷-এর বিস্তারে সহগের যোগফল?', steps: ['x = 1 বসাও', '(3 − 2)⁷', '= 1'] }, types: ['sumcoef'] },
    { name: 'জোড়/বিজোড় ঘাতের সহগের যোগফল', identify: 'দেখলেই বুঝবে: "sum of coefficients of even/odd powers"।', method: ['p(1) ও p(−1) বের করো', 'জোড় = [p(1) + p(−1)]/2', 'বিজোড় = [p(1) − p(−1)]/2'], ex: { q: '(2x − 1)⁴-এ জোড় ঘাতের সহগের যোগফল?', steps: ['p(1) = 1, p(−1) = (−3)⁴ = 81', '(1 + 81)/2', '= 41'] }, types: ['sumcoef'] },
  ],
  mistakes: [
    '(x + a) দিয়ে ভাগে x = a বসানো — বসাতে হবে x = −a।',
    '(2x − 1) দিয়ে ভাগে x = 1 বসানো — বসাতে হবে x = 1/2।',
    'ভাগশেষ দেওয়া প্রশ্নে p(a) = 0 ধরা।',
    'Synthetic division-এ অনুপস্থিত ঘাতের 0 বাদ দেওয়া।',
    'ঘনের শূন্য-সহগে αβγ = d/a লেখা — সঠিক −d/a।',
    'a³ − b³-এর দ্বিতীয় বন্ধনীতে "−ab" লেখা — সঠিক +ab।',
    'HCF-এ সর্বোচ্চ ঘাত নেওয়া বা LCM-এ সর্বনিম্ন — উল্টো।',
    '"কত যোগ করতে হবে" প্রশ্নে ভাগশেষটাই লিখে দেওয়া (চিহ্ন উল্টাতে হয়)।',
    'degree গোনার আগে কাটাকাটি না দেখা।',
  ],
  revise: [
    'Remainder of p(x) ÷ (x − a) = p(a); ÷ (ax − b) = p(b/a)',
    'p(a) = 0 ⇔ (x − a) is a factor',
    'deg(p × q) = deg p + deg q',
    'Dividend = Divisor × Quotient + Remainder',
    'Quadratic: α + β = −b/a, αβ = c/a',
    'Cubic: Σα = −b/a, Σαβ = c/a, αβγ = −d/a',
    'Polynomial from zeros: x² − (α + β)x + αβ',
    'a³ + b³ = (a + b)(a² − ab + b²); a³ − b³ = (a − b)(a² + ab + b²)',
    'a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)',
    'HCF × LCM = p(x) × q(x)',
    'Sum of coefficients = p(1); constant term = p(0)',
    'Even-power sum = [p(1) + p(−1)]/2; odd-power sum = [p(1) − p(−1)]/2',
    'Remainder by (x − a)(x − b) = mx + n with am + n = p(a), bm + n = p(b)',
    'Reciprocal zeros ⇒ a = c; opposite zeros ⇒ b = 0',
  ],
};

export default { id: 'poly', icon: 'p(x)', en: 'Polynomials & Factorisation', bn: 'বহুপদী ও উৎপাদকে বিশ্লেষণ', color: '#6d28d9', types, lessons, calcs, notes };
