import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';

// ---------- helpers ----------
const M = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
const fr = (n, d = 1) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(Math.abs(n), d) || 1;
  n /= g; d /= g;
  return d === 1 ? M(n) : `${M(n)}/${d}`;
};
const S = (ts) => {
  let s = '';
  for (const [c, v] of ts) {
    if (!c) continue;
    const a = Math.abs(c), body = v ? (a === 1 ? '' : a) + v : String(a);
    s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
  }
  return s || '0';
};
const Q = (a, b, c, v = 'x') => S([[a, v + '²'], [b, v], [c, '']]);
// normalised equation text: lead positive, common factor removed
const EQ = (a, b, c, v = 'x') => {
  const g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) || 1, s = a < 0 ? -1 : 1;
  return `${Q((s * a) / g, (s * b) / g, (s * c) / g, v)} = 0`;
};
const nz = (lo, hi) => pick([-1, 1]) * ri(lo, hi);
const near = (v) => [M(v + 1), M(v - 1), M(v + 2), M(v - 2)];
const surd = (n) => {
  let k = 1;
  for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) k = i;
  const m = n / (k * k);
  return m === 1 ? String(k) : (k === 1 ? '' : k) + '√' + m;
};
const isSq = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
const pr = (a, b) => (a <= b ? `${M(a)}, ${M(b)}` : `${M(b)}, ${M(a)}`);
const VARS = ['x', 'y', 'z', 't'];
// ---------- round 5: detailed explanation helpers ----------
const P = (n) => (n < 0 ? `(${M(n)})` : String(n)); // wrap negatives in brackets
const D = (n, d) => (d === 1 ? M(n) : `${M(n)}/${d}`); // unreduced fraction display
// put x into ax² + bx + c and show the arithmetic
const plug = (a, b, c, x) => `${a === 1 ? '' : P(a) + ' × '}${P(x)}² + ${P(b)} × ${P(x)} + ${P(c)} = ${M(a * x * x)} + ${P(b * x)} + ${P(c)} = ${M(a * x * x + b * x + c)}`;
// explanation builder — every piece is filled with the question's own numbers
const X = ({ given, find, rule, steps, ans, check, mistake, fast }) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${given}`,
  `🎯 আমাদের বের করতে হবে: ${find}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${rule}`,
  ...steps.map((s, i) => `✏️ ধাপ ${i + 1}: ${s}`),
  `✅ উত্তর: ${ans}`,
  `🔍 মিলিয়ে দেখি: ${check}`,
  `⚠️ সাধারণ ভুল: ${mistake}`,
  ...(fast ? [`⚡ দ্রুত উপায়: ${fast}`] : []),
];
const abc = (a, b, c) => `a = ${M(a)} (x²-এর সহগ), b = ${M(b)} (x-এর সহগ), c = ${M(c)} (ধ্রুবক পদ)`;

const types = [
  {
    id: 'fact', lvl: 1, bn: 'উৎপাদকে বিশ্লেষণ করে বীজ',
    gen() {
      const v = pick(VARS);
      if (Math.random() < 0.65) {
        let r, s; do { r = nz(1, 12); s = nz(1, 12); } while (r === s);
        const b = -(r + s), c = r * s;
        return mkS({
          en: `Find the roots of ${Q(1, b, c, v)} = 0.`, bn: `${Q(1, b, c, v)} = 0 সমীকরণের বীজ দুটো কী?`,
          ans: pr(r, s), wrong: [pr(-r, -s), pr(-r, s), pr(r, -s), pr(r + 1, s - 1)],
          steps: [`এমন দুটো সংখ্যা খোঁজো যাদের যোগফল ${M(b)} ও গুণফল ${M(c)}: ${M(-r)} ও ${M(-s)}`, `${Q(1, b, c, v)} = (${S([[1, v], [-r, '']])})(${S([[1, v], [-s, '']])})`, `প্রতিটা বন্ধনী = 0 → ${v} = ${M(r)} বা ${v} = ${M(s)}`],
          trick: 'বীজের যোগফল = −b, গুণফল = c — অপশন থেকে সরাসরি মেলাও।',
          explain: X({
            given: `${v}-এর দ্বিঘাত সমীকরণ ${Q(1, b, c, v)} = 0; এখানে ${abc(1, b, c)}।`,
            find: `${v}-এর কোন দুটো মান বসালে বাঁদিক 0 হয় — অর্থাৎ বীজ দুটো।`,
            rule: `a = 1 হলে ${v}² + b${v} + c = (${v} − p)(${v} − q) লেখা যায়, যেখানে p + q = −b আর p × q = c — কারণ (${v} − p)(${v} − q) গুণ করলে ${v}² − (p + q)${v} + pq হয়। আর দুটো সংখ্যার গুণফল 0 হলে অন্তত একটা 0, তাই প্রতিটা বন্ধনী = 0 থেকে বীজ পাই।`,
            steps: [
              `এমন দুটো সংখ্যা খুঁজি যাদের গুণফল c = ${M(c)} আর যোগফল b = ${M(b)}।`,
              `${M(-r)} × ${P(-s)} = ${M(c)} এবং ${M(-r)} + ${P(-s)} = ${M(b)} — দুটো শর্তই মিলল।`,
              `তাই ${Q(1, b, c, v)} = (${S([[1, v], [-r, '']])})(${S([[1, v], [-s, '']])})।`,
              `${S([[1, v], [-r, '']])} = 0 হলে ${v} = ${M(r)}; ${S([[1, v], [-s, '']])} = 0 হলে ${v} = ${M(s)}।`,
            ],
            ans: pr(r, s),
            check: `${v} = ${M(r)} বসাই: ${plug(1, b, c, r)}; ${v} = ${M(s)} বসাই: ${plug(1, b, c, s)} ✓। যোগফল ${M(r)} + ${P(s)} = ${M(r + s)} = −b, গুণফল ${M(r)} × ${P(s)} = ${M(c)} = c ✓।`,
            mistake: `বন্ধনী দেখে চিহ্ন উল্টে ${pr(-r, -s)} লেখা — (${S([[1, v], [-r, '']])}) = 0 থেকে ${v} = ${M(r)}, ${M(-r)} নয়; বন্ধনীর সংখ্যাটা অন্য দিকে গেলে চিহ্ন বদলায়।`,
          }),
        });
      }
      let p, q, r; do { p = ri(2, 5); q = nz(1, 9); r = nz(1, 9); } while (gcd(p, Math.abs(q)) !== 1);
      const a = p, b = -(q + p * r), c = q * r;
      return mkS({
        en: `Solve: ${Q(a, b, c, v)} = 0.`, bn: `সমাধান করো: ${Q(a, b, c, v)} = 0।`,
        ans: [fr(q, p), M(r)].join(', '), wrong: [[fr(-q, p), M(-r)].join(', '), [fr(p, q), M(r)].join(', '), [fr(q, p), M(-r)].join(', '), [M(q), M(r)].join(', ')],
        steps: [`a × c = ${M(a * c)}; যোগফল ${M(b)} হয় এমন দুই ভাগ: ${M(-q)} ও ${M(-p * r)}`, `${Q(a, b, c, v)} = (${S([[p, v], [-q, '']])})(${S([[1, v], [-r, '']])})`, `${v} = ${fr(q, p)} অথবা ${v} = ${M(r)}`],
        trick: 'উত্তরের মান বসিয়ে দেখো সমীকরণ 0 হয় কিনা।',
      });
    },
  },
  {
    id: 'sumprod', lvl: 1, bn: 'বীজের যোগফল ও গুণফল',
    gen() {
      let a, b, c; do { a = nz(1, 9); b = nz(1, 15); c = nz(1, 15); } while (Math.abs(a) === Math.abs(b));
      const sum = Math.random() < 0.5, ans = sum ? fr(-b, a) : fr(c, a);
      return mkS({
        en: `Find the ${sum ? 'sum' : 'product'} of the roots of ${Q(a, b, c)} = 0.`, bn: `${Q(a, b, c)} = 0 সমীকরণের বীজগুলোর ${sum ? 'যোগফল' : 'গুণফল'} কত?`,
        ans, wrong: [...(sum ? [fr(b, a), fr(c, a), fr(-a, b), fr(-c, a)] : [fr(-c, a), fr(-b, a), fr(a, c), fr(c, b)]), fr(sum ? -b - 1 : c + 1, a), fr(sum ? -b : c, 2 * a)],
        steps: [`a = ${M(a)}, b = ${M(b)}, c = ${M(c)}`, sum ? 'যোগফল α + β = −b/a' : 'গুণফল αβ = c/a', `= ${sum ? `${M(-b)}/${M(a)}` : `${M(c)}/${M(a)}`}${(sum ? `${M(-b)}/${M(a)}` : `${M(c)}/${M(a)}`) === ans ? '' : ' = ' + ans}`],
        trick: 'যোগফলে মাইনাস (−b/a), গুণফলে নয় (c/a)।',
      });
    },
  },
  {
    id: 'form', lvl: 1, bn: 'বীজ দেওয়া থাকলে সমীকরণ গঠন',
    gen() {
      if (Math.random() < 0.6) {
        let r, s; do { r = nz(1, 12); s = nz(1, 12); } while (r === s || r + s === 0);
        const S1 = r + s, P1 = r * s;
        return mkS({
          en: `Which quadratic equation has roots ${M(r)} and ${M(s)}?`, bn: `কোন দ্বিঘাত সমীকরণের বীজ ${M(r)} ও ${M(s)}?`,
          ans: EQ(1, -S1, P1), wrong: [EQ(1, S1, P1), EQ(1, -S1, -P1), EQ(1, -P1, S1), EQ(1, S1, -P1)],
          steps: ['x² − (বীজের যোগফল)x + (গুণফল) = 0', `যোগফল = ${M(S1)}, গুণফল = ${M(P1)}`, EQ(1, -S1, P1)],
          trick: 'সমীকরণে বীজ বসিয়ে দেখো: দুটোতেই 0 হতে হবে।',
        });
      }
      let p, q, r; do { p = nz(1, 7); q = ri(2, 5); r = nz(1, 9); } while (gcd(Math.abs(p), q) !== 1);
      const a = q, b = -(p + q * r), c = p * r;
      return mkS({
        en: `Form the quadratic equation whose roots are ${fr(p, q)} and ${M(r)}.`, bn: `যে দ্বিঘাত সমীকরণের বীজ ${fr(p, q)} ও ${M(r)}, সেটি কী?`,
        ans: EQ(a, b, c), wrong: [EQ(a, -b, c), EQ(a, b, -c), EQ(p, -(q + p * r), q * r), EQ(a, -(p + r), c)],
        steps: [`যোগফল = ${fr(p, q)} + ${M(r)} = ${fr(p + q * r, q)}, গুণফল = ${fr(p * r, q)}`, `x² − (${fr(p + q * r, q)})x + (${fr(p * r, q)}) = 0`, `${q} দিয়ে গুণ: ${EQ(a, b, c)}`],
        trick: `ভগ্নাংশ বীজ p/q হলে (qx − p) একটা উৎপাদক: (${S([[q, 'x'], [-p, '']])})(${S([[1, 'x'], [-r, '']])}) = 0।`,
      });
    },
  },
  {
    id: 'disc', lvl: 1, bn: 'নিরূপক (discriminant) D = b² − 4ac',
    gen() {
      const a = nz(1, 9), b = nz(1, 15), c = nz(1, 15), D = b * b - 4 * a * c, v = pick(VARS);
      return mkS({
        en: `Find the discriminant of ${Q(a, b, c, v)} = 0.`, bn: `${Q(a, b, c, v)} = 0 সমীকরণের নিরূপক (discriminant) কত?`,
        ans: M(D), wrong: [M(b * b + 4 * a * c), M(-D), M(b - 4 * a * c), M(b * b - 2 * a * c), ...near(D)],
        steps: ['D = b² − 4ac', `= (${M(b)})² − 4 × (${M(a)}) × (${M(c)})`, `= ${b * b} − (${M(4 * a * c)}) = ${M(D)}`],
        trick: 'b ঋণাত্মক হলেও b² ধনাত্মক; a বা c ঋণাত্মক হলে −4ac ধনাত্মক হয়ে যায়।',
      });
    },
  },
  {
    id: 'nature', lvl: 1, bn: 'বীজের প্রকৃতি',
    gen() {
      const kind = ri(1, 4);
      let a, b, c, D;
      for (;;) {
        a = ri(1, 6); b = nz(1, 14); c = nz(1, 14);
        if (kind === 3) { const s = ri(1, 6), t = nz(1, 6); a = s * s; b = 2 * s * t; c = t * t; }
        D = b * b - 4 * a * c;
        if (kind === 1 && D > 0 && isSq(D)) break;
        if (kind === 2 && D > 0 && !isSq(D)) break;
        if (kind === 3) break;
        if (kind === 4 && D < 0) break;
      }
      const opts = ['Real, distinct and rational', 'Real, distinct and irrational', 'Real and equal', 'No real roots'];
      return mkS({
        en: `The roots of ${Q(a, b, c)} = 0 are:`, bn: `${Q(a, b, c)} = 0 সমীকরণের বীজগুলো:`,
        ans: opts[kind - 1], wrong: opts,
        steps: [`D = (${M(b)})² − 4 × ${a} × (${M(c)}) = ${M(D)}`, D > 0 ? `D > 0 → দুটো আলাদা বাস্তব বীজ; ${isSq(D) ? `${D} পূর্ণবর্গ → মূলদ` : `${D} পূর্ণবর্গ নয় → অমূলদ`}` : D === 0 ? 'D = 0 → বীজ দুটো সমান' : 'D < 0 → বাস্তব বীজ নেই', `উত্তর: ${opts[kind - 1]}`],
        trick: 'D > 0 ও পূর্ণবর্গ → মূলদ; D > 0 কিন্তু পূর্ণবর্গ নয় → অমূলদ; D = 0 → সমান; D < 0 → বাস্তব নয়।',
      });
    },
  },
  {
    id: 'oneroot', lvl: 1, bn: 'একটি বীজ জানা থাকলে k বা অন্য বীজ',
    gen() {
      let r, s; do { r = nz(1, 10); s = nz(1, 10); } while (r === s);
      const k = -(r + s), c = r * s;
      if (Math.random() < 0.5) {
        return mkS({
          en: `If ${M(r)} is a root of x² + kx ${c < 0 ? '− ' + -c : '+ ' + c} = 0, find k.`, bn: `x² + kx ${c < 0 ? '− ' + -c : '+ ' + c} = 0 সমীকরণের একটি বীজ ${M(r)} হলে k কত?`,
          ans: M(k), wrong: [M(-k), M(s), M(r + s), ...near(k)],
          steps: [`x = ${M(r)} বসাও: ${r * r} + ${r < 0 ? '(' + M(r) + ')' : r}k ${c < 0 ? '− ' + -c : '+ ' + c} = 0`, `${M(r)}k = ${M(-(r * r) - c)}`, `k = ${M(k)}`],
          trick: 'বিকল্প: গুণফল থেকে অন্য বীজ = c/r, তারপর k = −(যোগফল)।',
        });
      }
      return mkS({
        en: `One root of ${Q(1, k, c)} = 0 is ${M(r)}. Find the other root.`, bn: `${Q(1, k, c)} = 0 সমীকরণের একটি বীজ ${M(r)}। অন্য বীজটি কত?`,
        ans: M(s), wrong: [M(-s), M(k), M(-r), ...near(s)],
        steps: ['বীজের গুণফল = c/a', `${M(r)} × অন্য বীজ = ${M(c)}`, `অন্য বীজ = ${M(c)}/${M(r)} = ${M(s)}`],
        trick: 'যোগফল দিয়েও যাচাই: r + s = −b।',
      });
    },
  },
  {
    id: 'formula', lvl: 2, bn: 'দ্বিঘাত সূত্র: অমূলদ বীজ',
    gen() {
      let p, q; do { p = nz(1, 9); q = ri(2, 30); } while (isSq(q));
      const c = p * p - q, R = surd(q), v = pick(VARS);
      return mkS({
        en: `Find the roots of ${Q(1, -2 * p, c, v)} = 0.`, bn: `${Q(1, -2 * p, c, v)} = 0 সমীকরণের বীজ কী?`,
        ans: `${M(p)} ± ${R}`, wrong: [`${M(-p)} ± ${R}`, `${M(p)} ± ${q}`, `${M(2 * p)} ± ${R}`, `${M(p)} ± ${surd(q + 1) === String(Math.sqrt(q + 1)) ? surd(q + 2) : surd(q + 1)}`],
        steps: [`${v} = [−b ± √(b² − 4ac)]/2a`, `b² − 4ac = ${4 * p * p} − (${M(4 * c)}) = ${4 * q}`, `√${4 * q} = 2${R.startsWith('√') ? R : '×' + R}`, `${v} = [${M(2 * p)} ± 2${R.startsWith('√') ? R : '×' + R}]/2 = ${M(p)} ± ${R}`],
        trick: `b জোড় হলে শর্টকাট: ${v} = −(b/2) ± √((b/2)² − c)।`,
      });
    },
  },
  {
    id: 'eqk', lvl: 2, bn: 'সমান বীজের শর্ত থেকে k',
    gen() {
      if (Math.random() < 0.5) {
        const t = ri(1, 12), c = t * t, v = pick(VARS);
        return mkS({
          en: `Find the values of k for which ${v}² + k${v} + ${c} = 0 has equal roots.`, bn: `k-এর কোন মানে ${v}² + k${v} + ${c} = 0 সমীকরণের বীজ দুটো সমান?`,
          ans: `±${2 * t}`, wrong: [`${2 * t} only`, `±${t}`, `±${4 * t}`, `±${c}`],
          steps: ['সমান বীজ ⇔ D = 0', `k² − 4 × 1 × ${c} = 0`, `k² = ${4 * c} → k = ±${2 * t}`],
          trick: 'বর্গমূল নিলে দুটো মান: + ও − — শুধু ধনাত্মক নেওয়া সাধারণ ভুল।',
        });
      }
      const m = ri(1, 4), s = ri(1, 5), t = ri(1, 6), k = m * s * s, c = m * t * t, b = 2 * m * s * t * pick([-1, 1]);
      return mk({
        en: `If kx² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${c} = 0 has equal roots, find k.`, bn: `kx² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${c} = 0 সমীকরণের বীজ দুটো সমান হলে k কত?`,
        ans: k, wrong: [(b * b) / c, (b * b) / (2 * c), k * 2],
        steps: ['D = 0 → b² = 4ac', `${b * b} = 4 × k × ${c}`, `k = ${b * b}/${4 * c} = ${k}`],
        trick: 'সমান বীজ মানে বাঁদিকটা পূর্ণবর্গ: b² = 4ac।',
      });
    },
  },
  {
    id: 'sym2', lvl: 2, bn: 'α² + β², (α − β)² ও α − β',
    gen() {
      let a, b, c; do { a = ri(1, 4); b = nz(1, 14); c = nz(1, 12); } while (b * b - 4 * a * c <= 0);
      const t = ri(1, 3), v = pick(VARS);
      if (t === 3) {
        let r, s; do { r = nz(1, 12); s = nz(1, 12); } while (r === s);
        const d = Math.abs(r - s);
        return mk({
          en: `If α and β are the roots of ${Q(1, -(r + s), r * s, v)} = 0 and α > β, find α − β.`, bn: `${Q(1, -(r + s), r * s, v)} = 0-এর বীজ α ও β (α > β) হলে α − β কত?`,
          ans: d, wrong: [d * d, Math.abs(r + s) || d + 2, d + 1],
          steps: ['(α − β)² = (α + β)² − 4αβ', `= ${(r + s) ** 2} − (${M(4 * r * s)}) = ${d * d}`, `α − β = √${d * d} = ${d}`],
          trick: 'α − β = √D/|a|।',
        });
      }
      const ans = t === 1 ? fr(b * b - 2 * a * c, a * a) : fr(b * b - 4 * a * c, a * a);
      return mkS({
        en: `If α and β are the roots of ${Q(a, b, c, v)} = 0, find ${t === 1 ? 'α² + β²' : '(α − β)²'}.`, bn: `${Q(a, b, c, v)} = 0-এর বীজ α ও β হলে ${t === 1 ? 'α² + β²' : '(α − β)²'} কত?`,
        ans, wrong: t === 1 ? [fr(b * b + 2 * a * c, a * a), fr(b * b - a * c, a * a), fr(b * b - 4 * a * c, a * a), fr(b * b - 2 * a * c, a)] : [fr(b * b + 4 * a * c, a * a), fr(b * b - 2 * a * c, a * a), fr(b * b - 4 * a * c, a), fr(4 * a * c - b * b, a * a)],
        steps: [`α + β = ${fr(-b, a)}, αβ = ${fr(c, a)}`, t === 1 ? 'α² + β² = (α + β)² − 2αβ' : '(α − β)² = (α + β)² − 4αβ', `= ${fr(b * b, a * a)} − ${t === 1 ? '2' : '4'} × (${fr(c, a)})`, `= ${ans}`],
        trick: t === 1 ? 'সরাসরি: (b² − 2ac)/a²।' : 'সরাসরি: D/a² = (b² − 4ac)/a²।',
      });
    },
  },
  {
    id: 'inv', lvl: 2, bn: '1/α + 1/β, 1/α² + 1/β², α²β + αβ²',
    gen() {
      const a = nz(1, 5), b = nz(1, 12), c = nz(1, 12), t = ri(1, 3);
      const what = ['1/α + 1/β', '1/α² + 1/β²', 'α²β + αβ²'][t - 1];
      const ans = [fr(-b, c), fr(b * b - 2 * a * c, c * c), fr(-b * c, a * a)][t - 1];
      const wr = [[fr(b, c), fr(-c, b), fr(-b, a), fr(c, -b)], [fr(b * b + 2 * a * c, c * c), fr(b * b - 2 * a * c, a * a), fr(b * b, c * c), fr(b * b - 4 * a * c, c * c)], [fr(b * c, a * a), fr(-b * c, a), fr(b * c, a), fr(-b, a)]][t - 1];
      return mkS({
        en: `If α and β are the roots of ${Q(a, b, c)} = 0, find ${what}.`, bn: `${Q(a, b, c)} = 0-এর বীজ α ও β হলে ${what} কত?`,
        ans, wrong: [...wr, fr(ri(2, 9), ri(10, 13)), ...near(ri(20, 40))],
        steps: [`α + β = ${fr(-b, a)}, αβ = ${fr(c, a)}`, ['1/α + 1/β = (α + β)/αβ', '1/α² + 1/β² = (α² + β²)/(αβ)² = [(α + β)² − 2αβ]/(αβ)²', 'α²β + αβ² = αβ(α + β)'][t - 1], `= ${ans}`],
        trick: ['শর্টকাট: −b/c।', 'শর্টকাট: (b² − 2ac)/c²।', 'শর্টকাট: −bc/a²।'][t - 1],
      });
    },
  },
  {
    id: 'diffr', lvl: 2, bn: 'বীজের অন্তর দেওয়া থাকলে k',
    gen() {
      const r = ri(1, 15), d = ri(1, 12), c = r * (r + d), k = 2 * r + d, v = pick(VARS);
      return mk({
        en: `If the roots of ${v}² − k${v} + ${c} = 0 differ by ${d} (k > 0), find k.`, bn: `${v}² − k${v} + ${c} = 0-এর বীজ দুটোর অন্তর ${d} (k > 0) হলে k কত?`,
        ans: k, wrong: [k * k, d * d + 4 * c, Math.sqrt(d * d + 2 * c) % 1 === 0 && Math.sqrt(d * d + 2 * c) !== k ? Math.sqrt(d * d + 2 * c) : k + 2],
        steps: ['(α − β)² = (α + β)² − 4αβ', `${d}² = k² − 4 × ${c}`, `k² = ${d * d} + ${4 * c} = ${k * k}`, `k = ${k}`],
        trick: `যাচাই: বীজ ${r} ও ${r + d} — অন্তর ${d}, গুণফল ${c}।`,
      });
    },
  },
  {
    id: 'reduc', lvl: 2, bn: 'দ্বিঘাতে রূপান্তরযোগ্য সমীকরণ',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        let p, q; do { p = ri(1, 9); q = ri(1, 9); } while (p === q);
        const B = p * p + q * q, C = p * p * q * q, askSum = Math.random() < 0.5;
        return mk({
          en: `Find the ${askSum ? 'sum of the positive roots' : 'product of all the roots'} of x⁴ − ${B}x² + ${C} = 0.`, bn: `x⁴ − ${B}x² + ${C} = 0 সমীকরণের ${askSum ? 'ধনাত্মক বীজগুলোর যোগফল' : 'সব বীজের গুণফল'} কত?`,
          ans: askSum ? p + q : C, wrong: askSum ? [B, p * q, p + q + 2] : [B, p * q, p * p + q * q + 1],
          steps: ['x² = y ধরো: y² − ' + B + 'y + ' + C + ' = 0', `(y − ${p * p})(y − ${q * q}) = 0 → y = ${p * p} বা ${q * q}`, `x = ±${p}, ±${q}`, askSum ? `ধনাত্মক বীজের যোগফল = ${p} + ${q} = ${p + q}` : `গুণফল = (${p})(−${p})(${q})(−${q}) = ${C}`],
          trick: 'x⁴ ও x² থাকলে x² = y বসাও (biquadratic)।',
        });
      }
      if (t === 2) {
        let p, q; do { p = ri(1, 9); q = ri(2, 9); } while (p === q || gcd(p, q) !== 1);
        return mkS({
          en: `Solve: x + 1/x = ${p * p + q * q}/${p * q}.`, bn: `সমাধান করো: x + 1/x = ${p * p + q * q}/${p * q}।`,
          ans: `${fr(p, q)}, ${fr(q, p)}`, wrong: [`${fr(-p, q)}, ${fr(-q, p)}`, `${p}, ${q}`, `${fr(p * p, q * q)}, ${fr(q * q, p * p)}`, `${fr(p + 1, q)}, ${fr(q, p + 1)}`],
          steps: [`${p * p + q * q}/${p * q} = ${p}/${q} + ${q}/${p} হিসেবে ভাঙো`, `x + 1/x = ${p}/${q} + ${q}/${p}`, `তুলনা করে x = ${fr(p, q)} অথবা x = ${fr(q, p)}`],
          trick: 'x + 1/x = a + 1/a হলে x = a বা 1/a — দ্বিঘাত সমাধান না করেই।',
        });
      }
      const n = ri(3, 12), b = ri(1, 12), x = n + b, a = n * n - n - b;
      if (a <= 0) return types.find((T) => T.id === 'reduc').gen();
      return mk({
        en: `Solve for x: √(x + ${a}) = x − ${b}.`, bn: `সমাধান করো: √(x + ${a}) = x − ${b}।`,
        ans: x, wrong: [n, x + 1, b],
        steps: ['দুই দিক বর্গ করো', `x + ${a} = x² − ${2 * b}x + ${b * b}`, `${Q(1, -(2 * b + 1), b * b - a)} = 0`, `বীজ ${x} ও ${M(2 * b + 1 - x)}; ${M(2 * b + 1 - x)} বসালে ডান দিক ঋণাত্মক → বাদ (extraneous)`, `x = ${x}`],
        trick: 'বর্গ করলে বাড়তি বীজ আসে — মূল সমীকরণে বসিয়ে যাচাই করো।',
      });
    },
  },
  {
    id: 'maxq', lvl: 2, bn: 'দ্বিঘাত রাশির সর্বোচ্চ / সর্বনিম্ন মান',
    gen() {
      const a = nz(1, 4), h = nz(1, 8), k = nz(0, 30), b = -2 * a * h, c = a * h * h + k, v = pick(VARS);
      const askX = Math.random() < 0.3;
      return mkS({
        en: askX ? `At what value of ${v} does ${Q(a, b, c, v)} attain its ${a > 0 ? 'minimum' : 'maximum'}?` : `Find the ${a > 0 ? 'minimum' : 'maximum'} value of ${Q(a, b, c, v)}.`,
        bn: askX ? `${v}-এর কোন মানে ${Q(a, b, c, v)}-এর মান ${a > 0 ? 'সর্বনিম্ন' : 'সর্বোচ্চ'}?` : `${Q(a, b, c, v)}-এর ${a > 0 ? 'সর্বনিম্ন' : 'সর্বোচ্চ'} মান কত?`,
        ans: askX ? M(h) : M(k), wrong: askX ? [M(-h), M(k), M(2 * h), ...near(h)] : [M(c), M(-k), M(k + a * h * h), ...near(k)],
        steps: [`${a > 0 ? 'a > 0 → প্যারাবোলা উপরমুখী, শীর্ষে সর্বনিম্ন' : 'a < 0 → প্যারাবোলা নিচমুখী, শীর্ষে সর্বোচ্চ'}`, `শীর্ষবিন্দু: ${v} = −b/2a = ${M(-b)}/${M(2 * a)} = ${M(h)}`, `মান = ${Q(a, b, c, v).replace(new RegExp(v, 'g'), `(${M(h)})`)}`, `= ${M(k)}`],
        trick: `সূত্র: extreme value = c − b²/4a = (4ac − b²)/4a।`,
      });
    },
  },
  {
    id: 'word', lvl: 2, bn: 'কথার অঙ্ক থেকে দ্বিঘাত সমীকরণ',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        const n = ri(5, 60), ask = pick(['smaller', 'larger', 'sum']);
        const ans = { smaller: n, larger: n + 1, sum: 2 * n + 1 }[ask];
        return mk({
          en: `The product of two consecutive positive integers is ${n * (n + 1)}. Find ${ask === 'sum' ? 'their sum' : `the ${ask} integer`}.`,
          bn: `দুটো ক্রমিক ধনাত্মক পূর্ণসংখ্যার গুণফল ${n * (n + 1)}। ${{ smaller: 'ছোট সংখ্যাটি', larger: 'বড় সংখ্যাটি', sum: 'তাদের যোগফল' }[ask]} কত?`,
          ans, wrong: [ans + 1, ans - 1, ask === 'sum' ? 2 * n : n + 2],
          steps: ['সংখ্যা দুটো x ও x + 1', `x(x + 1) = ${n * (n + 1)} → x² + x − ${n * (n + 1)} = 0`, `(x − ${n})(x + ${n + 1}) = 0 → x = ${n} (ধনাত্মক)`, `সংখ্যা দুটো ${n} ও ${n + 1}; উত্তর = ${ans}`],
          trick: `√${n * (n + 1)} ≈ ${n}.5 — তার দুই পাশের পূর্ণসংখ্যাই উত্তর।`,
        });
      }
      if (t === 2) {
        const w = ri(3, 40), d = ri(1, 15), ask = pick(['breadth', 'length', 'perimeter']);
        const ans = { breadth: w, length: w + d, perimeter: 2 * (2 * w + d) }[ask];
        return mk({
          en: `The length of a rectangle exceeds its breadth by ${d} m and its area is ${w * (w + d)} m². Find its ${ask}.`, bn: `একটি আয়তক্ষেত্রের দৈর্ঘ্য প্রস্থের চেয়ে ${d} মি বেশি এবং ক্ষেত্রফল ${w * (w + d)} বর্গমি। ${{ breadth: 'প্রস্থ', length: 'দৈর্ঘ্য', perimeter: 'পরিসীমা' }[ask]} কত?`,
          ans, unit: ' m', wrong: [ask === 'breadth' ? w + d : w, ans + d, ans + 2],
          steps: ['প্রস্থ = x, দৈর্ঘ্য = x + ' + d, `x(x + ${d}) = ${w * (w + d)} → x² + ${d}x − ${w * (w + d)} = 0`, `(x − ${w})(x + ${w + d}) = 0 → x = ${w}`, `প্রস্থ ${w} মি, দৈর্ঘ্য ${w + d} মি; উত্তর = ${ans} মি`],
          trick: 'অপশনের মান দিয়ে গুণফল মিলিয়ে দেখো।',
        });
      }
      const p = ri(2, 15);
      return mk({
        en: `The sum of a positive number and its reciprocal is ${p * p + 1}/${p}. If the number is greater than 1, find it.`, bn: `একটি ধনাত্মক সংখ্যা ও তার অন্যোন্যকের যোগফল ${p * p + 1}/${p}। সংখ্যাটি 1-এর চেয়ে বড় হলে সংখ্যাটি কত?`,
        ans: p, wrong: [p * p + 1, p + 1, p * p],
        steps: [`x + 1/x = ${p * p + 1}/${p} = ${p} + 1/${p}`, `${p}x² − ${p * p + 1}x + ${p} = 0 → (x − ${p})(${p}x − 1) = 0`, `x = ${p} বা 1/${p}; 1-এর বড় → ${p}`],
        trick: 'a + 1/a আকারে ভাঙলেই উত্তর a।',
      });
    },
  },
  {
    id: 'maxw', lvl: 2, bn: 'সর্বোচ্চ মানের কথার অঙ্ক',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        const s = ri(3, 80) * 4;
        return mk({
          en: `Among all rectangles with perimeter ${s} cm, find the maximum possible area.`, bn: `${s} সেমি পরিসীমার সব আয়তক্ষেত্রের মধ্যে সর্বোচ্চ ক্ষেত্রফল কত?`,
          ans: (s / 4) ** 2, unit: ' cm²', wrong: [(s / 2) ** 2, (s / 4) ** 2 / 2, s * 2],
          steps: [`দৈর্ঘ্য + প্রস্থ = ${s / 2}; প্রস্থ x হলে ক্ষেত্রফল = x(${s / 2} − x)`, `= −x² + ${s / 2}x, সর্বোচ্চ যখন x = ${s / 4}`, `ক্ষেত্রফল = ${s / 4} × ${s / 4} = ${(s / 4) ** 2} বর্গসেমি`],
          trick: 'নির্দিষ্ট পরিসীমায় বর্গক্ষেত্রের ক্ষেত্রফল সবচেয়ে বেশি।',
        });
      }
      if (t === 2) {
        const u = ri(1, 20) * 10;
        return mk({
          en: `The height of a ball thrown upward is h = ${u}t − 5t² metres after t seconds. Find the maximum height reached.`, bn: `উপরে ছোড়া একটি বলের t সেকেন্ড পরে উচ্চতা h = ${u}t − 5t² মিটার। সর্বোচ্চ উচ্চতা কত?`,
          ans: (u * u) / 20, unit: ' m', wrong: [(u * u) / 10, (u * u) / 5, u * 5],
          steps: [`সর্বোচ্চ যখন t = −b/2a = ${u}/10 = ${u / 10} সে`, `h = ${u} × ${u / 10} − 5 × ${u / 10}²`, `= ${(u * u) / 10} − ${(u * u) / 20} = ${(u * u) / 20} মি`],
          trick: 'h = ut − 5t² হলে সর্বোচ্চ উচ্চতা = u²/20।',
        });
      }
      const B = ri(1, 5), A = 2 * B * ri(5, 40);
      return mk({
        en: `A shop sells (${A} − ${B === 1 ? '' : B}p) items per day when the price is ₹p per item. Find the maximum daily revenue.`, bn: `দাম প্রতি জিনিস ₹p হলে একটি দোকান দিনে (${A} − ${B === 1 ? '' : B}p)টি জিনিস বিক্রি করে। দৈনিক সর্বোচ্চ আয় কত?`,
        ans: (A * A) / (4 * B), pre: '₹', wrong: [(A * A) / (2 * B), (A * A) / (4 * B) / 2, A * A / B],
        steps: [`আয় R = p(${A} − ${B === 1 ? '' : B}p) = ${A}p − ${B === 1 ? '' : B}p²`, `সর্বোচ্চ যখন p = ${A}/${2 * B} = ${A / (2 * B)}`, `R = ${A / (2 * B)} × ${A - B * (A / (2 * B))} = ₹${(A * A) / (4 * B)}`],
        trick: 'ap − bp²-এর সর্বোচ্চ মান = a²/4b।',
      });
    },
  },
  {
    id: 'sym3', lvl: 3, bn: 'α³ + β³, α/β + β/α, α⁴ + β⁴',
    gen() {
      let a, b, c; do { a = ri(1, 3); b = nz(1, 10); c = nz(1, 10); } while (b * b - 4 * a * c < 0);
      const t = ri(1, 3);
      let ans, steps, wr;
      if (t === 1) {
        const N = -(b ** 3) + 3 * a * b * c, D = a ** 3;
        ans = fr(N, D);
        wr = [fr(-(b ** 3) - 3 * a * b * c, D), fr(-(b ** 3) + 3 * b * c, D), fr(b ** 3 - 3 * a * b * c, D)];
        steps = [`α + β = ${fr(-b, a)}, αβ = ${fr(c, a)}`, 'α³ + β³ = (α + β)³ − 3αβ(α + β)', `= ${fr(-(b ** 3), a ** 3)} − 3 × (${fr(c, a)}) × (${fr(-b, a)})`, `= ${ans}`];
      } else if (t === 2) {
        ans = fr(b * b - 2 * a * c, a * c);
        wr = [fr(b * b - 4 * a * c, a * c), fr(b * b + 2 * a * c, a * c), fr(b * b - 2 * a * c, a * a)];
        steps = [`α/β + β/α = (α² + β²)/αβ`, `α² + β² = ${fr(b * b - 2 * a * c, a * a)}`, `÷ αβ (${fr(c, a)}) → ${ans}`];
      } else {
        const N2 = b * b - 2 * a * c, N = N2 * N2 - 2 * a * a * c * c, D = a ** 4;
        ans = fr(N, D);
        wr = [fr(N2 * N2, D), fr(N + 4 * a * a * c * c, D), fr(N2 * N2 - a * a * c * c, D)];
        steps = [`α² + β² = (b² − 2ac)/a² = ${fr(N2, a * a)}`, `α⁴ + β⁴ = (α² + β²)² − 2(αβ)²`, `= ${fr(N2 * N2, a ** 4)} − 2 × ${fr(c * c, a * a)}`, `= ${ans}`];
      }
      return mkS({
        en: `If α and β are the roots of ${Q(a, b, c)} = 0, find ${['α³ + β³', 'α/β + β/α', 'α⁴ + β⁴'][t - 1]}.`,
        bn: `${Q(a, b, c)} = 0-এর বীজ α ও β হলে ${['α³ + β³', 'α/β + β/α', 'α⁴ + β⁴'][t - 1]} কত?`,
        ans, wrong: [...wr, M(ri(2, 9) * 7), M(ri(10, 19) * 7)],
        steps,
        trick: 'সব symmetric রাশিকে (α + β) ও αβ-এর রূপে লেখো — বীজ আলাদা বের করতে হয় না।',
      });
    },
  },
  {
    id: 'trans', lvl: 3, bn: 'রূপান্তরিত বীজ দিয়ে নতুন সমীকরণ',
    gen() {
      let s, p; do { s = nz(1, 9); p = nz(2, 12); } while (s * s - 4 * p < 0 && Math.random() < 0.5);
      const t = ri(1, 4), k = nz(1, 4), m = ri(2, 3);
      const base = EQ(1, -s, p);
      let ans, what, steps, wr;
      if (t === 1) {
        what = `${m}α and ${m}β`; ans = EQ(1, -m * s, m * m * p);
        wr = [EQ(1, -m * s, m * p), EQ(1, m * s, m * m * p), EQ(m, -s, p)];
        steps = [`নতুন যোগফল = ${m}(α + β) = ${M(m * s)}`, `নতুন গুণফল = ${m * m}αβ = ${M(m * m * p)}`, ans];
      } else if (t === 2) {
        what = `α ${k < 0 ? '− ' + -k : '+ ' + k} and β ${k < 0 ? '− ' + -k : '+ ' + k}`;
        const S2 = s + 2 * k, P2 = p + k * s + k * k; ans = EQ(1, -S2, P2);
        wr = [EQ(1, -(s + k), p + k), EQ(1, -S2, p + k * k), EQ(1, -S2, p), EQ(1, -(s - 2 * k), p - k * s + k * k)];
        steps = [`নতুন যোগফল = (α + β) ${k < 0 ? '− ' + -2 * k : '+ ' + 2 * k} = ${M(S2)}`, `নতুন গুণফল = αβ + ${M(k)}(α + β) + ${k * k} = ${M(p)} + (${M(k * s)}) + ${k * k} = ${M(P2)}`, ans];
      } else if (t === 3) {
        what = '1/α and 1/β'; ans = EQ(p, -s, 1);
        wr = [EQ(1, -s, p), EQ(p, s, 1), EQ(1, -p, s)];
        steps = [`নতুন যোগফল = (α + β)/αβ = ${fr(s, p)}, গুণফল = 1/αβ = ${fr(1, p)}`, `x² − (${fr(s, p)})x + (${fr(1, p)}) = 0`, `${M(p)} দিয়ে গুণ: ${ans}`];
      } else {
        what = 'α² and β²'; const S2 = s * s - 2 * p; ans = EQ(1, -S2, p * p);
        wr = [EQ(1, -s * s, p * p), EQ(1, -S2, p), EQ(1, -(s * s - 4 * p), p * p)];
        steps = [`নতুন যোগফল = α² + β² = ${s * s} − (${M(2 * p)}) = ${M(S2)}`, `নতুন গুণফল = (αβ)² = ${p * p}`, ans];
      }
      return mkS({
        en: `If α and β are the roots of ${base}, find the equation whose roots are ${what}.`, bn: `${base}-এর বীজ α ও β হলে যে সমীকরণের বীজ ${what.replace(' and ', ' ও ')}, সেটি কী?`,
        ans, wrong: [...wr, EQ(1, nz(1, 20), nz(1, 30)), EQ(1, nz(1, 20), nz(1, 30))].filter((w) => w !== ans),
        steps,
        trick: t === 3 ? '1/α, 1/β → সহগগুলো উল্টো ক্রমে লেখো (cx² + bx + a = 0)।' : t === 1 ? 'kα, kβ → x-এর জায়গায় x/k বসাও।' : t === 2 ? 'α + k → x-এর জায়গায় (x − k) বসাও।' : 'নতুন যোগফল ও গুণফল বের করে x² − Sx + P = 0।',
      });
    },
  },
  {
    id: 'ratio', lvl: 3, bn: 'বীজ নির্দিষ্ট অনুপাতে থাকলে k',
    gen() {
      let m, n; do { m = ri(1, 5); n = ri(1, 6); } while (m >= n || gcd(m, n) !== 1);
      const tt = ri(1, 4), v = pick(VARS);
      if (Math.random() < 0.5) {
        const C = m * n * tt * tt, k = (m + n) * tt;
        return mk({
          en: `If the roots of ${v}² − k${v} + ${C} = 0 are in the ratio ${m} : ${n} (k > 0), find k.`, bn: `${v}² − k${v} + ${C} = 0-এর বীজ দুটো ${m} : ${n} অনুপাতে (k > 0) থাকলে k কত?`,
          ans: k, wrong: [m * n * tt, k + m, (m + n) * (m + n)],
          steps: [`বীজ ${m}a ও ${n}a ধরো`, `গুণফল ${m * n}a² = ${C} → a = ${tt}`, `বীজ ${m * tt} ও ${n * tt}; k = যোগফল = ${k}`],
          trick: 'সূত্র: mnb² = (m + n)²ac।',
        });
      }
      const K = ri(1, 4), B = K * (m + n) * tt, C = K * m * n * tt * tt, g = gcd(B, C);
      if (g > 1 && Math.random() < 0.5) return types.find((T) => T.id === 'ratio').gen();
      return mk({
        en: `If the roots of k${v}² − ${B}${v} + ${C} = 0 are in the ratio ${m} : ${n}, find k.`, bn: `k${v}² − ${B}${v} + ${C} = 0-এর বীজ দুটো ${m} : ${n} অনুপাতে থাকলে k কত?`,
        ans: K, wrong: [K + 1, K * 2, (m + n) ** 2],
        steps: ['সূত্র: mn·b² = (m + n)²·a·c', `${m * n} × ${B * B} = ${(m + n) ** 2} × k × ${C}`, `${m * n * B * B} = ${(m + n) ** 2 * C}k`, `k = ${K}`],
        trick: 'অনুপাতে বীজ → mnb² = (m + n)²ac — সরাসরি বসাও।',
      });
    },
  },
  {
    id: 'common', lvl: 3, bn: 'দুটো সমীকরণের সাধারণ বীজ',
    gen() {
      for (;;) {
        const [r, s, w] = [nz(1, 8), nz(1, 8), nz(1, 8)];
        if (r === s || r === w || s === w) continue;
        if (Math.random() < 0.5) {
          return mkS({
            en: `Find the common root of ${EQ(1, -(r + s), r * s)} and ${EQ(1, -(r + w), r * w)}.`, bn: `${EQ(1, -(r + s), r * s)} এবং ${EQ(1, -(r + w), r * w)}-এর সাধারণ বীজ কত?`,
            ans: M(r), wrong: [M(s), M(w), M(-r), ...near(r)],
            steps: [`প্রথমটি: (x − ${M(r)})(x − ${M(s)}) → বীজ ${M(r)}, ${M(s)}`.replace(/− −/g, '+ '), `দ্বিতীয়টি: বীজ ${M(r)}, ${M(w)}`, `সাধারণ বীজ = ${M(r)}`],
            trick: 'বিয়োগ করলে x²-পদ কেটে যায়: (b₁ − b₂)x + (c₁ − c₂) = 0 থেকে সরাসরি সাধারণ বীজ।',
          });
        }
        const C2 = r * w, k = -(r + w);
        if (C2 % s === 0) continue; // otherwise s would also give an integer k
        return mkS({
          en: `If ${EQ(1, -(r + s), r * s)} and x² + kx ${C2 < 0 ? '− ' + -C2 : '+ ' + C2} = 0 have a common root and k is an integer, find k.`,
          bn: `${EQ(1, -(r + s), r * s)} এবং x² + kx ${C2 < 0 ? '− ' + -C2 : '+ ' + C2} = 0-এর একটি সাধারণ বীজ আছে এবং k পূর্ণসংখ্যা হলে k কত?`,
          ans: M(k), wrong: [M(-k), M(-(s + w)), M(r + s), ...near(k)],
          steps: [`প্রথম সমীকরণের বীজ ${M(r)} ও ${M(s)}`, `x = ${M(s)} বসালে k = −[${M(s)} + (${fr(C2, s)})] — পূর্ণসংখ্যা নয়`, `x = ${M(r)} বসাও: ${r * r} + ${r < 0 ? '(' + M(r) + ')' : r}k ${C2 < 0 ? '− ' + -C2 : '+ ' + C2} = 0`, `k = ${M(k)}`],
          trick: 'প্রথম সমীকরণের বীজগুলো একে একে দ্বিতীয়টায় বসাও।',
        });
      }
    },
  },
  {
    id: 'signs', lvl: 3, bn: 'বাস্তব বীজের জন্য k-এর পরিসর',
    gen() {
      const t = ri(1, 2), u = ri(1, 9), c = u * u, v = pick(VARS);
      if (t === 1) {
        const real = Math.random() < 0.5;
        const A = `k ≤ −${2 * u} or k ≥ ${2 * u}`, B = `−${2 * u} < k < ${2 * u}`;
        return mkS({
          en: `For what values of k does ${v}² + k${v} + ${c} = 0 have ${real ? 'real roots' : 'no real roots'}?`, bn: `k-এর কোন মানগুলোর জন্য ${v}² + k${v} + ${c} = 0 সমীকরণের ${real ? 'বাস্তব বীজ আছে' : 'কোনো বাস্তব বীজ নেই'}?`,
          ans: real ? A : B, wrong: [real ? B : A, `k ≥ ${2 * u} only`, `−${u} ≤ k ≤ ${u}`, `k ≤ −${u} or k ≥ ${u}`],
          steps: [real ? 'বাস্তব বীজ ⇔ D ≥ 0' : 'বাস্তব বীজ নেই ⇔ D < 0', `D = k² − ${4 * c}`, real ? `k² ≥ ${4 * c} → |k| ≥ ${2 * u}` : `k² < ${4 * c} → |k| < ${2 * u}`, real ? A : B],
          trick: 'k² ≥ a² মানে k ≤ −a অথবা k ≥ a — শুধু k ≥ a লেখা অর্ধেক উত্তর।',
        });
      }
      let b, cc; do { b = nz(1, 12); cc = ri(1, 9); } while ((b * b) % (4 * cc) !== 0 && Math.random() < 0.7);
      const lim = fr(b * b, 4 * cc);
      return mkS({
        en: `Find the range of k for which k${v}² ${b < 0 ? '−' : '+'} ${Math.abs(b)}${v} + ${cc} = 0 has real roots (k ≠ 0).`, bn: `k-এর কোন পরিসরে k${v}² ${b < 0 ? '−' : '+'} ${Math.abs(b)}${v} + ${cc} = 0 (k ≠ 0) সমীকরণের বাস্তব বীজ আছে?`,
        ans: `k ≤ ${lim}, k ≠ 0`, wrong: [`k ≥ ${lim}`, `k < ${lim}, k ≠ 0`, `k ≤ ${fr(b * b, 2 * cc)}, k ≠ 0`, `k ≤ ${fr(4 * cc, b * b)}, k ≠ 0`],
        steps: ['D ≥ 0 → b² − 4ac ≥ 0', `${b * b} − ${4 * cc}k ≥ 0`, `k ≤ ${b * b}/${4 * cc} = ${lim}`, 'আর দ্বিঘাত থাকতে হলে k ≠ 0'],
        trick: 'বাস্তব বীজ মানে D ≥ 0 (সমান বীজও বাস্তব) — তাই ≤, < নয়।',
      });
    },
  },
  {
    id: 'nest', lvl: 3, bn: 'অসীম নেস্টেড করণী (দ্বিঘাতে রূপান্তর)',
    gen() {
      const t = ri(1, 3), n = ri(2, 30), a = n * (n + 1), W = pick(['Find the value of', 'Evaluate:', 'Simplify:']);
      if (t === 1) {
        return mk({
          en: `${W} √(${a} + √(${a} + √(${a} + …))).`, bn: `√(${a} + √(${a} + √(${a} + …)))-এর মান কত?`,
          ans: n + 1, wrong: [n, Math.round(Math.sqrt(a) * 100) / 100 === n + 1 ? n + 2 : Math.round(Math.sqrt(a) * 100) / 100, n + 2],
          steps: [`x = √(${a} + x) ধরো (অসীম, তাই ভেতরটাও x)`, `x² = ${a} + x → x² − x − ${a} = 0`, `(x − ${n + 1})(x + ${n}) = 0`, `x ধনাত্মক → x = ${n + 1}`],
          trick: `${a} = ${n} × ${n + 1} হলে "+" চিহ্নে উত্তর বড়টা (${n + 1}), "−" চিহ্নে ছোটটা (${n})।`,
        });
      }
      if (t === 2) {
        return mk({
          en: `${W} √(${a} − √(${a} − √(${a} − …))).`, bn: `√(${a} − √(${a} − √(${a} − …)))-এর মান কত?`,
          ans: n, wrong: [n + 1, n - 1, 2 * n],
          steps: [`x = √(${a} − x) ধরো`, `x² + x − ${a} = 0`, `(x + ${n + 1})(x − ${n}) = 0`, `x = ${n}`],
          trick: `${a} = ${n} × ${n + 1}: "−" চিহ্নে উত্তর ছোট উৎপাদক ${n}।`,
        });
      }
      const b = ri(2, 60);
      return mk({
        en: `${W} √(${b}√(${b}√(${b}…))).`, bn: `√(${b}√(${b}√(${b}…)))-এর মান কত?`,
        ans: b, wrong: [b * b, Math.round(Math.sqrt(b) * 100) / 100, 2 * b],
        steps: [`x = √(${b}x) ধরো`, `x² = ${b}x`, `x = ${b} (x ≠ 0)`],
        trick: 'গুণের ভেতরে অসীম বর্গমূল → উত্তর ভেতরের সংখ্যাটাই।',
      });
    },
  },
];

// ---------- round 3: extra PYQ patterns ----------
const kt = (p, k = 'k') => (p ? `(${k} ${p < 0 ? '−' : '+'} ${Math.abs(p)})` : k); // (k + p)
types.push(
  {
    id: 'formsq', lvl: 2, bn: 'α + β ও α² + β² (বা α − β) থেকে সমীকরণ',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        let r1, r2; do { r1 = nz(1, 12); r2 = nz(1, 12); } while (r1 === r2 || r1 + r2 === 0);
        const s = r1 + r2, P = r1 * r2, q = r1 * r1 + r2 * r2;
        return mkS({
          en: `The roots α and β of a quadratic equation satisfy α + β = ${M(s)} and α² + β² = ${q}. Which equation has roots α and β?`,
          bn: `একটি দ্বিঘাত সমীকরণের বীজ α ও β-এর জন্য α + β = ${M(s)} এবং α² + β² = ${q}। সমীকরণটি কোনটি?`,
          ans: `${Q(1, -s, P)} = 0`, wrong: [`${Q(1, s, P)} = 0`, `${Q(1, -s, -P)} = 0`, `${Q(1, -s, q)} = 0`, `${Q(1, -s, s * s - q)} = 0`],
          steps: ['αβ বের করতে: (α + β)² = α² + β² + 2αβ', `${s * s} = ${q} + 2αβ`, `αβ = (${s * s} − ${q})/2 = ${M(P)}`, `সমীকরণ: x² − (${M(s)})x + (${M(P)}) = 0 → ${Q(1, -s, P)} = 0`],
          trick: 'αβ = [(α + β)² − (α² + β²)]/2 — তারপর x² − Sx + P = 0।',
        });
      }
      let u, m; do { u = nz(1, 9); m = pick([2, 3, 5, 6, 7, 10, 11]); } while (u * u === m);
      const s = 2 * u, P = u * u - m;
      if (t === 2) {
        return mkS({
          en: `If α + β = ${M(s)} and α − β = 2√${m}, which quadratic equation has roots α and β?`,
          bn: `α + β = ${M(s)} এবং α − β = 2√${m} হলে কোন দ্বিঘাত সমীকরণের বীজ α ও β?`,
          ans: `${Q(1, -s, P)} = 0`, wrong: [`${Q(1, s, P)} = 0`, `${Q(1, -s, u * u + m)} = 0`, `${Q(1, -s, s * s - 4 * m)} = 0`, `${Q(1, -s, -P)} = 0`],
          steps: ['4αβ = (α + β)² − (α − β)²', `4αβ = ${s * s} − ${4 * m} = ${s * s - 4 * m}`, `αβ = ${M(P)}`, `সমীকরণ: ${Q(1, -s, P)} = 0`],
          trick: '(α + β)² − (α − β)² = 4αβ — একবারেই গুণফল।',
        });
      }
      const S2 = s * s - 2 * P, P2 = P * P;
      return mkS({
        en: `If α + β = ${M(s)} and α − β = 2√${m}, find the quadratic equation whose roots are α² and β².`,
        bn: `α + β = ${M(s)} এবং α − β = 2√${m} হলে যে দ্বিঘাত সমীকরণের বীজ α² ও β², সেটি কী?`,
        ans: `${Q(1, -S2, P2)} = 0`, wrong: [`${Q(1, S2, P2)} = 0`, `${Q(1, -s, P)} = 0`, `${Q(1, -(s * s + 2 * P), P2)} = 0`, `${Q(1, -S2, P)} = 0`],
        steps: [`αβ = [(α + β)² − (α − β)²]/4 = (${s * s} − ${4 * m})/4 = ${M(P)}`, `α² + β² = (α + β)² − 2αβ = ${s * s} − (${M(2 * P)}) = ${S2}`, `α²β² = (${M(P)})² = ${P2}`, `সমীকরণ: ${Q(1, -S2, P2)} = 0`],
        trick: 'নতুন বীজ α², β²: যোগফল = α² + β², গুণফল = (αβ)²।',
      });
    },
  },
  {
    id: 'condk', lvl: 2, bn: 'বীজের বিশেষ শর্ত থেকে k (reciprocal, বিপরীত, যোগফল = গুণফল)',
    gen() {
      const t = ri(1, 4);
      if (t === 1) {
        const p = nz(1, 9), q = ri(1, 12), b = nz(1, 15), k = p + q;
        return mkS({
          en: `If the roots of ${kt(-p)}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${q} = 0 are reciprocals of each other, find k.`,
          bn: `${kt(-p)}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${q} = 0-এর বীজ দুটি পরস্পরের অন্যোন্যক (reciprocal) হলে k কত?`,
          ans: M(k), wrong: [M(q - p), M(p - q), M(-k), ...near(k)],
          steps: ['বীজ α ও 1/α → গুণফল = 1', `c/a = 1 → ${q}/${kt(-p)} = 1`, `${kt(-p)} = ${q}`, `k = ${M(k)}`],
          trick: 'Reciprocal বীজ ⇒ x²-এর সহগ = ধ্রুবক পদ।',
        });
      }
      if (t === 2) {
        const p = nz(1, 12), c = nz(1, 30);
        return mkS({
          en: `If the roots of x² − ${kt(-p)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0 are equal in magnitude but opposite in sign, find k.`,
          bn: `x² − ${kt(-p)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0-এর বীজ দুটি সমান মানের কিন্তু বিপরীত চিহ্নের হলে k কত?`,
          ans: M(p), wrong: [M(-p), M(c), M(p + 1), M(-c), ...near(p)],
          steps: ['বীজ α ও −α → যোগফল = 0', `α + β = ${kt(-p)} = 0`, `k = ${M(p)}`],
          trick: 'বিপরীত বীজ ⇒ x-এর সহগ = 0।',
        });
      }
      if (t === 3) {
        const m = ri(2, 12), b = nz(1, 15), a = ri(1, 6);
        const other = fr(-b, a);
        if (Math.random() < 0.5) {
          return mkS({
            en: `If one root of ${S([[a, 'x²'], [b, 'x']])} + (k² − ${m * m}) = 0 is zero, find k.`,
            bn: `${S([[a, 'x²'], [b, 'x']])} + (k² − ${m * m}) = 0-এর একটি বীজ শূন্য হলে k কত?`,
            ans: `±${m}`, wrong: [String(m), `±${m * m}`, `−${m}`, `±${2 * m}`],
            steps: ['x = 0 বসালে শুধু ধ্রুবক পদ থাকে', `k² − ${m * m} = 0`, `k² = ${m * m}`, `k = ±${m}`],
            trick: 'একটি বীজ 0 ⇒ ধ্রুবক পদ = 0; k² থেকে ± দুটোই।',
          });
        }
        return mkS({
          en: `If one root of ${S([[a, 'x²'], [b, 'x']])} + (k − ${m}) = 0 is zero, find the other root.`,
          bn: `${S([[a, 'x²'], [b, 'x']])} + (k − ${m}) = 0-এর একটি বীজ শূন্য হলে অন্য বীজটি কত?`,
          ans: other, wrong: [fr(b, a), fr(a, -b), fr(-a, b), M(m), ...near(-b)],
          steps: ['একটি বীজ 0 → ধ্রুবক পদ k − ' + m + ' = 0', `সমীকরণ: ${S([[a, 'x²'], [b, 'x']])} = 0 → x(${S([[a, 'x'], [b, '']])}) = 0`, `অন্য বীজ = −b/a = ${other}`],
          trick: 'একটি বীজ 0 হলে অন্যটি = যোগফল = −b/a।',
        });
      }
      let u, w, v, k; do { v = ri(2, 4); k = nz(1, 9); u = ri(-9, 9); w = k + u - v * k; } while (Math.abs(w) > 30);
      return mkS({
        en: `If the sum of the roots of x² − ${kt(u)}x + (${v}k ${w < 0 ? '−' : '+'} ${Math.abs(w)}) = 0 equals their product, find k.`,
        bn: `x² − ${kt(u)}x + (${v}k ${w < 0 ? '−' : '+'} ${Math.abs(w)}) = 0-এর বীজদ্বয়ের যোগফল ও গুণফল সমান হলে k কত?`,
        ans: M(k), wrong: [M(-k), M(k + 1), M(k - 1), ...near(k + 2)],
        steps: [`যোগফল = ${kt(u)}, গুণফল = ${v}k ${w < 0 ? '−' : '+'} ${Math.abs(w)}`, `${kt(u)} = ${v}k ${w < 0 ? '−' : '+'} ${Math.abs(w)}`, `${S([[1 - v, 'k']])} = ${M(w - u)}`, `k = ${M(k)}`],
        trick: 'যোগফল = −b/a, গুণফল = c/a — দুটো সমান করে রৈখিক সমীকরণ।',
      });
    },
  },
  {
    id: 'expq', lvl: 3, bn: 'সূচকীয় সমীকরণ → দ্বিঘাত (4ˣ, 9ˣ ধাঁচ)',
    gen() {
      const B = pick([2, 2, 3]), hi = B === 2 ? 6 : 4;
      let a, b; do { a = ri(0, hi); b = ri(0, hi); } while (a >= b || a + b === 0);
      const t1 = B ** a, t2 = B ** b, m = t1 + t2, n = t1 * t2;
      const shifts = [1, 2, 3].filter((s) => m % B ** s === 0), sh = shifts.length && Math.random() < 0.5 ? pick(shifts) : 0;
      const mid = sh ? `${m / B ** sh === 1 ? '' : m / B ** sh + ' · '}${B}^(x + ${sh})` : `${m} · ${B}^x`;
      const eq = `${B * B}^x − ${mid} + ${n} = 0`, askSum = Math.random() < 0.6, ans = askSum ? a + b : b;
      return mk({
        en: askSum ? `Find the sum of the roots of ${eq}.` : `Find the larger root of ${eq}.`,
        bn: askSum ? `${eq}-এর বীজগুলোর যোগফল কত?` : `${eq}-এর বড় বীজটি কত?`,
        ans, wrong: askSum ? [m, a * b || a + b + 1, Math.log2(m) > 0 && Number.isInteger(Math.log2(m)) ? Math.log2(m) : a + b + 2] : [t2, a || b + 1, a + b],
        steps: [`${B}^x = t ধরো; তাহলে ${B * B}^x = t²${sh ? `, ${B}^(x + ${sh}) = ${B ** sh}t` : ''}`, `t² − ${m}t + ${n} = 0`, `(t − ${t1})(t − ${t2}) = 0 → t = ${t1} বা ${t2}`, `${B}^x = ${t1} → x = ${a}; ${B}^x = ${t2} → x = ${b}`, askSum ? `বীজের যোগফল = ${a} + ${b} = ${a + b}` : `বড় বীজ = ${b}`],
        trick: 't = ' + B + '^x বসিয়ে দ্বিঘাত — t-এর বীজের যোগফল আর x-এর বীজের যোগফল আলাদা জিনিস।',
      });
    },
  },
  {
    id: 'minsq', lvl: 3, bn: 'বীজের বর্গের যোগফলের ক্ষুদ্রতম মান (প্যারামিটারসহ)',
    gen() {
      const p = ri(-6, 6), q = p - ri(1, 6), k0 = 1 - p, ans = 2 * (p - q) - 1, v = pick(['k', 'a', 'm']);
      const c1 = 2 * p - 2, c0 = p * p - 2 * q;
      const askK = Math.random() < 0.35;
      return mkS({
        en: askK ? `For what value of ${v} is the sum of the squares of the roots of x² − ${kt(p, v)}x + ${kt(q, v)} = 0 the least?` : `Find the minimum possible value of the sum of the squares of the roots of x² − ${kt(p, v)}x + ${kt(q, v)} = 0.`,
        bn: askK ? `${v}-এর কোন মানে x² − ${kt(p, v)}x + ${kt(q, v)} = 0-এর বীজের বর্গের যোগফল ক্ষুদ্রতম হবে?` : `x² − ${kt(p, v)}x + ${kt(q, v)} = 0-এর বীজের বর্গের যোগফলের ক্ষুদ্রতম মান কত?`,
        ans: askK ? M(k0) : M(ans), wrong: askK ? [M(-k0), M(p), M(k0 + 1), M(-p), ...near(k0)] : [M(c0), M(ans + 1), M(p - q), M(2 * (p - q)), ...near(ans)],
        steps: [`α + β = ${kt(p, v)}, αβ = ${kt(q, v)}`, `α² + β² = (α + β)² − 2αβ = ${S([[1, v + '²'], [c1, v], [c0, '']])}`, `${v} = −(${M(c1)})/2 = ${M(k0)}-এ ক্ষুদ্রতম (বর্গ পূর্ণ করো)`, `যাচাই: ${v} = ${M(k0)}-এ D = ${(k0 + p) ** 2 - 4 * (k0 + q)} ≥ 0, তাই বীজ বাস্তব`, askK ? `উত্তর: ${v} = ${M(k0)}` : `ক্ষুদ্রতম মান = ${M(ans)}`],
        trick: 'α² + β²-কে প্যারামিটারের দ্বিঘাত হিসেবে লেখো, তারপর শীর্ষবিন্দু −b/2a।',
      });
    },
  },
);

const FIG_PARA = `<svg viewBox="0 0 400 190" role="img" aria-label="D-এর চিহ্ন অনুযায়ী প্যারাবোলা x-অক্ষকে দুই, এক বা শূন্য বিন্দুতে ছোঁয়"><g stroke="currentColor" stroke-width="1.2"><path d="M10 130H390"/></g><g fill="none" stroke="var(--c)" stroke-width="2.5"><path d="M20 30Q70 230 120 30"/><path d="M150 30Q200 230 250 30"/><path d="M280 30Q330 170 380 30"/></g><g fill="currentColor"><circle cx="46" cy="130" r="4"/><circle cx="94" cy="130" r="4"/><circle cx="200" cy="130" r="4"/></g><g fill="currentColor" font-size="13"><text x="28" y="160">D &gt; 0</text><text x="20" y="178">দুটো বাস্তব বীজ</text><text x="180" y="160">D = 0</text><text x="160" y="178">সমান বীজ</text><text x="310" y="160">D &lt; 0</text><text x="292" y="178">বাস্তব বীজ নেই</text></g></svg>`;

const lessons = [
  {
    t: 'দ্বিঘাত সমীকরণ কী', lvl: 1, drill: ['fact', 'oneroot'],
    points: [
      'আদর্শ রূপ: ax² + bx + c = 0, যেখানে a ≠ 0। a = 0 হলে সেটা রৈখিক।',
      'যে মান বসালে সমীকরণ সত্য হয় সেটাই বীজ (root); দ্বিঘাতের সর্বোচ্চ দুটো বীজ।',
      'লেখচিত্র y = ax² + bx + c একটা প্যারাবোলা; x-অক্ষের সাথে ছেদবিন্দুগুলোই বাস্তব বীজ।',
      'বীজ যাচাই: সমীকরণে বসালে 0 হবে।',
    ],
    formula: ['ax² + bx + c = 0, a ≠ 0'],
    exs: [
      { q: 'x = 3 কি x² − 5x + 6 = 0-এর বীজ?', steps: ['9 − 15 + 6 = 0', 'হ্যাঁ, 3 একটি বীজ'] },
      { q: '(x + 2)² = x² + 7 কি দ্বিঘাত সমীকরণ?', steps: ['x² + 4x + 4 = x² + 7', 'x² কেটে যায়: 4x − 3 = 0', 'এটা রৈখিক, দ্বিঘাত নয়'] },
    ],
  },
  {
    t: 'উৎপাদকে বিশ্লেষণ পদ্ধতি', lvl: 1, drill: ['fact', 'word'],
    points: [
      'মধ্যপদ ভাঙো: a × c-কে এমন দুই সংখ্যায় ভাঙো যাদের যোগফল b।',
      'গুণফল 0 হলে প্রতিটা উৎপাদক = 0 — সেখান থেকে বীজ।',
      'a = 1 হলে: যোগফল −b ও গুণফল c এমন দুটো সংখ্যাই বীজ।',
      'চিহ্নের নিয়ম: c ধনাত্মক → দুই বীজ একই চিহ্নের; c ঋণাত্মক → বিপরীত চিহ্নের।',
    ],
    formula: ['ax² + bx + c = (px + q)(rx + s), pr = a, qs = c, ps + qr = b'],
    exs: [
      { q: 'x² − x − 12 = 0 সমাধান করো।', steps: ['গুণফল −12, যোগফল −1: −4 ও 3', '(x − 4)(x + 3) = 0', 'x = 4 বা −3'] },
      { q: '3x² − 10x + 8 = 0 সমাধান করো।', steps: ['a × c = 24; যোগফল −10: −6 ও −4', '3x² − 6x − 4x + 8 = 3x(x − 2) − 4(x − 2)', '(3x − 4)(x − 2) = 0 → x = 4/3 বা 2'] },
    ],
  },
  {
    t: 'দ্বিঘাত সূত্র ও বর্গ পূর্ণকরণ', lvl: 1, drill: ['formula', 'disc'],
    points: [
      'যেকোনো দ্বিঘাতের বীজ: x = [−b ± √(b² − 4ac)]/2a (Sridharacharya সূত্র)।',
      'বর্গ পূর্ণকরণ (completing square): x² + bx = (x + b/2)² − b²/4 — সূত্রটা এখান থেকেই আসে।',
      'b জোড় হলে শর্টকাট: x² − 2px + c = 0 ⇒ x = p ± √(p² − c)।',
      'অমূলদ বীজ সবসময় জোড়ায় আসে: p + √q হলে p − √q-ও বীজ (মূলদ সহগে)।',
    ],
    formula: ['x = [−b ± √(b² − 4ac)]/2a', 'x² − 2px + c = 0 ⇒ x = p ± √(p² − c)'],
    exs: [
      { q: 'x² − 6x + 7 = 0-এর বীজ?', steps: ['p = 3, c = 7', 'x = 3 ± √(9 − 7)', '= 3 ± √2'] },
      { q: '2x² + 5x − 3 = 0 সূত্রে সমাধান করো।', steps: ['D = 25 + 24 = 49', 'x = (−5 ± 7)/4', 'x = 1/2 বা −3'] },
    ],
  },
  {
    t: 'নিরূপক ও বীজের প্রকৃতি', lvl: 2, drill: ['disc', 'nature', 'eqk', 'signs'],
    points: [
      'D = b² − 4ac (discriminant) বীজের প্রকৃতি ঠিক করে।',
      'D > 0 ও পূর্ণবর্গ → দুটো আলাদা মূলদ বীজ; D > 0 কিন্তু পূর্ণবর্গ নয় → দুটো আলাদা অমূলদ বীজ।',
      'D = 0 → দুটো সমান বীজ, প্রতিটা = −b/2a। D < 0 → বাস্তব বীজ নেই।',
      '"সমান বীজ" প্রশ্নে D = 0 বসিয়ে k; "বাস্তব বীজ" প্রশ্নে D ≥ 0 (অসমতা)।',
      'k² = 36 থেকে k = ±6 — দুটো মানই লিখতে হবে।',
    ],
    fig: FIG_PARA,
    table: [['D', 'বীজ'], ['> 0, পূর্ণবর্গ', 'বাস্তব, আলাদা, মূলদ'], ['> 0, পূর্ণবর্গ নয়', 'বাস্তব, আলাদা, অমূলদ'], ['= 0', 'বাস্তব ও সমান'], ['< 0', 'বাস্তব বীজ নেই']],
    formula: ['D = b² − 4ac', 'Equal roots: D = 0, root = −b/2a', 'Real roots: D ≥ 0'],
    exs: [
      { q: 'kx² − 12x + 9 = 0-এর বীজ সমান হলে k?', steps: ['D = 144 − 36k = 0', 'k = 4'] },
      { q: 'x² + kx + 16 = 0-এর বাস্তব বীজ থাকার শর্ত?', steps: ['k² − 64 ≥ 0', '|k| ≥ 8', 'k ≤ −8 অথবা k ≥ 8'] },
    ],
  },
  {
    t: 'বীজের যোগফল, গুণফল ও সমীকরণ গঠন', lvl: 2, drill: ['sumprod', 'form', 'oneroot', 'formsq', 'condk'],
    points: [
      'α + β = −b/a, αβ = c/a।',
      'বীজ দেওয়া থাকলে: x² − (α + β)x + αβ = 0।',
      'একটা বীজ জানা থাকলে গুণফল থেকে অন্যটা: β = (c/a)/α।',
      'ভগ্নাংশ বীজ থাকলে শেষে হর দিয়ে গুণ করে পূর্ণসংখ্যার সহগ করো।',
      'অমূলদ বীজ 2 + √3 দিলে অন্যটা 2 − √3: যোগফল 4, গুণফল 1 → x² − 4x + 1 = 0।',
    ],
    formula: ['α + β = −b/a', 'αβ = c/a', 'x² − (α + β)x + αβ = 0'],
    exs: [
      { q: '2/3 ও −3 বীজবিশিষ্ট সমীকরণ?', steps: ['যোগফল = −7/3, গুণফল = −2', 'x² + (7/3)x − 2 = 0', '3 দিয়ে গুণ: 3x² + 7x − 6 = 0'] },
      { q: 'x² + kx − 15 = 0-এর একটি বীজ 3 হলে k ও অন্য বীজ?', steps: ['অন্য বীজ = −15/3 = −5', 'যোগফল = −2 = −k', 'k = 2'] },
    ],
  },
  {
    t: 'Symmetric রাশি ও রূপান্তরিত বীজ', lvl: 2, drill: ['sym2', 'inv', 'sym3', 'trans', 'formsq'],
    points: [
      'α ও β বদলালেও যে রাশি বদলায় না সেটা symmetric — সবই (α + β) ও αβ দিয়ে লেখা যায়।',
      'α² + β² = (α + β)² − 2αβ; (α − β)² = (α + β)² − 4αβ।',
      'α³ + β³ = (α + β)³ − 3αβ(α + β); α/β + β/α = (α² + β²)/αβ।',
      '1/α, 1/β বীজ → সহগ উল্টো ক্রমে (cx² + bx + a = 0)। kα, kβ → x-এর জায়গায় x/k। α + k → x-এর জায়গায় x − k।',
    ],
    formula: ['α² + β² = (α + β)² − 2αβ', '(α − β)² = (α + β)² − 4αβ', 'α³ + β³ = (α + β)³ − 3αβ(α + β)', 'α⁴ + β⁴ = (α² + β²)² − 2(αβ)²', '1/α + 1/β = −b/c'],
    exs: [
      { q: 'x² − 5x + 3 = 0-এর বীজ α, β হলে α³ + β³?', steps: ['α + β = 5, αβ = 3', '125 − 3 × 3 × 5', '= 125 − 45 = 80'] },
      { q: 'x² − 3x + 2 = 0-এর বীজ α, β; যে সমীকরণের বীজ α + 1, β + 1?', steps: ['নতুন যোগফল = 3 + 2 = 5', 'নতুন গুণফল = αβ + (α + β) + 1 = 2 + 3 + 1 = 6', 'x² − 5x + 6 = 0', 'যাচাই: পুরনো বীজ 1, 2 → নতুন 2, 3 ✓'] },
    ],
  },
  {
    t: 'বিশেষ শর্ত: অনুপাত, অন্তর, সাধারণ বীজ', lvl: 3, drill: ['ratio', 'diffr', 'common', 'condk', 'minsq'],
    points: [
      'বীজ m : n অনুপাতে → mα ও nα ধরো, অথবা সূত্র mnb² = (m + n)²ac।',
      'বীজ দুটো একটা অন্যটার দ্বিগুণ (1 : 2) → 2b² = 9ac।',
      'বীজের অন্তর d → (α − β)² = d² → b² − 4ac = a²d²।',
      'সাধারণ বীজ: দুটো সমীকরণ বিয়োগ করলে x² কেটে যায়, সেখান থেকে x।',
      'Reciprocal বীজ → c = a; বিপরীত চিহ্নের সমান বীজ → b = 0।',
    ],
    formula: ['Roots in ratio m : n ⇒ mn·b² = (m + n)²·ac', 'Roots differ by d ⇒ b² − 4ac = a²d²', 'Reciprocal roots ⇒ a = c'],
    exs: [
      { q: 'kx² − 5x + 6 = 0-এর বীজ 2 : 3 অনুপাতে হলে k?', steps: ['mnb² = (m + n)²ac', '6 × 25 = 25 × k × 6', 'k = 1'] },
      { q: 'x² − 5x + 6 = 0 ও x² − 7x + 10 = 0-এর সাধারণ বীজ?', steps: ['বিয়োগ: 2x − 4 = 0', 'x = 2', 'যাচাই: 4 − 10 + 6 = 0 ✓'] },
    ],
  },
  {
    t: 'দ্বিঘাতে রূপান্তরযোগ্য সমীকরণ', lvl: 3, drill: ['reduc', 'nest', 'expq'],
    points: [
      'Biquadratic: x⁴ − px² + q = 0 → x² = y বসাও।',
      'x + 1/x = a + 1/a ⇒ x = a বা 1/a।',
      'করণী সমীকরণ √(x + a) = x − b: বর্গ করো, কিন্তু শেষে বসিয়ে বাড়তি (extraneous) বীজ বাদ দাও।',
      'অসীম নেস্টেড √(a + √(a + …)) = x ⇒ x² = a + x। a = n(n + 1) হলে উত্তর n + 1; "−" চিহ্নে n।',
      'বারবার আসা রাশি (যেমন x² + x) থাকলে সেটাকে y ধরো।',
    ],
    formula: ['√(a + √(a + …)) = x ⇒ x² − x − a = 0', 'n(n+1) form: √(a + …) = n + 1, √(a − …) = n', '√(a√(a√…)) = a'],
    exs: [
      { q: 'x⁴ − 13x² + 36 = 0-এর বীজ?', steps: ['y = x²: y² − 13y + 36 = 0', 'y = 4 বা 9', 'x = ±2, ±3'] },
      { q: '√(30 + √(30 + √(30 + …))) = ?', steps: ['30 = 5 × 6', 'x² = 30 + x → (x − 6)(x + 5) = 0', 'x = 6'] },
      { q: '√(x + 7) = x − 5 সমাধান করো।', steps: ['x + 7 = x² − 10x + 25', 'x² − 11x + 18 = 0 → x = 9 বা 2', 'x = 2 বসালে ডান দিক −3 → বাদ', 'x = 9'] },
    ],
  },
  {
    t: 'দ্বিঘাত রাশির সর্বোচ্চ ও সর্বনিম্ন', lvl: 3, drill: ['maxq', 'maxw', 'minsq'],
    points: [
      'y = ax² + bx + c-এর শীর্ষবিন্দু (vertex) x = −b/2a-তে।',
      'a > 0 → প্যারাবোলা উপরমুখী, শীর্ষে সর্বনিম্ন মান; a < 0 → নিচমুখী, শীর্ষে সর্বোচ্চ মান।',
      'Extreme value = c − b²/4a = (4ac − b²)/4a = −D/4a।',
      'কথার অঙ্ক: নির্দিষ্ট পরিসীমায় বর্গক্ষেত্রের ক্ষেত্রফল সর্বোচ্চ; h = ut − 5t² হলে সর্বোচ্চ উচ্চতা u²/20।',
    ],
    formula: ['x_vertex = −b/2a', 'Extreme value = (4ac − b²)/4a', 'max of px − qx² = p²/4q'],
    exs: [
      { q: '2x² − 8x + 11-এর সর্বনিম্ন মান?', steps: ['x = 8/4 = 2', 'মান = 8 − 16 + 11 = 3', 'সূত্রে: (88 − 64)/8 = 3'] },
      { q: '40 মি বেড়া দিয়ে আয়তাকার জমি ঘিরলে সর্বোচ্চ ক্ষেত্রফল?', steps: ['l + b = 20; A = x(20 − x)', 'সর্বোচ্চ x = 10-এ', 'A = 100 বর্গমি'] },
    ],
  },
];

const calcs = [
  {
    id: 'solve', name: 'ax² + bx + c = 0 সমাধান ও প্রকৃতি', fields: [{ k: 'a', l: 'a', d: 1 }, { k: 'b', l: 'b', d: -5 }, { k: 'c', l: 'c', d: 6 }],
    run: ({ a, b, c }) => {
      if (!a) return null;
      const D = b * b - 4 * a * c, steps = [`D = b² − 4ac = ${f(b * b)} − ${f(4 * a * c)} = ${f(D)}`];
      if (D < 0) return { ans: 'বাস্তব বীজ নেই (D < 0)', steps: [...steps, `যোগফল = ${f(-b / a)}, গুণফল = ${f(c / a)} — তবু সত্য`] };
      const r = Math.sqrt(D), x1 = (-b + r) / (2 * a), x2 = (-b - r) / (2 * a);
      const kind = D === 0 ? 'সমান' : Number.isInteger(r) ? 'আলাদা, মূলদ' : 'আলাদা, অমূলদ';
      return { ans: `x = ${f(x1)}, ${f(x2)} (${kind})`, steps: [...steps, `x = [${f(-b)} ± √${f(D)}]/${f(2 * a)}`, `x₁ = ${f(x1)}, x₂ = ${f(x2)}`] };
    },
  },
  {
    id: 'sym', name: 'α, β-র symmetric রাশি', fields: [{ k: 'a', l: 'a', d: 1 }, { k: 'b', l: 'b', d: -5 }, { k: 'c', l: 'c', d: 3 }],
    run: ({ a, b, c }) => {
      if (!a) return null;
      const s = -b / a, p = c / a, s2 = s * s - 2 * p, s3 = s ** 3 - 3 * p * s;
      const out = [`α + β = ${f(s)}`, `αβ = ${f(p)}`, `α² + β² = ${f(s2)}`, `(α − β)² = ${f(s * s - 4 * p)}`, `α³ + β³ = ${f(s3)}`];
      if (p !== 0) out.push(`1/α + 1/β = ${f(s / p)}`, `α/β + β/α = ${f(s2 / p)}`);
      return { ans: out.slice(2).join(', '), steps: out };
    },
  },
  {
    id: 'form', name: 'বীজ থেকে সমীকরণ', fields: [{ k: 'p', l: 'প্রথম বীজ', d: 3 }, { k: 'q', l: 'দ্বিতীয় বীজ', d: -2 }],
    run: ({ p, q }) => {
      const s = p + q, r = p * q;
      return { ans: `x² − (${f(s)})x + (${f(r)}) = 0`, steps: [`যোগফল = ${f(p)} + ${f(q)} = ${f(s)}`, `গুণফল = ${f(p)} × ${f(q)} = ${f(r)}`, 'x² − (যোগফল)x + গুণফল = 0'] };
    },
  },
  {
    id: 'ext', name: 'ax² + bx + c-এর সর্বোচ্চ/সর্বনিম্ন', fields: [{ k: 'a', l: 'a', d: 2 }, { k: 'b', l: 'b', d: -8 }, { k: 'c', l: 'c', d: 11 }],
    run: ({ a, b, c }) => {
      if (!a) return null;
      const h = -b / (2 * a), v = c - (b * b) / (4 * a);
      return { ans: `${a > 0 ? 'সর্বনিম্ন' : 'সর্বোচ্চ'} মান = ${f(v)} (x = ${f(h)}-এ)`, steps: [`x = −b/2a = ${f(-b)}/${f(2 * a)} = ${f(h)}`, `মান = c − b²/4a = ${f(c)} − ${f(b * b)}/${f(4 * a)} = ${f(v)}`, a > 0 ? 'a > 0 → সর্বনিম্ন' : 'a < 0 → সর্বোচ্চ'] };
    },
  },
];

const notes = {
  concept: [
    'দ্বিঘাত সমীকরণ ax² + bx + c = 0 (a ≠ 0)-এর ঠিক দুটো বীজ (সমানও হতে পারে, বাস্তব না-ও হতে পারে)।',
    'বীজ মানে যে মান বসালে বাঁদিক 0 হয় — লেখচিত্রে প্যারাবোলা x-অক্ষকে যেখানে ছোঁয়।',
    'সমাধানের তিন পথ: উৎপাদকে ভাঙা (দ্রুততম), দ্বিঘাত সূত্র (সবসময় কাজ করে), বর্গ পূর্ণকরণ।',
    'নিরূপক D = b² − 4ac বীজের প্রকৃতি বলে: D > 0 দুটো আলাদা, D = 0 সমান, D < 0 বাস্তব নয়।',
    'SSC-র বেশিরভাগ প্রশ্নে বীজ আলাদা করে বের করতে হয় না: α + β = −b/a, αβ = c/a দিয়েই সব symmetric রাশি।',
    'যেকোনো symmetric রাশি (α² + β², α³ + β³, 1/α + 1/β, α/β + β/α) = (α + β) ও αβ-এর রাশি।',
    'নতুন বীজ দিয়ে সমীকরণ: x² − (নতুন যোগফল)x + (নতুন গুণফল) = 0।',
    'বীজের উপর শর্ত (reciprocal, বিপরীত, অনুপাত, অন্তর, সমান) → যোগফল/গুণফল/D-তে একটা সমীকরণ → k।',
    'ছদ্মবেশী দ্বিঘাত: x⁴, 4ˣ, x + 1/x, √(…) — একটা নতুন চলক বসালেই সাধারণ দ্বিঘাত।',
    'ax² + bx + c-এর শীর্ষবিন্দু x = −b/2a; a > 0 হলে সেখানে সর্বনিম্ন, a < 0 হলে সর্বোচ্চ।',
  ],
  patterns: [
    { name: 'উৎপাদকে ভেঙে বীজ', identify: 'দেখলেই বুঝবে: পূর্ণসংখ্যা সহগ, ac ছোট — "solve" বা "roots are"।', method: ['গুণফল ac, যোগফল b এমন দুটো সংখ্যা', 'মাঝের পদ ভাঙো', 'প্রতিটা বন্ধনী = 0'], ex: { q: 'x² − 7x + 10 = 0-এর বীজ?', steps: ['গুণফল 10, যোগফল −7: −2 ও −5', '(x − 2)(x − 5) = 0', 'x = 2 বা 5'] }, types: ['fact'] },
    { name: 'দ্বিঘাত সূত্র (অমূলদ বীজ)', identify: 'দেখলেই বুঝবে: অপশনে ± √ আছে, উৎপাদকে ভাঙা যায় না।', method: ['D = b² − 4ac', 'x = (−b ± √D)/2a', 'করণী সরল করো'], shortcut: 'b জোড় হলে x = [−(b/2) ± √((b/2)² − ac)]/a', ex: { q: 'x² − 4x − 1 = 0-এর বীজ?', steps: ['b/2 = −2', 'x = 2 ± √(4 + 1)', '= 2 ± √5'] }, types: ['formula'] },
    { name: 'বীজের যোগফল ও গুণফল', identify: 'দেখলেই বুঝবে: "sum/product of the roots"।', method: ['α + β = −b/a', 'αβ = c/a'], trap: 'যোগফলে মাইনাস ভুলে যাওয়া।', ex: { q: '3x² − 12x + 7 = 0-এর বীজের যোগফল ও গুণফল?', steps: ['α + β = 12/3 = 4', 'αβ = 7/3', 'যোগফল 4, গুণফল 7/3'] }, types: ['sumprod'] },
    { name: 'নিরূপক ও বীজের প্রকৃতি', identify: 'দেখলেই বুঝবে: "nature of roots", "real and distinct", "discriminant"।', method: ['D = b² − 4ac', 'D > 0 পূর্ণবর্গ → মূলদ আলাদা; D > 0 অপূর্ণবর্গ → অমূলদ', 'D = 0 → সমান; D < 0 → বাস্তব নয়'], ex: { q: '2x² − 7x + 3 = 0-এর বীজের প্রকৃতি?', steps: ['D = 49 − 24 = 25', '25 > 0 ও পূর্ণবর্গ', 'বাস্তব, আলাদা ও মূলদ'] }, types: ['nature', 'disc'] },
    { name: 'সমান বীজ → k', identify: 'দেখলেই বুঝবে: "equal roots", "coincident roots", "perfect square"।', method: ['D = 0 → b² = 4ac', 'k সমাধান (k² এলে ± দুটোই)'], ex: { q: '4x² + kx + 9 = 0-এর বীজ সমান হলে k?', steps: ['k² = 4 × 4 × 9 = 144', 'k = ±12', 'উত্তর ±12'] }, types: ['eqk'] },
    { name: 'বাস্তব বীজের জন্য k-এর পরিসর', identify: 'দেখলেই বুঝবে: "real roots", "for what range of k"।', method: ['D ≥ 0 লেখো', 'অসমতা সমাধান — k² ≥ a² হলে k ≤ −a বা k ≥ a'], trap: 'শুধু k ≥ a লেখা।', ex: { q: 'x² + kx + 25 = 0-এর বাস্তব বীজ থাকার শর্ত?', steps: ['k² − 100 ≥ 0', '|k| ≥ 10', 'k ≤ −10 অথবা k ≥ 10'] }, types: ['signs'] },
    { name: 'একটি বীজ দেওয়া → k ও অন্য বীজ', identify: 'দেখলেই বুঝবে: "if 2 is a root of …, find k / the other root"।', method: ['বীজ বসিয়ে k', 'অন্য বীজ = গুণফল ÷ জানা বীজ (বা যোগফল − জানা বীজ)'], ex: { q: '2x² + kx − 6 = 0-এর একটি বীজ 2 হলে k ও অন্য বীজ?', steps: ['8 + 2k − 6 = 0 → k = −1', 'গুণফল = −6/2 = −3', 'অন্য বীজ = −3/2'] }, types: ['oneroot'] },
    { name: 'বীজ থেকে সমীকরণ গঠন', identify: 'দেখলেই বুঝবে: "equation whose roots are 5 and −1/2"।', method: ['S ও P বের করো', 'x² − Sx + P = 0', 'ভগ্নাংশ থাকলে হর দিয়ে গুণ'], ex: { q: '5 ও −1/2 বীজবিশিষ্ট সমীকরণ?', steps: ['S = 9/2, P = −5/2', 'x² − (9/2)x − 5/2 = 0', '2x² − 9x − 5 = 0'] }, types: ['form'] },
    { name: 'α + β ও α² + β² থেকে সমীকরণ', identify: 'দেখলেই বুঝবে: যোগফল আর বর্গের যোগফল দেওয়া।', method: ['αβ = [(α + β)² − (α² + β²)]/2', 'x² − Sx + P = 0'], ex: { q: 'α + β = 7, α² + β² = 29 হলে সমীকরণ?', steps: ['αβ = (49 − 29)/2 = 10', 'x² − 7x + 10 = 0', 'উত্তর x² − 7x + 10 = 0'] }, types: ['formsq'] },
    { name: 'α + β ও α − β (করণী) থেকে', identify: 'দেখলেই বুঝবে: α − β = 2√5 ধরনের মান।', method: ['4αβ = (α + β)² − (α − β)²', 'সমীকরণ বা α⁴, β⁴ চাইলে আগে αβ'], ex: { q: 'α + β = 8, α − β = 2√5 হলে αβ ও সমীকরণ?', steps: ['4αβ = 64 − 20 = 44', 'αβ = 11', 'x² − 8x + 11 = 0'] }, types: ['formsq'] },
    { name: 'α² + β² ও (α − β)²', identify: 'দেখলেই বুঝবে: বীজের বর্গের যোগফল বা অন্তর।', method: ['α² + β² = S² − 2P', '(α − β)² = S² − 4P'], ex: { q: 'x² − 6x + 4 = 0-এর বীজ α, β হলে α² + β² ও (α − β)²?', steps: ['S = 6, P = 4', 'α² + β² = 36 − 8 = 28', '(α − β)² = 36 − 16 = 20'] }, types: ['sym2'] },
    { name: '1/α + 1/β, 1/α² + 1/β²', identify: 'দেখলেই বুঝবে: বীজের অন্যোন্যক রাশি।', method: ['1/α + 1/β = S/P', '1/α² + 1/β² = (S² − 2P)/P²'], ex: { q: 'x² − 5x + 2 = 0 হলে 1/α² + 1/β²?', steps: ['S = 5, P = 2', '(25 − 4)/4', '= 21/4'] }, types: ['inv'] },
    { name: 'α³ + β³ ও α/β + β/α', identify: 'দেখলেই বুঝবে: ঘন বা বীজের অনুপাতের যোগফল।', method: ['α³ + β³ = S³ − 3PS', 'α/β + β/α = (S² − 2P)/P'], ex: { q: 'x² − 4x + 2 = 0 হলে α³ + β³ ও α/β + β/α?', steps: ['α³ + β³ = 64 − 24 = 40', 'α/β + β/α = (16 − 4)/2', '= 6'] }, types: ['sym3'] },
    { name: 'α⁴ + β⁴', identify: 'দেখলেই বুঝবে: চতুর্থ ঘাত।', method: ['আগে α² + β² = S² − 2P', 'α⁴ + β⁴ = (α² + β²)² − 2P²'], ex: { q: 'x² − 3x + 1 = 0 হলে α⁴ + β⁴?', steps: ['α² + β² = 9 − 2 = 7', '49 − 2 × 1', '= 47'] }, types: ['sym3'] },
    { name: 'রূপান্তরিত বীজ: kα, α + h, 1/α', identify: 'দেখলেই বুঝবে: "equation whose roots are 3α, 3β / α + 1, β + 1 / 1/α, 1/β"।', method: ['kα → x-এর জায়গায় x/k', 'α + h → x-এর জায়গায় x − h', '1/α → সহগ উল্টো ক্রমে (cx² + bx + a)'], ex: { q: 'x² − 5x + 6 = 0-এর বীজের অন্যোন্যক বীজবিশিষ্ট সমীকরণ?', steps: ['সহগ উল্টাও: 6, −5, 1', '6x² − 5x + 1 = 0', 'যাচাই: বীজ 1/2, 1/3 ✓'] }, types: ['trans'] },
    { name: 'বীজ α² ও β²', identify: 'দেখলেই বুঝবে: পুরনো বীজের বর্গ নতুন বীজ।', method: ['নতুন S = α² + β² = S² − 2P', 'নতুন P = P²'], ex: { q: 'x² − 3x + 1 = 0-এর বীজের বর্গ বীজবিশিষ্ট সমীকরণ?', steps: ['নতুন S = 9 − 2 = 7', 'নতুন P = 1', 'x² − 7x + 1 = 0'] }, types: ['trans', 'formsq'] },
    { name: 'বীজ α/β ও β/α', identify: 'দেখলেই বুঝবে: নতুন বীজ পুরনো বীজের অনুপাত।', method: ['নতুন গুণফল = 1', 'নতুন যোগফল = (S² − 2P)/P'], ex: { q: 'x² − x − 1 = 0-এর বীজ α, β; α/β ও β/α বীজবিশিষ্ট সমীকরণ?', steps: ['S = 1, P = −1', 'নতুন যোগফল = (1 + 2)/(−1) = −3, গুণফল 1', 'x² + 3x + 1 = 0'] }, types: ['sym3'] },
    { name: 'বীজের অন্তর দেওয়া → k', identify: 'দেখলেই বুঝবে: "roots differ by 5"।', method: ['(α − β)² = S² − 4P', 'বসিয়ে k'], ex: { q: 'x² − kx + 24 = 0-এর বীজের অন্তর 5 (k > 0) হলে k?', steps: ['25 = k² − 96', 'k² = 121', 'k = 11'] }, types: ['diffr'] },
    { name: 'বীজ m : n অনুপাতে → k', identify: 'দেখলেই বুঝবে: "roots are in the ratio 1 : 2"।', method: ['বীজ mt ও nt ধরো', 'সূত্র: mn·b² = (m + n)²·ac'], ex: { q: 'x² − kx + 18 = 0-এর বীজ 1 : 2 অনুপাতে (k > 0) হলে k?', steps: ['2 × k² = 9 × 18', 'k² = 81', 'k = 9'] }, types: ['ratio'] },
    { name: 'একটি বীজ অন্যটির বর্গ / দ্বিগুণ', identify: 'দেখলেই বুঝবে: "one root is the square (or double) of the other"।', method: ['বীজ α ও α² (বা 2α) ধরো', 'গুণফল থেকে α', 'যোগফল থেকে k'], ex: { q: 'x² − kx + 8 = 0-এর একটি বীজ অন্যটির বর্গ হলে k?', steps: ['α · α² = 8 → α = 2', 'বীজ 2 ও 4', 'k = 2 + 4 = 6'] }, types: ['ratio'] },
    { name: 'দুই সমীকরণের সাধারণ বীজ', identify: 'দেখলেই বুঝবে: "common root" দুটো দ্বিঘাতে।', method: ['দুটো বিয়োগ করো → x²-পদ কাটে', 'রৈখিক সমীকরণ থেকে সাধারণ বীজ', 'k থাকলে বীজ বসিয়ে k'], ex: { q: 'x² + 2x − 8 = 0 ও x² − 5x + 6 = 0-এর সাধারণ বীজ?', steps: ['বিয়োগ: 7x − 14 = 0', 'x = 2', 'যাচাই: 4 + 4 − 8 = 0 ✓'] }, types: ['common'] },
    { name: 'বিশেষ শর্ত: reciprocal, বিপরীত, একটি 0, যোগফল = গুণফল', identify: 'দেখলেই বুঝবে: বীজের সম্পর্ক কথায় বলা।', method: ['Reciprocal → a = c', 'বিপরীত → b = 0', 'একটি 0 → c = 0', 'যোগফল = গুণফল → −b = c'], ex: { q: '(k − 2)x² + 3x + 5 = 0-এর বীজ পরস্পরের অন্যোন্যক হলে k?', steps: ['a = c', 'k − 2 = 5', 'k = 7'] }, types: ['condk'] },
    { name: 'চতুর্ঘাত (x⁴) → দ্বিঘাত', identify: 'দেখলেই বুঝবে: x⁴ ও x² পদ, x³ বা x নেই।', method: ['y = x² বসাও', 'y-এর দ্বিঘাত সমাধান', 'x = ±√y'], ex: { q: 'x⁴ − 10x² + 9 = 0-এর বীজ?', steps: ['y² − 10y + 9 = 0 → y = 1, 9', 'x² = 1 বা 9', 'x = ±1, ±3'] }, types: ['reduc'] },
    { name: 'x + 1/x = a + 1/a', identify: 'দেখলেই বুঝবে: x + 1/x = 10/3, 26/5 ধরনের।', method: ['ডানদিককে a + 1/a আকারে ভাঙো', 'x = a বা 1/a'], ex: { q: 'x + 1/x = 10/3 হলে x?', steps: ['10/3 = 3 + 1/3', 'x + 1/x = 3 + 1/3', 'x = 3 বা 1/3'] }, types: ['reduc', 'word'] },
    { name: 'অসীম নেস্টেড বর্গমূল', identify: 'দেখলেই বুঝবে: √(12 + √(12 + …)) বা "−" চিহ্নে।', method: ['x = √(c + x) → x² − x − c = 0', 'c = n(n + 1) হলে "+" এ n + 1, "−" এ n'], ex: { q: '√(12 + √(12 + √(12 + …)))?', steps: ['12 = 3 × 4', 'x² = 12 + x → (x − 4)(x + 3) = 0', 'x = 4'] }, types: ['nest'] },
    { name: 'বর্গমূলের সমীকরণ (বাড়তি বীজ বাদ)', identify: 'দেখলেই বুঝবে: √(ax + b) = x − c ধরনের।', method: ['দুই দিক বর্গ করো', 'দ্বিঘাত সমাধান', 'মূল সমীকরণে বসিয়ে বাড়তি (extraneous) বীজ বাদ দাও'], trap: 'বর্গ করার পর পাওয়া দুটো মানই রেখে দেওয়া।', ex: { q: '√(2x + 9) = x − 3 সমাধান করো।', steps: ['2x + 9 = x² − 6x + 9 → x² − 8x = 0', 'x = 0 বা 8', 'x = 0-এ ডানদিক −3 → বাদ; x = 8'] }, types: ['reduc'] },
    { name: 'সূচকীয় → দ্বিঘাত (4ˣ, 9ˣ)', identify: 'দেখলেই বুঝবে: 4^x ও 2^x (বা 9^x ও 3^x) একসাথে।', method: ['t = 2^x → 4^x = t², 2^(x + 3) = 8t', 't-এর দ্বিঘাত সমাধান', 't থেকে x বের করো'], trap: 't-এর বীজের যোগফলকে x-এর বীজের যোগফল ভাবা।', ex: { q: '9^x − 4 · 3^(x + 1) + 27 = 0-এর বীজের যোগফল?', steps: ['t = 3^x: t² − 12t + 27 = 0', 't = 3, 9 → x = 1, 2', 'যোগফল = 3'] }, types: ['expq'] },
    { name: 'দ্বিঘাত রাশির বৃহত্তম/ক্ষুদ্রতম', identify: 'দেখলেই বুঝবে: ax² + bx + c-এর maximum/minimum বা "at what value of x"।', method: ['শীর্ষ x = −b/2a', 'মান = c − b²/4a', 'a > 0 → min, a < 0 → max'], ex: { q: '3x² − 12x + 5-এর ক্ষুদ্রতম মান?', steps: ['a > 0, শীর্ষ x = 12/6 = 2', 'মান = 12 − 24 + 5', '= −7'] }, types: ['maxq'] },
    { name: 'সর্বোচ্চ মানের কথার অঙ্ক', identify: 'দেখলেই বুঝবে: আয়, ক্ষেত্রফল, গুণফল সর্বোচ্চ — যোগফল/বেড়া স্থির।', method: ['রাশিটা এক চলকে লেখো', 'শীর্ষবিন্দু নাও'], ex: { q: 'দুটো সংখ্যার যোগফল 20 হলে তাদের গুণফলের সর্বোচ্চ মান?', steps: ['P = x(20 − x)', 'সর্বোচ্চ x = 10-এ', 'P = 100'] }, types: ['maxw'] },
    { name: 'প্যারামিটারসহ α² + β²-এর ক্ষুদ্রতম', identify: 'দেখলেই বুঝবে: "minimum value of the sum of squares of the roots" যেখানে সহগে k।', method: ['α² + β² = S² − 2P-কে k-এর দ্বিঘাত লেখো', 'শীর্ষ k = −b/2a', 'সেখানে D ≥ 0 যাচাই'], ex: { q: 'x² − (k + 2)x + (k − 1) = 0-এর বীজের বর্গের যোগফলের ক্ষুদ্রতম মান?', steps: ['(k + 2)² − 2(k − 1) = k² + 2k + 6', 'k = −1-এ ক্ষুদ্রতম', 'মান = 1 − 2 + 6 = 5'] }, types: ['minsq'] },
    { name: 'কথার অঙ্ক → দ্বিঘাত', identify: 'দেখলেই বুঝবে: ক্রমিক সংখ্যার গুণফল, সংখ্যা ও অন্যোন্যকের যোগফল, আয়তক্ষেত্রের ক্ষেত্রফল।', method: ['অজানাকে x ধরে সমীকরণ', 'দ্বিঘাত সমাধান', 'শর্ত (ধনাত্মক, > 1) মেনে বীজ বাছো'], ex: { q: 'একটি সংখ্যা ও তার অন্যোন্যকের যোগফল 26/5 (সংখ্যা > 1)। সংখ্যাটি?', steps: ['26/5 = 5 + 1/5', 'x = 5 বা 1/5', 'x > 1 → 5'] }, types: ['word'] },
  ],
  mistakes: [
    'α + β = b/a লেখা — সঠিক −b/a।',
    'D = b² + 4ac বা b ঋণাত্মক হলে b² ঋণাত্মক ধরা।',
    'সমান বীজের শর্তে k² থেকে শুধু ধনাত্মক মান নেওয়া।',
    'D > 0 দেখেই "মূলদ" বলা — পূর্ণবর্গ কিনা দেখতে হয়।',
    'বর্গমূলের সমীকরণে বাড়তি বীজ যাচাই না করা।',
    '1/α, 1/β বীজের সমীকরণে সহগ উল্টাতে ভোলা।',
    'x⁴ − 13x² + 36 = 0 থেকে শুধু x = 2, 3 লেখা — ±2, ±3 চারটি।',
    't = 2^x থেকে t-এর মান বের করে x বের করতে ভোলা।',
    'a < 0 হলে "minimum" খোঁজা — তখন শুধু maximum থাকে।',
  ],
  revise: [
    'x = [−b ± √(b² − 4ac)]/2a',
    'D = b² − 4ac: D > 0 distinct, D = 0 equal, D < 0 no real roots',
    'α + β = −b/a, αβ = c/a',
    'Equation from roots: x² − (α + β)x + αβ = 0',
    'α² + β² = (α + β)² − 2αβ; (α − β)² = (α + β)² − 4αβ',
    'α³ + β³ = (α + β)³ − 3αβ(α + β)',
    'α/β + β/α = (α² + β²)/αβ',
    'α⁴ + β⁴ = (α² + β²)² − 2(αβ)²',
    'Roots in ratio m : n ⇒ mn·b² = (m + n)²·ac',
    'Reciprocal roots ⇒ a = c; opposite roots ⇒ b = 0; one root 0 ⇒ c = 0',
    'Roots 1/α, 1/β ⇒ cx² + bx + a = 0; roots kα, kβ ⇒ x² + kbx/a + k²c/a = 0',
    'Vertex x = −b/2a; extreme value = (4ac − b²)/4a',
    '√(c + √(c + …)) with c = n(n + 1) ⇒ n + 1; √(c − √(c − …)) ⇒ n',
    'Common root: subtract equations to eliminate x²',
  ],
};

export default { id: 'quadeq', icon: 'x²=', en: 'Quadratic Equations', bn: 'দ্বিঘাত সমীকরণ', color: '#be185d', types, lessons, calcs, notes };
