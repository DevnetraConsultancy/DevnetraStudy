import { ri, pick, gcd, fmt as f, mk } from '../util.js';

const RS = [4, 5, 6, 8, 10, 12, 15];
const si = () => {
  const P = ri(2, 80) * 500, R = pick(RS), T = ri(2, 8);
  return { P, R, T, I: (P * R * T) / 100 };
};
// pick P (multiple of `step`) so that P·Π(100 + rᵢ) is divisible by 100ⁿ → exact CI amount
// (for equal rates this also makes every earlier year's amount exact, since gcd(qⁿ, 100ⁿ) = gcd(q, 100)ⁿ)
const ciP = (rates, maxP = 200000) => {
  const num = rates.reduce((a, r) => a * (100 + r), 1), den = 100 ** rates.length, need = den / gcd(num, den);
  const l = (need * 100) / gcd(need, 100), unit = l * 3 <= maxP ? l : need; // prefer round hundreds
  const lo = Math.max(1, Math.ceil(1000 / unit)), hi = Math.max(lo + 4, Math.floor(maxP / unit));
  const P = unit * ri(lo, hi);
  return { P, A: (P * num) / den };
};
// a random multiple of lcm(100, den / gcd(num, den)) → P·num/den is an exact integer
const multP = (num, den, maxP = 300000) => {
  const need = den / gcd(num, den), l = (need * 100) / gcd(need, 100), unit = l * 3 <= maxP ? l : need;
  return unit * ri(Math.max(1, Math.ceil(1000 / unit)), Math.max(Math.ceil(1000 / unit) + 4, Math.floor(maxP / unit)));
};
const ord = (n) => `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' })[n] || 'th'}`;

const types = [
  {
    id: 'si', lvl: 1, bn: 'সরল সুদ বের করা',
    gen() {
      if (Math.random() < 0.3) {
        let P, R, m, I;
        do { P = ri(2, 80) * 500; R = pick(RS); m = pick([3, 4, 6, 8, 9, 10, 15, 18, 30]); I = (P * R * m) / 1200; } while (!Number.isInteger(I));
        return mk({
          en: `Find the simple interest on ₹${f(P)} at ${R}% per annum for ${m} months.`, bn: `₹${f(P)}-এর বার্ষিক ${R}% হারে ${m} মাসের সরল সুদ কত?`,
          ans: I, pre: '₹', wrong: [(P * R * m) / 100, (P * R) / 100, I * 2],
          steps: [`সময় = ${m}/12 বছর`, `SI = P × R × T/100 = ${f(P)} × ${R} × ${m}/(12 × 100)`, `= ₹${f(I)}`],
          trick: 'মাস দেওয়া থাকলে 12 দিয়ে ভাগ করে বছরে আনতে ভুলো না।',
        });
      }
      const { P, R, T, I } = si();
      return mk({
        en: `Find the simple interest on ₹${f(P)} at ${R}% per annum for ${T} years.`, bn: `₹${f(P)}-এর বার্ষিক ${R}% হারে ${T} বছরের সরল সুদ কত?`,
        ans: I, pre: '₹', wrong: [P + I, (P * R) / 100, (P * T) / 100],
        steps: ['SI = P × R × T / 100', `= ${f(P)} × ${R} × ${T} / 100`, `= ₹${f(I)}`],
        trick: `আগে 1 বছরের সুদ (${f(P)}-এর ${R}% = ${f((P * R) / 100)}) বের করে ${T} দিয়ে গুণ করো।`,
      });
    },
  },
  {
    id: 'amt', lvl: 1, bn: 'সুদ-আসল (Amount)',
    gen() {
      const { P, R, T, I } = si();
      return mk({
        en: `Find the amount on ₹${f(P)} at ${R}% per annum simple interest for ${T} years.`, bn: `₹${f(P)}-এর বার্ষিক ${R}% সরল সুদে ${T} বছরের সুদ-আসল কত?`,
        ans: P + I, pre: '₹', wrong: [I, P + (P * R) / 100, P + I / T],
        steps: [`SI = ${f(P)} × ${R} × ${T}/100 = ₹${f(I)}`, `Amount = P + SI = ${f(P)} + ${f(I)}`, `= ₹${f(P + I)}`],
        trick: `এক লাইনে: A = P × (100 + RT)/100 = ${f(P)} × ${100 + R * T}/100।`,
      });
    },
  },
  {
    id: 'rate', lvl: 1, bn: 'সুদের হার বের করা',
    gen() {
      const { P, R, T, I } = si(), amt = Math.random() < 0.4;
      return mk({
        en: amt ? `A sum of ₹${f(P)} amounts to ₹${f(P + I)} in ${T} years at simple interest. Find the rate percent per annum.` : `The simple interest on ₹${f(P)} for ${T} years is ₹${f(I)}. Find the rate of interest per annum.`,
        bn: amt ? `₹${f(P)} সরল সুদে ${T} বছরে ₹${f(P + I)} হয়। বার্ষিক সুদের হার কত?` : `₹${f(P)}-এর ${T} বছরের সরল সুদ ₹${f(I)}। বার্ষিক সুদের হার কত?`,
        ans: R, unit: '%', wrong: [R * T, (I * 100) / P, R + T],
        steps: [...(amt ? [`SI = ${f(P + I)} − ${f(P)} = ₹${f(I)}`] : []), 'R = SI × 100 / (P × T)', `= ${f(I)} × 100 / (${f(P)} × ${T})`, `= ${R}%`],
        trick: `${T} বছরে মোট সুদ আসলের ${R * T}%, তাই বছরে ${R}%।`,
      });
    },
  },
  {
    id: 'time', lvl: 1, bn: 'সময় বের করা',
    gen() {
      const { P, R, T, I } = si();
      return mk({
        en: `In how many years will ₹${f(P)} amount to ₹${f(P + I)} at ${R}% per annum simple interest?`, bn: `বার্ষিক ${R}% সরল সুদে ₹${f(P)} কত বছরে ₹${f(P + I)} হবে?`,
        ans: T, unit: ' years', wrong: [T + 1, ((P + I) * 100) / (P * R), T * 2],
        steps: [`SI = ${f(P + I)} − ${f(P)} = ₹${f(I)}`, 'T = SI × 100 / (P × R)', `= ${f(I)} × 100 / (${f(P)} × ${R}) = ${T} বছর`],
        trick: 'Amount দেওয়া থাকলে আগে আসল বিয়োগ করে সুদ বের করো।',
      });
    },
  },
  {
    id: 'sip', lvl: 1, bn: 'সুদ থেকে আসল',
    gen() {
      const { P, R, T, I } = si(), amt = Math.random() < 0.5;
      return mk({
        en: amt ? `A sum of money amounts to ₹${f(P + I)} in ${T} years at ${R}% per annum simple interest. Find the sum.` : `What sum of money will give ₹${f(I)} as simple interest in ${T} years at ${R}% per annum?`,
        bn: amt ? `একটি টাকা বার্ষিক ${R}% সরল সুদে ${T} বছরে ₹${f(P + I)} হয়। আসল কত?` : `কত টাকায় বার্ষিক ${R}% হারে ${T} বছরে সরল সুদ ₹${f(I)} হবে?`,
        ans: P, pre: '₹', wrong: amt ? [((P + I) * (100 - R * T)) / 100, P + I - (P * R) / 100, I] : [(I * R * T) / 100, (I * 100) / R, (I * 100) / T],
        steps: amt ? [`Amount = P × (100 + RT)/100 = P × ${100 + R * T}/100`, `P = ${f(P + I)} × 100/${100 + R * T}`, `= ₹${f(P)}`] : ['P = SI × 100 / (R × T)', `= ${f(I)} × 100 / (${R} × ${T})`, `= ₹${f(P)}`],
        trick: amt ? `Amount থেকে ${R * T}% কেটে দিলে ভুল — ${R * T}% হলো আসলের উপর।` : 'P = 100 × SI/(R × T)।',
      });
    },
  },
  {
    id: 'ci2', lvl: 1, bn: '2 বছরের চক্রবৃদ্ধি সুদ',
    gen() {
      const r = pick([4, 5, 8, 10, 12, 15, 20, 25]), { P, A } = ciP([r, r]), CI = A - P, askA = Math.random() < 0.35;
      return mk({
        en: `Find the ${askA ? 'amount' : 'compound interest'} on ₹${f(P)} at ${r}% per annum for 2 years, compounded annually.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% চক্রবৃদ্ধি হারে 2 বছরের ${askA ? 'সুদ-আসল' : 'চক্রবৃদ্ধি সুদ'} কত?`,
        ans: askA ? A : CI, pre: '₹', wrong: askA ? [P + (2 * P * r) / 100, CI, A + (P * r) / 100] : [(2 * P * r) / 100, A, (P * r) / 100],
        steps: [`1ম বছরের সুদ = ${f(P)}-এর ${r}% = ${f((P * r) / 100)}`, `2য় বছরের সুদ = ${f((P * (100 + r)) / 100)}-এর ${r}% = ${f((P * (100 + r) * r) / 10000)}`, `CI = ₹${f(CI)}${askA ? `, Amount = ${f(P)} + ${f(CI)} = ₹${f(A)}` : ''}`],
        trick: `2 বছরের effective rate = 2r + r²/100 = ${f(2 * r + (r * r) / 100)}% → ${f(P)}-এর ${f(2 * r + (r * r) / 100)}% = ${f(CI)}।`,
      });
    },
  },
  {
    id: 'ntimes', lvl: 2, bn: 'টাকা n গুণ হওয়া (সরল সুদ)',
    gen() {
      const t = ri(0, 1);
      if (t === 0) {
        const [n, w] = pick([[2, ['doubles itself', 'দ্বিগুণ']], [3, ['triples itself', 'তিনগুণ']], [4, ['becomes 4 times', '4 গুণ']], [5, ['becomes 5 times', '5 গুণ']]]);
        let T, R;
        do { T = ri(4, 40); R = ((n - 1) * 100) / T; } while (!Number.isInteger(R * 100) || ((R * 100) % 25 !== 0));
        return mk({
          en: `${pick(['A sum of money', 'A deposit', 'An amount lent out'])} ${w[0]} in ${T} years at simple interest. Find the rate percent per annum.`, bn: `একটি টাকা সরল সুদে ${T} বছরে ${w[1]} হয়। বার্ষিক সুদের হার কত?`,
          ans: R, unit: '%', wrong: [(n * 100) / T, 100 / T === R ? (n + 1) * 100 / T : 100 / T, R * 2],
          steps: [`${w[1]} মানে সুদ = আসলের ${n - 1} গুণ = ${(n - 1) * 100}%`, `R × T = ${(n - 1) * 100}`, `R = ${(n - 1) * 100}/${T} = ${f(R)}%`],
          trick: 'n গুণ হলে সুদ (n − 1) গুণ — n গুণ ধরাই সাধারণ ভুল।',
        });
      }
      const [a, b] = pick([[2, 3], [2, 4], [2, 5], [3, 5], [3, 7], [4, 7], [2, 6], [3, 9], [2, 7], [4, 10], [5, 9], [3, 4]]), T = ri(2, 15) * (a - 1);
      const T2 = (T * (b - 1)) / (a - 1);
      return mk({
        en: `A sum becomes ${a} times itself in ${T} years at simple interest. In how many years will it become ${b} times itself?`,
        bn: `একটি টাকা সরল সুদে ${T} বছরে ${a} গুণ হয়। কত বছরে ${b} গুণ হবে?`,
        ans: T2, unit: ' years', wrong: [(T * b) / a, T * (b - a), T2 + T],
        steps: [`${a} গুণ → সুদ = ${a - 1}P, লাগে ${T} বছর`, `তাই 1P সুদ হতে লাগে ${T}/${a - 1} = ${f(T / (a - 1))} বছর`, `${b} গুণ → সুদ = ${b - 1}P`, `সময় = ${b - 1} × ${f(T / (a - 1))} = ${f(T2)} বছর`],
        trick: `সময় ∝ (n − 1): T₂ = T × (${b} − 1)/(${a} − 1)।`,
      });
    },
  },
  {
    id: 'diff', lvl: 2, bn: 'CI ও SI-এর পার্থক্য (2 বছর)',
    gen() {
      const r = pick([4, 5, 6, 8, 10, 12, 15, 20]);
      let P;
      do { P = ri(2, 200) * 100; } while ((P * r * r) % 10000);
      const D = (P * r * r) / 10000;
      return mk({
        en: `Find the difference between the compound interest and the simple interest on ₹${f(P)} for 2 years at ${r}% per annum.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% হারে 2 বছরের চক্রবৃদ্ধি সুদ ও সরল সুদের পার্থক্য কত?`,
        ans: D, pre: '₹', wrong: [(P * r) / 100, D * 2, (D * (300 + r)) / 100],
        steps: ['2 বছরে পার্থক্য = 1ম বছরের সুদের উপর 2য় বছরের সুদ', 'Difference = P × (R/100)²', `= ${f(P)} × (${r}/100)² = ₹${f(D)}`],
        trick: `1 বছরের সুদ ${f((P * r) / 100)}; তার ${r}% = ${f(D)} — এটাই পার্থক্য।`,
      });
    },
  },
  {
    id: 'diff3', lvl: 2, bn: 'CI ও SI-এর পার্থক্য (3 বছর)',
    gen() {
      const r = pick([4, 5, 10, 20, 25, 8]);
      const P = multP(r * r * (300 + r), 1000000), D = (P * r * r * (300 + r)) / 1000000;
      if (Math.random() < 0.5) return mk({
        en: `Find the difference between the compound interest and the simple interest on ₹${f(P)} at ${r}% per annum for 3 years.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% হারে 3 বছরের চক্রবৃদ্ধি ও সরল সুদের পার্থক্য কত?`,
        ans: D, pre: '₹', wrong: [(P * r * r) / 10000, (3 * P * r * r) / 10000, D + (P * r) / 100],
        steps: ['3 বছরে Difference = P × (R/100)² × (300 + R)/100', `= ${f(P)} × (${r}/100)² × ${300 + r}/100`, `= ₹${f(D)}`],
        trick: `3 বছরের পার্থক্য = 2 বছরের পার্থক্য × (3 + r/100) = ${f((P * r * r) / 10000)} × ${f((300 + r) / 100)}।`,
      });
      return mk({
        en: `The difference between the compound interest and the simple interest on a sum for 3 years at ${r}% per annum is ₹${f(D)}. Find the sum.`,
        bn: `একটি টাকার বার্ষিক ${r}% হারে 3 বছরের চক্রবৃদ্ধি ও সরল সুদের পার্থক্য ₹${f(D)}। আসল কত?`,
        ans: P, pre: '₹', wrong: [(D * 10000) / (r * r), (D * 10000) / (3 * r * r), P / 2],
        steps: ['D = P × (R/100)² × (300 + R)/100', `${f(D)} = P × ${r * r}/10000 × ${300 + r}/100`, `P = ${f(D)} × 1000000/(${r * r} × ${300 + r}) = ₹${f(P)}`],
        trick: '3 বছরের পার্থক্যে 2 বছরের সূত্র বসালে (D × 100²/r²) ভুল উত্তর আসে।',
      });
    },
  },
  {
    id: 'half', lvl: 2, bn: 'অর্ধ-বার্ষিক চক্রবৃদ্ধি',
    gen() {
      const r = pick([4, 8, 10, 12, 16, 20]), n = pick([2, 2, 3]), h = r / 2, rates = Array(n).fill(h), { P, A } = ciP(rates), CI = A - P;
      const yrs = n === 2 ? '1 year' : '1½ years', yb = n === 2 ? '1 বছরের' : '1½ বছরের', askA = Math.random() < 0.3;
      return mk({
        en: `Find the ${askA ? 'amount' : 'compound interest'} on ₹${f(P)} at ${r}% per annum for ${yrs}, compounded half-yearly.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% হারে ${yb} ${askA ? 'সুদ-আসল' : 'চক্রবৃদ্ধি সুদ'} কত, যদি সুদ ছয় মাস অন্তর যোগ হয়?`,
        ans: askA ? A : CI, pre: '₹', wrong: askA ? [P + (P * r * n) / 200, (P * (100 + r) ** (n / 2)) / 100 ** (n / 2), A + h * 10] : [(P * r * n) / 200, CI + (P * h * h) / 10000, (P * r) / 100],
        steps: [`ছয় মাসে হার = ${r}/2 = ${f(h)}%, মেয়াদ = ${n} half-years`, `A = ${f(P)} × (1 + ${f(h)}/100)^${n}`, `= ₹${f(A)}`, ...(askA ? [] : [`CI = ${f(A)} − ${f(P)} = ₹${f(CI)}`])],
        trick: 'Half-yearly: হার অর্ধেক, সময় দ্বিগুণ।',
      });
    },
  },
  {
    id: 'quarter', lvl: 2, bn: 'ত্রৈমাসিক চক্রবৃদ্ধি',
    gen() {
      const r = pick([8, 16, 20, 40]), q = r / 4, n = pick([2, 3]), { P, A } = ciP(Array(n).fill(q)), CI = A - P;
      const months = n * 3;
      return mk({
        en: `Find the compound interest on ₹${f(P)} at ${r}% per annum for ${months} months, compounded quarterly.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% হারে ${months} মাসের চক্রবৃদ্ধি সুদ কত, যদি সুদ প্রতি তিন মাসে যোগ হয়?`,
        ans: CI, pre: '₹', wrong: [(P * r * months) / 1200, (P * q * n) / 100 + 1, A],
        steps: [`তিন মাসে হার = ${r}/4 = ${f(q)}%, মেয়াদ = ${months}/3 = ${n} quarters`, `A = ${f(P)} × (1 + ${f(q)}/100)^${n} = ₹${f(A)}`, `CI = ${f(A)} − ${f(P)} = ₹${f(CI)}`],
        trick: 'Quarterly: হার ÷ 4, সময় (বছরে) × 4।',
      });
    },
  },
  {
    id: 'varrate', lvl: 2, bn: 'ভিন্ন বছরে ভিন্ন হার',
    gen() {
      const three = Math.random() < 0.4, rates = (three ? [0, 0, 0] : [0, 0]).map(() => pick([4, 5, 8, 10, 12, 15, 20]));
      if (new Set(rates).size === 1) rates[0] = rates[0] === 10 ? 20 : 10;
      const { P, A } = ciP(rates), askCI = Math.random() < 0.5, sumR = rates.reduce((a, b) => a + b, 0);
      return mk({
        en: `Find the ${askCI ? 'compound interest' : 'amount'} on ₹${f(P)} for ${rates.length} years if the rate of interest is ${rates.map((r, i) => `${r}% for the ${ord(i + 1)} year`).join(', ').replace(/, ([^,]*)$/, ' and $1')}, compounded annually.`,
        bn: `₹${f(P)}-এর ${rates.length} বছরের ${askCI ? 'চক্রবৃদ্ধি সুদ' : 'সুদ-আসল'} কত, যদি হার ${rates.map((r, i) => `${i + 1}ম বছরে ${r}%`).join(', ')} হয়?`.replace('2ম', '2য়').replace('3ম', '3য়'),
        ans: askCI ? A - P : A, pre: '₹', wrong: askCI ? [(P * sumR) / 100, A, A - P + (P * rates[0]) / 100] : [P + (P * sumR) / 100, A - P, A + (P * rates[1]) / 100],
        steps: [`A = P × ${rates.map((r) => `(${100 + r}/100)`).join(' × ')}`, `= ${f(P)} × ${rates.map((r) => f((100 + r) / 100)).join(' × ')}`, `= ₹${f(A)}`, ...(askCI ? [`CI = ${f(A)} − ${f(P)} = ₹${f(A - P)}`] : [])],
        trick: 'প্রতি বছর নিজের হারের গুণক — হারগুলো যোগ করে সরল সুদের মতো নেওয়া চলবে না।',
      });
    },
  },
  {
    id: 'two', lvl: 2, bn: 'দুই সময়ের সুদ-আসল (SI)',
    gen() {
      const { P, R } = si();
      let t1, t2;
      do { t1 = ri(2, 6); t2 = ri(3, 10); } while (t2 <= t1);
      const A1 = P + (P * R * t1) / 100, A2 = P + (P * R * t2) / 100, y = (A2 - A1) / (t2 - t1), askR = Math.random() < 0.4;
      return mk({
        en: `A sum amounts to ₹${f(A1)} in ${t1} years and to ₹${f(A2)} in ${t2} years at simple interest. Find the ${askR ? 'rate of interest' : 'sum'}.`,
        bn: `একটি টাকা সরল সুদে ${t1} বছরে ₹${f(A1)} এবং ${t2} বছরে ₹${f(A2)} হয়। ${askR ? 'সুদের হার' : 'আসল'} কত?`,
        ans: askR ? R : P, pre: askR ? '' : '₹', unit: askR ? '%' : '', wrong: askR ? [R + 1, (y * 100) / A1, R * 2] : [A1 - y, A1 - (A2 - A1), A1 - y * t2],
        steps: [`${t2 - t1} বছরের সুদ = ${f(A2)} − ${f(A1)} = ${f(A2 - A1)}`, `1 বছরের সুদ = ₹${f(y)}`, `P = ${f(A1)} − ${t1} × ${f(y)} = ₹${f(P)}`, ...(askR ? [`R = ${f(y)} × 100/${f(P)} = ${R}%`] : [])],
        trick: 'দুই Amount-এর পার্থক্য = মাঝের বছরগুলোর সুদ।',
      });
    },
  },
  {
    id: 'twosums', lvl: 2, bn: 'দুই হারে ভাগ করা টাকা',
    gen() {
      let T, r1, r2, x, I;
      do { T = ri(4, 60) * 1000; r1 = pick([4, 5, 6, 8, 10, 12]); r2 = pick([5, 6, 8, 10, 12, 15]); x = ri(1, T / 1000 - 1) * 1000; I = (x * r1 + (T - x) * r2) / 100; } while (r1 === r2 || !Number.isInteger(I));
      return mk({
        en: `₹${f(T)} is lent out in two parts, one at ${r1}% and the other at ${r2}% simple interest per annum. If the total annual interest is ₹${f(I)}, find the part lent at ${r1}%.`,
        bn: `₹${f(T)} দুই ভাগে ধার দেওয়া হলো — একভাগ বার্ষিক ${r1}% ও অন্যভাগ ${r2}% সরল সুদে। বছরে মোট সুদ ₹${f(I)} হলে ${r1}%-এ দেওয়া অংশ কত?`,
        ans: x, pre: '₹', wrong: [T - x, (I * 100) / (r1 + r2), T / 2],
        steps: [`ধরি ${r1}%-এ x, ${r2}%-এ (${f(T)} − x)`, `${r1}x/100 + ${r2}(${f(T)} − x)/100 = ${f(I)}`, `${f(r2 * T)} − ${Math.abs(r2 - r1)}x = ${f(I * 100)}${r2 > r1 ? '' : ' (চিহ্ন খেয়াল রাখো)'}`, `x = ₹${f(x)}`],
        trick: `Alligation: গড় হার = ${f((I * 100) / T)}%; ভাগের অনুপাত = |${r2} − গড়| : |গড় − ${r1}|।`,
      });
    },
  },
  {
    id: 'ci3', lvl: 2, bn: '3 বছরের সুদ-আসল (CI)',
    gen() {
      const r = pick([5, 10, 20, 4, 25]), { P, A } = ciP([r, r, r]), askCI = Math.random() < 0.4;
      return mk({
        en: `Find the ${askCI ? 'compound interest' : 'amount'} on ₹${f(P)} at ${r}% per annum compound interest for 3 years.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% চক্রবৃদ্ধি হারে 3 বছরের ${askCI ? 'চক্রবৃদ্ধি সুদ' : 'সুদ-আসল'} কত?`,
        ans: askCI ? A - P : A, pre: '₹', wrong: askCI ? [(3 * P * r) / 100, A, A - P - (P * r * r) / 10000] : [P + (3 * P * r) / 100, A - P, (P * (100 + r) ** 2) / 10000],
        steps: ['A = P(1 + r/100)³', `= ${f(P)} × (${100 + r}/100)³`, `= ₹${f(A)}`, ...(askCI ? [`CI = ${f(A)} − ${f(P)} = ₹${f(A - P)}`] : [])],
        trick: `3 বছরের effective rate = 3r + 3r²/100 + r³/10⁴ = ${f(3 * r + (3 * r * r) / 100 + (r * r * r) / 10000)}%।`,
      });
    },
  },
  {
    id: 'findp', lvl: 3, bn: 'পার্থক্য থেকে আসল (2 বছর)',
    gen() {
      const r = pick([4, 5, 6, 8, 10, 12, 15, 20]);
      let P;
      do { P = ri(2, 300) * 100; } while ((P * r * r) % 10000);
      const D = (P * r * r) / 10000, half = Math.random() < 0.3 && r % 2 === 0;
      if (half) {
        const h = r / 2;
        let Q;
        do { Q = ri(2, 300) * 100; } while ((Q * h * h) % 10000);
        const D2 = (Q * h * h) / 10000;
        return mk({
          en: `The difference between the compound interest (compounded half-yearly) and the simple interest on a sum for 1 year at ${r}% per annum is ₹${f(D2)}. Find the sum.`,
          bn: `একটি টাকার বার্ষিক ${r}% হারে 1 বছরের চক্রবৃদ্ধি সুদ (ছয় মাস অন্তর) ও সরল সুদের পার্থক্য ₹${f(D2)}। আসল কত?`,
          ans: Q, pre: '₹', wrong: [(D2 * 10000) / (r * r), (D2 * 100) / h, Q * 2],
          steps: [`Half-yearly: হার ${h}%, 2 half-years`, 'D = P × (h/100)²', `P = ${f(D2)} × 10000/${h * h} = ₹${f(Q)}`],
          trick: '1 বছর half-yearly = 2 পর্যায় — তাই 2 বছরের সূত্রে অর্ধেক হার বসাও।',
        });
      }
      return mk({
        en: `The difference between the compound interest and the simple interest on a sum for 2 years at ${r}% per annum is ₹${f(D)}. Find the sum.`,
        bn: `একটি টাকার বার্ষিক ${r}% হারে 2 বছরের চক্রবৃদ্ধি সুদ ও সরল সুদের পার্থক্য ₹${f(D)}। আসল কত?`,
        ans: P, pre: '₹', wrong: [(D * 100) / r, (D * 10000) / (2 * r * r), P / 2],
        steps: ['D = P × (R/100)²', `${f(D)} = P × ${r * r}/10000`, `P = ${f(D)} × 10000/${r * r} = ₹${f(P)}`],
        trick: `${r}% → (${r}/100)² = ${r * r}/10000; P = D × 10000/${r * r}।`,
      });
    },
  },
  {
    id: 'cirate', lvl: 3, bn: 'দুই সময়ের CI amount থেকে হার/আসল',
    gen() {
      const t = ri(0, 2), r = pick([5, 10, 20, 25, 10, 20]);
      if (t === 0) {
        const n = ri(2, 3), { P, A: Y } = ciP(Array(n + 1).fill(r), 100000), X = (Y * 100) / (100 + r);
        return mk({
          en: `A sum becomes ₹${f(X)} in ${n} years and ₹${f(Y)} in ${n + 1} years at compound interest. Find the rate percent per annum.`,
          bn: `একটি টাকা চক্রবৃদ্ধি সুদে ${n} বছরে ₹${f(X)} এবং ${n + 1} বছরে ₹${f(Y)} হয়। বার্ষিক সুদের হার কত?`,
          ans: r, unit: '%', wrong: [((Y - X) * 100) / Y, r / 2, ((Y - X) * 100) / (X * n)],
          steps: [`পরপর দুই বছরের পার্থক্য = ${f(Y)} − ${f(X)} = ₹${f(Y - X)}`, `এটা ${f(X)}-এর উপর এক বছরের সুদ`, `R = ${f(Y - X)}/${f(X)} × 100 = ${r}%`],
          trick: 'CI-তে পরের বছরের সুদ হয় আগের বছরের Amount-এর উপর — তাই আগের Amount দিয়ে ভাগ।',
        });
      }
      if (t === 1) {
        const r2 = pick([5, 10, 20, 25]), m = pick([1, 2, 3]), { P, A: Y } = ciP(Array(m + 2).fill(r2), 150000), X = (P * (100 + r2) ** m) / 100 ** m;
        return mk({
          en: `A sum of money invested at compound interest amounts to ₹${f(X)} in ${m} year${m > 1 ? 's' : ''} and to ₹${f(Y)} in ${m + 2} years. Find the rate of interest per annum.`,
          bn: `চক্রবৃদ্ধি সুদে বিনিয়োগ করা একটি টাকা ${m} বছরে ₹${f(X)} এবং ${m + 2} বছরে ₹${f(Y)} হয়। বার্ষিক সুদের হার কত?`,
          ans: r2, unit: '%', wrong: [((Y - X) * 100) / (2 * X), r2 * 2, ((Y - X) * 100) / Y],
          steps: [`2 বছরে গুণক = ${f(Y)}/${f(X)} = ${f(Y / X)}`, `(1 + R/100)² = ${f(Y / X)} → 1 + R/100 = ${f((100 + r2) / 100)}`, `R = ${r2}%`],
          trick: 'দুই amount-এর অনুপাত = (1 + R/100)^(সময়ের পার্থক্য) — বর্গমূল নাও।',
        });
      }
      const { P, A } = ciP([r, r, r]), A2 = (P * (100 + r) ** 2) / 10000;
      return mk({
        en: `A sum amounts to ₹${f(A2)} in 2 years and to ₹${f(A)} in 3 years at compound interest. Find the sum.`,
        bn: `একটি টাকা চক্রবৃদ্ধি সুদে 2 বছরে ₹${f(A2)} ও 3 বছরে ₹${f(A)} হয়। আসল কত?`,
        ans: P, pre: '₹', wrong: [A2 - (A - A2) * 2, A2 - (A - A2), (P * (100 + r)) / 100],
        steps: [`রেট = (${f(A)} − ${f(A2)})/${f(A2)} × 100 = ${r}%`, `P = ${f(A2)} ÷ (${100 + r}/100)²`, `= ₹${f(P)}`],
        trick: 'আগে পরপর দুই amount থেকে হার, তারপর উল্টো দিকে ভাগ করে আসল। SI-র মতো বিয়োগ করলে ভুল।',
      });
    },
  },
  {
    id: 'cip', lvl: 3, bn: 'CI থেকে আসল / নির্দিষ্ট বছরের সুদ',
    gen() {
      const r = pick([5, 10, 20, 4, 8, 25]), br = Math.random();
      if (br < 0.25 && r % 2 === 0) {
        const { P, A } = ciP([r, r]), CI = A - P, SI = (2 * P * r) / 100;
        return mk({
          en: `The compound interest on a sum for 2 years at ${r}% per annum is ₹${f(CI)}. Find the simple interest on the same sum for double the time at half the rate per annum.`,
          bn: `একটি টাকার বার্ষিক ${r}% হারে 2 বছরের চক্রবৃদ্ধি সুদ ₹${f(CI)}। একই টাকার দ্বিগুণ সময়ে অর্ধেক হারে সরল সুদ কত?`,
          ans: SI, pre: '₹', wrong: [SI * 2, CI, SI / 2],
          steps: [`CI (2 yr) = P × ${f(2 * r + (r * r) / 100)}%`, `P = ${f(CI)} × 100/${f(2 * r + (r * r) / 100)} = ₹${f(P)}`, `নতুন সময় 4 বছর, হার ${r / 2}% → R × T = ${2 * r}`, `SI = ${f(P)} × ${2 * r}/100 = ₹${f(SI)}`],
          trick: 'দ্বিগুণ সময় × অর্ধেক হার = একই R × T — তাই উত্তর 2 বছরের SI-র সমান।',
        });
      }
      if (br < 0.5) {
        const { P, A } = ciP([r, r]), CI = A - P, SI = (2 * P * r) / 100;
        return mk({
          en: `The compound interest and the simple interest on a sum for 2 years at the same rate are ₹${f(CI)} and ₹${f(SI)} respectively. Find the rate of interest per annum.`,
          bn: `একই হারে একটি টাকার 2 বছরের চক্রবৃদ্ধি সুদ ₹${f(CI)} এবং সরল সুদ ₹${f(SI)}। বার্ষিক সুদের হার কত?`,
          ans: r, unit: '%', wrong: [((CI - SI) * 100) / SI, r * 2, ((CI - SI) * 100) / CI],
          steps: [`পার্থক্য = ${f(CI)} − ${f(SI)} = ₹${f(CI - SI)}`, `1 বছরের SI = ${f(SI)} ÷ 2 = ₹${f(SI / 2)}`, `পার্থক্য = 1 বছরের সুদের উপর 1 বছরের সুদ`, `R = ${f(CI - SI)} ÷ ${f(SI / 2)} × 100 = ${r}%`],
          trick: 'R = 2(CI − SI)/SI × 100 — পার্থক্যকে পুরো SI দিয়ে ভাগ করলে হার অর্ধেক আসবে।',
        });
      }
      if (br < 0.75) {
        const { P, A } = ciP([r, r]), CI = A - P;
        return mk({
          en: `The compound interest on a sum for 2 years at ${r}% per annum is ₹${f(CI)}. Find the simple interest on the same sum for the same period at the same rate.`,
          bn: `একটি টাকার বার্ষিক ${r}% হারে 2 বছরের চক্রবৃদ্ধি সুদ ₹${f(CI)}। একই টাকার একই হারে একই সময়ের সরল সুদ কত?`,
          ans: (2 * P * r) / 100, pre: '₹', wrong: [CI - (P * r) / 100, CI, CI + (P * r * r) / 10000],
          steps: [`CI (2 yr) = P × (2r + r²/100)% = P × ${f(2 * r + (r * r) / 100)}%`, `P = ${f(CI)} × 100/${f(2 * r + (r * r) / 100)} = ₹${f(P)}`, `SI = ${f(P)} × ${r} × 2/100 = ₹${f((2 * P * r) / 100)}`],
          trick: `শর্টকাট: SI = CI × 2r/(2r + r²/100) = CI × 200/(200 + r)।`,
        });
      }
      const n = pick([2, 3]), { P } = ciP(Array(n).fill(r)), An1 = (P * (100 + r) ** (n - 1)) / 100 ** (n - 1), I = (An1 * r) / 100;
      return mk({
        en: `Find the compound interest for the ${ord(n)} year on ₹${f(P)} at ${r}% per annum, compounded annually.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% চক্রবৃদ্ধি হারে কেবল ${n}-তম বছরের সুদ কত?`,
        ans: I, pre: '₹', wrong: [(P * r) / 100, (P * r * n) / 100, I + (P * r) / 100],
        steps: [`${n - 1} বছর শেষে amount = ${f(P)} × (${100 + r}/100)^${n - 1} = ₹${f(An1)}`, `${n}-তম বছরের সুদ = ${f(An1)}-এর ${r}%`, `= ₹${f(I)}`],
        trick: 'n-তম বছরের সুদ = (n − 1) বছর শেষের amount-এর উপর এক বছরের সুদ।',
      });
    },
  },
  {
    id: 'cidouble', lvl: 3, bn: 'CI-তে n গুণ হওয়া',
    gen() {
      const [k, w, wb] = pick([[2, 'doubles itself', 'দ্বিগুণ'], [3, 'becomes 3 times', '3 গুণ'], [4, 'becomes 4 times', '4 গুণ'], [5, 'becomes 5 times', '5 গুণ']]);
      const n = ri(2, 20), m = pick([2, 3, 4]), tgt = k ** m;
      return mk({
        en: `${pick(['A sum of money', 'An investment', 'A deposit'])} placed at compound interest ${w} in ${n} years. In how many years will it become ${tgt} times itself?`,
        bn: `চক্রবৃদ্ধি সুদে একটি টাকা ${n} বছরে ${wb} হয়। কত বছরে সেটা ${tgt} গুণ হবে?`,
        ans: n * m, unit: ' years', wrong: [(n * tgt) / k, (n * (tgt - 1)) / (k - 1), n * m + n],
        steps: [`${n} বছরে গুণক ${k}`, `${tgt} = ${k}^${m}`, `তাই সময় = ${m} × ${n} = ${n * m} বছর`],
        trick: 'CI-তে গুণক গুণ হয়, সময় যোগ হয়: kᵐ গুণ হতে m × n বছর। (SI-র মতো (n − 1) নিয়ম খাটে না।)',
      });
    },
  },
  {
    id: 'instSI', lvl: 3, bn: 'কিস্তি (সরল সুদ)',
    gen() {
      let n, r, x, A;
      do { n = pick([2, 3, 4, 5]); r = pick([4, 5, 6, 8, 10, 12, 15]); x = ri(2, 100) * 100; A = (x * (100 * n + (r * n * (n - 1)) / 2)) / 100; } while (!Number.isInteger(A));
      return mk({
        en: `What equal annual instalment will discharge a debt of ₹${f(A)} due in ${n} years at ${r}% per annum simple interest?`,
        bn: `বার্ষিক ${r}% সরল সুদে ${n} বছর পরে প্রাপ্য ₹${f(A)} ঋণ কোন সমান বার্ষিক কিস্তিতে শোধ হবে?`,
        ans: x, pre: '₹', wrong: [A / n, (A * 100) / (n * (100 + r * n)), x + (x * r) / 100],
        steps: [`প্রতিটি কিস্তি x; শেষ কিস্তিতে সুদ নেই, আগেরগুলো যথাক্রমে ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(', ')} বছর সুদ পায়`, `মোট = ${n}x + x × ${r}/100 × (${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')}) = x × (${n} + ${f((r * n * (n - 1)) / 200)})`, `x = ${f(A)}/${f(n + (r * n * (n - 1)) / 200)}`, `= ₹${f(x)}`],
        trick: `Formula: x = 100A / (100n + r·n(n − 1)/2)।`,
      });
    },
  },
  {
    id: 'instCI', lvl: 3, bn: 'কিস্তি (চক্রবৃদ্ধি সুদ)',
    gen() {
      const r = pick([4, 5, 10, 20, 25]), n = pick([2, 2, 3]), g = gcd(100 + r, 100), b = (100 + r) / g, a = 100 / g;
      const k = ri(1, Math.max(1, Math.floor(200000 / (n === 2 ? b * b : b * b * b)))), x = (n === 2 ? b * b : b * b * b) * k, P = (n === 2 ? a * (a + b) : a * (a * a + a * b + b * b)) * k;
      return mk({
        en: `A sum of ₹${f(P)} is borrowed at ${r}% per annum compound interest and is to be repaid in ${n} equal annual instalments. Find the value of each instalment.`,
        bn: `বার্ষিক ${r}% চক্রবৃদ্ধি সুদে ₹${f(P)} ধার নেওয়া হলো, যা ${n}টি সমান বার্ষিক কিস্তিতে শোধ করতে হবে। প্রতিটি কিস্তি কত?`,
        ans: x, pre: '₹', wrong: [(P * (100 + n * r)) / (100 * n), P / n, (P * (100 + r)) / (100 * n)],
        steps: [`প্রতিটি কিস্তির present value: x × (${a}/${b}), x × (${a}/${b})²${n === 3 ? `, x × (${a}/${b})³` : ''}`, `P = x × ${n === 2 ? `${a}(${b} + ${a})/${b}²` : `${a}(${b}² + ${a}·${b} + ${a}²)/${b}³`} = x × ${n === 2 ? a * (a + b) : a * (a * a + a * b + b * b)}/${n === 2 ? b * b : b * b * b}`, `x = ${f(P)} × ${n === 2 ? b * b : b * b * b}/${n === 2 ? a * (a + b) : a * (a * a + a * b + b * b)}`, `= ₹${f(x)}`],
        trick: `${r}% = ${a}/${b}-এর ভগ্নাংশে ভাবো: প্রতিটা কিস্তিকে আজকের মূল্যে (÷ ${b}/${a}) আনো, যোগফল = ধার।`,
      });
    },
  },
  {
    id: 'effrate', lvl: 3, bn: 'কার্যকর বার্ষিক হার (Effective rate)',
    gen() {
      const t = Math.random() < 0.6;
      if (t) {
        const r = pick([4, 6, 8, 10, 12, 14, 16, 18, 20, 24]), e = ((100 + r / 2) ** 2 - 10000) / 100;
        return mk({
          en: `A bank pays ${r}% per annum interest compounded half-yearly. What is the effective annual rate of interest?`,
          bn: `একটি ব্যাংক বার্ষিক ${r}% সুদ দেয়, ছয় মাস অন্তর চক্রবৃদ্ধি। কার্যকর বার্ষিক সুদের হার কত?`,
          ans: e, unit: '%', wrong: [r, r / 2, r + (r * r) / 100],
          steps: [`ছয় মাসে ${f(r / 2)}%, বছরে 2 বার`, `Effective = ${f(r / 2)} + ${f(r / 2)} + (${f(r / 2)} × ${f(r / 2)})/100`, `= ${f(e)}%`],
          trick: 'দুটো পরপর বৃদ্ধি: a + b + ab/100 — এখানে a = b = r/2।',
        });
      }
      const r = pick([10, 20]), m = pick([2, 3]);
      let P;
      do { P = ri(2, 200) * 100; } while ((P * (100 + r) ** m) % 100 ** m);
      const ciA = (P * (100 + r) ** m) / 100 ** m - P, siA = (P * r * m) / 100;
      return mk({
        en: `A sum of ₹${f(P)} is invested for ${m} years at ${r}% per annum. How much more interest is earned with annual compounding than with simple interest?`,
        bn: `₹${f(P)} বার্ষিক ${r}% হারে ${m} বছরের জন্য রাখা হলো। সরল সুদের তুলনায় বার্ষিক চক্রবৃদ্ধিতে কত বেশি সুদ পাওয়া যাবে?`,
        ans: ciA - siA, pre: '₹', wrong: [(P * r * r) / 10000, ciA, siA],
        steps: [`CI = ${f(P)} × (${100 + r}/100)^${m} − ${f(P)} = ₹${f(ciA)}`, `SI = ${f(P)} × ${r} × ${m}/100 = ₹${f(siA)}`, `পার্থক্য = ₹${f(ciA - siA)}`],
        trick: m === 2 ? 'P(r/100)² — এক লাইনে।' : 'P(r/100)²(300 + r)/100 — 3 বছরের সূত্র।',
      });
    },
  },
  {
    id: 'depr', lvl: 3, bn: 'অবচয় ও উল্টো চক্রবৃদ্ধি',
    gen() {
      const r = pick([5, 10, 20, 25, 15]), n = pick([2, 3]);
      let V;
      do { V = ri(4, 300) * 1000; } while ((V * (100 - r) ** n) % 100 ** n);
      const F = (V * (100 - r) ** n) / 100 ** n, item = pick([['machine', 'মেশিন'], ['car', 'গাড়ি'], ['tractor', 'ট্রাক্টর']]);
      if (Math.random() < 0.5) return mk({
        en: `The present value of a ${item[0]} is ₹${f(F)}. Its value depreciates at ${r}% per annum. What was its value ${n} years ago?`,
        bn: `একটি ${item[1]}-র বর্তমান মূল্য ₹${f(F)}। প্রতি বছর এর মূল্য ${r}% কমে। ${n} বছর আগে এর মূল্য কত ছিল?`,
        ans: V, pre: '₹', wrong: [(F * (100 + r) ** n) / 100 ** n, (F * 100) / (100 - n * r), F + (F * n * r) / 100],
        steps: [`বর্তমান = আগের × (1 − ${r}/100)^${n}`, `আগের = ${f(F)} ÷ (${100 - r}/100)^${n}`, `= ₹${f(V)}`],
        trick: `উল্টো দিকে যেতে ${r}% যোগ করলে ভুল — (${100 - r}/100)^${n} দিয়ে ভাগ করতে হবে।`,
      });
      return mk({
        en: `A ${item[0]} worth ₹${f(V)} depreciates at ${r}% per annum. Find the total depreciation in ${n} years.`,
        bn: `₹${f(V)} মূল্যের একটি ${item[1]}-র মূল্য প্রতি বছর ${r}% কমে। ${n} বছরে মোট কত মূল্য কমবে?`,
        ans: V - F, pre: '₹', wrong: [(V * r * n) / 100, F, (V * r) / 100],
        steps: [`${n} বছর পর মূল্য = ${f(V)} × (${100 - r}/100)^${n} = ₹${f(F)}`, `মোট অবচয় = ${f(V)} − ${f(F)}`, `= ₹${f(V - F)}`],
        trick: 'অবচয় সরল সুদের মতো নয় — প্রতি বছর কমে যাওয়া মূল্যের উপর।',
      });
    },
  },
  {
    id: 'ciratio', lvl: 3, bn: '3 ও 2 বছরের পার্থক্যের অনুপাত',
    gen() {
      const r = pick([2, 4, 5, 6, 8, 10, 12, 15, 20, 25]), g = gcd(300 + r, 100), a = (300 + r) / g, b = 100 / g;
      if (Math.random() < 0.5) return mk({
        en: `The ratio of the difference between compound interest and simple interest for 3 years to that for 2 years on the same sum at the same rate is ${a} : ${b}. Find the rate of interest per annum.`,
        bn: `একই টাকায় একই হারে 3 বছরের (CI − SI) এবং 2 বছরের (CI − SI)-এর অনুপাত ${a} : ${b}। বার্ষিক সুদের হার কত?`,
        ans: r, unit: '%', wrong: [(a * 100) / b - 200, r * 2, r + 5],
        steps: ['D₃ / D₂ = (300 + R)/100', `(300 + R)/100 = ${a}/${b}`, `300 + R = ${f((a * 100) / b)} → R = ${r}%`],
        trick: 'D₃ : D₂ = (300 + R) : 100 — মুখস্থ রাখলে এক লাইনে।',
      });
      const n2 = 10000 / gcd(r * r, 10000), n3 = 1000000 / gcd(r * r * (300 + r), 1000000), nn = (n2 * n3) / gcd(n2, n3);
      const P = multP(1, nn);
      const D2 = (P * r * r) / 10000, D3 = (P * r * r * (300 + r)) / 1000000;
      return mk({
        en: `The difference between CI and SI on a sum for 2 years at ${r}% per annum is ₹${f(D2)}. What will be the difference for 3 years at the same rate?`,
        bn: `একটি টাকার বার্ষিক ${r}% হারে 2 বছরের CI ও SI-এর পার্থক্য ₹${f(D2)}। একই হারে 3 বছরের পার্থক্য কত হবে?`,
        ans: D3, pre: '₹', wrong: [(3 * D2) / 2, D2 * 3, D2 + (D2 * r) / 100],
        steps: ['D₃ = D₂ × (300 + R)/100', `= ${f(D2)} × ${300 + r}/100`, `= ₹${f(D3)}`],
        trick: 'আসল বের করারও দরকার নেই — D₂ থেকে সরাসরি D₃।',
      });
    },
  },
  {
    id: 'sirate', lvl: 2, bn: 'SI-তে হার বদল, ধাপে হার, হার = সময়',
    gen() {
      const k = ri(0, 2);
      if (k === 0) {
        let P, x, T, y;
        do { P = ri(4, 120) * 500; x = pick([1, 2, 3, 4, 5]); T = ri(2, 8); y = (P * x * T) / 100; } while (!Number.isInteger(y));
        const up = Math.random() < 0.6;
        return mk({
          en: `A sum was put at simple interest at a certain rate for ${T} years. Had it been put at ${x}% ${up ? 'higher' : 'lower'} rate, it would have fetched ₹${f(y)} ${up ? 'more' : 'less'}. Find the sum.`,
          bn: `একটি টাকা নির্দিষ্ট হারে ${T} বছরের জন্য সরল সুদে রাখা হলো। হার ${x}% ${up ? 'বেশি' : 'কম'} হলে ₹${f(y)} ${up ? 'বেশি' : 'কম'} সুদ পাওয়া যেত। টাকাটি কত?`,
          ans: P, pre: '₹', wrong: [(y * 100) / x, (y * 100) / T, (y * 100 * T) / x],
          steps: [`সুদের পার্থক্য আসে শুধু ${x}% হারের পার্থক্য থেকে`, `P × ${x} × ${T}/100 = ${f(y)}`, `P = ${f(y)} × 100/(${x} × ${T})`, `= ₹${f(P)}`],
          trick: 'আসল হার জানার দরকারই নেই: P = সুদের পার্থক্য × 100 ÷ (হারের পার্থক্য × সময়)।',
        });
      }
      if (k === 1) {
        let P, r1, r2, t1, t2, I;
        do { P = ri(4, 200) * 100; r1 = pick([4, 5, 6, 8, 10]); r2 = r1 + pick([2, 3, 4, 5]); t1 = ri(2, 4); t2 = ri(2, 5); I = (P * (r1 * t1 + r2 * t2)) / 100; } while (!Number.isInteger(I));
        const s = r1 * t1 + r2 * t2;
        return mk({
          en: `A man borrowed a sum at ${r1}% per annum simple interest for the first ${t1} years and at ${r2}% per annum for the period beyond ${t1} years. If he paid a total interest of ₹${f(I)} at the end of ${t1 + t2} years, find the sum borrowed.`,
          bn: `এক ব্যক্তি প্রথম ${t1} বছর বার্ষিক ${r1}% এবং তার পরের সময় বার্ষিক ${r2}% সরল সুদে টাকা ধার নিলেন। ${t1 + t2} বছর শেষে মোট সুদ ₹${f(I)} দিলে ধারের টাকা কত?`,
          ans: P, pre: '₹', wrong: [(I * 100) / (r2 * (t1 + t2)), (I * 100) / (r1 * (t1 + t2)), (I * 100) / (r1 * t1 + r2 * (t1 + t2))],
          steps: [`প্রথম ${t1} বছরে সুদ = P × ${r1} × ${t1}/100 = ${r1 * t1}% of P`, `পরের ${t2} বছরে সুদ = P × ${r2} × ${t2}/100 = ${r2 * t2}% of P`, `মোট = ${s}% of P = ${f(I)}`, `P = ${f(I)} × 100/${s} = ₹${f(P)}`],
          trick: `"beyond ${t1} years" মানে বাকি ${t2} বছর — পুরো ${t1 + t2} বছরে ${r2}% ধরলে ভুল।`,
        });
      }
      const T = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]), g = gcd(T * T, 100), a = (T * T) / g, b = 100 / g;
      const frE = b === 1 ? (a === 1 ? 'equal to the sum' : `${a} times the sum`) : `${a}/${b} of the sum`, frB = b === 1 ? (a === 1 ? 'আসলের সমান' : `আসলের ${a} গুণ`) : `আসলের ${a}/${b} অংশ`;
      return mk({
        en: `The simple interest on a sum of money is ${frE}, and the rate percent per annum is numerically equal to the number of years. Find the rate of interest.`,
        bn: `একটি টাকার সরল সুদ ${frB}, এবং বার্ষিক সুদের হার (%) সংখ্যায় বছরের সংখ্যার সমান। সুদের হার কত?`,
        ans: T, unit: '%', wrong: [T * T, T + 2, T * 2],
        steps: ['ধরি হার = x%, সময় = x বছর', `SI/P = x × x/100 = ${a}/${b}`, `x² = ${a}/${b} × 100 = ${T * T}`, `x = ${T} → হার ${T}%`],
        trick: 'R = T হলে SI/P = R²/100 — তাই R = √(100 × SI/P)।',
      });
    },
  },
  {
    id: 'siparts', lvl: 2, bn: 'দুই ভাগে সমান সুদ / সমান amount (SI)',
    gen() {
      if (Math.random() < 0.55) {
        let r1, t1, r2, t2, a, b;
        do { r1 = pick([4, 5, 6, 8, 9, 10, 12]); t1 = ri(2, 8); r2 = pick([4, 5, 6, 8, 9, 10, 12]); t2 = ri(2, 8); const g = gcd(r2 * t2, r1 * t1); a = (r2 * t2) / g; b = (r1 * t1) / g; } while (a === b || a + b > 40);
        const u = 100 * ri(1, Math.max(2, Math.floor(1000 / (a + b)))), S = (a + b) * u, X = a * u;
        return mk({
          en: `₹${f(S)} is divided into two parts such that the simple interest on the first part for ${t1} years at ${r1}% per annum equals the simple interest on the second part for ${t2} years at ${r2}% per annum. Find the first part.`,
          bn: `₹${f(S)}-কে দুই ভাগ করা হলো যাতে প্রথম ভাগের ${t1} বছরে বার্ষিক ${r1}% হারে সরল সুদ, দ্বিতীয় ভাগের ${t2} বছরে বার্ষিক ${r2}% হারে সরল সুদের সমান হয়। প্রথম ভাগ কত?`,
          ans: X, pre: '₹', wrong: [S - X, (S * r1) / (r1 + r2), (S * t1) / (t1 + t2), S / 2],
          steps: [`সুদ সমান: x × ${r1} × ${t1} = y × ${r2} × ${t2}`, `x : y = ${r2 * t2} : ${r1 * t1} = ${a} : ${b}`, `x = ${f(S)} × ${a}/${a + b}`, `= ₹${f(X)}`],
          trick: 'সুদ সমান হলে ভাগ ∝ 1/(R × T) — যার R × T কম, তার ভাগ বড়।',
        });
      }
      let r, t1, t2, a, b;
      do { r = pick([4, 5, 6, 8, 10, 12, 15]); t1 = ri(1, 6); t2 = ri(2, 8); const p = 100 + r * t2, q = 100 + r * t1, g = gcd(p, q); a = p / g; b = q / g; } while (t2 <= t1 || a + b > 120);
      const u = 10 * ri(1, Math.max(2, Math.floor(20000 / (a + b)))), S = (a + b) * u, X = a * u;
      return mk({
        en: `₹${f(S)} is lent out in two parts at ${r}% per annum simple interest such that the amount of the first part after ${t1} year${t1 > 1 ? 's' : ''} equals the amount of the second part after ${t2} years. Find the first part.`,
        bn: `₹${f(S)} দুই ভাগে বার্ষিক ${r}% সরল সুদে ধার দেওয়া হলো, যাতে প্রথম ভাগের ${t1} বছরের সুদ-আসল দ্বিতীয় ভাগের ${t2} বছরের সুদ-আসলের সমান হয়। প্রথম ভাগ কত?`,
        ans: X, pre: '₹', wrong: [S - X, (S * t2) / (t1 + t2), S / 2],
        steps: [`x × (100 + ${r * t1})/100 = y × (100 + ${r * t2})/100`, `x : y = ${100 + r * t2} : ${100 + r * t1} = ${a} : ${b}`, `x = ${f(S)} × ${a}/${a + b}`, `= ₹${f(X)}`],
        trick: 'Amount সমান হলে যে ভাগ কম সময় সুদ পায় সেটাকেই বড় হতে হবে।',
      });
    },
  },
  {
    id: 'instpart', lvl: 2, bn: 'SI ঋণ: আংশিক শোধের পর শেষ কিস্তি',
    gen() {
      let P, r, a, b, X;
      do { P = ri(20, 200) * 100; r = pick([4, 5, 6, 8, 10, 12, 15]); a = ri(2, 5) * Math.round(P / 1000) * 100; b = ri(2, 5) * Math.round(P / 1000) * 100; X = (P * (100 + 3 * r) - a * (100 + 2 * r) - b * (100 + r)) / 100; } while (a <= 0 || b <= 0 || X < P / 10);
      const red = ((((P * (100 + r)) / 100 - a) * (100 + r)) / 100 - b) * (100 + r) / 100;
      return mk({
        en: `A man borrows ₹${f(P)} at ${r}% per annum simple interest and clears the debt in 3 years. He pays ₹${f(a)} at the end of the 1st year and ₹${f(b)} at the end of the 2nd year. How much must he pay at the end of the 3rd year? (Each payment earns simple interest till the end of the 3rd year.)`,
        bn: `এক ব্যক্তি বার্ষিক ${r}% সরল সুদে ₹${f(P)} ধার নিয়ে 3 বছরে শোধ করেন। 1ম বছরের শেষে ₹${f(a)} ও 2য় বছরের শেষে ₹${f(b)} দেন। 3য় বছরের শেষে কত দিতে হবে? (প্রতিটি কিস্তি 3য় বছরের শেষ পর্যন্ত সরল সুদ পায়।)`,
        ans: X, pre: '₹', wrong: [(P * (100 + 3 * r)) / 100 - a - b, red, (P * (100 + 3 * r) - (a + b) * (100 + r)) / 100],
        steps: [`3 বছর শেষে ঋণের মূল্য = ${f(P)} × ${100 + 3 * r}/100 = ₹${f((P * (100 + 3 * r)) / 100)}`, `1ম কিস্তির মূল্য (2 বছর সুদ) = ${f(a)} × ${100 + 2 * r}/100 = ₹${f((a * (100 + 2 * r)) / 100)}`, `2য় কিস্তির মূল্য (1 বছর সুদ) = ${f(b)} × ${100 + r}/100 = ₹${f((b * (100 + r)) / 100)}`, `শেষ কিস্তি = ${f((P * (100 + 3 * r)) / 100)} − ${f((a * (100 + 2 * r)) / 100)} − ${f((b * (100 + r)) / 100)} = ₹${f(X)}`],
        trick: 'সব টাকা একই দিনে (3য় বছরের শেষে) এনে মেলাও — আগের কিস্তিগুলোও ততদিন সুদ পায়।',
      });
    },
  },
  {
    id: 'cieqshare', lvl: 3, bn: 'CI-তে ভাগ: ভিন্ন বয়সে সমান amount',
    gen() {
      const r = pick([4, 5, 10, 20, 25]), d = pick([1, 2, 2]), num = (100 + r) ** d, den = 100 ** d, g = gcd(num, den), a = num / g, b = den / g;
      const k = ri(1, Math.max(3, Math.floor(300000 / (a + b)))), S = (a + b) * k;
      const Y = ri(8, 20), E = Y + d, Tg = E + ri(3, 10), elder = Math.random() < 0.6, ans = elder ? a * k : b * k;
      const [who, whob] = pick([['brothers', 'দুই ভাইয়ের'], ['sisters', 'দুই বোনের']]);
      return mk({
        en: `₹${f(S)} is divided between two ${who} aged ${E} years and ${Y} years. Each invests the share at ${r}% per annum compound interest, compounded annually, so that both receive equal amounts on reaching the age of ${Tg} years. Find the share of the ${elder ? 'elder' : 'younger'} one.`,
        bn: `₹${f(S)} ${E} বছর ও ${Y} বছর বয়সী ${whob} মধ্যে ভাগ করা হলো। প্রত্যেকে নিজের ভাগ বার্ষিক ${r}% চক্রবৃদ্ধি সুদে রাখল, যাতে ${Tg} বছর বয়সে দুজনে সমান টাকা পায়। ${elder ? 'বড়' : 'ছোট'}জনের ভাগ কত?`,
        ans, pre: '₹', wrong: [elder ? b * k : a * k, S / 2, (S * (elder ? 100 + r * d : 100)) / (200 + r * d)],
        steps: [`বড়জন ${Tg - E} বছর, ছোটজন ${Tg - Y} বছর সুদ পাবে`, `x(1 + ${r}/100)^${Tg - E} = y(1 + ${r}/100)^${Tg - Y}`, `x : y = (${100 + r}/100)^${d} = ${a} : ${b}`, `${elder ? 'বড়' : 'ছোট'}জনের ভাগ = ${f(S)} × ${elder ? a : b}/${a + b} = ₹${f(ans)}`],
        trick: 'শুধু বয়সের পার্থক্যটাই ঘাত হয় — বড়জন কম বছর সুদ পায় বলে তার ভাগ বড়।',
      });
    },
  },
  {
    id: 'halfann', lvl: 3, bn: 'Half-yearly বনাম yearly CI-র পার্থক্য',
    gen() {
      const [r, n, P0, d0] = pick([[20, 1, 100, 1], [40, 1, 25, 1], [10, 1, 400, 1], [20, 2, 10000, 241], [40, 2, 625, 71], [10, 2, 160000, 881]]);
      const k = ri(1, Math.max(2, Math.floor(400000 / P0))), P = P0 * k, D = d0 * k, coef = String(d0 / P0), yr = n === 1 ? '1 year' : '2 years', yb = n === 1 ? '1 বছরে' : '2 বছরে';
      const st = [`Yearly গুণক = (1 + ${r}/100)^${n}; half-yearly গুণক = (1 + ${r / 2}/100)^${2 * n}`, `পার্থক্য = P × [(${f(1 + r / 200)})^${2 * n} − (${f(1 + r / 100)})^${n}]`, `= P × ${coef}`];
      if (Math.random() < 0.6) return mk({
        en: `A sum is invested for ${yr} at ${r}% per annum compound interest. It would fetch ₹${f(D)} more if the interest were compounded half-yearly instead of annually. Find the sum.`,
        bn: `একটি টাকা বার্ষিক ${r}% চক্রবৃদ্ধি সুদে ${yb} রাখা হলো। বার্ষিকের বদলে ছয় মাস অন্তর চক্রবৃদ্ধি হলে ₹${f(D)} বেশি পাওয়া যেত। টাকাটি কত?`,
        ans: P, pre: '₹', wrong: [(D * 10000) / (r * r), (D * 100) / r, P * 2],
        steps: [...st, `P = ${f(D)} ÷ ${coef} = ₹${f(P)}`],
        trick: n === 1 ? '1 বছরে পার্থক্য = P(r/200)² — 2 বছরের CI−SI সূত্রে অর্ধেক হার বসানোর মতো।' : 'গুণকের পার্থক্য দশমিকে লিখে নাও (20% → 0.0241); তারপর এক ভাগেই উত্তর।',
      });
      return mk({
        en: `Find the difference between the compound interest on ₹${f(P)} for ${yr} at ${r}% per annum when compounded half-yearly and when compounded annually.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% হারে ${yb} ছয় মাস অন্তর চক্রবৃদ্ধি ও বার্ষিক চক্রবৃদ্ধি সুদের পার্থক্য কত?`,
        ans: D, pre: '₹', wrong: [(P * r * r) / 40000, (P * r * r) / 10000, D * 2],
        steps: [...st, `= ${f(P)} × ${coef} = ₹${f(D)}`],
        trick: 'দুই amount আলাদা বের করে বিয়োগ না করে, গুণকের পার্থক্য × P — অনেক দ্রুত।',
      });
    },
  },
  {
    id: 'cifrac', lvl: 3, bn: 'ভগ্নাংশ বছরে CI (যেমন 2½ বছর)',
    gen() {
      let r, m;
      do { r = pick([4, 8, 10, 12, 16, 20]); m = pick([3, 6, 9]); } while ((r * m) % 12);
      const n = pick([1, 2]), q = (r * m) / 12, { P, A } = ciP([...Array(n).fill(r), q]), CI = A - P;
      const tE = m === 6 ? `${n}½ years` : `${n} year${n > 1 ? 's' : ''} ${m} months`, tB = m === 6 ? `${n}½ বছরের` : `${n} বছর ${m} মাসের`;
      const full = (P * (100 + r) ** (n + 1)) / 100 ** (n + 1) - P;
      return mk({
        en: `Find the compound interest on ₹${f(P)} at ${r}% per annum for ${tE}, interest being compounded annually.`,
        bn: `₹${f(P)}-এর বার্ষিক ${r}% হারে ${tB} চক্রবৃদ্ধি সুদ কত (বার্ষিক চক্রবৃদ্ধি)?`,
        ans: CI, pre: '₹', wrong: [full, (P * r * (n + m / 12)) / 100, A],
        steps: [`পূর্ণ ${n} বছর: গুণক (${100 + r}/100)^${n}`, `বাকি ${m} মাসে হার = ${r} × ${m}/12 = ${q}%`, `A = ${f(P)} × (${100 + r}/100)^${n} × (${100 + q}/100) = ₹${f(A)}`, `CI = ${f(A)} − ${f(P)} = ₹${f(CI)}`],
        trick: 'ভগ্নাংশ বছরের জন্য হার আনুপাতিক (r × মাস/12) — পূর্ণ বছরের ঘাত (power)-এ ভগ্নাংশ বসাবে না।',
      });
    },
  },
];

const lessons = [
  {
    t: 'সরল সুদ (Simple Interest)', lvl: 1, drill: ['si', 'amt', 'rate', 'time', 'sip'],
    points: [
      'Principal (P, আসল): যে টাকা ধার দেওয়া/নেওয়া হয়। Rate (R, হার): বছরে প্রতি ₹100-তে সুদ।',
      'সরল সুদে প্রতি বছর শুধু আসলের উপর সুদ হয় — প্রতি বছরের সুদ সমান।',
      'Amount (A, সুদ-আসল) = P + SI।',
      'সময় মাসে থাকলে ÷ 12, দিনে থাকলে ÷ 365।',
    ],
    formula: ['SI = P × R × T / 100', 'A = P + SI = P × (100 + R·T) / 100', 'R = SI × 100 / (P × T)', 'T = SI × 100 / (P × R)', 'P = SI × 100 / (R × T)'],
    exs: [
      { q: '₹5000-এর 8% হারে 3 বছরের সরল সুদ?', steps: ['1 বছর = 400', '3 বছর = ₹1200'] },
      { q: '₹6000 সরল সুদে 5 বছরে ₹7800 হয়। হার?', steps: ['SI = 1800', 'R = 1800 × 100/(6000 × 5) = 6%'] },
    ],
  },
  {
    t: 'সরল সুদের শর্টকাট', lvl: 2, drill: ['ntimes', 'two', 'twosums', 'sirate', 'siparts'],
    points: [
      'টাকা T বছরে n গুণ হলে: R × T = (n − 1) × 100।',
      'n₁ গুণ হতে T₁ বছর লাগলে n₂ গুণ হতে T₂ = T₁ × (n₂ − 1)/(n₁ − 1)।',
      'দুই সময়ের Amount দিলে বিয়োগ করে মাঝের বছরগুলোর সুদ পাওয়া যায়।',
      'দুই হারে ভাগ করা টাকায় alligation বা একটা চলক ধরে সমীকরণ।',
      'সমান কিস্তি (SI): x = 100A/(100n + r·n(n − 1)/2)।',
      'হার x% বেশি হলে y টাকা বেশি সুদ: P = 100y/(x·T) — আসল হার লাগে না।',
      'দুই ভাগে সমান সুদ: ভাগ ∝ 1/(R × T); সমান amount: ভাগ ∝ 1/(100 + R·T)।',
    ],
    formula: ['R × T = (n − 1) × 100', 'T₂ = T₁ × (n₂ − 1)/(n₁ − 1)', 'Instalment (SI) x = 100·A / (100·n + r·n(n − 1)/2)'],
    exs: [
      { q: 'একটি টাকা 8 বছরে দ্বিগুণ হয় (SI)। হার?', steps: ['দ্বিগুণ → সুদ = 100%', 'বছরে 100/8 = 12.5%'] },
      { q: '3 বছরে ₹6800, 5 বছরে ₹7600 (SI)। আসল?', steps: ['2 বছরের সুদ = 800 → 1 বছর = 400', 'P = 6800 − 1200 = ₹5600'] },
    ],
  },
  {
    t: 'চক্রবৃদ্ধি সুদ (Compound Interest)', lvl: 1, drill: ['ci2', 'ci3', 'varrate', 'cifrac'],
    points: [
      'প্রতি বছরের সুদ আসলের সাথে যোগ হয়ে পরের বছরের আসল হয় — "সুদের উপর সুদ"।',
      'এটা আসলে শতকরার পরপর বৃদ্ধি (successive %)।',
      '2 বছরের effective rate = 2r + r²/100: 10% → 21%, 20% → 44%, 5% → 10.25%।',
      '3 বছরের: 10% → 33.1%, 20% → 72.8%, 5% → 15.7625%।',
      'ভগ্নাংশ পদ্ধতি: 10% = 1/10 → গুণক 11/10; 2 বছরে 121/100।',
      'ভগ্নাংশ বছর (যেমন 2½ বছর, বার্ষিক চক্রবৃদ্ধি): শেষ অর্ধেক বছরে হার R/2 — A = P(1 + R/100)²(1 + R/200)।',
    ],
    formula: ['A = P × (1 + R/100)ⁿ', 'CI = A − P', 'A = P × (1 + R₁/100)(1 + R₂/100)(1 + R₃/100) (different rates)'],
    table: [['5%', '10.25% (2 yr), 15.7625% (3 yr)'], ['10%', '21% (2 yr), 33.1% (3 yr)'], ['20%', '44% (2 yr), 72.8% (3 yr)'], ['25%', '56.25% (2 yr), 95.3125% (3 yr)']],
    exs: [
      { q: '₹10,000-এর 10% হারে 2 বছরের CI?', steps: ['2 বছরে 21%', 'CI = ₹2100'] },
      { q: '₹5000, 1ম বছর 10%, 2য় বছর 20%। Amount?', steps: ['5000 × 1.1 × 1.2', '= ₹6600'] },
    ],
  },
  {
    t: 'অর্ধ-বার্ষিক ও ত্রৈমাসিক চক্রবৃদ্ধি', lvl: 2, drill: ['half', 'quarter', 'effrate', 'halfann'],
    points: [
      'Half-yearly: হার ÷ 2, সময় × 2।',
      'Quarterly: হার ÷ 4, সময় × 4।',
      'Effective annual rate (half-yearly) = r + r²/400।',
      'n-তম বছরের সুদ = (n − 1) বছর শেষের amount × r/100।',
    ],
    formula: ['Half-yearly: A = P × (1 + R/200)^(2T)', 'Quarterly: A = P × (1 + R/400)^(4T)', 'Effective rate = (1 + R/200)² − 1'],
    exs: [
      { q: '₹8000-এর 10% হারে 1 বছরের CI (half-yearly)?', steps: ['5% করে 2 পর্যায়', '8000 × 1.05² = 8820', 'CI = ₹820'] },
    ],
  },
  {
    t: 'CI ও SI-এর পার্থক্য', lvl: 2, drill: ['diff', 'diff3', 'findp', 'ciratio', 'cip'],
    points: [
      '1 বছরে CI = SI (বার্ষিক চক্রবৃদ্ধিতে)।',
      '2 বছরে পার্থক্য = 1ম বছরের সুদের উপর 2য় বছরের সুদ = P(R/100)²।',
      '3 বছরে পার্থক্য = P(R/100)²(300 + R)/100।',
      'D₃ : D₂ = (300 + R) : 100।',
      '2 বছরের CI ও SI দুটোই দেওয়া থাকলে: R = 2(CI − SI)/SI × 100।',
    ],
    formula: ['D₂ = P × (R/100)²', 'D₃ = P × (R/100)² × (300 + R)/100', 'D₃ / D₂ = (300 + R) / 100'],
    exs: [
      { q: '₹8000-এর 5% হারে 2 বছরের CI − SI?', steps: ['8000 × (5/100)²', '= ₹20'] },
      { q: '10% হারে 3 বছরের পার্থক্য ₹62। আসল?', steps: ['62 = P × 1/100 × 310/100', 'P = 62 × 10000/310 = ₹2000'] },
    ],
  },
  {
    t: 'দুই সময়ের Amount থেকে হার ও আসল (CI)', lvl: 3, drill: ['cirate', 'cidouble', 'cieqshare'],
    points: [
      'পরপর দুই বছরের amount: R = (A₂ − A₁)/A₁ × 100।',
      'n ও n + k বছরের amount: (1 + R/100)ᵏ = A₂/A₁।',
      'হার পাওয়ার পর আসল = A ÷ (1 + R/100)ⁿ।',
      'CI-তে টাকা n বছরে k গুণ হলে mn বছরে kᵐ গুণ।',
    ],
    formula: ['R = (A₂ − A₁) / A₁ × 100 (consecutive years)', '(1 + R/100)ᵏ = A₂ / A₁', 'k times in n years ⇒ kᵐ times in m·n years'],
    exs: [
      { q: '3 বছরে ₹7800, 5 বছরে ₹11232 (CI)। হার?', steps: ['(1 + R/100)² = 11232/7800 = 1.44', '1 + R/100 = 1.2', 'R = 20%'] },
      { q: 'CI-তে 5 বছরে দ্বিগুণ। কত বছরে 8 গুণ?', steps: ['8 = 2³', '3 × 5 = 15 বছর'] },
    ],
  },
  {
    t: 'কিস্তি (Instalments) ও অবচয়', lvl: 3, drill: ['instSI', 'instpart', 'instCI', 'depr'],
    points: [
      'CI-তে সমান বার্ষিক কিস্তি x: ধার = প্রতিটা কিস্তির present value-র যোগফল।',
      'R% = a/b ভগ্নাংশে লিখে (b = 100 + R বাদে সরল রূপ): P = x(a/b) + x(a/b)² (+ x(a/b)³)।',
      'অবচয় (depreciation): মূল্য = P(1 − R/100)ⁿ; উল্টো দিকে যেতে ÷ করো।',
      'Population-ও একই সূত্র: বৃদ্ধি হলে +, হ্রাস হলে −।',
    ],
    formula: ['P = x / (1 + R/100) + x / (1 + R/100)² + …', 'Depreciated value = P × (1 − R/100)ⁿ'],
    exs: [
      { q: '10% CI-তে ₹2100 ধার, 2টি সমান বার্ষিক কিস্তি। প্রতিটি?', steps: ['present value: x × 10/11 + x × 100/121 = x × 210/121', 'x = 2100 × 121/210', '= ₹1210'] },
      { q: '₹50,000-এর মেশিন বছরে 10% অবচয়। 2 বছর পর মূল্য?', steps: ['50000 × 0.9 × 0.9', '= ₹40,500'] },
    ],
  },
];

const calcs = [
  {
    id: 'si', name: 'সরল সুদ', fields: [{ k: 'p', l: 'আসল (P)', d: 5000 }, { k: 'r', l: 'হার % (R)', d: 8 }, { k: 't', l: 'সময়, বছর (T)', d: 3 }],
    run: ({ p, r, t }) => ({ ans: `SI ₹${f((p * r * t) / 100)}, A ₹${f(p + (p * r * t) / 100)}`, steps: ['SI = P × R × T / 100', `= ${f(p)} × ${f(r)} × ${f(t)} / 100 = ₹${f((p * r * t) / 100)}`, `Amount = ₹${f(p + (p * r * t) / 100)}`] }),
  },
  {
    id: 'ci', name: 'চক্রবৃদ্ধি সুদ (বছর ধরে)', fields: [{ k: 'p', l: 'আসল (P)', d: 10000 }, { k: 'r', l: 'হার % (R)', d: 10 }, { k: 'n', l: 'বছর (পূর্ণসংখ্যা)', d: 3 }],
    run: ({ p, r, n }) => {
      if (!Number.isInteger(n) || n < 1 || n > 50) return null;
      const steps = [];
      let a = p;
      for (let i = 1; i <= n; i++) { const it = (a * r) / 100; steps.push(`${i} বছর: সুদ = ${f(a)} × ${f(r)}% = ${f(it)} → ${f(a + it)}`); a += it; }
      steps.push(`CI = ${f(a)} − ${f(p)} = ₹${f(a - p)}`);
      return { ans: `A ₹${f(a)}, CI ₹${f(a - p)}`, steps };
    },
  },
  {
    id: 'rate', name: 'সুদের হার (SI)', fields: [{ k: 'p', l: 'আসল (P)', d: 6000 }, { k: 'i', l: 'সরল সুদ (SI)', d: 1800 }, { k: 't', l: 'সময়, বছর (T)', d: 5 }],
    run: ({ p, i, t }) => (p * t === 0 ? null : { ans: f((i * 100) / (p * t)) + '%', steps: ['R = SI × 100 / (P × T)', `= ${f(i)} × 100 / (${f(p)} × ${f(t)})`, `= ${f((i * 100) / (p * t))}%`] }),
  },
  {
    id: 'diff', name: 'CI − SI (2 ও 3 বছর)', fields: [{ k: 'p', l: 'আসল (P)', d: 8000 }, { k: 'r', l: 'হার % (R)', d: 5 }],
    run: ({ p, r }) => {
      const d2 = (p * r * r) / 10000, d3 = (d2 * (300 + r)) / 100;
      return { ans: `2 বছর ₹${f(d2)}, 3 বছর ₹${f(d3)}`, steps: ['D₂ = P × (R/100)²', `= ${f(p)} × (${f(r)}/100)² = ₹${f(d2)}`, `D₃ = D₂ × (300 + R)/100 = ₹${f(d3)}`] };
    },
  },
  {
    id: 'inst', name: 'CI-তে সমান কিস্তি (2 বা 3)', fields: [{ k: 'p', l: 'ধার (P)', d: 2100 }, { k: 'r', l: 'হার % (R)', d: 10 }, { k: 'n', l: 'কিস্তির সংখ্যা', d: 2 }],
    run: ({ p, r, n }) => {
      if (!Number.isInteger(n) || n < 1 || n > 30 || r <= -100) return null;
      const v = 100 / (100 + r);
      let s = 0;
      for (let i = 1; i <= n; i++) s += v ** i;
      return { ans: `₹${f(p / s)}`, steps: [`প্রতিটি কিস্তির present value-গুণক = (100/${f(100 + r)})ⁱ`, `যোগফল = ${f(s)}`, `কিস্তি = ${f(p)} ÷ ${f(s)} = ₹${f(p / s)}`] };
    },
  },
];

const notes = {
  concept: [
    'সুদ হলো টাকা ধার দেওয়ার ভাড়া: P = আসল (Principal), R = বার্ষিক হার %, T = বছর, A = P + সুদ।',
    'সরল সুদে (SI) প্রতি বছর সুদ হয় শুধু আসলের উপর — তাই প্রতি বছরের সুদ সমান, SI ∝ P × R × T।',
    'চক্রবৃদ্ধিতে (CI) প্রতি বছরের শেষে সুদ আসলে যোগ হয় — পরের বছরের সুদ আগের amount-এর উপর (সুদের উপর সুদ)।',
    'মূল mental model: SI-র amount সমান্তর ধারা (AP) — প্রতি বছর সমান টাকা বাড়ে; CI-র amount গুণোত্তর ধারা (GP) — প্রতি বছর সমান অনুপাতে বাড়ে।',
    'তাই SI-র প্রশ্নে দুই amount-এর বিয়োগ নাও, CI-র প্রশ্নে দুই amount-এর ভাগ (অনুপাত) নাও।',
    'CI আসলে successive % বৃদ্ধি: 2 বছরে effective rate = 2r + r²/100।',
    '1ম বছরে CI = SI; 2য় বছর থেকে CI বেশি, আর পার্থক্যটা "সুদের উপর সুদ"।',
    'হারকে ভগ্নাংশে ভাবো: 10% = 1/10 → গুণক 11/10, 20% → 6/5, 25% → 5/4, 5% → 21/20, 12.5% → 9/8, 4% → 26/25।',
    'Half-yearly মানে হার ÷ 2 ও পর্যায় × 2; quarterly মানে হার ÷ 4 ও পর্যায় × 4।',
    'কিস্তির অঙ্কে সব টাকাকে একই সময়-বিন্দুতে (আজ বা শেষ দিনে) এনে সমান করো — একই দিনের টাকাই শুধু তুলনা করা যায়।',
    'অবচয় (depreciation) বা জনসংখ্যা হ্রাস = উল্টো CI: মূল্য × (1 − R/100)ⁿ।',
  ],
  patterns: [
    { name: 'SI ও Amount (মূল সূত্র)', identify: 'দেখলেই বুঝবে: P, R, T দেওয়া — SI বা amount চাওয়া।', method: ['SI = P × R × T/100', 'Amount = P + SI', 'আগে 1 বছরের সুদ বের করে T দিয়ে গুণ করলে মুখে মুখে হয়'], shortcut: 'A = P × (100 + RT)/100', ex: { q: '₹6,500-এর বার্ষিক 8% হারে 4 বছরের সরল সুদ ও সুদ-আসল কত?', steps: ['1 বছরের সুদ = 6500 × 8/100 = 520', '4 বছরে = 520 × 4 = ₹2,080', 'Amount = 6500 + 2080 = ₹8,580'] }, types: ['si', 'amt'] },
    { name: 'হার, সময় বা আসল বের করা', identify: 'দেখলেই বুঝবে: চারটের (P, R, T, SI/A) তিনটে দেওয়া, একটা চাওয়া।', method: ['Amount দেওয়া থাকলে আগে SI = A − P', 'R = 100·SI/(P·T), T = 100·SI/(P·R), P = 100·SI/(R·T)', 'আসল চাইলে আর amount দেওয়া থাকলে: P = 100A/(100 + RT)'], trap: 'Amount থেকে সরাসরি RT% কেটে দিলে ভুল — RT% আসলের উপর, amount-এর উপর নয়।', ex: { q: '₹4,800 সরল সুদে 4 বছরে ₹5,760 হয়। বার্ষিক হার কত?', steps: ['SI = 5760 − 4800 = ₹960', 'R = 960 × 100/(4800 × 4)', '= 5%'] }, types: ['rate', 'time', 'sip'] },
    { name: 'মাস বা দিনে সময়', identify: 'দেখলেই বুঝবে: "8 months", "73 days", অথবা দুটো তারিখ।', method: ['মাস → ÷ 12, দিন → ÷ 365', 'তারিখ দিলে সাধারণত প্রথম দিন বাদ, শেষ দিন ধরা হয় (প্রশ্নে "both days included" থাকলে দুটোই)', '73 দিন = 1/5 বছর, 146 দিন = 2/5 বছর — মনে রাখলে হিসাব সহজ'], ex: { q: '₹14,600-এর বার্ষিক 10% হারে 73 দিনের সরল সুদ কত?', steps: ['73 দিন = 73/365 = 1/5 বছর', 'SI = 14600 × 10 × 1/(5 × 100)', '= ₹292'] }, types: ['si'] },
    { name: 'টাকা n গুণ হওয়া (SI)', identify: 'দেখলেই বুঝবে: "doubles / triples / becomes 4 times itself" এবং simple interest।', method: ['n গুণ মানে সুদ = (n − 1) × P', 'R × T = (n − 1) × 100', 'এক গুণ থেকে অন্য গুণ: সময় ∝ (n − 1)'], shortcut: 'T₂ = T₁ × (n₂ − 1)/(n₁ − 1)', trap: '3 গুণ হলে সুদ 3P নয়, 2P।', ex: { q: 'সরল সুদে একটি টাকা 16 বছরে 3 গুণ হয়। হার কত, আর কত বছরে 5 গুণ হবে?', steps: ['3 গুণ → সুদ 200% → R = 200/16 = 12.5%', '5 গুণ → সুদ 400%', 'T = 16 × 4/2 = 32 বছর'] }, types: ['ntimes'] },
    { name: 'দুই সময়ের amount (SI)', identify: 'দেখলেই বুঝবে: "amounts to ₹X in a years and ₹Y in b years" — simple interest।', method: ['Y − X = (b − a) বছরের সুদ', '1 বছরের সুদ = (Y − X)/(b − a)', 'P = X − a × (1 বছরের সুদ)', 'R = 1 বছরের সুদ × 100/P'], ex: { q: 'সরল সুদে একটি টাকা 3 বছরে ₹9,680 ও 5 বছরে ₹10,800 হয়। আসল ও হার?', steps: ['2 বছরের সুদ = 1120 → 1 বছরে ₹560', 'P = 9680 − 3 × 560 = ₹8,000', 'R = 560 × 100/8000 = 7%'] }, types: ['two'] },
    { name: 'হার x% বেশি/কম হলে y টাকা বেশি/কম', identify: 'দেখলেই বুঝবে: "had it been put at 3% higher rate, it would have fetched ₹900 more"।', method: ['সুদের পার্থক্য আসে শুধু হারের পার্থক্য থেকে', 'P × x × T/100 = y', 'P = 100y/(xT)'], trap: 'আসল হারটা বের করার চেষ্টা কোরো না — দরকারই নেই।', ex: { q: 'একটি টাকা 5 বছরের জন্য সরল সুদে রাখা হলো; হার 3% বেশি হলে ₹900 বেশি পাওয়া যেত। টাকাটি কত?', steps: ['P × 3 × 5/100 = 900', 'P = 900 × 100/15', '= ₹6,000'] }, types: ['sirate'] },
    { name: 'ভিন্ন সময়ে ভিন্ন হার (SI)', identify: 'দেখলেই বুঝবে: "6% for the first 2 years and 9% for the period beyond"।', method: ['প্রতি সময়-খণ্ডের R × T আলাদা বের করো', 'যোগ করে মোট % of P', 'মোট সুদ = সেই % of P → P বের করো'], trap: '"beyond 2 years" মানে বাকি বছরগুলো — মোট বছর নয়।', ex: { q: 'প্রথম 2 বছর 6% ও পরের 3 বছর 9% সরল সুদে 5 বছরে মোট সুদ ₹5,850। আসল কত?', steps: ['মোট % = 6 × 2 + 9 × 3 = 39%', '39% of P = 5850', 'P = ₹15,000'] }, types: ['sirate'] },
    { name: 'SI আসলের ভগ্নাংশ এবং হার = সময়', identify: 'দেখলেই বুঝবে: "SI is 9/16 of the sum and rate % equals the number of years"।', method: ['ধরি R = T = x', 'SI/P = x²/100', 'x² = ভগ্নাংশ × 100 → বর্গমূল নাও'], shortcut: 'R = √(100 × SI/P)', ex: { q: 'সরল সুদ আসলের 9/16 অংশ, হার ও সময় সংখ্যায় সমান। হার কত?', steps: ['x²/100 = 9/16', 'x² = 900/16 = 56.25', 'x = 7.5 → হার 7.5%'] }, types: ['sirate'] },
    { name: 'দুই হারে ভাগ, মোট সুদ দেওয়া', identify: 'দেখলেই বুঝবে: "₹X lent in two parts at a% and b%, total interest ₹I"।', method: ['গড় হার = মোট সুদ × 100/মোট টাকা (1 বছরে)', 'Alligation: ভাগের অনুপাত = (b − গড়) : (গড় − a)', 'অথবা x ধরে এক সমীকরণ'], ex: { q: '₹20,000-এর কিছু 6% ও বাকি 9% সরল সুদে দেওয়া হলো; বছরে মোট সুদ ₹1,560। 6%-এ কত?', steps: ['গড় হার = 1560 × 100/20000 = 7.8%', 'অনুপাত = (9 − 7.8) : (7.8 − 6) = 1.2 : 1.8 = 2 : 3', '6%-এ = 20000 × 2/5 = ₹8,000'] }, types: ['twosums'] },
    { name: 'দুই ভাগে সমান সুদ / সমান amount', identify: 'দেখলেই বুঝবে: "divided into two parts such that interest (বা amount) on both is equal"।', method: ['সুদ সমান: x·R₁·T₁ = y·R₂·T₂ → x : y = R₂T₂ : R₁T₁', 'Amount সমান: x(100 + R·T₁) = y(100 + R·T₂) → x : y = (100 + RT₂) : (100 + RT₁)', 'অনুপাতে মোট টাকা ভাগ করো'], trap: 'অনুপাত উল্টো বসে — প্রথম ভাগের ঘরে দ্বিতীয় ভাগের R × T।', ex: { q: '₹7,700 দুই ভাগ করা হলো যাতে প্রথম ভাগের 4 বছরে 5% সুদ = দ্বিতীয় ভাগের 3 বছরে 8% সুদ। প্রথম ভাগ?', steps: ['x : y = 8 × 3 : 5 × 4 = 24 : 20 = 6 : 5', 'প্রথম ভাগ = 7700 × 6/11', '= ₹4,200'] }, types: ['siparts'] },
    { name: 'সমান বার্ষিক কিস্তি (SI)', identify: 'দেখলেই বুঝবে: "equal annual instalments", "debt due in n years", simple interest।', method: ['প্রতিটি কিস্তি x; শেষ কিস্তি সুদ পায় না, আগেরগুলো (n − 1), (n − 2), …, 1 বছর সুদ পায়', 'মোট = nx + x·r·(1 + 2 + … + (n − 1))/100 = দেয় টাকা', 'x বের করো'], shortcut: 'x = 100A / (100n + r·n(n − 1)/2)', ex: { q: '4 বছর পরে দেয় ₹4,240 ঋণ বার্ষিক 4% সরল সুদে কোন সমান বার্ষিক কিস্তিতে শোধ হবে?', steps: ['x × (4 + 4 × 6/100) = 4240', 'x × 4.24 = 4240', 'x = ₹1,000'] }, types: ['instSI'] },
    { name: 'আংশিক শোধের পর শেষ কিস্তি (SI)', identify: 'দেখলেই বুঝবে: "borrows ₹P, pays ₹a after 1st year and ₹b after 2nd year, how much at the end of 3rd year"।', method: ['শেষ দিনে ঋণের মূল্য = P(100 + 3r)/100', 'প্রতিটি কিস্তিকে শেষ দিন পর্যন্ত সুদসহ নাও: a(100 + 2r)/100, b(100 + r)/100', 'শেষ কিস্তি = ঋণের মূল্য − কিস্তিগুলোর মূল্য'], trap: 'কিস্তিগুলো সরাসরি বিয়োগ করলে ভুল — আগে দেওয়া টাকাও ততদিন সুদ পায়।', ex: { q: '10% সরল সুদে ₹6,000 ধার; 1ম বছর শেষে ₹2,000 ও 2য় বছর শেষে ₹2,500 শোধ। 3য় বছর শেষে কত?', steps: ['ঋণের মূল্য = 6000 × 1.3 = ₹7,800', 'কিস্তির মূল্য = 2000 × 1.2 + 2500 × 1.1 = 2400 + 2750 = ₹5,150', 'শেষ কিস্তি = 7800 − 5150 = ₹2,650'] }, types: ['instpart'] },
    { name: 'CI 2 বা 3 বছর (effective rate)', identify: 'দেখলেই বুঝবে: "compound interest ... compounded annually" — P, R, n দেওয়া।', method: ['A = P(1 + R/100)ⁿ, CI = A − P', 'দ্রুত: 2 বছরে effective rate = 2R + R²/100', '3 বছরে = 3R + 3R²/100 + R³/10⁴'], shortcut: '10% → 21% (2 yr), 33.1% (3 yr); 20% → 44%, 72.8%', ex: { q: '₹12,500-এর 8% হারে 2 বছরের CI?', steps: ['Effective = 16 + 0.64 = 16.64%', 'CI = 12500 × 16.64/100', '= ₹2,080'] }, types: ['ci2', 'ci3'] },
    { name: 'প্রতি বছর আলাদা হার / জনসংখ্যা', identify: 'দেখলেই বুঝবে: "10% for 1st year, 20% for 2nd year" বা জনসংখ্যা বাড়ে-কমে।', method: ['প্রতি বছরের গুণক আলাদা: (1 + R₁/100)(1 + R₂/100)…', 'কমলে (1 − R/100)', 'সব গুণক গুণ করো'], trap: 'হারগুলো যোগ করে SI-র মতো নেওয়া চলবে না।', ex: { q: '50,000 জনসংখ্যা 1ম বছরে 10% বাড়ে, 2য় বছরে 10% কমে, 3য় বছরে 20% বাড়ে। 3 বছর পরে?', steps: ['50000 × 1.1 × 0.9 × 1.2', '= 50000 × 1.188', '= 59,400'] }, types: ['varrate'] },
    { name: 'Half-yearly / quarterly CI', identify: 'দেখলেই বুঝবে: "compounded half-yearly / every six months / quarterly"।', method: ['Half-yearly: হার R/2, পর্যায় 2n', 'Quarterly: হার R/4, পর্যায় 4n', 'A = P(1 + হার/100)^(পর্যায়)'], ex: { q: '₹16,000-এর বার্ষিক 10% হারে 1½ বছরের CI (half-yearly)?', steps: ['হার 5%, 3 পর্যায়', 'A = 16000 × (21/20)³ = 18,522', 'CI = 18522 − 16000 = ₹2,522'] }, types: ['half', 'quarter'] },
    { name: 'ভগ্নাংশ বছরে CI (2½ বছর, 1 বছর 3 মাস)', identify: 'দেখলেই বুঝবে: "for 2½ years, compounded annually"।', method: ['পূর্ণ বছরগুলো: (1 + R/100)ⁿ', 'বাকি ভগ্নাংশ বছরে হার আনুপাতিক: R × মাস/12', 'A = P(1 + R/100)ⁿ × (1 + ভগ্নাংশ হার/100)'], trap: '(1.1)^2.5 লেখা ভুল — ভগ্নাংশের জন্য আনুপাতিক হার।', ex: { q: '₹10,000-এর 10% হারে 2½ বছরের CI (বার্ষিক)?', steps: ['A = 10000 × 1.21 × 1.05', '= ₹12,705', 'CI = ₹2,705'] }, types: ['cifrac'] },
    { name: 'কার্যকর বার্ষিক হার (effective rate)', identify: 'দেখলেই বুঝবে: "nominal rate compounded half-yearly — find effective annual rate", অথবা "includes interest in principal every six months"।', method: ['Half-yearly হার h = R/2', 'Effective = h + h + h²/100', 'Quarterly হলে চার ধাপে successive %'], ex: { q: 'বার্ষিক 8% half-yearly চক্রবৃদ্ধি হলে effective rate?', steps: ['h = 4%', 'Effective = 4 + 4 + 16/100', '= 8.16%'] }, types: ['effrate'] },
    { name: 'Half-yearly বনাম yearly পার্থক্য', identify: 'দেখলেই বুঝবে: "it would fetch ₹X more if compounded half-yearly"।', method: ['দুই গুণকের পার্থক্য: (1 + R/200)^(2n) − (1 + R/100)ⁿ', 'পার্থক্য = P × সেই সংখ্যা', '1 বছরের জন্য এটা P(R/200)²'], shortcut: '20%, 2 yr: 1.4641 − 1.44 = 0.0241', ex: { q: '20% হারে 2 বছরে half-yearly হলে ₹482 বেশি পাওয়া যেত। আসল কত?', steps: ['গুণকের পার্থক্য = 1.1⁴ − 1.2² = 1.4641 − 1.44 = 0.0241', 'P × 0.0241 = 482', 'P = ₹20,000'] }, types: ['halfann'] },
    { name: 'CI − SI (2 বছর)', identify: 'দেখলেই বুঝবে: "difference between CI and SI for 2 years"।', method: ['D = P(R/100)²', 'P চাইলে: P = D × (100/R)²', '1 বছর half-yearly হলে R-এর জায়গায় R/2'], trap: '2 বছরের পার্থক্য P × R/100 নয় — বর্গ।', ex: { q: '6% হারে 2 বছরের CI − SI = ₹54। আসল কত?', steps: ['54 = P × 36/10000', 'P = 54 × 10000/36', '= ₹15,000'] }, types: ['diff', 'findp'] },
    { name: 'CI − SI (3 বছর)', identify: 'দেখলেই বুঝবে: "difference ... for 3 years"।', method: ['D₃ = P(R/100)² × (300 + R)/100', 'অথবা D₃ = 3·P(R/100)² + P(R/100)³'], ex: { q: '₹5,000-এর 10% হারে 3 বছরের CI − SI?', steps: ['P(R/100)² = 5000 × 0.01 = 50', 'D₃ = 50 × 310/100', '= ₹155'] }, types: ['diff3'] },
    { name: 'D₃ : D₂ অনুপাত', identify: 'দেখলেই বুঝবে: 3 বছরের ও 2 বছরের (CI − SI)-এর অনুপাত বা একটা থেকে অন্যটা।', method: ['D₃/D₂ = (300 + R)/100', 'অনুপাত দেওয়া থাকলে R বের করো', 'D₂ দেওয়া থাকলে D₃ = D₂(300 + R)/100'], ex: { q: '3 ও 2 বছরের CI − SI-এর অনুপাত 63 : 20। হার?', steps: ['(300 + R)/100 = 63/20', '300 + R = 315', 'R = 15%'] }, types: ['ciratio'] },
    { name: 'CI ও SI একসাথে দেওয়া (2 বছর)', identify: 'দেখলেই বুঝবে: "CI and SI on a sum for 2 years are ₹X and ₹Y" — হার/আসল চাই।', method: ['1 বছরের SI = Y/2', 'X − Y = (Y/2)-এর উপর এক বছরের সুদ', 'R = (X − Y)/(Y/2) × 100, তারপর P = (Y/2) × 100/R'], shortcut: 'R = 2(CI − SI)/SI × 100', ex: { q: '2 বছরের CI ₹1,320 ও SI ₹1,200। হার ও আসল?', steps: ['1 বছরের SI = ₹600, পার্থক্য = ₹120', 'R = 120/600 × 100 = 20%', 'P = 600 × 100/20 = ₹3,000'] }, types: ['cip'] },
    { name: 'CI থেকে SI (একই / দ্বিগুণ সময় অর্ধেক হার)', identify: 'দেখলেই বুঝবে: "CI for 2 years is ₹X; find SI for double the time at half the rate"।', method: ['CI থেকে P = CI × 100/(2R + R²/100)', 'নতুন R × T বের করো (দ্বিগুণ সময় × অর্ধেক হার = একই R × T)', 'SI = P × R × T/100'], ex: { q: '10% হারে 2 বছরের CI ₹4,200। দ্বিগুণ সময়ে অর্ধেক হারে SI?', steps: ['P = 4200/0.21 = ₹20,000', 'নতুন: 4 বছর × 5% = 20%', 'SI = ₹4,000'] }, types: ['cip'] },
    { name: 'কেবল n-তম বছরের সুদ', identify: 'দেখলেই বুঝবে: "interest for the 3rd year only"।', method: ['(n − 1) বছর শেষের amount বের করো', 'তার উপর এক বছরের সুদ'], ex: { q: '₹10,000-এর 10% CI-তে শুধু 3য় বছরের সুদ?', steps: ['2 বছর শেষে = 10000 × 1.21 = 12,100', '3য় বছরের সুদ = 12100 × 10%', '= ₹1,210'] }, types: ['cip'] },
    { name: 'দুই সময়ের CI amount → হার ও আসল', identify: 'দেখলেই বুঝবে: "amounts to ₹X in 2 years and ₹Y in 3 years at compound interest"।', method: ['পরপর বছর: R = (Y − X)/X × 100', 'k বছর ফাঁক: (1 + R/100)ᵏ = Y/X → k-তম মূল', 'আসল = X ÷ (1 + R/100)ⁿ'], trap: 'SI-র মতো বিয়োগ করে আসল বের করা যায় না — ভাগ করতে হয়।', ex: { q: 'CI-তে 2 বছরে ₹14,400 ও 3 বছরে ₹17,280। হার ও আসল?', steps: ['R = 2880/14400 × 100 = 20%', 'P = 14400 ÷ 1.44', '= ₹10,000'] }, types: ['cirate'] },
    { name: 'CI-তে k গুণ হওয়া', identify: 'দেখলেই বুঝবে: "doubles itself in n years at compound interest; in how many years 8 times"।', method: ['n বছরে k গুণ → mn বছরে kᵐ গুণ', 'লক্ষ্যকে k-র ঘাতে লেখো'], trap: 'SI-র (n − 1) নিয়ম এখানে খাটে না।', ex: { q: 'CI-তে 6 বছরে দ্বিগুণ। কত বছরে 8 গুণ?', steps: ['8 = 2³', 'সময় = 3 × 6', '= 18 বছর'] }, types: ['cidouble'] },
    { name: 'সমান বার্ষিক কিস্তি (CI)', identify: 'দেখলেই বুঝবে: "repaid in 2 (or 3) equal annual instalments at compound interest"।', method: ['প্রতিটি কিস্তির আজকের মূল্য: x/(1 + R/100), x/(1 + R/100)², …', 'যোগফল = ধার', 'হারকে ভগ্নাংশে লেখো (20% → 5/6 গুণক)'], ex: { q: '20% CI-তে ধার শোধে 2টি সমান বার্ষিক কিস্তি ₹7,200 করে। ধার কত?', steps: ['P = 7200 × 5/6 + 7200 × 25/36', '= 6000 + 5000', '= ₹11,000'] }, types: ['instCI'] },
    { name: 'CI-তে ভাগ: ভিন্ন বয়সে সমান টাকা', identify: 'দেখলেই বুঝবে: "divided between two brothers aged 13 and 15 ... equal amounts at 18 years"।', method: ['বড়জন কম বছর সুদ পায় → তার ভাগ বড়', 'x(1 + R/100)^(কম বছর) = y(1 + R/100)^(বেশি বছর)', 'x : y = (1 + R/100)^(বয়সের পার্থক্য) : 1'], ex: { q: '₹8,410 দুই ভাইকে (বয়স 15 ও 13) এমনভাবে দেওয়া হলো যে 5% CI-তে 18 বছর বয়সে দুজনে সমান পায়। বড়র ভাগ?', steps: ['x : y = (21/20)² = 441 : 400', 'মোট 841 ভাগ = 8410 → 1 ভাগ = 10', 'বড়র ভাগ = ₹4,410'] }, types: ['cieqshare'] },
    { name: 'অবচয় ও উল্টো হিসাব', identify: 'দেখলেই বুঝবে: "depreciates at R% per annum", "value n years ago"।', method: ['n বছর পরে মূল্য = V(1 − R/100)ⁿ', 'n বছর আগের মূল্য = বর্তমান ÷ (1 − R/100)ⁿ', 'মোট অবচয় = আগের − পরের'], trap: 'আগের মূল্য বের করতে R% যোগ করা ভুল।', ex: { q: 'একটি মেশিনের বর্তমান মূল্য ₹72,900; বছরে 10% অবচয়। 2 বছর আগে মূল্য?', steps: ['আগের = 72900 ÷ 0.81', '= ₹90,000', 'যাচাই: 90000 × 0.9 × 0.9 = 72,900'] }, types: ['depr'] },
  ],
  mistakes: [
    'মাস/দিনকে বছরে না এনে সরাসরি T বসানো।',
    'n গুণ হলে সুদকে nP ধরা — আসলে (n − 1)P।',
    'Amount থেকে আসল বের করতে amount-এর RT% কেটে দেওয়া।',
    'CI-র দুই amount থেকে SI-র মতো বিয়োগ করে আসল বের করা।',
    'Half-yearly-তে হার অর্ধেক করা কিন্তু পর্যায় দ্বিগুণ করতে ভুলে যাওয়া (বা উল্টো)।',
    '3 বছরের CI − SI-তে 2 বছরের সূত্র P(R/100)² বসানো।',
    'বিভিন্ন বছরের হার যোগ করে একবারে নেওয়া।',
    'কিস্তির অঙ্কে আলাদা দিনের টাকা সরাসরি যোগ-বিয়োগ করা।',
    'ভাগের অনুপাত উল্টো বসানো (সমান সুদে ভাগ ∝ 1/(R × T))।',
    'অবচয়ে আগের মূল্য বের করতে R% যোগ করা।',
  ],
  revise: [
    'SI = PRT/100, A = P(100 + RT)/100',
    'n times in T years (SI): R × T = (n − 1) × 100',
    'Equal SI on parts: x : y = R₂T₂ : R₁T₁',
    'SI instalment: x = 100A/(100n + r·n(n − 1)/2)',
    'A = P(1 + R/100)ⁿ; CI = A − P',
    '2-yr effective rate = 2R + R²/100; 3-yr = 3R + 3R²/100 + R³/10⁴',
    '10% → 21%, 33.1%; 20% → 44%, 72.8%; 5% → 10.25%, 15.7625%',
    'Half-yearly: R/2, 2n; Quarterly: R/4, 4n',
    'Fractional year: P(1 + R/100)ⁿ × (1 + R·m/1200)',
    'D₂ = P(R/100)²; D₃ = P(R/100)²(300 + R)/100; D₃ : D₂ = (300 + R) : 100',
    'CI & SI (2 yr): R = 2(CI − SI)/SI × 100',
    'Consecutive CI amounts: R = (A₂ − A₁)/A₁ × 100',
    'k times in n yrs (CI) ⇒ kᵐ times in mn yrs',
    'CI instalments: P = x/(1 + R/100) + x/(1 + R/100)² + …',
    'Equal CI amounts at different ages: x : y = (1 + R/100)^(age gap)',
    'Depreciation: V(1 − R/100)ⁿ',
  ],
};

export default { id: 'interest', icon: '⟳', en: 'Simple & Compound Interest', bn: 'সরল ও চক্রবৃদ্ধি সুদ', color: '#b0389c', types, lessons, calcs, notes };
