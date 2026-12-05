// Order & ranking: positions are computed from a generated row / class; comparison puzzles are
// solved by brute force over all permutations and only uniquely-answerable questions are asked.
import { ri, pick, shuffle, sample, label, shape, seg, svgWrap } from '../kit.js';
import { mk, mkS } from '../../util.js';

const ord = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
const bo = (n) => `${n}${{ 1: 'ম', 2: 'য়', 3: 'য়', 4: 'র্থ', 6: 'ষ্ঠ' }[n] || 'তম'}`;
const gN = (c, N) => ({ 'a row of students': `a row of ${N} students`, 'a row of children': `a row of ${N} children`, 'a queue': `a queue of ${N} persons`, 'a class': `a class of ${N} students` })[c[0]];
const MN = ['Ravi', 'Amit', 'Sourav', 'Rahul', 'Arjun', 'Vikram', 'Sanjay', 'Kunal', 'Rohit', 'Tapan', 'Arnab', 'Manoj', 'Nikhil', 'Suresh'];
const FN = ['Rita', 'Sima', 'Priya', 'Ananya', 'Mousumi', 'Kavita', 'Neha', 'Puja', 'Rina', 'Sunita', 'Tania', 'Payel'];
const NAMES = [...MN, ...FN];
// context: [en group, bn group, end1 en, end2 en, end1 bn, end2 bn]
const CTX = [
  ['a row of students', 'এক সারি ছাত্রছাত্রীর', 'left', 'right', 'বাঁ দিক', 'ডান দিক'],
  ['a row of children', 'এক সারি শিশুর', 'left', 'right', 'বাঁ দিক', 'ডান দিক'],
  ['a queue', 'একটি লাইনের (queue)', 'front', 'end', 'সামনে', 'পিছন'],
  ['a class', 'একটি ক্লাসের', 'top', 'bottom', 'ওপর (top)', 'নিচ (bottom)'],
];
const from = (c, e) => (e ? `from the ${c[3]}` : `from the ${c[2]}`);
const fromB = (c, e) => (e ? `${c[5]} থেকে` : `${c[4]} থেকে`);
const two = () => sample(NAMES, 2);

// ---------- row figure (lessons / notes) ----------
function rowFig(n, marks, aria, o = {}) {
  const w = 400, gap = Math.min(34, 360 / n), x0 = (w - gap * (n - 1)) / 2, y = 70;
  let body = '';
  for (let i = 1; i <= n; i++) {
    const m = marks[i], x = x0 + (i - 1) * gap;
    body += shape(m ? 'circle' : 'circle', x, y, { r: Math.min(11, gap * 0.38), w: 2, accent: !!m, fill: m ? 'light' : false });
    if (m) body += label(x, y + 1, m, { size: 12, accent: true });
    body += label(x, y + 24, String(i), { size: 10, bold: false });
  }
  body += label(30, 24, o.left || '← বাঁ (left)', { size: 12, anchor: 'start', bold: false }) + label(370, 24, o.right || 'ডান (right) →', { size: 12, anchor: 'end', bold: false });
  if (o.note) body += label(200, 124, o.note, { size: 13, accent: true });
  return svgWrap(body, aria, w, 140);
}
const FIG_TOTAL = rowFig(10, { 4: 'A' }, 'দশ জনের সারি: A বাঁ দিক থেকে 4র্থ, ডান দিক থেকে 7ম', { note: 'বাঁ থেকে 4 + ডান থেকে 7 − 1 = 10 (A দুবার গোনা)' });
const FIG_BETWEEN = rowFig(12, { 3: 'A', 9: 'B' }, 'A বাঁ থেকে 3য়, B বাঁ থেকে 9ম', { note: 'মাঝে = 9 − 3 − 1 = 5 জন' });
const FIG_OVER = rowFig(10, { 4: 'B', 7: 'A' }, 'A বাঁ থেকে 7ম, B ডান থেকে 7ম, মোট 10', { note: 'A বাঁ 7, B ডান 7 → B বাঁ থেকে 4; মাঝে 2 জন' });

// ---------- types ----------
const types = [
  {
    id: 'pos', lvl: 1, bn: 'এক প্রান্ত থেকে অবস্থান জানলে অন্য প্রান্ত থেকে',
    gen() {
      const c = pick(CTX), N = ri(15, 70), L = ri(2, N - 1), R = N - L + 1, [X] = two(), e = Math.random() < 0.5;
      const k = e ? L : R, ask = e ? R : L;
      return mk({
        en: `In ${gN(c, N)}, ${X} is ${ord(k)} ${from(c, !e)}. What is ${X}'s position ${from(c, e)}?`,
        bn: `${N} জনের ${c[1]} মধ্যে ${X} ${fromB(c, !e)} ${bo(k)}। ${fromB(c, e)} ${X} কততম?`,
        ans: ask, wrong: [N - k, N - k + 2, k, ask + 1],
        steps: [`সূত্র: এক দিক থেকে অবস্থান + অন্য দিক থেকে অবস্থান = মোট + 1`, `কেন + 1: ${X} নিজে দুই দিকের গোনাতেই একবার করে আছে`, `${fromB(c, e)} অবস্থান = ${N} − ${k} + 1`, `= ${ask}`],
        trick: `N − k + 1 — "+1" ভুললেই option-এর ${N - k} ফাঁদে পড়বে।`,
      });
    },
  },
  {
    id: 'total', lvl: 1, bn: 'দুই প্রান্ত থেকে অবস্থান জানলে মোট সংখ্যা',
    gen() {
      const c = pick(CTX), [X] = two(), L = ri(3, 40), R = ri(3, 40), N = L + R - 1;
      return mk({
        en: `${X} is ${ord(L)} ${from(c, false)} and ${ord(R)} ${from(c, true)} in ${c[0]}. How many ${c[3] === 'bottom' ? 'students are there in the class' : 'persons are there in all'}?`,
        bn: `${c[1]} মধ্যে ${X} ${fromB(c, false)} ${bo(L)} এবং ${fromB(c, true)} ${bo(R)}। মোট কতজন আছে?`,
        ans: N, wrong: [L + R, L + R + 1, N - 1, Math.abs(L - R) + 1],
        steps: [`${X}-এর আগে ${fromB(c, false)} ${L - 1} জন, পরে ${fromB(c, true)} ${R - 1} জন`, `মোট = ${L - 1} + ${R - 1} + 1 (${X} নিজে)`, `= L + R − 1 = ${L} + ${R} − 1 = ${N}`],
        trick: 'Total = L + R − 1 (একজনকে দুবার গোনা হয়েছে)।',
      });
    },
  },
  {
    id: 'between', lvl: 1, bn: 'দুজনের মাঝে কতজন (একই দিক / দুই দিক)',
    gen() {
      const c = pick(CTX), [X, Y] = two(), N = ri(20, 70);
      if (Math.random() < 0.5) {
        const a = ri(2, N - 4), b = ri(a + 2, N - 1), sw = Math.random() < 0.5;
        const [p, q] = sw ? [b, a] : [a, b];
        return mk({
          en: `In ${c[0]}, ${X} is ${ord(p)} and ${Y} is ${ord(q)} ${from(c, false)}. How many persons are there between ${X} and ${Y}?`,
          bn: `${c[1]} মধ্যে ${fromB(c, false)} ${X} ${bo(p)} এবং ${Y} ${bo(q)}। ${X} ও ${Y}-এর মাঝে কতজন?`,
          ans: b - a - 1, wrong: [b - a, b - a + 1, b + a - 1, b - a - 2],
          steps: ['দুজনেই একই দিক থেকে গোনা', `মাঝে = বড় অবস্থান − ছোট অবস্থান − 1 = ${b} − ${a} − 1`, `কেন − 1: ${b} − ${a} তে ${b}-তম জনও ঢুকে গেছে`, `= ${b - a - 1}`],
          trick: 'একই দিক: পার্থক্য − 1।',
        });
      }
      const a = ri(3, Math.floor(N / 2) - 2), b = ri(3, N - a - 3), btw = N - a - b;
      return mk({
        en: `In ${gN(c, N)}, ${X} is ${ord(a)} ${from(c, false)} and ${Y} is ${ord(b)} ${from(c, true)}. How many persons are there between them?`,
        bn: `${N} জনের ${c[1]} মধ্যে ${X} ${fromB(c, false)} ${bo(a)} এবং ${Y} ${fromB(c, true)} ${bo(b)}। দুজনের মাঝে কতজন?`,
        ans: btw, wrong: [btw + 1, btw - 1, btw + 2, a + b],
        steps: [`${Y}-এর অবস্থান ${fromB(c, false)} = ${N} − ${b} + 1 = ${N - b + 1}`, `${a} + ${b} = ${a + b} < ${N} → দুজন পার হয়নি (overlap নেই)`, `মাঝে = ${N} − (${a} + ${b}) = ${btw}`, 'যাচাই: ' + `${N - b + 1} − ${a} − 1 = ${btw} ✓`],
        trick: 'দুই দিক থেকে: মাঝে = N − (L + R), যদি L + R < N।',
      });
    },
  },
  {
    id: 'middle', lvl: 1, bn: 'ঠিক মাঝের ব্যক্তি',
    gen() {
      const c = pick(CTX), [X] = two();
      if (Math.random() < 0.5) {
        const k = ri(5, 35), N = 2 * k - 1;
        return mk({
          en: `In ${c[0]}, ${X} is exactly in the middle and is ${ord(k)} ${from(c, false)}. How many persons are there in all?`,
          bn: `${c[1]} মধ্যে ${X} ঠিক মাঝখানে এবং ${fromB(c, false)} ${bo(k)}। মোট কতজন?`,
          ans: N, wrong: [2 * k, 2 * k + 1, N - 2, k + 1],
          steps: [`মাঝখানে মানে দুই দিক থেকেই ${bo(k)}`, `মোট = ${k} + ${k} − 1`, `= ${N}`],
          trick: 'মাঝের জন k-তম হলে মোট 2k − 1 (সবসময় বিজোড়)।',
        });
      }
      const m = ri(8, 35), N = 2 * m - 1, a = pick([ri(1, m - 3), ri(m + 3, N)]), btw = Math.abs(m - a) - 1;
      return mk({
        en: `In ${gN(c, N)}, ${X} is ${ord(a)} ${from(c, false)}. How many persons are there between ${X} and the person standing exactly in the middle?`,
        bn: `${N} জনের ${c[1]} মধ্যে ${X} ${fromB(c, false)} ${bo(a)}। ${X} আর ঠিক মাঝের জনের মধ্যে কতজন?`,
        ans: btw, wrong: [btw + 1, btw + 2, btw - 1, m],
        steps: [`মাঝের অবস্থান = (${N} + 1) ÷ 2 = ${m}`, `কেন: মাঝের জনের দুই দিকে সমান (${m - 1} জন করে)`, `মাঝে = |${m} − ${a}| − 1 = ${btw}`],
        trick: 'মাঝের অবস্থান (N + 1)/2; তারপর একই দিকের "পার্থক্য − 1"।',
      });
    },
  },
  {
    id: 'overlap', lvl: 2, bn: 'দুজন একে অপরকে পার হলে মাঝে কতজন',
    gen() {
      const c = pick(CTX), [X, Y] = two(), N = ri(20, 60), a = ri(Math.ceil(N / 2) + 2, N - 2), b = ri(N - a + 3, N - 1);
      const posY = N - b + 1, btw = a - posY - 1;
      if (btw < 0 || posY >= a) return types[2].gen();
      return mk({
        en: `In ${gN(c, N)}, ${X} is ${ord(a)} ${from(c, false)} and ${Y} is ${ord(b)} ${from(c, true)}. How many persons are there between ${X} and ${Y}?`,
        bn: `${N} জনের ${c[1]} মধ্যে ${X} ${fromB(c, false)} ${bo(a)} এবং ${Y} ${fromB(c, true)} ${bo(b)}। ${X} ও ${Y}-এর মাঝে কতজন?`,
        ans: btw, wrong: [btw + 1, btw + 2, Math.abs(N - a - b), a + b - N],
        steps: [`${a} + ${b} = ${a + b} > ${N} → দুজন পরস্পরকে পার হয়েছে (overlap)`, `${Y} ${fromB(c, false)} = ${N} − ${b} + 1 = ${posY}`, `মাঝে = ${a} − ${posY} − 1 = ${btw}`, `শর্টকাট: L + R − N − 2 = ${a} + ${b} − ${N} − 2 = ${btw}`],
        trick: 'L + R > N হলে মাঝে = L + R − N − 2।',
      });
    },
  },
  {
    id: 'interchange', lvl: 2, bn: 'জায়গা বদল (interchange) থেকে মোট / মাঝে কতজন',
    gen() {
      const c = pick(CTX.filter((x) => x[2] !== 'top')), [X, Y] = two(), a = ri(4, 25), gapN = ri(3, 20), a2 = a + gapN + 1, b = ri(4, 30), N = a2 + b - 1;
      const v = ri(0, 1);
      const base = `In ${c[0]}, ${X} is ${ord(a)} ${from(c, false)} and ${Y} is ${ord(b)} ${from(c, true)}. When they interchange their positions, ${X} becomes ${ord(a2)} ${from(c, false)}.`;
      const baseB = `${c[1]} মধ্যে ${X} ${fromB(c, false)} ${bo(a)} এবং ${Y} ${fromB(c, true)} ${bo(b)}। দুজন জায়গা বদল করলে ${X} হয় ${fromB(c, false)} ${bo(a2)}।`;
      if (v === 0) return mk({
        en: `${base} How many persons are there in all?`, bn: `${baseB} মোট কতজন?`,
        ans: N, wrong: [a2 + b, a + b - 1, N - 1, a2 + a],
        steps: [`জায়গা বদলের পর ${X} বসেছে ঠিক ${Y}-এর পুরোনো জায়গায়`, `তাই ${Y}-এর পুরোনো জায়গা: ${fromB(c, false)} ${a2}, ${fromB(c, true)} ${b}`, `মোট = ${a2} + ${b} − 1 = ${N}`],
        trick: 'নতুন অবস্থান = অন্যজনের পুরোনো অবস্থান — একই জায়গার দুই দিকের নম্বর পাওয়া গেল।',
      });
      return mk({
        en: `${base} How many persons are there between ${X} and ${Y}?`, bn: `${baseB} ${X} ও ${Y}-এর মাঝে কতজন?`,
        ans: gapN, wrong: [gapN + 1, gapN + 2, gapN - 1, N - a - b],
        steps: [`জায়গা বদলের পর ${X} বসেছে ${Y}-এর পুরোনো জায়গায় → ${Y}-এর পুরোনো অবস্থান ${fromB(c, false)} ${a2}`, `দুজনের অবস্থান ${fromB(c, false)}: ${a} ও ${a2}`, `মাঝে = ${a2} − ${a} − 1 = ${gapN}`],
        trick: 'মাঝে কতজন — মোট বের করার দরকারই নেই।',
      });
    },
  },
  {
    id: 'shift', lvl: 2, bn: 'কয়েক ঘর সরে গেলে নতুন অবস্থান / মোট',
    gen() {
      const c = CTX[0], [X] = two(), a = ri(5, 30), k = ri(2, 9), right = Math.random() < 0.5, na = right ? a + k : a - k;
      if (na < 1) return types[6].gen();
      const r = ri(4, 30), N = na + r - 1;
      return mk({
        en: `${X} is ${ord(a)} from the left end of ${c[0]}. If ${X} shifts ${k} places towards the ${right ? 'right' : 'left'}, ${X} becomes ${ord(r)} from the right end. How many persons are there in the row?`,
        bn: `${c[1]} মধ্যে ${X} বাঁ দিক থেকে ${bo(a)}। ${X} ${right ? 'ডান' : 'বাঁ'} দিকে ${k} ঘর সরলে ডান দিক থেকে ${bo(r)} হয়। সারিতে মোট কতজন?`,
        ans: N, wrong: [a + r - 1, (right ? a - k : a + k) + r - 1, N + 1, na + r],
        steps: [`${right ? 'ডানে' : 'বাঁয়ে'} ${k} ঘর সরলে বাঁ থেকে অবস্থান ${right ? 'বাড়ে' : 'কমে'}: ${a} ${right ? '+' : '−'} ${k} = ${na}`, `নতুন জায়গায়: বাঁ থেকে ${na}, ডান থেকে ${r}`, `মোট = ${na} + ${r} − 1 = ${N}`],
        trick: 'একই মুহূর্তের দুই দিকের অবস্থান মেলাও — পুরোনো বাঁ আর নতুন ডান একসাথে যোগ কোরো না।',
      });
    },
  },
  {
    id: 'rankclass', lvl: 2, bn: 'ক্লাসে র‍্যাঙ্ক: ফেল, অনুপস্থিত, নিচ থেকে র‍্যাঙ্ক',
    gen() {
      const [X, Y] = two(), v = ri(0, 2);
      if (v === 0) {
        const T = ri(5, 30), B = ri(5, 30), F = ri(2, 9), A = ri(1, 6), N = T + B - 1 + F + A;
        return mk({
          en: `In a class, ${X} ranks ${ord(T)} from the top and ${ord(B)} from the bottom among the students who passed. ${F} students failed and ${A} did not appear in the examination. How many students are there in the class?`,
          bn: `একটি ক্লাসে পাশ করা ছাত্রছাত্রীদের মধ্যে ${X} ওপর থেকে ${bo(T)} এবং নিচ থেকে ${bo(B)}। ${F} জন ফেল করেছে এবং ${A} জন পরীক্ষায় বসেনি। ক্লাসে মোট কতজন?`,
          ans: N, wrong: [T + B - 1, T + B - 1 + F, T + B + F + A, N - 1],
          steps: [`পাশ করা ছাত্র = ${T} + ${B} − 1 = ${T + B - 1}`, 'কেন: র‍্যাঙ্ক শুধু পাশ করাদের মধ্যে গোনা হয়েছে', `ক্লাসে মোট = পাশ + ফেল + অনুপস্থিত = ${T + B - 1} + ${F} + ${A}`, `= ${N}`],
          trick: 'র‍্যাঙ্ক যাদের মধ্যে গোনা (পাশ করা), শুধু তাদের মোট L + R − 1; বাকিদের পরে যোগ।',
        });
      }
      if (v === 1) {
        const N = ri(30, 70), F = ri(2, 9), A = ri(1, 6), T = ri(3, N - F - A - 3), P = N - F - A, B = P - T + 1;
        return mk({
          en: `In a class of ${N} students, ${X} ranks ${ord(T)} from the top. ${F} students failed and ${A} were absent; ${X} passed. What is ${X}'s rank from the bottom among the students who passed?`,
          bn: `${N} জনের ক্লাসে ${X} ওপর থেকে ${bo(T)}। ${F} জন ফেল করেছে, ${A} জন অনুপস্থিত; ${X} পাশ করেছে। পাশ করাদের মধ্যে নিচ থেকে ${X}-এর র‍্যাঙ্ক কত?`,
          ans: B, wrong: [N - T + 1, N - T + 1 - F, B + 1, N - T - F - A],
          steps: [`পাশ করেছে = ${N} − ${F} − ${A} = ${P}`, `পাশ করাদের মধ্যে ওপর থেকে ${T} → নিচ থেকে = ${P} − ${T} + 1`, `= ${B}`],
          trick: 'প্রথমে কাদের মধ্যে র‍্যাঙ্ক তা ঠিক করো (পাশ করা) — তাদের মোট নিয়ে N − k + 1।',
        });
      }
      const N = ri(30, 70), b = ri(5, 25), k = ri(3, 12), posY = N - b + 1, posX = posY - k;
      if (posX < 1) return types[7].gen();
      return mk({
        en: `In a class of ${N} students, ${X} is ${k} ranks above ${Y}. ${Y} is ${ord(b)} from the bottom. What is ${X}'s rank from the top?`,
        bn: `${N} জনের ক্লাসে ${X}, ${Y}-এর থেকে ${k} র‍্যাঙ্ক ওপরে। ${Y} নিচ থেকে ${bo(b)}। ওপর থেকে ${X}-এর র‍্যাঙ্ক কত?`,
        ans: posX, wrong: [posY + k, posY, posX - 1, N - b - k],
        steps: [`${Y} ওপর থেকে = ${N} − ${b} + 1 = ${posY}`, `"ওপরে" মানে র‍্যাঙ্ক সংখ্যা কম: ${posY} − ${k}`, `= ${posX}`],
        trick: 'র‍্যাঙ্কে "ওপরে" = ছোট সংখ্যা; তাই বিয়োগ।',
      });
    },
  },
  {
    id: 'grid', lvl: 2, bn: 'সারি-কলাম (হলঘরে মোট ছাত্র)',
    gen() {
      const [X] = two(), t = ri(2, 15), b = ri(2, 15), l = ri(2, 15), r = ri(2, 15), R = t + b - 1, C = l + r - 1;
      return mk({
        en: `Students are seated in rows and columns, every row having the same number of students. ${X} is ${ord(t)} from the front and ${ord(b)} from the back in a column, and ${ord(l)} from the left and ${ord(r)} from the right in a row. How many students are there in all?`,
        bn: `ছাত্ররা সারি ও কলামে বসেছে, প্রতি সারিতে সমান সংখ্যক। কলামে ${X} সামনে থেকে ${bo(t)} ও পিছন থেকে ${bo(b)}, আর সারিতে বাঁ থেকে ${bo(l)} ও ডান থেকে ${bo(r)}। মোট কতজন ছাত্র?`,
        ans: R * C, wrong: [(t + b) * (l + r), R + C, (R + 1) * C, R * (C + 1)],
        steps: [`কলামে (সামনে-পিছনে) মোট = ${t} + ${b} − 1 = ${R} সারি`, `সারিতে (বাঁ-ডানে) মোট = ${l} + ${r} − 1 = ${C} জন`, 'কেন গুণ: প্রতিটি সারিতে সমান সংখ্যক, তাই আয়তক্ষেত্র', `মোট = ${R} × ${C} = ${R * C}`],
        trick: '(সামনে + পিছন − 1) × (বাঁ + ডান − 1)।',
      });
    },
  },
  {
    id: 'compare', lvl: 2, bn: 'তুলনা: কে সবচেয়ে লম্বা / ৩য় ভারী (৫ জন)',
    gen: () => compareQ(5, false),
  },
  {
    id: 'timeseq', lvl: 2, bn: 'সময়ক্রম: আগে-পরে পৌঁছানো, মনে রাখা তারিখ',
    gen() {
      const v = ri(0, 2), [X, Y] = two();
      if (v === 0) {
        const sched = ri(8, 11) * 60 + pick([0, 15, 30, 45]), e = ri(5, 30), l = ri(10, 50), xT = sched - e, yT = xT + l, late = yT - sched;
        const T = (m) => `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} ${m >= 720 ? 'p.m.' : 'a.m.'}`;
        const askTime = Math.random() < 0.5;
        if (askTime || late === 0) return mkS({
          en: `A meeting was scheduled at ${T(sched)}. ${X} reached ${e} minutes early. ${Y} reached ${l} minutes after ${X}. At what time did ${Y} reach?`,
          bn: `একটি মিটিং ${T(sched)}-এ হওয়ার কথা। ${X} ${e} মিনিট আগে পৌঁছাল। ${Y} পৌঁছাল ${X}-এর ${l} মিনিট পরে। ${Y} কখন পৌঁছাল?`,
          ans: T(yT), wrong: [T(sched + l), T(sched + e + l), T(yT - 10), T(yT + 5), T(sched - e - l)],
          steps: [`${X} পৌঁছাল ${T(sched)} − ${e} মিনিট = ${T(xT)}`, `${Y} পৌঁছাল ${T(xT)} + ${l} মিনিট`, `= ${T(yT)}`],
          trick: 'সব সময়কে একটা রেখায় বসাও — নির্ধারিত সময় 0, আগে −, পরে +।',
        });
        return mkS({
          en: `A meeting was scheduled at ${T(sched)}. ${X} reached ${e} minutes early. ${Y} reached ${l} minutes after ${X}. ${late > 0 ? 'How late' : 'How early'} was ${Y} for the meeting?`,
          bn: `একটি মিটিং ${T(sched)}-এ হওয়ার কথা। ${X} ${e} মিনিট আগে পৌঁছাল। ${Y} পৌঁছাল ${X}-এর ${l} মিনিট পরে। ${Y} মিটিংয়ে কত মিনিট ${late > 0 ? 'দেরিতে' : 'আগে'} এল?`,
          ans: `${Math.abs(late)} minutes`, wrong: [l + e, l, Math.abs(late) + 5, Math.abs(late - 10) || 3, e].filter((x) => x !== Math.abs(late)).map((x) => `${x} minutes`),
          steps: ['নির্ধারিত সময়কে 0 ধরো: আগে = −, পরে = +', `${X} = −${e}; ${Y} = −${e} + ${l} = ${late > 0 ? '+' : ''}${late}`, `${late > 0 ? 'দেরি' : 'আগে'} ${Math.abs(late)} মিনিট`],
          trick: 'সংখ্যারেখায় −e থেকে +l হাঁটো।',
        });
      }
      if (v === 1) {
        // remembered windows → intersection is one day
        const d = ri(8, 25), a1 = d - ri(2, 4), b1 = d + ri(1, 3), a2 = d - 1, b2 = d + pick([1, ri(2, 3)]);
        const lo = Math.max(a1, a2) + 1, hi = Math.min(b1, b2) - 1;
        if (lo !== hi) return types[10].gen();
        const mon = pick([['March', 'মার্চ'], ['July', 'জুলাই'], ['October', 'অক্টোবর']]);
        return mk({
          en: `${X} remembers that their mother's birthday is after ${ord(a1)} but before ${ord(b1)} ${mon[0]}. ${Y} remembers that it is after ${ord(a2)} but before ${ord(b2)} ${mon[0]}. On which date of ${mon[0]} is the birthday?`,
          bn: `${X}-এর মনে আছে মায়ের জন্মদিন ${mon[1]}-এর ${a1} তারিখের পরে কিন্তু ${b1} তারিখের আগে। ${Y}-এর মনে আছে ${a2}-এর পরে কিন্তু ${b2}-এর আগে। জন্মদিন কোন তারিখে?`,
          ans: lo, wrong: [lo - 1, lo + 1, a2, b2],
          steps: [`${X}-এর মতে: ${a1 + 1} থেকে ${b1 - 1}`, `${Y}-এর মতে: ${a2 + 1} থেকে ${b2 - 1}`, `দুজনেই ঠিক → দুই পরিসরের সাধারণ অংশ = ${lo}`, `উত্তর: ${lo} তারিখ`],
          trick: '"after a" মানে a বাদ, "before b" মানে b বাদ — দুই পরিসরের ছেদ নাও।',
        });
      }
      return compareQ(5, false, 'time');
    },
  },
  {
    id: 'minrow', lvl: 3, bn: 'সারিতে ন্যূনতম কতজন (দুই case)',
    gen() {
      const c = pick(CTX.filter((x) => x[2] !== 'top')), [X, Y] = two();
      for (;;) {
        const a = ri(6, 30), b = ri(6, 30), k = ri(2, 12);
        let best = null;
        for (let N = 1; N <= 120 && best == null; N++) {
          const pa = a, pb = N - b + 1;
          if (pb >= 1 && pa <= N && pa !== pb && Math.abs(pa - pb) - 1 === k) best = N;
        }
        const c1 = a + k + b, pb2 = a - k - 1, c2 = pb2 >= 1 ? pb2 + b - 1 : null;
        if (best == null || c2 == null || c2 < a || best !== Math.min(c1, c2) || best === c1) continue;
        return mk({
          en: `In ${c[0]}, ${X} is ${ord(a)} ${from(c, false)} and ${Y} is ${ord(b)} ${from(c, true)}. There are ${k} persons between ${X} and ${Y}. What is the minimum number of persons in ${c[0].replace(/^a /, 'the ')}?`,
          bn: `${c[1]} মধ্যে ${X} ${fromB(c, false)} ${bo(a)} এবং ${Y} ${fromB(c, true)} ${bo(b)}। ${X} ও ${Y}-এর মাঝে ${k} জন। ন্যূনতম কতজন আছে?`,
          ans: best, wrong: [c1, a + b - 1, best - 1, c1 - 1, a + b],
          steps: [`Case 1 (${X} আগে, ${Y} পরে, পার হয়নি): মোট = ${a} + ${k} + ${b} = ${c1}`, `Case 2 (দুজন পার হয়েছে): ${Y} ${fromB(c, false)} = ${a} − ${k} − 1 = ${pb2}`, `Case 2-তে মোট = ${pb2} + ${b} − 1 = ${c2} (যাচাই: ${c2} ≥ ${a} ✓)`, `ন্যূনতম = ${best} (কেন: overlap হলে কিছু মানুষ দুই গোনায় পড়ে, তাই মোট কমে)`],
          trick: '"minimum" দেখলেই overlap case আগে করো: Y-এর অবস্থান = a − k − 1, তারপর L + R − 1।',
        });
      }
    },
  },
  {
    id: 'chainpos', lvl: 3, bn: 'একাধিক জনের আপেক্ষিক অবস্থান থেকে শেষ জনের অবস্থান',
    gen() {
      const c = CTX[0], [X, Y, Z] = sample(NAMES, 3);
      for (;;) {
        const N = ri(30, 70), a = ri(3, N - 3), k = ri(2, 15) * pick([1, -1]), m = ri(2, 15) * pick([1, -1]);
        const pY = a + k, pZ = pY + m;
        if (pY < 1 || pY > N || pZ < 1 || pZ > N || pZ === a || pZ === pY) continue;
        const ansR = N - pZ + 1;
        const sd = (v) => (v > 0 ? ['right', 'ডানে'] : ['left', 'বাঁয়ে']);
        return mk({
          en: `In a row of ${N} persons facing North, ${X} is ${ord(a)} from the left end. ${Y} is ${Math.abs(k)} places to the ${sd(k)[0]} of ${X}, and ${Z} is ${Math.abs(m)} places to the ${sd(m)[0]} of ${Y}. What is ${Z}'s position from the right end?`,
          bn: `উত্তরমুখী ${N} জনের সারিতে ${X} বাঁ দিক থেকে ${bo(a)}। ${Y}, ${X}-এর ${Math.abs(k)} ঘর ${sd(k)[1]}, আর ${Z}, ${Y}-এর ${Math.abs(m)} ঘর ${sd(m)[1]}। ডান দিক থেকে ${Z} কততম?`,
          ans: ansR, wrong: [pZ, N - pZ, ansR + 1, N - (a - k - m) + 1],
          steps: [`সব অবস্থান বাঁ দিক থেকে মাপো: ডানে = +, বাঁয়ে = −`, `${Y} = ${a} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${pY}`, `${Z} = ${pY} ${m > 0 ? '+' : '−'} ${Math.abs(m)} = ${pZ}`, `ডান থেকে = ${N} − ${pZ} + 1 = ${ansR}`],
          trick: 'একটাই দিক বেছে সব যোগ-বিয়োগ করো; শেষে একবারই N − p + 1।',
        });
      }
    },
  },
  {
    id: 'compare3', lvl: 3, bn: 'জটিল তুলনা পাজল (৬ জন, "only two are heavier …")',
    gen: () => compareQ(6, true),
  },
  {
    id: 'interchange3', lvl: 3, bn: 'জায়গা বদলের পর অন্যজনের নতুন অবস্থান',
    gen() {
      const c = CTX[0], [X, Y] = two(), a = ri(4, 25), a2 = a + ri(4, 20), b = ri(4, 30), N = a2 + b - 1;
      const yNewR = N - a + 1;
      return mk({
        en: `In ${c[0]}, ${X} is ${ord(a)} from the left and ${Y} is ${ord(b)} from the right. They interchange their positions, and now ${X} is ${ord(a2)} from the left. What is ${Y}'s new position from the right?`,
        bn: `${c[1]} মধ্যে ${X} বাঁ দিক থেকে ${bo(a)} এবং ${Y} ডান দিক থেকে ${bo(b)}। দুজন জায়গা বদল করল; এখন ${X} বাঁ দিক থেকে ${bo(a2)}। ডান দিক থেকে ${Y}-এর নতুন অবস্থান কত?`,
        ans: yNewR, wrong: [a2, N - a2 + 1, yNewR + 1, b + (a2 - a)],
        steps: [`${X}-এর নতুন জায়গা = ${Y}-এর পুরোনো: বাঁ ${a2}, ডান ${b} → মোট = ${a2} + ${b} − 1 = ${N}`, `${Y}-এর নতুন জায়গা = ${X}-এর পুরোনো = বাঁ থেকে ${a}`, `ডান থেকে = ${N} − ${a} + 1 = ${yNewR}`, `যাচাই: দুজনের ফাঁক আগে-পরে একই ✓`],
        trick: 'জায়গা বদলে প্রতিটি জায়গার নম্বর বদলায় না — শুধু কে বসেছে তা বদলায়।',
      });
    },
  },
];

// ---------- comparison engine (brute force over permutations) ----------
function perms(a) {
  if (a.length <= 1) return [a];
  const out = [];
  a.forEach((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).forEach((p) => out.push([x, ...p])));
  return out;
}
const ATTR = [
  { hi: 'taller', lo: 'shorter', top: 'tallest', bot: 'shortest', bhi: 'লম্বা', btop: 'সবচেয়ে লম্বা', bbot: 'সবচেয়ে বেঁটে', kth: (k) => `${ord(k)} tallest`, bk: (k) => `${bo(k)} লম্বা` },
  { hi: 'heavier', lo: 'lighter', top: 'heaviest', bot: 'lightest', bhi: 'ভারী', btop: 'সবচেয়ে ভারী', bbot: 'সবচেয়ে হালকা', kth: (k) => `${ord(k)} heaviest`, bk: (k) => `${bo(k)} ভারী` },
  { hi: 'older', lo: 'younger', top: 'oldest', bot: 'youngest', bhi: 'বয়সে বড়', btop: 'সবচেয়ে বড়', bbot: 'সবচেয়ে ছোট', kth: (k) => `${ord(k)} oldest`, bk: (k) => `বয়সে ${bo(k)} বড়` },
  { hi: 'scored more marks than', lo: 'scored fewer marks than', top: 'highest scorer', bot: 'lowest scorer', bhi: 'বেশি নম্বর পেয়েছে', btop: 'সর্বোচ্চ নম্বর', bbot: 'সর্বনিম্ন নম্বর', kth: (k) => `${ord(k)} highest scorer`, bk: (k) => `নম্বরে ${bo(k)}`, verb: true },
];
const TIME = { hi: 'reached earlier than', lo: 'reached later than', top: 'first to reach', bot: 'last to reach', bhi: 'আগে পৌঁছেছে', btop: 'প্রথম', bbot: 'শেষ', kth: (k) => `${ord(k)} to reach`, bk: (k) => `${bo(k)} পৌঁছেছে`, verb: true };

function compareQ(n, hard, mode) {
  for (;;) {
    const A = mode === 'time' ? TIME : pick(ATTR), P = sample(NAMES, n), truth = shuffle(P), rank = (p, x) => p.indexOf(x);
    const is = (x, y) => (A.verb ? `${x} ${A.hi} ${y}` : `${x} is ${A.hi} than ${y}`), isLo = (x, y) => (A.verb ? `${x} ${A.lo} ${y}` : `${x} is ${A.lo} than ${y}`);
    const bHi = (x, y) => `${x}, ${y}-এর চেয়ে ${A.bhi}`;
    // question
    const qv = hard ? ri(0, 3) : ri(0, 2);
    let qEn, qBn, val;
    const k = ri(2, n - 1);
    if (qv === 0) { qEn = `Who is the ${A.kth(k)}?`; qBn = `কে ${A.bk(k)}?`; val = (p) => p[k - 1]; }
    else if (qv === 1) { const top = Math.random() < 0.5; qEn = `Who is the ${top ? A.top : A.bot}?`; qBn = `কে ${top ? A.btop : A.bbot}?`; val = (p) => (top ? p[0] : p[n - 1]); }
    else if (qv === 2) { const x = pick(P); qEn = A.verb ? `How many persons ${A.hi} ${x}?` : `How many persons are ${A.hi} than ${x}?`; qBn = `কতজন ${x}-এর চেয়ে ${A.bhi}?`; val = (p) => String(rank(p, x)); }
    else { const x = pick(P); qEn = `What is the position of ${x} when arranged from the ${A.top} to the ${A.bot}?`; qBn = `${A.btop} থেকে ${A.bbot} ক্রমে সাজালে ${x}-এর স্থান কত?`; val = (p) => ord(rank(p, x) + 1); }
    // clue pool from the truth
    const pool = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const x = truth[i], y = truth[j];
      if (Math.random() < 0.5) pool.push({ en: is(x, y), bn: bHi(x, y), ok: (p) => rank(p, x) < rank(p, y), w: `${x} > ${y}` });
      else pool.push({ en: isLo(y, x), bn: bHi(x, y), ok: (p) => rank(p, x) < rank(p, y), w: `${x} > ${y}` });
    }
    if (hard) {
      for (let i = 1; i < n - 1; i++) {
        const x = truth[i];
        pool.push({ en: A.verb ? `Only ${i} person${i > 1 ? 's' : ''} ${A.hi} ${x}.` : `Only ${i} person${i > 1 ? 's are' : ' is'} ${A.hi} than ${x}.`, bn: `${x}-এর চেয়ে ${A.bhi} কেবল ${i} জন।`, ok: (p) => rank(p, x) === i, w: `${x} = ${bo(i + 1)}` });
        pool.push({ en: `${x} is neither the ${A.top} nor the ${A.bot}.`, bn: `${x} ${A.btop}ও নয়, ${A.bbot}ও নয়।`, ok: (p) => rank(p, x) > 0 && rank(p, x) < n - 1, w: `${x} মাঝে` });
      }
      for (let i = 0; i + 2 < n; i++) {
        const x = truth[i], y = truth[i + 1], z = truth[i + 2];
        pool.push({ en: `${is(y, z)} but ${A.verb ? A.lo : A.lo + ' than'} ${x}.`, bn: `${y}, ${z}-এর চেয়ে ${A.bhi} কিন্তু ${x}-এর চেয়ে কম।`, ok: (p) => rank(p, z) > rank(p, y) && rank(p, y) > rank(p, x), w: `${x} > ${y} > ${z}` });
      }
    }
    const all = perms(P);
    const clues = [];
    let live = all;
    for (const cl of shuffle(pool)) {
      if (new Set(live.map(val)).size === 1) break;
      const nl = live.filter(cl.ok);
      if (nl.length === live.length) continue;
      clues.push(cl); live = nl;
    }
    if (new Set(live.map(val)).size !== 1 || clues.length < (hard ? 3 : 2) || clues.length > (hard ? 6 : 5)) continue;
    const ans = val(live[0]);
    if (qv === 2 && ans === '0' && Math.random() < 0.6) continue;
    const isName = qv <= 1;
    const wrong = isName ? shuffle(P.filter((x) => x !== ans)) : qv === 2 ? [0, 1, 2, 3, 4, 5].map(String).filter((x) => x !== ans) : [1, 2, 3, 4, 5, 6].map(ord).filter((x) => x !== ans);
    const fixedOrder = live.length === 1;
    const enCl = clues.map((c) => c.en.replace(/\.$/, '')).join('. ') + '.';
    return mkS({
      en: `Among ${P.join(', ')}: ${enCl} ${qEn}`,
      bn: `${P.join(', ')}-এর মধ্যে: ${clues.map((c) => c.bn.replace(/।$/, '')).join('। ')}। ${qBn}`,
      ans, wrong,
      steps: [
        `প্রতিটি শর্তকে চিহ্নে লেখো (${A.bhi} = ">"): ${clues.map((c) => c.w).join('; ')}`,
        `চিহ্নগুলো জোড়ো: ${fixedOrder ? 'পুরো ক্রম একটাই দাঁড়ায়' : `${live.length}টি ক্রম সম্ভব, যেমন`} ${live[0].join(' > ')}`,
        fixedOrder ? 'কেন কাজ করে: প্রতিটি ">" দুজনের আপেক্ষিক জায়গা বাঁধে; সব জুড়লে শিকল তৈরি হয়' : `বাকি ক্রমগুলোতেও প্রশ্নের উত্তর একই: ${live.slice(1, 3).map((p) => p.join(' > ')).join(' | ')}`,
        `উত্তর: ${ans}`,
      ],
      trick: hard ? '"Only k persons are X-er than P" মানে P-এর স্থান k + 1 — এটা দিয়ে শুরু করো, তারপর বাকি শিকল বসাও।' : 'সব তুলনা এক লাইনে ">" দিয়ে জোড়ো — যার আগে কেউ নেই সে সবচেয়ে বড়।',
    });
  }
}

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: সারিতে অবস্থান ও মোট', lvl: 1, drill: ['pos', 'total'],
    points: [
      'প্রশ্ন দেখতে এমন: "40 জনের সারিতে রবি বাঁ দিক থেকে 12তম — ডান দিক থেকে কততম?" — সারির দুই প্রান্ত থেকে গোনা।',
      'বাঁ দিক থেকে অবস্থান L মানে রবির বাঁয়ে L − 1 জন; ডান দিক থেকে R মানে ডানে R − 1 জন।',
      'তাই মোট = (L − 1) + (R − 1) + 1 = L + R − 1।',
      'কেন কাজ করে: L আর R দুটো গোনাতেই রবি নিজে আছে — তাকে একবার বাদ দিতে হয় (− 1)।',
      'উল্টো দিকের অবস্থান = N − L + 1। Top/bottom, front/back — সব একই নিয়ম।',
    ],
    formula: ['Total = L + R − 1', 'R = N − L + 1'],
    fig: FIG_TOTAL,
    exs: [
      { q: '10 জনের সারিতে A বাঁ থেকে 4র্থ। ডান থেকে?', steps: ['R = 10 − 4 + 1', '= 7'], fig: FIG_TOTAL },
      { q: 'ক্লাসে মিতা ওপর থেকে 15তম, নিচ থেকে 26তম। মোট?', steps: ['15 + 26 − 1', '= 40'] },
    ],
  },
  {
    t: 'দুজনের মাঝে কতজন ও মাঝের ব্যক্তি', lvl: 1, drill: ['between', 'middle', 'overlap'],
    points: [
      'একই দিক থেকে a ও b (a < b): মাঝে = b − a − 1 (কেন: b − a ঘরের মধ্যে b-তম জনও আছে)।',
      'দুই দিক থেকে (L বাঁ থেকে, R ডান থেকে, মোট N): যদি L + R < N হয়, মাঝে = N − L − R।',
      'যদি L + R > N হয়, দুজন পরস্পরকে পার হয়েছে (overlap): মাঝে = L + R − N − 2।',
      'মাঝের ব্যক্তি: N বিজোড় হলে অবস্থান (N + 1)/2; মাঝের জন k-তম হলে N = 2k − 1।',
      'সবচেয়ে নিরাপদ পথ: দুজনকেই একই দিক থেকে মাপো (R → N − R + 1), তারপর পার্থক্য − 1।',
    ],
    formula: ['Between (same end) = b − a − 1', 'Between = N − (L + R), if L + R < N', 'Between = L + R − N − 2, if L + R > N', 'Middle = (N + 1)/2'],
    fig: FIG_BETWEEN,
    exs: [
      { q: '12 জনের সারিতে A বাঁ থেকে 3য়, B বাঁ থেকে 9ম। মাঝে?', steps: ['9 − 3 − 1', '= 5'], fig: FIG_BETWEEN },
      { q: '10 জনে A বাঁ থেকে 7ম, B ডান থেকে 7ম। মাঝে?', steps: ['7 + 7 = 14 > 10 → overlap', 'B বাঁ থেকে = 10 − 7 + 1 = 4', 'মাঝে = 7 − 4 − 1 = 2'], fig: FIG_OVER },
    ],
  },
  {
    t: 'জায়গা বদল, সরে যাওয়া ও শিকল-অবস্থান', lvl: 2, drill: ['interchange', 'shift', 'chainpos', 'interchange3'],
    points: [
      'জায়গা বদলে (interchange) X বসে Y-এর পুরোনো জায়গায় — তাই X-এর নতুন অবস্থান = Y-এর পুরোনো অবস্থান (একই দিক থেকে)।',
      'এতে একই জায়গার দুই দিকের নম্বর পাওয়া যায় → মোট = L + R − 1।',
      'কেন কাজ করে: জায়গাগুলোর নম্বর স্থির; শুধু কে বসেছে তা বদলায়।',
      'k ঘর ডানে সরলে বাঁ থেকে অবস্থান +k; বাঁয়ে সরলে −k। একই মুহূর্তের দুই দিকের অবস্থান মেলাও।',
      'শিকল প্রশ্নে (Y, X-এর 5 ঘর ডানে …) একটা দিক বেছে সব যোগ-বিয়োগ করো।',
    ],
    exs: [
      { q: 'A বাঁ থেকে 8ম, B ডান থেকে 12তম; বদলের পর A বাঁ থেকে 20তম। মোট?', steps: ['A বসেছে B-এর পুরোনো জায়গায়', 'সেই জায়গা: বাঁ 20, ডান 12', 'মোট = 20 + 12 − 1 = 31'] },
      { q: 'রবি বাঁ থেকে 10ম; 6 ঘর ডানে সরে ডান থেকে 15তম হলো। মোট?', steps: ['নতুন বাঁ অবস্থান = 16', '16 + 15 − 1', '= 30'] },
    ],
  },
  {
    t: 'ন্যূনতম সংখ্যা: দুই case পদ্ধতি', lvl: 3, drill: ['minrow'],
    points: [
      '"A বাঁ থেকে a, B ডান থেকে b, মাঝে k জন — ন্যূনতম কতজন?" দুটো সম্ভাবনা: পার না হওয়া ও পার হওয়া।',
      'Case 1 (A আগে, B পরে): মোট = a + k + b।',
      'Case 2 (overlap): B বাঁ থেকে = a − k − 1; মোট = (a − k − 1) + b − 1। এটা বৈধ যদি a − k − 1 ≥ 1 এবং মোট ≥ a।',
      'ন্যূনতম = বৈধ case-গুলোর মধ্যে ছোটটা — সাধারণত Case 2।',
      'কেন কাজ করে: পার হলে কিছু মানুষ দুই দিকের গোনাতেই পড়ে, তাই মোট কম লাগে।',
    ],
    formula: ['Case 1: N = a + k + b', 'Case 2: N = (a − k − 1) + b − 1'],
    exs: [
      { q: 'A সামনে থেকে 14তম, B পিছন থেকে 18তম, মাঝে 5 জন। ন্যূনতম?', steps: ['Case 1: 14 + 5 + 18 = 37', 'Case 2: B সামনে থেকে 14 − 6 = 8 → মোট 8 + 18 − 1 = 25', '25 ≥ 14 ✓ → ন্যূনতম 25'] },
    ],
  },
  {
    t: 'ক্লাসে র‍্যাঙ্ক ও সারি-কলাম', lvl: 2, drill: ['rankclass', 'grid'],
    points: [
      'র‍্যাঙ্ক যাদের মধ্যে দেওয়া (সাধারণত পাশ করা), L + R − 1 শুধু তাদের মোট।',
      'ক্লাসের মোট = পাশ + ফেল + অনুপস্থিত।',
      'র‍্যাঙ্কে "ওপরে" = ছোট নম্বর (1 সবার ওপরে)।',
      'হলঘরে সারি-কলাম: (সামনে + পিছন − 1) × (বাঁ + ডান − 1)।',
      'কেন কাজ করে: প্রতিটি সারিতে সমান সংখ্যক থাকায় মোট = সারির সংখ্যা × সারিপ্রতি সংখ্যা।',
    ],
    exs: [
      { q: 'পাশ করাদের মধ্যে রিয়া ওপর থেকে 9ম, নিচ থেকে 30তম; 5 জন ফেল, 2 জন অনুপস্থিত। ক্লাসে মোট?', steps: ['পাশ = 9 + 30 − 1 = 38', '38 + 5 + 2', '= 45'] },
    ],
  },
  {
    t: 'তুলনা: লম্বা / ভারী / বয়সে বড়', lvl: 2, drill: ['compare', 'compare3'],
    points: [
      'প্রতিটি বাক্যকে চিহ্নে লেখো: "A, B-এর চেয়ে লম্বা" → A > B; "A, B-এর চেয়ে বেঁটে" → B > A।',
      'চিহ্নগুলো জুড়ে এক লাইনের শিকল বানাও: C > A > E > B।',
      '"Only two are heavier than P" মানে P-এর স্থান ৩য় — স্থির বিন্দু, আগে বসাও।',
      'সব তথ্যে পুরো ক্রম না-ও মিলতে পারে; তখন যে প্রশ্নের উত্তর সব সম্ভাব্য ক্রমে এক, শুধু সেটাই নিশ্চিত।',
      'কেন কাজ করে: ">" সম্পর্ক transitive — A > B এবং B > C হলে A > C।',
    ],
    exs: [
      { q: 'A, B-এর চেয়ে লম্বা; C, A-এর চেয়ে লম্বা; D, B-এর চেয়ে বেঁটে; E, A-এর চেয়ে বেঁটে কিন্তু B-এর চেয়ে লম্বা। ৩য় লম্বা কে?', steps: ['C > A > B, B > D, A > E > B', 'শিকল: C > A > E > B > D', '৩য় = E'] },
    ],
  },
  {
    t: 'সময়ক্রম ও মনে রাখা তারিখ', lvl: 2, drill: ['timeseq'],
    points: [
      'নির্ধারিত সময়কে 0 ধরো; আগে পৌঁছানো = −, দেরিতে = +। তারপর সংখ্যারেখায় যোগ-বিয়োগ।',
      '"After 15th but before 20th" = 16 থেকে 19 (দুই প্রান্ত বাদ)।',
      'দুজনের স্মৃতিই ঠিক হলে উত্তর = দুই পরিসরের সাধারণ অংশ (ছেদ)।',
      'কেন কাজ করে: দুটো শর্তই সত্য, তাই উত্তর দুই সেটেরই সদস্য।',
    ],
    exs: [
      { q: 'মিটিং 10:00-এ; রবি 15 মিনিট আগে, সীমা রবির 25 মিনিট পরে। সীমা কত দেরিতে?', steps: ['রবি = −15', 'সীমা = −15 + 25 = +10', '10 মিনিট দেরিতে'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['minrow', 'overlap', 'interchange3', 'compare3'],
    points: [
      'সব অবস্থান একই প্রান্ত থেকে বদলে নাও — তারপর সব প্রশ্ন শুধু যোগ-বিয়োগ।',
      'মাঝে কতজন: L + R < N → N − L − R; L + R > N → L + R − N − 2।',
      'Minimum প্রশ্নে overlap case: N = a + b − k − 2।',
      'Interchange: নতুন অবস্থান = অন্যজনের পুরোনো অবস্থান।',
      'তুলনা পাজলে "only k are …" আর "tallest/shortest" দিয়ে শুরু করো — স্থির বিন্দু।',
      'কেন কাজ করে: প্রতিটি সূত্র আসলে "একজনকে দুবার গোনা হয়েছে কি না" — সেটাই ±1।',
    ],
    formula: ['Minimum (overlap) = a + b − k − 2', 'Between (overlap) = L + R − N − 2'],
    exs: [
      { q: 'A বাঁ থেকে 20তম, B ডান থেকে 15তম, মাঝে 6 জন। ন্যূনতম?', steps: ['20 + 15 − 6 − 2', '= 27', 'যাচাই: B বাঁ থেকে 13, 27 − 13 + 1 = 15 ✓'] },
    ],
  },
];

const calcs = [
  {
    id: 'rank', name: 'অবস্থান ↔ মোট ↔ মাঝে কতজন',
    fields: [{ k: 'L', l: 'X বাঁ/ওপর থেকে', d: 12 }, { k: 'R', l: 'Y ডান/নিচ থেকে (X নিজে হলে একই)', d: 20 }, { k: 'N', l: 'মোট (জানা থাকলে, না হলে 0)', d: 0 }],
    run: ({ L, R, N }) => {
      if (!(L >= 1) || !(R >= 1) || !Number.isInteger(L) || !Number.isInteger(R)) return null;
      if (!N) return { ans: `একই ব্যক্তি হলে মোট = ${L + R - 1}`, steps: [`Total = L + R − 1 = ${L} + ${R} − 1 = ${L + R - 1}`, 'কেন − 1: একজন দুই গোনাতেই আছে'] };
      if (N < Math.max(L, R)) return null;
      const pY = N - R + 1, btw = Math.abs(pY - L) - 1;
      return { ans: `Y বাঁ থেকে ${pY}; মাঝে ${btw < 0 ? 0 : btw} জন`, steps: [`Y বাঁ থেকে = ${N} − ${R} + 1 = ${pY}`, L + R > N ? `L + R > N → overlap` : 'L + R ≤ N → overlap নেই', `মাঝে = |${pY} − ${L}| − 1 = ${btw}`] };
    },
  },
];

const PT = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'সারির দুই প্রান্ত থেকে গোনা হয়; একই মানুষের দুই দিকের অবস্থান যোগ করলে সে দুবার গোনা হয়।',
    'মোট = L + R − 1; উল্টো দিকের অবস্থান = N − L + 1।',
    'দুজনের মাঝে: সবসময় দুজনকে একই প্রান্ত থেকে মাপো, তারপর পার্থক্য − 1।',
    'L + R > N হলে দুজন পরস্পরকে পার হয়েছে (overlap)।',
    'Interchange: জায়গার নম্বর বদলায় না, মানুষ বদলায়।',
    'র‍্যাঙ্ক যাদের মধ্যে, মোট কেবল তাদের; ফেল/অনুপস্থিত আলাদা যোগ হয়।',
    'তুলনা = ">" শিকল; transitive — A > B > C হলে A > C।',
    'পুরো ক্রম অজানা থাকলে কেবল সব সম্ভাব্য ক্রমে একই থাকা উত্তরই নিশ্চিত।',
  ],
  patterns: [
    PT('অন্য প্রান্ত থেকে অবস্থান', 'দেখলেই বুঝবে: "N জনে X বাঁ থেকে k — ডান থেকে?"', ['N − k + 1'], { q: '45 জনে 17তম বাঁ থেকে → ডান থেকে?', steps: ['45 − 17 + 1', '= 29'] }, ['pos'], 'R = N − L + 1', 'N − k (= 28) ফাঁদ।'),
    PT('মোট সংখ্যা', 'দেখলেই বুঝবে: একজনের দুই দিকের অবস্থান।', ['L + R − 1'], { q: 'ওপর থেকে 11, নিচ থেকে 31', steps: ['11 + 31 − 1', '= 41'] }, ['total'], 'Total = L + R − 1'),
    PT('একই দিক থেকে মাঝে কতজন', 'দেখলেই বুঝবে: দুজনেরই "from the left"', ['b − a − 1'], { q: 'বাঁ থেকে 7 ও 19', steps: ['19 − 7 − 1', '= 11'] }, ['between']),
    PT('দুই দিক থেকে মাঝে (overlap নেই)', 'দেখলেই বুঝবে: একজন বাঁ থেকে, অন্যজন ডান থেকে, L + R < N', ['N − (L + R)'], { q: '50 জনে 12 বাঁ থেকে, 20 ডান থেকে', steps: ['50 − 32', '= 18'] }, ['between']),
    PT('দুই দিক থেকে মাঝে (overlap)', 'দেখলেই বুঝবে: L + R > N', ['অন্যজনের অবস্থান একই দিক থেকে', 'পার্থক্য − 1'], { q: '30 জনে 20 বাঁ থেকে, 18 ডান থেকে', steps: ['দ্বিতীয়জন বাঁ থেকে 13', '20 − 13 − 1 = 6', 'শর্টকাট: 20 + 18 − 30 − 2 = 6'] }, ['overlap'], 'L + R − N − 2', 'N − (L + R) ঋণাত্মক আসবে — তখনই বুঝবে overlap।'),
    PT('ঠিক মাঝের ব্যক্তি', 'দেখলেই বুঝবে: "exactly in the middle"', ['মাঝের অবস্থান (N + 1)/2', 'মাঝের জন k-তম → N = 2k − 1'], { q: 'মাঝের জন 18তম → মোট?', steps: ['2 × 18 − 1', '= 35'] }, ['middle']),
    PT('জায়গা বদল → মোট', 'দেখলেই বুঝবে: "interchange … now X is …"', ['X-এর নতুন = Y-এর পুরোনো', 'সেই জায়গার দুই দিক যোগ − 1'], { q: 'A বাঁ 6, B ডান 10; বদলে A বাঁ 15', steps: ['B-এর জায়গা: বাঁ 15, ডান 10', '15 + 10 − 1 = 24'] }, ['interchange']),
    PT('জায়গা বদল → অন্যজনের নতুন অবস্থান', 'দেখলেই বুঝবে: "what is B\'s new position"', ['মোট বের করো', 'B-এর নতুন = A-এর পুরোনো'], { q: 'আগের উদাহরণে B ডান থেকে নতুন?', steps: ['B বসেছে বাঁ 6-এ', '24 − 6 + 1 = 19'] }, ['interchange3']),
    PT('সরে যাওয়া (shift)', 'দেখলেই বুঝবে: "shifts k places to the right"', ['নতুন অবস্থান ±k', 'একই মুহূর্তের দুই দিক যোগ − 1'], { q: 'বাঁ 9, 5 ঘর ডানে, তখন ডান থেকে 12', steps: ['নতুন বাঁ 14', '14 + 12 − 1 = 25'] }, ['shift']),
    PT('ন্যূনতম সংখ্যা', 'দেখলেই বুঝবে: "minimum number of persons"', ['Case 1: a + k + b', 'Case 2: a + b − k − 2 (বৈধ কি না দেখো)', 'ছোটটা'], { q: 'a = 10, b = 12, k = 3', steps: ['Case 1: 25', 'Case 2: 10 + 12 − 3 − 2 = 17', '17 (B বাঁ থেকে 6 ✓)'] }, ['minrow'], 'Min = a + b − k − 2', 'Case 1-এর উত্তর option-এ থাকে।'),
    PT('পাশ-ফেল সহ ক্লাস', 'দেখলেই বুঝবে: "failed", "did not appear", "among those who passed"', ['পাশ করা = T + B − 1', 'মোট = পাশ + ফেল + অনুপস্থিত'], { q: 'পাশদের মধ্যে 7 ও 26; 4 ফেল, 3 অনুপস্থিত', steps: ['32 পাশ', '32 + 4 + 3 = 39'] }, ['rankclass']),
    PT('"k ranks above" ধরনের র‍্যাঙ্ক', 'দেখলেই বুঝবে: "X is 7 ranks above Y"', ['Y-এর র‍্যাঙ্ক ওপর থেকে', 'ওপরে = বিয়োগ'], { q: '40 জনে Y নিচ থেকে 10, X তার 6 র‍্যাঙ্ক ওপরে', steps: ['Y ওপর থেকে 31', '31 − 6 = 25'] }, ['rankclass']),
    PT('সারি-কলাম', 'দেখলেই বুঝবে: rows and columns, প্রতি সারিতে সমান', ['(সামনে + পিছন − 1) × (বাঁ + ডান − 1)'], { q: 'সামনে 4, পিছন 6; বাঁ 5, ডান 3', steps: ['9 সারি × 7', '= 63'] }, ['grid']),
    PT('শিকল অবস্থান', 'দেখলেই বুঝবে: "B is 5 places right of A, C is 3 left of B"', ['একটা প্রান্ত থেকে সব যোগ-বিয়োগ', 'শেষে N − p + 1'], { q: '40 জনে A বাঁ 10, B তার 7 ডানে, C B-এর 3 বাঁয়ে; C ডান থেকে?', steps: ['C বাঁ থেকে 14', '40 − 14 + 1 = 27'] }, ['chainpos']),
    PT('তুলনা শিকল (লম্বা/ভারী)', 'দেখলেই বুঝবে: taller than / heavier than', ['চিহ্নে লেখো', 'শিকল জোড়ো', 'k-তম পড়ো'], { q: 'P > Q, R > P, Q > S, T < Q কিন্তু T > S — ২য় হালকা?', steps: ['R > P > Q > T > S', '২য় হালকা = T'] }, ['compare']),
    PT('"Only k are heavier than X"', 'দেখলেই বুঝবে: only two/three are … than', ['X-এর স্থান = k + 1', 'বাকি শর্ত বসাও'], { q: '৬ জনে শুধু ২ জন P-এর চেয়ে ভারী', steps: ['P তৃতীয় ভারী', 'P-এর নিচে 3 জন'] }, ['compare3']),
    PT('সময়: আগে/পরে পৌঁছানো', 'দেখলেই বুঝবে: early, late, after X minutes', ['নির্ধারিত সময় = 0', '± যোগ করো'], { q: 'মিটিং 9:30; A 10 মিনিট আগে; B, A-এর 25 মিনিট পরে', steps: ['A 9:20', 'B 9:45', 'B 15 মিনিট দেরিতে'] }, ['timeseq']),
    PT('মনে রাখা তারিখের ছেদ', 'দেখলেই বুঝবে: "after … but before …" দুজনের স্মৃতি', ['প্রত্যেকের পরিসর (প্রান্ত বাদ)', 'ছেদ'], { q: '12-র পরে 17-র আগে; 15-র পরে 19-র আগে', steps: ['13–16 এবং 16–18', 'ছেদ = 16'] }, ['timeseq']),
  ],
  mistakes: [
    'L + R লিখে − 1 ভুলে যাওয়া।',
    'একজনকে বাঁ থেকে আর অন্যজনকে ডান থেকে মেপে সরাসরি বিয়োগ করা।',
    'Overlap না দেখে N − (L + R) লেখা (ঋণাত্মক/ভুল উত্তর)।',
    'Interchange-এ পুরোনো বাঁ অবস্থান আর নতুন ডান অবস্থান যোগ করা।',
    'র‍্যাঙ্কে "ওপরে" মানে বড় সংখ্যা ভাবা।',
    'পাশ-ফেল প্রশ্নে ফেল করা ছাত্রদের র‍্যাঙ্ক গোনায় ধরা।',
    'তুলনায় "shorter than" উল্টো লেখা।',
    'Minimum প্রশ্নে শুধু Case 1 করা।',
  ],
  revise: [
    'Total = L + R − 1।',
    'অন্য দিক = N − k + 1।',
    'একই দিক মাঝে = b − a − 1।',
    'দুই দিক মাঝে = N − L − R (L + R < N)।',
    'Overlap মাঝে = L + R − N − 2।',
    'মাঝের অবস্থান = (N + 1)/2।',
    'Minimum = a + b − k − 2 (বৈধ হলে)।',
    'Interchange: নতুন = অন্যজনের পুরোনো।',
    'Grid = (F + B − 1) × (L + R − 1)।',
    'ক্লাস মোট = পাশ + ফেল + অনুপস্থিত।',
    '"Only k are X-er than P" → P-এর স্থান k + 1।',
  ],
};

export default { id: 'ranking', icon: '🔢', en: 'Order & Ranking', bn: 'ক্রম ও র‍্যাঙ্কিং', color: '#7c3aed', types, lessons, calcs, notes };
