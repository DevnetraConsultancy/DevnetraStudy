import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';

const ms = (v) => (v * 5) / 18;
const lcm = (a, b) => (a * b) / gcd(a, b);
const clean = (x) => Math.abs(Math.round(x * 100) - x * 100) < 1e-7;
const tstr = (x) => {
  const min = Math.round(x);
  const h = Math.floor(min / 60) % 24, m = Math.round(min % 60);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const rat = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}`; };
const OBJ = { 'a pole': 'একটি খুঁটি', 'a signal post': 'একটি সিগন্যাল পোস্ট', 'a standing man': 'দাঁড়িয়ে থাকা একজন মানুষ', 'a tree': 'একটি গাছ', 'a telegraph post': 'একটি টেলিগ্রাফ পোস্ট' };
const PLAT = { platform: 'প্ল্যাটফর্ম', bridge: 'সেতু', tunnel: 'সুড়ঙ্গ' };
const PLATG = { platform: 'প্ল্যাটফর্মের', bridge: 'সেতুর', tunnel: 'সুড়ঙ্গের' };
const hr = (n) => `${n} hour${n === 1 ? '' : 's'}`;

const types = [
  {
    id: 'pole', lvl: 1, bn: 'খুঁটি / মানুষ পার হওয়া',
    gen() {
      let v, t, L;
      do { v = 9 * ri(4, 13); t = ri(6, 30); L = ms(v) * t; } while (!Number.isInteger(L) || L < 80 || L > 600);
      const u = ms(v), w = pick(Object.keys(OBJ)), wb = OBJ[w];
      const kind = ri(0, 2);
      if (kind === 0) return mk({
        en: `A train ${L} m long is running at ${v} km/h. In how much time will it pass ${w}?`, bn: `${L} মিটার লম্বা একটি ট্রেন ${v} কিমি/ঘণ্টা বেগে চলছে। ${wb} পার হতে কত সময় লাগবে?`,
        ans: t, unit: ' s', wrong: [L / v, t * 2, (L * 5) / v],
        steps: [`গতি = ${v} × 5/18 = ${f(u)} m/s`, 'খুঁটি পার হতে ট্রেনকে নিজের দৈর্ঘ্য যেতে হয়', `সময় = ${L} ÷ ${f(u)}`, `= ${t} সেকেন্ড`],
        trick: 'খুঁটি, মানুষ, গাছ — এদের দৈর্ঘ্য শূন্য ধরা হয়; শুধু ট্রেনের দৈর্ঘ্য লাগে।',
      });
      if (kind === 1) return mk({
        en: `A train running at ${v} km/h crosses ${w} in ${t} seconds. Find the length of the train.`, bn: `${v} কিমি/ঘণ্টা বেগে চলা একটি ট্রেন ${t} সেকেন্ডে ${wb} পার হয়। ট্রেনের দৈর্ঘ্য কত?`,
        ans: L, unit: ' m', wrong: [v * t, L / 2, L + 50],
        steps: [`গতি = ${v} × 5/18 = ${f(u)} m/s`, 'দৈর্ঘ্য = গতি × সময়', `= ${f(u)} × ${t}`, `= ${L} মিটার`],
        trick: 'উত্তর মিটারে চাইলে আগে গতিকে m/s-এ নাও।',
      });
      return mk({
        en: `A train ${L} m long crosses ${w} in ${t} seconds. Find its speed in km/h.`, bn: `${L} মিটার লম্বা একটি ট্রেন ${t} সেকেন্ডে ${wb} পার হয়। ট্রেনের গতিবেগ কত কিমি/ঘণ্টা?`,
        ans: v, unit: ' km/h', wrong: [u, (u * 5) / 18, v + 18],
        steps: [`গতি = ${L} ÷ ${t} = ${f(u)} m/s`, 'km/h-এ নিতে × 18/5', `${f(u)} × 18/5`, `= ${v} km/h`],
        trick: 'm/s-এর উত্তর (L ÷ t) বিকল্পে থাকবেই — প্রশ্ন km/h চাইলে × 18/5 ভুলবে না।',
      });
    },
  },
  {
    id: 'plat', lvl: 1, bn: 'প্ল্যাটফর্ম / সেতু পার হওয়া',
    gen() {
      let v, t, T, L, P;
      do { v = 9 * ri(4, 13); t = ri(10, 50); T = ms(v) * t; L = ri(8, 40) * 10; P = T - L; } while (!Number.isInteger(T) || P < 60 || T > 1000);
      const u = ms(v), w = pick(Object.keys(PLAT)), wb = PLAT[w];
      return mk({
        en: `A train ${L} m long is running at ${v} km/h. How long will it take to cross a ${w} ${P} m long?`,
        bn: `${L} মিটার লম্বা একটি ট্রেন ${v} কিমি/ঘণ্টা বেগে চলছে। ${P} মিটার লম্বা একটি ${wb} পার হতে কত সময় লাগবে?`,
        ans: t, unit: ' s', wrong: [L / u, P / u, T / v],
        steps: [`মোট দূরত্ব = ট্রেন + ${wb} = ${L} + ${P} = ${T} মিটার`, `গতি = ${v} × 5/18 = ${f(u)} m/s`, `সময় = ${T} ÷ ${f(u)}`, `= ${t} সেকেন্ড`],
        trick: 'প্ল্যাটফর্ম/সেতু পুরো পার হতে ট্রেনের সামনের মাথাকে (ট্রেন + প্ল্যাটফর্ম) দৈর্ঘ্য যেতে হয়।',
      });
    },
  },
  {
    id: 'platspeed', lvl: 1, bn: 'প্ল্যাটফর্ম থেকে গতি',
    gen() {
      let v, t, T, L, P;
      do { v = 18 * ri(2, 6); t = ri(10, 45); T = ms(v) * t; L = ri(8, 30) * 10; P = T - L; } while (P < 60 || T > 1000);
      const u = ms(v), w = pick(Object.keys(PLAT)), wb = PLAT[w];
      return mk({
        en: `A train ${L} m long crosses a ${w} ${P} m long in ${t} seconds. Find the speed of the train in km/h.`,
        bn: `${L} মিটার লম্বা একটি ট্রেন ${P} মিটার লম্বা একটি ${wb} ${t} সেকেন্ডে পার হয়। ট্রেনের গতিবেগ কত কিমি/ঘণ্টা?`,
        ans: v, unit: ' km/h', wrong: [(L / t) * 3.6, (P / t) * 3.6, u],
        steps: [`মোট দূরত্ব = ${L} + ${P} = ${T} মিটার`, `গতি = ${T} ÷ ${t} = ${f(u)} m/s`, `= ${f(u)} × 18/5`, `= ${v} km/h`],
        trick: 'শুধু ট্রেনের দৈর্ঘ্য বা শুধু প্ল্যাটফর্ম দিয়ে ভাগ করলে ভুল — দুটো যোগ করে ভাগ।',
      });
    },
  },
  {
    id: 'bridge', lvl: 1, bn: 'সেতু/প্ল্যাটফর্মের দৈর্ঘ্য বের করা',
    gen() {
      let v, t, T, L, P;
      do { v = 9 * ri(4, 13); t = ri(10, 60); T = ms(v) * t; L = ri(8, 40) * 10; P = T - L; } while (!Number.isInteger(T) || P < 50 || T > 1200);
      const u = ms(v), w = pick(Object.keys(PLAT)), wb = PLAT[w];
      return mk({
        en: `A train ${L} m long running at ${v} km/h crosses a ${w} in ${t} seconds. Find the length of the ${w}.`,
        bn: `${v} কিমি/ঘণ্টা বেগে চলা ${L} মিটার লম্বা একটি ট্রেন একটি ${wb} ${t} সেকেন্ডে পার হয়। ${PLATG[w]} দৈর্ঘ্য কত?`,
        ans: P, unit: ' m', wrong: [T, T + L, v * t - L > 0 ? v * t - L : P + 50],
        steps: [`গতি = ${v} × 5/18 = ${f(u)} m/s`, `${t} সেকেন্ডে মোট যায় = ${f(u)} × ${t} = ${T} m`, `এই ${T} m = ট্রেন + ${wb}`, `${wb} = ${T} − ${L} = ${P} মিটার`],
        trick: 'গতি × সময় দিয়ে পাওয়া দূরত্বে ট্রেনের দৈর্ঘ্যও আছে — বিয়োগ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'crossmeet', lvl: 1, bn: 'সমান দৈর্ঘ্যের দুই ট্রেন পরস্পরকে পার',
    gen() {
      let s1, s2, t, T, opp, rel;
      do { s1 = 9 * ri(4, 12); s2 = 9 * ri(3, 10); opp = Math.random() < 0.6; t = opp ? ri(6, 40) : ri(20, 150); rel = opp ? s1 + s2 : Math.abs(s1 - s2); T = ms(rel) * t; } while (s1 === s2 || !Number.isInteger(T / 2) || T / 2 < 60 || T / 2 > 500);
      const L = T / 2;
      return mk({
        en: `Two trains of equal length are running on parallel tracks in ${opp ? 'opposite directions' : 'the same direction'} at ${s1} km/h and ${s2} km/h. They cross each other completely in ${t} seconds. Find the length of each train.`,
        bn: `সমান দৈর্ঘ্যের দুটি ট্রেন সমান্তরাল লাইনে ${opp ? 'বিপরীত দিকে' : 'একই দিকে'} ${s1} ও ${s2} কিমি/ঘণ্টা বেগে চলছে। তারা ${t} সেকেন্ডে পরস্পরকে সম্পূর্ণ পার হয়। প্রতিটি ট্রেনের দৈর্ঘ্য কত?`,
        ans: L, unit: ' m', wrong: [T, (ms(opp ? Math.abs(s1 - s2) : s1 + s2) * t) / 2, L + 20],
        steps: [opp ? `relative speed = ${s1} + ${s2} = ${rel} km/h = ${f(ms(rel))} m/s` : `relative speed = ${Math.max(s1, s2)} − ${Math.min(s1, s2)} = ${rel} km/h = ${f(ms(rel))} m/s`, `${t} সেকেন্ডে যায় = ${f(ms(rel))} × ${t} = ${T} m`, `এই দূরত্ব = দুই ট্রেনের দৈর্ঘ্য = 2L`, `L = ${T} ÷ 2 = ${L} মিটার`],
        trick: 'দুই ট্রেন পার হলে দূরত্ব = L₁ + L₂; সমান দৈর্ঘ্য হলে 2L — শেষে 2 দিয়ে ভাগ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'polplat', lvl: 2, bn: 'খুঁটি ও প্ল্যাটফর্ম দুটোই',
    gen() {
      let u, t1, t2, L, P;
      do { u = 5 * ri(2, 6); t1 = ri(6, 25); t2 = t1 + ri(5, 30); L = u * t1; P = u * (t2 - t1); } while (L < 80 || L > 500);
      const w = pick(Object.keys(OBJ).filter((k) => k !== 'a standing man')), wb = OBJ[w], pl = pick(Object.keys(PLAT)), plb = PLAT[pl];
      if (Math.random() < 0.5) return mk({
        en: `A train crosses ${w} in ${t1} seconds and a ${pl} ${P} m long in ${t2} seconds. Find the length of the train.`,
        bn: `একটি ট্রেন ${wb} ${t1} সেকেন্ডে এবং ${P} মিটার লম্বা একটি ${plb} ${t2} সেকেন্ডে পার হয়। ট্রেনের দৈর্ঘ্য কত?`,
        ans: L, unit: ' m', wrong: [(P * t1) / t2, (P * t2) / t1, P],
        steps: [`বাড়তি ${t2} − ${t1} = ${t2 - t1} সেকেন্ড লাগে শুধু ${PLATG[pl]} ${P} মিটারের জন্য`, `গতি = ${P} ÷ ${t2 - t1} = ${u} m/s`, `ট্রেনের দৈর্ঘ্য = গতি × খুঁটির সময় = ${u} × ${t1}`, `= ${L} মিটার`],
        trick: 'সময়ের পার্থক্যটা প্ল্যাটফর্মের দৈর্ঘ্যের জন্য — এখান থেকেই গতি।',
      });
      return mk({
        en: `A train crosses ${w} in ${t1} seconds and a ${pl} ${P} m long in ${t2} seconds. Find the speed of the train in km/h.`,
        bn: `একটি ট্রেন ${wb} ${t1} সেকেন্ডে এবং ${P} মিটার লম্বা একটি ${plb} ${t2} সেকেন্ডে পার হয়। ট্রেনের গতিবেগ কত কিমি/ঘণ্টা?`,
        ans: (u * 18) / 5, unit: ' km/h', wrong: [u, ((P / t2) * 18) / 5, ((P / t1) * 18) / 5],
        steps: [`${P} মিটার যেতে বাড়তি সময় = ${t2} − ${t1} = ${t2 - t1} সে`, `গতি = ${P} ÷ ${t2 - t1} = ${u} m/s`, `= ${u} × 18/5`, `= ${f((u * 18) / 5)} km/h`],
        trick: 'ট্রেনের দৈর্ঘ্য না জেনেও গতি বের হয়: প্ল্যাটফর্ম ÷ সময়ের পার্থক্য।',
      });
    },
  },
  {
    id: 'twoplat', lvl: 2, bn: 'দুটি প্ল্যাটফর্ম থেকে দৈর্ঘ্য ও গতি',
    gen() {
      let u, t1, d, L, P1, P2, t2;
      do { u = 5 * ri(2, 6); t1 = ri(10, 40); P1 = ri(5, 30) * 10; L = u * t1 - P1; d = ri(3, 25); t2 = t1 + d; P2 = P1 + u * d; } while (L < 80 || L > 500 || P2 > 1000);
      const [a, ab, b, bb] = pick([['a platform', 'একটি প্ল্যাটফর্ম', 'another platform', 'আরেকটি প্ল্যাটফর্ম'], ['a bridge', 'একটি সেতু', 'a tunnel', 'একটি সুড়ঙ্গ'], ['a tunnel', 'একটি সুড়ঙ্গ', 'a platform', 'একটি প্ল্যাটফর্ম']]);
      const askL = Math.random() < 0.55;
      return mk({
        en: `A train crosses ${a} ${P1} m long in ${t1} seconds and ${b} ${P2} m long in ${t2} seconds. Find the ${askL ? 'length of the train' : 'speed of the train in km/h'}.`,
        bn: `একটি ট্রেন ${P1} মিটার লম্বা ${ab} ${t1} সেকেন্ডে এবং ${P2} মিটার লম্বা ${bb} ${t2} সেকেন্ডে পার হয়। ট্রেনের ${askL ? 'দৈর্ঘ্য' : 'গতিবেগ (কিমি/ঘণ্টা)'} কত?`,
        ans: askL ? L : u * 3.6, unit: askL ? ' m' : ' km/h', wrong: askL ? [P2 - P1, u * t1, L + P1 / 2] : [u, (P2 / t2) * 3.6, (P1 / t1) * 3.6],
        steps: [`বাড়তি দৈর্ঘ্য = ${P2} − ${P1} = ${P2 - P1} m, বাড়তি সময় = ${t2} − ${t1} = ${d} s`, `গতি = ${P2 - P1} ÷ ${d} = ${u} m/s`, askL ? `${t1} সেকেন্ডে যায় ${u} × ${t1} = ${u * t1} m = L + ${P1}` : `= ${u} × 18/5`, askL ? `L = ${u * t1} − ${P1} = ${L} মিটার` : `= ${f(u * 3.6)} km/h`],
        trick: 'দুই প্ল্যাটফর্মের দৈর্ঘ্যের পার্থক্য ÷ সময়ের পার্থক্য = গতি; ট্রেনের দৈর্ঘ্য বিয়োগে কেটে যায়।',
      });
    },
  },
  {
    id: 'opp', lvl: 2, bn: 'দুই ট্রেন বিপরীত দিকে',
    gen() {
      let s1, s2, t, T, L1, L2;
      do { s1 = 9 * ri(4, 10); s2 = 9 * ri(3, 9); t = ri(5, 30); T = ms(s1 + s2) * t; L1 = ri(8, 40) * 10; L2 = T - L1; } while (!Number.isInteger(T) || L2 < 80 || T > 900 || s1 === s2);
      const u = ms(s1 + s2);
      return mk({
        en: `Two trains ${L1} m and ${L2} m long are running in opposite directions on parallel tracks at ${s1} km/h and ${s2} km/h. In how much time will they cross each other?`,
        bn: `${L1} মিটার ও ${L2} মিটার লম্বা দুটি ট্রেন সমান্তরাল লাইনে বিপরীত দিকে ${s1} কিমি/ঘণ্টা ও ${s2} কিমি/ঘণ্টা বেগে চলছে। পরস্পরকে পার হতে কত সময় লাগবে?`,
        ans: t, unit: ' s', wrong: [T / ms(Math.abs(s1 - s2)), T / (s1 + s2), L1 / u],
        steps: [`বিপরীত দিকে relative speed = ${s1} + ${s2} = ${s1 + s2} km/h`, `= ${s1 + s2} × 5/18 = ${f(u)} m/s`, `মোট দৈর্ঘ্য = ${L1} + ${L2} = ${T} মিটার`, `সময় = ${T} ÷ ${f(u)} = ${t} সেকেন্ড`],
        trick: 'দুই ট্রেন পার হলে দূরত্ব = দুই দৈর্ঘ্যের যোগফল; বিপরীত দিকে গতি যোগ।',
      });
    },
  },
  {
    id: 'same', lvl: 2, bn: 'দুই ট্রেন একই দিকে',
    gen() {
      let s1, s2, t, T, L1, L2;
      do { s2 = 9 * ri(3, 8); s1 = s2 + 9 * ri(2, 5); t = ri(20, 90); T = ms(s1 - s2) * t; L1 = ri(8, 40) * 10; L2 = T - L1; } while (!Number.isInteger(T) || L2 < 80 || T > 900);
      const u = ms(s1 - s2);
      return mk({
        en: `A train ${L1} m long running at ${s1} km/h overtakes another train ${L2} m long running at ${s2} km/h in the same direction. How long does it take to pass the other train completely?`,
        bn: `${s1} কিমি/ঘণ্টা বেগে চলা ${L1} মিটার লম্বা একটি ট্রেন একই দিকে ${s2} কিমি/ঘণ্টা বেগে চলা ${L2} মিটার লম্বা আরেকটি ট্রেনকে অতিক্রম করে। সম্পূর্ণ পার হতে কত সময় লাগবে?`,
        ans: t, unit: ' s', wrong: [T / ms(s1 + s2), T / (s1 - s2), L1 / u],
        steps: [`একই দিকে relative speed = ${s1} − ${s2} = ${s1 - s2} km/h`, `= ${s1 - s2} × 5/18 = ${f(u)} m/s`, `মোট দৈর্ঘ্য = ${L1} + ${L2} = ${T} মিটার`, `সময় = ${T} ÷ ${f(u)} = ${t} সেকেন্ড`],
        trick: 'একই দিকে গতি বিয়োগ হয়, কিন্তু দৈর্ঘ্য তবুও যোগ হয়।',
      });
    },
  },
  {
    id: 'man', lvl: 2, bn: 'চলন্ত মানুষকে পার হওয়া',
    gen() {
      let rel, m, t, L, same, v;
      do { rel = 9 * ri(4, 12); m = ri(3, 9); same = Math.random() < 0.5; v = same ? rel + m : rel - m; t = ri(6, 30); L = ms(rel) * t; } while (!Number.isInteger(L) || L < 80 || L > 500);
      const [who, whob] = pick([['a man walking', 'হাঁটা একজন মানুষকে'], ['a jogger running', 'দৌড়ানো একজন জগারকে'], ['a boy walking', 'হাঁটা একটি ছেলেকে']]);
      return mk({
        en: `A train running at ${v} km/h passes ${who} at ${m} km/h in the ${same ? 'same' : 'opposite'} direction in ${t} seconds. Find the length of the train.`,
        bn: `${v} কিমি/ঘণ্টা বেগে চলা একটি ট্রেন ${same ? 'একই' : 'বিপরীত'} দিকে ${m} কিমি/ঘণ্টা বেগে ${whob} ${t} সেকেন্ডে পার হয়। ট্রেনের দৈর্ঘ্য কত?`,
        ans: L, unit: ' m', wrong: [ms(v) * t, ms(same ? v + m : v - m) * t, rel * t],
        steps: [`relative speed = ${v} ${same ? '−' : '+'} ${m} = ${rel} km/h`, `= ${rel} × 5/18 = ${f(ms(rel))} m/s`, `দৈর্ঘ্য = ${f(ms(rel))} × ${t}`, `= ${L} মিটার`],
        trick: 'মানুষের দৈর্ঘ্য শূন্য, কিন্তু তার গতি বাদ দেওয়া যায় না — একই দিকে বিয়োগ, বিপরীতে যোগ।',
      });
    },
  },
  {
    id: 'insidetrain', lvl: 2, bn: 'ট্রেনে বসা যাত্রী অন্য ট্রেন দেখে',
    gen() {
      let s1, s2, t, opp, rel, L;
      do { s1 = 9 * ri(4, 10); s2 = 9 * ri(3, 10); opp = Math.random() < 0.6; rel = opp ? s1 + s2 : Math.abs(s1 - s2); t = opp ? ri(4, 20) : ri(15, 60); L = ms(rel) * t; } while (s1 === s2 || !Number.isInteger(L) || L < 80 || L > 500);
      const [o, ob] = pick([['a goods train', 'একটি মালগাড়ি'], ['an express train', 'একটি এক্সপ্রেস ট্রেন'], ['another train', 'আরেকটি ট্রেন']]);
      return mk({
        en: `A passenger sitting in a train running at ${s1} km/h notices that ${o}, running in the ${opp ? 'opposite' : 'same'} direction at ${s2} km/h, takes ${t} seconds to pass him completely. Find the length of ${o.replace(/^an? /, 'the ').replace(/^another /, 'the other ')}.`,
        bn: `${s1} কিমি/ঘণ্টা বেগে চলা একটি ট্রেনে বসা এক যাত্রী লক্ষ করেন যে ${opp ? 'বিপরীত' : 'একই'} দিকে ${s2} কিমি/ঘণ্টা বেগে চলা ${ob} তাঁকে সম্পূর্ণ পার হতে ${t} সেকেন্ড নেয়। ওই ট্রেনের দৈর্ঘ্য কত?`,
        ans: L, unit: ' m', wrong: [ms(s2) * t, ms(opp ? Math.abs(s1 - s2) : s1 + s2) * t, ms(s1) * t],
        steps: [`যাত্রী একটা বিন্দু (দৈর্ঘ্য শূন্য), কিন্তু তাঁর ট্রেনের গতি তাঁরও গতি`, opp ? `relative speed = ${s1} + ${s2} = ${rel} km/h = ${f(ms(rel))} m/s` : `relative speed = ${Math.max(s1, s2)} − ${Math.min(s1, s2)} = ${rel} km/h = ${f(ms(rel))} m/s`, `অন্য ট্রেনের দৈর্ঘ্য = ${f(ms(rel))} × ${t}`, `= ${L} মিটার`],
        trick: 'যাত্রীর নিজের ট্রেনের দৈর্ঘ্য যোগ হয় না — শুধু যে ট্রেনটা তাঁকে পার হচ্ছে তার দৈর্ঘ্য।',
      });
    },
  },
  {
    id: 'poles', lvl: 2, bn: 'টেলিগ্রাফ পোস্ট গোনা',
    gen() {
      const g = pick([40, 50, 60, 75, 100]);
      if (Math.random() < 0.5) {
        let n, T, v;
        do { n = ri(6, 31); T = pick([30, 45, 60, 90]); v = (((n - 1) * g) / T) * 3.6; } while (!clean(v) || v < 30 || v > 150);
        return mk({
          en: `Telegraph posts along a railway line are ${g} m apart. A passenger in a train counts ${n} posts, from the first to the last, in ${T} seconds. Find the speed of the train in km/h.`,
          bn: `রেললাইনের ধারে টেলিগ্রাফ পোস্টগুলো ${g} মিটার অন্তর আছে। ট্রেনের এক যাত্রী ${T} সেকেন্ডে প্রথম থেকে শেষ পর্যন্ত ${n}টি পোস্ট গোনেন। ট্রেনের গতি কত কিমি/ঘণ্টা?`,
          ans: v, unit: ' km/h', wrong: [((n * g) / T) * 3.6, ((n - 1) * g) / T, (((n + 1) * g) / T) * 3.6],
          steps: [`${n}টি পোস্টের মধ্যে ফাঁক = ${n} − 1 = ${n - 1}টি`, `দূরত্ব = ${n - 1} × ${g} = ${(n - 1) * g} m`, `গতি = ${(n - 1) * g} ÷ ${T} = ${f(((n - 1) * g) / T)} m/s`, `= ${f(((n - 1) * g) / T)} × 18/5 = ${f(v)} km/h`],
          trick: 'n টা পোস্ট মানে (n − 1)টা ফাঁক — n × দূরত্ব নেওয়াই এই প্রশ্নের ফাঁদ।',
        });
      }
      let v, T, k;
      do { v = 9 * ri(4, 14); T = pick([30, 36, 45, 60, 72, 90]); k = (ms(v) * T) / g; } while (!Number.isInteger(k) || k < 4 || k > 40);
      return mk({
        en: `A train runs at ${v} km/h past telegraph posts placed ${g} m apart. A passenger starts counting when he passes a post. How many posts will he count in ${T} seconds, including the first one?`,
        bn: `${g} মিটার অন্তর বসানো টেলিগ্রাফ পোস্টের পাশ দিয়ে একটি ট্রেন ${v} কিমি/ঘণ্টা বেগে চলে। একটি পোস্ট পার হওয়ার মুহূর্ত থেকে এক যাত্রী গুনতে শুরু করেন। প্রথমটি সহ ${T} সেকেন্ডে কতগুলি পোস্ট গুনবেন?`,
        ans: k + 1, wrong: [k, k + 2, k - 1],
        steps: [`গতি = ${v} × 5/18 = ${f(ms(v))} m/s`, `${T} সেকেন্ডে যায় ${f(ms(v))} × ${T} = ${f(ms(v) * T)} m`, `ফাঁক = ${f(ms(v) * T)} ÷ ${g} = ${k}টি`, `পোস্ট = ফাঁক + 1 = ${k + 1}টি`],
        trick: 'ফাঁক গুনে প্রথম পোস্টটা যোগ করো: পোস্ট = ফাঁক + 1।',
      });
    },
  },
  {
    id: 'ratio', lvl: 3, bn: 'দুই ট্রেনের গতির অনুপাত',
    gen() {
      let a, b, t1, t2, t3;
      do { a = ri(1, 6); b = ri(1, 6); t1 = ri(10, 40); t2 = ri(10, 40); t3 = (a * t1 + b * t2) / (a + b); } while (gcd(a, b) !== 1 || a === b || t1 === t2 || !Number.isInteger(t3));
      const ans = rat(a, b);
      return mkS({
        en: `Two trains running in opposite directions cross a man standing on the platform in ${t1} seconds and ${t2} seconds respectively, and they cross each other in ${t3} seconds. Find the ratio of their speeds.`,
        bn: `বিপরীত দিকে চলা দুটি ট্রেন প্ল্যাটফর্মে দাঁড়ানো একজন মানুষকে যথাক্রমে ${t1} সেকেন্ড ও ${t2} সেকেন্ডে পার হয়, এবং পরস্পরকে ${t3} সেকেন্ডে পার হয়। তাদের গতির অনুপাত কত?`,
        ans, wrong: [rat(b, a), rat(t1, t2), rat(t2, t1), rat(a + b, b), rat(a, a + b)],
        steps: ['ধরি গতি x ও y; দৈর্ঘ্য = গতি × সময়', `দৈর্ঘ্য: ${t1}x ও ${t2}y; ${t1}x + ${t2}y = ${t3}(x + y)`, `${t1 - t3}x = ${t3 - t2}y`, `x : y = ${t3 - t2} : ${t1 - t3}`, `= ${ans}`],
        trick: 'সূত্র: গতির অনুপাত = (t₃ − t₂) : (t₁ − t₃)।',
      });
    },
  },
  {
    id: 'meetat', lvl: 3, bn: 'দুই স্টেশন থেকে ছেড়ে কখন দেখা',
    gen() {
      const s1 = ri(6, 16) * 5, s2 = ri(6, 16) * 5, h0 = ri(5, 9), g = pick([1, 2]), T = pick([1, 1.5, 2, 2.5, 3, 4]);
      const D = s1 * g + (s1 + s2) * T, m = (h0 + g + T) * 60, x = D / (s1 + s2);
      return mkS({
        en: `Stations A and B are ${D} km apart. A train leaves A at ${h0} am towards B at ${s1} km/h. Another train leaves B at ${h0 + g} am towards A at ${s2} km/h. At what time will they meet?`,
        bn: `A ও B স্টেশনের দূরত্ব ${D} কিমি। একটি ট্রেন সকাল ${h0}টায় A থেকে ${s1} কিমি/ঘণ্টা বেগে B-র দিকে ছাড়ে। আরেকটি ট্রেন সকাল ${h0 + g}টায় B থেকে ${s2} কিমি/ঘণ্টা বেগে A-র দিকে ছাড়ে। কখন দেখা হবে?`,
        ans: tstr(m), wrong: [tstr(h0 * 60 + x * 60), tstr((h0 + g) * 60 + x * 60), tstr((h0 + T) * 60), tstr(m + 30), tstr(m - 30)],
        steps: [`${h0}টা থেকে ${h0 + g}টা পর্যন্ত প্রথম ট্রেন যায় ${s1} × ${g} = ${s1 * g} কিমি`, `বাকি দূরত্ব = ${D} − ${s1 * g} = ${D - s1 * g} কিমি`, `relative speed = ${s1} + ${s2} = ${s1 + s2} km/h`, `সময় = ${D - s1 * g} ÷ ${s1 + s2} = ${T} ঘণ্টা`, `দেখা হবে ${h0 + g}টা + ${T} ঘণ্টা = ${tstr(m)}`],
        trick: 'আগে ছাড়া ট্রেন একা যতটা গেল সেটা বাদ দিয়ে, তারপর দুজনে একসাথে চলার হিসাব।',
      });
    },
  },
  {
    id: 'sqrt', lvl: 3, bn: 'দেখা হওয়ার পর a ও b ঘণ্টা: √ সূত্র',
    gen() {
      let p, q, c, a, b;
      do { p = ri(1, 5); q = ri(1, 5); c = pick([1, 1, 2, 3]); a = c * p * p; b = c * q * q; } while (p === q || gcd(p, q) !== 1 || a > 25 || b > 25);
      const T0 = c * p * q, kind = ri(0, 2);
      const intro = `Two trains start at the same time from stations A and B towards each other. After meeting, they take ${hr(a)} and ${hr(b)} to reach B and A respectively.`;
      const introB = `দুটি ট্রেন একই সময়ে A ও B স্টেশন থেকে পরস্পরের দিকে রওনা দেয়। দেখা হওয়ার পর তারা যথাক্রমে ${a} ঘণ্টা ও ${b} ঘণ্টায় B ও A-তে পৌঁছায়।`;
      if (kind === 0) {
        let m;
        do m = ri(2, 20) * 5; while (q * m > 150 || p * m < 20);
        const s1 = q * m, s2 = p * m;
        return mk({
          en: `${intro} If the train from A runs at ${s1} km/h, find the speed of the train from B.`, bn: `${introB} A থেকে ছাড়া ট্রেনের গতি ${s1} কিমি/ঘণ্টা হলে B থেকে ছাড়া ট্রেনের গতি কত?`,
          ans: s2, unit: ' km/h', wrong: [(s1 * a) / b, (s1 * b) / a, (s1 * q) / p],
          steps: ['সূত্র: s₁ : s₂ = √b : √a (নিজের পরের সময়ের উল্টো)', `= √${b} : √${a} = ${q} : ${p}`, `${q} ভাগ = ${s1} → 1 ভাগ = ${m}`, `s₂ = ${p} × ${m} = ${s2} km/h`],
          trick: 'দেখা হওয়ার পর যে ট্রেনের বেশি সময় লাগে সেটা ধীর; বর্গমূল নিতে ভুলো না — a : b সরাসরি নয়।',
        });
      }
      if (kind === 1) return mk({
        en: `${intro} After how many hours from the start did they meet?`, bn: `${introB} রওনা দেওয়ার কত ঘণ্টা পরে তাদের দেখা হয়েছিল?`,
        ans: T0, unit: ' hours', wrong: [(a + b) / 2, a + b, Math.abs(a - b)],
        steps: ['ধরি t ঘণ্টা পরে দেখা; গতি s₁, s₂', 'A-র ট্রেন দেখা হওয়ার আগে যা গেছে, B-র ট্রেন পরে তা যায়: s₁t = s₂b; একইভাবে s₂t = s₁a', `গুণ করে t² = ab = ${a} × ${b} = ${a * b}`, `t = √${a * b} = ${T0} ঘণ্টা`],
        trick: 'মিলনের সময় = √(a × b) — দুটো সময়ের গুণোত্তর গড় (GM)।',
      });
      return mk({
        en: `${intro} How long does the train from A take for the whole journey from A to B?`, bn: `${introB} A থেকে ছাড়া ট্রেনটির A থেকে B পুরো যাত্রায় কত সময় লাগে?`,
        ans: a + T0, unit: ' hours', wrong: [a + b, T0, b + T0],
        steps: [`দেখা হওয়ার সময় t = √(ab) = √${a * b} = ${T0} ঘণ্টা`, `A-র ট্রেন দেখা হওয়ার পরে আরও ${a} ঘণ্টা চলে`, `মোট সময় = ${T0} + ${a}`, `= ${a + T0} ঘণ্টা`],
        trick: 'পুরো যাত্রা = মিলনের আগের সময় √(ab) + নিজের পরের সময়।',
      });
    },
  },
  {
    id: 'postcross', lvl: 3, bn: 'দুই ট্রেন খুঁটি পার করে, পরস্পরকে কতক্ষণে',
    gen() {
      if (Math.random() < 0.55) {
        let t1, t2, opp, x;
        do { t1 = ri(5, 40); t2 = ri(5, 40); opp = Math.random() < 0.6; x = opp ? (2 * t1 * t2) / (t1 + t2) : (2 * t1 * t2) / Math.abs(t1 - t2); } while (t1 === t2 || !clean(x) || x > 400);
        const M = lcm(t1, t2), A = M / t1, B = M / t2;
        return mk({
          en: `Two trains of equal length take ${t1} seconds and ${t2} seconds respectively to cross a telegraph post. In how much time will they cross each other when travelling in ${opp ? 'opposite directions' : 'the same direction'}?`,
          bn: `সমান দৈর্ঘ্যের দুটি ট্রেন একটি টেলিগ্রাফ পোস্ট যথাক্রমে ${t1} ও ${t2} সেকেন্ডে পার হয়। ${opp ? 'বিপরীত দিকে' : 'একই দিকে'} চললে পরস্পরকে কত সময়ে পার হবে?`,
          ans: x, unit: ' s', wrong: opp ? [(t1 + t2) / 2, (2 * t1 * t2) / Math.abs(t1 - t2), (t1 * t2) / (t1 + t2)] : [(2 * t1 * t2) / (t1 + t2), Math.abs(t1 - t2), (t1 * t2) / Math.abs(t1 - t2)],
          steps: [`ধরি প্রতিটি দৈর্ঘ্য = LCM(${t1}, ${t2}) = ${M} units`, `গতি = ${A} ও ${B} units/s`, `relative speed = ${A} ${opp ? '+' : '−'} ${B} = ${opp ? A + B : Math.abs(A - B)}; দূরত্ব = 2 × ${M} = ${2 * M}`, `সময় = ${2 * M} ÷ ${opp ? A + B : Math.abs(A - B)} = ${f(x)} সেকেন্ড`],
          trick: opp ? 'সূত্র: 2t₁t₂/(t₁ + t₂)। দৈর্ঘ্য জানা না থাকলেও উত্তর বের হয়।' : 'সূত্র: 2t₁t₂/(t₂ − t₁)। একই দিকে পার হতে অনেক বেশি সময় লাগে।',
        });
      }
      let u1, u2, t1, t2, L1, L2, x;
      do { u1 = ri(10, 30); u2 = ri(10, 30); t1 = ri(8, 25); t2 = ri(8, 25); L1 = u1 * t1; L2 = u2 * t2; x = (L1 + L2) / (u1 + u2); } while (u1 === u2 || !clean(x) || L1 < 100 || L2 < 100 || L1 > 600 || L2 > 600);
      return mk({
        en: `A train ${L1} m long crosses a pole in ${t1} seconds and another train ${L2} m long crosses the same pole in ${t2} seconds. In how much time will they cross each other running in opposite directions?`,
        bn: `${L1} মিটার লম্বা একটি ট্রেন একটি খুঁটি ${t1} সেকেন্ডে এবং ${L2} মিটার লম্বা আরেকটি ট্রেন একই খুঁটি ${t2} সেকেন্ডে পার হয়। বিপরীত দিকে চললে তারা পরস্পরকে কত সময়ে পার হবে?`,
        ans: x, unit: ' s', wrong: [(L1 + L2) / Math.abs(u1 - u2), (t1 + t2) / 2, t1 + t2],
        steps: [`প্রথম ট্রেনের গতি = ${L1} ÷ ${t1} = ${u1} m/s`, `দ্বিতীয় ট্রেনের গতি = ${L2} ÷ ${t2} = ${u2} m/s`, `relative speed = ${u1 + u2} m/s, দূরত্ব = ${L1 + L2} m`, `সময় = ${L1 + L2} ÷ ${u1 + u2} = ${f(x)} সেকেন্ড`],
        trick: 'খুঁটির সময় থেকে প্রত্যেকের গতি বের করো, তারপর সাধারণ দুই-ট্রেন সূত্র।',
      });
    },
  },
  {
    id: 'overtake', lvl: 3, bn: 'দুজন পথিককে অতিক্রম',
    gen() {
      let a, p, q, k, L, b;
      do { a = ri(2, 6); p = ri(4, 10); q = p - ri(1, 3); k = ri(1, 4); L = 2.5 * p * q * k; b = a + 9 * (p - q); } while (q < 2 || !Number.isInteger(L) || L < 60 || L > 600);
      const t1 = q * k, t2 = p * k, v = a + 9 * p, askV = Math.random() < 0.35;
      const [x, xb, y, yb] = pick([['a man walking', 'হাঁটা একজন মানুষকে', 'a cyclist riding', 'চলা এক সাইকেল আরোহীকে'], ['a boy walking', 'হাঁটা একটি ছেলেকে', 'a jogger running', 'দৌড়ানো একজন জগারকে'], ['one person walking', 'হাঁটা একজনকে', 'another person running', 'দৌড়ানো আরেকজনকে']]);
      return mk({
        en: `A train overtakes ${x} at ${a} km/h in ${t1} seconds and ${y} at ${b} km/h in ${t2} seconds, both going in the same direction as the train. Find the ${askV ? 'speed of the train in km/h' : 'length of the train'}.`,
        bn: `একটি ট্রেন একই দিকে ${a} কিমি/ঘণ্টা বেগে ${xb} ${t1} সেকেন্ডে এবং ${b} কিমি/ঘণ্টা বেগে ${yb} ${t2} সেকেন্ডে অতিক্রম করে। ট্রেনের ${askV ? 'গতি (কিমি/ঘণ্টা)' : 'দৈর্ঘ্য'} কত?`,
        ans: askV ? v : L, unit: askV ? ' km/h' : ' m', wrong: askV ? [v - a, v + a, (a * t1 + b * t2) / (t1 + t2)] : [ms(v) * t1, ms(v + a) * t1, ms(b - a) * t2],
        steps: ['ধরি ট্রেনের গতি v km/h; দুই ক্ষেত্রে দৈর্ঘ্য একই', `(v − ${a}) × ${t1} = (v − ${b}) × ${t2}`, `v = (${b} × ${t2} − ${a} × ${t1})/(${t2} − ${t1}) = ${v} km/h`, askV ? `উত্তর = ${v} km/h` : `দৈর্ঘ্য = (${v} − ${a}) × 5/18 × ${t1} = ${f(ms(v - a))} × ${t1} = ${f(L)} মিটার`],
        trick: 'দৈর্ঘ্য দুবার একই — এই সমীকরণ থেকেই আগে v বের করো।',
      });
    },
  },
  {
    id: 'twomen', lvl: 3, bn: 'একজন একই দিকে, একজন বিপরীতে',
    gen() {
      let x, y, k, a, b, v, L;
      do { x = ri(3, 8); y = x + ri(1, 3); k = ri(1, 4); a = ri(2, 9); v = 9 * x + a; b = 9 * y - v; L = 2.5 * x * y * k; } while (b < 2 || b > 20 || !Number.isInteger(L) || L < 60 || L > 600);
      const t1 = y * k, t2 = x * k, askV = Math.random() < 0.5;
      return mk({
        en: `A train passes a man walking at ${a} km/h in the same direction in ${t1} seconds, and another man walking at ${b} km/h in the opposite direction in ${t2} seconds. Find the ${askV ? 'speed of the train in km/h' : 'length of the train'}.`,
        bn: `একটি ট্রেন একই দিকে ${a} কিমি/ঘণ্টা বেগে হাঁটা একজনকে ${t1} সেকেন্ডে এবং বিপরীত দিকে ${b} কিমি/ঘণ্টা বেগে হাঁটা আরেকজনকে ${t2} সেকেন্ডে পার হয়। ট্রেনের ${askV ? 'গতি (কিমি/ঘণ্টা)' : 'দৈর্ঘ্য'} কত?`,
        ans: askV ? v : L, unit: askV ? ' km/h' : ' m', wrong: askV ? [(a * t1 + b * t2) / (t1 + t2), 9 * x, 9 * y] : [ms(v) * t1, ms(v + a) * t1, ms(v) * t2],
        steps: ['দুই ক্ষেত্রেই ট্রেনের দৈর্ঘ্য একই', `(v − ${a}) × ${t1} = (v + ${b}) × ${t2}`, `v(${t1} − ${t2}) = ${a} × ${t1} + ${b} × ${t2} = ${a * t1 + b * t2} → v = ${v} km/h`, askV ? `উত্তর = ${v} km/h` : `দৈর্ঘ্য = (${v} − ${a}) × 5/18 × ${t1} = ${f(L)} মিটার`],
        trick: 'একই দিকে (v − a), বিপরীতে (v + b) — দৈর্ঘ্য সমান করে এক লাইনের সমীকরণ।',
      });
    },
  },
  {
    id: 'platman', lvl: 3, bn: 'প্ল্যাটফর্মে চলমান মানুষ ও প্ল্যাটফর্ম',
    gen() {
      let r, m, t1, t2, L, P;
      do { r = ri(3, 6); m = pick([9, 18]); t2 = ri(5, 20) * 2; t1 = ri(15, 60); L = ms(18 * r - m) * t2; P = 5 * r * t1 - L; } while (!Number.isInteger(L) || L < 80 || L > 500 || P < 60 || P > 800);
      const v = 18 * r, [who, whob] = m === 9 ? ['a man running', 'দৌড়ানো একজন মানুষকে'] : ['a cyclist riding', 'চলা এক সাইকেল আরোহীকে'];
      return mk({
        en: `A train running at ${v} km/h passes ${who} at ${m} km/h on a platform in the same direction in ${t2} seconds. It crosses the whole platform in ${t1} seconds. Find the length of the platform.`,
        bn: `${v} কিমি/ঘণ্টা বেগে চলা একটি ট্রেন প্ল্যাটফর্মে একই দিকে ${m} কিমি/ঘণ্টা বেগে ${whob} ${t2} সেকেন্ডে পার হয়। পুরো প্ল্যাটফর্ম পার হতে লাগে ${t1} সেকেন্ড। প্ল্যাটফর্মের দৈর্ঘ্য কত?`,
        ans: P, unit: ' m', wrong: [5 * r * t1, 5 * r * (t1 - t2), 5 * r * t1 - ms(v + m) * t2],
        steps: [`মানুষকে পার করার relative speed = ${v} − ${m} = ${v - m} km/h = ${f(ms(v - m))} m/s`, `ট্রেনের দৈর্ঘ্য = ${f(ms(v - m))} × ${t2} = ${L} m`, `প্ল্যাটফর্ম পার: ${5 * r} m/s × ${t1} = ${5 * r * t1} m = L + P`, `P = ${5 * r * t1} − ${L} = ${P} মিটার`],
        trick: 'মানুষের জন্য relative speed, প্ল্যাটফর্মের জন্য পুরো গতি — দুটো আলাদা গতি ব্যবহার হয়।',
      });
    },
  },
  {
    id: 'latestart', lvl: 2, bn: 'একই স্টেশন থেকে পরে ছাড়া দ্রুত ট্রেন ধরে ফেলে',
    gen() {
      let s1, s2, g, T;
      do { s1 = ri(6, 14) * 5; s2 = s1 + pick([5, 10, 15, 20, 25, 30]); g = pick([0.5, 1, 1.5, 2, 3]); T = (s1 * g) / (s2 - s1); } while (!Number.isInteger(T * 4) || T > 12 || T < 0.5);
      const h0 = ri(5, 10), st = h0 * 60, st2 = (h0 + g) * 60, meet = st2 + T * 60;
      const [a, ab, b, bb] = pick([['A goods train', 'একটি মালগাড়ি', 'an express train', 'একটি এক্সপ্রেস ট্রেন'], ['A passenger train', 'একটি প্যাসেঞ্জার ট্রেন', 'a superfast train', 'একটি সুপারফাস্ট ট্রেন'], ['A train', 'একটি ট্রেন', 'another train', 'আরেকটি ট্রেন']]);
      const lines = [`${tstr(st)} থেকে ${tstr(st2)} (${f(g)} ঘণ্টা) প্রথম ট্রেন এগিয়ে যায় ${s1} × ${f(g)} = ${f(s1 * g)} km`, `একই দিকে relative speed = ${s2} − ${s1} = ${s2 - s1} km/h`, `ধরতে সময় = ${f(s1 * g)} ÷ ${s2 - s1} = ${f(T)} ঘণ্টা`];
      const head = `${a} leaves a station at ${tstr(st)} at ${s1} km/h. ${b[0].toUpperCase() + b.slice(1)} leaves the same station at ${tstr(st2)} in the same direction at ${s2} km/h on a parallel track.`;
      const headB = `${ab} ${tstr(st)}-এ একটি স্টেশন থেকে ${s1} কিমি/ঘণ্টা বেগে ছাড়ে। ${bb} ${tstr(st2)}-এ একই স্টেশন থেকে একই দিকে সমান্তরাল লাইনে ${s2} কিমি/ঘণ্টা বেগে ছাড়ে।`;
      if (Math.random() < 0.5) return mkS({
        en: `${head} At what time will the second train overtake the first?`, bn: `${headB} কখন দ্বিতীয় ট্রেনটি প্রথমটিকে ধরে ফেলবে?`,
        ans: tstr(meet), wrong: [tstr(st + T * 60), tstr(st2 + ((s1 * g) / (s1 + s2)) * 60), tstr(meet + 60), tstr(meet - 30), tstr(st2 + (T + g) * 60)],
        steps: [...lines, `সময় = ${tstr(st2)} + ${f(T)} ঘণ্টা = ${tstr(meet)}`],
        trick: 'ধরার সময় যোগ হয় দ্বিতীয় ট্রেনের ছাড়ার সময়ের সাথে, প্রথমটির সাথে নয়।',
      });
      return mk({
        en: `${head} How far from the station will the second train overtake the first?`, bn: `${headB} স্টেশন থেকে কত দূরে দ্বিতীয় ট্রেনটি প্রথমটিকে ধরবে?`,
        ans: s2 * T, unit: ' km', wrong: [s1 * T, s1 * g, (s1 + s2) * T],
        steps: [...lines, `দূরত্ব = ${s2} × ${f(T)} = ${f(s2 * T)} km`],
        trick: `যাচাই: প্রথম ট্রেন মোট ${f(g + T)} ঘণ্টা × ${s1} = ${f(s1 * (g + T))} km — একই উত্তর।`,
      });
    },
  },
  {
    id: 'bogie', lvl: 2, bn: 'বগি-ইঞ্জিন থেকে দৈর্ঘ্য; প্ল্যাটফর্ম ট্রেনের k গুণ',
    gen() {
      if (Math.random() < 0.5) {
        let n, c, e, v, P, L, t;
        do { n = ri(8, 24); c = pick([12, 15, 18, 20, 22, 25]); e = pick([10, 15, 20, 25, 30]); v = 18 * ri(2, 6); P = ri(0, 30) * 10; L = n * c + e; t = (L + P) / ms(v); } while (!Number.isInteger(t) || t > 120);
        const pl = P === 0;
        return mk({
          en: `A train has ${n} coaches of ${c} m each and an engine ${e} m long. Running at ${v} km/h, how long will it take to cross ${pl ? 'a signal post' : `a platform ${P} m long`}?`,
          bn: `একটি ট্রেনে ${c} মিটারের ${n}টি বগি এবং ${e} মিটার লম্বা একটি ইঞ্জিন আছে। ${v} কিমি/ঘণ্টা বেগে চললে ${pl ? 'একটি সিগন্যাল পোস্ট' : `${P} মিটার লম্বা একটি প্ল্যাটফর্ম`} পার হতে কত সময় লাগবে?`,
          ans: t, unit: ' s', wrong: [(n * c + P) / ms(v), ((n + 1) * c + P) / ms(v), (L + P) / ms(v) + 6],
          steps: [`ট্রেনের দৈর্ঘ্য = ${n} × ${c} + ${e} = ${L} m`, `মোট দূরত্ব = ${L} + ${P} = ${L + P} m`, `গতি = ${v} × 5/18 = ${f(ms(v))} m/s`, `সময় = ${L + P} ÷ ${f(ms(v))} = ${t} সেকেন্ড`],
          trick: 'ইঞ্জিনের দৈর্ঘ্য যোগ করতে ভুলো না — প্রশ্নকর্তা ঠিক এটাই চায় তুমি ভুলে যাও।',
        });
      }
      const [k, kE, kB] = pick([[1, 'equal to its own length', 'ট্রেনের দৈর্ঘ্যের সমান'], [2, 'twice its own length', 'ট্রেনের দ্বিগুণ'], [3, 'three times its own length', 'ট্রেনের 3 গুণ'], [0.5, 'half its own length', 'ট্রেনের অর্ধেক']]);
      let v, L, T;
      do { v = 9 * ri(4, 14); L = ri(6, 40) * 10; T = (L * (1 + k)) / ms(v); } while (!Number.isInteger(T) || !Number.isInteger(L * k));
      const askPole = Math.random() < 0.5, tp = L / ms(v);
      if (askPole && Number.isInteger(tp * 2)) return mk({
        en: `A train crosses a platform whose length is ${kE} in ${T} seconds. How long will it take to cross a pole at the same speed?`,
        bn: `একটি ট্রেন ${kB} দৈর্ঘ্যের একটি প্ল্যাটফর্ম ${T} সেকেন্ডে পার হয়। একই গতিতে একটি খুঁটি পার হতে কত সময় লাগবে?`,
        ans: tp, unit: ' s', wrong: [T / k !== tp ? T / k : T / 2 + 1, T * k, T - k],
        steps: [`ধরি ট্রেন = L, প্ল্যাটফর্ম = ${f(k)}L`, `প্ল্যাটফর্ম পার = ${f(1 + k)}L দূরত্ব, লাগে ${T} সে`, `খুঁটি পার = L দূরত্ব → সময় = ${T} ÷ ${f(1 + k)}`, `= ${f(tp)} সেকেন্ড`],
        trick: `দূরত্বের অনুপাত (1 + ${f(k)}) : 1 — সময়ও সেই অনুপাতে।`,
      });
      return mk({
        en: `A train running at ${v} km/h crosses a platform whose length is ${kE} in ${T} seconds. Find the length of the train.`,
        bn: `${v} কিমি/ঘণ্টা বেগে চলা একটি ট্রেন ${kB} দৈর্ঘ্যের একটি প্ল্যাটফর্ম ${T} সেকেন্ডে পার হয়। ট্রেনের দৈর্ঘ্য কত?`,
        ans: L, unit: ' m', wrong: [ms(v) * T, L * k !== L ? L * k : L * 2, (ms(v) * T) / k !== L ? (ms(v) * T) / k : L + 30],
        steps: [`গতি = ${v} × 5/18 = ${f(ms(v))} m/s`, `${T} সেকেন্ডে যায় ${f(ms(v))} × ${T} = ${f(ms(v) * T)} m`, `এটা = L + ${f(k)}L = ${f(1 + k)}L`, `L = ${f(ms(v) * T)} ÷ ${f(1 + k)} = ${L} m`],
        trick: 'মোট দূরত্বকে (1 + k) দিয়ে ভাগ — প্ল্যাটফর্মও ট্রেনের দৈর্ঘ্যের ভাষায় দেওয়া।',
      });
    },
  },
];

const FIG = `<svg viewBox="0 0 380 130" role="img" aria-label="ট্রেন প্ল্যাটফর্ম পার হচ্ছে: মোট দূরত্ব = ট্রেনের দৈর্ঘ্য + প্ল্যাটফর্মের দৈর্ঘ্য">
<rect x="150" y="62" width="200" height="14" fill="none" stroke="currentColor" stroke-width="2"/>
<g fill="none" stroke="var(--c)" stroke-width="2.5"><rect x="20" y="36" width="120" height="24" rx="4"/><path d="M48 36V60M76 36V60M104 36V60"/></g>
<g fill="currentColor"><circle cx="40" cy="64" r="4"/><circle cx="120" cy="64" r="4"/></g>
<g stroke="currentColor" stroke-width="1.5"><path d="M20 92H350M20 86V98M140 86V98M350 86V98"/></g>
<g fill="currentColor" font-size="13"><text x="58" y="112">L (ট্রেন)</text><text x="205" y="112">P (প্ল্যাটফর্ম)</text><text x="160" y="28">দূরত্ব = L + P</text></g>
</svg>`;

const FIG_MEET = `<svg viewBox="0 0 380 120" role="img" aria-label="A ও B থেকে দুই ট্রেন M বিন্দুতে মেলে; পরে a ও b ঘণ্টায় গন্তব্যে পৌঁছায়">
<g stroke="currentColor" stroke-width="2.5"><path d="M30 60H350M30 52V68M350 52V68"/></g>
<circle cx="210" cy="60" r="5" fill="var(--c)"/>
<g stroke="var(--c)" stroke-width="2" fill="none"><path d="M40 40H200M190 34L200 40L190 46"/><path d="M340 84H220M230 78L220 84L230 90"/></g>
<g fill="currentColor" font-size="13"><text x="24" y="90">A</text><text x="344" y="110">B</text><text x="204" y="110">M</text><text x="60" y="30">s₁, t ঘণ্টা</text><text x="250" y="30">পরে a ঘণ্টা</text><text x="60" y="110">পরে b ঘণ্টা</text><text x="250" y="110">s₂</text></g>
</svg>`;

const lessons = [
  {
    t: 'ট্রেনের অঙ্কের মূল কথা', lvl: 1, drill: ['pole', 'plat', 'bogie'],
    points: [
      'ট্রেনের নিজের দৈর্ঘ্য আছে, তাই পার হওয়া মানে সামনের মাথা ঢোকা থেকে পেছনের মাথা বেরোনো পর্যন্ত।',
      'খুঁটি, দাঁড়ানো মানুষ, গাছ, সিগন্যাল পোস্ট: দূরত্ব = ট্রেনের দৈর্ঘ্য।',
      'প্ল্যাটফর্ম, সেতু, সুড়ঙ্গ: দূরত্ব = ট্রেন + প্ল্যাটফর্মের দৈর্ঘ্য।',
      'দৈর্ঘ্য মিটারে আর গতি km/h-এ থাকলে আগে × 5/18 করে m/s করো।',
    ],
    fig: FIG,
    formula: ['Time = (L + P) / Speed', 'For a pole/man: P = 0', 'Speed (m/s) = Speed (km/h) × 5/18'],
    exs: [
      { q: '200 মি লম্বা ট্রেন 72 কিমি/ঘণ্টা বেগে 300 মি প্ল্যাটফর্ম পার হতে কত সময় নেবে?', steps: ['72 × 5/18 = 20 m/s', 'দূরত্ব = 200 + 300 = 500 m', 'সময় = 500 ÷ 20 = 25 সেকেন্ড'] },
      { q: '54 কিমি/ঘণ্টা বেগের 150 মি লম্বা ট্রেন একটি খুঁটি কত সেকেন্ডে পার হবে?', steps: ['54 × 5/18 = 15 m/s', 'দূরত্ব = 150 m (খুঁটির দৈর্ঘ্য 0)', 'সময় = 150 ÷ 15 = 10 সেকেন্ড'] },
    ],
  },
  {
    t: 'উল্টো হিসাব: দৈর্ঘ্য, প্ল্যাটফর্ম ও গতি', lvl: 1, drill: ['platspeed', 'bridge', 'crossmeet'],
    points: [
      'গতি × সময় = মোট দূরত্ব; সেখান থেকে যা অজানা (ট্রেন বা প্ল্যাটফর্ম) বিয়োগ করে বের করো।',
      'উত্তর km/h-এ চাইলে m/s-এর ফলকে × 18/5 করো।',
      'সমান দৈর্ঘ্যের দুই ট্রেন পরস্পরকে পার করলে মোট দূরত্ব = 2L।',
    ],
    formula: ['L + P = Speed × Time', 'P = Speed × Time − L', 'Equal trains: 2L = Relative speed × Time'],
    exs: [
      { q: '240 মি লম্বা ট্রেন 54 কিমি/ঘণ্টা বেগে একটি সেতু 30 সেকেন্ডে পার হয়। সেতুর দৈর্ঘ্য?', steps: ['54 × 5/18 = 15 m/s', '30 সেকেন্ডে যায় 450 m = ট্রেন + সেতু', 'সেতু = 450 − 240 = 210 m'] },
      { q: 'সমান দৈর্ঘ্যের দুটি ট্রেন বিপরীত দিকে 46 ও 44 কিমি/ঘণ্টা বেগে চলে 12 সেকেন্ডে পরস্পরকে পার হয়। প্রতিটির দৈর্ঘ্য?', steps: ['relative speed = 90 km/h = 25 m/s', '2L = 25 × 12 = 300', 'L = 150 m'] },
    ],
  },
  {
    t: 'খুঁটি ও প্ল্যাটফর্ম একসাথে', lvl: 2, drill: ['polplat', 'twoplat'],
    points: [
      'একই ট্রেন খুঁটি t₁ সেকেন্ডে ও প্ল্যাটফর্ম t₂ সেকেন্ডে পার হলে বাড়তি সময় (t₂ − t₁) শুধু প্ল্যাটফর্মের জন্য।',
      'তাই গতি = P ÷ (t₂ − t₁), আর ট্রেনের দৈর্ঘ্য = গতি × t₁।',
      'দুটি প্ল্যাটফর্ম P₁, P₂ যথাক্রমে t₁, t₂ সময়ে পার হলে: গতি = (P₂ − P₁)/(t₂ − t₁), তারপর L = গতি × t₁ − P₁।',
    ],
    formula: ['Speed = P / (t₂ − t₁)', 'L = Speed × t₁', 'Two platforms: Speed = (P₂ − P₁)/(t₂ − t₁)'],
    exs: [
      { q: 'একটি ট্রেন খুঁটি 15 সে-তে আর 100 মি প্ল্যাটফর্ম 25 সে-তে পার হয়। দৈর্ঘ্য?', steps: ['বাড়তি 10 সে-তে 100 m → গতি 10 m/s', 'দৈর্ঘ্য = 10 × 15', '= 150 মিটার'] },
      { q: 'একটি ট্রেন 120 মি প্ল্যাটফর্ম 18 সে-তে আর 270 মি প্ল্যাটফর্ম 28 সে-তে পার হয়। ট্রেনের দৈর্ঘ্য?', steps: ['গতি = (270 − 120)/(28 − 18) = 15 m/s', '18 সে-তে যায় 270 m = L + 120', 'L = 150 m'] },
    ],
  },
  {
    t: 'দুই ট্রেন: আপেক্ষিক গতি', lvl: 2, drill: ['opp', 'same', 'insidetrain', 'postcross'],
    points: [
      'দুই ট্রেন পরস্পরকে পার হলে দূরত্ব = L₁ + L₂।',
      'বিপরীত দিকে: relative speed = s₁ + s₂; একই দিকে: s₁ − s₂ (দ্রুতটা ধীরটাকে ধরে)।',
      'একটি ট্রেনে বসা যাত্রীকে অন্য ট্রেন পার করলে দূরত্ব = শুধু অন্য ট্রেনের দৈর্ঘ্য, কিন্তু গতি দুই ট্রেনেরই।',
    ],
    formula: ['Opposite: t = (L₁ + L₂)/(s₁ + s₂)', 'Same direction: t = (L₁ + L₂)/(s₁ − s₂)', 'Passenger in train: L₂ = (s₁ ± s₂) × t'],
    exs: [
      { q: '150 মি ও 100 মি লম্বা দুটি ট্রেন বিপরীত দিকে 50 ও 40 কিমি/ঘণ্টা বেগে চলছে। পার হতে সময়?', steps: ['relative speed = 90 km/h = 25 m/s', 'দূরত্ব = 150 + 100 = 250 m', 'সময় = 250 ÷ 25 = 10 সেকেন্ড'] },
      { q: '45 km/h বেগের ট্রেনে বসা এক যাত্রীকে বিপরীত দিকে 63 km/h বেগের একটি মালগাড়ি 10 সেকেন্ডে পার হয়। মালগাড়ির দৈর্ঘ্য?', steps: ['relative speed = 108 km/h = 30 m/s', 'দৈর্ঘ্য = 30 × 10', '= 300 m (যাত্রীর ট্রেনের দৈর্ঘ্য লাগে না)'] },
    ],
  },
  {
    t: 'চলন্ত মানুষ, সাইকেল ও পোস্ট গোনা', lvl: 2, drill: ['man', 'poles', 'overtake'],
    points: [
      'চলন্ত মানুষ/সাইকেল আরোহীকে পার হলে দূরত্ব = ট্রেনের দৈর্ঘ্য, গতি = ট্রেন ∓ মানুষ (একই দিকে বিয়োগ, বিপরীতে যোগ)।',
      'দুজনকে আলাদা সময়ে পার করলে দৈর্ঘ্য দুই ক্ষেত্রে সমান — সেই সমীকরণ থেকে v।',
      'পোস্ট গোনা: n টি পোস্ট = (n − 1) টি ফাঁক। দূরত্ব = (n − 1) × ফাঁকের দৈর্ঘ্য।',
    ],
    formula: ['Same direction: L = (v − m) × t', 'Opposite: L = (v + m) × t', 'n posts ⇒ (n − 1) gaps'],
    exs: [
      { q: 'একটি ট্রেন একই দিকে 2 km/h ও 4 km/h বেগে হাঁটা দুজনকে 9 ও 10 সেকেন্ডে পার হয়। ট্রেনের দৈর্ঘ্য?', steps: ['(v − 2) × 9 = (v − 4) × 10 → 9v − 18 = 10v − 40', 'v = 22 km/h', 'L = 20 × 5/18 × 9 = 50 m'] },
      { q: 'পোস্টগুলো 50 m অন্তর; এক যাত্রী 1 মিনিটে প্রথম থেকে শেষ 31টি পোস্ট গোনেন। গতি?', steps: ['ফাঁক = 30 → দূরত্ব = 1500 m', 'গতি = 1500/60 = 25 m/s', '= 90 km/h'] },
    ],
  },
  {
    t: 'দুই স্টেশন থেকে ছাড়া ট্রেন: √ সূত্র', lvl: 3, drill: ['meetat', 'sqrt', 'latestart'],
    points: [
      'একসাথে রওনা দিয়ে দেখা হওয়ার পর গন্তব্যে পৌঁছাতে a ও b ঘণ্টা লাগলে: s₁ : s₂ = √b : √a।',
      'দেখা হওয়ার সময় t = √(a × b) — কারণ s₁t = s₂b এবং s₂t = s₁a, গুণ করলে t² = ab।',
      'প্রথম ট্রেনের মোট সময় = √(ab) + a।',
      'আলাদা সময়ে ছাড়লে আগে ছাড়া ট্রেন একা যতটা যায় সেটা আগে বাদ দাও, তারপর relative speed।',
    ],
    fig: FIG_MEET,
    formula: ['s₁ : s₂ = √b : √a', 'Meeting time t = √(a × b)', 'Total time of first train = √(ab) + a'],
    exs: [
      { q: 'দেখা হওয়ার পর দুই ট্রেন গন্তব্যে পৌঁছায় 9 ঘণ্টা ও 16 ঘণ্টায়। গতির অনুপাত ও মিলনের সময়?', steps: ['s₁ : s₂ = √16 : √9 = 4 : 3', 'মিলনের সময় = √(9 × 16)', '= 12 ঘণ্টা'] },
      { q: 'দেখা হওয়ার পর 4 ও 9 ঘণ্টা লাগে; প্রথম ট্রেনের গতি 60 km/h। দ্বিতীয়টির গতি?', steps: ['s₁ : s₂ = √9 : √4 = 3 : 2', '3 ভাগ = 60 → 1 ভাগ = 20', 's₂ = 40 km/h'] },
    ],
  },
  {
    t: 'উন্নত সূত্র ও PYQ প্যাটার্ন', lvl: 3, drill: ['ratio', 'twomen', 'platman', 'postcross'],
    points: [
      'দুই ট্রেন বিপরীত দিকে একজন দাঁড়ানো মানুষকে t₁, t₂ সেকেন্ডে এবং পরস্পরকে t₃ সেকেন্ডে পার হলে: s₁ : s₂ = (t₃ − t₂) : (t₁ − t₃)।',
      'সমান দৈর্ঘ্যের দুই ট্রেন খুঁটি t₁, t₂ সেকেন্ডে পার হলে পরস্পরকে: বিপরীতে 2t₁t₂/(t₁ + t₂), একই দিকে 2t₁t₂/(t₂ − t₁)।',
      'একজন একই দিকে (a) ও একজন বিপরীতে (b) হাঁটলে: (v − a)t₁ = (v + b)t₂।',
      'প্ল্যাটফর্মে চলমান মানুষ: মানুষের জন্য relative speed দিয়ে L, প্ল্যাটফর্মের জন্য পুরো গতি দিয়ে L + P।',
    ],
    formula: ['s₁ : s₂ = (t₃ − t₂) : (t₁ − t₃)', 'Equal lengths, opposite: t = 2t₁t₂/(t₁ + t₂)', 'Equal lengths, same direction: t = 2t₁t₂/(t₂ − t₁)', '(v − a)t₁ = (v + b)t₂'],
    exs: [
      { q: 'দুই ট্রেন দাঁড়ানো মানুষকে 27 ও 17 সেকেন্ডে পার হয়, পরস্পরকে 23 সেকেন্ডে (বিপরীত দিকে)। গতির অনুপাত?', steps: ['s₁ : s₂ = (23 − 17) : (27 − 23)', '= 6 : 4', '= 3 : 2'] },
      { q: 'সমান দৈর্ঘ্যের দুই ট্রেন খুঁটি 10 ও 15 সেকেন্ডে পার হয়। বিপরীত দিকে পরস্পরকে কতক্ষণে?', steps: ['ধরি দৈর্ঘ্য = LCM(10, 15) = 30 units → গতি 3 ও 2', 'relative speed = 5, দূরত্ব = 60', 'সময় = 12 সেকেন্ড (সূত্র: 2 × 10 × 15/25 = 12)'] },
    ],
  },
];

const calcs = [
  {
    id: 'cross', name: 'প্ল্যাটফর্ম / খুঁটি পার হওয়ার সময়', fields: [{ k: 'l', l: 'ট্রেনের দৈর্ঘ্য (মি)', d: 200 }, { k: 'p', l: 'প্ল্যাটফর্ম (মি, খুঁটি হলে 0)', d: 300 }, { k: 'v', l: 'গতি (km/h)', d: 72 }],
    run: ({ l, p, v }) => {
      if (l <= 0 || p < 0 || v <= 0) return null;
      const u = ms(v), t = (l + p) / u;
      return { ans: `${f(t)} সেকেন্ড`, steps: [`গতি = ${f(v)} × 5/18 = ${f(u)} m/s`, `দূরত্ব = ${f(l)} + ${f(p)} = ${f(l + p)} m`, `সময় = ${f(l + p)} ÷ ${f(u)} = ${f(t)} সেকেন্ড`] };
    },
  },
  {
    id: 'two', name: 'দুই ট্রেন পরস্পরকে পার হওয়া', fields: [{ k: 'a', l: 'প্রথম ট্রেন (মি)', d: 150 }, { k: 'b', l: 'দ্বিতীয় ট্রেন (মি)', d: 100 }, { k: 'x', l: 'প্রথমের গতি (km/h)', d: 50 }, { k: 'y', l: 'দ্বিতীয়ের গতি (km/h)', d: 40 }, { k: 'o', l: 'বিপরীত দিক = 1, একই দিক = 0', d: 1 }],
    run: ({ a, b, x, y, o }) => {
      const rel = o ? x + y : Math.abs(x - y);
      if (a <= 0 || b <= 0 || rel <= 0) return null;
      const t = (a + b) / ms(rel);
      return { ans: `${f(t)} সেকেন্ড`, steps: [`relative speed = ${f(x)} ${o ? '+' : '−'} ${f(y)} = ${f(rel)} km/h = ${f(ms(rel))} m/s`, `দূরত্ব = ${f(a)} + ${f(b)} = ${f(a + b)} m`, `সময় = ${f(a + b)} ÷ ${f(ms(rel))} = ${f(t)} সেকেন্ড`] };
    },
  },
  {
    id: 'polplat', name: 'খুঁটি ও প্ল্যাটফর্মের সময় থেকে দৈর্ঘ্য ও গতি', fields: [{ k: 't1', l: 'খুঁটি পার হওয়ার সময় (সে)', d: 15 }, { k: 'p', l: 'প্ল্যাটফর্ম (মি)', d: 100 }, { k: 't2', l: 'প্ল্যাটফর্ম পার হওয়ার সময় (সে)', d: 25 }],
    run: ({ t1, p, t2 }) => {
      if (t1 <= 0 || p <= 0 || t2 <= t1) return null;
      const u = p / (t2 - t1);
      return { ans: `L = ${f(u * t1)} m, গতি = ${f(u * 3.6)} km/h`, steps: [`গতি = ${f(p)} ÷ (${f(t2)} − ${f(t1)}) = ${f(u)} m/s`, `= ${f(u)} × 18/5 = ${f(u * 3.6)} km/h`, `L = ${f(u)} × ${f(t1)} = ${f(u * t1)} m`] };
    },
  },
  {
    id: 'sqrt', name: 'দেখা হওয়ার পর a, b ঘণ্টা: অনুপাত ও মিলনের সময়', fields: [{ k: 'a', l: 'প্রথম ট্রেনের পরের সময় a (ঘণ্টা)', d: 9 }, { k: 'b', l: 'দ্বিতীয় ট্রেনের পরের সময় b (ঘণ্টা)', d: 16 }],
    run: ({ a, b }) => {
      if (a <= 0 || b <= 0) return null;
      const t = Math.sqrt(a * b);
      return { ans: `s₁ : s₂ = ${f(Math.sqrt(b))} : ${f(Math.sqrt(a))}, মিলন ${f(t)} ঘণ্টা পরে`, steps: [`s₁ : s₂ = √b : √a = √${f(b)} : √${f(a)} = ${f(Math.sqrt(b))} : ${f(Math.sqrt(a))}`, `মিলনের সময় = √(${f(a)} × ${f(b)}) = √${f(a * b)} = ${f(t)} ঘণ্টা`, `প্রথম ট্রেনের মোট সময় = ${f(t)} + ${f(a)} = ${f(t + a)} ঘণ্টা`] };
    },
  },
];

const notes = {
  concept: [
    'ট্রেনের অঙ্ক = সময়-গতি-দূরত্বের অঙ্ক, শুধু ট্রেনের নিজের দৈর্ঘ্যটা দূরত্বে যোগ হয়।',
    '"পার হওয়া" মানে সামনের মাথা ঢোকা থেকে পেছনের মাথা বেরোনো পর্যন্ত — তাই ট্রেনকে নিজের দৈর্ঘ্য + বস্তুর দৈর্ঘ্য যেতে হয়।',
    'খুঁটি, দাঁড়ানো মানুষ, গাছ, সিগন্যাল পোস্ট, যাত্রী: দৈর্ঘ্য শূন্য। প্ল্যাটফর্ম, সেতু, সুড়ঙ্গ, অন্য ট্রেন: দৈর্ঘ্য যোগ হয়।',
    'মূল mental model: Time = (মোট দৈর্ঘ্য যা পার করতে হবে) ÷ (relative speed)।',
    'Relative speed: বস্তু স্থির হলে ট্রেনের গতি; বিপরীত দিকে চললে যোগ; একই দিকে চললে বিয়োগ।',
    'দৈর্ঘ্য মিটারে, সময় সেকেন্ডে — তাই গতি km/h থেকে × 5/18 করে m/s করো। 18-এর গুণিতক km/h হলে m/s পূর্ণসংখ্যা।',
    'দুই পরিস্থিতিতে একই ট্রেন: দৈর্ঘ্য বা গতি একই থাকে — সেটা সমান ধরে সমীকরণ বানাও।',
    'দুই স্টেশন থেকে ছাড়া ট্রেন = সাধারণ মিলনের অঙ্ক (দৈর্ঘ্য উপেক্ষা)।',
    'n টি পোস্ট/বগি গোনা: n টি পোস্টে (n − 1) টি ফাঁক।',
  ],
  patterns: [
    { name: 'খুঁটি / দাঁড়ানো মানুষ পার', identify: 'দেখলেই বুঝবে: "crosses a pole / a standing man / a tree / signal post"।', method: ['দূরত্ব = ট্রেনের দৈর্ঘ্য', 'গতি m/s-এ', 'সময় = L ÷ গতি'], ex: { q: '240 m লম্বা ট্রেন 72 km/h বেগে একটি খুঁটি কত সেকেন্ডে পার হবে?', steps: ['72 × 5/18 = 20 m/s', 'সময় = 240 ÷ 20', '= 12 সেকেন্ড'] }, types: ['pole'] },
    { name: 'প্ল্যাটফর্ম / সেতু / সুড়ঙ্গ পার', identify: 'দেখলেই বুঝবে: "crosses a platform / bridge / tunnel of length P"।', method: ['দূরত্ব = L + P', 'সময় = (L + P) ÷ গতি'], ex: { q: '180 m ট্রেন 72 km/h বেগে 320 m সেতু কতক্ষণে পার হবে?', steps: ['দূরত্ব = 500 m', 'গতি = 20 m/s', 'সময় = 25 সেকেন্ড'] }, types: ['plat'] },
    { name: 'প্ল্যাটফর্ম থেকে গতি', identify: 'দেখলেই বুঝবে: L, P ও সময় দেওয়া, গতি চাওয়া।', method: ['গতি = (L + P) ÷ সময় (m/s)', '× 18/5 = km/h'], ex: { q: '300 m মালগাড়ি 900 m সুড়ঙ্গ 60 সেকেন্ডে পার হয়। গতি?', steps: ['গতি = 1200 ÷ 60 = 20 m/s', '= 20 × 18/5', '= 72 km/h'] }, types: ['platspeed'] },
    { name: 'সেতু / প্ল্যাটফর্মের দৈর্ঘ্য', identify: 'দেখলেই বুঝবে: L, গতি, সময় দেওয়া — প্ল্যাটফর্ম চাওয়া।', method: ['মোট দূরত্ব = গতি × সময়', 'P = মোট − L'], ex: { q: '160 m ট্রেন 90 km/h বেগে একটি সেতু 20 সেকেন্ডে পার হয়। সেতু?', steps: ['গতি = 25 m/s → মোট = 500 m', 'P = 500 − 160', '= 340 m'] }, types: ['bridge'] },
    { name: 'বগি ও ইঞ্জিন থেকে দৈর্ঘ্য', identify: 'দেখলেই বুঝবে: "n coaches of c m each and an engine of e m"।', method: ['L = n × c + e', 'তারপর সাধারণ প্ল্যাটফর্ম/খুঁটির হিসাব'], trap: 'ইঞ্জিন বাদ দেওয়া।', ex: { q: '15 m-এর 20টি বগি ও 20 m ইঞ্জিন; 72 km/h বেগে 280 m প্ল্যাটফর্ম পার হতে সময়?', steps: ['L = 300 + 20 = 320 m', 'দূরত্ব = 600 m, গতি 20 m/s', 'সময় = 30 সেকেন্ড'] }, types: ['bogie'] },
    { name: 'প্ল্যাটফর্ম ট্রেনের k গুণ', identify: 'দেখলেই বুঝবে: "platform equal to / twice / half its own length"।', method: ['প্ল্যাটফর্ম পার = (1 + k)L', 'খুঁটির সময় = প্ল্যাটফর্মের সময় ÷ (1 + k)', 'L = গতি × সময় ÷ (1 + k)'], ex: { q: 'ট্রেনের সমান দৈর্ঘ্যের প্ল্যাটফর্ম 30 সেকেন্ডে পার হয়। খুঁটি পার হতে কত?', steps: ['প্ল্যাটফর্ম পার = 2L, খুঁটি = L', 'সময় = 30 ÷ 2', '= 15 সেকেন্ড'] }, types: ['bogie'] },
    { name: 'খুঁটি ও প্ল্যাটফর্ম দুটোই', identify: 'দেখলেই বুঝবে: "crosses a pole in t₁ s and a platform of P m in t₂ s"।', method: ['গতি = P ÷ (t₂ − t₁)', 'L = গতি × t₁'], ex: { q: 'খুঁটি 12 সে, 180 m প্ল্যাটফর্ম 24 সে। ট্রেনের দৈর্ঘ্য?', steps: ['গতি = 180 ÷ 12 = 15 m/s', 'L = 15 × 12', '= 180 m'] }, types: ['polplat'] },
    { name: 'দুটি প্ল্যাটফর্ম', identify: 'দেখলেই বুঝবে: "crosses P₁ m platform in t₁ s and P₂ m platform in t₂ s"।', method: ['গতি = (P₂ − P₁)/(t₂ − t₁)', 'L = গতি × t₁ − P₁'], ex: { q: '150 m প্ল্যাটফর্ম 20 সে, 270 m প্ল্যাটফর্ম 26 সে। L ও গতি?', steps: ['গতি = 120 ÷ 6 = 20 m/s (72 km/h)', '20 সে-তে 400 m = L + 150', 'L = 250 m'] }, types: ['twoplat'] },
    { name: 'দুই ট্রেন বিপরীত দিকে', identify: 'দেখলেই বুঝবে: "running in opposite directions … cross each other"।', method: ['relative = s₁ + s₂', 'দূরত্ব = L₁ + L₂'], ex: { q: '200 m ও 150 m ট্রেন বিপরীত দিকে 50 ও 40 km/h। পার হতে সময়?', steps: ['relative = 90 km/h = 25 m/s', 'দূরত্ব = 350 m', 'সময় = 14 সেকেন্ড'] }, types: ['opp'] },
    { name: 'দুই ট্রেন একই দিকে', identify: 'দেখলেই বুঝবে: "overtakes another train running in the same direction"।', method: ['relative = s₁ − s₂', 'দূরত্ব তবুও L₁ + L₂'], ex: { q: '200 m (72 km/h) ট্রেন 160 m (54 km/h) ট্রেনকে অতিক্রম করতে সময়?', steps: ['relative = 18 km/h = 5 m/s', 'দূরত্ব = 360 m', 'সময় = 72 সেকেন্ড'] }, types: ['same'] },
    { name: 'সমান দৈর্ঘ্যের দুই ট্রেন', identify: 'দেখলেই বুঝবে: "two trains of equal length … cross each other in t s; find length"।', method: ['relative speed × t = 2L', 'L = অর্ধেক'], ex: { q: 'সমান দৈর্ঘ্যের দুই ট্রেন বিপরীত দিকে 60 ও 48 km/h, 10 সেকেন্ডে পার। প্রতিটির দৈর্ঘ্য?', steps: ['relative = 108 km/h = 30 m/s', '2L = 300', 'L = 150 m'] }, types: ['crossmeet'] },
    { name: 'চলন্ত মানুষকে পার', identify: 'দেখলেই বুঝবে: "passes a man walking at m km/h in the same/opposite direction"।', method: ['relative = v ∓ m (একই দিকে বিয়োগ)', 'L = relative × t'], ex: { q: '63 km/h ট্রেন একই দিকে 9 km/h বেগে হাঁটা মানুষকে 18 সে-তে পার। L?', steps: ['relative = 54 km/h = 15 m/s', 'L = 15 × 18', '= 270 m'] }, types: ['man'] },
    { name: 'ট্রেনে বসা যাত্রী অন্য ট্রেন দেখে', identify: 'দেখলেই বুঝবে: "a passenger sitting in a train notices another train passes him in t s"।', method: ['যাত্রী একটা বিন্দু', 'relative = দুই ট্রেনের গতি (যোগ বা বিয়োগ)', 'অন্য ট্রেনের দৈর্ঘ্য = relative × t'], trap: 'যাত্রীর ট্রেনের দৈর্ঘ্য যোগ করা।', ex: { q: '54 km/h ট্রেনের যাত্রীকে বিপরীত দিকের 72 km/h ট্রেন 8 সে-তে পার। সেটার দৈর্ঘ্য?', steps: ['relative = 126 km/h = 35 m/s', 'দৈর্ঘ্য = 35 × 8', '= 280 m'] }, types: ['insidetrain'] },
    { name: 'টেলিগ্রাফ পোস্ট গোনা', identify: 'দেখলেই বুঝবে: "posts are 50 m apart; counts 21 posts in 40 s"।', method: ['n পোস্ট → (n − 1) ফাঁক', 'দূরত্ব = ফাঁক × ব্যবধান', 'গতি = দূরত্ব ÷ সময়'], ex: { q: '50 m অন্তর পোস্ট; 40 সেকেন্ডে 21টি পোস্ট গোনা হলো। গতি?', steps: ['20 ফাঁক = 1000 m', 'গতি = 25 m/s', '= 90 km/h'] }, types: ['poles'] },
    { name: 'দুজন পথিককে একই দিকে অতিক্রম', identify: 'দেখলেই বুঝবে: "overtakes two persons walking at a and b km/h in t₁ and t₂ s"।', method: ['দৈর্ঘ্য সমান: (v − a)t₁ = (v − b)t₂', 'v বের করে L'], ex: { q: '4 km/h ও 6 km/h বেগে হাঁটা দুজনকে 9 ও 10 সেকেন্ডে অতিক্রম। গতি ও দৈর্ঘ্য?', steps: ['9(v − 4) = 10(v − 6) → v = 24 km/h', 'L = 20 × 5/18 × 9', '= 50 m'] }, types: ['overtake'] },
    { name: 'একজন একই দিকে, একজন বিপরীতে', identify: 'দেখলেই বুঝবে: "passes a man going in the same direction in t₁ s and another coming from the opposite direction in t₂ s"।', method: ['(v − a)t₁ = (v + b)t₂', 'v বের করে L'], ex: { q: 'একই দিকে 3 km/h মানুষকে 10 সে, বিপরীতে 6 km/h মানুষকে 8 সে। ট্রেনের দৈর্ঘ্য?', steps: ['10(v − 3) = 8(v + 6) → v = 39 km/h', 'L = 36 × 5/18 × 10', '= 100 m'] }, types: ['twomen'] },
    { name: 'প্ল্যাটফর্মে চলমান মানুষ ও প্ল্যাটফর্ম', identify: 'দেখলেই বুঝবে: "passes a man running on the platform in t₁ s and the platform in t₂ s"।', method: ['মানুষের জন্য relative speed → L', 'প্ল্যাটফর্মের জন্য পুরো গতি → L + P', 'P = মোট − L'], ex: { q: '72 km/h ট্রেন প্ল্যাটফর্মে একই দিকে 18 km/h দৌড়ানো মানুষকে 12 সে-তে, পুরো প্ল্যাটফর্ম 30 সে-তে পার। প্ল্যাটফর্ম?', steps: ['relative = 54 km/h = 15 m/s → L = 180 m', 'প্ল্যাটফর্ম পার = 20 × 30 = 600 m', 'P = 600 − 180 = 420 m'] }, types: ['platman'] },
    { name: 'সমান দৈর্ঘ্য, খুঁটির সময় থেকে পরস্পর পার', identify: 'দেখলেই বুঝবে: "two trains of equal length cross a post in t₁ and t₂ s; cross each other in?"।', method: ['বিপরীতে: 2t₁t₂/(t₁ + t₂)', 'একই দিকে: 2t₁t₂/(t₂ − t₁)', 'অথবা L = LCM ধরে'], ex: { q: 'সমান দৈর্ঘ্যের দুই ট্রেন খুঁটি 12 ও 24 সে-তে পার। বিপরীতে ও একই দিকে পরস্পরকে?', steps: ['বিপরীতে = 2 × 12 × 24/36 = 16 সে', 'একই দিকে = 2 × 12 × 24/12', '= 48 সে'] }, types: ['postcross'] },
    { name: 'তিন সময় থেকে গতির অনুপাত', identify: 'দেখলেই বুঝবে: "cross a man on platform in t₁ and t₂ s, and each other in t₃ s"।', method: ['s₁ : s₂ = (t₃ − t₂) : (t₁ − t₃)'], ex: { q: 'মানুষকে 30 ও 20 সে-তে, পরস্পরকে 24 সে-তে পার (বিপরীত দিকে)। গতির অনুপাত?', steps: ['(24 − 20) : (30 − 24)', '= 4 : 6', '= 2 : 3'] }, types: ['ratio'] },
    { name: 'দুই স্টেশন থেকে আলাদা সময়ে ছাড়া', identify: 'দেখলেই বুঝবে: "leaves A at 7 am …; another leaves B at 8 am …; when do they meet"।', method: ['আগে ছাড়া ট্রেনের একা চলা পথ বাদ', 'বাকি ÷ (s₁ + s₂)', 'দ্বিতীয় ট্রেনের ছাড়ার সময়ে যোগ'], ex: { q: 'A–B 260 km; 7টায় A থেকে 60 km/h, 8টায় B থেকে 40 km/h। কখন দেখা?', steps: ['8টার মধ্যে প্রথমটি যায় 60 km; বাকি 200', '200 ÷ 100 = 2 ঘণ্টা', 'দেখা 10:00 am'] }, types: ['meetat'] },
    { name: 'দেখার পর a ও b ঘণ্টা (√ সূত্র)', identify: 'দেখলেই বুঝবে: "after meeting they reach their destinations in a and b hours"।', method: ['s₁ : s₂ = √b : √a', 'মিলনের সময় = √(ab)', 'প্রথমটির মোট সময় = √(ab) + a'], ex: { q: 'দেখার পর 16 ও 9 ঘণ্টা লাগে। গতির অনুপাত ও মিলনের সময়?', steps: ['s₁ : s₂ = √9 : √16 = 3 : 4', 'মিলন = √144', '= 12 ঘণ্টা'] }, types: ['sqrt'] },
    { name: 'একই স্টেশন থেকে পরে ছাড়া ট্রেন ধরে', identify: 'দেখলেই বুঝবে: "goods train leaves at 6 am; express leaves the same station at 8 am in the same direction"।', method: ['প্রথমটির এগিয়ে থাকা = s₁ × ব্যবধান', 'ধরতে সময় = সেটা ÷ (s₂ − s₁)', 'দূরত্ব = s₂ × ধরতে সময়'], ex: { q: 'মালগাড়ি 6টায় 40 km/h, এক্সপ্রেস 8টায় 60 km/h একই দিকে। কখন ও কোথায় ধরবে?', steps: ['এগিয়ে = 80 km; relative = 20 km/h', 'সময় = 4 ঘণ্টা → 12:00 pm', 'দূরত্ব = 60 × 4 = 240 km'] }, types: ['latestart'] },
    { name: 'থামার সময় (stoppage)', identify: 'দেখলেই বুঝবে: "excluding stoppages 90 km/h, including stoppages 75 km/h"।', method: ['থামার মিনিট/ঘণ্টা = (পার্থক্য ÷ থামা-ছাড়া গতি) × 60'], ex: { q: 'থামা ছাড়া 90, থামা সহ 75 km/h। ঘণ্টায় কত মিনিট থামে?', steps: ['পার্থক্য = 15 km', '15/90 × 60', '= 10 মিনিট'] } },
  ],
  mistakes: [
    'প্ল্যাটফর্ম পার করতে শুধু প্ল্যাটফর্ম বা শুধু ট্রেনের দৈর্ঘ্য ধরা।',
    'km/h-কে m/s না করে মিটার/সেকেন্ডের সাথে মেশানো।',
    'উত্তর km/h-এ চাইলে m/s-এ দিয়ে দেওয়া।',
    'একই দিকে চললে দৈর্ঘ্যও বিয়োগ করা — দৈর্ঘ্য সবসময় যোগ।',
    'চলন্ত মানুষের গতি উপেক্ষা করা।',
    'ট্রেনে বসা যাত্রীর ট্রেনের দৈর্ঘ্য যোগ করা।',
    'n টি পোস্টকে n টি ফাঁক ধরা।',
    'বগির হিসাবে ইঞ্জিন বাদ দেওয়া।',
    '√ সূত্রে বর্গমূল না নিয়ে a : b সরাসরি বসানো।',
  ],
  revise: [
    'Time = (L₁ + L₂) / Relative speed',
    'Pole/man: distance = L; platform: L + P',
    'km/h × 5/18 = m/s; 18 km/h = 5 m/s, 36 = 10, 54 = 15, 72 = 20, 90 = 25',
    'Opposite: s₁ + s₂; same direction: s₁ − s₂',
    'Pole t₁, platform P in t₂: speed = P/(t₂ − t₁)',
    'Two platforms: speed = (P₂ − P₁)/(t₂ − t₁)',
    'Equal trains: 2L = relative speed × t',
    'Equal lengths via post: 2t₁t₂/(t₁ + t₂) opposite, 2t₁t₂/(t₂ − t₁) same',
    'Speed ratio: (t₃ − t₂) : (t₁ − t₃)',
    'After meeting a, b: s₁ : s₂ = √b : √a, meet at √(ab)',
    '(v − a)t₁ = (v ∓ b)t₂ for two walkers',
    'n posts ⇒ (n − 1) gaps',
    'Stoppage/hr = (S₁ − S₂)/S₁ × 60',
  ],
};

export default { id: 'trains', icon: '🚆', en: 'Problems on Trains', bn: 'ট্রেনের অঙ্ক', color: '#475569', types, lessons, calcs, notes };
