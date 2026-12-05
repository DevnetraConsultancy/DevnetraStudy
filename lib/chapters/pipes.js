import { ri, pick, gcd, fmt as f, mk as mk0, mkS } from '../util.js';

// integer answers get integer distractors (a stray decimal would give the answer away)
const mk = (o) => mk0({ ...o, wrong: Number.isInteger(o.ans) ? (o.wrong || []).map(Math.round) : o.wrong });

const lcm = (a, b) => (a / gcd(a, b)) * b;
const lcmA = (...a) => a.reduce(lcm, 1);
const fr = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
// k distinct integer rates (units/hour); tank capacity L is a multiple of every value in need(e)
function team(k, need, MAX = 120, ok = () => true) {
  for (;;) {
    const e = Array.from({ length: k }, () => ri(1, 8));
    if (new Set(e).size < k || !ok(e)) continue;
    const base = lcmA(...need(e));
    if (base > MAX) continue;
    return { e, L: base * ri(1, Math.floor(MAX / base)) };
  }
}
const U = () => pick([['hours', 'ঘণ্টায়', 'ঘণ্টা', ' hrs'], ['minutes', 'মিনিটে', 'মিনিট', ' min']]);
// full "বুঝিয়ে সমাধান" block: given, goal, rule, numbered steps, answer, check, trap (+ optional shortcut)
const XP = ({ g, find, rule, s, ans, chk, trap, fast }) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${g}`,
  `🎯 আমাদের বের করতে হবে: ${find}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${rule}`,
  ...s.filter(Boolean).map((x, i) => `✏️ ধাপ ${i + 1}: ${x}`),
  `✅ উত্তর: ${ans}`,
  `🔍 মিলিয়ে দেখি: ${chk}`,
  `⚠️ সাধারণ ভুল: ${trap}`,
  ...(fast ? [`⚡ দ্রুত উপায়: ${fast}`] : []),
];
const CAPWHY = 'ভগ্নাংশ এড়াতে ট্যাঙ্কের ধারণক্ষমতাকে এমন একটা সংখ্যা (একক) ধরি যেটা সব সময় দিয়ে ভাগ যায় (LCM) — তাহলে প্রতিটা নলের হার পূর্ণসংখ্যা হয়। ট্যাঙ্ক যে মাপেরই হোক, সময় একই থাকে, তাই এভাবে ধরা চলে।';
// "capacity" line: say LCM only when it really is the LCM
const CW = (L, ...d) => (lcmA(...d) === L ? `LCM(${d.join(', ')}) = ${L}` : `${L} (${d.join(', ')} সবকটা দিয়েই ভাগ যায়)`);

const types = [
  {
    id: 'two', lvl: 1, bn: 'দুই নল একসাথে ভরে',
    gen() {
      const { e: [a, b], L } = team(2, (e) => [e[0], e[1], e[0] + e[1]]), X = L / a, Y = L / b, T = L / (a + b), W = lcm(X, Y), ea = W / X, eb = W / Y, [ue, ub, un, uu] = U();
      return mk({
        en: Math.random() < 0.5 ? `Pipe A can fill a tank in ${X} ${ue} and pipe B can fill it in ${Y} ${ue}. If both pipes are opened together, how long will it take to fill the tank?` : `Two inlet pipes fill a cistern separately in ${X} ${ue} and ${Y} ${ue}. How long will they take to fill it when opened together?`,
        bn: `নল A একটি ট্যাঙ্ক ${X} ${ub} এবং নল B ${Y} ${ub} ভরতে পারে। দুটো নল একসাথে খুললে ট্যাঙ্ক ভরতে কত সময় লাগবে?`,
        ans: T, unit: uu, wrong: [(X + Y) / 2, X + Y, Math.abs(X - Y)],
        steps: [`ট্যাঙ্কের ধারণক্ষমতা = LCM(${X}, ${Y}) = ${W} একক`, `A = ${W}/${X} = ${ea}, B = ${W}/${Y} = ${eb} একক/${un}`, `একসাথে = ${ea + eb} একক/${un}`, `সময় = ${W} ÷ ${ea + eb} = ${T} ${un}`],
        trick: `শর্টকাট: XY/(X + Y) = ${X * Y}/${X + Y} = ${T}।`,
        explain: XP({
          g: `নল A একা খালি ট্যাঙ্ক ${X} ${ub} ভরে, নল B একা ${Y} ${ub} ভরে। দুটোই জল ঢোকায় (inlet)।`,
          find: 'দুটো একসাথে খুললে ট্যাঙ্ক ভরতে কত সময়।',
          rule: `নল-চৌবাচ্চা আসলে কাজের অঙ্ক: ট্যাঙ্ক ভরা = কাজ, ধারণক্ষমতা = মোট কাজ। একসাথে খুললে সময় যোগ হয় না, প্রতি ${ub} ঢোকা জল (হার) যোগ হয়। ${CAPWHY} Time = Capacity ÷ (মিলিত হার)।`,
          s: [`ধারণক্ষমতা = LCM(${X}, ${Y}) = ${W} একক।`, `A-র হার = ${W} ÷ ${X} = ${ea} একক/${un}; B-র হার = ${W} ÷ ${Y} = ${eb} একক/${un}।`, `একসাথে হার = ${ea} + ${eb} = ${ea + eb} একক/${un}।`, `সময় = ${W} ÷ ${ea + eb} = ${T} ${un}।`],
          ans: `${f(T)}${uu}`,
          chk: `${T} ${ub} A ঢালে ${T} × ${ea} = ${T * ea}, B ঢালে ${T} × ${eb} = ${T * eb}; মোট ${T * (ea + eb)} = ${W} ✓। উত্তর দ্রুত নলের ${Math.min(X, Y)}-এর চেয়েও কম ✓`,
          trap: `সময় দুটো যোগ (${X + Y}) বা গড় (${f((X + Y) / 2)}) করা — দুটো নল মিলে তাড়াতাড়ি ভরায়, তাই উত্তর দুটোর চেয়েই কম হবে।`,
          fast: `XY/(X + Y) = ${X} × ${Y}/(${X} + ${Y}) = ${X * Y}/${X + Y} = ${T}।`,
        }),
      });
    },
  },
  {
    id: 'fillempty', lvl: 1, bn: 'একটি ভরে, একটি খালি করে',
    gen() {
      const { e: [a, b], L } = team(2, (e) => [e[0], e[1], e[0] - e[1]], 72, (e) => e[0] > e[1]), X = L / a, Y = L / b, T = L / (a - b), W = lcm(X, Y), ea = W / X, eb = W / Y;
      return mk({
        en: Math.random() < 0.5 ? `A pipe can fill a cistern in ${X} hours and another pipe can empty the full cistern in ${Y} hours. If both pipes are opened together, in how many hours will the empty cistern be filled?` : `An inlet fills a tank in ${X} hours while an outlet empties the full tank in ${Y} hours. Starting empty, with both open, when will the tank be full?`,
        bn: `একটি নল একটি চৌবাচ্চা ${X} ঘণ্টায় ভরে এবং আরেকটি নল ভর্তি চৌবাচ্চা ${Y} ঘণ্টায় খালি করে। দুটো একসাথে খুললে খালি চৌবাচ্চা কত ঘণ্টায় ভরবে?`,
        ans: T, unit: ' hrs', wrong: [(X * Y) / (X + Y), Y - X, X + Y],
        steps: [`ধারণক্ষমতা = LCM(${X}, ${Y}) = ${W} একক`, `ভরার নল +${ea}, খালির নল −${eb} একক/ঘণ্টা`, `নিট = ${ea} − ${eb} = ${ea - eb} একক/ঘণ্টা`, `সময় = ${W} ÷ ${ea - eb} = ${T} ঘণ্টা`],
        trick: `খালি করার নল ঋণাত্মক কাজ করে। শর্টকাট: XY/(Y − X) = ${X * Y}/${Y - X} = ${T}।`,
        explain: XP({
          g: `প্রবেশ নল খালি ট্যাঙ্ক ${X} ঘণ্টায় ভরে; নির্গম নল ভর্তি ট্যাঙ্ক ${Y} ঘণ্টায় খালি করে। ট্যাঙ্ক খালি অবস্থা থেকে দুটোই খোলা।`,
          find: 'ট্যাঙ্ক পুরো ভরতে কত ঘণ্টা।',
          rule: `প্রবেশ নল জল ঢোকায় (+), নির্গম নল জল বের করে (−)। প্রতি ঘণ্টায় নিট জমা = ভরার হার − খালির হার। ${CAPWHY} Time = Capacity ÷ নিট হার।`,
          s: [`ধারণক্ষমতা = LCM(${X}, ${Y}) = ${W} একক।`, `ভরার হার = ${W} ÷ ${X} = +${ea}; খালির হার = ${W} ÷ ${Y} = −${eb} একক/ঘণ্টা।`, `নিট হার = ${ea} − ${eb} = ${ea - eb} একক/ঘণ্টা (ধনাত্মক, তাই ট্যাঙ্ক ভরবে)।`, `সময় = ${W} ÷ ${ea - eb} = ${T} ঘণ্টা।`],
          ans: `${f(T)} hrs`,
          chk: `${T} ঘণ্টায় ঢোকে ${T * ea}, বেরোয় ${T * eb}; নিট ${T * ea - T * eb} = ${W} ✓`,
          trap: `দুটো ভরার নলের মতো XY/(X + Y) = ${f((X * Y) / (X + Y))} বসানো — নির্গম নল জল কমায়, তাই হার বিয়োগ হবে।`,
          fast: `XY/(Y − X) = ${X * Y}/${Y - X} = ${T} ঘণ্টা।`,
        }),
      });
    },
  },
  {
    id: 'part', lvl: 1, bn: 't সময়ে কত অংশ ভরল',
    gen() {
      let X, Y, t;
      do { X = ri(4, 30); Y = ri(4, 30); t = ri(1, 8); } while (X === Y || t * (X + Y) >= X * Y);
      const n = t * (X + Y), d = X * Y, empty = Math.random() < 0.4, ans = empty ? fr(d - n, d) : fr(n, d), other = empty ? fr(n, d) : fr(d - n, d);
      return mkS({
        en: `Pipes A and B can fill a tank in ${X} hours and ${Y} hours respectively. If both are opened together for ${t} hour${t > 1 ? 's' : ''}, what part of the tank will ${empty ? 'remain empty' : 'be filled'}?`,
        bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ঘণ্টা ও ${Y} ঘণ্টায় ভরে। দুটো একসাথে ${t} ঘণ্টা খোলা রাখলে ট্যাঙ্কের কত অংশ ${empty ? 'খালি থাকবে' : 'ভরবে'}?`,
        ans, wrong: [other, fr(t, X + Y), fr(2 * t, X + Y), fr(t * Math.abs(Y - X), d), fr(t, Math.max(X, Y))],
        steps: [`1 ঘণ্টায় ভরে 1/${X} + 1/${Y} = ${fr(X + Y, d)} অংশ`, `${t} ঘণ্টায় ভরে ${t} × ${fr(X + Y, d)} = ${fr(n, d)} অংশ`, empty ? `খালি থাকে 1 − ${fr(n, d)} = ${ans}` : `ভরা অংশ = ${ans}`],
        trick: 'প্রশ্নে "ভরবে" না "খালি থাকবে" — শেষ লাইনে 1 থেকে বিয়োগ করতে হবে কিনা দেখো।',
        explain: XP({
          g: `নল A একা ${X} ঘণ্টায়, নল B একা ${Y} ঘণ্টায় ট্যাঙ্ক ভরে। দুটো একসাথে ${t} ঘণ্টা খোলা ছিল।`,
          find: `ট্যাঙ্কের কত অংশ ${empty ? 'খালি থাকবে' : 'ভরবে'}।`,
          rule: `পুরো ট্যাঙ্ক = 1। X ঘণ্টায় ভরলে 1 ঘণ্টায় ভরে 1/X অংশ। একসাথে 1 ঘণ্টায় = 1/${X} + 1/${Y}। t ঘণ্টায় = t × (এক ঘণ্টার অংশ)।${empty ? ' খালি অংশ = 1 − ভরা অংশ।' : ''}`,
          s: [`1 ঘণ্টায় = 1/${X} + 1/${Y} = (${Y} + ${X})/(${X} × ${Y}) = ${X + Y}/${d}${fr(X + Y, d) === `${X + Y}/${d}` ? '' : ` = ${fr(X + Y, d)}`} অংশ।`, `${t} ঘণ্টায় = ${t} × ${X + Y}/${d} = ${n}/${d}${fr(n, d) === `${n}/${d}` ? '' : ` = ${fr(n, d)}`} অংশ ভরে।`, empty ? `খালি অংশ = 1 − ${fr(n, d)} = ${ans}।` : `তাই ভরা অংশ = ${ans}।`],
          ans,
          chk: `ভরা ${fr(n, d)} + খালি ${fr(d - n, d)} = 1 ✓`,
          trap: empty ? `ভরা অংশ ${fr(n, d)}-কেই উত্তর লেখা — প্রশ্ন খালি অংশ চায়।` : `খালি অংশ ${fr(d - n, d)} লেখা, বা সময় যোগ করে ${t}/${X + Y} লেখা — হার যোগ হয়, সময় নয়।`,
        }),
      });
    },
  },
  {
    id: 'faster', lvl: 1, bn: 'একটি নল k গুণ দ্রুত',
    gen() {
      const k = pick([2, 3, 4]), T = k * ri(2, 25), W = T * (k + 1), slow = Math.random() < 0.6, ans = slow ? W : W / k;
      return mk({
        en: `${Math.random() < 0.5 ? `One pipe can fill a tank ${k === 2 ? 'twice' : k === 3 ? 'three times' : 'four times'} as fast as another` : `Pipe P fills a tank ${k === 2 ? 'twice' : k === 3 ? 'three times' : 'four times'} as quickly as pipe Q`}. Together they fill the tank in ${T} minutes. How long will the ${slow ? 'slower' : 'faster'} pipe alone take to fill it?`,
        bn: `একটি নল আরেকটির চেয়ে ${k} গুণ দ্রুত ট্যাঙ্ক ভরে। দুটো একসাথে ${T} মিনিটে ট্যাঙ্ক ভরে। ${slow ? 'ধীর' : 'দ্রুত'} নলটি একা কত মিনিটে ভরবে?`,
        ans, unit: ' min', wrong: slow ? [T * k, W / k, T * (k - 1)] : [T * k, W, T / k],
        steps: [`দ্রুত : ধীর = ${k} : 1 একক/মিনিট`, `ধারণক্ষমতা = (${k} + 1) × ${T} = ${W} একক`, `${slow ? 'ধীর' : 'দ্রুত'} নল একা = ${W} ÷ ${slow ? 1 : k} = ${ans} মিনিট`],
        trick: 'দ্রুততাকেই প্রতি মিনিটের ভরার একক ধরো; মোট একক × সময় = ধারণক্ষমতা।',
        explain: XP({
          g: `একটা নল অন্যটার চেয়ে ${k} গুণ দ্রুত ভরে (প্রতি মিনিটে ${k} গুণ জল)। দুটো একসাথে ${T} মিনিটে ট্যাঙ্ক ভরে।`,
          find: `${slow ? 'ধীর' : 'দ্রুত'} নলটি একা কত মিনিটে ভরবে।`,
          rule: 'দ্রুততা মানেই প্রতি মিনিটের হার, তাই অনুপাতটাকেই হার ধরা যায়। Capacity = Rate × Time দিয়ে আগে ধারণক্ষমতা, তারপর Time = Capacity ÷ নিজের হার।',
          s: [`ধীর নলের হার 1 একক/মিনিট ধরি; দ্রুত নলের ${k} একক/মিনিট।`, `একসাথে হার = ${k} + 1 = ${k + 1} একক/মিনিট।`, `ধারণক্ষমতা = ${k + 1} × ${T} = ${W} একক।`, `${slow ? 'ধীর' : 'দ্রুত'} নল একা = ${W} ÷ ${slow ? 1 : k} = ${ans} মিনিট।`],
          ans: `${f(ans)} min`,
          chk: `দ্রুত ${W / k} মিনিট, ধীর ${W} মিনিট; একসাথে = ${W / k} × ${W}/(${W / k} + ${W}) = ${T} ✓`,
          trap: `একসাথের সময়কে সরাসরি ${k} দিয়ে গুণ করে ${T * k} লেখা — আগে মোট ধারণক্ষমতা (একক) বের করতে হয়।`,
          fast: `${slow ? 'ধীর' : 'দ্রুত'} একা = ${T} × (${k} + 1)/${slow ? 1 : k} = ${ans} মিনিট।`,
        }),
      });
    },
  },
  {
    id: 'leak', lvl: 2, bn: 'ছিদ্র (leak) কত সময়ে খালি করে',
    gen() {
      const { e: [a, l], L } = team(2, (e) => [e[0], e[1], e[0] - e[1]], 72, (e) => e[0] > e[1]), X = L / a, Z = L / (a - l), Lk = L / l, W = lcm(X, Z), ea = W / X, en = W / Z, el = ea - en;
      const extra = Math.random() < 0.5;
      return mk({
        en: extra
          ? `A pipe can fill a tank in ${X} hours. Due to a leak at the bottom, it takes ${Z - X} hours more to fill the tank. In how many hours can the leak alone empty the full tank?`
          : `A pipe can fill a tank in ${X} hours. Because of a leak, it takes ${Z} hours to fill the tank. In how many hours can the leak alone empty the full tank?`,
        bn: extra
          ? `একটি নল একটি ট্যাঙ্ক ${X} ঘণ্টায় ভরে। তলায় ছিদ্র থাকায় ভরতে আরও ${Z - X} ঘণ্টা বেশি লাগে। ছিদ্রটি একা ভর্তি ট্যাঙ্ক কত ঘণ্টায় খালি করবে?`
          : `একটি নল একটি ট্যাঙ্ক ${X} ঘণ্টায় ভরে। ছিদ্র থাকায় ভরতে ${Z} ঘণ্টা লাগে। ছিদ্রটি একা ভর্তি ট্যাঙ্ক কত ঘণ্টায় খালি করবে?`,
        ans: Lk, unit: ' hrs', wrong: [Z - X, X + Z, (X * Z) / (X + Z)],
        steps: [...(extra ? [`ছিদ্রসহ সময় = ${X} + ${Z - X} = ${Z} ঘণ্টা`] : []), `ধারণক্ষমতা = LCM(${X}, ${Z}) = ${W} একক`, `নল = ${ea}, নিট (নল − ছিদ্র) = ${en} একক/ঘণ্টা`, `ছিদ্র = ${ea} − ${en} = ${el} একক/ঘণ্টা`, `ছিদ্র একা = ${W} ÷ ${el} = ${Lk} ঘণ্টা`],
        trick: `শর্টকাট: XZ/(Z − X) = ${X * Z}/${Z - X} = ${Lk}। সময়ের পার্থক্য (${Z - X}) উত্তর নয়।`,
        explain: XP({
          g: `নলটি একা ${X} ঘণ্টায় ট্যাঙ্ক ভরে। তলায় ছিদ্র থাকায় ভরতে লাগে ${extra ? `${X} + ${Z - X} = ` : ''}${Z} ঘণ্টা (নল ঢোকাচ্ছে, ছিদ্র একই সাথে বের করছে)।`,
          find: 'ছিদ্রটি একা ভর্তি ট্যাঙ্ক কত ঘণ্টায় খালি করবে।',
          rule: `ছিদ্রসহ নিট হার = নলের হার − ছিদ্রের হার। তাই ছিদ্রের হার = নলের হার − নিট হার। ${CAPWHY} Time = Capacity ÷ হার।`,
          s: [`ধারণক্ষমতা = LCM(${X}, ${Z}) = ${W} একক।`, `নলের হার = ${W} ÷ ${X} = ${ea} একক/ঘণ্টা।`, `ছিদ্রসহ নিট হার = ${W} ÷ ${Z} = ${en} একক/ঘণ্টা।`, `ছিদ্রের হার = ${ea} − ${en} = ${el} একক/ঘণ্টা।`, `ছিদ্র একা খালি করবে ${W} ÷ ${el} = ${Lk} ঘণ্টায়।`],
          ans: `${f(Lk)} hrs`,
          chk: `নল ${X} ঘণ্টা আর ছিদ্র ${Lk} ঘণ্টা হলে নিট = ${X} × ${Lk}/(${Lk} − ${X}) = ${X * Lk}/${Lk - X} = ${Z} ঘণ্টা ✓`,
          trap: `বাড়তি সময় ${Z - X} ঘণ্টাকেই ছিদ্রের সময় ভাবা — ওটা শুধু দেরি; ছিদ্রের নিজের হার আলাদা করে বের করতে হয়।`,
          fast: `XZ/(Z − X) = ${X} × ${Z}/${Z - X} = ${Lk} ঘণ্টা।`,
        }),
      });
    },
  },
  {
    id: 'three', lvl: 2, bn: 'দুই নল ভরে, একটি খালি করে',
    gen() {
      const { e: [a, b, c], L } = team(3, (e) => [e[0], e[1], e[2], e[0] + e[1] - e[2]], 120, (e) => e[0] + e[1] > e[2]);
      const X = L / a, Y = L / b, Z = L / c, T = L / (a + b - c), W = lcmA(X, Y, Z), [ea, eb, ec] = [W / X, W / Y, W / Z];
      return mk({
        en: `Pipes A and B can fill a tank in ${X} and ${Y} hours respectively, and pipe C can empty the full tank in ${Z} hours. If all three pipes are opened together, in how many hours will the empty tank be filled?`,
        bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ও ${Y} ঘণ্টায় ভরে, আর নল C ভর্তি ট্যাঙ্ক ${Z} ঘণ্টায় খালি করে। তিনটে নল একসাথে খুললে খালি ট্যাঙ্ক কত ঘণ্টায় ভরবে?`,
        ans: T, unit: ' hrs', wrong: [W / (ea + eb + ec), W / (ea + eb), (X + Y + Z) / 3],
        steps: [`ধারণক্ষমতা = LCM(${X}, ${Y}, ${Z}) = ${W} একক`, `A = +${ea}, B = +${eb}, C = −${ec} একক/ঘণ্টা`, `নিট = ${ea} + ${eb} − ${ec} = ${ea + eb - ec}`, `সময় = ${W} ÷ ${ea + eb - ec} = ${T} ঘণ্টা`],
        trick: 'খালি করার নলের দৈনিক কাজ বিয়োগ করো — যোগ করে ফেললে উত্তর অনেক কম আসে।',
        explain: XP({
          g: `A ${X} ঘণ্টায়, B ${Y} ঘণ্টায় ট্যাঙ্ক ভরে; C ভর্তি ট্যাঙ্ক ${Z} ঘণ্টায় খালি করে। খালি ট্যাঙ্কে তিনটেই খোলা।`,
          find: 'ট্যাঙ্ক ভরতে কত ঘণ্টা।',
          rule: `ভরার নলের হার যোগ (+), খালির নলের হার বিয়োগ (−)। নিট হার = A + B − C। ${CAPWHY} Time = Capacity ÷ নিট হার।`,
          s: [`ধারণক্ষমতা = LCM(${X}, ${Y}, ${Z}) = ${W} একক।`, `A = ${W} ÷ ${X} = +${ea}, B = ${W} ÷ ${Y} = +${eb}, C = ${W} ÷ ${Z} = −${ec} একক/ঘণ্টা।`, `নিট = ${ea} + ${eb} − ${ec} = ${ea + eb - ec} একক/ঘণ্টা।`, `সময় = ${W} ÷ ${ea + eb - ec} = ${f(T)} ঘণ্টা।`],
          ans: `${f(T)} hrs`,
          chk: `${f(T)} ঘণ্টায় নিট জমা = ${f(T)} × ${ea + eb - ec} = ${W} ✓`,
          trap: `C-র হারও যোগ করে ${ea + eb + ec} দিয়ে ভাগ করা — তাহলে ${f(W / (ea + eb + ec))} ঘণ্টা আসে, যা ভুল, কারণ C জল বের করে।`,
        }),
      });
    },
  },
  {
    id: 'closed', lvl: 2, bn: 'কিছুক্ষণ পর একটি নল বন্ধ',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]]), X = L / a, Y = L / b, W = lcm(X, Y), ea = W / X, eb = W / Y;
        const ts = [];
        for (let t = 1; t * (ea + eb) < W; t++) if ((W - t * (ea + eb)) % ea === 0) ts.push(t);
        if (!ts.length) continue;
        const t = pick(ts), rem = W - t * (ea + eb), ra = rem / ea, askTot = Math.random() < 0.5, ans = askTot ? t + ra : ra;
        return mk({
          en: `Pipes A and B can fill a tank in ${X} hours and ${Y} hours respectively. Both are opened together, and after ${t} hour${t > 1 ? 's' : ''} pipe B is closed. ${askTot ? 'In how many hours in all will the tank be filled?' : 'How many more hours will A take to fill the tank?'}`,
          bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ঘণ্টা ও ${Y} ঘণ্টায় ভরে। দুটো একসাথে খোলা হলো এবং ${t} ঘণ্টা পর নল B বন্ধ করা হলো। ${askTot ? 'ট্যাঙ্ক মোট কত ঘণ্টায় ভরবে?' : 'A আর কত ঘণ্টায় ট্যাঙ্ক ভরবে?'}`,
          ans, unit: ' hrs', wrong: askTot ? [ra, X, t + rem / (ea + eb)] : [t + ra, X - t, rem / (ea + eb)],
          steps: [`ধারণক্ষমতা = ${W}; A = ${ea}, B = ${eb} একক/ঘণ্টা`, `${t} ঘণ্টায় ভরে ${t} × ${ea + eb} = ${t * (ea + eb)}`, `বাকি = ${W} − ${t * (ea + eb)} = ${rem}`, `A একা = ${rem} ÷ ${ea} = ${ra} ঘণ্টা${askTot ? `; মোট = ${t} + ${ra} = ${ans} ঘণ্টা` : ''}`],
          trick: '"আর কত সময়" আর "মোট কত সময়" আলাদা প্রশ্ন — শেষে প্রথম t ঘণ্টা যোগ করতে হবে কিনা দেখো।',
          explain: XP({
            g: `A ${X} ঘণ্টায়, B ${Y} ঘণ্টায় ট্যাঙ্ক ভরে। দুটো একসাথে ${t} ঘণ্টা খোলা ছিল, তারপর B বন্ধ — বাকিটা A একা ভরে।`,
            find: askTot ? 'শুরু থেকে মোট কত ঘণ্টায় ট্যাঙ্ক ভরল।' : 'B বন্ধ হওয়ার পর A আর কত ঘণ্টা নেবে।',
            rule: `দুই পর্বে ভাগ করি: (1) A + B ${t} ঘণ্টা, (2) বাকি জল শুধু A। প্রতি পর্বে জল = হার × সময়। ${CAPWHY}`,
            s: [`ধারণক্ষমতা = LCM(${X}, ${Y}) = ${W} একক; A = ${W} ÷ ${X} = ${ea}, B = ${W} ÷ ${Y} = ${eb} একক/ঘণ্টা।`, `পর্ব 1: ${t} × (${ea} + ${eb}) = ${t * (ea + eb)} একক ভরে।`, `বাকি = ${W} − ${t * (ea + eb)} = ${rem} একক।`, `পর্ব 2: A একা ${rem} ÷ ${ea} = ${ra} ঘণ্টা।`, askTot && `মোট = ${t} + ${ra} = ${ans} ঘণ্টা।`],
            ans: `${f(ans)} hrs`,
            chk: `${t * (ea + eb)} + ${ra} × ${ea} = ${t * (ea + eb) + ra * ea} = ${W} ✓`,
            trap: askTot ? `শুধু A-র ${ra} ঘণ্টা লেখা — প্রশ্ন মোট সময় চায়, প্রথম ${t} ঘণ্টাও যোগ হবে।` : `${t} + ${ra} = ${t + ra} লেখা (ওটা মোট সময়), বা বাকি জলকে দুটো নলের হার দিয়ে ভাগ করা — B তো বন্ধ।`,
          }),
        });
      }
    },
  },
  {
    id: 'alt', lvl: 3, bn: 'পালাক্রমে খোলা',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]], 60), X = L / a, Y = L / b, W = lcm(X, Y), ea = W / X, eb = W / Y, cyc = ea + eb;
        const n = Math.floor(W / cyc), rem = W - n * cyc;
        let h, last;
        if (rem === 0) { h = 2 * n; last = `বাকি 0 → মোট ${h} ঘণ্টা`; }
        else if (rem <= ea) { h = 2 * n + rem / ea; last = `বাকি ${rem}; এরপর A: ${fr(rem, ea)} ঘণ্টা → মোট ${f(h)} ঘণ্টা`; }
        else { h = 2 * n + 1 + (rem - ea) / eb; last = `বাকি ${rem}; A 1 ঘণ্টায় ${ea}, তারপর B ${fr(rem - ea, eb)} ঘণ্টা → মোট ${f(h)} ঘণ্টা`; }
        if (!Number.isInteger(h * 4) || n < 1) continue;
        return mk({
          en: `Pipes A and B can fill a tank in ${X} hours and ${Y} hours respectively. They are opened alternately for 1 hour each, starting with A. In how many hours will the tank be full?`,
          bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ঘণ্টা ও ${Y} ঘণ্টায় ভরে। A দিয়ে শুরু করে নল দুটো পালা করে 1 ঘণ্টা করে খোলা হয়। ট্যাঙ্ক কত ঘণ্টায় ভরবে?`,
          ans: h, unit: ' hrs', wrong: [(2 * X * Y) / (X + Y), (X * Y) / (X + Y), Math.ceil(h) + 1, (X + Y) / 2],
          steps: [`ধারণক্ষমতা = ${W}; A = ${ea}, B = ${eb} একক/ঘণ্টা`, `প্রতি 2 ঘণ্টায় = ${cyc} একক`, `${n} জোড়া (${2 * n} ঘণ্টা) → ${n * cyc} একক`, last],
          trick: 'শেষ জোড়ায় পুরো 2 ঘণ্টা লাগে না — বাকি অংশ আগে A ভরবে, সেটা হিসাব করো।',
          explain: XP({
            g: `A ${X} ঘণ্টায়, B ${Y} ঘণ্টায় ট্যাঙ্ক ভরে। প্রথম ঘণ্টায় শুধু A, দ্বিতীয় ঘণ্টায় শুধু B — এভাবে পালা করে খোলা হয়।`,
            find: 'ট্যাঙ্ক ভরতে মোট কত ঘণ্টা।',
            rule: 'দুটো নল একসাথে খোলা থাকে না, তাই একসাথের সূত্র চলে না। 2 ঘণ্টাকে এক চক্র ধরি: চক্রে জল = A-র হার + B-র হার। পূর্ণ চক্রের পর বাকি জল পরের ঘণ্টার নল (আগে A) ভরে; A-র ঘণ্টায় না ভরলে তারপর B।',
            s: [`ধারণক্ষমতা = LCM(${X}, ${Y}) = ${W} একক; A = ${ea}, B = ${eb} একক/ঘণ্টা।`, `এক চক্রে (2 ঘণ্টা) = ${ea} + ${eb} = ${cyc} একক।`, `${W} ÷ ${cyc} = ${n} পূর্ণ চক্র → ${2 * n} ঘণ্টায় ${n * cyc} একক; বাকি ${rem}।`, rem === 0 ? 'কিছু বাকি নেই।' : rem <= ea ? `পরের ঘণ্টা A-র: ${rem} ÷ ${ea} = ${fr(rem, ea)} ঘণ্টা।` : `A পুরো 1 ঘণ্টায় ${ea}, বাকি ${rem - ea}; তারপর B: ${rem - ea} ÷ ${eb} = ${fr(rem - ea, eb)} ঘণ্টা।`, `মোট = ${f(h)} ঘণ্টা।`],
            ans: `${f(h)} hrs`,
            chk: `চক্রে ${n * cyc}${rem ? ` + শেষে ${rem}` : ''} = ${W} একক ✓`,
            trap: `XY/(X + Y) = ${f((X * Y) / (X + Y))} লেখা — দুটো একসাথে খোলা নয়। আর শেষ চক্রে পুরো 2 ঘণ্টা ধরে নেওয়াও ভুল।`,
          }),
        });
      }
    },
  },
  {
    id: 'cap', lvl: 3, bn: 'লিটারে ধারণক্ষমতা',
    gen() {
      let y, z, r, C;
      do { y = ri(3, 10); z = y + ri(1, 6); r = ri(2, 20); C = (60 * r * y * z) / (z - y); } while (!Number.isInteger(C) || C > 30000);
      return mk({
        en: `An outlet pipe can empty a full tank in ${y} hours. If an inlet pipe that lets in water at ${r} litres per minute is also kept open, the outlet pipe takes ${z} hours to empty the tank. Find the capacity of the tank.`,
        bn: `একটি নির্গম নল ভর্তি ট্যাঙ্ক ${y} ঘণ্টায় খালি করে। মিনিটে ${r} লিটার জল ঢোকে এমন একটি প্রবেশ নলও খোলা রাখলে ট্যাঙ্ক খালি হতে ${z} ঘণ্টা লাগে। ট্যাঙ্কের ধারণক্ষমতা কত?`,
        ans: C, unit: ' L', wrong: [(60 * r * y * z) / (z + y), 60 * r * (z - y), (r * y * z) / (z - y)],
        steps: [`প্রবেশ নল ঘণ্টায় = ${r} × 60 = ${60 * r} লিটার`, `C/${y} − ${60 * r} = C/${z} (নিট খালি হওয়ার হার)`, `C(1/${y} − 1/${z}) = ${60 * r} → C × ${z - y}/${y * z} = ${60 * r}`, `C = ${60 * r} × ${y * z}/${z - y} = ${f(C)} লিটার`],
        trick: 'মিনিটের হারকে আগে ঘণ্টায় বদলাও (× 60) — একক না মেলালে উত্তর 60 গুণ ভুল হয়।',
        explain: XP({
          g: `নির্গম নল একা ভর্তি ট্যাঙ্ক ${y} ঘণ্টায় খালি করে। প্রবেশ নল মিনিটে ${r} লিটার ঢোকায়। দুটো খোলা থাকলে খালি হতে লাগে ${z} ঘণ্টা।`,
          find: 'ট্যাঙ্কের ধারণক্ষমতা (C লিটার)।',
          rule: 'ধারণক্ষমতা C ধরি। নির্গম নলের হার = C/' + y + ' লিটার/ঘণ্টা। প্রবেশ নল জল ঢুকিয়ে খালি হওয়া ধীর করে, তাই নিট খালির হার = C/' + y + ' − (প্রবেশের হার) = C/' + z + '। একক মেলাতে মিনিটের হারকে ঘণ্টায় নিতে হবে (× 60)।',
          s: [`প্রবেশ নল ঘণ্টায় = ${r} × 60 = ${60 * r} লিটার।`, `সমীকরণ: C/${y} − ${60 * r} = C/${z}।`, `C/${y} − C/${z} = ${60 * r} → C × (${z} − ${y})/(${y} × ${z}) = ${60 * r} → C × ${z - y}/${y * z} = ${60 * r}।`, `C = ${60 * r} × ${y * z} ÷ ${z - y} = ${f(C)} লিটার।`],
          ans: `${f(C)} L`,
          chk: `নির্গম হার = ${f(C)} ÷ ${y} = ${f(C / y)}, নিট = ${f(C / y)} − ${60 * r} = ${f(C / y - 60 * r)}; ${f(C)} ÷ ${f(C / y - 60 * r)} = ${z} ঘণ্টা ✓`,
          trap: `${r} লিটার/মিনিটকে ঘণ্টায় না বদলে বসানো — উত্তর 60 গুণ ছোট (${f((r * y * z) / (z - y))}) আসে।`,
        }),
      });
    },
  },
  {
    id: 'leakfix', lvl: 3, bn: 'ছিদ্র পরে বন্ধ করা হলে',
    gen() {
      for (;;) {
        const { e: [a, b, c], L } = team(3, (e) => [e[0], e[1], e[2]], 120, (e) => e[0] + e[1] > e[2]);
        const X = L / a, Y = L / b, Z = L / c, W = lcmA(X, Y, Z), [ea, eb, ec] = [W / X, W / Y, W / Z], net = ea + eb - ec;
        const ts = [];
        for (let t = 1; t * net < W; t++) if (Number.isInteger(((W - t * net) / (ea + eb)) * 4)) ts.push(t);
        if (!ts.length) continue;
        const t = pick(ts), rem = W - t * net, more = rem / (ea + eb), ans = t + more;
        return mk({
          en: `Pipes A and B can fill a tank in ${X} and ${Y} hours respectively. A leak can empty the full tank in ${Z} hours. All three are active together; after ${t} hour${t > 1 ? 's' : ''} the leak is found and sealed. In how many hours in all will the tank be filled?`,
          bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ও ${Y} ঘণ্টায় ভরে। একটি ছিদ্র ভর্তি ট্যাঙ্ক ${Z} ঘণ্টায় খালি করে। তিনটেই একসাথে চালু ছিল; ${t} ঘণ্টা পর ছিদ্রটি ধরা পড়ে বন্ধ করা হলো। ট্যাঙ্ক মোট কত ঘণ্টায় ভরবে?`,
          ans, unit: ' hrs', wrong: [more, W / (ea + eb), W / net, ans + 1],
          steps: [`ধারণক্ষমতা = LCM(${X}, ${Y}, ${Z}) = ${W}; A = ${ea}, B = ${eb}, ছিদ্র = −${ec}`, `${t} ঘণ্টায় নিট ভরে ${t} × ${net} = ${t * net}`, `বাকি = ${rem}; এখন হার ${ea + eb} একক/ঘণ্টা → ${rem} ÷ ${ea + eb} = ${f(more)} ঘণ্টা`, `মোট = ${t} + ${f(more)} = ${f(ans)} ঘণ্টা`],
          trick: 'দুই পর্বে ভাগ করো: ছিদ্রসহ প্রথম t ঘণ্টা, তারপর ছিদ্র ছাড়া বাকিটা।',
          explain: XP({
            g: `A ${X} ঘণ্টায়, B ${Y} ঘণ্টায় ভরে; ছিদ্র ভর্তি ট্যাঙ্ক ${Z} ঘণ্টায় খালি করে। প্রথম ${t} ঘণ্টা তিনটেই চলেছে, তারপর ছিদ্র বন্ধ।`,
            find: 'ট্যাঙ্ক ভরতে মোট কত ঘণ্টা।',
            rule: `দুই পর্ব: (1) ${t} ঘণ্টা নিট হার = A + B − ছিদ্র, (2) বাকি জল শুধু A + B। ${CAPWHY} প্রতি পর্বে জল = হার × সময়।`,
            s: [`ধারণক্ষমতা = LCM(${X}, ${Y}, ${Z}) = ${W}; A = ${ea}, B = ${eb}, ছিদ্র = −${ec} একক/ঘণ্টা।`, `পর্ব 1 নিট হার = ${ea} + ${eb} − ${ec} = ${net}; ${t} ঘণ্টায় ${t} × ${net} = ${t * net} একক।`, `বাকি = ${W} − ${t * net} = ${rem} একক।`, `পর্ব 2 হার = ${ea} + ${eb} = ${ea + eb}; সময় = ${rem} ÷ ${ea + eb} = ${f(more)} ঘণ্টা।`, `মোট = ${t} + ${f(more)} = ${f(ans)} ঘণ্টা।`],
            ans: `${f(ans)} hrs`,
            chk: `${t * net} + ${f(more)} × ${ea + eb} = ${t * net} + ${f(more * (ea + eb))} = ${W} ✓`,
            trap: `শুধু পর্ব 2-এর ${f(more)} ঘণ্টা লেখা, বা পুরো সময় ছিদ্রসহ ধরে ${f(W / net)} লেখা — ছিদ্র মাঝপথে বন্ধ হয়েছে।`,
          }),
        });
      }
    },
  },
  {
    id: 'litres', lvl: 1, bn: 'লিটার ও লিটার/মিনিট',
    gen() {
      if (Math.random() < 0.5) {
        const r1 = ri(2, 40), r2 = ri(2, 40), t = ri(5, 90), C = (r1 + r2) * t, [te, tb] = pick([['taps', 'কল'], ['pipes', 'নল']]);
        return mk({
          en: `Two ${te} pour water into an empty tank at ${r1} litres per minute and ${r2} litres per minute. If the tank holds ${f(C)} litres, how long will it take to fill when both are open?`,
          bn: `দুটি ${tb} একটি খালি ট্যাঙ্কে মিনিটে যথাক্রমে ${r1} লিটার ও ${r2} লিটার জল ঢালে। ট্যাঙ্কের ধারণক্ষমতা ${f(C)} লিটার হলে দুটো খোলা থাকলে ভরতে কত সময় লাগবে?`,
          ans: t, unit: ' min', wrong: [C / r1, C / r2, (C / r1 + C / r2) / 2],
          steps: [`একসাথে প্রতি মিনিটে = ${r1} + ${r2} = ${r1 + r2} লিটার`, `সময় = ${f(C)} ÷ ${r1 + r2}`, `= ${t} মিনিট`],
          trick: 'লিটারে হার দেওয়া থাকলে সরাসরি যোগ করো — LCM লাগে না।',
          explain: XP({
            g: `দুটি ${tb} মিনিটে ${r1} লিটার আর ${r2} লিটার জল ঢালে। ট্যাঙ্কে ধরে ${f(C)} লিটার।`,
            find: 'দুটো খোলা থাকলে ট্যাঙ্ক ভরতে কত মিনিট।',
            rule: 'এখানে হার সরাসরি লিটারে দেওয়া, তাই LCM লাগবে না। একসাথে প্রতি মিনিটে ঢোকা জল = দুটো হারের যোগ। Time = Capacity ÷ Rate।',
            s: [`একসাথে প্রতি মিনিটে = ${r1} + ${r2} = ${r1 + r2} লিটার।`, `সময় = ${f(C)} ÷ ${r1 + r2}।`, `= ${t} মিনিট।`],
            ans: `${t} min`,
            chk: `${t} মিনিট × ${r1 + r2} লিটার = ${f(C)} লিটার ✓`,
            trap: `একটা নলের সময় (${f(C / r1)} বা ${f(C / r2)} মিনিট) বা দুটোর গড় নেওয়া — দুটো একসাথে চলছে, তাই হার যোগ করে ভাগ করতে হবে।`,
          }),
        });
      }
      const r = ri(2, 60), h = ri(1, 8), m = pick([0, 0, 15, 30, 45]), mins = 60 * h + m, C = r * mins;
      return mk({
        en: `A pipe fills a tank at the rate of ${r} litres per minute and fills it completely in ${h} hour${h > 1 ? 's' : ''}${m ? ` ${m} minutes` : ''}. Find the capacity of the tank.`,
        bn: `একটি নল মিনিটে ${r} লিটার হারে জল ঢেলে ${h} ঘণ্টা${m ? ` ${m} মিনিটে` : 'য়'} ট্যাঙ্ক পুরো ভরে। ট্যাঙ্কের ধারণক্ষমতা কত?`,
        ans: C, unit: ' L', wrong: [r * (h + m / 100), r * h * 100 + r * m, r * 60 * h],
        steps: [`সময় = ${h} × 60${m ? ` + ${m}` : ''} = ${mins} মিনিট`, `ধারণক্ষমতা = ${r} × ${mins}`, `= ${f(C)} লিটার`],
        trick: 'হার মিনিটে, সময় ঘণ্টায় — আগে ঘণ্টাকে মিনিটে বদলাও।',
        explain: XP({
          g: `নলটি মিনিটে ${r} লিটার ঢালে আর ${h} ঘণ্টা${m ? ` ${m} মিনিটে` : 'য়'} ট্যাঙ্ক পুরো ভরে।`,
          find: 'ট্যাঙ্কের ধারণক্ষমতা কত লিটার।',
          rule: 'Capacity = Rate × Time। কিন্তু হার মিনিটে আর সময় ঘণ্টায় — দুটোর একক এক না করলে গুণ করা যায় না। তাই আগে সময়কে মিনিটে বদলাই (1 ঘণ্টা = 60 মিনিট)।',
          s: [`সময় = ${h} × 60${m ? ` + ${m}` : ''} = ${mins} মিনিট।`, `ধারণক্ষমতা = ${r} লিটার/মিনিট × ${mins} মিনিট।`, `= ${f(C)} লিটার।`],
          ans: `${f(C)} L`,
          chk: `${f(C)} ÷ ${r} = ${mins} মিনিট = ${h} ঘণ্টা${m ? ` ${m} মিনিট` : ''} ✓`,
          trap: `ঘণ্টাকে মিনিটে না বদলে ${r} × ${h} গুণ করা${m ? `, বা ${h} ঘণ্টা ${m} মিনিটকে ${h}.${m} ঘণ্টা ভাবা` : ''} — একক মেলানো জরুরি।`,
        }),
      });
    },
  },
  {
    id: 'fracfill', lvl: 1, bn: 'অংশ ভরা থেকে সময়',
    gen() {
      for (;;) {
        const q = ri(2, 8), p = ri(1, q - 1);
        if (gcd(p, q) !== 1) continue;
        const t = p * ri(2, 10), whole = (t * q) / p, rest = (t * (q - p)) / p, askRest = Math.random() < 0.5, ans = askRest ? rest : whole;
        return mk({
          en: `A pipe fills ${p}/${q} of a tank in ${t} minutes. How many ${askRest ? 'more minutes will it take to fill the rest of the tank' : 'minutes will it take to fill the whole tank'}?`,
          bn: `একটি নল ${t} মিনিটে ট্যাঙ্কের ${p}/${q} অংশ ভরে। ${askRest ? 'বাকি অংশ ভরতে আর কত মিনিট' : 'পুরো ট্যাঙ্ক ভরতে কত মিনিট'} লাগবে?`,
          ans, unit: ' min', wrong: askRest ? [whole, (t * p) / q, t * (q - p)] : [rest, t * p, t + q],
          steps: [`${p}/${q} অংশ → ${t} মিনিট`, `পুরো ট্যাঙ্ক → ${t} × ${q}${p === 1 ? '' : `/${p}`} = ${whole} মিনিট`, askRest ? `বাকি ${q - p}/${q} → ${whole} − ${t} = ${rest} মিনিট` : `উত্তর ${whole} মিনিট`],
          trick: '"আর কত" চাইলে পুরো সময় থেকে আগের সময় বাদ দাও।',
          explain: XP({
            g: `নলটি ${t} মিনিটে ট্যাঙ্কের ${p}/${q} অংশ ভরে — ট্যাঙ্ককে ${q} সমান ভাগ ভাবলে ${p} ভাগ ভরতে ${t} মিনিট।`,
            find: askRest ? 'বাকি অংশ ভরতে আর কত মিনিট।' : 'পুরো ট্যাঙ্ক ভরতে কত মিনিট।',
            rule: 'একক পদ্ধতি: আগে 1 ভাগের সময়, তারপর দরকারি ভাগ দিয়ে গুণ। Whole time = t × q/p, কারণ p/q অংশে t মিনিট হলে 1 অংশে t ÷ (p/q) মিনিট।',
            s: [`1 ভাগ = ${t} ÷ ${p} = ${f(t / p)} মিনিট।`, `পুরো ট্যাঙ্ক (${q} ভাগ) = ${q} × ${f(t / p)} = ${whole} মিনিট।`, askRest ? `বাকি ${q - p} ভাগ = ${whole} − ${t} = ${rest} মিনিট।` : `তাই পুরো ট্যাঙ্ক ${whole} মিনিটে।`],
            ans: `${f(ans)} min`,
            chk: askRest ? `${t} + ${rest} = ${whole} মিনিট = পুরো ট্যাঙ্কের সময় ✓` : `${whole} মিনিটের ${p}/${q} = ${t} মিনিট ✓`,
            trap: askRest ? `পুরো সময় ${whole} মিনিট লেখা — প্রশ্ন "আর কত" চায়, ইতিমধ্যে যাওয়া ${t} মিনিট বাদ দাও।` : `${t} × ${p}/${q} গুণ করা (উল্টো) — অংশ ছোট হলে পুরো ট্যাঙ্কে বেশি সময় লাগে।`,
          }),
        });
      }
    },
  },
  {
    id: 'half', lvl: 2, bn: 'আংশিক ভরা ট্যাঙ্ক',
    gen() {
      for (;;) {
        const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), { e: [a, b], L: L0 } = team(2, (e) => [e[0], e[1], Math.abs(e[0] - e[1])], 72), L = L0 * q, X = L / a, Y = L / b;
        if (X > 90 || Y > 90) continue;
        const fills = a > b, start = (L * p) / q, need = fills ? L - start : start, T = need / Math.abs(a - b);
        if (!Number.isInteger(T * 4)) continue;
        return mk({
          en: `A tank is ${p}/${q} full. Pipe A can fill the tank in ${X} hours and pipe B can empty the full tank in ${Y} hours. If both pipes are opened together, how long will it take to ${fills ? 'fill' : 'empty'} the tank completely?`,
          bn: `একটি ট্যাঙ্ক ${p}/${q} অংশ ভর্তি। নল A ট্যাঙ্কটি ${X} ঘণ্টায় ভরে এবং নল B ভর্তি ট্যাঙ্ক ${Y} ঘণ্টায় খালি করে। দুটো নল একসাথে খুললে ট্যাঙ্কটি পুরো ${fills ? 'ভরতে' : 'খালি হতে'} কত সময় লাগবে?`,
          ans: T, unit: ' hrs', wrong: [L / Math.abs(a - b), (fills ? start : L - start) / Math.abs(a - b), T * 2],
          steps: [`ধারণক্ষমতা = ${L} একক; A = +${a}, B = −${b} একক/ঘণ্টা`, `নিট = ${a - b > 0 ? '+' : '−'}${Math.abs(a - b)} → ট্যাঙ্ক ${fills ? 'ভরবে' : 'খালি হবে'}`, `এখন আছে ${start} একক; ${fills ? `ভরতে বাকি ${L} − ${start}` : 'খালি করতে হবে'} = ${need} একক`, `সময় = ${need} ÷ ${Math.abs(a - b)} = ${f(T)} ঘণ্টা`],
          trick: 'আগে নিট হার দেখে ঠিক করো ট্যাঙ্ক ভরবে না খালি হবে; তারপর শুধু দরকারি অংশটুকু হিসাব করো।',
          explain: XP({
            g: `ট্যাঙ্ক এখন ${p}/${q} অংশ ভর্তি। A ${X} ঘণ্টায় ভরে, B ভর্তি ট্যাঙ্ক ${Y} ঘণ্টায় খালি করে। দুটোই খোলা।`,
            find: `ট্যাঙ্ক পুরো ${fills ? 'ভরতে' : 'খালি হতে'} কত সময়।`,
            rule: `নিট হার = A − B। নিট ধনাত্মক হলে ট্যাঙ্ক ভরবে, ঋণাত্মক হলে খালি হবে। ট্যাঙ্ক শুরুতে খালি নয়, তাই শুধু দরকারি জলটুকু হিসাব করব: ${fills ? 'ভরতে বাকি = ধারণক্ষমতা − এখনকার জল' : 'খালি করতে হবে এখনকার জলটুকু'}। Time = দরকারি জল ÷ |নিট হার|।`,
            s: [`ধারণক্ষমতা = ${L} একক ধরি (${X}, ${Y} আর ${q} সবকটা দিয়ে ভাগ যায়); A = ${L} ÷ ${X} = +${a}, B = ${L} ÷ ${Y} = −${b} একক/ঘণ্টা।`, `নিট = ${a} − ${b} = ${a - b > 0 ? '+' : '−'}${Math.abs(a - b)} একক/ঘণ্টা → ট্যাঙ্ক ${fills ? 'ভরবে' : 'খালি হবে'}।`, `এখন জল = ${L} × ${p}/${q} = ${start} একক।`, fills ? `ভরতে বাকি = ${L} − ${start} = ${need} একক।` : `খালি করতে হবে ${need} একক।`, `সময় = ${need} ÷ ${Math.abs(a - b)} = ${f(T)} ঘণ্টা।`],
            ans: `${f(T)} hrs`,
            chk: `${f(T)} × ${Math.abs(a - b)} = ${need} একক ✓ (${start} ${fills ? '+' : '−'} ${need} = ${fills ? L : 0})`,
            trap: `পুরো ট্যাঙ্কের হিসাব (${L} ÷ ${Math.abs(a - b)} = ${f(L / Math.abs(a - b))}) করা — ট্যাঙ্ক শুরুতেই ${p}/${q} ভর্তি ছিল।`,
          }),
        });
      }
    },
  },
  {
    id: 'later', lvl: 2, bn: 'দ্বিতীয় নল পরে খোলা',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]], 120), X = L / a, Y = L / b, t = ri(1, 10);
        if (t * a >= L) continue;
        const rem = L - t * a, s = rem / (a + b);
        if (!Number.isInteger(s * 4)) continue;
        const [ue, ub, un, uu] = U(), ans = t + s;
        return mk({
          en: `Pipe A can fill a tank in ${X} ${ue} and pipe B in ${Y} ${ue}. Pipe A is opened first, and pipe B is opened ${t} ${ue} later. In how much time will the tank be full from the start?`,
          bn: `নল A একটি ট্যাঙ্ক ${X} ${ub} এবং নল B ${Y} ${ub} ভরে। প্রথমে A খোলা হলো, ${t} ${un} পরে B খোলা হলো। শুরু থেকে ট্যাঙ্ক ভরতে মোট কত সময় লাগবে?`,
          ans, unit: uu, wrong: [s, L / (a + b), t + rem / b],
          steps: [`ধারণক্ষমতা = ${L} একক; A = ${a}, B = ${b} একক/${un}`, `প্রথম ${t} ${un} A একা ভরে ${t * a} একক`, `বাকি ${rem}; দুটো মিলে ${rem} ÷ ${a + b} = ${f(s)} ${un}`, `মোট = ${t} + ${f(s)} = ${f(ans)} ${un}`],
          trick: 'প্রশ্ন "শুরু থেকে" সময় চাইছে — প্রথম একা চলার সময়টাও যোগ করো।',
          explain: XP({
            g: `A ${X} ${ub}, B ${Y} ${ub} ট্যাঙ্ক ভরে। প্রথম ${t} ${un} শুধু A খোলা, তারপর B-ও খোলা হলো।`,
            find: 'শুরু থেকে ট্যাঙ্ক ভরতে মোট কত সময়।',
            rule: `দুই পর্ব: (1) A একা ${t} ${un}, (2) বাকি জল A + B একসাথে। প্রতি পর্বে জল = হার × সময়। ধারণক্ষমতা = ${L} একক ধরি (${X} ও ${Y} দুটো দিয়েই ভাগ যায়)।`,
            s: [`A = ${L} ÷ ${X} = ${a}, B = ${L} ÷ ${Y} = ${b} একক/${un}।`, `পর্ব 1: A একা ${t} × ${a} = ${t * a} একক।`, `বাকি = ${L} − ${t * a} = ${rem} একক।`, `পর্ব 2: ${rem} ÷ (${a} + ${b}) = ${rem} ÷ ${a + b} = ${f(s)} ${un}।`, `মোট = ${t} + ${f(s)} = ${f(ans)} ${un}।`],
            ans: `${f(ans)}${uu}`,
            chk: `A চলেছে ${f(ans)} ${un} → ${f(ans * a)}, B চলেছে ${f(s)} ${un} → ${f(s * b)}; যোগ = ${f(ans * a + s * b)} = ${L} ✓`,
            trap: `শুধু দ্বিতীয় পর্বের ${f(s)} লেখা — প্রশ্ন শুরু থেকে সময় চায়, তাই প্রথম ${t} ${un}ও যোগ হবে।`,
          }),
        });
      }
    },
  },
  {
    id: 'pairs', lvl: 2, bn: 'জোড়া নলের সময়',
    gen() {
      for (;;) {
        const { e: [a, b, c], L } = team(3, (e) => [e[0] + e[1], e[1] + e[2], e[2] + e[0], e[0] + e[1] + e[2]], 180), p = L / (a + b), q = L / (b + c), r = L / (c + a), s = a + b + c, askA = Math.random() < 0.5;
        if (askA && L % a) continue;
        const ans = askA ? L / a : L / s;
        return mk({
          en: `${Math.random() < 0.5 ? `Pipes A and B together can fill a tank in ${p} hours, B and C in ${q} hours, and A and C in ${r} hours.` : `A tank is filled by pipes A and B in ${p} hours, by B and C in ${q} hours, and by A and C in ${r} hours.`} How long will ${askA ? 'pipe A alone' : 'all three pipes together'} take to fill the tank?`,
          bn: `নল A ও B একসাথে একটি ট্যাঙ্ক ${p} ঘণ্টায়, B ও C ${q} ঘণ্টায় এবং A ও C ${r} ঘণ্টায় ভরে। ${askA ? 'নল A একা' : 'তিনটে নল একসাথে'} ট্যাঙ্কটি কত ঘণ্টায় ভরবে?`,
          ans, unit: ' hrs', wrong: askA ? [L / s, (2 * L) / s, q] : [(p + q + r) / 3, (2 * L) / s, (p + q + r) / 2],
          steps: [`ধারণক্ষমতা = ${L} একক`, `হার: A+B = ${a + b}, B+C = ${b + c}, C+A = ${c + a}`, `2(A + B + C) = ${2 * s} → A + B + C = ${s}`, askA ? `A = ${s} − ${b + c} = ${a} → A একা = ${L} ÷ ${a} = ${ans} ঘণ্টা` : `সময় = ${L} ÷ ${s} = ${f(ans)} ঘণ্টা`],
          trick: 'তিন জোড়ার হার যোগ করলে প্রতিটি নল দুবার গোনা হয় — 2 দিয়ে ভাগ।',
          explain: XP({
            g: `A + B মিলে ${p} ঘণ্টায়, B + C মিলে ${q} ঘণ্টায়, A + C মিলে ${r} ঘণ্টায় ট্যাঙ্ক ভরে।`,
            find: askA ? 'নল A একা কত ঘণ্টায় ভরবে।' : 'তিনটে নল একসাথে কত ঘণ্টায় ভরবে।',
            rule: 'তিন জোড়ার হার যোগ করলে (A + B) + (B + C) + (C + A) = 2(A + B + C) — প্রতিটা নল দুবার আসে। তাই যোগফল ÷ 2 = তিনটের মিলিত হার। A একা চাইলে মিলিত হার থেকে (B + C) বাদ।',
            s: [`ধারণক্ষমতা = ${L} একক ধরি (${p}, ${q}, ${r} সবকটা দিয়ে ভাগ যায়)।`, `হার: A + B = ${L} ÷ ${p} = ${a + b}, B + C = ${L} ÷ ${q} = ${b + c}, C + A = ${L} ÷ ${r} = ${c + a}।`, `যোগ = ${a + b} + ${b + c} + ${c + a} = ${2 * s} = 2(A + B + C) → A + B + C = ${s}।`, askA ? `A = ${s} − ${b + c} = ${a} একক/ঘণ্টা; A একা = ${L} ÷ ${a} = ${ans} ঘণ্টা।` : `তিনটে একসাথে = ${L} ÷ ${s} = ${f(ans)} ঘণ্টা।`],
            ans: `${f(ans)} hrs`,
            chk: askA ? `A (${a}) + B + C (${b + c}) = ${s} ✓` : `${f(ans)} ঘণ্টা সবচেয়ে দ্রুত জোড়ার ${Math.min(p, q, r)} ঘণ্টার চেয়ে কম ✓`,
            trap: `2 দিয়ে ভাগ না করে A + B + C = ${2 * s} ধরা — তাহলে উত্তর অর্ধেক আসে; জোড়ার সময়গুলোর গড় নেওয়াও ভুল।`,
          }),
        });
      }
    },
  },
  {
    id: 'sqrt', lvl: 2, bn: 'একা নিলে x ও y মিনিট বেশি (√xy)',
    gen() {
      for (;;) {
        const T = ri(2, 30), x = ri(1, 80), y = (T * T) / x;
        if (!Number.isInteger(y) || x === y || y > 80) continue;
        const md = ri(0, 2), ans = [T, T + x, T + y][md];
        return mk({
          en: `Two pipes A and B together fill a cistern in a certain time. Pipe A alone takes ${x} minutes more and pipe B alone takes ${y} minutes more than both together. How long will ${['both pipes together', 'pipe A alone', 'pipe B alone'][md]} take to fill the cistern?`,
          bn: `দুটি নল A ও B একসাথে একটি চৌবাচ্চা কিছু সময়ে ভরে। A একা নিলে তার চেয়ে ${x} মিনিট বেশি এবং B একা নিলে ${y} মিনিট বেশি লাগে। ${['দুটো একসাথে', 'নল A একা', 'নল B একা'][md]} চৌবাচ্চা ভরতে কত মিনিট নেবে?`,
          ans, unit: ' min', wrong: [(x + y) / 2, x + y, md ? T : T + x + y],
          steps: ['একসাথে সময় T হলে T² = xy', `T = √(${x} × ${y}) = √${x * y} = ${T} মিনিট`, md === 0 ? `উত্তর ${T} মিনিট` : `${md === 1 ? 'A' : 'B'} একা = ${T} + ${md === 1 ? x : y} = ${ans} মিনিট`],
          trick: 'T = √(xy) — দুই "বাড়তি সময়ের" গুণফলের বর্গমূল।',
          explain: XP({
            g: `একসাথে সময় T হলে A একা নেয় T + ${x} মিনিট, B একা নেয় T + ${y} মিনিট।`,
            find: `${['দুটো একসাথে', 'A একা', 'B একা'][md]} কত মিনিট নেবে।`,
            rule: '1/(T + x) + 1/(T + y) = 1/T। আড়গুণ: T(T + y) + T(T + x) = (T + x)(T + y) → 2T² + T(x + y) = T² + T(x + y) + xy → T² = xy। তাই T = √(xy)।',
            s: [`xy = ${x} × ${y} = ${x * y}।`, `T = √${x * y} = ${T} মিনিট (${T} × ${T} = ${T * T})।`, md === 0 ? `একসাথে ${T} মিনিট।` : `${md === 1 ? 'A' : 'B'} একা = ${T} + ${md === 1 ? x : y} = ${ans} মিনিট।`],
            ans: `${f(ans)} min`,
            chk: `A = ${T + x}, B = ${T + y}; একসাথে = ${(T + x) * (T + y)}/${2 * T + x + y} = ${T} ✓`,
            trap: `(x + y)/2 = ${f((x + y) / 2)} বা x + y = ${x + y} লেখা — গুণফলের বর্গমূল নিতে হয়।${md ? ' আর T-র সাথে বাড়তি সময় যোগ করতে ভুলো না।' : ''}`,
          }),
        });
      }
    },
  },
  {
    id: 'closebefore', lvl: 2, bn: 'ভরার k মিনিট আগে নল বন্ধ',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]], 120), X = L / a, Y = L / b, k = ri(1, Math.min(X, Y) - 1 || 1);
        if (k < 1) continue;
        const T = (L + b * k) / (a + b);
        if (!Number.isInteger(T * 4) || T <= k) continue;
        const [ue, ub, un, uu] = U();
        return mk({
          en: `Pipes A and B can fill a tank in ${X} ${ue} and ${Y} ${ue} respectively. Both are opened together, but pipe B is closed ${k} ${k === 1 ? ue.slice(0, -1) : ue} before the tank is full. In how much time is the tank filled?`,
          bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ও ${Y} ${ub} ভরে। দুটো একসাথে খোলা হলো, কিন্তু ট্যাঙ্ক ভরার ${k} ${un} আগে নল B বন্ধ করা হলো। ট্যাঙ্ক ভরতে মোট কত সময় লাগল?`,
          ans: T, unit: uu, wrong: [L / (a + b), L / (a + b) + k, T + k],
          steps: [`ধারণক্ষমতা = ${L}; A = ${a}, B = ${b} একক/${un}`, `ধরি মোট T: A চলে T, B চলে (T − ${k})`, `${a === 1 ? '' : a}T + ${b === 1 ? '' : b}(T − ${k}) = ${L} → ${a + b}T = ${L + b * k}`, `T = ${f(T)} ${un}`],
          trick: 'ধরে নাও B শেষ পর্যন্ত খোলা ছিল — তাহলে B-র না-ভরা k সময়ের জল মোটে যোগ হয়: (L + kB)/(A + B)।',
          explain: XP({
            g: `A ${X} ${ub}, B ${Y} ${ub} ভরে। দুটো একসাথে খোলা হলো, কিন্তু ট্যাঙ্ক ভরার ${k} ${un} আগে B বন্ধ।`,
            find: 'ট্যাঙ্ক ভরতে মোট কত সময়।',
            rule: `মোট সময় জানি না, তাই T ধরি। A পুরো T সময় খোলা, B খোলা (T − ${k})। দুটোর ঢালা জল যোগ = ধারণক্ষমতা। ধারণক্ষমতা = ${L} একক ধরি (${X}, ${Y} দুটো দিয়েই ভাগ যায়)।`,
            s: [`A = ${L} ÷ ${X} = ${a}, B = ${L} ÷ ${Y} = ${b} একক/${un}।`, `${a}T + ${b}(T − ${k}) = ${L}।`, `${a}T + ${b}T − ${b * k} = ${L} → ${a + b}T = ${L} + ${b * k} = ${L + b * k}।`, `T = ${L + b * k} ÷ ${a + b} = ${f(T)} ${un}।`],
            ans: `${f(T)}${uu}`,
            chk: `A: ${f(T)} × ${a} = ${f(T * a)}, B: ${f(T - k)} × ${b} = ${f((T - k) * b)}; যোগ = ${L} ✓`,
            trap: `একসাথের সময় ${f(L / (a + b))}-এর সাথে ${k} যোগ করা — শেষ ${k} ${un} A একা চলছে, তাই সময় পুরো ${k} বাড়ে না।`,
            fast: `(L + kB)/(A + B) = (${L} + ${k} × ${b})/${a + b} = ${f(T)}।`,
          }),
        });
      }
    },
  },
  {
    id: 'capdrain', lvl: 3, bn: 'নির্গম নল লিটার/মিনিটে: ধারণক্ষমতা',
    gen() {
      for (;;) {
        const { e: [a, b, c], L } = team(3, (e) => [e[0], e[1], e[0] + e[1] - e[2]], 120, (e) => e[0] + e[1] > e[2]), X = L / a, Y = L / b, T = L / (a + b - c);
        const step = 60 / gcd(c, 60), u = step * ri(1, 4), r = (c * u) / 60, C = L * u;
        if (C > 20000 || r < 1) continue;
        return mk({
          en: `Two pipes can fill a tank in ${X} hours and ${Y} hours respectively. A waste pipe can drain out ${r} litre${r > 1 ? 's' : ''} per minute. When all three pipes are opened, the tank is filled in ${T} hours. Find the capacity of the tank.`,
          bn: `দুটি নল একটি ট্যাঙ্ক যথাক্রমে ${X} ঘণ্টা ও ${Y} ঘণ্টায় ভরে। একটি বর্জ্য নল মিনিটে ${r} লিটার জল বের করে দেয়। তিনটে নল একসাথে খুললে ট্যাঙ্ক ${T} ঘণ্টায় ভরে। ট্যাঙ্কের ধারণক্ষমতা কত?`,
          ans: C, unit: ' L', wrong: [60 * r * T, Math.round((60 * r * X * Y) / (X + Y)), C + L, Math.round(C / 60)],
          steps: [`বর্জ্য নল ঘণ্টায় = ${r} × 60 = ${60 * r} লিটার`, `C/${X} + C/${Y} − ${60 * r} = C/${T}`, `C(1/${X} + 1/${Y} − 1/${T}) = ${60 * r} → C × ${fr(c, L)} = ${60 * r}`, `C = ${60 * r} × ${fr(L, c)} = ${f(C)} লিটার`],
          trick: 'তিন হারের সমীকরণে C সাধারণ উৎপাদক; লিটার/মিনিটকে ঘণ্টায় (× 60) বদলাতে ভুলো না।',
          explain: XP({
            g: `দুটি নল ${X} ঘণ্টা ও ${Y} ঘণ্টায় ট্যাঙ্ক ভরে। বর্জ্য নল মিনিটে ${r} লিটার বের করে। তিনটে খোলা থাকলে ${T} ঘণ্টায় ভরে।`,
            find: 'ট্যাঙ্কের ধারণক্ষমতা (C লিটার)।',
            rule: `ধারণক্ষমতা C লিটার ধরি। প্রথম নলের হার C/${X}, দ্বিতীয়ের C/${Y} লিটার/ঘণ্টা। নিট হার = C/${X} + C/${Y} − (বর্জ্য নলের হার) = C/${T}। বর্জ্য নলের হার মিনিটে দেওয়া, তাই আগে ঘণ্টায় বদলাতে হবে (× 60)।`,
            s: [`বর্জ্য নল ঘণ্টায় = ${r} × 60 = ${60 * r} লিটার।`, `C/${X} + C/${Y} − C/${T} = ${60 * r}।`, `বাম দিকের ভগ্নাংশগুলো LCM ${L} দিয়ে: (${a} + ${b} − ${a + b - c})/${L} = ${c}/${L}${fr(c, L) === `${c}/${L}` ? '' : ` = ${fr(c, L)}`}, তাই C × ${fr(c, L)} = ${60 * r}।`, `C = ${60 * r} × ${fr(L, c)} = ${f(C)} লিটার।`],
            ans: `${f(C)} L`,
            chk: `হার: ${f(C / X)} + ${f(C / Y)} − ${60 * r} = ${f(C / X + C / Y - 60 * r)} লিটার/ঘণ্টা; ${f(C)} ÷ ${f(C / X + C / Y - 60 * r)} = ${T} ঘণ্টা ✓`,
            trap: `মিনিটের হার ${r}-কে সরাসরি বসানো — তাহলে উত্তর 60 গুণ ছোট (${f(C / 60)}) আসে।`,
          }),
        });
      }
    },
  },
  {
    id: 'alt3', lvl: 3, bn: 'তিন নল পালাক্রমে (একটি খালি করে)',
    gen() {
      for (;;) {
        const { e: [a, b, c], L } = team(3, (e) => [e[0], e[1], e[2]], 120, (e) => e[0] + e[1] > e[2] + 1), X = L / a, Y = L / b, Z = L / c, net = a + b - c;
        let n = 0;
        while (n * net + a + b < L) n++;
        if (n < 1) continue;
        const lvl = n * net, h = lvl + a >= L ? 3 * n + (L - lvl) / a : 3 * n + 1 + (L - lvl - a) / b;
        if (!Number.isInteger(h * 4)) continue;
        const naive = L / net * 3;
        return mk({
          en: `Pipes A and B can fill a tank in ${X} and ${Y} hours respectively, and pipe C can empty it in ${Z} hours. Starting with an empty tank, the pipes are opened one at a time for 1 hour each in the order A, B, C, and the cycle is repeated. In how many hours will the tank be full?`,
          bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ও ${Y} ঘণ্টায় ভরে, নল C ${Z} ঘণ্টায় খালি করে। খালি ট্যাঙ্কে A, B, C ক্রমে একটি করে নল 1 ঘণ্টা খোলা হয় এবং এই চক্র চলতে থাকে। ট্যাঙ্ক কত ঘণ্টায় ভরবে?`,
          ans: h, unit: ' hrs', wrong: [naive, Math.ceil(h) + 1, L / net, 3 * n + 3],
          steps: [`ধারণক্ষমতা = ${L}; A = +${a}, B = +${b}, C = −${c}`, `প্রতি 3 ঘণ্টার চক্রে নিট = ${a} + ${b} − ${c} = ${net}`, `${n} চক্র (${3 * n} ঘণ্টা) পর জল = ${lvl}; পরের চক্রে A + B দিয়ে ${lvl} + ${a + b} = ${lvl + a + b} ≥ ${L}, তাই C খোলার আগেই ভরে যায়`, lvl + a >= L ? `A: ${fr(L - lvl, a)} ঘণ্টা → মোট ${f(h)} ঘণ্টা` : `A 1 ঘণ্টা (${lvl + a}), তারপর B: ${fr(L - lvl - a, b)} ঘণ্টা → মোট ${f(h)} ঘণ্টা`],
          trick: 'ফাঁদ: শুধু নিট দিয়ে ভাগ (L ÷ নিট × 3) করলে ভুল — শেষ চক্রে C খোলার আগেই ট্যাঙ্ক ভরে যায়।',
          explain: XP({
            g: `A ${X} ঘণ্টায়, B ${Y} ঘণ্টায় ভরে; C ${Z} ঘণ্টায় খালি করে। খালি ট্যাঙ্কে ঘণ্টা 1-এ A, ঘণ্টা 2-এ B, ঘণ্টা 3-এ C — এভাবে চক্র চলে।`,
            find: 'ট্যাঙ্ক কত ঘণ্টায় ভরবে।',
            rule: `3 ঘণ্টার চক্রে নিট জল = A + B − C। কিন্তু শেষ চক্রে A আর B-এর পরেই ট্যাঙ্ক ভরে যেতে পারে — তখন C খোলার আর দরকার নেই। তাই প্রথমে দেখি কত পূর্ণ চক্রের পর জলের পরিমাণ এমন হয় যে পরের A + B দিয়েই ভরে যায়। ধারণক্ষমতা = ${L} একক (${X}, ${Y}, ${Z} সবকটা দিয়ে ভাগ যায়)।`,
            s: [`A = +${a}, B = +${b}, C = −${c} একক/ঘণ্টা; চক্রে নিট = ${a} + ${b} − ${c} = ${net}।`, `${n} চক্র (${3 * n} ঘণ্টা) পর জল = ${n} × ${net} = ${lvl} একক।`, `পরের চক্রে A + B দিয়ে ${lvl} + ${a + b} = ${lvl + a + b} ≥ ${L}, তাই এই চক্রে C খোলার আগেই ভরে যাবে।`, lvl + a >= L ? `A-র ঘণ্টাতেই: বাকি ${L - lvl} ÷ ${a} = ${fr(L - lvl, a)} ঘণ্টা।` : `A পুরো 1 ঘণ্টায় ${lvl + a} একক; বাকি ${L - lvl - a} ÷ ${b} = ${fr(L - lvl - a, b)} ঘণ্টা B-তে।`, `মোট = ${f(h)} ঘণ্টা।`],
            ans: `${f(h)} hrs`,
            chk: `${lvl} + ${lvl + a >= L ? `${L - lvl} (A)` : `${a} (A) + ${L - lvl - a} (B)`} = ${L} একক ✓`,
            trap: `${L} ÷ ${net} = ${f(L / net)} চক্র ধরে × 3 = ${f(naive)} ঘণ্টা লেখা — শেষ চক্রে C খোলার আগেই ট্যাঙ্ক উপচে যায়, তাই ওই হিসাব ভুল।`,
          }),
        });
      }
    },
  },
  {
    id: 'findC', lvl: 3, bn: 'তৃতীয় নল বন্ধ করার পর তার সময়',
    gen() {
      for (;;) {
        const T = ri(3, 15), s3 = ri(2, 12), ab = ri(1, s3 - 1), c = s3 - ab, L = T * s3, t = ri(1, T - 1);
        if (L % c || L % ab) continue;
        const s = (s3 * (T - t)) / ab, C = L / c;
        if (!Number.isInteger(s * 4) || C > 120) continue;
        return mk({
          en: `Three pipes A, B and C together can fill a tank in ${T} hours. After working together for ${t} hour${t > 1 ? 's' : ''}, pipe C is closed and A and B fill the rest of the tank in ${f(s)} hours. How long would pipe C alone take to fill the tank?`,
          bn: `তিনটি নল A, B ও C একসাথে একটি ট্যাঙ্ক ${T} ঘণ্টায় ভরে। ${t} ঘণ্টা একসাথে চলার পর নল C বন্ধ করা হলো, আর A ও B বাকি অংশ ${f(s)} ঘণ্টায় ভরল। নল C একা ট্যাঙ্কটি কত ঘণ্টায় ভরবে?`,
          ans: C, unit: ' hrs', wrong: [L / ab, T + s, (T * (t + s)) / t > 0 ? Math.round((T * (t + s)) / t) : C + 2],
          steps: [`ধারণক্ষমতা = ${L} একক ধরি; A + B + C = ${L}/${T} = ${s3} একক/ঘণ্টা`, `${t} ঘণ্টায় ভরে ${t * s3}, বাকি ${L - t * s3}`, `A + B = ${L - t * s3} ÷ ${f(s)} = ${ab} একক/ঘণ্টা`, `C = ${s3} − ${ab} = ${c} → C একা = ${L} ÷ ${c} = ${C} ঘণ্টা`],
          trick: 'বাকি অংশ ও সময় থেকে A + B-র হার বের করো; তিনজনের হার থেকে বিয়োগ করলেই C।',
          explain: XP({
            g: `A, B, C একসাথে ${T} ঘণ্টায় ট্যাঙ্ক ভরে। ${t} ঘণ্টা তিনটে চলার পর C বন্ধ; বাকিটা A + B ভরল ${f(s)} ঘণ্টায়।`,
            find: 'C একা কত ঘণ্টায় ট্যাঙ্ক ভরবে।',
            rule: 'ধারণক্ষমতা একক ধরে তিনটের মিলিত হার বের করি। প্রথম পর্বে কত ভরল বাদ দিলে বাকি জল; বাকি জল ÷ সময় = A + B-র হার। C-র হার = (A + B + C) − (A + B)। শেষে Time = Capacity ÷ C-র হার।',
            s: [`ধারণক্ষমতা = ${L} একক ধরি; A + B + C = ${L} ÷ ${T} = ${s3} একক/ঘণ্টা।`, `${t} ঘণ্টায় ভরে ${t} × ${s3} = ${t * s3}; বাকি = ${L} − ${t * s3} = ${L - t * s3} একক।`, `A + B = ${L - t * s3} ÷ ${f(s)} = ${ab} একক/ঘণ্টা।`, `C = ${s3} − ${ab} = ${c} একক/ঘণ্টা।`, `C একা = ${L} ÷ ${c} = ${C} ঘণ্টা।`],
            ans: `${f(C)} hrs`,
            chk: `A + B (${ab}) + C (${c}) = ${s3} ✓; ${t * s3} + ${f(s)} × ${ab} = ${L} ✓`,
            trap: `A + B-র সময় (${f(L / ab)} ঘণ্টা) বের করে সেটাকেই উত্তর লেখা — প্রশ্ন C-র সময় চায়; হার বিয়োগ করতে হবে, সময় নয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'diff', lvl: 3, bn: 'একটি নল d মিনিট দ্রুত (দ্বিঘাত)',
    gen() {
      for (;;) {
        const b = ri(2, 70), d = ri(1, 70), T = (b * (b + d)) / (2 * b + d);
        if (!Number.isInteger(T) || T < 2) continue;
        const askSlow = Math.random() < 0.5, ans = askSlow ? b + d : b, o = (d * T) / b;
        return mk({
          en: `${Math.random() < 0.5 ? `One pipe can fill a tank ${d} minutes faster than another` : `Pipe A takes ${d} minutes more than pipe B to fill a tank`}. Together they fill the tank in ${T} minutes. How long will the ${askSlow ? 'slower' : 'faster'} pipe alone take to fill it?`,
          bn: `একটি নল আরেকটির চেয়ে ${d} মিনিট কম সময়ে ট্যাঙ্ক ভরে। দুটো একসাথে ${T} মিনিটে ভরে। ${askSlow ? 'ধীর' : 'দ্রুত'} নলটি একা কত মিনিটে ভরবে?`,
          ans, unit: ' min', wrong: askSlow ? [b, 2 * T, 2 * T + d] : [b + d, 2 * T, 2 * T - d > 0 ? 2 * T - d : T + 1],
          steps: [`ধরি দ্রুত নল x মিনিট, ধীর নল x + ${d} মিনিট`, `1/x + 1/(x + ${d}) = 1/${T} → x²${d === 2 * T ? '' : ` ${d - 2 * T < 0 ? '−' : '+'} ${Math.abs(d - 2 * T) === 1 ? '' : Math.abs(d - 2 * T)}x`} − ${d * T} = 0`, `(x − ${b})(x + ${f(o)}) = 0 → x = ${b}`, `দ্রুত = ${b}, ধীর = ${b + d} মিনিট`],
          trick: `অপশন যাচাই: X ও X + ${d} নিয়ে XY/(X + Y) = ${T} হয় কিনা দেখো।`,
          explain: XP({
            g: `একটা নল অন্যটার চেয়ে ${d} মিনিট কম সময়ে ভরে। দুটো একসাথে ${T} মিনিটে ভরে।`,
            find: `${askSlow ? 'ধীর' : 'দ্রুত'} নল একা কত মিনিটে ভরবে।`,
            rule: `দ্রুত নল x মিনিট, ধীর নল x + ${d} মিনিট ধরি। একসাথে হার যোগ: 1/x + 1/(x + ${d}) = 1/${T}। আড়গুণে x² + (${d} − 2 × ${T})x − ${d} × ${T} = 0 — দ্বিঘাত; ধনাত্মক মূল নেব।`,
            s: [`${T}(x + ${d}) + ${T}x = x(x + ${d}) → ${2 * T}x + ${d * T} = x² + ${d}x।`, `x² ${d - 2 * T < 0 ? '−' : '+'} ${Math.abs(d - 2 * T)}x − ${d * T} = 0।`, `গুণফল −${d * T}, যোগফল ${d - 2 * T < 0 ? '−' : ''}${Math.abs(d - 2 * T)} এমন দুটো সংখ্যা: −${b} ও +${f(o)} → (x − ${b})(x + ${f(o)}) = 0।`, `x = ${b} (ঋণাত্মক মূল বাদ)।`, `দ্রুত = ${b} মিনিট, ধীর = ${b} + ${d} = ${b + d} মিনিট।`],
            ans: `${f(ans)} min`,
            chk: `${b} × ${b + d}/(${b} + ${b + d}) = ${b * (b + d)}/${2 * b + d} = ${T} ✓`,
            trap: `একসাথের সময় দ্বিগুণ (${2 * T}) ধরা — সেটা শুধু সমান দুটো নলের বেলায় ঠিক।`,
            fast: `অপশন থেকে ${b} আর ${b + d} নিয়ে XY/(X + Y) = ${T} মেলে কিনা দেখো।`,
          }),
        });
      }
    },
  },
  {
    id: 'npipes', lvl: 1, bn: 'একই রকম কয়েকটি নল',
    gen() {
      for (;;) {
        const n = ri(2, 12), t = ri(2, 30), W = n * t, [ue, ub, un, uu] = U(), askT = Math.random() < 0.6;
        if (askT) {
          const m = ri(2, 15);
          if (m === n || W % m) continue;
          const T = W / m;
          return mk({
            en: `${n} pipes of the same size can fill a tank in ${t} ${ue}. How long will ${m} such pipes take to fill the same tank?`,
            bn: `একই মাপের ${n}টি নল একটি ট্যাঙ্ক ${t} ${ub} ভরে। ওই রকম ${m}টি নল ট্যাঙ্কটি কত সময়ে ভরবে?`,
            ans: T, unit: uu, wrong: [(t * m) / n, t + n - m, W, t],
            steps: [`নল বেশি → সময় কম (ব্যস্ত অনুপাত)`, `মোট কাজ = ${n} × ${t} = ${W} নল-${un}`, `${m}টি নলে সময় = ${W} ÷ ${m} = ${T} ${un}`],
            trick: 'নল × সময় = স্থির। সরল অনুপাতে (t × m/n) গুণ করা সবচেয়ে সাধারণ ভুল।',
            explain: XP({
              g: `একই মাপের ${n}টি নল ট্যাঙ্ক ${t} ${ub} ভরে।`,
              find: `ওই রকম ${m}টি নল কত সময়ে ভরবে।`,
              rule: `সব নল সমান, তাই ট্যাঙ্ক ভরতে মোট "নল-${un}" (নল × সময়) স্থির। নল বাড়লে সময় কমে — ব্যস্তানুপাত: n₁ × t₁ = n₂ × t₂।`,
              s: [`মোট কাজ = ${n} × ${t} = ${W} নল-${un} (মানে 1টা নল একা ${W} ${un} নেবে)।`, `${m}টি নলে সময় = ${W} ÷ ${m}।`, `= ${T} ${un}।`],
              ans: `${f(T)}${uu}`,
              chk: `${m} × ${T} = ${m * T} = ${n} × ${t} ✓`,
              trap: `সরল অনুপাতে ${t} × ${m}/${n} = ${f((t * m) / n)} লেখা — নল ${m > n ? 'বাড়লে সময় কমবে' : 'কমলে সময় বাড়বে'}, তাই উল্টো অনুপাত।`,
            }),
          });
        }
        const t2 = pick([2, 3, 4, 5, 6, 8, 10, 12, 15].filter((x) => x !== t && W % x === 0 && W / x !== n));
        if (!t2) continue;
        const m = W / t2;
        return mk({
          en: `${n} identical pipes can fill a tank in ${t} ${ue}. How many such pipes are needed to fill it in ${t2} ${ue}?`,
          bn: `একই রকম ${n}টি নল একটি ট্যাঙ্ক ${t} ${ub} ভরে। ট্যাঙ্কটি ${t2} ${ub} ভরতে ওই রকম কতটি নল লাগবে?`,
          ans: m, wrong: [(n * t2) / t, m + n, Math.abs(m - n) || m + 2, m + 1],
          steps: [`মোট কাজ = ${n} × ${t} = ${W} নল-${un}`, `${t2} ${ub} ভরতে নল = ${W} ÷ ${t2}`, `= ${m}টি নল`],
          trick: 'নল × সময় = স্থির — কম সময় চাইলে বেশি নল।',
          explain: XP({
            g: `একই রকম ${n}টি নল ট্যাঙ্ক ${t} ${ub} ভরে।`,
            find: `${t2} ${ub} ভরতে কতটি নল লাগবে।`,
            rule: `মোট নল-${un} (নল × সময়) স্থির, কারণ ট্যাঙ্ক একই আর সব নল সমান। তাই নল = মোট নল-${un} ÷ নতুন সময়।`,
            s: [`মোট কাজ = ${n} × ${t} = ${W} নল-${un}।`, `${t2} ${ub} ভরতে নল = ${W} ÷ ${t2}।`, `= ${m}টি নল।`],
            ans: `${m}`,
            chk: `${m} × ${t2} = ${m * t2} = ${n} × ${t} ✓`,
            trap: `${n} × ${t2}/${t} = ${f((n * t2) / t)} লেখা (সরল অনুপাত) — কম সময়ে ভরাতে বেশি নল লাগে, তাই উল্টো অনুপাত।`,
          }),
        });
      }
    },
  },
  {
    id: 'effcap', lvl: 2, bn: 'ভিন্ন দক্ষতার নল, ভিন্ন মাপের ট্যাঙ্ক',
    gen() {
      for (;;) {
        const T = ri(2, 24), [en, ed] = pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 1], [3, 2], [4, 3], [3, 1]]), [cn, cd] = pick([[1, 2], [3, 4], [2, 3], [3, 2], [2, 1], [5, 4], [1, 3], [4, 5]]);
        const ans = (T * cn * ed) / (cd * en);
        if (!Number.isInteger(ans * 4) || ans === T) continue;
        const effE = en < ed ? `${fr(en, ed)} of the efficiency` : `${fr(en, ed)} times the efficiency`, capE = cn < cd ? `${fr(cn, cd)} of the capacity` : `${fr(cn, cd)} times the capacity`;
        return mk({
          en: `A pipe can fill a tank in ${T} hours. In how many hours will another pipe working at ${effE} of the first pipe fill a tank having ${capE} of the first tank?`,
          bn: `একটি নল একটি ট্যাঙ্ক ${T} ঘণ্টায় ভরে। প্রথম নলের ${fr(en, ed)} গুণ দক্ষতার আরেকটি নল প্রথম ট্যাঙ্কের ${fr(cn, cd)} গুণ ধারণক্ষমতার একটি ট্যাঙ্ক কত ঘণ্টায় ভরবে?`,
          ans, unit: ' hrs', wrong: [(T * cn * en) / (cd * ed), (T * cn) / cd, (T * ed) / en, (T * cd * en) / (cn * ed)],
          steps: ['সময় = ধারণক্ষমতা ÷ দক্ষতা', `প্রথম নল: দক্ষতা 1, ট্যাঙ্ক 1 → ${T} ঘণ্টা`, `দ্বিতীয়: ট্যাঙ্ক ${fr(cn, cd)}, দক্ষতা ${fr(en, ed)}`, `সময় = ${T} × (${fr(cn, cd)}) ÷ (${fr(en, ed)}) = ${f(ans)} ঘণ্টা`],
          trick: 'ট্যাঙ্ক বড় হলে সময় বাড়ে (গুণ), দক্ষতা কম হলে সময় বাড়ে (ভাগ)।',
          explain: XP({
            g: `প্রথম নল প্রথম ট্যাঙ্ক ${T} ঘণ্টায় ভরে। দ্বিতীয় নলের দক্ষতা প্রথমটার ${fr(en, ed)} গুণ, আর দ্বিতীয় ট্যাঙ্ক প্রথমটার ${fr(cn, cd)} গুণ বড়।`,
            find: 'দ্বিতীয় নল দ্বিতীয় ট্যাঙ্ক কত ঘণ্টায় ভরবে।',
            rule: 'Time = Capacity ÷ Efficiency। ট্যাঙ্ক যত বড়, সময় তত বেশি (ধারণক্ষমতা দিয়ে গুণ); নল যত দক্ষ, সময় তত কম (দক্ষতা দিয়ে ভাগ)।',
            s: [`প্রথম নলের দক্ষতা 1, প্রথম ট্যাঙ্ক 1 ধরি → সময় ${T} ঘণ্টা।`, `নতুন ট্যাঙ্ক = ${fr(cn, cd)}, নতুন দক্ষতা = ${fr(en, ed)}।`, `সময় = ${T} × ${fr(cn, cd)} ÷ ${fr(en, ed)} = ${T} × ${cn}/${cd} × ${ed}/${en}।`, `= ${T * cn * ed}/${cd * en} = ${f(ans)} ঘণ্টা।`],
            ans: `${f(ans)} hrs`,
            chk: `নতুন নল ${f(ans)} ঘণ্টায় ভরে ${f(ans)} × ${fr(en, ed)} = ${f((ans * en) / ed)} "পুরনো-ঘণ্টা" কাজ = ${T} × ${fr(cn, cd)} = ${f((T * cn) / cd)} ✓`,
            trap: `দক্ষতা দিয়ে গুণ করা (${f((T * cn * en) / (cd * ed))}) — দক্ষতা বেশি হলে সময় কমে, তাই দক্ষতা দিয়ে ভাগ করতে হয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'clock', lvl: 2, bn: 'ঘড়ির সময়ে নল খোলা: কখন ভরবে',
    gen() {
      const clk = (m) => { const h = Math.floor(m / 60) % 24, mm = m % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };
      const hm = (m) => [Math.floor(m / 60) && `${Math.floor(m / 60)} ঘণ্টা`, m % 60 && `${m % 60} মিনিট`].filter(Boolean).join(' ');
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1], e[0] + e[1]], 120), X = L / a, Y = L / b, k = ri(1, 4);
        if (k * a >= L) continue;
        const restM = ((L - k * a) * 60) / (a + b), mins = k * 60 + restM;
        if (!Number.isInteger(restM) || restM % 5 || restM === 0) continue;
        const start = ri(6, 11) * 60 + pick([0, 30]), ans = clk(start + mins);
        const naive = Math.round((L * 60) / (a + b)), wrong = [clk(start + naive), clk(start + k * 60 + naive), clk(start + mins + 30), clk(start + mins - 30), clk(start + mins + 60)];
        return mkS({
          en: `Pipes A and B can fill a tank in ${X} hours and ${Y} hours respectively. Pipe A is opened at ${clk(start)} and pipe B is opened ${k} hour${k > 1 ? 's' : ''} later. At what time will the tank be full?`,
          bn: `নল A ও B একটি ট্যাঙ্ক যথাক্রমে ${X} ও ${Y} ঘণ্টায় ভরে। নল A খোলা হলো ${clk(start)}-এ, আর নল B তার ${k} ঘণ্টা পরে। ট্যাঙ্ক কখন ভরবে?`,
          ans, wrong,
          steps: [`ধারণক্ষমতা = ${L}; A = ${a}, B = ${b} একক/ঘণ্টা`, `প্রথম ${k} ঘণ্টায় A একা ভরে ${k * a}`, `বাকি ${L - k * a}; দুটো মিলে ${a + b}/ঘণ্টা → ${fr(L - k * a, a + b)} ঘণ্টা = ${hm(restM)}`, `মোট সময় = ${hm(mins)}`, `ভরবে ${clk(start)} + ${hm(mins)} = ${ans}`],
          trick: 'আগে মোট সময় বের করো, তারপর ঘড়িতে যোগ — ভগ্নাংশ ঘণ্টাকে × 60 করে মিনিটে নাও।',
          explain: XP({
            g: `A ${X} ঘণ্টায়, B ${Y} ঘণ্টায় ভরে। A খোলা হলো ${clk(start)}-এ, B তার ${k} ঘণ্টা পরে।`,
            find: 'ঘড়িতে কখন ট্যাঙ্ক ভরবে।',
            rule: `আগে মোট সময় বের করি (দুই পর্ব: A একা ${k} ঘণ্টা, তারপর A + B), তারপর শুরুর সময়ের সাথে যোগ। ভগ্নাংশ ঘণ্টাকে মিনিটে নিতে × 60। ধারণক্ষমতা = ${L} একক ধরি (${X} ও ${Y} দুটো দিয়েই ভাগ যায়)।`,
            s: [`A = ${L} ÷ ${X} = ${a}, B = ${L} ÷ ${Y} = ${b} একক/ঘণ্টা।`, `প্রথম ${k} ঘণ্টায় A একা ভরে ${k} × ${a} = ${k * a} একক; বাকি ${L - k * a}।`, `বাকি সময় = ${L - k * a} ÷ ${a + b} = ${fr(L - k * a, a + b)} ঘণ্টা = ${fr(L - k * a, a + b)} × 60 = ${restM} মিনিট = ${hm(restM)}।`, `মোট সময় = ${k} ঘণ্টা + ${hm(restM)} = ${hm(mins)}।`, `${clk(start)} + ${hm(mins)} = ${ans}।`],
            ans,
            chk: `A চলেছে ${f(mins / 60)} ঘণ্টা → ${f((mins / 60) * a)}, B চলেছে ${f(restM / 60)} ঘণ্টা → ${f((restM / 60) * b)}; যোগ = ${L} ✓`,
            trap: `B-ও শুরু থেকে খোলা ধরে একসাথের সময় ${hm(naive)} যোগ করা — B ${k} ঘণ্টা পরে এসেছে।`,
          }),
        });
      }
    },
  },
];

const FIG_T = `<svg viewBox="0 0 330 190" role="img" aria-label="ট্যাঙ্কে প্রবেশ নল জল ভরে, নির্গম নল খালি করে"><g fill="none" stroke="currentColor" stroke-width="2.5"><path d="M100 40V160H240V40"/><path d="M20 30H120V50"/><path d="M240 150H310"/></g><rect x="102" y="95" width="136" height="63" fill="var(--c)" fill-opacity="0.3"/><g fill="var(--c)"><path d="M114 60l6 10l6-10z"/><path d="M290 143l12 7l-12 7z"/></g><g fill="currentColor" font-size="14"><text x="16" y="22">প্রবেশ নল (+)</text><text x="205" y="178">নির্গম নল (−)</text><text x="128" y="132">জল</text></g></svg>`;

const lessons = [
  {
    t: 'নল ও চৌবাচ্চা = কাজের অঙ্ক', lvl: 1, drill: ['two', 'part', 'fracfill', 'npipes'],
    points: [
      'ট্যাঙ্ক ভরানো মানে কাজ করা; ধারণক্ষমতা হলো মোট কাজ।',
      'প্রবেশ নল (inlet) ধনাত্মক কাজ করে, নির্গম নল বা ছিদ্র (outlet/leak) ঋণাত্মক কাজ।',
      'নল X ঘণ্টায় ভরলে 1 ঘণ্টায় ভরে 1/X অংশ (একক পদ্ধতি)।',
      'p/q অংশ t মিনিটে ভরলে পুরো ট্যাঙ্ক t × q/p মিনিটে।',
    ],
    fig: FIG_T,
    formula: ['1 hour work = 1/X', 'Two inlets: T = XY/(X + Y)'],
    exs: [
      { q: 'A 10 ঘণ্টায়, B 15 ঘণ্টায় ট্যাঙ্ক ভরে। একসাথে?', steps: ['1 ঘণ্টায় = 1/10 + 1/15', '= (3 + 2)/30 = 1/6 অংশ', 'সময় = 6 ঘণ্টা'] },
      { q: 'একটি নল 12 মিনিটে ট্যাঙ্কের 3/5 ভরে। বাকি অংশ ভরতে আর কত মিনিট?', steps: ['3/5 অংশ → 12 মিনিট', 'পুরো = 12 × 5/3 = 20 মিনিট', 'বাকি = 20 − 12 = 8 মিনিট'] },
    ],
  },
  {
    t: 'LCM (ধারণক্ষমতা) ও দক্ষতা পদ্ধতি', lvl: 1, drill: ['two', 'faster', 'effcap'],
    points: [
      'ট্যাঙ্কের ধারণক্ষমতাকে সব সময়ের LCM একক ধরো — ভগ্নাংশ আর লাগে না।',
      'প্রতিটি নলের হার = ধারণক্ষমতা ÷ নিজের সময়।',
      'নিট হার = ভরার হারগুলোর যোগ − খালির হারগুলোর যোগ; সময় = ধারণক্ষমতা ÷ নিট হার।',
      'একটি নল অন্যটির k গুণ দ্রুত হলে হার k : 1 ধরে নাও।',
    ],
    formula: ['Rate = Capacity ÷ Time', 'Time = Capacity ÷ Net rate'],
    exs: [
      { q: 'A 10 ঘণ্টায়, B 15 ঘণ্টায় ভরে; C 30 ঘণ্টায় খালি করে। তিনটে খোলা থাকলে?', steps: ['ক্ষমতা = 30', 'নিট = 3 + 2 − 1 = 4', '30 ÷ 4 = 7.5 ঘণ্টা'] },
      { q: 'একটি নল অন্যটির 3 গুণ দ্রুত; একসাথে 12 মিনিটে ভরে। ধীর নল একা?', steps: ['হার 3 : 1, একসাথে 4 একক/মিনিট', 'ক্ষমতা = 4 × 12 = 48', 'ধীর = 48 ÷ 1 = 48 মিনিট'] },
    ],
  },
  {
    t: 'লিটারে ধারণক্ষমতা ও হার', lvl: 1, drill: ['litres', 'cap', 'capdrain'],
    points: [
      'হার লিটার/মিনিটে দেওয়া থাকলে সরাসরি যোগ-বিয়োগ করো।',
      'ধারণক্ষমতা = হার × সময় (একই এককে)।',
      'ঘণ্টা ↔ মিনিট: × 60 বা ÷ 60 — একক না মেলালে উত্তর 60 গুণ ভুল।',
      '1 m³ = 1000 লিটার।',
    ],
    formula: ['Capacity = Rate × Time', '1 m³ = 1000 L'],
    exs: [
      { q: 'একটি নল মিনিটে 25 লিটার ঢেলে 2 ঘণ্টা 30 মিনিটে ট্যাঙ্ক ভরে। ধারণক্ষমতা?', steps: ['সময় = 150 মিনিট', '25 × 150', '= 3750 লিটার'] },
    ],
  },
  {
    t: 'ভরা ও খালি একসাথে; ছিদ্র (Leak)', lvl: 2, drill: ['fillempty', 'three', 'leak', 'half'],
    points: [
      'একটি X ঘণ্টায় ভরে, অন্যটি Y ঘণ্টায় খালি করে (Y > X): একসাথে XY/(Y − X) ঘণ্টায় ভরে।',
      'ছিদ্রের জন্য ভরতে বেশি সময় লাগে; ছিদ্রের হার = নলের হার − নিট হার।',
      'নল X ঘণ্টায় ভরে, ছিদ্রসহ Z ঘণ্টায় ভরলে ছিদ্র একা খালি করবে XZ/(Z − X) ঘণ্টায়।',
      'ট্যাঙ্ক আংশিক ভরা থাকলে শুধু দরকারি অংশটুকু নিট হার দিয়ে ভাগ করো।',
    ],
    formula: ['Fill X, empty Y: T = XY/(Y − X)', 'Leak time = XZ/(Z − X)'],
    exs: [
      { q: 'একটি নল 6 ঘণ্টায় ভরে; ছিদ্রের জন্য 8 ঘণ্টা লাগে। ছিদ্র কত ঘণ্টায় খালি করবে?', steps: ['ক্ষমতা = 24; নল = 4, নিট = 3', 'ছিদ্র = 1 একক/ঘণ্টা', '24 ÷ 1 = 24 ঘণ্টা'] },
      { q: 'ট্যাঙ্ক অর্ধেক ভরা। A 12 ঘণ্টায় ভরে, B 18 ঘণ্টায় খালি করে। দুটো খুললে কখন ভরবে?', steps: ['ক্ষমতা 36; নিট = 3 − 2 = 1', 'বাকি অর্ধেক = 18 একক', '18 ÷ 1 = 18 ঘণ্টা'] },
    ],
  },
  {
    t: 'জোড়া নল ও √(xy) সূত্র', lvl: 2, drill: ['pairs', 'sqrt'],
    points: [
      'A+B, B+C, C+A-র হার যোগ করলে 2(A + B + C)।',
      'তারপর A = (A + B + C) − (B + C)।',
      'একা A একসাথের চেয়ে x মিনিট বেশি, B y মিনিট বেশি নিলে একসাথে T = √(xy)।',
    ],
    formula: ['2(A + B + C) = (A + B) + (B + C) + (C + A)', 'T = √(xy)'],
    exs: [
      { q: 'A + B 12 ঘণ্টায়, B + C 15 ঘণ্টায়, A + C 20 ঘণ্টায় ভরে। তিনটে একসাথে?', steps: ['ক্ষমতা 60; হার 5, 4, 3', 'A + B + C = 12 ÷ 2 = 6', '60 ÷ 6 = 10 ঘণ্টা'] },
      { q: 'একা A একসাথের চেয়ে 16 মিনিট বেশি, B 25 মিনিট বেশি নেয়। একসাথে?', steps: ['T = √(16 × 25)', '= √400', '= 20 মিনিট'] },
    ],
  },
  {
    t: 'নির্দিষ্ট সময়ে নল খোলা বা বন্ধ', lvl: 2, drill: ['closed', 'later', 'closebefore', 'leakfix', 'clock'],
    points: [
      'কিছুক্ষণ পর নল বন্ধ হলে: ঐ সময়ের ভরা অংশ বাদ দিয়ে বাকিটা বাকি নলের হারে ভাগ করো।',
      'দ্বিতীয় নল পরে খুললে: প্রথমটার একা ভরা অংশ আগে বাদ দাও।',
      '"ভরার k মিনিট আগে B বন্ধ": A·T + B(T − k) = ক্ষমতা।',
      '"আর কত সময়" আর "মোট সময়" — দুটো আলাদা উত্তর।',
    ],
    formula: ['B closed k before full: T = (L + kB)/(A + B)'],
    exs: [
      { q: 'A 12 ঘণ্টায়, B 15 ঘণ্টায় ভরে। দুটো খোলার 4 ঘণ্টা পর B বন্ধ। A আর কত সময় নেবে?', steps: ['ক্ষমতা = 60; A = 5, B = 4', '4 ঘণ্টায় 36, বাকি 24', 'A একা = 24 ÷ 5 = 4.8 ঘণ্টা'] },
      { q: 'A 20 মিনিটে, B 30 মিনিটে ভরে; ভরার 5 মিনিট আগে B বন্ধ। মোট সময়?', steps: ['ক্ষমতা 60; A = 3, B = 2', '3T + 2(T − 5) = 60 → 5T = 70', 'T = 14 মিনিট'] },
    ],
  },
  {
    t: 'পালাক্রমে খোলা', lvl: 3, drill: ['alt', 'alt3'],
    points: [
      'দুই নল পালাক্রমে: 2 ঘণ্টাকে এক চক্র ধরো; শেষ চক্রে কে কতটা ভরছে আলাদা দেখো।',
      'নির্গম নলসহ চক্রে (A, B, C): নিট দিয়ে সরাসরি ভাগ করা ভুল।',
      'কারণ শেষ চক্রে A ও B ভরার পরেই ট্যাঙ্ক পূর্ণ হতে পারে — C খোলার সুযোগই পায় না।',
      'নিয়ম: n চক্রের পর জল + (A + B) ≥ ক্ষমতা হলে সেই চক্রেই শেষ।',
    ],
    exs: [
      { q: 'A 6 ঘণ্টায়, B 9 ঘণ্টায় ভরে; পালাক্রমে 1 ঘণ্টা করে (প্রথমে A)। কত সময়ে ভরবে?', steps: ['ক্ষমতা 18; A = 3, B = 2; চক্র = 5', '3 চক্র (6 ঘণ্টা) → 15, বাকি 3', '7ম ঘণ্টায় A 3 ভরে → মোট 7 ঘণ্টা'] },
      { q: 'A 3, B 4 ঘণ্টায় ভরে; C 6 ঘণ্টায় খালি করে। A, B, C ক্রমে 1 ঘণ্টা করে খোলা। কখন ভরবে?', steps: ['ক্ষমতা 12; A = 4, B = 3, C = −2; চক্র নিট = 5', '1 চক্র (3 ঘণ্টা) পর 5; পরের চক্রে 5 + 4 = 9, 9 + 3 = 12 ✓', 'মোট = 3 + 2 = 5 ঘণ্টা (12 ÷ 5 × 3 = 7.2 ভুল)'] },
    ],
  },
  {
    t: 'কঠিন প্যাটার্ন: লিটারে নির্গম, তৃতীয় নল, দ্বিঘাত', lvl: 3, drill: ['capdrain', 'findC', 'diff'],
    points: [
      'হার লিটারে আর সময় ঘণ্টায়: C/X + C/Y − 60r = C/T দিয়ে ধারণক্ষমতা C।',
      'তিন নল একসাথে, পরে একটি বন্ধ: বাকি অংশ ÷ সময় = বাকি নলগুলোর হার।',
      '"একটি নল d মিনিট দ্রুত, একসাথে T" → 1/x + 1/(x + d) = 1/T; অপশন বসানো দ্রুত।',
    ],
    formula: ['C(1/X + 1/Y − 1/T) = 60r', '1/x + 1/(x + d) = 1/T'],
    exs: [
      { q: 'A, B, C একসাথে 6 ঘণ্টায় ভরে। 2 ঘণ্টা পর C বন্ধ, A ও B বাকিটা 7 ঘণ্টায় ভরে। C একা?', steps: ['2 ঘণ্টায় ভরে 1/3, বাকি 2/3', 'A + B = (2/3) ÷ 7 = 2/21', 'C = 1/6 − 2/21 = 1/14 → 14 ঘণ্টা'] },
      { q: 'একটি নল আরেকটির চেয়ে 5 মিনিট দ্রুত; একসাথে 6 মিনিটে ভরে। দ্রুত নল একা?', steps: ['x² − 7x − 30 = 0', '(x − 10)(x + 3) = 0', 'দ্রুত = 10, ধীর = 15 মিনিট'] },
    ],
  },
];

const calcs = [
  {
    id: 'net', name: 'নিট সময় (ভরা ও খালি নল)', fields: [{ k: 'x', l: 'নল A ভরে (ঘণ্টা)', d: 10 }, { k: 'y', l: 'নল B ভরে (ঘণ্টা, না থাকলে 0)', d: 15 }, { k: 'z', l: 'নল C খালি করে (ঘণ্টা, না থাকলে 0)', d: 30 }],
    run: ({ x, y, z }) => {
      if (!(x > 0) || y < 0 || z < 0) return null;
      const r = 1 / x + (y ? 1 / y : 0) - (z ? 1 / z : 0);
      if (r <= 0) return null;
      return { ans: `${f(1 / r)} ঘণ্টা`, steps: [`প্রতি ঘণ্টায় = 1/${f(x)}${y ? ` + 1/${f(y)}` : ''}${z ? ` − 1/${f(z)}` : ''}`, `= ${f(r)} অংশ`, `সময় = 1 ÷ ${f(r)} = ${f(1 / r)} ঘণ্টা`] };
    },
  },
  {
    id: 'leak', name: 'ছিদ্র কত সময়ে খালি করবে', fields: [{ k: 'x', l: 'ছিদ্র ছাড়া ভরার সময়', d: 6 }, { k: 'z', l: 'ছিদ্রসহ ভরার সময়', d: 8 }],
    run: ({ x, z }) => (x > 0 && z > x ? { ans: f((x * z) / (z - x)), steps: ['ছিদ্রের হার = 1/X − 1/Z', `= 1/${f(x)} − 1/${f(z)} = ${f(z - x)}/${f(x * z)}`, `ছিদ্র একা = ${f(x * z)} ÷ ${f(z - x)} = ${f((x * z) / (z - x))}`] } : null),
  },
  {
    id: 'cap', name: 'ধারণক্ষমতা (লিটার)', fields: [{ k: 'y', l: 'নির্গম নল একা খালি করে (ঘণ্টা)', d: 6 }, { k: 'z', l: 'প্রবেশ নলসহ খালি করে (ঘণ্টা)', d: 8 }, { k: 'r', l: 'প্রবেশ নল (লিটার/মিনিট)', d: 4 }],
    run: ({ y, z, r }) => {
      if (!(y > 0 && z > y && r > 0)) return null;
      const C = (60 * r * y * z) / (z - y);
      return { ans: `${f(C)} লিটার`, steps: [`প্রবেশ নল ঘণ্টায় ${f(60 * r)} লিটার`, `C/${f(y)} − ${f(60 * r)} = C/${f(z)}`, `C = ${f(60 * r)} × ${f(y * z)}/${f(z - y)} = ${f(C)}`] };
    },
  },
  {
    id: 'alt', name: 'পালাক্রমে খোলা (A, B ভরে; C খালি, না থাকলে 0)', fields: [{ k: 'x', l: 'A ভরে (ঘণ্টা)', d: 3 }, { k: 'y', l: 'B ভরে (ঘণ্টা)', d: 4 }, { k: 'z', l: 'C খালি করে (ঘণ্টা, 0 = নেই)', d: 6 }],
    run: ({ x, y, z }) => {
      if (!(x > 0 && y > 0) || z < 0) return null;
      const a = 1 / x, b = 1 / y, c = z ? 1 / z : 0, k = z ? 3 : 2, net = a + b - c;
      if (net <= 0) return null;
      let n = 0;
      while (n * net + a + b < 1 - 1e-9) n++;
      const lv = n * net, h = lv + a >= 1 - 1e-9 ? k * n + (1 - lv) / a : k * n + 1 + (1 - lv - a) / b;
      return { ans: `${f(h)} ঘণ্টা`, steps: [`এক চক্রে (${k} ঘণ্টা) নিট = ${f(net)} অংশ`, `${n} চক্র (${k * n} ঘণ্টা) পর ভরা = ${f(lv)}`, lv + a >= 1 - 1e-9 ? `এরপর A: ${f((1 - lv) / a)} ঘণ্টা` : `A 1 ঘণ্টা, তারপর B: ${f((1 - lv - a) / b)} ঘণ্টা`, `মোট = ${f(h)} ঘণ্টা`] };
    },
  },
];

const notes = {
  concept: [
    'নল ও চৌবাচ্চা = সময় ও কাজের অঙ্ক: ট্যাঙ্ক ভরা = কাজ, নল = কর্মী। X ঘণ্টায় ভরলে 1 ঘণ্টায় 1/X অংশ।',
    'ভরার নল (inlet) ধনাত্মক কাজ, খালির নল/ছিদ্র (outlet/leak) ঋণাত্মক কাজ।',
    'LCM পদ্ধতি: ধারণক্ষমতা = সব সময়ের LCM একক → প্রতিটি নলের হার পূর্ণসংখ্যা; নিট হার = ভরার হার যোগ − খালির হার যোগ।',
    'নিট হার ঋণাত্মক হলে ট্যাঙ্ক খালি হচ্ছে — তখন ট্যাঙ্কে যতটা জল আছে সেটাই "কাজ"।',
    'লিটার দিলে আগে সব হার একই এককে (লিটার/ঘণ্টা বা লিটার/মিনিট) আনো, তারপর ধারণক্ষমতা C ধরে সমীকরণ।',
    'নল মাঝপথে খোলা/বন্ধ হলে সময়রেখা ভাগ করো: কোন সময়ে কোন নল চলছিল।',
    'পালাক্রমে খোলায় এক চক্রের নিট জল দেখো, কিন্তু শেষ চক্রে খালির নল খোলার আগেই ট্যাঙ্ক ভরে যেতে পারে।',
    'সময় = ধারণক্ষমতা ÷ দক্ষতা — ট্যাঙ্ক বড় হলে সময় বাড়ে, নল দুর্বল হলে সময় বাড়ে।',
    'MCQ-তে উত্তর বসিয়ে যাচাই প্রায়ই দ্বিঘাত সমাধানের চেয়ে দ্রুত।',
  ],
  patterns: [
    {
      name: 'দুই নল একসাথে ভরে',
      identify: 'দেখলেই বুঝবে: "pipe A fills in x and pipe B in y; both opened together"।',
      method: ['ধারণক্ষমতা = LCM(x, y)', 'হার যোগ', 'সময় = ধারণক্ষমতা ÷ নিট হার'],
      shortcut: 'T = xy/(x + y)',
      ex: { q: 'A 20 মিনিটে, B 30 মিনিটে ট্যাঙ্ক ভরে। একসাথে?', steps: ['ধারণক্ষমতা 60; A = 3, B = 2', 'নিট 5', 'সময় = 12 মিনিট'] },
      types: ['two'],
    },
    {
      name: 'একটি ভরে, একটি খালি করে (বা আংশিক ভরা পর্যন্ত)',
      identify: 'দেখলেই বুঝবে: "one pipe fills in x, another empties in y; both opened" — কখনো "to fill 2/3 of the tank"।',
      method: ['ধারণক্ষমতা = LCM(x, y)', 'নিট = ভরা − খালি', 'পুরো বা চাওয়া অংশ ÷ নিট'],
      shortcut: 'T = xy/(y − x)',
      ex: { q: 'একটি নল 8 ঘণ্টায় ভরে, আরেকটি 12 ঘণ্টায় খালি করে। একসাথে খুললে ট্যাঙ্কের 2/3 কত ঘণ্টায় ভরবে?', steps: ['ধারণক্ষমতা 24; +3, −2 → নিট 1', '2/3 অংশ = 16 একক', 'সময় = 16 ঘণ্টা'] },
      types: ['fillempty'],
    },
    {
      name: 't সময়ে কত অংশ ভরল',
      identify: 'দেখলেই বুঝবে: "both opened for t hours; what part of the tank is filled"।',
      method: ['t × (নিট হার)', 'ধারণক্ষমতা দিয়ে ভাগ', 'সরল ভগ্নাংশ'],
      ex: { q: 'A 12, B 18 ঘণ্টায় ভরে। 3 ঘণ্টা খোলা থাকলে কত অংশ ভরবে?', steps: ['ধারণক্ষমতা 36; নিট 3 + 2 = 5', '3 ঘণ্টায় 15', 'অংশ = 15/36 = 5/12'] },
      types: ['part'],
    },
    {
      name: 'অংশ ভরা থেকে বাকি সময়',
      identify: 'দেখলেই বুঝবে: "a pipe fills p/q of the tank in t minutes; how much more time to fill the rest"।',
      method: ['পুরো সময় = t × q/p', 'বাকি = পুরো − t'],
      trap: '"আর কত" চাইলে পুরো সময় দিয়ে দেওয়া।',
      ex: { q: 'একটি নল 8 মিনিটে 2/5 অংশ ভরে। বাকিটা ভরতে আর কত মিনিট?', steps: ['পুরো = 8 × 5/2 = 20', 'বাকি = 20 − 8', '= 12 মিনিট'] },
      types: ['fracfill'],
    },
    {
      name: 'একটি নল k গুণ দ্রুত',
      identify: 'দেখলেই বুঝবে: "one pipe fills k times as fast as the other; together they take T"।',
      method: ['হার k : 1', 'ধারণক্ষমতা = (k + 1) × T', 'ধীর = ধারণক্ষমতা ÷ 1, দ্রুত = ÷ k'],
      ex: { q: 'একটি নল অন্যটির 3 গুণ দ্রুত; একসাথে 18 মিনিটে ভরে। ধীর নল একা?', steps: ['হার 3 : 1 → ধারণক্ষমতা = 4 × 18 = 72', 'ধীর = 72 ÷ 1', '= 72 মিনিট'] },
      types: ['faster'],
    },
    {
      name: 'একই রকম n নল',
      identify: 'দেখলেই বুঝবে: "n pipes of the same type fill in t; how long for m pipes / how many pipes for t₂"।',
      method: ['নল × সময় = স্থির', 'নতুন সময় = n t ÷ m', 'বা নল = n t ÷ t₂'],
      trap: 'সরল অনুপাতে গুণ করা।',
      ex: { q: '6টি একই নল 20 ঘণ্টায় ভরে। 4টি নলে কত সময়?', steps: ['6 × 20 = 120 নল-ঘণ্টা', '120 ÷ 4', '= 30 ঘণ্টা'] },
      types: ['npipes'],
    },
    {
      name: 'ভিন্ন দক্ষতার নল, ভিন্ন মাপের ট্যাঙ্ক',
      identify: 'দেখলেই বুঝবে: "another pipe working at one-third the efficiency fills a tank of 50% capacity"।',
      method: ['সময় = ধারণক্ষমতা ÷ দক্ষতা', 'নতুন সময় = পুরনো × (ধারণক্ষমতার গুণ) ÷ (দক্ষতার গুণ)'],
      ex: { q: 'একটি নল 12 ঘণ্টায় ভরে। তার 1/3 দক্ষতার নল অর্ধেক মাপের ট্যাঙ্ক কত ঘণ্টায় ভরবে?', steps: ['সময় = 12 × (1/2) ÷ (1/3)', '= 12 × 1/2 × 3', '= 18 ঘণ্টা'] },
      types: ['effcap'],
    },
    {
      name: 'লিটার/মিনিট হারে ভরা',
      identify: 'দেখলেই বুঝবে: হার লিটারে দেওয়া (litres per minute) ও ধারণক্ষমতা লিটারে।',
      method: ['নিট লিটার/মিনিট = যোগ − বিয়োগ', 'সময় = ধারণক্ষমতা ÷ নিট হার'],
      ex: { q: 'দুটি কল মিনিটে 12 ও 8 লিটার ঢালে; ট্যাঙ্ক 600 লিটারের। একসাথে কত মিনিটে ভরবে?', steps: ['নিট = 20 লিটার/মিনিট', '600 ÷ 20', '= 30 মিনিট'] },
      types: ['litres'],
    },
    {
      name: 'ছিদ্র (leak) কত সময়ে খালি করে',
      identify: 'দেখলেই বুঝবে: "pipe fills in x hours; due to a leak it takes y hours (or t hours more)"।',
      method: ['ধারণক্ষমতা = LCM(x, y)', 'ছিদ্রের হার = নলের হার − নিট হার', 'ছিদ্র একা = ধারণক্ষমতা ÷ ছিদ্রের হার'],
      shortcut: 'Leak time = xy/(y − x)',
      trap: '"t hours more" দিলে y = x + t নিতে ভুলে যাওয়া।',
      ex: { q: 'একটি নল 8 ঘণ্টায় ভরে; ছিদ্রের জন্য লাগে 10 ঘণ্টা। ছিদ্র একা ভরা ট্যাঙ্ক কত ঘণ্টায় খালি করবে?', steps: ['ধারণক্ষমতা 40; নল 5, নিট 4', 'ছিদ্র = 1 একক/ঘণ্টা', '40 ঘণ্টা'] },
      types: ['leak'],
    },
    {
      name: 'দুই নল ভরে, একটি খালি করে',
      identify: 'দেখলেই বুঝবে: "A and B fill in x and y hours, C empties in z hours; all opened together"।',
      method: ['ধারণক্ষমতা = LCM(x, y, z)', 'নিট = A + B − C', 'সময় = ধারণক্ষমতা ÷ নিট'],
      ex: { q: 'A 10, B 15 ঘণ্টায় ভরে, C 12 ঘণ্টায় খালি করে। তিনটে একসাথে?', steps: ['ধারণক্ষমতা 60; +6, +4, −5', 'নিট 5', '60 ÷ 5 = 12 ঘণ্টা'] },
      types: ['three'],
    },
    {
      name: 'আংশিক ভরা ট্যাঙ্ক খালি/ভরা',
      identify: 'দেখলেই বুঝবে: "the tank is 1/3 full; both pipes opened — how long to empty/fill it"।',
      method: ['নিট হার ও তার চিহ্ন দেখো', 'খালি হলে কাজ = এখনকার জল; ভরলে কাজ = বাকি অংশ', 'কাজ ÷ |নিট|'],
      ex: { q: 'ট্যাঙ্ক 1/3 ভরা। A 10 ঘণ্টায় ভরে, B 6 ঘণ্টায় খালি করে। দুটো খুললে কত সময়ে খালি হবে?', steps: ['ধারণক্ষমতা 30; নিট 3 − 5 = −2 (খালি হচ্ছে)', 'এখন জল = 10', '10 ÷ 2 = 5 ঘণ্টা'] },
      types: ['half'],
    },
    {
      name: 'কিছুক্ষণ পর একটি নল বন্ধ',
      identify: 'দেখলেই বুঝবে: "both opened; after t hours pipe B is closed; total time"।',
      method: ['t সময়ে একসাথে কত ভরল', 'বাকি ÷ খোলা নলের হার', 'মোট = t + সেই সময়'],
      ex: { q: 'A 10, B 15 ঘণ্টায় ভরে; 3 ঘণ্টা পর B বন্ধ। মোট কত ঘণ্টায় ভরবে?', steps: ['ধারণক্ষমতা 30; 3 ঘণ্টায় 15', 'বাকি 15 ÷ 3 = 5', 'মোট = 8 ঘণ্টা'] },
      types: ['closed'],
    },
    {
      name: 'দ্বিতীয় নল পরে খোলা',
      identify: 'দেখলেই বুঝবে: "pipe A is opened first, pipe B is opened t minutes later"।',
      method: ['প্রথম t সময়ে A একা', 'বাকি ÷ (A + B)', 'মোট = t + সেই সময়'],
      ex: { q: 'A 20, B 30 মিনিটে ভরে। A খোলার 5 মিনিট পর B খোলা হলো। মোট সময়?', steps: ['ধারণক্ষমতা 60; 5 মিনিটে A = 15', 'বাকি 45 ÷ 5 = 9', 'মোট = 14 মিনিট'] },
      types: ['later'],
    },
    {
      name: 'ভরার k সময় আগে নল বন্ধ',
      identify: 'দেখলেই বুঝবে: "pipe B is closed k minutes before the tank is full"।',
      method: ['মোট T: A চলে T, B চলে T − k', 'A·T + B(T − k) = ধারণক্ষমতা', 'T বের করো'],
      shortcut: 'T = (L + kB)/(A + B)',
      ex: { q: 'A 10, B 15 ঘণ্টায় ভরে; ভরার 5 ঘণ্টা আগে B বন্ধ। মোট সময়?', steps: ['ধারণক্ষমতা 30; 3T + 2(T − 5) = 30', '5T = 40', 'T = 8 ঘণ্টা'] },
      types: ['closebefore'],
    },
    {
      name: 'ছিদ্র পরে বন্ধ করা',
      identify: 'দেখলেই বুঝবে: "a leak was found after t hours and sealed; when will the tank be full"।',
      method: ['প্রথম t সময়ে নিট (ছিদ্রসহ) ভরা', 'বাকি ÷ ছিদ্র ছাড়া হার', 'মোট সময় যোগ'],
      ex: { q: 'A 10, B 15 ঘণ্টায় ভরে; ছিদ্র 20 ঘণ্টায় খালি করে। 4 ঘণ্টা পর ছিদ্র বন্ধ। মোট সময়?', steps: ['ধারণক্ষমতা 60; নিট 6 + 4 − 3 = 7 → 4 ঘণ্টায় 28', 'বাকি 32 ÷ 10 = 3.2 ঘণ্টা', 'মোট = 7.2 ঘণ্টা'] },
      types: ['leakfix'],
    },
    {
      name: 'ঘড়ির সময়ে নল খোলা',
      identify: 'দেখলেই বুঝবে: "pipe A opened at 9 a.m., pipe B at 10 a.m.; at what time will the tank be full"।',
      method: ['শুধু A চলার সময়ে কতটা ভরল', 'বাকি ÷ (A + B) → ঘণ্টা-মিনিটে', 'শুরুর সময়ের সাথে মোট সময় যোগ'],
      trap: 'ভগ্নাংশ ঘণ্টাকে মিনিটে না বদলে ঘড়িতে বসানো (1.4 ঘণ্টা = 1 ঘণ্টা 24 মিনিট)।',
      ex: { q: 'A 6 ঘণ্টায়, B 3 ঘণ্টায় ভরে। A সকাল 9টায়, B সকাল 10টায় খোলা হলো। কখন ভরবে?', steps: ['ধারণক্ষমতা 6; 1 ঘণ্টায় A = 1', 'বাকি 5 ÷ 3 = 1 ঘণ্টা 40 মিনিট', 'ভরবে 11:40 a.m.'] },
      types: ['clock'],
    },
    {
      name: 'জোড়া নলের সময়',
      identify: 'দেখলেই বুঝবে: "A and B fill in p, B and C in q, A and C in r"।',
      method: ['ধারণক্ষমতা = LCM(p, q, r)', 'তিন জোড়ার হার যোগ ÷ 2 = A + B + C', 'একটি নল = মোট − বিপরীত জোড়া'],
      ex: { q: 'A+B 10, B+C 12, A+C 15 ঘণ্টায় ভরে। তিনটে একসাথে?', steps: ['ধারণক্ষমতা 60; জোড়া 6, 5, 4', 'A + B + C = 15 ÷ 2 = 7.5', '60 ÷ 7.5 = 8 ঘণ্টা'] },
      types: ['pairs'],
    },
    {
      name: 'একা নিলে x ও y বেশি (√xy)',
      identify: 'দেখলেই বুঝবে: "A alone takes x minutes more and B alone y minutes more than both together"।',
      method: ['একসাথের সময় T = √(xy)', 'A = T + x, B = T + y'],
      ex: { q: 'একা খুললে A 16 মিনিট ও B 25 মিনিট বেশি নেয়। A একা কত মিনিটে ভরে?', steps: ['T = √(16 × 25) = 20', 'A = 20 + 16', '= 36 মিনিট'] },
      types: ['sqrt'],
    },
    {
      name: 'দুই নল পালাক্রমে 1 ঘণ্টা করে',
      identify: 'দেখলেই বুঝবে: "opened alternately for 1 hour each, starting with A"।',
      method: ['2 ঘণ্টার চক্রে A + B', 'পূর্ণ চক্র যতটা সম্ভব', 'বাকিটা আগে A, দরকার হলে B — ভগ্নাংশ ঘণ্টায়'],
      ex: { q: 'A 4, B 6 ঘণ্টায় ভরে; পালা করে 1 ঘণ্টা, A আগে। কত ঘণ্টায় ভরবে?', steps: ['ধারণক্ষমতা 12; চক্রে 3 + 2 = 5 → 2 চক্রে (4 ঘণ্টা) 10', 'বাকি 2; A: 2/3 ঘণ্টা', 'মোট = 4⅔ ঘণ্টা'] },
      types: ['alt'],
    },
    {
      name: 'তিন নল পালাক্রমে (একটি খালি করে)',
      identify: 'দেখলেই বুঝবে: "pipes A, B (fill) and C (empty) opened one after another for 1 hour each"।',
      method: ['চক্রের নিট = A + B − C', 'যে চক্রে A + B দিয়েই ভরে যায় তার আগের চক্র পর্যন্ত গোনো', 'শেষে A, তারপর B — C আর খোলে না'],
      trap: 'ধারণক্ষমতা ÷ নিট × 3 করা — শেষ চক্রে C খোলার আগেই ট্যাঙ্ক ভরে।',
      ex: { q: 'A 6, B 4 ঘণ্টায় ভরে, C 12 ঘণ্টায় খালি করে; A, B, C ক্রমে 1 ঘণ্টা করে। কত ঘণ্টায় ভরবে?', steps: ['ধারণক্ষমতা 12; +2, +3, −1 → চক্রে নিট 4', '2 চক্র (6 ঘণ্টা) পর 8; A → 10', 'B: 2/3 ঘণ্টা → মোট 7⅔ ঘণ্টা'] },
      types: ['alt3'],
    },
    {
      name: 'প্রবেশ নল লিটারে: ধারণক্ষমতা',
      identify: 'দেখলেই বুঝবে: "outlet empties in x hours; with inlet letting in r litres/min it takes y hours"।',
      method: ['প্রবেশ নল ঘণ্টায় = r × 60', 'C/x − 60r = C/y', 'C = 60r × xy/(y − x)'],
      ex: { q: 'নির্গম নল 6 ঘণ্টায় খালি করে; মিনিটে 4 লিটারের প্রবেশ নল খোলা থাকলে লাগে 8 ঘণ্টা। ধারণক্ষমতা?', steps: ['প্রবেশ = 240 লিটার/ঘণ্টা', 'C(1/6 − 1/8) = 240 → C/24 = 240', 'C = 5,760 লিটার'] },
      types: ['cap'],
    },
    {
      name: 'বর্জ্য নল লিটার/মিনিটে: ধারণক্ষমতা',
      identify: 'দেখলেই বুঝবে: "two pipes fill in x and y hours; a waste pipe drains r litres/min; all together fill in T hours"।',
      method: ['বর্জ্য ঘণ্টায় = 60r', 'C/x + C/y − 60r = C/T', 'C বের করো'],
      ex: { q: 'A 12, B 15 ঘণ্টায় ভরে; বর্জ্য নল মিনিটে 3 লিটার বের করে; তিনটে খুললে 20 ঘণ্টায় ভরে। ধারণক্ষমতা?', steps: ['বর্জ্য = 180 লিটার/ঘণ্টা', 'C(5 + 4 − 3)/60 = 180 → C/10 = 180', 'C = 1,800 লিটার'] },
      types: ['capdrain'],
    },
    {
      name: 'তৃতীয় নল বন্ধ করার পর তার একার সময়',
      identify: 'দেখলেই বুঝবে: "A, B, C together fill in T; after t hours C is closed and A, B finish in s hours; C alone?"।',
      method: ['ধারণক্ষমতা ধরো (T-এর গুণিতক)', 't ঘণ্টায় ভরা, বাকি থেকে A + B-র হার', 'C = (A + B + C) − (A + B)'],
      ex: { q: 'A, B, C একসাথে 6 ঘণ্টায় ভরে; 2 ঘণ্টা পর C বন্ধ, A ও B বাকিটা 7 ঘণ্টায় ভরে। C একা?', steps: ['ধারণক্ষমতা 42; একসাথে 7/ঘণ্টা → 2 ঘণ্টায় 14', 'A + B = 28 ÷ 7 = 4', 'C = 3 → 42 ÷ 3 = 14 ঘণ্টা'] },
      types: ['findC'],
    },
    {
      name: 'একটি নল d মিনিট দ্রুত (দ্বিঘাত)',
      identify: 'দেখলেই বুঝবে: "one pipe fills d minutes faster than the other; together T minutes"।',
      method: ['1/x + 1/(x + d) = 1/T', 'x² + (d − 2T)x − dT = 0', 'ধনাত্মক মূল বা option বসাও'],
      ex: { q: 'একটি নল অন্যটির চেয়ে 5 মিনিট আগে ভরে; একসাথে 6 মিনিট। ধীর নল একা?', steps: ['x² − 7x − 30 = 0', '(x − 10)(x + 3) = 0 → x = 10', 'ধীর = 15 মিনিট'] },
      types: ['diff'],
    },
    {
      name: 'নির্গম কল বালতি ভরে: ধারণক্ষমতা',
      identify: 'দেখলেই বুঝবে: "taps A, B, C fill a bucket of V litres in a, b, c minutes; all open, full tank empties in T minutes"।',
      method: ['প্রতি কলের হার = V ÷ সময়', 'মোট হার যোগ', 'ধারণক্ষমতা = মোট হার × T'],
      ex: { q: 'তিনটি কল 10 লিটারের বালতি যথাক্রমে 2, 3, 6 মিনিটে ভরে; সব খুললে ভরা ট্যাঙ্ক 30 মিনিটে খালি। ধারণক্ষমতা?', steps: ['হার 5 + 10/3 + 5/3 = 10 লিটার/মিনিট', '10 × 30', '= 300 লিটার'] },
    },
    {
      name: 'দিনে ভরে, রাতে কমে (কোন দিন ভরবে)',
      identify: 'দেখলেই বুঝবে: "reservoir gets p of capacity by day and loses q at night; on which day will it be full first"।',
      method: ['এক দিন-রাতের নিট = p − q', 'শেষ দিনে রাত আসার আগেই ভরে যায়', 'n দিন-রাত পরে জল + p ≥ পুরো → (n + 1)তম দিন'],
      trap: 'পুরো ÷ নিট করে ফেলা।',
      ex: { q: 'জলাধার দিনে 1/4 ভরে, রাতে 1/6 কমে। খালি থেকে শুরু করলে কোন দিন প্রথম ভরবে?', steps: ['ধারণক্ষমতা 12; দিনে +3, রাতে −2 → নিট 1', '9 দিন-রাত পরে 9; 10ম দিনে 9 + 3 = 12', '10ম দিনে ভরবে'] },
    },
  ],
  mistakes: [
    'খালির নল/ছিদ্রকে যোগ করা — ওটা বিয়োগ হবে।',
    'দুই নলের সময় যোগ বা গড় করা — যোগ হয় হার।',
    '"আর কত সময়" প্রশ্নে মোট সময় উত্তর দেওয়া।',
    'লিটার/মিনিটকে ঘণ্টায় বদলাতে (× 60) ভুলে যাওয়া।',
    'নিট হার ঋণাত্মক হলে ট্যাঙ্ক খালি হচ্ছে — সেটা খেয়াল না করে "ভরবে" ধরে নেওয়া।',
    'আংশিক ভরা ট্যাঙ্কে পুরো ধারণক্ষমতাকে কাজ ধরা।',
    'পালাক্রমে খোলায় শেষ চক্রেও খালির নল চালু ধরা।',
    '"ছিদ্রের জন্য t ঘণ্টা বেশি" দিলে মোট সময় x + t নিতে ভুলে যাওয়া।',
    'n নলের অঙ্কে নল বেশি হলে সময় কম — সরল অনুপাতে গুণ করা।',
    'ঘড়ির অঙ্কে ভগ্নাংশ ঘণ্টাকে মিনিটে না বদলানো।',
  ],
  revise: [
    'Two inlets: T = xy/(x + y)',
    'Inlet x, outlet y (y > x): T = xy/(y − x)',
    'Leak: fills in x, with leak in y → leak empties in xy/(y − x)',
    'Capacity = LCM of times; Net rate = Σ inlets − Σ outlets',
    'Pipes × Time = constant (identical pipes)',
    'Time = Capacity ÷ Efficiency → T₂ = T₁ × (C₂/C₁) ÷ (E₂/E₁)',
    'Closed k before full: T = (L + kB)/(A + B)',
    'Pairs: A + B + C = (sum of pair rates)/2',
    'Extra x, y over together: T = √(xy)',
    'Litres: convert L/min × 60 = L/hour',
    'Outlet x, inlet r L/min, together y: C = 60r × xy/(y − x)',
    'Alternate pipes: full cycles first, then stop as soon as the tank is full',
    'Partly full tank: work = water present (to empty) or remaining part (to fill)',
    'Day-night reservoir: full on day n + 1 when n × net + day gain ≥ full',
  ],
};

export default { id: 'pipes', icon: '⛲', en: 'Pipes & Cisterns', bn: 'নল ও চৌবাচ্চা', color: '#0284c7', types, lessons, calcs, notes };
