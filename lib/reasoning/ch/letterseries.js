import { AZ, pos, L, shift, opp, svgWrap, label } from '../kit.js';
import { ri, pick, shuffle, mkS } from '../../util.js';

// ---------- helpers ----------
const ORD = ['১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম'];
const sg = (k) => (k < 0 ? `−${-k}` : `+${k}`);
const ok = (p) => p >= 1 && p <= 26;
const pl = (ch) => `${ch}=${pos(ch)}`;
const dif = (a) => a.slice(1).map((x, i) => x - a[i]);
const wrapP = (p) => ((((p - 1) % 26) + 26) % 26) + 1;
const retry = (f) => { for (let i = 0; i < 800; i++) { const r = f(); if (r) return r; } throw new Error('retry failed'); };
const uniq = (a) => [...new Set(a)];
// distractors for a cluster: change one letter by ±1 / ±2
const nearC = (s) => {
  const out = [];
  for (let i = 0; i < s.length; i++) if (/[A-Z]/.test(s[i])) for (const d of [1, -1, 2, -2]) out.push(s.slice(0, i) + shift(s[i], d) + s.slice(i + 1));
  return shuffle(out);
};
const near1 = (a) => [shift(a, 1), shift(a, -1), shift(a, 2), shift(a, -2), opp(a), shift(a, 3)];

const Q = (sh) => {
  const v = ri(0, 2);
  return {
    en: ['Find the next term of the series: ', 'Which term comes next in the series? ', 'Select the option that will replace the question mark (?) in the series: '][v] + sh,
    bn: ['ধারাটির পরের পদ কোনটি? ', 'ধারায় এরপর কোন পদ আসবে? ', 'প্রশ্নচিহ্ন (?)-এর জায়গায় কোনটি বসবে? '][v] + sh,
  };
};
const QM = (sh) => {
  const v = ri(0, 1);
  return {
    en: ['Select the term that will replace the question mark (?) in the series: ', 'Find the missing term: '][v] + sh,
    bn: ['প্রশ্নচিহ্ন (?)-এর জায়গায় কোন পদ বসবে? ', 'হারানো পদটি খুঁজে বের করো: '][v] + sh,
  };
};

// column specs → position arrays of length n
const colAP = (a, d, n) => Array.from({ length: n }, (_, i) => a + i * d);
const colInc = (a, d0, dd, n) => { const r = [a]; for (let i = 1; i < n; i++) r.push(r[i - 1] + d0 + (i - 1) * dd); return r; };
const colLine = (c, arr, miss, rule) => `${ORD[c]} অক্ষর: ${arr.map((p, i) => (i === miss ? '?' : L(p))).join(' → ')} (${rule})`;
const gapText = (arr) => dif(arr).map(sg).join(', ');

// cluster question: cols = [{p:[positions], rule}], miss index
function clusterQ({ cols, n, miss, why, trick, wrongFirst = [] }) {
  const terms = Array.from({ length: n }, (_, i) => cols.map((c) => L(c.p[i])).join(''));
  const ans = terms[miss];
  const sh = terms.map((t, i) => (i === miss ? '?' : t)).join(', ');
  const q = miss === n - 1 ? Q(sh) : QM(sh);
  return mkS({
    ...q, ans, wrong: [...wrongFirst, ...nearC(ans)],
    steps: [
      'প্রতিটি পদকে আলাদা কলামে ভাঙো — প্রতিটি অবস্থানের অক্ষর নিজের নিয়মে চলে',
      ...cols.map((c, k) => colLine(k, c.p, miss, c.rule)),
      why,
      `? = ${ans}`,
    ],
    trick,
  });
}

// ---------- fill-the-blank repeating pattern ----------
const minPeriod = (s) => { for (let q = 1; q <= s.length; q++) if ([...s].every((ch, i) => i < q || ch === s[i - q])) return q; return s.length; };
const periodicAny = (s) => { for (let q = 1; q <= Math.floor(s.length / 2); q++) if ([...s].every((ch, i) => i < q || ch === s[i - q])) return true; return false; };
function repQ(lvl) {
  return retry(() => {
    const alph = lvl === 1 ? pick(['ab', 'abc', 'abc']) : pick(['abc', 'abcd', 'pqr', 'mno', 'abcd']);
    let u;
    if (lvl === 2 && Math.random() < 0.4) { const x = Array.from({ length: 3 }, () => pick([...alph])).join(''); u = x + [...x].reverse().join(''); }
    else { const p = lvl === 1 ? ri(3, 4) : ri(4, 6); u = Array.from({ length: p }, () => pick([...alph])).join(''); }
    const p = u.length;
    if (minPeriod(u) !== p || new Set(u).size < 2) return null;
    const reps = lvl === 1 ? (p === 3 ? 4 : 3) : (p >= 6 ? 3 : pick([3, 4]));
    const full = u.repeat(reps), N = full.length, b = lvl === 1 ? ri(4, 5) : ri(5, 7);
    const blanks = shuffle([...Array(N).keys()]).slice(0, b).sort((x, y) => x - y);
    for (let r = 0; r < p; r++) if (![...Array(N).keys()].some((i) => i % p === r && !blanks.includes(i))) return null;
    const right = blanks.map((i) => full[i]).join('');
    const fill = (w) => { const a = [...full]; blanks.forEach((i, k) => { a[i] = w[k]; }); return a.join(''); };
    const cands = [];
    for (let t = 0; t < 30; t++) cands.push(shuffle([...right]).join(''));
    for (let k = 0; k < b; k++) for (const ch of alph) cands.push(right.slice(0, k) + ch + right.slice(k + 1));
    cands.push([...right].reverse().join(''));
    const wrong = uniq(shuffle(cands)).filter((w) => w !== right && !periodicAny(fill(w)));
    if (wrong.length < 3) return null;
    const shown = [...full].map((ch, i) => (blanks.includes(i) ? '_' : ch)).join('');
    const chunks = [];
    for (let s = 0; s < N; s += p) chunks.push([...full.slice(s, s + p)].map((ch, j) => (blanks.includes(s + j) ? ch.toUpperCase() : ch)).join(''));
    const v = ri(0, 1);
    return mkS({
      en: [`Which sequence of letters, when placed in the blanks one after another, will complete the series? ${shown}`, `Select the letters that fill the blanks to complete the letter series: ${shown}`][v],
      bn: [`কোন অক্ষরক্রম পরপর ফাঁকাগুলোয় বসালে ধারাটি সম্পূর্ণ হবে? ${shown}`, `ফাঁকা পূরণ করে অক্ষর ধারাটি সম্পূর্ণ করো: ${shown}`][v],
      ans: right, wrong: wrong.slice(0, 6),
      steps: [
        `ফাঁকা গোনো: ${b}টি, তাই উত্তরে ${b}টি অক্ষর থাকবে`,
        `দৃশ্যমান অক্ষর থেকে বারবার ফিরে আসা টুকরো (unit) ধরো: "${u}" (length ${p})`,
        `কেন কাজ করে: পুরো ধারাটা একই unit বারবার লেখা, তাই প্রতি ${p} ঘর পর একই অক্ষর ফিরে আসে`,
        `${p} করে ভাগ করে লেখো (বড় হাতের = ফাঁকা): ${chunks.join(' / ')}`,
        `ফাঁকাগুলো ক্রমে: ${[...right].join(', ')} → উত্তর ${right}`,
      ],
      trick: lvl === 1 ? 'অপশনের প্রথম অক্ষর বসিয়ে দেখো — প্রায়ই ১–২টি অপশন সেখানেই বাদ পড়ে।' : 'Unit-এর দৈর্ঘ্য না পেলে মোট অক্ষর সংখ্যার উৎপাদক (3, 4, 5, 6) দিয়ে ভাগ করে দেখো; উল্টো-আয়না unit (abccba) সাধারণ।',
    });
  });
}

// ---------- quadratic fit (wrong-term uniqueness) ----------
function fitsLowPoly(pts) {
  if (pts.length <= 3) return true;
  const [a, b, c] = pts;
  const f = (x) => a[1] * ((x - b[0]) * (x - c[0])) / ((a[0] - b[0]) * (a[0] - c[0])) + b[1] * ((x - a[0]) * (x - c[0])) / ((b[0] - a[0]) * (b[0] - c[0])) + c[1] * ((x - a[0]) * (x - b[0])) / ((c[0] - a[0]) * (c[0] - b[0]));
  return pts.every(([x, y]) => Math.abs(f(x) - y) < 1e-9);
}

const SPECIAL = {
  sq: { v: [1, 4, 9, 16, 25], t: 'পূর্ণবর্গ 1², 2², 3², …' },
  pr: { v: [2, 3, 5, 7, 11, 13, 17, 19, 23], t: 'মৌলিক সংখ্যা 2, 3, 5, 7, 11, …' },
  tri: { v: [1, 3, 6, 10, 15, 21], t: 'ফাঁক 2, 3, 4, 5… (ত্রিভুজ সংখ্যা 1, 3, 6, 10, …)' },
  fib: { v: [1, 2, 3, 5, 8, 13, 21], t: 'Fibonacci: আগের দুই position যোগ' },
};

const types = [
  {
    id: 'lgap', lvl: 1, bn: 'সমান ফাঁকের অক্ষর ধারা (+k / −k)',
    gen: () => retry(() => {
      const k = pick([-1, 1]) * ri(1, 7), n = pick([5, 6]), a = ri(1, 26), P = colAP(a, k, n + 1);
      if (!P.every(ok)) return null;
      const T = P.map(L), ans = T[n];
      return mkS({
        ...Q(T.slice(0, n).join(', ') + ', ?'), ans, wrong: [shift(ans, Math.sign(k)), shift(ans, -Math.sign(k)), opp(ans), shift(ans, 2 * Math.sign(k))],
        steps: [
          `প্রতিটি অক্ষরের position লেখো: ${T.slice(0, n).map(pl).join(', ')}`,
          `পরপর পার্থক্য: ${gapText(P.slice(0, n))} — সবগুলো সমান`,
          `কেন কাজ করে: প্রতিটি পদ আগের পদ থেকে ঠিক ${Math.abs(k)} ঘর ${k > 0 ? 'সামনে' : 'পিছনে'}, তাই পরের পদও তাই হবে`,
          `পরের পদ = ${P[n - 1]} ${sg(k)} = ${P[n]} → ${ans}`,
        ],
        trick: 'EJOTY (E=5, J=10, O=15, T=20, Y=25) দিয়ে position এক নিমেষে বের করো, তারপর শুধু পার্থক্য দেখো।',
      });
    }),
  },
  {
    id: 'lpair', lvl: 1, bn: 'জোড়া অক্ষরের ধারা (AZ, BY… / AC, EG…)',
    gen: () => retry(() => {
      const v = ri(0, 2), n = 5, k1 = pick([-1, 1]) * ri(1, 5), a = ri(1, 26), A = colAP(a, k1, n);
      let B, rule;
      if (v === 0) { B = A.map((p) => 27 - p); rule = '২য় অক্ষর = ১ম অক্ষরের বিপরীত (position যোগফল 27)'; }
      else if (v === 1) { const g = pick([-1, 1]) * ri(1, 4); B = A.map((p) => p + g); rule = `২য় অক্ষর = ১ম অক্ষর ${sg(g)}`; }
      else { const k2 = pick([-1, 1]) * ri(1, 5); if (k2 === k1) return null; B = colAP(ri(1, 26), k2, n); rule = `২য় অক্ষর নিজে আলাদা ধারা: প্রতিবার ${sg(k2)}`; }
      if (![...A, ...B].every(ok)) return null;
      return clusterQ({
        n, miss: n - 1,
        cols: [{ p: A, rule: `প্রতিবার ${sg(k1)}` }, { p: B, rule }],
        why: 'কেন কাজ করে: জোড়ার দুটি অক্ষর আলাদা কাজ করে, তাই আলাদা করে দেখলে প্রতিটির নিয়ম সহজ হয়ে যায়',
        wrongFirst: [L(B[n - 1]) + L(A[n - 1])],
        trick: 'বিপরীত অক্ষরের জোড়া মুখস্থ: AZ, BY, CX, DW, EV, FU, GT, HS, IR, JQ, KP, LO, MN (যোগফল 27)।',
      });
    }),
  },
  { id: 'lrep', lvl: 1, bn: 'ফাঁকা পূরণ: পুনরাবৃত্ত অক্ষর ধারা (ab_ba_…)', gen: () => repQ(1) },
  {
    id: 'lgroup', lvl: 1, bn: 'তিন অক্ষরের গুচ্ছ ধারা (সব অক্ষর একসাথে সরে)',
    gen: () => retry(() => {
      const n = 5, g = pick([1, 1, 2, 2, 3]), k = pick([-1, 1]) * ri(1, 5), s = ri(1, 26), cols = [0, 1, 2].map((j) => ({ p: colAP(s + j * g, k, n), rule: `প্রতিবার ${sg(k)}` }));
      if (!cols.every((c) => c.p.every(ok))) return null;
      return clusterQ({ n, miss: n - 1, cols, why: `কেন কাজ করে: গুচ্ছের ভেতরে অক্ষরগুলো ${g} ঘর ফাঁকে আছে, আর পুরো গুচ্ছটা প্রতিবার ${sg(k)} সরে`, trick: 'শুধু প্রথম অক্ষরের ধারা বের করো; বাকি অক্ষর গুচ্ছের ভেতরের ফাঁক মেনে বসাও।' });
    }),
  },
  {
    id: 'linc', lvl: 2, bn: 'বাড়ন্ত / পালাক্রম ফাঁকের অক্ষর ধারা',
    gen: () => retry(() => {
      const v = ri(0, 2), n = 6, dir = pick([1, 1, -1]);
      let P, rule;
      if (v === 0) { const d0 = ri(1, 3), dd = pick([1, 1, 2]); P = colInc(dir > 0 ? ri(1, 8) : ri(19, 26), dir * d0, dir * dd, n); rule = `ফাঁক প্রতিবার ${dd} করে ${dir > 0 ? 'বাড়ে' : 'বাড়ে (পিছনের দিকে)'}`; }
      else if (v === 1) { P = [dir > 0 ? ri(1, 6) : ri(21, 26)]; for (let i = 1; i < n; i++) P.push(P[i - 1] + dir * 2 ** (i - 1)); rule = 'ফাঁক 1, 2, 4, 8, … (প্রতিবার দ্বিগুণ)'; }
      else { const g1 = ri(1, 4); let g2; do { g2 = ri(1, 5); } while (g2 === g1); P = [dir > 0 ? ri(1, 8) : ri(18, 26)]; for (let i = 1; i < n; i++) P.push(P[i - 1] + dir * (i % 2 ? g1 : g2)); rule = `ফাঁক পালাক্রমে ${dir * g1 > 0 ? '+' : '−'}${g1} ও ${dir > 0 ? '+' : '−'}${g2}`; }
      if (!P.every(ok)) return null;
      const T = P.map(L), ans = T[n - 1], D = dif(P);
      const lin = P[n - 2] + D[n - 3];
      return mkS({
        ...Q(T.slice(0, n - 1).join(', ') + ', ?'), ans, wrong: [ok(lin) ? L(lin) : shift(ans, 3), shift(ans, 1), shift(ans, -1), shift(ans, 2)],
        steps: [
          `Position: ${T.slice(0, n - 1).map(pl).join(', ')}`,
          `পার্থক্য: ${D.slice(0, n - 2).map(sg).join(', ')} — সমান নয়, কিন্তু নিজেরাই একটা নিয়ম মানে`,
          `নিয়ম: ${rule}; তাই পরের ফাঁক ${sg(D[n - 2])}`,
          'কেন কাজ করে: পার্থক্যের ধারাটাই আসল ধারা — তার পরের পদ জানলে অক্ষরের পরের পদও জানা যায়',
          `${P[n - 2]} ${sg(D[n - 2])} = ${P[n - 1]} → ${ans}`,
        ],
        trick: 'প্রথম পার্থক্য সমান না হলে পার্থক্যের নিচে আবার পার্থক্য লেখো (difference table) — সংখ্যা ধারার মতোই।',
      });
    }),
  },
  {
    id: 'lalt', lvl: 2, bn: 'বিকল্প স্থানে দুটি ধারা (A, Z, C, X …)',
    gen: () => retry(() => {
      const v = ri(0, 1), m = pick([4, 4, 5]), k1 = pick([-1, 1]) * ri(1, 4), A = colAP(ri(1, 26), k1, m);
      let B, rb;
      if (v === 0) { B = A.map((p) => 27 - p); rb = 'প্রতিটি = আগের বিজোড়-স্থানের অক্ষরের বিপরীত'; }
      else { const k2 = pick([-1, 1]) * ri(1, 4); if (k2 === k1) return null; B = colAP(ri(1, 26), k2, m); rb = `প্রতিবার ${sg(k2)}`; }
      if (![...A, ...B].every(ok)) return null;
      const T = []; for (let i = 0; i < m; i++) T.push(L(A[i]), L(B[i]));
      const len = pick([2 * m - 1, 2 * m]), ans = T[len - 1], shown = T.slice(0, len - 1);
      const isA = (len - 1) % 2 === 0;
      return mkS({
        ...Q(shown.join(', ') + ', ?'), ans, wrong: [shift(T[len - 2], isA ? k1 : 1), ...near1(ans)].filter((x) => x !== ans),
        steps: [
          `পদগুলো ওঠানামা করছে, তাই বিজোড় ও জোড় স্থান আলাদা করো`,
          `বিজোড় স্থান (১ম, ৩য়, ৫ম…): ${A.slice(0, Math.ceil((len - 1) / 2)).map(L).join(', ')} → প্রতিবার ${sg(k1)}`,
          `জোড় স্থান (২য়, ৪র্থ…): ${B.slice(0, Math.floor((len - 1) / 2)).map(L).join(', ')} → ${rb}`,
          'কেন কাজ করে: দুটি আলাদা ধারা একটার পর একটা বসানো — একসাথে দেখলে নিয়ম লুকিয়ে যায়',
          `? আছে ${len}-তম স্থানে (${isA ? 'বিজোড়' : 'জোড়'}) → ${ans}`,
        ],
        trick: 'অক্ষর একবার সামনে, একবার পিছনে লাফালে সঙ্গে সঙ্গে বিকল্প (alternate) পদে ভাগ করো।',
      });
    }),
  },
  {
    id: 'lspecial', lvl: 2, bn: 'বিশেষ position: বর্গ, মৌলিক, ত্রিভুজ, Fibonacci',
    gen: () => retry(() => {
      const key = pick(Object.keys(SPECIAL)), S = SPECIAL[key], c = pick([0, 0, 1, 2]), rev = Math.random() < 0.35;
      const w = Math.min(S.v.length, pick([5, 6])), s = ri(0, S.v.length - w), base = S.v.slice(s, s + w).map((x) => x + c);
      if (!base.every(ok)) return null;
      const P = rev ? base.map((x) => 27 - x) : base, T = P.map(L), miss = Math.random() < 0.5 ? w - 1 : ri(1, w - 2), ans = T[miss];
      const sh = T.map((t, i) => (i === miss ? '?' : t)).join(', ');
      return mkS({
        ...(miss === w - 1 ? Q(sh) : QM(sh)), ans, wrong: near1(ans),
        steps: [
          `${rev ? 'Reverse position (Z=1, Y=2 …)' : 'Position'} লেখো: ${P.map((p, i) => (i === miss ? '?' : rev ? 27 - p : p)).join(', ')}`,
          `পার্থক্য সমান নয় — সংখ্যাগুলো চেনো: ${S.t}${c ? ` (প্রতিটিতে + ${c})` : ''}`,
          `কেন কাজ করে: অক্ষর আসলে সংখ্যার ছদ্মবেশ — position-এর সংখ্যাধারা চিনলে অক্ষরের ধারাও চেনা যায়`,
          `? -এর ${rev ? 'reverse ' : ''}position = ${base[miss]} → ${ans}`,
        ],
        trick: 'A, D, I, P, Y = বর্গ; B, C, E, G, K, M = মৌলিক; A, C, F, J, O, U = ত্রিভুজ — তিনটে চেহারা মুখস্থ রাখো।',
      });
    }),
  },
  {
    id: 'lgroupmix', lvl: 2, bn: 'অক্ষরগুচ্ছ ধারা: প্রতিটি অক্ষরের আলাদা নিয়ম',
    gen: () => retry(() => {
      const n = 5, w = pick([3, 3, 4]), ks = Array.from({ length: w }, () => pick([-1, 1]) * ri(1, 5));
      if (new Set(ks).size < 2) return null;
      const cols = ks.map((k) => ({ p: colAP(ri(1, 26), k, n), rule: `প্রতিবার ${sg(k)}` }));
      if (!cols.every((c) => c.p.every(ok))) return null;
      return clusterQ({ n, miss: n - 1, cols, why: 'কেন কাজ করে: প্রতিটি অবস্থান (column) একটা আলাদা ছোট ধারা — একসাথে পড়লে জটিল দেখায়, আলাদা করলে সব সমান ফাঁক', trick: 'অপশনগুলোর ১ম অক্ষর মিলিয়ে দেখো — প্রায়ই একটা কলামেই উত্তর আলাদা হয়ে যায়।' });
    }),
  },
  {
    id: 'lmiss', lvl: 2, bn: 'অক্ষরগুচ্ছ ধারার মাঝের হারানো পদ',
    gen: () => retry(() => {
      const n = 5, w = pick([2, 3, 3, 4]);
      const cols = Array.from({ length: w }, () => {
        if (Math.random() < 0.3) { const d0 = pick([-1, 1]) * ri(1, 2), dd = Math.sign(d0); return { p: colInc(ri(1, 26), d0, dd, n), rule: 'ফাঁক প্রতিবার 1 করে বাড়ে' }; }
        const k = pick([-1, 1]) * ri(1, 6); return { p: colAP(ri(1, 26), k, n), rule: `প্রতিবার ${sg(k)}` };
      });
      if (!cols.every((c) => c.p.every(ok))) return null;
      return clusterQ({ n, miss: ri(1, n - 2), cols, why: 'কেন কাজ করে: ? -এর আগের ও পরের পদ দুটোই জানা — দুদিক থেকে মিলিয়ে নিলে ভুলের সুযোগ থাকে না', trick: 'মাঝের ফাঁকে আগের পদ থেকে এগিয়ে, পরের পদ থেকে পিছিয়ে — দুটো একই অক্ষর দিলে নিশ্চিত।' });
    }),
  },
  {
    id: 'alnum', lvl: 2, bn: 'Alpha-numeric ধারা (A1C, D4F …)',
    gen: () => retry(() => {
      const n = 5, k1 = pick([-1, 1]) * ri(1, 5), A = colAP(ri(1, 26), k1, n), g = pick([-1, 1]) * ri(1, 4), B = A.map((p) => p + g);
      if (![...A, ...B].every(ok)) return null;
      const v = ri(0, 4);
      let N, rn, trap;
      if (v === 0) { const a = ri(1, 20), d = ri(2, 9); N = colAP(a, d, n); rn = `প্রতিবার + ${d}`; trap = N[n - 1] + 1; }
      else if (v === 1) { const m = ri(1, 6); N = N0((i) => (m + i) ** 2); rn = `${m}², ${m + 1}², ${m + 2}², … (বর্গ)`; trap = N[n - 2] + (N[n - 2] - N[n - 3]); }
      else if (v === 2) { const m = ri(1, 3); N = N0((i) => (m + i) ** 3); rn = `${m}³, ${m + 1}³, … (ঘন)`; trap = (m + n - 1) ** 2; }
      else if (v === 3) { const a = ri(1, 6); N = N0((i) => a * 2 ** i); rn = 'প্রতিবার × 2'; trap = N[n - 2] + a * 2; }
      else { const s = ri(0, 4), PR = [2, 3, 5, 7, 11, 13, 17, 19, 23]; N = PR.slice(s, s + n); rn = 'পরপর মৌলিক সংখ্যা'; trap = 2 * N[n - 2] - N[n - 3] !== N[n - 1] ? 2 * N[n - 2] - N[n - 3] : N[n - 1] + 2; }
      function N0(f) { return Array.from({ length: n }, (_, i) => f(i)); }
      const T = A.map((p, i) => `${L(p)}${N[i]}${L(B[i])}`), ans = T[n - 1];
      const wr = [`${L(A[n - 1])}${trap}${L(B[n - 1])}`, `${L(A[n - 1] + 1 <= 26 ? A[n - 1] + 1 : A[n - 1] - 1)}${N[n - 1]}${L(B[n - 1])}`, `${L(A[n - 1])}${N[n - 1]}${L(B[n - 1] + 1 <= 26 ? B[n - 1] + 1 : B[n - 1] - 1)}`, `${L(B[n - 1])}${N[n - 1]}${L(A[n - 1])}`, `${L(A[n - 1])}${N[n - 1] + 1}${L(B[n - 1])}`];
      return mkS({
        ...Q(T.slice(0, n - 1).join(', ') + ', ?'), ans, wrong: wr.filter((x) => x !== ans),
        steps: [
          'প্রতিটি পদে তিন অংশ: অক্ষর – সংখ্যা – অক্ষর; তিনটিকে আলাদা ধারা হিসেবে দেখো',
          `১ম অক্ষর: ${A.slice(0, n - 1).map(L).join(', ')} → প্রতিবার ${sg(k1)} → পরেরটি ${L(A[n - 1])}`,
          `সংখ্যা: ${N.slice(0, n - 1).join(', ')} → ${rn} → পরেরটি ${N[n - 1]}`,
          `শেষ অক্ষর = ১ম অক্ষর ${sg(g)} (প্রতিটি পদে একই) → ${L(B[n - 1])}`,
          `কেন কাজ করে: তিনটি অংশ স্বাধীন — আলাদা করে পরের মান বের করে জোড়া দিলেই পদ; উত্তর ${ans}`,
        ],
        trick: 'সংখ্যার অংশটাই সাধারণত ফাঁদ — বর্গ/ঘন/× 2/মৌলিক যাচাই না করে শুধু পার্থক্য ধরে নিও না।',
      });
    }),
  },
  {
    id: 'lwrong', lvl: 2, bn: 'অক্ষর ধারার ভুল (বেমানান) পদ',
    gen: () => retry(() => {
      const n = pick([6, 7]), inc = Math.random() < 0.45, dir = pick([1, -1]);
      const P = inc ? colInc(dir > 0 ? ri(1, 5) : ri(22, 26), dir * ri(1, 2), dir, n) : colAP(ri(1, 26), pick([-1, 1]) * ri(2, 5), n);
      if (!P.every(ok)) return null;
      const w = ri(0, n - 1), bad = P[w] + pick([-2, -1, 1, 2]);
      if (!ok(bad) || P.includes(bad)) return null;
      const Q2 = [...P]; Q2[w] = bad;
      for (let j = 0; j < n; j++) if (j !== w && fitsLowPoly(Q2.map((y, i) => [i, y]).filter((_, i) => i !== j))) return null;
      if (!fitsLowPoly(Q2.map((y, i) => [i, y]).filter((_, i) => i !== w))) return null;
      const T = Q2.map(L), others = shuffle([...Array(n).keys()].filter((i) => i !== w)).slice(0, 3), D = dif(Q2);
      const where = w === 0 ? 'প্রথম পার্থক্যটিই নিয়ম ভাঙছে' : w === n - 1 ? 'শেষ পার্থক্যটিই নিয়ম ভাঙছে' : `${T[w]}-এর আগের ও পরের — দুটো পার্থক্যই নিয়ম ভাঙছে`;
      const v = ri(0, 1);
      return mkS({
        en: [`Find the wrong term in the series: ${T.join(', ')}`, `Which letter does not fit in the series? ${T.join(', ')}`][v],
        bn: [`ধারাটির ভুল পদটি খুঁজে বের করো: ${T.join(', ')}`, `কোন অক্ষরটি ধারায় খাপ খায় না? ${T.join(', ')}`][v],
        ans: T[w], wrong: others.map((i) => T[i]),
        steps: [
          `Position: ${T.map(pl).join(', ')}`,
          `পার্থক্য: ${D.map(sg).join(', ')}`,
          `বেশিরভাগ পার্থক্য থেকে নিয়ম: ${inc ? 'ফাঁক প্রতিবার 1 করে বাড়ে' : `প্রতিবার ${sg(P[1] - P[0])}`}; ${where}`,
          'কেন কাজ করে: একটা পদ ভুল হলে শুধু সেই পদ-সংলগ্ন পার্থক্যগুলোই বিগড়ে যায়, বাকিরা ঠিক থাকে',
          `সঠিক পদ হত ${L(P[w])} (${P[w]}); তাই ভুল পদ ${T[w]}`,
        ],
        trick: 'প্রথম ৩টি পদ থেকে নিয়ম বের করে এগোও; যেখানে প্রথম গরমিল, সেটা বা তার পরেরটা — দুদিকের পার্থক্য মিলিয়ে ঠিক করো।',
      });
    }),
  },
  { id: 'lrep2', lvl: 2, bn: 'ফাঁকা পূরণ: লম্বা/আয়না unit (abccba…)', gen: () => repQ(2) },
  {
    id: 'loppinc', lvl: 3, bn: 'বাড়ন্ত ফাঁক + বিপরীত অক্ষর মিশ্র জোড়া',
    gen: () => retry(() => {
      const n = pick([5, 6]), d0 = ri(1, 3), A = colInc(ri(1, 6), d0, 1, n);
      const v = ri(0, 1);
      let B, rb;
      if (v === 0) { B = A.map((p) => 27 - p); rb = '১ম অক্ষরের বিপরীত (যোগফল 27)'; }
      else { const e0 = ri(1, 3), dd = pick([1, 2]); B = colInc(ri(20, 26), -e0, -dd, n); rb = `পিছনের দিকে, ফাঁক ${dd} করে বাড়ে`; }
      if (![...A, ...B].every(ok)) return null;
      const miss = Math.random() < 0.6 ? n - 1 : ri(1, n - 2);
      return clusterQ({
        n, miss, cols: [{ p: A, rule: `ফাঁক ${gapText(A)} — 1 করে বাড়ে` }, { p: B, rule: rb }],
        why: 'কেন কাজ করে: প্রথম অক্ষরের ফাঁক নিজেই একটা ধারা (difference table), আর দ্বিতীয় অক্ষর তার উপর নির্ভরশীল বা নিজের উল্টো ধারা',
        wrongFirst: [L(A[miss] - 1) + L(27 - (A[miss] - 1)), L(A[miss]) + L(B[miss] + 1 <= 26 ? B[miss] + 1 : B[miss] - 1)],
        trick: 'জোড়ার ২য় অক্ষর দেখে প্রথমে যোগফল 27 কিনা যাচাই করো — হলে অর্ধেক কাজ শেষ।',
      });
    }),
  },
  {
    id: 'lclust3', lvl: 3, bn: 'মিশ্র নিয়মের অক্ষরগুচ্ছ (বাড়ন্ত + বিপরীত + পালাক্রম)',
    gen: () => retry(() => {
      const n = 5, w = pick([3, 4]);
      const kinds = shuffle(['inc', 'ap', 'alt', 'neg']).slice(0, w - 1);
      const cols = [];
      for (const k of kinds) {
        if (k === 'inc') { const d0 = ri(1, 2), s = pick([1, -1]); const p = colInc(s > 0 ? ri(1, 8) : ri(19, 26), s * d0, s, n); cols.push({ p, rule: `ফাঁক ${gapText(p)}` }); }
        else if (k === 'ap') { const d = ri(2, 6); cols.push({ p: colAP(ri(1, 26), d, n), rule: `প্রতিবার +${d}` }); }
        else if (k === 'neg') { const d = ri(2, 6); cols.push({ p: colAP(ri(1, 26), -d, n), rule: `প্রতিবার −${d}` }); }
        else { const g1 = ri(1, 3), g2 = ri(4, 6), s = pick([1, -1]); const p = [s > 0 ? ri(1, 6) : ri(21, 26)]; for (let i = 1; i < n; i++) p.push(p[i - 1] + s * (i % 2 ? g1 : g2)); cols.push({ p, rule: `ফাঁক পালাক্রমে ${gapText(p.slice(0, 3))}` }); }
      }
      const j = ri(0, cols.length - 1), ins = ri(0, cols.length), jj = j < ins ? j : j + 1;
      cols.splice(ins, 0, { p: cols[j].p.map((x) => 27 - x), rule: `${ORD[jj]} কলামের অক্ষরের বিপরীত (যোগফল 27)` });
      if (!cols.every((c) => c.p.every(ok))) return null;
      const terms = Array.from({ length: n }, (_, i) => cols.map((c) => L(c.p[i])).join(''));
      if (new Set(terms).size < n) return null;
      return clusterQ({ n, miss: Math.random() < 0.5 ? n - 1 : ri(1, n - 2), cols, why: 'কেন কাজ করে: কঠিন প্রশ্নে প্রতিটি কলামে আলাদা ধরনের নিয়ম থাকে — কলাম আলাদা না করলে কোনো নিয়মই চোখে পড়ে না', trick: 'যে কলামে নিয়ম সবচেয়ে সহজ (সমান ফাঁক বা বিপরীত) সেটা দিয়ে আগে অপশন ছাঁটো, তারপর কঠিন কলাম।' });
    }),
  },
  {
    id: 'alnum3', lvl: 3, bn: 'Alpha-numeric: সংখ্যা অক্ষরের position থেকে তৈরি',
    gen: () => retry(() => {
      const n = 5, k1 = pick([-1, 1]) * ri(1, 4), k2 = pick([-1, 1]) * ri(1, 4), A = colAP(ri(1, 26), k1, n), B = colAP(ri(1, 26), k2, n);
      if (![...A, ...B].every(ok) || new Set(A.map((p, i) => Math.sign(p - B[i]))).size !== 1 || A[0] === B[0]) return null;
      const v = ri(0, 2);
      const f = [(a, b) => a + b, (a, b) => Math.abs(a - b), (a) => 27 - a][v], g = [(a, b) => Math.abs(a - b), (a, b) => a + b, (a) => a][v];
      const rn = ['দুই অক্ষরের position-এর যোগফল', 'দুই অক্ষরের position-এর পার্থক্য', '১ম অক্ষরের reverse position (27 − position)'][v];
      const N = A.map((a, i) => f(a, B[i])), T = A.map((a, i) => `${L(a)}${N[i]}${L(B[i])}`), ans = T[n - 1];
      const a5 = A[n - 1], b5 = B[n - 1];
      const wr = [`${L(a5)}${g(a5, b5)}${L(b5)}`, `${L(a5)}${N[n - 1] + 1}${L(b5)}`, `${L(a5)}${N[n - 2] + (N[n - 2] - N[n - 3])}${L(b5)}`, `${L(b5)}${N[n - 1]}${L(a5)}`, ...nearC(ans)];
      return mkS({
        ...Q(T.slice(0, n - 1).join(', ') + ', ?'), ans, wrong: uniq(wr).filter((x) => x !== ans),
        steps: [
          `অক্ষরগুলো: ১ম ${A.slice(0, n - 1).map(L).join(', ')} (${sg(k1)}), শেষ ${B.slice(0, n - 1).map(L).join(', ')} (${sg(k2)})`,
          `সংখ্যা যাচাই: ${T[0]} → ${v === 2 ? `27 − ${A[0]} = ${N[0]}` : `${A[0]} ${v === 0 ? '+' : 'ও'} ${B[0]} → ${N[0]}`}; ${T[1]} → ${N[1]} — নিয়ম: সংখ্যা = ${rn}`,
          'কেন কাজ করে: সংখ্যাটা আলাদা ধারা নয়, অক্ষর থেকেই তৈরি — তাই আগে অক্ষর বের করো, তারপর সংখ্যা হিসাব করো',
          `পরের অক্ষর: ${L(a5)} (${a5}) ও ${L(b5)} (${b5}) → সংখ্যা = ${N[n - 1]}`,
          `উত্তর ${ans}`,
        ],
        trick: 'সংখ্যাগুলো নিজেরা কোনো পরিষ্কার ধারা না মানলে সঙ্গে সঙ্গে পাশের অক্ষরের position-এর সাথে মেলাও।',
      });
    }),
  },
  {
    id: 'lwrap', lvl: 3, bn: 'Z পেরিয়ে ঘুরে আসা (cyclic) অক্ষর ধারা',
    gen: () => retry(() => {
      const n = 6, d = pick([-1, 1]) * ri(5, 11), a = ri(1, 26), raw = colAP(a, d, n), P = raw.map(wrapP);
      if (raw.every(ok)) return null;
      const T = P.map(L), ans = T[n - 1], q = raw[n - 1];
      return mkS({
        ...Q(T.slice(0, n - 1).join(', ') + ', ?'), ans, wrong: [shift(ans, 1), shift(ans, -1), L(Math.min(26, Math.max(1, q))), opp(ans), shift(ans, 2)].filter((x) => x !== ans),
        steps: [
          `Position: ${T.slice(0, n - 1).map(pl).join(', ')}`,
          `পার্থক্য উল্টোপাল্টা লাগে, কিন্তু ${d > 0 ? 'Z-এর পর আবার A' : 'A-র আগে আবার Z'} ধরলে প্রতিবার ${sg(d)}`,
          'কেন কাজ করে: বর্ণমালাকে একটা বৃত্ত ভাবো — 26 ঘর এগোলে আবার একই অক্ষর, তাই 26-এর বেশি হলে − 26, 1-এর কম হলে + 26',
          `পরের position = ${P[n - 2]} ${sg(d)} = ${String(P[n - 2] + d).replace('-', '−')}${P[n - 2] + d !== P[n - 1] ? ` → ${d > 0 ? '− 26' : '+ 26'} = ${P[n - 1]}` : ''}`,
          `উত্তর ${ans}`,
        ],
        trick: `${sg(d)} মানে ${d > 0 ? `${26 - d} পিছনে` : `${26 + d} সামনে`} যাওয়ার সমান (mod 26) — বড় লাফ ছোট করে গুনতে এটাই কাজে লাগে।`,
      });
    }),
  },
];

// ---------- lesson / notes figures ----------
const posFig = (() => {
  let b = '';
  [...AZ].forEach((ch, i) => {
    const r = Math.floor(i / 13), c = i % 13, x = 18 + c * 28, y = 22 + r * 62;
    const hl = 'EJOTY'.includes(ch);
    b += label(x, y, ch, { size: 15, accent: hl }) + label(x, y + 20, String(i + 1), { size: 11, accent: hl, bold: false });
  });
  return svgWrap(b, 'A থেকে Z: position 1 থেকে 26, EJOTY চিহ্নিত', 380, 140);
})();
const oppFig = (() => {
  let b = '';
  for (let i = 0; i < 13; i++) {
    const x = 18 + i * 28;
    b += label(x, 24, AZ[i], { size: 15 }) + label(x, 50, '↕', { size: 13, accent: true, bold: false }) + label(x, 76, AZ[25 - i], { size: 15 });
  }
  return svgWrap(b, 'বিপরীত অক্ষরের জোড়া: A-Z, B-Y … M-N', 380, 100);
})();

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: অক্ষরের position আর letter series কী', lvl: 1, drill: ['lgap'],
    points: [
      'Letter series প্রশ্নে কয়েকটি অক্ষর/অক্ষরগুচ্ছ একটা নিয়মে সাজানো থাকে; তোমাকে নিয়ম ধরে পরের বা হারানো পদ বের করতে হয়।',
      'মূল কৌশল: প্রতিটি অক্ষরকে সংখ্যা বানাও — A=1, B=2, …, Z=26। তারপর সংখ্যা ধারার মতো পার্থক্য দেখো।',
      'কেন কাজ করে: অক্ষরের "দূরত্ব" চোখে মাপা কঠিন, সংখ্যার পার্থক্য সহজ — position-এ বদলালে লুকানো নিয়ম স্পষ্ট হয়।',
      'মনে রাখার কৌশল EJOTY: E=5, J=10, O=15, T=20, Y=25 — যেকোনো অক্ষর এদের ১–২ ঘর দূরে।',
      'Reverse position (Z=1 … A=26) = 27 − position।',
      'বিপরীত অক্ষর (opposite): যাদের position যোগফল 27 — AZ, BY, CX, DW, EV, FU, GT, HS, IR, JQ, KP, LO, MN।',
    ],
    formula: ['Position: A = 1, B = 2, …, Z = 26', 'Reverse position = 27 − position', 'Opposite letter: pos(X) + pos(opp X) = 27', 'EJOTY: E = 5, J = 10, O = 15, T = 20, Y = 25'],
    fig: posFig,
    exs: [
      { q: 'C, F, I, L, ?', steps: ['Position: 3, 6, 9, 12', 'প্রতিবার +3 (সমান ফাঁক)', 'পরের position 15 = O', 'উত্তর O'] },
      { q: 'W, T, Q, N, ?', steps: ['Position: 23, 20, 17, 14', 'প্রতিবার −3', '14 − 3 = 11 = K', 'উত্তর K'] },
    ],
  },
  {
    t: 'জোড়া অক্ষর ও অক্ষরগুচ্ছ: কলামে ভাঙো', lvl: 1, drill: ['lpair', 'lgroup'],
    points: [
      'পদ যদি দুই বা তিন অক্ষরের হয় (AZ, BDF), প্রতিটি অবস্থানকে আলাদা কলাম ধরো।',
      'প্রতিটি কলাম একটা আলাদা ছোট ধারা; প্রতিটির পরের অক্ষর বের করে জুড়ে দাও।',
      'কেন কাজ করে: প্রশ্নকর্তা আসলে ২–৪টি সহজ ধারা পাশাপাশি লিখে দেন — আলাদা করলে প্রতিটি সমান ফাঁক।',
      'দ্বিতীয় অক্ষর প্রথমটির উপর নির্ভর করতে পারে: বিপরীত (যোগফল 27) বা নির্দিষ্ট দূরত্বে।',
    ],
    fig: oppFig,
    exs: [
      { q: 'AZ, CX, EV, GT, ?', steps: ['১ম অক্ষর: A, C, E, G → +2 → I', '২য় অক্ষর = ১ম অক্ষরের বিপরীত: I(9) → 27 − 9 = 18 = R', 'উত্তর IR'] },
      { q: 'BDF, DFH, FHJ, ?', steps: ['১ম অক্ষর: B, D, F → +2 → H', 'গুচ্ছের ভেতরে ফাঁক 2: H, J, L', 'উত্তর HJL'] },
    ],
  },
  {
    t: 'ফাঁকা পূরণ ধারা (ab_ba_ab…): repeating unit পদ্ধতি', lvl: 1, drill: ['lrep', 'lrep2'],
    points: [
      'প্রশ্নে ছোট হাতের অক্ষরের লম্বা সারি, মাঝে মাঝে ফাঁকা; অপশনে ফাঁকাগুলোর অক্ষর ক্রমে দেওয়া।',
      'ধাপ ১: ফাঁকা গোনো — উত্তরে ততগুলো অক্ষর। ধাপ ২: একটা ছোট টুকরো (unit) খোঁজো যা বারবার ফিরে আসে।',
      'কেন কাজ করে: একই unit বারবার লিখলে প্রতি p ঘর পর একই অক্ষর — তাই কোনো ঘর ফাঁকা হলেও p ঘর আগের/পরের অক্ষর থেকে জানা যায়।',
      'Unit-এর দৈর্ঘ্য প্রায়ই মোট অক্ষর সংখ্যার উৎপাদক (3, 4, 5, 6)।',
      'কঠিন রূপ: আয়না unit (abc|cba), বা দুই-স্তরের unit (aab|abb)।',
      'যাচাই: উত্তর বসিয়ে পুরো সারিটা "/" দিয়ে ভাগ করে পড়ো — প্রতিটি টুকরো এক হওয়া চাই।',
    ],
    exs: [
      { q: 'a_cab_abc_b_', steps: ['ফাঁকা 4টি, তাই উত্তরে 4টি অক্ষর', 'দৃশ্যমান a, c, a, b … থেকে unit "abc" (length 3)', 'abc / abc / abc / abc — ফাঁকাগুলো b, c, a, c', 'উত্তর bcac'] },
      { q: 'ab_cb_ab_cb_', steps: ['a b ? c b ? — সামনে গিয়ে উল্টো ফিরছে: আয়না unit', 'Unit "abccba" (length 6)', 'abccba / abccba → ফাঁকা c, a, c, a', 'উত্তর caca'] },
    ],
  },
  {
    t: 'বাড়ন্ত ফাঁক, বিকল্প ধারা ও বিশেষ position', lvl: 2, drill: ['linc', 'lalt', 'lspecial'],
    points: [
      'পার্থক্য সমান না হলে পার্থক্যের পার্থক্য দেখো: 1, 2, 3, 4… বা 2, 4, 6… বা দ্বিগুণ 1, 2, 4, 8।',
      'কেন কাজ করে: পার্থক্যগুলোই একটা নতুন ধারা; তার পরের পদ জানলে মূল ধারার পরের পদ = শেষ পদ + নতুন পার্থক্য।',
      'অক্ষর একবার সামনে, একবার পিছনে লাফালে (A, Z, C, X…) বিজোড় ও জোড় স্থান আলাদা করো।',
      'Position-গুলো 1, 4, 9, 16 (বর্গ), 2, 3, 5, 7, 11 (মৌলিক), 1, 3, 6, 10 (ত্রিভুজ) হলে বিশেষ ধারা।',
      '? কোন স্থানে (বিজোড়/জোড়) আছে আগে ঠিক করো, তারপর শুধু সেই ধারা থেকে উত্তর।',
    ],
    table: [['বর্গ position', 'A D I P Y (1, 4, 9, 16, 25)'], ['মৌলিক position', 'B C E G K M Q S W'], ['ত্রিভুজ position', 'A C F J O U (1, 3, 6, 10, 15, 21)'], ['Fibonacci', 'A B C E H M U (1, 2, 3, 5, 8, 13, 21)']],
    exs: [
      { q: 'B, C, E, H, L, ?', steps: ['Position: 2, 3, 5, 8, 12', 'পার্থক্য: 1, 2, 3, 4 → পরেরটি 5', '12 + 5 = 17 = Q', 'উত্তর Q'] },
      { q: 'A, Z, C, X, E, V, ?', steps: ['বিজোড় স্থান: A, C, E (+2)', 'জোড় স্থান: Z, X, V (বিপরীত অক্ষর)', '৭ম স্থান বিজোড় → E + 2 = G', 'উত্তর G'] },
    ],
  },
  {
    t: 'অক্ষরগুচ্ছ ধারা: কলাম পদ্ধতি ও হারানো পদ', lvl: 2, drill: ['lgroupmix', 'lmiss'],
    points: [
      'প্রতিটি পদকে উল্লম্বভাবে সাজাও — ১ম অক্ষরগুলো এক কলামে, ২য়গুলো আরেক কলামে।',
      'প্রতিটি কলামের নিয়ম আলাদা হতে পারে (+2, −3, +1…)।',
      'কেন কাজ করে: প্রতিটি অবস্থান অন্যটির উপর নির্ভর না করলে, পুরো পদ = আলাদা আলাদা ধারার পরের অক্ষর জোড়া।',
      'মাঝের ? -তে আগের পদ থেকে এগিয়ে এবং পরের পদ থেকে পিছিয়ে দুদিক থেকে যাচাই করো।',
      'অপশন ছাঁটাই: যে কলামের নিয়ম সবচেয়ে সহজ, আগে সেটা দিয়ে অপশন বাদ দাও।',
    ],
    exs: [
      { q: 'KMP, LOS, MQV, NSY, ?', steps: ['১ম কলাম: K, L, M, N → +1 → O', '২য় কলাম: M, O, Q, S → +2 → U', '৩য় কলাম: P, S, V, Y → +3 → B (Z-এর পর A, B)', 'উত্তর OUB'] },
      { q: 'DXP, FUR, ?, JOV, LLX', steps: ['১ম: D, F, ?, J, L → +2 → H', '২য়: X, U, ?, O, L → −3 → R', '৩য়: P, R, ?, V, X → +2 → T', 'উত্তর HRT'] },
    ],
  },
  {
    t: 'Alpha-numeric ধারা (অক্ষর + সংখ্যা)', lvl: 2, drill: ['alnum', 'alnum3'],
    points: [
      'প্রতিটি পদে অক্ষর ও সংখ্যা মিশে থাকে (A1C, D4F…) — অক্ষর অংশ ও সংখ্যা অংশ আলাদা ধারা।',
      'সংখ্যা অংশ সাধারণত: সমান পার্থক্য, বর্গ (1, 4, 9…), ঘন, × 2, মৌলিক।',
      'কঠিন রূপে সংখ্যা অক্ষর থেকেই তৈরি: position-এর যোগফল, পার্থক্য, বা reverse position।',
      'কেন কাজ করে: সংখ্যা যদি পাশের অক্ষরের position-এর সাথে মেলে, তবে সেটাই নিয়ম — আলাদা ধারা খোঁজার দরকার নেই।',
    ],
    exs: [
      { q: 'A1C, D4F, G9I, J16L, ?', steps: ['১ম অক্ষর: A, D, G, J → +3 → M', 'সংখ্যা: 1, 4, 9, 16 = বর্গ → 25', 'শেষ অক্ষর = ১ম + 2 → O', 'উত্তর M25O'] },
      { q: 'B2Y, D4W, F6U, ?', steps: ['সংখ্যা আলাদা ধারা কিনা দেখার আগে অক্ষরের সাথে মেলাও: B=2, D=4, F=6 → সংখ্যা = ১ম অক্ষরের position', '১ম অক্ষর: B, D, F → +2 → H (8)', 'শেষ অক্ষর: Y, W, U → −2 → S', 'উত্তর H8S'] },
    ],
  },
  {
    t: 'ভুল পদ খোঁজা (wrong term)', lvl: 2, drill: ['lwrong'],
    points: [
      'প্রশ্ন: ধারায় একটা পদ ভুল বসানো, সেটা খুঁজতে হবে।',
      'সব পদের position ও পার্থক্য লেখো; বেশিরভাগ পার্থক্য যে নিয়ম মানে সেটাই আসল নিয়ম।',
      'কেন কাজ করে: একটা পদ বদলালে ঠিক তার দুপাশের দুটো পার্থক্য বিগড়ে যায় (একটা বাড়ে, একটা সমান কমে) — সেই "জোড়া গরমিল"-এর মাঝের পদটাই ভুল।',
      'প্রথম বা শেষ পদ ভুল হলে শুধু একটা পার্থক্য বিগড়ায়।',
      'যাচাই: ভুল পদের জায়গায় সঠিক অক্ষর বসিয়ে পুরো ধারা মিলিয়ে নাও।',
    ],
    exs: [
      { q: 'D, H, L, O, T, X — কোনটি ভুল?', steps: ['Position: 4, 8, 12, 15, 20, 24', 'পার্থক্য: 4, 4, 3, 5, 4', '3 ও 5 — দুটোই O-এর পাশে → O ভুল', 'সঠিক: 12 + 4 = 16 = P; উত্তর O'] },
    ],
  },
  {
    t: 'কঠিন ধারা: ঘুরে আসা, বিপরীত + বাড়ন্ত, মিশ্র কলাম', lvl: 3, drill: ['loppinc', 'lclust3', 'lwrap'],
    points: [
      'Cyclic ধারা: Z-এর পর আবার A — position 26 পেরোলে 26 বাদ দাও (mod 26)।',
      'কেন কাজ করে: বর্ণমালা একটা বৃত্তের মতো; +26 মানে পুরো এক পাক, তাই অক্ষর একই থাকে।',
      '+7 আর −19 একই কাজ করে (mod 26) — বড় লাফকে ছোট দিকে গুনলে সময় বাঁচে।',
      'মিশ্র গুচ্ছে প্রতিটি কলামে আলাদা ধরনের নিয়ম: একটায় বাড়ন্ত ফাঁক, একটায় সমান ফাঁক, একটায় অন্য কলামের বিপরীত।',
      'বিপরীত সম্পর্ক ধরতে কলাম জোড়ার position যোগ করো — সব জায়গায় 27 হলে নিশ্চিত।',
    ],
    exs: [
      { q: 'T, B, J, R, ?', steps: ['Position: 20, 2, 10, 18', '20 + 8 = 28 → 28 − 26 = 2 (B); তারপর +8', '18 + 8 = 26 = Z', 'উত্তর Z'] },
      { q: 'AZ, BY, DW, GT, ?', steps: ['১ম অক্ষর: A, B, D, G → ফাঁক 1, 2, 3 → পরের ফাঁক 4 → K', '২য় অক্ষর = ১ম-এর বিপরীত: K(11) → 16 = P', 'উত্তর KP'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['lgap', 'lrep2', 'lclust3', 'alnum3', 'lwrong'],
    points: [
      'EJOTY + বিপরীত জোড়া মুখস্থ থাকলে position লিখতে হয় না — মাথায় হিসাব।',
      'অপশন-চালিত: প্রথমে শুধু ১ম কলাম মিলিয়ে ২–৩টি অপশন বাদ দাও; বাকিটায় ২য় কলাম।',
      'ফাঁকা-পূরণে প্রথম ফাঁকা ও শেষ ফাঁকা আগে ঠিক করো — বেশিরভাগ অপশন তাতেই বাদ।',
      'পদ ওঠানামা করলে প্রথমেই বিকল্প স্থানে ভাগ; গুচ্ছ হলে প্রথমেই কলামে ভাগ।',
      'বড় লাফ (+19) = উল্টো দিকে ছোট লাফ (−7)।',
      'কেন কাজ করে: প্রতিটি কৌশল একই মূল ধারণা কাজে লাগায় — অক্ষর = সংখ্যা, আর জটিল ধারা = কয়েকটা সহজ ধারার মিশ্রণ।',
      'শেষ ধাপে সবসময় যাচাই: উত্তরটা বসিয়ে পুরো ধারা একবার পড়ো।',
    ],
    exs: [
      { q: 'CEG, FHJ, ILN, ? (৩০ সেকেন্ডে)', steps: ['শুধু ১ম অক্ষর: C, F, I → +3 → L', 'L দিয়ে শুরু হওয়া অপশনই রাখো', 'গুচ্ছের ভেতরে +2: L, N, P', 'উত্তর LNP'] },
      { q: 'M, ?, S, V, Y, B — ? ও পরের ধারা', steps: ['S → V → Y: +3', 'M + 3 = P (? = P)', 'Y + 3 = 28 − 26 = 2 = B — cyclic, মিলে গেল', 'উত্তর P'] },
    ],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Letter series = অক্ষরের ছদ্মবেশে সংখ্যা ধারা। প্রতিটি অক্ষরকে position-এ (A=1 … Z=26) বদলালেই নিয়ম দেখা যায়।',
    'EJOTY (5, 10, 15, 20, 25) মুখস্থ — যেকোনো অক্ষরের position ২ সেকেন্ডে।',
    'Reverse position = 27 − position; বিপরীত অক্ষরের position যোগফল 27 (A-Z, M-N)।',
    'একক অক্ষরের ধারায় পার্থক্য দেখো; পার্থক্য সমান না হলে পার্থক্যের পার্থক্য।',
    'পদ ওঠানামা করলে বিকল্প স্থানে দুটি আলাদা ধারা।',
    'অক্ষরগুচ্ছ (2–4 অক্ষর) হলে প্রতিটি অবস্থান আলাদা কলাম — প্রতিটি কলাম নিজের নিয়মে।',
    'Alpha-numeric পদে অক্ষর ও সংখ্যা আলাদা ধারা, অথবা সংখ্যা অক্ষরের position থেকে তৈরি।',
    'ফাঁকা-পূরণ ধারায় একটা unit বারবার ফেরে — unit পেলে প্রতিটি ফাঁকা নিশ্চিতভাবে ভরে।',
    'Z পেরোলে আবার A (cyclic): position − 26।',
    'ভুল পদ: একটা পদ ভুল হলে তার দুপাশের পার্থক্য দুটোই বিগড়ে যায়।',
  ],
  patterns: [
    P('সমান ফাঁক (+k / −k)', 'দেখলেই বুঝবে: পরপর অক্ষরের দূরত্ব সমান।', ['Position লেখো', 'পার্থক্য k', 'শেষ + k'], { q: 'D, I, N, S, ?', steps: ['4, 9, 14, 19 → +5', '24 = X'] }, ['lgap'], 'EJOTY থেকে গুনে নাও।'),
    P('বাড়ন্ত ফাঁক', 'দেখলেই বুঝবে: দূরত্ব 1, 2, 3… বা 2, 4, 6… বাড়ছে।', ['পার্থক্য লেখো', 'পার্থক্যের নিয়ম বের করো', 'পরের পার্থক্য যোগ'], { q: 'A, B, D, G, K, ?', steps: ['ফাঁক 1, 2, 3, 4', 'পরের ফাঁক 5 → 11 + 5 = 16 = P'] }, ['linc']),
    P('দ্বিগুণ / পালাক্রম ফাঁক', 'দেখলেই বুঝবে: ফাঁক 1, 2, 4, 8 বা +2, +3, +2, +3।', ['ফাঁকগুলো লেখো', 'দ্বিগুণ না পালাক্রম দেখো'], { q: 'C, E, H, J, M, ?', steps: ['ফাঁক 2, 3, 2, 3', 'পরের 2 → O'] }, ['linc']),
    P('বিকল্প স্থানে দুটি ধারা', 'দেখলেই বুঝবে: অক্ষর একবার সামনের দিকে, একবার পিছনের দিকে।', ['বিজোড় স্থান আলাদা', 'জোড় স্থান আলাদা', '? কোন স্থানে দেখো'], { q: 'B, Y, D, W, F, ?', steps: ['জোড় স্থান: Y, W → −2', '? = U'] }, ['lalt'], undefined, '? -এর স্থান বিজোড় না জোড় ভুল ধরলে উত্তর অন্য ধারা থেকে চলে আসে।'),
    P('বিপরীত অক্ষরের জোড়া', 'দেখলেই বুঝবে: AZ, BY, CX — জোড়ার যোগফল 27।', ['১ম অক্ষরের ধারা বের করো', '২য় = 27 − ১ম'], { q: 'CX, FU, IR, ?', steps: ['১ম: C, F, I → L', '২য়: 27 − 12 = 15 = O → LO'] }, ['lpair', 'loppinc'], 'AZ BY CX DW EV FU GT HS IR JQ KP LO MN — এক নিঃশ্বাসে মুখস্থ।'),
    P('জোড়ার ২য় অক্ষর নির্দিষ্ট দূরত্বে', 'দেখলেই বুঝবে: AC, EG, IK — জোড়ার ভেতরের ফাঁক একই।', ['১ম অক্ষরের ধারা', 'ভেতরের ফাঁক যোগ'], { q: 'AC, EG, IK, ?', steps: ['১ম: A, E, I → +4 → M', 'ভেতরে +2 → MO'] }, ['lpair']),
    P('গুচ্ছ একসাথে সরে', 'দেখলেই বুঝবে: BDF, CEG, DFH — গুচ্ছের চেহারা একই, শুধু সরে।', ['১ম অক্ষরের ধারা', 'ভেতরের ফাঁক মেনে গুচ্ছ'], { q: 'ACE, DFH, GIK, ?', steps: ['১ম: A, D, G → J', 'ভেতরে +2 → JLN'] }, ['lgroup']),
    P('প্রতিটি কলামের আলাদা নিয়ম', 'দেখলেই বুঝবে: গুচ্ছগুলো দেখতে এলোমেলো।', ['উল্লম্ব কলামে সাজাও', 'প্রতিটির ফাঁক বের করো', 'জোড়া দাও'], { q: 'BZM, DXO, FVQ, ?', steps: ['+2, −2, +2', 'H, T, S → HTS'] }, ['lgroupmix', 'lclust3']),
    P('মাঝের হারানো গুচ্ছ', 'দেখলেই বুঝবে: ? শেষে নয়, মাঝে।', ['কলাম পদ্ধতি', 'আগে-পরে দুদিক থেকে মিলিয়ে নাও'], { q: 'JAK, LCM, ?, PGQ', steps: ['১ম: J, L, ?, P → N', '২য়: A, C, ?, G → E; ৩য়: K, M, ?, Q → O', 'NEO'] }, ['lmiss']),
    P('বিশেষ position (বর্গ / মৌলিক / ত্রিভুজ)', 'দেখলেই বুঝবে: A, D, I, P বা B, C, E, G, K।', ['Position লেখো', 'বর্গ/মৌলিক/ত্রিভুজ চেনো'], { q: 'A, D, I, P, ?', steps: ['1, 4, 9, 16 = বর্গ', '25 = Y'] }, ['lspecial']),
    P('ফাঁকা-পূরণ (repeating unit)', 'দেখলেই বুঝবে: ছোট হাতের অক্ষরের সারি, মাঝে "_"।', ['ফাঁকা গোনো', 'Unit খোঁজো', 'Unit দিয়ে ভাগ করে ভরাও'], { q: 'ab_ab_a_cab', steps: ['ফাঁকা 3টি', 'Unit "abc": abc/abc/abc/ab', 'ফাঁকা: c, c, b → উত্তর ccb'] }, ['lrep', 'lrep2'], 'প্রথম ফাঁকার অক্ষরই অর্ধেক অপশন বাদ দেয়।', 'অপশনে উল্টো ক্রম (bac বনাম cab) দিয়ে ফাঁদ থাকে — বাম থেকে ডানে ক্রম বজায় রাখো।'),
    P('আয়না unit (abccba)', 'দেখলেই বুঝবে: সারিতে অক্ষর সামনে গিয়ে আবার উল্টো ফেরে।', ['আয়না অংশ ধরো', 'পুরো unit = x + উল্টো x'], { q: 'abc_ba_bccb_', steps: ['Unit "abccba"', 'abccba / abccba → ফাঁকা c, a, a', 'উত্তর caa'] }, ['lrep2']),
    P('Alpha-numeric: সংখ্যা আলাদা ধারা', 'দেখলেই বুঝবে: A1C, D4F, G9I।', ['অক্ষর অংশ', 'সংখ্যা অংশ (বর্গ/ঘন/×2)', 'জোড়া দাও'], { q: 'B3D, E9G, H27J, ?', steps: ['অক্ষর +3: K, M', 'সংখ্যা × 3: 81', 'K81M'] }, ['alnum']),
    P('Alpha-numeric: সংখ্যা অক্ষর থেকে', 'দেখলেই বুঝবে: সংখ্যা কোনো ধারা মানে না।', ['দুই অক্ষরের position যোগ/বিয়োগ করে দেখো', 'reverse position দেখো'], { q: 'A27Z, C27X, ?', steps: ['A(1)+Z(26)=27', 'পরের: E + V = 27 → E27V'] }, ['alnum3']),
    P('ভুল পদ', 'দেখলেই বুঝবে: "find the wrong term / does not fit"।', ['Position ও পার্থক্য লেখো', 'জোড়া গরমিল খোঁজো', 'মাঝের পদ ভুল'], { q: 'B, E, H, L, N', steps: ['2, 5, 8, 12, 14 → পার্থক্য 3, 3, 4, 2', 'L ভুল (হওয়া উচিত K)'] }, ['lwrong'], undefined, 'প্রথম গরমিলের পদটাকেই ভুল ভেবো না — দুপাশ মিলিয়ে দেখো।'),
    P('Cyclic (Z → A)', 'দেখলেই বুঝবে: বড় অক্ষরের পর হঠাৎ ছোট অক্ষর।', ['26 পেরোলে − 26', 'সমান লাফ যাচাই'], { q: 'P, W, D, K, ?', steps: ['+7 প্রতিবার (W 23 + 7 = 30 − 26 = 4 = D)', '11 + 7 = 18 = R'] }, ['lwrap']),
    P('পিছনের দিকের ধারা (Z থেকে)', 'দেখলেই বুঝবে: Z, X, U, Q — কমছে।', ['Reverse position ব্যবহার করো', 'তখন সাধারণ বাড়ন্ত ধারা'], { q: 'Z, X, U, Q, ?', steps: ['Reverse: 1, 3, 6, 10 → পরের 15', '27 − 15 = 12 = L'] }, ['linc', 'lspecial']),
  ],
  mistakes: [
    'Position গুনতে এক ঘর ভুল (off-by-one) — EJOTY থেকে গোনো, A থেকে নয়।',
    'বিপরীত অক্ষর ভুল: যোগফল 27, 26 নয়।',
    'বিকল্প ধারায় ? -এর স্থান (বিজোড়/জোড়) ভুল ধরা।',
    'গুচ্ছে সব অক্ষর একই নিয়মে চলে ধরে নেওয়া — প্রতিটি কলাম আলাদা যাচাই করো।',
    'ফাঁকা-পূরণে অক্ষরের ক্রম উল্টে ফেলা।',
    'Cyclic-এ Z-এর পর A ভুলে গিয়ে "অক্ষর নেই" ভাবা।',
    'Alpha-numeric-এ সংখ্যাকে আলাদা ধারা ভেবে অক্ষরের সাথে সম্পর্ক না দেখা।',
  ],
  revise: [
    'A=1, Z=26; EJOTY = 5, 10, 15, 20, 25।',
    'Reverse position = 27 − position।',
    'বিপরীত: AZ BY CX DW EV FU GT HS IR JQ KP LO MN।',
    'বর্গ: A D I P Y; মৌলিক: B C E G K M Q S W; ত্রিভুজ: A C F J O U।',
    'ওঠানামা → বিকল্প স্থান; গুচ্ছ → কলাম।',
    'ফাঁক অসমান → পার্থক্যের পার্থক্য।',
    'Cyclic: 26 পেরোলে − 26; +k = −(26 − k)।',
    'ফাঁকা-পূরণ: ফাঁকা গোনো → unit → "/" দিয়ে ভাগ।',
    'ভুল পদ: দুপাশের দুটো পার্থক্য একসাথে বিগড়ায়।',
    'শেষে সবসময় উত্তর বসিয়ে যাচাই।',
  ],
};

const calcs = [
  {
    id: 'lpos', name: 'অক্ষরের position, reverse ও বিপরীত', fields: [{ k: 's', l: 'অক্ষর বা শব্দ', d: 'REASON', text: true }],
    run: ({ s }) => {
      const w = String(s).toUpperCase().replace(/[^A-Z]/g, '');
      if (!w) return null;
      const steps = [...w].map((ch) => `${ch}: position ${pos(ch)}, reverse ${27 - pos(ch)}, বিপরীত অক্ষর ${opp(ch)}`);
      return { ans: `${w} → ${[...w].map(pos).join(', ')}`, steps: [...steps.slice(0, 12), `Position যোগফল = ${[...w].reduce((a, ch) => a + pos(ch), 0)}`] };
    },
  },
  {
    id: 'lser', name: 'অক্ষর ধারার পার্থক্য ও পরের পদ', fields: [{ k: 's', l: 'অক্ষরগুলো (কমা দিয়ে)', d: 'B, C, E, H, L', text: true }],
    run: ({ s }) => {
      const t = String(s).toUpperCase().split(/[^A-Z]+/).filter(Boolean).map((x) => pos(x[0]));
      if (t.length < 3) return null;
      const d1 = dif(t), d2 = dif(d1), steps = [`Position: ${t.join(', ')}`, `পার্থক্য: ${d1.map(sg).join(', ')}`];
      let nx = null;
      if (d1.every((x) => x === d1[0])) { nx = t[t.length - 1] + d1[0]; steps.push('পার্থক্য সমান'); }
      else if (d2.length && d2.every((x) => x === d2[0])) { nx = t[t.length - 1] + d1[d1.length - 1] + d2[0]; steps.push(`পার্থক্যের পার্থক্য সমান (${sg(d2[0])})`); }
      if (nx == null) return { ans: 'সরল নিয়ম মেলেনি — বিকল্প স্থান বা বিশেষ position দেখো', steps };
      steps.push(`পরের position = ${nx} → ${L(nx)}${nx > 26 || nx < 1 ? ' (cyclic)' : ''}`);
      return { ans: `পরের পদ ${L(nx)}`, steps };
    },
  },
];

export default { id: 'letterseries', icon: 'A→', en: 'Letter & Alphanumeric Series', bn: 'অক্ষর ও আলফা-নিউমেরিক ধারা', color: '#0e7490', types, lessons, notes, calcs };
