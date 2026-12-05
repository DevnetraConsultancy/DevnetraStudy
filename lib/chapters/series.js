import { ri, pick, shuffle, gcd, fmt as f, mk, mkS } from '../util.js';

const S = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
const sg = (n) => (n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`);
const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113];
const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const isSq = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
const isCube = (n) => n >= 0 && Math.round(Math.cbrt(n)) ** 3 === n;
const diffs = (t) => t.slice(1).map((x, i) => x - t[i]);

// Each builder returns { t: terms, rule: one-line Bengali rule, calc(i): how term i follows, alt(i): near-miss values, min: first index calc works for }
const B = {
  ap() {
    const d = pick([-1, 1, 1, 1]) * ri(2, 15), a = d > 0 ? ri(1, 60) : ri(60, 140), t = Array.from({ length: 6 }, (_, i) => a + i * d);
    return { t, min: 1, rule: `পার্থক্য: ${diffs(t).slice(0, 4).map(S).join(', ')} → প্রতি পদে ${sg(d)}`, calc: (i) => `${S(t[i - 1])} ${sg(d)} = ${S(t[i])}`, alt: (i) => [t[i] + d, t[i] - 1, t[i] + 1] };
  },
  gp() {
    const r = pick([2, 2, 3, 3, 4, 5, -2, -3]), ar = Math.abs(r), a = ri(1, { 2: 30, 3: 12, 4: 8, 5: 6 }[ar]), dn = r > 0 && Math.random() < 0.3, L = ar >= 4 ? 5 : pick([5, 6]);
    let t = Array.from({ length: L }, (_, i) => a * r ** i); if (dn) t = t.reverse();
    return { t, min: 1, rule: `প্রতি পদ আগের পদের ${dn ? '1/' + r + ' গুণ (÷ ' + r + ')' : `${S(r)} গুণ (× ${r < 0 ? '(' + S(r) + ')' : r})`}`, calc: (i) => `${S(t[i - 1])} ${dn ? '÷' : '×'} ${r < 0 ? '(' + S(r) + ')' : r} = ${S(t[i])}`, alt: (i) => [dn ? t[i - 1] - (t[i - 2] - t[i - 1]) : t[i - 1] + (t[i - 1] - t[i - 2]), t[i] + r, t[i] - 1] };
  },
  sq() {
    const n0 = ri(1, 20), k = pick([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]), t = Array.from({ length: 6 }, (_, i) => (n0 + i) ** 2 + k);
    return { t, min: 1, rule: `পদগুলো ${n0}², ${n0 + 1}², ${n0 + 2}², … ${k ? `${sg(k)} (প্রতিটি বর্গের সাথে ${sg(k)})` : '(পরপর পূর্ণবর্গ)'}`, calc: (i) => (k ? `${n0 + i}² ${sg(k)} = ${(n0 + i) ** 2} ${sg(k)} = ${S(t[i])}` : `${n0 + i}² = ${t[i]}`), alt: (i) => [t[i] + 1, (n0 + i) ** 2 - k, t[i] + 2 * (n0 + i)] };
  },
  cube() {
    const n0 = ri(1, 8), k = pick([-3, -2, -1, 0, 1, 2, 3]), t = Array.from({ length: 6 }, (_, i) => (n0 + i) ** 3 + k);
    return { t, min: 1, rule: `পদগুলো ${n0}³, ${n0 + 1}³, ${n0 + 2}³, … ${k ? sg(k) : '(পরপর ঘন)'}`, calc: (i) => (k ? `${n0 + i}³ ${sg(k)} = ${(n0 + i) ** 3} ${sg(k)} = ${t[i]}` : `${n0 + i}³ = ${t[i]}`), alt: (i) => [(n0 + i) ** 2 + k, t[i] + 1, (n0 + i) ** 3 - k] };
  },
  diff2() {
    const a = ri(1, 30), d1 = ri(1, 8), dd = pick([1, 2, 3, 4]), t = [a];
    for (let i = 1; i < 6; i++) t.push(t[i - 1] + d1 + (i - 1) * dd);
    const D = diffs(t);
    return { t, min: 1, rule: `পার্থক্য: ${D.slice(0, 4).join(', ')} → পার্থক্য প্রতিবার ${dd} করে বাড়ে`, calc: (i) => `${t[i - 1]} + ${D[i - 1]} = ${t[i]}`, alt: (i) => [t[i - 1] + D[i - 2], t[i] + dd, t[i] - 1] };
  },
  muladd() {
    const a = pick([2, 2, 3, 3, 4, 5, 6, 7]), b = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), L = a >= 4 ? 5 : pick([5, 6]);
    let t0; do { t0 = a >= 4 ? ri(1, 6) : ri(a === 3 ? 2 : 3, a === 3 ? 12 : 25); } while (t0 * (a - 1) + b <= 1);
    const t = [t0];
    for (let i = 1; i < L; i++) t.push(t[i - 1] * a + b);
    return { t, min: 1, rule: `প্রতি পদ = আগের পদ × ${a} ${sg(b)}`, calc: (i) => `${t[i - 1]} × ${a} ${sg(b)} = ${t[i]}`, alt: (i) => [t[i - 1] * a, t[i - 1] * a - b, t[i] + 1] };
  },
  alt() {
    const a1 = ri(1, 30), d1 = pick([-1, 1]) * ri(2, 9), a2 = ri(1, 30), d2 = pick([-1, 1]) * ri(2, 9);
    const st1 = d1 < 0 ? a1 + 40 : a1, st2 = d2 < 0 ? a2 + 40 : a2;
    const t = Array.from({ length: 7 }, (_, i) => (i % 2 ? st2 + ((i - 1) / 2) * d2 : st1 + (i / 2) * d1));
    const dd = (i) => (i % 2 ? d2 : d1);
    return { t, min: 2, rule: `বিকল্প পদ দুটি আলাদা ধারা: ১ম, ৩য়, ৫ম… পদে ${sg(d1)}; ২য়, ৪র্থ, ৬ষ্ঠ… পদে ${sg(d2)}`, calc: (i) => `${S(t[i - 2])} ${sg(dd(i))} = ${S(t[i])}`, alt: (i) => [t[i - 1] + dd(i), t[i] + 1, t[i - 2] - dd(i)] };
  },
  fib() {
    const t = [ri(1, 15), ri(1, 15)];
    for (let i = 2; i < 7; i++) t.push(t[i - 1] + t[i - 2]);
    return { t, min: 2, rule: 'প্রতি পদ = আগের দুটি পদের যোগফল', calc: (i) => `${t[i - 2]} + ${t[i - 1]} = ${t[i]}`, alt: (i) => [2 * t[i - 1], t[i] + 1, t[i - 1] + 2 * t[i - 2]] };
  },
  mixed() {
    const v = ri(0, 4), L = pick([5, 6]), t = [ri(v === 1 ? 3 : 1, v === 4 ? 30 : 40)];
    const op = [
      (x, i) => x * i + i, (x, i) => x * i - i, (x, i) => x + i * i, (x, i) => x + i ** 3, (x, i) => (i % 2 ? x * 2 : x + t[0]),
    ][v];
    for (let i = 1; i < L; i++) t.push(op(t[i - 1], i));
    const rule = ['প্রতি ধাপে × 1 + 1, × 2 + 2, × 3 + 3, …', 'প্রতি ধাপে × 1 − 1, × 2 − 2, × 3 − 3, …', 'প্রতি ধাপে যোগ হয় 1², 2², 3², … (1, 4, 9, 16, …)', 'প্রতি ধাপে যোগ হয় 1³, 2³, 3³, … (1, 8, 27, 64, …)', `পালাক্রমে × 2 এবং + ${t[0]}`][v];
    const calc = (i) => [`${t[i - 1]} × ${i} + ${i} = ${t[i]}`, `${t[i - 1]} × ${i} − ${i} = ${t[i]}`, `${t[i - 1]} + ${i}² = ${t[i - 1]} + ${i * i} = ${t[i]}`, `${t[i - 1]} + ${i}³ = ${t[i - 1]} + ${i ** 3} = ${t[i]}`, i % 2 ? `${t[i - 1]} × 2 = ${t[i]}` : `${t[i - 1]} + ${t[0]} = ${t[i]}`][v];
    const alt = (i) => [[t[i - 1] * i, t[i - 1] * (i + 1) + i + 1, t[i] + 1], [t[i - 1] * i, t[i] + 2 * i, t[i] - 1], [t[i - 1] + i * 2, t[i] + 2 * i + 1, t[i] - 1], [t[i - 1] + i * i, t[i] + 1, t[i - 1] + (i + 1) ** 3], [t[i - 1] * 2 + (i % 2 ? t[0] : 0), t[i - 1] + 2 * t[0], t[i] + 1]][v];
    return { t, min: 1, rule, calc, alt };
  },
  special() {
    const v = ri(0, 5);
    if (v === 4) {
      const n0 = ri(1, 30), t = Array.from({ length: pick([5, 6]) }, (_, i) => ((n0 + i) * (n0 + i + 1)) / 2);
      return { t, min: 1, rule: `ত্রিভুজ সংখ্যা n(n + 1)/2 (পার্থক্য ${n0 + 1}, ${n0 + 2}, ${n0 + 3}, … 1 করে বাড়ে)`, calc: (i) => `${t[i - 1]} + ${n0 + i} = ${t[i]}`, alt: (i) => [t[i - 1] + n0 + i + 1, t[i] + 1, t[i - 1] + n0 + i - 1] };
    }
    if (v === 5) {
      const k0 = ri(0, 19), t = Array.from({ length: pick([5, 6]) }, (_, i) => (2 * (k0 + i) + 1) ** 2);
      return { t, min: 1, rule: `পরপর বিজোড় সংখ্যার বর্গ: ${2 * k0 + 1}², ${2 * k0 + 3}², ${2 * k0 + 5}², …`, calc: (i) => `${2 * (k0 + i) + 1}² = ${t[i]}`, alt: (i) => [(2 * (k0 + i)) ** 2, (2 * (k0 + i) + 2) ** 2, t[i] + 2] };
    }
    if (v === 3) {
      const s = ri(0, 4), L = pick([5, 6]), t = Array.from({ length: L }, (_, i) => PR[s + i] * PR[s + i + 1]);
      return { t, min: 1, rule: 'পরপর দুটি মৌলিক সংখ্যার গুণফল (2×3, 3×5, 5×7, …)', calc: (i) => `${PR[s + i]} × ${PR[s + i + 1]} = ${t[i]}`, alt: (i) => [PR[s + i] * (PR[s + i] + 2), PR[s + i] ** 2, t[i] + 2] };
    }
    if (v === 0) {
      const L = pick([5, 6, 7]), s = ri(0, PR.length - L - 1), t = PR.slice(s, s + L);
      return { t, min: 1, rule: 'পরপর মৌলিক সংখ্যা', calc: (i) => `${t[i - 1]}-এর পরের মৌলিক সংখ্যা = ${t[i]}`, alt: (i) => [t[i] + 2, t[i - 1] + 2 === t[i] ? t[i] + 4 : t[i - 1] + 2, t[i] - 1] };
    }
    if (v === 1) {
      const n0 = ri(1, 30), t = Array.from({ length: pick([5, 6]) }, (_, i) => (n0 + i) * (n0 + i + 1));
      return { t, min: 1, rule: `পদগুলো n × (n + 1): ${n0}×${n0 + 1}, ${n0 + 1}×${n0 + 2}, …`, calc: (i) => `${n0 + i} × ${n0 + i + 1} = ${t[i]}`, alt: (i) => [(n0 + i) ** 2, t[i] + 2, (n0 + i) * (n0 + i + 2)] };
    }
    const s = ri(0, 8), t = PR.slice(s, s + 6).map((p) => p * p);
    return { t, min: 1, rule: 'পরপর মৌলিক সংখ্যার বর্গ', calc: (i) => `${PR[s + i]}² = ${t[i]}`, alt: (i) => [(PR[s + i] + 1) ** 2, t[i] + 2, (PR[s + i - 1] + 2) ** 2] };
  },
  // multiplier grows each step: ×1, ×2, ×3 … / ×0.5, ×1, ×1.5 … / ×1, ×3, ×5 …
  incmul() {
    const v = ri(0, 2);
    let t, m, rule, st;
    if (v === 0) {
      const m0 = ri(1, 3); t = [ri(1, [0, 60, 12, 4][m0])]; m = (i) => m0 + i - 1; st = 1;
      rule = `গুণক প্রতি ধাপে 1 করে বাড়ে: × ${m0}, × ${m0 + 1}, × ${m0 + 2}, …`;
    } else if (v === 1) {
      t = [4 * ri(2, 40)]; m = (i) => 0.5 * i; st = 0.5;
      rule = 'গুণক প্রতি ধাপে 0.5 করে বাড়ে: × 0.5, × 1, × 1.5, × 2, …';
    } else {
      t = [ri(1, 9)]; m = (i) => 2 * i - 1; st = 2;
      rule = 'বিজোড় গুণক: × 1, × 3, × 5, × 7, …';
    }
    const L = pick([5, 6]);
    for (let i = 1; i < L; i++) t.push(t[i - 1] * m(i));
    return { t, min: 1, rule, calc: (i) => `${t[i - 1]} × ${m(i)} = ${t[i]}`, alt: (i) => [t[i - 1] * (m(i) + st), t[i - 1] * m(i - 1), t[i] + t[i - 1]] };
  },
  // differences form a GP: +d, +dr, +dr², …
  diffgp() {
    const r = pick([2, 2, 3]), d0 = ri(1, r === 3 ? 4 : 8), t = [ri(1, 40)];
    for (let i = 1; i < 6; i++) t.push(t[i - 1] + d0 * r ** (i - 1));
    const D = diffs(t);
    return { t, min: 1, rule: `পার্থক্য: ${D.slice(0, 4).join(', ')} → পার্থক্যগুলো প্রতিবার × ${r}`, calc: (i) => `${t[i - 1]} + ${D[i - 1]} = ${t[i]}`, alt: (i) => [t[i - 1] + 2 * D[i - 2] - (D[i - 3] ?? 0), t[i - 1] * r, t[i] + r] };
  },
  // differences are consecutive primes / squares / cubes
  diffsp() {
    const v = ri(0, 2);
    let D, lab;
    if (v === 0) { const s = ri(0, 9); D = PR.slice(s, s + 5); lab = `পরপর মৌলিক সংখ্যা (${D.slice(0, 3).join(', ')}, …)`; }
    else if (v === 1) { const n0 = ri(2, 9); D = [0, 1, 2, 3, 4].map((k) => (n0 + k) ** 2); lab = `পরপর বর্গ (${n0}², ${n0 + 1}², ${n0 + 2}², …)`; }
    else { const n0 = ri(1, 4); D = [0, 1, 2, 3, 4].map((k) => (n0 + k) ** 3); lab = `পরপর ঘন (${n0}³, ${n0 + 1}³, ${n0 + 2}³, …)`; }
    const t = [ri(1, 50)];
    for (let i = 1; i < 6; i++) t.push(t[i - 1] + D[i - 1]);
    return { t, min: 1, rule: `পার্থক্য: ${D.slice(0, 4).join(', ')} → পার্থক্যগুলো ${lab}`, calc: (i) => `${t[i - 1]} + ${D[i - 1]} = ${t[i]}`, alt: (i) => [t[i - 1] + 2 * D[i - 2] - (D[i - 3] ?? 0), t[i] + 2, t[i] - 2] };
  },
  // two operations used alternately
  altop() {
    const v = ri(0, 4);
    let o1, o2, t0;
    if (v === 0) { const a = pick([2, 3]), b = ri(1, 9); o1 = [(x) => x * a, `× ${a}`]; o2 = [(x) => x + b, `+ ${b}`]; t0 = ri(1, 12); }
    else if (v === 1) { const a = pick([2, 3]), b = ri(1, 9); o1 = [(x) => x * a, `× ${a}`]; o2 = [(x) => x - b, `− ${b}`]; t0 = ri(b + 1, 16); }
    else if (v === 2) { const a = ri(2, 9), b = pick([2, 3]); o1 = [(x) => x + a, `+ ${a}`]; o2 = [(x) => x * b, `× ${b}`]; t0 = ri(1, 12); }
    else if (v === 3) { const a = ri(8, 20); let b; do { b = ri(2, 7); } while (b === a); o1 = [(x) => x + a, `+ ${a}`]; o2 = [(x) => x - b, `− ${b}`]; t0 = ri(1, 40); }
    else { const a = ri(5, 45), b = pick([2, 3]) * a; o1 = [(x) => x + a, `+ ${a}`]; o2 = [(x) => x + b, `+ ${b}`]; t0 = ri(10, 90); }
    const op = (i) => (i % 2 ? o1 : o2), oth = (i) => (i % 2 ? o2 : o1), t = [t0];
    for (let i = 1; i < 7; i++) t.push(op(i)[0](t[i - 1]));
    return { t, min: 1, rule: `পালাক্রমে ${o1[1]} এবং ${o2[1]}`, calc: (i) => `${t[i - 1]} ${op(i)[1]} = ${t[i]}`, alt: (i) => [oth(i)[0](t[i - 1]), op(i)[0](t[i]), t[i] + 1] };
  },
  // n³ ± cn, n³ ± n², n² ± cn
  poly() {
    const [p, q, c] = pick([[3, 1, 1], [3, 1, 2], [3, 1, 3], [3, 2, 1], [2, 1, 2], [2, 1, 3], [2, 1, 4], [2, 1, 5]]), s = pick([1, -1]);
    const n0 = s < 0 ? ri(c + 1, c + 9) : ri(1, 10), L = pick([5, 6]), sp = (x) => ['', '', '²', '³'][x], op = s > 0 ? '+' : '−';
    const fn = (n) => n ** p + s * c * n ** q, other = (n) => n ** p - s * c * n ** q;
    const lab = `n${sp(p)} ${op} ${c > 1 ? c : ''}n${sp(q)}`;
    const cl = (n) => `${n}${sp(p)} ${op} ${c > 1 ? c + '×' : ''}${n}${sp(q)} = ${n ** p} ${op} ${c * n ** q}`;
    const t = Array.from({ length: L }, (_, i) => fn(n0 + i));
    return { t, min: 1, rule: `পদগুলো ${lab}, যেখানে n = ${n0}, ${n0 + 1}, ${n0 + 2}, …`, calc: (i) => `${cl(n0 + i)} = ${t[i]}`, alt: (i) => [other(n0 + i), (n0 + i) ** p, t[i] + 1] };
  },
  // decreasing: ÷2, ÷3, ÷4, ÷5  or  ÷a ± b (built backwards so every term is an integer)
  divser() {
    if (Math.random() < 0.45) {
      const e = ri(1, 25), t = [e];
      for (let k = 5; k >= 2; k--) t.unshift(t[0] * k);
      return { t, min: 1, rule: 'প্রতি ধাপে ÷ 2, ÷ 3, ÷ 4, ÷ 5 (ভাজক 1 করে বাড়ে)', calc: (i) => `${t[i - 1]} ÷ ${i + 1} = ${t[i]}`, alt: (i) => [t[i - 1] / i, t[i] * 2, t[i] + 1] };
    }
    const a = pick([2, 3]), b = pick([-3, -2, -1, 1, 2, 3]), L = a === 2 ? pick([5, 6]) : 5;
    const lo = Math.max(3, Math.floor((a * b) / (a - 1)) + 1), t = [ri(lo, lo + 20)];
    for (let k = 1; k < L; k++) t.unshift(a * (t[0] - b));
    return { t, min: 1, rule: `প্রতি পদ = আগের পদ ÷ ${a} ${sg(b)} (উল্টো দিকে: আগের পদ = (পরের পদ ${sg(-b)}) × ${a})`, calc: (i) => `${t[i - 1]} ÷ ${a} ${sg(b)} = ${t[i - 1] / a} ${sg(b)} = ${t[i]}`, alt: (i) => [t[i - 1] / a, t[i - 1] / a - b, t[i] + 1] };
  },
  // alternately − n², + (n + 1)², − (n + 2)² … (or cubes)
  altpow() {
    const p = pick([2, 2, 3]), n0 = p === 2 ? ri(1, 4) : ri(1, 2), s0 = pick([1, -1]), t = [ri(10, 70)], sp = p === 2 ? '²' : '³';
    const sgn = (i) => (i % 2 ? s0 : -s0), add = (i) => sgn(i) * (n0 + i - 1) ** p;
    for (let i = 1; i < 6; i++) t.push(t[i - 1] + add(i));
    const op = (i) => `${sgn(i) > 0 ? '+' : '−'} ${n0 + i - 1}${sp}`;
    return { t, min: 1, rule: `পালাক্রমে ${op(1)}, ${op(2)}, ${op(3)}, … (পরপর সংখ্যার ${p === 2 ? 'বর্গ' : 'ঘন'}, চিহ্ন বদলায়)`, calc: (i) => `${S(t[i - 1])} ${op(i)} = ${S(t[i - 1])} ${sg(add(i))} = ${S(t[i])}`, alt: (i) => [t[i - 1] - add(i), t[i - 1] + sgn(i) * (n0 + i) ** p, t[i] + 1] };
  },
  // ×a + 1, ×a + 2, ×a + 3 … (the added number grows)
  mulinc() {
    const a = pick([2, 2, 3]), b0 = ri(1, 5), neg = Math.random() < 0.4, sgn = neg ? -1 : 1, t = [neg ? ri(8, 20) : ri(1, 12)];
    for (let i = 1; i < 6; i++) t.push(t[i - 1] * a + sgn * (b0 + i - 1));
    const c = (i) => sgn * (b0 + i - 1);
    return { t, min: 1, rule: `× ${a} ${sg(c(1))}, × ${a} ${sg(c(2))}, × ${a} ${sg(c(3))}, … (যোগ/বিয়োগের সংখ্যা প্রতিবার 1 বাড়ে)`, calc: (i) => `${t[i - 1]} × ${a} ${sg(c(i))} = ${t[i]}`, alt: (i) => [t[i - 1] * a + c(i - 1), t[i - 1] * a + c(i + 1), t[i - 1] * a] };
  },
};
const opts = (ans, extra, avoid = []) => [...extra, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3, ans + 4, ans + 5, 2 * ans].filter((v) => Number.isInteger(v) && v !== ans && !avoid.includes(v) && (ans <= 0 || v > 0)).map(S);
const nextQ = (b, trick) => {
  const L = b.t.length, sh = b.t.slice(0, L - 1).map(S).join(', '), ans = b.t[L - 1];
  return mkS({
    en: `Find the next term of the series: ${sh}, ?`, bn: `ধারাটির পরের পদ কত? ${sh}, ?`,
    ans: S(ans), wrong: opts(ans, b.alt(L - 1)),
    steps: [b.rule, `যাচাই (জানা পদে): ${b.calc(L - 2)}`, `পরের পদ: ${b.calc(L - 1)}`, `উত্তর = ${S(ans)}`], trick,
  });
};
const POOL = ['ap', 'gp', 'sq', 'cube', 'diff2', 'muladd', 'alt', 'fib', 'mixed', 'incmul', 'diffgp', 'diffsp', 'altop', 'poly', 'divser', 'mulinc', 'altpow'];

// odd-pair rules
const PF = [
  [(n) => n * n, 'n → n²', (n) => `${n}² = ${n * n}`],
  [(n) => n ** 3, 'n → n³', (n) => `${n}³ = ${n ** 3}`],
  [(n) => n * n + 1, 'n → n² + 1', (n) => `${n}² + 1 = ${n * n + 1}`],
  [(n) => n * n - 1, 'n → n² − 1', (n) => `${n}² − 1 = ${n * n - 1}`],
  [(n) => n ** 3 + 1, 'n → n³ + 1', (n) => `${n}³ + 1 = ${n ** 3 + 1}`],
  [(n) => n * (n + 1), 'n → n(n + 1)', (n) => `${n} × ${n + 1} = ${n * (n + 1)}`],
  [(n) => n * n + n * 2, 'n → n² + 2n', (n) => `${n}² + 2×${n} = ${n * n + 2 * n}`],
  [(n) => n ** 3 - n, 'n → n³ − n', (n) => `${n}³ − ${n} = ${n ** 3 - n}`],
];

const types = [
  {
    id: 'ap', lvl: 1, bn: 'সমান্তর (সমান পার্থক্য)',
    gen: () => nextQ(B.ap(), 'প্রথমেই পরপর পদের পার্থক্য লেখো — সমান হলে সমান্তর ধারা।'),
  },
  {
    id: 'gp', lvl: 1, bn: 'গুণোত্তর (সমান অনুপাত)',
    gen: () => nextQ(B.gp(), 'পার্থক্য দ্রুত বাড়লে/কমলে অনুপাত দেখো: পরের পদ ÷ আগের পদ।'),
  },
  {
    id: 'sqc', lvl: 1, bn: 'বর্গ / ঘন ± k',
    gen: () => (Math.random() < 0.6 ? nextQ(B.sq(), '1–30-এর বর্গ ও 1–15-এর ঘন মুখস্থ থাকলে এমন ধারা এক নজরে চেনা যায়।') : nextQ(B.cube(), '1, 8, 27, 64, 125, 216, 343, 512, 729, 1000 — এই ঘনগুলোর কাছাকাছি সংখ্যা দেখলেই ঘন ± k ভাবো।')),
  },
  {
    id: 'special', lvl: 1, bn: 'মৌলিক সংখ্যা ও n(n + 1)',
    gen: () => nextQ(B.special(), 'পার্থক্য অনিয়মিত (2, 4, 2, 4, 6…) হলে মৌলিক সংখ্যা কিনা দেখো।'),
  },
  {
    id: 'diffgp', lvl: 1, bn: 'পার্থক্য দ্বিগুণ/তিনগুণ হয়',
    gen: () => nextQ(B.diffgp(), 'পার্থক্যগুলো 2, 4, 8, 16… বা 3, 9, 27… হলে পরের পার্থক্য আগেরটার × 2 বা × 3।'),
  },
  {
    id: 'apnth', lvl: 1, bn: 'AP-র n-তম পদ ও পদসংখ্যা',
    gen() {
      const v = ri(0, 3);
      if (v === 3) {
        const k = pick([6, 7, 8, 9, 11, 12, 13, 14, 15, 17, 19, 23]), dig = pick([2, 3]), lo = 10 ** (dig - 1), hi = 10 ** dig - 1;
        const first = Math.ceil(lo / k) * k, last = Math.floor(hi / k) * k, n = (last - first) / k + 1;
        return mk({
          en: `How many ${dig}-digit numbers are divisible by ${k}?`, bn: `${dig} অঙ্কের কতগুলো সংখ্যা ${k} দিয়ে বিভাজ্য?`,
          ans: n, wrong: [n - 1, n + 1, Math.floor(hi / k)],
          steps: [`প্রথম: ${first}, শেষ: ${last} (AP, d = ${k})`, `n = (শেষ − প্রথম) ÷ d + 1`, `= (${last} − ${first}) ÷ ${k} + 1 = ${(last - first) / k} + 1`, `= ${n}`],
          trick: `অন্য উপায়: ⌊${hi}/${k}⌋ − ⌊${lo - 1}/${k}⌋ = ${Math.floor(hi / k)} − ${Math.floor((lo - 1) / k)} = ${n}।`,
        });
      }
      const a = ri(2, 40), d = ri(2, 12), n = ri(12, 60), L = a + (n - 1) * d, sh = [a, a + d, a + 2 * d, a + 3 * d].join(', ');
      if (v === 0) {
        return mk({
          en: `Find the ${n}th term of the series ${sh}, …`, bn: `${sh}, … ধারাটির ${n}-তম পদ কত?`,
          ans: L, wrong: [a + n * d, L - d + 1, a * n],
          steps: [`a = ${a}, d = ${d}`, `tₙ = a + (n − 1)d = ${a} + ${n - 1} × ${d}`, `= ${a} + ${(n - 1) * d} = ${L}`],
          trick: '(n − 1) গুণ d যোগ হয়, n গুণ নয় — এটাই সবচেয়ে বেশি হওয়া ভুল।',
        });
      }
      return mk({
        en: v === 1 ? `Which term of the series ${sh}, … is ${L}?` : `How many terms are there in the series ${sh}, …, ${L}?`,
        bn: v === 1 ? `${sh}, … ধারাটির কোন পদটি ${L}?` : `${sh}, …, ${L} ধারায় মোট কতগুলো পদ আছে?`,
        ans: n, wrong: [n - 1, n + 1, Math.round(L / d)],
        steps: [`a = ${a}, d = ${d}, শেষ পদ l = ${L}`, `n = (l − a) ÷ d + 1 = (${L} − ${a}) ÷ ${d} + 1`, `= ${(L - a) / d} + 1 = ${n}`],
        trick: 'পার্থক্য ÷ d করার পর +1 যোগ করতে ভুলো না (দুই প্রান্তের পদই গোনা হয়)।',
      });
    },
  },
  {
    id: 'oddpair', lvl: 1, bn: 'বেমানান সংখ্যা-জোড়',
    gen() {
      let k, ns, odd, prs, ok;
      do {
        k = ri(0, PF.length - 1);
        ns = shuffle(Array.from({ length: 10 }, (_, i) => i + 3)).slice(0, 4);
        odd = PF[k][0](ns[3]) + pick([-2, -1, 1, 2]);
        prs = [...ns.slice(0, 3).map((n) => [n, PF[k][0](n)]), [ns[3], odd]];
        ok = prs.every(([, v]) => v > 0);
        // no other rule may fit three pairs that include the odd pair
        for (let g = 0; g < PF.length && ok; g++) if (g !== k && prs.filter(([n, v]) => PF[g][0](n) === v).length >= 2) ok = false;
      } while (!ok);
      const P = (p) => `(${p[0]}, ${p[1]})`, list = shuffle(prs);
      return mkS({
        en: `Select the odd number pair: ${list.map(P).join(', ')}`, bn: `বেমানান সংখ্যা-জোড়টি বেছে নাও: ${list.map(P).join(', ')}`,
        ans: P(prs[3]), wrong: prs.slice(0, 3).map(P),
        steps: [`নিয়ম: ${PF[k][1]}`, ...ns.slice(0, 3).map((n) => PF[k][2](n)), `কিন্তু ${PF[k][2](ns[3])}, ${odd} নয় → উত্তর ${P(prs[3])}`],
        trick: 'দ্বিতীয় সংখ্যাটি প্রথমটির বর্গ/ঘন ± 1 কিনা আগে দেখো — জোড়ার প্রশ্নে এটাই সবচেয়ে বেশি আসে।',
      });
    },
  },
  {
    id: 'diff2', lvl: 2, bn: 'পার্থক্যের পার্থক্য',
    gen: () => nextQ(B.diff2(), 'পার্থক্যগুলো নিজেরা সমান্তর হলে দ্বিতীয় স্তরের পার্থক্য স্থির থাকে।'),
  },
  {
    id: 'alt', lvl: 2, bn: 'বিকল্প (দুটি মেশানো) ধারা',
    gen: () => nextQ(B.alt(), 'পার্থক্য উঠানামা করলে একটা ছেড়ে একটা পদ আলাদা করে দেখো।'),
  },
  {
    id: 'muladd', lvl: 2, bn: '× a + b ধারা',
    gen: () => nextQ(B.muladd(), 'পদগুলো প্রায় দ্বিগুণ/তিনগুণ হচ্ছে, কিন্তু ঠিক নয় — তাহলে × a ± b।'),
  },
  {
    id: 'fib', lvl: 2, bn: 'আগের দুই পদের যোগফল',
    gen: () => nextQ(B.fib(), 'পার্থক্যগুলো যদি ধারার আগের পদগুলোর সমান হয়, তাহলে ফিবোনাচি ধরন।'),
  },
  {
    id: 'incmul', lvl: 2, bn: 'বাড়ন্ত গুণক (× 1, × 2, × 3 …)',
    gen: () => nextQ(B.incmul(), 'পরের পদ ÷ আগের পদ লেখো: 1, 2, 3… বা 0.5, 1, 1.5… বা 1, 3, 5… — গুণকের নিজস্ব ধারা খোঁজো।'),
  },
  {
    id: 'diffsp', lvl: 2, bn: 'পার্থক্য মৌলিক / বর্গ / ঘন',
    gen: () => nextQ(B.diffsp(), 'পার্থক্যগুলো 4, 9, 16… বা 8, 27, 64… বা 5, 7, 11… হলে পরের পার্থক্য সেই ধারার পরের সংখ্যা।'),
  },
  {
    id: 'poly', lvl: 2, bn: 'n³ ± n, n³ ± n² ধারা',
    gen: () => nextQ(B.poly(), 'পদগুলো ঘনের একটু বেশি/কম, আর পার্থক্যটা নিজেই বাড়ছে (n বা n²) — তাহলে n³ ± n বা n³ ± n²।'),
  },
  {
    id: 'divser', lvl: 2, bn: 'হ্রাসমান ÷ ধারা',
    gen: () => nextQ(B.divser(), 'বড় সংখ্যা থেকে দ্রুত কমলে আগের ÷ পরের দেখো — ভাজক স্থির নাকি 2, 3, 4… বাড়ছে।'),
  },
  {
    id: 'odd', lvl: 2, bn: 'বেমানান সংখ্যা (Odd one out)',
    gen() {
      const P = { even: (n) => n % 2 === 0, sq: isSq, cube: isCube, prime: isPrime, m3: (n) => n % 3 === 0, m5: (n) => n % 5 === 0 };
      const COMP = [27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99, 111, 117, 119];
      const ds = (n) => String(n).split('').reduce((s, d) => s + Number(d), 0);
      let g, odd, why, ok;
      do {
        const c = ri(0, 5);
        if (c === 0) { const ns = shuffle(Array.from({ length: 17 }, (_, i) => i + 4)).slice(0, 4); g = ns.slice(0, 3).map((n) => n * n); odd = ns[3] ** 2 + pick([-2, -1, 1, 2]); why = [`${g.map((x) => `${x} = ${Math.sqrt(x)}²`).join(', ')}`, `কিন্তু ${odd} পূর্ণবর্গ নয়`]; }
        else if (c === 1) { const ns = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); g = ns.slice(0, 3).map((n) => n ** 3); odd = ns[3] ** 3 + pick([-1, 1, 2]); why = [`${g.map((x) => `${x} = ${Math.round(Math.cbrt(x))}³`).join(', ')}`, `কিন্তু ${odd} পূর্ণ ঘন নয়`]; }
        else if (c === 2) { g = shuffle(PR.slice(4)).slice(0, 3); odd = pick(COMP); const fz = [3, 7, 11, 13, 17].find((p) => odd % p === 0); why = [`${g.join(', ')} — সবাই মৌলিক`, `কিন্তু ${odd} = ${fz} × ${odd / fz}, যৌগিক`]; }
        else if (c === 3) { const k = pick([7, 11, 13, 17]); g = shuffle(Array.from({ length: 12 }, (_, i) => k * (i + 2))).slice(0, 3); odd = k * ri(2, 13) + ri(1, k - 1); why = [`${g.map((x) => `${x} = ${k} × ${x / k}`).join(', ')}`, `কিন্তু ${odd} ${k} দিয়ে বিভাজ্য নয়`]; }
        else if (c === 4) { const ns = shuffle(Array.from({ length: 12 }, (_, i) => i + 3)).slice(0, 4); g = ns.slice(0, 3).map((n) => n * n + 1); odd = ns[3] ** 2 + pick([2, 3, -1]); why = [`${g.map((x) => `${x} = ${Math.sqrt(x - 1)}² + 1`).join(', ')}`, `কিন্তু ${odd} এই আকারের নয়`]; }
        else { const s = pick([10, 11, 13]); const pool = Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => ds(n) === s); g = shuffle(pool).slice(0, 3); const op = Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => ds(n) === s + pick([-1, 1])); odd = pick(op); why = [`${g.map((x) => `${x} → অঙ্কের যোগফল ${s}`).join(', ')}`, `কিন্তু ${odd} → অঙ্কের যোগফল ${ds(odd)}`]; }
        const all = [...g, odd];
        ok = new Set(all).size === 4 && odd > 0 && !g.includes(odd);
        if (ok) for (const fn of Object.values(P)) {
          const has = all.filter(fn);
          if (has.length === 1 && has[0] !== odd) ok = false;
          if (has.length === 3 && all.find((x) => !fn(x)) !== odd) ok = false;
        }
        if (ok && c === 4 && isSq(odd - 1)) ok = false;
      } while (!ok);
      const list = shuffle([...g, odd]);
      return mkS({
        en: `Find the odd one out: ${list.join(', ')}`, bn: `বেমানান সংখ্যাটি খুঁজে বের করো: ${list.join(', ')}`,
        ans: String(odd), wrong: g.map(String),
        steps: [...why, `উত্তর: ${odd}`],
        trick: 'বর্গ, ঘন, মৌলিক, কোনো সংখ্যার গুণিতক, অঙ্কের যোগফল — এই ক্রমে পরীক্ষা করো।',
      });
    },
  },
  {
    id: 'missing', lvl: 3, bn: 'মাঝের অনুপস্থিত পদ',
    gen() {
      const b = B[pick(POOL)](), L = b.t.length, m = ri(Math.max(2, b.min), L - 2), ans = b.t[m];
      const sh = b.t.map((x, i) => (i === m ? '?' : S(x))).join(', ');
      return mkS({
        en: `Find the missing term in the series: ${sh}`, bn: `ধারাটির অনুপস্থিত পদ (?) কত? ${sh}`,
        ans: S(ans), wrong: opts(ans, b.alt(m), b.t),
        steps: [b.rule, b.calc(m), `যাচাই: ${b.calc(m + 1)}`],
        trick: 'উত্তর বসিয়ে পরের পদটাও মেলে কিনা দেখো — দুদিক থেকে মিললে তবেই নিশ্চিত।',
      });
    },
  },
  {
    id: 'wrong', lvl: 3, bn: 'ভুল পদ খুঁজে বের করা',
    gen() {
      let b, w, bad;
      do {
        b = B[pick([...POOL, 'special'])]();
        w = ri(Math.max(2, b.min), b.t.length - 2);
        bad = b.t[w] + pick([-1, 1]) * pick([1, 2, 3, 4, 5, 10]);
      } while (b.t.includes(bad) || bad <= 0 || new Set(b.t).size < b.t.length);
      const shown = b.t.map((x, i) => (i === w ? bad : x));
      return mkS({
        en: `Find the wrong term in the series: ${shown.map(S).join(', ')}`, bn: `ধারাটির ভুল পদটি কোনটি? ${shown.map(S).join(', ')}`,
        ans: S(bad), wrong: shuffle(shown.filter((x, i) => i !== w && i > 0)).map(S),
        steps: [b.rule, `সঠিক পদ হওয়া উচিত: ${b.calc(w)}`, `কিন্তু দেওয়া আছে ${S(bad)} — তাই ভুল পদ ${S(bad)}`],
        trick: 'নিয়মটা প্রথম 2–3টি পদ থেকে বের করো, তারপর বাকিগুলো একে একে মিলিয়ে দেখো।',
      });
    },
  },
  {
    id: 'mixed', lvl: 3, bn: 'মিশ্র নিয়ম (× n + n, + n², …)',
    gen: () => nextQ(B.mixed(), 'পার্থক্য বা অনুপাত কোনোটাই স্থির না হলে দেখো গুণক/যোগ্য সংখ্যা 1, 2, 3… করে বাড়ছে কিনা।'),
  },
  {
    id: 'altop', lvl: 3, bn: 'পালাক্রমে দুই প্রক্রিয়া (× a, + b …)',
    gen: () => nextQ(B.altop(), 'একবার বাড়ে বেশি, একবার কম/কমে — তাহলে দুটো আলাদা প্রক্রিয়া পালাক্রমে চলছে; ১ম→২য় আর ২য়→৩য় আলাদা করে দেখো।'),
  },
  {
    id: 'mulinc', lvl: 3, bn: '× a + 1, × a + 2, … ধারা',
    gen: () => nextQ(B.mulinc(), 'প্রতি পদকে আগের পদ × 2 (বা × 3) দিয়ে মিলিয়ে বাকিটা লেখো — বাকিগুলো 1, 2, 3… বা 3, 4, 5… হলে এই ধরন।'),
  },
  {
    id: 'apsum', lvl: 3, bn: 'ধারার যোগফল (AP, Σn², Σn³)',
    gen() {
      const v = ri(0, 4);
      if (v === 0) {
        const k = pick([3, 4, 6, 7, 8, 9, 11, 12, 13]), A = ri(5, 30) * 10, Bn = A + ri(10, 50) * 10;
        const first = Math.floor(A / k) * k + k, last = Math.ceil(Bn / k) * k - k, n = (last - first) / k + 1, s = (n * (first + last)) / 2;
        return mk({
          en: `Find the sum of all numbers between ${A} and ${Bn} that are divisible by ${k}.`, bn: `${A} ও ${Bn}-এর মধ্যে ${k} দিয়ে বিভাজ্য সব সংখ্যার যোগফল কত?`,
          ans: s, wrong: [s + last + k, s - first, s + first - k],
          steps: [`প্রথম পদ = ${first}, শেষ পদ = ${last}`, `n = (${last} − ${first}) ÷ ${k} + 1 = ${n}`, `S = n/2 × (প্রথম + শেষ) = ${n}/2 × (${first} + ${last})`, `= ${f(s)}`],
          trick: '"between" মানে দুই প্রান্ত বাদ — প্রান্তের সংখ্যা বিভাজ্য হলেও ধরবে না।',
        });
      }
      if (v === 1) {
        const a = ri(3, 30), d = ri(2, 9), n = ri(10, 40), L = a + (n - 1) * d, s = (n * (a + L)) / 2;
        return mk({
          en: `Find the sum: ${a} + ${a + d} + ${a + 2 * d} + … + ${L}`, bn: `যোগফল নির্ণয় করো: ${a} + ${a + d} + ${a + 2 * d} + … + ${L}`,
          ans: s, wrong: [((n - 1) * (a + L)) / 2, ((n + 1) * (a + L)) / 2, n * L],
          steps: [`a = ${a}, d = ${d}, l = ${L}`, `n = (${L} − ${a}) ÷ ${d} + 1 = ${n}`, `S = ${n}/2 × (${a} + ${L})`, `= ${f(s)}`],
          trick: 'আগে পদসংখ্যা n বের করো; তারপর S = n × (প্রথম + শেষ) ÷ 2।',
        });
      }
      if (v === 2) {
        const m = ri(0, 1) ? 1 : ri(5, 12), n = ri(m + 8, 30), Q = (x) => (x * (x + 1) * (2 * x + 1)) / 6, s = Q(n) - Q(m - 1);
        return mk({
          en: `Find the value of ${m}² + ${m + 1}² + ${m + 2}² + … + ${n}².`, bn: `${m}² + ${m + 1}² + ${m + 2}² + … + ${n}²-এর মান কত?`,
          ans: s, wrong: [Q(n) - Q(m), Q(n + 1) - Q(m - 1), (n * (n + 1)) / 2],
          steps: m === 1
            ? [`Σn² = n(n + 1)(2n + 1) ÷ 6`, `= ${n} × ${n + 1} × ${2 * n + 1} ÷ 6`, `= ${f(s)}`]
            : [`Σ(1² … ${n}²) = ${n}×${n + 1}×${2 * n + 1} ÷ 6 = ${Q(n)}`, `Σ(1² … ${m - 1}²) = ${m - 1}×${m}×${2 * m - 1} ÷ 6 = ${Q(m - 1)}`, `যোগফল = ${Q(n)} − ${Q(m - 1)} = ${s}`],
          trick: `${m}² থেকে শুরু হলে 1² থেকে ${m - 1}² পর্যন্ত বাদ দাও — ${m}² পর্যন্ত নয়।`,
        });
      }
      if (v === 3) {
        const m = ri(0, 1) ? 1 : ri(3, 8), n = ri(m + 5, 20), C = (x) => ((x * (x + 1)) / 2) ** 2, s = C(n) - C(m - 1);
        return mk({
          en: `Find the value of ${m}³ + ${m + 1}³ + … + ${n}³.`, bn: `${m}³ + ${m + 1}³ + … + ${n}³-এর মান কত?`,
          ans: s, wrong: [C(n) - C(m), C(n + 1) - C(m - 1), (n * (n + 1)) / 2],
          steps: m === 1
            ? [`Σn³ = [n(n + 1) ÷ 2]²`, `= [${n} × ${n + 1} ÷ 2]² = ${(n * (n + 1)) / 2}²`, `= ${s}`]
            : [`Σ(1³ … ${n}³) = [${n}×${n + 1}÷2]² = ${C(n)}`, `Σ(1³ … ${m - 1}³) = [${m - 1}×${m}÷2]² = ${C(m - 1)}`, `যোগফল = ${C(n)} − ${C(m - 1)} = ${s}`],
          trick: '1³ + 2³ + … + n³ = (1 + 2 + … + n)² — যোগফলের বর্গ।',
        });
      }
      const odd = Math.random() < 0.5, n = ri(12, 60), s = odd ? n * n : n * (n + 1);
      return mk({
        en: `Find the sum of the first ${n} ${odd ? 'odd' : 'even'} natural numbers.`, bn: `প্রথম ${n}টি ${odd ? 'বিজোড়' : 'জোড়'} স্বাভাবিক সংখ্যার যোগফল কত?`,
        ans: s, wrong: odd ? [n * (n + 1), (n * (n + 1)) / 2, (n - 1) ** 2] : [n * n, (n * (n + 1)) / 2, n * (n - 1)],
        steps: odd ? [`1 + 3 + 5 + … (${n}টি পদ), শেষ পদ = 2×${n} − 1 = ${2 * n - 1}`, `যোগফল = n² = ${n}²`, `= ${f(s)}`] : [`2 + 4 + 6 + … (${n}টি পদ), শেষ পদ = ${2 * n}`, `যোগফল = n(n + 1) = ${n} × ${n + 1}`, `= ${f(s)}`],
        trick: 'প্রথম n বিজোড় সংখ্যার যোগফল n², প্রথম n জোড় সংখ্যার যোগফল n(n + 1)।',
      });
    },
  },
  {
    id: 'gpsum', lvl: 3, bn: 'GP যোগফল ও বিশেষ ধারার যোগফল',
    gen() {
      const v = ri(0, 2);
      if (v === 0) {
        const r = pick([2, 2, 3, 4]), a = ri(1, 12), n = r === 2 ? ri(6, 10) : r === 3 ? ri(4, 7) : ri(4, 6), s = (a * (r ** n - 1)) / (r - 1), last = a * r ** (n - 1);
        return mkS({
          en: `Find the sum: ${a} + ${a * r} + ${a * r * r} + … + ${last}`, bn: `যোগফল নির্ণয় করো: ${a} + ${a * r} + ${a * r * r} + … + ${last}`,
          ans: f(s), wrong: [f((a * (r ** (n + 1) - 1)) / (r - 1)), f((a * (r ** (n - 1) - 1)) / (r - 1)), f(a * r ** n), f(s + 1)],
          steps: [`a = ${a}, r = ${r}; ${last} = ${a} × ${r}^${n - 1} → n = ${n}`, `S = a(rⁿ − 1) ÷ (r − 1) = ${a} × (${r ** n} − 1) ÷ ${r - 1}`, `= ${f(s)}`],
          trick: `শর্টকাট: যোগফল = (শেষ পদ × r − প্রথম পদ) ÷ (r − 1) = (${last * r} − ${a}) ÷ ${r - 1} = ${f(s)}।`,
        });
      }
      if (v === 1) {
        const n = ri(6, 40), s = (n * (n + 1) * (n + 2)) / 3;
        return mkS({
          en: `Find the value of 1×2 + 2×3 + 3×4 + … + ${n}×${n + 1}.`, bn: `1×2 + 2×3 + 3×4 + … + ${n}×${n + 1}-এর মান কত?`,
          ans: f(s), wrong: [f(((n - 1) * n * (n + 1)) / 3), f((n * (n + 1) * (2 * n + 1)) / 6), f((n * (n + 1) * (n + 2)) / 6)],
          steps: ['Σ n(n + 1) = n(n + 1)(n + 2) ÷ 3', `= ${n} × ${n + 1} × ${n + 2} ÷ 3`, `= ${f(s)}`],
          trick: 'ছোট n দিয়ে যাচাই: n = 2 → 1×2 + 2×3 = 8 = 2×3×4 ÷ 3 ✓',
        });
      }
      const n = ri(5, 99), g = gcd(n, n + 1);
      return mkS({
        en: `Find the value of 1/(1×2) + 1/(2×3) + 1/(3×4) + … + 1/(${n}×${n + 1}).`, bn: `1/(1×2) + 1/(2×3) + … + 1/(${n}×${n + 1})-এর মান কত?`,
        ans: `${n / g}/${(n + 1) / g}`, wrong: [`1/${n + 1}`, `${n - 1}/${n}`, `${n + 1}/${n + 2}`, `${n}/${n + 2}`],
        steps: ['1/(k(k + 1)) = 1/k − 1/(k + 1)', `যোগফল = (1 − 1/2) + (1/2 − 1/3) + … + (1/${n} − 1/${n + 1})`, `মাঝের সব কাটাকাটি → 1 − 1/${n + 1}`, `= ${n}/${n + 1}`],
        trick: 'Telescoping: শুধু প্রথম আর শেষ অংশ থাকে — উত্তর n/(n + 1)।',
      });
    },
  },
  {
    id: 'altpow', lvl: 3, bn: 'পালাক্রমে ± বর্গ / ± ঘন',
    gen: () => nextQ(B.altpow(), 'পার্থক্যগুলো একবার −, একবার + এবং মান 1, 4, 9, 16… বা 1, 8, 27… হলে চিহ্ন-বদলানো বর্গ/ঘন।'),
  },
  {
    id: 'apterm', lvl: 2, bn: 'AP/GP শব্দ-প্রশ্ন: দুই পদ থেকে n-তম পদ, গুণিতকের যোগফল, অসীম GP',
    gen() {
      const v = pick(['term', 'term', 'sum', 'mult', 'inf']);
      if (v === 'term' || v === 'sum') {
        const a = ri(1, 30), d = ri(2, 12), p = ri(2, 8), q = p + ri(2, 9), r = ri(q + 2, 40);
        const T = (n) => a + (n - 1) * d, sum = v === 'sum', O = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`, ans = sum ? (r * (2 * a + (r - 1) * d)) / 2 : T(r);
        return mk({
          en: `In an arithmetic progression, the ${O(p)} term is ${T(p)} and the ${O(q)} term is ${T(q)}. Find the ${sum ? `sum of the first ${r} terms` : `${O(r)} term`}.`,
          bn: `একটি সমান্তর প্রগতির ${p}-তম পদ ${T(p)} এবং ${q}-তম পদ ${T(q)}। ${sum ? `প্রথম ${r}টি পদের যোগফল` : `${r}-তম পদ`} কত?`,
          ans, wrong: sum ? [r * (2 * a + r * d) / 2, r * (a + (r - 1) * d), (r * (2 * a + (r - 1) * d)) / 2 + r * d] : [a + r * d, T(r) - d, T(q) + (r - q) * d + a],
          steps: [`(${q} − ${p})d = ${T(q)} − ${T(p)} → ${q - p}d = ${T(q) - T(p)}`, `d = ${d}`, `a = ${T(p)} − (${p} − 1) × ${d} = ${a}`, sum ? `Sₙ = (n/2)[2a + (n − 1)d] = (${r}/2)[${2 * a} + ${r - 1} × ${d}]` : `T${r} = a + (${r} − 1)d = ${a} + ${r - 1} × ${d}`, `= ${f(ans)}`],
          trick: 'দুটি পদের পার্থক্য ÷ তাদের ক্রমের পার্থক্য = d; তারপর a বের করো।',
        });
      }
      if (v === 'mult') {
        const k = ri(3, 17), A = ri(10, 300), B = A + ri(100, 700), first = Math.ceil(A / k) * k, last = Math.floor(B / k) * k, n = (last - first) / k + 1, s = (n * (first + last)) / 2;
        return mk({
          en: `Find the sum of all numbers from ${A} to ${B} that are divisible by ${k}.`, bn: `${A} থেকে ${B} পর্যন্ত যত সংখ্যা ${k} দিয়ে বিভাজ্য, তাদের যোগফল কত?`,
          ans: s, wrong: [n * (first + last), ((n - 1) * (first + last)) / 2, s + first],
          steps: [`প্রথম গুণিতক = ${first}, শেষ গুণিতক = ${last}`, `পদসংখ্যা n = (${last} − ${first}) ÷ ${k} + 1 = ${n}`, `যোগফল = n(প্রথম + শেষ)/2 = ${n} × ${first + last} ÷ 2`, `= ${f(s)}`],
          trick: 'গুণিতকগুলো AP (d = k) — যোগফল = পদসংখ্যা × (প্রথম + শেষ) ÷ 2।',
        });
      }
      let num, den, c, a, s; do { [num, den] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]); c = ri(1, 4); a = c * den ** 3; s = (a * den) / (den - num); } while (!Number.isInteger(s) || a > 600);
      const terms = [0, 1, 2, 3].map((i) => (a * num ** i) / den ** i), part = terms.reduce((x, y) => x + y, 0);
      return mk({
        en: `Find the sum to infinity of the series ${terms.join(' + ')} + …`, bn: `${terms.join(' + ')} + … অসীম পর্যন্ত ধারাটির যোগফল কত?`,
        ans: s, wrong: [part, (a * den) / num, a * 2 === s ? a * 3 : a * 2],
        steps: [`সাধারণ অনুপাত r = ${terms[1]}/${terms[0]} = ${num}/${den}`, '|r| < 1, তাই অসীম যোগফল = a/(1 − r)', `= ${a}/(1 − ${num}/${den}) = ${a} × ${den}/${den - num}`, `= ${f(s)}`],
        trick: 'অসীম GP (|r| < 1): S = a/(1 − r) — কয়েকটা পদ যোগ করে আন্দাজ কোরো না।',
      });
    },
  },
];

const G = (body, label, h = 170) => `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_DIFF = G(
  `<g font-size="15" fill="currentColor" text-anchor="middle">${[4, 7, 12, 19, 28, 39].map((v, i) => `<text x="${40 + i * 56}" y="35">${v}</text>`).join('')}${[3, 5, 7, 9, 11].map((v, i) => `<text x="${68 + i * 56}" y="85" ${i === 4 ? 'fill="var(--c)"' : ''}>${v}</text>`).join('')}${[2, 2, 2, 2].map((v, i) => `<text x="${96 + i * 56}" y="135" fill="var(--c)">${v}</text>`).join('')}</g><g stroke="currentColor" stroke-width="1" opacity="0.5">${[0, 1, 2, 3, 4].map((i) => `<path d="M${44 + i * 56} 42L${64 + i * 56} 70M${92 + i * 56} 42L${72 + i * 56} 70"/>`).join('')}${[0, 1, 2, 3].map((i) => `<path d="M${72 + i * 56} 92L${92 + i * 56} 120M${120 + i * 56} 92L${100 + i * 56} 120"/>`).join('')}</g><text x="10" y="160" font-size="12" fill="currentColor">২য় স্তরের পার্থক্য স্থির (2) → পরের পার্থক্য 11 → পরের পদ 39</text>`,
  'পার্থক্য সারণি: 4, 7, 12, 19, 28; পার্থক্য 3, 5, 7, 9; দ্বিতীয় পার্থক্য 2',
);

const lessons = [
  {
    t: 'ধারা চেনার প্রথম ধাপ: পার্থক্য পদ্ধতি ও AP', lvl: 1, drill: ['ap', 'apnth', 'apterm'],
    points: [
      'পরপর পদের পার্থক্য (পরের − আগের) লেখো। সমান হলে সমান্তর ধারা (AP)।',
      'পার্থক্য সমান না হলে পার্থক্যগুলোর আবার পার্থক্য নাও (difference table)।',
      'AP-তে n-তম পদ বের করতে (n − 1) বার d যোগ করতে হয়।',
      'পদসংখ্যা গোনার সময় দুই প্রান্তের পদই ধরা হয় — তাই শেষে + 1।',
    ],
    formula: ['tₙ = a + (n − 1)d', 'n = (l − a) / d + 1', 'Sₙ = (n / 2) × (a + l) = (n / 2) × [2a + (n − 1)d]'],
    fig: FIG_DIFF,
    exs: [
      { q: '4, 7, 12, 19, 28, ?', steps: ['পার্থক্য: 3, 5, 7, 9', 'পার্থক্য প্রতিবার 2 বাড়ে, পরের পার্থক্য 11', '28 + 11 = 39'] },
      { q: '7, 11, 15, … ধারার 30-তম পদ ও 7 থেকে 199 পর্যন্ত পদসংখ্যা?', steps: ['a = 7, d = 4', 't₃₀ = 7 + 29 × 4 = 7 + 116 = 123', 'n = (199 − 7) ÷ 4 + 1 = 48 + 1 = 49'] },
    ],
  },
  {
    t: 'অনুপাত পদ্ধতি ও GP', lvl: 1, drill: ['gp', 'divser'],
    points: [
      'সংখ্যাগুলো দ্রুত বাড়লে বা কমলে অনুপাত (পরের ÷ আগের) দেখো।',
      'অনুপাত স্থির হলে গুণোত্তর ধারা (GP); r < 1 হলে ধারা কমে।',
      'অনুপাত নিজেই 1, 2, 3… বা 0.5, 1, 1.5… হলে বাড়ন্ত গুণকের ধারা।',
      'r = 2 হলে প্রথম n পদের যোগফল = 2 × শেষ পদ − প্রথম পদ।',
    ],
    formula: ['tₙ = a × r^(n − 1)', 'Sₙ = a(rⁿ − 1) / (r − 1), r > 1'],
    exs: [
      { q: '3, 6, 12, 24, 48, ?', steps: ['অনুপাত: 6 ÷ 3 = 2, 12 ÷ 6 = 2 …', 'r = 2', '48 × 2 = 96'] },
      { q: '7, 7, 14, 42, 168, ?', steps: ['অনুপাত: × 1, × 2, × 3, × 4', 'পরের গুণক × 5', '168 × 5 = 840'] },
    ],
  },
  {
    t: 'বর্গ, ঘন ও মৌলিক সংখ্যার ধারা', lvl: 1, drill: ['sqc', 'special', 'poly'],
    points: [
      'পদগুলো কোনো পূর্ণবর্গ বা ঘনের কাছাকাছি হলে n² ± k বা n³ ± k।',
      'ঘনের একটু বেশি/কম আর পার্থক্য বাড়ছে (2, 6, 24…)? তাহলে n³ ± n বা n³ ± n²।',
      'অনিয়মিত ছোট পার্থক্য (1, 2, 2, 4, 2, 4…) দেখলে মৌলিক সংখ্যার ধারা।',
      '2, 6, 12, 20, 30 = 1×2, 2×3, 3×4, 4×5, 5×6 (n(n + 1))।',
    ],
    table: [['11² – 15²', '121, 144, 169, 196, 225'], ['16² – 20²', '256, 289, 324, 361, 400'], ['21² – 25²', '441, 484, 529, 576, 625'], ['26² – 30²', '676, 729, 784, 841, 900'], ['1³ – 5³', '1, 8, 27, 64, 125'], ['6³ – 10³', '216, 343, 512, 729, 1000'], ['11³ – 15³', '1331, 1728, 2197, 2744, 3375'], ['মৌলিক (1–50)', '2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47']],
    exs: [
      { q: '3, 10, 29, 66, 127, ?', steps: ['1³ + 2, 2³ + 2, 3³ + 2, 4³ + 2, 5³ + 2', 'পরের পদ = 6³ + 2', '= 216 + 2 = 218'] },
      { q: '10, 30, 68, 130, ?', steps: ['2³ + 2, 3³ + 3, 4³ + 4, 5³ + 5 (n³ + n)', 'পরের পদ = 6³ + 6', '= 216 + 6 = 222'] },
    ],
  },
  {
    t: 'দ্বিতীয় স্তরের পার্থক্য: AP, GP, বর্গ, মৌলিক', lvl: 2, drill: ['diff2', 'diffgp', 'diffsp'],
    points: [
      'পার্থক্যগুলো নিজেরা AP (3, 5, 7, 9) হতে পারে — তখন দ্বিতীয় পার্থক্য স্থির।',
      'পার্থক্যগুলো GP (2, 4, 8, 16) হতে পারে — পরের পার্থক্য আগেরটার × r।',
      'পার্থক্যগুলো বর্গ (4, 9, 16), ঘন (1, 8, 27) বা মৌলিক (2, 3, 5, 7) হতে পারে।',
      'দুই ধাপেও না মিললে × a ± b বা বিকল্প ধারা ভাবো — তিন স্তর পর্যন্ত পার্থক্য নেওয়া বৃথা।',
    ],
    formula: ['tₙ = tₙ₋₁ + dₙ, where dₙ follows its own pattern'],
    exs: [
      { q: '5, 7, 11, 19, 35, ?', steps: ['পার্থক্য: 2, 4, 8, 16 (× 2)', 'পরের পার্থক্য 32', '35 + 32 = 67'] },
      { q: '12, 16, 25, 41, 66, ?', steps: ['পার্থক্য: 4, 9, 16, 25 = 2², 3², 4², 5²', 'পরের পার্থক্য 6² = 36', '66 + 36 = 102'] },
    ],
  },
  {
    t: 'গুণ-যোগ ধারা: × a ± b, বাড়ন্ত যোগ, ÷ ধারা', lvl: 2, drill: ['muladd', 'incmul', 'mulinc', 'mixed', 'divser'],
    points: [
      'পদগুলো প্রায় দ্বিগুণ/তিনগুণ কিন্তু ঠিক নয় → পরের = আগের × a ± b।',
      'বাকি অংশ নিজেই 1, 2, 3… বাড়লে → × 2 + 1, × 2 + 2, × 2 + 3 …',
      'গুণক ও যোগ দুটোই বাড়তে পারে: × 1 + 1, × 2 + 2, × 3 + 3 …',
      'বড় থেকে ছোট হলে ÷ দেখো: ÷ 2, ÷ 3, ÷ 4 … বা ÷ 2 + 1 (উল্টো দিক থেকে × দিয়ে যাচাই সহজ)।',
    ],
    formula: ['tₙ = a × tₙ₋₁ + b', 'tₙ = n × tₙ₋₁ + n'],
    exs: [
      { q: '3, 7, 15, 31, 63, ?', steps: ['3 × 2 + 1 = 7, 7 × 2 + 1 = 15, 15 × 2 + 1 = 31', 'নিয়ম: × 2 + 1', '63 × 2 + 1 = 127'] },
      { q: '2, 5, 12, 27, 58, ?', steps: ['2 × 2 + 1 = 5, 5 × 2 + 2 = 12, 12 × 2 + 3 = 27, 27 × 2 + 4 = 58', 'পরের ধাপ × 2 + 5', '58 × 2 + 5 = 121'] },
      { q: '720, 360, 120, 30, ?', steps: ['÷ 2, ÷ 3, ÷ 4', 'পরের ধাপ ÷ 5', '30 ÷ 5 = 6'] },
    ],
  },
  {
    t: 'বিকল্প ধারা, দুই প্রক্রিয়া ও ফিবোনাচি', lvl: 2, drill: ['alt', 'altop', 'fib', 'altpow'],
    points: [
      'বিকল্প ধারা: ১ম, ৩য়, ৫ম পদ একটা নিয়মে, ২য়, ৪র্থ, ৬ষ্ঠ পদ অন্য নিয়মে।',
      'দুই প্রক্রিয়া: × 2, + 3, × 2, + 3 … — পরপর ধাপে আলাদা কাজ।',
      'পদ একবার বাড়ে একবার কমে (উঠানামা) → প্রায় সবসময় বিকল্প বা দুই-প্রক্রিয়া ধারা।',
      'ফিবোনাচি ধরন: প্রতি পদ = আগের দুই পদের যোগ।',
      'পালাক্রমে ± বর্গ/ঘন: 40, 39, 43, 34, 50 → −1², +2², −3², +4² — পার্থক্যের চিহ্ন বদলায় আর মান 1, 4, 9, 16।',
      'পালাক্রমে দুই যোগ: +18, +36, +18, +36 — দ্বিতীয় যোগটি প্রায়ই প্রথমটার দ্বিগুণ।',
    ],
    formula: ['tₙ = tₙ₋₁ + tₙ₋₂'],
    exs: [
      { q: '4, 8, 11, 22, 25, 50, ?', steps: ['4 × 2 = 8, 8 + 3 = 11, 11 × 2 = 22, 22 + 3 = 25, 25 × 2 = 50', 'পালাক্রমে × 2 ও + 3', '50 + 3 = 53'] },
      { q: '5, 40, 9, 35, 13, 30, ?', steps: ['বিজোড় স্থান: 5, 9, 13 (+ 4)', 'জোড় স্থান: 40, 35, 30 (− 5)', 'পরের পদ বিজোড় স্থানে: 13 + 4 = 17'] },
    ],
  },
  {
    t: 'অনুপস্থিত পদ ও ভুল পদ (Missing / Wrong term)', lvl: 3, drill: ['missing', 'wrong'],
    points: [
      'অনুপস্থিত পদ: যে অংশে কোনো ফাঁক নেই সেখান থেকে নিয়ম বের করো, তারপর ফাঁক পূরণ।',
      'উত্তর বসিয়ে ? -এর পরের পদটাও মেলাও — দুদিক থেকে মিললে তবেই নিশ্চিত।',
      'ভুল পদ: প্রথম 2–3টি পদ থেকে নিয়ম ধরে একে একে মেলাও; যে পদ বদলালে বাকি সব মিলে যায় সেটাই ভুল।',
      'একটা পদ ভুল হলে তার দুই পাশের দুটো পার্থক্যই গোলমাল দেখায় — গোলমালের মাঝের পদটাই ভুল।',
    ],
    exs: [
      { q: 'ভুল পদ: 2, 5, 11, 23, 48, 95', steps: ['নিয়ম × 2 + 1: 2 → 5 → 11 → 23', '23 × 2 + 1 = 47, কিন্তু আছে 48', 'যাচাই: 47 × 2 + 1 = 95 ✓ → ভুল পদ 48'] },
      { q: '5, 11, ?, 47, 95, 191', steps: ['ফাঁকহীন অংশ: 47 × 2 + 1 = 95, 95 × 2 + 1 = 191 → নিয়ম × 2 + 1', 'শুরুতেও মেলে: 5 × 2 + 1 = 11', '? = 11 × 2 + 1 = 23', 'যাচাই: 23 × 2 + 1 = 47 ✓ → উত্তর 23'] },
    ],
  },
  {
    t: 'বেমানান সংখ্যা ও বেমানান জোড়', lvl: 3, drill: ['odd', 'oddpair'],
    points: [
      'তিনটির একটা সাধারণ গুণ খোঁজো: বর্গ, ঘন, মৌলিক, কোনো সংখ্যার গুণিতক, অঙ্কের যোগফল।',
      'সহজ গুণ আগে: জোড়/বিজোড় → বর্গ/ঘন → মৌলিক → 7, 11, 13-এর গুণিতক → অঙ্কের যোগফল।',
      '91 = 7 × 13, 119 = 7 × 17, 133 = 7 × 19, 143 = 11 × 13 — এগুলো দেখতে মৌলিক কিন্তু যৌগিক।',
      'জোড়ার প্রশ্নে (a, b): b = a², a³, a² ± 1, a³ ± 1, a(a + 1) — একটা জোড়া নিয়ম ভাঙে।',
    ],
    exs: [
      { q: 'বেমানান: 121, 169, 225, 290', steps: ['121 = 11², 169 = 13², 225 = 15²', '290 পূর্ণবর্গ নয় (17² = 289)', 'উত্তর: 290'] },
      { q: 'বেমানান জোড়: (4, 65), (5, 126), (6, 216), (3, 28)', steps: ['4³ + 1 = 65, 5³ + 1 = 126, 3³ + 1 = 28', '6³ + 1 = 217, কিন্তু আছে 216', 'উত্তর: (6, 216)'] },
    ],
  },
  {
    t: 'বিশেষ ধারার যোগফল (Σn, Σn², Σn³, telescoping)', lvl: 3, drill: ['apsum', 'gpsum', 'apterm'],
    points: [
      'm থেকে n পর্যন্ত যোগফল = (1 থেকে n) − (1 থেকে m − 1)।',
      'প্রথম n বিজোড় সংখ্যার যোগফল n², প্রথম n জোড় সংখ্যার যোগফল n(n + 1)।',
      '1/(k(k + 1)) = 1/k − 1/(k + 1) — যোগ করলে মাঝের সব কেটে যায়।',
      '"between A and B" — দুই প্রান্তের সংখ্যা ধরবে না।',
      'AP-র দুটি পদ দেওয়া: (q − p)d = Tq − Tp থেকে d, তারপর a = Tp − (p − 1)d।',
      'k-এর গুণিতকের যোগফল: প্রথম ও শেষ গুণিতক বের করো, n = (শেষ − প্রথম)/k + 1, যোগফল = n(প্রথম + শেষ)/2।',
      'অসীম GP (|r| < 1): S∞ = a/(1 − r)।',
    ],
    formula: ['1 + 2 + … + n = n(n + 1) / 2', '1² + 2² + … + n² = n(n + 1)(2n + 1) / 6', '1³ + 2³ + … + n³ = [n(n + 1) / 2]²', '1×2 + 2×3 + … + n(n + 1) = n(n + 1)(n + 2) / 3', 'Tn = a + (n − 1)d, Sn = (n/2)[2a + (n − 1)d]', 'S∞ = a / (1 − r), |r| < 1'],
    exs: [
      { q: '11² + 12² + … + 20² = ?', steps: ['Σ(1…20) = 20 × 21 × 41 ÷ 6 = 2870', 'Σ(1…10) = 10 × 11 × 21 ÷ 6 = 385', '2870 − 385 = 2485'] },
      { q: '100 ও 300-এর মধ্যে 7 দিয়ে বিভাজ্য সংখ্যাগুলোর যোগফল?', steps: ['প্রথম 105, শেষ 294', 'n = (294 − 105) ÷ 7 + 1 = 28', 'S = 28/2 × (105 + 294) = 14 × 399 = 5586'] },
    ],
  },
];

const parse = (s) => String(s || '').split(/[,\s]+/).filter(Boolean).map(Number);

const calcs = [
  {
    id: 'diff', name: 'পার্থক্য সারণি ও পরের পদ', fields: [{ k: 's', l: 'ধারা (কমা দিয়ে)', d: '4, 7, 12, 19, 28', text: true }],
    run: ({ s }) => {
      const t = parse(s);
      if (t.length < 3 || t.some((x) => !isFinite(x))) return null;
      const rows = [t]; while (rows.length < 4 && rows[rows.length - 1].length > 1) rows.push(diffs(rows[rows.length - 1]));
      const steps = rows.slice(1).map((r, i) => `স্তর ${i + 1}-এর পার্থক্য: ${r.map((x) => f(x)).join(', ')}`);
      const lvl = rows.findIndex((r, i) => i > 0 && r.length >= 2 && r.every((x) => x === r[0]));
      if (lvl > 0) {
        let nx = rows[lvl][0];
        for (let i = lvl - 1; i >= 0; i--) nx = rows[i][rows[i].length - 1] + nx;
        return { ans: `পরের পদ ${f(nx)}`, steps: [...steps, `স্তর ${lvl}-এ পার্থক্য স্থির (${f(rows[lvl][0])})`, `নিচ থেকে যোগ করে পরের পদ = ${f(nx)}`] };
      }
      const r = t.slice(1).map((x, i) => (t[i] ? x / t[i] : NaN));
      if (r.every((x) => isFinite(x) && Math.abs(x - r[0]) < 1e-9)) return { ans: `পরের পদ ${f(t[t.length - 1] * r[0])}`, steps: [...steps, `অনুপাত স্থির: ${f(r[0])}`, `পরের পদ = ${f(t[t.length - 1])} × ${f(r[0])} = ${f(t[t.length - 1] * r[0])}`] };
      const d1 = diffs(t), q = d1.slice(1).map((x, i) => (d1[i] ? x / d1[i] : NaN));
      if (q.length >= 2 && q.every((x) => isFinite(x) && Math.abs(x - q[0]) < 1e-9)) {
        const nd = d1[d1.length - 1] * q[0];
        return { ans: `পরের পদ ${f(t[t.length - 1] + nd)}`, steps: [...steps, `পার্থক্যগুলোর অনুপাত স্থির: × ${f(q[0])}`, `পরের পার্থক্য = ${f(nd)}, পরের পদ = ${f(t[t.length - 1] + nd)}`] };
      }
      return { ans: 'পার্থক্য/অনুপাতে স্থির নিয়ম পাওয়া যায়নি', steps: [...steps, 'বর্গ/ঘন ± k, × a + b, বা বিকল্প ধারা পরীক্ষা করো'] };
    },
  },
  {
    id: 'ap', name: 'AP: n-তম পদ ও যোগফল', fields: [{ k: 'a', l: 'প্রথম পদ a', d: 5 }, { k: 'd', l: 'সাধারণ অন্তর d', d: 3 }, { k: 'n', l: 'পদসংখ্যা n', d: 20 }],
    run: ({ a, d, n }) => {
      if (!Number.isInteger(n) || n < 1) return null;
      const tn = a + (n - 1) * d, sn = (n / 2) * (a + tn);
      return { ans: `${n}-তম পদ ${f(tn)}, যোগফল ${f(sn)}`, steps: [`tₙ = a + (n − 1)d = ${f(a)} + ${n - 1} × ${f(d)} = ${f(tn)}`, `Sₙ = n/2 × (a + tₙ) = ${n}/2 × (${f(a)} + ${f(tn)})`, `= ${f(sn)}`] };
    },
  },
  {
    id: 'apn', name: 'AP: শেষ পদ থেকে পদসংখ্যা', fields: [{ k: 'a', l: 'প্রথম পদ a', d: 7 }, { k: 'd', l: 'সাধারণ অন্তর d', d: 4 }, { k: 'l', l: 'শেষ পদ l', d: 199 }],
    run: ({ a, d, l }) => {
      if (!d) return null;
      const n = (l - a) / d + 1;
      if (!Number.isInteger(n) || n < 1) return { ans: `${f(l)} এই ধারার পদ নয়`, steps: [`n = (${f(l)} − ${f(a)}) ÷ ${f(d)} + 1 = ${f(n)}`, 'n পূর্ণসংখ্যা নয়, তাই l ধারার পদ নয়'] };
      return { ans: `পদসংখ্যা ${n}, যোগফল ${f((n * (a + l)) / 2)}`, steps: [`n = (l − a) ÷ d + 1 = (${f(l)} − ${f(a)}) ÷ ${f(d)} + 1 = ${n}`, `S = n/2 × (a + l) = ${n}/2 × ${f(a + l)}`, `= ${f((n * (a + l)) / 2)}`] };
    },
  },
  {
    id: 'gp', name: 'GP: n-তম পদ ও যোগফল', fields: [{ k: 'a', l: 'প্রথম পদ a', d: 3 }, { k: 'r', l: 'সাধারণ অনুপাত r', d: 2 }, { k: 'n', l: 'পদসংখ্যা n', d: 8 }],
    run: ({ a, r, n }) => {
      if (!Number.isInteger(n) || n < 1 || n > 40 || r === 1) return null;
      const tn = a * r ** (n - 1), sn = (a * (r ** n - 1)) / (r - 1);
      return { ans: `${n}-তম পদ ${f(tn)}, যোগফল ${f(sn)}`, steps: [`tₙ = a × r^(n − 1) = ${f(a)} × ${f(r)}^${n - 1} = ${f(tn)}`, `Sₙ = a(rⁿ − 1) ÷ (r − 1) = ${f(a)} × (${f(r ** n)} − 1) ÷ ${f(r - 1)}`, `= ${f(sn)}`] };
    },
  },
  {
    id: 'sums', name: 'Σn, Σn², Σn³ (m থেকে n)', fields: [{ k: 'm', l: 'শুরু m', d: 1 }, { k: 'n', l: 'শেষ n', d: 10 }],
    run: ({ m, n }) => {
      if (!Number.isInteger(m) || !Number.isInteger(n) || m < 1 || n < m) return null;
      const s1 = (x) => (x * (x + 1)) / 2, s2 = (x) => (x * (x + 1) * (2 * x + 1)) / 6, s3 = (x) => s1(x) ** 2;
      const A = s1(n) - s1(m - 1), Bq = s2(n) - s2(m - 1), C = s3(n) - s3(m - 1);
      return { ans: `Σn = ${f(A)}, Σn² = ${f(Bq)}, Σn³ = ${f(C)}`, steps: [`Σn = ${f(s1(n))} − ${f(s1(m - 1))} = ${f(A)}`, `Σn² = ${f(s2(n))} − ${f(s2(m - 1))} = ${f(Bq)}`, `Σn³ = ${f(s3(n))} − ${f(s3(m - 1))} = ${f(C)}`] };
    },
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'প্রতিটি ধারার পেছনে একটা নিয়ম আছে যা আগের পদ (বা পদের ক্রম n) থেকে পরের পদ বানায় — কাজ হলো সেই নিয়ম খুঁজে বের করা।',
    'প্রথম ধাপ সবসময় একই: পরপর পদের পার্থক্য লেখো। পার্থক্য সমান → AP; পার্থক্যের মধ্যে নিয়ম → দ্বিতীয় স্তরের ধারা।',
    'পার্থক্য খুব দ্রুত বাড়লে (প্রায় দ্বিগুণ/তিনগুণ) অনুপাত দেখো: পরের পদ ÷ আগের পদ। অনুপাত প্রায় স্থির হলে × a ± b।',
    'পদগুলো বর্গ/ঘন/মৌলিক সংখ্যার কাছাকাছি হলে সরাসরি n², n³, প্রাইম ± k ভাবো — 1–30-এর বর্গ ও 1–15-এর ঘন মুখস্থ রাখো।',
    'পদ উঠানামা করলে (বাড়ে-কমে) দুটি সম্ভাবনা: বিকল্প পদে দুটি আলাদা ধারা, অথবা পালাক্রমে দুটি প্রক্রিয়া (× ও +, বা +বর্গ ও −বর্গ)।',
    'গুণক বা যোগ্য সংখ্যা যদি 1, 2, 3… করে বাড়ে (× 1, × 2, × 3 বা + 1², + 2²), তাহলে নিয়মে n ঢুকেছে।',
    'Missing term-এ উত্তর বসিয়ে দুদিক মিলিয়ে দেখো; Wrong term-এ প্রথম 2–3টি পদ থেকে নিয়ম বের করে বাকিগুলো যাচাই করো।',
    'Odd one out-এ প্রতিটি সংখ্যার গুণ দেখো: মৌলিক, বর্গ, ঘন, n² ± 1, n(n + 1), অঙ্কের যোগফল, বিভাজ্যতা।',
    'AP: Tn = a + (n − 1)d, Sn = n(a + l)/2; GP: Tn = arⁿ⁻¹, Sn = a(rⁿ − 1)/(r − 1), অসীম S = a/(1 − r)।',
    'বিশেষ যোগফল: Σn = n(n + 1)/2, Σn² = n(n + 1)(2n + 1)/6, Σn³ = [n(n + 1)/2]²; 1/(k(k + 1)) টেলিস্কোপিং।',
  ],
  patterns: [
    P('সমান্তর ধারা (AP)', 'দেখলেই বুঝবে: পরপর পার্থক্য সমান।', ['পার্থক্য d বের করো', 'শেষ পদ + d'], { q: '7, 13, 19, 25, ?', steps: ['পার্থক্য 6', '25 + 6 = 31'] }, ['ap']),
    P('গুণোত্তর ধারা (GP, বাড়ন্ত/কমন্ত)', 'দেখলেই বুঝবে: প্রতি পদ আগের পদের নির্দিষ্ট গুণ বা ভাগ।', ['অনুপাত r = পরের ÷ আগের', 'শেষ পদ × r (বা ÷)'], { q: '1458, 486, 162, 54, ?', steps: ['প্রতিবার ÷ 3', '54 ÷ 3 = 18'] }, ['gp']),
    P('বর্গ ± k', 'দেখলেই বুঝবে: পদগুলো পরপর পূর্ণবর্গের ঠিক ১–৫ বেশি/কম।', ['নিকটতম বর্গ খোঁজো', 'k একই কিনা দেখো'], { q: '50, 65, 82, 101, ?', steps: ['7² + 1, 8² + 1, 9² + 1, 10² + 1', '11² + 1 = 122'] }, ['sqc']),
    P('ঘন ± k', 'দেখলেই বুঝবে: 7, 26, 63, 124 — ঘনের কাছাকাছি।', ['নিকটতম ঘন খোঁজো', 'পরের ঘন ± k'], { q: '7, 26, 63, 124, ?', steps: ['2³ − 1, 3³ − 1, 4³ − 1, 5³ − 1', '6³ − 1 = 215'] }, ['sqc']),
    P('মৌলিক সংখ্যা ও n(n + 1)', 'দেখলেই বুঝবে: পার্থক্য 2, 4, 2, 4, 6… অনিয়মিত, বা 6, 12, 20, 30।', ['মৌলিক কিনা দেখো', 'n(n + 1) = 2, 6, 12, 20, 30, 42…'], { q: '6, 12, 20, 30, ?', steps: ['2×3, 3×4, 4×5, 5×6', '6 × 7 = 42'] }, ['special']),
    P('n³ ± n, n² ± n ধরনের বহুপদী', 'দেখলেই বুঝবে: 0, 6, 24, 60, 120 — দ্রুত বাড়ে কিন্তু ঘন নয়।', ['n³-এর সাথে তুলনা করো', 'বাকি অংশ n বা n² কিনা দেখো'], { q: '0, 6, 24, 60, 120, ?', steps: ['1³ − 1, 2³ − 2, 3³ − 3, …', '6³ − 6 = 210'] }, ['poly']),
    P('পার্থক্যের পার্থক্য (দ্বিতীয় স্তর AP)', 'দেখলেই বুঝবে: প্রথম পার্থক্য সমান নয় কিন্তু সমানভাবে বাড়ে।', ['প্রথম পার্থক্য লেখো', 'তাদের পার্থক্য স্থির কিনা দেখো', 'পরের পার্থক্য বের করে যোগ'], { q: '5, 8, 14, 23, 35, ?', steps: ['পার্থক্য 3, 6, 9, 12', 'পরের পার্থক্য 15', '35 + 15 = 50'] }, ['diff2']),
    P('পার্থক্য GP-তে', 'দেখলেই বুঝবে: পার্থক্য 2, 4, 8, 16 বা 3, 9, 27।', ['পার্থক্যের অনুপাত দেখো', 'পরের পার্থক্য = শেষ × r'], { q: '4, 6, 10, 18, 34, ?', steps: ['পার্থক্য 2, 4, 8, 16', 'পরের 32', '34 + 32 = 66'] }, ['diffgp']),
    P('পার্থক্য বর্গ / ঘন / মৌলিক', 'দেখলেই বুঝবে: পার্থক্য 8, 27, 64… বা 4, 9, 16… বা 2, 3, 5, 7।', ['পার্থক্য লেখো', 'বর্গ/ঘন/মৌলিক চিনে পরেরটা যোগ'], { q: '10, 18, 45, 109, 234, ?', steps: ['পার্থক্য 2³, 3³, 4³, 5³', 'পরের 6³ = 216', '234 + 216 = 450'] }, ['diffsp']),
    P('× a ± b', 'দেখলেই বুঝবে: অনুপাত প্রায় স্থির (≈ 3, ≈ 5, ≈ 7) কিন্তু ঠিক নয়।', ['আগের পদ × a করে দেখো কত বাকি থাকে', 'বাকি স্থির হলে নিয়ম পাওয়া গেল'], { q: '2, 13, 68, 343, ?', steps: ['2 × 5 + 3 = 13, 13 × 5 + 3 = 68', '343 × 5 + 3', '= 1718'] }, ['muladd'], undefined, 'বড় গুণক (× 5, × 7) দেখে ঘাবড়ে যেও না — প্রথম দুটি পদেই নিয়ম ধরা পড়ে।'),
    P('বাড়ন্ত গুণক (× 1, × 2, × 3 …)', 'দেখলেই বুঝবে: প্রথম দুটি পদ সমান বা অনুপাত 1, 2, 3, 4 হয়ে বাড়ে।', ['পরপর অনুপাত লেখো', 'পরের গুণক = শেষ গুণক + 1'], { q: '7, 7, 14, 42, 168, ?', steps: ['× 1, × 2, × 3, × 4', '168 × 5 = 840'] }, ['incmul']),
    P('× a + 1, × a + 2, … (যোগ্য সংখ্যা বাড়ে)', 'দেখলেই বুঝবে: প্রায় দ্বিগুণ হয়, বাড়তি অংশ 1, 2, 3…', ['আগের × 2 থেকে বাড়তি অংশ লেখো', 'বাড়তি অংশের নিয়ম ধরো'], { q: '3, 7, 16, 35, 74, ?', steps: ['× 2 + 1, × 2 + 2, × 2 + 3, × 2 + 4', '74 × 2 + 5 = 153'] }, ['mulinc']),
    P('× n + n বা + n² মিশ্র নিয়ম', 'দেখলেই বুঝবে: 4, 5, 12, 39, 160 বা 5, 6, 10, 19, 35।', ['গুণক/যোগ্য সংখ্যা 1, 2, 3… কিনা দেখো', 'n-কে সূত্রে বসাও'], { q: '4, 5, 12, 39, 160, ?', steps: ['× 1 + 1, × 2 + 2, × 3 + 3, × 4 + 4', '160 × 5 + 5 = 805'] }, ['mixed']),
    P('হ্রাসমান ÷ ধারা', 'দেখলেই বুঝবে: বড় সংখ্যা থেকে ÷ 2, ÷ 3, ÷ 4… বা ÷ a ± b।', ['পরপর ভাগফল দেখো', 'ভাজক বাড়ছে কিনা'], { q: '2880, 1440, 480, 120, ?', steps: ['÷ 2, ÷ 3, ÷ 4', '120 ÷ 5 = 24'] }, ['divser']),
    P('বিকল্প পদে দুটি ধারা', 'দেখলেই বুঝবে: পদ একবার বড়, একবার ছোট — 3, 50, 7, 45, 11, 40।', ['বিজোড় স্থানের পদ আলাদা লেখো', 'জোড় স্থানের পদ আলাদা', 'যেটার পালা তার নিয়মে উত্তর'], { q: '3, 50, 7, 45, 11, 40, ?', steps: ['বিজোড় স্থান: 3, 7, 11 (+4)', 'জোড় স্থান: 50, 45, 40 (−5)', 'পরেরটা বিজোড় স্থানে: 15'] }, ['alt']),
    P('পালাক্রমে দুই প্রক্রিয়া', 'দেখলেই বুঝবে: × 2, + 3, × 2, + 3 … বা + a, + 2a পালাক্রমে।', ['১ম→২য় ও ২য়→৩য় আলাদা প্রক্রিয়া লেখো', 'পরের ধাপ কোন প্রক্রিয়ার পালা দেখো'], { q: '23, 41, 77, 95, 131, ?', steps: ['+18, +36, +18, +36', 'এবার +18', '131 + 18 = 149'] }, ['altop']),
    P('পালাক্রমে ± বর্গ / ± ঘন', 'দেখলেই বুঝবে: পার্থক্য −1, +4, −9, +16 বা −8, +27, −64।', ['পার্থক্য লেখো', 'চিহ্ন বাদে মানগুলো বর্গ/ঘন কিনা দেখো', 'পরের পার্থক্য চিহ্ন সহ'], { q: '40, 39, 43, 34, 50, ?', steps: ['−1², +2², −3², +4²', 'পরেরটা −5²', '50 − 25 = 25'] }, ['altpow']),
    P('ঋণাত্মক পদ সহ ± ঘন', 'দেখলেই বুঝবে: ধারায় হঠাৎ ঋণাত্মক সংখ্যা আসে, তারপর বড় লাফ।', ['পার্থক্যের চিহ্ন ও মান আলাদা লেখো', 'মান 8, 27, 64, 125 → ঘন'], { q: '20, 12, 39, −25, 100, ?', steps: ['−2³, +3³, −4³, +5³', 'পরেরটা −6³ = −216', '100 − 216 = −116'] }, ['altpow']),
    P('ফিবোনাচি ধরন', 'দেখলেই বুঝবে: প্রতি পদ ≈ আগের দুটির যোগ।', ['শেষ দুই পদ যোগ করো', '"+ k" বাড়তি আছে কিনা যাচাই'], { q: '2, 5, 7, 12, 19, ?', steps: ['প্রতি পদ = আগের দুটির যোগ', '12 + 19 = 31'] }, ['fib']),
    P('মাঝের অনুপস্থিত পদ', 'দেখলেই বুঝবে: ধারার মাঝে "?"।', ['জানা পদগুলো থেকে নিয়ম ধরো', 'উত্তর বসাও', 'পরের পদও মেলে কিনা দেখো'], { q: '6, 11, 21, ?, 81, 161', steps: ['× 2 − 1', '21 × 2 − 1 = 41', 'যাচাই: 41 × 2 − 1 = 81 ✓'] }, ['missing']),
    P('ভুল পদ (Wrong term)', 'দেখলেই বুঝবে: "find the wrong number" — একটা পদ নিয়ম ভাঙে।', ['শুরুর 2–3টি পদ থেকে নিয়ম', 'প্রতিটি পদ যাচাই', 'যেটা মেলে না সেটাই উত্তর (পরের পদ ঠিক থাকে)'], { q: '4, 9, 19, 39, 79, 158', steps: ['× 2 + 1', '79 × 2 + 1 = 159', '158 ভুল'] }, ['wrong'], undefined, 'ভুল পদের পরের পদকে ভুল ভাবা — পরের পদ সঠিক মান থেকেই আসে।'),
    P('বেমানান সংখ্যা (গুণ দেখে)', 'দেখলেই বুঝবে: চারটি সংখ্যা, একটি আলাদা।', ['প্রতিটির ধর্ম দেখো: মৌলিক, বর্গ, ঘন, বিভাজ্যতা, অঙ্কের যোগফল', 'তিনটি একই, একটি আলাদা'], { q: '37, 41, 49, 53 — বেমানান কোনটি?', steps: ['37, 41, 53 মৌলিক', '49 = 7²', 'বেমানান 49'] }, ['odd']),
    P('বেমানান ঘন / বর্গ', 'দেখলেই বুঝবে: 64, 125, 216, 300।', ['কোনগুলো পূর্ণ ঘন/বর্গ দেখো'], { q: '64, 125, 216, 300 — বেমানান কোনটি?', steps: ['4³, 5³, 6³', '300 ঘন নয়'] }, ['odd']),
    P('বেমানান জোড়া', 'দেখলেই বুঝবে: (a, b) জোড়া, b = f(a)।', ['প্রথম জোড়া থেকে সম্পর্ক ধরো (n², n³ + 1, n(n + 1)…)', 'বাকিগুলো যাচাই'], { q: '(2, 9), (3, 28), (4, 65), (5, 124) — বেমানান কোনটি?', steps: ['নিয়ম n³ + 1', '5³ + 1 = 126', '(5, 124) বেমানান'] }, ['oddpair']),
    P('AP: কয়টি পদ / কোন পদ', 'দেখলেই বুঝবে: "how many terms", "which term is", "how many 3-digit numbers divisible by k"।', ['n = (l − a)/d + 1', 'গুণিতক: প্রথম ও শেষ গুণিতক বের করো'], { q: 'কয়টি তিন-অঙ্কের সংখ্যা 7 দিয়ে বিভাজ্য?', steps: ['প্রথম 105, শেষ 994', 'n = (994 − 105)/7 + 1', '= 128'] }, ['apnth'], 'n = (l − a)/d + 1'),
    P('AP: দুই পদ থেকে n-তম পদ / যোগফল', 'দেখলেই বুঝবে: "4th term is 17 and 9th term is 37"।', ['(q − p)d = Tq − Tp', 'a = Tp − (p − 1)d', 'Tn বা Sn সূত্রে বসাও'], { q: 'T4 = 17, T9 = 37 হলে T20 = ?', steps: ['5d = 20 → d = 4', 'a = 17 − 12 = 5', 'T20 = 5 + 19 × 4 = 81'] }, ['apterm'], 'Sn = (n/2)[2a + (n − 1)d]'),
    P('গুণিতকের যোগফল', 'দেখলেই বুঝবে: "sum of all numbers between/from A to B divisible by k"।', ['প্রথম ও শেষ গুণিতক', 'পদসংখ্যা n', 'যোগফল = n(প্রথম + শেষ)/2'], { q: '100 থেকে 200-র মধ্যে 9-এর গুণিতকের যোগফল?', steps: ['প্রথম 108, শেষ 198', 'n = 90/9 + 1 = 11', '11 × 306 ÷ 2 = 1683'] }, ['apterm'], undefined, '"between" হলে প্রান্তের সংখ্যা গুণিতক হলেও বাদ।'),
    P('Σn², Σn³ (m থেকে n)', 'দেখলেই বুঝবে: 11² + 12² + … + 20² বা 1³ + … + 10³।', ['1 থেকে n-এর সূত্র', '1 থেকে m − 1 বিয়োগ'], { q: '11² + 12² + … + 20² = ?', steps: ['Σ(1..20) = 20 × 21 × 41/6 = 2870', 'Σ(1..10) = 385', '2870 − 385 = 2485'] }, ['apsum'], 'Σn² = n(n + 1)(2n + 1)/6, Σn³ = [n(n + 1)/2]²'),
    P('GP-র সসীম যোগফল', 'দেখলেই বুঝবে: 2 + 6 + 18 + … + 486।', ['r ও পদসংখ্যা n বের করো', 'S = a(rⁿ − 1)/(r − 1)'], { q: '2 + 6 + 18 + … + 486 = ?', steps: ['r = 3, 2 × 3ⁿ⁻¹ = 486 → n = 6', 'S = 2(3⁶ − 1)/2', '= 728'] }, ['gpsum']),
    P('অসীম GP', 'দেখলেই বুঝবে: পদ ছোট হতে থাকে, শেষে "+ …" (to infinity)।', ['r = দ্বিতীয় ÷ প্রথম (|r| < 1)', 'S = a/(1 − r)'], { q: '54 + 18 + 6 + … = ?', steps: ['r = 1/3', 'S = 54/(2/3)', '= 81'] }, ['apterm'], 'S∞ = a/(1 − r)'),
    P('টেলিস্কোপিং 1/(k(k + 1))', 'দেখলেই বুঝবে: 1/(1×2) + 1/(2×3) + …', ['1/(k(k + 1)) = 1/k − 1/(k + 1)', 'মাঝের পদ কাটে'], { q: '1/(1×2) + … + 1/(19×20) = ?', steps: ['= 1 − 1/20', '= 19/20'] }, ['gpsum']),
    P('দুই লাইনের ধারা (Series I ও II)', 'দেখলেই বুঝবে: একটা ধারা দেওয়া, দ্বিতীয়টি অন্য সংখ্যা দিয়ে শুরু, একই নিয়মে তৃতীয়/চতুর্থ পদ চাই।', ['প্রথম ধারা থেকে নিয়ম বের করো', 'দ্বিতীয় ধারার শুরু থেকে একই নিয়ম চালাও'], { q: '3, 7, 15, 31 যে নিয়মে চলে, সেই নিয়মে 5 থেকে শুরু করলে তৃতীয় পদ কত?', steps: ['নিয়ম × 2 + 1', '5 → 11 → 23', 'তৃতীয় পদ 23'] }),
    P('ভগ্নাংশ ধারা', 'দেখলেই বুঝবে: 1/2, 3/4, 5/8, 7/16 — লব ও হর আলাদা নিয়মে।', ['লবের নিয়ম আলাদা', 'হরের নিয়ম আলাদা'], { q: '1/2, 3/4, 5/8, 7/16, ?', steps: ['লব +2: 9', 'হর × 2: 32', '= 9/32'] }),
  ],
  mistakes: [
    'শুধু প্রথম দুটি পদ দেখে নিয়ম ধরা — অন্তত তিনটি পদে যাচাই করো।',
    'পার্থক্য সমান না হলেই হাল ছেড়ে দেওয়া — দ্বিতীয় স্তরের পার্থক্য ও অনুপাত দুটোই দেখো।',
    'বিকল্প ধারায় পরের পদ কোন উপ-ধারার পালা, তা ভুল করা।',
    'Wrong term-এ ভুল পদের পরের পদকে ভুল ভাবা।',
    'বর্গ/ঘন মুখস্থ না থাকায় n² ± k ধরন চিনতে না পারা।',
    'Σn²-এর সূত্রে (2n + 1) বাদ দেওয়া; Σn³-কে Σn²-এর সাথে গুলিয়ে ফেলা।',
    'AP-তে n = (l − a)/d লিখে +1 ভুলে যাওয়া।',
    '"between" ও "from … to"-এর পার্থক্য না দেখা।',
    'অসীম GP-তে কয়েকটি পদ যোগ করে উত্তর আন্দাজ করা।',
  ],
  revise: [
    'Step 1: differences; Step 2: ratios; Step 3: squares/cubes/primes; Step 4: alternate terms',
    'AP: Tn = a + (n − 1)d, n = (l − a)/d + 1, Sn = n(a + l)/2',
    'GP: Tn = arⁿ⁻¹, Sn = a(rⁿ − 1)/(r − 1), S∞ = a/(1 − r)',
    'Σn = n(n + 1)/2, Σn² = n(n + 1)(2n + 1)/6, Σn³ = [n(n + 1)/2]²',
    'Sum of first n odd numbers = n², first n even numbers = n(n + 1)',
    '1/(k(k + 1)) = 1/k − 1/(k + 1)',
    'Squares: 11² = 121 … 20² = 400, 25² = 625, 30² = 900',
    'Cubes: 6³ = 216, 7³ = 343, 8³ = 512, 9³ = 729, 11³ = 1331, 12³ = 1728',
    'Primes up to 100: 25 টি; 2 একমাত্র জোড় মৌলিক',
    'n(n + 1): 2, 6, 12, 20, 30, 42, 56, 72, 90',
    'Ups and downs ⇒ alternate series or alternating operations',
    'Multiplier/adder growing 1, 2, 3 ⇒ rule involves n',
    'Missing term: check both neighbours; wrong term: next term follows the correct value',
  ],
};

export default { id: 'series', icon: '⋯', en: 'Number Series & Odd One Out', bn: 'সংখ্যা ধারা ও বেমানান সংখ্যা', color: '#57534e', types, lessons, calcs, notes };
