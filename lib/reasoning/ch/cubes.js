// Cubes & dice: opposite/adjacent faces from positions (brute-force die solver + human deduction engine),
// standard die, open nets (folded in 3-D), painted cubes/cuboids (unit-cube brute force), cuts, stacks.
import { ri, pick, shuffle, figq, cells, svgWrap, label, r1, sample, fixed } from '../kit.js';
import { mk, mkS } from '../../util.js';

function seeded(seed, fn) {
  const R = Math.random;
  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { return fn(); } finally { Math.random = R; }
}
const withEx = (q, lines) => { q.explain = lines; return q; };
const retry = (f) => { for (let g = 0; g < 300; g++) { const q = f(); if (q) return q; } throw new Error('generation failed'); };

// ---------- die model ----------
// directions: 0 U(+z) 1 D 2 F(+y, toward viewer) 3 B 4 R(+x) 5 L ; opposite = d ^ 1
const DV = [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]];
const det3 = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (a[0] * 0 + b[0] * c[2] - b[2] * c[0]) / (a[1] || 1) * a[1] + a[2] * (b[0] * c[1] - b[1] * c[0]);
const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
void det3;
const H0 = det(DV[0], DV[2], DV[4]);
// all 24 visible (top, front, right) direction triples of a rotated die
const VIEWS = [];
for (let t = 0; t < 6; t++) for (let f = 0; f < 6; f++) for (let r = 0; r < 6; r++) {
  if ((t >> 1) === (f >> 1) || (t >> 1) === (r >> 1) || (f >> 1) === (r >> 1)) continue;
  if (det(DV[t], DV[f], DV[r]) === H0) VIEWS.push([t, f, r]);
}
// all 720 labelings (dir -> symbol index) with their 24 views
const PERMS = [];
(function gen(a, used) { if (a.length === 6) { PERMS.push(a.slice()); return; } for (let i = 0; i < 6; i++) if (!used[i]) { used[i] = 1; a.push(i); gen(a, used); a.pop(); used[i] = 0; } })([], []);
const PVIEWS = PERMS.map((p) => new Set(VIEWS.map(([t, f, r]) => `${p[t]},${p[f]},${p[r]}`)));
const viewOf = (lab, v) => [lab[v[0]], lab[v[1]], lab[v[2]]];
const oppIn = (p, s) => p[p.indexOf(s) ^ 1];
function consistent(views) { // views as symbol-index triples
  const out = [];
  for (let i = 0; i < 720; i++) if (views.every((v) => PVIEWS[i].has(v.join(',')))) out.push(PERMS[i]);
  return out;
}
// human deduction: returns { opp: Map, steps: [] } using the standard rules
function deduce(views, S) {
  const opp = new Map(), steps = [], adj = new Set(), when = new Map();
  const nm = (i) => S[i];
  const setOpp = (a, b, why) => { if (opp.has(a)) return false; opp.set(a, b); opp.set(b, a); steps.push(why); when.set(a, steps.length - 1); when.set(b, steps.length - 1); return true; };
  views.forEach((v) => v.forEach((a) => v.forEach((b) => a !== b && adj.add(`${a},${b}`))));
  const cyc = (v) => [v[0], v[2], v[1]]; // clockwise around the visible corner: top → right → front
  for (let guard = 0; guard < 12; guard++) {
    let prog = false;
    for (let i = 0; i < views.length; i++) for (let j = i + 1; j < views.length; j++) {
      const A = views[i], B = views[j], com = A.filter((x) => B.includes(x));
      if (com.length === 2) {
        const a = A.find((x) => !com.includes(x)), b = B.find((x) => !com.includes(x));
        if (a !== b && !opp.has(a)) prog = setOpp(a, b, `(${i + 1}) ও (${j + 1}) নং অবস্থানে ${nm(com[0])} ও ${nm(com[1])} দুটোই আছে → বাকি ${nm(a)} ও ${nm(b)} পরস্পর বিপরীত (কারণ দুটি পাশাপাশি তলের সাধারণ প্রতিবেশী মাত্র 2টি, আর তারা মুখোমুখি)।`) || prog;
      } else if (com.length === 1) {
        const c = com[0], ca = cyc(A), cb = cyc(B);
        const ra = [1, 2].map((k) => ca[(ca.indexOf(c) + k) % 3]), rb = [1, 2].map((k) => cb[(cb.indexOf(c) + k) % 3]);
        const n1 = !opp.has(ra[0]), n2 = !opp.has(ra[1]);
        if (n1 || n2) {
          if (n1) setOpp(ra[0], rb[0], `(${i + 1}) ও (${j + 1}) নং অবস্থানে সাধারণ ${nm(c)}; ${nm(c)} থেকে ঘড়ির কাঁটার দিকে পড়ো: (${i + 1})-এ ${nm(ra[0])}, ${nm(ra[1])}; (${j + 1})-এ ${nm(rb[0])}, ${nm(rb[1])} → ${nm(ra[0])} ↔ ${nm(rb[0])} ও ${nm(ra[1])} ↔ ${nm(rb[1])} বিপরীত।`);
          if (n2 && !opp.has(ra[1])) { opp.set(ra[1], rb[1]); opp.set(rb[1], ra[1]); if (!n1) steps.push(`(${i + 1}) ও (${j + 1}) নং অবস্থানে সাধারণ ${nm(c)} থেকে ঘড়ির দিকে পড়লে ${nm(ra[1])} ↔ ${nm(rb[1])} বিপরীত।`); when.set(ra[1], steps.length - 1); when.set(rb[1], steps.length - 1); }
          prog = true;
        }
      }
    }
    for (let a = 0; a < 6; a++) if (!opp.has(a)) {
      const nb = new Set();
      for (let b = 0; b < 6; b++) if (b !== a && (adj.has(`${a},${b}`) || (opp.has(b) && opp.get(b) !== a) || (opp.has(a) && opp.get(a) !== b))) nb.add(b);
      for (const [x, y] of opp) if (x !== a && y !== a) { nb.add(x); nb.add(y); }
      if (nb.size === 4) { const o = [0, 1, 2, 3, 4, 5].find((b) => b !== a && !nb.has(b)); prog = setOpp(a, o, `${nm(a)}-এর পাশের তল (একসাথে দেখা বা আগে বের করা): ${[...nb].map(nm).join(', ')} — বাকি থাকে ${nm(o)}, তাই ${nm(a)} ↔ ${nm(o)}।`) || prog; }
    }
    if (opp.size === 4) { const rest = [0, 1, 2, 3, 4, 5].filter((x) => !opp.has(x)); prog = setOpp(rest[0], rest[1], `দুই জোড়া বিপরীত তল জানা → বাকি দুটি ${nm(rest[0])} ↔ ${nm(rest[1])}।`) || prog; }
    if (!prog) break;
  }
  return { opp, steps, upto: (x) => steps.slice(Math.max(0, when.get(x) - 3), when.get(x) + 1) };
}
const SYMSETS = [['1', '2', '3', '4', '5', '6'], ['A', 'B', 'C', 'D', 'E', 'F'], ['P', 'Q', 'R', 'S', 'T', 'U'], ['2', '4', '6', '8', '10', '12'], ['K', 'L', 'M', 'N', 'O', 'P'], ['1', '3', '5', '7', '9', '11']];

// ---------- isometric drawing ----------
const C30 = Math.cos(Math.PI / 6);
function isoMap(a, b, c, box = 84, ox = 50, oy = 50) {
  const s = Math.min(box / ((a + b) * C30), box / ((a + b) * 0.5 + c));
  const raw = (X, Y, Z) => [(X - Y) * C30 * s, (X + Y) * 0.5 * s - Z * s];
  const xs = [raw(a, 0, 0)[0], raw(0, b, 0)[0]], ys = [raw(0, 0, c)[1], raw(a, b, 0)[1]];
  const dx = ox - (xs[0] + xs[1]) / 2, dy = oy - (ys[0] + ys[1]) / 2;
  return (X, Y, Z) => { const p = raw(X, Y, Z); return [p[0] + dx, p[1] + dy]; };
}
const P = (pts) => pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' ');
const face = (pts, op) => `<polygon points="${P(pts)}" fill="var(--paper)"/><polygon points="${P(pts)}" fill="var(--c)" fill-opacity="${op}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
const PIPS = { 1: [[0.5, 0.5]], 2: [[0.27, 0.27], [0.73, 0.73]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], 4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], 6: [[0.27, 0.22], [0.27, 0.5], [0.27, 0.78], [0.73, 0.22], [0.73, 0.5], [0.73, 0.78]] };
// faces of the unit cube at (x,y,z): corner + a*e1 + b*e2
const FACES = { t: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], f: [[0, 1, 1], [1, 0, 0], [0, 0, -1]], r: [[1, 0, 1], [0, 1, 0], [0, 0, -1]] };
const OPAC = { t: 0.12, f: 0.28, r: 0.45 };
function cubeFaces(M, x, y, z, marks = {}, o = {}) {
  let s = '';
  for (const k of ['t', 'f', 'r']) {
    const [c, e1, e2] = FACES[k], at = (a, b) => M(x + c[0] + a * e1[0] + b * e2[0], y + c[1] + a * e1[1] + b * e2[1], z + c[2] + a * e1[2] + b * e2[2]);
    s += face([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], OPAC[k]);
    const m = marks[k];
    if (m == null) continue;
    if (o.pips && PIPS[m]) s += PIPS[m].map(([a, b]) => { const p = at(a, b); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${o.pr || 3.2}" fill="currentColor"/>`; }).join('');
    else { const p = at(0.5, 0.5); s += label(p[0], p[1], m, { size: o.fs || 17 }); }
  }
  return s;
}
const drawDie = (t, f, r, o = {}) => cubeFaces(isoMap(1, 1, 1, o.box || 78), 0, 0, 0, { t, f, r }, o);

// ---------- 1. standard die ----------
function stdDie() { // a standard die (opposite faces sum to 7), random orientation
  const lab = new Array(6);
  const pairs = shuffle([[1, 6], [2, 5], [3, 4]]);
  pairs.forEach(([a, b], i) => { const sw = Math.random() < 0.5; lab[2 * i] = sw ? b : a; lab[2 * i + 1] = sw ? a : b; });
  return lab;
}
function stdOppQ() {
  const lab = stdDie(), v = pick(VIEWS), [t, f, r] = viewOf(lab, v), mode = ri(0, 2);
  const fig = cells([[drawDie(t, f, r, { pips: true })]], 'একটি সাধারণ লুডোর ছক্কা');
  if (mode === 0) {
    const ans = 7 - t;
    return withEx(mkS({
      en: `The figure shows a standard die (opposite faces add up to 7) with ${t} on top, ${f} in front and ${r} on the right. Which number is at the bottom?`,
      bn: `ছবিতে একটি সাধারণ (standard) ছক্কা — বিপরীত তলের যোগফল 7; ওপরে ${t}, সামনে ${f}, ডানে ${r}। নিচের তলে কোন সংখ্যা?`,
      ans: String(ans), wrong: [String(7 - f), String(7 - r), String(t), ...[1, 2, 3, 4, 5, 6].map(String)].filter((x) => x !== String(ans)),
      steps: [`সাধারণ ছক্কায় বিপরীত জোড়া: 1–6, 2–5, 3–4 (প্রতি জোড়ার যোগফল 7)।`, 'কেন কাজ করে: ওপর আর নিচ মুখোমুখি (বিপরীত) তল — তাই তাদের যোগফল 7।', `নিচ = 7 − ওপর = 7 − ${t} = ${ans}।`, `উত্তর যাচাই করো: ${ans} দেখা তলগুলোর (${t}, ${f}, ${r}) কোনোটা নয় ✓ → উত্তর ${ans}`],
      trick: 'Standard die: bottom = 7 − top — দেখা তিনটি সংখ্যা কখনো নিচে থাকতে পারে না।', fig,
    }), [
      'পদ্ধতি — বিপরীত তলের যোগফল 7 (standard die): প্রশ্নে বলা আছে এটা সাধারণ ছক্কা, অর্থাৎ মুখোমুখি দুই তলের সংখ্যার যোগফল সবসময় 7।',
      'জোড়াগুলো মুখস্থ: 1 ↔ 6, 2 ↔ 5, 3 ↔ 4। প্রতিটি জোড়ায় 1 + 6 = 2 + 5 = 3 + 4 = 7।',
      `ছবিতে দেখা যাচ্ছে: ওপরে ${t}, সামনে ${f}, ডানে ${r}। এই তিনটি তল এক কোণায় মেলে, তাই এরা পরস্পর পাশাপাশি।`,
      'ওপরের তল আর নিচের তল মুখোমুখি (বিপরীত) — তাই নিচ = 7 − ওপর।',
      `বসাও: নিচ = 7 − ${t} = ${ans}।`,
      `যাচাই 1: ${ans} সংখ্যাটি দেখা তিনটির (${t}, ${f}, ${r}) কোনোটা নয় — ঠিক, কারণ নিচের তল দেখা যায় না।`,
      `যাচাই 2: অন্য দুটি লুকানো তল হবে 7 − ${f} = ${7 - f} (পেছন) আর 7 − ${r} = ${7 - r} (বাঁ) — ছয়টি সংখ্যা 1 থেকে 6 সব আলাদা।`,
      `উত্তর: ${ans}`,
    ]);
  }
  if (mode === 1) {
    const hid = 21 - t - f - r;
    const q = mk({
      en: `For the standard die shown (top ${t}, front ${f}, right ${r}), what is the sum of the numbers on the three hidden faces?`,
      bn: `ছবির সাধারণ ছক্কায় (ওপরে ${t}, সামনে ${f}, ডানে ${r}) লুকানো তিনটি তলের সংখ্যার যোগফল কত?`,
      ans: hid, wrong: [t + f + r, 21 - t, hid + 1, 3 * 7 - hid],
      steps: ['1 থেকে 6 সব তলের যোগফল = 21।', `দেখা তিনটির যোগফল = ${t} + ${f} + ${r} = ${t + f + r}।`, 'কেন কাজ করে: লুকানো তিনটি = দেখা তিনটির বিপরীত, আর প্রতিটি বিপরীত জোড়ার যোগফল 7 → মোট 21।', `লুকানো = 21 − ${t + f + r} = ${hid}`, `উত্তর: ${hid}`],
      trick: `দ্রুত: (7 − ${t}) + (7 − ${f}) + (7 − ${r}) = 21 − দেখা যোগফল।`,
    });
    q.fig = fig;
    return withEx(q, [
      'পদ্ধতি — মোট থেকে দেখা বাদ: ছক্কার ছয় তলে 1, 2, 3, 4, 5, 6 — মোট যোগফল 1 + 2 + 3 + 4 + 5 + 6 = 21।',
      'প্রতিটি তল হয় দেখা যাচ্ছে নয়তো লুকানো; তাই লুকানো তলের যোগফল = 21 − দেখা তলের যোগফল।',
      `দেখা তিনটি: ওপরে ${t}, সামনে ${f}, ডানে ${r} → যোগফল ${t} + ${f} + ${r} = ${t + f + r}।`,
      `লুকানো = 21 − ${t + f + r} = ${hid}।`,
      `অন্যভাবে যাচাই: লুকানো তিনটি তল দেখা তিনটির ঠিক বিপরীত → (7 − ${t}) + (7 − ${f}) + (7 − ${r}) = ${7 - t} + ${7 - f} + ${7 - r} = ${hid}।`,
      'কেন দুটো পথ মেলে: তিনটি বিপরীত জোড়ার প্রতিটির যোগফল 7, তাই 3 × 7 = 21 — সেটাই মোট যোগফল।',
      'ফাঁদ: দেখা তিনটির যোগফলকেই উত্তর ভাবা, বা 21 থেকে শুধু ওপরের সংখ্যা বাদ দেওয়া।',
      `উত্তর: ${hid}`,
    ]);
  }
  const x = pick([t, f, r]), ans = 7 - x;
  return withEx(mkS({
    en: `A standard die is shown (top ${t}, front ${f}, right ${r}). Which number lies opposite the face showing ${x}?`,
    bn: `ছবির সাধারণ ছক্কায় (ওপরে ${t}, সামনে ${f}, ডানে ${r}) ${x}-এর বিপরীত তলে কোন সংখ্যা?`,
    ans: String(ans), wrong: [t, f, r, 1, 2, 3, 4, 5, 6].map(String).filter((s) => s !== String(ans) && s !== String(x)),
    steps: ['সাধারণ ছক্কায় বিপরীত তলের যোগফল 7।', `${x}-এর বিপরীত = 7 − ${x} = ${ans}।`, 'কেন কাজ করে: একই সময়ে দেখা তিনটি তল সবসময় পাশাপাশি (এক কোণায় মেলে) — তাই দেখা কোনো সংখ্যা বিপরীত হতে পারে না।', `উত্তর ${ans}`],
    trick: 'বিপরীত = 7 − সংখ্যা; option-এ দেখা সংখ্যা থাকলে সেটা আগেই বাদ।', fig,
  }), [
    'পদ্ধতি — standard die-এর 7-নিয়ম: সাধারণ ছক্কায় মুখোমুখি দুই তলের যোগফল 7 (1 ↔ 6, 2 ↔ 5, 3 ↔ 4)।',
    `তাই ${x}-এর বিপরীত = 7 − ${x}।`,
    `বসাও: 7 − ${x} = ${ans}।`,
    `বাদ দেওয়ার নিয়ম দিয়ে যাচাই: ছবিতে ${x}-এর সাথে একসাথে দেখা অন্য দুটি সংখ্যা (${[t, f, r].filter((y) => y !== x).join(' ও ')}) ${x}-এর পাশের তল — এরা কখনো বিপরীত হতে পারে না।`,
    'কেন: একই কোণায় মেলা তিনটি তলই একসাথে দেখা যায়; মুখোমুখি দুই তলের মাঝে পুরো ছক্কাটা থাকে, তাই এক দিক থেকে দুটোকে একসাথে দেখা অসম্ভব।',
    `${ans} ছবিতে দেখা যাচ্ছে না — বিপরীত তল লুকানো থাকারই কথা ✓।`,
    `উত্তর: ${ans}`,
  ]);
}
function towerQ() {
  const k = ri(2, 3), dice = Array.from({ length: k }, () => viewOf(stdDie(), pick(VIEWS)));
  const M = isoMap(1, 1, k, 84);
  let body = '';
  for (let i = 0; i < k; i++) body += cubeFaces(M, 0, 0, i, { t: i === k - 1 ? dice[i][0] : null, f: dice[i][1], r: dice[i][2] }, { pips: true, pr: k === 3 ? 2.2 : 2.8 });
  const vis = dice.reduce((s, d, i) => s + d[1] + d[2] + (i === k - 1 ? d[0] : 0), 0);
  const ask = pick(['hidden', 'bottom']);
  const fig = cells([[body]], 'সাধারণ ছক্কার স্তূপ', { size: 110 });
  if (ask === 'hidden') {
    const ans = 21 * k - vis;
    const q = mk({
      en: `${k} standard dice are stacked as shown (visible: ${dice.map((d, i) => (i === k - 1 ? `top ${d[0]}, ` : '') + `front ${d[1]}, right ${d[2]}`).join(' / ')}). What is the total of the numbers on all the faces that cannot be seen (including faces that touch each other and the table)?`,
      bn: `${k}টি সাধারণ ছক্কা ছবির মতো একটার ওপর একটা রাখা। যেসব তল দেখা যাচ্ছে না (একে অপরকে ছোঁয়া তল ও টেবিলে লাগা তলসহ), তাদের সংখ্যার যোগফল কত?`,
      ans, wrong: [vis, 21 * k - vis + 7, ans - 7, 21 * (k - 1)],
      steps: [`প্রতিটি ছক্কার সব তলের যোগফল 21 → ${k}টির মোট ${21 * k}।`, `দেখা যাচ্ছে: ${dice.map((d, i) => (i === k - 1 ? `${d[0]} + ${d[1]} + ${d[2]}` : `${d[1]} + ${d[2]}`)).join(' + ')} = ${vis}।`, 'কেন কাজ করে: প্রতিটি তল হয় দেখা যাচ্ছে নয়তো লুকানো — তাই লুকানো = মোট − দেখা।', `লুকানো = ${21 * k} − ${vis} = ${ans}`, `উত্তর: ${ans}`],
      trick: 'Hidden sum = 21 × (dice) − visible sum — কোনো তল আলাদা করে খুঁজতে হয় না।',
    });
    q.fig = fig;
    return q;
  }
  const top = dice[k - 1][0], ans = 7 - top;
  return mkS({
    en: `${k} standard dice are stacked as shown (top die: top ${dice[k - 1][0]}, front ${dice[k - 1][1]}, right ${dice[k - 1][2]}). What number is on the bottom face of the top die (the face touching the die below)?`,
    bn: `${k}টি সাধারণ ছক্কা ছবির মতো রাখা। সবচেয়ে ওপরের ছক্কার নিচের তলে (যেটা নিচের ছক্কাকে ছুঁয়ে আছে) কোন সংখ্যা?`,
    ans: String(ans), wrong: [String(top), String(7 - dice[k - 1][1]), String(7 - dice[k - 1][2]), ...['1', '2', '3', '4', '5', '6']].filter((x) => x !== String(ans)),
    steps: [`ওপরের ছক্কার ওপরের তলে ${top}।`, 'ওপর আর নিচের তল বিপরীত → যোগফল 7।', 'কেন কাজ করে: সাধারণ ছক্কায় প্রতিটি বিপরীত জোড়ার যোগফল 7 (1–6, 2–5, 3–4)।', `নিচের তল = 7 − ${top} = ${ans}`, `উত্তর ${ans}`],
    trick: 'স্তূপে ছোঁয়া তল = ওপরের ছক্কার bottom = 7 − top।', fig,
  });
}

// ---------- 2. same die in several positions ----------
function positions(nv, minPairs = 1) {
  const S = pick(SYMSETS), lab = shuffle([0, 1, 2, 3, 4, 5]);
  const vs = [];
  for (let g = 0; g < 50 && vs.length < nv; g++) { const v = viewOf(lab, pick(VIEWS)); if (!vs.some((w) => w.join() === v.join())) vs.push(v); }
  if (vs.length < nv) return null;
  // each pair of views should share at least one symbol (classic exam style) when minPairs
  if (minPairs && nv === 2 && !vs[0].some((x) => vs[1].includes(x))) return null;
  const sols = consistent(vs);
  return { S, lab, vs, sols };
}
const vtE = (S, vs) => vs.map((v, i) => `(${i + 1}) top ${S[v[0]]}, front ${S[v[1]]}, right ${S[v[2]]}`).join('; ');
const vtB = (S, vs) => vs.map((v, i) => `(${i + 1}) ওপরে ${S[v[0]]}, সামনে ${S[v[1]]}, ডানে ${S[v[2]]}`).join('; ');
const viewsFig = (S, vs) => cells([vs.map((v, i) => ({ body: drawDie(S[v[0]], S[v[1]], S[v[2]]), cap: `(${i + 1})` }))], 'একই ছক্কার বিভিন্ন অবস্থান');
function oppQ(nv, hard) {
  const D = positions(nv);
  if (!D) return null;
  const { S, vs, sols } = D;
  const ded = deduce(vs, S);
  const cand = shuffle([0, 1, 2, 3, 4, 5]).filter((x) => sols.every((p) => oppIn(p, x) === oppIn(sols[0], x)) && ded.opp.get(x) === oppIn(sols[0], x)).filter((x) => {
    if (!hard) return true;
    // hard: x is shown at most once, so its opposite needs a chain of deductions from other faces
    return vs.filter((v) => v.includes(x)).length <= 1 && ded.steps.length >= 2;
  });
  if (!cand.length) return null;
  const x = cand[0], ans = oppIn(sols[0], x);
  for (const [a, b] of ded.opp) if (oppIn(sols[0], a) !== b) throw new Error('deduction rule produced a wrong pair');
  const rel = ded.upto(x);
  const wrong = [0, 1, 2, 3, 4, 5].filter((s) => s !== ans && s !== x).map((s) => S[s]);
  const seenWith = [...new Set(vs.filter((v) => v.includes(x)).flat())].filter((s) => s !== x);
  const oppEx = [
    'পদ্ধতি — বাদ দেওয়া + সাধারণ তলের নিয়ম: একই ছবিতে একসাথে দেখা দুটি তল সবসময় পাশাপাশি, কখনো বিপরীত নয়।',
    'প্রতিটি তলের 4টি পাশের তল আর ঠিক 1টি বিপরীত তল — তাই 4টি পাশের তল চিনে ফেললে বাকি একটাই বিপরীত।',
    seenWith.length ? `${S[x]}-এর সাথে একসাথে দেখা তল: ${seenWith.map((s) => S[s]).join(', ')} → এরা ${S[x]}-এর পাশের, বিপরীত হতে পারে না।` : `${S[x]} কোনো ছবিতে সরাসরি দেখা যাচ্ছে না, তাই অন্য তলের জোড়া থেকে ধাপে ধাপে এগোতে হবে।`,
    'এরপর নিয়মগুলো ক্রমে লাগাও: (ক) দুই ছবিতে দুটি তল সাধারণ হলে বাকি দুটি বিপরীত; (খ) একটি সাধারণ তল হলে তার থেকে ঘড়ির কাঁটার দিকে পড়ো, একই জায়গার তলগুলো বিপরীত; (গ) দুই জোড়া জানা হলে বাকি দুটি তৃতীয় জোড়া।',
    ...rel,
    `যাচাই: ${S[ans]} কোনো ছবিতে ${S[x]}-এর সাথে একসাথে দেখা যায় না ✓।`,
    `উত্তর: ${S[ans]}`,
  ];
  return withEx(mkS({
    en: `${nv} different positions of the same die are shown — ${vtE(S, vs)}. Which ${/\d/.test(S[0]) ? 'number' : 'letter'} is on the face opposite to ${S[x]}?`,
    bn: `একই ছক্কার ${nv}টি অবস্থান দেখানো হয়েছে — ${vtB(S, vs)}। ${S[x]}-এর বিপরীত তলে কোনটি আছে?`,
    ans: S[ans], wrong: shuffle(wrong),
    steps: [
      'একই ছবিতে একসাথে দেখা দুটি তল কখনো বিপরীত নয় — তারা পাশাপাশি।',
      ...rel,
      `উত্তর ${S[ans]}`,
    ],
    trick: 'আগে X-এর সাথে একসাথে দেখা সব তল কেটে দাও (ওরা পাশাপাশি) — যা বাকি থাকে সেটাই বিপরীত; না মিললে সাধারণ তল থেকে ঘড়ির কাঁটার নিয়ম।',
    fig: viewsFig(S, vs),
  }), oppEx);
}
function adjQ() {
  const D = positions(pick([2, 3]));
  if (!D) return null;
  const { S, vs, sols } = D;
  const fixedPairs = [0, 2, 4].map((d) => [sols[0][d], sols[0][d + 1]]).filter(([a, b]) => sols.every((p) => oppIn(p, a) === b));
  if (!fixedPairs.length) return null;
  const ded = deduce(vs, S);
  const [a, b] = pick(fixedPairs);
  if (ded.opp.get(a) !== b) return null;
  if (Math.random() < 0.5) {
    // which is NOT adjacent to a
    const adjS = [0, 1, 2, 3, 4, 5].filter((s) => s !== a && s !== b);
    return mkS({
      en: `Positions of the same die are shown — ${vtE(S, vs)}. Which ${/\d/.test(S[0]) ? 'number' : 'letter'} can never be adjacent to ${S[a]}?`,
      bn: `একই ছক্কার কয়েকটি অবস্থান দেখানো হয়েছে — ${vtB(S, vs)}। কোনটি কখনোই ${S[a]}-এর পাশের তলে থাকতে পারে না?`,
      ans: S[b], wrong: shuffle(adjS).map((s) => S[s]),
      steps: ['যে তল কখনো পাশে আসতে পারে না সেটা হলো বিপরীত তল — প্রতিটি তলের 4টি প্রতিবেশী, 1টি বিপরীত।', ...ded.upto(a), `তাই ${S[a]}-এর পাশে কখনো আসে না ${S[b]}`, `উত্তর ${S[b]}`],
      trick: '"Not adjacent" = বিপরীত তল খোঁজো; option-এ যে তল X-এর সাথে কোনো ছবিতে একসাথে দেখা যায়, সেটা পাশের — বাদ।',
      fig: viewsFig(S, vs),
    });
  }
  // which pair is opposite
  const others = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (sols.every((p) => oppIn(p, i) !== j)) others.push([i, j]);
  const fmtP = ([i, j]) => `${S[i]} – ${S[j]}`;
  return mkS({
    en: `Positions of the same die are shown — ${vtE(S, vs)}. Which pair of faces lies opposite to each other?`,
    bn: `একই ছক্কার কয়েকটি অবস্থান দেখানো হয়েছে — ${vtB(S, vs)}। নিচের কোন জোড়া পরস্পরের বিপরীত তলে আছে?`,
    ans: fmtP([a, b]), wrong: shuffle(others).map(fmtP),
    steps: ['যে দুটো তল কোনো ছবিতে একসাথে দেখা যায়, তারা বিপরীত হতে পারে না — এমন option আগে বাদ।', ...ded.upto(a), `তাই বিপরীত জোড়া ${fmtP([a, b])}`, `উত্তর ${fmtP([a, b])}`],
    trick: 'Option-এর প্রতিটি জোড়া ছবিতে একসাথে আছে কিনা দেখো — একসাথে থাকলে বাদ; সাধারণত 3টি এভাবেই কাটে।',
    fig: viewsFig(S, vs),
  });
}
function hiddenQ() {
  const D = positions(pick([2, 3]));
  if (!D) return null;
  const { S, vs, sols } = D;
  const ded = deduce(vs, S);
  // choose X (top), Y (front) that appear together in a view; ask right face when not directly shown
  const opts = [];
  for (const v of vs) for (const [X, Y] of [[v[0], v[1]], [v[1], v[0]], [v[0], v[2]], [v[2], v[0]], [v[1], v[2]], [v[2], v[1]]]) {
    const rights = new Set(sols.map((p) => { const vv = VIEWS.find(([t, f]) => p[t] === X && p[f] === Y); return p[vv[2]]; }));
    if (rights.size === 1) opts.push({ X, Y, R: [...rights][0], v });
  }
  const pickO = shuffle(opts).find((o) => !vs.some((w) => w[0] === o.X && w[1] === o.Y));
  if (!pickO) return null;
  const { X, Y, R, v } = pickO;
  const cyc = [v[0], v[2], v[1]], third = v.find((s) => s !== X && s !== Y);
  const direct = cyc[(cyc.indexOf(X) + 1) % 3] === third; // clockwise X → third → Y ?
  if (!direct && ded.opp.get(third) !== R) return null;
  const wrong = [0, 1, 2, 3, 4, 5].filter((s) => s !== R && s !== X && s !== Y).map((s) => S[s]);
  return mkS({
    en: `Positions of the same die are shown — ${vtE(S, vs)}. If ${S[X]} is on top and ${S[Y]} is in front, which ${/\d/.test(S[0]) ? 'number' : 'letter'} will be on the right-hand face?`,
    bn: `একই ছক্কার কয়েকটি অবস্থান দেখানো হয়েছে — ${vtB(S, vs)}। যদি ওপরে ${S[X]} আর সামনে ${S[Y]} থাকে, তাহলে ডান দিকের তলে কোনটি থাকবে?`,
    ans: S[R], wrong: shuffle(wrong),
    steps: [
      'কোণার তিনটি তল ঘড়ির কাঁটার দিকে পড়লে ক্রম সবসময় একই থাকে: ওপর → ডান → সামনে।',
      `যে অবস্থানে ${S[X]} ও ${S[Y]} একসাথে আছে, সেখানে ঘড়ির দিকের ক্রম: ${cyc.map((s) => S[s]).join(' → ')}।`,
      direct ? `চাই ${S[X]} → ? → ${S[Y]} (ওপর → ডান → সামনে); ক্রমে ${S[X]}-এর পরে ${S[third]}, তারপর ${S[Y]} → ডানে ${S[third]}।` : `চাই ${S[X]} → ? → ${S[Y]}; কিন্তু ক্রমে ${S[X]}-এর ঠিক পরেই ${S[Y]} — তাই এটা ${S[X]}–${S[Y]} ধারের অন্য কোণা, সেখানে ${S[third]}-এর বিপরীত তল বসে।`,
      ...(direct ? [] : ded.upto(third).slice(-2)),
      'কেন কাজ করে: ছক্কা ঘোরালে তলগুলোর পারস্পরিক ঘড়ির-দিক ক্রম বদলায় না — শুধু কোন তল কোথায় দেখা যাচ্ছে তা বদলায়।',
      `উত্তর ${S[R]}`,
    ],
    trick: `ওপর-সামনে দেওয়া থাকলে ডান তল = ঘড়ির দিকে ওপরের পরের তল; উল্টো ক্রমে থাকলে সেই তলের বিপরীত।`,
    fig: viewsFig(S, vs),
  });
}

// ---------- 3. nets ----------
const NETS = [
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
];
const NETN = ['1-4-1', '1-4-1', '1-4-1', '1-4-1', '1-4-1', '1-4-1', '2-3-1', '2-3-1', '2-3-1', '2-2-2', '3-3'];
const vadd = (a, b) => a.map((x, i) => x + b[i]), vneg = (a) => a.map((x) => -x);
const dirOf = (v) => DV.findIndex((d) => d.every((x, i) => x === v[i]));
function foldNet(cellsN) { // returns dir index for each cell
  const n = { 0: { nrm: [0, 0, -1], u: [1, 0, 0], v: [0, 1, 0] } }, q = [0];
  while (q.length) {
    const i = q.shift(), [c, r] = cellsN[i], F = n[i];
    cellsN.forEach(([c2, r2], j) => {
      if (n[j]) return;
      if (c2 === c + 1 && r2 === r) n[j] = { nrm: F.u, u: vneg(F.nrm), v: F.v };
      else if (c2 === c - 1 && r2 === r) n[j] = { nrm: vneg(F.u), u: F.nrm, v: F.v };
      else if (r2 === r + 1 && c2 === c) n[j] = { nrm: F.v, v: vneg(F.nrm), u: F.u };
      else if (r2 === r - 1 && c2 === c) n[j] = { nrm: vneg(F.v), v: F.nrm, u: F.u };
      else return;
      q.push(j);
    });
  }
  return cellsN.map((_, i) => dirOf(n[i].nrm));
}
const NETDIRS = NETS.map(foldNet);
if (NETDIRS.some((d) => new Set(d).size !== 6)) throw new Error('bad net');
function randNet() {
  const k = ri(0, NETS.length - 1);
  let cs = NETS[k].map((p) => p.slice());
  const rot = ri(0, 3), mir = Math.random() < 0.5;
  for (let i = 0; i < rot; i++) cs = cs.map(([c, r]) => [-r, c]);
  if (mir) cs = cs.map(([c, r]) => [-c, r]);
  const mc = Math.min(...cs.map((p) => p[0])), mr = Math.min(...cs.map((p) => p[1]));
  cs = cs.map(([c, r]) => [c - mc, r - mr]);
  return { cs, dirs: foldNet(cs), name: NETN[k] };
}
function drawNet(cs, labels, o = {}) {
  const W = Math.max(...cs.map((p) => p[0])) + 1, Hn = Math.max(...cs.map((p) => p[1])) + 1, s = Math.min(84 / W, 84 / Hn);
  const ox = 50 - (W * s) / 2, oy = 50 - (Hn * s) / 2;
  return cs.map(([c, r], i) => `<rect x="${r1(ox + c * s)}" y="${r1(oy + r * s)}" width="${r1(s)}" height="${r1(s)}" fill="var(--c)" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>` + label(ox + c * s + s / 2, oy + r * s + s / 2, labels[i], { size: o.fs || Math.min(18, s * 0.55) })).join('');
}
const netRows = (cs, labels) => { const rows = []; cs.forEach(([c, r], i) => { (rows[r] = rows[r] || []).push([c, labels[i]]); }); return rows.map((rw) => rw.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(' ')).join(' / '); };
function netSetup() {
  const N = randNet(), S = pick(SYMSETS), order = shuffle([0, 1, 2, 3, 4, 5]);
  const labels = order.map((i) => S[i]); // label of cell k = S[order[k]]
  const lab = new Array(6); N.dirs.forEach((d, k) => { lab[d] = order[k]; });
  return { N, S, labels, lab };
}
function netOppQ() {
  const { N, S, labels, lab } = netSetup();
  const k = ri(0, 5), x = lab[N.dirs[k]], ans = oppIn(lab, x);
  // explain with the "skip one" rule when it applies (same row/column, one square between)
  const ci = labels.indexOf(S[x]), ai = labels.indexOf(S[ans]), [c1, r1_] = N.cs[ci], [c2, r2] = N.cs[ai];
  const straight = (c1 === c2 && Math.abs(r1_ - r2) === 2) || (r1_ === r2 && Math.abs(c1 - c2) === 2);
  const fig = cells([[drawNet(N.cs, labels)]], 'ঘনকের খোলা নকশা (net)', { size: 120 });
  const nb = N.cs.map((_, i) => i).filter((i) => Math.abs(N.cs[i][0] - c1) + Math.abs(N.cs[i][1] - r1_) === 1).map((i) => labels[i]);
  return withEx(mkS({
    en: `The open net of a cube is shown (a ${N.name} net, rows: ${netRows(N.cs, labels)}). When it is folded into a cube, which face will be opposite ${S[x]}?`,
    bn: `ছবিতে একটি ঘনকের খোলা নকশা (${N.name} ধরনের net)। ভাঁজ করে ঘনক বানালে ${S[x]}-এর বিপরীত তলে কোনটি থাকবে?`,
    ans: S[ans], wrong: shuffle([0, 1, 2, 3, 4, 5].filter((s) => s !== ans && s !== x)).map((s) => S[s]),
    steps: [
      'নিয়ম 1: একই সারি বা কলামে একটা ঘর বাদ দিয়ে থাকা দুটি ঘর ভাঁজের পর বিপরীত হয়।',
      'নিয়ম 2: পাশাপাশি (ধার ছোঁয়া) দুটি ঘর কখনো বিপরীত হয় না।',
      'কেন কাজ করে: সোজা লাইনের তিনটি ঘর ভাঁজ করলে মাঝেরটা তলা হয়, দুই প্রান্তের দুটো উঠে দুই উল্টো দেয়াল হয় — তাই তারা মুখোমুখি।',
      straight ? `${S[x]} ও ${S[ans]} একই লাইনে, মাঝে একটা ঘর → বিপরীত।` : `${S[x]}-এর পাশের ঘর ও তাদের প্রতিবেশী ঘর বাদ দিলে (ভাঁজ করে মিলিয়ে) বাকি থাকে ${S[ans]} — Z-আকৃতির কোণার জোড়াও বিপরীত হয়।`,
      `উত্তর ${S[ans]}`,
    ],
    trick: 'Net-এ "একটা ঘর ফাঁক রেখে একই লাইনে" = বিপরীত; Z-আকৃতির দুই প্রান্ত = বিপরীত।', fig,
  }), [
    'পদ্ধতি — net-এর "এক ঘর ফাঁক" নিয়ম: খোলা নকশায় একই সারি বা কলামে মাঝে ঠিক একটা ঘর রেখে থাকা দুটি ঘর ভাঁজের পর মুখোমুখি (বিপরীত) হয়।',
    'কেন: সোজা লাইনের তিনটি ঘর ভাঁজ করলে মাঝের ঘরটা মেঝে হয়, আর দুই প্রান্তের ঘর দুটো 90° করে উঠে দুটো উল্টো দেয়াল হয় — তাই তারা মুখোমুখি।',
    'নিয়ম 2: ধার ছোঁয়া (পাশাপাশি) দুটি ঘর কখনো বিপরীত হয় না — ভাঁজের পরেও তারা একটা ধার ভাগ করে।',
    `${S[x]}-এর ধার-ছোঁয়া ঘর: ${nb.join(', ')} → এগুলো বাদ।`,
    straight ? `${S[x]} আর ${S[ans]} একই লাইনে, মাঝে একটা ঘর → নিয়ম 1 অনুযায়ী বিপরীত।` : `${S[x]} আর ${S[ans]} এক লাইনে নেই, কিন্তু Z/সিঁড়ি আকৃতির দুই প্রান্তে — ভাঁজ করলে এরাও মুখোমুখি হয় (বাকি সব তল ${S[x]}-এর পাশে পড়ে)।`,
    `যাচাই: ঘনকের তিন জোড়া বিপরীত তল — ${[0, 2, 4].map((d) => `${S[lab[d]]} ↔ ${S[lab[d + 1]]}`).join(', ')}; এর মধ্যে ${S[x]} ↔ ${S[ans]} আছে ✓।`,
    `উত্তর: ${S[ans]}`,
  ]);
}
function netCubeQ(cannot) {
  const { N, S, labels, lab } = netSetup();
  const valid = new Set(VIEWS.map((v) => viewOf(lab, v).join(',')));
  const goodViews = shuffle(VIEWS).map((v) => viewOf(lab, v));
  const bad = [];
  // impossible: an opposite pair shown together, or mirror-image order (two adjacent faces swapped)
  for (const v of shuffle(goodViews)) { const sw = [v[0], v[2], v[1]]; if (!valid.has(sw.join(',')) && !bad.some((b) => b.join() === sw.join())) bad.push(sw); if (bad.length >= 2) break; }
  for (let g = 0; g < 30 && bad.length < 5; g++) { const a = ri(0, 5), b = oppIn(lab, a), c = pick([0, 1, 2, 3, 4, 5].filter((x) => x !== a && x !== b)); const v = shuffle([a, b, c]); if (!bad.some((w) => w.join() === v.join())) bad.push(v); }
  if (bad.some((v) => valid.has(v.join(',')))) throw new Error('bad view marked invalid');
  const dc = (v) => drawDie(S[v[0]], S[v[1]], S[v[2]]);
  const steps = (ansV) => [
    `ভাঁজ করলে বিপরীত জোড়া: ${[0, 2, 4].map((d) => `${S[lab[d]]} ↔ ${S[lab[d + 1]]}`).join(', ')}।`,
    'বাদ দেওয়ার নিয়ম 1: যে ঘনকে কোনো বিপরীত জোড়া একসাথে দেখা যায়, সেটা অসম্ভব।',
    'বাদ দেওয়ার নিয়ম 2: net-এ যেকোনো কোণায় মেলা তিনটি ঘরের ঘড়ির-দিক ক্রম ঘনকেও একই থাকে — উল্টো ক্রম (mirror) হলে অসম্ভব।',
    'কেন কাজ করে: ভাঁজ করলে কাগজ উল্টায় না, শুধু বাঁকে — তাই কোণার তিন তলের ক্রম বদলায় না, আর মুখোমুখি তল কখনো একসাথে দেখা যায় না।',
    `উত্তর {ans}`.replace('{ans}', ansV),
  ];
  if (!cannot) {
    const right = goodViews[0];
    const q = figq({
      en: `Which cube can be formed by folding the given open net (a ${N.name} net, rows: ${netRows(N.cs, labels)})?`,
      bn: `প্রদত্ত খোলা নকশা (${N.name} net) ভাঁজ করে কোন ঘনকটি তৈরি করা যায়?`,
      problem: [drawNet(N.cs, labels)], right: dc(right), wrong: bad.map(dc), size: 84,
      steps: steps('{ans}'), trick: 'আগে বিপরীত জোড়া বের করো — যে ঘনকে বিপরীত জোড়া পাশাপাশি সেটা সাথে সাথে বাদ; বাকিদের মধ্যে কোণার ক্রম মিলাও।',
    });
    return q;
  }
  const right = bad.find((v) => !valid.has(v.join(',')));
  const goods = [];
  for (const v of goodViews) { if (!goods.some((w) => w.join() === v.join()) && v.join() !== right.join()) goods.push(v); if (goods.length === 3) break; }
  return figq({
    en: `Which cube can NOT be formed by folding the given open net (a ${N.name} net, rows: ${netRows(N.cs, labels)})?`,
    bn: `প্রদত্ত খোলা নকশা (${N.name} net) ভাঁজ করে কোন ঘনকটি তৈরি করা যায় না?`,
    problem: [drawNet(N.cs, labels)], right: dc(right), wrong: goods.map(dc), size: 84,
    steps: steps('{ans}'), trick: 'তিনটি সম্ভব ঘনকের মধ্যে একটা অসম্ভব — বিপরীত জোড়া একসাথে, বা কোণার তিন তলের ক্রম উল্টো।',
  });
}

// ---------- 4. painted cubes ----------
function gridCube(a, b, c, o = {}) {
  const M = isoMap(a, b, c, o.box || 80);
  let s = face([M(0, 0, c), M(a, 0, c), M(a, b, c), M(0, b, c)], o.op?.t ?? 0.12) + face([M(0, b, c), M(a, b, c), M(a, b, 0), M(0, b, 0)], o.op?.f ?? 0.28) + face([M(a, 0, c), M(a, b, c), M(a, b, 0), M(a, 0, 0)], o.op?.r ?? 0.45);
  const ln = (A, B) => `<line x1="${r1(A[0])}" y1="${r1(A[1])}" x2="${r1(B[0])}" y2="${r1(B[1])}" stroke="currentColor" stroke-width="${o.grid ? 1.1 : 0}"${o.dash ? ' stroke-dasharray="3 2"' : ''}/>`;
  if (o.grid) {
    for (let i = 1; i < a; i++) s += ln(M(i, 0, c), M(i, b, c)) + ln(M(i, b, c), M(i, b, 0));
    for (let j = 1; j < b; j++) s += ln(M(0, j, c), M(a, j, c)) + ln(M(a, j, c), M(a, j, 0));
    for (let k = 1; k < c; k++) s += ln(M(0, b, k), M(a, b, k)) + ln(M(a, 0, k), M(a, b, k));
  }
  if (o.labels) for (const [k, t] of Object.entries(o.labels)) { const p = k === 't' ? M(a / 2, b / 2, c) : k === 'f' ? M(a / 2, b, c / 2) : M(a, b / 2, c / 2); s += `<rect x="${r1(p[0] - 7)}" y="${r1(p[1] - 7)}" width="14" height="14" rx="3" fill="var(--paper)" stroke="currentColor" stroke-width="1"/>` + label(p[0], p[1] + 0.5, t, { size: 11 }); }
  return s;
}
function paintCubeQ() {
  const n = ri(3, 10), useCm = Math.random() < 0.4, sz = pick([1, 2, 3, 5]), side = n * sz;
  const k = pick(['3', '2', '1', '0', 'atleast1', 'atmost1', 'two+']);
  const vals = { 3: 8, 2: 12 * (n - 2), 1: 6 * (n - 2) ** 2, 0: (n - 2) ** 3 };
  const ans = k === 'atleast1' ? n ** 3 - vals[0] : k === 'atmost1' ? vals[1] + vals[0] : k === 'two+' ? vals[3] + vals[2] : vals[k];
  if (ans <= 0) return null;
  const qtxt = { 3: ['exactly three faces painted', 'ঠিক তিনটি তল রঙিন'], 2: ['exactly two faces painted', 'ঠিক দুটি তল রঙিন'], 1: ['exactly one face painted', 'ঠিক একটি তল রঙিন'], 0: ['no face painted', 'কোনো তল রঙিন নয়'], atleast1: ['at least one face painted', 'অন্তত একটি তল রঙিন'], atmost1: ['at most one face painted', 'বড়জোর একটি তল রঙিন'], 'two+': ['at least two faces painted', 'অন্তত দুটি তল রঙিন'] }[k];
  const intro = useCm ? [`A cube of side ${side} cm is painted on all faces and cut into small cubes of side ${sz} cm.`, `${side} সেমি বাহুর একটি ঘনকের সব তল রং করে ${sz} সেমি বাহুর ছোট ঘনকে কাটা হলো।`] : [`A cube is painted on all faces and cut into ${n ** 3} identical small cubes.`, `একটি ঘনকের সব তল রং করে ${n ** 3}টি সমান ছোট ঘনকে কাটা হলো।`];
  const q = mk({
    en: `${intro[0]} How many small cubes have ${qtxt[0]}?`, bn: `${intro[1]} কতগুলো ছোট ঘনকের ${qtxt[1]}?`,
    ans, wrong: [12 * (n - 1), 6 * n * n, (n - 1) ** 3, 6 * (n - 1) ** 2, vals[2], vals[1], vals[0], n ** 3 - ans].filter((x) => x !== ans),
    steps: [
      `প্রতি ধারে ছোট ঘনক n = ${useCm ? `${side} ÷ ${sz} = ` : `∛${n ** 3} = `}${n}।`,
      `কোণা (3 তল রং) = 8; ধারের মাঝ (2 তল) = 12(n − 2) = ${vals[2]}; তলের মাঝ (1 তল) = 6(n − 2)² = ${vals[1]}; ভেতরের (0 তল) = (n − 2)³ = ${vals[0]}।`,
      'কেন কাজ করে: কোণার ঘনক তিন তলে, ধারের মাঝের ঘনক দুই তলে, তলের মাঝের ঘনক এক তলে বাইরে মুখ করে; ভেতরের কোর (n − 2)³ পুরো ঢাকা।',
      ...(k.length > 1 ? [`${qtxt[1]} = ${k === 'atleast1' ? `${n ** 3} − ${vals[0]}` : k === 'atmost1' ? `${vals[1]} + ${vals[0]}` : `8 + ${vals[2]}`} = ${ans}।`] : []),
      `যাচাই: 8 + ${vals[2]} + ${vals[1]} + ${vals[0]} = ${n ** 3} ✓ → উত্তর ${ans}`,
    ],
    trick: 'n বের করো, তারপর 8 / 12(n−2) / 6(n−2)² / (n−2)³ — চারটির যোগফল n³ দিয়ে যাচাই।',
  });
  q.fig = cells([[gridCube(n, n, n, { grid: n <= 8 })]], 'রং করা ঘনক কাটা', { size: 120 });
  return withEx(q, [
    `পদ্ধতি — অবস্থান ধরে ভাগ (কোণা / ধার / তল / ভেতর): প্রথমে n বের করো = প্রতি ধারে কয়টি ছোট ঘনক। এখানে n = ${useCm ? `${side} ÷ ${sz}` : `∛${n ** 3}`} = ${n}।`,
    'কোণার ঘনক (3 তল রং): বড় ঘনকের 8টি কোণা, প্রতিটিতে ঠিক 1টি ছোট ঘনক, যে তিনটি বাইরের তল ছোঁয় → সবসময় 8।',
    `ধারের মাঝের ঘনক (2 তল রং): বড় ঘনকের 12টি ধার; প্রতিটি ধারে n টি ছোট ঘনক, তার দুই প্রান্তের 2টি কোণা আগেই গোনা → প্রতি ধারে n − 2। মোট 12(n − 2) = 12 × ${n - 2} = ${vals[2]}।`,
    `তলের মাঝের ঘনক (1 তল রং): বড় ঘনকের 6টি তল; প্রতিটি তলে n × n ঘনক, চারপাশের ধারের সারি বাদ দিলে (n − 2) × (n − 2)। মোট 6(n − 2)² = 6 × ${(n - 2) ** 2} = ${vals[1]}।`,
    `ভেতরের ঘনক (0 তল রং): বাইরের এক স্তর চারদিক থেকে খুলে নিলে ভেতরে (n − 2) × (n − 2) × (n − 2) কোর থাকে → (n − 2)³ = ${vals[0]}।`,
    k.length > 1 ? `প্রশ্ন চাইছে "${qtxt[1]}" → ${k === 'atleast1' ? `মোট − 0-তল = ${n ** 3} − ${vals[0]}` : k === 'atmost1' ? `1-তল + 0-তল = ${vals[1]} + ${vals[0]}` : `3-তল + 2-তল = 8 + ${vals[2]}`} = ${ans}।` : `প্রশ্ন চাইছে "${qtxt[1]}" → ওপরের হিসাব থেকে সরাসরি ${ans}।`,
    `যাচাই: 8 + ${vals[2]} + ${vals[1]} + ${vals[0]} = ${n ** 3} = n³ — সব ছোট ঘনক ঠিক একটা দলে পড়েছে ✓।`,
    `উত্তর: ${ans}`,
  ]);
}
function paintCuboidQ() {
  const [a, b, c] = shuffle([ri(2, 6), ri(3, 7), ri(2, 5)]);
  if (a === b && b === c) return null;
  const v3 = 8, v2 = 4 * ((a - 2) + (b - 2) + (c - 2)), v1 = 2 * ((a - 2) * (b - 2) + (b - 2) * (c - 2) + (a - 2) * (c - 2)), v0 = (a - 2) * (b - 2) * (c - 2);
  if ([a, b, c].some((x) => x < 2)) return null;
  const k = pick(['2', '1', '0', '3']), vals = { 3: v3, 2: v2, 1: v1, 0: v0 }, ans = vals[k];
  if (ans <= 0) return null;
  const tx = { 3: ['three faces', 'তিনটি তল'], 2: ['exactly two faces', 'ঠিক দুটি তল'], 1: ['exactly one face', 'ঠিক একটি তল'], 0: ['no face', 'কোনো তল নয়'] }[k];
  const q = mk({
    en: `A cuboid of size ${a} × ${b} × ${c} (in units) is painted on all its faces and cut into 1 × 1 × 1 cubes. How many cubes have ${tx[0]} painted?`,
    bn: `${a} × ${b} × ${c} মাপের একটি আয়তঘনের সব তল রং করে 1 × 1 × 1 ঘনকে কাটা হলো। কতগুলো ঘনকের ${tx[1]} রঙিন?`,
    ans, wrong: [v2, v1, v0, a * b * c - ans, 4 * (a + b + c - 6) + 4, 2 * (a * b + b * c + c * a)].filter((x) => x !== ans),
    steps: [
      `মোট ঘনক = ${a} × ${b} × ${c} = ${a * b * c}।`,
      `2 তল = 4[(a − 2) + (b − 2) + (c − 2)] = 4 × ${a + b + c - 6} = ${v2} (প্রতি দিকের 4টি ধারে মাঝের ঘনক)।`,
      `1 তল = 2[(a − 2)(b − 2) + (b − 2)(c − 2) + (c − 2)(a − 2)] = ${v1}; 0 তল = (a − 2)(b − 2)(c − 2) = ${v0}; 3 তল = 8।`,
      'কেন কাজ করে: ঘনকের মতোই — কোণা, ধার, তলের মাঝ, ভেতর; শুধু তিন দিকের মাপ আলাদা বলে প্রতিটি দিক আলাদা হিসাব।',
      `যাচাই: 8 + ${v2} + ${v1} + ${v0} = ${a * b * c} ✓ → উত্তর ${ans}`,
    ],
    trick: 'প্রতিটি মাপ থেকে 2 বাদ দাও (কোণা দুটো) — তারপর ধার: 4 × যোগফল, তল: 2 × জোড়ায় গুণফলের যোগ, ভেতর: গুণফল।',
  });
  q.fig = cells([[gridCube(a, b, c, { grid: true })]], 'রং করা আয়তঘন', { size: 120 });
  return q;
}
const COLB = { R: 'লাল', G: 'সবুজ', B: 'নীল', Y: 'হলুদ', K: 'কালো' }, COLE = { R: 'red', G: 'green', B: 'blue', Y: 'yellow', K: 'black' };
function paintColorQ() {
  const n = ri(3, 6), pat = ri(0, 4);
  let col; // dir -> colour letter or null (0 U 1 D 2 F 3 B 4 R 5 L)
  let desc;
  const cs = shuffle(['R', 'G', 'B', 'Y', 'K']);
  if (pat === 0) { col = [cs[0], cs[0], cs[1], cs[1], cs[2], cs[2]]; desc = [`each pair of opposite faces has one colour: top-bottom ${COLE[cs[0]]}, front-back ${COLE[cs[1]]}, right-left ${COLE[cs[2]]}`, `প্রতি বিপরীত জোড়া এক রং: ওপর-নিচ ${COLB[cs[0]]}, সামনে-পেছন ${COLB[cs[1]]}, ডান-বাঁ ${COLB[cs[2]]}`]; }
  else if (pat === 1) { col = [cs[0], cs[0], cs[1], cs[1], cs[2], null]; desc = [`top and bottom ${COLE[cs[0]]}, front and back ${COLE[cs[1]]}, right face ${COLE[cs[2]]} and the left face unpainted`, `ওপর-নিচ ${COLB[cs[0]]}, সামনে-পেছন ${COLB[cs[1]]}, ডান তল ${COLB[cs[2]]}, বাঁ তল রং করা হয়নি`]; }
  else if (pat === 2) { col = [cs[0], cs[1], cs[0], cs[1], cs[0], cs[1]]; desc = [`the three faces meeting at the top-front-right corner are ${COLE[cs[0]]} and the other three faces are ${COLE[cs[1]]}`, `ওপর-সামনে-ডান কোণায় মেলা তিনটি তল ${COLB[cs[0]]}, বাকি তিনটি ${COLB[cs[1]]}`]; }
  else if (pat === 3) { col = [null, null, cs[0], cs[0], cs[0], cs[0]]; desc = [`the four side faces are ${COLE[cs[0]]}; top and bottom are unpainted`, `চারটি পাশের তল ${COLB[cs[0]]}; ওপর ও নিচ রং করা হয়নি`]; }
  else { col = [cs[0], cs[1], cs[2], cs[2], cs[0], cs[1]]; desc = [`top and right ${COLE[cs[0]]}, bottom and left ${COLE[cs[1]]}, front and back ${COLE[cs[2]]}`, `ওপর ও ডান ${COLB[cs[0]]}, নিচ ও বাঁ ${COLB[cs[1]]}, সামনে ও পেছন ${COLB[cs[2]]}`]; }
  const cubes = [];
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
    const f = [];
    if (z === n - 1 && col[0]) f.push(col[0]); if (z === 0 && col[1]) f.push(col[1]);
    if (y === n - 1 && col[2]) f.push(col[2]); if (y === 0 && col[3]) f.push(col[3]);
    if (x === n - 1 && col[4]) f.push(col[4]); if (x === 0 && col[5]) f.push(col[5]);
    cubes.push(f);
  }
  const used = [...new Set(col.filter(Boolean))];
  const Qs = [
    { f: (c) => c.length === 0, en: 'no painted face', bn: 'কোনো রং নেই' },
    { f: (c) => c.length > 0 && new Set(c).size === 1, en: 'only one colour (on one or more faces)', bn: 'শুধু একটি রং (এক বা একাধিক তলে)' },
    { f: (c) => c.length === 2, en: 'exactly two painted faces', bn: 'ঠিক দুটি রঙিন তল' },
    ...used.map((u) => ({ f: (c) => c.includes(u), en: `at least one ${COLE[u]} face`, bn: `অন্তত একটি ${COLB[u]} তল` })),
    ...used.flatMap((u, i) => used.slice(i + 1).map((w) => ({ f: (c) => c.includes(u) && c.includes(w), en: `both ${COLE[u]} and ${COLE[w]} faces`, bn: `${COLB[u]} ও ${COLB[w]} দুটো রঙই` }))),
    { f: (c) => new Set(c).size === 3, en: 'three different colours', bn: 'তিনটি আলাদা রং' },
  ];
  const Q = pick(Qs), ans = cubes.filter(Q.f).length;
  if (ans <= 0) return null;
  const byN = [0, 1, 2, 3].map((m) => cubes.filter((c) => c.length === m).length);
  const q = mk({
    en: `A cube is painted so that ${desc[0]}. It is then cut into ${n ** 3} identical cubes. How many small cubes have ${Q.en}?`,
    bn: `একটি ঘনক এভাবে রং করা হলো: ${desc[1]}। তারপর ${n ** 3}টি সমান ছোট ঘনকে কাটা হলো। কতগুলো ছোট ঘনকে ${Q.bn}?`,
    ans, wrong: [ans + n - 2, ans + 4, Math.abs(ans - (n - 2)), 8, (n - 2) ** 3, 4 * (n - 2), ans * 2].filter((x) => x !== ans),
    steps: [
      `n = ${n}; প্রতিটি ছোট ঘনক কোন কোন বড় তলের গায়ে আছে দেখো — কোণায় 3টি, ধারে 2টি, তলের মাঝে 1টি বড় তল।`,
      ...(col.includes(null) ? ['রং না করা বড় তল ছুঁয়ে থাকলে সেই তলে রং আসে না — তাই সেই দিকের কোণা/ধার এক ধাপ কম রঙিন।'] : []),
      `রঙিন তলের সংখ্যা অনুযায়ী: 0 তল ${byN[0]}, 1 তল ${byN[1]}, 2 তল ${byN[2]}, 3 তল ${byN[3]}।`,
      `কেন কাজ করে: প্রতিটি ছোট ঘনকের রং = সে যে বড় তলগুলো ছোঁয় তাদের রং — তাই "কোন কোন বড় তল ছোঁয়" দেখে সব প্রশ্নের উত্তর গোনা যায়।`,
      `শর্ত "${Q.bn}" মেলে এমন ঘনক গুনলে = ${ans}`,
      `উত্তর: ${ans}`,
    ],
    trick: 'দুটো রং একসাথে চাইলে সেই দুই রঙের বড় তল যেখানে মেলে সেই ধার(গুলো) খোঁজো — প্রতি ধারে n টি ঘনক (কোণাসহ)।',
  });
  const L = { t: col[0] || '–', f: col[2] || '–', r: col[4] || '–' };
  q.fig = cells([[gridCube(n, n, n, { grid: true, labels: L })]], 'রঙিন ঘনক (তলের অক্ষর = রঙের আদ্যক্ষর)', { size: 120 });
  return q;
}
function cutsQ() {
  const mode = ri(0, 2);
  if (mode === 0) {
    const m = ri(2, 6), N = m ** 3;
    const q = mk({
      en: `What is the minimum number of straight cuts needed to cut a cube into ${N} identical smaller cubes (pieces are not rearranged between cuts)?`,
      bn: `একটি ঘনককে ${N}টি সমান ছোট ঘনকে কাটতে সবচেয়ে কম কতগুলো সোজা কাট লাগবে (কাটার মাঝে টুকরো সরানো যাবে না)?`,
      ans: 3 * (m - 1), wrong: [m - 1, 3 * m, N - 1, m * m, 2 * (m - 1)],
      steps: [`${N} = ${m}³ → প্রতিটি দিকে ${m}টি ভাগ।`, `এক দিকে ${m} ভাগ করতে ${m - 1}টি কাট লাগে (কাট = ভাগ − 1)।`, 'কেন কাজ করে: প্রতিটি কাট এক দিকে শুধু একটা নতুন ভাগ যোগ করে; তিন দিক স্বাধীন।', `মোট = 3 × ${m - 1} = ${3 * (m - 1)}`, `উত্তর: ${3 * (m - 1)}`],
      trick: 'n³ সমান টুকরো ⇒ 3(n − 1) কাট।',
    });
    q.fig = cells([[gridCube(m, m, m, { grid: true, dash: true })]], 'ঘনক কাটা', { size: 120 });
    return q;
  }
  if (mode === 1) {
    const k = ri(3, 12), a = Math.floor(k / 3) + (k % 3 > 0 ? 1 : 0), b = Math.floor(k / 3) + (k % 3 > 1 ? 1 : 0), c = Math.floor(k / 3);
    const ans = (a + 1) * (b + 1) * (c + 1);
    const q = mk({
      en: `What is the maximum number of identical pieces a cube can be cut into with ${k} straight cuts (pieces not rearranged)?`,
      bn: `${k}টি সোজা কাটে (টুকরো না সরিয়ে) একটি ঘনককে সবচেয়ে বেশি কতগুলো সমান টুকরো করা যায়?`,
      ans, wrong: [k + 1, (k + 1) * 2, 2 ** k > 500 ? ans + 6 : 2 ** k, (Math.floor(k / 2) + 1) * (Math.ceil(k / 2) + 1), ans - (c + 1)],
      steps: [`${k}টি কাট তিন দিকে যতটা সম্ভব সমানভাবে ভাগ করো: ${a} + ${b} + ${c}।`, `প্রতিটি দিকে ভাগ = কাট + 1: ${a + 1}, ${b + 1}, ${c + 1}।`, 'কেন কাজ করে: গুণফল (a + 1)(b + 1)(c + 1) সবচেয়ে বড় হয় যখন সংখ্যাগুলো যত কাছাকাছি সম্ভব।', `টুকরো = ${a + 1} × ${b + 1} × ${c + 1} = ${ans}`, `উত্তর: ${ans}`],
      trick: 'কাট তিন ভাগে সমান করে ভাগ করো, প্রতিটিতে 1 যোগ করে গুণ।',
    });
    q.fig = cells([[gridCube(a + 1, b + 1, c + 1, { grid: true, dash: true })]], 'কাটের পরিকল্পনা', { size: 120 });
    return q;
  }
  const [a, b, c] = [ri(2, 6), ri(2, 6), ri(2, 5)];
  const ans = a + b + c - 3;
  const q = mk({
    en: `A cuboid of ${a} × ${b} × ${c} cm is to be cut into 1 cm cubes. What is the minimum number of straight cuts needed (no rearranging)?`,
    bn: `${a} × ${b} × ${c} সেমি আয়তঘনকে 1 সেমি ঘনকে কাটতে (টুকরো না সরিয়ে) সবচেয়ে কম কতগুলো কাট লাগবে?`,
    ans, wrong: [a * b * c - 1, a + b + c, 3 * (Math.max(a, b, c) - 1), ans + 3],
    steps: [`প্রতিটি দিকে কাট = মাপ − 1: ${a - 1}, ${b - 1}, ${c - 1}।`, 'কেন কাজ করে: একটা সোজা কাট শুধু এক দিকে একটি নতুন ভাগ তৈরি করে।', `মোট = ${a - 1} + ${b - 1} + ${c - 1} = ${ans}`, `উত্তর: ${ans}`],
    trick: 'Cuts = (a − 1) + (b − 1) + (c − 1) = a + b + c − 3।',
  });
  q.fig = cells([[gridCube(a, b, c, { grid: true, dash: true })]], 'আয়তঘন কাটা', { size: 120 });
  return q;
}

// ---------- 5. stacks of cubes ----------
function heightMap() {
  const nx = ri(2, 4), ny = ri(2, 4), H = Array.from({ length: nx }, () => new Array(ny).fill(0));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const lim = Math.min(i ? H[i - 1][j] : 4, j ? H[i][j - 1] : 4);
    H[i][j] = i + j === 0 ? ri(2, 4) : ri(0, lim);
  }
  return { nx, ny, H };
}
function drawStack(H, nx, ny) {
  const hm = Math.max(...H.flat()), M = isoMap(nx, ny, hm, 84);
  const list = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < H[i][j]; k++) list.push([i, j, k]);
  list.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]) || p[2] - q[2]);
  return list.map(([i, j, k]) => cubeFaces(M, i, j, k)).join('');
}
function stackQ(complete) {
  const { nx, ny, H } = heightMap(), tot = H.flat().reduce((s, x) => s + x, 0), hm = Math.max(...H.flat());
  if (tot < 5) return null;
  const visibleTops = H.flat().filter((x) => x > 0).length;
  const fig = cells([[drawStack(H, nx, ny)]], 'ঘনকের স্তূপ', { size: 130 });
  if (!complete) {
    const q = mk({
      en: `How many cubes are there in the stack shown (on a ${nx} × ${ny} base, ${visibleTops} columns, tallest column ${hm} cubes)? Assume every cube rests on a cube or on the floor.`,
      bn: `ছবির স্তূপে (ভিত্তি ${nx} × ${ny}, সবচেয়ে উঁচু স্তম্ভে ${hm}টি) মোট কতগুলো ঘনক আছে? ধরে নাও প্রতিটি ঘনক নিচের ঘনক বা মেঝের ওপর বসানো।`,
      ans: tot, wrong: [visibleTops, tot - (hm - 1), tot + 2, tot - 1, nx * ny * hm],
      steps: ['স্তম্ভ ধরে গোনো: প্রতিটি ওপরের তল একটা স্তম্ভ, তার উচ্চতা = সেই স্তম্ভের ঘনক।', `উচ্চতাগুলো (পেছন থেকে সামনে): ${H.map((r) => r.join(', ')).join(' | ')}।`, 'কেন কাজ করে: কোনো ঘনক ঝুলে থাকতে পারে না — তাই একটা ওপরের ঘনক দেখা গেলে তার নিচের সব ঘনক (লুকানো হলেও) আছে।', `মোট = ${tot}`, `উত্তর: ${tot}`],
      trick: 'সারি/স্তম্ভ ধরে উচ্চতা লেখো, তারপর যোগ — লুকানো নিচের ঘনক ভুলবে না।',
    });
    q.fig = fig;
    return q;
  }
  const cube = Math.random() < 0.5, side = Math.max(nx, ny, hm);
  const full = cube ? side ** 3 : nx * ny * hm, ans = full - tot;
  if (ans <= 0) return null;
  const q = mk({
    en: cube ? `What is the minimum number of cubes to be added to the stack shown (base ${nx} × ${ny}, ${visibleTops} columns, tallest ${hm}) to make it a solid cube?` : `How many more cubes are needed to turn the stack shown (${visibleTops} columns) into a solid cuboid of ${nx} × ${ny} × ${hm}?`,
    bn: cube ? `ছবির স্তূপটিকে (ভিত্তি ${nx} × ${ny}) একটি নিরেট ঘনক বানাতে সবচেয়ে কম আর কতগুলো ঘনক লাগবে?` : `ছবির স্তূপটিকে ${nx} × ${ny} × ${hm} মাপের নিরেট আয়তঘন বানাতে আর কতগুলো ঘনক লাগবে?`,
    ans, wrong: [full, tot, ans + 1, ans - 2, (cube ? nx * ny * hm : side ** 3) - tot],
    steps: [`স্তূপে আছে: ${H.map((r) => r.join(' + ')).join(' + ')} = ${tot}টি ঘনক।`, cube ? `সবচেয়ে বড় মাপ ${side} → ছোটতম ঘনক ${side} × ${side} × ${side} = ${full}।` : `আয়তঘন = ${nx} × ${ny} × ${hm} = ${full}।`, 'কেন কাজ করে: যে ঘনক আছে সেগুলো সরানো যায় না, তাই সবচেয়ে কম যোগ = পুরো আকারের ঘনক − এখনকার ঘনক।', `দরকার = ${full} − ${tot} = ${ans}`, `উত্তর: ${ans}`],
    trick: 'আগে স্তূপ গোনো, তারপর লক্ষ্য আকার (দৈর্ঘ্য × প্রস্থ × উচ্চতা) থেকে বাদ।',
  });
  q.fig = fig;
  return q;
}

// ---------- types ----------
const types = [
  { id: 'stdopp', lvl: 1, bn: 'সাধারণ ছক্কা (বিপরীত তলের যোগফল 7)', gen: stdOppQ },
  { id: 'opp2', lvl: 1, bn: 'দুই অবস্থান থেকে বিপরীত তল', gen: () => retry(() => oppQ(2, false)) },
  { id: 'netopp', lvl: 1, bn: 'খোলা নকশা (net) থেকে বিপরীত তল', gen: netOppQ },
  { id: 'paintcube', lvl: 1, bn: 'রং করা ঘনক কাটা (3/2/1/0 তল)', gen: () => retry(paintCubeQ) },
  { id: 'opp3', lvl: 2, bn: 'তিন/চার অবস্থান থেকে বিপরীত তল', gen: () => retry(() => oppQ(pick([3, 4]), false)) },
  { id: 'adj', lvl: 2, bn: 'পাশের/বিপরীত জোড়া চেনা', gen: () => retry(adjQ) },
  { id: 'tower', lvl: 2, bn: 'ছক্কার স্তূপ — লুকানো তল', gen: towerQ },
  { id: 'netcube', lvl: 2, bn: 'net ভাঁজ করে কোন ঘনক হবে', gen: () => netCubeQ(false) },
  { id: 'paintcuboid', lvl: 2, bn: 'রং করা আয়তঘন কাটা', gen: () => retry(paintCuboidQ) },
  { id: 'cuts', lvl: 2, bn: 'ন্যূনতম কাট / সর্বোচ্চ টুকরো', gen: cutsQ },
  { id: 'stack', lvl: 2, bn: 'স্তূপে ঘনক গোনা', gen: () => retry(() => stackQ(false)) },
  { id: 'hidden', lvl: 3, bn: 'ওপর-সামনে দেওয়া — ডান তল কোনটি', gen: () => retry(hiddenQ) },
  { id: 'netnot', lvl: 3, bn: 'net থেকে কোন ঘনক হবে না', gen: () => netCubeQ(true) },
  { id: 'paintcolor', lvl: 3, bn: 'ভিন্ন রঙে রং করা ঘনক', gen: () => retry(paintColorQ) },
  { id: 'opphard', lvl: 3, bn: 'সব অবস্থান মিলিয়ে বিপরীত তল (কঠিন)', gen: () => retry(() => oppQ(3, true)) },
  { id: 'stackfill', lvl: 3, bn: 'স্তূপ পূর্ণ করতে আর কত ঘনক', gen: () => retry(() => stackQ(true)) },
];
const TY = Object.fromEntries(types.map((t) => [t.id, t]));
const exOf = (id, seed) => seeded(seed, () => { const g = TY[id].gen(); const ot = g.opts[0].startsWith('(') ? '' : ` (বিকল্প: ${g.opts.join(' / ')})`; return { q: g.bn + ot, steps: g.steps, fig: g.fig }; });

// ---------- lesson figures ----------
const netCross = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
const lfigNet = cells([[{ body: drawNet(netCross, ['1', '2', '3', '4', '5', '6']), cap: 'net' }, { body: drawDie('1', '3', '4'), cap: 'ভাঁজের পর' }]], 'খোলা নকশা ও ভাঁজ করা ঘনক', { size: 110 });
const lfigStd = cells([[{ body: drawDie(1, 2, 3, { pips: true }), cap: '1–6, 2–5, 3–4' }]], 'সাধারণ ছক্কা', { size: 110 });
const lfigPaint = cells([[{ body: gridCube(4, 4, 4, { grid: true }), cap: 'n = 4' }]], 'রং করা ঘনক', { size: 120 });

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: ছক্কা ও ঘনকের তল', lvl: 1, drill: ['stdopp', 'opp2'],
    points: [
      'ঘনকের 6টি তল, 3 জোড়া বিপরীত (মুখোমুখি) তল; প্রতিটি তলের 4টি পাশের তল আর 1টি বিপরীত তল।',
      'একটা ছবিতে ঘনকের সবচেয়ে বেশি 3টি তল দেখা যায় — ওপর, সামনে, ডান — তারা এক কোণায় মেলে, তাই পরস্পর পাশাপাশি।',
      'সবচেয়ে বড় নিয়ম: একসাথে দেখা দুটি তল কখনো বিপরীত নয়।',
      'কেন কাজ করে: মুখোমুখি দুটি তলের মাঝে পুরো ঘনক — এক দিক থেকে তাকিয়ে দুটোকে একসাথে দেখা অসম্ভব।',
      'সাধারণ (standard) ছক্কা: বিপরীত তলের যোগফল 7 (1–6, 2–5, 3–4)। প্রশ্নে "standard" না বললে এটা ধরবে না।',
      'ছোট উদাহরণ: সাধারণ ছক্কার ওপরে 2 থাকলে নিচে 7 − 2 = 5।',
    ],
    formula: ['Faces seen together ⇒ adjacent (never opposite)', 'Each face: 4 adjacent faces + 1 opposite face', 'Standard die: opposite faces sum to 7 (1–6, 2–5, 3–4)', 'Standard die: bottom = 7 − top; hidden sum = 21 − visible sum', 'Two common faces in two positions ⇒ the remaining two faces are opposite'],
    fig: lfigStd,
    explain: [
      'ছক্কা বা ঘনকের প্রশ্নের মূল ভিত্তি দুটো সত্য। এক: ঘনকের 6টি তল তিন জোড়ায় মুখোমুখি (বিপরীত) — ওপর ↔ নিচ, সামনে ↔ পেছন, ডান ↔ বাঁ। দুই: ঘনকটা যেভাবেই রাখো, একবারে সবচেয়ে বেশি 3টি তল দেখা যায়, আর সেই তিনটি একটা কোণায় মেলে।',
      'পদগুলো: "পাশের তল (adjacent)" মানে যে দুটো তল একটা ধার ভাগ করে; "বিপরীত তল (opposite)" মানে যে দুটো তল কখনো ছোঁয় না, মাঝে পুরো ঘনক। প্রতিটি তলের 4টি পাশের তল আর ঠিক 1টি বিপরীত তল (4 + 1 + নিজে = 6)।',
      'নিয়ম 1 (সবচেয়ে বড় নিয়ম): একই ছবিতে একসাথে দেখা দুটি তল কখনো বিপরীত নয়। কেন: মুখোমুখি দুই তলের মাঝে পুরো ঘনকটা থাকে — এক দিক থেকে তাকিয়ে দুটোকে একসাথে দেখা অসম্ভব।',
      'নিয়ম 2 (standard die): প্রশ্নে "standard / সাধারণ ছক্কা" বললে বিপরীত তলের যোগফল 7 — 1 ↔ 6, 2 ↔ 5, 3 ↔ 4। তাই নিচ = 7 − ওপর। আর ছয় তলের মোট 1 + 2 + … + 6 = 21, তাই লুকানো তলের যোগফল = 21 − দেখা তলের যোগফল।',
      'নিয়ম 3 (দুটি সাধারণ তল): একই ছক্কার দুটি ছবিতে যদি দুটি তল একই থাকে, তাহলে দুই ছবির বাকি দুটি তল পরস্পর বিপরীত। কেন: দুটি নির্দিষ্ট তলের (ধরো A ও C) দুজনেরই পাশে আছে এমন তল ঠিক দুটি — আর তারা ঘনকের দুই উল্টো দিকে।',
      'পুরো উদাহরণ (নিচের প্রথম উদাহরণের ছবি দেখো): ছবি (1)-এ ওপরে A, সামনে B, ডানে C। ছবি (2)-এ ওপরে A, সামনে C, ডানে D। প্রশ্ন: B-এর বিপরীত কোনটি?',
      'পদ্ধতি — নিয়ম 3: দুই ছবিতে সাধারণ তল A ও C (দুটি)। তাহলে বাকি দুটি — ছবি (1)-এর B আর ছবি (2)-এর D — বিপরীত। ধাপে ধাপে: ছবি (1) থেকে B-এর পাশে A, C; ছবি (2) থেকে D-এর পাশে A, C। B আর D কোনো ছবিতে একসাথে নেই। আর A, C দুজনেরই পাশে থাকা দুই তল B, D মুখোমুখি।',
      'যাচাই: ছবি (1)-কে খাড়া অক্ষে ঘোরাও যাতে ডানের C সামনে আসে — তখন আগের সামনের B চলে যায় বাঁ দিকে, আর পেছনের তল আসে ডানে। ছবি (2)-এ ডানে D, তাই পেছনের তল ছিল D — অর্থাৎ B (সামনে) ↔ D (পেছনে) সত্যিই বিপরীত ✓।',
    ],
    exs: [
      { q: 'একই ছক্কার দুটি অবস্থান: (1) ওপরে A, সামনে B, ডানে C; (2) ওপরে A, সামনে C, ডানে D। B-এর বিপরীত তলে কোনটি?', fig: cells([[{ body: drawDie('A', 'B', 'C'), cap: '(1)' }, { body: drawDie('A', 'C', 'D'), cap: '(2)' }]], 'একই ছক্কার দুটি অবস্থান'), steps: ['পদ্ধতি: দুটি সাধারণ তলের নিয়ম (নিয়ম 3)', 'দুই ছবিতেই আছে A ও C — দুটি সাধারণ তল', 'বাকি তল: ছবি (1)-এ B, ছবি (2)-এ D', 'নিয়ম: দুটি সাধারণ তল থাকলে বাকি দুটি বিপরীত → B ↔ D', 'যাচাই: B ও D কোনো ছবিতে একসাথে নেই; B-এর সাথে দেখা A, C তাই পাশের ✓', 'উত্তর D'] },
      { q: 'ছবির সাধারণ ছক্কায় ওপরে 1, সামনে 2, ডানে 3। নিচের তলে কোন সংখ্যা, আর লুকানো তিন তলের যোগফল কত?', fig: lfigStd, steps: ['পদ্ধতি: standard die — বিপরীত তলের যোগফল 7', 'নিচ = 7 − ওপর = 7 − 1 = 6', 'লুকানো তিন তল = ওপর, সামনে, ডানের বিপরীত: 6, 5, 4', 'যোগফল = 6 + 5 + 4 = 15', 'যাচাই: 21 − (1 + 2 + 3) = 21 − 6 = 15 ✓'] },
      exOf('stdopp', 3), exOf('opp2', 4),
    ],
  },
  {
    t: 'বিপরীত তল বের করার নিয়ম (একাধিক অবস্থান)', lvl: 2, drill: ['opp2', 'opp3', 'adj'],
    points: [
      'নিয়ম 1 (বাদ দেওয়া): X-এর সাথে একসাথে দেখা সব তল X-এর পাশের — 4টি পাশের তল জানা হলে বাকিটা বিপরীত।',
      'নিয়ম 2 (দুটি সাধারণ তল): দুই অবস্থানে দুটি তল একই থাকলে বাকি দুটি তল পরস্পর বিপরীত।',
      'নিয়ম 3 (একটি সাধারণ তল — ঘড়ির কাঁটা): সাধারণ তল থেকে শুরু করে ঘড়ির দিকে পড়ো (ওপর → ডান → সামনে); দুই অবস্থানে একই জায়গার তলগুলো বিপরীত।',
      'কেন কাজ করে (নিয়ম 3): সাধারণ তল C-এর চারপাশে 4টি পাশের তল একটা নির্দিষ্ট চক্রে থাকে; দুই ছবিতে আলাদা দুটো জোড়া দেখা গেলে তারা চক্রের দুই উল্টো দিকে — তাই মুখোমুখি।',
      'নিয়ম 4: দুই জোড়া বিপরীত জানা থাকলে বাকি দুটি তল তৃতীয় জোড়া।',
      'ফাঁদ: number die দেখলেই 7-এর নিয়ম লাগানো — শুধু "standard die" বললে।',
    ],
    formula: ['Rule 1: faces seen with X are adjacent to X; the one left over is opposite', 'Rule 2: two common faces ⇒ remaining two faces opposite', 'Rule 3: one common face ⇒ read clockwise from it; faces in the same place are opposite', 'Rule 4: two opposite pairs known ⇒ last two faces form the third pair'],
    explain: [
      'পাঠ 1-এ শিখেছি একসাথে দেখা তল কখনো বিপরীত নয়, আর দুটি সাধারণ তল থাকলে বাকি দুটি বিপরীত। এবার তিন-চারটি অবস্থান থেকে সব বিপরীত জোড়া বের করার পুরো পদ্ধতি।',
      'ধাপ 1 (বাদ দেওয়া): X যে যে ছবিতে আছে, সেখানে X-এর সাথে দেখা সব তল লিখে ফেলো — এগুলো X-এর পাশের। 4টি আলাদা পাশের তল পেয়ে গেলে বাকি একটাই বিপরীত। বেশিরভাগ প্রশ্ন এখানেই শেষ।',
      'ধাপ 2 (একটি সাধারণ তল, ঘড়ির নিয়ম): দুই ছবিতে মাত্র একটি তল C সাধারণ হলে, প্রতিটি ছবিতে C থেকে শুরু করে ঘড়ির কাঁটার দিকে পড়ো (ওপর → ডান → সামনে)। দুই ছবিতে C-এর পরে যে তল একই জায়গায় আসে, তারা বিপরীত। কেন: C-এর চারপাশের 4টি তল একটা চক্রে বসানো; দুই ছবিতে আলাদা তল একই জায়গায় দেখা গেলে তারা চক্রের দুই উল্টো প্রান্তে।',
      'ধাপ 3 (শেষ জোড়া): দুটি বিপরীত জোড়া জানা হলে বাকি দুটি তল নিজে থেকেই তৃতীয় জোড়া। "কোনটি কখনো X-এর পাশে আসবে না" প্রশ্নের উত্তরও আসলে X-এর বিপরীত তল।',
    ],
    exs: [exOf('opp3', 5), exOf('adj', 6)],
  },
  {
    t: 'খোলা নকশা (Net) থেকে ঘনক', lvl: 1, drill: ['netopp', 'netcube', 'netnot'],
    points: [
      'ঘনকের 11 রকম net: 1-4-1 (6টি), 2-3-1 (3টি), 2-2-2 (1টি), 3-3 (1টি)।',
      'নিয়ম 1: একই লাইনে একটা ঘর ফাঁক রেখে থাকা দুটি ঘর বিপরীত।',
      'নিয়ম 2: Z-আকৃতি (সিঁড়ির মতো) net-এর দুই প্রান্তের ঘরও বিপরীত।',
      'নিয়ম 3: ধার ছোঁয়া দুটি ঘর সবসময় পাশাপাশি; এক কোণায় মেলা তিনটি ঘরের ঘড়ির-দিক ক্রম ঘনকেও একই থাকে।',
      'কেন কাজ করে: ভাঁজে কাগজ শুধু ধার বরাবর 90° বাঁকে — সোজা লাইনের তিন ঘরের মাঝেরটা মেঝে হলে দুই প্রান্ত দুই উল্টো দেয়াল হয়।',
      'কোন ঘনক হবে না: বিপরীত জোড়া পাশাপাশি দেখানো, বা কোণার তিন তলের ক্রম উল্টো (mirror) — দুটোই অসম্ভব।',
    ],
    fig: lfigNet,
    formula: ['Net: two squares in one line with exactly one square between them ⇒ opposite', 'Ends of a Z (step) shape ⇒ opposite', 'Squares sharing an edge ⇒ adjacent', 'Clockwise order of 3 squares meeting at a corner stays the same on the cube'],
    explain: [
      'আগের পাঠে ছক্কার ছবি থেকে বিপরীত তল বের করেছি; এবার ঘনকটা খুলে চ্যাপ্টা করে রাখা নকশা (net) থেকে। ওপরের ছবির net-এ 6টি ঘর, ভাঁজ করলে ঘনক।',
      'নিয়ম 1 — এক ঘর ফাঁক: একই সারি বা কলামে মাঝে একটা ঘর রেখে থাকা দুটি ঘর বিপরীত। ওপরের net-এ মাঝের সারি 2 3 4 5: 2 ↔ 4 (মাঝে 3), 3 ↔ 5 (মাঝে 4)। কলাম 1 3 6: 1 ↔ 6 (মাঝে 3)। কেন: মাঝের ঘরটা মেঝে ধরলে দুই প্রান্তের ঘর 90° করে উঠে দুই উল্টো দেয়াল হয়।',
      'নিয়ম 2 — ধার ছোঁয়া ঘর পাশাপাশি: ভাঁজ শুধু ধার বরাবর বাঁকায়, তাই যে দুটো ঘর ধার ভাগ করে তারা ঘনকেও ধার ভাগ করে — কখনো বিপরীত নয়।',
      'নিয়ম 3 — কোণার ক্রম: net-এ একটা কোণায় মেলা তিনটি ঘর ঘড়ির দিকে যে ক্রমে আছে, ঘনকেও সেই ক্রমে থাকে (কাগজ উল্টায় না, শুধু বাঁকে)। "কোন ঘনক হবে না" প্রশ্নে: বিপরীত জোড়া পাশাপাশি দেখানো, বা কোণার ক্রম উল্টো (আয়না) — দুটোই অসম্ভব।',
      'যাচাই (ওপরের ছবি): ভাঁজের পর ওপরে 1, সামনে 3, ডানে 4 দেখা যায় — 1, 3, 4-এর কোনো জোড়া আমাদের বিপরীত তালিকায় (1–6, 2–4, 3–5) নেই ✓।',
    ],
    exs: [exOf('netopp', 7), exOf('netcube', 8)],
  },
  {
    t: 'ছক্কার স্তূপ ও লুকানো তল', lvl: 2, drill: ['tower', 'stdopp'],
    points: [
      'সাধারণ ছক্কার সব তলের যোগফল 1 + 2 + … + 6 = 21।',
      'লুকানো তলের যোগফল = 21 × ছক্কার সংখ্যা − দেখা তলের যোগফল।',
      'কেন কাজ করে: প্রতিটি তল হয় দেখা যায় নয়তো লুকানো — দুটো মিলে সব তল।',
      'ছোঁয়া তল: ওপরের ছক্কার নিচের তল = 7 − তার ওপরের তল।',
    ],
    formula: ['Hidden sum = 21 × (number of dice) − visible sum', 'Touching face of the top die = 7 − its top'],
    explain: [
      'পাঠ 1-এর 21-নিয়মটা (এক ছক্কার সব তলের যোগফল 21) এখন কয়েকটা ছক্কার স্তূপে লাগাবো।',
      'k টি সাধারণ ছক্কা থাকলে সব তলের মোট = 21 × k। স্তূপে যেসব তল দেখা যায় (প্রতিটি ছক্কার সামনে ও ডান, আর শুধু সবচেয়ে ওপরেরটার ওপর) সেগুলো যোগ করো।',
      'লুকানো = 21 × k − দেখা। কেন: প্রতিটি তল হয় দেখা যায় নয়তো লুকানো — একে অপরকে ছোঁয়া তল আর টেবিলে লাগা তলও লুকানো।',
      'উদাহরণ: 2টি ছক্কা, দেখা তল 5, 3, 6, 4, 1 (যোগফল 19) → লুকানো = 42 − 19 = 23।',
    ],
    exs: [exOf('tower', 9)],
  },
  {
    t: 'রং করা ঘনক কাটা', lvl: 1, drill: ['paintcube', 'paintcuboid'],
    points: [
      'n = প্রতি ধারে ছোট ঘনকের সংখ্যা (বড় বাহু ÷ ছোট বাহু, বা ∛মোট)।',
      '3 তল রং = 8 (কোণা); 2 তল = 12(n − 2) (ধারের মাঝ); 1 তল = 6(n − 2)² (তলের মাঝ); 0 তল = (n − 2)³ (ভেতর)।',
      'কেন কাজ করে: ঘনকের 8 কোণা, 12 ধার, 6 তল — প্রতিটি ধার থেকে দুই প্রান্তের কোণা বাদ দিলে n − 2, প্রতিটি তল থেকে ধার বাদ দিলে (n − 2)²।',
      'যাচাই: চারটির যোগফল n³।',
      'আয়তঘন a × b × c: 2 তল = 4[(a − 2) + (b − 2) + (c − 2)], 1 তল = 2[(a − 2)(b − 2) + …], 0 তল = (a − 2)(b − 2)(c − 2)।',
    ],
    formula: ['3 faces = 8', '2 faces = 12(n − 2)', '1 face = 6(n − 2)²', '0 faces = (n − 2)³', 'Cuboid: 2 faces = 4[(a − 2) + (b − 2) + (c − 2)]'],
    fig: lfigPaint,
    explain: [
      'ছবির ঘনকটা n = 4: প্রতি ধারে 4টি ছোট ঘনক, মোট 4³ = 64। সব বাইরের তল রং করা। প্রতিটি ছোট ঘনক কতগুলো বাইরের তল ছোঁয়, তার ওপর নির্ভর করে তার কয়টি তল রঙিন।',
      'কোণা (3 তল রং): ঘনকের 8টি কোণা — প্রতিটি কোণার ছোট ঘনক তিনটি বাইরের তল ছোঁয়। তাই সবসময় 8, n যাই হোক।',
      'ধার (2 তল রং): ঘনকের 12টি ধার। একটা ধারে n = 4টি ছোট ঘনক, কিন্তু দুই প্রান্তের দুটো কোণা (আগেই গোনা)। বাকি n − 2 = 2টি। মোট 12 × 2 = 24 = 12(n − 2)।',
      'তল (1 তল রং): 6টি বাইরের তল। একটা তলে 4 × 4 = 16টি ছোট বর্গ; চারপাশের সারি (ধার ও কোণা) বাদ দিলে মাঝে (n − 2) × (n − 2) = 2 × 2 = 4টি। মোট 6 × 4 = 24 = 6(n − 2)²।',
      'ভেতর (0 তল রং): বাইরের এক স্তর চারদিক থেকে খুলে নিলে ভেতরে (n − 2)³ = 2³ = 8টি ঘনক — কোনো রং পৌঁছায় না।',
      'যাচাই: 8 + 24 + 24 + 8 = 64 = 4³ ✓। আয়তঘন a × b × c হলে একই যুক্তি, শুধু প্রতিটি দিকের মাপ থেকে আলাদা করে 2 বাদ দিতে হয়।',
    ],
    exs: [
      { q: 'একটি ঘনকের সব তল রং করে 4 × 4 × 4 = 64টি সমান ছোট ঘনকে কাটা হলো। 3, 2, 1 ও 0 তল রঙিন ঘনক কতগুলো?', fig: lfigPaint, steps: ['পদ্ধতি: অবস্থান ধরে ভাগ — কোণা / ধার / তল / ভেতর; n = ∛64 = 4', '3 তল (কোণা) = 8', '2 তল (ধার) = 12(n − 2) = 12 × 2 = 24', '1 তল (তলের মাঝ) = 6(n − 2)² = 6 × 4 = 24', '0 তল (ভেতর) = (n − 2)³ = 8', 'যাচাই: 8 + 24 + 24 + 8 = 64 ✓'] },
      exOf('paintcube', 10), exOf('paintcuboid', 11),
    ],
  },
  {
    t: 'ভিন্ন রং, রং না করা তল ও কাট', lvl: 3, drill: ['paintcolor', 'cuts'],
    points: [
      'ভিন্ন রঙের প্রশ্নে প্রতিটি ছোট ঘনক কোন কোন বড় তল ছোঁয় সেটা দেখো — তার রং = সেই তলগুলোর রং।',
      'দুই রং একসাথে: দুই রঙের বড় তল যে ধারে মেলে, সেই ধারের n টি ঘনক (কোণাসহ)।',
      'রং না করা তল থাকলে: সেই তলের ছোঁয়া ঘনকগুলো এক রং কম পায় — সূত্র নয়, তল ধরে গোনো।',
      'n³ সমান টুকরো: ন্যূনতম কাট 3(n − 1); k কাটে সর্বোচ্চ টুকরো: কাট তিন দিকে সমান ভাগ করে (a + 1)(b + 1)(c + 1)।',
      'কেন কাজ করে: একটা সোজা কাট (টুকরো না সরিয়ে) শুধু এক দিকে ভাগ বাড়ায়; গুণফল সবচেয়ে বড় যখন ভাগগুলো সমান।',
    ],
    formula: ['Minimum cuts for n³ equal cubes = 3(n − 1)', 'k cuts split as a + b + c (as equal as possible): pieces = (a + 1)(b + 1)(c + 1)', 'Cuboid a × b × c into unit cubes: cuts = a + b + c − 3'],
    explain: [
      'পাঠ 5-এর মূল কথাটাই এখানে কাজে লাগে: প্রতিটি ছোট ঘনক কোন কোন বড় তল ছোঁয়, তার রং ঠিক সেই তলগুলোর রং। কোণা 3টি বড় তল ছোঁয়, ধারের মাঝ 2টি, তলের মাঝ 1টি।',
      'দুই রং একসাথে চাইলে: সেই দুই রঙের বড় তল যে ধারে মেলে, সেই ধারের n টি ঘনক (কোণাসহ) দুই রংই পায়। একটা তল রং না করা থাকলে সেই তল ছোঁয়া ঘনকগুলো এক রং কম পায় — তখন সূত্র নয়, তল ধরে গোনো।',
      'কাট: টুকরো না সরিয়ে একটা সোজা কাট শুধু এক দিকে একটি নতুন ভাগ বাড়ায়। তাই এক দিকে n ভাগ করতে n − 1 কাট, তিন দিকে 3(n − 1)।',
      'k কাটে সর্বোচ্চ টুকরো: কাটগুলো তিন দিকে যতটা সম্ভব সমান ভাগ করো (a + b + c = k), টুকরো = (a + 1)(b + 1)(c + 1) — কারণ যোগফল নির্দিষ্ট থাকলে সংখ্যাগুলো সমান হলেই গুণফল সবচেয়ে বড়।',
    ],
    exs: [exOf('paintcolor', 12), exOf('cuts', 13)],
  },
  {
    t: 'স্তূপে ঘনক গোনা', lvl: 2, drill: ['stack', 'stackfill'],
    points: [
      'স্তম্ভ ধরে গোনো: প্রতিটি দেখা ওপরের তল একটা স্তম্ভ — উচ্চতা গুনে যোগ করো।',
      'কেন কাজ করে: ঘনক ঝুলে থাকতে পারে না — ওপরের ঘনক থাকলে তার নিচের সব ঘনক আছে, দেখা না গেলেও।',
      'পূর্ণ করতে কত লাগবে: লক্ষ্য আকার (দৈর্ঘ্য × প্রস্থ × উচ্চতা) − এখনকার ঘনক।',
      'ঘনক বানাতে হলে বাহু = সবচেয়ে বড় মাপ।',
    ],
    formula: ['Cubes in a stack = Σ (height of each column)', 'Cubes to add = (target l × b × h) − cubes present'],
    explain: [
      'পাঠ 5-এ ঘনক কেটে ছোট ঘনক গুনেছি; এখন উল্টো — ছোট ঘনক সাজিয়ে বানানো স্তূপ গুনবো।',
      'পদ্ধতি — স্তম্ভ ধরে গোনা: ওপর থেকে দেখা প্রতিটি ঘনকের ওপরের তল একটা স্তম্ভ। প্রতিটি স্তম্ভের উচ্চতা (কয়টি ঘনক) লেখো, তারপর সব যোগ।',
      'কেন কাজ করে: কোনো ঘনক ঝুলে থাকতে পারে না — ওপরের ঘনক থাকলে তার নিচের সব ঘনক আছে, ছবিতে দেখা না গেলেও। লুকানো নিচের ঘনক ভুলে যাওয়াই সবচেয়ে বড় ভুল।',
      'পূর্ণ করতে কত লাগবে: লক্ষ্য আকারের মোট ঘনক (দৈর্ঘ্য × প্রস্থ × উচ্চতা; ঘনক চাইলে বাহু = সবচেয়ে বড় মাপ) থেকে এখনকার ঘনক বাদ দাও।',
    ],
    exs: [exOf('stack', 14), exOf('stackfill', 15)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['hidden', 'opphard', 'netnot', 'paintcolor'],
    points: [
      'বিপরীত তল: আগে X-এর সাথে দেখা তল কাটো — বেশিরভাগ প্রশ্ন এতেই শেষ; না হলে সাধারণ তল থেকে ঘড়ির নিয়ম।',
      'ওপর-সামনে দেওয়া, ডান খুঁজতে: যে ছবিতে দুটো একসাথে আছে সেখানে ঘড়ির দিকে ওপর → ডান → সামনে পড়ো; ক্রম উল্টো হলে তৃতীয় তলের বিপরীত।',
      'Net "কোনটা হবে না": বিপরীত জোড়া পাশাপাশি থাকা option সবার আগে খোঁজো।',
      'রং করা ঘনক: 8, 12(n − 2), 6(n − 2)², (n − 2)³ — যোগফল n³ দিয়ে যাচাই।',
      'কেন কাজ করে: সব কৌশল দুটো সত্য থেকে — মুখোমুখি তল একসাথে দেখা যায় না, আর ঘোরালে কোণার তিন তলের ঘড়ির-দিক ক্রম বদলায় না।',
    ],
    explain: [
      'সব কৌশলের পেছনে দুটো সত্য: মুখোমুখি তল কখনো একসাথে দেখা যায় না, আর ঘোরালে কোণার তিন তলের ঘড়ির-দিক ক্রম বদলায় না। প্রথমটা দিয়ে option কাটো, দ্বিতীয়টা দিয়ে শেষ সিদ্ধান্ত।',
      'ওপর-সামনে দেওয়া, ডান খুঁজতে: যে ছবিতে দুটো তল একসাথে আছে সেখানে ঘড়ির দিকে ওপর → ডান → সামনে পড়ো। চাওয়া ক্রম একই হলে তৃতীয় তলটাই ডানে; উল্টো হলে তৃতীয় তলের বিপরীত তল ডানে বসে।',
      'রং করা ঘনক: n বের করে 8, 12(n − 2), 6(n − 2)², (n − 2)³ — চারটির যোগফল n³ দিয়ে প্রতিবার যাচাই করলে হিসাবের ভুল ধরা পড়ে।',
    ],
    exs: [exOf('hidden', 16), exOf('netnot', 17)],
  },
];

const PT = (name, identify, method, ex, types_, shortcut, trap) => ({ name, identify, method, ex, types: types_, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'ঘনক: 6 তল, 12 ধার, 8 কোণা; প্রতিটি তলের 4টি পাশের, 1টি বিপরীত তল।',
    'একসাথে দেখা তল সবসময় পাশাপাশি — বিপরীত কখনো নয়।',
    'কোণার তিন তল ঘড়ির দিকে ওপর → ডান → সামনে; ঘোরালে এই ক্রম বদলায় না।',
    'সাধারণ ছক্কা: বিপরীত যোগফল 7; সব তলের যোগফল 21।',
    'Net: একই লাইনে এক ঘর ফাঁক = বিপরীত; ধার ছোঁয়া = পাশাপাশি।',
    'রং করা ঘনক: কোণা 3 তল, ধার 2 তল, তলের মাঝ 1 তল, ভেতর 0 তল।',
    'কাট: প্রতিটি দিকে ভাগ = কাট + 1।',
    'স্তূপ: ঘনক ঝুলে থাকে না — দেখা ওপরের ঘনকের নিচে সব আছে।',
  ],
  patterns: [
    PT('সাধারণ ছক্কা — নিচের তল', 'দেখলেই বুঝবে: "standard die"।', ['নিচ = 7 − ওপর'], exOf('stdopp', 31), ['stdopp'], 'Opposite = 7 − x'),
    PT('দুই অবস্থান, একটি সাধারণ তল', 'দেখলেই বুঝবে: দুই ছবিতে একটা সংখ্যা মিলে।', ['সাধারণ তল থেকে ঘড়ির দিকে পড়ো', 'একই জায়গার তল বিপরীত'], exOf('opp2', 32), ['opp2'], 'Clockwise rule'),
    PT('দুই অবস্থান, দুটি সাধারণ তল', 'দেখলেই বুঝবে: দুই ছবিতে দুটো সংখ্যা মিলে।', ['বাকি দুটো তল পরস্পর বিপরীত'], exOf('opp2', 33), ['opp2']),
    PT('তিন-চার অবস্থান', 'দেখলেই বুঝবে: 3–4টি ছক্কার ছবি।', ['X-এর সাথে দেখা তল কাটো', 'বাকিটা বিপরীত', 'না হলে জোড়ায় জোড়ায় নিয়ম'], exOf('opp3', 34), ['opp3', 'opphard']),
    PT('কোনটা পাশে নয় / কোন জোড়া বিপরীত', 'দেখলেই বুঝবে: "not adjacent", "opposite pair"।', ['একসাথে দেখা জোড়া বাদ', 'বাকিটা বিপরীত'], exOf('adj', 35), ['adj']),
    PT('ওপর ও সামনে দেওয়া, ডান তল', 'দেখলেই বুঝবে: "if X is on top and Y in front"।', ['X, Y একসাথে থাকা ছবি খোঁজো', 'ঘড়ির দিকে ওপর → ডান → সামনে মেলাও'], exOf('hidden', 36), ['hidden'], undefined, 'আয়নার মতো উল্টো ক্রম ধরা'),
    PT('ছক্কার স্তূপ', 'দেখলেই বুঝবে: একটার ওপর একটা ছক্কা।', ['লুকানো = 21k − দেখা'], exOf('tower', 37), ['tower'], '21 × dice − visible'),
    PT('Net থেকে বিপরীত তল', 'দেখলেই বুঝবে: খোলা নকশা, "opposite"।', ['এক ঘর ফাঁক = বিপরীত', 'Z-প্রান্ত = বিপরীত'], exOf('netopp', 38), ['netopp']),
    PT('Net থেকে কোন ঘনক হবে', 'দেখলেই বুঝবে: net + 4টি ঘনকের ছবি।', ['বিপরীত জোড়া বের করো', 'বিপরীত পাশাপাশি থাকা option বাদ', 'কোণার ক্রম মেলাও'], exOf('netcube', 39), ['netcube']),
    PT('Net থেকে কোন ঘনক হবে না', 'দেখলেই বুঝবে: "cannot be formed"।', ['বিপরীত জোড়া একসাথে?', 'কোণার ক্রম উল্টো?'], exOf('netnot', 40), ['netnot']),
    PT('রং করা ঘনক (সব তল এক রং)', 'দেখলেই বুঝবে: "painted on all faces and cut"।', ['n বের করো', '8, 12(n − 2), 6(n − 2)², (n − 2)³'], exOf('paintcube', 41), ['paintcube'], undefined, 'কাট সংখ্যা আর ভাগ সংখ্যা গুলিয়ে ফেলা'),
    PT('রং করা আয়তঘন', 'দেখলেই বুঝবে: a × b × c।', ['প্রতিটি মাপ − 2', 'ধার/তল/ভেতর সূত্র'], exOf('paintcuboid', 42), ['paintcuboid']),
    PT('ভিন্ন রং / রং না করা তল', 'দেখলেই বুঝবে: লাল-সবুজ-নীল বা "one face unpainted"।', ['প্রতিটি ছোট ঘনক কোন বড় তল ছোঁয়', 'শর্ত মেলাও'], exOf('paintcolor', 43), ['paintcolor']),
    PT('ন্যূনতম কাট ও সর্বোচ্চ টুকরো', 'দেখলেই বুঝবে: "minimum cuts", "maximum pieces"।', ['n³ টুকরো: 3(n − 1) কাট', 'k কাট: তিন ভাগে সমান'], exOf('cuts', 44), ['cuts'], '(a + 1)(b + 1)(c + 1)'),
    PT('স্তূপে ঘনক গোনা', 'দেখলেই বুঝবে: সিঁড়ির মতো ঘনকের স্তূপ।', ['স্তম্ভের উচ্চতা লেখো', 'যোগ করো'], exOf('stack', 45), ['stack']),
    PT('স্তূপ পূর্ণ করা', 'দেখলেই বুঝবে: "how many more cubes to make a cube/cuboid"।', ['লক্ষ্য আকার − আছে'], exOf('stackfill', 46), ['stackfill']),
  ],
  mistakes: [
    'Number die দেখেই 7-এর নিয়ম লাগানো (standard না হলে চলে না)।',
    'একসাথে দেখা তলকে বিপরীত ভাবা।',
    'ঘড়ির নিয়মে ক্রম ভুল দিক থেকে পড়া।',
    'Net-এ ধার ছোঁয়া ঘরকে বিপরীত ভাবা।',
    'কাট সংখ্যাকে ভাগ সংখ্যা ধরা (n কাট → n + 1 ভাগ)।',
    '2 তল রং গুনতে কোণার ঘনকও ধরা।',
    'স্তূপের লুকানো নিচের ঘনক বাদ দেওয়া।',
    'রং না করা তল থাকলে পুরোনো সূত্র বসানো।',
  ],
  revise: [
    'Seen together ⇒ adjacent, never opposite',
    'Standard die: 1–6, 2–5, 3–4 (sum 7); total 21',
    'Two common faces ⇒ remaining two are opposite',
    'One common face ⇒ read clockwise from it; same positions are opposite',
    'Corner order top → right → front never changes on rotation',
    'Net: one square gap in a line ⇒ opposite',
    'Painted n³: 8, 12(n − 2), 6(n − 2)², (n − 2)³',
    'Cuboid: 4[(a − 2) + (b − 2) + (c − 2)] two-face cubes',
    'n³ identical pieces ⇒ 3(n − 1) cuts',
    'Hidden sum of k dice = 21k − visible',
    'Stack: count columns × heights; add hidden cubes below',
  ],
};

const calcs = [
  {
    id: 'paint', name: 'রং করা ঘনক (n × n × n)', fields: [{ k: 'n', l: 'প্রতি ধারে ছোট ঘনক n', d: 5 }],
    run: ({ n }) => { if (!Number.isInteger(n) || n < 2 || n > 100) return null; const a = 12 * (n - 2), b = 6 * (n - 2) ** 2, c = (n - 2) ** 3; return { ans: `3 তল: 8, 2 তল: ${a}, 1 তল: ${b}, 0 তল: ${c}`, steps: [`3 তল = 8`, `2 তল = 12 × (${n} − 2) = ${a}`, `1 তল = 6 × (${n} − 2)² = ${b}`, `0 তল = (${n} − 2)³ = ${c}`, `যাচাই: ${8 + a + b + c} = ${n}³ = ${n ** 3}`] }; },
  },
  {
    id: 'cuboid', name: 'রং করা আয়তঘন (a × b × c)', fields: [{ k: 'a', l: 'a', d: 4 }, { k: 'b', l: 'b', d: 3 }, { k: 'c', l: 'c', d: 2 }],
    run: ({ a, b, c }) => { if (![a, b, c].every((x) => Number.isInteger(x) && x >= 2 && x < 100)) return null; const v2 = 4 * (a + b + c - 6), v1 = 2 * ((a - 2) * (b - 2) + (b - 2) * (c - 2) + (c - 2) * (a - 2)), v0 = (a - 2) * (b - 2) * (c - 2); return { ans: `3 তল: 8, 2 তল: ${v2}, 1 তল: ${v1}, 0 তল: ${v0}`, steps: [`2 তল = 4 × (${a - 2} + ${b - 2} + ${c - 2}) = ${v2}`, `1 তল = 2 × (${(a - 2) * (b - 2)} + ${(b - 2) * (c - 2)} + ${(c - 2) * (a - 2)}) = ${v1}`, `0 তল = ${a - 2} × ${b - 2} × ${c - 2} = ${v0}`, `যাচাই: ${8 + v2 + v1 + v0} = ${a * b * c}`] }; },
  },
  {
    id: 'cuts', name: 'k কাটে সর্বোচ্চ টুকরো', fields: [{ k: 'k', l: 'কাটের সংখ্যা', d: 7 }],
    run: ({ k }) => { if (!Number.isInteger(k) || k < 0 || k > 300) return null; const a = Math.floor(k / 3) + (k % 3 > 0 ? 1 : 0), b = Math.floor(k / 3) + (k % 3 > 1 ? 1 : 0), c = Math.floor(k / 3); return { ans: `${(a + 1) * (b + 1) * (c + 1)}টি টুকরো`, steps: [`কাট ভাগ: ${a} + ${b} + ${c}`, `টুকরো = ${a + 1} × ${b + 1} × ${c + 1} = ${(a + 1) * (b + 1) * (c + 1)}`] }; },
  },
];

export default { id: 'cubes', icon: '🎲', en: 'Cubes & Dice', bn: 'ঘনক ও ছক্কা', color: '#be123c', types, lessons, notes, calcs };
