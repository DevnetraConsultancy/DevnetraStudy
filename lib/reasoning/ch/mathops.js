import { pick, ri, shuffle, sample } from '../kit.js';
import { mk, mkS } from '../../util.js';

// ---------- expression engine (BODMAS, exact integers only) ----------
const OPS = ['+', '−', '×', '÷'];
const ap = (a, op, b) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : b !== 0 && a % b === 0 ? a / b : null);
/** Evaluate tokens [n, op, n, op, n …]; an element may itself be a token array (bracket). Returns integer or null. */
export function ev(t) {
  const v = t.map((x) => (Array.isArray(x) ? ev(x) : x));
  if (v.some((x) => x === null)) return null;
  const a = [v[0]], ops = [];
  for (let i = 1; i < v.length; i += 2) {
    const op = v[i], n = v[i + 1];
    if (op === '×' || op === '÷') { const r = ap(a.pop(), op, n); if (r === null) return null; a.push(r); } else { ops.push(op); a.push(n); }
  }
  let r = a[0];
  ops.forEach((op, i) => { r = ap(r, op, a[i + 1]); });
  return r;
}
/** Left-to-right (no BODMAS) — the classic wrong method. */
const evL = (t) => { const v = t.map((x) => (Array.isArray(x) ? ev(x) : x)); let r = v[0]; for (let i = 1; i < v.length && r !== null; i += 2) r = ap(r, v[i], v[i + 1]); return r; };
const N = (n) => (n < 0 ? `(−${-n})` : String(n));
const show = (t) => t.map((x) => (Array.isArray(x) ? `(${show(x)})` : typeof x === 'number' ? N(x) : x)).join(' ');
const subT = (t, m) => t.map((x) => (Array.isArray(x) ? subT(x, m) : typeof x === 'string' && m[x] ? m[x] : x));
/** BODMAS trace lines, one operation per line. */
function trace(t) {
  const lines = [];
  let cur = t.map((x) => (Array.isArray(x) ? ev(x) : x));
  if (t.some(Array.isArray)) lines.push(`bracket আগে: ${t.filter(Array.isArray).map((b) => `(${show(b)}) = ${N(ev(b))}`).join(', ')} → ${show(cur)}`);
  while (cur.length > 1) {
    let i = cur.findIndex((x, j) => j % 2 === 1 && (x === '×' || x === '÷'));
    const md = i >= 0;
    if (!md) i = 1;
    const r = ap(cur[i - 1], cur[i], cur[i + 1]);
    cur = [...cur.slice(0, i - 1), r, ...cur.slice(i + 2)];
    lines.push(`${md ? '(× ÷ আগে) ' : ''}= ${show(cur)}`);
  }
  return lines;
}
const compress = (lines, max) => (lines.length <= max ? lines : [...lines.slice(0, max - 1), lines[lines.length - 1]]);

/** Random real expression with k operators (distinct when possible), exact division, value in [lo, hi]. */
function genExpr(k, o = {}) {
  const lo = o.lo ?? 1, hi = o.hi ?? 250;
  for (;;) {
    const ops = o.ops || (k <= 4 ? sample(OPS, k) : Array.from({ length: k }, () => pick(OPS)));
    const nums = Array.from({ length: k + 1 }, () => ri(2, o.max || 20));
    ops.forEach((op, i) => { if (op === '÷') { nums[i + 1] = ri(2, 9); nums[i] = nums[i + 1] * ri(2, 12); } });
    const t = [];
    nums.forEach((n, i) => { t.push(n); if (i < k) t.push(ops[i]); });
    const v = ev(t);
    if (v !== null && v >= lo && v <= hi) return t;
  }
}
/** A permutation of the four signs; m[shown] = real. Every sign changes meaning. */
function derange() {
  for (;;) { const p = shuffle(OPS); if (p.every((x, i) => x !== OPS[i])) return Object.fromEntries(OPS.map((s, i) => [s, p[i]])); }
}
const inv = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k]));
const mapTxt = (m, keys = OPS) => keys.map((k) => `'${k}' means '${m[k]}'`).join(', ');
const mapTxtB = (m, keys = OPS) => keys.map((k) => `'${k}' মানে '${m[k]}'`).join(', ');
const nwrong = (ans, c) => { const out = []; for (const x of [...c, ans + 1, ans - 1, ans + 2, ans - 3, ans + 5, -ans]) if (Number.isInteger(x) && x >= 0 && x !== ans && !out.includes(String(x))) out.push(String(x)); return out; };

// ---------- defined operations ----------
const DEF = [
  { t: 'a × b + a', f: (a, b) => a * b + a },
  { t: 'a² + b²', f: (a, b) => a * a + b * b },
  { t: '(a + b)²', f: (a, b) => (a + b) ** 2 },
  { t: 'a² − b', f: (a, b) => a * a - b },
  { t: '2a + 3b', f: (a, b) => 2 * a + 3 * b },
  { t: 'a × b − (a + b)', f: (a, b) => a * b - (a + b) },
  { t: '(a − b)²', f: (a, b) => (a - b) ** 2 },
  { t: 'a² + ab + b²', f: (a, b) => a * a + a * b + b * b },
  { t: '(a + b)(a − b)', f: (a, b) => (a + b) * (a - b) },
  { t: '3a − 2b', f: (a, b) => 3 * a - 2 * b },
];
const plug = (d, a, b) => d.t.replace(/(d)([ab])/g, '$1 × $2').replace(/ab/g, 'a × b').replace(/a/g, N(a)).replace(/b/g, N(b));

// ---------- number-relation rules (a > b) ----------
const cat = (...x) => x.join('');
const REL = [
  { t: 'a² + b²', f: (a, b) => String(a * a + b * b) },
  { t: 'a² − b²', f: (a, b) => String(a * a - b * b) },
  { t: '(a + b)²', f: (a, b) => String((a + b) ** 2) },
  { t: 'a × b + a + b', f: (a, b) => String(a * b + a + b) },
  { t: '(a + b) ও (a − b) পাশাপাশি', f: (a, b) => cat(a + b, a - b) },
  { t: '(a × b) ও (a + b) পাশাপাশি', f: (a, b) => cat(a * b, a + b) },
  { t: '(a − b)²', f: (a, b) => String((a - b) ** 2) },
  { t: 'a² + b', f: (a, b) => String(a * a + b) },
  { t: 'a × b − (a − b)', f: (a, b) => String(a * b - (a - b)) },
  { t: '(a − b) ও (a × b) পাশাপাশি', f: (a, b) => cat(a - b, a * b) },
  { t: 'a × b × 2', f: (a, b) => String(2 * a * b) },
];
const REL3 = [
  { t: 'a² + b² − a × b', f: (a, b) => String(a * a + b * b - a * b) },
  { t: 'a² ও b² পাশাপাশি', f: (a, b) => cat(a * a, b * b) },
  { t: '(a + b) ও (a × b) পাশাপাশি', f: (a, b) => cat(a + b, a * b) },
  { t: 'a³ + b', f: (a, b) => String(a ** 3 + b) },
  { t: 'a × b × (a − b)', f: (a, b) => String(a * b * (a - b)) },
  { t: '(a + b)² − a × b', f: (a, b) => String((a + b) ** 2 - a * b) },
  { t: '(a² − b²) ও (a + b) পাশাপাশি', f: (a, b) => cat(a * a - b * b, a + b) },
  { t: 'b³ + a', f: (a, b) => String(b ** 3 + a) },
  { t: '(a − b) ও (a² + b²) পাশাপাশি', f: (a, b) => cat(a - b, a * a + b * b) },
];
const pairAB = () => { const a = ri(4, 12); return [a, ri(2, a - 1)]; };

// ---------- triple rules ----------
const TRI = [
  { t: 'c = a × b + a', mk: (a, b) => [a, b, a * b + a], ok: (a, b, c) => c === a * b + a },
  { t: 'c = (a + b) × 2', mk: (a, b) => [a, b, (a + b) * 2], ok: (a, b, c) => c === (a + b) * 2 },
  { t: 'c = a² − b', mk: (a, b) => [a, b, a * a - b], ok: (a, b, c) => c === a * a - b },
  { t: 'b = (a + c) ÷ 2 − 1', mk: (a, b) => { const c = a + 2 * ri(2, 9); return [a, (a + c) / 2 - 1, c]; }, ok: (a, b, c) => (a + c) % 2 === 0 && b === (a + c) / 2 - 1 },
  { t: 'c = a × b − b', mk: (a, b) => [a, b, a * b - b], ok: (a, b, c) => c === a * b - b },
  { t: 'c = (a − b) × 3', mk: (a, b) => [a, b, (a - b) * 3], ok: (a, b, c) => c === (a - b) * 3 },
  { t: 'c = a + b²', mk: (a, b) => [a, b, a + b * b], ok: (a, b, c) => c === a + b * b },
  { t: 'c = 2a + b', mk: (a, b) => [a, b, 2 * a + b], ok: (a, b, c) => c === 2 * a + b },
];
const trip = (x) => `(${x.join(', ')})`;

// ---------- conditional operations ----------
const COND = [
  { t: 'a − b if a > b; a + b if a < b; a × b if a = b', f: (a, b) => (a > b ? a - b : a < b ? a + b : a * b), w: (a, b) => (a > b ? `${a} > ${b}, তাই ${a} − ${b}` : a < b ? `${a} < ${b}, তাই ${a} + ${b}` : `${a} = ${b}, তাই ${a} × ${b}`) },
  { t: 'a × b if a > b; otherwise a + b', f: (a, b) => (a > b ? a * b : a + b), w: (a, b) => (a > b ? `${a} > ${b}, তাই ${a} × ${b}` : `${a} > ${b} নয়, তাই ${a} + ${b}`) },
  { t: 'a × b if both a and b are even; otherwise a + b', f: (a, b) => (a % 2 === 0 && b % 2 === 0 ? a * b : a + b), w: (a, b) => (a % 2 === 0 && b % 2 === 0 ? `দুটিই জোড়, তাই ${a} × ${b}` : `দুটিই জোড় নয়, তাই ${a} + ${b}`) },
  { t: '(a + b) ÷ 2 if a + b is even; otherwise a × b', f: (a, b) => ((a + b) % 2 === 0 ? (a + b) / 2 : a * b), w: (a, b) => ((a + b) % 2 === 0 ? `${a} + ${b} = ${a + b} জোড়, তাই ÷ 2` : `${a} + ${b} = ${a + b} বিজোড়, তাই ${a} × ${b}`) },
  { t: 'a² − b if a > b; otherwise b² − a', f: (a, b) => (a > b ? a * a - b : b * b - a), w: (a, b) => (a > b ? `${a} > ${b}, তাই ${a}² − ${b}` : `${a} > ${b} নয়, তাই ${b}² − ${a}`) },
];
const SYMS = ['@', '#', '$', '★', '◇', '©', '%', '&'];

const swapIn = (t, p, q) => t.map((x) => (Array.isArray(x) ? swapIn(x, p, q) : x === p ? q : x === q ? p : x));

const types = [
  {
    id: 'symsub', lvl: 1, bn: 'চিহ্ন বদলে মান নির্ণয়',
    gen() {
      const real = genExpr(ri(3, 4)), m = derange(), im = inv(m), shown = subT(real, im), v = ev(real);
      const lit = ev(shown), l2r = evL(real);
      return mkS({
        en: `If ${mapTxt(m)}, then what is the value of ${show(shown)}?`,
        bn: `যদি ${mapTxtB(m)}, তবে ${show(shown)}-এর মান কত?`,
        ans: String(v), wrong: nwrong(v, [lit, l2r].filter((x) => x !== null)),
        steps: [`প্রথমে প্রতিটি চিহ্ন বদলে আসল রাশি লেখো (কারণ প্রশ্নের চিহ্নগুলো ছদ্মবেশ): ${show(real)}`, ...compress(trace(real), 4), `উত্তর ${v}`],
        trick: 'চিহ্ন বদলানোর পর BODMAS: আগে ×, ÷ (বাঁ থেকে), তারপর +, − — বাঁ থেকে সরাসরি হিসাব করাই সবচেয়ে বড় ফাঁদ।',
      });
    },
  },
  {
    id: 'letterop', lvl: 1, bn: 'অক্ষর = গাণিতিক চিহ্ন',
    gen() {
      const L4 = pick([['P', 'Q', 'R', 'S'], ['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['W', 'X', 'Y', 'Z']]), rm = shuffle(OPS);
      const m = Object.fromEntries(L4.map((x, i) => [x, rm[i]])), im = inv(m);
      const real = genExpr(ri(3, 4)), shown = subT(real, im), v = ev(real);
      return mkS({
        en: `If ${L4.map((x) => `'${x}' denotes '${m[x]}'`).join(', ')}, then ${show(shown)} = ?`,
        bn: `যদি ${L4.map((x) => `'${x}' দিয়ে '${m[x]}' বোঝায়`).join(', ')}, তবে ${show(shown)} = ?`,
        ans: String(v), wrong: nwrong(v, [evL(real)].filter((x) => x !== null)),
        steps: [`অক্ষরগুলোর জায়গায় চিহ্ন বসাও: ${show(real)}`, ...compress(trace(real), 4), `উত্তর ${v}`],
        trick: 'অক্ষর বসিয়ে রাশিটা খাতায় নতুন করে লেখো — মনে মনে বদলাতে গিয়েই ভুল হয়।',
      });
    },
  },
  {
    id: 'revop', lvl: 1, bn: 'দুটি চিহ্ন অদলবদল করে মান',
    gen() {
      const real = genExpr(ri(3, 4)), present = [...new Set(real.filter((x) => typeof x === 'string'))];
      const [p, q] = sample(present, 2), shown = swapIn(real, p, q), v = ev(real), lit = ev(shown);
      return mkS({
        en: `If '${p}' and '${q}' are interchanged, what is the value of ${show(shown)}?`,
        bn: `'${p}' ও '${q}' অদলবদল করলে ${show(shown)}-এর মান কত?`,
        ans: String(v), wrong: nwrong(v, [lit, evL(real)].filter((x) => x !== null)),
        steps: [`'${p}'-এর জায়গায় '${q}' আর '${q}'-এর জায়গায় '${p}' বসাও: ${show(real)}`, ...compress(trace(real), 4), `উত্তর ${v}`],
        trick: 'অদলবদল দুই দিকেই হয় — শুধু একটা চিহ্ন বদলানো সাধারণ ভুল।',
      });
    },
  },
  {
    id: 'opdef', lvl: 1, bn: 'নতুন সংজ্ঞার চিহ্ন (a ★ b = …)',
    gen() {
      let d, a, b; do { d = pick(DEF); a = ri(3, 12); b = ri(2, 9); } while (d.f(a, b) <= 0 || d.f(b, a) <= 0); const s = pick(SYMS), v = d.f(a, b), vs = d.f(b, a);
      return mkS({
        en: `If a ${s} b = ${d.t}, then what is the value of ${a} ${s} ${b}?`,
        bn: `যদি a ${s} b = ${d.t} হয়, তবে ${a} ${s} ${b}-এর মান কত?`,
        ans: String(v), wrong: nwrong(v, [vs, d.f(a, b) + a]),
        steps: [`সংজ্ঞা: a ${s} b = ${d.t}`, `এখানে a = ${a}, b = ${b} (ক্রম গুরুত্বপূর্ণ — প্রথম সংখ্যা a, দ্বিতীয় b)`, `= ${plug(d, a, b)}`, `= ${v}`],
        trick: 'a আর b উল্টে বসালে অন্য উত্তর আসে — অপশনে সেটি থাকেই।',
      });
    },
  },
  {
    id: 'newop', lvl: 2, bn: 'দুটি সংজ্ঞায়িত চিহ্নের ধাপে ধাপে মান',
    gen() {
      let d1, d2, a, b, c, m1, v; do { [d1, d2] = sample(DEF, 2); a = ri(2, 7); b = ri(1, 5); c = ri(2, 6); m1 = d1.f(a, b); v = d2.f(m1, c); } while (m1 <= 0 || v <= 0); const [s1, s2] = sample(SYMS, 2);
      return mkS({
        en: `If a ${s1} b = ${d1.t} and a ${s2} b = ${d2.t}, find the value of (${a} ${s1} ${b}) ${s2} ${c}.`,
        bn: `যদি a ${s1} b = ${d1.t} এবং a ${s2} b = ${d2.t} হয়, তবে (${a} ${s1} ${b}) ${s2} ${c}-এর মান কত?`,
        ans: String(v), wrong: nwrong(v, [d1.f(d2.f(a, b), c), d2.f(c, m1), d1.f(m1, c)]),
        steps: ['আগে bracket-এর ভিতর, কারণ বাইরের চিহ্নের প্রথম সংখ্যাটাই ভিতরের ফল', `${a} ${s1} ${b} = ${plug(d1, a, b)} = ${N(m1)}`, `এবার ${N(m1)} ${s2} ${c} = ${plug(d2, m1, c)}`, `= ${v}`],
        trick: 'ভিতরের ফলটাকে নতুন "a" ধরে দ্বিতীয় সংজ্ঞায় বসাও; সংজ্ঞা দুটি গুলিয়ে ফেলাই ফাঁদ।',
      });
    },
  },
  {
    id: 'swapsign', lvl: 2, bn: 'কোন দুটি চিহ্ন অদলবদলে সমীকরণ ঠিক হবে',
    gen() {
      for (;;) {
        const real = genExpr(ri(3, 4)), R = ev(real), present = [...new Set(real.filter((x) => typeof x === 'string'))];
        if (present.length < 2) continue;
        const [p, q] = sample(present, 2), shown = swapIn(real, p, q);
        if (ev(shown) === R) continue;
        const all = [];
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) all.push([OPS[i], OPS[j]]);
        const works = (pr) => ev(swapIn(shown, pr[0], pr[1])) === R;
        const right = all.find((pr) => (pr[0] === p && pr[1] === q) || (pr[0] === q && pr[1] === p));
        const bad = shuffle(all.filter((pr) => !works(pr)));
        if (bad.length < 3) continue;
        const fmt = (pr) => `${pr[0]} and ${pr[1]}`;
        return mkS({
          en: `Which two signs should be interchanged to make the following equation correct? ${show(shown)} = ${N(R)}`,
          bn: `কোন দুটি চিহ্ন অদলবদল করলে সমীকরণটি সঠিক হবে? ${show(shown)} = ${N(R)}`,
          ans: fmt(right), wrong: bad.map(fmt),
          steps: [`এখন বাঁদিক = ${ev(shown) === null ? 'অখণ্ড সংখ্যা নয়' : N(ev(shown))} ≠ ${N(R)}, তাই কিছু বদলাতে হবে`, `${fmt(right)} অদলবদল: ${show(real)}`, ...compress(trace(real), 3), `বাঁদিক = ডানদিক = ${N(R)} ✓ — বাকি অপশনে মান মেলে না`],
          trick: 'ডানদিকের মান বড় হলে × আনতে হবে এমন অপশন আগে দেখো; অপশন একে একে বসিয়ে BODMAS করো।',
        });
      }
    },
  },
  {
    id: 'swapnum', lvl: 2, bn: 'কোন দুটি সংখ্যা অদলবদলে সমীকরণ ঠিক হবে',
    gen() {
      for (;;) {
        const real = genExpr(ri(3, 4), { max: 15 }), R = ev(real), nums = real.filter((x) => typeof x === 'number');
        if (new Set(nums).size !== nums.length || nums.includes(R)) continue;
        const [i, j] = sample(nums.map((x, k) => k), 2), a = nums[i], b = nums[j];
        const shown = real.map((x) => (x === a ? b : x === b ? a : x));
        if (ev(shown) === R) continue;
        const prs = [];
        for (let x = 0; x < nums.length; x++) for (let y = x + 1; y < nums.length; y++) prs.push([nums[x], nums[y]]);
        const works = (pr) => ev(shown.map((x) => (x === pr[0] ? pr[1] : x === pr[1] ? pr[0] : x))) === R;
        const bad = shuffle(prs.filter((pr) => !works(pr)));
        if (bad.length < 3) continue;
        const fmt = (pr) => `${Math.min(...pr)} and ${Math.max(...pr)}`;
        return mkS({
          en: `Which two numbers should be interchanged to make the following equation correct? ${show(shown)} = ${N(R)}`,
          bn: `কোন দুটি সংখ্যা অদলবদল করলে সমীকরণটি সঠিক হবে? ${show(shown)} = ${N(R)}`,
          ans: fmt([a, b]), wrong: bad.map(fmt),
          steps: [`এখন বাঁদিকের মান ${ev(shown) === null ? 'অখণ্ড সংখ্যা নয়' : N(ev(shown))} ≠ ${N(R)}`, `${fmt([a, b])} অদলবদল করলে: ${show(real)}`, ...compress(trace(real), 3), `ডানদিক ${N(R)}-এর সাথে মেলে ✓`],
          trick: '÷ চিহ্নের দুই পাশের সংখ্যা ভাগ যায় কিনা দেখো — যে অপশনে ভাগ মেলে না সেটি সাথে সাথে বাদ।',
        });
      }
    },
  },
  {
    id: 'signseq', lvl: 2, bn: 'সঠিক চিহ্ন-ক্রম বসিয়ে সমীকরণ মেলাও',
    gen() {
      for (;;) {
        const k = ri(2, 3), L = genExpr(k, { hi: 120 }), right2 = Math.random() < 0.4;
        let Rt;
        if (right2) { const v = ev(L), b = ri(2, 9), op = pick(['+', '−', '×']); const a = op === '+' ? v - b : op === '−' ? v + b : v % b === 0 ? v / b : null; if (a === null || a < 1) continue; Rt = [a, op, b]; } else Rt = [ev(L)];
        const nums = [...L.filter((x) => typeof x === 'number'), ...Rt.filter((x) => typeof x === 'number')];
        const signs = [...L.filter((x) => typeof x === 'string'), '=', ...Rt.filter((x) => typeof x === 'string')];
        const balanced = (sg) => { const eq = sg.indexOf('='); if (eq < 0 || sg.indexOf('=', eq + 1) >= 0) return false; const t = []; nums.forEach((n, i) => { t.push(n); if (i < sg.length) t.push(sg[i]); }); const l = t.slice(0, 2 * eq + 1), r = t.slice(2 * eq + 2); const a = ev(l), b = ev(r); return a !== null && a === b; };
        const ansS = signs.join(', ');
        const perms = new Set();
        for (let g = 0; g < 60; g++) perms.add(shuffle(signs).join(', '));
        const bad = [...perms].filter((p) => p !== ansS && !balanced(p.split(', ')));
        if (bad.length < 3) continue;
        const stars = nums.map((n) => N(n)).join(' * ');
        return mkS({
          en: `Select the correct combination of mathematical signs to sequentially replace the * signs and balance the equation: ${stars}`,
          bn: `* চিহ্নগুলোর জায়গায় ক্রমানুসারে কোন চিহ্নগুলো বসালে সমীকরণটি মিলবে? ${stars}`,
          ans: ansS, wrong: shuffle(bad),
          steps: ['প্রতিটি অপশন বসিয়ে দুই দিকের মান আলাদা করে BODMAS-এ হিসাব করো — দুই দিক সমান হলেই সঠিক', `${ansS} বসালে: ${show(L)} = ${show(Rt)}`, `বাঁদিক = ${N(ev(L))}`, `ডানদিক = ${N(ev(Rt))} ✓`, `উত্তর ${ansS}`],
          trick: '= চিহ্ন কোথায় বসছে আগে দেখো; = এর ডানে শুধু একটি সংখ্যা থাকলে বাঁদিককে তার সমান বানাও।',
        });
      }
    },
  },
  {
    id: 'correqn', lvl: 2, bn: 'চিহ্ন বদলের পর কোন সমীকরণ সঠিক',
    gen() {
      const mode = ri(0, 2);
      let m, keys = OPS, pre, preB;
      if (mode === 0) { m = derange(); pre = mapTxt(m); preB = mapTxtB(m); }
      else if (mode === 1) {
        const L4 = pick([['P', 'Q', 'R', 'S'], ['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['W', 'X', 'Y', 'Z']]), rm = shuffle(OPS);
        m = Object.fromEntries(L4.map((x, i) => [x, rm[i]])); keys = L4;
        pre = L4.map((x) => `'${x}' denotes '${m[x]}'`).join(', '); preB = L4.map((x) => `'${x}' দিয়ে '${m[x]}' বোঝায়`).join(', ');
      } else {
        const [p, q] = sample(OPS, 2); m = { [p]: q, [q]: p };
        pre = `the signs '${p}' and '${q}' are interchanged`; preB = `'${p}' ও '${q}' চিহ্ন অদলবদল করা হয়`;
      }
      const im = inv(m);
      const exps = Array.from({ length: 4 }, () => genExpr(3, { hi: 150 }));
      const k = ri(0, 3);
      const vals = exps.map((e, i) => (i === k ? ev(e) : ev(e) + pick([-3, -2, -1, 1, 2, 4])));
      const opts = exps.map((e, i) => `${show(subT(e, im))} = ${N(vals[i])}`);
      if (new Set(opts).size < 4 || keys.length < 0) return types.find((t) => t.id === 'correqn').gen();
      return mkS({
        en: `If ${pre}, which of the following equations is correct?`,
        bn: `যদি ${preB}, তবে নিচের কোন সমীকরণটি সঠিক?`,
        ans: opts[k], wrong: opts.filter((x, i) => i !== k),
        steps: ['প্রতিটি অপশনে চিহ্ন বদলে আসল রাশি লেখো এবং BODMAS-এ বাঁদিক হিসাব করো', `সঠিক: ${show(exps[k])} = ${N(ev(exps[k]))} ✓`, ...exps.filter((e, i) => i !== k).slice(0, 2).map((e) => `${show(e)} = ${N(ev(e))}, কিন্তু দেওয়া মান অন্য → ✗`), `উত্তর ${opts[k]}`],
        trick: 'প্রতিটি অপশনে শুধু একক অঙ্ক (unit digit) মিলিয়ে দেখো — বেশিরভাগ ভুল অপশন সেখানেই ধরা পড়ে।',
      });
    },
  },
  {
    id: 'findx', lvl: 2, bn: 'চিহ্ন বদলের পর অজানা সংখ্যা (?)',
    gen() {
      for (;;) {
        const m = derange(), im = inv(m), real = genExpr(3, { hi: 150 }), R = ev(real);
        const idx = pick([0, 2, 4, 6]), x = real[idx];
        const test = (y) => { const t = [...real]; t[idx] = y; return ev(t) === R; };
        const cands = [x + 1, x - 1, x + 2, x * 2, x + 4, Math.max(1, x - 3)].filter((y) => y > 0 && y !== x && !test(y));
        if (cands.length < 3) continue;
        const shown = subT(real, im).map((t, i) => (i === idx ? '?' : t));
        return mk({
          en: `If ${mapTxt(m)}, then find the value of '?' in: ${show(shown)} = ${N(R)}`,
          bn: `যদি ${mapTxtB(m)}, তবে ${show(shown)} = ${N(R)} সমীকরণে '?'-এর মান কত?`,
          ans: x, wrong: cands,
          steps: [`চিহ্ন বদলাও: ${show(real.map((t, i) => (i === idx ? '?' : t)))} = ${N(R)}`, `অপশন বসিয়ে যাচাই (উল্টো হিসাবের চেয়ে দ্রুত): ? = ${x} বসাও`, ...compress(trace(real), 3), `ডানদিক ${N(R)} মেলে ✓ → ? = ${x}`],
          trick: 'অজানা বের করতে সমীকরণ সমাধান না করে অপশন বসিয়ে দেখো — যেটিতে দুই দিক মেলে সেটিই উত্তর।',
        });
      }
    },
  },
  {
    id: 'numrel', lvl: 2, bn: 'সংখ্যা-সম্পর্ক কোড (7 ★ 3 = 58 …)',
    gen() {
      for (;;) {
        const r = pick(REL), e1 = pairAB(), e2 = pairAB(), q = pairAB(), s = pick(SYMS);
        if (e1[0] === e2[0] && e1[1] === e2[1]) continue;
        if (REL.some((x) => x !== r && x.f(...e1) === r.f(...e1) && x.f(...e2) === r.f(...e2))) continue;
        const ans = r.f(...q), wrong = [...new Set(REL.filter((x) => x !== r).map((x) => x.f(...q)))].filter((x) => x !== ans);
        if (wrong.length < 3) continue;
        return mkS({
          en: `If ${e1[0]} ${s} ${e1[1]} = ${r.f(...e1)} and ${e2[0]} ${s} ${e2[1]} = ${r.f(...e2)}, then ${q[0]} ${s} ${q[1]} = ?`,
          bn: `যদি ${e1[0]} ${s} ${e1[1]} = ${r.f(...e1)} এবং ${e2[0]} ${s} ${e2[1]} = ${r.f(...e2)} হয়, তবে ${q[0]} ${s} ${q[1]} = ?`,
          ans, wrong: shuffle(wrong),
          steps: [`প্রথম উদাহরণে নিয়ম খোঁজো: বর্গ, যোগ-বিয়োগ, গুণ, পাশাপাশি লেখা — কোনটি ${r.f(...e1)} দেয়?`, `নিয়ম: ${r.t} (a = ${e1[0]}, b = ${e1[1]} → ${r.f(...e1)})`, `দ্বিতীয় উদাহরণে যাচাই: a = ${e2[0]}, b = ${e2[1]} → ${r.f(...e2)} ✓ (দুটোতে মিললে তবেই নিয়ম নিশ্চিত)`, `${q[0]} ${s} ${q[1]}: ${r.t} = ${ans}`],
          trick: 'উত্তর অনেক বড় হলে "পাশাপাশি লেখা" বা বর্গ ভাবো; প্রথম উদাহরণে পাওয়া নিয়ম দ্বিতীয়টিতে যাচাই না করে এগিয়ো না।',
        });
      }
    },
  },
  {
    id: 'swapboth', lvl: 3, bn: 'চিহ্ন ও সংখ্যা দুটোই অদলবদল — কোন সমীকরণ ঠিক',
    gen() {
      for (;;) {
        const [p, q] = sample(OPS, 2), n1 = ri(2, 9);
        let n2; do { n2 = ri(2, 9); } while (n2 === n1);
        const T = (t) => t.map((x) => (x === p ? q : x === q ? p : x === n1 ? n2 : x === n2 ? n1 : x));
        const exps = Array.from({ length: 4 }, () => genExpr(3, { max: 12, hi: 150 }));
        const k = ri(0, 3);
        const eqs = exps.map((e, i) => { const v = ev(e) + (i === k ? 0 : pick([-2, -1, 1, 3])); return [...T(e), '=', ...T([v])]; });
        const isOk = (eq) => { const j = eq.indexOf('='), l = T(eq.slice(0, j)), r = T(eq.slice(j + 1)); const a = ev(l), b = ev(r); return a !== null && a === b; };
        if (eqs.filter(isOk).length !== 1 || !isOk(eqs[k])) continue;
        if (!exps[k].some((x) => x === n1 || x === n2 || x === p || x === q)) continue;
        const opts = eqs.map(show);
        if (new Set(opts).size < 4) continue;
        return mkS({
          en: `If the signs '${p}' and '${q}' are interchanged and the numbers ${n1} and ${n2} are interchanged, which of the following equations becomes correct?`,
          bn: `'${p}' ও '${q}' চিহ্ন এবং ${n1} ও ${n2} সংখ্যা অদলবদল করলে নিচের কোন সমীকরণটি সঠিক হবে?`,
          ans: opts[k], wrong: opts.filter((x, i) => i !== k),
          steps: ['প্রতিটি অপশনে দুটো বদলই করো: চিহ্ন অদলবদল এবং সংখ্যা অদলবদল (ডানদিকেও সংখ্যা বদলাতে পারে)', `সঠিক অপশন বদলের পর: ${show(T(eqs[k]))}`, ...compress(trace(exps[k]), 3), `বাঁদিক = ডানদিক = ${N(ev(exps[k]))} ✓; বাকি অপশনে মেলে না`],
          trick: 'আগে যে অপশনে বদল দরকার শুধু সেখানে মন দাও; ডানদিকের সংখ্যাটাও বদলাতে পারে — এটা ভুলে যাওয়াই ফাঁদ।',
        });
      }
    },
  },
  {
    id: 'condop', lvl: 3, bn: 'শর্তসাপেক্ষ সংজ্ঞার চিহ্ন',
    gen() {
      const [c1, c2] = sample(COND, 2), [s1, s2] = sample(SYMS, 2);
      const a = ri(2, 12), b = ri(2, 12), c = ri(2, 12), m1 = c1.f(a, b), v = c2.f(m1, c);
      return mkS({
        en: `a ${s1} b = ${c1.t}. a ${s2} b = ${c2.t}. Find the value of (${a} ${s1} ${b}) ${s2} ${c}.`,
        bn: `a ${s1} b = ${c1.t}। a ${s2} b = ${c2.t}। (${a} ${s1} ${b}) ${s2} ${c}-এর মান কত?`,
        ans: String(v), wrong: nwrong(v, [c1.f(c2.f(a, b), c), c2.f(c, m1), c2.f(a + b, c)]),
        steps: ['আগে শর্ত পরীক্ষা, তারপর সূত্র — কারণ শর্ত ঠিক করে কোন সূত্র খাটবে', `${a} ${s1} ${b}: ${c1.w(a, b)} = ${m1}`, `${m1} ${s2} ${c}: ${c2.w(m1, c)}`, `= ${v}`],
        trick: 'প্রতিটি ধাপে নতুন সংখ্যা দিয়ে শর্ত আবার পরীক্ষা করো — আগের ধাপের শর্ত টেনে আনাই ভুল।',
      });
    },
  },
  {
    id: 'symbrk', lvl: 3, bn: 'bracket-সহ চিহ্ন বদল (BODMAS)',
    gen() {
      for (;;) {
        const b1 = genExpr(1, { max: 15, hi: 60 }), b2 = genExpr(1, { max: 15, hi: 60 }), o = sample(OPS, 2), e = ri(2, 9);
        const real = [b1, o[0], b2, o[1], e], v = ev(real);
        if (v === null || v < 1 || v > 400) continue;
        const m = derange(), im = inv(m), shown = subT(real, im);
        const wrongB = ev([...b1, o[0], ...b2, o[1], e]);
        return mkS({
          en: `If ${mapTxt(m)}, then what is the value of ${show(shown)}?`,
          bn: `যদি ${mapTxtB(m)}, তবে ${show(shown)}-এর মান কত?`,
          ans: String(v), wrong: nwrong(v, [wrongB, ev(shown), evL([ev(b1), o[0], ev(b2), o[1], e])].filter((x) => x !== null)),
          steps: [`চিহ্ন বদলাও (bracket-এর ভিতরেও): ${show(real)}`, ...compress(trace(real), 4), `উত্তর ${v}`],
          trick: 'bracket-এর ভিতরের চিহ্নও বদলাতে হয়; তারপর B → ×÷ → +− ক্রমে হিসাব।',
        });
      }
    },
  },
  {
    id: 'numrel3', lvl: 3, bn: 'কঠিন সংখ্যা-সম্পর্ক (বর্গ/ঘন/পাশাপাশি)',
    gen() {
      for (;;) {
        const r = pick(REL3), e1 = pairAB(), e2 = pairAB(), q = pairAB(), s = pick(SYMS);
        if (e1[0] === e2[0] && e1[1] === e2[1]) continue;
        const ALL = [...REL, ...REL3];
        if (ALL.some((x) => x !== r && x.f(...e1) === r.f(...e1) && x.f(...e2) === r.f(...e2))) continue;
        const ans = r.f(...q), wrong = [...new Set(ALL.filter((x) => x !== r).map((x) => x.f(...q)))].filter((x) => x !== ans && x.length >= ans.length - 1);
        if (wrong.length < 3) continue;
        return mkS({
          en: `If ${e1[0]} ${s} ${e1[1]} = ${r.f(...e1)} and ${e2[0]} ${s} ${e2[1]} = ${r.f(...e2)}, then ${q[0]} ${s} ${q[1]} = ?`,
          bn: `যদি ${e1[0]} ${s} ${e1[1]} = ${r.f(...e1)} এবং ${e2[0]} ${s} ${e2[1]} = ${r.f(...e2)} হয়, তবে ${q[0]} ${s} ${q[1]} = ?`,
          ans, wrong: shuffle(wrong),
          steps: [`উত্তরের অঙ্ক-সংখ্যা দেখো: ${r.f(...e1)} — বড় হলে বর্গ/ঘন বা দুটি সংখ্যা পাশাপাশি লেখা`, `নিয়ম: ${r.t} → a = ${e1[0]}, b = ${e1[1]} দিলে ${r.f(...e1)}`, `যাচাই: a = ${e2[0]}, b = ${e2[1]} → ${r.f(...e2)} ✓`, `${q[0]} ${s} ${q[1]} = ${ans}`],
          trick: 'উত্তরটা দুই ভাগে ভেঙে দেখো (যেমন 4964 = 49 | 64 = 7² | 8²) — "পাশাপাশি" নিয়ম এভাবেই ধরা পড়ে।',
        });
      }
    },
  },
  {
    id: 'tripleset', lvl: 3, bn: 'একই নিয়মের সংখ্যা-সেট বাছাই',
    gen() {
      for (;;) {
        const r = pick(TRI), ex = [r.mk(...pairAB()), r.mk(...pairAB())];
        if (TRI.some((x) => x !== r && ex.every((e) => x.ok(...e)))) continue;
        const right = r.mk(...pairAB());
        if (ex.some((e) => e.join() === right.join())) continue;
        const wr = [];
        for (let g = 0; g < 40 && wr.length < 3; g++) {
          const base = pick(TRI.filter((x) => x !== r)).mk(...pairAB());
          const w = Math.random() < 0.5 ? base : [right[0], right[1], right[2] + pick([-2, -1, 1, 2])];
          if (!r.ok(...w) && !wr.some((x) => x.join() === w.join()) && w.every((n) => n > 0)) wr.push(w);
        }
        if (wr.length < 3) continue;
        return mkS({
          en: `Select the set in which the numbers are related in the same way as are the numbers of the given sets: ${trip(ex[0])}, ${trip(ex[1])}`,
          bn: `যে সেটের সংখ্যাগুলো প্রদত্ত সেটগুলোর মতো একই নিয়মে সম্পর্কিত, সেটি বাছো: ${trip(ex[0])}, ${trip(ex[1])}`,
          ans: trip(right), wrong: wr.map(trip),
          steps: [`প্রথম সেট ${trip(ex[0])}: নিয়ম খোঁজো → ${r.t}`, `দ্বিতীয় সেটে যাচাই: ${trip(ex[1])} ✓ — দুটোতে মেলা নিয়মই আসল`, `অপশন ${trip(right)}: নিয়ম খাটে ✓`, `বাকিগুলোতে নিয়ম খাটে না → উত্তর ${trip(right)}`],
          trick: 'দুই প্রান্তের সংখ্যা (a, c) দিয়ে মাঝেরটা বা শেষেরটা কীভাবে আসে দেখো; সাধারণ নিয়ম: গুণ ± একটি সংখ্যা, যোগ × 2, গড় ± 1।',
        });
      }
    },
  },
];

const lessons = [
  {
    t: 'শূন্য থেকে: BODMAS ও চিহ্ন-বদলের প্রশ্ন', lvl: 1, drill: ['symsub', 'letterop', 'revop'],
    points: [
      'প্রশ্ন দেখতে কেমন: "+ মানে ×, × মানে − … হলে 18 + 3 × 4 − 2 = ?" — অর্থাৎ চিহ্নগুলো ছদ্মবেশে আছে।',
      'ধাপ 1: প্রতিটি চিহ্ন তার আসল মানে বদলে রাশিটা নতুন করে লেখো। ধাপ 2: BODMAS মেনে হিসাব।',
      'BODMAS: Bracket → Of → Division/Multiplication (বাঁ থেকে যেটি আগে) → Addition/Subtraction (বাঁ থেকে)।',
      'কেন BODMAS: গুণ আসলে বারবার যোগ, তাই সেটিকে আগে একটি সংখ্যায় পরিণত না করলে যোগের সাথে মেশানো যায় না — সবাই একই ফল পেতে এই নিয়ম।',
      '× আর ÷ সমান শক্তিশালী, + আর − সমান শক্তিশালী — একই স্তরে বাঁ থেকে ডানে।',
      'সাধারণ ফাঁদ: চিহ্ন বদলে বাঁ থেকে সরাসরি হিসাব করা (BODMAS না মেনে) — এই ভুল উত্তর অপশনে থাকে।',
    ],
    formula: ['Order: Brackets → Of → ÷ / × (left to right) → + / − (left to right)', 'Rewrite first, calculate later'],
    exs: [
      { q: '+ মানে ×, − মানে ÷, × মানে +, ÷ মানে − হলে 6 + 4 − 2 × 5 ÷ 3 = ?', steps: ['আসল রাশি: 6 × 4 ÷ 2 + 5 − 3', '6 × 4 = 24, 24 ÷ 2 = 12', '12 + 5 − 3 = 14'] },
      { q: 'P = +, Q = −, R = ×, S = ÷ হলে 20 S 4 R 3 P 7 Q 2 = ?', steps: ['20 ÷ 4 × 3 + 7 − 2', '20 ÷ 4 = 5, 5 × 3 = 15', '15 + 7 − 2 = 20'] },
    ],
  },
  {
    t: 'নতুন চিহ্নের সংজ্ঞা (a ★ b = …)', lvl: 1, drill: ['opdef', 'newop'],
    points: [
      'সংজ্ঞায় a মানে চিহ্নের বাঁদিকের সংখ্যা, b মানে ডানদিকের সংখ্যা — ক্রম উল্টালে ফল বদলায়।',
      'ধাপ: সংজ্ঞায় a ও b-এর জায়গায় সংখ্যা বসাও, তারপর হিসাব।',
      'দুটি চিহ্ন থাকলে আগে bracket-এর ভিতরের অংশ; তার ফলটাই পরের চিহ্নের a।',
      'কেন bracket আগে: বাইরের চিহ্নের সংজ্ঞায় বসানোর জন্য ভিতরের মানটা আগে জানা দরকার।',
    ],
    exs: [
      { q: 'a ★ b = a² − b হলে 5 ★ 3 = ?', steps: ['a = 5, b = 3', '5² − 3 = 25 − 3', '= 22'] },
      { q: 'a # b = a + 2b, a $ b = a × b হলে (3 # 2) $ 4 = ?', steps: ['3 # 2 = 3 + 4 = 7', '7 $ 4 = 7 × 4', '= 28'] },
    ],
  },
  {
    t: 'অদলবদল: চিহ্ন ও সংখ্যা', lvl: 2, drill: ['swapsign', 'swapnum', 'swapboth'],
    points: [
      '"কোন দুটি চিহ্ন অদলবদল করলে সমীকরণ ঠিক হবে" — প্রতিটি অপশন বসিয়ে BODMAS করো; যেটিতে দুই দিক সমান সেটিই উত্তর।',
      'কেন অপশন-পদ্ধতি: সম্ভাব্য অদলবদল মাত্র 6টি (4টি চিহ্নের জোড়া), অপশন 4টি — সব চেষ্টা করা দ্রুততম ও নিশ্চিত।',
      'দ্রুত বাদ: ÷ যেখানে বসবে সেখানে ভাগ মিলছে কিনা দেখো; না মিললে অপশন বাদ।',
      'সংখ্যা অদলবদলেও একই পদ্ধতি; ডানদিকের সংখ্যাও বদলাতে হতে পারে।',
      'চিহ্ন + সংখ্যা দুটোই অদলবদল হলে দুটো বদল একসাথে করে তবেই হিসাব।',
    ],
    exs: [
      { q: '8 × 4 + 2 − 6 = 10 — কোন দুটি চিহ্ন অদলবদল?', steps: ['+ ও × অদলবদল: 8 + 4 × 2 − 6', '= 8 + 8 − 6 = 10 ✓', 'উত্তর + ও ×'] },
    ],
  },
  {
    t: 'চিহ্ন-ক্রম বসিয়ে সমীকরণ মেলানো', lvl: 2, drill: ['signseq', 'correqn', 'findx'],
    points: [
      '* চিহ্নগুলোর জায়গায় অপশনের চিহ্ন ক্রমে বসাও; = কোথায় পড়ছে দেখে দুই দিক আলাদা হিসাব করো।',
      'কেন দুই দিক আলাদা: = চিহ্ন রাশিকে দুটি স্বাধীন অংশে ভাগ করে; BODMAS প্রতিটি অংশে আলাদাভাবে খাটে।',
      '"কোন সমীকরণ সঠিক" প্রশ্নে প্রতিটি অপশনে চিহ্ন বদলে বাঁদিক হিসাব করো; ডানদিকের সাথে মেলে কিনা দেখো।',
      'অজানা (?) প্রশ্নে অপশন বসিয়ে দেখা দ্রুততম।',
      'একক-অঙ্ক কৌশল: পুরো হিসাব না করে শুধু শেষ অঙ্ক মিলিয়ে অনেক অপশন বাদ দেওয়া যায় (÷ না থাকলে)।',
    ],
    exs: [
      { q: '12 * 4 * 6 * 9 * 2 — অপশন (a) ×, ÷, =, × (b) ÷, ×, =, ×', steps: ['(a) 12 × 4 ÷ 6 = 8, ডানদিক 9 × 2 = 18 → 8 ≠ 18 ✗', '(b) 12 ÷ 4 × 6 = 3 × 6 = 18', 'ডানদিক 9 × 2 = 18 ✓', 'উত্তর (b)'] },
    ],
  },
  {
    t: 'সংখ্যা-সম্পর্ক ও সেট-সম্পর্ক', lvl: 2, drill: ['numrel', 'numrel3', 'tripleset'],
    points: [
      '"7 ★ 3 = 58, 5 ★ 4 = 41 হলে 8 ★ 6 = ?" — দুটি সংখ্যা থেকে ফল কীভাবে আসে খুঁজতে হয়।',
      'পরীক্ষার ক্রম: (1) যোগ/বিয়োগ/গুণ, (2) বর্গের যোগ/বিয়োগ, (3) দুটি ফল পাশাপাশি লেখা (যেমন 104 = 10 | 4)।',
      'কেন দুই উদাহরণে যাচাই জরুরি: একটি উদাহরণ অনেক নিয়মে মিলতে পারে; দুটিতে একসাথে মেলা নিয়ম প্রায় সবসময় একটিই।',
      'সেট-প্রশ্নে (a, b, c): শেষ সংখ্যা প্রথম দুটি থেকে, বা মাঝেরটি দুই প্রান্ত থেকে কীভাবে আসে দেখো।',
    ],
    exs: [
      { q: '7 ★ 3 = 58, 5 ★ 4 = 41, 8 ★ 6 = ?', steps: ['7² + 3² = 49 + 9 = 58 ✓', '5² + 4² = 25 + 16 = 41 ✓', '8² + 6² = 64 + 36 = 100'] },
      { q: '(17, 26, 37), (48, ?, 80)', steps: ['(17 + 37) ÷ 2 − 1 = 27 − 1 = 26 ✓', '(48 + 80) ÷ 2 − 1 = 64 − 1', '= 63'] },
    ],
  },
  {
    t: 'শর্তসাপেক্ষ চিহ্ন ও bracket-সহ রাশি', lvl: 3, drill: ['condop', 'symbrk'],
    points: [
      'শর্তসাপেক্ষ সংজ্ঞা: "a @ b = a − b যদি a > b, a + b যদি a < b" — প্রতিবার আগে শর্ত, তারপর সূত্র।',
      'কেন প্রতিবার: প্রথম ধাপের ফল নতুন সংখ্যা, তাই পরের ধাপে শর্ত বদলে যেতে পারে।',
      'bracket-সহ চিহ্ন-বদলে bracket-এর ভিতরের চিহ্নও বদলাতে হয়; তারপর bracket আগে হিসাব।',
      'জোড়/বিজোড় শর্তে সংখ্যার ধরন দেখো; যোগফল জোড় কিনা দেখতে শুধু দুটির ধরন যথেষ্ট (জোড় + জোড় = জোড়, বিজোড় + বিজোড় = জোড়)।',
    ],
    exs: [
      { q: 'a @ b = a − b (a > b), a + b (a < b), a × b (a = b); a # b = a × b (দুটিই জোড়), না হলে a + b। (9 @ 4) # 6 = ?', steps: ['9 > 4 → 9 − 4 = 5', '5 # 6: 5 বিজোড় → 5 + 6', '= 11'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['symsub', 'swapsign', 'signseq', 'numrel', 'swapboth'],
    points: [
      'চিহ্ন বদল: আসল রাশিটা আগে লিখে ফেলো — মনে মনে করলে 30% ভুল হয়।',
      'অদলবদল ও "কোন সমীকরণ ঠিক": ÷ যেখানে ভাগ মেলে না সেই অপশন আগে বাদ।',
      'একক-অঙ্ক (unit digit) মিলিয়ে বাদ: যোগ-বিয়োগ-গুণে শেষ অঙ্ক আগে মেলাও।',
      'মানের আন্দাজ: ডানদিকের মান বড় হলে × অবশ্যই বড় সংখ্যার পাশে বসবে।',
      'সংখ্যা-সম্পর্ক: উত্তর বড় হলে বর্গ/পাশাপাশি; ছোট হলে যোগ-বিয়োগ।',
      'চিহ্ন-ক্রম: = এর পরের অংশ ছোট হলে সেটি আগে হিসাব করে বাঁদিকের লক্ষ্যমান জেনে নাও।',
    ],
    exs: [
      { q: '16 ÷ 4 + 3 × 2 − 5 = 9 — কোন দুটি চিহ্ন অদলবদল? (অপশন: + ও ×, ÷ ও −, + ও −, × ও ÷)', steps: ['এখন: 4 + 6 − 5 = 5 ≠ 9', '÷ ও − অদলবদল: 16 − 4 + 3 × 2 ÷ 5 → 6 ÷ 5 ভাগ যায় না → বাদ', '+ ও × অদলবদল: 16 ÷ 4 × 3 + 2 − 5 = 12 + 2 − 5 = 9 ✓', 'উত্তর + ও ×'] },
    ],
  },
];

const notes = {
  concept: [
    'গাণিতিক ক্রিয়ার প্রশ্নে আসল পরীক্ষা হলো BODMAS আর মনোযোগ — চিহ্ন বা সংখ্যা ছদ্মবেশে থাকে।',
    'প্রথম নিয়ম: আসল রাশিটা নতুন করে লেখো, তারপর হিসাব।',
    'BODMAS: Bracket → Of → ÷ × (বাঁ থেকে) → + − (বাঁ থেকে)।',
    'সংজ্ঞায়িত চিহ্নে a = বাঁদিকের, b = ডানদিকের সংখ্যা।',
    'অদলবদল প্রশ্নে অপশন বসিয়ে যাচাই সবচেয়ে নিশ্চিত পদ্ধতি।',
    'সংখ্যা-সম্পর্কে নিয়ম দুটি উদাহরণে মিললে তবেই নিশ্চিত।',
    'শর্তসাপেক্ষ চিহ্নে প্রতিটি ধাপে শর্ত নতুন করে পরীক্ষা।',
    'চিহ্ন-ক্রম প্রশ্নে = চিহ্ন রাশিকে দুই স্বাধীন অংশে ভাগ করে।',
  ],
  patterns: [
    { name: 'সরাসরি চিহ্ন বদল', identify: '"If + means ×, − means ÷ …, find the value"', method: ['আসল রাশি লেখো', 'BODMAS'], trap: 'বাঁ থেকে সরাসরি হিসাব', ex: { q: '× মানে +, + মানে × হলে 5 × 3 + 4 = ?', steps: ['5 + 3 × 4', '= 5 + 12 = 17'] }, types: ['symsub'] },
    { name: 'অক্ষর = চিহ্ন', identify: '"P denotes +, Q denotes −…"', method: ['অক্ষর বদলে চিহ্ন বসাও', 'BODMAS'], ex: { q: 'A = ÷, B = + হলে 24 A 6 B 3 = ?', steps: ['24 ÷ 6 + 3', '= 7'] }, types: ['letterop'] },
    { name: 'দুটি চিহ্ন অদলবদল করে মান', identify: '"If + and × are interchanged, find the value"', method: ['দুই চিহ্নই উল্টে বসাও', 'BODMAS'], ex: { q: '− ও ÷ অদলবদলে 20 − 5 ÷ 2 = ?', steps: ['20 ÷ 5 − 2', '= 2'] }, types: ['revop'] },
    { name: 'সংজ্ঞায়িত চিহ্ন', identify: '"a ★ b = a² + b²; find 3 ★ 4"', method: ['a, b বসাও', 'হিসাব'], ex: { q: 'a ★ b = 2a + 3b; 4 ★ 5', steps: ['8 + 15', '= 23'] }, types: ['opdef'] },
    { name: 'দুটি সংজ্ঞা একসাথে', identify: '"(3 # 2) $ 4"', method: ['ভিতরের ফল আগে', 'সেটাই পরের a'], ex: { q: 'a # b = a + b, a $ b = a × b − 1; (2 # 3) $ 4', steps: ['2 # 3 = 5', '5 $ 4 = 19'] }, types: ['newop'] },
    { name: 'শর্তসাপেক্ষ সংজ্ঞা', identify: '"a @ b = a − b if a > b …"', method: ['শর্ত পরীক্ষা', 'সূত্র প্রয়োগ', 'পরের ধাপে আবার শর্ত'], ex: { q: 'a @ b = a × b (a > b) নইলে a + b; 3 @ 7', steps: ['3 > 7 নয়', '3 + 7 = 10'] }, types: ['condop'] },
    { name: 'কোন চিহ্ন অদলবদলে সমীকরণ ঠিক', identify: '"Which two signs should be interchanged"', method: ['প্রতিটি অপশন বসাও', 'BODMAS', 'দুই দিক মেলাও'], shortcut: '÷ এর ভাগ না মিললে অপশন বাদ', ex: { q: '6 + 3 × 2 − 4 = 16 — কোন অদলবদল?', steps: ['এখন: 6 + 6 − 4 = 8 ≠ 16', '− ও + অদলবদল: 6 − 3 × 2 + 4 = 4 ✗', '+ ও × অদলবদল: 6 × 3 + 2 − 4 = 16 ✓'] }, types: ['swapsign'] },
    { name: 'কোন সংখ্যা অদলবদলে সমীকরণ ঠিক', identify: '"Which two numbers should be interchanged"', method: ['প্রতিটি সংখ্যা-জোড়া বসাও', 'হিসাব'], ex: { q: '4 × 3 + 6 = 22?', steps: ['3 ও 6 অদলবদল: 4 × 6 + 3 = 27 ✗', '4 ও 6: 6 × 3 + 4 = 22 ✓'] }, types: ['swapnum'] },
    { name: 'চিহ্ন + সংখ্যা দুটোই অদলবদল', identify: '"If + and × are interchanged and 4 and 6 are interchanged, which equation is correct"', method: ['প্রতিটি অপশনে দুটো বদল', 'দুই দিক হিসাব'], trap: 'ডানদিকের সংখ্যা বদলাতে ভুলে যাওয়া', ex: { q: '+ ↔ ×, 2 ↔ 3: 3 + 4 × 2 = 11?', steps: ['বদলে: 2 × 4 + 3', '= 11 ✓'] }, types: ['swapboth'] },
    { name: 'চিহ্ন-ক্রম বসিয়ে মেলানো', identify: '"12 * 4 * 3 * 6 * 2 — select the signs"', method: ['অপশন ক্রমে বসাও', '= এর দুই দিক আলাদা হিসাব'], ex: { q: '9 * 3 * 2 * 15 — অপশন (a) ×, −, = (b) +, ×, =', steps: ['(a) 9 × 3 − 2 = 25 ≠ 15 ✗', '(b) 9 + 3 × 2 = 9 + 6 = 15 ✓'] }, types: ['signseq'] },
    { name: 'চিহ্ন বদলের পর সঠিক সমীকরণ', identify: '"If … which of the following equations is correct"', method: ['প্রতিটি অপশনে চিহ্ন বদল', 'বাঁদিক হিসাব', 'ডানদিকের সাথে তুলনা'], shortcut: 'একক অঙ্ক মিলিয়ে বাদ', ex: { q: '+ মানে −, − মানে +: 10 + 4 − 2 = 8?', steps: ['10 − 4 + 2', '= 8 ✓'] }, types: ['correqn'] },
    { name: 'চিহ্ন বদলের পর অজানা সংখ্যা', identify: '"find the value of ?"', method: ['চিহ্ন বদলাও', 'অপশন বসিয়ে যাচাই'], ex: { q: '× মানে +: 5 × ? = 12', steps: ['5 + ? = 12', '? = 7'] }, types: ['findx'] },
    { name: 'সংখ্যা-সম্পর্ক কোড', identify: '"If 7 ★ 3 = 58, 5 ★ 4 = 41, then 8 ★ 6 = ?"', method: ['যোগ/গুণ/বর্গ/পাশাপাশি পরীক্ষা', 'দ্বিতীয় উদাহরণে যাচাই'], ex: { q: '6 @ 2 = 84, 9 @ 4 = 135', steps: ['6 + 2 = 8, 6 − 2 = 4 → 84', '9 + 4 = 13, 9 − 4 = 5 → 135 ✓'] }, types: ['numrel', 'numrel3'] },
    { name: 'সেট-সম্পর্ক (a, b, c)', identify: '"Select the set related in the same way as (17, 26, 37)"', method: ['দুই প্রান্ত থেকে মাঝের সংখ্যা', 'বা প্রথম দুটি থেকে শেষটি'], ex: { q: '(4, 5, 24), (6, 3, ?)', steps: ['4 × 5 + 4 = 24 ✓', '6 × 3 + 6 = 24'] }, types: ['tripleset'] },
    { name: 'bracket-সহ চিহ্ন বদল', identify: 'রাশিতে ( ) আছে এবং চিহ্নের মানে বদলানো', method: ['bracket-এর ভিতরেও বদল', 'bracket আগে'], ex: { q: '+ মানে ×: (3 + 4) − 2', steps: ['(3 × 4) − 2', '= 10'] }, types: ['symbrk'] },
    { name: 'চিহ্ন দিয়ে সম্পর্ক (> < = সংকেতে)', identify: '"If > means +, < means −, + means ÷ … which is true"', method: ['সব চিহ্ন (তুলনার চিহ্নসহ) বদলাও', 'দুই দিক হিসাব করে নতুন তুলনা চিহ্ন সত্য কিনা দেখো'], ex: { q: '> মানে +, + মানে >: 5 > 3 + 7 সত্য?', steps: ['5 + 3 > 7', '8 > 7 ✓ সত্য'] } },
  ],
  mistakes: [
    'চিহ্ন বদলে BODMAS না মেনে বাঁ থেকে হিসাব।',
    'অদলবদলে শুধু একটি চিহ্ন বদলানো।',
    'সংজ্ঞায় a ও b উল্টে বসানো।',
    'শর্তসাপেক্ষ চিহ্নে দ্বিতীয় ধাপে শর্ত পরীক্ষা না করা।',
    'সংখ্যা-অদলবদলে ডানদিকের সংখ্যা বাদ রাখা।',
    'সংখ্যা-সম্পর্কে একটি উদাহরণে মিলেই নিয়ম ধরে নেওয়া।',
    'bracket-এর ভিতরের চিহ্ন বদলাতে ভুলে যাওয়া।',
  ],
  revise: [
    'BODMAS: B → O → ÷× (L→R) → +− (L→R)',
    'Rewrite the real expression first',
    'a ★ b: a = left number, b = right number',
    'Nested: inner bracket result becomes the new a',
    'Swap questions: try each option, check both sides',
    '÷ must divide exactly — quick elimination',
    'Unit-digit check eliminates options fast',
    'Number relation: test +, ×, squares, concatenation; verify on 2nd example',
    'Set relation: middle from ends, or last from first two',
    'Conditional op: test the condition at every step',
  ],
};

const calcs = [
  {
    id: 'sub', name: 'চিহ্ন বদলে BODMAS হিসাব', fields: [{ k: 'e', l: 'রাশি (যেমন 6 + 4 − 2 × 5 ÷ 3)', d: '6 + 4 − 2 × 5 ÷ 3', text: true }, { k: 'm', l: 'বদল (যেমন +×,−÷,×+,÷−)', d: '+×,−÷,×+,÷−', text: true }],
    run: ({ e, m }) => {
      const norm = (s) => String(s).replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−').replace(/x/g, '×');
      const map = {};
      for (const pr of norm(m).split(',').map((x) => x.trim()).filter(Boolean)) if (pr.length === 2) map[pr[0]] = pr[1];
      const toks = norm(e).match(/\d+|[+−×÷]/g);
      if (!toks || toks.length % 2 === 0) return null;
      const t = toks.map((x, i) => (i % 2 ? map[x] || x : +x));
      const v = ev(t);
      if (v === null) return { ans: 'ভাগ পূর্ণসংখ্যায় মেলে না', steps: [`আসল রাশি: ${show(t)}`] };
      return { ans: String(v), steps: [`আসল রাশি: ${show(t)}`, ...trace(t)] };
    },
  },
  {
    id: 'swap', name: 'কোন চিহ্ন অদলবদলে ঠিক হবে', fields: [{ k: 'e', l: 'বাঁদিক', d: '8 × 4 + 2 − 6', text: true }, { k: 'r', l: 'ডানদিক', d: 10 }],
    run: ({ e, r }) => {
      const norm = String(e).replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−').replace(/x/g, '×');
      const toks = norm.match(/\d+|[+−×÷]/g);
      if (!toks || toks.length % 2 === 0) return null;
      const t = toks.map((x, i) => (i % 2 ? x : +x)), hits = [];
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (ev(swapIn(t, OPS[i], OPS[j])) === r) hits.push(`${OPS[i]} ও ${OPS[j]}`);
      return { ans: hits.length ? hits.join(' / ') : 'কোনো একক অদলবদলে মেলে না', steps: [`এখন মান: ${ev(t) === null ? 'অখণ্ড নয়' : ev(t)}`, 'সব 6টি চিহ্ন-জোড়া অদলবদল করে পরীক্ষা করা হলো', hits.length ? `মিলেছে: ${hits.join(', ')}` : 'মেলেনি'] };
    },
  },
];

export default { id: 'mathops', icon: '±', en: 'Mathematical Operations', bn: 'গাণিতিক ক্রিয়া ও চিহ্ন', color: '#b45309', types, lessons, notes, calcs };
