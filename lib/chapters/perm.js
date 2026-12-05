import { ri, pick, shuffle, fmt as f, mk } from '../util.js';

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const P = (n, r) => (r < 0 || r > n ? 0 : fact(n) / fact(n - r));
const C = (n, r) => (r < 0 || r > n ? 0 : Math.round(P(n, r) / fact(r)));
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
const sup = (n) => String(n).split('').map((d) => SUP[d]).join('');
const sub = (n) => String(n).split('').map((d) => SUB[d]).join('');
const nP = (n, r) => `${sup(n)}P${sub(r)}`;
const nC = (n, r) => `${sup(n)}C${sub(r)}`;
const prod = (n, r) => Array.from({ length: r }, (_, i) => n - i).join(' × ');
const cap = (s) => s[0].toUpperCase() + s.slice(1);

const WORDS = ['CHAIR', 'PLANT', 'TIGER', 'BRAIN', 'LOGIC', 'CAMEL', 'MONDAY', 'NUMBER', 'FRIEND', 'MOTHER', 'SUNDAY', 'SECOND', 'GARDEN', 'PENCIL', 'ORANGE', 'FATHER', 'WINTER', 'LEADING', 'OPTICAL', 'DAUGHTER', 'EQUATION', 'FORMULA', 'PLANET', 'STUDY', 'TABLE', 'HOUSE', 'WORLD', 'MONKEY', 'TRIANGLE', 'BLACK', 'WHITE', 'PRICE', 'MANGO', 'COURT', 'STAGE', 'PRISM', 'JUMP', 'KING', 'FISH', 'CODE', 'BLUE', 'GOLD', 'RAINBOW', 'COUNTRY', 'PURPLE', 'SILVER', 'DOCTOR', 'MARKET', 'POLICE', 'SCIENCE', 'BANKING', 'FLOWER', 'CLOUD', 'NIGHT', 'QUEST', 'ZEBRA', 'MAGIC', 'DANCE', 'SPORT', 'HORSE', 'LAPTOP', 'MOBILE', 'CRICKET', 'PAINTER', 'ARTICLE', 'COMPUTER', 'HOSPITAL', 'UNIFORM', 'STRANGE', 'PLATFORM', 'SMART', 'BREAD', 'CHEAP', 'DREAM', 'EARTH', 'FLAME', 'GHOST', 'LIGHT', 'MOUSE', 'NURSE', 'OCEAN', 'PLACE', 'QUIET', 'RIVAL', 'SHAPE', 'TRAIN', 'VOICE', 'WATER', 'YOUTH', 'BOARD', 'CRAFT', 'FAITH', 'GRAPE', 'HUMAN', 'JOKER', 'LEMON', 'METAL', 'NOBLE', 'PIANO', 'ROYAL', 'SUGAR', 'TOWEL', 'VIRUS', 'WOMAN', 'CANDLE', 'FOREST', 'BRIGHT', 'SPRING'];
const DISTINCT = WORDS.filter((w) => new Set(w).size === w.length);
const REPEAT = ['BANANA', 'APPLE', 'LETTER', 'BALLOON', 'COMMITTEE', 'ARRANGE', 'SUCCESS', 'PEPPER', 'COLLEGE', 'GOOGLE', 'CALCUTTA', 'STATISTICS', 'ENGINEERING', 'MISSISSIPPI', 'ALLAHABAD', 'DIRECTOR', 'CORPORATION', 'SMALL', 'LEADER', 'BOOKLET', 'TOMATO', 'PATTERN', 'SCHOOL', 'COFFEE', 'MATHEMATICS', 'INDIA', 'EXCELLENT', 'PARALLEL', 'ACCOUNT', 'BOTTLE', 'CHEESE', 'KITTEN', 'RABBIT', 'DIFFERENT', 'MILLION', 'BUBBLE', 'ADDRESS', 'ASSESS', 'GEOMETRY', 'ELEVEN', 'BETTER', 'NATION', 'REFERENCE', 'MEETING', 'MESSAGE', 'PRESIDENT', 'TEACHER', 'BOOKKEEPER', 'TERRITORY', 'DEVELOP'].filter((w) => new Set(w).size < w.length && w.length <= 11);
const VOW = 'AEIOU';
const counts = (s) => { const m = {}; for (const c of s) m[c] = (m[c] || 0) + 1; return m; };
const multi = (s) => { let d = 1; for (const k of Object.values(counts(s))) d *= fact(k); return fact(s.length) / d; };
const denom = (s) => Object.entries(counts(s)).filter(([, k]) => k > 1);
const formula = (s) => { const r = denom(s); return r.length ? `${s.length}! ÷ (${r.map(([, k]) => k + '!').join(' × ')})` : `${s.length}!`; };
const repNote = (s) => { const r = denom(s); return r.length ? r.map(([c, k]) => `${c} ${k} বার`).join(', ') : 'কোনো অক্ষর পুনরাবৃত্ত নয়'; };
// Round 5: step-by-step explanation builder (given → find → rule → steps → answer → check → common mistake)
const X = (g, find, rule, st, a, chk, err, fast) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${g}`, `🎯 আমাদের বের করতে হবে: ${find}`, `💡 কোন নিয়ম লাগবে আর কেন: ${rule}`,
  ...st.map((s, i) => `✏️ ধাপ ${i + 1}: ${s}`), `✅ উত্তর: ${a}`, `🔍 মিলিয়ে দেখি: ${chk}`, `⚠️ সাধারণ ভুল: ${err}`, ...(fast ? [`⚡ দ্রুত উপায়: ${fast}`] : []),
];
// running product shown one multiplication at a time: [10, 9, 8] → "10 × 9 = 90; 90 × 8 = 720"
const mul = (arr) => { if (arr.length < 2) return f(arr.length ? arr[0] : 1); let acc = arr[0]; const o = []; for (let i = 1; i < arr.length; i++) { o.push(`${f(acc)} × ${arr[i]} = ${f(acc * arr[i])}`); acc *= arr[i]; } return o.join('; '); };
const down = (n, r) => Array.from({ length: r }, (_, i) => n - i);
const PEOPLE = [['persons', 'জন ব্যক্তি'],['students', 'জন ছাত্র'], ['friends', 'জন বন্ধু'], ['players', 'জন খেলোয়াড়'], ['guests', 'জন অতিথি']];

const types = [
  {
    id: 'eval', lvl: 1, bn: 'ⁿPᵣ ও ⁿCᵣ-এর মান',
    gen() {
      const n = ri(5, 15), r = ri(2, Math.min(5, n - 2)), isP = Math.random() < 0.5;
      const v = isP ? P(n, r) : C(n, r);
      return mk({
        en: pick([`Find the value of ${isP ? nP(n, r) : nC(n, r)}.`, `Evaluate ${isP ? nP(n, r) : nC(n, r)}.`]),
        bn: `${isP ? nP(n, r) : nC(n, r)}-এর মান কত?`,
        ans: v, wrong: isP ? [C(n, r), fact(n) / fact(r), P(n, r + 1)] : [P(n, r), C(n, r + 1), C(n, r - 1)],
        steps: isP
          ? [`${nP(n, r)} = n! ÷ (n − r)! = ${n}! ÷ ${n - r}!`, `= ${prod(n, r)} (${n} থেকে নিচের দিকে ${r}টি সংখ্যা)`, `= ${f(v)}`]
          : [`${nC(n, r)} = ${nP(n, r)} ÷ ${r}!`, `= (${prod(n, r)}) ÷ (${prod(r, r)})`, `= ${f(P(n, r))} ÷ ${fact(r)} = ${f(v)}`],
        explain: isP ? X(
          `${nP(n, r)} — মানে ${n}টি আলাদা জিনিস থেকে ${r}টি নিয়ে সাজানোর (ক্রম গুরুত্বপূর্ণ) উপায়ের সংখ্যা। এখানে n = ${n}, r = ${r}।`,
          `${nP(n, r)}-এর মান।`,
          `Formula: ⁿPᵣ = n! ÷ (n − r)!। ${r}টি ঘর ভাবো: প্রথম ঘরে ${n}টির যেকোনো একটা বসে, দ্বিতীয় ঘরে বাকি ${n - 1}টির একটা… তাই n থেকে নিচের দিকে r টি সংখ্যা গুণ করলেই হয়।`,
          [`${n}! ÷ ${n - r}! — উপরের ${n}!-এর ভেতরের ${n - r}! অংশ নিচের ${n - r}!-এর সাথে কেটে যায়।`, `বাকি থাকে ${prod(n, r)} (${n} থেকে নিচের দিকে ${r}টি সংখ্যা)।`, `ধাপে ধাপে গুণ: ${mul(down(n, r))}।`],
          f(v),
          `${nP(n, r)} = ${nC(n, r)} × ${r}! = ${f(C(n, r))} × ${fact(r)} = ${f(v)} ✓`,
          `${r}! দিয়ে ভাগ করে ${f(C(n, r))} লেখা — ওটা ${nC(n, r)} (বাছাই), সাজানো নয়। আবার ${n}!-এর সব সংখ্যা গুণ করাও ভুল — শুধু ${r}টি সংখ্যা লাগে।`,
        ) : X(
          `${nC(n, r)} — মানে ${n}টি আলাদা জিনিস থেকে ${r}টি বাছাই (ক্রম গুরুত্বহীন) করার উপায়ের সংখ্যা। n = ${n}, r = ${r}।`,
          `${nC(n, r)}-এর মান।`,
          `Formula: ⁿCᵣ = ⁿPᵣ ÷ r!। ক্রমসহ গুনলে (ⁿPᵣ) একই ${r}টি জিনিসের দল ${r}! বার গোনা হয়, কারণ ${r}টি জিনিস নিজেদের মধ্যে ${r}! রকমে সাজে। বাছাইয়ে ক্রমের দাম নেই, তাই ${r}! দিয়ে ভাগ।`,
          [`আগে ${nP(n, r)} = ${prod(n, r)}: ${mul(down(n, r))}।`, `${r}! = ${prod(r, r)} = ${fact(r)}।`, `${nC(n, r)} = ${f(P(n, r))} ÷ ${fact(r)} = ${f(v)}।`],
          f(v),
          `উল্টো দিকে: ${f(v)} × ${fact(r)} = ${f(P(n, r))} = ${nP(n, r)} ✓। আবার ${nC(n, r)} = ${nC(n, n - r)}, তাই n − r = ${n - r} নিয়েও একই মান আসে।`,
          `${r}! দিয়ে ভাগ করতে ভুলে ${f(P(n, r))} লেখা — ওটা ${nP(n, r)}, বাছাই নয়।`,
        ),
        trick: isP ? 'P-তে ক্রম গোনা হয় (সাজানো); C-তে ক্রম গোনা হয় না (বাছাই)। ⁿPᵣ = ⁿCᵣ × r!' : `${nC(n, r)} = ${nC(n, n - r)} — বড় r হলে n − r নিয়ে হিসাব ছোট করো।`,
      });
    },
  },
  {
    id: 'select', lvl: 1, bn: 'সরল বাছাই (nCr)',
    gen() {
      const n = ri(6, 20), r = ri(2, Math.min(5, n - 2)), ctx = pick([
        [`${r} students be selected from a group of ${n} students`, `${n} জন ছাত্রের মধ্য থেকে ${r} জনকে বাছাই করা`],
        [`${r} books be chosen from ${n} different books`, `${n}টি আলাদা বই থেকে ${r}টি বই বাছা`],
        [`a team of ${r} players be selected from ${n} players`, `${n} জন খেলোয়াড় থেকে ${r} জনের দল বাছা`],
        [`${r} questions be selected from ${n} questions`, `${n}টি প্রশ্ন থেকে ${r}টি প্রশ্ন বাছা`],
      ]);
      const v = C(n, r);
      return mk({
        en: `In how many ways can ${ctx[0]}?`, bn: `কত উপায়ে ${ctx[1]} যায়?`,
        ans: v, wrong: [P(n, r), n * r, C(n, r - 1)],
        steps: ['শুধু বাছাই, সাজানো নয় → সমাবেশ (Combination)', `উপায় = ${nC(n, r)} = (${prod(n, r)}) ÷ ${r}!`, `= ${f(P(n, r))} ÷ ${fact(r)}`, `= ${f(v)}`],
        explain: X(
          `মোট ${n} থেকে ${r}টি (জন) বেছে নিতে হবে — ${ctx[1]}।`,
          'কত রকম আলাদা দল / সংগ্রহ বানানো যায়।',
          `এখানে শুধু "কারা এল" দেখা হয়, কে আগে বাছা হল তা নয় — {A, B, C} আর {C, B, A} একই দল। তাই Combination: ⁿCᵣ = ⁿPᵣ ÷ r!, যেখানে n = ${n} (মোট), r = ${r} (যতগুলো নিতে হবে)।`,
          [`ক্রম ধরে গুনলে: ${nP(n, r)} = ${prod(n, r)}; ${mul(down(n, r))}।`, `কিন্তু একই ${r}টির দল ${r}! = ${prod(r, r)} = ${fact(r)} বার গোনা হয়েছে (প্রতিটি ক্রমে একবার)।`, `তাই ভাগ: ${f(P(n, r))} ÷ ${fact(r)} = ${f(v)}।`],
          f(v),
          `${f(v)} × ${fact(r)} = ${f(P(n, r))} ✓ (C × r! = P)। আবার ${nC(n, r)} = ${nC(n, n - r)} — বাছা ${r} জন ঠিক করা মানেই বাদ পড়া ${n - r} জন ঠিক করা।`,
          `${f(P(n, r))} (ⁿPᵣ) বলা — ওটা ক্রমসহ গোনা; দলে ক্রমের দাম নেই। ${n} × ${r} = ${n * r} গুণ করাও অর্থহীন।`,
          '"select / choose / team / committee" দেখলেই সরাসরি ⁿCᵣ।',
        ),
        trick: '"select / choose / committee / team" → C। "arrange / order / line up" → P।',
      });
    },
  },
  {
    id: 'word', lvl: 1, bn: 'শব্দের অক্ষর সাজানো (ভিন্ন অক্ষর)',
    gen() {
      const w = pick(DISTINCT), n = w.length;
      if (Math.random() < 0.4) {
        const r = ri(2, Math.min(4, n - 1)), v = P(n, r);
        return mk({
          en: `How many ${r}-letter arrangements (with or without meaning) can be made from the letters of the word '${w}', if no letter is repeated?`,
          bn: `'${w}' শব্দের অক্ষর থেকে ${r}টি করে নিয়ে (অর্থ থাকুক বা না থাকুক) কতগুলো সাজানো যায়, যদি কোনো অক্ষর পুনরাবৃত্ত না হয়?`,
          ans: v, wrong: [C(n, r), n ** r, fact(n)],
          steps: [`'${w}'-এ ${n}টি আলাদা অক্ষর`, `${r}টি ঘর সাজানো = ${nP(n, r)}`, `= ${prod(n, r)}`, `= ${f(v)}`],
          explain: X(
            `'${w}' শব্দে ${n}টি অক্ষর, সবগুলো আলাদা (${w.split('').join(', ')})। প্রতি সাজানোয় ${r}টি অক্ষর নিতে হবে, কোনো অক্ষর দুবার নয়।`,
            `${r}-অক্ষরের কতগুলো আলাদা সাজানো (শব্দ) হয়।`,
            `${r}টি ঘর ভাবো: ${Array(r).fill('_').join(' ')}। ক্রম বদলালে নতুন শব্দ হয় (AB আর BA আলাদা), তাই এটা Permutation: ⁿPᵣ = n × (n − 1) × … (মোট r টি সংখ্যা)।`,
            [`প্রথম ঘরে ${n}টি অক্ষরের যেকোনো একটা → ${n} রকম।`, `একটা অক্ষর খরচ হয়ে গেল, তাই পরের ঘরে ${n - 1} রকম; এভাবে প্রতি ঘরে 1 করে কমে।`, `${nP(n, r)} = ${prod(n, r)}: ${mul(down(n, r))}।`],
            f(v),
            `${nP(n, r)} = ${nC(n, r)} × ${r}! = ${f(C(n, r))} × ${fact(r)} = ${f(v)} ✓ (আগে ${r}টি অক্ষর বাছাই, তারপর সাজানো)।`,
            `${f(C(n, r))} (ⁿCᵣ) লেখা — ওতে শুধু অক্ষর বাছাই হয়, সাজানো হয় না। আবার ${n}${sup(r)} = ${f(n ** r)} লিখলে অক্ষর পুনরাবৃত্তি ধরা হয়ে যায়।`,
          ),
          trick: 'n থেকে r নিয়ে সাজানো = ⁿPᵣ — এখানে বাছাই আর সাজানো দুটোই আছে।',
        });
      }
      const v = fact(n);
      return mk({
        en: pick([`In how many different ways can the letters of the word '${w}' be arranged?`, `How many different words (with or without meaning) can be formed using all the letters of '${w}'?`]),
        bn: `'${w}' শব্দের সব অক্ষর দিয়ে কত রকম সাজানো (অর্থ থাকুক বা না থাকুক) সম্ভব?`,
        ans: v, wrong: [fact(n - 1), n * n, fact(n) / 2],
        steps: [`'${w}'-এ ${n}টি অক্ষর, সবগুলো আলাদা`, `${n}টি জিনিস সাজানোর উপায় = ${n}!`, `= ${prod(n, n)}`, `= ${f(v)}`],
        explain: X(
          `'${w}' শব্দে ${n}টি অক্ষর, সবগুলো আলাদা: ${w.split('').join(', ')}। সবকটি অক্ষর ব্যবহার করতে হবে।`,
          'সব অক্ষর দিয়ে কত রকম সাজানো সম্ভব।',
          `${n}টি ঘরে ${n}টি আলাদা অক্ষর বসাতে হবে। প্রথম ঘরে ${n} রকম, তারপর ${n - 1} রকম… শেষ ঘরে 1 রকম। একটার পর একটা ঘর ভরানো ("এবং") মানে গুণ, তাই উপায় = n! (n factorial)।`,
          [`${n}! = ${prod(n, n)}।`, `ধাপে ধাপে গুণ: ${mul(down(n, n))}।`],
          f(v),
          `ছোট উদাহরণে নিয়মটা দেখি: ABC → ABC, ACB, BAC, BCA, CAB, CBA = 6 = 3! ✓; তাই ${n}টি অক্ষরের জন্য ${n}! = ${f(v)}।`,
          `${n - 1}! = ${f(fact(n - 1))} লেখা (গোল টেবিলের নিয়ম গুলিয়ে ফেলা) বা ${n} × ${n} = ${n * n} লেখা — সারিতে সব আলাদা জিনিস সাজানোয় n!।`,
        ),
        trick: 'প্রথম ঘরে n রকম, দ্বিতীয় ঘরে n − 1 রকম… সব গুণ করলে n!।',
      });
    },
  },
  {
    id: 'hand', lvl: 1, bn: 'করমর্দন / ম্যাচ / রেখা',
    gen() {
      const n = ri(6, 50), v = C(n, 2), c = ri(0, 3);
      const q = [
        [`In a party, every person shakes hands with every other person exactly once. If there are ${n} persons, find the total number of handshakes.`, `একটি পার্টিতে ${n} জন আছে; প্রত্যেকে প্রত্যেকের সাথে একবার করে করমর্দন করে। মোট করমর্দন কত?`],
        [`In a tournament, each of ${n} teams plays every other team exactly once. How many matches are played?`, `একটি প্রতিযোগিতায় ${n}টি দল প্রত্যেকে প্রত্যেকের সাথে একবার করে খেলে। মোট কতগুলো ম্যাচ হয়?`],
        [`How many straight lines can be drawn through ${n} points in a plane, no three of which are collinear?`, `একটি সমতলে ${n}টি বিন্দু আছে, যাদের কোনো তিনটি একরেখায় নয়। এদের দিয়ে কতগুলো সরলরেখা আঁকা যায়?`],
        [`In a group of ${n} friends, each sends a greeting card to every other. How many cards are sent?`, `${n} জন বন্ধুর প্রত্যেকে বাকি প্রত্যেককে একটি করে শুভেচ্ছা কার্ড পাঠায়। মোট কতগুলো কার্ড পাঠানো হয়?`],
      ][c];
      const ans = c === 3 ? n * (n - 1) : v;
      return mk({
        en: q[0], bn: q[1], ans, wrong: c === 3 ? [v, n * n, 2 * n] : [n * (n - 1), n * n, C(n, 3) > 0 ? C(n, 3) : n * 2],
        steps: c === 3 ? ['A থেকে B-কে কার্ড আর B থেকে A-কে কার্ড আলাদা — ক্রম গুরুত্বপূর্ণ', `= ${nP(n, 2)} = ${n} × ${n - 1}`, `= ${f(ans)}`] : ['প্রতিটি করমর্দন / ম্যাচ / রেখা = 2 জনের (2টি বিন্দুর) একটি বাছাই', `= ${nC(n, 2)} = ${n} × ${n - 1} ÷ 2`, `= ${f(v)}`],
        explain: c === 3 ? X(
          `${n} জন বন্ধু; প্রত্যেকে বাকি প্রত্যেককে একটি করে কার্ড পাঠায়।`, 'মোট কার্ডের সংখ্যা।',
          'A থেকে B-কে পাঠানো কার্ড আর B থেকে A-কে পাঠানো কার্ড দুটো আলাদা কার্ড — তাই এখানে ক্রম (কে পাঠাল, কে পেল) গুরুত্বপূর্ণ → ⁿP₂ = n × (n − 1)।',
          [`প্রত্যেক জন বাকি ${n - 1} জনকে কার্ড পাঠায়।`, `${n} জনের প্রত্যেকে ${n - 1}টি করে → ${n} × ${n - 1}।`, `${n} × ${n - 1} = ${f(ans)}।`],
          f(ans),
          `করমর্দন হলে হত ${f(v)} (প্রতি জোড়া একবার); কার্ডে প্রতি জোড়া দুবার, তাই ${f(v)} × 2 = ${f(ans)} ✓`,
          `${f(v)} (ⁿC₂) লেখা — ওটা করমর্দনের নিয়ম; কার্ড দুই দিক থেকে যায়, তাই 2 দিয়ে ভাগ চলবে না।`,
        ) : X(
          [`${n} জন; প্রতি দুজন একবার করমর্দন করে।`, `${n}টি দল; প্রতি দুটি দলের মধ্যে একটি করে ম্যাচ।`, `${n}টি বিন্দু, কোনো তিনটি একরেখায় নয়; প্রতি দুটি বিন্দু দিয়ে একটি রেখা।`][c],
          `মোট ${['করমর্দন', 'ম্যাচ', 'সরলরেখা'][c]}-এর সংখ্যা।`,
          `প্রতিটি ${['করমর্দন', 'ম্যাচ', 'রেখা'][c]} মানে ${n} থেকে 2টিকে বাছাই। A–B আর B–A একই ${['করমর্দন', 'ম্যাচ', 'রেখা'][c]}, তাই ক্রম গুরুত্বহীন → ⁿC₂ = n(n − 1) ÷ 2।`,
          [`প্রত্যেকে বাকি ${n - 1} জনের (টির) সাথে → ${n} × ${n - 1} = ${n * (n - 1)}।`, 'কিন্তু এতে A–B একবার A-র দিক থেকে, একবার B-র দিক থেকে — প্রতিটি জোড়া দুবার গোনা হয়েছে।', `তাই 2 দিয়ে ভাগ: ${n * (n - 1)} ÷ 2 = ${f(v)}।`],
          f(v),
          `ছোট উদাহরণ: 4 জন হলে AB, AC, AD, BC, BD, CD = 6 = 4 × 3 ÷ 2 ✓; একই নিয়মে ${n} জনে ${f(v)}।`,
          `${n * (n - 1)} লেখা (2 দিয়ে ভাগ ভুলে যাওয়া) — তাতে প্রতিটি জোড়া দুবার গোনা হয়।`,
        ),
        trick: c === 3 ? 'কার্ড/উপহার আদান-প্রদানে প্রতি জোড়া দুবার — n(n − 1); করমর্দনে একবার — n(n − 1)/2।' : 'n(n − 1) হলে প্রতিটি জোড়া দুবার গোনা হয় — তাই 2 দিয়ে ভাগ।',
      });
    },
  },
  {
    id: 'posts', lvl: 1, bn: 'আলাদা পদ / পুরস্কার (ⁿPᵣ)',
    gen() {
      const n = ri(5, 30), c = ri(0, 4);
      const Q = [
        [3, `In how many ways can a president, a vice-president and a secretary be chosen from a club of ${n} members?`, `${n} সদস্যের একটি ক্লাব থেকে সভাপতি, সহ-সভাপতি ও সম্পাদক কত উপায়ে বাছা যায়?`],
        [3, `In how many ways can the first, second and third prizes be awarded among ${n} competitors (no one gets two prizes)?`, `${n} জন প্রতিযোগীর মধ্যে প্রথম, দ্বিতীয় ও তৃতীয় পুরস্কার কত উপায়ে দেওয়া যায় (কেউ দুটো পুরস্কার পাবে না)?`],
        [2, `In how many ways can a captain and a vice-captain be chosen from ${n} players?`, `${n} জন খেলোয়াড় থেকে অধিনায়ক ও সহ-অধিনায়ক কত উপায়ে বাছা যায়?`],
        [3, `In how many ways can gold, silver and bronze medals be awarded to ${n} athletes (one medal each at most)?`, `${n} জন ক্রীড়াবিদের মধ্যে সোনা, রুপো ও ব্রোঞ্জ পদক কত উপায়ে দেওয়া যায় (কেউ একটির বেশি নয়)?`],
        [Math.min(4, n - 1), `How many different signals can be made by hoisting ${Math.min(4, n - 1)} flags one above another, out of ${n} flags of different colours?`, `${n}টি আলাদা রঙের পতাকা থেকে ${Math.min(4, n - 1)}টি একটির উপর আরেকটি তুলে কতগুলো আলাদা সংকেত তৈরি করা যায়?`],
      ][c];
      const r = Q[0], v = P(n, r);
      return mk({
        en: Q[1], bn: Q[2], ans: v, wrong: [C(n, r), n ** r, P(n, r - 1)],
        steps: ['পদ/পুরস্কার/অবস্থান আলাদা, তাই ক্রম গুরুত্বপূর্ণ → বিন্যাস', `উপায় = ${nP(n, r)} = ${prod(n, r)}`, `= ${f(v)}`],
        explain: X(
          `${n} জন (প্রার্থী / জিনিস) আছে; ${r}টি আলাদা পদ / পুরস্কার / অবস্থান পূরণ করতে হবে, একজন একটির বেশি পাবে না।`,
          'কত উপায়ে পদগুলো পূরণ করা যায়।',
          'পদগুলো আলাদা (যেমন সভাপতি ≠ সম্পাদক, উপরের পতাকা ≠ নিচের পতাকা), তাই "A সভাপতি, B সম্পাদক" আর "B সভাপতি, A সম্পাদক" আলাদা ফল — ক্রম গুরুত্বপূর্ণ → Permutation ⁿPᵣ।',
          [`প্রথম পদে ${n} জনের যেকোনো একজন → ${n} রকম।`, `সে আর অন্য পদ পাবে না, তাই পরের পদে ${n - 1} রকম; প্রতিটি পরের পদে 1 করে কমে।`, `গুণ: ${prod(n, r)}; ${mul(down(n, r))}।`],
          f(v),
          `আগে ${r} জন বাছাই ${nC(n, r)} = ${f(C(n, r))}, তারপর তাদের ${r}টি পদে বসানো ${r}! = ${fact(r)}: ${f(C(n, r))} × ${fact(r)} = ${f(v)} ✓`,
          `${f(C(n, r))} (ⁿCᵣ) লেখা — তাতে কে কোন পদ পেল সেটা গোনা হয় না। ${n}${sup(r)} লিখলে একজনকে একাধিক পদ দেওয়া হয়ে যায়।`,
        ),
        trick: 'পদগুলো আলাদা নাম (সভাপতি, সম্পাদক) হলে P; শুধু "কমিটির সদস্য" হলে C।',
      });
    },
  },
  {
    id: 'dist', lvl: 1, bn: 'প্রতিটি কাজে n রকম পছন্দ (nʳ)',
    gen() {
      const c = ri(0, 4), n = ri(2, 6), r = ri(3, 7);
      const Q = [
        [n, r, `In how many ways can ${r} letters be posted in ${n} letter boxes?`, `${r}টি চিঠি ${n}টি ডাকবাক্সে কত উপায়ে ফেলা যায়?`, 'প্রতিটি চিঠি যেকোনো বাক্সে'],
        [2, r + 3, `In how many ways can a student answer ${r + 3} true/false questions (all questions answered)?`, `একজন ছাত্র ${r + 3}টি সত্য/মিথ্যা প্রশ্নের (সবগুলোর) উত্তর কত উপায়ে দিতে পারে?`, 'প্রতিটি প্রশ্নে 2 রকম উত্তর'],
        [n + 2, r, `A test has ${r} multiple-choice questions, each with ${n + 2} options. In how many ways can all of them be answered?`, `একটি পরীক্ষায় ${r}টি MCQ, প্রতিটিতে ${n + 2}টি বিকল্প। সব প্রশ্নের উত্তর কত উপায়ে দেওয়া যায়?`, `প্রতিটি প্রশ্নে ${n + 2} রকম`],
        [n, r, `In how many ways can ${r} different prizes be given to ${n} boys, if a boy may receive any number of prizes?`, `${r}টি আলাদা পুরস্কার ${n} জন ছেলের মধ্যে কত উপায়ে দেওয়া যায়, যদি একজন যত খুশি পুরস্কার পেতে পারে?`, 'প্রতিটি পুরস্কার যেকোনো ছেলে পেতে পারে'],
        [n, r, `In how many ways can ${r} passengers choose among ${n} hotels, each passenger choosing one hotel?`, `${r} জন যাত্রী ${n}টি হোটেলের মধ্যে কত উপায়ে থাকার জায়গা বাছতে পারে (প্রত্যেকে একটি হোটেল)?`, 'প্রত্যেক যাত্রী যেকোনো হোটেল'],
      ][c];
      const [b, e] = Q, v = b ** e;
      return mk({
        en: Q[2], bn: Q[3], ans: v, wrong: [e ** b, b * e, P(Math.max(b, e), Math.min(b, e))].filter((x) => x !== v),
        steps: [`${Q[4]} → প্রতিবার ${b} রকম`, `মোট ${e}টি সিদ্ধান্ত, তাই ${Array(e).fill(b).join(' × ')}`, `= ${b}${sup(e)} = ${f(v)}`],
        explain: X(
          `মোট ${e}টি আলাদা সিদ্ধান্ত নিতে হবে; ${Q[4]} — অর্থাৎ প্রতিটির জন্য ${b}টি বিকল্প, আর একটির পছন্দ অন্যটিকে আটকায় না।`,
          'মোট কত উপায়।',
          `গণনার মূল নীতি: একটার পর একটা কাজ ("এবং") হলে উপায়গুলো গুণ হয়। ${e}টি কাজ, প্রতিটি ${b} রকমে → ${b} × ${b} × … (${e} বার) = ${b}${sup(e)}। যে জিনিসগুলো বিতরণ হচ্ছে / সিদ্ধান্ত নিচ্ছে তাদের সংখ্যা ঘাতে, বিকল্পের সংখ্যা ভিত্তিতে।`,
          [`প্রথমটির ${b} রকম, দ্বিতীয়টিরও ${b} রকম (আগেরটা যা-ই নিক) — এভাবে ${e}টি।`, `মোট = ${Array(e).fill(b).join(' × ')} = ${b}${sup(e)}।`, `গুণ করি: ${mul(Array(e).fill(b))}।`],
          f(v),
          `প্রতিটি ${e}টি জিনিস ${b}টির যেকোনো একটা নেয় — উল্টো ভাবে বিকল্পগুলো জিনিস বাছে না, তাই ${b}${sup(e)} (${e}${sup(b)} নয়) ✓`,
          `ভিত্তি আর ঘাত উল্টে ${e}${sup(b)} = ${f(e ** b)} লেখা, বা ${b} × ${e} = ${b * e} গুণ করে ফেলা।`,
        ),
        trick: 'যে জিনিসটা "বিতরণ হচ্ছে" (চিঠি, পুরস্কার) সেটা ঘাতে যায়; যে জিনিসে যাচ্ছে (বাক্স) সেটা ভিত্তি।',
      });
    },
  },
  {
    id: 'wordrep', lvl: 2, bn: 'পুনরাবৃত্ত অক্ষরসহ সাজানো',
    gen() {
      const w = pick(REPEAT), n = w.length, v = multi(w), r = denom(w);
      if (Math.random() < 0.35) {
        const [L, k] = pick(r), rest = w.split('').filter((c) => c !== L).join('') + '*', u = multi(rest);
        return mk({
          en: `In how many arrangements of the letters of '${w}' do all the ${L}'s come together?`,
          bn: `'${w}' শব্দের অক্ষরগুলোর কতগুলো সাজানোয় সব ${L} একসাথে থাকে?`,
          ans: u, wrong: [u * fact(k), v, multi(w.split('').filter((c) => c !== L).join('')), fact(n - k + 1)].filter((x) => x !== u),
          steps: [`${k}টি ${L}-কে একটি একক ধরো (একই অক্ষর, তাই ভেতরে সাজানো 1 রকম)`, `একক সংখ্যা = ${n} − ${k} + 1 = ${n - k + 1}; ${repNote(rest.replace('*', '')) }`, `সাজানো = ${formula(rest)}`, `= ${f(u)}`],
          explain: X(
            `'${w}' শব্দে ${n}টি অক্ষর; ${repNote(w)}। শর্ত: সব ${L} (${k}টি) একসাথে থাকবে।`,
            `সব ${L} পাশাপাশি থাকে এমন সাজানোর সংখ্যা।`,
            `"একসাথে" থাকলে ${k}টি ${L}-কে একটা প্যাকেট (একক) ভাবো। প্যাকেটের ভেতরে সব অক্ষর একই (${L}), তাই ভেতরে অদলবদলে নতুন কিছু হয় না। এবার প্যাকেট + বাকি অক্ষর সাজাই; বাকি অক্ষরে পুনরাবৃত্তি থাকলে n! ÷ (p! × q! …) নিয়ম।`,
            [`${L}-গুলো বাদে বাকি অক্ষর: ${w.split('').filter((x) => x !== L).join(', ')} (${n - k}টি)।`, `একক = ${n - k} + 1 (প্যাকেট) = ${n - k + 1}টি; এদের মধ্যে ${repNote(rest.replace('*', ''))}।`, `সাজানো = ${formula(rest)} = ${f(fact(n - k + 1))} ÷ ${f(fact(n - k + 1) / u)} = ${f(u)}।`],
            f(u),
            `শর্ত ছাড়া মোট সাজানো ${f(v)}; তার মধ্যে ${f(u)}টিতে ${L}-গুলো একসাথে — অংশটা মোটের চেয়ে ছোট, ঠিকই আছে ✓`,
            `প্যাকেটের ভেতরে ${k}! দিয়ে গুণ করে ${f(u * fact(k))} লেখা — একই অক্ষর অদলবদলে নতুন সাজানো হয় না।`,
          ),
          trick: 'একই অক্ষরগুলোর ব্লকের ভেতরে অদলবদলে নতুন সাজানো হয় না — k! দিয়ে গুণ কোরো না।',
        });
      }
      return mk({
        en: pick([`In how many different ways can the letters of the word '${w}' be arranged?`, `How many distinct words (with or without meaning) can be formed using all the letters of '${w}'?`, `Find the number of distinct permutations of the letters of the word '${w}'.`]),
        bn: `'${w}' শব্দের অক্ষরগুলো কত রকমভাবে সাজানো যায়?`,
        ans: v, wrong: [fact(n), v * 2, fact(n) / fact(r[0][1])].filter((x) => x !== v),
        steps: [`মোট অক্ষর ${n}টি; ${repNote(w)}`, 'একই অক্ষর অদলবদল করলে নতুন সাজানো হয় না, তাই তাদের ক্রমগুলো ভাগ করে বাদ দিতে হয়', `উপায় = ${formula(w)}`, `= ${f(fact(n))} ÷ ${f(fact(n) / v)}`, `= ${f(v)}`],
        explain: X(
          `'${w}' শব্দে মোট ${n}টি অক্ষর; ${repNote(w)}।`,
          'সব অক্ষর দিয়ে কত রকম আলাদা সাজানো হয়।',
          `সব অক্ষর আলাদা হলে উত্তর হত ${n}!। কিন্তু একই অক্ষর (যেমন দুটো ${r[0][0]}) নিজেদের মধ্যে জায়গা বদলালে শব্দটা একই দেখায়, অথচ ${n}!-এ সেটা আলাদা গোনা হয়েছে। তাই প্রতিটি পুনরাবৃত্ত অক্ষরের জন্য (যতবার আছে)! দিয়ে ভাগ: n! ÷ (p! × q! × …)।`,
          [`${n}! = ${f(fact(n))}।`, `ভাগের অংশ: ${r.map(([c, kk]) => `${c}-এর জন্য ${kk}! = ${fact(kk)}`).join(', ')} → গুণফল ${f(fact(n) / v)}।`, `${f(fact(n))} ÷ ${f(fact(n) / v)} = ${f(v)}।`],
          f(v),
          `ছোট উদাহরণে নিয়মটা: 'AAB' → AAB, ABA, BAA = 3 = 3! ÷ 2! ✓; একই নিয়মে '${w}'-এ ${f(v)}।`,
          `ভাগ না করে ${n}! = ${f(fact(n))} লেখা, বা কোনো একটা পুনরাবৃত্ত অক্ষরের ভাগ বাদ দেওয়া — প্রতিটি পুনরাবৃত্ত অক্ষরের জন্য আলাদা ভাগ লাগে।`,
        ),
        trick: 'প্রতিটি পুনরাবৃত্ত অক্ষরের জন্য আলাদা ফ্যাক্টোরিয়াল দিয়ে ভাগ করো — একটিও বাদ দিও না।',
      });
    },
  },
  {
    id: 'row', lvl: 2, bn: 'সারিতে সাজানো: একসাথে / কখনো একসাথে নয়',
    gen() {
      const n = ri(4, 12), k = n >= 5 && Math.random() < 0.35 ? 3 : 2, tog = k === 3 || Math.random() < 0.5;
      const cx = pick([['persons', 'be seated in a row', 'sit', ' জনকে একটি সারিতে বসানো', ' জন'], ['different books', 'be arranged on a shelf', 'are placed', 'টি আলাদা বই একটি তাকে সাজানো', 'টি বই'], ['students', 'stand in a queue', 'stand', ' জন ছাত্রকে একটি লাইনে দাঁড় করানো', ' জন'], ['friends', 'be seated on a bench', 'sit', ' জন বন্ধুকে একটি বেঞ্চে বসানো', ' জন'], ['children', 'stand in a line for a photograph', 'stand', ' জন শিশুকে ছবির জন্য এক লাইনে দাঁড় করানো', ' জন']]);
      const t = fact(k) * fact(n - k + 1), v = tog ? t : fact(n) - t, kw = k === 2 ? 'two' : 'three';
      return mk({
        en: `In how many ways can ${n} ${cx[0]} ${cx[1]} if ${kw} particular ${cx[0].replace('different ', '')} ${tog ? 'are always together' : 'are never together'}?`,
        bn: `${n}${cx[3]} যায় কতভাবে, যদি নির্দিষ্ট ${k}${cx[4]} ${tog ? 'সবসময় পাশাপাশি থাকে' : 'কখনো পাশাপাশি না থাকে'}?`,
        ans: v, wrong: tog ? [fact(n - k + 1), fact(n), k * fact(n - k)] : [t, fact(n) - fact(n - 1), fact(n)],
        steps: tog
          ? [`নির্দিষ্ট ${k}টিকে একটি একক ধরো`, `মোট একক = ${n} − ${k} + 1 = ${n - k + 1}টি → সাজানো ${n - k + 1}! = ${f(fact(n - k + 1))}`, `এককের ভেতরে ${k}! = ${fact(k)} ভাবে`, `মোট = ${f(fact(n - k + 1))} × ${fact(k)} = ${f(v)}`]
          : [`মোট সাজানো = ${n}! = ${f(fact(n))}`, `পাশাপাশি থাকার উপায় = ${n - 1}! × 2 = ${f(t)}`, `কখনো পাশাপাশি নয় = ${f(fact(n))} − ${f(t)}`, `= ${f(v)}`],
        explain: tog ? X(
          `${n}${cx[4]}কে এক সারিতে সাজাতে হবে; নির্দিষ্ট ${k}${cx[4]} সবসময় পাশাপাশি থাকবে।`,
          'কত রকম সাজানো সম্ভব।',
          `"একসাথে" শর্তে ওই ${k}${cx[4]}কে একটা ব্যাগে ভরে একটি একক ধরো। তখন একক সংখ্যা = ${n} − ${k} + 1। এককগুলো সারিতে (একক)! রকমে সাজে, আর ব্যাগের ভেতরে ${k}${cx[4]} নিজেদের মধ্যে ${k}! রকমে — দুটো একসাথে ঘটে, তাই গুণ।`,
          [`একক = ${n} − ${k} + 1 = ${n - k + 1}টি।`, `এককগুলো সাজানো = ${n - k + 1}! = ${f(fact(n - k + 1))}।`, `ব্যাগের ভেতরে সাজানো = ${k}! = ${fact(k)}।`, `মোট = ${f(fact(n - k + 1))} × ${fact(k)} = ${f(v)}।`],
          f(v),
          `শর্ত ছাড়া মোট ${n}! = ${f(fact(n))}; শর্তসহ সংখ্যা তার চেয়ে কম হওয়াই উচিত — ${f(v)} < ${f(fact(n))} ✓`,
          `ভেতরের ${k}! গুণ করতে ভুলে ${f(fact(n - k + 1))} লেখা — ব্যাগের ভেতরে ক্রম বদলালেও সারিটা বদলায়।`,
        ) : X(
          `${n}${cx[4]}কে এক সারিতে সাজাতে হবে; নির্দিষ্ট 2${cx[4]} কখনো পাশাপাশি থাকবে না।`,
          'কত রকম সাজানো সম্ভব।',
          'সরাসরি "পাশাপাশি নয়" গোনা কঠিন, উল্টোটা (পাশাপাশি) গোনা সহজ। তাই: পাশাপাশি নয় = মোট সাজানো − পাশাপাশি থাকা সাজানো। পাশাপাশি থাকা গুনতে দুজনকে একটা একক ধরি।',
          [`শর্ত ছাড়া মোট = ${n}! = ${f(fact(n))}।`, `দুজনকে একক ধরলে একক ${n - 1}টি → ${n - 1}! = ${f(fact(n - 1))}; ভেতরে 2! = 2 → পাশাপাশি = ${f(fact(n - 1))} × 2 = ${f(t)}।`, `পাশাপাশি নয় = ${f(fact(n))} − ${f(t)} = ${f(v)}।`],
          f(v),
          `পাশাপাশি (${f(t)}) + পাশাপাশি নয় (${f(v)}) = ${f(t + v)} = ${n}! ✓`,
          `পাশাপাশি থাকার সংখ্যা ${f(t)}-কেই উত্তর ধরা, বা 2 দিয়ে গুণ ভুলে ${f(fact(n) - fact(n - 1))} লেখা।`,
        ),
        trick: '"কখনো একসাথে নয়" = মোট − "একসাথে"। এককের ভেতরের সাজানো (k!) গুণ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'digits', lvl: 2, bn: 'অঙ্ক দিয়ে সংখ্যা গঠন',
    gen() {
      const zero = Math.random() < 0.4, rep = Math.random() < 0.3;
      const n = ri(4, 7), k = ri(2, Math.min(4, n - 1));
      const pool = [...(zero ? [0] : []), ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, zero ? n - 1 : n)].sort((a, b) => a - b);
      const ds = pool.join(', ');
      if (rep) {
        const v = zero ? (n - 1) * n ** (k - 1) : n ** k;
        return mk({
          en: `How many ${k}-digit numbers can be formed using the digits ${ds}, if repetition of digits is allowed?`,
          bn: `${ds} অঙ্কগুলো দিয়ে কতগুলো ${k}-অঙ্কের সংখ্যা গঠন করা যায়, যদি অঙ্ক পুনরাবৃত্তি করা যায়?`,
          ans: v, wrong: zero ? [n ** k, P(n, k), (n - 1) ** k] : [P(n, k), k ** n, C(n, k)],
          steps: zero
            ? ['পুনরাবৃত্তি চলবে, কিন্তু প্রথম ঘরে 0 বসবে না', `প্রথম ঘর: ${n - 1} রকম; বাকি ${k - 1}টি ঘর: প্রতিটিতে ${n} রকম`, `= ${n - 1} × ${n}${sup(k - 1)}`, `= ${f(v)}`]
            : ['পুনরাবৃত্তি চলবে, তাই প্রতিটি ঘরে সব অঙ্কই বসতে পারে', `প্রতিটি ঘরে ${n} রকম, ${k}টি ঘর`, `= ${n}${sup(k)} = ${Array(k).fill(n).join(' × ')}`, `= ${f(v)}`],
          explain: zero ? X(
            `অঙ্ক: ${ds} (মোট ${n}টি, এর মধ্যে 0 আছে)। ${k}-অঙ্কের সংখ্যা বানাতে হবে, অঙ্ক পুনরাবৃত্তি চলবে।`,
            `কতগুলো ${k}-অঙ্কের সংখ্যা হয়।`,
            `ঘর পদ্ধতি: ${k}টি ঘর আঁকো, প্রতিটি ঘরে কত রকম অঙ্ক বসতে পারে লিখে গুণ করো। প্রথম ঘরে 0 বসলে সংখ্যাটা আর ${k}-অঙ্কের থাকে না (যেমন 0${pool[1]}${pool[1]} আসলে ছোট সংখ্যা), তাই প্রথম ঘরে 0 বাদ।`,
            [`প্রথম ঘর: 0 বাদে ${n - 1} রকম।`, `পুনরাবৃত্তি চলে, তাই বাকি ${k - 1}টি ঘরের প্রতিটিতে সব ${n}টি অঙ্ক (0 সহ) বসতে পারে → ${n}${sup(k - 1)} = ${f(n ** (k - 1))}।`, `মোট = ${n - 1} × ${f(n ** (k - 1))} = ${f(v)}।`],
            f(v),
            `অন্যভাবে: 0 সহ সব ${n}${sup(k)} = ${f(n ** k)} সাজানো থেকে 0 দিয়ে শুরু হওয়া ${n}${sup(k - 1)} = ${f(n ** (k - 1))}টি বাদ → ${f(n ** k - n ** (k - 1))} ✓`,
            `0-এর কথা ভুলে ${n}${sup(k)} = ${f(n ** k)} লেখা, বা পুনরাবৃত্তি থাকা সত্ত্বেও ঘরে ঘরে বিকল্প কমিয়ে ফেলা।`,
          ) : X(
            `অঙ্ক: ${ds} (মোট ${n}টি, 0 নেই)। ${k}-অঙ্কের সংখ্যা বানাতে হবে, অঙ্ক পুনরাবৃত্তি চলবে।`,
            `কতগুলো ${k}-অঙ্কের সংখ্যা হয়।`,
            `ঘর পদ্ধতি: ${k}টি ঘর, প্রতিটি ঘরে কত রকম বসে লিখে গুণ করো। পুনরাবৃত্তি চলে বলে একটা অঙ্ক ব্যবহার করলেও পরের ঘরে আবার সেটা বসতে পারে — তাই প্রতিটি ঘরে পুরো ${n} রকম।`,
            [`প্রতিটি ঘরে ${n} রকম, ঘর ${k}টি।`, `মোট = ${Array(k).fill(n).join(' × ')} = ${n}${sup(k)}।`, `গুণ: ${mul(Array(k).fill(n))}।`],
            f(v),
            `পুনরাবৃত্তি না চললে হত ${nP(n, k)} = ${f(P(n, k))}; পুনরাবৃত্তি চললে বেশি সংখ্যা হবে — ${f(v)} > ${f(P(n, k))} ✓`,
            `${nP(n, k)} = ${f(P(n, k))} লেখা (পুনরাবৃত্তি চলবে কথাটা খেয়াল না করা), বা ${k}${sup(n)} লিখে ভিত্তি-ঘাত উল্টানো।`,
          ),
          trick: 'পুনরাবৃত্তি থাকলে nᵏ (0 থাকলে প্রথম ঘরে n − 1), না থাকলে ⁿPₖ।',
        });
      }
      const v = zero ? (n - 1) * P(n - 1, k - 1) : P(n, k);
      return mk({
        en: `How many ${k}-digit numbers can be formed using the digits ${ds}, if no digit is repeated?`,
        bn: `${ds} অঙ্কগুলো দিয়ে কতগুলো ${k}-অঙ্কের সংখ্যা গঠন করা যায়, যদি কোনো অঙ্ক পুনরাবৃত্ত না হয়?`,
        ans: v, wrong: zero ? [P(n, k), n ** k, (n - 1) * P(n - 2, k - 1)] : [C(n, k), n ** k, P(n, k - 1)],
        steps: zero
          ? ['প্রথম ঘরে 0 বসতে পারে না', `প্রথম ঘর: ${n - 1} রকম (0 বাদে)`, `বাকি ${k - 1}টি ঘর: বাকি ${n - 1}টি অঙ্ক থেকে ${nP(n - 1, k - 1)} = ${f(P(n - 1, k - 1))}`, `মোট = ${n - 1} × ${f(P(n - 1, k - 1))} = ${f(v)}`]
          : [`${n}টি অঙ্ক থেকে ${k}টি ঘর সাজানো`, `= ${nP(n, k)} = ${prod(n, k)}`, `= ${f(v)}`],
        explain: zero ? X(
          `অঙ্ক: ${ds} (মোট ${n}টি, এর মধ্যে 0 আছে)। ${k}-অঙ্কের সংখ্যা, কোনো অঙ্ক দুবার নয়।`,
          `কতগুলো ${k}-অঙ্কের সংখ্যা হয়।`,
          'ঘর পদ্ধতি: শর্তওয়ালা ঘর আগে ভরাও। প্রথম ঘরে 0 বসলে সংখ্যাটা ছোট হয়ে যায় (আসলে এক অঙ্ক কম), তাই প্রথম ঘর আগে ভরাই 0 বাদ দিয়ে; তারপর বাকি অঙ্ক দিয়ে বাকি ঘর (পুনরাবৃত্তি নেই, তাই প্রতি ঘরে 1 করে কমে)।',
          [`প্রথম ঘর: 0 বাদে ${n - 1} রকম।`, `একটা অঙ্ক খরচ হল, কিন্তু 0 এখন ব্যবহার করা যায় — তাই বাকি থাকে ${n - 1}টি অঙ্ক।`, `বাকি ${k - 1}টি ঘর: ${nP(n - 1, k - 1)} = ${prod(n - 1, k - 1)} = ${f(P(n - 1, k - 1))}।`, `মোট = ${n - 1} × ${f(P(n - 1, k - 1))} = ${f(v)}।`],
          f(v),
          `অন্যভাবে: সব সাজানো ${nP(n, k)} = ${f(P(n, k))} থেকে 0 দিয়ে শুরু হওয়া ${nP(n - 1, k - 1)} = ${f(P(n - 1, k - 1))}টি বাদ → ${f(P(n, k) - P(n - 1, k - 1))} ✓`,
          `সরাসরি ${nP(n, k)} = ${f(P(n, k))} লেখা — তাতে 0 দিয়ে শুরু হওয়া "সংখ্যা"ও গোনা হয়ে যায়।`,
        ) : X(
          `অঙ্ক: ${ds} (মোট ${n}টি, 0 নেই)। ${k}-অঙ্কের সংখ্যা, কোনো অঙ্ক দুবার নয়।`,
          `কতগুলো ${k}-অঙ্কের সংখ্যা হয়।`,
          `${k}টি ঘর; সংখ্যায় অঙ্কের ক্রম বদলালে নতুন সংখ্যা (12 ≠ 21), আর পুনরাবৃত্তি নেই — তাই Permutation ${nP(n, k)}: প্রথম ঘরে ${n} রকম, পরের ঘরে ${n - 1} রকম…`,
          [`প্রথম ঘর ${n} রকম, তারপর প্রতি ঘরে 1 করে কমে।`, `${nP(n, k)} = ${prod(n, k)}।`, `গুণ: ${mul(down(n, k))}।`],
          f(v),
          `${nC(n, k)} × ${k}! = ${f(C(n, k))} × ${fact(k)} = ${f(v)} ✓ (অঙ্ক বাছাই × সাজানো)`,
          `${nC(n, k)} = ${f(C(n, k))} লেখা — শুধু অঙ্ক বাছাই করলে সংখ্যা তৈরি হয় না, সাজাতেও হয়। ${n}${sup(k)} লিখলে পুনরাবৃত্তি ধরা হয়ে যায়।`,
        ),
        trick: zero ? `0 থাকলে প্রথমে প্রথম ঘরটা ভরাও; ${nP(n, k)} নিলে 0 দিয়ে শুরু হওয়া সংখ্যাও গোনা হয়ে যায়।` : 'ঘর আঁকো: _ _ _ — প্রতিটি ঘরে কত রকম বসতে পারে লিখে গুণ করো।',
      });
    },
  },
  {
    id: 'committee', lvl: 2, bn: 'কমিটি গঠন',
    gen() {
      const m = ri(4, 9), w = ri(3, 8), a = ri(1, Math.min(4, m - 1)), b = ri(1, Math.min(3, w - 1)), v = C(m, a) * C(w, b);
      const g = pick([['men', 'women', 'man', 'woman', 'পুরুষ', 'মহিলা'], ['boys', 'girls', 'boy', 'girl', 'ছেলে', 'মেয়ে'], ['teachers', 'students', 'teacher', 'student', 'শিক্ষক', 'ছাত্র']]);
      return mk({
        en: `A committee of ${a} ${a > 1 ? g[0] : g[2]} and ${b} ${b > 1 ? g[1] : g[3]} is to be formed from ${m} ${g[0]} and ${w} ${g[1]}. In how many ways can it be done?`,
        bn: `${m} জন ${g[4]} ও ${w} জন ${g[5]} থেকে ${a} জন ${g[4]} ও ${b} জন ${g[5]}-এর একটি কমিটি গঠন করতে হবে। কত উপায়ে করা যায়?`,
        ans: v, wrong: [C(m, a) + C(w, b), C(m + w, a + b), P(m, a) * P(w, b)],
        steps: [`${g[4]} বাছাই: ${nC(m, a)} = ${f(C(m, a))}`, `${g[5]} বাছাই: ${nC(w, b)} = ${f(C(w, b))}`, 'দুটো কাজই একসাথে করতে হবে ("এবং") → গুণ', `= ${f(C(m, a))} × ${f(C(w, b))} = ${f(v)}`],
        trick: '"এবং" (AND) হলে গুণ, "অথবা" (OR) হলে যোগ।',
      });
    },
  },
  {
    id: 'ncr', lvl: 2, bn: 'ⁿCₐ = ⁿC_b থেকে n',
    gen() {
      if (Math.random() < 0.5) {
        const n = ri(10, 25), a = ri(2, Math.floor((n - 1) / 2)), b = n - a, k = pick([2, 3]), v = C(n, k);
        return mk({
          en: `If ⁿC${sub(a)} = ⁿC${sub(b)}, find ⁿC${sub(k)}.`,
          bn: `যদি ⁿC${sub(a)} = ⁿC${sub(b)} হয়, তবে ⁿC${sub(k)} কত?`,
          ans: v, wrong: [C(b - a, k), P(n, k), C(n - 1, k)],
          steps: ['ⁿCₐ = ⁿC_b এবং a ≠ b হলে a + b = n', `n = ${a} + ${b} = ${n}`, `ⁿC${sub(k)} = ${nC(n, k)} = (${prod(n, k)}) ÷ ${k}!`, `= ${f(v)}`],
          trick: 'ⁿCᵣ = ⁿCₙ₋ᵣ — তাই দুটো ভিন্ন r-এর যোগফলই n।',
        });
      }
      const n = ri(5, 30), v = P(n, 2);
      return mk({
        en: `If ⁿP₂ = ${f(v)}, find n.`, bn: `যদি ⁿP₂ = ${f(v)} হয়, তবে n কত?`,
        ans: n, wrong: [n + 1, n - 1, Math.round(Math.sqrt(v / 2))],
        steps: ['ⁿP₂ = n(n − 1)', `n(n − 1) = ${f(v)}`, `পরপর দুটি সংখ্যার গুণফল ${f(v)} = ${n} × ${n - 1}`, `n = ${n}`],
        trick: `√${f(v)} ≈ ${f(Math.sqrt(v))}; তার ঠিক উপরের পূর্ণসংখ্যাই n।`,
      });
    },
  },
  {
    id: 'poly', lvl: 2, bn: 'বহুভুজের কর্ণ ও ত্রিভুজ',
    gen() {
      const n = ri(5, 30), d = (n * (n - 3)) / 2, c = ri(0, 3);
      if (c === 0) return mk({
        en: `How many diagonals does a polygon with ${n} sides have?`, bn: `${n} বাহুবিশিষ্ট বহুভুজের কর্ণ কতগুলো?`,
        ans: d, wrong: [C(n, 2), n * (n - 3), d + n],
        steps: [`যেকোনো 2টি শীর্ষ যোগ করলে রেখাংশ: ${nC(n, 2)} = ${C(n, 2)}`, `এর মধ্যে ${n}টি হলো বাহু`, `কর্ণ = ${C(n, 2)} − ${n} = ${d}`],
        trick: 'কর্ণ = n(n − 3)/2।',
      });
      if (c === 1) return mk({
        en: `A polygon has ${d} diagonals. How many sides does it have?`, bn: `একটি বহুভুজের ${d}টি কর্ণ আছে। এর বাহু কতগুলো?`,
        ans: n, wrong: [n + 1, n - 1, n + 3],
        steps: [`n(n − 3)/2 = ${d}`, `n(n − 3) = ${2 * d}`, `${n} × ${n - 3} = ${2 * d}`, `n = ${n}`],
        trick: `n(n − 3) = 2 × কর্ণ; দুটি সংখ্যা যাদের পার্থক্য 3 খোঁজো।`,
      });
      if (c === 2) return mk({
        en: `How many triangles can be formed by joining the vertices of a polygon with ${n} sides?`, bn: `${n} বাহুবিশিষ্ট বহুভুজের শীর্ষবিন্দুগুলো যোগ করে কতগুলো ত্রিভুজ গঠন করা যায়?`,
        ans: C(n, 3), wrong: [P(n, 3), C(n, 2), C(n, 3) - n],
        steps: ['কোনো তিনটি শীর্ষ একরেখায় নেই', `ত্রিভুজ = ${nC(n, 3)} = (${prod(n, 3)}) ÷ 6`, `= ${f(C(n, 3))}`],
        trick: 'তিনটি শীর্ষ বাছলেই একটি ত্রিভুজ — ⁿC₃।',
      });
      const k = ri(2, 8), m = 2 * k + 3;
      return mk({
        en: `The number of diagonals of a polygon is ${k} times the number of its sides. Find the number of sides.`, bn: `একটি বহুভুজের কর্ণের সংখ্যা তার বাহুর সংখ্যার ${k} গুণ। বাহু কতগুলো?`,
        ans: m, wrong: [2 * k, 2 * k + 1, k + 3],
        steps: [`n(n − 3)/2 = ${k}n`, `n − 3 = ${2 * k}`, `n = ${m}`],
        trick: 'কর্ণ = k × বাহু হলে n = 2k + 3।',
      });
    },
  },
  {
    id: 'incl', lvl: 2, bn: 'নির্দিষ্ট ব্যক্তি সবসময় থাকবে / থাকবে না',
    gen() {
      const ctx = pick([['cricket team of', 'players', 'জন খেলোয়াড় থেকে', 'জনের ক্রিকেট দল'], ['committee of', 'persons', 'জন ব্যক্তি থেকে', 'জনের কমিটি'], ['group of', 'students', 'জন ছাত্র থেকে', 'জনের দল']]);
      const n = ri(8, 16), r = ri(3, Math.min(11, n - 3)), p = ri(1, 2), mode = pick(['in', 'out', 'mix']);
      if (mode === 'mix') {
        const v = C(n - 2, r - 1);
        return mk({
          en: `A ${ctx[0]} ${r} is to be chosen from ${n} ${ctx[1]}. In how many ways can it be done if a particular person must be included and another particular person must be excluded?`,
          bn: `${n} ${ctx[2]} ${r} ${ctx[3]} বাছতে হবে, যেখানে একজন নির্দিষ্ট ব্যক্তি অবশ্যই থাকবে এবং আরেকজন নির্দিষ্ট ব্যক্তি থাকবে না। কত উপায়ে?`,
          ans: v, wrong: [C(n - 1, r - 1), C(n - 2, r), C(n, r)].filter((x) => x !== v),
          steps: ['যে থাকবে তাকে আগেই নিলাম; যে থাকবে না তাকে বাদ দিলাম', `বাকি ${n - 2} জন থেকে আরও ${r - 1} জন`, `= ${nC(n - 2, r - 1)} = ${f(v)}`],
          trick: 'অবশ্যই থাকবে → n ও r দুটো থেকেই বাদ; থাকবে না → শুধু n থেকে বাদ।',
        });
      }
      const inn = mode === 'in', v = inn ? C(n - p, r - p) : C(n - p, r);
      return mk({
        en: `In how many ways can a ${ctx[0]} ${r} be chosen from ${n} ${ctx[1]} if ${p === 1 ? 'a particular person is' : 'two particular persons are'} ${inn ? 'always included' : 'never included'}?`,
        bn: `${n} ${ctx[2]} ${r} ${ctx[3]} কত উপায়ে বাছা যায়, যদি ${p === 1 ? 'একজন নির্দিষ্ট ব্যক্তি' : 'দুজন নির্দিষ্ট ব্যক্তি'} ${inn ? 'সবসময় থাকে' : 'কখনো না থাকে'}?`,
        ans: v, wrong: [inn ? C(n - p, r) : C(n - p, r - p), C(n, r), C(n, r - p)].filter((x) => x !== v),
        steps: inn ? [`${p} জনকে আগেই দলে নিলাম`, `বাকি ${n - p} জন থেকে ${r - p} জন বাছাই`, `= ${nC(n - p, r - p)} = ${f(v)}`] : [`${p} জনকে বাদ দিলাম`, `বাকি ${n - p} জন থেকে ${r} জন বাছাই`, `= ${nC(n - p, r)} = ${f(v)}`],
        trick: 'অবশ্যই থাকবে: ⁿ⁻ᵖCᵣ₋ₚ; কখনো থাকবে না: ⁿ⁻ᵖCᵣ।',
      });
    },
  },
  {
    id: 'subset', lvl: 2, bn: 'অন্তত একটি বাছাই (2ⁿ − 1)',
    gen() {
      const c = ri(0, 3), n = ri(3, 10);
      if (c === 3) {
        const p = ri(2, 8), q = ri(2, 8), s = ri(1, 4), v = (p + 1) * (q + 1) * (s + 1) - 1;
        return mk({
          en: `A basket has ${p} identical apples, ${q} identical mangoes and ${s} identical bananas. In how many ways can a selection of at least one fruit be made?`,
          bn: `একটি ঝুড়িতে ${p}টি একই রকম আপেল, ${q}টি একই রকম আম ও ${s}টি একই রকম কলা আছে। অন্তত একটি ফল কত উপায়ে বাছা যায়?`,
          ans: v, wrong: [(p + 1) * (q + 1) * (s + 1), 2 ** (p + q + s) - 1, p * q * s],
          steps: ['একই রকম জিনিস হলে শুধু সংখ্যাটা বাছতে হয়', `আপেল 0 থেকে ${p} → ${p + 1} রকম; আম ${q + 1} রকম; কলা ${s + 1} রকম`, `মোট = ${p + 1} × ${q + 1} × ${s + 1} = ${(p + 1) * (q + 1) * (s + 1)}`, `কিছুই না নেওয়া বাদ: ${f(v)}`],
          trick: 'একই রকম p টি জিনিস থেকে বাছাই p + 1 রকম (0 সহ); শেষে "কিছুই না" 1 বাদ দাও।',
        });
      }
      const Q = [
        [`In how many ways can a person invite one or more of his ${n} friends to dinner?`, `একজন তার ${n} জন বন্ধুর মধ্যে এক বা একাধিক জনকে কত উপায়ে নিমন্ত্রণ করতে পারে?`],
        [`A question paper has ${n} questions. In how many ways can a student attempt at least one question?`, `একটি প্রশ্নপত্রে ${n}টি প্রশ্ন। একজন ছাত্র অন্তত একটি প্রশ্নের উত্তর কত উপায়ে দিতে পারে?`],
        [`In how many ways can a selection of at least one be made from ${n} different books?`, `${n}টি আলাদা বই থেকে অন্তত একটি বই কত উপায়ে বাছা যায়?`],
      ][c];
      const v = 2 ** n - 1;
      return mk({
        en: Q[0], bn: Q[1], ans: v, wrong: [2 ** n, n * n, fact(n) - 1].filter((x) => x !== v),
        steps: ['প্রতিটি জিনিসের জন্য 2টি সিদ্ধান্ত: নেব / নেব না', `মোট = 2${sup(n)} = ${2 ** n}`, `"একটিও না" বাদ: ${2 ** n} − 1 = ${f(v)}`],
        trick: `ⁿC₁ + ⁿC₂ + … + ⁿCₙ = 2ⁿ − 1।`,
      });
    },
  },
  {
    id: 'wordc', lvl: 3, bn: 'শর্তসহ শব্দ সাজানো (স্বরবর্ণ)',
    gen() {
      let w, vs, cs;
      do { w = pick([...DISTINCT, ...REPEAT]); vs = [...w].filter((c) => VOW.includes(c)).join(''); cs = [...w].filter((c) => !VOW.includes(c)).join(''); } while (vs.length < 2 || cs.length < 2);
      const tot = multi(w), inV = multi(vs), out = multi(cs + '*'), tog = out * inV, kind = ri(0, 2);
      if (kind === 2) {
        const L = pick([...new Set(w)]), rest = w.replace(L, ''), v = multi(rest);
        return mk({
          en: `How many arrangements of the letters of the word '${w}' begin with the letter ${L}?`,
          bn: `'${w}' শব্দের অক্ষরগুলোর কতগুলো সাজানো ${L} দিয়ে শুরু হয়?`,
          ans: v, wrong: [tot, fact(w.length - 1), v * 2],
          steps: [`প্রথম ঘরে ${L} বসিয়ে দাও (1 উপায়)`, `বাকি অক্ষর: ${rest} (${rest.length}টি; ${repNote(rest)})`, `সাজানো = ${formula(rest)}`, `= ${f(v)}`],
          trick: 'নির্দিষ্ট অক্ষর ঘরে বসিয়ে দাও, তারপর বাকিগুলোর সাধারণ সাজানো।',
        });
      }
      const never = kind === 1;
      return mk({
        en: `In how many ways can the letters of the word '${w}' be arranged so that the vowels ${never ? 'never come together' : 'always come together'}?`,
        bn: `'${w}' শব্দের অক্ষরগুলো কতভাবে সাজানো যায় যাতে স্বরবর্ণগুলো ${never ? 'কখনো একসাথে না থাকে' : 'সবসময় একসাথে থাকে'}?`,
        ans: never ? tot - tog : tog, wrong: never ? [tog, tot, tot - out] : [out, tot - tog, fact(cs.length + 1) * fact(vs.length)],
        steps: [
          `স্বরবর্ণ: ${vs} (${vs.length}টি), ব্যঞ্জনবর্ণ: ${cs} (${cs.length}টি)`,
          `সব স্বরবর্ণকে একটি বাক্স ধরো → ${cs.length} + 1 = ${cs.length + 1}টি একক; সাজানো = ${formula(cs + '*')} = ${f(out)}`,
          `বাক্সের ভেতরে স্বরবর্ণ সাজানো = ${formula(vs)} = ${f(inV)}`,
          `একসাথে = ${f(out)} × ${f(inV)} = ${f(tog)}`,
          ...(never ? [`মোট সাজানো = ${formula(w)} = ${f(tot)}`, `কখনো একসাথে নয় = ${f(tot)} − ${f(tog)} = ${f(tot - tog)}`] : []),
        ],
        trick: never ? '"never together" = মোট − "সবসময় একসাথে"।' : 'বাক্সের বাইরে আর ভেতরে — দুবার সাজাতে হয়, তারপর গুণ।',
      });
    },
  },
  {
    id: 'circle', lvl: 3, bn: 'বৃত্তাকার সাজানো',
    gen() {
      const n = ri(4, 12), c = ri(0, 3), pp = pick(PEOPLE);
      if (c === 0) return mk({
        en: pick([`In how many ways can ${n} ${pp[0]} be seated around a round table?`, `${n} ${pp[0]} are to sit around a circular table. In how many different ways can they be seated?`]),
        bn: `${n} ${pp[1]}কে একটি গোল টেবিলের চারপাশে কতভাবে বসানো যায়?`,
        ans: fact(n - 1), wrong: [fact(n), fact(n - 1) / 2, fact(n - 2)],
        steps: ['গোল টেবিলে একজনকে স্থির ধরলে বাকিদের সাপেক্ষে অবস্থান ঠিক হয়', `বাকি ${n - 1} জনকে সাজানো = (${n} − 1)!`, `= ${n - 1}! = ${f(fact(n - 1))}`],
        trick: 'সারিতে n!, গোলে (n − 1)! — কারণ গোলে সবাই এক ঘর ঘুরলে একই সাজানো।',
      });
      if (c === 1) {
        const it = pick([['different beads be strung into a necklace', 'টি আলাদা পুঁতি দিয়ে একটি মালা গাঁথা'], ['different flowers be made into a garland', 'টি আলাদা ফুল দিয়ে একটি মালা তৈরি করা'], ['different keys be put on a key ring', 'টি আলাদা চাবি একটি রিং-এ পরানো']]);
        return mk({
          en: `In how many ways can ${n} ${it[0]}?`, bn: `${n}${it[1]} যায় কতভাবে?`,
          ans: fact(n - 1) / 2, wrong: [fact(n - 1), fact(n) / 2, fact(n)],
          steps: [`গোল সাজানো = (${n} − 1)! = ${f(fact(n - 1))}`, 'মালা/রিং উল্টে দিলে ঘড়ির কাঁটার দিক আর উল্টো দিক একই হয়ে যায়', `তাই ÷ 2 → ${f(fact(n - 1))} ÷ 2 = ${f(fact(n - 1) / 2)}`],
          trick: 'মালা / চুড়ি / চাবির রিং — উল্টানো যায় বলে (n − 1)!/2।',
        });
      }
      const tog = 2 * fact(n - 2);
      if (c === 2) return mk({
        en: `In how many ways can ${n} ${pp[0]} sit around a round table so that two particular ${pp[0]} always sit together?`,
        bn: `${n} ${pp[1]} একটি গোল টেবিলে কতভাবে বসতে পারে যাতে নির্দিষ্ট দুজন সবসময় পাশাপাশি থাকে?`,
        ans: tog, wrong: [fact(n - 1), fact(n - 2), 2 * fact(n - 1)],
        steps: ['দুজনকে একটি একক ধরো', `মোট একক ${n - 1}টি → গোলে সাজানো (${n - 1} − 1)! = ${f(fact(n - 2))}`, 'দুজন নিজেদের মধ্যে 2 ভাবে', `মোট = ${f(fact(n - 2))} × 2 = ${f(tog)}`],
        trick: 'একক বানানোর পর গোলের নিয়ম (এককসংখ্যা − 1)! প্রয়োগ করো।',
      });
      const v = fact(n - 1) - tog;
      return mk({
        en: `In how many ways can ${n} ${pp[0]} be seated around a round table if two particular ${pp[0]} must not sit next to each other?`,
        bn: `${n} ${pp[1]}কে একটি গোল টেবিলে কতভাবে বসানো যায় যাতে নির্দিষ্ট দুজন পাশাপাশি না বসে?`,
        ans: v, wrong: [tog, fact(n - 1), fact(n) - tog],
        steps: [`মোট = (${n} − 1)! = ${f(fact(n - 1))}`, `দুজন পাশাপাশি = 2 × (${n} − 2)! = ${f(tog)}`, `পাশাপাশি নয় = ${f(fact(n - 1))} − ${f(tog)}`, `= ${f(v)}`],
        trick: 'গোলেও "কখনো পাশাপাশি নয়" = মোট − পাশাপাশি; অথবা (n − 3)(n − 2)!।',
      });
    },
  },
  {
    id: 'atleast', lvl: 3, bn: 'অন্তত একজন / সর্বাধিক',
    gen() {
      const m = ri(4, 10), w = ri(3, 8), r = ri(3, Math.min(5, m));
      if (Math.random() < 0.4) {
        const v = C(m, r) + w * C(m, r - 1);
        return mk({
          en: `From ${m} men and ${w} women, a committee of ${r} is to be formed. In how many ways can this be done if the committee has at most one woman?`,
          bn: `${m} জন পুরুষ ও ${w} জন মহিলা থেকে ${r} জনের কমিটি গঠন করতে হবে, যাতে সর্বাধিক একজন মহিলা থাকে। কত উপায়ে করা যায়?`,
          ans: v, wrong: [w * C(m, r - 1), C(m, r), C(m + w, r) - v].filter((x) => x > 0 && x !== v),
          steps: [`কোনো মহিলা নেই: ${nC(m, r)} = ${f(C(m, r))}`, `ঠিক 1 জন মহিলা: ${nC(w, 1)} × ${nC(m, r - 1)} = ${w} × ${f(C(m, r - 1))} = ${f(w * C(m, r - 1))}`, '"সর্বাধিক একজন" = 0 অথবা 1 → যোগ', `= ${f(v)}`],
          trick: '"at most k" = 0, 1, …, k প্রতিটি আলাদা গুনে যোগ করো।',
        });
      }
      const v = C(m + w, r) - C(m, r);
      return mk({
        en: `From ${m} men and ${w} women, a committee of ${r} is to be formed. In how many ways can this be done if the committee must include at least one woman?`,
        bn: `${m} জন পুরুষ ও ${w} জন মহিলা থেকে ${r} জনের একটি কমিটি গঠন করতে হবে, যাতে অন্তত একজন মহিলা থাকে। কত উপায়ে করা যায়?`,
        ans: v, wrong: [C(m + w, r), w * C(m + w - 1, r - 1), C(w, 1) * C(m, r - 1)],
        steps: [`মোট উপায় (কোনো শর্ত ছাড়া) = ${nC(m + w, r)} = ${f(C(m + w, r))}`, `একজনও মহিলা নেই (সব পুরুষ) = ${nC(m, r)} = ${f(C(m, r))}`, `অন্তত একজন মহিলা = মোট − কেউ নেই`, `= ${f(C(m + w, r))} − ${f(C(m, r))} = ${f(v)}`],
        trick: `"একজন মহিলা আগে বেছে নিই, তারপর বাকি" (${w} × ${nC(m + w - 1, r - 1)}) করলে একই কমিটি বারবার গোনা হয় — ভুল।`,
      });
    },
  },
  {
    id: 'points', lvl: 3, bn: 'একরেখ বিন্দু: ত্রিভুজ ও রেখা',
    gen() {
      const n = ri(8, 25), k = ri(3, Math.min(8, n - 3)), tri = Math.random() < 0.5;
      const v = tri ? C(n, 3) - C(k, 3) : C(n, 2) - C(k, 2) + 1;
      return mk({
        en: `There are ${n} points in a plane, of which ${k} are collinear and no other three are collinear. How many ${tri ? 'triangles' : 'straight lines'} can be formed by joining them?`,
        bn: `একটি সমতলে ${n}টি বিন্দু আছে, যাদের ${k}টি একই সরলরেখায় এবং অন্য কোনো তিনটি একরেখায় নয়। এদের যোগ করে কতগুলো ${tri ? 'ত্রিভুজ' : 'সরলরেখা'} পাওয়া যায়?`,
        ans: v, wrong: tri ? [C(n, 3), C(n, 3) - C(k, 3) + 1, C(n - k, 3)] : [C(n, 2), C(n, 2) - C(k, 2), C(n - k, 2) + 1],
        steps: tri
          ? [`সব বিন্দু থেকে 3টি বাছাই = ${nC(n, 3)} = ${f(C(n, 3))}`, `একরেখ ${k}টি থেকে 3টি নিলে ত্রিভুজ হয় না: ${nC(k, 3)} = ${f(C(k, 3))}`, `ত্রিভুজ = ${f(C(n, 3))} − ${f(C(k, 3))}`, `= ${f(v)}`]
          : [`সব বিন্দু থেকে 2টি বাছাই = ${nC(n, 2)} = ${f(C(n, 2))}`, `একরেখ ${k}টি থেকে 2টি নিলে সবই একই রেখা: ${nC(k, 2)} = ${f(C(k, 2))} বাদ`, 'কিন্তু ওই একটি রেখা নিজে 1 বার গুনতে হবে → + 1', `রেখা = ${f(C(n, 2))} − ${f(C(k, 2))} + 1 = ${f(v)}`],
        trick: tri ? 'একরেখ বিন্দুর ত্রিভুজ বাদ দাও; ওখানে + 1 নেই।' : 'রেখার ক্ষেত্রে শেষে + 1 যোগ করতে ভুলো না।',
      });
    },
  },
  {
    id: 'alt', lvl: 3, bn: 'পর্যায়ক্রমে বসানো ও ফাঁক পদ্ধতি (gap method)',
    gen() {
      const g = pick([['boys', 'girls', 'ছেলে', 'মেয়ে'], ['men', 'women', 'পুরুষ', 'মহিলা'], ['Indians', 'foreigners', 'ভারতীয়', 'বিদেশি']]);
      const c = ri(0, 3);
      if (c === 0) {
        const m = ri(2, 6), eq = Math.random() < 0.5, w = eq ? m : m - 1, v = (eq ? 2 : 1) * fact(m) * fact(w);
        return mk({
          en: `In how many ways can ${m} ${g[0]} and ${w} ${g[1]} be seated in a row so that ${g[0]} and ${g[1]} sit alternately?`,
          bn: `${m} জন ${g[2]} ও ${w} জন ${g[3]}কে এক সারিতে কতভাবে বসানো যায় যাতে ${g[2]} ও ${g[3]} পর্যায়ক্রমে বসে?`,
          ans: v, wrong: [eq ? v / 2 : 2 * v, fact(m + w), fact(m) + fact(w)].filter((x) => x !== v),
          steps: eq ? [`সংখ্যা সমান, তাই দুটি ধাঁচ: ${g[2]} দিয়ে শুরু বা ${g[3]} দিয়ে শুরু → 2`, `${g[2]} সাজানো ${m}! = ${f(fact(m))}, ${g[3]} সাজানো ${w}! = ${f(fact(w))}`, `মোট = 2 × ${f(fact(m))} × ${f(fact(w))} = ${f(v)}`] : [`${g[2]} একজন বেশি, তাই সারি ${g[2]} দিয়েই শুরু ও শেষ (1 ধাঁচ)`, `${m}! × ${w}! = ${f(fact(m))} × ${f(fact(w))}`, `= ${f(v)}`],
          trick: 'সংখ্যা সমান হলে × 2 (কে আগে); একজন বেশি হলে ধাঁচ একটাই।',
        });
      }
      if (c === 1) {
        const n = ri(3, 6), v = fact(n - 1) * fact(n);
        return mk({
          en: `In how many ways can ${n} ${g[0]} and ${n} ${g[1]} sit around a round table so that no two ${g[0]} sit together?`,
          bn: `${n} জন ${g[2]} ও ${n} জন ${g[3]} একটি গোল টেবিলে কতভাবে বসতে পারে যাতে কোনো দুজন ${g[2]} পাশাপাশি না বসে?`,
          ans: v, wrong: [fact(n) * fact(n), 2 * v, fact(2 * n - 1)],
          steps: [`আগে ${n} জন ${g[3]}কে গোলে বসাও: (${n} − 1)! = ${f(fact(n - 1))}`, `তাদের মাঝে ${n}টি ফাঁক; ${n} জন ${g[2]} বসবে ${n}! = ${f(fact(n))} ভাবে`, `মোট = ${f(fact(n - 1))} × ${f(fact(n))} = ${f(v)}`],
          trick: 'গোলে পর্যায়ক্রমে: (n − 1)! × n! — গোলে ফাঁকের সংখ্যা = মানুষের সংখ্যা।',
        });
      }
      const m = ri(3, 7), w = ri(2, Math.min(m + 1, 5)), v = fact(m) * P(m + 1, w);
      if (c === 2) return mk({
        en: `In how many ways can ${m} ${g[0]} and ${w} ${g[1]} stand in a row so that no two ${g[1]} are together?`,
        bn: `${m} জন ${g[2]} ও ${w} জন ${g[3]} এক সারিতে কতভাবে দাঁড়াতে পারে যাতে কোনো দুজন ${g[3]} পাশাপাশি না থাকে?`,
        ans: v, wrong: [fact(m) * C(m + 1, w), fact(m + w) - fact(m + 1) * fact(w), fact(m) * P(m, w)].filter((x) => x > 0 && x !== v),
        steps: [`আগে ${m} জন ${g[2]}কে সাজাও: ${m}! = ${f(fact(m))}`, `তাদের মাঝে ও দুই প্রান্তে মোট ${m + 1}টি ফাঁক: _ ${g[2]} _ ${g[2]} _ …`, `${w} জন ${g[3]} ${m + 1}টি ফাঁকে: ${nP(m + 1, w)} = ${f(P(m + 1, w))}`, `মোট = ${f(fact(m))} × ${f(P(m + 1, w))} = ${f(v)}`],
        trick: 'ফাঁক পদ্ধতি: যাদের আলাদা রাখতে হবে তাদের বাদে বাকিদের বসাও, তারপর ফাঁকে বসাও।',
      });
      let wd; do { wd = pick(DISTINCT); } while ([...wd].filter((x) => VOW.includes(x)).length < 2 || [...wd].filter((x) => !VOW.includes(x)).length < [...wd].filter((x) => VOW.includes(x)).length - 1);
      const vs = [...wd].filter((x) => VOW.includes(x)).length, cs = wd.length - vs, u = fact(cs) * P(cs + 1, vs);
      return mk({
        en: `In how many arrangements of the letters of '${wd}' are no two vowels together?`,
        bn: `'${wd}' শব্দের অক্ষরগুলোর কতগুলো সাজানোয় কোনো দুটি স্বরবর্ণ পাশাপাশি থাকে না?`,
        ans: u, wrong: [fact(wd.length) - fact(cs + 1) * fact(vs), fact(cs) * C(cs + 1, vs), fact(wd.length)].filter((x) => x > 0 && x !== u),
        steps: [`ব্যঞ্জনবর্ণ ${cs}টি, স্বরবর্ণ ${vs}টি`, `ব্যঞ্জনবর্ণ সাজানো ${cs}! = ${f(fact(cs))}; ফাঁক ${cs + 1}টি`, `স্বরবর্ণ ফাঁকে: ${nP(cs + 1, vs)} = ${f(P(cs + 1, vs))}`, `মোট = ${f(u)}`],
        trick: '"কোনো দুটি একসাথে নয়" ≠ "সবগুলো একসাথে নয়" — প্রথমটার জন্য ফাঁক পদ্ধতি।',
      });
    },
  },
  {
    id: 'rank', lvl: 3, bn: 'অভিধান ক্রমে শব্দের স্থান (rank)',
    gen() {
      let w; do { w = pick(DISTINCT); } while (w.length > 6);
      const s = [...w], n = s.length, steps = [`অক্ষরগুলো বর্ণানুক্রমে: ${[...s].sort().join(', ')}`];
      let rank = 1, left = [...s].sort();
      const parts = [];
      s.forEach((ch, i) => {
        const smaller = left.filter((x) => x < ch).length;
        const add = smaller * fact(n - i - 1);
        if (smaller) { steps.push(`ঘর ${i + 1}-এ ${ch}-এর আগে ${smaller}টি অক্ষর (${left.filter((x) => x < ch).join(', ')}) → ${smaller} × ${n - i - 1}! = ${f(add)}`); parts.push(add); }
        rank += add;
        left = left.filter((x) => x !== ch);
      });
      steps.push(`আগের শব্দ = ${parts.length ? parts.map(f).join(' + ') : '0'} = ${f(rank - 1)}; স্থান = ${f(rank - 1)} + 1 = ${f(rank)}`);
      if (parts.length <= 1) steps.splice(1, 0, 'প্রতিটি ঘরে: (বাকি অক্ষরের মধ্যে ছোট অক্ষর) × (বাকি ঘর)! — এতগুলো শব্দ আগে আসে');
      return mk({
        en: `If all the letters of the word '${w}' are arranged in all possible ways and the words are written as in a dictionary, what is the rank of the word '${w}'?`,
        bn: `'${w}' শব্দের সব অক্ষর সম্ভাব্য সব উপায়ে সাজিয়ে অভিধানের মতো ক্রমে লিখলে '${w}' শব্দটির স্থান (rank) কত?`,
        ans: rank, wrong: [rank - 1, rank + 1, fact(n) - rank + 1 !== rank ? fact(n) - rank + 1 : rank + 2],
        steps,
        trick: 'প্রতিটি ঘরে "এর চেয়ে ছোট কতগুলো অক্ষর বাকি" × (বাকি ঘর)! যোগ করো, শেষে + 1।',
      });
    },
  },
  {
    id: 'digits2', lvl: 3, bn: 'শর্তসহ সংখ্যা গঠন (জোড়, 5-এর গুণিতক, সংখ্যার যোগফল)',
    gen() {
      if (Math.random() < 0.3) {
        const n = ri(3, 5), D = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n).sort((a, b) => a - b), S = D.reduce((a, b) => a + b, 0);
        const ones = Number('1'.repeat(n)), v = fact(n - 1) * S * ones;
        return mk({
          en: `Find the sum of all the ${n}-digit numbers that can be formed using the digits ${D.join(', ')} (each digit used exactly once).`,
          bn: `${D.join(', ')} অঙ্কগুলো প্রতিটি ঠিক একবার ব্যবহার করে যত ${n}-অঙ্কের সংখ্যা হয়, তাদের যোগফল কত?`,
          ans: v, wrong: [fact(n) * S * ones, fact(n - 1) * S, S * ones],
          steps: [`মোট সংখ্যা = ${n}! = ${fact(n)}; প্রতিটি অঙ্ক প্রতিটি ঘরে ${n - 1}! = ${fact(n - 1)} বার আসে`, `এক ঘরের যোগফল = ${fact(n - 1)} × (${D.join(' + ')}) = ${fact(n - 1) * S}`, `সব ঘর মিলিয়ে × ${ones}`, `= ${f(v)}`],
          trick: 'যোগফল = (n − 1)! × (অঙ্কের যোগফল) × 111…1 (n বার)।',
        });
      }
      const zero = Math.random() < 0.5, n = ri(5, 7), k = ri(3, 4), kind = pick(['even', 'even', 'five']);
      let D, E;
      do {
        D = [...(zero ? [0] : []), ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, zero ? n - 1 : n)].sort((a, b) => a - b);
        E = D.filter((d) => (kind === 'even' ? d % 2 === 0 : d % 5 === 0));
      } while (!E.length);
      const z = zero ? 1 : 0, steps = [];
      let v = 0;
      if (E.includes(0)) { const t = P(n - 1, k - 1); v += t; steps.push(`শেষ ঘরে 0: বাকি ${k - 1}টি ঘর ${n - 1}টি অঙ্ক থেকে → ${nP(n - 1, k - 1)} = ${f(t)}`); }
      const nz = E.filter((d) => d !== 0);
      if (nz.length) { const each = (n - 1 - z) * P(n - 2, k - 2); v += nz.length * each; steps.push(`শেষ ঘরে ${nz.join(' বা ')} (${nz.length} রকম): প্রথম ঘর ${n - 1 - z} রকম${z ? ' (0 বাদে)' : ''}, মাঝের ${k - 2}টি ঘর ${nP(n - 2, k - 2)} = ${f(P(n - 2, k - 2))}`, `→ ${nz.length} × ${n - 1 - z} × ${f(P(n - 2, k - 2))} = ${f(nz.length * each)}`); }
      steps.push(`মোট = ${f(v)}`);
      const naive = E.length * P(n - 1, k - 1);
      return mk({
        en: `How many ${k}-digit ${kind === 'even' ? 'even numbers' : 'numbers divisible by 5'} can be formed from the digits ${D.join(', ')} if no digit is repeated?`,
        bn: `${D.join(', ')} অঙ্কগুলো থেকে (পুনরাবৃত্তি ছাড়া) কতগুলো ${k}-অঙ্কের ${kind === 'even' ? 'জোড় সংখ্যা' : '5 দিয়ে বিভাজ্য সংখ্যা'} গঠন করা যায়?`,
        ans: v, wrong: [naive, P(n, k), E.length * P(n - 1, k - 1) - 1, v + P(n - 2, k - 2)].filter((x) => x > 0 && x !== v),
        steps: [`${kind === 'even' ? 'জোড় হতে হলে শেষ অঙ্ক জোড়' : '5 দিয়ে বিভাজ্য হতে শেষ অঙ্ক 0 বা 5'}: সম্ভাব্য ${E.join(', ')}`, ...steps],
        trick: zero ? 'শেষ ঘরে 0 আর অন্য অঙ্ক — দুই ক্ষেত্র আলাদা গোনো, কারণ 0 প্রথম ঘরে বসতে পারে না।' : 'আগে শর্তওয়ালা ঘর (শেষ ঘর) ভরাও, তারপর বাকিগুলো।',
      });
    },
  },
  {
    id: 'pascal', lvl: 2, bn: 'ⁿCᵣ-এর ধর্ম: যোগফল, 2ⁿ, ⁿPᵣ ÷ ⁿCᵣ',
    gen() {
      const c = ri(0, 2);
      if (c === 0) {
        const n = ri(6, 15), r = ri(2, Math.min(6, n - 1)), v = C(n + 1, r);
        return mk({
          en: `Find the value of ${nC(n, r)} + ${nC(n, r - 1)}.`, bn: `${nC(n, r)} + ${nC(n, r - 1)}-এর মান কত?`,
          ans: v, wrong: [C(n, r + 1) + C(n, r), C(n + 1, r + 1), C(n, r) * 2],
          steps: ['নিয়ম: ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ', `= ${nC(n + 1, r)}`, `= (${prod(n + 1, r)}) ÷ ${r}!`, `= ${f(v)}`],
          trick: `যাচাই: ${f(C(n, r))} + ${f(C(n, r - 1))} = ${f(v)}।`,
        });
      }
      if (c === 1) {
        const n = ri(4, 12), from1 = Math.random() < 0.5, v = 2 ** n - (from1 ? 1 : 0);
        return mk({
          en: `Find the value of ${nC(n, from1 ? 1 : 0)} + ${nC(n, from1 ? 2 : 1)} + ${nC(n, from1 ? 3 : 2)} + … + ${nC(n, n)}.`,
          bn: `${nC(n, from1 ? 1 : 0)} + ${nC(n, from1 ? 2 : 1)} + … + ${nC(n, n)}-এর মান কত?`,
          ans: v, wrong: [from1 ? 2 ** n : 2 ** n - 1, 2 ** (n - 1), (n * (n + 1)) / 2],
          steps: [`${nC(n, 0)} + ${nC(n, 1)} + … + ${nC(n, n)} = 2${sup(n)}`, `= ${2 ** n}`, from1 ? `${nC(n, 0)} = 1 বাদ: ${2 ** n} − 1 = ${f(v)}` : `যোগফল = ${f(v)}`],
          trick: 'সব ⁿCᵣ-এর যোগফল 2ⁿ; ⁿC₀ বাদ দিলে 2ⁿ − 1।',
        });
      }
      const n = ri(6, 14), r = ri(2, 5), pv = P(n, r), cv = C(n, r);
      return mk({
        en: `If ⁿPᵣ = ${f(pv)} and ⁿCᵣ = ${f(cv)}, find r.`, bn: `যদি ⁿPᵣ = ${f(pv)} এবং ⁿCᵣ = ${f(cv)} হয়, তবে r কত?`,
        ans: r, wrong: [fact(r), r + 1, r === 2 ? 4 : r - 1],
        steps: ['ⁿPᵣ = ⁿCᵣ × r!', `r! = ${f(pv)} ÷ ${f(cv)} = ${fact(r)}`, `${fact(r)} = ${r}!`, `r = ${r}`],
        trick: 'ভাগফলটাই r! — 2, 6, 24, 120 মুখস্থ রাখো।',
      });
    },
  },
  {
    id: 'selarr', lvl: 3, bn: 'বাছাই করে সাজানো (ব্যঞ্জন + স্বরবর্ণ দিয়ে শব্দ)',
    gen() {
      const c = ri(4, 7), v = ri(2, 5), a = ri(2, 3), b = ri(1, 2), k = a + b;
      const ans = C(c, a) * C(v, b) * fact(k);
      const ctx = Math.random() < 0.5
        ? [`From ${c} consonants and ${v} vowels, how many words of ${a} consonants and ${b} ${b > 1 ? 'vowels' : 'vowel'} can be formed (letters not repeated)?`, `${c}টি ব্যঞ্জনবর্ণ ও ${v}টি স্বরবর্ণ থেকে ${a}টি ব্যঞ্জনবর্ণ ও ${b}টি স্বরবর্ণ নিয়ে কতগুলো শব্দ (পুনরাবৃত্তি ছাড়া) গঠন করা যায়?`, 'শব্দ']
        : [`From ${c} boys and ${v} girls, ${a} boys and ${b} ${b > 1 ? 'girls' : 'girl'} are to be chosen and seated in a row. In how many ways can this be done?`, `${c} জন ছেলে ও ${v} জন মেয়ে থেকে ${a} জন ছেলে ও ${b} জন মেয়ে বেছে এক সারিতে বসাতে হবে। কত উপায়ে?`, 'সারি'];
      return mk({
        en: ctx[0], bn: ctx[1], ans, wrong: [C(c, a) * C(v, b), C(c, a) * C(v, b) * fact(a) * fact(b), P(c, a) * P(v, b)],
        steps: [`বাছাই: ${nC(c, a)} × ${nC(v, b)} = ${C(c, a)} × ${C(v, b)} = ${C(c, a) * C(v, b)}`, `বাছা ${k}টি জিনিস ${ctx[2]}-তে সাজানো = ${k}! = ${fact(k)}`, `মোট = ${C(c, a) * C(v, b)} × ${fact(k)}`, `= ${f(ans)}`],
        trick: 'আগে C দিয়ে বাছাই, তারপর সব বাছা জিনিস একসাথে k! — আলাদা আলাদা a! × b! নয়।',
      });
    },
  },
  {
    id: 'vpos', lvl: 3, bn: 'স্বরবর্ণ বিজোড় / জোড় স্থানে',
    gen() {
      let w, vs, n, odd, slots;
      do { w = pick(DISTINCT); n = w.length; vs = [...w].filter((x) => VOW.includes(x)).length; odd = Math.random() < 0.6; slots = odd ? Math.ceil(n / 2) : Math.floor(n / 2); } while (vs < 2 || vs > slots || n > 8);
      const v = P(slots, vs) * fact(n - vs);
      return mk({
        en: `In how many ways can the letters of the word '${w}' be arranged so that the vowels occupy only the ${odd ? 'odd' : 'even'} positions?`,
        bn: `'${w}' শব্দের অক্ষরগুলো কতভাবে সাজানো যায় যাতে স্বরবর্ণগুলো শুধু ${odd ? 'বিজোড়' : 'জোড়'} স্থানে বসে?`,
        ans: v, wrong: [fact(vs) * fact(n - vs), C(slots, vs) * fact(n - vs), fact(n), P(slots, vs)].filter((x) => x !== v),
        steps: [`মোট ${n}টি স্থান; ${odd ? 'বিজোড়' : 'জোড়'} স্থান ${slots}টি; স্বরবর্ণ ${vs}টি`, `স্বরবর্ণ বসানো: ${nP(slots, vs)} = ${f(P(slots, vs))}`, `বাকি ${n - vs}টি স্থানে ব্যঞ্জনবর্ণ: ${n - vs}! = ${f(fact(n - vs))}`, `মোট = ${f(P(slots, vs))} × ${f(fact(n - vs))} = ${f(v)}`],
        trick: 'আগে শর্তওয়ালা অক্ষর তাদের স্থানে (ⁿPᵣ), তারপর বাকিরা বাকি স্থানে।',
      });
    },
  },
  {
    id: 'groups', lvl: 2, bn: 'দলে ভাগ করা / সমান বণ্টন',
    gen() {
      const it = pick([['different books', 'টি আলাদা বই'], ['different toys', 'টি আলাদা খেলনা'], ['different pens', 'টি আলাদা কলম'], ['persons', ' জন ব্যক্তি']]);
      if (Math.random() < 0.45) {
        let p, q; do { p = ri(2, 7); q = ri(2, 7); } while (p === q);
        const v = C(p + q, p);
        return mk({
          en: `In how many ways can ${p + q} ${it[0]} be divided into two groups of ${p} and ${q}?`,
          bn: `${p + q}${it[1]}কে ${p} ও ${q}-এর দুটি দলে কতভাবে ভাগ করা যায়?`,
          ans: v, wrong: [2 * v, P(p + q, p), fact(p) * fact(q)],
          steps: [`প্রথমে ${p}টি বাছাই করলেই বাকি ${q}টি আপনা থেকে দ্বিতীয় দল`, `= ${nC(p + q, p)} = ${p + q}! ÷ (${p}! × ${q}!)`, `= ${f(v)}`],
          trick: 'দলের আকার আলাদা হলে ÷ (দলসংখ্যা)! লাগে না।',
        });
      }
      const [k, g] = pick([[2, 2], [2, 3], [3, 2], [2, 4], [3, 3], [4, 2], [4, 3], [2, 5], [3, 4], [5, 2], [6, 2], [2, 6]]), n = k * g;
      const dist = fact(n) / fact(k) ** g, grp = dist / fact(g), toP = Math.random() < 0.5;
      const v = toP ? dist : grp;
      return mk({
        en: toP ? `In how many ways can ${n} ${it[0]} be distributed equally among ${g} children?` : `In how many ways can ${n} ${it[0]} be divided into ${g} equal groups?`,
        bn: toP ? `${n}${it[1]} ${g} জন শিশুর মধ্যে সমানভাবে কতভাবে ভাগ করে দেওয়া যায়?` : `${n}${it[1]}কে ${g}টি সমান দলে কতভাবে ভাগ করা যায়?`,
        ans: v, wrong: [toP ? grp : dist, fact(n) / fact(k), C(n, k)].filter((x) => x !== v),
        steps: [`প্রতি ভাগে ${k}টি; ক্রমানুসারে বাছাই: ${n}! ÷ (${k}!)${sup(g)} = ${f(dist)}`, toP ? 'শিশুরা আলাদা, তাই ভাগগুলোর ক্রম গুরুত্বপূর্ণ — আর ভাগ করতে হবে না' : `দলগুলোর নাম নেই, তাই দলের ক্রম ${g}! দিয়ে ভাগ: ${f(dist)} ÷ ${fact(g)}`, `= ${f(v)}`],
        trick: 'সমান দল (নামহীন): n!/((k!)ᵍ × g!); মানুষের মধ্যে বণ্টন: n!/(k!)ᵍ।',
      });
    },
  },
];

const lessons = [
  {
    t: 'গণনার মূল নীতি ও ফ্যাক্টোরিয়াল', lvl: 1, drill: ['eval', 'dist'],
    points: [
      'একটা কাজ m উপায়ে আর তারপর আরেকটা কাজ n উপায়ে করা গেলে দুটো মিলে m × n উপায় ("এবং" = গুণ)।',
      'যেকোনো একটা কাজ বেছে নিতে হলে m + n উপায় ("অথবা" = যোগ)।',
      'n! (n ফ্যাক্টোরিয়াল) = n × (n − 1) × … × 2 × 1। 0! = 1।',
      'n টি আলাদা জিনিস এক সারিতে সাজানো যায় n! উপায়ে।',
      'প্রতিটি জিনিসের n রকম পছন্দ, r টি জিনিস: nʳ (যেমন r টি চিঠি n টি বাক্সে)।',
    ],
    table: [['3!', '6'], ['4!', '24'], ['5!', '120'], ['6!', '720'], ['7!', '5,040'], ['8!', '40,320']],
    formula: ['n! = n × (n − 1) × … × 1, 0! = 1', 'AND → multiply, OR → add', 'r letters into n boxes = nʳ'],
    exs: [
      { q: '3টি শার্ট ও 4টি প্যান্ট থেকে একটি শার্ট ও একটি প্যান্ট কত উপায়ে বাছা যায়?', steps: ['শার্ট বাছা 3 উপায়ে এবং প্যান্ট 4 উপায়ে', '"এবং" → গুণ', '3 × 4 = 12 উপায়'] },
      { q: '5টি চিঠি 3টি ডাকবাক্সে কত উপায়ে ফেলা যায়?', steps: ['প্রতিটি চিঠির 3 রকম পছন্দ', '3 × 3 × 3 × 3 × 3', '= 3⁵ = 243'] },
    ],
  },
  {
    t: 'বিন্যাস (P) বনাম সমাবেশ (C)', lvl: 1, drill: ['select', 'posts', 'ncr', 'pascal'],
    points: [
      'বিন্যাস (Permutation): ক্রম গুরুত্বপূর্ণ — সাজানো, সারিতে বসানো, সংখ্যা গঠন, আলাদা পদ।',
      'সমাবেশ (Combination): ক্রম গুরুত্বহীন — বাছাই, দল, কমিটি।',
      'AB আর BA: বিন্যাসে 2টি আলাদা, সমাবেশে একটাই।',
      'ⁿCᵣ = ⁿCₙ₋ᵣ; ⁿC₀ = ⁿCₙ = 1; ⁿC₁ = n। ⁿCₐ = ⁿC_b (a ≠ b) হলে a + b = n।',
    ],
    formula: ['ⁿPᵣ = n! ÷ (n − r)!', 'ⁿCᵣ = n! ÷ [r! (n − r)!]', 'ⁿPᵣ = ⁿCᵣ × r!', 'ⁿCᵣ = ⁿCₙ₋ᵣ', 'ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ', 'ⁿC₀ + ⁿC₁ + … + ⁿCₙ = 2ⁿ'],
    exs: [
      { q: '10 জন থেকে সভাপতি ও সম্পাদক (2টি আলাদা পদ) কতভাবে বাছা যায়?', steps: ['পদ আলাদা, তাই ক্রম গুরুত্বপূর্ণ → P', '¹⁰P₂ = 10 × 9', '= 90 উপায়'] },
      { q: '10 জন থেকে 2 জনের কমিটি কতভাবে?', steps: ['শুধু বাছাই → C', '¹⁰C₂ = 90 ÷ 2!', '= 45 উপায়'] },
    ],
  },
  {
    t: 'শব্দের অক্ষর সাজানো', lvl: 2, drill: ['word', 'wordrep', 'wordc', 'vpos', 'selarr'],
    points: [
      'সব অক্ষর আলাদা হলে: n!। r টি করে নিলে ⁿPᵣ।',
      'কোনো অক্ষর p বার, আরেকটি q বার থাকলে: n! ÷ (p! × q!)।',
      'কিছু অক্ষর একসাথে রাখতে হলে তাদের একটি বাক্স (একক) ধরো, তারপর বাক্সের ভেতরেও সাজাও (একই অক্ষর হলে ভেতরে 1 রকম)।',
      '"কখনো একসাথে নয়" = মোট − "একসাথে"। "কোনো দুটি একসাথে নয়" → ফাঁক পদ্ধতি।',
      'নির্দিষ্ট অক্ষর দিয়ে শুরু: সেটি প্রথম ঘরে বসিয়ে বাকিগুলো সাজাও।',
    ],
    formula: ['n! ÷ (p! q! r! …)', 'Together: (units)! × (inside)!', 'Vowels in odd places: ᵒPᵥ × (n − v)! (o = odd places)', 'Select then arrange: ᶜCₐ × ᵛC_b × (a + b)!'],
    exs: [
      { q: "'BANANA' কতভাবে সাজানো যায়?", steps: ['6টি অক্ষর: A 3 বার, N 2 বার', '6! ÷ (3! × 2!) = 720 ÷ 12', '= 60'] },
      { q: "'LEADING'-এর স্বরবর্ণগুলো সবসময় একসাথে থাকে এমন সাজানো কত?", steps: ['স্বরবর্ণ E, A, I (3টি) → একটি বাক্স; ব্যঞ্জনবর্ণ L, D, N, G (4টি)', 'একক 5টি → 5! = 120', 'বাক্সের ভেতরে 3! = 6 → মোট 720'] },
    ],
  },
  {
    t: 'অঙ্ক দিয়ে সংখ্যা গঠন', lvl: 2, drill: ['digits', 'digits2'],
    points: [
      'প্রথম ঘরে 0 বসে না — শর্তওয়ালা ঘর আগে ভরাও।',
      'পুনরাবৃত্তি ছাড়া: ⁿPₖ (0 থাকলে প্রথম ঘর n − 1 রকম)। পুনরাবৃত্তিসহ: nᵏ।',
      'জোড় সংখ্যা: শেষ ঘরে জোড় অঙ্ক; 5-এর গুণিতক: শেষ ঘরে 0 বা 5। 0 থাকলে "শেষে 0" আর "শেষে অন্য অঙ্ক" আলাদা গোনো।',
      'n টি আলাদা অশূন্য অঙ্কের সব n-অঙ্কের সংখ্যার যোগফল = (n − 1)! × (অঙ্কের যোগফল) × 11…1।',
    ],
    formula: ['No repetition: ⁿPₖ', 'With repetition: nᵏ', 'Sum of all numbers = (n − 1)! × (sum of digits) × 111…1'],
    exs: [
      { q: '0, 1, 2, 3, 4 থেকে পুনরাবৃত্তি ছাড়া 3-অঙ্কের সংখ্যা কতগুলো?', steps: ['প্রথম ঘর: 4 রকম (0 বাদে)', 'বাকি দুই ঘর: ⁴P₂ = 12', 'মোট = 4 × 12 = 48'] },
      { q: '1, 2, 3 দিয়ে গঠিত সব 3-অঙ্কের সংখ্যার যোগফল?', steps: ['প্রতিটি অঙ্ক প্রতি ঘরে 2! = 2 বার', 'এক ঘরের যোগফল = 2 × 6 = 12', '12 × 111 = 1332'] },
    ],
  },
  {
    t: 'একসাথে, আলাদা ও পর্যায়ক্রমে বসানো', lvl: 2, drill: ['row', 'alt', 'wordc'],
    points: [
      'k জনকে একসাথে রাখতে: তাদের এক একক ধরো → (n − k + 1)! × k!।',
      'দুজন কখনো পাশাপাশি নয় = n! − 2 × (n − 1)!।',
      'ফাঁক পদ্ধতি: m জনকে বসালে m + 1টি ফাঁক; w জনকে ফাঁকে বসানো ᵐ⁺¹P_w — "কোনো দুজন পাশাপাশি নয়"।',
      'সারিতে n জন ছেলে ও n জন মেয়ে পর্যায়ক্রমে: 2 × n! × n!; একজন বেশি হলে m! × w!।',
    ],
    formula: ['Together: (n − k + 1)! × k!', 'No two together: m! × ᵐ⁺¹P_w', 'Alternate (equal): 2 × n! × n!'],
    exs: [
      { q: '5 জন ছেলে ও 3 জন মেয়ে এক সারিতে দাঁড়াবে, কোনো দুই মেয়ে পাশাপাশি নয়। কত উপায়?', steps: ['ছেলেরা: 5! = 120', 'ফাঁক 6টি, মেয়েরা: ⁶P₃ = 120', 'মোট = 120 × 120 = 14,400'] },
      { q: '4 জন পুরুষ ও 4 জন মহিলা এক সারিতে পর্যায়ক্রমে কত উপায়ে?', steps: ['ধাঁচ 2টি (MWMW… বা WMWM…)', '4! × 4! = 576', 'মোট = 2 × 576 = 1,152'] },
    ],
  },
  {
    t: 'গোল সাজানো', lvl: 2, drill: ['circle'],
    points: [
      'n জন গোল টেবিলে: (n − 1)! — একজনকে স্থির ধরে বাকিদের সাজাও।',
      'মালা, চুড়ি, চাবির রিং (উল্টানো যায়): (n − 1)! ÷ 2।',
      'গোলে দুজন পাশাপাশি: 2 × (n − 2)!; পাশাপাশি নয়: (n − 1)! − 2(n − 2)!।',
      'গোলে n পুরুষ ও n মহিলা পর্যায়ক্রমে: (n − 1)! × n!।',
    ],
    formula: ['Circular: (n − 1)!', 'Necklace / garland: (n − 1)!/2', 'Two together (circle): 2 × (n − 2)!', 'Alternate (circle): (n − 1)! × n!'],
    exs: [
      { q: '6 জন গোল টেবিলে কতভাবে বসতে পারে?', steps: ['(6 − 1)! = 5!', '= 5 × 4 × 3 × 2 × 1', '= 120'] },
      { q: '7 জন গোল টেবিলে, নির্দিষ্ট দুজন পাশাপাশি নয় — কত উপায়?', steps: ['মোট = 6! = 720', 'পাশাপাশি = 2 × 5! = 240', 'উত্তর = 720 − 240 = 480'] },
    ],
  },
  {
    t: 'শর্তসাপেক্ষ বাছাই: অন্তত, সর্বাধিক, নির্দিষ্ট ব্যক্তি', lvl: 2, drill: ['committee', 'incl', 'atleast', 'subset', 'groups'],
    points: [
      '"অন্তত একজন" = মোট − "একজনও নয়"।',
      '"সর্বাধিক k জন" = 0 + 1 + … + k জনের ক্ষেত্র আলাদা গুনে যোগ।',
      'p জন সবসময় থাকবে: ⁿ⁻ᵖCᵣ₋ₚ; p জন কখনো থাকবে না: ⁿ⁻ᵖCᵣ।',
      'n টি আলাদা জিনিস থেকে অন্তত একটি: 2ⁿ − 1। একই রকম p টি, q টি জিনিস থেকে অন্তত একটি: (p + 1)(q + 1) − 1।',
    ],
    formula: ['At least one = Total − None', 'Always included: ⁿ⁻ᵖCᵣ₋ₚ', 'Never included: ⁿ⁻ᵖCᵣ', 'ⁿC₁ + ⁿC₂ + … + ⁿCₙ = 2ⁿ − 1', 'Groups of p and q: (p + q)! ÷ (p! q!)', 'g equal groups of k: (gk)! ÷ ((k!)ᵍ × g!)'],
    exs: [
      { q: '6 পুরুষ ও 4 মহিলা থেকে 3 জনের কমিটিতে অন্তত 1 জন মহিলা — কত উপায়?', steps: ['মোট ¹⁰C₃ = 120', 'সব পুরুষ ⁶C₃ = 20', '120 − 20 = 100'] },
      { q: '15 জন থেকে 11 জনের দল, নির্দিষ্ট একজন সবসময় থাকবে — কত উপায়?', steps: ['তাকে আগে নিলাম', 'বাকি 14 থেকে 10 জন: ¹⁴C₁₀ = ¹⁴C₄', '= 1001'] },
    ],
  },
  {
    t: 'জ্যামিতিক গণনা: করমর্দন, বহুভুজ, বিন্দু', lvl: 2, drill: ['hand', 'poly', 'points'],
    points: [
      'করমর্দন / ম্যাচ / রেখা: ⁿC₂ = n(n − 1)/2; কার্ড/উপহার আদান-প্রদান: n(n − 1)।',
      'বহুভুজের কর্ণ: ⁿC₂ − n = n(n − 3)/2। শীর্ষ দিয়ে ত্রিভুজ: ⁿC₃।',
      'k টি বিন্দু একরেখ হলে: রেখা = ⁿC₂ − ᵏC₂ + 1; ত্রিভুজ = ⁿC₃ − ᵏC₃।',
      'কর্ণ = k × বাহু হলে n = 2k + 3।',
    ],
    formula: ['Handshakes = n(n − 1)/2', 'Diagonals = n(n − 3)/2', 'Lines = ⁿC₂ − ᵏC₂ + 1', 'Triangles = ⁿC₃ − ᵏC₃'],
    exs: [
      { q: '12 বাহুর বহুভুজের কর্ণ কতগুলো?', steps: ['12 × (12 − 3) ÷ 2', '= 12 × 9 ÷ 2', '= 54'] },
      { q: '10টি বিন্দুর 4টি একরেখ — কতগুলো ত্রিভুজ?', steps: ['¹⁰C₃ = 120', '⁴C₃ = 4 বাদ', '= 116'] },
    ],
  },
  {
    t: 'অভিধান ক্রমে শব্দের স্থান (Rank)', lvl: 3, drill: ['rank'],
    points: [
      'অক্ষরগুলো বর্ণানুক্রমে সাজাও।',
      'প্রথম ঘরে প্রদত্ত শব্দের অক্ষরের চেয়ে ছোট যত অক্ষর আছে, প্রত্যেকটি দিয়ে শুরু শব্দ (n − 1)! টি — এগুলো আগে আসে।',
      'তারপর দ্বিতীয় ঘর: বাকি অক্ষরের মধ্যে ছোটগুলো × (n − 2)!, এভাবে শেষ পর্যন্ত।',
      'সব যোগ করে + 1 = শব্দটির স্থান।',
    ],
    formula: ['Rank = Σ (smaller letters left) × (remaining places)! + 1'],
    exs: [
      { q: "'MOTHER' শব্দের rank কত?", steps: ['বর্ণানুক্রম: E, H, M, O, R, T', 'M-এর আগে E, H → 2 × 5! = 240; O-এর আগে E, H → 2 × 4! = 48', 'T-এর আগে E, H, R → 3 × 3! = 18; H-এর আগে E → 1 × 2! = 2; E, R → 0', 'মোট 240 + 48 + 18 + 2 = 308 → rank = 309'] },
    ],
  },
];


const notes = {
  concept: [
    'গণনার মূল নীতি: একটা কাজ m উপায়ে এবং (AND) পরের কাজ n উপায়ে → m × n; একটা অথবা (OR) অন্যটা → m + n।',
    'ঘর পদ্ধতি (slot method): যতগুলো ঘর, প্রতিটি ঘরে কতগুলো বিকল্প লিখে গুণ করো — বেশিরভাগ প্রশ্ন এতেই শেষ।',
    'ক্রম গুরুত্বপূর্ণ (সাজানো, পদ, সংখ্যা, শব্দ, সারি) → বিন্যাস P। ক্রম গুরুত্বহীন (দল, কমিটি, বাছাই, হাত মেলানো) → সমাবেশ C।',
    'ⁿPᵣ = ⁿCᵣ × r!: আগে বাছাই (C), তারপর বাছা r-টিকে সাজানো (r!)।',
    'একই রকম জিনিস অদলবদলে নতুন সাজানো হয় না → প্রতিটি পুনরাবৃত্ত দলের ফ্যাক্টোরিয়াল দিয়ে ভাগ।',
    'শর্ত থাকলে আগে শর্তওয়ালা ঘর/জিনিস ঠিক করো (প্রথম ঘরে 0 নয়, শেষ ঘরে জোড়, নির্দিষ্ট ব্যক্তি দলে), তারপর বাকিগুলো।',
    '"একসাথে" → ব্লক বানিয়ে একক ধরো, ভেতরে আলাদা সাজাও। "কোনো দুজন পাশাপাশি নয়" → ফাঁক (gap) পদ্ধতি। "অন্তত একজন" → মোট − কেউ নেই।',
    'গোল সাজানোয় একজনকে স্থির ধরো → (n − 1)!; উল্টানো যায় এমন (মালা) → (n − 1)!/2।',
    'প্রতিটি জিনিস স্বাধীনভাবে যেকোনো জায়গায় যেতে পারলে (চিঠি → ডাকবাক্স) → (বিকল্প)^(জিনিসের সংখ্যা)।',
  ],
  patterns: [
    { name: 'ⁿPᵣ / ⁿCᵣ-এর মান', identify: 'দেখলেই বুঝবে: "find the value of ¹⁰P₃ / ⁸C₅"।', method: ['ⁿPᵣ = n থেকে নিচে r-টি সংখ্যার গুণ', 'ⁿCᵣ = ⁿPᵣ ÷ r!', 'r বড় হলে ⁿCᵣ = ⁿCₙ₋ᵣ'], ex: { q: '¹²C₁₀-এর মান?', steps: ['= ¹²C₂', '= 12 × 11 ÷ 2 = 66'] }, types: ['eval'] },
    { name: 'ⁿCₐ = ⁿC_b বা ⁿP₂ দেওয়া, n বের করা', identify: 'দেখলেই বুঝবে: "if ⁿC₇ = ⁿC₅, find ⁿC₂" বা "ⁿP₂ = 90"।', method: ['a ≠ b হলে n = a + b', 'ⁿP₂ = n(n − 1) → পরপর দুটি সংখ্যার গুণফল'], ex: { q: 'ⁿC₈ = ⁿC₆ হলে ⁿC₂?', steps: ['n = 14', '¹⁴C₂ = 91'] }, types: ['ncr'] },
    { name: 'ⁿCᵣ-এর ধর্ম (Pascal, 2ⁿ, r! = P ÷ C)', identify: 'দেখলেই বুঝবে: "¹⁰C₄ + ¹⁰C₃", "ⁿC₀ + ⁿC₁ + … + ⁿCₙ", "ⁿPᵣ = 720, ⁿCᵣ = 120"।', method: ['ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ', 'যোগফল = 2ⁿ', 'r! = ⁿPᵣ ÷ ⁿCᵣ'], ex: { q: 'ⁿPᵣ = 720, ⁿCᵣ = 120। r?', steps: ['r! = 6', 'r = 3'] }, types: ['pascal'] },
    { name: 'সরল বাছাই (C)', identify: 'দেখলেই বুঝবে: select, choose, team, committee — কোনো পদ বা ক্রম নেই।', method: ['ⁿCᵣ'], trap: 'ⁿPᵣ নেওয়া।', ex: { q: '10 জন থেকে 4 জনের দল?', steps: ['¹⁰C₄ = 5040 ÷ 24', '= 210'] }, types: ['select'] },
    { name: 'আলাদা পদ / পুরস্কার / পতাকা সংকেত (P)', identify: 'দেখলেই বুঝবে: president–secretary, 1st–2nd–3rd prize, "flags one above another"।', method: ['পদগুলো আলাদা → ক্রম গুরুত্বপূর্ণ', 'ⁿPᵣ'], ex: { q: '8 জন থেকে সভাপতি ও সম্পাদক?', steps: ['⁸P₂ = 8 × 7', '= 56'] }, types: ['posts'] },
    { name: 'প্রতিটি জিনিসে n রকম পছন্দ (nʳ)', identify: 'দেখলেই বুঝবে: চিঠি → ডাকবাক্স, true/false প্রশ্ন, "a boy may get any number of prizes"।', method: ['যে জিনিস বিতরণ হচ্ছে তার সংখ্যা = ঘাত', 'প্রতিটির বিকল্প = ভিত্তি'], trap: 'ভিত্তি আর ঘাত উল্টে ফেলা (5 চিঠি, 3 বাক্স → 3⁵, 5³ নয়)।', ex: { q: '4টি চিঠি 3টি ডাকবাক্সে?', steps: ['প্রতিটি চিঠি 3 রকম', '3⁴ = 81'] }, types: ['dist'] },
    { name: 'ভিন্ন অক্ষরের শব্দ সাজানো', identify: 'দেখলেই বুঝবে: "arrangements of the letters of the word …", সব অক্ষর আলাদা।', method: ['সব অক্ষর → n!', 'r-টি নিয়ে → ⁿPᵣ'], ex: { q: 'TIGER-এর সব সাজানো?', steps: ['5 আলাদা অক্ষর', '5! = 120'] }, types: ['word'] },
    { name: 'পুনরাবৃত্ত অক্ষরসহ শব্দ', identify: 'দেখলেই বুঝবে: BANANA, MISSISSIPPI, COMMITTEE — একই অক্ষর কয়েকবার।', method: ['n! ÷ (p! q! …)', 'প্রতিটি পুনরাবৃত্ত অক্ষরের জন্য আলাদা ফ্যাক্টোরিয়াল'], trap: 'একটি পুনরাবৃত্ত অক্ষর বাদ পড়ে যাওয়া।', ex: { q: 'BANANA?', steps: ['A 3 বার, N 2 বার', '6! ÷ (3! × 2!) = 720 ÷ 12', '= 60'] }, types: ['wordrep'] },
    { name: 'স্বরবর্ণ একসাথে / কখনো একসাথে নয়', identify: 'দেখলেই বুঝবে: "vowels always come together / never together"।', method: ['স্বরবর্ণের ব্লক + ব্যঞ্জনবর্ণ = একক; এককগুলো সাজাও', 'ব্লকের ভেতরে স্বরবর্ণ সাজাও, গুণ করো', 'কখনো একসাথে নয় = মোট − একসাথে'], trap: '"never together" আর "no two vowels together" এক নয় — দ্বিতীয়টা ফাঁক পদ্ধতি।', ex: { q: 'CREATIVE, স্বরবর্ণ একসাথে?', steps: ['স্বরবর্ণ E, A, I, E (4টি), ব্যঞ্জন C, R, T, V', 'একক 5 → 5! = 120', 'ভেতরে 4!/2! = 12', 'মোট = 1440'] }, types: ['wordc'] },
    { name: 'নির্দিষ্ট অক্ষর দিয়ে শুরু / শেষ', identify: 'দেখলেই বুঝবে: "begin with P", "start with A and end with E"।', method: ['ওই ঘরগুলো আগে ভরাও', 'বাকি অক্ষরের সাজানো (পুনরাবৃত্তি থাকলে ভাগ)'], ex: { q: 'PLANET, P দিয়ে শুরু?', steps: ['বাকি 5 অক্ষর', '5! = 120'] }, types: ['wordc'] },
    { name: 'স্বরবর্ণ বিজোড় / জোড় স্থানে', identify: 'দেখলেই বুঝবে: "vowels occupy odd / even places"।', method: ['বিজোড় স্থান = ⌈n/2⌉, জোড় = ⌊n/2⌋', 'স্বরবর্ণ ওই স্থানে: ᵒPᵥ', 'বাকি অক্ষর বাকি স্থানে: (n − v)!'], ex: { q: 'ORANGE (6 অক্ষর, স্বর O, A, E), স্বর বিজোড় স্থানে?', steps: ['বিজোড় স্থান 3টি → 3! = 6', 'ব্যঞ্জন 3! = 6', 'মোট 36'] }, types: ['vpos'] },
    { name: 'বাছাই করে সাজানো', identify: 'দেখলেই বুঝবে: "from 7 consonants and 4 vowels, how many words of 3 consonants and 2 vowels"।', method: ['ব্যঞ্জন বাছাই × স্বর বাছাই', '× (মোট বাছা অক্ষর)!'], trap: 'শুধু বাছাই করে থেমে যাওয়া, বা a! × b! দিয়ে গুণ।', ex: { q: '7 ব্যঞ্জন, 4 স্বর → 3 + 2 অক্ষরের শব্দ?', steps: ['⁷C₃ × ⁴C₂ = 35 × 6 = 210', '× 5! = 25200'] }, types: ['selarr'] },
    { name: 'অঙ্ক দিয়ে সংখ্যা (0 সহ / পুনরাবৃত্তিসহ)', identify: 'দেখলেই বুঝবে: "how many 3-digit numbers from 0, 1, 2, 3, 4"।', method: ['প্রথম ঘরে 0 বাদ', 'পুনরাবৃত্তি নেই: ঘরে ঘরে বিকল্প কমে; আছে: প্রতি ঘরে সব'], trap: '0 থাকলেও ⁿPₖ নিয়ে নেওয়া।', ex: { q: '0, 1, 2, 3, 4 থেকে 3-অঙ্ক (পুনরাবৃত্তি ছাড়া)?', steps: ['প্রথম ঘর 4 রকম', 'পরের দুই ঘর 4 × 3', '4 × 4 × 3 = 48'] }, types: ['digits'] },
    { name: 'জোড় / 5-এর গুণিতক / বড় সংখ্যা', identify: 'দেখলেই বুঝবে: even numbers, divisible by 5, "greater than 4000"।', method: ['শেষ (বা প্রথম) ঘরের শর্ত আগে', '0 শেষে থাকলে আর না থাকলে দুই ক্ষেত্র আলাদা'], ex: { q: '1, 2, 3, 4, 5 থেকে 3-অঙ্কের জোড় সংখ্যা (পুনরাবৃত্তি ছাড়া)?', steps: ['শেষ ঘর 2 বা 4 → 2 রকম', 'বাকি দুই ঘর 4 × 3 = 12', '2 × 12 = 24'] }, types: ['digits2'] },
    { name: 'গঠিত সব সংখ্যার যোগফল', identify: 'দেখলেই বুঝবে: "sum of all numbers formed by the digits 1, 2, 3, 4"।', method: ['প্রতিটি অঙ্ক প্রতিটি ঘরে (n − 1)! বার', 'যোগফল = (n − 1)! × অঙ্কের যোগ × 111…1'], ex: { q: '1, 2, 3 দিয়ে সব 3-অঙ্কের সংখ্যার যোগফল?', steps: ['2! × 6 × 111', '= 1332'] }, types: ['digits2'] },
    { name: 'একসাথে বসা / কখনো একসাথে নয় (সারি)', identify: 'দেখলেই বুঝবে: "two particular persons always / never sit together"।', method: ['k জনকে এক একক → (n − k + 1)! × k!', 'কখনো একসাথে নয় = n! − একসাথে'], ex: { q: '6 জন সারিতে, 2 জন সবসময় একসাথে?', steps: ['5! × 2!', '= 240'] }, types: ['row'] },
    { name: 'কোনো দুজন পাশাপাশি নয় (gap method)', identify: 'দেখলেই বুঝবে: "no two girls / no two vowels are together"।', method: ['বাকিদের আগে বসাও: m!', 'm + 1 ফাঁকে বসাও: ᵐ⁺¹P_w'], ex: { q: '5 ছেলে, 3 মেয়ে; কোনো দুই মেয়ে পাশাপাশি নয়?', steps: ['5! = 120', '⁶P₃ = 120', '14400'] }, types: ['alt'] },
    { name: 'পর্যায়ক্রমে বসানো', identify: 'দেখলেই বুঝবে: "boys and girls sit alternately"।', method: ['সংখ্যা সমান: 2 × n! × n!', 'একজন বেশি: m! × (m − 1)!', 'গোলে: (n − 1)! × n!'], ex: { q: '4 ছেলে, 4 মেয়ে সারিতে পর্যায়ক্রমে?', steps: ['2 × 24 × 24', '= 1152'] }, types: ['alt'] },
    { name: 'গোল টেবিল ও মালা', identify: 'দেখলেই বুঝবে: round table, circular, necklace, garland, key ring।', method: ['গোল: (n − 1)!', 'মালা/রিং: (n − 1)!/2', 'দুজন একসাথে: 2 × (n − 2)!'], trap: 'মানুষের গোল টেবিলে ÷ 2 করা — মানুষ উল্টানো যায় না।', ex: { q: '7 জন গোল টেবিলে?', steps: ['6!', '= 720'] }, types: ['circle'] },
    { name: 'কমিটি: দুই দল থেকে নির্দিষ্ট সংখ্যা', identify: 'দেখলেই বুঝবে: "3 men and 2 women from 6 men and 5 women"।', method: ['প্রতি দল থেকে আলাদা C', 'AND → গুণ'], trap: 'যোগ করা।', ex: { q: '6 পুরুষ থেকে 3, 5 মহিলা থেকে 2?', steps: ['⁶C₃ × ⁵C₂', '= 20 × 10 = 200'] }, types: ['committee'] },
    { name: 'নির্দিষ্ট ব্যক্তি সবসময় / কখনো নয়', identify: 'দেখলেই বুঝবে: "a particular player is always included / never included"।', method: ['থাকবে: ⁿ⁻ᵖCᵣ₋ₚ', 'থাকবে না: ⁿ⁻ᵖCᵣ'], ex: { q: '15 থেকে 11 জনের দল, অধিনায়ক সবসময় থাকবে?', steps: ['¹⁴C₁₀', '= ¹⁴C₄ = 1001'] }, types: ['incl'] },
    { name: 'অন্তত একজন / সর্বাধিক', identify: 'দেখলেই বুঝবে: "at least one woman", "at most two"।', method: ['অন্তত একজন = মোট − কেউ নেই', 'সর্বাধিক k = 0, 1, …, k আলাদা গুনে যোগ'], trap: 'আগে একজন বেছে নিয়ে বাকিদের বাছাই — ডবল গোনা হয়।', ex: { q: '5 পুরুষ, 3 মহিলা থেকে 3 জন, অন্তত 1 মহিলা?', steps: ['⁸C₃ = 56', '⁵C₃ = 10', '56 − 10 = 46'] }, types: ['atleast'] },
    { name: 'অন্তত একটি বাছাই / একই রকম জিনিস', identify: 'দেখলেই বুঝবে: "one or more friends", "at least one question", "identical apples"।', method: ['n আলাদা জিনিস: 2ⁿ − 1', 'একই রকম p, q, r: (p + 1)(q + 1)(r + 1) − 1'], ex: { q: '6 বন্ধুর এক বা একাধিককে নিমন্ত্রণ?', steps: ['2⁶ − 1', '= 63'] }, types: ['subset'] },
    { name: 'দলে ভাগ / সমান বণ্টন', identify: 'দেখলেই বুঝবে: "divided into groups of 4 and 5", "into 3 equal groups", "distributed equally among 3 children"।', method: ['আলাদা আকার: (p + q)!/(p! q!)', 'সমান নামহীন দল: n!/((k!)ᵍ g!)', 'মানুষের মধ্যে সমান বণ্টন: n!/(k!)ᵍ'], ex: { q: '6টি বই 3টি সমান দলে?', steps: ['6!/(2!)³ = 90', '÷ 3! = 15'] }, types: ['groups'] },
    { name: 'করমর্দন / ম্যাচ / কার্ড আদান-প্রদান', identify: 'দেখলেই বুঝবে: handshakes, "each team plays every other", greeting cards / gifts।', method: ['করমর্দন / ম্যাচ: ⁿC₂', 'কার্ড/উপহার (দুই দিকে): ⁿP₂ = n(n − 1)', 'উল্টো: ⁿC₂ = 66 → n = 12'], ex: { q: '66টি করমর্দন হলে লোক কত?', steps: ['n(n − 1)/2 = 66', 'n(n − 1) = 132 = 12 × 11', 'n = 12'] }, types: ['hand'] },
    { name: 'বহুভুজের কর্ণ ও ত্রিভুজ', identify: 'দেখলেই বুঝবে: diagonals, "triangles by joining vertices"।', method: ['কর্ণ = n(n − 3)/2', 'ত্রিভুজ = ⁿC₃', 'কর্ণ = k × বাহু → n = 2k + 3'], ex: { q: '20টি কর্ণ, বাহু?', steps: ['n(n − 3) = 40', 'n = 8'] }, types: ['poly'] },
    { name: 'একরেখ বিন্দু থেকে রেখা ও ত্রিভুজ', identify: 'দেখলেই বুঝবে: "n points of which k are collinear"।', method: ['রেখা = ⁿC₂ − ᵏC₂ + 1', 'ত্রিভুজ = ⁿC₃ − ᵏC₃'], trap: 'রেখায় + 1 ভুলে যাওয়া।', ex: { q: '10 বিন্দু, 4 একরেখ — রেখা?', steps: ['45 − 6 + 1', '= 40'] }, types: ['points'] },
    { name: 'অভিধান ক্রমে স্থান (Rank)', identify: 'দেখলেই বুঝবে: "dictionary order", "rank of the word"।', method: ['অক্ষরগুলো বর্ণানুক্রমে লেখো', 'প্রতিটি ঘরে: (ছোট অক্ষর বাকি) × (বাকি ঘর)!', 'সব যোগ + 1'], ex: { q: 'CAT-এর rank?', steps: ['A, C, T', 'C-এর আগে A → 1 × 2! = 2; A-এর আগে কিছু নেই; T শেষ', 'rank = 2 + 1 = 3'] }, types: ['rank'] },
    { name: 'গ্রিডে সবচেয়ে ছোট পথ', identify: 'দেখলেই বুঝবে: "m × n grid, move only right or up"।', method: ['মোট ধাপ m + n, তার m-টি ডানে', 'পথ = ᵐ⁺ⁿCₘ'], ex: { q: '3 × 4 গ্রিডে পথ?', steps: ['⁷C₃', '= 35'] } },
    { name: 'আয়ত / বর্গ গোনা (দাবা বোর্ড)', identify: 'দেখলেই বুঝবে: "number of rectangles on a chessboard"।', method: ['আয়ত = (অনুভূমিক রেখা থেকে 2) × (উল্লম্ব রেখা থেকে 2)', 'n × n বোর্ডে আয়ত = ⁿ⁺¹C₂ × ⁿ⁺¹C₂; বর্গ = 1² + 2² + … + n²'], ex: { q: '8 × 8 দাবা বোর্ডে আয়ত?', steps: ['⁹C₂ × ⁹C₂', '36 × 36 = 1296'] } },
    { name: 'একই রকম জিনিস বণ্টন (খালি থাকতে পারে / না)', identify: 'দেখলেই বুঝবে: "10 identical balls into 4 boxes"।', method: ['খালি থাকতে পারে: ⁿ⁺ʳ⁻¹Cᵣ₋₁', 'প্রতিটিতে অন্তত 1: ⁿ⁻¹Cᵣ₋₁'], ex: { q: '6টি একই রকম বল 3টি বাক্সে, প্রতিটিতে অন্তত 1?', steps: ['⁵C₂', '= 10'] } },
  ],
  mistakes: [
    'বাছাইয়ের প্রশ্নে P, আর সাজানোর প্রশ্নে C নেওয়া।',
    '0 থাকা অঙ্কে প্রথম ঘর থেকে 0 বাদ না দেওয়া।',
    'পুনরাবৃত্ত অক্ষরের ফ্যাক্টোরিয়াল দিয়ে ভাগ না করা, বা একটা বাদ পড়া।',
    'একসাথে-ব্লকের ভেতরের সাজানো (k!) গুণ করতে ভুলে যাওয়া।',
    '"অন্তত একজন" প্রশ্নে আগে একজন বেছে নিয়ে বাকি বাছাই — ডবল গোনা।',
    'গোল টেবিলে n! লেখা, বা মানুষের গোল টেবিলে ÷ 2 করা।',
    'nʳ প্রশ্নে ভিত্তি আর ঘাত উল্টে ফেলা।',
    'একরেখ বিন্দুর রেখা গোনায় + 1 ভুলে যাওয়া।',
    'সমান দলে ভাগে g! দিয়ে ভাগ না করা (বা মানুষের মধ্যে বণ্টনে ভাগ করে ফেলা)।',
  ],
  revise: [
    'n! = n × (n − 1) × … × 1; 0! = 1',
    'ⁿPᵣ = n!/(n − r)!; ⁿCᵣ = n!/(r!(n − r)!); ⁿPᵣ = ⁿCᵣ × r!',
    'ⁿCᵣ = ⁿCₙ₋ᵣ; ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ; Σ ⁿCᵣ = 2ⁿ',
    'Repeated letters: n!/(p! q! r!)',
    'Together: (n − k + 1)! × k!; not together = total − together',
    'No two together (gap): m! × ᵐ⁺¹Pw',
    'Circular: (n − 1)!; necklace: (n − 1)!/2',
    'At least one = total − none; 2ⁿ − 1 for at least one of n',
    'Handshakes = ⁿC₂; diagonals = n(n − 3)/2; triangles = ⁿC₃',
    'Collinear k of n: lines = ⁿC₂ − ᵏC₂ + 1; triangles = ⁿC₃ − ᵏC₃',
    'r things into n places freely: nʳ',
    'Sum of numbers = (n − 1)! × (sum of digits) × 111…1',
    'Groups p, q: (p + q)!/(p! q!); g equal groups: n!/((k!)ᵍ g!)',
    'Grid paths = ᵐ⁺ⁿCₘ',
    'Identical into r boxes: ⁿ⁺ʳ⁻¹Cᵣ₋₁ (empty allowed), ⁿ⁻¹Cᵣ₋₁ (none empty)',
  ],
};
const calcs = [
  {
    id: 'pc', name: 'ⁿPᵣ ও ⁿCᵣ', fields: [{ k: 'n', l: 'n', d: 10 }, { k: 'r', l: 'r', d: 3 }],
    run: ({ n, r }) => {
      if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || n < r || n > 60) return null;
      return { ans: `ⁿPᵣ = ${f(P(n, r))}, ⁿCᵣ = ${f(C(n, r))}`, steps: [`ⁿPᵣ = ${r ? prod(n, r) : '1'} = ${f(P(n, r))}`, `r! = ${f(fact(r))}`, `ⁿCᵣ = ⁿPᵣ ÷ r! = ${f(P(n, r))} ÷ ${f(fact(r))} = ${f(C(n, r))}`] };
    },
  },
  {
    id: 'word', name: 'শব্দের অক্ষর সাজানো', fields: [{ k: 'w', l: 'শব্দ (ইংরেজি অক্ষরে)', d: 'BANANA', text: true }],
    run: ({ w }) => {
      const s = String(w || '').toUpperCase().replace(/[^A-Z]/g, '');
      if (!s || s.length > 15) return null;
      const vs = [...s].filter((c) => VOW.includes(c)).join(''), cs = [...s].filter((c) => !VOW.includes(c)).join('');
      const steps = [`অক্ষর ${s.length}টি; ${repNote(s)}`, `উপায় = ${formula(s)}`, `= ${f(fact(s.length))} ÷ ${f(fact(s.length) / multi(s))} = ${f(multi(s))}`];
      if (vs.length >= 2 && cs.length >= 1) steps.push(`স্বরবর্ণ একসাথে = ${formula(cs + '*')} × ${formula(vs)} = ${f(multi(cs + '*') * multi(vs))}`);
      return { ans: f(multi(s)), steps };
    },
  },
  {
    id: 'circ', name: 'গোল সাজানো ও করমর্দন', fields: [{ k: 'n', l: 'জনসংখ্যা n', d: 6 }],
    run: ({ n }) => {
      if (!Number.isInteger(n) || n < 2 || n > 20) return null;
      return { ans: `গোল টেবিল ${f(fact(n - 1))}, করমর্দন ${f(C(n, 2))}`, steps: [`সারিতে = ${n}! = ${f(fact(n))}`, `গোল টেবিলে = (${n} − 1)! = ${f(fact(n - 1))}`, `মালা হলে = ${f(fact(n - 1))} ÷ 2 = ${f(fact(n - 1) / 2)}`, `করমর্দন = ${n} × ${n - 1} ÷ 2 = ${f(C(n, 2))}`, n >= 4 ? `বহুভুজ হলে কর্ণ = ${n} × ${n - 3} ÷ 2 = ${f((n * (n - 3)) / 2)}` : 'n ≥ 4 হলে বহুভুজের কর্ণও পাওয়া যায়'] };
    },
  },
  {
    id: 'digits', name: 'অঙ্ক দিয়ে k-অঙ্কের সংখ্যা', fields: [{ k: 'n', l: 'মোট অঙ্ক n (0 সহ, যদি থাকে)', d: 5 }, { k: 'k', l: 'সংখ্যার অঙ্ক k', d: 3 }, { k: 'z', l: '0 আছে? (1 = হ্যাঁ, 0 = না)', d: 1 }],
    run: ({ n, k, z }) => {
      if (!Number.isInteger(n) || !Number.isInteger(k) || k < 1 || k > n || n > 10 || ![0, 1].includes(z)) return null;
      const no = z ? (n - 1) * P(n - 1, k - 1) : P(n, k), yes = z ? (n - 1) * n ** (k - 1) : n ** k;
      return { ans: `পুনরাবৃত্তি ছাড়া ${f(no)}, পুনরাবৃত্তিসহ ${f(yes)}`, steps: [z ? `প্রথম ঘরে 0 নয়: ${n - 1} রকম` : `প্রথম ঘরে ${n} রকম`, `পুনরাবৃত্তি ছাড়া: ${z ? `${n - 1} × ${nP(n - 1, k - 1)}` : nP(n, k)} = ${f(no)}`, `পুনরাবৃত্তিসহ: ${z ? `${n - 1} × ${n}${sup(k - 1)}` : `${n}${sup(k)}`} = ${f(yes)}`] };
    },
  },
  {
    id: 'gap', name: 'কোনো দুজন পাশাপাশি নয় (ফাঁক পদ্ধতি)', fields: [{ k: 'm', l: 'অন্যরা (m)', d: 5 }, { k: 'w', l: 'যাদের আলাদা রাখতে হবে (w)', d: 3 }],
    run: ({ m, w }) => {
      if (!Number.isInteger(m) || !Number.isInteger(w) || m < 1 || w < 1 || w > m + 1 || m > 12) return null;
      const v = fact(m) * P(m + 1, w);
      return { ans: f(v), steps: [`আগে ${m} জন: ${m}! = ${f(fact(m))}`, `ফাঁক = ${m + 1}টি`, `${w} জন ফাঁকে: ${nP(m + 1, w)} = ${f(P(m + 1, w))}`, `মোট = ${f(v)}`] };
    },
  },
];

export default { id: 'perm', icon: 'n!', en: 'Permutations & Combinations', bn: 'বিন্যাস ও সমাবেশ', color: '#1d4ed8', types, lessons, calcs, notes };
