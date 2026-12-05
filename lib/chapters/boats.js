import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';

const lcm = (a, b) => (a * b) / gcd(a, b);
const clean = (x) => Math.abs(Math.round(x * 100) - x * 100) < 1e-7;
const rat = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}`; };
const red = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
const hr = (n) => `${f(n)} hour${n === 1 ? '' : 's'}`;
const CRAFT = [['A boat', 'একটি নৌকা', 'the boat', 'নৌকার'], ['A motor boat', 'একটি মোটরবোট', 'the motor boat', 'মোটরবোটের'], ['A steamer', 'একটি স্টিমার', 'the steamer', 'স্টিমারের']];

const types = [
  {
    id: 'dsus', lvl: 1, bn: 'স্রোতের অনুকূলে / প্রতিকূলে গতি',
    gen() {
      const s = ri(1, 6), b = s + ri(2, 14), down = Math.random() < 0.5, [, , cl, cg] = pick(CRAFT);
      return mk({
        en: `The speed of ${cl} in still water is ${b} km/h and the speed of the stream is ${s} km/h. Find the speed of ${cl} ${down ? 'downstream' : 'upstream'}.`,
        bn: `স্থির জলে একটি ${cg} গতিবেগ ${b} কিমি/ঘণ্টা এবং স্রোতের গতিবেগ ${s} কিমি/ঘণ্টা। স্রোতের ${down ? 'অনুকূলে (downstream)' : 'প্রতিকূলে (upstream)'} গতি কত?`,
        ans: down ? b + s : b - s, unit: ' km/h', wrong: [down ? b - s : b + s, b, (b + s) / 2],
        steps: [down ? 'Downstream-এ স্রোত নৌকাকে ঠেলে নিয়ে যায়: গতি = b + s' : 'Upstream-এ স্রোত বাধা দেয়: গতি = b − s', `= ${b} ${down ? '+' : '−'} ${s}`, `= ${down ? b + s : b - s} km/h`],
        trick: 'Downstream = ভাটিতে = স্রোতের সাথে = যোগ। Upstream = উজানে = বিয়োগ।',
      });
    },
  },
  {
    id: 'still', lvl: 1, bn: 'D ও U থেকে নৌকা ও স্রোতের গতি',
    gen() {
      const s = ri(1, 8), b = s + ri(2, 16), D = b + s, U = b - s, askB = Math.random() < 0.5;
      return mk({
        en: `A man rows downstream at ${D} km/h and upstream at ${U} km/h. Find ${askB ? 'his speed in still water' : 'the speed of the current'}.`,
        bn: `এক ব্যক্তি স্রোতের অনুকূলে ${D} কিমি/ঘণ্টা এবং প্রতিকূলে ${U} কিমি/ঘণ্টা বেগে নৌকা চালান। ${askB ? 'স্থির জলে তাঁর গতি' : 'স্রোতের গতি'} কত?`,
        ans: askB ? b : s, unit: ' km/h', wrong: [askB ? s : b, D - U, (D * U) / (D + U)],
        steps: [askB ? 'স্থির জলে গতি b = (D + U)/2' : 'স্রোতের গতি s = (D − U)/2', askB ? `= (${D} + ${U})/2` : `= (${D} − ${U})/2`, `= ${askB ? b : s} km/h`],
        trick: 'D = b + s আর U = b − s; যোগ করে 2 দিয়ে ভাগ → b, বিয়োগ করে 2 দিয়ে ভাগ → s।',
      });
    },
  },
  {
    id: 'basict', lvl: 1, bn: 'b ও s থেকে সময় বের করা',
    gen() {
      let s, b, down, sp, t, d;
      do { s = ri(1, 6); b = s + ri(2, 14); down = Math.random() < 0.5; sp = down ? b + s : b - s; t = pick([1.5, 2, 2.5, 3, 4, 5, 6]); d = sp * t; } while (!Number.isInteger(d));
      const [c, cb] = pick(CRAFT);
      return mk({
        en: `${c} can travel at ${b} km/h in still water. If the river flows at ${s} km/h, how long will it take to go ${d} km ${down ? 'downstream' : 'upstream'}?`,
        bn: `${cb} স্থির জলে ${b} কিমি/ঘণ্টা বেগে চলে। নদীর স্রোত ${s} কিমি/ঘণ্টা হলে ${down ? 'ভাটিতে (downstream)' : 'উজানে (upstream)'} ${d} কিমি যেতে কত সময় লাগবে?`,
        ans: t, unit: ' hours', wrong: [d / b, d / (down ? b - s : b + s), t + 1],
        steps: [`${down ? 'Downstream' : 'Upstream'} গতি = ${b} ${down ? '+' : '−'} ${s} = ${sp} km/h`, 'সময় = দূরত্ব ÷ গতি', `= ${d} ÷ ${sp}`, `= ${f(t)} ঘণ্টা`],
        trick: 'স্থির জলের গতি (b) দিয়ে সরাসরি ভাগ করলে ভুল — আগে দিক অনুযায়ী b ± s নাও।',
      });
    },
  },
  {
    id: 'swim', lvl: 1, bn: 'সাঁতারু: স্রোতের সাথে / বিপক্ষে',
    gen() {
      let b, s, x, down, t;
      do { b = ri(2, 7); s = ri(1, b - 1); down = Math.random() < 0.5; x = ri(2, 20) * 100; t = (60 * x) / (1000 * (down ? b + s : b - s)); } while (!clean(t) || t > 120 || t < 2);
      const [w, wb] = pick([['A swimmer', 'একজন সাঁতারু'], ['A girl', 'একটি মেয়ে'], ['A boy', 'একটি ছেলে']]);
      return mk({
        en: `${w} can swim at ${b} km/h in still water. The river current flows at ${s} km/h. How many minutes will it take to swim ${x} m ${down ? 'with the current' : 'against the current'}?`,
        bn: `${wb} স্থির জলে ${b} কিমি/ঘণ্টা বেগে সাঁতার কাটতে পারে। নদীর স্রোত ${s} কিমি/ঘণ্টা। স্রোতের ${down ? 'দিকে' : 'বিপক্ষে'} ${x} মিটার সাঁতরাতে কত মিনিট লাগবে?`,
        ans: t, unit: ' min', wrong: [(60 * x) / (1000 * (down ? b - s : b + s)), (60 * x) / (1000 * b), t * 2],
        steps: [`${down ? 'স্রোতের দিকে' : 'স্রোতের বিপক্ষে'} গতি = ${b} ${down ? '+' : '−'} ${s} = ${down ? b + s : b - s} km/h`, `${x} m = ${f(x / 1000)} km`, `সময় = ${f(x / 1000)} ÷ ${down ? b + s : b - s} ঘণ্টা`, `= ${f(x / 1000)}/${down ? b + s : b - s} × 60 = ${f(t)} মিনিট`],
        trick: 'সাঁতারু = নৌকা: স্রোতের দিকে b + s, বিপক্ষে b − s; মিটারকে km করে নিয়ে ভাগ।',
      });
    },
  },
  {
    id: 'fromdist', lvl: 1, bn: 'দূরত্ব-সময় থেকে গতি',
    gen() {
      const s = ri(1, 6), b = s + ri(2, 12), D = b + s, U = b - s, t1 = ri(2, 6), t2 = ri(2, 6), askB = Math.random() < 0.5;
      const d1 = D * t1, d2 = U * t2, [c, cb] = pick(CRAFT);
      return mk({
        en: `${c} goes ${d1} km downstream in ${t1} hours and ${d2} km upstream in ${t2} hours. Find ${askB ? 'its speed in still water' : 'the speed of the stream'}.`,
        bn: `${cb} স্রোতের অনুকূলে ${t1} ঘণ্টায় ${d1} কিমি এবং প্রতিকূলে ${t2} ঘণ্টায় ${d2} কিমি যায়। ${askB ? 'স্থির জলে তার গতি' : 'স্রোতের গতি'} কত?`,
        ans: askB ? b : s, unit: ' km/h', wrong: [askB ? s : b, (d1 + d2) / (t1 + t2), D - U],
        steps: [`Downstream গতি D = ${d1} ÷ ${t1} = ${D} km/h`, `Upstream গতি U = ${d2} ÷ ${t2} = ${U} km/h`, askB ? `b = (${D} + ${U})/2` : `s = (${D} − ${U})/2`, `= ${askB ? b : s} km/h`],
        trick: 'মোট দূরত্ব ÷ মোট সময় দিয়ে b পাওয়া যায় না — আগে আলাদা করে D ও U বের করো।',
      });
    },
  },
  {
    id: 'roundtime', lvl: 2, bn: 'যাওয়া-আসার মোট সময়',
    gen() {
      let s, b, d;
      do { s = ri(1, 6); b = s + ri(2, 14); d = lcm(b + s, b - s) * ri(1, 3); } while (d > 200 || d < 10 || d / (b + s) + d / (b - s) > 15);
      const T = d / (b + s) + d / (b - s), [c, cb, cl] = pick(CRAFT);
      return mk({
        en: `${c} whose speed in still water is ${b} km/h goes ${d} km downstream and comes back. If the speed of the stream is ${s} km/h, find the total time taken.`,
        bn: `স্থির জলে ${b} কিমি/ঘণ্টা বেগের ${cb} স্রোতের অনুকূলে ${d} কিমি গিয়ে আবার ফিরে আসে। স্রোতের গতি ${s} কিমি/ঘণ্টা হলে মোট সময় কত?`,
        ans: T, unit: ' hours', wrong: [(2 * d) / b, (2 * d) / (b + s), (2 * d) / (b - s)],
        steps: [`যেতে (downstream) = ${d} ÷ ${b + s} = ${d / (b + s)} ঘণ্টা`, `ফিরতে (upstream) = ${d} ÷ ${b - s} = ${d / (b - s)} ঘণ্টা`, `মোট = ${d / (b + s)} + ${d / (b - s)}`, `= ${f(T)} ঘণ্টা`],
        trick: `স্রোত যাওয়ার পথে যতটা সময় বাঁচায়, ফেরার পথে তার চেয়ে বেশি নষ্ট করে — তাই 2d/b (= ${f((2 * d) / b)}) উত্তর নয়।`,
      });
    },
  },
  {
    id: 'rounddist', lvl: 2, bn: 'মোট সময় থেকে দূরত্ব',
    gen() {
      let s, b, d;
      do { s = ri(1, 6); b = s + ri(2, 14); d = lcm(b + s, b - s) * ri(1, 3); } while (d > 200 || d < 10 || d / (b + s) + d / (b - s) > 15);
      const T = d / (b + s) + d / (b - s), [w, wb] = pick([['A man', 'এক ব্যক্তি'], ['A boatman', 'এক মাঝি'], ['A fisherman', 'এক জেলে'], ['A rower', 'এক নৌকাচালক']]), [pl, plb] = pick([['a place', 'একটি জায়গায়'], ['a village', 'একটি গ্রামে'], ['a temple on the bank', 'তীরের একটি মন্দিরে']]);
      return mk({
        en: `${w} can row at ${b} km/h in still water. If the river flows at ${s} km/h, it takes ${hr(T)} to row to ${pl} and back. How far is it?`,
        bn: `${wb} স্থির জলে ${b} কিমি/ঘণ্টা বেগে নৌকা চালান। নদীর স্রোত ${s} কিমি/ঘণ্টা হলে ${plb} গিয়ে ফিরে আসতে ${f(T)} ঘণ্টা লাগে। দূরত্ব কত?`,
        ans: d, unit: ' km', wrong: [(T * b) / 2, 2 * d, (T * (b - s)) / 2],
        steps: [`D = ${b} + ${s} = ${b + s}, U = ${b} − ${s} = ${b - s} km/h`, `d/${b + s} + d/${b - s} = ${f(T)}`, `d × ${2 * b}/${(b + s) * (b - s)} = ${f(T)}`, `d = ${f(T)} × ${(b + s) * (b - s)}/${2 * b}`, `= ${d} কিমি`],
        trick: 'সূত্র: d = T(b² − s²)/(2b)।',
      });
    },
  },
  {
    id: 'ktimes', lvl: 2, bn: 'উজানে k গুণ সময় / সময়ের অনুপাত',
    gen() {
      let p, q, m, b, s;
      do { p = ri(2, 9); q = ri(1, p - 1); m = pick([0.5, 1, 1.5, 2, 2.5, 3]); [b, s] = red(p + q, p - q).map((x) => x * m); } while (gcd(p, q) !== 1 || !clean(b) || !clean(s) || s > 12 || b > 40 || s < 0.5);
      const askS = Math.random() < 0.6, [P, Q] = red(p + q, p - q);
      const lead = q === 1
        ? [`A man takes ${p} times as long to row a distance upstream as to row the same distance downstream.`, `এক ব্যক্তির একটি দূরত্ব উজানে যেতে, একই দূরত্ব ভাটিতে যাওয়ার ${p} গুণ সময় লাগে।`]
        : [`The times taken by a boat to cover the same distance upstream and downstream are in the ratio ${p} : ${q}.`, `একই দূরত্ব উজানে ও ভাটিতে যেতে একটি নৌকার সময়ের অনুপাত ${p} : ${q}।`];
      return mk({
        en: `${lead[0]} If ${askS ? `the speed in still water is ${f(b)} km/h, find the speed of the stream` : `the stream flows at ${f(s)} km/h, find the speed in still water`}.`,
        bn: `${lead[1]} ${askS ? `স্থির জলে গতি ${f(b)} কিমি/ঘণ্টা হলে স্রোতের গতি কত?` : `স্রোতের গতি ${f(s)} কিমি/ঘণ্টা হলে স্থির জলে গতি কত?`}`,
        ans: askS ? s : b, unit: ' km/h', wrong: askS ? [b / p, (b * q) / p, (b * (p - q)) / p] : [s * p, (s * (p + q)) / q, s * (p + q)],
        steps: [`সময় (U : D) = ${p} : ${q} → গতি D : U = ${p} : ${q}`, `b : s = (${p} + ${q}) : (${p} − ${q}) = ${P} : ${Q}`, askS ? `s = ${f(b)} × ${Q}/${P}` : `b = ${f(s)} × ${P}/${Q}`, `= ${f(askS ? s : b)} km/h`],
        trick: `সময়ের অনুপাত p : q হলে b : s = (p + q) : (p − q) — এখানে ${P} : ${Q}।`,
      });
    },
  },
  {
    id: 'bsratio', lvl: 2, bn: 'b : s অনুপাত থেকে উজানের সময়',
    gen() {
      let p, q, k;
      do { p = ri(2, 9); q = ri(1, p - 1); k = ri(1, 6); } while (gcd(p, q) !== 1 || (p - q) * k > 12 || (p + q) * k > 40);
      const h = p - q, g = p + q, [c, , , cg] = pick(CRAFT), down = Math.random() < 0.5;
      if (down) return mk({
        en: `The speed of a boat in still water and the speed of the stream are in the ratio ${p} : ${q}. If the boat takes ${hr(h * k)} to cover a distance downstream, how long will it take to cover the same distance upstream?`,
        bn: `স্থির জলে নৌকার গতি ও স্রোতের গতির অনুপাত ${p} : ${q}। একটি দূরত্ব ভাটিতে যেতে ${h * k} ঘণ্টা লাগলে একই দূরত্ব উজানে যেতে কত সময় লাগবে?`,
        ans: g * k, unit: ' hours', wrong: [(h * k * p) / q, (h * k * g) / p, 2 * p * k],
        steps: [`ধরি b = ${p}x, s = ${q}x → D = ${g}x, U = ${h}x`, `দূরত্ব স্থির → সময় D : U-এর উল্টো: t(down) : t(up) = ${h} : ${g}`, `${h} ভাগ = ${h * k} ঘণ্টা → 1 ভাগ = ${k}`, `উজানের সময় = ${g} × ${k} = ${g * k} ঘণ্টা`],
        trick: 'b : s থেকে আগে D : U = (b + s) : (b − s), তারপর সময় উল্টো অনুপাতে।',
      });
      return mk({
        en: `${c} has a speed in still water to stream speed ratio of ${p} : ${q}. It takes ${hr(g * k)} to go a certain distance upstream. How long will it take to come back downstream?`,
        bn: `একটি ${cg} স্থির জলের গতি ও স্রোতের গতির অনুপাত ${p} : ${q}। একটি দূরত্ব উজানে যেতে ${g * k} ঘণ্টা লাগে। ভাটিতে ফিরে আসতে কত সময় লাগবে?`,
        ans: h * k, unit: ' hours', wrong: [(g * k * q) / p, (g * k * p) / g, q * k],
        steps: [`b = ${p}x, s = ${q}x → D = ${g}x, U = ${h}x`, `সময় t(up) : t(down) = ${g} : ${h}`, `${g} ভাগ = ${g * k} → 1 ভাগ = ${k}`, `ভাটিতে সময় = ${h} × ${k} = ${h * k} ঘণ্টা`],
        trick: 'দ্রুত গতি (D) মানে কম সময় — ভাটির সময় সবসময় উজানের চেয়ে কম।',
      });
    },
  },
  {
    id: 'updr', lvl: 2, bn: 'গতি/সময়ের অনুপাত থেকে b : s (ratio)',
    gen() {
      if (Math.random() < 0.5) {
        let m, n;
        do { m = ri(2, 11); n = ri(1, m - 1); } while (gcd(m, n) !== 1);
        const askU = Math.random() < 0.35, ans = askU ? rat(m + n, 2 * n) : rat(m + n, m - n);
        return mkS({
          en: `The ratio of the downstream speed to the upstream speed of a boat is ${m} : ${n}. Find the ratio of the speed of the boat in still water to ${askU ? 'its upstream speed' : 'the speed of the stream'}.`,
          bn: `একটি নৌকার downstream ও upstream গতির অনুপাত ${m} : ${n}। স্থির জলে নৌকার গতি ও ${askU ? 'upstream গতির' : 'স্রোতের গতির'} অনুপাত কত?`,
          ans, wrong: [rat(m + n, m - n), rat(m + n, 2 * n), rat(m, n), rat(m - n, m + n), rat(m + n, 2 * m), rat(m + n, n)],
          steps: [`D = ${m}x, U = ${n}x`, `b = (D + U)/2 = ${m + n}x/2, s = (D − U)/2 = ${m - n}x/2`, askU ? `b : U = ${m + n}x/2 : ${n}x = ${m + n} : ${2 * n}` : `b : s = ${m + n} : ${m - n}`, `= ${ans}`],
          trick: 'D : U = m : n হলে b : s = (m + n) : (m − n) — 2 দিয়ে ভাগ দুদিকেই কেটে যায়।',
        });
      }
      let s, b, d, t1, t2;
      do { s = ri(1, 8); b = s + ri(2, 16); d = ri(2, 12) * 6; t1 = (60 * d) / (b + s); t2 = (60 * d) / (b - s); } while (!Number.isInteger(t1) || !Number.isInteger(t2) || t2 > 300 || t1 < 10);
      const ans = rat(b, s);
      const tm = (m) => [Math.floor(m / 60) ? `${Math.floor(m / 60)} h` : '', m % 60 ? `${m % 60} min` : ''].join(' ').trim();
      return mkS({
        en: `A sailor goes ${d} km downstream in ${tm(t1)} and returns in ${tm(t2)}. Find the ratio of the speed of the boat in still water to the speed of the stream.`,
        bn: `এক মাঝি ভাটিতে ${d} কিমি যান ${tm(t1)}-এ এবং ফিরে আসেন ${tm(t2)}-এ। স্থির জলে নৌকার গতি ও স্রোতের গতির অনুপাত কত?`,
        ans, wrong: [rat(b + s, b - s), rat(t2, t1), rat(b - s, b + s), rat(s, b), rat(b + s, s)],
        steps: [`D = ${d} ÷ (${t1}/60) = ${b + s} km/h`, `U = ${d} ÷ (${t2}/60) = ${b - s} km/h`, `b = (${b + s} + ${b - s})/2 = ${b}, s = (${b + s} − ${b - s})/2 = ${s}`, `b : s = ${ans}`],
        trick: 'সময়ের অনুপাত উল্টালে D : U পাওয়া যায়; সেখান থেকে b : s = (D + U) : (D − U)।',
      });
    },
  },
  {
    id: 'avg', lvl: 2, bn: 'যাওয়া-আসার গড় গতি',
    gen() {
      let s, b, a;
      do { s = ri(1, 10); b = s + ri(1, 30); a = (b * b - s * s) / b; } while (!clean(a));
      const [c, cb, , cg] = pick(CRAFT), givenDU = Math.random() < 0.4;
      return mk({
        en: givenDU ? `${c} goes downstream at ${b + s} km/h and returns upstream at ${b - s} km/h over the same distance. Find its average speed for the round trip.` : `${c} has a speed of ${b} km/h in still water and the stream flows at ${s} km/h. Find its average speed for a round trip (downstream and back).`,
        bn: givenDU ? `${cb} একটি দূরত্ব ভাটিতে ${b + s} কিমি/ঘণ্টা বেগে যায় এবং উজানে ${b - s} কিমি/ঘণ্টা বেগে ফেরে। যাওয়া-আসার গড় গতি কত?` : `স্থির জলে একটি ${cg} গতি ${b} কিমি/ঘণ্টা এবং স্রোতের গতি ${s} কিমি/ঘণ্টা। অনুকূলে গিয়ে প্রতিকূলে ফিরে আসার গড় গতি কত?`,
        ans: a, unit: ' km/h', wrong: [b, b - s, (b + s + (b - s)) / 2 + s],
        steps: [`D = ${b + s}, U = ${b - s} km/h`, 'দূরত্ব সমান, তাই গড় = 2DU/(D + U)', `= 2 × ${b + s} × ${b - s}/${2 * b}`, `= ${(b + s) * (b - s)}/${b} = ${f(a)} km/h`],
        trick: 'গড় গতি = (b² − s²)/b = DU/b, যা সবসময় b-র চেয়ে কম। "স্থির জলের গতিই গড়" — এটা ভুল।',
      });
    },
  },
  {
    id: 'streamt', lvl: 2, bn: 'যাওয়া ও ফেরার সময় থেকে স্রোতের গতি',
    gen() {
      let s, b, t1, d, t2;
      do { s = ri(1, 8); b = s + ri(2, 16); t1 = pick([1, 1.5, 2, 2.5, 3, 4]); d = (b + s) * t1; t2 = d / (b - s); } while (!Number.isInteger(d) || !clean(t2) || t2 > 15);
      const [c, cb] = pick(CRAFT), askS = Math.random() < 0.6;
      return mk({
        en: `${c} whose speed in still water is ${b} km/h takes ${hr(t1)} to go downstream from one ghat to another and ${hr(t2)} to return upstream. Find ${askS ? 'the speed of the stream' : 'the distance between the two ghats'}.`,
        bn: `স্থির জলে ${b} কিমি/ঘণ্টা বেগের ${cb} এক ঘাট থেকে আরেক ঘাটে ভাটিতে যেতে ${f(t1)} ঘণ্টা এবং উজানে ফিরতে ${f(t2)} ঘণ্টা নেয়। ${askS ? 'স্রোতের গতি' : 'দুই ঘাটের দূরত্ব'} কত?`,
        ans: askS ? s : d, unit: askS ? ' km/h' : ' km', wrong: askS ? [(b * (t2 - t1)) / t2, (b * (t2 - t1)) / t1, s + 1] : [b * t1, (b - s) * t1, (b * (t1 + t2)) / 2],
        steps: ['দূরত্ব একই: (b + s) × t₁ = (b − s) × t₂', `(${b} + s) × ${f(t1)} = (${b} − s) × ${f(t2)}`, `s(${f(t1)} + ${f(t2)}) = ${b}(${f(t2)} − ${f(t1)}) → s = ${b} × ${f(t2 - t1)}/${f(t1 + t2)} = ${s} km/h`, askS ? `উত্তর = ${s} km/h` : `দূরত্ব = (${b} + ${s}) × ${f(t1)} = ${d} km`],
        trick: 'সূত্র: s = b(t₂ − t₁)/(t₁ + t₂) — দূরত্ব জানা না থাকলেও চলে।',
      });
    },
  },
  {
    id: 'samet', lvl: 2, bn: 'একই সময়ে ভাটিতে d₁, উজানে d₂',
    gen() {
      let s, b, t, d1, d2;
      do { s = ri(1, 6); b = s + ri(2, 14); t = pick([1, 1.5, 2, 2.5, 3, 4, 5]); d1 = (b + s) * t; d2 = (b - s) * t; } while (!Number.isInteger(d1) || !Number.isInteger(d2));
      const askB = Math.random() < 0.5, [c, cb] = pick(CRAFT);
      return mk({
        en: `${c} goes ${d1} km downstream in the same time as it takes to go ${d2} km upstream. If the speed of ${askB ? `the stream is ${s} km/h, find its speed in still water` : `the boat in still water is ${b} km/h, find the speed of the stream`}.`,
        bn: `${cb} যে সময়ে ভাটিতে ${d1} কিমি যায়, সেই সময়েই উজানে ${d2} কিমি যায়। ${askB ? `স্রোতের গতি ${s} কিমি/ঘণ্টা হলে স্থির জলে গতি কত?` : `স্থির জলে গতি ${b} কিমি/ঘণ্টা হলে স্রোতের গতি কত?`}`,
        ans: askB ? b : s, unit: ' km/h', wrong: askB ? [b + s, b - s, (s * d1) / d2] : [s + 1, (b * (d1 - d2)) / d1, (d1 - d2) / 2],
        steps: [`সময় সমান → D : U = ${d1} : ${d2}`, '(b + s) : (b − s) = d₁ : d₂ → b : s = (d₁ + d₂) : (d₁ − d₂)', `b : s = ${d1 + d2} : ${d1 - d2}`, askB ? `b = ${s} × ${d1 + d2}/${d1 - d2} = ${b} km/h` : `s = ${b} × ${d1 - d2}/${d1 + d2} = ${s} km/h`],
        trick: 'সময় একই হলে দূরত্বের অনুপাত = গতির অনুপাত; তারপর যোগ-বিয়োগের নিয়ম।',
      });
    },
  },
  {
    id: 'findb', lvl: 3, bn: 'স্রোত জানা, নৌকার গতি বের করা',
    gen() {
      let s, b, d;
      do { s = ri(1, 6); b = s + ri(2, 14); d = lcm(b + s, b - s) * ri(1, 3); } while (d > 200 || d < 10 || d / (b + s) + d / (b - s) > 15);
      const T = d / (b + s) + d / (b - s), [c, cb] = pick(CRAFT);
      return mk({
        en: `The speed of a stream is ${s} km/h. ${c} goes ${d} km downstream and returns to the starting point in ${hr(T)}. Find its speed in still water.`,
        bn: `স্রোতের গতি ${s} কিমি/ঘণ্টা। ${cb} স্রোতের অনুকূলে ${d} কিমি গিয়ে ${f(T)} ঘণ্টায় শুরুর জায়গায় ফিরে আসে। স্থির জলে তার গতি কত?`,
        ans: b, unit: ' km/h', wrong: [b + s, b - s, (2 * d) / T],
        steps: ['ধরি নৌকার গতি b; options বসিয়ে যাচাই সবচেয়ে দ্রুত', `b = ${b} ধরলে D = ${b + s}, U = ${b - s}`, `সময় = ${d}/${b + s} + ${d}/${b - s} = ${d / (b + s)} + ${d / (b - s)}`, `= ${f(T)} ঘণ্টা — মিলে গেল, তাই b = ${b} km/h`],
        trick: 'এখানে দ্বিঘাত সমীকরণ আসে; পরীক্ষায় options বসিয়ে দেখাই দ্রুত। b অবশ্যই s-এর চেয়ে বড়, আর d সাধারণত D ও U দুটোরই গুণিতক।',
      });
    },
  },
  {
    id: 'finds', lvl: 3, bn: 'নৌকার গতি জানা, স্রোত বের করা',
    gen() {
      let s, b, d;
      do { s = ri(1, 6); b = s + ri(2, 14); d = lcm(b + s, b - s) * ri(1, 3); } while (d > 200 || d < 10 || d / (b + s) + d / (b - s) > 15);
      const T = d / (b + s) + d / (b - s), up = Math.random() < 0.5, [w, wb] = pick([['A man', 'এক ব্যক্তি'], ['A boatman', 'এক মাঝি'], ['A fisherman', 'এক জেলে'], ['A rower', 'এক নৌকাচালক']]);
      return mk({
        en: `${w} can row ${b} km/h in still water. ${up ? `He rows ${d} km upstream and returns` : `He goes ${d} km downstream and comes back`} in a total of ${hr(T)}. Find the speed of the current.`,
        bn: `${wb} স্থির জলে ${b} কিমি/ঘণ্টা বেগে নৌকা চালান। তিনি ${up ? `উজানে ${d} কিমি গিয়ে` : `ভাটিতে ${d} কিমি গিয়ে`} মোট ${f(T)} ঘণ্টায় ফিরে আসেন। স্রোতের গতি কত?`,
        ans: s, unit: ' km/h', wrong: [b - (2 * d) / T > 0 ? b - (2 * d) / T : s + 2, b - s, s + 1],
        steps: ['d/(b + s) + d/(b − s) = T → 2bd/(b² − s²) = T', `b² − s² = 2 × ${b} × ${d}/${f(T)} = ${b * b - s * s}`, `s² = ${b * b} − ${b * b - s * s} = ${s * s}`, `s = ${s} km/h`],
        trick: 'b² − s² = 2bd/T — এই সূত্রে সরাসরি s² পাওয়া যায়।',
      });
    },
  },
  {
    id: 'system', lvl: 3, bn: 'দুই যাত্রার সমীকরণ',
    gen() {
      let s, b, a1, b1, a2, b2;
      do { s = ri(1, 6); b = s + ri(2, 12); a1 = ri(1, 4); b1 = ri(1, 4); a2 = ri(1, 4); b2 = ri(1, 4); } while (a1 * b2 === a2 * b1);
      const D = b + s, U = b - s, askB = Math.random() < 0.5;
      const x1 = D * a1, y1 = U * b1, x2 = D * a2, y2 = U * b2, T1 = a1 + b1, T2 = a2 + b2;
      return mk({
        en: `A boat goes ${x1} km downstream and ${y1} km upstream in ${T1} hours. It goes ${x2} km downstream and ${y2} km upstream in ${T2} hours. Find ${askB ? 'the speed of the boat in still water' : 'the speed of the stream'}.`,
        bn: `একটি নৌকা ${T1} ঘণ্টায় অনুকূলে ${x1} কিমি ও প্রতিকূলে ${y1} কিমি যায়। আবার ${T2} ঘণ্টায় অনুকূলে ${x2} কিমি ও প্রতিকূলে ${y2} কিমি যায়। ${askB ? 'স্থির জলে নৌকার গতি' : 'স্রোতের গতি'} কত?`,
        ans: askB ? b : s, unit: ' km/h', wrong: [askB ? s : b, askB ? D : U, (x1 + y1) / T1],
        steps: ['ধরি 1/D = p, 1/U = q', `${x1}p + ${y1}q = ${T1}; ${x2}p + ${y2}q = ${T2}`, `সমাধান করে D = ${D}, U = ${U} km/h`, askB ? `b = (${D} + ${U})/2 = ${b} km/h` : `s = (${D} − ${U})/2 = ${s} km/h`],
        trick: 'দূরত্বগুলো D ও U-এর গুণিতক — downstream দূরত্বগুলোর সাধারণ গুণনীয়ক D হিসেবে বসিয়ে মিলিয়ে নিলে দ্রুত হয়।',
      });
    },
  },
  {
    id: 'pcttime', lvl: 3, bn: 'সময় % আকারে: b : s বের করা',
    gen() {
      const up = Math.random() < 0.5, x = up ? pick([20, 25, 40, 50, 60, 75, 100, 150]) : pick([20, 25, 30, 40, 50, 60, 75, 80]), [c, cb, , cg] = pick(CRAFT);
      const [m, n] = up ? red(100 + x, 100) : red(100, x);
      const [P, Q] = red(m + n, m - n);
      const lead = up
        ? [`${c} takes ${x}% more time to cover a distance upstream than to cover the same distance downstream.`, `${cb} একই দূরত্ব উজানে যেতে ভাটির চেয়ে ${x}% বেশি সময় নেয়।`]
        : [`The time taken by ${c.toLowerCase()} to cover a distance downstream is ${x}% of the time it takes to cover the same distance upstream.`, `একটি দূরত্ব ভাটিতে যেতে একটি ${cg} যে সময় লাগে তা একই দূরত্ব উজানে যাওয়ার সময়ের ${x}%।`];
      const steps0 = [up ? `t(up) : t(down) = ${100 + x} : 100 → D : U = ${m} : ${n}` : `t(down) : t(up) = ${x} : 100 → D : U = 100 : ${x} = ${m} : ${n}`, `b : s = (${m} + ${n}) : (${m} − ${n}) = ${P} : ${Q}`];
      if (Math.random() < 0.5) {
        const ans = `${P} : ${Q}`;
        return mkS({
          en: `${lead[0]} Find the ratio of the speed of the boat in still water to the speed of the stream.`, bn: `${lead[1]} স্থির জলে নৌকার গতি ও স্রোতের গতির অনুপাত কত?`,
          ans, wrong: [rat(m, n), rat(n, m), rat(Q, P), rat(m + n, n), rat(P + Q, Q)],
          steps: [...steps0, `উত্তর = ${ans}`],
          trick: 'সময়ের অনুপাত → উল্টে গতির অনুপাত (D : U) → যোগ : বিয়োগ = b : s।',
        });
      }
      let k;
      do k = pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]); while (Q * k > 10 || P * k > 40 || P * k < 4 || !clean(Q * k));
      const s = Q * k, b = P * k;
      return mk({
        en: `${lead[0]} If the speed of the stream is ${f(s)} km/h, find the speed of the boat in still water.`, bn: `${lead[1]} স্রোতের গতি ${f(s)} কিমি/ঘণ্টা হলে স্থির জলে নৌকার গতি কত?`,
        ans: b, unit: ' km/h', wrong: [(s * m) / n, s * (m + n), b + s],
        steps: [...steps0, `${Q} ভাগ = ${f(s)} → 1 ভাগ = ${f(k)}`, `b = ${P} × ${f(k)} = ${f(b)} km/h`],
        trick: 'শতাংশকে আগে সময়ের অনুপাতে আনো, তারপর অনুপাত পদ্ধতি — সমীকরণের দরকার নেই।',
      });
    },
  },
  {
    id: 'hat', lvl: 3, bn: 'ভাসমান টুপি/বস্তু (জলের সাপেক্ষে)',
    gen() {
      let t, s, x;
      do { t = pick([6, 9, 12, 15, 18, 24, 30, 45, 60]); s = pick([1, 1.5, 2, 2.5, 3, 4, 5, 6]); x = (2 * t * s) / 60; } while (!clean(x) || x < 0.5);
      const b = ri(Math.ceil(s) + 3, 15), [o, ob] = pick([['his hat', 'তাঁর টুপি'], ['a ball', 'একটি বল'], ['a water bottle', 'একটি জলের বোতল']]);
      const intro = `A man rowing upstream at ${b} km/h (speed in still water) drops ${o} into the river as he passes under a bridge. He notices it ${t} minutes later, turns back immediately and picks it up`;
      const introB = `স্থির জলে ${b} কিমি/ঘণ্টা বেগে উজানে নৌকা চালাতে চালাতে এক ব্যক্তি একটি সেতুর নিচে ${ob} নদীতে ফেলে দেন। ${t} মিনিট পরে খেয়াল করে সঙ্গে সঙ্গে ঘুরে গিয়ে সেটি তুলে নেন`;
      const st = ['জলের সাপেক্ষে ভাবো: বস্তুটি জলের সাথে ভাসে, স্থির', `জলের সাপেক্ষে মানুষ ${t} মিনিট দূরে যান, ফিরতেও ${t} মিনিট লাগে`, `বস্তুটি মোট ${2 * t} মিনিট = ${f((2 * t) / 60)} ঘণ্টা ভেসেছে`];
      if (Math.random() < 0.6) return mk({
        en: `${intro} ${f(x)} km downstream from the bridge. Find the speed of the stream.`, bn: `${introB} — সেতু থেকে ${f(x)} কিমি ভাটিতে। স্রোতের গতি কত?`,
        ans: s, unit: ' km/h', wrong: [(60 * x) / t, s / 2, b - s],
        steps: [...st, `স্রোতের গতি = ${f(x)} ÷ ${f((2 * t) / 60)} = ${f(s)} km/h`],
        trick: 'নৌকার গতি (b) অপ্রয়োজনীয় তথ্য — উত্তর = দূরত্ব ÷ (2 × খেয়াল করার সময়)।',
      });
      return mk({
        en: `${intro}. If the stream flows at ${f(s)} km/h, how far from the bridge (downstream) does he pick it up?`, bn: `${introB}। স্রোতের গতি ${f(s)} কিমি/ঘণ্টা হলে সেতু থেকে কত কিমি ভাটিতে তিনি সেটি তোলেন?`,
        ans: x, unit: ' km', wrong: [x / 2, ((b + s) * t) / 60, x * 2],
        steps: [...st, `দূরত্ব = ${f(s)} × ${f((2 * t) / 60)} = ${f(x)} km`],
        trick: 'মানুষের গতি যাই হোক, জলের সাপেক্ষে যাওয়া আর ফেরার সময় সমান — তাই মোট 2t।',
      });
    },
  },
  {
    id: 'twoboats', lvl: 3, bn: 'দুই নৌকা মুখোমুখি (স্রোত কেটে যায়)',
    gen() {
      let b1, b2, s, T, D;
      do { b1 = ri(4, 16); b2 = ri(4, 16); s = ri(1, 4); T = pick([1.5, 2, 2.5, 3, 4]); D = (b1 + b2) * T; } while (b1 === b2 || s >= Math.min(b1, b2) - 1 || !Number.isInteger(D) || !Number.isInteger((b1 + s) * T));
      const askT = Math.random() < 0.5;
      const lead = `Two ports P and Q are on a river, Q being ${D} km downstream of P. Two boats whose speeds in still water are ${b1} km/h and ${b2} km/h start at the same time from P and Q respectively towards each other. The river flows at ${s} km/h.`;
      const leadB = `একটি নদীর ধারে P ও Q দুটি ঘাট; Q, P থেকে ${D} কিমি ভাটিতে। স্থির জলে ${b1} ও ${b2} কিমি/ঘণ্টা বেগের দুটি নৌকা একই সময়ে যথাক্রমে P ও Q থেকে পরস্পরের দিকে রওনা দেয়। স্রোতের গতি ${s} কিমি/ঘণ্টা।`;
      const st = [`P-র নৌকা ভাটিতে: ${b1} + ${s} = ${b1 + s} km/h; Q-র নৌকা উজানে: ${b2} − ${s} = ${b2 - s} km/h`, `relative speed = ${b1 + s} + ${b2 - s} = ${b1 + b2} km/h (স্রোত কেটে যায়)`, `দেখা হবে ${D} ÷ ${b1 + b2} = ${f(T)} ঘণ্টা পরে`];
      if (askT) return mk({
        en: `${lead} After how many hours will they meet?`, bn: `${leadB} কত ঘণ্টা পরে দেখা হবে?`,
        ans: T, unit: ' hours', wrong: [D / (b1 + b2 + s), D / (b1 + b2 - 2 * s), D / (b1 + b2 + 2 * s)],
        steps: [...st, `উত্তর = ${f(T)} ঘণ্টা`],
        trick: 'মুখোমুখি দুই নৌকায় একজন যতটা স্রোতের সাহায্য পায়, অন্যজন ততটা বাধা পায় — মিলনের সময় = D ÷ (b₁ + b₂)।',
      });
      return mk({
        en: `${lead} How far from P will they meet?`, bn: `${leadB} P থেকে কত দূরে দেখা হবে?`,
        ans: (b1 + s) * T, unit: ' km', wrong: [b1 * T, (b1 - s) * T, (b2 - s) * T],
        steps: [...st, `P থেকে দূরত্ব = ${b1 + s} × ${f(T)} = ${f((b1 + s) * T)} km`],
        trick: 'সময় বের করতে স্রোত লাগে না, কিন্তু কোথায় দেখা হবে সেটা বের করতে নিজের আসল গতি (b ± s) লাগে।',
      });
    },
  },
  {
    id: 'minperkm', lvl: 1, bn: 'মিনিটে দেওয়া সময় থেকে গতি (unit বদল)',
    gen() {
      const SP = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30];
      let D, U, x, m1, m2;
      do { D = pick(SP); U = pick(SP); x = pick([1, 1, 2, 3, 0.5, 1.5]); m1 = (60 * x) / D; m2 = (60 * x) / U; } while (U >= D || !clean(m1) || !clean(m2) || m2 > 120);
      const askB = Math.random() < 0.5, b = (D + U) / 2, s = (D - U) / 2, km = `${f(x)} km`;
      return mk({
        en: `A boat covers ${km} downstream in ${f(m1)} minutes and ${km} upstream in ${f(m2)} minutes. Find ${askB ? 'the speed of the boat in still water' : 'the speed of the stream'}.`,
        bn: `একটি নৌকা ভাটিতে ${km} যায় ${f(m1)} মিনিটে এবং উজানে ${km} যায় ${f(m2)} মিনিটে। ${askB ? 'স্থির জলে নৌকার গতি' : 'স্রোতের গতি'} কত?`,
        ans: askB ? b : s, unit: ' km/h', wrong: [askB ? s : b, askB ? (m1 + m2) / 2 : (m2 - m1) / 2, askB ? D : U],
        steps: [`D = ${f(x)} × 60/${f(m1)} = ${D} km/h`, `U = ${f(x)} × 60/${f(m2)} = ${U} km/h`, askB ? `b = (${D} + ${U})/2` : `s = (${D} − ${U})/2`, `= ${f(askB ? b : s)} km/h`],
        trick: 'মিনিট দেওয়া থাকলে আগে km/h-এ আনো: গতি = দূরত্ব × 60 ÷ মিনিট। মিনিটগুলোর গড় নিলে ভুল।',
      });
    },
  },
  {
    id: 'stilltime', lvl: 2, bn: 'ভাটি ও উজানের সময় থেকে স্থির জলের সময়',
    gen() {
      const FR = [[1, 1], [1, 2], [1, 3], [2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [5, 6]];
      let t1, t2, H, p, q, ans;
      do { t1 = ri(2, 15); t2 = ri(t1 + 1, 30); H = (2 * t1 * t2) / (t1 + t2); [p, q] = pick(FR); ans = (H * p) / q; } while (!clean(H) || !clean(ans) || lcm(t1, t2) > 120);
      const L = lcm(t1, t2), D = L / t1, U = L / t2, b = (D + U) / 2;
      const part = q === 1 ? ['the same distance', 'একই দূরত্ব'] : [`${p}/${q} of that distance`, `ওই দূরত্বের ${p}/${q} অংশ`];
      const [w, wb] = pick([['A man', 'এক ব্যক্তি'], ['A boatman', 'এক মাঝি'], ['A rower', 'এক নৌকাচালক']]);
      return mk({
        en: `${w} rows a certain distance downstream in ${t1} hours and takes ${t2} hours to row the same distance upstream. How many hours will he take to row ${part[0]} in still water?`,
        bn: `${wb} একটি দূরত্ব ভাটিতে ${t1} ঘণ্টায় এবং একই দূরত্ব উজানে ${t2} ঘণ্টায় যান। স্থির জলে ${part[1]} যেতে কত ঘণ্টা লাগবে?`,
        ans, unit: ' hours', wrong: [((t1 + t2) / 2) * (p / q), (t2 - t1) * (p / q), q === 1 ? (t1 + t2) / 2 + 1 : H],
        steps: [`ধরি দূরত্ব = LCM(${t1}, ${t2}) = ${L} km`, `D = ${L}/${t1} = ${D}, U = ${L}/${t2} = ${U} km/h`, `b = (${D} + ${U})/2 = ${f(b)} km/h`, `পুরো দূরত্ব স্থির জলে = ${L} ÷ ${f(b)} = ${f(H)} ঘণ্টা`, q === 1 ? `উত্তর = ${f(H)} ঘণ্টা` : `${p}/${q} অংশ = ${f(H)} × ${p}/${q} = ${f(ans)} ঘণ্টা`],
        trick: 'স্থির জলে সময় = 2t₁t₂/(t₁ + t₂) — দুই সময়ের সাধারণ গড় (t₁ + t₂)/2 নয়।',
      });
    },
  },
  {
    id: 'tdiff', lvl: 2, bn: 'উজানে কত ঘণ্টা বেশি লাগে (সময়ের পার্থক্য)',
    gen() {
      let s, b, d, tu, td;
      do { s = ri(1, 6); b = s + ri(2, 14); d = lcm(b + s, b - s) * ri(1, 2); tu = d / (b - s); td = d / (b + s); } while (d > 160 || tu > 20 || tu - td < 0.5);
      const dt = tu - td, [c, cb, , cg] = pick(CRAFT);
      if (Math.random() < 0.5) return mk({
        en: `${c} has a speed of ${b} km/h in still water and the stream flows at ${s} km/h. It takes ${hr(dt)} more to go a certain distance upstream than to go the same distance downstream. Find the distance.`,
        bn: `স্থির জলে একটি ${cg} গতি ${b} কিমি/ঘণ্টা, স্রোত ${s} কিমি/ঘণ্টা। একটি দূরত্ব উজানে যেতে ভাটির চেয়ে ${f(dt)} ঘণ্টা বেশি লাগে। দূরত্ব কত?`,
        ans: d, unit: ' km', wrong: [dt * b, dt * (b - s), 2 * d],
        steps: [`U = ${b - s}, D = ${b + s} km/h`, `d/${b - s} − d/${b + s} = ${f(dt)}`, `d × ${2 * s}/${(b + s) * (b - s)} = ${f(dt)}`, `d = ${f(dt)} × ${(b + s) * (b - s)}/${2 * s} = ${d} km`],
        trick: 'Δt = 2sd/(b² − s²) → d = Δt(b² − s²)/(2s)।',
      });
      return mk({
        en: `${c} whose speed in still water is ${b} km/h takes ${hr(dt)} more to go ${d} km upstream than to go ${d} km downstream. Find the speed of the stream.`,
        bn: `স্থির জলে ${b} কিমি/ঘণ্টা বেগের ${cb} ${d} কিমি উজানে যেতে, ${d} কিমি ভাটিতে যাওয়ার চেয়ে ${f(dt)} ঘণ্টা বেশি সময় নেয়। স্রোতের গতি কত?`,
        ans: s, unit: ' km/h', wrong: [s + 1, s + 2, s > 1 ? s - 1 : s + 3],
        steps: ['d/(b − s) − d/(b + s) = Δt → 2sd = Δt(b² − s²)', `${2 * d}s = ${f(dt)}(${b * b} − s²)`, `s = ${s} বসালে: বামপক্ষ = ${2 * d * s}, ডানপক্ষ = ${f(dt)} × ${b * b - s * s} = ${f(dt * (b * b - s * s))}`, `দুপক্ষ সমান → s = ${s} km/h`],
        trick: 'এটা দ্বিঘাত — options থেকে s বসিয়ে 2sd = Δt(b² − s²) মেলাও।',
      });
    },
  },
  {
    id: 'sameround', lvl: 3, bn: 'একই সময়ে p কিমি ভাটি = q কিমি উজান, সঙ্গে যাওয়া-আসার সময়',
    gen() {
      let p, q, k, d, T;
      do { p = ri(2, 9); q = ri(1, p - 1); k = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]); d = ri(2, 30) * 4; T = d / (p * k) + d / (q * k); } while (gcd(p, q) !== 1 || !clean(T) || !clean(d / (p * k)) || !clean(d / (q * k)) || T > 24 || T < 3 || ((p - q) * k) / 2 > 10 || ((p + q) * k) / 2 > 30);
      const D = p * k, U = q * k, b = (D + U) / 2, s = (D - U) / 2, askS = Math.random() < 0.6;
      const [w, wb] = pick([['A man', 'এক ব্যক্তি'], ['A boatman', 'এক মাঝি'], ['A fisherman', 'এক জেলে']]);
      return mk({
        en: `${w} rows to a place ${d} km away and comes back in ${hr(T)}. He finds that he can row ${p} km with the stream in the same time as ${q} km against the stream. Find ${askS ? 'the speed of the stream' : 'his speed in still water'}.`,
        bn: `${wb} ${d} কিমি দূরের একটি জায়গায় গিয়ে ${f(T)} ঘণ্টায় ফিরে আসেন। তিনি দেখেন, যে সময়ে স্রোতের দিকে ${p} কিমি যান, সেই সময়েই স্রোতের বিপক্ষে ${q} কিমি যান। ${askS ? 'স্রোতের গতি' : 'স্থির জলে তাঁর গতি'} কত?`,
        ans: askS ? s : b, unit: ' km/h', wrong: askS ? [b, U, (p - q) / 2 + 1] : [s, D, (p + q) / 2 + 1],
        steps: [`একই সময় → D : U = ${p} : ${q}; ধরি D = ${p}x, U = ${q === 1 ? '' : q}x`, `${d}/(${p}x) + ${d}/${q === 1 ? 'x' : `(${q}x)`} = ${f(T)}`, `${d} × ${p + q}/${p * q} = ${f(T * k)} → ${f(T * k)}/x = ${f(T)} → x = ${f(k)}`, `D = ${f(D)}, U = ${f(U)} km/h`, askS ? `s = (${f(D)} − ${f(U)})/2 = ${f(s)} km/h` : `b = (${f(D)} + ${f(U)})/2 = ${f(b)} km/h`],
        trick: 'প্রথমে দূরত্বের অনুপাত থেকে D : U, তারপর মোট সময় দিয়ে একটা ভাগের মান — দুই ধাপেই শেষ।',
      });
    },
  },
  {
    id: 'twospd', lvl: 3, bn: 'একই নদীতে দুই নৌকা: গতির সম্পর্ক থেকে',
    gen() {
      let b1, s, k, t, d1, d2;
      do { b1 = ri(4, 20); s = ri(1, 6); k = pick([1.5, 2, 2.5, 3]); t = ri(2, 10); d1 = (b1 + s) * t; d2 = (k * b1 + s) * t; } while (!Number.isInteger(d2) || d2 > 400);
      const ask = pick(['A', 'B', 'T']);
      const q = ask === 'A' ? ['the speed of A in still water', 'স্থির জলে A-র গতি'] : ask === 'B' ? ['the speed of B in still water', 'স্থির জলে B-র গতি'] : ['the time taken (in hours)', 'কত ঘণ্টা সময় লেগেছে'];
      const ans = ask === 'A' ? b1 : ask === 'B' ? k * b1 : t;
      return mk({
        en: `Two boats A and B on the same river cover ${d1} km and ${d2} km downstream respectively in the same time. The speed of B in still water is ${k} times that of A, and the stream flows at ${s} km/h. Find ${q[0]}.`,
        bn: `একই নদীতে A ও B দুটি নৌকা একই সময়ে ভাটিতে যথাক্রমে ${d1} কিমি ও ${d2} কিমি যায়। স্থির জলে B-র গতি A-র ${k} গুণ এবং স্রোতের গতি ${s} কিমি/ঘণ্টা। ${q[1]}?`,
        ans, unit: ask === 'T' ? ' hours' : ' km/h', wrong: ask === 'T' ? [d1 / b1, d2 / (k * b1), t + 1] : ask === 'A' ? [b1 + s, k * b1, d1 / t - 2 * s > 0 ? d1 / t - 2 * s : b1 + 2] : [k * b1 + s, b1, k * (b1 + s)],
        steps: [`সময় সমান → (b + ${s}) : (${k}b + ${s}) = ${d1} : ${d2}`, `${d2}(b + ${s}) = ${d1}(${k}b + ${s})`, `${d2}b + ${d2 * s} = ${f(k * d1)}b + ${d1 * s}`, `${f(k * d1 - d2)}b = ${(d2 - d1) * s} → b = ${b1} km/h (A)`, ask === 'A' ? `উত্তর: A-র গতি = ${b1} km/h` : ask === 'B' ? `B-র গতি = ${k} × ${b1} = ${f(k * b1)} km/h` : `সময় = ${d1} ÷ (${b1} + ${s}) = ${t} ঘণ্টা`],
        trick: 'একই সময় → দূরত্বের অনুপাত = downstream গতির অনুপাত; স্রোত দুজনের গতিতেই যোগ হয়।',
      });
    },
  },
];

const FIG = `<svg viewBox="0 0 380 150" role="img" aria-label="নদীতে নৌকা: স্রোতের অনুকূলে গতি b + s, প্রতিকূলে b − s">
<g fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.6"><path d="M10 40Q30 34 50 40T90 40T130 40T170 40T210 40T250 40T290 40T330 40T370 40"/><path d="M10 120Q30 114 50 120T90 120T130 120T170 120T210 120T250 120T290 120T330 120T370 120"/></g>
<g stroke="var(--c)" stroke-width="3" fill="none"><path d="M140 80H250M240 72L250 80L240 88"/></g>
<path d="M40 66H110L100 80H50Z" fill="none" stroke="currentColor" stroke-width="2.5"/>
<path d="M270 66H340L330 80H280Z" fill="none" stroke="currentColor" stroke-width="2.5"/>
<g fill="currentColor" font-size="13"><text x="160" y="70">স্রোত s</text><text x="30" y="104">উজানে: b − s</text><text x="262" y="104">ভাটিতে: b + s</text><text x="120" y="24">স্থির জলে নৌকার গতি b</text></g>
</svg>`;

const FIG_HAT = `<svg viewBox="0 0 380 120" role="img" aria-label="জলের সাপেক্ষে: মানুষ t মিনিট দূরে যায়, t মিনিটে ফেরে; বস্তু 2t মিনিট ভাসে">
<g stroke="currentColor" stroke-width="2"><path d="M20 60H360"/><path d="M120 50V70"/></g>
<circle cx="120" cy="60" r="5" fill="var(--c)"/>
<g stroke="var(--c)" stroke-width="2" fill="none"><path d="M120 40H40M50 34L40 40L50 46"/><path d="M40 84H250M240 78L250 84L240 90"/></g>
<g fill="currentColor" font-size="12"><text x="104" y="30">সেতু</text><text x="30" y="30">t মিনিট উজানে</text><text x="140" y="104">t মিনিট ফেরা</text><text x="262" y="64">বস্তু: s × 2t</text></g>
</svg>`;

const lessons = [
  {
    t: 'নৌকা ও স্রোত: চারটে শব্দ', lvl: 1, drill: ['dsus', 'basict', 'swim'],
    points: [
      'Still water (স্থির জল): স্রোত নেই; নৌকার নিজের গতি b।',
      'Stream / current (স্রোত): জলের গতি s।',
      'Downstream (ভাটিতে / অনুকূলে): স্রোতের দিকে, গতি D = b + s।',
      'Upstream (উজানে / প্রতিকূলে): স্রোতের উল্টো দিকে, গতি U = b − s।',
      'সাঁতারুর অঙ্কও একই নিয়মে — সাঁতারুর স্থির জলের গতি b।',
    ],
    fig: FIG,
    formula: ['D = b + s', 'U = b − s', 'Time = Distance / (b ± s)'],
    exs: [
      { q: 'স্থির জলে নৌকার গতি 10 কিমি/ঘণ্টা, স্রোত 2 কিমি/ঘণ্টা। উজানে 24 কিমি যেতে সময়?', steps: ['U = 10 − 2 = 8 km/h', 'সময় = 24 ÷ 8', '= 3 ঘণ্টা'] },
      { q: 'একজন সাঁতারু স্থির জলে 4 km/h, স্রোত 2 km/h। স্রোতের দিকে 600 m যেতে কত মিনিট?', steps: ['গতি = 4 + 2 = 6 km/h', '600 m = 0.6 km → সময় = 0.6/6 ঘণ্টা', '= 0.1 × 60 = 6 মিনিট'] },
    ],
  },
  {
    t: 'D ও U থেকে b ও s', lvl: 1, drill: ['still', 'fromdist', 'minperkm'],
    points: [
      'D = b + s আর U = b − s যোগ করলে 2b, বিয়োগ করলে 2s পাওয়া যায়।',
      'b = (D + U)/2, s = (D − U)/2।',
      'দূরত্ব ও সময় দেওয়া থাকলে আগে D = দূরত্ব/সময় ও U = দূরত্ব/সময় আলাদা করে বের করো।',
      'মোট দূরত্ব ÷ মোট সময় = গড় গতি, b নয়।',
      'সময় মিনিটে দেওয়া থাকলে (যেমন 1 km যেতে 4 মিনিট) আগে km/h করো: গতি = দূরত্ব × 60 ÷ মিনিট।',
    ],
    formula: ['b = (D + U)/2', 's = (D − U)/2'],
    exs: [
      { q: 'অনুকূলে 18 কিমি/ঘণ্টা, প্রতিকূলে 12 কিমি/ঘণ্টা। স্রোতের গতি?', steps: ['s = (D − U)/2', '= (18 − 12)/2', '= 3 km/h'] },
      { q: 'একটি নৌকা 3 ঘণ্টায় ভাটিতে 45 km এবং 4 ঘণ্টায় উজানে 36 km যায়। b?', steps: ['D = 45/3 = 15, U = 36/4 = 9 km/h', 'b = (15 + 9)/2', '= 12 km/h'] },
      { q: 'ভাটিতে 1 km যেতে 4 মিনিট, উজানে 1 km যেতে 6 মিনিট লাগে। স্রোত?', steps: ['D = 1 × 60/4 = 15 km/h', 'U = 1 × 60/6 = 10 km/h', 's = (15 − 10)/2 = 2.5 km/h'] },
    ],
  },
  {
    t: 'অনুপাত পদ্ধতি (Ratio method)', lvl: 2, drill: ['ktimes', 'bsratio', 'updr', 'pcttime'],
    points: [
      'D : U = m : n হলে b : s = (m + n) : (m − n)।',
      'b : s = p : q হলে D : U = (p + q) : (p − q)।',
      'একই দূরত্বে সময় গতির উল্টো: উজানে k গুণ সময় লাগলে D : U = k : 1, তাই b : s = (k + 1) : (k − 1)।',
      'সময় শতাংশে দেওয়া থাকলে (যেমন ভাটির সময় উজানের 40%) আগে সময়ের অনুপাত (40 : 100) বানাও, তারপর উল্টে D : U।',
      'একই সময়ে ভাটিতে d₁ ও উজানে d₂ গেলে D : U = d₁ : d₂।',
    ],
    formula: ['D : U = m : n ⇒ b : s = (m + n) : (m − n)', 'Upstream time = k × Downstream time ⇒ b : s = (k + 1) : (k − 1)', 'Same time: b : s = (d₁ + d₂) : (d₁ − d₂)'],
    exs: [
      { q: 'ভাটির সময় উজানের সময়ের 40%। b : s?', steps: ['t(down) : t(up) = 40 : 100 = 2 : 5', 'D : U = 5 : 2', 'b : s = (5 + 2) : (5 − 2) = 7 : 3'] },
      { q: 'এক ব্যক্তির উজানে যেতে ভাটির 3 গুণ সময় লাগে; স্থির জলে গতি 8 km/h। স্রোত?', steps: ['b : s = (3 + 1) : (3 − 1) = 2 : 1', '2 ভাগ = 8 → 1 ভাগ = 4', 's = 4 km/h'] },
    ],
  },
  {
    t: 'যাওয়া-আসা (Round trip)', lvl: 2, drill: ['roundtime', 'rounddist', 'avg', 'stilltime'],
    points: [
      'মোট সময় T = d/(b + s) + d/(b − s) = 2bd/(b² − s²)।',
      'তাই দূরত্ব d = T(b² − s²)/(2b)।',
      'যাওয়া-আসার গড় গতি = 2DU/(D + U) = (b² − s²)/b — সবসময় b-র চেয়ে কম।',
      'স্রোত থাকলে যাওয়া-আসায় সময় স্থির জলের চেয়ে বেশি লাগে।',
      'একই দূরত্ব ভাটিতে t₁ ও উজানে t₂ সময়ে গেলে স্থির জলে সময় = 2t₁t₂/(t₁ + t₂) — দূরত্ব LCM(t₁, t₂) ধরে করলে সহজ।',
    ],
    formula: ['T = 2bd/(b² − s²)', 'd = T(b² − s²)/(2b)', 'Average speed (round trip) = (b² − s²)/b', 'Still-water time = 2t₁t₂/(t₁ + t₂)'],
    exs: [
      { q: 'স্থির জলে 5 কিমি/ঘণ্টা, স্রোত 1 কিমি/ঘণ্টা। একটি জায়গায় গিয়ে ফিরতে 1 ঘণ্টা লাগে। দূরত্ব?', steps: ['d = T(b² − s²)/(2b)', '= 1 × (25 − 1)/10', '= 2.4 km'] },
      { q: 'b = 10, s = 2 km/h হলে যাওয়া-আসার গড় গতি?', steps: ['D = 12, U = 8', 'গড় = 2 × 12 × 8/20 = 9.6 km/h', 'অথবা (100 − 4)/10 = 9.6 km/h'] },
      { q: 'একটি দূরত্ব ভাটিতে 6 ঘণ্টায় ও উজানে 12 ঘণ্টায় যায়। স্থির জলে ওই দূরত্বের 3/4 যেতে কত সময়?', steps: ['দূরত্ব = LCM(6, 12) = 12 km ধরি', 'D = 2, U = 1 → b = 1.5 km/h', 'পুরো দূরত্ব = 12 ÷ 1.5 = 8 ঘণ্টা', '3/4 অংশ = 6 ঘণ্টা'] },
    ],
  },
  {
    t: 'সময় থেকে স্রোতের গতি', lvl: 2, drill: ['streamt', 'samet', 'tdiff'],
    points: [
      'একই দূরত্ব ভাটিতে t₁ ও উজানে t₂ সময়ে গেলে: (b + s)t₁ = (b − s)t₂।',
      'তাই s = b(t₂ − t₁)/(t₁ + t₂) এবং b = s(t₁ + t₂)/(t₂ − t₁)।',
      'দূরত্ব না জানলেও স্রোত বের হয়; দূরত্ব চাইলে পরে (b + s)t₁।',
      'উজানে Δt ঘণ্টা বেশি লাগলে: d/(b − s) − d/(b + s) = Δt, অর্থাৎ Δt = 2sd/(b² − s²)।',
    ],
    formula: ['(b + s)t₁ = (b − s)t₂', 's = b(t₂ − t₁)/(t₁ + t₂)', 'Δt = 2sd/(b² − s²)'],
    exs: [
      { q: 'স্থির জলে 15 km/h বেগের নৌকা দুই ঘাটের মধ্যে ভাটিতে 2 ঘণ্টা, উজানে 3 ঘণ্টা নেয়। স্রোত?', steps: ['s = 15 × (3 − 2)/(2 + 3)', '= 15/5', '= 3 km/h (দূরত্ব = 18 × 2 = 36 km)'] },
      { q: 'একই সময়ে ভাটিতে 40 km ও উজানে 24 km যায়; স্রোত 2 km/h। b?', steps: ['b : s = (40 + 24) : (40 − 24) = 64 : 16 = 4 : 1', '1 ভাগ = 2', 'b = 8 km/h'] },
      { q: 'b = 12, s = 4 km/h; একটি দূরত্ব উজানে যেতে ভাটির চেয়ে 3 ঘণ্টা বেশি লাগে। দূরত্ব?', steps: ['U = 8, D = 16 km/h', 'd/8 − d/16 = 3 → d/16 = 3', 'd = 48 km'] },
    ],
  },
  {
    t: 'দুই যাত্রার সমীকরণ ও দ্বিঘাতের প্রশ্ন', lvl: 3, drill: ['system', 'findb', 'finds', 'sameround'],
    points: [
      'দুটো যাত্রায় দূরত্ব ও মোট সময় দিলে 1/D = p, 1/U = q ধরো — দুটো সরল সমীকরণ।',
      'দূরত্বগুলো সাধারণত D ও U-এর গুণিতক: downstream দূরত্বগুলোর HCF থেকে D আন্দাজ করা যায়।',
      'b জানা, s অজানা (বা উল্টো) আর মোট সময় দেওয়া থাকলে: b² − s² = 2bd/T।',
      'Options বসিয়ে যাচাই সবচেয়ে দ্রুত: d/(b + s) + d/(b − s) = T মিলছে কিনা দেখো।',
      'যে সময়ে ভাটিতে p km, সেই সময়ে উজানে q km — তাহলে D = px, U = qx; মোট সময় থেকে x বের করো।',
    ],
    formula: ['x₁/D + y₁/U = T₁, x₂/D + y₂/U = T₂', 'b² − s² = 2bd/T'],
    exs: [
      { q: 'একটি নৌকা 6 ঘণ্টায় ভাটিতে 48 km ও উজানে 24 km যায়; 7 ঘণ্টায় ভাটিতে 32 km ও উজানে 40 km। b ও s?', steps: ['ধরি 1/D = y, 1/U = x: 48y + 24x = 6, 32y + 40x = 7', 'প্রথমটি × 2: 96y + 48x = 12; দ্বিতীয়টি × 3: 96y + 120x = 21', 'বিয়োগ: 72x = 9 → x = 1/8 → U = 8; তারপর 48y = 6 − 3 = 3 → D = 16', 'b = (16 + 8)/2 = 12 km/h, s = (16 − 8)/2 = 4 km/h'] },
      { q: 'b = 9 km/h; উজানে 20 km গিয়ে ফিরতে মোট 4.5 ঘণ্টা লাগে। স্রোত?', steps: ['b² − s² = 2 × 9 × 20/4.5 = 80', 's² = 81 − 80 = 1', 's = 1 km/h'] },
      { q: '24 km দূরে গিয়ে ফিরতে 5 ঘণ্টা লাগে; যে সময়ে ভাটিতে 3 km, সেই সময়ে উজানে 2 km যায়। স্রোত?', steps: ['D = 3x, U = 2x', '24/(3x) + 24/(2x) = 5 → 20/x = 5 → x = 4', 'D = 12, U = 8 km/h', 's = (12 − 8)/2 = 2 km/h'] },
    ],
  },
  {
    t: 'ভাসমান বস্তু ও মুখোমুখি দুই নৌকা', lvl: 3, drill: ['hat', 'twoboats', 'twospd'],
    points: [
      'জলের সাপেক্ষে ভাবলে স্রোত উধাও: ভাসমান বস্তু জলে স্থির, নৌকা দুদিকেই b বেগে চলে।',
      'টুপি ফেলে t মিনিট পরে ঘুরলে, ফিরতেও t মিনিট — বস্তু মোট 2t সময় ভাসে। স্রোত = দূরত্ব ÷ 2t।',
      'মুখোমুখি দুই নৌকা (একটি ভাটিতে, একটি উজানে): relative speed = (b₁ + s) + (b₂ − s) = b₁ + b₂।',
      'একই দিকে দুই নৌকা: relative speed = b₁ − b₂ — এখানেও স্রোত কেটে যায়।',
      'একই নদীতে দুই নৌকা একই সময়ে ভাটিতে d₁ ও d₂ গেলে (b₁ + s) : (b₂ + s) = d₁ : d₂।',
    ],
    fig: FIG_HAT,
    formula: ['Floating object: s = x / (2t)', 'Boats towards each other: Relative speed = b₁ + b₂', 'Meeting point from upstream end = (b₁ + s) × T'],
    exs: [
      { q: 'উজানে চলার সময় সেতুর নিচে টুপি পড়ে গেল; 15 মিনিট পরে ঘুরে সেতু থেকে 1 km ভাটিতে টুপি পাওয়া গেল। স্রোত?', steps: ['টুপি ভেসেছে 2 × 15 = 30 মিনিট = 0.5 ঘণ্টা', 'স্রোত = 1 ÷ 0.5', '= 2 km/h'] },
      { q: 'P থেকে 60 km ভাটিতে Q। স্থির জলে 12 ও 8 km/h বেগের দুই নৌকা P ও Q থেকে মুখোমুখি রওনা দেয়, স্রোত 3 km/h। কখন ও P থেকে কত দূরে দেখা?', steps: ['relative speed = 15 + 5 = 20 km/h (= 12 + 8)', 'সময় = 60 ÷ 20 = 3 ঘণ্টা', 'P থেকে = 15 × 3 = 45 km'] },
    ],
  },
];

const calcs = [
  {
    id: 'bs', name: 'D ও U থেকে নৌকা ও স্রোতের গতি', fields: [{ k: 'd', l: 'অনুকূলে গতি D', d: 18 }, { k: 'u', l: 'প্রতিকূলে গতি U', d: 12 }],
    run: ({ d, u }) => (d <= 0 || u <= 0 || u > d ? null : { ans: `b = ${f((d + u) / 2)}, s = ${f((d - u) / 2)} km/h`, steps: [`b = (${f(d)} + ${f(u)})/2 = ${f((d + u) / 2)}`, `s = (${f(d)} − ${f(u)})/2 = ${f((d - u) / 2)}`] }),
  },
  {
    id: 'round', name: 'যাওয়া-আসার মোট সময়', fields: [{ k: 'b', l: 'স্থির জলে গতি b', d: 10 }, { k: 's', l: 'স্রোতের গতি s', d: 2 }, { k: 'x', l: 'একদিকের দূরত্ব (km)', d: 24 }],
    run: ({ b, s, x }) => {
      if (b <= s || s < 0 || x <= 0) return null;
      const t1 = x / (b + s), t2 = x / (b - s);
      return { ans: `${f(t1 + t2)} ঘণ্টা`, steps: [`অনুকূলে: ${f(x)} ÷ ${f(b + s)} = ${f(t1)} ঘণ্টা`, `প্রতিকূলে: ${f(x)} ÷ ${f(b - s)} = ${f(t2)} ঘণ্টা`, `মোট = ${f(t1 + t2)} ঘণ্টা`] };
    },
  },
  {
    id: 'avg', name: 'যাওয়া-আসার গড় গতি', fields: [{ k: 'b', l: 'স্থির জলে গতি b', d: 10 }, { k: 's', l: 'স্রোতের গতি s', d: 2 }],
    run: ({ b, s }) => (b <= s || s < 0 ? null : { ans: `${f((b * b - s * s) / b)} km/h`, steps: [`D = ${f(b + s)}, U = ${f(b - s)}`, 'গড় = (b² − s²)/b', `= (${f(b * b)} − ${f(s * s)})/${f(b)} = ${f((b * b - s * s) / b)} km/h`] }),
  },
  {
    id: 'ratio', name: 'D : U থেকে b : s', fields: [{ k: 'm', l: 'Downstream ভাগ m', d: 5 }, { k: 'n', l: 'Upstream ভাগ n', d: 2 }],
    run: ({ m, n }) => (m <= n || n <= 0 ? null : { ans: `b : s = ${f(m + n)} : ${f(m - n)}`, steps: ['b : s = (m + n) : (m − n)', `= (${f(m)} + ${f(n)}) : (${f(m)} − ${f(n)})`, `= ${f(m + n)} : ${f(m - n)}`] }),
  },
];

const notes = {
  concept: [
    'নৌকার নিজের গতি b (স্থির জলে), জলের গতি s। নৌকা যেদিকেই যাক, জল তাকে নিজের দিকে টানে।',
    'স্রোতের দিকে (downstream / ভাটিতে / অনুকূলে) গতি D = b + s; উল্টো দিকে (upstream / উজানে / প্রতিকূলে) গতি U = b − s।',
    'D আর U থেকে উল্টো দিকে: b = (D + U)/2, s = (D − U)/2 — এই চার সূত্রেই পুরো অধ্যায়।',
    'তারপর সবই সাধারণ গতি-সময়-দূরত্ব: সময় = দূরত্ব ÷ (ঠিক দিকের গতি)।',
    'একই দূরত্বে সময় গতির উল্টো অনুপাতে; একই সময়ে দূরত্ব গতির সমানুপাতে — তাই বেশিরভাগ অঙ্ক অনুপাতে শেষ হয়।',
    'D : U = m : n হলে b : s = (m + n) : (m − n) — অনুপাত পদ্ধতির চাবিকাঠি।',
    'যাওয়া-আসায় স্রোত যতটা সময় বাঁচায় তার চেয়ে বেশি নষ্ট করে; তাই round trip-এর গড় গতি (b² − s²)/b, b-র চেয়ে কম।',
    'জলের সাপেক্ষে ভাবলে স্রোত উধাও হয়ে যায় — ভাসমান বস্তু ও মুখোমুখি দুই নৌকার অঙ্কে এটাই সবচেয়ে বড় কৌশল।',
    'সাঁতারু, মোটরবোট, স্টিমার — সবার অঙ্ক একই নিয়মে; শুধু unit (m, মিনিট) km/h-এ আনতে হয়।',
  ],
  patterns: [
    {
      name: 'b ও s থেকে D বা U', identify: 'দেখলেই বুঝবে: স্থির জলের গতি ও স্রোতের গতি দেওয়া, অনুকূলে/প্রতিকূলে গতি চাওয়া।',
      method: ['Downstream হলে যোগ: D = b + s', 'Upstream হলে বিয়োগ: U = b − s'],
      trap: 'অনুকূল = ভাটি = downstream; শব্দ গুলিয়ে ফেললে উল্টো উত্তর।',
      ex: { q: 'b = 14 km/h, s = 4 km/h। D ও U?', steps: ['D = 14 + 4 = 18 km/h', 'U = 14 − 4 = 10 km/h'] }, types: ['dsus'],
    },
    {
      name: 'D ও U থেকে b ও s', identify: 'দেখলেই বুঝবে: "rows downstream at x km/h and upstream at y km/h" — স্থির জলের গতি বা স্রোত চাওয়া।',
      method: ['b = (D + U)/2', 's = (D − U)/2'], shortcut: 'b = (D + U)/2, s = (D − U)/2',
      ex: { q: 'D = 21, U = 13 km/h। b ও s?', steps: ['b = (21 + 13)/2 = 17 km/h', 's = (21 − 13)/2 = 4 km/h'] }, types: ['still'],
    },
    {
      name: 'দূরত্ব-সময় থেকে D ও U', identify: 'দেখলেই বুঝবে: "x km downstream in t₁ hours and y km upstream in t₂ hours" বা "36 km উজানে, 48 km ভাটিতে, প্রতিবার 6 ঘণ্টা"।',
      method: ['D = ভাটির দূরত্ব ÷ ভাটির সময়', 'U = উজানের দূরত্ব ÷ উজানের সময়', 'তারপর b = (D + U)/2, s = (D − U)/2'],
      trap: 'মোট দূরত্ব ÷ মোট সময় দিয়ে b হয় না।',
      ex: { q: 'ভাটিতে 3.5 ঘণ্টায় 63 km, উজানে 2.5 ঘণ্টায় 30 km। b ও s?', steps: ['D = 63 ÷ 3.5 = 18 km/h', 'U = 30 ÷ 2.5 = 12 km/h', 'b = 15 km/h, s = 3 km/h'] }, types: ['fromdist'],
    },
    {
      name: 'মিনিট / মিটারে দেওয়া (unit বদল)', identify: 'দেখলেই বুঝবে: "1 km in 4 minutes", "750 m in 11.25 min" — সময় মিনিটে বা দূরত্ব মিটারে।',
      method: ['গতি (km/h) = দূরত্ব (km) × 60 ÷ মিনিট', 'D ও U আলাদা বের করো', 'b, s সূত্রে বসাও'],
      trap: 'মিনিটগুলোর গড় বা পার্থক্য সরাসরি নেওয়া।',
      ex: { q: 'ভাটিতে 1 km যেতে 4 মিনিট, উজানে 1 km যেতে 6 মিনিট। b?', steps: ['D = 60/4 = 15 km/h', 'U = 60/6 = 10 km/h', 'b = (15 + 10)/2 = 12.5 km/h'] }, types: ['minperkm', 'swim'],
    },
    {
      name: 'নির্দিষ্ট দূরত্বে সময়', identify: 'দেখলেই বুঝবে: b, s ও একদিকের দূরত্ব দেওয়া, সময় চাওয়া (সাঁতারুও)।',
      method: ['দিক দেখে গতি = b + s বা b − s', 'সময় = দূরত্ব ÷ গতি', 'মিটার/মিনিট হলে unit মেলাও'],
      ex: { q: 'b = 16, s = 4 km/h; উজানে 60 km যেতে কত সময়?', steps: ['U = 16 − 4 = 12 km/h', 'সময় = 60 ÷ 12 = 5 ঘণ্টা'] }, types: ['basict', 'swim'],
    },
    {
      name: 'যাওয়া-আসার মোট সময়', identify: 'দেখলেই বুঝবে: "goes x km downstream and comes back" — মোট সময় চাওয়া।',
      method: ['যেতে = d/(b + s)', 'ফিরতে = d/(b − s)', 'যোগ করো'], shortcut: 'T = 2bd/(b² − s²)',
      trap: '2d/b (স্থির জলের সময়) উত্তর নয়।',
      ex: { q: 'b = 9, s = 3 km/h, d = 36 km; যাওয়া-আসার মোট সময়?', steps: ['যেতে = 36 ÷ 12 = 3 ঘণ্টা', 'ফিরতে = 36 ÷ 6 = 6 ঘণ্টা', 'মোট = 9 ঘণ্টা'] }, types: ['roundtime'],
    },
    {
      name: 'মোট সময় থেকে দূরত্ব', identify: 'দেখলেই বুঝবে: "takes T hours to row to a place and back" — দূরত্ব চাওয়া।',
      method: ['d/(b + s) + d/(b − s) = T', 'd = T(b² − s²)/(2b)'], shortcut: 'd = T(b² − s²)/(2b)',
      ex: { q: 'b = 7, s = 3 km/h; গিয়ে ফিরতে 7 ঘণ্টা। দূরত্ব?', steps: ['d = 7 × (49 − 9)/(2 × 7)', '= 7 × 40/14', '= 20 km'] }, types: ['rounddist'],
    },
    {
      name: 'যাওয়া-আসার গড় গতি', identify: 'দেখলেই বুঝবে: "average speed for the whole journey (downstream and back)"।',
      method: ['দূরত্ব সমান → গড় = 2DU/(D + U)', 'বা সরাসরি (b² − s²)/b'], shortcut: 'Average = (b² − s²)/b = DU/b',
      trap: 'b বা (D + U)/2 লিখে দেওয়া — দুটোই ভুল।',
      ex: { q: 'b = 10, s = 5 km/h; round trip গড় গতি?', steps: ['D = 15, U = 5', 'গড় = 2 × 15 × 5/20', '= 7.5 km/h'] }, types: ['avg'],
    },
    {
      name: 'উজানে k গুণ সময় / সময়ের অনুপাত', identify: 'দেখলেই বুঝবে: "takes thrice as long to row up as to row down", "time ratio 7 : 6"।',
      method: ['t(up) : t(down) = k : 1 → D : U = k : 1', 'b : s = (k + 1) : (k − 1)', 'দেওয়া মান থেকে এক ভাগ বের করো'], shortcut: 'b : s = (k + 1) : (k − 1)',
      ex: { q: 'উজানে ভাটির 4 গুণ সময় লাগে; s = 3 km/h। b?', steps: ['b : s = 5 : 3', '3 ভাগ = 3 → 1 ভাগ = 1', 'b = 5 km/h'] }, types: ['ktimes'],
    },
    {
      name: 'সময় শতাংশে (x% বেশি / x%)', identify: 'দেখলেই বুঝবে: "takes 50% more time upstream", "downstream time is 40% of upstream time"।',
      method: ['শতাংশকে সময়ের অনুপাতে আনো (150 : 100 = 3 : 2)', 'উল্টে D : U', 'b : s = (m + n) : (m − n)'],
      trap: '"100% বেশি" মানে 2 গুণ, 1 গুণ নয়।',
      ex: { q: 'উজানে 50% বেশি সময় লাগে; s = 2 km/h। b?', steps: ['t(up) : t(down) = 3 : 2 → D : U = 3 : 2', 'b : s = 5 : 1', 'b = 5 × 2 = 10 km/h'] }, types: ['pcttime'],
    },
    {
      name: 'b : s দেওয়া, অন্যদিকের সময়', identify: 'দেখলেই বুঝবে: "speed of boat and stream are in the ratio p : q; downstream takes t hours, find upstream time"।',
      method: ['D : U = (p + q) : (p − q)', 'সময় উল্টো: t(down) : t(up) = (p − q) : (p + q)', 'এক ভাগ বের করে গুণ'],
      ex: { q: 'b : s = 5 : 2; ভাটিতে 6 ঘণ্টা লাগে। উজানে?', steps: ['D : U = 7 : 3', 't(down) : t(up) = 3 : 7', '3 ভাগ = 6 → 1 ভাগ = 2 → উজানে 14 ঘণ্টা'] }, types: ['bsratio'],
    },
    {
      name: 'D : U থেকে b : s (বা b : U)', identify: 'দেখলেই বুঝবে: শুধু অনুপাত দেওয়া, অনুপাত চাওয়া; কোনো সংখ্যা নেই।',
      method: ['D = mx, U = nx ধরো', 'b = (m + n)x/2, s = (m − n)x/2', 'চাওয়া জোড়ার অনুপাত লেখো'],
      ex: { q: 'D : U = 9 : 5। b : s?', steps: ['b : s = (9 + 5) : (9 − 5)', '= 14 : 4', '= 7 : 2'] }, types: ['updr'],
    },
    {
      name: 'একই দূরত্ব t₁ ও t₂ সময়ে, b জানা', identify: 'দেখলেই বুঝবে: দুই ঘাট, ভাটিতে t₁ ঘণ্টা, ফিরতে t₂ ঘণ্টা, স্থির জলের গতি দেওয়া।',
      method: ['(b + s)t₁ = (b − s)t₂', 's = b(t₂ − t₁)/(t₁ + t₂)', 'দূরত্ব চাইলে (b + s)t₁'], shortcut: 's = b(t₂ − t₁)/(t₁ + t₂)',
      ex: { q: 'b = 20 km/h; ভাটিতে 3 ঘণ্টা, উজানে 5 ঘণ্টা। s ও দূরত্ব?', steps: ['s = 20 × 2/8 = 5 km/h', 'দূরত্ব = 25 × 3 = 75 km'] }, types: ['streamt'],
    },
    {
      name: 'একই সময়ে ভাটিতে d₁, উজানে d₂', identify: 'দেখলেই বুঝবে: "in the same time as it goes ... upstream"।',
      method: ['সময় সমান → D : U = d₁ : d₂', 'b : s = (d₁ + d₂) : (d₁ − d₂)', 'জানা মান দিয়ে ভাগ বের করো'],
      ex: { q: 'যে সময়ে ভাটিতে 45 km, সেই সময়ে উজানে 27 km; s = 3। b?', steps: ['b : s = 72 : 18 = 4 : 1', '1 ভাগ = 3', 'b = 12 km/h'] }, types: ['samet'],
    },
    {
      name: 'স্থির জলে কত সময় লাগবে', identify: 'দেখলেই বুঝবে: ভাটিতে t₁, উজানে t₂ ঘণ্টা — "how long in still water (to row the distance / 3/5 of it)"।',
      method: ['দূরত্ব = LCM(t₁, t₂) ধরো', 'D, U, তারপর b = (D + U)/2', 'সময় = দূরত্ব ÷ b; ভগ্নাংশ থাকলে গুণ'], shortcut: 'Still-water time = 2t₁t₂/(t₁ + t₂)',
      trap: '(t₁ + t₂)/2 নেওয়া।',
      ex: { q: 'ভাটিতে 6 ঘণ্টা, উজানে 12 ঘণ্টা। স্থির জলে 3/4 অংশ?', steps: ['পুরো দূরত্ব স্থির জলে = 2 × 6 × 12/18 = 8 ঘণ্টা', '3/4 অংশ = 6 ঘণ্টা'] }, types: ['stilltime'],
    },
    {
      name: 'উজানে Δt ঘণ্টা বেশি', identify: 'দেখলেই বুঝবে: "takes 3 hours more to go upstream than downstream"।',
      method: ['d/(b − s) − d/(b + s) = Δt', '2sd/(b² − s²) = Δt', 'd চাইলে সরাসরি; s চাইলে options বসাও'], shortcut: 'd = Δt(b² − s²)/(2s)',
      ex: { q: 'b = 12, s = 4 km/h; উজানে 3 ঘণ্টা বেশি লাগে। দূরত্ব?', steps: ['d = 3 × (144 − 16)/8', '= 3 × 128/8', '= 48 km'] }, types: ['tdiff'],
    },
    {
      name: 'দুই যাত্রার জোড়া সমীকরণ', identify: 'দেখলেই বুঝবে: দুটো বাক্য — "x₁ km down ও y₁ km up in T₁ hours; x₂ km down ও y₂ km up in T₂ hours"।',
      method: ['1/D = p, 1/U = q ধরো', 'x₁p + y₁q = T₁, x₂p + y₂q = T₂', 'একটা চলক বাদ দিয়ে সমাধান', 'b, s বের করো'],
      shortcut: 'Options থেকে D ও U বসিয়ে দুটো সময় মেলাও।',
      ex: { q: '4 ঘণ্টায় ভাটিতে 30 km ও উজানে 16 km; 5 ঘণ্টায় ভাটিতে 60 km ও উজানে 8 km। D ও U?', steps: ['30p + 16q = 4, 60p + 8q = 5', 'প্রথমটি × 2: 60p + 32q = 8; বিয়োগ: 24q = 3 → U = 8', '30p = 4 − 2 = 2 → D = 15', 'b = 11.5, s = 3.5 km/h'] }, types: ['system'],
    },
    {
      name: 'মোট সময় দেওয়া, b বা s অজানা (দ্বিঘাত)', identify: 'দেখলেই বুঝবে: যাওয়া-আসার মোট সময় দেওয়া, আর b বা s-এর একটা অজানা।',
      method: ['2bd/(b² − s²) = T', 's অজানা: b² − s² = 2bd/T', 'b অজানা: options বসিয়ে যাচাই'], shortcut: 'b² − s² = 2bd/T',
      ex: { q: 'b = 8 km/h; 15 km গিয়ে ফিরতে 4 ঘণ্টা। s?', steps: ['b² − s² = 2 × 8 × 15/4 = 60', 's² = 64 − 60 = 4', 's = 2 km/h'] }, types: ['finds', 'findb'],
    },
    {
      name: 'একই-সময় অনুপাত + যাওয়া-আসার সময়', identify: 'দেখলেই বুঝবে: "can row p km with the stream in the same time as q km against it" এবং "goes d km and comes back in T hours"।',
      method: ['D = px, U = qx', 'd/(px) + d/(qx) = T থেকে x', 'D, U → b, s'],
      ex: { q: '24 km গিয়ে ফিরতে 5 ঘণ্টা; ভাটির 3 km = উজানের 2 km (একই সময়ে)। s?', steps: ['D = 3x, U = 2x', '8/x + 12/x = 5 → x = 4', 'D = 12, U = 8', 's = 2 km/h'] }, types: ['sameround'],
    },
    {
      name: 'ভাসমান টুপি / বল / কাঠ', identify: 'দেখলেই বুঝবে: কিছু জলে পড়ে গেছে, কিছুক্ষণ পরে ঘুরে তুলে আনে।',
      method: ['জলের সাপেক্ষে বস্তু স্থির', 'যতক্ষণ দূরে গেছে, ফিরতেও ততক্ষণ → মোট 2t', 'স্রোত = তীর থেকে বস্তুর সরণ ÷ 2t'], shortcut: 's = x/(2t)',
      trap: 'নৌকার গতি অপ্রয়োজনীয় তথ্য; সেটা ব্যবহার করলে ভুল।',
      ex: { q: 'টুপি পড়ার 20 মিনিট পরে ঘুরে সেতু থেকে 2 km ভাটিতে পেল। s?', steps: ['ভেসেছে 40 মিনিট = 2/3 ঘণ্টা', 's = 2 ÷ 2/3 = 3 km/h'] }, types: ['hat'],
    },
    {
      name: 'মুখোমুখি দুই নৌকা', identify: 'দেখলেই বুঝবে: নদীর দুই ঘাট থেকে দুই নৌকা পরস্পরের দিকে।',
      method: ['relative speed = (b₁ + s) + (b₂ − s) = b₁ + b₂', 'সময় = দূরত্ব ÷ (b₁ + b₂)', 'কোথায় দেখা: নিজের আসল গতি × সময়'],
      ex: { q: '72 km দূরের দুই ঘাট; উজানের ঘাট থেকে b = 10, ভাটির ঘাট থেকে b = 8, s = 2। কখন ও কোথায়?', steps: ['সময় = 72 ÷ 18 = 4 ঘণ্টা', 'উজানের ঘাট থেকে = 12 × 4 = 48 km'] }, types: ['twoboats'],
    },
    {
      name: 'একই নদীতে দুই নৌকা, গতির সম্পর্ক', identify: 'দেখলেই বুঝবে: A ও B একই সময়ে ভাটিতে ভিন্ন দূরত্ব; B-র গতি A-র k গুণ / কিছু বেশি।',
      method: ['(b₁ + s) : (b₂ + s) = d₁ : d₂', 'b₂ = k·b₁ বসিয়ে এক চলকের সমীকরণ', 'সমাধান করে বাকিটা'],
      ex: { q: 'একই সময়ে A ভাটিতে 24 km, B 42 km; B-র গতি A-র 2 গুণ, s = 2। A-র গতি?', steps: ['42(b + 2) = 24(2b + 2)', '42b + 84 = 48b + 48', '6b = 36 → b = 6 km/h'] }, types: ['twospd'],
    },
    {
      name: 'দুই পথে স্রোতের গতি আলাদা', identify: 'দেখলেই বুঝবে: "while returning, the speed of the stream became …" বা নৌকার গতি ফেরার সময় বদলায়।',
      method: ['প্রতিটি পথের নিজের গতি আলাদা করে লেখো', 'প্রতিটি পথের সময় আলাদা', 'যোগ বা তুলনা করো'],
      trap: 'একই s দুদিকে ধরে নেওয়া।',
      ex: { q: 'b = 10; যাওয়ার সময় s = 2, ফেরার সময় s = 4। 24 km গিয়ে ফিরতে মোট সময়?', steps: ['যেতে = 24 ÷ 12 = 2 ঘণ্টা', 'ফিরতে = 24 ÷ 6 = 4 ঘণ্টা', 'মোট = 6 ঘণ্টা'] },
    },
  ],
  mistakes: [
    'Downstream-এ বিয়োগ আর upstream-এ যোগ করা (শব্দ উল্টে ফেলা)।',
    'মোট দূরত্ব ÷ মোট সময়কে স্থির জলের গতি ভাবা।',
    'যাওয়া-আসার গড় গতি = b ধরে নেওয়া; আসলে (b² − s²)/b।',
    'সময়ের অনুপাতকে সরাসরি গতির অনুপাত ধরা — একই দূরত্বে সময় উল্টো অনুপাতে।',
    '"x% বেশি সময়" কে (100 − x) দিয়ে হিসাব করা।',
    'মিনিট বা মিটার km/h-এ না এনে সূত্রে বসানো।',
    'ভাসমান বস্তুর অঙ্কে 2t না নিয়ে শুধু t দিয়ে ভাগ করা।',
    'মুখোমুখি দুই নৌকায় relative speed-এ স্রোত যোগ/বিয়োগ করা — সেটা কেটে যায়।',
    'b < s হলে নৌকা উজানে যেতেই পারে না — এমন option বাদ দাও।',
  ],
  revise: [
    'D = b + s, U = b − s',
    'b = (D + U)/2, s = (D − U)/2',
    'D : U = m : n ⇒ b : s = (m + n) : (m − n)',
    'Upstream time = k × Downstream time ⇒ b : s = (k + 1) : (k − 1)',
    'Same time: b : s = (d₁ + d₂) : (d₁ − d₂)',
    'Round trip time T = 2bd/(b² − s²)',
    'Distance d = T(b² − s²)/(2b)',
    'Average speed (round trip) = (b² − s²)/b',
    's = b(t₂ − t₁)/(t₁ + t₂)',
    'Still-water time = 2t₁t₂/(t₁ + t₂)',
    'Δt (up − down) = 2sd/(b² − s²)',
    'b² − s² = 2bd/T',
    'Floating object: s = x/(2t)',
    'Boats towards each other: relative speed = b₁ + b₂',
    'Speed (km/h) = km × 60 / minutes',
  ],
};

export default { id: 'boats', icon: '⛵', en: 'Boats & Streams', bn: 'নৌকা ও স্রোত', color: '#0891b2', types, lessons, calcs, notes };
