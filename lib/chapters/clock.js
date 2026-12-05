import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';
import { svg, line, circle, text, dot, path } from '../fig.js';

const H = (h) => (h % 12 === 0 ? 12 : h % 12);
const pad = (m) => String(m).padStart(2, '0');
const hm = (h, m) => `${H(h)}:${pad(m)}`;
const tstr = (x) => {
  const t = ((Math.round(x) % 1440) + 1440) % 1440, h = Math.floor(t / 60);
  return `${H(h)}:${pad(t % 60)} ${h < 12 ? 'am' : 'pm'}`;
};
// minutes given as num/11
const m11 = (num) => { const w = Math.floor(num / 11), r = num % 11; return r ? (w ? `${w} ${r}/11` : `${r}/11`) : `${w}`; };
const past = (num, h) => `${m11(num)} min past ${H(h)}`;
const mixed = (num, den) => { const g = gcd(num, den), n = num / g, d = den / g, w = Math.floor(n / d), r = n % d; return r ? (w ? `${w} ${r}/${d}` : `${r}/${d}`) : `${w}`; };
// all times (as num/11 minutes, 0 < m < 60) between h and h+1 when the hands are θ° apart
const sols = (h, th) => [...new Set([th, -th, 360 - th, th - 360].map((k) => 2 * (30 * (h % 12) + k)))].filter((n) => n > 0 && n < 660).sort((a, b) => a - b);
const fill = (ans, list, h) => {
  const out = list.filter((n) => n > 0 && n < 660).map((n) => past(n, h));
  for (const d of [11, -11, 22, -22, 33]) out.push(past(Math.max(1, ans + d), h));
  return out;
};
const ord = ['first', 'second'], ordB = ['প্রথমবার', 'দ্বিতীয়বার'];
// "between h and h+1" in a few equivalent forms (o'clock / am / pm)
const btw = (h) => {
  const a = H(h), b = H(h + 1), r = h % 12;
  const opts = [[`between ${a} and ${b} o'clock`, `${a}টা ও ${b}টার মধ্যে`]];
  if (r >= 1 && r <= 10) opts.push([`between ${r} am and ${r + 1} am`, `সকাল ${r}টা ও ${r + 1}টার মধ্যে`], [`between ${r} pm and ${r + 1} pm`, `${r} pm ও ${r + 1} pm-এর মধ্যে`]);
  return pick(opts);
};
// ---------------- clock-face kit (drawn only with lib/fig.js primitives) ----------------
const r1 = (n) => Math.round(n * 10) / 10;
// point at clock-angle d (degrees clockwise from 12) and radius r around screen centre C
const CP = (C, r, d) => [r1(C[0] + r * Math.sin((d * Math.PI) / 180)), r1(C[1] - r * Math.cos((d * Math.PI) / 180))];
const hDeg = (h, m) => ((h % 12) * 30 + m / 2) % 360;
const mDeg = (m) => (m * 6) % 360;
function dial(C, R) {
  let s = circle(C, R, { w: 2.5 });
  for (let i = 0; i < 60; i++) if (i % 5) s += line(CP(C, R - 5, 6 * i), CP(C, R - 1.5, 6 * i), { w: 0.9 });
  for (let i = 0; i < 12; i++) s += line(CP(C, R - 10, 30 * i), CP(C, R - 1.5, 30 * i), { w: 2.4 });
  for (let n = 1; n <= 12; n++) s += text(CP(C, R - 22, 30 * n), String(n), { size: R > 90 ? 13 : 11 });
  return s;
}
const hourHand = (C, R, d, o = {}) => line(C, CP(C, R * 0.48, d), { w: o.dash ? 3 : 5.5, dash: o.dash });
const minHand = (C, R, d, o = {}) => line(C, CP(C, R - 32, d), { w: o.dash ? 2.2 : 3, accent: !o.dash, dash: o.dash });
const hands = (C, R, h, m) => hourHand(C, R, hDeg(h, m)) + minHand(C, R, mDeg(m)) + dot(C, { r: 4.5 });
// clockwise arc from clock-angle a0 to a1 (a1 > a0) with an accent label at its middle
function arcCW(C, r, a0, a1, label = '', lr = 14) {
  const pts = [];
  for (let d = a0; d < a1; d += 3) pts.push(CP(C, r, d));
  pts.push(CP(C, r, a1));
  return path(pts, { accent: true, w: 2.4 }) + (label ? text(CP(C, r + lr, (a0 + a1) / 2), label, { accent: true, bold: true, size: 14 }) : '');
}
// arc for the smaller (or reflex) angle between two hand directions
function between(C, r, a, b, label, reflex = false) {
  const d = (((b - a) % 360) + 360) % 360;
  const small = d <= 180 ? [a, a + d] : [b, b + 360 - d], big = d <= 180 ? [b, b + 360 - d] : [a, a + d];
  const [s, e] = reflex ? big : small;
  return arcCW(C, r, s, e, label, e - s < 14 ? 20 : 13);
}
const C1 = [200, 134], R1 = 108;
/** One clock showing h:m with the angle between the hands marked. */
const angleFig = (h, m, cap, reflex = false) => svg(text([8, 16], cap, { anchor: 'start', size: 13 }) + dial(C1, R1) + between(C1, reflex ? 40 : 60, hDeg(h, m), mDeg(m), '?', reflex) + hands(C1, R1, h, m), `Clock face at ${hm(h, m)}: hour hand ${f(hDeg(h, m))}°, minute hand ${mDeg(m)}° from 12; the ${reflex ? 'reflex ' : ''}angle between them is marked ?`);
/** Two clocks side by side: each { h, m, top, bottom } or { q: true } for an unknown face. */
function twoFig(L, Rt, aria, sep = false) {
  const R = 78, cs = [[100, 136], [300, 136]];
  let s = sep ? line([200, 34], [200, 236], { w: 1.4, dash: true }) : '';
  [L, Rt].forEach((o, i) => {
    const C = cs[i];
    s += dial(C, R) + (o.q ? text(C, '?', { accent: true, bold: true, size: 30 }) : hands(C, R, o.h, o.m));
    if (o.top) s += text([C[0], 28], o.top, { size: 12, bold: true, accent: !!o.q });
    if (o.bottom) s += text([C[0], 238], o.bottom, { size: 12, accent: !!o.qb });
  });
  return svg(s, aria);
}
/** Clock with the hour h → h+1 sector marked (for "between h and h+1" questions). */
function windowFig(h0, h1, cap, aria) {
  const a0 = (h0 % 12) * 30, a1 = a0 + (h1 - h0) * 30;
  return svg(text([8, 16], cap, { anchor: 'start', size: 13 }) + dial(C1, R1) + arcCW(C1, R1 * 0.56, a0, a1, '?', 15) + hourHand(C1, R1, a0, { dash: true }) + minHand(C1, R1, 0, { dash: true }) + dot(C1, { r: 4.5 }), aria);
}
const hmOf = (t) => { const x = ((Math.round(t) % 1440) + 1440) % 1440; return [Math.floor(x / 60), x % 60]; };

const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DB = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];

const types = [
  {
    id: 'angle', lvl: 1, bn: 'নির্দিষ্ট সময়ে দুই কাঁটার কোণ',
    gen() {
      let h, m, raw, th;
      do { h = ri(1, 12); m = ri(1, 59); raw = Math.abs(30 * (h % 12) - 5.5 * m); th = raw > 180 ? 360 - raw : raw; } while (th === 0 || th === 180);
      const w1 = Math.abs(30 * (h % 12) - 6 * m), w2 = Math.abs(30 * (h % 12) - 5 * m), h24 = h < 12 && Math.random() < 0.25, shown = h24 ? `${h + 12}:${pad(m)} hours` : hm(h, m);
      const st = [`${h24 ? `${h + 12}:${pad(m)} = ${hm(h, m)} pm; ` : ''}সূত্র: θ = |30H − (11/2)M|`, `= |30 × ${h % 12} − 11 × ${m}/2|`, `= |${30 * (h % 12)} − ${f(5.5 * m)}| = ${f(raw)}°`];
      if (raw > 180) st.push(`180°-এর বেশি, তাই ছোট কোণ = 360° − ${f(raw)}° = ${f(th)}°`);
      else st.push(`কোণ = ${f(th)}°`);
      return mk({
        en: `Find the angle between the hour hand and the minute hand of a clock at ${shown}.`, bn: `${shown}-এ ঘড়ির ঘণ্টার কাঁটা ও মিনিটের কাঁটার মধ্যে কোণ কত?`,
        ans: th, unit: '°', wrong: [w1 > 180 ? 360 - w1 : w1, w2 > 180 ? 360 - w2 : w2, 360 - th],
        steps: st, fig: angleFig(h, m, shown),
        trick: `θ = |30H − 5.5M|; 5.5M = M × 11/2 মুখে (${m} × 11 = ${11 * m}, ÷ 2)। M ${m % 2 ? 'বিজোড় → উত্তরে .5 থাকবেই' : 'জোড় → উত্তর পূর্ণসংখ্যা'} — এতে বিকল্প অর্ধেক বাদ।`,
      });
    },
  },
  {
    id: 'move', lvl: 1, bn: 'কাঁটা কত ডিগ্রি ঘোরে',
    gen() {
      const hr = Math.random() < 0.5, h0 = ri(1, 11), E = hr ? ri(2, 60) * 5 : ri(5, 50), t1 = h0 * 60 + E;
      const a = hr ? E / 2 : 6 * E, eh = Math.floor(t1 / 60), em = t1 % 60, a0 = hr ? (h0 % 12) * 30 : 0;
      const fig = svg(text([8, 16], `${h0}:00 → ${hm(eh, em)}`, { anchor: 'start', size: 13 }) + dial(C1, R1) + arcCW(C1, hr ? 62 : 40, a0, a0 + a, '?', 14) + (hr ? hourHand(C1, R1, a0, { dash: true }) : minHand(C1, R1, 0, { dash: true })) + hands(C1, R1, eh, em), `Clock: the ${hr ? 'hour' : 'minute'} hand moves from its ${h0}:00 position (dashed) to its ${hm(eh, em)} position; the turn is marked ?`);
      return mk({ fig,
        en: `Through how many degrees does the ${hr ? 'hour' : 'minute'} hand of a clock turn from ${h0}:00 to ${hm(Math.floor(t1 / 60), t1 % 60)}?`,
        bn: `${h0}:00 থেকে ${hm(Math.floor(t1 / 60), t1 % 60)} পর্যন্ত ঘড়ির ${hr ? 'ঘণ্টার' : 'মিনিটের'} কাঁটা কত ডিগ্রি ঘোরে?`,
        ans: a, unit: '°', wrong: hr ? [6 * E, E, E / 2 + 30] : [E / 2, 5.5 * E, 5 * E],
        steps: [`সময়ের ব্যবধান = ${E} মিনিট`, hr ? 'ঘণ্টার কাঁটা: 12 ঘণ্টায় 360° → 1 মিনিটে 0.5°' : 'মিনিটের কাঁটা: 60 মিনিটে 360° → 1 মিনিটে 6°', hr ? `${E} × 0.5°` : `${E} × 6°`, `= ${f(a)}°`],
        trick: hr ? `ঘণ্টার কাঁটা: মোট মিনিট ÷ 2 = ${E} ÷ 2 — শুরুর ঘণ্টা-সংখ্যা লাগে না, শুধু ব্যবধান।` : `মিনিটের কাঁটা: মোট মিনিট × 6 = ${E} × 6 (অথবা প্রতি 10 মিনিটে 60°)।`,
      });
    },
  },
  {
    id: 'count', lvl: 1, bn: 'কতবার মিলিত / বিপরীত / সমকোণ',
    gen() {
      const th = pick([30, 40, 45, 60, 72, 100, 120, 135, 150]);
      const kind = pick([['coincide', 'একসাথে মিলিত হয় (coincide)', 11], ['point in opposite directions', 'বিপরীত দিকে থাকে (180°)', 11], ['make a right angle', 'সমকোণে থাকে (90°)', 22], ['lie in a straight line', 'একই সরলরেখায় থাকে (0° বা 180°)', 22], [`make an angle of ${th}°`, `${th}° কোণে থাকে`, 22]]);
      const days = pick([0, 1, 1, 2, 3, 4, 5, 6, 7, 10, 15, 30]), halves = days === 0 ? 1 : 2 * days, ans = kind[2] * halves;
      const pe = days === 0 ? '12 hours' : days === 1 ? pick(['a day', '24 hours']) : days === 7 ? pick(['7 days', 'a week']) : `${days} days`, pb = days === 0 ? '12 ঘণ্টায়' : days === 1 ? 'এক দিনে (24 ঘণ্টায়)' : `${days} দিনে`;
      return mk({
        en: pick([`How many times do the hands of a clock ${kind[0]} in ${pe}?`, `In ${pe}, how many times do the two hands of a clock ${kind[0]}?`]),
        bn: `${pb} ঘড়ির দুই কাঁটা কতবার ${kind[1]}?`,
        ans, wrong: [(kind[2] + 1) * halves, ans * 2, ans / 2],
        steps: [`12 ঘণ্টায় এটা ঘটে ${kind[2]} বার (${kind[2] === 11 ? '12 নয় — 11টা থেকে 1টার মধ্যে একবার বাদ যায়' : 'প্রতি মিলন-চক্রে (65 5/11 মিনিট) দুবার, তাই 11 × 2 = 22; 24 নয়'})`, `${pb}: 12 ঘণ্টার ${halves} গুণ`, `= ${kind[2]} × ${halves}`, `= ${ans} বার`],
        trick: '24 ঘণ্টায়: মিলিত 22, বিপরীত 22, সমকোণ 44, সরলরেখায় 44।',
      });
    },
  },
  {
    id: 'mirror', lvl: 1, bn: 'আয়নায় ঘড়ির প্রতিবিম্ব',
    gen() {
      let h, m;
      do { h = ri(1, 12); m = ri(0, 59); } while (h === 12 && m === 0 || h === 6 && m === 0);
      let t = 720 - ((h % 12) * 60 + m);
      if (t <= 0) t += 720;
      const mh = Math.floor(t / 60), mm = t % 60, ans = hm(mh, mm), rev = Math.random() < 0.4;
      const fig = rev
        ? twoFig({ h, m, top: 'Mirror image', bottom: hm(h, m) }, { q: true, top: 'Actual time', bottom: '?', qb: true }, `Left: mirror image of a clock showing ${hm(h, m)}; dashed line = vertical mirror; right: actual clock, time unknown`, true)
        : twoFig({ h, m, top: 'Clock', bottom: hm(h, m) }, { q: true, top: 'Mirror image', bottom: '?', qb: true }, `Left: clock showing ${hm(h, m)}; dashed line = vertical mirror; right: its mirror image, time unknown`, true);
      return mkS({ fig,
        en: rev ? `The mirror image of a clock (mirror placed vertically) shows ${hm(h, m)}. What is the actual time?` : `A clock shows ${hm(h, m)}. What time does its mirror image (mirror placed vertically) show?`,
        bn: rev ? `খাড়া আয়নায় একটি ঘড়ির প্রতিবিম্বে সময় ${hm(h, m)} দেখা যাচ্ছে। আসল সময় কত?` : `একটি ঘড়িতে সময় ${hm(h, m)}। খাড়া আয়নায় এর প্রতিবিম্বে কত সময় দেখাবে?`,
        ans, wrong: [hm(12 - (h % 12), m), hm(h, (60 - m) % 60), hm(11 - (h % 12), m), hm(mh, m), hm(mh + 1, mm), hm(mh + 11, mm), hm(h, mm), hm(mh, (mm + 30) % 60)],
        steps: [rev ? 'আয়নার নিয়ম দুদিকেই একই: আসল সময় = 11:60 − প্রতিবিম্বের সময় (12:xx হলে 23:60 থেকে)' : 'আয়নার সময় = 11:60 − দেওয়া সময় (12:xx হলে 23:60 থেকে বিয়োগ)', h === 12 ? `23:60 − ${hm(h, m)}` : `11:60 − ${hm(h, m)}`, `= ${ans}`],
        trick: 'Option elimination: যে বিকল্প + দেওয়া সময় = 12:00 (মিনিট যোগ 60 ও ঘণ্টা যোগ 11; মিনিট 0 হলে ঘণ্টা যোগ 12) সেটাই উত্তর — হিসাব ছাড়াই 5 সেকেন্ডে।',
      });
    },
  },
  {
    id: 'coin', lvl: 2, bn: 'কখন দুই কাঁটা মিলিত হয়',
    gen() {
      const h = ri(1, 10), n = 60 * h, [be, bb] = btw(h);
      return mkS({
        en: pick([`At what time ${be} will the hands of a clock coincide?`, `At what time ${be} will the hour hand and the minute hand be together?`, `When ${be} do the two hands of a clock overlap each other?`]),
        bn: `${bb} কখন ঘড়ির দুই কাঁটা মিলিত হবে (একসাথে থাকবে)?`, fig: windowFig(h, h + 1, `${H(h)} → ${H(h + 1)}: hands together at ?`, `Clock: the sector from ${H(h)} to ${H(h + 1)} is marked; dashed hands show ${H(h)}:00; find when the hands coincide`),
        ans: past(n, h), wrong: fill(n, [55 * h, 60 * h + 60, 60 * h - 60, 66 * h, 2 * (30 * h + 90)], h),
        steps: [`${h}টায় মিনিটের কাঁটা ঘণ্টার কাঁটার ${5 * h} মিনিট-ঘর পিছনে`, 'মিনিটের কাঁটা প্রতি মিনিটে 11/12 মিনিট-ঘর এগিয়ে আসে', `সময় = ${5 * h} × 12/11 = ${n}/11 মিনিট`, `= ${past(n, h)}`],
        trick: `M = 60H/11 = H × 5 5/11 মিনিট → ${h} × 5 5/11 = ${m11(n)} — প্রতি ঘণ্টায় 5 5/11 করে বাড়ে, তালিকা মনে রাখো।`,
      });
    },
  },
  {
    id: 'opp', lvl: 2, bn: 'কখন দুই কাঁটা বিপরীত দিকে',
    gen() {
      const h = pick([12, 1, 2, 3, 4, 7, 8, 9, 10, 11]), n = sols(h, 180)[0], [be, bb] = btw(h);
      return mkS({
        en: pick([`At what time ${be} will the hands of a clock point in opposite directions?`, `At what time ${be} will the hands of a clock be in the same straight line but opposite to each other?`, `When ${be} will the hands of a clock be 180° apart?`]),
        bn: `${bb} কখন ঘড়ির দুই কাঁটা বিপরীত দিকে (180°) থাকবে?`, fig: windowFig(h, h + 1, `${H(h)} → ${H(h + 1)}: hands 180° apart at ?`, `Clock: the sector from ${H(h)} to ${H(h + 1)} is marked; dashed hands show ${H(h)}:00; find when the hands are opposite`),
        ans: past(n, h), wrong: fill(n, [60 * (h % 12), ...sols(h, 90), n + 120, n - 120], h),
        steps: ['180° কোণের জন্য |30H − 5.5M| = 180', h % 12 < 6 ? `5.5M = 30 × ${h % 12} + 180 = ${30 * (h % 12) + 180}` : `5.5M = 30 × ${h % 12} − 180 = ${30 * (h % 12) - 180}`, `M = ${n / 2} × 2/11 = ${n}/11`, `= ${past(n, h)}`],
        trick: 'মিনিট-ঘরে: M = (5H ± 30) × 12/11 (6-এর আগে +, পরে −) — 30 ঘর ফাঁক; উত্তর সবসময় k/11 রূপ, তাই পূর্ণ মিনিটের বিকল্প বাদ।',
      });
    },
  },
  {
    id: 'right', lvl: 2, bn: 'কখন দুই কাঁটা সমকোণে',
    gen() {
      const h = pick([12, 1, 2, 4, 5, 7, 8, 10, 11]), S = sols(h, 90), i = ri(0, S.length - 1), n = S[i], [be, bb] = btw(h);
      return mkS({
        en: pick([`At what time ${be} will the hands of a clock be at right angles for the ${ord[i]} time?`, `${be[0].toUpperCase() + be.slice(1)}, when will the hands of a clock be perpendicular to each other for the ${ord[i]} time?`, `At what time ${be} will the hands of a clock make an angle of 90° for the ${ord[i]} time?`]),
        bn: `${bb} ${ordB[i]} কখন ঘড়ির দুই কাঁটা সমকোণে থাকবে?`, fig: windowFig(h, h + 1, `${H(h)} → ${H(h + 1)}: 90° (${ord[i]} time) at ?`, `Clock: the sector from ${H(h)} to ${H(h + 1)} is marked; dashed hands show ${H(h)}:00; find the ${ord[i]} right angle`),
        ans: past(n, h), wrong: fill(n, [...S, ...sols(h, 180), 60 * (h % 12)].filter((x) => x !== n), h),
        steps: ['90° কোণের জন্য |30H − 5.5M| = 90 বা 270', `H = ${h % 12}: সম্ভাব্য M = ${S.map((x) => m11(x)).join(' ও ')} মিনিট`, `${ordB[i]} → M = ${n}/11 মিনিট`, `= ${past(n, h)}`],
        trick: 'মিনিট-ঘরে মুখে: M = (5H ± 15) × 12/11; first = ছোট মান, second = বড় মান। 15 ঘর = 90°।',
      });
    },
  },
  {
    id: 'gain', lvl: 2, bn: 'দ্রুত / ধীর ঘড়ি কী দেখাবে',
    gen() {
      const g = ri(1, 6), up = Math.random() < 0.5, S = ri(5, 10) * 60, T = ri(2, 12), sh = S + T * 60 + (up ? 1 : -1) * T * g;
      const [sh0, sm0] = hmOf(S), [ch0, cm0] = hmOf(S + T * 60);
      return mkS({ fig: twoFig({ h: sh0, m: sm0, top: 'Set right', bottom: tstr(S) }, { h: ch0, m: cm0, top: `Correct: ${tstr(S + T * 60)}`, bottom: 'Clock shows ?', qb: true }, `Left: clock set right at ${tstr(S)}; right: correct time ${tstr(S + T * 60)}; the faulty clock reading is unknown`),
        en: `A clock ${up ? 'gains' : 'loses'} ${g} minute${g > 1 ? 's' : ''} every hour. It is set right at ${tstr(S)}. What time will it show at ${tstr(S + T * 60)} (correct time) the same day?`,
        bn: `একটি ঘড়ি প্রতি ঘণ্টায় ${g} মিনিট ${up ? 'এগিয়ে যায়' : 'পিছিয়ে পড়ে'}। ${tstr(S)}-এ সেটি ঠিক করা হলো। একই দিনে সঠিক সময় ${tstr(S + T * 60)} হলে ঘড়িটি কী সময় দেখাবে?`,
        ans: tstr(sh), wrong: [tstr(S + T * 60 - (up ? 1 : -1) * T * g), tstr(S + T * 60 + (up ? 1 : -1) * g), tstr(S + T * 60 + (up ? 1 : -1) * 2 * T * g), tstr(sh + 10)],
        steps: [`${tstr(S)} থেকে ${tstr(S + T * 60)} = ${T} ঘণ্টা`, `${T} ঘণ্টায় ঘড়ি ${up ? 'এগোয়' : 'পিছোয়'} ${T} × ${g} = ${T * g} মিনিট`, `ঘড়ি দেখাবে ${tstr(S + T * 60)} ${up ? '+' : '−'} ${T * g} মিনিট`, `= ${tstr(sh)}`],
        trick: `মোট ভুল = ঘণ্টা × ${g} = ${T * g} মিনিট; gains হলে সঠিক সময়ের পরে, loses হলে আগে — দিক দেখেই অর্ধেক বিকল্প বাদ।`,
      });
    },
  },
  {
    id: 'theta', lvl: 3, bn: 'কখন কাঁটা দুটো θ° দূরে',
    gen() {
      let h, th, S;
      do { h = ri(0, 11); th = pick([30, 45, 60, 120, 135, 150]); S = sols(h, th); } while (!S.length);
      const i = ri(0, S.length - 1), n = S[i], two = S.length > 1;
      const others = [30, 45, 60, 90, 120, 135, 150].filter((x) => x !== th).flatMap((x) => sols(h, x));
      return mkS({
        en: `At what time between ${H(h)} and ${H(h + 1)} o'clock will the hands of a clock be ${th}° apart${two ? ` for the ${ord[i]} time` : ''}?`,
        bn: `${H(h)}টা ও ${H(h + 1)}টার মধ্যে${two ? ` ${ordB[i]}` : ''} কখন ঘড়ির দুই কাঁটার মধ্যে ${th}° কোণ হবে?`, fig: windowFig(h, h + 1, `${H(h)} → ${H(h + 1)}: ${th}° apart at ?`, `Clock: the sector from ${H(h)} to ${H(h + 1)} is marked; dashed hands show ${H(h)}:00; find when the hands are ${th} degrees apart`),
        ans: past(n, h), wrong: fill(n, [...S.filter((x) => x !== n), ...others.sort(() => Math.random() - 0.5)], h),
        steps: [`|30H − 5.5M| = ${th} (অথবা ${360 - th}), H = ${h}`, `5.5M = ${30 * h} ± ${th} বা ${30 * h} ± ${360 - th}; 0 < M < 60 মানগুলো: ${S.map(m11).join(', ')}`, `${two ? ordB[i] + ' → ' : ''}M = ${n}/11 মিনিট`, `= ${past(n, h)}`],
        trick: `θ-কে মিনিট-ঘরে নাও (${th}° = ${th / 6} ঘর), তারপর M = (5H ± ${th / 6}) × 12/11 — ডিগ্রির বড় গুণ এড়ানো যায়।`,
      });
    },
  },
  {
    id: 'interval', lvl: 3, bn: 'মিলনের ব্যবধান থেকে দিনে লাভ/ক্ষতি',
    gen() {
      const M = pick([60, 61, 62, 63, 64, 65, 66, 68, 70, 72]), up = 11 * M < 720, N = pick([12, 24, 24, 48, 72]);
      const num = Math.abs(720 - 11 * M) * 60 * N, den = 11 * M, v = mixed(num, den);
      const lab = (s, g) => `${s} min ${g ? 'gain' : 'loss'}`;
      const ph = mixed(num, den * N), alt = M !== 65 ? mixed(Math.abs(65 - M) * 60 * N, M) : mixed(2 * num, den);
      return mkS({
        en: `The minute hand of a clock overtakes the hour hand at intervals of ${M} minutes of correct time. How much does the clock gain or lose in ${N === 24 ? 'a day' : N + ' hours'}?`,
        bn: `একটি ঘড়ির মিনিটের কাঁটা সঠিক সময়ের প্রতি ${M} মিনিটে ঘণ্টার কাঁটাকে ধরে ফেলে। ঘড়িটি ${N === 24 ? 'এক দিনে' : N + ' ঘণ্টায়'} কত সময় এগোয় বা পিছোয়?`,
        ans: lab(v, up), wrong: [lab(v, !up), lab(alt, up), lab(ph, up), lab(ph, !up)],
        steps: ['সঠিক ঘড়িতে কাঁটা দুটো মেলে প্রতি 720/11 = 65 5/11 মিনিটে', `এখানে মেলে ${M} মিনিটে → ঘড়ি ${up ? 'দ্রুত' : 'ধীর'}; ${M} মিনিটে পার্থক্য = |720/11 − ${M}| = ${mixed(Math.abs(720 - 11 * M), 11)} মিনিট`, `${N} ঘণ্টা = ${60 * N} মিনিটে = ${mixed(Math.abs(720 - 11 * M), 11)} × ${60 * N}/${M}`, `= ${v} মিনিট ${up ? 'এগোয় (gain)' : 'পিছোয় (loss)'}`],
        trick: '65 5/11-এর চেয়ে কম ব্যবধানে মিললে ঘড়ি এগোয়, বেশি হলে পিছোয়। 65 ধরে হিসাব করলে ভুল।',
      });
    },
  },
  {
    id: 'truetime', lvl: 3, bn: 'এগোনো ঘড়ি থেকে সঠিক সময়',
    gen() {
      const [g, base] = pick([[16, 90], [20, 72], [24, 60], [30, 48], [36, 40], [40, 36], [45, 32], [48, 30], [60, 24]]);
      let S, T, sh;
      do { S = ri(5, 10) * 60; T = base * ri(1, 120); sh = (T * (1440 + g)) / 1440; } while (S + T < 1440 + 60 || S + sh >= 2880 - 60);
      const ans = tstr(S + T), [th0, tm0] = hmOf(S), [ch1, cm1] = hmOf(S + sh);
      return mkS({ fig: twoFig({ h: th0, m: tm0, top: 'Mon: set right', bottom: tstr(S) }, { h: ch1, m: cm1, top: 'Tue: clock shows', bottom: `${tstr(S + sh)} → correct ?`, qb: true }, `Left: clock set right on Monday at ${tstr(S)}; right: on Tuesday the clock shows ${tstr(S + sh)}; correct time unknown`),
        en: `A clock gains ${g} minutes in every 24 hours. It is set right at ${tstr(S)} on Monday. What will be the correct time on Tuesday when the clock shows ${tstr(S + sh)}?`,
        bn: `একটি ঘড়ি প্রতি 24 ঘণ্টায় ${g} মিনিট এগিয়ে যায়। সোমবার ${tstr(S)}-এ এটি ঠিক করা হলো। মঙ্গলবার ঘড়িতে যখন ${tstr(S + sh)} দেখাবে, তখন সঠিক সময় কত?`,
        ans, wrong: [tstr(S + sh - g), tstr(S + sh + (sh - T)), tstr(S + T - (sh - T)), tstr(S + T + 5), tstr(S + T - 5)],
        steps: [`ঘড়িতে কেটেছে ${tstr(S)} (সোম) থেকে ${tstr(S + sh)} (মঙ্গল) = ${sh} মিনিট`, `সঠিক 1440 মিনিটে ঘড়ি চলে ${1440 + g} মিনিট`, `সঠিক সময় কেটেছে = ${sh} × 1440/${1440 + g} = ${T} মিনিট`, `${T} মিনিট = ${Math.floor(T / 60)} ঘণ্টা ${T % 60} মিনিট`, `সঠিক সময় = ${ans}`],
        trick: `অনুপাত এক লাইনে: সঠিক = ${sh} × 1440/${1440 + g} = ${sh} × ${1440 / gcd(1440, 1440 + g)}/${(1440 + g) / gcd(1440, 1440 + g)} — পুরো ${g} মিনিট বিয়োগ করা ফাঁদ।`,
      });
    },
  },
  {
    id: 'reflex', lvl: 1, bn: 'প্রবৃদ্ধ (reflex) কোণ',
    gen() {
      let h, m, raw, th;
      do { h = ri(1, 12); m = ri(1, 59); raw = Math.abs(30 * (h % 12) - 5.5 * m); th = raw > 180 ? 360 - raw : raw; } while (th === 0 || th === 180);
      const R = 360 - th, w1 = Math.abs(30 * (h % 12) - 6 * m);
      return mk({
        en: `Find the reflex angle between the hour hand and the minute hand of a clock at ${hm(h, m)}.`,
        bn: `${hm(h, m)}-এ ঘড়ির দুই কাঁটার মধ্যে প্রবৃদ্ধ কোণ (reflex angle) কত?`,
        ans: R, unit: '°', wrong: [th, 180 + th, 360 - (w1 > 180 ? 360 - w1 : w1), 180 - th], fig: angleFig(h, m, `${hm(h, m)} — reflex angle ?`, true),
        steps: [`θ = |30 × ${h % 12} − 5.5 × ${m}| = |${30 * (h % 12)} − ${f(5.5 * m)}| = ${f(raw)}°`, raw > 180 ? `ছোট কোণ = 360° − ${f(raw)}° = ${f(th)}°` : `ছোট কোণ = ${f(th)}°`, `Reflex কোণ = 360° − ${f(th)}°`, `= ${f(R)}°`],
        trick: 'Reflex = 360° − |30H − 5.5M| (ছোট কোণ নিলে) — উত্তর সবসময় 180°-এর বেশি, তাই 180°-এর কম সব বিকল্প সঙ্গে সঙ্গে বাদ।',
      });
    },
  },
  {
    id: 'ratio', lvl: 1, bn: 'এক কাঁটার ঘোরা থেকে অন্য কাঁটার ঘোরা',
    gen() {
      const E = ri(3, 150), hrFirst = Math.random() < 0.5, X = E / 2, Y = 6 * E;
      if (hrFirst) return mk({
        en: `In the time the hour hand of a clock turns through ${f(X)}°, through how many degrees does the minute hand turn?`,
        bn: `যে সময়ে ঘড়ির ঘণ্টার কাঁটা ${f(X)}° ঘোরে, সেই সময়ে মিনিটের কাঁটা কত ডিগ্রি ঘোরে?`,
        ans: Y, unit: '°', wrong: [6 * X, 11 * X, 5.5 * X, 60 * X],
        steps: [`ঘণ্টার কাঁটা প্রতি মিনিটে 0.5° ঘোরে, তাই সময় = ${f(X)} ÷ 0.5 = ${E} মিনিট`, 'মিনিটের কাঁটা প্রতি মিনিটে 6°', `${E} × 6°`, `= ${f(Y)}°`],
        trick: 'মিনিটের কাঁটা ঘণ্টার কাঁটার 12 গুণ দ্রুত (6 ÷ 0.5 = 12): সরাসরি 12 × ঘণ্টার কাঁটার ডিগ্রি।',
      });
      return mk({
        en: `In the time the minute hand of a clock turns through ${f(Y)}°, through how many degrees does the hour hand turn?`,
        bn: `যে সময়ে ঘড়ির মিনিটের কাঁটা ${f(Y)}° ঘোরে, সেই সময়ে ঘণ্টার কাঁটা কত ডিগ্রি ঘোরে?`,
        ans: X, unit: '°', wrong: [Y / 6, Y / 11, Y / 60, Y / 5.5],
        steps: [`মিনিটের কাঁটা প্রতি মিনিটে 6°, তাই সময় = ${f(Y)} ÷ 6 = ${E} মিনিট`, 'ঘণ্টার কাঁটা প্রতি মিনিটে 0.5°', `${E} × 0.5°`, `= ${f(X)}°`],
        trick: 'ঘণ্টার কাঁটার ঘোরা = মিনিটের কাঁটার ঘোরা ÷ 12।',
      });
    },
  },
  {
    id: 'strike', lvl: 2, bn: 'ঘড়ির ঘণ্টা বাজা (strikes)',
    gen() {
      if (Math.random() < 0.2) {
        const half = Math.random() < 0.5, d = pick([1, 2, 3, 5, 7, 10]), per12 = 78 + (half ? 12 : 0), ans = per12 * 2 * d;
        return mk({
          en: `A clock strikes once at 1 o'clock, twice at 2 o'clock, and so on up to 12 times at 12 o'clock${half ? ', and also once at every half hour' : ''}. How many times does it strike in ${d === 1 ? 'a day' : d + ' days'}?`,
          bn: `একটি ঘড়ি 1টায় 1বার, 2টায় 2বার … 12টায় 12বার ঘণ্টা বাজায়${half ? ', আর প্রতি আধ ঘণ্টায় 1বার করে বাজায়' : ''}। ${d === 1 ? 'এক দিনে' : d + ' দিনে'} মোট কতবার বাজে?`,
          ans, wrong: [ans / 2, 78 * d, (per12 + 12) * 2 * d, (half ? 78 * 2 * d : 90 * 2 * d)],
          steps: ['12 ঘণ্টায় ঘণ্টার বাজনা = 1 + 2 + … + 12 = 12 × 13 ÷ 2 = 78', half ? '12 ঘণ্টায় আধ ঘণ্টার বাজনা = 12 → মোট 90' : '12 ঘণ্টায় মোট 78', `এক দিনে (24 ঘণ্টা) = 2 × ${per12} = ${2 * per12}`, `${d} দিনে = ${2 * per12} × ${d} = ${ans}`],
          trick: 'এক দিনে ঘড়ির কাঁটা দু-পাক ঘোরে — 12 ঘণ্টার হিসাবকে 2 দিয়ে গুণ করতে ভুলো না।',
        });
      }
      const a = ri(3, 8), s = pick([2, 3, 4, 5, 6]), t = (a - 1) * s, b = ri(a + 2, 12), ans = (b - 1) * s;
      return mk({ fig: twoFig({ h: a, m: 0, top: `${a} o'clock`, bottom: `${a} strikes: ${t} s` }, { h: b, m: 0, top: `${b} o'clock`, bottom: `${b} strikes: ? s`, qb: true }, `Left: clock at ${a}:00, ${a} strikes take ${t} seconds; right: clock at ${b}:00, time for ${b} strikes unknown`),
        en: `A clock takes ${t} seconds to strike ${a} at ${a} o'clock. How long will it take to strike ${b} at ${b} o'clock?`,
        bn: `একটি ঘড়ি ${a}টার সময় ${a}বার ঘণ্টা বাজাতে ${t} সেকেন্ড নেয়। ${b}টার সময় ${b}বার বাজাতে কত সময় নেবে?`,
        ans, unit: ' seconds', wrong: [(t * b) / a, b * s, (b - 2) * s, ans + s],
        steps: [`${a}বার বাজলে মাঝে ফাঁক (interval) = ${a} − 1 = ${a - 1}টি`, `এক ফাঁক = ${t} ÷ ${a - 1} = ${s} সেকেন্ড`, `${b}বার বাজলে ফাঁক = ${b} − 1 = ${b - 1}টি`, `সময় = ${b - 1} × ${s} = ${ans} সেকেন্ড`],
        trick: `সময় গোনা হয় ফাঁকের সংখ্যায় (n − 1)। সরাসরি অনুপাতে ${t} × ${b}/${a} করা ভুল।`,
      });
    },
  },
  {
    id: 'spaces', lvl: 2, bn: 'কাঁটা দুটো k মিনিট-ঘর দূরে কখন',
    gen() {
      let h, k, S;
      do { h = ri(1, 11); k = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 25, 26, 28]); S = sols(h, 6 * k); } while (!S.length);
      const i = ri(0, S.length - 1), n = S[i], two = S.length > 1, g = n / 12;
      return mkS({
        en: `At what time between ${h} and ${h + 1} o'clock will the hands of a clock be ${k} minute spaces apart${two ? ` for the ${ord[i]} time` : ''}?`,
        bn: `${h}টা ও ${h + 1}টার মধ্যে${two ? ` ${ordB[i]}` : ''} কখন ঘড়ির দুই কাঁটা ${k} মিনিট-ঘর দূরে থাকবে?`, fig: windowFig(h, h + 1, `${h} → ${h + 1}: ${k} minute spaces apart at ?`, `Clock: the sector from ${h} to ${h + 1} is marked; dashed hands show ${h}:00; find when the hands are ${k} minute spaces apart`),
        ans: past(n, h), wrong: fill(n, [...S.filter((x) => x !== n), 12 * (5 * h + k), 11 * (5 * h - k), 11 * (5 * h + k), 12 * (5 * h)].filter((x) => x !== n), h),
        steps: [`${h}টায় মিনিটের কাঁটা ঘণ্টার কাঁটার ${5 * h} মিনিট-ঘর পিছনে`, `${k} ঘর ফাঁক রাখতে মিনিটের কাঁটাকে এগোতে হবে ${5 * h} ${g < 5 * h ? '−' : '+'} ${Math.abs(g - 5 * h)} = ${g} মিনিট-ঘর${Math.abs(g - 5 * h) !== k ? ` (অন্য দিক দিয়ে ফাঁক ${k} ঘর)` : ''}`, 'মিনিটের কাঁটা 60 মিনিটে 55 ঘর এগোয় → 1 ঘর এগোতে 12/11 মিনিট', `সময় = ${g} × 12/11 = ${n}/11 মিনিট`, `= ${past(n, h)}`],
        trick: 'মিনিট-ঘর পদ্ধতি: M = (5H ± k) × 12/11। ডিগ্রি পদ্ধতিতে k ঘর = 6k°, তখন M = (30H ± 6k) × 2/11 — একই উত্তর।',
      });
    },
  },
  {
    id: 'again', lvl: 3, bn: 'আবার কবে সঠিক সময় দেখাবে',
    gen() {
      const obj = pick([['clock', 'ঘড়ি'], ['watch', 'হাতঘড়ি'], ['wall clock', 'দেয়ালঘড়ি']]), up = Math.random() < 0.5;
      if (Math.random() < 0.4) {
        const s = pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60, 72, 75, 90]), days = 1800 / s, gpd = (24 * s) / 60;
        return mk({
          en: `A ${obj[0]} ${up ? 'gains' : 'loses'} ${s} seconds every hour. If it is set right now, after how many days will it again show the correct time?`,
          bn: `একটি ${obj[1]} প্রতি ঘণ্টায় ${s} সেকেন্ড ${up ? 'এগিয়ে যায়' : 'পিছিয়ে পড়ে'}। এখন ঠিক করে দিলে কত দিন পরে সেটি আবার সঠিক সময় দেখাবে?`,
          ans: days, unit: ' days', wrong: [2 * days, days / 2, 720 / s, 60 * days / 24],
          steps: [`প্রতি দিনে ${up ? 'এগোয়' : 'পিছোয়'} = 24 × ${s} সেকেন্ড = ${24 * s} সেকেন্ড = ${f(gpd)} মিনিট`, `আবার সঠিক দেখাতে মোট ${up ? 'এগোতে' : 'পিছোতে'} হবে 12 ঘণ্টা = 720 মিনিট`, `দিন = 720 ÷ ${f(gpd)}`, `= ${days} দিন`],
          trick: 'ঘড়ির মুখ 12 ঘণ্টার — 720 মিনিট এগোলে/পিছোলে কাঁটা আবার ঠিক জায়গায় আসে, 24 ঘণ্টা নয়।',
        });
      }
      const g = pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48, 60]), days = 720 / g;
      return mk({
        en: `A ${obj[0]} ${up ? 'gains' : 'loses'} ${g} minutes every day. If it is set right now, after how many days will it again show the correct time?`,
        bn: `একটি ${obj[1]} প্রতিদিন ${g} মিনিট ${up ? 'এগিয়ে যায়' : 'পিছিয়ে পড়ে'}। এখন ঠিক করে দিলে কত দিন পরে সেটি আবার সঠিক সময় দেখাবে?`,
        ans: days, unit: ' days', wrong: [1440 / g, 360 / g, 60 / g * 24],
        steps: [`প্রতিদিন ${up ? 'এগোয়' : 'পিছোয়'} ${g} মিনিট`, 'আবার সঠিক দেখাতে মোট পার্থক্য হতে হবে 12 ঘণ্টা = 720 মিনিট', `দিন = 720 ÷ ${g}`, `= ${days} দিন`],
        trick: '1440 (24 ঘণ্টা) দিয়ে ভাগ করা ভুল — সাধারণ ঘড়িতে 12 ঘণ্টা পার্থক্যেই একই সময় দেখায়।',
      });
    },
  },
  {
    id: 'twoclock', lvl: 3, bn: 'দুটো ঘড়ির পার্থক্য',
    gen() {
      const same = Math.random() < 0.35;
      let a, b;
      if (same) { do { a = ri(2, 9); b = ri(1, 8); } while (b >= a); } else { a = ri(1, 6); b = ri(1, 6); }
      const rel = same ? a - b : a + b, T = ri(2, 12), D = rel * T, S = ri(6, 10) * 60;
      const ans = tstr(S + T * 60), alt = same ? a + b : Math.max(1, Math.abs(a - b)), [wh, wm] = hmOf(S);
      return mkS({ fig: twoFig({ h: wh, m: wm, top: 'Both set right', bottom: tstr(S) }, { q: true, top: `Gap = ${D} min`, bottom: 'correct time ?', qb: true }, `Left: both clocks set right at ${tstr(S)}; right: unknown correct time when the first clock is ${D} minutes ahead of the second`),
        en: `Two clocks are set right at ${tstr(S)}. One gains ${a} minute${a > 1 ? 's' : ''} per hour and the other ${same ? 'gains' : 'loses'} ${b} minute${b > 1 ? 's' : ''} per hour. At what (correct) time will the first clock be ${D} minutes ahead of the second?`,
        bn: `দুটো ঘড়ি ${tstr(S)}-এ ঠিক করা হলো। একটি প্রতি ঘণ্টায় ${a} মিনিট এগোয়, অন্যটি প্রতি ঘণ্টায় ${b} মিনিট ${same ? 'এগোয়' : 'পিছোয়'}। সঠিক সময় কখন হলে প্রথম ঘড়িটি দ্বিতীয়টির চেয়ে ${D} মিনিট এগিয়ে থাকবে?`,
        ans, wrong: [tstr(S + (D / alt) * 60), tstr(S + (D / a) * 60), tstr(S + T * 60 + D), tstr(S + T * 60 - 60), tstr(S + 2 * T * 60), tstr(S + T * 60 + 60)],
        steps: [same ? `দুটোই এগোয় → প্রতি ঘণ্টায় পার্থক্য বাড়ে ${a} − ${b} = ${rel} মিনিট` : `একটি এগোয়, একটি পিছোয় → প্রতি ঘণ্টায় পার্থক্য বাড়ে ${a} + ${b} = ${rel} মিনিট`, `${D} মিনিট পার্থক্য হতে সময় = ${D} ÷ ${rel} = ${T} ঘণ্টা`, `সঠিক সময় = ${tstr(S)} + ${T} ঘণ্টা`, `= ${ans}`],
        trick: 'একটা এগোলে আর একটা পিছোলে হার যোগ হয়; দুটোই এগোলে বিয়োগ — ঠিক Boats/Trains-এর আপেক্ষিক গতির মতো।',
      });
    },
  },
  {
    id: 'correctat', lvl: 3, bn: 'ধীর থেকে দ্রুত: কখন ঠিক সময় দেখিয়েছিল',
    gen() {
      let a, b, u, G;
      do { a = ri(1, 9); b = ri(1, 9); u = ri(1, 12); G = (a + b) * u; } while (a === b || G < 20 || G > 170);
      const gain = Math.random() < 0.5, S = pick([6, 7, 8, 9, 10, 11]) * 60 + pick([0, 0, 30]), t0 = 1440 + S, t2 = t0 + G * 60, tc = t0 + a * u * 60;
      const dE = (t) => DN[Math.floor(t / 1440) % 7], dB = (t) => DB[Math.floor(t / 1440) % 7], lbl = (t) => `${dE(t)}, ${tstr(t)}`;
      const [ka, kb] = hmOf(S), [kc, kd] = hmOf(t2), fig = twoFig({ h: ka, m: kb, top: `Mon ${tstr(S)}`, bottom: `${a} min ${gain ? 'slow' : 'fast'}` }, { h: kc, m: kd, top: `${dE(t2).slice(0, 3)} ${tstr(t2)}`, bottom: `${b} min ${gain ? 'fast' : 'slow'} → correct when?`, qb: true }, `Correct times: Monday ${tstr(S)} the watch was ${a} min ${gain ? 'slow' : 'fast'}; ${dE(t2)} ${tstr(t2)} it was ${b} min ${gain ? 'fast' : 'slow'}`);
      const s1 = gain ? 'slow' : 'fast', s2 = gain ? 'fast' : 'slow', b1 = gain ? 'পিছিয়ে (slow)' : 'এগিয়ে (fast)', b2 = gain ? 'এগিয়ে (fast)' : 'পিছিয়ে (slow)';
      return mkS({
        en: `A watch which ${gain ? 'gains' : 'loses'} time uniformly was ${a} minutes ${s1} at ${tstr(S)} on Monday and ${b} minutes ${s2} at ${tstr(t2)} on ${dE(t2)}. When did it show the correct time?`,
        bn: `একটি হাতঘড়ি সমানভাবে সময় ${gain ? 'এগোয়' : 'পিছোয়'}। সোমবার ${tstr(S)}-এ সেটি ${a} মিনিট ${b1} ছিল এবং ${dB(t2)} ${tstr(t2)}-এ ${b} মিনিট ${b2} ছিল। কখন সেটি সঠিক সময় দেখিয়েছিল?`,
        fig, ans: lbl(tc), wrong: [lbl(t0 + b * u * 60), lbl(t0 + G * 30), lbl(tc + 60), lbl(tc - 60), lbl(tc + 1440)],
        steps: [`সোম ${tstr(S)} থেকে ${dB(t2)} ${tstr(t2)} = ${G} ঘণ্টা`, `এই ${G} ঘণ্টায় মোট ${gain ? 'এগিয়েছে' : 'পিছিয়েছে'} ${a} + ${b} = ${a + b} মিনিট`, `সঠিক হতে ${a} মিনিট ${gain ? 'এগোতে' : 'পিছোতে'} হবে → সময় = ${G} × ${a}/${a + b} = ${a * u} ঘণ্টা`, `সোম ${tstr(S)} + ${a * u} ঘণ্টা`, `= ${lbl(tc)}`],
        trick: 'মোট পরিবর্তন = a + b (একবার slow, একবার fast বলে যোগ)। প্রথম a মিনিটের অংশটুকু সময়ের ভাগে নাও: G × a/(a + b)।',
      });
    },
  },
  {
    id: 'window', lvl: 2, bn: 'নির্দিষ্ট সময়-সীমায় কতবার সমকোণ / মিলিত / বিপরীত',
    gen() {
      const EV = [[0, 'coincide', 'মিলিত হয়'], [180, 'point in opposite directions', 'বিপরীত দিকে থাকে'], [90, 'make a right angle', 'সমকোণে থাকে'], [90, 'be perpendicular to each other', 'পরস্পর লম্ব থাকে']];
      let ev, a, len, T, ins;
      do {
        ev = pick(EV); a = ri(0, 11); len = ri(2, 8); const th = ev[0], set = new Set();
        for (let k = -1; k <= 12; k++) for (const sg of [1, -1]) { const num = 2 * (360 * k + sg * th); if (num >= 0 && num <= 7920) set.add(num); }
        T = [...set].sort((x, y) => x - y); ins = T.filter((n) => n > 660 * a && n < 660 * (a + len));
      } while (a + len > 12 || T.includes(660 * a) || T.includes(660 * (a + len)));
      const pm = Math.random() < 0.5, lab = (h) => (h % 12 === 0 ? (pm !== (h === 0) ? '12 midnight' : '12 noon') : `${H(h)} ${pm ? 'pm' : 'am'}`);
      const labB = (h) => (h % 12 === 0 ? (pm !== (h === 0) ? 'রাত 12টা' : 'দুপুর 12টা') : `${H(h)} ${pm ? 'pm' : 'am'}`);
      const tm = (n) => { const h = Math.floor(n / 660), r = n % 660; return `${H(h)}:${String(Math.floor(r / 11)).padStart(2, '0')}${r % 11 ? ` ${r % 11}/11` : ''}`; };
      const ans = ins.length, naive = ev[0] === 90 ? 2 * len : len;
      return mk({ fig: windowFig(a, a + len, `${lab(a)} → ${lab(a + len)}: how many times?`, `Clock: the sector from ${lab(a)} to ${lab(a + len)} is marked; count the times the hands ${ev[1]}`),
        en: `How many times do the hands of a clock ${ev[1]} between ${lab(a)} and ${lab(a + len)}?`,
        bn: `${labB(a)} থেকে ${labB(a + len)}-এর মধ্যে ঘড়ির দুই কাঁটা কতবার ${ev[2]}?`,
        ans, wrong: [naive, ans + 1, ans - 1, naive + 1],
        steps: [`${ev[0]}° হওয়ার সময়: ${ev[0] ? `M = (2/11)(30H ± ${ev[0]})` : 'M = 60H/11'} — প্রতি ঘণ্টায় খুঁজে দেখো`, `এই সীমার মধ্যে সময়গুলো: ${ins.map(tm).join(', ')}`, `মোট ${ans} বার`],
        trick: ev[0] === 90 ? 'সমকোণ সাধারণত প্রতি ঘণ্টায় 2 বার, কিন্তু 2–4 ও 8–10-এর মধ্যে 3:00 ও 9:00 ভাগাভাগি হয় — তাই ঘণ্টা × 2 সরাসরি নয়।' : 'মিলন/বিপরীত প্রতি 65 5/11 মিনিটে একবার — 11–1 (মিলন) বা 5–7 (বিপরীত)-এর মধ্যে মাত্র একবার।',
      });
    },
  },
  {
    id: 'actualhr', lvl: 2, bn: 'ভুল ঘড়ি দেখাচ্ছে X — সঠিক সময় কত',
    gen() {
      const g = pick([1, 2, 3, 4, 5, 6, 10, 12, 15]), up = Math.random() < 0.5, rate = 60 + (up ? g : -g);
      let k, S, shown;
      do { k = ri(2, 12); S = ri(5, 11) * 60 + pick([0, 0, 30]); shown = rate * k; } while (S + Math.max(shown, 60 * k) > 1440 - 30);
      const ans = tstr(S + 60 * k), sg = up ? 1 : -1, [ah0, am0] = hmOf(S), [ah1, am1] = hmOf(S + shown);
      return mkS({ fig: twoFig({ h: ah0, m: am0, top: 'Set right', bottom: tstr(S) }, { h: ah1, m: am1, top: 'Clock shows', bottom: `${tstr(S + shown)} → correct ?`, qb: true }, `Left: clock set right at ${tstr(S)}; right: the faulty clock shows ${tstr(S + shown)}; correct time unknown`),
        en: `A clock ${up ? 'gains' : 'loses'} ${g} minute${g > 1 ? 's' : ''} every hour. It is set right at ${tstr(S)}. When the clock shows ${tstr(S + shown)} the same day, what is the correct time?`,
        bn: `একটি ঘড়ি প্রতি ঘণ্টায় ${g} মিনিট ${up ? 'এগিয়ে যায়' : 'পিছিয়ে পড়ে'}। ${tstr(S)}-এ সেটি ঠিক করা হলো। একই দিনে ঘড়িতে যখন ${tstr(S + shown)} দেখাবে, তখন সঠিক সময় কত?`,
        ans, wrong: [tstr(S + shown - sg * Math.round((g * shown) / 60)), tstr(S + shown + sg * g * k), tstr(S + shown - sg * g), tstr(S + 60 * k + 10), tstr(S + 60 * k - 10), tstr(S + 60 * k + 15), tstr(S + 60 * k - 5)],
        steps: [`ঘড়িতে কেটেছে ${tstr(S)} → ${tstr(S + shown)} = ${shown} মিনিট`, `সঠিক 60 মিনিটে ঘড়ি চলে 60 ${up ? '+' : '−'} ${g} = ${rate} মিনিট`, `সঠিক সময় কেটেছে = ${shown} × 60/${rate} = ${60 * k} মিনিট = ${k} ঘণ্টা`, `সঠিক সময় = ${tstr(S)} + ${k} ঘণ্টা = ${ans}`],
        trick: `সঠিক : ঘড়ি = 60 : ${rate} → ঘড়ির ${shown} মিনিট × 60/${rate} = ${60 * k} মিনিট; বিকল্পে শুরুর সময় + ${k} ঘণ্টা খোঁজো।`,
      });
    },
  },
  {
    id: 'hpos', lvl: 1, bn: 'ঘণ্টার কাঁটার অবস্থান থেকে সময়',
    gen() {
      let t; do { t = ri(12, 719); } while (t % 60 === 0);
      const X = t / 2, h = Math.floor(t / 60), m = t % 60, ans = hm(h, m), pm = Math.random() < 0.5;
      const fig = svg(text([8, 16], `Hour hand ${f(X)}° from 12`, { anchor: 'start', size: 13 }) + dial(C1, R1) + arcCW(C1, 30, 0, X, `${f(X)}°`, 18) + hourHand(C1, R1, X) + dot(C1, { r: 4.5 }) + text([C1[0], C1[1] + 34], '?', { accent: true, bold: true, size: 22 }), `Clock face: the hour hand is ${f(X)} degrees clockwise from 12; the time is unknown`);
      return mkS({
        en: `The hour hand of a clock is ${f(X)}° clockwise from the 12 mark (${pm ? 'after noon' : 'after midnight'}). What time does the clock show?`,
        bn: `একটি ঘড়ির ঘণ্টার কাঁটা 12-এর দাগ থেকে ঘড়ির কাঁটার দিকে ${f(X)}° দূরে (${pm ? 'দুপুর 12টার পরে' : 'রাত 12টার পরে'})। ঘড়িতে কত সময়?`,
        ans: `${ans} ${pm ? 'pm' : 'am'}`, fig,
        wrong: [hm(Math.floor(X / 30), Math.round(X % 30)), hm(h, (m + 30) % 60), hm(h + 1, m), hm(h, Math.round(X / 6) % 60), hm(h + 11, m), hm(h, (m + 10) % 60)].map((w) => `${w} ${pm ? 'pm' : 'am'}`),
        steps: ['ঘণ্টার কাঁটা প্রতি মিনিটে 0.5° ঘোরে', `12টা থেকে কেটেছে = ${f(X)} ÷ 0.5 = ${t} মিনিট`, `${t} মিনিট = ${h} ঘণ্টা ${m} মিনিট`, `সময় = ${ans} ${pm ? 'pm' : 'am'}`],
        trick: `ডিগ্রি × 2 = 12টা থেকে মিনিট (${f(X)} × 2 = ${t}); 30° দিয়ে ভাগ করলে ঘণ্টা ${h}, ভাগশেষ ${f(X - 30 * h)}° × 2 = ${m} মিনিট।`,
      });
    },
  },
  {
    id: 'water', lvl: 2, bn: 'জলে ঘড়ির প্রতিবিম্ব (water image)',
    gen() {
      let h, m; do { h = ri(1, 12); m = ri(0, 59); } while (m === 30 && (h === 6 || h === 12));
      const raw = 1110 - (h * 60 + m), w = raw >= 780 ? raw - 720 : raw, ans = hm(Math.floor(w / 60), w % 60);
      let mi = 720 - ((h % 12) * 60 + m); if (mi <= 0) mi += 720;
      const mir = hm(Math.floor(mi / 60), mi % 60);
      const fig = svg(dial([100, 120], 78) + hands([100, 120], 78, h, m) + text([100, 24], `Clock ${hm(h, m)}`, { size: 12, bold: true }) + dial([300, 120], 78) + text([300, 120], '?', { accent: true, bold: true, size: 30 }) + text([300, 24], 'Water image', { size: 12, bold: true, accent: true }) + line([20, 226], [380, 226], { w: 1.6, dash: true }) + text([200, 244], 'water surface (horizontal mirror)', { size: 11 }), `Left: clock showing ${hm(h, m)}; right: its water image, time unknown; dashed line is the water surface`);
      return mkS({
        en: `A clock shows ${hm(h, m)}. What time will its water image (reflection in water below it) show?`,
        bn: `একটি ঘড়িতে ${hm(h, m)} বাজে। নিচের জলে এর প্রতিবিম্বে (water image) কত সময় দেখাবে?`,
        ans, fig,
        wrong: [mir, hm(Math.floor(w / 60) + 1, w % 60), hm(Math.floor(w / 60) - 1, w % 60), hm(Math.floor(w / 60), (w % 60 + 30) % 60), hm(h, (90 - m) % 60)],
        steps: ['জলের প্রতিবিম্বের নিয়ম: 18:30 − দেওয়া সময় (= 17:90 − সময়)', `${m > 30 ? '17:90' : '18:30'} − ${hm(h, m)}`, `= ${Math.floor(raw / 60)}:${pad(raw % 60)}${raw >= 780 ? ` → 12 ঘণ্টা বাদ দিয়ে ${ans}` : ''}`, `যাচাই: ${hm(h, m)} + ${ans} = 18:30 (বা 6:30)`],
        trick: 'আয়না (খাড়া) = 11:60 − সময়; জল (আনুভূমিক) = 18:30 − সময়। যাচাই: মিনিট যোগফল 30 বা 90।',
      });
    },
  },
];

// lesson figures (same kit)
const FIG = svg(text([8, 16], '3:20 → hour 100°, minute 120°', { anchor: 'start', size: 13 }) + dial(C1, R1) + between(C1, 60, 100, 120, '20°') + hands(C1, R1, 3, 20), '3:20-এ ঘড়ির কাঁটা: ঘণ্টার কাঁটা 100°, মিনিটের কাঁটা 120°, মাঝের কোণ 20°');
const FIG_MIR = twoFig({ h: 4, m: 25, top: 'Clock', bottom: '4:25' }, { h: 7, m: 35, top: 'Mirror image', bottom: '7:35' }, 'বাঁয়ে ঘড়িতে 4:25, ডানে খাড়া আয়নায় তার প্রতিবিম্ব 7:35', true);
const FIG_FAST1 = svg(text([8, 16], '7:30 — angle = |210 − 165| = 45°', { anchor: 'start', size: 13 }) + dial(C1, R1) + between(C1, 60, hDeg(7, 30), mDeg(30), '45°') + hands(C1, R1, 7, 30), '7:30-এ কোণ 45°');
const FIG_FAST2 = windowFig(4, 5, '4 → 5: 90° at 5 5/11 and 38 2/11 min', '4টা ও 5টার মধ্যে সমকোণ: 4টা বেজে 5 5/11 ও 38 2/11 মিনিটে');


const lessons = [
  {
    t: 'ঘড়ির মুখ ও কাঁটার গতি', lvl: 1, drill: ['move', 'ratio', 'hpos'],
    points: [
      'ঘড়ির মুখ 360°, 60টি মিনিট-ঘর (minute spaces); এক মিনিট-ঘর = 6°, এক ঘণ্টা-ঘর (5 মিনিট-ঘর) = 30°।',
      'মিনিটের কাঁটা: 60 মিনিটে 360° → প্রতি মিনিটে 6°।',
      'ঘণ্টার কাঁটা: 12 ঘণ্টায় 360° → প্রতি ঘণ্টায় 30°, প্রতি মিনিটে 0.5°।',
      'মিনিটের কাঁটা ঘণ্টার কাঁটার 12 গুণ দ্রুত।',
      'আপেক্ষিক গতি = 6° − 0.5° = 5.5° প্রতি মিনিটে; অর্থাৎ ঘণ্টায় 55 মিনিট-ঘর।',
    ],
    table: [['মিনিটের কাঁটা', '6°/মিনিট = 360°/ঘণ্টা'], ['ঘণ্টার কাঁটা', '0.5°/মিনিট = 30°/ঘণ্টা'], ['আপেক্ষিক', '5.5°/মিনিট = 330°/ঘণ্টা']],
    formula: ['Minute hand: 6° per min', 'Hour hand: 0.5° per min = 30° per hour', 'Relative speed = 5.5° per min'],
    exs: [
      { q: '2:00 থেকে 2:40 পর্যন্ত ঘণ্টার কাঁটা কত ঘোরে?', steps: ['সময় = 40 মিনিট', 'ঘণ্টার কাঁটা = 40 × 0.5°', '= 20°'] },
      { q: '8:00 am থেকে 2:20 pm পর্যন্ত ঘণ্টার কাঁটা কত ডিগ্রি ঘোরে?', steps: ['সময় = 6 ঘণ্টা 20 মিনিট = 380 মিনিট', 'ঘণ্টার কাঁটা = 380 × 0.5°', '= 190°'] },
    ],
  },
  {
    t: 'নির্দিষ্ট সময়ে দুই কাঁটার কোণ', lvl: 1, drill: ['angle', 'reflex'],
    points: [
      'পদ্ধতি 1 (সূত্র): H টা M মিনিটে কোণ θ = |30H − 5.5M|।',
      'পদ্ধতি 2 (অবস্থান): 12 থেকে ঘণ্টার কাঁটা = 30H + 0.5M, মিনিটের কাঁটা = 6M; দুটোর পার্থক্যই কোণ।',
      'θ 180°-এর বেশি এলে ছোট কোণ = 360° − θ।',
      'প্রবৃদ্ধ কোণ (reflex) = 360° − ছোট কোণ।',
      'H = 12 হলে H = 0 বসাও।',
    ],
    fig: FIG,
    formula: ['θ = |30H − (11/2)M|', 'Hour hand from 12 = 30H + M/2', 'Minute hand from 12 = 6M', 'Reflex angle = 360° − θ'],
    exs: [
      { q: '7:30-এ দুই কাঁটার কোণ কত?', steps: ['θ = |30 × 7 − 5.5 × 30|', '= |210 − 165|', '= 45°'] },
      { q: '3:20-এ কোণ — অবস্থান পদ্ধতিতে।', steps: ['ঘণ্টার কাঁটা = 30 × 3 + 0.5 × 20 = 100°', 'মিনিটের কাঁটা = 6 × 20 = 120°', 'কোণ = 120° − 100° = 20°'] },
      { q: '2:50-এ ছোট কোণ ও reflex কোণ কত?', steps: ['θ = |60 − 5.5 × 50| = |60 − 275| = 215°', '180°-এর বেশি → ছোট কোণ = 360° − 215° = 145°', 'Reflex কোণ = 215°'] },
    ],
  },
  {
    t: 'আপেক্ষিক গতি: মিলন, বিপরীত, সমকোণ কতবার', lvl: 2, drill: ['count', 'window'],
    points: [
      'মিনিটের কাঁটা ঘণ্টার কাঁটাকে প্রতি 720/11 = 65 5/11 মিনিটে একবার ধরে ফেলে।',
      '12 ঘণ্টায় মিলন 11 বার (12 নয়): 11টা–1টার মাঝে মাত্র একবার (12:00-এ) মেলে।',
      '12 ঘণ্টায় বিপরীত (180°) 11 বার; সমকোণ (90°) 22 বার; সরলরেখায় (0° বা 180°) 22 বার।',
      '24 ঘণ্টায় সব সংখ্যা দ্বিগুণ: মিলন 22, বিপরীত 22, সমকোণ 44, সরলরেখা 44।',
      'যেকোনো কোণ θ (0° ও 180° বাদে) 12 ঘণ্টায় 22 বার হয়।',
      'নির্দিষ্ট সময়-সীমায় (যেমন 2 pm থেকে 5 pm) গুনতে হলে প্রতি ঘণ্টার সময়গুলো লিখে গোনো: সমকোণ 3:00 ও 9:00-এ ঠিক পূর্ণ ঘণ্টায় পড়ে, তাই 2–4 ও 8–10-এর মধ্যে 4 নয়, 3 বার।',
    ],
    table: [['', '12 ঘণ্টায় / 24 ঘণ্টায়'], ['মিলিত (0°)', '11 / 22'], ['বিপরীত (180°)', '11 / 22'], ['সমকোণ (90°)', '22 / 44'], ['সরলরেখায়', '22 / 44']],
    formula: ['Coincidence interval = 720/11 min = 65 5/11 min', 'Coincide in 12 h = 11 times', 'Right angle in 12 h = 22 times'],
    exs: [
      { q: '3 দিনে ঘড়ির কাঁটা দুটো কতবার সমকোণে থাকে?', steps: ['24 ঘণ্টায় সমকোণ = 44 বার', '3 দিনে = 44 × 3', '= 132 বার'] },
      { q: '2 pm থেকে 5 pm-এর মধ্যে কাঁটা দুটো কতবার সমকোণে?', steps: ['2–3: 2:27 3/11 (একবার; দ্বিতীয়টি 3:00-এ)', '3–4: 3:00 ও 3:32 8/11; 4–5: 4:05 5/11 ও 4:38 2/11', 'মোট = 1 + 2 + 2 = 5 বার'] },
      { q: 'কাঁটা দুটো কেন প্রতি 65 5/11 মিনিটে মেলে?', steps: ['মিলনের পরে মিনিটের কাঁটাকে পুরো 360° (60 ঘর) বেশি ঘুরতে হবে', 'আপেক্ষিক গতি 5.5°/মিনিট', 'সময় = 360 ÷ 5.5 = 720/11 = 65 5/11 মিনিট'] },
    ],
  },
  {
    t: 'H ও (H + 1)-টার মধ্যে কখন θ° — দুই পদ্ধতি', lvl: 2, drill: ['coin', 'opp', 'right', 'spaces', 'theta'],
    points: [
      'ডিগ্রি পদ্ধতি: 30H − 5.5M = ±θ থেকে M = (30H ± θ) × 2/11; যে মান 0 থেকে 60-এর মধ্যে সেটাই উত্তর।',
      'মিনিট-ঘর পদ্ধতি: H টায় মিনিটের কাঁটা 5H ঘর পিছনে; k ঘর ফাঁক রাখতে এগোতে হয় (5H ± k) ঘর; প্রতি ঘর এগোতে 12/11 মিনিট লাগে।',
      'মিলিত (θ = 0): M = 60H/11। বিপরীত (θ = 180°): M = (30H ± 180) × 2/11।',
      'সমকোণ সাধারণত ঘণ্টায় দুবার; 2–3, 3–4, 8–9, 9–10-এর মতো ঘণ্টায় একটা মান ঠিক পূর্ণ ঘণ্টায় পড়ে।',
      'কোনো মান ঋণাত্মক বা 60-এর বেশি এলে θ-র বদলে (360° − θ) নিয়ে দেখো।',
    ],
    formula: ['M = (2/11)(30H ± θ)', 'M = (12/11)(5H ± k)  (k = minute spaces)', 'Coincide: M = 60H/11', 'Opposite: M = (2/11)(30H ± 180)'],
    exs: [
      { q: '4টা ও 5টার মধ্যে কখন কাঁটা দুটো সমকোণে? (ডিগ্রি পদ্ধতি)', steps: ['M = (30 × 4 ± 90) × 2/11', 'M = 30 × 2/11 = 60/11 = 5 5/11 অথবা M = 210 × 2/11 = 420/11 = 38 2/11', 'উত্তর: 4টা বেজে 5 5/11 মিনিট ও 38 2/11 মিনিট'] },
      { q: 'একই প্রশ্ন মিনিট-ঘর পদ্ধতিতে।', steps: ['4টায় মিনিটের কাঁটা 20 ঘর পিছনে; সমকোণ = 15 ঘর', 'এগোতে হবে 20 − 15 = 5 ঘর বা 20 + 15 = 35 ঘর', 'সময় = 5 × 12/11 = 5 5/11 মিনিট এবং 35 × 12/11 = 38 2/11 মিনিট'] },
      { q: '7টা ও 8টার মধ্যে কখন কাঁটা দুটো এক সরলরেখায় কিন্তু বিপরীত দিকে?', steps: ['M = (30 × 7 − 180) × 2/11 = 30 × 2/11', '= 60/11 = 5 5/11 মিনিট', 'উত্তর: 7টা বেজে 5 5/11 মিনিট'] },
    ],
  },
  {
    t: 'আয়না ও জলে প্রতিবিম্ব, ঘণ্টা বাজা', lvl: 2, drill: ['mirror', 'water', 'strike'],
    points: [
      'খাড়া আয়নায় ঘড়ির প্রতিবিম্ব = 11:60 − দেওয়া সময় (12:xx হলে 23:60 থেকে বিয়োগ)।',
      'যাচাই: আসল সময় + আয়নার সময় = 12:00।',
      'জলে প্রতিবিম্ব (আনুভূমিক আয়না, উপর-নিচ উল্টে যায়): প্রচলিত নিয়ম 18:30 − সময় (= 17:90 − সময়); যোগফল 6:30 বা 18:30।',
      'n বার ঘণ্টা বাজলে মাঝে (n − 1)টা ফাঁক থাকে; সময় গোনা হয় ফাঁকে।',
      '1টায় 1বার … 12টায় 12বার বাজলে 12 ঘণ্টায় মোট 78 বার, দিনে 156 বার।',
    ],
    fig: FIG_MIR,
    formula: ['Water image = 18:30 − Given time (= 17:90 − Given time)', 'Mirror time = 11:60 − Given time', 'Time to strike n = (n − 1) × interval', 'Strikes in 12 h = 1 + 2 + … + 12 = 78'],
    exs: [
      { q: 'ঘড়িতে 4:25 হলে আয়নায় কত দেখাবে?', steps: ['11:60 − 4:25', '= 7:35', 'যাচাই: 4:25 + 7:35 = 12:00'] },
      { q: 'ঘড়িতে 8:20 হলে জলে প্রতিবিম্বে কত দেখাবে?', steps: ['18:30 − 8:20', '= 10:10', 'যাচাই: মিনিট 20 + 10 = 30'] },
      { q: '6টায় 6বার বাজতে 30 সেকেন্ড লাগে। 12টায় 12বার বাজতে কত সময়?', steps: ['6বার → 5টি ফাঁক → এক ফাঁক = 30 ÷ 5 = 6 সেকেন্ড', '12বার → 11টি ফাঁক', 'সময় = 11 × 6 = 66 সেকেন্ড (60 নয়)'] },
    ],
  },
  {
    t: 'দ্রুত ও ধীর ঘড়ি', lvl: 3, drill: ['gain', 'actualhr', 'truetime', 'correctat', 'again'],
    points: [
      'gains মানে ঘড়ি সঠিক সময়ের চেয়ে বেশি দেখায়; loses মানে কম দেখায়।',
      'দিনে g মিনিট এগোলে: সঠিক 1440 মিনিটে ঘড়ি চলে (1440 + g) মিনিট — অনুপাত দিয়ে সঠিক সময় বের করো।',
      'একবার a মিনিট slow, পরে b মিনিট fast হলে মোট পরিবর্তন (a + b); সঠিক ছিল G × a/(a + b) সময় পরে।',
      'আবার সঠিক সময় দেখাতে মোট 12 ঘণ্টা = 720 মিনিট এগোতে/পিছোতে হয়।',
      'ঘণ্টায় g মিনিট এগোলে: সঠিক 60 মিনিটে ঘড়ি চলে (60 + g) মিনিট; ঘড়ির সময় থেকে সঠিক সময় = ঘড়ির সময় × 60/(60 + g)।',
      'দুটো ঘড়ি: একটি এগোয় আর একটি পিছোয় হলে প্রতি ঘণ্টায় পার্থক্য (a + b); দুটোই এগোলে (a − b)।',
    ],
    formula: ['True time elapsed = Clock time elapsed × 1440 / (1440 + g)', 'Correct after = G × a / (a + b)', 'Days to be correct again = 720 ÷ (gain per day in min)'],
    exs: [
      { q: 'একটি ঘড়ি 24 ঘণ্টায় 10 মিনিট এগোয়। সোমবার 8 am-এ ঠিক করা হলো। মঙ্গলবার ঘড়িতে 1 pm হলে সঠিক সময় কত?', steps: ['ঘড়িতে কেটেছে 8 am (সোম) → 1 pm (মঙ্গল) = 29 ঘণ্টা = 1740 মিনিট', 'সঠিক সময় কেটেছে = 1740 × 1440/1450 = 1728 মিনিট = 28 ঘণ্টা 48 মিনিট', 'সঠিক সময় = 8 am + 28:48 = মঙ্গলবার 12:48 pm'] },
      { q: 'একটি ঘড়ি সোমবার 8 am-এ 5 মিনিট slow এবং মঙ্গলবার 8 pm-এ 10 মিনিট fast ছিল। কখন সঠিক ছিল?', steps: ['ব্যবধান = 36 ঘণ্টা, মোট এগোনো = 5 + 10 = 15 মিনিট', 'সঠিক হতে 5 মিনিট এগোতে হবে → 36 × 5/15 = 12 ঘণ্টা', 'উত্তর: সোমবার 8 pm'] },
      { q: 'একটি ঘড়ি প্রতিদিন 8 মিনিট পিছোয়। কত দিন পরে আবার সঠিক সময় দেখাবে?', steps: ['পিছোতে হবে 720 মিনিট', '720 ÷ 8', '= 90 দিন'] },
    ],
  },
  {
    t: 'মিলনের ব্যবধান থেকে লাভ-ক্ষতি', lvl: 3, drill: ['interval', 'twoclock'],
    points: [
      'সঠিক ঘড়িতে কাঁটা দুটো প্রতি 65 5/11 মিনিটে মেলে।',
      'সঠিক সময়ের M মিনিটে মিললে: M < 65 5/11 হলে ঘড়ি দ্রুত (gain), M > 65 5/11 হলে ধীর (loss)।',
      'M মিনিটে লাভ/ক্ষতি = |720/11 − M| মিনিট; তারপর ঐকিক নিয়মে দিনের হিসাব।',
      '65 ধরে হিসাব করলে উত্তর ভুল আসে — ভগ্নাংশটা রাখতেই হবে।',
    ],
    formula: ['Gain/loss in M min = |720/11 − M|', 'Gain/loss per day = |720/11 − M| × 1440 / M'],
    exs: [
      { q: 'একটি ঘড়ির কাঁটা দুটো সঠিক সময়ের প্রতি 64 মিনিটে মেলে। দিনে কত এগোয়?', steps: ['প্রতি 64 মিনিটে এগোয় 720/11 − 64 = 16/11 মিনিট', 'দিনে = 16/11 × 1440/64 = 16/11 × 22.5', '= 360/11 = 32 8/11 মিনিট (gain)'] },
      { q: 'কাঁটা দুটো প্রতি 66 মিনিটে মিললে দিনে কত পিছোয়?', steps: ['প্রতি 66 মিনিটে পিছোয় 66 − 720/11 = 6/11 মিনিট', 'দিনে = 6/11 × 1440/66', '= 1440/121 = 11 109/121 মিনিট (loss)'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['angle', 'mirror', 'right', 'coin', 'actualhr'],
    points: [
      'কোণ: θ = |30H − 5.5M|; 5.5M = 11M/2 মুখে। M বিজোড় হলে উত্তরে .5 থাকবেই, জোড় হলে পূর্ণসংখ্যা — বিকল্প অর্ধেক বাদ।',
      'পূর্ণ ঘণ্টায় কোণ = 30H; প্রতি মিনিটে কোণ 5.5° করে বদলায় (মিনিটের কাঁটা ঘণ্টার কাঁটার পিছনে থাকলে কমে, সামনে থাকলে বাড়ে)।',
      'মিলন/বিপরীত/সমকোণের সময় সবসময় k/11 মিনিট রূপে (3:00, 9:00, 6:00-এর মতো ব্যতিক্রম বাদে) — /11 নেই এমন বিকল্প বাদ।',
      'মিনিট-ঘর পদ্ধতি সবচেয়ে দ্রুত: M = (5H ± k) × 12/11; মিলন k = 0, সমকোণ k = 15, বিপরীত k = 30।',
      'মিলনের তালিকা: H × 5 5/11 মিনিট — 1:05 5/11, 2:10 10/11, 3:16 4/11, 4:21 9/11 …',
      'আয়না: যোগফল 11:60 (12:00); জল: যোগফল 18:30 — বিকল্পের সঙ্গে দেওয়া সময় যোগ করে মেলাও।',
      'ভুল ঘড়ি: সঠিক : ঘড়ি = 60 : (60 ± g) (ঘণ্টায়) বা 1440 : (1440 ± g) (দিনে) — অনুপাত, বিয়োগ নয়।',
      'আবার ঠিক সময়: 720 ÷ (দিনে মিনিট gain/loss); ঘণ্টা বাজা: (n − 1) ফাঁক।',
    ],
    fig: FIG_FAST1,
    formula: ['θ = |30H − (11/2)M|', 'M = (12/11)(5H ± k), k = 0, 15, 30', 'Mirror = 11:60 − T, Water = 18:30 − T', 'True : Clock = 60 : (60 ± g)'],
    exs: [
      { q: '7:30-এ কোণ — 10 সেকেন্ডে।', fig: FIG_FAST1, steps: ['30H = 210, 5.5 × 30 = 165', '|210 − 165| = 45°', 'M জোড় → পূর্ণসংখ্যা উত্তর, মিলে গেল'] },
      { q: '4টা ও 5টার মধ্যে কখন সমকোণ? (মিনিট-ঘর পদ্ধতি)', fig: FIG_FAST2, steps: ['5H = 20 ঘর পিছনে, সমকোণ k = 15', '(20 − 15) × 12/11 = 60/11 = 5 5/11 মিনিট', '(20 + 15) × 12/11 = 420/11 = 38 2/11 মিনিট'] },
      { q: 'ঘণ্টায় 5 মিনিট এগোনো ঘড়ি 9 am-এ ঠিক করা হলো; ঘড়িতে 4:00 pm হলে সঠিক সময়?', steps: ['ঘড়িতে কেটেছে 7 ঘণ্টা = 420 মিনিট', 'সঠিক = 420 × 60/65 = 387 9/13 মিনিট', '= 6 ঘণ্টা 27 9/13 মিনিট → 3:27 9/13 pm'] },
    ],
  },
];

const calcs = [
  {
    id: 'angle', name: 'দুই কাঁটার কোণ', fields: [{ k: 'h', l: 'ঘণ্টা (1–12)', d: 7 }, { k: 'm', l: 'মিনিট (0–59)', d: 30 }],
    run: ({ h, m }) => {
      if (!Number.isInteger(h) || h < 1 || h > 12 || m < 0 || m >= 60) return null;
      const raw = Math.abs(30 * (h % 12) - 5.5 * m), th = raw > 180 ? 360 - raw : raw;
      return { ans: `${f(th)}° (reflex ${f(360 - th)}°)`, steps: [`θ = |30 × ${h % 12} − 5.5 × ${f(m)}|`, `= |${30 * (h % 12)} − ${f(5.5 * m)}| = ${f(raw)}°`, raw > 180 ? `ছোট কোণ = 360° − ${f(raw)}° = ${f(th)}°` : `ছোট কোণ = ${f(th)}°`, `Reflex কোণ = 360° − ${f(th)}° = ${f(360 - th)}°`] };
    },
  },
  {
    id: 'when', name: 'H ও H+1 টার মধ্যে কখন θ°', fields: [{ k: 'h', l: 'ঘণ্টা H (1–12)', d: 4 }, { k: 't', l: 'কোণ θ (0–180)', d: 90 }],
    run: ({ h, t }) => {
      if (!Number.isInteger(h) || h < 1 || h > 12 || t < 0 || t > 180) return null;
      const ks = [...new Set([t, -t, 360 - t, t - 360].map((k) => (2 * (30 * (h % 12) + k)) / 11))].filter((x) => x >= 0 && x < 60).sort((a, b) => a - b);
      if (!ks.length) return { ans: 'এই ঘণ্টায় হয় না', steps: [`M = (30 × ${h % 12} ± ${f(t)}) × 2/11`, 'কোনো মান 0 থেকে 60-এর মধ্যে পড়ে না'] };
      return { ans: ks.map((x) => `${H(h)}টা বেজে ${f(x)} মিনিট`).join(' এবং '), steps: [`M = (30 × ${h % 12} ± ${f(t)}) × 2/11 (± 360 রূপসহ)`, `0 ≤ M < 60 মান: ${ks.map((x) => f(x)).join(', ')} মিনিট`, `উত্তর: ${ks.map((x) => `${H(h)}টা বেজে ${f(x)} মিনিট`).join(' ও ')}`] };
    },
  },
  {
    id: 'mirror', name: 'আয়নার সময়', fields: [{ k: 'h', l: 'ঘণ্টা (1–12)', d: 4 }, { k: 'm', l: 'মিনিট (0–59)', d: 25 }],
    run: ({ h, m }) => {
      if (!Number.isInteger(h) || !Number.isInteger(m) || h < 1 || h > 12 || m < 0 || m > 59) return null;
      let t = 720 - ((h % 12) * 60 + m);
      if (t <= 0) t += 720;
      const ans = hm(Math.floor(t / 60), t % 60);
      return { ans, steps: [`${h === 12 ? '23:60' : '11:60'} − ${hm(h, m)}`, `= ${ans}`, `যাচাই: ${hm(h, m)} + ${ans} = 12:00`] };
    },
  },
  {
    id: 'interval', name: 'মিলনের ব্যবধান থেকে লাভ/ক্ষতি', fields: [{ k: 'M', l: 'কত মিনিট পরপর মেলে', d: 64 }, { k: 'n', l: 'কত ঘণ্টার হিসাব', d: 24 }],
    run: ({ M, n }) => {
      if (!(M > 0 && n > 0)) return null;
      const d = Math.abs(720 / 11 - M), tot = (d * 60 * n) / M;
      if (d < 1e-9) return { ans: 'ঘড়িটি সঠিক', steps: ['M = 720/11 = 65 5/11 মিনিট', 'তাই কোনো লাভ-ক্ষতি নেই'] };
      return { ans: `${f(tot)} মিনিট ${M < 720 / 11 ? 'এগোয় (gain)' : 'পিছোয় (loss)'}`, steps: ['সঠিক ঘড়িতে মিলন = 720/11 ≈ 65.45 মিনিটে', `প্রতি ${f(M)} মিনিটে পার্থক্য = |720/11 − ${f(M)}| ≈ ${f(d)} মিনিট`, `${f(n)} ঘণ্টায় = ${f(d)} × ${f(60 * n)} ÷ ${f(M)} ≈ ${f(tot)} মিনিট`] };
    },
  },
  {
    id: 'strike', name: 'ঘণ্টা বাজার সময়', fields: [{ k: 'a', l: 'জানা: কতবার বাজে', d: 6 }, { k: 't', l: 'তাতে সময় (সেকেন্ড)', d: 30 }, { k: 'b', l: 'জানতে চাই: কতবার', d: 12 }],
    run: ({ a, t, b }) => {
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 2 || b < 1 || !(t > 0)) return null;
      const s = t / (a - 1);
      return { ans: `${f(s * (b - 1))} সেকেন্ড`, steps: [`ফাঁক = ${a} − 1 = ${a - 1}টি → এক ফাঁক = ${f(t)} ÷ ${a - 1} = ${f(s)} সেকেন্ড`, `${b}বার বাজলে ফাঁক = ${b - 1}টি`, `সময় = ${b - 1} × ${f(s)} = ${f(s * (b - 1))} সেকেন্ড`] };
    },
  },
];

const notes = {
  concept: [
    'ঘড়ি = গোল ট্র্যাক 360°, তাতে দুই দৌড়বিদ: মিনিটের কাঁটা (6°/মিনিট) আর ঘণ্টার কাঁটা (0.5°/মিনিট)।',
    'ঘড়ির মুখে 60টি মিনিট-ঘর; 1 ঘর = 6°, এক ঘণ্টার দাগ থেকে পরের দাগ = 5 ঘর = 30°।',
    'আপেক্ষিক গতি = 6 − 0.5 = 5.5° প্রতি মিনিট (= ঘণ্টায় 55 মিনিট-ঘর) — মিলন, বিপরীত, সমকোণ সব এখান থেকেই।',
    'H টা M মিনিটে কোণ θ = |30H − 5.5M|; 180°-এর বেশি এলে 360° থেকে বিয়োগ।',
    'উল্টো প্রশ্ন (কখন θ°): 30H − 5.5M = ±θ ⇒ M = (2/11)(30H ± θ); 0 থেকে 60-এর মধ্যের মানগুলোই উত্তর।',
    'মিনিটের কাঁটা ঘণ্টার কাঁটাকে ধরে প্রতি 720/11 = 65 5/11 মিনিটে — তাই 12 ঘণ্টায় মিলন 11 বার, 12 নয়।',
    'ভুল ঘড়ি (gain/lose): সঠিক সময় আর ঘড়ির সময় সবসময় একটা স্থির অনুপাতে চলে — ঐকিক নিয়ম/অনুপাত দিয়ে করো।',
    'ঘড়ির মুখ 12 ঘণ্টার, তাই 720 মিনিট এগোলে/পিছোলে ঘড়ি আবার ঠিক সময় দেখায়।',
    'আয়নায় (খাড়া) প্রতিবিম্ব: আসল + প্রতিবিম্ব = 12:00, তাই প্রতিবিম্ব = 11:60 − সময়।',
    'ঘণ্টা বাজার অঙ্কে সময় গোনা হয় ফাঁকে: n বার বাজলে (n − 1)টা ফাঁক।',
  ],
  patterns: [
    {
      name: 'নির্দিষ্ট সময়ে কোণ', identify: 'দেখলেই বুঝবে: "angle between the hands at 5:40" (24-ঘণ্টা রূপেও, যেমন 17:40)।',
      method: ['24-ঘণ্টা হলে 12 বিয়োগ করো', 'θ = |30H − 5.5M|', '180°-এর বেশি হলে 360° − θ'], shortcut: 'θ = |30H − (11/2)M|',
      trap: 'ঘণ্টার কাঁটার মিনিটে 0.5° সরা ভুলে 30H − 6M করা।',
      ex: { q: '5:40-এ কোণ?', steps: ['|150 − 5.5 × 40| = |150 − 220|', '= 70°'], fig: angleFig(5, 40, '5:40') }, types: ['angle'],
    },
    {
      name: 'প্রবৃদ্ধ (reflex) কোণ', identify: 'দেখলেই বুঝবে: "reflex angle" শব্দটা।',
      method: ['আগে ছোট কোণ θ', 'Reflex = 360° − θ'],
      ex: { q: '5:40-এ reflex কোণ?', steps: ['ছোট কোণ = 70°', 'Reflex = 290°'] }, types: ['reflex'],
    },
    {
      name: 'একটি কাঁটা কত ডিগ্রি ঘোরে', identify: 'দেখলেই বুঝবে: "through how many degrees does the hour hand turn from … to …"।',
      method: ['মোট মিনিট বের করো', 'ঘণ্টার কাঁটা × 0.5°, মিনিটের কাঁটা × 6°'],
      ex: { q: '9:15 am থেকে 1:45 pm ঘণ্টার কাঁটা?', steps: ['সময় = 4 ঘণ্টা 30 মিনিট = 270 মিনিট', '270 × 0.5 = 135°'] }, types: ['move'],
    },
    {
      name: 'এক কাঁটার ঘোরা থেকে অন্যটার', identify: 'দেখলেই বুঝবে: "in the time the minute hand turns x°, the hour hand turns?"।',
      method: ['মিনিটের কাঁটা ঘণ্টার কাঁটার 12 গুণ দ্রুত', 'ঘণ্টার = মিনিটের ÷ 12'],
      ex: { q: 'মিনিটের কাঁটা 216° ঘুরলে ঘণ্টার কাঁটা?', steps: ['216 ÷ 6 = 36 মিনিট', '36 × 0.5 = 18°'] }, types: ['ratio'],
    },
    {
      name: 'ঘণ্টার কাঁটার কোণ থেকে সময়', identify: 'দেখলেই বুঝবে: "the hour hand is 105° from 12; what is the time?"।',
      method: ['12টা থেকে মিনিট = কোণ ÷ 0.5', 'ঘণ্টা-মিনিটে রূপান্তর'],
      ex: { q: 'ঘণ্টার কাঁটা 12 থেকে 105° দূরে। সময়?', steps: ['105 ÷ 0.5 = 210 মিনিট', '= 3 ঘণ্টা 30 মিনিট → 3:30'] }, types: ['hpos'],
    },
    {
      name: '12 ঘণ্টা / দিনে কতবার', identify: 'দেখলেই বুঝবে: "how many times in a day do the hands coincide / are at right angles"।',
      method: ['12 ঘণ্টায়: মিলন 11, বিপরীত 11, সমকোণ 22, সরলরেখা 22, অন্য θ 22', 'দিনের সংখ্যা × 2 দিয়ে গুণ'],
      trap: '12 বা 24 ধরে নেওয়া।',
      ex: { q: '3 দিনে কতবার মিলিত হয়?', steps: ['24 ঘণ্টায় 22', '3 দিনে 66'] }, types: ['count'],
    },
    {
      name: 'নির্দিষ্ট সময়-সীমায় কতবার', identify: 'দেখলেই বুঝবে: "between 8 am and 11 am, how many times are the hands at right angles"।',
      method: ['প্রতি ঘণ্টার সমাধান M = (2/11)(30H ± θ) লেখো', 'সীমার মধ্যের সময়গুলো গোনো', 'পূর্ণ ঘণ্টায় পড়া মান (3:00, 6:00, 9:00) একবারই গোনো'],
      trap: 'ঘণ্টা × 2 বলে দেওয়া।',
      ex: { q: '8 am থেকে 11 am — কতবার সমকোণ?', steps: ['8:27 3/11, 9:00', '9:32 8/11, 10:05 5/11, 10:38 2/11', 'মোট 5 বার'] }, types: ['window'],
    },
    {
      name: 'H ও H+1-এর মধ্যে মিলন', identify: 'দেখলেই বুঝবে: "at what time between 7 and 8 will the hands coincide / be together / overlap"।',
      method: ['M = 60H/11', 'মিশ্র ভগ্নাংশে লেখো'], shortcut: 'M = 60H/11',
      ex: { q: '7টা ও 8টার মধ্যে কখন মিলিত?', steps: ['M = 420/11', '= 38 2/11 মিনিট → 7:38 2/11'] }, types: ['coin'],
    },
    {
      name: 'H ও H+1-এর মধ্যে বিপরীত', identify: 'দেখলেই বুঝবে: "opposite directions", "180° apart", "straight line but opposite"।',
      method: ['H < 6: M = (30H + 180) × 2/11', 'H ≥ 6: M = (30H − 180) × 2/11'],
      ex: { q: '2টা ও 3টার মধ্যে কখন বিপরীত?', steps: ['M = 240 × 2/11 = 480/11', '= 43 7/11 → 2:43 7/11'] }, types: ['opp'],
    },
    {
      name: 'H ও H+1-এর মধ্যে সমকোণ', identify: 'দেখলেই বুঝবে: "right angle / perpendicular" — first বা second time।',
      method: ['M = (30H ± 90) × 2/11 (দরকারে ± 270)', '0–60-এর মধ্যের মানগুলো ছোট থেকে বড় সাজাও'],
      ex: { q: '5টা ও 6টার মধ্যে কখন সমকোণ?', steps: ['M = 60 × 2/11 = 10 10/11', 'M = 240 × 2/11 = 43 7/11', 'উত্তর 5:10 10/11 ও 5:43 7/11'] }, types: ['right'],
    },
    {
      name: 'H ও H+1-এর মধ্যে যেকোনো θ°', identify: 'দেখলেই বুঝবে: "hands 40° apart between 3 and 4"।',
      method: ['M = (30H ± θ) × 2/11', 'ঋণাত্মক/60+ এলে 360° − θ রূপ দেখো'],
      ex: { q: '3টা ও 4টার মধ্যে কখন 40°?', steps: ['M = 50 × 2/11 = 9 1/11', 'M = 130 × 2/11 = 23 7/11'] }, types: ['theta'],
    },
    {
      name: 'k মিনিট-ঘর দূরে', identify: 'দেখলেই বুঝবে: "minute spaces apart"।',
      method: ['H টায় পিছনে 5H ঘর', 'এগোতে হবে (5H ± k) ঘর', 'সময় = ঘর × 12/11'], shortcut: 'M = (12/11)(5H ± k)',
      ex: { q: '6টা ও 7টার মধ্যে 5 ঘর দূরে কখন?', steps: ['(30 − 5) × 12/11 = 27 3/11', '(30 + 5) × 12/11 = 38 2/11'] }, types: ['spaces'],
    },
    {
      name: 'একই সরলরেখায় (0° বা 180°)', identify: 'দেখলেই বুঝবে: "in a straight line" (opposite বলা নেই) — দুটো উত্তর।',
      method: ['মিলন: M = 60H/11', 'বিপরীত: M = (30H ± 180) × 2/11', 'দুটোই উত্তর'],
      ex: { q: '4টা ও 5টার মধ্যে কখন এক সরলরেখায়?', steps: ['মিলন: 240/11 = 21 9/11', 'বিপরীত: 600/11 = 54 6/11'] }, types: ['coin', 'opp'],
    },
    {
      name: 'আয়নায় প্রতিবিম্ব (দুদিকেই)', identify: 'দেখলেই বুঝবে: "mirror image of the clock shows …" বা "what will the mirror show"।',
      method: ['11:60 − দেওয়া সময়', '12:xx হলে 23:60 থেকে বিয়োগ', 'যাচাই: যোগফল 12:00'],
      ex: { q: 'আয়নায় 4:50 দেখা যাচ্ছে। আসল সময়?', steps: ['11:60 − 4:50', '= 7:10'], fig: twoFig({ h: 4, m: 50, top: 'Mirror image', bottom: '4:50' }, { q: true, top: 'Actual time', bottom: '?', qb: true }, 'আয়নায় 4:50; আসল সময় ?', true) }, types: ['mirror'],
    },
    {
      name: 'ঘণ্টা বাজার সময়', identify: 'দেখলেই বুঝবে: "takes t seconds to strike n"।',
      method: ['ফাঁক = n − 1', 'এক ফাঁক = t ÷ (n − 1)', 'নতুন সময় = (m − 1) × এক ফাঁক'],
      trap: 'সরাসরি অনুপাত t × m/n।',
      ex: { q: '5বার বাজতে 8 s। 9বার?', steps: ['এক ফাঁক = 8 ÷ 4 = 2 s', '9বার = 8 × 2 = 16 s'] }, types: ['strike'],
    },
    {
      name: 'দিনে মোট কতবার বাজে', identify: 'দেখলেই বুঝবে: "strikes once at 1, twice at 2 … in a day (with half-hours)"।',
      method: ['12 ঘণ্টায় 1 + … + 12 = 78', 'আধ ঘণ্টায় একবার হলে + 12', 'দিনে × 2'],
      ex: { q: 'আধ ঘণ্টাসহ দিনে কতবার?', steps: ['12 ঘণ্টায় 78 + 12 = 90', 'দিনে 180'] }, types: ['strike'],
    },
    {
      name: 'দ্রুত/ধীর ঘড়ি কী দেখাবে', identify: 'দেখলেই বুঝবে: "gains/loses x min per hour, set right at …; what will it show at (correct) …"।',
      method: ['সঠিক কেটেছে কত ঘণ্টা', 'ঘণ্টা × x = মোট এগোনো/পিছোনো', 'gain হলে যোগ, lose হলে বিয়োগ'],
      ex: { q: 'ঘণ্টায় 3 মিনিট এগোয়, 7 am-এ ঠিক। সঠিক 3 pm-এ কী দেখাবে?', steps: ['8 ঘণ্টা × 3 = 24 মিনিট', 'দেখাবে 3:24 pm'] }, types: ['gain'],
    },
    {
      name: 'ঘড়ি X দেখাচ্ছে — সঠিক সময়', identify: 'দেখলেই বুঝবে: "when the clock shows …, what is the correct time" (ঘণ্টায় gain/lose)।',
      method: ['ঘড়িতে কেটেছে কত মিনিট', 'সঠিক 60 মিনিটে ঘড়ি চলে 60 ± g', 'সঠিক = ঘড়ির মিনিট × 60/(60 ± g)'],
      trap: 'ঘড়ির প্রতি ঘণ্টা থেকে g মিনিট বিয়োগ।',
      ex: { q: 'ঘণ্টায় 4 মিনিট এগোয়, 9 am-এ ঠিক। ঘড়িতে 8:44 pm হলে সঠিক?', steps: ['ঘড়িতে কেটেছে 704 মিনিট', 'সঠিক = 704 × 60/64 = 660 মিনিট = 11 ঘণ্টা', 'সঠিক 8:00 pm'] }, types: ['actualhr'],
    },
    {
      name: 'দিনে g মিনিট এগোয় — পরের দিনের সঠিক সময়', identify: 'দেখলেই বুঝবে: "gains x minutes in 24 hours; set right on Monday; what is the correct time on Tuesday when it shows …"।',
      method: ['ঘড়িতে কেটেছে কত মিনিট', 'সঠিক 1440 মিনিটে ঘড়ি (1440 + g)', 'সঠিক = ঘড়ির মিনিট × 1440/(1440 + g)'],
      ex: { q: 'দিনে 24 মিনিট এগোয়; সোম 9 am-এ ঠিক; মঙ্গল ঘড়িতে 3:30 pm। সঠিক?', steps: ['ঘড়িতে কেটেছে 30 ঘণ্টা 30 মিনিট = 1830 মিনিট', 'সঠিক = 1830 × 1440/1464 = 1800 মিনিট = 30 ঘণ্টা', 'মঙ্গল 3:00 pm'] }, types: ['truetime'],
    },
    {
      name: 'Slow থেকে fast — কখন ঠিক ছিল', identify: 'দেখলেই বুঝবে: "was a min slow at … and b min fast at …; when did it show the correct time"।',
      method: ['দুই সময়ের ব্যবধান G ঘণ্টা', 'মোট পরিবর্তন a + b', 'ঠিক ছিল শুরু থেকে G × a/(a + b) পরে'],
      ex: { q: 'সোম 9 am-এ 3 মিনিট slow, মঙ্গল 9 pm-এ 6 মিনিট fast। কখন ঠিক?', steps: ['G = 36 ঘণ্টা, মোট 9 মিনিট', '36 × 3/9 = 12 ঘণ্টা', 'সোমবার 9 pm'] }, types: ['correctat'],
    },
    {
      name: 'আবার কবে সঠিক সময়', identify: 'দেখলেই বুঝবে: "after how many days will it show the correct time again"।',
      method: ['দিনে কত মিনিট এগোয়/পিছোয়', 'দিন = 720 ÷ সেটা'],
      trap: '1440 দিয়ে ভাগ করা।',
      ex: { q: 'ঘণ্টায় 16 সেকেন্ড পিছোয়। কত দিনে আবার ঠিক?', steps: ['দিনে 384 s = 6.4 মিনিট', '720 ÷ 6.4 = 112.5 দিন'] }, types: ['again'],
    },
    {
      name: 'দুটো ঘড়ির পার্থক্য', identify: 'দেখলেই বুঝবে: দুটো ঘড়ি একসাথে ঠিক করা; একটি gain, অন্যটি gain/lose — কখন x মিনিট পার্থক্য।',
      method: ['বিপরীত (gain-lose) হলে হার যোগ, দুটো gain হলে বিয়োগ', 'সময় = পার্থক্য ÷ হার'],
      ex: { q: 'একটি ঘণ্টায় 3 মিনিট এগোয়, অন্যটি 2 মিনিট পিছোয়। কখন 1 ঘণ্টা পার্থক্য?', steps: ['হার = 5 মিনিট/ঘণ্টা', '60 ÷ 5 = 12 ঘণ্টা পরে'] }, types: ['twoclock'],
    },
    {
      name: 'মিলনের ব্যবধান থেকে লাভ-ক্ষতি', identify: 'দেখলেই বুঝবে: "the hands coincide every 60 / 64 / 66 minutes (of correct time)"।',
      method: ['সঠিক ব্যবধান 720/11', 'M < 720/11 → gain, M > 720/11 → loss', 'লাভ/ক্ষতি = |720/11 − M| × (মোট মিনিট)/M'],
      trap: '65 ধরে হিসাব।',
      ex: { q: 'প্রতি 60 মিনিটে মেলে। দিনে কত এগোয়?', steps: ['প্রতি 60 মিনিটে এগোয় 720/11 − 60 = 60/11', 'দিনে = 60/11 × 24 = 1440/11', '= 130 10/11 মিনিট'] }, types: ['interval'],
    },
    {
      name: 'জলে প্রতিবিম্ব (water image)', identify: 'দেখলেই বুঝবে: "water image of the clock" / ঘড়ির নিচে জল।',
      method: ['18:30 − দেওয়া সময় (মিনিট বেশি হলে 17:90 থেকে)', '13-এর বেশি ঘণ্টা এলে 12 বাদ'], shortcut: 'Water image = 18:30 − T; যাচাই: মিনিটের যোগ 30 বা 90',
      trap: 'আয়নার নিয়ম (11:60 − T) লাগিয়ে ফেলা।',
      ex: { q: '2:40-এর জলে প্রতিবিম্ব?', steps: ['17:90 − 2:40', '= 15:50 → 3:50'] }, types: ['water'],
    },
  ],
  mistakes: [
    'জলের প্রতিবিম্বে আয়নার নিয়ম লাগানো।',
    'কোণে ঘণ্টার কাঁটার 0.5°/মিনিট সরা ভুলে যাওয়া।',
    '180°-এর বেশি কোণকে ছোট কোণ বানাতে ভুলে যাওয়া (বা reflex চাইলে ছোট কোণ লেখা)।',
    '12 ঘণ্টায় মিলন 12 বার বা সমকোণ 24 বার ধরা।',
    'সময়-সীমায় সমকোণ গোনায় 3:00 / 9:00 দুবার গোনা বা বাদ দেওয়া।',
    '65 5/11-এর বদলে 65 মিনিট ধরা।',
    'ঘণ্টা বাজায় n দিয়ে ভাগ করা — ভাগ হবে (n − 1) দিয়ে।',
    'আয়নার সময় 12:00 থেকে বিয়োগ করা (মিনিট 60 ধরে 11:60 থেকে করতে হয়)।',
    'ভুল ঘড়িতে মোট gain সরাসরি বিয়োগ — আসলে অনুপাতে।',
    'আবার ঠিক হতে 720-এর বদলে 1440 মিনিট ধরা।',
  ],
  revise: [
    'Minute hand 6°/min, hour hand 0.5°/min, relative 5.5°/min',
    'θ = |30H − (11/2)M|',
    'M = (2/11)(30H ± θ)',
    'Coincide: M = 60H/11',
    'Minute spaces: M = (12/11)(5H ± k)',
    'Coincidence interval = 720/11 = 65 5/11 min',
    '12 h: coincide 11, opposite 11, right angle 22',
    '24 h: coincide 22, opposite 22, right angle 44, straight line 44',
    'Mirror time = 11:60 − given time',
    'Strike time = (n − 1) × interval',
    'Strikes in 12 h = 78 (90 with half-hours)',
    'True time = Clock time × 60/(60 ± g)  (g per hour)',
    'True time = Clock time × 1440/(1440 ± g)  (g per day)',
    'Correct at G × a/(a + b)',
    'Days to be right again = 720 ÷ (minutes gained per day)',
    'Gain per day = |720/11 − M| × 1440/M',
  ],
};

// 30-second route for every pattern that does not state one inline
const SHORT = {
  'প্রবৃদ্ধ (reflex) কোণ': 'Reflex = 360° − |30H − 5.5M| (ছোট কোণ) — উত্তর > 180°, ছোট বিকল্প বাদ',
  'একটি কাঁটা কত ডিগ্রি ঘোরে': 'Hour hand = minutes ÷ 2, Minute hand = minutes × 6 (শুধু সময়ের ব্যবধান)',
  'এক কাঁটার ঘোরা থেকে অন্যটার': 'Minute-hand turn = 12 × hour-hand turn',
  'ঘণ্টার কাঁটার কোণ থেকে সময়': 'Minutes after 12 = angle × 2; ÷ 60 → ঘণ্টা ও মিনিট',
  '12 ঘণ্টা / দিনে কতবার': '24 h: coincide 22, opposite 22, right angle 44, straight line 44 → × দিন',
  'নির্দিষ্ট সময়-সীমায় কতবার': 'প্রতি ঘণ্টায় 2 (সমকোণ) / 1 (মিলন, বিপরীত); 3:00, 9:00 (সমকোণ), 6:00 (বিপরীত), 12:00 (মিলন) ভাগাভাগি — একবার গোনো',
  'H ও H+1-এর মধ্যে বিপরীত': 'M = (5H ± 30) × 12/11 (6-এর আগে +, পরে −)',
  'H ও H+1-এর মধ্যে সমকোণ': 'M = (5H ± 15) × 12/11',
  'H ও H+1-এর মধ্যে যেকোনো θ°': 'M = (5H ± θ/6) × 12/11 — θ-কে মিনিট-ঘরে নাও',
  'একই সরলরেখায় (0° বা 180°)': 'M = 5H × 12/11 এবং (5H ± 30) × 12/11 — দুটোই উত্তর',
  'আয়নায় প্রতিবিম্ব (দুদিকেই)': 'Mirror = 11:60 − T; বিকল্প + T = 12:00 দিয়ে মেলাও',
  'ঘণ্টা বাজার সময়': 'Time = (m − 1) × t/(n − 1)',
  'দিনে মোট কতবার বাজে': 'Day = 2 × 78 = 156 (আধ ঘণ্টাসহ 180)',
  'দ্রুত/ধীর ঘড়ি কী দেখাবে': 'Shown = correct ± (hours × g)',
  'ঘড়ি X দেখাচ্ছে — সঠিক সময়': 'True elapsed = clock elapsed × 60/(60 ± g)',
  'দিনে g মিনিট এগোয় — পরের দিনের সঠিক সময়': 'True elapsed = clock elapsed × 1440/(1440 + g)',
  'Slow থেকে fast — কখন ঠিক ছিল': 'Correct at start + G × a/(a + b)',
  'আবার কবে সঠিক সময়': 'Days = 720 ÷ (minutes gained or lost per day)',
  'দুটো ঘড়ির পার্থক্য': 'Time = gap ÷ (a + b) if one gains and one loses, ÷ (a − b) if both gain',
  'মিলনের ব্যবধান থেকে লাভ-ক্ষতি': 'Gain/loss per day = |720/11 − M| × 1440/M; M < 65 5/11 ⇒ gain',
};
for (const pt of notes.patterns) if (!pt.shortcut && SHORT[pt.name]) pt.shortcut = SHORT[pt.name];
notes.revise.push('Water image = 18:30 − given time', 'Minute spaces: coincide k = 0, right angle k = 15, opposite k = 30');

export default { id: 'clock', icon: '◷', en: 'Clocks', bn: 'ঘড়ি', color: '#7c3aed', types, lessons, calcs, notes };
