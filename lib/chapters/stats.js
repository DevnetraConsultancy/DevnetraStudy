import { ri, pick, shuffle, fmt as f, mk, mkS } from '../util.js';

const ok2 = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const sum = (a) => a.reduce((s, v) => s + v, 0);
const srt = (a) => [...a].sort((x, y) => x - y);
const med = (a) => { const s = srt(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const L = (a) => a.map((v) => f(v)).join(', ');
// n values with whole-number mean m, spread ±sp around it
const withMean = (n, m, sp = 15) => {
  let v, last;
  do {
    v = Array.from({ length: n - 1 }, () => Math.max(1, m + ri(-sp, sp)));
    last = n * m - sum(v);
  } while (last < Math.max(1, m - sp) || last > m + sp);
  return shuffle([...v, last]);
};
const sgn = (v) => (v < 0 ? '−' : '') + f(Math.abs(v));
const devLine = (a, m) => a.map((x) => `|${f(x)} − ${f(m)}| = ${f(Math.abs(x - m))}`).join(', ');

const types = [
  {
    id: 'mean', lvl: 1, bn: 'গড় (Mean)',
    gen() {
      const n = ri(5, 9), m = ri(12, 80), a = withMean(n, m), S = sum(a);
      return mk({
        en: `Find the mean of the following data: ${L(a)}.`, bn: `নিচের তথ্যের গড় (mean) কত? ${L(a)}`,
        ans: m, wrong: [med(a), S / (n - 1), S / (n + 1)],
        steps: [`যোগফল = ${a.join(' + ')} = ${S}`, `সংখ্যা n = ${n}`, `গড় = ${S} ÷ ${n} = ${m}`],
        trick: `সব সংখ্যা থেকে ${m} বাদ দিয়ে দেখো — বিচ্যুতিগুলোর যোগফল 0 হলে গড় ঠিক।`,
      });
    },
  },
  {
    id: 'median', lvl: 1, bn: 'মধ্যমা (Median)',
    gen() {
      const n = ri(5, 10), a = Array.from({ length: n }, () => ri(5, 95)), s = srt(a), md = med(a);
      return mk({
        en: `Find the median of the data: ${L(a)}.`, bn: `নিচের তথ্যের মধ্যমা (median) কত? ${L(a)}`,
        ans: md, wrong: [a[Math.floor(n / 2)], sum(a) / n, s[Math.floor(n / 2)], s[Math.floor(n / 2) - 1]],
        steps: [`ছোট থেকে বড় সাজাই: ${L(s)}`, `n = ${n} (${n % 2 ? 'বিজোড়' : 'জোড়'})`, n % 2 ? `মধ্যমা = ${(n + 1) / 2}-তম পদ = ${f(md)}` : `মধ্যমা = ${n / 2}-তম ও ${n / 2 + 1}-তম পদের গড় = (${s[n / 2 - 1]} + ${s[n / 2]}) ÷ 2 = ${f(md)}`],
        trick: 'আগে সাজাতে হবে! না সাজিয়ে মাঝের সংখ্যা নেওয়াই সবচেয়ে সাধারণ ভুল।',
      });
    },
  },
  {
    id: 'mode', lvl: 1, bn: 'প্রচুরক (Mode)',
    gen() {
      const M = ri(5, 60), others = [];
      while (others.length < ri(4, 6)) { const v = ri(5, 60); if (v !== M && !others.includes(v)) others.push(v); }
      const a = shuffle([M, M, M, ...others, ...others.slice(0, ri(1, 2))]);
      return mk({
        en: `Find the mode of the data: ${L(a)}.`, bn: `নিচের তথ্যের প্রচুরক (mode) কত? ${L(a)}`,
        ans: M, wrong: [others[0], med(a), Math.max(...a)],
        steps: [`কোন সংখ্যা কতবার আছে গুনি: ${M} আছে 3 বার`, 'বাকি কোনো মান 2 বারের বেশি নেই', `সবচেয়ে বেশিবার আছে ${M}, তাই প্রচুরক = ${M}`],
        trick: 'Mode = যে মান সবচেয়ে বেশি বার আসে। কোনো হিসাব লাগে না, শুধু গোনা।',
      });
    },
  },
  {
    id: 'range', lvl: 1, bn: 'পরিসর (Range)',
    gen() {
      const n = ri(6, 10), a = Array.from({ length: n }, () => ri(3, 99)), mx = Math.max(...a), mn = Math.min(...a);
      if (mx === mn) a[0] = mx + 7;
      const MX = Math.max(...a), MN = Math.min(...a), s = srt(a);
      return mk({
        en: `Find the range of the data: ${L(a)}.`, bn: `নিচের তথ্যের পরিসর (range) কত? ${L(a)}`,
        ans: MX - MN, wrong: [MX, Math.abs(a[a.length - 1] - a[0]), s[n - 2] - s[1], (MX + MN) / 2],
        steps: [`সর্বোচ্চ মান = ${MX}`, `সর্বনিম্ন মান = ${MN}`, `পরিসর = ${MX} − ${MN} = ${MX - MN}`],
        trick: 'পরিসর = বড়টা − ছোটটা; প্রথম আর শেষ সংখ্যা নয়।',
      });
    },
  },
  {
    id: 'emp', lvl: 2, bn: 'Mode = 3 Median − 2 Mean',
    gen() {
      let mean, md, mo;
      do { mean = ri(15, 80); md = mean + ri(-8, 8); mo = 3 * md - 2 * mean; } while (md === mean || mo <= 0);
      const v = ri(0, 2);
      if (v === 0) return mk({
        en: `In a moderately skewed distribution, the mean is ${mean} and the median is ${md}. Find the mode.`,
        bn: `একটি মাঝারি অপ্রতিসম (moderately skewed) বণ্টনে গড় ${mean} এবং মধ্যমা ${md}। প্রচুরক কত?`,
        ans: mo, wrong: [3 * mean - 2 * md, 2 * md - mean, (mean + md) / 2],
        steps: ['Mode = 3 Median − 2 Mean', `= 3 × ${md} − 2 × ${mean}`, `= ${3 * md} − ${2 * mean} = ${mo}`],
        trick: '3 বসে Median-এর সাথে, 2 বসে Mean-এর সাথে — উল্টো করলে ভুল উত্তর অপশনে থাকে।',
      });
      if (v === 1) return mk({
        en: `For a distribution, the mode is ${mo} and the median is ${md}. Using the empirical relation, find the mean.`,
        bn: `একটি বণ্টনে প্রচুরক ${mo} এবং মধ্যমা ${md}। অভিজ্ঞতামূলক সম্পর্ক ব্যবহার করে গড় কত?`,
        ans: mean, wrong: [(3 * md + mo) / 2, (mo + md) / 2, 3 * md - mo],
        steps: ['Mode = 3 Median − 2 Mean → 2 Mean = 3 Median − Mode', `2 Mean = 3 × ${md} − ${mo} = ${3 * md - mo}`, `Mean = ${3 * md - mo} ÷ 2 = ${mean}`],
        trick: 'সূত্রে বসিয়ে যাচাই করো: 3 × Median − 2 × Mean = Mode হচ্ছে কিনা।',
      });
      return mk({
        en: `For a distribution, the mean is ${mean} and the mode is ${mo}. Find the median using the empirical relation.`,
        bn: `একটি বণ্টনে গড় ${mean} এবং প্রচুরক ${mo}। অভিজ্ঞতামূলক সম্পর্ক থেকে মধ্যমা কত?`,
        ans: md, wrong: [(mo + mean) / 2, (2 * mo + mean) / 3, (mo + 2 * mean) / 2],
        steps: ['Mode = 3 Median − 2 Mean → Median = (Mode + 2 Mean) ÷ 3', `= (${mo} + 2 × ${mean}) ÷ 3`, `= ${mo + 2 * mean} ÷ 3 = ${md}`],
        trick: 'মধ্যমা সবসময় গড় আর প্রচুরকের মাঝখানে থাকে, গড়ের দিকে বেশি কাছে।',
      });
    },
  },
  {
    id: 'fmean', lvl: 1, bn: 'পরিসংখ্যা সারণির গড়',
    gen() {
      let xs, fs, Sf, Sfx;
      do {
        const st = pick([1, 2, 5, 10]), x0 = st * ri(1, 6);
        xs = Array.from({ length: 5 }, (_, i) => x0 + i * st);
        fs = xs.map(() => ri(1, 12)); Sf = sum(fs); Sfx = sum(xs.map((x, i) => x * fs[i]));
      } while (!ok2(Sfx / Sf));
      const m = Sfx / Sf;
      return mk({
        en: `Find the mean of the following frequency distribution — x: ${xs.join(', ')}; f: ${fs.join(', ')}.`,
        bn: `নিচের পরিসংখ্যা বিভাজনের গড় কত? x: ${xs.join(', ')}; f: ${fs.join(', ')}`,
        ans: m, wrong: [sum(xs) / 5, Sfx / 5, Sfx / (Sf + 5)],
        steps: [`Σf = ${fs.join(' + ')} = ${Sf}`, `Σfx = ${xs.map((x, i) => `${x}×${fs[i]}`).join(' + ')} = ${Sfx}`, `গড় = Σfx ÷ Σf = ${Sfx} ÷ ${Sf}`, `= ${f(m)}`],
        trick: 'ভাগ করো Σf দিয়ে (মোট পর্যবেক্ষণ), x-এর সংখ্যা (5) দিয়ে নয়।',
      });
    },
  },
  {
    id: 'fmed', lvl: 2, bn: 'পরিসংখ্যা সারণির মধ্যমা',
    gen() {
      const k = ri(5, 6), st = pick([1, 2, 5, 10]), x0 = st * ri(1, 8);
      const xs = Array.from({ length: k }, (_, i) => x0 + i * st), fs = xs.map(() => ri(1, 9)), N = sum(fs);
      const cf = []; fs.reduce((s, v, i) => (cf[i] = s + v), 0);
      const at = (p) => xs[cf.findIndex((c) => c >= p)];
      const odd = N % 2 === 1, md = odd ? at((N + 1) / 2) : (at(N / 2) + at(N / 2 + 1)) / 2;
      const modeX = xs[fs.indexOf(Math.max(...fs))];
      return mk({
        en: `Find the median of the following data — x: ${xs.join(', ')}; f: ${fs.join(', ')}.`,
        bn: `নিচের তথ্যের মধ্যমা কত? x: ${xs.join(', ')}; f: ${fs.join(', ')}`,
        ans: md, wrong: [xs[Math.floor(k / 2)], modeX, at(Math.ceil(N / 2) + 1), at(Math.max(1, Math.floor(N / 2) - 1))],
        steps: [`N = Σf = ${N}`, `ক্রমযোজিত পরিসংখ্যা (cf): ${cf.join(', ')}`, odd ? `N বিজোড় → মধ্যমা = ${(N + 1) / 2}-তম পদ` : `N জোড় → ${N / 2}-তম ও ${N / 2 + 1}-তম পদের গড়`, odd ? `${(N + 1) / 2}-তম পদ যে cf-এ প্রথম ঢোকে তার x = ${f(md)}` : `${N / 2}-তম = ${at(N / 2)}, ${N / 2 + 1}-তম = ${at(N / 2 + 1)} → (${at(N / 2)} + ${at(N / 2 + 1)}) ÷ 2 = ${f(md)}`],
        trick: 'cf-এর সারিতে প্রথম যে সংখ্যা (N+1)/2-এর সমান বা বড়, সেই ঘরের x-ই মধ্যমা।',
      });
    },
  },
  {
    id: 'correct', lvl: 2, bn: 'ভুল পর্যবেক্ষণ সংশোধন',
    gen() {
      const n = pick([10, 20, 25, 50]), m = ri(20, 80);
      let x, y;
      do { x = ri(10, 99); y = ri(10, 99); } while (x === y);
      const nm = m + (x - y) / n;
      return mk({
        en: `The mean of ${n} observations was found to be ${m}. Later it was discovered that an observation ${x} was wrongly taken as ${y}. Find the correct mean.`,
        bn: `${n}টি পর্যবেক্ষণের গড় ${m} পাওয়া গেল। পরে দেখা গেল ${x}-কে ভুল করে ${y} ধরা হয়েছিল। সঠিক গড় কত?`,
        ans: nm, wrong: [m - (x - y) / n, m + (x - y), (n * m + x) / n],
        steps: [`ভুল যোগফল = ${n} × ${m} = ${n * m}`, `সঠিক যোগফল = ${n * m} − ${y} + ${x} = ${n * m - y + x}`, `সঠিক গড় = ${n * m - y + x} ÷ ${n}`, `= ${f(nm)}`],
        trick: `সরাসরি: নতুন গড় = ${m} + (${x} − ${y}) ÷ ${n} = ${f(nm)}।`,
      });
    },
  },
  {
    id: 'trans', lvl: 2, bn: 'সব মান বদলালে গড় ও SD',
    gen() {
      const m = ri(10, 60), s = ri(2, 12), k = ri(2, 5), c = ri(3, 20), op = ri(0, 2), askSD = Math.random() < 0.5;
      const nm = op === 0 ? k * m : op === 1 ? m + c : k * m + c, ns = op === 1 ? s : k * s;
      const enOp = ['multiplied by ' + k, 'increased by ' + c, `multiplied by ${k} and then increased by ${c}`][op];
      const bnOp = [`${k} দিয়ে গুণ করা হলো`, `${c} বাড়ানো হলো`, `${k} দিয়ে গুণ করে তারপর ${c} যোগ করা হলো`][op];
      return mk({
        en: `The mean and standard deviation of a set of observations are ${m} and ${s} respectively. If each observation is ${enOp}, find the new ${askSD ? 'standard deviation' : 'mean'}.`,
        bn: `কিছু পর্যবেক্ষণের গড় ${m} এবং আদর্শ বিচ্যুতি (SD) ${s}। প্রতিটি পর্যবেক্ষণকে ${bnOp}। নতুন ${askSD ? 'আদর্শ বিচ্যুতি' : 'গড়'} কত?`,
        ans: askSD ? ns : nm, wrong: askSD ? [ns + c, s + c, k * k * s, s + k] : [m + c, k * (m + c), k * m + c * 2, m * k + 1],
        steps: askSD
          ? ['সব মানে একই সংখ্যা যোগ/বিয়োগ করলে ছড়ানো (SD) বদলায় না', 'সব মানকে k দিয়ে গুণ করলে SD-ও k গুণ হয়', op === 1 ? `শুধু যোগ হয়েছে, তাই নতুন SD = ${s}` : `নতুন SD = ${k} × ${s} = ${ns}${op === 2 ? ` (+ ${c}-এর কোনো প্রভাব নেই)` : ''}`]
          : ['যে কাজ প্রতিটি মানে হয়, গড়েও ঠিক সেই কাজ হয়', op === 0 ? `নতুন গড় = ${k} × ${m}` : op === 1 ? `নতুন গড় = ${m} + ${c}` : `নতুন গড় = ${k} × ${m} + ${c}`, `= ${nm}`],
        trick: 'গড় সব পরিবর্তন মানে; SD শুধু গুণ/ভাগ মানে, যোগ/বিয়োগ নয়। ভেদাঙ্ক (variance) হয় k² গুণ।',
      });
    },
  },
  {
    id: 'missf', lvl: 3, bn: 'গড় দেওয়া, অজানা পরিসংখ্যা',
    gen() {
      let xs, fs, p, k, m, S, A;
      do {
        const st = pick([1, 2, 5, 10]), x0 = st * ri(1, 6);
        xs = Array.from({ length: 5 }, (_, i) => x0 + i * st);
        fs = xs.map(() => ri(2, 12)); k = ri(0, 4); p = fs[k];
        m = sum(xs.map((x, i) => x * fs[i])) / sum(fs);
        S = sum(fs) - p; A = sum(xs.map((x, i) => x * fs[i])) - p * xs[k];
      } while (!ok2(m) || Math.abs(xs[k] - m) < 0.5);
      const shown = fs.map((v, i) => (i === k ? 'p' : v)).join(', ');
      return mk({
        en: `The mean of the following distribution is ${f(m)}. Find the value of p — x: ${xs.join(', ')}; f: ${shown}.`,
        bn: `নিচের বিভাজনের গড় ${f(m)}। p-এর মান কত? x: ${xs.join(', ')}; f: ${shown}`,
        ans: p, wrong: [p + 1, p - 1, p + 2, Math.round(A / m) - S],
        steps: [`Σf = ${S} + p`, `Σfx = ${f(A)} + ${xs[k]}p`, `গড় = Σfx ÷ Σf → ${f(m)} × (${S} + p) = ${f(A)} + ${xs[k]}p`, `${f(m * S)} + ${f(m)}p = ${f(A)} + ${xs[k]}p`, `${f(Math.abs(m - xs[k]))}p = ${f(Math.abs(A - m * S))} → p = ${p}`],
        trick: `উত্তর অপশন থেকে p বসিয়ে Σfx ÷ Σf = ${f(m)} হচ্ছে কিনা মিলিয়ে নেওয়াও দ্রুত পদ্ধতি।`,
      });
    },
  },
  {
    id: 'md', lvl: 3, bn: 'গড় বিচ্যুতি (Mean deviation)',
    gen() {
      let n, m, a, S;
      do { n = pick([4, 5]); m = ri(10, 60); a = withMean(n, m, 12); S = sum(a.map((x) => Math.abs(x - m))); } while (S === 0);
      const s = srt(a);
      return mk({
        en: `Find the mean deviation about the mean of the data: ${L(a)}.`, bn: `নিচের তথ্যের গড়ের সাপেক্ষে গড় বিচ্যুতি কত? ${L(a)}`,
        ans: S / n, wrong: [S / (n - 1), S, (s[n - 1] - s[0]) / 2],
        steps: [`গড় = ${sum(a)} ÷ ${n} = ${m}`, `বিচ্যুতির পরম মান: ${devLine(a, m)}`, `Σ|x − x̄| = ${S}`, `গড় বিচ্যুতি = ${S} ÷ ${n} = ${f(S / n)}`],
        trick: 'চিহ্নসহ বিচ্যুতি যোগ করলে সবসময় 0 হয় — তাই পরম মান (|…|) নিতে হয়।',
      });
    },
  },
  {
    id: 'var', lvl: 3, bn: 'ভেদাঙ্ক ও আদর্শ বিচ্যুতি',
    gen() {
      let n, d, V, sq = false, tries = 0;
      const wantSD = Math.random() < 0.5;
      do {
        n = pick([4, 5]);
        d = Array.from({ length: n - 1 }, () => ri(-9, 9)); d.push(-sum(d));
        V = sum(d.map((x) => x * x)) / n;
        sq = Number.isInteger(Math.sqrt(V)) && V > 0;
      } while (Math.abs(d[n - 1]) > 9 || V === 0 || (wantSD && !sq && tries++ < 400));
      const m = ri(20, 60), a = shuffle(d.map((x) => m + x)), SS = sum(d.map((x) => x * x)), askSD = wantSD && sq;
      const MD = sum(d.map((x) => Math.abs(x))) / n;
      return mk({
        en: `Find the ${askSD ? 'standard deviation' : 'variance'} of the data: ${L(a)}.`,
        bn: `নিচের তথ্যের ${askSD ? 'আদর্শ বিচ্যুতি (SD)' : 'ভেদাঙ্ক (variance)'} কত? ${L(a)}`,
        ans: askSD ? Math.sqrt(V) : V, wrong: askSD ? [V, Math.sqrt(SS / (n - 1)), MD] : [SS / (n - 1), Math.sqrt(V), MD, SS],
        steps: [`গড় = ${sum(a)} ÷ ${n} = ${m}`, `বিচ্যুতি (x − ${m}): ${a.map((x) => sgn(x - m)).join(', ')}`, `বিচ্যুতির বর্গের যোগফল = ${a.map((x) => (x - m) ** 2).join(' + ')} = ${SS}`, `ভেদাঙ্ক = ${SS} ÷ ${n} = ${f(V)}`, ...(askSD ? [`SD = √${f(V)} = ${f(Math.sqrt(V))}`] : [])],
        trick: 'ভেদাঙ্ক = বিচ্যুতির বর্গের গড়; SD = √ভেদাঙ্ক। দুটো গুলিয়ে ফেলা খুব সাধারণ ভুল।',
      });
    },
  },
  {
    id: 'remove', lvl: 1, bn: 'একটা মান যোগ / বাদ দিলে গড়',
    gen() {
      let n, m, k, x, add;
      do { n = ri(5, 30); m = ri(10, 80); k = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); add = Math.random() < 0.5; x = add ? (n + 1) * (m + k) - n * m : n * m - (n - 1) * (m + k); } while (x <= 0);
      const m2 = m + k, what = pick([['numbers', 'সংখ্যার'], ['students’ marks', 'ছাত্রের নম্বরের'], ['players’ ages', 'খেলোয়াড়ের বয়সের']]);
      return mk({
        en: add ? `The average of ${n} ${what[0]} is ${m}. When one more value is included, the average becomes ${m2}. Find the included value.` : `The average of ${n} ${what[0]} is ${m}. When one value is removed, the average of the rest becomes ${m2}. Find the removed value.`,
        bn: add ? `${n}টি ${what[1]} গড় ${m}। আরও একটি মান যোগ করায় গড় হলো ${m2}। যোগ করা মানটি কত?` : `${n}টি ${what[1]} গড় ${m}। একটি মান বাদ দেওয়ায় বাকিগুলোর গড় হলো ${m2}। বাদ দেওয়া মানটি কত?`,
        ans: x, wrong: [m2 + k * n, Math.abs(k) * n, m + (add ? -k : k) * n, m2],
        steps: [`পুরনো যোগফল = ${n} × ${m} = ${n * m}`, `নতুন যোগফল = ${add ? n + 1 : n - 1} × ${m2} = ${(add ? n + 1 : n - 1) * m2}`, add ? `যোগ করা মান = ${(n + 1) * m2} − ${n * m}` : `বাদ দেওয়া মান = ${n * m} − ${(n - 1) * m2}`, `= ${x}`],
        trick: add ? `দ্রুত: নতুন মান = নতুন গড় + (গড়ের পরিবর্তন) × পুরনো সংখ্যা = ${m2} ${k < 0 ? '−' : '+'} ${Math.abs(k)} × ${n} = ${x}` : `দ্রুত: বাদ দেওয়া মান = পুরনো গড় − (গড়ের পরিবর্তন) × বাকি সংখ্যা = ${m} ${k > 0 ? '−' : '+'} ${Math.abs(k)} × ${n - 1} = ${x}`,
      });
    },
  },
  {
    id: 'cf', lvl: 1, bn: 'ক্রমযোজিত পরিসংখ্যা / ogive পড়া',
    gen() {
      const h = pick([5, 10, 20]), a = h * ri(0, 3), fs = Array.from({ length: 5 }, () => ri(2, 20)), cf = [];
      fs.reduce((s, v, i) => (cf[i] = s + v), 0);
      const up = (i) => a + (i + 1) * h, tbl = cf.map((c, i) => `less than ${up(i)}: ${c}`).join(', '), tblB = cf.map((c, i) => `${up(i)}-এর কম: ${c}`).join(', ');
      if (Math.random() < 0.5) {
        const i = ri(1, 4), lo = a + i * h;
        return mk({
          en: `The less-than cumulative frequency distribution of marks is — ${tbl}. How many students scored marks in the class ${lo}-${lo + h}?`,
          bn: `নম্বরের "less than" ক্রমযোজিত পরিসংখ্যা — ${tblB}। ${lo}-${lo + h} শ্রেণিতে কতজন ছাত্র আছে?`,
          ans: fs[i], wrong: [cf[i], cf[i - 1], i < 4 ? fs[i + 1] : cf[i] + fs[i]],
          steps: [`${lo + h}-এর কম = ${cf[i]}`, `${lo}-এর কম = ${cf[i - 1]}`, `শ্রেণির পরিসংখ্যা = ${cf[i]} − ${cf[i - 1]}`, `= ${fs[i]}`],
          trick: 'cf টেবিল থেকে কোনো শ্রেণির f = ওই শ্রেণির cf − আগের শ্রেণির cf।',
        });
      }
      let i, j; do { i = ri(0, 3); j = ri(1, 4); } while (j <= i);
      const lo = up(i), hi = up(j), ans = cf[j] - cf[i], N = cf[4];
      return mk({
        en: `The less-than cumulative frequency distribution of marks is — ${tbl}. How many students scored at least ${lo} but less than ${hi}?`,
        bn: `নম্বরের "less than" ক্রমযোজিত পরিসংখ্যা — ${tblB}। কতজন ছাত্র ${lo} বা তার বেশি কিন্তু ${hi}-এর কম পেয়েছে?`,
        ans, wrong: [cf[j], N - cf[i], i > 0 ? cf[j] - cf[i - 1] : cf[j] + fs[0], j < 4 ? cf[j + 1] - cf[i] : ans + fs[0]],
        steps: [`${hi}-এর কম = ${cf[j]} জন`, `${lo}-এর কম = ${cf[i]} জন`, `${lo} থেকে ${hi}-এর মধ্যে = ${cf[j]} − ${cf[i]}`, `= ${ans} জন`],
        trick: `"less than" ogive-এ দুই বিন্দুর উচ্চতার পার্থক্যই ওই ব্যবধানের ছাত্রসংখ্যা। মোট N = ${N}।`,
      });
    },
  },
  {
    id: 'gmean', lvl: 2, bn: 'শ্রেণিবদ্ধ তথ্যের গড়',
    gen() {
      let h, a, fs, xs, Sf, Sfx;
      do { h = pick([5, 10, 20]); a = h * ri(0, 4); fs = Array.from({ length: 5 }, () => ri(2, 15)); xs = fs.map((_, i) => a + i * h + h / 2); Sf = sum(fs); Sfx = sum(xs.map((x, i) => x * fs[i])); } while (!ok2(Sfx / Sf));
      const m = Sfx / Sf, cls = fs.map((_, i) => `${a + i * h}-${a + (i + 1) * h}`), A = xs[2], us = [-2, -1, 0, 1, 2], Sfu = sum(us.map((u, i) => u * fs[i]));
      return mk({
        en: `Find the mean of the following grouped data — Class: ${cls.join(', ')}; Frequency: ${fs.join(', ')}.`,
        bn: `নিচের শ্রেণিবদ্ধ তথ্যের গড় কত? শ্রেণি: ${cls.join(', ')}; পরিসংখ্যা: ${fs.join(', ')}`,
        ans: m, wrong: [m - h / 2, m + h / 2, Sfx / 5],
        steps: [`শ্রেণি-মধ্যবিন্দু x = (নিম্নসীমা + ঊর্ধ্বসীমা) ÷ 2: ${xs.map(f).join(', ')}`, `Σf = ${fs.join(' + ')} = ${Sf}`, `Σfx = ${xs.map((x, i) => `${f(x)}×${fs[i]}`).join(' + ')} = ${f(Sfx)}`, `গড় = Σfx ÷ Σf = ${f(Sfx)} ÷ ${Sf}`, `= ${f(m)}`],
        trick: `Step-deviation: A = ${f(A)}, u = (x − A)/${h} = −2…2, Σfu = ${Sfu} → গড় = ${f(A)} + ${h} × ${Sfu}/${Sf} = ${f(m)}।`,
      });
    },
  },
  {
    id: 'combmean', lvl: 2, bn: 'দুই দলের মিলিত গড়',
    gen() {
      const ctx = pick([['Section A', 'Section B', 'students', 'marks', 'ছাত্র', 'নম্বর'], ['Factory A', 'Factory B', 'workers', 'daily wage (₹)', 'শ্রমিক', 'দৈনিক মজুরি (₹)'], ['Group A', 'Group B', 'persons', 'weight (kg)', 'জন', 'ওজন (kg)']]);
      let n1, n2, m1, m2, M;
      do { n1 = ri(10, 60); n2 = ri(10, 60); m1 = ri(20, 90); m2 = ri(20, 90); M = (n1 * m1 + n2 * m2) / (n1 + n2); } while (m1 === m2 || !ok2(M));
      if (Math.random() < 0.55) return mk({
        en: `${ctx[0]} has ${n1} ${ctx[2]} with mean ${ctx[3]} ${m1}, and ${ctx[1]} has ${n2} ${ctx[2]} with mean ${ctx[3]} ${m2}. Find the combined mean.`,
        bn: `${ctx[0]}-তে ${n1} ${ctx[4]}, গড় ${ctx[5]} ${m1}; ${ctx[1]}-তে ${n2} ${ctx[4]}, গড় ${ctx[5]} ${m2}। মিলিত গড় কত?`,
        ans: M, wrong: [(m1 + m2) / 2, (n1 * m2 + n2 * m1) / (n1 + n2), (n1 * m1 + n2 * m2) / 2],
        steps: ['মিলিত গড় = (n₁x̄₁ + n₂x̄₂) ÷ (n₁ + n₂)', `= (${n1} × ${m1} + ${n2} × ${m2}) ÷ (${n1} + ${n2})`, `= (${f(n1 * m1)} + ${f(n2 * m2)}) ÷ ${n1 + n2} = ${f(n1 * m1 + n2 * m2)} ÷ ${n1 + n2}`, `= ${f(M)}`],
        trick: 'দুই গড়ের সাধারণ গড় নয় — যে দলে সংখ্যা বেশি, মিলিত গড় তার গড়ের দিকে ঝোঁকে।',
      });
      return mk({
        en: `The combined mean of two groups is ${f(M)}. The first group has ${n1} ${ctx[2]} with mean ${m1}, and the second group has ${n2} ${ctx[2]}. Find the mean of the second group.`,
        bn: `দুই দলের মিলিত গড় ${f(M)}। প্রথম দলে ${n1} ${ctx[4]}, গড় ${m1}; দ্বিতীয় দলে ${n2} ${ctx[4]}। দ্বিতীয় দলের গড় কত?`,
        ans: m2, wrong: [2 * M - m1, ((n1 + n2) * M - n2 * m1) / n1, M + (M - m1)],
        steps: [`মোট যোগফল = ${n1 + n2} × ${f(M)} = ${f((n1 + n2) * M)}`, `প্রথম দলের যোগফল = ${n1} × ${m1} = ${f(n1 * m1)}`, `দ্বিতীয় দলের যোগফল = ${f((n1 + n2) * M)} − ${f(n1 * m1)} = ${f(n2 * m2)}`, `গড় = ${f(n2 * m2)} ÷ ${n2} = ${m2}`],
        trick: 'গড় থেকে সবসময় আগে যোগফলে যাও (গড় × সংখ্যা), তারপর বিয়োগ করে ভাগ।',
      });
    },
  },
  {
    id: 'cv', lvl: 2, bn: 'ভেদাঙ্ক-গুণাঙ্ক (CV)',
    gen() {
      const v = ri(0, 2);
      if (v === 2) {
        let m1, s1, m2, s2, c1, c2;
        do { m1 = ri(20, 90); s1 = ri(2, 20); m2 = ri(20, 90); s2 = ri(2, 20); c1 = (100 * s1) / m1; c2 = (100 * s2) / m2; } while (Math.abs(c1 - c2) < 1 || (s1 < s2) === (c1 < c2));
        const ans = c1 < c2 ? 'Series A' : 'Series B';
        return mkS({
          en: `Series A has mean ${m1} and SD ${s1}; Series B has mean ${m2} and SD ${s2}. Which series is more consistent?`,
          bn: `Series A-র গড় ${m1}, SD ${s1}; Series B-র গড় ${m2}, SD ${s2}। কোন সিরিজটি বেশি সামঞ্জস্যপূর্ণ (consistent)?`,
          ans, wrong: [ans === 'Series A' ? 'Series B' : 'Series A', 'Both are equally consistent', 'Cannot be determined'],
          steps: [`CV(A) = ${s1} ÷ ${m1} × 100 = ${f(c1)}%`, `CV(B) = ${s2} ÷ ${m2} × 100 = ${f(c2)}%`, 'যার CV কম, সে বেশি consistent', `উত্তর: ${ans}`],
          trick: 'শুধু SD দেখে সিদ্ধান্ত নিলে ভুল হয় — গড় আলাদা হলে CV দিয়ে তুলনা করতে হয়।',
        });
      }
      let m, s, cv;
      do { m = ri(10, 120); s = ri(2, 30); cv = (100 * s) / m; } while (!ok2(cv) || s >= m);
      if (v === 0) return mk({
        en: `The mean and standard deviation of a distribution are ${m} and ${s} respectively. Find the coefficient of variation.`,
        bn: `একটি বণ্টনের গড় ${m} এবং আদর্শ বিচ্যুতি ${s}। ভেদাঙ্ক-গুণাঙ্ক (CV) কত?`,
        ans: cv, unit: '%', wrong: [(100 * m) / s, (100 * s * s) / m, s / m],
        steps: ['CV = (σ ÷ x̄) × 100', `= ${s} ÷ ${m} × 100`, `= ${f(cv)}%`],
        trick: 'CV-তে SD (σ) ব্যবহার হয়, ভেদাঙ্ক (σ²) নয়।',
      });
      return mk({
        en: `The coefficient of variation of a distribution is ${f(cv)}% and its mean is ${m}. Find its standard deviation.`,
        bn: `একটি বণ্টনের CV ${f(cv)}% এবং গড় ${m}। আদর্শ বিচ্যুতি কত?`,
        ans: s, wrong: [(cv * 100) / m, (m * 100) / cv, s * s],
        steps: ['CV = σ ÷ x̄ × 100 → σ = CV × x̄ ÷ 100', `= ${f(cv)} × ${m} ÷ 100`, `= ${s}`],
        trick: `যাচাই: ${s} ÷ ${m} × 100 = ${f(cv)}%।`,
      });
    },
  },
  {
    id: 'quart', lvl: 2, bn: 'চতুর্থক (Quartile) ও QD',
    gen() {
      const n = pick([7, 11, 15]), set = new Set();
      while (set.size < n) set.add(ri(5, 99));
      const a = shuffle([...set]), s = srt(a), p1 = (n + 1) / 4, p3 = (3 * (n + 1)) / 4, q1 = s[p1 - 1], q3 = s[p3 - 1], md = s[(n - 1) / 2];
      const ask = pick(['Q1', 'Q3', 'IQR', 'QD']), val = { Q1: q1, Q3: q3, IQR: q3 - q1, QD: (q3 - q1) / 2 }[ask];
      const nm = { Q1: 'first quartile (Q1)', Q3: 'third quartile (Q3)', IQR: 'interquartile range', QD: 'quartile deviation' }[ask];
      const nb = { Q1: 'প্রথম চতুর্থক (Q1)', Q3: 'তৃতীয় চতুর্থক (Q3)', IQR: 'আন্তঃচতুর্থক পরিসর (IQR)', QD: 'চতুর্থক বিচ্যুতি (QD)' }[ask];
      const wrong = { Q1: [a[p1 - 1], md, s[p1]], Q3: [a[p3 - 1], md, s[p3 - 2]], IQR: [(q3 - q1) / 2, s[n - 1] - s[0], q3 - md], QD: [q3 - q1, (s[n - 1] - s[0]) / 2, (q3 + q1) / 2] }[ask];
      return mk({
        en: `Find the ${nm} of the data: ${L(a)}.`, bn: `নিচের তথ্যের ${nb} কত? ${L(a)}`,
        ans: val, wrong,
        steps: [`সাজাই: ${L(s)} (n = ${n})`, `Q1 = (n + 1)/4 = ${p1}-তম পদ = ${q1}`, `Q3 = 3(n + 1)/4 = ${p3}-তম পদ = ${q3}`, ask === 'Q1' ? `উত্তর: Q1 = ${q1}` : ask === 'Q3' ? `উত্তর: Q3 = ${q3}` : ask === 'IQR' ? `IQR = Q3 − Q1 = ${q3} − ${q1} = ${q3 - q1}` : `QD = (Q3 − Q1) ÷ 2 = (${q3} − ${q1}) ÷ 2 = ${f((q3 - q1) / 2)}`],
        trick: 'মধ্যমা তথ্যকে দুই ভাগ করে, চতুর্থক চার ভাগ। আগে সাজাতে ভুলো না; QD = IQR-এর অর্ধেক।',
      });
    },
  },
  {
    id: 'varform', lvl: 2, bn: 'Σx ও Σx² থেকে ভেদাঙ্ক',
    gen() {
      const n = pick([5, 8, 10, 12, 15, 20, 25]), m = ri(4, 40), v = ri(0, 2), sdQ = v !== 0, sd = ri(2, 12), V = sdQ ? sd * sd : ri(2, 80), Sx = n * m, Sx2 = n * (V + m * m), q = V + m * m;
      if (v === 2) return mk({
        en: `For a set of observations, the mean of x is ${m} and the mean of x² is ${q}. Find the standard deviation.`,
        bn: `কিছু পর্যবেক্ষণে x-এর গড় ${m} এবং x²-এর গড় ${q}। আদর্শ বিচ্যুতি কত?`,
        ans: sd, wrong: [V, Math.sqrt(q), q - m],
        steps: ['σ² = (x²-এর গড়) − (x-এর গড়)²', `= ${q} − ${m}² = ${q} − ${m * m} = ${V}`, `σ = √${V}`, `= ${sd}`],
        trick: 'গড়ের বর্গ বিয়োগ হয় — x²-এর গড় থেকে x-এর গড় সরাসরি বিয়োগ করলে ভুল।',
      });
      return mk({
        en: `For ${n} observations, Σx = ${Sx} and Σx² = ${Sx2}. Find the ${sdQ ? 'standard deviation' : 'variance'}.`,
        bn: `${n}টি পর্যবেক্ষণে Σx = ${Sx} এবং Σx² = ${Sx2}। ${sdQ ? 'আদর্শ বিচ্যুতি' : 'ভেদাঙ্ক'} কত?`,
        ans: sdQ ? sd : V, wrong: sdQ ? [V, Math.sqrt(Sx2 / n), Math.sqrt(Sx2 / n - m)] : [Sx2 / n - m, Sx2 / n, (V * n) / (n - 1)],
        steps: [`গড় x̄ = ${Sx} ÷ ${n} = ${m}`, `Σx²/n = ${Sx2} ÷ ${n} = ${V + m * m}`, `σ² = Σx²/n − x̄² = ${V + m * m} − ${m * m} = ${V}`, ...(sdQ ? [`σ = √${V} = ${sd}`] : [`উত্তর: ${V}`])],
        trick: 'σ² = Σx²/n − (Σx/n)² — "বর্গের গড় − গড়ের বর্গ"।',
      });
    },
  },
  {
    id: 'nat', lvl: 2, bn: 'প্রথম n স্বাভাবিক / জোড় / বিজোড় সংখ্যার ভেদাঙ্ক',
    gen() {
      const kind = pick(['natural', 'natural', 'even', 'odd']);
      let n, V;
      do { n = ri(4, 60); V = kind === 'natural' ? (n * n - 1) / 12 : (n * n - 1) / 3; } while (!ok2(V));
      const sq = Number.isInteger(Math.sqrt(V)), askSD = sq && Math.random() < 0.6;
      const en = { natural: 'first', even: 'first', odd: 'first' }[kind], nm = { natural: 'natural numbers', even: 'even natural numbers', odd: 'odd natural numbers' }[kind], nb = { natural: 'স্বাভাবিক সংখ্যার', even: 'জোড় স্বাভাবিক সংখ্যার', odd: 'বিজোড় স্বাভাবিক সংখ্যার' }[kind];
      const ex = kind === 'natural' ? `1, 2, …, ${n}` : kind === 'even' ? `2, 4, …, ${2 * n}` : `1, 3, …, ${2 * n - 1}`;
      return mk({
        en: `Find the ${askSD ? 'standard deviation' : 'variance'} of the ${en} ${n} ${nm}.`,
        bn: `প্রথম ${n}টি ${nb} ${askSD ? 'আদর্শ বিচ্যুতি' : 'ভেদাঙ্ক'} কত?`,
        ans: askSD ? Math.sqrt(V) : V, wrong: askSD ? [V, Math.sqrt((n * n + 1) / 12), Math.sqrt(V) * 2] : [kind === 'natural' ? (n * n - 1) / 3 : (n * n - 1) / 12, (n * n + 1) / 12, kind === 'natural' ? (n * n - 1) / 6 : (n * n - 1) / 6],
        steps: [`সংখ্যাগুলো: ${ex}`, kind === 'natural' ? 'প্রথম n স্বাভাবিক সংখ্যার ভেদাঙ্ক = (n² − 1) ÷ 12' : `এগুলো 1, 2, …, n-এর 2 গুণ (± ধ্রুবক) → ভেদাঙ্ক = 2² × (n² − 1)/12 = (n² − 1) ÷ 3`, `= (${n}² − 1) ÷ ${kind === 'natural' ? 12 : 3} = ${n * n - 1} ÷ ${kind === 'natural' ? 12 : 3} = ${f(V)}`, ...(askSD ? [`SD = √${f(V)} = ${f(Math.sqrt(V))}`] : [`উত্তর: ${f(V)}`])],
        trick: '1…n: গড় (n + 1)/2, ভেদাঙ্ক (n² − 1)/12। জোড় বা বিজোড় হলে প্রতিটি মান 2 গুণ, তাই ভেদাঙ্ক 4 গুণ = (n² − 1)/3।',
      });
    },
  },
  {
    id: 'gmhm', lvl: 2, bn: 'গুণোত্তর ও বিপরীত গড় (GM, HM)',
    gen() {
      let k, p, q, a, b;
      do { k = ri(1, 6); p = ri(1, 9); q = ri(1, 9); a = k * p * p; b = k * q * q; } while (p === q || a > 300 || b > 300);
      const G = k * p * q, A = (a + b) / 2, Hm = (2 * a * b) / (a + b), v = ri(0, 2);
      if (v === 0) return mk({
        en: `Find the geometric mean of ${a} and ${b}.`, bn: `${a} ও ${b}-এর গুণোত্তর গড় (GM) কত?`,
        ans: G, wrong: [A, Hm, (a * b) / 2],
        steps: ['GM = √(a × b)', `= √(${a} × ${b}) = √${a * b}`, `= ${G}`],
        trick: 'দুটো ধনাত্মক সংখ্যার জন্য AM ≥ GM ≥ HM।',
      });
      if (v === 1 && ok2(Hm)) return mk({
        en: `Find the harmonic mean of ${a} and ${b}.`, bn: `${a} ও ${b}-এর বিপরীত গড় (HM) কত?`,
        ans: Hm, wrong: [A, G, (a + b) / (2 * a * b) * 100],
        steps: ['HM = 2ab ÷ (a + b)', `= 2 × ${a} × ${b} ÷ (${a} + ${b})`, `= ${2 * a * b} ÷ ${a + b}`, `= ${f(Hm)}`],
        trick: 'গড় বেগের প্রশ্নে (একই দূরত্ব দুই বেগে) ঠিক এই HM-ই লাগে।',
      });
      if (!ok2(A) || !ok2(Hm)) return mk({
        en: `Find the geometric mean of ${a} and ${b}.`, bn: `${a} ও ${b}-এর গুণোত্তর গড় (GM) কত?`,
        ans: G, wrong: [A, Hm, (a * b) / 2],
        steps: ['GM = √(a × b)', `= √(${a} × ${b}) = √${a * b}`, `= ${G}`],
        trick: 'দুটো ধনাত্মক সংখ্যার জন্য AM ≥ GM ≥ HM।',
      });
      return mk({
        en: `The arithmetic mean and the geometric mean of two positive numbers are ${f(A)} and ${G} respectively. Find their harmonic mean.`,
        bn: `দুটো ধনাত্মক সংখ্যার সমান্তর গড় (AM) ${f(A)} এবং গুণোত্তর গড় (GM) ${G}। এদের বিপরীত গড় (HM) কত?`,
        ans: Hm, wrong: [(A + G) / 2, A - G, (A * A) / G],
        steps: ['দুটো সংখ্যার জন্য AM × HM = GM²', `HM = GM² ÷ AM = ${G}² ÷ ${f(A)}`, `= ${G * G} ÷ ${f(A)}`, `= ${f(Hm)}`],
        trick: `সংখ্যা দুটো আসলে ${a} ও ${b} — কিন্তু সেগুলো বের না করেই সম্পর্ক থেকে উত্তর।`,
      });
    },
  },
  {
    id: 'gmedian', lvl: 3, bn: 'শ্রেণিবদ্ধ তথ্যের মধ্যমা',
    gen() {
      let h, a, k, fs, N, cf, mc, cfb, fm, md, Lw;
      do {
        h = pick([5, 10, 20]); a = h * ri(0, 4); k = ri(5, 6); fs = Array.from({ length: k }, () => ri(2, 20)); N = sum(fs); cf = [];
        fs.reduce((s, v, i) => (cf[i] = s + v), 0);
        mc = cf.findIndex((c) => c >= N / 2); cfb = mc ? cf[mc - 1] : 0; fm = fs[mc]; Lw = a + mc * h; md = Lw + ((N / 2 - cfb) / fm) * h;
      } while (N % 2 || !ok2(md) || mc === 0);
      const cls = fs.map((_, i) => `${a + i * h}-${a + (i + 1) * h}`);
      return mk({
        en: `Find the median of the following grouped data — Class: ${cls.join(', ')}; Frequency: ${fs.join(', ')}.`,
        bn: `নিচের শ্রেণিবদ্ধ তথ্যের মধ্যমা কত? শ্রেণি: ${cls.join(', ')}; পরিসংখ্যা: ${fs.join(', ')}`,
        ans: md, wrong: [Lw + (N / 2 - cfb) / fm, Lw + h / 2, Lw + ((N / 2 - cf[mc] + fm / 2) / fm) * h, Lw + ((N / 2) / fm) * h],
        steps: [`N = ${N}, N/2 = ${N / 2}; cf: ${cf.join(', ')}`, `N/2 প্রথম যে cf-এ ঢোকে → মধ্যমা শ্রেণি ${cls[mc]} (L = ${Lw}, f = ${fm}, আগের cf = ${cfb}, h = ${h})`, 'Median = L + [(N/2 − cf) ÷ f] × h', `= ${Lw} + [(${N / 2} − ${cfb}) ÷ ${fm}] × ${h}`, `= ${f(md)}`],
        trick: 'সূত্রের cf হলো মধ্যমা শ্রেণির আগের শ্রেণির cf — ওই শ্রেণির নিজের cf নয়। h দিয়ে গুণ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'gmode', lvl: 3, bn: 'শ্রেণিবদ্ধ তথ্যের প্রচুরক',
    gen() {
      let h, a, fs, i, f0, f1, f2, mo, Lw;
      do {
        h = pick([5, 10, 20]); a = h * ri(0, 4); fs = Array.from({ length: 5 }, () => ri(2, 18)); i = ri(1, 3);
        fs[i] = Math.max(...fs.filter((_, j) => j !== i)) + ri(1, 8); f0 = fs[i - 1]; f1 = fs[i]; f2 = fs[i + 1]; Lw = a + i * h;
        mo = Lw + ((f1 - f0) / (2 * f1 - f0 - f2)) * h;
      } while (!ok2(mo));
      const cls = fs.map((_, j) => `${a + j * h}-${a + (j + 1) * h}`);
      return mk({
        en: `Find the mode of the following grouped data — Class: ${cls.join(', ')}; Frequency: ${fs.join(', ')}.`,
        bn: `নিচের শ্রেণিবদ্ধ তথ্যের প্রচুরক কত? শ্রেণি: ${cls.join(', ')}; পরিসংখ্যা: ${fs.join(', ')}`,
        ans: mo, wrong: [Lw + ((f1 - f2) / (2 * f1 - f0 - f2)) * h, Lw + h / 2, Lw + (f1 - f0) / (2 * f1 - f0 - f2), Lw + ((f1 - f0) / (f1 + f0 + f2)) * h],
        steps: [`সর্বোচ্চ f = ${f1} → প্রচুরক শ্রেণি ${cls[i]} (L = ${Lw}, h = ${h})`, `f₁ = ${f1}, আগের f₀ = ${f0}, পরের f₂ = ${f2}`, 'Mode = L + [(f₁ − f₀) ÷ (2f₁ − f₀ − f₂)] × h', `= ${Lw} + [${f1 - f0} ÷ ${2 * f1 - f0 - f2}] × ${h}`, `= ${f(mo)}`],
        trick: 'লবে f₁ − f₀ (আগের শ্রেণি), হরে 2f₁ − f₀ − f₂। f₀ আর f₂ উল্টে গেলে উত্তর অপশনেই ফাঁদ হিসেবে থাকে।',
      });
    },
  },
  {
    id: 'combsd', lvl: 3, bn: 'দুই দলের মিলিত ভেদাঙ্ক / SD',
    gen() {
      let n1, n2, m1, m2, s1, s2, M, V;
      do {
        n1 = ri(5, 60); n2 = ri(5, 60); m1 = ri(20, 80); m2 = ri(20, 80); s1 = ri(2, 12); s2 = ri(2, 12); M = (n1 * m1 + n2 * m2) / (n1 + n2);
        V = Number.isInteger(M) ? (n1 * (s1 * s1 + (m1 - M) ** 2) + n2 * (s2 * s2 + (m2 - M) ** 2)) / (n1 + n2) : -1;
      } while (m1 === m2 || !Number.isInteger(M) || !ok2(V));
      const sq = Number.isInteger(Math.sqrt(V)), askSD = sq && Math.random() < 0.7, d1 = m1 - M, d2 = m2 - M, N = n1 + n2;
      const naive = (n1 * s1 * s1 + n2 * s2 * s2) / N;
      return mk({
        en: `Two groups have the following data — Group 1: n = ${n1}, mean = ${m1}, SD = ${s1}; Group 2: n = ${n2}, mean = ${m2}, SD = ${s2}. Find the ${askSD ? 'standard deviation' : 'variance'} of the combined group.`,
        bn: `দুই দলের তথ্য — দল 1: n = ${n1}, গড় = ${m1}, SD = ${s1}; দল 2: n = ${n2}, গড় = ${m2}, SD = ${s2}। মিলিত দলের ${askSD ? 'আদর্শ বিচ্যুতি' : 'ভেদাঙ্ক'} কত?`,
        ans: askSD ? Math.sqrt(V) : V, wrong: askSD ? [V, Math.sqrt(naive), (n1 * s1 + n2 * s2) / N] : [naive, ((n1 * s1 + n2 * s2) / N) ** 2, V + 1, (s1 * s1 + s2 * s2) / 2],
        steps: [`মিলিত গড় = (${n1} × ${m1} + ${n2} × ${m2}) ÷ ${N} = ${M}`, `d₁ = ${m1} − ${M} = ${sgn(d1)}, d₂ = ${m2} − ${M} = ${sgn(d2)}`, 'σ² = [n₁(σ₁² + d₁²) + n₂(σ₂² + d₂²)] ÷ (n₁ + n₂)', `= [${n1}(${s1 * s1} + ${d1 * d1}) + ${n2}(${s2 * s2} + ${d2 * d2})] ÷ ${N} = ${n1 * (s1 * s1 + d1 * d1) + n2 * (s2 * s2 + d2 * d2)} ÷ ${N} = ${f(V)}`, ...(askSD ? [`σ = √${f(V)} = ${f(Math.sqrt(V))}`] : [`উত্তর: ${f(V)}`])],
        trick: 'শুধু দুই ভেদাঙ্কের ভারযুক্ত গড় নিলে ভুল — দুই গড়ের দূরত্ব (d²) যোগ করতেই হবে।',
      });
    },
  },
  {
    id: 'skew', lvl: 3, bn: 'কার্ল পিয়ারসনের বৈষম্য-গুণাঙ্ক (Skewness)',
    gen() {
      let mean, md, s, sk;
      do { mean = ri(20, 80); md = mean + ri(-6, 6); s = ri(2, 15); sk = (3 * (mean - md)) / s; } while (md === mean || !ok2(sk) || Math.abs(sk) > 3);
      const sg = (v) => (v < 0 ? '−' : '') + f(Math.abs(v)), useMode = Math.random() < 0.4, mo = 3 * md - 2 * mean;
      return mkS({
        en: useMode ? `For a distribution, mean = ${mean}, mode = ${mo} and standard deviation = ${s}. Find Karl Pearson's coefficient of skewness.` : `For a distribution, mean = ${mean}, median = ${md} and standard deviation = ${s}. Find Karl Pearson's coefficient of skewness.`,
        bn: useMode ? `একটি বণ্টনে গড় = ${mean}, প্রচুরক = ${mo}, SD = ${s}। কার্ল পিয়ারসনের বৈষম্য-গুণাঙ্ক কত?` : `একটি বণ্টনে গড় = ${mean}, মধ্যমা = ${md}, SD = ${s}। কার্ল পিয়ারসনের বৈষম্য-গুণাঙ্ক কত?`,
        ans: sg(sk), wrong: [sg(-sk), sg(sk / 3), sg(-sk / 3), sg(sk * 2), sg(sk + 1)],
        steps: useMode ? ['Sk = (Mean − Mode) ÷ σ', `= (${mean} − ${mo}) ÷ ${s}`, `= ${mean - mo} ÷ ${s}`, `= ${sg(sk)}`] : ['Sk = 3(Mean − Median) ÷ σ', `= 3(${mean} − ${md}) ÷ ${s}`, `= ${3 * (mean - md)} ÷ ${s}`, `= ${sg(sk)}`],
        trick: `${sk > 0 ? 'ধনাত্মক: গড় > মধ্যমা > প্রচুরক (ডান দিকে লেজ)' : 'ঋণাত্মক: গড় < মধ্যমা < প্রচুরক (বাঁ দিকে লেজ)'}। মধ্যমা দিয়ে করলে 3 গুণ করতে ভুলো না।`,
      });
    },
  },
  {
    id: 'rcov', lvl: 2, bn: 'Covariance ও SD থেকে সহসম্বন্ধাঙ্ক r',
    gen() {
      const R = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9];
      let r, sx, sy, cov;
      do { r = pick(R) * (Math.random() < 0.3 ? -1 : 1); sx = ri(2, 15); sy = ri(2, 15); cov = r * sx * sy; } while (!ok2(cov) || sx === sy);
      const v = ri(0, 3);
      if (v === 1) return mkS({
        en: `The coefficient of correlation between x and y is ${sgn(r)}, and the standard deviations of x and y are ${sx} and ${sy}. Find Cov(x, y).`,
        bn: `x ও y-এর সহসম্বন্ধাঙ্ক r = ${sgn(r)}, x ও y-এর SD যথাক্রমে ${sx} ও ${sy}। Cov(x, y) কত?`,
        ans: sgn(cov), wrong: [sgn(-cov), sgn(r * sx * sx * sy * sy), sgn(r * (sx + sy)), sgn(cov / 2), sgn(r / (sx * sy))],
        steps: ['r = Cov(x, y) ÷ (σx σy)', 'তাই Cov(x, y) = r × σx × σy', `= ${sgn(r)} × ${sx} × ${sy}`, `= ${sgn(cov)}`],
        trick: 'Cov-এর চিহ্ন আর r-এর চিহ্ন সবসময় একই।',
      });
      if (v === 2) {
        const n = pick([5, 8, 10, 20, 25]), mx = ri(2, 30), my = ri(2, 30), Sxy = n * (cov + mx * my);
        return mkS({
          en: `For ${n} pairs of observations, Σxy = ${f(Sxy)}, x̄ = ${mx}, ȳ = ${my}, σx = ${sx} and σy = ${sy}. Find the coefficient of correlation.`,
          bn: `${n} জোড়া পর্যবেক্ষণে Σxy = ${f(Sxy)}, x̄ = ${mx}, ȳ = ${my}, σx = ${sx}, σy = ${sy}। সহসম্বন্ধাঙ্ক r কত?`,
          ans: sgn(r), wrong: [sgn(-r), sgn(Sxy / n / (sx * sy)), sgn(r / 2), sgn(Math.min(0.99, Math.abs(r) + 0.1) * Math.sign(r)), sgn(cov / (sx * sx * sy * sy) || r + 0.05)],
          steps: ['Cov(x, y) = Σxy/n − x̄ȳ', `= ${f(Sxy)}/${n} − ${mx} × ${my} = ${f(Sxy / n)} − ${mx * my} = ${sgn(cov)}`, `r = Cov ÷ (σx σy) = ${sgn(cov)} ÷ (${sx} × ${sy})`, `= ${sgn(r)}`],
          trick: 'Σxy/n সরাসরি Cov নয় — x̄ȳ বিয়োগ করতে হয়।',
        });
      }
      const useVar = v === 3;
      return mkS({
        en: useVar ? `Cov(x, y) = ${sgn(cov)}, Var(x) = ${sx * sx} and Var(y) = ${sy * sy}. Find the coefficient of correlation between x and y.` : `Cov(x, y) = ${sgn(cov)}, σx = ${sx} and σy = ${sy}. Find the coefficient of correlation between x and y.`,
        bn: useVar ? `Cov(x, y) = ${sgn(cov)}, Var(x) = ${sx * sx}, Var(y) = ${sy * sy}। x ও y-এর সহসম্বন্ধাঙ্ক কত?` : `Cov(x, y) = ${sgn(cov)}, σx = ${sx}, σy = ${sy}। x ও y-এর সহসম্বন্ধাঙ্ক কত?`,
        ans: sgn(r), wrong: [sgn(-r), useVar ? sgn(cov / (sx * sx * sy * sy)) : sgn(cov / (sx + sy)), sgn(cov / (sx * sx + sy * sy)), sgn(r / 2), sgn(Math.min(0.99, Math.abs(r) + 0.1) * Math.sign(r))],
        steps: [useVar ? `σx = √${sx * sx} = ${sx}, σy = √${sy * sy} = ${sy}` : `σx = ${sx}, σy = ${sy}`, 'r = Cov(x, y) ÷ (σx σy)', `= ${sgn(cov)} ÷ (${sx} × ${sy}) = ${sgn(cov)} ÷ ${sx * sy}`, `= ${sgn(r)}`],
        trick: useVar ? 'ভেদাঙ্ক দেওয়া থাকলে আগে বর্গমূল নিয়ে SD করো — ভেদাঙ্ক দিয়ে ভাগ করা সবচেয়ে বড় ফাঁদ।' : 'r সবসময় −1 থেকে +1-এর মধ্যে; বাইরে এলে হিসাবে ভুল।',
      });
    },
  },
  {
    id: 'rcalc', lvl: 3, bn: 'তথ্য থেকে কার্ল পিয়ারসনের r',
    gen() {
      let xs, ys, dx, dy, Sxx, Syy, Sxy, r, mx, my;
      do {
        const st = pick([1, 2]), a = ri(1, 20); mx = a + 2 * st; dx = shuffle([-2, -1, 0, 1, 2].map((v) => v * st)); xs = dx.map((d) => mx + d);
        const e = Array.from({ length: 4 }, () => ri(-6, 6)); e.push(-sum(e)); dy = e; my = ri(8, 40); ys = dy.map((d) => my + d);
        Sxx = sum(dx.map((d) => d * d)); Syy = sum(dy.map((d) => d * d)); Sxy = sum(dx.map((d, i) => d * dy[i]));
        r = Sxy / Math.sqrt(Sxx * Syy);
      } while (Math.abs(dy[4]) > 8 || !Sxy || !Number.isInteger(Math.sqrt(Sxx * Syy)) || !ok2(r) || ys.some((y) => y <= 0));
      return mkS({
        en: `Find Karl Pearson's coefficient of correlation for the data — x: ${xs.join(', ')}; y: ${ys.join(', ')}.`,
        bn: `নিচের তথ্যের কার্ল পিয়ারসনের সহসম্বন্ধাঙ্ক কত? x: ${xs.join(', ')}; y: ${ys.join(', ')}`,
        ans: sgn(r), wrong: [sgn(-r), sgn(Sxy / Sxx), sgn(Sxy / Syy), sgn(Sxy / (Sxx + Syy)), sgn(r / 2), sgn(Math.abs(r) <= 0.5 ? 2 * r : r - 0.1 * Math.sign(r)), sgn(r + 0.05 * Math.sign(r))],
        steps: [`x̄ = ${mx}, ȳ = ${my}`, `dx = x − x̄: ${dx.map(sgn).join(', ')}; dy = y − ȳ: ${dy.map(sgn).join(', ')}`, `Σdx·dy = ${sgn(Sxy)}, Σdx² = ${Sxx}, Σdy² = ${Syy}`, 'r = Σdx·dy ÷ √(Σdx² × Σdy²)', `= ${sgn(Sxy)} ÷ √(${Sxx} × ${Syy}) = ${sgn(Sxy)} ÷ ${Math.sqrt(Sxx * Syy)}`, `= ${sgn(r)}`],
        trick: 'গড় থেকে বিচ্যুতি নিয়ে করলে সংখ্যা ছোট থাকে; হরে √(Σdx² · Σdy²), যোগ নয়।',
      });
    },
  },
  {
    id: 'spear', lvl: 2, bn: 'স্পিয়ারম্যানের ক্রম সহসম্বন্ধ (Rank correlation)',
    gen() {
      if (Math.random() < 0.5) {
        let n, ra, rb, S, rho;
        do { n = pick([4, 5, 5, 6, 7]); ra = shuffle(Array.from({ length: n }, (_, i) => i + 1)); rb = shuffle(Array.from({ length: n }, (_, i) => i + 1)); S = sum(ra.map((v, i) => (v - rb[i]) ** 2)); rho = 1 - (6 * S) / (n * (n * n - 1)); } while (!ok2(rho) || S === 0);
        const d = ra.map((v, i) => v - rb[i]), den = n * (n * n - 1);
        return mkS({
          en: `Two judges ranked ${n} contestants as follows — Judge 1: ${ra.join(', ')}; Judge 2: ${rb.join(', ')}. Find Spearman's rank correlation coefficient.`,
          bn: `দুজন বিচারক ${n} জন প্রতিযোগীকে এভাবে ক্রম দিয়েছেন — বিচারক 1: ${ra.join(', ')}; বিচারক 2: ${rb.join(', ')}। স্পিয়ারম্যানের ক্রম সহসম্বন্ধাঙ্ক কত?`,
          ans: sgn(rho), wrong: [sgn(-rho), sgn((6 * S) / den), sgn(1 - S / den), sgn(1 - (6 * S) / (n * (n * n + 1))), sgn(rho + 0.1)],
          steps: [`d = R₁ − R₂: ${d.map(sgn).join(', ')}`, `Σd² = ${d.map((x) => x * x).join(' + ')} = ${S}`, `ρ = 1 − 6Σd² ÷ n(n² − 1) = 1 − ${6 * S} ÷ ${den}`, `= ${sgn(rho)}`],
          trick: 'হর n(n² − 1); "1 −" অংশটা ভুলে গেলে উল্টো উত্তর আসে।',
        });
      }
      let n, S, rho;
      do { n = ri(5, 12); S = 2 * ri(1, Math.floor((n * (n * n - 1)) / 6)); rho = 1 - (6 * S) / (n * (n * n - 1)); } while (!ok2(rho) || rho === 0);
      const den = n * (n * n - 1), back = Math.random() < 0.35;
      if (back) return mk({
        en: `The coefficient of rank correlation between the marks in two subjects of ${n} students is ${sgn(rho)}. Find the sum of the squares of the differences in ranks (Σd²).`,
        bn: `${n} জন ছাত্রের দুই বিষয়ের নম্বরের ক্রম সহসম্বন্ধাঙ্ক ${sgn(rho)}। ক্রমের পার্থক্যের বর্গের যোগফল (Σd²) কত?`,
        ans: S, wrong: [S / 2, S * 2, ((1 + rho) * den) / 6],
        steps: [`ρ = 1 − 6Σd² ÷ n(n² − 1), n(n² − 1) = ${den}`, `6Σd² ÷ ${den} = 1 − (${sgn(rho)}) = ${f(1 - rho)}`, `Σd² = ${f(1 - rho)} × ${den} ÷ 6`, `= ${S}`],
        trick: 'উল্টো প্রশ্নে 1 − ρ বের করে n(n² − 1)/6 দিয়ে গুণ।',
      });
      return mkS({
        en: `For ${n} pairs of ranks, the sum of the squares of the rank differences is Σd² = ${S}. Find the rank correlation coefficient.`,
        bn: `${n} জোড়া ক্রমের জন্য Σd² = ${S}। ক্রম সহসম্বন্ধাঙ্ক কত?`,
        ans: sgn(rho), wrong: [sgn(-rho), sgn((6 * S) / den), sgn(1 - S / den), sgn(1 - (6 * S) / (n * (n * n + 1))), sgn(1 - (6 * S) / (n * n * (n - 1)))],
        steps: ['ρ = 1 − 6Σd² ÷ n(n² − 1)', `n(n² − 1) = ${n} × ${n * n - 1} = ${den}`, `ρ = 1 − ${6 * S} ÷ ${den}`, `= ${sgn(rho)}`],
        trick: 'ρ-ও −1 থেকে +1-এর মধ্যে থাকে; Σd² বেশি মানে মতের অমিল বেশি।',
      });
    },
  },
  {
    id: 'regco', lvl: 2, bn: 'নির্ভরণ সহগ (bxy, byx) ও r-এর সম্পর্ক',
    gen() {
      const R = [0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9], B = [0.2, 0.25, 0.3, 0.4, 0.45, 0.5, 0.6, 0.64, 0.75, 0.8, 0.9, 1.2, 1.25, 1.5, 1.6, 2, 2.5];
      const v = ri(0, 2), neg = Math.random() < 0.35, s = neg ? -1 : 1;
      if (v === 0) {
        let r, byx, bxy;
        do { r = pick(R); byx = pick(B); bxy = (r * r) / byx; } while (!ok2(bxy) || bxy > 2.5);
        return mkS({
          en: `The two regression coefficients are byx = ${sgn(s * byx)} and bxy = ${sgn(s * bxy)}. Find the coefficient of correlation.`,
          bn: `দুটি নির্ভরণ সহগ byx = ${sgn(s * byx)} এবং bxy = ${sgn(s * bxy)}। সহসম্বন্ধাঙ্ক r কত?`,
          ans: sgn(s * r), wrong: [sgn(-s * r), sgn(s * ((byx + bxy) / 2)), sgn(s * r * r), sgn(s * Math.min(0.99, r + 0.1))],
          steps: ['r² = byx × bxy', `= ${sgn(s * byx)} × ${sgn(s * bxy)} = ${f(r * r)}`, `r = ±√${f(r * r)} = ±${f(r)}`, `দুই সহগ ${neg ? 'ঋণাত্মক' : 'ধনাত্মক'}, তাই r = ${sgn(s * r)}`],
          trick: 'r = দুই নির্ভরণ সহগের গুণোত্তর গড় (GM), চিহ্ন সহগদের মতো; গুণফল 1-এর বেশি হলে সেগুলো নির্ভরণ সহগ হতেই পারে না।',
        });
      }
      if (v === 1) {
        let r, sx, sy, b;
        const xy = Math.random() < 0.5;
        do { r = pick(R); sx = ri(2, 16); sy = ri(2, 16); b = xy ? (r * sx) / sy : (r * sy) / sx; } while (sx === sy || !ok2(b));
        return mkS({
          en: `The coefficient of correlation between x and y is ${sgn(s * r)}, σx = ${sx} and σy = ${sy}. Find the regression coefficient of ${xy ? 'x on y (bxy)' : 'y on x (byx)'}.`,
          bn: `x ও y-এর সহসম্বন্ধাঙ্ক ${sgn(s * r)}, σx = ${sx}, σy = ${sy}। ${xy ? 'y-এর উপর x-এর নির্ভরণ সহগ (bxy)' : 'x-এর উপর y-এর নির্ভরণ সহগ (byx)'} কত?`,
          ans: sgn(s * b), wrong: [sgn((s * r * (xy ? sy : sx)) / (xy ? sx : sy)), sgn(-s * b), sgn(s * r * sx * sy), sgn((s * r * (xy ? sx * sx : sy * sy)) / (xy ? sy * sy : sx * sx))],
          steps: [xy ? 'bxy = r × σx ÷ σy' : 'byx = r × σy ÷ σx', xy ? `= ${sgn(s * r)} × ${sx} ÷ ${sy}` : `= ${sgn(s * r)} × ${sy} ÷ ${sx}`, `= ${sgn(s * r * (xy ? sx : sy))} ÷ ${xy ? sy : sx}`, `= ${sgn(s * b)}`],
          trick: 'byx-এ "y উপরে": σy/σx; bxy-এ σx/σy। সূচকের প্রথম অক্ষরের SD লবে।',
        });
      }
      let r, byx, bxy;
      do { r = pick(R); byx = pick(B); bxy = (r * r) / byx; } while (!ok2(bxy) || bxy > 2.5);
      return mkS({
        en: `If the coefficient of correlation between x and y is ${sgn(s * r)} and the regression coefficient of y on x is ${sgn(s * byx)}, find the regression coefficient of x on y.`,
        bn: `x ও y-এর সহসম্বন্ধাঙ্ক ${sgn(s * r)} এবং byx = ${sgn(s * byx)} হলে bxy কত?`,
        ans: sgn(s * bxy), wrong: [sgn(s * (r / byx)), sgn(-s * bxy), sgn(s * r * byx), sgn(s * byx)],
        steps: ['r² = byx × bxy', `bxy = r² ÷ byx = ${f(r * r)} ÷ ${sgn(s * byx)}`, `= ${sgn(s * bxy)}`, `চিহ্ন r-এর মতো ${neg ? 'ঋণাত্মক' : 'ধনাত্মক'} ✓`],
        trick: 'r দিয়ে নয়, r² দিয়ে ভাগ — bxy = r²/byx।',
      });
    },
  },
  {
    id: 'regline', lvl: 3, bn: 'দুই নির্ভরণ রেখা থেকে গড় ও r',
    gen() {
      // [p, q] = byx as p/q, [u, w] = bxy as u/w
      const P = [[1, 2, 1, 2], [1, 4, 1, 1], [3, 2, 1, 6], [2, 3, 3, 8], [1, 3, 3, 4], [3, 4, 1, 3], [3, 5, 3, 5], [9, 10, 2, 5], [2, 5, 9, 10], [4, 5, 9, 20], [4, 5, 4, 5], [8, 5, 2, 5], [2, 5, 2, 5], [4, 5, 1, 5], [1, 5, 4, 5], [3, 4, 3, 4], [9, 8, 1, 2], [1, 2, 9, 8]];
      const [p, q, u, w] = pick(P), neg = Math.random() < 0.4, s = neg ? -1 : 1, mx = ri(1, 30), my = ri(1, 30);
      const r2 = (p * u) / (q * w), r = Math.sqrt(r2);
      // y on x: q·y = q·ȳ + s·p(x − x̄) → (−s·p)x + q·y = q·ȳ − s·p·x̄
      const norm = (a, b, c) => (a < 0 ? [-a, -b, -c] : [a, b, c]);
      const line = ([a, b, c]) => `${a === 1 ? '' : a}x ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${sgn(c)}`;
      const Ly = norm(-s * p, q, q * my - s * p * mx), Lx = norm(w, -s * u, w * mx - s * u * my);
      const swap = Math.random() < 0.5, A = swap ? Lx : Ly, Bl = swap ? Ly : Lx, askM = Math.random() < 0.5;
      const lead = `The two lines of regression are ${line(A)} and ${line(Bl)}.`, leadB = `দুটি নির্ভরণ রেখা ${line(A)} এবং ${line(Bl)}।`;
      const solve = `দুই সমীকরণ একসাথে সমাধান → x̄ = ${mx}, ȳ = ${my} (দুই রেখাই (x̄, ȳ) দিয়ে যায়)`;
      const ans = askM ? `x̄ = ${mx}, ȳ = ${my}` : sgn(s * r);
      return mkS({
        en: `${lead} ${askM ? 'Find the mean values of x and y.' : 'Find the coefficient of correlation between x and y.'}`,
        bn: `${leadB} ${askM ? 'x ও y-এর গড় কত?' : 'x ও y-এর সহসম্বন্ধাঙ্ক কত?'}`,
        ans, wrong: askM ? [`x̄ = ${my}, ȳ = ${mx}`, `x̄ = ${mx + 1}, ȳ = ${my}`, `x̄ = ${mx}, ȳ = ${my + 2}`, `x̄ = ${mx + 2}, ȳ = ${my - 1}`] : [sgn(-s * r), sgn(s * r2), sgn(s * Math.min(0.99, r + 0.1)), sgn(s * Math.max(0.05, r - 0.1)), sgn((s * (p / q + u / w)) / 2)],
        steps: askM ? [solve, `যাচাই: ${line(A)}-এ বসালে ${sgn(A[0] * mx + A[1] * my)} = ${sgn(A[2])} ✓`, `উত্তর: ${ans}`] : [`${line(Ly)} কে y on x ধরে: byx = ${neg ? '−' : ''}${q === 1 ? p : `${p}/${q}`}`, `${line(Lx)} কে x on y ধরে: bxy = ${neg ? '−' : ''}${w === 1 ? u : `${u}/${w}`}`, `r² = byx × bxy = ${f(r2)} (≤ 1 ✓; উল্টো ধরলে ${f(1 / r2)} > 1)`, `r = ${neg ? '−' : '+'}√${f(r2)} = ${sgn(s * r)} (সহগ ${neg ? 'ঋণাত্মক' : 'ধনাত্মক'})`],
        trick: askM ? 'গড় বের করতে কোন রেখা কোনটা জানার দরকার নেই — দুই রেখার ছেদবিন্দুই (x̄, ȳ)।' : 'আগে একটা রেখাকে y on x ধরো; byx × bxy > 1 হলে অনুমান উল্টো।',
      });
    },
  },
  {
    id: 'idxagg', lvl: 2, bn: 'সূচক সংখ্যা: Laspeyres, Paasche, Marshall–Edgeworth, সরল সমষ্টি',
    gen() {
      const IT = [['Rice', 'চাল'], ['Wheat', 'গম'], ['Sugar', 'চিনি'], ['Pulses', 'ডাল'], ['Oil', 'তেল'], ['Milk', 'দুধ']];
      const M = pick([['L', "Laspeyres' price index", 'লাসপেয়ার্স'], ['P', "Paasche's price index", 'পাশে'], ['ME', 'Marshall–Edgeworth price index', 'মার্শাল–এজওয়ার্থ'], ['S', 'simple aggregative price index', 'সরল সমষ্টিগত']]);
      let p0, q0, p1, q1, A, Bv, I;
      do {
        p0 = [ri(2, 12), ri(2, 12), ri(2, 12)]; p1 = p0.map((p) => p + ri(0, 6)); q0 = [ri(2, 10), ri(2, 10), ri(2, 10)]; q1 = [ri(2, 10), ri(2, 10), ri(2, 10)];
        const dot = (a, b) => sum(a.map((x, i) => x * b[i])), qq = q0.map((x, i) => x + q1[i]);
        [A, Bv] = M[0] === 'L' ? [dot(p1, q0), dot(p0, q0)] : M[0] === 'P' ? [dot(p1, q1), dot(p0, q1)] : M[0] === 'ME' ? [dot(p1, qq), dot(p0, qq)] : [sum(p1), sum(p0)];
        I = (A / Bv) * 100;
      } while (!ok2(I) || I === 100);
      const it = shuffle(IT).slice(0, 3), tbl = it.map((x, i) => `${x[0]} (p₀ = ${p0[i]}, q₀ = ${q0[i]}, p₁ = ${p1[i]}, q₁ = ${q1[i]})`).join('; '), tblB = it.map((x, i) => `${x[1]} (p₀ = ${p0[i]}, q₀ = ${q0[i]}, p₁ = ${p1[i]}, q₁ = ${q1[i]})`).join('; ');
      const dot = (a, b) => sum(a.map((x, i) => x * b[i])), L = (dot(p1, q0) / dot(p0, q0)) * 100, Pz = (dot(p1, q1) / dot(p0, q1)) * 100, Sm = (sum(p1) / sum(p0)) * 100;
      const fm = { L: 'L = Σp₁q₀ ÷ Σp₀q₀ × 100', P: 'P = Σp₁q₁ ÷ Σp₀q₁ × 100', ME: 'ME = Σp₁(q₀ + q₁) ÷ Σp₀(q₀ + q₁) × 100', S: 'Simple aggregative = Σp₁ ÷ Σp₀ × 100' }[M[0]];
      return mk({
        en: `Compute the ${M[1]} from the following data (p = price, q = quantity; 0 = base year, 1 = current year): ${tbl}.`,
        bn: `নিচের তথ্য থেকে ${M[2]} মূল্য সূচক বের করো (p = দাম, q = পরিমাণ; 0 = ভিত্তি বছর, 1 = চলতি বছর): ${tblB}।`,
        ans: I, wrong: [L, Pz, Sm, (Bv / A) * 100, I + 5],
        steps: [fm, `লব = ${f(A)}`, `হর = ${f(Bv)}`, `সূচক = ${f(A)} ÷ ${f(Bv)} × 100`, `= ${f(I)}`],
        trick: 'Laspeyres-এ ভিত্তি বছরের পরিমাণ (q₀), Paasche-এ চলতি বছরের (q₁) — লব ও হরে একই q থাকে, বদলায় শুধু p।',
      });
    },
  },
  {
    id: 'fisher', lvl: 2, bn: 'Fisher-এর আদর্শ সূচক ও Bowley সূচক',
    gen() {
      let a, b, c, L, P, F;
      do { a = ri(2, 9); b = ri(2, 9); c = ri(1, 12); L = c * a * a; P = c * b * b; F = c * a * b; } while (a === b || L < 60 || P < 60 || L > 400 || P > 400);
      const v = ri(0, 2);
      if (v === 0) return mk({
        en: `If Laspeyres' price index is ${L} and Paasche's price index is ${P}, find Fisher's ideal price index.`,
        bn: `লাসপেয়ার্স মূল্য সূচক ${L} এবং পাশে মূল্য সূচক ${P} হলে ফিশারের আদর্শ মূল্য সূচক কত?`,
        ans: F, wrong: [(L + P) / 2, (2 * L * P) / (L + P), Math.abs(L - P)],
        steps: ['Fisher = √(L × P)', `= √(${L} × ${P})`, `= √${L * P}`, `= ${F}`],
        trick: 'Fisher = L ও P-এর GM; Bowley (Dorbish–Bowley) = AM; GM সবসময় AM-এর চেয়ে ছোট বা সমান।',
      });
      if (v === 1) return mk({
        en: `If Laspeyres' and Paasche's price indices are ${L} and ${P} respectively, find the Dorbish–Bowley price index.`,
        bn: `লাসপেয়ার্স ও পাশে মূল্য সূচক যথাক্রমে ${L} ও ${P} হলে ডরবিশ–বাউলি মূল্য সূচক কত?`,
        ans: (L + P) / 2, wrong: [F, (2 * L * P) / (L + P), L + P],
        steps: ['Dorbish–Bowley = (L + P) ÷ 2', `= (${L} + ${P}) ÷ 2`, `= ${L + P} ÷ 2`, `= ${f((L + P) / 2)}`],
        trick: 'Bowley = সমান্তর গড় (AM); Fisher = গুণোত্তর গড় (GM)।',
      });
      return mk({
        en: `Fisher's ideal price index is ${F} and Laspeyres' price index is ${L}. Find Paasche's price index.`,
        bn: `ফিশারের আদর্শ মূল্য সূচক ${F} এবং লাসপেয়ার্স সূচক ${L}। পাশে সূচক কত?`,
        ans: P, wrong: [2 * F - L, L, (F * 100) / L, P + 10],
        steps: ['F² = L × P', `P = F² ÷ L = ${F}² ÷ ${L}`, `= ${F * F} ÷ ${L}`, `= ${P}`],
        trick: 'Fisher থেকে উল্টো: P = F²/L — 2F − L (AM ধরে) করলে ভুল।',
      });
    },
  },
  {
    id: 'cpi', lvl: 2, bn: 'জীবনযাত্রার ব্যয় সূচক, প্রকৃত মজুরি ও ভিত্তি পরিবর্তন',
    gen() {
      const v = ri(0, 2);
      if (v === 0) {
        const G = [['Food', 'খাদ্য'], ['Clothing', 'পোশাক'], ['Rent', 'বাড়িভাড়া'], ['Fuel', 'জ্বালানি'], ['Miscellaneous', 'অন্যান্য']];
        let I, W, C;
        do { I = G.map(() => ri(10, 40) * 5); W = G.map(() => ri(1, 8) * 5); C = sum(I.map((x, i) => x * W[i])) / sum(W); } while (!ok2(C));
        const simple = sum(I) / 5;
        return mk({
          en: `Find the cost of living index from the group indices and weights — ${G.map((g, i) => `${g[0]}: index ${I[i]}, weight ${W[i]}`).join('; ')}.`,
          bn: `দলগত সূচক ও ভার থেকে জীবনযাত্রার ব্যয় সূচক বের করো — ${G.map((g, i) => `${g[1]}: সূচক ${I[i]}, ভার ${W[i]}`).join('; ')}।`,
          ans: C, wrong: [simple, C + 5, sum(I.map((x, i) => x * W[i])) / 100],
          steps: ['CLI = ΣIW ÷ ΣW (family budget method)', `ΣIW = ${I.map((x, i) => `${x} × ${W[i]}`).join(' + ')} = ${sum(I.map((x, i) => x * W[i]))}`, `ΣW = ${sum(W)}`, `CLI = ${sum(I.map((x, i) => x * W[i]))} ÷ ${sum(W)} = ${f(C)}`],
          trick: 'ভারযুক্ত গড় নাও; সূচকগুলোর সাধারণ গড় (ভার ছাড়া) ফাঁদ।',
        });
      }
      if (v === 1) {
        let cpi, R, M;
        do { cpi = ri(11, 40) * 10; R = ri(10, 60) * 100; M = (R * cpi) / 100; } while (!ok2(M));
        const askR = Math.random() < 0.6;
        return mk({
          en: askR ? `The monthly money wage of a worker is ₹${f(M)} and the consumer price index is ${cpi} (base = 100). Find the real wage.` : `A worker's real wage is ₹${f(R)} and the consumer price index is ${cpi}. Find the money wage.`,
          bn: askR ? `এক শ্রমিকের মাসিক আর্থিক মজুরি ₹${f(M)} এবং ভোক্তা মূল্য সূচক ${cpi} (ভিত্তি = 100)। প্রকৃত মজুরি কত?` : `এক শ্রমিকের প্রকৃত মজুরি ₹${f(R)} এবং ভোক্তা মূল্য সূচক ${cpi}। আর্থিক মজুরি কত?`,
          ans: askR ? R : M, pre: '₹', wrong: askR ? [(M * cpi) / 100, M - cpi, (M * 100) / (cpi + 100)] : [(R * 100) / cpi, R + cpi, (R * (cpi - 100)) / 100],
          steps: askR ? ['Real wage = Money wage ÷ CPI × 100', `= ${f(M)} ÷ ${cpi} × 100`, `= ${f(M * 100)} ÷ ${cpi}`, `= ₹${f(R)}`] : ['Money wage = Real wage × CPI ÷ 100', `= ${f(R)} × ${cpi} ÷ 100`, `= ${f(R * cpi)} ÷ 100`, `= ₹${f(M)}`],
          trick: 'দাম বাড়লে (CPI > 100) প্রকৃত মজুরি আর্থিক মজুরির চেয়ে কম।',
        });
      }
      let ys, ix, k, j, nw;
      do { const y0 = ri(2010, 2018); ys = Array.from({ length: 5 }, (_, i) => y0 + i); ix = [100, ...Array.from({ length: 4 }, () => ri(21, 60) * 5)]; k = ri(1, 4); j = ri(0, 4); nw = (ix[j] / ix[k]) * 100; } while (j === k || !ok2(nw));
      return mk({
        en: `The price index numbers with base ${ys[0]} = 100 are — ${ys.map((y, i) => `${y}: ${ix[i]}`).join(', ')}. Shifting the base to ${ys[k]} = 100, find the index number for ${ys[j]}.`,
        bn: `${ys[0]} = 100 ভিত্তিতে মূল্য সূচক — ${ys.map((y, i) => `${y}: ${ix[i]}`).join(', ')}। ভিত্তি ${ys[k]} = 100 করলে ${ys[j]}-এর সূচক কত?`,
        ans: nw, wrong: [ix[j] - ix[k] + 100, (ix[k] / ix[j]) * 100, ix[j]],
        steps: ['নতুন সূচক = পুরনো সূচক ÷ নতুন ভিত্তি বছরের পুরনো সূচক × 100', `= ${ix[j]} ÷ ${ix[k]} × 100`, `= ${ix[j] * 100} ÷ ${ix[k]}`, `= ${f(nw)}`],
        trick: 'ভিত্তি বদলাতে ভাগ করো, বিয়োগ নয়; নতুন ভিত্তি বছরের সূচক তখন ঠিক 100 হয়।',
      });
    },
  },
];

const lessons = [
  {
    t: 'গড় (Arithmetic Mean)', lvl: 1, drill: ['mean', 'fmean', 'correct', 'remove'],
    points: [
      'গড় = সব মানের যোগফল ÷ মানের সংখ্যা।',
      'পরিসংখ্যা সারণিতে: প্রতিটি x-কে তার f দিয়ে গুণ করে যোগ (Σfx), তারপর Σf দিয়ে ভাগ।',
      'গড় থেকে সব বিচ্যুতির যোগফল সবসময় 0।',
      'একটা মান ভুল লেখা হলে: সঠিক যোগফল = ভুল যোগফল − ভুল মান + সঠিক মান।',
      'মান যোগ/বাদ: আগে যোগফলে যাও (গড় × সংখ্যা), তারপর পার্থক্য নাও।',
    ],
    formula: ['x̄ = Σx ÷ n', 'x̄ = Σfx ÷ Σf', 'Σ(x − x̄) = 0', 'Correct mean = x̄ + (correct − wrong) ÷ n'],
    exs: [
      { q: 'x: 10, 20, 30; f: 2, 3, 5 — গড় কত?', steps: ['Σf = 2 + 3 + 5 = 10', 'Σfx = 20 + 60 + 150 = 230', 'গড় = 230 ÷ 10 = 23'] },
      { q: '10টি সংখ্যার গড় 25। একটি সংখ্যা বাদ দিলে গড় 24। বাদ দেওয়া সংখ্যা?', steps: ['আগের যোগফল = 10 × 25 = 250', 'পরের যোগফল = 9 × 24 = 216', 'বাদ দেওয়া সংখ্যা = 250 − 216 = 34'] },
    ],
  },
  {
    t: 'মধ্যমা ও প্রচুরক (অশ্রেণিবদ্ধ তথ্য)', lvl: 1, drill: ['median', 'mode', 'fmed'],
    points: [
      'মধ্যমা = মানগুলো ছোট থেকে বড় সাজালে ঠিক মাঝের মান। আগে সাজাতেই হবে।',
      'n বিজোড় হলে (n + 1)/2-তম পদ; n জোড় হলে n/2-তম ও (n/2 + 1)-তম পদের গড়।',
      'প্রচুরক (Mode) = যে মান সবচেয়ে বেশি বার আসে; একাধিকও হতে পারে, না-ও থাকতে পারে।',
      'পরিসংখ্যা সারণিতে মধ্যমা: cf বানিয়ে যে x-এর cf প্রথম (N + 1)/2 ছোঁয়, সেটাই।',
    ],
    formula: ['Median (n odd) = ((n + 1)/2)th term', 'Median (n even) = [(n/2)th + (n/2 + 1)th term] ÷ 2', 'Mode = most frequent value'],
    exs: [
      { q: '7, 3, 9, 4, 12, 8 — মধ্যমা?', steps: ['সাজাই: 3, 4, 7, 8, 9, 12', 'n = 6, 3য় ও 4র্থ পদ: 7 ও 8', 'মধ্যমা = (7 + 8) ÷ 2 = 7.5'] },
      { q: '2, 3, 3, 5, 7, 3, 5 — প্রচুরক ও মধ্যমা?', steps: ['3 আছে 3 বার, 5 আছে 2 বার → প্রচুরক 3', 'সাজাই: 2, 3, 3, 3, 5, 5, 7 → 4র্থ পদ', 'মধ্যমা = 3'] },
    ],
  },
  {
    t: 'ক্রমযোজিত পরিসংখ্যা, ogive ও histogram', lvl: 1, drill: ['cf'],
    points: [
      'ক্রমযোজিত পরিসংখ্যা (cf): প্রতিটি শ্রেণি পর্যন্ত মোট কতজন। "less than" cf বাড়তে থাকে, শেষেরটা N।',
      'কোনো শ্রেণির f = ওই শ্রেণির cf − আগের শ্রেণির cf।',
      'Less-than ogive: ঊর্ধ্বসীমা বনাম cf; more-than ogive: নিম্নসীমা বনাম cf।',
      'দুই ogive যেখানে ছেদ করে, তার x-স্থানাঙ্ক = মধ্যমা।',
      'Histogram-এ সবচেয়ে উঁচু আয়তক্ষেত্রটি প্রচুরক শ্রেণি (modal class)।',
    ],
    formula: ['f (class) = cf (class) − cf (previous class)', 'Ogives intersect at x = Median'],
    exs: [
      { q: 'Less than: 10 → 5, 20 → 12, 30 → 20, 40 → 25। 20-30 শ্রেণিতে কতজন?', steps: ['30-এর কম = 20', '20-এর কম = 12', '20-30-এ = 20 − 12 = 8 জন'] },
      { q: 'একই তথ্যে কতজন 10 বা বেশি কিন্তু 40-এর কম পেয়েছে?', steps: ['40-এর কম = 25', '10-এর কম = 5', 'উত্তর = 25 − 5 = 20 জন'] },
    ],
  },
  {
    t: 'শ্রেণিবদ্ধ তথ্যের গড় — তিন পদ্ধতি', lvl: 2, drill: ['gmean', 'missf'],
    points: [
      'প্রতিটি শ্রেণির মধ্যবিন্দু x = (নিম্নসীমা + ঊর্ধ্বসীমা) ÷ 2 ধরে হিসাব হয়।',
      'প্রত্যক্ষ পদ্ধতি (Direct): x̄ = Σfx ÷ Σf।',
      'কল্পিত গড় (Assumed mean): d = x − A নিয়ে x̄ = A + Σfd ÷ Σf।',
      'ধাপ-বিচ্যুতি (Step-deviation): u = (x − A)/h নিয়ে x̄ = A + h × Σfu ÷ Σf — সংখ্যা সবচেয়ে ছোট থাকে।',
    ],
    formula: ['x̄ = Σfx ÷ Σf', 'x̄ = A + Σfd ÷ Σf', 'x̄ = A + h × Σfu ÷ Σf  (u = (x − A)/h)'],
    exs: [
      { q: 'শ্রেণি 0-10, 10-20, 20-30, 30-40, 40-50; f: 5, 8, 15, 12, 10 — প্রত্যক্ষ পদ্ধতিতে গড়।', steps: ['x: 5, 15, 25, 35, 45; Σf = 50', 'Σfx = 25 + 120 + 375 + 420 + 450 = 1390', 'গড় = 1390 ÷ 50 = 27.8'] },
      { q: 'একই তথ্য কল্পিত গড় A = 25 নিয়ে।', steps: ['d: −20, −10, 0, 10, 20', 'Σfd = −100 − 80 + 0 + 120 + 200 = 140', 'গড় = 25 + 140 ÷ 50 = 27.8'] },
      { q: 'একই তথ্য ধাপ-বিচ্যুতিতে (A = 25, h = 10)।', steps: ['u: −2, −1, 0, 1, 2', 'Σfu = −10 − 8 + 0 + 12 + 20 = 14', 'গড় = 25 + 10 × 14 ÷ 50 = 27.8'] },
    ],
  },
  {
    t: 'শ্রেণিবদ্ধ তথ্যের মধ্যমা ও প্রচুরক', lvl: 2, drill: ['gmedian', 'gmode', 'emp'],
    points: [
      'মধ্যমা শ্রেণি: যে শ্রেণির cf প্রথম N/2-এর সমান বা বড়।',
      'সূত্রে cf = মধ্যমা শ্রেণির আগের শ্রেণির cf; f = মধ্যমা শ্রেণির f; h = শ্রেণি-ব্যবধান।',
      'প্রচুরক শ্রেণি: সবচেয়ে বেশি f-এর শ্রেণি; f₀ আগের, f₂ পরের শ্রেণির f।',
      'মাঝারি অপ্রতিসম বণ্টনে কার্ল পিয়ারসনের সম্পর্ক: Mode ≈ 3 Median − 2 Mean।',
      'প্রতিসম (symmetric) বণ্টনে গড় = মধ্যমা = প্রচুরক।',
    ],
    formula: ['Median = L + [(N/2 − cf) ÷ f] × h', 'Mode = L + [(f₁ − f₀) ÷ (2f₁ − f₀ − f₂)] × h', 'Mode = 3 Median − 2 Mean', 'Mean − Mode = 3 (Mean − Median)'],
    exs: [
      { q: 'আগের তথ্যে (f: 5, 8, 15, 12, 10) মধ্যমা।', steps: ['N = 50, N/2 = 25; cf: 5, 13, 28, 40, 50 → মধ্যমা শ্রেণি 20-30', 'L = 20, cf = 13, f = 15, h = 10', 'Median = 20 + (25 − 13)/15 × 10 = 20 + 8 = 28'] },
      { q: 'একই তথ্যে প্রচুরক।', steps: ['প্রচুরক শ্রেণি 20-30: f₁ = 15, f₀ = 8, f₂ = 12', 'Mode = 20 + (15 − 8)/(30 − 8 − 12) × 10', '= 20 + 7 = 27'] },
      { q: 'গড় 40, মধ্যমা 38 হলে প্রচুরক (অভিজ্ঞতামূলক সম্পর্ক)?', steps: ['Mode = 3 × 38 − 2 × 40', '= 114 − 80', '= 34'] },
    ],
  },
  {
    t: 'মিলিত গড় ও ভারযুক্ত গড়', lvl: 2, drill: ['combmean', 'gmhm'],
    points: [
      'দুই দলের মিলিত গড় = মোট যোগফল ÷ মোট সংখ্যা — দুই গড়ের সাধারণ গড় নয়।',
      'মিলিত গড় সবসময় দুই গড়ের মাঝে থাকে, বড় দলের গড়ের কাছে।',
      'ভারযুক্ত গড় (weighted mean): প্রতিটি মানকে তার ভার (w) দিয়ে গুণ করে Σw দিয়ে ভাগ।',
      'একটা দলের গড় অজানা হলে: মোট যোগফল − জানা দলের যোগফল, তারপর ভাগ।',
      'গুণোত্তর গড় GM = (x₁x₂…xₙ)^(1/n), বিপরীত গড় HM = n ÷ Σ(1/x); সবসময় AM ≥ GM ≥ HM, আর দুই সংখ্যার জন্য GM² = AM × HM।',
    ],
    formula: ['x̄₁₂ = (n₁x̄₁ + n₂x̄₂) ÷ (n₁ + n₂)', 'x̄w = Σwx ÷ Σw', 'GM = √(ab), HM = 2ab ÷ (a + b)', 'AM ≥ GM ≥ HM; GM² = AM × HM (two numbers)'],
    exs: [
      { q: '30 জনের গড় 60, অন্য 20 জনের গড় 70। মিলিত গড়?', steps: ['মোট = 30 × 60 + 20 × 70 = 1800 + 1400 = 3200', 'মোট জন = 50', 'মিলিত গড় = 3200 ÷ 50 = 64'] },
      { q: 'নম্বর 80, 70, 60-এর ভার 2, 3, 5। ভারযুক্ত গড়?', steps: ['Σwx = 160 + 210 + 300 = 670', 'Σw = 10', 'গড় = 67'] },
    ],
  },
  {
    t: 'বিস্তার: পরিসর, চতুর্থক ও গড় বিচ্যুতি', lvl: 2, drill: ['range', 'quart', 'md'],
    points: [
      'পরিসর (Range) = সর্বোচ্চ − সর্বনিম্ন। সবচেয়ে সহজ কিন্তু শুধু দুই প্রান্তের উপর নির্ভর করে।',
      'চতুর্থক: সাজানো তথ্যে Q1 = (n + 1)/4-তম, Q2 = মধ্যমা, Q3 = 3(n + 1)/4-তম পদ।',
      'আন্তঃচতুর্থক পরিসর IQR = Q3 − Q1; চতুর্থক বিচ্যুতি QD = (Q3 − Q1)/2।',
      'গড় বিচ্যুতি (MD) = গড় থেকে দূরত্বের (পরম মান) গড়; চিহ্নসহ যোগফল সবসময় 0 বলে পরম মান নিতে হয়।',
    ],
    formula: ['Range = L − S', 'Q1 = ((n + 1)/4)th term, Q3 = (3(n + 1)/4)th term', 'QD = (Q3 − Q1) ÷ 2', 'MD = Σ|x − x̄| ÷ n'],
    exs: [
      { q: '3, 5, 7, 8, 10, 12, 15, 18, 20, 22, 25 — IQR ও QD?', steps: ['n = 11 → Q1 = 3য় পদ = 7, Q3 = 9ম পদ = 20', 'IQR = 20 − 7 = 13', 'QD = 13 ÷ 2 = 6.5'] },
      { q: '2, 4, 6, 8, 10 — গড় বিচ্যুতি?', steps: ['গড় = 30 ÷ 5 = 6', '|বিচ্যুতি|: 4, 2, 0, 2, 4 → যোগ 12', 'MD = 12 ÷ 5 = 2.4'] },
    ],
  },
  {
    t: 'ভেদাঙ্ক, আদর্শ বিচ্যুতি ও CV', lvl: 3, drill: ['var', 'varform', 'nat', 'cv'],
    points: [
      'ভেদাঙ্ক (Variance, σ²) = গড় থেকে বিচ্যুতির বর্গের গড়; SD (σ) = √ভেদাঙ্ক।',
      'দ্বিতীয় সূত্র: σ² = Σx²/n − (x̄)² — "বর্গের গড় − গড়ের বর্গ"; গড় ভগ্নাংশ হলে এটাই দ্রুত।',
      'প্রথম n স্বাভাবিক সংখ্যা: গড় (n + 1)/2, ভেদাঙ্ক (n² − 1)/12; প্রথম n জোড় বা বিজোড়: ভেদাঙ্ক (n² − 1)/3।',
      'CV = σ/x̄ × 100; যার CV কম সেই সিরিজ বেশি সামঞ্জস্যপূর্ণ (consistent)।',
      'সব মান সমান হলে σ = 0; σ কখনো ঋণাত্মক নয়।',
    ],
    formula: ['σ² = Σ(x − x̄)² ÷ n', 'σ² = Σx²/n − (x̄)²', 'Var(1, 2, …, n) = (n² − 1) ÷ 12', 'CV = (σ ÷ x̄) × 100'],
    exs: [
      { q: '2, 4, 6, 8 — ভেদাঙ্ক (দুই পদ্ধতিতে)।', steps: ['পদ্ধতি 1: গড় 5, বিচ্যুতি² 9, 1, 1, 9 → 20 ÷ 4 = 5', 'পদ্ধতি 2: Σx² = 4 + 16 + 36 + 64 = 120 → 120 ÷ 4 − 5² = 30 − 25 = 5', 'ভেদাঙ্ক = 5, SD = √5 ≈ 2.24'] },
      { q: 'প্রথম 10টি স্বাভাবিক সংখ্যার ভেদাঙ্ক?', steps: ['সূত্র (n² − 1)/12', '= (100 − 1)/12 = 99/12', '= 8.25'] },
      { q: 'গড় 40, SD 12 হলে CV?', steps: ['CV = 12 ÷ 40 × 100', '= 30%', 'CV-তে SD লাগে, ভেদাঙ্ক নয়'] },
    ],
  },
  {
    t: 'রৈখিক রূপান্তর, মিলিত SD ও বৈষম্য (Skewness)', lvl: 3, drill: ['trans', 'combsd', 'skew'],
    points: [
      'সব মানে c যোগ/বিয়োগ: গড় c বাড়ে/কমে, কিন্তু SD ও ভেদাঙ্ক বদলায় না।',
      'সব মানকে k দিয়ে গুণ: গড় ও SD k গুণ (SD-তে |k|), ভেদাঙ্ক k² গুণ।',
      'y = a + bx হলে: ȳ = a + b x̄, σy = |b| σx।',
      'মিলিত ভেদাঙ্ক: σ² = [n₁(σ₁² + d₁²) + n₂(σ₂² + d₂²)] ÷ (n₁ + n₂), যেখানে d = দলের গড় − মিলিত গড়।',
      'কার্ল পিয়ারসনের বৈষম্য-গুণাঙ্ক: Sk = (Mean − Mode)/σ = 3(Mean − Median)/σ; ধনাত্মক হলে ডান দিকে লেজ।',
    ],
    formula: ['y = a + bx ⇒ ȳ = a + b x̄, σy = |b| σx', 'σ² (combined) = [n₁(σ₁² + d₁²) + n₂(σ₂² + d₂²)] ÷ (n₁ + n₂)', 'Sk = (Mean − Mode) ÷ σ = 3(Mean − Median) ÷ σ'],
    table: [['সবাইকে + c', 'গড় + c, SD একই'], ['সবাইকে × k', 'গড় × k, SD × |k|, ভেদাঙ্ক × k²'], ['সবাইকে × k + c', 'গড় × k + c, SD × |k|']],
    exs: [
      { q: 'গড় 30, SD 4। প্রতিটি মানকে 3 দিয়ে গুণ করে 5 বিয়োগ করলে নতুন গড়, SD, ভেদাঙ্ক?', steps: ['গড় = 3 × 30 − 5 = 85', 'SD = 3 × 4 = 12 (− 5-এর প্রভাব নেই)', 'ভেদাঙ্ক = 12² = 144'] },
      { q: 'দল 1: n = 50, গড় 40, SD 2; দল 2: n = 50, গড় 26, SD 10। মিলিত ভেদাঙ্ক?', steps: ['মিলিত গড় = (2000 + 1300) ÷ 100 = 33; d₁ = 7, d₂ = −7', 'σ² = [50(4 + 49) + 50(100 + 49)] ÷ 100', '= (2650 + 7450) ÷ 100 = 101'] },
      { q: 'গড় 32, মধ্যমা 31, SD 4 — বৈষম্য-গুণাঙ্ক?', steps: ['Sk = 3(32 − 31) ÷ 4', '= 3 ÷ 4', '= 0.75 (ধনাত্মক বৈষম্য)'] },
    ],
  },
  {
    t: 'সহসম্বন্ধ ও নির্ভরণ (Correlation & Regression)', lvl: 3, drill: ['rcov', 'rcalc', 'spear', 'regco', 'regline'],
    points: [
      'সহসম্বন্ধাঙ্ক r দুই চলকের রৈখিক সম্পর্কের দিক ও জোর মাপে; −1 ≤ r ≤ 1, r = 0 মানে রৈখিক সম্পর্ক নেই।',
      'r = Cov(x, y) ÷ (σx σy); Cov = Σ(x − x̄)(y − ȳ)/n = Σxy/n − x̄ȳ।',
      'মূলবিন্দু ও মাপ বদলালে (u = (x − a)/h, v = (y − b)/k) r বদলায় না; শুধু h ও k-এর চিহ্ন বিপরীত হলে r-এর চিহ্ন উল্টে যায়।',
      'স্পিয়ারম্যানের ক্রম সহসম্বন্ধ: ρ = 1 − 6Σd² ÷ n(n² − 1), d = দুই ক্রমের পার্থক্য।',
      'নির্ভরণ সহগ: byx = r σy/σx, bxy = r σx/σy; r² = byx × bxy — দুটোর চিহ্ন একই এবং গুণফল ≤ 1।',
      'নির্ভরণ রেখা (y on x): y − ȳ = byx(x − x̄); দুই রেখা (x̄, ȳ) বিন্দুতে ছেদ করে। r = ±1 হলে দুই রেখা মিলে যায়, r = 0 হলে পরস্পর লম্ব।',
    ],
    formula: ['r = Cov(x, y) / (σx σy)', 'Cov(x, y) = Σxy/n − x̄ȳ', 'ρ = 1 − 6Σd² / [n(n² − 1)]', 'byx = r σy/σx, bxy = r σx/σy', 'r = ±√(byx × bxy)', 'y − ȳ = byx (x − x̄)'],
    exs: [
      { q: 'Cov(x, y) = 12, σx = 4, σy = 5। r কত?', steps: ['r = 12 ÷ (4 × 5)', '= 12 ÷ 20', '= 0.6'] },
      { q: 'byx = −0.8, bxy = −0.45। r কত?', steps: ['r² = 0.8 × 0.45 = 0.36', 'r = ±0.6', 'দুই সহগ ঋণাত্মক → r = −0.6'] },
      { q: 'নির্ভরণ রেখা x − 2y = −1 ও 2x − y = 4। গড় ও r?', steps: ['দুই সমীকরণ সমাধান: x = 3, y = 2 → x̄ = 3, ȳ = 2', 'x − 2y = −1 কে y on x ধরে byx = 1/2; 2x − y = 4 কে x on y ধরে bxy = 1/2', 'r² = 1/4 (≤ 1 ✓) → r = 0.5'] },
      { q: '5 জোড়া ক্রমে Σd² = 8। ρ কত?', steps: ['n(n² − 1) = 5 × 24 = 120', 'ρ = 1 − 48 ÷ 120', '= 0.6'] },
    ],
  },
  {
    t: 'সূচক সংখ্যা (Index numbers)', lvl: 3, drill: ['idxagg', 'fisher', 'cpi'],
    points: [
      'সূচক সংখ্যা: ভিত্তি বছরকে 100 ধরে চলতি বছরের দাম/পরিমাণের আপেক্ষিক পরিবর্তন।',
      'মূল্য-আপেক্ষিক (price relative) = p₁/p₀ × 100; সরল সমষ্টিগত সূচক = Σp₁/Σp₀ × 100।',
      'ভারযুক্ত সমষ্টি সূচক: Laspeyres-এ ভার q₀, Paasche-এ ভার q₁, Marshall–Edgeworth-এ ভার (q₀ + q₁)।',
      'Fisher = √(L × P) — time reversal ও factor reversal দুই পরীক্ষাতেই পাশ, তাই "আদর্শ" (ideal) সূচক; Dorbish–Bowley = (L + P)/2।',
      'জীবনযাত্রার ব্যয় সূচক (CLI, family budget method) = ΣIW/ΣW; প্রকৃত মজুরি = আর্থিক মজুরি ÷ CLI × 100।',
      'ভিত্তি পরিবর্তন: নতুন সূচক = পুরনো সূচক ÷ নতুন ভিত্তি বছরের পুরনো সূচক × 100। শৃঙ্খল সূচকে (chain index) ভিত্তি প্রতি বছর আগের বছর।',
    ],
    formula: ['Price relative = (p₁/p₀) × 100', 'Laspeyres = Σp₁q₀ / Σp₀q₀ × 100', 'Paasche = Σp₁q₁ / Σp₀q₁ × 100', 'Fisher = √(L × P)', 'Dorbish–Bowley = (L + P)/2', 'CLI = ΣIW / ΣW', 'Real wage = Money wage / CLI × 100'],
    exs: [
      { q: 'A: p₀ = 4, q₀ = 5, p₁ = 6, q₁ = 4; B: p₀ = 10, q₀ = 2, p₁ = 12, q₁ = 3। Laspeyres ও Paasche?', steps: ['Σp₁q₀ = 30 + 24 = 54, Σp₀q₀ = 20 + 20 = 40 → L = 135', 'Σp₁q₁ = 24 + 36 = 60, Σp₀q₁ = 16 + 30 = 46', 'P = 60 ÷ 46 × 100 ≈ 130.43'] },
      { q: 'L = 125, P = 80। Fisher সূচক?', steps: ['Fisher = √(125 × 80)', '= √10000', '= 100'] },
      { q: 'CLI 160, আর্থিক মজুরি ₹12,000। প্রকৃত মজুরি?', steps: ['প্রকৃত মজুরি = 12000 ÷ 160 × 100', '= ₹7,500'] },
      { q: '2020 = 100 ভিত্তিতে 2022-এর সূচক 150, 2024-এর 180। ভিত্তি 2022 করলে 2024?', steps: ['নতুন = 180 ÷ 150 × 100', '= 120'] },
    ],
  },
];

const parse = (s) => String(s || '').split(/[,\s]+/).filter(Boolean).map(Number);

const calcs = [
  {
    id: 'mmm', name: 'গড়, মধ্যমা, প্রচুরক, পরিসর', fields: [{ k: 'd', l: 'তথ্য (কমা দিয়ে)', d: '7, 3, 9, 4, 12, 8, 9', text: true }],
    run: ({ d }) => {
      const a = parse(d);
      if (!a.length || a.some((x) => !isFinite(x))) return null;
      const cnt = {}; a.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1));
      const top = Math.max(...Object.values(cnt)), modes = Object.keys(cnt).filter((k) => cnt[k] === top).map(Number);
      return {
        ans: `গড় ${f(sum(a) / a.length)}, মধ্যমা ${f(med(a))}, প্রচুরক ${top > 1 ? modes.map(f).join(', ') : 'নেই'}, পরিসর ${f(Math.max(...a) - Math.min(...a))}`,
        steps: [`যোগফল = ${f(sum(a))}, n = ${a.length} → গড় = ${f(sum(a) / a.length)}`, `সাজানো: ${L(srt(a))} → মধ্যমা = ${f(med(a))}`, top > 1 ? `সবচেয়ে বেশি (${top} বার): ${modes.map(f).join(', ')}` : 'কোনো মান একাধিকবার নেই, তাই প্রচুরক নেই', `পরিসর = ${f(Math.max(...a))} − ${f(Math.min(...a))} = ${f(Math.max(...a) - Math.min(...a))}`],
      };
    },
  },
  {
    id: 'sd', name: 'ভেদাঙ্ক, SD ও গড় বিচ্যুতি', fields: [{ k: 'd', l: 'তথ্য (কমা দিয়ে)', d: '2, 4, 6, 8', text: true }],
    run: ({ d }) => {
      const a = parse(d);
      if (a.length < 2 || a.some((x) => !isFinite(x))) return null;
      const m = sum(a) / a.length, SS = sum(a.map((x) => (x - m) ** 2)), V = SS / a.length, MD = sum(a.map((x) => Math.abs(x - m))) / a.length;
      return { ans: `ভেদাঙ্ক ${f(V)}, SD ${f(Math.sqrt(V))}, গড় বিচ্যুতি ${f(MD)}, CV ${m ? f((100 * Math.sqrt(V)) / m) + '%' : '—'}`, steps: [`গড় = ${f(sum(a))} ÷ ${a.length} = ${f(m)}`, `Σ(x − x̄)² = ${f(SS)}`, `ভেদাঙ্ক = ${f(SS)} ÷ ${a.length} = ${f(V)}`, `SD = √${f(V)} = ${f(Math.sqrt(V))}`, `গড় বিচ্যুতি = Σ|x − x̄| ÷ n = ${f(MD)}`] };
    },
  },
  {
    id: 'grouped', name: 'শ্রেণিবদ্ধ তথ্য: গড়, মধ্যমা, প্রচুরক', fields: [{ k: 'a', l: 'প্রথম শ্রেণির নিম্নসীমা', d: 0 }, { k: 'h', l: 'শ্রেণি-ব্যবধান h', d: 10 }, { k: 'fs', l: 'পরিসংখ্যা (কমা দিয়ে)', d: '5, 8, 15, 12, 10', text: true }],
    run: ({ a, h, fs: fsT }) => {
      const fs = parse(fsT);
      if (!isFinite(a) || !(h > 0) || fs.length < 2 || fs.some((x) => !(x >= 0)) || !sum(fs)) return null;
      const xs = fs.map((_, i) => a + i * h + h / 2), N = sum(fs), Sfx = sum(xs.map((x, i) => x * fs[i])), cf = [];
      fs.reduce((s, v, i) => (cf[i] = s + v), 0);
      const mc = cf.findIndex((c) => c >= N / 2), cfb = mc ? cf[mc - 1] : 0, md = a + mc * h + ((N / 2 - cfb) / fs[mc]) * h;
      const i = fs.indexOf(Math.max(...fs)), f0 = fs[i - 1] || 0, f1 = fs[i], f2 = fs[i + 1] || 0, den = 2 * f1 - f0 - f2, mo = den ? a + i * h + ((f1 - f0) / den) * h : a + i * h + h / 2;
      return {
        ans: `গড় ${f(Sfx / N)}, মধ্যমা ${f(md)}, প্রচুরক ${f(mo)}`,
        steps: [`মধ্যবিন্দু: ${xs.map(f).join(', ')}; N = ${f(N)}; Σfx = ${f(Sfx)}`, `গড় = ${f(Sfx)} ÷ ${f(N)} = ${f(Sfx / N)}`, `cf: ${cf.map(f).join(', ')} → মধ্যমা শ্রেণি ${f(a + mc * h)}-${f(a + (mc + 1) * h)}: ${f(a + mc * h)} + (${f(N / 2)} − ${f(cfb)})/${f(fs[mc])} × ${f(h)} = ${f(md)}`, `প্রচুরক শ্রেণি ${f(a + i * h)}-${f(a + (i + 1) * h)}: ${f(a + i * h)} + (${f(f1)} − ${f(f0)})/(${f(2 * f1)} − ${f(f0)} − ${f(f2)}) × ${f(h)} = ${f(mo)}`],
      };
    },
  },
  {
    id: 'comb', name: 'দুই দলের মিলিত গড় ও SD', fields: [{ k: 'n1', l: 'দল 1: সংখ্যা n₁', d: 50 }, { k: 'm1', l: 'দল 1: গড়', d: 40 }, { k: 's1', l: 'দল 1: SD', d: 2 }, { k: 'n2', l: 'দল 2: সংখ্যা n₂', d: 50 }, { k: 'm2', l: 'দল 2: গড়', d: 26 }, { k: 's2', l: 'দল 2: SD', d: 10 }],
    run: ({ n1, m1, s1, n2, m2, s2 }) => {
      if (!(n1 > 0 && n2 > 0 && s1 >= 0 && s2 >= 0) || ![m1, m2].every(isFinite)) return null;
      const N = n1 + n2, M = (n1 * m1 + n2 * m2) / N, d1 = m1 - M, d2 = m2 - M, V = (n1 * (s1 * s1 + d1 * d1) + n2 * (s2 * s2 + d2 * d2)) / N;
      return { ans: `মিলিত গড় ${f(M)}, ভেদাঙ্ক ${f(V)}, SD ${f(Math.sqrt(V))}`, steps: [`মিলিত গড় = (${f(n1 * m1)} + ${f(n2 * m2)}) ÷ ${f(N)} = ${f(M)}`, `d₁ = ${sgn(d1)}, d₂ = ${sgn(d2)}`, `σ² = [${f(n1)}(${f(s1 * s1)} + ${f(d1 * d1)}) + ${f(n2)}(${f(s2 * s2)} + ${f(d2 * d2)})] ÷ ${f(N)} = ${f(V)}`, `σ = √${f(V)} = ${f(Math.sqrt(V))}`] };
    },
  },
  {
    id: 'emp', name: 'Mode = 3 Median − 2 Mean', fields: [{ k: 'mean', l: 'গড় (Mean)', d: 40 }, { k: 'md', l: 'মধ্যমা (Median)', d: 38 }],
    run: ({ mean, md }) => {
      if (!isFinite(mean) || !isFinite(md)) return null;
      const mo = 3 * md - 2 * mean;
      return { ans: `প্রচুরক = ${f(mo)}`, steps: ['Mode = 3 Median − 2 Mean', `= 3 × ${f(md)} − 2 × ${f(mean)}`, `= ${f(3 * md)} − ${f(2 * mean)} = ${f(mo)}`] };
    },
  },
];

const notes = {
  concept: [
    'পরিসংখ্যানে তিন রকম প্রশ্ন: কেন্দ্র কোথায় (গড়, মধ্যমা, প্রচুরক), কতটা ছড়ানো (পরিসর, QD, MD, SD), আর দুই চলক কীভাবে একসাথে চলে (সহসম্বন্ধ, নির্ভরণ)। সঙ্গে সূচক সংখ্যা — দামের তুলনা।',
    'গড় = যোগফল ÷ সংখ্যা; প্রায় সব গড়ের অঙ্ক "আগে যোগফলে যাও" দিয়ে সমাধান হয় (ভুল সংশোধন, মান যোগ/বাদ, মিলিত গড়)।',
    'মধ্যমা = সাজানো তথ্যের ঠিক মাঝের মান; শ্রেণিবদ্ধ তথ্যে cf দিয়ে মধ্যমা শ্রেণি খুঁজে সূত্র।',
    'প্রচুরক = সবচেয়ে বেশিবার আসা মান; শ্রেণিবদ্ধ তথ্যে সর্বোচ্চ f-এর শ্রেণি ও তার দুই পাশের f।',
    'মাঝারি অপ্রতিসম বণ্টনে Mode = 3 Median − 2 Mean; প্রতিসম হলে তিনটি সমান।',
    'বিস্তারের মাপ: SD = √(বিচ্যুতির বর্গের গড়) = √(Σx²/n − x̄²); CV = σ/x̄ × 100 (কম CV = বেশি সামঞ্জস্য)।',
    'সব মানে c যোগ করলে গড় সরে কিন্তু SD একই; k দিয়ে গুণ করলে গড় ও SD দুটোই k গুণ, ভেদাঙ্ক k² গুণ।',
    'r = Cov/(σx σy), −1 ≤ r ≤ 1; নির্ভরণ সহগ byx = r σy/σx, bxy = r σx/σy, আর r² = byx × bxy।',
    'দুই নির্ভরণ রেখা (x̄, ȳ)-তে ছেদ করে — সমীকরণ দুটো সমাধান করলেই গড়।',
    'সূচক সংখ্যা: ভিত্তি = 100; Laspeyres (q₀ ভার), Paasche (q₁ ভার), Fisher = √(L × P)।',
  ],
  patterns: [
    {
      name: 'অশ্রেণিবদ্ধ তথ্যের গড়', identify: 'দেখলেই বুঝবে: কয়েকটা সংখ্যা দেওয়া, "find the mean / average"।',
      method: ['সব যোগ করো', 'সংখ্যা দিয়ে ভাগ'],
      ex: { q: '12, 15, 18, 21, 24-এর গড়?', steps: ['যোগফল = 90', '90 ÷ 5 = 18'] }, types: ['mean'],
    },
    {
      name: 'মধ্যমা (জোড়/বিজোড় n)', identify: 'দেখলেই বুঝবে: এলোমেলো সংখ্যা, "median"।',
      method: ['ছোট থেকে বড় সাজাও', 'n বিজোড়: (n + 1)/2-তম; জোড়: মাঝের দুটির গড়'],
      trap: 'না সাজিয়ে মাঝের সংখ্যা নেওয়া।',
      ex: { q: '9, 2, 7, 4, 11, 6-এর মধ্যমা?', steps: ['সাজাই: 2, 4, 6, 7, 9, 11', '(6 + 7) ÷ 2 = 6.5'] }, types: ['median'],
    },
    {
      name: 'প্রচুরক', identify: 'দেখলেই বুঝবে: "mode" — পুনরাবৃত্ত মান আছে।',
      method: ['প্রতিটি মান কতবার আছে গোনো', 'সবচেয়ে বেশিবার যেটা'],
      ex: { q: '4, 6, 4, 8, 6, 4, 9-এর প্রচুরক?', steps: ['4 আছে 3 বার, 6 আছে 2 বার', 'প্রচুরক = 4'] }, types: ['mode'],
    },
    {
      name: 'পরিসর ও পরিসরের গুণাঙ্ক', identify: 'দেখলেই বুঝবে: "range" বা "coefficient of range"।',
      method: ['Range = সর্বোচ্চ − সর্বনিম্ন', 'Coefficient = (L − S) ÷ (L + S)'],
      ex: { q: 'সর্বোচ্চ 48, সর্বনিম্ন 12। পরিসর ও গুণাঙ্ক?', steps: ['পরিসর = 36', 'গুণাঙ্ক = 36 ÷ 60 = 0.6'] }, types: ['range'],
    },
    {
      name: 'অভিজ্ঞতামূলক সম্পর্ক (Mode = 3 Median − 2 Mean)', identify: 'দেখলেই বুঝবে: তিনটির দুটি দেওয়া, তৃতীয়টি চাওয়া।',
      method: ['Mode = 3 Median − 2 Mean', 'দরকারে উল্টে Mean বা Median'], shortcut: 'Mean − Mode = 3(Mean − Median)',
      ex: { q: 'গড় 30, মধ্যমা 27। প্রচুরক?', steps: ['3 × 27 − 2 × 30', '= 81 − 60 = 21'] }, types: ['emp'],
    },
    {
      name: 'পরিসংখ্যা সারণির গড়', identify: 'দেখলেই বুঝবে: x ও f-এর সারণি, "mean"।',
      method: ['Σfx বের করো', 'Σf দিয়ে ভাগ'],
      ex: { q: 'x: 2, 4, 6; f: 3, 5, 2 — গড়?', steps: ['Σfx = 6 + 20 + 12 = 38, Σf = 10', 'গড় = 3.8'] }, types: ['fmean'],
    },
    {
      name: 'পরিসংখ্যা সারণির মধ্যমা', identify: 'দেখলেই বুঝবে: x ও f-এর সারণি, "median"।',
      method: ['cf বানাও', 'N বিজোড় হলে (N + 1)/2-তম পদ; জোড় হলে N/2 ও N/2 + 1-তম', 'যে x-এর cf প্রথম সেই পদ ছোঁয়'],
      ex: { q: 'x: 1, 2, 3, 4; f: 3, 4, 6, 2 — মধ্যমা?', steps: ['N = 15 → 8ম পদ', 'cf: 3, 7, 13, 15 → 8ম পদ x = 3-এ', 'মধ্যমা = 3'] }, types: ['fmed'],
    },
    {
      name: 'ভুল পর্যবেক্ষণ সংশোধন', identify: 'দেখলেই বুঝবে: "an observation x was wrongly taken as y"।',
      method: ['ভুল যোগফল = গড় × n', 'সঠিক যোগফল = ভুল − ভুল মান + সঠিক মান', 'n দিয়ে ভাগ'], shortcut: 'Correct mean = x̄ + (correct − wrong)/n',
      ex: { q: '40টির গড় 36; 64-কে ভুল করে 46 নেওয়া হয়েছিল। সঠিক গড়?', steps: ['যোগফল = 1440 + 18 = 1458', '1458 ÷ 40 = 36.45'] }, types: ['correct'],
    },
    {
      name: 'একটা মান যোগ / বাদ দিলে গড়', identify: 'দেখলেই বুঝবে: "one number is removed / included, the average becomes …"।',
      method: ['আগের যোগফল = গড় × n', 'পরের যোগফল = নতুন গড় × নতুন n', 'পার্থক্য = সেই মান'],
      ex: { q: '12টির গড় 30; একটি বাদে গড় 29। বাদ দেওয়া মান?', steps: ['360 − 11 × 29 = 360 − 319', '= 41'] }, types: ['remove'],
    },
    {
      name: 'ক্রমযোজিত পরিসংখ্যা / ogive পড়া', identify: 'দেখলেই বুঝবে: "less than" বা "more than" সারণি থেকে কোনো শ্রেণির f বা কতজন।',
      method: ['শ্রেণির f = ঊর্ধ্বসীমার cf − নিম্নসীমার cf', 'দুই ogive-এর ছেদবিন্দুর x = মধ্যমা'],
      ex: { q: 'Less than 20: 8, 40: 20। 20–40-এ কতজন?', steps: ['20 − 8 = 12 জন'] }, types: ['cf'],
    },
    {
      name: 'শ্রেণিবদ্ধ তথ্যের গড়', identify: 'দেখলেই বুঝবে: শ্রেণি-ব্যবধান (0-10, 10-20 …) ও f, "mean"।',
      method: ['মধ্যবিন্দু x বের করো', 'Σfx ÷ Σf (বা কল্পিত গড় / ধাপ-বিচ্যুতি)'], shortcut: 'x̄ = A + h × Σfu ÷ Σf',
      ex: { q: '0-10, 10-20, 20-30; f: 4, 6, 10 — গড়?', steps: ['x: 5, 15, 25', 'Σfx = 20 + 90 + 250 = 360', '360 ÷ 20 = 18'] }, types: ['gmean'],
    },
    {
      name: 'গড় দেওয়া, অজানা পরিসংখ্যা', identify: 'দেখলেই বুঝবে: সারণিতে একটা f = p, আর গড় দেওয়া।',
      method: ['Σfx ও Σf p দিয়ে লেখো', 'গড় × Σf = Σfx', 'p-এর সরল সমীকরণ সমাধান'],
      ex: { q: 'x: 10, 20, 30, 40; f: 3, p, 4, 2; গড় 25। p?', steps: ['25(9 + p) = 230 + 20p', '225 + 25p = 230 + 20p', 'p = 1'] }, types: ['missf'],
    },
    {
      name: 'শ্রেণিবদ্ধ তথ্যের মধ্যমা', identify: 'দেখলেই বুঝবে: শ্রেণিবদ্ধ সারণি, "median"।',
      method: ['N/2 বের করো, cf বানাও', 'যে শ্রেণির cf প্রথম N/2 ছাড়ায় সেটি মধ্যমা শ্রেণি', 'Median = L + [(N/2 − cf) ÷ f] × h'],
      trap: 'cf হবে আগের শ্রেণির, নিজের নয়।',
      ex: { q: '0-10, …, 40-50; f: 5, 8, 15, 12, 10 — মধ্যমা?', steps: ['N/2 = 25; cf 5, 13, 28 → 20-30', '20 + (25 − 13)/15 × 10', '= 28'] }, types: ['gmedian'],
    },
    {
      name: 'শ্রেণিবদ্ধ তথ্যের প্রচুরক', identify: 'দেখলেই বুঝবে: শ্রেণিবদ্ধ সারণি, "mode"।',
      method: ['সর্বোচ্চ f-এর শ্রেণি', 'f₁ = সেটা, f₀ = আগের, f₂ = পরের', 'Mode = L + [(f₁ − f₀) ÷ (2f₁ − f₀ − f₂)] × h'],
      ex: { q: '10-20, 20-30, 30-40, 40-50; f: 4, 8, 14, 10 — প্রচুরক?', steps: ['প্রচুরক শ্রেণি 30-40: f₁ = 14, f₀ = 8, f₂ = 10', '30 + 6/(28 − 18) × 10', '= 36'] }, types: ['gmode'],
    },
    {
      name: 'দুই দলের মিলিত গড়', identify: 'দেখলেই বুঝবে: দুই দলের সংখ্যা ও গড়, "combined mean"।',
      method: ['মোট যোগফল = n₁x̄₁ + n₂x̄₂', 'মোট সংখ্যা দিয়ে ভাগ'],
      trap: 'দুই গড়ের সাধারণ গড় নেওয়া।',
      ex: { q: '25 জনের গড় 48, 15 জনের গড় 56। মিলিত?', steps: ['1200 + 840 = 2040', '2040 ÷ 40 = 51'] }, types: ['combmean'],
    },
    {
      name: 'গুণোত্তর ও বিপরীত গড় (GM, HM)', identify: 'দেখলেই বুঝবে: "geometric mean", "harmonic mean", বা AM–GM–HM সম্পর্ক।',
      method: ['GM = √(ab) (n সংখ্যার জন্য n-তম মূল)', 'HM = 2ab ÷ (a + b)', 'GM² = AM × HM (দুই সংখ্যা)'],
      ex: { q: '4 ও 16-এর GM ও HM?', steps: ['GM = √64 = 8', 'HM = 2 × 64 ÷ 20 = 6.4', 'যাচাই: AM × HM = 10 × 6.4 = 64 = GM²'] }, types: ['gmhm'],
    },
    {
      name: 'চতুর্থক ও চতুর্থক বিচ্যুতি', identify: 'দেখলেই বুঝবে: "Q1", "Q3", "quartile deviation", "IQR"।',
      method: ['সাজাও', 'Q1 = (n + 1)/4-তম, Q3 = 3(n + 1)/4-তম', 'QD = (Q3 − Q1)/2'],
      ex: { q: '2, 4, 5, 7, 9, 10, 12, 14, 15, 18, 20 — QD?', steps: ['Q1 = 3য় = 5, Q3 = 9ম = 15', 'QD = 10 ÷ 2 = 5'] }, types: ['quart'],
    },
    {
      name: 'গড় বিচ্যুতি', identify: 'দেখলেই বুঝবে: "mean deviation about mean / median"।',
      method: ['গড় (বা মধ্যমা) বের করো', 'প্রতিটির পরম বিচ্যুতি যোগ', 'n দিয়ে ভাগ'],
      ex: { q: '3, 5, 7, 9, 11-এর গড় বিচ্যুতি?', steps: ['গড় 7; |বিচ্যুতি| 4, 2, 0, 2, 4', '12 ÷ 5 = 2.4'] }, types: ['md'],
    },
    {
      name: 'ভেদাঙ্ক ও SD (তথ্য থেকে)', identify: 'দেখলেই বুঝবে: কয়েকটা মান, "variance / standard deviation"।',
      method: ['গড় বের করো', 'বিচ্যুতির বর্গের যোগ ÷ n = ভেদাঙ্ক', 'SD = √ভেদাঙ্ক'],
      ex: { q: '3, 5, 7, 9-এর ভেদাঙ্ক?', steps: ['গড় 6; বর্গ 9, 1, 1, 9 = 20', '20 ÷ 4 = 5'] }, types: ['var'],
    },
    {
      name: 'Σx ও Σx² থেকে ভেদাঙ্ক', identify: 'দেখলেই বুঝবে: n, Σx, Σx² দেওয়া।',
      method: ['x̄ = Σx/n', 'σ² = Σx²/n − x̄²'],
      ex: { q: 'n = 10, Σx = 60, Σx² = 440। ভেদাঙ্ক?', steps: ['x̄ = 6', '440/10 − 36 = 8'] }, types: ['varform'],
    },
    {
      name: 'প্রথম n স্বাভাবিক / জোড় / বিজোড় সংখ্যার ভেদাঙ্ক', identify: 'দেখলেই বুঝবে: "variance of first n natural / even / odd numbers"।',
      method: ['স্বাভাবিক: (n² − 1)/12', 'জোড় বা বিজোড়: (n² − 1)/3'],
      ex: { q: 'প্রথম 7টি স্বাভাবিক সংখ্যার ও প্রথম 5টি জোড় সংখ্যার ভেদাঙ্ক?', steps: ['(49 − 1)/12 = 4', '(25 − 1)/3 = 8'] }, types: ['nat'],
    },
    {
      name: 'ভেদাঙ্ক-গুণাঙ্ক (CV) ও সামঞ্জস্য', identify: 'দেখলেই বুঝবে: দুই সিরিজের গড় ও SD, "more consistent / variable"।',
      method: ['CV = σ/x̄ × 100', 'কম CV = বেশি consistent'],
      trap: 'শুধু SD তুলনা করা।',
      ex: { q: 'A: গড় 50, SD 10; B: গড় 80, SD 12। কোনটি consistent?', steps: ['CV(A) = 20%, CV(B) = 15%', 'B বেশি consistent'] }, types: ['cv'],
    },
    {
      name: 'সব মান বদলালে গড় ও SD', identify: 'দেখলেই বুঝবে: "each observation is increased by / multiplied by …"।',
      method: ['যোগ/বিয়োগ: গড় সরে, SD একই', 'গুণ: গড় ও SD × k (SD-তে |k|), ভেদাঙ্ক × k²'],
      ex: { q: 'গড় 20, SD 3; y = 2x − 4। নতুন গড়, SD, ভেদাঙ্ক?', steps: ['গড় = 36', 'SD = 6', 'ভেদাঙ্ক = 36'] }, types: ['trans'],
    },
    {
      name: 'দুই দলের মিলিত ভেদাঙ্ক / SD', identify: 'দেখলেই বুঝবে: দুই দলের n, গড়, SD — "combined SD / variance"।',
      method: ['মিলিত গড়', 'd₁, d₂ = দলের গড় − মিলিত গড়', 'σ² = [n₁(σ₁² + d₁²) + n₂(σ₂² + d₂²)] ÷ (n₁ + n₂)'],
      trap: 'd² যোগ করতে ভুলে যাওয়া।',
      ex: { q: 'দল 1: n 10, গড় 20, SD 3; দল 2: n 10, গড় 30, SD 4। মিলিত ভেদাঙ্ক?', steps: ['মিলিত গড় 25, d = ±5', '[10(9 + 25) + 10(16 + 25)] ÷ 20', '= 750 ÷ 20 = 37.5'] }, types: ['combsd'],
    },
    {
      name: 'কার্ল পিয়ারসনের বৈষম্য-গুণাঙ্ক', identify: 'দেখলেই বুঝবে: "coefficient of skewness" — গড়, মধ্যমা/প্রচুরক, SD দেওয়া।',
      method: ['প্রচুরক দিলে: (Mean − Mode)/σ', 'মধ্যমা দিলে: 3(Mean − Median)/σ'],
      ex: { q: 'গড় 45, মধ্যমা 42, SD 9। Sk?', steps: ['3 × 3 ÷ 9', '= 1 (ধনাত্মক)'] }, types: ['skew'],
    },
    {
      name: 'Cov ও SD থেকে r (বা উল্টো)', identify: 'দেখলেই বুঝবে: Cov(x, y), σx, σy (বা Var) দেওয়া; বা Σxy, x̄, ȳ দেওয়া।',
      method: ['দরকারে Cov = Σxy/n − x̄ȳ', 'ভেদাঙ্ক দিলে বর্গমূল নিয়ে SD', 'r = Cov ÷ (σx σy)'],
      trap: 'ভেদাঙ্ক দিয়ে সরাসরি ভাগ।',
      ex: { q: 'Cov = 18, σx = 3, σy = 10। r?', steps: ['18 ÷ 30', '= 0.6'] }, types: ['rcov'],
    },
    {
      name: 'তথ্য থেকে কার্ল পিয়ারসনের r', identify: 'দেখলেই বুঝবে: x ও y-এর জোড়া মান, "Karl Pearson\'s coefficient of correlation"।',
      method: ['x̄, ȳ বের করো', 'dx, dy, Σdxdy, Σdx², Σdy²', 'r = Σdxdy ÷ √(Σdx² Σdy²)'],
      ex: { q: 'x: 1, 2, 3, 4, 5; y: 3, 5, 4, 7, 6 — r?', steps: ['x̄ = 3, ȳ = 5', 'Σdxdy = 8, Σdx² = 10, Σdy² = 10', 'r = 8 ÷ 10 = 0.8'] }, types: ['rcalc'],
    },
    {
      name: 'স্পিয়ারম্যানের ক্রম সহসম্বন্ধ', identify: 'দেখলেই বুঝবে: দুই বিচারকের ক্রম, বা n ও Σd² — "rank correlation"।',
      method: ['d = দুই ক্রমের পার্থক্য, Σd²', 'ρ = 1 − 6Σd² ÷ n(n² − 1)', 'উল্টো প্রশ্নে Σd² = (1 − ρ) n(n² − 1)/6'],
      ex: { q: 'ক্রম A: 1, 2, 3, 4, 5; B: 2, 1, 4, 3, 5 — ρ?', steps: ['d²: 1, 1, 1, 1, 0 → Σd² = 4', '1 − 24 ÷ 120 = 0.8'] }, types: ['spear'],
    },
    {
      name: 'সমান ক্রম (tied ranks) থাকলে', identify: 'দেখলেই বুঝবে: দুই বা ততোধিক জন একই নম্বর পেয়েছে।',
      method: ['সমান মানগুলোকে গড় ক্রম দাও (যেমন 3য় ও 4র্থ → 3.5 দুজনেই)', 'প্রতিটি টাই-এর জন্য Σd²-এ m(m² − 1)/12 যোগ করো', 'তারপর সাধারণ সূত্র'],
      ex: { q: 'n = 5, Σd² = 7.5, দুজন সমান (m = 2)। ρ?', steps: ['সংশোধন = 2 × 3 ÷ 12 = 0.5', 'Σd² = 8 → ρ = 1 − 48 ÷ 120', '= 0.6'] }, types: ['spear'],
    },
    {
      name: 'নির্ভরণ সহগ ↔ r', identify: 'দেখলেই বুঝবে: byx ও bxy দেওয়া (r চাওয়া), বা r ও σ দেওয়া (b চাওয়া)।',
      method: ['r = ±√(byx × bxy), চিহ্ন সহগদের মতো', 'byx = r σy/σx, bxy = r σx/σy', 'bxy = r²/byx'],
      trap: 'দুই সহগের গুণফল 1-এর বেশি বা চিহ্ন আলাদা হলে সেগুলো নির্ভরণ সহগ হতে পারে না।',
      ex: { q: 'byx = 0.9, bxy = 0.4। r?', steps: ['r² = 0.36', 'r = 0.6'] }, types: ['regco'],
    },
    {
      name: 'দুই নির্ভরণ রেখা থেকে গড় ও r', identify: 'দেখলেই বুঝবে: দুটো রৈখিক সমীকরণ "lines of regression"।',
      method: ['দুই সমীকরণ সমাধান → (x̄, ȳ)', 'একটাকে y on x ধরে byx, অন্যটাকে x on y ধরে bxy', 'গুণফল ≤ 1 হলে অনুমান ঠিক; নইলে উল্টে নাও', 'r = ±√গুণফল'],
      ex: { q: '3x − 4y = −9 ও 3x − y = 9। গড় ও r?', steps: ['সমাধান: x̄ = 5, ȳ = 6', 'byx = 3/4, bxy = 1/3', 'r² = 1/4 → r = 0.5'] }, types: ['regline'],
    },
    {
      name: 'নির্ভরণ রেখা দিয়ে অনুমান (estimate)', identify: 'দেখলেই বুঝবে: "estimate y when x = …"।',
      method: ['y on x রেখা: y − ȳ = byx(x − x̄)', 'x বসিয়ে y'],
      trap: 'y অনুমানে x on y রেখা ব্যবহার করা।',
      ex: { q: 'x̄ = 5, ȳ = 6, byx = 0.75। x = 9 হলে y?', steps: ['y = 6 + 0.75 × 4', '= 9'] }, types: ['regline', 'regco'],
    },
    {
      name: 'নির্ভরণ রেখার ধর্ম', identify: 'দেখলেই বুঝবে: "if the two regression lines are perpendicular / coincide, r = ?"।',
      method: ['r = 0 → দুই রেখা লম্ব', 'r = ±1 → দুই রেখা মিলে যায়', 'দুই রেখা সবসময় (x̄, ȳ)-তে মেলে'],
      ex: { q: 'দুই নির্ভরণ রেখা পরস্পর লম্ব। r কত?', steps: ['লম্ব মানে চলক দুটি রৈখিকভাবে সম্পর্কহীন', 'r = 0'] }, types: ['regline'],
    },
    {
      name: 'Laspeyres / Paasche / Marshall–Edgeworth / সরল সমষ্টি', identify: 'দেখলেই বুঝবে: p₀, q₀, p₁, q₁ সারণি, নির্দিষ্ট সূচক চাওয়া।',
      method: ['L = Σp₁q₀/Σp₀q₀ × 100', 'P = Σp₁q₁/Σp₀q₁ × 100', 'ME = Σp₁(q₀ + q₁)/Σp₀(q₀ + q₁) × 100', 'সরল = Σp₁/Σp₀ × 100'],
      ex: { q: 'A: p₀ 4, q₀ 5, p₁ 6; B: p₀ 10, q₀ 2, p₁ 12 — Laspeyres?', steps: ['Σp₁q₀ = 30 + 24 = 54', 'Σp₀q₀ = 40', 'L = 135'] }, types: ['idxagg'],
    },
    {
      name: 'Fisher ও Bowley সূচক', identify: 'দেখলেই বুঝবে: L ও P দেওয়া — "Fisher\'s ideal index" বা "Dorbish–Bowley"।',
      method: ['Fisher = √(L × P)', 'Bowley = (L + P)/2', 'উল্টো: P = F²/L'],
      ex: { q: 'L = 160, P = 90। Fisher ও Bowley?', steps: ['Fisher = √14400 = 120', 'Bowley = 250 ÷ 2 = 125'] }, types: ['fisher'],
    },
    {
      name: 'জীবনযাত্রার ব্যয় সূচক (ভারযুক্ত)', identify: 'দেখলেই বুঝবে: খাদ্য, পোশাক, ভাড়া … সূচক ও ভার।',
      method: ['ΣIW বের করো', 'ΣW দিয়ে ভাগ'],
      ex: { q: 'খাদ্য 200 (ভার 4), ভাড়া 150 (ভার 2), অন্যান্য 120 (ভার 4)। CLI?', steps: ['ΣIW = 800 + 300 + 480 = 1580', 'ΣW = 10', 'CLI = 158'] }, types: ['cpi'],
    },
    {
      name: 'প্রকৃত মজুরি ও ক্রয়ক্ষমতা', identify: 'দেখলেই বুঝবে: "real wage", "money wage", CPI।',
      method: ['Real wage = Money wage ÷ CPI × 100', 'টাকার ক্রয়ক্ষমতা = 100 ÷ CPI'],
      ex: { q: 'CPI 160, মজুরি ₹12,000। প্রকৃত মজুরি?', steps: ['12000 ÷ 160 × 100', '= ₹7,500'] }, types: ['cpi'],
    },
    {
      name: 'ভিত্তি পরিবর্তন (base shifting)', identify: 'দেখলেই বুঝবে: সূচকের সারি, "shift the base to …"।',
      method: ['নতুন = পুরনো ÷ নতুন ভিত্তি বছরের পুরনো সূচক × 100'],
      trap: 'বিয়োগ করে 100 যোগ করা।',
      ex: { q: '2022 = 150, 2024 = 180 (2020 = 100)। ভিত্তি 2022 করলে 2024?', steps: ['180 ÷ 150 × 100', '= 120'] }, types: ['cpi'],
    },
  ],
  mistakes: [
    'মধ্যমা বের করার আগে তথ্য না সাজানো।',
    'শ্রেণিবদ্ধ মধ্যমায় মধ্যমা শ্রেণির নিজের cf বসানো (ঠিক: আগের শ্রেণির cf)।',
    'প্রচুরকের সূত্রে f₀ ও f₂ উল্টে ফেলা।',
    'মিলিত গড়ে দুই গড়ের সাধারণ গড় নেওয়া; মিলিত SD-তে d² ভুলে যাওয়া।',
    'সব মানে c যোগ করলে SD বদলায় ভাবা।',
    'CV বের করতে SD-র বদলে ভেদাঙ্ক ব্যবহার করা।',
    'r বের করতে ভেদাঙ্ক দিয়ে ভাগ করা (SD লাগবে)।',
    'r² = byx × bxy থেকে r-এর চিহ্ন ভুল বসানো — চিহ্ন সহগদের মতো।',
    'স্পিয়ারম্যানে "1 −" অংশ ভুলে যাওয়া বা হরে n(n² + 1) লেখা।',
    'Laspeyres-এ q₁ বা Paasche-এ q₀ বসানো।',
    'Fisher-কে L ও P-এর সাধারণ গড় ভাবা (ওটা Bowley)।',
  ],
  revise: [
    'x̄ = Σfx ÷ Σf;  x̄ = A + h·Σfu ÷ Σf',
    'Median = L + [(N/2 − cf) ÷ f] × h',
    'Mode = L + [(f₁ − f₀) ÷ (2f₁ − f₀ − f₂)] × h',
    'Mode = 3 Median − 2 Mean',
    'Correct mean = x̄ + (correct − wrong)/n',
    'σ² = Σx²/n − x̄²;  Var(1…n) = (n² − 1)/12',
    'QD = (Q3 − Q1)/2;  MD = Σ|x − x̄|/n',
    'CV = σ/x̄ × 100',
    'y = a + bx ⇒ ȳ = a + b·x̄, σy = |b|·σx',
    'Combined σ² = [n₁(σ₁² + d₁²) + n₂(σ₂² + d₂²)] ÷ (n₁ + n₂)',
    'Sk = (Mean − Mode)/σ = 3(Mean − Median)/σ',
    'AM ≥ GM ≥ HM;  GM² = AM × HM (two numbers)',
    'r = Cov/(σx σy);  Cov = Σxy/n − x̄ȳ',
    'ρ = 1 − 6Σd² / [n(n² − 1)]',
    'byx = r σy/σx, bxy = r σx/σy, r = ±√(byx·bxy)',
    'Regression lines meet at (x̄, ȳ); r = 0 ⇒ perpendicular, r = ±1 ⇒ coincide',
    'Multiple correlation R₁.₂₃ lies between 0 and 1',
    'L = Σp₁q₀/Σp₀q₀ × 100;  P = Σp₁q₁/Σp₀q₁ × 100',
    'Fisher = √(L × P);  Bowley = (L + P)/2',
    'Real wage = Money wage / CPI × 100',
  ],
};

export default { id: 'stats', icon: 'σ', en: 'Statistics', bn: 'পরিসংখ্যান', color: '#0369a1', types, lessons, calcs, notes };
