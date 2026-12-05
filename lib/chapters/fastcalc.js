import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';

// Column method: cs = column values left → right (each one place value). Returns the final number as a string.
const cols = (cs) => {
  let carry = 0;
  const out = [];
  for (let i = cs.length - 1; i >= 0; i--) {
    const v = cs[i] + carry;
    if (i === 0) out.unshift(String(v));
    else { out.unshift(String(v % 10)); carry = Math.floor(v / 10); }
  }
  return out.join('');
};
// same columns written without carrying (typical slip)
const noCarry = (cs) => Number(cs.map((c, i) => (i === 0 ? String(c) : String(c % 10))).join(''));
const digits = (n) => String(n).split('').map(Number);
const dr = (n) => { let s = Math.abs(n); while (s > 9) s = digits(s).reduce((a, b) => a + b, 0); return s; }; // digital root (9 for multiples of 9)
const sgn = (n) => (n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`);
const P = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));
const T = (a) => pick(a);

// percentage ↔ fraction table: [label, p, q]
const FR = [
  ['50%', 1, 2], ['33⅓%', 1, 3], ['66⅔%', 2, 3], ['25%', 1, 4], ['75%', 3, 4], ['20%', 1, 5], ['40%', 2, 5], ['60%', 3, 5], ['80%', 4, 5],
  ['16⅔%', 1, 6], ['83⅓%', 5, 6], ['14 2/7%', 1, 7], ['28 4/7%', 2, 7], ['42 6/7%', 3, 7], ['57 1/7%', 4, 7], ['71 3/7%', 5, 7], ['85 5/7%', 6, 7],
  ['12.5%', 1, 8], ['37.5%', 3, 8], ['62.5%', 5, 8], ['87.5%', 7, 8], ['11 1/9%', 1, 9], ['22 2/9%', 2, 9], ['44 4/9%', 4, 9], ['55 5/9%', 5, 9], ['77 7/9%', 7, 9],
  ['9 1/11%', 1, 11], ['18 2/11%', 2, 11], ['27 3/11%', 3, 11], ['45 5/11%', 5, 11], ['8⅓%', 1, 12], ['41⅔%', 5, 12], ['58⅓%', 7, 12], ['6⅔%', 1, 15],
  ['6¼%', 1, 16], ['31¼%', 5, 16], ['5%', 1, 20], ['4%', 1, 25],
];
const fr = (x) => `${x[1]}/${x[2]}`;
const nearFr = (x) => FR.filter((y) => y !== x && y[1] / y[2] !== x[1] / x[2]).sort((a, b) => Math.abs(a[1] / a[2] - x[1] / x[2]) - Math.abs(b[1] / b[2] - x[1] / x[2]));
const pctS = (v) => `${f(v)}%`;
const ap = (x, big) => { const d = pick([-1, 1]) * ri(1, 4) * (big ? 0.05 : 0.01); return (x + d).toFixed(2); };

// Round 5: full worked explanation in the fixed 📌 🎯 💡 ✏️ ✅ 🔍 ⚠️ (⚡) structure.
const X = (o) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${o.g}`,
  `🎯 আমাদের বের করতে হবে: ${o.f}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${o.r}`,
  ...o.s.map((x, i) => `✏️ ধাপ ${i + 1}: ${x}`),
  `✅ উত্তর: ${o.a}`,
  `🔍 মিলিয়ে দেখি: ${o.c}`,
  `⚠️ সাধারণ ভুল: ${o.m}`,
  ...(o.q ? [`⚡ দ্রুত উপায়: ${o.q}`] : []),
];
// Column-by-column carrying, explained (cs = column values left → right).
const carrySteps = (cs) => {
  const out = [];
  let carry = 0;
  for (let i = cs.length - 1, k = 1; i >= 0; i--, k++) {
    const v = cs[i] + carry, head = carry ? `${cs[i]} + আগের carry ${carry} = ${v}` : `${v}`;
    if (i === 0) out.push(`সবচেয়ে বাঁয়ের কলাম: ${head} — এটা পুরোটাই লিখে দিই, কারণ এর বাঁয়ে আর কোনো কলাম নেই।`);
    else {
      const keep = v % 10, c = Math.floor(v / 10);
      out.push(`ডান থেকে ${k} নম্বর কলাম: ${head} → এই ঘরে শুধু ${keep} রাখি${c ? `, বাকি ${c} carry হয়ে বাঁয়ের কলামে যায় (এক ঘরে একটাই অঙ্ক বসতে পারে)` : ', কোনো carry নেই'}।`);
      carry = c;
    }
  }
  return out;
};
const pad = (n, w) => String(n).padStart(w, '0');
const absF = (n) => f(Math.abs(n));
const pm = (n) => (n < 0 ? '−' : '+');

const types = [
  {
    id: 'm11', lvl: 1, bn: '11 দিয়ে গুণ',
    gen() {
      const N = pick([ri(12, 99), ri(101, 999), ri(1001, 9999)]), d = digits(N);
      const C = [d[0], ...d.slice(0, -1).map((x, i) => x + d[i + 1]), d[d.length - 1]], ans = N * 11;
      return mk({
        en: T([`Find ${N} × 11.`, `Evaluate ${N} × 11 mentally.`, `What is 11 times ${N}?`]), bn: `${N} × 11 = ?`,
        ans, wrong: [noCarry(C), N * 10 + (N % 10), ans + 100],
        steps: [`দুই প্রান্তে ${d[0]} ও ${d[d.length - 1]}, মাঝে পাশাপাশি অঙ্কের যোগফল`, `কলাম: ${C.join(' | ')}`, `ডান থেকে carry নিয়ে = ${cols(C)}`, `যাচাই: ${N} × 10 + ${N} = ${f(ans)}`],
        trick: 'মাঝের কোনো যোগফল 9-এর বেশি হলে এক অঙ্ক রেখে 1 বাঁ দিকে carry করো — এটাই ভুলের জায়গা।',
        explain: X({
          g: `সংখ্যাটি ${N} (${d.length} অঙ্কের), একে 11 দিয়ে গুণ করতে হবে।`,
          f: `${N} × 11-এর মান।`,
          r: `11 = 10 + 1, তাই N × 11 = N × 10 + N। N × 10 মানে অঙ্কগুলো এক ঘর বাঁয়ে সরে যায়; তার নিচে N লিখে যোগ করলে প্রতিটি ঘরে পাশাপাশি দুটি অঙ্ক যোগ হয়। তাই উত্তরের দুই প্রান্তে N-এর প্রথম ও শেষ অঙ্ক, আর মাঝে পাশাপাশি অঙ্কের যোগফল বসে।`,
          s: [
            `${N}-এর অঙ্কগুলো আলাদা করি: ${d.join(', ')}।`,
            `দুই প্রান্ত: সবচেয়ে বাঁয়ে প্রথম অঙ্ক ${d[0]}, সবচেয়ে ডানে শেষ অঙ্ক ${d[d.length - 1]}।`,
            `মাঝের ঘরগুলোতে পাশাপাশি দুটি অঙ্কের যোগ: ${d.slice(0, -1).map((x, i) => `${x} + ${d[i + 1]} = ${x + d[i + 1]}`).join(', ')}।`,
            `কলামগুলো সাজাই: ${C.join(' | ')}।`,
            ...carrySteps(C),
            `সব ঘর পাশাপাশি পড়লে ${N} × 11 = ${f(ans)}।`,
          ],
          a: f(ans),
          c: `${N} × 10 = ${f(N * 10)}, তার সাথে ${N} যোগ করলে ${f(N * 10)} + ${f(N)} = ${f(ans)} ✓`,
          m: C.slice(1).some((v) => v > 9)
            ? `carry না দিয়ে যোগফলগুলো পাশাপাশি লিখে ফেলা (${f(noCarry(C))}) — ভুল, কারণ কোনো কলামে 10 বা তার বেশি হলে সেই ঘরে একটাই অঙ্ক থাকে, বাকিটা বাঁয়ের ঘরে যোগ হয়।`
            : `শুধু শেষ অঙ্ক যোগ করে ${N}0 + ${N % 10} = ${f(N * 10 + (N % 10))} লেখা — ভুল, কারণ × 11 মানে পুরো ${N} যোগ করতে হয়, শুধু একক অঙ্ক নয়।`,
          q: 'প্রান্তের দুটি অঙ্ক বসিয়ে মাঝে পাশাপাশি অঙ্কের যোগফল লেখো, ডান থেকে carry দাও।',
        }),
      });
    },
  },
  {
    id: 'm5', lvl: 1, bn: '5, 25, 125, 50, 250 দিয়ে গুণ',
    gen() {
      const [k, z, q] = pick([[5, 10, 2], [25, 100, 4], [125, 1000, 8], [50, 100, 2], [250, 1000, 4]]);
      let N = k === 125 || k === 250 ? ri(12, 999) : ri(12, 9999);
      if (Math.random() < 0.6) N = q * Math.max(3, Math.round(N / q)); // usually divisible, so the halving is clean
      const ans = N * k;
      return mk({
        en: T([`Find ${N} × ${k}.`, `Evaluate ${N} × ${k} without long multiplication.`, `What is ${N} multiplied by ${k}?`]), bn: `${N} × ${k} = ?`,
        ans, wrong: [(N * z * 10) / q, (N * z) / (q * 10), ans + k],
        steps: [`${k} = ${z}/${q}`, `${N} × ${k} = ${N} × ${z} ÷ ${q}`, `= ${f(N * z)} ÷ ${q}`, `= ${f(ans)}`],
        trick: `× ${k} মানে পেছনে ${String(z).length - 1}টি শূন্য বসিয়ে ${q} দিয়ে ভাগ।`,
        explain: X({
          g: `সংখ্যা ${N}, একে ${k} দিয়ে গুণ করতে হবে।`,
          f: `${N} × ${k}-এর মান।`,
          r: `${k} = ${z}/${q}, কারণ ${z} ÷ ${q} = ${k}। তাই N × ${k} = N × ${z} ÷ ${q}। ${z} দিয়ে গুণ মানে শুধু পেছনে ${String(z).length - 1}টি শূন্য বসানো, আর ${q} দিয়ে ভাগ করা (${q === 2 ? 'অর্ধেক করা' : q === 4 ? 'দুবার অর্ধেক করা' : 'তিনবার অর্ধেক করা'}) বড় গুণের চেয়ে অনেক সহজ।`,
          s: [
            `${k}-কে ভগ্নাংশে লিখি: ${k} = ${z}/${q}।`,
            `${N} × ${z}: পেছনে ${String(z).length - 1}টি শূন্য বসাই = ${f(N * z)}।`,
            q === 2 ? `${f(N * z)} ÷ 2 = ${f(ans)} (অর্ধেক করলাম)।`
              : `÷ ${q} মানে বারবার অর্ধেক: ${f(N * z)} → ${f((N * z) / 2)} → ${f((N * z) / 4)}${q === 8 ? ` → ${f((N * z) / 8)}` : ''}।`,
            `তাই ${N} × ${k} = ${f(ans)}।`,
          ],
          a: f(ans),
          c: `উল্টো দিক থেকে: ${f(ans)} × ${q} = ${f(ans * q)}, আর ${N} × ${z}-ও ${f(N * z)} ✓`,
          m: `শূন্য একটা বেশি বসিয়ে ${f((N * z * 10) / q)} লেখা — ভুল, ${k}-এর জন্য ঠিক ${String(z).length - 1}টি শূন্য (${z}), তাই উত্তর 10 গুণ বড় হয়ে যায়।`,
          q: `× ${k} = পেছনে ${String(z).length - 1}টি শূন্য বসিয়ে ÷ ${q}।`,
        }),
      });
    },
  },
  {
    id: 'd5', lvl: 1, bn: '5, 25, 125 দিয়ে ভাগ',
    gen() {
      const [k, z, q] = pick([[5, 10, 2], [25, 100, 4], [125, 1000, 8]]);
      const N = k === 125 ? 5 * ri(3, 400) : ri(13, 9999), ans = (N * q) / z;
      return mk({
        en: T([`Find ${N} ÷ ${k}.`, `What is the value of ${N}/${k}?`, `Divide ${N} by ${k}.`]), bn: `${N} ÷ ${k} = ?`,
        ans, wrong: [(N * q * 10) / z, (N * q) / (z * 10), N / (k * 2)],
        steps: [`÷ ${k} = × ${q} ÷ ${z}`, `${N} × ${q} = ${N * q}`, `${N * q} ÷ ${z}`, `= ${f(ans)}`],
        trick: `÷ ${k} মানে × ${q} করে দশমিক ${String(z).length - 1} ঘর বাঁয়ে সরাও।`,
        explain: X({
          g: `ভাজ্য ${N}, ভাজক ${k}।`,
          f: `${N} ÷ ${k}-এর মান।`,
          r: `${k} = ${z}/${q} (কারণ ${k} × ${q} = ${z})। কোনো ভগ্নাংশ দিয়ে ভাগ মানে তার উল্টো দিয়ে গুণ, তাই ÷ ${k} = × ${q}/${z}: আগে ${q} দিয়ে গুণ, তারপর ${z} দিয়ে ভাগ। ${z} দিয়ে ভাগ মানে শুধু দশমিক বিন্দু ${String(z).length - 1} ঘর বাঁয়ে সরানো।`,
          s: [
            `÷ ${k}-কে লিখি × ${q} ÷ ${z}।`,
            `${N} × ${q} = ${f(N * q)}।`,
            `${f(N * q)} ÷ ${z}: দশমিক বিন্দু ${String(z).length - 1} ঘর বাঁয়ে সরাই = ${f(ans)}।`,
          ],
          a: f(ans),
          c: `${f(ans)} × ${k} = ${f(ans * k)}, যা ভাজ্য ${N}-এর সমান ✓`,
          m: `দশমিক এক ঘর বেশি বা কম সরানো — যেমন ${f((N * q * 10) / z)} বা ${f((N * q) / (z * 10))}; ${z}-এ ${String(z).length - 1}টি শূন্য, তাই ঠিক ${String(z).length - 1} ঘর সরাতে হবে।`,
          q: `÷ ${k} = × ${q}, তারপর দশমিক ${String(z).length - 1} ঘর বাঁয়ে।`,
        }),
      });
    },
  },
  {
    id: 'sq5', lvl: 1, bn: '5 দিয়ে শেষ হওয়া সংখ্যার বর্গ',
    gen() {
      if (Math.random() < 0.25) {
        const a = ri(1, 25), x = a + 0.5, ans = x * x;
        return mk({
          en: T([`Find (${x})².`, `What is the square of ${x}?`, `Evaluate ${x} × ${x}.`]), bn: `(${x})² = ?`,
          ans, wrong: [a * (a + 1), a * a + 0.25, a * (a + 1) + 0.5],
          steps: [`${x} = ${a}.5`, `${a} × ${a + 1} = ${a * (a + 1)}`, `পেছনে .25 বসাও`, `= ${f(ans)}`],
          trick: '(a.5)² = a(a + 1) + 0.25',
          explain: X({
            g: `সংখ্যা ${x}, যার দশমিক অংশ ঠিক .5।`,
            f: `${x}-এর বর্গ, মানে ${x} × ${x}।`,
            r: `(a + 0.5)² = a² + 2 × a × 0.5 + 0.25 = a² + a + 0.25 = a(a + 1) + 0.25। তাই পূর্ণ অংশ a-কে তার পরের সংখ্যা (a + 1) দিয়ে গুণ করে পেছনে .25 বসালেই বর্গ পাওয়া যায়।`,
            s: [
              `${x} = ${a} + 0.5, তাই পূর্ণ অংশ a = ${a}।`,
              `a × (a + 1) = ${a} × ${a + 1} = ${a * (a + 1)}।`,
              `পেছনে .25 বসাই: ${a * (a + 1)} + 0.25 = ${f(ans)}।`,
            ],
            a: f(ans),
            c: `${a}² = ${a * a} আর ${a + 1}² = ${(a + 1) ** 2}; ${x} এদের মাঝখানে, তাই বর্গও এদের মাঝে — ${f(ans)} ঠিক তাই, আর গড় ${f((a * a + (a + 1) ** 2) / 2)}-এর চেয়ে 0.25 কম ✓`,
            m: `${a}² + 0.25 = ${f(a * a + 0.25)} লেখা — ভুল, কারণ (a + 0.5)²-এর মাঝের পদ 2 × ${a} × 0.5 = ${a} বাদ পড়ে যায়।`,
            q: `${a} × ${a + 1} = ${a * (a + 1)}, পেছনে .25।`,
          }),
        });
      }
      const a = ri(1, 99), N = 10 * a + 5, ans = N * N;
      return mk({
        en: T([`Find ${N}².`, `What is the square of ${N}?`, `Evaluate ${N} × ${N}.`]), bn: `${N}² = ?`,
        ans, wrong: [a * a * 100 + 25, a * (a + 1) * 10 + 25, (a + 1) * (a + 2) * 100 + 25],
        steps: [`${N}: 5-এর আগের অংশ = ${a}`, `${a} × ${a + 1} = ${a * (a + 1)}`, `পেছনে 25 বসাও`, `= ${f(ans)}`],
        trick: '(a5)² = a(a + 1) | 25 — আগের অংশকে তার পরের সংখ্যা দিয়ে গুণ করে পেছনে 25।',
        explain: X({
          g: `সংখ্যা ${N}, যার একক অঙ্ক 5।`,
          f: `${N}² মানে ${N} × ${N}।`,
          r: `5-এ শেষ সংখ্যাকে 10a + 5 লেখা যায় (এখানে a = ${a})। (10a + 5)² = 100a² + 2 × 10a × 5 + 25 = 100a² + 100a + 25 = 100 × a(a + 1) + 25। তাই 5-এর আগের অংশ a-কে (a + 1) দিয়ে গুণ করে পেছনে 25 বসালেই হয়।`,
          s: [
            `${N}-এর শেষের 5 বাদ দিলে থাকে a = ${a}।`,
            `a × (a + 1) = ${a} × ${a + 1} = ${a * (a + 1)}।`,
            `পেছনে 25 বসাই, মানে ${a * (a + 1)} × 100 + 25 = ${f(a * (a + 1) * 100)} + 25 = ${f(ans)}।`,
          ],
          a: f(ans),
          c: `${N} × ${N} = ${N} × ${N - 5} + ${N} × 5 = ${f(N * (N - 5))} + ${f(N * 5)} = ${f(ans)} ✓`,
          m: `a × a নিয়ে ${a * a} | 25 = ${f(a * a * 100 + 25)} লেখা — ভুল, a-কে তার পরের সংখ্যা ${a + 1} দিয়ে গুণ করতে হয়।`,
          q: `${a} × ${a + 1} = ${a * (a + 1)}, পেছনে 25 → ${f(ans)}।`,
        }),
      });
    },
  },
  {
    id: 'pctfrac', lvl: 1, bn: 'শতাংশ ↔ ভগ্নাংশ সারণি',
    gen() {
      const x = pick(FR);
      if (Math.random() < 0.4) {
        return mkS({
          en: `Express ${x[0]} as a fraction in its lowest terms.`, bn: `${x[0]}-কে লঘিষ্ঠ আকারের ভগ্নাংশে প্রকাশ করো।`,
          ans: fr(x), wrong: nearFr(x).slice(0, 5).map(fr),
          steps: [`${x[0]} = ${x[0].replace('%', '')}/100`, `= ${x[1]}/${x[2]} (কারণ ${x[1]}/${x[2]} × 100 = ${x[0]})`, `উত্তর: ${fr(x)}`],
          trick: '1/6 = 16⅔%, 1/7 = 14 2/7%, 1/8 = 12.5%, 1/9 = 11 1/9%, 1/11 = 9 1/11%, 1/12 = 8⅓% — বাকিগুলো এদের গুণিতক।',
          explain: (() => {
            const g1 = gcd(100 * x[1], x[2]), n1 = (100 * x[1]) / g1, d1 = x[2] / g1, g2 = gcd(n1, 100 * d1), nr = nearFr(x)[0];
            return X({
              g: `শতাংশ ${x[0]}।`,
              f: `${x[0]}-কে লঘিষ্ঠ (সবচেয়ে ছোট) আকারের ভগ্নাংশে লেখা।`,
              r: 'শতাংশ মানে "প্রতি 100-তে কত", তাই x% = x/100। মিশ্র বা দশমিক শতাংশ হলে আগে সংখ্যাটাকে সাধারণ ভগ্নাংশে লিখি, তারপর 100 দিয়ে ভাগ করে লব-হর কাটাকাটি করি।',
              s: [
                d1 === 1 ? `${x[0]}-এর সংখ্যাটা পূর্ণসংখ্যা: ${n1}।` : `${x[0]}-এর সংখ্যাটা ভগ্নাংশে লিখি: ${x[0].replace('%', '')} = ${n1}/${d1}।`,
                `শতাংশ মানে ÷ 100: ${d1 === 1 ? n1 : `${n1}/${d1}`} ÷ 100 = ${n1}/${d1 * 100}।`,
                `লব ও হরকে তাদের গসাগু ${g2} দিয়ে ভাগ করি: ${n1} ÷ ${g2} = ${n1 / g2}, ${d1 * 100} ÷ ${g2} = ${(d1 * 100) / g2}।`,
                `তাই ${x[0]} = ${fr(x)}।`,
              ],
              a: fr(x),
              c: `${fr(x)} × 100 = ${100 * x[1]}/${x[2]} = ${x[0].replace('%', '')}, মানে ${x[0]} ✓`,
              m: `কাছাকাছি মানের ভগ্নাংশ ${fr(nr)} বেছে নেওয়া — কিন্তু ${fr(nr)} = ${nr[0]}, ${x[0]} নয়; সারণির মান হুবহু মেলাতে হবে।`,
              q: `1/${x[2]} = ${FR.find((y) => y[1] === 1 && y[2] === x[2])?.[0] || `${f(100 / x[2])}%`} মনে রাখলে ${x[0]} = ${x[1]} × 1/${x[2]}।`,
            });
          })(),
        });
      }
      const N = x[2] * ri(3, 150), ans = (N * x[1]) / x[2];
      return mk({
        en: T([`Find ${x[0]} of ${N}.`, `What is ${x[0]} of ${N}?`, `Calculate ${x[0]} of ${N} mentally.`]), bn: `${N}-এর ${x[0]} কত?`,
        ans, wrong: [(N * (x[1] + 1)) / x[2], N / x[2], x[1] > 1 ? (N * (x[1] - 1)) / x[2] : ans * 2],
        steps: [`${x[0]} = ${x[1]}/${x[2]}`, `${N} ÷ ${x[2]} = ${N / x[2]}`, x[1] > 1 ? `${N / x[2]} × ${x[1]} = ${ans}` : `= ${ans}`, `উত্তর ${f(ans)}`],
        trick: 'কঠিন শতাংশকে ভগ্নাংশে বদলালে গুণ-ভাগ এক লাইনে হয় — দশমিক নিয়ে কাজ করতে হয় না।',
        explain: X({
          g: `সংখ্যা ${N}, আর শতাংশ ${x[0]}।`,
          f: `${N}-এর ${x[0]} কত।`,
          r: `"of" মানে গুণ, আর ${x[0]} = ${fr(x)} (কারণ ${fr(x)} × 100 = ${x[0]})। তাই ${x[0]} of ${N} = ${N} × ${fr(x)} — আগে ${x[2]} দিয়ে ভাগ করে একভাগ বের করি, তারপর ${x[1]} ভাগ নিই। দশমিক শতাংশ দিয়ে গুণ করার চেয়ে এটা অনেক সহজ।`,
          s: [
            `${x[0]}-কে ভগ্নাংশে লিখি: ${fr(x)}।`,
            `একভাগ: ${N} ÷ ${x[2]} = ${N / x[2]}।`,
            x[1] > 1 ? `${x[1]} ভাগ: ${N / x[2]} × ${x[1]} = ${f(ans)}।` : `লব 1, তাই একভাগই উত্তর: ${f(ans)}।`,
          ],
          a: f(ans),
          c: `${f(ans)} ÷ ${N} = ${x[1]}/${x[2]}, আর ${x[1]}/${x[2]} × 100 = ${x[0]} ✓`,
          m: x[1] > 1
            ? `শুধু ${N} ÷ ${x[2]} = ${N / x[2]} করে থেমে যাওয়া — এটা 1/${x[2]} অংশ, আমাদের দরকার ${x[1]}/${x[2]}, তাই আরও × ${x[1]} করতে হবে।`
            : `লবে ভুল সংখ্যা নিয়ে ${f((N * (x[1] + 1)) / x[2])} লেখা — ${x[0]} = ${fr(x)}, এর লব 1।`,
          q: `${N} × ${fr(x)} = ${f(ans)}।`,
        }),
      });
    },
  },
  {
    id: 'recip', lvl: 1, bn: 'অন্যোন্যক (1/1 – 1/30) ও শতাংশ',
    gen() {
      let n, a;
      if (Math.random() < 0.45) { n = ri(2, 30); a = 1; }
      else { n = pick([6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 26, 27, 28, 29]); do { a = ri(2, n - 1); } while (gcd(a, n) !== 1); }
      const v = (a / n) * 100, ans = pctS(v);
      const cand = [(a + 1) / n, (a - 1) / n, a / (n + 1), a / (n - 1), (a + 2) / n, a / (n + 2)].filter((x) => x > 0).map((x) => pctS(x * 100));
      return mkS({
        en: T([`Find the value of ${a}/${n} as a percentage (correct to 2 decimal places).`, `Express ${a}/${n} as a per cent, rounded to two decimal places.`, `${a}/${n} = ?% (to 2 decimal places)`]),
        bn: `${a}/${n}-কে শতাংশে প্রকাশ করো (দুই দশমিক পর্যন্ত)।`,
        ans, wrong: cand,
        steps: [`1/${n} = ${f(100 / n)}% (প্রায়)`, a === 1 ? `= ${ans}` : `${a}/${n} = ${a} × 1/${n} = ${a} × ${(100 / n).toFixed(4)}%`, a === 1 ? `উত্তর ${ans}` : `= ${ans}`],
        trick: n % 7 === 0 ? '1/7 = 0.142857 — 2/7, 3/7 … একই অঙ্কগুলো ঘুরে আসে (285714, 428571 …)।' : '1/n মুখস্থ রাখো: a/n = a × (1/n)।',
        explain: X({
          g: `ভগ্নাংশ ${a}/${n}; উত্তর চাই শতাংশে, দুই দশমিক ঘর পর্যন্ত।`,
          f: `${a}/${n} = কত %।`,
          r: `কোনো ভগ্নাংশকে শতাংশ করতে 100 দিয়ে গুণ করি: a/n × 100 = a × (100/n)। 1/n-এর শতাংশ (100/n) মুখস্থ থাকলে শুধু a দিয়ে গুণ করলেই হয় — আলাদা করে লম্বা ভাগ লাগে না।`,
          s: [
            `1/${n}-এর শতাংশ: 100 ÷ ${n} = ${(100 / n).toFixed(4)} (প্রায়)।`,
            a === 1 ? `লব 1, তাই ${a}/${n} = ${(100 / n).toFixed(4)}% (প্রায়)।` : `${a}/${n} = ${a} × 1/${n}, তাই ${a} × ${(100 / n).toFixed(4)} ≈ ${(v).toFixed(4)}%।`,
            `দশমিকে দেখলে ${a}/${n} = ${(a / n).toFixed(6)}; × 100 করলে দশমিক দুই ঘর ডানে সরে ${(v).toFixed(4)}।`,
            `দুই দশমিক ঘর পর্যন্ত গোল করি (তৃতীয় ঘরের অঙ্ক 5 বা বেশি হলে দ্বিতীয় ঘর 1 বাড়ে): ${ans}।`,
          ],
          a: ans,
          c: `উল্টো দিক থেকে: ${f(v)} × ${n} ÷ 100 ≈ ${((Math.round(v * 100) / 100) * n / 100).toFixed(2)}, যা লব ${a}-এর প্রায় সমান ✓`,
          m: `পাশের অন্যোন্যক গুলিয়ে ফেলা — যেমন ${a}/${n + 1} = ${pctS((a / (n + 1)) * 100)} বা ${a + 1}/${n} = ${pctS(((a + 1) / n) * 100)} নিয়ে ফেলা; 1/${n}-এর মান ঠিক মনে রাখতে হবে।`,
          q: `1/${n} ≈ ${f(100 / n)}% মুখস্থ রাখো, তারপর × ${a}।`,
        }),
      });
    },
  },
  {
    id: 'm99', lvl: 2, bn: '9, 99, 999, 101, 1001 দিয়ে গুণ',
    gen() {
      const k = pick([9, 99, 999, 101, 1001, 98, 102]), N = k >= 999 ? ri(101, 999) : ri(12, 9999), ans = N * k;
      const B = k >= 999 ? 1000 : k >= 98 ? 100 : 10, dlt = k - B;
      return mk({
        en: T([`Find ${N} × ${k}.`, `Evaluate ${N} × ${k} mentally.`, `What is ${N} multiplied by ${k}?`]), bn: `${N} × ${k} = ?`,
        ans, wrong: [N * B - dlt * N, N * B + dlt, ans + 10 * Math.abs(dlt)],
        steps: [`${k} = ${B} ${sgn(dlt)}`, `${N} × ${k} = ${N} × ${B} ${dlt < 0 ? '−' : '+'} ${N} × ${Math.abs(dlt)}`, `= ${f(N * B)} ${dlt < 0 ? '−' : '+'} ${f(N * Math.abs(dlt))}`, `= ${f(ans)}`],
        trick: k === 999 ? 'N × 999 (N তিন অঙ্কের): বাঁ অংশ N − 1, ডান অংশ 999 − (N − 1)।' : 'কাছের 10/100/1000-এর গুণিতক ধরে বাকিটা যোগ/বিয়োগ করো।',
      });
    },
  },
  {
    id: 'base100', lvl: 2, bn: 'ভিত্তি পদ্ধতি (100 / 1000-এর কাছে)',
    gen() {
      const B = pick([100, 100, 1000]), r = B === 100 ? 12 : 15;
      let a, b; do { a = B + ri(-r, r); b = B + ri(-r, r); } while (a === B || b === B);
      const da = a - B, db = b - B, L = a + db, R = da * db, ans = a * b, w = String(B).length - 1;
      return mk({
        en: T([`Find ${a} × ${b} using the base method.`, `Evaluate ${a} × ${b}.`, `What is the product of ${a} and ${b}?`]), bn: `${a} × ${b} = ?`,
        ans, wrong: [L * B - R, L * B + R * 10, ans + B],
        steps: [`ভিত্তি ${B}: বিচ্যুতি ${P(da)} ও ${P(db)}`, `বাঁ অংশ = ${a} ${sgn(db)} = ${L} (বা ${b} ${sgn(da)})`, `ডান অংশ = ${P(da)} × ${P(db)} = ${R} (${w} অঙ্কের ঘর)`, `উত্তর = ${L} × ${B} ${sgn(R)} = ${f(ans)}`],
        trick: 'ডান অংশে ভিত্তির শূন্যের সমান অঙ্ক রাখো (100 → 2 অঙ্ক: 6 → 06); বিচ্যুতি বিপরীত চিহ্নের হলে ডান অংশ বিয়োগ হয়।',
      });
    },
  },
  {
    id: 'sqnear', lvl: 2, bn: '50, 100, 500, 1000-এর কাছের বর্গ',
    gen() {
      const [B, half, Bm] = pick([[50, 25, 100], [100, 100, 100], [500, 250, 1000], [1000, 1000, 1000]]);
      let d; do { d = ri(-9, 9); } while (!d);
      const N = B + d, L = B === 50 || B === 500 ? half + d : N + d, R = d * d, ans = N * N;
      return mk({
        en: T([`Find ${N}².`, `What is the square of ${N}?`, `Evaluate ${N} × ${N} mentally.`]), bn: `${N}² = ?`,
        ans, wrong: [L * Bm - R, L * Bm + R * 10, (N + d) * Bm + R === ans ? ans + 2 * Bm : (N + d) * Bm + R],
        steps: [`${N} = ${B} ${sgn(d)}`, B === 50 || B === 500 ? `বাঁ অংশ = ${half} ${sgn(d)} = ${L} (${B}-এর বর্গের প্রথম অংশ ${half})` : `বাঁ অংশ = ${N} ${sgn(d)} = ${L}`, `ডান অংশ = ${P(d)}² = ${R} (${String(Bm).length - 1} অঙ্কের ঘর)`, `= ${L} × ${Bm} + ${R} = ${f(ans)}`],
        trick: B === 50 ? '50-এর কাছে: (25 ± d) | d² (2 অঙ্ক)।' : B === 500 ? '500-এর কাছে: (250 ± d) | d² (3 অঙ্ক)।' : `${B}-এর কাছে: (N ± d) | d² — ডান অংশে ${String(B).length - 1} অঙ্ক।`,
      });
    },
  },
  {
    id: 'absq', lvl: 2, bn: '(a + b)² পদ্ধতিতে বর্গ',
    gen() {
      let N; do { N = pick([ri(21, 99), ri(101, 139)]); } while (N % 10 === 0 || N % 10 === 5);
      const a = Math.floor(N / 10), b = N % 10, C = [a * a, 2 * a * b, b * b], ans = N * N;
      return mk({
        en: T([`Find ${N}².`, `Square ${N} using (a + b)².`, `What is ${N} × ${N}?`]), bn: `${N}² = ?`,
        ans, wrong: [a * a * 100 + b * b, a * a * 100 + a * b * 10 + b * b, noCarry(C)],
        steps: [`${N} = ${a * 10} + ${b} → কলাম a² | 2ab | b²`, `${a}² = ${a * a}, 2 × ${a} × ${b} = ${2 * a * b}, ${b}² = ${b * b}`, `কলাম: ${C.join(' | ')}`, `ডান থেকে carry নিয়ে = ${f(Number(cols(C)))}`],
        trick: 'মাঝের কলামে 2ab — "2" ভুললেই সবচেয়ে কমন ভুল উত্তর।',
      });
    },
  },
  {
    id: 'mulgen', lvl: 2, bn: 'আড়াআড়ি গুণ (Vertically & crosswise)',
    gen() {
      const x = ri(12, 99), y = ri(12, 99), [a, b] = [Math.floor(x / 10), x % 10], [c, d] = [Math.floor(y / 10), y % 10];
      const C = [a * c, a * d + b * c, b * d], ans = x * y;
      return mk({
        en: T([`Find ${x} × ${y}.`, `Multiply ${x} by ${y} using the criss-cross method.`, `What is the product of ${x} and ${y}?`]), bn: `${x} × ${y} = ?`,
        ans, wrong: [a * c * 100 + b * d, noCarry(C), ans + 100],
        steps: [`ডান: ${b} × ${d} = ${b * d}`, `মাঝ (আড়াআড়ি): ${a}×${d} + ${b}×${c} = ${a * d + b * c}`, `বাঁ: ${a} × ${c} = ${a * c}`, `কলাম: ${C.join(' | ')} → carry নিয়ে = ${f(Number(cols(C)))}`],
        trick: 'ডান থেকে শুরু করো: একক×একক, তারপর আড়াআড়ি যোগ, তারপর দশক×দশক — প্রতিটি কলামে একটা অঙ্ক রেখে বাকি carry।',
      });
    },
  },
  {
    id: 'sameten', lvl: 2, bn: 'একই দশক, এককের যোগফল 10 (ও উল্টোটা)',
    gen() {
      if (Math.random() < 0.6) {
        const a = ri(1, 19), b = ri(1, 9), c = 10 - b, x = 10 * a + b, y = 10 * a + c, ans = x * y, R = b * c;
        return mk({
          en: T([`Find ${x} × ${y}.`, `Evaluate ${x} × ${y} mentally.`, `What is the product of ${x} and ${y}?`]), bn: `${x} × ${y} = ?`,
          ans, wrong: [a * a * 100 + R, a * (a + 1) * 10 + R, ans + 100],
          steps: [`দশকের অংশ একই (${a}), এককের যোগফল ${b} + ${c} = 10`, `বাঁ অংশ = ${a} × ${a + 1} = ${a * (a + 1)}`, `ডান অংশ = ${b} × ${c} = ${String(R).padStart(2, '0')} (2 অঙ্ক)`, `= ${f(ans)}`],
          trick: 'ডান অংশ সবসময় 2 অঙ্কে লেখো: 1 × 9 = 09।',
        });
      }
      const a = ri(1, 9), b2 = 10 - a, c = ri(1, 9), x = 10 * a + c, y = 10 * b2 + c, ans = x * y;
      return mk({
        en: T([`Find ${x} × ${y}.`, `Evaluate ${x} × ${y} mentally.`, `What is the product of ${x} and ${y}?`]), bn: `${x} × ${y} = ?`,
        ans, wrong: [a * b2 * 100 + c * c, (a * b2 + c) * 10 + c * c, ans + 100],
        steps: [`একক একই (${c}), দশকের যোগফল ${a} + ${b2} = 10`, `বাঁ অংশ = ${a} × ${b2} + ${c} = ${a * b2 + c}`, `ডান অংশ = ${c}² = ${String(c * c).padStart(2, '0')}`, `= ${f(ans)}`],
        trick: 'একক সমান ও দশকের যোগ 10 হলে: (a × b + একক) | একক²।',
      });
    },
  },
  {
    id: 'digsum', lvl: 2, bn: 'অঙ্কযোগ যাচাই (Casting out nines)',
    gen() {
      const sq = Math.random() < 0.25, A = ri(101, 9999), Bv = sq ? A : ri(12, 999), ans = A * Bv;
      const cand = [];
      for (const k of shuffle([1, 2, 3])) for (const dl of shuffle([1, 2, -1, -2, 3])) { const w = ans + dl * 10 ** k; if (w > 0 && dr(w) !== dr(ans)) cand.push(f(w)); }
      return mkS({
        en: sq ? `Without squaring fully, which of the following is the value of ${A}²?` : `Without multiplying fully, which of the following is the value of ${A} × ${Bv}?`,
        bn: sq ? `পুরো বর্গ না করে বলো, ${A}²-এর মান কোনটি?` : `পুরো গুণ না করে বলো, ${A} × ${Bv}-এর মান কোনটি?`,
        ans: f(ans), wrong: cand,
        steps: [`অঙ্কযোগ (digital root): ${A} → ${dr(A)}, ${Bv} → ${dr(Bv)}`, `গুণফলের অঙ্কযোগ হতে হবে ${dr(A)} × ${dr(Bv)} = ${dr(A) * dr(Bv)} → ${dr(dr(A) * dr(Bv))}`, `${f(ans)} → অঙ্কযোগ ${dr(ans)} ✓ (বাকি বিকল্পে মেলে না)`, `উত্তর ${f(ans)}`],
        trick: 'একক অঙ্ক সব বিকল্পে একই হলে অঙ্কযোগ (9 বাদ দিয়ে) মেলাও — 9 ও 0 সমান ধরা হয়।',
      });
    },
  },
  {
    id: 'approx', lvl: 2, bn: 'আসন্ন মান (Approximation)',
    gen() {
      const p = pick([10, 20, 25, 30, 40, 50, 60, 75]), X = (100 / gcd(p, 100)) * ri(2, 40), a = ri(11, 29), b = ri(3, 19), d = ri(3, 12), k = ri(5, 30), c = d * k;
      const A = (p * X) / 100, ans = A + a * b - k;
      const e = `${ap(p)}% of ${ap(X, X > 100)} + ${ap(a)} × ${ap(b)} − ${ap(c, c > 100)} ÷ ${ap(d)}`;
      return mk({
        en: `Find the approximate value of: ${e}`, bn: `আসন্ন মান নির্ণয় করো: ${e}`,
        ans, wrong: [A + a * b + k, A + a * b - 2 * k, ans + a],
        steps: [`কাছের পূর্ণসংখ্যা নাও: ${p}% of ${X} + ${a} × ${b} − ${c} ÷ ${d}`, `${p}% of ${X} = ${A}`, `${a} × ${b} = ${a * b}, ${c} ÷ ${d} = ${k}`, `${A} + ${a * b} − ${k} = ${ans}`],
        trick: 'BODMAS মেনে আগে ভাগ ও গুণ, তারপর যোগ-বিয়োগ; প্রতিটি সংখ্যা কাছের পূর্ণসংখ্যায় বদলাও।',
      });
    },
  },
  {
    id: 'fcmp', lvl: 2, bn: 'ভগ্নাংশের তুলনা (বৃহত্তম / ক্ষুদ্রতম)',
    gen() {
      const pool = [];
      for (let q = 3; q <= 17; q++) for (let p = 1; p < q; p++) if (gcd(p, q) === 1 && p / q >= 0.45 && p / q <= 0.95) pool.push([p, q]);
      let s;
      do { s = shuffle(pool).slice(0, 4); } while (s.some((x, i) => s.some((y, j) => i < j && Math.abs(x[0] / x[1] - y[0] / y[1]) < 0.012)));
      const big = Math.random() < 0.6, val = (x) => x[0] / x[1], best = [...s].sort((x, y) => (big ? val(y) - val(x) : val(x) - val(y)))[0], S = (x) => `${x[0]}/${x[1]}`;
      return mkS({
        en: `Which is the ${big ? 'largest' : 'smallest'} of the fractions ${s.map(S).join(', ')}?`, bn: `${s.map(S).join(', ')} — এদের মধ্যে ${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} ভগ্নাংশ কোনটি?`,
        ans: S(best), wrong: s.filter((x) => x !== best).map(S),
        steps: [...s.map((x) => `${S(x)} ≈ ${f(val(x) * 100)}%`), `${big ? 'বৃহত্তম' : 'ক্ষুদ্রতম'} = ${S(best)}`],
        trick: 'দুটো ভগ্নাংশ তুলনা: a/b > c/d ⇔ a × d > b × c (cross-multiply); অথবা 1 থেকে বাকিটা (1 − a/b) তুলনা করো।',
      });
    },
  },
  {
    id: 'cube2', lvl: 3, bn: 'দুই অঙ্কের সংখ্যার ঘন',
    gen() {
      let N; do { N = ri(11, 99); } while (N % 10 === 0);
      const a = Math.floor(N / 10), b = N % 10, C = [a ** 3, 3 * a * a * b, 3 * a * b * b, b ** 3], ans = N ** 3;
      return mk({
        en: T([`Find ${N}³.`, `What is the cube of ${N}?`, `Evaluate ${N} × ${N} × ${N}.`]), bn: `${N}³ = ?`,
        ans, wrong: [a ** 3 * 1000 + b ** 3, noCarry(C), Number(cols([a ** 3, a * a * b, a * b * b, b ** 3]))],
        steps: [`a = ${a}, b = ${b}: কলাম a³ | 3a²b | 3ab² | b³`, `${a ** 3} | 3×${a * a}×${b} = ${C[1]} | 3×${a}×${b * b} = ${C[2]} | ${b ** 3}`, `কলাম: ${C.join(' | ')}`, `ডান থেকে carry নিয়ে = ${f(Number(cols(C)))}`],
        trick: 'দ্রুত: প্রথম সারি a³, a²b, ab², b³ (প্রতিবার × b/a), তারপর মাঝের দুটোকে 3 গুণ করো।',
      });
    },
  },
  {
    id: 'subbase', lvl: 3, bn: 'উপ-ভিত্তি পদ্ধতি (200, 300, 50 …)',
    gen() {
      const W = pick([50, 200, 300, 400, 500, 600, 60, 40]);
      let a, b; do { a = W + ri(-9, 9); b = W + ri(-9, 9); } while (a === W || b === W);
      const da = a - W, db = b - W, L = a + db, R = da * db, ans = a * b, m = W >= 100 ? W / 100 : W / 10, B = W >= 100 ? 100 : 10;
      return mk({
        en: T([`Find ${a} × ${b}.`, `Evaluate ${a} × ${b} using a working base of ${W}.`, `What is the product of ${a} and ${b}?`]), bn: `${a} × ${b} = ?`,
        ans, wrong: [L * B + R, L * W - R, ans + W],
        steps: [`কার্যকরী ভিত্তি ${W} = ${m} × ${B}; বিচ্যুতি ${P(da)}, ${P(db)}`, `বাঁ অংশ = ${a} ${sgn(db)} = ${L}, × ${m} = ${L * m}`, `ডান অংশ = ${P(da)} × ${P(db)} = ${R}`, `উত্তর = ${L * m} × ${B} ${sgn(R)} = ${f(ans)}`],
        trick: 'a × b = (a + db) × W + da × db — বাঁ অংশকে W/100 (বা W/10) দিয়ে গুণ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'pctcalc', lvl: 3, bn: 'শতাংশ-শৃঙ্খল (ভগ্নাংশে রূপান্তর)',
    gen() {
      const x = pick(FR.filter((z) => z[2] > 2)); let y; do { y = pick(FR); } while (y === x);
      const N = x[2] * y[2] * ri(2, 40) * (Math.random() < 0.5 ? 1 : 10), mid = (N * y[1]) / y[2], ans = (mid * x[1]) / x[2];
      return mk({
        en: `Find the value of ${x[0]} of ${y[0]} of ${f(N)}.`, bn: `${f(N)}-এর ${y[0]}-এর ${x[0]} কত?`,
        ans, wrong: [mid, (N * x[1]) / x[2], (ans * x[2]) / (x[2] + 1)],
        steps: [`${x[0]} = ${fr(x)}, ${y[0]} = ${fr(y)}`, `${f(N)} × ${fr(y)} = ${f(mid)}`, `${f(mid)} × ${fr(x)} = ${f(ans)}`, `উত্তর ${f(ans)}`],
        trick: 'দশমিক শতাংশ দিয়ে গুণ না করে ভগ্নাংশ বসিয়ে কাটাকাটি করো — উত্তর এক লাইনে।',
      });
    },
  },
  {
    id: 'approx3', lvl: 3, bn: 'আসন্ন মান: বর্গমূল, বর্গ ও ভাগ',
    gen() {
      const s = ri(12, 35), m = ri(3, 15), q = ri(4, 19), d = ri(4, 13), k = ri(5, 40), c = d * k, cub = Math.random() < 0.35, r = ri(3, 12);
      const ans = s * m + (cub ? r ** 3 : q * q) - k;
      const sq = (s * s + pick([-1, 1]) * ri(1, 9) / 10).toFixed(1);
      const e = `√${sq} × ${ap(m)} + ${cub ? `(${ap(r)})³` : `(${ap(q)})²`} − ${ap(c, true)} ÷ ${ap(d)}`;
      return mk({
        en: `Find the approximate value of: ${e}`, bn: `আসন্ন মান নির্ণয় করো: ${e}`,
        ans, wrong: [s * m + (cub ? r ** 3 : q * q) + k, s * m + (cub ? r * r : 2 * q) - k, ans + s],
        steps: [`√${sq} ≈ √${s * s} = ${s}`, `${s} × ${m} = ${s * m}; ${cub ? `${r}³ = ${r ** 3}` : `${q}² = ${q * q}`}; ${c} ÷ ${d} = ${k}`, `${s * m} + ${cub ? r ** 3 : q * q} − ${k}`, `= ${f(ans)}`],
        trick: 'বর্গমূলের ভেতরের সংখ্যার কাছের পূর্ণবর্গ খোঁজো (1–40-এর বর্গ মুখস্থ রাখো)।',
      });
    },
  },
  {
    id: 'ident', lvl: 3, bn: 'সূত্র দিয়ে সরলীকরণ (a ± b)², a² − b², a³ ± b³',
    gen() {
      const v = ri(0, 3);
      if (v === 0) {
        const tot = pick([1, 10, 5, 20]), a = +(tot * ri(55, 90) / 100).toFixed(2), b = +(tot - a).toFixed(2), ans = tot * tot;
        const minus = Math.random() < 0.4, A2 = minus ? +(a + b + b).toFixed(2) : a; // (A − b)² with A − b = a + b = tot
        const e = minus ? `${A2}² − 2 × ${A2} × ${b} + ${b}²` : `${a}² + 2 × ${a} × ${b} + ${b}²`;
        return mk({
          en: `Simplify: ${e}`, bn: `সরল করো: ${e}`,
          ans, wrong: [tot * tot * 2, minus ? (A2 + b) ** 2 : (a - b) ** 2 || tot, tot * 2],
          steps: [minus ? `রূপ a² − 2ab + b² = (a − b)²` : `রূপ a² + 2ab + b² = (a + b)²`, minus ? `a − b = ${A2} − ${b} = ${tot}` : `a + b = ${a} + ${b} = ${tot}`, `${tot}² = ${ans}`, `উত্তর ${f(ans)}`],
          trick: 'মাঝের পদ 2 × a × b দেখলেই (a ± b)² — দশমিক গুণ করার দরকার নেই।',
        });
      }
      if (v === 1) {
        const a = ri(301, 999), b = ri(101, a - 50), sq = Math.random() < 0.5;
        if (sq) {
          const ans = (a - b) * (a + b);
          return mk({
            en: `Find the value of ${a}² − ${b}².`, bn: `${a}² − ${b}²-এর মান কত?`,
            ans, wrong: [(a - b) ** 2, (a - b) * (a + b + 10), (a + b) ** 2 - 2 * a * b],
            steps: ['a² − b² = (a + b)(a − b)', `= (${a} + ${b}) × (${a} − ${b})`, `= ${a + b} × ${a - b}`, `= ${f(ans)}`],
            trick: 'a² − b²: দুটো বর্গ আলাদা করে করতে হয় না — যোগফল × অন্তরফল।',
          });
        }
        const ans = a + b;
        return mk({
          en: `Simplify: (${a}² − ${b}²) ÷ (${a} − ${b})`, bn: `সরল করো: (${a}² − ${b}²) ÷ (${a} − ${b})`,
          ans, wrong: [a - b, (a + b) * 2, a + b + 100],
          steps: ['a² − b² = (a + b)(a − b)', `(${a} + ${b})(${a} − ${b}) ÷ (${a} − ${b})`, `= ${a} + ${b}`, `= ${f(ans)}`],
          trick: '(a² − b²)/(a − b) = a + b, (a² − b²)/(a + b) = a − b।',
        });
      }
      const a = +(ri(15, 99) / 10).toFixed(1), b = +(ri(11, Math.round(a * 10) - 1) / 10).toFixed(1), plus = v === 2;
      const ans = plus ? +(a + b).toFixed(1) : +(a - b).toFixed(1);
      const e = plus ? `(${a}³ + ${b}³) ÷ (${a}² − ${a} × ${b} + ${b}²)` : `(${a}³ − ${b}³) ÷ (${a}² + ${a} × ${b} + ${b}²)`;
      return mk({
        en: `Simplify: ${e}`, bn: `সরল করো: ${e}`,
        ans, wrong: plus ? [+(a - b).toFixed(1), +(a * b).toFixed(2), +(a + b + 1).toFixed(1)] : [+(a + b).toFixed(1), +(a * b).toFixed(2), +(a - b + 1).toFixed(1)],
        steps: [plus ? 'a³ + b³ = (a + b)(a² − ab + b²)' : 'a³ − b³ = (a − b)(a² + ab + b²)', 'হরের রাশিটা কেটে যায়', plus ? `= ${a} + ${b}` : `= ${a} − ${b}`, `= ${f(ans)}`],
        trick: 'হরে a² ∓ ab + b² দেখলেই লবের ঘন-সূত্র কাটাকাটি — উত্তর a ± b।',
      });
    },
  },
  {
    id: 'diffsq', lvl: 2, bn: 'গড়ের দুপাশের গুণ: (M − d)(M + d) = M² − d²',
    gen() {
      const T2 = ri(0, 2);
      if (Math.random() < 0.25) {
        const M = pick([10, 20, 5]), d = ri(1, 9) / 10, a = +(M - d).toFixed(1), b = +(M + d).toFixed(1), ans = +(M * M - d * d).toFixed(2);
        return mk({
          en: [`Find the value of ${a} × ${b}.`, `Evaluate ${a} × ${b} mentally.`, `What is ${b} × ${a}?`][T2], bn: [`${a} × ${b}-এর মান কত?`, `মুখে মুখে ${a} × ${b} নির্ণয় করো।`, `${b} × ${a} = কত?`][T2],
          ans, wrong: [M * M, +(M * M + d * d).toFixed(2), +(M * M - d).toFixed(2), +(M * M - 2 * d).toFixed(2)],
          steps: [`${a} = ${M} − ${d}, ${b} = ${M} + ${d} (গড় ${M})`, '(M − d)(M + d) = M² − d²', `= ${M * M} − ${+(d * d).toFixed(2)}`, `= ${ans}`],
          trick: 'দুটি সংখ্যার ঠিক মাঝে গোল সংখ্যা থাকলে: মাঝের বর্গ − অর্ধ-পার্থক্যের বর্গ।',
        });
      }
      const M = pick([20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 250, 300, 500, 1000]), d = ri(1, Math.min(9, Math.floor(M / 4))), a = M - d, b = M + d, ans = M * M - d * d;
      return mk({
        en: [`Find the value of ${a} × ${b}.`, `Evaluate ${a} × ${b} mentally.`, `What is ${b} × ${a}?`][T2], bn: [`${a} × ${b}-এর মান কত?`, `মুখে মুখে ${a} × ${b} নির্ণয় করো।`, `${b} × ${a} = কত?`][T2],
        ans, wrong: [M * M + d * d, M * M - 2 * d, M * M - d, ans - 10],
        steps: [`${a} = ${M} − ${d}, ${b} = ${M} + ${d} (গড় ${M})`, '(M − d)(M + d) = M² − d²', `= ${f(M * M)} − ${d * d}`, `= ${f(ans)}`],
        trick: 'দুটি সংখ্যার ঠিক মাঝে গোল সংখ্যা থাকলে: মাঝের বর্গ − অর্ধ-পার্থক্যের বর্গ।',
      });
    },
  },
  {
    id: 'comfac', lvl: 1, bn: 'সাধারণ উৎপাদক বের করে গুণ (a × b ± a × c)',
    gen() {
      const v = pick(['add', 'add', 'sub', 'sq']);
      if (v === 'sq') {
        const plus = Math.random() < 0.5, N = plus ? pick([99, 999, 9999, 49, 199, 499, ri(2, 9) * 10 - 1]) : pick([101, 1001, 51, 201, 501, ri(2, 9) * 10 + 1]), ans = plus ? N * (N + 1) : N * (N - 1);
        return mk({
          en: `Find the value of ${N} × ${N} ${plus ? '+' : '−'} ${N}.`, bn: `${N} × ${N} ${plus ? '+' : '−'} ${N}-এর মান কত?`,
          ans, wrong: [N * N, plus ? N * (N - 1) : N * (N + 1), ans + N, ans - 1],
          steps: [`${N} সাধারণ উৎপাদক: ${N} × ${N} ${plus ? '+' : '−'} ${N} × 1`, `= ${N} × (${N} ${plus ? '+' : '−'} 1)`, `= ${N} × ${plus ? N + 1 : N - 1}`, `= ${f(ans)}`],
          trick: 'N² ± N = N(N ± 1) — 99-এ N + 1 = 100, 101-এ N − 1 = 100: গোল সংখ্যা হয়ে যায়।',
        });
      }
      const a = ri(13, 999), tot = pick([10, 100, 100, 1000, 50, 200]), b = ri(Math.ceil(tot / 2) + 1, tot - 1), c = tot - b, add = v === 'add';
      const B = add ? b : tot + c, C = c, ans = a * tot;
      return mk({
        en: add ? `Find the value of ${a} × ${B} + ${a} × ${C}.` : `Find the value of ${a} × ${B} − ${a} × ${C}.`, bn: add ? `${a} × ${B} + ${a} × ${C}-এর মান কত?` : `${a} × ${B} − ${a} × ${C}-এর মান কত?`,
        ans, wrong: [a * (add ? B - C : B + C), ans + a, ans - a, a * tot * 10],
        steps: [`${a} দুটো পদেই আছে — সাধারণ উৎপাদক নাও`, `= ${a} × (${B} ${add ? '+' : '−'} ${C})`, `= ${a} × ${tot}`, `= ${f(ans)}`],
        trick: 'গুণ করার আগে দেখো কোনো সংখ্যা দুটো পদেই আছে কিনা; বন্ধনীর ভেতর প্রায়ই 10, 100, 1000 হয়।',
      });
    },
  },
];

const G = (body, label, h = 160) => `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_CROSS = G(
  `<g font-size="22" fill="currentColor" text-anchor="middle"><text x="120" y="40">4</text><text x="160" y="40">3</text><text x="120" y="90">2</text><text x="160" y="90">7</text></g><path d="M100 55H180" stroke="currentColor" stroke-width="2"/><g stroke="var(--c)" stroke-width="2"><path d="M124 46L156 76M156 46L124 76"/></g><g font-size="13" fill="currentColor"><text x="200" y="35">একক: 3 × 7 = 21 → 1, carry 2</text><text x="200" y="60" fill="var(--c)">আড়াআড়ি: 4×7 + 3×2 = 34</text><text x="200" y="85">+2 = 36 → 6, carry 3</text><text x="200" y="110">দশক: 4 × 2 = 8, +3 = 11</text><text x="200" y="135" font-weight="bold">43 × 27 = 1161</text></g>`,
  'আড়াআড়ি গুণ: 43 × 27 = 1161',
);
const FIG_BASE = G(
  `<g font-size="18" fill="currentColor"><text x="40" y="40">97</text><text x="110" y="40" fill="var(--c)">−3</text><text x="40" y="80">96</text><text x="110" y="80" fill="var(--c)">−4</text></g><path d="M30 95H170" stroke="currentColor" stroke-width="2"/><g font-size="18" fill="currentColor"><text x="40" y="125">93</text><text x="95" y="125">|</text><text x="110" y="125" fill="var(--c)">12</text></g><g font-size="13" fill="currentColor"><text x="190" y="40">ভিত্তি 100</text><text x="190" y="70">বাঁ: 97 − 4 = 93</text><text x="190" y="100">ডান: (−3)(−4) = 12</text><text x="190" y="130" font-weight="bold">= 9312</text></g>`,
  'ভিত্তি পদ্ধতি: 97 × 96 = 9312',
);

const lessons = [
  {
    t: '11, 5, 25, 125 দিয়ে গুণ ও ভাগ', lvl: 1,
    points: [
      '× 11: দুই প্রান্তের অঙ্ক একই থাকে, মাঝে পাশাপাশি অঙ্কের যোগফল বসে; 9-এর বেশি হলে carry।',
      '× 5 = × 10 ÷ 2, × 25 = × 100 ÷ 4, × 125 = × 1000 ÷ 8।',
      'সাধারণ উৎপাদক: a × b + a × c = a × (b + c) — b + c গোল সংখ্যা (100, 1000) হলে মুখে মুখে হয়; 999² + 999 = 999 × 1000।',
      '÷ 5 = × 2 ÷ 10, ÷ 25 = × 4 ÷ 100, ÷ 125 = × 8 ÷ 1000।',
      '× 50 = × 100 ÷ 2, × 250 = × 1000 ÷ 4।',
    ],
    formula: ['N × 11 = N × 10 + N', 'N × 5 = (N × 10) / 2, N × 25 = (N × 100) / 4, N × 125 = (N × 1000) / 8', 'N ÷ 25 = (N × 4) / 100, N ÷ 125 = (N × 8) / 1000'],
    exs: [
      { q: '4738 × 11 = ?', steps: ['কলাম: 4 | 4+7 | 7+3 | 3+8 | 8 = 4 | 11 | 10 | 11 | 8', 'ডান থেকে: 8; 11 → 1 carry 1; 10 + 1 = 11 → 1 carry 1; 11 + 1 = 12 → 2 carry 1; 4 + 1 = 5', '= 52118'] },
      { q: '864 × 125 = ?  এবং  3175 ÷ 25 = ?', steps: ['864 × 1000 ÷ 8 = 864000 ÷ 8 = 108000', '3175 × 4 = 12700', '12700 ÷ 100 = 127'] },
    ],
  },
  {
    t: 'শতাংশ-ভগ্নাংশ সারণি ও অন্যোন্যক 1/1 – 1/30', lvl: 1,
    points: [
      'কঠিন শতাংশকে ভগ্নাংশে বদলালে গুণ সহজ হয়: 37.5% of 640 = 3/8 × 640 = 240।',
      '1/7-এর গুণিতক: 1/7 = 14.2857%, 2/7 = 28.5714%, 3/7 = 42.8571% — অঙ্কগুলো 142857 ঘুরে আসে।',
      'n/9 = n × 11.11%, n/11 = n × 9.09%, n/12 = n × 8.33%।',
      'সারণির মানগুলো মুখস্থ থাকলে DI, লাভ-ক্ষতি, সুদ সব অধ্যায়ে সময় বাঁচে।',
    ],
    formula: ['x% = x / 100', 'a / n = a × (1 / n)'],
    table: [['1/2 = 50%', '1/3 = 33⅓%'], ['1/4 = 25%', '1/5 = 20%'], ['1/6 = 16⅔%', '1/7 = 14 2/7% (14.29%)'], ['1/8 = 12.5%', '1/9 = 11 1/9% (11.11%)'], ['1/10 = 10%', '1/11 = 9 1/11% (9.09%)'], ['1/12 = 8⅓%', '1/13 ≈ 7.69%'], ['1/14 ≈ 7.14%', '1/15 = 6⅔%'], ['1/16 = 6.25%', '1/17 ≈ 5.88%'], ['1/18 = 5 5/9% (5.56%)', '1/19 ≈ 5.26%'], ['1/20 = 5%', '1/21 ≈ 4.76%'], ['1/22 ≈ 4.55%', '1/23 ≈ 4.35%'], ['1/24 ≈ 4.17%', '1/25 = 4%'], ['1/26 ≈ 3.85%', '1/27 ≈ 3.70%'], ['1/28 ≈ 3.57%', '1/29 ≈ 3.45%'], ['1/30 = 3⅓%', '1/40 = 2.5%']],
    exs: [
      { q: '62.5% of 1440 = ?', steps: ['62.5% = 5/8', '1440 ÷ 8 = 180', '180 × 5 = 900'] },
      { q: '5/7 শতাংশে?', steps: ['1/7 = 14.2857%', '5 × 14.2857 = 71.4285%', '≈ 71.43%'] },
    ],
  },
  {
    t: '5-এ শেষ সংখ্যার বর্গ ও "এককের যোগ 10"', lvl: 1,
    points: [
      '(a5)² = a × (a + 1) | 25: 85² = 8 × 9 | 25 = 7225।',
      'দশক একই আর এককের যোগ 10: বাঁ অংশ a(a + 1), ডান অংশ একক দুটির গুণফল (2 অঙ্কে)।',
      'একক একই আর দশকের যোগ 10: বাঁ অংশ (দশক×দশক + একক), ডান অংশ একক² (2 অঙ্কে)।',
      '(a.5)² = a(a + 1) + 0.25: 6.5² = 42.25।',
    ],
    formula: ['(10a + 5)² = 100 × a(a + 1) + 25', '(10a + b)(10a + c) = 100 × a(a + 1) + bc, when b + c = 10'],
    exs: [
      { q: '115² = ?', steps: ['আগের অংশ 11', '11 × 12 = 132', '= 13225'] },
      { q: '63 × 67 = ?  এবং  48 × 68 = ?', steps: ['63 × 67: 6 × 7 = 42 | 3 × 7 = 21 → 4221', '48 × 68: একক 8 একই, 4 + 6 = 10', '4 × 6 + 8 = 32 | 8² = 64 → 3264'] },
    ],
  },
  {
    t: 'ভিত্তি পদ্ধতি (Nikhilam): 100 / 1000-এর কাছে', lvl: 2,
    points: [
      'ভিত্তি (10, 100, 1000) থেকে প্রতিটি সংখ্যার বিচ্যুতি লেখো (কম হলে −, বেশি হলে +)।',
      'বাঁ অংশ = একটা সংখ্যা + অন্যটার বিচ্যুতি (আড়াআড়ি)।',
      'ডান অংশ = দুই বিচ্যুতির গুণফল; ভিত্তিতে যত শূন্য ডান অংশে তত অঙ্ক।',
      'একটা কম একটা বেশি হলে ডান অংশ ঋণাত্মক — বাঁ অংশ × ভিত্তি থেকে বিয়োগ।',
    ],
    formula: ['(B + x)(B + y) = B(B + x + y) + xy', 'a × b = (a + (b − B)) × B + (a − B)(b − B)'],
    fig: FIG_BASE,
    exs: [
      { q: '97 × 96 = ?', steps: ['বিচ্যুতি −3, −4', 'বাঁ: 97 − 4 = 93; ডান: 12', '= 9312'] },
      { q: '108 × 95 = ?', steps: ['বিচ্যুতি +8, −5', 'বাঁ: 108 − 5 = 103; ডান: 8 × (−5) = −40', '10300 − 40 = 10260'] },
      { q: '1012 × 994 = ?', steps: ['ভিত্তি 1000, বিচ্যুতি +12, −6', 'বাঁ: 1012 − 6 = 1006; ডান: −72', '1006000 − 72 = 1005928'] },
    ],
  },
  {
    t: 'বর্গ: 50/100/1000-এর কাছে ও (a + b)² কলাম পদ্ধতি', lvl: 2,
    points: [
      '100-এর কাছে: N² = (N ± d) | d² (2 অঙ্ক) — 96² = 92 | 16 = 9216।',
      '50-এর কাছে: N² = (25 ± d) | d² (2 অঙ্ক) — 47² = 22 | 09 = 2209।',
      'গড় গোল সংখ্যা হলে: (M − d)(M + d) = M² − d² — 47 × 53 = 2500 − 9 = 2491, 9.8 × 10.2 = 100 − 0.04 = 99.96।',
      '1000-এর কাছে: (N ± d) | d² (3 অঙ্ক) — 1004² = 1008 | 016 = 1008016।',
      'যেকোনো 2 অঙ্ক: কলাম a² | 2ab | b², ডান থেকে carry — 67² = 36 | 84 | 49 = 4489।',
    ],
    formula: ['(a + b)² = a² + 2ab + b²', '(a − b)² = a² − 2ab + b²', 'N² = (N + d) × 100 + d², where d = N − 100'],
    exs: [
      { q: '58² = ?', steps: ['58 = 50 + 8', 'বাঁ: 25 + 8 = 33; ডান: 64', '= 3364'] },
      { q: '73² = ?', steps: ['a = 7, b = 3: 49 | 42 | 9', 'ডান থেকে: 9; 42 → 2 carry 4; 49 + 4 = 53', '= 5329'] },
    ],
  },
  {
    t: 'আড়াআড়ি গুণ ও 9/99/999/101 দিয়ে গুণ', lvl: 2,
    points: [
      'ab × cd: ডান = b×d, মাঝ = a×d + b×c, বাঁ = a×c; প্রতিটি কলামে এক অঙ্ক রেখে বাকি carry।',
      'N × 99 = N × 100 − N; N × 101 = N × 100 + N; N × 999 = N × 1000 − N।',
      'N × 999 (N তিন অঙ্কের): বাঁ অংশ N − 1, ডান অংশ 999 − (N − 1) — 456 × 999 = 455 | 544।',
      'N × 98 = N × 100 − 2N, N × 102 = N × 100 + 2N।',
    ],
    formula: ['(10a + b)(10c + d) = 100ac + 10(ad + bc) + bd', 'N × 99 = 100N − N', 'N × 101 = 100N + N'],
    fig: FIG_CROSS,
    exs: [
      { q: '43 × 27 = ?', steps: ['ডান: 3 × 7 = 21 → 1, carry 2', 'মাঝ: 4×7 + 3×2 = 34, +2 = 36 → 6, carry 3', 'বাঁ: 4 × 2 + 3 = 11 → 1161'] },
      { q: '7465 × 99 = ?', steps: ['7465 × 100 = 746500', '746500 − 7465', '= 739035'] },
    ],
  },
  {
    t: 'উপ-ভিত্তি পদ্ধতি ও দুই অঙ্কের ঘন', lvl: 3,
    points: [
      'কার্যকরী ভিত্তি W = 200, 300, 50 …: বাঁ অংশ (a + db) × (W/100), ডান অংশ da × db (2 অঙ্ক)।',
      '50-এর কাছে W = 100/2: বাঁ অংশ ÷ 2।',
      'ঘন (ab)³: প্রথম সারি a³ | a²b | ab² | b³; মাঝের দুটোকে 3 গুণ করে যোগ, তারপর carry।',
      'প্রথম সারির প্রতিটি পদ আগেরটার × (b/a) — তাই দ্রুত লেখা যায়।',
    ],
    formula: ['a × b = (a + (b − W)) × W + (a − W)(b − W)', '(10a + b)³ = 1000a³ + 100 × 3a²b + 10 × 3ab² + b³'],
    exs: [
      { q: '204 × 207 = ?', steps: ['W = 200 = 2 × 100; বিচ্যুতি +4, +7', 'বাঁ: (204 + 7) × 2 = 422; ডান: 28', '= 42228'] },
      { q: '23³ = ?', steps: ['a = 2, b = 3: 8 | 12 | 18 | 27 → মাঝের দুটো × 3: 8 | 36 | 54 | 27', 'ডান থেকে: 7 carry 2; 54 + 2 = 56 → 6 carry 5; 36 + 5 = 41 → 1 carry 4; 8 + 4 = 12', '= 12167'] },
    ],
  },
  {
    t: 'উত্তর যাচাই: অঙ্কযোগ (Casting out nines) ও একক অঙ্ক', lvl: 3,
    points: [
      'অঙ্কযোগ (digital root): অঙ্কগুলো যোগ করতে থাকো যতক্ষণ না এক অঙ্ক হয়; 9 = 0 ধরা হয়।',
      'A × B-এর অঙ্কযোগ = (A-এর অঙ্কযোগ × B-এর অঙ্কযোগ)-এর অঙ্কযোগ। যোগ/বিয়োগেও একই নিয়ম।',
      'বিকল্পের একক অঙ্ক আলাদা হলে আগে একক অঙ্ক মেলাও — সবচেয়ে দ্রুত।',
      'সতর্কতা: অঙ্ক উল্টে গেলে (যেমন 4512 ↔ 4152) অঙ্কযোগ বদলায় না — তখন এই পরীক্ষা কাজ করে না।',
    ],
    formula: ['dr(A × B) = dr(dr(A) × dr(B))', 'dr(A + B) = dr(dr(A) + dr(B))'],
    exs: [
      { q: '4378 × 256 = (a) 1120768 (b) 1121768 (c) 1120868', steps: ['4378 → 4+3+7+8 = 22 → 4; 256 → 13 → 4', '4 × 4 = 16 → 7', '1120768 → 25 → 7 ✓; 1121768 → 8 ✗; 1120868 → 8 ✗ → উত্তর (a)'] },
    ],
  },
  {
    t: 'আসন্ন মান ও বীজগাণিতিক সূত্রে সরলীকরণ', lvl: 3,
    points: [
      'আসন্ন মানে প্রতিটি সংখ্যা কাছের পূর্ণসংখ্যা/পূর্ণবর্গে বদলাও; BODMAS মেনে হিসাব।',
      '√ এর ভেতর কাছের পূর্ণবর্গ নাও: √1223 ≈ √1225 = 35।',
      'বিকল্পগুলো অনেক দূরে হলে মোটামুটি হিসাবেই উত্তর বোঝা যায়।',
      '2ab মাঝের পদ দেখলে (a ± b)²; a² − b² দেখলে (a + b)(a − b); হরে a² ∓ ab + b² দেখলে a ± b।',
    ],
    formula: ['a² − b² = (a + b)(a − b)', 'a³ + b³ = (a + b)(a² − ab + b²)', 'a³ − b³ = (a − b)(a² + ab + b²)'],
    exs: [
      { q: '√624.7 × 11.98 + 39.96% of 450.1 ≈ ?', steps: ['√625 = 25, 25 × 12 = 300', '40% of 450 = 180', '300 + 180 = 480'] },
      { q: '7.83² + 2 × 7.83 × 2.17 + 2.17² = ?', steps: ['(a + b)² রূপ', 'a + b = 7.83 + 2.17 = 10', '10² = 100'] },
      { q: '(875² − 125²) = ?', steps: ['(875 + 125)(875 − 125)', '= 1000 × 750', '= 750000'] },
    ],
  },
];

const DRILL = [
  ['m11', 'm5', 'd5', 'comfac'],
  ['pctfrac', 'recip', 'pctcalc', 'fcmp'],
  ['sq5', 'sameten'],
  ['base100', 'm99'],
  ['sqnear', 'absq', 'diffsq'],
  ['mulgen', 'm99'],
  ['subbase', 'cube2'],
  ['digsum'],
  ['approx', 'approx3', 'ident'],
];
lessons.forEach((L, i) => { L.drill = DRILL[i]; });

const notes = {
  concept: [
    'দ্রুত হিসাবের মূল কথা: কঠিন সংখ্যাকে সহজ সংখ্যার কাছাকাছি লেখো — 10, 100, 1000, 50 বা কোনো গোল সংখ্যা ± ছোট বিচ্যুতি।',
    '× 5 = × 10 ÷ 2, × 25 = × 100 ÷ 4, × 125 = × 1000 ÷ 8; ÷ 5 = × 2 ÷ 10 — ভাগকে গুণে বদলাও।',
    'বর্গ ও গুণের প্রায় সব কৌশল আসলে (a + b)² = a² + 2ab + b² এবং (a − b)(a + b) = a² − b² থেকে আসে।',
    'ভিত্তি পদ্ধতি (Nikhilam): দুটি সংখ্যার ভিত্তি থেকে বিচ্যুতি নাও; বাঁ অংশ = সংখ্যা + অন্যটির বিচ্যুতি, ডান অংশ = বিচ্যুতির গুণফল।',
    'কলাম পদ্ধতিতে (আড়াআড়ি গুণ, (a + b)², ঘন) প্রতিটি কলামে একটি অঙ্ক রেখে বাকিটা বাঁয়ে carry করো।',
    'শতাংশ মানে 100-এর ভগ্নাংশ: 12.5% = 1/8, 37.5% = 3/8, 16⅔% = 1/6 — সারণি মুখস্থ থাকলে শতাংশের হিসাব এক লাইনে।',
    'উত্তর মেলানোর দুটি দ্রুত পরীক্ষা: একক অঙ্ক এবং অঙ্কযোগ (digital root, 9 বাদ দিয়ে)।',
    'আসন্ন মানে প্রতিটি সংখ্যা কাছের সুবিধাজনক মানে নাও, BODMAS মেনে হিসাব করো, তারপর সবচেয়ে কাছের বিকল্প বাছো।',
  ],
  patterns: [
    { name: '11 দিয়ে গুণ', identify: 'দেখলেই বুঝবে: যেকোনো সংখ্যা × 11।', method: ['দুই প্রান্তের অঙ্ক একই থাকে', 'মাঝে পাশাপাশি দুটি অঙ্কের যোগফল বসাও', 'ডান থেকে carry নিয়ে লেখো'], ex: { q: '7342 × 11 = ?', steps: ['কলাম: 7 | 7+3 | 3+4 | 4+2 | 2', '= 7 | 10 | 7 | 6 | 2', 'carry নিয়ে = 80762'] }, types: ['m11'] },
    { name: '5, 25, 125 দিয়ে গুণ', identify: 'দেখলেই বুঝবে: × 5, × 25, × 125, × 50, × 250।', method: ['× 5 = × 10 ÷ 2', '× 25 = × 100 ÷ 4', '× 125 = × 1000 ÷ 8'], ex: { q: '3648 × 125 = ?', steps: ['= 3648 × 1000 ÷ 8', '= 36,48,000 ÷ 8', '= 4,56,000'] }, types: ['m5'] },
    { name: '5, 25, 125 দিয়ে ভাগ', identify: 'দেখলেই বুঝবে: ÷ 5, ÷ 25, ÷ 125।', method: ['÷ 5 = × 2 ÷ 10', '÷ 25 = × 4 ÷ 100', '÷ 125 = × 8 ÷ 1000'], ex: { q: '4375 ÷ 125 = ?', steps: ['= 4375 × 8 ÷ 1000', '= 35000 ÷ 1000', '= 35'] }, types: ['d5'] },
    { name: 'সাধারণ উৎপাদক বের করে গুণ', identify: 'দেখলেই বুঝবে: "457 × 68 + 457 × 32", "999 × 999 + 999" — একই সংখ্যা দুটো পদে।', method: ['সাধারণ সংখ্যাটি বাইরে আনো', 'বন্ধনীর ভেতরের যোগ/বিয়োগ করো (সাধারণত 100, 1000)', 'একবার গুণ করো'], ex: { q: '457 × 68 + 457 × 32 = ?', steps: ['= 457 × (68 + 32)', '= 457 × 100', '= 45,700'] }, types: ['comfac'] },
    { name: '9, 99, 999, 101, 1001 দিয়ে গুণ', identify: 'দেখলেই বুঝবে: × 99, × 999, × 101, × 1001।', method: ['99 = 100 − 1, 999 = 1000 − 1', '101 = 100 + 1, 1001 = 1000 + 1', 'বণ্টন সূত্রে গুণ করে যোগ/বিয়োগ'], ex: { q: '4567 × 999 = ?', steps: ['= 4567 × 1000 − 4567', '= 45,67,000 − 4567', '= 45,62,433'] }, types: ['m99'] },
    { name: '5-এ শেষ হওয়া সংখ্যার বর্গ', identify: 'দেখলেই বুঝবে: 35², 85², 115², 24.5 × 24.5।', method: ['শেষের 5 বাদ দিলে থাকে a', 'বাঁ অংশ = a × (a + 1)', 'ডান অংশ = 25'], ex: { q: '115² = ?', steps: ['a = 11', '11 × 12 = 132', '115² = 132 | 25 = 13225'] }, types: ['sq5'] },
    { name: 'দশক একই, এককের যোগ 10', identify: 'দেখলেই বুঝবে: 63 × 67, 82 × 88 — দশকের অঙ্ক এক, একক দুটির যোগ 10।', method: ['বাঁ অংশ = দশক × (দশক + 1)', 'ডান অংশ = একক দুটির গুণফল (2 অঙ্কে)', 'পাশাপাশি বসাও'], ex: { q: '63 × 67 = ?', steps: ['বাঁ: 6 × 7 = 42', 'ডান: 3 × 7 = 21', '= 4221'] }, types: ['sameten'] },
    { name: 'ভিত্তি পদ্ধতি: 100/1000-এর নিচে', identify: 'দেখলেই বুঝবে: 97 × 94, 996 × 988 — দুটোই ভিত্তির একটু নিচে।', method: ['বিচ্যুতি লেখো: 97 → −3, 94 → −6', 'বাঁ অংশ = 97 − 6 (বা 94 − 3) = 91', 'ডান অংশ = (−3) × (−6) = 18, ভিত্তির শূন্য সংখ্যক ঘরে'], ex: { q: '97 × 94 = ?', steps: ['বিচ্যুতি −3, −6', 'বাঁ: 97 − 6 = 91', 'ডান: 3 × 6 = 18', '= 9118'] }, types: ['base100'] },
    { name: 'ভিত্তি পদ্ধতি: ভিত্তির ওপরে / একটি ওপরে একটি নিচে', identify: 'দেখলেই বুঝবে: 104 × 108, 103 × 97।', method: ['বিচ্যুতি +/− সহ লেখো', 'বাঁ অংশ = সংখ্যা + অন্যটির বিচ্যুতি', 'ডান অংশ = বিচ্যুতির গুণফল; ঋণাত্মক হলে বাঁ অংশ থেকে ধার নাও'], ex: { q: '104 × 108 = ?', steps: ['বিচ্যুতি +4, +8', 'বাঁ: 104 + 8 = 112', 'ডান: 4 × 8 = 32', '= 11232'] }, types: ['base100'] },
    { name: 'উপ-ভিত্তি পদ্ধতি (200, 300, 50, 40 …)', identify: 'দেখলেই বুঝবে: 213 × 206, 31 × 43 — কাছের ভিত্তি 10/100-এর গুণিতক।', method: ['কার্যকরী ভিত্তি = k × 10ⁿ (যেমন 200 = 2 × 100)', 'বাঁ অংশ = সংখ্যা + অন্যটির বিচ্যুতি, তারপর × k', 'ডান অংশ = বিচ্যুতির গুণফল (n ঘরে)'], ex: { q: '213 × 206 = ?', steps: ['ভিত্তি 200 = 2 × 100; বিচ্যুতি +13, +6', 'বাঁ: (213 + 6) × 2 = 438', 'ডান: 13 × 6 = 78', '= 43878'] }, types: ['subbase'] },
    { name: '50, 100, 1000-এর কাছের সংখ্যার বর্গ', identify: 'দেখলেই বুঝবে: 47², 96², 1006²।', method: ['100-এর কাছে: N² = (N ± d) | d² (2 ঘর)', '50-এর কাছে: N² = (25 ± d) | d² (2 ঘর)', '1000-এর কাছে: (N ± d) | d² (3 ঘর)'], ex: { q: '47² = ?', steps: ['47 = 50 − 3', 'বাঁ: 25 − 3 = 22', 'ডান: 3² = 09', '= 2209'] }, types: ['sqnear'] },
    { name: '(a + b)² কলাম পদ্ধতিতে বর্গ', identify: 'দেখলেই বুঝবে: যেকোনো দুই অঙ্কের সংখ্যার বর্গ (67², 83²)।', method: ['দশক a, একক b', 'কলাম: a² | 2ab | b²', 'ডান থেকে carry নিয়ে লেখো'], ex: { q: '67² = ?', steps: ['a = 6, b = 7', '36 | 84 | 49', '49 → 9, carry 4; 84 + 4 = 88 → 8, carry 8; 36 + 8 = 44', '= 4489'] }, types: ['absq'] },
    { name: 'গড়ের দুপাশের গুণ (M − d)(M + d)', identify: 'দেখলেই বুঝবে: 47 × 53, 196 × 204, 9.8 × 10.2 — দুটির ঠিক মাঝে গোল সংখ্যা।', method: ['গড় M ও অর্ধ-পার্থক্য d বের করো', 'গুণফল = M² − d²'], ex: { q: '47 × 53 = ?', steps: ['M = 50, d = 3', '50² − 3²', '= 2500 − 9 = 2491'] }, types: ['diffsq'] },
    { name: 'আড়াআড়ি গুণ (Vertically & crosswise)', identify: 'দেখলেই বুঝবে: যেকোনো দুই অঙ্ক × দুই অঙ্ক, কোনো বিশেষ ছাঁচ নেই।', method: ['ডান কলাম = একক × একক', 'মাঝ = আড়াআড়ি দুটি গুণের যোগ', 'বাঁ = দশক × দশক; ডান থেকে carry'], ex: { q: '23 × 41 = ?', steps: ['ডান: 3 × 1 = 3', 'মাঝ: 2 × 1 + 3 × 4 = 14', 'বাঁ: 2 × 4 = 8', '8 | 14 | 3 → 943'] }, types: ['mulgen'] },
    { name: 'দুই অঙ্কের সংখ্যার ঘন', identify: 'দেখলেই বুঝবে: 23³, 57³।', method: ['a = দশক, b = একক', 'কলাম: a³ | 3a²b | 3ab² | b³', 'ডান থেকে carry'], ex: { q: '23³ = ?', steps: ['8 | 3 × 4 × 3 = 36 | 3 × 2 × 9 = 54 | 27', '27 → 7, c 2; 54 + 2 = 56 → 6, c 5', '36 + 5 = 41 → 1, c 4; 8 + 4 = 12', '= 12167'] }, types: ['cube2'] },
    { name: 'শতাংশ ↔ ভগ্নাংশ ও শতাংশ-শৃঙ্খল', identify: 'দেখলেই বুঝবে: "37.5% of 62.5% of 1280", "express 22 2/9% as a fraction"।', method: ['প্রতিটি শতাংশ সারণি থেকে ভগ্নাংশে বদলাও', 'সংখ্যার সাথে আগে কাটাকাটি', 'ধাপে ধাপে গুণ'], ex: { q: '37.5% of 62.5% of 1280 = ?', steps: ['37.5% = 3/8, 62.5% = 5/8', '1280 × 5/8 = 800', '800 × 3/8 = 300'] }, types: ['pctfrac', 'pctcalc'] },
    { name: 'অন্যোন্যক ও 1/7-এর চক্র', identify: 'দেখলেই বুঝবে: "1/7 as a percentage", "value of 1/16 to 2 decimal places"।', method: ['1/1 – 1/30-এর শতাংশ মুখস্থ', '1/7-এর গুণিতক 142857 অঙ্কগুলো ঘুরিয়ে পাওয়া যায়', '1/n-এর গুণিতক = n দিয়ে ভাগ নয়, অন্যোন্যক × লব'], ex: { q: '3/7-কে শতাংশে লেখো।', steps: ['1/7 = 14.2857%', '3/7 = 3 × 14.2857%', '= 42.857% (প্রায় 42.86%)'] }, types: ['recip'] },
    { name: 'ভগ্নাংশের তুলনা (বৃহত্তম/ক্ষুদ্রতম)', identify: 'দেখলেই বুঝবে: "which is the largest of 5/8, 7/11, 3/5"।', method: ['আড়াআড়ি গুণ: a/b বনাম c/d → ad বনাম bc', 'অথবা শতাংশ সারণি দিয়ে দ্রুত দশমিক', 'লব বা হর সমান করে তুলনা'], ex: { q: '5/8 ও 7/11-এর কোনটি বড়?', steps: ['আড়াআড়ি: 5 × 11 = 55, 7 × 8 = 56', '56 > 55', '7/11 বড়'] }, types: ['fcmp'] },
    { name: 'অঙ্কযোগ ও একক অঙ্ক দিয়ে উত্তর যাচাই', identify: 'দেখলেই বুঝবে: বড় গুণ বা বর্গ, বিকল্পগুলো খুব কাছাকাছি।', method: ['আগে একক অঙ্ক মেলাও', 'মিললে digital root (9 বাদ দিয়ে অঙ্কযোগ) মেলাও', 'যে বিকল্পে দুটোই মেলে সেটাই উত্তর'], ex: { q: '4378 × 256 = 1120768 কিনা যাচাই করো।', steps: ['একক: 8 × 6 = 48 → 8 ✓', '4378 → 4, 256 → 4, 4 × 4 = 16 → 7', '1120768 → 25 → 7 ✓'] }, types: ['digsum'] },
    { name: 'আসন্ন মান: শতাংশ, গুণ, ভাগ', identify: 'দেখলেই বুঝবে: "approximately equal to", 39.97%, 649.8, 12.02।', method: ['প্রতিটি সংখ্যা কাছের গোল মানে নাও', 'শতাংশ ভগ্নাংশে', 'BODMAS মেনে হিসাব করে কাছের বিকল্প'], ex: { q: '39.97% of 649.8 + 12.02 × 7.99 ≈ ?', steps: ['40% of 650 = 260', '12 × 8 = 96', '260 + 96 ≈ 356'] }, types: ['approx'] },
    { name: 'আসন্ন মান: বর্গমূল ও বর্গ', identify: 'দেখলেই বুঝবে: √624.8, (9.98)², ∛ 342.9 ধরনের প্রায়-পূর্ণবর্গ/ঘন।', method: ['কাছের পূর্ণবর্গ/ঘন খোঁজো (624.8 → 625)', 'মূল বা বর্গ নাও', 'বাকি হিসাব করো'], ex: { q: '√624.8 × 4.02 + (9.98)² ≈ ?', steps: ['√625 = 25, 25 × 4 = 100', '10² = 100', '100 + 100 ≈ 200'] }, types: ['approx3'] },
    { name: 'সূত্র দিয়ে সরলীকরণ (a² − b², a³ ± b³)', identify: 'দেখলেই বুঝবে: "(764² − 236²) ÷ 528", বড় বর্গের পার্থক্য।', method: ['a, b চিনে নাও; হর প্রায়ই a − b বা a + b', 'a² − b² = (a + b)(a − b)', 'কাটাকাটি করে বাকিটা লেখো'], ex: { q: '(764² − 236²) ÷ 528 = ?', steps: ['764 − 236 = 528', '(764 + 236)(764 − 236) ÷ 528', '= 764 + 236 = 1000'] }, types: ['ident'] },
  ],
  mistakes: [
    '× 11-এ মাঝের যোগফল 10 বা বেশি হলে carry বাঁয়ে না দেওয়া।',
    'ভিত্তি 1000-এ ডান অংশ 3 ঘরে না লেখা (996 × 998 = 994 | 008)।',
    'একটি বিচ্যুতি ধনাত্মক, একটি ঋণাত্মক হলে ডান অংশের − চিহ্ন ভুলে যাওয়া।',
    'উপ-ভিত্তিতে বাঁ অংশকে k দিয়ে গুণ না করা।',
    '50-এর কাছের বর্গে বাঁ অংশ 25 ± d না নিয়ে 50 ± d নেওয়া।',
    '5-এ শেষ দশমিকের বর্গে (24.5²) দশমিক ঘর ভুল করা: 24 × 25 = 600 → 600.25।',
    'শতাংশ-শৃঙ্খলে ভগ্নাংশ ভুল (62.5% = 5/8, 6.25% = 1/16) ধরা।',
    'অঙ্কযোগ মিললেই নিশ্চিত ধরা — একক অঙ্কও মিলিয়ে নাও।',
    'আসন্ন মানে সব সংখ্যা একদিকে গোল করে বড় ত্রুটি তৈরি করা।',
  ],
  revise: [
    'N × 5 = N × 10 ÷ 2; N × 25 = N × 100 ÷ 4; N × 125 = N × 1000 ÷ 8',
    'N × 99 = N × 100 − N; N × 101 = N × 100 + N',
    '(a5)² = a(a + 1) | 25',
    'Same tens, units sum 10: a(a + 1) | (b × c)',
    'Base method: left = N1 + d2, right = d1 × d2',
    'Near 50: N² = (25 ± d) | d²; near 100: N² = (N ± d) | d²',
    '(a + b)² columns: a² | 2ab | b²',
    '(a + b)³ columns: a³ | 3a²b | 3ab² | b³',
    '(M − d)(M + d) = M² − d²',
    'a × b ± a × c = a × (b ± c); N² + N = N(N + 1)',
    '1/7 = 14.2857%, 1/8 = 12.5%, 1/9 = 11.11%, 1/11 = 9.09%, 1/12 = 8.33%, 1/16 = 6.25%',
    'a/b > c/d ⇔ ad > bc',
    'Digital root of product = product of digital roots (mod 9)',
    'a² − b² = (a + b)(a − b); (a³ + b³)/(a² − ab + b²) = a + b',
  ],
};

const calcs = [
  {
    id: 'base', name: 'ভিত্তি পদ্ধতিতে গুণ', fields: [{ k: 'a', l: '১ম সংখ্যা', d: 97 }, { k: 'b', l: '২য় সংখ্যা', d: 96 }, { k: 'B', l: 'ভিত্তি (10/100/1000/200 …)', d: 100 }],
    run: ({ a, b, B }) => {
      if (![a, b, B].every((x) => Number.isInteger(x) && x > 0)) return null;
      const da = a - B, db = b - B, L = a + db, R = da * db;
      return { ans: `${a} × ${b} = ${f(a * b)}`, steps: [`বিচ্যুতি: ${a} − ${B} = ${P(da)}, ${b} − ${B} = ${P(db)}`, `বাঁ অংশ = ${a} ${sgn(db)} = ${L}`, `ডান অংশ = ${P(da)} × ${P(db)} = ${R}`, `উত্তর = ${L} × ${B} ${sgn(R)} = ${f(a * b)}`] };
    },
  },
  {
    id: 'sq', name: 'বর্গ (a + b)² কলাম পদ্ধতি', fields: [{ k: 'n', l: 'সংখ্যা (2–3 অঙ্ক)', d: 67 }],
    run: ({ n }) => {
      if (!Number.isInteger(n) || n < 10 || n > 999) return null;
      const a = Math.floor(n / 10), b = n % 10, C = [a * a, 2 * a * b, b * b];
      return { ans: `${n}² = ${f(n * n)}`, steps: [`a = ${a}, b = ${b}`, `a² | 2ab | b² = ${C.join(' | ')}`, `carry নিয়ে = ${f(Number(cols(C)))}`] };
    },
  },
  {
    id: 'cube', name: 'দুই অঙ্কের ঘন', fields: [{ k: 'n', l: 'সংখ্যা (11–99)', d: 23 }],
    run: ({ n }) => {
      if (!Number.isInteger(n) || n < 10 || n > 99) return null;
      const a = Math.floor(n / 10), b = n % 10, C = [a ** 3, 3 * a * a * b, 3 * a * b * b, b ** 3];
      return { ans: `${n}³ = ${f(n ** 3)}`, steps: [`প্রথম সারি: ${a ** 3} | ${a * a * b} | ${a * b * b} | ${b ** 3}`, `মাঝের দুটো × 3: ${C.join(' | ')}`, `carry নিয়ে = ${f(Number(cols(C)))}`] };
    },
  },
  {
    id: 'dr', name: 'অঙ্কযোগ যাচাই (গুণফল)', fields: [{ k: 'a', l: 'A', d: 4378 }, { k: 'b', l: 'B', d: 256 }, { k: 'c', l: 'যাচাই করার উত্তর', d: 1120768 }],
    run: ({ a, b, c }) => {
      if (![a, b, c].every((x) => Number.isInteger(x) && x > 0)) return null;
      const e = dr(dr(a) * dr(b)), ok = dr(c) === e;
      return { ans: ok ? 'অঙ্কযোগ মেলে (সম্ভাব্য সঠিক)' : 'অঙ্কযোগ মেলে না — উত্তর ভুল', steps: [`dr(${a}) = ${dr(a)}, dr(${b}) = ${dr(b)}`, `প্রত্যাশিত dr = dr(${dr(a)} × ${dr(b)}) = ${e}`, `dr(${c}) = ${dr(c)}`, `আসল গুণফল = ${f(a * b)}`] };
    },
  },
  {
    id: 'frac', name: 'ভগ্নাংশ ↔ শতাংশ', fields: [{ k: 'p', l: 'লব', d: 3 }, { k: 'q', l: 'হর', d: 8 }],
    run: ({ p, q }) => {
      if (!q || !isFinite(p)) return null;
      const v = (p / q) * 100, g = gcd(Math.abs(Math.round(p)), Math.abs(Math.round(q))) || 1;
      return { ans: `${p}/${q} = ${f(v)}%`, steps: [`লঘিষ্ঠ আকার: ${Math.round(p) / g}/${Math.round(q) / g}`, `1/${q} = ${f(100 / q)}%`, `${p} × ${f(100 / q)}% ≈ ${f(v)}%`] };
    },
  },
];

export default { id: 'fastcalc', icon: '⚡', en: 'Fast Calculation (Vedic Maths)', bn: 'দ্রুত গণনা (বৈদিক গণিত)', color: '#e11d48', types, lessons, calcs, notes };
