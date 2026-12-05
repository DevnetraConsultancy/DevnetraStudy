import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';

const lcm = (a, b) => (a / gcd(a, b)) * b;
const G = (arr) => arr.reduce((x, y) => gcd(x, y));
const L = (arr) => arr.reduce((x, y) => lcm(x, y));
const factorise = (n) => { const r = []; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) r.push([p, e]); } if (n > 1) r.push([n, 1]); return r; };
const fs = (n) => factorise(n).map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(' × ') || '1';
const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? `${n}` : `${n}/${d}`; };
const SMALL = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48];
const BELL = [6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48, 60];
const coprimeSet = (k, lo, hi) => {
  let m;
  do { m = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, k); } while (G(m) !== 1);
  return m.sort((a, b) => a - b);
};
const factLines = (nums) => nums.map((n) => `${f(n)} = ${fs(n)}`);
const listAnd = (a) => a.map(f).join(', ');

const types = [
  {
    id: 'hcf', lvl: 1, bn: 'গ.সা.গু. (HCF) নির্ণয়',
    gen() {
      const k = pick([2, 3]), h = ri(4, 36), m = coprimeSet(k, 2, 15), nums = m.map((x) => x * h);
      return mk({
        en: `Find the HCF of ${listAnd(nums)}.`, bn: `${listAnd(nums)}-এর গ.সা.গু. (HCF) কত?`,
        ans: h, wrong: [2 * h, h % 2 === 0 ? h / 2 : 3 * h, nums[0], h + m[0]],
        steps: [...factLines(nums), 'সব সংখ্যায় যে মৌলিক উৎপাদক আছে, তার সবচেয়ে ছোট ঘাত নাও', `HCF = ${fs(h)} = ${h}`],
        trick: `উত্তর বসিয়ে যাচাই: ${listAnd(nums)} ÷ ${h} = ${listAnd(m)} — এদের আর কোনো সাধারণ উৎপাদক নেই।`,
      });
    },
  },
  {
    id: 'lcm', lvl: 1, bn: 'ল.সা.গু. (LCM) নির্ণয়',
    gen() {
      let nums;
      do { nums = shuffle(SMALL).slice(0, pick([2, 3, 3])).sort((a, b) => a - b); } while (L(nums) > 5000 || L(nums) === nums[nums.length - 1]);
      const l = L(nums), P = nums.reduce((a, b) => a * b, 1);
      return mk({
        en: `Find the LCM of ${listAnd(nums)}.`, bn: `${listAnd(nums)}-এর ল.সা.গু. (LCM) কত?`,
        ans: l, wrong: [P, 2 * l, l / 2, P / G(nums)],
        steps: [...factLines(nums), 'প্রতিটি মৌলিক উৎপাদকের সবচেয়ে বড় ঘাত নাও', `LCM = ${fs(l)} = ${f(l)}`],
        trick: 'LCM সবসময় বড় সংখ্যাটির গুণিতক — বিকল্পগুলো বড় সংখ্যা দিয়ে ভাগ করে দেখো।',
      });
    },
  },
  {
    id: 'prod', lvl: 1, bn: 'HCF × LCM = গুণফল',
    gen() {
      const h = ri(3, 25), [p, q] = coprimeSet(2, 2, 13), a = h * p, b = h * q, l = h * p * q, giveA = Math.random() < 0.5;
      const g = giveA ? a : b, ans = giveA ? b : a;
      return mk({
        en: `The HCF and LCM of two numbers are ${h} and ${f(l)} respectively. If one of the numbers is ${g}, find the other.`,
        bn: `দুটি সংখ্যার গ.সা.গু. ${h} এবং ল.সা.গু. ${f(l)}। একটি সংখ্যা ${g} হলে অন্যটি কত?`,
        ans, wrong: [l / h, l / g, (l * g) / (h * h), l - g],
        steps: ['দুটি সংখ্যার গুণফল = HCF × LCM', `${g} × অন্য সংখ্যা = ${h} × ${f(l)} = ${f(h * l)}`, `অন্য সংখ্যা = ${f(h * l)} ÷ ${g}`, `= ${ans}`],
        trick: 'এই সূত্র শুধু দুটি সংখ্যার জন্য; তিনটি সংখ্যায় খাটে না।',
      });
    },
  },
  {
    id: 'frac', lvl: 2, bn: 'ভগ্নাংশের HCF ও LCM',
    gen() {
      let n, d;
      do {
        const kn = ri(1, 4), kd = ri(1, 5);
        n = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).map((x) => x * kn);
        d = shuffle([2, 3, 4, 5, 6, 7, 9, 10, 12]).slice(0, 3).map((x) => x * kd);
      } while (n.some((x, i) => gcd(x, d[i]) !== 1) || n.every((x, i) => x === n[0]) || L(d) > 400);
      const isH = Math.random() < 0.5;
      const Hn = G(n), Ln = L(n), Hd = G(d), Ld = L(d);
      const ans = isH ? fr(Hn, Ld) : fr(Ln, Hd);
      const W = isH ? [fr(Hn, Hd), fr(Ln, Ld), fr(Ld, Hn), fr(Ln, Hd)] : [fr(Ln, Ld), fr(Hn, Ld), fr(Hd, Ln), fr(Hn, Hd)];
      const list = n.map((x, i) => `${x}/${d[i]}`).join(', ');
      return mkS({
        en: `Find the ${isH ? 'HCF' : 'LCM'} of ${list}.`, bn: `${list}-এর ${isH ? 'গ.সা.গু. (HCF)' : 'ল.সা.গু. (LCM)'} কত?`,
        ans, wrong: [...W, fr(Hn * 2, Ld), fr(Ln * 2, Hd), fr(Hn, Ld * 2), fr(Ln, Hd * 3)],
        steps: [isH ? 'ভগ্নাংশের HCF = লবগুলোর HCF ÷ হরগুলোর LCM' : 'ভগ্নাংশের LCM = লবগুলোর LCM ÷ হরগুলোর HCF', `লব ${n.join(', ')} → ${isH ? `HCF = ${Hn}` : `LCM = ${Ln}`}`, `হর ${d.join(', ')} → ${isH ? `LCM = ${Ld}` : `HCF = ${Hd}`}`, `উত্তর = ${isH ? `${Hn}/${Ld}` : `${Ln}/${Hd}`}${(isH ? `${Hn}/${Ld}` : `${Ln}/${Hd}`) !== ans ? ` = ${ans}` : ''}`],
        trick: 'HCF-এ ওপরে HCF, নিচে LCM; LCM-এ ওপরে LCM, নিচে HCF — ওপর-নিচ উল্টো। প্রতিটি ভগ্নাংশ আগে লঘিষ্ঠ আকারে আনতে হবে।',
      });
    },
  },
  {
    id: 'remgiven', lvl: 2, bn: 'নির্দিষ্ট ভাগশেষ রেখে বৃহত্তম ভাজক',
    gen() {
      const g = ri(9, 70), same = Math.random() < 0.5;
      const m = coprimeSet(same ? 3 : 2, 3, 40);
      const r = same ? Array(3).fill(ri(1, Math.min(g - 1, 20))) : [ri(1, g - 1), ri(1, g - 1)];
      const N = m.map((x, i) => g * x + r[i]);
      const D = N.map((x, i) => x - r[i]);
      return mk({
        en: same ? `Find the greatest number which divides ${listAnd(N)} leaving a remainder ${r[0]} in each case.` : `Find the greatest number which divides ${N[0]} and ${N[1]} leaving remainders ${r[0]} and ${r[1]} respectively.`,
        bn: same ? `কোন বৃহত্তম সংখ্যা দিয়ে ${listAnd(N)}-কে ভাগ করলে প্রতিক্ষেত্রে ${r[0]} ভাগশেষ থাকে?` : `কোন বৃহত্তম সংখ্যা দিয়ে ${N[0]} ও ${N[1]}-কে ভাগ করলে যথাক্রমে ${r[0]} ও ${r[1]} ভাগশেষ থাকে?`,
        ans: g, wrong: [G(N), G(N.map((x, i) => x + r[i])), 2 * g, g + Math.max(...r), same ? G(N.map((x) => x - r[0] - 1)) : G([N[0] - r[1], N[1] - r[0]])].filter((x) => x > 1),
        steps: [`ভাগশেষ বাদ দিলে সংখ্যাগুলো পুরো ভাগ যাবে: ${N.map((x, i) => `${x} − ${r[i]} = ${D[i]}`).join(', ')}`, `নির্ণেয় সংখ্যা = HCF(${listAnd(D)})`, ...factLines(D), `HCF = ${g}`],
        trick: `ভাজককে ভাগশেষের (${Math.max(...r)}) চেয়ে বড় হতেই হবে — ছোট বিকল্প সরাসরি বাদ।`,
      });
    },
  },
  {
    id: 'leastrem', lvl: 2, bn: 'ভাগশেষ রেখে ক্ষুদ্রতম সংখ্যা',
    gen() {
      let d;
      do { d = shuffle(SMALL).slice(0, 3).sort((a, b) => a - b); } while (L(d) > 3000 || L(d) === d[2]);
      const l = L(d), v = pick(['same', 'same', 'diff']);
      if (v === 'same') {
        const r = ri(1, d[0] - 1);
        return mk({
          en: `Find the least number (other than ${r}) which when divided by ${listAnd(d)} leaves a remainder ${r} in each case.`,
          bn: `${r} বাদে কোন ক্ষুদ্রতম সংখ্যাকে ${listAnd(d)} দিয়ে ভাগ করলে প্রতিক্ষেত্রে ${r} ভাগশেষ থাকে?`,
          ans: l + r, wrong: [l, l - r, 2 * l + r, d[0] * d[1] * d[2] + r],
          steps: [...factLines(d), `LCM(${listAnd(d)}) = ${f(l)}`, `LCM সব দিয়ে পুরো ভাগ যায়; ভাগশেষ ${r} চাই, তাই ${r} যোগ`, `= ${f(l)} + ${r} = ${f(l + r)}`],
          trick: 'সমান ভাগশেষ → LCM + ভাগশেষ।',
        });
      }
      const k = ri(1, d[0] - 1), rs = d.map((x) => x - k);
      return mk({
        en: `Find the least number which when divided by ${listAnd(d)} leaves remainders ${listAnd(rs)} respectively.`,
        bn: `কোন ক্ষুদ্রতম সংখ্যাকে ${listAnd(d)} দিয়ে ভাগ করলে যথাক্রমে ${listAnd(rs)} ভাগশেষ থাকে?`,
        ans: l - k, wrong: [l + k, l, l + rs[0], l - rs[0]],
        steps: [`প্রতিক্ষেত্রে ভাজক − ভাগশেষ = ${d.map((x, i) => `${x} − ${rs[i]}`).join(' = ')} = ${k}`, `অর্থাৎ সংখ্যাটিতে ${k} যোগ করলে সব দিয়ে পুরো ভাগ যাবে`, `LCM(${listAnd(d)}) = ${f(l)}`, `সংখ্যা = ${f(l)} − ${k} = ${f(l - k)}`],
        trick: 'ভাজক আর ভাগশেষের পার্থক্য সমান হলে → LCM − সেই পার্থক্য।',
      });
    },
  },
  {
    id: 'bells', lvl: 2, bn: 'ঘণ্টা একসাথে বাজা',
    gen() {
      let b;
      do { b = shuffle(BELL).slice(0, pick([3, 4])).sort((x, y) => x - y); } while (L(b) > 1800 || L(b) === b[b.length - 1] || L(b) % 60 !== 0);
      const l = L(b), times = Math.random() < 0.4, T = pick([1, 2, 3]) * 60;
      if (times) {
        const n = Math.floor((T * 60) / l) + 1;
        return mk({
          en: `${b.length} bells toll at intervals of ${listAnd(b)} seconds respectively. They start tolling together. How many times will they toll together in ${T / 60} hour${T > 60 ? 's' : ''}, including the first time?`,
          bn: `${b.length}টি ঘণ্টা যথাক্রমে ${listAnd(b)} সেকেন্ড পরপর বাজে। একসাথে বাজা শুরু হলো। ${T / 60} ঘণ্টায় (প্রথমবার সহ) কতবার একসাথে বাজবে?`,
          ans: n, wrong: [n - 1, n + 1, Math.floor((T * 60) / b[b.length - 1])],
          steps: [`LCM(${listAnd(b)}) = ${l} সেকেন্ড = ${l / 60} মিনিট`, `অর্থাৎ প্রতি ${l / 60} মিনিট পরপর একসাথে বাজে`, `${T} মিনিটে ⌊${T} ÷ ${l / 60}⌋ = ${n - 1} বার`, `শুরুর বার যোগ করে = ${n - 1} + 1 = ${n}`],
          trick: '"প্রথমবার সহ" থাকলে ভাগফলের সাথে 1 যোগ করো — এটাই সবচেয়ে বেশি ভুল হয়।',
        });
      }
      return mk({
        en: `${b.length} bells toll at intervals of ${listAnd(b)} seconds respectively. If they toll together now, after how many minutes will they toll together again?`,
        bn: `${b.length}টি ঘণ্টা যথাক্রমে ${listAnd(b)} সেকেন্ড পরপর বাজে। এখন একসাথে বাজলে কত মিনিট পর আবার একসাথে বাজবে?`,
        ans: l / 60, unit: ' min', wrong: [l / 30, l / 120, l / 60 + b[0], (l / 60) * 3].filter(Number.isInteger),
        steps: [...factLines(b), `LCM = ${fs(l)} = ${l} সেকেন্ড`, `${l} ÷ 60 = ${l / 60} মিনিট`],
        trick: 'আবার একসাথে = LCM। সেকেন্ড থেকে মিনিটে বদলাতে ভুলো না।',
      });
    },
  },
  {
    id: 'tiles', lvl: 2, bn: 'বর্গাকার টাইল / বৃহত্তম মাপ',
    gen() {
      const h = pick([6, 8, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48]), [p, q] = coprimeSet(2, 5, 30), l = h * q, w = h * p;
      const mcm = (x) => (x >= 100 ? `${Math.floor(x / 100)} m ${x % 100 ? (x % 100) + ' cm' : ''}`.trim() : `${x} cm`);
      const mcmB = (x) => (x >= 100 ? `${Math.floor(x / 100)} মি ${x % 100 ? (x % 100) + ' সেমি' : ''}`.trim() : `${x} সেমি`);
      if (Math.random() < 0.6) {
        return mk({
          en: `A room is ${mcm(l)} long and ${mcm(w)} broad. Find the least number of square tiles of equal size required to cover the floor completely.`,
          bn: `একটি ঘরের দৈর্ঘ্য ${mcmB(l)} এবং প্রস্থ ${mcmB(w)}। মেঝে পুরো ঢাকতে সমান মাপের সবচেয়ে কম কয়টি বর্গাকার টাইল লাগবে?`,
          ans: p * q, wrong: [p * q * 2, p + q, (l * w) / h, p * q * 4],
          steps: [`দৈর্ঘ্য = ${l} সেমি, প্রস্থ = ${w} সেমি`, `টাইল সবচেয়ে বড় হলে সংখ্যা সবচেয়ে কম → টাইলের বাহু = HCF(${l}, ${w}) = ${h} সেমি`, `টাইলের সংখ্যা = (${l} × ${w}) ÷ (${h} × ${h})`, `= ${q} × ${p} = ${p * q}`],
          trick: 'আগে সব মাপ একই এককে (সেমি) আনো, তারপর HCF।',
        });
      }
      return mk({
        en: `Find the greatest length of a tape that can measure exactly both ${mcm(l)} and ${mcm(w)}.`,
        bn: `কোন বৃহত্তম দৈর্ঘ্যের ফিতা দিয়ে ${mcmB(l)} ও ${mcmB(w)} দুটোই ঠিক ঠিক মাপা যায়?`,
        ans: h, unit: ' cm', wrong: [h / 2, 2 * h, Math.abs(l - w), lcm(l, w) / 100],
        steps: [`দুটো দৈর্ঘ্য সেমিতে: ${l} ও ${w}`, ...factLines([l, w]), `HCF = ${h} সেমি`],
        trick: '"বৃহত্তম মাপ যা দিয়ে ঠিক মাপা যায়" → HCF; "ক্ষুদ্রতম দৈর্ঘ্য যা সব দিয়ে মাপা যায়" → LCM।',
      });
    },
  },
  {
    id: 'samerem', lvl: 3, bn: 'অজানা সমান ভাগশেষ',
    gen() {
      let g, m, r;
      do { g = ri(7, 60); m = [ri(3, 30)]; m.push(m[0] + ri(1, 25)); m.push(m[1] + ri(1, 25)); r = ri(1, g - 1); } while (gcd(m[1] - m[0], m[2] - m[1]) !== 1);
      const N = m.map((x) => g * x + r), d1 = N[1] - N[0], d2 = N[2] - N[1];
      return mk({
        en: `Find the greatest number that will divide ${listAnd(N)} leaving the same remainder in each case.`,
        bn: `কোন বৃহত্তম সংখ্যা দিয়ে ${listAnd(N)}-কে ভাগ করলে প্রতিক্ষেত্রে একই ভাগশেষ থাকে?`,
        ans: g, wrong: [G(N), d1, N[2] - N[0], 2 * g].filter((x) => x > 1),
        steps: ['একই ভাগশেষ থাকলে সংখ্যাগুলোর পার্থক্য পুরো ভাগ যাবে', `${N[1]} − ${N[0]} = ${d1}, ${N[2]} − ${N[1]} = ${d2}`, `নির্ণেয় সংখ্যা = HCF(${d1}, ${d2})`, `= ${g} (প্রতিক্ষেত্রে ভাগশেষ ${r})`],
        trick: 'ভাগশেষ জানা না থাকলে পরপর পার্থক্যগুলোর HCF নাও।',
      });
    },
  },
  {
    id: 'ratio', lvl: 3, bn: 'অনুপাত ও HCF/LCM',
    gen() {
      if (Math.random() < 0.35) {
        let r3; do { r3 = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort((x, y) => x - y); } while (G(r3) !== 1);
        const h = ri(3, 25), nums = r3.map((x) => x * h), S = nums.reduce((x, y) => x + y, 0), R = r3.reduce((x, y) => x + y, 0), Lr = L(r3), sumQ = Math.random() < 0.5;
        if (sumQ) return mk({
          en: `Three numbers are in the ratio ${r3.join(' : ')} and their sum is ${S}. Find their HCF.`, bn: `তিনটি সংখ্যার অনুপাত ${r3.join(' : ')} এবং যোগফল ${S}। সংখ্যাগুলোর গ.সা.গু. কত?`,
          ans: h, wrong: [nums[0], h * r3[0] === h ? 2 * h : h * r3[0], Lr * h, S / 3 === h ? h + 1 : Math.round(S / 3)],
          steps: [`সংখ্যাগুলো ${r3.map((x) => `${x}x`).join(', ')} (${r3.join(', ')} সহমৌলিক)`, `${r3.join(' + ')} = ${R} → ${R}x = ${S}`, `x = ${S} ÷ ${R} = ${h}`, `HCF = x = ${h}`],
          trick: 'অনুপাতের পদগুলোর HCF 1 হলে সংখ্যাগুলোর HCF = x; আগে x বের করো।',
        });
        return mk({
          en: `Three numbers are in the ratio ${r3.join(' : ')} and their HCF is ${h}. Find their LCM.`, bn: `তিনটি সংখ্যার অনুপাত ${r3.join(' : ')} এবং গ.সা.গু. ${h}। ল.সা.গু. কত?`,
          ans: Lr * h, wrong: [r3.reduce((x, y) => x * y, 1) * h, Lr * h * 2, S, Lr * h * h],
          steps: [`সংখ্যাগুলো ${nums.join(', ')}`, `LCM(${r3.join(', ')}) = ${Lr}`, `LCM = ${Lr} × ${h}`, `= ${Lr * h}`],
          trick: 'LCM = LCM(অনুপাতের পদ) × HCF; পদগুলোর গুণফল নয় (যদি তারা জোড়ায় সহমৌলিক না হয়)।',
        });
      }
      const [p, q] = coprimeSet(2, 2, 11), h = ri(3, 20), a = h * p, b = h * q, l = h * p * q, v = pick(['sum', 'hcf', 'lcm']);
      if (v === 'lcm') return mk({
        en: `Two numbers are in the ratio ${p} : ${q} and their HCF is ${h}. Find their LCM.`, bn: `দুটি সংখ্যার অনুপাত ${p} : ${q} এবং গ.সা.গু. ${h}। ল.সা.গু. কত?`,
        ans: l, wrong: [h * (p + q), p * q, l * h],
        steps: [`সংখ্যা দুটি ${p}x ও ${q}x, যেখানে x = HCF = ${h}`, `সংখ্যা: ${a} ও ${b}`, `${p} ও ${q} সহমৌলিক, তাই LCM = ${p} × ${q} × ${h}`, `= ${l}`],
        trick: 'অনুপাতের পদ দুটো সহমৌলিক হলে HCF = x এবং LCM = p × q × x।',
      });
      return mk({
        en: `Two numbers are in the ratio ${p} : ${q} and their LCM is ${l}. Find ${v === 'sum' ? 'the sum of the numbers' : 'their HCF'}.`,
        bn: `দুটি সংখ্যার অনুপাত ${p} : ${q} এবং ল.সা.গু. ${l}। ${v === 'sum' ? 'সংখ্যা দুটির যোগফল' : 'গ.সা.গু.'} কত?`,
        ans: v === 'sum' ? a + b : h, wrong: v === 'sum' ? [h * p * q + h, b, a + b + h, l / p + l / q] : [l / p, l / q, p * q, h * 2],
        steps: [`সংখ্যা দুটি ${p}x ও ${q}x; LCM = ${p} × ${q} × x = ${p * q}x`, `${p * q}x = ${l} → x = ${h}`, ...(v === 'sum' ? [`সংখ্যা: ${a} ও ${b}`, `যোগফল = ${a + b}`] : [`HCF = x = ${h}`])],
        trick: 'অনুপাত p : q হলে সংখ্যা px ও qx — x-ই HCF।',
      });
    },
  },
  {
    id: 'extreme', lvl: 3, bn: 'বৃহত্তম 4-অঙ্ক / ক্ষুদ্রতম 5-অঙ্ক',
    gen() {
      let d;
      do { d = shuffle(SMALL).slice(0, 3).sort((a, b) => a - b); } while (L(d) > 2000 || L(d) < 100 || L(d) === d[2]);
      const l = L(d), big = Math.random() < 0.5, r = Math.random() < 0.4 ? ri(1, d[0] - 1) : 0;
      const m9 = 9999 % l, m0 = 10000 % l;
      const ans = big ? 9999 - (((m9 - r) % l) + l) % l : 10000 + (((r - m0) % l) + l) % l;
      const st = [`LCM(${listAnd(d)}) = ${l}`];
      if (big) {
        st.push(`বৃহত্তম 4-অঙ্কের সংখ্যা 9999; 9999 ÷ ${l} → ভাগশেষ ${m9}`, `9999 − ${m9} = ${9999 - m9} (${l}-এর বৃহত্তম 4-অঙ্কের গুণিতক)`);
        if (r) st.push(9999 - m9 + r <= 9999 ? `ভাগশেষ ${r} চাই: ${9999 - m9} + ${r} = ${ans}` : `${9999 - m9} + ${r} = ${9999 - m9 + r} 5 অঙ্কের, তাই এক LCM কম: ${9999 - m9 - l} + ${r} = ${ans}`);
      } else {
        const base = m0 ? 10000 + l - m0 : 10000;
        st.push(m0 ? `ক্ষুদ্রতম 5-অঙ্কের সংখ্যা 10000; 10000 ÷ ${l} → ভাগশেষ ${m0}` : `10000 নিজেই ${l}-এর গুণিতক`);
        if (!r) st.push(`10000 + (${l} − ${m0}) = ${base}`);
        else st.push(`${l}-এর গুণিতক + ${r} আকারের সংখ্যা চাই: ${10000 - m0} + ${r} = ${10000 - m0 + r}${10000 - m0 + r >= 10000 ? ' (5 অঙ্কের)' : ` 4 অঙ্কের, তাই ${base} + ${r} = ${base + r}`}`);
      }
      st.push(`উত্তর = ${ans}`);
      const wr = big ? [ans - l, 9999 - l, ans - r + (r ? 0 : 1), 9999 - (9999 % d[2])] : [ans + l, 10000 + l + r, 10000 - m0 + l + r + l, 10000 + m0];
      return mk({
        en: `Find the ${big ? 'greatest 4-digit' : 'smallest 5-digit'} number which, when divided by ${listAnd(d)}, leaves ${r ? `a remainder ${r} in each case` : 'no remainder'}.`,
        bn: `${big ? 'বৃহত্তম 4-অঙ্কের' : 'ক্ষুদ্রতম 5-অঙ্কের'} কোন সংখ্যাকে ${listAnd(d)} দিয়ে ভাগ করলে ${r ? `প্রতিক্ষেত্রে ${r} ভাগশেষ থাকে` : 'কোনো ভাগশেষ থাকে না'}?`,
        ans, wrong: wr.filter((x) => (big ? x <= 9999 && x >= 1000 : x >= 10000 && x <= 99999)),
        steps: st,
        trick: big ? 'বৃহত্তম: 9999 থেকে ভাগশেষ বিয়োগ।' : 'ক্ষুদ্রতম: 10000-এ (LCM − ভাগশেষ) যোগ।',
      });
    },
  },
  {
    id: 'pairs', lvl: 3, bn: 'কয়টি সংখ্যাজোড় সম্ভব',
    gen() {
      const h = ri(4, 25);
      if (Math.random() < 0.25) {
        const PP = [2, 3, 4, 5, 7, 8, 9, 11, 13];
        let k, parts;
        do { k = pick([1, 2, 2, 3]); parts = shuffle(PP).slice(0, k); } while (parts.some((a, i) => parts.some((b, j) => i < j && gcd(a, b) !== 1)) || parts.reduce((x, y) => x * y, 1) * h * h > 99999);
        const m = parts.reduce((x, y) => x * y, 1), P = h * h * m, c = 2 ** (k - 1);
        return mk({
          en: `The product of two numbers is ${f(P)} and their HCF is ${h}. How many such pairs of numbers are possible?`,
          bn: `দুটি সংখ্যার গুণফল ${f(P)} এবং গ.সা.গু. ${h}। এমন কয়টি সংখ্যাজোড় সম্ভব?`,
          ans: c, wrong: [2 ** k, k + 1, c + 1, 2 ** (k + 1)],
          steps: [`সংখ্যা ${h}a ও ${h}b (a, b সহমৌলিক) → ${h * h}ab = ${f(P)}`, `ab = ${f(P)} ÷ ${h * h} = ${m} = ${fs(m)}`, `আলাদা মৌলিক ঘাত ${k}টি → সহমৌলিক জোড় (a, b) = 2^${k - 1}`, `= ${c}`],
          trick: 'গুণফল ÷ HCF² = ab; ab-কে আলাদা মৌলিক ঘাতে ভাঙো, k টি হলে জোড় 2^(k − 1)।',
        });
      }
      if (Math.random() < 0.5) {
        const n = ri(7, 30);
        const pr = []; for (let p = 1; p < n / 2; p++) if (gcd(p, n - p) === 1) pr.push([p, n - p]);
        const S = h * n, c = pr.length;
        return mk({
          en: `The sum of two numbers is ${S} and their HCF is ${h}. How many such pairs of numbers are possible?`,
          bn: `দুটি সংখ্যার যোগফল ${S} এবং গ.সা.গু. ${h}। এমন কয়টি সংখ্যাজোড় সম্ভব?`,
          ans: c, wrong: [c + 1, Math.floor(n / 2), c * 2],
          steps: [`সংখ্যা দুটি ${h}a ও ${h}b, যেখানে a ও b সহমৌলিক`, `${h}(a + b) = ${S} → a + b = ${n}`, `সহমৌলিক জোড়: ${pr.map(([x, y]) => `(${x}, ${y})`).join(', ')}`, `মোট ${c}টি জোড়`],
          trick: 'a + b = n-এ a আর n সহমৌলিক হলেই জোড় চলে; যেমন n = 12 হলে (1, 11), (5, 7)।',
        });
      }
      const PP = [2, 3, 4, 5, 7, 8, 9, 11, 13];
      let k, parts;
      do { k = pick([1, 2, 2, 3]); parts = shuffle(PP).slice(0, k); } while (parts.some((a, i) => parts.some((b, j) => i < j && gcd(a, b) !== 1)) || parts.reduce((x, y) => x * y, 1) * h > 20000);
      const m = parts.reduce((x, y) => x * y, 1), l = h * m, c = 2 ** (k - 1);
      return mk({
        en: `The HCF of two numbers is ${h} and their LCM is ${f(l)}. How many such pairs of numbers are possible?`,
        bn: `দুটি সংখ্যার গ.সা.গু. ${h} এবং ল.সা.গু. ${f(l)}। এমন কয়টি সংখ্যাজোড় সম্ভব?`,
        ans: c, wrong: [2 ** k, k + 1, c + 1, 2 ** (k + 1)],
        steps: [`সংখ্যা ${h}a ও ${h}b, a ও b সহমৌলিক এবং ab = ${f(l)} ÷ ${h} = ${m}`, `${m} = ${fs(m)} → আলাদা মৌলিক ঘাত ${k}টি (${parts.sort((x, y) => x - y).join(', ')})`, `প্রতিটি ঘাত a বা b-তে পুরো যাবে: জোড় = 2^${k} ÷ 2 = 2^${k - 1}`, `= ${c}`],
        trick: 'LCM/HCF-কে আলাদা মৌলিক ঘাতে ভাঙো; k টি হলে জোড় 2^(k − 1)।',
      });
    },
  },
  {
    id: 'hcfpow', lvl: 1, bn: 'ঘাত আকারে দেওয়া সংখ্যার HCF/LCM',
    gen() {
      const SUP = (e) => String(e).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
      const S = (ex) => ex.filter(([, e]) => e > 0).map(([p, e]) => (e === 1 ? `${p}` : `${p}${SUP(e)}`)).join(' × ') || '1';
      for (;;) {
        const ps = shuffle([2, 3, 5, 7, 11]).slice(0, 3).sort((a, b) => a - b), k = pick([2, 2, 3]);
        const nums = Array.from({ length: k }, () => ps.map((p) => [p, ri(0, 5)]));
        if (nums.some((n) => n.filter(([, e]) => e).length < 2)) continue;
        const hx = ps.map((p, i) => [p, Math.min(...nums.map((n) => n[i][1]))]), lx = ps.map((p, i) => [p, Math.max(...nums.map((n) => n[i][1]))]);
        if (hx.every(([, e]) => !e) || S(hx) === S(lx)) continue;
        const isH = Math.random() < 0.5, ans = S(isH ? hx : lx), prod = ps.map((p, i) => [p, nums.reduce((s, n) => s + n[i][1], 0)]);
        const list = nums.map(S).join(', ');
        return mkS({
          en: `Find the ${isH ? 'HCF' : 'LCM'} of ${list}.`, bn: `${list}-এর ${isH ? 'গ.সা.গু. (HCF)' : 'ল.সা.গু. (LCM)'} কত?`,
          ans, wrong: [S(isH ? lx : hx), S(prod), S(isH ? hx.map(([p, e]) => [p, e + 1]) : lx.map(([p, e]) => [p, Math.max(e - 1, 0)])), S(isH ? lx.map(([p, e], i) => [p, hx[i][1] ? e : 0]) : hx.map(([p, e], i) => [p, e || lx[i][1]])), S(isH ? hx.map(([p, e]) => [p, e * 2]) : lx.map(([p, e]) => [p, e + 1])), ...Array.from({ length: 12 }, () => S(ps.map((p, i) => [p, (isH ? hx : lx)[i][1] + ri(-1, 1) || 1])))],
          steps: [`মৌলিক: ${ps.join(', ')}; ঘাতগুলো: ${ps.map((p, i) => `${p} → ${nums.map((n) => n[i][1]).join(', ')}`).join('; ')}`, isH ? 'HCF: প্রতিটি মৌলিকের সবচেয়ে ছোট ঘাত (কোনোটিতে না থাকলে ঘাত 0)' : 'LCM: প্রতিটি মৌলিকের সবচেয়ে বড় ঘাত', `${isH ? 'HCF' : 'LCM'} = ${ans}`],
          trick: 'HCF-এ শুধু সব সংখ্যায় থাকা মৌলিক, সবচেয়ে ছোট ঘাতে; LCM-এ সব মৌলিক, সবচেয়ে বড় ঘাতে।',
        });
      }
    },
  },
  {
    id: 'decimal', lvl: 1, bn: 'দশমিকের HCF ও LCM',
    gen() {
      const s = pick([10, 100, 100]), k = s === 10 ? 1 : 2, h = ri(2, s === 10 ? 9 : 25), m = coprimeSet(pick([2, 3]), 2, 12), ints = m.map((x) => x * h);
      const D = (x) => { const v = (x / s).toFixed(k).replace(/0+$/, '').replace(/\.$/, ''); return v.startsWith('.') ? '0' + v : v; };
      const isH = Math.random() < 0.5, H = G(ints), Lc = L(ints), A = isH ? H : Lc, ans = D(A), list = ints.map(D).join(', ');
      return mkS({
        en: `Find the ${isH ? 'HCF' : 'LCM'} of ${list}.`, bn: `${list}-এর ${isH ? 'গ.সা.গু. (HCF)' : 'ল.সা.গু. (LCM)'} কত?`,
        ans, wrong: [String(A), D(A * 10), String(+(A / s / 10).toFixed(6)), D(isH ? Lc : H), D(A * 100), String(+(A / s / 100).toFixed(6))],
        steps: [`সবগুলোকে দশমিকের পর ${k} ঘর ধরে ${s} দিয়ে গুণ: ${ints.join(', ')}`, `${isH ? 'HCF' : 'LCM'}(${ints.join(', ')}) = ${A}`, `আবার ${s} দিয়ে ভাগ (${k} ঘর দশমিক): ${ans}`],
        trick: 'দশমিকের ঘর সমান করে পূর্ণসংখ্যার মতো HCF/LCM করো, শেষে সেই কয় ঘর দশমিক ফিরিয়ে দাও।',
      });
    },
  },
  {
    id: 'euclid', lvl: 2, bn: 'ভাগ পদ্ধতি (Euclid) ও উল্টো প্রশ্ন',
    gen() {
      if (Math.random() < 0.6) {
        let h, p, q; do { h = ri(7, 47); [p, q] = coprimeSet(2, 7, 60); } while (h * q > 9999 || h * p < 100);
        const a = h * q, b = h * p; let x = a, y = b; const st = [];
        while (y) { st.push(`${x} = ${y} × ${Math.floor(x / y)} + ${x % y}`); [x, y] = [y, x % y]; }
        if (st.length > 6) return types.find((t) => t.id === 'euclid').gen();
        return mk({
          en: `Using the division method, find the HCF of ${a} and ${b}.`, bn: `ভাগ পদ্ধতিতে ${a} ও ${b}-এর গ.সা.গু. নির্ণয় করো।`,
          ans: h, wrong: [2 * h, 3 * h, a - b, h % 2 ? h + 2 : h / 2],
          steps: [...st, `ভাগশেষ 0, শেষ ভাজক = ${h}`],
          trick: 'উত্তর দুটো সংখ্যার পার্থক্যকেও ভাগ করবে — বিকল্প যাচাই করতে পার্থক্য দেখো।',
        });
      }
      const d = ri(3, 25), q3 = ri(2, 5), q2 = ri(1, 4), q1 = ri(1, 5), r1 = d * q3, bb = r1 * q2 + d, aa = bb * q1 + r1, sum = Math.random() < 0.4;
      return mk({
        en: `In finding the HCF of two numbers by the division method, the quotients obtained are ${q1}, ${q2} and ${q3} respectively, and the last divisor is ${d}. Find ${sum ? 'the sum of the two numbers' : 'the larger number'}.`,
        bn: `ভাগ পদ্ধতিতে দুটি সংখ্যার গ.সা.গু. নির্ণয়ে ভাগফলগুলো যথাক্রমে ${q1}, ${q2} ও ${q3} এবং শেষ ভাজক ${d}। ${sum ? 'সংখ্যা দুটির যোগফল' : 'বড় সংখ্যাটি'} কত?`,
        ans: sum ? aa + bb : aa, wrong: sum ? [aa, aa + bb - d, bb * 2 + r1] : [bb, aa + d, bb * q1, d * q1 * q2 * q3],
        steps: ['শেষ ধাপ থেকে উল্টো দিকে: শেষ ভাজক = HCF', `শেষ ভাজ্য = ${d} × ${q3} = ${r1}`, `তার আগের ভাজ্য (ছোট সংখ্যা) = ${r1} × ${q2} + ${d} = ${bb}`, `বড় সংখ্যা = ${bb} × ${q1} + ${r1} = ${aa}`, sum ? `যোগফল = ${aa} + ${bb} = ${aa + bb}` : `উত্তর: ${aa}`],
        trick: 'উল্টো দিকে: ভাজ্য = ভাজক × ভাগফল + ভাগশেষ; শেষ ধাপে ভাগশেষ 0।',
      });
    },
  },
  {
    id: 'track', lvl: 2, bn: 'বৃত্তাকার পথ / সিগন্যাল / বাস',
    gen() {
      for (;;) {
        const t = shuffle([12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60, 72, 90]).slice(0, pick([2, 3])).sort((a, b) => a - b), l = L(t);
        if (l > 900 || l === t[t.length - 1]) continue;
        const ctx = pick(['run', 'run', 'light', 'bus']), names = ['A', 'B', 'C'].slice(0, t.length);
        const head = { run: [`${names.join(', ')} start running together from the same point on a circular track and take ${listAnd(t)} seconds respectively to complete one round.`, `একটি বৃত্তাকার পথে ${names.join(', ')} একই বিন্দু থেকে একসাথে দৌড় শুরু করে; এক পাক দিতে যথাক্রমে ${listAnd(t)} সেকেন্ড লাগে।`], light: [`${t.length} traffic lights change their signal after every ${listAnd(t)} seconds respectively. They change together at 8:00 a.m.`, `${t.length}টি ট্রাফিক সিগন্যাল যথাক্রমে ${listAnd(t)} সেকেন্ড পরপর বদলায়। সকাল 8:00-এ একসাথে বদলাল।`], bus: [`Buses on ${t.length} routes leave a depot every ${listAnd(t)} minutes respectively. They leave together at 6:00 a.m.`, `${t.length}টি রুটের বাস একটি ডিপো থেকে যথাক্রমে ${listAnd(t)} মিনিট পরপর ছাড়ে। সকাল 6:00-এ একসাথে ছাড়ল।`] }[ctx];
        if (ctx === 'run') {
          if (Math.random() < 0.45) return mk({
            en: `${head[0]} How many rounds will ${names[0]} have completed when they all meet again at the starting point for the first time?`, bn: `${head[1]} প্রথমবার আবার শুরুর বিন্দুতে একসাথে মিলিত হলে ${names[0]} কত পাক দেবে?`,
            ans: l / t[0], wrong: [l / t[t.length - 1], l / t[0] + 1, l / t[0] - 1, l / G(t)],
            steps: [`একসাথে মিলিত হবে LCM(${listAnd(t)}) = ${l} সেকেন্ড পর`, `${names[0]}-এর এক পাক ${t[0]} সেকেন্ডে`, `পাক = ${l} ÷ ${t[0]} = ${l / t[0]}`],
            trick: 'আগে LCM-এ মিলনের সময়, তারপর সেই সময় ÷ নিজের এক পাকের সময়।',
          });
          return mk({
            en: `${head[0]} After how many seconds will they meet again at the starting point?`, bn: `${head[1]} কত সেকেন্ড পর তারা আবার শুরুর বিন্দুতে মিলিত হবে?`,
            ans: l, unit: ' sec', wrong: [t.reduce((a, b) => a * b, 1), l * 2, l / 2, G(t)],
            steps: [...factLines(t), `LCM = ${fs(l)} = ${l}`, `${l} সেকেন্ড পর সবাই একসাথে শুরুর বিন্দুতে`],
            trick: 'সবাই আবার একই জায়গায় = প্রত্যেকের সময়ের LCM (গুণফল নয়)।',
          });
        }
        const st = ctx === 'bus' ? 360 : 480, mins = ctx === 'bus' ? l : l / 60;
        if (!Number.isInteger(mins)) continue;
        const tm = (add) => { const tot = st + add, hh = Math.floor(tot / 60), mm = tot % 60; return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'p.m.' : 'a.m.'}`; };
        const ans = tm(mins);
        return mkS({
          en: `${head[0]} At what time will they ${ctx === 'bus' ? 'leave' : 'change'} together again?`, bn: `${head[1]} আবার কখন একসাথে ${ctx === 'bus' ? 'ছাড়বে' : 'বদলাবে'}?`,
          ans, wrong: [tm(mins * 2), tm(mins + 1), tm(Math.max(1, mins - 2)), tm(mins + 5), tm(mins + 10)],
          steps: [`LCM(${listAnd(t)}) = ${l} ${ctx === 'bus' ? 'মিনিট' : `সেকেন্ড = ${mins} মিনিট`}`, `${ctx === 'bus' ? '6:00' : '8:00'} + ${mins} মিনিট`, `= ${ans}`],
          trick: 'আবার একসাথে = LCM; সেকেন্ড হলে মিনিটে বদলে ঘড়ির সময়ে যোগ করো।',
        });
      }
    },
  },
  {
    id: 'rows', lvl: 2, bn: 'সমান ভাগে বণ্টন / সারি',
    gen() {
      const h = ri(4, 40), m = coprimeSet(pick([2, 3]), 3, 25), q = m.map((x) => x * h);
      if (Math.random() < 0.5 && m.length === 3) {
        const tr = Math.random() < 0.5, S = m.reduce((a, b) => a + b, 0), E = tr ? ['mango', 'litchi', 'guava'] : ['Science', 'Arts', 'Commerce'], B = tr ? ['আম', 'লিচু', 'পেয়ারা'] : ['বিজ্ঞান', 'কলা', 'বাণিজ্য'];
        return mk({
          en: tr ? `A gardener has ${q.map((x, i) => `${x} ${E[i]}`).join(', ')} saplings. He plants them in rows such that each row has the same number of saplings of one kind only. Find the minimum number of rows.` : `There are ${q.map((x, i) => `${x} ${E[i]}`).join(', ')} students. They are to be seated in rooms with the same number in each room, and each room has students of one stream only. Find the minimum number of rooms required.`,
          bn: tr ? `একজন মালির কাছে ${q.map((x, i) => `${x}টি ${B[i]}`).join(', ')} চারা আছে। প্রতি সারিতে সমান সংখ্যক এবং একই জাতের চারা লাগাতে হবে। কমপক্ষে কয়টি সারি লাগবে?` : `${q.map((x, i) => `${B[i]} ${x} জন`).join(', ')} ছাত্রছাত্রী আছে। প্রতি ঘরে সমান সংখ্যক এবং একই বিভাগের ছাত্রছাত্রী বসবে। কমপক্ষে কয়টি ঘর লাগবে?`,
          ans: S, wrong: [h, S + 1, S * 2, m.length * h],
          steps: [`প্রতি ${tr ? 'সারিতে' : 'ঘরে'} সবচেয়ে বেশি = HCF(${listAnd(q)}) = ${h}`, `${tr ? 'সারি' : 'ঘর'} = ${q.map((x) => `${x}/${h}`).join(' + ')}`, `= ${m.join(' + ')} = ${S}`],
          trick: 'সবচেয়ে কম সারি চাইলে প্রতি সারিতে সবচেয়ে বেশি (HCF); উত্তর = মোট ÷ HCF।',
        });
      }
      const it = pick([['pens', 'pencils', 'কলম', 'পেনসিল'], ['apples', 'oranges', 'আপেল', 'কমলা'], ['notebooks', 'erasers', 'খাতা', 'রবার']]);
      // Bug fix (round 5): the first two of a 3-number coprime set need not be coprime, so HCF(a, b) could exceed h.
      const m2 = coprimeSet(2, 3, 25), a = m2[0] * h, b = m2[1] * h;
      return mk({
        en: `Find the maximum number of students among whom ${a} ${it[0]} and ${b} ${it[1]} can be distributed so that each student gets the same number of ${it[0]} and the same number of ${it[1]}.`,
        bn: `সবচেয়ে বেশি কতজন ছাত্রের মধ্যে ${a}টি ${it[2]} ও ${b}টি ${it[3]} এমনভাবে ভাগ করা যায় যাতে প্রত্যেকে সমান সংখ্যক ${it[2]} ও সমান সংখ্যক ${it[3]} পায়?`,
        ans: h, wrong: [h * 2, h * 3, Math.abs(a - b) % h === 0 && Math.abs(a - b) !== h ? Math.abs(a - b) : h + 3, h % 2 === 0 ? h / 2 : h + 1],
        steps: [...factLines([a, b]), `HCF = ${h}`, `${h} জন ছাত্র; প্রত্যেকে ${a / h}টি ${it[2]} ও ${b / h}টি ${it[3]}`],
        trick: '"সবচেয়ে বেশি কতজনের মধ্যে সমান ভাগ" → HCF।',
      });
    },
  },
  {
    id: 'sumhcf', lvl: 3, bn: 'যোগফল, HCF, LCM থেকে অন্য মান',
    gen() {
      const h = ri(2, 15), [p, q] = coprimeSet(2, 2, 13), a = h * p, b = h * q, l = h * p * q, S = a + b;
      const v = pick(['recip', 'recip', 'diff', 'sq']);
      if (v === 'recip') return mkS({
        en: `The sum of two numbers is ${S}, their HCF is ${h} and LCM is ${f(l)}. Find the sum of the reciprocals of the numbers.`, bn: `দুটি সংখ্যার যোগফল ${S}, গ.সা.গু. ${h} এবং ল.সা.গু. ${f(l)}। সংখ্যা দুটির অন্যোন্যকের (reciprocal) যোগফল কত?`,
        ans: fr(S, h * l), wrong: [fr(h * l, S), fr(S, l), fr(S + h, h * l), fr(S, h * h * l), fr(h + l, S), fr(S, h * l + S)],
        steps: ['1/a + 1/b = (a + b)/ab', 'ab = HCF × LCM', `= ${S}/(${h} × ${f(l)}) = ${S}/${h * l}`, `= ${fr(S, h * l)}`],
        trick: 'সংখ্যা দুটো বের করার দরকার নেই: যোগফল ÷ (HCF × LCM)।',
      });
      if (v === 'diff') return mk({
        en: `The HCF and LCM of two numbers are ${h} and ${f(l)} respectively, and their sum is ${S}. Find the difference of the numbers.`, bn: `দুটি সংখ্যার গ.সা.গু. ${h}, ল.সা.গু. ${f(l)} এবং যোগফল ${S}। সংখ্যা দুটির অন্তর কত?`,
        ans: Math.abs(a - b), wrong: [l - h, S - h, Math.abs(p - q), Math.abs(a - b) + h],
        steps: [`ab = ${h} × ${f(l)} = ${f(a * b)}`, `(a − b)² = (a + b)² − 4ab = ${S}² − 4 × ${f(a * b)} = ${f(S * S)} − ${f(4 * a * b)} = ${f((a - b) ** 2)}`, `a − b = √${f((a - b) ** 2)}`, `= ${Math.abs(a - b)}`],
        trick: 'অথবা সংখ্যা দুটি hx ও hy ধরো: x + y = যোগফল/h, xy = LCM/h।',
      });
      return mk({
        en: `The HCF of two numbers is ${h} and their LCM is ${f(l)}. If the sum of the numbers is ${S}, find the sum of their squares.`, bn: `দুটি সংখ্যার গ.সা.গু. ${h}, ল.সা.গু. ${f(l)} এবং যোগফল ${S}। সংখ্যা দুটির বর্গের যোগফল কত?`,
        ans: a * a + b * b, wrong: [S * S, S * S - h * l, (a - b) ** 2, S * S + 2 * h * l],
        steps: [`ab = HCF × LCM = ${f(h * l)}`, 'a² + b² = (a + b)² − 2ab', `= ${f(S * S)} − 2 × ${f(h * l)}`, `= ${f(a * a + b * b)}`],
        trick: 'a² + b² = (a + b)² − 2 × HCF × LCM।',
      });
    },
  },
  {
    id: 'square', lvl: 3, bn: 'ক্ষুদ্রতম পূর্ণবর্গ যা সব দিয়ে বিভাজ্য',
    gen() {
      let d; do { d = shuffle(SMALL).slice(0, pick([3, 3, 4])).sort((a, b) => a - b); } while (L(d) > 4000 || factorise(L(d)).every(([, e]) => e % 2 === 0) || L(d) === d[d.length - 1]);
      const l = L(d), fx = factorise(l), odd = fx.filter(([, e]) => e % 2).map(([p]) => p), m = odd.reduce((s, p) => s * p, 1), ans = l * m;
      return mk({
        en: `Find the least perfect square number which is exactly divisible by each of ${listAnd(d)}.`, bn: `${listAnd(d)} প্রত্যেকটি দিয়ে বিভাজ্য ক্ষুদ্রতম পূর্ণবর্গ সংখ্যা কোনটি?`,
        ans, wrong: [l, l * l, l * fx[fx.length - 1][0] === ans ? l * 4 : l * fx[fx.length - 1][0], ans * 4],
        steps: [`LCM(${listAnd(d)}) = ${f(l)} = ${fs(l)}`, `বিজোড় ঘাতের মৌলিক: ${odd.join(', ')} → আরও একবার করে গুণ করতে হবে (${m})`, `${f(l)} × ${m} = ${f(ans)} = ${Math.round(Math.sqrt(ans))}²`],
        trick: 'আগে LCM, তারপর যে মৌলিকের ঘাত বিজোড় সেগুলো দিয়ে গুণ; LCM-এর বর্গ নিলে বড় হয়ে যায়।',
      });
    },
  },
  {
    id: 'remcond', lvl: 3, bn: 'ভাগশেষ r, কিন্তু k দিয়ে বিভাজ্য',
    gen() {
      for (;;) {
        const d = shuffle([4, 5, 6, 7, 8, 9, 10, 12, 15, 18]).slice(0, pick([3, 4])).sort((a, b) => a - b), l = L(d);
        const k = pick([7, 9, 11, 13, 17]), r = ri(1, d[0] - 1);
        if (l > 2600 || gcd(l, k) !== 1 || r % k === 0) continue;
        let t = 1; while ((l * t + r) % k) t++;
        const ans = l * t + r;
        return mk({
          en: `Find the least number which when divided by ${listAnd(d)} leaves a remainder ${r} in each case, but is exactly divisible by ${k}.`,
          bn: `কোন ক্ষুদ্রতম সংখ্যাকে ${listAnd(d)} দিয়ে ভাগ করলে প্রতিক্ষেত্রে ${r} ভাগশেষ থাকে, কিন্তু ${k} দিয়ে পুরো ভাগ যায়?`,
          ans, wrong: [l + r, l * k + r, l * (t + 1) + r, l * t],
          steps: [`LCM(${listAnd(d)}) = ${l}; সংখ্যা = ${l}t + ${r}`, `${l} ÷ ${k} → ভাগশেষ ${l % k}, তাই শর্ত: ${l % k}t + ${r} কে ${k}-এর গুণিতক হতে হবে`, `t = 1, 2, 3, ... বসিয়ে ক্ষুদ্রতম t = ${t}`, `সংখ্যা = ${l} × ${t} + ${r} = ${f(ans)}`],
          trick: 'LCM·t + r আকারে লেখো; শুধু LCM ও r-এর k দিয়ে ভাগশেষ নিয়ে t খোঁজো।',
        });
      }
    },
  },
  {
    id: 'kfold', lvl: 3, bn: 'LCM = k × HCF / গুণফল ও অন্তর থেকে',
    gen() {
      const v = pick(['sum', 'sum', 'diff', 'pd']);
      if (v === 'pd') {
        let x, d, g; do { g = ri(2, 12); x = g * ri(2, 9); d = g * ri(1, 3); } while (gcd(x, x + d) !== g || x * (x + d) > 9999);
        const y = x + d, P = x * y, l = P / g;
        return mk({
          en: `The product of two numbers is ${f(P)} and their difference is ${d}. Find the LCM of the numbers.`, bn: `দুটি সংখ্যার গুণফল ${f(P)} এবং অন্তর ${d}। সংখ্যা দুটির ল.সা.গু. কত?`,
          ans: l, wrong: [P, P / d, l / 2, l * 2].filter((z) => Number.isInteger(z)),
          steps: [`ধরি সংখ্যা n ও n + ${d}; n(n + ${d}) = ${f(P)}`, `√${f(P)} ≈ ${Math.round(Math.sqrt(P))} → চেষ্টা করে n = ${x}, n + ${d} = ${y} (${x} × ${y} = ${f(P)})`, `HCF(${x}, ${y}) = ${g}`, `LCM = গুণফল ÷ HCF = ${f(P)} ÷ ${g} = ${f(l)}`],
          trick: 'আগে সংখ্যা দুটো বের করো (√গুণফলের দুপাশে খোঁজো), তারপর LCM = গুণফল ÷ HCF।',
        });
      }
      let p, q, h; do { [p, q] = coprimeSet(2, 1, 12); h = ri(2, 16); } while (p * q < 6);
      const k = p * q, l = k * h, a = h * p, b = h * q, giveA = Math.random() < 0.5, g1 = giveA ? a : b, ans = giveA ? b : a;
      const S = l + h, D = l - h, isSum = v === 'sum';
      return mk({
        en: `The LCM of two numbers is ${k} times their HCF. The ${isSum ? 'sum' : 'difference'} of the LCM and the HCF is ${isSum ? S : D}. If one of the numbers is ${g1}, find the other number.`,
        bn: `দুটি সংখ্যার ল.সা.গু. তাদের গ.সা.গু.-এর ${k} গুণ। ল.সা.গু. ও গ.সা.গু.-এর ${isSum ? 'যোগফল' : 'অন্তর'} ${isSum ? S : D}। একটি সংখ্যা ${g1} হলে অন্যটি কত?`,
        ans, wrong: [l / g1 === ans ? l : l / g1, l - g1, l, h * k === ans ? h + k : h * k].filter((z) => z > 0 && z !== ans),
        steps: [`HCF = h ধরলে LCM = ${k}h`, `${isSum ? `${k}h + h = ${k + 1}h = ${S}` : `${k}h − h = ${k - 1}h = ${D}`} → h = ${h}`, `LCM = ${k} × ${h} = ${l}`, `অন্য সংখ্যা = HCF × LCM ÷ ${g1} = ${h} × ${l} ÷ ${g1}`, `= ${ans}`],
        trick: 'LCM = kh ধরে যোগ/অন্তর থেকে h বের করো; তারপর গুণফল সূত্র।',
      });
    },
  },
  {
    id: 'otherfac', lvl: 2, bn: 'HCF ও LCM-এর অন্য উৎপাদক থেকে সংখ্যা',
    gen() {
      const h = ri(5, 40), [p, q] = coprimeSet(2, 2, 19), v = pick(['large', 'large', 'small', 'sum', 'lcm']);
      const a = h * p, b = h * q, ans = { large: b, small: a, sum: a + b, lcm: h * p * q }[v];
      const Q = { large: ['the larger of the two numbers', 'বড় সংখ্যাটি'], small: ['the smaller of the two numbers', 'ছোট সংখ্যাটি'], sum: ['the sum of the two numbers', 'সংখ্যা দুটির যোগফল'], lcm: ['the LCM of the two numbers', 'সংখ্যা দুটির ল.সা.গু.'] }[v];
      return mk({
        en: `The HCF of two numbers is ${h} and the other two factors of their LCM are ${p} and ${q}. Find ${Q[0]}.`,
        bn: `দুটি সংখ্যার গ.সা.গু. ${h} এবং তাদের ল.সা.গু.-এর অন্য দুটি উৎপাদক ${p} ও ${q}। ${Q[1]} কত?`,
        ans, wrong: [h * p * q, b, a, a + b, h * (p + q + 1), h * q * q].filter((z) => z !== ans),
        steps: [`LCM = HCF × ${p} × ${q} = ${h} × ${p} × ${q} = ${h * p * q}`, `সংখ্যা দুটি = HCF × প্রতিটি অন্য উৎপাদক`, `= ${h} × ${p} = ${a} এবং ${h} × ${q} = ${b}`, `উত্তর = ${ans}`],
        trick: '"LCM-এর অন্য দুটি উৎপাদক" মানে সংখ্যা দুটি HCF × p ও HCF × q; LCM = HCF × p × q।',
      });
    },
  },
];

const lessons = [
  {
    t: 'HCF ও LCM মানে কী', lvl: 1,
    points: [
      'উৎপাদক (factor): যে সংখ্যা দিয়ে পুরো ভাগ যায়। গুণিতক (multiple): সংখ্যাটিকে 1, 2, 3, ... দিয়ে গুণ করে যা পাওয়া যায়।',
      'গ.সা.গু. বা HCF: সব সংখ্যার সাধারণ উৎপাদকের মধ্যে বৃহত্তম।',
      'ল.সা.গু. বা LCM: সব সংখ্যার সাধারণ গুণিতকের মধ্যে ক্ষুদ্রতম।',
      'মৌলিক উৎপাদক পদ্ধতি: HCF = সাধারণ মৌলিকগুলোর ক্ষুদ্রতম ঘাত; LCM = সব মৌলিকের বৃহত্তম ঘাত।',
      'HCF সবসময় LCM-কে ভাগ করে। সহমৌলিক সংখ্যার HCF = 1, LCM = গুণফল।',
      'সংখ্যাগুলো ঘাত আকারে দেওয়া থাকলে (2³ × 3² × 5) গুণ না করেই সূচক তুলনা করো।',
    ],
    formula: ['HCF = product of common primes with lowest powers', 'LCM = product of all primes with highest powers'],
    exs: [
      { q: '24, 36 ও 60-এর HCF ও LCM কত?', steps: ['24 = 2³ × 3, 36 = 2² × 3², 60 = 2² × 3 × 5', 'HCF = 2² × 3 = 12', 'LCM = 2³ × 3² × 5 = 360'] },
      { q: '2⁴ × 3² × 5³ ও 2² × 3⁵ × 7-এর HCF?', steps: ['সাধারণ মৌলিক 2 ও 3', 'ছোট ঘাত: 2², 3²', 'HCF = 2² × 3² = 36'] },
    ],
  },
  {
    t: 'ভাগ পদ্ধতিতে HCF (বড় সংখ্যার জন্য)', lvl: 1,
    points: [
      'বড় সংখ্যাকে ছোট সংখ্যা দিয়ে ভাগ করো; তারপর ভাগশেষ দিয়ে আগের ভাজককে ভাগ করো।',
      'ভাগশেষ 0 হওয়া পর্যন্ত চালাও; শেষ ভাজকটিই HCF।',
      'তিনটি সংখ্যার জন্য: আগে দুটোর HCF, তারপর সেটার সাথে তৃতীয়টির HCF।',
      'উল্টো প্রশ্ন (ভাগফল ও শেষ ভাজক দেওয়া): শেষ ধাপ থেকে পিছনে চলো — ভাজ্য = ভাজক × ভাগফল + ভাগশেষ।',
      'HCF সবসময় দুই সংখ্যার পার্থক্যকেও ভাগ করে — বিকল্প যাচাইয়ের দ্রুত উপায়।',
    ],
    formula: ['a = b × q + r ⇒ HCF(a, b) = HCF(b, r)'],
    exs: [
      { q: '391 ও 667-এর HCF কত?', steps: ['667 = 391 × 1 + 276', '391 = 276 × 1 + 115', '276 = 115 × 2 + 46', '115 = 46 × 2 + 23', '46 = 23 × 2 + 0 → HCF = 23'] },
      { q: 'ভাগ পদ্ধতিতে ভাগফল 1, 2, 3 এবং শেষ ভাজক 8; বড় সংখ্যাটি?', steps: ['শেষ ভাজ্য = 8 × 3 = 24', 'ছোট সংখ্যা = 24 × 2 + 8 = 56', 'বড় সংখ্যা = 56 × 1 + 24 = 80'] },
    ],
  },
  {
    t: 'HCF × LCM সূত্র, অনুপাত ও জোড় গোনা', lvl: 2,
    points: [
      'দুটি সংখ্যার গুণফল = HCF × LCM। (তিনটি সংখ্যায় এটা খাটে না।)',
      'দুটি সংখ্যা সবসময় h·a ও h·b আকারে লেখা যায়, যেখানে h = HCF এবং a, b সহমৌলিক; তখন LCM = h·a·b।',
      'অনুপাত p : q (সহমৌলিক) হলে সংখ্যা px ও qx, HCF = x, LCM = pqx।',
      'LCM যদি HCF দিয়ে পুরো ভাগ না যায়, সেই HCF-LCM জোড়া অসম্ভব।',
      'HCF h ও LCM l হলে জোড়ার সংখ্যা = 2^(k − 1), যেখানে k = l/h-এর আলাদা মৌলিকের সংখ্যা।',
      'যোগফল S ও HCF h হলে a + b = S/h-এর সহমৌলিক জোড়া গোনো। গুণফল P ও HCF h হলে ab = P/h²।',
      '"HCF h, LCM-এর অন্য দুটি উৎপাদক p ও q" → সংখ্যা hp ও hq, LCM = hpq।',
      '"LCM = k × HCF" এবং যোগফল/অন্তর দেওয়া থাকলে HCF = h, LCM = kh ধরে সমীকরণ করো।',
    ],
    formula: ['a × b = HCF × LCM', 'Ratio p : q ⇒ HCF = x, LCM = pqx', '1/a + 1/b = (a + b)/(HCF × LCM)'],
    exs: [
      { q: 'দুটি সংখ্যার HCF 12, LCM 360; একটি 72 হলে অন্যটি?', steps: ['অন্যটি = 12 × 360 ÷ 72', '= 4320 ÷ 72', '= 60'] },
      { q: 'HCF 16, LCM 1680 — কয়টি জোড়া সম্ভব?', steps: ['ab = 1680 ÷ 16 = 105 = 3 × 5 × 7', 'আলাদা মৌলিক k = 3', 'জোড়া = 2^(3 − 1) = 4'] },
      { q: 'দুটি সংখ্যার LCM তাদের HCF-এর 15 গুণ; LCM + HCF = 112; একটি সংখ্যা 35 হলে অন্যটি?', steps: ['HCF = h, LCM = 15h → 16h = 112 → h = 7', 'LCM = 105', 'অন্যটি = 7 × 105 ÷ 35 = 21'] },
    ],
  },
  {
    t: 'ভগ্নাংশ ও দশমিকের HCF/LCM', lvl: 2,
    points: [
      'ভগ্নাংশগুলো আগে লঘিষ্ঠ আকারে আনো।',
      'HCF = লবের HCF ÷ হরের LCM; LCM = লবের LCM ÷ হরের HCF।',
      'দশমিক হলে দশমিকের পর সমান ঘর করো (0.6, 0.48 → 0.60, 0.48 → 60, 48), পূর্ণসংখ্যার মতো HCF/LCM করে আবার সেই কয় ঘর দশমিক বসাও।',
    ],
    formula: ['HCF of fractions = HCF(numerators) / LCM(denominators)', 'LCM of fractions = LCM(numerators) / HCF(denominators)'],
    exs: [
      { q: '2/3, 4/9, 8/15-এর LCM কত?', steps: ['লব 2, 4, 8 → LCM = 8', 'হর 3, 9, 15 → HCF = 3', 'LCM = 8/3'] },
      { q: '0.6, 0.48, 1.2-এর HCF?', steps: ['দুই ঘর দশমিক: 60, 48, 120', 'HCF(60, 48, 120) = 12', 'আবার দুই ঘর: 0.12'] },
    ],
  },
  {
    t: 'HCF-এর প্রয়োগ: বৃহত্তম ভাজক ও সমান ভাগ', lvl: 2,
    points: [
      'প্রশ্নে "বৃহত্তম সংখ্যা যা দিয়ে ভাগ যায়", "বৃহত্তম মাপ", "সবচেয়ে বেশি কতজনের মধ্যে সমান ভাগ" থাকলে HCF।',
      'ভাগশেষ r₁, r₂ রেখে বৃহত্তম ভাজক = HCF(a − r₁, b − r₂); ভাজককে ভাগশেষের চেয়ে বড় হতে হবে।',
      'একই অজানা ভাগশেষ রেখে বৃহত্তম ভাজক = পার্থক্যগুলোর HCF।',
      'সবচেয়ে কম সারি/ঘর/টাইল = মোট ÷ HCF (প্রতি সারিতে সবচেয়ে বেশি = HCF)।',
    ],
    table: [['ভাগশেষ r₁, r₂ রেখে বৃহত্তম ভাজক', 'HCF(a − r₁, b − r₂)'], ['একই (অজানা) ভাগশেষ', 'HCF(b − a, c − b)'], ['সবচেয়ে কম বর্গাকার টাইল', '(l × b) ÷ HCF²'], ['সবচেয়ে কম সারি', 'মোট ÷ HCF']],
    exs: [
      { q: '1657 ও 2037-কে ভাগ করলে যথাক্রমে 6 ও 5 ভাগশেষ থাকে — বৃহত্তম ভাজক?', steps: ['1657 − 6 = 1651, 2037 − 5 = 2032', 'HCF(1651, 2032) = 127', 'উত্তর 127'] },
      { q: '48 আম, 72 লিচু, 96 পেয়ারা গাছ — প্রতি সারিতে সমান সংখ্যক এক জাতের গাছ; কমপক্ষে কয় সারি?', steps: ['HCF(48, 72, 96) = 24', 'সারি = 2 + 3 + 4', '= 9'] },
    ],
  },
  {
    t: 'LCM-এর প্রয়োগ: ক্ষুদ্রতম সংখ্যা ও একসাথে ঘটনা', lvl: 2,
    points: [
      '"ক্ষুদ্রতম সংখ্যা যা সব দিয়ে ভাগ যায়", "আবার কখন একসাথে" (ঘণ্টা, সিগন্যাল, দৌড়, বাস) → LCM।',
      'প্রতিক্ষেত্রে ভাগশেষ r → LCM + r। ভাজক − ভাগশেষ = k সব ক্ষেত্রে সমান → LCM − k।',
      '"কতবার একসাথে বাজবে (প্রথমবার সহ)" → ⌊সময় ÷ LCM⌋ + 1।',
      'বৃহত্তম 4-অঙ্কের গুণিতক = 9999 − (9999 ÷ LCM-এর ভাগশেষ); ক্ষুদ্রতম 5-অঙ্কের = 10000 + (LCM − ভাগশেষ)।',
    ],
    table: [['প্রতিক্ষেত্রে ভাগশেষ r', 'LCM + r'], ['ভাজক − ভাগশেষ = k', 'LCM − k'], ['ঘণ্টা/দৌড় আবার একসাথে', 'LCM'], ['A কত পাক দেবে', 'LCM ÷ A-এর সময়']],
    exs: [
      { q: 'কোন ক্ষুদ্রতম সংখ্যাকে 12, 15, 20 দিয়ে ভাগ করলে প্রতিক্ষেত্রে 7 ভাগশেষ থাকে?', steps: ['LCM(12, 15, 20) = 60', 'ভাগশেষ 7 চাই', '60 + 7 = 67'] },
      { q: '6, 8, 12 দিয়ে ভাগ করলে যথাক্রমে 2, 4, 8 ভাগশেষ — ক্ষুদ্রতম সংখ্যা?', steps: ['ভাজক − ভাগশেষ = 4 সব ক্ষেত্রে', 'LCM = 24', '24 − 4 = 20'] },
    ],
  },
  {
    t: 'Advanced PYQ: পূর্ণবর্গ, শর্তযুক্ত ভাগশেষ, যোগফল-HCF', lvl: 3,
    points: [
      'সব দিয়ে বিভাজ্য ক্ষুদ্রতম পূর্ণবর্গ: LCM নিয়ে যে মৌলিকের ঘাত বিজোড়, সেটা দিয়ে আরেকবার গুণ।',
      'ভাগশেষ r কিন্তু k দিয়ে বিভাজ্য: সংখ্যা = LCM·t + r; LCM ও r-এর k দিয়ে ভাগশেষ নিয়ে ক্ষুদ্রতম t খোঁজো।',
      'যোগফল S, HCF h, LCM l দেওয়া: ab = hl, তাই 1/a + 1/b = S/(hl), a² + b² = S² − 2hl, (a − b)² = S² − 4hl।',
      'ক্রমিক ভাগশেষের প্রশ্নেও LCM-এর গুণিতক + ধ্রুবক আকারে লিখে ভাবো।',
    ],
    formula: ['N = LCM × t + r, choose least t with k | N', 'a² + b² = (a + b)² − 2 × HCF × LCM'],
    exs: [
      { q: '5, 6, 7, 8 দিয়ে ভাগ করলে প্রতিক্ষেত্রে 3 ভাগশেষ, কিন্তু 9 দিয়ে বিভাজ্য — ক্ষুদ্রতম সংখ্যা?', steps: ['LCM = 840; সংখ্যা = 840t + 3', '840 ÷ 9 → ভাগশেষ 3, তাই 3t + 3 কে 9-এর গুণিতক হতে হবে', 't = 2 → 9 ✓', 'সংখ্যা = 840 × 2 + 3 = 1683'] },
      { q: '8, 12, 15, 20 দিয়ে বিভাজ্য ক্ষুদ্রতম পূর্ণবর্গ?', steps: ['LCM = 120 = 2³ × 3 × 5', 'বিজোড় ঘাত: 2, 3, 5 → আরও 2 × 3 × 5 = 30 গুণ', '120 × 30 = 3600 = 60²'] },
    ],
  },
];

const parseFr = (s) => {
  const m = String(s).trim().match(/^(\d+)\s*(?:\/\s*(\d+))?$/);
  if (!m) return null;
  const n = +m[1], d = m[2] ? +m[2] : 1;
  return n > 0 && d > 0 ? [n / gcd(n, d), d / gcd(n, d)] : null;
};

const DRILL = [
  ['hcf', 'lcm', 'hcfpow'],
  ['euclid'],
  ['prod', 'ratio', 'pairs', 'otherfac', 'kfold'],
  ['frac', 'decimal'],
  ['remgiven', 'samerem', 'tiles', 'rows'],
  ['leastrem', 'bells', 'track', 'extreme'],
  ['square', 'remcond', 'sumhcf', 'kfold'],
];
lessons.forEach((L, i) => { L.drill = DRILL[i]; });

const notes = {
  concept: [
    'HCF = সব সংখ্যাকে ভাগ করে এমন বৃহত্তম সংখ্যা; LCM = সব সংখ্যা দিয়ে বিভাজ্য এমন ক্ষুদ্রতম সংখ্যা।',
    'মৌলিক উৎপাদকে ভাঙলে: HCF = সাধারণ মৌলিকের সবচেয়ে ছোট ঘাত, LCM = সব মৌলিকের সবচেয়ে বড় ঘাত।',
    'দুটি সংখ্যা সবসময় ha ও hb (h = HCF, a ও b সহমৌলিক); তখন LCM = hab এবং গুণফল = HCF × LCM। জোড়া, অনুপাত, যোগফল — সব প্রশ্ন এই এক মডেলে খোলে।',
    'HCF সবসময় LCM-কে ভাগ করে; HCF ≤ ছোট সংখ্যা, LCM ≥ বড় সংখ্যা।',
    'শব্দ দেখে বাছো: "বৃহত্তম", "সবচেয়ে বড় মাপ", "সর্বাধিক কতজনের মধ্যে সমান ভাগ" → HCF; "ক্ষুদ্রতম সংখ্যা", "আবার কখন একসাথে" → LCM।',
    'ভাগশেষ থাকলে: বৃহত্তম ভাজক চাইলে সংখ্যা থেকে ভাগশেষ বাদ দিয়ে HCF; ক্ষুদ্রতম সংখ্যা চাইলে LCM-এর সাথে ভাগশেষ যোগ।',
    'ভাগশেষ জানা না থাকলেও "সমান ভাগশেষ" হলে সংখ্যাগুলোর পার্থক্যের HCF-ই উত্তর।',
    'ভগ্নাংশ: HCF = লবের HCF / হরের LCM, LCM = লবের LCM / হরের HCF। দশমিক: ঘর সমান করে পূর্ণসংখ্যা বানাও।',
    'সব মাপ আগে একই এককে আনো (মিটার → সেমি, মিনিট → সেকেন্ড), তারপর HCF/LCM।',
  ],
  patterns: [
    { name: 'মৌলিক উৎপাদকে HCF ও LCM', identify: 'দেখলেই বুঝবে: "find the HCF/LCM of 36, 84, 120"।', method: ['প্রতিটি সংখ্যাকে মৌলিক উৎপাদকে ভাঙো', 'HCF: সব সংখ্যায় থাকা মৌলিক, সবচেয়ে ছোট ঘাতে', 'LCM: সব মৌলিক, সবচেয়ে বড় ঘাতে'], trap: 'LCM-এ সব সংখ্যা গুণ করে ফেলা — সাধারণ উৎপাদক বাদ যায় না।', ex: { q: '36, 84, 120-এর HCF ও LCM কত?', steps: ['36 = 2² × 3², 84 = 2² × 3 × 7, 120 = 2³ × 3 × 5', 'HCF = 2² × 3 = 12', 'LCM = 2³ × 3² × 5 × 7 = 2520'] }, types: ['hcf', 'lcm'] },
    { name: 'ঘাত আকারে দেওয়া সংখ্যার HCF/LCM', identify: 'দেখলেই বুঝবে: সংখ্যাগুলো 2³ × 3² × 5 ধরনের গুণফলে দেওয়া।', method: ['প্রতিটি মৌলিকের ঘাত তালিকা করো (না থাকলে ঘাত 0)', 'HCF: প্রতিটির সবচেয়ে ছোট ঘাত', 'LCM: প্রতিটির সবচেয়ে বড় ঘাত'], ex: { q: '2³ × 3² × 5 ও 2² × 3⁴ × 7-এর HCF কত?', steps: ['সাধারণ মৌলিক: 2 ও 3', '2-এর ছোট ঘাত 2², 3-এর ছোট ঘাত 3²', 'HCF = 2² × 3² = 36'] }, types: ['hcfpow'] },
    { name: 'ভাগ পদ্ধতিতে HCF (Euclid)', identify: 'দেখলেই বুঝবে: 3–4 অঙ্কের দুটি বড় সংখ্যা, মৌলিকে ভাঙা কঠিন (667 ও 391)।', method: ['বড়টিকে ছোটটি দিয়ে ভাগ করো', 'ভাজককে ভাগশেষ দিয়ে ভাগ করো', 'ভাগশেষ 0 না হওয়া পর্যন্ত চালাও; শেষ ভাজক = HCF'], ex: { q: '667 ও 391-এর HCF কত?', steps: ['667 = 391 × 1 + 276', '391 = 276 × 1 + 115', '276 = 115 × 2 + 46', '115 = 46 × 2 + 23, 46 = 23 × 2 + 0', 'HCF = 23'] }, types: ['euclid'] },
    { name: 'ভাগ পদ্ধতির উল্টো প্রশ্ন (ভাগফল দেওয়া)', identify: 'দেখলেই বুঝবে: "the quotients obtained are 1, 2, 3 and the last divisor is 5"।', method: ['শেষ ধাপে ভাগশেষ 0: শেষ ভাজ্য = শেষ ভাজক × শেষ ভাগফল', 'উল্টো দিকে: ভাজ্য = ভাজক × ভাগফল + ভাগশেষ', 'দুই ধাপ উঠলে ছোট সংখ্যা, তিন ধাপে বড় সংখ্যা'], ex: { q: 'HCF নির্ণয়ে ভাগফল যথাক্রমে 1, 2, 3 এবং শেষ ভাজক 5। সংখ্যা দুটি কত?', steps: ['শেষ ভাজ্য = 5 × 3 = 15', 'ছোট সংখ্যা = 15 × 2 + 5 = 35', 'বড় সংখ্যা = 35 × 1 + 15 = 50', 'সংখ্যা দুটি 50 ও 35'] }, types: ['euclid'] },
    { name: 'গুণফল = HCF × LCM', identify: 'দেখলেই বুঝবে: HCF, LCM ও একটি সংখ্যা দেওয়া, অন্যটি চাই; বা গুণফল ও LCM দিয়ে HCF।', method: ['a × b = HCF × LCM লেখো', 'জানা মান বসাও', 'অজানাটা ভাগ করে বের করো'], trap: 'তিনটি সংখ্যায় এই সূত্র খাটে না।', ex: { q: 'দুটি সংখ্যার HCF 12, LCM 72; একটি 24 হলে অন্যটি কত?', steps: ['24 × অন্যটি = 12 × 72 = 864', 'অন্যটি = 864 ÷ 24', '= 36'] }, types: ['prod'] },
    { name: 'কোন HCF-LCM জোড়া অসম্ভব', identify: 'দেখলেই বুঝবে: "which of the following cannot be the HCF and LCM of two numbers"।', method: ['LCM ÷ HCF পূর্ণসংখ্যা কিনা দেখো', 'না হলে অসম্ভব', 'হলে সংখ্যা দুটো h × a, h × b আকারে লেখা যায় কিনা দেখো'], ex: { q: 'HCF 16 ও LCM 380 কি দুটি সংখ্যার হতে পারে?', steps: ['380 ÷ 16 = 23.75', 'পূর্ণসংখ্যা নয় → HCF, LCM-কে ভাগ করে না', 'অসম্ভব'] }, types: ['prod'] },
    { name: 'অনুপাত ও HCF/LCM (দুটি সংখ্যা)', identify: 'দেখলেই বুঝবে: "two numbers are in the ratio 4 : 7 and their HCF/LCM is …"।', method: ['সংখ্যা = px ও qx (p, q সহমৌলিক)', 'HCF = x, LCM = pqx', 'যা দেওয়া তা থেকে x বের করে চাওয়া মান'], ex: { q: 'দুটি সংখ্যার অনুপাত 4 : 7, HCF 26। যোগফল কত?', steps: ['সংখ্যা 4x ও 7x, x = 26', '= 104 ও 182', 'যোগফল = 11 × 26 = 286'] }, types: ['ratio'] },
    { name: 'তিন সংখ্যার অনুপাত ও যোগফল/HCF', identify: 'দেখলেই বুঝবে: "three numbers are in the ratio 2 : 3 : 4 and their sum is 549; find HCF"।', method: ['সংখ্যা 2x, 3x, 4x (পদগুলোর HCF 1)', 'যোগফল থেকে x বের করো', 'HCF = x; LCM = LCM(2, 3, 4) × x'], ex: { q: 'তিনটি সংখ্যার অনুপাত 2 : 3 : 4 এবং যোগফল 549। HCF কত?', steps: ['2x + 3x + 4x = 9x = 549', 'x = 61', 'HCF = 61'] }, types: ['ratio'] },
    { name: 'HCF ও LCM-এর অন্য দুটি উৎপাদক', identify: 'দেখলেই বুঝবে: "HCF is 23 and the other two factors of their LCM are 13 and 14"।', method: ['সংখ্যা দুটি = HCF × প্রতিটি উৎপাদক', 'LCM = HCF × p × q', 'বড়/ছোট/যোগফল যা চাওয়া তা লেখো'], ex: { q: 'HCF 23, LCM-এর অন্য দুটি উৎপাদক 13 ও 14। বড় সংখ্যাটি কত?', steps: ['সংখ্যা: 23 × 13 = 299 ও 23 × 14 = 322', 'বড় সংখ্যা 322'] }, types: ['otherfac'] },
    { name: 'LCM = k × HCF, সাথে যোগফল বা অন্তর', identify: 'দেখলেই বুঝবে: "LCM is 12 times their HCF; LCM + HCF = 403; one number is 93"।', method: ['HCF = h, LCM = kh ধরো', '(k + 1)h বা (k − 1)h = দেওয়া মান → h', 'অন্য সংখ্যা = h × kh ÷ দেওয়া সংখ্যা'], ex: { q: 'LCM = 12 × HCF, LCM + HCF = 403, একটি সংখ্যা 93। অন্যটি কত?', steps: ['13h = 403 → h = 31', 'LCM = 12 × 31 = 372', 'অন্যটি = 31 × 372 ÷ 93', '= 124'] }, types: ['kfold'] },
    { name: 'গুণফল ও অন্তর দেওয়া, LCM চাই', identify: 'দেখলেই বুঝবে: "product of two numbers is 1350 and they differ by 15; find LCM"।', method: ['√গুণফলের দুপাশে অন্তর মেলে এমন উৎপাদক জোড়া খোঁজো', 'দুটির HCF বের করো', 'LCM = গুণফল ÷ HCF'], ex: { q: 'দুটি সংখ্যার গুণফল 1350 ও অন্তর 15। LCM কত?', steps: ['n(n + 15) = 1350; √1350 ≈ 37 → দুপাশে খোঁজো', '30 × 45 = 1350, অন্তর 15 ✓', 'HCF(30, 45) = 15', 'LCM = 1350 ÷ 15 = 90'] }, types: ['kfold'] },
    { name: 'কয়টি সংখ্যাজোড় সম্ভব', identify: 'দেখলেই বুঝবে: "HCF is 12 and sum/product/LCM is …; how many such pairs"।', method: ['সংখ্যা ha ও hb, a ও b সহমৌলিক', 'যোগফল দিলে a + b = S/h-এর সহমৌলিক জোড়া গোনো', 'LCM দিলে ab = LCM/h; গুণফল দিলে ab = P/h²', 'ab-তে k টি আলাদা মৌলিক ঘাত থাকলে জোড়া 2^(k − 1)'], ex: { q: 'যোগফল 84 ও HCF 12 — কয়টি জোড়া?', steps: ['a + b = 84 ÷ 12 = 7', 'সহমৌলিক জোড়া: (1, 6), (2, 5), (3, 4)', '3টি'] }, types: ['pairs'] },
    { name: 'যোগফল, HCF, LCM থেকে অন্যোন্যক বা অন্তর', identify: 'দেখলেই বুঝবে: "sum is 50, HCF 5, LCM 120; find sum of reciprocals / difference / sum of squares"।', method: ['ab = HCF × LCM', '1/a + 1/b = (a + b)/ab', '(a − b)² = (a + b)² − 4ab; a² + b² = (a + b)² − 2ab'], ex: { q: 'যোগফল 50, HCF 5, LCM 120 — অন্যোন্যকের যোগফল?', steps: ['ab = 5 × 120 = 600', '1/a + 1/b = 50/600', '= 1/12'] }, types: ['sumhcf'] },
    { name: 'ভগ্নাংশের HCF ও LCM', identify: 'দেখলেই বুঝবে: "LCM of 2/3, 4/9, 5/6", "HCF of fractions"।', method: ['প্রতিটি ভগ্নাংশ লঘিষ্ঠ করো', 'HCF = লবের HCF / হরের LCM', 'LCM = লবের LCM / হরের HCF'], trap: 'ওপর-নিচ উল্টো: HCF-এ নিচে LCM, LCM-এ নিচে HCF।', ex: { q: '2/3, 4/9, 5/6-এর LCM কত?', steps: ['লবের LCM(2, 4, 5) = 20', 'হরের HCF(3, 9, 6) = 3', 'LCM = 20/3'] }, types: ['frac'] },
    { name: 'দশমিকের HCF ও LCM', identify: 'দেখলেই বুঝবে: "HCF of 0.36 and 0.84", "LCM of 1.2, 0.18"।', method: ['দশমিকের পরের ঘর সমান করো', '10/100 দিয়ে গুণ করে পূর্ণসংখ্যা বানাও', 'HCF/LCM করে আবার সেই ঘর দশমিক বসাও'], ex: { q: '0.36 ও 0.84-এর HCF কত?', steps: ['100 দিয়ে গুণ: 36 ও 84', 'HCF(36, 84) = 12', '100 দিয়ে ভাগ: 0.12'] }, types: ['decimal'] },
    { name: 'নির্দিষ্ট ভাগশেষ রেখে বৃহত্তম ভাজক', identify: 'দেখলেই বুঝবে: "greatest number which divides 1657 and 2037 leaving remainders 6 and 5"।', method: ['প্রতিটি সংখ্যা থেকে তার ভাগশেষ বাদ দাও', 'ফলগুলোর HCF নাও', 'উত্তর যেকোনো ভাগশেষের চেয়ে বড় হতেই হবে'], ex: { q: 'কোন বৃহত্তম সংখ্যা দিয়ে 1657 ও 2037-কে ভাগ করলে ভাগশেষ 6 ও 5 থাকে?', steps: ['1657 − 6 = 1651, 2037 − 5 = 2032', '1651 = 127 × 13, 2032 = 127 × 16', 'HCF = 127'] }, types: ['remgiven'] },
    { name: 'অজানা সমান ভাগশেষ (পার্থক্যের HCF)', identify: 'দেখলেই বুঝবে: "leaves the same remainder in each case", ভাগশেষ বলা নেই; টুইস্ট: "x − r", "sum of digits of x"।', method: ['পরপর পার্থক্যগুলো বের করো', 'পার্থক্যগুলোর HCF = x', 'ভাগশেষ r = যেকোনো সংখ্যা ÷ x-এর ভাগশেষ', 'প্রশ্নে যা চাওয়া (x, r, x − r) লেখো'], ex: { q: '43, 91, 183-কে কোন বৃহত্তম সংখ্যা দিয়ে ভাগ করলে সমান ভাগশেষ থাকে? x − r কত?', steps: ['91 − 43 = 48, 183 − 91 = 92', 'HCF(48, 92) = 4 → x = 4', '43 ÷ 4 → r = 3', 'x − r = 1'] }, types: ['samerem'] },
    { name: 'সমান ভাগশেষ রেখে ক্ষুদ্রতম সংখ্যা', identify: 'দেখলেই বুঝবে: "least number which when divided by 12, 15, 20 leaves remainder 7 in each case"।', method: ['ভাজকগুলোর LCM নাও', 'LCM + ভাগশেষ', '"ভাগশেষ বাদে" বলা থাকলে k × LCM + r-এর ক্ষুদ্রতম বৈধ মান'], ex: { q: '12, 15, 20 দিয়ে ভাগ করলে প্রতিবার 7 থাকে এমন ক্ষুদ্রতম সংখ্যা?', steps: ['LCM(12, 15, 20) = 60', '60 + 7', '= 67'] }, types: ['leastrem'] },
    { name: 'ভাজক − ভাগশেষ সমান (LCM − k)', identify: 'দেখলেই বুঝবে: "divided by 6, 9, 12 leaves 4, 7, 10 respectively" — প্রতিটিতে ভাজক − ভাগশেষ একই।', method: ['প্রতিক্ষেত্রে ভাজক − ভাগশেষ = k মিলিয়ে নাও', 'সংখ্যা + k সব দিয়ে বিভাজ্য', 'উত্তর = LCM − k'], ex: { q: '6, 9, 12 দিয়ে ভাগ করলে ভাগশেষ 4, 7, 10 — ক্ষুদ্রতম সংখ্যা?', steps: ['6 − 4 = 9 − 7 = 12 − 10 = 2', 'LCM(6, 9, 12) = 36', '36 − 2 = 34'] }, types: ['leastrem'] },
    { name: 'বৃহত্তম 4-অঙ্ক / ক্ষুদ্রতম 5-অঙ্ক (ভাগশেষসহ)', identify: 'দেখলেই বুঝবে: "greatest 4-digit number divisible by 12, 15, 18", "smallest 5-digit number leaving remainder 5"।', method: ['LCM বের করো', 'বৃহত্তম: 9999 − (9999 ÷ LCM-এর ভাগশেষ)', 'ক্ষুদ্রতম: 10000 + (LCM − ভাগশেষ)', 'ভাগশেষ r চাইলে + r করে অঙ্কসংখ্যা ঠিক আছে কিনা দেখো'], ex: { q: '12, 15, 18 দিয়ে বিভাজ্য বৃহত্তম 4-অঙ্কের সংখ্যা?', steps: ['LCM = 180', '9999 = 180 × 55 + 99', '9999 − 99 = 9900'] }, types: ['extreme'] },
    { name: 'ভাগশেষ r, কিন্তু k দিয়ে বিভাজ্য', identify: 'দেখলেই বুঝবে: "leaves remainder 3 in each case when divided by 5, 6, 7, 8 but is divisible by 9"।', method: ['সংখ্যা = LCM × t + r', 'LCM ও r-এর k দিয়ে ভাগশেষ নাও', 't = 1, 2, 3 … বসিয়ে প্রথম যেটা k দিয়ে বিভাজ্য'], ex: { q: '5, 6, 7, 8 দিয়ে ভাগশেষ 3, কিন্তু 9 দিয়ে বিভাজ্য — ক্ষুদ্রতম সংখ্যা?', steps: ['LCM = 840 → সংখ্যা 840t + 3', '840 ÷ 9 → ভাগশেষ 3, তাই 3t + 3 কে 9-এর গুণিতক হতে হবে', 't = 2', '840 × 2 + 3 = 1683'] }, types: ['remcond'] },
    { name: 'ঘণ্টা/সিগন্যাল আবার কখন একসাথে', identify: 'দেখলেই বুঝবে: "bells toll at intervals of", "traffic lights change after every", "at what time again together"।', method: ['সব ব্যবধানের LCM নাও', 'সেকেন্ড থেকে মিনিট-সেকেন্ডে বদলাও', 'শুরুর সময়ের সাথে যোগ করো'], ex: { q: '6, 8, 12, 18 সেকেন্ড পরপর বাজে এমন ঘণ্টা সকাল 10:00-এ একসাথে বাজল। আবার কখন?', steps: ['LCM(6, 8, 12, 18) = 72 সেকেন্ড', '= 1 মিনিট 12 সেকেন্ড', 'সময় = 10:01:12'] }, types: ['bells', 'track'] },
    { name: 'নির্দিষ্ট সময়ে কতবার একসাথে', identify: 'দেখলেই বুঝবে: "how many times will they toll together in 1 hour / next 72 hours"।', method: ['LCM বের করো', 'মোট সময় ÷ LCM = বার (শুরু বাদে)', '"শুরু সহ" হলে + 1'], trap: '"including the first" আছে কিনা দেখো — +1-এর ফাঁদ।', ex: { q: '4, 6, 8 সেকেন্ড পরপর বাজে এমন ঘণ্টা 12 মিনিটে (শুরু সহ) কতবার একসাথে বাজবে?', steps: ['LCM = 24 সেকেন্ড', '12 মিনিট = 720 সেকেন্ড → 720 ÷ 24 = 30', 'শুরুর বার যোগ: 30 + 1 = 31'] }, types: ['bells'] },
    { name: 'বৃত্তাকার পথে মিলন', identify: 'দেখলেই বুঝবে: "A, B, C run around a circular track taking 30, 45, 60 seconds per round"।', method: ['একসাথে শুরুর বিন্দুতে = সময়ের LCM', 'কারো পাক সংখ্যা = LCM ÷ তার এক পাকের সময়'], ex: { q: 'A, B, C এক পাক দেয় 30, 45, 60 সেকেন্ডে। প্রথম মিলনে A কত পাক দেবে?', steps: ['LCM(30, 45, 60) = 180 সেকেন্ড', 'A-এর পাক = 180 ÷ 30', '= 6'] }, types: ['track'] },
    { name: 'বর্গাকার টাইল / সবচেয়ে লম্বা ফিতা', identify: 'দেখলেই বুঝবে: "least number of square tiles", "greatest length of tape that can measure exactly"।', method: ['সব মাপ সেমিতে আনো', 'টাইলের বাহু বা ফিতার দৈর্ঘ্য = HCF', 'টাইলের সংখ্যা = ক্ষেত্রফল ÷ (HCF)²'], ex: { q: '6 মি 24 সেমি × 4 মি 32 সেমি মেঝেতে সবচেয়ে কম কয়টি বর্গাকার টাইল?', steps: ['624 সেমি ও 432 সেমি', 'HCF = 48 সেমি', 'টাইল = (624 ÷ 48) × (432 ÷ 48) = 13 × 9', '= 117'] }, types: ['tiles'] },
    { name: 'সমান ভাগে বণ্টন / কম সারি বা ঘর', identify: 'দেখলেই বুঝবে: "maximum number of students among whom … can be distributed equally", "minimum number of rows, each row same kind"।', method: ['প্রতি ভাগে সর্বোচ্চ = HCF', 'ছাত্র সংখ্যা চাইলে উত্তর HCF', 'সারি/ঘর চাইলে = প্রতিটি সংখ্যা ÷ HCF-এর যোগফল'], ex: { q: '60টি আম, 84টি লিচু, 108টি পেয়ারা চারা — প্রতি সারিতে সমান ও একই জাত হলে কমপক্ষে কয়টি সারি?', steps: ['HCF(60, 84, 108) = 12', 'সারি = 5 + 7 + 9', '= 21'] }, types: ['rows'] },
    { name: 'ক্ষুদ্রতম পূর্ণবর্গ যা সব দিয়ে বিভাজ্য', identify: 'দেখলেই বুঝবে: "least perfect square divisible by each of 8, 12, 15"।', method: ['LCM বের করে মৌলিকে ভাঙো', 'বিজোড় ঘাতের প্রতিটি মৌলিক দিয়ে আরেকবার গুণ করো', 'ফলটি পূর্ণবর্গ কিনা যাচাই'], ex: { q: '8, 12, 15 দিয়ে বিভাজ্য ক্ষুদ্রতম পূর্ণবর্গ?', steps: ['LCM = 120 = 2³ × 3 × 5', 'বিজোড় ঘাত: 2, 3, 5 → × 30', '120 × 30 = 3600 = 60²'] }, types: ['square'] },
    { name: 'HCF(2^m − 1, 2^n − 1) (Tier 2)', identify: 'দেখলেই বুঝবে: "HCF of 2^12 − 1 and 2^18 − 1" বা aᵐ − 1 ও aⁿ − 1।', method: ['সূত্র: HCF(aᵐ − 1, aⁿ − 1) = a^HCF(m, n) − 1', 'ঘাত দুটির HCF নাও', 'a^সেই − 1 লেখো'], shortcut: 'HCF(a^m − 1, a^n − 1) = a^HCF(m, n) − 1', ex: { q: '2^12 − 1 ও 2^18 − 1-এর HCF কত?', steps: ['HCF(12, 18) = 6', '2⁶ − 1', '= 63'] } },
  ],
  mistakes: [
    'LCM-এর বদলে সংখ্যাগুলোর গুণফল নেওয়া (সাধারণ উৎপাদক থাকলে ভুল)।',
    'HCF × LCM = গুণফল সূত্র তিনটি সংখ্যায় লাগানো।',
    'ভাগশেষ রেখে বৃহত্তম ভাজকের প্রশ্নে ভাগশেষ বাদ না দিয়েই HCF নেওয়া।',
    'ক্ষুদ্রতম সংখ্যায় LCM-এর সাথে ভাগশেষ যোগ করতে ভুলে যাওয়া, বা LCM − k-এর জায়গায় LCM + k নেওয়া।',
    'মিটার-সেমি বা মিনিট-সেকেন্ড না মিলিয়েই HCF/LCM করা।',
    '"প্রথমবার সহ কতবার" প্রশ্নে 1 যোগ না করা।',
    'ভগ্নাংশের HCF-এ হরের HCF নেওয়া (আসলে হরের LCM)।',
    'অনুপাতের পদ সহমৌলিক না হলে (যেমন 2 : 4) সরাসরি HCF = x ধরে ফেলা — আগে অনুপাত লঘিষ্ঠ করো।',
    'বৃহত্তম ভাজকের উত্তর ভাগশেষের চেয়ে ছোট হয়ে গেলেও মেনে নেওয়া।',
  ],
  revise: [
    'HCF = common primes, lowest powers; LCM = all primes, highest powers',
    'a × b = HCF × LCM (two numbers only)',
    'Numbers = h × a, h × b (a, b co-prime); LCM = h × a × b',
    'Ratio p : q ⇒ HCF = x, LCM = pqx',
    'HCF of fractions = HCF(numerators)/LCM(denominators)',
    'LCM of fractions = LCM(numerators)/HCF(denominators)',
    'Greatest divisor leaving remainders r1, r2 = HCF(a − r1, b − r2)',
    'Same unknown remainder: x = HCF(b − a, c − b)',
    'Least number leaving remainder r = LCM + r',
    'Divisor − remainder = k (same) ⇒ number = LCM − k',
    'Greatest n-digit multiple = 99…9 − (99…9 mod LCM)',
    'Pairs with given HCF h and LCM l: 2^(k − 1), k = distinct primes of l/h',
    '1/a + 1/b = (a + b)/(HCF × LCM)',
    'Least perfect square divisible by all = LCM × (primes with odd power)',
    'HCF(a^m − 1, a^n − 1) = a^HCF(m, n) − 1',
    'Times together in T (incl. start) = ⌊T/LCM⌋ + 1',
  ],
};

const calcs = [
  {
    id: 'hl', name: 'HCF ও LCM (২-৩টি সংখ্যা)', fields: [{ k: 'a', l: 'প্রথম সংখ্যা', d: 24 }, { k: 'b', l: 'দ্বিতীয় সংখ্যা', d: 36 }, { k: 'c', l: 'তৃতীয় সংখ্যা (না থাকলে 0)', d: 60 }],
    run: ({ a, b, c }) => {
      const nums = [a, b, c].filter((x) => x !== 0);
      if (nums.length < 2 || !nums.every((x) => Number.isInteger(x) && x > 0 && x < 1e9)) return null;
      const h = G(nums), l = L(nums);
      return { ans: `HCF = ${f(h)}, LCM = ${f(l)}`, steps: [...factLines(nums), `HCF (সাধারণ মৌলিক, ক্ষুদ্রতম ঘাত) = ${fs(h)} = ${f(h)}`, `LCM (সব মৌলিক, বৃহত্তম ঘাত) = ${fs(l)} = ${f(l)}`, ...(nums.length === 2 ? [`যাচাই: HCF × LCM = ${f(h * l)} = ${f(a)} × ${f(b)}`] : [])] };
    },
  },
  {
    id: 'euclid', name: 'ভাগ পদ্ধতিতে HCF', fields: [{ k: 'a', l: 'প্রথম সংখ্যা', d: 667 }, { k: 'b', l: 'দ্বিতীয় সংখ্যা', d: 391 }],
    run: ({ a, b }) => {
      if (!Number.isInteger(a) || !Number.isInteger(b) || a <= 0 || b <= 0) return null;
      let x = Math.max(a, b), y = Math.min(a, b); const st = [];
      while (y) { st.push(`${x} = ${y} × ${Math.floor(x / y)} + ${x % y}`); [x, y] = [y, x % y]; }
      st.push(`ভাগশেষ 0, শেষ ভাজক = ${x}`);
      return { ans: `HCF = ${x}`, steps: st.length > 1 ? st : [`${a} = ${b}`, `HCF = ${x}`] };
    },
  },
  {
    id: 'frac', name: 'ভগ্নাংশের HCF ও LCM', fields: [{ k: 'p', l: 'প্রথম ভগ্নাংশ (যেমন 2/3)', d: '2/3', text: true }, { k: 'q', l: 'দ্বিতীয় ভগ্নাংশ', d: '4/9', text: true }, { k: 'r', l: 'তৃতীয় ভগ্নাংশ (ঐচ্ছিক)', d: '8/15', text: true }],
    run: ({ p, q, r }) => {
      const xs = [p, q, r].filter((s) => String(s || '').trim() !== '').map(parseFr);
      if (xs.length < 2 || xs.some((x) => !x)) return null;
      const n = xs.map((x) => x[0]), d = xs.map((x) => x[1]);
      return { ans: `HCF = ${fr(G(n), L(d))}, LCM = ${fr(L(n), G(d))}`, steps: [`লঘিষ্ঠ আকারে: ${xs.map((x) => fr(x[0], x[1])).join(', ')}`, `লব ${n.join(', ')} → HCF ${G(n)}, LCM ${L(n)}`, `হর ${d.join(', ')} → HCF ${G(d)}, LCM ${L(d)}`, `HCF = ${G(n)}/${L(d)}`, `LCM = ${L(n)}/${G(d)}${G(d) === 1 ? ` = ${L(n)}` : ''}`] };
    },
  },
  {
    id: 'remk', name: 'ক্ষুদ্রতম সংখ্যা: ভাগশেষ r, k দিয়ে বিভাজ্য', fields: [{ k: 'd', l: 'ভাজকগুলো (কমা দিয়ে)', d: '5, 6, 7, 8', text: true }, { k: 'r', l: 'প্রতিক্ষেত্রে ভাগশেষ (r)', d: 3 }, { k: 'k', l: 'যে সংখ্যা দিয়ে বিভাজ্য (k, না থাকলে 1)', d: 9 }],
    run: ({ d, r, k }) => {
      const ds = String(d).split(/[ ,]+/).filter(Boolean).map(Number);
      if (!ds.length || !ds.every((x) => Number.isInteger(x) && x > 0 && x < 1e6) || !Number.isInteger(r) || r < 0 || !Number.isInteger(k) || k < 1) return null;
      const l = L(ds);
      if (r >= Math.min(...ds) || l > 1e12) return null;
      if (gcd(l, k) !== 1 && r % gcd(l, k) !== 0) return null;
      let t = 1; while ((l * t + r) % k) { t++; if (t > 1e6) return null; }
      const N = l * t + r;
      return { ans: f(N), steps: [`LCM(${ds.join(', ')}) = ${f(l)}`, `সংখ্যা = ${f(l)}t + ${r}`, k > 1 ? `${f(l)}t + ${r} কে ${k} দিয়ে বিভাজ্য হতে হবে → ক্ষুদ্রতম t = ${t}` : `ক্ষুদ্রতম t = ${t}`, `সংখ্যা = ${f(l)} × ${t} + ${r} = ${f(N)}`] };
    },
  },
];

export default { id: 'hcflcm', icon: '⊞', en: 'HCF & LCM', bn: 'গ.সা.গু. ও ল.সা.গু.', color: '#2e8b57', types, lessons, calcs, notes };
