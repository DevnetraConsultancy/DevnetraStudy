import { ri, pick, gcd, shuffle, fmt as f, mk, mkS } from '../util.js';

const gA = (arr) => arr.reduce((a, b) => gcd(a, b));
const red = (arr) => { const g = gA(arr); return arr.map((v) => v / g); };
const Rs = (arr) => red(arr).join(' : ');
const mkR = (o) => {
  const p = o.ans.split(' : ').map(Number), extra = [];
  extra.push(p.map((v, i) => (i ? v : v + 1)).join(' : '), [...p].reverse().join(' : '), p.map((v, i) => (i ? v + 2 : v)).join(' : '), p.map((v, i) => (i === 1 ? v + 1 : v)).join(' : '));
  // Reduce every ratio string so two options never show the same ratio (e.g. 3 : 6 and 1 : 2).
  const rd = (s) => { const n = String(s).split(' : ').map(Number); return n.every((v) => Number.isInteger(v) && v > 0) ? red(n).join(' : ') : s; };
  return mkS({ ...o, ans: rd(o.ans), wrong: [...o.wrong, ...extra].map(rd) });
};
// Round 5 "বুঝিয়ে সমাধান": g given, t target, r rule & why, s steps, a exact answer, c check, m common mistake, q shortcut.
const EX = ({ g, t, r, s, a, c, m, q }) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${g}`,
  `🎯 আমাদের বের করতে হবে: ${t}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${r}`,
  ...s.map((x, i) => `✏️ ধাপ ${i + 1}: ${x}`),
  `✅ উত্তর: ${a}`,
  `🔍 মিলিয়ে দেখি: ${c}`,
  `⚠️ সাধারণ ভুল: ${m}`,
  ...(q ? [`⚡ দ্রুত উপায়: ${q}`] : []),
];
// Standard rule sentence: why profit goes by capital × time.
const WHY = 'লাভ ভাগ হয় Capital × Time-এর অনুপাতে (Profit ratio = C₁T₁ : C₂T₂)। কারণ ₹1000 দুই মাস খাটানো আর ₹2000 এক মাস খাটানো — ব্যবসার কাছে একই পরিমাণ "টাকা-মাস" কাজ করেছে, তাই দুজনের সমান লাভ পাওয়া উচিত। তারপর Share = Total profit × own units / total units।';
const NM = ['Amit', 'Bimal', 'Chandan', 'Dipa', 'Esha', 'Farhan', 'Gopal', 'Hari', 'Isha', 'Jatin'];
const BIZ = [['a business', 'একটি ব্যবসা'], ['a shop', 'একটি দোকান'], ['a restaurant', 'একটি রেস্টুরেন্ট'], ['a transport business', 'একটি পরিবহণ ব্যবসা']];
const andJ = (arr) => (arr.length === 2 ? `${arr[0]} and ${arr[1]}` : `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`);
// profit that is an exact multiple of the total units
const profitFor = (sum, lo = 5, hi = 200) => sum * ri(lo, hi) * 10;

const types = [
  {
    id: 'simple', lvl: 1, bn: 'একই সময়ে বিনিয়োগ — লাভ ভাগ',
    gen() {
      const n = pick([2, 3]), names = shuffle(NM).slice(0, n), caps = names.map(() => ri(2, 30) * 1000), u = red(caps), S = u.reduce((a, b) => a + b, 0);
      const P = profitFor(S), i = ri(0, n - 1), share = (P * u[i]) / S, [be, bb] = pick(BIZ);
      return mk({
        en: `${andJ(names)} start ${be} with ${andJ(caps.map((c) => '₹' + f(c)))} respectively. Out of a total profit of ₹${f(P)}, what is ${names[i]}'s share?`,
        bn: `${names.join(', ')} যথাক্রমে ${caps.map((c) => '₹' + f(c)).join(', ')} দিয়ে ${bb} শুরু করল। মোট লাভ ₹${f(P)} হলে ${names[i]}-র অংশ কত?`,
        ans: share, pre: '₹', wrong: [P / n, (P * u[(i + 1) % n]) / S, P - share],
        steps: ['সময় সমান → লাভ ভাগ হবে মূলধনের অনুপাতে', `মূলধনের অনুপাত = ${caps.map(f).join(' : ')} = ${u.join(' : ')}`, `মোট ভাগ = ${S}`, `${names[i]}-র অংশ = ${f(P)} × ${u[i]}/${S} = ₹${f(share)}`],
        trick: 'সময় সমান হলে শুধু মূলধনের অনুপাত — আগে হাজারগুলো কেটে ছোট অনুপাত বানাও।',
        explain: EX({
          g: `${names.map((nm, k) => `${nm} দিয়েছে ₹${f(caps[k])}`).join(', ')} — সবাই একসাথে শুরু করেছে, তাই সবার টাকা সমান সময় খেটেছে। মোট লাভ ₹${f(P)}।`,
          t: `${names[i]}-র লাভের অংশ।`,
          r: `Profit ratio = Capital × Time। সবার সময় এক হলে সময়টা সবার গুণফলে একই সংখ্যা, তাই কেটে যায় — লাভ ভাগ হয় শুধু মূলধনের অনুপাতে। তারপর অনুপাতে ভাগের নিয়ম: Share = Profit × own part / sum of parts।`,
          s: [`মূলধনের অনুপাত = ${caps.map(f).join(' : ')}।`, `সাধারণ উৎপাদক দিয়ে ভাগ করে ছোট করি: = ${u.join(' : ')}।`, `মোট ভাগ = ${u.join(' + ')} = ${S}; 1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}।`, `${names[i]}-র অংশ = ${u[i]} × ${f(P / S)} = ₹${f(share)}।`],
          a: `₹${f(share)}`,
          c: `সবার অংশ ${u.map((v) => '₹' + f((P * v) / S)).join(' + ')} = ₹${f(P)} ✓`,
          m: `লাভ সমান ভাগ করে ₹${f(P / n)} দেওয়া — যে বেশি টাকা দিয়েছে সে বেশি লাভ পায়।`,
        }),
      });
    },
  },
  {
    id: 'timeonly', lvl: 1, bn: 'সমান মূলধন, ভিন্ন সময়',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let t1, t2;
      do { t1 = ri(2, 12); t2 = ri(2, 12); } while (t1 === t2);
      const X = ri(2, 30) * 1000, u = red([t1, t2]), S = u[0] + u[1], P = profitFor(S), first = Math.random() < 0.5;
      return mk({
        en: `${a} and ${b} each invested ₹${f(X)} in a business. ${a}'s money was used for ${t1} months and ${b}'s for ${t2} months. If the profit is ₹${f(P)}, find ${first ? a : b}'s share.`,
        bn: `${a} ও ${b} প্রত্যেকে ব্যবসায় ₹${f(X)} দিল। ${a}-র টাকা খাটল ${t1} মাস, ${b}-র ${t2} মাস। লাভ ₹${f(P)} হলে ${first ? a : b}-র অংশ কত?`,
        ans: (P * u[first ? 0 : 1]) / S, pre: '₹', wrong: [P / 2, (P * u[first ? 1 : 0]) / S, (P * (first ? t1 : t2)) / 12],
        steps: ['মূলধন সমান → লাভ ভাগ হবে সময়ের অনুপাতে', `সময়ের অনুপাত = ${t1} : ${t2} = ${u.join(' : ')}`, `অংশ = ${f(P)} × ${u[first ? 0 : 1]}/${S} = ₹${f((P * u[first ? 0 : 1]) / S)}`],
        trick: 'মূলধন সমান হলে শুধু সময় দেখো।',
        explain: EX({
          g: `${a} ও ${b} দুজনেই ₹${f(X)} দিয়েছে। ${a}-র টাকা ${t1} মাস, ${b}-র ${t2} মাস খেটেছে। লাভ ₹${f(P)}।`,
          t: `${first ? a : b}-র লাভের অংশ।`,
          r: `Profit ratio = Capital × Time = ${f(X)} × ${t1} : ${f(X)} × ${t2}। মূলধন দুজনেরই সমান, তাই সেটা কেটে যায় — লাভ ভাগ হয় শুধু সময়ের অনুপাতে। যার টাকা বেশি দিন খেটেছে, সে বেশি পায়।`,
          s: [`লাভের অনুপাত = ${t1} : ${t2}${gcd(t1, t2) > 1 ? ` = ${u.join(' : ')}` : ''}।`, `মোট ভাগ = ${u[0]} + ${u[1]} = ${S}; 1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}।`, `${first ? a : b}-র অংশ = ${u[first ? 0 : 1]} × ${f(P / S)} = ₹${f((P * u[first ? 0 : 1]) / S)}।`],
          a: `₹${f((P * u[first ? 0 : 1]) / S)}`,
          c: `${a} ₹${f((P * u[0]) / S)} + ${b} ₹${f((P * u[1]) / S)} = ₹${f(P)} ✓`,
          m: `টাকা সমান বলে লাভও সমান (₹${f(P / 2)}) ধরা — সময় আলাদা হলে লাভ আলাদা।`,
        }),
      });
    },
  },
  {
    id: 'ratioshare', lvl: 1, bn: 'মূলধন ও সময়ের অনুপাত → লাভের অনুপাত',
    gen() {
      const three = Math.random() < 0.5;
      let c, t;
      do { c = (three ? [0, 0, 0] : [0, 0]).map(() => ri(1, 9)); t = c.map(() => ri(1, 9)); } while (gA(c) > 1 || gA(t) > 1 || new Set(c).size < c.length);
      const pr = c.map((v, i) => v * t[i]);
      const L = three ? 'A, B and C' : 'A and B', Lb = three ? 'A, B ও C' : 'A ও B';
      return mkR({
        en: `The capitals of ${L} are in the ratio ${c.join(' : ')} and the periods of their investment are in the ratio ${t.join(' : ')}. Find the ratio of their profits.`,
        bn: `${Lb}-র মূলধনের অনুপাত ${c.join(' : ')} এবং বিনিয়োগের সময়ের অনুপাত ${t.join(' : ')}। লাভের অনুপাত কত?`,
        ans: Rs(pr), wrong: [Rs(c.map((v, i) => v + t[i])), Rs(c.map((v, i) => v * t[t.length - 1 - i])), Rs(c), Rs(c.map((v, i) => v * (10 - t[i])))],
        steps: ['Profit ratio = (Capital × Time)-এর অনুপাত', `= ${c.map((v, i) => `${v} × ${t[i]}`).join(' : ')}`, `= ${pr.join(' : ')}${gA(pr) > 1 ? ` = ${Rs(pr)}` : ''}`],
        trick: 'দুটো অনুপাতের পদ-বাই-পদ গুণ = লাভের অনুপাত।',
        explain: EX({
          g: `মূলধনের অনুপাত ${c.join(' : ')} আর বিনিয়োগের সময়ের অনুপাত ${t.join(' : ')}।`,
          t: `লাভের অনুপাত।`,
          r: `Profit ratio = Capital × Time। মূলধন ধরি ${c.map((v) => v + 'x').join(', ')} আর সময় ${t.map((v) => v + 'y').join(', ')}। গুণ করলে প্রত্যেকের গুণফলে xy থাকে, তাই কেটে যায় — শুধু দুই অনুপাতের পদগুলো জায়গা মিলিয়ে (পদ-বাই-পদ) গুণ করলেই হয়।`,
          s: [...c.map((v, i) => `${['A', 'B', 'C'][i]}: ${v} × ${t[i]} = ${pr[i]}।`), `লাভের অনুপাত = ${pr.join(' : ')}${gA(pr) > 1 ? `; ${gA(pr)} দিয়ে ভাগ করে = ${Rs(pr)}` : ''}।`],
          a: Rs(pr),
          c: `ধরো মূলধন ₹${c.map((v) => v * 1000).join(', ₹')} আর সময় ${t.join(', ')} মাস; টাকা-মাস ${pr.map((v) => v * 1000).join(' : ')} — একই অনুপাত ✓`,
          m: `পদগুলো যোগ করে ${Rs(c.map((v, i) => v + t[i]))} লেখা, বা শুধু মূলধনের অনুপাত (${Rs(c)}) নেওয়া — সময়ও লাভকে প্রভাবিত করে।`,
        }),
      });
    },
  },
  {
    id: 'invratio', lvl: 2, bn: 'লাভ ও মূলধন/সময়ের অনুপাত থেকে অন্য অনুপাত',
    gen() {
      const three = Math.random() < 0.4, findT = Math.random() < 0.5;
      let c, t, pr;
      do { c = (three ? [0, 0, 0] : [0, 0]).map(() => ri(1, 9)); t = c.map(() => ri(1, 9)); pr = red(c.map((v, i) => v * t[i])); } while (gA(c) > 1 || gA(t) > 1 || new Set(t).size < t.length || new Set(c).size < c.length);
      const L = three ? 'A, B and C' : 'A and B', Lb = three ? 'A, B ও C' : 'A ও B';
      const known = findT ? c : t, want = findT ? t : c, kn = findT ? 'capitals' : 'periods of investment', kb = findT ? 'মূলধনের' : 'বিনিয়োগের সময়ের';
      const ans = Rs(want);
      return mkR({
        en: `The profits of ${L} are in the ratio ${pr.join(' : ')} and their ${kn} are in the ratio ${known.join(' : ')}. Find the ratio of their ${findT ? 'periods of investment' : 'capitals'}.`,
        bn: `${Lb}-র লাভের অনুপাত ${pr.join(' : ')} এবং ${kb} অনুপাত ${known.join(' : ')}। ${findT ? 'বিনিয়োগের সময়ের' : 'মূলধনের'} অনুপাত কত?`,
        ans, wrong: [Rs(pr.map((v, i) => v * known[i])), Rs(known), Rs(known.map((v, i) => pr[i] + v)), Rs([...want].reverse())],
        steps: ['Profit = Capital × Time, তাই অজানা = Profit ÷ জানা', `= ${pr.map((v, i) => `${v}/${known[i]}`).join(' : ')}`, `LCM দিয়ে গুণ করে সরল = ${ans}`],
        trick: 'লাভের অনুপাতকে জানা অনুপাত দিয়ে পদ-বাই-পদ ভাগ করো — গুণ নয়।',
        explain: EX({
          g: `লাভের অনুপাত ${pr.join(' : ')}, ${kb} অনুপাত ${known.join(' : ')}।`,
          t: `${findT ? 'বিনিয়োগের সময়ের' : 'মূলধনের'} অনুপাত।`,
          r: `Profit ratio = Capital × Time। তাই প্রত্যেকের ক্ষেত্রে Profit = Capital × Time, অর্থাৎ ${findT ? 'Time = Profit ÷ Capital' : 'Capital = Profit ÷ Time'}। প্রতিটা পদ আলাদা করে ভাগ করব, তারপর ভগ্নাংশ সরাতে সব পদকে হরগুলোর LCM দিয়ে গুণ করব (তাতে অনুপাত বদলায় না)।`,
          s: [...pr.map((v, i) => `${['A', 'B', 'C'][i]}: ${v} ÷ ${known[i]} = ${v}/${known[i]}।`), `অনুপাত = ${pr.map((v, i) => `${v}/${known[i]}`).join(' : ')}; সব পদকে হরগুলোর LCM দিয়ে গুণ করে সরল করলে = ${ans}।`],
          a: ans,
          c: `${want.join(', ')} কে ${known.join(', ')} দিয়ে পদ-বাই-পদ গুণ: ${want.map((v, i) => v * known[i]).join(' : ')} = ${pr.join(' : ')} (লাভের অনুপাত) ✓`,
          m: `ভাগের বদলে গুণ করে ${Rs(pr.map((v, i) => v * known[i]))} লেখা — লাভ = মূলধন × সময়, তাই অজানাটা পেতে লাভকে জানা দিয়ে ভাগ করতে হয়।`,
        }),
      });
    },
  },
  {
    id: 'profittotal', lvl: 1, bn: 'একজনের অংশ থেকে মোট লাভ',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let X, Y;
      do { X = ri(2, 30) * 1000; Y = ri(2, 30) * 1000; } while (X === Y);
      const u = red([X, Y]), S = u[0] + u[1], P = profitFor(S), sa = (P * u[0]) / S;
      return mk({
        en: `${a} and ${b} start a business with ₹${f(X)} and ₹${f(Y)}. At the end of the year ${a} gets ₹${f(sa)} as a share of the profit. Find the total profit.`,
        bn: `${a} ও ${b} যথাক্রমে ₹${f(X)} ও ₹${f(Y)} দিয়ে ব্যবসা শুরু করল। বছর শেষে ${a} লাভের অংশ পেল ₹${f(sa)}। মোট লাভ কত?`,
        ans: P, pre: '₹', wrong: [P - sa, (sa * u[1]) / u[0], 2 * sa],
        steps: [`মূলধনের অনুপাত = ${u.join(' : ')}`, `${u[0]} ভাগ = ₹${f(sa)} → 1 ভাগ = ₹${f(sa / u[0])}`, `মোট ${S} ভাগ = ₹${f(P)}`],
        trick: 'অংশ থেকে 1 ভাগের মান বের করো, তারপর মোট ভাগ দিয়ে গুণ।',
        explain: EX({
          g: `${a} দিয়েছে ₹${f(X)}, ${b} ₹${f(Y)}, দুজনেই সারা বছর। ${a}-র লাভের অংশ ₹${f(sa)}।`,
          t: `মোট লাভ।`,
          r: `সময় সমান, তাই লাভের অনুপাত = মূলধনের অনুপাত। ${a}-র অংশ কত "ভাগ"-এর সমান সেটা জানলে 1 ভাগের মান পাই, আর মোট লাভ = 1 ভাগ × মোট ভাগ।`,
          s: [`মূলধনের অনুপাত = ${f(X)} : ${f(Y)} = ${u.join(' : ')}।`, `${a}-র ${u[0]} ভাগ = ₹${f(sa)}, তাই 1 ভাগ = ${f(sa)} ÷ ${u[0]} = ₹${f(sa / u[0])}।`, `মোট ভাগ = ${u[0]} + ${u[1]} = ${S}।`, `মোট লাভ = ${S} × ${f(sa / u[0])} = ₹${f(P)}।`],
          a: `₹${f(P)}`,
          c: `${b}-র অংশ = ${u[1]} × ${f(sa / u[0])} = ₹${f(P - sa)}; ${f(sa)} + ${f(P - sa)} = ₹${f(P)} ✓`,
          m: `শুধু ${b}-র অংশ (₹${f(P - sa)}) বের করে থেমে যাওয়া — প্রশ্ন চেয়েছে মোট লাভ।`,
        }),
      });
    },
  },
  {
    id: 'joins', lvl: 2, bn: 'মাঝপথে যোগ দেওয়া',
    gen() {
      const [a, b, c] = shuffle(NM).slice(0, 3), three = Math.random() < 0.4;
      let X, Y, Z, m1, m2, u, S;
      do {
        X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; Z = ri(2, 20) * 1000; m1 = ri(2, 9); m2 = ri(2, 10);
        u = red(three ? [X * 12, Y * (12 - m1), Z * (12 - m2)] : [X * 12, Y * (12 - m1)]); S = u.reduce((p, q) => p + q, 0);
      } while (S > 60 || (three && m1 === m2));
      const P = profitFor(S, 2, 150), who = three ? 2 : 1, sh = (P * u[who]) / S;
      return mk({
        en: `${a} starts a business with ₹${f(X)}. After ${m1} months ${b} joins with ₹${f(Y)}${three ? `, and after ${m2} months from the start ${c} joins with ₹${f(Z)}` : ''}. At the end of the year the total profit is ₹${f(P)}. Find ${three ? c : b}'s share.`,
        bn: `${a} ₹${f(X)} দিয়ে ব্যবসা শুরু করল। ${m1} মাস পর ${b} ₹${f(Y)} নিয়ে যোগ দিল${three ? `, এবং শুরু থেকে ${m2} মাস পর ${c} ₹${f(Z)} নিয়ে যোগ দিল` : ''}। বছর শেষে মোট লাভ ₹${f(P)}। ${three ? c : b}-র অংশ কত?`,
        ans: sh, pre: '₹', wrong: [(P * (three ? Z : Y)) / (X + Y + (three ? Z : 0)), P - sh, (P * (three ? Z * m2 : Y * m1)) / (X * 12 + (three ? Z * m2 + Y * m1 : Y * m1))],
        steps: ['Profit ratio = Capital × Time', `${a}: ${f(X)} × 12`, `${b}: ${f(Y)} × ${12 - m1} (${m1} মাস পরে এসেছে)`, ...(three ? [`${c}: ${f(Z)} × ${12 - m2}`] : []), `অনুপাত = ${u.join(' : ')}, মোট ${S}`, `${three ? c : b}-র অংশ = ${f(P)} × ${u[who]}/${S} = ₹${f(sh)}`],
        trick: `"${m1} মাস পর যোগ দিল" মানে টাকা খেটেছে ${12 - m1} মাস — ${m1} দিয়ে গুণ করাই সাধারণ ভুল।`,
        explain: EX({
          g: `${a} শুরু থেকে ₹${f(X)} (12 মাস)। ${b} ${m1} মাস পরে ₹${f(Y)} নিয়ে এল, তাই তার টাকা খাটল 12 − ${m1} = ${12 - m1} মাস।${three ? ` ${c} ${m2} মাস পরে ₹${f(Z)} নিয়ে এল, খাটল 12 − ${m2} = ${12 - m2} মাস।` : ''} বছরের লাভ ₹${f(P)}।`,
          t: `${three ? c : b}-র লাভের অংশ।`,
          r: WHY,
          s: [`${a}: ${f(X)} × 12 = ${f(X * 12)}।`, `${b}: ${f(Y)} × ${12 - m1} = ${f(Y * (12 - m1))}।`, ...(three ? [`${c}: ${f(Z)} × ${12 - m2} = ${f(Z * (12 - m2))}।`] : []), `অনুপাত সাধারণ উৎপাদক দিয়ে ছোট করে = ${u.join(' : ')}; মোট ভাগ ${S}।`, `1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}; ${three ? c : b}-র অংশ = ${u[who]} × ${f(P / S)} = ₹${f(sh)}।`],
          a: `₹${f(sh)}`,
          c: `সবার অংশ ${u.map((v) => '₹' + f((P * v) / S)).join(' + ')} = ₹${f(P)} ✓`,
          m: `যোগ দেওয়ার মাস (${three ? m2 : m1}) দিয়েই গুণ করা — "${three ? m2 : m1} মাস পরে এল" মানে বাকি ${12 - (three ? m2 : m1)} মাস খেটেছে।`,
        }),
      });
    },
  },
  {
    id: 'leaves', lvl: 2, bn: 'মাঝপথে ছেড়ে দেওয়া',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let X, Y, m, u, S;
      do { X = ri(2, 25) * 1000; Y = ri(2, 25) * 1000; m = ri(3, 10); u = red([X * m, Y * 12]); S = u[0] + u[1]; } while (S > 60);
      const P = profitFor(S, 2, 150), sa = (P * u[0]) / S;
      return mk({
        en: `${a} and ${b} start a business with ₹${f(X)} and ₹${f(Y)} respectively. ${a} withdraws the entire capital after ${m} months. If the annual profit is ₹${f(P)}, what is ${a}'s share?`,
        bn: `${a} ও ${b} যথাক্রমে ₹${f(X)} ও ₹${f(Y)} দিয়ে ব্যবসা শুরু করল। ${m} মাস পর ${a} পুরো মূলধন তুলে নিল। বছরের লাভ ₹${f(P)} হলে ${a}-র অংশ কত?`,
        ans: sa, pre: '₹', wrong: [(P * X) / (X + Y), P - sa, (P * X * (12 - m)) / (X * (12 - m) + Y * 12)],
        steps: [`${a}: ${f(X)} × ${m} = ${f(X * m)}`, `${b}: ${f(Y)} × 12 = ${f(Y * 12)}`, `অনুপাত = ${u.join(' : ')}`, `${a}-র অংশ = ${f(P)} × ${u[0]}/${S} = ₹${f(sa)}`],
        trick: 'যে আগে ছেড়ে গেল, তার সময় = যত মাস ছিল।',
        explain: EX({
          g: `${a} ₹${f(X)}, ${b} ₹${f(Y)} দিয়ে একসাথে শুরু করল। ${m} মাস পরে ${a} পুরো টাকা তুলে নিল, তাই ${a}-র টাকা খাটল ${m} মাস; ${b}-র 12 মাস। বছরের লাভ ₹${f(P)}।`,
          t: `${a}-র লাভের অংশ।`,
          r: WHY,
          s: [`${a}: ${f(X)} × ${m} = ${f(X * m)}।`, `${b}: ${f(Y)} × 12 = ${f(Y * 12)}।`, `অনুপাত ছোট করে = ${u.join(' : ')}; মোট ভাগ ${S}।`, `1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}।`, `${a}-র অংশ = ${u[0]} × ${f(P / S)} = ₹${f(sa)}।`],
          a: `₹${f(sa)}`,
          c: `${b} পাবে ₹${f(P - sa)}; ${f(sa)} + ${f(P - sa)} = ₹${f(P)} ✓`,
          m: `${a}-র সময় ${12 - m} মাস ধরা — ${m} মাস পরে চলে গেছে মানে ছিল ঠিক ${m} মাস। আবার সময় বাদ দিয়ে শুধু ${f(X)} : ${f(Y)} নেওয়াও ভুল।`,
        }),
      });
    },
  },
  {
    id: 'capchange', lvl: 2, bn: 'বছরের মাঝে মূলধন বাড়ানো/তোলা',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2), add = Math.random() < 0.5;
      let X, W, Y, m, u, S, eff;
      do {
        X = ri(4, 30) * 1000; W = ri(1, 10) * 1000; Y = ri(2, 30) * 1000; m = ri(2, 10);
        eff = X * m + (add ? X + W : X - W) * (12 - m); u = red([eff, Y * 12]); S = u[0] + u[1];
      } while ((!add && W >= X) || S > 80);
      const P = profitFor(S, 2, 120), sa = (P * u[0]) / S, sb = P - sa;
      const askA = Math.random() < 0.5;
      return mk({
        en: `${a} and ${b} start a business with ₹${f(X)} and ₹${f(Y)}. After ${m} months, ${a} ${add ? `invests ₹${f(W)} more` : `withdraws ₹${f(W)}`}. At the end of the year the profit is ₹${f(P)}. Find ${askA ? a : b}'s share.`,
        bn: `${a} ও ${b} ₹${f(X)} ও ₹${f(Y)} দিয়ে ব্যবসা শুরু করল। ${m} মাস পর ${a} ${add ? `আরও ₹${f(W)} বিনিয়োগ করল` : `₹${f(W)} তুলে নিল`}। বছর শেষে লাভ ₹${f(P)}। ${askA ? a : b}-র অংশ কত?`,
        ans: askA ? sa : sb, pre: '₹', wrong: [askA ? sb : sa, (P * (askA ? X : Y)) / (X + Y), (P * (askA ? (add ? X + W : X - W) : Y)) / ((add ? X + W : X - W) + Y)],
        steps: [`${a}: ${f(X)} × ${m} + ${f(add ? X + W : X - W)} × ${12 - m} = ${f(eff)}`, `${b}: ${f(Y)} × 12 = ${f(Y * 12)}`, `অনুপাত = ${u.join(' : ')}`, `${askA ? a : b}-র অংশ = ${f(P)} × ${u[askA ? 0 : 1]}/${S} = ₹${f(askA ? sa : sb)}`],
        trick: 'মূলধন বদলালে প্রতিটা সময়-খণ্ডের (মূলধন × মাস) আলাদা করে যোগ করো।',
        explain: EX({
          g: `${a} ₹${f(X)} ও ${b} ₹${f(Y)} দিয়ে শুরু। ${m} মাস পরে ${a} ${add ? `আরও ₹${f(W)} দিল, তাই বাকি ${12 - m} মাস তার টাকা ₹${f(X + W)}` : `₹${f(W)} তুলে নিল, তাই বাকি ${12 - m} মাস তার টাকা ₹${f(X - W)}`}। লাভ ₹${f(P)}।`,
          t: `${askA ? a : b}-র লাভের অংশ।`,
          r: `${WHY} বছরের মাঝে কারো টাকা বদলালে তার বছরটাকে দুই খণ্ডে ভাঙতে হয়: প্রথম ${m} মাস পুরনো টাকা, পরের ${12 - m} মাস নতুন টাকা — দুই খণ্ডের (টাকা × মাস) যোগ করি।`,
          s: [`${a}: ${f(X)} × ${m} = ${f(X * m)}; ${f(add ? X + W : X - W)} × ${12 - m} = ${f((add ? X + W : X - W) * (12 - m))}; মোট ${f(eff)}।`, `${b}: ${f(Y)} × 12 = ${f(Y * 12)}।`, `অনুপাত ${f(eff)} : ${f(Y * 12)} = ${u.join(' : ')}; মোট ভাগ ${S}।`, `1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}।`, `${askA ? a : b}-র অংশ = ${u[askA ? 0 : 1]} × ${f(P / S)} = ₹${f(askA ? sa : sb)}।`],
          a: `₹${f(askA ? sa : sb)}`,
          c: `${a} ₹${f(sa)} + ${b} ₹${f(sb)} = ₹${f(P)} ✓`,
          m: `${a}-র নতুন টাকা (₹${f(add ? X + W : X - W)}) সারা 12 মাসের জন্য ধরা, বা শুরুর টাকা ${f(X)} : ${f(Y)} দিয়েই ভাগ করা।`,
        }),
      });
    },
  },
  {
    id: 'three', lvl: 2, bn: 'তিন অংশীদার: ভিন্ন মূলধন ও সময়',
    gen() {
      const names = shuffle(NM).slice(0, 3);
      let caps, times, u, S;
      do { caps = names.map(() => ri(2, 20) * 1000); times = names.map(() => ri(3, 12)); u = red(caps.map((c, i) => c * times[i])); S = u.reduce((p, q) => p + q, 0); } while (S > 70);
      const P = profitFor(S, 2, 120), i = ri(0, 2), sh = (P * u[i]) / S;
      return mk({
        en: `${names[0]}, ${names[1]} and ${names[2]} invested ₹${f(caps[0])}, ₹${f(caps[1])} and ₹${f(caps[2])} for ${times[0]}, ${times[1]} and ${times[2]} months respectively. Out of a total profit of ₹${f(P)}, find ${names[i]}'s share.`,
        bn: `${names[0]}, ${names[1]} ও ${names[2]} যথাক্রমে ₹${f(caps[0])}, ₹${f(caps[1])} ও ₹${f(caps[2])} বিনিয়োগ করল ${times[0]}, ${times[1]} ও ${times[2]} মাসের জন্য। মোট লাভ ₹${f(P)} হলে ${names[i]}-র অংশ কত?`,
        ans: sh, pre: '₹', wrong: [(P * caps[i]) / (caps[0] + caps[1] + caps[2]), (P * times[i]) / (times[0] + times[1] + times[2]), P / 3],
        steps: [`Capital × Time: ${caps.map((c, k) => `${f(c)} × ${times[k]}`).join(' : ')}`, `= ${u.join(' : ')} (মোট ${S})`, `${names[i]}-র অংশ = ${f(P)} × ${u[i]}/${S} = ₹${f(sh)}`],
        trick: 'তিনটে গুণফলই সাধারণ উৎপাদক (1000 ইত্যাদি) দিয়ে কেটে ছোট করো।',
        explain: EX({
          g: `${names.map((nm, k) => `${nm}: ₹${f(caps[k])}, ${times[k]} মাস`).join('; ')}। মোট লাভ ₹${f(P)}।`,
          t: `${names[i]}-র লাভের অংশ।`,
          r: WHY,
          s: [...names.map((nm, k) => `${nm}: ${f(caps[k])} × ${times[k]} = ${f(caps[k] * times[k])}।`), `অনুপাত সাধারণ উৎপাদক দিয়ে ছোট করে = ${u.join(' : ')}; মোট ভাগ ${S}।`, `1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}; ${names[i]}-র অংশ = ${u[i]} × ${f(P / S)} = ₹${f(sh)}।`],
          a: `₹${f(sh)}`,
          c: `তিনজনের অংশ ${u.map((v) => '₹' + f((P * v) / S)).join(' + ')} = ₹${f(P)} ✓`,
          m: `সময় বাদ দিয়ে শুধু মূলধনের অনুপাতে (বা শুধু সময়ের অনুপাতে) ভাগ করা — দুটো গুণ করতেই হবে।`,
        }),
      });
    },
  },
  {
    id: 'timefind', lvl: 2, bn: 'লাভের অনুপাত থেকে সময়',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let X, Y, t, r;
      do { X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; t = ri(2, 11); r = red([X * 12, Y * t]); } while (r[0] + r[1] > 40);
      const ask = Math.random() < 0.5;
      return mk({
        en: `${a} started a business with ₹${f(X)}. Some months later ${b} joined with ₹${f(Y)}. At the end of the year the profit was divided in the ratio ${r[0]} : ${r[1]}. ${ask ? `After how many months did ${b} join?` : `For how many months was ${b}'s money invested?`}`,
        bn: `${a} ₹${f(X)} দিয়ে ব্যবসা শুরু করল। কয়েক মাস পর ${b} ₹${f(Y)} নিয়ে যোগ দিল। বছর শেষে লাভ ${r[0]} : ${r[1]} অনুপাতে ভাগ হলো। ${ask ? `${b} কত মাস পর যোগ দিয়েছিল?` : `${b}-র টাকা কত মাস খেটেছিল?`}`,
        ans: ask ? 12 - t : t, unit: ' months', wrong: [ask ? t : 12 - t, Math.max(1, Math.round((12 * r[1]) / (r[0] + r[1]))), (ask ? 12 - t : t) + 1],
        steps: [`${f(X)} × 12 : ${f(Y)} × t = ${r[0]} : ${r[1]}`, `t = ${f(X * 12)} × ${r[1]}/(${f(Y)} × ${r[0]})`, `t = ${t} মাস`, ...(ask ? [`যোগ দিয়েছিল 12 − ${t} = ${12 - t} মাস পর`] : [`টাকা খেটেছে ${t} মাস`])],
        trick: 'প্রশ্ন খেয়াল করো — "কত মাস পর যোগ দিল" আর "কত মাস খাটল" আলাদা উত্তর (যোগফল 12)।',
        explain: EX({
          g: `${a} ₹${f(X)} সারা বছর (12 মাস)। ${b} ₹${f(Y)} নিয়ে পরে এল, খাটল অজানা t মাস। লাভ ভাগ হলো ${r[0]} : ${r[1]}।`,
          t: ask ? `${b} কত মাস পরে যোগ দিয়েছিল।` : `${b}-র টাকা কত মাস খেটেছিল।`,
          r: `Profit ratio = Capital × Time, তাই ${f(X)} × 12 : ${f(Y)} × t = ${r[0]} : ${r[1]}। এই সমানুপাতে আড়গুণন (a/b = c/d → a × d = b × c) করলে t পাওয়া যায়। ${b} যত মাস খেটেছে (t), তার আগের মাসগুলোতে সে ছিল না — তাই যোগ দেওয়ার মাস = 12 − t।`,
          s: [`${f(X)} × 12 = ${f(X * 12)}।`, `আড়গুণন: ${f(X * 12)} × ${r[1]} = ${f(Y)} × t × ${r[0]} → ${f(X * 12 * r[1])} = ${f(Y * r[0])} × t।`, `t = ${f(X * 12 * r[1])} ÷ ${f(Y * r[0])} = ${t} মাস (${b}-র টাকা খাটার সময়)।`, ask ? `যোগ দিয়েছিল 12 − ${t} = ${12 - t} মাস পরে।` : `তাই ${b}-র টাকা ${t} মাস খেটেছে।`],
          a: `${ask ? 12 - t : t} months`,
          c: `${f(X * 12)} : ${f(Y * t)} সরল করলে ${r[0]} : ${r[1]} ✓`,
          m: ask ? `t = ${t}-কেই উত্তর দেওয়া — সেটা খাটার সময়, যোগ দেওয়ার মাস নয়।` : `12 − ${t} = ${12 - t} লেখা — প্রশ্ন খাটার সময় চেয়েছে, যোগ দেওয়ার মাস নয়।`,
        }),
      });
    },
  },
  {
    id: 'backcap', lvl: 2, bn: 'লাভের অংশ থেকে মূলধন',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let X, Y, t1, t2, u, S;
      do { X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; t1 = ri(4, 12); t2 = ri(3, 12); u = red([X * t1, Y * t2]); S = u[0] + u[1]; } while (S > 50 || X === Y);
      const P = profitFor(S, 2, 100), sb = (P * u[1]) / S;
      return mk({
        en: `${a} invested ₹${f(X)} for ${t1} months and ${b} invested some money for ${t2} months in a business. Out of a total profit of ₹${f(P)}, ${b} received ₹${f(sb)}. How much did ${b} invest?`,
        bn: `একটি ব্যবসায় ${a} ₹${f(X)} খাটাল ${t1} মাস এবং ${b} কিছু টাকা খাটাল ${t2} মাস। মোট লাভ ₹${f(P)}-এর মধ্যে ${b} পেল ₹${f(sb)}। ${b} কত টাকা বিনিয়োগ করেছিল?`,
        ans: Y, pre: '₹', wrong: [(X * sb) / (P - sb), (Y * t2) / t1, (X * t1 * sb) / (P * t2)],
        steps: [`${a}-র অংশ = ${f(P)} − ${f(sb)} = ₹${f(P - sb)}`, `লাভের অনুপাত = ${f(P - sb)} : ${f(sb)} = ${u.join(' : ')}`, `${f(X)} × ${t1} : Y × ${t2} = ${u[0]} : ${u[1]}`, `Y = ${f(X * t1)} × ${u[1]}/(${u[0]} × ${t2}) = ₹${f(Y)}`],
        trick: 'লাভের অনুপাত = (মূলধন × সময়)-এর অনুপাত; অজানাটা আড়গুণনে।',
        explain: EX({
          g: `${a}: ₹${f(X)}, ${t1} মাস। ${b}: অজানা টাকা Y, ${t2} মাস। মোট লাভ ₹${f(P)}, তার মধ্যে ${b} পেল ₹${f(sb)}।`,
          t: `${b}-র মূলধন Y।`,
          r: `Profit ratio = Capital × Time। আগে লাভ থেকে দুজনের অংশের অনুপাত বের করি, তারপর ${f(X)} × ${t1} : Y × ${t2} = সেই অনুপাত — আড়গুণনে Y।`,
          s: [`${a}-র অংশ = ${f(P)} − ${f(sb)} = ₹${f(P - sb)}।`, `লাভের অনুপাত = ${f(P - sb)} : ${f(sb)} = ${u.join(' : ')}।`, `${f(X)} × ${t1} : Y × ${t2} = ${u[0]} : ${u[1]} → ${f(X * t1)} × ${u[1]} = Y × ${t2} × ${u[0]}।`, `${f(X * t1 * u[1])} = ${t2 * u[0]}Y → Y = ${f(X * t1 * u[1])} ÷ ${t2 * u[0]} = ₹${f(Y)}।`],
          a: `₹${f(Y)}`,
          c: `${f(X)} × ${t1} = ${f(X * t1)}, ${f(Y)} × ${t2} = ${f(Y * t2)}; অনুপাত ${u.join(' : ')} = লাভের অনুপাত ✓`,
          m: `সময় বাদ দিয়ে শুধু ${f(X)} : Y = ${u[0]} : ${u[1]} ধরা — দুজনের সময় আলাদা (${t1} ও ${t2} মাস), তাই গুণ করতেই হবে।`,
        }),
      });
    },
  },
  {
    id: 'equalprofit', lvl: 2, bn: 'সমান লাভ পেতে কখন যোগ দেবে',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let m, X, Y;
      do { m = ri(1, 9); X = ri(1, 20) * 1000; Y = (X * 12) / (12 - m); } while (!Number.isInteger(Y / 100));
      return mk({
        en: `${a} starts a business with ₹${f(X)}. ${b} joins him later with ₹${f(Y)}. After how many months did ${b} join if the profits at the end of the year are divided equally?`,
        bn: `${a} ₹${f(X)} দিয়ে ব্যবসা শুরু করল। পরে ${b} ₹${f(Y)} নিয়ে যোগ দিল। বছর শেষে লাভ সমান ভাগ হলে ${b} কত মাস পর যোগ দিয়েছিল?`,
        ans: m, unit: ' months', wrong: [12 - m, m + 1, Math.max(1, Math.round((12 * X) / Y)) === 12 - m ? m + 2 : Math.max(1, Math.round((12 * X) / Y))],
        steps: ['লাভ সমান → (মূলধন × সময়) সমান', `${f(X)} × 12 = ${f(Y)} × t`, `t = ${f(X * 12)}/${f(Y)} = ${12 - m} মাস`, `যোগ দিয়েছিল 12 − ${12 - m} = ${m} মাস পর`],
        trick: 'আগে খাটার সময় t বের করো, তারপর 12 − t।',
        explain: EX({
          g: `${a} ₹${f(X)} সারা বছর (12 মাস)। ${b} ₹${f(Y)} নিয়ে পরে এল। বছর শেষে লাভ সমান ভাগ হলো।`,
          t: `${b} কত মাস পরে যোগ দিয়েছিল।`,
          r: `Profit ratio = Capital × Time। লাভ সমান মানে দুজনের "টাকা × মাস" সমান: ${f(X)} × 12 = ${f(Y)} × t। ${b} বেশি টাকা দিয়েছে বলে কম মাস খাটলেই সমান হয়। t পেলে যোগ দেওয়ার মাস = 12 − t।`,
          s: [`${f(X)} × 12 = ${f(X * 12)}।`, `${f(Y)} × t = ${f(X * 12)} → t = ${f(X * 12)} ÷ ${f(Y)} = ${12 - m} মাস।`, `${b} খেটেছে ${12 - m} মাস, তাই যোগ দিয়েছে 12 − ${12 - m} = ${m} মাস পরে।`],
          a: `${m} months`,
          c: `${f(Y)} × ${12 - m} = ${f(Y * (12 - m))} = ${f(X)} × 12 ✓`,
          m: `t = ${12 - m}-কেই উত্তর দেওয়া — সেটা খাটার সময়; প্রশ্ন চেয়েছে কত মাস পরে এসেছিল।`,
        }),
      });
    },
  },
  {
    id: 'diffshare', lvl: 2, bn: 'অংশের পার্থক্য থেকে লাভ',
    gen() {
      const names = shuffle(NM).slice(0, 3);
      let caps, u, S;
      do { caps = names.map(() => ri(2, 20) * 1000); u = red(caps); S = u.reduce((p, q) => p + q, 0); } while (S > 40 || u[0] === u[2]);
      const k = ri(2, 100) * 10, P = S * k, D = Math.abs(u[0] - u[2]) * k, askP = Math.random() < 0.5;
      return mk({
        en: `${names[0]}, ${names[1]} and ${names[2]} invest ₹${f(caps[0])}, ₹${f(caps[1])} and ₹${f(caps[2])} in a business for the same period. If the difference between the profit shares of ${names[0]} and ${names[2]} is ₹${f(D)}, find ${askP ? 'the total profit' : `${names[1]}'s share`}.`,
        bn: `${names[0]}, ${names[1]} ও ${names[2]} একই সময়ের জন্য ₹${f(caps[0])}, ₹${f(caps[1])} ও ₹${f(caps[2])} বিনিয়োগ করল। ${names[0]} ও ${names[2]}-র লাভের অংশের পার্থক্য ₹${f(D)} হলে ${askP ? 'মোট লাভ' : `${names[1]}-র অংশ`} কত?`,
        ans: askP ? P : u[1] * k, pre: '₹', wrong: askP ? [D * 3, P - D, D * S] : [D, u[1] * D, P / 3],
        steps: [`অনুপাত = ${u.join(' : ')}`, `পার্থক্য = |${u[0]} − ${u[2]}| = ${Math.abs(u[0] - u[2])} ভাগ = ₹${f(D)}`, `1 ভাগ = ₹${f(k)}`, askP ? `মোট = ${S} × ${f(k)} = ₹${f(P)}` : `${names[1]} = ${u[1]} × ${f(k)} = ₹${f(u[1] * k)}`],
        trick: 'পার্থক্যের ভাগ সংখ্যা দিয়ে 1 ভাগের মান — বাকি সব সেখান থেকে।',
        explain: EX({
          g: `${names.map((nm, k) => `${nm} ₹${f(caps[k])}`).join(', ')} — একই সময়। ${names[0]} ও ${names[2]}-র অংশের পার্থক্য ₹${f(D)}।`,
          t: askP ? 'মোট লাভ।' : `${names[1]}-র অংশ।`,
          r: `সময় সমান, তাই লাভের অনুপাত = মূলধনের অনুপাত। দুজনের অংশের পার্থক্য = তাদের ভাগ-সংখ্যার পার্থক্য। দেওয়া পার্থক্য কত ভাগের সমান জানলে 1 ভাগ পাই, তারপর যা চাই সেটা = তার ভাগ × 1 ভাগ।`,
          s: [`মূলধনের অনুপাত = ${caps.map(f).join(' : ')} = ${u.join(' : ')}।`, `${names[0]} ও ${names[2]}-র পার্থক্য = |${u[0]} − ${u[2]}| = ${Math.abs(u[0] - u[2])} ভাগ = ₹${f(D)}।`, `1 ভাগ = ${f(D)} ÷ ${Math.abs(u[0] - u[2])} = ₹${f(k)}।`, askP ? `মোট ভাগ = ${S}; মোট লাভ = ${S} × ${f(k)} = ₹${f(P)}।` : `${names[1]}-র অংশ = ${u[1]} × ${f(k)} = ₹${f(u[1] * k)}।`],
          a: `₹${f(askP ? P : u[1] * k)}`,
          c: `অংশগুলো ${u.map((v) => '₹' + f(v * k)).join(', ')}; ${names[0]} − ${names[2]} = ₹${f(Math.abs(u[0] - u[2]) * k)} ✓`,
          m: `পার্থক্যকেই 1 ভাগ ধরে ফেলা — পার্থক্য ${Math.abs(u[0] - u[2])} ভাগের সমান, তাই ভাগ করতে হবে।`,
        }),
      });
    },
  },
  {
    id: 'working', lvl: 3, bn: 'কর্মরত অংশীদার (বেতন/কমিশন)',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2), pct = Math.random() < 0.55;
      let X, Y, u, S, P, s, rest, M;
      if (pct) {
        do { X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; u = red([X, Y]); S = u[0] + u[1]; s = pick([5, 10, 12, 15, 20, 25]); P = ri(2, 100) * 1000; rest = (P * (100 - s)) / 100; } while (rest % S || S > 40);
        const sal = (P * s) / 100, total = sal + (rest * u[0]) / S;
        return mk({
          en: `${a} and ${b} are partners with capitals ₹${f(X)} and ₹${f(Y)}. ${a} is the working partner and gets ${s}% of the profit for managing the business; the rest is divided in the ratio of their capitals. If the profit is ₹${f(P)}, how much does ${a} get in all?`,
          bn: `${a} ও ${b} অংশীদার; মূলধন ₹${f(X)} ও ₹${f(Y)}। ${a} কর্মরত অংশীদার, ব্যবসা চালানোর জন্য লাভের ${s}% পায়; বাকিটা মূলধনের অনুপাতে ভাগ হয়। লাভ ₹${f(P)} হলে ${a} মোট কত পায়?`,
          ans: total, pre: '₹', wrong: [(P * u[0]) / S, (rest * u[0]) / S, sal + (P * u[0]) / S],
          steps: [`${a}-র কমিশন = ${f(P)}-এর ${s}% = ₹${f(sal)}`, `বাকি = ${f(P)} − ${f(sal)} = ₹${f(rest)}`, `মূলধনের অনুপাত = ${u.join(' : ')} → ${a}-র ভাগ = ${f(rest)} × ${u[0]}/${S} = ₹${f((rest * u[0]) / S)}`, `${a} মোট = ${f(sal)} + ${f((rest * u[0]) / S)} = ₹${f(total)}`],
          trick: 'আগে কমিশন বাদ, তারপর বাকিটা অনুপাতে — কমিশন যোগ করতে ভুলো না।',
          explain: EX({
            g: `মূলধন ${a} ₹${f(X)}, ${b} ₹${f(Y)}। ${a} working partner — ব্যবসা চালানোর জন্য আগে লাভের ${s}% পায়। বাকি লাভ মূলধনের অনুপাতে ভাগ হয়। লাভ ₹${f(P)}।`,
            t: `${a} সব মিলিয়ে কত পায়।`,
            r: `চুক্তির ক্রম মেনে চলতে হবে: (1) আগে কাজের পারিশ্রমিক (commission = P × ${s}/100) আলাদা করা, (2) বাকি লাভ (P − commission) মূলধনের অনুপাতে ভাগ (সময় সমান তাই শুধু মূলধন), (3) working partner-এর মোট = commission + নিজের ভাগ।`,
            s: [`Commission = ${f(P)} × ${s}/100 = ₹${f(sal)}।`, `বাকি লাভ = ${f(P)} − ${f(sal)} = ₹${f(rest)}।`, `মূলধনের অনুপাত = ${f(X)} : ${f(Y)} = ${u.join(' : ')}; মোট ${S} ভাগ, 1 ভাগ = ${f(rest)} ÷ ${S} = ₹${f(rest / S)}।`, `${a}-র ভাগ = ${u[0]} × ${f(rest / S)} = ₹${f((rest * u[0]) / S)}।`, `${a}-র মোট = ${f(sal)} + ${f((rest * u[0]) / S)} = ₹${f(total)}।`],
            a: `₹${f(total)}`,
            c: `${b} পায় ₹${f((rest * u[1]) / S)}; ${f(total)} + ${f((rest * u[1]) / S)} = ₹${f(P)} ✓`,
            m: `Commission যোগ করতে ভুলে গিয়ে শুধু ₹${f((rest * u[0]) / S)} লেখা, বা commission বাদ না দিয়েই পুরো ₹${f(P)} অনুপাতে ভাগ করা।`,
          }),
        });
      }
      do { X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; u = red([X, Y]); S = u[0] + u[1]; M = ri(2, 20) * 500; P = 12 * M + S * ri(5, 200) * 100; } while (S > 40);
      rest = P - 12 * M;
      const total = 12 * M + (rest * u[0]) / S;
      return mk({
        en: `${a} and ${b} invest ₹${f(X)} and ₹${f(Y)} in a business. ${a}, being the working partner, draws ₹${f(M)} per month as salary. The remaining profit is shared in the ratio of capitals. If the annual profit is ₹${f(P)}, find ${a}'s total income from the business.`,
        bn: `${a} ও ${b} ব্যবসায় ₹${f(X)} ও ₹${f(Y)} বিনিয়োগ করল। কর্মরত অংশীদার ${a} মাসে ₹${f(M)} বেতন নেয়। বাকি লাভ মূলধনের অনুপাতে ভাগ হয়। বছরের লাভ ₹${f(P)} হলে ব্যবসা থেকে ${a}-র মোট আয় কত?`,
        ans: total, pre: '₹', wrong: [M + ((P - M) * u[0]) / S, (rest * u[0]) / S, 12 * M + (P * u[0]) / S],
        steps: [`বছরের বেতন = ${f(M)} × 12 = ₹${f(12 * M)}`, `বাকি লাভ = ${f(P)} − ${f(12 * M)} = ₹${f(rest)}`, `${a}-র ভাগ = ${f(rest)} × ${u[0]}/${S} = ₹${f((rest * u[0]) / S)}`, `মোট = ₹${f(total)}`],
        trick: 'মাসিক বেতন × 12 আগে বাদ দাও — শুধু এক মাসের বেতন বাদ দেওয়াই সাধারণ ভুল।',
        explain: EX({
          g: `মূলধন ${a} ₹${f(X)}, ${b} ₹${f(Y)}। ${a} working partner, মাসে ₹${f(M)} বেতন নেয়। বাকি লাভ মূলধনের অনুপাতে। বছরের লাভ ₹${f(P)}।`,
          t: `ব্যবসা থেকে ${a}-র মোট আয় (বেতন + লাভের ভাগ)।`,
          r: `বেতন হলো কাজের পারিশ্রমিক, তাই আগে বছরের পুরো বেতন (মাসিক × 12) লাভ থেকে আলাদা করি। বাকি লাভ মূলধনের অনুপাতে (সময় সমান) ভাগ হয়। ${a}-র মোট = বছরের বেতন + তার ভাগ।`,
          s: [`বছরের বেতন = ${f(M)} × 12 = ₹${f(12 * M)}।`, `বাকি লাভ = ${f(P)} − ${f(12 * M)} = ₹${f(rest)}।`, `মূলধনের অনুপাত = ${u.join(' : ')}; 1 ভাগ = ${f(rest)} ÷ ${S} = ₹${f(rest / S)}।`, `${a}-র ভাগ = ${u[0]} × ${f(rest / S)} = ₹${f((rest * u[0]) / S)}।`, `মোট আয় = ${f(12 * M)} + ${f((rest * u[0]) / S)} = ₹${f(total)}।`],
          a: `₹${f(total)}`,
          c: `${b}-র ভাগ ₹${f((rest * u[1]) / S)}; ${f(total)} + ${f((rest * u[1]) / S)} = ₹${f(P)} ✓`,
          m: `শুধু এক মাসের বেতন (₹${f(M)}) বাদ দেওয়া, বা বেতন বাদ না দিয়েই পুরো লাভ ভাগ করে তার উপর বেতন যোগ করা।`,
        }),
      });
    },
  },
  {
    id: 'multichange', lvl: 3, bn: 'দুজনেরই মূলধন বদল',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let X, Y, Z, W, m1, m2, eA, eB, u, S;
      do {
        X = ri(4, 30) * 1000; Y = ri(1, 15) * 1000; Z = ri(4, 30) * 1000; W = ri(1, 10) * 1000; m1 = ri(2, 10); m2 = ri(2, 10);
        eA = X * m1 + (X + Y) * (12 - m1); eB = Z * m2 + (Z - W) * (12 - m2); u = red([eA, eB]); S = u[0] + u[1];
      } while (W >= Z || S > 80);
      const P = profitFor(S, 2, 100), sb = (P * u[1]) / S;
      return mk({
        en: `${a} and ${b} started a business with ₹${f(X)} and ₹${f(Z)}. After ${m1} months ${a} added ₹${f(Y)}, and after ${m2} months (from the start) ${b} withdrew ₹${f(W)}. Out of the annual profit of ₹${f(P)}, find ${b}'s share.`,
        bn: `${a} ও ${b} ₹${f(X)} ও ₹${f(Z)} দিয়ে ব্যবসা শুরু করল। ${m1} মাস পর ${a} আরও ₹${f(Y)} দিল, এবং শুরু থেকে ${m2} মাস পর ${b} ₹${f(W)} তুলে নিল। বছরের লাভ ₹${f(P)}-এর মধ্যে ${b}-র অংশ কত?`,
        ans: sb, pre: '₹', wrong: [(P * Z) / (X + Z), P - sb, (P * (Z - W)) / (X + Y + Z - W)],
        steps: [`${a}: ${f(X)} × ${m1} + ${f(X + Y)} × ${12 - m1} = ${f(eA)}`, `${b}: ${f(Z)} × ${m2} + ${f(Z - W)} × ${12 - m2} = ${f(eB)}`, `অনুপাত = ${u.join(' : ')}`, `${b}-র অংশ = ${f(P)} × ${u[1]}/${S} = ₹${f(sb)}`],
        trick: 'প্রত্যেকের জন্য সময়রেখা আঁকো: যেখানে মূলধন বদলায় সেখানে নতুন খণ্ড।',
        explain: EX({
          g: `${a} ₹${f(X)} দিয়ে শুরু, ${m1} মাস পরে আরও ₹${f(Y)} দিল (বাকি ${12 - m1} মাস ₹${f(X + Y)})। ${b} ₹${f(Z)} দিয়ে শুরু, ${m2} মাস পরে ₹${f(W)} তুলল (বাকি ${12 - m2} মাস ₹${f(Z - W)})। লাভ ₹${f(P)}।`,
          t: `${b}-র লাভের অংশ।`,
          r: `${WHY} দুজনেরই টাকা মাঝে বদলেছে, তাই প্রত্যেকের বছরকে দুই খণ্ডে ভেঙে (টাকা × মাস) যোগ করব।`,
          s: [`${a}: ${f(X)} × ${m1} + ${f(X + Y)} × ${12 - m1} = ${f(X * m1)} + ${f((X + Y) * (12 - m1))} = ${f(eA)}।`, `${b}: ${f(Z)} × ${m2} + ${f(Z - W)} × ${12 - m2} = ${f(Z * m2)} + ${f((Z - W) * (12 - m2))} = ${f(eB)}।`, `অনুপাত = ${u.join(' : ')}; মোট ভাগ ${S}।`, `1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}।`, `${b}-র অংশ = ${u[1]} × ${f(P / S)} = ₹${f(sb)}।`],
          a: `₹${f(sb)}`,
          c: `${a} পায় ₹${f(P - sb)}; ${f(P - sb)} + ${f(sb)} = ₹${f(P)} ✓`,
          m: `শুধু শুরুর টাকা (${f(X)} : ${f(Z)}) বা শুধু শেষের টাকা দিয়ে ভাগ করা — দুই খণ্ড আলাদা গুণ করে যোগ না করলে উত্তর ভুল হয়।`,
        }),
      });
    },
  },
  {
    id: 'fractions', lvl: 3, bn: 'মূলধন ও সময়ের ভগ্নাংশ',
    gen() {
      let p, q, r, s, uA, uB, uC, u, S;
      do {
        p = ri(2, 6); q = ri(2, 6); r = ri(2, 6); s = ri(2, 6);
        uA = r * s; uB = p * q; uC = (p * r - r - p) * q * s; u = uC > 0 ? red([uA, uB, uC]) : [1, 1, 1]; S = u[0] + u[1] + u[2];
      } while (uC <= 0 || S > 120 || (p === r && q === s));
      const P = profitFor(S, 2, 60), sc = (P * u[2]) / S;
      return mk({
        en: `In a business, A contributes 1/${p} of the capital for 1/${q} of the time, B contributes 1/${r} of the capital for 1/${s} of the time, and C contributes the rest of the capital for the whole time. Out of a profit of ₹${f(P)}, find C's share.`,
        bn: `একটি ব্যবসায় A মূলধনের 1/${p} অংশ মোট সময়ের 1/${q} অংশ খাটায়, B মূলধনের 1/${r} অংশ সময়ের 1/${s} অংশ খাটায়, এবং C বাকি মূলধন পুরো সময় খাটায়। লাভ ₹${f(P)} হলে C-র অংশ কত?`,
        ans: sc, pre: '₹', wrong: [(P * (p * r - r - p)) / (p * r), P / 3, (P * (u[0] + u[1])) / S],
        steps: [`C-র মূলধন = 1 − 1/${p} − 1/${r} = ${(p * r - r - p) / gcd(p * r - r - p, p * r)}/${(p * r) / gcd(p * r - r - p, p * r)}`, `A : B : C = (1/${p} × 1/${q}) : (1/${r} × 1/${s}) : (${p * r - r - p}/${p * r} × 1)`, `${p * q * r * s} দিয়ে গুণ: = ${uA} : ${uB} : ${uC} = ${u.join(' : ')}`, `C-র অংশ = ${f(P)} × ${u[2]}/${S} = ₹${f(sc)}`],
        trick: 'ভগ্নাংশগুলো গুণ করে তারপর সব হরের LCM দিয়ে গুণ — পূর্ণসংখ্যার অনুপাত।',
        explain: EX({
          g: `A: মূলধনের 1/${p}, সময়ের 1/${q}। B: মূলধনের 1/${r}, সময়ের 1/${s}। C: বাকি মূলধন, পুরো সময় (1)। লাভ ₹${f(P)}।`,
          t: `C-র লাভের অংশ।`,
          r: `Profit ratio = Capital × Time — এখানে মূলধন আর সময় ভগ্নাংশে দেওয়া, কিন্তু নিয়ম একই: প্রত্যেকের (মূলধনের ভগ্নাংশ × সময়ের ভগ্নাংশ)। পুরো মূলধনকে 1 ধরলে C-র মূলধন = 1 − 1/${p} − 1/${r}। শেষে ভগ্নাংশ সরাতে সব পদকে ${p * q * r * s} দিয়ে গুণ করব (তাতে অনুপাত বদলায় না)।`,
          s: [`C-র মূলধন = 1 − 1/${p} − 1/${r} = (${p * r} − ${r} − ${p})/${p * r} = ${p * r - r - p}/${p * r}।`, `A = 1/${p} × 1/${q} = 1/${p * q}; B = 1/${r} × 1/${s} = 1/${r * s}; C = ${p * r - r - p}/${p * r} × 1।`, `সব পদ × ${p * q * r * s}: A = ${uA}, B = ${uB}, C = ${uC}; সরল করে ${u.join(' : ')} (মোট ${S} ভাগ)।`, `1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}।`, `C-র অংশ = ${u[2]} × ${f(P / S)} = ₹${f(sc)}।`],
          a: `₹${f(sc)}`,
          c: `A ₹${f((P * u[0]) / S)} + B ₹${f((P * u[1]) / S)} + C ₹${f(sc)} = ₹${f(P)} ✓`,
          m: `C-র সময় 1 (পুরো সময়) ভুলে গিয়ে শুধু মূলধনের ভাগে লাভ দেওয়া (₹${f((P * (p * r - r - p)) / (p * r))}), বা তিনজনকে সমান ভাগ দেওয়া।`,
        }),
      });
    },
  },
  {
    id: 'interestcap', lvl: 3, bn: 'মূলধনে সুদ দিয়ে বাকি লাভ ভাগ',
    gen() {
      const [a, b] = shuffle(NM).slice(0, 2);
      let X, Y, r, P, I, rest;
      do { X = ri(2, 40) * 1000; Y = ri(2, 40) * 1000; r = pick([5, 6, 8, 10, 12]); I = ((X + Y) * r) / 100; P = I + ri(1, 200) * 200; rest = P - I; } while (X === Y || !Number.isInteger(I));
      const tot = (X * r) / 100 + rest / 2;
      return mk({
        en: `${a} and ${b} invested ₹${f(X)} and ₹${f(Y)} in a partnership. It was agreed that each would first get ${r}% interest per annum on the capital invested, and the remaining profit would be divided equally. If the profit for the year is ₹${f(P)}, how much does ${a} get in total?`,
        bn: `${a} ও ${b} অংশীদারিতে ₹${f(X)} ও ₹${f(Y)} বিনিয়োগ করল। চুক্তি: প্রত্যেকে আগে নিজের মূলধনে বার্ষিক ${r}% সুদ পাবে, বাকি লাভ সমান ভাগ হবে। বছরের লাভ ₹${f(P)} হলে ${a} মোট কত পাবে?`,
        ans: tot, pre: '₹', wrong: [(P * X) / (X + Y), P / 2, (X * r) / 100 + (rest * X) / (X + Y)],
        steps: [`${a}-র সুদ = ${f(X)} × ${r}/100 = ₹${f((X * r) / 100)}; ${b}-র = ₹${f((Y * r) / 100)}`, `মোট সুদ = ₹${f(I)}; বাকি লাভ = ${f(P)} − ${f(I)} = ₹${f(rest)}`, `${a}-র ভাগ = ${f(rest)}/2 = ₹${f(rest / 2)}`, `মোট = ${f((X * r) / 100)} + ${f(rest / 2)} = ₹${f(tot)}`],
        trick: 'শর্ত মেনে ধাপে ধাপে: আগে সুদ, তারপর বাকি — "সমান ভাগ" বললে মূলধনের অনুপাত লাগবে না।',
        explain: EX({
          g: `মূলধন ${a} ₹${f(X)}, ${b} ₹${f(Y)}। চুক্তি: আগে প্রত্যেকে নিজের মূলধনে বছরে ${r}% সুদ পাবে, বাকি লাভ সমান ভাগ। বছরের লাভ ₹${f(P)}।`,
          t: `${a} মোট কত পায়।`,
          r: `চুক্তির ক্রমেই হিসাব: (1) সুদ = Capital × rate/100 (এক বছরের simple interest), (2) মোট লাভ থেকে দুজনের সুদ বাদ, (3) বাকিটা সমান দুই ভাগ — এখানে মূলধনের অনুপাত লাগে না, কারণ চুক্তি "সমান"।`,
          s: [`${a}-র সুদ = ${f(X)} × ${r}/100 = ₹${f((X * r) / 100)}; ${b}-র সুদ = ${f(Y)} × ${r}/100 = ₹${f((Y * r) / 100)}।`, `মোট সুদ = ₹${f(I)}; বাকি লাভ = ${f(P)} − ${f(I)} = ₹${f(rest)}।`, `সমান ভাগ: ${a} পায় ${f(rest)} ÷ 2 = ₹${f(rest / 2)}।`, `${a}-র মোট = ${f((X * r) / 100)} + ${f(rest / 2)} = ₹${f(tot)}।`],
          a: `₹${f(tot)}`,
          c: `${b}-র মোট = ${f((Y * r) / 100)} + ${f(rest / 2)} = ₹${f((Y * r) / 100 + rest / 2)}; দুজনের যোগফল ₹${f(P)} ✓`,
          m: `বাকি লাভ মূলধনের অনুপাতে ভাগ করা (চুক্তি বলেছে সমান), বা সুদ বাদ না দিয়েই পুরো লাভ ভাগ করা।`,
        }),
      });
    },
  },
  {
    id: 'complex', lvl: 3, bn: 'যোগ দেওয়া + টাকা তোলা একসাথে',
    gen() {
      const [a, b, c] = shuffle(NM).slice(0, 3);
      let X, Y, Z, W, m1, m2, m3, u, S, eA;
      do {
        X = ri(4, 30) * 1000; Y = ri(2, 30) * 1000; Z = ri(2, 30) * 1000; W = ri(1, 10) * 1000; m1 = ri(2, 8); m2 = ri(m1 + 1, 11); m3 = ri(2, 10);
        eA = X * m3 + (X - W) * (12 - m3); u = red([eA, Y * (12 - m1), Z * (12 - m2)]); S = u[0] + u[1] + u[2];
      } while (W >= X || S > 120);
      const P = profitFor(S, 2, 60), i = ri(0, 2), sh = (P * u[i]) / S, nm = [a, b, c][i];
      return mk({
        en: `${a} started a business with ₹${f(X)}. ${b} joined after ${m1} months with ₹${f(Y)} and ${c} joined after ${m2} months with ₹${f(Z)}. ${a} withdrew ₹${f(W)} at the end of the ${m3}th month. If the annual profit is ₹${f(P)}, find ${nm}'s share.`.replace(/(\d)th month/, (x, d) => `${d}${({ 1: 'st', 2: 'nd', 3: 'rd' })[d] || 'th'} month`),
        bn: `${a} ₹${f(X)} দিয়ে ব্যবসা শুরু করল। ${m1} মাস পর ${b} ₹${f(Y)} এবং ${m2} মাস পর ${c} ₹${f(Z)} নিয়ে যোগ দিল। ${m3} মাস শেষে ${a} ₹${f(W)} তুলে নিল। বছরের লাভ ₹${f(P)} হলে ${nm}-র অংশ কত?`,
        ans: sh, pre: '₹', wrong: [(P * [X, Y, Z][i]) / (X + Y + Z), P / 3, P - sh],
        steps: [`${a}: ${f(X)} × ${m3} + ${f(X - W)} × ${12 - m3} = ${f(eA)}`, `${b}: ${f(Y)} × ${12 - m1} = ${f(Y * (12 - m1))}`, `${c}: ${f(Z)} × ${12 - m2} = ${f(Z * (12 - m2))}`, `অনুপাত = ${u.join(' : ')} (মোট ${S})`, `${nm}-র অংশ = ${f(P)} × ${u[i]}/${S} = ₹${f(sh)}`],
        trick: 'প্রত্যেকের "মূলধন-মাস" আলাদা যোগফল বের করো; যোগ দেওয়ার মাস 12 থেকে বিয়োগ করো।',
        explain: EX({
          g: `${a} ₹${f(X)} দিয়ে শুরু, ${m3} মাস শেষে ₹${f(W)} তুলল (বাকি ${12 - m3} মাস ₹${f(X - W)})। ${b} ${m1} মাস পরে ₹${f(Y)} নিয়ে এল (খাটল ${12 - m1} মাস)। ${c} ${m2} মাস পরে ₹${f(Z)} নিয়ে এল (খাটল ${12 - m2} মাস)। লাভ ₹${f(P)}।`,
          t: `${nm}-র লাভের অংশ।`,
          r: `${WHY} যে পরে এসেছে তার সময় = 12 − (যোগ দেওয়ার মাস); যার টাকা মাঝে বদলেছে তার দুই খণ্ড আলাদা গুণ করে যোগ।`,
          s: [`${a}: ${f(X)} × ${m3} + ${f(X - W)} × ${12 - m3} = ${f(X * m3)} + ${f((X - W) * (12 - m3))} = ${f(eA)}।`, `${b}: ${f(Y)} × ${12 - m1} = ${f(Y * (12 - m1))}।`, `${c}: ${f(Z)} × ${12 - m2} = ${f(Z * (12 - m2))}।`, `অনুপাত = ${u.join(' : ')}; মোট ${S} ভাগ, 1 ভাগ = ${f(P)} ÷ ${S} = ₹${f(P / S)}।`, `${nm}-র অংশ = ${u[i]} × ${f(P / S)} = ₹${f(sh)}।`],
          a: `₹${f(sh)}`,
          c: `তিনজনের অংশ ${u.map((v) => '₹' + f((P * v) / S)).join(' + ')} = ₹${f(P)} ✓`,
          m: `যোগ দেওয়ার মাস দিয়েই গুণ করা (যেমন ${f(Y)} × ${m1}), বা ${a}-র টাকা তোলা উপেক্ষা করে ${f(X)} × 12 ধরা।`,
        }),
      });
    },
  },
  {
    id: 'kmncap', lvl: 2, bn: 'kA = mB = nC ধরনের মূলধন',
    gen() {
      let k, m, n, t, u, r, sum;
      do {
        [k, m, n] = shuffle([2, 3, 4, 5, 6]).slice(0, 3); t = Math.random() < 0.5 ? [12, 12, 12] : [pick([12, 10, 8]), pick([12, 9, 6]), pick([12, 8, 4])];
        const lc = (x, y) => (x * y) / gcd(x, y), L = lc(lc(k, m), n); u = [L / k * t[0], L / m * t[1], L / n * t[2]]; r = red(u); sum = r[0] + r[1] + r[2];
      } while (sum > 120);
      const names = shuffle(NM).slice(0, 3), i = ri(0, 2), P = profitFor(sum, 5, 120), same = t[0] === 12 && t[1] === 12 && t[2] === 12;
      return mk({
        en: `${andJ(names)} start a business. ${k} times ${names[0]}'s capital = ${m} times ${names[1]}'s capital = ${n} times ${names[2]}'s capital.${same ? '' : ` Their money remains invested for ${t[0]}, ${t[1]} and ${t[2]} months respectively.`} Out of a total profit of ₹${f(P)}, find ${names[i]}'s share.`,
        bn: `${names.join(', ')} ব্যবসা শুরু করল। ${names[0]}-র মূলধনের ${k} গুণ = ${names[1]}-র মূলধনের ${m} গুণ = ${names[2]}-র মূলধনের ${n} গুণ।${same ? '' : ` তাদের টাকা যথাক্রমে ${t[0]}, ${t[1]} ও ${t[2]} মাস খাটল।`} মোট লাভ ₹${f(P)} হলে ${names[i]}-র অংশ কত?`,
        ans: (P * r[i]) / sum, pre: '₹', wrong: [(P * [k, m, n][i]) / (k + m + n), (P * r[2 - i]) / sum, P / 3],
        steps: [`মূলধনের অনুপাত = 1/${k} : 1/${m} : 1/${n} = ${u.map((v, j) => v / t[j]).join(' : ')}`, same ? 'সময় সমান, তাই লাভের অনুপাত = মূলধনের অনুপাত' : `× সময় (${t.join(', ')}) → ${u.join(' : ')}`, `সরল অনুপাত = ${r.join(' : ')} (মোট ${sum} ভাগ)`, `${names[i]} = ${f(P)} × ${r[i]}/${sum} = ₹${f((P * r[i]) / sum)}`],
        trick: `kA = mB = nC মানে মূলধন 1/k : 1/m : 1/n — ${k} : ${m} : ${n} নয়।`,
        explain: EX({
          g: `${k} × (${names[0]}-র মূলধন) = ${m} × (${names[1]}-র) = ${n} × (${names[2]}-র)।${same ? ' সবাই সারা বছর।' : ` সময় ${t[0]}, ${t[1]}, ${t[2]} মাস।`} মোট লাভ ₹${f(P)}।`,
          t: `${names[i]}-র লাভের অংশ।`,
          r: `তিনটে গুণফল সমান, ধরি = L। তাহলে মূলধন = L/${k}, L/${m}, L/${n} — অর্থাৎ মূলধনের অনুপাত 1/${k} : 1/${m} : 1/${n} (যার গুণক বড় তার মূলধন ছোট)। তারপর Profit ratio = Capital × Time।`,
          s: [`মূলধনের অনুপাত = 1/${k} : 1/${m} : 1/${n}; LCM দিয়ে গুণ করে = ${u.map((v, j) => v / t[j]).join(' : ')}।`, same ? 'সবার সময় সমান, তাই লাভের অনুপাত = মূলধনের অনুপাত।' : `সময় দিয়ে গুণ: ${u.map((v, j) => `${v / t[j]} × ${t[j]}`).join(' : ')} = ${u.join(' : ')}।`, `সরল অনুপাত = ${r.join(' : ')}; মোট ${sum} ভাগ, 1 ভাগ = ${f(P)} ÷ ${sum} = ₹${f(P / sum)}।`, `${names[i]}-র অংশ = ${r[i]} × ${f(P / sum)} = ₹${f((P * r[i]) / sum)}।`],
          a: `₹${f((P * r[i]) / sum)}`,
          c: `মূলধন ${u.map((v, j) => v / t[j]).join(', ')} নিলে ${k} × ${u[0] / t[0]} = ${(k * u[0]) / t[0]}, ${m} × ${u[1] / t[1]} = ${(m * u[1]) / t[1]}, ${n} × ${u[2] / t[2]} = ${(n * u[2]) / t[2]} — তিনটেই সমান ✓`,
          m: `মূলধনের অনুপাত ${k} : ${m} : ${n} ধরে ফেলা — সেটা উল্টো; বড় গুণক মানে ছোট মূলধন।`,
        }),
      });
    },
  },
  {
    id: 'pctmore', lvl: 2, bn: 'অংশ কত % বেশি / লাভের কত ভাগ',
    gen() {
      const t = ri(0, 2), [a, b] = shuffle(NM).slice(0, 2);
      const pc = (n, d) => { const g = gcd(n, d); n /= g; d /= g; if ((n * 100) % d === 0) return f((100 * n) / d) + '%'; const w = Math.floor((100 * n) / d), rr = (100 * n) % d, g2 = gcd(rr, d); return `${w} ${rr / g2}/${d / g2}%`; };
      const fr = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
      if (t === 0) {
        let X, Y, m, p, q, uA, uB;
        do { X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; m = ri(3, 9); p = ri(1, 10) * 1000; q = ri(1, 10) * 1000; uA = 12 * X + (12 - m) * p; uB = 12 * Y + (12 - m) * q; } while (uA <= uB || uB / gcd(100 * (uA - uB), uB) > 12);
        const ans = pc(uA - uB, uB);
        return mkS({
          en: `${a} and ${b} start a business with ₹${f(X)} and ₹${f(Y)} respectively. After ${m} months, ${a} adds ₹${f(p)} and ${b} adds ₹${f(q)}. By what percent is ${a}'s share of the annual profit more than ${b}'s?`,
          bn: `${a} ও ${b} যথাক্রমে ₹${f(X)} ও ₹${f(Y)} দিয়ে ব্যবসা শুরু করল। ${m} মাস পর ${a} ₹${f(p)} ও ${b} ₹${f(q)} যোগ করল। বছরের লাভে ${a}-র অংশ ${b}-র চেয়ে শতকরা কত বেশি?`,
          ans, wrong: [pc(uA - uB, uA), pc(Math.abs(X - Y) || 1000, Y), pc(uA - uB, uA + uB), pc(uA - uB + uB / 10, uB)],
          steps: [`${a}: ${f(X)} × ${m} + ${f(X + p)} × ${12 - m} = ${f(uA)}`, `${b}: ${f(Y)} × ${m} + ${f(Y + q)} × ${12 - m} = ${f(uB)}`, `পার্থক্য = ${f(uA - uB)}; তুলনা ${b}-র সাথে`, `= ${f(uA - uB)}/${f(uB)} × 100 = ${ans}`],
          trick: 'লাভের অনুপাত = মূলধন × সময়; "কত % বেশি" হলে যার সাথে তুলনা (than-এর পরেরটি) হরে।',
          explain: EX({
            g: `${a} ₹${f(X)}, ${b} ₹${f(Y)} দিয়ে শুরু। ${m} মাস পরে ${a} ₹${f(p)} আর ${b} ₹${f(q)} যোগ করল, তাই বাকি ${12 - m} মাস তাদের টাকা ₹${f(X + p)} ও ₹${f(Y + q)}।`,
            t: `${a}-র লাভের অংশ ${b}-র চেয়ে শতকরা কত বেশি।`,
            r: `Profit ratio = Capital × Time, তাই দুজনের লাভ তাদের (টাকা × মাস)-এর সমানুপাতিক। "A, B-র চেয়ে কত % বেশি" = (A − B)/B × 100 — যার সাথে তুলনা (than-এর পরেরটা, এখানে ${b}) সে হরে বসে।`,
            s: [`${a}: ${f(X)} × ${m} + ${f(X + p)} × ${12 - m} = ${f(X * m)} + ${f((X + p) * (12 - m))} = ${f(uA)}।`, `${b}: ${f(Y)} × ${m} + ${f(Y + q)} × ${12 - m} = ${f(Y * m)} + ${f((Y + q) * (12 - m))} = ${f(uB)}।`, `পার্থক্য = ${f(uA)} − ${f(uB)} = ${f(uA - uB)}।`, `% বেশি = ${f(uA - uB)} ÷ ${f(uB)} × 100 = ${ans}।`],
            a: ans,
            c: `${b}-র ${f(uB)}-এর ${ans} = ${f(uA - uB)}; যোগ করলে ${f(uA)} = ${a}-র ✓`,
            m: `হরে ${a}-র অংশ বসিয়ে ${pc(uA - uB, uA)} লেখা — "than ${b}" মানে তুলনা ${b}-র সাথে, তাই হরে ${b}।`,
          }),
        });
      }
      if (t === 1) {
        let X, Y, m, p, q, uA, uB;
        do { X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; m = ri(3, 9); p = pick([10, 20, 25, 50]); q = ri(1, 10) * 1000; uA = m * X + ((12 - m) * X * (100 + p)) / 100; uB = 12 * Y + (12 - m) * q; } while (!Number.isInteger(uA) || uA === uB || gA([uA, uB + uA]) * 60 < uA + uB);
        return mkS({
          en: `${a} and ${b} start a business with ₹${f(X)} and ₹${f(Y)}. After ${m} months, ${a} increases his capital by ${p}% and ${b} adds ₹${f(q)} more. What fraction of the annual profit does ${a} get?`,
          bn: `${a} ও ${b} ₹${f(X)} ও ₹${f(Y)} দিয়ে ব্যবসা শুরু করল। ${m} মাস পর ${a} মূলধন ${p}% বাড়াল এবং ${b} আরও ₹${f(q)} দিল। বছরের লাভের কত ভাগ ${a} পাবে?`,
          ans: fr(uA, uA + uB), wrong: [fr(uB, uA + uB), fr(uA, uB), fr(12 * X, 12 * X + 12 * Y), fr(uA + 1000, uA + uB)],
          steps: [`${a}-র নতুন মূলধন = ${f(X)} × ${100 + p}/100 = ₹${f((X * (100 + p)) / 100)}`, `${a}: ${f(X)} × ${m} + ${f((X * (100 + p)) / 100)} × ${12 - m} = ${f(uA)}`, `${b}: ${f(Y)} × ${m} + ${f(Y + q)} × ${12 - m} = ${f(uB)}`, `${a}-র ভাগ = ${f(uA)}/${f(uA + uB)} = ${fr(uA, uA + uB)}`],
          trick: 'ভগ্নাংশ চাইলে হর হবে মোট (দুজনের যোগফল), অন্যজনের অংশ নয়।',
          explain: EX({
            g: `${a} ₹${f(X)}, ${b} ₹${f(Y)} দিয়ে শুরু। ${m} মাস পরে ${a} মূলধন ${p}% বাড়াল, ${b} আরও ₹${f(q)} দিল।`,
            t: `বছরের লাভের কত ভাগ (fraction) ${a} পায়।`,
            r: `Profit ratio = Capital × Time। ${p}% বাড়ানো মানে নতুন মূলধন = পুরনো × (100 + ${p})/100। প্রত্যেকের বছর দুই খণ্ডে ভেঙে (টাকা × মাস) যোগ করব। ভগ্নাংশ = নিজের অংশ ÷ দুজনের মোট।`,
            s: [`${a}-র নতুন মূলধন = ${f(X)} × ${100 + p}/100 = ₹${f((X * (100 + p)) / 100)}।`, `${a}: ${f(X)} × ${m} + ${f((X * (100 + p)) / 100)} × ${12 - m} = ${f(uA)}।`, `${b}: ${f(Y)} × ${m} + ${f(Y + q)} × ${12 - m} = ${f(uB)}।`, `মোট = ${f(uA)} + ${f(uB)} = ${f(uA + uB)}।`, `${a}-র ভাগ = ${f(uA)}/${f(uA + uB)} = ${fr(uA, uA + uB)} (সাধারণ উৎপাদক দিয়ে কেটে)।`],
            a: fr(uA, uA + uB),
            c: `${b}-র ভাগ ${fr(uB, uA + uB)}; দুটো যোগ করলে 1 (পুরো লাভ) ✓`,
            m: `হরে মোটের বদলে ${b}-র অংশ বসিয়ে ${fr(uA, uB)} লেখা — সেটা অনুপাত, লাভের ভাগ নয়।`,
          }),
        });
      }
      let X, Y, m;
      do { X = ri(2, 20) * 1000; Y = ri(2, 20) * 1000; m = ri(14, 33); } while (gA([36 * X, m * Y]) * 40 < 36 * X + m * Y);
      return mkS({
        en: `${a} and ${b} start a business with ₹${f(X)} and ₹${f(Y)}. ${b} withdraws his entire capital after ${m} months, while ${a} continues for 3 years. What fraction of the total profit at the end of 3 years does ${b} get?`,
        bn: `${a} ও ${b} ₹${f(X)} ও ₹${f(Y)} দিয়ে ব্যবসা শুরু করল। ${m} মাস পর ${b} সব মূলধন তুলে নিল, আর ${a} 3 বছর চালাল। 3 বছর শেষে মোট লাভের কত ভাগ ${b} পাবে?`,
        ans: fr(m * Y, 36 * X + m * Y), wrong: [fr(36 * X, 36 * X + m * Y), fr(m * Y, 12 * X + m * Y), fr(m * Y, 36 * X), fr(Y, X + Y), fr(m * Y, 36 * X + 2 * m * Y), fr(12 * Y, 36 * X + 12 * Y)].filter((w) => { const [u, v] = w.split('/').map(Number); return u < v; }),
        steps: [`3 বছর = 36 মাস`, `${a}: ${f(X)} × 36 = ${f(36 * X)}`, `${b}: ${f(Y)} × ${m} = ${f(m * Y)}`, `${b}-র ভাগ = ${f(m * Y)}/${f(36 * X + m * Y)} = ${fr(m * Y, 36 * X + m * Y)}`],
        trick: 'বছরের হিসাব মাসে বদলাও: 3 বছর = 36 মাস — 12 ধরলে ভুল।',
        explain: EX({
          g: `${a} ₹${f(X)}, ${b} ₹${f(Y)}। ${b} ${m} মাস পরে সব টাকা তুলে নিল; ${a} পুরো 3 বছর রইল।`,
          t: `3 বছর শেষে মোট লাভের কত ভাগ ${b} পায়।`,
          r: `Profit ratio = Capital × Time, আর সময় একই এককে (মাসে) লাগবে: 3 বছর = 3 × 12 = 36 মাস। ${b}-র সময় ${m} মাস। ভগ্নাংশ = নিজের (টাকা × মাস) ÷ দুজনের মোট।`,
          s: [`${a}: ${f(X)} × 36 = ${f(36 * X)}।`, `${b}: ${f(Y)} × ${m} = ${f(m * Y)}।`, `মোট = ${f(36 * X)} + ${f(m * Y)} = ${f(36 * X + m * Y)}।`, `${b}-র ভাগ = ${f(m * Y)}/${f(36 * X + m * Y)} = ${fr(m * Y, 36 * X + m * Y)}।`],
          a: fr(m * Y, 36 * X + m * Y),
          c: `${a}-র ভাগ ${fr(36 * X, 36 * X + m * Y)}; দুটো যোগ করলে 1 ✓`,
          m: `${a}-র সময় 12 মাস ধরা (${fr(m * Y, 12 * X + m * Y)}) — ${a} 3 বছর = 36 মাস খেটেছে।`,
        }),
      });
    },
  },
  {
    id: 'monthly', lvl: 3, bn: 'প্রতি মাসে টাকা যোগ/তোলা (AP)',
    gen() {
      let X, Y, d, add, uA, uB, r, sum;
      do { X = ri(2, 30) * 1000; Y = ri(2, 30) * 1000; d = pick([100, 200, 250, 500, 1000]); add = Math.random() < 0.6; uA = 12 * X; uB = 12 * Y + (add ? 66 : -66) * d; r = red([uA, uB]); sum = r[0] + r[1]; } while (Y - 11 * d <= 0 || sum > 150 || uA === uB);
      const [a, b] = shuffle(NM).slice(0, 2), P = profitFor(sum, 5, 150), askB = Math.random() < 0.6;
      return mk({
        en: `${a} and ${b} start a business with ₹${f(X)} and ₹${f(Y)} respectively. ${a}'s capital stays the same, but ${b} ${add ? 'adds' : 'withdraws'} ₹${f(d)} at the end of every month. Out of the annual profit of ₹${f(P)}, find ${askB ? b : a}'s share.`,
        bn: `${a} ও ${b} যথাক্রমে ₹${f(X)} ও ₹${f(Y)} দিয়ে ব্যবসা শুরু করল। ${a}-র মূলধন একই থাকে, কিন্তু ${b} প্রতি মাসের শেষে ₹${f(d)} ${add ? 'যোগ করে' : 'তুলে নেয়'}। বছরের লাভ ₹${f(P)} হলে ${askB ? b : a}-র অংশ কত?`,
        ans: (P * r[askB ? 1 : 0]) / sum, pre: '₹', wrong: [(P * 12 * Y) / (12 * X + 12 * Y), (P * r[askB ? 0 : 1]) / sum, (P * (12 * Y + (add ? 72 : -72) * d)) / (12 * X + 12 * Y + (add ? 72 : -72) * d)],
        steps: [`${a}: ${f(X)} × 12 = ${f(uA)}`, `${b}-র মাসিক মূলধন: ${f(Y)}, ${f(Y + (add ? d : -d))}, …, ${f(Y + (add ? 11 * d : -11 * d))} (12টি পদের AP)`, `${b}: 12 × ${f(Y)} ${add ? '+' : '−'} ${f(d)} × (0 + 1 + … + 11) = ${f(12 * Y)} ${add ? '+' : '−'} ${f(66 * d)} = ${f(uB)}`, `অনুপাত = ${r[0]} : ${r[1]}`, `${askB ? b : a}-র অংশ = ${f(P)} × ${r[askB ? 1 : 0]}/${sum} = ₹${f((P * r[askB ? 1 : 0]) / sum)}`],
        trick: 'মাসের শেষে যোগ মানে প্রথম মাসে কিছু যোগ হয়নি: d × (0 + 1 + … + 11) = 66d — 78d (1 থেকে 12) নয়।',
        explain: EX({
          g: `${a} ₹${f(X)} সারা বছর একই। ${b} ₹${f(Y)} দিয়ে শুরু করে প্রতি মাসের শেষে ₹${f(d)} ${add ? 'যোগ করে' : 'তুলে নেয়'}। বছরের লাভ ₹${f(P)}।`,
          t: `${askB ? b : a}-র লাভের অংশ।`,
          r: `Profit ratio = Capital × Time। ${b}-র টাকা প্রতি মাসে বদলায়, তাই 12টা মাসের টাকা আলাদা করে যোগ করতে হবে। মাস 1-এ ₹${f(Y)} (প্রথম মাসের শেষে প্রথম বদল), মাস 2-এ ₹${f(Y + (add ? d : -d))}, … মাস 12-এ ₹${f(Y + (add ? 11 * d : -11 * d))}। এটা একটা AP; যোগফল = 12 × ${f(Y)} ${add ? '+' : '−'} ${f(d)} × (0 + 1 + … + 11), আর 0 + 1 + … + 11 = 11 × 12/2 = 66।`,
          s: [`${a}: ${f(X)} × 12 = ${f(uA)}।`, `${b}: 12 × ${f(Y)} ${add ? '+' : '−'} ${f(d)} × 66 = ${f(12 * Y)} ${add ? '+' : '−'} ${f(66 * d)} = ${f(uB)}।`, `অনুপাত = ${f(uA)} : ${f(uB)} = ${r[0]} : ${r[1]}; মোট ${sum} ভাগ।`, `1 ভাগ = ${f(P)} ÷ ${sum} = ₹${f(P / sum)}।`, `${askB ? b : a}-র অংশ = ${r[askB ? 1 : 0]} × ${f(P / sum)} = ₹${f((P * r[askB ? 1 : 0]) / sum)}।`],
          a: `₹${f((P * r[askB ? 1 : 0]) / sum)}`,
          c: `দুজনের অংশ ₹${f((P * r[0]) / sum)} + ₹${f((P * r[1]) / sum)} = ₹${f(P)} ✓`,
          m: `1 থেকে 12 পর্যন্ত যোগ করে 78 × ${f(d)} নেওয়া — মাসের শেষে বদল হয় বলে প্রথম মাসে পুরনো টাকাই খাটে, শেষ বদলটা (12তম মাসের শেষে) কোনো কাজে লাগে না।`,
        }),
      });
    },
  },
];

const lessons = [
  {
    t: 'অংশীদারি কারবার কী?', lvl: 1, drill: ['simple', 'profittotal', 'diffshare'],
    explain: [
      'অংশীদারি (partnership) মানে দুই বা বেশি লোক টাকা মিলিয়ে একটা ব্যবসা চালায়, আর বছর শেষে লাভ (বা ক্ষতি) নিজেদের মধ্যে ভাগ করে নেয়। যারা টাকা দেয় তাদের বলে partner, আর প্রত্যেকে যত টাকা দেয় সেটা তার capital (মূলধন)। মূল প্রশ্ন সবসময় একটাই: লাভটা কে কত পাবে?',
      'ন্যায্য নিয়ম: যে বেশি টাকা দিয়েছে, সে বেশি লাভ পাবে — ঠিক টাকার অনুপাতে। ধরো A ₹4000, B ₹6000 দিয়ে একসাথে শুরু করল, দুজনেই সারা বছর রইল। ব্যবসার প্রতি ₹10,000-এর মধ্যে ₹4000 A-র, তাই লাভেরও 4/10 অংশ A-র। অর্থাৎ সময় সমান হলে Profit ratio = C₁ : C₂ (মূলধনের অনুপাত)। এটাকে বলে simple partnership।',
      'অনুপাত পেয়ে গেলে বাকিটা ratio অধ্যায়ের "ভাগ পদ্ধতি": অনুপাত 4000 : 6000 = 2 : 3, মোট 2 + 3 = 5 ভাগ। লাভ ₹2500 হলে 1 ভাগ = 2500 ÷ 5 = ₹500, A পায় 2 × 500 = ₹1000, B পায় 3 × 500 = ₹1500। Formula: Share = Total profit × own units / total units।',
      'উল্টো প্রশ্নও একই পদ্ধতিতে: কারো অংশ দেওয়া থাকলে সেটা কত ভাগ দেখো → 1 ভাগ → মোট লাভ। দুজনের অংশের পার্থক্য দিলে পার্থক্যটা কত ভাগ (ভাগ-সংখ্যার পার্থক্য) দেখো → 1 ভাগ। ক্ষতি হলেও একই অনুপাতে ভাগ হয়।',
      'দুই রকম partner: sleeping partner শুধু টাকা দেয়; working partner ব্যবসাও চালায়, তাই লাভ ভাগের আগে বেতন বা commission পায় (Lesson 5)। সাধারণ ভুল: লাভ সমান ভাগ করা; অনুপাত ছোট না করে বড় সংখ্যা নিয়ে হিসাব করে ভুল করা — আগে হাজারগুলো কেটে নাও।',
    ],
    points: [
      'দুই বা ততোধিক ব্যক্তি টাকা মিলিয়ে ব্যবসা করলে তাকে partnership বলে; যারা টাকা দেয় তারা partner।',
      'Simple partnership: সবার টাকা সমান সময় খাটে → লাভ মূলধনের অনুপাতে।',
      'Compound partnership: সময় আলাদা → লাভ (মূলধন × সময়)-এর অনুপাতে।',
      'ক্ষতি হলেও একই অনুপাতে ভাগ হয়।',
      'Sleeping partner শুধু টাকা দেয়; working partner ব্যবসাও চালায় (বেতন/কমিশন পায়)।',
    ],
    formula: ['Profit ratio = C₁ : C₂ (same time)', 'Profit ratio = C₁·T₁ : C₂·T₂', 'Share = Total profit × own units / total units'],
    exs: [
      { q: 'A ₹4000, B ₹6000 দিয়ে একসাথে ব্যবসা শুরু করল; বছরের লাভ ₹2500। B-র অংশ?', steps: ['দুজনেই সারা বছর, তাই সময় সমান → Profit ratio = মূলধনের অনুপাত।', 'অনুপাত = 4000 : 6000; 2000 দিয়ে ভাগ করে = 2 : 3।', 'মোট ভাগ = 2 + 3 = 5; 1 ভাগ = 2500 ÷ 5 = ₹500।', 'B-র অংশ = 3 × 500 = ₹1500 (formula-তে: 2500 × 3/5 = 1500)।', 'উত্তর: ₹1500।', 'যাচাই: A পায় 2 × 500 = ₹1000; 1000 + 1500 = 2500 ✓।'] },
      { q: 'A, B, C ₹20000, ₹30000, ₹50000 দিয়ে শুরু করল। A ও C-র লাভের পার্থক্য ₹1800 হলে মোট লাভ?', steps: ['সময় সমান, তাই অনুপাত = 20000 : 30000 : 50000 = 2 : 3 : 5।', 'A ও C-র পার্থক্য = 5 − 2 = 3 ভাগ = ₹1800।', '1 ভাগ = 1800 ÷ 3 = ₹600।', 'মোট ভাগ = 2 + 3 + 5 = 10; মোট লাভ = 10 × 600 = ₹6000।', 'উত্তর: ₹6000।', 'যাচাই: A = 1200, C = 3000; 3000 − 1200 = 1800 ✓।'] },
    ],
  },
  {
    t: 'মূলধন × সময় (Compound partnership)', lvl: 1, drill: ['timeonly', 'ratioshare', 'invratio', 'joins', 'leaves', 'three'],
    explain: [
      'Lesson 1-এ সবাই সারা বছর ছিল। কিন্তু কেউ যদি দেরিতে আসে বা আগে চলে যায়? তখন শুধু টাকা দেখলে অন্যায় হবে — যার টাকা বেশি দিন খেটেছে সে বেশি পাওয়া উচিত। তাই নিয়ম: Profit ratio = (C₁ × T₁) : (C₂ × T₂), যেখানে C = মূলধন (টাকা), T = যত মাস টাকা ব্যবসায় ছিল।',
      'কেন গুণ? ₹1000 এক মাস খাটালে ধরো ব্যবসা 1 "টাকা-মাস" পরিমাণ কাজ পেল। ₹1000 দুই মাস = 2 গুণ কাজ; ₹2000 এক মাস = সেটাও 2 গুণ কাজ। তাই ₹1000 × 2 মাস আর ₹2000 × 1 মাস — দুটোই 2000 "টাকা-মাস", দুজনের লাভ সমান হওয়া উচিত। এই গুণফলকে বলি units (মূলধন-মাস)।',
      'সময় পড়ার নিয়ম: "m মাস পরে যোগ দিল" → সে বছরের বাকি (12 − m) মাস ছিল। "m মাস পরে ছেড়ে দিল/টাকা তুলে নিল" → সে ঠিক m মাস ছিল। "end of the year" মানে মোট 12 মাস; বছর একাধিক হলে মাসে বদলাও (2 বছর = 24 মাস)।',
      'বিশেষ ক্ষেত্র: মূলধন সমান হলে লাভ শুধু সময়ের অনুপাতে (মূলধন কেটে যায়); সময় সমান হলে শুধু মূলধনের অনুপাতে। মূলধনের অনুপাত আর সময়ের অনুপাত দেওয়া থাকলে পদ-বাই-পদ গুণ করলেই লাভের অনুপাত; উল্টোভাবে লাভ ও মূলধনের অনুপাত দিলে সময় = লাভ ÷ মূলধন (পদ-বাই-পদ ভাগ)।',
      'সাধারণ ভুল: "4 মাস পরে যোগ দিল" দেখে 4 দিয়ে গুণ করা (সঠিক 12 − 4 = 8); বড় সংখ্যার গুণফল না কেটে হিসাবে ভুল। সব units-কে সাধারণ উৎপাদক (1000, 12 ইত্যাদি) দিয়ে কেটে ছোট অনুপাত বানাও।',
    ],
    points: [
      'প্রত্যেকের "মূলধন-মাস" = মূলধন × যত মাস খেটেছে।',
      '"m মাস পর যোগ দিল" → খেটেছে (12 − m) মাস।',
      '"m মাস পর ছেড়ে দিল" → খেটেছে m মাস।',
      'মূলধনের অনুপাত ও সময়ের অনুপাত দেওয়া থাকলে পদ-বাই-পদ গুণ।',
    ],
    formula: ['Profit ratio = (C₁ × T₁) : (C₂ × T₂) : (C₃ × T₃)', 'Joined after m months ⇒ T = 12 − m', 'Time ratio = (P₁/C₁) : (P₂/C₂)'],
    exs: [
      { q: 'A ₹5000 দিয়ে শুরু; 4 মাস পর B ₹6000 নিয়ে এল। বছরের লাভ ₹3150। A-র অংশ?', steps: ['A সারা বছর: units = 5000 × 12 = 60000।', 'B 4 মাস পরে এসেছে, তাই খেটেছে 12 − 4 = 8 মাস: units = 6000 × 8 = 48000।', 'অনুপাত = 60000 : 48000; 12000 দিয়ে ভাগ করে = 5 : 4।', 'মোট ভাগ = 9; 1 ভাগ = 3150 ÷ 9 = ₹350।', 'A-র অংশ = 5 × 350 = ₹1750।', 'যাচাই: B = 4 × 350 = 1400; 1750 + 1400 = 3150 ✓।'] },
      { q: 'মূলধনের অনুপাত 3 : 4, সময়ের অনুপাত 2 : 5। লাভের অনুপাত?', steps: ['Profit = Capital × Time, তাই পদ-বাই-পদ গুণ।', 'প্রথমজন: 3 × 2 = 6; দ্বিতীয়জন: 4 × 5 = 20।', 'অনুপাত = 6 : 20; 2 দিয়ে ভাগ করে = 3 : 10।', 'উত্তর: 3 : 10।', 'যাচাই: মূলধন ₹3000 ও ₹4000, সময় 2 ও 5 মাস নিলে 6000 : 20000 = 3 : 10 ✓।'] },
    ],
  },
  {
    t: 'বছরের মাঝে মূলধন বদল', lvl: 2, drill: ['capchange', 'multichange', 'pctmore', 'monthly'],
    explain: [
      'Lesson 2-এর C × T নিয়মে ধরা ছিল একজনের টাকা সারা সময় একই। কিন্তু কেউ মাঝপথে আরও টাকা দিলে বা কিছু তুলে নিলে? তখন তার বছরটাকে টুকরো (খণ্ড) করে ভাবো: যতদিন যত টাকা ছিল, সেই খণ্ডের units = টাকা × মাস। সব খণ্ডের units যোগ করলে তার মোট units। Formula: Units = C₁·t₁ + C₂·t₂ + …',
      'উদাহরণ: A ₹8000 দিয়ে শুরু, 4 মাস পরে ₹2000 তুলে নিল। প্রথম 4 মাস ₹8000 → 8000 × 4 = 32000; বাকি 8 মাস ₹6000 → 6000 × 8 = 48000; মোট 80000। কেন যোগ? দুই খণ্ডেই A-র টাকা ব্যবসায় কাজ করেছে, তাই দুই খণ্ডের "টাকা-মাস" মিলে A-র মোট অবদান।',
      'সুবিধার কৌশল: প্রত্যেক partner-এর জন্য একটা timeline (সময়রেখা) আঁকো — 0 থেকে 12 মাস, যেখানে টাকা বদলায় সেখানে দাগ। "অর্ধেক তুলে নিল", "25% বাড়াল" থাকলে আগে নতুন টাকা বের করো (₹10000-এর 25% বেশি = 10000 × 125/100 = 12500)।',
      'প্রতি মাসে সমান টাকা যোগ/তোলা হলে মাসিক মূলধন একটা AP (সমান্তর প্রগতি)। মাসের শেষে ₹d যোগ হলে মাস 1-এ শুরুর টাকা C, মাস 2-এ C + d, … মাস 12-এ C + 11d। যোগফল = 12C + d(0 + 1 + … + 11) = 12C + 66d। মাসের শুরুতে যোগ হলে 1 + … + 12 = 78।',
      'শেষে "কত % বেশি" বা "লাভের কত ভাগ" চাইলে: % বেশি = পার্থক্য ÷ (যার সাথে তুলনা) × 100; ভাগ = নিজের units ÷ মোট units। সাধারণ ভুল: নতুন টাকা পুরো 12 মাসের জন্য ধরা; ভাগ চাইলে হরে অন্যজনের units বসানো।',
    ],
    points: [
      'প্রত্যেক partner-এর জন্য একটা সময়রেখা (timeline) আঁকো।',
      'যেখানে টাকা বাড়ে বা কমে সেখানে নতুন খণ্ড শুরু; প্রতিটা খণ্ডের মূলধন × মাস যোগ করো।',
      'সব গুণফলকে সাধারণ উৎপাদক দিয়ে কেটে ছোট অনুপাতে আনো।',
    ],
    formula: ['Units = C₁·t₁ + C₂·t₂ + … (for each partner)', 'Adding d at end of every month: Units = 12C + 66d', '% more = (U₁ − U₂) / U₂ × 100'],
    exs: [
      { q: 'A ₹8000 দিয়ে শুরু, 4 মাস পর ₹2000 তুলে নিল; B ₹6000 সারা বছর। লাভের অনুপাত?', steps: ['A-র timeline: প্রথম 4 মাস ₹8000, বাকি 12 − 4 = 8 মাস ₹8000 − 2000 = ₹6000।', 'A-র units = 8000 × 4 + 6000 × 8 = 32000 + 48000 = 80000।', 'B-র units = 6000 × 12 = 72000।', 'অনুপাত = 80000 : 72000; 8000 দিয়ে ভাগ করে = 10 : 9।', 'উত্তর: 10 : 9।', 'যাচাই: ভুল করে A-কে 8000 × 12 ধরলে 96000 : 72000 = 4 : 3 — সেটা টাকা তোলাকে উপেক্ষা করে।'] },
      { q: 'B ₹10000 দিয়ে শুরু করে প্রতি মাসের শেষে ₹1000 যোগ করে; A ₹15000 সারা বছর। লাভ ₹6100 হলে B-র অংশ?', steps: ['B-র মাসিক টাকা: 10000, 11000, …, 21000 (12টা মাস)।', 'B-র units = 12 × 10000 + 1000 × (0 + 1 + … + 11) = 120000 + 66000 = 186000।', 'A-র units = 15000 × 12 = 180000।', 'অনুপাত A : B = 180000 : 186000 = 30 : 31; মোট 61 ভাগ।', '1 ভাগ = 6100 ÷ 61 = ₹100; B-র অংশ = 31 × 100 = ₹3100।', 'যাচাই: A পায় 30 × 100 = 3000; 3000 + 3100 = 6100 ✓। (78 × 1000 নিলে B-র units 198000 হতো — সেটা ভুল, কারণ মাসের শেষে যোগ হয়।)'] },
    ],
  },
  {
    t: 'উল্টো প্রশ্ন: সময় বা মূলধন বের করা', lvl: 2, drill: ['timefind', 'backcap', 'equalprofit', 'invratio'],
    explain: [
      'এখানে লাভের অনুপাত (বা কারো লাভের অংশ) দেওয়া থাকে, আর একজনের সময় বা মূলধন অজানা। নিয়ম একই — Lesson 2-এর C₁T₁ : C₂T₂ = P₁ : P₂ — শুধু অজানাটাকে x ধরে সমীকরণ সমাধান করতে হয়। সমানুপাতে আড়গুণন (a/b = c/d → a × d = b × c) ব্যবহার করো।',
      'Formula আকারে: T₂ = (C₁ × T₁ × P₂)/(C₂ × P₁) আর C₂ = (C₁ × T₁ × P₂)/(T₂ × P₁)। এগুলো মুখস্থের দরকার নেই — সমানুপাত লিখে আড়গুণন করলেই এগুলো বেরোয়।',
      'লাভ সমান হলে সমীকরণ আরও সহজ: C₁T₁ = C₂T₂। যেমন A ₹4000 সারা বছর, B ₹6000; সমান লাভ হলে 4000 × 12 = 6000 × t → t = 8 মাস।',
      'সবচেয়ে বড় ফাঁদ প্রশ্নের শব্দে: "B-র টাকা কত মাস খেটেছে" চাইলে উত্তর t; "B কত মাস পরে যোগ দিয়েছিল" চাইলে উত্তর 12 − t। উপরের উদাহরণে t = 8, তাই B যোগ দিয়েছিল 12 − 8 = 4 মাস পরে। দুটো উত্তরই অপশনে থাকে।',
      'কারো লাভের অংশ টাকায় দিলে আগে মোট থেকে অন্যজনের অংশ বের করে লাভের অনুপাত বানাও, তারপর সমানুপাত। শর্টকাট: অপশন থেকে মান বসিয়ে C × T-র অনুপাত মিলিয়ে দেখো।',
    ],
    points: [
      'লাভের অনুপাত জানা থাকলে: C₁T₁ : C₂T₂ = P₁ : P₂ — অজানাটা আড়গুণনে।',
      'সমান লাভ চাইলে C₁T₁ = C₂T₂।',
      '"কত মাস পর যোগ দিল" = 12 − (খাটার সময়) — প্রশ্ন ভালো করে পড়ো।',
      'অংশের পার্থক্য দিলে: পার্থক্যের ভাগ → 1 ভাগের মান → বাকি সব।',
    ],
    formula: ['T₂ = (C₁ × T₁ × P₂) / (C₂ × P₁)', 'C₂ = (C₁ × T₁ × P₂) / (T₂ × P₁)', 'Equal profit: C₁ × T₁ = C₂ × T₂'],
    exs: [
      { q: 'A ₹3000 সারা বছর, B ₹4500 কয়েক মাস; লাভ 4 : 3। B কত মাস পর এসেছিল?', steps: ['ধরি B-র টাকা খেটেছে t মাস।', 'Profit ratio = C × T: 3000 × 12 : 4500 × t = 4 : 3।', 'আড়গুণন: 3000 × 12 × 3 = 4500 × t × 4 → 108000 = 18000t।', 't = 108000 ÷ 18000 = 6 মাস (B-র খাটার সময়)।', 'B যোগ দিয়েছিল 12 − 6 = 6 মাস পরে।', 'যাচাই: 36000 : 27000 = 4 : 3 ✓।'] },
      { q: 'A ₹5000 × 12 মাস; B কিছু টাকা × 9 মাস। মোট লাভ ₹7000-এর মধ্যে B পেল ₹3000। B-র মূলধন?', steps: ['A-র অংশ = 7000 − 3000 = ₹4000, তাই লাভের অনুপাত A : B = 4000 : 3000 = 4 : 3।', 'ধরি B-র মূলধন x: 5000 × 12 : x × 9 = 4 : 3।', 'আড়গুণন: 60000 × 3 = 9x × 4 → 180000 = 36x।', 'x = 180000 ÷ 36 = ₹5000।', 'উত্তর: ₹5000।', 'যাচাই: 60000 : 45000 = 4 : 3 ✓।'] },
    ],
  },
  {
    t: 'কর্মরত অংশীদার ও শর্তসাপেক্ষ ভাগ', lvl: 3, drill: ['working', 'interestcap'],
    explain: [
      'Working partner শুধু টাকা দেয় না, ব্যবসাও চালায় — তাই তার কাজের জন্য আলাদা পারিশ্রমিক (বেতন বা লাভের কিছু % commission) পায়। মূল কথা: এই পারিশ্রমিক লাভ ভাগের আগে দিতে হয়, কারণ এটা কাজের দাম, টাকা খাটানোর দাম নয়।',
      'তাই ধাপগুলো চুক্তির ক্রমে: (1) লাভ থেকে commission বা বছরের বেতন বাদ দাও; (2) বাকি লাভ (P − commission) মূলধন × সময়ের অনুপাতে ভাগ করো; (3) working partner-এর মোট = commission + তার ভাগ। Formula: Working partner total = Commission + (P − Commission) × own units / total units।',
      'বেতন মাসিক দিলে বছরের বেতন = মাসিক × 12। একটা মাসের বেতন বাদ দেওয়া খুব সাধারণ ভুল।',
      'মূলধনে সুদের শর্তও একইভাবে: "প্রত্যেকে মূলধনে r% সুদ পাবে, বাকি লাভ সমান ভাগ" — আগে সুদ = Capital × r/100 (এক বছরের), মোট সুদ লাভ থেকে বাদ, তারপর বাকিটা চুক্তি অনুযায়ী (সমান বা অনুপাতে)। "সমান" বললে মূলধনের অনুপাত লাগবে না।',
      'সাধারণ ভুল: commission বাদ না দিয়েই পুরো লাভ ভাগ করা; working partner-এর মোটে commission যোগ করতে ভুলে যাওয়া; ভুল ক্রমে হিসাব করা।',
    ],
    points: [
      'Working partner-এর বেতন/কমিশন আগে লাভ থেকে বাদ যায়, তারপর বাকিটা অনুপাতে।',
      'মাসিক বেতন হলে বছরের জন্য × 12।',
      'মূলধনে সুদের শর্ত থাকলে আগে সুদ দাও, তারপর বাকিটা চুক্তিমতো (সমান বা অনুপাতে)।',
      'শেষে working partner-এর মোট = বেতন/কমিশন + নিজের ভাগ।',
    ],
    formula: ['Commission = P × s / 100', 'Working partner total = Commission + (P − Commission) × own units / total units', 'Interest on capital = C × r / 100'],
    exs: [
      { q: 'A (working) ₹20000, B ₹30000; A লাভের 10% commission পায়, বাকি মূলধনের অনুপাতে। লাভ ₹50000। A মোট কত পায়?', steps: ['Commission = 50000 × 10/100 = ₹5000 — এটা আগে A-কে দেওয়া হয়।', 'বাকি লাভ = 50000 − 5000 = ₹45000।', 'মূলধনের অনুপাত = 20000 : 30000 = 2 : 3; মোট 5 ভাগ, 1 ভাগ = 45000 ÷ 5 = ₹9000।', 'A-র ভাগ = 2 × 9000 = ₹18000।', 'A-র মোট = 5000 + 18000 = ₹23000।', 'যাচাই: B পায় 3 × 9000 = 27000; 23000 + 27000 = 50000 ✓।'] },
    ],
  },
  {
    t: 'ভগ্নাংশে মূলধন ও সময় (Advanced PYQ)', lvl: 3, drill: ['fractions', 'complex', 'kmncap'],
    explain: [
      'কঠিন PYQ-তে টাকা ও সময় সংখ্যায় না দিয়ে ভগ্নাংশে দেয়: "A মূলধনের 1/4 অংশ সময়ের 1/5 অংশ খাটায়"। ভয় পাওয়ার কিছু নেই — Lesson 2-এর C × T নিয়মই খাটে। পুরো মূলধনকে 1 আর পুরো সময়কে 1 ধরো; তাহলে A-র units = 1/4 × 1/5 = 1/20।',
      'যার মূলধন "বাকি অংশ", তার ভাগ = 1 − (অন্যদের ভগ্নাংশের যোগফল)। যেমন A 1/4, B 1/5 হলে C = 1 − 1/4 − 1/5 = (20 − 5 − 4)/20 = 11/20। ভগ্নাংশের অনুপাতকে পূর্ণসংখ্যায় আনতে সব পদকে হরগুলোর LCM দিয়ে গুণ করো — তাতে অনুপাত বদলায় না।',
      'kA = mB = nC ধরনের মূলধন (যেমন "2 × A-র মূলধন = 3 × B-র = 4 × C-র"): সবগুলো সমান, ধরি L; তাহলে মূলধন L/2, L/3, L/4, অর্থাৎ অনুপাত 1/2 : 1/3 : 1/4 = 6 : 4 : 3 (LCM 12 দিয়ে গুণ)। তারপর সময় দিয়ে গুণ।',
      'যোগ দেওয়া আর টাকা তোলা একসাথে থাকলে প্রত্যেকের timeline আলাদা আঁকো (Lesson 3): যে পরে এল তার সময় 12 − m, যার টাকা বদলাল তার দুই খণ্ড যোগ।',
      'সাধারণ ভুল: kA = mB = nC থেকে k : m : n লেখা (উল্টো হবে); "বাকি মূলধন"-এর সময় 1 (পুরো সময়) ভুলে যাওয়া; ভগ্নাংশ যোগ-বিয়োগে LCM ভুল।',
    ],
    points: [
      'A মূলধনের 1/p অংশ সময়ের 1/q অংশ → A-র units = (1/p)(1/q)।',
      'বাকি মূলধন = 1 − (অন্যদের ভগ্নাংশের যোগফল)।',
      'সব units-কে হরগুলোর LCM দিয়ে গুণ করে পূর্ণসংখ্যার অনুপাত বানাও।',
      'যোগ দেওয়া + টাকা তোলা একসাথে এলে প্রত্যেকের timeline আলাদা করে হিসাব।',
    ],
    formula: ['A : B : C = (1/p · 1/q) : (1/r · 1/s) : (1 − 1/p − 1/r)', 'kA = mB = nC ⇒ A : B : C = 1/k : 1/m : 1/n'],
    exs: [
      { q: 'A মূলধনের 1/4 অংশ সময়ের 1/5, B 1/5 অংশ সময়ের 1/4, C বাকি মূলধন পুরো সময়। লাভ ₹1300। C?', steps: ['C-র মূলধন = 1 − 1/4 − 1/5 = (20 − 5 − 4)/20 = 11/20; C-র সময় = 1 (পুরো)।', 'Units: A = 1/4 × 1/5 = 1/20; B = 1/5 × 1/4 = 1/20; C = 11/20 × 1 = 11/20।', 'সব পদকে 20 দিয়ে গুণ: A : B : C = 1 : 1 : 11; মোট 13 ভাগ।', '1 ভাগ = 1300 ÷ 13 = ₹100।', 'C-র অংশ = 11 × 100 = ₹1100।', 'যাচাই: A 100 + B 100 + C 1100 = 1300 ✓।'] },
      { q: '2 × A-র মূলধন = 3 × B-র = 4 × C-র; সবাই সারা বছর। লাভ ₹3900। B-র অংশ?', steps: ['ধরি 2A = 3B = 4C = L; মূলধন L/2, L/3, L/4।', 'অনুপাত = 1/2 : 1/3 : 1/4; LCM 12 দিয়ে গুণ = 6 : 4 : 3।', 'সময় সমান, তাই লাভের অনুপাতও 6 : 4 : 3; মোট 13 ভাগ।', '1 ভাগ = 3900 ÷ 13 = ₹300; B = 4 × 300 = ₹1200।', 'যাচাই: মূলধন 6, 4, 3 নিলে 2 × 6 = 3 × 4 = 4 × 3 = 12 ✓।'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['joins', 'timefind', 'capchange', 'working', 'kmncap'],
    explain: [
      'কৌশল 1 — আগে কাটো, পরে গুণ করো: units-এর গুণফল বড় হয় (15000 × 12)। প্রথমেই সবার মূলধন থেকে সাধারণ উৎপাদক (1000) আর সবার মাস থেকে সাধারণ উৎপাদক কেটে নাও: 15000 × 12 : 20000 × 9 → 15 × 12 : 20 × 9 → 180 : 180 = 1 : 1। কাটা বৈধ, কারণ অনুপাতের সব পদকে একই সংখ্যা দিয়ে ভাগ করলে অনুপাত বদলায় না।',
      'কৌশল 2 — সময়ের শব্দ চিনে নাও: "after m months joins" → 12 − m; "leaves after m months" → m; "at the end of 2 years" → 24 মাস। এই একটা জায়গাতেই সবচেয়ে বেশি নম্বর হারায়।',
      'কৌশল 3 — উল্টো প্রশ্নে অপশন বসাও: "কত মাস পরে যোগ দিল?" প্রশ্নে অপশনের m নিয়ে C × (12 − m) হিসাব করে লাভের অনুপাত মেলাও। সমীকরণের চেয়ে দ্রুত, আর t বনাম 12 − t-এর ফাঁদও এড়ানো যায়।',
      'কৌশল 4 — মূলধন বদলে "বাড়তি অংশ" আলাদা ধরো: A ₹10000 দিয়ে শুরু করে 4 মাস পরে ₹5000 যোগ করলে units = 10000 × 12 + 5000 × 8 (পুরো বছরের শুরুর টাকা + বাড়তি টাকা বাকি মাস)। দুই খণ্ডে ভাঙার সমান উত্তর, কিন্তু গুণ কম।',
      'কৌশল 5 — working partner-এ আগে বাদ, পরে ভাগ, শেষে যোগ। কৌশল 6 — kA = mB = nC হলে সোজা mn : kn : km লেখো (1/k : 1/m : 1/n-কে kmn দিয়ে গুণ করলে এটাই আসে)।',
    ],
    points: [
      'গুণের আগে মূলধন ও মাস থেকে সাধারণ উৎপাদক কেটে নাও।',
      'joins after m → 12 − m; leaves after m → m; বছর → মাস।',
      'উল্টো প্রশ্নে অপশন বসিয়ে অনুপাত মেলাও।',
      'বাড়তি মূলধন = শুরুর টাকা × 12 + বাড়তি × বাকি মাস।',
      'kA = mB = nC ⇒ mn : kn : km।',
    ],
    formula: ['Units with top-up = C × 12 + extra × (12 − m)', 'kA = mB = nC ⇒ A : B : C = mn : kn : km'],
    exs: [
      { q: 'A ₹10000 দিয়ে শুরু, 4 মাস পরে আরও ₹5000; B ₹16000 সারা বছর। লাভ ₹7700। A-র অংশ? (বাড়তি-অংশ কৌশল)', steps: ['A-র units = শুরুর 10000 × 12 + বাড়তি 5000 × (12 − 4) = 120000 + 40000 = 160000।', 'B-র units = 16000 × 12 = 192000।', 'কেটে ছোট করি: 160000 : 192000 = 160 : 192 = 5 : 6; মোট 11 ভাগ।', '1 ভাগ = 7700 ÷ 11 = ₹700; A-র অংশ = 5 × 700 = ₹3500।', 'যাচাই (দুই খণ্ডে): 10000 × 4 + 15000 × 8 = 40000 + 120000 = 160000 — একই ✓।'] },
      { q: 'A ₹9000 সারা বছর; B ₹12000 নিয়ে পরে এল; লাভ 3 : 2। B কত মাস পরে এসেছিল? (অপশন: 3, 4, 6, 8)', steps: ['অপশন 6 বসাই: B খেটেছে 12 − 6 = 6 মাস।', 'A : B = 9000 × 12 : 12000 × 6 = 108000 : 72000।', 'কেটে: 108 : 72 = 3 : 2 ✓ — মিলে গেছে।', 'উত্তর: 6 মাস পরে।', 'ফাঁদ যাচাই: এখানে t = 12 − m = 6, তাই দুই উত্তর একই; অন্য প্রশ্নে আলাদা হবে — সবসময় প্রশ্নের শব্দ দেখো।'] },
    ],
  },
];

const notes = {
  concept: [
    'অংশীদারি = যারা টাকা খাটায় তারা লাভ ভাগ করে নেয়, যার "টাকা × সময়" বেশি সে বেশি পায়।',
    'Mental model: প্রত্যেকের "মূলধন-মাস" (capital × months) গোনো — লাভের অনুপাত = এই গুণফলের অনুপাত।',
    'সবাই একই সময় খাটালে শুধু মূলধনের অনুপাত; সবাই একই মূলধন দিলে শুধু সময়ের অনুপাত।',
    'বছরের মাঝে মূলধন বদলালে প্রতিটা সময়-খণ্ড আলাদা গুণ করে যোগ করো।',
    'ক্ষতিও একই অনুপাতে ভাগ হয়।',
    'Working partner আগে বেতন/কমিশন নেয়, তারপর বাকি লাভ অনুপাতে ভাগ হয়; sleeping partner শুধু টাকা দেয়।',
    'উল্টো প্রশ্নে (সময় বা মূলধন অজানা) লাভের অনুপাত = মূলধন × সময় সমীকরণ লিখে অজানাটা বের করো।',
    'প্রশ্নে বছর দেওয়া থাকলে সব মাসে বদলাও; "end of the year" মানে 12 মাস ধরা।',
  ],
  patterns: [
    { name: 'একই সময়ে বিনিয়োগ', identify: 'দেখলেই বুঝবে: সবাই একসাথে শুরু করে সারা বছর থাকে', method: ['লাভের অনুপাত = মূলধনের অনুপাত', 'মোট ভাগ দিয়ে লাভ ভাগ'], ex: { q: 'A, B, C ₹20000, ₹30000, ₹50000; লাভ ₹15000। C-র অংশ?', steps: ['2 : 3 : 5', 'মোট 10 ভাগ', 'C = 15000 × 5/10 = ₹7500'] }, types: ['simple'] },
    { name: 'সমান মূলধন, ভিন্ন সময়', identify: 'দেখলেই বুঝবে: "each invested ₹X, money used for t₁ and t₂ months"', method: ['লাভের অনুপাত = সময়ের অনুপাত'], ex: { q: 'দুজনে সমান টাকা; A 8 মাস, B 12 মাস; লাভ ₹2000। A?', steps: ['8 : 12 = 2 : 3', 'মোট 5 ভাগ', 'A = ₹800'] }, types: ['timeonly'] },
    { name: 'মূলধন ও সময়ের অনুপাত থেকে লাভের অনুপাত (ও উল্টো)', identify: 'দেখলেই বুঝবে: "capitals in ratio a : b, periods in ratio c : d" বা "capital ratio and profit ratio given, find time ratio"', method: ['লাভ = মূলধন × সময়', 'সময়ের অনুপাত = লাভের অনুপাত ÷ মূলধনের অনুপাত (পদ ধরে ধরে)'], ex: { q: 'মূলধন 5 : 6, লাভ 25 : 18। সময়ের অনুপাত?', steps: ['সময় = লাভ ÷ মূলধন', '25/5 : 18/6', '= 5 : 3'] }, types: ['ratioshare', 'invratio'] },
    { name: 'একজনের অংশ বা অংশের পার্থক্য থেকে মোট লাভ', identify: 'দেখলেই বুঝবে: "A gets ₹x as his share, find total profit" বা "difference between shares of A and C is ₹D"', method: ['অনুপাত বের করো', 'দেওয়া টাকা কত ভাগের সমান → 1 ভাগ', 'মোট = 1 ভাগ × মোট ভাগ'], ex: { q: 'অনুপাত 3 : 4 : 5; A ও C-র পার্থক্য ₹600। মোট লাভ?', steps: ['পার্থক্য = 2 ভাগ = 600', '1 ভাগ = 300', 'মোট = 12 × 300 = ₹3600'] }, types: ['profittotal', 'diffshare'] },
    { name: 'মাঝপথে যোগ দেওয়া', identify: 'দেখলেই বুঝবে: "B joins after m months"', method: ['B-র সময় = 12 − m', 'মূলধন × সময় দুজনের', 'অনুপাতে লাভ ভাগ'], trap: 'B-র সময় m ধরে ফেলা।', ex: { q: 'A ₹9000 দিয়ে শুরু; 4 মাস পর B ₹12000। লাভ ₹3400। B?', steps: ['A = 9000 × 12 = 108000, B = 12000 × 8 = 96000', '9 : 8 (মোট 17 ভাগ)', 'B = 3400 × 8/17 = ₹1600'] }, types: ['joins'] },
    { name: 'মাঝপথে ছেড়ে দেওয়া', identify: 'দেখলেই বুঝবে: "A withdraws his entire capital after m months"', method: ['যে ছেড়ে গেল তার সময় = m', 'বাকিদের পুরো সময়'], ex: { q: 'A ₹6000, B ₹8000; A 6 মাস পর সব তুলে নিল। লাভ ₹5500। A?', steps: ['A = 36000, B = 96000', '3 : 8', 'A = 5500 × 3/11 = ₹1500'] }, types: ['leaves'] },
    { name: 'বছরের মাঝে মূলধন বাড়ানো/তোলা', identify: 'দেখলেই বুঝবে: "after m months A added ₹x / withdrew ₹y / withdrew half"', method: ['প্রথম m মাস: পুরনো মূলধন × m', 'বাকি (12 − m) মাস: নতুন মূলধন × (12 − m)', 'দুটো যোগ'], trap: 'নতুন মূলধন 12 মাস ধরে গুণ করা।', ex: { q: 'A ₹10000; 6 মাস পর অর্ধেক তুলে নিল। B ₹6000 সারা বছর। অনুপাত?', steps: ['A = 10000 × 6 + 5000 × 6 = 90000', 'B = 72000', '5 : 4'] }, types: ['capchange', 'multichange'] },
    { name: 'তিন অংশীদার, ভিন্ন মূলধন ও সময়', identify: 'দেখলেই বুঝবে: তিনজনের আলাদা টাকা আর আলাদা মাস', method: ['প্রত্যেকের মূলধন × মাস', 'সাধারণ গুণনীয়ক দিয়ে কেটে সরল', 'লাভ ভাগ'], ex: { q: 'A ₹4000 × 12 মাস, B ₹6000 × 8 মাস, C ₹8000 × 6 মাস; লাভ ₹4500। C?', steps: ['48000 : 48000 : 48000', '= 1 : 1 : 1', 'C = 4500/3 = ₹1500'] }, types: ['three'] },
    { name: 'kA = mB = nC ধরনের মূলধন', identify: 'দেখলেই বুঝবে: "2 times A\'s capital = 3 times B\'s = 4 times C\'s"', method: ['মূলধনের অনুপাত = 1/k : 1/m : 1/n', 'LCM দিয়ে পূর্ণসংখ্যা', 'সময় দেওয়া থাকলে গুণ করো'], trap: 'k : m : n লিখে ফেলা।', ex: { q: '2A = 3B = 6C, সবাই সারা বছর; লাভ ₹6000। A?', steps: ['1/2 : 1/3 : 1/6 = 3 : 2 : 1', 'মোট 6 ভাগ', 'A = ₹3000'] }, types: ['kmncap'] },
    { name: 'লাভের অনুপাত থেকে সময় / কখন যোগ দিল', identify: 'দেখলেই বুঝবে: "profits divided in ratio p : q, after how many months did B join"', method: ['A-র মূলধন × 12 : B-র মূলধন × t = p : q', 't বের করো', 'যোগ দেওয়ার মাস = 12 − t'], trap: 't-ই উত্তর দিয়ে দেওয়া — প্রশ্ন "কত মাস পর যোগ দিল" কি না দেখো।', ex: { q: 'A ₹3500 সারা বছর, B ₹9000 কয়েক মাস; লাভ 2 : 3। B কত মাস পর এল?', steps: ['3500 × 12 : 9000t = 2 : 3', '126000 = 18000t → t = 7', 'যোগ দিল 12 − 7 = 5 মাস পর'] }, types: ['timefind'] },
    { name: 'সমান লাভ পেতে কখন যোগ দেবে', identify: 'দেখলেই বুঝবে: "profits are divided equally, when did B join"', method: ['X × 12 = Y × t', 't = 12X/Y', 'যোগ দেওয়ার মাস = 12 − t'], ex: { q: 'A ₹4000, B ₹6000; লাভ সমান। B কত মাস পর এল?', steps: ['4000 × 12 = 6000t', 't = 8', '12 − 8 = 4 মাস পর'] }, types: ['equalprofit'] },
    { name: 'লাভের অংশ থেকে মূলধন', identify: 'দেখলেই বুঝবে: "B received ₹x out of ₹P, how much did B invest"', method: ['A-র অংশ = P − x', 'A-র মূলধন × সময় : B-র মূলধন × সময় = (P − x) : x', 'B-র মূলধন বের করো'], ex: { q: 'A ₹5000 × 12 মাস; B কিছু টাকা × 9 মাস; লাভ ₹7000-এর B পেল ₹3000। B-র মূলধন?', steps: ['A = 4000, B = 3000 → 4 : 3', '60000 : 9x = 4 : 3', 'x = 180000/36 = ₹5000'] }, types: ['backcap'] },
    { name: 'অংশ কত % বেশি / লাভের কত ভাগ', identify: 'দেখলেই বুঝবে: "by what percent is A\'s share more than B\'s", "what fraction of profit"', method: ['দুজনের মূলধন × সময় বের করো', '% বেশি = পার্থক্য ÷ যার সাথে তুলনা × 100', 'ভগ্নাংশ = নিজের ÷ মোট'], trap: 'ভগ্নাংশে হর হিসেবে অন্যজনের অংশ নেওয়া।', ex: { q: 'A-র মূলধন-মাস 150000, B-র 120000। A কত % বেশি পায়?', steps: ['পার্থক্য = 30000', 'তুলনা B-র সাথে', '30000/120000 × 100 = 25%'] }, types: ['pctmore'] },
    { name: 'বহু-বছরের অংশীদারি', identify: 'দেখলেই বুঝবে: "at the end of 3 years", "withdraws after 30 months"', method: ['সব সময় মাসে বদলাও (3 বছর = 36 মাস)', 'মূলধন × মাস'], ex: { q: 'A ₹5000 তিন বছর, B ₹6000 কিন্তু 30 মাস পর বেরিয়ে গেল। B-র ভাগ?', steps: ['A = 180000, B = 180000', 'অনুপাত 1 : 1', 'B = 1/2'] }, types: ['pctmore'] },
    { name: 'প্রতি মাসে টাকা যোগ/তোলা (AP)', identify: 'দেখলেই বুঝবে: "adds ₹d at the end of every month", "withdraws ₹d every month"', method: ['মাসিক মূলধন একটা AP', 'মোট = 12 × শুরু ± d × (0 + 1 + … + 11) = 12 × শুরু ± 66d', 'মাসের শুরুতে যোগ হলে 1 + … + 12 = 78'], trap: 'মাসের শেষে যোগে 78d নেওয়া।', ex: { q: 'B ₹10000 দিয়ে শুরু, প্রতি মাসের শেষে ₹1000 যোগ। B-র মূলধন-মাস?', steps: ['12 × 10000 = 120000', '1000 × 66 = 66000', 'মোট = 186000'] }, types: ['monthly'] },
    { name: 'কর্মরত অংশীদার (কমিশন % বা মাসিক বেতন)', identify: 'দেখলেই বুঝবে: "working partner gets x% of profit for managing" বা "draws ₹M per month"', method: ['আগে কমিশন/বেতন বাদ দাও', 'বাকি লাভ অনুপাতে ভাগ', 'working partner-এর মোট = কমিশন + অংশ'], trap: 'কমিশন বাদ না দিয়েই পুরো লাভ ভাগ করা।', ex: { q: 'A (working) ₹30000, B (sleeping) ₹50000; A পায় লাভের 20%; লাভ ₹10000। B?', steps: ['কমিশন = 2000, বাকি 8000', '3 : 5', 'B = 8000 × 5/8 = ₹5000'] }, types: ['working'] },
    { name: 'মূলধনে সুদ দিয়ে বাকি লাভ ভাগ', identify: 'দেখলেই বুঝবে: "each first gets r% interest on capital, rest divided equally"', method: ['প্রত্যেকের সুদ = মূলধন × r/100', 'বাকি = লাভ − মোট সুদ', 'বাকি সমান/প্রদত্ত অনুপাতে ভাগ + নিজের সুদ'], ex: { q: 'A ₹20000, B ₹30000; 10% সুদ, বাকি সমান ভাগ; লাভ ₹15000। A?', steps: ['সুদ: A 2000, B 3000', 'বাকি = 10000 → প্রত্যেকে 5000', 'A = 2000 + 5000 = ₹7000'] }, types: ['interestcap'] },
    { name: 'মূলধন ও সময়ের ভগ্নাংশ', identify: 'দেখলেই বুঝবে: "A contributes 1/4 of capital for 1/5 of the time"', method: ['প্রত্যেকের ভগ্নাংশ মূলধন × ভগ্নাংশ সময়', 'বাকি মূলধন = 1 − অন্যদের ভগ্নাংশ', 'LCM দিয়ে পূর্ণসংখ্যার অনুপাত'], ex: { q: 'A 1/3 মূলধন 1/4 সময়, B 1/4 মূলধন 1/3 সময়, C বাকিটা পুরো সময়। অনুপাত?', steps: ['A = 1/12, B = 1/12', 'C = 1 − 1/3 − 1/4 = 5/12 × 1', '1 : 1 : 5'] }, types: ['fractions'] },
    { name: 'যোগ দেওয়া + টাকা তোলা একসাথে (জটিল)', identify: 'দেখলেই বুঝবে: একাধিক জন বিভিন্ন মাসে আসে, কেউ টাকা তোলে', method: ['প্রত্যেকের সময়রেখা আলাদা লেখো', 'প্রতিটা খণ্ড: মূলধন × মাস', 'যোগ করে অনুপাত'], ex: { q: 'A ₹6000 শুরু, 5ম মাসের শেষে ₹2000 তুলল; B 4 মাস পর ₹4000 নিয়ে এল। অনুপাত?', steps: ['A = 6000 × 5 + 4000 × 7 = 58000', 'B = 4000 × 8 = 32000', '29 : 16'] }, types: ['complex'] },
    { name: 'ক্ষতি ভাগ / লাভের সাথে অন্য শর্ত', identify: 'দেখলেই বুঝবে: "loss of ₹…", অথবা লাভের কিছু অংশ দান/সংরক্ষণের পর ভাগ', method: ['ক্ষতিও মূলধন × সময় অনুপাতে', 'শর্তের টাকা আগে বাদ দিয়ে বাকিটা ভাগ'], ex: { q: 'A : B = 3 : 2 (মূলধন × সময়); ক্ষতি ₹2500। A-র ক্ষতি?', steps: ['মোট 5 ভাগ', '1 ভাগ = 500', 'A = ₹1500'] }, types: ['simple'] },
  ],
  mistakes: [
    'যোগ দেওয়া অংশীদারের সময় ভুল নেওয়া: "after 4 months" মানে 8 মাস খাটল।',
    'বছরের মাঝে মূলধন বদলালে নতুন মূলধন পুরো 12 মাস ধরা।',
    'kA = mB = nC থেকে k : m : n লেখা — আসলে 1/k : 1/m : 1/n।',
    'Working partner-এর কমিশন বাদ না দিয়ে ভাগ করা, অথবা কমিশন যোগ করতে ভুলে যাওয়া।',
    'সময় বের করে সেটাকেই "কত মাস পর যোগ দিল" উত্তর বলা (12 − t হবে)।',
    'বহু বছরের প্রশ্নে 12 মাস ধরা।',
    'মাসিক যোগে AP-র যোগফল ভুল (66 বনাম 78)।',
  ],
  revise: [
    'Profit ratio = C₁ × T₁ : C₂ × T₂ : C₃ × T₃',
    'Same time → ratio of capitals; same capital → ratio of times',
    'Joins after m months → time = 12 − m',
    'Capital change: C × m + C′ × (12 − m)',
    'kA = mB = nC → 1/k : 1/m : 1/n',
    'Time ratio = (profit ratio) ÷ (capital ratio)',
    'Equal profit: X × 12 = Y × t',
    'Working partner: commission first, rest in ratio',
    'Monthly addition d (end of month): 12C + 66d',
    'Share = Profit × (own units) / (total units)',
    '3 years = 36 months',
  ],
};

const calcs = [
  {
    id: 'share2', name: 'দুজনের লাভ ভাগ (মূলধন × সময়)', fields: [{ k: 'c1', l: 'A-র মূলধন', d: 5000 }, { k: 't1', l: 'A-র সময় (মাস)', d: 12 }, { k: 'c2', l: 'B-র মূলধন', d: 6000 }, { k: 't2', l: 'B-র সময় (মাস)', d: 8 }, { k: 'p', l: 'মোট লাভ', d: 3150 }],
    run: ({ c1, t1, c2, t2, p }) => {
      const a = c1 * t1, b = c2 * t2;
      if (!(a + b > 0)) return null;
      return { ans: `A ₹${f((p * a) / (a + b))}, B ₹${f((p * b) / (a + b))}`, steps: [`A: ${f(c1)} × ${f(t1)} = ${f(a)}`, `B: ${f(c2)} × ${f(t2)} = ${f(b)}`, `A = ${f(p)} × ${f(a)}/${f(a + b)} = ₹${f((p * a) / (a + b))}`, `B = ₹${f((p * b) / (a + b))}`] };
    },
  },
  {
    id: 'share3', name: 'তিনজনের লাভের অনুপাত', fields: [{ k: 'c1', l: 'A-র মূলধন', d: 4000 }, { k: 't1', l: 'A-র মাস', d: 12 }, { k: 'c2', l: 'B-র মূলধন', d: 6000 }, { k: 't2', l: 'B-র মাস', d: 8 }, { k: 'c3', l: 'C-র মূলধন', d: 8000 }, { k: 't3', l: 'C-র মাস', d: 6 }],
    run: ({ c1, t1, c2, t2, c3, t3 }) => {
      const v = [c1 * t1, c2 * t2, c3 * t3];
      if (!v.every((x) => x > 0)) return null;
      const ints = v.every(Number.isInteger);
      return { ans: ints ? Rs(v) : v.map(f).join(' : '), steps: [`A: ${f(c1)} × ${f(t1)} = ${f(v[0])}`, `B: ${f(c2)} × ${f(t2)} = ${f(v[1])}`, `C: ${f(c3)} × ${f(t3)} = ${f(v[2])}`, `অনুপাত = ${ints ? Rs(v) : v.map(f).join(' : ')}`] };
    },
  },
  {
    id: 'months', name: 'লাভের অনুপাত থেকে B-র সময়', fields: [{ k: 'c1', l: 'A-র মূলধন (12 মাস)', d: 3000 }, { k: 'c2', l: 'B-র মূলধন', d: 4500 }, { k: 'p1', l: 'লাভের অনুপাত: A', d: 4 }, { k: 'p2', l: 'লাভের অনুপাত: B', d: 3 }],
    run: ({ c1, c2, p1, p2 }) => {
      if (!(c2 > 0 && p1 > 0)) return null;
      const t = (c1 * 12 * p2) / (c2 * p1);
      return { ans: `${f(t)} মাস খেটেছে (যোগ দিয়েছে ${f(12 - t)} মাস পর)`, steps: [`${f(c1)} × 12 : ${f(c2)} × t = ${f(p1)} : ${f(p2)}`, `t = ${f(c1 * 12)} × ${f(p2)}/(${f(c2)} × ${f(p1)})`, `t = ${f(t)} মাস`] };
    },
  },
  {
    id: 'working', name: 'কর্মরত অংশীদারের মোট আয়', fields: [{ k: 'p', l: 'মোট লাভ', d: 50000 }, { k: 's', l: 'কমিশন % (লাভের)', d: 10 }, { k: 'a', l: 'কর্মরত অংশীদারের অনুপাত-পদ', d: 2 }, { k: 'b', l: 'অন্যজনের অনুপাত-পদ', d: 3 }],
    run: ({ p, s, a, b }) => {
      if (!(a + b > 0)) return null;
      const c = (p * s) / 100, r = p - c, sh = (r * a) / (a + b);
      return { ans: `₹${f(c + sh)}`, steps: [`কমিশন = ${f(p)} × ${f(s)}/100 = ₹${f(c)}`, `বাকি = ₹${f(r)}`, `ভাগ = ${f(r)} × ${f(a)}/${f(a + b)} = ₹${f(sh)}`, `মোট = ₹${f(c + sh)}`] };
    },
  },
];

export default { id: 'partnership', icon: '🤝', en: 'Partnership', bn: 'অংশীদারি কারবার', color: '#0d9488', types, lessons, calcs, notes };
