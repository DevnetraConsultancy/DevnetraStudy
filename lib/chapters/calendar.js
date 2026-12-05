import { ri, pick, shuffle, mk, mkS } from '../util.js';

const sum = (a) => a.reduce((s, v) => s + v, 0);

const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DB = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MB = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const D = (i) => DN[((i % 7) + 7) % 7];
const Bd = (i) => DB[((i % 7) + 7) % 7];
const dow = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
const days = (y1, m1, d1, y2, m2, d2) => Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
const mlen = (y, m) => (m === 2 && leap(y) ? 29 : MD[m - 1]);
const doy = (y, m, d) => MD.slice(0, m - 1).reduce((s, v) => s + v, 0) + (m > 2 && leap(y) ? 1 : 0) + d;
const dayWrong = (ans, extra = []) => [...extra, ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].map((v) => (typeof v === 'number' ? D(v) : v));

// Odd-day method; returns steps and the weekday index (0 = Sunday)
function oddDay(y, m, d) {
  const Y1 = y - 1, c4 = Math.floor(Y1 / 400) * 400, rem = Y1 % 400, cent = Math.floor(rem / 100), yy = rem % 100;
  const oc = [0, 5, 3, 1][cent], ly = Math.floor(yy / 4), oy = (yy + ly) % 7, n = doy(y, m, d), od = n % 7, tot = oc + oy + od, r = tot % 7;
  const steps = [
    `সম্পূর্ণ বছর = ${Y1} = ${c4}${cent ? ` + ${cent * 100}` : ''}${yy ? ` + ${yy}` : ''}`,
    `${c4} বছরে বিজোড় দিন 0${cent ? `; ${cent * 100} বছরে ${oc}` : ''}`,
    `${yy} বছরে লিপ ইয়ার ${ly}টি → বিজোড় দিন = ${yy} + ${ly} = ${yy + ly} → ${oy}`,
    `${y}-এর 1 জানুয়ারি থেকে ${d} ${MB[m - 1]} = ${n} দিন → ${n} ÷ 7-এর ভাগশেষ ${od}`,
    `মোট বিজোড় দিন = ${oc} + ${oy} + ${od} = ${tot} → ${r} → ${DB[r]} (${DN[r]})`,
  ];
  return { r, steps };
}

const types = [
  {
    id: 'odd', lvl: 1, bn: 'বিজোড় দিন গোনা',
    gen() {
      if (Math.random() < 0.3) {
        const k = ri(1, 8), r = [5, 3, 1, 0][(k - 1) % 4];
        return mkS({
          en: `How many odd days are there in ${k * 100} years?`, bn: `${k * 100} বছরে কয়টি বিজোড় দিন আছে?`,
          ans: String(r), wrong: [String((k * 124) % 7), String((k * 125) % 7), String((r + 1) % 7), String((r + 2) % 7), String((r + 6) % 7)],
          steps: ['100 বছরে লিপ ইয়ার 24টি (শততম বছর লিপ নয়, যদি না 400 দিয়ে বিভাজ্য হয়)', '100 বছরে বিজোড় দিন = 76 + 24 × 2 = 124 → 124 ÷ 7-এর ভাগশেষ 5', `${k * 100} বছর → ${k % 4 === 0 ? 'প্রতি 400 বছরে 0' : `${(k - 1) % 4 + 1}00 বছরের মতো`}`, `বিজোড় দিন = ${r}`],
          trick: '100 → 5, 200 → 3, 300 → 1, 400 → 0 বিজোড় দিন। মুখস্থ রাখো।',
        });
      }
      const y1 = ri(1801, 2080), n = ri(3, 40), y2 = y1 + n - 1;
      let L = 0;
      for (let y = y1; y <= y2; y++) if (leap(y)) L++;
      const r = (n + L) % 7;
      return mkS({
        en: `How many odd days are there from 1 January ${y1} to 31 December ${y2} (both years included)?`,
        bn: `1 জানুয়ারি ${y1} থেকে 31 ডিসেম্বর ${y2} পর্যন্ত (দুই বছরই ধরে) কয়টি বিজোড় দিন?`,
        ans: String(r), wrong: [String(n % 7), String((n + L + 1) % 7), String((n + 2 * L) % 7), String((r + 1) % 7), String((r + 6) % 7), String((r + 3) % 7)],
        steps: [`মোট বছর = ${y2} − ${y1} + 1 = ${n}`, `এর মধ্যে লিপ ইয়ার ${L}টি, সাধারণ বছর ${n - L}টি`, `বিজোড় দিন = ${n - L} × 1 + ${L} × 2 = ${n + L}`, `${n + L} ÷ 7-এর ভাগশেষ = ${r}`],
        trick: 'সাধারণ বছরে 1, লিপ ইয়ারে 2 বিজোড় দিন। সংক্ষেপে: বিজোড় দিন = (বছর + লিপ ইয়ার) ÷ 7-এর ভাগশেষ।',
      });
    },
  },
  {
    id: 'leap', lvl: 1, bn: 'লিপ ইয়ার চেনা ও গোনা',
    gen() {
      const lpY = () => { let y; do { y = ri(1601, 2399); } while (!leap(y) || y % 100 === 0); return y; };
      const nl = () => { let y; do { y = ri(1601, 2399); } while (leap(y) || y % 100 === 0); return y; };
      const odd2 = () => { let y; do { y = ri(800, 1199) * 2; } while (y % 4 === 0); return y; };
      const cent = pick([1700, 1800, 1900, 2100, 2200, 2300]), v = ri(0, 2);
      const uniq = (fn, k, used) => { const out = []; while (out.length < k) { const y = fn(); if (!used.includes(y) && !out.includes(y)) out.push(y); } return out; };
      if (v === 2) {
        const y1 = ri(1601, 2350), n = ri(20, 250), y2 = y1 + n;
        let Lc = 0; const skip = [];
        for (let y = y1; y <= y2; y++) { if (leap(y)) Lc++; else if (y % 4 === 0) skip.push(y); }
        const c4 = Math.floor(y2 / 4) - Math.floor((y1 - 1) / 4);
        return mk({
          en: `How many leap years are there from ${y1} to ${y2} (both years included)?`, bn: `${y1} থেকে ${y2} পর্যন্ত (দুই বছরই ধরে) কয়টি লিপ ইয়ার আছে?`,
          ans: Lc, wrong: [c4 === Lc ? Lc + 1 : c4, Math.floor(n / 4), Lc - 1, Lc + 2],
          steps: [`4 দিয়ে বিভাজ্য বছর = ⌊${y2}/4⌋ − ⌊${y1 - 1}/4⌋ = ${Math.floor(y2 / 4)} − ${Math.floor((y1 - 1) / 4)} = ${c4}`, skip.length ? `এর মধ্যে 400 দিয়ে বিভাজ্য নয় এমন শতাব্দী বছর: ${skip.join(', ')} → বাদ` : 'মাঝে কোনো অ-লিপ শতাব্দী বছর নেই', `লিপ ইয়ার = ${c4} − ${skip.length}`, `= ${Lc}টি`],
          trick: 'আগে 4-এর গুণিতক গোনো, তারপর 1700, 1800, 1900, 2100-এর মতো শতাব্দী বছরগুলো বাদ দাও।',
        });
      }
      if (v === 1) {
        const ans = Math.random() < 0.6 ? cent : nl(), ly = uniq(() => (Math.random() < 0.2 ? pick([1600, 2000, 2400]) : lpY()), 3, [ans]);
        const list = shuffle([ans, ...ly]).join(', ');
        return mkS({
          en: `Which of the following years is NOT a leap year: ${list}?`, bn: `নিচের কোন বছরটি লিপ ইয়ার নয়: ${list}?`,
          ans: String(ans), wrong: ly.map(String),
          steps: ['সাধারণ বছর: 4 দিয়ে বিভাজ্য হলে লিপ ইয়ার', 'শতাব্দী বছর (শেষে 00): শুধু 400 দিয়ে বিভাজ্য হলে লিপ ইয়ার', `${ly.join(', ')} → লিপ ইয়ার`, `${ans} ${ans % 100 === 0 ? '400 দিয়ে বিভাজ্য নয়' : '4 দিয়ে বিভাজ্য নয়'} → লিপ ইয়ার নয়`],
          trick: '1900, 2100-এর মতো শতাব্দী বছর 4 দিয়ে বিভাজ্য হলেও লিপ নয় — এটাই সবচেয়ে বড় ফাঁদ।',
        });
      }
      const a = Math.random() < 0.2 ? pick([1600, 2000, 2400]) : lpY(), w = [cent, ...uniq(() => (Math.random() < 0.5 ? odd2() : nl()), 2, [a, cent])];
      const list = shuffle([a, ...w]).join(', ');
      return mkS({
        en: `Which of the following years is a leap year: ${list}?`, bn: `নিচের কোন বছরটি লিপ ইয়ার: ${list}?`,
        ans: String(a), wrong: w.map(String),
        steps: ['সাধারণ বছর: 4 দিয়ে বিভাজ্য হলে লিপ ইয়ার', 'শতাব্দী বছর (শেষে 00): শুধু 400 দিয়ে বিভাজ্য হলে লিপ ইয়ার', `${cent} ÷ 400 মেলে না, তাই ${cent} লিপ নয়`, `${a} ${a % 100 === 0 ? '400' : '4'} দিয়ে বিভাজ্য → ${a} লিপ ইয়ার`],
        trick: 'শেষ দুই অঙ্ক 4 দিয়ে বিভাজ্য কি না দেখো; 00 হলে প্রথম দুই অঙ্ক 4 দিয়ে বিভাজ্য কি না।',
      });
    },
  },
  {
    id: 'after', lvl: 1, bn: 'N দিন পরে / আগে কী বার',
    gen() {
      const x = ri(0, 6), N = ri(8, 999), fw = Math.random() < 0.6, r = N % 7, a = fw ? x + r : x - r;
      return mkS({
        en: fw ? `Today is ${DN[x]}. What day of the week will it be after ${N} days?` : `Today is ${DN[x]}. What day of the week was it ${N} days ago?`,
        bn: fw ? `আজ ${DB[x]}। ${N} দিন পরে কী বার হবে?` : `আজ ${DB[x]}। ${N} দিন আগে কী বার ছিল?`,
        ans: D(a), wrong: dayWrong(a, [fw ? x - r : x + r]),
        steps: [`7 দিন পরপর একই বার ফিরে আসে`, `${N} ÷ 7 = ${Math.floor(N / 7)} সপ্তাহ, ভাগশেষ ${r}`, `${DB[x]} থেকে ${r} দিন ${fw ? 'এগিয়ে' : 'পিছিয়ে'}`, `= ${Bd(a)} (${D(a)})`],
        trick: 'শুধু ভাগশেষ দরকার। "পরে" হলে এগিয়ে গোনো, "আগে" হলে পিছিয়ে।',
      });
    },
  },
  {
    id: 'inyear', lvl: 2, bn: 'বছরের প্রথম দিন থেকে কোনো তারিখ',
    gen() {
      const lp = Math.random() < 0.4, y = lp ? 2024 : 2023, x = ri(0, 6), m = ri(2, 12), d = ri(1, mlen(y, m)), n = doy(y, m, d), a = x + n - 1;
      const before = MD.slice(0, m - 1).map((v, i) => (i === 1 && lp ? 29 : v));
      return mkS({
        en: `In a ${lp ? 'leap' : 'non-leap'} year, 1 January is a ${DN[x]}. What day of the week is ${d} ${MN[m - 1]} of that year?`,
        bn: `একটি ${lp ? 'লিপ' : 'সাধারণ (অ-লিপ)'} বছরে 1 জানুয়ারি ${DB[x]}। ওই বছরের ${d} ${MB[m - 1]} কী বার?`,
        ans: D(a), wrong: dayWrong(a, [D(x + n), D(lp ? a - 1 : a + 1)]),
        steps: [`${MB[m - 1]}-এর আগের মাসগুলোর দিন: ${before.join(' + ')} = ${n - d}`, `${d} ${MB[m - 1]} হলো বছরের ${n - d} + ${d} = ${n}তম দিন`, `1 জানুয়ারি থেকে এগোতে হবে ${n} − 1 = ${n - 1} দিন → ${n - 1} ÷ 7-এর ভাগশেষ ${(n - 1) % 7}`, `${DB[x]} + ${(n - 1) % 7} = ${Bd(a)} (${D(a)})`],
        trick: `1 জানুয়ারি নিজেই প্রথম দিন — তাই n নয়, (n − 1) দিন এগোতে হয়।${lp ? ' লিপ ইয়ারে ফেব্রুয়ারি 29 দিনের।' : ''}`,
      });
    },
  },
  {
    id: 'kth', lvl: 2, bn: 'মাসের k-তম কোনো বার কত তারিখ',
    gen() {
      const x = ri(0, 6), w = ri(0, 6), k = ri(1, 4), first = 1 + ((w - x + 7) % 7), dt = first + 7 * (k - 1), m = ri(0, 11);
      const ordE = ['first', 'second', 'third', 'fourth'][k - 1], ordBn = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ'][k - 1];
      return mk({
        en: `1 ${MN[m]} of a year is a ${DN[x]}. On what date of ${MN[m]} does the ${ordE} ${DN[w]} fall?`,
        bn: `কোনো বছরের 1 ${MB[m]} ${DB[x]}। ${MB[m]}-এর ${ordBn} ${DB[w]} কত তারিখে?`,
        ans: dt, wrong: [dt + 7, dt - 7, dt + 1, dt - 1, 7 * k],
        steps: [`${DB[x]} থেকে ${DB[w]} পর্যন্ত ${(w - x + 7) % 7} দিন`, `প্রথম ${DB[w]} = 1 + ${(w - x + 7) % 7} = ${first} তারিখ`, `${ordBn} ${DB[w]} = ${first} + 7 × ${k - 1}`, `= ${dt} তারিখ`],
        trick: 'একই বার প্রতি 7 দিনে ফেরে: প্রথমটা বের করে 7 করে যোগ করো।',
      });
    },
  },
  {
    id: 'same', lvl: 2, bn: 'পরের / আগের বছরে একই তারিখ',
    gen() {
      const y = ri(1990, 2030), k = ri(1, 4), fw = Math.random() < 0.6, y2 = fw ? y + k : y - k, m = ri(1, 12), d = ri(1, m === 2 ? 28 : MD[m - 1]);
      const x = dow(y, m, d), n = Math.abs(days(y, m, d, y2, m, d)), L = n - 365 * k, o = (k + L) % 7, a = fw ? x + o : x - o;
      return mkS({
        en: `${d} ${MN[m - 1]} ${y} was a ${DN[x]}. What day of the week was ${d} ${MN[m - 1]} ${y2}?`,
        bn: `${d} ${MB[m - 1]} ${y} ছিল ${DB[x]}। ${d} ${MB[m - 1]} ${y2} কী বার ছিল?`,
        ans: D(a), wrong: dayWrong(a, [D(fw ? x + k : x - k), D(fw ? x - o : x + o), D(fw ? x + k + L + 1 : x - k - L - 1)]),
        steps: [`${Math.min(y, y2)} থেকে ${Math.max(y, y2)}-এর একই তারিখ পর্যন্ত ${k} বছর`, `মাঝে 29 ফেব্রুয়ারি পড়েছে ${L}টি`, `বিজোড় দিন = ${k} + ${L} = ${k + L} → ${o}`, `${DB[x]} থেকে ${o} দিন ${fw ? 'এগিয়ে' : 'পিছিয়ে'} = ${Bd(a)} (${D(a)})`],
        trick: 'প্রতি বছর বার 1 দিন সরে; মাঝে 29 ফেব্রুয়ারি পড়লে আরও 1 দিন। লিপ বছর নয়, 29 ফেব্রুয়ারিটা মাঝে পড়ল কি না দেখো।',
      });
    },
  },
  {
    id: 'gap', lvl: 3, bn: 'অনেক বছরের ব্যবধানে একই তারিখ',
    gen() {
      const y = ri(1900, 2030), k = ri(5, 40), fw = Math.random() < 0.5, y2 = fw ? y + k : y - k, m = ri(1, 12), d = ri(1, m === 2 ? 28 : MD[m - 1]);
      const x = dow(y, m, d), n = Math.abs(days(y, m, d, y2, m, d)), L = n - 365 * k, o = (k + L) % 7, a = fw ? x + o : x - o;
      return mkS({
        en: `If ${d} ${MN[m - 1]} ${y} was a ${DN[x]}, what day of the week was ${d} ${MN[m - 1]} ${y2}?`,
        bn: `${d} ${MB[m - 1]} ${y} যদি ${DB[x]} হয়, তবে ${d} ${MB[m - 1]} ${y2} কী বার ছিল?`,
        ans: D(a), wrong: dayWrong(a, [D(fw ? x + (k + Math.floor(k / 4)) % 7 : x - (k + Math.floor(k / 4)) % 7), D(fw ? x - o : x + o), D(fw ? x + k : x - k)]),
        steps: [`ব্যবধান = ${k} বছর (${Math.min(y, y2)} → ${Math.max(y, y2)})`, `এর মধ্যে 29 ফেব্রুয়ারি পড়েছে ${L}টি${Math.min(y, y2) < 1900 && Math.max(y, y2) > 1900 ? ' (1900 লিপ নয়)' : ''}`, `বিজোড় দিন = ${k} + ${L} = ${k + L} → ${k + L} ÷ 7-এর ভাগশেষ ${o}`, `${DB[x]} থেকে ${o} দিন ${fw ? 'এগিয়ে' : 'পিছিয়ে'} = ${Bd(a)} (${D(a)})`],
        trick: 'ব্যবধান যত বড়ই হোক, শুধু (বছর + মাঝের 29 ফেব্রুয়ারি) ÷ 7-এর ভাগশেষ লাগে।',
      });
    },
  },
  {
    id: 'dow', lvl: 3, bn: 'কোনো তারিখের বার (বিজোড় দিন পদ্ধতি)',
    gen() {
      const y = ri(1701, 2099), m = ri(1, 12), d = ri(1, mlen(y, m)), { r, steps } = oddDay(y, m, d);
      return mkS({
        en: `What day of the week was ${d} ${MN[m - 1]} ${y}?`, bn: `${d} ${MB[m - 1]} ${y} কী বার ছিল?`,
        ans: DN[r], wrong: dayWrong(r, [D(r - (m > 2 && leap(y) ? 1 : 0) - 1)]),
        steps,
        trick: 'ভাগশেষ 0 → রবি, 1 → সোম, 2 → মঙ্গল, 3 → বুধ, 4 → বৃহস্পতি, 5 → শুক্র, 6 → শনি।',
      });
    },
  },
  {
    id: 'repeat', lvl: 3, bn: 'একই ক্যালেন্ডার কোন বছরে',
    gen() {
      const y = ri(1901, 2090);
      let z = y, s = 0;
      const parts = [];
      do { const o = leap(z) ? 2 : 1; s += o; parts.push(`${z}: ${o}`); z++; } while (s % 7 !== 0 || leap(z) !== leap(y));
      return mkS({
        en: `The calendar of the year ${y} can be used again in which year?`, bn: `${y} সালের ক্যালেন্ডার আবার কোন সালে হুবহু ব্যবহার করা যাবে?`,
        ans: String(z), wrong: [y + 28, y + 6, y + 11, y + 5, y + 12, y + 7].filter((v) => v !== z).map(String),
        steps: [`দুই বছরের ক্যালেন্ডার এক হবে যদি মাঝের বিজোড় দিনের যোগফল 7-এর গুণিতক হয় এবং দুটোই ${leap(y) ? 'লিপ' : 'সাধারণ'} বছর হয়`, `প্রতি বছরের বিজোড় দিন: ${parts.join(', ')}`, `মোট = ${s} → 7 দিয়ে বিভাজ্য, আর ${z} ${leap(z) ? 'লিপ' : 'সাধারণ'} বছর`, `উত্তর: ${z}`],
        trick: 'লিপ ইয়ারের ক্যালেন্ডার সাধারণত 28 বছর পরে ফেরে; সাধারণ বছরের 6 বা 11 বছর পরে (শতাব্দী পেরোলে আলাদা)।',
      });
    },
  },
  {
    id: 'firstlast', lvl: 1, bn: 'বছরের প্রথম ও শেষ দিন',
    gen() {
      const y = ri(1901, 2099), lp = leap(y), v = ri(0, 2), x = v === 2 ? dow(y, 12, 31) : dow(y, 1, 1), yb = lp ? 'লিপ ইয়ার' : 'সাধারণ বছর';
      if (v === 0) {
        const a = x + (lp ? 1 : 0);
        return mkS({
          en: `1 January ${y} is a ${DN[x]}. What day of the week is 31 December ${y}?`, bn: `1 জানুয়ারি ${y} ${DB[x]}। 31 ডিসেম্বর ${y} কী বার?`,
          ans: D(a), wrong: dayWrong(a, [D(lp ? x : x + 1), D(x + 2)]),
          steps: [`${y} ${yb} (${lp ? 366 : 365} দিন)`, `1 জানুয়ারি থেকে 31 ডিসেম্বর = ${lp ? 365 : 364} দিন এগোনো = 52 সপ্তাহ${lp ? ' + 1 দিন' : ''}`, `${DB[x]} থেকে ${lp ? 1 : 0} দিন এগিয়ে`, `= ${Bd(a)} (${D(a)})`],
          trick: 'সাধারণ বছরে প্রথম ও শেষ দিন একই বার; লিপ ইয়ারে শেষ দিন এক বার এগিয়ে।',
        });
      }
      if (v === 1) {
        const a = x + (lp ? 2 : 1);
        return mkS({
          en: `1 January ${y} was a ${DN[x]}. What day of the week was 1 January ${y + 1}?`, bn: `1 জানুয়ারি ${y} ছিল ${DB[x]}। 1 জানুয়ারি ${y + 1} কী বার ছিল?`,
          ans: D(a), wrong: dayWrong(a, [D(lp ? x + 1 : x + 2), D(x)]),
          steps: [`${y} ${yb} → ${lp ? 2 : 1} বিজোড় দিন`, `1 জানুয়ারি ${y} থেকে 1 জানুয়ারি ${y + 1} = ${lp ? 366 : 365} দিন`, `${DB[x]} থেকে ${lp ? 2 : 1} দিন এগিয়ে`, `= ${Bd(a)} (${D(a)})`],
          trick: 'পরের বছরের একই তারিখ: সাধারণ বছর পেরোলে +1 বার, লিপ ইয়ার (29 ফেব্রুয়ারি) পেরোলে +2।',
        });
      }
      const a = x - (lp ? 1 : 0);
      return mkS({
        en: `31 December ${y} is a ${DN[x]}. What day of the week was 1 January ${y}?`, bn: `31 ডিসেম্বর ${y} ${DB[x]}। 1 জানুয়ারি ${y} কী বার ছিল?`,
        ans: D(a), wrong: dayWrong(a, [D(lp ? x : x - 1), D(x + 1)]),
        steps: [`${y} ${yb}`, `31 ডিসেম্বর থেকে 1 জানুয়ারি = ${lp ? 365 : 364} দিন পিছোনো = 52 সপ্তাহ${lp ? ' + 1 দিন' : ''}`, `${DB[x]} থেকে ${lp ? 1 : 0} দিন পিছিয়ে`, `= ${Bd(a)} (${D(a)})`],
        trick: 'একই বছরের 1 জানুয়ারি ও 31 ডিসেম্বরের মাঝে 364 দিন (সাধারণ) বা 365 দিন (লিপ)।',
      });
    },
  },
  {
    id: 'between', lvl: 1, bn: 'দুই তারিখের মাঝে কত দিন',
    gen() {
      const y = ri(1990, 2035), m1 = ri(1, 10), d1 = ri(1, mlen(y, m1)), m2 = ri(m1 + 1, Math.min(12, m1 + 5)), d2 = ri(1, mlen(y, m2)), inc = Math.random() < 0.5;
      const n = days(y, m1, d1, y, m2, d2) + (inc ? 1 : 0), r1 = mlen(y, m1) - d1 + (inc ? 1 : 0);
      const mid = []; for (let m = m1 + 1; m < m2; m++) mid.push(m);
      const ms = sum(mid.map((m) => mlen(y, m))), feb = mid.includes(2) || m1 === 2;
      return mk({
        en: `How many days are there from ${d1} ${MN[m1 - 1]} ${y} to ${d2} ${MN[m2 - 1]} ${y}${inc ? ' (both days included)' : ' (not counting the first day)'}?`,
        bn: `${d1} ${MB[m1 - 1]} ${y} থেকে ${d2} ${MB[m2 - 1]} ${y} পর্যন্ত${inc ? ' (দুই দিনই ধরে)' : ' (প্রথম দিন বাদ দিয়ে)'} মোট কত দিন?`,
        ans: n, wrong: [inc ? n - 1 : n + 1, feb ? (leap(y) ? n - 1 : n + 1) : n + 2, n - 2, n + 30],
        steps: [`${MB[m1 - 1]}-এ বাকি দিন = ${mlen(y, m1)} − ${d1}${inc ? ' + 1' : ''} = ${r1}`, mid.length ? `মাঝের পূর্ণ মাস: ${mid.map((m) => `${MB[m - 1]} ${mlen(y, m)}`).join(' + ')} = ${ms}` : 'মাঝে কোনো পূর্ণ মাস নেই', `${MB[m2 - 1]}-এর ${d2} দিন`, `মোট = ${r1} + ${ms} + ${d2} = ${n} দিন`],
        trick: `${inc ? 'দুই দিনই ধরলে বিয়োগফলের সাথে 1 যোগ করতে হয়।' : 'প্রথম দিন বাদ দিলে সরাসরি বিয়োগফল।'}${feb ? ` ${y} ${leap(y) ? 'লিপ ইয়ার — ফেব্রুয়ারি 29 দিন' : 'সাধারণ বছর — ফেব্রুয়ারি 28 দিন'}।` : ''}`,
      });
    },
  },
  {
    id: 'count53', lvl: 2, bn: 'বছরে কোনো বার 52 না 53টি',
    gen() {
      const y = ri(1901, 2099), x = dow(y, 1, 1), lp = leap(y), w = ri(0, 6), has = w === x || (lp && w === (x + 1) % 7), ans = has ? 53 : 52;
      return mk({
        en: pick([`1 January ${y} was a ${DN[x]}. How many ${DN[w]}s are there in the year ${y}?`, `The year ${y} began on a ${DN[x]}. How many ${DN[w]}s did that year have?`]),
        bn: `1 জানুয়ারি ${y} ছিল ${DB[x]}। ${y} সালে মোট কয়টি ${DB[w]}?`,
        ans, wrong: [has ? 52 : 53, 54, 51],
        steps: [`${y} ${lp ? 'লিপ ইয়ার: 366 = 52 সপ্তাহ + 2 দিন' : 'সাধারণ বছর: 365 = 52 সপ্তাহ + 1 দিন'}`, `52 সপ্তাহে প্রতিটি বার 52 বার আসে`, `বাড়তি দিন: ${lp ? `${DB[x]} ও ${Bd(x + 1)}` : DB[x]} (বছর যে বারে শুরু${lp ? ' ও তার পরের বার' : ''})`, `${DB[w]} বাড়তি দিনে ${has ? 'আছে' : 'নেই'} → ${ans}টি`],
        trick: 'সাধারণ বছরে শুধু প্রথম দিনের বার 53টি; লিপ ইয়ারে প্রথম দুই দিনের বার 53টি।',
      });
    },
  },
  {
    id: 'century', lvl: 2, bn: 'শতাব্দীর প্রথম / শেষ দিন',
    gen() {
      if (Math.random() < 0.12) {
        const ans = pick(['Tuesday', 'Thursday', 'Saturday']);
        return mkS({
          en: 'Which of the following days can never be the last day of a century?', bn: 'নিচের কোন বারটি কখনো কোনো শতাব্দীর শেষ দিন হতে পারে না?',
          ans, wrong: shuffle(['Sunday', 'Monday', 'Wednesday', 'Friday']),
          steps: ['শতাব্দীর শেষ দিন পর্যন্ত বিজোড় দিন: 100 বছরে 5, 200-তে 3, 300-তে 1, 400-তে 0', 'তাই শেষ দিন হতে পারে শুধু শুক্র (5), বুধ (3), সোম (1) বা রবি (0)', 'মঙ্গল, বৃহস্পতি, শনি কখনো হয় না', `উত্তর: ${ans}`],
          trick: 'শতাব্দীর শেষ দিন = রবি, সোম, বুধ বা শুক্র। বাকি তিনটি অসম্ভব।',
        });
      }
      const k = ri(16, 30), Y = 100 * k, oc = [0, 5, 3, 1][k % 4], first = Math.random() < 0.45, a = first ? oc + 1 : oc;
      const sfx = (n) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
      const c = first ? k + 1 : k;
      return mkS({
        en: first ? pick([`On what day of the week did (or will) the ${c}${sfx(c)} century begin, i.e. 1 January ${Y + 1}?`, `What day of the week is 1 January ${Y + 1}?`]) : pick([`On what day of the week did (or will) the last day of the ${c}${sfx(c)} century, i.e. 31 December ${Y}, fall?`, `What day of the week is 31 December ${Y}?`]),
        bn: first ? `${c}তম শতাব্দীর প্রথম দিন, অর্থাৎ 1 জানুয়ারি ${Y + 1}, কী বার?` : `${c}তম শতাব্দীর শেষ দিন, অর্থাৎ 31 ডিসেম্বর ${Y}, কী বার?`,
        ans: D(a), wrong: dayWrong(a, [D(first ? oc : oc + 1), D([0, 5, 3, 1][(k + 1) % 4] + (first ? 1 : 0))]),
        steps: [`31 ডিসেম্বর ${Y} পর্যন্ত সম্পূর্ণ ${Y} বছর`, k % 4 === 0 ? `${Y} হলো 400-এর গুণিতক → 0 বিজোড় দিন` : `${Y} = ${Math.floor(k / 4) * 400} + ${(k % 4) * 100} → 0 + ${oc} = ${oc} বিজোড় দিন`, first ? `শেষ দিন ${DB[oc]} → পরের দিন 1 জানুয়ারি ${Y + 1}` : `${oc} → ${DB[oc]}`, `= ${Bd(a)} (${D(a)})`],
        trick: 'শতাব্দীর শেষ দিন: 100 → শুক্র, 200 → বুধ, 300 → সোম, 400 → রবি। পরের দিনটাই নতুন শতাব্দীর প্রথম দিন।',
      });
    },
  },
  {
    id: 'monthcount', lvl: 2, bn: 'মাসে কোনো বার 4 না 5টি',
    gen() {
      let len, x, label, lab;
      if (Math.random() < 0.5) { len = pick([28, 29, 30, 31]); x = ri(0, 6); label = `A month of ${len} days begins on a ${DN[x]}.`; lab = `${len} দিনের একটি মাস ${DB[x]} দিয়ে শুরু।`; }
      else { const y = ri(1950, 2050), m = ri(1, 12); len = mlen(y, m); x = dow(y, m, 1); label = `1 ${MN[m - 1]} ${y} was a ${DN[x]}.`; lab = `1 ${MB[m - 1]} ${y} ছিল ${DB[x]}।`; }
      const w = ri(0, 6), extra = len - 28, five = (w - x + 7) % 7 < extra, ans = five ? 5 : 4;
      const ex = Array.from({ length: extra }, (_, i) => Bd(x + i));
      return mk({
        en: `${label} How many ${DN[w]}s are there in that month?`, bn: `${lab} ওই মাসে কয়টি ${DB[w]}?`,
        ans, wrong: [five ? 4 : 5, 6, 3],
        steps: [`দিন = ${len} = 28 + ${extra} → 4 সপ্তাহ + ${extra} দিন`, '4 সপ্তাহে প্রতিটি বার 4 বার', extra ? `বাড়তি ${extra} দিন: ${ex.join(', ')}` : 'কোনো বাড়তি দিন নেই', `${DB[w]} ${five ? 'বাড়তি দিনে আছে' : 'বাড়তি দিনে নেই'} → ${ans}টি`],
        trick: 'মাসের প্রথম (দিন − 28)টি বারই 5 বার আসে, বাকিগুলো 4 বার।',
      });
    },
  },
  {
    id: 'samemonth', lvl: 3, bn: 'কোন মাসের ক্যালেন্ডার একই',
    gen() {
      let y, m, M;
      do { y = ri(1950, 2060); m = ri(1, 12); M = []; for (let j = 1; j <= 12; j++) if (j !== m && dow(y, j, 1) === dow(y, m, 1)) M.push(j); } while (!M.length);
      const j = pick(M), a = Math.min(m, j), b = Math.max(m, j), lp = leap(y);
      const parts = []; for (let i = a; i < b; i++) parts.push(mlen(y, i) % 7);
      const bad = []; for (let i = 1; i <= 12; i++) if (i !== m && !M.includes(i)) bad.push(MN[i - 1]);
      return mkS({
        en: `In the year ${y}, which of the following months has the same calendar as ${MN[m - 1]}?`,
        bn: `${y} সালে নিচের কোন মাসের ক্যালেন্ডার ${MB[m - 1]}-এর মতো একই (একই বারে শুরু)?`,
        ans: MN[j - 1], wrong: shuffle(bad),
        steps: [`${y} ${lp ? 'লিপ ইয়ার (ফেব্রুয়ারি → 1 বিজোড় দিন)' : 'সাধারণ বছর (ফেব্রুয়ারি → 0 বিজোড় দিন)'}`, `${MB[a - 1]} থেকে ${MB[b - 1]}-এর আগে পর্যন্ত মাসগুলোর বিজোড় দিন: ${parts.join(' + ')} = ${sum(parts)}`, `${sum(parts)} = 7 × ${sum(parts) / 7} → 7-এর গুণিতক, তাই দুই মাস একই বারে শুরু`, `উত্তর: ${MN[j - 1]} (${MB[j - 1]})`],
        trick: lp ? 'লিপ ইয়ারে: জানু–এপ্রিল–জুলাই, ফেব্রু–আগস্ট, মার্চ–নভেম্বর, সেপ্টে–ডিসে একই।' : 'সাধারণ বছরে: জানু–অক্টো, ফেব্রু–মার্চ–নভে, এপ্রিল–জুলাই, সেপ্টে–ডিসে একই।',
      });
    },
  },
  {
    id: 'cross', lvl: 3, bn: 'ভিন্ন বছরের ভিন্ন তারিখ',
    gen() {
      const y1 = ri(1990, 2030), k = ri(1, 9), y2 = y1 + k, m1 = ri(1, 12), d1 = ri(1, m1 === 2 ? 28 : MD[m1 - 1]);
      let m2, d2; do { m2 = ri(1, 12); d2 = ri(1, m2 === 2 ? 28 : MD[m2 - 1]); } while (m2 === m1);
      const x = dow(y1, m1, d1), L = days(y1, m1, d1, y2, m1, d1) - 365 * k, dl = days(y2, m1, d1, y2, m2, d2), tot = k + L + dl, r = ((tot % 7) + 7) % 7, a = x + r;
      return mkS({
        en: `If ${d1} ${MN[m1 - 1]} ${y1} was a ${DN[x]}, what day of the week was ${d2} ${MN[m2 - 1]} ${y2}?`,
        bn: `${d1} ${MB[m1 - 1]} ${y1} যদি ${DB[x]} হয়, তবে ${d2} ${MB[m2 - 1]} ${y2} কী বার?`,
        ans: D(a), wrong: dayWrong(a, [D(x + k + dl), D(x + k + L + dl + 1), D(x - r)]),
        steps: [`ধাপ 1: ${d1} ${MB[m1 - 1]} ${y1} → ${d1} ${MB[m1 - 1]} ${y2} = ${k} বছর, মাঝে 29 ফেব্রুয়ারি ${L}টি → ${k + L} বিজোড় দিন`, `ধাপ 2: ${d1} ${MB[m1 - 1]} ${y2} → ${d2} ${MB[m2 - 1]} ${y2} = ${dl < 0 ? `${-dl} দিন পিছনে (−${-dl})` : `${dl} দিন`}`, `মোট = ${k + L} ${dl < 0 ? '−' : '+'} ${Math.abs(dl)} = ${tot} → 7 দিয়ে ভাগশেষ ${r}`, `${DB[x]} থেকে ${r} দিন এগিয়ে = ${Bd(a)} (${D(a)})`],
        trick: 'আগে একই তারিখে বছর পার করো (বছর + 29 ফেব্রুয়ারি), তারপর ওই বছরের ভিতরে তারিখ সরাও।',
      });
    },
  },
  {
    id: 'feb29', lvl: 3, bn: '29 ফেব্রুয়ারি আবার একই বারে কবে',
    gen() {
      let y; do { y = 4 * ri(470, 524); } while (!leap(y));
      const x = dow(y, 2, 29), parts = [];
      let z = y, s = 0;
      do { let n = z + 4; while (!leap(n)) n += 4; const o = days(z, 2, 29, n, 2, 29) % 7; s += o; parts.push(`${z}→${n}: ${o}`); z = n; } while (s % 7 !== 0);
      return mkS({
        en: `29 February ${y} is a ${DN[x]}. In which year will 29 February next fall on a ${DN[x]}?`,
        bn: `29 ফেব্রুয়ারি ${y} ছিল ${DB[x]}। পরের কোন বছরে 29 ফেব্রুয়ারি আবার ${DB[x]} হবে?`,
        ans: String(z), wrong: [y + 28, y + 24, y + 32, y + 20, y + 40, y + 12].filter((v) => v !== z).map(String),
        steps: ['এক লিপ ইয়ারের 29 ফেব্রুয়ারি থেকে পরেরটি (4 বছর) = 3 × 365 + 366 = 1461 দিন → 5 বিজোড় দিন', `প্রতি ধাপের বিজোড় দিন: ${parts.join(', ')}`, `যোগফল = ${s} → 7-এর গুণিতক`, `উত্তর: ${z}`],
        trick: 'সাধারণত 28 বছর (5 × 7 = 35 ≡ 0) পরে; মাঝে 2100-এর মতো অ-লিপ শতাব্দী পড়লে হিসাব বদলায়।',
      });
    },
  },
  {
    id: 'relday', lvl: 1, bn: 'গতকাল / আগামী পরশু ধরনের আপেক্ষিক দিন',
    gen() {
      const W = ri(0, 6);
      const SIMPLE = [[-2, 'the day before yesterday', 'গত পরশু'], [-1, 'yesterday', 'গতকাল'], [0, 'today', 'আজ'], [1, 'tomorrow', 'আগামীকাল'], [2, 'the day after tomorrow', 'আগামী পরশু']];
      const comp = () => { const k = ri(3, 6); return pick([[k - 2, `${k} days after the day before yesterday`, `গত পরশুর ${k} দিন পরে`], [2 - k, `${k} days before the day after tomorrow`, `আগামী পরশুর ${k} দিন আগে`]]); };
      const sn = (v) => (v < 0 ? '−' : '') + Math.abs(v);
      const sg = (o) => (o === 0 ? 'আজ' : `আজ ${o > 0 ? '+' : '−'} ${Math.abs(o)} দিন`);
      if (Math.random() < 0.3) {
        const N = ri(1, 9), off = 1 + N, today = W - off;
        return mkS({
          en: `If exactly one year and ${N} day${N > 1 ? 's' : ''} from today it will be ${DN[W]}, what day of the week is today? (The coming year is not a leap year.)`,
          bn: `আজ থেকে ঠিক এক বছর ${N} দিন পরে ${DB[W]} হবে। আজ কী বার? (সামনের বছরটি লিপ ইয়ার নয়।)`,
          ans: D(today), wrong: dayWrong(today, [D(W - N), D(W + off), D(W - N - 2)]),
          steps: ['সাধারণ বছর = 365 দিন = 52 সপ্তাহ + 1 দিন → 1 বিজোড় দিন', `মোট সরণ = 1 + ${N} = ${off} দিন → ${off % 7}`, `${DB[W]} থেকে ${off % 7} দিন পিছিয়ে`, `আজ = ${Bd(today)} (${D(today)})`],
          trick: 'এক বছর মানে 365 দিন = +1 বার; লিপ ইয়ার হলে +2। তারপর বাকি দিন যোগ।',
        });
      }
      let g, q;
      do { g = Math.random() < 0.4 ? comp() : pick(SIMPLE); q = Math.random() < 0.4 ? comp() : pick(SIMPLE); } while (g[0] === q[0]);
      const ans = W + (q[0] - g[0]), vb = q[0] < 0 ? 'was' : q[0] === 0 ? 'is' : 'will be';
      return mkS({
        en: `If ${g[1]} is ${DN[W]}, what day of the week ${vb} ${q[1]}?`,
        bn: `${g[2]} যদি ${DB[W]} হয়, তবে ${q[2]} কী বার?`,
        ans: D(ans), wrong: dayWrong(ans, [D(W - (q[0] - g[0])), D(W + q[0]), D(W - g[0])]),
        steps: [`${g[2]} = ${sg(g[0])}`, `${q[2]} = ${sg(q[0])}`, `দুটোর ব্যবধান = (${sn(q[0])}) − (${sn(g[0])}) = ${sn(q[0] - g[0])} দিন`, `${DB[W]} ${q[0] - g[0] >= 0 ? '+' : '−'} ${Math.abs(q[0] - g[0])} = ${Bd(ans)} (${D(ans)})`],
        trick: 'সব কথাকে "আজ ± কত দিন" সংখ্যায় লেখো (গত পরশু −2, আগামী পরশু +2), তারপর শুধু পার্থক্য।',
      });
    },
  },
  {
    id: 'samey', lvl: 2, bn: 'একই বছরের এক তারিখ থেকে অন্য তারিখ',
    gen() {
      let y, m1, d1, m2, d2;
      do { y = ri(1990, 2035); m1 = ri(1, 12); d1 = ri(1, mlen(y, m1)); m2 = ri(1, 12); d2 = ri(1, mlen(y, m2)); } while (m1 === m2 || Math.abs(m1 - m2) > 6);
      const x = dow(y, m1, d1), fw = m2 > m1, [ma, da, mb, db] = fw ? [m1, d1, m2, d2] : [m2, d2, m1, d1];
      const n = days(y, ma, da, y, mb, db), r = n % 7, a = fw ? x + r : x - r, r1 = mlen(y, ma) - da;
      const mid = []; for (let m = ma + 1; m < mb; m++) mid.push(m);
      const ms = sum(mid.map((m) => mlen(y, m)));
      return mkS({
        en: `If ${d1} ${MN[m1 - 1]} ${y} is a ${DN[x]}, what day of the week is ${d2} ${MN[m2 - 1]} ${y}?`,
        bn: `${d1} ${MB[m1 - 1]} ${y} যদি ${DB[x]} হয়, তবে ${d2} ${MB[m2 - 1]} ${y} কী বার?`,
        ans: D(a), wrong: dayWrong(a, [D(fw ? x - r : x + r), D(fw ? a + 1 : a - 1)]),
        steps: [`${da} ${MB[ma - 1]} থেকে ${db} ${MB[mb - 1]}: ${MB[ma - 1]} মাসে বাকি ${r1}${mid.length ? ` + ${mid.map((m) => mlen(y, m)).join(' + ')}` : ''} + ${db}`, `= ${r1} + ${ms} + ${db} = ${n} দিন${mid.includes(2) ? ` (${y} ${leap(y) ? 'লিপ — ফেব্রুয়ারি 29' : 'সাধারণ — ফেব্রুয়ারি 28'})` : ''}`, `${n} ÷ 7-এর ভাগশেষ ${r}`, `${DB[x]} থেকে ${r} দিন ${fw ? 'এগিয়ে' : 'পিছিয়ে'} = ${Bd(a)} (${D(a)})`],
        trick: 'দিন গোনো: প্রথম মাসের বাকি দিন + মাঝের মাস + শেষ মাসের তারিখ; শুধু 7-এর ভাগশেষ লাগে। আগের তারিখ চাইলে পিছিয়ে গোনো।',
      });
    },
  },
];

const lessons = [
  {
    t: 'বিজোড় দিন (Odd days)', lvl: 1, drill: ['after', 'relday', 'odd'],
    points: [
      'কোনো সময়ের দিন সংখ্যাকে 7 দিয়ে ভাগ করলে যে ভাগশেষ থাকে সেটাই বিজোড় দিন — পুরো সপ্তাহগুলো বারকে বদলায় না।',
      'N দিন পরে কী বার: N ÷ 7-এর ভাগশেষ যত, তত দিন এগোও; "আগে" হলে পিছোও।',
      'বিজোড় দিন সংখ্যা দিয়ে বার বলা হয়: 0 রবি, 1 সোম, 2 মঙ্গল, 3 বুধ, 4 বৃহস্পতি, 5 শুক্র, 6 শনি।',
      'k দিন পিছোনো = (7 − k) দিন এগোনো।',
      'গতকাল/পরশু ধরনের প্রশ্নে প্রতিটি কথাকে "আজ ± কত দিন" লেখো: গত পরশু = −2, গতকাল = −1, আগামীকাল = +1, আগামী পরশু = +2।',
    ],
    table: [['0', 'রবিবার'], ['1', 'সোমবার'], ['2', 'মঙ্গলবার'], ['3', 'বুধবার'], ['4', 'বৃহস্পতিবার'], ['5', 'শুক্রবার'], ['6', 'শনিবার']],
    formula: ['Odd days = Number of days mod 7', 'Day index: 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat'],
    exs: [
      { q: 'আজ বুধবার। 100 দিন পরে কী বার?', steps: ['100 ÷ 7 = 14 সপ্তাহ, ভাগশেষ 2', 'বুধ থেকে 2 দিন এগিয়ে', '= শুক্রবার'] },
      { q: 'আজ সোমবার। 61 দিন আগে কী বার ছিল?', steps: ['61 ÷ 7-এর ভাগশেষ 5', 'সোম থেকে 5 দিন পিছিয়ে (= 2 দিন এগিয়ে)', '= বুধবার'] },
      { q: 'আগামী পরশু শুক্রবার হলে গত পরশু কী বার ছিল?', steps: ['আগামী পরশু = +2, গত পরশু = −2', 'ব্যবধান = −4 দিন', 'শুক্র − 4 = সোমবার'] },
    ],
  },
  {
    t: 'লিপ ইয়ার ও শতাব্দীর বিজোড় দিন', lvl: 1, drill: ['leap', 'odd', 'century'],
    points: [
      'সাধারণ বছর 4 দিয়ে বিভাজ্য হলে লিপ ইয়ার: 2024, 1996।',
      'শতাব্দী বছর (1900, 2000) শুধু 400 দিয়ে বিভাজ্য হলে লিপ ইয়ার: 2000 লিপ, 1900 ও 2100 লিপ নয়।',
      'সাধারণ বছর = 52 সপ্তাহ + 1 দিন (1 বিজোড়); লিপ ইয়ার = 52 সপ্তাহ + 2 দিন (2 বিজোড়)।',
      '100 বছরে 24টি লিপ ইয়ার → 76 + 48 = 124 → 5 বিজোড় দিন; 200 → 3, 300 → 1, 400 → 0।',
      'তাই শতাব্দীর শেষ দিন শুধু রবি, সোম, বুধ বা শুক্রবার হতে পারে — কখনো মঙ্গল, বৃহস্পতি, শনি নয়।',
    ],
    table: [['100 বছর', '5 (শুক্র)'], ['200 বছর', '3 (বুধ)'], ['300 বছর', '1 (সোম)'], ['400 বছর', '0 (রবি)']],
    formula: ['Ordinary year = 52 weeks + 1 day', 'Leap year = 52 weeks + 2 days', 'Odd days in N years = (N + leap years) mod 7', '100 y → 5, 200 y → 3, 300 y → 1, 400 y → 0'],
    exs: [
      { q: '1801 থেকে 1900 পর্যন্ত কয়টি লিপ ইয়ার?', steps: ['4-এর গুণিতক: 1804, 1808, …, 1900 → 25টি', '1900 শতাব্দী বছর, 400 দিয়ে বিভাজ্য নয় → বাদ', 'লিপ ইয়ার = 24টি'] },
      { q: '31 ডিসেম্বর 2100 কী বার হবে?', steps: ['2100 = 2000 + 100', '2000 বছরে 0, 100 বছরে 5 বিজোড় দিন', '5 → শুক্রবার'] },
    ],
  },
  {
    t: 'মাসের বিজোড় দিন ও দিন গোনা', lvl: 1, drill: ['between', 'inyear'],
    points: [
      '31 দিনের মাস → 3 বিজোড় দিন; 30 দিনের মাস → 2।',
      'ফেব্রুয়ারি: সাধারণ বছরে 0, লিপ ইয়ারে 1 বিজোড় দিন।',
      'দুই তারিখের মাঝে দিন: প্রথম মাসের বাকি দিন + মাঝের পূর্ণ মাস + শেষ মাসের দিন।',
      '"দুই দিনই ধরে" (both inclusive) গুনলে বিয়োগফলের সাথে 1 যোগ হয়।',
    ],
    table: MN.map((n, i) => [MB[i], `${MD[i]} দিন → ${MD[i] % 7}${i === 1 ? ' (লিপে 1)' : ''}`]),
    formula: ['31-day month → 3 odd days', '30-day month → 2 odd days', 'Feb → 0 (leap: 1)'],
    exs: [
      { q: '1 জানুয়ারি সোমবার (সাধারণ বছর)। 1 মার্চ কী বার?', steps: ['জানুয়ারি 3 + ফেব্রুয়ারি 0 = 3 বিজোড় দিন', 'সোম থেকে 3 দিন এগিয়ে', '= বৃহস্পতিবার'] },
      { q: '10 মার্চ থেকে 25 মে পর্যন্ত (দুই দিনই ধরে) কত দিন?', steps: ['মার্চে বাকি = 31 − 10 + 1 = 22', 'এপ্রিল = 30, মে = 25', 'মোট = 22 + 30 + 25 = 77 দিন'] },
    ],
  },
  {
    t: 'একই বছরের অন্য তারিখ ও মাসের হিসাব', lvl: 2, drill: ['inyear', 'samey', 'kth', 'monthcount'],
    points: [
      'বছরের n-তম দিনের বার = 1 জানুয়ারির বার + (n − 1) দিন।',
      'কোনো মাসে একই বার আসে 1, 8, 15, 22, 29 … এভাবে 7 দিন পরপর।',
      'মাসে দিন = 28 + e হলে প্রথম e-টি বার 5 বার করে আসে, বাকি 4 বার।',
      'k-তম কোনো বার = প্রথম সেই বারের তারিখ + 7(k − 1)।',
      'একই বছরের যেকোনো দুই তারিখ: মাঝের দিন গুনে (প্রথম মাসের বাকি + মাঝের মাস + শেষ তারিখ) 7 দিয়ে ভাগশেষ।',
    ],
    formula: ['Day of n-th date = Day of 1 Jan + (n − 1) mod 7', 'k-th weekday date = first date + 7(k − 1)'],
    exs: [
      { q: 'সাধারণ বছরে 1 জানুয়ারি মঙ্গলবার। 15 আগস্ট কী বার?', steps: ['জানু–জুলাই: 31+28+31+30+31+30+31 = 212, 15 আগস্ট = 227-তম দিন', 'এগোতে হবে 226 দিন → 226 ÷ 7-এর ভাগশেষ 2', 'মঙ্গল + 2 = বৃহস্পতিবার'] },
      { q: '27 সেপ্টেম্বর শনিবার হলে একই বছরের 15 নভেম্বর কী বার?', steps: ['সেপ্টেম্বরে বাকি 3 + অক্টোবর 31 + 15 = 49 দিন', '49 ÷ 7-এর ভাগশেষ 0', 'একই বার = শনিবার'] },
      { q: '31 দিনের মাস শনিবার দিয়ে শুরু। কোন বারগুলো 5টি করে?', steps: ['31 = 28 + 3 → 3টি বাড়তি দিন', 'বাড়তি দিন: শনি, রবি, সোম', 'শনি, রবি, সোম 5টি করে; বাকি 4টি করে'] },
    ],
  },
  {
    t: 'বছর পেরোলে বার সরে: 52 না 53', lvl: 2, drill: ['firstlast', 'same', 'count53'],
    points: [
      'সাধারণ বছরে 1 জানুয়ারি ও 31 ডিসেম্বর একই বার; লিপ ইয়ারে 31 ডিসেম্বর এক বার এগিয়ে।',
      'পরের বছরের একই তারিখ: মাঝে 29 ফেব্রুয়ারি না পড়লে +1 বার, পড়লে +2 বার।',
      'সাধারণ বছরে শুধু প্রথম দিনের বার 53টি; লিপ ইয়ারে প্রথম দুই দিনের বার 53টি।',
      'লিপ বছরটা নয় — দুই তারিখের মাঝে 29 ফেব্রুয়ারি পড়েছে কি না, সেটাই দেখার বিষয়।',
    ],
    formula: ['Same date next year = +1 day (+2 if 29 Feb lies between)', '53 weekdays: ordinary year → 1 day, leap year → 2 days'],
    exs: [
      { q: '10 মার্চ 2023 শুক্রবার। 10 মার্চ 2024 কী বার?', steps: ['মাঝে 29 ফেব্রুয়ারি 2024 পড়েছে', 'বিজোড় দিন = 1 + 1 = 2', 'শুক্র + 2 = রবিবার'] },
      { q: '10 জানুয়ারি 2024 বুধবার। 10 জানুয়ারি 2025 কী বার?', steps: ['10 জানু 2024 → 10 জানু 2025-এর মাঝে 29 ফেব্রুয়ারি 2024 আছে', 'বিজোড় দিন = 2', 'বুধ + 2 = শুক্রবার'] },
    ],
  },
  {
    t: 'যেকোনো তারিখের বার (বিজোড় দিন পদ্ধতি)', lvl: 2, drill: ['dow', 'century'],
    points: [
      'ধাপ 1: আগের সম্পূর্ণ বছরগুলো ভাঙো: 400-এর গুণিতক + শতাব্দী + বাকি বছর।',
      'ধাপ 2: শতাব্দীর বিজোড় দিন টেবিল থেকে; বাকি বছরে (বছর + লিপ ইয়ার) বিজোড় দিন।',
      'ধাপ 3: চলতি বছরে 1 জানুয়ারি থেকে ওই তারিখ পর্যন্ত দিন গুনে 7 দিয়ে ভাগশেষ।',
      'ধাপ 4: সব বিজোড় দিন যোগ করে 7 দিয়ে ভাগশেষ → বার।',
    ],
    formula: ['Total odd days = century part + (Y + L) of remaining years + days of current year, all mod 7'],
    exs: [
      { q: '15 আগস্ট 1947 কী বার ছিল?', steps: ['1946 = 1600 + 300 + 46 → 0 + 1 + (46 + 11 = 57 → 1) = 2', '1947-এ 1 জানুয়ারি থেকে 15 আগস্ট = 227 দিন → 3', 'মোট = 2 + 3 = 5 → শুক্রবার'] },
      { q: '26 জানুয়ারি 1950 কী বার ছিল?', steps: ['1949 = 1600 + 300 + 49 → 0 + 1 + (49 + 12 = 61 → 5) = 6', '1950-এ 26 দিন → 26 ÷ 7-এর ভাগশেষ 5', 'মোট = 6 + 5 = 11 → 4 → বৃহস্পতিবার'] },
    ],
  },
  {
    t: 'অনেক বছরের ব্যবধান ও ভিন্ন তারিখ', lvl: 3, drill: ['gap', 'cross', 'feb29'],
    points: [
      'জানা তারিখ থেকে অন্য বছরের একই তারিখ: বিজোড় দিন = বছর সংখ্যা + মাঝে পড়া 29 ফেব্রুয়ারি।',
      'শতাব্দী পেরোলে (1900, 2100) সেই বছর লিপ নয় — 29 ফেব্রুয়ারি গোনায় বাদ দাও।',
      'ভিন্ন তারিখ হলে দুই ধাপে: আগে একই তারিখে বছর পার, তারপর ওই বছরের ভিতরে তারিখ সরানো (আগে হলে বিয়োগ)।',
      '29 ফেব্রুয়ারি থেকে পরের 29 ফেব্রুয়ারি = 5 বিজোড় দিন, তাই সাধারণত 28 বছর পরে একই বারে পড়ে।',
    ],
    formula: ['Odd days between same dates = (years + 29 Febs between) mod 7', '29 Feb → next 29 Feb = 1461 days → 5 odd days'],
    exs: [
      { q: '14 মার্চ 2019 বৃহস্পতিবার। 14 মার্চ 2031 কী বার?', steps: ['12 বছর; মাঝে 29 ফেব্রুয়ারি: 2020, 2024, 2028 → 3টি', 'বিজোড় দিন = 12 + 3 = 15 → 1', 'বৃহস্পতি + 1 = শুক্রবার'] },
      { q: '5 জুন 2021 শনিবার। 20 সেপ্টেম্বর 2023 কী বার?', steps: ['5 জুন 2021 → 5 জুন 2023: 2 বছর, মাঝে 29 ফেব্রুয়ারি নেই → 2', '5 জুন → 20 সেপ্টেম্বর 2023 = 25 + 31 + 31 + 20 = 107 দিন → 2', 'মোট = 4 → শনি + 4 = বুধবার'] },
    ],
  },
  {
    t: 'একই ক্যালেন্ডার: বছর ও মাস', lvl: 3, drill: ['repeat', 'samemonth'],
    points: [
      'দুই বছরের ক্যালেন্ডার এক হয় যদি (1) মাঝের বিজোড় দিনের যোগফল 7-এর গুণিতক হয় এবং (2) দুটোই লিপ বা দুটোই সাধারণ।',
      'একই শতাব্দীর ভিতরে শর্টকাট: লিপ ইয়ার → +28; লিপের পরের বছর → +6; লিপের পরের দ্বিতীয় ও তৃতীয় বছর → +11।',
      'মাঝে 1900 বা 2100-এর মতো অ-লিপ শতাব্দী পড়লে শর্টকাট খাটে না — বিজোড় দিন গুনে দেখো।',
      'একই বছরের দুই মাস একই বারে শুরু হয় যদি মাঝের মাসগুলোর বিজোড় দিনের যোগফল 7-এর গুণিতক হয়।',
      'সাধারণ বছর: জানু–অক্টো, ফেব্রু–মার্চ–নভে, এপ্রিল–জুলাই, সেপ্টে–ডিসে। লিপ ইয়ার: জানু–এপ্রিল–জুলাই, ফেব্রু–আগস্ট, মার্চ–নভে, সেপ্টে–ডিসে।',
    ],
    formula: ['Same calendar ⇔ odd days between ≡ 0 (mod 7) and same leap status', 'Leap year → +28, (leap + 1) → +6, (leap + 2) or (leap + 3) → +11'],
    exs: [
      { q: '2023 সালের ক্যালেন্ডার আবার কোন সালে চলবে?', steps: ['2023 লিপের পরের তৃতীয় বছর → +11 = 2034', 'যাচাই: 2023–2033-এ 11 বছর + লিপ 2024, 2028, 2032 = 14 → 7-এর গুণিতক', '2034 সাধারণ বছর → উত্তর 2034'] },
      { q: '2024 সালের ক্যালেন্ডার আবার কবে?', steps: ['লিপ ইয়ার → +28', '2024 + 28 = 2052 (মাঝে অ-লিপ শতাব্দী নেই)', 'উত্তর: 2052'] },
    ],
  },
];

const calcs = [
  {
    id: 'dow', name: 'তারিখ থেকে বার', fields: [{ k: 'd', l: 'তারিখ', d: 15 }, { k: 'm', l: 'মাস (1–12)', d: 8 }, { k: 'y', l: 'বছর', d: 1947 }],
    run: ({ d, m, y }) => {
      if (![d, m, y].every(Number.isInteger) || m < 1 || m > 12 || y < 1 || y > 9999 || d < 1 || d > mlen(y, m)) return null;
      const { r, steps } = oddDay(y, m, d);
      return { ans: `${DB[r]} (${DN[r]})`, steps };
    },
  },
  {
    id: 'after', name: 'N দিন পরে কী বার', fields: [{ k: 'x', l: 'আজকের বার (0 = রবি … 6 = শনি)', d: 3 }, { k: 'n', l: 'কত দিন পরে (আগে হলে −)', d: 100 }],
    run: ({ x, n }) => {
      if (!Number.isInteger(x) || x < 0 || x > 6 || !Number.isInteger(n)) return null;
      const r = ((n % 7) + 7) % 7, a = (x + r) % 7;
      return { ans: `${DB[a]} (${DN[a]})`, steps: [`${n} ÷ 7-এর ভাগশেষ (ধনাত্মক রূপে) = ${r}`, `${DB[x]} থেকে ${r} দিন এগিয়ে`, `= ${DB[a]}`] };
    },
  },
  {
    id: 'odd', name: 'বছর থেকে বিজোড় দিন', fields: [{ k: 'a', l: 'প্রথম বছর', d: 2001 }, { k: 'b', l: 'শেষ বছর', d: 2010 }],
    run: ({ a, b }) => {
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a || b - a > 5000) return null;
      let L = 0;
      for (let y = a; y <= b; y++) if (leap(y)) L++;
      const n = b - a + 1;
      return { ans: `${(n + L) % 7} বিজোড় দিন`, steps: [`বছর = ${n}, লিপ ইয়ার = ${L}`, `বিজোড় দিন = ${n} + ${L} = ${n + L}`, `${n + L} ÷ 7-এর ভাগশেষ = ${(n + L) % 7}`] };
    },
  },
  {
    id: 'gap', name: 'দুই তারিখের মাঝে দিন', fields: [{ k: 'd1', l: 'প্রথম তারিখ', d: 10 }, { k: 'm1', l: 'প্রথম মাস', d: 3 }, { k: 'y1', l: 'প্রথম বছর', d: 2024 }, { k: 'd2', l: 'দ্বিতীয় তারিখ', d: 25 }, { k: 'm2', l: 'দ্বিতীয় মাস', d: 5 }, { k: 'y2', l: 'দ্বিতীয় বছর', d: 2024 }],
    run: ({ d1, m1, y1, d2, m2, y2 }) => {
      const okD = (d, m, y) => [d, m, y].every(Number.isInteger) && m >= 1 && m <= 12 && y >= 1 && y <= 9999 && d >= 1 && d <= mlen(y, m);
      if (!okD(d1, m1, y1) || !okD(d2, m2, y2)) return null;
      const n = days(y1, m1, d1, y2, m2, d2);
      if (n < 0) return null;
      return { ans: `${n} দিন (দুই দিনই ধরলে ${n + 1})`, steps: [`${d1} ${MB[m1 - 1]} ${y1} থেকে ${d2} ${MB[m2 - 1]} ${y2}`, `ব্যবধান = ${n} দিন`, `বিজোড় দিন = ${n} ÷ 7-এর ভাগশেষ = ${n % 7}`, `দুই দিনই ধরলে = ${n + 1} দিন`] };
    },
  },
  {
    id: 'repeat', name: 'একই ক্যালেন্ডার কোন বছরে', fields: [{ k: 'y', l: 'বছর', d: 2023 }],
    run: ({ y }) => {
      if (!Number.isInteger(y) || y < 1 || y > 9900) return null;
      let z = y, s = 0;
      do { s += leap(z) ? 2 : 1; z++; } while (s % 7 !== 0 || leap(z) !== leap(y));
      return { ans: `${z}`, steps: [`${y} ${leap(y) ? 'লিপ ইয়ার' : 'সাধারণ বছর'}`, `${y} থেকে ${z - 1} পর্যন্ত বিজোড় দিন = ${s} → 7-এর গুণিতক`, `${z} ${leap(z) ? 'লিপ ইয়ার' : 'সাধারণ বছর'} → একই ক্যালেন্ডার`] };
    },
  },
];

const notes = {
  concept: [
    'বার প্রতি 7 দিনে ফিরে আসে — তাই যেকোনো দিন সংখ্যার শুধু 7 দিয়ে ভাগশেষ (বিজোড় দিন, odd days) দরকার।',
    'বিজোড় দিনের সংখ্যা = যত দিন বার এগোবে: 0 রবি, 1 সোম, 2 মঙ্গল, 3 বুধ, 4 বৃহস্পতি, 5 শুক্র, 6 শনি।',
    'সাধারণ বছর 365 = 52 সপ্তাহ + 1 দিন; লিপ ইয়ার 366 = 52 সপ্তাহ + 2 দিন।',
    'লিপ ইয়ার: 4 দিয়ে বিভাজ্য; কিন্তু শতাব্দী বছর (00) শুধু 400 দিয়ে বিভাজ্য হলে — 2000 লিপ, 1900/2100 নয়।',
    'শতাব্দীর বিজোড় দিন: 100 → 5, 200 → 3, 300 → 1, 400 → 0।',
    'মাসের বিজোড় দিন: 31 দিন → 3, 30 দিন → 2, ফেব্রুয়ারি → 0 (লিপে 1)।',
    'জানা তারিখ থেকে অজানা তারিখ: মাঝের দিন গুনে 7 দিয়ে ভাগশেষ, সামনে হলে এগোও, পিছনে হলে পিছোও।',
    'বছর পার হলে বার +1, মাঝে 29 ফেব্রুয়ারি পড়লে আরও +1 — লিপ বছরটা নয়, 29 ফেব্রুয়ারিটা মাঝে পড়ল কি না সেটাই আসল।',
    'কোনো জানা তারিখ না থাকলে: আগের সম্পূর্ণ বছর (400-গুণিতক + শতাব্দী + বাকি বছর) + চলতি বছরের দিন — মোট বিজোড় দিনই বার।',
    'দুই বছর/মাসের ক্যালেন্ডার এক = একই বারে শুরু (মাঝের বিজোড় দিন 7-এর গুণিতক) + একই দৈর্ঘ্য (দুটোই লিপ বা দুটোই সাধারণ)।',
  ],
  patterns: [
    {
      name: 'N দিন পরে / আগে', identify: 'দেখলেই বুঝবে: "today is Thursday; what day after 150 days / 61 days ago"।',
      method: ['N ÷ 7-এর ভাগশেষ r', 'পরে হলে r দিন এগোও, আগে হলে পিছোও'],
      ex: { q: 'আজ বৃহস্পতিবার। 150 দিন পরে?', steps: ['150 ÷ 7-এর ভাগশেষ 3', 'বৃহস্পতি + 3 = রবিবার'] }, types: ['after'],
    },
    {
      name: 'গতকাল / পরশু ধরনের কথা', identify: 'দেখলেই বুঝবে: "if the day after tomorrow is …, what was the day before yesterday"।',
      method: ['প্রতিটি কথাকে আজ ± দিন সংখ্যায় লেখো', 'দুটোর পার্থক্য নাও', 'জানা বার থেকে সরাও'],
      ex: { q: 'গতকাল রবিবার হলে আগামী পরশু কী বার?', steps: ['গতকাল = −1, আগামী পরশু = +2', 'পার্থক্য = 3', 'রবি + 3 = বুধবার'] }, types: ['relday'],
    },
    {
      name: 'এক বছর + কিছু দিন পরে', identify: 'দেখলেই বুঝবে: "exactly one year and 4 days later it will be Sunday (not a leap year)"।',
      method: ['এক সাধারণ বছর = +1 (লিপ হলে +2)', 'মোট সরণ = 1 + N', 'জানা বার থেকে উল্টো দিকে সরাও'],
      ex: { q: 'এক বছর 4 দিন পরে রবিবার (লিপ নয়)। আজ?', steps: ['সরণ = 1 + 4 = 5', 'রবি − 5 = মঙ্গলবার'] }, types: ['relday'],
    },
    {
      name: 'বছর / শতাব্দীতে বিজোড় দিন', identify: 'দেখলেই বুঝবে: "how many odd days in 300 years / from 2001 to 2020"।',
      method: ['বছর সংখ্যা ও তার মধ্যে লিপ ইয়ার গোনো', 'বিজোড় দিন = (বছর + লিপ) mod 7', 'শতাব্দী: 100 → 5, 200 → 3, 300 → 1, 400 → 0'],
      ex: { q: '2001–2020 (দুটোই ধরে) বিজোড় দিন?', steps: ['20 বছর, লিপ 2004…2020 = 5টি', '20 + 5 = 25', '25 mod 7 = 4'] }, types: ['odd'],
    },
    {
      name: 'লিপ ইয়ার চেনা ও গোনা', identify: 'দেখলেই বুঝবে: "which is a leap year" বা "how many leap years from … to …"।',
      method: ['4-এর গুণিতক গোনো: ⌊শেষ/4⌋ − ⌊(শুরু − 1)/4⌋', '400 দিয়ে বিভাজ্য নয় এমন শতাব্দী বছর বাদ'],
      trap: '1900 ও 2100-কে লিপ ধরা।',
      ex: { q: '1890 থেকে 2010 (দুটোই ধরে) কয়টি লিপ ইয়ার?', steps: ['⌊2010/4⌋ − ⌊1889/4⌋ = 502 − 472 = 30', '1900 বাদ', '= 29টি'] }, types: ['leap'],
    },
    {
      name: 'বছরের প্রথম ও শেষ দিন', identify: 'দেখলেই বুঝবে: "1 January … is …; what day is 31 December (or next 1 January)"।',
      method: ['সাধারণ বছরে 1 জানু ও 31 ডিসে একই বার', 'লিপে 31 ডিসে +1', 'পরের বছরের 1 জানু: সাধারণ +1, লিপ +2'],
      ex: { q: '1 জানুয়ারি 2028 শনিবার। 31 ডিসেম্বর 2028?', steps: ['2028 লিপ ইয়ার', '365 দিন এগোনো → +1', '= রবিবার'] }, types: ['firstlast'],
    },
    {
      name: '1 জানুয়ারি থেকে বছরের কোনো তারিখ', identify: 'দেখলেই বুঝবে: "in a non-leap year 1 January is Wednesday; what day is 1 May"।',
      method: ['আগের মাসগুলোর দিন যোগ করে তারিখটা কততম দিন (n)', '(n − 1) mod 7 এগোও'],
      trap: 'n দিন এগোনো — 1 জানুয়ারি নিজেই প্রথম দিন।',
      ex: { q: 'সাধারণ বছরে 1 জানু বুধবার। 1 মে?', steps: ['জানু–এপ্রিল = 31 + 28 + 31 + 30 = 120 দিন এগোনো', '120 mod 7 = 1', '= বৃহস্পতিবার'] }, types: ['inyear'],
    },
    {
      name: 'একই বছরের এক তারিখ থেকে অন্য তারিখ', identify: 'দেখলেই বুঝবে: "15 June is Saturday; what day is 31 August (same year)"।',
      method: ['প্রথম মাসের বাকি দিন + মাঝের মাস + শেষ তারিখ', 'mod 7', 'সামনে এগোও / পিছনে পিছোও'],
      ex: { q: '15 জুন শনিবার। 31 আগস্ট?', steps: ['15 + 31 + 31 = 77 দিন', '77 mod 7 = 0', '= শনিবার'] }, types: ['samey'],
    },
    {
      name: 'মাসের k-তম / শেষ কোনো বার', identify: 'দেখলেই বুঝবে: "1 March is Tuesday; on what date is the third Friday / last Friday"।',
      method: ['প্রথম সেই বারের তারিখ = 1 + (বারের দূরত্ব)', 'k-তম = প্রথম + 7(k − 1)', 'শেষটা: মাসের দৈর্ঘ্য ছাড়াবে না এমন বড়টা'],
      ex: { q: '1 মার্চ মঙ্গলবার। তৃতীয় ও শেষ শুক্রবার?', steps: ['প্রথম শুক্র = 4 মার্চ', 'তৃতীয় = 4 + 14 = 18', 'শেষ = 25 মার্চ'] }, types: ['kth'],
    },
    {
      name: 'মাসের শেষ দিন / পরের মাসের প্রথম দিন', identify: 'দেখলেই বুঝবে: "1 April is Monday; what day is the last day of April / 1 May"।',
      method: ['শেষ দিন = 1 তারিখ + (দৈর্ঘ্য − 1)', 'পরের মাসের 1 তারিখ = 1 তারিখ + মাসের বিজোড় দিন'],
      ex: { q: '1 এপ্রিল সোমবার। 30 এপ্রিল?', steps: ['29 দিন এগোনো → 29 mod 7 = 1', '= মঙ্গলবার'] }, types: ['kth', 'samey'],
    },
    {
      name: 'মাসে কোনো বার 4 না 5টি', identify: 'দেখলেই বুঝবে: "how many Sundays in a 31-day month starting on Thursday"।',
      method: ['বাড়তি দিন = দৈর্ঘ্য − 28', 'প্রথম ততগুলো বার 5টি, বাকি 4টি'],
      ex: { q: '31 দিনের মাস বৃহস্পতিবারে শুরু। কয়টি রবিবার?', steps: ['বাড়তি 3 দিন: বৃহস্পতি, শুক্র, শনি', 'রবিবার নেই → 4টি'] }, types: ['monthcount'],
    },
    {
      name: 'বছরে কোনো বার 52 না 53টি', identify: 'দেখলেই বুঝবে: "the year began on Friday; how many Fridays/Saturdays"।',
      method: ['সাধারণ বছর: শুধু প্রথম দিনের বার 53', 'লিপ ইয়ার: প্রথম দুই দিনের বার 53'],
      ex: { q: 'লিপ ইয়ার শুক্রবারে শুরু। কোন বারগুলো 53টি?', steps: ['366 = 52 সপ্তাহ + 2 দিন', 'শুক্র ও শনি 53টি করে'] }, types: ['count53'],
    },
    {
      name: 'দুই তারিখের মাঝে কত দিন', identify: 'দেখলেই বুঝবে: "how many days from … to … (both included / excluding first)"।',
      method: ['প্রথম মাসের বাকি + মাঝের মাস + শেষ তারিখ', 'দুই দিনই ধরলে +1', 'ফেব্রুয়ারি থাকলে লিপ কি না দেখো'],
      ex: { q: '12 ফেব্রুয়ারি 2024 থেকে 20 এপ্রিল 2024 (প্রথম দিন বাদ)?', steps: ['ফেব্রুয়ারিতে বাকি 29 − 12 = 17', '+ মার্চ 31 + 20', '= 68 দিন'] }, types: ['between'],
    },
    {
      name: 'পরের / আগের বছরে একই তারিখ', identify: 'দেখলেই বুঝবে: একই তারিখ, 1–4 বছর পার।',
      method: ['বিজোড় দিন = বছর সংখ্যা + মাঝে পড়া 29 ফেব্রুয়ারি', 'সামনে এগোও / পিছনে পিছোও'],
      trap: '"লিপ বছর" দেখে +2 দেওয়া — 29 ফেব্রুয়ারি মাঝে না পড়লে +1।',
      ex: { q: '5 মার্চ 2027 শুক্রবার। 5 মার্চ 2028?', steps: ['মাঝে 29 ফেব্রুয়ারি 2028 পড়েছে', '+2', '= রবিবার'] }, types: ['same'],
    },
    {
      name: 'অনেক বছরের ব্যবধানে একই তারিখ', identify: 'দেখলেই বুঝবে: "26 January 2010 was Tuesday; what day was 26 January 2030"।',
      method: ['বছর সংখ্যা k', 'মাঝের 29 ফেব্রুয়ারি গোনো (1900/2100 বাদ)', '(k + সেটা) mod 7'],
      ex: { q: '26 জানুয়ারি 2010 মঙ্গলবার। 26 জানুয়ারি 2030?', steps: ['20 বছর, 29 ফেব্রু 2012–2028 = 5টি', '25 mod 7 = 4', 'মঙ্গল + 4 = শনিবার'] }, types: ['gap'],
    },
    {
      name: 'ভিন্ন বছরের ভিন্ন তারিখ', identify: 'দেখলেই বুঝবে: "10 August 2021 was Tuesday; what day was 2 October 2025"।',
      method: ['ধাপ 1: একই তারিখে বছর পার (বছর + 29 ফেব্রু)', 'ধাপ 2: সেই বছরের ভিতরে তারিখ সরাও (আগে হলে বিয়োগ)', 'মোট mod 7'],
      ex: { q: '10 আগস্ট 2021 মঙ্গলবার। 2 অক্টোবর 2025?', steps: ['2021 → 2025: 4 বছর + 29 ফেব্রু 2024 = 5', '10 আগস্ট → 2 অক্টোবর = 21 + 30 + 2 = 53 → 4', 'মোট 9 → 2 → বৃহস্পতিবার'] }, types: ['cross'],
    },
    {
      name: 'কোনো জানা তারিখ ছাড়া বার (বিজোড় দিন পদ্ধতি)', identify: 'দেখলেই বুঝবে: শুধু তারিখ দেওয়া — "what day was 2 October 1869"।',
      method: ['আগের সম্পূর্ণ বছর = 400-গুণিতক + শতাব্দী + বাকি', 'শতাব্দীর বিজোড় দিন + (বাকি বছর + তাতে লিপ) mod 7', 'চলতি বছরের দিন mod 7', 'সব যোগ mod 7 → বার'],
      ex: { q: '2 অক্টোবর 1869 কী বার?', steps: ['1868 = 1600 + 200 + 68 → 0 + 3 + (68 + 17 = 85 → 1) = 4', '1869-এ 2 অক্টোবর পর্যন্ত 275 দিন → 2', '4 + 2 = 6 → শনিবার'] }, types: ['dow'],
    },
    {
      name: 'শতাব্দীর প্রথম / শেষ দিন', identify: 'দেখলেই বুঝবে: "first day of the 22nd century", "which day can never be the last day of a century"।',
      method: ['শেষ দিন: 100 → শুক্র, 200 → বুধ, 300 → সোম, 400 → রবি', 'প্রথম দিন = শেষ দিনের পরের বার', 'মঙ্গল, বৃহস্পতি, শনি কখনো শেষ দিন নয়'],
      ex: { q: '1 জানুয়ারি 2101 কী বার?', steps: ['2100 বছর → 5 বিজোড় দিন → শেষ দিন শুক্র', 'পরের দিন = শনিবার'] }, types: ['century'],
    },
    {
      name: 'একই ক্যালেন্ডার কোন বছরে', identify: 'দেখলেই বুঝবে: "the calendar of 2026 will be the same as which year"।',
      method: ['লিপ → +28; লিপ + 1 → +6; লিপ + 2 বা + 3 → +11 (শতাব্দী না পেরোলে)', 'যাচাই: মাঝের বিজোড় দিন 7-এর গুণিতক ও একই লিপ-অবস্থা'],
      trap: 'মাঝে 2100 পড়লে শর্টকাট ভুল।',
      ex: { q: '2026-এর ক্যালেন্ডার আবার কবে?', steps: ['2026 = লিপ (2024) + 2 → +11 = 2037', 'যাচাই: 11 + 3 লিপ = 14 ✓', 'উত্তর 2037'] }, types: ['repeat'],
    },
    {
      name: 'একই বছরে কোন দুই মাসের ক্যালেন্ডার এক', identify: 'দেখলেই বুঝবে: "which month has the same calendar as April (same year)"।',
      method: ['মাঝের মাসগুলোর বিজোড় দিন যোগ', '7-এর গুণিতক হলে একই বারে শুরু', 'দৈর্ঘ্যও সমান হলে পুরো ক্যালেন্ডার এক'],
      ex: { q: 'সাধারণ বছরে এপ্রিলের মতো কোন মাস?', steps: ['এপ্রিল 2 + মে 3 + জুন 2 = 7', 'জুলাই একই বারে শুরু'] }, types: ['samemonth'],
    },
    {
      name: '29 ফেব্রুয়ারি আবার একই বারে', identify: 'দেখলেই বুঝবে: "29 February 2032 is Sunday; when next will 29 February be Sunday"।',
      method: ['এক 29 ফেব্রু থেকে পরেরটি = 1461 দিন → 5', '5 × 7 = 35 → সাধারণত 28 বছর পরে', 'মাঝে অ-লিপ শতাব্দী থাকলে আলাদা গোনো'],
      ex: { q: '29 ফেব্রুয়ারি 2032-এর বারে আবার কবে?', steps: ['28 বছর পরে (মাঝে 2100 নেই)', '= 2060'] }, types: ['feb29'],
    },
  ],
  mistakes: [
    '1900, 2100-কে লিপ ইয়ার ধরা।',
    '1 জানুয়ারি থেকে n-তম দিনে n দিন এগোনো (ঠিক হলো n − 1)।',
    '"Both days included" হলে 1 যোগ করতে ভুলে যাওয়া।',
    'লিপ বছর দেখেই +2 দেওয়া, 29 ফেব্রুয়ারি মাঝে পড়েছে কি না না দেখে।',
    'পিছনের তারিখে বার এগিয়ে গোনা।',
    'ক্যালেন্ডার পুনরাবৃত্তিতে শুধু বিজোড় দিন মিলিয়ে লিপ-অবস্থা না মেলানো।',
    'চলতি বছরের দিন গোনায় নিজের বছরকে সম্পূর্ণ বছরে ধরে ফেলা।',
    'বিজোড় দিন 0 মানে রবিবার — 7 লিখে ফেলা।',
  ],
  revise: [
    'Odd days = days mod 7',
    '0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat',
    'Ordinary year → 1 odd day, leap year → 2',
    'Leap: divisible by 4; century: divisible by 400',
    '100 y → 5, 200 y → 3, 300 y → 1, 400 y → 0',
    '31-day month → 3, 30-day → 2, Feb → 0 (leap 1)',
    'Day of n-th date = Day of 1 Jan + (n − 1)',
    'Same date k years later: shift = k + (29 Febs between)',
    'Last day of a century: only Mon, Wed, Fri, Sun',
    'Calendar repeats: leap +28; leap+1 → +6; leap+2, leap+3 → +11',
    'Ordinary year: Jan = Oct, Feb = Mar = Nov, Apr = Jul, Sep = Dec',
    'Leap year: Jan = Apr = Jul, Feb = Aug, Mar = Nov, Sep = Dec',
    '53 weekdays: ordinary year → first day; leap → first two days',
    '29 Feb → next 29 Feb: 5 odd days; same day again after 28 years',
  ],
};

export default { id: 'calendar', icon: '▦', en: 'Calendar', bn: 'ক্যালেন্ডার', color: '#15803d', types, lessons, calcs, notes };
