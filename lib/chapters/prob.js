import { ri, pick, gcd, shuffle, fmt as f, mkS } from '../util.js';

const red = (a, b) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };
const F = (a, b) => { const [x, y] = red(a, b); return y === 1 ? String(x) : `${x}/${y}`; };
const C2 = (n) => (n * (n - 1)) / 2;
const C = (n, r) => { if (r < 0 || r > n) return 0; let v = 1; for (let i = 0; i < r; i++) v = (v * (n - i)) / (i + 1); return Math.round(v); };
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const lcm = (a, b) => (a * b) / gcd(a, b);
// Fraction MCQ: answer a/b in lowest terms, typical-mistake fractions first, then nearby fillers.
function pq(o) {
  const ans = F(o.a, o.b), [x, y] = red(o.a, o.b);
  const cand = [...(o.w || []), [y - x, y], [x + 1, y], [x, y + 1], [x - 1, y], [x + 2, y], [x, y + 2], [x + 1, y + 1], [x + 3, y + 5]];
  const wrong = cand.filter(([n, d]) => Number.isInteger(n) && Number.isInteger(d) && n > 0 && n < d).map(([n, d]) => F(n, d)).filter((s) => s !== ans);
  return mkS({ en: o.en, bn: o.bn, steps: [...o.steps, ans === `${o.a}/${o.b}` ? `P = ${ans}` : `P = ${o.a}/${o.b} = ${ans}`], trick: o.trick, ans, wrong });
}
const COL = [['red', 'লাল'], ['green', 'সবুজ'], ['blue', 'নীল'], ['white', 'সাদা'], ['black', 'কালো'], ['yellow', 'হলুদ']];
const bag = (k = 3) => {
  const cols = []; const pool = [...COL];
  while (cols.length < k) cols.push(pool.splice(ri(0, pool.length - 1), 1)[0]);
  const n = cols.map(() => ri(2, 9));
  return { cols, n, N: n.reduce((s, v) => s + v, 0), en: cols.map((c, i) => `${n[i]} ${c[0]}`).join(', ').replace(/, ([^,]*)$/, ' and $1'), bn: cols.map((c, i) => `${n[i]}টি ${c[1]}`).join(', ') };
};
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const RANKS = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'];
const FACE = ['jack', 'queen', 'king'];
const SUITS = [['heart', 'হরতন', 'red'], ['diamond', 'রুইতন', 'red'], ['spade', 'ইস্কাপন', 'black'], ['club', 'চিড়িতন', 'black']];
const A = (x) => (/^(ace|8)/.test(x) ? 'an ' : 'a ') + x;
const deckEn = () => pick(['a well-shuffled pack of 52 playing cards', 'a standard deck of 52 cards', 'an ordinary pack of 52 cards']);
const DAYS = [['Sunday', 'রবিবার'], ['Monday', 'সোমবার'], ['Tuesday', 'মঙ্গলবার'], ['Wednesday', 'বুধবার'], ['Thursday', 'বৃহস্পতিবার'], ['Friday', 'শুক্রবার'], ['Saturday', 'শনিবার']];
const VOW = 'AEIOU';
const counts = (s) => { const m = {}; for (const c of s) m[c] = (m[c] || 0) + 1; return m; };
const multi = (s) => { let d = 1; for (const k of Object.values(counts(s))) d *= fact(k); return fact(s.length) / d; };
const WORDS = ['CHAIR', 'PLANT', 'TIGER', 'BRAIN', 'LOGIC', 'CAMEL', 'MONDAY', 'NUMBER', 'FRIEND', 'MOTHER', 'SUNDAY', 'GARDEN', 'PENCIL', 'ORANGE', 'FATHER', 'WINTER', 'LEADING', 'OPTICAL', 'DAUGHTER', 'EQUATION', 'BANANA', 'APPLE', 'LETTER', 'BALLOON', 'ARRANGE', 'SUCCESS', 'COLLEGE', 'TOMATO', 'SCHOOL', 'COFFEE', 'INDIA', 'MANGO', 'PLANET', 'HOUSE', 'TRIANGLE', 'MOBILE', 'CRICKET', 'ARTICLE', 'OCEAN', 'PIANO'];

const types = [
  {
    id: 'coin', lvl: 1, bn: 'মুদ্রা নিক্ষেপ',
    gen() {
      const n = pick([2, 3, 3, 4, 4, 5]), T = 2 ** n, side = pick([['head', 'হেড', 'H'], ['tail', 'টেল', 'T']]);
      const more = (() => { let s = 0; for (let k = Math.floor(n / 2) + 1; k <= n; k++) s += C(n, k); return s; })();
      const ev = pick([
        ...Array.from({ length: n - 1 }, (_, i) => i + 1).map((k) => [`exactly ${k} ${side[0]}${k > 1 ? 's' : ''}`, `ঠিক ${k}টি ${side[1]}`, C(n, k), `ঠিক ${k}টি ${side[2]}: ${n}টি থেকে ${k}টি বাছা = C(${n}, ${k}) = ${C(n, k)}`, k]),
        [`at least one ${side[0]}`, `অন্তত একটি ${side[1]}`, T - 1, `একটিও ${side[2]} নেই এমন ফল শুধু 1টি; তাই অনুকূল = ${T} − 1 = ${T - 1}`, 1],
        [`at most one ${side[0]}`, `সর্বাধিক একটি ${side[1]}`, 1 + n, `0টি ${side[2]}: 1টি, ঠিক 1টি ${side[2]}: ${n}টি → মোট ${1 + n}`, 1],
        ...(n >= 3 ? [[`at least two ${side[0]}s`, `অন্তত দুটি ${side[1]}`, T - 1 - n, `0টি বা 1টি ${side[2]} = 1 + ${n} = ${n + 1}; অনুকূল = ${T} − ${n + 1} = ${T - 1 - n}`, 2]] : []),
        [`no ${side[0]}`, `একটিও ${side[1]} নয়`, 1, `সব অন্য দিক — মাত্র 1টি ফল`, 0],
        [`more ${side[0]}s than ${side[0] === 'head' ? 'tails' : 'heads'}`, `${side[1]} অন্যটির চেয়ে বেশি`, more, `${side[2]}-এর সংখ্যা ${Math.floor(n / 2) + 1} থেকে ${n}: ${Array.from({ length: n - Math.floor(n / 2) }, (_, i) => `C(${n}, ${Math.floor(n / 2) + 1 + i})`).join(' + ')} = ${more}`, 2],
        [`all ${side[0]}s or all ${side[0] === 'head' ? 'tails' : 'heads'}`, 'সবগুলো একই দিক', 2, `সব H বা সব T → 2টি ফল`, 1],
      ]);
      const tp = ri(0, 2);
      return pq({
        en: [`${n} coins are tossed simultaneously. Find the probability of getting ${ev[0]}.`, `An unbiased coin is tossed ${n} times. What is the probability of getting ${ev[0]}?`, `${n} fair coins are tossed together. The probability of getting ${ev[0]} is:`][tp],
        bn: tp === 1 ? `একটি নিরপেক্ষ মুদ্রা ${n} বার নিক্ষেপ করা হলো। ${ev[1]} পাওয়ার সম্ভাবনা কত?` : `${n}টি মুদ্রা একসাথে নিক্ষেপ করা হলো। ${ev[1]} পাওয়ার সম্ভাবনা কত?`,
        a: ev[2], b: T, w: [[ev[4] || 1, n], [T - ev[2], T], [ev[2], 2 * n], [ev[2] + 1, T]],
        steps: [`প্রতিটি মুদ্রায় 2টি ফল, মোট ফল = 2${'⁰¹²³⁴⁵'[n]} = ${T}`, ev[3]],
        trick: '"অন্তত একটি" = 1 − "একটিও নয়" — এভাবে করলে সবচেয়ে কম গুনতে হয়।',
      });
    },
  },
  {
    id: 'die', lvl: 1, bn: 'একটি ছক্কা',
    gen() {
      const k = ri(2, 5), m = ri(1, 6), a = ri(1, 4), b = ri(a + 1, 6), list = (xs) => xs.join(', ');
      const R = (fn) => [1, 2, 3, 4, 5, 6].filter(fn);
      const ev = pick([
        ['an even number', 'জোড় সংখ্যা', R((x) => x % 2 === 0)], ['an odd number', 'বিজোড় সংখ্যা', R((x) => x % 2)], ['a prime number', 'মৌলিক সংখ্যা', [2, 3, 5]],
        ['a multiple of 3', '3-এর গুণিতক', [3, 6]], ['a factor of 6', '6-এর উৎপাদক', [1, 2, 3, 6]], ['a perfect square', 'পূর্ণবর্গ সংখ্যা', [1, 4]],
        ['a composite number', 'যৌগিক সংখ্যা', [4, 6]], ['a number divisible by 2 or 3', '2 বা 3 দিয়ে বিভাজ্য সংখ্যা', [2, 3, 4, 6]],
        [`a number greater than ${k}`, `${k}-এর চেয়ে বড় সংখ্যা`, R((x) => x > k)], [`a number less than ${k}`, `${k}-এর চেয়ে ছোট সংখ্যা`, R((x) => x < k)],
        [`a number not less than ${k}`, `${k}-এর কম নয় এমন সংখ্যা`, R((x) => x >= k)], [`a number not greater than ${k}`, `${k}-এর বেশি নয় এমন সংখ্যা`, R((x) => x <= k)],
        [`a number other than ${m}`, `${m} ছাড়া অন্য সংখ্যা`, R((x) => x !== m)], [`a number between ${a} and ${b} (both inclusive)`, `${a} থেকে ${b}-এর মধ্যে (দুটোই ধরে) সংখ্যা`, R((x) => x >= a && x <= b)],
        ['a prime or an even number', 'মৌলিক অথবা জোড় সংখ্যা', [2, 3, 4, 5, 6]], ['an even prime number', 'জোড় মৌলিক সংখ্যা', [2]], ['a number which is neither prime nor composite', 'মৌলিকও নয়, যৌগিকও নয় এমন সংখ্যা', [1]],
      ]);
      const fav = ev[2].length;
      return pq({
        en: `${pick(['A die is thrown once.', 'An unbiased die is rolled.', 'A fair six-faced die is tossed once.'])} What is the probability of getting ${ev[0]}?`,
        bn: `একটি ছক্কা একবার নিক্ষেপ করা হলো। ${ev[1]} পাওয়ার সম্ভাবনা কত?`,
        a: fav, b: 6, w: [[6 - fav, 6], [fav, 12], [fav + 1, 6]],
        steps: ['মোট ফল: 1, 2, 3, 4, 5, 6 → 6টি', `অনুকূল ফল: ${list(ev[2])} → ${fav}টি`],
        trick: '1 মৌলিকও নয়, যৌগিকও নয় — এটাই সবচেয়ে বেশি ভুল হয়।',
      });
    },
  },
  {
    id: 'bag', lvl: 1, bn: 'থলি থেকে একটি বল',
    gen() {
      const B = bag(), i = ri(0, 2), j = (i + ri(1, 2)) % 3, v = ri(0, 2);
      const [cen, cbn] = B.cols[i], [den, dbn] = B.cols[j];
      const ev = [
        [`${cen}`, `${cbn}`, B.n[i], `${cbn} বল ${B.n[i]}টি`],
        [`not ${cen}`, `${cbn} নয়`, B.N - B.n[i], `${cbn} নয় = ${B.N} − ${B.n[i]} = ${B.N - B.n[i]}টি`],
        [`either ${cen} or ${den}`, `${cbn} অথবা ${dbn}`, B.n[i] + B.n[j], `${cbn} + ${dbn} = ${B.n[i]} + ${B.n[j]} = ${B.n[i] + B.n[j]}টি`],
      ][v];
      return pq({
        en: `A bag contains ${B.en} balls. One ball is drawn at random. What is the probability that it is ${ev[0]}?`,
        bn: `একটি থলিতে ${B.bn} বল আছে। দৈবভাবে একটি বল তোলা হলো। বলটি ${ev[1]} হওয়ার সম্ভাবনা কত?`,
        a: ev[2], b: B.N, w: [[ev[2], B.N - ev[2]], [B.N - ev[2], B.N], [ev[2], B.N + 1]],
        steps: [`মোট বল = ${B.n.join(' + ')} = ${B.N}`, `অনুকূল: ${ev[3]}`],
        trick: `সম্ভাবনা = অনুকূল ÷ মোট। অনুকূল ÷ প্রতিকূল (${ev[2]}:${B.N - ev[2]}) হলো odds, সম্ভাবনা নয়।`,
      });
    },
  },
  {
    id: 'dice2', lvl: 2, bn: 'দুটি ছক্কা',
    gen() {
      const s = ri(2, 12), g = ri(7, 11), l = ri(3, 7), d = ri(0, 4), m = pick([3, 4, 5, 6]), k = ri(1, 6);
      const PR = pick([4, 6, 12, 8, 3, 18, 2, 24, 10, 36, 9, 16, 5, 20, 15, 30]);
      const ev = pick([
        [`a sum of ${s}`, `যোগফল ${s}`, (x, y) => x + y === s],
        [`a sum greater than or equal to ${g}`, `যোগফল ${g} বা তার বেশি`, (x, y) => x + y >= g],
        [`a sum greater than ${g}`, `যোগফল ${g}-এর বেশি`, (x, y) => x + y > g],
        [`a sum less than or equal to ${l}`, `যোগফল ${l} বা তার কম`, (x, y) => x + y <= l],
        ['a doublet (same number on both dice)', 'দুটোতেই একই সংখ্যা (doublet)', (x, y) => x === y],
        ['a sum which is a prime number', 'মৌলিক যোগফল', (x, y) => PRIMES.includes(x + y)],
        ['a sum which is a perfect square', 'যোগফল পূর্ণবর্গ', (x, y) => [4, 9].includes(x + y)],
        ['an even product', 'জোড় গুণফল', (x, y) => (x * y) % 2 === 0],
        ['an odd sum', 'বিজোড় যোগফল', (x, y) => (x + y) % 2 === 1],
        [`a product equal to ${PR}`, `গুণফল ${PR}`, (x, y) => x * y === PR],
        [`a sum which is a multiple of ${m}`, `যোগফল ${m}-এর গুণিতক`, (x, y) => (x + y) % m === 0],
        [`a difference of ${d} between the two numbers`, `দুই সংখ্যার পার্থক্য ${d}`, (x, y) => Math.abs(x - y) === d],
        ['an even number on both dice', 'দুটোতেই জোড় সংখ্যা', (x, y) => x % 2 === 0 && y % 2 === 0],
        [`at least one ${k}`, `অন্তত একটি ছক্কায় ${k}`, (x, y) => x === k || y === k],
        [`no ${k} on either die`, `কোনো ছক্কাতেই ${k} নয়`, (x, y) => x !== k && y !== k],
        ['a larger number on the first die than on the second', 'প্রথম ছক্কায় দ্বিতীয়টির চেয়ে বড় সংখ্যা', (x, y) => x > y],
      ]);
      const fav = [];
      for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (ev[2](x, y)) fav.push(`(${x},${y})`);
      const n = fav.length;
      if (!n) return pq({ en: `Two dice are thrown simultaneously. Find the probability of getting a sum of 7.`, bn: 'দুটি ছক্কা একসাথে নিক্ষেপ করা হলো। যোগফল 7 পাওয়ার সম্ভাবনা কত?', a: 6, b: 36, w: [[7, 36], [1, 12]], steps: ['মোট ফল = 36', 'অনুকূল: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) → 6টি'], trick: 'যোগফল 7-এর উপায় সবচেয়ে বেশি: 6টি।' });
      return pq({
        en: pick([`Two dice are thrown simultaneously. Find the probability of getting ${ev[0]}.`, `A pair of dice is rolled. What is the probability of getting ${ev[0]}?`]),
        bn: `দুটি ছক্কা একসাথে নিক্ষেপ করা হলো। ${ev[1]} পাওয়ার সম্ভাবনা কত?`,
        a: n, b: 36, w: [[36 - n, 36], [n, 12], [n + 1, 36], [n - 1, 36], [n, 6]],
        steps: ['মোট ফল = 6 × 6 = 36', n <= 10 ? `অনুকূল: ${fav.join(', ')}` : `অনুকূল জোড়া গুনে পাই (প্রতিকূল ${36 - n}টি বাদ দিয়ে)`, `অনুকূল ফল = ${n}টি`],
        trick: '(1,2) আর (2,1) আলাদা ফল — দুটোই গুনতে হবে।',
      });
    },
  },
  {
    id: 'cards', lvl: 2, bn: 'তাসের প্যাকেট (একটি তাস)',
    gen() {
      const R = pick(RANKS), [S, Sb, Sc] = pick(SUITS), col = pick(['red', 'black']), colb = col === 'red' ? 'লাল' : 'কালো';
      const a = ri(2, 8), b = ri(a + 1, 10), F2 = pick(FACE), R3 = pick(RANKS.filter((x) => x !== F2));
      const ev = pick([
        [A(R), `একটি ${R}`, 4, `প্রতিটি suit-এ 1টি ${R} → 4টি`, 1],
        [`a ${col} ${R}`, `একটি ${colb} ${R}`, 2, `${col === 'red' ? 'heart ও diamond' : 'spade ও club'}-এর ${R} → 2টি`, 4],
        [`the ${R} of ${S}s`, `${Sb}-এর (${S}) ${R}`, 1, 'এমন তাস মাত্র 1টি', 4],
        [`a ${S}`, `একটি ${Sb} (${S})`, 13, 'প্রতিটি suit-এ 13টি তাস', 4],
        [`a ${col} card`, `${colb} তাস`, 26, `${col === 'red' ? 'heart 13 + diamond 13' : 'spade 13 + club 13'} = 26`, 13],
        [`either ${A(R)} or a ${S}`, `${R} অথবা ${Sb} (${S})`, 16, `13টি ${S} + 4টি ${R} − 1 (${S}-এর ${R} দুবার গোনা) = 16`, 17],
        [`either a ${col} card or ${A(R)}`, `${colb} তাস অথবা ${R}`, 28, `26টি ${colb} + 4টি ${R} − 2টি ${colb} ${R} = 28`, 30],
        [`neither ${A(R)} nor a ${S}`, `${R}-ও নয়, ${Sb}-ও নয়`, 36, `${R} বা ${S} = 13 + 4 − 1 = 16; বাকি 52 − 16 = 36`, 35],
        [`not ${A(R)}`, `${R} নয় এমন তাস`, 48, `52 − 4 = 48`, 4],
        ['a face card', 'ছবিওয়ালা তাস (face card)', 12, 'J, Q, K — প্রতিটি 4টি → 12 (ace face card নয়)', 16],
        [`a ${col} face card`, `${colb} ছবিওয়ালা তাস`, 6, `দুই ${colb} suit-এর J, Q, K → 6`, 12],
        [`a face card of ${S}s`, `${Sb}-এর ছবিওয়ালা তাস`, 3, `${S}-এর J, Q, K → 3`, 12],
        [`a number card from ${a} to ${b} (both inclusive)`, `${a} থেকে ${b} (দুটোই ধরে) নম্বরের তাস`, 4 * (b - a + 1), `প্রতি suit-এ ${b - a + 1}টি → ${b - a + 1} × 4 = ${4 * (b - a + 1)}`, b - a + 1],
        [`a ${col} card numbered from ${a} to ${b}`, `${a} থেকে ${b} নম্বরের ${colb} তাস`, 2 * (b - a + 1), `দুই ${colb} suit × ${b - a + 1}টি = ${2 * (b - a + 1)}`, 4 * (b - a + 1)],
        [`either a ${col} card or a face card`, `${colb} তাস অথবা ছবিওয়ালা তাস`, 32, `26 + 12 − 6 (${colb} face card) = 32`, 38],
        [`either ${A(F2)} or ${A(R3)}`, `${F2} অথবা ${R3}`, 8, `4টি ${F2} + 4টি ${R3} = 8`, 4],
        ['an honour card (ace, king, queen, jack or 10)', 'honour card (A, K, Q, J, 10)', 20, 'প্রতি suit-এ 5টি → 20', 16],
      ]);
      return pq({
        en: `One card is drawn at random from ${deckEn()}. Find the probability that it is ${ev[0]}.`,
        bn: `ভালোভাবে মেশানো 52টি তাসের প্যাকেট থেকে দৈবভাবে একটি তাস তোলা হলো। তাসটি ${ev[1]} হওয়ার সম্ভাবনা কত?`,
        a: ev[2], b: 52, w: [[ev[4], 52], [52 - ev[2], 52], [ev[2], 26], [ev[2], 13]],
        steps: ['মোট ফল = 52 (4 suit × 13)', `অনুকূল: ${ev[3]}`],
        trick: '"অথবা" প্রশ্নে যে তাস দুই দলেই পড়ে (যেমন লাল king) সেটা একবারই গোনো।',
      });
    },
  },
  {
    id: 'num', lvl: 2, bn: '1 থেকে N-এর মধ্যে সংখ্যা',
    gen() {
      const N = pick([20, 25, 30, 40, 50, 60, 100]), v = ri(0, 3);
      const intro = pick([`A number is chosen at random from 1 to ${N}.`, `Tickets numbered 1 to ${N} are mixed and one is drawn at random.`]);
      const bnI = intro.startsWith('Tickets') ? `1 থেকে ${N} নম্বরের টিকিট মিশিয়ে দৈবভাবে একটি তোলা হলো।` : `1 থেকে ${N} পর্যন্ত সংখ্যা থেকে দৈবভাবে একটি সংখ্যা নেওয়া হলো।`;
      if (v === 0) {
        const [a, b] = pick([[2, 3], [2, 5], [3, 5], [3, 4], [4, 6], [2, 7], [3, 7], [4, 5]]), L = lcm(a, b);
        const na = Math.floor(N / a), nb = Math.floor(N / b), nl = Math.floor(N / L), k = na + nb - nl;
        return pq({
          en: `${intro} Find the probability that the number is divisible by ${a} or ${b}.`,
          bn: `${bnI} সংখ্যাটি ${a} অথবা ${b} দিয়ে বিভাজ্য হওয়ার সম্ভাবনা কত?`,
          a: k, b: N, w: [[na + nb, N], [N - k, N], [nl, N]],
          steps: [`মোট ফল = ${N}`, `${a} দিয়ে বিভাজ্য: ${N} ÷ ${a} → ${na}টি; ${b} দিয়ে: ${nb}টি`, `দুটো দিয়েই (${L} দিয়ে) বিভাজ্য: ${nl}টি — এগুলো দুবার গোনা হয়েছে`, `অনুকূল = ${na} + ${nb} − ${nl} = ${k}`],
          trick: `${a} আর ${b} দুটো দিয়েই ভাগ যায় এমন সংখ্যা (${L}-এর গুণিতক) একবার বাদ দিতে হয়।`,
        });
      }
      if (v === 1) {
        const a = ri(3, 9), k = Math.floor(N / a);
        return pq({
          en: `${intro} What is the probability that it is a multiple of ${a}?`,
          bn: `${bnI} সেটি ${a}-এর গুণিতক হওয়ার সম্ভাবনা কত?`,
          a: k, b: N, w: [[k + 1, N], [N - k, N], [1, a + 1]],
          steps: [`মোট ফল = ${N}`, `${a}-এর গুণিতক: ${a}, ${2 * a}, …, ${k * a} → ${N} ÷ ${a}-এর ভাগফল = ${k}টি`],
          trick: 'গুণিতকের সংখ্যা = N ÷ a-এর পূর্ণ ভাগফল (ভাগশেষ ফেলে দাও)।',
        });
      }
      if (v === 2) {
        const M = pick([20, 25, 30, 40, 50]), ps = PRIMES.filter((p) => p <= M), k = ps.length;
        return pq({
          en: `A number is chosen at random from 1 to ${M}. Find the probability that it is a prime number.`,
          bn: `1 থেকে ${M} পর্যন্ত সংখ্যা থেকে দৈবভাবে একটি সংখ্যা নেওয়া হলো। সংখ্যাটি মৌলিক হওয়ার সম্ভাবনা কত?`,
          a: k, b: M, w: [[k + 1, M], [k - 1, M], [M - k, M]],
          steps: [`মোট ফল = ${M}`, `মৌলিক সংখ্যা: ${ps.join(', ')}`, `অনুকূল = ${k}টি`],
          trick: '1 মৌলিক নয়, 2 একমাত্র জোড় মৌলিক। 1–50-এর মধ্যে মৌলিক 15টি, 1–100-এ 25টি।',
        });
      }
      const k = Math.floor(Math.sqrt(N));
      return pq({
        en: `${intro} Find the probability that the number is a perfect square.`,
        bn: `${bnI} সংখ্যাটি পূর্ণবর্গ হওয়ার সম্ভাবনা কত?`,
        a: k, b: N, w: [[k - 1, N], [k + 1, N], [N - k, N]],
        steps: [`মোট ফল = ${N}`, `পূর্ণবর্গ: ${Array.from({ length: k }, (_, i) => (i + 1) ** 2).join(', ')}`, `অনুকূল = ${k}টি`],
        trick: `1 থেকে N-এ পূর্ণবর্গের সংখ্যা = √N-এর পূর্ণ অংশ = ${k}। 1 নিজেও পূর্ণবর্গ।`,
      });
    },
  },
  {
    id: 'odds', lvl: 1, bn: 'odds থেকে সম্ভাবনা',
    gen() {
      let a, b;
      do { a = ri(1, 9); b = ri(1, 11); } while (a === b || gcd(a, b) !== 1);
      const fav = Math.random() < 0.5, evt = pick([['A wins the race', 'A দৌড়ে জিতবে'], ['it rains tomorrow', 'আগামীকাল বৃষ্টি হবে'], ['team X wins the match', 'দল X ম্যাচ জিতবে'], ['the event E occurs', 'ঘটনা E ঘটবে']]);
      const ans = fav ? a : b;
      return pq({
        en: `If the odds ${fav ? 'in favour of' : 'against'} the event that ${evt[0]} are ${a} : ${b}, find the probability that ${evt[0].replace('wins', 'will win').replace('rains', 'will rain').replace('occurs', 'will occur')}.`,
        bn: `${evt[1]} — এই ঘটনার ${fav ? 'পক্ষে (in favour)' : 'বিপক্ষে (against)'} odds ${a} : ${b}। ঘটনাটি ঘটার সম্ভাবনা কত?`,
        a: ans, b: a + b, w: [[fav ? b : a, a + b], [a, b], [b, a], [ans, a + b + 1]],
        steps: [fav ? `পক্ষে ${a} : ${b} মানে অনুকূল ${a} ভাগ, প্রতিকূল ${b} ভাগ` : `বিপক্ষে ${a} : ${b} মানে প্রতিকূল ${a} ভাগ, অনুকূল ${b} ভাগ`, `মোট ভাগ = ${a} + ${b} = ${a + b}`, `ঘটার সম্ভাবনা = অনুকূল ÷ মোট = ${ans}/${a + b}`],
        trick: '"against" এলে সংখ্যা দুটো উল্টে যায়: অনুকূল হয় দ্বিতীয় সংখ্যাটি।',
      });
    },
  },
  {
    id: 'odds2', lvl: 1, bn: 'সম্ভাবনা থেকে odds',
    gen() {
      let a, b; do { b = ri(3, 20); a = ri(1, b - 1); } while (gcd(a, b) !== 1);
      const fav = Math.random() < 0.5, ctx = pick([['a candidate passes the test', 'একজন প্রার্থী পরীক্ষায় পাস করবে'], ['a team wins', 'একটি দল জিতবে'], ['a machine works properly', 'একটি যন্ত্র ঠিকভাবে চলবে'], ['an event A happens', 'ঘটনা A ঘটবে']]);
      const ans = fav ? `${a} : ${b - a}` : `${b - a} : ${a}`;
      return mkS({
        en: `The probability that ${ctx[0]} is ${a}/${b}. What are the odds ${fav ? 'in favour of' : 'against'} it?`,
        bn: `${ctx[1]} — এর সম্ভাবনা ${a}/${b}। ঘটনাটির ${fav ? 'পক্ষে' : 'বিপক্ষে'} odds কত?`,
        ans, wrong: [fav ? `${b - a} : ${a}` : `${a} : ${b - a}`, `${a} : ${b}`, `${b} : ${a}`, `${b - a} : ${b}`].filter((x) => x !== ans),
        steps: [`P = ${a}/${b} → অনুকূল ${a} ভাগ, মোট ${b} ভাগ`, `প্রতিকূল = ${b} − ${a} = ${b - a} ভাগ`, fav ? `পক্ষে odds = অনুকূল : প্রতিকূল = ${ans}` : `বিপক্ষে odds = প্রতিকূল : অনুকূল = ${ans}`],
        trick: 'odds-এ হর হিসেবে "মোট" নয়, "বাকি অংশ" আসে — a : (b − a)।',
      });
    },
  },
  {
    id: 'leap', lvl: 2, bn: '53টি রবিবার / মাসে 5টি সোমবার',
    gen() {
      const i = ri(0, 6), [D, Db] = DAYS[i], v = ri(0, 4);
      if (v === 0 || v === 1) {
        const leap = v === 0;
        return pq({
          en: `What is the probability that a randomly chosen ${leap ? 'leap year' : 'non-leap year'} has 53 ${D}s?`,
          bn: `দৈবভাবে বাছা একটি ${leap ? 'অধিবর্ষে (leap year)' : 'সাধারণ বছরে (non-leap)'} 53টি ${Db} থাকার সম্ভাবনা কত?`,
          a: leap ? 2 : 1, b: 7, w: [[leap ? 1 : 2, 7], [1, 53], [2, 53], [1, 2]],
          steps: [`${leap ? 366 : 365} দিন = 52 সপ্তাহ + ${leap ? 2 : 1} দিন`, `52 সপ্তাহে প্রতিটি বার 52টি করে`, leap ? `বাড়তি 2 দিন পরপর: (রবি, সোম), (সোম, মঙ্গল), … → 7 রকম; ${Db} আছে 2টিতে` : `বাড়তি 1 দিন 7 রকম হতে পারে; ${Db} হলে 53টি → 1টি`],
          trick: 'অধিবর্ষে বাড়তি 2 দিন → 2/7; সাধারণ বছরে বাড়তি 1 দিন → 1/7।',
        });
      }
      if (v === 2) {
        const gap = ri(1, 3), j = (i + gap) % 7, [E, Eb] = DAYS[j], cons = gap === 1;
        return pq({
          en: `What is the probability that a leap year selected at random contains 53 ${D}s or 53 ${E}s?`,
          bn: `দৈবভাবে বাছা একটি অধিবর্ষে 53টি ${Db} অথবা 53টি ${Eb} থাকার সম্ভাবনা কত?`,
          a: cons ? 3 : 4, b: 7, w: [[cons ? 4 : 3, 7], [2, 7], [1, 7]],
          steps: ['বাড়তি 2 দিনের জোড়া 7 রকম: (রবি, সোম), (সোম, মঙ্গল), …, (শনি, রবি)', `${Db} আছে 2টি জোড়ায়, ${Eb} আছে 2টি জোড়ায়`, cons ? `(${Db}, ${Eb}) জোড়াটি দুবার গোনা — অনুকূল = 2 + 2 − 1 = 3` : 'কোনো জোড়ায় দুটো একসাথে নেই — অনুকূল = 2 + 2 = 4'],
          trick: 'বার দুটো পরপর হলে 3/7, না হলে 4/7।',
        });
      }
      const len = pick([31, 31, 30, 29]);
      const extra = len - 28;
      return pq({
        en: `A month has ${len} days. What is the probability that it has 5 ${D}s?`,
        bn: `একটি মাসে ${len} দিন। মাসটিতে 5টি ${Db} থাকার সম্ভাবনা কত?`,
        a: extra, b: 7, w: [[extra === 3 ? 2 : 3, 7], [1, 5], [extra, 31]],
        steps: [`${len} দিন = 4 সপ্তাহ + ${extra} দিন`, `বাড়তি ${extra} দিন পরপর; শুরুর বার 7 রকম`, `${Db} বাড়তি দিনে পড়ে ${extra}টি ক্ষেত্রে`],
        trick: 'মাসে 5টি নির্দিষ্ট বার: 31 দিনে 3/7, 30 দিনে 2/7, 29 দিনে 1/7।',
      });
    },
  },
  {
    id: 'union', lvl: 2, bn: 'P(A ∪ B), P(A ∩ B) ও বিপরীত ঘটনা',
    gen() {
      const d = pick([12, 15, 20, 24, 30, 36, 40, 60]);
      let a, b, c; do { a = ri(2, d - 2); b = ri(2, d - 2); c = ri(1, Math.min(a, b) - 1); } while (a + b - c >= d || c < 1);
      const u = a + b - c, v = ri(0, 3);
      const S = (n) => F(n, d);
      if (v === 0) return pq({
        en: `If P(A) = ${S(a)}, P(B) = ${S(b)} and P(A ∩ B) = ${S(c)}, find P(A ∪ B).`, bn: `P(A) = ${S(a)}, P(B) = ${S(b)} এবং P(A ∩ B) = ${S(c)} হলে P(A ∪ B) কত?`,
        a: u, b: d, w: [[a + b, d], [a + b + c, d], [d - u, d]],
        steps: ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', `= ${a}/${d} + ${b}/${d} − ${c}/${d}`, `= ${u}/${d}`],
        trick: 'দুই ঘটনার সাধারণ অংশ দুবার যোগ হয় — একবার বাদ দাও।',
      });
      if (v === 1) return pq({
        en: `If P(A) = ${S(a)}, P(B) = ${S(b)} and P(A ∪ B) = ${S(u)}, find P(A ∩ B).`, bn: `P(A) = ${S(a)}, P(B) = ${S(b)} এবং P(A ∪ B) = ${S(u)} হলে P(A ∩ B) কত?`,
        a: c, b: d, w: [[a + b - c + c, d], [u - a, d], [a + b + u - 2 * c, d]],
        steps: ['P(A ∩ B) = P(A) + P(B) − P(A ∪ B)', `= ${a}/${d} + ${b}/${d} − ${u}/${d}`, `= ${c}/${d}`],
        trick: 'একই সূত্র উল্টে ব্যবহার করো।',
      });
      if (v === 2) return pq({
        en: `If P(A) = ${S(a)}, P(B) = ${S(b)} and P(A ∩ B) = ${S(c)}, find the probability that neither A nor B occurs.`, bn: `P(A) = ${S(a)}, P(B) = ${S(b)} এবং P(A ∩ B) = ${S(c)} হলে A ও B কোনোটিই না ঘটার সম্ভাবনা কত?`,
        a: d - u, b: d, w: [[u, d], [d - a - b > 0 ? d - a - b : d - u + 1, d], [c, d]],
        steps: [`P(A ∪ B) = ${a}/${d} + ${b}/${d} − ${c}/${d} = ${u}/${d}`, 'কোনোটিই নয় = 1 − P(A ∪ B)', `= ${d - u}/${d}`],
        trick: '"neither A nor B" = 1 − P(A ∪ B), 1 − P(A) − P(B) নয়।',
      });
      let p1, q1, p2, q2; do { q1 = ri(2, 7); p1 = ri(1, q1 - 1); q2 = ri(2, 7); p2 = ri(1, q2 - 1); } while (gcd(p1, q1) !== 1 || gcd(p2, q2) !== 1);
      const D = q1 * q2, I = p1 * p2, U = p1 * q2 + p2 * q1 - I;
      return pq({
        en: `A and B are independent events with P(A) = ${p1}/${q1} and P(B) = ${p2}/${q2}. Find P(A ∪ B).`, bn: `A ও B স্বাধীন ঘটনা; P(A) = ${p1}/${q1}, P(B) = ${p2}/${q2}। P(A ∪ B) কত?`,
        a: U, b: D, w: [[p1 * q2 + p2 * q1, D], [I, D], [D - U, D]],
        steps: [`স্বাধীন, তাই P(A ∩ B) = ${p1}/${q1} × ${p2}/${q2} = ${I}/${D}`, `P(A ∪ B) = ${p1}/${q1} + ${p2}/${q2} − ${I}/${D}`, `= ${U}/${D}`],
        trick: 'স্বাধীন ঘটনায় P(A ∪ B) = 1 − P(A′)P(B′) — দ্রুত পথ।',
      });
    },
  },
  {
    id: 'sel', lvl: 2, bn: 'দৈব কমিটি / দল: সম্ভাবনা (সমাবেশ দিয়ে)',
    gen() {
      const g = pick([['men', 'women', 'পুরুষ', 'মহিলা'], ['boys', 'girls', 'ছেলে', 'মেয়ে'], ['teachers', 'students', 'শিক্ষক', 'ছাত্র']]);
      const m = ri(3, 8), w = ri(2, 7), r = ri(2, Math.min(4, m + w - 1)), N = m + w, T = C(N, r);
      const v = ri(0, 2);
      if (v === 0) {
        let k; do { k = ri(0, Math.min(r, w)); } while (r - k > m);
        const fav = C(w, k) * C(m, r - k);
        return pq({
          en: `A committee of ${r} is to be chosen at random from ${m} ${g[0]} and ${w} ${g[1]}. Find the probability that it contains exactly ${k} ${g[1]}.`,
          bn: `${m} জন ${g[2]} ও ${w} জন ${g[3]} থেকে দৈবভাবে ${r} জনের কমিটি বাছা হলো। কমিটিতে ঠিক ${k} জন ${g[3]} থাকার সম্ভাবনা কত?`,
          a: fav, b: T, w: [[C(w, k), T], [C(w, k) + C(m, r - k), T], [k, r]],
          steps: [`মোট উপায় = C(${N}, ${r}) = ${T}`, `অনুকূল = C(${w}, ${k}) × C(${m}, ${r - k}) = ${C(w, k)} × ${C(m, r - k)} = ${fav}`],
          trick: 'সম্ভাবনার লব ও হর দুটোই সমাবেশ (C) দিয়ে গোনো।',
        });
      }
      if (v === 1 && C(m, r) > 0) {
        const fav = T - C(m, r);
        return pq({
          en: `${r} persons are chosen at random from a group of ${m} ${g[0]} and ${w} ${g[1]}. Find the probability that at least one of them is from the ${g[1]}.`,
          bn: `${m} জন ${g[2]} ও ${w} জন ${g[3]}-এর দল থেকে দৈবভাবে ${r} জন বাছা হলো। অন্তত একজন ${g[3]} হওয়ার সম্ভাবনা কত?`,
          a: fav, b: T, w: [[C(m, r), T], [w * C(N - 1, r - 1) > T ? 1 : w * C(N - 1, r - 1), T], [w, N]],
          steps: [`মোট = C(${N}, ${r}) = ${T}`, `একজনও ${g[3]} নয় = C(${m}, ${r}) = ${C(m, r)}`, `অনুকূল = ${T} − ${C(m, r)} = ${fav}`],
          trick: '"অন্তত একজন" = 1 − "একজনও নয়"।',
        });
      }
      const fav = C(m, r) + C(w, r);
      if (fav === 0 || v === 1) return types.find((t) => t.id === 'sel').gen();
      return pq({
        en: `${r} persons are selected at random from ${m} ${g[0]} and ${w} ${g[1]}. What is the probability that all of them are of the same category (all ${g[0]} or all ${g[1]})?`,
        bn: `${m} জন ${g[2]} ও ${w} জন ${g[3]} থেকে দৈবভাবে ${r} জন বাছা হলো। সবাই একই দলের (সব ${g[2]} বা সব ${g[3]}) হওয়ার সম্ভাবনা কত?`,
        a: fav, b: T, w: [[C(m, r), T], [C(w, r) || 1, T], [T - fav, T]],
        steps: [`মোট = C(${N}, ${r}) = ${T}`, `সব ${g[2]} = C(${m}, ${r}) = ${C(m, r)}, সব ${g[3]} = C(${w}, ${r}) = ${C(w, r)}`, `অনুকূল = ${fav}`],
        trick: '"অথবা" হলে দুই ক্ষেত্রের উপায় যোগ করো।',
      });
    },
  },
  {
    id: 'replace', lvl: 2, bn: 'ফেরত দিয়ে / না দিয়ে পরপর তোলা',
    gen() {
      const [c1, b1] = pick([['red', 'লাল'], ['white', 'সাদা'], ['green', 'সবুজ']]), [c2, b2] = pick([['blue', 'নীল'], ['black', 'কালো'], ['yellow', 'হলুদ']]);
      const r = ri(2, 9), b = ri(2, 9), N = r + b, w = Math.random() < 0.5, both = Math.random() < 0.5;
      const a = both ? (w ? r * r : r * (r - 1)) : r * b, d = w ? N * N : N * (N - 1);
      return pq({
        en: `A bag contains ${r} ${c1} and ${b} ${c2} balls. Two balls are drawn one after another ${w ? 'with' : 'without'} replacement. Find the probability that ${both ? `both are ${c1}` : `the first is ${c1} and the second is ${c2}`}.`,
        bn: `একটি থলিতে ${r}টি ${b1} ও ${b}টি ${b2} বল আছে। পরপর দুটি বল ${w ? 'প্রথমটি ফেরত দিয়ে' : 'ফেরত না দিয়ে'} তোলা হলো। ${both ? `দুটোই ${b1}` : `প্রথমটি ${b1} ও দ্বিতীয়টি ${b2}`} হওয়ার সম্ভাবনা কত?`,
        a, b: d, w: [[both ? (w ? r * (r - 1) : r * r) : r * b, w ? N * (N - 1) : N * N], [both ? r : r + b, N], [2 * r * b, d]],
        steps: both
          ? [`প্রথমটি ${b1}: ${r}/${N}`, w ? `ফেরত দেওয়ায় দ্বিতীয়বারও ${b1}: ${r}/${N}` : `একটি ${b1} কমে গেল, দ্বিতীয়টি ${b1}: ${r - 1}/${N - 1}`, `গুণ করি: ${r}/${N} × ${w ? r + '/' + N : (r - 1) + '/' + (N - 1)} = ${a}/${d}`]
          : [`প্রথমটি ${b1}: ${r}/${N}`, w ? `ফেরত দেওয়ায় দ্বিতীয়টি ${b2}: ${b}/${N}` : `মোট বল কমে ${N - 1}, দ্বিতীয়টি ${b2}: ${b}/${N - 1}`, `গুণ করি: ${r}/${N} × ${b}/${w ? N : N - 1} = ${a}/${d}`],
        trick: 'ফেরত না দিলে দ্বিতীয়বার মোট বল 1টি কম — হর বদলে যায়।',
      });
    },
  },
  {
    id: 'bag2', lvl: 3, bn: 'থলি থেকে একসাথে দুটি বল',
    gen() {
      const B = bag(ri(2, 3)), i = 0, j = 1, T = C2(B.N), v = ri(0, 3);
      const [ci, cib] = B.cols[i], [cj, cjb] = B.cols[j];
      if (v === 0) return pq({
        en: `A bag contains ${B.en} balls. Two balls are drawn at random. Find the probability that both are ${ci}.`,
        bn: `একটি থলিতে ${B.bn} বল আছে। দৈবভাবে একসাথে দুটি বল তোলা হলো। দুটোই ${cib} হওয়ার সম্ভাবনা কত?`,
        a: C2(B.n[i]), b: T, w: [[B.n[i] * B.n[i], B.N * B.N], [B.n[i], B.N], [2 * C2(B.n[i]), T]],
        steps: [`মোট বল ${B.N}; 2টি বাছার উপায় = ${B.N}C₂ = ${T}`, `${cib} ${B.n[i]}টি থেকে 2টি = ${B.n[i]}C₂ = ${C2(B.n[i])}`],
        trick: 'একসাথে তোলা = ফেরত না দিয়ে তোলা। (r/N)² নিলে ভুল, ওটা ফেরত দিয়ে তোলার উত্তর।',
      });
      if (v === 1) return pq({
        en: `A bag contains ${B.en} balls. Two balls are drawn at random. Find the probability that one is ${ci} and the other is ${cj}.`,
        bn: `একটি থলিতে ${B.bn} বল আছে। দৈবভাবে একসাথে দুটি বল তোলা হলো। একটি ${cib} ও অন্যটি ${cjb} হওয়ার সম্ভাবনা কত?`,
        a: B.n[i] * B.n[j], b: T, w: [[B.n[i] * B.n[j], 2 * T], [B.n[i] + B.n[j], T], [B.n[i] * B.n[j], B.N * B.N]],
        steps: [`2টি বাছার উপায় = ${B.N}C₂ = ${T}`, `${cib} থেকে 1টি ও ${cjb} থেকে 1টি = ${B.n[i]} × ${B.n[j]} = ${B.n[i] * B.n[j]}`],
        trick: 'দুই রঙ থেকে একটি করে = গুণ (এবং)। ক্রম গোনা হয় না, তাই আর 2 দিয়ে গুণ নয়।',
      });
      if (v === 2) {
        const s = B.n.reduce((t, x) => t + C2(x), 0);
        return pq({
          en: `A bag contains ${B.en} balls. Two balls are drawn at random. Find the probability that both are of the same colour.`,
          bn: `একটি থলিতে ${B.bn} বল আছে। দৈবভাবে একসাথে দুটি বল তোলা হলো। দুটো একই রঙের হওয়ার সম্ভাবনা কত?`,
          a: s, b: T, w: [[T - s, T], [s, B.N * B.N], [C2(B.n[0]), T]],
          steps: [`2টি বাছার উপায় = ${B.N}C₂ = ${T}`, `একই রঙ: ${B.n.map((x) => `${x}C₂`).join(' + ')} = ${B.n.map((x) => C2(x)).join(' + ')} = ${s}`],
          trick: 'প্রতিটি রঙের জন্য আলাদা হিসাব করে যোগ করো ("অথবা" = যোগ)।',
        });
      }
      const rest = B.N - B.n[i], s = T - C2(rest);
      return pq({
        en: `A bag contains ${B.en} balls. Two balls are drawn at random. Find the probability that at least one of them is ${ci}.`,
        bn: `একটি থলিতে ${B.bn} বল আছে। দৈবভাবে একসাথে দুটি বল তোলা হলো। অন্তত একটি ${cib} হওয়ার সম্ভাবনা কত?`,
        a: s, b: T, w: [[C2(rest), T], [B.n[i] * rest, T], [B.n[i], B.N]],
        steps: [`2টি বাছার উপায় = ${B.N}C₂ = ${T}`, `একটিও ${cib} নয়: বাকি ${rest}টি থেকে 2টি = ${rest}C₂ = ${C2(rest)}`, `অন্তত একটি ${cib} = ${T} − ${C2(rest)} = ${s}`],
        trick: '"অন্তত একটি" = মোট − "একটিও নয়"।',
      });
    },
  },
  {
    id: 'indep', lvl: 3, bn: 'স্বাধীন ঘটনা: অন্তত একজন',
    gen() {
      let a1, b1, a2, b2;
      do { b1 = ri(2, 8); a1 = ri(1, b1 - 1); b2 = ri(2, 8); a2 = ri(1, b2 - 1); } while (gcd(a1, b1) !== 1 || gcd(a2, b2) !== 1);
      const D = b1 * b2, nn = (b1 - a1) * (b2 - a2), both = a1 * a2, ex = a1 * (b2 - a2) + a2 * (b1 - a1), v = ri(0, 3);
      const ctx = pick([['A can solve a problem', 'B can solve it', 'the problem is solved', 'A-র একটি অঙ্ক সমাধান করতে পারার সম্ভাবনা', 'B-র পারার সম্ভাবনা', 'অঙ্কটি সমাধান হওয়ার'], ['A hits a target', 'B hits it', 'the target is hit', 'A-র লক্ষ্যভেদ করার সম্ভাবনা', 'B-র লক্ষ্যভেদ করার সম্ভাবনা', 'লক্ষ্যভেদ হওয়ার'], ['A will be alive 10 years from now', 'B will be alive 10 years from now', 'at least one of them is alive 10 years from now', 'A-র 10 বছর পরে জীবিত থাকার সম্ভাবনা', 'B-র জীবিত থাকার সম্ভাবনা', 'অন্তত একজনের জীবিত থাকার']]);
      const Q = [
        [ctx[2], ctx[5], D - nn, ['কোনোজন না পারার সম্ভাবনা = (1 − P(A)) × (1 − P(B))', `= ${b1 - a1}/${b1} × ${b2 - a2}/${b2} = ${nn}/${D}`, `অন্তত একজন = 1 − ${nn}/${D} = ${D - nn}/${D}`]],
        ['both succeed', 'দুজনেরই সফল হওয়ার', both, ['দুজনেই = P(A) × P(B)', `= ${a1}/${b1} × ${a2}/${b2} = ${both}/${D}`]],
        ['neither succeeds', 'কারোরই সফল না হওয়ার', nn, ['P(A নয়) = ' + `${b1 - a1}/${b1}, P(B নয়) = ${b2 - a2}/${b2}`, `কেউই নয় = ${b1 - a1}/${b1} × ${b2 - a2}/${b2} = ${nn}/${D}`]],
        ['exactly one of them succeeds', 'ঠিক একজনের সফল হওয়ার', ex, ['ঠিক একজন = P(A)·P(B নয়) + P(A নয়)·P(B)', `= ${a1}/${b1} × ${b2 - a2}/${b2} + ${b1 - a1}/${b1} × ${a2}/${b2}`, `= ${a1 * (b2 - a2)}/${D} + ${a2 * (b1 - a1)}/${D} = ${ex}/${D}`]],
      ][v];
      return pq({
        en: `The probability that ${ctx[0]} is ${a1}/${b1} and the probability that ${ctx[1]} is ${a2}/${b2}. If they act independently, find the probability that ${Q[0]}.`,
        bn: `${ctx[3]} ${a1}/${b1} এবং ${ctx[4]} ${a2}/${b2}। দুজনে স্বাধীন হলে ${Q[1]} সম্ভাবনা কত?`,
        a: Q[2], b: D, w: [[a1 * b2 + a2 * b1, D], [D - nn, D], [both, D], [nn, D], [ex, D]],
        steps: Q[3],
        trick: 'স্বাধীন ঘটনায় "এবং" = গুণ। "অন্তত একজন" = 1 − "কেউই নয়" — সম্ভাবনা যোগ করলে ভুল হয়।',
      });
    },
  },
  {
    id: 'cards2', lvl: 3, bn: 'প্যাকেট থেকে দুটি তাস',
    gen() {
      const T = 1326;
      const [R1, R2] = shuffle(RANKS).slice(0, 2), [S, Sb] = pick(SUITS), col = pick([['red', 'লাল'], ['black', 'কালো']]);
      const ev = pick([
        [`both are ${R1}s`, `দুটোই ${R1}`, 6, `4টি ${R1} থেকে 2টি = ⁴C₂ = 6`, [16, 2704]],
        [`both are ${col[0]}`, `দুটোই ${col[1]}`, 325, `26টি ${col[1]} থেকে 2টি = ²⁶C₂ = 325`, [1, 4]],
        [`both are ${S}s`, `দুটোই ${Sb} (${S})`, 78, `13টি ${S} থেকে 2টি = ¹³C₂ = 78`, [1, 16]],
        ['both are face cards', 'দুটোই ছবিওয়ালা', 66, '12টি face card থেকে 2টি = ¹²C₂ = 66', [144, 2704]],
        [`one is ${A(R1)} and the other is ${A(R2)}`, `একটি ${R1} ও একটি ${R2}`, 16, `4টি ${R1} থেকে 1টি × 4টি ${R2} থেকে 1টি = 16`, [32, 1326]],
        ['one is red and the other is black', 'একটি লাল ও একটি কালো', 676, '26 লাল থেকে 1টি × 26 কালো থেকে 1টি = 676', [1, 4]],
        ['both are of the same colour', 'দুটো একই রঙের', 650, 'দুটো লাল 325 + দুটো কালো 325 = 650', [1, 2]],
        ['both are of the same suit', 'দুটো একই suit-এর', 312, '4 × ¹³C₂ = 4 × 78 = 312', [78, 1326]],
        ['both are of the same rank (denomination)', 'দুটো একই মানের (rank)', 78, '13 × ⁴C₂ = 13 × 6 = 78', [6, 1326]],
        [`at least one is ${A(R1)}`, `অন্তত একটি ${R1}`, 198, `কোনোটিই ${R1} নয় = ⁴⁸C₂ = 1128; অনুকূল = 1326 − 1128 = 198`, [8, 52]],
        [`both are ${R1}s or both are ${R2}s`, `দুটোই ${R1} অথবা দুটোই ${R2}`, 12, `6 + 6 = 12`, [6, 1326]],
        ['one is a face card and the other is a number card (2 to 10)', 'একটি ছবিওয়ালা ও একটি নম্বর-তাস (2–10)', 432, '12 × 36 = 432', [48, 1326]],
      ]);
      return pq({
        en: `Two cards are drawn at random from ${deckEn()}. Find the probability that ${ev[0]}.`,
        bn: `ভালোভাবে মেশানো 52টি তাস থেকে দৈবভাবে একসাথে দুটি তাস তোলা হলো। ${ev[1]} হওয়ার সম্ভাবনা কত?`,
        a: ev[2], b: T, w: [ev[4], [ev[2], 2652], [T - ev[2], T], [ev[2], 2704]],
        steps: ['মোট উপায় = ⁵²C₂ = 52 × 51 ÷ 2 = 1326', `অনুকূল: ${ev[3]}`],
        trick: 'একসাথে দুটি তোলা মানে ফেরত না দিয়ে — হর ⁵²C₂ = 1326, 52 × 52 নয়।',
      });
    },
  },
  {
    id: 'twobag', lvl: 3, bn: 'দুটি থলি: থলি বেছে বল / বল স্থানান্তর',
    gen() {
      const r1 = ri(1, 8), b1 = ri(1, 8), r2 = ri(1, 8), b2 = ri(1, 8), N1 = r1 + b1, N2 = r2 + b2, v = ri(0, 3);
      const [c1, cb1] = pick([['red', 'লাল'], ['white', 'সাদা']]), [c2, cb2] = pick([['black', 'কালো'], ['blue', 'নীল']]);
      const bags = `Bag I contains ${r1} ${c1} and ${b1} ${c2} balls, and Bag II contains ${r2} ${c1} and ${b2} ${c2} balls.`;
      const bagsB = `থলি I-এ ${r1}টি ${cb1} ও ${b1}টি ${cb2} বল, থলি II-তে ${r2}টি ${cb1} ও ${b2}টি ${cb2} বল আছে।`;
      if (v === 0) {
        const a = r1 * N2 + r2 * N1, d = 2 * N1 * N2;
        return pq({
          en: `${bags} One bag is chosen at random and a ball is drawn from it. Find the probability that the ball is ${c1}.`,
          bn: `${bagsB} দৈবভাবে একটি থলি বেছে তা থেকে একটি বল তোলা হলো। বলটি ${cb1} হওয়ার সম্ভাবনা কত?`,
          a, b: d, w: [[r1 + r2, N1 + N2], [r1 * r2, N1 * N2], [a, N1 * N2]],
          steps: ['প্রতিটি থলি বাছার সম্ভাবনা 1/2', `P(${cb1}) = ½ × ${r1}/${N1} + ½ × ${r2}/${N2}`, `= ½ × (${r1 * N2 + r2 * N1}/${N1 * N2})`, `= ${a}/${d}`],
          trick: 'দুই থলির বল একসাথে মিশিয়ে (r₁ + r₂)/(N₁ + N₂) করা ভুল — থলি আগে বাছা হয়।',
        });
      }
      if (v === 1) {
        const same = Math.random() < 0.5, a = same ? r1 * r2 + b1 * b2 : r1 * b2 + b1 * r2, d = N1 * N2;
        return pq({
          en: `${bags} One ball is drawn from each bag. Find the probability that the two balls are ${same ? 'of the same colour' : 'of different colours'}.`,
          bn: `${bagsB} প্রতিটি থলি থেকে একটি করে বল তোলা হলো। বল দুটি ${same ? 'একই রঙের' : 'আলাদা রঙের'} হওয়ার সম্ভাবনা কত?`,
          a, b: d, w: [[d - a, d], [r1 * r2, d], [same ? r1 + r2 : r1 + b2, N1 + N2]],
          steps: [`মোট জোড়া = ${N1} × ${N2} = ${d}`, same ? `দুটোই ${cb1}: ${r1} × ${r2} = ${r1 * r2}; দুটোই ${cb2}: ${b1} × ${b2} = ${b1 * b2}` : `I থেকে ${cb1}, II থেকে ${cb2}: ${r1} × ${b2} = ${r1 * b2}; I থেকে ${cb2}, II থেকে ${cb1}: ${b1} × ${r2} = ${b1 * r2}`, `অনুকূল = ${a}`],
          trick: 'দুই থলি স্বাধীন — প্রতিটি রঙ-জোড়া গুণ করে, তারপর ক্ষেত্রগুলো যোগ।',
        });
      }
      if (v === 2) {
        const a = r1 * (r2 + 1) + b1 * r2, d = N1 * (N2 + 1);
        return pq({
          en: `${bags} One ball is transferred at random from Bag I to Bag II, and then a ball is drawn from Bag II. Find the probability that it is ${c1}.`,
          bn: `${bagsB} থলি I থেকে দৈবভাবে একটি বল থলি II-তে রাখা হলো, তারপর থলি II থেকে একটি বল তোলা হলো। বলটি ${cb1} হওয়ার সম্ভাবনা কত?`,
          a, b: d, w: [[r2, N2], [r2 + 1, N2 + 1], [r1 * r2, d]],
          steps: [`${cb1} স্থানান্তর (${r1}/${N1}): থলি II-তে ${r2 + 1}/${N2 + 1}`, `${cb2} স্থানান্তর (${b1}/${N1}): থলি II-তে ${r2}/${N2 + 1}`, `P = ${r1}/${N1} × ${r2 + 1}/${N2 + 1} + ${b1}/${N1} × ${r2}/${N2 + 1}`, `= (${r1 * (r2 + 1)} + ${b1 * r2})/${d}`],
          trick: 'স্থানান্তরের পর থলি II-তে মোট বল 1টি বাড়ে — দুই ক্ষেত্র আলাদা করে যোগ।',
        });
      }
      const a = r1 * r2, d = N1 * N2;
      return pq({
        en: `${bags} One ball is drawn from each bag. Find the probability that both balls are ${c1}.`,
        bn: `${bagsB} প্রতিটি থলি থেকে একটি করে বল তোলা হলো। দুটোই ${cb1} হওয়ার সম্ভাবনা কত?`,
        a, b: d, w: [[r1 + r2, N1 + N2], [r1 * r2, 2 * d], [r1 + r2, d]],
        steps: [`থলি I থেকে ${cb1}: ${r1}/${N1}`, `থলি II থেকে ${cb1}: ${r2}/${N2}`, `দুটোই = ${r1}/${N1} × ${r2}/${N2} = ${a}/${d}`],
        trick: 'আলাদা থলি থেকে তোলা স্বাধীন ঘটনা — সম্ভাবনা গুণ।',
      });
    },
  },
  {
    id: 'cond', lvl: 3, bn: 'শর্তসাপেক্ষ সম্ভাবনা (given that…)',
    gen() {
      const v = ri(0, 4);
      if (v <= 2) {
        const s = ri(4, 10), k = ri(1, 6), g = ri(8, 11);
        const A = pick([
          [`the sum is ${s}`, `যোগফল ${s}`, (x, y) => x + y === s], [`the sum is at least ${g}`, `যোগফল অন্তত ${g}`, (x, y) => x + y >= g],
          [`the first die shows ${k}`, `প্রথম ছক্কায় ${k}`, (x) => x === k], ['the two numbers are different', 'দুটো সংখ্যা আলাদা', (x, y) => x !== y],
          ['the sum is even', 'যোগফল জোড়', (x, y) => (x + y) % 2 === 0], [`at least one die shows ${k}`, `অন্তত একটি ছক্কায় ${k}`, (x, y) => x === k || y === k],
        ]);
        const k2 = ri(1, 6), s2 = ri(4, 10);
        const B = pick([
          ['it is a doublet', 'doublet (দুটো একই)', (x, y) => x === y], [`at least one die shows ${k2}`, `অন্তত একটি ছক্কায় ${k2}`, (x, y) => x === k2 || y === k2],
          ['the product is even', 'গুণফল জোড়', (x, y) => (x * y) % 2 === 0], [`the sum is ${s2}`, `যোগফল ${s2}`, (x, y) => x + y === s2],
          ['both numbers are odd', 'দুটোই বিজোড়', (x, y) => x % 2 === 1 && y % 2 === 1], ['the first number is larger', 'প্রথম সংখ্যাটি বড়', (x, y) => x > y],
        ]);
        const As = [], ABs = [];
        for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (A[2](x, y)) { As.push(`(${x},${y})`); if (B[2](x, y)) ABs.push(`(${x},${y})`); }
        if (!ABs.length || ABs.length === As.length) return types.find((t) => t.id === 'cond').gen();
        return pq({
          en: `Two dice are thrown. Given that ${A[0]}, find the probability that ${B[0]}.`,
          bn: `দুটি ছক্কা নিক্ষেপ করা হলো। জানা আছে ${A[1]}। তাহলে ${B[1]} হওয়ার সম্ভাবনা কত?`,
          a: ABs.length, b: As.length, w: [[ABs.length, 36], [As.length, 36], [As.length - ABs.length, As.length]],
          steps: [`শর্ত (${A[1]}) মেনে ফল: ${As.length <= 12 ? As.join(', ') + ' → ' : ''}${As.length}টি — এটাই নতুন নমুনা ক্ষেত্র`, `এর মধ্যে ${B[1]}: ${ABs.length <= 12 ? ABs.join(', ') + ' → ' : ''}${ABs.length}টি`, `P(B | A) = n(A ∩ B)/n(A) = ${ABs.length}/${As.length}`],
          trick: 'শর্ত দেওয়া থাকলে হর 36 নয় — শুধু শর্ত মানা ফলগুলো গোনো।',
        });
      }
      if (v === 3) {
        const R = pick(RANKS), [S, Sb, Sc] = pick(SUITS), F2 = pick(FACE);
        const q = pick([
          [`the card drawn is ${Sc}`, `তাসটি ${Sc === 'red' ? 'লাল' : 'কালো'}`, 26, A(R), `${R}`, 2],
          ['the card drawn is a face card', 'তাসটি ছবিওয়ালা', 12, A(F2), `${F2}`, 4],
          [`the card drawn is a ${S}`, `তাসটি ${Sb} (${S})`, 13, 'a face card', 'ছবিওয়ালা', 3],
          [`the card drawn is ${A(R)}`, `তাসটি ${R}`, 4, `${Sc}`, Sc === 'red' ? 'লাল' : 'কালো', 2],
          ['the card drawn is a face card', 'তাসটি ছবিওয়ালা', 12, `${Sc}`, Sc === 'red' ? 'লাল' : 'কালো', 6],
        ]);
        return pq({
          en: `A card is drawn from a pack of 52 cards. Given that ${q[0]}, what is the probability that it is ${q[3]}?`,
          bn: `52টি তাস থেকে একটি তাস তোলা হলো। জানা আছে ${q[1]}। তাসটি ${q[4]} হওয়ার সম্ভাবনা কত?`,
          a: q[5], b: q[2], w: [[q[5], 52], [q[2], 52], [1, 4]],
          steps: [`শর্ত মেনে তাস = ${q[2]}টি (নতুন নমুনা ক্ষেত্র)`, `এর মধ্যে ${q[4]} = ${q[5]}টি`],
          trick: 'শর্তসাপেক্ষ সম্ভাবনা = (দুটোই) ÷ (শর্ত)।',
        });
      }
      const q = pick([
        ['A family has two children. Given that at least one of them is a boy, what is the probability that both are boys?', 'একটি পরিবারে দুটি সন্তান। অন্তত একজন ছেলে জানা থাকলে দুজনেই ছেলে হওয়ার সম্ভাবনা কত?', 1, 3, ['সম্ভাব্য: BB, BG, GB, GG', 'শর্ত "অন্তত একজন ছেলে": BB, BG, GB → 3টি', 'দুজনেই ছেলে: BB → 1টি']],
        ['A family has two children. Given that the elder child is a girl, what is the probability that both are girls?', 'একটি পরিবারে দুটি সন্তান। বড়টি মেয়ে জানা থাকলে দুজনেই মেয়ে হওয়ার সম্ভাবনা কত?', 1, 2, ['শর্ত মেনে: GB, GG → 2টি (বড় আগে লেখা)', 'দুজনেই মেয়ে: GG → 1টি']],
        ['A family has three children. Given that at least one is a girl, what is the probability that all three are girls?', 'একটি পরিবারে তিনটি সন্তান। অন্তত একজন মেয়ে জানা থাকলে তিনজনই মেয়ে হওয়ার সম্ভাবনা কত?', 1, 7, ['মোট 8টি ক্রম; "অন্তত একজন মেয়ে" = 8 − 1 (BBB) = 7', 'তিনজনই মেয়ে: GGG → 1টি']],
        ['A family has three children. Given that at least two are boys, what is the probability that all three are boys?', 'একটি পরিবারে তিনটি সন্তান। অন্তত দুজন ছেলে জানা থাকলে তিনজনই ছেলে হওয়ার সম্ভাবনা কত?', 1, 4, ['অন্তত দুজন ছেলে: BBG, BGB, GBB, BBB → 4টি', 'তিনজনই ছেলে: 1টি']],
        ['A coin is tossed three times. Given that the first toss is a head, what is the probability of getting at least two heads?', 'একটি মুদ্রা তিনবার নিক্ষেপ করা হলো। প্রথমবার হেড জানা থাকলে অন্তত দুটি হেড পাওয়ার সম্ভাবনা কত?', 3, 4, ['শর্ত মেনে: HHH, HHT, HTH, HTT → 4টি', 'অন্তত দুটি হেড: HHH, HHT, HTH → 3টি']],
      ]);
      return pq({ en: q[0], bn: q[1], a: q[2], b: q[3], w: [[1, 4], [1, 2], [1, 8], [3, 8]], steps: q[4], trick: 'শর্তটা নমুনা ক্ষেত্র ছোট করে দেয় — আগে শর্ত মানা ফলগুলো লেখো।' });
    },
  },
  {
    id: 'wordp', lvl: 3, bn: 'শব্দের অক্ষর দৈবভাবে সাজালে সম্ভাবনা',
    gen() {
      const v = ri(0, 2);
      let w, vs, cs; do { w = pick(WORDS); vs = [...w].filter((c) => VOW.includes(c)).join(''); cs = [...w].filter((c) => !VOW.includes(c)).join(''); } while (vs.length < 2 || cs.length < 2);
      if (v === 0) {
        const n = vs.length;
        return pq({
          en: `A letter is chosen at random from the word '${w}'. What is the probability that it is a vowel?`,
          bn: `'${w}' শব্দ থেকে দৈবভাবে একটি অক্ষর নেওয়া হলো। সেটি স্বরবর্ণ হওয়ার সম্ভাবনা কত?`,
          a: n, b: w.length, w: [[w.length - n, w.length], [new Set(vs).size, 26], [5, 26]],
          steps: [`মোট অক্ষর = ${w.length}টি`, `স্বরবর্ণ: ${[...vs].join(', ')} → ${n}টি`],
          trick: 'শব্দে একই অক্ষর দুবার থাকলে দুবারই গোনো — শব্দের অক্ষর-স্থান থেকে বাছাই।',
        });
      }
      const tot = multi(w), tog = multi(cs + '*') * multi(vs);
      if (v === 1) return pq({
        en: `The letters of the word '${w}' are arranged at random. Find the probability that all the vowels come together.`,
        bn: `'${w}' শব্দের অক্ষরগুলো দৈবভাবে সাজানো হলো। সব স্বরবর্ণ একসাথে থাকার সম্ভাবনা কত?`,
        a: tog, b: tot, w: [[tot - tog, tot], [vs.length, w.length], [1, vs.length + 1]],
        steps: [`মোট সাজানো = ${f(tot)}`, `স্বরবর্ণ (${vs}) একটি বাক্স: ${cs.length + 1}টি একক → ${f(multi(cs + '*'))}; ভেতরে ${f(multi(vs))}`, `অনুকূল = ${f(tog)}`],
        trick: 'অনুকূল ও মোট দুটোই বিন্যাস দিয়ে গোনো; পুনরাবৃত্ত অক্ষর থাকলে ভাগ করতে ভুলো না।',
      });
      const L = pick([...new Set(w)]), k = counts(w)[L];
      return pq({
        en: `The letters of the word '${w}' are arranged at random. What is the probability that the arrangement begins with ${L}?`,
        bn: `'${w}' শব্দের অক্ষরগুলো দৈবভাবে সাজানো হলো। সাজানোটি ${L} দিয়ে শুরু হওয়ার সম্ভাবনা কত?`,
        a: k, b: w.length, w: [[1, w.length - 1], [1, fact(Math.min(w.length, 5))], [k, w.length + 1]],
        steps: [`প্রথম ঘরে যেকোনো অক্ষর সমান সম্ভাবনায় বসে`, `${L} আছে ${k}টি, মোট অক্ষর ${w.length}টি`],
        trick: 'পুরো সাজানো গোনার দরকার নেই — প্রথম ঘরে কী বসবে শুধু সেটাই দেখো।',
      });
    },
  },
  {
    id: 'three', lvl: 3, bn: 'তিনজন স্বাধীনভাবে (অন্তত একজন / ঠিক দুজন)',
    gen() {
      const fr = () => { let a, b; do { b = ri(2, 6); a = ri(1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; };
      const [[a1, b1], [a2, b2], [a3, b3]] = [fr(), fr(), fr()];
      const D = b1 * b2 * b3, q1 = b1 - a1, q2 = b2 - a2, q3 = b3 - a3;
      const none = q1 * q2 * q3, all = a1 * a2 * a3, two = a1 * a2 * q3 + a1 * q2 * a3 + q1 * a2 * a3, one = a1 * q2 * q3 + q1 * a2 * q3 + q1 * q2 * a3;
      const ask = pick(['atl', 'atl', 'two', 'one', 'all']);
      const val = { atl: D - none, two, one, all }[ask];
      const ctx = pick([['A, B and C can solve a problem with probabilities', 'A, B ও C-এর একটি অঙ্ক সমাধান করার সম্ভাবনা', 'the problem is solved', 'অঙ্কটি সমাধান হওয়ার'], ['Three shooters A, B and C hit a target with probabilities', 'তিনজন শুটার A, B ও C-এর লক্ষ্যভেদের সম্ভাবনা', 'the target is hit', 'লক্ষ্যভেদ হওয়ার']]);
      const qe = { atl: ctx[2], two: 'exactly two of them succeed', one: 'exactly one of them succeeds', all: 'all three succeed' }[ask];
      const qb = { atl: ctx[3], two: 'ঠিক দুজনের সফল হওয়ার', one: 'ঠিক একজনের সফল হওয়ার', all: 'তিনজনেরই সফল হওয়ার' }[ask];
      const steps = { atl: [`কেউই না = ${q1}/${b1} × ${q2}/${b2} × ${q3}/${b3} = ${none}/${D}`, `অন্তত একজন = 1 − ${none}/${D} = ${D - none}/${D}`], two: ['ঠিক দুজন = P(A)P(B)P(C′) + P(A)P(B′)P(C) + P(A′)P(B)P(C)', `= (${a1 * a2 * q3} + ${a1 * q2 * a3} + ${q1 * a2 * a3})/${D} = ${two}/${D}`], one: ['ঠিক একজন = P(A)P(B′)P(C′) + P(A′)P(B)P(C′) + P(A′)P(B′)P(C)', `= (${a1 * q2 * q3} + ${q1 * a2 * q3} + ${q1 * q2 * a3})/${D} = ${one}/${D}`], all: ['তিনজনই = P(A)P(B)P(C)', `= ${a1}/${b1} × ${a2}/${b2} × ${a3}/${b3} = ${all}/${D}`] }[ask];
      if (val <= 0 || val >= D) return types.find((t) => t.id === 'three').gen();
      return pq({
        en: `${ctx[0]} ${a1}/${b1}, ${a2}/${b2} and ${a3}/${b3} respectively. If they try independently, find the probability that ${qe}.`,
        bn: `${ctx[1]} যথাক্রমে ${a1}/${b1}, ${a2}/${b2} ও ${a3}/${b3}। তিনজন স্বাধীনভাবে চেষ্টা করলে ${qb} সম্ভাবনা কত?`,
        a: val, b: D, w: [[none, D], [all, D], [two, D], [one, D], [D - none, D]].filter(([x]) => x !== val),
        steps,
        trick: 'প্রতিটি "না পারা" = 1 − p। অন্তত একজন = 1 − (সবার না পারার গুণফল)।',
      });
    },
  },
  {
    id: 'binom', lvl: 3, bn: 'বারবার চেষ্টা: n বারে ঠিক k বার / অন্তত একবার',
    gen() {
      let a, b; do { b = ri(2, 6); a = ri(1, b - 1); } while (gcd(a, b) !== 1);
      const n = ri(2, b <= 4 ? 4 : 3), q = b - a, D = b ** n;
      const atl = Math.random() < 0.35, k = ri(1, n - 1);
      const ctx = pick([
        [`A person can hit a target ${a === 1 ? 'once' : `${a} times`} in ${b} shots. If he fires ${n} shots`, `একজন ব্যক্তি ${b}টি গুলির মধ্যে ${a}টিতে লক্ষ্যভেদ করে। সে ${n}টি গুলি ছুড়লে`, 'hit', 'লক্ষ্যভেদ'],
        [`The probability that a bulb is defective is ${a}/${b}. If ${n} bulbs are tested independently`, `একটি বাল্ব খারাপ হওয়ার সম্ভাবনা ${a}/${b}। ${n}টি বাল্ব স্বাধীনভাবে পরীক্ষা করলে`, 'defective bulb', 'খারাপ বাল্ব'],
        [`A student answers a question correctly with probability ${a}/${b}. If he attempts ${n} questions independently`, `একজন ছাত্রের একটি প্রশ্নের সঠিক উত্তর দেওয়ার সম্ভাবনা ${a}/${b}। সে স্বাধীনভাবে ${n}টি প্রশ্নের উত্তর দিলে`, 'correct answer', 'সঠিক উত্তর'],
      ]);
      if (atl) {
        const fav = D - q ** n;
        return pq({
          en: `${ctx[0]}, find the probability of at least one ${ctx[2]}.`,
          bn: `${ctx[1]} অন্তত একটি ${ctx[3]} হওয়ার সম্ভাবনা কত?`,
          a: fav, b: D, w: [[q ** n, D], [n * a, D], [a ** n, D]],
          steps: [`একবারে সফল p = ${a}/${b}, ব্যর্থ q = ${q}/${b}`, `একবারও নয় = q${'⁰¹²³⁴'[n]} = ${q ** n}/${D}`, `অন্তত একবার = 1 − ${q ** n}/${D} = ${fav}/${D}`],
          trick: 'অন্তত একবার = 1 − qⁿ — সব ক্ষেত্র আলাদা গোনার দরকার নেই।',
        });
      }
      const ways = C(n, k), fav = ways * a ** k * q ** (n - k);
      return pq({
        en: `${ctx[0]}, find the probability of exactly ${k} ${ctx[2]}${k > 1 ? 's' : ''}.`,
        bn: `${ctx[1]} ঠিক ${k}টি ${ctx[3]} হওয়ার সম্ভাবনা কত?`,
        a: fav, b: D, w: [[a ** k * q ** (n - k), D], [ways * a ** k, D], [k, n]],
        steps: [`একবারে p = ${a}/${b}, q = ${q}/${b}`, `ঠিক ${k} বার = C(${n}, ${k}) × p${'⁰¹²³⁴'[k]} × q${'⁰¹²³⁴'[n - k]}`, `= ${ways} × ${a ** k} × ${q ** (n - k)} / ${D} = ${fav}/${D}`],
        trick: 'কোন কোন চেষ্টায় সফল সেটা C(n, k) রকমে বাছা যায় — এটা গুণ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'dice3', lvl: 2, bn: 'তিনটি ছক্কা',
    gen() {
      const s = ri(4, 17), k = ri(1, 6), t = ri(5, 9), m = pick([3, 4, 5, 6]);
      const ev = pick([
        [`at least one ${k}`, `অন্তত একটিতে ${k}`, (x, y, z) => x === k || y === k || z === k, `216 − (${k} নেই) 5³ = 216 − 125 = 91টি`],
        [`a total less than ${t}`, `যোগফল ${t}-এর কম`, (x, y, z) => x + y + z < t, `যোগফল 3 থেকে ${t - 1} পর্যন্ত সব ক্রমযুক্ত ফল গুনে`],
        [`a total which is a multiple of ${m}`, `যোগফল ${m}-এর গুণিতক`, (x, y, z) => (x + y + z) % m === 0, `যোগফল ${m}, ${2 * m}, … হয় এমন ক্রমযুক্ত ফল গুনে`],
        ['exactly two dice showing the same number', 'ঠিক দুটিতে একই সংখ্যা', (x, y, z) => (x === y) + (y === z) + (x === z) === 1, 'কোন দুটি একই: 3 রকম × সংখ্যা 6 × তৃতীয়টি 5 = 90টি'],
        ['the same number on all three dice', 'তিনটিতেই একই সংখ্যা', (x, y, z) => x === y && y === z, '(1,1,1), (2,2,2), …, (6,6,6) → 6টি'],
        ['different numbers on all three dice', 'তিনটিতে আলাদা সংখ্যা', (x, y, z) => x !== y && y !== z && x !== z, '6 × 5 × 4 = 120টি'],
        [`a total of ${s}`, `যোগফল ${s}`, (x, y, z) => x + y + z === s, `x + y + z = ${s}-এর ক্রমযুক্ত সমাধান গুনে`],
        ['a total of at least 16', 'যোগফল অন্তত 16', (x, y, z) => x + y + z >= 16, '16: (4,6,6)-এর 3 + (5,5,6)-এর 3 = 6; 17: 3; 18: 1 → 10টি'],
        ['an even number on each die', 'প্রতিটিতে জোড় সংখ্যা', (x, y, z) => x % 2 === 0 && y % 2 === 0 && z % 2 === 0, '3 × 3 × 3 = 27টি'],
        ['at least one six', 'অন্তত একটি 6', (x, y, z) => x === 6 || y === 6 || z === 6, '216 − 5³ = 216 − 125 = 91টি'],
        ['an odd product', 'বিজোড় গুণফল', (x, y, z) => (x * y * z) % 2 === 1, 'তিনটিই বিজোড়: 3³ = 27টি'],
      ]);
      let n = 0;
      for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) for (let z = 1; z <= 6; z++) if (ev[2](x, y, z)) n++;
      return pq({
        en: pick([`Three dice are thrown together. Find the probability of getting ${ev[0]}.`, `Three unbiased dice are rolled simultaneously. What is the probability of ${ev[0]}?`]),
        bn: `তিনটি ছক্কা একসাথে নিক্ষেপ করা হলো। ${ev[1]} পাওয়ার সম্ভাবনা কত?`,
        a: n, b: 216, w: [[n, 36], [216 - n, 216], [n + 1, 216], [n, 18]],
        steps: ['মোট ফল = 6 × 6 × 6 = 216', `অনুকূল: ${ev[3]}`, `অনুকূল ফল = ${n}টি`],
        trick: 'তিনটি ছক্কায় মোট 216; "একই সংখ্যা" মাত্র 6টি → 1/36।',
      });
    },
  },
  {
    id: 'truth', lvl: 3, bn: 'সত্য বলা: দুজনের মত মেলে / না মেলে',
    gen() {
      const fr = () => { let a, b; do { b = ri(3, 9); a = ri(1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; };
      let p1, p2; do { p1 = fr(); p2 = fr(); } while (p1[1] === p2[1] && p1[0] === p2[0]);
      const [a1, b1] = p1, [a2, b2] = p2, D = b1 * b2, q1 = b1 - a1, q2 = b2 - a2;
      const contra = a1 * q2 + q1 * a2, agree = a1 * a2 + q1 * q2, askC = Math.random() < 0.6;
      const val = askC ? contra : agree;
      const pctx = pick([['A', 'B'], ['Ram', 'Shyam'], ['Amit', 'Bimal']]);
      return pq({
        en: `${pctx[0]} speaks the truth in ${a1} out of ${b1} cases and ${pctx[1]} in ${a2} out of ${b2} cases. In what fraction of cases are they likely to ${askC ? 'contradict each other' : 'agree with each other'} in stating the same fact?`,
        bn: `${pctx[0]} ${b1}টির মধ্যে ${a1}টি ক্ষেত্রে এবং ${pctx[1]} ${b2}টির মধ্যে ${a2}টি ক্ষেত্রে সত্য বলে। একই ঘটনা বলতে গিয়ে তাদের ${askC ? 'মত না মেলার (contradict)' : 'মত মেলার (agree)'} সম্ভাবনা কত?`,
        a: val, b: D, w: [[askC ? agree : contra, D], [a1 * q2, D], [a1 * a2, D]],
        steps: [`${pctx[0]}: সত্য ${a1}/${b1}, মিথ্যা ${q1}/${b1}; ${pctx[1]}: সত্য ${a2}/${b2}, মিথ্যা ${q2}/${b2}`, askC ? `মত না মেলা = একজন সত্য, অন্যজন মিথ্যা = (${a1}/${b1})(${q2}/${b2}) + (${q1}/${b1})(${a2}/${b2})` : `মত মেলা = দুজনেই সত্য বা দুজনেই মিথ্যা = (${a1}/${b1})(${a2}/${b2}) + (${q1}/${b1})(${q2}/${b2})`, `= (${askC ? `${a1 * q2} + ${q1 * a2}` : `${a1 * a2} + ${q1 * q2}`})/${D} = ${val}/${D}`],
        trick: 'মত মেলে + মত মেলে না = 1 — একটা বের করলে অন্যটা 1 থেকে বিয়োগ।',
      });
    },
  },
];

const FIG_DICE = (() => {
  let cells = '';
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) {
    const hit = x + y === 7;
    cells += `<rect x="${40 + (y - 1) * 52}" y="${22 + (x - 1) * 26}" width="50" height="24" rx="3" fill="${hit ? 'var(--c)' : 'none'}" fill-opacity="${hit ? 0.25 : 0}" stroke="currentColor" stroke-opacity="0.4"/><text x="${65 + (y - 1) * 52}" y="${39 + (x - 1) * 26}" text-anchor="middle" font-size="12" fill="currentColor">${x},${y}</text>`;
  }
  const head = Array.from({ length: 6 }, (_, i) => `<text x="${65 + i * 52}" y="15" text-anchor="middle" font-size="12" fill="currentColor">${i + 1}</text><text x="25" y="${39 + i * 26}" text-anchor="middle" font-size="12" fill="currentColor">${i + 1}</text>`).join('');
  return `<svg viewBox="0 0 360 185" role="img" aria-label="দুটি ছক্কার 36টি ফলের ছক; যোগফল 7-এর 6টি ঘর রঙিন">${head}${cells}</svg>`;
})();

const lessons = [
  {
    t: 'সম্ভাবনা কী?', lvl: 1, drill: ['coin', 'die', 'num'],
    points: [
      'পরীক্ষার (experiment) প্রতিটি সম্ভাব্য ফলকে বলে outcome; সব ফলের সেট = নমুনা ক্ষেত্র (sample space)।',
      'সম্ভাবনা = অনুকূল ফলের সংখ্যা ÷ মোট ফলের সংখ্যা (সব ফল সমান সম্ভাব্য হলে)।',
      'সম্ভাবনা সবসময় 0 থেকে 1-এর মধ্যে। অসম্ভব ঘটনা = 0, নিশ্চিত ঘটনা = 1।',
      'P(ঘটবে না) = 1 − P(ঘটবে)।',
      '1 থেকে N-এ k-এর গুণিতক N ÷ k-এর পূর্ণ ভাগফল; 1–100-এ মৌলিক 25টি।',
    ],
    formula: ['P(E) = n(E) ÷ n(S)', "P(E') = 1 − P(E)"],
    exs: [
      { q: 'একটি ছক্কায় 4-এর বেশি পড়ার সম্ভাবনা?', steps: ['মোট ফল 6', 'অনুকূল: 5, 6 → 2টি', 'P = 2/6 = 1/3'] },
      { q: '1 থেকে 30-এর মধ্যে একটি সংখ্যা 3 বা 5 দিয়ে বিভাজ্য হওয়ার সম্ভাবনা?', steps: ['3-এর গুণিতক 10, 5-এর 6, 15-এর 2', 'অনুকূল = 10 + 6 − 2 = 14', 'P = 14/30 = 7/15'] },
    ],
  },
  {
    t: 'মুদ্রা ও ছক্কা', lvl: 1, drill: ['coin', 'die', 'dice2', 'dice3'],
    points: [
      'n টি মুদ্রা (বা একটি মুদ্রা n বার): মোট ফল 2ⁿ। ঠিক k টি হেড = ⁿCₖ উপায়।',
      'দুটি ছক্কা: মোট ফল 36; (1,2) আর (2,1) আলাদা।',
      'দুটি ছক্কায় যোগফল s-এর উপায় = 6 − |s − 7| (যোগফল 7 সবচেয়ে বেশি, 6 উপায়)।',
      'Doublet 6টি; অন্তত একটি 6 = 11টি; কোনোটিতে 6 নয় = 25টি।',
    ],
    fig: FIG_DICE,
    table: [['2 মুদ্রা', '4 ফল'], ['3 মুদ্রা', '8 ফল'], ['4 মুদ্রা', '16 ফল'], ['1 ছক্কা', '6 ফল'], ['2 ছক্কা', '36 ফল'], ['3 ছক্কা', '216 ফল']],
    formula: ['n coins: n(S) = 2ⁿ', 'P(exactly k heads) = ⁿCₖ/2ⁿ', 'Ways for sum s with two dice = 6 − |s − 7|', 'Three dice: n(S) = 216; same number on all = 6/216 = 1/36'],
    exs: [
      { q: 'দুটি ছক্কায় যোগফল 9 হওয়ার সম্ভাবনা?', steps: ['(3,6), (4,5), (5,4), (6,3) → 4টি', 'মোট 36', 'P = 4/36 = 1/9'] },
      { q: '4টি মুদ্রায় ঠিক 2টি হেড পাওয়ার সম্ভাবনা?', steps: ['মোট 2⁴ = 16', 'অনুকূল ⁴C₂ = 6', 'P = 6/16 = 3/8'] },
    ],
  },
  {
    t: 'Odds: পক্ষে ও বিপক্ষে', lvl: 1, drill: ['odds', 'odds2'],
    points: [
      'Odds in favour = অনুকূল : প্রতিকূল; odds against = প্রতিকূল : অনুকূল।',
      'Odds in favour a : b হলে P = a/(a + b); odds against a : b হলে P = b/(a + b)।',
      'P = a/b হলে odds in favour = a : (b − a)।',
      'সম্ভাবনায় হরে "মোট", odds-এ দ্বিতীয় সংখ্যা "বাকি অংশ" — এটাই পার্থক্য।',
    ],
    formula: ['Odds in favour a : b ⇒ P = a/(a + b)', 'Odds against a : b ⇒ P = b/(a + b)', 'P = a/b ⇒ odds in favour = a : (b − a)'],
    exs: [
      { q: 'একটি ঘটনার বিপক্ষে odds 5 : 3। ঘটনাটি ঘটার সম্ভাবনা?', steps: ['প্রতিকূল 5, অনুকূল 3', 'মোট 8', 'P = 3/8'] },
      { q: 'P = 2/7 হলে odds in favour?', steps: ['অনুকূল 2, মোট 7', 'প্রতিকূল 5', 'odds = 2 : 5'] },
    ],
  },
  {
    t: 'তাসের প্যাকেট', lvl: 2, drill: ['cards', 'cards2'],
    points: [
      '52টি তাস, 4টি suit: heart (হরতন) ও diamond (রুইতন) লাল; spade (ইস্কাপন) ও club (চিড়িতন) কালো।',
      'প্রতি suit-এ 13টি: ace, 2–10, jack, queen, king। প্রতিটি rank 4টি করে।',
      'Face card = jack, queen, king → 12টি। Ace face card নয়। Honour card (A, K, Q, J, 10) = 20টি।',
      '"A অথবা B": n(A) + n(B) − n(দুটোই)। যেমন king বা heart = 4 + 13 − 1 = 16।',
      'দুটি তাস একসাথে: মোট ⁵²C₂ = 1326।',
    ],
    table: [['লাল / কালো', '26 করে'], ['প্রতি suit', '13'], ['প্রতি rank', '4'], ['Face card', '12'], ['⁵²C₂', '1326'], ['⁴C₂', '6']],
    formula: ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B)', 'Two cards: n(S) = ⁵²C₂ = 1326'],
    exs: [
      { q: 'একটি তাস লাল অথবা king হওয়ার সম্ভাবনা?', steps: ['26 লাল + 4 king − 2 লাল king = 28', 'P = 28/52', '= 7/13'] },
      { q: 'দুটি তাস তুললে দুটোই ace হওয়ার সম্ভাবনা?', steps: ['অনুকূল ⁴C₂ = 6', 'মোট 1326', 'P = 6/1326 = 1/221'] },
    ],
  },
  {
    t: 'থলি থেকে বল: একসাথে, ফেরত দিয়ে ও না দিয়ে', lvl: 2, drill: ['bag', 'bag2', 'replace'],
    points: [
      'একটি বল: P = ওই রঙের বল ÷ মোট বল।',
      'একসাথে দুটি বল: মোট উপায় = ᴺC₂; অনুকূল উপায়ও C দিয়ে গোনো।',
      'ফেরত দিয়ে পরপর তুললে প্রতিবার হর একই; ফেরত না দিলে দ্বিতীয়বার হর 1 কম।',
      '"অন্তত একটি" = 1 − "একটিও নয়"।',
      'দৈব কমিটি: P(ঠিক k জন মহিলা) = ʷCₖ × ᵐCᵣ₋ₖ ÷ ᴺCᵣ।',
    ],
    formula: ['P(both red) = ʳC₂ ÷ ᴺC₂', 'P(one red, one blue) = (r × b) ÷ ᴺC₂', 'Without replacement: (r/N) × ((r − 1)/(N − 1))', 'With replacement: (r/N)²'],
    exs: [
      { q: '5 লাল ও 3 নীল বল থেকে একসাথে 2টি তুললে দুটোই লাল হওয়ার সম্ভাবনা?', steps: ['মোট = ⁸C₂ = 28', 'অনুকূল = ⁵C₂ = 10', 'P = 10/28 = 5/14'] },
      { q: 'একই থলি থেকে ফেরত না দিয়ে পরপর 2টি — দুটোই লাল?', steps: ['প্রথমটি লাল 5/8', 'দ্বিতীয়টি লাল 4/7', 'P = 20/56 = 5/14 (একসাথে তোলার সমান)'] },
    ],
  },
  {
    t: 'যোগের নিয়ম, বিপরীত ঘটনা ও দিন-বারের প্রশ্ন', lvl: 2, drill: ['union', 'leap', 'num'],
    points: [
      'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)। পরস্পর বর্জনশীল (mutually exclusive) হলে P(A ∩ B) = 0।',
      '"A-ও নয় B-ও নয়" = 1 − P(A ∪ B)।',
      'সাধারণ বছর = 52 সপ্তাহ + 1 দিন → 53টি নির্দিষ্ট বার: 1/7। অধিবর্ষ = 52 সপ্তাহ + 2 দিন → 2/7।',
      'অধিবর্ষে 53টি X অথবা 53টি Y: পরপর দুই বার হলে 3/7, না হলে 4/7।',
      '31 দিনের মাসে 5টি নির্দিষ্ট বার: 3/7; 30 দিনে 2/7; 29 দিনে 1/7।',
    ],
    formula: ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', "P(A' ∩ B') = 1 − P(A ∪ B)", 'Leap year: P(53 Sundays) = 2/7'],
    exs: [
      { q: 'P(A) = 1/2, P(B) = 1/3, P(A ∩ B) = 1/6 হলে P(A ∪ B)?', steps: ['1/2 + 1/3 − 1/6', '= 3/6 + 2/6 − 1/6', '= 4/6 = 2/3'] },
      { q: 'একটি অধিবর্ষে 53টি রবিবার থাকার সম্ভাবনা?', steps: ['366 = 52 × 7 + 2', 'বাড়তি 2 দিনের জোড়া 7 রকম; রবিবার আছে (শনি, রবি) ও (রবি, সোম)-এ', 'P = 2/7'] },
    ],
  },
  {
    t: 'স্বাধীন ঘটনা', lvl: 2, drill: ['indep', 'three', 'binom', 'truth'],
    points: [
      'স্বাধীন ঘটনা: একটির ফল অন্যটিকে প্রভাবিত করে না। P(A ∩ B) = P(A) × P(B)।',
      'অন্তত একজন = 1 − (1 − p)(1 − q); তিনজনে 1 − (1 − p)(1 − q)(1 − r)।',
      'ঠিক একজন = p(1 − q) + q(1 − p)।',
      'আলাদা থলি থেকে তোলা, আলাদা ছক্কা, আলাদা ব্যক্তি — এগুলো স্বাধীন।',
    ],
    formula: ['P(A ∩ B) = P(A) × P(B)', 'P(at least one) = 1 − (1 − p)(1 − q)', 'P(exactly one) = p(1 − q) + q(1 − p)', 'n trials: P(exactly k) = ⁿCₖ pᵏ qⁿ⁻ᵏ; P(at least one) = 1 − qⁿ', 'Contradict = p₁q₂ + q₁p₂; agree = p₁p₂ + q₁q₂'],
    exs: [
      { q: 'A লক্ষ্যভেদ করে 1/2 সম্ভাবনায়, B করে 1/3। লক্ষ্যভেদ হওয়ার সম্ভাবনা?', steps: ['কেউই না = 1/2 × 2/3 = 1/3', 'অন্তত একজন = 1 − 1/3', '= 2/3'] },
      { q: 'A, B, C-এর সমাধানের সম্ভাবনা 1/2, 1/3, 1/4। অঙ্কটি সমাধান হওয়ার সম্ভাবনা?', steps: ['কেউই না = 1/2 × 2/3 × 3/4 = 1/4', 'অন্তত একজন = 1 − 1/4', '= 3/4'] },
    ],
  },
  {
    t: 'শর্তসাপেক্ষ সম্ভাবনা ও দুই থলির প্রশ্ন', lvl: 3, drill: ['cond', 'twobag'],
    points: [
      'P(B | A) = n(A ∩ B) ÷ n(A) — শর্ত A নমুনা ক্ষেত্রকে ছোট করে দেয়।',
      'দুই সন্তান, অন্তত একজন ছেলে → দুজনেই ছেলে = 1/3 (1/2 নয়)।',
      'থলি দৈবভাবে বাছলে: P = ½ × P(থলি I থেকে) + ½ × P(থলি II থেকে)।',
      'বল স্থানান্তর: দুই ক্ষেত্র (কোন রঙ গেল) আলাদা গুনে যোগ করো।',
    ],
    formula: ['P(B | A) = P(A ∩ B)/P(A)', 'P(red) = ½ (r₁/N₁ + r₂/N₂)', 'Transfer: (r₁/N₁)((r₂ + 1)/(N₂ + 1)) + (b₁/N₁)(r₂/(N₂ + 1))'],
    exs: [
      { q: 'দুটি ছক্কা; যোগফল 8 জানা থাকলে একটি ছক্কায় 3 থাকার সম্ভাবনা?', steps: ['যোগফল 8: (2,6), (3,5), (4,4), (5,3), (6,2) → 5টি', 'এর মধ্যে 3 আছে: (3,5), (5,3) → 2টি', 'P = 2/5'] },
      { q: 'থলি I: 3 লাল, 2 কালো; থলি II: 2 লাল, 4 কালো। দৈবভাবে একটি থলি বেছে লাল তোলার সম্ভাবনা?', steps: ['½ × 3/5 + ½ × 2/6', '= 3/10 + 1/6', '= 14/30 = 7/15'] },
    ],
  },
  {
    t: 'বিন্যাস-সমাবেশ দিয়ে সম্ভাবনা', lvl: 3, drill: ['sel', 'wordp', 'bag2'],
    points: [
      'অক্ষর দৈবভাবে সাজালে: P = (শর্ত মানা সাজানো) ÷ (মোট সাজানো)।',
      'নির্দিষ্ট অক্ষর দিয়ে শুরু: শুধু প্রথম ঘর দেখো → (ঐ অক্ষরের সংখ্যা) ÷ (মোট অক্ষর)।',
      'n জন গোল টেবিলে, নির্দিষ্ট দুজন পাশাপাশি: 2(n − 2)!/(n − 1)! = 2/(n − 1)।',
      'সারিতে n জন, নির্দিষ্ট দুজন পাশাপাশি: 2(n − 1)!/n! = 2/n।',
    ],
    formula: ['P(two together in a row) = 2/n', 'P(two together at a round table) = 2/(n − 1)'],
    exs: [
      { q: "'MOTHER'-এর অক্ষর দৈবভাবে সাজালে স্বরবর্ণ দুটি একসাথে থাকার সম্ভাবনা?", steps: ['মোট 6! = 720', 'O, E একটি বাক্স → 5! × 2! = 240', 'P = 240/720 = 1/3'] },
      { q: '6 জন সারিতে; নির্দিষ্ট দুজন পাশাপাশি থাকার সম্ভাবনা?', steps: ['পাশাপাশি = 2 × 5! = 240', 'মোট = 720', 'P = 1/3 (= 2/6)'] },
    ],
  },
];

const parseFr = (s) => {
  const t = String(s).trim();
  if (/^\d+\s*\/\s*\d+$/.test(t)) { const [a, b] = t.split('/').map(Number); return b ? a / b : NaN; }
  return t === '' ? NaN : Number(t);
};


const notes = {
  concept: [
    'সম্ভাবনা = অনুকূল ফল ÷ মোট ফল (সব ফল সমান সম্ভাব্য হলে)। মান সবসময় 0 থেকে 1-এর মধ্যে।',
    'আগে নমুনা ক্ষেত্র (sample space) গোনো: n মুদ্রা → 2ⁿ, n ছক্কা → 6ⁿ, তাস → 52, থলি থেকে r বল → ᴺCᵣ।',
    'অনুকূল ফল গোনাই আসল কাজ — এখানে বিন্যাস-সমাবেশের সব কৌশল কাজে লাগে।',
    'বিপরীত ঘটনা: P(না ঘটা) = 1 − P(ঘটা)। "অন্তত একটি" = 1 − "একটিও নয়" — সবচেয়ে কাজের কৌশল।',
    '"অথবা" (OR) → যোগ, কিন্তু দুই ঘটনায় সাধারণ অংশ একবার বাদ: P(A ∪ B) = P(A) + P(B) − P(A ∩ B)।',
    '"এবং" (AND), স্বাধীন ঘটনা → গুণ: P(A ∩ B) = P(A) × P(B)। পরপর না-ফেরত তোলায় দ্বিতীয়বার মোট আর অনুকূল কমে যায়।',
    'Odds in favour = অনুকূল : প্রতিকূল; Odds against = প্রতিকূল : অনুকূল। সম্ভাবনায় হর = মোট।',
    'শর্তসাপেক্ষ ("given that"): নমুনা ক্ষেত্র ছোট হয়ে শুধু শর্ত মানা ফলগুলো থাকে।',
    'তাস: 4 suit × 13; লাল 26, কালো 26; face card 12 (J, Q, K); ace face card নয়।',
  ],
  patterns: [
    { name: 'মুদ্রা নিক্ষেপ', identify: 'দেখলেই বুঝবে: "n coins tossed", "a coin tossed n times"।', method: ['মোট = 2ⁿ', 'ঠিক k হেড = ⁿCₖ', 'অন্তত একটি = 2ⁿ − 1'], trap: 'HT আর TH-কে একই ধরা।', ex: { q: '3টি মুদ্রায় ঠিক 2টি হেড?', steps: ['মোট 8', '³C₂ = 3', 'P = 3/8'] }, types: ['coin'] },
    { name: 'একটি ছক্কা', identify: 'দেখলেই বুঝবে: "a die is thrown once"।', method: ['মোট 6', 'শর্ত মানা সংখ্যাগুলো লিখে গোনো'], trap: '1-কে মৌলিক ধরা।', ex: { q: 'মৌলিক সংখ্যা?', steps: ['2, 3, 5 → 3টি', 'P = 3/6 = 1/2'] }, types: ['die'] },
    { name: 'দুটি ছক্কা: যোগফল / গুণফল / doublet', identify: 'দেখলেই বুঝবে: "two dice / a pair of dice"।', method: ['মোট 36', 'যোগফল s-এর উপায় = 6 − |s − 7|', 'অন্য শর্তে 6 × 6 ছক থেকে গোনো'], shortcut: 'sum 7 → 6 উপায়; doublet → 6; sum 2 বা 12 → 1', ex: { q: 'যোগফল 9?', steps: ['(3,6), (4,5), (5,4), (6,3)', 'P = 4/36 = 1/9'] }, types: ['dice2'] },
    { name: 'তিনটি ছক্কা', identify: 'দেখলেই বুঝবে: "three dice are thrown"।', method: ['মোট 216', 'একই সংখ্যা 6; সব আলাদা 120; অন্তত একটি 6 = 216 − 125'], ex: { q: 'যোগফল 17 বা তার বেশি?', steps: ['17: 3 উপায়, 18: 1', 'P = 4/216 = 1/54'] }, types: ['dice3'] },
    { name: 'থলি থেকে একটি বল', identify: 'দেখলেই বুঝবে: "a bag contains … one ball drawn"।', method: ['মোট বল যোগ করো', 'অনুকূল রঙের বল ÷ মোট'], ex: { q: '4 লাল, 5 নীল, 3 সবুজ থেকে নীল নয়?', steps: ['মোট 12, নীল নয় 7', 'P = 7/12'] }, types: ['bag'] },
    { name: 'থলি থেকে একসাথে দুটি বল', identify: 'দেখলেই বুঝবে: "two balls drawn at random / together"।', method: ['মোট = ᴺC₂', 'দুটোই লাল = ʳC₂; একটি লাল একটি নীল = r × b', 'একই রঙ = সব রঙের ᶜC₂ যোগ'], ex: { q: '5 লাল, 3 কালো থেকে দুটোই লাল?', steps: ['⁵C₂ = 10, ⁸C₂ = 28', 'P = 10/28 = 5/14'] }, types: ['bag2'] },
    { name: 'পরপর তোলা: ফেরত দিয়ে / না দিয়ে', identify: 'দেখলেই বুঝবে: "one after another with / without replacement"।', method: ['ফেরত দিলে: প্রতিবার একই সম্ভাবনা, গুণ', 'ফেরত না দিলে: দ্বিতীয়বার মোট ও অনুকূল 1 কম'], ex: { q: '6 লাল, 4 সাদা; না-ফেরত দুটোই লাল?', steps: ['6/10 × 5/9', '= 1/3'] }, types: ['replace'] },
    { name: 'একটি তাস', identify: 'দেখলেই বুঝবে: "one card drawn from a pack of 52"।', method: ['মোট 52', 'অনুকূল গোনো; "অথবা"-তে সাধারণ তাস একবার বাদ'], shortcut: 'king বা heart = 16; লাল বা king = 28; face card = 12', trap: 'ace-কে face card ধরা।', ex: { q: 'লাল তাস অথবা queen?', steps: ['26 + 4 − 2 = 28', 'P = 28/52 = 7/13'] }, types: ['cards'] },
    { name: 'দুটি তাস (একসাথে / ফেরত দিয়ে)', identify: 'দেখলেই বুঝবে: "two cards drawn", "with replacement"।', method: ['একসাথে: মোট ⁵²C₂ = 1326', 'ফেরত দিয়ে: প্রতিবার আলাদা ভগ্নাংশ গুণ'], ex: { q: 'দুটোই king (একসাথে)?', steps: ['⁴C₂ = 6', 'P = 6/1326 = 1/221'] }, types: ['cards2'] },
    { name: '1 থেকে N-এর মধ্যে সংখ্যা / টিকিট', identify: 'দেখলেই বুঝবে: "tickets numbered 1 to 50", "a number chosen from 1 to 100"।', method: ['গুণিতক = ⌊N/a⌋', 'a অথবা b দিয়ে বিভাজ্য = ⌊N/a⌋ + ⌊N/b⌋ − ⌊N/lcm⌋', 'মৌলিক: 1–50-এ 15, 1–100-এ 25'], ex: { q: '1–30, 3 বা 5 দিয়ে বিভাজ্য?', steps: ['10 + 6 − 2 = 14', 'P = 14/30 = 7/15'] }, types: ['num'] },
    { name: 'Odds থেকে সম্ভাবনা ও উল্টো', identify: 'দেখলেই বুঝবে: "odds in favour / against are 3 : 5"।', method: ['পক্ষে a : b → P = a/(a + b)', 'বিপক্ষে a : b → P = b/(a + b)', 'P = a/b → পক্ষে a : (b − a)'], trap: 'odds-কে সরাসরি সম্ভাবনা ধরা।', ex: { q: 'বিপক্ষে odds 4 : 7। ঘটার সম্ভাবনা?', steps: ['অনুকূল 7, মোট 11', 'P = 7/11'] }, types: ['odds', 'odds2'] },
    { name: '53টি রবিবার / মাসে 5টি নির্দিষ্ট বার', identify: 'দেখলেই বুঝবে: "leap year has 53 Sundays", "a month of 31 days has 5 Mondays"।', method: ['বাড়তি দিন বের করো (366 = 52 সপ্তাহ + 2)', 'বাড়তি দিনের সম্ভাব্য ক্রম 7 রকম'], shortcut: 'leap 2/7, non-leap 1/7; 31 দিনে 3/7, 30 দিনে 2/7', ex: { q: 'অধিবর্ষে 53 রবি বা 53 সোম?', steps: ['(শনি, রবি), (রবি, সোম), (সোম, মঙ্গল)', 'P = 3/7'] }, types: ['leap'] },
    { name: 'P(A ∪ B), P(A ∩ B), কোনোটিই নয়', identify: 'দেখলেই বুঝবে: P(A), P(B) দেওয়া, union / intersection / neither চাওয়া।', method: ['P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', 'neither = 1 − P(A ∪ B)'], ex: { q: 'P(A) = 1/2, P(B) = 1/3, P(A ∩ B) = 1/6। P(A ∪ B)?', steps: ['1/2 + 1/3 − 1/6', '= 2/3'] }, types: ['union'] },
    { name: 'স্বাধীন দুজন: অন্তত একজন / ঠিক একজন', identify: 'দেখলেই বুঝবে: "A can solve with probability 1/3, B with 1/4", "target is hit"।', method: ['অন্তত একজন = 1 − q₁q₂', 'ঠিক একজন = p₁q₂ + q₁p₂', 'দুজনেই = p₁p₂'], ex: { q: '1/3 ও 1/4, সমাধান হওয়ার সম্ভাবনা?', steps: ['কেউই না = 2/3 × 3/4 = 1/2', 'P = 1/2'] }, types: ['indep'] },
    { name: 'তিনজন স্বাধীন', identify: 'দেখলেই বুঝবে: A, B, C তিনজনের সম্ভাবনা দেওয়া।', method: ['অন্তত একজন = 1 − q₁q₂q₃', 'ঠিক দুজন = p₁p₂q₃ + p₁q₂p₃ + q₁p₂p₃'], ex: { q: '1/2, 1/3, 1/4 — অন্তত একজন?', steps: ['কেউই না = 1/2 × 2/3 × 3/4 = 1/4', 'P = 3/4'] }, types: ['three'] },
    { name: 'বারবার চেষ্টা (binomial)', identify: 'দেখলেই বুঝবে: "hits 3 times out of 4 shots; fires 5 shots", "exactly 2 defective"।', method: ['p = সফলতা, q = 1 − p', 'ঠিক k = ⁿCₖ pᵏ qⁿ⁻ᵏ', 'অন্তত একবার = 1 − qⁿ'], trap: 'ⁿCₖ গুণ করতে ভুলে যাওয়া।', ex: { q: 'p = 1/3, 3 বারে ঠিক 2 বার?', steps: ['³C₂ × (1/3)² × (2/3)', '= 3 × 2/27 = 2/9'] }, types: ['binom'] },
    { name: 'সত্য বলা — মত মেলে / মেলে না', identify: 'দেখলেই বুঝবে: "A speaks the truth in 3 out of 4 cases… contradict each other"।', method: ['contradict = p₁q₂ + q₁p₂', 'agree = p₁p₂ + q₁q₂'], ex: { q: '3/4 ও 4/5, মত না মেলা?', steps: ['3/4 × 1/5 + 1/4 × 4/5', '= 3/20 + 4/20 = 7/20'] }, types: ['truth'] },
    { name: 'দৈব কমিটি / দল', identify: 'দেখলেই বুঝবে: "a committee of 3 chosen at random… exactly 2 women"।', method: ['মোট = ᴺCᵣ', 'অনুকূল = দল অনুযায়ী C-এর গুণ', '"অন্তত একজন" = 1 − কেউ নেই'], ex: { q: '4 পুরুষ, 3 মহিলা থেকে 2 জন, দুজনেই মহিলা?', steps: ['³C₂ = 3, ⁷C₂ = 21', 'P = 1/7'] }, types: ['sel'] },
    { name: 'দুই থলি: থলি বেছে বল / প্রতিটি থেকে একটি / স্থানান্তর', identify: 'দেখলেই বুঝবে: "Bag I … Bag II", "one bag is chosen at random", "a ball is transferred"।', method: ['থলি বেছে: ½ × P₁ + ½ × P₂', 'প্রতিটি থেকে একটি: গুণ', 'স্থানান্তর: যে রঙ গেল তার দুই ক্ষেত্র যোগ'], ex: { q: 'থলি I: 3 লাল/5, থলি II: 2 লাল/6; থলি বেছে লাল?', steps: ['½ × 3/5 + ½ × 1/3', '= 3/10 + 1/6 = 7/15'] }, types: ['twobag'] },
    { name: 'শর্তসাপেক্ষ সম্ভাবনা', identify: 'দেখলেই বুঝবে: "given that", "if it is known that"।', method: ['শর্ত মানা ফলগুলোকেই নতুন মোট ধরো', 'তার মধ্যে অনুকূল গোনো'], ex: { q: 'দুই ছক্কায় যোগফল 8 জানা আছে; একটিতে 3?', steps: ['যোগফল 8: (2,6), (3,5), (4,4), (5,3), (6,2) → 5', '3 আছে 2টিতে', 'P = 2/5'] }, types: ['cond'] },
    { name: 'শব্দের অক্ষর দৈবভাবে সাজানো', identify: 'দেখলেই বুঝবে: "letters arranged at random… vowels together", "a letter chosen from the word"।', method: ['মোট = সব সাজানো', 'অনুকূল = শর্তসহ সাজানো', 'ভাগ করো'], ex: { q: 'TIGER সাজালে T দিয়ে শুরু?', steps: ['4!/5!', '= 1/5'] }, types: ['wordp'] },
    { name: 'সারিতে / গোলে দুজন পাশাপাশি বসার সম্ভাবনা', identify: 'দেখলেই বুঝবে: "n persons sit at random; probability that two particular persons sit together"।', method: ['সারি: 2(n − 1)!/n! = 2/n', 'গোল: 2(n − 2)!/(n − 1)! = 2/(n − 1)'], ex: { q: '8 জন সারিতে, দুজন পাশাপাশি?', steps: ['2/8', '= 1/4'] }, types: ['wordp'] },
    { name: 'পরপর তিনটি তাস ফেরত দিয়ে (সিকোয়েন্স)', identify: 'দেখলেই বুঝবে: "first a jack, then a black card, then an even-numbered card, with replacement"।', method: ['প্রতিটি শর্তের আলাদা সম্ভাবনা', 'ফেরত দেওয়ায় স্বাধীন → গুণ'], ex: { q: 'king, তারপর লাল, তারপর ace (ফেরত দিয়ে)?', steps: ['1/13 × 1/2 × 1/13', '= 1/338'] }, types: ['cards2'] },
  ],
  mistakes: [
    'odds আর সম্ভাবনা গুলিয়ে ফেলা — odds-এ হর "বাকি অংশ", সম্ভাবনায় "মোট"।',
    'দুই ছক্কায় (1, 2) ও (2, 1)-কে একই ধরা।',
    '"অথবা" প্রশ্নে সাধারণ ফল (লাল king) দুবার গোনা।',
    '1-কে মৌলিক বা যৌগিক ধরা; ace-কে face card ধরা।',
    'না-ফেরত তোলায় দ্বিতীয়বার মোট কমাতে ভুলে যাওয়া।',
    '"neither A nor B" = 1 − P(A) − P(B) লেখা (P(A ∩ B) যোগ করতে হয়)।',
    'binomial প্রশ্নে ⁿCₖ বাদ দেওয়া।',
    'দুই থলির প্রশ্নে থলি বাছার ½ গুণ করতে ভুলে যাওয়া।',
    'শর্তসাপেক্ষ প্রশ্নে পুরো নমুনা ক্ষেত্র (36 বা 52) দিয়ে ভাগ করা।',
  ],
  revise: [
    'P(E) = n(E)/n(S); P(E′) = 1 − P(E)',
    'n coins: 2ⁿ outcomes; exactly k heads = ⁿCₖ/2ⁿ',
    'Two dice: 36; ways for sum s = 6 − |s − 7|',
    'Three dice: 216; all same = 1/36',
    'Cards: 52; face 12; honour 20; red 26',
    'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)',
    'Independent: P(A ∩ B) = P(A)P(B); at least one = 1 − q₁q₂…',
    'Exactly one of two = p₁q₂ + q₁p₂',
    'Binomial: P(k) = ⁿCₖ pᵏ qⁿ⁻ᵏ',
    'Odds in favour a : b → P = a/(a + b)',
    'Leap year 53 Sundays = 2/7; non-leap = 1/7',
    'Two balls together: ʳC₂/ᴺC₂; one each: (r × b)/ᴺC₂',
    'Without replacement: (r/N) × ((r − 1)/(N − 1))',
    'P(B | A) = P(A ∩ B)/P(A)',
    'Two particular persons together: row 2/n, circle 2/(n − 1)',
    'Primes ≤ 50: 15; ≤ 100: 25',
  ],
};
const calcs = [
  {
    id: 'basic', name: 'অনুকূল ÷ মোট', fields: [{ k: 'a', l: 'অনুকূল ফল', d: 4 }, { k: 'n', l: 'মোট ফল', d: 36 }],
    run: ({ a, n }) => {
      if (!Number.isInteger(a) || !Number.isInteger(n) || n <= 0 || a < 0 || a > n) return null;
      return { ans: `P = ${a === 0 ? '0' : F(a, n)}`, steps: [`P = ${a}/${n}`, a === 0 ? 'অসম্ভব ঘটনা' : `গ.সা.গু. ${gcd(a, n)} দিয়ে কাটলে = ${F(a, n)}`, `দশমিকে ≈ ${f(a / n)}; ঘটবে না = ${a === n ? '0' : F(n - a, n)}`, `odds in favour = ${a / (gcd(a, n - a) || 1)} : ${(n - a) / (gcd(a, n - a) || 1)}`] };
    },
  },
  {
    id: 'atl', name: 'স্বাধীন ঘটনায় অন্তত একটি', fields: [{ k: 'p', l: 'সম্ভাবনাগুলো (কমা দিয়ে, যেমন 1/2, 1/3)', d: '1/2, 1/3', text: true }],
    run: ({ p }) => {
      const v = String(p || '').split(',').map(parseFr);
      if (!v.length || v.some((x) => !(x >= 0 && x <= 1))) return null;
      const none = v.reduce((s, x) => s * (1 - x), 1), all = v.reduce((s, x) => s * x, 1);
      return { ans: `অন্তত একটি ≈ ${f(1 - none)}`, steps: [`কোনোটিই নয় = ${v.map((x) => `(1 − ${f(x)})`).join(' × ')} = ${f(none)}`, `অন্তত একটি = 1 − ${f(none)} = ${f(1 - none)}`, `সবগুলো একসাথে = ${v.map((x) => f(x)).join(' × ')} = ${f(all)}`] };
    },
  },
  {
    id: 'dice', name: 'দুটি ছক্কায় যোগফল', fields: [{ k: 's', l: 'যোগফল (2–12)', d: 9 }],
    run: ({ s }) => {
      if (!Number.isInteger(s) || s < 2 || s > 12) return null;
      const pr = []; for (let x = 1; x <= 6; x++) { const y = s - x; if (y >= 1 && y <= 6) pr.push(`(${x},${y})`); }
      return { ans: `P = ${F(pr.length, 36)}`, steps: [`অনুকূল: ${pr.join(', ')} → ${pr.length}টি`, 'মোট ফল = 36', `P = ${pr.length}/36 = ${F(pr.length, 36)}`] };
    },
  },
  {
    id: 'odds', name: 'Odds ↔ সম্ভাবনা', fields: [{ k: 'a', l: 'odds in favour-এর প্রথম সংখ্যা a', d: 3 }, { k: 'b', l: 'দ্বিতীয় সংখ্যা b', d: 5 }],
    run: ({ a, b }) => {
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a + b === 0) return null;
      return { ans: `P(ঘটবে) = ${a === 0 ? '0' : F(a, a + b)}, P(ঘটবে না) = ${b === 0 ? '0' : F(b, a + b)}`, steps: [`পক্ষে ${a} : ${b} → অনুকূল ${a}, প্রতিকূল ${b}`, `মোট = ${a + b}`, `P(ঘটবে) = ${a}/${a + b}`, `বিপক্ষে odds = ${b} : ${a}`] };
    },
  },
  {
    id: 'twobag', name: 'দুই থলি: দৈবভাবে থলি বেছে বল', fields: [{ k: 'r1', l: 'থলি I: লাল', d: 3 }, { k: 'n1', l: 'থলি I: মোট বল', d: 5 }, { k: 'r2', l: 'থলি II: লাল', d: 2 }, { k: 'n2', l: 'থলি II: মোট বল', d: 6 }],
    run: ({ r1, n1, r2, n2 }) => {
      if (![r1, n1, r2, n2].every(Number.isInteger) || n1 <= 0 || n2 <= 0 || r1 < 0 || r2 < 0 || r1 > n1 || r2 > n2) return null;
      const a = r1 * n2 + r2 * n1, d = 2 * n1 * n2;
      return { ans: `P(লাল) = ${a === 0 ? '0' : F(a, d)}`, steps: [`P = ½ × ${r1}/${n1} + ½ × ${r2}/${n2}`, `= (${r1 * n2} + ${r2 * n1})/${d}`, `= ${a === 0 ? '0' : F(a, d)} ≈ ${f(a / d)}`, `প্রতিটি থলি থেকে একটি করে: দুটোই লাল = ${r1 * r2 === 0 ? '0' : F(r1 * r2, n1 * n2)}`] };
    },
  },
];

export default { id: 'prob', icon: '⚄', en: 'Probability', bn: 'সম্ভাবনা', color: '#c026d3', types, lessons, calcs, notes };
