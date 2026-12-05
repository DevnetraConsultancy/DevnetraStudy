import { ri, pick, gcd as gcdN, fmt as f, mk, mkS } from '../util.js';

// Rate R% and time T chosen so that R × T is a whole number. T in years or months.
const MON = { 3: [4, 8, 12, 16], 4: [3, 6, 9, 12, 15], 6: [4, 6, 8, 10, 12, 16], 8: [3, 6, 9, 12, 15], 9: [4, 8, 12, 16] };
const per = (yearsOnly = false) => {
  if (yearsOnly || Math.random() < 0.5) {
    const T = pick([1, 2, 3]), R = pick(T === 3 ? [4, 5, 6, 8] : [4, 5, 6, 8, 10, 12, 15]);
    return { R, T, rt: R * T, en: `${T} year${T > 1 ? 's' : ''}`, bn: `${T} বছর`, tl: `${T}` };
  }
  const m = pick([3, 4, 6, 8, 9]), R = pick(MON[m]);
  return { R, T: m / 12, rt: (R * m) / 12, en: `${m} months`, bn: `${m} মাস`, tl: `${m}/12` };
};
const rtLine = (p) => `R × T = ${p.R} × ${p.tl} = ${p.rt}`;
// PW = 100k, so TD = k·RT is whole and BG = k·RT²/100 has at most 2 decimals.
const deal = (p, minBG = 0) => {
  let k, g = 0;
  do { k = ri(4, 150); } while ((k * p.rt * p.rt) / 100 < minBG && g++ < 200);
  const PW = k * 100, TD = k * p.rt, BG = (k * p.rt * p.rt) / 100;
  return { PW, TD, BG, A: PW + TD, BD: TD + BG };
};

const types = [
  {
    id: 'pw', lvl: 1, bn: 'বর্তমান মূল্য (PW)',
    gen() {
      const p = per(), { PW, TD, A } = deal(p);
      return mk({
        en: `Find the present worth of ₹${f(A)} due ${p.en} hence at ${p.R}% per annum simple interest.`,
        bn: `${p.bn} পরে প্রাপ্য ₹${f(A)}-এর বর্তমান মূল্য কত? (বার্ষিক সরল সুদের হার ${p.R}%)`,
        ans: PW, pre: '₹', wrong: [(A * (100 - p.rt)) / 100, TD, (A * 100) / (100 - p.rt)],
        steps: [rtLine(p), 'PW = 100 × A ÷ (100 + RT)', `= 100 × ${f(A)} ÷ ${100 + p.rt}`, `= ₹${f(PW)}`],
        trick: `যাচাই: ₹${f(PW)}-এর উপর ${p.bn}-এর সুদ = ₹${f(TD)}, আর ${f(PW)} + ${f(TD)} = ${f(A)}। A থেকে A-র সুদ বাদ দিলে ভুল হবে।`,
      });
    },
  },
  {
    id: 'td', lvl: 1, bn: 'প্রকৃত বাট্টা (TD)',
    gen() {
      const p = per(), { PW, TD, A } = deal(p);
      return mk({
        en: `Find the true discount on ₹${f(A)} due ${p.en} hence at ${p.R}% per annum.`,
        bn: `${p.bn} পরে প্রাপ্য ₹${f(A)}-এর উপর বার্ষিক ${p.R}% হারে প্রকৃত বাট্টা (TD) কত?`,
        ans: TD, pre: '₹', wrong: [(A * p.rt) / 100, (PW * p.rt) / (100 + p.rt), PW],
        steps: [rtLine(p), 'TD = A × RT ÷ (100 + RT)', `= ${f(A)} × ${p.rt} ÷ ${100 + p.rt}`, `= ₹${f(TD)}`],
        trick: 'TD = PW-র উপর সুদ। A-র উপর সরাসরি সুদ নিলে সেটা BD হয়ে যায়, TD নয়।',
      });
    },
  },
  {
    id: 'bd', lvl: 1, bn: 'ব্যাংকারের বাট্টা (BD)',
    gen() {
      const p = per(), A = ri(5, 200) * 100, BD = (A * p.rt) / 100;
      return mk({
        en: `Find the banker's discount on a bill of ₹${f(A)} due ${p.en} hence at ${p.R}% per annum.`,
        bn: `${p.bn} পরে প্রাপ্য ₹${f(A)}-এর একটি বিলের উপর বার্ষিক ${p.R}% হারে ব্যাংকারের বাট্টা (BD) কত?`,
        ans: BD, pre: '₹', wrong: [(A * p.rt) / (100 + p.rt), A - BD, (A * p.R) / 100],
        steps: ['BD = বিলের পুরো টাকার (A) উপর সরল সুদ', rtLine(p), `BD = A × RT ÷ 100 = ${f(A)} × ${p.rt} ÷ 100`, `= ₹${f(BD)}`],
        trick: 'BD-তে (100 + RT) দিয়ে ভাগ নেই — ওটা TD-র সূত্র।',
      });
    },
  },
  {
    id: 'bg', lvl: 2, bn: 'ব্যাংকারের লাভ (BG)',
    gen() {
      const p = per(), { TD, BG, A, BD } = deal(p, 1);
      return mk({
        en: `Find the banker's gain on a bill of ₹${f(A)} due ${p.en} hence at ${p.R}% per annum.`,
        bn: `${p.bn} পরে প্রাপ্য ₹${f(A)}-এর বিলের উপর বার্ষিক ${p.R}% হারে ব্যাংকারের লাভ (BG) কত?`,
        ans: BG, pre: '₹', wrong: [BD, TD, BD + TD],
        steps: [rtLine(p), `TD = A × RT ÷ (100 + RT) = ${f(A)} × ${p.rt} ÷ ${100 + p.rt} = ₹${f(TD)}`, `BD = A × RT ÷ 100 = ${f(A)} × ${p.rt} ÷ 100 = ₹${f(BD)}`, `BG = BD − TD = ${f(BD)} − ${f(TD)}`, `= ₹${f(BG)}`],
        trick: `BG = TD-র উপর সুদ = ${f(TD)} × ${p.rt} ÷ 100 = ${f(BG)} — BD আলাদা করে না বের করেও হয়।`,
      });
    },
  },
  {
    id: 'bgf', lvl: 2, bn: 'BG = TD²/PW সম্পর্ক',
    gen() {
      const p = per(), { PW, TD, BG, A, BD } = deal(p, 1), v = ri(0, 2);
      if (v === 0) return mk({
        en: `The true discount on a bill is ₹${f(TD)} and its present worth is ₹${f(PW)}. Find the banker's gain.`,
        bn: `একটি বিলের প্রকৃত বাট্টা ₹${f(TD)} এবং বর্তমান মূল্য ₹${f(PW)}। ব্যাংকারের লাভ কত?`,
        ans: BG, pre: '₹', wrong: [(TD * TD) / A, PW / TD, BD],
        steps: ['BG = TD² ÷ PW', `= ${f(TD)}² ÷ ${f(PW)}`, `= ${f(TD * TD)} ÷ ${f(PW)}`, `= ₹${f(BG)}`],
        trick: 'হরে PW বসে, দেয় টাকা (A) নয় — এটাই সবচেয়ে বেশি ভুল হয়।',
      });
      if (v === 1) return mk({
        en: `The banker's gain on a bill is ₹${f(BG)} and the true discount is ₹${f(TD)}. Find the present worth of the bill.`,
        bn: `একটি বিলের উপর ব্যাংকারের লাভ ₹${f(BG)} এবং প্রকৃত বাট্টা ₹${f(TD)}। বিলের বর্তমান মূল্য কত?`,
        ans: PW, pre: '₹', wrong: [A, PW - TD, TD * BG],
        steps: ['BG = TD² ÷ PW, তাই PW = TD² ÷ BG', `= ${f(TD)}² ÷ ${f(BG)}`, `= ${f(TD * TD)} ÷ ${f(BG)}`, `= ₹${f(PW)}`],
        trick: `PW-র সাথে TD যোগ করলে বিলের টাকা পাওয়া যায় (₹${f(A)}) — প্রশ্নে কোনটা চাইছে খেয়াল করো।`,
      });
      return mk({
        en: `The present worth of a bill is ₹${f(PW)} and the banker's gain is ₹${f(BG)}. Find the true discount.`,
        bn: `একটি বিলের বর্তমান মূল্য ₹${f(PW)} এবং ব্যাংকারের লাভ ₹${f(BG)}। প্রকৃত বাট্টা কত?`,
        ans: TD, pre: '₹', wrong: [BD, TD * 2, (PW * BG) / 100],
        steps: ['TD² = PW × BG', `= ${f(PW)} × ${f(BG)} = ${f(PW * BG)}`, `TD = √${f(PW * BG)}`, `= ₹${f(TD)}`],
        trick: 'TD হলো PW আর BG-র গুণোত্তর মধ্যক (geometric mean)।',
      });
    },
  },
  {
    id: 'sumbd', lvl: 2, bn: 'BD ও TD থেকে বিলের টাকা',
    gen() {
      const p = per(), { PW, TD, BG, A, BD } = deal(p, 1), si = Math.random() < 0.5;
      return mk({
        en: si
          ? `The simple interest and the true discount on a certain sum for a given time and at a given rate are ₹${f(BD)} and ₹${f(TD)} respectively. Find the sum.`
          : `The banker's discount and the true discount on a bill are ₹${f(BD)} and ₹${f(TD)} respectively. Find the amount of the bill.`,
        bn: si
          ? `একই সময় ও একই হারে একটি টাকার উপর সরল সুদ ₹${f(BD)} এবং প্রকৃত বাট্টা ₹${f(TD)}। টাকাটি কত?`
          : `একটি বিলের ব্যাংকারের বাট্টা ₹${f(BD)} এবং প্রকৃত বাট্টা ₹${f(TD)}। বিলের টাকা কত?`,
        ans: A, pre: '₹', wrong: [PW, BD + TD, (BD * TD) / (BD + TD)],
        steps: [`BG = ${si ? 'সুদ (= BD)' : 'BD'} − TD = ${f(BD)} − ${f(TD)} = ${f(BG)}`, 'দেয় টাকা = BD × TD ÷ (BD − TD)', `= ${f(BD)} × ${f(TD)} ÷ ${f(BG)}`, `= ${f(BD * TD)} ÷ ${f(BG)}`, `= ₹${f(A)}`],
        trick: `TD² ÷ (BD − TD) দিলে PW (₹${f(PW)}) আসে, বিলের টাকা নয় — দুটো সূত্র গুলিয়ে ফেলো না।`,
      });
    },
  },
  {
    id: 'sumtd', lvl: 2, bn: 'TD থেকে বিলের টাকা',
    gen() {
      const p = per(), { PW, TD, A } = deal(p);
      return mk({
        en: `The true discount on a bill due ${p.en} hence at ${p.R}% per annum is ₹${f(TD)}. Find the amount of the bill.`,
        bn: `বার্ষিক ${p.R}% হারে ${p.bn} পরে প্রাপ্য একটি বিলের প্রকৃত বাট্টা ₹${f(TD)}। বিলের টাকা কত?`,
        ans: A, pre: '₹', wrong: [PW, PW - TD, A + TD],
        steps: ['TD = PW-র উপর সুদ, তাই PW = TD × 100 ÷ RT', rtLine(p), `PW = ${f(TD)} × 100 ÷ ${p.rt} = ₹${f(PW)}`, `বিলের টাকা = PW + TD = ${f(PW)} + ${f(TD)}`, `= ₹${f(A)}`],
        trick: `সরাসরি: A = TD × (100 + RT) ÷ RT = ${f(TD)} × ${100 + p.rt} ÷ ${p.rt}।`,
      });
    },
  },
  {
    id: 'sumbg', lvl: 3, bn: 'BG থেকে বিলের টাকা / BD',
    gen() {
      const p = per(), { PW, TD, BG, A, BD } = deal(p, 1), askA = Math.random() < 0.6;
      const base = [`BG = TD-র উপর সুদ, তাই TD = BG × 100 ÷ RT`, rtLine(p), `TD = ${f(BG)} × 100 ÷ ${p.rt} = ₹${f(TD)}`];
      if (askA) return mk({
        en: `The banker's gain on a bill due ${p.en} hence at ${p.R}% per annum is ₹${f(BG)}. Find the amount of the bill.`,
        bn: `বার্ষিক ${p.R}% হারে ${p.bn} পরে প্রাপ্য একটি বিলের উপর ব্যাংকারের লাভ ₹${f(BG)}। বিলের টাকা কত?`,
        ans: A, pre: '₹', wrong: [PW, A + BG, PW - TD],
        steps: [...base, `PW = TD × 100 ÷ RT = ${f(TD)} × 100 ÷ ${p.rt} = ₹${f(PW)}`, `বিলের টাকা = PW + TD = ₹${f(A)}`],
        trick: 'দুবার একই কাজ: BG থেকে TD (÷ RT × 100), তারপর TD থেকে PW (÷ RT × 100)।',
      });
      return mk({
        en: `The banker's gain on a bill due ${p.en} hence at ${p.R}% per annum is ₹${f(BG)}. Find the banker's discount.`,
        bn: `বার্ষিক ${p.R}% হারে ${p.bn} পরে প্রাপ্য একটি বিলের উপর ব্যাংকারের লাভ ₹${f(BG)}। ব্যাংকারের বাট্টা কত?`,
        ans: BD, pre: '₹', wrong: [TD, TD + 2 * BG, BG * 2],
        steps: [...base, `BD = TD + BG = ${f(TD)} + ${f(BG)}`, `= ₹${f(BD)}`],
        trick: 'BD = TD + BG — একবার TD পেলেই BD এক যোগে।',
      });
    },
  },
  {
    id: 'rate', lvl: 3, bn: 'TD থেকে সুদের হার',
    gen() {
      const p = per(true), { PW, TD, A } = deal(p);
      return mk({
        en: `The true discount on ₹${f(A)} due ${p.en} hence is ₹${f(TD)}. Find the rate of interest per annum.`,
        bn: `${p.bn} পরে প্রাপ্য ₹${f(A)}-এর প্রকৃত বাট্টা ₹${f(TD)}। বার্ষিক সুদের হার কত?`,
        ans: p.R, unit: '%', wrong: [(100 * TD) / (A * p.T), (100 * TD) / PW, p.R + 2],
        steps: [`PW = A − TD = ${f(A)} − ${f(TD)} = ₹${f(PW)}`, 'TD হলো PW-র উপর সুদ', `R = 100 × TD ÷ (PW × T) = 100 × ${f(TD)} ÷ (${f(PW)} × ${p.T})`, `= ${f(100 * TD)} ÷ ${f(PW * p.T)} = ${p.R}%`],
        trick: 'সুদ সবসময় PW-র উপর ধরো — A-র উপর ধরলে হার কম আসবে।',
      });
    },
  },
  {
    id: 'time', lvl: 3, bn: 'TD থেকে সময়',
    gen() {
      const p = per(true), { PW, TD, A } = deal(p);
      return mk({
        en: `The true discount on ₹${f(A)} at ${p.R}% per annum is ₹${f(TD)}. After how many years is the sum due?`,
        bn: `বার্ষিক ${p.R}% হারে ₹${f(A)}-এর প্রকৃত বাট্টা ₹${f(TD)}। টাকাটি কত বছর পরে প্রাপ্য?`,
        ans: p.T, unit: ' years', wrong: [(100 * TD) / (A * p.R), p.T + 1, p.T * 2],
        steps: [`PW = A − TD = ${f(A)} − ${f(TD)} = ₹${f(PW)}`, 'TD হলো PW-র উপর সুদ', `T = 100 × TD ÷ (PW × R) = 100 × ${f(TD)} ÷ (${f(PW)} × ${p.R})`, `= ${p.T} বছর`],
        trick: `যাচাই: ₹${f(PW)}-এর ${p.R}% হারে ${p.T} বছরের সুদ = ₹${f(TD)}।`,
      });
    },
  },
  {
    id: 'credit', lvl: 3, bn: 'নগদে কেনা, বাকিতে বেচা',
    gen() {
      const p = per(), { PW, TD, A } = deal(p);
      let g;
      do { g = ri(1, 40) * 10; } while (g > PW / 5);
      const X = PW - g;
      return mk({
        en: `A man buys an article for ₹${f(X)} cash and sells it for ₹${f(A)} payable after ${p.en}. If money is worth ${p.R}% per annum, find his gain.`,
        bn: `এক ব্যক্তি নগদ ₹${f(X)}-তে একটি জিনিস কিনে ${p.bn} পরে দেয় ₹${f(A)}-তে বিক্রি করলেন। টাকার মূল্য বার্ষিক ${p.R}% হলে তাঁর লাভ কত?`,
        ans: g, pre: '₹', wrong: [A - X, TD, A - X + TD],
        steps: ['বাকিতে বিক্রির দামের আজকের মূল্য (PW) = আসল বিক্রয়মূল্য', rtLine(p), `PW = 100 × ${f(A)} ÷ ${100 + p.rt} = ₹${f(PW)}`, `লাভ = PW − ক্রয়মূল্য = ${f(PW)} − ${f(X)}`, `= ₹${f(g)}`],
        trick: `সরাসরি ${f(A)} − ${f(X)} করলে ভুল — ভবিষ্যতের টাকা আজকের টাকার সমান নয়।`,
      });
    },
  },
  {
    id: 'amt', lvl: 1, bn: 'PW থেকে দেয় টাকা',
    gen() {
      const p = per(), { PW, TD, A } = deal(p);
      return mk({
        en: `The present worth of a sum due ${p.en} hence at ${p.R}% per annum simple interest is ₹${f(PW)}. Find the sum due.`,
        bn: `বার্ষিক ${p.R}% সরল সুদে ${p.bn} পরে প্রাপ্য একটি টাকার বর্তমান মূল্য ₹${f(PW)}। প্রাপ্য টাকা (sum due) কত?`,
        ans: A, pre: '₹', wrong: [PW - TD, A + TD, (PW * 100) / (100 - p.rt)],
        steps: ['PW যেন আসল, সুদ-আসলই দেয় টাকা', rtLine(p), `TD = PW × RT ÷ 100 = ${f(PW)} × ${p.rt} ÷ 100 = ₹${f(TD)}`, `দেয় টাকা = PW + TD = ${f(PW)} + ${f(TD)}`, `= ₹${f(A)}`],
        trick: `এক লাইনে: A = PW × (100 + RT) ÷ 100 = ${f(PW)} × ${100 + p.rt} ÷ 100।`,
      });
    },
  },
  {
    id: 'bdpv', lvl: 1, bn: 'বিল ভাঙালে হাতে কত টাকা',
    gen() {
      const p = per(), A = ri(5, 200) * 100, BD = (A * p.rt) / 100, rec = A - BD, TD = (A * p.rt) / (100 + p.rt);
      return mk({
        en: pick([`A bill for ₹${f(A)} is due ${p.en} hence. If it is discounted at a bank at ${p.R}% per annum, how much does the holder receive?`, `Find the discounted value (cash received) of a bill of ₹${f(A)} due ${p.en} hence, discounted by a banker at ${p.R}% per annum.`]),
        bn: `${p.bn} পরে প্রাপ্য ₹${f(A)}-এর একটি বিল ব্যাংকে বার্ষিক ${p.R}% হারে ভাঙানো (discount) হলো। বিলের মালিক হাতে কত টাকা পাবেন?`,
        ans: rec, pre: '₹', wrong: [A - TD, BD, A + BD],
        steps: ['ব্যাংক পুরো বিলের টাকার উপর সুদ (BD) কেটে নেয়', rtLine(p), `BD = ${f(A)} × ${p.rt} ÷ 100 = ₹${f(BD)}`, `হাতে পাবেন = A − BD = ${f(A)} − ${f(BD)}`, `= ₹${f(rec)}`],
        trick: `A − TD = ₹${f(A - TD)} হলো PW (ন্যায্য দাম); ব্যাংক দেয় তার চেয়ে কম, A − BD।`,
      });
    },
  },
  {
    id: 'si', lvl: 2, bn: 'TD থেকে একই টাকার সরল সুদ',
    gen() {
      const p = per(), { TD, BG, BD, A } = deal(p, 1);
      return mk({
        en: `The true discount on a certain sum due ${p.en} hence at ${p.R}% per annum is ₹${f(TD)}. Find the simple interest on the same sum for the same time and at the same rate.`,
        bn: `বার্ষিক ${p.R}% হারে ${p.bn} পরে প্রাপ্য একটি টাকার প্রকৃত বাট্টা ₹${f(TD)}। একই টাকার উপর একই সময় ও হারে সরল সুদ কত?`,
        ans: BD, pre: '₹', wrong: [TD, BG, A],
        steps: ['টাকাটির (A) উপর সরল সুদ = BD = TD + TD-র উপর সুদ', rtLine(p), `TD-র উপর সুদ = ${f(TD)} × ${p.rt} ÷ 100 = ₹${f(BG)}`, `সরল সুদ = ${f(TD)} + ${f(BG)}`, `= ₹${f(BD)}`],
        trick: `সরাসরি: SI = TD × (100 + RT) ÷ 100 = ${f(TD)} × ${100 + p.rt} ÷ 100।`,
      });
    },
  },
  {
    id: 'cashcredit', lvl: 2, bn: 'নগদ না বাকি — কোনটা সস্তা',
    gen() {
      const p = per(), { PW, A } = deal(p);
      let g; do { g = ri(1, 30) * 10; } while (g >= PW / 4);
      const cashBetter = Math.random() < 0.5, X = cashBetter ? PW - g : PW + g;
      const lab = (c, v) => `${c ? 'Cash' : 'Credit'} is better by ₹${f(v)}`;
      const ans = lab(cashBetter, g);
      return mkS({
        en: `A TV can be bought for ₹${f(X)} cash or for ₹${f(A)} payable after ${p.en}. If money is worth ${p.R}% per annum simple interest, which option is better for the buyer and by how much?`,
        bn: `একটি টিভি নগদে ₹${f(X)}-তে, অথবা ${p.bn} পরে ₹${f(A)} দিয়ে কেনা যায়। টাকার মূল্য বার্ষিক ${p.R}% সরল সুদ হলে ক্রেতার জন্য কোনটা ভালো এবং কত টাকায়?`,
        ans, wrong: [lab(!cashBetter, g), lab(cashBetter, A - X), lab(!cashBetter, A - X), 'Both are equal', lab(cashBetter, A - PW), lab(cashBetter, 2 * g)],
        steps: ['বাকির দামের আজকের মূল্য (PW) বের করে নগদ দামের সাথে তুলনা', rtLine(p), `PW = 100 × ${f(A)} ÷ ${100 + p.rt} = ₹${f(PW)}`, `নগদ ₹${f(X)} ${cashBetter ? '<' : '>'} PW ₹${f(PW)} → ${cashBetter ? 'নগদ' : 'বাকি'} ভালো, পার্থক্য ₹${f(g)}`, `উত্তর: ${ans}`],
        trick: `${f(A)} আর ${f(X)} সরাসরি তুলনা কোরো না — আগে বাকির টাকাকে আজকের মূল্যে (PW) আনো।`,
      });
    },
  },
  {
    id: 'twobills', lvl: 2, bn: 'দুটো কিস্তির মোট বর্তমান মূল্য',
    gen() {
      const R = pick([4, 5, 6, 8, 10, 12, 15, 20]), k1 = ri(5, 60), k2 = ri(5, 60), PW1 = 100 * k1, PW2 = 100 * k2, A1 = k1 * (100 + R), A2 = k2 * (100 + 2 * R), S = A1 + A2;
      return mk({
        en: `A man has to pay ₹${f(A1)} after 1 year and ₹${f(A2)} after 2 years. At ${R}% per annum simple interest, what single sum paid today will clear both debts?`,
        bn: `এক ব্যক্তিকে 1 বছর পরে ₹${f(A1)} এবং 2 বছর পরে ₹${f(A2)} দিতে হবে। বার্ষিক ${R}% সরল সুদে আজ এককালীন কত দিলে দুটো দেনাই শোধ হবে?`,
        ans: PW1 + PW2, pre: '₹', wrong: [(100 * S) / (100 + 2 * R), (100 * S) / (100 + R), S - (S * R) / 100],
        steps: ['প্রতিটি কিস্তির আলাদা PW বের করে যোগ', `1 বছরের PW = 100 × ${f(A1)} ÷ ${100 + R} = ₹${f(PW1)}`, `2 বছরের PW = 100 × ${f(A2)} ÷ ${100 + 2 * R} = ₹${f(PW2)}`, `মোট = ${f(PW1)} + ${f(PW2)}`, `= ₹${f(PW1 + PW2)}`],
        trick: 'দুই কিস্তির সময় আলাদা, তাই যোগ করে একসাথে ভাগ করা যায় না — আলাদা PW নিয়ে যোগ করো।',
      });
    },
  },
  {
    id: 'bdrate', lvl: 3, bn: 'BD ও TD থেকে হার বা সময়',
    gen() {
      const p = per(true), { TD, BG, BD } = deal(p, 1), askR = Math.random() < 0.6;
      if (askR) return mk({
        en: `The banker's discount and the true discount on a bill due ${p.en} hence are ₹${f(BD)} and ₹${f(TD)} respectively. Find the rate of interest per annum.`,
        bn: `${p.bn} পরে প্রাপ্য একটি বিলের ব্যাংকারের বাট্টা ₹${f(BD)} এবং প্রকৃত বাট্টা ₹${f(TD)}। বার্ষিক সুদের হার কত?`,
        ans: p.R, unit: '%', wrong: [(100 * BG) / (BD * p.T), (100 * BG) / TD, p.R + 2, (100 * TD) / (BD * p.T)],
        steps: [`BG = BD − TD = ${f(BD)} − ${f(TD)} = ₹${f(BG)}`, 'BG = TD-র উপর সুদ → BG = TD × R × T ÷ 100', `R = 100 × BG ÷ (TD × T) = 100 × ${f(BG)} ÷ (${f(TD)} × ${p.T})`, `= ${p.R}%`],
        trick: 'BG হলো TD-র উপর সুদ — তাই হরে TD বসে, BD নয়।',
      });
      return mk({
        en: `The banker's discount and the true discount on a bill at ${p.R}% per annum are ₹${f(BD)} and ₹${f(TD)} respectively. After how many years is the bill due?`,
        bn: `বার্ষিক ${p.R}% হারে একটি বিলের ব্যাংকারের বাট্টা ₹${f(BD)} এবং প্রকৃত বাট্টা ₹${f(TD)}। বিলটি কত বছর পরে প্রাপ্য?`,
        ans: p.T, unit: ' years', wrong: [(100 * BG) / (BD * p.R), p.T + 1, 2 * p.T + 1],
        steps: [`BG = BD − TD = ${f(BD)} − ${f(TD)} = ₹${f(BG)}`, 'BG = TD × R × T ÷ 100', `T = 100 × BG ÷ (TD × R) = 100 × ${f(BG)} ÷ (${f(TD)} × ${p.R})`, `= ${p.T} বছর`],
        trick: `যাচাই: ₹${f(TD)}-এর উপর ${p.R}% হারে ${p.T} বছরের সুদ = ₹${f(BG)} = BG।`,
      });
    },
  },
  {
    id: 'tdtwo', lvl: 3, bn: 'T ও 2T সময়ের TD থেকে টাকা',
    gen() {
      const [a, A0] = pick([[4, 702], [5, 231], [8, 783], [10, 66], [12, 868], [15, 299], [20, 42], [25, 15], [50, 6]]);
      const Ts = [1, 2, 3, 4, 5].filter((t) => a % t === 0 && a / t <= 25 && a / t >= 2), T = pick(Ts), R = a / T;
      let A; do { A = A0 * ri(1, 400); } while (A < 1000 || A > 200000);
      const X = (A * a) / (100 + a), Y = (2 * A * a) / (100 + 2 * a);
      return mk({
        en: `The true discount on a certain sum due ${T} year${T > 1 ? 's' : ''} hence is ₹${f(X)}, and the true discount on the same sum due ${2 * T} years hence (same rate) is ₹${f(Y)}. Find the sum.`,
        bn: `একটি টাকা ${T} বছর পরে প্রাপ্য হলে তার প্রকৃত বাট্টা ₹${f(X)}, আর একই হারে ${2 * T} বছর পরে প্রাপ্য হলে প্রকৃত বাট্টা ₹${f(Y)}। টাকাটি কত?`,
        ans: A, pre: '₹', wrong: [(X * Y) / (Y - X), A - X, A + X, (X * Y) / (2 * Y - X)],
        steps: ['ধরি RT = a: TD₁ = A·a/(100 + a), TD₂ = A·2a/(100 + 2a)', 'দুটো থেকে a বাদ দিলে: A = TD₁ × TD₂ ÷ (2TD₁ − TD₂)', `= ${f(X)} × ${f(Y)} ÷ (2 × ${f(X)} − ${f(Y)}) = ${f(X * Y)} ÷ ${f(2 * X - Y)}`, `= ₹${f(A)}`, `যাচাই: PW = ${f(A)} − ${f(X)} = ${f(A - X)}, হার = 100 × ${f(X)} ÷ (${f(A - X)} × ${T}) = ${R}%`],
        trick: 'মনে রাখো: Sum = TD₁·TD₂ ÷ (2TD₁ − TD₂) — দ্বিতীয় TD প্রথমটার দ্বিগুণের চেয়ে সবসময় কম।',
      });
    },
  },
  {
    id: 'ctd', lvl: 3, bn: 'চক্রবৃদ্ধি হারে প্রকৃত বাট্টা',
    gen() {
      const [R, n, base] = pick([[10, 2, 100], [5, 2, 400], [20, 2, 25], [25, 2, 16], [4, 2, 625], [8, 2, 625], [10, 3, 1000], [20, 3, 125]]);
      const PW = base * ri(Math.ceil(2000 / base), Math.floor(300000 / base)), A = (PW * (100 + R) ** n) / 100 ** n, TD = A - PW, askTD = Math.random() < 0.6;
      const m = `(${(100 + R) / gcdN(100 + R, 100)}/${100 / gcdN(100 + R, 100)})^${n}`;
      const siTD = (A * R * n) / (100 + R * n);
      return mk({
        en: `Find the ${askTD ? 'true discount' : 'present worth'} of ₹${f(A)} due ${n} years hence at ${R}% per annum compound interest.`,
        bn: `বার্ষিক ${R}% চক্রবৃদ্ধি হারে ${n} বছর পরে প্রাপ্য ₹${f(A)}-এর ${askTD ? 'প্রকৃত বাট্টা' : 'বর্তমান মূল্য'} কত?`,
        ans: askTD ? TD : PW, pre: '₹', wrong: askTD ? [siTD, (A * R * n) / 100, A - (A * 100) / (100 + R)] : [A - siTD, (A * (100 - R * n)) / 100, (A * 100) / (100 + R)],
        steps: ['চক্রবৃদ্ধিতে: PW = A ÷ (1 + R/100)ⁿ', `(1 + ${R}/100)^${n} = ${m}`, `PW = ${f(A)} ÷ ${m} = ₹${f(PW)}`, ...(askTD ? [`TD = A − PW = ${f(A)} − ${f(PW)}`, `= ₹${f(TD)}`] : [`উত্তর: ₹${f(PW)}`])],
        trick: `সরল সুদের সূত্রে (RT = ${R * n}) করলে TD ₹${f(siTD)} আসে — প্রশ্নে "compound" থাকলে ঘাত (power) ব্যবহার করো।`,
      });
    },
  },
  {
    id: 'sitddiff', lvl: 2, bn: 'একই টাকার SI ও TD-র পার্থক্য',
    gen() {
      const p = per(), { TD, BG, BD, A } = deal(p, 1);
      return mk({
        en: pick([`Find the difference between the simple interest and the true discount on ₹${f(A)} due ${p.en} hence at ${p.R}% per annum.`, `What is the difference between the interest and the true discount on a sum of ₹${f(A)} due ${p.en} hence at ${p.R}% per annum simple interest?`]),
        bn: `বার্ষিক ${p.R}% হারে ${p.bn} পরে প্রাপ্য ₹${f(A)}-এর উপর সরল সুদ ও প্রকৃত বাট্টার পার্থক্য কত?`,
        ans: BG, pre: '₹', wrong: [BD, TD, (BG * p.rt) / 100 + BG],
        steps: [rtLine(p), `পুরো টাকার উপর SI = ${f(A)} × ${p.rt} ÷ 100 = ₹${f(BD)}`, `TD = ${f(A)} × ${p.rt} ÷ ${100 + p.rt} = ₹${f(TD)}`, `পার্থক্য = ${f(BD)} − ${f(TD)} = ₹${f(BG)}`],
        trick: `SI − TD = TD-র উপর সুদ = ${f(TD)} × ${p.rt} ÷ 100 — এটাই banker's gain।`,
      });
    },
  },
  {
    id: 'tdtime2', lvl: 3, bn: 'সময় দ্বিগুণ/অর্ধেক হলে নতুন TD',
    gen() {
      const [a, A0] = pick([[4, 702], [5, 231], [8, 783], [10, 66], [12, 868], [15, 299], [20, 42], [25, 15], [50, 6]]);
      let A; do { A = A0 * ri(1, 400); } while (A < 1000 || A > 200000);
      const X = (A * a) / (100 + a), Y = (2 * A * a) / (100 + 2 * a);
      if (Math.random() < 0.6) return mk({
        en: `The true discount on ₹${f(A)} due after a certain time is ₹${f(X)}. What will be the true discount on the same sum due after double that time, the rate of interest being the same?`,
        bn: `নির্দিষ্ট সময় পরে প্রাপ্য ₹${f(A)}-এর প্রকৃত বাট্টা ₹${f(X)}। একই হারে দ্বিগুণ সময় পরে প্রাপ্য হলে প্রকৃত বাট্টা কত হবে?`,
        ans: Y, pre: '₹', wrong: [2 * X, (2 * A * a) / 100, 2 * X - (X * a) / 100 + 1],
        steps: [`PW = ${f(A)} − ${f(X)} = ₹${f(A - X)}`, `TD = PW-র সুদ → RT = 100 × ${f(X)} ÷ ${f(A - X)} = ${a}`, `দ্বিগুণ সময়ে RT = ${2 * a}`, `নতুন TD = ${f(A)} × ${2 * a} ÷ ${100 + 2 * a} = ₹${f(Y)}`],
        trick: 'সময় দ্বিগুণ হলে TD দ্বিগুণ হয় না (কম হয়) — কারণ PW-ও কমে যায়। আগে R × T বের করো।',
      });
      return mk({
        en: `The true discount on ₹${f(A)} due after a certain time is ₹${f(Y)}. What will be the true discount on the same sum due after half that time, the rate of interest being the same?`,
        bn: `নির্দিষ্ট সময় পরে প্রাপ্য ₹${f(A)}-এর প্রকৃত বাট্টা ₹${f(Y)}। একই হারে অর্ধেক সময় পরে প্রাপ্য হলে প্রকৃত বাট্টা কত হবে?`,
        ans: X, pre: '₹', wrong: [Y / 2, (A * a) / 100, X + (X * a) / 100],
        steps: [`PW = ${f(A)} − ${f(Y)} = ₹${f(A - Y)}`, `RT = 100 × ${f(Y)} ÷ ${f(A - Y)} = ${2 * a}`, `অর্ধেক সময়ে RT = ${a}`, `নতুন TD = ${f(A)} × ${a} ÷ ${100 + a} = ₹${f(X)}`],
        trick: 'অর্ধেক সময়ে TD অর্ধেকের চেয়ে একটু বেশি হয় — Y/2 বিকল্পটা ফাঁদ।',
      });
    },
  },
];

const FIG_TL = `<svg viewBox="0 0 360 130" role="img" aria-label="সময়রেখা: আজ বর্তমান মূল্য PW, T সময় পরে দেয় টাকা A, পার্থক্য TD"><g stroke="currentColor" stroke-width="2.5" fill="none"><path d="M30 80H330"/><path d="M30 72V88M330 72V88"/></g><path d="M40 62Q180 10 320 62" fill="none" stroke="var(--c)" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M320 62l-10 -2l5 -8z" fill="var(--c)"/><g fill="currentColor" font-size="14"><text x="30" y="108" text-anchor="middle">আজ</text><text x="330" y="108" text-anchor="end">T সময় পরে</text><text x="30" y="62" text-anchor="start">PW</text><text x="330" y="56" text-anchor="end">A</text><text x="180" y="30" text-anchor="middle" fill="var(--c)">PW-র সুদ = TD</text><text x="180" y="124" text-anchor="middle">A = PW + TD</text></g></svg>`;

const lessons = [
  {
    t: 'দেয় টাকা, বর্তমান মূল্য ও প্রকৃত বাট্টা', lvl: 1, drill: ['pw', 'td'],
    points: [
      'দেয় টাকা (A, Sum due): ভবিষ্যতের একটি নির্দিষ্ট দিনে যে টাকা দিতে হবে।',
      'বর্তমান মূল্য (PW): আজ যে টাকা সরল সুদে রাখলে ঠিক ওই দিনে A হয়ে যায়।',
      'প্রকৃত বাট্টা (TD) = A − PW। এটা PW-র উপর ওই সময়ের সরল সুদ।',
      'অর্থাৎ PW যেন আসল (Principal), A যেন সুদ-আসল (Amount), TD যেন সুদ (SI)।',
      'ঐকিক পদ্ধতি: RT = 10 হলে ₹110 দেয় টাকার PW ₹100, TD ₹10 — তারপর অনুপাতে।',
    ],
    fig: FIG_TL,
    formula: ['PW = 100 × A ÷ (100 + RT)', 'TD = A × RT ÷ (100 + RT)', 'TD = PW × RT ÷ 100', 'A = PW + TD'],
    exs: [
      { q: '2 বছর পরে প্রাপ্য ₹1,320-এর বার্ষিক 5% হারে PW ও TD কত?', steps: ['RT = 5 × 2 = 10', 'PW = 100 × 1320 ÷ 110 = ₹1,200', 'TD = 1320 − 1200 = ₹120'] },
      { q: 'একই প্রশ্ন ঐকিক পদ্ধতিতে।', steps: ['RT = 10 → ₹110 দেয় হলে PW ₹100', '₹1,320 = 110 × 12', 'PW = 100 × 12 = ₹1,200, TD = 10 × 12 = ₹120'] },
    ],
  },
  {
    t: 'মাসে সময় ও PW থেকে দেয় টাকা', lvl: 1, drill: ['amt', 'sumtd'],
    points: [
      'সময় মাসে থাকলে বছরে রূপান্তর করো: 9 মাস = 9/12 বছর = 3/4 বছর।',
      'আগে R × T একটা সংখ্যা বানিয়ে নাও, তারপর সূত্রে বসাও।',
      'PW জানা থাকলে দেয় টাকা = PW + PW-র সুদ।',
      'TD জানা থাকলে: PW = TD × 100 ÷ RT, তারপর A = PW + TD।',
    ],
    formula: ['T (years) = months ÷ 12', 'A = PW × (100 + RT) ÷ 100', 'PW = TD × 100 ÷ RT', 'A = TD × (100 + RT) ÷ RT'],
    exs: [
      { q: 'বার্ষিক 8% হারে 9 মাস পরে প্রাপ্য ₹2,120-এর PW কত?', steps: ['RT = 8 × 9/12 = 6', 'PW = 100 × 2120 ÷ 106', '= ₹2,000'] },
      { q: '1 বছর পরে প্রাপ্য একটি বিলের 12% হারে TD ₹60। বিলের টাকা কত?', steps: ['PW = 60 × 100 ÷ 12 = ₹500', 'A = 500 + 60', '= ₹560'] },
    ],
  },
  {
    t: 'ব্যাংকারের বাট্টা, ব্যাংকারের লাভ ও হাতে পাওয়া টাকা', lvl: 2, drill: ['bd', 'bdpv', 'bg', 'sitddiff'],
    points: [
      'বিল ভাঙাতে গেলে ব্যাংক পুরো বিলের টাকা (A)-র উপর সুদ কেটে নেয় — এটাই ব্যাংকারের বাট্টা (BD)।',
      'BD = A-র উপর সরল সুদ; TD = PW-র উপর সরল সুদ। তাই সবসময় BD > TD।',
      'ব্যাংকারের লাভ (BG) = BD − TD = TD-র উপর সুদ।',
      'বিলের মালিক হাতে পান A − BD (discounted value), যা PW-র চেয়ে কম।',
      'একই টাকা, একই সময় ও হারে "সরল সুদ" বললে সেটাই BD।',
    ],
    formula: ['BD = A × R × T ÷ 100', 'BG = BD − TD', 'BG = TD × RT ÷ 100', 'Money received = A − BD'],
    exs: [
      { q: '1 বছর পরে প্রাপ্য ₹5,500-এর বিলে বার্ষিক 10% হারে BD, TD ও BG?', steps: ['BD = 5500 × 10 ÷ 100 = ₹550', 'TD = 5500 × 10 ÷ 110 = ₹500', 'BG = 550 − 500 = ₹50 (যাচাই: 500-এর 10% = 50)'] },
      { q: '4 মাস পরে প্রাপ্য ₹6,000-এর বিল 9% হারে ব্যাংকে ভাঙানো হলো। হাতে কত?', steps: ['RT = 9 × 4/12 = 3', 'BD = 6000 × 3 ÷ 100 = ₹180', 'হাতে = 6000 − 180 = ₹5,820'] },
    ],
  },
  {
    t: 'হার-সময় না জেনেও: TD, BD, BG, PW-এর সম্পর্ক', lvl: 2, drill: ['bgf', 'sumbd', 'si', 'sumbg'],
    points: [
      'অনেক প্রশ্নে R বা T দেওয়া থাকে না — তখন এই সম্পর্কগুলো কাজে লাগে।',
      'PW, TD, BG একটা গুণোত্তর ধারার মতো: TD² = PW × BG।',
      'BD ও TD জানা থাকলে বিলের টাকা বের হয় এক সূত্রে।',
      'BD, TD-র উপর সুদ যোগ: BD = TD × (100 + RT) ÷ 100।',
    ],
    table: [['BG', 'TD² ÷ PW'], ['TD', '√(PW × BG)'], ['PW', 'TD² ÷ BG'], ['A (বিলের টাকা)', 'BD × TD ÷ (BD − TD)'], ['BD', 'TD + BG']],
    formula: ['BG = TD² ÷ PW', 'A = BD × TD ÷ (BD − TD)', 'BD = TD × (100 + RT) ÷ 100'],
    exs: [
      { q: 'একটি বিলের BD ₹120 এবং TD ₹100। বিলের টাকা কত?', steps: ['BG = 120 − 100 = 20', 'A = 120 × 100 ÷ 20', '= ₹600'] },
      { q: 'TD ₹120, PW ₹1,200 হলে BG ও BD কত?', steps: ['BG = 120² ÷ 1200 = 14400 ÷ 1200 = ₹12', 'BD = TD + BG = 120 + 12', '= ₹132'] },
    ],
  },
  {
    t: 'বাস্তব প্রয়োগ: নগদ বনাম বাকি, কিস্তির PW', lvl: 2, drill: ['cashcredit', 'credit', 'twobills'],
    points: [
      'বাকির দাম ভবিষ্যতের টাকা; তার PW-ই আজকের আসল দাম।',
      'নগদ দাম < বাকির PW হলে নগদে কেনা ভালো; উল্টো হলে বাকিতে।',
      'নগদে কিনে বাকিতে বেচলে: লাভ = বাকির দামের PW − নগদ ক্রয়মূল্য।',
      'ভিন্ন সময়ের কয়েকটি দেনা: প্রতিটির আলাদা PW নিয়ে যোগ করো।',
    ],
    formula: ['True SP = PW of credit price', 'Total PW = PW₁ + PW₂ + …'],
    exs: [
      { q: '₹2,000 নগদে কিনে 6 মাস পরে দেয় ₹2,163-তে বিক্রি। হার বার্ষিক 6% হলে লাভ?', steps: ['RT = 6 × 6/12 = 3', 'PW = 100 × 2163 ÷ 103 = ₹2,100', 'লাভ = 2100 − 2000 = ₹100'] },
      { q: '1 বছর পরে ₹1,100 ও 2 বছর পরে ₹1,200 দিতে হবে। 10% সরল সুদে আজ এককালীন কত?', steps: ['PW₁ = 100 × 1100 ÷ 110 = ₹1,000', 'PW₂ = 100 × 1200 ÷ 120 = ₹1,000', 'মোট = ₹2,000'] },
    ],
  },
  {
    t: 'হার ও সময় বের করা; T ও 2T-এর TD', lvl: 3, drill: ['rate', 'time', 'bdrate', 'tdtwo', 'tdtime2'],
    points: [
      'হার/সময় বের করতে সবসময় PW-র উপর সুদ (TD) ধরো: R = 100 × TD ÷ (PW × T)।',
      'BD ও TD দেওয়া থাকলে: BG = BD − TD, আর BG = TD-র উপর সুদ → R = 100 × BG ÷ (TD × T)।',
      'একই টাকার T সময়ের TD = x, 2T সময়ের TD = y হলে টাকা = xy ÷ (2x − y)।',
      'y সবসময় 2x-এর চেয়ে কম, কারণ সময় বাড়লে PW কমে।',
    ],
    formula: ['R = 100 × TD ÷ (PW × T)', 'R = 100 × BG ÷ (TD × T)', 'Sum = TD₁ × TD₂ ÷ (2TD₁ − TD₂)'],
    exs: [
      { q: '2 বছর পরে প্রাপ্য ₹2,240-এর TD ₹240। হার কত?', steps: ['PW = 2240 − 240 = ₹2,000', 'R = 100 × 240 ÷ (2000 × 2)', '= 6%'] },
      { q: 'একটি টাকার 1 বছরের TD ₹60, একই হারে 2 বছরের TD ₹110। টাকাটি ও হার কত?', steps: ['Sum = 60 × 110 ÷ (120 − 110) = 6600 ÷ 10 = ₹660', 'PW = 660 − 60 = ₹600', 'R = 100 × 60 ÷ (600 × 1) = 10%'] },
      { q: '1 বছর পরে প্রাপ্য বিলের BD ₹66, TD ₹60। হার?', steps: ['BG = 66 − 60 = ₹6', 'R = 100 × 6 ÷ (60 × 1)', '= 10%'] },
    ],
  },
  {
    t: 'চক্রবৃদ্ধি হারে প্রকৃত বাট্টা', lvl: 3, drill: ['ctd'],
    points: [
      'প্রশ্নে "compound interest" থাকলে PW = A ÷ (1 + R/100)ⁿ।',
      'TD = A − PW, ঠিক সরল সুদের মতোই — শুধু PW-র সূত্র বদলায়।',
      'হিসাব সহজ করতে (1 + R/100)-কে ভগ্নাংশে লেখো: 10% → 11/10, 5% → 21/20, 20% → 6/5, 25% → 5/4।',
      'একই A, R, n-এ চক্রবৃদ্ধির TD সরল সুদের TD-র চেয়ে বেশি।',
    ],
    formula: ['PW = A ÷ (1 + R/100)ⁿ', 'TD = A − PW'],
    exs: [
      { q: '2 বছর পরে প্রাপ্য ₹1,210-এর 10% চক্রবৃদ্ধি হারে TD কত?', steps: ['(1 + 10/100)² = (11/10)² = 121/100', 'PW = 1210 × 100 ÷ 121 = ₹1,000', 'TD = 1210 − 1000 = ₹210'] },
      { q: 'একই টাকায় সরল সুদে TD কত হতো? তুলনা করো।', steps: ['RT = 10 × 2 = 20', 'TD = 1210 × 20 ÷ 120 = ₹201.67', 'চক্রবৃদ্ধির TD (₹210) বেশি'] },
    ],
  },
];

const calcs = [
  {
    id: 'all', name: 'PW, TD, BD, BG একসাথে', fields: [{ k: 'a', l: 'বিলের টাকা A (₹)', d: 5500 }, { k: 'r', l: 'বার্ষিক হার R (%)', d: 10 }, { k: 't', l: 'সময় T (বছর; 9 মাস = 0.75)', d: 1 }],
    run: ({ a, r, t }) => {
      if (!(a > 0 && r > 0 && t > 0)) return null;
      const rt = r * t, TD = (a * rt) / (100 + rt), PW = a - TD, BD = (a * rt) / 100, BG = BD - TD;
      return {
        ans: `PW ₹${f(PW)}, TD ₹${f(TD)}, BD ₹${f(BD)}, BG ₹${f(BG)}`,
        steps: [`RT = ${f(r)} × ${f(t)} = ${f(rt)}`, `TD = ${f(a)} × ${f(rt)} ÷ ${f(100 + rt)} = ₹${f(TD)}`, `PW = A − TD = ₹${f(PW)}`, `BD = ${f(a)} × ${f(rt)} ÷ 100 = ₹${f(BD)}`, `BG = BD − TD = ₹${f(BG)}`, `ব্যাংক থেকে হাতে = A − BD = ₹${f(a - BD)}`],
      };
    },
  },
  {
    id: 'sum', name: 'BD ও TD থেকে বিলের টাকা', fields: [{ k: 'bd', l: 'ব্যাংকারের বাট্টা BD (₹)', d: 120 }, { k: 'td', l: 'প্রকৃত বাট্টা TD (₹)', d: 100 }],
    run: ({ bd, td }) => {
      if (!(td > 0 && bd > td)) return null;
      const A = (bd * td) / (bd - td);
      return { ans: `₹${f(A)}`, steps: [`BG = BD − TD = ${f(bd)} − ${f(td)} = ${f(bd - td)}`, 'A = BD × TD ÷ (BD − TD)', `= ${f(bd * td)} ÷ ${f(bd - td)} = ₹${f(A)}`, `PW = A − TD = ₹${f(A - td)}`] };
    },
  },
  {
    id: 'bg', name: 'TD ও PW থেকে BG', fields: [{ k: 'td', l: 'প্রকৃত বাট্টা TD (₹)', d: 120 }, { k: 'pw', l: 'বর্তমান মূল্য PW (₹)', d: 1200 }],
    run: ({ td, pw }) => {
      if (!(td > 0 && pw > 0)) return null;
      const BG = (td * td) / pw;
      return { ans: `BG ₹${f(BG)}, BD ₹${f(td + BG)}`, steps: ['BG = TD² ÷ PW', `= ${f(td * td)} ÷ ${f(pw)} = ₹${f(BG)}`, `BD = TD + BG = ₹${f(td + BG)}`, `বিলের টাকা = PW + TD = ₹${f(pw + td)}`] };
    },
  },
  {
    id: 'rate', name: 'A, TD ও সময় থেকে হার', fields: [{ k: 'a', l: 'দেয় টাকা A (₹)', d: 2240 }, { k: 'td', l: 'প্রকৃত বাট্টা TD (₹)', d: 240 }, { k: 't', l: 'সময় T (বছর)', d: 2 }],
    run: ({ a, td, t }) => {
      if (!(a > 0 && td > 0 && td < a && t > 0)) return null;
      const PW = a - td, R = (100 * td) / (PW * t);
      return { ans: `${f(R)}% বার্ষিক`, steps: [`PW = A − TD = ${f(a)} − ${f(td)} = ₹${f(PW)}`, 'R = 100 × TD ÷ (PW × T)', `= 100 × ${f(td)} ÷ (${f(PW)} × ${f(t)})`, `= ${f(R)}%`] };
    },
  },
  {
    id: 'ctd', name: 'চক্রবৃদ্ধি হারে PW ও TD', fields: [{ k: 'a', l: 'দেয় টাকা A (₹)', d: 1210 }, { k: 'r', l: 'বার্ষিক হার R (%)', d: 10 }, { k: 'n', l: 'বছর n', d: 2 }],
    run: ({ a, r, n }) => {
      if (!(a > 0 && r > 0 && n > 0 && n <= 50)) return null;
      const fac = (1 + r / 100) ** n, PW = a / fac;
      return { ans: `PW ₹${f(PW)}, TD ₹${f(a - PW)}`, steps: [`(1 + ${f(r)}/100)^${f(n)} = ${f(fac)}`, `PW = ${f(a)} ÷ ${f(fac)} = ₹${f(PW)}`, `TD = A − PW = ₹${f(a - PW)}`] };
    },
  },
];

const notes = {
  concept: [
    'দেয় টাকা (A, sum due / bill): ভবিষ্যতের একটা নির্দিষ্ট দিনে যে টাকা দিতে হবে।',
    'বর্তমান মূল্য (PW): আজ যে টাকা সরল সুদে রাখলে ঠিক সেই দিনে A হয়। অর্থাৎ PW = আসল, A = সুদ-আসল।',
    'প্রকৃত বাট্টা (TD) = A − PW = PW-র উপর সুদ। এটাই "ন্যায্য" ছাড়।',
    'ব্যাংকারের বাট্টা (BD) = পুরো A-র উপর সুদ — ব্যাংক বিল ভাঙানোর সময় এটাই কাটে।',
    'ব্যাংকারের লাভ (BG) = BD − TD = TD-র উপর সুদ। তাই সবসময় BD > TD।',
    'মূল mental model: PW → (সুদ) → A হলো এক ধাপ সুদ; TD → (সুদ) → BD হলো আরেক ধাপ। প্রতি ধাপে একই গুণক (100 + RT)/100।',
    'তাই PW : TD = 100 : RT এবং TD : BG = 100 : RT — ফলে TD² = PW × BG।',
    'আগে R × T একটা সংখ্যা বানিয়ে নাও (মাস হলে ÷ 12) — সব সূত্রে RT-ই বসে।',
    'ঐকিক পদ্ধতি: RT = 10 হলে ₹110 দেয় টাকায় PW 100, TD 10, BD 11, BG 1।',
    'বাস্তব প্রশ্ন (নগদ বনাম বাকি, কিস্তি): ভবিষ্যতের টাকাকে PW-তে এনে আজকের টাকার সাথে তুলনা।',
    'প্রশ্নে compound interest থাকলে PW = A ÷ (1 + R/100)ⁿ।',
  ],
  patterns: [
    { name: 'বর্তমান মূল্য (PW)', identify: 'দেখলেই বুঝবে: "present worth of ₹A due T years hence at R%"।', method: ['RT বের করো', 'PW = 100A/(100 + RT)'], trap: 'A থেকে A-র RT% বাদ দিলে ভুল (ওটা A − BD)।', ex: { q: '2 বছর পরে প্রাপ্য ₹1,320-এর বার্ষিক 5% হারে PW?', steps: ['RT = 10', 'PW = 100 × 1320/110', '= ₹1,200'] }, types: ['pw'] },
    { name: 'প্রকৃত বাট্টা (TD)', identify: 'দেখলেই বুঝবে: "true discount on ₹A due ... at R%"।', method: ['RT বের করো (মাস হলে ÷ 12)', 'TD = A × RT/(100 + RT)'], ex: { q: '9 মাস পরে প্রাপ্য ₹2,120-এর বার্ষিক 8% হারে TD?', steps: ['RT = 8 × 9/12 = 6', 'TD = 2120 × 6/106', '= ₹120'] }, types: ['td'] },
    { name: 'PW থেকে দেয় টাকা', identify: 'দেখলেই বুঝবে: "present worth of a sum due ... is ₹X; find the sum"।', method: ['PW-কে আসল ধরো', 'A = PW × (100 + RT)/100'], ex: { q: '6 মাস পরে প্রাপ্য একটি টাকার 12% হারে PW ₹2,500। দেয় টাকা?', steps: ['RT = 12 × 6/12 = 6', 'A = 2500 × 106/100', '= ₹2,650'] }, types: ['amt'] },
    { name: 'TD থেকে বিলের টাকা', identify: 'দেখলেই বুঝবে: "true discount on a bill due ... is ₹X; find the amount of the bill"।', method: ['PW = TD × 100/RT', 'A = PW + TD'], shortcut: 'A = TD × (100 + RT)/RT', ex: { q: '9 মাস পরে প্রাপ্য একটি বিলের 8% হারে TD ₹90। বিলের টাকা?', steps: ['RT = 6', 'PW = 90 × 100/6 = ₹1,500', 'A = 1500 + 90 = ₹1,590'] }, types: ['sumtd'] },
    { name: 'ব্যাংকারের বাট্টা (BD)', identify: 'দেখলেই বুঝবে: "banker\'s discount on a bill of ₹A"।', method: ['BD = A × RT/100 (পুরো বিলের উপর সরল সুদ)'], trap: 'BD-তে (100 + RT) দিয়ে ভাগ নেই।', ex: { q: '4 মাস পরে প্রাপ্য ₹7,300-এর বিলে 9% হারে BD?', steps: ['RT = 9 × 4/12 = 3', 'BD = 7300 × 3/100', '= ₹219'] }, types: ['bd'] },
    { name: 'বিল ভাঙালে হাতে টাকা', identify: 'দেখলেই বুঝবে: "bill discounted at a bank — how much does the holder receive / discounted value"।', method: ['BD = A × RT/100', 'হাতে = A − BD'], trap: 'A − TD (PW) নয় — ব্যাংক BD কাটে।', ex: { q: '3 মাস পরে প্রাপ্য ₹12,000-এর বিল 12% হারে ভাঙানো হলো। হাতে কত?', steps: ['RT = 3', 'BD = 12000 × 3/100 = ₹360', 'হাতে = 12000 − 360 = ₹11,640'] }, types: ['bdpv'] },
    { name: 'বিল থেকে BG', identify: 'দেখলেই বুঝবে: "banker\'s gain on a bill of ₹A due ..."।', method: ['TD = A·RT/(100 + RT)', 'BG = TD × RT/100 (বা BD − TD)'], ex: { q: '1 বছর পরে প্রাপ্য ₹5,500-এর বিলে 10% হারে BG?', steps: ['TD = 5500 × 10/110 = ₹500', 'BG = 500 × 10/100', '= ₹50'] }, types: ['bg'] },
    { name: 'TD, PW, BG সম্পর্ক (হার-সময় ছাড়া)', identify: 'দেখলেই বুঝবে: শুধু TD, PW, BG-র দুটো দেওয়া, R বা T নেই।', method: ['BG = TD²/PW', 'PW = TD²/BG', 'TD = √(PW × BG)'], trap: 'হরে PW বসে, A নয়।', ex: { q: 'একটি বিলের TD ₹150 ও PW ₹1,500। BG কত?', steps: ['BG = 150²/1500', '= 22500/1500', '= ₹15'] }, types: ['bgf'] },
    { name: 'BD ও TD থেকে বিলের টাকা', identify: 'দেখলেই বুঝবে: "BD and TD on a bill are ₹X and ₹Y" বা "SI and TD on a sum are …"।', method: ['BG = BD − TD', 'A = BD × TD/(BD − TD)'], trap: 'একই টাকার "simple interest" মানেই BD।', ex: { q: 'একটি বিলের BD ₹132 ও TD ₹120। বিলের টাকা?', steps: ['BG = 12', 'A = 132 × 120/12', '= ₹1,320'] }, types: ['sumbd'] },
    { name: 'TD থেকে একই টাকার SI', identify: 'দেখলেই বুঝবে: "TD on a sum is ₹X; find SI on the same sum for the same time and rate"।', method: ['SI (= BD) = TD + TD-র উপর সুদ', 'SI = TD × (100 + RT)/100'], ex: { q: '2 বছর পরে প্রাপ্য একটি টাকার 5% হারে TD ₹100। একই টাকার SI?', steps: ['RT = 10', 'SI = 100 × 110/100', '= ₹110'] }, types: ['si'] },
    { name: 'SI ও TD-র পার্থক্য', identify: 'দেখলেই বুঝবে: "difference between simple interest and true discount on ₹A due …"।', method: ['SI = A × RT/100, TD = A × RT/(100 + RT)', 'পার্থক্য = SI − TD (= BG)'], ex: { q: '4 বছর পরে প্রাপ্য ₹2,400-এর 5% হারে SI ও TD-র পার্থক্য?', steps: ['RT = 20; SI = 2400 × 20/100 = ₹480', 'TD = 2400 × 20/120 = ₹400', 'পার্থক্য = ₹80'] }, types: ['sitddiff'] },
    { name: 'BG থেকে TD, বিলের টাকা বা BD', identify: 'দেখলেই বুঝবে: "banker\'s gain on a bill due … is ₹X; find the bill / BD"।', method: ['TD = BG × 100/RT', 'PW = TD × 100/RT, A = PW + TD', 'BD = TD + BG'], ex: { q: '1 বছর পরে প্রাপ্য বিলের 10% হারে BG ₹6। বিলের টাকা ও BD?', steps: ['TD = 6 × 100/10 = ₹60', 'PW = 600, A = 600 + 60 = ₹660', 'BD = 60 + 6 = ₹66'] }, types: ['sumbg'] },
    { name: 'TD থেকে হার বা সময়', identify: 'দেখলেই বুঝবে: A, TD আর R বা T-র একটা দেওয়া — অন্যটা চাওয়া।', method: ['PW = A − TD', 'TD = PW-র সুদ: R = 100·TD/(PW·T) বা T = 100·TD/(PW·R)'], trap: 'A-র উপর সুদ ধরলে হার কম আসে।', ex: { q: '₹1,770-এর 6% হারে TD ₹270। কত বছর পরে প্রাপ্য?', steps: ['PW = 1770 − 270 = ₹1,500', 'T = 100 × 270/(1500 × 6)', '= 3 বছর'] }, types: ['rate', 'time'] },
    { name: 'BD ও TD থেকে হার বা সময়', identify: 'দেখলেই বুঝবে: BD, TD এবং সময় (বা হার) দেওয়া।', method: ['BG = BD − TD', 'BG = TD-র সুদ → R = 100·BG/(TD·T)'], ex: { q: '1 বছর পরে প্রাপ্য বিলের BD ₹66, TD ₹60। হার?', steps: ['BG = 6', 'R = 100 × 6/(60 × 1)', '= 10%'] }, types: ['bdrate'] },
    { name: 'T ও 2T সময়ের TD থেকে টাকা', identify: 'দেখলেই বুঝবে: "TD for 1 year is ₹X and for 2 years (same rate) is ₹Y; find the sum"।', method: ['A = X·Y/(2X − Y)', 'তারপর PW = A − X, R = 100X/(PW·T)'], ex: { q: '1 বছরের TD ₹60, একই হারে 2 বছরের TD ₹110। টাকা?', steps: ['A = 60 × 110/(120 − 110)', '= 6600/10', '= ₹660'] }, types: ['tdtwo'] },
    { name: 'সময় দ্বিগুণ/অর্ধেক হলে নতুন TD', identify: 'দেখলেই বুঝবে: "TD on ₹A due after a certain time is ₹X; TD on the same sum due after double the time?"।', method: ['PW = A − X', 'RT = 100X/PW', 'নতুন RT = 2RT (বা RT/2) → নতুন TD = A·RT′/(100 + RT′)'], trap: 'সময় দ্বিগুণ হলে TD দ্বিগুণ হয় না।', ex: { q: 'কিছু সময় পরে প্রাপ্য ₹660-এর TD ₹60। দ্বিগুণ সময়ে TD?', steps: ['PW = 600 → RT = 100 × 60/600 = 10', 'নতুন RT = 20', 'TD = 660 × 20/120 = ₹110'] }, types: ['tdtime2'] },
    { name: 'নগদ বনাম বাকি — কোনটা সস্তা', identify: 'দেখলেই বুঝবে: "₹X cash or ₹Y after n months; which is better"।', method: ['বাকির দামের PW বের করো', 'নগদ < PW হলে নগদ ভালো, নয়তো বাকি', 'পার্থক্য = |নগদ − PW|'], ex: { q: 'একটি জিনিস নগদে ₹9,800 অথবা 1 বছর পরে ₹11,000। 10% হারে কোনটা ভালো?', steps: ['PW = 11000 × 100/110 = ₹10,000', '9800 < 10000', 'নগদ ভালো, ₹200 কম'] }, types: ['cashcredit'] },
    { name: 'নগদে কেনা, বাকিতে বেচা', identify: 'দেখলেই বুঝবে: "buys for ₹X cash and sells for ₹Y at a credit of n months; find gain"।', method: ['বাকি বিক্রয়মূল্যের PW = আসল বিক্রয়মূল্য', 'লাভ = PW − নগদ ক্রয়মূল্য'], trap: 'সরাসরি Y − X করলে ভুল।', ex: { q: 'নগদ ₹4,400-তে কিনে 9 মাস বাকিতে ₹4,770-তে বেচা; টাকার মূল্য 8%। লাভ?', steps: ['RT = 6', 'PW = 4770 × 100/106 = ₹4,500', 'লাভ = 4500 − 4400 = ₹100'] }, types: ['credit'] },
    { name: 'কয়েকটি কিস্তির মোট বর্তমান মূল্য', identify: 'দেখলেই বুঝবে: "₹X due after 1 year and ₹Y after 2 years; what single sum now clears both"।', method: ['প্রতিটি কিস্তির নিজের RT দিয়ে আলাদা PW', 'সব PW যোগ করো'], ex: { q: '1 বছর পরে ₹2,100 ও 2 বছর পরে ₹3,300; 5% সরল সুদে আজ কত দিলে শোধ?', steps: ['PW₁ = 2100 × 100/105 = ₹2,000', 'PW₂ = 3300 × 100/110 = ₹3,000', 'মোট = ₹5,000'] }, types: ['twobills'] },
    { name: 'চক্রবৃদ্ধি হারে TD', identify: 'দেখলেই বুঝবে: "true discount ... at R% compound interest"।', method: ['PW = A ÷ (1 + R/100)ⁿ', 'TD = A − PW'], ex: { q: '2 বছর পরে প্রাপ্য ₹1,323-এর 5% চক্রবৃদ্ধি হারে TD?', steps: ['(21/20)² = 441/400', 'PW = 1323 × 400/441 = ₹1,200', 'TD = 1323 − 1200 = ₹123'] }, types: ['ctd'] },
  ],
  mistakes: [
    'TD-কে A-র উপর সুদ ধরা (সেটা BD)।',
    'BD-তে (100 + RT) দিয়ে ভাগ করা।',
    'BG = TD²/PW-তে PW-র জায়গায় A বসানো।',
    'মাসকে বছরে না এনে RT বানানো।',
    'বিল ভাঙালে হাতে A − TD ধরা — ব্যাংক BD কাটে।',
    'নগদ ও বাকি দাম সরাসরি তুলনা করা।',
    'দুই কিস্তি যোগ করে একসাথে ভাগ করা।',
    'সময় দ্বিগুণ হলে TD দ্বিগুণ ধরা।',
  ],
  revise: [
    'PW = 100A/(100 + RT)',
    'TD = A·RT/(100 + RT) = PW·RT/100',
    'A = PW + TD = TD(100 + RT)/RT',
    'BD = A·RT/100',
    'BG = BD − TD = TD·RT/100',
    'BG = TD²/PW; TD = √(PW × BG)',
    'A = BD·TD/(BD − TD)',
    'Money received from bank = A − BD',
    'TD for T and 2T: A = TD₁·TD₂/(2TD₁ − TD₂)',
    'Compound: PW = A/(1 + R/100)ⁿ',
    'RT = 10 ⇒ A : PW : TD : BD : BG = 110 : 100 : 10 : 11 : 1',
  ],
};

export default { id: 'discount', icon: '℅', en: "True & Banker's Discount", bn: 'প্রকৃত বাট্টা ও ব্যাংকারের বাট্টা', color: '#9f1239', types, lessons, calcs, notes };
