import { ri, pick, gcd, fmt as f, mk as mk0 } from '../util.js';

// integer answers get integer distractors (a stray decimal would give the answer away)
const mk = (o) => mk0({ ...o, wrong: Number.isInteger(o.ans) ? (o.wrong || []).map(Math.round) : o.wrong });

const lcm = (a, b) => (a / gcd(a, b)) * b;
const divs = (n, lo, hi) => { const r = []; for (let i = lo; i <= Math.min(n, hi); i++) if (n % i === 0) r.push(i); return r; };
const ITEMS = [['pens', 'কলম'], ['notebooks', 'খাতা'], ['chairs', 'চেয়ার'], ['bulbs', 'বাল্ব'], ['shirts', 'জামা']];
const JOBS = [['dig a canal', 'একটি খাল কাটতে'], ['build a wall', 'একটি দেয়াল গাঁথতে'], ['repair a road', 'একটি রাস্তা মেরামত করতে'], ['harvest a field', 'একটি মাঠের ফসল কাটতে']];
const LEN = [['metres of wall', 'মিটার দেয়াল'], ['metres of road', 'মিটার রাস্তা'], ['metres of trench', 'মিটার নালা']];

const types = [
  {
    id: 'unit', lvl: 1, bn: 'একক পদ্ধতি (দাম)',
    gen() {
      const u = ri(5, 200), n = ri(3, 25), C = n * u, [ie, ib] = pick(ITEMS);
      if (Math.random() < 0.5) {
        let m; do { m = ri(2, 40); } while (m === n);
        return mk({
          en: `If ${n} ${ie} cost ₹${f(C)}, what will ${m} ${ie} cost?`,
          bn: `${n}টি ${ib}-এর দাম ₹${f(C)} হলে ${m}টি ${ib}-এর দাম কত?`,
          ans: m * u, pre: '₹', wrong: [(C * n) / m, C + (m - n), u * (m + 1)],
          steps: [`1টির দাম = ${f(C)} ÷ ${n} = ₹${u}`, `${m}টির দাম = ${m} × ${u}`, `= ₹${f(m * u)}`],
          trick: 'জিনিস বেশি → দাম বেশি (সরল সমানুপাত)। তাই উত্তর = দাম × নতুন সংখ্যা ÷ পুরনো সংখ্যা।',
        });
      }
      const m = ri(2, 40), X = m * u;
      return mk({
        en: `If ${n} ${ie} cost ₹${f(C)}, how many ${ie} can be bought for ₹${f(X)}?`,
        bn: `${n}টি ${ib}-এর দাম ₹${f(C)} হলে ₹${f(X)} দিয়ে কয়টি ${ib} কেনা যাবে?`,
        ans: m, wrong: [m + 1, m - 1, Math.round((X * u) / C)],
        steps: [`1টির দাম = ${f(C)} ÷ ${n} = ₹${u}`, `সংখ্যা = ${f(X)} ÷ ${u}`, `= ${m}টি`],
        trick: 'আগে "1টির দাম" বের করো — তারপর গুণ বা ভাগ ঠিক করা সহজ।',
      });
    },
  },
  {
    id: 'mendays', lvl: 1, bn: 'লোক বাড়লে দিন কমে',
    gen() {
      let M1, D1, opts;
      do { M1 = ri(4, 30); D1 = ri(5, 40); opts = divs(M1 * D1, 2, 60).filter((v) => v !== M1 && (M1 * D1) / v <= 90 && (M1 * D1) / v >= 2); } while (!opts.length);
      const M2 = pick(opts), D2 = (M1 * D1) / M2, [je, jb] = pick(JOBS), askD = Math.random() < 0.6;
      if (askD) return mk({
        en: `${M1} men can ${je} in ${D1} days. In how many days can ${M2} men do the same work?`,
        bn: `${M1} জন লোক ${D1} দিনে ${jb} পারে। ${M2} জন লোক একই কাজ কত দিনে করবে?`,
        ans: D2, wrong: [(D1 * M2) / M1, D1 + (M1 - M2), D1],
        steps: [`মোট কাজ = ${M1} × ${D1} = ${M1 * D1} জন-দিন`, `${M2} জন লাগবে ${M1 * D1} ÷ ${M2}`, `= ${D2} দিন`],
        trick: 'লোক বাড়লে দিন কমে — ব্যস্ত সমানুপাত। তাই M₁D₁ = M₂D₂।',
      });
      return mk({
        en: `${M1} men can ${je} in ${D1} days. How many men are needed to do it in ${D2} days?`,
        bn: `${M1} জন লোক ${D1} দিনে ${jb} পারে। ${D2} দিনে করতে কত জন লোক লাগবে?`,
        ans: M2, wrong: [(M1 * D2) / D1, M1 + (D1 - D2), M1],
        steps: [`মোট কাজ = ${M1} × ${D1} = ${M1 * D1} জন-দিন`, `লোক = ${M1 * D1} ÷ ${D2}`, `= ${M2} জন`],
        trick: 'কম দিনে করতে হলে বেশি লোক লাগবে — উত্তর বাড়বে না কমবে আগে ভেবে নাও।',
      });
    },
  },
  {
    id: 'speed', lvl: 1, bn: 'গতি ও সময় (ব্যস্ত)',
    gen() {
      let s1, s2, D;
      do { s1 = ri(6, 18) * 5; s2 = ri(6, 18) * 5; D = lcm(s1, s2) * ri(1, 3); } while (s1 === s2 || D > 900);
      const t1 = D / s1, t2 = D / s2;
      return mk({
        en: `A car travelling at ${s1} km/h covers a certain distance in ${t1} hours. How long will it take to cover the same distance at ${s2} km/h?`,
        bn: `একটি গাড়ি ${s1} কিমি/ঘণ্টা বেগে একটি দূরত্ব ${t1} ঘণ্টায় যায়। ${s2} কিমি/ঘণ্টা বেগে একই দূরত্ব যেতে কত সময় লাগবে?`,
        ans: t2, unit: ' hrs', wrong: [(t1 * s2) / s1, t1 + (s1 - s2) / 10, t1],
        steps: [`দূরত্ব = ${s1} × ${t1} = ${D} কিমি`, `নতুন সময় = ${D} ÷ ${s2}`, `= ${t2} ঘণ্টা`],
        trick: 'দূরত্ব একই হলে বেগ × সময় স্থির: s₁t₁ = s₂t₂।',
      });
    },
  },
  {
    id: 'machine', lvl: 1, bn: 'যন্ত্র ও উৎপাদন (সরল)',
    gen() {
      let M1, M2, H1, H2;
      do { M1 = ri(2, 12); M2 = ri(2, 12); H1 = ri(2, 10); H2 = ri(2, 10); } while (M1 === M2 || H1 === H2);
      const r = ri(2, 20), U1 = r * M1 * H1, U2 = r * M2 * H2;
      return mk({
        en: `${M1} identical machines produce ${U1} units in ${H1} hours. How many units will ${M2} such machines produce in ${H2} hours?`,
        bn: `${M1}টি একই রকম যন্ত্র ${H1} ঘণ্টায় ${U1}টি জিনিস তৈরি করে। এরকম ${M2}টি যন্ত্র ${H2} ঘণ্টায় কতটি তৈরি করবে?`,
        ans: U2, wrong: [(U1 * M2) / M1, (U1 * H2) / H1, (U1 * M1 * H2) / (M2 * H1)],
        steps: [`1টি যন্ত্র 1 ঘণ্টায় = ${U1} ÷ (${M1} × ${H1}) = ${r}টি`, `${M2}টি যন্ত্র ${H2} ঘণ্টায় = ${r} × ${M2} × ${H2}`, `= ${U2}টি`],
        trick: 'যন্ত্র বেশি → বেশি উৎপাদন; সময় বেশি → বেশি উৎপাদন। দুটোই সরল, তাই দুটো দিয়েই গুণ।',
      });
    },
  },
  {
    id: 'mdh', lvl: 2, bn: 'M₁D₁H₁ = M₂D₂H₂',
    gen() {
      const H = [4, 5, 6, 7, 8, 9, 10, 12];
      let M1, D1, H1, M2, D2, H2, P;
      do { M1 = ri(5, 40); D1 = ri(4, 40); H1 = pick(H); M2 = ri(5, 40); H2 = pick(H); P = M1 * D1 * H1; D2 = P / (M2 * H2); } while (!Number.isInteger(D2) || D2 < 2 || D2 > 80 || M2 === M1 || H2 === H1 || D2 === D1);
      const [je, jb] = pick(JOBS), ask = pick(['D', 'H', 'M']);
      const q = {
        D: [`In how many days can ${M2} men working ${H2} hours a day do it?`, `${M2} জন লোক দৈনিক ${H2} ঘণ্টা কাজ করে কত দিনে একই কাজ শেষ করবে?`, D2, 'দিন', [P / M2 / H1, (D1 * M1) / M2, (D1 * H1) / H2]],
        H: [`How many hours a day must ${M2} men work to finish it in ${D2} days?`, `${M2} জন লোক ${D2} দিনে কাজটি শেষ করতে দৈনিক কত ঘণ্টা কাজ করবে?`, H2, 'ঘণ্টা', [(H1 * M1) / M2, (H1 * D1) / D2, (H1 * M2) / M1]],
        M: [`How many men working ${H2} hours a day can finish it in ${D2} days?`, `দৈনিক ${H2} ঘণ্টা কাজ করে ${D2} দিনে কাজটি শেষ করতে কত জন লোক লাগবে?`, M2, 'জন', [(M1 * D1) / D2, (M1 * H1) / H2, (M1 * D2) / D1]],
      }[ask];
      const known = { D: `${M2} × ${H2}`, H: `${M2} × ${D2}`, M: `${D2} × ${H2}` }[ask];
      return mk({
        en: `${M1} men working ${H1} hours a day can ${je} in ${D1} days. ${q[0]}`,
        bn: `${M1} জন লোক দৈনিক ${H1} ঘণ্টা কাজ করে ${D1} দিনে ${jb} পারে। ${q[1]}`,
        ans: q[2], wrong: q[4],
        steps: ['কাজ একই, তাই M₁D₁H₁ = M₂D₂H₂', `${M1} × ${D1} × ${H1} = ${P}`, `অজানা = ${P} ÷ (${known}) = ${q[2]} ${q[3]}`],
        trick: 'লোক, দিন, ঘণ্টা — তিনটেই কাজের সাথে ব্যস্ত সম্পর্কে একে অপরের সাথে; গুণফল স্থির থাকে।',
      });
    },
  },
  {
    id: 'more', lvl: 2, bn: 'মাঝপথে আরও লোক লাগলে',
    gen() {
      let M1, D1, d, rem, r, extra;
      do {
        M1 = ri(6, 40); D1 = ri(10, 60); d = ri(2, D1 - 5); rem = D1 - d;
        const op = divs(M1 * rem, 2, rem - 1).filter((v) => (M1 * rem) / v - M1 <= 60);
        r = op.length ? pick(op) : 0; extra = r ? (M1 * rem) / r - M1 : 0;
      } while (!r || extra < 1);
      return mk({
        en: `${M1} men can complete a work in ${D1} days. After working for ${d} days, how many more men must be employed to finish the remaining work in ${r} days?`,
        bn: `${M1} জন লোক একটি কাজ ${D1} দিনে শেষ করতে পারে। ${d} দিন কাজ করার পর বাকি কাজ ${r} দিনে শেষ করতে আরও কত জন লোক লাগবে?`,
        ans: extra, wrong: [extra + M1, (M1 * D1) / r - M1, extra * 2],
        steps: [`${d} দিন পর বাকি কাজ = ${M1} জন × ${rem} দিন = ${M1 * rem} জন-দিন`, `${r} দিনে করতে লোক = ${M1 * rem} ÷ ${r} = ${extra + M1}`, `অতিরিক্ত = ${extra + M1} − ${M1} = ${extra} জন`],
        trick: `প্রশ্ন "আরও কত জন" চাইছে — মোট লোক (${extra + M1}) উত্তর নয়।`,
      });
    },
  },
  {
    id: 'food', lvl: 2, bn: 'খাদ্য-রসদ',
    gen() {
      const join = Math.random() < 0.5;
      if (Math.random() < 0.7) {
        let M, D, d, m, ans;
        do { M = ri(10, 120) * 10; D = ri(20, 90); d = ri(3, D - 10); m = ri(1, 60) * 10; ans = (M * (D - d)) / (join ? M + m : M - m); } while (!join && m >= M || !Number.isInteger(ans) || ans < 2);
        const alt = (M * (D - d)) / (join ? M - m : M + m);
        return mk({
          en: `A fort had provisions for ${M} soldiers for ${D} days. After ${d} days, ${m} soldiers ${join ? 'joined' : 'left'}. For how many days will the remaining food last?`,
          bn: `একটি দুর্গে ${M} জন সৈন্যের ${D} দিনের খাবার ছিল। ${d} দিন পর ${m} জন সৈন্য ${join ? 'যোগ দিল' : 'চলে গেল'}। বাকি খাবার আর কত দিন চলবে?`,
          ans, wrong: [D - d, alt, (M * D) / (join ? M + m : M - m)],
          steps: [`${d} দিন পর ${M} জনের খাবার বাকি ${D - d} দিনের`, `বাকি খাবার = ${M} × ${D - d} = ${M * (D - d)} জন-দিন`, `এখন লোক = ${M} ${join ? '+' : '−'} ${m} = ${join ? M + m : M - m}`, `দিন = ${M * (D - d)} ÷ ${join ? M + m : M - m} = ${ans}`],
          trick: 'আগে যে দিনগুলো খাওয়া হয়ে গেছে সেগুলো বাদ দিয়ে তারপর ভাগ করো।',
        });
      }
      let M, D, D2, N;
      do { M = ri(10, 120) * 10; D = ri(20, 80); D2 = D + ri(2, 30); N = (M * D) / D2; } while (!Number.isInteger(N));
      return mk({
        en: `A garrison of ${M} men has food for ${D} days. How many men must leave so that the same food lasts for ${D2} days?`,
        bn: `${M} জন সৈন্যের একটি দলের ${D} দিনের খাবার আছে। কত জনকে চলে যেতে হবে যাতে একই খাবার ${D2} দিন চলে?`,
        ans: M - N, wrong: [N, (M * (D2 - D)) / D, M - (M * D2) / D],
        steps: [`মোট খাবার = ${M} × ${D} = ${M * D} জন-দিন`, `${D2} দিন চলবে ${M * D} ÷ ${D2} = ${N} জনের`, `চলে যেতে হবে = ${M} − ${N} = ${M - N} জন`],
        trick: 'থাকবে কত জন আর চলে যাবে কত জন — প্রশ্ন কোনটা চাইছে খেয়াল করো।',
      });
    },
  },
  {
    id: 'wages', lvl: 2, bn: 'মজুরি: লোক ও দিন (সরল)',
    gen() {
      let M1, D1, D2, M2;
      do { M1 = ri(3, 20); D1 = ri(3, 30); M2 = ri(3, 20); D2 = ri(3, 30); } while (M1 === M2 || D1 === D2);
      const r = ri(5, 60) * 10, E1 = r * M1 * D1, E2 = r * M2 * D2;
      return mk({
        en: `${M1} labourers earn ₹${f(E1)} in ${D1} days. How many labourers will earn ₹${f(E2)} in ${D2} days at the same rate?`,
        bn: `${M1} জন শ্রমিক ${D1} দিনে ₹${f(E1)} আয় করে। একই হারে কত জন শ্রমিক ${D2} দিনে ₹${f(E2)} আয় করবে?`,
        ans: M2, wrong: [(M1 * E2) / E1, (M1 * D2 * E2) / (D1 * E1), (M1 * D1) / D2],
        steps: [`1 জনের 1 দিনের মজুরি = ${f(E1)} ÷ (${M1} × ${D1}) = ₹${r}`, `${D2} দিনে 1 জন পায় ${r} × ${D2} = ₹${f(r * D2)}`, `শ্রমিক = ${f(E2)} ÷ ${f(r * D2)} = ${M2} জন`],
        trick: 'আয় ∝ লোক × দিন। আগে "1 জনের 1 দিনের মজুরি" বের করলে আর ভুল হয় না।',
      });
    },
  },
  {
    id: 'mdhw', lvl: 3, bn: 'M₁D₁H₁/W₁ = M₂D₂H₂/W₂',
    gen() {
      const H = [4, 5, 6, 7, 8, 9, 10, 12];
      let M1, D1, H1, M2, D2, H2, w1, w2, P1, P2, ask, guard = 0;
      do {
        [w1, w2] = [ri(1, 6), ri(1, 6)]; M1 = ri(5, 40); D1 = ri(4, 40); H1 = pick(H); P1 = M1 * D1 * H1;
        ask = pick(['D', 'H', 'M']); P2 = (P1 * w2) / w1;
        M2 = ri(5, 60); D2 = ri(3, 60); H2 = pick(H);
        if (ask === 'D') D2 = P2 / (M2 * H2); else if (ask === 'H') H2 = P2 / (M2 * D2); else M2 = P2 / (D2 * H2);
        guard++;
      } while (guard < 5000 && (w1 === w2 || !Number.isInteger(P2) || !Number.isInteger(ask === 'D' ? D2 : ask === 'H' ? H2 : M2) || D2 < 2 || D2 > 90 || H2 < 2 || H2 > 14 || M2 < 2 || M2 > 120));
      const t = pick([10, 20, 30, 40, 50, 60]), W1 = w1 * t, W2 = w2 * t, [le, lb] = pick(LEN), ans = { D: D2, H: H2, M: M2 }[ask];
      const others = { D: [M2, H2], H: [M2, D2], M: [D2, H2] }[ask];
      const ignoreW = P1 / (others[0] * others[1]);
      const qEn = { D: `In how many days will ${M2} men working ${H2} hours a day make ${W2} ${le}?`, H: `How many hours a day must ${M2} men work to make ${W2} ${le} in ${D2} days?`, M: `How many men working ${H2} hours a day are needed to make ${W2} ${le} in ${D2} days?` }[ask];
      const qBn = { D: `${M2} জন দৈনিক ${H2} ঘণ্টা কাজ করে ${W2} ${lb} কত দিনে তৈরি করবে?`, H: `${M2} জন ${D2} দিনে ${W2} ${lb} তৈরি করতে দৈনিক কত ঘণ্টা কাজ করবে?`, M: `দৈনিক ${H2} ঘণ্টা কাজ করে ${D2} দিনে ${W2} ${lb} তৈরি করতে কত জন লাগবে?` }[ask];
      return mk({
        en: `${M1} men working ${H1} hours a day can make ${W1} ${le} in ${D1} days. ${qEn}`,
        bn: `${M1} জন লোক দৈনিক ${H1} ঘণ্টা কাজ করে ${D1} দিনে ${W1} ${lb} তৈরি করে। ${qBn}`,
        ans, wrong: [ignoreW, (P1 * W1) / (W2 * others[0] * others[1]), ans + 1],
        steps: ['সূত্র: M₁D₁H₁/W₁ = M₂D₂H₂/W₂', `${M1} × ${D1} × ${H1}/${W1} = ${others[0]} × ${others[1]} × অজানা/${W2}`, `অজানা = ${P1} × ${W2} ÷ (${W1} × ${others[0]} × ${others[1]})`, `= ${ans}`],
        trick: 'কাজ (W) বেশি হলে লোক/দিন/ঘণ্টা বেশি লাগে — তাই W সবসময় হরে বসে। W ভুলে গেলে উত্তর মেলে না।',
      });
    },
  },
  {
    id: 'vary', lvl: 3, bn: 'যুগ্ম ভেদ (x ∝ y/z)',
    gen() {
      let k, y1, z1, y2, z2, x1, x2;
      do { k = ri(2, 12); y1 = ri(2, 20); z1 = ri(2, 12); y2 = ri(2, 20); z2 = ri(2, 12); x1 = (k * y1) / z1; x2 = (k * y2) / z2; } while (!Number.isInteger(x1) || !Number.isInteger(x2) || y1 === y2 || z1 === z2 || x1 === x2);
      return mk({
        en: `x varies directly as y and inversely as z. When y = ${y1} and z = ${z1}, x = ${x1}. Find x when y = ${y2} and z = ${z2}.`,
        bn: `x, y-এর সাথে সরল ভেদে এবং z-এর সাথে ব্যস্ত ভেদে আছে। y = ${y1} ও z = ${z1} হলে x = ${x1}। y = ${y2} ও z = ${z2} হলে x কত?`,
        ans: x2, wrong: [(x1 * y2) / y1, (x1 * z1) / z2, (x1 * y2 * z2) / (y1 * z1)],
        steps: ['x = k × y/z', `${x1} = k × ${y1}/${z1} → k = ${x1} × ${z1}/${y1} = ${k}`, `x = ${k} × ${y2}/${z2}`, `= ${x2}`],
        trick: 'প্রথমে ধ্রুবক k বের করো, তারপর নতুন মান বসাও। ব্যস্ত ভেদের রাশি হরে যায়।',
      });
    },
  },
  {
    id: 'varsq', lvl: 3, bn: 'বর্গ/বর্গমূলের ভেদ',
    gen() {
      const kind = pick(['sq', 'inv', 'rt']);
      let a1, a2, b1, b2, k;
      if (kind === 'sq') { do { b1 = ri(2, 12); b2 = ri(2, 12); } while (b1 === b2); k = ri(1, 6); a1 = k * b1 * b1; a2 = k * b2 * b2; }
      else if (kind === 'inv') { do { b1 = ri(1, 6); b2 = ri(1, 6); } while (b1 === b2); k = lcm(b1 * b1, b2 * b2) * ri(1, 3); a1 = k / (b1 * b1); a2 = k / (b2 * b2); }
      else { let s1, s2; do { s1 = ri(2, 12); s2 = ri(2, 12); } while (s1 === s2); b1 = s1 * s1; b2 = s2 * s2; k = ri(2, 10); a1 = k * s1; a2 = k * s2; }
      const rel = { sq: ['directly as the square of B', 'B-এর বর্গের সাথে সরল ভেদে', 'A = kB²'], inv: ['inversely as the square of B', 'B-এর বর্গের সাথে ব্যস্ত ভেদে', 'A = k/B²'], rt: ['directly as the square root of B', 'B-এর বর্গমূলের সাথে সরল ভেদে', 'A = k√B'] }[kind];
      const kStep = { sq: `k = ${a1}/${b1}² = ${k}`, inv: `k = ${a1} × ${b1}² = ${k}`, rt: `k = ${a1}/√${b1} = ${k}` }[kind];
      const aStep = { sq: `A = ${k} × ${b2}² = ${a2}`, inv: `A = ${k}/${b2}² = ${a2}`, rt: `A = ${k} × √${b2} = ${a2}` }[kind];
      return mk({
        en: `A varies ${rel[0]}. If A = ${a1} when B = ${b1}, find A when B = ${b2}.`,
        bn: `A, ${rel[1]} আছে। B = ${b1} হলে A = ${a1}। B = ${b2} হলে A কত?`,
        ans: a2, wrong: [(a1 * b2) / b1, (a1 * b1) / b2, kind === 'inv' ? (a1 * b2 * b2) / (b1 * b1) : (a1 * b1 * b1) / (b2 * b2)],
        steps: [rel[2], kStep, aStep],
        trick: 'B দ্বিগুণ হলে: বর্গের সরল ভেদে A চার গুণ, বর্গের ব্যস্ত ভেদে A এক-চতুর্থাংশ, বর্গমূলের ভেদে A √2 গুণ।',
      });
    },
  },
  {
    id: 'rate', lvl: 1, bn: 'হার ও একক রূপান্তর',
    gen() {
      const c = ri(0, 2);
      if (c === 0) {
        const k = ri(8, 25), fl = ri(3, 12), F = ri(4, 45), d = k * fl;
        if (F === fl) return types[types.findIndex((t) => t.id === 'rate')].gen();
        return mk({
          en: `A car covers ${d} km on ${fl} litres of petrol. How far will it go on ${F} litres?`,
          bn: `একটি গাড়ি ${fl} লিটার পেট্রোলে ${d} কিমি যায়। ${F} লিটারে কত কিমি যাবে?`,
          ans: k * F, unit: ' km', wrong: [(d * fl) / F, d + F, k * (F + 1)],
          steps: [`1 লিটারে = ${d} ÷ ${fl} = ${k} কিমি`, `${F} লিটারে = ${k} × ${F}`, `= ${k * F} কিমি`],
          trick: 'পেট্রোল বেশি → দূরত্ব বেশি (সরল)।',
        });
      }
      if (c === 1) {
        const t = pick([2, 3, 4, 5, 6, 10, 12, 15]), p = ri(2, 9), m = p * t, h = ri(1, 6), ans = (60 * h) / t;
        return mk({
          en: `A typist types ${p} pages in ${m} minutes. How many pages will she type in ${h} hour${h > 1 ? 's' : ''} at the same speed?`,
          bn: `একজন টাইপিস্ট ${m} মিনিটে ${p} পাতা টাইপ করেন। একই গতিতে ${h} ঘণ্টায় কত পাতা টাইপ করবেন?`,
          ans, wrong: [(p * h) / m * 10, p * h, (m * h) / p],
          steps: [`1 পাতায় সময় = ${m} ÷ ${p} = ${t} মিনিট`, `${h} ঘণ্টা = ${60 * h} মিনিট`, `পাতা = ${60 * h} ÷ ${t} = ${ans}`],
          trick: 'আগে একক মিলাও: ঘণ্টাকে মিনিটে বদলাও (× 60)।',
        });
      }
      const u = ri(2, 15), dz = ri(2, 6), X = 12 * dz * u, n = ri(5, 50), [fe, fb] = pick([['bananas', 'কলা'], ['eggs', 'ডিম'], ['oranges', 'কমলালেবু']]);
      return mk({
        en: `If ${dz} dozen ${fe} cost ₹${X}, what is the cost of ${n} ${fe}?`,
        bn: `${dz} ডজন ${fb}-র দাম ₹${X} হলে ${n}টি ${fb}-র দাম কত?`,
        ans: n * u, pre: '₹', wrong: [(X * n) / dz, (X / dz) * n / 10, n * u + 12],
        steps: [`${dz} ডজন = ${dz} × 12 = ${12 * dz}টি`, `1টির দাম = ${X} ÷ ${12 * dz} = ₹${u}`, `${n}টির দাম = ${n} × ${u} = ₹${n * u}`],
        trick: 'ডজনকে আগে সংখ্যায় (× 12) বদলাও, নইলে উত্তর 12 গুণ ভুল হয়।',
      });
    },
  },
  {
    id: 'earn', lvl: 1, bn: 'মজুরি: মোট আয়',
    gen() {
      let M1, D1, D2, M2;
      do { M1 = ri(3, 25); D1 = ri(3, 30); M2 = ri(3, 25); D2 = ri(3, 30); } while (M1 === M2 || D1 === D2);
      const r = ri(10, 80) * 10, E1 = r * M1 * D1, E2 = r * M2 * D2, [we, wb] = pick([['labourers', 'শ্রমিক'], ['workers', 'কর্মী'], ['masons', 'রাজমিস্ত্রি']]);
      return mk({
        en: `${M1} ${we} earn ₹${f(E1)} in ${D1} days. How much will ${M2} ${we} earn in ${D2} days at the same rate?`,
        bn: `${M1} জন ${wb} ${D1} দিনে ₹${f(E1)} আয় করে। একই হারে ${M2} জন ${wb} ${D2} দিনে কত আয় করবে?`,
        ans: E2, pre: '₹', wrong: [(E1 * M2) / M1, (E1 * D2) / D1, (E1 * M1 * D2) / (M2 * D1)],
        steps: [`1 জনের 1 দিনের আয় = ${f(E1)} ÷ (${M1} × ${D1}) = ₹${r}`, `${M2} জন × ${D2} দিন = ${M2 * D2} জন-দিন`, `আয় = ${M2 * D2} × ${r} = ₹${f(E2)}`],
        trick: 'আয় ∝ লোক × দিন — দুটোই সরল, তাই দুটো অনুপাত দিয়েই গুণ।',
      });
    },
  },
  {
    id: 'gear', lvl: 1, bn: 'গিয়ার/চাকা (ব্যস্ত)',
    gen() {
      let a, b, r;
      do { a = ri(10, 60); b = ri(10, 60); r = ri(5, 60); } while (a === b || (a * r) % b);
      const ans = (a * r) / b;
      if (Math.random() < 0.5) return mk({
        en: `Two gear wheels are meshed together. One has ${a} teeth and the other has ${b} teeth. If the first makes ${r} revolutions, how many revolutions does the second make?`,
        bn: `দুটি গিয়ার চাকা একসাথে আটকানো। একটির ${a}টি দাঁত, অন্যটির ${b}টি। প্রথমটি ${r} বার ঘুরলে দ্বিতীয়টি কত বার ঘুরবে?`,
        ans, wrong: [(b * r) / a, r, a + r - b],
        steps: ['প্রতি পাকে দাঁত পার হয় সমান সংখ্যায়: দাঁত × পাক স্থির (ব্যস্ত)', `${a} × ${r} = ${b} × পাক`, `পাক = ${a * r} ÷ ${b} = ${ans}`],
        trick: 'ছোট চাকা বেশি ঘোরে — উত্তর বড় হবে না ছোট, আগে দেখে নাও।',
      });
      return mk({
        en: `The front wheel of a cart has a circumference of ${b} dm and the rear wheel ${a} dm. When the rear wheel makes ${r} revolutions, how many revolutions does the front wheel make?`,
        bn: `একটি গাড়ির সামনের চাকার পরিধি ${b} ডেসিমি এবং পেছনের চাকার ${a} ডেসিমি। পেছনের চাকা ${r} বার ঘুরলে সামনের চাকা কত বার ঘুরবে?`,
        ans, wrong: [(b * r) / a, r, a + r - b],
        steps: ['দুই চাকা একই দূরত্ব যায়: পরিধি × পাক স্থির', `${a} × ${r} = ${b} × পাক`, `পাক = ${a * r} ÷ ${b} = ${ans}`],
        trick: 'দূরত্ব একই — তাই পরিধি আর পাক ব্যস্ত সমানুপাতে।',
      });
    },
  },
  {
    id: 'ration', lvl: 2, bn: 'রেশন কমানো/লোক বদল',
    gen() {
      for (;;) {
        const r = pick([400, 500, 600, 750, 800, 900, 1000, 1200]), M = ri(5, 60) * 10, D = ri(10, 60), M2 = ri(5, 80) * 10, r2 = pick([300, 400, 500, 600, 750, 800, 900]);
        if (r2 >= r || M2 === M) continue;
        const D2 = (M * D * r) / (M2 * r2);
        if (!Number.isInteger(D2) || D2 < 3 || D2 > 150) continue;
        const askD = Math.random() < 0.6;
        if (askD) return mk({
          en: `A camp has provisions for ${M} people for ${D} days at ${r} g per head per day. If ${M2} people are in the camp and the ration is reduced to ${r2} g per head per day, how long will the provisions last?`,
          bn: `একটি শিবিরে ${M} জনের জন্য মাথাপিছু দৈনিক ${r} গ্রাম হিসেবে ${D} দিনের রসদ আছে। লোক ${M2} জন হলে এবং রেশন মাথাপিছু দৈনিক ${r2} গ্রামে কমালে রসদ কত দিন চলবে?`,
          ans: D2, wrong: [(M * D) / M2, (M * D * r2) / (M2 * r), (D * r) / r2],
          steps: ['মোট রসদ = লোক × দিন × দৈনিক রেশন (স্থির)', `${M} × ${D} × ${r} = ${M2} × D × ${r2}`, `D = ${M * D * r} ÷ ${M2 * r2} = ${D2} দিন`],
          trick: 'লোক ↑ → দিন ↓, রেশন ↓ → দিন ↑। তিনটের গুণফল স্থির: M₁D₁R₁ = M₂D₂R₂।',
        });
        return mk({
          en: `A camp has provisions for ${M} people for ${D} days at ${r} g per head per day. If the number of people becomes ${M2}, to how many grams per head per day must the ration be changed so that the provisions last ${D2} days?`,
          bn: `একটি শিবিরে ${M} জনের জন্য মাথাপিছু দৈনিক ${r} গ্রাম হিসেবে ${D} দিনের রসদ আছে। লোক ${M2} জন হলে রসদ ${D2} দিন চালাতে মাথাপিছু দৈনিক রেশন কত গ্রাম করতে হবে?`,
          ans: r2, unit: ' g', wrong: [(r * M2) / M, (r * D) / D2, r - r2],
          steps: ['M₁D₁R₁ = M₂D₂R₂', `${M} × ${D} × ${r} = ${M2} × ${D2} × R`, `R = ${M * D * r} ÷ ${M2 * D2} = ${r2} গ্রাম`],
          trick: 'রেশনকে তৃতীয় রাশি ধরে একই গুণফল-সূত্র।',
        });
      }
    },
  },
  {
    id: 'machinet', lvl: 2, bn: 'সময় নির্ণয়: যন্ত্র/বিড়াল ধাঁধা',
    gen() {
      for (;;) {
        const c = ri(2, 12), r = ri(2, 60), t = ri(2, 30), C = ri(2, 20), R = ri(2, 200);
        if (c === C || r === R) continue;
        const T = (t * R * c) / (r * C);
        if (!Number.isInteger(T) || T < 2 || T > 300 || T === t) continue;
        const [ue, ub, ie, ib, ve] = pick([['machines', 'টি যন্ত্র', 'bottles', 'টি বোতল', 'fill'], ['cats', 'টি বিড়াল', 'rats', 'টি ইঁদুর', 'catch'], ['printers', 'টি প্রিন্টার', 'pages', 'টি পাতা', 'print']]);
        return mk({
          en: `If ${c} ${ue} ${ve} ${r} ${ie} in ${t} minutes, how many minutes will ${C} ${ue} take to ${ve} ${R} ${ie}?`,
          bn: `${c}${ub} ${t} মিনিটে ${r}${ib} ${ve === 'catch' ? 'ধরে' : ve === 'print' ? 'ছাপে' : 'ভরে'}। ${C}${ub} ${R}${ib} ${ve === 'catch' ? 'ধরতে' : ve === 'print' ? 'ছাপতে' : 'ভরতে'} কত মিনিট লাগবে?`,
          ans: T, unit: ' min', wrong: [(t * R * C) / (r * c), (t * R) / r, (t * c) / C],
          steps: [`সময় ∝ কাজ (${ie}), সময় ∝ 1/${ue}`, `T = ${t} × (${R}/${r}) × (${c}/${C})`, `= ${t * R * c} ÷ ${r * C} = ${T} মিনিট`],
          trick: 'শৃঙ্খল: কাজ বাড়লে সময় বাড়ে (বড়/ছোট), যন্ত্র বাড়লে সময় কমে (ছোট/বড়)।',
        });
      }
    },
  },
  {
    id: 'fixedvar', lvl: 2, bn: 'স্থির + পরিবর্তনশীল খরচ',
    gen() {
      for (;;) {
        const F = ri(5, 60) * 100, v = ri(5, 80) * 10, n1 = ri(10, 50), n2 = ri(n1 + 2, 90), n3 = ri(10, 100);
        if (n3 === n1 || n3 === n2) continue;
        const C1 = F + v * n1, C2 = F + v * n2, C3 = F + v * n3, hostel = Math.random() < 0.5;
        const [unE, what, whatB, byB] = hostel ? ['students', 'the monthly expenses of a hostel', 'একটি হোস্টেলের মাসিক খরচের', 'ছাত্রসংখ্যার'] : ['km', 'the fare of a taxi ride', 'একটি ট্যাক্সি যাত্রার ভাড়ার', 'দূরত্বের (কিমি)'], forB = (n) => (hostel ? `${n} জন ছাত্রের জন্য` : `${n} কিমি যাত্রায়`);
        return mk({
          en: `Part of ${what} is fixed and the rest varies with the number of ${unE}. It is ₹${f(C1)} for ${n1} ${unE} and ₹${f(C2)} for ${n2} ${unE}. Find it for ${n3} ${unE}.`,
          bn: `${whatB} একটি অংশ স্থির, বাকিটা ${byB} সাথে সরল ভেদে বদলায়। ${forB(n1)} এটি ₹${f(C1)} এবং ${forB(n2)} ₹${f(C2)}। ${forB(n3)} কত?`,
          ans: C3, pre: '₹', wrong: [(C1 * n3) / n1, (C2 * n3) / n2, C3 - F],
          steps: [`ধরি খরচ = F + k × n`, `k = (${f(C2)} − ${f(C1)}) ÷ (${n2} − ${n1}) = ${f(C2 - C1)} ÷ ${n2 - n1} = ${v}`, `F = ${f(C1)} − ${v} × ${n1} = ${f(F)}`, `${n3}-এ খরচ = ${f(F)} + ${v} × ${n3} = ₹${f(C3)}`],
          trick: 'স্থির অংশ থাকলে সরাসরি অনুপাত (C₁ × n₃/n₁) খাটে না — আগে দুই তথ্যের পার্থক্য থেকে k বের করো।',
        });
      }
    },
  },
  {
    id: 'partial', lvl: 2, bn: 'কাজের অংশ থেকে লোক',
    gen() {
      for (;;) {
        const q = ri(3, 8), p = ri(1, q - 1), M = ri(4, 40), D = ri(4, 30), d = ri(3, 40);
        if (gcd(p, q) !== 1) continue;
        const N = (M * D * (q - p)) / (p * d);
        if (!Number.isInteger(N) || N <= M || N > 200) continue;
        const askExtra = Math.random() < 0.5, ans = askExtra ? N - M : N, [je, jb] = pick(JOBS);
        return mk({
          en: `${M} men can do ${p}/${q} of a work in ${D} days. How many ${askExtra ? 'more men must be engaged' : 'men in all are needed'} to finish the remaining work in ${d} days?`,
          bn: `${M} জন লোক একটি কাজের ${p}/${q} অংশ ${D} দিনে করে। বাকি কাজ ${d} দিনে শেষ করতে ${askExtra ? 'আরও কত জন লোক লাগবে' : 'মোট কত জন লোক লাগবে'}?`,
          ans, wrong: askExtra ? [N, (M * D) / d - M, (M * D * q) / (p * d) - M] : [N - M, (M * D) / d, (M * D * q) / (p * d)],
          steps: [`সূত্র: M₁D₁/W₁ = M₂D₂/W₂`, `বাকি কাজ = 1 − ${p}/${q} = ${q - p}/${q}`, `${M} × ${D}/(${p}/${q}) = M₂ × ${d}/(${q - p}/${q})`, `M₂ = ${M} × ${D} × ${q - p} ÷ (${p} × ${d}) = ${N}${askExtra ? ` → আরও = ${N} − ${M} = ${N - M}` : ''}`],
          trick: 'বাকি কাজ (1 − অংশ) — পুরো কাজ ধরে ফেলা সবচেয়ে সাধারণ ভুল।',
        });
      }
    },
  },
  {
    id: 'contract', lvl: 3, bn: 'ঠিকাদারের সমস্যা (সময়মতো শেষ করা)',
    gen() {
      for (;;) {
        const D = ri(20, 100), d = ri(5, D - 5), M = ri(5, 60) * 5, q = pick([2, 3, 4, 5, 6, 8, 10]), p = ri(1, q - 1);
        if (gcd(p, q) !== 1) continue;
        const N = (M * d * (q - p)) / (p * (D - d));
        if (!Number.isInteger(N) || N === M || N < 2 || N > 600) continue;
        const behind = N > M, diff = Math.abs(N - M);
        return mk({
          en: `A contractor undertook to complete a road in ${D} days and engaged ${M} men. After ${d} days, he found that ${behind ? 'only ' : ''}${p}/${q} of the work was done. How many men ${behind ? 'more must he employ' : 'can he discharge'} so that the work is completed on time?`,
          bn: `এক ঠিকাদার ${D} দিনে একটি রাস্তা শেষ করার দায়িত্ব নিয়ে ${M} জন লোক লাগালেন। ${d} দিন পরে দেখা গেল কাজের ${behind ? 'মাত্র ' : ''}${p}/${q} অংশ হয়েছে। সময়মতো শেষ করতে তাঁকে ${behind ? 'আরও কত জন লোক নিতে হবে' : 'কত জন লোককে ছেড়ে দেওয়া যাবে'}?`,
          ans: diff, wrong: [N, (M * D) / (D - d) - M > 0 ? (M * D) / (D - d) - M : diff + 5, (M * d * q) / (p * (D - d)) - M > 0 ? (M * d * q) / (p * (D - d)) - M : diff + 10],
          steps: [`${p}/${q} কাজ: ${M} জন × ${d} দিন`, `বাকি ${q - p}/${q} কাজ ${D - d} দিনে`, `${M} × ${d}/(${p}/${q}) = N × ${D - d}/(${q - p}/${q})`, `N = ${M} × ${d} × ${q - p} ÷ (${p} × ${D - d}) = ${N}`, `${behind ? 'আরও লাগবে' : 'ছাড়া যাবে'} = |${N} − ${M}| = ${diff} জন`],
          trick: `${d}/${D} সময়ে ${p}/${q} কাজ — সময়ের ভাগের চেয়ে কাজ কম হলে লোক বাড়াতে হবে, বেশি হলে কমানো যাবে।`,
        });
      }
    },
  },
  {
    id: 'eff', lvl: 3, bn: 'দক্ষতা-সহ শৃঙ্খল নিয়ম',
    gen() {
      for (;;) {
        const [wn, mn] = pick([[3, 2], [2, 1], [5, 3], [4, 3], [5, 4]]), M1 = ri(4, 30), D1 = ri(4, 30), H1 = pick([5, 6, 8, 9, 10]), M2 = ri(4, 40), H2 = pick([5, 6, 7, 8, 9, 10]);
        const t = pick([10, 20, 30, 50]), w1 = ri(1, 6), w2 = ri(1, 6);
        // man efficiency wn, woman mn  (wn women = mn men)
        const D2 = (M1 * D1 * H1 * wn * w2) / (w1 * M2 * H2 * mn);
        if (!Number.isInteger(D2) || D2 < 2 || D2 > 90 || w1 === w2) continue;
        const W1 = w1 * t, W2 = w2 * t, [le, lb] = pick(LEN);
        return mk({
          en: `${M1} men working ${H1} hours a day can make ${W1} ${le} in ${D1} days. In how many days will ${M2} women working ${H2} hours a day make ${W2} ${le}, if ${wn} women do as much work as ${mn} m${mn === 1 ? 'an' : 'en'}?`,
          bn: `${M1} জন পুরুষ দৈনিক ${H1} ঘণ্টা কাজ করে ${D1} দিনে ${W1} ${lb} তৈরি করে। ${wn} জন মহিলা ${mn} জন পুরুষের সমান কাজ করলে, ${M2} জন মহিলা দৈনিক ${H2} ঘণ্টা কাজ করে ${W2} ${lb} কত দিনে তৈরি করবে?`,
          ans: D2, wrong: [(M1 * D1 * H1 * w2) / (w1 * M2 * H2), (M1 * D1 * H1 * mn * w2) / (w1 * M2 * H2 * wn), D2 + 1],
          steps: [`দক্ষতা পুরুষ : মহিলা = ${wn} : ${mn}`, 'M₁D₁H₁E₁/W₁ = M₂D₂H₂E₂/W₂', `${M1} × ${D1} × ${H1} × ${wn}/${W1} = ${M2} × D × ${H2} × ${mn}/${W2}`, `D = ${M1 * D1 * H1 * wn} × ${W2} ÷ (${W1} × ${M2 * H2 * mn}) = ${D2} দিন`],
          trick: `"${wn} মহিলা = ${mn} পুরুষ" মানে একজন পুরুষ বেশি দক্ষ: E(পুরুষ) : E(মহিলা) = ${wn} : ${mn}। অনুপাত উল্টে বসানো সাধারণ ভুল।`,
        });
      }
    },
  },
  {
    id: 'joint', lvl: 3, bn: 'যুগ্ম ভেদ (x ∝ yz, x ∝ y²/z)',
    gen() {
      for (;;) {
        const md = ri(0, 2), k = ri(1, 9), y1 = ri(2, 12), z1 = ri(2, 12), y2 = ri(2, 12), z2 = ri(2, 12);
        if (y1 === y2 && z1 === z2) continue;
        if (md === 0) {
          const x1 = k * y1 * z1, x2 = k * y2 * z2;
          return mk({
            en: `x varies jointly as y and z. When y = ${y1} and z = ${z1}, x = ${x1}. Find x when y = ${y2} and z = ${z2}.`,
            bn: `x, y ও z-এর সাথে যুগ্ম ভেদে আছে (x ∝ yz)। y = ${y1} ও z = ${z1} হলে x = ${x1}। y = ${y2} ও z = ${z2} হলে x কত?`,
            ans: x2, wrong: [(x1 * y2) / y1, (x1 * y2 * z1) / (y1 * z2), x1 + (y2 - y1) + (z2 - z1)],
            steps: ['x = kyz', `${x1} = k × ${y1} × ${z1} → k = ${k}`, `x = ${k} × ${y2} × ${z2} = ${x2}`],
            trick: 'যুগ্ম ভেদ মানে দুটো রাশিই গুণে বসে: x = kyz।',
          });
        }
        const x1 = (k * y1 * y1) / z1, x2 = (k * y2 * y2) / z2;
        if (!Number.isInteger(x1) || !Number.isInteger(x2) || x1 === x2) continue;
        if (md === 1) return mk({
          en: `x varies directly as the square of y and inversely as z. When y = ${y1} and z = ${z1}, x = ${x1}. Find x when y = ${y2} and z = ${z2}.`,
          bn: `x, y-এর বর্গের সাথে সরল ভেদে এবং z-এর সাথে ব্যস্ত ভেদে আছে। y = ${y1} ও z = ${z1} হলে x = ${x1}। y = ${y2} ও z = ${z2} হলে x কত?`,
          ans: x2, wrong: [(x1 * y2 * z1) / (y1 * z2), (x1 * y2 * y2 * z2) / (y1 * y1 * z1), (x1 * y2 * y2) / (y1 * y1)],
          steps: ['x = ky²/z', `${x1} = k × ${y1 * y1}/${z1} → k = ${x1} × ${z1}/${y1 * y1} = ${k}`, `x = ${k} × ${y2 * y2}/${z2} = ${x2}`],
          trick: 'বর্গ ভুলো না: y দ্বিগুণ হলে x চার গুণ (z স্থির থাকলে)।',
        });
        return mk({
          en: `x varies directly as the square of y and inversely as z. When y = ${y1} and z = ${z1}, x = ${x1}. Find z when x = ${x2} and y = ${y2}.`,
          bn: `x, y-এর বর্গের সাথে সরল ভেদে এবং z-এর সাথে ব্যস্ত ভেদে আছে। y = ${y1} ও z = ${z1} হলে x = ${x1}। x = ${x2} ও y = ${y2} হলে z কত?`,
          ans: z2, wrong: [z1, (z1 * x1) / x2, (z1 * x2) / x1, z2 + 1],
          steps: ['x = ky²/z', `k = ${x1} × ${z1}/${y1 * y1} = ${k}`, `${x2} = ${k} × ${y2 * y2}/z → z = ${k * y2 * y2} ÷ ${x2} = ${z2}`],
          trick: 'আগে k, তারপর অজানা z-কে আলাদা করো: z = ky²/x।',
        });
      }
    },
  },
  {
    id: 'twopart', lvl: 3, bn: 'দুই অংশের ভেদ (x = ay + b/y)',
    gen() {
      for (;;) {
        const a = ri(1, 9), b = pick([6, 8, 12, 18, 24, 30, 36, 48, 60, 72]), ds = divs(b, 1, b);
        const y1 = pick(ds), y2 = pick(ds), y3 = pick(ds);
        if (y1 === y2 || y3 === y1 || y3 === y2) continue;
        const X = (y) => a * y + b / y, x1 = X(y1), x2 = X(y2), x3 = X(y3);
        return mk({
          en: `x is the sum of two quantities, one of which varies directly as y and the other inversely as y. When y = ${y1}, x = ${x1}; and when y = ${y2}, x = ${x2}. Find x when y = ${y3}.`,
          bn: `x দুটি রাশির যোগফল — একটি y-এর সাথে সরল ভেদে, অন্যটি y-এর সাথে ব্যস্ত ভেদে। y = ${y1} হলে x = ${x1}; y = ${y2} হলে x = ${x2}। y = ${y3} হলে x কত?`,
          ans: x3, wrong: [(x1 * y3) / y1, a * y3, b / y3 + a, x3 + a],
          steps: ['x = ay + b/y', y1 === 1 ? `y = 1: a + b = ${x1}` : `y = ${y1}: ${y1}a + b/${y1} = ${x1} → ${y1 * y1}a + b = ${x1 * y1}`, y2 === 1 ? `y = 1: a + b = ${x2}` : `y = ${y2}: ${y2}a + b/${y2} = ${x2} → ${y2 * y2}a + b = ${x2 * y2}`, `বিয়োগ: ${Math.abs(y1 * y1 - y2 * y2)}a = ${Math.abs(x1 * y1 - x2 * y2)} → a = ${a}, b = ${b}`, `x = ${a} × ${y3} + ${b}/${y3} = ${x3}`],
          trick: 'দুই শর্তকে y দিয়ে গুণ করলে ভগ্নাংশ যায়: ay² + b = xy — তারপর বিয়োগ করে a।',
        });
      }
    },
  },
  {
    id: 'pause', lvl: 2, bn: 'কাজ মাঝে বন্ধ: সময়মতো শেষ করতে বাড়তি লোক',
    gen() {
      for (;;) {
        const N = ri(12, 60), D = ri(15, 60), d = ri(3, D - 6), s = ri(2, 8), R = D - d - s;
        if (R < 3 || (N * (D - d)) % R) continue;
        const M = (N * (D - d)) / R, X = M - N, [jE, jB] = pick(JOBS), why = pick([['heavy rain', 'প্রবল বৃষ্টির'], ['a strike', 'ধর্মঘটের'], ['a shortage of material', 'মালপত্রের অভাবের']]);
        if (X < 1 || M > 400) continue;
        return mk({
          en: `${N} men were engaged to ${jE} in ${D} days. After ${d} days of work, the work had to be stopped for ${s} days due to ${why[0]}. How many more men must be employed to finish the work on time?`,
          bn: `${N} জন লোককে ${D} দিনে ${jB} লাগানো হয়েছিল। ${d} দিন কাজের পর ${why[1]} জন্য ${s} দিন কাজ বন্ধ থাকল। সময়মতো কাজ শেষ করতে আরও কত জন লোক লাগবে?`,
          ans: X, wrong: [M, Math.round((N * s) / R) + 1, N * s, Math.round((N * (D - d)) / (D - d - 1)) - N + 1],
          steps: [`${d} দিন পরে বাকি কাজ = ${N} × ${D - d} = ${N * (D - d)} জন-দিন`, `হাতে দিন = ${D} − ${d} − ${s} = ${R}`, `দরকার লোক = ${N * (D - d)} ÷ ${R} = ${M}`, `বাড়তি লোক = ${M} − ${N} = ${X}`],
          trick: 'বন্ধের দিনগুলো কাজের দিন থেকে বাদ যায়, কিন্তু কাজ কমে না — বাকি কাজ ÷ বাকি দিন।',
        });
      }
    },
  },
  {
    id: 'hrsleave', lvl: 2, bn: 'কিছু লোক চলে গেলে দৈনিক ঘণ্টা কত বাড়াতে হবে',
    gen() {
      for (;;) {
        const N = ri(10, 60), H = ri(5, 9), w = ri(2, Math.floor(N / 2)), D = ri(12, 40), d = ri(2, D - 4);
        if ((N * H) % (N - w)) continue;
        const H2 = (N * H) / (N - w);
        if (H2 > 14 || H2 === H) continue;
        const [jE, jB] = pick(JOBS);
        return mk({
          en: `${N} workers working ${H} hours a day can ${jE} in ${D} days. After ${d} days, ${w} workers left. How many hours a day must the remaining workers work to finish the job on schedule?`,
          bn: `${N} জন শ্রমিক দৈনিক ${H} ঘণ্টা কাজ করে ${D} দিনে ${jB} পারে। ${d} দিন পর ${w} জন চলে গেল। নির্ধারিত সময়ে শেষ করতে বাকিদের দৈনিক কত ঘণ্টা কাজ করতে হবে?`,
          ans: H2, unit: ' hrs', wrong: [H + w, (N * H) / (N + w), H2 + 1, (H * (N - w)) / N],
          steps: [`${d} দিন পরে বাকি কাজ = ${N} × ${D - d} × ${H} = ${N * (D - d) * H} জন-ঘণ্টা`, `বাকি লোক = ${N} − ${w} = ${N - w}, বাকি দিন = ${D - d}`, `দৈনিক ঘণ্টা = ${N * (D - d) * H} ÷ (${N - w} × ${D - d})`, `= ${f(H2)} ঘণ্টা`],
          trick: `বাকি দিন দুদিকেই সমান, কেটে যায়: H₂ = N × H ÷ (N − w)। ${d} দিনের তথ্যটা আসলে লাগেই না।`,
        });
      }
    },
  },
  {
    id: 'dropout', lvl: 3, bn: 'প্রতিদিন কিছু লোক কাজ ছেড়ে দিলে শুরুর লোকসংখ্যা',
    gen() {
      for (;;) {
        const D = ri(5, 12), E = D + ri(1, 6), d = ri(1, 10), X = (d * E * (E - 1)) / 2;
        if (X % (E - D)) continue;
        const N = X / (E - D), last = N - d * (E - 1);
        if (last < 2 || N > 600) continue;
        const [gE, gB] = pick([['men', 'জন লোক'], ['workers', 'জন শ্রমিক'], ['students', 'জন ছাত্র']]);
        return mk({
          en: `A group of ${gE} decided to finish a job in ${D} days. But ${d} ${gE} dropped out at the end of every day, so the job was completed at the end of the ${E}th day. How many ${gE} were there at the beginning?`,
          bn: `একদল লোক ${D} দিনে একটি কাজ শেষ করবে ঠিক করল। কিন্তু প্রতিদিন শেষে ${d} ${gB} কাজ ছেড়ে দেওয়ায় কাজ শেষ হলো ${E}তম দিনের শেষে। শুরুতে কত ${gB} ছিল?`,
          ans: N, wrong: [(d * E * (E + 1)) / 2 / (E - D), (d * E) / (E - D) * D, N + d * (E - D), Math.round(X / E)],
          steps: [
            `শুরুর লোক N; পরিকল্পিত কাজ = ${D}N জন-দিন`,
            `আসলে লোক ছিল N, N − ${d}, …, N − ${d * (E - 1)} (${E} দিন)`,
            `আসল কাজ = ${E}N − ${d} × (1 + 2 + … + ${E - 1}) = ${E}N − ${X}`,
            `${D}N = ${E}N − ${X} → ${E - D}N = ${X}`,
            `N = ${X} ÷ ${E - D} = ${N} জন`,
          ],
          trick: 'কাজ সমান: N × D = E × N − d × E(E − 1)/2। শেষ দিনে লোক থাকতে হবে — N − d(E − 1) > 0।',
        });
      }
    },
  },
];

const lessons = [
  {
    t: 'একক পদ্ধতি (Unitary method)', lvl: 1, drill: ['unit', 'rate', 'earn'],
    points: [
      'আগে "1টির" মান বের করো, তারপর যতটা দরকার তা দিয়ে গুণ করো।',
      '5টি কলমের দাম ₹60 হলে 1টির দাম ₹12; 8টির দাম ₹96।',
      'একক মিলিয়ে নাও: ডজন → × 12, ঘণ্টা → × 60 মিনিট।',
      'প্রথমে ভেবে নাও উত্তর বাড়বে না কমবে — এতে ভুল ধরা পড়ে।',
    ],
    formula: ['Value of 1 = Total value ÷ Number', 'Required = Value of 1 × New number'],
    exs: [
      { q: '12 মিটার কাপড়ের দাম ₹540। 20 মিটারের দাম কত?', steps: ['1 মিটার = 540 ÷ 12 = ₹45', '20 মিটার = 20 × 45', '= ₹900'] },
      { q: '3 ডজন কলার দাম ₹180। 25টি কলার দাম কত?', steps: ['3 ডজন = 36টি', '1টি = 180 ÷ 36 = ₹5', '25টি = ₹125'] },
    ],
  },
  {
    t: 'সরল ও ব্যস্ত সমানুপাত', lvl: 1, drill: ['mendays', 'speed', 'gear', 'machine'],
    points: [
      'সরল (direct): একটা বাড়লে অন্যটা একই হারে বাড়ে; অনুপাত স্থির (y/x = k)।',
      'ব্যস্ত (inverse): একটা বাড়লে অন্যটা একই হারে কমে; গুণফল স্থির (xy = k)।',
      'দুটোর বেশি রাশি থাকলে প্রতিটি রাশিকে উত্তরের সাথে আলাদা করে সরল না ব্যস্ত দেখে নাও।',
      'মেশানো গিয়ারে দাঁত × পাক স্থির; চাকায় পরিধি × পাক স্থির।',
    ],
    table: [['জিনিস ↑ → দাম ↑', 'সরল'], ['লোক ↑ → দিন ↓', 'ব্যস্ত'], ['বেগ ↑ → সময় ↓', 'ব্যস্ত'], ['যন্ত্র ↑ → উৎপাদন ↑', 'সরল'], ['খাদক ↑ → খাবারের দিন ↓', 'ব্যস্ত'], ['কাজ ↑ → লোক ↑', 'সরল'], ['দাঁত ↑ → পাক ↓', 'ব্যস্ত']],
    formula: ['Direct: y₁/x₁ = y₂/x₂', 'Inverse: x₁y₁ = x₂y₂'],
    exs: [
      { q: '15 জন লোক একটি কাজ 24 দিনে করে। 20 জন কত দিনে করবে?', steps: ['লোক ↑ → দিন ↓ (ব্যস্ত)', '15 × 24 = 20 × D', 'D = 360 ÷ 20 = 18 দিন'] },
      { q: '40 দাঁতের গিয়ার 30 বার ঘুরলে তার সাথে লাগানো 24 দাঁতের গিয়ার কত বার ঘোরে?', steps: ['দাঁত × পাক স্থির', '40 × 30 = 24 × n', 'n = 1200 ÷ 24 = 50 বার'] },
    ],
  },
  {
    t: 'শৃঙ্খল নিয়ম: তীর (arrow) পদ্ধতি', lvl: 2, drill: ['machine', 'machinet', 'wages', 'mdh'],
    points: [
      'উত্তর যে রাশির, তার পুরনো মান দিয়ে শুরু করো।',
      'প্রতিটি অন্য রাশির জন্য ভাবো: এটা বাড়লে উত্তর বাড়বে (সরল) না কমবে (ব্যস্ত)?',
      'সরল হলে গুণক = নতুন/পুরনো; ব্যস্ত হলে গুণক = পুরনো/নতুন।',
      'সব গুণক গুণ করলেই উত্তর — এটাই chain rule।',
    ],
    formula: ['Answer = Old value × (ratio for each quantity)'],
    exs: [
      { q: '5টি যন্ত্র 8 মিনিটে 40টি বোতল ভরে। 8টি যন্ত্র 96টি বোতল কত মিনিটে ভরবে?', steps: ['শুরু: 8 মিনিট', 'বোতল ↑ → সময় ↑: × 96/40; যন্ত্র ↑ → সময় ↓: × 5/8', 'T = 8 × 96/40 × 5/8 = 12 মিনিট'] },
      { q: 'একই প্রশ্ন একক পদ্ধতিতে', steps: ['1টি যন্ত্র 1 মিনিটে = 40 ÷ (5 × 8) = 1টি বোতল', '8টি যন্ত্র 1 মিনিটে 8টি', '96 ÷ 8 = 12 মিনিট (একই উত্তর)'] },
    ],
  },
  {
    t: 'MDH/W সূত্র ও দক্ষতা', lvl: 2, drill: ['mdh', 'mdhw', 'eff', 'hrsleave'],
    points: [
      'M = লোক, D = দিন, H = দৈনিক ঘণ্টা, W = কাজের পরিমাণ, E = দক্ষতা।',
      'লোক × দিন × ঘণ্টা = মোট "জন-ঘণ্টা" — এটা কাজের সমানুপাতিক।',
      'কাজ একই হলে W বাদ দাও: M₁D₁H₁ = M₂D₂H₂।',
      '"3 মহিলা = 2 পুরুষ" মানে দক্ষতা পুরুষ : মহিলা = 3 : 2।',
      'কাজের অংশ দেওয়া থাকলে W = সেই অংশ (যেমন 2/5 ও 3/5)।',
    ],
    formula: ['M₁D₁H₁/W₁ = M₂D₂H₂/W₂', 'M₁D₁H₁E₁/W₁ = M₂D₂H₂E₂/W₂'],
    exs: [
      { q: '20 জন দৈনিক 6 ঘণ্টা কাজ করে 12 দিনে 120 মিটার দেয়াল গাঁথে। 15 জন দৈনিক 8 ঘণ্টা কাজ করে 180 মিটার গাঁথতে কত দিন লাগবে?', steps: ['20 × 12 × 6/120 = 15 × D × 8/180', '12 = 120D/180 → D = 12 × 180/120', 'D = 18 দিন'] },
      { q: '12 জন লোক একটি কাজের 2/5 অংশ 10 দিনে করে। বাকি কাজ 9 দিনে শেষ করতে মোট কত লোক?', steps: ['12 × 10/(2/5) = M × 9/(3/5)', '300 = 15M', 'M = 20 জন (আরও 8 জন)'] },
    ],
  },
  {
    t: 'খাদ্য-রসদ ও রেশন', lvl: 2, drill: ['food', 'ration'],
    points: [
      'খাবারকে "জন-দিন" এককে মাপো: লোক × দিন।',
      'd দিন পর বাকি = M × (D − d) জন-দিন।',
      'নতুন লোক যোগ হলে বা চলে গেলে বাকি জন-দিনকে নতুন লোকসংখ্যা দিয়ে ভাগ করো।',
      'মাথাপিছু রেশন বদলালে: লোক × দিন × রেশন = স্থির।',
    ],
    formula: ['Remaining days = M(D − d)/(M ± m)', 'M₁D₁R₁ = M₂D₂R₂'],
    exs: [
      { q: '500 জনের 30 দিনের খাবার আছে। 10 দিন পর আরও 300 জন এল। বাকি খাবার কত দিন চলবে?', steps: ['বাকি = 500 × 20 = 10000 জন-দিন', 'এখন লোক 800', '10000 ÷ 800 = 12.5 দিন'] },
      { q: '400 জনের মাথাপিছু 900 গ্রাম হিসেবে 30 দিনের রসদ। 600 জন হলে ও রেশন 750 গ্রাম করলে কত দিন?', steps: ['400 × 30 × 900 = 600 × D × 750', 'D = 10800000 ÷ 450000', '= 24 দিন'] },
    ],
  },
  {
    t: 'বাকি কাজ ও ঠিকাদারের সমস্যা', lvl: 3, drill: ['more', 'partial', 'contract', 'pause', 'dropout'],
    points: [
      'd দিনে p/q কাজ হলে বাকি (q − p)/q কাজ বাকি (D − d) দিনে করতে হবে।',
      'M × d/(p/q) = N × (D − d)/((q − p)/q) থেকে N।',
      'N > M হলে আরও (N − M) জন লাগবে; N < M হলে (M − N) জন ছাড়া যাবে।',
      'সময়ের ভগ্নাংশ d/D-এর সাথে কাজের ভগ্নাংশ p/q তুলনা করে আগেই দিক বোঝা যায়।',
    ],
    formula: ['N = M × d × (q − p)/(p × (D − d))'],
    exs: [
      { q: 'এক ঠিকাদার 40 দিনে রাস্তা শেষ করতে 60 জন লাগালেন। 20 দিনে 1/3 কাজ হলো। আরও কত লোক লাগবে?', steps: ['60 × 20/(1/3) = N × 20/(2/3)', '3600 = 30N → N = 120', 'আরও = 120 − 60 = 60 জন'] },
    ],
  },
  {
    t: 'ভেদ (Variation): সরল, ব্যস্ত, যুগ্ম', lvl: 3, drill: ['vary', 'varsq', 'joint'],
    points: [
      'x ∝ y মানে x = ky (k ধ্রুবক); x ∝ 1/y মানে xy = k।',
      'যুগ্ম ভেদ: x ∝ yz মানে x = kyz; x ∝ y/z মানে x = ky/z।',
      'বর্গ/বর্গমূল: A ∝ B² → A = kB²; A ∝ √B → A = k√B।',
      'প্রথমে দেওয়া মান বসিয়ে k বের করো, তারপর নতুন মান বসাও।',
    ],
    formula: ['x = ky', 'xy = k', 'x = kyz', 'x = ky/z', 'A = kB², A = k/B², A = k√B'],
    exs: [
      { q: 'A ∝ B²; B = 4 হলে A = 48। B = 6 হলে A কত?', steps: ['k = 48 ÷ 16 = 3', 'A = 3 × 36', '= 108'] },
      { q: 'x ∝ y²/z; y = 4, z = 8 হলে x = 6। y = 6, z = 9 হলে x?', steps: ['k = 6 × 8/16 = 3', 'x = 3 × 36/9', '= 12'] },
    ],
  },
  {
    t: 'স্থির + পরিবর্তনশীল অংশ ও দুই অংশের ভেদ', lvl: 3, drill: ['fixedvar', 'twopart'],
    points: [
      'খরচ = স্থির অংশ + k × সংখ্যা — এখানে সরাসরি অনুপাত খাটে না।',
      'দুই তথ্যের পার্থক্য থেকে k = (C₂ − C₁)/(n₂ − n₁), তারপর স্থির অংশ।',
      'x = ay + b/y আকারে দুই তথ্যকে y দিয়ে গুণ করে ay² + b = xy বানাও, বিয়োগ করে a।',
    ],
    formula: ['Cost = F + kn, k = (C₂ − C₁)/(n₂ − n₁)', 'x = ay + b/y → ay² + b = xy'],
    exs: [
      { q: 'হোস্টেল খরচের কিছু অংশ স্থির, বাকিটা ছাত্রসংখ্যার সমানুপাতিক। 40 জনে ₹9000, 60 জনে ₹12000। 75 জনে?', steps: ['k = 3000 ÷ 20 = 150', 'F = 9000 − 6000 = 3000', '75 জনে = 3000 + 11250 = ₹14250'] },
      { q: 'x = ay + b/y; y = 1 হলে x = 15, y = 2 হলে x = 12। y = 3 হলে x কত?', steps: ['y = 1: a + b = 15', 'y = 2: 2a + b/2 = 12 → 4a + b = 24', 'বিয়োগ: 3a = 9 → a = 3, b = 12', 'x = 3 × 3 + 12/3 = 13'] },
    ],
  },
];

const calcs = [
  {
    id: 'mdhw', name: 'M₁D₁H₁/W₁ = M₂D₂H₂/W₂ (D₂ বের করো)',
    fields: [{ k: 'M1', l: 'M₁ (লোক)', d: 20 }, { k: 'D1', l: 'D₁ (দিন)', d: 12 }, { k: 'H1', l: 'H₁ (ঘণ্টা/দিন)', d: 6 }, { k: 'W1', l: 'W₁ (কাজ)', d: 120 }, { k: 'M2', l: 'M₂ (লোক)', d: 15 }, { k: 'H2', l: 'H₂ (ঘণ্টা/দিন)', d: 8 }, { k: 'W2', l: 'W₂ (কাজ)', d: 180 }],
    run: ({ M1, D1, H1, W1, M2, H2, W2 }) => {
      if ([M1, D1, H1, W1, M2, H2, W2].some((v) => !(v > 0))) return null;
      const P = M1 * D1 * H1, D2 = (P * W2) / (W1 * M2 * H2);
      return { ans: `${f(D2)} দিন`, steps: [`M₁D₁H₁ = ${f(M1)} × ${f(D1)} × ${f(H1)} = ${f(P)}`, `D₂ = ${f(P)} × ${f(W2)} ÷ (${f(W1)} × ${f(M2)} × ${f(H2)})`, `= ${f(P * W2)} ÷ ${f(W1 * M2 * H2)} = ${f(D2)}`] };
    },
  },
  {
    id: 'food', name: 'খাদ্য-রসদ: বাকি খাবার কত দিন চলবে', fields: [{ k: 'M', l: 'শুরুতে লোক', d: 500 }, { k: 'D', l: 'খাবার কত দিনের', d: 30 }, { k: 'd', l: 'কত দিন পর', d: 10 }, { k: 'm', l: 'যোগ দিল (চলে গেলে −)', d: 300 }],
    run: ({ M, D, d, m }) => {
      const N = M + m;
      if (M <= 0 || N <= 0 || d >= D || d < 0) return null;
      return { ans: `${f((M * (D - d)) / N)} দিন`, steps: [`বাকি খাবার = ${f(M)} × (${f(D)} − ${f(d)}) = ${f(M * (D - d))} জন-দিন`, `এখন লোক = ${f(N)}`, `দিন = ${f(M * (D - d))} ÷ ${f(N)} = ${f((M * (D - d)) / N)}`] };
    },
  },
  {
    id: 'prop', name: 'সরল / ব্যস্ত সমানুপাত', fields: [{ k: 'x1', l: 'প্রথম রাশি (পুরনো)', d: 15 }, { k: 'y1', l: 'দ্বিতীয় রাশি (পুরনো)', d: 24 }, { k: 'x2', l: 'প্রথম রাশি (নতুন)', d: 20 }, { k: 'mode', l: 'ধরন: 1 = সরল, 2 = ব্যস্ত', d: 2 }],
    run: ({ x1, y1, x2, mode }) => {
      if (!(x1 > 0) || !(x2 > 0) || (mode !== 1 && mode !== 2)) return null;
      const y2 = mode === 1 ? (y1 * x2) / x1 : (x1 * y1) / x2;
      return { ans: f(y2), steps: mode === 1 ? ['সরল: y/x স্থির', `y₂ = ${f(y1)} × ${f(x2)}/${f(x1)}`, `= ${f(y2)}`] : ['ব্যস্ত: x × y স্থির', `${f(x1)} × ${f(y1)} = ${f(x1 * y1)}`, `y₂ = ${f(x1 * y1)} ÷ ${f(x2)} = ${f(y2)}`] };
    },
  },
  {
    id: 'fixedvar', name: 'স্থির + পরিবর্তনশীল খরচ', fields: [{ k: 'n1', l: 'প্রথম সংখ্যা n₁', d: 40 }, { k: 'c1', l: 'খরচ C₁', d: 9000 }, { k: 'n2', l: 'দ্বিতীয় সংখ্যা n₂', d: 60 }, { k: 'c2', l: 'খরচ C₂', d: 12000 }, { k: 'n3', l: 'যার খরচ চাই n₃', d: 75 }],
    run: ({ n1, c1, n2, c2, n3 }) => {
      if (n1 === n2) return null;
      const k = (c2 - c1) / (n2 - n1), F = c1 - k * n1;
      return { ans: f(F + k * n3), steps: [`k = (${f(c2)} − ${f(c1)}) ÷ (${f(n2)} − ${f(n1)}) = ${f(k)}`, `স্থির অংশ F = ${f(c1)} − ${f(k)} × ${f(n1)} = ${f(F)}`, `খরচ = ${f(F)} + ${f(k)} × ${f(n3)} = ${f(F + k * n3)}`] };
    },
  },
];

const notes = {
  concept: [
    'একক পদ্ধতি: আগে 1টির (1 জন, 1 দিন, 1 ঘণ্টা) মান বের করো, তারপর যতগুলো চাই তত দিয়ে গুণ।',
    'সরল সমানুপাত: একটা বাড়লে অন্যটাও একই অনুপাতে বাড়ে (জিনিস বেশি → দাম বেশি)। ব্যস্ত: একটা বাড়লে অন্যটা কমে (লোক বেশি → দিন কম)।',
    'কাজ = লোক × দিন × ঘণ্টা × দক্ষতা। একই কাজ হলে এই গুণফল স্থির — তাই M₁D₁H₁ = M₂D₂H₂।',
    'কাজের পরিমাণ বদলালে কাজ দিয়ে ভাগ: M₁D₁H₁/W₁ = M₂D₂H₂/W₂। মজুরি, খাবার, উৎপাদন — সবই "কাজ"-এর জায়গায় বসে।',
    'তীর (arrow) পদ্ধতি: অজানা রাশির পুরনো মান লিখে, প্রতিটি রাশির জন্য ভাবো উত্তর বাড়বে না কমবে — বাড়লে বড়/ছোট, কমলে ছোট/বড় ভগ্নাংশ গুণ।',
    'খাবারের অঙ্কে খাবার = লোক × দিন × রেশন; বাকি খাবার = মোট লোক × বাকি দিন।',
    'মাঝপথে কিছু বদলালে "বাকি কাজ" আলাদা করে হিসাব করো — যা হয়ে গেছে তা বাদ।',
    'ভেদ: x ∝ y মানে x = ky; x ∝ 1/y মানে x = k/y। প্রথম তথ্য দিয়ে k বের করো, তারপর নতুন মান বসাও।',
    'স্থির + পরিবর্তনশীল খরচে C = F + kn — দুটো তথ্য থেকে দুটো অজানা (F, k)।',
  ],
  patterns: [
    {
      name: 'একক পদ্ধতি (দাম)',
      identify: 'দেখলেই বুঝবে: "n items cost ₹P; find cost of m items"।',
      method: ['1টির দাম = P ÷ n', 'mটির দাম = m × 1টির দাম'],
      ex: { q: '12টি কলমের দাম ₹180 হলে 20টির দাম?', steps: ['1টি = 180 ÷ 12 = ₹15', '20টি = 20 × 15', '= ₹300'] },
      types: ['unit'],
    },
    {
      name: 'একক রূপান্তর (ডজন, কেজি-গ্রাম, ঘণ্টা-মিনিট)',
      identify: 'দেখলেই বুঝবে: প্রশ্নে এক এককে (ডজন/কেজি), উত্তর অন্য এককে (টি/গ্রাম)।',
      method: ['আগে সব এক এককে আনো (1 ডজন = 12, 1 কেজি = 1000 গ্রাম)', 'তারপর একক পদ্ধতি'],
      trap: 'ডজনকে 12 দিয়ে না ভেঙেই হিসাব করা।',
      ex: { q: '3 ডজন ডিমের দাম ₹216 হলে 20টি ডিমের দাম?', steps: ['3 ডজন = 36টি', '1টি = 216 ÷ 36 = ₹6', '20টি = ₹120'] },
      types: ['rate'],
    },
    {
      name: 'লোক বাড়লে দিন কমে (ব্যস্ত)',
      identify: 'দেখলেই বুঝবে: "M men can do it in D days; how many men for d days / days for m men"।',
      method: ['মোট কাজ = M × D জন-দিন', 'নতুন দিন = মোট ÷ নতুন লোক (বা উল্টো)'],
      ex: { q: '15 জন 24 দিনে কাজ করে। 20 জন কত দিনে?', steps: ['কাজ = 360 জন-দিন', '360 ÷ 20', '= 18 দিন'] },
      types: ['mendays'],
    },
    {
      name: 'গতি ও সময় (ব্যস্ত)',
      identify: 'দেখলেই বুঝবে: "at u km/h it takes t hours; time at v km/h for the same distance"।',
      method: ['দূরত্ব = u × t (স্থির)', 'নতুন সময় = দূরত্ব ÷ v'],
      ex: { q: '50 কিমি/ঘ বেগে 6 ঘণ্টা লাগে। 75 কিমি/ঘ বেগে?', steps: ['দূরত্ব = 300 কিমি', '300 ÷ 75', '= 4 ঘণ্টা'] },
      types: ['speed'],
    },
    {
      name: 'গিয়ার/চাকা: দাঁত × পাক স্থির',
      identify: 'দেখলেই বুঝবে: "two gear wheels meshed; teeth and revolutions"।',
      method: ['দাঁত₁ × পাক₁ = দাঁত₂ × পাক₂ (ব্যস্ত)', 'অজানা পাক বের করো'],
      ex: { q: '30 দাঁতের চাকা 40 পাক ঘুরলে 24 দাঁতের চাকা কত পাক?', steps: ['30 × 40 = 24 × পাক', 'পাক = 1200 ÷ 24', '= 50'] },
      types: ['gear'],
    },
    {
      name: 'যন্ত্রের উৎপাদন (সরল)',
      identify: 'দেখলেই বুঝবে: "m machines produce P units in h hours; units by n machines in k hours"।',
      method: ['1 যন্ত্র 1 ঘণ্টায় = P ÷ (m × h)', 'নতুন উৎপাদন = ওই হার × n × k'],
      ex: { q: '4টি যন্ত্র 5 ঘণ্টায় 240টি বানায়। 6টি যন্ত্র 8 ঘণ্টায়?', steps: ['1 যন্ত্র 1 ঘণ্টায় = 240 ÷ 20 = 12', '12 × 6 × 8', '= 576টি'] },
      types: ['machine'],
    },
    {
      name: 'সময় নির্ণয়: যন্ত্র/প্রিন্টার/বিড়াল ধাঁধা',
      identify: 'দেখলেই বুঝবে: "m printers print P pages in t minutes; time for n printers to print Q pages" বা "5 cats catch 5 rats in 5 minutes"।',
      method: ['সময় ∝ কাজ, সময় ∝ 1/যন্ত্র', 'T = t × (Q/P) × (m/n)'],
      trap: 'বিড়াল ধাঁধায় বিড়াল ও ইঁদুর একই অনুপাতে বাড়লে সময় বদলায় না।',
      ex: { q: '5টি প্রিন্টার 8 মিনিটে 20 পাতা ছাপে। 10টি প্রিন্টার 100 পাতা কত মিনিটে?', steps: ['T = 8 × (100/20) × (5/10)', '= 8 × 5 × 1/2', '= 20 মিনিট'] },
      types: ['machinet'],
    },
    {
      name: 'মজুরি: লোক ও দিন',
      identify: 'দেখলেই বুঝবে: "M labourers earn ₹W in D days; how many labourers (or how much / how many days) for …"।',
      method: ['1 জনের 1 দিনের মজুরি = W ÷ (M × D)', 'যা চাই সেটা ওই হার দিয়ে বের করো'],
      ex: { q: '10 জন 12 দিনে ₹24,000 পায়। কত জন 9 দিনে ₹36,000 পাবে?', steps: ['1 জনের 1 দিনের = 24000 ÷ 120 = ₹200', '1 জন 9 দিনে = ₹1,800', 'লোক = 36000 ÷ 1800 = 20 জন'] },
      types: ['wages', 'earn'],
    },
    {
      name: 'M₁D₁H₁ = M₂D₂H₂',
      identify: 'দেখলেই বুঝবে: লোক, দিন, দৈনিক ঘণ্টা — একই কাজ।',
      method: ['বাম দিকের গুণফল', 'অজানা = গুণফল ÷ জানা দুটোর গুণফল'],
      ex: { q: '12 জন দৈনিক 8 ঘণ্টা কাজ করে 15 দিনে শেষ করে। 18 জন 10 দিনে শেষ করতে দৈনিক কত ঘণ্টা?', steps: ['12 × 15 × 8 = 1440', 'H = 1440 ÷ (18 × 10)', '= 8 ঘণ্টা'] },
      types: ['mdh'],
    },
    {
      name: 'M₁D₁H₁/W₁ = M₂D₂H₂/W₂ (কাজের পরিমাণ আলাদা)',
      identify: 'দেখলেই বুঝবে: দুই অবস্থায় কাজের পরিমাণ আলাদা (মিটার দেয়াল, একর জমি, পাতা)।',
      method: ['বাম: M₁D₁H₁/W₁', 'ডান দিকে অজানা রেখে আড়গুণ', 'অজানা বের করো'],
      ex: { q: '20 জন দৈনিক 6 ঘণ্টায় 10 দিনে 120 মিটার বানায়। 15 জন দৈনিক 8 ঘণ্টায় 96 মিটার কত দিনে?', steps: ['20 × 10 × 6/120 = 15 × D × 8/96', 'D = 1200 × 96 ÷ (120 × 120)', '= 8 দিন'] },
      types: ['mdhw'],
    },
    {
      name: 'দক্ষতা-সহ শৃঙ্খল (পুরুষ-মহিলা সমতুল্য)',
      identify: 'দেখলেই বুঝবে: "3 men do as much work as 4 women" সাথে MDH।',
      method: ['দক্ষতার অনুপাত বের করো (পুরুষ : মহিলা = 4 : 3)', 'M × দক্ষতা দিয়ে সূত্রে বসাও', 'বা সবাইকে এক ধরনের কর্মীতে রূপান্তর করো'],
      ex: { q: '3 জন পুরুষ = 4 জন মহিলা। 12 জন পুরুষ 10 দিনে কাজ করে; 8 জন মহিলা কত দিনে?', steps: ['12 পুরুষ = 16 মহিলা', '16 × 10 = 8 × D', 'D = 20 দিন'] },
      types: ['eff'],
    },
    {
      name: 'কিছু লোক চলে গেলে দৈনিক ঘণ্টা বাড়ানো',
      identify: 'দেখলেই বুঝবে: "after some days w workers left; how many hours a day must the rest work to finish on schedule"।',
      method: ['বাকি কাজ = N × বাকি দিন × H', 'বাকি লোক × বাকি দিন × H₂ = সেটা', 'বাকি দিন কেটে যায় → H₂ = NH/(N − w)'],
      shortcut: 'H₂ = N × H/(N − w)',
      ex: { q: '30 জন দৈনিক 8 ঘণ্টা কাজ করছিল; কিছুদিন পর 10 জন চলে গেল। সময়মতো শেষ করতে বাকিদের দৈনিক কত ঘণ্টা?', steps: ['H₂ = 30 × 8 ÷ 20', '= 240 ÷ 20', '= 12 ঘণ্টা'] },
      types: ['hrsleave'],
    },
    {
      name: 'খাদ্য-রসদ: লোক যোগ/চলে যাওয়া',
      identify: 'দেখলেই বুঝবে: "provisions for M men for D days; after d days m men join/leave"।',
      method: ['d দিন পর বাকি খাবার = M × (D − d) জন-দিন', 'নতুন লোকসংখ্যা দিয়ে ভাগ'],
      trap: 'মোট D দিন দিয়ে হিসাব করা — যে d দিন খাওয়া হয়ে গেছে তা বাদ।',
      ex: { q: '500 জনের 40 দিনের খাবার। 10 দিন পর 100 জন এল। বাকি খাবার কত দিন চলবে?', steps: ['বাকি = 500 × 30 = 15000 জন-দিন', 'এখন লোক 600', '15000 ÷ 600 = 25 দিন'] },
      types: ['food'],
    },
    {
      name: 'রেশন কমানো/বাড়ানো',
      identify: 'দেখলেই বুঝবে: "ration per head per day" সাথে লোক ও দিন বদল।',
      method: ['M₁D₁R₁ = M₂D₂R₂', 'অজানা R₂ বা D₂'],
      ex: { q: '400 জনের 30 দিনের খাবার, মাথাপিছু 600 গ্রাম। 500 জনের 36 দিন চালাতে রেশন কত?', steps: ['400 × 30 × 600 = 500 × 36 × R', 'R = 7200000 ÷ 18000', '= 400 গ্রাম'] },
      types: ['ration'],
    },
    {
      name: 'মাঝপথে আরও লোক লাগানো',
      identify: 'দেখলেই বুঝবে: "M men can finish in D days; after d days how many more men to finish the rest in k days"।',
      method: ['বাকি কাজ = M × (D − d)', 'দরকার লোক = বাকি কাজ ÷ k', 'বাড়তি = দরকার − M'],
      trap: 'মোট দরকারি লোককেই "আরও কত" উত্তর লেখা।',
      ex: { q: '40 জন 30 দিনে শেষ করবে। 10 দিন পর বাকিটা 16 দিনে শেষ করতে আরও কত জন?', steps: ['বাকি = 40 × 20 = 800', 'দরকার = 800 ÷ 16 = 50', 'আরও 10 জন'] },
      types: ['more'],
    },
    {
      name: 'কাজের অংশ থেকে লোক',
      identify: 'দেখলেই বুঝবে: "M men do p/q of the work in D days; men needed for the rest in d days"।',
      method: ['M₁D₁/W₁ = M₂D₂/W₂', 'বাকি কাজ = 1 − p/q', 'M₂ বের করো'],
      ex: { q: '20 জন 12 দিনে 2/5 কাজ করে। বাকিটা 9 দিনে শেষ করতে মোট কত জন?', steps: ['20 × 12/(2/5) = M × 9/(3/5)', 'M = 20 × 12 × 3 ÷ (2 × 9)', '= 40 জন'] },
      types: ['partial'],
    },
    {
      name: 'ঠিকাদারের সমস্যা (সময়মতো শেষ)',
      identify: 'দেখলেই বুঝবে: "contractor undertook to finish in D days with M men; after d days only/already p of work done"।',
      method: ['বাকি কাজ ও বাকি দিন', 'M × d/p = N × (D − d)/(1 − p)', 'N > M হলে আরও লাগবে, N < M হলে ছাঁটাই'],
      ex: { q: '60 জন নিয়ে 100 দিনে শেষ করার কথা; 40 দিনে অর্ধেক কাজ হলো। কত জনকে ছাঁটাই করা যায়?', steps: ['60 × 40/(1/2) = N × 60/(1/2)', 'N = 40', 'ছাঁটাই = 20 জন'] },
      types: ['contract'],
    },
    {
      name: 'কাজ মাঝে বন্ধ থাকলে বাড়তি লোক',
      identify: 'দেখলেই বুঝবে: "after d days the work stopped for s days (rain/strike); how many more men to finish on time"।',
      method: ['বাকি কাজ = N × (D − d)', 'হাতে দিন = D − d − s', 'দরকার লোক − N'],
      ex: { q: '30 জন 30 দিনে শেষ করবে; 12 দিন পর 6 দিন কাজ বন্ধ। আরও কত জন লাগবে?', steps: ['বাকি = 30 × 18 = 540', 'হাতে 12 দিন → দরকার 45 জন', 'আরও 15 জন'] },
      types: ['pause'],
    },
    {
      name: 'প্রতিদিন লোক ছেড়ে যাওয়া (সমান্তর শ্রেণি)',
      identify: 'দেখলেই বুঝবে: "decided to finish in D days, but d men dropped out every day; finished on the E-th day"।',
      method: ['পরিকল্পিত কাজ = N × D', 'আসল কাজ = EN − d × (1 + 2 + … + (E − 1))', 'দুটো সমান করে N'],
      shortcut: 'N = d × E(E − 1)/(2(E − D))',
      ex: { q: '10 দিনে শেষ করার কথা; প্রতিদিন 4 জন ছেড়ে যাওয়ায় 12তম দিনে শেষ হলো। শুরুতে কত জন?', steps: ['10N = 12N − 4 × 66', '2N = 264', 'N = 132 জন'] },
      types: ['dropout'],
    },
    {
      name: 'সরল ও ব্যস্ত ভেদ (x ∝ y/z)',
      identify: 'দেখলেই বুঝবে: "x varies directly as y and inversely as z"।',
      method: ['x = ky/z', 'প্রথম তথ্য দিয়ে k', 'নতুন y, z বসাও'],
      ex: { q: 'x ∝ y/z; y = 6, z = 2 হলে x = 12। y = 9, z = 3 হলে x?', steps: ['12 = k × 6/2 → k = 4', 'x = 4 × 9/3', '= 12'] },
      types: ['vary'],
    },
    {
      name: 'বর্গ/ঘন/বর্গমূলের ভেদ',
      identify: 'দেখলেই বুঝবে: "varies as the square / cube / square root of …" (যেমন x ∝ y³/z²)।',
      method: ['ঘাত-সহ সমীকরণ লেখো: x = ky³/z²', 'k বের করো', 'নতুন মান বসাও'],
      ex: { q: 'x ∝ y³/z²; y = 2, z = 4 হলে x = 6। y = 3, z = 6 হলে x?', steps: ['6 = k × 8/16 → k = 12', 'x = 12 × 27/36', '= 9'] },
      types: ['varsq', 'joint'],
    },
    {
      name: 'স্থির + পরিবর্তনশীল খরচ',
      identify: 'দেখলেই বুঝবে: "part of the cost is fixed and the rest varies with the number of …"।',
      method: ['C = F + kn', 'দুই তথ্য বিয়োগ করে k', 'F বের করে নতুন n বসাও'],
      ex: { q: 'হোস্টেলের খরচ 40 জনে ₹9,000, 60 জনে ₹12,000 (কিছু স্থির)। 75 জনে?', steps: ['k = 3000 ÷ 20 = 150', 'F = 9000 − 6000 = 3000', 'খরচ = 3000 + 150 × 75 = ₹14,250'] },
      types: ['fixedvar'],
    },
    {
      name: 'দুই অংশের ভেদ (x = ay + b/y)',
      identify: 'দেখলেই বুঝবে: "x is the sum of two parts, one varies directly as y, the other inversely as y"।',
      method: ['x = ay + b/y', 'দুই শর্তকে y দিয়ে গুণ: ay² + b = xy', 'বিয়োগ করে a, তারপর b'],
      ex: { q: 'y = 1 হলে x = 7, y = 2 হলে x = 8। y = 4 হলে x?', steps: ['a + b = 7, 4a + b = 16', 'a = 3, b = 4', 'x = 12 + 1 = 13'] },
      types: ['twopart'],
    },
    {
      name: 'দাম ∝ ওজনের বর্গ (হিরে ভাঙা)',
      identify: 'দেখলেই বুঝবে: "price of a diamond varies as the square of its weight; it breaks into pieces in ratio …"।',
      method: ['ওজন ভাগ a : b : c ধরলে দাম ∝ a², b², c²', 'আগের দাম ∝ (a + b + c)²', 'ক্ষতি = আগের − টুকরোগুলোর মোট'],
      ex: { q: '₹72,000-এর হিরে 1 : 2 : 3 অনুপাতে তিন টুকরো হলো (দাম ∝ ওজন²)। ক্ষতি কত?', steps: ['1 একক = 72000 ÷ 6² = 2000', 'টুকরোর মোট = 2000 × (1 + 4 + 9) = 28000', 'ক্ষতি = ₹44,000'] },
    },
  ],
  mistakes: [
    'সরল আর ব্যস্ত গুলিয়ে ফেলা — লোক বাড়লে দিন কমে, জিনিস বাড়লে দাম বাড়ে।',
    'কাজের পরিমাণ বদলালে W দিয়ে ভাগ না করা।',
    'খাবারের অঙ্কে যে দিনগুলো খাওয়া হয়ে গেছে সেগুলো বাদ না দেওয়া।',
    '"আরও কত লোক" প্রশ্নে মোট লোকসংখ্যা উত্তর দেওয়া।',
    'কাজ বন্ধ থাকার দিনগুলো হাতের দিন থেকে বাদ না দেওয়া।',
    'দক্ষতার অনুপাত উল্টো বসানো: "3 পুরুষ = 4 মহিলা" মানে পুরুষের দক্ষতা : মহিলার = 4 : 3।',
    'ভেদের অঙ্কে আগে k বের না করে সরাসরি অনুপাত বসানো (বর্গ/বর্গমূল থাকলে ভুল হয়)।',
    'একক রূপান্তর (ডজন, গ্রাম, মিনিট) ভুলে যাওয়া।',
    'গিয়ারে দাঁত বেশি মানে পাক কম — সরল ধরে ফেলা।',
  ],
  revise: [
    'Work = Men × Days × Hours × Efficiency',
    'M₁D₁H₁ = M₂D₂H₂',
    'M₁D₁H₁/W₁ = M₂D₂H₂/W₂',
    'M₁D₁R₁ = M₂D₂R₂ (ration)',
    'Food left after d days = M × (D − d) man-days',
    'Extra men = (remaining work ÷ remaining days) − present men',
    'Workers leave: H₂ = N × H/(N − w)',
    'Dropout each day: N × D = E × N − d × E(E − 1)/2',
    'Teeth × Revolutions = constant',
    'Time ∝ Work ÷ Machines',
    'x ∝ y/z → x = ky/z; find k first',
    'x ∝ y³/z² → x = ky³/z²',
    'Fixed + variable: C = F + kn; k = (C₂ − C₁)/(n₂ − n₁)',
    'x = ay + b/y → ay² + b = xy',
    'Price ∝ weight² → pieces a : b : c are worth a² : b² : c²',
  ],
};

export default { id: 'chain', icon: '⛓', en: 'Chain Rule & Variation', bn: 'শৃঙ্খল নিয়ম ও ভেদ', color: '#64748b', types, lessons, calcs, notes };
