import { figq, cells, fixed, ri, pick, shuffle } from '../kit.js';
import { R, RT, Skip, EXF, rotC, mirXC, mirYC, desc, NB, R8, GRID9, ASYM, SMALL, SIDE } from './figseries.js';

// ---------- helpers ----------
const R8S = R8.map(([x, y]) => [50 + (x - 50) * 0.78, 50 + (y - 50) * 0.78]);
const TPL = [
  ['Select the odd figure out.', 'বেমানান (odd one out) চিত্রটি বেছে নাও।'],
  ['Three of the following four figures are alike in a certain way and one is different. Pick the one that is different.', 'নিচের চারটি চিত্রের তিনটি কোনো এক দিক থেকে একরকম, একটি আলাদা। আলাদা চিত্রটি বেছে নাও।'],
  ['Which answer figure does not belong to the group?', 'কোন চিত্রটি দলের সঙ্গে মেলে না?'],
];
const WHY = 'কেন কাজ করে: চারটির মধ্যে তিনটি একই নিয়ম মানে — নিয়মটা খুঁজে পেলে যে চিত্র তা ভাঙে সেটাই বেমানান';
function OQ({ reg, odd, steps, trick, d: dd }) {
  const rs = reg.map(R), o = R(odd);
  if (new Set([...rs, o]).size < 4) throw new Skip('dup');
  const [te, tb] = pick(TPL), d = dd || desc(reg[0]);
  return figq({ en: `${te} [one figure: ${d}]`, bn: `${tb} [একটি চিত্র: ${d}]`, problem: [], noProblem: true, right: o, wrong: rs, steps, trick });
}
const STR = ['square', 'triangle', 'pentagon', 'hexagon', 'diamond', 'star', 'plus', 'trapezium', 'rect'];
const CUR = ['circle', 'oval', 'heart', 'moon', 'ring'];
const nrm = (a) => ((a % 360) + 360) % 360;
const isSym = (els) => { const s = R(els); return [mirXC(els), mirYC(els), rotC(mirXC(els), 90), rotC(mirXC(els), -90)].some((m) => R(m) === s); };

// 1. rotation vs mirror
const g_oddrot = RT(() => {
  const k = pick(['flag', 'L', 'arrow', 'T', 'heart', 'semicircle', 'moon']);
  const base = k === 'flag' || k === 'L' ? [{ k, x: 50, y: 50, r: 28 }] : [{ k, x: 50, y: 50, r: 20 }, { k: pick(['circle', 'square', 'triangle']), ...((a) => ({ x: 50 + 34 * Math.sin(a), y: 50 - 34 * Math.cos(a) }))((Math.PI / 4) * pick([1, 2, 3])), r: 7, fill: true }];
  const rots = Array.from({ length: 8 }, (_, i) => R(rotC(base, 45 * i)));
  if (rots.includes(R(mirXC(base)))) throw new Skip('achiral');
  const st = pick([45, 90]), as = shuffle(Array.from({ length: 360 / st }, (_, i) => i * st)).slice(0, 4);
  return OQ({
    reg: as.slice(0, 3).map((a) => rotC(base, a)), odd: rotC(mirXC(base), as[3]),
    steps: [
      'চারটিই দেখতে একই আকারের, শুধু মুখ আলাদা দিকে — তাই প্রথমে ঘূর্ণন সন্দেহ করো',
      'তিনটি চিত্র একটাকে ঘুরিয়ে আরেকটা পাওয়া যায়; একটি চিত্র উল্টে-যাওয়া (mirror) রূপ',
      'কেন কাজ করে: ঘোরালে অংশগুলোর clockwise ক্রম একই থাকে, আয়নায় সেই ক্রম উল্টে যায় — তাই mirror রূপ কোনো ঘোরানো দিয়েই মেলে না',
      'যাচাই: প্রতিটি চিত্রে প্রধান অংশ থেকে clockwise ঘুরে পরের অংশটি কী — বেমানানটিতে এটা উল্টো',
      'উত্তর {ans}',
    ],
    trick: 'মনে মনে প্রতিটিকে একই দিকে মুখ করাও (যেমন উপরে) — যেটা তখন উল্টো দেখায় সেটাই বেমানান।',
  });
});

// 2. count of elements
const scatter = (n, pool = SMALL) => shuffle(GRID9).slice(0, n).map(([x, y]) => ({ k: pick(pool), x, y, r: 9, fill: false }));
const g_oddcount = RT(() => {
  const n = ri(3, 6), o = n + pick([1, -1]);
  const reg = [0, 1, 2].map(() => scatter(n));
  return OQ({
    reg, odd: scatter(o),
    steps: [
      'আকারগুলো এলোমেলো, অবস্থানও আলাদা — তাই আকার নয়, সংখ্যা দেখো',
      `তিনটি চিত্রে ${n}টি করে উপাদান`,
      `বেমানান চিত্রে ${o}টি উপাদান`,
      WHY,
      'উত্তর {ans}',
    ],
    trick: 'প্রতিটি চিত্রের উপাদান গুনে কোণে লিখে রাখো — যেটার সংখ্যা আলাদা সেটাই।',
  });
});

// 3. shading
const g_oddshade = RT(() => {
  const n = ri(3, 4), s = pick([1, 2]), o = pick([0, 1, 2, 3].filter((x) => x !== s && x <= n));
  const fig = (k) => { const e = scatter(n, ['circle', 'square', 'triangle', 'diamond', 'heart', 'pentagon']); shuffle(e.map((_, i) => i)).slice(0, k).forEach((i) => { e[i].fill = true; }); return e; };
  return OQ({
    reg: [fig(s), fig(s), fig(s)], odd: fig(o),
    steps: [
      `তিনটি চিত্রে ঠিক ${s}টি উপাদান ছায়া-করা`,
      `বেমানান চিত্রে ${o}টি ছায়া-করা`,
      'আকার বা অবস্থান নিয়মের অংশ নয় — সেগুলো ইচ্ছে করে এলোমেলো রাখা',
      WHY,
      'উত্তর {ans}',
    ],
    trick: 'শুধু কালো অংশ গোনো — আকারের দিকে তাকিয়ো না।',
  });
});

// 4. straight vs curved
const g_oddtype = RT(() => {
  const rev = Math.random() < 0.4, A = rev ? CUR : STR, B = rev ? STR : CUR;
  const fig = (pool, other) => { const ks = shuffle(pool).slice(0, 2); if (other) ks[ri(0, 1)] = pick(other); return [{ k: ks[0], x: 50, y: 52, r: 32 }, { k: ks[1], x: 50, y: 52, r: 11, fill: true }]; };
  return OQ({
    reg: [fig(A), fig(A), fig(A)], odd: fig(A, B),
    steps: [
      rev ? 'তিনটি চিত্র শুধু বাঁকা রেখায় তৈরি (বৃত্ত, উপবৃত্ত, হৃদয়, চাঁদ)' : 'তিনটি চিত্র শুধু সরলরেখায় তৈরি (বহুভুজ, তারা, যোগচিহ্ন)',
      rev ? 'বেমানান চিত্রে একটি সরলরেখার আকার আছে' : 'বেমানান চিত্রে একটি বাঁকা রেখার আকার আছে',
      WHY,
      'যাচাই: অন্য কোনো মিল (সংখ্যা, ছায়া) সব চিত্রে একই — তাই রেখার ধরনই পার্থক্য',
      'উত্তর {ans}',
    ],
    trick: 'প্রশ্ন করো: "কোথাও বাঁক আছে?" — সব চিত্রে একই উত্তর হলে অন্য নিয়ম খোঁজো।',
  });
});

// 5. total sides
const PAIRS = { 10: [[3, 7], [4, 6], [5, 5]], 11: [[3, 8], [4, 7], [5, 6]], 12: [[3, 9], [4, 8], [5, 7], [6, 6]] };
const two = ([a, b]) => { const [p, q] = shuffle([a, b]); return [{ k: 'ng', n: p, x: 28, y: 50, r: 19 }, { k: 'ng', n: q, x: 72, y: 50, r: 19 }]; };
const g_oddsides = RT(() => {
  const S = pick([10, 11, 12]), reg = shuffle(PAIRS[S]).slice(0, 3);
  const T = S + pick([1, -1]), op = pick(PAIRS[T] || PAIRS[11]);
  if (op[0] + op[1] === S) throw new Skip('same');
  return OQ({
    reg: reg.map(two), odd: two(op),
    steps: [
      'প্রতিটি চিত্রে দুটি বহুভুজ — বাহু গুনে যোগ করো',
      `তিনটিতে: ${reg.map(([a, b]) => `${a} + ${b} = ${S}`).join('; ')}`,
      `বেমানানটিতে: ${op[0]} + ${op[1]} = ${op[0] + op[1]}`,
      'কেন কাজ করে: আকারগুলো আলাদা হলেও "মোট বাহু" একই রাখা হয়েছে — তাই আলাদা আকার দেখে নয়, সংখ্যা দেখে বিচার',
      'উত্তর {ans}',
    ],
    trick: 'একটি করে চিত্রের মোট রেখা গোনো; তিনটির যোগফল সমান হবে।',
  });
});

// 6. symmetry
const symFig = (bad) => {
  const c = pick(['circle', 'square', 'triangle', 'pentagon', 'hexagon', 'diamond', 'heart', 'arrow', 'T']);
  const p = { k: pick(ASYM.concat(['circle', 'square', 'star'])), x: pick([24, 28]), y: pick([28, 50, 72]), r: 10, rot: 45 * ri(0, 7), fill: pick([false, true]) };
  const q = mirXC([p])[0];
  let els = [{ k: c, x: 50, y: 50, r: 17, rot: pick([0, 180]) }, p, q];
  if (bad) {
    const v = ri(0, 2);
    if (v === 0) els[2] = { ...q, y: q.y + (q.y > 50 ? -20 : 20) };
    else if (v === 1) els[2] = { ...q, fill: q.fill ? false : true };
    else els[0] = { ...els[0], k: pick(['flag', 'L']), rot: 0 };
  }
  return rotC(els, pick([0, 90]));
};
const g_oddsym = RT(() => {
  const reg = [symFig(), symFig(), symFig()], odd = symFig(true);
  if (!reg.every(isSym) || isSym(odd)) throw new Skip('sym');
  return OQ({
    reg, odd,
    steps: [
      'প্রতিটি চিত্রের মাঝ দিয়ে একটা রেখা (খাড়া বা আড়াআড়ি) কল্পনা করো',
      'তিনটি চিত্র সেই রেখা বরাবর ভাঁজ করলে দুই অর্ধেক হুবহু মিলে যায় — এরা প্রতিসম (symmetric)',
      'বেমানান চিত্রে কোনো রেখাতেই দুই অর্ধেক মেলে না (একটি অংশের জায়গা/ছায়া/আকার আলাদা)',
      'কেন কাজ করে: প্রতিসাম্য মানে আয়না-রেখার দুই দিকে প্রতিটি অংশের জোড়া থাকা — একটি জোড়াও না মিললে প্রতিসাম্য ভাঙে',
      'উত্তর {ans}',
    ],
    trick: 'জোড়ায় জোড়ায় অংশ মেলাও: বাঁয়ের প্রতিটির ঠিক উল্টো দিকে কি তার আয়না-জোড়া আছে?',
  });
});

// 7. number of angles (bends) in an open line figure
const cross = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
const zig = (k, mk = 'circle') => {
  for (let t = 0; t < 200; t++) {
    let p = [ri(20, 80), ri(20, 80)], h = ri(0, 359);
    const pts = [p];
    let ok = true;
    for (let i = 0; i < k; i++) {
      if (i) h += pick([1, -1]) * ri(55, 125);
      const L = ri(22, 32), q = [p[0] + L * Math.sin((h * Math.PI) / 180), p[1] - L * Math.cos((h * Math.PI) / 180)];
      if (q[0] < 12 || q[0] > 88 || q[1] < 12 || q[1] > 88) { ok = false; break; }
      pts.push(q); p = q;
    }
    if (!ok) continue;
    for (let i = 0; i < k && ok; i++) for (let j = i + 2; j < k; j++) if (cross(pts[i], pts[i + 1], pts[j], pts[j + 1])) ok = false;
    if (ok) return [...pts.slice(1).map((q, i) => ({ k: 'sg', a: pts[i], b: q, w: 4 })), { k: mk, x: pts[0][0], y: pts[0][1], r: 4.5, fill: true }];
  }
  throw new Skip('zig');
};
const g_oddangle = RT(() => {
  const k = ri(3, 5), o = k + pick([1, -1]), mk = pick(['circle', 'square', 'triangle', 'diamond']);
  const reg = [zig(k, mk), zig(k, mk), zig(k, mk)], s0 = reg[0][reg[0].length - 1];
  return OQ({
    d: `zigzag lines, each starting at a small ${mk}; one starts at ${['top-left', 'top', 'top-right', 'left', 'centre', 'right', 'bottom-left', 'bottom', 'bottom-right'][Math.min(2, Math.floor(s0.x / 34)) + 3 * Math.min(2, Math.floor(s0.y / 34))]}`,
    reg, odd: zig(o, mk),
    steps: [
      'প্রতিটি চিত্র একটা ভাঙা রেখা — কোণ (বাঁক) গোনো',
      `তিনটিতে ${k - 1}টি করে কোণ (${k}টি সরল অংশ)`,
      `বেমানানটিতে ${o - 1}টি কোণ (${o}টি সরল অংশ)`,
      'কেন কাজ করে: খোলা ভাঙা রেখায় কোণের সংখ্যা = সরল অংশ − 1; দিক বা দৈর্ঘ্য ইচ্ছে করে এলোমেলো',
      'উত্তর {ans}',
    ],
    trick: 'এক প্রান্ত থেকে আঙুল চালিয়ে বাঁক গোনো।',
  });
});

// 8. position: inside vs outside
const g_oddpos = RT(() => {
  const rev = Math.random() < 0.4;
  const fig = (inside) => {
    const big = pick(['circle', 'square', 'triangle', 'pentagon', 'hexagon', 'diamond']), sm = pick(['star', 'heart', 'plus', 'circle', 'square']), c = pick([[42, 42], [58, 58], [42, 58], [58, 42], [50, 50]]);
    const out = R8.filter(([x, y]) => Math.hypot(x - c[0], y - c[1]) > 40);
    const p = inside ? [c[0], c[1] + (big === 'triangle' ? 5 : 0)] : pick(out);
    return [{ k: big, x: c[0], y: c[1], r: 24 }, { k: sm, x: p[0], y: p[1], r: 7, fill: true }];
  };
  return OQ({
    reg: [fig(!rev), fig(!rev), fig(!rev)], odd: fig(rev),
    steps: [
      `তিনটি চিত্রে ছোট উপাদানটি বড় আকারের ${rev ? 'বাইরে' : 'ভেতরে'}`,
      `বেমানান চিত্রে সেটি ${rev ? 'ভেতরে' : 'বাইরে'}`,
      'আকারগুলো আলাদা আলাদা — তাই আকার নয়, "অবস্থানের সম্পর্ক" নিয়ম',
      WHY,
      'উত্তর {ans}',
    ],
    trick: 'প্রতিটি চিত্রে ছোট ও বড়র সম্পর্ক এক শব্দে বলো: ভেতরে / বাইরে / ছুঁয়ে।',
  });
});

// 9. inner polygon has one side more than outer
const NI = (n, m) => [{ k: 'ng', n, x: 50, y: 52, r: 38 }, { k: 'ng', n: m, x: 50, y: 52, r: 15, fill: pick(['light', true, false]) }];
const g_oddin = RT(() => {
  const d = pick([1, -1]), ns = shuffle([3, 4, 5, 6, 7].filter((n) => n + d >= 3)).slice(0, 4);
  if (ns.length < 4) throw new Skip('n');
  const o = ns[3] + pick([-d, 2 * d, 0]);
  if (o < 3 || o === ns[3] + d) throw new Skip('o');
  return OQ({
    reg: ns.slice(0, 3).map((n) => NI(n, n + d)), odd: NI(ns[3], o),
    steps: [
      'বাইরের ও ভেতরের বহুভুজের বাহু আলাদা করে গোনো',
      `তিনটিতে: ভেতরের বাহু = বাইরের বাহু ${d > 0 ? '+' : '−'} 1 (${ns.slice(0, 3).map((n) => `${n} → ${n + d}`).join(', ')})`,
      `বেমানানটিতে: ${ns[3]} → ${o}`,
      'কেন কাজ করে: আকার প্রতি চিত্রে বদলায়, কিন্তু বাইরে-ভেতরের সম্পর্ক একই — বেমানানটি সম্পর্ক ভাঙে',
      'উত্তর {ans}',
    ],
    trick: 'চিত্রের ভেতরে দুটি অংশ থাকলে তাদের মধ্যে সম্পর্ক (বাহু, সংখ্যা) খোঁজো।',
  });
});

// 10. inner dots = sides of outer
const ND = (n, c, dk = 'dot') => [{ k: 'ng', n, x: 50, y: 53, r: 38 }, ...Array.from({ length: c }, (_, i) => { const a = (2 * Math.PI * i) / c - Math.PI / 2, rr = c === 1 ? 0 : 11; return { k: dk, x: 50 + rr * Math.cos(a), y: 54 + rr * Math.sin(a), r: dk === 'dot' ? 3.5 : 4, fill: true }; })];
const g_oddcount2 = RT(() => {
  const ns = shuffle([3, 4, 5, 6, 7]).slice(0, 4), o = ns[3] + pick([1, -1]), dk = pick(['dot', 'circle', 'square', 'triangle', 'diamond']);
  return OQ({
    reg: ns.slice(0, 3).map((n) => ND(n, n, dk)), odd: ND(ns[3], o, dk),
    steps: [
      'প্রতিটি চিত্রে বাইরের বহুভুজের বাহু আর ভেতরের বিন্দু গোনো',
      `তিনটিতে বিন্দুর সংখ্যা = বাহুর সংখ্যা (${ns.slice(0, 3).map((n) => `${n} বাহু, ${n} বিন্দু`).join('; ')})`,
      `বেমানানটিতে ${ns[3]} বাহু কিন্তু ${o}টি বিন্দু`,
      'কেন কাজ করে: সংখ্যাগুলো আলাদা হলেও সম্পর্ক (সমান) একই — সম্পর্ক না মেলাটাই বেমানানের চিহ্ন',
      'উত্তর {ans}',
    ],
    trick: 'দুটি গোনা সংখ্যা পাশে লেখো (বাহু, বিন্দু) — সমান/ +1 / দ্বিগুণ ধরনের সম্পর্ক খোঁজো।',
  });
});

// 11. composite: arrow and marks — rotation vs mirror
const g_oddrot2 = RT(() => {
  const big = pick(['circle', 'square', 'hexagon']), f = pick(['circle', 'square', 'triangle', 'heart']), h = pick(['star', 'diamond', 'plus', 'circle'].filter((x) => x !== f));
  const p = 2 * ri(0, 3);
  const base = [{ k: big, x: 50, y: 50, r: 16 }, { k: 'hand', x: 50, y: 50, len: 20, tip: 'arrow', rot: 0 }, { k: f, x: R8S[p][0], y: R8S[p][1], r: 8, fill: true }, { k: h, x: R8S[(p + 2) % 8][0], y: R8S[(p + 2) % 8][1], r: 8 }];
  base[1].rot = [315, 0, 45, 90, 135, 180, 225, 270][p];
  if ([0, 90, 180, 270].map((a) => R(rotC(base, a))).includes(R(mirXC(base)))) throw new Skip('achiral');
  const as = shuffle([0, 90, 180, 270]);
  return OQ({
    reg: as.slice(0, 3).map((a) => rotC(base, a)), odd: rotC(mirXC(base), as[3]),
    steps: [
      `প্রতিটি চিত্রে তীর ছায়া-করা ${NB[f]}-এর দিকে নির্দেশ করে`,
      `তিনটি চিত্রে তীরের দিক থেকে clockwise পরের কোণে ${NB[h]}`,
      `বেমানানটিতে ${NB[h]} anticlockwise পাশে — অর্থাৎ এটি অন্যগুলোর mirror রূপ`,
      'কেন কাজ করে: ঘোরালে "clockwise পরের কোণ" সম্পর্ক বদলায় না; আয়নায় তা উল্টে যায়',
      'উত্তর {ans}',
    ],
    trick: 'একটা স্থির অংশ (তীর) থেকে clockwise গুনে অন্য অংশগুলোর ক্রম লেখো — যার ক্রম উল্টো সেটাই।',
  });
});

// 12–13. grouping 9 figures into 3 groups
const L4 = ['(a)', '(b)', '(c)', '(d)'];
const fmtP = (gs) => gs.map((g) => [...g].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]).map((g) => g.join(', ')).join('; ');
function groupQ({ figs, names, rule, why, trick, en, bn }) {
  // figs: [[els×3] × 3 groups]
  const slots = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const gs = [slots.slice(0, 3), slots.slice(3, 6), slots.slice(6, 9)];
  const at = {};
  gs.forEach((g, gi) => g.forEach((n, j) => { at[n] = figs[gi][j]; }));
  if (new Set(Object.values(at).map(R)).size < 9) throw new Skip('dupfig');
  const right = fmtP(gs);
  const wr = new Set();
  for (let t = 0; t < 40 && wr.size < 3; t++) {
    const c = gs.map((g) => [...g]), [a, b] = shuffle([0, 1, 2]).slice(0, 2), i = ri(0, 2), j = ri(0, 2);
    [c[a][i], c[b][j]] = [c[b][j], c[a][i]];
    if (Math.random() < 0.4) { const [x, y] = [b, 3 - a - b]; const i2 = ri(0, 2), j2 = ri(0, 2); [c[x][i2], c[y][j2]] = [c[y][j2], c[x][i2]]; }
    const s = fmtP(c);
    if (s !== right) wr.add(s);
  }
  const opts = shuffle([right, ...[...wr].slice(0, 3)]);
  const k = opts.indexOf(right);
  const fig = cells([0, 1, 2].map((r) => [0, 1, 2].map((c) => ({ body: R(at[r * 3 + c + 1]), cap: String(r * 3 + c + 1) }))), 'Nine figures numbered 1 to 9');
  return fixed({
    en: `${en} [Fig. 1: ${desc(at[1])}]`, bn: `${bn} [চিত্র 1: ${desc(at[1])}]`, fig,
    opts: opts.map((o, i) => `${L4[i]} ${o}`), ans: `${L4[k]} ${right}`,
    steps: [rule, ...gs.map((g, gi) => `${names[gi]}: ${[...g].sort((a, b) => a - b).join(', ')}`), why, `উত্তর ${L4[k]} ${right}`],
    trick,
  });
}
const FAM = { triangle: 'ত্রিভুজ', square: 'বর্গ', circle: 'বৃত্ত', pentagon: 'পঞ্চভুজ', hexagon: 'ষড়ভুজ', diamond: 'রম্বস' };
const g_group = RT(() => {
  const fams = shuffle(Object.keys(FAM)).slice(0, 3), inner = ['dot', 'plus', 'star', 'cross', 'line', 'heart'];
  const figs = fams.map((f) => [0, 1, 2].map(() => {
    const c = pick([[50, 52], [45, 50], [55, 52]]), ik = pick(inner), n = ri(1, 2);
    return [{ k: f, x: c[0], y: c[1], r: pick([26, 32, 36]), fill: pick([false, 'light']) }, ...Array.from({ length: n }, (_, j) => ({ k: ik, x: c[0] + (n === 2 ? (j ? 8 : -8) : 0), y: c[1] + 2, r: 6, fill: true }))];
  }));
  return groupQ({
    figs, names: fams.map((f) => `বাইরের আকার ${FAM[f]}`),
    rule: 'ভেতরের চিহ্ন, ছায়া, মাপ — এগুলো এলোমেলো; সব চিত্রে যা আলাদা দলে মেলে তা হলো বাইরের আকার',
    why: 'কেন কাজ করে: দলে ভাগ করার নিয়ম এমন হতে হবে যাতে ঠিক তিনটি করে চিত্র এক দলে পড়ে — বাইরের আকার ঠিক তাই দেয়',
    trick: 'বিকল্প থেকে শুরু করো: প্রথম দলের তিনটি চিত্র দেখো, মিল না থাকলে বিকল্প বাদ।',
    en: 'Group the nine figures into three classes on the basis of their identical properties. Which option gives the right grouping?',
    bn: 'নয়টি চিত্রকে মিল অনুযায়ী তিনটি দলে ভাগ করো। কোন বিকল্পে সঠিক দল দেওয়া আছে?',
  });
});
const KS9 = ['circle', 'star', 'triangle', 'square', 'heart', 'diamond', 'plus', 'moon', 'pentagon', 'hexagon', 'cross'];
const g_group2 = RT(() => {
  const v = pick(['count', 'shade']);
  const ks = shuffle(KS9).slice(0, 9);
  if (v === 'count') {
    const cs = shuffle(pick([[1, 2, 3], [2, 3, 4], [1, 3, 5]]));
    const figs = cs.map((c, gi) => [0, 1, 2].map((j) => shuffle(GRID9).slice(0, c).map(([x, y]) => ({ k: ks[gi * 3 + j], x, y, r: 9 }))));
    return groupQ({
      figs, names: cs.map((c) => `${c}টি উপাদান`),
      rule: 'প্রতিটি চিত্রে আকার আলাদা (নয়টি আলাদা আকার) — তাই আকার দিয়ে দল হয় না; উপাদান গোনো',
      why: 'কেন কাজ করে: আকার সব আলাদা হওয়ায় একমাত্র মিল সংখ্যায় — সংখ্যা অনুযায়ী ঠিক 3 + 3 + 3 ভাগ হয়',
      trick: 'প্রতিটি চিত্রের নম্বরের পাশে উপাদান-সংখ্যা লেখো, তারপর একই সংখ্যার নম্বরগুলো জোড়ো।',
      en: 'Divide the nine figures into three groups of three that share a common feature. Which grouping is correct?',
      bn: 'নয়টি চিত্রকে এক বৈশিষ্ট্যের ভিত্তিতে তিনটি তিন-চিত্রের দলে ভাগ করো। কোন ভাগটি সঠিক?',
    });
  }
  const st = shuffle(['full', 'half', 'none']);
  const fig = (k, s) => (s === 'half' ? [{ k, x: 50, y: 52, r: 30 }, { k: 'semicircle', x: 50, y: 54, r: 10, fill: true, rot: pick([0, 90, 180, 270]) }] : [{ k, x: 50, y: 52, r: 30, fill: s === 'full' ? 'light' : false }]);
  const figs = st.map((s, gi) => [0, 1, 2].map((j) => fig(ks[gi * 3 + j], s)));
  const nm = { full: 'পুরো আকার হালকা ছায়া', half: 'ভেতরে কালো অর্ধবৃত্ত', none: 'ফাঁকা আকার' };
  return groupQ({
    figs, names: st.map((s) => nm[s]),
    rule: 'নয়টি আকার আলাদা — দলের ভিত্তি ছায়ার ধরন',
    why: 'কেন কাজ করে: আকার দিয়ে 3-3-3 ভাগ সম্ভব নয়; ছায়ার তিন ধরন ঠিক তিনটি করে চিত্রে আছে',
    trick: 'যে বৈশিষ্ট্যের ঠিক তিনটি মান আছে আর প্রতিটি মান তিনবার — সেটাই দলের ভিত্তি।',
    en: 'Group the given figures into three classes using each figure only once. Which option is correct?',
    bn: 'প্রতিটি চিত্র একবার ব্যবহার করে তিনটি দলে ভাগ করো। কোন বিকল্পটি সঠিক?',
  });
});

export const types = [
  { id: 'oddrot', lvl: 1, bn: 'ঘোরানো বনাম উল্টানো (mirror) চিত্র', gen: g_oddrot },
  { id: 'oddcount', lvl: 1, bn: 'উপাদানের সংখ্যা', gen: g_oddcount },
  { id: 'oddshade', lvl: 1, bn: 'ছায়া-করা অংশের সংখ্যা', gen: g_oddshade },
  { id: 'oddtype', lvl: 1, bn: 'সরল বনাম বাঁকা রেখা', gen: g_oddtype },
  { id: 'oddsides', lvl: 2, bn: 'মোট বাহুর সংখ্যা', gen: g_oddsides },
  { id: 'oddsym', lvl: 2, bn: 'প্রতিসাম্য (symmetry)', gen: g_oddsym },
  { id: 'oddangle', lvl: 2, bn: 'কোণ / বাঁকের সংখ্যা', gen: g_oddangle },
  { id: 'oddpos', lvl: 2, bn: 'অবস্থান: ভেতরে বনাম বাইরে', gen: g_oddpos },
  { id: 'group', lvl: 2, bn: 'একরকম চিত্রের দল (আকার অনুযায়ী)', gen: g_group },
  { id: 'oddrot2', lvl: 3, bn: 'যৌগিক চিত্রে উপাদানের ক্রম (clockwise)', gen: g_oddrot2 },
  { id: 'oddin', lvl: 3, bn: 'ভেতর-বাইরের বাহুর সম্পর্ক', gen: g_oddin },
  { id: 'oddcount2', lvl: 3, bn: 'বাহু = ভেতরের বিন্দু', gen: g_oddcount2 },
  { id: 'group2', lvl: 3, bn: 'দল: সংখ্যা / ছায়া অনুযায়ী', gen: g_group2 },
];

const demo = (() => {
  const base = [{ k: 'flag', x: 50, y: 50, r: 28 }];
  return cells([[{ body: R(base), cap: 'মূল' }, { body: R(rotC(base, 90)), cap: '90° ঘোরা' }, { body: R(rotC(base, 180)), cap: '180° ঘোরা' }, { body: R(mirXC(base)), cap: 'উল্টানো' }]], 'A flag, its rotations and its mirror image');
})();

export const lessons = [
  {
    t: 'শ্রেণিবিভাগ কী? (একদম শুরু থেকে)', lvl: 1, drill: ['oddcount', 'oddshade', 'oddtype'],
    points: [
      'প্রশ্নের রূপ: চারটি (কখনো পাঁচটি) চিত্র — তিনটি কোনো এক দিক থেকে একরকম, একটি আলাদা। আলাদা (odd one out) চিত্রটি বাছতে হবে।',
      'মূল ধারণা: "একরকম" মানে হুবহু এক নয় — একটা সাধারণ নিয়ম (সংখ্যা, ছায়া, রেখার ধরন, প্রতিসাম্য …) মেনে চলে।',
      'কেন কাজ করে: পরীক্ষক তিনটি চিত্র একই নিয়মে বানান আর বাকি সব বৈশিষ্ট্য এলোমেলো রাখেন — তাই যে বৈশিষ্ট্য তিনটিতে স্থির, সেটাই নিয়ম।',
      'চেকলিস্ট (সহজ থেকে কঠিন): আকারের ধরন → সংখ্যা → ছায়া → রেখা সরল/বাঁকা → প্রতিসাম্য → ঘোরানো/উল্টানো → অংশগুলোর সম্পর্ক।',
      'ছোট উদাহরণ: তিনটি চিত্রে 4টি করে উপাদান, একটিতে 5টি ⇒ 5টি-ওয়ালা চিত্র বেমানান।',
    ],
    exs: [EXF(g_oddcount, 401), EXF(g_oddtype, 402)],
  },
  {
    t: 'ঘোরানো বনাম উল্টানো (mirror)', lvl: 1, drill: ['oddrot', 'oddrot2'], fig: demo,
    points: [
      'চারটি চিত্র একই আকারের মনে হলে: তিনটি একই চিত্রের ঘোরানো রূপ, একটি উল্টানো (mirror) রূপ।',
      'কৌশল: প্রতিটি চিত্রকে মনে মনে একই দিকে মুখ করাও (যেমন পতাকার দণ্ড খাড়া)। বেমানানটির কাপড় উল্টো দিকে থাকবে।',
      'কেন কাজ করে: ঘোরালে অংশগুলোর clockwise ক্রম একই থাকে; আয়নায় সেই ক্রম উল্টে যায় — তাই mirror রূপ কোনো কোণে ঘুরিয়েই মেলে না।',
      'যৌগিক চিত্রে: একটা স্থির অংশ থেকে clockwise গুনে বাকিগুলোর ক্রম লেখো।',
    ],
    exs: [EXF(g_oddrot, 411), EXF(g_oddrot2, 412)],
  },
  {
    t: 'গোনার নিয়ম: সংখ্যা, বাহু, কোণ', lvl: 2, drill: ['oddcount', 'oddsides', 'oddangle'],
    points: [
      'উপাদান গোনো; মিল না পেলে মোট বাহু/রেখা গোনো; তারপর কোণ (বাঁক) গোনো।',
      'খোলা ভাঙা রেখায়: কোণ = সরল অংশ − 1। বন্ধ বহুভুজে: কোণ = বাহু।',
      'কেন কাজ করে: আকার আলাদা হলেও সংখ্যা সমান রাখা যায় — পরীক্ষক এই লুকোনো মিলটাই পরীক্ষা করেন।',
      'গোনার ভুল এড়াতে: একটা প্রান্ত/কোণ থেকে শুরু করে এক দিকে গোনো।',
    ],
    exs: [EXF(g_oddsides, 421), EXF(g_oddangle, 422)],
  },
  {
    t: 'ছায়া, রেখার ধরন ও অবস্থান', lvl: 2, drill: ['oddshade', 'oddtype', 'oddpos'],
    points: [
      'ছায়া: কয়টি অংশ ছায়া-করা? পুরো, অর্ধেক না ফাঁকা?',
      'রেখার ধরন: সব সরলরেখা বনাম কোথাও বাঁকা রেখা।',
      'অবস্থান: ছোট উপাদান বড়টির ভেতরে, বাইরে, না ছুঁয়ে আছে?',
      'কেন কাজ করে: এগুলো "হ্যাঁ/না" বৈশিষ্ট্য — চার চিত্রে একবার প্রশ্ন করলেই আলাদাটা বেরিয়ে আসে।',
    ],
    exs: [EXF(g_oddshade, 431), EXF(g_oddpos, 432)],
  },
  {
    t: 'প্রতিসাম্য (Symmetry)', lvl: 2, drill: ['oddsym'],
    points: [
      'প্রতিসম চিত্র: কোনো রেখা (খাড়া, আড়াআড়ি বা কোণাকুণি) বরাবর ভাঁজ করলে দুই অর্ধেক হুবহু মেলে।',
      'পরীক্ষা: রেখার এক দিকের প্রতিটি অংশের ঠিক উল্টো দিকে একই দূরত্বে তার আয়না-জোড়া আছে কি?',
      'কেন কাজ করে: প্রতিসাম্য রেখা আসলে একটা আয়না — আয়নার দুই দিকে সবকিছু জোড়ায় থাকতে হবে, একটি ব্যতিক্রমই যথেষ্ট।',
      'সাবধান: ছায়া/আকার এক হলেও অবস্থান একটু সরে গেলে প্রতিসাম্য ভাঙে।',
    ],
    exs: [EXF(g_oddsym, 441)],
  },
  {
    t: 'চিত্রের ভেতরের সম্পর্ক', lvl: 3, drill: ['oddin', 'oddcount2'],
    points: [
      'একটি চিত্রে দুটি অংশ থাকলে তাদের মধ্যে সংখ্যার সম্পর্ক খোঁজো: ভেতরের বাহু = বাইরের + 1, বিন্দু = বাহু, ইত্যাদি।',
      'কেন কাজ করে: প্রতিটি চিত্রের আকার আলাদা হওয়ায় সরাসরি মিল নেই — মিল লুকিয়ে আছে দুই অংশের সম্পর্কে।',
      'দুটি গোনা সংখ্যা পাশাপাশি লেখো: (3, 4), (5, 6), (4, 5), (6, 6) ⇒ শেষটি বেমানান।',
    ],
    exs: [EXF(g_oddin, 451), EXF(g_oddcount2, 452)],
  },
  {
    t: 'একরকম চিত্রের দল (Grouping)', lvl: 2, drill: ['group', 'group2'],
    points: [
      'নয়টি চিত্র (1–9) দেওয়া থাকে; তিনটি করে তিনটি দলে ভাগ করতে হয়। বিকল্পে দলগুলোর নম্বর থাকে।',
      'যে বৈশিষ্ট্যের ঠিক তিনটি মান আছে এবং প্রতিটি মান ঠিক তিনটি চিত্রে — সেটাই দলের ভিত্তি (বাইরের আকার, সংখ্যা, ছায়ার ধরন …)।',
      'কেন কাজ করে: দল 3-3-3 হতেই হবে, তাই যে বৈশিষ্ট্য এই ভাগ দেয় না তা নিয়ম হতে পারে না।',
      'দ্রুত পদ্ধতি: বিকল্পের প্রথম দল (যেমন 1, 4, 7) পরীক্ষা করো — মিল না থাকলে পুরো বিকল্প বাদ।',
    ],
    exs: [EXF(g_group, 461), EXF(g_group2, 462)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['oddrot', 'oddsym', 'oddin', 'group2'],
    points: [
      'প্রথম 5 সেকেন্ড: চোখে পড়া পার্থক্য (ছায়া, সরল/বাঁকা, ভেতরে/বাইরে) — প্রায়ই এখানেই উত্তর।',
      'না পেলে গোনো: উপাদান → বাহু → কোণ → ভেতর-বাইরের সম্পর্ক।',
      'সব চিত্র একই আকারের হলে: ঘোরানো বনাম উল্টানো — clockwise ক্রম মেলাও।',
      'কেন কাজ করে: তিনটি চিত্র একই নিয়মে বাঁধা, তাই একটা বৈশিষ্ট্য তিনটিতে স্থির থাকবেই; চেকলিস্ট ধরে খুঁজলে সেটা দ্রুত বেরোয়।',
      'উত্তর যাচাই: বেছে নেওয়া চিত্র বাদ দিলে বাকি তিনটি কি সত্যিই একটি নিয়মে বাঁধা?',
    ],
    exs: [EXF(g_oddrot2, 471), EXF(g_group, 472)],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, types, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
export const notes = {
  concept: [
    'শ্রেণিবিভাগ = তিনটি চিত্রের সাধারণ নিয়ম খোঁজা; যে চিত্র নিয়ম ভাঙে সেটি বেমানান।',
    'নিয়ম কখনো আকারের নাম নয় — সংখ্যা, ছায়া, রেখার ধরন, প্রতিসাম্য, অবস্থান, ক্রম।',
    'যে বৈশিষ্ট্য চারটিতেই এলোমেলো, সেটা নিয়ম নয়; যা তিনটিতে স্থির, সেটা নিয়ম।',
    'একই আকার চারবার ⇒ ঘোরানো বনাম mirror।',
    'দুই অংশের চিত্র ⇒ অংশ দুটির সম্পর্ক।',
    'Grouping: ঠিক 3-3-3 ভাগ দেয় এমন বৈশিষ্ট্য খোঁজো।',
    'উত্তর পেয়ে বাকি তিনটির নিয়ম আবার মিলিয়ে নাও।',
  ],
  patterns: [
    P('ঘোরানো বনাম উল্টানো', 'দেখলেই বুঝবে: চারটিই একই আকার, শুধু দিক আলাদা।', ['একটা স্থির অংশ ধরো', 'clockwise ক্রম লেখো', 'উল্টো ক্রমটি বেমানান'], EXF(g_oddrot, 501), ['oddrot'], 'মনে মনে সবগুলোকে একই দিকে মুখ করাও', '180° ঘোরানোকে mirror ভাবা'),
    P('যৌগিক চিত্রে ক্রম', 'দেখলেই বুঝবে: তীর/রেখা আর কয়েকটি ছোট চিহ্ন, চারটিতে একই উপাদান।', ['তীর থেকে clockwise পরের চিহ্ন দেখো', 'যেটায় anticlockwise সেটাই বেমানান'], EXF(g_oddrot2, 502), ['oddrot2']),
    P('উপাদানের সংখ্যা', 'দেখলেই বুঝবে: আকার এলোমেলো, সংখ্যা কাছাকাছি।', ['প্রতিটি গোনো'], EXF(g_oddcount, 503), ['oddcount']),
    P('ছায়া-করা অংশ', 'দেখলেই বুঝবে: কিছু অংশ কালো।', ['শুধু কালো অংশ গোনো'], EXF(g_oddshade, 504), ['oddshade']),
    P('সরল বনাম বাঁকা', 'দেখলেই বুঝবে: বহুভুজ আর বৃত্ত মেশানো।', ['প্রতিটিতে বাঁক আছে কিনা দেখো'], EXF(g_oddtype, 505), ['oddtype']),
    P('মোট বাহু', 'দেখলেই বুঝবে: প্রতিটিতে দুটি-তিনটি বহুভুজ, আকার আলাদা।', ['প্রতিটির বাহু যোগ করো'], EXF(g_oddsides, 506), ['oddsides'], 'ত্রিভুজ 3, বর্গ 4, পঞ্চভুজ 5, ষড়ভুজ 6'),
    P('কোণ / বাঁক', 'দেখলেই বুঝবে: ভাঙা রেখা বা খোলা আকার।', ['বাঁক গোনো (= অংশ − 1)'], EXF(g_oddangle, 507), ['oddangle']),
    P('প্রতিসাম্য', 'দেখলেই বুঝবে: বেশিরভাগ চিত্র দুই পাশে সমান।', ['আয়না-রেখা কল্পনা করো', 'প্রতিটি অংশের জোড়া খোঁজো'], EXF(g_oddsym, 508), ['oddsym'], undefined, 'কোণাকুণি প্রতিসাম্য বাদ দিয়ে ফেলা'),
    P('ভেতরে বনাম বাইরে', 'দেখলেই বুঝবে: বড় ও ছোট আকার, ছোটটার অবস্থান আলাদা।', ['প্রতিটিতে "ভেতরে/বাইরে" লেখো'], EXF(g_oddpos, 509), ['oddpos']),
    P('ভেতর-বাইরের বাহুর সম্পর্ক', 'দেখলেই বুঝবে: বহুভুজের ভেতরে বহুভুজ।', ['(বাইরের, ভেতরের) বাহু জোড়া লেখো', 'সম্পর্ক খোঁজো (+1 / −1 / সমান)'], EXF(g_oddin, 510), ['oddin']),
    P('বাহু = ভেতরের উপাদান', 'দেখলেই বুঝবে: বহুভুজের ভেতরে কয়েকটি বিন্দু/রেখা।', ['বাহু ও বিন্দু গোনো', 'সমান কিনা দেখো'], EXF(g_oddcount2, 511), ['oddcount2']),
    P('দল: বাইরের আকার', 'দেখলেই বুঝবে: নয়টি চিত্রে তিন রকম বাইরের আকার।', ['আকার অনুযায়ী নম্বর লেখো', 'বিকল্প মেলাও'], EXF(g_group, 512), ['group']),
    P('দল: সংখ্যা', 'দেখলেই বুঝবে: নয়টি আকার আলাদা, সংখ্যা 1–3 বা 2–4।', ['প্রতিটির উপাদান গোনো', 'একই সংখ্যার নম্বর জোড়ো'], EXF(g_group2, 513), ['group2']),
    P('দল: ছায়ার ধরন', 'দেখলেই বুঝবে: কিছু পুরো ছায়া, কিছু অর্ধেক, কিছু ফাঁকা।', ['ছায়ার ধরন অনুযায়ী ভাগ'], EXF(g_group2, 514), ['group2']),
    P('বেমানান: একটি বৈশিষ্ট্যে দুই রকম ব্যতিক্রম', 'দেখলেই বুঝবে: দুটি চিত্র আলাদা মনে হচ্ছে।', ['দুটি সম্ভাব্য নিয়ম লেখো', 'যে নিয়মে ঠিক একটি চিত্র বাদ পড়ে সেটাই আসল'], EXF(g_oddshade, 515), ['oddshade', 'oddcount'], undefined, 'যে নিয়মে দুটি চিত্র বাদ পড়ে, সেটা নিয়ম নয়'),
  ],
  mistakes: [
    'আকারের নাম দেখে দল ধরা, অথচ নিয়ম সংখ্যা/ছায়ায়।',
    '180° ঘোরানো চিত্রকে mirror ভেবে বেমানান বলা।',
    'কোণ গোনার সময় প্রান্তবিন্দুকে কোণ ধরা।',
    'প্রতিসাম্যে শুধু খাড়া রেখা পরীক্ষা করা, আড়াআড়ি/কোণাকুণি ভুলে যাওয়া।',
    'Grouping-এ বিকল্প না দেখে নিজে থেকে ভাগ করতে গিয়ে সময় নষ্ট।',
    'একটা নিয়ম পেয়েই থেমে যাওয়া — সেই নিয়মে কি ঠিক একটি চিত্রই বাদ পড়ে?',
  ],
  revise: [
    'Odd one out: 3 follow one rule, 1 breaks it',
    'Checklist: type → count → shading → straight/curved → symmetry → rotation/mirror → inner relation',
    'Rotation keeps clockwise order; mirror reverses it',
    'Open line: angles = segments − 1',
    'Triangle 3, square 4, pentagon 5, hexagon 6, heptagon 7, octagon 8',
    'Symmetry axes: vertical, horizontal, two diagonals',
    'Grouping: a property with 3 values × 3 figures each',
    'Check the first group of each option to eliminate fast',
  ],
};

export default { id: 'figclass', icon: '◇≠', en: 'Figure Classification & Grouping', bn: 'চিত্র-শ্রেণিবিভাগ ও দলবিভাগ', color: '#b45309', types, lessons, notes, calcs: [] };
