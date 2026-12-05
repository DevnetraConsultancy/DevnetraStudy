import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';

const M = '−';
const fr = (n, d) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(Math.abs(n), d) || 1; n /= g; d /= g;
  return (n < 0 ? M : '') + (d === 1 ? `${Math.abs(n)}` : `${Math.abs(n)}/${d}`);
};
const sn = (n) => (n < 0 ? `${M}${-n}` : `${n}`);
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const lg = (b) => (b === 10 ? 'log ' : `log${String(b).split('').map((c) => SUB[+c]).join('')} `);
const mkF = (o, fill) => {
  const w = [...o.wrong];
  for (let g = 0; g < 60; g++) w.push(fill());
  return mkS({ ...o, wrong: w });
};
const num = (c, v) => (v >= 0 ? `${c ** v}` : `(1/${c ** -v})`);
// given values ×10⁴
const L2 = 3010, L3 = 4771, L5 = 6990, L7 = 8451;
const d4 = (x) => (x < 0 ? M : '') + (Math.abs(x) / 10000).toFixed(4);
const lin = (p, q, r) => {
  const t = [];
  const add = (c, s) => { if (!c) return; const a = Math.abs(c), body = s ? (a === 1 ? s : `${a}${s}`) : `${a}`; t.push(t.length ? `${c < 0 ? ' − ' : ' + '}${body}` : `${c < 0 ? M : ''}${body}`); };
  add(p, 'x'); add(q, 'y'); add(r, '');
  return t.join('') || '0';
};

const types = [
  {
    id: 'basic', lvl: 1, bn: 'সংজ্ঞা থেকে মান',
    gen() {
      const c = pick([2, 3, 5, 7]), MX = { 2: 7, 3: 5, 5: 4, 7: 3 }[c];
      let u, v; do { u = ri(1, 3); v = ri(-3, MX); } while (v === 0 || c ** u > 343 || u === v || Math.abs(v) > MX);
      const B = c ** u, A = num(c, v), ans = fr(v, u);
      return mkF({
        en: `Find the value of ${lg(B)}${A}.`, bn: `${lg(B)}${A}-এর মান কত?`,
        ans, wrong: [fr(u, v), fr(-v, u), fr(v + 1, u), fr(v, u + 1), `${c ** Math.abs(v)}`].filter((x) => x !== ans),
        steps: [`ধরি ${lg(B)}${A} = x, তাহলে ${B}^x = ${A}`, `${B} = ${c}^${u}, ${A} = ${c}^${sn(v)}`, `${c}^(${u}x) = ${c}^${sn(v)} → ${u}x = ${sn(v)}`, `x = ${ans}`],
        trick: 'ভিত্তি আর সংখ্যা দুটোকেই একই মৌলিক সংখ্যার ঘাতে লেখো; উত্তর = সংখ্যার ঘাত ÷ ভিত্তির ঘাত।',
      }, () => fr(v + ri(2, 5), u));
    },
  },
  {
    id: 'laws', lvl: 1, bn: 'লগের সূত্র প্রয়োগ',
    gen() {
      const b = pick([10, 10, 2, 3, 5]);
      let n = ri(1, b === 10 ? 3 : 4);
      if (Math.random() < 0.5) {
        let z, x, y, Tn;
        do { z = ri(2, 12); Tn = b ** n * z; const ds = []; for (let d = 2; d * d <= Tn; d++) if (Tn % d === 0) ds.push(d); x = ds.length ? pick(ds) : 0; y = x ? Tn / x : 0; } while (!x || x === y || x === z || y === z || x === b || y === b);
        return mk({
          en: `Find the value of ${lg(b)}${x} + ${lg(b)}${y} − ${lg(b)}${z}.`, bn: `${lg(b)}${x} + ${lg(b)}${y} − ${lg(b)}${z}-এর মান কত?`,
          ans: n, wrong: [n + 1, n + 2, n * 2 + 1, n + 3],
          steps: ['log m + log n = log(mn), log m − log n = log(m/n)', `= ${lg(b)}(${x} × ${y} ÷ ${z})`, `= ${lg(b)}${b ** n} = ${lg(b)}${b}^${n}`, `= ${n}`],
          trick: 'যোগ মানে গুণ, বিয়োগ মানে ভাগ — আগে সব এক লগের ভেতরে আনো।',
        });
      }
      // k·log x + log y = n, with x^k · y = b^n (x a proper power-free choice, y ≥ 2)
      const C = [];
      for (let nn = 2; nn <= (b === 10 ? 4 : 8); nn++) for (let kk = 2; kk <= 3; kk++) for (let xx = 2; xx <= 30; xx++) {
        const yy = b ** nn / xx ** kk;
        if (Number.isInteger(yy) && yy >= 2 && xx !== b && yy !== b && yy <= 5000) C.push([nn, kk, xx, yy]);
      }
      const [n2, k, x, y] = pick(C);
      n = n2;
      return mk({
        en: `Find the value of ${k} ${lg(b)}${x} + ${lg(b)}${y}.`, bn: `${k} ${lg(b)}${x} + ${lg(b)}${y}-এর মান কত?`,
        ans: n, wrong: [n + 1, k * n, n + k, n + 2],
        steps: [`${k} ${lg(b)}${x} = ${lg(b)}${x}^${k} = ${lg(b)}${x ** k}`, `${lg(b)}${x ** k} + ${lg(b)}${y} = ${lg(b)}(${x ** k} × ${y})`, `= ${lg(b)}${b ** n}`, `= ${n}`],
        trick: 'সামনের সংখ্যা ঘাত হয়ে ভেতরে যায়: k log x = log xᵏ।',
      });
    },
  },
  {
    id: 'power', lvl: 1, bn: 'a^(logₐx) = x',
    gen() {
      const b = pick([2, 3, 5, 7, 10]), v = pick(['one', 'k', 'sum', 'sq']);
      const x = ri(2, 15), y = ri(2, 12), k = ri(2, 3);
      if (v === 'one') return mk({ en: `Find the value of ${b}^(${lg(b)}${x}).`, bn: `${b}^(${lg(b)}${x})-এর মান কত?`, ans: x, wrong: [b * x, x * x, b ** 2, b + x],
        steps: ['সূত্র: a^(logₐ x) = x', `${b}^(${lg(b)}${x})`, `= ${x}`], trick: 'ভিত্তি আর লগের ভিত্তি এক হলে দুটো একে অপরকে কেটে দেয়।' });
      if (v === 'k') return mk({ en: `Find the value of ${b}^(${k} ${lg(b)}${x}).`, bn: `${b}^(${k} ${lg(b)}${x})-এর মান কত?`, ans: x ** k, wrong: [k * x, x, x ** (k + 1), b * k * x],
        steps: [`${k} ${lg(b)}${x} = ${lg(b)}${x}^${k} = ${lg(b)}${x ** k}`, `${b}^(${lg(b)}${x ** k})`, `= ${x ** k}`], trick: 'আগে সামনের সংখ্যাকে ঘাত বানিয়ে লগের ভেতরে নাও।' });
      if (v === 'sum') return mk({ en: `Find the value of ${b}^(${lg(b)}${x} + ${lg(b)}${y}).`, bn: `${b}^(${lg(b)}${x} + ${lg(b)}${y})-এর মান কত?`, ans: x * y, wrong: [x + y, b * (x + y), x * y * b, x * y + 1],
        steps: [`${lg(b)}${x} + ${lg(b)}${y} = ${lg(b)}${x * y}`, `${b}^(${lg(b)}${x * y})`, `= ${x * y}`], trick: 'ঘাতে লগের যোগ মানে ভেতরের সংখ্যাগুলোর গুণ।' });
      return mk({ en: `Find the value of ${b * b}^(${lg(b)}${x}).`, bn: `${b * b}^(${lg(b)}${x})-এর মান কত?`, ans: x * x, wrong: [x, 2 * x, b * x, x ** 3],
        steps: [`${b * b} = ${b}²`, `(${b}²)^(${lg(b)}${x}) = ${b}^(2 ${lg(b)}${x}) = ${b}^(${lg(b)}${x * x})`, `= ${x * x}`], trick: 'ভিত্তি আলাদা দেখালে আগে সেটাকে লগের ভিত্তির ঘাতে লেখো।' });
    },
  },
  {
    id: 'charac', lvl: 1, bn: 'পূর্ণক (Characteristic)',
    gen() {
      if (Math.random() < 0.55) {
        const d = ri(1, 7), ip = ri(10 ** (d - 1), 10 ** d - 1), N = `${ip}.${ri(1, 99)}`, ans = d - 1;
        return mkF({
          en: `Find the characteristic of log ${N}.`, bn: `log ${N}-এর পূর্ণক (characteristic) কত?`,
          ans: `${ans}`, wrong: [`${d}`, `${ans + 2}`, `${M}${d}`, ans ? `${M}${ans}` : '1'],
          steps: [`${N}-এর পূর্ণ অংশে ${d}টি অঙ্ক`, 'সংখ্যা ≥ 1 হলে পূর্ণক = (পূর্ণ অংশের অঙ্কসংখ্যা − 1)', `= ${d} − 1 = ${ans}`],
          trick: `${N} আছে 10^${ans} ও 10^${ans + 1}-এর মাঝে, তাই log-এর পূর্ণ অংশ ${ans}।`,
        }, () => `${ri(0, 9)}`);
      }
      const z = ri(0, 4), N = `0.${'0'.repeat(z)}${ri(1, 9)}${ri(0, 9)}${ri(1, 9)}`, ans = -(z + 1);
      return mkF({
        en: `Find the characteristic of log ${N}.`, bn: `log ${N}-এর পূর্ণক (characteristic) কত?`,
        ans: sn(ans), wrong: [sn(-z || -2), `${z + 1}`, sn(ans - 1), `${z}`],
        steps: [`দশমিক বিন্দুর পরে এবং প্রথম অশূন্য অঙ্কের আগে ${z}টি শূন্য`, 'সংখ্যা < 1 হলে পূর্ণক = −(শূন্যের সংখ্যা + 1)', `= −(${z} + 1) = ${sn(ans)} (লেখা হয় ${z + 1}̄ বা "bar ${z + 1}")`],
        trick: '0.0x হলে পূর্ণক −2, 0.x হলে −1। মনে রাখো অংশক (mantissa) সবসময় ধনাত্মক।',
      }, () => sn(-ri(1, 6)));
    },
  },
  {
    id: 'vals', lvl: 2, bn: 'log 2, log 3 থেকে মান',
    gen() {
      let a, b, c, N;
      do { a = ri(0, 5); b = ri(0, 4); c = ri(0, 3); N = 2 ** a * 3 ** b * 5 ** c; } while (N < 6 || N > 200000 || (a === c && b === 0) || a + b + c < 2);
      const A = a * L2 + b * L3 + c * L5, ans = d4(A);
      const parts = [a && `${a === 1 ? '' : a}log 2`, b && `${b === 1 ? '' : b}log 3`, c && `${c === 1 ? '' : c}log 5`].filter(Boolean).join(' + ');
      return mkF({
        en: `If log 2 = 0.3010 and log 3 = 0.4771, find the value of log ${N}.`, bn: `log 2 = 0.3010 এবং log 3 = 0.4771 হলে log ${String(N)}-এর মান কত?`,
        ans, wrong: [d4(a * L2 + b * L3 + c * (L2 + L3)), d4(A + L2), d4(A - L3 > 0 ? A - L3 : A + L3), d4(a * L2 + b * L3 + c * 7000), d4(A + 10000)],
        steps: [`${N} = ${[a && `2${a > 1 ? '^' + a : ''}`, b && `3${b > 1 ? '^' + b : ''}`, c && `5${c > 1 ? '^' + c : ''}`].filter(Boolean).join(' × ')}`, `log ${N} = ${parts}`, ...(c ? ['log 5 = log(10/2) = 1 − 0.3010 = 0.6990'] : []), `= ${[a && `${a} × 0.3010`, b && `${b} × 0.4771`, c && `${c} × 0.6990`].filter(Boolean).join(' + ')}`, `= ${ans}`],
        trick: 'log 5 সরাসরি দেওয়া না থাকলে log 5 = 1 − log 2। গুণ ভেঙে যোগ বানাও।',
      }, () => d4(A + ri(1, 20) * 100));
    },
  },
  {
    id: 'change', lvl: 2, bn: 'ভিত্তি পরিবর্তন (শৃঙ্খল)',
    gen() {
      const c = pick([2, 3, 5]);
      let u, v; do { u = ri(1, 3); v = ri(1, 6); } while (u === v || c ** u > 125 || c ** v > 3125);
      const A = c ** u, D = c ** v, mids = shuffle([6, 7, 10, 11, 12, 13, 14, 15, 17, 19].filter((x) => x !== A && x !== D)).slice(0, 2);
      const ans = fr(v, u);
      return mkF({
        en: `Find the value of ${lg(A)}${mids[0]} × ${lg(mids[0])}${mids[1]} × ${lg(mids[1])}${D}.`, bn: `${lg(A)}${mids[0]} × ${lg(mids[0])}${mids[1]} × ${lg(mids[1])}${D}-এর মান কত?`,
        ans, wrong: [fr(u, v), `${v}`, fr(v, u + 1), `${u * v}`, fr(v + 1, u)],
        steps: ['logₐ b = log b / log a (ভিত্তি পরিবর্তন)', `গুণফল = (log ${mids[0]}/log ${A}) × (log ${mids[1]}/log ${mids[0]}) × (log ${D}/log ${mids[1]})`, `মাঝের সব কাটা যায়: = log ${D}/log ${A} = ${lg(A)}${D}`, `${A} = ${c}^${u}, ${D} = ${c}^${v} → ${v}/${u}${fr(v, u) === `${v}/${u}` ? '' : ` = ${ans}`}`],
        trick: 'logₐ b × log_b c = logₐ c — শৃঙ্খলের প্রথম ভিত্তি আর শেষ সংখ্যাটুকুই থাকে।',
      }, () => fr(v + ri(2, 5), u));
    },
  },
  {
    id: 'solve', lvl: 2, bn: 'লগের সমীকরণ (সরল)',
    gen() {
      const v = pick(['base', 'num', 'frac', 'nest']);
      if (v === 'base') {
        let x, k; do { x = ri(2, 9); k = ri(2, 5); } while (x ** k > 100000);
        return mk({ en: `If logₓ ${x ** k} = ${k}, find x.`, bn: `logₓ ${x ** k} = ${k} হলে x-এর মান কত?`, ans: x, wrong: [x ** k / k, x + 1, k, x * k].filter(Number.isInteger),
          steps: [`সংজ্ঞা: logₓ N = k মানে xᵏ = N`, `x^${k} = ${x ** k}`, `x = ${x}`], trick: 'লগকে ঘাতের আকারে লিখলেই সমীকরণ সহজ হয়ে যায়।' });
      }
      if (v === 'num') {
        let b, k; do { b = pick([2, 3, 4, 5, 6, 7, 8, 9]); k = ri(2, 5); } while (b ** k > 100000);
        return mk({ en: `If ${lg(b)}x = ${k}, find x.`, bn: `${lg(b)}x = ${k} হলে x-এর মান কত?`, ans: b ** k, wrong: [b * k, k ** b, b ** (k + 1), b ** (k - 1)],
          steps: [`সংজ্ঞা: logₐ x = k মানে x = aᵏ`, `${lg(b)}x = ${k} → x = ${b}^${k}`, `= ${b ** k}`], trick: 'ভিত্তি^(উত্তর) = সংখ্যা।' });
      }
      if (v === 'frac') {
        let r, p, q; do { r = ri(2, 5); q = ri(2, 3); p = ri(1, 7); } while (gcd(p, q) !== 1 || r ** p > 50000 || r ** q > 200);
        const x = r ** q, N = r ** p;
        return mk({ en: `If logₓ ${N} = ${p}/${q}, find x.`, bn: `logₓ ${N} = ${p}/${q} হলে x-এর মান কত?`, ans: x, wrong: [r ** p, r, r ** (q + 1), N * q / p].filter((z) => Number.isInteger(z)),
          steps: [`x^(${p}/${q}) = ${N} = ${r}^${p}`, `দুই পাশকে ${q}/${p} ঘাতে তোলো: x = ${r}^(${p} × ${q}/${p}) = ${r}^${q}`, `x = ${x}`], trick: `${N}-কে আগে একটি মৌলিকের ঘাতে লেখো (${r}^${p})।` });
      }
      let a, b, c; do { a = ri(2, 9); b = ri(2, 5); c = ri(2, 5); } while (c ** b > 5000);
      return mk({ en: `If ${lg(a)}(${lg(b)}(${lg(c)}x)) = 0, find x.`, bn: `${lg(a)}(${lg(b)}(${lg(c)}x)) = 0 হলে x-এর মান কত?`, ans: c ** b, wrong: [b ** c, c * b, c, a ** b],
        steps: [`${lg(a)}(…) = 0 মানে ভেতরেরটা = ${a}⁰ = 1`, `${lg(b)}(${lg(c)}x) = 1 মানে ${lg(c)}x = ${b}`, `x = ${c}^${b}`, `= ${c ** b}`], trick: 'বাইরে থেকে ভেতরে খোলো: log = 0 → ভেতরে 1; log = 1 → ভেতরে ভিত্তি।' });
    },
  },
  {
    id: 'express', lvl: 2, bn: 'log 2 = x, log 3 = y দিয়ে প্রকাশ',
    gen() {
      let a, b, c; do { a = ri(0, 4); b = ri(0, 3); c = ri(0, 2); } while (a + b + c < 2 || (a - c === 0 && b === 0) || 2 ** a * 3 ** b * 5 ** c > 100000 || 2 ** a * 3 ** b * 5 ** c % 10 === 0 && Math.random() < 0.7);
      const N = 2 ** a * 3 ** b * 5 ** c, sh = pick([0, 0, 0, 1, 2]), NS = String(N), shown = sh === 0 ? NS : sh >= NS.length ? `0.${NS.padStart(sh, '0')}` : `${NS.slice(0, NS.length - sh)}.${NS.slice(NS.length - sh)}`;
      if (sh && /0$/.test(shown)) return types.find((t) => t.id === 'express').gen();
      const ans = lin(a - c, b, c - sh), T = ri(0, 2);
      return mkF({
        en: [`If log 2 = x and log 3 = y, then log ${shown} = ?`, `If log 2 = x and log 3 = y, express log ${shown} in terms of x and y.`, `Given log 2 = x and log 3 = y, find log ${shown}.`][T], bn: `log 2 = x এবং log 3 = y হলে log ${shown} = ?`,
        ans, wrong: [lin(a + c, b, c - sh), lin(a, b, c - sh), lin(a - c, b, -c - sh), lin(a, b, -sh), lin(a - c, b + 1, c - sh), lin(a - c, b, c + sh)],
        steps: [`${N} = ${[a && `2${a > 1 ? '^' + a : ''}`, b && `3${b > 1 ? '^' + b : ''}`, c && `5${c > 1 ? '^' + c : ''}`].filter(Boolean).join(' × ')}`, `log ${N} = ${[a && `${a === 1 ? '' : a}log 2`, b && `${b === 1 ? '' : b}log 3`, c && `${c === 1 ? '' : c}log 5`].filter(Boolean).join(' + ')}`, ...(c ? ['log 5 = log 10 − log 2 = 1 − x'] : []), `= ${[a && `${a === 1 ? '' : a}x`, b && `${b === 1 ? '' : b}y`, c && `${c === 1 ? '' : c}(1 − x)`].filter(Boolean).join(' + ')}${c ? ` = ${lin(a - c, b, c)}` : ''}`, ...(sh ? [`${shown} = ${N} ÷ 10^${sh}, তাই আরও ${sh} বিয়োগ: ${ans}`] : [])],
        trick: '5 = 10/2 লিখলে log 5 = 1 − x; দশমিক থাকলে 10-এর ঘাত আলাদা করে বিয়োগ করো।',
      }, () => lin(a - c + ri(1, 3), b, c - sh));
    },
  },
  {
    id: 'eq', lvl: 3, bn: 'লগের সমীকরণ (দ্বিঘাত)',
    gen() {
      if (Math.random() < 0.5) {
        const a = ri(1, 9), x = ri(a + 1, a + 15), B = x * x - a * a;
        return mk({
          en: `Solve: log(x + ${a}) + log(x − ${a}) = log ${B}`, bn: `সমাধান করো: log(x + ${a}) + log(x − ${a}) = log ${B}`,
          ans: x, wrong: [Math.round(Math.sqrt(B)) === x ? x + 1 : Math.round(Math.sqrt(B)), (B + a) / 2 > 0 && Number.isInteger((B + a) / 2) ? (B + a) / 2 : x + 2, x - 1, x + a],
          steps: [`log(x + ${a})(x − ${a}) = log ${B}`, `x² − ${a * a} = ${B}`, `x² = ${B + a * a} → x = ±${x}`, `লগের ভেতর ধনাত্মক হতে হবে (x > ${a}), তাই x = ${x}`],
          trick: 'উত্তর পেলে লগের ভেতরে বসিয়ে দেখো — ঋণাত্মক বা শূন্য হলে সেই মূল বাদ।',
        });
      }
      const b = pick([2, 3, 5, 10]), k = ri(1, 9), x = ri(k + 1, k + 12), m = x * (x - k);
      return mk({
        en: `Solve: ${lg(b)}x + ${lg(b)}(x − ${k}) = ${lg(b)}${m}`, bn: `সমাধান করো: ${lg(b)}x + ${lg(b)}(x − ${k}) = ${lg(b)}${m}`,
        ans: x, wrong: [x - k, x + 1, x + k, Math.round(Math.sqrt(m))],
        steps: [`${lg(b)}[x(x − ${k})] = ${lg(b)}${m}`, `x² − ${k}x − ${m} = 0`, `(x − ${x})(x + ${x - k}) = 0 → x = ${x} বা ${M}${x - k}`, `লগের ভেতর ধনাত্মক হতে হবে, তাই x = ${x}`],
        trick: 'ঋণাত্মক মূলটা ফাঁদ — লগ শুধু ধনাত্মক সংখ্যার হয়।',
      });
    },
  },
  {
    id: 'digits', lvl: 3, bn: 'ঘাতে অঙ্কের সংখ্যা',
    gen() {
      const OPT = [[2, L2, 'log 2 = 0.3010'], [3, L3, 'log 3 = 0.4771'], [4, 2 * L2, 'log 4 = 2 log 2 = 0.6020'], [5, L5, 'log 5 = 1 − log 2 = 0.6990'], [6, L2 + L3, 'log 6 = log 2 + log 3 = 0.7781'], [8, 3 * L2, 'log 8 = 3 log 2 = 0.9030'], [9, 2 * L3, 'log 9 = 2 log 3 = 0.9542'], [12, 2 * L2 + L3, 'log 12 = 2 log 2 + log 3 = 1.0791']];
      let o, n, D, real;
      do { o = pick(OPT); n = ri(15, 200); D = Math.floor((n * o[1]) / 10000) + 1; real = (BigInt(o[0]) ** BigInt(n)).toString().length; } while (D !== real || (n * o[1]) % 10000 > 9900 || (n * o[1]) % 10000 < 100);
      const P = n * o[1];
      return mk({
        en: `Given log 2 = 0.3010 and log 3 = 0.4771, find the number of digits in ${o[0]}^${n}.`, bn: `log 2 = 0.3010 এবং log 3 = 0.4771 দেওয়া আছে। ${o[0]}^${n}-এ কয়টি অঙ্ক আছে?`,
        ans: D, wrong: [D - 1, D + 1, Math.round(P / 10000) === D ? D + 2 : Math.round(P / 10000), n],
        steps: [o[2], `log ${o[0]}^${n} = ${n} × ${(o[1] / 10000).toFixed(4)} = ${(P / 10000).toFixed(4)}`, `পূর্ণক = ${Math.floor(P / 10000)}`, `অঙ্কের সংখ্যা = পূর্ণক + 1 = ${D}`],
        trick: 'log-এর পূর্ণ অংশ + 1 = অঙ্কের সংখ্যা। 1 যোগ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'baseprod', lvl: 3, bn: 'ভিত্তি বদলে মান',
    gen() {
      if (Math.random() < 0.5) {
        const m = ri(2, 12), n = ri(2, 12), b = pick([2, 3, 5]);
        return mk({
          en: `If ${lg(b)}x = ${m} and logₓ y = ${n}, find ${lg(b)}y.`, bn: `${lg(b)}x = ${m} এবং logₓ y = ${n} হলে ${lg(b)}y-এর মান কত?`,
          ans: m * n, wrong: [m + n, m * n + m, b ** 2 * n, m * m],
          steps: [`${lg(b)}x = ${m} → x = ${b}^${m}`, `logₓ y = ${n} → y = x^${n} = ${b}^(${m} × ${n})`, `${lg(b)}y = ${m} × ${n}`, `= ${m * n}`],
          trick: `logₐ b × log_b c = logₐ c; এখানে ${lg(b)}x × logₓ y = ${lg(b)}y।`,
        });
      }
      let r, s2; do { r = ri(2, 5); s2 = ri(2, 6); } while (r === s2);
      const A = pick([2, 3, 5, 7]), Bv = pick([10, 11, 13, 17, 19]);
      const P = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return `${n === 1 ? '' : n}p${d === 1 ? '' : '/' + d}`; };
      return mkS({
        en: `If ${lg(A)}${Bv} = p, find the logarithm of ${Bv}^${s2} to the base ${A}^${r}.`, bn: `${lg(A)}${Bv} = p হলে ${A}^${r} ভিত্তিতে ${Bv}^${s2}-এর লগ কত?`,
        ans: P(s2, r), wrong: [P(r, s2), P(s2 * r, 1), P(1, s2 * r), P(s2 + r, 1), P(s2, 1)],
        steps: ['সূত্র: log_(aᵐ) bⁿ = (n/m) logₐ b', `= (${s2}/${r}) × ${lg(A)}${Bv}`, `= (${s2}/${r}) × p`, `= ${P(s2, r)}`],
        trick: 'সংখ্যার ঘাত ওপরে (লবে), ভিত্তির ঘাত নিচে (হরে) যায়।',
      });
    },
  },
  {
    id: 'unity', lvl: 1, bn: 'logₐ1 = 0, logₐa = 1 মিলিয়ে মান',
    gen() {
      const bs = shuffle([2, 3, 5, 6, 7, 10, 11]).slice(0, ri(3, 4)), parts = [];
      let sum = 0;
      for (const b of bs) {
        const v = pick(['one', 'self', 'pow', 'inv', 'pow']);
        if (v === 'one') parts.push([`${lg(b)}1`, 0, `${lg(b)}1 = 0`]);
        else if (v === 'self') parts.push([`${lg(b)}${b}`, 1, `${lg(b)}${b} = 1`]);
        else if (v === 'pow') { const k = ri(2, b > 5 ? 2 : 4); parts.push([`${lg(b)}${b ** k}`, k, `${lg(b)}${b ** k} = ${lg(b)}${b}^${k} = ${k}`]); }
        else { const k = ri(1, b > 5 ? 2 : 3); parts.push([`${lg(b)}(1/${b ** k})`, -k, `${lg(b)}(1/${b ** k}) = ${lg(b)}${b}^(${M}${k}) = ${M}${k}`]); }
      }
      parts.forEach((p) => (sum += p[1]));
      const neg = parts.filter((p) => p[1] < 0).reduce((s, p) => s - 2 * p[1], 0);
      return mkS({
        en: `Find the value of ${parts.map((p) => p[0]).join(' + ')}.`, bn: `${parts.map((p) => p[0]).join(' + ')}-এর মান কত?`,
        ans: sn(sum), wrong: [sn(sum + neg || sum + 2), sn(sum + parts.filter((p) => p[1] === 0).length || sum - 1), sn(sum + 1), sn(sum - 2), sn(-sum || 3)],
        steps: [...parts.map((p) => p[2]), `যোগফল = ${parts.map((p) => sn(p[1])).join(' + ')} = ${sn(sum)}`],
        trick: 'logₐ1 = 0 (1 নয়!), logₐa = 1, logₐ(1/aᵏ) = −k।',
      });
    },
  },
  {
    id: 'recip', lvl: 2, bn: '1/logₐN-এর যোগফল (অন্যোন্যক)',
    gen() {
      const ps = shuffle([2, 3, 5, 7]).slice(0, pick([2, 3])), P = ps.reduce((a, b) => a * b, 1), m = pick([1, 1, 2, 3]), N = P ** m;
      if (N > 1e6) return types.find((t) => t.id === 'recip').gen();
      const expr = ps.map((p) => `1/${lg(p)}${N}`).join(' + ');
      return mkS({
        en: `Find the value of ${expr}.`, bn: `${expr}-এর মান কত?`,
        ans: fr(1, m), wrong: [`${m}`, `${ps.length}`, fr(1, ps.length * m), '0', `${P}`],
        steps: ['1/logₐ N = log_N a', `= ${ps.map((p) => `${lg(N)}${p}`).join(' + ')} = ${lg(N)}(${ps.join(' × ')}) = ${lg(N)}${P}`, m === 1 ? `ভিত্তি ও সংখ্যা সমান: ${lg(N)}${P} = 1` : `${N} = ${P}^${m}, তাই ${lg(N)}${P} = 1/${m}`, `উত্তর = ${fr(1, m)}`],
        trick: '1/logₐN উল্টে log_N a করো; যোগ মানে ভেতরে গুণ।',
      });
    },
  },
  {
    id: 'decimal', lvl: 2, bn: 'দশমিক সংখ্যার লগ (বার চিহ্ন)',
    gen() {
      let a, b, c, d; do { a = ri(0, 4); b = ri(0, 2); c = ri(0, 1); d = Math.random() < 0.3 ? 1 : 0; } while (a + b + c + d === 0 || (a && c) || 2 ** a * 3 ** b * 5 ** c * 7 ** d > 999);
      const N = 2 ** a * 3 ** b * 5 ** c * 7 ** d, L = a * L2 + b * L3 + c * L5 + d * L7, NS = String(N), dg = NS.length, sh = Math.random() < 0.75 ? dg + ri(1, 3) : ri(1, dg);
      const shown = sh >= dg ? `0.${NS.padStart(sh, '0')}` : `${NS.slice(0, dg - sh)}.${NS.slice(dg - sh)}`;
      if (/0$/.test(shown) || /\.$/.test(shown)) return types.find((t) => t.id === 'decimal').gen();
      const total = L - sh * 10000, ch = Math.floor(total / 10000), mant = total - ch * 10000, P4 = String(mant).padStart(4, '0');
      const parts = [a && `${a === 1 ? '' : a + ' '}log 2`, b && `${b === 1 ? '' : b + ' '}log 3`, c && 'log 5', d && 'log 7'].filter(Boolean).join(' + ');
      const given = `log 2 = 0.3010, log 3 = 0.4771${d ? ' and log 7 = 0.8451' : ''}`;
      return mkS({
        en: `If ${given}, find the value of log ${shown}.`, bn: `${given} হলে log ${shown}-এর মান কত?`,
        ans: d4(total), wrong: [d4(ch < 0 ? -(-ch * 10000 + mant) : total + 20000), d4(total + 10000), d4(-total), d4(total - 10000), d4(L - (sh - 1) * 10000)],
        steps: [`${shown} = ${N} ÷ 10^${sh}`, `log ${N} = ${parts}${c ? ' (log 5 = 1 − log 2 = 0.6990)' : ''} = ${d4(L)}`, `log ${shown} = ${d4(L)} − ${sh} = ${d4(total)}`, ch < 0 ? `বার আকারে: ${-ch}̄.${P4} (পূর্ণক ${sn(ch)}, অংশক 0.${P4})` : `পূর্ণক ${ch}, অংশক 0.${P4}`, `উত্তর: ${d4(total)}`],
        trick: 'অংশক সবসময় ধনাত্মক: −3.2219 = 4̄.7781। "−3.7781" লেখা সাধারণ ভুল।',
      });
    },
  },
  {
    id: 'surdbase', lvl: 2, bn: 'করণী/ঘাত ভিত্তির লগ',
    gen() {
      const b = pick([2, 3, 5, 7]);
      const F = [[`√${b}`, 1, 2], [`∛${b}`, 1, 3], [`${b}√${b}`, 3, 2], [`${b * b}`, 2, 1], [`${b}`, 1, 1], [`${b ** 3}`, 3, 1], [`1/${b}`, -1, 1], [`1/√${b}`, -1, 2]];
      let B, X; do { B = pick(F); X = pick(F); } while (B === X || B[1] < 0 && Math.random() < 0.6 || B[0] === `${b}`);
      const k = ri(1, 4), Xn = X[0] === `${b}` && k > 1 ? `${b}^${k}` : X[0], xe = X[0] === `${b}` ? [k, 1] : [X[1], X[2]];
      const num = xe[0] * B[2], den = xe[1] * B[1], ans = fr(num, den);
      return mkF({
        en: `Find the value of log_(${B[0]}) ${Xn}.`, bn: `log_(${B[0]}) ${Xn}-এর মান কত?`,
        ans, wrong: [fr(den, num), fr(-num, den), fr(num * 2, den), fr(num, den * 2)],
        steps: [`ভিত্তি ${B[0]} = ${b}^(${fr(B[1], B[2])}), সংখ্যা ${Xn} = ${b}^(${fr(xe[0], xe[1])})`, 'log_(aᵐ) aⁿ = n/m', `= (${fr(xe[0], xe[1])}) ÷ (${fr(B[1], B[2])})`, `= ${ans}`],
        trick: 'ভিত্তি আর সংখ্যা — দুটোকেই একই মৌলিকের ঘাতে লেখো (√ = ½, ∛ = ⅓); উত্তর = সংখ্যার ঘাত ÷ ভিত্তির ঘাত।',
      }, () => fr(num + ri(1, 5), den));
    },
  },
  {
    id: 'sumeq', lvl: 2, bn: 'লগের যোগে x নির্ণয়',
    gen() {
      const c = pick([2, 3]);
      if (Math.random() < 0.5) {
        const es = shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3).sort((a, b) => a - b), E = es.reduce((s, e) => s + e, 0);
        const us = [1, 2, 3, 4, 6].filter((u) => E % u === 0 && c ** u <= 81), u = pick(us), K = E / u, x = c ** u;
        return mk({
          en: `If ${es.map((e) => `logₓ ${c ** e}`).join(' + ')} = ${K}, find x.`, bn: `${es.map((e) => `logₓ ${c ** e}`).join(' + ')} = ${K} হলে x-এর মান কত?`,
          ans: x, wrong: [c ** (u + 1), c, x * c, K],
          steps: [`যোগ = গুণের লগ: logₓ(${es.map((e) => c ** e).join(' × ')}) = logₓ ${c}^${E}`, `${E} logₓ ${c} = ${K} → logₓ ${c} = ${fr(K, E)}`, `x^(${fr(K, E)}) = ${c} → x = ${c}^${fr(E, K)}`, `x = ${x}`],
          trick: 'সব সংখ্যা একই মৌলিকের ঘাত — ঘাতগুলো যোগ করো, তারপর xᴷ = cᴱ।',
        });
      }
      const bs = pick([[1, 2, 4], [1, 2], [1, 3], [2, 4], [1, 2, 3]]), t = ri(2, c === 2 ? 8 : 5);
      const S = bs.reduce((s, e) => s + 1 / e, 0), Sn = bs.reduce((s, e) => s * e, 1), num = bs.reduce((s, e) => s + Sn / e, 0), K = fr(t * num, Sn), x = c ** t;
      return mk({
        en: `If ${bs.map((e) => `${lg(c ** e)}x`).join(' + ')} = ${K}, find x.`, bn: `${bs.map((e) => `${lg(c ** e)}x`).join(' + ')} = ${K} হলে x-এর মান কত?`,
        ans: x, wrong: [c ** (t + 1), t, x * x, c ** (t - 1)],
        steps: [`log_(${c}ᵏ) x = (1/k) ${lg(c)}x`, `${lg(c)}x × (${bs.map((e) => fr(1, e)).join(' + ')}) = ${K}`, `${lg(c)}x × ${fr(num, Sn)} = ${K} → ${lg(c)}x = ${t}`, `x = ${c}^${t} = ${x}`],
        trick: 'সব লগকে একই ভিত্তিতে (ছোট ভিত্তি) আনো; ভিত্তির ঘাত হর হয়ে যায়।',
      });
    },
  },
  {
    id: 'logsum', lvl: 3, bn: 'লগের টেলিস্কোপিং ও নেস্টেড লগ',
    gen() {
      if (Math.random() < 0.55) {
        const b = pick([10, 10, 2, 3]), k = ri(1, b === 10 ? 3 : b === 2 ? 6 : 4), plus = Math.random() < 0.6, m0 = plus ? pick([1, 1, 2, 3, 4, 5]) : 1, n = m0 * b ** k - 1;
        const head = m0 === 1 ? `${lg(b)}(1 + 1/1) + ${lg(b)}(1 + 1/2) + ${lg(b)}(1 + 1/3)` : `${lg(b)}(1 + 1/${m0}) + ${lg(b)}(1 + 1/${m0 + 1})`;
        if ((!plus && n < 3) || (plus && n < (m0 === 1 ? 5 : m0 + 3))) return types.find((t) => t.id === 'logsum').gen();
        return mkS({
          en: plus ? `Find the value of ${head} + ... + ${lg(b)}(1 + 1/${n}).` : `Find the value of ${lg(b)}(1 − 1/2) + ${lg(b)}(1 − 1/3) + ... + ${lg(b)}(1 − 1/${n + 1}).`,
          bn: plus ? `${head} + ... + ${lg(b)}(1 + 1/${n})-এর মান কত?` : `${lg(b)}(1 − 1/2) + ${lg(b)}(1 − 1/3) + ... + ${lg(b)}(1 − 1/${n + 1})-এর মান কত?`,
          ans: plus ? `${k}` : `${M}${k}`, wrong: plus ? [`${k + 1}`, `${k - 1 || k + 2}`, `${n}`, `${M}${k}`, `${fr(n + 1, 1)}`] : [`${k}`, `${M}${k + 1}`, `1/${b ** k}`, `${M}${k - 1 || k + 2}`],
          steps: plus ? [`1 + 1/r = (r + 1)/r`, `যোগ = ${lg(b)}(${m0 + 1}/${m0} × ${m0 + 2}/${m0 + 1} × ... × ${n + 1}/${n})`, `= ${lg(b)}(${n + 1}/${m0}) = ${lg(b)}${b ** k} = ${lg(b)}${b}^${k}`, `= ${k}`] : [`1 − 1/r = (r − 1)/r`, `যোগ = ${lg(b)}(1/2 × 2/3 × ... × ${n}/${n + 1})`, `= ${lg(b)}(1/${n + 1}) = ${lg(b)}${b}^(${M}${k})`, `= ${M}${k}`],
          trick: 'লগের যোগ = ভেতরের গুণ; গুণফলটা টেলিস্কোপিং — প্রথম হর আর শেষ লব টিকে থাকে।',
        });
      }
      const one = Math.random() < 0.4, a = one ? 2 : pick([2, 3, 4, 5, 10]), bb = pick([2, 3]), c = one ? pick([2, 3]) : pick([2, 3, 5]);
      const e = one ? bb ** a : bb, xv = c ** e;
      return mk({
        en: `If ${lg(a)}[${lg(bb)}(${lg(c)}x)] = ${one ? 1 : 0}, find x.`, bn: `${lg(a)}[${lg(bb)}(${lg(c)}x)] = ${one ? 1 : 0} হলে x-এর মান কত?`,
        ans: xv, wrong: [bb ** c, c * e, c ** (e + 1), one ? c ** bb : a ** bb],
        steps: [one ? `${lg(a)}[…] = 1 ⇒ ভেতরটা = ${a}` : `${lg(a)}[…] = 0 ⇒ ভেতরটা = ${a}⁰ = 1`, one ? `${lg(bb)}(${lg(c)}x) = ${a} ⇒ ${lg(c)}x = ${bb}^${a} = ${e}` : `${lg(bb)}(${lg(c)}x) = 1 ⇒ ${lg(c)}x = ${bb}`, `x = ${c}^${e}`, `= ${f(xv)}`],
        trick: 'বাইরে থেকে খোলো: log = 0 ⇒ ভেতরে 1; log = k ⇒ ভেতরে ভিত্তিᵏ।',
      });
    },
  },
  {
    id: 'expo', lvl: 3, bn: 'লগ দিয়ে ঘাত: ভিত্তি বদল ও দশমিকের পরে শূন্য',
    gen() {
      const T = { 2: L2, 3: L3, 4: 2 * L2, 5: L5, 6: L2 + L3, 8: 3 * L2, 9: 2 * L3, 12: 2 * L2 + L3 };
      if (Math.random() < 0.5) {
        const keys = [2, 3, 5, 6, 8, 9, 12, 4];
        let a, b; do { a = pick(keys); b = pick(keys); } while (a === b || [Math.log(b) / Math.log(a), Math.log(a) / Math.log(b)].some((r) => Math.abs(r - Math.round(r)) < 1e-9));
        const w = (x) => (x < 0 ? M : '') + Math.abs(x).toFixed(3), v = w(T[b] / T[a]);
        return mkS({
          en: `Given log 2 = 0.3010 and log 3 = 0.4771, find the approximate value of ${lg(a)}${b}.`, bn: `log 2 = 0.3010 এবং log 3 = 0.4771 দেওয়া আছে। ${lg(a)}${b}-এর আসন্ন মান কত?`,
          ans: v, wrong: [w(T[a] / T[b]), w((T[b] - T[a]) / 10000), w((T[a] * T[b]) / 1e8), w(T[b] / T[a] + 0.1)].filter((x) => x !== v),
          steps: [`${lg(a)}${b} = log ${b} / log ${a}`, `log ${b} = ${d4(T[b])}, log ${a} = ${d4(T[a])}`, `${d4(T[b])} ÷ ${d4(T[a])} ≈ ${v}`],
          trick: 'ভিত্তি পরিবর্তন: logₐb = log b ÷ log a — বিয়োগ নয়, ভাগ।',
        });
      }
      const OPT = [[2, L2], [3, L3], [4, 2 * L2], [5, L5], [6, L2 + L3], [8, 3 * L2]];
      let o, n, P, Z; do { o = pick(OPT); n = ri(10, 80); P = n * o[1]; Z = (BigInt(o[0]) ** BigInt(n)).toString().length - 1; } while (P % 10000 < 150 || P % 10000 > 9850 || Math.floor(P / 10000) !== Z);
      return mk({
        en: `Given log 2 = 0.3010 and log 3 = 0.4771, how many zeros are there between the decimal point and the first significant digit in (1/${o[0]})^${n}?`,
        bn: `log 2 = 0.3010 এবং log 3 = 0.4771 দেওয়া আছে। (1/${o[0]})^${n}-এ দশমিক বিন্দু ও প্রথম অশূন্য অঙ্কের মাঝে কয়টি শূন্য আছে?`,
        ans: Z, wrong: [Z + 1, Z - 1, Math.round(P / 10000) === Z ? Z + 2 : Math.round(P / 10000), n],
        steps: [`log (1/${o[0]})^${n} = −${n} × ${d4(o[1])} = −${(P / 10000).toFixed(4)}`, `= ${M}${Math.floor(P / 10000) + 1} + ${(1 - (P % 10000) / 10000).toFixed(4)} → পূর্ণক ${M}${Math.floor(P / 10000) + 1}`, `পূর্ণক −k হলে দশমিকের পরে (k − 1)টি শূন্য`, `শূন্য = ${Math.floor(P / 10000) + 1} − 1 = ${Z}`],
        trick: 'ঋণাত্মক লগে পূর্ণক −(পূর্ণ অংশ + 1); শূন্যের সংখ্যা = n log a-এর পূর্ণ অংশ।',
      });
    },
  },
  {
    id: 'symm', lvl: 3, bn: 'শর্তযুক্ত লগ: log((a + b)/k) = ½(log a + log b)',
    gen() {
      const v = pick(['ab', 'ab', 'c', 'mix']);
      if (v === 'mix') {
        const [R, den] = pick([[16, 4], [81, 4], [8, 3], [32, 5], [27, 3], [64, 6], [125, 3], [625, 4]]), p = ri(2, 9), q = ri(2, 9);
        const Rr = Math.round(R ** (1 / den)), num = pick([1, 2, 3].filter((x) => gcd(x, den) === 1)), sub = Rr ** num;
        const top = p * q * q, ans = fr(top, sub);
        return mkF({
          en: `If log x = log ${p} + 2 log ${q} − (${num}/${den}) log ${R}, find x.`, bn: `log x = log ${p} + 2 log ${q} − (${num}/${den}) log ${R} হলে x-এর মান কত?`,
          ans, wrong: [fr(sub, top), fr(p + 2 * q, sub), fr(top, Rr), fr(p * 2 * q, sub)],
          steps: [`2 log ${q} = log ${q * q}; (${num}/${den}) log ${R} = log ${R}^(${num}/${den}) = log ${sub}`, `log x = log(${p} × ${q * q} ÷ ${sub})`, `x = ${top}/${sub}`, `= ${ans}`],
          trick: 'সামনের সব সংখ্যাকে ঘাত বানিয়ে ভেতরে নাও, তারপর যোগ = গুণ, বিয়োগ = ভাগ।',
        }, () => fr(top + ri(1, 9), sub));
      }
      if (v === 'c') {
        const c = ri(3, 9), m = c * c - 2, Lb = lg(pick([10, 10, 2, 3, 5])).trim();
        return mk({
          en: `If a² + b² = ${m}ab, then ${Lb}[(a + b)/k] = ½(${Lb} a + ${Lb} b) holds for k = ?`, bn: `a² + b² = ${m}ab হলে ${Lb}[(a + b)/k] = ½(${Lb} a + ${Lb} b) — k-এর মান কত?`,
          ans: c, wrong: [m, c * c, m + 2, c + 1],
          steps: [`a² + b² + 2ab = ${m + 2}ab → (a + b)² = ${m + 2}ab`, `(a + b)²/${c * c} = ab`, `দুই পাশে লগ: 2 log[(a + b)/${c}] = log a + log b`, `k = ${c}`],
          trick: 'দুই পাশে 2ab যোগ করে (a + b)² বানাও; ½(log a + log b) = log √(ab)।',
        });
      }
      const k = ri(3, 12), ans = k * k - 2, Lb = lg(pick([10, 10, 2, 3, 5])).trim();
      return mk({
        en: `If ${Lb}[(a + b)/${k}] = ½(${Lb} a + ${Lb} b), find the value of a/b + b/a.`, bn: `${Lb}[(a + b)/${k}] = ½(${Lb} a + ${Lb} b) হলে a/b + b/a-এর মান কত?`,
        ans, wrong: [k * k, k * k + 2, k * k - 4, 2 * k - 2],
        steps: [`½(log a + log b) = log √(ab), তাই (a + b)/${k} = √(ab)`, `(a + b)² = ${k * k}ab → a² + b² = ${k * k - 2}ab`, `ab দিয়ে ভাগ: a/b + b/a = ${ans}`],
        trick: 'a/b + b/a = (a² + b²)/ab = k² − 2।',
      });
    },
  },
  {
    id: 'logprod', lvl: 3, bn: 'লগের গুণফলের বিয়োগ (log₂ 24 / log₉₆ 2 ধরনের)',
    gen() {
      const [b, c, MX] = pick([[2, 3, 6], [2, 5, 6], [3, 2, 4]]);
      let p, q, r, s; do { p = ri(1, MX); q = ri(1, MX); r = ri(1, MX); s = ri(1, MX); } while (p + q !== r + s || p * q <= r * s || p > q || r > s);
      const N = (e) => b ** e * c, ans = p * q - r * s;
      return mk({
        en: `Find the value of (${lg(b)}${N(p)})/(${lg(N(q))}${b}) − (${lg(b)}${N(r)})/(${lg(N(s))}${b}).`,
        bn: `(${lg(b)}${N(p)})/(${lg(N(q))}${b}) − (${lg(b)}${N(r)})/(${lg(N(s))}${b})-এর মান কত?`,
        ans, wrong: [p * q, p + q, r * s, ans + 1],
        steps: [`1/(log_N ${b}) = ${lg(b)}N, তাই রাশি = ${lg(b)}${N(p)} × ${lg(b)}${N(q)} − ${lg(b)}${N(r)} × ${lg(b)}${N(s)}`, `ধরি t = ${lg(b)}${c}: ${lg(b)}${N(p)} = t + ${p}, ${lg(b)}${N(q)} = t + ${q}, ${lg(b)}${N(r)} = t + ${r}, ${lg(b)}${N(s)} = t + ${s}`, `(t + ${p})(t + ${q}) − (t + ${r})(t + ${s}) = (${p + q} − ${r + s})t + ${p * q} − ${r * s}`, `t কেটে যায়: = ${p * q} − ${r * s}`, `= ${ans}`],
        trick: `প্রতিটি সংখ্যা = ${b}ᵏ × ${c}; log₂ 3-এর মতো অজানাটাকে t ধরো — বিস্তারে t কেটে যায়।`,
      });
    },
  },
  {
    id: 'swap', lvl: 2, bn: 'a^(log b) = b^(log a) অভেদ',
    gen() {
      let a, b; do { [a, b] = shuffle([2, 3, 5, 7, 11, 13]).slice(0, 2); } while (a === b);
      const c = pick([10, 10, 2, 3, 5, 7]), L = lg(c).trim(), v = pick(['div', 'diff', 'fill']);
      const A = `${a}^(${L} ${b})`, B = `${b}^(${L} ${a})`;
      const st = [`ধরি P = ${A}; দুই পাশে ${L} নাও: ${L} P = ${L} ${b} × ${L} ${a}`, `Q = ${B} হলে ${L} Q = ${L} ${a} × ${L} ${b}`, `${L} P = ${L} Q, তাই ${A} = ${B}`];
      if (v === 'fill') {
        return mkS({
          en: `If ${A} = ${b}^k, find k.`, bn: `${A} = ${b}^k হলে k-এর মান কত?`,
          ans: `${L} ${a}`, wrong: [`${L} ${b}`, `${L} ${a * b}`, `${a}`, `${L} (${a}/${b})`],
          steps: [...st, `k = ${L} ${a}`], trick: 'xˡᵒᵍ ʸ = yˡᵒᵍ ˣ — ভিত্তি আর লগের ভেতরের সংখ্যা জায়গা বদলাতে পারে (লগের ভিত্তি একই থাকলে)।',
        });
      }
      const div = v === 'div';
      return mkS({
        en: `Find the value of ${A} ${div ? '÷' : '−'} ${B}.`, bn: `${A} ${div ? '÷' : '−'} ${B}-এর মান কত?`,
        ans: div ? '1' : '0', wrong: div ? ['0', `${a}/${b}`, `${L} (${a}/${b})`, `${b}/${a}`] : ['1', `${a - b}`, `${L} ${a} − ${L} ${b}`, `${a * b}`],
        steps: [...st, div ? 'সমান দুটি রাশির ভাগফল = 1' : 'সমান দুটি রাশির বিয়োগফল = 0'], trick: 'xˡᵒᵍ ʸ = yˡᵒᵍ ˣ মনে রাখলে এক লাইনে উত্তর।',
      });
    },
  },
  {
    id: 'factlog', lvl: 2, bn: 'লগের ভেতরে উৎপাদক করে সমীকরণ',
    gen() {
      const b = pick([2, 3, 5, 10]);
      if (Math.random() < 0.5) {
        const n = pick([2, 3, 4]); let m; do { m = ri(1, 3); } while (b ** m > 125);
        const k = n * m, x = b ** m;
        return mk({
          en: `If ${lg(b)}[(x^${n + 1} − x^${n})/(x − 1)] = ${k}, find x.`, bn: `${lg(b)}[(x^${n + 1} − x^${n})/(x − 1)] = ${k} হলে x-এর মান কত?`,
          ans: x, wrong: [b ** k, k, b ** (m + 1), b * k],
          steps: [`x^${n + 1} − x^${n} = x^${n}(x − 1)`, `ভেতর = x^${n}(x − 1)/(x − 1) = x^${n}`, `${lg(b)}x^${n} = ${k} → x^${n} = ${b}^${k}`, `x = ${b}^${m} = ${f(x)}`],
          trick: 'লগের ভেতরের ভগ্নাংশ আগে উৎপাদকে ভেঙে কাটাকাটি করো; তারপর লগ খোলো।',
        });
      }
      let k, t; do { k = ri(1, b === 10 ? 2 : b === 5 ? 3 : 6); t = ri(1, 12); } while (b ** k <= 2 * t);
      const x = b ** k - t;
      return mk({
        en: `If ${lg(b)}(x² − ${t * t}) − ${lg(b)}(x − ${t}) = ${k}, find x.`, bn: `${lg(b)}(x² − ${t * t}) − ${lg(b)}(x − ${t}) = ${k} হলে x-এর মান কত?`,
        ans: x, wrong: [b ** k, b ** k + t, k + t],
        steps: ['লগের বিয়োগ = ভাগের লগ', `(x² − ${t * t})/(x − ${t}) = x + ${t}`, `${lg(b)}(x + ${t}) = ${k} → x + ${t} = ${b}^${k} = ${f(b ** k)}`, `x = ${f(x)}`],
        trick: 'a² − b² = (a + b)(a − b) — ভাগ করলে সরল এক-ঘাত সমীকরণ।',
      });
    },
  },
  {
    id: 'ratio3', lvl: 3, bn: 'log x/(b − c) = log y/(c − a) = log z/(a − b)',
    gen() {
      let a, b, c; do { [a, b, c] = [ri(1, 9), ri(1, 9), ri(1, 9)]; } while (new Set([a, b, c]).size < 3);
      const p = b - c, q = c - a, r = a - b, D = (d) => `(${sn(d)})`, K = (d) => (d === 1 ? 'k' : d === -1 ? `${M}k` : `${sn(d)}k`), W = (d) => (d < 0 ? `(${sn(d)})` : `${d}`), v = pick(['xyz', 'abc', 'sum']);
      const ask = v === 'xyz' ? 'xyz' : v === 'abc' ? `x^${a} × y^${b} × z^${c}` : `x^${b + c} × y^${c + a} × z^${a + b}`;
      const coef = v === 'xyz' ? [1, 1, 1] : v === 'abc' ? [a, b, c] : [b + c, c + a, a + b];
      return mkS({
        en: `If (log x)/${D(p)} = (log y)/${D(q)} = (log z)/${D(r)}, find the value of ${ask}.`, bn: `(log x)/${D(p)} = (log y)/${D(q)} = (log z)/${D(r)} হলে ${ask}-এর মান কত?`,
        ans: '1', wrong: ['0', '10', `${M}1`, `${a + b + c}`],
        steps: ['ধরি প্রতিটি ভগ্নাংশ = k', `log x = ${K(p)}, log y = ${K(q)}, log z = ${K(r)}`, `log(${ask}) = (${coef[0]} × ${W(p)} + ${coef[1]} × ${W(q)} + ${coef[2]} × ${W(r)})k`, `= ${coef[0] * p + coef[1] * q + coef[2] * r} × k = 0`, `তাই ${ask} = 10⁰ = 1`],
        trick: 'হরগুলো (b − c), (c − a), (a − b) — যোগফল, a-গুণ যোগফল ও (b + c)-গুণ যোগফল সব 0; উত্তর সবসময় 1।',
      });
    },
  },
];

// wording variety: alternate phrasings of the same question
const VARY = (q) => {
  let m = q.en.match(/^Find the value of (.*)\.$/);
  if (m) q.en = pick([`Find the value of ${m[1]}.`, `Evaluate: ${m[1]}`, `What is the value of ${m[1]}?`]);
  else if ((m = q.en.match(/^((?:If|Given) .*?), find (?:the value of )?(x|log .*|log.*)\.$/))) q.en = pick([`${m[1]}, find ${m[2] === 'x' ? 'x' : `the value of ${m[2]}`}.`, `${m[1]}, then ${m[2]} = ?`, `${m[1]}, what is the value of ${m[2]}?`]);
  return q;
};
types.forEach((t) => { const g = t.gen; t.gen = () => VARY(g()); });

const FIG_LOG = `<svg viewBox="0 0 320 200" role="img" aria-label="y = log₂x-এর লেখচিত্র, (1, 0) ও (2, 1) বিন্দু দিয়ে যায়"><g stroke="currentColor" stroke-width="1.5" fill="none"><path d="M30 120H305"/><path d="M40 190V15"/></g><polyline fill="none" stroke="var(--c)" stroke-width="3" points="47.5,170 49,163.4 55,145 62.5,130.4 70,120 85,105.4 100,95 130,80.4 160,70 220,55.4 280,45"/><g fill="currentColor" font-size="13"><circle cx="70" cy="120" r="4"/><circle cx="100" cy="95" r="4"/><circle cx="160" cy="70" r="4"/><text x="64" y="140">(1, 0)</text><text x="104" y="112">(2, 1)</text><text x="164" y="88">(4, 2)</text><text x="200" y="38" fill="var(--c)">y = log₂x</text><text x="296" y="136">x</text><text x="46" y="24">y</text></g></svg>`;

const lessons = [
  {
    t: 'লগারিদম কী', lvl: 1, drill: ['basic', 'unity'],
    points: [
      'aˣ = N হলে লেখা হয় logₐ N = x। অর্থাৎ "a-কে কত ঘাতে তুললে N হয়"।',
      'ভিত্তি a > 0 এবং a ≠ 1; সংখ্যা N > 0। ঋণাত্মক বা শূন্যের লগ হয় না।',
      'logₐ 1 = 0 (কারণ a⁰ = 1) এবং logₐ a = 1; logₐ(1/aᵏ) = −k।',
      'ভিত্তি লেখা না থাকলে ধরা হয় 10 (common log): log 100 = 2।',
      'লেখচিত্রে log x সবসময় (1, 0) বিন্দু দিয়ে যায়; x < 1 হলে log x ঋণাত্মক।',
    ],
    fig: FIG_LOG,
    formula: ['a^x = N ⇔ logₐ N = x', 'logₐ 1 = 0, logₐ a = 1'],
    exs: [
      { q: 'log₄ 64 = ?', steps: ['4ˣ = 64', '4³ = 64', 'x = 3'] },
      { q: 'log₈ (1/32) = ?', steps: ['8 = 2³, 1/32 = 2⁻⁵', '3x = −5', 'x = −5/3'] },
    ],
  },
  {
    t: 'লগের সূত্র', lvl: 1, drill: ['laws', 'power', 'swap'],
    points: [
      'গুণের লগ = লগের যোগ; ভাগের লগ = লগের বিয়োগ।',
      'ঘাতের লগ: ঘাত সামনে চলে আসে; উল্টোভাবে সামনের সংখ্যা ঘাত হয়ে ভেতরে যায়।',
      'a^(logₐ x) = x — ভিত্তি আর লগের ভিত্তি এক হলে কেটে যায়।',
      'অভেদ: x^(log y) = y^(log x) (একই ভিত্তির লগ হলে) — তাই 3^(log 7) ÷ 7^(log 3) = 1।',
      'log(m + n) ≠ log m + log n — এই সূত্র নেই।',
    ],
    table: [['logₐ(mn)', 'logₐ m + logₐ n'], ['logₐ(m/n)', 'logₐ m − logₐ n'], ['logₐ(mⁿ)', 'n logₐ m'], ['logₐ 1', '0'], ['logₐ a', '1'], ['a^(logₐ x)', 'x']],
    formula: ['logₐ(mn) = logₐ m + logₐ n', 'logₐ(m/n) = logₐ m − logₐ n', 'logₐ(m^n) = n logₐ m'],
    exs: [
      { q: 'log 25 + log 4 = ?', steps: ['= log(25 × 4)', '= log 100', '= 2'] },
      { q: 'log x = log 3 + 2 log 2 − ¾ log 16 হলে x = ?', steps: ['2 log 2 = log 4, ¾ log 16 = log 16^(3/4) = log 8', 'log x = log(3 × 4 ÷ 8)', 'x = 3/2'] },
    ],
  },
  {
    t: 'ভিত্তি পরিবর্তন ও অন্যোন্যক', lvl: 2, drill: ['change', 'recip', 'surdbase', 'baseprod'],
    points: [
      'logₐ b = log b / log a (যেকোনো সাধারণ ভিত্তিতে)।',
      'logₐ b × log_b a = 1, অর্থাৎ 1/logₐ b = log_b a।',
      'logₐ b × log_b c = logₐ c (শৃঙ্খল)।',
      'log_(aᵐ) bⁿ = (n/m) logₐ b। করণী ভিত্তি: √a = a^(1/2), a√a = a^(3/2)।',
      '1/log_p N + 1/log_q N + 1/log_r N = log_N(pqr)।',
    ],
    formula: ['logₐ b = log b / log a', 'log_(a^m) b^n = (n/m) logₐ b', '1/logₐ b = log_b a'],
    exs: [
      { q: 'log₈ 32 = ?', steps: ['8 = 2³, 32 = 2⁵', '= (5/3) log₂ 2', '= 5/3'] },
      { q: '1/log₂ 30 + 1/log₃ 30 + 1/log₅ 30 = ?', steps: ['= log₃₀ 2 + log₃₀ 3 + log₃₀ 5', '= log₃₀ 30', '= 1'] },
      { q: 'log_(√3) 27 = ?', steps: ['√3 = 3^(1/2), 27 = 3³', '= 3 ÷ ½', '= 6'] },
    ],
  },
  {
    t: 'সাধারণ লগ: মান, পূর্ণক, অংশক ও দশমিক', lvl: 2, drill: ['vals', 'express', 'decimal', 'charac'],
    points: [
      'মুখস্থ রাখো: log 2 = 0.3010, log 3 = 0.4771, log 7 = 0.8451।',
      'log 5 = 1 − log 2 = 0.6990; log 4 = 2 log 2; log 6 = log 2 + log 3।',
      'লগের পূর্ণ অংশ = পূর্ণক (characteristic), দশমিক অংশ = অংশক (mantissa)। অংশক সবসময় ধনাত্মক।',
      'N ≥ 1: পূর্ণক = পূর্ণ অংশের অঙ্কসংখ্যা − 1।',
      'N < 1: পূর্ণক = −(দশমিকের পরে শূন্যের সংখ্যা + 1); লেখা হয় বার দিয়ে, যেমন log 0.06 = 2̄.7781 = −1.2219।',
    ],
    table: [['log 2', '0.3010'], ['log 3', '0.4771'], ['log 5', '0.6990'], ['log 7', '0.8451'], ['log 0.2', '1̄.3010 (= −0.6990)']],
    exs: [
      { q: 'log 72 = ? (log 2 = 0.3010, log 3 = 0.4771)', steps: ['72 = 2³ × 3²', '3 × 0.3010 + 2 × 0.4771', '= 0.9030 + 0.9542 = 1.8572'] },
      { q: 'log 0.0006 = ?', steps: ['0.0006 = 6 × 10⁻⁴', 'log 6 − 4 = 0.7781 − 4', '= −3.2219 = 4̄.7781'] },
    ],
  },
  {
    t: 'লগের সমীকরণ', lvl: 2, drill: ['solve', 'sumeq', 'eq', 'factlog'],
    points: [
      'আগে সব লগ এক করো: log A + log B = log(AB)।',
      'তারপর log A = log B ⇒ A = B, অথবা logₐ A = k ⇒ A = aᵏ।',
      'অজানা ভিত্তি: logₓ N = k ⇒ xᵏ = N।',
      'ভিন্ন ভিত্তির লগ (log₂x + log₄x + …) হলে ছোট ভিত্তিতে আনো: log₄x = ½ log₂x।',
      'নেস্টেড লগ বাইরে থেকে খোলো; শেষে উত্তর বসিয়ে দেখো লগের ভেতরের রাশি ধনাত্মক কিনা।',
      'লগের ভেতরে বহুপদী ভগ্নাংশ থাকলে আগে উৎপাদকে ভেঙে কাটো: (x⁴ − x³)/(x − 1) = x³, (x² − 9)/(x − 3) = x + 3।',
    ],
    exs: [
      { q: 'logₓ 4 + logₓ 16 + logₓ 64 = 12 হলে x = ?', steps: ['logₓ(4 × 16 × 64) = logₓ 2¹²', '12 logₓ 2 = 12 → logₓ 2 = 1', 'x = 2'] },
      { q: 'log₂x + log₄x + log₁₆x = 21/4 হলে x = ?', steps: ['log₂x(1 + ½ + ¼) = 21/4', '(7/4) log₂x = 21/4 → log₂x = 3', 'x = 8'] },
    ],
  },
  {
    t: 'অঙ্কের সংখ্যা ও দশমিকের পরে শূন্য', lvl: 3, drill: ['digits', 'expo'],
    points: [
      'aⁿ-এ অঙ্কের সংখ্যা = ⌊n log a⌋ + 1।',
      '(1/a)ⁿ-এ দশমিক বিন্দু ও প্রথম অশূন্য অঙ্কের মাঝে শূন্য = ⌊n log a⌋।',
      'ঋণাত্মক লগ লেখার নিয়ম: −15.05 = 16̄.95 → পূর্ণক −16।',
    ],
    formula: ['Digits in a^n = ⌊n log a⌋ + 1', 'Zeros after decimal in (1/a)^n = ⌊n log a⌋'],
    exs: [
      { q: '2⁵⁰-এ কয়টি অঙ্ক? (log 2 = 0.3010)', steps: ['50 × 0.3010 = 15.05', 'পূর্ণক 15', 'অঙ্কের সংখ্যা = 15 + 1 = 16'] },
      { q: '(1/3)²⁰-এ দশমিকের পরে কয়টি শূন্য? (log 3 = 0.4771)', steps: ['20 × 0.4771 = 9.542', 'log (1/3)²⁰ = −9.542 = 10̄.458', 'শূন্য = 10 − 1 = 9'] },
    ],
  },
  {
    t: 'Advanced PYQ: টেলিস্কোপিং ও শর্তযুক্ত লগ', lvl: 3, drill: ['logsum', 'symm', 'logprod', 'ratio3'],
    points: [
      'log(1 + 1/1) + log(1 + 1/2) + … + log(1 + 1/n) = log(n + 1) — গুণফল টেলিস্কোপিং।',
      'log[(a + b)/k] = ½(log a + log b) ⇒ (a + b)² = k²ab ⇒ a/b + b/a = k² − 2।',
      'দ্বিঘাত লগ সমীকরণে দুটি মূল এলে যেটায় লগের ভেতর ঋণাত্মক/শূন্য হয় সেটা বাদ।',
      'logₐ x = m, logₓ y = n ⇒ logₐ y = mn।',
      '(log₂ 24)/(log₉₆ 2) ধরনের: 1/log_N 2 = log₂ N; প্রতিটিকে t + k (t = log₂ 3) লিখে বিস্তার করলে t কেটে যায়।',
      'log x/(b − c) = log y/(c − a) = log z/(a − b) হলে xyz = 1, xᵃyᵇzᶜ = 1, x^(b + c)y^(c + a)z^(a + b) = 1।',
    ],
    formula: ['Σ log(1 + 1/r), r = 1..n = log(n + 1)', 'log((a + b)/k) = ½(log a + log b) ⇒ a/b + b/a = k² − 2'],
    exs: [
      { q: 'log[(a + b)/3] = ½(log a + log b) হলে a/b + b/a = ?', steps: ['(a + b)/3 = √(ab)', '(a + b)² = 9ab → a² + b² = 7ab', 'a/b + b/a = 7'] },
      { q: 'log(x + 3) + log(x − 3) = log 16 হলে x = ?', steps: ['log(x² − 9) = log 16', 'x² = 25 → x = ±5', 'x − 3 > 0 লাগবে, তাই x = 5'] },
    ],
  },
];

const calcs = [
  {
    id: 'logb', name: 'logₐ N-এর মান', fields: [{ k: 'b', l: 'ভিত্তি (a)', d: 8 }, { k: 'n', l: 'সংখ্যা (N)', d: 32 }],
    run: ({ b, n }) => {
      if (!(b > 0) || b === 1 || !(n > 0)) return null;
      const v = Math.log(n) / Math.log(b);
      let exact = null;
      for (let q = 1; q <= 12 && !exact; q++) { const p = Math.round(v * q); if (Math.abs(v * q - p) < 1e-9) exact = fr(p, q); }
      return { ans: exact ? `${exact}${exact.includes('/') ? ` ≈ ${f(v)}` : ''}` : `≈ ${f(v)}`, steps: [`ধরি ${lg(b)}${f(n)} = x, তাহলে ${f(b)}^x = ${f(n)}`, `ভিত্তি পরিবর্তন: x = log ${f(n)} / log ${f(b)}`, `= ${Math.log10(n).toFixed(4)} / ${Math.log10(b).toFixed(4)}`, exact ? `= ${exact}` : `≈ ${v.toFixed(4)}`] };
    },
  },
  {
    id: 'digits', name: 'aⁿ-এ অঙ্কের সংখ্যা', fields: [{ k: 'a', l: 'ভিত্তি (a)', d: 2 }, { k: 'n', l: 'ঘাত (n)', d: 50 }],
    run: ({ a, n }) => {
      if (!Number.isInteger(a) || !Number.isInteger(n) || a < 2 || n < 1 || n > 5000) return null;
      const L = Math.log10(a), D = (BigInt(a) ** BigInt(n)).toString().length;
      return { ans: `${D}টি অঙ্ক`, steps: [`log ${a} ≈ ${L.toFixed(4)}`, `log ${a}^${n} = ${n} × ${L.toFixed(4)} ≈ ${(n * L).toFixed(4)}`, `পূর্ণক = ${D - 1}`, `অঙ্কের সংখ্যা = ${D - 1} + 1 = ${D}`] };
    },
  },
  {
    id: 'char', name: 'log N-এর পূর্ণক', fields: [{ k: 'n', l: 'সংখ্যা (N)', d: 0.00456 }],
    run: ({ n }) => {
      if (!(n > 0)) return null;
      const c = Math.floor(Math.log10(n) + 1e-12);
      return { ans: `পূর্ণক = ${sn(c)}`, steps: [`10^${sn(c)} ≤ ${n} < 10^${sn(c + 1)}`, n >= 1 ? `পূর্ণ অংশে ${c + 1}টি অঙ্ক → পূর্ণক ${c + 1} − 1 = ${c}` : `দশমিকের পরে ${-c - 1}টি শূন্য → পূর্ণক −(${-c - 1} + 1) = ${sn(c)}`, `log ${n} ≈ ${Math.log10(n).toFixed(4).replace('-', M)}`] };
    },
  },
  {
    id: 'logtab', name: 'log 2, 3, 5, 7 দিয়ে log N (দশমিক সহ)', fields: [{ k: 'n', l: 'সংখ্যা (যেমন 0.0006, 72, 1.25)', d: '0.0006', text: true }],
    run: ({ n }) => {
      const s = String(n).trim();
      if (!/^\d+(\.\d+)?$/.test(s) || +s <= 0) return null;
      const k = (s.split('.')[1] || '').length, I = Math.round(+s * 10 ** k);
      if (!Number.isSafeInteger(I) || I < 1) return null;
      let x = I, z = 0; while (x % 10 === 0) { x /= 10; z++; }
      const ex = [2, 3, 5, 7].map((p) => { let e = 0; while (x % p === 0) { x /= p; e++; } return [p, e]; });
      if (x !== 1) return null;
      const V = { 2: L2, 3: L3, 5: L5, 7: L7 }, tot = ex.reduce((t, [p, e]) => t + e * V[p], 0) + (z - k) * 10000, ch = Math.floor(tot / 10000), mant = tot - ch * 10000;
      return { ans: `log ${s} ≈ ${d4(tot)}${ch < 0 ? ` = ${-ch}̄.${String(mant).padStart(4, '0')}` : ''}`, steps: [`${s} = ${ex.filter(([, e]) => e).map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join(' × ') || '1'} × 10^${sn(z - k)}`, `log = ${ex.filter(([, e]) => e).map(([p, e]) => `${e} × ${d4(V[p])}`).join(' + ') || '0'} ${z - k >= 0 ? '+' : '−'} ${Math.abs(z - k)}`, `= ${d4(tot)}`, `পূর্ণক ${sn(ch)}, অংশক 0.${String(mant).padStart(4, '0')}`] };
    },
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'লগ হলো ঘাতের উল্টো প্রশ্ন: logₐ N = x মানে aˣ = N — "a-কে কত ঘাতে তুললে N হয়?"',
    'তাই প্রতিটি লগের প্রশ্নকে ঘাতে বদলে ভাবা যায়; ঘাতের নিয়ম (গুণে যোগ, ভাগে বিয়োগ, ঘাতের ঘাতে গুণ) থেকেই লগের সব সূত্র।',
    'ভিত্তি a > 0, a ≠ 1; লগের ভেতরের সংখ্যা সবসময় ধনাত্মক — সমীকরণের উত্তরে এই শর্ত যাচাই করতেই হয়।',
    'log(mn) = log m + log n, log(m/n) = log m − log n, log mⁿ = n log m — শুধু গুণ, ভাগ, ঘাত; যোগ-বিয়োগের লগের কোনো সূত্র নেই।',
    'ভিত্তি পরিবর্তন: logₐ b = log b / log a। এর থেকে আসে logₐ b × log_b a = 1 ও শৃঙ্খল logₐ b × log_b c = logₐ c।',
    'ভিত্তি ও সংখ্যা দুটোকেই একই মৌলিকের ঘাতে লিখলে: log_(aᵐ) aⁿ = n/m।',
    'ভিত্তি না লেখা থাকলে 10 (common log)। log 2 = 0.3010, log 3 = 0.4771, log 7 = 0.8451, log 5 = 1 − log 2।',
    'common log-এর পূর্ণ অংশ (characteristic) বলে সংখ্যাটা কত বড় — অঙ্কের সংখ্যা ও দশমিকের পরের শূন্য গোনার চাবি।',
    'লগের সমীকরণ: সব লগ এক করে log A = log B বা logₐ A = k বানাও, তারপর লগ সরিয়ে সাধারণ সমীকরণ।',
    'কঠিন PYQ-তে একটা অজানা লগ (যেমন log₂ 3) কে t ধরলে প্রায়ই সেটা কেটে যায় — এটাই মূল কৌশল।',
  ],
  patterns: [
    P('সংজ্ঞা থেকে সরাসরি মান', 'দেখলেই বুঝবে: logₐ N, যেখানে a ও N একই সংখ্যার ঘাত।', ['a ও N-কে একই মৌলিকের ঘাতে লেখো', 'logₐ N = (N-এর ঘাত)/(a-এর ঘাত)'], { q: 'log₂₇ 9 = ?', steps: ['27 = 3³, 9 = 3²', '= 2/3'] }, ['basic'], 'log_(aᵐ) aⁿ = n/m'),
    P('ভগ্নাংশ/উল্টো সংখ্যার লগ', 'দেখলেই বুঝবে: logₐ(1/N) বা log₀.₁ ধরনের।', ['1/N = N^(−1)', 'উত্তর ঋণাত্মক হবে'], { q: 'log₄ (1/64) = ?', steps: ['1/64 = 4^(−3)', '= −3'] }, ['basic'], undefined, 'চিহ্ন বাদ দিয়ে 3 লেখা।'),
    P('logₐ 1 = 0, logₐ a = 1 মিশ্রণ', 'দেখলেই বুঝবে: কয়েকটি ছোট লগের যোগ, কোনোটা log 1 বা log a।', ['প্রতিটি আলাদা মান বের করো', 'logₐ 1 = 0, logₐ a = 1'], { q: 'log₅ 125 + log₇ 1 + log₃ 3 = ?', steps: ['3 + 0 + 1', '= 4'] }, ['unity']),
    P('গুণ-ভাগের সূত্র দিয়ে এক লগ', 'দেখলেই বুঝবে: একই ভিত্তির কয়েকটা লগ যোগ-বিয়োগ।', ['যোগ → ভেতরে গুণ, বিয়োগ → ভেতরে ভাগ', 'ফলটা ভিত্তির পূর্ণ ঘাত হয়'], { q: 'log 50 + log 20 − log 10 = ?', steps: ['= log(50 × 20 ÷ 10)', '= log 100', '= 2'] }, ['laws']),
    P('সামনের সংখ্যা ঘাতে তুলে x নির্ণয়', 'দেখলেই বুঝবে: log x = 2 log 3 + log 4 − ½ log 36।', ['k log m = log mᵏ', 'সব এক লগে আনো', 'x = ভেতরের মান'], { q: 'log x = 2 log 3 + log 4 − ½ log 36 হলে x = ?', steps: ['= log 9 + log 4 − log 6', '= log(9 × 4 ÷ 6) = log 6', 'x = 6'] }, ['laws', 'symm']),
    P('a^(logₐ x) = x', 'দেখলেই বুঝবে: ঘাতে লগ, আর লগের ভিত্তি মূল ভিত্তির সাথে মেলে।', ['ভিত্তিকে লগের ভিত্তির ঘাতে লেখো', 'ঘাত লগের ভেতরে পাঠাও', 'a^(logₐ y) = y'], { q: '25^(log₅ 3) = ?', steps: ['25 = 5²', '5^(2 log₅ 3) = 5^(log₅ 9)', '= 9'] }, ['power'], 'a^(logₐ x) = x'),
    P('x^(log y) = y^(log x) অভেদ', 'দেখলেই বুঝবে: 3^(log 7) ÷ 7^(log 3) বা বিয়োগ।', ['দুই রাশির log নাও', 'দুটোরই log = log x × log y', 'রাশি দুটি সমান'], { q: '3^(log 7) − 7^(log 3) = ?', steps: ['log(3^(log 7)) = log 7 × log 3', 'log(7^(log 3)) = log 3 × log 7', 'সমান, তাই বিয়োগ = 0'] }, ['swap']),
    P('ভিত্তি পরিবর্তনের শৃঙ্খল', 'দেখলেই বুঝবে: log₃ 5 × log₅ 7 × log₇ 81 — একটার সংখ্যা পরেরটার ভিত্তি।', ['logₐ b × log_b c = logₐ c', 'শেষে প্রথম ভিত্তি ও শেষ সংখ্যা থাকে'], { q: 'log₃ 5 × log₅ 7 × log₇ 81 = ?', steps: ['= log₃ 81', '= 4'] }, ['change']),
    P('করণী/ঘাত ভিত্তি', 'দেখলেই বুঝবে: log_(√2) 8, log₁₆ 8, log₄₉ (1/7)।', ['ভিত্তি ও সংখ্যা দুটোকে একই মৌলিকের ঘাতে লেখো (√2 = 2^(1/2))', 'ঘাতের ভাগফল নাও'], { q: 'log_(√2) 8 = ?', steps: ['√2 = 2^(1/2), 8 = 2³', '= 3 ÷ ½', '= 6'] }, ['surdbase']),
    P('logₐ b = p দেওয়া, log_(aᵐ) bⁿ চাই', 'দেখলেই বুঝবে: "If log₃ 7 = p, find log₂₇ 49"।', ['log_(aᵐ) bⁿ = (n/m) logₐ b', 'p বসাও'], { q: 'log₃ 7 = p হলে log₂₇ 49 = ?', steps: ['27 = 3³, 49 = 7²', '= (2/3) log₃ 7', '= 2p/3'] }, ['baseprod']),
    P('অন্যোন্যক লগের যোগ', 'দেখলেই বুঝবে: 1/log₄ 60 + 1/log₃ 60 + 1/log₅ 60।', ['1/logₐ N = log_N a', 'যোগ → log_N(গুণফল)', 'গুণফল N-এর ঘাত কিনা দেখো'], { q: '1/log₄ 60 + 1/log₃ 60 + 1/log₅ 60 = ?', steps: ['= log₆₀ 4 + log₆₀ 3 + log₆₀ 5', '= log₆₀ 60', '= 1'] }, ['recip'], '1/logₐ N = log_N a'),
    P('অন্যোন্যক যোগ 2 থেকে n পর্যন্ত', 'দেখলেই বুঝবে: 1/log₂ N + 1/log₃ N + … + 1/log₁₀₀ N।', ['প্রতিটি = log_N k', 'যোগ = log_N(2 × 3 × … × 100) = log_N(100!)'], { q: '1/log₂ N + 1/log₃ N + … + 1/log₁₀₀ N = ?', steps: ['= log_N 2 + log_N 3 + … + log_N 100', '= log_N (100!)', '= 1/log_(100!) N'] }, ['recip']),
    P('log 2, log 3 দিয়ে মান', 'দেখলেই বুঝবে: "log 2 = 0.3010, log 3 = 0.4771 হলে log 48 = ?"।', ['সংখ্যাকে 2, 3, 5, 10-এর গুণফলে ভাঙো', 'প্রতিটির লগ যোগ (ঘাত সামনে)'], { q: 'log 48 = ? (log 2 = 0.3010, log 3 = 0.4771)', steps: ['48 = 2⁴ × 3', '4 × 0.3010 + 0.4771', '= 1.6811'] }, ['vals'], 'log 5 = 1 − log 2 = 0.6990'),
    P('log 2 = x, log 3 = y দিয়ে প্রকাশ', 'দেখলেই বুঝবে: উত্তর x, y-এর রাশি।', ['সংখ্যাকে 2ᵃ3ᵇ10ᶜ আকারে লেখো (5 = 10/2)', 'উত্তর ax + by + c'], { q: 'log 2 = x, log 3 = y হলে log 0.06 = ?', steps: ['0.06 = 6 × 10⁻²', 'log 6 − 2', '= x + y − 2'] }, ['express'], undefined, 'log 5-কে নতুন অজানা ভাবা; আসলে log 5 = 1 − x।'),
    P('দশমিক সংখ্যার লগ ও বার চিহ্ন', 'দেখলেই বুঝবে: log 0.003, log 0.0006 — 1-এর ছোট সংখ্যা।', ['সংখ্যা = k × 10⁻ⁿ', 'log = log k − n (ঋণাত্মক)', 'বার রূপ: পূর্ণক ঋণাত্মক, অংশক ধনাত্মক'], { q: 'log 0.003 = ? (log 3 = 0.4771)', steps: ['0.003 = 3 × 10⁻³', '0.4771 − 3 = −2.5229', '= 3̄.4771'] }, ['decimal']),
    P('পূর্ণক (characteristic)', 'দেখলেই বুঝবে: "characteristic of log 0.00052 / log 4567.8"।', ['N ≥ 1: পূর্ণ অংশের অঙ্কসংখ্যা − 1', 'N < 1: −(দশমিকের পরের শূন্য + 1)'], { q: 'log 0.00052-এর পূর্ণক কত?', steps: ['দশমিকের পরে 3টি শূন্য', 'পূর্ণক = −(3 + 1)', '= −4 (4̄)'] }, ['charac']),
    P('সরল লগ সমীকরণ ও অজানা ভিত্তি', 'দেখলেই বুঝবে: logₐ(x − 2) = 2 বা logₓ 243 = 5।', ['logₐ A = k ⇒ A = aᵏ', 'logₓ N = k ⇒ xᵏ = N'], { q: 'logₓ 243 = 5 হলে x = ?', steps: ['x⁵ = 243 = 3⁵', 'x = 3'] }, ['solve']),
    P('নেস্টেড লগ সমীকরণ', 'দেখলেই বুঝবে: log₂[log₃(log₂ x)] = 1।', ['বাইরে থেকে একেকটা লগ খোলো', 'log = 0 ⇒ ভেতরে 1; log = k ⇒ ভেতরে ভিত্তিᵏ'], { q: 'log₂[log₃(log₂ x)] = 1 হলে x = ?', steps: ['log₃(log₂ x) = 2', 'log₂ x = 9', 'x = 2⁹ = 512'] }, ['logsum', 'solve']),
    P('অজানা ভিত্তির লগের যোগ', 'দেখলেই বুঝবে: logₓ 2 + logₓ 8 + logₓ 32 = 9।', ['এক লগে আনো: logₓ(গুণফল)', 'গুণফল = 2ᵏ', 'k logₓ 2 = মান → x'], { q: 'logₓ 2 + logₓ 8 + logₓ 32 = 9 হলে x = ?', steps: ['logₓ 2⁹ = 9', 'logₓ 2 = 1', 'x = 2'] }, ['sumeq']),
    P('ভিন্ন ভিত্তি (একই মৌলিকের ঘাত)', 'দেখলেই বুঝবে: log₃x + log₉x + log₈₁x = 7।', ['সব ছোট ভিত্তিতে আনো: log₉x = ½ log₃x', 'সহগ যোগ করো', 'log₃x বের করে x'], { q: 'log₃x + log₉x + log₈₁x = 7 হলে x = ?', steps: ['(1 + ½ + ¼) log₃x = 7', '(7/4) log₃x = 7 → log₃x = 4', 'x = 81'] }, ['sumeq']),
    P('দ্বিঘাত লগ সমীকরণ (মূল বাছাই)', 'দেখলেই বুঝবে: log(x + 4) + log(x − 4) = log 20।', ['এক লগে আনো: log(x² − 16)', 'x² − 16 = 20', 'যে মূলে লগের ভেতর ঋণাত্মক, সেটা বাদ'], { q: 'log(x + 4) + log(x − 4) = log 20 হলে x = ?', steps: ['x² − 16 = 20', 'x = ±6', 'x − 4 > 0 → x = 6'] }, ['eq'], undefined, 'দুটো মূলই উত্তর ধরা।'),
    P('ভেতরে উৎপাদক করে সরল', 'দেখলেই বুঝবে: log₂[(x³ − x²)/(x − 1)] = 6 বা log(x² − 9) − log(x − 3) = 1।', ['ভেতরের রাশি উৎপাদকে ভাঙো ও কাটো', 'তারপর লগ সরাও'], { q: 'log(x² − 9) − log(x − 3) = 1 হলে x = ?', steps: ['log[(x² − 9)/(x − 3)] = log(x + 3)', 'x + 3 = 10', 'x = 7'] }, ['factlog']),
    P('টেলিস্কোপিং লগ যোগফল', 'দেখলেই বুঝবে: log(1 + 1/1) + log(1 + 1/2) + … + log(1 + 1/n)।', ['1 + 1/r = (r + 1)/r', 'যোগ = লগের ভেতরে গুণফল', 'গুণফল কেটে থাকে (n + 1)'], { q: 'log(1 + 1/1) + log(1 + 1/2) + … + log(1 + 1/99) = ?', steps: ['= log(2/1 × 3/2 × … × 100/99)', '= log 100', '= 2'] }, ['logsum'], 'Σ log(1 + 1/r) = log(n + 1)'),
    P('অঙ্কের সংখ্যা', 'দেখলেই বুঝবে: "number of digits in 3⁴⁰"।', ['n log a হিসাব করো', 'পূর্ণ অংশ + 1'], { q: '3⁴⁰-এ কয়টি অঙ্ক? (log 3 = 0.4771)', steps: ['40 × 0.4771 = 19.084', 'পূর্ণ অংশ 19', 'অঙ্ক = 20'] }, ['digits'], 'Digits in aⁿ = ⌊n log a⌋ + 1'),
    P('5ⁿ বা 6ⁿ-এর অঙ্ক (log 5 = 1 − log 2)', 'দেখলেই বুঝবে: শুধু log 2 দেওয়া, অথচ 5²⁰-এর অঙ্ক চাই।', ['log 5 = 1 − 0.3010 = 0.6990', 'n log 5 → পূর্ণ অংশ + 1'], { q: '5²⁰-এ কয়টি অঙ্ক? (log 2 = 0.3010)', steps: ['20 × 0.6990 = 13.98', 'পূর্ণ অংশ 13', 'অঙ্ক = 14'] }, ['digits']),
    P('দশমিকের পরে শূন্যের সংখ্যা', 'দেখলেই বুঝবে: (1/2)³⁰ বা 2⁻³⁰-এ দশমিকের পরে কয়টি শূন্য।', ['n log a হিসাব', 'শূন্য = পূর্ণ অংশ (পূর্ণসংখ্যা না হলে)'], { q: '(1/2)³⁰-এ দশমিকের পরে প্রথম অশূন্য অঙ্কের আগে কয়টি শূন্য? (log 2 = 0.3010)', steps: ['30 × 0.3010 = 9.03', 'log = −9.03 = 10̄.97', 'শূন্য = 9'] }, ['expo']),
    P('ভিন্ন ভিত্তির লগের আসন্ন মান', 'দেখলেই বুঝবে: log₈ 5 বা log₉ 4, সাথে log 2, log 3 দেওয়া।', ['logₐ b = log b/log a', 'মান বসিয়ে ভাগ'], { q: 'log₈ 5 ≈ ? (log 2 = 0.3010)', steps: ['= log 5/log 8 = 0.6990/0.9030', '≈ 0.774'] }, ['expo']),
    P('log((a + b)/k) = ½(log a + log b)', 'দেখলেই বুঝবে: যোগফলের লগ = লগের গড়; a/b + b/a বা a² + b² চাওয়া।', ['½(log a + log b) = log √(ab)', '(a + b)/k = √(ab) → (a + b)² = k²ab', 'a² + b² = (k² − 2)ab'], { q: 'log((a + b)/4) = ½(log a + log b) হলে a/b + b/a = ?', steps: ['(a + b)² = 16ab', 'a² + b² = 14ab', 'a/b + b/a = 14'] }, ['symm'], 'a/b + b/a = k² − 2'),
    P('উল্টো দিক: a² + b² = mab থেকে লগ সম্পর্ক', 'দেখলেই বুঝবে: "a² + b² = 7ab হলে log((a + b)/3) = ?"', ['দুই পাশে 2ab যোগ: (a + b)² = (m + 2)ab', 'k = √(m + 2)', 'log((a + b)/k) = ½(log a + log b)'], { q: 'a² + b² = 7ab হলে log((a + b)/3) = ?', steps: ['(a + b)² = 9ab', '(a + b)/3 = √(ab)', '= ½(log a + log b)'] }, ['symm']),
    P('যোগের লগ = গড় হলে x = y', 'দেখলেই বুঝবে: log((x + y)/2) = ½(log x + log y)।', ['(x + y)/2 = √(xy)', '(√x − √y)² = 0', 'x = y'], { q: 'log((x + y)/2) = ½(log x + log y) হলে x : y = ?', steps: ['x + y = 2√(xy)', '(√x − √y)² = 0', 'x : y = 1 : 1'] }, ['symm']),
    P('লগের গুণফলের বিয়োগ', 'দেখলেই বুঝবে: (log₂ 12)/(log₄₈ 2) − (log₂ 6)/(log₉₆ 2) — সংখ্যাগুলো 2ᵏ × 3।', ['1/log_N 2 = log₂ N', 't = log₂ 3 ধরো; প্রতিটি লগ = t + k', 'বিস্তারে t কাটে, থাকে pq − rs'], { q: '(log₂ 12)/(log₄₈ 2) − (log₂ 6)/(log₉₆ 2) = ?', steps: ['(t + 2)(t + 4) − (t + 1)(t + 5)', '= (6 − 6)t + 8 − 5', '= 3'] }, ['logprod']),
    P('log x/(b − c) = log y/(c − a) = log z/(a − b)', 'দেখলেই বুঝবে: তিনটি লগের সমান অনুপাত, হরগুলোর যোগফল 0।', ['প্রতিটি = k ধরো', 'চাওয়া রাশির লগ = (সহগ × হর)-এর যোগ × k', 'যোগফল 0 → রাশি = 1'], { q: 'log x/2 = log y/3 = log z/(−5) হলে xyz = ?', steps: ['log x = 2k, log y = 3k, log z = −5k', 'log(xyz) = 0', 'xyz = 1'] }, ['ratio3'], 'xyz = 1, xᵃyᵇzᶜ = 1, x^(b + c)y^(c + a)z^(a + b) = 1'),
    P('logₐ x = m, logₓ y = n', 'দেখলেই বুঝবে: দুটো লগ দেওয়া, একটার সংখ্যা অন্যটার ভিত্তি।', ['শৃঙ্খল: logₐ y = logₐ x × logₓ y = mn', 'y = a^(mn)'], { q: 'log₂ x = 3 এবং logₓ y = 2 হলে y = ?', steps: ['log₂ y = 3 × 2 = 6', 'y = 2⁶', '= 64'] }, ['change']),
  ],
  mistakes: [
    'log(m + n) = log m + log n লেখা — এমন কোনো সূত্র নেই।',
    'log m / log n = log(m/n) ভাবা; আসলে log m / log n = logₙ m।',
    'ঋণাত্মক লগে অংশক ঋণাত্মক রেখে বার রূপ লেখা — অংশক সবসময় ধনাত্মক রাখতে হয়।',
    'দ্বিঘাত লগ সমীকরণে লগের ভেতরকে ঋণাত্মক করে এমন মূল বাদ না দেওয়া।',
    'অঙ্কের সংখ্যায় +1 ভুলে যাওয়া; দশমিকের পরের শূন্যে +1 করে ফেলা।',
    'log 5-কে আলাদা মুখস্থ মান ভাবা — log 5 = 1 − log 2।',
    'log_(aᵐ) bⁿ-এ n/m উল্টে m/n লেখা।',
    'ভিত্তি লেখা না থাকলে e ধরে নেওয়া — SSC-তে ভিত্তি 10।',
    'logₐ 1 = 1 লেখা (আসলে 0) এবং logₐ a = 0 লেখা (আসলে 1)।',
  ],
  revise: [
    'logₐ N = x ⇔ aˣ = N',
    'logₐ 1 = 0, logₐ a = 1, a^(logₐ x) = x',
    'log(mn) = log m + log n, log(m/n) = log m − log n, log mⁿ = n log m',
    'logₐ b = log b / log a; logₐ b × log_b a = 1',
    'logₐ b × log_b c × log_c d = logₐ d',
    'log_(aᵐ) bⁿ = (n/m) logₐ b',
    '1/logₐ N + 1/log_b N = log_N(ab)',
    'x^(log y) = y^(log x)',
    'log 2 = 0.3010, log 3 = 0.4771, log 5 = 0.6990, log 7 = 0.8451',
    'Characteristic: N ≥ 1 → (digits − 1); N < 1 → −(zeros after decimal + 1)',
    'Digits in aⁿ = ⌊n log a⌋ + 1',
    'Zeros after decimal in (1/a)ⁿ = ⌊n log a⌋',
    'Σ log(1 + 1/r) (r = 1 to n) = log(n + 1)',
    'log((a + b)/k) = ½(log a + log b) ⇒ a/b + b/a = k² − 2',
    'log x/(b − c) = log y/(c − a) = log z/(a − b) ⇒ xyz = 1',
    'Log equation: check every root keeps arguments > 0',
  ],
};

export default { id: 'log', icon: 'log', en: 'Logarithms', bn: 'লগারিদম', color: '#0e7490', types, lessons, calcs, notes };
