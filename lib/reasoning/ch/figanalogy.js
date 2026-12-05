import { figq, cells, seg, polyg, label, ri, pick, shuffle } from '../kit.js';
import { R, RT, Skip, wrongs, EXF, rotC, mirXC, mirYC, desc, NB, R8, R8B, m8, GRID9, ASYM, SMALL, SMF, CW, CWe, dirB, posBn, nbn } from './figseries.js';

// ---------- helpers ----------
const NEST = ['circle', 'square', 'triangle', 'pentagon', 'hexagon', 'diamond', 'star', 'heart'];
const R8S = R8.map(([x, y]) => [50 + (x - 50) * 0.78, 50 + (y - 50) * 0.78]);
const inv = (els) => els.map((e) => ({ ...e, fill: e.fill ? false : (e.r || 10) >= 20 ? 'light' : true }));
const OBJ = (avoid = []) => {
  const k = pick(ASYM.filter((x) => !avoid.includes(x))), s = pick(SMALL), p = ri(0, 7);
  return [{ k, x: 50, y: 50, r: 22, rot: 45 * ri(0, 7) }, { ...SMF(s), x: R8S[p][0], y: R8S[p][1], r: 8 }];
};
const TPL = [
  ['Figure (1) is related to figure (2) in a certain way. Which answer figure is related to figure (3) in the same way?', 'চিত্র (1)-এর সঙ্গে চিত্র (2)-এর যে সম্পর্ক, চিত্র (3)-এর সঙ্গে সেই সম্পর্ক কোন উত্তর-চিত্রের?'],
  ['Select the figure that will replace the question mark (?): (1) : (2) :: (3) : ?', 'প্রশ্নচিহ্নের (?) জায়গায় কোন চিত্র বসবে? (1) : (2) :: (3) : ?'],
  ['Choose the answer figure that completes the analogy.', 'সাদৃশ্যটি সম্পূর্ণ করে এমন উত্তর-চিত্র বেছে নাও।'],
];
const WHY = 'কেন কাজ করে: সাদৃশ্য (analogy) মানে একই পরিবর্তন — (1) থেকে (2)-তে যা ঘটেছে, (3)-এ ঠিক সেটাই ঘটালে ? পাওয়া যায়';
function AQ({ A, B, C, right, wrong, steps, trick }) {
  const rs = R(right), ws = wrongs(rs, wrong);
  if (R(A) === R(B)) throw new Skip('nochange');
  const [te, tb] = pick(TPL), d = `Fig. 1: ${desc(A)}; Fig. 3: ${desc(C)}`;
  return figq({ en: `${te} [${d}]`, bn: `${tb} [${d.replace('Fig.', 'চিত্র').replace('Fig.', 'চিত্র')}]`, problem: [R(A), R(B), R(C), null], probCaps: ['(1)', '(2)', '(3)'], right: rs, wrong: ws, steps, trick });
}
const ANG = (a) => `${Math.abs(a)}° ${CW(a)}`;

// 1. rotation
const g_rot = RT(() => {
  const A = OBJ(), C = OBJ([A[0].k]), d = pick([1, -1]), s = pick([45, 90, 90, 135, 180]), f = d * s;
  return AQ({
    A, B: rotC(A, f), C, right: rotC(C, f),
    wrong: [rotC(C, -f), rotC(C, 2 * f), mirXC(C), C, rotC(C, f + d * 45), mirYC(C), rotC(mirXC(C), f)],
    steps: [
      `(1) → (2): পুরো চিত্রটি ${s === 180 ? '180° (আধা পাক)' : ANG(f)} ঘুরেছে — বড় আকারের মুখ আর ছোট উপাদানের জায়গা দুটোই একসাথে ঘুরেছে`,
      WHY,
      `(3)-কে একই ভাবে ঘোরাও: বড় ${NB[C[0].k]} মুখ ${dirB(C[0].rot + f)}, ছোট ${NB[C[1].k]} যায় ${posBn(rotC(C, f)[1].x, rotC(C, f)[1].y)}-এ`,
      'ফাঁদ: উল্টো দিকে ঘোরানো চিত্র বা আয়না-প্রতিবিম্ব (ঘোরালে আয়না-প্রতিবিম্ব হয় না)',
      'উত্তর {ans}',
    ],
    trick: 'ছোট উপাদানটির জায়গা দেখে কোণ মাপো — কোণ থেকে কোণ 90°, কোণ থেকে বাহুর মাঝ 45°।',
  });
});

// 2. mirror / water image
const g_mir = RT(() => {
  const A = OBJ(), C = OBJ([A[0].k]), v = Math.random() < 0.5, T = v ? mirYC : mirXC, O = v ? mirXC : mirYC;
  return AQ({
    A, B: T(A), C, right: T(C),
    wrong: [O(C), rotC(C, 180), C, rotC(C, 90), rotC(C, -90)],
    steps: [
      `(1) → (2): চিত্রটি ${v ? 'উপর-নিচ উল্টে গেছে (জলে প্রতিবিম্ব / water image)' : 'বাঁ-ডান উল্টে গেছে (আয়না-প্রতিবিম্ব / mirror image)'}`,
      v ? 'যাচাই: উপরের জিনিস নিচে গেছে, বাঁ-ডান একই আছে' : 'যাচাই: বাঁয়ের জিনিস ডানে গেছে, উপর-নিচ একই আছে',
      WHY,
      `(3)-এর ${v ? 'water image' : 'mirror image'} আঁকো: ছোট ${NB[C[1].k]} ${posBn(T(C)[1].x, T(C)[1].y)}-এ যাবে`,
      'ফাঁদ: 180° ঘোরানো চিত্র = mirror + water দুটোই — একা একটির সমান নয়',
      'উত্তর {ans}',
    ],
    trick: v ? 'Water image: শুধু y বদলায় (উপর ↔ নিচ)।' : 'Mirror image: শুধু x বদলায় (বাঁ ↔ ডান)।',
  });
});

// 3. shading inversion
const nestObj = (avoid = []) => {
  const [a, b, c] = shuffle(NEST.filter((x) => !avoid.includes(x))).slice(0, 3), p = ri(0, 3) * 2;
  const fills = shuffle([true, false, false]).map((f, i) => (f ? (i === 0 ? 'light' : true) : false));
  if (fills.every((f) => !f)) fills[1] = true;
  return [{ k: a, x: 50, y: 50, r: 30, fill: fills[0] }, { k: b, x: 50, y: 50, r: 11, fill: fills[1] }, { k: c, x: R8[p][0], y: R8[p][1], r: 8, fill: fills[2] }];
};
const g_shade = RT(() => {
  const A = nestObj(), C = nestObj(A.map((e) => e.k));
  const only = (els, i) => els.map((e, j) => (j === i ? inv([e])[0] : e));
  return AQ({
    A, B: inv(A), C, right: inv(C),
    wrong: [C, only(C, 0), only(C, 1), only(C, 2), C.map((e) => ({ ...e, fill: e.r >= 20 ? 'light' : true })), C.map((e) => ({ ...e, fill: false }))],
    steps: [
      '(1) → (2): যা ছায়া-করা ছিল তা ফাঁকা হয়েছে, যা ফাঁকা ছিল তা ছায়া-করা হয়েছে (shading উল্টে গেছে)',
      'আকার, মাপ ও অবস্থান কিছুই বদলায়নি',
      WHY,
      `(3)-এ প্রতিটি অংশের ছায়া উল্টাও: বড় ${NB[C[0].k]}, ছোট ${NB[C[1].k]} ও কোণের ${NB[C[2].k]} — তিনটিই`,
      'ফাঁদ: শুধু একটি অংশের ছায়া উল্টানো বিকল্প',
      'উত্তর {ans}',
    ],
    trick: 'প্রতিটি অংশ আলাদা মেলাও: (3)-এ ছায়া ⇒ উত্তরে ফাঁকা, (3)-এ ফাঁকা ⇒ উত্তরে ছায়া।',
  });
});

// 4. count change
const g_count = RT(() => {
  const [kx, ky] = shuffle(['circle', 'star', 'triangle', 'square', 'heart', 'diamond', 'plus']).slice(0, 2), d = pick([1, 2, 3, -1, -2]);
  const n = d > 0 ? ri(1, 9 - d) : ri(1 - d, 8), m = d > 0 ? ri(1, 9 - d) : ri(1 - d, 8);
  if (m === n) throw new Skip('same');
  const G = (c, k, f = false) => GRID9.slice(0, c).map(([x, y]) => ({ k, x, y, r: 8, fill: f }));
  const fx = pick([false, true]);
  return AQ({
    A: G(n, kx, fx), B: G(n + d, kx, fx), C: G(m, ky, fx), right: G(m + d, ky, fx),
    wrong: [G(m + d + 1, ky, fx), G(m + d - 1, ky, fx), G(m, ky, fx), G(m + d, kx, fx), G(m + d, ky, !fx)].filter((c) => c.length > 0),
    steps: [
      `(1)-এ ${n}টি, (2)-এ ${n + d}টি ${NB[kx]} → সংখ্যা ${Math.abs(d)} ${d > 0 ? 'বেড়েছে' : 'কমেছে'}`,
      'আকার ও ছায়া একই আছে — শুধু সংখ্যা বদলেছে',
      WHY,
      `(3)-এ ${m}টি ${NB[ky]} → ${m} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${m + d}টি ${NB[ky]}`,
      'ফাঁদ: সংখ্যা ঠিক কিন্তু (1)-এর আকার বসানো বিকল্প',
      'উত্তর {ans}',
    ],
    trick: 'চিত্রের নিচে সংখ্যা লেখো: n : n + d :: m : ? — এটা সংখ্যা-সাদৃশ্য।',
  });
});

// 5. inner / outer swap
const NE2 = (P, Q, fi = true) => [{ k: P, x: 50, y: 52, r: 33 }, { k: Q, x: 50, y: 52, r: 11, fill: fi }];
const g_inout = RT(() => {
  const [x, y, p, q] = shuffle(NEST).slice(0, 4);
  return AQ({
    A: NE2(x, y), B: NE2(y, x), C: NE2(p, q), right: NE2(q, p),
    wrong: [NE2(p, q), NE2(q, q), NE2(p, p), NE2(q, p, false), [{ k: q, x: 50, y: 52, r: 33, fill: 'light' }, { k: p, x: 50, y: 52, r: 11, fill: true }]],
    steps: [
      `(1)-এ বড় ${NB[x]}-এর ভেতরে ছোট ${NB[y]}; (2)-এ বড় ${NB[y]}-এর ভেতরে ছোট ${NB[x]}`,
      'নিয়ম: ভেতরের আর বাইরের আকার জায়গা বদল করেছে; ছোটটি সবসময় ছায়া-করা',
      WHY,
      `(3)-এ বড় ${NB[p]}, ভেতরে ${NB[q]} → উত্তরে বড় ${NB[q]}, ভেতরে ছোট ছায়া-করা ${NB[p]}`,
      'ফাঁদ: ঠিক অদলবদল কিন্তু ছায়া ভুল জায়গায়',
      'উত্তর {ans}',
    ],
    trick: 'শুধু প্রশ্ন করো: উত্তরে বাইরের আকারটা কী হবে? — (3)-এর ভেতরের আকার।',
  });
});

// 6. element added
const base1 = (avoid = []) => { const k = pick(NEST.filter((x) => !avoid.includes(x))); return [{ k, x: 50, y: 50, r: 22, fill: pick([false, 'light']) }]; };
const g_add = RT(() => {
  const A = base1(), C = base1([A[0].k]), e = pick(SMALL), p = ri(0, 7), q = m8(p + pick([2, 3, 4, 5, 6])), o = pick(SMALL.filter((x) => x !== e));
  const at = (c, k, i) => [...c, { ...SMF(k), x: R8[i][0], y: R8[i][1], r: 8 }];
  return AQ({
    A, B: at(A, e, p), C, right: at(C, e, p),
    wrong: [at(C, e, q), at(C, o, p), C, at(at(C, e, p), e, q), at(C, e, m8(p + 1))],
    steps: [
      `(1) → (2): একটি নতুন ছোট ${NB[e]} যোগ হয়েছে ${R8B[p]}-এ; বাকি সব একই`,
      'নিয়ম: কী যোগ হলো আর কোথায় — দুটোই মনে রাখো',
      WHY,
      `(3)-এর সঙ্গে ${R8B[p]}-এ ছোট ${NB[e]} যোগ করো`,
      'ফাঁদ: ঠিক উপাদান ভুল জায়গায়, বা ঠিক জায়গায় অন্য উপাদান',
      'উত্তর {ans}',
    ],
    trick: '(1) ও (2) মিলিয়ে "নতুন কী এল" খোঁজো — সেটাই (3)-এ একই জায়গায় বসাও।',
  });
});

// 7. element deleted (the shaded one)
const delObj = (avoid = []) => {
  const big = pick(NEST.filter((x) => !avoid.includes(x))), ps = shuffle([0, 2, 4, 6]).slice(0, 3), ks = shuffle(['circle', 'square', 'triangle', 'diamond', 'heart', 'star']).slice(0, 3), sh = ri(0, 2);
  return { els: [{ k: big, x: 50, y: 50, r: 18 }, ...ps.map((p, i) => ({ k: ks[i], x: R8[p][0], y: R8[p][1], r: 9, fill: i === sh ? true : false }))], sh: sh + 1 };
};
const g_del = RT(() => {
  const a = delObj(), c = delObj([a.els[0].k]);
  const rm = (o, i) => o.els.filter((_, j) => j !== i);
  const others = [1, 2, 3].filter((i) => i !== c.sh);
  return AQ({
    A: a.els, B: rm(a, a.sh), C: c.els, right: rm(c, c.sh),
    wrong: [rm(c, others[0]), rm(c, others[1]), c.els, rm(c, 0), rm({ els: rm(c, c.sh) }, 1)],
    steps: [
      '(1) → (2): ছায়া-করা ছোট উপাদানটি মুছে গেছে; বাকিগুলো একই জায়গায় আছে',
      'নিয়ম: আকার নয়, "ছায়া-করা" বৈশিষ্ট্যই ঠিক করে কোনটি মুছবে — (3)-এ আকার আলাদা হলেও নিয়ম একই',
      WHY,
      `(3)-এ ছায়া-করা ${NB[c.els[c.sh].k]} মুছে দাও, বাকি তিনটি রাখো`,
      'ফাঁদ: (1)-এর মুছে-যাওয়া আকারের মতো আকারটি মুছে দেওয়া',
      'উত্তর {ans}',
    ],
    trick: 'কী হারিয়ে গেল তার "বৈশিষ্ট্য" (ছায়া/মাপ/অবস্থান) খোঁজো, আকারের নাম নয়।',
  });
});

// 8. sides change
const g_sides = RT(() => {
  const d = pick([1, -1, 2, -2]), n = ri(Math.max(3, 3 - d), Math.min(8, 8 - d)), m = ri(Math.max(3, 3 - d), Math.min(8, 8 - d));
  if (m === n) throw new Skip('same');
  const ik = pick(['dot', 'plus', 'star', 'circle']);
  const P = (k, f = 'light', inner = true) => [{ k: 'ng', n: k, x: 50, y: 52, r: 34, fill: f }, ...(inner ? [{ k: ik, x: 50, y: 52, r: 7, fill: true }] : [])];
  return AQ({
    A: P(n), B: P(n + d), C: P(m), right: P(m + d),
    wrong: [P(m + d + 1), P(m + d - 1), P(m), P(m + d, false), P(m + d, 'light', false), P(m - d)].filter((c) => c[0].n >= 3),
    steps: [
      `(1)-এ ${n} বাহু, (2)-এ ${n + d} বাহু → বাহু ${Math.abs(d)} ${d > 0 ? 'বাড়ে' : 'কমে'}`,
      'ভেতরের ছোট চিহ্ন ও ছায়া একই থাকে',
      WHY,
      `(3)-এ ${m} বাহু → উত্তরে ${m + d} বাহুর বহুভুজ`,
      'উত্তর {ans}',
    ],
    trick: 'বাহু গোনো, নাম নয়: n : n + d :: m : m + d।',
  });
});

// 9. position change
const g_pos = RT(() => {
  const k = pick([1, 2, 3, 4]), d = pick([1, -1]);
  const mk = (avoid) => ({ bg: { k: pick(NEST.filter((x) => x !== avoid)), x: 50, y: 50, r: 18 }, mv: { ...SMF(pick(SMALL)), r: 9 }, p: ri(0, 7) });
  const a = mk(), c = mk(a.bg.k);
  const cell = (o, p, f) => [o.bg, { ...o.mv, x: R8[m8(p)][0], y: R8[m8(p)][1], ...(f != null ? { fill: f } : {}) }];
  return AQ({
    A: cell(a, a.p), B: cell(a, a.p + d * k), C: cell(c, c.p), right: cell(c, c.p + d * k),
    wrong: [cell(c, c.p - d * k), cell(c, c.p + d * (k + 1)), cell(c, c.p), cell(c, c.p + d * k, c.mv.fill ? false : 'light'), cell(c, c.p + d * (k - 1))],
    steps: [
      `(1) → (2): ছোট ${NB[a.mv.k]} ${R8B[m8(a.p)]} থেকে ${R8B[m8(a.p + d * k)]}-এ গেছে = ${k} ঘর ${CW(d)}${k === 4 ? ' (ঠিক উল্টো দিকে)' : ''}`,
      'মাঝের বড় আকার বদলায়নি',
      WHY,
      `(3)-এ ছোট ${NB[c.mv.k]} ${R8B[m8(c.p)]} থেকে ${k} ঘর ${CWe(d)} → ${R8B[m8(c.p + d * k)]}`,
      'উত্তর {ans}',
    ],
    trick: 'বাক্সের ধারের 8টি ঘরে নম্বর দাও; (2) − (1) = ধাপ, (3) + ধাপ = উত্তর।',
  });
});

// 10. two rules combined
const TF = {
  rot: (f) => ({ f: (c) => rotC(c, f), t: `${ANG(f)} ঘোরানো`, bad: (c) => rotC(c, -f) }),
  mx: () => ({ f: mirXC, t: 'বাঁ-ডান উল্টানো (mirror)', bad: mirYC }),
  my: () => ({ f: mirYC, t: 'উপর-নিচ উল্টানো (water)', bad: mirXC }),
  inv: () => ({ f: inv, t: 'ছায়া উল্টানো', bad: (c) => c }),
};
const g_combo = RT(() => {
  const r = pick([1, -1]) * pick([45, 90, 135]);
  const [p, q] = pick([['rot', 'inv'], ['mx', 'inv'], ['my', 'inv'], ['rot', 'mx']]);
  const T1 = TF[p](r), T2 = TF[q](r);
  const A = OBJ(), C = OBJ([A[0].k]);
  const T = (c) => T2.f(T1.f(c));
  return AQ({
    A, B: T(A), C, right: T(C),
    wrong: [T1.f(C), T2.f(C), T2.f(T1.bad(C)), T2.bad(T1.f(C)), C, T1.bad(C)],
    steps: [
      `(1) → (2)-তে দুটি পরিবর্তন: (i) ${T1.t}, (ii) ${T2.t}`,
      'যাচাই: একটিমাত্র পরিবর্তনে (1) থেকে (2) হয় না — তাই দুটোই লাগবে',
      WHY,
      `(3)-এ আগে ${T1.t}, তারপর ${T2.t}`,
      'Elimination: যে বিকল্পে শুধু একটি পরিবর্তন হয়েছে বা ভুল দিকে — বাদ',
      'উত্তর {ans}',
    ],
    trick: 'প্রথম পরিবর্তন দিয়ে দুটি বিকল্প বাদ, দ্বিতীয়টি দিয়ে বাকি একটি।',
  });
});

// 11. inner/outer swap + count change
const IC = (P, Q, n) => [{ k: P, x: 50, y: 50, r: 36 }, ...Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n - Math.PI / 2, rr = n === 1 ? 0 : 12; return { k: Q, x: 50 + rr * Math.cos(a), y: 52 + rr * Math.sin(a), r: 5, fill: true }; })];
const g_inoutc = RT(() => {
  const [x, y, p, q] = shuffle(['circle', 'square', 'triangle', 'pentagon', 'hexagon', 'diamond']).slice(0, 4), d = pick([1, 1, -1, 2]);
  const n = ri(Math.max(1, 1 - d), 4 - Math.max(0, d)), m = ri(Math.max(1, 1 - d), 4 - Math.max(0, d));
  return AQ({
    A: IC(x, y, n), B: IC(y, x, n + d), C: IC(p, q, m), right: IC(q, p, m + d),
    wrong: [IC(q, p, m), IC(p, q, m + d), IC(q, q, m + d), IC(q, p, m + d + 1), IC(q, p, Math.max(1, m + d - 1))],
    steps: [
      `(1): বড় ${NB[x]}-এর ভেতরে ${n}টি ছোট ${NB[y]}; (2): বড় ${NB[y]}-এর ভেতরে ${n + d}টি ছোট ${NB[x]}`,
      `নিয়ম: (i) ভেতর-বাইরের আকার অদলবদল, (ii) ছোট আকারের সংখ্যা ${d > 0 ? '+' : '−'}${Math.abs(d)}`,
      WHY,
      `(3): বড় ${NB[p]}, ভেতরে ${m}টি ${NB[q]} → উত্তর: বড় ${NB[q]}, ভেতরে ${m + d}টি ছোট ${NB[p]}`,
      'ফাঁদ: অদলবদল ঠিক কিন্তু সংখ্যা না বদলানো',
      'উত্তর {ans}',
    ],
    trick: 'বাইরের আকার দেখে 2টি বিকল্প বাদ, তারপর ভেতরের সংখ্যা গুনে বাকি।',
  });
});

// 12. choose the pair with the same relation
const mini = (a, b) => `${polyg([[2, 26], [48, 26], [48, 74], [2, 74]], { w: 1 })}${polyg([[52, 26], [98, 26], [98, 74], [52, 74]], { w: 1 })}<g transform="translate(2 26) scale(0.46)">${R(a)}</g><g transform="translate(52 26) scale(0.46)">${R(b)}</g>`;
const PT = [
  { f: (c) => rotC(c, 90), t: '90° clockwise ঘোরানো', e: 'turned 90° clockwise' },
  { f: (c) => rotC(c, -90), t: '90° anticlockwise ঘোরানো', e: 'turned 90° anticlockwise' },
  { f: (c) => rotC(c, 180), t: '180° ঘোরানো', e: 'turned 180°' },
  { f: mirXC, t: 'বাঁ-ডান উল্টানো (mirror image)', e: 'mirror image' },
  { f: mirYC, t: 'উপর-নিচ উল্টানো (water image)', e: 'water image' },
  { f: inv, t: 'ছায়া উল্টানো', e: 'shading reversed' },
];
const g_pair = RT(() => {
  const ti = ri(0, PT.length - 1), T = PT[ti];
  const used = [];
  const ob = () => { const o = OBJ(used); used.push(o[0].k); return [{ ...o[0], r: 30 }, { ...o[1], r: 11, x: 50 + (o[1].x - 50) * 1.05, y: 50 + (o[1].y - 50) * 1.05 }]; };
  const A = ob(), C = ob();
  const right = mini(C, T.f(C));
  const wr = [];
  for (const j of shuffle(PT.map((_, i) => i).filter((i) => i !== ti))) {
    const D = ob();
    if (R(PT[j].f(D)) === R(T.f(D)) || R(PT[j].f(D)) === R(D)) continue; // a wrong pair must not also obey the rule
    wr.push({ s: mini(D, PT[j].f(D)), t: PT[j].t });
    if (wr.length === 3 || used.length >= ASYM.length) break;
  }
  if (wr.length < 3 || R(T.f(A)) === R(A) || R(T.f(C)) === R(C)) throw new Skip('few');
  const d = `pair: ${desc(A)}`;
  return figq({
    en: `Select the pair of figures in which the second figure is related to the first in the same way as in the given pair. [${d}]`,
    bn: `প্রদত্ত জোড়ার মতো একই সম্পর্ক কোন জোড়ার দ্বিতীয় ও প্রথম চিত্রের মধ্যে? [${d}]`,
    problem: [R(A), R(T.f(A))], probCaps: ['(1)', '(2)'], right, wrong: wr.map((w) => w.s),
    steps: [
      `প্রদত্ত জোড়া: দ্বিতীয় চিত্র = প্রথম চিত্রকে ${T.t}`,
      'কেন কাজ করে: "একই সম্পর্ক" মানে প্রতিটি জোড়ায় প্রথম থেকে দ্বিতীয়তে একই পরিবর্তন — আকার আলাদা হলেও চলবে',
      `প্রতিটি বিকল্প জোড়া পরীক্ষা: ${wr.map((w) => w.t).join(', ')} — এগুলো অন্য সম্পর্ক`,
      `যে জোড়ায় দ্বিতীয়টি প্রথমটিকে ${T.t} — সেটাই উত্তর`,
      'উত্তর {ans}',
    ],
    trick: 'প্রদত্ত জোড়ার নিয়ম এক শব্দে লেখো (ঘোরা / আয়না / জল / ছায়া) — প্রতিটি বিকল্পে সেই শব্দ মেলাও।',
  });
});

// 13. each element rotates in place (not the whole figure)
const g_inplace = RT(() => {
  const slots = pick([[[30, 50], [70, 50]], [[32, 32], [68, 68]], [[32, 68], [68, 32]], [[50, 30], [50, 70]]]);
  const mk = (avoid = []) => shuffle(ASYM.filter((x) => !avoid.includes(x))).slice(0, 2).map((k, i) => ({ k, x: slots[i][0], y: slots[i][1], r: 13, rot: 45 * ri(0, 7) }));
  const A = mk(), C = mk(A.map((e) => e.k)), f = pick([1, -1]) * pick([90, 90, 45]);
  const ip = (c, a, only) => c.map((e, i) => (only == null || only === i ? { ...e, rot: e.rot + a } : e));
  return AQ({
    A, B: ip(A, f), C, right: ip(C, f),
    wrong: [rotC(C, f), ip(C, -f), ip(C, f, 0), ip(C, f, 1), ip(C, 180), mirXC(C)],
    steps: [
      `(1) → (2): দুটি আকার নিজের জায়গায় দাঁড়িয়ে প্রত্যেকে ${ANG(f)} ঘুরেছে; তাদের অবস্থান বদলায়নি`,
      'এটা পুরো চিত্র ঘোরানো নয় — পুরো চিত্র ঘুরলে আকারগুলোর জায়গাও সরে যেত',
      WHY,
      `(3)-এর দুটি আকারকেও নিজ নিজ জায়গায় ${ANG(f)} ঘোরাও`,
      'ফাঁদ: পুরো চিত্র ঘোরানো বিকল্প (অবস্থান বদলে গেছে) বা মাত্র একটি আকার ঘোরানো',
      'উত্তর {ans}',
    ],
    trick: 'আগে অবস্থান মেলাও (বদলায়নি), তারপর প্রতিটি আকারের মুখ।',
  });
});

export const types = [
  { id: 'rot', lvl: 1, bn: 'ঘূর্ণন সাদৃশ্য', gen: g_rot },
  { id: 'mir', lvl: 1, bn: 'আয়না / জল প্রতিবিম্ব সাদৃশ্য', gen: g_mir },
  { id: 'shade', lvl: 1, bn: 'ছায়া উল্টানো', gen: g_shade },
  { id: 'count', lvl: 1, bn: 'সংখ্যা পরিবর্তন', gen: g_count },
  { id: 'inout', lvl: 2, bn: 'ভেতর-বাইরের অদলবদল', gen: g_inout },
  { id: 'add', lvl: 2, bn: 'উপাদান যোগ', gen: g_add },
  { id: 'del', lvl: 2, bn: 'উপাদান বাদ', gen: g_del },
  { id: 'sides', lvl: 2, bn: 'বাহুর সংখ্যা পরিবর্তন', gen: g_sides },
  { id: 'pos', lvl: 2, bn: 'অবস্থান পরিবর্তন', gen: g_pos },
  { id: 'combo', lvl: 3, bn: 'দুটি নিয়ম একসাথে', gen: g_combo },
  { id: 'inoutc', lvl: 3, bn: 'অদলবদল + সংখ্যা পরিবর্তন', gen: g_inoutc },
  { id: 'pair', lvl: 3, bn: 'একই সম্পর্কের জোড়া বাছাই', gen: g_pair },
  { id: 'inplace', lvl: 3, bn: 'নিজ জায়গায় ঘূর্ণন বনাম পুরো চিত্র ঘূর্ণন', gen: g_inplace },
];

const demo = (() => {
  const A = [{ k: 'flag', x: 50, y: 50, r: 24, rot: 0 }, { k: 'circle', x: 80, y: 20, r: 8, fill: true }];
  return cells([[{ body: R(A), cap: 'মূল' }, { body: R(rotC(A, 90)), cap: '90° CW' }, { body: R(mirXC(A)), cap: 'mirror' }, { body: R(mirYC(A)), cap: 'water' }, { body: R(inv(A)), cap: 'ছায়া উল্টো' }]], 'One figure and its rotation, mirror image, water image and shading reversal');
})();

export const lessons = [
  {
    t: 'চিত্র-সাদৃশ্য কী? (একদম শুরু থেকে)', lvl: 1, drill: ['rot', 'count', 'shade'], fig: demo,
    points: [
      'প্রশ্নের রূপ: (1) : (2) :: (3) : ? — পড়ো "(1)-এর সাথে (2)-এর যে সম্পর্ক, (3)-এর সাথে ?-এর সেই সম্পর্ক"।',
      'কাজ দুই ধাপে: (ক) (1) থেকে (2)-তে কী বদলেছে খুঁজে বের করো; (খ) ঠিক সেই পরিবর্তন (3)-এ করো।',
      'কেন কাজ করে: সম্পর্ক মানে "পরিবর্তনের নিয়ম" — নিয়মটা আকারের উপর নির্ভর করে না, তাই অন্য আকারেও একইভাবে খাটে।',
      'পরিবর্তনের তালিকা মুখস্থ রাখো: ঘোরা, আয়না (বাঁ-ডান), জল (উপর-নিচ), ছায়া উল্টানো, ভেতর-বাইরের অদলবদল, সংখ্যা/বাহু বাড়া-কমা, উপাদান যোগ/বাদ, অবস্থান বদল।',
      'চেকলিস্ট: আকার → মাপ → সংখ্যা → ছায়া → অবস্থান → দিক — একটা একটা করে (1) ও (2) মেলাও।',
      'ছোট উদাহরণ: (1) একটি বৃত্ত, (2) দুটি বৃত্ত; (3) একটি তারা ⇒ ? = দুটি তারা।',
    ],
    exs: [EXF(g_count, 201), EXF(g_shade, 202)],
  },
  {
    t: 'ঘূর্ণন ও প্রতিবিম্ব', lvl: 1, drill: ['rot', 'mir', 'inplace'],
    points: [
      'পুরো চিত্র ঘুরলে প্রতিটি অংশের দিক এবং অবস্থান — দুটোই একই কোণে ঘোরে।',
      'Mirror (বাঁ-ডান): বাঁয়ের জিনিস ডানে, উপর-নিচ অপরিবর্তিত। Water (উপর-নিচ): উপরের জিনিস নিচে, বাঁ-ডান অপরিবর্তিত।',
      'কেন কাজ করে: আয়নায় শুধু আয়নার দিকের অক্ষটাই উল্টায়; অন্য অক্ষ একই থাকে।',
      'Mirror + water = 180° ঘোরা। কিন্তু একা mirror কখনো ঘোরা দিয়ে পাওয়া যায় না (পতাকা, L-এর মতো অসম আকারে)।',
      'নিজ জায়গায় ঘোরা: অবস্থান স্থির, শুধু প্রতিটি আকারের মুখ ঘোরে — পুরো চিত্র ঘোরার সাথে গুলিয়ে ফেলো না।',
    ],
    exs: [EXF(g_rot, 211), EXF(g_mir, 212)],
  },
  {
    t: 'ছায়া ও ভেতর-বাইরে', lvl: 2, drill: ['shade', 'inout', 'inoutc'],
    points: [
      'ছায়া উল্টানো: প্রতিটি অংশ আলাদা করে দেখো — ছায়া ⇒ ফাঁকা, ফাঁকা ⇒ ছায়া।',
      'ভেতর-বাইরে অদলবদল: উত্তরের বাইরের আকার = (3)-এর ভেতরের আকার, আর উল্টোটা।',
      'কেন কাজ করে: নিয়মটা "ভূমিকা" বদলায় (বড় ↔ ছোট), আকারের নাম নয় — তাই নতুন আকারেও খাটে।',
      'দুই নিয়ম একসাথে থাকতে পারে (অদলবদল + সংখ্যা) — একটির পর অন্যটি প্রয়োগ করো।',
    ],
    exs: [EXF(g_inout, 221), EXF(g_inoutc, 222)],
  },
  {
    t: 'সংখ্যা, বাহু, যোগ ও বাদ', lvl: 2, drill: ['count', 'sides', 'add', 'del'],
    points: [
      'সংখ্যা: (1) ও (2)-এর উপাদান গুনে পার্থক্য বের করো; (3)-এ একই পার্থক্য যোগ/বিয়োগ।',
      'বাহু: ত্রিভুজ → পঞ্চভুজ মানে +2 বাহু; (3) বর্গ হলে উত্তর ষড়ভুজ।',
      'যোগ: কী এল আর কোথায় এল — দুটোই মেলাও। বাদ: কোন বৈশিষ্ট্যের উপাদান গেল (ছায়া-করা / সবচেয়ে ছোট / ভেতরের)।',
      'কেন কাজ করে: গোনা যায় এমন পরিবর্তনকে সংখ্যায় বদলালে সাদৃশ্যটি n : n + d :: m : m + d হয়ে যায়।',
    ],
    exs: [EXF(g_sides, 231), EXF(g_del, 232)],
  },
  {
    t: 'অবস্থান পরিবর্তন', lvl: 2, drill: ['pos', 'add'],
    points: [
      'বাক্সের ধারে 8টি ঘর (4 কোণ + 4 বাহুর মাঝ)। (1) থেকে (2)-তে উপাদান কত ঘর ও কোন দিকে সরল মাপো।',
      '4 ঘর মানে ঠিক উল্টো দিকের ঘর (কোণাকুণি বা মুখোমুখি)।',
      'কেন কাজ করে: অবস্থান-বদলকে "k ঘর CW/ACW" হিসেবে লিখলে সেটা আকার-নিরপেক্ষ নিয়ম হয়।',
    ],
    exs: [EXF(g_pos, 241)],
  },
  {
    t: 'দুই নিয়ম একসাথে', lvl: 3, drill: ['combo', 'inoutc'],
    points: [
      'একটা পরিবর্তনে (1) থেকে (2) না হলে দুটি খোঁজো: ঘোরা + ছায়া, আয়না + ছায়া, ঘোরা + আয়না।',
      'প্রয়োগের সময় দুটোই করো, তারপর বিকল্প মেলাও।',
      'কেন কাজ করে: প্রতিটি বিকল্প সাধারণত একটি নিয়ম মানে আর অন্যটি ভাঙে — দুটো নিয়মই মিললে উত্তর একটাই থাকে।',
      'ঘোরা + mirror মিলে কখনো অন্য একটা mirror (কোণাকুণি অক্ষে) হয় — তাই ধাপে ধাপে আঁকো, মুখে আন্দাজ নয়।',
    ],
    exs: [EXF(g_combo, 251)],
  },
  {
    t: 'একই সম্পর্কের জোড়া', lvl: 3, drill: ['pair'],
    points: [
      'একটি জোড়া দেওয়া থাকে; বিকল্পে চারটি জোড়া — যার ভেতরের সম্পর্ক একই, সেটি উত্তর।',
      'প্রদত্ত জোড়ার নিয়ম এক শব্দে লেখো: ঘোরা (কত, কোন দিকে) / আয়না / জল / ছায়া।',
      'কেন কাজ করে: প্রতিটি বিকল্প জোড়ার আকার আলাদা, তাই আকার দেখে নয় — শুধু "প্রথম → দ্বিতীয়" পরিবর্তন দেখে বাছতে হয়।',
      'সাবধান: ঘোরা 90° CW আর 90° ACW আলাদা সম্পর্ক।',
    ],
    exs: [EXF(g_pair, 261)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['rot', 'mir', 'combo', 'pair', 'inplace'],
    points: [
      'সবচেয়ে সহজ জিনিস আগে: সংখ্যা ও ছায়া — এগুলো দেখে প্রায়ই 2টি বিকল্প বাদ যায়।',
      'অসম ছোট উপাদান (বিন্দু/তারা) কোথায় গেল দেখে ঘোরা/আয়না চেনো: কোণ বদলেছে কিন্তু উপর-নিচ একই ⇒ mirror।',
      'বিকল্পে (3)-এর হুবহু কপি বা (2)-এর হুবহু কপি থাকলে প্রায় সবসময় ভুল।',
      'কেন কাজ করে: পরীক্ষক প্রতিটি ভুল বিকল্প একটি নিয়ম ভেঙে বানান — তাই বৈশিষ্ট্য-ধরে-বাদ সবচেয়ে দ্রুত।',
      'উত্তর পেয়ে উল্টো দিক থেকে যাচাই: উত্তর → (3) পরিবর্তনটি কি (2) → (1)-এর উল্টো?',
    ],
    exs: [EXF(g_inplace, 271), EXF(g_combo, 272)],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, types, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
export const notes = {
  concept: [
    'A : B :: C : ? — A থেকে B-তে যে পরিবর্তন, C থেকে ?-তে সেই পরিবর্তন।',
    'পরিবর্তন খোঁজার চেকলিস্ট: আকার, মাপ, সংখ্যা, ছায়া, অবস্থান, দিক।',
    'নিয়ম আকার-নিরপেক্ষ: "ছায়া-করাটা বাদ" — আকার যাই হোক।',
    'Mirror = বাঁ-ডান উল্টানো; water = উপর-নিচ উল্টানো; দুটো একসাথে = 180° ঘোরা।',
    'পুরো চিত্র ঘোরা ≠ প্রতিটি আকার নিজ জায়গায় ঘোরা।',
    'এক নিয়মে না মিললে দুটি নিয়ম একসাথে খোঁজো।',
    'জোড়া-বাছাই প্রশ্নে প্রতিটি জোড়ার "প্রথম → দ্বিতীয়" পরিবর্তন মেলাও।',
    'উত্তর যাচাই: সেই নিয়মে (1) থেকে (2) হয় কিনা আর (3) থেকে উত্তর হয় কিনা — দুটোই।',
  ],
  patterns: [
    P('পুরো চিত্র ঘোরা', 'দেখলেই বুঝবে: (2)-তে সব অংশ একই কোণে ঘুরেছে।', ['ছোট উপাদানের জায়গা থেকে কোণ মাপো', '(3)-কে একই কোণে ঘোরাও'], EXF(g_rot, 301), ['rot'], 'কোণ থেকে পাশের কোণ = 90°', 'উল্টো দিক'),
    P('আয়না-প্রতিবিম্ব (mirror)', 'দেখলেই বুঝবে: বাঁয়ের জিনিস ডানে, উপর-নিচ একই।', ['x উল্টাও, y রাখো'], EXF(g_mir, 302), ['mir']),
    P('জল-প্রতিবিম্ব (water)', 'দেখলেই বুঝবে: উপরের জিনিস নিচে, বাঁ-ডান একই।', ['y উল্টাও, x রাখো'], EXF(g_mir, 303), ['mir'], undefined, '180° ঘোরানো বিকল্প'),
    P('ছায়া উল্টানো', 'দেখলেই বুঝবে: আকার একই, শুধু কালো-সাদা বদলেছে।', ['প্রতিটি অংশের ছায়া উল্টাও'], EXF(g_shade, 304), ['shade'], undefined, 'একটি অংশ বাদ পড়ে যাওয়া'),
    P('সংখ্যা বাড়া/কমা', 'দেখলেই বুঝবে: (2)-তে একই আকার বেশি/কম।', ['পার্থক্য d গোনো', '(3)-এ d যোগ'], EXF(g_count, 305), ['count']),
    P('ভেতর-বাইরের অদলবদল', 'দেখলেই বুঝবে: বড়টা ছোট হয়ে ভেতরে, ছোটটা বড় হয়ে বাইরে।', ['(3)-এর ভেতরের আকার বাইরে আনো', 'বাইরেরটা ভেতরে'], EXF(g_inout, 306), ['inout']),
    P('উপাদান যোগ', 'দেখলেই বুঝবে: (2)-তে নতুন কিছু এসেছে।', ['কী ও কোথায় এল', '(3)-এ একই জায়গায় যোগ'], EXF(g_add, 307), ['add']),
    P('উপাদান বাদ', 'দেখলেই বুঝবে: (2)-তে কিছু নেই।', ['কোন বৈশিষ্ট্যের উপাদান গেল', '(3)-এ সেই বৈশিষ্ট্যের উপাদান বাদ'], EXF(g_del, 308), ['del']),
    P('বাহুর পরিবর্তন', 'দেখলেই বুঝবে: বহুভুজ বদলে অন্য বহুভুজ।', ['বাহুর পার্থক্য', '(3)-এর বাহু + পার্থক্য'], EXF(g_sides, 309), ['sides']),
    P('অবস্থান বদল', 'দেখলেই বুঝবে: ছোট উপাদান বাক্সের অন্য ঘরে।', ['ঘর-ধাপ মাপো', '(3)-এ একই ধাপ'], EXF(g_pos, 310), ['pos']),
    P('ঘোরা + ছায়া', 'দেখলেই বুঝবে: ঘুরেছে এবং কালো-সাদা বদলেছে।', ['দুটি নিয়ম আলাদা প্রয়োগ'], EXF(g_combo, 311), ['combo']),
    P('আয়না + ছায়া / ঘোরা + আয়না', 'দেখলেই বুঝবে: একটি নিয়মে (2) পাওয়া যায় না।', ['একটা নিয়ম ধরে দেখো কী বাকি থাকে', 'বাকিটা দ্বিতীয় নিয়ম'], EXF(g_combo, 312), ['combo']),
    P('অদলবদল + সংখ্যা', 'দেখলেই বুঝবে: বড় আকার বদলেছে আর ছোটগুলোর সংখ্যাও।', ['বাইরের আকার ঠিক করো', 'ভেতরের সংখ্যা ঠিক করো'], EXF(g_inoutc, 313), ['inoutc']),
    P('একই সম্পর্কের জোড়া', 'দেখলেই বুঝবে: প্রশ্নে একটি জোড়া, বিকল্পেও জোড়া।', ['প্রদত্ত জোড়ার নিয়ম এক শব্দে', 'প্রতিটি বিকল্প জোড়ায় মেলাও'], EXF(g_pair, 314), ['pair']),
    P('নিজ জায়গায় ঘোরা', 'দেখলেই বুঝবে: আকারগুলোর জায়গা একই, শুধু মুখ বদলেছে।', ['অবস্থান স্থির রাখো', 'প্রতিটির মুখ ঘোরাও'], EXF(g_inplace, 315), ['inplace'], undefined, 'পুরো চিত্র ঘোরানো বিকল্প'),
  ],
  mistakes: [
    'Mirror আর water গুলিয়ে ফেলা।',
    'পুরো চিত্র ঘোরা আর নিজ জায়গায় ঘোরা আলাদা না করা।',
    'একটি নিয়ম পেয়েই থেমে যাওয়া — দ্বিতীয় পরিবর্তন (ছায়া/সংখ্যা) চোখ এড়ানো।',
    'নিয়মকে আকারের নামে বাঁধা ("তারা বাদ গেছে") — আসল নিয়ম বৈশিষ্ট্যে ("ছায়া-করাটা বাদ")।',
    'জোড়া-প্রশ্নে 90° CW ও 90° ACW-কে একই ভাবা।',
    'উত্তরকে (1) → (2)-এর দিক থেকে যাচাই না করা।',
  ],
  revise: [
    'A : B :: C : ? ⇒ find change(A → B), apply to C',
    'Checklist: shape, size, count, shading, position, direction',
    'Mirror: left ↔ right; Water: top ↔ bottom',
    'Mirror + Water = 180° rotation',
    'Whole-figure rotation moves positions; in-place rotation does not',
    'Inner ↔ outer: answer outside = inside of figure 3',
    'Count rule: n : n + d :: m : m + d',
    'If one rule fails, look for two rules',
    'Pair questions: compare first → second in every option',
  ],
};

export default { id: 'figanalogy', icon: '◧:◨', en: 'Figure Analogy (Non-Verbal)', bn: 'চিত্র-সাদৃশ্য', color: '#7c3aed', types, lessons, notes, calcs: [] };
