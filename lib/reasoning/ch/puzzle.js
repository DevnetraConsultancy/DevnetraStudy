// Puzzles: floor / box / scheduling (days, month–date, years), flats, grid (person–city–profession),
// comparison, blood-relation-mixed floor puzzle, selection. Every puzzle: random solution → clue pool →
// greedy clue adding with a brute-force filter over all assignments until exactly one survives.
import { ri, pick, shuffle, sample, svgWrap, label } from '../kit.js';
import { mkS } from '../../util.js';
import { perms, permInv, cached, withAttr, solve, seeded, names, pickAtt, ORD, ORDB, WN, WNB, cap, introList, introListBn } from './linear.js';

const nW = (k) => WN[k] || String(k);
const th = (d) => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
const wp = (W) => { const ks = Object.keys(W), tot = ks.reduce((s, k) => s + W[k], 0); let r = Math.random() * tot; for (const k of ks) if ((r -= W[k]) < 0) return k; return ks[0]; };
const chainTxt = (all) => (all.length > 7 ? [...all.slice(0, 3), '…', ...all.slice(-3)] : all).join(' → ');
const uniqW = (ans, w) => [...new Set(w.map(String))].filter((v) => v !== String(ans));
/** Generic finishing: intro + clues + question → MCQ with reasoning steps. */
function finish(Z, intro, q, how, trick) {
  const wrong = uniqW(q.ans, q.wrong);
  if (wrong.length < 3) return null;
  const all = [Z.total, ...Z.trace];
  return mkS({
    en: `${intro.en} ${Z.clues.map((c) => c.en).join(' ')} ${q.en}`, bn: `${intro.bn} ${Z.clues.map((c) => c.bn).join(' ')} ${q.bn}`,
    ans: String(q.ans), wrong,
    steps: [how, Z.line2 || `প্রতিটি clue কিছু সম্ভাবনা বাদ দেয় — বাকি থাকা সম্ভাব্য বিন্যাস: ${chainTxt(all)}; একটাই টেকে, তাই সমাধান নিশ্চিত।`, `চূড়ান্ত টেবিল — ${Z.table()}`, ...q.why, `উত্তর: ${q.ans}`],
    trick,
  });
}

// ===================== 1-D order puzzles: floors, boxes, days =====================
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAYB = ['সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার', 'রবিবার'];
const LEX = {
  floor: {
    slot: (s) => `floor ${s + 1}`, slotB: (s) => `${s + 1} তলা`, opt: (s) => `Floor ${s + 1}`,
    nm: (x) => x, att: (it) => `the one who likes ${it}`, attB: (it) => `${it}-প্রেমী`, attG: (it) => `${it}-প্রেমীর`,
    up: 'above', dn: 'below', upB: 'উপরে', dnB: 'নিচে', live: 'lives', who: 'Who lives',
    adj: (X, Y, k, u) => (k === 1 ? `${X} lives immediately ${u ? 'above' : 'below'} ${Y}.` : `${X} lives ${nW(k)} floors ${u ? 'above' : 'below'} ${Y}.`),
    adjB: (X, Yg, k, u) => (k === 1 ? `${X}, ${Yg} ঠিক ${u ? 'উপরের' : 'নিচের'} তলায় থাকে।` : `${X}, ${Yg} ${k} তলা ${u ? 'উপরে' : 'নিচে'} থাকে।`),
    betw: (X, Y, g) => `Only ${g === 1 ? 'one person lives' : nW(g) + ' persons live'} between ${X} and ${Y}.`, betwB: (X, Yg, g) => `${X} ও ${Yg} মাঝে কেবল ${g} জন থাকে।`,
    abs: (X, s, n) => (s === n - 1 ? `${X} lives on the topmost floor.` : s === 0 ? `${X} lives on the lowermost floor.` : `${X} lives on floor ${s + 1}.`), absB: (X, s, n) => (s === n - 1 ? `${X} সবচেয়ে উপরের তলায় থাকে।` : s === 0 ? `${X} সবচেয়ে নিচের তলায় থাকে।` : `${X} ${s + 1} তলায় থাকে।`),
    ord: (X, Y, u) => `${X} lives somewhere ${u ? 'above' : 'below'} ${Y}.`, ordB: (X, Yg, u) => `${X}, ${Yg} ${u ? 'উপরের' : 'নিচের'} কোনো তলায় থাকে।`,
    cnt: (X, k, u) => (k === 0 ? `No one lives ${u ? 'above' : 'below'} ${X}.` : `Only ${k === 1 ? 'one person lives' : nW(k) + ' persons live'} ${u ? 'above' : 'below'} ${X}.`), cntB: (Xg, k, u) => (k === 0 ? `${Xg} ${u ? 'উপরে' : 'নিচে'} কেউ থাকে না।` : `${Xg} ${u ? 'উপরে' : 'নিচে'} কেবল ${k} জন থাকে।`),
    nadj: (X, Y) => `${X} does not live on a floor immediately above or below ${Y}.`, nadjB: (X, Yg) => `${X}, ${Yg} ঠিক উপরে বা ঠিক নিচে থাকে না।`,
    par: (X, e) => `${X} lives on an ${e ? 'even' : 'odd'}-numbered floor.`, parB: (X, e) => `${X} ${e ? 'জোড়' : 'বিজোড়'} নম্বর তলায় থাকে।`,
    ntb: (X) => `${X} lives neither on the topmost floor nor on the lowermost floor.`, ntbB: (X) => `${X} সবচেয়ে উপরের বা সবচেয়ে নিচের — কোনো তলাতেই থাকে না।`,
    intro: (n, l, lb) => ({ en: `${cap(nW(n))} persons ${l} live on different floors of a ${n}-storey building, one person on each floor. The lowermost floor is numbered 1, the one above it 2, and so on up to the topmost floor ${n}.`, bn: `${WNB[n]}জন — ${lb} — একটি ${n} তলা বাড়ির আলাদা আলাদা তলায় থাকে, প্রতি তলায় একজন। সবচেয়ে নিচের তলা 1, তার উপরেরটা 2, এভাবে সবচেয়ে উপরের তলা ${n}।` }),
    tbl: (Z) => [...Array(Z.n).keys()].reverse().map((s) => `${s + 1}: ${Z.nm[Z.inv[s]]}${Z.att ? '(' + Z.att.items[Z.S.a[Z.inv[s]]] + ')' : ''}`).join(' | ') + ' (উপর → নিচ)',
    how: 'একটা খাড়া টেবিল আঁকো: সবচেয়ে উপরে তলা n, নিচে তলা 1। নির্দিষ্ট তলার clue আগে বসাও, তারপর "ঠিক উপরে/নিচে", শেষে negative clue — কেন: নির্দিষ্ট তথ্য সবচেয়ে বেশি case কমায়।',
    trick: '"X, Y-এর ঠিক উপরে" = তলা(X) = তলা(Y) + 1; "মাঝে k জন" = তলার পার্থক্য k + 1 — দুই দিকের case লিখে রাখো।',
  },
};
LEX.box = {
  ...LEX.floor,
  slot: (s) => `position ${s + 1} from the bottom`, slotB: (s) => `নিচ থেকে ${s + 1} নম্বর`, opt: (s) => `${ORD[s + 1]} from bottom`,
  nm: (x) => `Box ${x}`, att: (it) => `the ${it} box`, attB: (it) => `${it} রঙের বাক্স`, attG: (it) => `${it} রঙের বাক্সের`,
  adj: (X, Y, k, u) => (k === 1 ? `${X} is placed immediately ${u ? 'above' : 'below'} ${Y}.` : `${X} is placed ${nW(k)} boxes ${u ? 'above' : 'below'} ${Y}.`),
  adjB: (X, Yg, k, u) => (k === 1 ? `${X}, ${Yg} ঠিক ${u ? 'উপরে' : 'নিচে'} রাখা।` : `${X}, ${Yg} থেকে ${k} বাক্স ${u ? 'উপরে' : 'নিচে'} রাখা।`),
  betw: (X, Y, g) => `Only ${g === 1 ? 'one box is' : nW(g) + ' boxes are'} placed between ${X} and ${Y}.`, betwB: (X, Yg, g) => `${X} ও ${Yg} মাঝে কেবল ${g}টি বাক্স।`,
  abs: (X, s, n) => (s === n - 1 ? `${X} is placed at the top of the stack.` : s === 0 ? `${X} is placed at the bottom of the stack.` : `${X} is placed ${ORD[s + 1]} from the bottom.`), absB: (X, s, n) => (s === n - 1 ? `${X} স্তূপের একদম উপরে।` : s === 0 ? `${X} স্তূপের একদম নিচে।` : `${X} নিচ থেকে ${ORDB[s + 1]}।`),
  ord: (X, Y, u) => `${X} is placed somewhere ${u ? 'above' : 'below'} ${Y}.`, ordB: (X, Yg, u) => `${X}, ${Yg} ${u ? 'উপরে' : 'নিচে'} কোথাও রাখা।`,
  cnt: (X, k, u) => (k === 0 ? `No box is placed ${u ? 'above' : 'below'} ${X}.` : `Only ${k === 1 ? 'one box is' : nW(k) + ' boxes are'} placed ${u ? 'above' : 'below'} ${X}.`), cntB: (Xg, k, u) => (k === 0 ? `${Xg} ${u ? 'উপরে' : 'নিচে'} কোনো বাক্স নেই।` : `${Xg} ${u ? 'উপরে' : 'নিচে'} কেবল ${k}টি বাক্স।`),
  nadj: (X, Y) => `${X} is not placed immediately above or below ${Y}.`, nadjB: (X, Yg) => `${X}, ${Yg} ঠিক উপরে বা নিচে নয়।`,
  par: (X, e) => `${X} is placed at an ${e ? 'even' : 'odd'}-numbered position from the bottom.`, parB: (X, e) => `${X} নিচ থেকে ${e ? 'জোড়' : 'বিজোড়'} নম্বর অবস্থানে।`,
  ntb: (X) => `${X} is placed neither at the top nor at the bottom.`, ntbB: (X) => `${X} একদম উপরে বা একদম নিচে — কোথাও নয়।`,
  intro: (n, l, lb) => ({ en: `${cap(nW(n))} boxes ${l} are kept one above another in a single stack (not necessarily in the same order). The bottom box is at position 1.`, bn: `${WNB[n]}টি বাক্স — ${lb} — একটির উপর একটি করে একটি স্তূপে রাখা (এই ক্রমে নয়)। সবচেয়ে নিচের বাক্স 1 নম্বর অবস্থানে।` }),
  tbl: (Z) => [...Array(Z.n).keys()].reverse().map((s) => `${s + 1}: ${Z.nm[Z.inv[s]]}${Z.att ? '(' + Z.att.items[Z.S.a[Z.inv[s]]] + ')' : ''}`).join(' | ') + ' (উপর → নিচ)',
  how: 'বাক্সের স্তূপ = খাড়া টেবিল (উপরে শেষ নম্বর)। "একদম উপরে/নিচে" আগে, তারপর "ঠিক উপরে", "মাঝে k টি" দিয়ে case — কেন: প্রান্তের তথ্য একটা আসন সরাসরি স্থির করে।',
  trick: 'বাক্সের প্রশ্নে "উপরে কতটি" = মোট − অবস্থান; বাক্সের নাম আর রং দুটো আলাদা স্তর — গুলিয়ো না।',
};
LEX.day = {
  ...LEX.floor,
  slot: (s) => DAYS[s], slotB: (s) => DAYB[s], opt: (s) => DAYS[s],
  att: (it) => `the one who teaches ${it}`, attB: (it) => `${it}-শিক্ষক`, attG: (it) => `${it}-শিক্ষকের`,
  adj: (X, Y, k, u) => (k === 1 ? `${X}'s lecture is on the day immediately ${u ? 'after' : 'before'} ${Y}'s lecture.` : `${X}'s lecture is ${nW(k)} days ${u ? 'after' : 'before'} ${Y}'s lecture.`),
  adjB: (X, Yg, k, u) => (k === 1 ? `${X}-এর lecture, ${Yg} lecture-এর ঠিক ${u ? 'পরের' : 'আগের'} দিন।` : `${X}-এর lecture, ${Yg} lecture-এর ${k} দিন ${u ? 'পরে' : 'আগে'}।`),
  betw: (X, Y, g) => `Only ${g === 1 ? 'one person has a lecture' : nW(g) + ' persons have lectures'} between ${X} and ${Y}.`, betwB: (X, Yg, g) => `${X} ও ${Yg} lecture-এর মাঝে কেবল ${g} জনের lecture।`,
  abs: (X, s) => `${X}'s lecture is on ${DAYS[s]}.`, absB: (X, s) => `${X}-এর lecture ${DAYB[s]}।`,
  ord: (X, Y, u) => `${X}'s lecture is on some day ${u ? 'after' : 'before'} ${Y}'s lecture.`, ordB: (X, Yg, u) => `${X}-এর lecture, ${Yg} lecture-এর ${u ? 'পরে' : 'আগে'} কোনো দিন।`,
  cnt: (X, k, u) => (k === 0 ? `No one has a lecture ${u ? 'after' : 'before'} ${X}.` : `Only ${k === 1 ? 'one person has a lecture' : nW(k) + ' persons have lectures'} ${u ? 'after' : 'before'} ${X}.`), cntB: (Xg, k, u) => (k === 0 ? `${Xg} ${u ? 'পরে' : 'আগে'} কারও lecture নেই।` : `${Xg} ${u ? 'পরে' : 'আগে'} কেবল ${k} জনের lecture।`),
  nadj: (X, Y) => `${X}'s lecture is not on a day immediately before or after ${Y}'s lecture.`, nadjB: (X, Yg) => `${X}-এর lecture, ${Yg} lecture-এর ঠিক আগের বা পরের দিন নয়।`,
  par: null, parB: null,
  ntb: (X) => `${X}'s lecture is neither on the first day nor on the last day.`, ntbB: (X) => `${X}-এর lecture প্রথম দিনেও নয়, শেষ দিনেও নয়।`,
  intro: (n, l, lb) => ({ en: `${cap(nW(n))} persons ${l} give lectures on ${n} consecutive days of a week, from Monday to ${DAYS[n - 1]}, one person on each day (not necessarily in the same order).`, bn: `${WNB[n]}জন — ${lb} — সপ্তাহের সোমবার থেকে ${DAYB[n - 1]} পর্যন্ত ${n}টি পরপর দিনে lecture দেয়, প্রতিদিন একজন (এই ক্রমে নয়)।` }),
  tbl: (Z) => [...Array(Z.n).keys()].map((s) => `${DAYS[s].slice(0, 3)}: ${Z.nm[Z.inv[s]]}${Z.att ? '(' + Z.att.items[Z.S.a[Z.inv[s]]] + ')' : ''}`).join(' | '),
  how: 'দিনগুলো উপর থেকে নিচে একটা কলামে লেখো (Mon → …)। নির্দিষ্ট দিনের clue আগে, তারপর "ঠিক পরের দিন", "মাঝে k জন" — কেন: সপ্তাহের ক্রম একটা সোজা লাইন, তাই সারিতে বসার মতোই সমাধান।',
  trick: 'দিনের puzzle আসলে উল্লম্ব সারি: "পরে" = নিচে, "আগে" = উপরে। Wednesday-এর মতো নির্দিষ্ট দিন আগে বসাও।',
};
const SUBJ = ['Maths', 'Physics', 'History', 'English', 'Biology', 'Chemistry', 'Economics', 'Geography'];

function orderCtx(kind, n, withAtt) {
  const L = LEX[kind], raw = kind === 'box' ? sample('ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''), n).sort() : names(n);
  const Z = { kind, L, n, raw, nm: raw.map(L.nm), attK: n };
  if (withAtt) Z.att = kind === 'day' ? { en: 'subject', items: sample(SUBJ, n) } : kind === 'box' ? { en: 'colour', items: sample(['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black', 'Pink', 'Orange'], n) } : pickAtt(n);
  return Z;
}
const RF = (c, r) => (typeof r === 'number' ? r : c.ia[r.a]);
const PF = (c, r) => c.p[RF(c, r)];
const nmE = (Z, r) => (typeof r === 'number' ? Z.nm[r] : Z.L.att(Z.att.items[r.a]));
const nmB = (Z, r) => (typeof r === 'number' ? Z.nm[r] : Z.L.attB(Z.att.items[r.a]));
const nmG = (Z, r) => (typeof r === 'number' ? `${Z.nm[r]}-এর` : Z.L.attG(Z.att.items[r.a]));
function rf(Z, xs, A) {
  const out = xs.map((x) => (A && Z.att && Math.random() < 0.45 ? { a: Z.S.a[x] } : x));
  if (A && !out.some((v) => typeof v !== 'number')) { const i = ri(0, xs.length - 1); out[i] = { a: Z.S.a[xs[i]] }; }
  return out;
}
const OK = {
  adj(Z, A) { const [x, y] = sample([...Array(Z.n).keys()], 2), d = Z.S.p[x] - Z.S.p[y], k = Math.abs(d); if (k > 3) return null; const [X, Y] = rf(Z, [x, y], A), u = d > 0; return { en: cap(Z.L.adj(nmE(Z, X), nmE(Z, Y), k, u)), bn: Z.L.adjB(nmB(Z, X), nmG(Z, Y), k, u), f: (c) => PF(c, X) - PF(c, Y) === d }; },
  betw(Z, A) { const [x, y] = sample([...Array(Z.n).keys()], 2), g = Math.abs(Z.S.p[x] - Z.S.p[y]) - 1; if (g < 1) return null; const [X, Y] = rf(Z, [x, y], A); return { en: Z.L.betw(nmE(Z, X), nmE(Z, Y), g), bn: Z.L.betwB(nmB(Z, X), nmG(Z, Y), g), f: (c) => Math.abs(PF(c, X) - PF(c, Y)) - 1 === g }; },
  abs(Z, A) { const x = ri(0, Z.n - 1), s = Z.S.p[x], [X] = rf(Z, [x], A); return { en: cap(Z.L.abs(nmE(Z, X), s, Z.n)), bn: Z.L.absB(nmB(Z, X), s, Z.n), f: (c) => PF(c, X) === s }; },
  ord(Z, A) { const [x, y] = sample([...Array(Z.n).keys()], 2), d = Z.S.p[x] - Z.S.p[y]; if (Math.abs(d) < 2) return null; const [X, Y] = rf(Z, [x, y], A), u = d > 0; return { en: cap(Z.L.ord(nmE(Z, X), nmE(Z, Y), u)), bn: Z.L.ordB(nmB(Z, X), nmG(Z, Y), u), f: (c) => (PF(c, X) - PF(c, Y)) * (u ? 1 : -1) > 0 }; },
  cnt(Z, A) { const x = ri(0, Z.n - 1), u = Math.random() < 0.5, k = u ? Z.n - 1 - Z.S.p[x] : Z.S.p[x], [X] = rf(Z, [x], A); return { en: cap(Z.L.cnt(nmE(Z, X), k, u)), bn: Z.L.cntB(nmG(Z, X), k, u), f: (c) => (u ? Z.n - 1 - PF(c, X) : PF(c, X)) === k }; },
  nadj(Z, A) { const [x, y] = sample([...Array(Z.n).keys()], 2); if (Math.abs(Z.S.p[x] - Z.S.p[y]) === 1) return null; const [X, Y] = rf(Z, [x, y], A); return { en: cap(Z.L.nadj(nmE(Z, X), nmE(Z, Y))), bn: Z.L.nadjB(nmB(Z, X), nmG(Z, Y)), f: (c) => Math.abs(PF(c, X) - PF(c, Y)) !== 1 }; },
  par(Z, A) { if (!Z.L.par) return null; const x = ri(0, Z.n - 1), e = (Z.S.p[x] + 1) % 2 === 0, [X] = rf(Z, [x], A); return { en: cap(Z.L.par(nmE(Z, X), e)), bn: Z.L.parB(nmB(Z, X), e), f: (c) => ((PF(c, X) + 1) % 2 === 0) === e }; },
  ntb(Z, A) { const x = ri(0, Z.n - 1), s = Z.S.p[x]; if (s === 0 || s === Z.n - 1) return null; const [X] = rf(Z, [x], A); return { en: cap(Z.L.ntb(nmE(Z, X))), bn: Z.L.ntbB(nmB(Z, X)), f: (c) => PF(c, X) !== 0 && PF(c, X) !== Z.n - 1 }; },
  likes(Z) { if (!Z.att) return null; const x = ri(0, Z.n - 1), a = Z.S.a[x], it = Z.att.items[a]; const v = Z.kind === 'day' ? [`${Z.nm[x]} teaches ${it}.`, `${Z.nm[x]} ${it} পড়ায়।`] : Z.kind === 'box' ? [`${Z.nm[x]} is ${it} in colour.`, `${Z.nm[x]}-এর রং ${it}।`] : [`${Z.nm[x]} likes ${it}.`, `${Z.nm[x]} ${it} পছন্দ করে।`]; return { en: v[0], bn: v[1], f: (c) => c.a[x] === a }; },
  nlikes(Z) { if (!Z.att) return null; const x = ri(0, Z.n - 1), a = ri(0, Z.n - 1); if (Z.S.a[x] === a) return null; const it = Z.att.items[a]; const v = Z.kind === 'day' ? [`${Z.nm[x]} does not teach ${it}.`, `${Z.nm[x]} ${it} পড়ায় না।`] : Z.kind === 'box' ? [`${Z.nm[x]} is not ${it} in colour.`, `${Z.nm[x]}-এর রং ${it} নয়।`] : [`${Z.nm[x]} does not like ${it}.`, `${Z.nm[x]} ${it} পছন্দ করে না।`]; return { en: v[0], bn: v[1], f: (c) => c.a[x] !== a }; },
};
const OW = { adj: 6, betw: 4, abs: 1, ord: 2, cnt: 1, nadj: 2, par: 2, ntb: 2 };
const OWA = { adj: 5, betw: 3, abs: 1, ord: 1, nadj: 1, par: 1, ntb: 1, likes: 1, nlikes: 3 };
function orderQ(o) {
  for (let t = 0; t < 20; t++) {
    const n = o.n(), Z = orderCtx(o.kind, n, o.att), base = cached('ord' + n, () => perms(n).map((p) => ({ p })));
    const S0 = pick(base);
    Z.S = o.att ? (() => { const a = pick(perms(n)), ia = new Int8Array(n); a.forEach((v, i) => (ia[v] = i)); return { p: S0.p, a, ia }; })() : S0;
    Z.inv = Array(n); Z.S.p.forEach((s, x) => (Z.inv[s] = x));
    const s1 = solve(base, () => OK[wp(OW)](Z, false), o.att ? ri(1, 3) : 1);
    if (!s1) continue;
    Z.clues = s1.clues; Z.trace = s1.trace; Z.total = base.length;
    if (o.att) {
      const s2 = solve(withAttr(s1.cands, n), () => OK[wp(OWA)](Z, true), 1);
      if (!s2) continue;
      Z.clues = [...Z.clues, ...s2.clues]; Z.trace = [...Z.trace, ...s2.trace]; Z.total = base.length * perms(n).length;
    }
    if (Z.clues.length > 14) continue;
    Z.table = () => Z.L.tbl(Z);
    const intro = Z.L.intro(n, introList(Z.raw), introListBn(Z.raw));
    if (Z.att) {
      const it = introList(Z.att.items), itb = introListBn(Z.att.items);
      intro.en += Z.kind === 'day' ? ` Each of them teaches a different subject: ${it}.` : Z.kind === 'box' ? ` Each box is of a different colour: ${it}.` : ` Each of them likes a different ${Z.att.en}: ${it}.`;
      intro.bn += Z.kind === 'day' ? ` প্রত্যেকে আলাদা বিষয় পড়ায় — ${itb}।` : Z.kind === 'box' ? ` প্রতিটি বাক্সের রং আলাদা — ${itb}।` : ` প্রত্যেকে আলাদা ${Z.att.en} পছন্দ করে — ${itb}।`;
    }
    for (let k = 0; k < 15; k++) {
      const q = OQ[pick(o.q)](Z);
      if (!q) continue;
      const r = finish(Z, intro, q, Z.L.how, Z.L.trick);
      if (r) return o.raw ? { q: r, Z } : r;
    }
  }
  throw new Error('order puzzle failed');
}
const OQ = {
  who(Z) { const s = ri(0, Z.n - 1), x = Z.inv[s], ans = Z.nm[x]; const en = Z.kind === 'day' ? `Who gives the lecture on ${DAYS[s]}?` : Z.kind === 'box' ? `Which box is placed ${s === Z.n - 1 ? 'at the top' : ORD[s + 1] + ' from the bottom'}?` : `Who lives on floor ${s + 1}?`; const bn = Z.kind === 'day' ? `${DAYB[s]} কে lecture দেয়?` : Z.kind === 'box' ? `নিচ থেকে ${s + 1} নম্বরে কোন বাক্স?` : `${s + 1} তলায় কে থাকে?`; return { en, bn, ans, wrong: shuffle(Z.nm.filter((v) => v !== ans)), why: [`চূড়ান্ত টেবিলে ${Z.L.slotB(s)} = ${ans}।`] }; },
  slot(Z) { const x = ri(0, Z.n - 1), s = Z.S.p[x], ans = Z.L.opt(s); const en = Z.kind === 'day' ? `On which day does ${Z.nm[x]} give the lecture?` : Z.kind === 'box' ? `What is the position of ${Z.nm[x]} from the bottom?` : `On which floor does ${Z.nm[x]} live?`; return { en, bn: Z.kind === 'day' ? `${Z.nm[x]} কোন দিন lecture দেয়?` : Z.kind === 'box' ? `নিচ থেকে ${Z.nm[x]}-এর অবস্থান কত?` : `${Z.nm[x]} কোন তলায় থাকে?`, ans, wrong: shuffle([...Array(Z.n).keys()].filter((v) => v !== s).map(Z.L.opt)), why: [`টেবিলে ${Z.nm[x]} আছে ${Z.L.slotB(s)}-এ।`] }; },
  rel(Z) { const x = ri(0, Z.n - 1), k = ri(1, 2), u = Math.random() < 0.5, s = Z.S.p[x] + (u ? k : -k); if (s < 0 || s >= Z.n) return null; const ans = Z.nm[Z.inv[s]]; const en = Z.kind === 'day' ? `Whose lecture is ${k === 1 ? 'on the day immediately' : nW(k) + ' days'} ${u ? 'after' : 'before'} ${Z.nm[x]}'s lecture?` : Z.kind === 'box' ? `Which box is placed ${k === 1 ? 'immediately' : nW(k) + ' boxes'} ${u ? 'above' : 'below'} ${Z.nm[x]}?` : `Who lives ${k === 1 ? 'immediately' : nW(k) + ' floors'} ${u ? 'above' : 'below'} ${Z.nm[x]}?`; const bn = Z.kind === 'day' ? `${Z.nm[x]}-এর lecture-এর ${k} দিন ${u ? 'পরে' : 'আগে'} কার lecture?` : `${Z.nm[x]}-এর ${k === 1 ? 'ঠিক' : k + ' ধাপ'} ${u ? 'উপরে' : 'নিচে'} ${Z.kind === 'box' ? 'কোন বাক্স' : 'কে থাকে'}?`; const o2 = Z.S.p[x] - (u ? k : -k); return { en, bn, ans, wrong: [o2 >= 0 && o2 < Z.n ? Z.nm[Z.inv[o2]] : null, ...shuffle(Z.nm)].filter((v) => v && v !== ans && v !== Z.nm[x]), why: [`${Z.nm[x]} = ${Z.L.slotB(Z.S.p[x])}; ${k} ধাপ ${u ? (Z.kind === 'day' ? 'পরে' : 'উপরে') : Z.kind === 'day' ? 'আগে' : 'নিচে'} = ${Z.L.slotB(s)}।`, `সেখানে ${ans}।`] }; },
  betw(Z) { const [x, y] = sample([...Array(Z.n).keys()], 2), g = Math.abs(Z.S.p[x] - Z.S.p[y]) - 1; return { en: Z.kind === 'box' ? `How many boxes are placed between ${Z.nm[x]} and ${Z.nm[y]}?` : `How many persons ${Z.kind === 'day' ? 'have lectures' : 'live'} between ${Z.nm[x]} and ${Z.nm[y]}?`, bn: `${Z.nm[x]} ও ${Z.nm[y]}-এর মাঝে কতজন${Z.kind === 'box' ? ' (কটি বাক্স)' : ''}?`, ans: g, wrong: [g + 1, g - 1, g + 2, Z.n - 2 - g].filter((v) => v >= 0), why: [`${Z.nm[x]} = ${Z.S.p[x] + 1} নম্বর, ${Z.nm[y]} = ${Z.S.p[y] + 1} নম্বর।`, `মাঝে = |${Z.S.p[x] + 1} − ${Z.S.p[y] + 1}| − 1 = ${g} (কেন −1: শেষের জন নিজে মাঝের মধ্যে পড়ে না)।`] }; },
  cnt(Z) { const x = ri(0, Z.n - 1), u = Math.random() < 0.5, k = u ? Z.n - 1 - Z.S.p[x] : Z.S.p[x]; return { en: Z.kind === 'day' ? `How many persons have lectures ${u ? 'after' : 'before'} ${Z.nm[x]}?` : Z.kind === 'box' ? `How many boxes are placed ${u ? 'above' : 'below'} ${Z.nm[x]}?` : `How many persons live ${u ? 'above' : 'below'} ${Z.nm[x]}?`, bn: `${Z.nm[x]}-এর ${u ? (Z.kind === 'day' ? 'পরে' : 'উপরে') : Z.kind === 'day' ? 'আগে' : 'নিচে'} কতজন${Z.kind === 'box' ? ' (কটি বাক্স)' : ''}?`, ans: k, wrong: [Z.n - 1 - k, k + 1, k - 1, k + 2].filter((v) => v >= 0 && v !== k), why: [`${Z.nm[x]} = ${Z.S.p[x] + 1} নম্বর, মোট ${Z.n}।`, `${u ? `উপরে/পরে = ${Z.n} − ${Z.S.p[x] + 1}` : `নিচে/আগে = ${Z.S.p[x] + 1} − 1`} = ${k}।`] }; },
  attr(Z) {
    if (!Z.att) return null;
    const it = Z.att.items, v = ri(0, 2);
    if (v === 0) { const s = ri(0, Z.n - 1), x = Z.inv[s], ans = it[Z.S.a[x]]; return { en: `${Z.kind === 'day' ? `Which subject is taught on ${DAYS[s]}` : Z.kind === 'box' ? `What is the colour of the box placed ${ORD[s + 1]} from the bottom` : `Which ${Z.att.en} is liked by the person living on floor ${s + 1}`}?`, bn: `${Z.L.slotB(s)}-এর ${Z.kind === 'day' ? 'বিষয়' : Z.kind === 'box' ? 'বাক্সের রং' : 'ব্যক্তির পছন্দ'} কী?`, ans, wrong: shuffle(it.filter((w) => w !== ans)), why: [`${Z.L.slotB(s)}-এ ${Z.nm[x]}, তার সাথে ${ans}।`] }; }
    if (v === 1) { const a = ri(0, Z.n - 1), x = Z.S.ia[a], ans = Z.L.opt(Z.S.p[x]); return { en: Z.kind === 'day' ? `On which day is ${it[a]} taught?` : Z.kind === 'box' ? `What is the position of the ${it[a]} box from the bottom?` : `On which floor does ${Z.L.att(it[a])} live?`, bn: `${Z.L.attB(it[a])} কোথায় (${Z.kind === 'day' ? 'কোন দিন' : 'কত নম্বরে'})?`, ans, wrong: shuffle([...Array(Z.n).keys()].filter((s) => s !== Z.S.p[x]).map(Z.L.opt)), why: [`${it[a]} যার — সে ${Z.nm[x]}।`, `${Z.nm[x]} আছে ${Z.L.slotB(Z.S.p[x])}-এ।`] }; }
    const x = ri(0, Z.n - 1), ans = it[Z.S.a[x]];
    return { en: Z.kind === 'day' ? `Which subject does ${Z.nm[x]} teach?` : Z.kind === 'box' ? `What is the colour of ${Z.nm[x]}?` : `Which ${Z.att.en} does ${Z.nm[x]} like?`, bn: `${Z.nm[x]}-এর ${Z.kind === 'day' ? 'বিষয়' : Z.kind === 'box' ? 'রং' : 'পছন্দ'} কী?`, ans, wrong: shuffle(it.filter((w) => w !== ans)), why: [`টেবিলে ${Z.nm[x]}-এর পাশে ${ans}।`] };
  },
  truth(Z) {
    const st = [];
    for (let t = 0; t < 30; t++) {
      const [x, y] = sample([...Array(Z.n).keys()], 2), v = ri(0, 2);
      if (v === 0) { const k = ri(1, 2), d = Z.S.p[x] - Z.S.p[y], u = Math.random() < 0.5; st.push({ t: Z.L.adj(Z.nm[x], Z.nm[y], k, u).replace(/\.$/, ''), ok: d === (u ? k : -k) }); }
      else if (v === 1) { const s = ri(0, Z.n - 1); st.push({ t: Z.L.abs(Z.nm[x], s, Z.n).replace(/\.$/, ''), ok: Z.S.p[x] === s }); }
      else { const g = Math.abs(Z.S.p[x] - Z.S.p[y]) - 1, gg = Math.random() < 0.4 ? g : g + pick([-1, 1, 2]); if (gg >= 1) st.push({ t: Z.L.betw(Z.nm[x], Z.nm[y], gg).replace(/\.$/, ''), ok: gg === g }); }
    }
    const tr = [...new Set(st.filter((s) => s.ok).map((s) => s.t))], fl = [...new Set(st.filter((s) => !s.ok).map((s) => s.t))];
    if (!tr.length || fl.length < 3) return null;
    const ans = pick(tr);
    return { en: 'Which of the following is true?', bn: 'নিচের কোনটি সত্য?', ans, wrong: shuffle(fl), why: ['প্রতিটি বিকল্প চূড়ান্ত টেবিলের সাথে মিলিয়ে দেখো।', `কেবল "${ans}" টেবিলের সাথে মেলে।`] };
  },
};

// ===================== 2-slot grids: flats (floor × flat A/B) and month × date =====================
const MONTHS = [['January', 31], ['February', 28], ['March', 31], ['April', 30], ['May', 31], ['June', 30], ['July', 31], ['August', 31], ['September', 30], ['October', 31], ['November', 30], ['December', 31]];
const MB = { January: 'জানুয়ারি', February: 'ফেব্রুয়ারি', March: 'মার্চ', April: 'এপ্রিল', May: 'মে', June: 'জুন', July: 'জুলাই', August: 'আগস্ট', September: 'সেপ্টেম্বর', October: 'অক্টোবর', November: 'নভেম্বর', December: 'ডিসেম্বর' };
function gridQ(o) {
  for (let t = 0; t < 20; t++) {
    const flats = o.kind === 'flat', g = 4, n = 8, nm = names(n), base = cached('ord8', () => perms(8).map((p) => ({ p })));
    const S = pick(base), inv = Array(n); S.p.forEach((s, x) => (inv[s] = x));
    let mon = null, dates = null;
    if (!flats) {
      const pool = [...MONTHS.keys()];
      do { mon = sample(pool, 4).sort((a, b) => a - b); } while (new Set(mon.map((m) => MONTHS[m][1])).size < 2);
      dates = pick([[8, 21], [12, 24], [5, 17], [10, 26]]);
    }
    const grp = (s) => s >> 1, sub = (s) => s & 1;
    const Z = { n, nm, S, inv, total: base.length };
    const mName = (s) => MONTHS[mon[grp(s)]][0], slotE = (s) => (flats ? `flat ${'AB'[sub(s)]} on floor ${grp(s) + 1}` : `${dates[sub(s)]} ${mName(s)}`), slotB = (s) => (flats ? `${grp(s) + 1} তলার flat ${'AB'[sub(s)]}` : `${dates[sub(s)]} ${MB[mName(s)]}`);
    const K = {
      same(x, y) { if (grp(S.p[x]) !== grp(S.p[y])) return null; return flats ? { en: `${nm[x]} and ${nm[y]} live on the same floor.`, bn: `${nm[x]} ও ${nm[y]} একই তলায় থাকে।`, f: (c) => grp(c.p[x]) === grp(c.p[y]) } : { en: `${nm[x]} and ${nm[y]} have their events in the same month.`, bn: `${nm[x]} ও ${nm[y]}-এর অনুষ্ঠান একই মাসে।`, f: (c) => grp(c.p[x]) === grp(c.p[y]) }; },
      next(x, y) { const d = S.p[x] - S.p[y]; if (flats) { if (sub(S.p[x]) !== sub(S.p[y]) || Math.abs(d) !== 2) return null; const u = d > 0; return { en: `${nm[x]} lives immediately ${u ? 'above' : 'below'} ${nm[y]} in the same type of flat.`, bn: `${nm[x]}, ${nm[y]}-এর একই ধরনের flat-এ ঠিক ${u ? 'উপরের' : 'নিচের'} তলায় থাকে।`, f: (c) => c.p[x] - c.p[y] === d }; } if (Math.abs(d) !== 1) return null; const u = d > 0; return { en: `${nm[x]}'s event is immediately ${u ? 'after' : 'before'} ${nm[y]}'s event.`, bn: `${nm[x]}-এর অনুষ্ঠান ${nm[y]}-এর ঠিক ${u ? 'পরে' : 'আগে'}।`, f: (c) => c.p[x] - c.p[y] === d }; },
      fl(x) { const s = S.p[x]; return flats ? (Math.random() < 0.5 ? { en: `${nm[x]} lives on floor ${grp(s) + 1}.`, bn: `${nm[x]} ${grp(s) + 1} তলায় থাকে।`, f: (c) => grp(c.p[x]) === grp(s) } : { en: `${nm[x]} lives in flat ${'AB'[sub(s)]}.`, bn: `${nm[x]} flat ${'AB'[sub(s)]}-এ থাকে।`, f: (c) => sub(c.p[x]) === sub(s) }) : Math.random() < 0.5 ? { en: `${nm[x]}'s event is in ${mName(s)}.`, bn: `${nm[x]}-এর অনুষ্ঠান ${MB[mName(s)]}-এ।`, f: (c) => grp(c.p[x]) === grp(s) } : { en: `${nm[x]}'s event is on the ${th(dates[sub(s)])} of a month.`, bn: `${nm[x]}-এর অনুষ্ঠান কোনো মাসের ${dates[sub(s)]} তারিখে।`, f: (c) => sub(c.p[x]) === sub(s) }; },
      par(x) { const s = S.p[x]; if (flats) { const e = (grp(s) + 1) % 2 === 0; return { en: `${nm[x]} lives on an ${e ? 'even' : 'odd'}-numbered floor.`, bn: `${nm[x]} ${e ? 'জোড়' : 'বিজোড়'} নম্বর তলায় থাকে।`, f: (c) => ((grp(c.p[x]) + 1) % 2 === 0) === e }; } const dd = MONTHS[mon[grp(s)]][1]; return { en: `${nm[x]}'s event is in a month having ${dd} days.`, bn: `${nm[x]}-এর অনুষ্ঠান এমন মাসে যার ${dd} দিন।`, f: (c) => MONTHS[mon[grp(c.p[x])]][1] === dd }; },
      betw(x, y) { if (flats) { const gg = Math.abs(grp(S.p[x]) - grp(S.p[y])) - 1; if (gg < 1) return null; return { en: `Only ${gg === 1 ? 'one floor is' : nW(gg) + ' floors are'} there between the floors of ${nm[x]} and ${nm[y]}.`, bn: `${nm[x]} ও ${nm[y]}-এর তলার মাঝে কেবল ${gg}টি তলা।`, f: (c) => Math.abs(grp(c.p[x]) - grp(c.p[y])) - 1 === gg }; } const gg = Math.abs(S.p[x] - S.p[y]) - 1; if (gg < 1) return null; return { en: `Only ${gg === 1 ? 'one person has an event' : nW(gg) + ' persons have events'} between ${nm[x]} and ${nm[y]}.`, bn: `${nm[x]} ও ${nm[y]}-এর অনুষ্ঠানের মাঝে কেবল ${gg} জনের অনুষ্ঠান।`, f: (c) => Math.abs(c.p[x] - c.p[y]) - 1 === gg }; },
      ord(x, y) { const d = flats ? grp(S.p[x]) - grp(S.p[y]) : S.p[x] - S.p[y]; if (!d) return null; const u = d > 0; return flats ? { en: `${nm[x]} lives on a floor ${u ? 'above' : 'below'} ${nm[y]}'s floor.`, bn: `${nm[x]}, ${nm[y]}-এর তলার ${u ? 'উপরের' : 'নিচের'} কোনো তলায় থাকে।`, f: (c) => (grp(c.p[x]) - grp(c.p[y])) * (u ? 1 : -1) > 0 } : { en: `${nm[x]}'s event is sometime ${u ? 'after' : 'before'} ${nm[y]}'s event.`, bn: `${nm[x]}-এর অনুষ্ঠান ${nm[y]}-এর ${u ? 'পরে' : 'আগে'} কোনো সময়।`, f: (c) => (c.p[x] - c.p[y]) * (u ? 1 : -1) > 0 }; },
      type(x, y) { const same = sub(S.p[x]) === sub(S.p[y]); return flats ? { en: `${nm[x]} and ${nm[y]} live in ${same ? 'the same type of flat' : 'different types of flats'}.`, bn: `${nm[x]} ও ${nm[y]} ${same ? 'একই' : 'আলাদা'} ধরনের flat-এ থাকে।`, f: (c) => (sub(c.p[x]) === sub(c.p[y])) === same } : { en: `${nm[x]} and ${nm[y]} have their events on ${same ? 'the same date' : 'different dates'} of their months.`, bn: `${nm[x]} ও ${nm[y]}-এর অনুষ্ঠান মাসের ${same ? 'একই' : 'আলাদা'} তারিখে।`, f: (c) => (sub(c.p[x]) === sub(c.p[y])) === same }; },
      nsame(x, y) { if (grp(S.p[x]) === grp(S.p[y])) return null; return flats ? { en: `${nm[x]} does not live on the same floor as ${nm[y]}.`, bn: `${nm[x]} ও ${nm[y]} একই তলায় থাকে না।`, f: (c) => grp(c.p[x]) !== grp(c.p[y]) } : { en: `${nm[x]}'s event is not in the same month as ${nm[y]}'s.`, bn: `${nm[x]} ও ${nm[y]}-এর অনুষ্ঠান একই মাসে নয়।`, f: (c) => grp(c.p[x]) !== grp(c.p[y]) }; },
    };
    const W = { same: 3, next: 5, fl: 2, par: 2, betw: 3, ord: 2, type: 2, nsame: 1 };
    const s1 = solve(base, () => { const [x, y] = sample([...Array(n).keys()], 2); return K[wp(W)](x, y); }, 1);
    if (!s1 || s1.clues.length > 15) continue;
    Object.assign(Z, { clues: s1.clues, trace: s1.trace });
    Z.table = () => (flats ? [3, 2, 1, 0].map((f) => `তলা ${f + 1}: A=${nm[inv[2 * f]]}, B=${nm[inv[2 * f + 1]]}`).join(' | ') : [0, 1, 2, 3].map((m) => `${MONTHS[mon[m]][0].slice(0, 3)}: ${dates[0]}=${nm[inv[2 * m]]}, ${dates[1]}=${nm[inv[2 * m + 1]]}`).join(' | '));
    const intro = flats
      ? { en: `Eight persons ${introList(nm)} live in a four-storey building. Each floor has two flats — flat A (to the west) and flat B (to the east) — and one person lives in each flat. The lowermost floor is floor 1 and the topmost floor is floor 4. Flat A of floor 2 is immediately above flat A of floor 1, and so on.`, bn: `আটজন — ${introListBn(nm)} — একটি চার তলা বাড়িতে থাকে। প্রতি তলায় দুটি flat — flat A (পশ্চিমে) ও flat B (পূর্বে) — প্রতিটিতে একজন। সবচেয়ে নিচের তলা 1, উপরের তলা 4; তলা 2-এর flat A ঠিক তলা 1-এর flat A-এর উপরে, এভাবে।` }
      : { en: `Eight persons ${introList(nm)} have events in four months — ${introList(mon.map((m) => MONTHS[m][0]))} of the same year — on either the ${th(dates[0])} or the ${th(dates[1])}, one person on each date (not necessarily in the same order).`, bn: `আটজন — ${introListBn(nm)} — একই বছরের চারটি মাসে (${introListBn(mon.map((m) => MB[MONTHS[m][0]]))}) অনুষ্ঠান করে, প্রতি মাসের ${dates[0]} বা ${dates[1]} তারিখে, প্রতি তারিখে একজন (এই ক্রমে নয়)।` };
    const how = flats ? '4 × 2 টেবিল আঁকো: সারি = তলা (উপরে 4), কলাম = flat A, flat B। "ঠিক উপরে একই ধরনের flat-এ" = একই কলামে এক ঘর উপরে — কেন: flat A-এর ঠিক উপরে আবার flat A।' : 'মাস × তারিখ টেবিল আঁকো (মাস ক্রমানুসারে, প্রতিটিতে দুটি তারিখ)। মোট 8টি ঘর একটা সময়রেখা — "ঠিক পরে" মানে পরের ঘর, মাস বদলালেও।';
    const QG = {
      who() { const s = ri(0, 7), ans = nm[inv[s]]; return { en: flats ? `Who lives in ${slotE(s)}?` : `Whose event is on ${slotE(s)}?`, bn: `${slotB(s)}-এ কে?`, ans, wrong: shuffle(nm.filter((v) => v !== ans)), why: [`টেবিলে ${slotB(s)} = ${ans}।`] }; },
      same() { const x = ri(0, 7), y = inv[S.p[x] ^ 1], ans = nm[y]; return { en: flats ? `Who lives on the same floor as ${nm[x]}?` : `Who has the event in the same month as ${nm[x]}?`, bn: flats ? `${nm[x]}-এর সাথে একই তলায় কে থাকে?` : `${nm[x]}-এর সাথে একই মাসে কার অনুষ্ঠান?`, ans, wrong: shuffle(nm.filter((v) => v !== ans && v !== nm[x])), why: [`${nm[x]} = ${slotB(S.p[x])}; একই ${flats ? 'তলার' : 'মাসের'} অন্য ঘরে ${ans}।`] }; },
      where() { const x = ri(0, 7), s = S.p[x], ans = flats ? `Floor ${grp(s) + 1}, flat ${'AB'[sub(s)]}` : `${dates[sub(s)]} ${mName(s)}`; const all = [...Array(8).keys()].filter((v) => v !== s).map((v) => (flats ? `Floor ${grp(v) + 1}, flat ${'AB'[sub(v)]}` : `${dates[sub(v)]} ${mName(v)}`)); return { en: flats ? `Where does ${nm[x]} live?` : `When is ${nm[x]}'s event?`, bn: `${nm[x]}${flats ? ' কোথায় থাকে' : '-এর অনুষ্ঠান কবে'}?`, ans, wrong: shuffle(all), why: [`টেবিলে ${nm[x]} = ${slotB(s)}।`] }; },
      betw() { const [x, y] = sample([...Array(8).keys()], 2); if (flats) { const gg = Math.abs(grp(S.p[x]) - grp(S.p[y])); return { en: `How many persons live on the floors between the floors of ${nm[x]} and ${nm[y]}? (persons on their own floors excluded)`, bn: `${nm[x]} ও ${nm[y]}-এর তলার মাঝের তলাগুলোতে কতজন থাকে?`, ans: Math.max(0, gg - 1) * 2, wrong: [gg * 2, Math.max(0, gg - 1), gg, gg * 2 + 2, 1, 3].filter((v) => v !== Math.max(0, gg - 1) * 2), why: [`${nm[x]} তলা ${grp(S.p[x]) + 1}, ${nm[y]} তলা ${grp(S.p[y]) + 1} → মাঝে ${Math.max(0, gg - 1)}টি তলা।`, `প্রতি তলায় 2 জন, তাই ${Math.max(0, gg - 1)} × 2 = ${Math.max(0, gg - 1) * 2} জন।`] }; } const gg = Math.abs(S.p[x] - S.p[y]) - 1; return { en: `How many persons have events between ${nm[x]} and ${nm[y]}?`, bn: `${nm[x]} ও ${nm[y]}-এর অনুষ্ঠানের মাঝে কতজনের অনুষ্ঠান?`, ans: gg, wrong: [gg + 1, gg - 1, gg + 2, 6 - gg].filter((v) => v >= 0 && v !== gg), why: [`সময়রেখায় ${nm[x]} = ${S.p[x] + 1}, ${nm[y]} = ${S.p[y] + 1} নম্বর ঘর।`, `মাঝে = |পার্থক্য| − 1 = ${gg}।`] }; },
      next() { const x = ri(0, 7), s = S.p[x], s2 = flats ? s + 2 : s + 1; if (s2 > 7) return null; const ans = nm[inv[s2]]; return { en: flats ? `Who lives immediately above ${nm[x]} in the same type of flat?` : `Whose event is immediately after ${nm[x]}'s event?`, bn: flats ? `${nm[x]}-এর ঠিক উপরে একই ধরনের flat-এ কে?` : `${nm[x]}-এর ঠিক পরে কার অনুষ্ঠান?`, ans, wrong: shuffle(nm.filter((v) => v !== ans && v !== nm[x])), why: [`${nm[x]} = ${slotB(s)}; ${flats ? 'একই কলামে এক তলা উপরে' : 'সময়রেখায় পরের ঘর'} = ${slotB(s2)}।`, `সেখানে ${ans}।`] }; },
    };
    for (let k = 0; k < 15; k++) {
      const q = QG[pick(o.q)]();
      if (!q) continue;
      const r = finish(Z, intro, q, how, flats ? 'Flat puzzle-এ "একই তলা" ও "ঠিক উপরে" clue জোড়া বানায় — আগে জোড়াগুলো বসাও, পরে flat A/B ঠিক করো।' : 'মাস-তারিখ puzzle = 8 ঘরের সময়রেখা; "মাসে 30 দিন" ধরনের clue মাসের দল ছেঁটে দেয়।');
      if (r) return o.raw ? { q: r, Z } : r;
    }
  }
  throw new Error('grid puzzle failed');
}

// ===================== years / ages =====================
function yearQ(raw) {
  for (let t = 0; t < 30; t++) {
    const n = ri(5, 6), nm = names(n), REF = 2025;
    const yrs = sample(Array.from({ length: 36 }, (_, i) => 1965 + i), n).sort((a, b) => a - b);
    const base = cached('ord' + n, () => perms(n).map((p) => ({ p })));
    const S = pick(base), Y = (c, x) => yrs[c.p[x]], age = (y) => REF - y;
    const K = {
      diff() { const [x, y] = sample([...Array(n).keys()], 2), d = Y(S, y) - Y(S, x); if (d <= 0) return null; return { en: `${nm[x]} is ${d} years older than ${nm[y]}.`, bn: `${nm[x]}, ${nm[y]}-এর চেয়ে ${d} বছরের বড়।`, f: (c) => Y(c, y) - Y(c, x) === d }; },
      older() { const [x, y] = sample([...Array(n).keys()], 2); if (Y(S, x) >= Y(S, y)) return null; return { en: `${nm[x]} is older than ${nm[y]}.`, bn: `${nm[x]}, ${nm[y]}-এর চেয়ে বড়।`, f: (c) => Y(c, x) < Y(c, y) }; },
      leap() { const x = ri(0, n - 1), l = Y(S, x) % 4 === 0; return { en: `${nm[x]} was ${l ? '' : 'not '}born in a leap year.`, bn: `${nm[x]}-এর জন্ম ${l ? '' : 'কোনো '}leap year-এ${l ? '' : ' নয়'}।`, f: (c) => (Y(c, x) % 4 === 0) === l }; },
      ext() { const x = ri(0, n - 1), r = S.p[x]; if (r !== 0 && r !== n - 1) return null; return { en: `${nm[x]} is the ${r === 0 ? 'oldest' : 'youngest'} of all.`, bn: `${nm[x]} সবার চেয়ে ${r === 0 ? 'বড়' : 'ছোট'}।`, f: (c) => c.p[x] === r }; },
      mult() { const x = ri(0, n - 1), a = age(Y(S, x)), m = pick([5, 3, 4]); return { en: `${nm[x]}'s age in ${REF} is ${a % m === 0 ? '' : 'not '}a multiple of ${m}.`, bn: `${REF} সালে ${nm[x]}-এর বয়স ${m}-এর গুণিতক${a % m === 0 ? '' : ' নয়'}।`, f: (c) => (age(Y(c, x)) % m === 0) === (a % m === 0) }; },
      betw() { const [x, y] = sample([...Array(n).keys()], 2), g = Math.abs(S.p[x] - S.p[y]) - 1; if (g < 1) return null; return { en: `Only ${g === 1 ? 'one person was' : nW(g) + ' persons were'} born between ${nm[x]} and ${nm[y]}.`, bn: `${nm[x]} ও ${nm[y]}-এর জন্মের মাঝে কেবল ${g} জনের জন্ম।`, f: (c) => Math.abs(c.p[x] - c.p[y]) - 1 === g }; },
      before() { const x = ri(0, n - 1), y0 = pick(yrs), b = Y(S, x) < y0; if (Y(S, x) === y0) return null; return { en: `${nm[x]} was born ${b ? 'before' : 'after'} ${y0}.`, bn: `${nm[x]}-এর জন্ম ${y0}-এর ${b ? 'আগে' : 'পরে'}।`, f: (c) => (b ? Y(c, x) < y0 : Y(c, x) > y0) }; },
    };
    const W = { diff: 6, older: 2, leap: 2, ext: 1, mult: 2, betw: 2, before: 2 };
    const s1 = solve(base, () => K[wp(W)](), 1);
    if (!s1 || s1.clues.length > 13) continue;
    const inv = Array(n); S.p.forEach((s, x) => (inv[s] = x));
    const Z = { clues: s1.clues, trace: s1.trace, total: base.length, table: () => inv.map((x, s) => `${nm[x]}: ${yrs[s]} (বয়স ${age(yrs[s])})`).join(' | ') };
    const v = ri(0, 3);
    let q;
    if (v === 0) { const x = ri(0, n - 1), a = age(Y(S, x)); q = { en: `What is the age of ${nm[x]} in ${REF}?`, bn: `${REF} সালে ${nm[x]}-এর বয়স কত?`, ans: a, wrong: yrs.map(age).filter((w) => w !== a).concat([a + 1, a - 1]), why: [`${nm[x]}-এর জন্ম ${Y(S, x)}।`, `বয়স = ${REF} − ${Y(S, x)} = ${a} (কেন: জন্মসাল থেকে এই সাল পর্যন্ত যত বছর কেটেছে)।`] }; }
    else if (v === 1) { const r = pick([0, n - 1, 1]), ans = nm[inv[r]]; q = { en: `Who is the ${r === 0 ? 'oldest' : r === 1 ? 'second oldest' : 'youngest'} person?`, bn: `সবচেয়ে ${r === 0 ? 'বড়' : r === 1 ? 'বড়ের পরের (দ্বিতীয় বড়)' : 'ছোট'} কে?`, ans, wrong: shuffle(nm.filter((w) => w !== ans)), why: [`জন্মসাল যত আগে, বয়স তত বেশি।`, `ক্রম (বড় → ছোট): ${inv.map((x) => nm[x]).join(', ')} → উত্তর ${ans}।`] }; }
    else if (v === 2) { const [x, y] = sample([...Array(n).keys()], 2), d = Math.abs(Y(S, x) - Y(S, y)); q = { en: `What is the difference between the ages of ${nm[x]} and ${nm[y]}?`, bn: `${nm[x]} ও ${nm[y]}-এর বয়সের পার্থক্য কত?`, ans: `${d} years`, wrong: [d + 1, d - 1, d + 2, d + 4, d - 2].filter((w) => w > 0).map((w) => `${w} years`), why: [`জন্মসাল: ${nm[x]} = ${Y(S, x)}, ${nm[y]} = ${Y(S, y)}।`, `বয়সের পার্থক্য = জন্মসালের পার্থক্য = ${d} বছর (কেন: দুজনের বয়স একই হারে বাড়ে)।`] }; }
    else { const s = ri(0, n - 1), ans = nm[inv[s]]; q = { en: `Who was born in ${yrs[s]}?`, bn: `${yrs[s]} সালে কার জন্ম?`, ans, wrong: shuffle(nm.filter((w) => w !== ans)), why: [`টেবিলে ${yrs[s]} = ${ans}।`] }; }
    const intro = { en: `${cap(nW(n))} persons ${introList(nm)} were born in different years — ${introList(yrs.map(String))} (not necessarily in the same order). Ages are calculated as of ${REF}, using only the year.`, bn: `${WNB[n]}জন — ${introListBn(nm)} — আলাদা আলাদা বছরে জন্মেছে: ${introListBn(yrs.map(String))} (এই ক্রমে নয়)। বয়স ${REF} সাল ধরে, শুধু সাল দিয়ে হিসাব।` };
    const r = finish(Z, intro, q, 'বছরগুলো ছোট → বড় সাজিয়ে টেবিল বানাও। "X, Y-এর চেয়ে d বছরের বড়" = জন্মসাল(Y) − জন্মসাল(X) = d — তালিকায় ঠিক d ব্যবধানের জোড়া খোঁজো (কেন: বড় মানে আগে জন্ম)।', 'বয়স-পার্থক্যের clue দিলে তালিকায় সেই পার্থক্যের জোড়া খুব কম থাকে — সেখান থেকেই শুরু করো।');
    if (r) return raw ? { q: r, Z } : r;
  }
  throw new Error('year puzzle failed');
}

// ===================== grid: person – attribute – attribute (– attribute) =====================
const CITY = ['Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Pune', 'Jaipur', 'Patna', 'Lucknow'];
const PROF = ['Doctor', 'Engineer', 'Teacher', 'Lawyer', 'Pilot', 'Banker', 'Chef', 'Architect'];
const COL = ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black'];
const GD = {
  city: { en: 'city', is: (X, v) => `${X} is from ${v}`, isB: (X, v) => `${X} ${v}-এর লোক`, the: (v) => `the person from ${v}`, theB: (v) => `${v}-এর লোক` },
  prof: { en: 'profession', is: (X, v) => `${X} is ${/^[AEIOU]/.test(v) ? 'an' : 'a'} ${v}`, isB: (X, v) => `${X} পেশায় ${v}`, the: (v) => `the ${v}`, theB: (v) => `${v}` },
  col: { en: 'favourite colour', is: (X, v) => `${X} likes ${v}`, isB: (X, v) => `${X} ${v} রং পছন্দ করে`, the: (v) => `the one who likes ${v}`, theB: (v) => `${v}-প্রেমী` },
};
function gridAQ(o) {
  for (let t = 0; t < 20; t++) {
    const n = o.n, keys = o.three ? ['city', 'prof', 'col'] : ['city', 'prof'], nm = names(n);
    const vals = { city: sample(CITY, n), prof: sample(PROF, n), col: sample(COL, n) };
    const P = perms(n), I = permInv(n);
    const base = cached(`grid${n}${keys.length}`, () => { const out = []; const rec = (k, acc) => { if (k === keys.length) { out.push(acc); return; } P.forEach((p, i) => rec(k + 1, [...acc, i])); }; rec(0, []); return out; });
    const S = pick(base), V = (c, k, x) => P[c[k]][x], W_ = (c, k, v) => I[c[k]][v];
    const K = {
      is() { const x = ri(0, n - 1), k = ri(0, keys.length - 1), v = V(S, k, x), D = GD[keys[k]]; return { en: `${D.is(nm[x], vals[keys[k]][v])}.`, bn: `${D.isB(nm[x], vals[keys[k]][v])}।`, f: (c) => V(c, k, x) === v }; },
      not() { const x = ri(0, n - 1), k = ri(0, keys.length - 1), v = ri(0, n - 1), D = GD[keys[k]]; if (V(S, k, x) === v) return null; return { en: `${D.is(nm[x], vals[keys[k]][v]).replace(' is ', ' is not ').replace(' likes ', ' does not like ')}.`, bn: `${D.isB(nm[x], vals[keys[k]][v])} নয়।`.replace('পছন্দ করে নয়', 'পছন্দ করে না'), f: (c) => V(c, k, x) !== v }; },
      link() { const [k1, k2] = sample([...keys.keys()], 2), x = ri(0, n - 1), v1 = V(S, k1, x), v2 = V(S, k2, x), D1 = GD[keys[k1]], D2 = GD[keys[k2]]; return { en: `${cap(D1.the(vals[keys[k1]][v1]))} ${D2.is('', vals[keys[k2]][v2]).trim()}.`, bn: `${D1.theB(vals[keys[k1]][v1])} — ${D2.isB('', vals[keys[k2]][v2]).trim()}।`, f: (c) => V(c, k2, W_(c, k1, v1)) === v2 }; },
      nlink() { const [k1, k2] = sample([...keys.keys()], 2), v1 = ri(0, n - 1), v2 = ri(0, n - 1), x = W_(S, k1, v1); if (V(S, k2, x) === v2) return null; const D1 = GD[keys[k1]], D2 = GD[keys[k2]]; return { en: `${cap(D1.the(vals[keys[k1]][v1]))} ${D2.is('', vals[keys[k2]][v2]).trim().replace(/^is /, 'is not ').replace(/^likes /, 'does not like ')}.`, bn: `${D1.theB(vals[keys[k1]][v1])} — ${D2.isB('', vals[keys[k2]][v2]).trim()} নয়।`.replace('পছন্দ করে নয়', 'পছন্দ করে না'), f: (c) => V(c, k2, W_(c, k1, v1)) !== v2 }; },
      neither() { const x = ri(0, n - 1), [k1, k2] = sample([...keys.keys()], 2), a = ri(0, n - 1), b = ri(0, n - 1); if (V(S, k1, x) === a || V(S, k2, x) === b) return null; const A = vals[keys[k1]][a], Bv = vals[keys[k2]][b]; return { en: `${nm[x]} is neither ${GD[keys[k1]].is('', A).trim().replace(/^is /, '').replace(/^likes /, 'one who likes ')} nor ${GD[keys[k2]].is('', Bv).trim().replace(/^is /, '').replace(/^likes /, 'one who likes ')}.`, bn: `${nm[x]} — ${GD[keys[k1]].isB('', A).trim()} নয়, ${GD[keys[k2]].isB('', Bv).trim()}-ও নয়।`.replace('পছন্দ করে নয়', 'পছন্দ করে না'), f: (c) => V(c, k1, x) !== a && V(c, k2, x) !== b }; },
      either() { const k = ri(0, keys.length - 1), v = ri(0, n - 1), x = W_(S, k, v), y = pick([...Array(n).keys()].filter((i) => i !== x)), [p, q] = shuffle([x, y]), D = GD[keys[k]]; return { en: `${cap(D.the(vals[keys[k]][v]))} is either ${nm[p]} or ${nm[q]}.`, bn: `${D.theB(vals[keys[k]][v])} হয় ${nm[p]}, নয়তো ${nm[q]}।`, f: (c) => { const w = W_(c, k, v); return w === p || w === q; } }; },
    };
    const Wt = { is: 1, not: 3, link: 3, nlink: 3, neither: 2, either: 2 };
    const s1 = solve(base, () => K[wp(Wt)](), 1, 200);
    if (!s1 || s1.clues.length > (o.three ? 16 : 13)) continue;
    const row = (x) => `${nm[x]}–${keys.map((k, i) => vals[k][V(S, i, x)]).join('–')}`;
    const Z = { clues: s1.clues, trace: s1.trace, total: base.length, table: () => nm.map((_, x) => row(x)).join(' | ') };
    const v = ri(0, 3);
    let q;
    if (v === 0) { const k = ri(0, keys.length - 1), val = ri(0, n - 1), ans = nm[W_(S, k, val)]; q = { en: `Who is ${GD[keys[k]].the(vals[keys[k]][val]).replace(/^the person /, '').replace(/^the one /, '').replace(/^the /, 'the ')}?`.replace('Who is from', 'Who is from').replace('Who is who likes', 'Who likes'), bn: `${GD[keys[k]].theB(vals[keys[k]][val])} কে?`, ans, wrong: shuffle(nm.filter((w) => w !== ans)), why: [`টেবিলের ${vals[keys[k]][val]} ঘরে নাম ${ans}।`] }; }
    else if (v === 1) { const x = ri(0, n - 1), k = ri(0, keys.length - 1), ans = vals[keys[k]][V(S, k, x)]; q = { en: `What is the ${GD[keys[k]].en} of ${nm[x]}?`, bn: `${nm[x]}-এর ${GD[keys[k]].en} কী?`, ans, wrong: shuffle(vals[keys[k]].filter((w) => w !== ans)), why: [`টেবিলে ${nm[x]}-এর সারি: ${row(x)}।`] }; }
    else if (v === 2) { const [k1, k2] = sample([...keys.keys()], 2), val = ri(0, n - 1), x = W_(S, k1, val), ans = vals[keys[k2]][V(S, k2, x)]; q = { en: `What is the ${GD[keys[k2]].en} of ${GD[keys[k1]].the(vals[keys[k1]][val])}?`, bn: `${GD[keys[k1]].theB(vals[keys[k1]][val])}-এর ${GD[keys[k2]].en} কী?`, ans, wrong: shuffle(vals[keys[k2]].filter((w) => w !== ans)), why: [`${GD[keys[k1]].theB(vals[keys[k1]][val])} = ${nm[x]}।`, `${nm[x]}-এর ${GD[keys[k2]].en} = ${ans}।`] }; }
    else {
      const x = ri(0, n - 1), ans = row(x), w = [];
      for (let k = 0; k < keys.length; k++) for (let y = 0; y < n; y++) if (y !== x) { const parts = keys.map((kk, i) => vals[kk][V(S, i, x)]); parts[k] = vals[keys[k]][V(S, k, y)]; w.push(`${nm[x]}–${parts.join('–')}`); }
      q = { en: 'Which of the following combinations is correct?', bn: 'নিচের কোন সমন্বয়টি সঠিক?', ans, wrong: shuffle(w), why: [`টেবিল থেকে ${nm[x]}-এর সারি পড়ো।`, `সঠিক: ${ans}; বাকিগুলোতে একটা করে ঘর ভুল।`] };
    }
    const intro = { en: `${cap(nW(n))} persons ${introList(nm)} are from different cities — ${introList(vals.city)} — and have different professions — ${introList(vals.prof)}${o.three ? `. Each also likes a different colour — ${introList(vals.col)}` : ''} (not necessarily in the same order).`, bn: `${WNB[n]}জন — ${introListBn(nm)} — আলাদা শহরের (${introListBn(vals.city)}) এবং আলাদা পেশার (${introListBn(vals.prof)})${o.three ? `; প্রত্যেকে আলাদা রং পছন্দ করে (${introListBn(vals.col)})` : ''} (এই ক্রমে নয়)।` };
    const r = finish(Z, intro, q, `${keys.length + 1}-কলামের টেবিল আঁকো (নাম × ${keys.map((k) => GD[k].en).join(' × ')})। সরাসরি clue-এ ✓, "নয়" clue-এ ✗ দাও; কোনো সারি বা কলামে একটাই খালি থাকলে সেটা ✓ — কেন: প্রত্যেকের ঠিক একটা মান, প্রতিটা মানও ঠিক একজনের।`, '"Either X or Y" আর "neither … nor" clue ✗ দিয়ে ঘর কাটে; একটা সারিতে n − 1টা ✗ হলে বাকিটা নিশ্চিত ✓।');
    if (r) return o.raw ? { q: r, Z } : r;
  }
  throw new Error('grid attr failed');
}

// ===================== comparison =====================
const MEAS = [
  { more: 'taller', less: 'shorter', most: 'tallest', least: 'shortest', mB: 'লম্বা', lB: 'বেঁটে', what: 'height', wB: 'উচ্চতা' },
  { more: 'heavier', less: 'lighter', most: 'heaviest', least: 'lightest', mB: 'ভারী', lB: 'হালকা', what: 'weight', wB: 'ওজন' },
  { more: 'richer', less: 'poorer', most: 'richest', least: 'poorest', mB: 'ধনী', lB: 'গরিব', what: 'wealth', wB: 'সম্পদ' },
  { more: 'older', less: 'younger', most: 'oldest', least: 'youngest', mB: 'বড় (বয়সে)', lB: 'ছোট (বয়সে)', what: 'age', wB: 'বয়স' },
];
function compareQ(o) {
  for (let t = 0; t < 40; t++) {
    const n = o.n(), nm = names(n), M = pick(MEAS), base = cached('ord' + n, () => perms(n).map((p) => ({ p }))), S = pick(base); // p[x] = rank, 0 = most
    const K = {
      gt() { const [x, y] = sample([...Array(n).keys()], 2); const [a, b] = S.p[x] < S.p[y] ? [x, y] : [y, x]; return Math.random() < 0.5 ? { en: `${nm[a]} is ${M.more} than ${nm[b]}.`, bn: `${nm[a]}, ${nm[b]}-এর চেয়ে ${M.mB}।`, f: (c) => c.p[a] < c.p[b] } : { en: `${nm[b]} is ${M.less} than ${nm[a]}.`, bn: `${nm[b]}, ${nm[a]}-এর চেয়ে ${M.lB}।`, f: (c) => c.p[a] < c.p[b] }; },
      but() { const [x, y, z] = sample([...Array(n).keys()], 3).sort((a, b) => S.p[a] - S.p[b]); return { en: `${nm[y]} is ${M.less} than ${nm[x]} but ${M.more} than ${nm[z]}.`, bn: `${nm[y]}, ${nm[x]}-এর চেয়ে ${M.lB} কিন্তু ${nm[z]}-এর চেয়ে ${M.mB}।`, f: (c) => c.p[x] < c.p[y] && c.p[y] < c.p[z] }; },
      only() { const x = ri(0, n - 1), r = S.p[x]; if (r === 0 || r === n - 1) return null; return Math.random() < 0.5 ? { en: `Only ${r === 1 ? 'one person is' : nW(r) + ' persons are'} ${M.more} than ${nm[x]}.`, bn: `${nm[x]}-এর চেয়ে ${M.mB} কেবল ${r} জন।`, f: (c) => c.p[x] === r } : { en: `${nm[x]} is ${M.more} than only ${nW(n - 1 - r)} ${n - 1 - r === 1 ? 'person' : 'persons'}.`, bn: `${nm[x]} কেবল ${n - 1 - r} জনের চেয়ে ${M.mB}।`, f: (c) => c.p[x] === r }; },
      ext() { const x = ri(0, n - 1), r = S.p[x]; if (r !== 0 && r !== n - 1) return Math.random() < 0.5 ? { en: `${nm[x]} is neither the ${M.most} nor the ${M.least}.`, bn: `${nm[x]} সবচেয়ে ${M.mB}-ও নয়, সবচেয়ে ${M.lB}-ও নয়।`, f: (c) => c.p[x] !== 0 && c.p[x] !== n - 1 } : null; return { en: `${nm[x]} is the ${r === 0 ? M.most : M.least}.`, bn: `${nm[x]} সবচেয়ে ${r === 0 ? M.mB : M.lB}।`, f: (c) => c.p[x] === r }; },
      nmost() { const x = ri(0, n - 1); if (S.p[x] === 0) return null; return { en: `${nm[x]} is not the ${M.most}.`, bn: `${nm[x]} সবচেয়ে ${M.mB} নয়।`, f: (c) => c.p[x] !== 0 }; },
    };
    const Wt = { gt: 4, but: 4, only: 1, ext: 1, nmost: 1 };
    const inv = Array(n); S.p.forEach((r, x) => (inv[r] = x));
    // choose the question first; for the partial variant stop as soon as its answer is fixed
    const v = ri(0, 2), rk = v === 0 ? pick([0, n - 1]) : v === 1 ? ri(1, n - 2) : null, qx = ri(0, n - 1);
    const ansOf = (c) => (v === 2 ? c.p[qx] : seatX(c, rk));
    const seatX = (c, r) => { for (let i = 0; i < n; i++) if (c.p[i] === r) return i; return -1; };
    let cands = base, clues = [], trace = [];
    const done = (L) => (o.partial ? L.every((c) => ansOf(c) === ansOf(L[0])) : L.length === 1);
    for (let it = 0; it < 120 && !done(cands); it++) {
      const cl = K[wp(Wt)]();
      if (!cl || clues.some((c) => c.en === cl.en)) continue;
      const Lc = cands.filter(cl.f);
      if (Lc.length < cands.length) { clues.push(cl); trace.push(Lc.length); cands = Lc; }
    }
    if (!done(cands) || clues.length > 9 || (o.partial && cands.length === 1)) continue;
    const full = inv.map((x) => nm[x]).join(' > ');
    const Z = { clues, trace, total: base.length, line2: o.partial ? `clue বসিয়ে সম্ভাব্য ক্রম কমে: ${chainTxt([base.length, ...trace])} — পুরো ক্রম একটায় নামে না, কিন্তু প্রশ্নের উত্তর প্রতিটি টিকে থাকা ক্রমে একই, তাই উত্তর নিশ্চিত।` : null, table: () => (o.partial ? `জানা ক্রম মেলালে (সম্ভাব্য ${cands.length}টি ক্রম) — সত্যিকার একটি: ${full}` : `${M.most} → ${M.least}: ${full}`) };
    let q;
    if (v === 0) { const ans = nm[inv[rk]]; q = { en: `Who is the ${rk === 0 ? M.most : M.least}?`, bn: `সবচেয়ে ${rk === 0 ? M.mB : M.lB} কে?`, ans, wrong: shuffle(nm.filter((w) => w !== ans)), why: [o.partial ? `পুরো ক্রম জানা না গেলেও সব সম্ভাব্য ক্রমে ${rk === 0 ? 'প্রথম' : 'শেষ'} জন একই — ${ans} (কেন: সবাই অন্তত একটা clue-এ ${ans}-এর ${rk === 0 ? 'নিচে' : 'উপরে'})।` : `ক্রম থেকে ${rk === 0 ? 'প্রথম' : 'শেষ'} জন ${ans}।`] }; }
    else if (v === 1) { const ans = nm[inv[rk]]; q = { en: `Who is the ${ORD[rk + 1]} ${M.most}?`, bn: `${ORDB[rk + 1]} সবচেয়ে ${M.mB} কে?`, ans, wrong: shuffle(nm.filter((w) => w !== ans)), why: [`${M.most} থেকে গুনলে ${rk + 1} নম্বরে ${ans}${o.partial ? ' — সব সম্ভাব্য ক্রমেই এই জায়গা একই' : ''}।`] }; }
    else { const r = S.p[qx]; q = { en: `How many persons are ${M.more} than ${nm[qx]}?`, bn: `${nm[qx]}-এর চেয়ে ${M.mB} কতজন?`, ans: r, wrong: [n - 1 - r, r + 1, r - 1, r + 2].filter((w) => w >= 0 && w !== r), why: [`${nm[qx]}-এর উপরে আছে ${r} জন${o.partial ? ' — প্রতিটি সম্ভাব্য ক্রমেই' : ''}।`] }; }
    const intro = { en: `Among ${nW(n)} persons ${introList(nm)}, each has a different ${M.what}.`, bn: `${introListBn(nm)} — এই ${n} জনের ${M.wB} আলাদা আলাদা।` };
    const r = finish(Z, intro, q, `একটা খাড়া দাগ টানো: উপরে সবচেয়ে ${M.mB}, নিচে সবচেয়ে ${M.lB}। প্রতিটি clue-কে ">" চিহ্নে লেখো (A > B > C) ও শিকল জোড়া লাগাও — কেন: তুলনা transitive (A > B, B > C হলে A > C)।`, '"X > Y but X < Z" = Z > X > Y; একই নাম দুই শিকলে থাকলে সেখানেই জোড়া লাগাও।');
    if (r) return o.raw ? { q: r, Z } : r;
  }
  throw new Error('compare failed');
}

// ===================== blood relation + floors =====================
// Members: 0 GF, 1 GM (couple), 2 C (their child), 3 SP (C's spouse), 4 K1, 5 K2 (children of C & SP)
function family() {
  const cg = pick(['m', 'f']), g = ['m', 'f', cg, cg === 'm' ? 'f' : 'm', pick(['m', 'f']), pick(['m', 'f'])];
  const gen = [0, 0, 1, 1, 2, 2], blood = [true, true, true, false, true, true];
  const W = (m, f) => (g === null ? m : f);
  const rel = (a, b) => { // a is b's ___
    const ga = g[a] === 'm';
    if ((a <= 1 && b <= 1) || ([a, b].includes(2) && [a, b].includes(3))) return ga ? 'husband' : 'wife';
    if (a >= 4 && b >= 4) return ga ? 'brother' : 'sister';
    if (gen[a] + 1 === gen[b]) { if (a <= 1 && b === 3) return ga ? 'father-in-law' : 'mother-in-law'; return ga ? 'father' : 'mother'; }
    if (gen[a] === gen[b] + 1) { if (a === 3 && b <= 1) return ga ? 'son-in-law' : 'daughter-in-law'; return ga ? 'son' : 'daughter'; }
    if (gen[a] + 2 === gen[b]) return ga ? 'grandfather' : 'grandmother';
    if (gen[a] === gen[b] + 2) return ga ? 'grandson' : 'granddaughter';
    return W('relative', 'relative');
  };
  return { g, rel };
}
const RELB = { husband: 'স্বামী', wife: 'স্ত্রী', brother: 'ভাই', sister: 'বোন', father: 'বাবা', mother: 'মা', son: 'ছেলে', daughter: 'মেয়ে', 'father-in-law': 'শ্বশুর', 'mother-in-law': 'শাশুড়ি', 'son-in-law': 'জামাই', 'daughter-in-law': 'পুত্রবধূ', grandfather: 'দাদু/ঠাকুরদা', grandmother: 'ঠাকুমা/দিদিমা', grandson: 'নাতি', granddaughter: 'নাতনি' };
function bloodQ(raw) {
  for (let t = 0; t < 30; t++) {
    const F = family(), nm = sample('ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''), 6), n = 6;
    const facts = [
      { en: `${nm[0]} is married to ${nm[1]}.`, bn: `${nm[0]}-এর সাথে ${nm[1]}-এর বিয়ে হয়েছে।` },
      { en: `${nm[2]} is the ${F.g[2] === 'm' ? 'son' : 'daughter'} of ${nm[1]}.`, bn: `${nm[2]}, ${nm[1]}-এর ${F.g[2] === 'm' ? 'ছেলে' : 'মেয়ে'}।` },
      { en: `${nm[3]} is the ${F.g[3] === 'm' ? 'husband' : 'wife'} of ${nm[2]}.`, bn: `${nm[3]}, ${nm[2]}-এর ${F.g[3] === 'm' ? 'স্বামী' : 'স্ত্রী'}।` },
      { en: `${nm[4]} and ${nm[5]} are the children of ${nm[3]}; ${nm[4]} is ${F.g[4] === 'm' ? 'male' : 'female'} and ${nm[5]} is ${F.g[5] === 'm' ? 'male' : 'female'}.`, bn: `${nm[4]} ও ${nm[5]}, ${nm[3]}-এর সন্তান; ${nm[4]} ${F.g[4] === 'm' ? 'পুরুষ' : 'মহিলা'}, ${nm[5]} ${F.g[5] === 'm' ? 'পুরুষ' : 'মহিলা'}।` },
      { en: `${nm[0]} is ${F.g[0] === 'm' ? 'male' : 'female'}.`, bn: `${nm[0]} ${F.g[0] === 'm' ? 'পুরুষ' : 'মহিলা'}।` },
    ];
    const base = cached('ord6', () => perms(6).map((p) => ({ p }))), S = pick(base);
    const desc = (m) => { // relational description of member m via some other member a, only if unique
      const opts = [...Array(n).keys()].filter((a) => a !== m && [...Array(n).keys()].filter((z) => z !== a && F.rel(z, a) === F.rel(m, a)).length === 1);
      if (!opts.length || Math.random() < 0.35) return { en: nm[m], bn: nm[m], bg: `${nm[m]}-এর` };
      const a = pick(opts), r = F.rel(m, a);
      return { en: `${nm[a]}'s ${r}`, bn: `${nm[a]}-এর ${RELB[r]}`, bg: `${nm[a]}-এর ${RELB[r]}-এর` };
    };
    const K = {
      adj() { const [x, y] = sample([...Array(n).keys()], 2), d = S.p[x] - S.p[y]; if (Math.abs(d) > 2) return null; const X = desc(x), Y = desc(y), u = d > 0, k = Math.abs(d); return { en: `${cap(X.en)} lives ${k === 1 ? 'immediately' : 'two floors'} ${u ? 'above' : 'below'} ${Y.en}.`, bn: `${X.bn}, ${Y.bg} ${k === 1 ? 'ঠিক' : 'দুই তলা'} ${u ? 'উপরে' : 'নিচে'} থাকে।`, f: (c) => c.p[x] - c.p[y] === d }; },
      abs() { const x = ri(0, n - 1), s = S.p[x], X = desc(x); return { en: `${cap(X.en)} lives on ${s === n - 1 ? 'the topmost floor' : s === 0 ? 'the lowermost floor' : 'floor ' + (s + 1)}.`, bn: `${X.bn} ${s === n - 1 ? 'সবচেয়ে উপরের' : s === 0 ? 'সবচেয়ে নিচের' : s + 1} তলায় থাকে।`, f: (c) => c.p[x] === s }; },
      par() { const x = ri(0, n - 1), e = (S.p[x] + 1) % 2 === 0, X = desc(x); return { en: `${cap(X.en)} lives on an ${e ? 'even' : 'odd'}-numbered floor.`, bn: `${X.bn} ${e ? 'জোড়' : 'বিজোড়'} নম্বর তলায় থাকে।`, f: (c) => ((c.p[x] + 1) % 2 === 0) === e }; },
      betw() { const [x, y] = sample([...Array(n).keys()], 2), g = Math.abs(S.p[x] - S.p[y]) - 1; if (g < 1) return null; const X = desc(x), Y = desc(y); return { en: `Only ${g === 1 ? 'one person lives' : nW(g) + ' persons live'} between ${X.en} and ${Y.en}.`, bn: `${X.bn} ও ${Y.bg} মাঝে কেবল ${g} জন থাকে।`, f: (c) => Math.abs(c.p[x] - c.p[y]) - 1 === g }; },
      ord() { const [x, y] = sample([...Array(n).keys()], 2), u = S.p[x] > S.p[y], X = desc(x), Y = desc(y); return { en: `${cap(X.en)} lives somewhere ${u ? 'above' : 'below'} ${Y.en}.`, bn: `${X.bn}, ${Y.bg} ${u ? 'উপরে' : 'নিচে'} কোথাও থাকে।`, f: (c) => (c.p[x] > c.p[y]) === u }; },
    };
    const Wt = { adj: 5, abs: 1, par: 2, betw: 3, ord: 2 };
    const s1 = solve(base, () => K[wp(Wt)](), 1);
    if (!s1 || s1.clues.length > 10) continue;
    const inv = Array(n); S.p.forEach((s, x) => (inv[s] = x));
    const Z = { clues: [...facts.map((f) => ({ ...f })), ...s1.clues], trace: s1.trace, total: base.length, table: () => inv.map((x, s) => `${s + 1}: ${nm[x]}`).reverse().join(' | ') + ' (উপর → নিচ)' };
    const v = ri(0, 2);
    let q;
    if (v === 0) { const [s1_, s2_] = sample([...Array(n).keys()], 2), a = inv[s1_], b = inv[s2_], r = F.rel(a, b); const all = ['husband', 'wife', 'brother', 'sister', 'father', 'mother', 'son', 'daughter', 'father-in-law', 'mother-in-law', 'son-in-law', 'daughter-in-law', 'grandfather', 'grandmother', 'grandson', 'granddaughter']; q = { en: `How is the person living on floor ${s1_ + 1} related to the person living on floor ${s2_ + 1}?`, bn: `${s1_ + 1} তলার ব্যক্তি ${s2_ + 1} তলার ব্যক্তির কী হন?`, ans: cap(r), wrong: shuffle(all.filter((w, i) => w !== r && (i % 2 === 0) === (F.g[a] === 'm'))).map(cap), why: [`${s1_ + 1} তলায় ${nm[a]}, ${s2_ + 1} তলায় ${nm[b]}।`, `পরিবার-গাছ: ${nm[0]} + ${nm[1]} → ${nm[2]} (+ ${nm[3]}) → ${nm[4]}, ${nm[5]}; তাই ${nm[a]}, ${nm[b]}-এর ${RELB[r]} (${r})।`] }; }
    else if (v === 1) { const s = ri(0, n - 1), ans = nm[inv[s]]; q = { en: `Who lives on floor ${s + 1}?`, bn: `${s + 1} তলায় কে থাকে?`, ans, wrong: shuffle(nm.filter((w) => w !== ans)), why: [`টেবিলে ${s + 1} তলা = ${ans}।`] }; }
    else { const x = ri(0, n - 1), a = pick([...Array(n).keys()].filter((z) => z !== x)), r = F.rel(x, a); if ([...Array(n).keys()].filter((z) => z !== a && F.rel(z, a) === r).length !== 1) continue; const s = S.p[x]; q = { en: `On which floor does ${nm[a]}'s ${r} live?`, bn: `${nm[a]}-এর ${RELB[r]} কোন তলায় থাকে?`, ans: `Floor ${s + 1}`, wrong: shuffle([...Array(n).keys()].filter((z) => z !== s).map((z) => `Floor ${z + 1}`)), why: [`${nm[a]}-এর ${RELB[r]} = ${nm[x]} (পরিবার-গাছ থেকে)।`, `${nm[x]} থাকে ${s + 1} তলায়।`] }; }
    const intro = { en: `Six members of a family — ${introList(nm.slice().sort())} — live on six different floors of a building, one on each floor; floor 1 is the lowermost and floor 6 the topmost. The family has two married couples.`, bn: `একটি পরিবারের ছয়জন — ${introListBn(nm.slice().sort())} — একটি বাড়ির ছয়টি আলাদা তলায় থাকে, প্রতি তলায় একজন; 1 তলা সবচেয়ে নিচে, 6 তলা সবচেয়ে উপরে। পরিবারে দুটি বিবাহিত দম্পতি।` };
    const r = finish(Z, intro, q, 'আগে সম্পর্কের তথ্য দিয়ে পরিবার-গাছ আঁকো (= বিয়ে, ↓ সন্তান, +/− লিঙ্গ); তারপর "X-এর মা" ধরনের বর্ণনাকে নামে বদলে তলার টেবিল ভরাও — কেন: গাছ থেকে প্রতিটি বর্ণনা ঠিক একজনকে বোঝায়।', 'প্রথমে গাছ, পরে তলা — "B-এর শ্বশুর" কে তা না জেনে তলায় বসাতে গেলে ভুল case বাড়ে।');
    if (r) return raw ? { q: r, Z } : r;
  }
  throw new Error('blood failed');
}

// ===================== selection (team from a group with conditions) =====================
function selectQ(raw) {
  for (let t = 0; t < 200; t++) {
    const men = sample(['A', 'B', 'C', 'D', 'E', 'F'], 4).sort(), women = sample(['P', 'Q', 'R', 'S', 'T'], 3).sort(), all = [...men, ...women], k = 4, minW = pick([1, 2]);
    const rules = [];
    const pairs = shuffle(all.flatMap((a, i) => all.slice(i + 1).map((b) => [a, b])));
    const mk1 = () => {
      const [a, b] = pick(pairs), v = ri(0, 2);
      if (v === 0) return { en: `${a} and ${b} must be selected together (either both or neither).`, bn: `${a} ও ${b} একসাথে থাকবে (দুজনেই, নয়তো কেউই নয়)।`, f: (T) => T.has(a) === T.has(b), s: `${a} ও ${b} একসাথে` };
      if (v === 1) return { en: `${a} cannot be selected with ${b}.`, bn: `${a} ও ${b} একসাথে নির্বাচিত হতে পারে না।`, f: (T) => !(T.has(a) && T.has(b)), s: `${a} ও ${b} একসাথে নয়` };
      return { en: `If ${a} is selected, ${b} must also be selected.`, bn: `${a} নির্বাচিত হলে ${b}-কেও নিতে হবে।`, f: (T) => !T.has(a) || T.has(b), s: `${a} থাকলে ${b} থাকবেই` };
    };
    for (let i = 0; i < 3; i++) rules.push(mk1());
    const base = { en: `The team must have exactly ${k} members, including at least ${nW(minW)} ${minW === 1 ? 'woman' : 'women'}.`, bn: `দলে ঠিক ${k} জন থাকবে, তার মধ্যে অন্তত ${minW} জন মহিলা।`, f: (T) => T.size === k && women.filter((w) => T.has(w)).length >= minW, s: `${k} জন, অন্তত ${minW} মহিলা` };
    const R = [base, ...rules];
    const teams = [];
    for (let m = 0; m < 1 << all.length; m++) { const T = new Set(all.filter((_, i) => (m >> i) & 1)); if (T.size === k) teams.push(T); }
    const ok = teams.filter((T) => R.every((r) => r.f(T))), bad = teams.filter((T) => !R.every((r) => r.f(T)));
    if (ok.length < 1 || ok.length > 6 || bad.length < 3) continue;
    const tx = (T) => [...T].sort().join(', ');
    const v = ri(0, 1);
    let q;
    if (v === 0) {
      const ans = pick(ok), wr = shuffle(bad).slice(0, 12), why = wr.slice(0, 2).map((T) => `${tx(T)} বাতিল — নিয়ম ভাঙে: "${R.find((r) => !r.f(T)).s}"।`);
      q = { en: 'Which of the following can be the team?', bn: 'নিচের কোনটি দল হতে পারে?', ans: tx(ans), wrong: wr.map(tx), why: [`${tx(ans)} সব নিয়ম মানে (${R.map((r) => r.s).join('; ')})।`, ...why] };
    } else {
      const must = all.filter((p) => ok.every((T) => T.has(p)));
      const x = pick(all), okx = ok.filter((T) => T.has(x));
      if (!okx.length) continue;
      const mustX = all.filter((p) => p !== x && okx.every((T) => T.has(p))), cannot = all.filter((p) => p !== x && okx.every((T) => !T.has(p)));
      if (!mustX.length && !cannot.length) continue;
      const useMust = mustX.length && (!cannot.length || Math.random() < 0.5), ans = pick(useMust ? mustX : cannot);
      const wrong = all.filter((p) => p !== x && p !== ans && (useMust ? !mustX.includes(p) : !cannot.includes(p)));
      q = { en: `If ${x} is selected, who among the following ${useMust ? 'must also be selected' : 'cannot be selected'}?`, bn: `${x} নির্বাচিত হলে নিচের কাকে ${useMust ? 'অবশ্যই নিতে হবে' : 'নেওয়া যাবে না'}?`, ans, wrong: shuffle(wrong), why: [`${x}-সহ বৈধ দল: ${okx.map(tx).join(' / ')} (মোট ${okx.length}টি)।`, `প্রতিটি বৈধ দলে ${ans} ${useMust ? 'আছে' : 'নেই'} — তাই উত্তর ${ans}।`] };
      void must;
    }
    const Z = { clues: R, trace: [ok.length], total: teams.length, line2: `${teams.length}টি সম্ভাব্য ${k}-জনের দলের মধ্যে সব শর্ত মানে মাত্র ${ok.length}টি — প্রশ্নের উত্তর এগুলো থেকেই।`, table: () => `বৈধ দল: ${ok.map(tx).join(' / ')}` };
    const intro = { en: `A team is to be selected from four men ${introList(men)} and three women ${introList(women)} under these conditions:`, bn: `চারজন পুরুষ (${introListBn(men)}) ও তিনজন মহিলা (${introListBn(women)}) থেকে একটি দল বাছতে হবে, শর্ত:` };
    const r = finish(Z, intro, q, 'শর্তগুলো ছোট নিয়মে লেখো (A ↔ B একসাথে, A ✗ B, A → B)। তারপর প্রতিটি বিকল্প দল একে একে নিয়ম দিয়ে যাচাই করো — কেন: একটা নিয়ম ভাঙলেই দল বাতিল, তাই সব বিকল্প পুরো গুনতে হয় না।', '"If A then B" নিয়ম উল্টো দিকে চলে না: B থাকলে A থাকতেই হবে — এমন নয়। বিকল্প থেকে বাতিল করা (elimination) সবচেয়ে দ্রুত।');
    if (r) return raw ? { q: r, Z } : r;
  }
  throw new Error('select failed');
}

// ===================== types =====================
const types = [
  { id: 'pz_floor', lvl: 1, bn: 'তলার puzzle (এক তলায় একজন)', gen: () => orderQ({ kind: 'floor', n: () => ri(5, 6), q: ['who', 'slot', 'rel', 'betw', 'cnt'] }) },
  { id: 'pz_days', lvl: 1, bn: 'সপ্তাহের দিনের scheduling', gen: () => orderQ({ kind: 'day', n: () => ri(5, 7), q: ['who', 'slot', 'rel', 'betw', 'cnt'] }) },
  { id: 'pz_compare', lvl: 1, bn: 'তুলনা (লম্বা/ভারী/বড়)', gen: () => compareQ({ n: () => ri(4, 6) }) },
  { id: 'pz_grid', lvl: 1, bn: 'নাম–শহর–পেশা টেবিল (4 জন)', gen: () => gridAQ({ n: 4 }) },
  { id: 'pz_floorattr', lvl: 2, bn: 'তলা + পছন্দ', gen: () => orderQ({ kind: 'floor', n: () => ri(5, 6), att: true, q: ['attr', 'attr', 'who', 'truth'] }) },
  { id: 'pz_box', lvl: 2, bn: 'বাক্সের স্তূপ (নাম + রং)', gen: () => orderQ({ kind: 'box', n: () => ri(5, 6), att: true, q: ['attr', 'who', 'cnt', 'betw'] }) },
  { id: 'pz_daysattr', lvl: 2, bn: 'দিন + বিষয় scheduling', gen: () => orderQ({ kind: 'day', n: () => ri(5, 6), att: true, q: ['attr', 'attr', 'rel', 'truth'] }) },
  { id: 'pz_grid5', lvl: 2, bn: 'নাম–শহর–পেশা টেবিল (5 জন)', gen: () => gridAQ({ n: 5 }) },
  { id: 'pz_year', lvl: 2, bn: 'জন্মসাল ও বয়সের puzzle', gen: () => yearQ() },
  { id: 'pz_comp2', lvl: 2, bn: 'অসম্পূর্ণ তুলনা — যা নিশ্চিত', gen: () => compareQ({ n: () => ri(5, 6), partial: true }) },
  { id: 'pz_select', lvl: 2, bn: 'শর্তসাপেক্ষে দল নির্বাচন', gen: () => selectQ() },
  { id: 'pz_flat', lvl: 3, bn: 'তলা × flat (A/B) puzzle', gen: () => gridQ({ kind: 'flat', q: ['who', 'same', 'where', 'next', 'betw'] }) },
  { id: 'pz_month', lvl: 3, bn: 'মাস × তারিখ scheduling', gen: () => gridQ({ kind: 'month', q: ['who', 'same', 'where', 'next', 'betw'] }) },
  { id: 'pz_grid3', lvl: 3, bn: 'তিন বৈশিষ্ট্যের টেবিল (শহর–পেশা–রং)', gen: () => gridAQ({ n: 4, three: true }) },
  { id: 'pz_blood', lvl: 3, bn: 'রক্তের সম্পর্ক + তলা', gen: () => bloodQ() },
];

// ===================== lessons & notes =====================
const D = (seed, fn) => seeded(seed, fn);
const x1 = D(3, () => orderQ({ kind: 'floor', n: () => 5, q: ['who'], raw: true }));
const x2 = D(5, () => orderQ({ kind: 'day', n: () => 6, q: ['slot'], raw: true }));
const x3 = D(7, () => compareQ({ n: () => 5, raw: true }));
const x4 = D(9, () => gridAQ({ n: 4, raw: true }));
const x5 = D(11, () => orderQ({ kind: 'floor', n: () => 5, att: true, q: ['attr'], raw: true }));
const x6 = D(13, () => orderQ({ kind: 'box', n: () => 5, att: true, q: ['attr'], raw: true }));
const x7 = D(17, () => orderQ({ kind: 'day', n: () => 5, att: true, q: ['attr'], raw: true }));
const x8 = D(19, () => yearQ(true));
const x9 = D(23, () => compareQ({ n: () => 6, partial: true, raw: true }));
const x10 = D(29, () => selectQ(true));
const x11 = D(31, () => gridQ({ kind: 'flat', q: ['same'], raw: true }));
const x12 = D(37, () => gridQ({ kind: 'month', q: ['where'], raw: true }));
const x13 = D(41, () => gridAQ({ n: 4, three: true, raw: true }));
const x14 = D(43, () => bloodQ(true));
const x15 = D(47, () => gridAQ({ n: 5, raw: true }));
const x16 = D(53, () => orderQ({ kind: 'floor', n: () => 6, q: ['truth'], raw: true }));
const EX = (r) => ({ q: `${r.q.bn} (বিকল্প: ${r.q.opts.join(' / ')})`, steps: r.q.steps });

const floorFig = svgWrap(
  [5, 4, 3, 2, 1].map((f, i) => `<rect x="120" y="${10 + i * 34}" width="160" height="34" fill="none" stroke="currentColor" stroke-width="2"/>` + label(100, 27 + i * 34, String(f), { size: 13 }) + label(200, 27 + i * 34, ['?', 'B', '?', 'A', '?'][i], { size: 14, accent: i === 1 || i === 3 })).join('') + label(330, 44, '↑ উপরে', { size: 12 }) + label(330, 160, '↓ নিচে', { size: 12 }),
  'Five-floor building: floor 1 at bottom, floor 5 at top', 400, 190);
const lessons = [
  {
    t: 'Puzzle কী — একদম শুরু থেকে', lvl: 1, drill: ['pz_floor', 'pz_days'],
    points: [
      'Puzzle = কয়েকজন লোক আর কয়েকটা জায়গা (তলা, দিন, বাক্সের স্তর); clue মেনে কে কোথায় তা বের করা।',
      'কী পরীক্ষা হয়: তথ্য গুছিয়ে টেবিলে বসানো আর ধাপে ধাপে সম্ভাবনা বাদ দেওয়া।',
      'তলার puzzle-এ নিচ থেকে গোনা হয়: সবচেয়ে নিচের তলা = 1।',
      '"A, B-এর ঠিক উপরে" → তলা(A) = তলা(B) + 1; "মাঝে 2 জন" → তলার পার্থক্য 3।',
      'দিনের puzzle-এ সপ্তাহের দিন = উপর থেকে নিচে একটা কলাম; "পরে" মানে নিচে।',
      'কেন কাজ করে: প্রতিটা জায়গায় ঠিক একজন — তাই একজনকে বসালে বাকিদের জায়গা কমে যায়; শেষে একটাই উপায় থাকে।',
    ],
    fig: floorFig,
    exs: [
      { q: 'পাঁচজন A–E পাঁচ তলার বাড়িতে (নিচে 1)। B সবচেয়ে উপরের তলার ঠিক নিচে থাকে। A ও B-এর মাঝে একজন। C, A-এর নিচে কোথাও। D বিজোড় তলায়, সবচেয়ে উপরে নয়। E কোথায়?', steps: ['খাড়া টেবিল 5 → 1। B = সবচেয়ে উপরের (5)-এর ঠিক নিচে = 4 তলা।', 'A ও B-এর মাঝে একজন → A = 2 (6 তলা নেই)।', 'C, A-এর নিচে → C = 1।', 'বাকি তলা 3 ও 5; D বিজোড় কিন্তু উপরে নয় → D = 3, তাই E = 5।', 'উত্তর: E থাকে 5 তলায় (যাচাই: সব clue মিলছে)'], fig: floorFig },
      EX(x1),
    ],
  },
  {
    t: 'তলা, বাক্স ও দিন — একই পদ্ধতি', lvl: 1, drill: ['pz_floor', 'pz_days', 'pz_box'],
    points: [
      'তিন ধরনের প্রশ্নই আসলে একটা খাড়া সারি: তলা (নিচ → উপর), বাক্সের স্তূপ (নিচ → উপর), দিন (সোম → রবি)।',
      'ধাপ ১: নির্দিষ্ট জায়গার clue ("4 তলায়", "Wednesday-তে", "একদম উপরে")।',
      'ধাপ ২: জোড়া clue ("ঠিক উপরে", "দুই দিন পরে")।',
      'ধাপ ৩: "মাঝে k জন" — দুই দিকে হতে পারে, তাই Case 1 / Case 2।',
      'ধাপ ৪: negative clue ("জোড় তলায় নয়", "ঠিক পরের দিন নয়") দিয়ে case বাদ।',
      'কেন কাজ করে: তিনটেই একমাত্রিক ক্রম — অবস্থানগুলো 1, 2, 3 … নম্বর, তাই প্রতিটা clue একটা সংখ্যার শর্ত।',
    ],
    exs: [EX(x2), EX(x16)],
  },
  {
    t: 'দুই স্তরের puzzle (নাম + পছন্দ/রং/বিষয়)', lvl: 2, drill: ['pz_floorattr', 'pz_box', 'pz_daysattr'],
    points: [
      'টেবিলে তিনটে কলাম রাখো: জায়গা | নাম | পছন্দ।',
      '"Mango-প্রেমী, C-এর ঠিক উপরে" → জায়গাটা নামের বদলে পছন্দের কলামে বসাও।',
      'বাক্সের puzzle-এ বাক্সের নাম আর রং আলাদা — "Red বাক্স, P বাক্সের ঠিক উপরে"।',
      'কেন কাজ করে: একই জায়গার দুটো বৈশিষ্ট্য আলাদা কলামে রাখলে কোনো তথ্য হারায় না, আর সরাসরি clue দুই কলামকে জোড়ে।',
    ],
    exs: [EX(x5), EX(x6), EX(x7)],
  },
  {
    t: 'তুলনা (Comparison) ও "যা নিশ্চিত"', lvl: 2, drill: ['pz_compare', 'pz_comp2'],
    points: [
      'প্রতিটা clue ">" চিহ্নে লেখো: "A, B-এর চেয়ে লম্বা কিন্তু C-এর চেয়ে বেঁটে" → C > A > B।',
      'শিকলগুলো একই নাম দিয়ে জোড়া লাগাও।',
      '"কেবল দুজন X-এর চেয়ে লম্বা" → X তৃতীয় লম্বা।',
      'সব সময় পুরো ক্রম জানা যায় না — প্রশ্নের উত্তর সব সম্ভাব্য ক্রমে একই কিনা দেখো (যেমন সবচেয়ে লম্বা কে)।',
      'কেন কাজ করে: তুলনা transitive: A > B আর B > C হলে A > C; তাই ছোট ছোট শিকল জুড়ে বড় ক্রম পাওয়া যায়।',
    ],
    exs: [EX(x3), EX(x9)],
  },
  {
    t: 'টেবিল পদ্ধতি: নাম–শহর–পেশা', lvl: 2, drill: ['pz_grid', 'pz_grid5', 'pz_grid3'],
    points: [
      'সারি = নাম, কলাম = শহর (বা পেশা)। সরাসরি clue-এ ✓, "নয়" clue-এ ✗।',
      'একটা সারিতে একটা ✓ হলে সেই সারির বাকি ঘর আর সেই কলামের বাকি ঘর ✗।',
      'কোনো সারি/কলামে একটাই ঘর খালি থাকলে সেটা ✓।',
      '"Doctor-টি Delhi-র" ধরনের লিংক clue দুই টেবিলকে জোড়ে; "either X or Y" → বাকিদের ঘরে ✗।',
      'কেন কাজ করে: প্রত্যেকের ঠিক একটা শহর, প্রতিটা শহরেরও ঠিক একজন — তাই ✗ জমতে জমতে ✓ জোর করে বেরিয়ে আসে।',
    ],
    exs: [EX(x4), EX(x15), EX(x13)],
  },
  {
    t: 'বয়স/জন্মসাল ও দল নির্বাচন', lvl: 2, drill: ['pz_year', 'pz_select'],
    points: [
      'বয়স = নির্দিষ্ট সাল − জন্মসাল; বয়সের পার্থক্য = জন্মসালের পার্থক্য।',
      '"X, Y-এর চেয়ে 6 বছরের বড়" → তালিকায় ঠিক 6 ব্যবধানের জোড়া খোঁজো (খুব কম থাকে)।',
      'Leap year = 4 দিয়ে বিভাজ্য সাল (এই সীমায়)।',
      'দল নির্বাচন: নিয়মগুলো ছোট চিহ্নে লেখো — A↔B (একসাথে), A✗B (একসাথে নয়), A→B (A থাকলে B)।',
      'কেন কাজ করে: বয়সের পার্থক্য সব বছর একই থাকে; আর দলের প্রশ্নে একটা নিয়ম ভাঙলেই বিকল্প বাতিল — তাই elimination দ্রুত।',
    ],
    exs: [EX(x8), EX(x10)],
  },
  {
    t: 'তলা × flat ও মাস × তারিখ', lvl: 3, drill: ['pz_flat', 'pz_month'],
    points: [
      '4 তলা × 2 flat = 8 ঘর; "ঠিক উপরে একই ধরনের flat-এ" = একই কলামে এক ঘর উপরে।',
      '"একই তলায়" = একই সারির দুই ঘর; "একই ধরনের flat" = একই কলাম।',
      'মাস × তারিখ = 8 ঘরের সময়রেখা: Mar 8, Mar 21, Jun 8, … — "ঠিক পরে" মানে পরের ঘর, মাস বদলালেও।',
      '"30 দিনের মাসে" ধরনের clue পুরো মাসের দল বাছাই করে।',
      'কেন কাজ করে: দুই-মাত্রার টেবিলে প্রতিটা clue হয় সারি বাঁধে, নয় কলাম বাঁধে — দুটো মিলে একটা ঘর।',
    ],
    exs: [EX(x11), EX(x12)],
  },
  {
    t: 'রক্তের সম্পর্ক মেশানো puzzle', lvl: 3, drill: ['pz_blood'],
    points: [
      'আগে পরিবার-গাছ: বিয়ে = দুই নামের মাঝে "=", সন্তান = নিচে দাগ; পুরুষ +, মহিলা −।',
      '"B-এর শ্বশুর", "D-এর নাতনি" — গাছ থেকে নাম বের করে তারপর তলায় বসাও।',
      'প্রশ্ন "3 তলার লোক 5 তলার লোকের কী হন" → আগে নাম, তারপর গাছে সম্পর্ক।',
      'কেন কাজ করে: সম্পর্কের বর্ণনা আসলে একজন নির্দিষ্ট লোক — নাম বসালে puzzle সাধারণ তলার puzzle হয়ে যায়।',
    ],
    exs: [EX(x14)],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['pz_flat', 'pz_grid3', 'pz_blood', 'pz_comp2'],
    points: [
      'পুরো puzzle পড়ে আগে ঠিক করো "জায়গা" কী (তলা/দিন/ঘর) — সেটাই টেবিলের সারি।',
      'Fixed → জোড়া → "মাঝে k" (case) → negative: এই ক্রমে বসাও।',
      'দুটো case হলে পাশাপাশি দুই কলামে লেখো; প্রতিটা নতুন clue দুটোতেই যাচাই করো।',
      'প্রশ্ন শুধু একজনের সম্পর্কে হলে, সেই উত্তর সব টিকে থাকা case-এ একই হলেই থামো।',
      'Grid puzzle-এ ✗ জমাও — সারি/কলামে একটাই খালি = ✓।',
      'কেন কাজ করে: যে clue সবচেয়ে বেশি সম্ভাবনা কাটে সেটা আগে দিলে পরে খুব কম case লিখতে হয়।',
    ],
    exs: [EX(x16), EX(x9)],
  },
];
const P = (name, identify, method, r, ty, extra = {}) => ({ name, identify, method, ex: EX(r), types: ty, ...extra });
const notes = {
  concept: [
    'Puzzle = লোক + জায়গা + clue; সব clue একসাথে সত্য এমন একটাই সাজানো খুঁজতে হয়।',
    'প্রথম কাজ: "জায়গা" চেনো — তলা, দিন, বাক্সের স্তর, মাস-তারিখ, বা শুধু বৈশিষ্ট্যের টেবিল।',
    'তলা ও বাক্স নিচ থেকে গোনা হয় (নিচে 1); দিন সোমবার থেকে।',
    '"ঠিক উপরে/পরে" = পার্থক্য 1; "মাঝে k জন" = পার্থক্য k + 1, দুই দিকে হতে পারে।',
    'Fixed → relative → case → negative: সবচেয়ে কম কাজে সমাধান।',
    'Grid (নাম × বৈশিষ্ট্য) টেবিলে ✓/✗ দাও; সারি বা কলামে একটাই খালি থাকলে সেটা ✓।',
    'তুলনা transitive: ছোট শিকল জুড়ে বড় ক্রম।',
    'অনেক প্রশ্নে পুরো সমাধান লাগে না — শুধু প্রশ্নের উত্তরটা সব case-এ এক কিনা দেখো।',
    'রক্তের সম্পর্ক মেশানো puzzle-এ আগে পরিবার-গাছ, পরে জায়গা।',
    'শেষে প্রতিটা clue আবার মিলিয়ে নাও — একটাও না মিললে কোথাও ভুল।',
  ],
  patterns: [
    P('তলার puzzle', '"lives on different floors … lowermost floor is numbered 1"', ['খাড়া টেবিল', 'নির্দিষ্ট তলা আগে', '"ঠিক উপরে" জোড়া', 'case + negative'], x1, ['pz_floor'], { shortcut: 'immediately above ⇒ floor + 1', trap: 'উপরের তলাকে 1 ধরা।' }),
    P('সপ্তাহের দিন', '"Monday to …, one person on each day"', ['দিনের কলাম', 'নির্দিষ্ট দিন আগে', '"পরে" = নিচে'], x2, ['pz_days']),
    P('দিন + বিষয়', '"each teaches a different subject"', ['দিন | নাম | বিষয় টেবিল', 'বিষয়-clue আসনে বসাও'], x7, ['pz_daysattr']),
    P('তলা + পছন্দ', '"each likes a different …" সাথে তলা', ['তিন কলামের টেবিল', 'পছন্দ-clue জায়গায় বসাও'], x5, ['pz_floorattr']),
    P('বাক্সের স্তূপ', '"boxes are kept one above another"', ['নিচ থেকে 1', 'নাম ও রং আলাদা কলাম'], x6, ['pz_box'], { trap: 'বাক্সের নাম আর রং গুলিয়ে ফেলা।' }),
    P('কোন বিবৃতি সত্য (তলা)', '"Which of the following is true"', ['চূড়ান্ত টেবিল', 'প্রতিটি বিকল্প যাচাই'], x16, ['pz_floorattr']),
    P('তুলনা: সম্পূর্ণ ক্রম', '"taller than … but shorter than"', ['">" শিকল', 'জোড়া লাগাও', 'ক্রম থেকে উত্তর'], x3, ['pz_compare'], { shortcut: 'A > B, B > C ⇒ A > C' }),
    P('তুলনা: যা নিশ্চিত', 'সব clue দিয়েও পুরো ক্রম মেলে না', ['সব সম্ভাব্য ক্রম ভাবো', 'যা সবগুলোতে এক — শুধু সেটাই নিশ্চিত'], x9, ['pz_comp2'], { trap: 'একটা সম্ভাব্য ক্রম ধরে নিয়ে উত্তর দেওয়া।' }),
    P('নাম–শহর–পেশা (4 জন)', '"are from different cities and have different professions"', ['✓/✗ টেবিল', 'লিংক clue দুই টেবিল জোড়ে'], x4, ['pz_grid']),
    P('নাম–শহর–পেশা (5 জন)', 'একই, 5 জন', ['✗ জমাও', 'একটাই খালি = ✓'], x15, ['pz_grid5']),
    P('তিন বৈশিষ্ট্য', 'শহর, পেশা, রং — তিনটেই', ['নাম × তিন কলাম', 'লিংক clue বারবার ব্যবহার'], x13, ['pz_grid3']),
    P('জন্মসাল ও বয়স', '"born in different years … ages as of"', ['বছর সাজাও', 'পার্থক্যের জোড়া খোঁজো', 'বয়স = সাল − জন্মসাল'], x8, ['pz_year'], { shortcut: 'Age difference = difference of birth years' }),
    P('দল নির্বাচন', '"A team is to be selected … conditions"', ['নিয়ম চিহ্নে লেখো', 'বিকল্প বাদ দাও'], x10, ['pz_select'], { trap: '"A থাকলে B" মানে "B থাকলে A" নয়।' }),
    P('তলা × flat', '"each floor has two flats"', ['4 × 2 টেবিল', 'একই তলা = একই সারি', 'একই flat = একই কলাম'], x11, ['pz_flat']),
    P('মাস × তারিখ', '"in four months … on the 8th or the 21st"', ['8 ঘরের সময়রেখা', 'মাসের দিনসংখ্যার clue'], x12, ['pz_month']),
    P('রক্তের সম্পর্ক + তলা', '"six members of a family … floors"', ['পরিবার-গাছ', 'বর্ণনাকে নামে বদলাও', 'তলার টেবিল'], x14, ['pz_blood']),
  ],
  mistakes: [
    'তলা গোনা উপর থেকে শুরু করা।',
    '"মাঝে k জন"-কে পার্থক্য k ধরা (আসলে k + 1)।',
    'দুই দিকের case-এর একটা ভুলে যাওয়া।',
    'Grid টেবিলে ✓ দেওয়ার পর একই সারি/কলামে ✗ না দেওয়া।',
    'তুলনায় অসম্পূর্ণ তথ্য থেকে পুরো ক্রম ধরে নেওয়া।',
    '"If A then B"-কে দুই দিকে চালানো।',
    'মাস-তারিখে "ঠিক পরে" মানে একই মাস ধরে নেওয়া।',
    'রক্তের সম্পর্কে লিঙ্গ না দেখে ছেলে/মেয়ে লেখা।',
  ],
  revise: [
    'immediately above/after ⇒ difference 1',
    'k persons between ⇒ difference k + 1 (both directions possible)',
    'persons above X = n − floor(X)',
    'Age = reference year − birth year',
    'Grid: one ✓ per row and per column',
    'Comparison is transitive',
    'Flat puzzle: same floor = same row; directly above = same column, one row up',
    'Month–date: treat all slots as one timeline',
    'Selection: A → B does not give B → A',
    'Fixed → relative → cases → negative',
  ],
};

export default {
  id: 'puzzle', icon: '🧩', en: 'Puzzles', bn: 'পাজল (তলা, দিন, টেবিল)', color: '#c2410c',
  types, lessons, notes, calcs: [],
};
