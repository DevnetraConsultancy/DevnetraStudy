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
const E = (a, b, c, X = 'x', Y = 'y') => `${S([[a, X], [b, Y]])} = ${M(c)}`; // ax + by = c
const nz = (lo, hi) => pick([-1, 1]) * ri(lo, hi);
const near = (v) => [M(v + 1), M(v - 1), M(v + 2), M(v - 2)];
const pt = (x, y) => `(${M(x)}, ${M(y)})`;
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const NAMES = ['Ravi', 'Mita', 'Arun', 'Sima', 'Rahul', 'Puja'];

const types = [
  {
    id: 'one', lvl: 1, bn: 'এক চলকের রৈখিক সমীকরণ',
    gen() {
      if (Math.random() < 0.6) {
        const x = ri(1, 25), a = ri(2, 9), c = ri(1, a - 1), b = nz(1, 30), d = (a - c) * x + b;
        return mk({
          en: `Solve for x: ${S([[a, 'x'], [b, '']])} = ${S([[c, 'x'], [d, '']])}.`, bn: `সমাধান করো: ${S([[a, 'x'], [b, '']])} = ${S([[c, 'x'], [d, '']])}। x কত?`,
          ans: x, wrong: [Math.abs(d + b) / (a - c) || x + 1, Math.abs(d - b) / (a + c) || x + 2, x + 1],
          steps: [`x-যুক্ত পদ বাঁদিকে, সংখ্যা ডানদিকে আনো (পক্ষান্তরে চিহ্ন বদলায়)`, `${a}x − ${c}x = ${M(d)} ${b < 0 ? '+ ' + -b : '− ' + b}`, `${a - c === 1 ? '' : a - c}x = ${(a - c) * x}`, `x = ${x}`],
          trick: 'উত্তর বসিয়ে মিলিয়ে নাও: দুই দিকের মান সমান হতে হবে।',
        });
      }
      let x, m, n, u, w;
      do { x = ri(2, 30); m = ri(3, 9); n = ri(2, m - 1); u = ri(1, 9); w = ((m - n) * x - m * u) / n; } while (!(Number.isInteger(w) && w > 0));
      return mk({
        en: `Solve: ${m}(x − ${u}) = ${n}(x + ${w}).`, bn: `সমাধান করো: ${m}(x − ${u}) = ${n}(x + ${w})। x কত?`,
        ans: x, wrong: [(m * u - n * w) / (m - n) > 0 ? Math.abs(m * u - n * w) / (m - n) : x + 3, x - 1, x + 2],
        steps: [`বন্ধনী খোলো: ${m}x − ${m * u} = ${n}x + ${n * w}`, `${m}x − ${n}x = ${n * w} + ${m * u}`, `${m - n}x = ${n * w + m * u}`, `x = ${x}`],
        trick: 'বন্ধনী খোলার সময় ভেতরের প্রতিটা পদকে গুণ করো — এখানেই সবচেয়ে বেশি ভুল হয়।',
      });
    },
  },
  {
    id: 'frac1', lvl: 1, bn: 'ভগ্নাংশযুক্ত রৈখিক সমীকরণ',
    gen() {
      if (Math.random() < 0.5) {
        let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (a === b);
        const L = lcm(a, b), x = L * ri(1, 6), c = x / a + x / b;
        return mk({
          en: `If x/${a} + x/${b} = ${c}, find x.`, bn: `x/${a} + x/${b} = ${c} হলে x কত?`,
          ans: x, wrong: [c * (a + b), (c * a * b) / (a + b) === x ? x + L : (c * a * b) / (a + b), c * L],
          steps: [`LCM(${a}, ${b}) = ${L} দিয়ে দুই দিক গুণ করো`, `${L / a}x + ${L / b}x = ${c * L}`, `${L / a + L / b}x = ${c * L}`, `x = ${x}`],
          trick: `x/a + x/b = c ⇒ x = abc/(a + b) = ${a * b * c}/${a + b} = ${x}।`,
        });
      }
      let x, a, b, p, q;
      do { a = ri(3, 9); b = ri(2, a - 1); x = ri(2, 30); p = ri(1, 12); q = ((a - b) * x - b * p) / a; } while (!(Number.isInteger(q) && q > 0) || x <= q);
      return mk({
        en: `Solve: (x + ${p})/${a} = (x − ${q})/${b}.`, bn: `সমাধান করো: (x + ${p})/${a} = (x − ${q})/${b}। x কত?`,
        ans: x, wrong: [x + 1, x - 1 > 0 ? x - 1 : x + 3, (a * q + b * p) / (a + b) > 0 ? Math.round(((a * q + b * p) / (a + b)) * 100) / 100 : x + 2],
        steps: [`আড়গুণ: ${b}(x + ${p}) = ${a}(x − ${q})`, `${b}x + ${b * p} = ${a}x − ${a * q}`, `${b * p} + ${a * q} = ${a}x − ${b}x`, `${b * p + a * q} = ${a - b}x → x = ${x}`],
        trick: 'আড়গুণ (cross-multiply) করলেই ভগ্নাংশ চলে যায়।',
      });
    },
  },
  {
    id: 'two', lvl: 1, bn: 'দুই চলকের সমীকরণ: x + y, x − y বা xy',
    gen() {
      let a1, b1, a2, b2, x, y;
      do { a1 = ri(1, 9); b1 = nz(1, 9); a2 = ri(1, 9); b2 = nz(1, 9); x = ri(2, 15); y = ri(1, 14); } while (a1 * b2 - a2 * b1 === 0 || x <= y);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y, t = ri(1, 3);
      const what = ['x + y', 'x − y', 'xy'][t - 1], ans = [x + y, x - y, x * y][t - 1];
      return mk({
        en: `If ${E(a1, b1, c1)} and ${E(a2, b2, c2)}, find the value of ${what}.`, bn: `${E(a1, b1, c1)} এবং ${E(a2, b2, c2)} হলে ${what}-এর মান কত?`,
        ans, wrong: [[x - y, x + y, x + y][t - 1], [x * y, x * y, x * y + 1][t - 1], [x + y + 1, y - x + 2 * x + 1, (x - 1) * y][t - 1]],
        steps: [`y-এর সহগ সমান করতে (i) × ${Math.abs(b2)}, (ii) × ${Math.abs(b1)}`, `${a1 * Math.abs(b2)}x ${b1 * Math.abs(b2) < 0 ? '−' : '+'} ${Math.abs(b1 * b2)}y = ${M(c1 * Math.abs(b2))}`, `${a2 * Math.abs(b1)}x ${b2 * Math.abs(b1) < 0 ? '−' : '+'} ${Math.abs(b1 * b2)}y = ${M(c2 * Math.abs(b1))}`, `${(b1 > 0) === (b2 > 0) ? 'বিয়োগ' : 'যোগ'} করে x = ${x}, বসিয়ে y = ${y}`, `${what} = ${ans}`],
        trick: 'অপশনের মানগুলো দুটো সমীকরণেই বসিয়ে মিলিয়ে নাও।',
      });
    },
  },
  {
    id: 'sumdiff', lvl: 1, bn: 'যোগফল ও অন্তর থেকে দুটো সংখ্যা',
    gen() {
      const [a, b] = (() => { let p, q; do { p = ri(5, 99); q = ri(2, 90); } while (p <= q); return [p, q]; })();
      const s = a + b, d = a - b, t = ri(1, 4);
      if (t === 4) {
        return mk({
          en: `If x + y = ${s} and x − y = ${d}, find x² − y².`, bn: `x + y = ${s} এবং x − y = ${d} হলে x² − y² কত?`,
          ans: s * d, wrong: [s * s - d * d, s + d, (s * d) / 2],
          steps: ['x² − y² = (x + y)(x − y)', `= ${s} × ${d}`, `= ${s * d}`],
          trick: 'x, y আলাদা বের করার দরকার নেই — সরাসরি গুণ করো।',
        });
      }
      const what = ['larger', 'smaller', 'product'][t - 1], ans = [a, b, a * b][t - 1];
      return mk({
        en: `The sum of two numbers is ${s} and their difference is ${d}. Find the ${what === 'product' ? 'product of the numbers' : what + ' number'}.`,
        bn: `দুটো সংখ্যার যোগফল ${s} এবং অন্তর ${d}। ${['বড় সংখ্যাটি', 'ছোট সংখ্যাটি', 'সংখ্যা দুটোর গুণফল'][t - 1]} কত?`,
        ans, wrong: [[b, a, a * b + d][t - 1], [s - b + 1, s - a + 1, (s * s - d * d) / 2][t - 1], [s / 2 + d, d, s * d][t - 1]],
        steps: ['বড় = (যোগফল + অন্তর)/2, ছোট = (যোগফল − অন্তর)/2', `বড় = (${s} + ${d})/2 = ${a}`, `ছোট = (${s} − ${d})/2 = ${b}`, ...(t === 3 ? [`গুণফল = ${a} × ${b} = ${a * b}`] : [`উত্তর = ${ans}`])],
        trick: 'গুণফল সরাসরি: (S² − D²)/4।',
      });
    },
  },
  {
    id: 'chk', lvl: 1, bn: 'কোন বিন্দু সমীকরণকে সিদ্ধ করে',
    gen() {
      let a, b, x, y;
      do { a = nz(1, 9); b = nz(1, 9); x = nz(1, 9); y = nz(1, 9); } while (Math.abs(a) === Math.abs(b) || x === y || a * y + b * x === a * x + b * y);
      const c = a * x + b * y;
      const cands = [[y, x], [x + 1, y], [x, y + 1], [-x, y], [x, -y], [x - 1, y + 1]].filter(([p, q]) => a * p + b * q !== c).map(([p, q]) => pt(p, q));
      return mkS({
        en: `Which of the following points lies on the line ${E(a, b, c)}?`, bn: `নিচের কোন বিন্দুটি ${E(a, b, c)} রেখার উপর আছে?`,
        ans: pt(x, y), wrong: cands,
        steps: [`প্রতিটা অপশনে x, y বসিয়ে বাঁদিক হিসাব করো`, `${pt(x, y)}: ${M(a)} × (${M(x)}) + (${M(b)}) × (${M(y)}) = ${M(a * x)} + (${M(b * y)}) = ${M(c)}`, `ডানদিক ${M(c)}-এর সাথে মেলে, তাই ${pt(x, y)}`],
        trick: 'বিন্দু (x, y) — প্রথম সংখ্যা x, দ্বিতীয় y। উল্টো বসানো সাধারণ ফাঁদ।',
      });
    },
  },
  {
    id: 'intc', lvl: 1, bn: 'রেখার x-ছেদক ও y-ছেদক',
    gen() {
      let p, q; do { p = nz(1, 12); q = nz(1, 12); } while (p === q);
      const L = lcm(p, q), a = L / p, b = L / q, c = L, g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c));
      const A = a / g, B = b / g, C = c / g, askX = Math.random() < 0.5;
      const ans = askX ? p : q;
      const style = ri(1, 2);
      if (style === 2) {
        const P = askX ? pt(p, 0) : pt(0, q);
        return mkS({
          en: `At which point does the line ${E(A, B, C)} cut the ${askX ? 'x' : 'y'}-axis?`, bn: `${E(A, B, C)} রেখাটি ${askX ? 'x' : 'y'}-অক্ষকে কোন বিন্দুতে ছেদ করে?`,
          ans: P, wrong: [askX ? pt(0, p) : pt(q, 0), askX ? pt(q, 0) : pt(0, p), askX ? pt(-p, 0) : pt(0, -q), askX ? pt(0, q) : pt(p, 0)],
          steps: [`${askX ? 'x' : 'y'}-অক্ষে ${askX ? 'y' : 'x'} = 0`, `${askX ? S([[A, 'x']]) : S([[B, 'y']])} = ${M(C)}`, `${askX ? 'x' : 'y'} = ${M(C)}/${M(askX ? A : B)} = ${M(ans)}`, `বিন্দু ${P}`],
          trick: 'x-অক্ষের উপর সব বিন্দু (a, 0); y-অক্ষের উপর (0, b)।',
        });
      }
      return mkS({
        en: `Find the ${askX ? 'x' : 'y'}-intercept of the line ${E(A, B, C)}.`, bn: `${E(A, B, C)} রেখার ${askX ? 'x' : 'y'}-ছেদক কত?`,
        ans: M(ans), wrong: [M(askX ? q : p), M(-ans), M(C), ...near(ans)],
        steps: [`${askX ? 'y' : 'x'} = 0 বসাও`, `${askX ? S([[A, 'x']]) : S([[B, 'y']])} = ${M(C)}`, `${askX ? 'x' : 'y'} = ${M(ans)}`],
        trick: `সব পদকে ডানদিকের ধ্রুবক দিয়ে ভাগ করে x/${M(p)} + y/${M(q)} = 1 আকারে আনো — হরগুলোই ছেদক।`,
      });
    },
  },
  {
    id: 'nature', lvl: 1, bn: 'সমাধানের প্রকৃতি: একটি / নেই / অসীম',
    gen() {
      let a, b, c; do { a = nz(1, 9); b = nz(1, 9); c = nz(1, 20); } while (gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) !== 1);
      const t = ri(1, 3), k1 = ri(1, 3), k2 = ri(2, 5);
      let L2;
      if (t === 1) {
        let p, q; do { p = nz(1, 9); q = nz(1, 9); } while (a * q === b * p);
        L2 = [p, q, nz(1, 25)];
      } else if (t === 2) L2 = [k2 * a, k2 * b, k2 * c + nz(1, 5)];
      else L2 = [k2 * a, k2 * b, k2 * c];
      const L1 = [k1 * a, k1 * b, k1 * c];
      const opts = ['Unique solution', 'No solution', 'Infinitely many solutions'];
      const r = (u, v) => fr(u, v);
      return mkS({
        en: `The pair of equations ${E(...L1)} and ${E(...L2)} has:`, bn: `${E(...L1)} এবং ${E(...L2)} সমীকরণজোড়ার:`,
        ans: opts[t - 1], wrong: [...opts, 'Exactly two solutions'],
        steps: [`a₁/a₂ = ${r(L1[0], L2[0])}, b₁/b₂ = ${r(L1[1], L2[1])}, c₁/c₂ = ${r(L1[2], L2[2])}`, t === 1 ? 'a₁/a₂ ≠ b₁/b₂ → রেখা দুটো ছেদ করে' : t === 2 ? 'a₁/a₂ = b₁/b₂ ≠ c₁/c₂ → সমান্তরাল রেখা' : 'তিনটে অনুপাতই সমান → একই রেখা', `উত্তর: ${opts[t - 1]}`],
        trick: 'ছেদ করে → একটি, সমান্তরাল → নেই, মিলে যায় → অসীম। দুটো রেখা কখনো ঠিক দুটো বিন্দুতে ছেদ করে না।',
      });
    },
  },
  {
    id: 'cons', lvl: 2, bn: 'k-এর মান: সমাধান নেই / অসীম সমাধান',
    gen() {
      let a, b, c; do { a = nz(1, 9); b = nz(1, 9); c = nz(1, 15); } while (gcd(Math.abs(a), Math.abs(b)) !== 1);
      const m = pick([2, 3, 4, 5, -2, -3]), inf = Math.random() < 0.5, kOnX = Math.random() < 0.5;
      const k = kOnX ? m * a : m * b, c1 = inf ? m * c : m * c + nz(1, 6);
      const l1 = kOnX ? `kx ${m * b < 0 ? '−' : '+'} ${Math.abs(m * b) === 1 ? '' : Math.abs(m * b)}y = ${M(c1)}` : `${S([[m * a, 'x']])} ${'+'} ky = ${M(c1)}`;
      return mkS({
        en: `For what value of k will the equations ${l1} and ${E(a, b, c)} have ${inf ? 'infinitely many solutions' : 'no solution'}?`,
        bn: `k-এর কোন মানে ${l1} এবং ${E(a, b, c)} সমীকরণজোড়ার ${inf ? 'অসীম সংখ্যক সমাধান' : 'কোনো সমাধান নেই'}?`,
        ans: M(k), wrong: [M(-k), M(kOnX ? m * b : m * a), fr(kOnX ? a : b, m), ...near(k)],
        steps: [inf ? 'অসীম সমাধান: a₁/a₂ = b₁/b₂ = c₁/c₂' : 'সমাধান নেই: a₁/a₂ = b₁/b₂ ≠ c₁/c₂', kOnX ? `k/${M(a)} = ${M(m * b)}/${M(b)} = ${M(m)}` : `${M(m * a)}/${M(a)} = k/${M(b)} → k/${M(b)} = ${M(m)}`, `k = ${M(k)}`, `যাচাই: c₁/c₂ = ${fr(c1, c)} ${inf ? '= ' + M(m) + ' ✓' : '≠ ' + M(m) + ' ✓'}`],
        trick: 'x ও y-এর সহগের অনুপাত সমান করলেই k পাওয়া যায়; তারপর ধ্রুবকের অনুপাত দেখে "নেই" না "অসীম" ঠিক করো।',
      });
    },
  },
  {
    id: 'word', lvl: 2, bn: 'কথার অঙ্ক থেকে সমীকরণ',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        const item = pick([['pens', 'books', 'কলম', 'বই'], ['chairs', 'tables', 'চেয়ার', 'টেবিল'], ['apples', 'mangoes', 'আপেল', 'আম'], ['shirts', 'caps', 'শার্ট', 'টুপি']]);
        let x, y, a, b, c, d;
        do { x = ri(5, 60) * 5; y = ri(5, 60) * 5; a = ri(2, 7); b = ri(1, 7); c = ri(2, 7); d = ri(2, 7); } while (a * d === b * c || x === y);
        const askFirst = Math.random() < 0.5, ans = askFirst ? x : y;
        return mk({
          en: `${a} ${item[0]} and ${b} ${item[1]} cost ₹${a * x + b * y}, while ${c} ${item[0]} and ${d} ${item[1]} cost ₹${c * x + d * y}. Find the cost of one ${askFirst ? item[0].replace(/s$/, '').replace(/oe$/, 'o') : item[1].replace(/s$/, '').replace(/oe$/, 'o')}.`,
          bn: `${a}টি ${item[2]} ও ${b}টি ${item[3]}-এর দাম ₹${a * x + b * y}, আর ${c}টি ${item[2]} ও ${d}টি ${item[3]}-এর দাম ₹${c * x + d * y}। একটি ${askFirst ? item[2] : item[3]}-এর দাম কত?`,
          ans, pre: '₹', wrong: [askFirst ? y : x, ans + 5, ans - 5],
          steps: [`ধরো একটি ${item[2]} = ₹x, একটি ${item[3]} = ₹y`, `${a}x + ${b}y = ${a * x + b * y}  ...(i)`, `${c}x + ${d}y = ${c * x + d * y}  ...(ii)`, `elimination করে x = ${x}, y = ${y}`, `উত্তর = ₹${ans}`],
          trick: 'অপশনের মান বসিয়ে যেটা দুটো তথ্যই মেলায় সেটাই ঠিক।',
        });
      }
      if (t === 2) {
        const [lo, hi] = pick([[10, 20], [20, 50], [50, 100], [10, 50], [100, 200]]);
        const n1 = ri(3, 40), n2 = ri(3, 40), N = n1 + n2, V = lo * n1 + hi * n2, nm = pick(NAMES), askLo = Math.random() < 0.5;
        return mk({
          en: `${nm} has ${N} notes of ₹${lo} and ₹${hi} only, amounting to ₹${V}. How many ₹${askLo ? lo : hi} notes are there?`,
          bn: `${nm}-র কাছে শুধু ₹${lo} ও ₹${hi}-এর মোট ${N}টি নোট আছে, মোট টাকা ₹${V}। ₹${askLo ? lo : hi}-এর নোট কয়টি?`,
          ans: askLo ? n1 : n2, wrong: [askLo ? n2 : n1, N - 1 - (askLo ? n1 : n2) > 0 ? N - 1 - (askLo ? n1 : n2) : N + 1, (askLo ? n1 : n2) + 2],
          steps: [`ধরো ₹${lo}-এর নোট x টি, ₹${hi}-এর y টি`, `x + y = ${N}, ${lo}x + ${hi}y = ${V}`, `প্রথমটিকে ${lo} দিয়ে গুণ করে বিয়োগ: ${hi - lo}y = ${V - lo * N}`, `y = ${n2}, x = ${n1}`],
          trick: `সব নোট ₹${lo} ধরলে ₹${lo * N}; বাড়তি ₹${V - lo * N} ÷ ${hi - lo} = বড় নোটের সংখ্যা।`,
        });
      }
      let p, q, a, b;
      do { q = ri(3, 15); p = ri(1, q - 1); a = ri(1, 5); b = ri(1, 3); } while (gcd(p, q) !== 1 || p - b <= 0 || fr(p + a, q + a) === fr(p, q));
      return mkS({
        en: `A fraction becomes ${fr(p + a, q + a)} when ${a} is added to both numerator and denominator, and ${fr(p - b, q - b)} when ${b} is subtracted from both. Find the fraction.`,
        bn: `একটি ভগ্নাংশের লব ও হর দুটোতেই ${a} যোগ করলে হয় ${fr(p + a, q + a)}, আর দুটো থেকেই ${b} বিয়োগ করলে হয় ${fr(p - b, q - b)}। ভগ্নাংশটি কত?`,
        ans: `${p}/${q}`, wrong: [`${q}/${p}`, `${p + 1}/${q}`, `${p}/${q + 1}`, `${p + a}/${q + a}`],
        steps: ['ধরো ভগ্নাংশ = x/y', `(x + ${a})/(y + ${a}) = ${fr(p + a, q + a)} → আড়গুণ করে একটি রৈখিক সমীকরণ`, `(x − ${b})/(y − ${b}) = ${fr(p - b, q - b)} → আরেকটি`, `দুটো সমাধান করে x = ${p}, y = ${q}`, `ভগ্নাংশ = ${p}/${q}`],
        trick: 'অপশন বসিয়ে দেখো — দুটো শর্তই মেলাতে হবে।',
      });
    },
  },
  {
    id: 'area', lvl: 2, bn: 'রেখা ও দুই অক্ষ দিয়ে তৈরি ত্রিভুজের ক্ষেত্রফল',
    gen() {
      let p, q; do { p = nz(1, 15); q = nz(1, 15); } while (Math.abs(p) === Math.abs(q) && Math.random() < 0.7);
      const L = lcm(p, q), A = L / p, B = L / q, C = L, ar = Math.abs(p * q) / 2;
      return mk({
        en: `Find the area of the triangle formed by the line ${E(A, B, C)} and the coordinate axes.`, bn: `${E(A, B, C)} রেখা এবং দুই স্থানাঙ্ক-অক্ষ দিয়ে তৈরি ত্রিভুজের ক্ষেত্রফল কত (বর্গ একক)?`,
        ans: ar, unit: ' sq units', wrong: [Math.abs(p * q), Math.abs(p) + Math.abs(q), ar / 2],
        steps: [`y = 0 বসিয়ে x-ছেদক = ${M(p)}`, `x = 0 বসিয়ে y-ছেদক = ${M(q)}`, `ক্ষেত্রফল = ½ × |x-ছেদক| × |y-ছেদক|`, `= ½ × ${Math.abs(p)} × ${Math.abs(q)} = ${f(ar)} বর্গ একক`],
        trick: 'ax + by = c হলে ক্ষেত্রফল = c²/(2|ab|)।',
      });
    },
  },
  {
    id: 'ineq', lvl: 2, bn: 'রৈখিক অসমতা: বৃহত্তম / ক্ষুদ্রতম পূর্ণসংখ্যা',
    gen() {
      let a, c; do { a = ri(1, 9); c = ri(1, 9); } while (a === c);
      const b = nz(1, 25), d = nz(1, 25), op = pick(['<', '≤', '>', '≥']), g = a - c, n = d - b;
      const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
      const opf = g < 0 ? flip[op] : op, N = g < 0 ? -n : n, D = Math.abs(g), R = fr(N, D);
      const lower = opf === '<' || opf === '≤';
      const fl = Math.floor(N / D), ce = Math.ceil(N / D), exact = N % D === 0;
      const ans = opf === '<' ? (exact ? N / D - 1 : fl) : opf === '≤' ? fl : opf === '>' ? (exact ? N / D + 1 : ce) : ce;
      return mkS({
        en: `Find the ${lower ? 'greatest' : 'smallest'} integer x satisfying ${S([[a, 'x'], [b, '']])} ${op} ${S([[c, 'x'], [d, '']])}.`,
        bn: `${S([[a, 'x'], [b, '']])} ${op} ${S([[c, 'x'], [d, '']])} সিদ্ধ করে এমন ${lower ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} পূর্ণসংখ্যা x কত?`,
        ans: M(ans), wrong: [M(lower ? ans + 1 : ans - 1), M(-ans), ...near(ans)],
        steps: [`x-পদ বাঁদিকে: ${M(g)}x ${op} ${M(n)}`, g < 0 ? `ঋণাত্মক ${M(g)} দিয়ে ভাগ করলে চিহ্ন উল্টে যায়: x ${opf} ${R}` : `${g} দিয়ে ভাগ: x ${opf} ${R}`, `${lower ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} পূর্ণসংখ্যা = ${M(ans)}${exact && (opf === '<' || opf === '>') ? ` (${R} নিজে বাদ, কারণ চিহ্ন কড়া)` : ''}`],
        trick: 'ঋণাত্মক সংখ্যা দিয়ে গুণ/ভাগ করলে অসমতার চিহ্ন উল্টে যায় — SSC-র প্রিয় ফাঁদ।',
      });
    },
  },
  {
    id: 'three', lvl: 2, bn: 'তিন চলকের রৈখিক সমীকরণ',
    gen() {
      const t = ri(1, 3), x = ri(1, 15), y = ri(1, 15), z = ri(1, 15);
      if (t === 1) {
        const A = x + y, B = y + z, C = z + x, ask = pick(['x', 'y', 'z', 'x + y + z']), ans = { x, y, z, 'x + y + z': x + y + z }[ask];
        return mk({
          en: `If x + y = ${A}, y + z = ${B} and z + x = ${C}, find ${ask}.`, bn: `x + y = ${A}, y + z = ${B} এবং z + x = ${C} হলে ${ask} কত?`,
          ans, wrong: [A + B + C, (A + B + C) / 2 === ans ? x + y + z + 1 : (A + B + C) / 2, ans + 1],
          steps: ['প্রতিটা চলক দুবার করে আছে — তাই তিনটে সমীকরণ যোগ করো', '2(x + y + z) = ' + (A + B + C), `x + y + z = ${(A + B + C) / 2}`, ...(ask === 'x + y + z' ? [] : [`${ask} = ${x + y + z} − ${{ x: B, y: C, z: A }[ask]} = ${ans}`])],
          trick: 'জোড়ায় যোগফল দিলে সব যোগ করে 2 দিয়ে ভাগ — তারপর একটা করে বিয়োগ।',
        });
      }
      if (t === 2) {
        const s = x + y + z, d1 = x - y, d2 = y - z, ask = pick(['x', 'y', 'z']), ans = { x, y, z }[ask];
        return mk({
          en: `If x + y + z = ${s}, x − y = ${M(d1)} and y − z = ${M(d2)}, find ${ask}.`, bn: `x + y + z = ${s}, x − y = ${M(d1)} এবং y − z = ${M(d2)} হলে ${ask} কত?`,
          ans, wrong: [ask === 'x' ? y : x, ask === 'z' ? y : z, ans + 2],
          steps: [`y = z ${d2 < 0 ? '− ' + -d2 : '+ ' + d2}, x = y ${d1 < 0 ? '− ' + -d1 : '+ ' + d1} = z ${d1 + d2 < 0 ? '− ' + -(d1 + d2) : '+ ' + (d1 + d2)}`, `যোগফলে বসাও: 3z ${2 * d2 + d1 < 0 ? '− ' + -(2 * d2 + d1) : '+ ' + (2 * d2 + d1)} = ${s}`, `z = ${z}, y = ${y}, x = ${x}`, `${ask} = ${ans}`],
          trick: 'সব চলককে একটা চলকের (z) রূপে লিখে ফেলো।',
        });
      }
      let al, be, ga; do { al = nz(1, 4); be = nz(1, 4); ga = nz(1, 4); } while (al + be + ga <= 0);
      const k = al + be + ga, r1 = al * x + be * y + ga * z, r2 = ga * x + al * y + be * z, r3 = be * x + ga * y + al * z;
      const eq = (p, q, r, R) => `${S([[p, 'x'], [q, 'y'], [r, 'z']])} = ${M(R)}`;
      return mk({
        en: `If ${eq(al, be, ga, r1)}, ${eq(ga, al, be, r2)} and ${eq(be, ga, al, r3)}, find x + y + z.`,
        bn: `${eq(al, be, ga, r1)}, ${eq(ga, al, be, r2)} এবং ${eq(be, ga, al, r3)} হলে x + y + z কত?`,
        ans: x + y + z, wrong: [r1 + r2 + r3, x + y + z + k, (r1 + r2 + r3) / 3 === x + y + z ? x + y + z + 2 : Math.round(((r1 + r2 + r3) / 3) * 100) / 100],
        steps: ['তিনটে সমীকরণ যোগ করো (প্রতিটা চলকের সহগের যোগফল একই)', `${k}(x + y + z) = ${M(r1)} + ${M(r2)} + ${M(r3)} = ${r1 + r2 + r3}`, `x + y + z = ${r1 + r2 + r3}/${k} = ${x + y + z}`],
        trick: 'সহগগুলো চক্রাকারে ঘুরছে দেখলে আলাদা সমাধান নয় — সরাসরি যোগ করো।',
      });
    },
  },
  {
    id: 'kpt', lvl: 2, bn: 'রেখা নির্দিষ্ট বিন্দু দিয়ে গেলে k',
    gen() {
      let h, t, a1, b1, a2, k;
      do { h = nz(1, 8); t = nz(1, 8); a1 = nz(1, 7); b1 = nz(1, 7); a2 = nz(1, 7); k = nz(1, 9); } while (h === t);
      const c1 = a1 * h + b1 * t, c2 = a2 * h + k * t, l2 = `${S([[a2, 'x']])} + ky = ${M(c2)}`;
      if (Math.random() < 0.4) {
        return mkS({
          en: `If the point ${pt(h, t)} lies on the line ${l2}, find k.`, bn: `${pt(h, t)} বিন্দুটি ${l2} রেখার উপর থাকলে k কত?`,
          ans: M(k), wrong: [M(-k), fr(c2 - a2 * t, h), ...near(k)],
          steps: [`x = ${M(h)}, y = ${M(t)} বসাও`, `${M(a2 * h)} + (${M(t)})k = ${M(c2)}`, `${M(t)}k = ${M(c2 - a2 * h)}`, `k = ${M(k)}`],
          trick: 'বিন্দু রেখার উপর মানে বসালে সমীকরণ সত্য হবে।',
        });
      }
      const xUnknown = Math.random() < 0.5;
      return mkS({
        en: `The graphs of ${E(a1, b1, c1)} and ${l2} intersect at the point ${xUnknown ? `(a, ${M(t)})` : `(${M(h)}, b)`}. Find k.`,
        bn: `${E(a1, b1, c1)} এবং ${l2}-এর লেখচিত্র ${xUnknown ? `(a, ${M(t)})` : `(${M(h)}, b)`} বিন্দুতে ছেদ করে। k কত?`,
        ans: M(k), wrong: [M(-k), M(k + 1), M(k - 1), M(2 * k), M(k + 2)],
        steps: [xUnknown ? `প্রথম রেখায় y = ${M(t)}: ${S([[a1, 'a'], [b1 * t, '']])} = ${M(c1)} → a = ${M(h)}` : `প্রথম রেখায় x = ${M(h)}: ${S([[a1 * h, ''], [b1, 'b']])} = ${M(c1)} → b = ${M(t)}`, `ছেদবিন্দু ${pt(h, t)} দ্বিতীয় রেখাতেও আছে`, `${M(a2 * h)} + (${M(t)})k = ${M(c2)} → k = ${M(k)}`],
        trick: 'প্রথমে জানা রেখা থেকে অজানা স্থানাঙ্ক বের করো, তারপর দ্বিতীয় রেখায় বসাও।',
      });
    },
  },
  {
    id: 'graph', lvl: 2, bn: 'রেখার লেখচিত্র: পাদ ও অক্ষের সমান্তরাল রেখা',
    gen() {
      if (Math.random() < 0.6) {
        let p, q; do { p = nz(1, 12); q = nz(1, 12); } while (Math.abs(p) === Math.abs(q));
        const L = lcm(p, q), A = L / p, B = L / q, C = L;
        const miss = p > 0 && q > 0 ? 'III' : p < 0 && q > 0 ? 'IV' : p > 0 && q < 0 ? 'II' : 'I';
        return mkS({
          en: `Through which quadrant does the graph of ${E(A, B, C)} NOT pass?`, bn: `${E(A, B, C)}-এর লেখচিত্র কোন পাদের (quadrant) মধ্য দিয়ে যায় না?`,
          ans: `Quadrant ${miss}`, wrong: ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV'],
          steps: [`x-ছেদক = ${M(p)} (বিন্দু ${pt(p, 0)}), y-ছেদক = ${M(q)} (বিন্দু ${pt(0, q)})`, 'রেখাটা এই দুই বিন্দু দিয়ে যায় এবং দুই দিকে অসীম পর্যন্ত বাড়ে', `ছেদক দুটোর চিহ্ন (${p > 0 ? '+' : '−'}, ${q > 0 ? '+' : '−'}) — উল্টো চিহ্নের পাদ বাদ যায়`, `উত্তর: Quadrant ${miss}`],
          trick: 'দুটো ছেদকই ধনাত্মক হলে III বাদ; x-ছেদক ধনাত্মক কিন্তু y ঋণাত্মক হলে II বাদ, ইত্যাদি।',
        });
      }
      let h, k; do { h = nz(1, 9); k = nz(1, 9); } while (Math.abs(h) === Math.abs(k));
      const ax = pick(['x', 'y']);
      const ans = ax === 'x' ? `y = ${M(k)}` : `x = ${M(h)}`;
      return mkS({
        en: `Find the equation of the line parallel to the ${ax}-axis and passing through ${pt(h, k)}.`, bn: `${ax}-অক্ষের সমান্তরাল এবং ${pt(h, k)} বিন্দুগামী রেখার সমীকরণ কী?`,
        ans, wrong: [`x = ${M(h)}`, `y = ${M(k)}`, `y = ${M(h)}`, `x = ${M(k)}`, `${ax === 'x' ? 'x' : 'y'} = 0`],
        steps: [`${ax}-অক্ষের সমান্তরাল রেখার উপর সব বিন্দুর ${ax === 'x' ? 'y' : 'x'}-স্থানাঙ্ক সমান`, `বিন্দুর ${ax === 'x' ? 'y' : 'x'} = ${M(ax === 'x' ? k : h)}`, `সমীকরণ: ${ans}`],
        trick: 'x-অক্ষের সমান্তরাল → y = ধ্রুবক; y-অক্ষের সমান্তরাল → x = ধ্রুবক।',
      });
    },
  },
  {
    id: 'digit', lvl: 3, bn: 'দুই অঙ্কের সংখ্যা ও অঙ্ক উল্টানো',
    gen() {
      const tp = ri(1, 3);
      if (tp === 3) {
        let t, u; do { t = ri(2, 9); u = ri(1, 8); } while (t <= u);
        const N = 10 * t + u, R = 10 * u + t, nm = pick(NAMES);
        return mk({
          en: pick([`In a two-digit number the tens digit exceeds the units digit by ${t - u}. The sum of the number and the number obtained by reversing its digits is ${N + R}. Find the number.`, `${nm} thinks of a two-digit number whose tens digit is ${t - u} more than its units digit. The number plus its reverse equals ${N + R}. What is the number?`]),
          bn: `একটি দুই অঙ্কের সংখ্যার দশকের অঙ্ক এককের অঙ্কের চেয়ে ${t - u} বেশি। সংখ্যাটি ও অঙ্ক উল্টে পাওয়া সংখ্যার যোগফল ${N + R}। সংখ্যাটি কত?`,
          ans: N, wrong: [R, N + 11, N - 11 > 9 ? N - 11 : N + 22],
          steps: ['সংখ্যা = 10x + y, উল্টো = 10y + x', `যোগফল = 11(x + y) = ${N + R} → x + y = ${t + u}`, `x − y = ${t - u}`, `x = ${t}, y = ${u} → সংখ্যা = ${N}`],
          trick: 'সংখ্যা + উল্টো = 11 × (অঙ্কের যোগফল)।',
        });
      }
      if (tp === 1) {
        let t, u; do { t = ri(1, 9); u = ri(1, 9); } while (t === u);
        const N = 10 * t + u, R = 10 * u + t, s = t + u, inc = R > N;
        return mk({
          en: `The sum of the digits of a two-digit number is ${s}. If the digits are reversed, the new number is ${Math.abs(R - N)} ${inc ? 'more' : 'less'} than the original. Find the original number.`,
          bn: `একটি দুই অঙ্কের সংখ্যার অঙ্কদুটোর যোগফল ${s}। অঙ্ক উল্টালে নতুন সংখ্যা আসল সংখ্যার চেয়ে ${Math.abs(R - N)} ${inc ? 'বেশি' : 'কম'} হয়। আসল সংখ্যাটি কত?`,
          ans: N, wrong: [R, N + 9, N - 9 > 9 ? N - 9 : N + 18],
          steps: ['ধরো দশকের অঙ্ক x, এককের অঙ্ক y; সংখ্যা = 10x + y', `x + y = ${s}`, `উল্টানো − আসল = 9(y − x) = ${M(R - N)} → y − x = ${M(u - t)}`, `সমাধান: x = ${t}, y = ${u}`, `সংখ্যা = ${N}`],
          trick: 'অঙ্ক উল্টালে পার্থক্য সবসময় 9 × (অঙ্কদুটোর পার্থক্য)।',
        });
      }
      let t, u, k; do { t = ri(1, 9); u = ri(0, 9); k = (10 * t + u) / (t + u); } while (t === u || !Number.isInteger(k) || u === 0);
      const N = 10 * t + u, R = 10 * u + t, inc = R > N;
      return mk({
        en: `A two-digit number is ${k} times the sum of its digits. The number obtained by reversing the digits is ${Math.abs(R - N)} ${inc ? 'more' : 'less'} than the number. Find the number.`,
        bn: `একটি দুই অঙ্কের সংখ্যা তার অঙ্কদুটোর যোগফলের ${k} গুণ। অঙ্ক উল্টালে সংখ্যাটি ${Math.abs(R - N)} ${inc ? 'বেড়ে' : 'কমে'} যায়। সংখ্যাটি কত?`,
        ans: N, wrong: [R, N + 9, N + 18],
        steps: ['সংখ্যা = 10x + y', `10x + y = ${k}(x + y) → ${10 - k === 1 ? '' : 10 - k}x = ${k - 1 === 1 ? '' : k - 1}y`, `9(y − x) = ${M(R - N)} → y − x = ${M(u - t)}`, `সমাধান: x = ${t}, y = ${u}`, `সংখ্যা = ${N}`],
        trick: 'অপশনগুলো দুটো শর্তে বসিয়ে দেখো — সবচেয়ে দ্রুত।',
      });
    },
  },
  {
    id: 'area2', lvl: 3, bn: 'দুই রেখা ও একটি অক্ষ দিয়ে ত্রিভুজের ক্ষেত্রফল',
    gen() {
      let h, k, p1, p2;
      do { h = nz(0, 8); k = nz(1, 8); p1 = nz(0, 9); p2 = nz(0, 9); } while (p1 === p2 || p1 === h || p2 === h);
      const yAxis = Math.random() < 0.4, X = yAxis ? 'y' : 'x', Y = yAxis ? 'x' : 'y';
      const line = (p) => {
        let A = k, B = p - h, C = k * p;
        const g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1;
        A /= g; B /= g; C /= g;
        if (A < 0) { A = -A; B = -B; C = -C; }
        return `${S([[A, X], [B, Y]])} = ${M(C)}`;
      };
      const ar = (Math.abs(p1 - p2) * Math.abs(k)) / 2, P = yAxis ? pt(k, h) : pt(h, k);
      return mk({
        en: `Find the area of the triangle formed by the lines ${line(p1)}, ${line(p2)} and the ${X}-axis.`,
        bn: `${line(p1)}, ${line(p2)} রেখা এবং ${X}-অক্ষ দিয়ে তৈরি ত্রিভুজের ক্ষেত্রফল কত (বর্গ একক)?`,
        ans: ar, unit: ' sq units', wrong: [ar * 2, (Math.abs(p1 - p2) * Math.abs(h || 1)) / 2 === ar ? ar + 1 : (Math.abs(p1 - p2) * Math.abs(h || 1)) / 2, ar + Math.abs(k)],
        steps: [`${X}-অক্ষে ${Y} = 0: প্রথম রেখা ${X} = ${M(p1)}, দ্বিতীয় রেখা ${X} = ${M(p2)}`, `ভূমি = |${M(p1)} − (${M(p2)})| = ${Math.abs(p1 - p2)}`, `দুই রেখা সমাধান করে ছেদবিন্দু ${P}; উচ্চতা = |${M(k)}| = ${Math.abs(k)}`, `ক্ষেত্রফল = ½ × ${Math.abs(p1 - p2)} × ${Math.abs(k)} = ${f(ar)} বর্গ একক`],
        trick: `ভূমি = অক্ষের উপর দুই ছেদকের দূরত্ব, উচ্চতা = ছেদবিন্দুর ${Y}-স্থানাঙ্কের মান।`,
      });
    },
  },
  {
    id: 'ineq2', lvl: 3, bn: 'যুগ্ম অসমতা: পূর্ণসংখ্যা সমাধানের সংখ্যা',
    gen() {
      for (;;) {
        if (Math.random() < 0.5) {
          const p = ri(2, 7), q = nz(1, 15), r = ri(2, 6), lo = nz(0, 6), hi = lo + ri(2, 9);
          const ok = (x) => lo * r <= p * x + q && p * x + q < hi * r;
          const sols = []; for (let x = -100; x <= 100; x++) if (ok(x)) sols.push(x);
          if (sols.length < 1) continue;
          const e = `${M(lo)} ≤ (${S([[p, 'x'], [q, '']])})/${r} < ${M(hi)}`;
          return mk({
            en: `How many integers x satisfy ${e}?`, bn: `কতগুলো পূর্ণসংখ্যা x ${e} সিদ্ধ করে?`,
            ans: sols.length, wrong: [sols.length + 1, sols.length - 1, sols.length + 2],
            steps: [`সব দিককে ${r} দিয়ে গুণ: ${M(lo * r)} ≤ ${S([[p, 'x'], [q, '']])} < ${M(hi * r)}`, `${M(-q)} যোগ: ${M(lo * r - q)} ≤ ${p}x < ${M(hi * r - q)}`, `${p} দিয়ে ভাগ: ${fr(lo * r - q, p)} ≤ x < ${fr(hi * r - q, p)}`, `পূর্ণসংখ্যা: ${sols.length > 8 ? sols.slice(0, 3).join(', ') + ', …, ' + sols[sols.length - 1] : sols.join(', ')}`.replace(/-/g, '−'), `মোট ${sols.length}টি`],
            trick: 'প্রান্তবিন্দু পূর্ণসংখ্যা হলে ≤ চিহ্নে ধরা হয়, < চিহ্নে বাদ যায় — গোনার সময় সাবধান।',
          });
        }
        const a = ri(2, 6), b = nz(1, 15), c = ri(1, 40), d = ri(2, 6), e = nz(1, 15), g = ri(1, 60);
        const ok = (x) => a * x + b > c && d * x + e <= g;
        const sols = []; for (let x = -100; x <= 100; x++) if (ok(x)) sols.push(x);
        if (sols.length < 1 || sols.length > 15) continue;
        const sum = sols.reduce((s, v) => s + v, 0), askSum = Math.random() < 0.4 && sum > 0;
        return mk({
          en: `Find the ${askSum ? 'sum of all integers' : 'number of integers'} x satisfying both ${S([[a, 'x'], [b, '']])} > ${c} and ${S([[d, 'x'], [e, '']])} ≤ ${g}.`,
          bn: `${S([[a, 'x'], [b, '']])} > ${c} এবং ${S([[d, 'x'], [e, '']])} ≤ ${g} দুটোই সিদ্ধ করে এমন ${askSum ? 'সব পূর্ণসংখ্যার যোগফল' : 'পূর্ণসংখ্যার সংখ্যা'} কত?`,
          ans: askSum ? sum : sols.length, wrong: askSum ? [sum + sols[sols.length - 1] + 1, sum - sols[0], sum + 1] : [sols.length + 1, sols.length - 1, sols.length + 2],
          steps: [`প্রথমটি: ${a}x > ${M(c - b)} → x > ${fr(c - b, a)}`, `দ্বিতীয়টি: ${d}x ≤ ${M(g - e)} → x ≤ ${fr(g - e, d)}`, `দুটোর সাধারণ অংশ: ${fr(c - b, a)} < x ≤ ${fr(g - e, d)}`, `পূর্ণসংখ্যা: ${sols.join(', ')}`.replace(/-/g, '−'), askSum ? `যোগফল = ${sum}` : `মোট ${sols.length}টি`],
          trick: 'দুটো অসমতা আলাদা সমাধান করে সংখ্যারেখায় সাধারণ অংশ (intersection) নাও।',
        });
      }
    },
  },
  {
    id: 'intsol', lvl: 3, bn: 'ax + by = c-এর ধনাত্মক পূর্ণসংখ্যা সমাধান',
    gen() {
      for (;;) {
        let a, b; do { a = ri(2, 13); b = ri(2, 13); } while (a === b || gcd(a, b) !== 1);
        const c = ri(a + b, 6 * a * b), nonneg = Math.random() < 0.3;
        const sols = [];
        for (let x = nonneg ? 0 : 1; a * x <= c; x++) { const r = c - a * x; if (r % b === 0 && (nonneg ? r >= 0 : r > 0)) sols.push([x, r / b]); }
        if (sols.length < 1) continue;
        const show = sols.length > 5 ? [...sols.slice(0, 3).map(([x, y]) => pt(x, y)), '…', pt(...sols[sols.length - 1])] : sols.map(([x, y]) => pt(x, y));
        return mk({
          en: `How many ${nonneg ? 'non-negative' : 'positive'} integer solutions does ${a}x + ${b}y = ${c} have?`, bn: `${a}x + ${b}y = ${c} সমীকরণের কতগুলো ${nonneg ? 'অঋণাত্মক' : 'ধনাত্মক'} পূর্ণসংখ্যা সমাধান আছে?`,
          ans: sols.length, wrong: [sols.length + 1, sols.length - 1, sols.length + 2],
          steps: [`y = (${c} − ${a}x)/${b} পূর্ণসংখ্যা ${nonneg ? 'ও ≥ 0' : 'ও > 0'} হতে হবে`, `প্রথম সমাধান ${pt(...sols[0])}; এরপর x বাড়ে ${b} করে, y কমে ${a} করে`, `সমাধানগুলো: ${show.join(', ')}`, `মোট ${sols.length}টি`],
          trick: 'একটা সমাধান পেলেই বাকিগুলো: x → x + b, y → y − a, যতক্ষণ y ধনাত্মক থাকে।',
        });
      }
    },
  },
  {
    id: 'recip', lvl: 3, bn: '1/x ও 1/y-যুক্ত সমীকরণ',
    gen() {
      let x, y, a, b, d, e;
      do { x = ri(1, 9); y = ri(1, 9); a = ri(1, 6); b = ri(1, 6); d = ri(1, 6); e = nz(1, 6); } while (x === y || a * e - b * d === 0);
      const A = a * x, B = b * y, D = d * x, Ee = e * y, c1 = a + b, c2 = d + e, ask = pick(['x + y', 'xy', 'x']), ans = { 'x + y': x + y, xy: x * y, x }[ask];
      const eq = (p, q, r) => `${p}/x ${q < 0 ? '−' : '+'} ${Math.abs(q)}/y = ${M(r)}`;
      return mk({
        en: `If ${eq(A, B, c1)} and ${eq(D, Ee, c2)}, find ${ask}.`, bn: `${eq(A, B, c1)} এবং ${eq(D, Ee, c2)} হলে ${ask} কত?`,
        ans, wrong: [{ 'x + y': x * y, xy: x + y, x: y }[ask], ans + 1, { 'x + y': Math.abs(x - y) || ans + 2, xy: ans * 2, x: x + y }[ask]],
        steps: ['1/x = u, 1/y = v ধরো', `${A}u + ${B}v = ${c1}, ${D}u ${Ee < 0 ? '−' : '+'} ${Math.abs(Ee)}v = ${M(c2)}`, `সমাধান করে u = ${fr(1, x)}, v = ${fr(1, y)}`, `x = ${x}, y = ${y} → ${ask} = ${ans}`],
        trick: 'হরে চলক থাকলে 1/x = u বসালেই সাধারণ রৈখিক সমীকরণ।',
      });
    },
  },
  {
    id: 'infk', lvl: 3, bn: 'k দুই জায়গায়: অসীম সমাধানের শর্ত',
    gen() {
      let B, C, A;
      do { B = ri(2, 9); C = ri(1, 12); A = (B + C) ** 2 / B; } while (!Number.isInteger(A) || A > 300);
      const k = B + C, [X, Y] = pick([['x', 'y'], ['p', 'q'], ['u', 'v'], ['m', 'n']]), w = Math.random() < 0.5;
      const e1 = `k${X} + ${B}${Y} = k − ${C}`, e2 = `${A}${X} + k${Y} = k`;
      return mk({
        en: w ? `For what value of k does the pair ${e1} and ${e2} have infinitely many solutions?` : `The system ${e1}, ${e2} has infinitely many solutions. Find k.`,
        bn: w ? `k-এর কোন মানে ${e1} এবং ${e2} সমীকরণজোড়ার অসীম সংখ্যক সমাধান থাকে?` : `${e1} ও ${e2}-এর অসীম সংখ্যক সমাধান আছে। k কত?`,
        ans: k, wrong: [Math.sqrt(A * B) === k ? k + C : Math.sqrt(A * B), C, B, k + B],
        steps: [`শর্ত: k/${A} = ${B}/k = (k − ${C})/k`, `k/${A} = ${B}/k → k² = ${A * B} → k = ±${k}`, `${B}/k = (k − ${C})/k → k − ${C} = ${B} → k = ${k}`, `দুটো শর্তই মেলে k = ${k}-এ (k = −${k} দ্বিতীয় শর্ত মানে না)`],
        trick: 'শুধু k² থেকে ±k নিলে চলবে না — তৃতীয় অনুপাত দিয়ে চিহ্ন যাচাই করো।',
      });
    },
  },
];

// ---------- round 3: extra PYQ patterns ----------
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15], [20, 21, 29], [12, 16, 20]];
// line through (p, 0) and (0, q) with integer coefficients: (L/p)x + (L/q)y = L
const lineOf = (p, q) => { const L = lcm(Math.abs(p), Math.abs(q)) * Math.sign(p * q > 0 ? p : 1); return [L / p, L / q, L]; };
types.push(
  {
    id: 'seglen', lvl: 1, bn: 'অক্ষদ্বয়ের মধ্যে রেখাংশের দৈর্ঘ্য',
    gen() {
      const [u, v, w] = pick(TRIPLES), sw = Math.random() < 0.5, m = ri(1, 3);
      const p = (sw ? v : u) * m * pick([-1, 1]), q = (sw ? u : v) * m * pick([-1, 1]), h = w * m;
      const [a, b, c] = lineOf(p, q), eq = E(a, b, c);
      return mk({
        en: pick([`Find the length of the portion of the line ${eq} intercepted between the coordinate axes.`, `The line ${eq} meets the x-axis at A and the y-axis at B. Find the length AB.`]),
        bn: pick([`${eq} রেখার যে অংশ দুই অক্ষের মধ্যে আছে তার দৈর্ঘ্য কত?`, `${eq} রেখা x-অক্ষকে A এবং y-অক্ষকে B বিন্দুতে ছেদ করে। AB-এর দৈর্ঘ্য কত?`]),
        ans: h, unit: ' units', wrong: [Math.abs(p) + Math.abs(q), Math.abs(p * q) / 2, h + m],
        steps: [`y = 0 বসাও: x-ছেদক = ${M(c)}/${M(a)} = ${M(p)} → A${pt(p, 0)}`, `x = 0 বসাও: y-ছেদক = ${M(c)}/${M(b)} = ${M(q)} → B${pt(0, q)}`, `AB² = ${Math.abs(p)}² + ${Math.abs(q)}² = ${p * p + q * q}`, `AB = √${p * p + q * q} = ${h} একক`],
        trick: 'অক্ষ দুটো লম্ব — তাই দৈর্ঘ্য = √(p² + q²), সমকোণী ত্রিভুজের অতিভুজ।',
      });
    },
  },
  {
    id: 'area3', lvl: 2, bn: 'অক্ষের সমান্তরাল রেখা বা y-অক্ষ দিয়ে ত্রিভুজের ক্ষেত্রফল',
    gen() {
      if (Math.random() < 0.45) {
        const p = nz(2, 12), q = nz(2, 12), [a, b, c] = lineOf(p, q), ar = Math.abs(p * q) / 2;
        return mk({
          en: `Find the area of the triangle formed by the graphs of x = ${M(p)}, y = ${M(q)} and ${E(a, b, c)}.`,
          bn: `x = ${M(p)}, y = ${M(q)} এবং ${E(a, b, c)}-এর লেখচিত্র দিয়ে তৈরি ত্রিভুজের ক্ষেত্রফল কত?`,
          ans: ar, unit: ' sq units', wrong: [ar * 2, Math.abs(p) + Math.abs(q), ar + Math.abs(p)],
          steps: [`${E(a, b, c)}-এর ছেদক: x-ছেদক ${M(p)}, y-ছেদক ${M(q)}`, `x = ${M(p)} রেখা ${pt(p, 0)} দিয়ে যায়, y = ${M(q)} রেখা ${pt(0, q)} দিয়ে যায়`, `ত্রিভুজের শীর্ষ: ${pt(p, 0)}, ${pt(0, q)}, ${pt(p, q)} — সমকোণী`, `ক্ষেত্রফল = ½ × ${Math.abs(p)} × ${Math.abs(q)} = ${f(ar)} বর্গ একক`],
          trick: 'x = p ও y = q রেখা দুটো যখন তির্যক রেখার ছেদকে পড়ে, ক্ষেত্রফল = ½|p||q|।',
        });
      }
      let X, Y, q1, q2, l1, l2;
      do {
        X = nz(1, 8); Y = ri(-8, 8); q1 = ri(-9, 9); q2 = ri(-9, 9);
      } while (q1 === q2 || q1 === Y || q2 === Y);
      const mkl = (q) => { const A = q - Y, B = X, C = X * q, g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1, s = A < 0 ? -1 : 1; return [(s * A) / g, (s * B) / g, (s * C) / g]; };
      l1 = mkl(q1); l2 = mkl(q2);
      const ar = (Math.abs(q1 - q2) * Math.abs(X)) / 2;
      return mk({
        en: `Find the area of the triangle formed by the lines ${E(...l1)}, ${E(...l2)} and the y-axis.`,
        bn: `${E(...l1)}, ${E(...l2)} রেখা ও y-অক্ষ দিয়ে তৈরি ত্রিভুজের ক্ষেত্রফল কত?`,
        ans: ar, unit: ' sq units', wrong: [ar * 2, (Math.abs(q1 - q2) * Math.abs(Y || 1)) / 2 === ar ? ar + 1 : (Math.abs(q1 - q2) * Math.abs(Y || 1)) / 2, ar + Math.abs(X)],
        steps: [`y-অক্ষে x = 0: প্রথম রেখা y = ${M(q1)}, দ্বিতীয় রেখা y = ${M(q2)}`, `ভূমি (y-অক্ষের উপর) = |${M(q1)} − (${M(q2)})| = ${Math.abs(q1 - q2)}`, `দুই রেখা সমাধান করে ছেদবিন্দু ${pt(X, Y)}; উচ্চতা = |x| = ${Math.abs(X)}`, `ক্ষেত্রফল = ½ × ${Math.abs(q1 - q2)} × ${Math.abs(X)} = ${f(ar)} বর্গ একক`],
        trick: 'y-অক্ষ থাকলে ভূমি y-ছেদকদের দূরত্ব, উচ্চতা ছেদবিন্দুর |x| — x-অক্ষের ঠিক উল্টো।',
      });
    },
  },
  {
    id: 'frnum', lvl: 1, bn: 'সংখ্যার ভগ্নাংশ নিয়ে সমীকরণ',
    gen() {
      const t = ri(1, 3);
      if (t === 1) {
        let p, q; do { q = ri(3, 9); p = ri(1, q - 1); } while (gcd(p, q) !== 1);
        const x = q * ri(3, 30), N = x - (p * x) / q;
        return mk({
          en: `A number exceeds its ${p}/${q} by ${N}. Find the number.`, bn: `একটি সংখ্যা তার ${p}/${q} অংশের চেয়ে ${N} বেশি। সংখ্যাটি কত?`,
          ans: x, wrong: [(N * q) / p, N + (p * N) / q, (N * q) / (q + p)],
          steps: ['ধরো সংখ্যা = x', `x − (${p}/${q})x = ${N}`, `(${q - p}/${q})x = ${N}`, `x = ${N} × ${q}/${q - p} = ${x}`],
          trick: `x(1 − ${p}/${q}) = ${N} → x = ${N} × ${q}/${q - p}।`,
        });
      }
      if (t === 2) {
        let p, q; do { q = ri(2, 9); p = ri(1, q + 3); } while (gcd(p, q) !== 1);
        const x = q * ri(2, 25), N = x + (p * x) / q;
        return mk({
          en: `The sum of a number and its ${p}/${q} is ${N}. Find the number.`, bn: `একটি সংখ্যা ও তার ${p}/${q} অংশের যোগফল ${N}। সংখ্যাটি কত?`,
          ans: x, wrong: [(N * q) / (q - p) > 0 && p !== q ? (N * q) / (q - p) : N - p, (p * x) / q, x + q],
          steps: ['ধরো সংখ্যা = x', `x + (${p}/${q})x = ${N}`, `(${q + p}/${q})x = ${N}`, `x = ${N} × ${q}/${q + p} = ${x}`],
          trick: 'অপশন বসাও: সংখ্যা + তার ভগ্নাংশ = দেওয়া যোগফল কিনা।',
        });
      }
      const opts = [[3, 4, 1, 6], [2, 3, 1, 4], [4, 5, 1, 2], [5, 6, 1, 3], [3, 5, 1, 4], [2, 5, 1, 6], [5, 8, 1, 4]];
      const [a, b, c, d] = pick(opts), [e, g] = pick([[5, 3], [3, 2], [2, 3], [7, 4], [4, 3], [3, 4]]);
      const L = lcm(lcm(b, d), g), x = L * ri(1, 6), N = (a * x) / b - (c * x) / d, ans = (e * x) / g;
      return mk({
        en: `${a}/${b} of a number is ${f(N)} more than ${c}/${d} of the number. What is ${e}/${g} of the number?`,
        bn: `একটি সংখ্যার ${a}/${b} অংশ তার ${c}/${d} অংশের চেয়ে ${f(N)} বেশি। সংখ্যাটির ${e}/${g} অংশ কত?`,
        ans, wrong: [x, (g * x) / e, ans + e],
        steps: ['ধরো সংখ্যা = x', `(${a}/${b})x − (${c}/${d})x = ${f(N)}`, `(${fr(a * d - b * c, b * d)})x = ${f(N)} → x = ${x}`, `${e}/${g} × ${x} = ${f(ans)}`],
        trick: 'শেষ ধাপ ভুলো না — প্রশ্ন x চায়নি, x-এর একটা অংশ চেয়েছে।',
      });
    },
  },
  {
    id: 'equal4', lvl: 2, bn: 'যোগ/বিয়োগ/গুণ/ভাগে সমান হয়ে যাওয়া সংখ্যা',
    gen() {
      if (Math.random() < 0.5) {
        let a, b, c, d, k; do { a = ri(1, 9); b = ri(1, 9); c = ri(1, 9); d = ri(1, 9); k = ri(10, 40); } while (new Set([a, b, c, d]).size < 3 || k - a <= 0 || k - b <= 0);
        const nums = [k - a, k - b, k + c, k + d], S = nums.reduce((s, z) => s + z, 0), idx = ri(0, 3), ord = ['first', 'second', 'third', 'fourth'], obn = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ'];
        return mk({
          en: `The sum of four numbers is ${S}. If ${a} and ${b} are added to the first two and ${c} and ${d} are subtracted from the third and fourth respectively, all four become equal. Find the ${ord[idx]} number.`,
          bn: `চারটি সংখ্যার যোগফল ${S}। প্রথম দুটিতে যথাক্রমে ${a} ও ${b} যোগ করলে এবং তৃতীয় ও চতুর্থ থেকে যথাক্রমে ${c} ও ${d} বিয়োগ করলে চারটিই সমান হয়। ${obn[idx]} সংখ্যাটি কত?`,
          ans: nums[idx], wrong: [k, nums[(idx + 1) % 4] === nums[idx] ? k + 1 : nums[(idx + 1) % 4], nums[idx] + 2],
          steps: [`ধরো সবগুলো সমান হয়ে k হয়: সংখ্যাগুলো k − ${a}, k − ${b}, k + ${c}, k + ${d}`, `যোগফল: 4k − ${a + b} + ${c + d} = ${S}`, `4k = ${4 * k} → k = ${k}`, `${obn[idx]} সংখ্যা = ${nums[idx]}`],
          trick: 'যোগ করা সংখ্যাগুলো বিয়োগ আর বিয়োগ করাগুলো যোগ করে 4 দিয়ে ভাগ করলেই k।',
        });
      }
      const p = ri(2, 5), k = p * ri(2, 12), x = k - p, y = k + p, z = k / p, w = k * p, S = x + y + z + w, ask = pick([0, 1, 2, 3]);
      const vals = [x, y, z, w], lab = ['A', 'B', 'C', 'D'];
      return mk({
        en: `Four numbers A, B, C, D have sum ${S}. If A + ${p} = B − ${p} = C × ${p} = D ÷ ${p}, find ${lab[ask]}.`,
        bn: `চারটি সংখ্যা A, B, C, D-এর যোগফল ${S}। A + ${p} = B − ${p} = C × ${p} = D ÷ ${p} হলে ${lab[ask]} কত?`,
        ans: vals[ask], wrong: [k, vals[(ask + 2) % 4], vals[ask] + p],
        steps: [`সাধারণ মান k ধরো: A = k − ${p}, B = k + ${p}, C = k/${p}, D = ${p}k`, `যোগফল: 2k + k/${p} + ${p}k = ${S}`, `k(${2 * p + 1 + p * p})/${p} = ${S} → k = ${k}`, `${lab[ask]} = ${vals[ask]}`],
        trick: 'সবকিছু একটা চলক k-তে লেখো — চার অজানা মানেই চার সমীকরণ লাগবে না।',
      });
    },
  },
);

const FIG_LINES = `<svg viewBox="0 0 400 170" role="img" aria-label="দুটো রেখার তিন রকম অবস্থান"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M15 150L115 30M15 40L115 140"/><path d="M150 140L240 40M175 150L265 50"/><path d="M290 150L385 40"/></g><path d="M290 150L385 40" stroke="var(--c)" stroke-width="5" opacity=".35"/><circle cx="65" cy="90" r="5" fill="var(--c)"/><g fill="currentColor" font-size="13"><text x="20" y="166">ছেদ করে: একটি</text><text x="150" y="166">সমান্তরাল: নেই</text><text x="290" y="166">মিলে যায়: অসীম</text></g></svg>`;

const FIG_AXES = `<svg viewBox="0 0 400 190" role="img" aria-label="রেখা দুই অক্ষকে ছেদ করে ত্রিভুজ তৈরি করে"><g stroke="currentColor" stroke-width="1.5"><path d="M30 160H370M60 180V15"/></g><path d="M60 40L300 160Z" fill="none"/><path d="M60 40L60 160L300 160Z" fill="var(--c)" opacity=".18"/><path d="M40 30L330 175" stroke="var(--c)" stroke-width="2.5"/><g fill="currentColor" font-size="13"><text x="290" y="180">(p, 0)</text><text x="66" y="36">(0, q)</text><text x="120" y="135">Area = ½|p||q|</text><text x="360" y="152">x</text><text x="66" y="20">y</text><text x="200" y="60">x/p + y/q = 1</text></g></svg>`;

const lessons = [
  {
    t: 'এক চলকের রৈখিক সমীকরণ', lvl: 1, drill: ['one', 'frac1', 'frnum'],
    points: [
      'রৈখিক (linear) মানে চলকের সর্বোচ্চ ঘাত 1: যেমন 3x + 5 = 2x − 7।',
      'পক্ষান্তর (transposition): এক দিক থেকে অন্য দিকে নিলে + হয় −, × হয় ÷।',
      'ধাপ: বন্ধনী খোলো → ভগ্নাংশ থাকলে LCM দিয়ে গুণ → x-পদ এক দিকে, সংখ্যা অন্য দিকে → সহগ দিয়ে ভাগ।',
      'যাচাই: উত্তর মূল সমীকরণে বসালে দুই দিক সমান হবে।',
    ],
    formula: ['ax + b = cx + d ⇒ x = (d − b)/(a − c)', 'x/a + x/b = c ⇒ x = abc/(a + b)'],
    exs: [
      { q: '5x − 7 = 2x + 8 সমাধান করো।', steps: ['5x − 2x = 8 + 7', '3x = 15', 'x = 5'] },
      { q: 'x/3 + x/4 = 14 হলে x কত?', steps: ['LCM 12 দিয়ে গুণ: 4x + 3x = 168', '7x = 168', 'x = 24', 'শর্টকাট: 3 × 4 × 14/(3 + 4) = 168/7 = 24'] },
    ],
  },
  {
    t: 'দুই চলকের সমীকরণ: সমাধানের তিন পদ্ধতি', lvl: 1, drill: ['two', 'sumdiff', 'chk'],
    points: [
      'প্রতিস্থাপন (substitution): একটা সমীকরণ থেকে y = … লিখে অন্যটায় বসাও।',
      'অপনয়ন (elimination): সহগ সমান করে যোগ/বিয়োগ — SSC-তে সবচেয়ে দ্রুত।',
      'আড়গুণন (cross-multiplication): a₁x + b₁y = c₁, a₂x + b₂y = c₂ হলে x = (c₁b₂ − c₂b₁)/(a₁b₂ − a₂b₁), y = (a₁c₂ − a₂c₁)/(a₁b₂ − a₂b₁)।',
      'অপশন বসানো: MCQ-তে প্রায়ই সবচেয়ে দ্রুত — দুটো সমীকরণই মিলতে হবে।',
      'x + y ও x − y জানা থাকলে: x = (যোগফল + অন্তর)/2।',
    ],
    formula: ['x = (c₁b₂ − c₂b₁)/(a₁b₂ − a₂b₁)', 'y = (a₁c₂ − a₂c₁)/(a₁b₂ − a₂b₁)', 'x = (S + D)/2, y = (S − D)/2'],
    exs: [
      { q: '2x + 3y = 13, 3x − y = 3 — দুই পদ্ধতিতে সমাধান।', steps: ['Elimination: দ্বিতীয়টিকে 3 দিয়ে গুণ → 9x − 3y = 9', 'যোগ: 11x = 22 → x = 2, y = 3x − 3 = 3', 'Substitution: y = 3x − 3 প্রথমটায় বসাও → 2x + 9x − 9 = 13 → x = 2', 'দুই পথেই x = 2, y = 3'] },
      { q: '4/x + 3/y = 2, 8/x − 9/y = −1 হলে x, y কত?', steps: ['1/x = u, 1/y = v: 4u + 3v = 2, 8u − 9v = −1', 'প্রথমটি × 3 করে যোগ: 20u = 5 → u = 1/4', 'v = (2 − 1)/3 = 1/3', 'x = 4, y = 3'] },
    ],
  },
  {
    t: 'সামঞ্জস্য (consistency): a₁/a₂, b₁/b₂, c₁/c₂', lvl: 2, drill: ['nature', 'cons', 'infk'],
    points: [
      'দুটো রৈখিক সমীকরণ মানে সমতলে দুটো রেখা — তারা ছেদ করে, সমান্তরাল থাকে, বা মিলে যায়।',
      'a₁/a₂ ≠ b₁/b₂ → একটিমাত্র সমাধান (unique)।',
      'a₁/a₂ = b₁/b₂ ≠ c₁/c₂ → কোনো সমাধান নেই (parallel, inconsistent)।',
      'a₁/a₂ = b₁/b₂ = c₁/c₂ → অসীম সমাধান (coincident)।',
      'k দুই জায়গায় থাকলে (যেমন kx + 3y = k − 3, 12x + ky = k) সব অনুপাত লিখে প্রতিটা শর্ত যাচাই করো।',
    ],
    fig: FIG_LINES,
    table: [['শর্ত', 'ফল'], ['a₁/a₂ ≠ b₁/b₂', 'একটি সমাধান'], ['a₁/a₂ = b₁/b₂ ≠ c₁/c₂', 'সমাধান নেই'], ['a₁/a₂ = b₁/b₂ = c₁/c₂', 'অসীম সমাধান']],
    formula: ['Unique: a₁/a₂ ≠ b₁/b₂', 'No solution: a₁/a₂ = b₁/b₂ ≠ c₁/c₂', 'Infinite: a₁/a₂ = b₁/b₂ = c₁/c₂'],
    exs: [
      { q: 'k-এর কোন মানে kx + 6y = 5 ও 2x + 3y = 7-এর কোনো সমাধান নেই?', steps: ['k/2 = 6/3 = 2 → k = 4', 'c₁/c₂ = 5/7 ≠ 2 ✓', 'k = 4'] },
      { q: 'kx + 3y = k − 3 ও 12x + ky = k অসীম সমাধান থাকলে k কত?', steps: ['k/12 = 3/k → k² = 36 → k = ±6', '3/k = (k − 3)/k → k − 3 = 3 → k = 6', 'দুটো শর্তই মেলে k = 6-এ'] },
    ],
  },
  {
    t: 'কথার অঙ্ক থেকে সমীকরণ', lvl: 2, drill: ['word', 'digit', 'equal4', 'frnum'],
    points: [
      'অজানা জিনিসগুলোকে x, y ধরো; প্রতিটা তথ্য থেকে একটা সমীকরণ লেখো।',
      'দাম: a টি জিনিস × দাম = মোট দাম। নোট/কয়েন: সংখ্যা ও মোট টাকা — দুটো সমীকরণ।',
      'দুই অঙ্কের সংখ্যা = 10x + y; অঙ্ক উল্টালে 10y + x; পার্থক্য = 9(x − y)।',
      'ভগ্নাংশ x/y — লব ও হরে যোগ/বিয়োগ করে আড়গুণ।',
      'Alligation-এর মতো শর্টকাট: সব নোট ছোট ধরে বাড়তি টাকা ÷ পার্থক্য = বড় নোটের সংখ্যা।',
    ],
    formula: ['Two-digit number = 10x + y', 'Reversed − Original = 9(y − x)'],
    exs: [
      { q: '3টি কলম ও 2টি বইয়ের দাম ₹170, 2টি কলম ও 3টি বইয়ের দাম ₹180। একটি কলমের দাম?', steps: ['3x + 2y = 170, 2x + 3y = 180', 'যোগ: 5(x + y) = 350 → x + y = 70', 'বিয়োগ: x − y = −10', 'x = 30 → কলম ₹30'] },
      { q: 'দুই অঙ্কের সংখ্যার অঙ্কের যোগফল 9; উল্টালে 27 বাড়ে। সংখ্যাটি?', steps: ['x + y = 9, 9(y − x) = 27 → y − x = 3', 'x = 3, y = 6', 'সংখ্যা = 36'] },
    ],
  },
  {
    t: 'রৈখিক সমীকরণের লেখচিত্র', lvl: 2, drill: ['intc', 'area', 'graph', 'seglen', 'area3'],
    points: [
      'ax + by = c-এর লেখচিত্র একটা সরলরেখা; আঁকতে দুটো বিন্দুই যথেষ্ট — সাধারণত দুই ছেদক।',
      'x-ছেদক: y = 0 বসাও; y-ছেদক: x = 0 বসাও।',
      'রেখা ও দুই অক্ষ দিয়ে তৈরি ত্রিভুজের ক্ষেত্রফল = ½ × |x-ছেদক| × |y-ছেদক|।',
      'y = k রেখা x-অক্ষের সমান্তরাল; x = h রেখা y-অক্ষের সমান্তরাল; y = 0 নিজেই x-অক্ষ।',
      'দুটো রেখা ও x-অক্ষের ত্রিভুজ: ভূমি = দুই x-ছেদকের দূরত্ব, উচ্চতা = ছেদবিন্দুর |y|।',
      'দুই ছেদকের চিহ্ন দেখে বলা যায় রেখা কোন পাদ এড়িয়ে যায় (দুটোই ধনাত্মক → III নয়)।',
    ],
    fig: FIG_AXES,
    formula: ['ax + by = c ⇒ x/(c/a) + y/(c/b) = 1', 'Area with axes = ½ × |c/a| × |c/b| = c²/(2|ab|)', 'Area (two lines, x-axis) = ½ × |x₁ − x₂| × |y_P|'],
    exs: [
      { q: '3x + 4y = 24 রেখা ও দুই অক্ষ দিয়ে ত্রিভুজের ক্ষেত্রফল?', steps: ['x-ছেদক = 24/3 = 8, y-ছেদক = 24/4 = 6', 'ক্ষেত্রফল = ½ × 8 × 6 = 24 বর্গ একক', 'সূত্রে: 24²/(2 × 12) = 576/24 = 24'] },
      { q: 'x + y = 6 ও x − y = 2 রেখা এবং x-অক্ষ দিয়ে ত্রিভুজের ক্ষেত্রফল?', steps: ['x-ছেদক: 6 ও 2 → ভূমি = 4', 'ছেদবিন্দু: x = 4, y = 2 → উচ্চতা 2', 'ক্ষেত্রফল = ½ × 4 × 2 = 4 বর্গ একক'] },
    ],
  },
  {
    t: 'তিন চলক ও বিশেষ ধরনের সমীকরণ', lvl: 2, drill: ['three', 'recip', 'kpt'],
    points: [
      'তিন চলকে তিনটে সমীকরণ লাগে। এক জোড়া থেকে একটা চলক বাদ দাও, আরেক জোড়া থেকেও সেই চলক বাদ দাও — দুই চলকে নেমে আসে।',
      'x + y, y + z, z + x দেওয়া থাকলে সব যোগ করে 2 দিয়ে ভাগ = x + y + z।',
      'সহগগুলো চক্রাকারে ঘুরলে (2, 3, −1), (−1, 2, 3), (3, −1, 2) সব যোগ করলেই x + y + z।',
      'হরে চলক (a/x + b/y = c) থাকলে 1/x = u, 1/y = v বসাও।',
    ],
    formula: ['x + y + z = [(x + y) + (y + z) + (z + x)]/2'],
    exs: [
      { q: 'x + y = 12, y + z = 15, z + x = 17 হলে z কত?', steps: ['যোগ: 2(x + y + z) = 44 → x + y + z = 22', 'z = 22 − (x + y) = 22 − 12 = 10'] },
      { q: '2x + 3y − z = 9, −x + 2y + 3z = 13, 3x − y + 2z = 14 হলে x + y + z?', steps: ['প্রতিটা চলকের সহগের যোগফল = 4', 'যোগ: 4(x + y + z) = 36', 'x + y + z = 9'] },
    ],
  },
  {
    t: 'রৈখিক অসমতা', lvl: 2, drill: ['ineq', 'ineq2'],
    points: [
      'অসমতার চিহ্ন: < (ছোট), ≤ (ছোট বা সমান), > (বড়), ≥ (বড় বা সমান)।',
      'দুই দিকে একই সংখ্যা যোগ/বিয়োগ, বা ধনাত্মক সংখ্যা দিয়ে গুণ/ভাগ করলে চিহ্ন বদলায় না।',
      'ঋণাত্মক সংখ্যা দিয়ে গুণ/ভাগ করলে চিহ্ন উল্টে যায়: −2x < 6 ⇒ x > −3।',
      'যুগ্ম অসমতা a ≤ px + q < b-তে তিন দিকেই একই কাজ করো।',
      'দুটো আলাদা অসমতা একসাথে → সংখ্যারেখায় সাধারণ অংশ নাও।',
      'প্রান্তবিন্দু: ≤ বা ≥ হলে ধরা হয় (বন্ধ বিন্দু), < বা > হলে বাদ (খোলা বিন্দু)।',
    ],
    formula: ['a < b ⇒ a + c < b + c', 'a < b, k > 0 ⇒ ka < kb', 'a < b, k < 0 ⇒ ka > kb'],
    exs: [
      { q: '3x − 5 < x + 9 সিদ্ধ করে এমন বৃহত্তম পূর্ণসংখ্যা?', steps: ['2x < 14', 'x < 7', 'বৃহত্তম পূর্ণসংখ্যা = 6 (7 বাদ, কারণ < চিহ্ন)'] },
      { q: '2 − 3x ≥ 11 সমাধান করো।', steps: ['−3x ≥ 9', '−3 দিয়ে ভাগ, চিহ্ন উল্টে: x ≤ −3'] },
      { q: '−3 ≤ (2x + 1)/3 < 4 কতগুলো পূর্ণসংখ্যা সিদ্ধ করে?', steps: ['3 দিয়ে গুণ: −9 ≤ 2x + 1 < 12', '−10 ≤ 2x < 11 → −5 ≤ x < 5.5', 'পূর্ণসংখ্যা −5 থেকে 5 → 11টি'] },
    ],
  },
  {
    t: 'পূর্ণসংখ্যা সমাধান ও কঠিন PYQ ধরন', lvl: 3, drill: ['intsol', 'area2', 'digit', 'infk'],
    points: [
      'ax + by = c-এর ধনাত্মক পূর্ণসংখ্যা সমাধান: y = (c − ax)/b পূর্ণসংখ্যা হয় এমন x খোঁজো।',
      'একটা সমাধান (x₀, y₀) পেলে বাকিগুলো (x₀ + bt, y₀ − at) — যতক্ষণ দুটোই ধনাত্মক।',
      'gcd(a, b) যদি c-কে ভাগ না করে তবে কোনো পূর্ণসংখ্যা সমাধান নেই।',
      '"অ-ঋণাত্মক" বললে 0-ও গোনা হয়; "ধনাত্মক" বললে 0 বাদ।',
      'ছেদবিন্দুর একটা স্থানাঙ্ক অজানা দিলে আগে জানা রেখা থেকে সেটা বের করো, তারপর অন্য রেখায় বসাও।',
    ],
    formula: ['ax + by = c, gcd(a, b) ∤ c ⇒ no integer solution', 'General: (x₀ + bt, y₀ − at)'],
    exs: [
      { q: '3x + 5y = 47-এর কতগুলো ধনাত্মক পূর্ণসংখ্যা সমাধান?', steps: ['x = 4 → y = 7 (12 + 35 = 47)', 'পরের: (9, 4), (14, 1)', 'আগের: x = −1 — ধনাত্মক নয়', 'মোট 3টি: (4, 7), (9, 4), (14, 1)'] },
      { q: '4x − 2y = 10 ও 4x + ky = 2 রেখা (a, 4) বিন্দুতে ছেদ করে। k কত?', steps: ['প্রথম রেখায় y = 4: 4a − 8 = 10 → a = 9/2', 'দ্বিতীয়তে: 18 + 4k = 2', '4k = −16 → k = −4'] },
    ],
  },
];

const calcs = [
  {
    id: 'solve', name: 'দুই চলক: সমাধান ও সামঞ্জস্য', fields: [{ k: 'a', l: 'a₁ (x-এর সহগ)', d: 2 }, { k: 'b', l: 'b₁ (y-এর সহগ)', d: 3 }, { k: 'c', l: 'c₁ (ডানদিক)', d: 13 }, { k: 'd', l: 'a₂', d: 3 }, { k: 'e', l: 'b₂', d: -1 }, { k: 'g', l: 'c₂', d: 3 }],
    run: ({ a, b, c, d, e, g }) => {
      const D = a * e - b * d, steps = [`${f(a)}x + ${f(b)}y = ${f(c)}, ${f(d)}x + ${f(e)}y = ${f(g)}`, `D = a₁b₂ − a₂b₁ = ${f(a * e)} − ${f(b * d)} = ${f(D)}`];
      if (D === 0) {
        const inf = a * g === c * d && b * g === c * e;
        return { ans: inf ? 'অসীম সংখ্যক সমাধান (রেখা মিলে যায়)' : 'কোনো সমাধান নেই (সমান্তরাল রেখা)', steps: [...steps, 'a₁/a₂ = b₁/b₂', inf ? 'c₁/c₂-ও সমান → coincident' : 'c₁/c₂ আলাদা → parallel'] };
      }
      const x = (c * e - b * g) / D, y = (a * g - c * d) / D;
      return { ans: `x = ${f(x)}, y = ${f(y)}`, steps: [...steps, `x = (c₁b₂ − c₂b₁)/D = ${f(c * e - b * g)}/${f(D)} = ${f(x)}`, `y = (a₁c₂ − a₂c₁)/D = ${f(a * g - c * d)}/${f(D)} = ${f(y)}`] };
    },
  },
  {
    id: 'axes', name: 'ax + by = c: ছেদক ও অক্ষের সাথে ক্ষেত্রফল', fields: [{ k: 'a', l: 'a', d: 3 }, { k: 'b', l: 'b', d: 4 }, { k: 'c', l: 'c', d: 24 }],
    run: ({ a, b, c }) => {
      if (!a || !b || !c) return null;
      const p = c / a, q = c / b, ar = Math.abs(p * q) / 2;
      return { ans: `x-ছেদক = ${f(p)}, y-ছেদক = ${f(q)}, ক্ষেত্রফল = ${f(ar)} বর্গ একক`, steps: [`y = 0: x = c/a = ${f(c)}/${f(a)} = ${f(p)}`, `x = 0: y = c/b = ${f(c)}/${f(b)} = ${f(q)}`, `ক্ষেত্রফল = ½ × ${f(Math.abs(p))} × ${f(Math.abs(q))} = ${f(ar)}`] };
    },
  },
  {
    id: 'ineq', name: 'অসমতা ax + b (চিহ্ন) cx + d', fields: [{ k: 'a', l: 'a', d: 3 }, { k: 'b', l: 'b', d: -5 }, { k: 'o', l: 'চিহ্ন (<, <=, >, >=)', d: '<', text: true }, { k: 'c', l: 'c', d: 1 }, { k: 'd', l: 'd', d: 9 }],
    run: ({ a, b, o, c, d }) => {
      const map = { '<': '<', '<=': '≤', '≤': '≤', '>': '>', '>=': '≥', '≥': '≥' }, op = map[String(o).trim()];
      if (!op || a === c) return null;
      const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, g = a - c, n = d - b, opf = g < 0 ? flip[op] : op;
      return { ans: `x ${opf} ${f(n / g)}`, steps: [`x-পদ বাঁদিকে: ${f(g)}x ${op} ${f(n)}`, g < 0 ? `ঋণাত্মক ${f(g)} দিয়ে ভাগ — চিহ্ন উল্টে যায়` : `${f(g)} দিয়ে ভাগ`, `x ${opf} ${f(n / g)}`] };
    },
  },
  {
    id: 'intsol', name: 'ax + by = c-এর ধনাত্মক পূর্ণসংখ্যা সমাধান', fields: [{ k: 'a', l: 'a', d: 3 }, { k: 'b', l: 'b', d: 5 }, { k: 'c', l: 'c', d: 47 }],
    run: ({ a, b, c }) => {
      if (!(a > 0 && b > 0 && c > 0) || !Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c) || c / a > 100000) return null;
      const sols = [];
      for (let x = 1; a * x < c; x++) if ((c - a * x) % b === 0) sols.push(`(${x}, ${(c - a * x) / b})`);
      return { ans: `${sols.length}টি সমাধান`, steps: [`y = (${c} − ${a}x)/${b} ধনাত্মক পূর্ণসংখ্যা হতে হবে`, sols.length ? `সমাধান: ${sols.slice(0, 12).join(', ')}${sols.length > 12 ? ' …' : ''}` : 'কোনো ধনাত্মক পূর্ণসংখ্যা সমাধান নেই', `মোট ${sols.length}টি`] };
    },
  },
];

const notes = {
  concept: [
    'রৈখিক সমীকরণ = দাঁড়িপাল্লা: দুই দিকে একই কাজ (যোগ, বিয়োগ, গুণ, ভাগ) করলে সমতা থাকে।',
    'পক্ষান্তর: এক দিক থেকে অন্য দিকে নিলে + হয় −, × হয় ÷।',
    'দুই চলকের প্রতিটা সমীকরণ সমতলে একটা সরলরেখা; সমাধান মানে রেখা দুটোর ছেদবিন্দু।',
    'দুটো রেখা: ছেদ করে (একটি সমাধান), সমান্তরাল (সমাধান নেই), মিলে যায় (অসীম) — a₁/a₂, b₁/b₂, c₁/c₂ অনুপাত দিয়ে বোঝা যায়।',
    'n টা অজানা থাকলে সাধারণত n টা স্বাধীন সমীকরণ লাগে; কিন্তু x + y বা x + y + z চাইলে প্রায়ই সব যোগ/বিয়োগ করলেই হয়।',
    'কথার অঙ্ক: অজানাকে x, y ধরো → প্রতিটা বাক্য থেকে একটা সমীকরণ → সমাধান → প্রশ্ন ঠিক কী চেয়েছে আবার পড়ো।',
    'ax + by = c রেখার ছেদক: x-ছেদক c/a, y-ছেদক c/b; ছেদক দুটো দিয়েই ক্ষেত্রফল, দৈর্ঘ্য, পাদ — সব প্রশ্ন।',
    'অসমতা সমীকরণের মতোই, শুধু ঋণাত্মক সংখ্যা দিয়ে গুণ/ভাগ করলে চিহ্ন উল্টে যায়।',
    'MCQ-তে অপশন বসিয়ে যাচাই প্রায় সবসময় সবচেয়ে নিরাপদ শর্টকাট — দুটো সমীকরণই মিলতে হবে।',
  ],
  patterns: [
    { name: 'এক চলক: পক্ষান্তর', identify: 'দেখলেই বুঝবে: একটাই x, দুই দিকে x-পদ ও সংখ্যা।', method: ['বন্ধনী খোলো', 'x-পদ বাঁদিকে, সংখ্যা ডানদিকে', 'x-এর সহগ দিয়ে ভাগ'], shortcut: 'ax + b = cx + d ⇒ x = (d − b)/(a − c)', trap: 'বন্ধনী খোলার সময় সব পদে গুণ না করা।', ex: { q: '7x − 5 = 3x + 19 হলে x কত?', steps: ['7x − 3x = 19 + 5', '4x = 24', 'x = 6'] }, types: ['one'] },
    { name: 'ভগ্নাংশযুক্ত সমীকরণ', identify: 'দেখলেই বুঝবে: x/4 + x/6 বা (x + 3)/5 ধরনের পদ।', method: ['হরগুলোর LCM দিয়ে দুই দিক গুণ', 'সাধারণ রৈখিক সমীকরণ সমাধান'], shortcut: 'x/a + x/b = c ⇒ x = abc/(a + b)', ex: { q: 'x/4 + x/6 = 15 হলে x কত?', steps: ['LCM 12 দিয়ে গুণ: 3x + 2x = 180', '5x = 180', 'x = 36'] }, types: ['frac1'] },
    { name: 'সংখ্যার ভগ্নাংশ (exceeds its p/q by N)', identify: 'দেখলেই বুঝবে: "a number exceeds its 3/7 by", "3/4 of a number is 7 more than 1/6 of it"।', method: ['সংখ্যা = x', 'বাক্য থেকে সমীকরণ: x − (p/q)x = N', 'x বের করে প্রশ্ন যে অংশ চায় সেটা গোনো'], trap: 'শেষে প্রশ্ন x-এর একটা অংশ (যেমন 5/3) চাইলে সেটা বের না করা।', ex: { q: 'একটি সংখ্যা তার 3/7 অংশের চেয়ে 24 বেশি। সংখ্যাটি কত?', steps: ['x − 3x/7 = 24', '4x/7 = 24', 'x = 42'] }, types: ['frnum'] },
    { name: 'দুই চলক: elimination', identify: 'দেখলেই বুঝবে: দুটো সমীকরণ, x, y, x + y বা xy চাওয়া।', method: ['এক চলকের সহগ সমান করো', 'যোগ/বিয়োগ করে বাদ দাও', 'অন্য চলক বসিয়ে বের করো', 'প্রশ্নের রাশি গোনো'], ex: { q: '3x + 2y = 18, x − y = 1 হলে xy কত?', steps: ['দ্বিতীয় × 2: 2x − 2y = 2', 'যোগ: 5x = 20 → x = 4, y = 3', 'xy = 12'] }, types: ['two'] },
    { name: 'উল্টো সহগ: ax + by = c, bx + ay = d', identify: 'দেখলেই বুঝবে: দুই সমীকরণে x ও y-এর সহগ অদল-বদল (37x + 43y, 43x + 37y)।', method: ['দুটো যোগ: (a + b)(x + y) = c + d', 'দুটো বিয়োগ: (a − b)(x − y) = c − d', 'x + y ও x − y থেকে x, y'], ex: { q: '37x + 43y = 123, 43x + 37y = 117 হলে x, y কত?', steps: ['যোগ: 80(x + y) = 240 → x + y = 3', 'বিয়োগ: −6x + 6y = 6 → y − x = 1', 'x = 1, y = 2'] }, types: ['two'] },
    { name: 'যোগফল ও অন্তর', identify: 'দেখলেই বুঝবে: দুটো সংখ্যার যোগফল ও পার্থক্য দেওয়া।', method: ['বড় = (S + D)/2', 'ছোট = (S − D)/2'], shortcut: 'x² − y² = S × D, xy = (S² − D²)/4', ex: { q: 'x + y = 50, x − y = 14 হলে x² − y² কত?', steps: ['x² − y² = (x + y)(x − y)', '= 50 × 14', '= 700'] }, types: ['sumdiff'] },
    { name: 'কোন বিন্দু রেখার উপর', identify: 'দেখলেই বুঝবে: "which point lies on the line" বা "solution of the equation"।', method: ['প্রতিটা অপশনে x, y বসাও', 'বাঁদিক = ডানদিক হলে সেটাই'], trap: '(x, y) ক্রম উল্টে বসানো।', ex: { q: '2x − 3y = 7 রেখার উপর কোনটি: (2, −1), (−1, 2)?', steps: ['(2, −1): 4 + 3 = 7 ✓', '(−1, 2): −2 − 6 = −8 ✗', 'উত্তর (2, −1)'] }, types: ['chk'] },
    { name: 'অক্ষকে ছেদ করার বিন্দু', identify: 'দেখলেই বুঝবে: "cuts the x-axis / y-axis at"।', method: ['x-অক্ষে y = 0, y-অক্ষে x = 0 বসাও', 'বিন্দু (a, 0) বা (0, b) লেখো'], ex: { q: '4x − 5y = 20 রেখা x-অক্ষ ও y-অক্ষকে কোথায় ছেদ করে?', steps: ['y = 0: x = 5 → (5, 0)', 'x = 0: y = −4 → (0, −4)', 'উত্তর: (5, 0) ও (0, −4)'] }, types: ['intc'] },
    { name: 'সমাধানের প্রকৃতি', identify: 'দেখলেই বুঝবে: "the pair has unique / no / infinitely many solutions", "consistent/inconsistent", "parallel/coincident"।', method: ['a₁/a₂, b₁/b₂, c₁/c₂ লেখো', 'প্রথম দুটো আলাদা → একটি', 'প্রথম দুটো সমান, তৃতীয় আলাদা → নেই', 'তিনটেই সমান → অসীম'], ex: { q: '2x + 3y = 5 ও 4x + 6y = 12-এর সমাধান কয়টি?', steps: ['2/4 = 1/2, 3/6 = 1/2, 5/12', 'প্রথম দুটো সমান, তৃতীয় আলাদা', 'কোনো সমাধান নেই (সমান্তরাল)'] }, types: ['nature'] },
    { name: 'k-এর মান: সমাধান নেই / অসীম', identify: 'দেখলেই বুঝবে: একটা সমীকরণে k, শর্ত no solution বা infinite।', method: ['a₁/a₂ = b₁/b₂ থেকে k', 'c₁/c₂ দিয়ে যাচাই: আলাদা হলে "নেই", সমান হলে "অসীম"'], trap: 'c-এর অনুপাত যাচাই না করা — একই k-তে প্রশ্নের শর্ত না-ও মিলতে পারে।', ex: { q: 'kx + 4y = 6 ও 3x + 2y = 5-এর সমাধান নেই। k কত?', steps: ['k/3 = 4/2 = 2 → k = 6', 'c₁/c₂ = 6/5 ≠ 2 ✓', 'k = 6'] }, types: ['cons'] },
    { name: 'k দুই জায়গায়', identify: 'দেখলেই বুঝবে: kx + 2y = k − 2, 8x + ky = k ধরনের — k একাধিক সহগে।', method: ['তিনটে অনুপাতই লেখো', 'প্রথম জোড়া থেকে k² = … → ±k', 'তৃতীয় অনুপাত দিয়ে চিহ্ন বাছো'], ex: { q: 'kx + 2y = k − 2 ও 8x + ky = k-এর অসীম সমাধান হলে k কত?', steps: ['k/8 = 2/k → k² = 16 → k = ±4', '2/k = (k − 2)/k → k = 4', 'k = 4'] }, types: ['infk'] },
    { name: 'ছেদবিন্দু (a, b) থেকে k', identify: 'দেখলেই বুঝবে: "the graphs intersect at (a, 4)" — একটা স্থানাঙ্ক অজানা, একটা সমীকরণে k।', method: ['k ছাড়া রেখায় জানা স্থানাঙ্ক বসিয়ে অজানাটা বের করো', 'বিন্দুটা k-ওয়ালা রেখায় বসাও', 'k সমাধান করো'], ex: { q: '3x − y = 5 ও 2x + ky = 12 রেখা (a, 4) বিন্দুতে ছেদ করে। k কত?', steps: ['3a − 4 = 5 → a = 3', '6 + 4k = 12', 'k = 3/2'] }, types: ['kpt'] },
    { name: 'দামের কথার অঙ্ক', identify: 'দেখলেই বুঝবে: "a pens and b books cost ₹…" দুটো তথ্য।', method: ['দুই জিনিসের দাম x, y', 'দুটো সমীকরণ লেখো', 'সহগ উল্টো হলে যোগ/বিয়োগ শর্টকাট'], ex: { q: '4টি কলম ও 3টি বই ₹230, 3টি কলম ও 4টি বই ₹260। একটি বইয়ের দাম?', steps: ['যোগ: 7(x + y) = 490 → x + y = 70', 'বিয়োগ: x − y = −30', 'y = 50 → বই ₹50'] }, types: ['word'] },
    { name: 'নোট / কয়েন গোনা', identify: 'দেখলেই বুঝবে: মোট নোটের সংখ্যা ও মোট টাকা দেওয়া।', method: ['x + y = মোট সংখ্যা, ax + by = মোট টাকা', 'শর্টকাট: সব ছোট নোট ধরো, বাড়তি টাকা ÷ পার্থক্য'], ex: { q: '₹10 ও ₹50-এর মোট 40টি নোটে ₹1200। ₹50-এর নোট কয়টি?', steps: ['সব ₹10 ধরলে ₹400', 'বাড়তি = 800, প্রতি নোটে পার্থক্য 40', '₹50-এর নোট = 800/40 = 20'] }, types: ['word'] },
    { name: 'ভগ্নাংশের লব-হর', identify: 'দেখলেই বুঝবে: "if 1 is added to numerator and denominator, fraction becomes"।', method: ['ভগ্নাংশ x/y', 'প্রতিটা শর্তে আড়গুণ করে রৈখিক সমীকরণ', 'সমাধান বা অপশন বসাও'], ex: { q: 'লব-হরে 1 যোগ করলে 1/2, 2 বিয়োগ করলে 1/3 হয়। ভগ্নাংশটি?', steps: ['2(x + 1) = y + 1 → y = 2x + 1', '3(x − 2) = y − 2 → y = 3x − 4', 'x = 5, y = 11 → 5/11'] }, types: ['word'] },
    { name: 'দুই অঙ্কের সংখ্যা ও উল্টানো', identify: 'দেখলেই বুঝবে: অঙ্কের যোগফল, আর "digits reversed" হলে কত বাড়ে/কমে।', method: ['সংখ্যা = 10x + y', 'উল্টানো − আসল = 9(y − x)', 'x + y ও y − x থেকে অঙ্ক'], ex: { q: 'অঙ্কের যোগফল 11, অঙ্ক উল্টালে 27 বাড়ে। সংখ্যাটি?', steps: ['9(y − x) = 27 → y − x = 3', 'x + y = 11 → x = 4, y = 7', 'সংখ্যা = 47'] }, types: ['digit'] },
    { name: 'চারটি সংখ্যা সমান হয়ে যাওয়া', identify: 'দেখলেই বুঝবে: যোগফল দেওয়া, কোনোটায় যোগ/বিয়োগ বা গুণ/ভাগ করলে সব সমান।', method: ['সাধারণ মান k ধরো', 'প্রতিটা সংখ্যা k-তে লেখো', 'যোগফল = দেওয়া মান থেকে k'], ex: { q: 'চারটি সংখ্যার যোগফল 60; প্রথম দুটিতে 3 ও 1 যোগ, তৃতীয় ও চতুর্থ থেকে 2 ও 6 বিয়োগ করলে সব সমান। সংখ্যাগুলো?', steps: ['সংখ্যা: k − 3, k − 1, k + 2, k + 6', '4k + 4 = 60 → k = 14', 'সংখ্যা: 11, 13, 16, 20'] }, types: ['equal4'] },
    { name: 'রেখা ও দুই অক্ষের ত্রিভুজ', identify: 'দেখলেই বুঝবে: "triangle formed by the line and the coordinate axes"।', method: ['x-ছেদক = c/a, y-ছেদক = c/b', 'ক্ষেত্রফল = ½|c/a||c/b|'], shortcut: 'Area = c²/(2|ab|)', ex: { q: '5x + 2y = 20 ও দুই অক্ষের ত্রিভুজের ক্ষেত্রফল?', steps: ['ছেদক 4 ও 10', '½ × 4 × 10', '= 20 বর্গ একক'] }, types: ['area'] },
    { name: 'দুই রেখা ও x-অক্ষের ত্রিভুজ', identify: 'দেখলেই বুঝবে: দুটো রেখা "and the x-axis"।', method: ['প্রতিটা রেখার x-ছেদক → ভূমি = দূরত্ব', 'দুই রেখার ছেদবিন্দু → উচ্চতা = |y|', '½ × ভূমি × উচ্চতা'], ex: { q: 'x + y = 4, x − y = −2 ও x-অক্ষের ত্রিভুজের ক্ষেত্রফল?', steps: ['x-ছেদক 4 ও −2 → ভূমি 6', 'ছেদবিন্দু (1, 3) → উচ্চতা 3', 'ক্ষেত্রফল = ½ × 6 × 3 = 9'] }, types: ['area2'] },
    { name: 'দুই রেখা ও y-অক্ষ / x = 0', identify: 'দেখলেই বুঝবে: "x = 0" বা "and the y-axis"।', method: ['প্রতিটা রেখার y-ছেদক → ভূমি', 'ছেদবিন্দুর |x| → উচ্চতা'], trap: 'x-অক্ষের নিয়ম (y দিয়ে উচ্চতা) এখানে লাগানো।', ex: { q: 'x = 0, x + 2y = 8 ও x + y = 6 দিয়ে ত্রিভুজের ক্ষেত্রফল?', steps: ['y-ছেদক 4 ও 6 → ভূমি 2', 'ছেদবিন্দু: y = 2, x = 4 → উচ্চতা 4', 'ক্ষেত্রফল = ½ × 2 × 4 = 4'] }, types: ['area3'] },
    { name: 'x = p, y = q ও তির্যক রেখা', identify: 'দেখলেই বুঝবে: অক্ষের সমান্তরাল দুটো রেখা (x = 6, y = 4) আর একটা তির্যক রেখা।', method: ['তিনটে ছেদবিন্দু বের করো', 'সমকোণী ত্রিভুজ: ½ × ভূমি × লম্ব'], ex: { q: 'x = 6, y = 4 ও 2x + 3y = 12-এর ত্রিভুজের ক্ষেত্রফল?', steps: ['2x + 3y = 12-এর ছেদক (6, 0) ও (0, 4)', 'শীর্ষ: (6, 0), (0, 4), (6, 4)', 'ক্ষেত্রফল = ½ × 6 × 4 = 12'] }, types: ['area3'] },
    { name: 'অক্ষদ্বয়ের মধ্যে রেখাংশের দৈর্ঘ্য', identify: 'দেখলেই বুঝবে: "length of the portion intercepted between the axes"।', method: ['ছেদক p ও q', 'দৈর্ঘ্য = √(p² + q²)'], ex: { q: '5x + 12y = 60 রেখার অক্ষদ্বয়ের মধ্যবর্তী অংশের দৈর্ঘ্য?', steps: ['ছেদক 12 ও 5', '√(144 + 25) = √169', '= 13 একক'] }, types: ['seglen'] },
    { name: 'রেখা কোন পাদ দিয়ে যায় না', identify: 'দেখলেই বুঝবে: "does not pass through which quadrant"।', method: ['দুই ছেদকের চিহ্ন দেখো', 'দুটোই ধনাত্মক → III বাদ; দুটোই ঋণাত্মক → I বাদ', 'x ধনাত্মক, y ঋণাত্মক → II বাদ; উল্টো হলে IV বাদ'], ex: { q: '3x − 2y = 6 কোন পাদ দিয়ে যায় না?', steps: ['ছেদক (2, 0) ও (0, −3)', 'x-ছেদক +, y-ছেদক −', 'Quadrant II দিয়ে যায় না'] }, types: ['graph'] },
    { name: 'তিন চলক: জোড়ায় যোগফল', identify: 'দেখলেই বুঝবে: x + y, y + z, z + x দেওয়া।', method: ['সব যোগ করে 2 দিয়ে ভাগ', 'প্রতিটা জোড়া বিয়োগ করে একটা চলক'], ex: { q: 'x + y = 10, y + z = 14, z + x = 12 হলে y কত?', steps: ['2(x + y + z) = 36 → 18', 'y = 18 − (z + x) = 18 − 12', 'y = 6'] }, types: ['three'] },
    { name: 'চক্রাকার সহগ', identify: 'দেখলেই বুঝবে: তিন সমীকরণে সহগগুলো ঘুরে ঘুরে বসেছে, x + y + z চাওয়া।', method: ['তিনটে যোগ করো', 'সহগের যোগফল দিয়ে ভাগ'], ex: { q: '3x + 2y + z = 20, x + 3y + 2z = 22, 2x + y + 3z = 24 হলে x + y + z?', steps: ['যোগ: 6x + 6y + 6z = 66', 'x + y + z = 11', 'উত্তর 11'] }, types: ['three'] },
    { name: 'হরে চলক (a/x + b/y = c)', identify: 'দেখলেই বুঝবে: 4/x + 3/y ধরনের পদ।', method: ['1/x = u, 1/y = v', 'রৈখিক সমাধান', 'x = 1/u, y = 1/v'], ex: { q: '4/x + 3/y = 3, 2/x − 6/y = −1 হলে x, y?', steps: ['4u + 3v = 3, 2u − 6v = −1', 'প্রথম × 2 + দ্বিতীয়: 10u = 5 → u = 1/2, v = 1/3', 'x = 2, y = 3'] }, types: ['recip'] },
    { name: 'অসমতা: বৃহত্তম/ক্ষুদ্রতম পূর্ণসংখ্যা', identify: 'দেখলেই বুঝবে: একটা অসমতা, "greatest/smallest integer"।', method: ['x-পদ এক দিকে', 'ঋণাত্মক দিয়ে ভাগ করলে চিহ্ন উল্টাও', 'প্রান্তবিন্দু < হলে বাদ'], ex: { q: '5x − 3 > 2x + 9 সিদ্ধ করে এমন ক্ষুদ্রতম পূর্ণসংখ্যা?', steps: ['3x > 12', 'x > 4', 'ক্ষুদ্রতম পূর্ণসংখ্যা = 5'] }, types: ['ineq'] },
    { name: 'যুগ্ম অসমতা: পূর্ণসংখ্যা গোনা', identify: 'দেখলেই বুঝবে: a ≤ (px + q)/r < b, "how many integers"।', method: ['তিন দিকেই একই কাজ', 'x-এর পরিসর লেখো', 'প্রান্ত মেনে পূর্ণসংখ্যা গোনো'], ex: { q: '−2 < (3x − 1)/2 ≤ 7 কতগুলো পূর্ণসংখ্যা সিদ্ধ করে?', steps: ['−4 < 3x − 1 ≤ 14 → −1 < x ≤ 5', 'পূর্ণসংখ্যা 0, 1, 2, 3, 4, 5', 'মোট 6টি'] }, types: ['ineq2'] },
    { name: 'দুটো আলাদা অসমতা একসাথে', identify: 'দেখলেই বুঝবে: "and" দিয়ে দুটো অসমতা বা a < … ≥ … ধাঁচ।', method: ['প্রতিটা আলাদা সমাধান', 'সংখ্যারেখায় সাধারণ অংশ', 'অপশন থেকে যেটা অংশে পড়ে'], ex: { q: '3(x − 2) < x + 4 এবং 2x + 1 ≥ x − 2 — কতগুলো পূর্ণসংখ্যা?', steps: ['প্রথম: 2x < 10 → x < 5', 'দ্বিতীয়: x ≥ −3', '−3 ≤ x < 5 → 8টি পূর্ণসংখ্যা'] }, types: ['ineq'] },
    { name: 'ধনাত্মক পূর্ণসংখ্যা সমাধান', identify: 'দেখলেই বুঝবে: "positive integral solutions of ax + by = c"।', method: ['ছোট সহগের চলকটা নিয়ে বিভাজ্যতা দেখো', 'প্রথম সমাধান খোঁজো', 'x বাড়ে b করে, y কমে a করে — গোনো'], trap: '"non-negative" হলে 0-ও গোনা।', ex: { q: '4x + 7y = 60-এর ধনাত্মক পূর্ণসংখ্যা সমাধান কয়টি?', steps: ['y = 4 → x = 8; y = 8 → x = 1', 'y = 12 হলে x ঋণাত্মক', 'মোট 2টি'] }, types: ['intsol'] },
    { name: 'gcd নিয়ম: কোনো পূর্ণসংখ্যা সমাধান নেই', identify: 'দেখলেই বুঝবে: সহগগুলোর সাধারণ গুণনীয়ক ডানদিককে ভাগ করে না।', method: ['gcd(a, b) বের করো', 'c বিভাজ্য না হলে সমাধান 0'], ex: { q: '6x + 9y = 20-এর পূর্ণসংখ্যা সমাধান কয়টি?', steps: ['gcd(6, 9) = 3', '3, 20-কে ভাগ করে না', 'সমাধান নেই (0টি)'] }, types: ['intsol'] },
  ],
  mistakes: [
    'পক্ষান্তরে চিহ্ন না বদলানো (+5 অন্য দিকে গিয়েও +5)।',
    'অসমতায় ঋণাত্মক সংখ্যা দিয়ে ভাগ করে চিহ্ন না উল্টানো।',
    'বিন্দু (x, y)-এর ক্রম উল্টে বসানো।',
    'k বের করার পর c₁/c₂ যাচাই না করা — "নেই" আর "অসীম" গুলিয়ে ফেলা।',
    'k² = 16 থেকে শুধু k = 4 ধরা, অথবা দুটোই রাখা — তৃতীয় অনুপাত দিয়ে চিহ্ন বাছতে হয়।',
    'ক্ষেত্রফলে ঋণাত্মক ছেদকের পরম মান না নেওয়া।',
    'y-অক্ষের ত্রিভুজে উচ্চতা হিসেবে y নেওয়া (নিতে হবে |x|)।',
    '"positive" আর "non-negative" পূর্ণসংখ্যা গুলিয়ে ফেলা; < আর ≤ প্রান্ত ভুল গোনা।',
    'প্রশ্ন x-এর অংশ (5/3 of the number) চাইলে শুধু x লিখে দেওয়া।',
  ],
  revise: [
    'ax + b = cx + d ⇒ x = (d − b)/(a − c)',
    'x/a + x/b = c ⇒ x = abc/(a + b)',
    'x = (S + D)/2, y = (S − D)/2; x² − y² = S × D',
    'Unique: a₁/a₂ ≠ b₁/b₂',
    'No solution: a₁/a₂ = b₁/b₂ ≠ c₁/c₂',
    'Infinite: a₁/a₂ = b₁/b₂ = c₁/c₂',
    'x-intercept = c/a, y-intercept = c/b',
    'Area with axes = c²/(2|ab|)',
    'Intercepted length = √(p² + q²)',
    'Two lines + x-axis: Area = ½ × |x₁ − x₂| × |y_P|',
    'Two lines + y-axis: Area = ½ × |y₁ − y₂| × |x_P|',
    'x + y + z = [(x + y) + (y + z) + (z + x)]/2',
    'Two-digit: 10x + y; Reversed − Original = 9(y − x)',
    'k < 0 ⇒ a < b becomes ka > kb',
    'Integer solutions of ax + by = c: (x₀ + bt, y₀ − at); none if gcd(a, b) ∤ c',
  ],
};

export default { id: 'lineq', icon: '⇌', en: 'Linear Equations & Inequalities', bn: 'রৈখিক সমীকরণ ও অসমতা', color: '#0e7490', types, lessons, calcs, notes };
