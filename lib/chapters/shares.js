import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';

const ok2 = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const XS = [4, 5, 6, 7, 8, 9, 10, 12, 15];
const YS = [75, 80, 84, 88, 90, 92, 96, 100, 104, 105, 108, 110, 112, 115, 120, 125, 128, 135, 140, 150];
const PREM = { 10: [1, 2, 3, 5], 20: [2, 4, 5], 50: [5, 10], 100: [5, 10, 15, 20, 25] };
const BL = { 0.25: '1/4', 0.5: '1/2', 1: '1' };
const mv = () => {
  const F = pick([10, 20, 50, 100]), p = pick(PREM[F]), m = ri(0, 2);
  const M = m === 0 ? F : m === 1 ? F + p : F - p;
  return {
    F, p, m, M,
    en: m === 0 ? 'at par' : m === 1 ? `at a premium of ₹${p}` : `at a discount of ₹${p}`,
    bn: m === 0 ? 'সমমূল্যে (at par)' : m === 1 ? `₹${p} প্রিমিয়ামে` : `₹${p} ছাড়ে (discount)`,
    line: m === 0 ? `বাজারদর = অভিহিত মূল্য = ₹${F}` : `বাজারদর = ${F} ${m === 1 ? '+' : '−'} ${p} = ₹${M}`,
  };
};
// Pairs (x, y) grouped by equal return, for the "both equally good" case.
const SAME = [];
for (const r of [4, 5, 6, 8, 10]) {
  const g = [];
  for (const y of YS) if ((r * y) % 100 === 0 && XS.includes((r * y) / 100)) g.push([(r * y) / 100, y]);
  if (g.length >= 2) SAME.push(g);
}
const sname = (x, y) => `${x}% stock at ${y}`;

const types = [
  {
    id: 'count', lvl: 1, bn: 'কয়টি শেয়ার কেনা যাবে',
    gen() {
      const s = mv(), n = ri(4, 60) * 10, I = n * s.M;
      return mk({
        en: `How many shares of face value ₹${s.F} each, available ${s.en}, can be bought for ₹${f(I)}?`,
        bn: `₹${s.F} অভিহিত মূল্যের শেয়ার ${s.bn} পাওয়া যায়। ₹${f(I)} দিয়ে কয়টি শেয়ার কেনা যাবে?`,
        ans: n, wrong: [I / s.F, I / (s.F + s.p), I / (s.F - s.p)].filter(Number.isInteger),
        steps: ['শেয়ার কেনা হয় বাজারদরে (MV), অভিহিত মূল্যে নয়', s.line, `শেয়ারের সংখ্যা = ${f(I)} ÷ ${s.M}`, `= ${n}`],
        trick: 'premium হলে দাম বাড়ে (+), discount হলে দাম কমে (−)।',
      });
    },
  },
  {
    id: 'div', lvl: 1, bn: 'লভ্যাংশ থেকে আয়',
    gen() {
      const s = mv(), n = ri(5, 80) * 10, d = pick([5, 6, 8, 10, 12, 15, 20]), inc = (n * s.F * d) / 100;
      return mk({
        en: `A man buys ${n} shares of ₹${s.F} each ${s.en}. If the company pays a dividend of ${d}%, find his annual income.`,
        bn: `এক ব্যক্তি ₹${s.F} মূল্যের ${n}টি শেয়ার ${s.bn} কিনলেন। কোম্পানি ${d}% লভ্যাংশ দিলে তাঁর বার্ষিক আয় কত?`,
        ans: inc, pre: '₹', wrong: [(n * s.M * d) / 100, n * d, (s.F * d) / 100 * (n / 2)],
        steps: ['লভ্যাংশ সবসময় অভিহিত মূল্যের (FV) উপর', `1টি শেয়ারে আয় = ${s.F} × ${d}/100 = ₹${f((s.F * d) / 100)}`, `${n}টি শেয়ারে = ${n} × ${f((s.F * d) / 100)}`, `= ₹${f(inc)}`],
        trick: 'কত দামে কেনা হলো তা আয় বের করতে লাগে না — শুধু FV × লভ্যাংশ% × সংখ্যা।',
      });
    },
  },
  {
    id: 'sinc', lvl: 1, bn: 'স্টকে বিনিয়োগ থেকে আয়',
    gen() {
      const x = pick(XS), y = pick(YS), m = ri(10, 300), I = y * m, inc = x * m;
      return mk({
        en: `Find the annual income derived by investing ₹${f(I)} in ${x}% stock at ${y}.`,
        bn: `${x}% স্টকে ${y} দরে ₹${f(I)} বিনিয়োগ করলে বার্ষিক আয় কত?`,
        ans: inc, pre: '₹', wrong: [(I * x) / 100, (I * y) / (100 * x), inc + x * 10],
        steps: [`"${x}% stock at ${y}" মানে ₹${y} দিলে ₹100-এর স্টক, আর তাতে বছরে ₹${x} আয়`, `₹${y} বিনিয়োগে আয় ₹${x}`, `₹${f(I)} বিনিয়োগে আয় = ${f(I)} × ${x} ÷ ${y}`, `= ₹${f(inc)}`],
        trick: `${f(I)} ÷ ${y} = ${m} একক স্টক; প্রতি এককে ₹${x} → ${m} × ${x}।`,
      });
    },
  },
  {
    id: 'invneed', lvl: 1, bn: 'নির্দিষ্ট আয়ের জন্য বিনিয়োগ',
    gen() {
      const x = pick(XS), y = pick(YS), m = ri(10, 300), I = y * m, Y = x * m;
      return mk({
        en: `How much should a man invest in ${x}% stock at ${y} to get an annual income of ₹${f(Y)}?`,
        bn: `${x}% স্টকে ${y} দরে বছরে ₹${f(Y)} আয় পেতে কত টাকা বিনিয়োগ করতে হবে?`,
        ans: I, pre: '₹', wrong: [(Y * 100) / x, (Y * x) / y * 100, I + y * 10],
        steps: [`₹${x} আয়ের জন্য বিনিয়োগ ₹${y}`, `₹${f(Y)} আয়ের জন্য = ${f(Y)} × ${y} ÷ ${x}`, `= ₹${f(I)}`],
        trick: `${f(Y)} × 100 ÷ ${x} = ₹${f((Y * 100) / x)} হলো স্টকের অভিহিত মূল্য — বিনিয়োগ নয়।`,
      });
    },
  },
  {
    id: 'yield', lvl: 2, bn: 'আয়ের হার (Rate of return)',
    gen() {
      if (Math.random() < 0.5) {
        let x, y;
        do { x = pick(XS); y = pick(YS); } while (y === 100 || !ok2((100 * x) / y));
        const r = (100 * x) / y;
        return mk({
          en: `Find the rate of interest (yield) obtained by investing in ${x}% stock at ${y}.`,
          bn: `${x}% স্টকে ${y} দরে বিনিয়োগ করলে আয়ের হার (শতকরা) কত?`,
          ans: r, unit: '%', wrong: [x, (x * y) / 100, (100 * x) / (y + 10)],
          steps: [`₹${y} বিনিয়োগে আয় ₹${x}`, 'আয়ের হার = আয় ÷ বিনিয়োগ × 100', `= ${x} ÷ ${y} × 100`, `= ${f(r)}%`],
          trick: `${y > 100 ? 'বেশি দামে (premium) কিনলে' : 'কম দামে (discount) কিনলে'} আয়ের হার ${x}%-এর চেয়ে ${y > 100 ? 'কম' : 'বেশি'} হবে।`,
        });
      }
      let s, d;
      do { s = mv(); d = pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); } while (s.m === 0 || !ok2((d * s.F) / s.M));
      const r = (d * s.F) / s.M;
      return mk({
        en: `A company pays a ${d}% dividend on its ₹${s.F} shares, which are available ${s.en}. Find the rate of return for an investor.`,
        bn: `একটি কোম্পানি ₹${s.F} মূল্যের শেয়ারে ${d}% লভ্যাংশ দেয়। শেয়ার ${s.bn} পাওয়া যায়। বিনিয়োগকারীর আয়ের হার কত?`,
        ans: r, unit: '%', wrong: [d, (d * s.M) / s.F, (d * s.F) / (s.F + s.F - s.M)],
        steps: [s.line, `1টি শেয়ারে আয় = ${s.F} × ${d}/100 = ₹${f((s.F * d) / 100)}`, `আয়ের হার = ${f((s.F * d) / 100)} ÷ ${s.M} × 100`, `= ${f(r)}%`],
        trick: 'আয় হয় FV-র উপর, কিন্তু বিনিয়োগ হয় MV-তে — তাই হার = লভ্যাংশ% × FV ÷ MV।',
      });
    },
  },
  {
    id: 'mvneed', lvl: 2, bn: 'কাঙ্ক্ষিত হারের জন্য বাজারদর',
    gen() {
      let F, d, r, M;
      do { F = pick([10, 20, 50, 100]); d = pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); r = pick([4, 5, 6, 8, 10, 12, 15, 16]); M = (d * F) / r; } while (d === r || !ok2(M) || M < F / 2 || M > 2 * F);
      return mk({
        en: `A company declares a ${d}% dividend on its ₹${F} shares. At what price should a man buy each share to get ${r}% return on his investment?`,
        bn: `একটি কোম্পানি ₹${F} মূল্যের শেয়ারে ${d}% লভ্যাংশ ঘোষণা করল। বিনিয়োগে ${r}% আয় পেতে প্রতিটি শেয়ার কত দামে কিনতে হবে?`,
        ans: M, pre: '₹', wrong: [(r * F) / d, F + d - r, (d * F) / 100 + F],
        steps: [`1টি শেয়ারে আয় = ${F} × ${d}/100 = ₹${f((F * d) / 100)}`, `এই আয় যেন বিনিয়োগের (MV) ${r}% হয়`, `MV × ${r}/100 = ${f((F * d) / 100)}`, `MV = ${f((F * d) / 100)} × 100 ÷ ${r} = ₹${f(M)}`],
        trick: `সূত্র: MV = লভ্যাংশ% × FV ÷ কাঙ্ক্ষিত% = ${d} × ${F} ÷ ${r}।`,
      });
    },
  },
  {
    id: 'rate', lvl: 2, bn: 'কত শতাংশ স্টক',
    gen() {
      const x = pick(XS), y = pick(YS.filter((v) => v !== 100)), m = ri(10, 300), I = y * m, Y = x * m;
      return mk({
        en: `By investing ₹${f(I)} in a stock at ${y}, a man gets an annual income of ₹${f(Y)}. What percent stock is it?`,
        bn: `${y} দরে একটি স্টকে ₹${f(I)} বিনিয়োগ করে এক ব্যক্তি বছরে ₹${f(Y)} আয় পান। এটি কত শতাংশের স্টক?`,
        ans: x, unit: '%', wrong: [(100 * Y) / I, (Y * 100) / (I + y), x + 2],
        steps: [`কেনা স্টকের অভিহিত মূল্য = ${f(I)} × 100 ÷ ${y} = ₹${f(100 * m)}`, `₹${f(100 * m)} স্টকে আয় ₹${f(Y)}`, `শতাংশ = ${f(Y)} ÷ ${f(100 * m)} × 100`, `= ${x}%`],
        trick: `${f((100 * Y) / I)}% হলো বিনিয়োগের উপর আয়ের হার; স্টকের হার মাপা হয় অভিহিত মূল্যের উপর।`,
      });
    },
  },
  {
    id: 'brok', lvl: 2, bn: 'দালালি (Brokerage)',
    gen() {
      const x = pick(XS), y = pick(YS), b = pick([0.25, 0.5, 1]), S = 400 * ri(5, 100), buy = Math.random() < 0.5;
      const per = buy ? y + b : y - b, A = (S * per) / 100;
      return mk({
        en: buy ? `Find the cost of ₹${f(S)} of ${x}% stock at ${y}, brokerage being ${BL[b]}%.` : `Find the amount realised by selling ₹${f(S)} of ${x}% stock at ${y}, brokerage being ${BL[b]}%.`,
        bn: buy ? `${BL[b]}% দালালি দিয়ে ${y} দরে ₹${f(S)}-এর ${x}% স্টক কিনতে কত খরচ হবে?` : `${BL[b]}% দালালি দিয়ে ${y} দরে ₹${f(S)}-এর ${x}% স্টক বিক্রি করলে কত টাকা পাওয়া যাবে?`,
        ans: A, pre: '₹', wrong: [(S * (buy ? y - b : y + b)) / 100, (S * y) / 100, (S * x) / 100 + (S * y) / 100],
        steps: [`${BL[b]}% দালালি মানে প্রতি ₹100 স্টকে ₹${b}`, `${buy ? 'কেনার' : 'বেচার'} সময় ₹100 স্টকের দাম = ${y} ${buy ? '+' : '−'} ${b} = ₹${per}`, `₹${f(S)} স্টকের ${buy ? 'খরচ' : 'প্রাপ্তি'} = ${f(S)} ÷ 100 × ${per}`, `= ₹${f(A)}`],
        trick: 'কেনার সময় দালালি যোগ, বেচার সময় বিয়োগ। স্টকের শতাংশ (x%) এখানে লাগে না।',
      });
    },
  },
  {
    id: 'compare', lvl: 3, bn: 'কোন বিনিয়োগ ভালো',
    gen() {
      let a, b;
      if (Math.random() < 0.2) {
        const g = pick(SAME), i = ri(0, g.length - 1);
        let j; do { j = ri(0, g.length - 1); } while (j === i);
        a = g[i]; b = g[j];
      } else {
        do { a = [pick(XS), pick(YS)]; b = [pick(XS), pick(YS)]; } while (a[0] === b[0] || Math.abs((100 * a[0]) / a[1] - (100 * b[0]) / b[1]) < 0.1);
      }
      const ra = (100 * a[0]) / a[1], rb = (100 * b[0]) / b[1], c = a[0] * b[1] - b[0] * a[1];
      const sa = sname(...a), sb = sname(...b), eq = 'দুটোই সমান';
      const ans = c === 0 ? eq : c > 0 ? sa : sb;
      return mkS({
        en: `Which is the better investment: ${sa} or ${sb}?`,
        bn: `কোনটি ভালো বিনিয়োগ: ${sa} নাকি ${sb}?`,
        ans, wrong: [sa, sb, eq, 'বলা যাবে না'],
        steps: [`প্রথমটির আয়ের হার = ${a[0]} ÷ ${a[1]} × 100 = ${f(ra)}%`, `দ্বিতীয়টির আয়ের হার = ${b[0]} ÷ ${b[1]} × 100 = ${f(rb)}%`, c === 0 ? 'দুটো হার সমান' : `${f(Math.max(ra, rb))}% > ${f(Math.min(ra, rb))}%`, `উত্তর: ${ans}`],
        trick: `আড়গুণ করো: ${a[0]} × ${b[1]} = ${a[0] * b[1]}, ${b[0]} × ${a[1]} = ${b[0] * a[1]} — যেটা বড় সেটার হার বেশি।`,
      });
    },
  },
  {
    id: 'switch', lvl: 3, bn: 'স্টক বদলে আয়ের পরিবর্তন',
    gen() {
      let x1, y1, x2, y2, u, nw, d;
      do {
        x1 = pick(XS); y1 = pick(YS); x2 = pick(XS); y2 = pick(YS); u = ri(10, 200);
        nw = (u * y1 * x2) / y2; d = nw - u * x1;
      } while (x1 === x2 || !ok2(nw) || Math.abs(d) < 1);
      const S = 100 * u, P = u * y1, lab = (v) => `₹${f(Math.abs(v))} ${v > 0 ? 'increase' : 'decrease'}`;
      const w = u * (x2 - x1);
      return mkS({
        en: `A man sells ₹${f(S)} of ${x1}% stock at ${y1} and invests the proceeds in ${x2}% stock at ${y2}. Find the change in his annual income.`,
        bn: `এক ব্যক্তি ${y1} দরে ₹${f(S)}-এর ${x1}% স্টক বিক্রি করে সেই টাকা ${y2} দরে ${x2}% স্টকে বিনিয়োগ করলেন। তাঁর বার্ষিক আয়ের পরিবর্তন কত?`,
        ans: lab(d), wrong: [lab(-d), ...(w !== 0 && Math.abs(w - d) > 0.01 ? [lab(w), lab(-w)] : []), lab(2 * d), lab(d / 2), lab(-2 * d)],
        steps: [`পুরনো আয় = ${f(S)} × ${x1}/100 = ₹${f(u * x1)}`, `বিক্রির টাকা = ${f(S)} × ${y1}/100 = ₹${f(P)}`, `নতুন আয় = ${f(P)} × ${x2} ÷ ${y2} = ₹${f(nw)}`, `পরিবর্তন = ${f(nw)} − ${f(u * x1)} = ${f(d)}`, `উত্তর: ${lab(d)}`],
        trick: 'নতুন স্টক কেনা হয় বিক্রির টাকায় — পুরনো স্টকের অভিহিত মূল্যে নয়।',
      });
    },
  },
  {
    id: 'split', lvl: 3, bn: 'দুই স্টকে সমান আয়',
    gen() {
      let x1, y1, x2, y2, a, b;
      do {
        x1 = pick(XS); y1 = pick(YS); x2 = pick(XS); y2 = pick(YS);
        const g = gcd(x2 * y1, x1 * y2); a = (x2 * y1) / g; b = (x1 * y2) / g;
      } while (x1 === x2 || a === b || a + b > 60);
      const m = ri(Math.ceil(5000 / (a + b) / 10), Math.floor(300000 / (a + b) / 10)) * 10, T = (a + b) * m, I1 = a * m;
      return mk({
        en: `A man invests ₹${f(T)}, partly in ${x1}% stock at ${y1} and the rest in ${x2}% stock at ${y2}. If his incomes from both are equal, how much did he invest in the ${x1}% stock?`,
        bn: `এক ব্যক্তি ₹${f(T)}-এর কিছু অংশ ${y1} দরে ${x1}% স্টকে এবং বাকিটা ${y2} দরে ${x2}% স্টকে বিনিয়োগ করলেন। দুই থেকে আয় সমান হলে ${x1}% স্টকে কত বিনিয়োগ করেছিলেন?`,
        ans: I1, pre: '₹', wrong: [b * m, T / 2, (T * x1) / (x1 + x2)],
        steps: [`আয় সমান: I₁ × ${x1}/${y1} = I₂ × ${x2}/${y2}`, `I₁ : I₂ = ${x2} × ${y1} : ${x1} × ${y2} = ${x2 * y1} : ${x1 * y2} = ${a} : ${b}`, `I₁ = ${f(T)} × ${a}/${a + b}`, `= ₹${f(I1)}`],
        trick: 'অনুপাতটা উল্টো ভাবে বসে: প্রথম স্টকের বিনিয়োগের ভাগে দ্বিতীয় স্টকের হার (x₂) যায়।',
      });
    },
  },
  {
    id: 'quote', lvl: 1, bn: 'শতাংশ প্রিমিয়াম / ডিসকাউন্ট ও বাজারদর',
    gen() {
      let F, p, up, M;
      do { F = pick([10, 20, 25, 50, 100]); p = pick([4, 5, 10, 12, 15, 20, 25, 30, 40, 50]); up = Math.random() < 0.5; M = (F * (100 + (up ? p : -p))) / 100; } while (!ok2(M));
      const w = up ? 'premium' : 'discount', wb = up ? 'প্রিমিয়ামে' : 'ছাড়ে (discount)';
      if (Math.random() < 0.55) return mk({
        en: `A share of face value ₹${F} is quoted at ${p}% ${w}. Find its market value.`,
        bn: `₹${F} অভিহিত মূল্যের একটি শেয়ার ${p}% ${wb} পাওয়া যাচ্ছে। এর বাজারদর কত?`,
        ans: M, pre: '₹', wrong: [up ? F + p : F - p, (F * (100 + (up ? -p : p))) / 100, (F * p) / 100],
        steps: [`${p}% ${w} মানে FV-র ${p}% ${up ? 'বেশি' : 'কম'}`, `${w} = ${F} × ${p}/100 = ₹${f((F * p) / 100)}`, `MV = ${F} ${up ? '+' : '−'} ${f((F * p) / 100)}`, `= ₹${f(M)}`],
        trick: `"₹${p} premium" আর "${p}% premium" আলাদা — শতাংশ হলে FV-র শতাংশ নিতে হয়।`,
      });
      const lab = (q, u) => `${f(q)}% ${u ? 'premium' : 'discount'}`;
      return mkS({
        en: `A ₹${F} share is available in the market for ₹${f(M)}. At what percent premium or discount is it quoted?`,
        bn: `₹${F} মূল্যের একটি শেয়ার বাজারে ₹${f(M)}-তে পাওয়া যায়। এটি কত শতাংশ প্রিমিয়ামে বা ছাড়ে আছে?`,
        ans: lab(p, up), wrong: [lab(p, !up), lab((100 * Math.abs(M - F)) / M, up), lab(Math.abs(M - F), up), lab(p / 2, up)],
        steps: [`পার্থক্য = |${f(M)} − ${F}| = ₹${f(Math.abs(M - F))} (${up ? 'MV বেশি → premium' : 'MV কম → discount'})`, `শতাংশ = ${f(Math.abs(M - F))} ÷ ${F} × 100`, `= ${p}%`, `উত্তর: ${lab(p, up)}`],
        trick: 'প্রিমিয়াম/ডিসকাউন্ট শতাংশ মাপা হয় অভিহিত মূল্যের (FV) উপর, বাজারদরের উপর নয়।',
      });
    },
  },
  {
    id: 'invfromdiv', lvl: 1, bn: 'লভ্যাংশ থেকে শেয়ার সংখ্যা / বিনিয়োগ',
    gen() {
      const s = mv(), d = pick([5, 6, 8, 10, 12, 15, 20]), n = ri(5, 80) * 10, per1 = (s.F * d) / 100, X = n * per1;
      if (Math.random() < 0.5) return mk({
        en: `A company pays a ${d}% dividend on its ₹${s.F} shares. A man receives ₹${f(X)} as dividend. How many shares does he hold?`,
        bn: `একটি কোম্পানি ₹${s.F} মূল্যের শেয়ারে ${d}% লভ্যাংশ দেয়। এক ব্যক্তি লভ্যাংশ হিসেবে ₹${f(X)} পেলেন। তাঁর কাছে কয়টি শেয়ার আছে?`,
        ans: n, wrong: [(X * 100) / d, X / d, 2 * n],
        steps: [`1টি শেয়ারে লভ্যাংশ = ${s.F} × ${d}/100 = ₹${f(per1)}`, `শেয়ারের সংখ্যা = ${f(X)} ÷ ${f(per1)}`, `= ${n}টি`],
        trick: `${f((X * 100) / d)} হলো শেয়ারগুলোর মোট অভিহিত মূল্য — সংখ্যা পেতে আবার ₹${s.F} দিয়ে ভাগ করো।`,
      });
      return mk({
        en: `A man bought ₹${s.F} shares ${s.en} and received ₹${f(X)} as a ${d}% dividend. How much had he invested?`,
        bn: `এক ব্যক্তি ₹${s.F} মূল্যের শেয়ার ${s.bn} কিনে ${d}% হারে ₹${f(X)} লভ্যাংশ পেলেন। তিনি কত টাকা বিনিয়োগ করেছিলেন?`,
        ans: n * s.M, pre: '₹', wrong: [n * s.F, (X * 100) / d + s.p * 10, n * (s.F + s.F - s.M)].filter((v) => v !== n * s.M),
        steps: [`1টি শেয়ারে লভ্যাংশ = ${s.F} × ${d}/100 = ₹${f(per1)}`, `শেয়ারের সংখ্যা = ${f(X)} ÷ ${f(per1)} = ${n}`, s.line, `বিনিয়োগ = ${n} × ${s.M} = ₹${f(n * s.M)}`],
        trick: 'লভ্যাংশ থেকে সংখ্যা (FV দিয়ে), আর সংখ্যা থেকে বিনিয়োগ (MV দিয়ে) — দুই ধাপে দুই আলাদা দাম।',
      });
    },
  },
  {
    id: 'divrate', lvl: 2, bn: 'আয়ের হার থেকে লভ্যাংশের হার',
    gen() {
      let s, r, d;
      do { s = mv(); r = pick([4, 5, 6, 8, 10, 12, 15]); d = (r * s.M) / s.F; } while (s.m === 0 || !ok2(d) || d > 30 || d === r);
      return mk({
        en: `By buying ₹${s.F} shares ${s.en}, an investor gets ${r}% return on his investment. What rate of dividend does the company pay?`,
        bn: `₹${s.F} মূল্যের শেয়ার ${s.bn} কিনে একজন বিনিয়োগকারী বিনিয়োগের উপর ${r}% আয় পান। কোম্পানি কত শতাংশ লভ্যাংশ দেয়?`,
        ans: d, unit: '%', wrong: [r, (r * s.F) / s.M, r + (s.M - s.F)],
        steps: [s.line, `1টি শেয়ারে আয় = MV-র ${r}% = ${s.M} × ${r}/100 = ₹${f((s.M * r) / 100)}`, `লভ্যাংশের হার = আয় ÷ FV × 100 = ${f((s.M * r) / 100)} ÷ ${s.F} × 100`, `= ${f(d)}%`],
        trick: 'লভ্যাংশ% × FV = আয়ের হার × MV — দুই পাশের গুণফল সমান।',
      });
    },
  },
  {
    id: 'equiv', lvl: 2, bn: 'সমান আয়ের জন্য অন্য স্টকের দাম',
    gen() {
      let x1, y1, x2, y2;
      do { x1 = pick(XS); y1 = pick(YS); x2 = pick(XS); y2 = (y1 * x2) / x1; } while (x1 === x2 || !ok2(y2) || y2 < 50 || y2 > 200);
      return mk({
        en: `At what price should ${x2}% stock be bought so that the return is the same as from ${x1}% stock at ${y1}?`,
        bn: `${x2}% স্টক কত দামে কিনলে আয়ের হার ${y1} দরে ${x1}% স্টকের সমান হবে?`,
        ans: y2, pre: '₹', wrong: [(y1 * x1) / x2, y1 + (x2 - x1), y1],
        steps: [`${x1}% stock at ${y1}-এর আয়ের হার = ${x1} ÷ ${y1} × 100 = ${f((100 * x1) / y1)}%`, `${x2}% স্টকেও এই হার চাই: ${x2} ÷ y = ${x1} ÷ ${y1}`, `y = ${y1} × ${x2} ÷ ${x1}`, `= ₹${f(y2)}`],
        trick: 'আয়ের হার সমান মানে x ÷ y সমান — অর্থাৎ দাম স্টকের শতাংশের সাথে সমানুপাতে বাড়ে।',
      });
    },
  },
  {
    id: 'stockgain', lvl: 2, bn: 'স্টক কিনে বেচে লাভ-ক্ষতি',
    gen() {
      let y1, y2; do { y1 = pick(YS); y2 = pick(YS); } while (y1 === y2);
      const x = pick(XS), m = ri(10, 300), I = y1 * m, d = m * (y2 - y1);
      const lab = (v) => `₹${f(Math.abs(v))} ${v > 0 ? 'gain' : 'loss'}`;
      return mkS({
        en: `A man invested ₹${f(I)} in ${x}% stock at ${y1} and sold it when the price became ${y2}. Find his gain or loss (ignore the dividend).`,
        bn: `এক ব্যক্তি ${y1} দরে ${x}% স্টকে ₹${f(I)} বিনিয়োগ করে দাম ${y2} হলে বিক্রি করলেন। তাঁর লাভ বা ক্ষতি কত (লভ্যাংশ বাদ দিয়ে)?`,
        ans: lab(d), wrong: [lab(-d), lab((I * (y2 - y1)) / 100), lab(d + m * x), lab(2 * d), lab(-(I * (y2 - y1)) / 100), lab(m * x), lab(-d - m * x)],
        steps: [`কেনা স্টকের অভিহিত মূল্য = ${f(I)} × 100 ÷ ${y1} = ₹${f(100 * m)} (${m} একক)`, `বিক্রির টাকা = ${m} × ${y2} = ₹${f(m * y2)}`, `${d > 0 ? 'লাভ' : 'ক্ষতি'} = |${f(m * y2)} − ${f(I)}| = ₹${f(Math.abs(d))}`, `উত্তর: ${lab(d)}`],
        trick: 'একক সংখ্যা (বিনিয়োগ ÷ কেনার দর) বের করে, প্রতি এককে (y₂ − y₁) লাভ/ক্ষতি গুণ করো।',
      });
    },
  },
  {
    id: 'brokinc', lvl: 3, bn: 'দালালিসহ বিনিয়োগে আয়',
    gen() {
      const x = pick(XS), y = pick(YS), b = pick([0.25, 0.5, 1]), c = y + b, m = (b === 0.25 ? 4 : b === 0.5 ? 2 : 1) * ri(5, 120), I = c * m, Y = x * m;
      if (Math.random() < 0.55) return mk({
        en: `Find the annual income derived by investing ₹${f(I)} in ${x}% stock at ${y}, brokerage being ${BL[b]}%.`,
        bn: `${BL[b]}% দালালি দিয়ে ${y} দরে ${x}% স্টকে ₹${f(I)} বিনিয়োগ করলে বার্ষিক আয় কত?`,
        ans: Y, pre: '₹', wrong: [(I * x) / y, (I * x) / (y - b), (I * x) / 100],
        steps: [`দালালিসহ ₹100 স্টকের দাম = ${y} + ${b} = ₹${c}`, `কেনা একক = ${f(I)} ÷ ${c} = ${m}`, `আয় = ${m} × ${x}`, `= ₹${f(Y)}`],
        trick: 'কেনার সময় দালালি দামের সাথে যোগ হয়, তাই ভাগ করতে হয় (y + b) দিয়ে।',
      });
      return mk({
        en: `How much must be invested in ${x}% stock at ${y} to get an annual income of ₹${f(Y)}, brokerage being ${BL[b]}%?`,
        bn: `${BL[b]}% দালালি দিয়ে ${y} দরে ${x}% স্টক থেকে বছরে ₹${f(Y)} আয় পেতে কত বিনিয়োগ করতে হবে?`,
        ans: I, pre: '₹', wrong: [(Y * y) / x, (Y * (y - b)) / x, (Y * 100) / x],
        steps: [`প্রতি এককে আয় ₹${x} → একক দরকার = ${f(Y)} ÷ ${x} = ${m}`, `দালালিসহ এককের দাম = ${y} + ${b} = ₹${c}`, `বিনিয়োগ = ${m} × ${c}`, `= ₹${f(I)}`],
        trick: `${f((Y * 100) / x)} হলো স্টকের অভিহিত মূল্য; বিনিয়োগ = একক × (y + b)।`,
      });
    },
  },
  {
    id: 'twoshare', lvl: 3, bn: 'দুই স্টকে মোট আয় থেকে ভাগ',
    gen() {
      let x1, y1, x2, y2, m1, m2, r1, r2, r, T, Y;
      do {
        x1 = pick(XS); y1 = pick(YS); x2 = pick(XS); y2 = pick(YS); m1 = ri(5, 150); m2 = ri(5, 150);
        r1 = (100 * x1) / y1; r2 = (100 * x2) / y2; T = y1 * m1 + y2 * m2; Y = x1 * m1 + x2 * m2; r = (100 * Y) / T;
      } while (Math.abs(r1 - r2) < 0.5 || !ok2(r1) || !ok2(r2) || !ok2(r));
      const I1 = y1 * m1, I2 = y2 * m2;
      return mk({
        en: `A man invests ₹${f(T)}, partly in ${x1}% stock at ${y1} and the rest in ${x2}% stock at ${y2}. His total annual income is ₹${f(Y)}. How much did he invest in the ${x1}% stock?`,
        bn: `এক ব্যক্তি ₹${f(T)}-এর কিছু অংশ ${y1} দরে ${x1}% স্টকে এবং বাকিটা ${y2} দরে ${x2}% স্টকে বিনিয়োগ করলেন। মোট বার্ষিক আয় ₹${f(Y)}। ${x1}% স্টকে কত বিনিয়োগ করেছিলেন?`,
        ans: I1, pre: '₹', wrong: [I2, T / 2, (T * x1) / (x1 + x2)],
        steps: [`আয়ের হার: প্রথমটি ${x1} ÷ ${y1} × 100 = ${f(r1)}%, দ্বিতীয়টি ${x2} ÷ ${y2} × 100 = ${f(r2)}%`, `গড় হার = ${f(Y)} ÷ ${f(T)} × 100 = ${f(r)}%`, `মিশ্রণ (alligation): I₁ : I₂ = |${f(r)} − ${f(r2)}| : |${f(r1)} − ${f(r)}| = ${f(Math.abs(r - r2))} : ${f(Math.abs(r1 - r))}`, `I₁ = ${f(T)} × ${f(Math.abs(r - r2))} ÷ ${f(Math.abs(r1 - r2))}`, `= ₹${f(I1)}`],
        trick: `যাচাই: ${f(I1)} × ${x1}/${y1} + ${f(I2)} × ${x2}/${y2} = ${f(x1 * m1)} + ${f(x2 * m2)} = ₹${f(Y)}।`,
      });
    },
  },
  {
    id: 'ratioinv', lvl: 1, bn: 'অনুপাতে তিন জায়গায় বিনিয়োগে মোট লভ্যাংশ',
    gen() {
      let a, b, c, d1, d2, d3;
      do { a = ri(1, 6); b = ri(1, 6); c = ri(1, 8); d1 = pick([5, 8, 10, 12, 15, 20]); d2 = pick([6, 8, 10, 12, 15, 25]); d3 = pick([5, 10, 12, 18, 20, 25]); } while (new Set([a, b, c]).size < 2 || new Set([d1, d2, d3]).size < 3);
      const s = a + b + c, k = ri(1, Math.max(2, Math.floor(1000 / s))), T = 100 * s * k, p = [a, b, c].map((v) => 100 * v * k), ds = [d1, d2, d3], inc = p.reduce((acc, v, i) => acc + (v * ds[i]) / 100, 0);
      const rev = [c, b, a].map((v) => 100 * v * k).reduce((acc, v, i) => acc + (v * ds[i]) / 100, 0);
      return mk({
        en: `A man invests ₹${f(T)} in the shares of three companies in the ratio ${a} : ${b} : ${c}. They pay dividends of ${d1}%, ${d2}% and ${d3}% on his investment respectively. Find his total annual dividend income.`,
        bn: `এক ব্যক্তি ₹${f(T)} তিনটি কোম্পানির শেয়ারে ${a} : ${b} : ${c} অনুপাতে বিনিয়োগ করলেন। বিনিয়োগের উপর লভ্যাংশ যথাক্রমে ${d1}%, ${d2}% ও ${d3}%। মোট বার্ষিক লভ্যাংশ কত?`,
        ans: inc, pre: '₹', wrong: [(T * (d1 + d2 + d3)) / 300, rev, (T * Math.max(d1, d2, d3)) / 100],
        steps: [`মোট ভাগ = ${a} + ${b} + ${c} = ${s}; 1 ভাগ = ${f(T)} ÷ ${s} = ₹${f(100 * k)}`, `বিনিয়োগ: ₹${f(p[0])}, ₹${f(p[1])}, ₹${f(p[2])}`, `লভ্যাংশ = ${f((p[0] * d1) / 100)} + ${f((p[1] * d2) / 100)} + ${f((p[2] * d3) / 100)}`, `= ₹${f(inc)}`],
        trick: 'হারগুলোর সাধারণ গড় নিলে ভুল — প্রতিটা ভাগে তার নিজের হার।',
      });
    },
  },
  {
    id: 'totalret', lvl: 3, bn: 'লভ্যাংশ পেয়ে বেচা: মোট লাভ ও আয়ের হার',
    gen() {
      let F, M1, M2, d, n, g, pct;
      do {
        F = pick([10, 20, 50, 100]); M1 = F + pick([-1, 0, 1, 2, 3, 5]) * F / 10; M2 = M1 + pick([-2, -1, 1, 2, 3, 4]) * F / 20; d = pick([5, 8, 10, 12, 15, 20]); n = ri(2, 40) * 10;
        g = n * ((F * d) / 100 + M2 - M1); pct = (100 * g) / (n * M1);
      } while (g <= 0 || M2 === M1 || !Number.isInteger(n * M2) || !Number.isInteger(n * M1) || !Number.isInteger(g));
      const div = (n * F * d) / 100, cap = n * (M2 - M1), askP = Math.random() < 0.45 && Math.abs(pct * 100 - Math.round(pct * 100)) < 1e-6;
      const st = [`লভ্যাংশ = ${n} × ${F} × ${d}/100 = ₹${f(div)}`, `${cap >= 0 ? 'দামে লাভ' : 'দামে ক্ষতি'} = ${n} × (${f(M2)} − ${f(M1)}) = ₹${f(Math.abs(cap))}`, `মোট লাভ = ${f(div)} ${cap >= 0 ? '+' : '−'} ${f(Math.abs(cap))} = ₹${f(g)}`];
      const head = `A man bought ${n} shares of face value ₹${F} each at ₹${f(M1)} per share. After receiving ${d === 8 ? "an" : "a"} ${d}% dividend, he sold all of them at ₹${f(M2)} per share.`;
      const headB = `এক ব্যক্তি ₹${F} অভিহিত মূল্যের ${n}টি শেয়ার ₹${f(M1)} দরে কিনলেন। ${d}% লভ্যাংশ পাওয়ার পর সব শেয়ার ₹${f(M2)} দরে বেচে দিলেন।`;
      if (askP) return mk({
        en: `${head} Find his total gain as a percentage of his investment.`, bn: `${headB} বিনিয়োগের উপর মোট লাভ কত শতাংশ?`,
        ans: pct, unit: '%', wrong: [d, (100 * g) / (n * F), (100 * div) / (n * M1)],
        steps: [...st, `বিনিয়োগ = ${n} × ${f(M1)} = ₹${f(n * M1)}`, `লাভ% = ${f(g)} ÷ ${f(n * M1)} × 100 = ${f(pct)}%`],
        trick: 'লাভ% বিনিয়োগের (MV) উপর, FV-র উপর নয়; আর লভ্যাংশ + দামের লাভ দুটোই ধরতে হয়।',
      });
      return mk({
        en: `${head} Find his total gain.`, bn: `${headB} তাঁর মোট লাভ কত?`,
        ans: g, pre: '₹', wrong: [Math.abs(cap), div, (n * M1 * d) / 100 + cap],
        steps: st,
        trick: 'লভ্যাংশ সবসময় FV-র উপর; কেনা-বেচার লাভ MV-র পার্থক্যে — দুটো আলাদা হিসাব করে যোগ।',
      });
    },
  },
];

const lessons = [
  {
    t: 'শেয়ার: অভিহিত মূল্য ও বাজারদর', lvl: 1, drill: ['count', 'quote'],
    points: [
      'অভিহিত মূল্য (Face Value, FV): শেয়ারের গায়ে লেখা দাম, যেমন ₹10 বা ₹100। এটা বদলায় না।',
      'বাজারদর (Market Value, MV): বাজারে যে দামে কেনাবেচা হয়।',
      'MV = FV হলে "at par", MV > FV হলে "at premium", MV < FV হলে "at discount"।',
      '"₹p premium" মানে MV = FV + p; "p% premium" মানে MV = FV × (100 + p)/100।',
      'কেনা-বেচার হিসাব সবসময় MV-তে হয়।',
    ],
    table: [['at par', 'MV = FV'], ['₹p premium', 'MV = FV + p'], ['₹p discount', 'MV = FV − p'], ['p% premium', 'MV = FV × (100 + p)/100']],
    formula: ['No. of shares = Investment ÷ MV', 'MV = FV + premium = FV − discount', 'MV at p% premium = FV × (100 + p) ÷ 100'],
    exs: [
      { q: '₹10-এর শেয়ার ₹2 প্রিমিয়ামে। ₹6,000-তে কয়টি শেয়ার?', steps: ['MV = 10 + 2 = ₹12', 'সংখ্যা = 6000 ÷ 12', '= 500টি'] },
      { q: '₹50-এর শেয়ার 20% প্রিমিয়ামে। বাজারদর কত?', steps: ['প্রিমিয়াম = 50 × 20/100 = ₹10', 'MV = 50 + 10', '= ₹60'] },
    ],
  },
  {
    t: 'লভ্যাংশ ও আয়', lvl: 1, drill: ['div', 'invfromdiv', 'ratioinv'],
    points: [
      'লভ্যাংশ (Dividend) কোম্পানি দেয় অভিহিত মূল্যের উপর শতাংশ হিসেবে।',
      'কত দামে কেনা হয়েছে তাতে লভ্যাংশ বদলায় না।',
      'লভ্যাংশ থেকে শেয়ারের সংখ্যা: মোট লভ্যাংশ ÷ (1টি শেয়ারের লভ্যাংশ)।',
    ],
    formula: ['Dividend per share = FV × d ÷ 100', 'Annual income = No. of shares × FV × d ÷ 100'],
    exs: [
      { q: '₹100-এর 50টি শেয়ার ₹125 দরে কেনা, লভ্যাংশ 10%। বার্ষিক আয়?', steps: ['1টিতে লভ্যাংশ = 100 × 10/100 = ₹10', 'আয় = 50 × 10', '= ₹500 (₹125 দামটা এখানে লাগে না)'] },
      { q: '₹20-এর শেয়ারে 15% লভ্যাংশে মোট ₹900 পেলে শেয়ার কয়টি?', steps: ['1টিতে লভ্যাংশ = 20 × 15/100 = ₹3', 'সংখ্যা = 900 ÷ 3', '= 300টি'] },
    ],
  },
  {
    t: 'আয়ের হার (Yield) — তিন দিক থেকে', lvl: 2, drill: ['yield', 'mvneed', 'divrate'],
    points: [
      'আয়ের হার মাপা হয় বিনিয়োগের (MV) উপর: yield = আয় ÷ বিনিয়োগ × 100।',
      'এক শেয়ারের হিসাবেই কাজ চলে: yield × MV = d × FV।',
      'এই একটা সম্পর্ক থেকে তিনটে প্রশ্ন: yield, দরকারি MV, অথবা লভ্যাংশের হার।',
      'premium-এ কিনলে yield < d; discount-এ কিনলে yield > d।',
    ],
    formula: ['Yield % = d × FV ÷ MV', 'MV = d × FV ÷ Yield', 'd = Yield × MV ÷ FV'],
    exs: [
      { q: '₹50-এর শেয়ারে 12% লভ্যাংশ। 10% আয় পেতে কত দামে কিনতে হবে?', steps: ['1টিতে আয় = 50 × 12/100 = ₹6', 'MV × 10/100 = 6', 'MV = ₹60'] },
      { q: '₹20-এর শেয়ার ₹25-এ কিনে 8% আয় হলে লভ্যাংশ কত শতাংশ?', steps: ['আয় = 25 × 8/100 = ₹2 প্রতি শেয়ারে', 'd = 2 ÷ 20 × 100', '= 10%'] },
    ],
  },
  {
    t: 'স্টকের ভাষা: "x% stock at y"', lvl: 2, drill: ['sinc', 'invneed', 'rate'],
    points: [
      'স্টকের অভিহিত মূল্য সাধারণত ₹100-এর এককে ধরা হয়।',
      '"8% stock at 96" মানে: ₹96 দিলে ₹100-এর স্টক (1 একক), যা থেকে বছরে ₹8 আয়।',
      'একক পদ্ধতি: একক = বিনিয়োগ ÷ y; আয় = একক × x।',
      '"₹2,400 stock" মানে অভিহিত মূল্য ₹2,400; "₹2,400 invested" মানে খরচ করা টাকা ₹2,400। দুটো আলাদা।',
    ],
    formula: ['Income = Investment × x ÷ y', 'Investment = Income × y ÷ x', 'Yield % = 100x ÷ y', 'Stock (FV) bought = Investment × 100 ÷ y'],
    exs: [
      { q: '9% stock at 108-এ ₹5,400 বিনিয়োগে আয় কত?', steps: ['একক = 5400 ÷ 108 = 50', 'আয় = 50 × 9', '= ₹450'] },
      { q: '8% stock at 96 থেকে বছরে ₹600 পেতে কত বিনিয়োগ?', steps: ['একক দরকার = 600 ÷ 8 = 75', 'বিনিয়োগ = 75 × 96', '= ₹7,200'] },
    ],
  },
  {
    t: 'দালালি (Brokerage)', lvl: 2, drill: ['brok', 'brokinc'],
    points: [
      'দালাল প্রতি ₹100 স্টকে কিছু টাকা নেয়: "1/4% brokerage" মানে ₹100 স্টকে ₹0.25।',
      'কেনার সময় দালালি দামের সাথে যোগ হয়: একক দাম = y + b।',
      'বেচার সময় দালালি দাম থেকে বাদ যায়: একক প্রাপ্তি = y − b।',
      'দালালিসহ কিনলে একক কম পাওয়া যায়, তাই আয় ও আয়ের হার একটু কমে।',
    ],
    formula: ['Buying cost per ₹100 stock = y + b', 'Selling proceeds per ₹100 stock = y − b', 'Income with brokerage = Investment × x ÷ (y + b)'],
    exs: [
      { q: '96 দরে ₹4,000-এর স্টক কেনা, দালালি 1/2%। খরচ?', steps: ['₹100 স্টকের দাম = 96 + 0.5 = 96.5', '4000 ÷ 100 = 40 একক', 'খরচ = 40 × 96.5 = ₹3,860'] },
      { q: '1/2% দালালিতে 10% stock at 96-এ ₹4,825 বিনিয়োগ। আয়?', steps: ['একক দাম = 96.5', 'একক = 4825 ÷ 96.5 = 50', 'আয় = 50 × 10 = ₹500'] },
    ],
  },
  {
    t: 'তুলনা, সমান আয়ের দাম ও কেনা-বেচায় লাভ', lvl: 3, drill: ['compare', 'equiv', 'stockgain', 'totalret'],
    points: [
      'দুই স্টকের মধ্যে যার x ÷ y বেশি সেটাই ভালো; দ্রুত: আড়গুণ x₁ × y₂ বনাম x₂ × y₁।',
      'সমান আয়ের জন্য: x₁/y₁ = x₂/y₂ → y₂ = y₁ × x₂ ÷ x₁।',
      'কিনে বেচলে লাভ/ক্ষতি = একক × (বেচার দর − কেনার দর); লভ্যাংশ আলাদা হিসাব।',
    ],
    formula: ['Better stock: larger x ÷ y', 'Equal return: y₂ = y₁ × x₂ ÷ x₁', 'Gain = Units × (y₂ − y₁)'],
    exs: [
      { q: 'কোনটি ভালো: 7% stock at 84 নাকি 9% stock at 120?', steps: ['আড়গুণ: 7 × 120 = 840, 9 × 84 = 756', '840 > 756 → প্রথমটির হার বেশি', 'হার: 8.33% বনাম 7.5% → 7% stock at 84 ভালো'] },
      { q: '9% stock-এ কত দাম হলে 12% stock at 120-এর সমান আয়ের হার?', steps: ['12 ÷ 120 = 9 ÷ y', 'y = 120 × 9 ÷ 12', '= ₹90'] },
    ],
  },
  {
    t: 'স্টক বদল ও দুই স্টকে ভাগ', lvl: 3, drill: ['switch', 'split', 'twoshare'],
    points: [
      'স্টক বদল: পুরনো স্টক বেচার টাকা = একক × y₁; সেই টাকায় নতুন স্টক কেনা হয়।',
      'আয়ের পরিবর্তন = নতুন আয় − পুরনো আয়।',
      'দুই স্টকে সমান আয়: I₁ : I₂ = x₂y₁ : x₁y₂ (হার উল্টো দিকে বসে)।',
      'মোট আয় দেওয়া থাকলে মিশ্রণ (alligation): গড় হার = মোট আয় ÷ মোট বিনিয়োগ × 100, তারপর I₁ : I₂ = (r − r₂) : (r₁ − r)।',
    ],
    formula: ['Equal income: I₁ : I₂ = x₂y₁ : x₁y₂', 'Alligation: I₁ : I₂ = (r − r₂) : (r₁ − r)'],
    exs: [
      { q: '₹4,000-এর 8% stock 96 দরে বেচে 12% stock at 120-এ বিনিয়োগ। আয়ের পরিবর্তন?', steps: ['পুরনো আয় = 4000 × 8/100 = ₹320; বিক্রির টাকা = 40 × 96 = ₹3,840', 'নতুন আয় = 3840 × 12 ÷ 120 = ₹384', 'পরিবর্তন = 384 − 320 = ₹64 বৃদ্ধি'] },
      { q: '₹15,500 ভাগ করে 9% stock at 96 ও 12% stock at 120-এ রাখলে আয় সমান। প্রথমটিতে কত?', steps: ['I₁ : I₂ = 12 × 96 : 9 × 120 = 1152 : 1080 = 16 : 15', 'I₁ = 15500 × 16/31 = ₹8,000', 'যাচাই: 8000 × 9/96 = 750 = 7500 × 12/120'] },
      { q: '₹14,000-এর কিছু 5% stock at 80-এ, বাকি 8% stock at 100-এ; মোট আয় ₹980। প্রথমটিতে কত?', steps: ['হার: 6.25% ও 8%; গড় = 980 ÷ 14000 × 100 = 7%', 'I₁ : I₂ = (8 − 7) : (7 − 6.25) = 1 : 0.75 = 4 : 3', 'I₁ = 14000 × 4/7 = ₹8,000'] },
    ],
  },
];

const calcs = [
  {
    id: 'stock', name: 'স্টকে আয় ও আয়ের হার', fields: [{ k: 'i', l: 'বিনিয়োগ (₹)', d: 5400 }, { k: 'x', l: 'স্টকের হার x (%)', d: 9 }, { k: 'y', l: 'বাজারদর y (₹100 স্টকের)', d: 108 }],
    run: ({ i, x, y }) => {
      if (!(i > 0 && x > 0 && y > 0)) return null;
      const inc = (i * x) / y;
      return { ans: `আয় ₹${f(inc)}, আয়ের হার ${f((100 * x) / y)}%`, steps: [`কেনা স্টক = ${f(i)} × 100 ÷ ${f(y)} = ₹${f((i * 100) / y)} (অভিহিত মূল্য)`, `আয় = ${f(i)} × ${f(x)} ÷ ${f(y)} = ₹${f(inc)}`, `আয়ের হার = ${f(x)} ÷ ${f(y)} × 100 = ${f((100 * x) / y)}%`] };
    },
  },
  {
    id: 'share', name: 'শেয়ার: সংখ্যা, আয়, হার', fields: [{ k: 'i', l: 'বিনিয়োগ (₹)', d: 6250 }, { k: 'fv', l: 'অভিহিত মূল্য FV (₹)', d: 100 }, { k: 'mv', l: 'বাজারদর MV (₹)', d: 125 }, { k: 'd', l: 'লভ্যাংশ (%)', d: 10 }],
    run: ({ i, fv, mv: M, d }) => {
      if (!(i > 0 && fv > 0 && M > 0 && d >= 0)) return null;
      const n = i / M, inc = (n * fv * d) / 100;
      return { ans: `${f(n)}টি শেয়ার, আয় ₹${f(inc)}, হার ${f((d * fv) / M)}%`, steps: [`শেয়ারের সংখ্যা = ${f(i)} ÷ ${f(M)} = ${f(n)}`, `1টিতে আয় = ${f(fv)} × ${f(d)}/100 = ₹${f((fv * d) / 100)}`, `মোট আয় = ${f(n)} × ${f((fv * d) / 100)} = ₹${f(inc)}`, `আয়ের হার = ${f(inc)} ÷ ${f(i)} × 100 = ${f((d * fv) / M)}%`] };
    },
  },
  {
    id: 'brok', name: 'দালালিসহ কেনা-বেচা', fields: [{ k: 's', l: 'স্টকের অভিহিত মূল্য (₹)', d: 4000 }, { k: 'y', l: 'বাজারদর (₹100 স্টকের)', d: 96 }, { k: 'b', l: 'দালালি (%)', d: 0.5 }],
    run: ({ s, y, b }) => {
      if (!(s > 0 && y > 0 && b >= 0 && y > b)) return null;
      return { ans: `কেনার খরচ ₹${f((s * (y + b)) / 100)}, বেচার প্রাপ্তি ₹${f((s * (y - b)) / 100)}`, steps: [`একক = ${f(s)} ÷ 100 = ${f(s / 100)}`, `কেনা: ${f(s / 100)} × (${f(y)} + ${f(b)}) = ₹${f((s * (y + b)) / 100)}`, `বেচা: ${f(s / 100)} × (${f(y)} − ${f(b)}) = ₹${f((s * (y - b)) / 100)}`] };
    },
  },
  {
    id: 'mvneed', name: 'কাঙ্ক্ষিত আয়ের হারে বাজারদর', fields: [{ k: 'fv', l: 'অভিহিত মূল্য FV (₹)', d: 50 }, { k: 'd', l: 'লভ্যাংশ (%)', d: 12 }, { k: 'r', l: 'কাঙ্ক্ষিত আয়ের হার (%)', d: 10 }],
    run: ({ fv, d, r }) => {
      if (!(fv > 0 && d > 0 && r > 0)) return null;
      const M = (d * fv) / r;
      return { ans: `₹${f(M)} প্রতি শেয়ার`, steps: [`1টিতে আয় = ${f(fv)} × ${f(d)}/100 = ₹${f((fv * d) / 100)}`, `MV × ${f(r)}/100 = ${f((fv * d) / 100)}`, `MV = ${f(d)} × ${f(fv)} ÷ ${f(r)} = ₹${f(M)}`] };
    },
  },
  {
    id: 'switch', name: 'স্টক বদলে আয়ের পরিবর্তন', fields: [{ k: 's', l: 'পুরনো স্টকের অভিহিত মূল্য (₹)', d: 4000 }, { k: 'x1', l: 'পুরনো স্টক x₁ (%)', d: 8 }, { k: 'y1', l: 'বেচার দর y₁', d: 96 }, { k: 'x2', l: 'নতুন স্টক x₂ (%)', d: 12 }, { k: 'y2', l: 'কেনার দর y₂', d: 120 }],
    run: ({ s, x1, y1, x2, y2 }) => {
      if (!(s > 0 && x1 > 0 && y1 > 0 && x2 > 0 && y2 > 0)) return null;
      const old = (s * x1) / 100, P = (s * y1) / 100, nw = (P * x2) / y2, d = nw - old;
      return { ans: `₹${f(Math.abs(d))} ${d >= 0 ? 'বৃদ্ধি' : 'হ্রাস'}`, steps: [`পুরনো আয় = ${f(s)} × ${f(x1)}/100 = ₹${f(old)}`, `বিক্রির টাকা = ${f(s)} × ${f(y1)}/100 = ₹${f(P)}`, `নতুন আয় = ${f(P)} × ${f(x2)} ÷ ${f(y2)} = ₹${f(nw)}`, `পরিবর্তন = ${f(nw)} − ${f(old)} = ${f(d)}`] };
    },
  },
];

const notes = {
  concept: [
    'শেয়ার মানে কোম্পানির মালিকানার ছোট অংশ। প্রতিটি শেয়ারের গায়ে লেখা দাম = অভিহিত মূল্য (FV); বাজারে কেনাবেচার দাম = বাজারদর (MV)।',
    'MV = FV হলে at par, MV > FV হলে premium, MV < FV হলে discount।',
    'মূল mental model: টাকা খরচ হয় MV-তে, কিন্তু লভ্যাংশ আসে FV-র উপর। প্রায় সব প্রশ্ন এই দুই দামের গুলিয়ে ফেলার ফাঁদ।',
    'এক শেয়ারের হিসাবেই সব: লভ্যাংশ = FV × d/100, খরচ = MV, আয়ের হার (yield) = লভ্যাংশ ÷ MV × 100।',
    'তাই yield × MV = d × FV — এই একটা সমীকরণ থেকে yield, MV বা d যে কোনোটা বের হয়।',
    'স্টক (stock) ₹100-এর এককে: "x% stock at y" মানে ₹y দিলে ₹100 FV-র স্টক, তাতে বছরে ₹x আয়।',
    'একক পদ্ধতি: একক = বিনিয়োগ ÷ y, আয় = একক × x, স্টকের FV = একক × 100।',
    '"₹2,400 stock" = FV ₹2,400; "₹2,400 invested" = খরচ ₹2,400। প্রশ্নের এই শব্দটাই আসল ফারাক।',
    'দালালি (brokerage) প্রতি ₹100 FV-তে: কেনায় দামের সাথে যোগ (y + b), বেচায় দাম থেকে বাদ (y − b)।',
    'দুই বিনিয়োগ তুলনা = দুই yield তুলনা: x₁/y₁ বনাম x₂/y₂ (আড়গুণ)।',
  ],
  patterns: [
    { name: 'বাজারদর ও শেয়ারের সংখ্যা', identify: 'দেখলেই বুঝবে: "shares of ₹F at ₹p premium/discount; how many for ₹X"।', method: ['MV = FV ± p', 'সংখ্যা = বিনিয়োগ ÷ MV'], trap: 'FV দিয়ে ভাগ করলে ভুল।', ex: { q: '₹20-এর শেয়ার ₹4 ছাড়ে পাওয়া যায়। ₹4,800-তে কয়টি?', steps: ['MV = 20 − 4 = ₹16', 'সংখ্যা = 4800 ÷ 16', '= 300টি'] }, types: ['count'] },
    { name: 'শতাংশ প্রিমিয়াম/ডিসকাউন্ট', identify: 'দেখলেই বুঝবে: "quoted at 12% discount" বা "₹F share available for ₹M — at what % premium"।', method: ['প্রিমিয়াম/ডিসকাউন্ট = FV × p/100', 'MV = FV ± সেটা', 'উল্টো: p = |MV − FV| ÷ FV × 100'], trap: '"₹p premium" আর "p% premium" আলাদা।', ex: { q: '₹25-এর শেয়ার 12% ছাড়ে। বাজারদর?', steps: ['ছাড় = 25 × 12/100 = ₹3', 'MV = 25 − 3', '= ₹22'] }, types: ['quote'] },
    { name: 'লভ্যাংশ থেকে আয়', identify: 'দেখলেই বুঝবে: "n shares of ₹F bought at ₹M; dividend d%; find income"।', method: ['1 শেয়ারে লভ্যাংশ = FV × d/100', 'আয় = n × সেটা (MV লাগে না)'], ex: { q: '₹50-এর 80টি শেয়ার ₹62 দরে কেনা, লভ্যাংশ 12%। বার্ষিক আয়?', steps: ['1টিতে = 50 × 12/100 = ₹6', 'আয় = 80 × 6', '= ₹480'] }, types: ['div'] },
    { name: 'লভ্যাংশ থেকে শেয়ার সংখ্যা / বিনিয়োগ', identify: 'দেখলেই বুঝবে: "receives ₹X as dividend; how many shares / how much invested"।', method: ['সংখ্যা = মোট লভ্যাংশ ÷ (FV × d/100)', 'বিনিয়োগ = সংখ্যা × MV'], ex: { q: '₹20-এর শেয়ারে 15% লভ্যাংশে ₹900 পাওয়া গেল; শেয়ার ₹24 দরে কেনা। বিনিয়োগ?', steps: ['1টিতে লভ্যাংশ = ₹3 → সংখ্যা = 300', 'বিনিয়োগ = 300 × 24', '= ₹7,200'] }, types: ['invfromdiv'] },
    { name: 'অনুপাতে কয়েক জায়গায় বিনিয়োগ', identify: 'দেখলেই বুঝবে: "invests ₹X in ratio a : b : c, dividends p%, q%, r% on investment"।', method: ['অনুপাতে ভাগ করো', 'প্রতি ভাগে নিজের হার', 'যোগ করো'], trap: 'হারগুলোর গড় নিলে ভুল।', ex: { q: '₹30,000 তিনটি কোম্পানিতে 2 : 3 : 5 অনুপাতে, বিনিয়োগের উপর লভ্যাংশ 10%, 12%, 8%। মোট আয়?', steps: ['ভাগ: 6000, 9000, 15000', 'আয় = 600 + 1080 + 1200', '= ₹2,880'] }, types: ['ratioinv'] },
    { name: 'স্টকে বিনিয়োগ থেকে আয়', identify: 'দেখলেই বুঝবে: "income from investing ₹X in x% stock at y"।', method: ['একক = X ÷ y', 'আয় = একক × x'], ex: { q: '10% stock at 125-এ ₹7,500 বিনিয়োগে আয়?', steps: ['একক = 7500 ÷ 125 = 60', 'আয় = 60 × 10', '= ₹600'] }, types: ['sinc'] },
    { name: 'নির্দিষ্ট আয়ের জন্য বিনিয়োগ', identify: 'দেখলেই বুঝবে: "how much to invest in x% stock at y to get ₹I"।', method: ['একক দরকার = I ÷ x', 'বিনিয়োগ = একক × y'], trap: 'I × 100/x হলো FV, বিনিয়োগ নয়।', ex: { q: '6% stock at 90 থেকে বছরে ₹480 পেতে কত বিনিয়োগ?', steps: ['একক = 480 ÷ 6 = 80', 'বিনিয়োগ = 80 × 90', '= ₹7,200'] }, types: ['invneed'] },
    { name: 'আয়ের হার (yield)', identify: 'দেখলেই বুঝবে: "rate of interest/return obtained by investing in …"।', method: ['স্টক: yield = x/y × 100', 'শেয়ার: yield = d × FV/MV'], ex: { q: '₹10-এর শেয়ারে 15% লভ্যাংশ, দর ₹12.50। yield?', steps: ['1টিতে আয় = ₹1.50', 'yield = 1.5/12.5 × 100', '= 12%'] }, types: ['yield'] },
    { name: 'কাঙ্ক্ষিত yield-এর জন্য বাজারদর', identify: 'দেখলেই বুঝবে: "at what price should he buy to get r% on his money"।', method: ['1টিতে আয় = FV × d/100', 'MV × r/100 = সেই আয়'], shortcut: 'MV = d × FV/r', ex: { q: '₹100-এর শেয়ারে 9% লভ্যাংশ। 12% আয় পেতে কত দামে কিনবে?', steps: ['MV = 9 × 100/12', '= ₹75'] }, types: ['mvneed'] },
    { name: 'yield থেকে লভ্যাংশের হার', identify: 'দেখলেই বুঝবে: "buying ₹F shares at ₹M gives r% return; find dividend rate"।', method: ['1টিতে আয় = MV × r/100', 'd = আয় ÷ FV × 100'], ex: { q: '₹50-এর শেয়ার ₹60-এ কিনে 10% আয়। লভ্যাংশ কত %?', steps: ['আয় = 60 × 10/100 = ₹6', 'd = 6/50 × 100', '= 12%'] }, types: ['divrate'] },
    { name: 'কত শতাংশ স্টক', identify: 'দেখলেই বুঝবে: "investing ₹X in a stock at y gives income ₹I; what % stock"।', method: ['FV = X × 100/y', 'x = I ÷ FV × 100'], trap: 'I/X × 100 হলো yield, স্টকের % নয়।', ex: { q: '96 দরে ₹9,600 বিনিয়োগে আয় ₹800। কত % স্টক?', steps: ['FV = 9600 × 100/96 = ₹10,000', 'x = 800/10000 × 100', '= 8%'] }, types: ['rate'] },
    { name: 'দালালিসহ কেনা-বেচা', identify: 'দেখলেই বুঝবে: "brokerage 1/4%" + cost বা amount realised।', method: ['কেনা: প্রতি ₹100 FV-তে y + b', 'বেচা: y − b', 'মোট = (FV/100) × সেটা'], ex: { q: '104 দরে ₹5,000 স্টক, দালালি 1/4%। কেনার খরচ ও বেচার প্রাপ্তি?', steps: ['একক = 50', 'কেনা = 50 × 104.25 = ₹5,212.50', 'বেচা = 50 × 103.75 = ₹5,187.50'] }, types: ['brok'] },
    { name: 'দালালিসহ বিনিয়োগে আয়', identify: 'দেখলেই বুঝবে: "income by investing ₹X in x% stock at y, brokerage b%"।', method: ['একক দাম = y + b', 'একক = X ÷ (y + b)', 'আয় = একক × x'], ex: { q: '9% stock at 97, দালালি 1%। ₹4,900 বিনিয়োগে আয়?', steps: ['একক দাম = 98', 'একক = 4900 ÷ 98 = 50', 'আয় = 50 × 9 = ₹450'] }, types: ['brokinc'] },
    { name: 'কোন বিনিয়োগ ভালো', identify: 'দেখলেই বুঝবে: "which is better: x₁% stock at y₁ or x₂% stock at y₂"।', method: ['দুই yield: x/y', 'আড়গুণ: x₁y₂ বনাম x₂y₁ — যেটা বড় সেটার yield বেশি'], ex: { q: 'কোনটি ভালো: 5% stock at 80 নাকি 6% stock at 90?', steps: ['5 × 90 = 450, 6 × 80 = 480', '480 > 450 → দ্বিতীয়টির yield বেশি', 'yield: 6.25% বনাম 6.67% → 6% stock at 90'] }, types: ['compare'] },
    { name: 'সমান আয়ের জন্য অন্য স্টকের দাম', identify: 'দেখলেই বুঝবে: "at what price should x₂% stock be bought to give same return as x₁% at y₁"।', method: ['x₁/y₁ = x₂/y₂', 'y₂ = y₁ × x₂/x₁'], ex: { q: '8% stock at 120-এর সমান আয়ে 10% stock-এর দাম?', steps: ['y = 120 × 10/8', '= ₹150'] }, types: ['equiv'] },
    { name: 'স্টক কিনে-বেচে লাভ', identify: 'দেখলেই বুঝবে: "invested ₹X at y₁ and sold at y₂ — gain/loss"।', method: ['একক = X ÷ y₁', 'লাভ/ক্ষতি = একক × (y₂ − y₁)'], ex: { q: '8% stock-এ 96 দরে ₹9,600 বিনিয়োগ, 102 দরে বিক্রি। লাভ?', steps: ['একক = 100', 'লাভ = 100 × 6', '= ₹600'] }, types: ['stockgain'] },
    { name: 'লভ্যাংশসহ মোট লাভ ও লাভ%', identify: 'দেখলেই বুঝবে: "bought at ₹M₁, received d% dividend, sold at ₹M₂ — total gain / % return"।', method: ['লভ্যাংশ = n × FV × d/100', 'দামে লাভ = n × (M₂ − M₁)', 'মোট = যোগফল; % = মোট ÷ (n × M₁) × 100'], ex: { q: '₹10-এর 200টি শেয়ার ₹12.50 দরে কেনা; 15% লভ্যাংশের পর ₹13 দরে বিক্রি। মোট লাভ%?', steps: ['লভ্যাংশ = 200 × 1.5 = ₹300', 'দামে লাভ = 200 × 0.5 = ₹100', 'মোট ₹400; % = 400/2500 × 100 = 16%'] }, types: ['totalret'] },
    { name: 'স্টক বদল করে আয়ের পরিবর্তন', identify: 'দেখলেই বুঝবে: "sells ₹S of x₁% stock at y₁ and invests proceeds in x₂% at y₂"।', method: ['পুরনো আয় = S × x₁/100', 'বিক্রির টাকা = S × y₁/100', 'নতুন আয় = বিক্রির টাকা × x₂/y₂; পার্থক্য নাও'], ex: { q: '₹5,000-এর 6% stock 90 দরে বেচে 9% stock at 100-এ রাখা হলো। আয়ের পরিবর্তন?', steps: ['পুরনো আয় = ₹300; বিক্রির টাকা = ₹4,500', 'নতুন আয় = 4500 × 9/100 = ₹405', 'বৃদ্ধি ₹105'] }, types: ['switch'] },
    { name: 'দুই স্টকে সমান আয়', identify: 'দেখলেই বুঝবে: "invests ₹T partly in … and rest in …; incomes equal"।', method: ['I₁ × x₁/y₁ = I₂ × x₂/y₂', 'I₁ : I₂ = x₂y₁ : x₁y₂'], ex: { q: '₹11,400 ভাগ করে 6% stock at 90 ও 8% stock at 108-এ; আয় সমান। প্রথমটিতে কত?', steps: ['I₁ : I₂ = 8 × 90 : 6 × 108 = 720 : 648 = 10 : 9', 'I₁ = 11400 × 10/19', '= ₹6,000'] }, types: ['split'] },
    { name: 'দুই স্টকে মোট আয় দেওয়া (alligation)', identify: 'দেখলেই বুঝবে: "partly in … rest in …; total income ₹Y"।', method: ['দুই yield r₁, r₂ বের করো', 'গড় yield = Y/T × 100', 'I₁ : I₂ = (r₂ − r) : (r − r₁)'], ex: { q: '₹20,000-এর কিছু 10% stock at 125-এ, বাকি 9% stock at 75-এ; মোট আয় ₹2,000। প্রথমটিতে কত?', steps: ['yield: 8% ও 12%; গড় = 10%', 'অনুপাত = (12 − 10) : (10 − 8) = 1 : 1', 'প্রথমটিতে = ₹10,000'] }, types: ['twoshare'] },
  ],
  mistakes: [
    'লভ্যাংশ MV-র উপর ধরা — লভ্যাংশ সবসময় FV-র উপর।',
    'শেয়ারের সংখ্যা FV দিয়ে ভাগ করে বের করা — কেনা হয় MV-তে।',
    '"₹p premium" আর "p% premium" গুলিয়ে ফেলা।',
    'স্টকের % (x) আর yield (x/y × 100) এক ধরা।',
    'দালালি কেনা-বেচা দুই ক্ষেত্রেই যোগ করা।',
    'স্টক বদলে নতুন স্টক পুরনো FV দিয়ে কেনা — কেনা হয় বিক্রির টাকায়।',
    'মোট লাভে শুধু দামের লাভ ধরা, লভ্যাংশ বাদ দেওয়া।',
    'সমান আয়ের ভাগে অনুপাত উল্টো বসানো।',
  ],
  revise: [
    'No. of shares = Investment ÷ MV',
    'Dividend = No. of shares × FV × d/100',
    'Yield % = d × FV ÷ MV',
    'MV for yield r = d × FV ÷ r',
    'x% stock at y: Income = Investment × x/y',
    'Investment = Income × y/x; Stock FV = Investment × 100/y',
    'Yield of x% stock at y = 100x/y',
    'Brokerage: buy at y + b, sell at y − b',
    'Better stock: larger x/y (cross-multiply)',
    'Equal yield: y₂ = y₁ × x₂/x₁',
    'Equal income split: I₁ : I₂ = x₂y₁ : x₁y₂',
    'Total gain = dividend + n(M₂ − M₁)',
  ],
};

export default { id: 'shares', icon: '📈', en: 'Stocks & Shares', bn: 'স্টক ও শেয়ার', color: '#166534', types, lessons, calcs, notes };
