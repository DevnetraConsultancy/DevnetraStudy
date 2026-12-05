import { ri, pick, gcd, fmt as f, mk as mk0, mkS } from '../util.js';

// integer answers get integer distractors (a stray decimal would give the answer away)
// distractors closer than 0.1 to the answer are dropped (they look like the same value)
const mk = (o) => mk0({ ...o, wrong: (Number.isInteger(o.ans) ? (o.wrong || []).map(Math.round) : o.wrong || []).filter((w) => Math.abs(w - o.ans) >= 0.1) });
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
const LCMWHY = 'ভগ্নাংশ এড়াতে মোট কাজকে এমন একটা সংখ্যা (একক) ধরি যেটা সবার দিন দিয়ে ভাগ যায় — তাহলে প্রত্যেকের দৈনিক কাজ (efficiency) পূর্ণসংখ্যা হয়।';

const lcm = (a, b) => (a / gcd(a, b)) * b;
const lcmA = (...a) => a.reduce(lcm, 1);
// "total work" line: say LCM only when L really is the LCM, else say L is a common multiple
const TW = (L, ...d) => (lcmA(...d) === L ? `LCM(${d.join(', ')}) = ${L}` : `${L} (${d.join(', ')} সবকটা দিয়েই ${L} ভাগ যায়, তাই এটাকে মোট কাজ ধরা চলে)`);
const rt = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}`; };
const fr = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
// k distinct integer efficiencies; total work L is a multiple of every value returned by need(e)
function team(k, need, MAX = 180, hi = 9) {
  for (;;) {
    const e = Array.from({ length: k }, () => ri(1, hi));
    if (new Set(e).size < k) continue;
    const base = lcmA(...need(e));
    if (base > MAX) continue;
    return { e, L: base * ri(1, Math.floor(MAX / base)) };
  }
}
const lcmLine = (days, names) => {
  const W = lcmA(...days), eff = days.map((d) => W / d);
  return { W, eff, lines: [`মোট কাজ = LCM(${days.join(', ')}) = ${W} একক`, `দৈনিক কাজ: ${names.map((n, i) => `${n} = ${W}/${days[i]} = ${eff[i]}`).join(', ')}`] };
};

const types = [
  {
    id: 'together', lvl: 1, bn: 'A ও B একসাথে',
    gen() {
      const { e: [a, b], L } = team(2, (e) => [e[0], e[1], e[0] + e[1]]), X = L / a, Y = L / b, T = L / (a + b);
      const { W, eff: [ea, eb], lines } = lcmLine([X, Y], ['A', 'B']);
      return mk({
        en: Math.random() < 0.5 ? `A can do a piece of work in ${X} days and B can do it in ${Y} days. In how many days can they finish it working together?` : `Working alone, A takes ${X} days and B takes ${Y} days to complete a job. How long will they take if they work together?`,
        bn: `A একটি কাজ ${X} দিনে এবং B সেটি ${Y} দিনে করতে পারে। দুজনে একসাথে কাজটি কত দিনে শেষ করবে?`,
        ans: T, wrong: [(X + Y) / 2, X + Y, Math.abs(X - Y)],
        steps: [...lines, `একসাথে দৈনিক = ${ea} + ${eb} = ${ea + eb}`, `সময় = ${W} ÷ ${ea + eb} = ${T} দিন`],
        trick: `শর্টকাট: XY/(X + Y) = ${X * Y}/${X + Y} = ${T}। একসাথে সময় সবসময় দুজনের কম সময়ের চেয়েও কম।`,
        explain: XP({
          g: `A একা কাজটি ${X} দিনে শেষ করে, B একা ${Y} দিনে শেষ করে।`,
          find: 'দুজনে একসাথে কাজ করলে কত দিনে কাজটি শেষ হবে।',
          rule: `একসাথে কাজ করলে "দিন" যোগ হয় না, যোগ হয় প্রতিদিন কতটা কাজ হয় (efficiency)। ${LCMWHY} Formula: Efficiency = Total work ÷ Days, Time = Total work ÷ (মিলিত efficiency)।`,
          s: [`মোট কাজ = LCM(${X}, ${Y}) = ${W} একক (ধরো কাজটা ${W}টা ইট গাঁথা)।`, `A ${X} দিনে ${W} একক করে, তাই 1 দিনে করে ${W} ÷ ${X} = ${ea} একক।`, `B ${Y} দিনে ${W} একক করে, তাই 1 দিনে করে ${W} ÷ ${Y} = ${eb} একক।`, `দুজনে একসাথে 1 দিনে করে ${ea} + ${eb} = ${ea + eb} একক।`, `${W} একক শেষ করতে লাগবে ${W} ÷ ${ea + eb} = ${T} দিন।`],
          ans: `${f(T)} দিন`,
          chk: `${T} দিনে A করে ${T} × ${ea} = ${T * ea}, B করে ${T} × ${eb} = ${T * eb}; মোট ${T * ea + T * eb} = ${W} একক = পুরো কাজ ✓। উত্তর দ্রুততম জনের ${Math.min(X, Y)} দিনের চেয়েও কম — এটাই হওয়ার কথা।`,
          trap: `দিন দুটো যোগ করে ${X + Y} বা গড় করে ${f((X + Y) / 2)} লেখা — ভুল, কারণ দুজন মিলে কাজ করলে সময় কমে, বাড়ে না।`,
          fast: `XY/(X + Y) = (${X} × ${Y})/(${X} + ${Y}) = ${X * Y}/${X + Y} = ${T} দিন।`,
        }),
      });
    },
  },
  {
    id: 'alone', lvl: 1, bn: 'একসাথে থেকে একার সময়',
    gen() {
      const { e: [a, b], L } = team(2, (e) => [e[0], e[1], e[0] + e[1]]), X = L / a, Y = L / b, T = L / (a + b);
      const W = lcm(X, T), et = W / T, ea = W / X, eb = et - ea;
      return mk({
        en: Math.random() < 0.5 ? `A and B together can complete a work in ${T} days. A alone can complete it in ${X} days. In how many days can B alone complete it?` : `Working together, A and B finish a job in ${T} days. If A alone needs ${X} days for it, how many days will B alone need?`,
        bn: `A ও B একসাথে একটি কাজ ${T} দিনে শেষ করে। A একা কাজটি ${X} দিনে শেষ করে। B একা কত দিনে শেষ করবে?`,
        ans: Y, wrong: [X - T, X + T, 2 * T],
        steps: [`মোট কাজ = LCM(${T}, ${X}) = ${W} একক`, `(A + B) দৈনিক = ${W}/${T} = ${et}, A দৈনিক = ${W}/${X} = ${ea}`, `B দৈনিক = ${et} − ${ea} = ${eb}`, `B একা = ${W} ÷ ${eb} = ${Y} দিন`],
        trick: `শর্টকাট: XT/(X − T) = ${X * T}/${X - T} = ${Y}। দিন বিয়োগ (${X} − ${T}) করা ভুল — দৈনিক কাজ বিয়োগ করতে হয়।`,
        explain: XP({
          g: `A ও B একসাথে কাজটি ${T} দিনে শেষ করে; A একা করলে লাগে ${X} দিন।`,
          find: 'B একা কাজটি কত দিনে শেষ করবে।',
          rule: `দুজনের মিলিত দৈনিক কাজ = A-র দৈনিক + B-র দৈনিক। তাই মিলিত দৈনিক কাজ থেকে A-র দৈনিক কাজ বাদ দিলে B-র দৈনিক কাজ পাব। ${LCMWHY}`,
          s: [`মোট কাজ = LCM(${T}, ${X}) = ${W} একক।`, `A ও B মিলে 1 দিনে = ${W} ÷ ${T} = ${et} একক।`, `A একা 1 দিনে = ${W} ÷ ${X} = ${ea} একক।`, `B-র দৈনিক = ${et} − ${ea} = ${eb} একক (মিলিত কাজ থেকে A-র ভাগ সরালাম)।`, `B একা সময় = ${W} ÷ ${eb} = ${Y} দিন।`],
          ans: `${f(Y)} দিন`,
          chk: `A ${X} দিন, B ${Y} দিন হলে একসাথে = ${X} × ${Y}/(${X} + ${Y}) = ${X * Y}/${X + Y} = ${T} দিন — প্রশ্নের সাথে মিলেছে ✓`,
          trap: `দিন বিয়োগ করে ${X} − ${T} = ${X - T} লেখা — ভুল, কারণ দিন নয়, দৈনিক কাজ বিয়োগ হয়।`,
          fast: `B = XT/(X − T) = (${X} × ${T})/(${X} − ${T}) = ${X * T}/${X - T} = ${Y} দিন।`,
        }),
      });
    },
  },
  {
    id: 'eff', lvl: 1, bn: 'k গুণ দক্ষ',
    gen() {
      const k = pick([2, 3, 4]), T = k * ri(2, 20), W = T * (k + 1), askA = Math.random() < 0.5, ans = askA ? W / k : W, w = Math.random() < 0.5;
      return mk({
        en: `${w ? `A is ${k === 2 ? 'twice' : k === 3 ? 'thrice' : 'four times'} as efficient as B` : `B is only ${k === 2 ? 'half' : k === 3 ? 'one-third' : 'one-fourth'} as efficient as A`}. Together they can finish a work in ${T} days. In how many days can ${askA ? 'A' : 'B'} alone finish it?`,
        bn: `A, B-এর চেয়ে ${k} গুণ দক্ষ। দুজনে একসাথে একটি কাজ ${T} দিনে শেষ করে। ${askA ? 'A' : 'B'} একা কাজটি কত দিনে শেষ করবে?`,
        ans, wrong: askA ? [T * k, W, T / k] : [W / k, T * k, T * (k - 1)],
        steps: [`দক্ষতা A : B = ${k} : 1, একসাথে দৈনিক ${k + 1} একক`, `মোট কাজ = ${k + 1} × ${T} = ${W} একক`, `${askA ? 'A' : 'B'} দৈনিক ${askA ? k : 1} একক → সময় = ${W} ÷ ${askA ? k : 1} = ${ans} দিন`],
        trick: 'দক্ষতা k গুণ হলে সময় 1/k গুণ। দক্ষতাকেই দৈনিক কাজের একক ধরো।',
        explain: XP({
          g: `${w ? `A, B-এর চেয়ে ${k} গুণ দক্ষ` : `B-র দক্ষতা A-র মাত্র 1/${k} ভাগ`} — মানে B একদিনে যতটা কাজ করে, A একদিনে তার ${k} গুণ করে। দুজনে একসাথে কাজটি ${T} দিনে শেষ করে।`,
          find: `${askA ? 'A' : 'B'} একা কাজটি কত দিনে শেষ করবে।`,
          rule: 'দক্ষতা মানেই দৈনিক কাজ। তাই দক্ষতার অনুপাতটাকেই দৈনিক কাজের একক ধরে নেওয়া যায়। Work = Efficiency × Time দিয়ে আগে মোট কাজ বের করব, তারপর যার সময় চাই তার দৈনিক কাজ দিয়ে ভাগ করব।',
          s: [`B দৈনিক 1 একক কাজ করে ধরি, তাহলে A দৈনিক ${k} একক করে।`, `একসাথে দৈনিক = ${k} + 1 = ${k + 1} একক।`, `${T} দিন ধরে রোজ ${k + 1} একক, তাই মোট কাজ = ${k + 1} × ${T} = ${W} একক।`, `${askA ? 'A' : 'B'} একা দৈনিক ${askA ? k : 1} একক করে, তাই সময় = ${W} ÷ ${askA ? k : 1} = ${ans} দিন।`],
          ans: `${f(ans)} দিন`,
          chk: `A একা ${W / k} দিন, B একা ${W} দিন; একসাথে = ${W / k} × ${W}/(${W / k} + ${W}) = ${(W / k) * W}/${W / k + W} = ${T} দিন ✓`,
          trap: askA ? `${T} × ${k} = ${T * k} লেখা — একসাথের সময়কে সরাসরি গুণ করা যায় না; আগে মোট কাজ বের করতে হয়।` : `A-র সময় ${W / k} দিন লিখে ফেলা — B কম দক্ষ, তাই B-র সময় বেশি (${k} গুণ) হবে।`,
          fast: `${askA ? 'A' : 'B'} একা = একসাথের সময় × (মোট দক্ষতা ÷ নিজের দক্ষতা) = ${T} × ${k + 1}/${askA ? k : 1} = ${ans} দিন।`,
        }),
      });
    },
  },
  {
    id: 'wages', lvl: 1, bn: 'মজুরি ভাগ',
    gen() {
      const { e: [a, b], L } = team(2, (e) => [e[0], e[1]]), X = L / a, Y = L / b;
      const { W, eff: [ea, eb], lines } = lcmLine([X, Y], ['A', 'B']);
      const u = ri(1, Math.max(1, Math.floor(3000 / (ea + eb)))) * 10, P = (ea + eb) * u, askA = Math.random() < 0.5, ans = (askA ? ea : eb) * u;
      return mk({
        en: `A can do a work in ${X} days and B in ${Y} days. They work together and receive ₹${f(P)} for it. Find ${askA ? "A's" : "B's"} share.`,
        bn: `A একটি কাজ ${X} দিনে এবং B ${Y} দিনে করতে পারে। দুজনে একসাথে কাজটি করে ₹${f(P)} পেল। ${askA ? 'A' : 'B'}-এর ভাগ কত?`,
        ans, pre: '₹', wrong: [(P * (askA ? X : Y)) / (X + Y), P / 2, (askA ? eb : ea) * u],
        steps: [...lines, `মজুরি দৈনিক কাজের অনুপাতে: A : B = ${rt(ea, eb)}`, `${askA ? 'A' : 'B'}-এর ভাগ = ${f(P)} × ${askA ? ea : eb}/${ea + eb} = ₹${f(ans)}`],
        trick: 'একসাথে সমান দিন কাজ করলে মজুরি দক্ষতার অনুপাতে, অর্থাৎ দিনের উল্টো অনুপাতে। দিনের অনুপাতে ভাগ করা সবচেয়ে সাধারণ ভুল।',
        explain: XP({
          g: `A একা কাজটি ${X} দিনে, B একা ${Y} দিনে করে। দুজনে একসাথে কাজটি করে মোট ₹${f(P)} পেয়েছে।`,
          find: `${askA ? 'A' : 'B'}-এর ভাগে কত টাকা পড়বে।`,
          rule: 'মজুরি দেওয়া হয় যে যতটা কাজ করেছে সেই অনুপাতে। দুজনে একই কয়দিন একসাথে কাজ করেছে, তাই যে প্রতিদিন বেশি কাজ করে (বেশি efficiency) সে বেশি টাকা পায়। Share = Total × (নিজের efficiency)/(efficiency-র যোগফল)।',
          s: [`মোট কাজ = LCM(${X}, ${Y}) = ${W} একক।`, `A দৈনিক = ${W} ÷ ${X} = ${ea} একক, B দৈনিক = ${W} ÷ ${Y} = ${eb} একক।`, `করা কাজের অনুপাত A : B = ${ea} : ${eb}${rt(ea, eb) === `${ea} : ${eb}` ? '' : ` (= ${rt(ea, eb)})`}।`, `অনুপাতের মোট ভাগ = ${ea} + ${eb} = ${ea + eb}; 1 ভাগ = ${f(P)} ÷ ${ea + eb} = ₹${f(u)}।`, `${askA ? 'A' : 'B'}-এর ভাগ = ${askA ? ea : eb} × ${f(u)} = ₹${f(ans)}।`],
          ans: `₹${f(ans)}`,
          chk: `A ₹${f(ea * u)} + B ₹${f(eb * u)} = ₹${f(P)} ✓; যে কম দিনে কাজ শেষ করতে পারে (বেশি দক্ষ) সে-ই বেশি টাকা পেয়েছে ✓`,
          trap: `দিনের অনুপাতে (${X} : ${Y}) ভাগ করা — তাহলে ধীর কর্মী বেশি টাকা পেয়ে যায়, যা উল্টো। দিনের উল্টো অনুপাতে ভাগ হয়।`,
          fast: `A : B = 1/${X} : 1/${Y} = ${Y} : ${X} (দিনের উল্টো); ${askA ? 'A' : 'B'} = ${f(P)} × ${askA ? Y : X}/${X + Y} = ₹${f(ans)}।`,
        }),
      });
    },
  },
  {
    id: 'three', lvl: 2, bn: 'তিনজন একসাথে',
    gen() {
      const { e, L } = team(3, (e) => [...e, e[0] + e[1] + e[2]], 240), [X, Y, Z] = e.map((v) => L / v), T = L / (e[0] + e[1] + e[2]);
      const { W, eff, lines } = lcmLine([X, Y, Z], ['A', 'B', 'C']), s = eff[0] + eff[1] + eff[2];
      return mk({
        en: `A, B and C can do a work in ${X}, ${Y} and ${Z} days respectively. In how many days can they finish it working together?`,
        bn: `A, B ও C একটি কাজ যথাক্রমে ${X}, ${Y} ও ${Z} দিনে করতে পারে। তিনজনে একসাথে কাজটি কত দিনে শেষ করবে?`,
        ans: T, wrong: [(X + Y + Z) / 3, Math.min(X, Y, Z) / 3, 2 * T],
        steps: [...lines, `একসাথে দৈনিক = ${eff.join(' + ')} = ${s}`, `সময় = ${W} ÷ ${s} = ${T} দিন`],
        trick: 'দিনগুলোর গড় নেওয়া চলবে না — দৈনিক কাজ যোগ করতে হয়।',
        explain: XP({
          g: `A একা ${X} দিনে, B একা ${Y} দিনে, C একা ${Z} দিনে কাজটি শেষ করে।`,
          find: 'তিনজনে একসাথে কাজ করলে কত দিন লাগবে।',
          rule: `একসাথে কাজ করলে তিনজনের দৈনিক কাজ যোগ হয়। ${LCMWHY} Formula: Time = Total work ÷ (A + B + C-র দৈনিক কাজ)।`,
          s: [`মোট কাজ = LCM(${X}, ${Y}, ${Z}) = ${W} একক।`, `A দৈনিক = ${W} ÷ ${X} = ${eff[0]} একক।`, `B দৈনিক = ${W} ÷ ${Y} = ${eff[1]} একক।`, `C দৈনিক = ${W} ÷ ${Z} = ${eff[2]} একক।`, `তিনজনে মিলে দৈনিক = ${eff.join(' + ')} = ${s} একক।`, `সময় = ${W} ÷ ${s} = ${T} দিন।`],
          ans: `${f(T)} দিন`,
          chk: `${T} দিনে ${T} × ${s} = ${T * s} = ${W} একক = পুরো কাজ ✓; উত্তর সবচেয়ে দ্রুত জনের ${Math.min(X, Y, Z)} দিনের চেয়ে কম ✓`,
          trap: `দিনগুলোর গড় (${X} + ${Y} + ${Z})/3 = ${f((X + Y + Z) / 3)} লেখা — গড় নয়, দৈনিক কাজ যোগ করতে হয়।`,
          fast: `1 ÷ (1/${X} + 1/${Y} + 1/${Z}) = ${T} দিন।`,
        }),
      });
    },
  },
  {
    id: 'pairs', lvl: 2, bn: 'জোড়ায় জোড়ায় সময়',
    gen() {
      const { e: [a, b, c], L } = team(3, (e) => [e[0] + e[1], e[1] + e[2], e[2] + e[0], e[0] + e[1] + e[2], e[0]], 240);
      const p = L / (a + b), q = L / (b + c), r = L / (c + a), askT = Math.random() < 0.5;
      let W = lcmA(p, q, r);
      if ((W / p + W / q + W / r) % 2) W *= 2;
      const sAB = W / p, sBC = W / q, sCA = W / r, tot = (sAB + sBC + sCA) / 2, eA = tot - sBC, ans = askT ? W / tot : W / eA;
      return mk({
        en: `${Math.random() < 0.5 ? `A and B can do a work in ${p} days, B and C in ${q} days, and C and A in ${r} days.` : `A and B together finish a job in ${p} days, B and C together in ${q} days, and A and C together in ${r} days.`} In how many days can ${askT ? 'A, B and C together' : 'A alone'} finish it?`,
        bn: `A ও B একটি কাজ ${p} দিনে, B ও C ${q} দিনে এবং C ও A ${r} দিনে করতে পারে। ${askT ? 'A, B ও C একসাথে' : 'A একা'} কাজটি কত দিনে করবে?`,
        ans, wrong: askT ? [(p + q + r) / 3, 2 * ans, (p + q + r) / 2] : [W / tot, 2 * (W / tot), q],
        steps: [`মোট কাজ = ${W} একক (LCM থেকে)`, `দৈনিক: A+B = ${sAB}, B+C = ${sBC}, C+A = ${sCA}`, `2(A + B + C) = ${sAB + sBC + sCA} → A + B + C = ${tot}`, ...(askT ? [`একসাথে সময় = ${W} ÷ ${tot} = ${ans} দিন`] : [`A = (A + B + C) − (B + C) = ${tot} − ${sBC} = ${eA}`, `A একা = ${W} ÷ ${eA} = ${ans} দিন`])],
        trick: 'তিন জোড়ার দৈনিক কাজ যোগ করলে প্রত্যেকে দুবার গোনা হয় — তাই 2 দিয়ে ভাগ।',
        explain: XP({
          g: `A + B মিলে ${p} দিনে, B + C মিলে ${q} দিনে, C + A মিলে ${r} দিনে কাজটি করে।`,
          find: askT ? 'A, B, C তিনজনে একসাথে কত দিনে করবে।' : 'A একা কত দিনে করবে।',
          rule: 'তিনটে জোড়ার দৈনিক কাজ যোগ করলে A, B, C প্রত্যেকে দুবার করে গোনা হয়, তাই যোগফল = 2(A + B + C)। অর্ধেক করলে তিনজনের মিলিত দৈনিক কাজ পাই। A একা চাইলে মিলিত থেকে (B + C) বাদ দিলেই A থাকে।',
          s: [`LCM(${p}, ${q}, ${r}) = ${lcmA(p, q, r)}${W !== lcmA(p, q, r) ? `; পরে 2 দিয়ে ভাগ করতে হবে আর যোগফল বিজোড় আসছে, তাই 2 দিয়ে গুণ করে মোট কাজ ${W} একক ধরি` : `, তাই মোট কাজ ${W} একক ধরি`}।`, `A + B দৈনিক = ${W} ÷ ${p} = ${sAB}, B + C = ${W} ÷ ${q} = ${sBC}, C + A = ${W} ÷ ${r} = ${sCA} একক।`, `তিনটে যোগ: ${sAB} + ${sBC} + ${sCA} = ${sAB + sBC + sCA} = 2(A + B + C)।`, `A + B + C = ${sAB + sBC + sCA} ÷ 2 = ${tot} একক/দিন।`, ...(askT ? [`তিনজনে একসাথে = ${W} ÷ ${tot} = ${f(ans)} দিন।`] : [`A = (A + B + C) − (B + C) = ${tot} − ${sBC} = ${eA} একক/দিন।`, `A একা = ${W} ÷ ${eA} = ${f(ans)} দিন।`])],
          ans: `${f(ans)} দিন`,
          chk: askT ? `${f(ans)} দিন সবচেয়ে দ্রুত জোড়ার ${Math.min(p, q, r)} দিনের চেয়ে কম — তিনজন দুজনের চেয়ে তাড়াতাড়ি করবে ✓` : `A (${eA}) + B + C (${sBC}) = ${eA + sBC} = A + B + C (${tot}) ✓`,
          trap: `2 দিয়ে ভাগ করতে ভুলে গেলে A + B + C = ${sAB + sBC + sCA} ধরা হয় আর উত্তর ভুল আসে; জোড়ার দিনগুলোর গড় নেওয়াও ভুল।`,
          fast: `2/T = 1/${p} + 1/${q} + 1/${r} → T = ${f(W / tot)} দিন (তিনজন একসাথে)${askT ? '' : `; তারপর A = 1/T − 1/${q}`}।`,
        }),
      });
    },
  },
  {
    id: 'leave', lvl: 2, bn: 'মাঝপথে ছেড়ে যাওয়া',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]]), X = L / a, Y = L / b;
        const W = lcm(X, Y), ea = W / X, eb = W / Y;
        if (Math.random() < 0.55) {
          const ds = [];
          for (let d = 1; d * (ea + eb) < W; d++) if ((W - d * (ea + eb)) % eb === 0) ds.push(d);
          if (!ds.length) continue;
          const d = pick(ds), rem = W - d * (ea + eb), rd = rem / eb, askTot = Math.random() < 0.4, ans = askTot ? d + rd : rd;
          return mk({
            en: `A and B can do a work in ${X} and ${Y} days respectively. They work together for ${d} days and then A leaves. In how many ${askTot ? 'days in all is the work completed' : 'days will B finish the remaining work'}?`,
            bn: `A ও B একটি কাজ যথাক্রমে ${X} ও ${Y} দিনে করতে পারে। দুজনে ${d} দিন একসাথে কাজ করার পর A চলে গেল। ${askTot ? 'মোট কত দিনে কাজটি শেষ হলো' : 'বাকি কাজ B কত দিনে শেষ করবে'}?`,
            ans, wrong: askTot ? [rd, Y, d + rem / (ea + eb)] : [d + rd, Y - d, rem / (ea + eb)],
            steps: [`মোট কাজ = LCM(${X}, ${Y}) = ${W}; A = ${ea}, B = ${eb} একক/দিন`, `${d} দিনে একসাথে = ${d} × ${ea + eb} = ${d * (ea + eb)}`, `বাকি = ${W} − ${d * (ea + eb)} = ${rem}`, `B একা = ${rem} ÷ ${eb} = ${rd} দিন${askTot ? `; মোট = ${d} + ${rd} = ${ans} দিন` : ''}`],
            trick: 'বাকি কাজ যে একা করছে শুধু তার দৈনিক কাজ দিয়ে ভাগ করো।',
            explain: XP({
              g: `A একা ${X} দিনে, B একা ${Y} দিনে কাজটি করে। দুজনে ${d} দিন একসাথে কাজ করল, তারপর A চলে গেল আর B একা বাকিটা শেষ করল।`,
              find: askTot ? 'শুরু থেকে শেষ পর্যন্ত মোট কত দিন লাগল।' : 'বাকি কাজ শেষ করতে B-র কত দিন লাগল।',
              rule: 'কাজটাকে দুই টুকরো করো: (1) দুজনে একসাথে যতটা করেছে, (2) বাকিটা B একা। প্রতিটা টুকরোর কাজ = দৈনিক কাজ × দিন। বাকি কাজকে শুধু B-র দৈনিক কাজ দিয়ে ভাগ করতে হবে, কারণ তখন A নেই।',
              s: [`মোট কাজ = LCM(${X}, ${Y}) = ${W} একক; A দৈনিক ${W} ÷ ${X} = ${ea}, B দৈনিক ${W} ÷ ${Y} = ${eb} একক।`, `${d} দিনে একসাথে = ${d} × (${ea} + ${eb}) = ${d * (ea + eb)} একক।`, `বাকি কাজ = ${W} − ${d * (ea + eb)} = ${rem} একক।`, `B একা বাকিটা করে: ${rem} ÷ ${eb} = ${rd} দিন।`, askTot && `মোট = প্রথম ${d} দিন + B-র ${rd} দিন = ${ans} দিন।`],
              ans: `${f(ans)} দিন`,
              chk: `একসাথে ${d * (ea + eb)} + B একা ${rd} × ${eb} = ${rd * eb}; মোট ${d * (ea + eb) + rd * eb} = ${W} ✓`,
              trap: askTot ? `শুধু B-র ${rd} দিন লেখা — প্রশ্ন মোট দিন চাইছে, শুরুর ${d} দিনও যোগ করতে হবে।` : `${d} + ${rd} = ${d + rd} লেখা (প্রশ্ন শুধু বাকি অংশের দিন চায়), বা বাকি কাজকে (A + B) দিয়ে ভাগ করা — A তো চলে গেছে।`,
            }),
          });
        }
        const ks = [];
        for (let k = 1; k < Y; k++) { const T = (W + k * ea) / (ea + eb); if (Number.isInteger(T) && T > k) ks.push(k); }
        if (!ks.length) continue;
        const k = pick(ks), T = (W + k * ea) / (ea + eb);
        return mk({
          en: `A and B can do a work in ${X} and ${Y} days respectively. They start together, but A leaves ${k} day${k > 1 ? 's' : ''} before the work is completed. In how many days is the work completed?`,
          bn: `A ও B একটি কাজ যথাক্রমে ${X} ও ${Y} দিনে করতে পারে। দুজনে একসাথে কাজ শুরু করল, কিন্তু কাজ শেষ হওয়ার ${k} দিন আগে A চলে গেল। কাজটি মোট কত দিনে শেষ হলো?`,
          ans: T, wrong: [W / (ea + eb) + k, W / (ea + eb), T + k],
          steps: [`মোট কাজ = ${W}; A = ${ea}, B = ${eb} একক/দিন`, `ধরি মোট T দিন: B কাজ করে T দিন, A করে (T − ${k}) দিন`, `${ea === 1 ? '' : ea}(T − ${k}) + ${eb === 1 ? '' : eb}T = ${W} → ${ea + eb}T = ${W + k * ea}`, `T = ${T} দিন`],
          trick: 'ধরে নাও A শেষ পর্যন্ত ছিল: তাহলে A-র না-করা k দিনের কাজ মোট কাজে যোগ হয় — (W + k × A)/(A + B)।',
          explain: XP({
            g: `A একা ${X} দিনে, B একা ${Y} দিনে কাজটি করে। দুজনে একসাথে শুরু করল, কিন্তু কাজ শেষ হওয়ার ${k} দিন আগে A চলে গেল।`,
            find: 'কাজটি মোট কত দিনে শেষ হলো।',
            rule: 'মোট দিন জানি না, তাই T ধরি। B শুরু থেকে শেষ পর্যন্ত ছিল (T দিন), A শেষের দিনগুলো ছিল না (T − k দিন)। দুজনের করা কাজ যোগ করলে পুরো কাজ হবে — এই সমীকরণ থেকে T।',
            s: [`মোট কাজ = LCM(${X}, ${Y}) = ${W} একক; A দৈনিক ${ea}, B দৈনিক ${eb} একক।`, `ধরি মোট T দিন। B কাজ করেছে T দিন, A করেছে (T − ${k}) দিন।`, `A-র কাজ + B-র কাজ = মোট: ${ea}(T − ${k}) + ${eb}T = ${W}।`, `বন্ধনী খুলে: ${ea}T − ${ea * k} + ${eb}T = ${W} → ${ea + eb}T = ${W} + ${ea * k} = ${W + ea * k}।`, `T = ${W + ea * k} ÷ ${ea + eb} = ${T} দিন।`],
            ans: `${f(T)} দিন`,
            chk: `A ${T - k} দিনে ${ea * (T - k)} একক, B ${T} দিনে ${eb * T} একক; যোগ = ${ea * (T - k) + eb * T} = ${W} ✓`,
            trap: `একসাথের সময় ${f(W / (ea + eb))} দিনের সাথে ${k} যোগ করে ${f(W / (ea + eb) + k)} লেখা — ভুল, কারণ শেষ ${k} দিন B একা থাকলেও কাজ চলছে, তাই সময় পুরো ${k} দিন বাড়ে না।`,
            fast: `A শেষ পর্যন্ত থাকলে আরও ${k} × ${ea} = ${k * ea} একক হতো; T = (${W} + ${k * ea}) ÷ ${ea + eb} = ${T} দিন।`,
          }),
        });
      }
    },
  },
  {
    id: 'pct', lvl: 2, bn: 'শতকরা বেশি দক্ষ',
    gen() {
      const askT = Math.random() < 0.4, p = askT ? pick([25, 50, 100]) : pick([20, 25, 40, 50, 60, 100]);
      const r1 = (100 + p) / gcd(100 + p, 100), r2 = 100 / gcd(100 + p, 100), step = askT ? r1 * (r1 + r2) : r1;
      const Y = step * ri(1, Math.max(1, Math.floor(150 / step))), w = Math.random() < 0.5;
      const A = (Y * r2) / r1, T = (Y * r2) / (r1 + r2), ans = askT ? T : A;
      return mk({
        en: `${w ? `A is ${p}% more efficient than B` : `A can do ${p}% more work than B in a day`}. B alone can finish a work in ${Y} days. In how many days can ${askT ? 'A and B together' : 'A alone'} finish it?`,
        bn: `A, B-এর চেয়ে ${p}% বেশি দক্ষ। B একা একটি কাজ ${Y} দিনে শেষ করে। ${askT ? 'A ও B একসাথে' : 'A একা'} কাজটি কত দিনে শেষ করবে?`,
        ans, wrong: askT ? [A, Y / 2, (Y * (100 - p)) / 200] : [(Y * (100 - p)) / 100, (Y * r1) / r2, Y - p / 10],
        steps: [`দক্ষতা A : B = ${100 + p} : 100 = ${r1} : ${r2}`, `মোট কাজ = B-র দৈনিক × দিন = ${r2} × ${Y} = ${r2 * Y} একক`, askT ? `একসাথে দৈনিক = ${r1 + r2} → সময় = ${r2 * Y} ÷ ${r1 + r2} = ${T} দিন` : `A দৈনিক ${r1} → সময় = ${r2 * Y} ÷ ${r1} = ${A} দিন`],
        trick: `দক্ষতা ${p}% বেশি মানে সময় ${p}% কম নয় — সময় হয় ${r2}/${r1} গুণ।`,
        explain: XP({
          g: `A, B-এর চেয়ে ${p}% বেশি দক্ষ — মানে B একদিনে 100 একক কাজ করলে A করে ${100 + p} একক। B একা কাজটি ${Y} দিনে শেষ করে।`,
          find: `${askT ? 'A ও B একসাথে' : 'A একা'} কাজটি কত দিনে শেষ করবে।`,
          rule: `দক্ষতা (efficiency) মানে দৈনিক কাজ। তাই দক্ষতার অনুপাতকেই দৈনিক কাজ ধরা যায়। Work = Efficiency × Time: B-র দৈনিক কাজ × B-র দিন = মোট কাজ। তারপর Time = Total work ÷ Efficiency।`,
          s: [`দক্ষতা A : B = ${100 + p} : 100; দুটোকে ${gcd(100 + p, 100)} দিয়ে ভাগ করে = ${r1} : ${r2}।`, `ধরি A দৈনিক ${r1} একক, B দৈনিক ${r2} একক।`, `মোট কাজ = B-র দৈনিক × B-র দিন = ${r2} × ${Y} = ${r2 * Y} একক।`, askT ? `একসাথে দৈনিক = ${r1} + ${r2} = ${r1 + r2} একক।` : `A-র দৈনিক কাজ ${r1} একক।`, askT ? `সময় = ${r2 * Y} ÷ ${r1 + r2} = ${f(T)} দিন।` : `সময় = ${r2 * Y} ÷ ${r1} = ${f(A)} দিন।`],
          ans: `${f(ans)} দিন`,
          chk: askT ? `A একা ${f(A)} দিন, B ${Y} দিন; একসাথে = ${f(A)} × ${Y}/(${f(A)} + ${Y}) = ${f(T)} ✓` : `A ${f(A)} দিনে রোজ ${r1} একক করলে ${f(A)} × ${r1} = ${f(A * r1)} = ${r2 * Y} একক = পুরো কাজ ✓`,
          trap: `"${p}% বেশি দক্ষ" দেখে সময় ${p}% কমিয়ে ${f((Y * (100 - p)) / 100)} দিন লেখা — ভুল। সময় দক্ষতার উল্টো অনুপাতে বদলায়: সময় = ${Y} × 100/${100 + p}।`,
          fast: `A একা = ${Y} × ${r2}/${r1} = ${f(A)} দিন${askT ? `; একসাথে = ${Y} × ${r2}/(${r1} + ${r2}) = ${f(T)} দিন` : ''}।`,
        }),
      });
    },
  },
  {
    id: 'mw', lvl: 2, bn: 'পুরুষ অথবা মহিলা',
    gen() {
      let m1, w1, D, m2, w2, man, wom, work, grp, days;
      do {
        m1 = ri(2, 12); w1 = ri(2, 16); D = ri(4, 40); m2 = ri(1, 10); w2 = ri(1, 12);
        const g = gcd(m1, w1); man = w1 / g; wom = m1 / g; work = m1 * man * D; grp = m2 * man + w2 * wom; days = work / grp;
      } while (m1 === w1 || !Number.isInteger(days) || days < 2);
      return mk({
        en: `${m1} men or ${w1} women can do a piece of work in ${D} days. In how many days will ${m2} ${m2 === 1 ? 'man' : 'men'} and ${w2} ${w2 === 1 ? 'woman' : 'women'} together do it?`,
        bn: `${m1} জন পুরুষ অথবা ${w1} জন মহিলা একটি কাজ ${D} দিনে করতে পারে। ${m2} জন পুরুষ ও ${w2} জন মহিলা একসাথে কাজটি কত দিনে করবে?`,
        ans: days, wrong: [(D * m1) / (m2 + w2), D, (D * (m1 + w1)) / (m2 + w2)],
        steps: [`${m1} পুরুষ = ${w1} মহিলা → দক্ষতা পুরুষ : মহিলা = ${man} : ${wom}`, `মোট কাজ = ${m1} × ${man} × ${D} = ${work} একক`, `দলের দৈনিক কাজ = ${m2} × ${man} + ${w2} × ${wom} = ${grp}`, `সময় = ${work} ÷ ${grp} = ${days} দিন`],
        trick: '"অথবা" মানে দুই দলের কাজের ক্ষমতা সমান — সেখান থেকেই একজনের দক্ষতার অনুপাত আসে।',
        explain: XP({
          g: `${m1} জন পুরুষ একা অথবা ${w1} জন মহিলা একা — যে কোনো একটা দল কাজটি ${D} দিনে করে। এখন ${m2} জন পুরুষ ও ${w2} জন মহিলা একসাথে কাজ করবে।`,
          find: 'মিশ্র দলটি কাজটি কত দিনে শেষ করবে।',
          rule: `"অথবা" মানে দুই দল একই দিনে একই কাজ করে, তাই ${m1} পুরুষের দৈনিক কাজ = ${w1} মহিলার দৈনিক কাজ। এখান থেকে 1 পুরুষ : 1 মহিলা = ${w1} : ${m1} (লোক যত কম, প্রত্যেকে তত বেশি দক্ষ)। তারপর Total work = (লোক × দক্ষতা) × দিন, Time = Total work ÷ দলের দৈনিক কাজ।`,
          s: [`${m1} × পুরুষ = ${w1} × মহিলা → পুরুষ : মহিলা = ${w1} : ${m1} = ${man} : ${wom}।`, `তাই 1 পুরুষ দৈনিক ${man} একক, 1 মহিলা দৈনিক ${wom} একক কাজ করে ধরি।`, `মোট কাজ = ${m1} পুরুষ × ${man} × ${D} দিন = ${work} একক (মহিলা দিয়ে: ${w1} × ${wom} × ${D} = ${w1 * wom * D}, একই)।`, `নতুন দলের দৈনিক কাজ = ${m2} × ${man} + ${w2} × ${wom} = ${m2 * man} + ${w2 * wom} = ${grp} একক।`, `সময় = ${work} ÷ ${grp} = ${days} দিন।`],
          ans: `${f(days)} দিন`,
          chk: `${days} দিনে দলটি করে ${days} × ${grp} = ${days * grp} = ${work} একক = পুরো কাজ ✓`,
          trap: `পুরুষ আর মহিলাকে সমান দক্ষ ধরে মোট লোক ${m2 + w2} জন গোনা — ভুল, কারণ ${m1} পুরুষ আর ${w1} মহিলা সমান কাজ করে, তাই একজন পুরুষ আর একজন মহিলা সমান নয়।`,
        }),
      });
    },
  },
  {
    id: 'wagesC', lvl: 3, bn: 'তৃতীয় জনের সাহায্য ও মজুরি',
    gen() {
      const { e: [a, b, c], L } = team(3, (e) => [e[0], e[1], e[0] + e[1] + e[2]], 240), s = a + b + c, X = L / a, Y = L / b, T = L / s;
      const u = ri(2, Math.max(2, Math.floor(1500 / s))) * 10, P = s * u, ans = c * u;
      return mk({
        en: `A and B can do a work in ${X} and ${Y} days respectively. With the help of C, they finish it in ${T} days and are paid ₹${f(P)} in all. Find C's share.`,
        bn: `A ও B একটি কাজ যথাক্রমে ${X} ও ${Y} দিনে করতে পারে। C-র সাহায্যে তারা কাজটি ${T} দিনে শেষ করে মোট ₹${f(P)} পেল। C-র ভাগ কত?`,
        ans, pre: '₹', wrong: [P / 3, (P * c) / (a + b), a * u],
        steps: [`${T} দিনে A করে ${T}/${X}${fr(T, X) === `${T}/${X}` ? '' : ` = ${fr(T, X)}`} অংশ, B করে ${T}/${Y}${fr(T, Y) === `${T}/${Y}` ? '' : ` = ${fr(T, Y)}`} অংশ`, `C করে = 1 − ${fr(T, X)} − ${fr(T, Y)} = ${fr(c, s)} অংশ`, `C-র ভাগ = ${f(P)} × ${fr(c, s)} = ₹${f(ans)}`],
        trick: 'মজুরি ভাগ হয় যে যতটা কাজ করেছে সেই অনুপাতে। C-র অংশ = 1 − বাকিদের অংশ।',
        explain: XP({
          g: `A একা ${X} দিনে, B একা ${Y} দিনে কাজটি করে। C যোগ দেওয়ায় তিনজনে ${T} দিনে শেষ করেছে। মোট মজুরি ₹${f(P)}।`,
          find: 'C কত টাকা পাবে।',
          rule: `মজুরি ভাগ হয় যে যতটা কাজ করেছে সেই অনুপাতে। ${T} দিনে A করেছে কাজের ${T}/${X} অংশ (দিন ÷ একার সময়), B করেছে ${T}/${Y} অংশ। পুরো কাজ = 1, তাই C-র অংশ = 1 − A-র অংশ − B-র অংশ। Share = Total × (নিজের অংশ)।`,
          s: [`A-র অংশ = ${T}/${X} = ${fr(T, X)} (রোজ 1/${X} করে ${T} দিন)।`, `B-র অংশ = ${T}/${Y} = ${fr(T, Y)}।`, `C-র অংশ = 1 − ${fr(T, X)} − ${fr(T, Y)} = ${fr(c, s)}।`, `C-র ভাগ = ${f(P)} × ${fr(c, s)} = ₹${f(ans)}।`],
          ans: `₹${f(ans)}`,
          chk: `A পায় ${f(P)} × ${fr(a, s)} = ₹${f(a * u)}, B পায় ₹${f(b * u)}, C ₹${f(ans)}; যোগ = ₹${f(a * u + b * u + ans)} = মোট ✓`,
          trap: `তিনজনকে সমান ভাগ (₹${f(P / 3)}) দেওয়া — ভুল, কারণ প্রত্যেকে আলাদা পরিমাণ কাজ করেছে; টাকা কাজের অনুপাতে ভাগ হয়।`,
          fast: `C-র অংশ = 1 − T(1/X + 1/Y) = 1 − ${T}(1/${X} + 1/${Y}) = ${fr(c, s)}; C = ${f(P)} × ${fr(c, s)}।`,
        }),
      });
    },
  },
  {
    id: 'alt', lvl: 3, bn: 'পালাক্রমে কাজ',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]], 120), X = L / a, Y = L / b, W = lcm(X, Y), ea = W / X, eb = W / Y, cyc = ea + eb;
        const n = Math.floor(W / cyc), rem = W - n * cyc;
        let days, last;
        if (rem === 0) { days = 2 * n; last = `বাকি 0 → মোট ${days} দিন`; }
        else if (rem <= ea) { days = 2 * n + rem / ea; last = `বাকি ${rem}; পরের দিন A: ${rem}/${ea} দিন → মোট ${f(days)} দিন`; }
        else { days = 2 * n + 1 + (rem - ea) / eb; last = `বাকি ${rem}; A 1 দিনে ${ea}, তারপর B ${rem - ea}/${eb} দিন → মোট ${f(days)} দিন`; }
        if (!Number.isInteger(days * 4) || n < 1) continue;
        return mk({
          en: `A can do a work in ${X} days and B in ${Y} days. They work on alternate days, with A working on the first day. In how many days will the work be completed?`,
          bn: `A একটি কাজ ${X} দিনে এবং B ${Y} দিনে করতে পারে। তারা একদিন অন্তর পালা করে কাজ করে, প্রথম দিন A কাজ করে। কাজটি কত দিনে শেষ হবে?`,
          ans: days, wrong: [(2 * X * Y) / (X + Y), (X * Y) / (X + Y), Math.ceil(days) + 1, (X + Y) / 2],
          steps: [`মোট কাজ = ${W}; A = ${ea}, B = ${eb} একক/দিন`, `প্রতি 2 দিনে = ${cyc} একক`, `${n} জোড়া (${2 * n} দিন) → ${n * cyc} একক`, last],
          trick: 'জোড়া-দিনে ভাগ করে শেষ ধাপটা আলাদা দেখো — শেষ দিন কে কাজ করছে সেটাই ফাঁদ।',
          explain: XP({
            g: `A একা ${X} দিনে, B একা ${Y} দিনে কাজটি করে। তারা একদিন A, পরের দিন B — এভাবে পালা করে কাজ করে; প্রথম দিন A।`,
            find: 'কাজটি মোট কত দিনে শেষ হবে।',
            rule: `পালা করে কাজ হলে 2 দিনকে একটা "চক্র" ধরি: চক্রে A 1 দিন + B 1 দিন কাজ করে। LCM দিয়ে মোট কাজ একক ধরলে চক্রের কাজ পূর্ণসংখ্যা হয়। পূর্ণ চক্রগুলোর পর যা বাকি থাকে, সেটা পরের দিনের লোক (আগে A, তারপর B) শেষ করে।`,
            s: [`মোট কাজ = LCM(${X}, ${Y}) = ${W} একক; A দৈনিক ${W} ÷ ${X} = ${ea}, B দৈনিক ${W} ÷ ${Y} = ${eb} একক।`, `এক চক্রে (2 দিন) = ${ea} + ${eb} = ${cyc} একক।`, `${W} ÷ ${cyc} = ${n} পূর্ণ চক্র (বাকি ${rem}); ${n} চক্র = ${2 * n} দিন, কাজ = ${n} × ${cyc} = ${n * cyc} একক।`, rem === 0 ? 'কোনো কাজ বাকি নেই, তাই এখানেই শেষ।' : rem <= ea ? `বাকি ${rem} একক। পরের দিন A-র পালা, A দৈনিক ${ea} করে, তাই লাগে ${rem}/${ea} = ${f(rem / ea)} দিন।` : `বাকি ${rem} একক। পরের দিন A পুরো দিনে ${ea} একক করে, বাকি থাকে ${rem - ea}; তার পরের দিন B: ${rem - ea}/${eb} = ${f((rem - ea) / eb)} দিন।`, `মোট = ${f(days)} দিন।`],
            ans: `${f(days)} দিন`,
            chk: `কাজের হিসাব: ${n * cyc} (চক্রে)${rem ? ` + ${rem} (শেষ অংশ)` : ''} = ${W} একক = পুরো কাজ ✓`,
            trap: `একসাথের সূত্র XY/(X + Y) = ${f((X * Y) / (X + Y))} দিন লেখা — ভুল, কারণ তারা একই দিনে নয়, পালা করে কাজ করছে।${rem ? ` আবার 2XY/(X + Y) = ${f((2 * X * Y) / (X + Y))}-ও এখানে ভুল, কারণ কাজ পূর্ণ চক্রে শেষ হচ্ছে না — শেষ দিনটা আলাদা হিসাব করতে হয়।` : ' এখানে কাজ ঠিক পূর্ণ চক্রে শেষ হয়েছে বলে 2XY/(X + Y) মিলে গেছে; বাকি থাকলে মিলত না।'}`,
          }),
        });
      }
    },
  },
  {
    id: 'mb', lvl: 3, bn: 'পুরুষ ও বালক (দুই সমীকরণ)',
    gen() {
      for (;;) {
        let e1 = ri(1, 6), e2 = ri(1, 6);
        if (e1 === e2 || gcd(e1, e2) !== 1) continue;
        const G = Array.from({ length: 3 }, () => [ri(1, 8), ri(1, 8)]);
        const [[m1, b1], [m2, b2], [m3, b3]] = G;
        if (m1 * b2 === m2 * b1 || (m3 === m1 && b3 === b1) || (m3 === m2 && b3 === b2)) continue;
        const g = G.map(([m, b]) => m * e1 + b * e2), L = lcmA(...g), D = g.map((v) => L / v);
        if (D.some((v) => v > 60 || v < 2)) continue;
        const [D1, D2, D3] = D, cm = m1 * D1 - m2 * D2, cb = b2 * D2 - b1 * D1;
        return mk({
          en: `${m1} men and ${b1} boys can do a work in ${D1} days, while ${m2} men and ${b2} boys can do it in ${D2} days. In how many days will ${m3} ${m3 === 1 ? 'man' : 'men'} and ${b3} ${b3 === 1 ? 'boy' : 'boys'} do the same work?`,
          bn: `${m1} জন পুরুষ ও ${b1} জন বালক একটি কাজ ${D1} দিনে করে, আবার ${m2} জন পুরুষ ও ${b2} জন বালক কাজটি ${D2} দিনে করে। ${m3} জন পুরুষ ও ${b3} জন বালক কাজটি কত দিনে করবে?`,
          ans: D3, wrong: [D1, D2, (D1 + D2) / 2],
          steps: [
            `(${m1}M + ${b1}B) × ${D1} = (${m2}M + ${b2}B) × ${D2}`,
            `${m1 * D1}M + ${b1 * D1}B = ${m2 * D2}M + ${b2 * D2}B`,
            `${Math.abs(cm)}M = ${Math.abs(cb)}B → M : B = ${rt(Math.abs(cb), Math.abs(cm))}`,
            `M = ${e1}, B = ${e2} ধরে মোট কাজ = (${m1} × ${e1} + ${b1} × ${e2}) × ${D1} = ${L}`,
            `${m3}M + ${b3}B দৈনিক = ${g[2]} → সময় = ${L} ÷ ${g[2]} = ${D3} দিন`,
          ],
          trick: 'দুই দলের মোট কাজ সমান — এই সমীকরণ থেকে একজন পুরুষ ও একজন বালকের দক্ষতার অনুপাত বের হয়।',
          explain: XP({
            g: `দল 1: ${m1} পুরুষ + ${b1} বালক, ${D1} দিন। দল 2: ${m2} পুরুষ + ${b2} বালক, ${D2} দিন। দুই দলই একই কাজ শেষ করে।`,
            find: `${m3} পুরুষ + ${b3} বালক কাজটি কত দিনে করবে।`,
            rule: `একই কাজ, তাই (দল 1-এর দৈনিক কাজ) × ${D1} = (দল 2-এর দৈনিক কাজ) × ${D2}। ধরি 1 পুরুষ দৈনিক M একক, 1 বালক দৈনিক B একক কাজ করে। এই সমীকরণ থেকে M : B পাব, তারপর Total work = দৈনিক কাজ × দিন আর Time = Total work ÷ নতুন দলের দৈনিক কাজ।`,
            s: [`(${m1}M + ${b1}B) × ${D1} = (${m2}M + ${b2}B) × ${D2}।`, `গুণ করে: ${m1 * D1}M + ${b1 * D1}B = ${m2 * D2}M + ${b2 * D2}B।`, `M-গুলো একদিকে, B-গুলো অন্যদিকে: ${Math.abs(cm)}M = ${Math.abs(cb)}B, তাই M : B = ${Math.abs(cb)} : ${Math.abs(cm)} = ${rt(Math.abs(cb), Math.abs(cm))}।`, `M = ${e1}, B = ${e2} ধরি। দল 1-এর দৈনিক = ${m1} × ${e1} + ${b1} × ${e2} = ${g[0]}; মোট কাজ = ${g[0]} × ${D1} = ${L} একক।`, `নতুন দলের দৈনিক = ${m3} × ${e1} + ${b3} × ${e2} = ${g[2]} একক।`, `সময় = ${L} ÷ ${g[2]} = ${D3} দিন।`],
            ans: `${f(D3)} দিন`,
            chk: `দল 2 দিয়েও মোট কাজ: (${m2} × ${e1} + ${b2} × ${e2}) × ${D2} = ${g[1]} × ${D2} = ${g[1] * D2} = ${L} ✓; নতুন দল ${D3} × ${g[2]} = ${D3 * g[2]} ✓`,
            trap: `পুরুষ ও বালককে সমান দক্ষ ধরে শুধু লোক গোনা, বা দুই দলের দিনের গড় নেওয়া — ভুল। আগে সমীকরণ থেকে M : B বের করতেই হবে।`,
          }),
        });
      }
    },
  },
  {
    id: 'frac', lvl: 1, bn: 'কয়েক দিনে কাজের কত অংশ',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]]), X = L / a, Y = L / b, s = a + b, d = ri(1, 8);
        if (d * s >= L) continue;
        const left = Math.random() < 0.5, num = left ? L - d * s : d * s;
        return mkS({
          en: `A can do a piece of work in ${X} days and B can do it in ${Y} days. If they work together for ${d} day${d > 1 ? 's' : ''}, what fraction of the work will be ${left ? 'left' : 'completed'}?`,
          bn: `A একটি কাজ ${X} দিনে এবং B সেটি ${Y} দিনে করতে পারে। দুজনে একসাথে ${d} দিন কাজ করলে কাজের কত অংশ ${left ? 'বাকি থাকবে' : 'শেষ হবে'}?`,
          ans: fr(num, L), wrong: [fr(left ? d * s : L - d * s, L), fr(d, X + Y), fr(left ? L - d * a : d * a, L), fr(left ? L - d * b : d * b, L), fr(d * 2, X + Y)].filter((w) => w !== fr(num, L)),
          steps: [`মোট কাজ = ${TW(L, X, Y)} একক; A = ${a}, B = ${b} একক/দিন`, `${d} দিনে একসাথে = ${d} × ${s} = ${d * s} একক`, left ? `বাকি = ${L} − ${d * s} = ${L - d * s} একক` : `শেষ = ${d * s} একক`, `অংশ = ${num}/${L}${fr(num, L) === `${num}/${L}` ? '' : ` = ${fr(num, L)}`}`],
          trick: `ভগ্নাংশে: ${d}(1/${X} + 1/${Y}) = ${fr(d * s, L)}। "বাকি" চাইলে 1 থেকে বিয়োগ করতে ভুলো না।`,
          explain: XP({
            g: `A একা ${X} দিনে, B একা ${Y} দিনে কাজটি করে। দুজনে একসাথে ${d} দিন কাজ করেছে।`,
            find: `কাজের কত অংশ ${left ? 'বাকি থাকল' : 'শেষ হলো'}।`,
            rule: `পুরো কাজ = 1। ${LCMWHY} d দিনে করা কাজ = d × (একসাথে দৈনিক কাজ)। অংশ = করা কাজ ÷ মোট কাজ${left ? '; বাকি অংশ = (মোট − করা) ÷ মোট' : ''}।`,
            s: [`মোট কাজ = ${TW(L, X, Y)} একক।`, `A দৈনিক = ${L} ÷ ${X} = ${a}, B দৈনিক = ${L} ÷ ${Y} = ${b} একক; একসাথে ${a} + ${b} = ${s} একক।`, `${d} দিনে কাজ = ${d} × ${s} = ${d * s} একক।`, left ? `বাকি কাজ = ${L} − ${d * s} = ${L - d * s} একক।` : `শেষ হওয়া কাজ = ${d * s} একক।`, `অংশ = ${num}/${L}${fr(num, L) === `${num}/${L}` ? '' : ` = ${fr(num, L)} (লব-হর কাটাকাটি করে)`}।`],
            ans: fr(num, L),
            chk: `শেষ অংশ ${fr(d * s, L)} + বাকি অংশ ${fr(L - d * s, L)} = 1 ✓`,
            trap: left ? `করা অংশ ${fr(d * s, L)}-ই উত্তর হিসেবে লেখা — প্রশ্ন বাকি অংশ চাইছে, তাই 1 থেকে বিয়োগ করতে হবে।` : `বাকি অংশ ${fr(L - d * s, L)} লেখা, বা দিন যোগ করে ${d}/${X + Y} লেখা — দিন যোগ হয় না, দৈনিক কাজ যোগ হয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'partial', lvl: 1, bn: 'কাজের অংশ থেকে পুরো সময়',
    gen() {
      for (;;) {
        const md = ri(0, 2);
        if (md < 2) {
          const q = ri(2, 9), p = ri(1, q - 1);
          if (gcd(p, q) !== 1) continue;
          const d = p * ri(1, 8), whole = (d * q) / p, rest = (d * (q - p)) / p, ans = md ? rest : whole;
          return mk({
            en: `A can do ${p}/${q} of a work in ${d} days. In how many days can he ${md ? 'finish the remaining work' : 'do the whole work'}?`,
            bn: `A একটি কাজের ${p}/${q} অংশ ${d} দিনে করে। ${md ? 'বাকি কাজ' : 'পুরো কাজ'} সে কত দিনে করবে?`,
            ans, wrong: md ? [whole, (d * p) / q, d * (q - p)] : [rest, d * p, d + q],
            steps: [`${p}/${q} অংশ → ${d} দিন`, `1 অংশ (পুরো কাজ) → ${d} × ${q}/${p} = ${whole} দিন`, md ? `বাকি ${q - p}/${q} অংশ → ${whole} × ${q - p}/${q} = ${rest} দিন` : `উত্তর ${whole} দিন`],
            trick: 'একক পদ্ধতি: অংশ ÷ দিন = দৈনিক কাজ; পুরো কাজ = দিন ÷ অংশ।',
            explain: XP({
              g: `A ${d} দিনে কাজের ${p}/${q} অংশ করে — মানে কাজটাকে ${q} সমান টুকরো ভাবলে ${p} টুকরো করতে ${d} দিন লাগে।`,
              find: md ? `বাকি ${q - p}/${q} অংশ করতে কত দিন লাগবে।` : 'পুরো কাজ (সব টুকরো) করতে কত দিন লাগবে।',
              rule: 'একক পদ্ধতি (unitary method): আগে 1 টুকরোর সময় বের করি, তারপর যত টুকরো দরকার তত দিয়ে গুণ করি। Formula: Whole time = Days × q/p (কারণ p/q অংশে d দিন হলে 1 অংশে d ÷ (p/q) = d × q/p দিন)।',
              s: [`${p} টুকরো → ${d} দিন, তাই 1 টুকরো → ${d} ÷ ${p} = ${f(d / p)} দিন।`, `পুরো কাজ = ${q} টুকরো → ${q} × ${f(d / p)} = ${whole} দিন।`, md ? `বাকি টুকরো = ${q} − ${p} = ${q - p}টা → ${q - p} × ${f(d / p)} = ${rest} দিন।` : `তাই পুরো কাজ ${whole} দিনে হবে।`],
              ans: `${f(ans)} দিন`,
              chk: md ? `আগের ${d} দিন + বাকি ${rest} দিন = ${d + rest} = পুরো কাজের ${whole} দিন ✓` : `${whole} দিনে রোজ 1/${whole} করে, ${d} দিনে ${d}/${whole} = ${p}/${q} অংশ ✓`,
              trap: md ? `পুরো কাজের সময় ${whole} দিনকেই উত্তর লেখা — প্রশ্ন শুধু বাকি অংশের সময় চাইছে।` : `${d} × ${p} = ${d * p} লেখা — উল্টো গুণ; অংশ কম হলে পুরো কাজে বেশি দিন লাগে, তাই q/p দিয়ে গুণ।`,
            }),
          });
        }
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1], e[0] + e[1]]), X = L / a, Y = L / b, T = L / (a + b);
        const p = pick([1, 2, 3]), q = pick([2, 3, 4, 5]), r = pick([1, 2, 3]), s = pick([2, 3, 4, 5]);
        if (p >= q || r >= s || gcd(p, q) !== 1 || gcd(r, s) !== 1 || (X * p) % q || (Y * r) % s) continue;
        const dA = (X * p) / q, dB = (Y * r) / s;
        return mk({
          en: `A can do ${p}/${q} of a work in ${dA} days and B can do ${r}/${s} of it in ${dB} days. In how many days can both together finish the work?`,
          bn: `A একটি কাজের ${p}/${q} অংশ ${dA} দিনে এবং B ${r}/${s} অংশ ${dB} দিনে করে। দুজনে একসাথে পুরো কাজ কত দিনে করবে?`,
          ans: T, wrong: [(dA * dB) / (dA + dB), dA + dB, (X + Y) / 2],
          steps: [`A পুরো কাজ = ${dA} × ${q}/${p} = ${X} দিন`, `B পুরো কাজ = ${dB} × ${s}/${r} = ${Y} দিন`, `একসাথে = ${X} × ${Y}/(${X} + ${Y}) = ${T} দিন`],
          trick: 'আগে প্রত্যেকের পুরো কাজের সময় বের করো, তারপর একসাথের সূত্র। অংশের দিনগুলো সরাসরি সূত্রে বসানো ভুল।',
          explain: XP({
            g: `A ${dA} দিনে কাজের ${p}/${q} অংশ করে, B ${dB} দিনে ${r}/${s} অংশ করে।`,
            find: 'দুজনে একসাথে পুরো কাজ কত দিনে শেষ করবে।',
            rule: 'আগে প্রত্যেকের পুরো কাজের সময় (একক পদ্ধতি): Whole time = Days × (হর/লব)। তারপর একসাথের formula: T = XY/(X + Y), যেখানে X, Y = দুজনের একা পুরো কাজের সময় — কারণ দৈনিক কাজ 1/X + 1/Y যোগ হয়।',
            s: [`A: ${p}/${q} অংশ ${dA} দিনে → পুরো কাজ = ${dA} × ${q}/${p} = ${X} দিন।`, `B: ${r}/${s} অংশ ${dB} দিনে → পুরো কাজ = ${dB} × ${s}/${r} = ${Y} দিন।`, `একসাথে = ${X} × ${Y}/(${X} + ${Y}) = ${X * Y}/${X + Y}।`, `= ${T} দিন।`],
            ans: `${f(T)} দিন`,
            chk: `${T} দিনে A করে ${T}/${X}, B করে ${T}/${Y}; যোগ = ${fr(T * (X + Y), X * Y)} = পুরো কাজ ✓`,
            trap: `অংশের দিন ${dA} আর ${dB} সরাসরি XY/(X + Y)-তে বসিয়ে ${f((dA * dB) / (dA + dB))} লেখা — ওগুলো পুরো কাজের সময় নয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'effchange', lvl: 1, bn: 'দক্ষতা % বাড়লে/কমলে সময়',
    gen() {
      for (;;) {
        if (Math.random() < 0.6) {
          const p = pick([20, 25, 50, 60, 100, 150, 200]), dec = Math.random() < 0.3 && p < 100, X = ri(2, 40) * 5, T = (X * 100) / (dec ? 100 - p : 100 + p);
          if (!Number.isInteger(T) || T === X) continue;
          return mk({
            en: `A can complete a work in ${X} days. If his efficiency ${dec ? 'decreases' : 'increases'} by ${p}%, in how many days will he complete it?`,
            bn: `A একটি কাজ ${X} দিনে শেষ করে। তার দক্ষতা ${p}% ${dec ? 'কমলে' : 'বাড়লে'} কাজটি কত দিনে শেষ করবে?`,
            ans: T, wrong: [(X * (dec ? 100 + p : 100 - p)) / 100 > 0 ? (X * (dec ? 100 + p : 100 - p)) / 100 : X / 2, X + (dec ? p / 5 : -p / 10) > 0 ? X + (dec ? p / 5 : -p / 10) : T + 5, (X * p) / 100],
            steps: [`সময় ∝ 1/দক্ষতা`, `দক্ষতা 100 → ${dec ? 100 - p : 100 + p}`, `নতুন সময় = ${X} × 100/${dec ? 100 - p : 100 + p} = ${T} দিন`],
            trick: `দক্ষতা ${p}% ${dec ? 'কমলে' : 'বাড়লে'} সময় ${p}% ${dec ? 'বাড়ে' : 'কমে'} না — সময় হয় 100/${dec ? 100 - p : 100 + p} গুণ।`,
            explain: XP({
              g: `A কাজটি ${X} দিনে করে। এখন তার দক্ষতা ${p}% ${dec ? 'কমেছে' : 'বেড়েছে'}।`,
              find: 'নতুন দক্ষতায় কাজটি কত দিনে হবে।',
              rule: `কাজ একই থাকে, আর Work = Efficiency × Time। তাই Efficiency বাড়লে Time একই অনুপাতে কমে (ব্যস্তানুপাত): New time = Old time × Old efficiency/New efficiency।`,
              s: [`পুরনো দক্ষতা 100 ধরি (দৈনিক 100 একক)।`, `মোট কাজ = 100 × ${X} = ${100 * X} একক।`, `নতুন দক্ষতা = 100 ${dec ? '−' : '+'} ${p} = ${dec ? 100 - p : 100 + p} একক/দিন।`, `নতুন সময় = ${100 * X} ÷ ${dec ? 100 - p : 100 + p} = ${T} দিন।`],
              ans: `${f(T)} দিন`,
              chk: `${T} দিন × ${dec ? 100 - p : 100 + p} = ${T * (dec ? 100 - p : 100 + p)} = ${100 * X} একক = আগের কাজ ✓`,
              trap: `সময়ও ${p}% ${dec ? 'বাড়িয়ে' : 'কমিয়ে'} ${f((X * (dec ? 100 + p : 100 - p)) / 100)} দিন লেখা — ভুল, কারণ সময় দক্ষতার উল্টো অনুপাতে বদলায়, সমান % নয়।`,
            }),
          });
        }
        const p = pick([10, 20, 25, 40, 50, 60, 75, 80]), ans = (100 * p) / (100 - p);
        if (!Number.isInteger(ans * 100)) continue;
        return mk({
          en: `A worker reduces the time taken to finish a job by ${p}%. By what percent has his efficiency increased?`,
          bn: `একজন কর্মী একটি কাজের সময় ${p}% কমালেন। তার দক্ষতা কত শতাংশ বেড়েছে?`,
          ans, unit: '%', wrong: [p, (100 * p) / (100 + p), 2 * p],
          steps: [`সময় 100 → ${100 - p}`, `দক্ষতা ∝ 1/সময়: 1/100 → 1/${100 - p}, অর্থাৎ ${100 - p} → 100`, `বৃদ্ধি = ${p}/${100 - p} × 100 = ${f(ans)}%`],
          trick: `সময় x% কমলে দক্ষতা বাড়ে x/(100 − x) × 100 %। উত্তর ${p}% নয়।`,
          explain: XP({
            g: `একজন কর্মী একই কাজের সময় ${p}% কমিয়েছেন।`,
            find: 'তার দক্ষতা (দৈনিক কাজ) শতকরা কত বেড়েছে।',
            rule: 'কাজ একই, তাই Efficiency × Time = স্থির। Time কমলে Efficiency উল্টো অনুপাতে বাড়ে। % বৃদ্ধি = (বৃদ্ধি ÷ পুরনো মান) × 100।',
            s: [`পুরনো সময় 100 দিন ধরি; নতুন সময় = 100 − ${p} = ${100 - p} দিন।`, `মোট কাজ = LCM ধরা যায় 100 × ${100 - p} একক; পুরনো দক্ষতা = ${100 - p}, নতুন দক্ষতা = 100 (সময়ের উল্টো অনুপাত)।`, `বৃদ্ধি = 100 − ${100 - p} = ${p}।`, `% বৃদ্ধি = ${p}/${100 - p} × 100 = ${f(ans)}%।`],
            ans: `${f(ans)}%`,
            chk: `নতুন দক্ষতা ${100 - p} × (1 + ${f(ans)}/100) = 100; 100 × ${100 - p} = ${100 - p} × 100 ✓ (কাজ একই)`,
            trap: `দক্ষতাও ${p}% বেড়েছে বলা — ভুল, কারণ বৃদ্ধি হিসাব হয় পুরনো দক্ষতা ${100 - p}-এর উপর, 100-র উপর নয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'mwc', lvl: 2, bn: 'পুরুষ, মহিলা ও শিশু',
    gen() {
      for (;;) {
        const m = ri(2, 6), w = ri(2, 9), c = ri(3, 12), D = ri(4, 30);
        if (new Set([m, w, c]).size < 3 || !(m < w && w < c)) continue;
        const Lc = lcmA(m, w, c), em = Lc / m, ew = Lc / w, ec = Lc / c, W = Lc * D, a = ri(0, 3), b = ri(0, 4), k = ri(0, 6);
        if (a + b + k < 2 || (a > 0) + (b > 0) + (k > 0) < 2) continue;
        const g = a * em + b * ew + k * ec, T = W / g;
        if (!Number.isInteger(T) || T < 2) continue;
        const grp = [a && `${a} m${a > 1 ? 'en' : 'an'}`, b && `${b} wom${b > 1 ? 'en' : 'an'}`, k && `${k} child${k > 1 ? 'ren' : ''}`].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1');
        const grpB = [a && `${a} জন পুরুষ`, b && `${b} জন মহিলা`, k && `${k}টি শিশু`].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' ও $1');
        return mk({
          en: `${m} men or ${w} women or ${c} children can do a piece of work in ${D} days. In how many days will ${grp} together do it?`,
          bn: `${m} জন পুরুষ অথবা ${w} জন মহিলা অথবা ${c}টি শিশু একটি কাজ ${D} দিনে করতে পারে। ${grpB} একসাথে কাজটি কত দিনে করবে?`,
          ans: T, wrong: [(D * m) / (a + b + k), D, (D * (m + w + c)) / (3 * (a + b + k))],
          steps: [`${m}M = ${w}W = ${c}C → দক্ষতা M : W : C = 1/${m} : 1/${w} : 1/${c} = ${em} : ${ew} : ${ec}`, `মোট কাজ = ${m} × ${em} × ${D} = ${W} একক`, `দলের দৈনিক কাজ = ${[a && `${a} × ${em}`, b && `${b} × ${ew}`, k && `${k} × ${ec}`].filter(Boolean).join(' + ')} = ${g}`, `সময় = ${W} ÷ ${g} = ${T} দিন`],
          trick: '"অথবা" মানে তিন দলের কাজ সমান; দক্ষতা দলের মাপের উল্টো অনুপাতে — LCM নিয়ে পূর্ণসংখ্যা করো।',
          explain: XP({
            g: `${m} পুরুষ, অথবা ${w} মহিলা, অথবা ${c} শিশু — যে কোনো একটা দল একা কাজটি ${D} দিনে করে। এখন ${grpB} একসাথে কাজ করবে।`,
            find: 'এই মিশ্র দলের কত দিন লাগবে।',
            rule: `তিন দল সমান কাজ করে, তাই ${m}M = ${w}W = ${c}C (M, W, C = একজনের দৈনিক কাজ)। দল যত বড়, একজন তত কম দক্ষ — দক্ষতা দলের মাপের উল্টো: M : W : C = 1/${m} : 1/${w} : 1/${c}। ভগ্নাংশ এড়াতে LCM(${m}, ${w}, ${c}) = ${Lc} দিয়ে গুণ করি।`,
            s: [`M : W : C = ${Lc}/${m} : ${Lc}/${w} : ${Lc}/${c} = ${em} : ${ew} : ${ec}।`, `মোট কাজ = ${m} পুরুষ × ${em} × ${D} দিন = ${W} একক।`, `নতুন দলের দৈনিক কাজ = ${[a && `${a} × ${em}`, b && `${b} × ${ew}`, k && `${k} × ${ec}`].filter(Boolean).join(' + ')} = ${g} একক।`, `সময় = ${W} ÷ ${g} = ${T} দিন।`],
            ans: `${f(T)} দিন`,
            chk: `শিশু দল দিয়ে মোট কাজ: ${c} × ${ec} × ${D} = ${c * ec * D} = ${W} ✓; ${T} × ${g} = ${T * g} ✓`,
            trap: `সবাইকে সমান দক্ষ ধরে মোট ${a + b + k} জন গোনা — ভুল। একজন পুরুষ, মহিলা আর শিশুর দৈনিক কাজ আলাদা।`,
          }),
        });
      }
    },
  },
  {
    id: 'extra', lvl: 2, bn: 'একার সময় একসাথের চেয়ে x ও y দিন বেশি',
    gen() {
      for (;;) {
        const T = ri(2, 30), x = ri(1, T * T), y = (T * T) / x;
        if (!Number.isInteger(y) || x === y || x > 80 || y > 80) continue;
        const askT = Math.random() < 0.6, ans = askT ? T : T + x;
        return mk({
          en: `Working alone, A takes ${x} day${x > 1 ? 's' : ''} more and B takes ${y} day${y > 1 ? 's' : ''} more to finish a work than they take working together. ${askT ? 'In how many days can they finish it together?' : 'In how many days can A alone finish it?'}`,
          bn: `একটি কাজ একসাথে করতে যত দিন লাগে, A একা করলে তার চেয়ে ${x} দিন বেশি এবং B একা করলে ${y} দিন বেশি লাগে। ${askT ? 'দুজনে একসাথে কাজটি কত দিনে করবে?' : 'A একা কাজটি কত দিনে করবে?'}`,
          ans, wrong: askT ? [(x + y) / 2, x + y, Math.abs(y - x)] : [T, T + y, x + y],
          steps: ['ধরি একসাথে T দিন; A = T + x, B = T + y', '1/(T + x) + 1/(T + y) = 1/T → T² = xy (সরল করলে)', `T = √(${x} × ${y}) = √${x * y} = ${T} দিন`, askT ? `একসাথে ${T} দিন` : `A একা = ${T} + ${x} = ${T + x} দিন`],
          trick: 'মুখস্থ রাখো: T = √(xy)। SSC-তে বারবার আসে।',
          explain: XP({
            g: `একসাথে যত দিন লাগে (T), A একা করলে তার চেয়ে ${x} দিন বেশি (T + ${x}), B একা করলে ${y} দিন বেশি (T + ${y}) লাগে।`,
            find: askT ? 'একসাথে কত দিন (T)।' : 'A একা কত দিন (T + x)।',
            rule: `একসাথের formula 1/(T + x) + 1/(T + y) = 1/T সরল করলে T² = xy আসে। কারণ: আড়গুণ করলে T(T + y) + T(T + x) = (T + x)(T + y) → 2T² + T(x + y) = T² + T(x + y) + xy → T² = xy। তাই T = √(xy)।`,
            s: [`x = ${x}, y = ${y}।`, `xy = ${x} × ${y} = ${x * y}।`, `T = √${x * y} = ${T} দিন (কারণ ${T} × ${T} = ${T * T})।`, askT ? `একসাথে ${T} দিন।` : `A একা = T + ${x} = ${T} + ${x} = ${T + x} দিন।`],
            ans: `${f(ans)} দিন`,
            chk: `A = ${T + x}, B = ${T + y} দিন; একসাথে = ${T + x} × ${T + y}/(${T + x} + ${T + y}) = ${(T + x) * (T + y)}/${2 * T + x + y} = ${T} ✓`,
            trap: `x + y = ${x + y} বা গড় ${f((x + y) / 2)} লেখা — ভুল; গুণফলের বর্গমূল নিতে হয়।${askT ? '' : ` আর A চাইলে T-র সাথে ${x} যোগ করতে ভুলো না।`}`,
          }),
        });
      }
    },
  },
  {
    id: 'negwork', lvl: 2, bn: 'নেতিবাচক কাজ (গড়া বনাম ভাঙা)',
    gen() {
      const { e: [p, q], L } = team(2, (e) => [e[0], e[1], Math.abs(e[0] - e[1])], 180, 8), a = Math.max(p, q), b = Math.min(p, q), X = L / a, Y = L / b, T = L / (a - b);
      const [en1, en2, bn1, bn2] = pick([['build a wall', 'demolish it', 'একটি দেয়াল গাঁথতে', 'দেয়ালটি ভাঙতে'], ['dig a pit', 'fill it up', 'একটি গর্ত খুঁড়তে', 'গর্তটি ভরাট করতে'], ['knit a sweater', 'unravel it', 'একটি সোয়েটার বুনতে', 'সেটা খুলে ফেলতে']]);
      return mk({
        en: `A can ${en1} in ${X} days, while B can ${en2} in ${Y} days. If both work at the same time, in how many days will the job be done?`,
        bn: `A ${X} দিনে ${bn1} পারে, আর B ${Y} দিনে ${bn2} পারে। দুজনে একই সাথে কাজ করলে কাজটি কত দিনে শেষ হবে?`,
        ans: T, wrong: [(X * Y) / (X + Y), Y - X, X + Y],
        steps: [`মোট কাজ = ${TW(L, X, Y)} একক`, `A = +${a}, B = −${b} একক/দিন (B উল্টো কাজ করে)`, `নিট দৈনিক কাজ = ${a} − ${b} = ${a - b}`, `সময় = ${L} ÷ ${a - b} = ${T} দিন`],
        trick: `নেতিবাচক কাজ বিয়োগ হয়: XY/(Y − X) = ${X * Y}/${Y - X} = ${T}।`,
        explain: XP({
          g: `A ${X} দিনে ${bn1} পারে (কাজ গড়ে), B ${Y} দিনে ${bn2} পারে (কাজ নষ্ট করে)। দুজনে একই সময়ে কাজ করছে।`,
          find: 'কাজটি (গড়া) শেষ হতে কত দিন লাগবে।',
          rule: `B-র কাজ উল্টো দিকের, তাই তার দক্ষতা ঋণাত্মক (−) ধরি। প্রতিদিন নিট কাজ = A-র দৈনিক − B-র দৈনিক। Time = Total work ÷ নিট দৈনিক কাজ। A দ্রুত (${X} < ${Y}), তাই নিট কাজ ধনাত্মক — কাজ এগোবে।`,
          s: [`মোট কাজ = ${TW(L, X, Y)} একক।`, `A দৈনিক = ${L} ÷ ${X} = +${a} একক; B দৈনিক = ${L} ÷ ${Y} = −${b} একক।`, `নিট দৈনিক কাজ = ${a} − ${b} = ${a - b} একক।`, `সময় = ${L} ÷ ${a - b} = ${T} দিন।`],
          ans: `${f(T)} দিন`,
          chk: `${T} দিনে A গড়ে ${T} × ${a} = ${T * a}, B নষ্ট করে ${T} × ${b} = ${T * b}; নিট ${T * a - T * b} = ${L} ✓`,
          trap: `সাধারণ একসাথের সূত্র XY/(X + Y) = ${f((X * Y) / (X + Y))} বসানো — ভুল, কারণ B সাহায্য করছে না, উল্টো কাজ করছে; দৈনিক কাজ যোগ নয়, বিয়োগ হবে।`,
          fast: `XY/(Y − X) = ${X} × ${Y}/(${Y} − ${X}) = ${X * Y}/${Y - X} = ${T} দিন।`,
        }),
      });
    },
  },
  {
    id: 'join', lvl: 2, bn: 'পরে যোগ দেওয়া',
    gen() {
      for (;;) {
        const { e: [a, b], L } = team(2, (e) => [e[0], e[1]]), X = L / a, Y = L / b, d = ri(1, 12);
        if (d * a >= L) continue;
        const rem = L - d * a, t = rem / (a + b);
        if (!Number.isInteger(t)) continue;
        const askTot = Math.random() < 0.6, ans = askTot ? d + t : t;
        return mk({
          en: `A can do a work in ${X} days and B in ${Y} days. A starts the work alone and B joins him after ${d} days. ${askTot ? 'In how many days in all is the work completed?' : 'For how many days did B work?'}`,
          bn: `A একটি কাজ ${X} দিনে এবং B ${Y} দিনে করে। A একা কাজ শুরু করে, ${d} দিন পর B যোগ দেয়। ${askTot ? 'মোট কত দিনে কাজ শেষ হলো?' : 'B কত দিন কাজ করেছিল?'}`,
          ans, wrong: askTot ? [t, (L + d * b) / (a + b), d + rem / a] : [d + t, rem / b, L / (a + b)],
          steps: [`মোট কাজ = ${L}; A = ${a}, B = ${b} একক/দিন`, `${d} দিনে A একা = ${d * a} একক`, `বাকি = ${rem}; একসাথে = ${rem} ÷ ${a + b} = ${t} দিন`, askTot ? `মোট = ${d} + ${t} = ${d + t} দিন` : `B কাজ করেছে ${t} দিন`],
          trick: 'যে আগে একা কাজ করেছে তার কাজ আগে বাদ দাও, তারপর দুজনের মিলিত দৈনিক কাজ দিয়ে ভাগ।',
          explain: XP({
            g: `A একা ${X} দিনে, B একা ${Y} দিনে কাজটি করে। প্রথম ${d} দিন A একা কাজ করল, তারপর B যোগ দিল।`,
            find: askTot ? 'শুরু থেকে মোট কত দিনে কাজ শেষ হলো।' : 'B কত দিন কাজ করেছিল।',
            rule: 'কাজটাকে দুই টুকরো করি: (1) A একা d দিন, (2) বাকিটা A + B একসাথে। প্রতিটা টুকরোর কাজ = দৈনিক কাজ × দিন। দ্বিতীয় টুকরো = বাকি কাজ ÷ (A + B-র দৈনিক কাজ)।',
            s: [`মোট কাজ = ${TW(L, X, Y)} একক; A দৈনিক ${L} ÷ ${X} = ${a}, B দৈনিক ${L} ÷ ${Y} = ${b} একক।`, `A একা ${d} দিনে করে ${d} × ${a} = ${d * a} একক।`, `বাকি = ${L} − ${d * a} = ${rem} একক।`, `A + B দৈনিক = ${a} + ${b} = ${a + b}; বাকি কাজে লাগে ${rem} ÷ ${a + b} = ${t} দিন — এই ${t} দিনই B কাজ করেছে।`, askTot && `মোট = ${d} + ${t} = ${d + t} দিন।`],
            ans: `${f(ans)} দিন`,
            chk: `A করেছে ${d + t} দিন × ${a} = ${(d + t) * a}, B করেছে ${t} × ${b} = ${t * b}; যোগ ${(d + t) * a + t * b} = ${L} ✓`,
            trap: askTot ? `শুধু একসাথের ${t} দিন লেখা — শুরুর ${d} দিন A একা যা করেছে সেটাও মোট সময়ে ধরতে হবে।` : `${d} + ${t} = ${d + t} লেখা — B তো প্রথম ${d} দিন ছিল না।`,
          }),
        });
      }
    },
  },
  {
    id: 'ktimes', lvl: 2, bn: 'k গুণ ভালো কর্মী, n দিন কম লাগে',
    gen() {
      const k = pick([2, 3, 4, 5]), j = ri(1, 12), t = (k + 1) * j, n = (k - 1) * t, B = k * t, T = (k * t) / (k + 1), md = ri(0, 2), ans = [T, t, B][md];
      const kk = k === 2 ? 'twice' : k === 3 ? 'thrice' : `${k} times`;
      return mk({
        en: `A is ${kk} as good a workman as B and therefore takes ${n} days less than B to finish a work. In how many days can ${['A and B together', 'A alone', 'B alone'][md]} finish it?`,
        bn: `A, B-এর চেয়ে ${k} গুণ ভালো কর্মী, তাই একটি কাজ শেষ করতে B-এর চেয়ে ${n} দিন কম নেয়। ${['A ও B একসাথে', 'A একা', 'B একা'][md]} কাজটি কত দিনে করবে?`,
        ans, wrong: [[t, T, t][md], [B, B, n][md], [n / (k + 1), n / k, n * k][md]],
        steps: [`দক্ষতা A : B = ${k} : 1 → সময় A : B = 1 : ${k}`, `ধরি A = t, B = ${k}t; পার্থক্য ${k - 1}t = ${n} → t = ${t}`, `A = ${t} দিন, B = ${B} দিন`, md === 0 ? `একসাথে = ${t} × ${B}/(${t} + ${B}) = ${T} দিন` : `উত্তর ${ans} দিন`],
        trick: 'সময়ের পার্থক্য (k − 1) ভাগ = n দিন। তারপর একসাথে = B-র সময় ÷ (k + 1)।',
        explain: XP({
          g: `A, B-এর চেয়ে ${k} গুণ ভালো কর্মী (দৈনিক কাজ ${k} গুণ)। তাই A, B-র চেয়ে ${n} দিন কম নেয়।`,
          find: `${['A ও B একসাথে', 'A একা', 'B একা'][md]} কত দিনে কাজটি করবে।`,
          rule: `দক্ষতা ${k} : 1 হলে সময় উল্টো, 1 : ${k} (কাজ একই, Work = Efficiency × Time)। ধরি A-র সময় t দিন, তাহলে B-র ${k}t দিন। পার্থক্য ${k}t − t = ${k - 1}t = ${n} থেকে t পাব।${md === 0 ? ' তারপর একসাথে T = XY/(X + Y)।' : ''}`,
          s: [`সময় A : B = 1 : ${k}; A = t, B = ${k}t।`, `পার্থক্য: ${k}t − t = ${k - 1}t = ${n}।`, `t = ${n} ÷ ${k - 1} = ${t}; তাই A = ${t} দিন, B = ${k} × ${t} = ${B} দিন।`, md === 0 && `একসাথে = ${t} × ${B}/(${t} + ${B}) = ${t * B}/${t + B} = ${T} দিন।`],
          ans: `${f(ans)} দিন`,
          chk: `B − A = ${B} − ${t} = ${n} দিন ✓; B/A = ${B}/${t} = ${k} ✓`,
          trap: md === 0 ? `A-র সময় ${t} দিনকেই উত্তর ধরা — প্রশ্ন দুজনের একসাথের সময় চাইছে।` : `পার্থক্যকে ${k - 1} দিয়ে ভাগ না করে সরাসরি ${n}-কে ${k} দিয়ে ভাগ বা গুণ করা — সময়ের পার্থক্য ${k - 1} ভাগের সমান।`,
          fast: `A = n/(k − 1) = ${n}/${k - 1} = ${t}, B = ${k} × ${t} = ${B}${md === 0 ? `, একসাথে = B/(k + 1) = ${B}/${k + 1} = ${T}` : ''}।`,
        }),
      });
    },
  },
  {
    id: 'mdhpart', lvl: 3, bn: 'MDH পদ্ধতি: কাজের অংশ',
    gen() {
      for (;;) {
        const q = ri(2, 6), p = ri(1, q - 1), M1 = ri(4, 30), D1 = ri(4, 30), H1 = pick([4, 5, 6, 8, 9, 10]), M2 = ri(4, 40), H2 = pick([4, 5, 6, 7, 8, 9, 10, 12]);
        if (gcd(p, q) !== 1 || M1 === M2) continue;
        const D2 = (M1 * D1 * H1 * (q - p)) / (p * M2 * H2);
        if (!Number.isInteger(D2) || D2 < 2 || D2 > 90) continue;
        return mk({
          en: `${M1} men working ${H1} hours a day can complete ${p}/${q} of a work in ${D1} days. In how many days will ${M2} men working ${H2} hours a day complete the remaining work?`,
          bn: `${M1} জন লোক দৈনিক ${H1} ঘণ্টা কাজ করে ${D1} দিনে একটি কাজের ${p}/${q} অংশ শেষ করে। ${M2} জন লোক দৈনিক ${H2} ঘণ্টা কাজ করে বাকি কাজ কত দিনে শেষ করবে?`,
          ans: D2, wrong: [(M1 * D1 * H1) / (M2 * H2), (M1 * D1 * H1 * q) / (p * M2 * H2), (M1 * D1 * H1 * p) / ((q - p) * M2 * H2)],
          steps: ['M₁D₁H₁/W₁ = M₂D₂H₂/W₂', `W₁ = ${p}/${q}, W₂ = 1 − ${p}/${q} = ${q - p}/${q}`, `${M1} × ${D1} × ${H1}/${p} = ${M2} × D × ${H2}/${q - p}`, `D = ${M1 * D1 * H1} × ${q - p} ÷ (${p} × ${M2 * H2}) = ${D2} দিন`],
          trick: 'W-তে ভগ্নাংশের শুধু লব রাখলেই হয় (হর দুদিকে কাটে)। বাকি কাজ = 1 − করা অংশ।',
          explain: XP({
            g: `${M1} জন লোক দৈনিক ${H1} ঘণ্টা করে ${D1} দিনে কাজের ${p}/${q} অংশ করেছে। বাকি কাজ করবে ${M2} জন লোক, দৈনিক ${H2} ঘণ্টা।`,
            find: 'বাকি কাজ শেষ করতে কত দিন লাগবে।',
            rule: `মোট শ্রম-ঘণ্টা (লোক × দিন × ঘণ্টা) কাজের পরিমাণের সমানুপাতিক। তাই M₁D₁H₁/W₁ = M₂D₂H₂/W₂ (M = লোক, D = দিন, H = দৈনিক ঘণ্টা, W = কাজের অংশ)। বাকি কাজ W₂ = 1 − ${p}/${q} = ${q - p}/${q}।`,
            s: [`W₁ = ${p}/${q}, W₂ = ${q - p}/${q}; দুটোর হর ${q} একই, তাই শুধু লব ${p} আর ${q - p} রাখলেই চলে।`, `${M1} × ${D1} × ${H1}/${p} = ${M2} × D × ${H2}/${q - p}।`, `বাম দিক: ${M1 * D1 * H1}/${p}; আড়গুণ: D = ${M1 * D1 * H1} × ${q - p} ÷ (${p} × ${M2} × ${H2})।`, `= ${M1 * D1 * H1 * (q - p)} ÷ ${p * M2 * H2} = ${D2} দিন।`],
            ans: `${f(D2)} দিন`,
            chk: `প্রথম দল ${M1 * D1 * H1} শ্রম-ঘণ্টায় ${p} ভাগ; দ্বিতীয় দল ${M2} × ${D2} × ${H2} = ${M2 * D2 * H2} শ্রম-ঘণ্টায় ${q - p} ভাগ; প্রতি ভাগে ${f((M1 * D1 * H1) / p)} = ${f((M2 * D2 * H2) / (q - p))} ✓`,
            trap: `W বাদ দিয়ে পুরো কাজ ধরে ${f((M1 * D1 * H1) / (M2 * H2))} দিন লেখা, বা W₂-তে বাকি অংশের বদলে ${p}/${q} বসানো — প্রশ্ন বাকি কাজের সময় চায়।`,
          }),
        });
      }
    },
  },
  {
    id: 'assist', lvl: 3, bn: 'একান্তর দিনে সাহায্য',
    gen() {
      for (;;) {
        const { e: [a, b, c], L } = team(3, (e) => [...e], 240), X = L / a, Y = L / b, Z = L / c, cyc = 2 * a + b + c, n = Math.floor(L / cyc), rem = L - n * cyc;
        let days, last;
        if (rem === 0) { days = 2 * n; last = `বাকি 0 → মোট ${days} দিন`; }
        else if (rem <= a + b) { days = 2 * n + rem / (a + b); last = `বাকি ${rem}; পরের দিন A + B (${a + b}/দিন): ${fr(rem, a + b)} দিন → মোট ${f(days)} দিন`; }
        else { days = 2 * n + 1 + (rem - a - b) / (a + c); last = `বাকি ${rem}; A + B 1 দিনে ${a + b}, তারপর A + C: ${fr(rem - a - b, a + c)} দিন → মোট ${f(days)} দিন`; }
        if (n < 1 || !Number.isInteger(days * 4)) continue;
        return mk({
          en: `A, B and C can do a work in ${X}, ${Y} and ${Z} days respectively. A does the work every day and is assisted by B and C on alternate days, B helping on the first day. In how many days will the work be finished?`,
          bn: `A, B ও C একটি কাজ যথাক্রমে ${X}, ${Y} ও ${Z} দিনে করে। A প্রতিদিন কাজ করে, আর B ও C একদিন অন্তর পালা করে তাকে সাহায্য করে (প্রথম দিন B)। কাজটি কত দিনে শেষ হবে?`,
          ans: days, wrong: [L / (a + b + c), (2 * L) / cyc, Math.ceil(days) + 1, L / (a + (b + c) / 2) + 1],
          steps: [`মোট কাজ = ${L}; A = ${a}, B = ${b}, C = ${c} একক/দিন`, `2 দিনে = (A + B) + (A + C) = ${a + b} + ${a + c} = ${cyc} একক`, `${n} জোড়া (${2 * n} দিন) → ${n * cyc} একক`, last],
          trick: 'প্রতি 2 দিনের চক্রে A দুবার, B ও C একবার করে। শেষ ভাঙা দিনে কে কাজ করছে সেটাই ফাঁদ।',
          explain: XP({
            g: `A ${X} দিনে, B ${Y} দিনে, C ${Z} দিনে কাজটি একা করে। A রোজ কাজ করে; দিন 1-এ B, দিন 2-এ C, দিন 3-এ আবার B — এভাবে সাহায্য করে।`,
            find: 'কাজটি মোট কত দিনে শেষ হবে।',
            rule: 'প্রতি 2 দিনে একটা চক্র: দিন 1-এ (A + B), দিন 2-এ (A + C)। চক্রের কাজ = (A + B) + (A + C)। পূর্ণ চক্রগুলোর পর যা বাকি, সেটা পরের দিনের জুটি (আগে A + B, তারপর A + C) শেষ করে। LCM দিয়ে মোট কাজ একক ধরলে হিসাব পূর্ণসংখ্যায় হয়।',
            s: [`মোট কাজ = ${TW(L, X, Y, Z)} একক; A = ${a}, B = ${b}, C = ${c} একক/দিন।`, `চক্র (2 দিন) = (${a} + ${b}) + (${a} + ${c}) = ${a + b} + ${a + c} = ${cyc} একক।`, `${L} ÷ ${cyc} = ${n} পূর্ণ চক্র → ${2 * n} দিনে ${n * cyc} একক; বাকি ${rem} একক।`, rem === 0 ? 'বাকি কিছু নেই।' : rem <= a + b ? `পরের দিন A + B (${a + b}/দিন): ${rem}/${a + b} = ${fr(rem, a + b)} দিন।` : `পরের দিন A + B পুরো দিনে ${a + b} একক, বাকি ${rem - a - b}; তার পরের দিন A + C (${a + c}/দিন): ${fr(rem - a - b, a + c)} দিন।`, `মোট = ${f(days)} দিন।`],
            ans: `${f(days)} দিন`,
            chk: `চক্রে ${n * cyc}${rem ? ` + শেষ অংশে ${rem}` : ''} = ${L} একক = পুরো কাজ ✓`,
            trap: `তিনজনকে রোজ একসাথে ধরে ${f(L / (a + b + c))} দিন লেখা — B আর C একদিন অন্তর আসে, রোজ নয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'stages', lvl: 3, bn: 'ধাপে ধাপে কর্মী বদল',
    gen() {
      for (;;) {
        const { e: [a, b, c], L } = team(3, (e) => [...e], 240), X = L / a, Y = L / b, Z = L / c, d = ri(1, 10);
        if (d * (a + b) >= L) continue;
        const rem = L - d * (a + b), t = rem / (a + c);
        if (!Number.isInteger(t) || t < 1) continue;
        const askTot = Math.random() < 0.6, ans = askTot ? d + t : t;
        return mk({
          en: `A, B and C can do a work in ${X}, ${Y} and ${Z} days respectively. A and B start the work together. After ${d} day${d > 1 ? 's' : ''}, B leaves and C joins A. ${askTot ? 'In how many days in all is the work completed?' : 'For how many days did C work?'}`,
          bn: `A, B ও C একটি কাজ যথাক্রমে ${X}, ${Y} ও ${Z} দিনে করে। A ও B একসাথে কাজ শুরু করে। ${d} দিন পর B চলে যায় এবং C, A-র সাথে যোগ দেয়। ${askTot ? 'মোট কত দিনে কাজ শেষ হলো?' : 'C কত দিন কাজ করেছিল?'}`,
          ans, wrong: askTot ? [t, d + rem / (a + b + c), L / (a + c)] : [d + t, rem / c, L / (a + b + c)],
          steps: [`মোট কাজ = ${L}; A = ${a}, B = ${b}, C = ${c} একক/দিন`, `${d} দিনে A + B = ${d} × ${a + b} = ${d * (a + b)}`, `বাকি = ${rem}; A + C দৈনিক ${a + c} → ${rem} ÷ ${a + c} = ${t} দিন`, askTot ? `মোট = ${d} + ${t} = ${d + t} দিন` : `C কাজ করেছে ${t} দিন`],
          trick: 'প্রতিটি ধাপে কে কে কাজ করছে আলাদা করে লেখো, ধাপের কাজ মোট থেকে বাদ দিতে থাকো।',
          explain: XP({
            g: `A ${X} দিনে, B ${Y} দিনে, C ${Z} দিনে কাজটি একা করে। প্রথম ${d} দিন A + B কাজ করল; তারপর B চলে গেল, C এসে A-র সাথে বাকিটা শেষ করল।`,
            find: askTot ? 'মোট কত দিনে কাজ শেষ হলো।' : 'C কত দিন কাজ করেছিল।',
            rule: 'প্রতিটা ধাপে কারা কাজ করছে আলাদা করে দেখো। ধাপের কাজ = (সেই ধাপের লোকদের দৈনিক কাজের যোগ) × দিন। প্রথম ধাপের কাজ মোট থেকে বাদ দিয়ে বাকিটা দ্বিতীয় ধাপের দৈনিক কাজ দিয়ে ভাগ করি।',
            s: [`মোট কাজ = ${TW(L, X, Y, Z)} একক; A = ${a}, B = ${b}, C = ${c} একক/দিন।`, `ধাপ 1: A + B ${d} দিনে = ${d} × (${a} + ${b}) = ${d * (a + b)} একক।`, `বাকি = ${L} − ${d * (a + b)} = ${rem} একক।`, `ধাপ 2: A + C দৈনিক ${a} + ${c} = ${a + c}; সময় = ${rem} ÷ ${a + c} = ${t} দিন (এটাই C-র কাজের দিন)।`, askTot && `মোট = ${d} + ${t} = ${d + t} দিন।`],
            ans: `${f(ans)} দিন`,
            chk: `${d * (a + b)} + ${t} × ${a + c} = ${d * (a + b)} + ${t * (a + c)} = ${L} ✓`,
            trap: askTot ? `শুধু দ্বিতীয় ধাপের ${t} দিন লেখা — প্রথম ${d} দিনও যোগ করতে হবে।` : `মোট ${d + t} দিন লেখা — C প্রথম ${d} দিন ছিল না।`,
          }),
        });
      }
    },
  },
  {
    id: 'diffT', lvl: 3, bn: 'সময়ের পার্থক্য ও একসাথের সময় (দ্বিঘাত)',
    gen() {
      for (;;) {
        const b = ri(2, 70), d = ri(1, 70), T = (b * (b + d)) / (2 * b + d);
        if (!Number.isInteger(T) || T < 2) continue;
        const askA = Math.random() < 0.5, ans = askA ? b + d : b, o = (d * T) / b;
        return mk({
          en: `${Math.random() < 0.5 ? `A takes ${d} days more than B to do a certain work` : `B can finish a job ${d} days sooner than A`}. Working together, they can finish it in ${T} days. In how many days can ${askA ? 'A' : 'B'} alone finish the work?`,
          bn: `একটি কাজ করতে A, B-এর চেয়ে ${d} দিন বেশি নেয়। দুজনে একসাথে কাজটি ${T} দিনে শেষ করে। ${askA ? 'A' : 'B'} একা কাজটি কত দিনে করবে?`,
          ans, wrong: askA ? [b, 2 * T, 2 * T + d] : [b + d, 2 * T, 2 * T - d > 0 ? 2 * T - d : T + 1],
          steps: [`ধরি B = x, A = x + ${d}`, `1/x + 1/(x + ${d}) = 1/${T} → x²${d === 2 * T ? '' : ` ${d - 2 * T < 0 ? '−' : '+'} ${Math.abs(d - 2 * T) === 1 ? '' : Math.abs(d - 2 * T)}x`} − ${d * T} = 0`, `(x − ${b})(x + ${f(o)}) = 0 → x = ${b}`, `B = ${b} দিন, A = ${b + d} দিন`],
          trick: `অপশন বসাও: B ও B + ${d} নিয়ে XY/(X + Y) = ${T} হয় কিনা দেখো — দ্বিঘাত সমাধানের চেয়ে দ্রুত।`,
          explain: XP({
            g: `A, B-এর চেয়ে ${d} দিন বেশি নেয়। দুজনে একসাথে ${T} দিনে কাজটি করে।`,
            find: `${askA ? 'A' : 'B'} একা কত দিনে কাজটি করবে।`,
            rule: `ধরি B = x দিন, তাহলে A = x + ${d} দিন। একসাথে দৈনিক কাজ যোগ হয়: 1/x + 1/(x + ${d}) = 1/${T}। আড়গুণ করলে ${T}(2x + ${d}) = x(x + ${d}), অর্থাৎ x² + (${d} − 2 × ${T})x − ${d} × ${T} = 0 — একটা দ্বিঘাত সমীকরণ। ধনাত্মক মূলটাই উত্তর।`,
            s: [`${T}(x + ${d}) + ${T}x = x(x + ${d}) → ${2 * T}x + ${d * T} = x² + ${d}x।`, `x² + (${d} − ${2 * T})x − ${d * T} = 0।`, `উৎপাদকে ভাঙি: দুটো সংখ্যা যাদের গুণফল −${d * T} আর যোগফল ${d - 2 * T < 0 ? '−' : ''}${Math.abs(d - 2 * T)}: −${b} ও +${f(o)}। তাই (x − ${b})(x + ${f(o)}) = 0।`, `x = ${b} (ঋণাত্মক মূল −${f(o)} বাদ, দিন ঋণাত্মক হয় না)।`, `B = ${b} দিন, A = ${b} + ${d} = ${b + d} দিন।`],
            ans: `${f(ans)} দিন`,
            chk: `${b} × ${b + d}/(${b} + ${b + d}) = ${b * (b + d)}/${2 * b + d} = ${T} ✓`,
            trap: `একসাথের সময় দ্বিগুণ করে ${2 * T} দিন ধরা — সেটা তখনই ঠিক যখন দুজন সমান দক্ষ; এখানে তারা সমান নয়।`,
            fast: `অপশন থেকে B = ${b} নিয়ে A = ${b + d} বসিয়ে XY/(X + Y) = ${T} মিলছে কিনা দেখলেই হয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'wagefrac', lvl: 3, bn: 'জোড়ায় করা কাজের অংশ থেকে মজুরি',
    gen() {
      for (;;) {
        const d = pick([7, 11, 13, 17, 19, 23]), pAB = ri(2, d - 1), pBC = ri(2, d - 1), b = pAB + pBC - d;
        if (b < 1 || b >= pAB || b >= pBC) continue;
        const a = pAB - b, c = pBC - b, u = ri(5, 60) * 10, P = d * u, w = ri(0, 2), part = [a, b, c][w], who = 'ABC'[w], ans = part * u;
        return mk({
          en: Math.random() < 0.5
            ? `A, B and C are paid ₹${f(P)} together for a job. A and B together are supposed to do ${pAB}/${d} of the work, and B and C together ${pBC}/${d} of the work. How much should ${who} be paid?`
            : `A, B and C undertake a work for ₹${f(P)}. A and B together do ${pAB}/${d} of it and B and C together do ${pBC}/${d} of it. Find the share of ${who}.`,
          bn: `A, B ও C একটি কাজের জন্য মোট ₹${f(P)} পাবে। A ও B মিলে কাজের ${pAB}/${d} অংশ এবং B ও C মিলে ${pBC}/${d} অংশ করে। ${who}-র ভাগ কত?`,
          ans, pre: '₹', wrong: [[a, b, c][(w + 1) % 3] * u, [a, b, c][(w + 2) % 3] * u, P / 3, (pAB * u) / 2],
          steps: [
            `A + B = ${pAB}/${d}, B + C = ${pBC}/${d}, A + B + C = 1`,
            `C = 1 − ${pAB}/${d} = ${c}/${d}; A = 1 − ${pBC}/${d} = ${a}/${d}`,
            `B = 1 − ${a}/${d} − ${c}/${d} = ${b}/${d}`,
            `${who}-র ভাগ = ${f(P)} × ${part}/${d} = ₹${f(ans)}`,
          ],
          trick: 'তিনজনে মিলে পুরো কাজ (1)। C = 1 − (A + B), A = 1 − (B + C), তারপর B = যা বাকি থাকে।',          explain: XP({
            g: `মোট মজুরি ₹${f(P)}। A ও B মিলে কাজের ${pAB}/${d} অংশ করেছে, B ও C মিলে ${pBC}/${d} অংশ। তিনজনে মিলে পুরো কাজ (= 1)।`,
            find: `${who}-র ভাগে কত টাকা।`,
            rule: 'মজুরি করা কাজের অনুপাতে ভাগ হয়। A + B + C = 1 (পুরো কাজ)। তাই C = 1 − (A + B), A = 1 − (B + C), আর B = 1 − A − C। Share = Total × নিজের অংশ।',
            s: [`C = 1 − ${pAB}/${d} = ${c}/${d}।`, `A = 1 − ${pBC}/${d} = ${a}/${d}।`, `B = 1 − ${a}/${d} − ${c}/${d} = ${b}/${d}।`, `${who}-র ভাগ = ${f(P)} × ${part}/${d} = ${f(P / d)} × ${part} = ₹${f(ans)}।`],
            ans: `₹${f(ans)}`,
            chk: `A ₹${f(a * u)} + B ₹${f(b * u)} + C ₹${f(c * u)} = ₹${f(P)} ✓; A + B = ${pAB}/${d} ✓`,
            trap: `A + B-র অংশকে অর্ধেক করে প্রত্যেককে ${pAB}/${2 * d} ধরা — দুজন সমান কাজ করেছে এমন কোনো তথ্য নেই; 1 থেকে বিয়োগ করেই অংশ বের করতে হয়।`,
          }),
        });
      }
    },
  },
  {
    id: 'moremen', lvl: 2, bn: 'সময়মতো শেষ করতে আরও কত লোক',
    gen() {
      for (;;) {
        const q = pick([2, 3, 4, 5, 6]), p = ri(1, q - 1), N = ri(2, 12) * 5, d = ri(2, 30), D = d + ri(2, 40);
        if (gcd(p, q) !== 1) continue;
        const need = (N * d * (q - p)) / (p * (D - d)), extra = need - N;
        if (!Number.isInteger(need) || extra < 1 || extra > 150) continue;
        const v = Math.random() < 0.5;
        return mk({
          en: v ? `${N} men were employed to finish a work in ${D} days. After ${d} days, only ${p}/${q} of the work was done. How many more men must be employed to finish the work on time?`
            : `A contractor engaged ${N} workers to complete a job in ${D} days. At the end of ${d} days he found that just ${p}/${q} of the job was complete. How many additional workers are needed to complete it in time?`,
          bn: `${N} জন লোককে ${D} দিনে একটি কাজ শেষ করতে লাগানো হলো। ${d} দিন পর দেখা গেল কাজের মাত্র ${p}/${q} অংশ হয়েছে। সময়মতো শেষ করতে আরও কতজন লোক লাগবে?`,
          ans: extra, wrong: [need, (N * (q - p)) / p - N > 0 ? (N * (q - p)) / p : extra + 5, (N * D) / (D - d) - N],
          steps: [`${N} × ${d} = ${N * d} man-days-এ ${p}/${q} অংশ`, `বাকি ${q - p}/${q} অংশে লাগবে ${N * d} × ${q - p}/${p} = ${(N * d * (q - p)) / p} man-days`, `বাকি দিন = ${D} − ${d} = ${D - d} → লোক = ${(N * d * (q - p)) / p} ÷ ${D - d} = ${need}`, `আরও লোক = ${need} − ${N} = ${extra}`],
          trick: `M₁D₁/W₁ = M₂D₂/W₂: ${N} × ${d}/${p} = M × ${D - d}/${q - p} → M = ${need}; প্রশ্ন "আরও কত" চাইলে ${N} বিয়োগ।`,
          explain: XP({
            g: `${N} জন লোক ${D} দিনে কাজ শেষ করার কথা। ${d} দিনে হয়েছে মাত্র ${p}/${q} অংশ। বাকি আছে ${D} − ${d} = ${D - d} দিন আর ${q - p}/${q} অংশ কাজ।`,
            find: 'বাকি সময়ে বাকি কাজ শেষ করতে আরও কতজন লোক যোগ করতে হবে।',
            rule: `কাজ ∝ লোক × দিন (man-days)। MDH সূত্র (ঘণ্টা ছাড়া): M₁D₁/W₁ = M₂D₂/W₂, M = লোক, D = দিন, W = কাজের অংশ। প্রথমে মোট কত লোক লাগবে (M₂) বের করব, তারপর আগের ${N} জন বাদ দেব — কারণ তারা তো আছেই।`,
            s: [`M₁ = ${N}, D₁ = ${d}, W₁ = ${p}/${q}; D₂ = ${D - d}, W₂ = ${q - p}/${q} (হর একই, তাই শুধু ${p} আর ${q - p} রাখি)।`, `${N} × ${d}/${p} = M₂ × ${D - d}/${q - p}।`, `M₂ = ${N * d} × ${q - p} ÷ (${p} × ${D - d}) = ${N * d * (q - p)} ÷ ${p * (D - d)} = ${need} জন।`, `আরও লোক = ${need} − ${N} = ${extra} জন।`],
            ans: `${f(extra)}`,
            chk: `${need} জন × ${D - d} দিন = ${need * (D - d)} man-days; প্রতি ভাগে ${f((need * (D - d)) / (q - p))} = প্রথম অংশের ${N * d}/${p} = ${f((N * d) / p)} ✓`,
            trap: `মোট লোক ${need}-কেই উত্তর লেখা — প্রশ্ন "আরও কতজন" চায়, তাই আগের ${N} জন বাদ দিতে হবে।`,
          }),
        });
      }
    },
  },
];

const FIG_W = `<svg viewBox="0 0 340 150" role="img" aria-label="মোট কাজ 30 একক, A দৈনিক 2 ও B দৈনিক 3 একক, 6 দিনে শেষ"><text x="15" y="22" fill="currentColor" font-size="14">মোট কাজ = LCM(15, 10) = 30 একক</text><g stroke="currentColor" stroke-width="2">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${15 + i * 52}" y="40" width="20" height="40" fill="var(--c)" fill-opacity="0.45"/><rect x="${35 + i * 52}" y="40" width="30" height="40" fill="none"/>`).join('')}</g><g fill="currentColor" font-size="13" text-anchor="middle">${[1, 2, 3, 4, 5, 6].map((d, i) => `<text x="${40 + i * 52}" y="98">দিন ${d}</text>`).join('')}</g><g fill="currentColor" font-size="13"><text x="15" y="124"><tspan fill="var(--c)">■</tspan> A = 2/দিন, □ B = 3/দিন</text><text x="15" y="143">একসাথে 5/দিন → 30 ÷ 5 = 6 দিন</text></g></svg>`;

const lessons = [
  {
    t: 'কাজের মূল ধারণা: একক (ভগ্নাংশ) পদ্ধতি', lvl: 1, drill: ['together', 'frac', 'partial'],
    explain: [
      'কাজ (Work) মানে একটা নির্দিষ্ট জিনিস শেষ করা — একটা দেয়াল রং করা, 60টা খাতা বাঁধানো, একটা মাঠ খোঁড়া। পুরো কাজটাকে আমরা "1" ধরি (1টা সম্পূর্ণ কাজ)। Time মানে কত দিন লাগল। আর Efficiency (দক্ষতা) মানে একজন 1 দিনে কাজের কতটা করে — অর্থাৎ দৈনিক কাজ।',
      'মূল সম্পর্ক: Work = Efficiency × Time। রোজ যতটা করো × যত দিন করো = মোট যতটা হলো। যেমন রাজু রোজ 5টা খাতা বাঁধায়, 4 দিনে বাঁধায় 5 × 4 = 20টা। এখান থেকে দুটো উল্টো রূপ: Efficiency = Work ÷ Time আর Time = Work ÷ Efficiency।',
      'কেন 1/X? A একটা কাজ X দিনে শেষ করলে প্রতিদিন সমান কাজ করে কাজটা X ভাগে ভাগ করে নেয়। তাই 1 দিনে করে 1/X অংশ। ছোট উদাহরণ: A 4 দিনে একটা দেয়াল রং করে → রোজ দেয়ালের 1/4 অংশ; 4 দিনে 4 × 1/4 = 1 = পুরো দেয়াল।',
      'দুজন একসাথে কাজ করলে দিন যোগ হয় না, দৈনিক কাজ যোগ হয়: 1/X + 1/Y। এই যোগফলটাই একসাথের দৈনিক কাজ = 1/T। তাই 1/T = 1/X + 1/Y → T = XY/(X + Y)। X = 4, Y = 12 হলে দৈনিক 1/4 + 1/12 = 3/12 + 1/12 = 4/12 = 1/3 → T = 3 দিন; সূত্রে 4 × 12/(4 + 12) = 48/16 = 3 ✓।',
      'কোথায় লাগে: "A একা X দিনে, B একা Y দিনে, একসাথে কত দিন?", "d দিনে কাজের কত অংশ হলো / বাকি থাকল?", "p/q অংশ d দিনে হলে পুরো কাজ কত দিনে?" (পুরো = d × q/p, কারণ 1 অংশ = d ÷ p/q)।',
      'সবচেয়ে বড় ভুল: দিন যোগ করা বা গড় নেওয়া। দুজন মিলে কাজ করলে সময় কমে — তাই একসাথের সময় দুজনের মধ্যে যে দ্রুত, তার সময়ের চেয়েও কম হবে। উত্তর বড় এলে বুঝবে ভুল হয়েছে।',
    ],
    points: [
      'A একটি কাজ X দিনে করলে 1 দিনে করে কাজের 1/X অংশ।',
      'একসাথে কাজ করলে দৈনিক অংশ যোগ হয়: 1/X + 1/Y।',
      'd দিনে কাজের অংশ = d × দৈনিক অংশ; বাকি = 1 − করা অংশ।',
      'p/q অংশ d দিনে হলে পুরো কাজ = d × q/p দিন।',
    ],
    formula: ['Work = Efficiency × Time', '1 day work = 1/X', 'Together: 1/T = 1/X + 1/Y → T = XY/(X + Y)', 'Three: T = XYZ/(XY + YZ + ZX)', 'Whole time = d × q/p (if p/q of work takes d days)'],
    exs: [
      {
        q: 'A একটি কাজ 15 দিনে, B 10 দিনে করে। একসাথে কত দিনে শেষ করবে?',
        steps: [
          'Formula: 1/T = 1/X + 1/Y, যেখানে X = A-র একার সময়, Y = B-র একার সময়, T = একসাথের সময়।',
          'A 15 দিনে পুরো কাজ করে, তাই 1 দিনে করে 1/15 অংশ।',
          'B 10 দিনে করে, তাই 1 দিনে করে 1/10 অংশ।',
          'একসাথে 1 দিনে = 1/15 + 1/10। হর মেলাতে LCM(15, 10) = 30: 1/15 = 2/30, 1/10 = 3/30।',
          '2/30 + 3/30 = 5/30 = 1/6 (5 দিয়ে লব-হর কাটলাম)।',
          'রোজ 1/6 অংশ হলে পুরো কাজ (1) হতে লাগে 6 দিন।',
          'সূত্রে: XY/(X + Y) = 15 × 10/(15 + 10) = 150/25 = 6 দিন।',
          'উত্তর: 6 দিন। চেক: 6 দিনে A করে 6/15 = 2/5, B করে 6/10 = 3/5; 2/5 + 3/5 = 1 ✓',
        ],
      },
      {
        q: 'A একটি কাজের 3/5 অংশ 12 দিনে করে। পুরো কাজ কত দিনে?',
        steps: [
          'Formula: Whole time = d × q/p (p/q অংশে d দিন)।',
          'কাজটাকে 5টা সমান টুকরো ভাবি; 3 টুকরো করতে 12 দিন লাগে।',
          '1 টুকরো করতে লাগে 12 ÷ 3 = 4 দিন।',
          'পুরো কাজ = 5 টুকরো → 5 × 4 = 20 দিন (সূত্রে 12 × 5/3 = 20)।',
          'উত্তর: 20 দিন। চেক: 20 দিনে রোজ 1/20, 12 দিনে 12/20 = 3/5 ✓',
        ],
      },
      {
        q: 'A 12 দিনে, B 18 দিনে একটি কাজ করে। দুজনে 4 দিন একসাথে কাজ করলে কাজের কত অংশ বাকি থাকবে?',
        steps: [
          'দৈনিক কাজ যোগ হয়: 1/12 + 1/18। LCM(12, 18) = 36 → 3/36 + 2/36 = 5/36 অংশ রোজ।',
          '4 দিনে = 4 × 5/36 = 20/36 = 5/9 অংশ হলো।',
          'প্রশ্ন বাকি অংশ চায়: 1 − 5/9 = 4/9।',
          'উত্তর: 4/9। চেক: 5/9 + 4/9 = 1 ✓',
        ],
      },
    ],
  },
  {
    t: 'LCM (মোট কাজ) পদ্ধতি', lvl: 1, drill: ['together', 'alone', 'three'],
    explain: [
      'Lesson 1-এ ভগ্নাংশ যোগ করতে হয়েছিল (1/15 + 1/10)। LCM পদ্ধতি একই অঙ্ক পূর্ণসংখ্যায় করে। কৌশল: মোট কাজটাকে এমন একটা সংখ্যা "একক" ধরো যেটা সবার দিন দিয়ে ভাগ যায় — সেটাই দিনগুলোর LCM।',
      'কেন চলে: কাজটা যে মাপেরই হোক, A যত দিনে শেষ করে সেটা বদলায় না। তাই মোট কাজকে 30টা ইট ধরলেও উত্তর একই আসে। 15 দিনে 30টা ইট মানে রোজ 30 ÷ 15 = 2টা; 10 দিনে 30টা মানে রোজ 3টা। এই 2 আর 3-ই দুজনের efficiency।',
      'ধাপ: (1) মোট কাজ = LCM(দিনগুলো)। (2) প্রত্যেকের efficiency = মোট কাজ ÷ নিজের দিন। (3) একসাথে efficiency যোগ। (4) Time = Total work ÷ মিলিত efficiency।',
      'একজনের সময় চাইলে উল্টো দিকে: দলের efficiency থেকে বাকিদের efficiency বিয়োগ করো। যেমন A + B রোজ 5, A একা 3 → B = 5 − 3 = 2।',
      'ভুল: দিন বিয়োগ করা (20 − 12 = 8 দিন)। দিন নয়, efficiency বিয়োগ হয়। আরেক ভুল: LCM-এর বদলে দিনের গুণফল নেওয়া — চলে, কিন্তু সংখ্যা বড় হয়ে হিসাবে ভুলের সম্ভাবনা বাড়ে।',
    ],
    points: [
      'ভগ্নাংশ এড়াতে মোট কাজকে দিনগুলোর LCM একক ধরো।',
      'দৈনিক কাজ (efficiency) = মোট কাজ ÷ দিন।',
      'সময় = মোট কাজ ÷ মোট দৈনিক কাজ।',
      'একজনের সময় চাইলে: দলের দৈনিক কাজ − বাকিদের দৈনিক কাজ।',
    ],
    fig: FIG_W,
    formula: ['Total work = LCM of days', 'Efficiency = Total work ÷ Days', 'Time = Total work ÷ Efficiency'],
    exs: [
      {
        q: 'A একটি কাজ 15 দিনে, B 10 দিনে করে। একসাথে কত দিন? (Lesson 1-এর প্রশ্নটাই LCM-এ)',
        steps: [
          'মোট কাজ = LCM(15, 10) = 30 একক (30, 15 আর 10 দুটো দিয়েই ভাগ যায়)।',
          'A-র efficiency = 30 ÷ 15 = 2 একক/দিন।',
          'B-র efficiency = 30 ÷ 10 = 3 একক/দিন।',
          'একসাথে = 2 + 3 = 5 একক/দিন।',
          'Time = 30 ÷ 5 = 6 দিন।',
          'উত্তর: 6 দিন — ভগ্নাংশ পদ্ধতির উত্তরের সাথে মিলেছে ✓',
        ],
      },
      {
        q: 'A ও B একসাথে 12 দিনে, A একা 20 দিনে করে। B একা কত দিনে?',
        steps: [
          'মোট কাজ = LCM(12, 20) = 60 একক।',
          'A + B-র efficiency = 60 ÷ 12 = 5 একক/দিন।',
          'A-র efficiency = 60 ÷ 20 = 3 একক/দিন।',
          'B = 5 − 3 = 2 একক/দিন (দলের কাজ থেকে A-র ভাগ বাদ)।',
          'B একা = 60 ÷ 2 = 30 দিন।',
          'উত্তর: 30 দিন। চেক: 20 × 30/(20 + 30) = 600/50 = 12 ✓',
        ],
      },
    ],
  },
  {
    t: 'দক্ষতা (Efficiency) পদ্ধতি', lvl: 1, drill: ['eff', 'pct', 'effchange', 'ktimes'],
    explain: [
      'Lesson 2-এ efficiency বের করেছি দিন থেকে। অনেক প্রশ্নে উল্টোটা দেওয়া থাকে: "A, B-এর দ্বিগুণ দক্ষ" বা "A, B-এর চেয়ে 50% বেশি দক্ষ"। তখন দক্ষতার অনুপাতটাকেই সরাসরি দৈনিক কাজ ধরে নাও — LCM লাগে না।',
      'Work = Efficiency × Time-এ কাজ একই থাকলে Efficiency আর Time উল্টো অনুপাতে চলে। Efficiency দ্বিগুণ হলে সময় অর্ধেক। তাই A : B দক্ষতা = 3 : 2 হলে সময় A : B = 2 : 3।',
      '"p% বেশি দক্ষ" মানে দক্ষতা A : B = (100 + p) : 100। যেমন 50% বেশি → 150 : 100 = 3 : 2। B 18 দিন নিলে মোট কাজ = 2 × 18 = 36, A = 36 ÷ 3 = 12 দিন।',
      'দক্ষতা p% বাড়লে নতুন সময় = পুরনো × 100/(100 + p)। উল্টো দিকে, সময় x% কমলে দক্ষতা বাড়ে x/(100 − x) × 100 %। কারণ: সময় 100 → 80 হলে দক্ষতা 80 → 100 (উল্টো), বৃদ্ধি 20, পুরনো 80-র উপর = 25%।',
      'ফাঁদ: "50% বেশি দক্ষ, তাই 50% কম সময়" — ভুল। 18 দিনের 50% কম = 9 দিন, কিন্তু সঠিক উত্তর 12 দিন। % সরাসরি উল্টে দেওয়া যায় না, অনুপাত উল্টাতে হয়।',
    ],
    points: [
      'দক্ষতা আর সময় ব্যস্ত অনুপাতে: দক্ষতা দ্বিগুণ হলে সময় অর্ধেক।',
      'A, B-এর k গুণ দক্ষ হলে দক্ষতা A : B = k : 1; সময় A : B = 1 : k।',
      'A, B-এর চেয়ে p% বেশি দক্ষ হলে দক্ষতা A : B = (100 + p) : 100।',
      'দক্ষতা p% বাড়লে নতুন সময় = পুরনো × 100/(100 + p)।',
      'সময় x% কমলে দক্ষতা বাড়ে x/(100 − x) × 100 %।',
    ],
    formula: ['Work = Efficiency × Time', 'Efficiency ratio A : B = k : 1 → Time ratio A : B = 1 : k', 'New time = Old time × 100/(100 ± p)', 'Efficiency rise % = x/(100 − x) × 100 (time falls x%)'],
    exs: [
      {
        q: 'A, B-এর চেয়ে 50% বেশি দক্ষ। B একা 18 দিনে করে। A একা কত দিনে?',
        steps: [
          '50% বেশি দক্ষ মানে B রোজ 100 একক করলে A করে 150 একক → A : B = 150 : 100 = 3 : 2।',
          'ধরি A রোজ 3 একক, B রোজ 2 একক।',
          'মোট কাজ = B-র efficiency × B-র দিন = 2 × 18 = 36 একক।',
          'A-র সময় = 36 ÷ 3 = 12 দিন।',
          'উত্তর: 12 দিন। চেক: 12 × 3 = 36 ✓ (A বেশি দক্ষ, তাই কম দিন — যুক্তিসঙ্গত)।',
        ],
      },
      {
        q: 'A, B-এর 3 গুণ ভালো কর্মী, তাই B-এর চেয়ে 40 দিন কম নেয়। একসাথে কত দিন?',
        steps: [
          'দক্ষতা A : B = 3 : 1, তাই সময় A : B = 1 : 3।',
          'ধরি A = t দিন, B = 3t দিন; পার্থক্য 3t − t = 2t = 40 → t = 20।',
          'A = 20 দিন, B = 60 দিন।',
          'একসাথে = 20 × 60/(20 + 60) = 1200/80 = 15 দিন।',
          'উত্তর: 15 দিন। চেক: মোট কাজ 60 একক ধরলে A = 3, B = 1 → 60 ÷ 4 = 15 ✓',
        ],
      },
    ],
  },
  {
    t: 'মাঝপথে যোগ দেওয়া বা ছেড়ে যাওয়া', lvl: 2, drill: ['leave', 'join', 'stages'],
    explain: [
      'বাস্তবে সবাই শুরু থেকে শেষ পর্যন্ত থাকে না — কেউ পরে আসে, কেউ আগে চলে যায়। এমন প্রশ্নে কাজটাকে সময়ের টুকরোয় ভাগ করো: প্রতিটা টুকরোয় কারা কাজ করছে, তাদের efficiency যোগ × সেই টুকরোর দিন = সেই টুকরোর কাজ।',
      'Lesson 2-এর LCM পদ্ধতিতে মোট কাজ একক ধরো। প্রথম টুকরোর কাজ মোট থেকে বাদ দাও, বাকি কাজ = পরের টুকরোর efficiency × দিন। তাই বাকি দিন = বাকি কাজ ÷ (যারা এখন কাজ করছে তাদের efficiency)।',
      '"কাজ শেষের k দিন আগে A চলে গেল" — এখানে শুরু থেকে কত দিন A ছিল জানি না। তাই মোট সময় T ধরি: B ছিল T দিন, A ছিল (T − k) দিন। A(T − k) + B × T = মোট কাজ। সমাধান করলে T = (মোট কাজ + k × A)/(A + B)। মানে: A শেষ পর্যন্ত থাকলে k দিনে আরও k × A একক করত — সেটা যোগ করে পুরো দলের efficiency দিয়ে ভাগ।',
      'ফাঁদ: (1) প্রশ্ন "মোট দিন" চাইছে না "বাকি দিন" চাইছে — ভালো করে পড়ো। (2) বাকি কাজকে পুরো দলের efficiency দিয়ে ভাগ করা, অথচ কেউ চলে গেছে।',
    ],
    points: [
      'যতদিন যে যে কাজ করেছে, সেই কাজটা আগে মোট থেকে বাদ দাও।',
      'বাকি কাজ যারা করছে শুধু তাদের দৈনিক কাজ দিয়ে ভাগ করো।',
      '"কাজ শেষের k দিন আগে A চলে গেল": ধরো মোট T দিন, A করেছে (T − k) দিন।',
      'ধাপে ধাপে বদল হলে প্রতিটি ধাপ আলাদা লেখো।',
    ],
    formula: ['Work of a phase = (Sum of efficiencies) × Days', 'A(T − k) + B × T = Total work', 'T = (Total work + k × A)/(A + B)'],
    exs: [
      {
        q: 'A 20 দিনে, B 30 দিনে করে। দুজনে 6 দিন কাজের পর A চলে গেল। বাকি কাজ B কত দিনে করবে?',
        steps: [
          'মোট কাজ = LCM(20, 30) = 60 একক; A = 60 ÷ 20 = 3, B = 60 ÷ 30 = 2 একক/দিন।',
          'প্রথম টুকরো: 6 দিন A + B → 6 × (3 + 2) = 30 একক।',
          'বাকি কাজ = 60 − 30 = 30 একক।',
          'এখন শুধু B কাজ করছে, তাই বাকি দিন = 30 ÷ 2 = 15 দিন।',
          'উত্তর: 15 দিন। চেক: 30 + 15 × 2 = 60 ✓',
        ],
      },
      {
        q: 'A 10 দিনে, B 15 দিনে করে। কাজ শেষের 5 দিন আগে A চলে গেল। মোট কত দিন?',
        steps: [
          'মোট কাজ = LCM(10, 15) = 30; A = 3, B = 2 একক/দিন।',
          'ধরি মোট T দিন। B ছিল T দিন, A ছিল (T − 5) দিন।',
          'A-র কাজ + B-র কাজ = 30: 3(T − 5) + 2T = 30।',
          '3T − 15 + 2T = 30 → 5T = 45 → T = 9।',
          'শর্টকাট: (30 + 5 × 3)/(3 + 2) = 45/5 = 9।',
          'উত্তর: 9 দিন। চেক: A 4 দিনে 12, B 9 দিনে 18; 12 + 18 = 30 ✓',
        ],
      },
    ],
  },
  {
    t: 'জোড়ায় সময়, তিনজন ও √(xy) সূত্র', lvl: 2, drill: ['pairs', 'three', 'extra'],
    explain: [
      'তিনজনের প্রশ্নেও Lesson 2-এর নিয়ম: মোট কাজ = LCM, তারপর efficiency যোগ। নতুন জিনিস হলো "জোড়ায় সময়" — A + B, B + C, C + A-র সময় দেওয়া থাকে, একার সময় দেওয়া থাকে না।',
      'কৌশল: তিন জোড়ার efficiency যোগ করলে (A + B) + (B + C) + (C + A) = 2A + 2B + 2C = 2(A + B + C)। প্রত্যেকে দুবার এসেছে, তাই 2 দিয়ে ভাগ করলে তিনজনের মিলিত efficiency পাই। তারপর A একা = (A + B + C) − (B + C)।',
      '√(xy) সূত্র: A একা করলে একসাথের সময়ের চেয়ে x দিন বেশি, B y দিন বেশি নেয়। একসাথে T হলে A = T + x, B = T + y। 1/(T + x) + 1/(T + y) = 1/T সরল করলে T² = xy। উদাহরণ x = 4, y = 9 → T = √36 = 6; যাচাই: A = 10, B = 15, 10 × 15/25 = 6 ✓।',
      'ফাঁদ: জোড়ার যোগফলকে 2 দিয়ে ভাগ করতে ভুলে যাওয়া; দিনগুলোর গড় নেওয়া; √(xy)-এর বদলে (x + y)/2 লেখা।',
    ],
    points: [
      'A+B, B+C, C+A-র দৈনিক কাজ যোগ করলে 2(A + B + C) — তাই 2 দিয়ে ভাগ।',
      'তারপর A = (A + B + C) − (B + C)।',
      'একা A একসাথের চেয়ে x দিন বেশি, B y দিন বেশি নিলে একসাথে T = √(xy)।',
      'দিনগুলোর গড় নেওয়া চলবে না — সবসময় দৈনিক কাজ যোগ।',
    ],
    formula: ['2(A + B + C) = (A + B) + (B + C) + (C + A)', 'A = (A + B + C) − (B + C)', 'T = √(xy)'],
    exs: [
      {
        q: 'A + B 12 দিনে, B + C 15 দিনে, C + A 20 দিনে করে। তিনজন একসাথে কত দিনে?',
        steps: [
          'মোট কাজ = LCM(12, 15, 20) = 60 একক।',
          'A + B = 60 ÷ 12 = 5, B + C = 60 ÷ 15 = 4, C + A = 60 ÷ 20 = 3 একক/দিন।',
          'যোগ: 5 + 4 + 3 = 12 = 2(A + B + C)।',
          'A + B + C = 12 ÷ 2 = 6 একক/দিন।',
          'সময় = 60 ÷ 6 = 10 দিন।',
          'উত্তর: 10 দিন। চেক: 10 দিন সবচেয়ে দ্রুত জোড়ার 12 দিনের চেয়ে কম ✓',
        ],
      },
      {
        q: 'একা A একসাথের চেয়ে 4 দিন বেশি, B 9 দিন বেশি নেয়। একসাথে কত দিন?',
        steps: [
          'Formula: T = √(xy), x = 4, y = 9।',
          'xy = 4 × 9 = 36।',
          'T = √36 = 6 দিন।',
          'উত্তর: 6 দিন। চেক: A = 10, B = 15 → 10 × 15/(10 + 15) = 150/25 = 6 ✓',
        ],
      },
    ],
  },
  {
    t: 'কাজ ও মজুরি (Work & Wages)', lvl: 2, drill: ['wages', 'wagesC', 'wagefrac'],
    explain: [
      'মজুরি (wages) দেওয়া হয় কাজের পরিমাণ দেখে, সময় দেখে নয়। যে বেশি কাজ করেছে সে বেশি টাকা পাবে। তাই Share ∝ Work done = Efficiency × Days worked।',
      'দুজনে একই কয়দিন একসাথে কাজ করলে দিন সমান, তাই মজুরির অনুপাত = efficiency-র অনুপাত। Lesson 2 থেকে efficiency = মোট কাজ ÷ দিন, তাই efficiency দিনের উল্টো অনুপাতে। A 10 দিন, B 15 দিন হলে মজুরি A : B = 1/10 : 1/15 = 15 : 10 = 3 : 2।',
      'তৃতীয় জন (C) সাহায্য করলে: T দিনে A করেছে T/X অংশ, B করেছে T/Y অংশ, C-র অংশ = 1 − T/X − T/Y। টাকা ঠিক এই অংশে ভাগ হয়।',
      'ফাঁদ: দিনের অনুপাতে (10 : 15) টাকা ভাগ করা — তাহলে ধীর লোক বেশি টাকা পায়, যা উল্টো। সব সময় দেখো: বেশি দক্ষ (কম দিন) লোকের টাকা বেশি হচ্ছে কিনা।',
    ],
    points: [
      'মজুরি ভাগ হয় যে যতটা কাজ করেছে সেই অনুপাতে।',
      'সমান দিন কাজ করলে মজুরির অনুপাত = দক্ষতার অনুপাত = দিনের উল্টো অনুপাত।',
      'তৃতীয় জন সাহায্য করলে তার অংশ = 1 − বাকিদের করা অংশ।',
      'আলাদা আলাদা দিন কাজ করলে: প্রত্যেকের কাজ = দক্ষতা × তার কাজের দিন।',
    ],
    formula: ['Share ∝ Work done = Efficiency × Days worked', 'Share of A = Total × (Work of A)/(Total work)'],
    exs: [
      {
        q: 'A 10 দিনে, B 15 দিনে করে। একসাথে করে ₹1500 পেল। A-র ভাগ কত?',
        steps: [
          'মোট কাজ = LCM(10, 15) = 30; A = 30 ÷ 10 = 3, B = 30 ÷ 15 = 2 একক/দিন।',
          'দুজনে সমান দিন কাজ করেছে, তাই কাজের অনুপাত A : B = 3 : 2।',
          'মোট ভাগ = 3 + 2 = 5; 1 ভাগ = 1500 ÷ 5 = ₹300।',
          'A-র ভাগ = 3 × 300 = ₹900।',
          'উত্তর: ₹900। চেক: B পায় 2 × 300 = ₹600; 900 + 600 = 1500 ✓',
        ],
      },
      {
        q: 'A 6 দিনে, B 8 দিনে করে; C-র সাহায্যে 3 দিনে শেষ করে ₹3200 পেল। C-র ভাগ কত?',
        steps: [
          '3 দিনে A করে 3/6 = 1/2 অংশ।',
          '3 দিনে B করে 3/8 অংশ।',
          'C-র অংশ = 1 − 1/2 − 3/8 = 8/8 − 4/8 − 3/8 = 1/8।',
          'C-র ভাগ = 3200 × 1/8 = ₹400।',
          'উত্তর: ₹400। চেক: A ₹1600 + B ₹1200 + C ₹400 = ₹3200 ✓',
        ],
      },
    ],
  },
  {
    t: 'পুরুষ, মহিলা, শিশু ও MDH পদ্ধতি', lvl: 2, drill: ['mw', 'mwc', 'mb', 'mdhpart', 'moremen'],
    explain: [
      'এখানে একজন নয়, একদল মানুষ কাজ করে, আর পুরুষ, মহিলা, শিশুর efficiency আলাদা। "4 পুরুষ অথবা 6 মহিলা কাজটা 18 দিনে করে" মানে দুটো দলের দৈনিক কাজ সমান: 4M = 6W। তাই M : W = 6 : 4 = 3 : 2 — লোক যত কম লাগে, প্রত্যেকে তত দক্ষ।',
      'এরপর Lesson 3-এর মতো efficiency-কেই একক ধরো: 1 পুরুষ = 3, 1 মহিলা = 2। মোট কাজ = 4 × 3 × 18 = 216। নতুন দলের দৈনিক কাজ যোগ করে ভাগ করলেই সময়।',
      'দুই মিশ্র দল দিলে (যেমন 2M + 3B 10 দিনে, 3M + 2B 8 দিনে) — দুই দলের মোট কাজ সমান, তাই (2M + 3B) × 10 = (3M + 2B) × 8; খুলে M : B পাওয়া যায়।',
      'MDH সূত্র: কাজের পরিমাণ ∝ লোক × দিন × দৈনিক ঘণ্টা। তাই M₁D₁H₁/W₁ = M₂D₂H₂/W₂। W হলো কাজের পরিমাণ বা অংশ। যেমন 10 জন 8 দিন 6 ঘণ্টা করে 2/5 অংশ করলে 1 অংশে লাগে 480 ÷ 2 = 240 শ্রম-ঘণ্টা (5 অংশের হিসাবে)।',
      'ফাঁদ: পুরুষ-মহিলাকে সমান দক্ষ ধরে শুধু মাথা গোনা; MDH-এ W₂ = বাকি অংশ (1 − করা অংশ) বসাতে ভুলে যাওয়া।',
    ],
    points: [
      '"m জন পুরুষ অথবা w জন মহিলা" মানে m পুরুষের কাজ = w মহিলার কাজ → 1 পুরুষ : 1 মহিলা = w : m।',
      'তিন দল (পুরুষ/মহিলা/শিশু) "অথবা" দিয়ে দিলে দক্ষতা = 1/m : 1/w : 1/c, LCM দিয়ে পূর্ণসংখ্যা।',
      'দুই মিশ্র দলের শর্ত দিলে: (দল₁ দৈনিক) × দিন₁ = (দল₂ দৈনিক) × দিন₂ — এখান থেকে অনুপাত।',
      'লোক, দিন, ঘণ্টা ও কাজের অংশ থাকলে MDH সূত্র: M₁D₁H₁/W₁ = M₂D₂H₂/W₂।',
    ],
    formula: ['m men = w women → Man : Woman = w : m', 'M₁D₁H₁/W₁ = M₂D₂H₂/W₂ (M = men, D = days, H = hours/day, W = work)'],
    exs: [
      {
        q: '4 পুরুষ অথবা 6 মহিলা একটি কাজ 18 দিনে করে। 2 পুরুষ ও 3 মহিলা কত দিনে?',
        steps: [
          '4M = 6W (দুই দল সমান কাজ করে) → M : W = 6 : 4 = 3 : 2।',
          '1 পুরুষ রোজ 3 একক, 1 মহিলা রোজ 2 একক ধরি।',
          'মোট কাজ = 4 × 3 × 18 = 216 একক (মহিলা দিয়ে: 6 × 2 × 18 = 216, একই)।',
          'নতুন দল: 2 × 3 + 3 × 2 = 6 + 6 = 12 একক/দিন।',
          'সময় = 216 ÷ 12 = 18 দিন।',
          'উত্তর: 18 দিন। (2M + 3W আসলে 4 পুরুষের সমান: 2 পুরুষ + 3 মহিলা = 2 + 2 পুরুষ ✓)',
        ],
      },
      {
        q: '10 জন দৈনিক 6 ঘণ্টা কাজ করে 8 দিনে কাজের 2/5 অংশ করে। 12 জন দৈনিক 5 ঘণ্টায় বাকি কাজ কত দিনে?',
        steps: [
          'Formula: M₁D₁H₁/W₁ = M₂D₂H₂/W₂।',
          'W₁ = 2/5, W₂ = 1 − 2/5 = 3/5; হর একই, তাই 2 আর 3 রাখলেই চলে।',
          '10 × 8 × 6/2 = 12 × D × 5/3।',
          'বাম দিক = 480/2 = 240; ডান দিক = 60D/3 = 20D।',
          '240 = 20D → D = 12 দিন।',
          'উত্তর: 12 দিন। চেক: 12 × 12 × 5 = 720 শ্রম-ঘণ্টায় 3 ভাগ → ভাগপ্রতি 240, প্রথম দলের 480/2 = 240 ✓',
        ],
      },
    ],
  },
  {
    t: 'পালাক্রমে কাজ ও একান্তর দিনে সাহায্য', lvl: 3, drill: ['alt', 'assist'],
    explain: [
      'পালাক্রমে কাজ মানে একদিন A, পরের দিন B, আবার A… একই দিনে দুজন নয়। তাই Lesson 1-এর একসাথের সূত্র চলে না। 2 দিনকে একটা চক্র ধরো: চক্রের কাজ = A + B-র efficiency।',
      'ধাপ: (1) LCM দিয়ে মোট কাজ ও efficiency। (2) মোট কাজ ÷ চক্রের কাজ = কয়টা পূর্ণ চক্র (ভাগফল), বাকি কত (ভাগশেষ)। (3) পূর্ণ চক্র × 2 = দিন। (4) বাকি কাজ পরের দিনের লোক করবে — আগে A (প্রথম দিনের লোক), তার দিনে না শেষ হলে তারপর B।',
      'কেন শেষ অংশ আলাদা: শেষ চক্রটা পুরো লাগে না। যেমন মোট 18, চক্র 5 (A 3 + B 2): 3 চক্রে 15, বাকি 3; 7ম দিনে A 3 করে শেষ — উত্তর 7 দিন, 7.2 নয়।',
      '"A রোজ, B ও C একদিন অন্তর" — চক্র = (A + B) + (A + C)। একই পদ্ধতি।',
      'ফাঁদ: 2XY/(X + Y) সূত্র অন্ধভাবে বসানো — এটা তখনই ঠিক যখন কাজ ঠিক পূর্ণ চক্রে শেষ হয়। আর কে প্রথম দিন শুরু করছে সেটা উত্তর বদলে দিতে পারে।',
    ],
    points: [
      'পালাক্রমে কাজে 2 দিনকে এক চক্র ধরো; চক্রের মোট কাজ = দুজনের দৈনিক কাজের যোগ।',
      'পূর্ণ চক্রগুলোর পর বাকি কাজ — পরের দিন কে কাজ করছে দেখে ভগ্নাংশ দিন যোগ করো।',
      'A প্রতিদিন, B ও C একান্তর দিনে: চক্র = (A + B) + (A + C)।',
      'কে প্রথম দিন শুরু করে সেটা উত্তর বদলে দিতে পারে।',
    ],
    formula: ['Work in one 2-day cycle = A + B', 'Full cycles = Total work ÷ cycle work (quotient)'],
    exs: [
      {
        q: 'A 6 দিনে, B 9 দিনে করে। একদিন অন্তর পালা করে (প্রথমে A)। কত দিনে শেষ?',
        steps: [
          'মোট কাজ = LCM(6, 9) = 18; A = 18 ÷ 6 = 3, B = 18 ÷ 9 = 2 একক/দিন।',
          'এক চক্র (2 দিন) = 3 + 2 = 5 একক।',
          '18 ÷ 5 = 3 পূর্ণ চক্র, ভাগশেষ 3 → 6 দিনে 15 একক, বাকি 3।',
          '7ম দিন A-র পালা; A রোজ 3 করে, বাকি 3 একক ঠিক 1 দিনে শেষ।',
          'উত্তর: 7 দিন। চেক: A 4 দিন × 3 = 12, B 3 দিন × 2 = 6; 12 + 6 = 18 ✓',
        ],
      },
      {
        q: 'A, B, C যথাক্রমে 20, 30, 60 দিনে করে। A প্রতিদিন, B ও C একান্তর দিনে সাহায্য করে (প্রথমে B)। কত দিন?',
        steps: [
          'মোট কাজ = LCM(20, 30, 60) = 60; A = 3, B = 2, C = 1 একক/দিন।',
          'চক্র (2 দিন) = (3 + 2) + (3 + 1) = 5 + 4 = 9 একক।',
          '60 ÷ 9 = 6 চক্র, ভাগশেষ 6 → 12 দিনে 54 একক, বাকি 6।',
          '13তম দিন A + B = 5 একক → বাকি 6 − 5 = 1।',
          '14তম দিন A + C = 4 একক/দিন → 1 একক করতে 1/4 দিন।',
          'উত্তর: 13¼ = 13.25 দিন। চেক: 54 + 5 + 1 = 60 ✓',
        ],
      },
    ],
  },
  {
    t: 'নেতিবাচক কাজ ও দ্বিঘাত প্যাটার্ন', lvl: 3, drill: ['negwork', 'diffT', 'extra'],
    explain: [
      'কেউ কাজ এগোয়, কেউ কাজ নষ্ট করে — একজন দেয়াল গাঁথে আর একজন ভাঙে, একজন গর্ত খোঁড়ে আর একজন ভরাট করে। নষ্টকারীর efficiency ঋণাত্মক ধরো। নিট দৈনিক কাজ = গড়ার efficiency − ভাঙার efficiency।',
      'X দিনে গড়ে, Y দিনে ভাঙে হলে নিট = 1/X − 1/Y = (Y − X)/XY, তাই সময় = XY/(Y − X)। যেমন 12 আর 20 → 240/8 = 30 দিন। X < Y হতেই হবে, নইলে কাজ কখনো শেষ হবে না।',
      'দ্বিঘাত প্যাটার্ন: "A, B-এর চেয়ে d দিন বেশি নেয়, একসাথে T দিন"। B = x ধরলে 1/x + 1/(x + d) = 1/T → x² + (d − 2T)x − dT = 0। পরীক্ষায় দ্রুত উপায়: অপশন থেকে x বসিয়ে XY/(X + Y) = T হয় কিনা দেখো।',
      'ফাঁদ: নেতিবাচক কাজেও XY/(X + Y) বসানো; দ্বিঘাতের ঋণাত্মক মূলকে উত্তর ধরা (দিন ঋণাত্মক হয় না)।',
    ],
    points: [
      'কেউ কাজ নষ্ট করলে (ভাঙা, ভরাট, খুলে ফেলা) তার দক্ষতা ঋণাত্মক ধরো।',
      'নিট দৈনিক কাজ = গড়ার দক্ষতা − ভাঙার দক্ষতা; একসাথে সময় = XY/(Y − X)।',
      '"A, B-এর চেয়ে d দিন বেশি নেয়, একসাথে T দিন" → 1/x + 1/(x + d) = 1/T দ্বিঘাত।',
      'দ্বিঘাতের বদলে অপশন বসানো দ্রুত: XY/(X + Y) = T কিনা দেখো।',
    ],
    formula: ['Net time = XY/(Y − X)', '1/x + 1/(x + d) = 1/T → x² + (d − 2T)x − dT = 0'],
    exs: [
      {
        q: 'A একটি দেয়াল 12 দিনে গাঁথে, B সেটা 20 দিনে ভাঙে। একসাথে চললে কত দিনে দেয়াল তৈরি?',
        steps: [
          'মোট কাজ = LCM(12, 20) = 60 একক।',
          'A = 60 ÷ 12 = +5, B = 60 ÷ 20 = −3 একক/দিন (B উল্টো কাজ করে)।',
          'নিট = 5 − 3 = 2 একক/দিন।',
          'সময় = 60 ÷ 2 = 30 দিন।',
          'উত্তর: 30 দিন। চেক: XY/(Y − X) = 240/8 = 30 ✓',
        ],
      },
      {
        q: 'A, B-এর চেয়ে 5 দিন বেশি নেয়; একসাথে 6 দিনে শেষ করে। B একা কত দিনে?',
        steps: [
          'B = x, A = x + 5; 1/x + 1/(x + 5) = 1/6।',
          'আড়গুণ: 6(x + 5) + 6x = x(x + 5) → 12x + 30 = x² + 5x।',
          'x² − 7x − 30 = 0 → (x − 10)(x + 3) = 0।',
          'x = 10 (−3 বাদ, দিন ঋণাত্মক হয় না)।',
          'উত্তর: B = 10 দিন, A = 15 দিন। চেক: 150/25 = 6 ✓',
        ],
      },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['together', 'extra', 'negwork', 'leave', 'ktimes'],
    explain: [
      'পরীক্ষায় সময় কম, তাই কয়েকটা "তৈরি ফল" মুখস্থ রাখো — প্রতিটা আগের lesson-এর সূত্র থেকেই এসেছে, তাই কেন চলে জানো।',
      'দুজন একসাথে: XY/(X + Y) (Lesson 1)। একার সময় একসাথে থেকে: XT/(X − T) — কারণ 1/Y = 1/T − 1/X। নেতিবাচক কাজ: XY/(Y − X) (Lesson 9)। √(xy) সূত্র (Lesson 5)। "শেষের k দিন আগে চলে গেল": (W + kA)/(A + B) (Lesson 4)।',
      'অনুপাত চিন্তা: সময় দক্ষতার উল্টো। k গুণ দক্ষ হলে একসাথের সময় = ধীর জনের সময় ÷ (k + 1), কারণ মোট দক্ষতা k + 1 গুণ। 25% বেশি দক্ষ মানে 5 : 4, সময় 4 : 5।',
      'অপশন যাচাই: একসাথের সময় সবসময় দ্রুততম জনের চেয়ে কম — এর চেয়ে বড় অপশন সোজা বাদ। দ্বিঘাত এলে অপশন বসিয়ে দেখো।',
      'মাথায় LCM: দিন 12, 18 হলে LCM 36 → efficiency 3, 2। দিনগুলো ছোট সংখ্যায় ভেঙে দ্রুত LCM বের করো।',
    ],
    points: [
      'দুজন: XY/(X + Y); তিনজন: XYZ/(XY + YZ + ZX)।',
      'একসাথে T, A একা X → B = XT/(X − T)।',
      'গড়া X, ভাঙা Y → XY/(Y − X)।',
      'একা x ও y দিন বেশি → T = √(xy)।',
      'k গুণ দক্ষ → একসাথে = ধীর জনের সময় ÷ (k + 1)।',
      'একসাথের উত্তর দ্রুততম জনের সময়ের চেয়ে কম না হলে অপশন বাতিল।',
    ],
    formula: ['T = XY/(X + Y)', 'B = XT/(X − T)', 'T = XY/(Y − X)', 'T = √(xy)', 'T = (W + kA)/(A + B)'],
    exs: [
      {
        q: 'A ও B একসাথে 10 দিনে, A একা 15 দিনে করে। B একা কত দিনে? (10 সেকেন্ডে)',
        steps: [
          'শর্টকাট: B = XT/(X − T), X = 15, T = 10।',
          'কেন চলে: 1/B = 1/10 − 1/15 = (15 − 10)/150 → B = 150/5।',
          'B = 15 × 10/(15 − 10) = 150/5 = 30 দিন।',
          'উত্তর: 30 দিন। চেক: 15 × 30/45 = 10 ✓',
        ],
      },
      {
        q: 'A, B-এর 2 গুণ দক্ষ; B একা 36 দিনে করে। একসাথে কত দিনে?',
        steps: [
          'দক্ষতা A : B = 2 : 1, মোট দক্ষতা = 3 = B-র 3 গুণ।',
          'তাই সময় B-র সময়ের 1/3: 36 ÷ 3 = 12 দিন।',
          'উত্তর: 12 দিন। চেক: A = 18 দিন, 18 × 36/54 = 12 ✓',
        ],
      },
    ],
  },
];

const calcs = [
  {
    id: 'two', name: 'দুজন একসাথে', fields: [{ k: 'x', l: 'A একা (দিন)', d: 15 }, { k: 'y', l: 'B একা (দিন)', d: 10 }],
    run: ({ x, y }) => (x > 0 && y > 0 ? { ans: `${f((x * y) / (x + y))} দিন`, steps: [`দৈনিক কাজ: 1/${f(x)} + 1/${f(y)}`, `= (${f(x)} + ${f(y)})/(${f(x)} × ${f(y)}) = ${f(x + y)}/${f(x * y)}`, `সময় = ${f(x * y)} ÷ ${f(x + y)} = ${f((x * y) / (x + y))} দিন`] } : null),
  },
  {
    id: 'three', name: 'তিনজন একসাথে', fields: [{ k: 'x', l: 'A একা (দিন)', d: 10 }, { k: 'y', l: 'B একা (দিন)', d: 12 }, { k: 'z', l: 'C একা (দিন)', d: 15 }],
    run: ({ x, y, z }) => {
      if (!(x > 0 && y > 0 && z > 0)) return null;
      const r = 1 / x + 1 / y + 1 / z;
      return { ans: `${f(1 / r)} দিন`, steps: [`দৈনিক = 1/${f(x)} + 1/${f(y)} + 1/${f(z)}`, `= ${f(r * x * y * z)}/${f(x * y * z)}`, `সময় = ${f(x * y * z)} ÷ ${f(r * x * y * z)} = ${f(1 / r)} দিন`] };
    },
  },
  {
    id: 'leave', name: 'd দিন পর A চলে গেলে B-র বাকি সময়', fields: [{ k: 'x', l: 'A একা (দিন)', d: 20 }, { k: 'y', l: 'B একা (দিন)', d: 30 }, { k: 'd', l: 'একসাথে কত দিন', d: 6 }],
    run: ({ x, y, d }) => {
      if (!(x > 0 && y > 0 && d >= 0)) return null;
      const done = d * (1 / x + 1 / y), rem = 1 - done;
      if (rem <= 0) return null;
      return { ans: `${f(rem * y)} দিন`, steps: [`${f(d)} দিনে কাজ = ${f(d)} × (1/${f(x)} + 1/${f(y)}) = ${f(done)} অংশ`, `বাকি = 1 − ${f(done)} = ${f(rem)} অংশ`, `B একা = ${f(rem)} × ${f(y)} = ${f(rem * y)} দিন`] };
    },
  },
  {
    id: 'alt', name: 'পালাক্রমে কাজ (প্রথম দিন A)', fields: [{ k: 'x', l: 'A একা (দিন)', d: 6 }, { k: 'y', l: 'B একা (দিন)', d: 9 }],
    run: ({ x, y }) => {
      if (!(x > 0 && y > 0)) return null;
      const a = 1 / x, b = 1 / y, n = Math.floor(1 / (a + b) + 1e-9), rem = 1 - n * (a + b);
      let days;
      if (rem < 1e-9) days = 2 * n;
      else if (rem <= a + 1e-9) days = 2 * n + rem / a;
      else days = 2 * n + 1 + (rem - a) / b;
      return { ans: `${f(days)} দিন`, steps: [`2 দিনে কাজ = 1/${f(x)} + 1/${f(y)} = ${f(a + b)} অংশ`, `${n} পূর্ণ চক্র (${2 * n} দিন) → ${f(n * (a + b))} অংশ, বাকি ${f(rem)}`, rem < 1e-9 ? 'বাকি নেই' : rem <= a + 1e-9 ? `পরের দিন A: ${f(rem / a)} দিন` : `A 1 দিন (${f(a)}), তারপর B: ${f((rem - a) / b)} দিন`, `মোট = ${f(days)} দিন`] };
    },
  },
  {
    id: 'neg', name: 'নেতিবাচক কাজ (গড়া X দিন, ভাঙা Y দিন)', fields: [{ k: 'x', l: 'গড়তে (দিন)', d: 12 }, { k: 'y', l: 'ভাঙতে (দিন)', d: 20 }],
    run: ({ x, y }) => (x > 0 && y > x ? { ans: `${f((x * y) / (y - x))} দিন`, steps: [`নিট দৈনিক = 1/${f(x)} − 1/${f(y)} = ${f(y - x)}/${f(x * y)}`, `সময় = ${f(x * y)} ÷ ${f(y - x)} = ${f((x * y) / (y - x))} দিন`] } : null),
  },
];

const notes = {
  concept: [
    'কেউ একটা কাজ X দিনে করলে 1 দিনে করে 1/X অংশ — এটাই একক (ভগ্নাংশ) পদ্ধতি।',
    'LCM পদ্ধতি: মোট কাজ = সবার দিনের LCM একক ধরো; তাহলে দৈনিক কাজ (efficiency) পূর্ণসংখ্যা হয় — ভগ্নাংশ এড়ানো যায়।',
    'কাজ = দক্ষতা × সময়। একই কাজে দক্ষতা ও সময় ব্যস্ত অনুপাতে: দক্ষতা 3 : 2 হলে সময় 2 : 3।',
    'একসাথে কাজ করলে দৈনিক কাজ যোগ হয় (দিন নয়!)। ভাঙা/খালি করা কাজ ঋণাত্মক।',
    'মাঝপথে কেউ এলে বা গেলে কাজটা টুকরো করো: কে কত দিন কাজ করল → সব মিলে মোট কাজ।',
    'মজুরি ভাগ হয় করা কাজের অনুপাতে — একসাথে সমান দিন কাজ করলে দক্ষতার অনুপাতে।',
    '"m পুরুষ অথবা w মহিলা" মানে দুই দলের ক্ষমতা সমান → mM = wW → দক্ষতা M : W = w : m।',
    'MDH: লোক × দিন × ঘণ্টা ÷ কাজ — দুই অবস্থায় সমান।',
    'পালাক্রমে কাজে এক "চক্র" (2 দিন বা 3 দিন) ধরে কত চক্রে প্রায় শেষ হয় দেখো, বাকিটা আলাদা করে।',
    'MCQ-তে উত্তর বসিয়ে যাচাই প্রায়ই দ্বিঘাত সমাধানের চেয়ে দ্রুত।',
  ],
  patterns: [
    {
      name: 'দুজন একসাথে',
      identify: 'দেখলেই বুঝবে: "A can do it in x days and B in y days; together?"।',
      method: ['মোট কাজ = LCM(x, y)', 'দৈনিক কাজ যোগ', 'সময় = মোট ÷ দৈনিক'],
      shortcut: 'T = xy/(x + y)',
      trap: 'দিন দুটো যোগ বা গড় করা।',
      ex: { q: 'A 10 দিনে, B 15 দিনে একটি কাজ করে। একসাথে?', steps: ['মোট = 30 একক; A = 3, B = 2', 'দৈনিক 5', 'সময় = 6 দিন'] },
      types: ['together'],
    },
    {
      name: 'একসাথের সময় থেকে একার সময়',
      identify: 'দেখলেই বুঝবে: "A and B together in T days; A alone in x days; B alone?"।',
      method: ['মোট = LCM(T, x)', 'B-র দৈনিক = (A + B) − A', 'B-র সময় = মোট ÷ B-র দৈনিক'],
      shortcut: 'B = Tx/(x − T)',
      ex: { q: 'A ও B একসাথে 12 দিনে, A একা 20 দিনে। B একা?', steps: ['মোট = 60; A + B = 5, A = 3', 'B = 2', 'B একা = 30 দিন'] },
      types: ['alone'],
    },
    {
      name: 'তিনজন একসাথে',
      identify: 'দেখলেই বুঝবে: তিনজনের আলাদা সময় দিয়ে একসাথের সময় চাওয়া।',
      method: ['মোট = LCM(x, y, z)', 'তিনজনের দৈনিক কাজ যোগ', 'মোট ÷ দৈনিক'],
      ex: { q: 'A, B, C যথাক্রমে 10, 12, 15 দিনে করে। একসাথে?', steps: ['মোট = 60; দৈনিক 6 + 5 + 4 = 15', '60 ÷ 15', '= 4 দিন'] },
      types: ['three'],
    },
    {
      name: 'কয়েক দিনে কাজের কত অংশ হলো / বাকি',
      identify: 'দেখলেই বুঝবে: "they work together for d days; what fraction is done / left"।',
      method: ['d দিনে কাজ = d × (দৈনিক যোগফল)', 'অংশ = করা কাজ ÷ মোট', 'বাকি = 1 − অংশ'],
      ex: { q: 'A 12 দিনে, B 18 দিনে। 4 দিন একসাথে কাজের পর কত অংশ বাকি?', steps: ['মোট = 36; দৈনিক 3 + 2 = 5', '4 দিনে 20 একক', 'বাকি = 16/36 = 4/9'] },
      types: ['frac'],
    },
    {
      name: 'কাজের অংশ/শতাংশ থেকে পুরো সময়',
      identify: 'দেখলেই বুঝবে: "A does 20% (or 1/3) of the work in d days"।',
      method: ['পুরো কাজের সময় = d ÷ অংশ', 'তারপর সাধারণ একসাথের অঙ্ক'],
      ex: { q: 'A 4 দিনে 20% কাজ করে, B 10 দিনে 1/3 অংশ। একসাথে পুরো কাজ?', steps: ['A = 4 ÷ 0.2 = 20 দিন, B = 10 × 3 = 30 দিন', 'একসাথে = 20 × 30/50', '= 12 দিন'] },
      types: ['partial'],
    },
    {
      name: 'k গুণ দক্ষ',
      identify: 'দেখলেই বুঝবে: "A is twice (k times) as efficient as B; together in T days"।',
      method: ['দক্ষতা A : B = k : 1', 'মোট কাজ = (k + 1) × T', 'যার সময় চাই তার দক্ষতা দিয়ে ভাগ'],
      ex: { q: 'A, B-র দ্বিগুণ দক্ষ; একসাথে 12 দিনে করে। B একা?', steps: ['দক্ষতা 2 : 1 → মোট = 3 × 12 = 36', 'B = 1 একক/দিন', 'B একা = 36 দিন'] },
      types: ['eff'],
    },
    {
      name: 'শতকরা বেশি দক্ষ',
      identify: 'দেখলেই বুঝবে: "A is p% more efficient than B" বা "A can do p% more work than B in a day"।',
      method: ['দক্ষতা A : B = (100 + p) : 100 সরল করো', 'মোট কাজ = জানা জনের দক্ষতা × দিন', 'অন্যজনের দক্ষতা দিয়ে ভাগ'],
      ex: { q: 'A, B-র চেয়ে 25% বেশি দক্ষ; B 30 দিনে করে। A কত দিনে?', steps: ['A : B = 5 : 4', 'মোট = 4 × 30 = 120', 'A = 120 ÷ 5 = 24 দিন'] },
      types: ['pct'],
    },
    {
      name: 'দক্ষতা বাড়লে/কমলে সময়',
      identify: 'দেখলেই বুঝবে: "if his efficiency increases by p%, in how many days …"।',
      method: ['সময় ∝ 1/দক্ষতা', 'নতুন সময় = পুরনো × 100/(100 ± p)'],
      trap: 'সময়ও p% কমবে ভাবা — 25% দক্ষতা বাড়লে সময় কমে 20%।',
      ex: { q: 'একজন 40 দিনে কাজ করে; দক্ষতা 60% বাড়লে?', steps: ['দক্ষতা 100 → 160', 'সময় = 40 × 100/160', '= 25 দিন'] },
      types: ['effchange'],
    },
    {
      name: 'k গুণ ভালো কর্মী, d দিন কম লাগে',
      identify: 'দেখলেই বুঝবে: "A is k times as good a workman as B and takes d days less"।',
      method: ['সময় A : B = 1 : k → t ও kt', '(k − 1)t = d', 'দরকার হলে একসাথের সময়'],
      ex: { q: 'A, B-র 3 গুণ ভালো কর্মী, তাই 20 দিন কম নেয়। একসাথে?', steps: ['2t = 20 → A = 10, B = 30', 'একসাথে = 10 × 30/40', '= 7.5 দিন'] },
      types: ['ktimes'],
    },
    {
      name: 'কিছু দিন পর একজন চলে গেল',
      identify: 'দেখলেই বুঝবে: "they work together for d days, then A leaves; B finishes the rest"।',
      method: ['d দিনে একসাথের কাজ', 'বাকি কাজ', 'বাকি ÷ B-র দৈনিক'],
      ex: { q: 'A 20, B 30 দিনে করে; 6 দিন একসাথে কাজের পর A গেল। B বাকিটা কত দিনে?', steps: ['মোট 60; 6 দিনে 6 × 5 = 30', 'বাকি 30', 'B = 30 ÷ 2 = 15 দিন'] },
      types: ['leave'],
    },
    {
      name: 'শেষ হওয়ার k দিন আগে চলে যাওয়া',
      identify: 'দেখলেই বুঝবে: "A leaves k days before the completion of the work"।',
      method: ['মোট T দিন: B কাজ করে T দিন, A করে T − k দিন', 'A(T − k) + BT = মোট কাজ', 'T বের করো'],
      shortcut: 'T = (W + k × A)/(A + B)',
      ex: { q: 'A 10, B 15 দিনে করে; শেষের 5 দিন আগে A চলে গেল। মোট কত দিন?', steps: ['মোট 30; A = 3, B = 2', '3(T − 5) + 2T = 30 → 5T = 45', 'T = 9 দিন'] },
      types: ['leave'],
    },
    {
      name: 'পরে যোগ দেওয়া',
      identify: 'দেখলেই বুঝবে: "A starts alone; B joins after d days"।',
      method: ['d দিনে A একা কত কাজ', 'বাকি ÷ (A + B)', 'মোট = d + সেই দিন'],
      ex: { q: 'A 20, B 30 দিনে করে। A শুরু করল, 5 দিন পর B এল। মোট কত দিন?', steps: ['মোট 60; 5 দিনে A = 15', 'বাকি 45 ÷ 5 = 9 দিন', 'মোট = 14 দিন'] },
      types: ['join'],
    },
    {
      name: 'ধাপে ধাপে কর্মী বদল',
      identify: 'দেখলেই বুঝবে: "A and B start; after d days B leaves and C joins A"।',
      method: ['প্রতিটা ধাপের দৈনিক কাজ × দিন', 'বাকি কাজ নতুন দল দিয়ে ভাগ', 'প্রশ্ন যে দিনসংখ্যা চায়'],
      ex: { q: 'A, B, C যথাক্রমে 12, 15, 20 দিনে করে। A ও B 4 দিন কাজের পর B-র জায়গায় C এল। C কত দিন কাজ করল?', steps: ['মোট 60; A = 5, B = 4, C = 3', '4 দিনে 36 → বাকি 24', 'A + C = 8 → 3 দিন'] },
      types: ['stages'],
    },
    {
      name: 'জোড়ায় জোড়ায় সময়',
      identify: 'দেখলেই বুঝবে: "A and B in p days, B and C in q days, C and A in r days"।',
      method: ['মোট = LCM(p, q, r)', 'তিন জোড়ার দৈনিক যোগ = 2(A + B + C)', 'একজনের = মোট − বিপরীত জোড়া'],
      ex: { q: 'A+B 12, B+C 15, C+A 20 দিনে করে। A একা?', steps: ['মোট 60; জোড়া 5, 4, 3 → A + B + C = 6', 'A = 6 − 4 = 2', 'A একা = 30 দিন'] },
      types: ['pairs'],
    },
    {
      name: 'একার সময় একসাথের চেয়ে x ও y দিন বেশি',
      identify: 'দেখলেই বুঝবে: "A alone takes x days more and B alone y days more than both together"।',
      method: ['একসাথের সময় T = √(xy)', 'A = T + x, B = T + y'],
      shortcut: 'T = √(xy)',
      ex: { q: 'একা করলে A 9 দিন ও B 16 দিন বেশি নেয় একসাথের চেয়ে। একসাথে কত দিন?', steps: ['T = √(9 × 16)', '= √144', '= 12 দিন'] },
      types: ['extra'],
    },
    {
      name: 'মজুরি ভাগ (একসাথে কাজ)',
      identify: 'দেখলেই বুঝবে: "they work together and get ₹P; find A\'s share"।',
      method: ['দৈনিক কাজের (দক্ষতা) অনুপাত', 'মজুরি সেই অনুপাতে ভাগ'],
      trap: 'দিনের অনুপাতে ভাগ করা — দিন যত কম, ভাগ তত বেশি।',
      ex: { q: 'A 10, B 15 দিনে করে; একসাথে করে ₹1,500 পায়। A-র ভাগ?', steps: ['দক্ষতা 3 : 2', 'A = 1500 × 3/5', '= ₹900'] },
      types: ['wages'],
    },
    {
      name: 'তৃতীয় জনের সাহায্য ও মজুরি',
      identify: 'দেখলেই বুঝবে: "A and B can do it in x and y days; with C\'s help they finish in T days; C\'s share"।',
      method: ['T দিনে A-র অংশ = T/x, B-র = T/y', 'C-র অংশ = 1 − বাকি দুই', 'মোট মজুরি × C-র অংশ'],
      ex: { q: 'A 12, B 16 দিনে করে; C-কে নিয়ে 6 দিনে শেষ, মোট ₹2,400। C-র ভাগ?', steps: ['A = 6/12 = 1/2, B = 6/16 = 3/8', 'C = 1 − 1/2 − 3/8 = 1/8', 'C = ₹300'] },
      types: ['wagesC'],
    },
    {
      name: 'জোড়ায় করা কাজের অংশ থেকে মজুরি',
      identify: 'দেখলেই বুঝবে: "A and B together do p of the work, B and C together do q of it; total payment P"।',
      method: ['A + B + C = 1', 'C = 1 − (A + B), A = 1 − (B + C)', 'B = 1 − A − C, তারপর মজুরি × অংশ'],
      ex: { q: 'A, B, C মোট ₹5,500 পাবে; A + B করে 7/11, B + C করে 8/11। B-র ভাগ?', steps: ['C = 4/11, A = 3/11', 'B = 1 − 3/11 − 4/11 = 4/11', 'B = 5500 × 4/11 = ₹2,000'] },
      types: ['wagefrac'],
    },
    {
      name: 'পুরুষ অথবা মহিলা (সমতুল্য দল)',
      identify: 'দেখলেই বুঝবে: "m men or w women can do it in D days; how long for a men and b women"।',
      method: ['mM = wW → দক্ষতা M : W = w : m (সরল করো)', 'মোট কাজ = m × M-এর দক্ষতা × D', 'নতুন দলের দৈনিক দিয়ে ভাগ'],
      ex: { q: '4 পুরুষ অথবা 6 মহিলা 18 দিনে করে। 2 পুরুষ ও 3 মহিলা কত দিনে?', steps: ['M : W = 3 : 2; মোট = 4 × 3 × 18 = 216', 'দল = 6 + 6 = 12 একক/দিন', '216 ÷ 12 = 18 দিন'] },
      types: ['mw'],
    },
    {
      name: 'পুরুষ, মহিলা ও শিশু',
      identify: 'দেখলেই বুঝবে: "m men or w women or c children can do it in D days"।',
      method: ['দক্ষতা = 1/m : 1/w : 1/c → LCM দিয়ে পূর্ণসংখ্যা', 'মোট কাজ = m × M × D', 'নতুন দলের দৈনিক দিয়ে ভাগ'],
      ex: { q: '2 পুরুষ অথবা 3 মহিলা অথবা 6 শিশু 10 দিনে করে। 1 পুরুষ, 1 মহিলা ও 1 শিশু একসাথে?', steps: ['M : W : C = 3 : 2 : 1; মোট = 2 × 3 × 10 = 60', 'দল = 3 + 2 + 1 = 6', '60 ÷ 6 = 10 দিন'] },
      types: ['mwc'],
    },
    {
      name: 'দুই দলের সমীকরণ (পুরুষ ও বালক)',
      identify: 'দেখলেই বুঝবে: "a men and b boys in D₁ days, c men and d boys in D₂ days"।',
      method: ['(aM + bB) D₁ = (cM + dB) D₂', 'M : B অনুপাত বের করো', 'মোট কাজ ও নতুন দলের সময়'],
      ex: { q: '3 পুরুষ ও 4 বালক 6 দিনে, 1 পুরুষ ও 4 বালক 10 দিনে করে। 5 বালক কত দিনে?', steps: ['(3M + 4B)6 = (M + 4B)10 → 8M = 16B → M : B = 2 : 1', 'মোট = (6 + 4) × 6 = 60', '5 বালক = 5 একক/দিন → 12 দিন'] },
      types: ['mb'],
    },
    {
      name: 'MDH ও কাজের অংশ',
      identify: 'দেখলেই বুঝবে: লোক, দৈনিক ঘণ্টা, দিন সাথে "p/q of the work"।',
      method: ['M₁D₁H₁/W₁ = M₂D₂H₂/W₂', 'বাকি কাজ = 1 − করা অংশ', 'অজানা বের করো'],
      ex: { q: '15 জন দৈনিক 8 ঘণ্টায় 20 দিনে অর্ধেক কাজ করে। বাকিটা 20 জন দৈনিক 6 ঘণ্টায় কত দিনে?', steps: ['15 × 20 × 8/(1/2) = 20 × D × 6/(1/2)', 'D = 2400 ÷ 120', '= 20 দিন'] },
      types: ['mdhpart'],
    },
    {
      name: 'পালাক্রমে কাজ',
      identify: 'দেখলেই বুঝবে: "A and B work on alternate days, A (or B) starting"।',
      method: ['মোট = LCM; 2 দিনের চক্রে কাজ = A + B', 'যত পূর্ণ চক্র সম্ভব নাও', 'বাকিটা যে শুরু করে তার দিন থেকে, প্রয়োজনে ভগ্নাংশ দিন'],
      trap: 'কে আগে শুরু করছে সেটা উল্টে ফেলা — শেষ ভগ্নাংশ দিনে উত্তর বদলায়।',
      ex: { q: 'A 6, B 9 দিনে করে; পালাক্রমে, B আগে। কত দিনে শেষ?', steps: ['মোট 18; চক্রে 2 + 3 = 5 → 3 চক্র (6 দিন) = 15', '7ম দিনে B: 2 → বাকি 1', '8ম দিনে A: 1/3 দিন → মোট 7⅓ দিন'] },
      types: ['alt'],
    },
    {
      name: 'একান্তর দিনে সাহায্য',
      identify: 'দেখলেই বুঝবে: "A works every day, assisted by B and C on alternate days"।',
      method: ['2 দিনের চক্র = (A + B) + (A + C)', 'পূর্ণ চক্রে কত কাজ', 'বাকিটা পরের দিনের দল দিয়ে'],
      ex: { q: 'A 18, B 27, C 54 দিনে করে; A রোজ, B ও C একান্তর দিনে (B আগে)। কত দিনে?', steps: ['মোট 54; A = 3, B = 2, C = 1', 'চক্রে 5 + 4 = 9 একক', '6 চক্র = 54 → 12 দিন'] },
      types: ['assist'],
    },
    {
      name: 'নেতিবাচক কাজ (গড়া বনাম ভাঙা)',
      identify: 'দেখলেই বুঝবে: "A can build/dig in x days, B can demolish/fill in y days; both work together"।',
      method: ['ভাঙার কাজ ঋণাত্মক', 'নিট দৈনিক = A − B', 'মোট ÷ নিট'],
      ex: { q: 'A 12 দিনে গর্ত খোঁড়ে, B 18 দিনে ভরাট করে। একসাথে কত দিনে গর্ত হবে?', steps: ['মোট 36; A = +3, B = −2', 'নিট = 1', '36 দিন'] },
      types: ['negwork'],
    },
    {
      name: 'সময়ের পার্থক্য ও একসাথের সময় (দ্বিঘাত)',
      identify: 'দেখলেই বুঝবে: "A takes d days more than B; together they take T days"।',
      method: ['1/x + 1/(x + d) = 1/T → দ্বিঘাত', 'উৎপাদক বা option বসিয়ে', 'ধনাত্মক মূল'],
      ex: { q: 'A, B-র চেয়ে 10 দিন বেশি নেয়; একসাথে 12 দিনে। B কত দিনে?', steps: ['x² − 14x − 120 = 0', '(x − 20)(x + 6) = 0', 'B = 20 দিন (A = 30)'] },
      types: ['diffT'],
    },
    {
      name: 'ধারাবাহিক তিনজন (অংশ, বাকি অংশের অংশ)',
      identify: 'দেখলেই বুঝবে: "A does 1/3 in a hours, B does 2/5 of the remaining in b hours, C finishes the rest in c hours"।',
      method: ['প্রত্যেকের করা অংশ বের করো (বাকির ভগ্নাংশ সাবধানে)', 'অংশ ও সময় থেকে প্রত্যেকের পুরো সময়', 'একসাথের সময়'],
      ex: { q: 'A 5 ঘণ্টায় 1/3, B 4 ঘণ্টায় বাকির 2/5, C 6 ঘণ্টায় বাকিটা করে। তিনজনে একসাথে কত ঘণ্টায়?', steps: ['A পুরো = 15 ঘ; B করে 2/5 × 2/3 = 4/15 → পুরো 15 ঘ', 'C করে 1 − 1/3 − 4/15 = 2/5 → পুরো 15 ঘ', 'একসাথে = 15 ÷ 3 = 5 ঘণ্টা'] },
    },
    {
      name: 'সময়মতো শেষ করতে আরও কত লোক',
      identify: 'দেখলেই বুঝবে: "N men employed to finish in D days; after d days only p/q done; how many more men?"।',
      method: ['প্রথম অংশে কত man-days লেগেছে বের করো (লোক × দিন)।', 'বাকি অংশে কত man-days লাগবে: MDH সূত্র M₁D₁/W₁ = M₂D₂/W₂ দিয়ে।', 'বাকি দিন দিয়ে ভাগ করে মোট লোক M₂ পাও।', 'প্রশ্ন "আরও কত" চাইলে আগের লোক সংখ্যা বিয়োগ করো।'],
      shortcut: 'M₂ = M₁ × D₁ × W₂/(W₁ × D₂); extra = M₂ − M₁',
      trap: 'মোট লোক M₂-কেই উত্তর লেখা।',
      ex: { q: '40 জন লোক 60 দিনে কাজ শেষ করবে। 20 দিনে কাজের 1/4 অংশ হলো। সময়মতো শেষ করতে আরও কত লোক?', steps: ['বাকি অংশ = 1 − 1/4 = 3/4, বাকি দিন = 60 − 20 = 40।', 'MDH: 40 × 20/1 = M × 40/3 (W-তে শুধু লব 1 ও 3)।', '800 = 40M/3 → M = 800 × 3 ÷ 40 = 60 জন।', 'আরও = 60 − 40 = 20 জন।', 'চেক: 60 × 40 = 2400 man-days-এ 3 ভাগ, প্রতি ভাগ 800 = প্রথম অংশ ✓'] },
      types: ['moremen'],
    },
  ],
  mistakes: [
    'দুজনের দিন যোগ করা — যোগ হয় দৈনিক কাজ, দিন নয়।',
    'মজুরি দিনের অনুপাতে ভাগ করা — হবে করা কাজ/দক্ষতার অনুপাতে।',
    'দক্ষতা p% বাড়লে সময়ও p% কমবে ভাবা।',
    '"k দিন আগে চলে গেল" আর "k দিন পরে চলে গেল" গুলিয়ে ফেলা।',
    '"আরও কত দিন" প্রশ্নে মোট দিন উত্তর দেওয়া (বা উল্টো)।',
    'পালাক্রমে কাজে কে প্রথম শুরু করল সেটা খেয়াল না করা।',
    '"m পুরুষ অথবা w মহিলা"-তে দক্ষতা m : w লেখা — আসলে w : m।',
    'জোড়ার অঙ্কে 2 দিয়ে ভাগ করতে ভুলে যাওয়া।',
    'নেতিবাচক কাজে ভাঙার হারকে যোগ করা।',
    'দ্বিঘাতের ঋণাত্মক মূল নেওয়া বা প্রশ্ন A চাইছে অথচ B লেখা।',
  ],
  revise: [
    '1 day work = 1/X; Together T = XY/(X + Y)',
    'Three: T = 1 ÷ (1/X + 1/Y + 1/Z)',
    'Total work = LCM of days; Efficiency = Total ÷ days',
    'Work = Efficiency × Time; efficiency ∝ 1/time',
    'B alone = TX/(X − T) (T together, X = A alone)',
    'p% more efficient → A : B = (100 + p) : 100',
    'Efficiency up p% → new time = old × 100/(100 + p)',
    'k times as good, d days less → (k − 1)t = d',
    'Leaves k days before end: T = (W + kA)/(A + B)',
    'Pairs: A + B + C = (sum of pair efficiencies)/2',
    'Extra x, y days over together → T = √(xy)',
    'Wages ∝ work done; with C: C share = 1 − T/X − T/Y',
    'Pair fractions: C = 1 − (A + B), A = 1 − (B + C)',
    'm men or w women → M : W = w : m',
    'M₁D₁H₁/W₁ = M₂D₂H₂/W₂',
    'Negative work: net = build − destroy',
    'Alternate days: full cycles first, then remaining by the next worker in order',
  ],
};

export default { id: 'work', icon: '⚒', en: 'Time & Work', bn: 'সময় ও কাজ', color: '#ea580c', types, lessons, calcs, notes };
