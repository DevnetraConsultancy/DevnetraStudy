import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';

const PR = [5, 10, 12, 15, 20, 25, 30, 40];
const base = () => {
  const cp = ri(1, 60) * 100, p = pick(PR), gain = Math.random() < 0.6;
  return { cp, p, gain, sp: (cp * (gain ? 100 + p : 100 - p)) / 100 };
};
// n/d as an exact decimal (≤2 places) or a mixed fraction like "16 2/3".
const mixed = (n, d) => {
  const g = gcd(n, d); n /= g; d /= g;
  if ((n * 100) % d === 0) return f(n / d);
  const w = Math.floor(n / d), r = n % d;
  return w ? `${w} ${r}/${d}` : `${r}/${d}`;
};
const P = (n, d) => mixed(100 * Math.abs(n), Math.abs(d)) + '%';
// G(n, d): the percent 100·n/d as "x% profit" / "x% loss".
const G = (n, d) => (n === 0 ? 'No profit, no loss' : `${P(n, d)} ${n > 0 ? 'profit' : 'loss'}`);
// mkS with a safety net: pads distractors by scaling the answer's leading number.
const mkS2 = (o) => {
  const m = /^([\d.,]+)(.*)$/.exec(o.ans), extra = [];
  if (m) { const v = parseFloat(m[1].replace(/,/g, '')); for (const k of [v * 2, v + 5, v / 2, v + 10]) extra.push(f(k) + m[2]); }
  return mkS({ ...o, wrong: [...o.wrong, ...extra, 'No profit, no loss', '5% loss', '10% profit', '12.5% loss'] });
};
const ITEM = [['a chair', 'একটি চেয়ার'], ['a watch', 'একটি ঘড়ি'], ['a bicycle', 'একটি সাইকেল'], ['a mobile phone', 'একটি মোবাইল ফোন'], ['a table', 'একটি টেবিল'], ['a fan', 'একটি পাখা']];
const NM = ['Ravi', 'Amit', 'Sohan', 'Kabir', 'Arjun', 'Rahul', 'Bikash', 'Sourav'];
const isN = (x) => Math.abs(Math.round(x * 100) - x * 100) < 1e-9;
// Round 5 "বুঝিয়ে সমাধান" — g: given, t: target, r: rule & why, s: steps, a: exact ans, c: check, m: common mistake, q: shortcut.
const XP = ({ g, t, r, s, a, c, m, q }) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${g}`,
  `🎯 আমাদের বের করতে হবে: ${t}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${r}`,
  ...s.map((x, i) => `✏️ ধাপ ${i + 1}: ${x}`),
  `✅ উত্তর: ${a}`,
  `🔍 মিলিয়ে দেখি: ${c}`,
  `⚠️ সাধারণ ভুল: ${m}`,
  ...(q ? [`⚡ দ্রুত উপায়: ${q}`] : []),
];
const R = (v, pre = '', unit = '') => pre + f(v) + unit;
const sg = (v) => (v < 0 ? `(${f(v)})` : f(v));
const PL = 'CP (Cost Price) = যে দামে কেনা, SP (Selling Price) = যে দামে বেচা। SP > CP হলে লাভ = SP − CP, SP < CP হলে ক্ষতি = CP − SP। লাভ/ক্ষতির % সবসময় CP-র উপর, কারণ প্রশ্নটা হলো "যত টাকা লাগিয়েছি তার প্রতি 100 টাকায় কত লাভ/ক্ষতি"।';

const types = [
  {
    id: 'pct', lvl: 1, bn: 'লাভ / ক্ষতির শতাংশ',
    gen() {
      const { cp, p, gain, sp } = base(), d = Math.abs(sp - cp), w = gain ? 'লাভ' : 'ক্ষতি', [ie, ib] = pick(ITEM);
      return mk({
        en: `${ie[0].toUpperCase() + ie.slice(1)} is bought for ₹${f(cp)} and sold for ₹${f(sp)}. Find the ${gain ? 'profit' : 'loss'} percent.`,
        bn: `${ib} ₹${f(cp)}-তে কিনে ₹${f(sp)}-তে বিক্রি করা হলো। শতকরা ${w} কত?`,
        ans: p, unit: '%', wrong: [(d / sp) * 100, 100 - p, d / 10],
        steps: [`SP ${gain ? '>' : '<'} CP, তাই ${w} হয়েছে`, `${w} = ${f(Math.max(sp, cp))} − ${f(Math.min(sp, cp))} = ₹${f(d)}`, `${w}% = ${w}/CP × 100 = ${f(d)}/${f(cp)} × 100`, `= ${p}%`],
        trick: 'লাভ বা ক্ষতির % সবসময় ক্রয়মূল্যের (CP) উপর হিসাব হয়, বিক্রয়মূল্যের উপর নয়।',
        explain: XP({
          g: `CP = ₹${f(cp)} (কেনা দাম), SP = ₹${f(sp)} (বেচা দাম)।`,
          t: `শতকরা ${w}।`,
          r: `${PL} Formula: ${gain ? 'Profit' : 'Loss'}% = (${gain ? 'Profit' : 'Loss'} ÷ CP) × 100।`,
          s: [
            `SP (${f(sp)}) ${gain ? '>' : '<'} CP (${f(cp)}), তাই ${w} হয়েছে।`,
            `${w} = ${f(Math.max(sp, cp))} − ${f(Math.min(sp, cp))} = ₹${f(d)}।`,
            `${w}% = ${f(d)}/${f(cp)} × 100 = ${f(d * 100)}/${f(cp)} = ${p}।`,
          ],
          a: R(p, '', '%'),
          c: `₹${f(cp)}-এর ${p}% = ₹${f(d)}; ${f(cp)} ${gain ? '+' : '−'} ${f(d)} = ${f(sp)} = SP ✓`,
          m: `SP দিয়ে ভাগ করে ${f(d)}/${f(sp)} × 100 = ${f((d / sp) * 100)}% বলা — ভুল, ভিত্তি সবসময় CP।`,
        }),
      });
    },
  },
  {
    id: 'sp', lvl: 1, bn: 'বিক্রয়মূল্য বের করা',
    gen() {
      const { cp, p, gain, sp } = base(), [ie, ib] = pick(ITEM);
      return mk({
        en: `A shopkeeper buys ${ie} for ₹${f(cp)} and sells it at a ${gain ? 'profit' : 'loss'} of ${p}%. Find the selling price.`,
        bn: `এক দোকানদার ₹${f(cp)}-তে ${ib} কিনে ${p}% ${gain ? 'লাভে' : 'ক্ষতিতে'} বিক্রি করলেন। বিক্রয়মূল্য কত?`,
        ans: sp, pre: '₹', wrong: [(cp * (gain ? 100 - p : 100 + p)) / 100, gain ? cp + p : cp - p, (cp * p) / 100],
        steps: [`SP = CP × (100 ${gain ? '+' : '−'} ${p})/100`, `= ${f(cp)} × ${gain ? 100 + p : 100 - p}/100`, `= ₹${f(sp)}`],
        trick: `Multiplier: CP × ${f((gain ? 100 + p : 100 - p) / 100)} = SP — এক ধাপেই।`,
        explain: XP({
          g: `CP = ₹${f(cp)}, ${p}% ${gain ? 'লাভ' : 'ক্ষতি'}।`,
          t: 'SP (বিক্রয়মূল্য)।',
          r: `${PL} CP-কে 100% ধরলে ${p}% ${gain ? 'লাভে' : 'ক্ষতিতে'} SP = (100 ${gain ? '+' : '−'} ${p})% = ${gain ? 100 + p : 100 - p}% of CP। Formula: SP = CP × (100 ${gain ? '+' : '−'} p)/100।`,
          s: [
            `${gain ? 'লাভ' : 'ক্ষতি'} = ${f(cp)} × ${p}/100 = ₹${f((cp * p) / 100)}।`,
            `SP = ${f(cp)} ${gain ? '+' : '−'} ${f((cp * p) / 100)} = ₹${f(sp)}।`,
            `এক ধাপে (multiplier): ${f(cp)} × ${gain ? 100 + p : 100 - p}/100 = ₹${f(sp)}।`,
          ],
          a: R(sp, '₹'),
          c: `(${f(sp)} − ${f(cp)})/${f(cp)} × 100 = ${gain ? '' : '−'}${p}% ✓`,
          m: `শুধু ${p} টাকা ${gain ? 'যোগ' : 'বিয়োগ'} করা, বা ${gain ? 'লাভের জায়গায় ক্ষতি' : 'ক্ষতির জায়গায় লাভ'} ধরে ₹${f((cp * (gain ? 100 - p : 100 + p)) / 100)} লেখা — ভুল।`,
        }),
      });
    },
  },
  {
    id: 'cp', lvl: 1, bn: 'ক্রয়মূল্য বের করা',
    gen() {
      const { cp, p, gain, sp } = base(), m = gain ? 100 + p : 100 - p, [ie, ib] = pick(ITEM);
      return mk({
        en: `By selling ${ie} for ₹${f(sp)}, a man ${gain ? 'gains' : 'loses'} ${p}%. Find its cost price.`,
        bn: `${ib} ₹${f(sp)}-তে বিক্রি করে ${p}% ${gain ? 'লাভ' : 'ক্ষতি'} হলো। ক্রয়মূল্য কত?`,
        ans: cp, pre: '₹', wrong: [(sp * (gain ? 100 - p : 100 + p)) / 100, gain ? sp - p : sp + p, (sp * 100) / (gain ? 100 - p : 100 + p)],
        steps: [`SP = CP × ${m}/100`, `${f(sp)} = CP × ${m}/100`, `CP = ${f(sp)} × 100/${m}`, `= ₹${f(cp)}`],
        trick: `₹${f(sp)}-এর ${p}% ${gain ? 'বিয়োগ' : 'যোগ'} করলে ভুল — % হিসাব হয় CP-র উপর, যেটা আমরা জানি না।`,
        explain: XP({
          g: `SP = ₹${f(sp)}, ${p}% ${gain ? 'লাভ' : 'ক্ষতি'}।`,
          t: 'CP (ক্রয়মূল্য)।',
          r: `${PL} তাই SP = CP-র ${m}%। CP অজানা, কিন্তু তার ${m}% জানা — অংশ থেকে পুরো বের করার নিয়ম: CP = SP × 100/(100 ${gain ? '+' : '−'} p)।`,
          s: [
            `SP = CP × ${m}/100, মানে ${m}% of CP = ₹${f(sp)}।`,
            `1% of CP = ${f(sp)} ÷ ${m} = ${f(sp / m)}।`,
            `CP = 100% = ${f(sp / m)} × 100 = ₹${f(cp)}।`,
          ],
          a: R(cp, '₹'),
          c: `₹${f(cp)}-এর ${p}% = ₹${f((cp * p) / 100)}; ${f(cp)} ${gain ? '+' : '−'} ${f((cp * p) / 100)} = ${f(sp)} ✓`,
          m: `SP-র ${p}% ${gain ? 'বিয়োগ' : 'যোগ'} করে ₹${f((sp * (gain ? 100 - p : 100 + p)) / 100)} বলা — ভুল, কারণ ${p}% হিসাব হয়েছিল CP-র উপর, SP-র উপর নয়।`,
        }),
      });
    },
  },
  {
    id: 'disc', lvl: 1, bn: 'ছাড়ের পর দাম / ছাড়ের হার',
    gen() {
      const mp = ri(2, 60) * 100, d = pick([5, 10, 15, 20, 25, 30, 40]), sp = (mp * (100 - d)) / 100;
      const [ie, ib] = pick([['shirt', 'শার্ট'], ['saree', 'শাড়ি'], ['pair of shoes', 'জোড়া জুতো'], ['bag', 'ব্যাগ']]);
      if (Math.random() < 0.6) return mk({
        en: `The marked price of a ${ie} is ₹${f(mp)}. A discount of ${d}% is allowed. Find the selling price.`,
        bn: `একটি ${ib}-র ধার্যমূল্য ₹${f(mp)}। ${d}% ছাড় দেওয়া হলো। বিক্রয়মূল্য কত?`,
        ans: sp, pre: '₹', wrong: [mp - d, (mp * d) / 100, (mp * (100 + d)) / 100],
        steps: [`ছাড় = ${f(mp)} × ${d}/100 = ₹${f((mp * d) / 100)}`, `SP = MP − ছাড় = ${f(mp)} − ${f((mp * d) / 100)}`, `= ₹${f(sp)}`],
        trick: 'ছাড় সবসময় ধার্যমূল্যের (Marked Price) উপর হয়, ক্রয়মূল্যের উপর নয়।',
        explain: XP({
          g: `${ib}-র MP (গায়ে লেখা দাম) = ₹${f(mp)}, ছাড় ${d}%।`,
          t: 'SP (ছাড়ের পর ক্রেতা যা দেবে)।',
          r: `MP (Marked Price) = জিনিসের গায়ে লেখা দাম; Discount সবসময় MP-র উপর। SP = MP − Discount। Formula: SP = MP × (100 − d)/100।`,
          s: [
            `ছাড় = ${f(mp)} × ${d}/100 = ₹${f((mp * d) / 100)}।`,
            `SP = ${f(mp)} − ${f((mp * d) / 100)} = ₹${f(sp)}।`,
            `এক ধাপে: ${f(mp)} × ${100 - d}/100 = ₹${f(sp)}।`,
          ],
          a: R(sp, '₹'),
          c: `ছাড় ${f(mp - sp)}/${f(mp)} × 100 = ${d}% ✓`,
          m: `ছাড়ের টাকা (₹${f((mp * d) / 100)})-কেই SP বলা, বা শুধু ${d} টাকা বাদ দেওয়া — ভুল।`,
        }),
      });
      return mk({
        en: `A ${ie} marked at ₹${f(mp)} is sold for ₹${f(sp)}. Find the rate of discount.`,
        bn: `₹${f(mp)} ধার্যমূল্যের একটি ${ib} ₹${f(sp)}-তে বিক্রি হলো। ছাড়ের হার কত?`,
        ans: d, unit: '%', wrong: [(((mp - sp) / sp) * 100), 100 - d, d / 2],
        steps: [`ছাড় = ${f(mp)} − ${f(sp)} = ₹${f(mp - sp)}`, 'Discount% = Discount/MP × 100', `= ${f(mp - sp)}/${f(mp)} × 100 = ${d}%`],
        trick: 'ছাড়ের % সবসময় MP দিয়ে ভাগ করে; SP দিয়ে ভাগ করলে ভুল।',
        explain: XP({
          g: `MP = ₹${f(mp)}, SP = ₹${f(sp)}।`,
          t: 'ছাড়ের হার (Discount %)।',
          r: `ছাড় = MP − SP, আর ছাড়ের % মাপা হয় MP-র সাপেক্ষে (গায়ের দাম থেকে কত % কাটা হলো)। Formula: Discount% = (Discount ÷ MP) × 100।`,
          s: [
            `ছাড় = ${f(mp)} − ${f(sp)} = ₹${f(mp - sp)}।`,
            `Discount% = ${f(mp - sp)}/${f(mp)} × 100 = ${f((mp - sp) * 100)}/${f(mp)} = ${d}।`,
          ],
          a: R(d, '', '%'),
          c: `₹${f(mp)}-এর ${d}% = ₹${f(mp - sp)}; ${f(mp)} − ${f(mp - sp)} = ${f(sp)} ✓`,
          m: `SP দিয়ে ভাগ করে ${f(((mp - sp) / sp) * 100)}% বলা — ভুল, ছাড়ের ভিত্তি MP।`,
        }),
      });
    },
  },
  {
    id: 'mpfind', lvl: 1, bn: 'SP ও ছাড় থেকে ধার্যমূল্য',
    gen() {
      let mp, d, sp;
      do { mp = ri(2, 80) * 50; d = pick([5, 10, 12, 15, 20, 25, 30, 40]); sp = (mp * (100 - d)) / 100; } while (!Number.isInteger(sp));
      const [ie, ib] = pick(ITEM);
      return mk({
        en: `After allowing a discount of ${d}%, ${ie} is sold for ₹${f(sp)}. Find its marked price.`,
        bn: `${d}% ছাড় দেওয়ার পর ${ib} ₹${f(sp)}-তে বিক্রি হলো। ধার্যমূল্য কত?`,
        ans: mp, pre: '₹', wrong: [(sp * (100 + d)) / 100, sp + d, (sp * 100) / (100 + d)],
        steps: [`SP = MP × (100 − ${d})/100`, `${f(sp)} = MP × ${100 - d}/100`, `MP = ${f(sp)} × 100/${100 - d} = ₹${f(mp)}`],
        trick: `SP-র ${d}% যোগ করলে (₹${f((sp * (100 + d)) / 100)}) ভুল — ছাড় MP-র উপর ছিল।`,
        explain: XP({
          g: `ছাড় ${d}%, ছাড়ের পর SP = ₹${f(sp)}।`,
          t: 'MP (ধার্যমূল্য)।',
          r: `ছাড় MP-র উপর, তাই SP = MP-র (100 − ${d})% = ${100 - d}%। MP অজানা, তার ${100 - d}% জানা — অংশ থেকে পুরো: MP = SP × 100/(100 − d)।`,
          s: [
            `SP = MP × ${100 - d}/100 → ${100 - d}% of MP = ₹${f(sp)}।`,
            `1% = ${f(sp)} ÷ ${100 - d} = ${f(sp / (100 - d))}।`,
            `MP = ${f(sp / (100 - d))} × 100 = ₹${f(mp)}।`,
          ],
          a: R(mp, '₹'),
          c: `₹${f(mp)}-এর ${d}% = ₹${f((mp * d) / 100)}; ${f(mp)} − ${f((mp * d) / 100)} = ${f(sp)} ✓`,
          m: `SP-র উপর ${d}% যোগ করে ₹${f((sp * (100 + d)) / 100)} বলা — ভুল, কারণ ${d}% কাটা হয়েছিল MP থেকে, SP থেকে নয়।`,
        }),
      });
    },
  },
  {
    id: 'markup', lvl: 2, bn: 'দাম বাড়িয়ে ছাড়',
    gen() {
      const m = pick([10, 20, 25, 30, 40, 50, 60, 80, 100]), d = pick([10, 12.5, 15, 20, 25, 30, 40]);
      const net = m - d - (m * d) / 100, mp = 100 + m, dis = (mp * d) / 100;
      const g = (v) => (v === 0 ? 'No profit, no loss' : `${f(Math.abs(v))}% ${v > 0 ? 'profit' : 'loss'}`);
      if (Math.random() < 0.65) return mkS2({
        en: `A shopkeeper marks his goods ${m}% above the cost price and allows a discount of ${d}%. Find his profit or loss percent.`,
        bn: `এক দোকানদার ক্রয়মূল্যের ${m}% বেশি দাম লিখে ${d}% ছাড় দেন। তাঁর শতকরা লাভ বা ক্ষতি কত?`,
        ans: g(net), wrong: [g(m - d), g(m - d + (m * d) / 100), g(-net), g((m * d) / 100), g(net / 2)],
        steps: ['ধরি CP = 100', `MP = 100 + ${m} = ${mp}`, `ছাড় = ${mp}-এর ${d}% = ${f(dis)}`, `SP = ${mp} − ${f(dis)} = ${f(mp - dis)}`, `SP − CP = ${f(net)} → ${g(net)}`],
        trick: `Formula: m − d − md/100 = ${m} − ${d} − ${f((m * d) / 100)} = ${f(net)}%।`,
        explain: XP({
          g: `দাম CP-র ${m}% বেশি লেখা (mark-up), তারপর MP-র উপর ${d}% ছাড়।`,
          t: 'শতকরা লাভ বা ক্ষতি (CP-র উপর)।',
          r: `তিনটে দাম একটা লাইনে: CP → (+${m}%) → MP → (−${d}%) → SP। Mark-up CP-র উপর, কিন্তু ছাড় MP-র উপর — দুটো আলাদা ভিত্তি, তাই সোজা বিয়োগ চলবে না। এটা পরপর দুই পরিবর্তন: Net% = m − d − (m × d)/100। CP = 100 ধরলে সবচেয়ে পরিষ্কার।`,
          s: [
            `CP = 100 ধরি। MP = 100 + ${m} = ${mp}।`,
            `ছাড় = ${mp}-এর ${d}% = ${mp} × ${d}/100 = ${f(dis)}।`,
            `SP = ${mp} − ${f(dis)} = ${f(mp - dis)}।`,
            `SP − CP = ${f(mp - dis)} − 100 = ${f(net)} → CP 100 বলে এটাই ${f(Math.abs(net))}%${net === 0 ? ' (লাভ-ক্ষতি নেই)' : net > 0 ? ' লাভ' : ' ক্ষতি'}।`,
          ],
          a: g(net),
          c: `Formula: ${m} − ${d} − (${m} × ${d})/100 = ${f(m - d)} − ${f((m * d) / 100)} = ${f(net)}% ✓`,
          m: `${m} − ${d} = ${m - d}% বলা — ভুল, কারণ ${d}% ছাড় কাটা হয় বড় দাম (MP = ${mp}) থেকে, তাই ছাড়ের টাকা ${d} নয়, ${f(dis)}।`,
        }),
      });
      let C;
      do { C = ri(2, 80) * 50; } while ((C * mp * (200 - 2 * d)) % 20000);
      const S = (C * mp * (100 - d)) / 10000;
      return mk({
        en: `An article costing ₹${f(C)} is marked ${m}% above its cost price and sold at a discount of ${d}%. Find its selling price.`,
        bn: `₹${f(C)} ক্রয়মূল্যের একটি জিনিসের দাম ক্রয়মূল্যের ${m}% বেশি লেখা হলো এবং ${d}% ছাড়ে বিক্রি হলো। বিক্রয়মূল্য কত?`,
        ans: S, pre: '₹', wrong: [(C * (100 + m - d)) / 100, (C * mp) / 100, (C * (100 - d)) / 100],
        steps: [`MP = ${f(C)} × ${mp}/100 = ₹${f((C * mp) / 100)}`, `SP = ${f((C * mp) / 100)} × ${f(100 - d)}/100`, `= ₹${f(S)}`],
        trick: `m% ও d% সরাসরি বিয়োগ করে (${m - d}%) হিসাব করলে ভুল — ছাড় হয় MP-র উপর।`,
        explain: XP({
          g: `CP = ₹${f(C)}; MP = CP-র ${m}% বেশি; MP-র উপর ${d}% ছাড়।`,
          t: 'SP।',
          r: `CP → MP → SP দুই ধাপ। প্রথম ধাপে CP × (100 + ${m})/100 = MP; দ্বিতীয় ধাপে MP × (100 − ${d})/100 = SP। ছাড় MP-র উপর বলে দ্বিতীয় গুণকটা MP-র সাথে গুণ হয়।`,
          s: [
            `MP = ${f(C)} × ${mp}/100 = ₹${f((C * mp) / 100)}।`,
            `ছাড় = ${f((C * mp) / 100)} × ${d}/100 = ₹${f((C * mp * d) / 10000)}।`,
            `SP = ${f((C * mp) / 100)} − ${f((C * mp * d) / 10000)} = ₹${f(S)}।`,
          ],
          a: R(S, '₹'),
          c: `এক লাইনে: ${f(C)} × ${mp}/100 × ${f(100 - d)}/100 = ₹${f(S)} ✓`,
          m: `${m} − ${d} = ${f(m - d)}% সোজা বাড়িয়ে ₹${f((C * (100 + m - d)) / 100)} বলা — ভুল, ছাড় হয় MP-র উপর, CP-র উপর নয়।`,
        }),
      });
    },
  },
  {
    id: 'succd', lvl: 2, bn: 'পরপর ছাড়',
    gen() {
      const D = [10, 15, 20, 25, 30, 40, 50, 5], a = pick(D), b = pick(D), t = ri(0, 2);
      if (t === 0) {
        const e = a + b - (a * b) / 100;
        return mk({
          en: `Find the single discount equivalent to two successive discounts of ${a}% and ${b}%.`,
          bn: `পরপর ${a}% ও ${b}% ছাড় একটিমাত্র কত শতাংশ ছাড়ের সমান?`,
          ans: e, unit: '%', wrong: [a + b, a + b + (a * b) / 100, (a + b) / 2],
          steps: ['ধরি MP = 100', `প্রথম ছাড়ের পর = ${100 - a}`, `দ্বিতীয় ছাড় = ${100 - a}-এর ${b}% = ${f(((100 - a) * b) / 100)}`, `শেষ দাম = ${f(100 - e)}`, `মোট ছাড় = 100 − ${f(100 - e)} = ${f(e)}%`],
          trick: `Formula: a + b − ab/100 = ${a} + ${b} − ${f((a * b) / 100)} = ${f(e)}%।`,
          explain: XP({
            g: `পরপর দুটো ছাড়: প্রথমে ${a}%, তারপর ${b}%।`,
            t: 'একটিমাত্র সমতুল্য (equivalent) ছাড় %।',
            r: `দ্বিতীয় ছাড়টা হয় প্রথম ছাড়ের পরের (কমে যাওয়া) দামের উপর, MP-র উপর নয়। তাই দুটো যোগ করা যায় না। Formula: Equivalent discount = a + b − (a × b)/100 (পরপর পরিবর্তনের formula-তে দুটোই হ্রাস)।`,
            s: [
              `MP = 100 ধরি। প্রথম ছাড়ের পর = 100 − ${a} = ${100 - a}।`,
              `দ্বিতীয় ছাড় = ${100 - a}-এর ${b}% = ${f(((100 - a) * b) / 100)}।`,
              `শেষ দাম = ${100 - a} − ${f(((100 - a) * b) / 100)} = ${f(100 - e)}।`,
              `মোট ছাড় = 100 − ${f(100 - e)} = ${f(e)}%।`,
            ],
            a: R(e, '', '%'),
            c: `Formula: ${a} + ${b} − (${a} × ${b})/100 = ${a + b} − ${f((a * b) / 100)} = ${f(e)}% ✓`,
            m: `${a} + ${b} = ${a + b}% বলা — ভুল, কারণ দ্বিতীয় ${b}% কাটা হয়েছে ${100 - a} থেকে, 100 থেকে নয়।`,
          }),
        });
      }
      if (t === 1) {
        const c = pick([5, 10, 20]);
        let M;
        do { M = ri(2, 100) * 100; } while ((M * (100 - a) * (100 - b) * (100 - c)) % 1e6);
        const S = (M * (100 - a) * (100 - b) * (100 - c)) / 1e6;
        return mk({
          en: `The marked price of an almirah is ₹${f(M)}. Three successive discounts of ${a}%, ${b}% and ${c}% are given. Find the selling price.`,
          bn: `একটি আলমারির ধার্যমূল্য ₹${f(M)}। পরপর ${a}%, ${b}% ও ${c}% ছাড় দেওয়া হলো। বিক্রয়মূল্য কত?`,
          ans: S, pre: '₹', wrong: [(M * (100 - a - b - c)) / 100, (M * (100 - a) * (100 - b)) / 1e4, S + (M * c) / 100],
          steps: [`SP = ${f(M)} × ${100 - a}/100 × ${100 - b}/100 × ${100 - c}/100`, `প্রথম ছাড়ের পর = ₹${f((M * (100 - a)) / 100)}`, `দ্বিতীয়র পর = ₹${f((M * (100 - a) * (100 - b)) / 1e4)}`, `তৃতীয়র পর = ₹${f(S)}`],
          trick: 'পরপর ছাড় = পরপর গুণক। শতাংশ যোগ করে একবারে বাদ দিলে ভুল।',
          explain: XP({
            g: `MP = ₹${f(M)}; পরপর তিনটে ছাড় ${a}%, ${b}%, ${c}%।`,
            t: 'শেষ SP।',
            r: `প্রতিটা ছাড় আগের ছাড়ের পরের দামের উপর হয়। d% ছাড় মানে দাম × (100 − d)/100। তাই তিনটে গুণক পরপর গুণ: SP = MP × (100 − a)/100 × (100 − b)/100 × (100 − c)/100।`,
            s: [
              `প্রথম ছাড়ের পর = ${f(M)} × ${100 - a}/100 = ₹${f((M * (100 - a)) / 100)}।`,
              `দ্বিতীয় ছাড়ের পর = ${f((M * (100 - a)) / 100)} × ${100 - b}/100 = ₹${f((M * (100 - a) * (100 - b)) / 1e4)}।`,
              `তৃতীয় ছাড়ের পর = ${f((M * (100 - a) * (100 - b)) / 1e4)} × ${100 - c}/100 = ₹${f(S)}।`,
            ],
            a: R(S, '₹'),
            c: `মোট ছাড় = ${f(M - S)}, যা MP-র ${f(((M - S) / M) * 100)}% — ${a + b + c}%-এর চেয়ে কম, কারণ পরের ছাড়গুলো ছোট দামের উপর ✓`,
            m: `${a} + ${b} + ${c} = ${a + b + c}% একবারে কাটা (₹${f((M * (100 - a - b - c)) / 100)}) — ভুল; বা শেষ ছাড়টা ভুলে যাওয়া।`,
          }),
        });
      }
      let x, y, z, e1, M;
      do {
        x = pick([20, 25, 30, 40, 50]); y = pick([10, 15, 20, 25]); z = pick([30, 35, 40, 45, 50]); e1 = x + y - (x * y) / 100; M = ri(2, 100) * 100;
      } while (e1 === z || (M * Math.abs(e1 - z) * 100) % 10000);
      const diff = (M * Math.abs(e1 - z)) / 100;
      return mk({
        en: `On an article marked ₹${f(M)}, what is the difference between a single discount of ${z}% and two successive discounts of ${x}% and ${y}%?`,
        bn: `₹${f(M)} ধার্যমূল্যের একটি জিনিসে একবারে ${z}% ছাড় এবং পরপর ${x}% ও ${y}% ছাড়ের মধ্যে পার্থক্য কত টাকা?`,
        ans: diff, pre: '₹', wrong: [(M * Math.abs(x + y - z)) / 100 || diff * 2, (M * z) / 100, (M * e1) / 100],
        steps: [`পরপর ${x}% ও ${y}% = ${x} + ${y} − ${f((x * y) / 100)} = ${f(e1)}%`, `পার্থক্য = |${z} − ${f(e1)}| = ${f(Math.abs(e1 - z))}% (MP-র)`, `= ${f(M)} × ${f(Math.abs(e1 - z))}/100 = ₹${f(diff)}`],
        trick: 'দুটো ছাড়-কাঠামোকে আগে একটা করে শতাংশে আনো, তারপর পার্থক্য × MP।',
        explain: XP({
          g: `MP = ₹${f(M)}; অফার ১: একবারে ${z}% ছাড়; অফার ২: পরপর ${x}% ও ${y}% ছাড়।`,
          t: 'দুই অফারে ছাড়ের টাকার পার্থক্য।',
          r: `দুটো অফারকে আগে একই ভাষায় (একটিমাত্র % ছাড়) আনতে হবে। পরপর ছাড়ের Formula: a + b − ab/100। তারপর দুই %-এর পার্থক্য MP-র উপর প্রয়োগ করলেই টাকার পার্থক্য।`,
          s: [
            `পরপর ${x}% ও ${y}% = ${x} + ${y} − (${x} × ${y})/100 = ${x + y} − ${f((x * y) / 100)} = ${f(e1)}%।`,
            `দুই অফারের % পার্থক্য = |${z} − ${f(e1)}| = ${f(Math.abs(e1 - z))}% (MP-র)।`,
            `টাকায় = ${f(M)} × ${f(Math.abs(e1 - z))}/100 = ₹${f(diff)}।`,
          ],
          a: R(diff, '₹'),
          c: `অফার ১-এ ছাড় ₹${f((M * z) / 100)}, অফার ২-এ ₹${f((M * e1) / 100)}; পার্থক্য ₹${f(diff)} ✓`,
          m: `পরপর ছাড়কে ${x} + ${y} = ${x + y}% ধরা — ভুল, দ্বিতীয় ছাড় কমে যাওয়া দামের উপর।`,
        }),
      });
    },
  },
  {
    id: 'xy', lvl: 2, bn: 'x-টির CP = y-টির SP (ও সম্পর্কিত)',
    gen() {
      const t = ri(0, 3);
      if (t === 0) {
        let x, y;
        do { x = ri(5, 30); y = ri(5, 30); } while (x === y);
        return mkS2({
          en: `The cost price of ${x} articles is equal to the selling price of ${y} articles. Find the gain or loss percent.`,
          bn: `${x}টি জিনিসের ক্রয়মূল্য ${y}টি জিনিসের বিক্রয়মূল্যের সমান। শতকরা লাভ বা ক্ষতি কত?`,
          ans: G(x - y, y), wrong: [G(x - y, x), G(y - x, y), G(y - x, x), G(x - y, x + y)],
          steps: [`ধরি প্রতিটির CP = ₹1, তাহলে ${x}টির CP = ₹${x}`, `প্রদত্ত: ${y}টির SP = ₹${x}`, `${y}টির CP = ₹${y}`, `${x > y ? 'লাভ' : 'ক্ষতি'} = ${Math.abs(x - y)} on ${y}`, `= ${Math.abs(x - y)}/${y} × 100 = ${G(x - y, y)}`],
          trick: `Formula: (x − y)/y × 100 — বিক্রির সংখ্যা (${y}) নিচে বসে।`,
          explain: XP({
            g: `${x}টি জিনিসের CP = ${y}টি জিনিসের SP।`,
            t: 'শতকরা লাভ বা ক্ষতি।',
            r: `দাম অজানা, তাই 1টির CP = ₹1 ধরে নিই (যেকোনো মান ধরলে % একই আসে)। তখন একই সংখ্যক জিনিসের (${y}টি) CP আর SP তুলনা করা যায়। ${PL} Formula: Gain% = (x − y)/y × 100।`,
            s: [
              `1টির CP = ₹1 → ${x}টির CP = ₹${x}।`,
              `প্রশ্ন অনুযায়ী ${y}টির SP = ₹${x}।`,
              `ওই ${y}টির CP = ₹${y}। তাই ${x > y ? 'লাভ' : 'ক্ষতি'} = ${Math.max(x, y)} − ${Math.min(x, y)} = ₹${Math.abs(x - y)}।`,
              `% = ${Math.abs(x - y)}/${y} × 100 = ${P(x - y, y)}।`,
            ],
            a: G(x - y, y),
            c: `${y}টির CP ₹${y}, SP ₹${x}; (${x} − ${y})/${y} × 100 = ${x > y ? '' : '−'}${P(x - y, y)} ✓`,
            m: `হরে ${x} বসিয়ে ${P(x - y, x)} বলা — ভুল; যে ${y}টি বিক্রি হয়েছে তাদের CP (${y}) দিয়েই ভাগ।`,
          }),
        });
      }
      let x, y;
      do { x = ri(6, 40); y = ri(2, 15); } while (y >= x);
      if (t === 1) return mkS2({
        en: `By selling ${x} articles, a shopkeeper gains the selling price of ${y} articles. Find his gain percent.`,
        bn: `${x}টি জিনিস বিক্রি করে এক দোকানদার ${y}টির বিক্রয়মূল্যের সমান লাভ করেন। শতকরা লাভ কত?`,
        ans: G(y, x - y), wrong: [G(y, x), G(y, x + y), G(x - y, y), G(-y, x - y), G(2 * y, x)],
        steps: [`SP(${x}) − CP(${x}) = SP(${y})`, `CP(${x}) = SP(${x - y})`, `অর্থাৎ ${x}টির CP = ${x - y}টির SP → লাভ = ${y}/${x - y} × 100`, `= ${G(y, x - y)}`],
        trick: 'SP-র সমান লাভ: Gain% = y/(x − y) × 100।',
        explain: XP({
          g: `${x}টি বেচে লাভ = ${y}টির SP।`,
          t: 'শতকরা লাভ।',
          r: `লাভ = SP − CP। এখানে লাভটা SP-র ভাষায় দেওয়া, তাই সব কিছু SP-তে লিখি: SP(${x}) − CP(${x}) = SP(${y}) → CP(${x}) = SP(${x}) − SP(${y}) = SP(${x - y})। এখন 1টির SP = ₹1 ধরলে সহজ। Formula: Gain% = y/(x − y) × 100।`,
          s: [
            `1টির SP = ₹1 ধরি। ${x}টির SP = ₹${x}, লাভ = ${y}টির SP = ₹${y}।`,
            `${x}টির CP = SP − লাভ = ${x} − ${y} = ₹${x - y}।`,
            `লাভ% = লাভ ÷ CP × 100 = ${y}/${x - y} × 100 = ${P(y, x - y)}।`,
          ],
          a: G(y, x - y),
          c: `CP ₹${x - y}, SP ₹${x}; (${x} − ${x - y})/${x - y} × 100 = ${P(y, x - y)} ✓`,
          m: `${y}/${x} × 100 = ${P(y, x)} বলা — ভুল, কারণ লাভ% CP-র উপর, আর CP হলো ${x - y}, ${x} নয়।`,
        }),
      });
      if (t === 2) return mkS2({
        en: `By selling ${x} articles, a man loses an amount equal to the selling price of ${y} articles. Find his loss percent.`,
        bn: `${x}টি জিনিস বিক্রি করে এক ব্যক্তির ${y}টির বিক্রয়মূল্যের সমান ক্ষতি হলো। শতকরা ক্ষতি কত?`,
        ans: G(-y, x + y), wrong: [G(-y, x), G(-y, x - y), G(y, x + y), G(-2 * y, x)],
        steps: [`CP(${x}) − SP(${x}) = SP(${y})`, `CP(${x}) = SP(${x + y})`, `ক্ষতি = ${y}/${x + y} × 100`, `= ${G(-y, x + y)}`],
        trick: 'SP-র সমান ক্ষতি: Loss% = y/(x + y) × 100।',
        explain: XP({
          g: `${x}টি বেচে ক্ষতি = ${y}টির SP।`,
          t: 'শতকরা ক্ষতি।',
          r: `ক্ষতি = CP − SP। ক্ষতিটা SP-র ভাষায় দেওয়া: CP(${x}) − SP(${x}) = SP(${y}) → CP(${x}) = SP(${x + y})। 1টির SP = ₹1 ধরলে সব সংখ্যা হয়ে যায়। Formula: Loss% = y/(x + y) × 100।`,
          s: [
            `1টির SP = ₹1 ধরি। ${x}টির SP = ₹${x}, ক্ষতি = ₹${y}।`,
            `${x}টির CP = SP + ক্ষতি = ${x} + ${y} = ₹${x + y}।`,
            `ক্ষতি% = ${y}/${x + y} × 100 = ${P(y, x + y)}।`,
          ],
          a: G(-y, x + y),
          c: `CP ₹${x + y} থেকে SP ₹${x}: ক্ষতি ₹${y} = ${P(y, x + y)} of CP ✓`,
          m: `${y}/${x} × 100 = ${P(y, x)} বলা — ভুল; ভিত্তি CP = ${x + y}।`,
        }),
      });
      return mkS2({
        en: `By selling ${x} articles, a trader gains the cost price of ${y} articles. Find his gain percent.`,
        bn: `${x}টি জিনিস বিক্রি করে এক ব্যবসায়ী ${y}টির ক্রয়মূল্যের সমান লাভ করেন। শতকরা লাভ কত?`,
        ans: G(y, x), wrong: [G(y, x - y), G(y, x + y), G(x - y, x), G(-y, x), G(y, 2 * x)],
        steps: [`লাভ = CP(${y}), মোট CP = CP(${x})`, `লাভ% = ${y}/${x} × 100`, `= ${G(y, x)}`],
        trick: 'CP-র সমান লাভ হলে সরাসরি y/x × 100 — এখানে বিয়োগ লাগে না।',
        explain: XP({
          g: `${x}টি বেচে লাভ = ${y}টির CP।`,
          t: 'শতকরা লাভ।',
          r: `লাভ% = লাভ ÷ CP × 100। এখানে লাভ আর CP দুটোই CP-র ভাষায়, তাই 1টির CP = ₹1 ধরলে সরাসরি পাওয়া যায়। Formula: Gain% = y/x × 100।`,
          s: [
            `1টির CP = ₹1 ধরি। মোট CP (${x}টি) = ₹${x}।`,
            `লাভ = ${y}টির CP = ₹${y}।`,
            `লাভ% = ${y}/${x} × 100 = ${P(y, x)}।`,
          ],
          a: G(y, x),
          c: `SP = ${x} + ${y} = ₹${x + y}; (${x + y} − ${x})/${x} × 100 = ${P(y, x)} ✓`,
          m: `"SP-র সমান লাভ"-এর formula y/(x − y) এখানে লাগানো (${P(y, x - y)}) — ভুল; লাভটা CP-র ভাষায়, তাই বিয়োগ লাগে না।`,
        }),
      });
    },
  },
  {
    id: 'lossgain', lvl: 2, bn: 'দাম বাড়ালে লাভ/ক্ষতি বদল',
    gen() {
      const cp = ri(2, 60) * 100, t = ri(0, 2);
      if (t === 0) {
        const l = pick([5, 10, 15, 20]), g = pick([5, 10, 15, 20, 25]), X = (cp * (l + g)) / 100;
        return mk({
          en: `A man sells an article at a loss of ${l}%. If he had sold it for ₹${f(X)} more, he would have gained ${g}%. Find the cost price.`,
          bn: `এক ব্যক্তি একটি জিনিস ${l}% ক্ষতিতে বিক্রি করলেন। আরও ₹${f(X)} বেশি দামে বিক্রি করলে ${g}% লাভ হতো। ক্রয়মূল্য কত?`,
          ans: cp, pre: '₹', wrong: [(X * 100) / g, (X * 100) / l, g !== l ? (X * 100) / Math.abs(g - l) : X * 10],
          steps: [`−${l}% থেকে +${g}% → মোট ফারাক = ${l} + ${g} = ${l + g}% (CP-র)`, `${l + g}% = ₹${f(X)}`, `CP = ${f(X)} × 100/${l + g} = ₹${f(cp)}`],
          trick: 'ক্ষতি থেকে লাভে গেলে শতাংশ দুটো যোগ হয়; লাভ থেকে আরও বেশি লাভে গেলে বিয়োগ।',
          explain: XP({
            g: `এখন ${l}% ক্ষতি; আরও ₹${f(X)} বেশিতে বেচলে ${g}% লাভ হতো।`,
            t: 'CP।',
            r: `দুটো SP-ই একই CP-র % হিসেবে লেখা যায়: এখনকার SP = CP-র ${100 - l}%, নতুন SP = CP-র ${100 + g}%। দুই SP-র পার্থক্য = ₹${f(X)}, আর % হিসেবে সেই পার্থক্য = ${100 + g} − ${100 - l} = ${l + g}% of CP। ক্ষতি থেকে লাভে যেতে প্রথমে ক্ষতি পূরণ (${l}%), তারপর লাভ (${g}%) — তাই যোগ।`,
            s: [
              `% পার্থক্য = ${l} + ${g} = ${l + g}% of CP।`,
              `${l + g}% of CP = ₹${f(X)} → 1% = ${f(X)} ÷ ${l + g} = ${f(X / (l + g))}।`,
              `CP = ${f(X / (l + g))} × 100 = ₹${f(cp)}।`,
            ],
            a: R(cp, '₹'),
            c: `এখনকার SP = ${f(cp)} × ${100 - l}/100 = ₹${f((cp * (100 - l)) / 100)}, নতুন = ₹${f((cp * (100 + g)) / 100)}; পার্থক্য ₹${f(X)} ✓`,
            m: `শুধু ${g}% = ₹${f(X)} ধরা (CP = ₹${f((X * 100) / g)}) — ভুল; ক্ষতির ${l}% পূরণও ওই টাকার মধ্যে আছে।`,
          }),
        });
      }
      let g1, g2;
      do { g1 = pick([5, 8, 10, 12, 15, 20]); g2 = pick([10, 12, 15, 18, 20, 25, 30]); } while (g2 <= g1);
      const X = (cp * (g2 - g1)) / 100;
      if (t === 1) return mk({
        en: `An article is sold at a profit of ${g1}%. If it had been sold for ₹${f(X)} more, the profit would have been ${g2}%. Find the cost price.`,
        bn: `একটি জিনিস ${g1}% লাভে বিক্রি হলো। আরও ₹${f(X)} বেশিতে বিক্রি করলে লাভ হতো ${g2}%। ক্রয়মূল্য কত?`,
        ans: cp, pre: '₹', wrong: [(X * 100) / (g1 + g2), (X * 100) / g2, (X * 100) / g1],
        steps: [`লাভ ${g1}% → ${g2}%: ফারাক = ${g2 - g1}% (CP-র)`, `${g2 - g1}% = ₹${f(X)}`, `CP = ${f(X)} × 100/${g2 - g1} = ₹${f(cp)}`],
        trick: 'দুটোই লাভ (একই দিকে) → শতাংশ বিয়োগ করো।',
        explain: XP({
          g: `এখন ${g1}% লাভ; আরও ₹${f(X)} বেশিতে বেচলে লাভ হতো ${g2}%।`,
          t: 'CP।',
          r: `এখনকার SP = CP-র ${100 + g1}%, নতুন SP = CP-র ${100 + g2}%। দুটোই লাভ (একই দিকে), তাই % পার্থক্য = ${g2} − ${g1} = ${g2 - g1}% of CP, আর সেটাই ₹${f(X)}।`,
          s: [
            `% পার্থক্য = ${g2} − ${g1} = ${g2 - g1}% of CP।`,
            `${g2 - g1}% = ₹${f(X)} → 1% = ${f(X / (g2 - g1))}।`,
            `CP = ${f(X / (g2 - g1))} × 100 = ₹${f(cp)}।`,
          ],
          a: R(cp, '₹'),
          c: `SP₁ = ₹${f((cp * (100 + g1)) / 100)}, SP₂ = ₹${f((cp * (100 + g2)) / 100)}; পার্থক্য ₹${f(X)} ✓`,
          m: `${g1} + ${g2} = ${g1 + g2}% দিয়ে ভাগ করা — ভুল; দুটোই লাভ হলে পার্থক্য বিয়োগে আসে।`,
        }),
      });
      return mk({
        en: `A trader sells a radio at a loss of ${g2}%. Had he sold it for ₹${f(X)} more, his loss would have been only ${g1}%. Find the cost price.`,
        bn: `এক ব্যবসায়ী একটি রেডিও ${g2}% ক্ষতিতে বিক্রি করলেন। আরও ₹${f(X)} বেশিতে বেচলে ক্ষতি হতো মাত্র ${g1}%। ক্রয়মূল্য কত?`,
        ans: cp, pre: '₹', wrong: [(X * 100) / (g1 + g2), (X * 100) / g2, (X * 100) / g1],
        steps: [`ক্ষতি ${g2}% → ${g1}%: ফারাক = ${g2 - g1}%`, `${g2 - g1}% = ₹${f(X)}`, `CP = ₹${f(cp)}`],
        trick: 'দুটোই ক্ষতি → বিয়োগ; একটা লাভ একটা ক্ষতি → যোগ।',
        explain: XP({
          g: `এখন ${g2}% ক্ষতি; আরও ₹${f(X)} বেশিতে বেচলে ক্ষতি হতো ${g1}%।`,
          t: 'CP।',
          r: `এখনকার SP = CP-র ${100 - g2}%, নতুন SP = CP-র ${100 - g1}%। দুটোই ক্ষতি (একই দিকে), তাই % পার্থক্য = ${g2} − ${g1} = ${g2 - g1}% of CP = ₹${f(X)}।`,
          s: [
            `% পার্থক্য = ${100 - g1} − ${100 - g2} = ${g2 - g1}% of CP।`,
            `${g2 - g1}% = ₹${f(X)} → 1% = ${f(X / (g2 - g1))}।`,
            `CP = ${f(X / (g2 - g1))} × 100 = ₹${f(cp)}।`,
          ],
          a: R(cp, '₹'),
          c: `SP₁ = ₹${f((cp * (100 - g2)) / 100)}, SP₂ = ₹${f((cp * (100 - g1)) / 100)}; পার্থক্য ₹${f(X)} ✓`,
          m: `${g1} + ${g2} = ${g1 + g2}% দিয়ে ভাগ করা — ভুল; দুটোই ক্ষতি, তাই বিয়োগ।`,
        }),
      });
    },
  },
  {
    id: 'xfory', lvl: 2, bn: 'x-টি ₹a-তে কিনে y-টি ₹b-তে বিক্রি',
    gen() {
      const fr = pick([['oranges', 'কমলালেবু'], ['bananas', 'কলা'], ['pencils', 'পেন্সিল'], ['eggs', 'ডিম'], ['toffees', 'লজেন্স']]);
      if (Math.random() < 0.6) {
        let a, b, c, d;
        do { a = ri(2, 15); b = ri(2, 15); c = ri(2, 15); d = ri(2, 15); } while (a * d === b * c || gcd(a, b) > 1 || gcd(c, d) > 1);
        const n = a * d - b * c;
        return mkS2({
          en: `A vendor buys ${fr[0]} at ${a} for ₹${b} and sells them at ${c} for ₹${d}. Find his gain or loss percent.`,
          bn: `এক বিক্রেতা ₹${b}-তে ${a}টি ${fr[1]} কিনে ₹${d}-তে ${c}টি বিক্রি করেন। শতকরা লাভ বা ক্ষতি কত?`,
          ans: G(n, b * c), wrong: [G(d - b, b), G(n, a * d), G(-n, b * c), G(c - a, a)],
          steps: [`LCM method: ধরি ${a * c}টি কেনা-বেচা হলো`, `CP = ${a * c}/${a} × ${b} = ₹${b * c}`, `SP = ${a * c}/${c} × ${d} = ₹${a * d}`, `${n > 0 ? 'লাভ' : 'ক্ষতি'} = ${Math.abs(n)} on ${b * c}`, `= ${Math.abs(n)}/${b * c} × 100 = ${G(n, b * c)}`],
          trick: `সংখ্যা ×-এ গুণ: (${a} × ${d} − ${b} × ${c})/(${b} × ${c}) × 100।`,
          explain: XP({
            g: `কেনা: ${a}টি ₹${b}-তে; বেচা: ${c}টি ₹${d}-তে।`,
            t: 'শতকরা লাভ বা ক্ষতি।',
            r: `কেনা আর বেচার "দল" আলাদা আকারের (${a}টি আর ${c}টি), তাই সরাসরি দাম তুলনা করা যায় না। LCM method: এমন একটা সংখ্যা ধরি যেটা ${a} আর ${c} দুটো দিয়েই ভাগ যায় — ${a} × ${c} = ${a * c}টি। তখন একই সংখ্যক জিনিসের CP আর SP পাওয়া যায়। ${PL}`,
            s: [
              `${a * c}টির CP = (${a * c} ÷ ${a}) × ${b} = ${c} × ${b} = ₹${b * c}।`,
              `${a * c}টির SP = (${a * c} ÷ ${c}) × ${d} = ${a} × ${d} = ₹${a * d}।`,
              `${n > 0 ? 'লাভ' : 'ক্ষতি'} = |${a * d} − ${b * c}| = ₹${Math.abs(n)}।`,
              `% = ${Math.abs(n)}/${b * c} × 100 = ${P(n, b * c)}।`,
            ],
            a: G(n, b * c),
            c: `1টির CP = ${b}/${a} = ₹${f(b / a)}, 1টির SP = ${d}/${c} = ₹${f(d / c)}; (${f(d / c)} − ${f(b / a)})/${f(b / a)} × 100 ≈ ${f(((d / c - b / a) / (b / a)) * 100)}% ✓`,
            m: `শুধু টাকা তুলনা করে (${d} − ${b})/${b} × 100 বলা — ভুল, কারণ কেনা আর বেচার জিনিসের সংখ্যা আলাদা।`,
          }),
        });
      }
      let a, b, g, d, n;
      do { a = ri(4, 30); b = ri(1, 10); g = pick([10, 20, 25, 50, 60, 80, 100, 30, 40]); d = pick([b, ri(1, 10)]); n = (100 * a * d) / (b * (100 + g)); } while (!Number.isInteger(n) || n < 1 || gcd(a, b) > 1);
      return mk({
        en: `A man bought ${fr[0]} at ${a} for ₹${b}. How many ${fr[0]} must he sell for ₹${d} to gain ${g}%?`,
        bn: `এক ব্যক্তি ₹${b}-তে ${a}টি হিসাবে ${fr[1]} কিনলেন। ${g}% লাভ করতে ₹${d}-তে কয়টি বিক্রি করতে হবে?`,
        ans: n, wrong: [(a * d) / b, n + 1, Math.round((a * d * (100 - g)) / (100 * b)) || n + 2],
        steps: [`1টির CP = ₹${b}/${a}`, `1টির SP = ${b}/${a} × ${100 + g}/100 = ₹${f((b * (100 + g)) / (100 * a))}`, `₹${d}-তে সংখ্যা = ${d} ÷ ${f((b * (100 + g)) / (100 * a))}`, `= ${n}টি`],
        trick: `সংখ্যা = (${a} × ${d}/${b}) × 100/${100 + g}। বেশি লাভ চাইলে প্রতি টাকায় কম জিনিস দিতে হয়।`,
        explain: XP({
          g: `কেনা: ${a}টি ₹${b}-তে; লক্ষ্য ${g}% লাভ; বেচবে ₹${d}-তে কয়েকটা করে।`,
          t: `₹${d}-তে কয়টি দিতে হবে।`,
          r: `আগে 1টির CP বের করি, তারপর ${g}% লাভে 1টির SP = CP × (100 + ${g})/100। ₹${d}-তে যতগুলো দিলে প্রতিটার দাম ওই SP হয়, সেটাই উত্তর: সংখ্যা = ${d} ÷ (1টির SP)।`,
          s: [
            `1টির CP = ₹${b}/${a}।`,
            `1টির SP = ${b}/${a} × ${100 + g}/100 = ${b * (100 + g)}/${100 * a} = ₹${f((b * (100 + g)) / (100 * a))}।`,
            `সংখ্যা = ${d} ÷ ${b * (100 + g)}/${100 * a} = ${d} × ${100 * a}/${b * (100 + g)} = ${f(100 * a * d)}/${f(b * (100 + g))} = ${n}।`,
          ],
          a: R(n),
          c: `${n}টির CP = ${n} × ${b}/${a} = ₹${f((n * b) / a)}, SP = ₹${d}; লাভ% = (${d} − ${f((n * b) / a)})/${f((n * b) / a)} × 100 = ${g}% ✓`,
          m: `লাভ না ধরে শুধু ${a} × ${d}/${b} = ${f((a * d) / b)}টি বলা — ভুল; ওটা CP-তে বেচার সংখ্যা। লাভ চাইলে প্রতি টাকায় কম জিনিস দিতে হয়।`,
        }),
      });
    },
  },
  {
    id: 'freebuy', lvl: 2, bn: 'Buy n get m free',
    gen() {
      const [n, m] = pick([[1, 1], [2, 1], [3, 1], [4, 1], [3, 2], [5, 1], [4, 2], [5, 2], [6, 2], [7, 3], [9, 1], [8, 2], [6, 1], [7, 1], [10, 2], [5, 3], [8, 4], [12, 3]]);
      const it = pick([['shirts', 'শার্টে'], ['soaps', 'সাবানে'], ['notebooks', 'খাতায়'], ['pens', 'পেনে'], ['T-shirts', 'টি-শার্টে'], ['juice bottles', 'জুসের বোতলে'], ['biscuit packets', 'বিস্কুটের প্যাকেটে']]);
      if (Math.random() < 0.45) return mkS2({
        en: `A shop offers "Buy ${n} get ${m} free" on ${it[0]}. What is the effective percentage discount?`,
        bn: `একটি দোকান ${it[1]} "${n}টি কিনলে ${m}টি ফ্রি" অফার দেয়। কার্যকর শতকরা ছাড় কত?`,
        ans: P(m, n + m), wrong: [P(m, n), P(n, n + m), P(m, n + 2 * m)],
        steps: [`ক্রেতা ${n + m}টি পান, দাম দেন ${n}টির`, `ছাড় = ${m}টির দাম, ${n + m}টির উপর`, `Discount% = ${m}/${n + m} × 100 = ${P(m, n + m)}`],
        trick: 'ফ্রি পাওয়া সংখ্যা ÷ মোট পাওয়া সংখ্যা × 100 — কেনা সংখ্যা দিয়ে ভাগ কোরো না।',
        explain: XP({
          g: `অফার: ${n}টি কিনলে ${m}টি ফ্রি।`,
          t: 'কার্যকর (effective) ছাড় %।',
          r: `ক্রেতা হাতে পান ${n + m}টি, কিন্তু দাম দেন ${n}টির। মানে ${n + m}টির MP থেকে ${m}টির দাম ছাড়। ছাড়% মাপা হয় পুরো MP-র (যা ক্রেতা পেলেন, ${n + m}টি) সাপেক্ষে। Formula: Discount% = m/(n + m) × 100।`,
          s: [
            `1টির MP = ₹1 ধরি। ${n + m}টির MP = ₹${n + m}।`,
            `ক্রেতা দেন ${n}টির দাম = ₹${n}। ছাড় = ${n + m} − ${n} = ₹${m}।`,
            `ছাড়% = ${m}/${n + m} × 100 = ${P(m, n + m)}।`,
          ],
          a: P(m, n + m),
          c: `${n + m}টির MP ₹${n + m}-এর ${P(m, n + m)} = ₹${m} ✓`,
          m: `কেনা সংখ্যা দিয়ে ভাগ করে ${m}/${n} × 100 = ${P(m, n)} বলা — ভুল; ক্রেতা মোট ${n + m}টির দাম থেকে ছাড় পেলেন।`,
        }),
      });
      let p;
      do { p = pick([0, 5, 10, 12.5, 20, 25, 40, 50]); } while (((n + m) * (100 + p)) <= 100 * n);
      const num = (n + m) * (100 + p) * 2 - 200 * n, den = 200 * n;
      return mkS2({
        en: `A shopkeeper offers "buy ${n} get ${m} free" and still makes a profit of ${p}%. By what percent above the cost price did he mark the goods?`,
        bn: `এক দোকানদার "${n}টি কিনলে ${m}টি ফ্রি" দিয়েও ${p}% লাভ করেন। তিনি ক্রয়মূল্যের কত শতাংশ বেশি দাম লিখেছিলেন?`,
        ans: P(num, den), wrong: [P(2 * (m * 100 + n * p), 200 * n), P((n + m) * (100 + p) * 2 - 200 * (n + m) + 200 * m, 200 * (n + m)), P(num, den * 2), f(p + (100 * m) / (n + m)) + '%'],
        steps: [`ধরি 1টির CP = ₹1; ${n + m}টি দেন → CP = ₹${n + m}`, `চাই SP = ${n + m} × ${100 + p}/100 = ₹${f(((n + m) * (100 + p)) / 100)}`, `এই টাকা আসে ${n}টির MP থেকে → 1টির MP = ₹${f(((n + m) * (100 + p)) / (100 * n))}`, `Mark-up = ${P(num, den)}`],
        trick: 'MP × কেনা সংখ্যা = CP × মোট দেওয়া সংখ্যা × (1 + p/100)।',
        explain: XP({
          g: `অফার "${n}টি কিনলে ${m}টি ফ্রি", তবুও ${p}% লাভ।`,
          t: 'MP, CP-র কত % বেশি (mark-up %)।',
          r: `দোকানদার ${n + m}টি জিনিস দেন (খরচ ${n + m}টির CP), কিন্তু টাকা পান ${n}টির MP। তাঁর লাভ ${p}% হলে: ${n}টির MP = ${n + m}টির CP × (100 + ${p})/100। 1টির CP = ₹1 ধরলে 1টির MP বের হবে, আর MP − 1 = mark-up।`,
          s: [
            `1টির CP = ₹1 → দেওয়া ${n + m}টির CP = ₹${n + m}।`,
            `দরকারি SP = ${n + m} × ${f(100 + p)}/100 = ₹${f(((n + m) * (100 + p)) / 100)}।`,
            `এই টাকা আসে ${n}টির MP থেকে → 1টির MP = ${f(((n + m) * (100 + p)) / 100)} ÷ ${n} = ₹${f(((n + m) * (100 + p)) / (100 * n))}।`,
            `Mark-up = (MP − CP)/CP × 100 = ${P(num, den)}।`,
          ],
          a: P(num, den),
          c: `MP = CP × (1 + ${P(num, den)}); ${n}টির MP থেকে পাওয়া টাকা ÷ ${n + m}টির CP = ${f(((n + m) * (100 + p)) / 100)}/${n + m} → ${p}% লাভ ✓`,
          m: `ফ্রি-র ছাড় % আর লাভ % যোগ করে ${f(p + (100 * m) / (n + m))}% বলা — ভুল; গুণক দিয়ে হিসাব করতে হয়।`,
        }),
      });
    },
  },
  {
    id: 'spprofit', lvl: 2, bn: 'SP-র উপর লাভ/ক্ষতি',
    gen() {
      const t = ri(0, 2), p = pick([5, 10, 12.5, 15, 20, 25, 30, 40, 50]);
      if (t === 0) return mkS2({
        en: `A trader calculates his profit as ${p}% of the selling price. What is his actual profit percent on the cost price?`,
        bn: `এক ব্যবসায়ী বিক্রয়মূল্যের ${p}% লাভ ধরেন। ক্রয়মূল্যের উপর তাঁর আসল লাভ শতকরা কত?`,
        ans: P(p * 2, 200 - 2 * p), wrong: [f(p) + '%', P(p * 2, 200 + 2 * p), P(p * 2, 100)],
        steps: ['ধরি SP = 100', `লাভ = ${f(p)} → CP = ${f(100 - p)}`, `লাভ% (CP-র উপর) = ${f(p)}/${f(100 - p)} × 100`, `= ${P(p * 2, 200 - 2 * p)}`],
        trick: 'SP-র উপর p% লাভ = CP-র উপর p/(100 − p) × 100 % — সবসময় বেশি।',
        explain: XP({
          g: `ব্যবসায়ী লাভ ধরেন SP-র ${f(p)}%।`,
          t: 'CP-র উপর আসল লাভ %।',
          r: `লাভ সাধারণত CP-র উপর মাপা হয়, কিন্তু এখানে ভিত্তি SP। তাই SP = 100 ধরে লাভ, CP বের করে আবার CP-র উপর % করি। Formula: Profit% on CP = p/(100 − p) × 100।`,
          s: [
            `SP = 100 ধরি। লাভ = SP-র ${f(p)}% = ${f(p)}।`,
            `CP = SP − লাভ = 100 − ${f(p)} = ${f(100 - p)}।`,
            `CP-র উপর লাভ% = ${f(p)}/${f(100 - p)} × 100 = ${P(p * 2, 200 - 2 * p)}।`,
          ],
          a: P(p * 2, 200 - 2 * p),
          c: `CP ${f(100 - p)}-এর ${P(p * 2, 200 - 2 * p)} = ${f(p)}; ${f(100 - p)} + ${f(p)} = 100 = SP ✓`,
          m: `উত্তর ${f(p)}% বলা — ভুল, কারণ ${f(p)}% SP-র উপর; CP ছোট বলে CP-র উপর % বেশি হয়।`,
        }),
      });
      if (t === 1) return mkS2({
        en: `A man sells an article and his loss is ${p}% of the selling price. Find his loss percent (on cost price).`,
        bn: `এক ব্যক্তি একটি জিনিস বিক্রি করলেন; তাঁর ক্ষতি বিক্রয়মূল্যের ${p}%। ক্রয়মূল্যের উপর শতকরা ক্ষতি কত?`,
        ans: P(p * 2, 200 + 2 * p), wrong: [f(p) + '%', p < 100 ? P(p * 2, 200 - 2 * p) : '50%', P(p * 2, 100)],
        steps: ['ধরি SP = 100', `ক্ষতি = ${f(p)} → CP = ${f(100 + p)}`, `ক্ষতি% = ${f(p)}/${f(100 + p)} × 100`, `= ${P(p * 2, 200 + 2 * p)}`],
        trick: 'SP-র উপর ক্ষতি → CP = SP + ক্ষতি; তারপর CP দিয়ে ভাগ।',
        explain: XP({
          g: `ক্ষতি = SP-র ${f(p)}%।`,
          t: 'CP-র উপর শতকরা ক্ষতি।',
          r: `ক্ষতির ভিত্তি এখানে SP, কিন্তু প্রশ্ন চায় CP-র উপর %। SP = 100 ধরলে ক্ষতি ${f(p)}, আর CP = SP + ক্ষতি। Formula: Loss% on CP = l/(100 + l) × 100।`,
          s: [
            `SP = 100 ধরি। ক্ষতি = ${f(p)}।`,
            `CP = 100 + ${f(p)} = ${f(100 + p)}।`,
            `ক্ষতি% = ${f(p)}/${f(100 + p)} × 100 = ${P(p * 2, 200 + 2 * p)}।`,
          ],
          a: P(p * 2, 200 + 2 * p),
          c: `CP ${f(100 + p)} থেকে ${P(p * 2, 200 + 2 * p)} কমলে ${f(100 + p)} − ${f(p)} = 100 = SP ✓`,
          m: `${f(p)}% বলা, বা p/(100 − p) formula লাগানো — ভুল; ক্ষতির ক্ষেত্রে CP = SP + ক্ষতি, তাই হর 100 + p।`,
        }),
      });
      let S;
      do { S = ri(2, 100) * 50; } while (!Number.isInteger((S * (100 - p)) / 100));
      return mk({
        en: `An article is sold for ₹${f(S)} and the profit is ${p}% of the selling price. Find the cost price.`,
        bn: `একটি জিনিস ₹${f(S)}-তে বিক্রি হলো এবং লাভ বিক্রয়মূল্যের ${p}%। ক্রয়মূল্য কত?`,
        ans: (S * (100 - p)) / 100, pre: '₹', wrong: [(S * 100) / (100 + p), (S * p) / 100, S - p],
        steps: [`লাভ = ${f(S)}-এর ${p}% = ₹${f((S * p) / 100)}`, `CP = SP − লাভ = ${f(S)} − ${f((S * p) / 100)}`, `= ₹${f((S * (100 - p)) / 100)}`],
        trick: `এখানে লাভ SP-র উপর, তাই S × 100/(100 + p) করলে (₹${f((S * 100) / (100 + p))}) ভুল।`,
        explain: XP({
          g: `SP = ₹${f(S)}, লাভ = SP-র ${f(p)}%।`,
          t: 'CP।',
          r: `লাভের ভিত্তি এখানে SP (জানা), তাই সরাসরি লাভ বের করা যায়: লাভ = SP × p/100। তারপর CP = SP − লাভ।`,
          s: [
            `লাভ = ${f(S)} × ${f(p)}/100 = ₹${f((S * p) / 100)}।`,
            `CP = ${f(S)} − ${f((S * p) / 100)} = ₹${f((S * (100 - p)) / 100)}।`,
          ],
          a: R((S * (100 - p)) / 100, '₹'),
          c: `লাভ ${f((S * p) / 100)} ÷ SP ${f(S)} × 100 = ${f(p)}% ✓`,
          m: `লাভকে CP-র উপর ধরে ${f(S)} × 100/${f(100 + p)} = ₹${f((S * 100) / (100 + p))} বলা — ভুল; এখানে ভিত্তি SP।`,
        }),
      });
    },
  },
  {
    id: 'mpneeded', lvl: 2, bn: 'ছাড় দিয়েও লাভ: কত দাম লিখবে',
    gen() {
      let C, d, g, M;
      do { C = ri(2, 80) * 50; d = pick([5, 10, 12, 15, 20, 25, 30, 40]); g = pick([5, 8, 10, 12, 15, 20, 25, 35, 50]); M = (C * (100 + g)) / (100 - d); } while (!Number.isInteger(M));
      if (Math.random() < 0.5) return mk({
        en: `An article costs ₹${f(C)}. At what price should it be marked so that after allowing a discount of ${d}%, a profit of ${g}% is made?`,
        bn: `একটি জিনিসের ক্রয়মূল্য ₹${f(C)}। ${d}% ছাড় দিয়েও ${g}% লাভ করতে হলে ধার্যমূল্য কত লিখতে হবে?`,
        ans: M, pre: '₹', wrong: [(C * (100 + g + d)) / 100, (C * (100 + g) * (100 + d)) / 10000, (C * (100 + g)) / 100],
        steps: [`দরকারি SP = ${f(C)} × ${100 + g}/100 = ₹${f((C * (100 + g)) / 100)}`, `SP = MP × ${100 - d}/100`, `MP = ${f((C * (100 + g)) / 100)} × 100/${100 - d} = ₹${f(M)}`],
        trick: 'MP = CP × (100 + g)/(100 − d)। SP-র উপর d% যোগ করলে ভুল।',
        explain: XP({
          g: `CP = ₹${f(C)}; ${d}% ছাড় দিয়েও ${g}% লাভ চাই।`,
          t: 'MP (কত দাম লিখতে হবে)।',
          r: `পেছন থেকে ভাবো: লাভ ঠিক করে SP — SP = CP × (100 + ${g})/100। আবার SP = MP-র (100 − ${d})%, কারণ ছাড় MP-র উপর। তাই MP = SP × 100/(100 − ${d})। Formula: MP = CP × (100 + g)/(100 − d)।`,
          s: [
            `দরকারি SP = ${f(C)} × ${100 + g}/100 = ₹${f((C * (100 + g)) / 100)}।`,
            `SP = MP × ${100 - d}/100 → MP = ${f((C * (100 + g)) / 100)} × 100/${100 - d}।`,
            `MP = ${f(C * (100 + g))}/${100 - d} = ₹${f(M)}।`,
          ],
          a: R(M, '₹'),
          c: `₹${f(M)} থেকে ${d}% ছাড় → ₹${f((M * (100 - d)) / 100)}; CP ${f(C)}-এর উপর লাভ ${f((((M * (100 - d)) / 100 - C) / C) * 100)}% ✓`,
          m: `SP-র উপর ${d}% যোগ করে, বা ${g} + ${d} = ${g + d}% বাড়িয়ে ₹${f((C * (100 + g + d)) / 100)} বলা — ভুল; ছাড় MP-র উপর, তাই ভাগ করতে হয়।`,
        }),
      });
      return mkS2({
        en: `A shopkeeper wants to earn a profit of ${g}% even after giving a discount of ${d}%. By what percent above the cost price should he mark his goods?`,
        bn: `এক দোকানদার ${d}% ছাড় দিয়েও ${g}% লাভ করতে চান। ক্রয়মূল্যের কত শতাংশ বেশি দাম লিখতে হবে?`,
        ans: P(g + d, 100 - d), wrong: [f(g + d) + '%', P(g + d, 100 + d), P(g + d + (g * d) / 100, 100)],
        steps: ['ধরি CP = 100', `SP = ${100 + g}`, `MP = ${100 + g} × 100/${100 - d} = ${mixed(100 * (100 + g), 100 - d)}`, `Mark-up = (${g} + ${d})/(100 − ${d}) × 100 = ${P(g + d, 100 - d)}`],
        trick: 'Mark-up% = (g + d)/(100 − d) × 100।',
        explain: XP({
          g: `${d}% ছাড় দিয়েও ${g}% লাভ চাই।`,
          t: 'MP, CP-র কত % বেশি।',
          r: `CP = 100 ধরি। ${g}% লাভে SP = ${100 + g}। ছাড় MP-র উপর বলে SP = MP-র ${100 - d}%, তাই MP = SP × 100/(100 − ${d})। Mark-up = MP − 100। Formula: Mark-up% = (g + d)/(100 − d) × 100।`,
          s: [
            `CP = 100 → SP = 100 + ${g} = ${100 + g}।`,
            `MP = ${100 + g} × 100/${100 - d} = ${mixed(100 * (100 + g), 100 - d)}।`,
            `Mark-up = ${mixed(100 * (100 + g), 100 - d)} − 100 = ${mixed(100 * (g + d), 100 - d)} → ${P(g + d, 100 - d)}।`,
          ],
          a: P(g + d, 100 - d),
          c: `Formula: (${g} + ${d})/(100 − ${d}) × 100 = ${g + d}/${100 - d} × 100 = ${P(g + d, 100 - d)} ✓`,
          m: `${g} + ${d} = ${g + d}% বলা — ভুল; ছাড় বড় দাম (MP) থেকে কাটা হয়, তাই mark-up আরও বেশি লাগে।`,
        }),
      });
    },
  },
  {
    id: 'weight', lvl: 3, bn: 'অসাধু দোকানদার (ভুল ওজন)',
    gen() {
      const t = ri(0, 3), w = pick([700, 750, 780, 800, 820, 840, 850, 875, 880, 900, 920, 925, 940, 950, 960, 975, 980]);
      if (t === 0) return mkS2({
        en: `A dishonest dealer professes to sell his goods at cost price, but uses a weight of ${w} g instead of 1 kg. Find his gain percent.`,
        bn: `এক অসাধু দোকানদার ক্রয়মূল্যেই বিক্রির দাবি করেন, কিন্তু 1 কেজির বদলে ${w} গ্রাম ওজন দেন। তাঁর শতকরা লাভ কত?`,
        ans: G(1000 - w, w), wrong: [G(1000 - w, 1000), G(1000 - w, 1000 + w), G(w - 1000, 1000)],
        steps: [`তিনি 1000 g-র দাম নেন, দেন ${w} g`, `লাভ = ${1000 - w} g-র দাম`, `খরচ ${w} g-র → লাভ% = ${1000 - w}/${w} × 100`, `= ${G(1000 - w, w)}`],
        trick: 'Gain% = Error/(True − Error) × 100 = ত্রুটি ÷ আসল দেওয়া ওজন × 100।',
      });
      if (t === 1) {
        const p = pick([5, 10, 15, 20, 25]);
        return mkS2({
          en: `A shopkeeper sells his goods at ${p}% profit, and also uses a weight of ${w} g in place of 1 kg. Find his total gain percent.`,
          bn: `এক দোকানদার ${p}% লাভে জিনিস বিক্রি করেন এবং 1 কেজির বদলে ${w} গ্রাম ওজন দেন। মোট শতকরা লাভ কত?`,
          ans: G(1000 * (100 + p) - 100 * w, 100 * w), wrong: [G(10 * p + 1000 - w, 1000), G(1000 - w, w), G(p * 10 + 1000 - w, w)],
          steps: [`ধরি 1 g-র CP = ₹1 → ${w} g-র CP = ₹${w}`, `তিনি 1000 g-র দাম নেন ${p}% লাভে = ${1000} × ${100 + p}/100 = ₹${f(10 * (100 + p))}`, `লাভ = ${f(10 * (100 + p))} − ${w} = ${f(10 * (100 + p) - w)}`, `লাভ% = ${f(10 * (100 + p) - w)}/${w} × 100 = ${G(1000 * (100 + p) - 100 * w, 100 * w)}`],
          trick: `Formula: (100 + p) × 1000/${w} − 100। শুধু ${p}% + ত্রুটি% যোগ করলে ভুল।`,
        });
      }
      if (t === 2) {
        const a = pick([5, 10, 15, 20, 25]), b = pick([5, 10, 15, 20, 25]);
        return mkS2({
          en: `A dishonest shopkeeper takes ${a}% more than the indicated weight while buying, and gives ${b}% less than the indicated weight while selling. If he claims to sell at cost price, find his gain percent.`,
          bn: `এক অসাধু দোকানদার কেনার সময় ${a}% বেশি ওজন নেন এবং বিক্রির সময় ${b}% কম ওজন দেন। তিনি ক্রয়মূল্যেই বিক্রির দাবি করলে তাঁর শতকরা লাভ কত?`,
          ans: G(a + b, 100 - b), wrong: [G(a + b, 100), G(a + b + (a * b) / 100, 100), G(a + b, 100 + a)],
          steps: [`₹100 দিয়ে তিনি পান ${100 + a} g (ধরি 100 g-র দাম ₹100)`, `বিক্রিতে ${100 - b} g দিয়ে ₹100 নেন`, `${100 + a} g বেচে পাবেন = ${100 + a} × 100/${100 - b} = ₹${mixed(100 * (100 + a), 100 - b)}`, `লাভ% = (${100 + a} − ${100 - b})/${100 - b} × 100 = ${G(a + b, 100 - b)}`],
          trick: 'Gain% = (100 + a)/(100 − b) × 100 − 100। দুটো % যোগ করলে ভুল।',
        });
      }
      const l = pick([4, 5, 8, 10, 12, 15]);
      return mkS2({
        en: `A shopkeeper sells rice at ${l}% loss on cost price but uses a weight of ${w} g instead of 1 kg. Find his gain or loss percent.`,
        bn: `এক দোকানদার ক্রয়মূল্যের ${l}% ক্ষতিতে চাল বিক্রি করেন, কিন্তু 1 কেজির বদলে ${w} গ্রাম দেন। তাঁর শতকরা লাভ বা ক্ষতি কত?`,
        ans: G((100 - l) * 1000 - 100 * w, 100 * w), wrong: [G(1000 - w - 10 * l, 1000), G(1000 - w, w), G(-((100 - l) * 1000 - 100 * w) || -1, 100 * w)],
        steps: [`ধরি 1 g-র CP = ₹1 → ${w} g-র CP = ₹${w}`, `1000 g-র দাম নেন ${l}% কমে = ₹${f(10 * (100 - l))}`, `পার্থক্য = ${f(10 * (100 - l))} − ${w} = ${f(10 * (100 - l) - w)}`, `= ${G((100 - l) * 1000 - 100 * w, 100 * w)}`],
        trick: 'SP/CP = (100 − l)/100 × 1000/w। 1-এর বেশি হলে লাভ, কম হলে ক্ষতি।',
      });
    },
  },
  {
    id: 'same', lvl: 3, bn: 'একই দামে দুটি বিক্রি',
    gen() {
      if (Math.random() < 0.5) {
        const x = pick([5, 10, 15, 20, 25, 30, 40, 50]), l = (x * x) / 100, it = pick([['cows', 'গরু'], ['scooters', 'স্কুটার'], ['TV sets', 'TV'], ['plots of land', 'জমির প্লট']]);
        return mkS2({
          en: `A man sells two ${it[0]} at the same price. On one he gains ${x}% and on the other he loses ${x}%. Find his overall gain or loss percent.`,
          bn: `এক ব্যক্তি দুটি ${it[1]} একই দামে বিক্রি করলেন। একটিতে ${x}% লাভ ও অন্যটিতে ${x}% ক্ষতি হলো। মোটের উপর শতকরা লাভ বা ক্ষতি কত?`,
          ans: `${f(l)}% loss`, wrong: ['No profit, no loss', `${f(l)}% profit`, `${f(x / 2)}% loss`],
          steps: ['একই SP-তে সমান % লাভ ও ক্ষতি হলে সবসময় ক্ষতি হয়', 'কারণ: যেটাতে ক্ষতি তার CP বেশি, তাই ক্ষতির টাকাও বেশি', `Loss% = x²/100 = ${x}²/100`, `= ${f(l)}% loss`],
          trick: `"লাভ-ক্ষতি সমান, তাই শূন্য" — এটাই ফাঁদ। (x/10)² = ${f(l)}% ক্ষতি।`,
        });
      }
      let x, y, S;
      do { x = pick([10, 20, 25, 50, 60, 100, 5]); y = pick([10, 20, 25, 50, 40, 5]); S = ri(1, 120) * 30; } while (x === y || (S * 100) % (100 + x) || (S * 100) % (100 - y));
      const c1 = (S * 100) / (100 + x), c2 = (S * 100) / (100 - y), n = 2 * S - c1 - c2, d = c1 + c2;
      return mkS2({
        en: `Two watches are sold for ₹${f(S)} each. On one there is a gain of ${x}% and on the other a loss of ${y}%. Find the overall gain or loss percent.`,
        bn: `দুটি ঘড়ি প্রতিটি ₹${f(S)}-তে বিক্রি হলো। একটিতে ${x}% লাভ ও অন্যটিতে ${y}% ক্ষতি হলো। মোট শতকরা লাভ বা ক্ষতি কত?`,
        ans: G(n, d), wrong: [G(x - y, 200), G(-n || 1, d), G(x - y, 100)],
        steps: [`১ম-র CP = ${f(S)} × 100/${100 + x} = ₹${f(c1)}`, `২য়-র CP = ${f(S)} × 100/${100 - y} = ₹${f(c2)}`, `মোট CP = ₹${f(d)}, মোট SP = ₹${f(2 * S)}`, `${n >= 0 ? 'লাভ' : 'ক্ষতি'} = ₹${f(Math.abs(n))} → ${G(n, d)}`],
        trick: 'শতাংশগুলোর গড় নেওয়া যায় না — দুটো CP আলাদা করে বের করো।',
      });
    },
  },
  {
    id: 'twoitems', lvl: 3, bn: 'দুটি জিনিস: মোট CP থেকে আলাদা CP',
    gen() {
      const it = pick([['two horses', 'দুটি ঘোড়া'], ['two machines', 'দুটি মেশিন'], ['two bicycles', 'দুটি সাইকেল'], ['two sofas', 'দুটি সোফা']]);
      const l = pick([5, 10, 12, 15, 20, 25]), g = pick([5, 10, 15, 19, 20, 25, 30]);
      if (Math.random() < 0.5) {
        let r1 = 100 + g, r2 = 100 - l; const q = gcd(r1, r2); r1 /= q; r2 /= q;
        const k = ri(1, Math.max(1, Math.floor(50000 / (r1 + r2)))), T = k * (r1 + r2) * 10;
        const c1 = r1 * k * 10, c2 = r2 * k * 10;
        return mk({
          en: `A man bought ${it[0]} for ₹${f(T)} in total. He sold one at a loss of ${l}% and the other at a gain of ${g}%, and the selling price of each was the same. Find the cost price of the one sold at a loss.`,
          bn: `এক ব্যক্তি মোট ₹${f(T)}-তে ${it[1]} কিনলেন। একটি ${l}% ক্ষতিতে ও অন্যটি ${g}% লাভে বিক্রি করলেন, এবং দুটির বিক্রয়মূল্য সমান হলো। যেটি ক্ষতিতে বিক্রি হলো তার ক্রয়মূল্য কত?`,
          ans: c1, pre: '₹', wrong: [c2, T / 2, (T * g) / (g + l)],
          steps: [`SP সমান: CP₁ × ${100 - l}/100 = CP₂ × ${100 + g}/100`, `CP₁ : CP₂ = ${100 + g} : ${100 - l} = ${r1} : ${r2}`, `CP₁ = ${f(T)} × ${r1}/${r1 + r2}`, `= ₹${f(c1)}`],
          trick: 'SP সমান হলে CP-র অনুপাত = গুণকের উল্টো অনুপাত। ক্ষতির জিনিসটার CP বেশি।',
        });
      }
      let r1 = g, r2 = l; const q = gcd(r1, r2); r1 /= q; r2 /= q;
      const k = ri(1, Math.max(1, Math.floor(8000 / (r1 + r2)))), T = k * (r1 + r2) * 50, c1 = r1 * k * 50, c2 = r2 * k * 50;
      return mk({
        en: `${it[0][0].toUpperCase() + it[0].slice(1)} were bought for ₹${f(T)} together. One was sold at a loss of ${l}% and the other at a gain of ${g}%. If there was neither gain nor loss on the whole, find the cost price of the one sold at a loss.`,
        bn: `${it[1]} মোট ₹${f(T)}-তে কেনা হলো। একটি ${l}% ক্ষতিতে ও অন্যটি ${g}% লাভে বিক্রি হলো। মোটের উপর লাভ-ক্ষতি কিছু না হলে ক্ষতিতে বিক্রি হওয়া জিনিসটির ক্রয়মূল্য কত?`,
        ans: c1, pre: '₹', wrong: [c2, T / 2, (T * (100 + g)) / (200 + g - l)],
        steps: [`মোট লাভ = মোট ক্ষতি: CP₁ × ${l}% = CP₂ × ${g}%`, `CP₁ : CP₂ = ${g} : ${l} = ${r1} : ${r2}`, `CP₁ = ${f(T)} × ${r1}/${r1 + r2}`, `= ₹${f(c1)}`],
        trick: 'লাভ-ক্ষতি শূন্য হলে CP-র অনুপাত = শতাংশের উল্টো অনুপাত (alligation-এর মতো)।',
      });
    },
  },
  {
    id: 'cyclic', lvl: 3, bn: 'হাত-বদল: A → B → C',
    gen() {
      const PP = [5, 10, 15, 20, 25, 30, 40, 50];
      const three = Math.random() < 0.35;
      let C, a, b, c, X, gb, gc;
      do {
        C = ri(2, 200) * 100; a = pick(PP); b = pick(PP); c = pick(PP); gb = Math.random() < 0.7; gc = Math.random() < 0.7;
        X = (C * (100 + a) * (gb ? 100 + b : 100 - b) * (three ? (gc ? 100 + c : 100 - c) : 100)) / 1e6;
      } while (!Number.isInteger(X));
      const [A, B, Cn, D] = ['A', 'B', 'C', 'D'];
      const w = (g) => (g ? 'profit' : 'loss'), wb = (g) => (g ? 'লাভে' : 'ক্ষতিতে');
      return mk({
        en: `${A} sells a bicycle to ${B} at a profit of ${a}%. ${B} sells it to ${Cn} at a ${w(gb)} of ${b}%${three ? `, and ${Cn} sells it to ${D} at a ${w(gc)} of ${c}%` : ''}. If ${three ? D : Cn} pays ₹${f(X)} for it, what did it cost ${A}?`,
        bn: `${A} একটি সাইকেল ${a}% লাভে ${B}-কে বিক্রি করল। ${B} সেটা ${b}% ${wb(gb)} ${Cn}-কে বিক্রি করল${three ? `, এবং ${Cn} সেটা ${c}% ${wb(gc)} ${D}-কে বিক্রি করল` : ''}। ${three ? D : Cn} ₹${f(X)} দিলে ${A}-র ক্রয়মূল্য কত ছিল?`,
        ans: C, pre: '₹', wrong: [(X * 100) / (100 + a + (gb ? b : -b) + (three ? (gc ? c : -c) : 0)), (X * (100 - a)) / 100, (C * (100 + a)) / 100],
        steps: [`${three ? D : Cn}-র দাম = CP × ${100 + a}/100 × ${gb ? 100 + b : 100 - b}/100${three ? ` × ${gc ? 100 + c : 100 - c}/100` : ''}`, `${f(X)} = CP × ${f((100 + a) * (gb ? 100 + b : 100 - b) * (three ? (gc ? 100 + c : 100 - c) : 100) / 1e6)}`, `CP = ${f(X)} ÷ ${f((100 + a) * (gb ? 100 + b : 100 - b) * (three ? (gc ? 100 + c : 100 - c) : 100) / 1e6)}`, `= ₹${f(C)}`],
        trick: 'প্রতিটা হাত-বদল একটা গুণক; শেষ দাম থেকে উল্টো দিকে ভাগ করো। শতাংশ যোগ করা চলবে না।',
      });
    },
  },
  {
    id: 'dishdisc', lvl: 3, bn: 'দাম বাড়ানো + ছাড় + ভুল ওজন',
    gen() {
      let m, d, w, num, den;
      do {
        m = pick([10, 20, 25, 30, 40, 50]); d = pick([5, 10, 12, 15, 20, 25]); w = pick([800, 840, 875, 900, 950, 960, 750]);
        num = (100 + m) * (100 - d) * 10 - 100 * w; den = 100 * w;
      } while (num === 0);
      return mkS2({
        en: `A shopkeeper marks his goods ${m}% above the cost price and gives a discount of ${d}%. He also uses a ${w} g weight instead of 1 kg. Find his overall gain or loss percent.`,
        bn: `এক দোকানদার ক্রয়মূল্যের ${m}% বেশি দাম লেখেন এবং ${d}% ছাড় দেন। তিনি 1 কেজির বদলে ${w} গ্রাম ওজনও দেন। মোট শতকরা লাভ বা ক্ষতি কত?`,
        ans: G(num, den), wrong: [G(10 * (m - d) + 1000 - w, 1000), G((100 + m) * (100 - d) - 10000, 10000), G(num, den + 100 * (1000 - w)), G(-num, den)],
        steps: ['ধরি 1 g-র CP = ₹1, ক্রেতাকে 1000 g-র দাম বলা হয়', `MP (1000 g) = ₹${f(10 * (100 + m))}; ছাড়ের পর SP = ₹${f(((100 + m) * (100 - d)) / 10)}`, `আসলে দেন ${w} g → CP = ₹${w}`, `${num > 0 ? 'লাভ' : 'ক্ষতি'} = ${f(Math.abs(((100 + m) * (100 - d)) / 10 - w))} on ${w}`, `= ${G(num, den)}`],
        trick: 'তিনটে গুণক: (1 + m/100) × (1 − d/100) × 1000/w — এর থেকে 1 বাদ দিলে লাভ।',
      });
    },
  },
  {
    id: 'combo', lvl: 3, bn: 'MP, ছাড় ও লাভ — CP বের করা',
    gen() {
      const t = ri(0, 2);
      let m = pick([20, 25, 30, 40, 50, 60]), d = pick([10, 12, 15, 20, 25]);
      if (t === 0) {
        let C, Gp, net;
        do { m = pick([20, 25, 30, 40, 50, 60]); d = pick([10, 12, 15, 20, 25]); net = m - d - (m * d) / 100; C = ri(2, 200) * 50; Gp = (C * net) / 100; } while (net <= 0 || !Number.isInteger(Gp));
        return mk({
          en: `A trader marks his goods ${m}% above the cost price and allows a discount of ${d}%. If he gains ₹${f(Gp)} on an article, find its cost price.`,
          bn: `এক ব্যবসায়ী ক্রয়মূল্যের ${m}% বেশি দাম লিখে ${d}% ছাড় দেন। একটি জিনিসে তাঁর লাভ ₹${f(Gp)} হলে ক্রয়মূল্য কত?`,
          ans: C, pre: '₹', wrong: [(Gp * 100) / (m - d), (Gp * 100) / m, (Gp * 100) / (m - d + (m * d) / 100)],
          steps: [`Net profit% = ${m} − ${d} − ${f((m * d) / 100)} = ${f(net)}%`, `${f(net)}% of CP = ₹${f(Gp)}`, `CP = ${f(Gp)} × 100/${f(net)} = ₹${f(C)}`],
          trick: 'আগে নিট লাভ% বের করো (m − d − md/100), তারপর লাভের টাকা থেকে CP।',
        });
      }
      if (t === 1) {
        let C, D;
        do { C = ri(2, 200) * 50; D = (C * (100 + m) * d) / 10000; } while (!Number.isInteger(D));
        return mk({
          en: `A shopkeeper marks an article ${m}% above its cost price and gives a discount of ${d}%. If the discount amounts to ₹${f(D)}, find the cost price.`,
          bn: `এক দোকানদার একটি জিনিসের দাম ক্রয়মূল্যের ${m}% বেশি লিখে ${d}% ছাড় দেন। ছাড়ের পরিমাণ ₹${f(D)} হলে ক্রয়মূল্য কত?`,
          ans: C, pre: '₹', wrong: [(D * 100) / d, (D * 100) / (m - d), (D * 100 * 100) / (d * (100 - m))],
          steps: [`ছাড় = MP-র ${d}% = ₹${f(D)}`, `MP = ${f(D)} × 100/${d} = ₹${f((D * 100) / d)}`, `CP = ${f((D * 100) / d)} × 100/${100 + m} = ₹${f(C)}`],
          trick: 'ছাড়ের টাকা → MP → CP: দুটো ধাপে উল্টো দিকে।',
        });
      }
      let M, p;
      do { M = ri(2, 200) * 50; p = pick([5, 8, 10, 12, 15, 20, 25, 35]); } while (!Number.isInteger((M * (100 - d)) / (100 + p)));
      const C = (M * (100 - d)) / (100 + p);
      return mk({
        en: `The marked price of a cooler is ₹${f(M)}. After a discount of ${d}%, the shopkeeper still makes a profit of ${p}%. Find the cost price.`,
        bn: `একটি কুলারের ধার্যমূল্য ₹${f(M)}। ${d}% ছাড় দিয়েও দোকানদার ${p}% লাভ করেন। ক্রয়মূল্য কত?`,
        ans: C, pre: '₹', wrong: [(M * (100 - d - p)) / 100, (M * (100 - d) * (100 - p)) / 10000, (M * 100) / (100 + p)],
        steps: [`SP = ${f(M)} × ${100 - d}/100 = ₹${f((M * (100 - d)) / 100)}`, `CP = SP × 100/${100 + p}`, `= ₹${f(C)}`],
        trick: `CP = MP × (100 − d)/(100 + p)। SP থেকে ${p}% বাদ দিলে ভুল।`,
      });
    },
  },
  {
    id: 'buyless', lvl: 3, bn: 'কম দামে কিনলে / কম দামে বেচলে',
    gen() {
      let g, a, h, k, C, X;
      do {
        g = pick([10, 15, 20, 25, 30]); a = pick([5, 10, 20, 25]); h = pick([10, 20, 25, 30, 40]);
        k = 100 * (100 + g) - (100 - a) * (100 + h);
        C = ri(2, 100) * 50; X = (C * k) / 10000;
      } while (k <= 0 || !Number.isInteger(X));
      const nm = pick(NM);
      return mk({
        en: `${nm} bought an article and sold it at a gain of ${g}%. If he had bought it at ${a}% less and sold it for ₹${f(X)} less, he would have gained ${h}%. Find the cost price.`,
        bn: `${nm} একটি জিনিস কিনে ${g}% লাভে বিক্রি করলেন। যদি তিনি ${a}% কম দামে কিনতেন এবং ₹${f(X)} কম দামে বেচতেন, তাহলে ${h}% লাভ হতো। ক্রয়মূল্য কত?`,
        ans: C, pre: '₹', wrong: [(X * 100) / Math.abs(h - g || 5), (X * 100) / (a + g), (X * 100) / (h + a)],
        steps: ['ধরি CP = 100', `আসল SP = ${100 + g}`, `নতুন CP = ${100 - a}, নতুন SP = ${100 - a} × ${100 + h}/100 = ${f(((100 - a) * (100 + h)) / 100)}`, `SP-র পার্থক্য = ${100 + g} − ${f(((100 - a) * (100 + h)) / 100)} = ${f(k / 100)}`, `${f(k / 100)} একক = ₹${f(X)} → 100 একক = ₹${f(C)}`],
        trick: 'CP = 100 ধরে দুই অবস্থার SP বের করো; SP-র পার্থক্যই প্রদত্ত টাকা।',
      });
    },
  },
  {
    id: 'overhead', lvl: 1, bn: 'মেরামত/পরিবহণ খরচ যোগ করে লাভ',
    gen() {
      let T, R, C, p, gain, S;
      do { T = ri(5, 80) * 100; R = (pick([5, 10, 15, 20, 25]) * T) / 100; C = T - R; p = pick(PR); gain = Math.random() < 0.65; S = (T * (gain ? 100 + p : 100 - p)) / 100; } while (!Number.isInteger(R) || !Number.isInteger(S));
      const [ie, ib, ex, exb] = pick([['an old scooter', 'একটি পুরনো স্কুটার', 'repairs', 'মেরামতে'], ['a second-hand car', 'একটি পুরনো গাড়ি', 'repairs', 'মেরামতে'], ['a sofa set', 'একটি সোফা সেট', 'transportation', 'পরিবহণে'], ['a refrigerator', 'একটি ফ্রিজ', 'transport and installation', 'পরিবহণ ও বসানোয়']]), nm = pick(NM), w = gain ? 'লাভ' : 'ক্ষতি';
      return mk({
        en: `${nm} bought ${ie} for ₹${f(C)} and spent ₹${f(R)} on its ${ex}. He then sold it for ₹${f(S)}. Find his ${gain ? 'gain' : 'loss'} percent.`,
        bn: `${nm} ₹${f(C)}-তে ${ib} কিনে ${exb} ₹${f(R)} খরচ করলেন। তারপর ₹${f(S)}-তে বিক্রি করলেন। তাঁর শতকরা ${w} কত?`,
        ans: p, unit: '%', wrong: [(Math.abs(S - C) / C) * 100, (Math.abs(S - T) / S) * 100, p + (R * 100) / T],
        steps: [`আসল CP = কেনা দাম + খরচ = ${f(C)} + ${f(R)} = ₹${f(T)}`, `${w} = ${f(Math.max(S, T))} − ${f(Math.min(S, T))} = ₹${f(Math.abs(S - T))}`, `${w}% = ${f(Math.abs(S - T))}/${f(T)} × 100`, `= ${p}%`],
        trick: 'মেরামত/পরিবহণ/কর — জিনিসটার পিছনে যা খরচ, সব CP-তে যোগ হয়।',
      });
    },
  },
  {
    id: 'equalpl', lvl: 1, bn: 'সমান লাভ-ক্ষতি / এক দাম থেকে অন্য দাম',
    gen() {
      const t = ri(0, 2), [ie, ib] = pick(ITEM);
      if (t < 2) {
        let c, k, g, S;
        do { c = ri(4, 120) * 10; k = ri(1, 30) * 5; g = pick([10, 20, 25, 30, 40, 50]); S = (c * (100 + g)) / 100; } while (k >= c || !Number.isInteger(S));
        const a = c + k, b = c - k;
        if (t === 0) return mk({
          en: `The profit earned by selling ${ie} for ₹${f(a)} is equal to the loss incurred by selling it for ₹${f(b)}. Find its cost price.`,
          bn: `${ib} ₹${f(a)}-তে বেচলে যত লাভ হয়, ₹${f(b)}-তে বেচলে তত ক্ষতি হয়। ক্রয়মূল্য কত?`,
          ans: c, pre: '₹', wrong: [a - b, b + (a - b) / 4, a + b],
          steps: [`লাভ = ${f(a)} − CP, ক্ষতি = CP − ${f(b)}`, `${f(a)} − CP = CP − ${f(b)}`, `2 × CP = ${f(a)} + ${f(b)} = ${f(a + b)}`, `CP = ₹${f(c)}`],
          trick: 'সমান লাভ-ক্ষতি হলে CP = দুই SP-র গড় = (a + b)/2।',
        });
        return mk({
          en: `The percentage profit earned by selling ${ie} for ₹${f(a)} is the same as the percentage loss incurred by selling it for ₹${f(b)}. At what price should it be sold to make a profit of ${g}%?`,
          bn: `${ib} ₹${f(a)}-তে বেচলে শতকরা যত লাভ, ₹${f(b)}-তে বেচলে শতকরা তত ক্ষতি। ${g}% লাভ করতে কত দামে বেচতে হবে?`,
          ans: S, pre: '₹', wrong: [(a * (100 + g)) / 100, c, (b * (100 + g)) / 100],
          steps: ['একই CP-তে সমান % লাভ-ক্ষতি মানে সমান টাকা লাভ-ক্ষতি', `CP = (${f(a)} + ${f(b)})/2 = ₹${f(c)}`, `দরকারি SP = ${f(c)} × ${100 + g}/100`, `= ₹${f(S)}`],
          trick: 'CP একই, তাই সমান % = সমান টাকা → CP = (a + b)/2।',
        });
      }
      let c, l, g, a, S;
      do { c = ri(2, 80) * 100; l = pick([5, 10, 12, 15, 20, 25]); g = pick([5, 10, 15, 20, 25, 30]); a = (c * (100 - l)) / 100; S = (c * (100 + g)) / 100; } while (!Number.isInteger(a) || !Number.isInteger(S));
      return mk({
        en: `By selling ${ie} for ₹${f(a)}, a man loses ${l}%. At what price should he sell it to gain ${g}%?`,
        bn: `${ib} ₹${f(a)}-তে বিক্রি করে এক ব্যক্তির ${l}% ক্ষতি হয়। ${g}% লাভ করতে কত দামে বেচতে হবে?`,
        ans: S, pre: '₹', wrong: [(a * (100 + g + l)) / 100, (a * (100 + g)) / 100, c],
        steps: [`CP = ${f(a)} × 100/${100 - l} = ₹${f(c)}`, `দরকারি SP = ${f(c)} × ${100 + g}/100`, `= ₹${f(S)}`],
        trick: `সরাসরি: নতুন SP = ${f(a)} × ${100 + g}/${100 - l} — পুরনো SP-র উপর ${g + l}% যোগ করলে ভুল।`,
      });
    },
  },
  {
    id: 'partsell', lvl: 2, bn: 'কিছু অংশ এক লাভে, বাকি কত লাভে',
    gen() {
      let n, d, g1, g, T, r;
      do { [n, d] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]); g1 = pick([4, 5, 6, 8, 10, 12, 15, 20, 25]); g = pick([8, 10, 12, 15, 18, 20, 24, 25]); r = (d * g - n * g1) / (d - n); T = ri(2, 40) * 100 * d; } while (!isN(r) || r === 0 || g1 === g || r > 100);
      const A = (T * n) / d, B = T - A, P1 = (A * g1) / 100, PT = (T * g) / 100, P2 = PT - P1;
      const L = (v) => `${f(Math.abs(v))}% ${v > 0 ? 'profit' : 'loss'}`;
      return mkS2({
        en: `A trader buys goods worth ₹${f(T)}. He sells ${n}/${d} of them at a profit of ${g1}%. At what ${r > 0 ? 'profit' : 'gain or loss'} percent must he sell the rest so as to gain ${g}% on the whole?`,
        bn: `এক ব্যবসায়ী ₹${f(T)}-র জিনিস কিনলেন। তার ${n}/${d} অংশ ${g1}% লাভে বেচলেন। পুরোটায় ${g}% লাভ করতে বাকিটা শতকরা কত লাভে (বা ক্ষতিতে) বেচতে হবে?`,
        ans: L(r), wrong: [L(2 * g - g1), L(g - g1 || 3), L(-r), L(r + 5), L(g + g1)],
        steps: [`প্রথম অংশের CP = ${f(T)} × ${n}/${d} = ₹${f(A)}; লাভ = ${f(A)} × ${g1}/100 = ₹${f(P1)}`, `মোট দরকারি লাভ = ${f(T)} × ${g}/100 = ₹${f(PT)}`, `বাকি অংশ থেকে দরকার = ${f(PT)} − ${f(P1)} = ₹${f(P2)}`, `বাকি অংশের CP = ${f(T)} − ${f(A)} = ₹${f(B)}`, `% = ${f(P2)}/${f(B)} × 100 = ${L(r)}`],
        trick: `এক লাইনে: (${d} × ${g} − ${n} × ${g1})/${d - n} — শুধু ${g} − ${g1} করলে ভুল; 2 × ${g} − ${g1} খাটে কেবল ঠিক অর্ধেক অংশ হলে।`,
      });
    },
  },
  {
    id: 'mixsell', lvl: 2, bn: 'দুই দামের জিনিস মিশিয়ে বিক্রি',
    gen() {
      let a, b, p1, p2, g, den, s;
      do { a = ri(2, 12); b = ri(2, 12); p1 = ri(8, 60) * 2; p2 = ri(8, 60) * 2; g = pick([5, 10, 12.5, 20, 25, 30, 40, 50, -10, -5, -20]); den = a * p1 + b * p2; s = (den * (100 + g)) / (100 * (a + b)); } while (a === b || p1 === p2 || !Number.isInteger(s));
      const [ie, ib] = pick([['rice', 'চাল'], ['tea', 'চা-পাতা'], ['sugar', 'চিনি'], ['pulses', 'ডাল'], ['wheat', 'গম']]), askG = Math.random() < 0.55;
      const L = (v) => `${f(Math.abs(v))}% ${v > 0 ? 'profit' : 'loss'}`, avg = (p1 + p2) / 2, naive = ((s - avg) / avg) * 100;
      const steps = [`মোট CP = ${a} × ${p1} + ${b} × ${p2} = ₹${f(den)}`, `মোট পরিমাণ = ${a + b} kg → গড় CP = ₹${f(den / (a + b))}/kg`];
      if (askG) return mkS2({
        en: `A grocer mixes ${a} kg of ${ie} costing ₹${p1} per kg with ${b} kg of ${ie} costing ₹${p2} per kg and sells the mixture at ₹${f(s)} per kg. Find his gain or loss percent.`,
        bn: `এক দোকানদার ₹${p1}/kg দামের ${a} kg ${ib} এবং ₹${p2}/kg দামের ${b} kg ${ib} মিশিয়ে মিশ্রণটি ₹${f(s)}/kg দরে বেচলেন। শতকরা লাভ বা ক্ষতি কত?`,
        ans: L(g), wrong: [naive === 0 || !isFinite(naive) ? L(g + 10) : L(naive), L(-g), L(g / 2), L(g + 5)],
        steps: [...steps, `মোট SP = ${a + b} × ${f(s)} = ₹${f(s * (a + b))}`, `${g > 0 ? 'লাভ' : 'ক্ষতি'} = ₹${f(Math.abs(s * (a + b) - den))} → ${f(Math.abs(s * (a + b) - den))}/${f(den)} × 100 = ${L(g)}`],
        trick: 'দুটো দামের সাধারণ গড় নয় — পরিমাণ দিয়ে ভারযুক্ত গড় CP নিতে হয়।',
      });
      return mk({
        en: `A grocer mixes ${a} kg of ${ie} at ₹${p1} per kg with ${b} kg at ₹${p2} per kg. At what price per kg should he sell the mixture to ${g > 0 ? 'gain' : 'lose'} ${f(Math.abs(g))}%?`,
        bn: `এক দোকানদার ₹${p1}/kg দামের ${a} kg ও ₹${p2}/kg দামের ${b} kg ${ib} মেশালেন। ${f(Math.abs(g))}% ${g > 0 ? 'লাভ' : 'ক্ষতি'} হতে হলে মিশ্রণ প্রতি kg কত দামে বেচতে হবে?`,
        ans: s, pre: '₹', wrong: [den / (a + b), (avg * (100 + g)) / 100, s + 2],
        steps: [...steps, `SP/kg = ${f(den / (a + b))} × ${f(100 + g)}/100`, `= ₹${f(s)}`],
        trick: 'আগে মিশ্রণের গড় CP/kg, তারপর লাভের গুণক।',
      });
    },
  },
  {
    id: 'twonet', lvl: 3, bn: 'দুটি জিনিস: একটিতে লাভ, অন্যটিতে ক্ষতি, মোট ফল জানা',
    gen() {
      let c1, c2, g, l, N;
      do { g = pick([5, 10, 12, 15, 20, 25]); l = pick([5, 8, 10, 12, 15, 20]); c1 = ri(2, 80) * 100; c2 = ri(2, 80) * 100; N = (c1 * g - c2 * l) / 100; } while (c1 === c2 || N === 0 || !Number.isInteger(N));
      const T = c1 + c2, gain = N > 0, it = pick([['two cycles', 'দুটি সাইকেল'], ['two cows', 'দুটি গরু'], ['two watches', 'দুটি ঘড়ি'], ['two TV sets', 'দুটি TV']]);
      return mk({
        en: `A man bought ${it[0]} for ₹${f(T)} in all. He sold one at a profit of ${g}% and the other at a loss of ${l}%. On the whole he ${gain ? 'gained' : 'lost'} ₹${f(Math.abs(N))}. Find the cost price of the one sold at a profit.`,
        bn: `এক ব্যক্তি মোট ₹${f(T)}-তে ${it[1]} কিনলেন। একটি ${g}% লাভে ও অন্যটি ${l}% ক্ষতিতে বেচলেন। মোটের উপর তাঁর ₹${f(Math.abs(N))} ${gain ? 'লাভ' : 'ক্ষতি'} হলো। লাভে বেচা জিনিসটির ক্রয়মূল্য কত?`,
        ans: c1, pre: '₹', wrong: [c2, T / 2, (100 * Math.abs(N) + g * T) / (g + l)],
        steps: [`ধরি লাভেরটির CP = x, অন্যটির = ${f(T)} − x`, `লাভ − ক্ষতি = ${g}x/100 − ${l}(${f(T)} − x)/100 = ${gain ? '' : '−'}${f(Math.abs(N))}`, `${g + l}x = ${gain ? '' : '−'}${f(Math.abs(100 * N))} + ${f(l * T)} = ${f(100 * N + l * T)}`, `x = ${f(100 * N + l * T)}/${g + l} = ₹${f(c1)}`],
        trick: 'নিট ফল = লাভ − ক্ষতি; ক্ষতি হলে ডানদিকে ঋণাত্মক চিহ্ন বসাও।',
      });
    },
  },
  {
    id: 'combdisc', lvl: 3, bn: 'আংশিক ভিন্ন ছাড় / দুই জিনিসে মোট ছাড়',
    gen() {
      if (Math.random() < 0.55) {
        let m, n, d, d1, d2, sp1, sp2, net;
        do {
          m = pick([20, 25, 30, 40, 50, 60]); [n, d] = pick([[1, 2], [3, 5], [2, 5], [1, 4], [3, 4], [3, 10], [7, 10]]); d1 = pick([5, 10, 15, 20]); d2 = pick([20, 25, 30, 40, 50]);
          sp1 = ((100 + m) * n * (100 - d1)) / (100 * d); sp2 = ((100 + m) * (d - n) * (100 - d2)) / (100 * d); net = sp1 + sp2 - 100;
        } while (d1 >= d2 || !isN(sp1) || !isN(sp2) || !isN(net) || net === 0);
        const L = (v) => `${f(Math.abs(v))}% ${v > 0 ? 'profit' : 'loss'}`, ad = (n * d1 + (d - n) * d2) / d, nv = m - (d1 + d2) / 2 - (m * (d1 + d2)) / 200;
        return mkS2({
          en: `A dealer marks his goods ${m}% above the cost price. He sells ${n}/${d} of the goods at a discount of ${d1}% and the rest at a discount of ${d2}% on the marked price. Find his overall profit or loss percent.`,
          bn: `এক বিক্রেতা ক্রয়মূল্যের ${m}% বেশি দাম লেখেন। জিনিসের ${n}/${d} অংশ ধার্যমূল্যে ${d1}% ছাড়ে এবং বাকিটা ${d2}% ছাড়ে বেচেন। মোট শতকরা লাভ বা ক্ষতি কত?`,
          ans: L(net), wrong: [nv === net || nv === 0 ? L(net + 5) : L(nv), m - ad === net || m - ad === 0 ? L(net - 5) : L(m - ad), L(-net), L(net * 2)],
          steps: [`ধরি মোট CP = 100 → মোট MP = ${100 + m}`, `${n}/${d} অংশের SP = ${100 + m} × ${n}/${d} × ${100 - d1}/100 = ${f(sp1)}`, `বাকি ${d - n}/${d} অংশের SP = ${100 + m} × ${d - n}/${d} × ${100 - d2}/100 = ${f(sp2)}`, `মোট SP = ${f(sp1 + sp2)} → ${L(net)}`],
          trick: 'দুই ছাড়ের সাধারণ গড় নয় — জিনিসের ভাগ অনুযায়ী আলাদা SP বের করে যোগ।',
        });
      }
      let a, b, d1, D, d2;
      do { [a, b] = pick([[1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1], [3, 4], [4, 3], [2, 5], [5, 2]]); d1 = pick([5, 10, 12, 15, 20, 25, 30]); D = pick([10, 12, 15, 16, 18, 20, 24, 25]); d2 = ((a + b) * D - a * d1) / b; } while (!isN(d2) || d2 <= 0 || d2 >= 60 || d2 === d1 || d2 === D);
      return mk({
        en: `The marked prices of a shirt and a jacket are in the ratio ${a} : ${b}. A shopkeeper gives a discount of ${d1}% on the shirt. If the total discount on both together is ${D}%, find the discount percent on the jacket.`,
        bn: `একটি শার্ট ও একটি জ্যাকেটের ধার্যমূল্যের অনুপাত ${a} : ${b}। দোকানদার শার্টে ${d1}% ছাড় দেন। দুটি মিলিয়ে মোট ছাড় ${D}% হলে জ্যাকেটে ছাড় শতকরা কত?`,
        ans: d2, unit: '%', wrong: [2 * D - d1 > 0 ? 2 * D - d1 : D + 5, ((a + b) * D) / b, D],
        steps: [`ধরি শার্টের MP = ${100 * a}, জ্যাকেটের MP = ${100 * b} → মোট ${100 * (a + b)}`, `মোট ছাড় = ${100 * (a + b)}-এর ${D}% = ${f((a + b) * D)}`, `শার্টে ছাড় = ${100 * a}-এর ${d1}% = ${f(a * d1)}`, `জ্যাকেটে ছাড় = ${f((a + b) * D - a * d1)} → ${f((a + b) * D - a * d1)}/${100 * b} × 100 = ${f(d2)}%`],
        trick: 'মোট ছাড় % = MP-র অনুপাতে ভারযুক্ত গড়; 2D − d₁ শুধু MP সমান হলে খাটে।',
      });
    },
  },
];

const lessons = [
  {
    t: 'CP, SP, লাভ ও ক্ষতি', lvl: 1, drill: ['pct', 'sp', 'cp', 'overhead', 'equalpl'],
    points: [
      'CP (Cost Price / ক্রয়মূল্য): যে দামে কেনা; SP (Selling Price / বিক্রয়মূল্য): যে দামে বিক্রি।',
      'SP > CP হলে লাভ; SP < CP হলে ক্ষতি।',
      'লাভ% বা ক্ষতি% সবসময় CP-র উপর (প্রশ্নে অন্য কিছু না বললে)।',
      'Multiplier method: 20% লাভ → SP = CP × 6/5; 25% ক্ষতি → SP = CP × 3/4।',
      'CP অজানা হলে SP-র উপর % করে যোগ/বিয়োগ কোরো না — ভাগ করো।',
    ],
    formula: ['Profit = SP − CP', 'Profit% = (Profit / CP) × 100', 'SP = CP × (100 ± p) / 100', 'CP = SP × 100 / (100 ± p)'],
    exs: [
      { q: '₹800-তে কিনে ₹920-তে বিক্রি করলে লাভ% কত?', steps: ['SP > CP, তাই লাভ', 'লাভ = 920 − 800 = ₹120', 'লাভ% = 120/800 × 100 = 15%'] },
      { q: '20% লাভে SP ₹1440। CP কত?', steps: ['20% লাভ → SP = CP × 120/100 = CP × 6/5', 'CP × 6/5 = 1440', 'CP = 1440 × 5/6 = ₹1200'] },
    ],
  },
  {
    t: 'ধার্যমূল্য ও ছাড় (MP & Discount)', lvl: 1, drill: ['disc', 'mpfind', 'markup', 'mpneeded', 'combo'],
    points: [
      'MP (Marked Price / ধার্যমূল্য): জিনিসের গায়ে লেখা দাম। ছাড় সবসময় MP-র উপর।',
      'SP = MP − Discount। লাভ/ক্ষতি তখনও CP-র উপর।',
      'তিনটে দাম মনে রাখো: CP → (mark-up) → MP → (discount) → SP।',
      'CP-র m% বেশি দাম লিখে d% ছাড়: নিট লাভ% = m − d − md/100।',
    ],
    formula: ['SP = MP × (100 − d) / 100', 'Discount% = (Discount / MP) × 100', 'Net profit% = m − d − md/100', 'MP / CP = (100 + g) / (100 − d)'],
    exs: [
      { q: '40% বেশি দাম লিখে 20% ছাড় দিলে লাভ কত %?', steps: ['CP = 100 → MP = 140', 'ছাড় = 140-এর 20% = 28', 'SP = 112 → লাভ 12%', 'Formula: 40 − 20 − 8 = 12%'] },
      { q: '₹600 CP; 10% ছাড় দিয়েও 20% লাভ চাই। MP?', steps: ['দরকারি SP = 600 × 120/100 = ₹720', 'SP = MP × 90/100 (10% ছাড়)', 'MP = 720 × 100/90 = ₹800'] },
    ],
  },
  {
    t: 'পরপর ছাড় ও অফার', lvl: 2, drill: ['succd', 'freebuy', 'combdisc'],
    points: [
      'পরপর a% ও b% ছাড় = একটিমাত্র (a + b − ab/100)% ছাড়।',
      'তিনটে ছাড় হলে পরপর তিনটে গুণক: × (1 − a/100)(1 − b/100)(1 − c/100)।',
      '"Buy n get m free" → ছাড়% = m/(n + m) × 100 (মোট পাওয়া জিনিসের উপর)।',
      'Buy n get m free দিয়েও p% লাভ → MP × n = CP × (n + m) × (100 + p)/100।',
    ],
    formula: ['Equivalent discount = a + b − ab/100', 'Buy n get m free: Discount% = m / (n + m) × 100'],
    exs: [
      { q: 'পরপর 20% ও 10% ছাড় = কত একটি ছাড়?', steps: ['Formula: a + b − ab/100', '= 20 + 10 − (20 × 10)/100 = 30 − 2', '= 28% (যাচাই: 100 → 80 → 72)'] },
      { q: '"Buy 3 get 1 free" দিয়েও 20% লাভ। MP, CP-র কত % বেশি?', steps: ['4টির CP = 4 → চাই SP = 4.8', '3টির MP = 4.8 → 1টির MP = 1.6', 'Mark-up = 60%'] },
    ],
  },
  {
    t: 'সংখ্যার খেলা: x-এর CP = y-এর SP, x-টি ₹a-তে', lvl: 2, drill: ['xy', 'xfory'],
    points: [
      'x-টির CP = y-টির SP হলে লাভ% = (x − y)/y × 100 (ঋণাত্মক এলে ক্ষতি)।',
      'x-টি বেচে y-টির SP-র সমান লাভ → Gain% = y/(x − y) × 100; SP-র সমান ক্ষতি → Loss% = y/(x + y) × 100।',
      'x-টি বেচে y-টির CP-র সমান লাভ → Gain% = y/x × 100।',
      'a-টি ₹b-তে কিনে c-টি ₹d-তে বেচা → LCM(a, c) সংখ্যা ধরে নাও বা (ad − bc)/bc × 100।',
    ],
    formula: ['Gain% = (x − y) / y × 100', 'Gain% = (a·d − b·c) / (b·c) × 100'],
    exs: [
      { q: '6টি ₹5-এ কিনে 5টি ₹6-এ বেচলে লাভ%?', steps: ['LCM(6, 5) = 30টি কেনা-বেচা ধরি', 'CP = 30/6 × 5 = ₹25, SP = 30/5 × 6 = ₹36', 'লাভ = 11/25 × 100 = 44%'] },
      { q: '20টির CP = 16টির SP। লাভ%?', steps: ['ধরি 1টির CP = ₹1 → 20টির CP = ₹20 = 16টির SP', '16টির CP = ₹16, SP = ₹20 → লাভ ₹4', '4/16 × 100 = 25%'] },
    ],
  },
  {
    t: 'SP-র উপর লাভ ও লাভ/ক্ষতি বদল', lvl: 2, drill: ['spprofit', 'lossgain', 'buyless'],
    points: [
      'লাভ SP-র p% হলে CP-র উপর লাভ = p/(100 − p) × 100 %; ক্ষতি SP-র l% হলে = l/(100 + l) × 100 %।',
      'ক্ষতি l% থেকে লাভ g% → দামের ফারাক = CP-র (l + g)%।',
      'লাভ g₁% থেকে g₂% → ফারাক = CP-র (g₂ − g₁)%।',
      'শতাংশের পার্থক্য = টাকার পার্থক্য → CP বের হয়।',
    ],
    formula: ['Profit on CP = p / (100 − p) × 100 (p = profit % on SP)', 'CP = Difference × 100 / (l + g)'],
    exs: [
      { q: '10% ক্ষতিতে বেচা জিনিস ₹150 বেশিতে বেচলে 5% লাভ হতো। CP?', steps: ['−10% থেকে +5%: ফারাক = 10 + 5 = 15% (CP-র)', '15% of CP = ₹150', 'CP = 150 × 100/15 = ₹1000'] },
      { q: 'লাভ SP-র 20%। CP-র উপর লাভ%?', steps: ['ধরি SP = 100 → লাভ = 20', 'CP = 100 − 20 = 80', 'CP-র উপর লাভ% = 20/80 × 100 = 25%'] },
    ],
  },
  {
    t: 'আংশিক বিক্রি ও মিশিয়ে বিক্রি', lvl: 2, drill: ['partsell', 'mixsell', 'twonet'],
    points: [
      'জিনিসের এক অংশ g₁% লাভে, বাকিটা কত % লাভে বেচলে মোট g% হবে — এটা আসলে ভারযুক্ত গড় (alligation)।',
      'অংশ n/d হলে বাকির লাভ% = (d·g − n·g₁)/(d − n)। ঋণাত্মক এলে বাকিটা ক্ষতিতে বেচলেও চলবে।',
      'দুই দামের জিনিস মেশালে গড় CP = মোট দাম ÷ মোট পরিমাণ (দামের সাধারণ গড় নয়)।',
      'দুটি জিনিসে একটিতে লাভ, অন্যটিতে ক্ষতি আর মোট ফল টাকায় দেওয়া → x ও (T − x) ধরে এক সমীকরণ।',
    ],
    formula: ['Rest profit% = (d·g − n·g₁) / (d − n)', 'Mixture CP per kg = (a·p₁ + b·p₂) / (a + b)', 'Mixture SP = CP × (100 + g) / 100'],
    exs: [
      { q: '₹6000-র জিনিসের 1/3 অংশ 10% লাভে বেচা হলো। পুরোটায় 16% লাভ করতে বাকিটা কত % লাভে বেচতে হবে?', steps: ['প্রথম অংশ = ₹2000, লাভ = ₹200', 'মোট দরকারি লাভ = ₹960 → বাকি থেকে চাই ₹760', 'বাকি CP = ₹4000 → 760/4000 × 100 = 19%', 'Formula: (3 × 16 − 1 × 10)/2 = 19%'] },
      { q: '₹40/kg-র 3 kg চাল আর ₹50/kg-র 2 kg চাল মিশিয়ে 20% লাভে বেচতে চাই। দর কত?', steps: ['মোট CP = 120 + 100 = ₹220', 'গড় CP = 220 ÷ 5 = ₹44/kg', 'SP = 44 × 1.2 = ₹52.8/kg'] },
    ],
  },
  {
    t: 'অসাধু দোকানদার (False weight)', lvl: 3, drill: ['weight', 'dishdisc'],
    points: [
      'CP-তে বেচার দাবি, কিন্তু 1000 g-র বদলে w g → Gain% = (1000 − w)/w × 100।',
      'ভুল ওজন + p% লাভ: Gain% = (100 + p) × 1000/w − 100।',
      'কেনায় a% বেশি নেয় ও বেচায় b% কম দেয়: Gain% = (100 + a)/(100 − b) × 100 − 100।',
      'MP m% বেশি + d% ছাড় + w g ওজন: গুণক (1 + m/100)(1 − d/100)(1000/w)।',
      'সাধারণ নিয়ম: যা দিয়ে দাম নেয় ÷ যা আসলে দেয় — সেই অনুপাত থেকে 1 বাদ দিলে লাভ।',
    ],
    formula: ['Gain% = Error / (True − Error) × 100', 'Gain% = (100 + p) × True / False − 100', 'Gain% = (100 + a) / (100 − b) × 100 − 100'],
    exs: [
      { q: '1 কেজির বদলে 800 g দিলে লাভ% কত?', steps: ['দাম নেন 1000 g-র, দেন 800 g', 'ত্রুটি = 1000 − 800 = 200 g', 'লাভ% = 200/800 × 100 = 25%'] },
      { q: '10% লাভে বেচেন এবং 900 g দেন। মোট লাভ%?', steps: ['1 g = ₹1: 900 g-র CP = 900', '1000 g-র দাম 10% লাভে = 1100', 'লাভ = 200/900 × 100 = 22 2/9%'] },
      { q: 'কেনায় 20% বেশি নেন, বেচায় 20% কম দেন (CP-তে বেচার দাবি)। লাভ%?', steps: ['₹100-এ পান 120 g, বেচেন 80 g ₹100-এ', '120 g বেচে = 150', 'লাভ = 50%'] },
    ],
  },
  {
    t: 'দুটি জিনিস, হাত-বদল ও বহু-শর্তের অঙ্ক', lvl: 3, drill: ['same', 'twoitems', 'cyclic', 'twonet', 'buyless'],
    points: [
      'একই SP-তে x% লাভ ও x% ক্ষতি → সবসময় x²/100 % ক্ষতি।',
      'একই SP, ভিন্ন % (x% লাভ, y% ক্ষতি) → দুটো CP আলাদা বের করে মোট হিসাব।',
      'SP সমান হলে CP₁ : CP₂ = (100 + g) : (100 − l); মোট লাভ-ক্ষতি শূন্য হলে CP₁ : CP₂ = g : l।',
      'A → B → C হাত-বদল: শেষ দাম = CP × প্রতিটা গুণক।',
      '"কম দামে কিনতাম আর কম দামে বেচতাম" ধরনের অঙ্কে CP = 100 ধরে দুই অবস্থার SP বের করো।',
    ],
    formula: ['Loss% = x² / 100 (same SP, x% gain & x% loss)', 'Final price = CP × (1 + a/100)(1 ± b/100)'],
    exs: [
      { q: 'A 20% লাভে B-কে, B 25% লাভে C-কে বেচল; C দিল ₹1500। A-র CP?', steps: ['C-র দাম = CP × 120/100 × 125/100', '1500 = CP × 1.5', 'CP = 1500 ÷ 1.5 = ₹1000'] },
      { q: 'একটি জিনিস 20% লাভে বেচা হলো। 20% কমে কিনে ₹50 কমে বেচলে 25% লাভ হতো। CP?', steps: ['CP = 100 → SP = 120', 'নতুন CP = 80 → নতুন SP = 100', 'পার্থক্য 20 একক = ₹50 → CP = ₹250'] },
    ],
  },
];

const notes = {
  concept: [
    'তিনটে দাম একটা লাইনে: CP → (mark-up m%) → MP → (discount d%) → SP।',
    'লাভ/ক্ষতি% সবসময় CP-র উপর; ছাড়% সবসময় MP-র উপর — প্রশ্ন অন্য কিছু না বললে।',
    'Mental model: CP = 100 ধরো। প্রতিটা শর্ত একটা গুণক: লাভ g% = × (100 + g)/100, ছাড় d% = × (100 − d)/100।',
    'অজানা CP থেকে উল্টো দিকে যেতে ভাগ করো: CP = SP × 100/(100 + g) — SP-র উপর % বিয়োগ নয়।',
    'মোট লাভ-ক্ষতি টাকায় যোগ হয়, শতাংশে নয় — দুটো জিনিস থাকলে দুটো CP আলাদা বের করো।',
    'ভুল ওজন = লুকোনো লাভ: যে ওজনের দাম নেয় ÷ যে ওজন আসলে দেয় = বাড়তি গুণক।',
    'সংখ্যার অঙ্কে (x-টির CP = y-টির SP) 1টির CP = ₹1 ধরলেই সব সহজ।',
    'অফার (buy n get m free) = ছাড়; ছাড়% = ফ্রি ÷ মোট পাওয়া × 100।',
    'হাত-বদল (A → B → C) = পরপর গুণক: শেষ দাম = CP × গুণক₁ × গুণক₂ …',
  ],
  patterns: [
    { name: 'CP, SP থেকে লাভ/ক্ষতি %', identify: 'দেখলেই বুঝবে: CP ও SP দুটোই দেওয়া', method: ['লাভ/ক্ষতি = |SP − CP|', '% = লাভ/ক্ষতি ÷ CP × 100'], trap: 'SP দিয়ে ভাগ করা।', ex: { q: '₹1250-এ কিনে ₹1100-এ বেচলে ক্ষতি%?', steps: ['ক্ষতি = 150', '150/1250 × 100', '= 12%'] }, types: ['pct'] },
    { name: 'লাভ% থেকে SP বা CP', identify: 'দেখলেই বুঝবে: "sells at g% profit, find SP" বা "by selling for ₹S he gains g%, find CP"', method: ['SP = CP × (100 ± g)/100', 'CP = SP × 100/(100 ± g)'], trap: 'SP-র উপর g% বিয়োগ করে CP বলা।', ex: { q: '₹1380-এ বেচে 15% লাভ। CP?', steps: ['CP = 1380 × 100/115', '= 12 × 100', '= ₹1200'] }, types: ['sp', 'cp'] },
    { name: 'মেরামত/পরিবহণ খরচসহ CP', identify: 'দেখলেই বুঝবে: "spent ₹R on repairs / transport / tax"', method: ['আসল CP = কেনা দাম + অতিরিক্ত খরচ', 'তারপর সাধারণ লাভ%'], ex: { q: '₹4500-এ পুরনো বাইক কিনে ₹500 মেরামতে খরচ, বেচা ₹5500-এ। লাভ%?', steps: ['CP = 5000', 'লাভ = 500', '500/5000 × 100 = 10%'] }, types: ['overhead'] },
    { name: 'সমান লাভ-ক্ষতি (দুই SP)', identify: 'দেখলেই বুঝবে: "profit at ₹a = loss at ₹b" বা "% profit at a = % loss at b"', method: ['CP = (a + b)/2', 'দরকার হলে নতুন লাভ% দিয়ে SP বের করো'], shortcut: 'CP = (a + b)/2', ex: { q: '₹960-এ বেচলে যত লাভ, ₹640-এ বেচলে তত ক্ষতি। 25% লাভে SP?', steps: ['CP = (960 + 640)/2 = 800', 'SP = 800 × 1.25', '= ₹1000'] }, types: ['equalpl'] },
    { name: 'এক দামে ক্ষতি → অন্য দামে লাভ', identify: 'দেখলেই বুঝবে: "selling at ₹a loses l%, at what price to gain g%"', method: ['CP = a × 100/(100 − l)', 'নতুন SP = CP × (100 + g)/100'], shortcut: 'New SP = a × (100 + g)/(100 − l)', trap: 'a-র উপর (g + l)% যোগ করা।', ex: { q: '₹540-এ বেচে 10% ক্ষতি। 20% লাভে SP?', steps: ['540 × 120/90', '= 6 × 120', '= ₹720'] }, types: ['equalpl'] },
    { name: 'দাম বাড়ালে/কমালে লাভ-ক্ষতি বদল', identify: 'দেখলেই বুঝবে: "had he sold for ₹X more, he would have gained g%"', method: ['দুই অবস্থার % পার্থক্য বের করো (ক্ষতি→লাভ হলে যোগ, একই দিকে হলে বিয়োগ)', 'সেই % = ₹X → CP'], shortcut: 'CP = X × 100/(l + g)', ex: { q: '8% ক্ষতিতে বেচা জিনিস ₹168 বেশিতে বেচলে 6% লাভ হতো। CP?', steps: ['ফারাক = 8 + 6 = 14%', '14% = 168', 'CP = ₹1200'] }, types: ['lossgain'] },
    { name: 'ছাড়, MP ও SP', identify: 'দেখলেই বুঝবে: "marked price", "discount of d%", "sold for ₹S after discount"', method: ['SP = MP × (100 − d)/100', 'MP = SP × 100/(100 − d)', 'Discount% = Discount/MP × 100'], trap: 'SP-র উপর d% যোগ করে MP বলা।', ex: { q: '15% ছাড়ের পর দাম ₹1700। MP?', steps: ['MP × 85/100 = 1700', 'MP = 1700 × 100/85', '= ₹2000'] }, types: ['disc', 'mpfind'] },
    { name: 'Mark-up + ছাড় → লাভ%', identify: 'দেখলেই বুঝবে: "marks m% above CP and allows d% discount"', method: ['CP = 100 → MP = 100 + m', 'SP = MP × (100 − d)/100', 'লাভ% = SP − 100'], shortcut: 'Net% = m − d − md/100', trap: 'শুধু m − d বলা।', ex: { q: '50% বেশি লিখে 30% ছাড়। লাভ/ক্ষতি?', steps: ['50 − 30 − 1500/100', '= 20 − 15', '= 5% লাভ'] }, types: ['markup'] },
    { name: 'ছাড় দিয়েও লাভ: MP কত লিখবে', identify: 'দেখলেই বুঝবে: "how much above CP should he mark so that after d% discount he gains g%"', method: ['SP = CP × (100 + g)/100', 'MP = SP × 100/(100 − d)'], shortcut: 'Mark-up% = (g + d)/(100 − d) × 100', ex: { q: '20% ছাড় দিয়েও 20% লাভ চাই। কত % বেশি লিখবে?', steps: ['(20 + 20)/(100 − 20)', '= 40/80', '× 100 = 50%'] }, types: ['mpneeded'] },
    { name: 'MP, ছাড় ও লাভের টাকা থেকে CP', identify: 'দেখলেই বুঝবে: m%, d% দেওয়া, আর লাভের টাকা বা ছাড়ের টাকা দেওয়া', method: ['নিট লাভ% = m − d − md/100 → লাভের টাকা ÷ % = CP', 'অথবা ছাড়ের টাকা → MP → CP'], ex: { q: '25% বেশি লিখে 12% ছাড়; ছাড়ের পরিমাণ ₹150। CP?', steps: ['MP = 150 × 100/12 = ₹1250', 'CP = 1250 × 100/125', '= ₹1000'] }, types: ['combo'] },
    { name: 'পরপর ছাড় ও সমতুল্য ছাড়', identify: 'দেখলেই বুঝবে: "successive discounts of a% and b%", "single equivalent discount", "difference between a single discount and two successive discounts"', method: ['Equivalent = a + b − ab/100', 'তিনটে হলে পরপর তিনটে গুণক', 'ছাড়ের টাকা দেওয়া থাকলে → MP-র কত % → MP'], trap: 'a + b যোগ করা।', ex: { q: 'পরপর 20% ও 10% ছাড়ে মোট ছাড় ₹840। MP?', steps: ['সমতুল্য = 20 + 10 − 2 = 28%', '28% of MP = 840', 'MP = ₹3000'] }, types: ['succd'] },
    { name: 'Buy n get m free / x-টির দামে y-টি', identify: 'দেখলেই বুঝবে: "buy 3 get 1 free", "sells 8 articles at the price of 6"', method: ['ক্রেতা পায় (n + m), দেয় n-এর দাম', 'Discount% = m/(n + m) × 100', 'লাভ দিলে: MP × n = CP × (n + m) × (100 + p)/100'], trap: 'কেনা সংখ্যা (n) দিয়ে ভাগ করা।', ex: { q: '"Buy 4 get 1 free" — কার্যকর ছাড়?', steps: ['পায় 5টি, দেয় 4টির দাম', 'ছাড় = 1/5', '= 20%'] }, types: ['freebuy'] },
    { name: 'x-টির CP = y-টির SP', identify: 'দেখলেই বুঝবে: "cost price of x articles = selling price of y articles"', method: ['1টির CP = ₹1 ধরো', 'y-টির CP = y, SP = x', 'লাভ% = (x − y)/y × 100'], trap: 'x দিয়ে ভাগ করা।', ex: { q: '25টির CP = 20টির SP। লাভ%?', steps: ['(25 − 20)/20', '= 5/20', '× 100 = 25%'] }, types: ['xy'] },
    { name: 'লাভ/ক্ষতি = কয়েকটির SP বা CP-র সমান', identify: 'দেখলেই বুঝবে: "by selling x articles, gains/loses the SP (or CP) of y articles"', method: ['SP-র সমান লাভ → Gain% = y/(x − y) × 100', 'SP-র সমান ক্ষতি → Loss% = y/(x + y) × 100', 'CP-র সমান লাভ → y/x × 100'], ex: { q: '40টি বেচে 8টির SP-র সমান ক্ষতি। ক্ষতি%?', steps: ['CP(40) = SP(48)', 'Loss% = 8/48 × 100', '= 16⅔%'] }, types: ['xy'] },
    { name: 'a-টি ₹b-তে কিনে c-টি ₹d-তে বেচা', identify: 'দেখলেই বুঝবে: "buys oranges at 6 for ₹5 and sells at 5 for ₹6", "how many for ₹d to gain g%"', method: ['LCM(a, c) সংখ্যা ধরে CP ও SP বের করো', 'অথবা Gain% = (ad − bc)/bc × 100'], ex: { q: '₹10-এ 12টি কিনে ₹12-এ 10টি বেচলে লাভ%?', steps: ['60টি ধরি: CP = 50, SP = 72', 'লাভ = 22', '22/50 × 100 = 44%'] }, types: ['xfory'] },
    { name: 'SP-র উপর লাভ/ক্ষতি', identify: 'দেখলেই বুঝবে: "profit is p% of the selling price"', method: ['SP = 100 ধরো', 'CP = 100 − p (লাভ) বা 100 + p (ক্ষতি)', 'CP-র উপর % বের করো'], shortcut: 'Profit on CP = p/(100 − p) × 100', ex: { q: 'লাভ SP-র 25%। CP-র উপর লাভ%?', steps: ['SP = 100, লাভ = 25', 'CP = 75', '25/75 × 100 = 33⅓%'] }, types: ['spprofit'] },
    { name: 'কম দামে কিনলে ও কম দামে বেচলে', identify: 'দেখলেই বুঝবে: "had he bought at a% less and sold for ₹X less, he would have gained h%"', method: ['CP = 100 ধরে আসল SP লেখো', 'নতুন CP = 100 − a, নতুন SP = (100 − a)(100 + h)/100', 'SP-র পার্থক্য একক = ₹X'], ex: { q: '10% লাভে বেচা; 10% কমে কিনে ₹20 কমে বেচলে 20% লাভ হতো। CP?', steps: ['আসল SP = 110', 'নতুন SP = 90 × 1.2 = 108', '2 একক = ₹20 → CP = ₹1000'] }, types: ['buyless'] },
    { name: 'অসাধু দোকানদার: শুধু ভুল ওজন', identify: 'দেখলেই বুঝবে: "professes to sell at CP but uses 900 g for 1 kg"', method: ['দাম নেয় 1000 g-র, দেয় w g', 'Gain% = (1000 − w)/w × 100'], shortcut: 'Gain% = Error/(True − Error) × 100', trap: '1000 দিয়ে ভাগ করা।', ex: { q: '1 kg-র বদলে 960 g দিলে লাভ%?', steps: ['ত্রুটি = 40 g', '40/960 × 100', '= 4 1/6%'] }, types: ['weight'] },
    { name: 'ভুল ওজন + লাভ বা ক্ষতিতে বিক্রি', identify: 'দেখলেই বুঝবে: "sells at p% profit (or l% loss) and also uses w g weight" বা "20 g instead of 25 g"', method: ['আসল দেওয়া ওজনের CP = w', 'দাম নেয় পুরো ওজনের × (100 ± p)/100', 'লাভ% = (নেয় − w)/w × 100'], shortcut: 'Gain% = (100 ± p) × True/False − 100', trap: 'p% আর ত্রুটি% যোগ করা।', ex: { q: '15% ক্ষতিতে বেচেন কিন্তু 25 g-র বদলে 20 g দেন। লাভ/ক্ষতি?', steps: ['20 g-র CP = 20 ধরো', 'দাম নেয় 25 × 0.85 = 21.25', 'লাভ = 1.25/20 × 100 = 6.25%'] }, types: ['weight'] },
    { name: 'কেনায় বেশি ওজন নেয়, বেচায় কম দেয়', identify: 'দেখলেই বুঝবে: "cheats a% while buying and b% while selling"', method: ['₹100-এ পায় (100 + a), বেচে (100 − b)-তে ₹100', 'Gain% = (100 + a)/(100 − b) × 100 − 100'], ex: { q: 'কেনায় 10% বেশি নেয়, বেচায় 10% কম দেয়। লাভ%?', steps: ['110/90 × 100', '= 122.22', '− 100 = 22 2/9%'] }, types: ['weight'] },
    { name: 'Mark-up + ছাড় + ভুল ওজন', identify: 'দেখলেই বুঝবে: m% বেশি লেখে, d% ছাড়, এবং ভুল ওজন — তিনটে একসাথে', method: ['গুণক = (1 + m/100)(1 − d/100)(1000/w)', 'লাভ% = গুণক × 100 − 100'], ex: { q: '50% বেশি লিখে 20% ছাড়, 1 kg-র বদলে 900 g। লাভ%?', steps: ['1.5 × 0.8 = 1.2', '1.2 × 1000/900 = 1.333', 'লাভ = 33⅓%'] }, types: ['dishdisc'] },
    { name: 'একই SP-তে দুটি জিনিস (x% লাভ, x% ক্ষতি)', identify: 'দেখলেই বুঝবে: "sells two articles at the same price, gains x% on one and loses x% on other"', method: ['সবসময় ক্ষতি', 'Loss% = x²/100'], trap: '"No profit no loss" বলা।', ex: { q: 'একই দামে দুটি, একটিতে 20% লাভ, অন্যটিতে 20% ক্ষতি। ফল?', steps: ['x²/100 = 400/100', '= 4%', 'ক্ষতি'] }, types: ['same'] },
    { name: 'একই SP / শূন্য লাভ-ক্ষতি থেকে আলাদা CP', identify: 'দেখলেই বুঝবে: মোট CP দেওয়া, একটিতে লাভ একটিতে ক্ষতি, SP সমান বা মোট লাভ-ক্ষতি শূন্য', method: ['SP সমান → CP₁ : CP₂ = (100 + g) : (100 − l)', 'শূন্য লাভ-ক্ষতি → CP₁ : CP₂ = g : l', 'মোট CP অনুপাতে ভাগ'], ex: { q: 'মোট ₹1200-এ দুটি; একটিতে 20% ক্ষতি, অন্যটিতে 30% লাভ, মোটে লাভ-ক্ষতি শূন্য। ক্ষতিরটির CP?', steps: ['CP₁ : CP₂ = 30 : 20 = 3 : 2', 'CP₁ = 1200 × 3/5', '= ₹720'] }, types: ['twoitems'] },
    { name: 'দুটি জিনিস: মোট ফল টাকায় জানা', identify: 'দেখলেই বুঝবে: "bought two for ₹T, sold one at g% gain, other at l% loss, overall gained/lost ₹N"', method: ['x ও (T − x) ধরো', 'gx/100 − l(T − x)/100 = ±N', 'x = (±100N + lT)/(g + l)'], ex: { q: 'দুটি গরু মোট ₹5000; একটিতে 10% লাভ, অন্যটিতে 5% ক্ষতি; মোট লাভ ₹50। লাভেরটির CP?', steps: ['10x − 5(5000 − x) = 5000', '15x = 30,000', 'x = ₹2000'] }, types: ['twonet'] },
    { name: 'হাত-বদল (A → B → C)', identify: 'দেখলেই বুঝবে: "A sells to B at a% profit, B sells to C at b% loss, C pays ₹X"', method: ['শেষ দাম = CP × প্রতিটা গুণক', 'CP = শেষ দাম ÷ গুণফল'], trap: 'শতাংশ যোগ করে এক গুণক বানানো।', ex: { q: 'A 25% লাভে B-কে, B 20% ক্ষতিতে C-কে; C দিল ₹2000। A-র CP?', steps: ['গুণক = 1.25 × 0.8 = 1', 'CP = 2000 ÷ 1', '= ₹2000'] }, types: ['cyclic'] },
    { name: 'আংশিক বিক্রি: বাকিটা কত % লাভে', identify: 'দেখলেই বুঝবে: "sells 2/3 of goods at g₁% profit, at what % should he sell the rest to gain g% overall"', method: ['প্রথম অংশের লাভ (টাকায়)', 'মোট দরকারি লাভ − প্রথম অংশের লাভ = বাকি থেকে দরকার', 'বাকির CP দিয়ে ভাগ'], shortcut: 'Rest% = (d·g − n·g₁)/(d − n)', ex: { q: 'জিনিসের 2/3 অংশ 8% লাভে বেচা; পুরোটায় 18% চাই। বাকিটা?', steps: ['(3 × 18 − 2 × 8)/(3 − 2)', '= 54 − 16', '= 38% লাভ'] }, types: ['partsell'] },
    { name: 'দুই দামের জিনিস মিশিয়ে বিক্রি', identify: 'দেখলেই বুঝবে: "mixes a kg at ₹p₁ with b kg at ₹p₂ and sells at ₹s"', method: ['মোট CP = a·p₁ + b·p₂', 'মোট SP = (a + b) × s', 'লাভ% = (SP − CP)/CP × 100'], trap: 'দুই দামের সাধারণ গড় নেওয়া।', ex: { q: '₹30/kg-র 4 kg ও ₹40/kg-র 6 kg মিশিয়ে ₹43.2/kg দরে বেচলে লাভ%?', steps: ['CP = 120 + 240 = 360', 'SP = 10 × 43.2 = 432', 'লাভ = 72/360 × 100 = 20%'] }, types: ['mixsell'] },
    { name: 'আংশিক ভিন্ন ছাড় / দুই জিনিসে মোট ছাড়', identify: 'দেখলেই বুঝবে: "sells 60% goods at 10% discount and rest at 50% discount" বা "MP in ratio a : b, total discount D%"', method: ['CP = 100 → MP = 100 + m; প্রতিটা অংশের SP আলাদা', 'দুই জিনিস: মোট ছাড় = MP অনুপাতে ভারযুক্ত গড়'], ex: { q: 'MP অনুপাত 1 : 1, একটিতে 10% ছাড়, মোট ছাড় 15%। অন্যটিতে?', steps: ['MP 100 ও 100 → মোট ছাড় 30', 'প্রথমে 10', 'দ্বিতীয়টিতে 20 → 20%'] }, types: ['combdisc'] },
  ],
  mistakes: [
    'লাভ% SP-র উপর হিসাব করা — CP-র উপর হয়।',
    'ছাড়% CP-র উপর হিসাব করা — MP-র উপর হয়।',
    'Mark-up m% ও ছাড় d% হলে লাভ m − d ভাবা।',
    'পরপর ছাড় যোগ করা (20% + 10% = 30% নয়, 28%)।',
    'SP থেকে উল্টো দিকে CP বের করতে SP-র g% বিয়োগ করা।',
    'একই SP-তে x% লাভ ও x% ক্ষতিকে "লাভ-ক্ষতি নেই" ভাবা।',
    'ভুল ওজনে 1000 g (আসল) দিয়ে ভাগ করা — যে ওজন দেওয়া হয় তা দিয়ে ভাগ।',
    'Buy n get m free-তে m/n নেওয়া — m/(n + m) হবে।',
    'দুই জিনিসের লাভ% ও ক্ষতি% সরাসরি গড় করা।',
  ],
  revise: [
    'Profit% = (SP − CP)/CP × 100',
    'SP = CP × (100 + g)/100; CP = SP × 100/(100 + g)',
    'SP = MP × (100 − d)/100',
    'Net% (mark-up m, discount d) = m − d − md/100',
    'Mark-up needed = (g + d)/(100 − d) × 100',
    'Successive discounts: a + b − ab/100',
    'Buy n get m free: m/(n + m) × 100',
    'CP of x = SP of y: (x − y)/y × 100',
    'Gain = SP of y on x sold: y/(x − y) × 100; Loss = SP of y: y/(x + y) × 100',
    'False weight: (True − False)/False × 100',
    'False weight + p%: (100 + p) × True/False − 100',
    'Same SP, x% gain & x% loss: x²/100 % loss',
    'CP = (a + b)/2 when profit at a = loss at b',
    'Profit p% on SP = p/(100 − p) × 100 on CP',
    'Rest% (n/d sold at g₁%, overall g%) = (d·g − n·g₁)/(d − n)',
  ],
};

const calcs = [
  {
    id: 'pct', name: 'লাভ/ক্ষতি % বের করো', fields: [{ k: 'cp', l: 'ক্রয়মূল্য (CP)', d: 800 }, { k: 'sp', l: 'বিক্রয়মূল্য (SP)', d: 920 }],
    run: ({ cp, sp }) => {
      if (cp <= 0) return null;
      const d = sp - cp, p = (d / cp) * 100, w = d >= 0 ? 'লাভ' : 'ক্ষতি';
      return { ans: `${f(Math.abs(p))}% ${w}`, steps: [`${w} = |${f(sp)} − ${f(cp)}| = ₹${f(Math.abs(d))}`, `${w}% = ${f(Math.abs(d))}/${f(cp)} × 100`, `= ${f(Math.abs(p))}%`] };
    },
  },
  {
    id: 'sp', name: 'SP বের করো', fields: [{ k: 'cp', l: 'ক্রয়মূল্য (CP)', d: 1200 }, { k: 'p', l: 'লাভ % (ক্ষতি হলে −)', d: 15 }],
    run: ({ cp, p }) => ({ ans: '₹' + f((cp * (100 + p)) / 100), steps: ['SP = CP × (100 + p)/100', `= ${f(cp)} × ${f(100 + p)}/100`, `= ₹${f((cp * (100 + p)) / 100)}`] }),
  },
  {
    id: 'cp', name: 'CP বের করো', fields: [{ k: 'sp', l: 'বিক্রয়মূল্য (SP)', d: 1380 }, { k: 'p', l: 'লাভ % (ক্ষতি হলে −)', d: 15 }],
    run: ({ sp, p }) => (100 + p <= 0 ? null : { ans: '₹' + f((sp * 100) / (100 + p)), steps: ['CP = SP × 100/(100 + p)', `= ${f(sp)} × 100/${f(100 + p)}`, `= ₹${f((sp * 100) / (100 + p))}`] }),
  },
  {
    id: 'md', name: 'দাম বাড়িয়ে ছাড় → লাভ %', fields: [{ k: 'm', l: 'CP-র উপর বেশি লেখা %', d: 40 }, { k: 'd', l: 'ছাড় %', d: 20 }],
    run: ({ m, d }) => {
      const mp = 100 + m, dis = (mp * d) / 100, n = mp - dis - 100;
      return { ans: `${f(Math.abs(n))}% ${n >= 0 ? 'লাভ' : 'ক্ষতি'}`, steps: ['ধরি CP = 100', `MP = 100 + ${f(m)} = ${f(mp)}`, `ছাড় = ${f(mp)} × ${f(d)}/100 = ${f(dis)}`, `SP = ${f(mp - dis)}`, `SP − CP = ${f(n)} → ${f(Math.abs(n))}% ${n >= 0 ? 'লাভ' : 'ক্ষতি'}`] };
    },
  },
  {
    id: 'fw', name: 'ভুল ওজন + লাভ % → মোট লাভ', fields: [{ k: 'w', l: '1000 g-র বদলে দেওয়া ওজন (g)', d: 900 }, { k: 'p', l: 'দাবি করা লাভ % (CP-তে হলে 0)', d: 10 }],
    run: ({ w, p }) => {
      if (!(w > 0)) return null;
      const sp = 10 * (100 + p), g = ((sp - w) / w) * 100;
      return { ans: `${f(Math.abs(g))}% ${g >= 0 ? 'লাভ' : 'ক্ষতি'}`, steps: [`ধরি 1 g-র CP = ₹1 → ${f(w)} g-র CP = ₹${f(w)}`, `1000 g-র দাম নেন = 1000 × ${f(100 + p)}/100 = ₹${f(sp)}`, `(${f(sp)} − ${f(w)})/${f(w)} × 100`, `= ${f(g)}%`] };
    },
  },
];

export default { id: 'profitloss', icon: '₹', en: 'Profit, Loss & Discount', bn: 'লাভ, ক্ষতি ও ছাড়', color: '#1f9d6b', types, lessons, calcs, notes };
