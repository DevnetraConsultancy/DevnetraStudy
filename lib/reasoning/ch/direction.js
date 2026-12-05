// Direction sense: every walk / point set is generated as coordinates, answers come from the coordinates,
// and every question draws its path (the asked distance/direction itself is never drawn).
import { ri, pick, shuffle, sample, fixed, seg, polyg, polyl, label, shape, svgWrap } from '../kit.js';
import { mkS } from '../../util.js';

// ---------- directions ----------
// [code, en, bn, ux, uy] clockwise from North (index × 45°)
const DIRS = [
  ['N', 'North', 'উত্তর', 0, 1], ['NE', 'North-East', 'উত্তর-পূর্ব', 1, 1], ['E', 'East', 'পূর্ব', 1, 0], ['SE', 'South-East', 'দক্ষিণ-পূর্ব', 1, -1],
  ['S', 'South', 'দক্ষিণ', 0, -1], ['SW', 'South-West', 'দক্ষিণ-পশ্চিম', -1, -1], ['W', 'West', 'পশ্চিম', -1, 0], ['NW', 'North-West', 'উত্তর-পশ্চিম', -1, 1],
];
const m8 = (i) => ((i % 8) + 8) % 8;
const dl = (i) => `${DIRS[m8(i)][1]} (${DIRS[m8(i)][2]})`;
const den = (i) => DIRS[m8(i)][1], dbn = (i) => DIRS[m8(i)][2];
const dirOf = (dx, dy) => DIRS.findIndex((d) => Math.sign(d[3]) === Math.sign(dx) && Math.sign(d[4]) === Math.sign(dy));
const CARD = [0, 2, 4, 6];
/** Distractor directions: opposite (the classic trap), neighbours, then the rest. */
const wrongDir = (i, extra = []) => [...extra, m8(i + 4), m8(i + 1), m8(i - 1), m8(i + 2), m8(i - 2), m8(i + 3)].filter((x) => x !== m8(i)).map(dl);

const TRI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [12, 9, 15], [9, 40, 41]];
/** A net displacement with an integer length: [dx, dy, dist]. axisProb → chance of a straight-line answer. */
function randDisp(axisProb = 0.2, cap = 41) {
  if (Math.random() < axisProb) { const d = ri(3, 25), v = pick([[d, 0], [-d, 0], [0, d], [0, -d]]); return [...v, d]; }
  for (;;) {
    const [a, b, c] = pick(TRI);
    if (c > cap) continue;
    const sw = Math.random() < 0.5, sx = pick([1, -1]), sy = pick([1, -1]);
    return [sx * (sw ? a : b), sy * (sw ? b : a), c];
  }
}
/** m signed legs (|v| 2–25) summing to total. */
function split(total, m) {
  for (let t = 0; t < 200; t++) {
    const v = Array.from({ length: m - 1 }, () => pick([1, -1]) * ri(2, 15));
    const last = total - v.reduce((s, x) => s + x, 0);
    if (Math.abs(last) >= 2 && Math.abs(last) <= 25) return [...v, last];
  }
  return null;
}
/** Walk of n perpendicular legs with net displacement (dx, dy). Legs: {dir (cardinal index), d}. */
function walkGen(n, disp = randDisp()) {
  for (let t = 0; t < 400; t++) {
    const [dx, dy, dist] = t % 50 === 49 ? randDisp() : disp;
    const startV = Math.random() < 0.5, axes = Array.from({ length: n }, (_, i) => (i % 2 === 0) === startV ? 'V' : 'H');
    const nV = axes.filter((a) => a === 'V').length, nH = n - nV;
    if ((nV === 0 && dy !== 0) || (nH === 0 && dx !== 0)) continue;
    const vs = nV ? split(dy, nV) : [], hs = nH ? split(dx, nH) : [];
    if ((nV && !vs) || (nH && !hs)) continue;
    const legs = axes.map((a) => { const v = a === 'V' ? vs.shift() : hs.shift(); return { dir: a === 'V' ? (v > 0 ? 0 : 4) : (v > 0 ? 2 : 6), d: Math.abs(v) }; });
    const pts = [[0, 0]];
    for (const L of legs) { const [x, y] = pts[pts.length - 1]; pts.push([x + DIRS[L.dir][3] * L.d, y + DIRS[L.dir][4] * L.d]); }
    // no point visited twice (keeps the drawing readable)
    if (new Set(pts.map((p) => p.join(','))).size !== pts.length) continue;
    const turns = legs.slice(1).map((L, i) => (m8(L.dir - legs[i].dir) === 2 ? 'R' : 'L'));
    return { legs, pts, dx, dy, dist, turns };
  }
  throw new Error('walkGen');
}

const MN = ['Ravi', 'Amit', 'Sourav', 'Rahul', 'Arjun', 'Vikram', 'Sanjay', 'Kunal', 'Rohit', 'Tapan', 'Arnab', 'Manoj', 'Nikhil'];
const FN = ['Rita', 'Sima', 'Priya', 'Ananya', 'Mousumi', 'Kavita', 'Neha', 'Puja', 'Rina', 'Sunita', 'Tania', 'Payel'];
const who = () => (Math.random() < 0.5 ? { n: pick(MN), his: 'his', he: 'he', He: 'He' } : { n: pick(FN), his: 'her', he: 'she', He: 'She' });
const UNITS = [['m', 'মি.'], ['km', 'কিমি']];
const PLACES = [['his house', 'বাড়ি'], ['the school', 'স্কুল'], ['a point A', 'A বিন্দু'], ['the bus stand', 'বাসস্ট্যান্ড'], ['the market', 'বাজার']];

/** Walk text. deg = true mixes "90° clockwise" wording (harder). */
function walkText(P, w, u, place, deg = false) {
  const en = [], bn = [];
  w.legs.forEach((L, i) => {
    if (i === 0) { en.push(`${P.n} starts from ${place[0].replace('his', P.his)} and walks ${L.d} ${u[0]} towards ${den(L.dir)}`); bn.push(`${P.n} ${place[1]} থেকে ${dbn(L.dir)} দিকে ${L.d} ${u[1]} হাঁটল`); return; }
    const t = w.turns[i - 1], R = t === 'R';
    const ph = deg && Math.random() < 0.5 ? [`turns 90° ${R ? 'clockwise' : 'anticlockwise'}`, `90° ${R ? 'ঘড়ির কাঁটার দিকে' : 'ঘড়ির কাঁটার উল্টো দিকে'} ঘুরে`] : [`turns ${R ? 'right' : 'left'}`, `${R ? 'ডানদিকে' : 'বাঁদিকে'} ঘুরে`];
    en.push(`${i === w.legs.length - 1 ? 'finally ' : 'then '}${ph[0]} and walks ${L.d} ${u[0]}`);
    bn.push(`${i === w.legs.length - 1 ? 'শেষে ' : 'তারপর '}${ph[1]} ${L.d} ${u[1]} গেল`);
  });
  return { en: en.join(', ') + '.', bn: bn.join(', ') + '।' };
}
/** Net-displacement solution lines. */
function netLines(w, u) {
  const ns = w.legs.filter((L) => L.dir === 0 || L.dir === 4), ew = w.legs.filter((L) => L.dir === 2 || L.dir === 6);
  const s = (arr, pos) => arr.map((L) => (L.dir === pos ? `+${L.d}` : `−${L.d}`)).join(' ') || '0';
  return [
    `প্রতিটি ধাপের দিক বের করো (ডান = ঘড়ির কাঁটার দিকে 90°): ${w.legs.map((L) => `${L.d} ${dbn(L.dir)}`).join(' → ')}`,
    `উত্তর(+)/দক্ষিণ(−): ${s(ns, 0)} = ${String(w.dy).replace("-", "−")} → ${w.dy ? `${Math.abs(w.dy)} ${u[1]} ${w.dy > 0 ? 'উত্তরে' : 'দক্ষিণে'}` : 'শূন্য'}; পূর্ব(+)/পশ্চিম(−): ${s(ew, 2)} = ${String(w.dx).replace("-", "−")} → ${w.dx ? `${Math.abs(w.dx)} ${u[1]} ${w.dx > 0 ? 'পূর্বে' : 'পশ্চিমে'}` : 'শূন্য'}`,
  ];
}
const pyLine = (dx, dy, dist, u) => (dx && dy ? `সরলরেখা দূরত্ব = √(${Math.abs(dx)}² + ${Math.abs(dy)}²) = √${dx * dx + dy * dy} = ${dist} ${u[1]} (কেন: দুই সরণ লম্ব, তাই Pythagoras)` : `একটি সরণ শূন্য, তাই দূরত্ব সরাসরি ${dist} ${u[1]}`);
const distWrong = (w) => {
  const tot = w.legs.reduce((s, L) => s + L.d, 0), a = Math.abs(w.dx), b = Math.abs(w.dy);
  return [tot, a + b, Math.abs(a - b), w.dist + 1, w.dist + 2, w.dist - 1, Math.round(Math.sqrt(a * a + 2 * b * b)) || w.dist + 3].filter((x) => x > 0 && x !== w.dist);
};

// ---------- figures (400 × 260) ----------
const FW = 400, FH = 260;
const clampX = (x) => Math.min(FW - 12, Math.max(12, x)), clampY = (y) => Math.min(FH - 10, Math.max(12, y));
const NARROW = seg([382, 52], [382, 22], { w: 2 }) + polyg([[382, 12], [377, 23], [387, 23]], { fill: true, w: 1 }) + label(368, 18, 'N', { size: 13 });
function fitter(pts, box = [50, 34, 336, 212]) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const [L, T, R, B] = box;
  let s = Math.min(x1 > x0 ? (R - L) / (x1 - x0) : Infinity, y1 > y0 ? (B - T) / (y1 - y0) : Infinity);
  if (!isFinite(s)) s = 1;
  return (p) => [(L + R) / 2 + s * (p[0] - (x0 + x1) / 2), (T + B) / 2 - s * (p[1] - (y0 + y1) / 2)];
}
/** Segment with its length written beside it (away from the centre c). */
function segLab(A, B, text, c, o = {}) {
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  let nx = -(B[1] - A[1]) / len, ny = (B[0] - A[0]) / len;
  if ((mx + nx - c[0]) ** 2 + (my + ny - c[1]) ** 2 < (mx - c[0]) ** 2 + (my - c[1]) ** 2) { nx = -nx; ny = -ny; }
  const off = Math.abs(nx) > 0.5 ? 8 + String(text).length * 3.4 : 11;
  return seg(A, B, { w: 2.5, ...o }) + (text ? label(clampX(mx + nx * off), clampY(my + ny * off), text, { size: 12, accent: o.accent }) : '');
}
const dotLab = (p, t, c, o = {}) => {
  const dx = p[0] - c[0], dy = p[1] - c[1], L = Math.hypot(dx, dy) || 1;
  return shape('dot', p[0], p[1], { r: 4.5, accent: o.accent }) + label(clampX(p[0] + (dx / L) * 14 + (L < 2 ? -12 : 0)), clampY(p[1] + (dy / L) * 14 + (L < 2 ? -10 : 0)), t, { size: 13, accent: o.accent });
};
/** Draw one or more walks. paths: [{pts, legs:[d], start, end, accent, dash}] (math coords). */
function walkFig(paths, u, aria, o = {}) {
  const all = paths.flatMap((p) => p.pts).concat(o.extra || []);
  const F = fitter(all), C = F([all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length]);
  let body = NARROW;
  for (const p of paths) {
    const Q = p.pts.map(F);
    for (let i = 1; i < Q.length; i++) body += segLab(Q[i - 1], Q[i], p.legs ? `${p.legs[i - 1]} ${u}` : '', C, { accent: p.accent, dash: p.dash });
  }
  for (const p of paths) {
    const Q = p.pts.map(F);
    if (p.start) body += dotLab(Q[0], p.start, C);
    if (p.end) body += dotLab(Q[Q.length - 1], p.end, C, { accent: true });
  }
  if (o.q) body += label(30, 248, o.q, { size: 13, accent: true, anchor: 'start' });
  return svgWrap(body, aria, FW, FH);
}
/** Points with given relation segments; asked pair highlighted. pts: {name: [x, y]}, edges: [[a, b, text]]. */
function pointsFig(pts, edges, ask, aria, note) {
  const names = Object.keys(pts), F = fitter(names.map((k) => pts[k]));
  const C = F([names.reduce((s, k) => s + pts[k][0], 0) / names.length, names.reduce((s, k) => s + pts[k][1], 0) / names.length]);
  let body = NARROW;
  for (const [a, b, t] of edges) body += segLab(F(pts[a]), F(pts[b]), t, C);
  for (const k of names) body += dotLab(F(pts[k]), k, C, { accent: (ask || []).includes(k) });
  body += label(30, 248, note || `? = ${(ask || []).join(' ও ')}-এর অবস্থান`, { size: 13, accent: true, anchor: 'start' });
  return svgWrap(body, aria, FW, FH);
}
/** Compass rose centred at (200,130). o.labels: which indices get their names; o.rays: [{i, accent, text}]; o.sun. */
function roseFig(aria, o = {}) {
  const c = [200, 132], R = 92, at = (i, r) => [c[0] + DIRS[m8(i)][3] / Math.hypot(DIRS[m8(i)][3], DIRS[m8(i)][4]) * r, c[1] - DIRS[m8(i)][4] / Math.hypot(DIRS[m8(i)][3], DIRS[m8(i)][4]) * r];
  let body = '';
  for (let i = 0; i < 8; i++) body += seg(at(i, i % 2 ? 62 : 76), at(i, 86), { w: i % 2 ? 1.5 : 2.5 });
  for (const i of o.labels || [0]) body += label(...at(i, 104), DIRS[i][0], { size: 13 });
  for (const r of o.rays || []) {
    const tip = at(r.i, 70);
    body += seg(c, tip, { w: 3, accent: r.accent, dash: r.dash });
    if (r.text) { const p = at(r.i, 46 + (r.off || 0)), q = at(r.i + 2, 16); body += label(p[0] + q[0] - c[0], p[1] + q[1] - c[1], r.text, { size: 13, accent: r.accent }); }
  }
  if (o.sun != null) {
    const s = at(o.sun, 104);
    body += shape('circle', s[0], s[1], { r: 9, fill: 'light', accent: true }) + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => seg([s[0] + 11 * Math.cos(k * 0.785), s[1] + 11 * Math.sin(k * 0.785)], [s[0] + 15 * Math.cos(k * 0.785), s[1] + 15 * Math.sin(k * 0.785)], { w: 1.5, accent: true })).join('');
  }
  if (o.person) body += shape('circle', c[0], c[1], { r: 7, fill: true });
  else body += shape('dot', c[0], c[1], { r: 3 });
  if (o.q) body += label(c[0] + 120, 236, o.q, { size: 14, accent: true });
  if (o.note) body += label(14, 244, o.note, { size: 12, anchor: 'start', bold: false });
  return svgWrap(body, aria, FW, FH);
}

/** true if two axis-aligned edges lie on the same line and overlap (drawing would be unreadable). */
function edgesOverlap(pts, edges) {
  const E = edges.map(([a, b]) => [pts[a], pts[b]]);
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) {
    const [p, q] = E[i], [r, t] = E[j];
    for (const ax of [0, 1]) {
      const o = 1 - ax;
      if (p[o] === q[o] && r[o] === t[o] && p[o] === r[o]) {
        const lo = Math.max(Math.min(p[ax], q[ax]), Math.min(r[ax], t[ax])), hi = Math.min(Math.max(p[ax], q[ax]), Math.max(r[ax], t[ax]));
        if (hi > lo) return true;
      }
    }
  }
  return false;
}

// ---------- types ----------
const turnTxt = { R: ['right', 'ডানদিকে', 90], L: ['left', 'বাঁদিকে', -90], A: ['about (180°)', 'পিছন দিকে (180°)', 180] };

const types = [
  {
    id: 'compass', lvl: 1, bn: 'দিক চেনা: বিপরীত, মাঝের দিক, ডান-বাঁ',
    gen() {
      const v = ri(0, 3), i = ri(0, 7);
      if (v === 0) {
        return mkS({
          en: `Which direction is exactly opposite to ${den(i)}?`, bn: `${dbn(i)}-এর ঠিক বিপরীত দিক কোনটি?`,
          fig: roseFig('দিকচক্র: প্রশ্নের দিক চিহ্নিত', { labels: [0], rays: [{ i, text: DIRS[i][0] }, { i: i + 4, accent: true, dash: true, text: '?' }] }),
          ans: dl(i + 4), wrong: wrongDir(i + 4, [i]),
          steps: [`${dbn(i)} = ${i * 45}° (উত্তর থেকে ঘড়ির কাঁটার দিকে)`, 'বিপরীত দিক = 180° ঘুরলে যেটা পাওয়া যায়', `${i * 45}° + 180° = ${m8(i + 4) * 45}°`, `উত্তর: ${dl(i + 4)}`],
          trick: 'বিপরীত জোড়া মুখস্থ: N↔S, E↔W, NE↔SW, NW↔SE — নামের দুটো অক্ষরই উল্টে যায়।',
        });
      }
      if (v === 1) {
        const a = pick(CARD), b = m8(a + 2), mid = m8(a + 1);
        return mkS({
          en: `Which direction lies exactly midway between ${den(a)} and ${den(b)}?`, bn: `${dbn(a)} ও ${dbn(b)}-এর ঠিক মাঝখানে কোন দিক?`,
          fig: roseFig('দিকচক্র: দুই দিকের মাঝের দিক', { labels: [0], rays: [{ i: a, text: DIRS[a][0] }, { i: b, text: DIRS[b][0] }, { i: mid, accent: true, dash: true, text: '?' }] }),
          ans: dl(mid), wrong: wrongDir(mid, [mid + 4]),
          steps: [`${dbn(a)} = ${a * 45}°, ${dbn(b)} = ${b * 45 || 360}°`, `মাঝের কোণ = ${a * 45 + 45}°`, 'কোণ-দিকের নাম = দুই মূল দিকের নাম জুড়ে (উত্তর/দক্ষিণ আগে)', `উত্তর: ${dl(mid)}`],
          trick: 'কোণ-দিকের নামে উত্তর/দক্ষিণ সবসময় আগে বসে: North-East, South-West।',
        });
      }
      if (v === 2) {
        const side = pick(['R', 'L', 'B']), k = side === 'R' ? 2 : side === 'L' ? -2 : 4, ans = m8(i + k);
        const sn = { R: ['right', 'ডানদিকে'], L: ['left', 'বাঁদিকে'], B: ['back', 'পিছনে'] }[side];
        return mkS({
          en: `A person is facing ${den(i)}. Which direction is on ${pick(['his', 'her'])} ${sn[0]}?`, bn: `একজন ${dbn(i)} দিকে মুখ করে আছে। তার ${sn[1]} কোন দিক?`,
          fig: roseFig('মুখ করা দিক চিহ্নিত দিকচক্র', { labels: [0], person: true, rays: [{ i, text: 'মুখ' }] }),
          ans: dl(ans), wrong: wrongDir(ans, [i - k]),
          steps: [`মুখ ${dbn(i)} (${i * 45}°)`, `${sn[1]} মানে ${side === 'R' ? '+90° (ঘড়ির কাঁটার দিকে)' : side === 'L' ? '−90° (ঘড়ির কাঁটার উল্টো)' : '180°'}`, `${i * 45}° ${k > 0 ? '+' : '−'} ${Math.abs(k) * 45}° = ${m8(ans) * 45}°`, `উত্তর: ${dl(ans)}`],
          trick: 'নিজে মনে মনে সেই দিকে মুখ করো: ডান হাত = মুখ + 90°।',
        });
      }
      const k = ri(1, 7), cw = Math.random() < 0.5, ans = m8(cw ? i + k : i - k);
      return mkS({
        en: `Which direction is ${k * 45}° ${cw ? 'clockwise' : 'anticlockwise'} from ${den(i)}?`, bn: `${dbn(i)} থেকে ${k * 45}° ${cw ? 'ঘড়ির কাঁটার দিকে' : 'ঘড়ির কাঁটার উল্টো দিকে'} কোন দিক?`,
        fig: roseFig('দিকচক্র: শুরুর দিক থেকে কোণ', { labels: [0], rays: [{ i, text: DIRS[i][0] }] , q: '?' }),
        ans: dl(ans), wrong: wrongDir(ans, [cw ? i - k : i + k]),
        steps: ['প্রতি 45° = এক ঘর (N → NE → E …)', `${k * 45}° = ${k} ঘর ${cw ? 'ঘড়ির কাঁটার দিকে' : 'উল্টো দিকে'}`, `${dbn(i)} থেকে ${k} ঘর সরলে ${dbn(ans)}`, `উত্তর: ${dl(ans)}`],
        trick: '45° = এক ধাপ, 90° = দুই ধাপ, 135° = তিন ধাপ — আঙুলে দিকচক্র গোনো।',
      });
    },
  },
  {
    id: 'face', lvl: 1, bn: 'ডানে-বাঁয়ে ঘুরে শেষে কোন দিকে মুখ',
    gen() {
      const P = who(), s = pick(CARD), n = ri(2, 4), seq = Array.from({ length: n }, () => pick(['R', 'R', 'L', 'L', 'A']));
      const net = seq.reduce((a, t) => a + turnTxt[t][2], 0), fin = m8(s + net / 45);
      const askSide = Math.random() < 0.3, side = pick(['R', 'L']), ans = askSide ? m8(fin + (side === 'R' ? 2 : -2)) : fin;
      return mkS({
        en: `${P.n} is facing ${den(s)}. ${P.He} turns ${seq.map((t) => turnTxt[t][0]).join(', then ')}. ${askSide ? `Which direction is on ${P.his} ${side === 'R' ? 'right' : 'left'} now?` : `Which direction is ${P.he} facing now?`}`,
        bn: `${P.n} ${dbn(s)} দিকে মুখ করে আছে। সে পরপর ${seq.map((t) => turnTxt[t][1]).join(', ')} ঘুরল। ${askSide ? `এখন তার ${side === 'R' ? 'ডানদিকে' : 'বাঁদিকে'} কোন দিক?` : 'এখন সে কোন দিকে মুখ করে আছে?'}`,
        fig: roseFig('শুরুর মুখের দিক', { labels: [0], person: true, rays: [{ i: s, text: 'শুরু' }], q: '?' }),
        ans: dl(ans), wrong: wrongDir(ans, [m8(s - net / 45), s]),
        steps: ['ডান = +90° (ঘড়ির কাঁটার দিকে), বাঁ = −90°, about turn = 180°', `মোট ঘোরা = ${seq.map((t) => (turnTxt[t][2] > 0 ? '+' : '−') + Math.abs(turnTxt[t][2])).join(' ')} = ${net}°`, `${dbn(s)} থেকে ${net}° → ${dbn(fin)}${askSide ? `; তার ${side === 'R' ? 'ডান' : 'বাঁ'} = ${dbn(ans)}` : ''}`, 'কেন কাজ করে: ঘোরাগুলো শুধু কোণ যোগ করে; মাঝের কোনো দিক মনে রাখার দরকার নেই', `উত্তর: ${dl(ans)}`],
        trick: 'একটা ডান আর একটা বাঁ পরস্পর কেটে যায় — শুধু বাকিগুলো গোনো।',
      });
    },
  },
  {
    id: 'walkdist', lvl: 1, bn: 'হাঁটার পর শুরু থেকে সরলরেখা দূরত্ব',
    gen() {
      const P = who(), u = pick(UNITS), w = walkGen(ri(2, 3), randDisp(0.25, 26)), t = walkText(P, w, u, pick(PLACES));
      return mkS({
        en: `${t.en} What is the shortest distance between ${P.his} starting point and the final position?`,
        bn: `${t.bn} শুরুর জায়গা থেকে শেষ অবস্থানের সরলরেখা (ন্যূনতম) দূরত্ব কত?`,
        fig: walkFig([{ pts: w.pts, legs: w.legs.map((L) => L.d), start: 'S', end: 'E' }], u[0], 'হাঁটার পথ: S থেকে E', { q: 'S থেকে E-এর দূরত্ব = ?' }),
        ans: `${w.dist} ${u[0]}`, wrong: distWrong(w).map((x) => `${x} ${u[0]}`),
        steps: [...netLines(w, u), pyLine(w.dx, w.dy, w.dist, u), `উত্তর: ${w.dist} ${u[0]}`],
        trick: 'মোট হাঁটা দূরত্ব নয় — শুধু উত্তর-দক্ষিণ নেট আর পূর্ব-পশ্চিম নেট নিয়ে Pythagoras (3-4-5, 5-12-13, 8-15-17 মুখস্থ)।',
      });
    },
  },
  {
    id: 'walkdir', lvl: 1, bn: 'হাঁটার পর শুরু থেকে কোন দিকে',
    gen() {
      const P = who(), u = pick(UNITS), w = walkGen(ri(2, 3), randDisp(0.2, 26)), t = walkText(P, w, u, pick(PLACES)), d = dirOf(w.dx, w.dy);
      return mkS({
        en: `${t.en} In which direction is ${P.he} now with respect to the starting point?`,
        bn: `${t.bn} শুরুর জায়গা থেকে সে এখন কোন দিকে?`,
        fig: walkFig([{ pts: w.pts, legs: w.legs.map((L) => L.d), start: 'S', end: 'E' }], u[0], 'হাঁটার পথ: S থেকে E', { q: 'S থেকে E কোন দিকে = ?' }),
        ans: dl(d), wrong: wrongDir(d, [w.legs[w.legs.length - 1].dir]),
        steps: [...netLines(w, u), `শুরু থেকে শেষ বিন্দু: ${w.dy ? (w.dy > 0 ? 'উত্তরে' : 'দক্ষিণে') : ''}${w.dy && w.dx ? ' এবং ' : ''}${w.dx ? (w.dx > 0 ? 'পূর্বে' : 'পশ্চিমে') : ''} → ${dbn(d)}`, 'কেন কাজ করে: "X থেকে Y কোন দিকে" = X-কে কেন্দ্রে রেখে Y কোথায়', `উত্তর: ${dl(d)}`],
        trick: 'শেষ ধাপের দিক আর "শুরু থেকে দিক" এক নয় — নেট উত্তর/দক্ষিণ + নেট পূর্ব/পশ্চিম জুড়ে নাম দাও।',
      });
    },
  },
  {
    id: 'distdir', lvl: 2, bn: 'দূরত্ব ও দিক একসাথে (৩–৫ ধাপের হাঁটা)',
    gen() {
      const P = who(), u = pick(UNITS), w = walkGen(ri(3, 5), randDisp(0.15)), t = walkText(P, w, u, pick(PLACES)), d = dirOf(w.dx, w.dy);
      const ans = `${w.dist} ${u[0]}, ${den(d)}`;
      const wr = [`${w.dist} ${u[0]}, ${den(d + 4)}`, ...distWrong(w).slice(0, 3).map((x) => `${x} ${u[0]}, ${den(d)}`), `${w.dist} ${u[0]}, ${den(d + 2)}`, `${distWrong(w)[0]} ${u[0]}, ${den(d + 4)}`];
      return mkS({
        en: `${t.en} How far and in which direction is ${P.he} from the starting point?`,
        bn: `${t.bn} শুরুর জায়গা থেকে সে কত দূরে এবং কোন দিকে?`,
        fig: walkFig([{ pts: w.pts, legs: w.legs.map((L) => L.d), start: 'S', end: 'E' }], u[0], 'হাঁটার পথ', { q: 'S থেকে E: দূরত্ব ও দিক = ?' }),
        ans, wrong: wr,
        steps: [...netLines(w, u), pyLine(w.dx, w.dy, w.dist, u), `দিক: শুরু থেকে শেষ বিন্দু ${dbn(d)}`, `উত্তর: ${ans}`],
        trick: 'উত্তর-দক্ষিণের সব ধাপ এক লাইনে যোগ-বিয়োগ, পূর্ব-পশ্চিমের সব আরেক লাইনে — ৫ ধাপের হাঁটাও তখন দুই সংখ্যার প্রশ্ন।',
      });
    },
  },
  {
    id: 'return', lvl: 2, bn: 'শুরুতে ফিরতে কত দূর ও কোন দিকে যেতে হবে',
    gen() {
      const P = who(), u = pick(UNITS), w = walkGen(ri(3, 4), randDisp(0.2)), t = walkText(P, w, u, pick(PLACES)), d = dirOf(-w.dx, -w.dy);
      const ans = `${w.dist} ${u[0]} towards ${den(d)}`;
      return mkS({
        en: `${t.en} How far and in which direction should ${P.he} walk now to reach the starting point by the shortest route?`,
        bn: `${t.bn} সবচেয়ে ছোট পথে শুরুর জায়গায় ফিরতে তাকে এখন কত দূর ও কোন দিকে যেতে হবে?`,
        fig: walkFig([{ pts: w.pts, legs: w.legs.map((L) => L.d), start: 'S', end: 'E' }], u[0], 'হাঁটার পথ', { q: 'E থেকে S: দূরত্ব ও দিক = ?' }),
        ans, wrong: [`${w.dist} ${u[0]} towards ${den(d + 4)}`, ...distWrong(w).slice(0, 2).map((x) => `${x} ${u[0]} towards ${den(d)}`), `${w.dist} ${u[0]} towards ${den(d + 2)}`],
        steps: [...netLines(w, u), `শেষ বিন্দু শুরু থেকে ${dbn(d + 4)} দিকে ${w.dist} ${u[1]}`, `ফেরার দিক = তার ঠিক বিপরীত = ${dbn(d)} (কেন: একই রাস্তা উল্টো দিকে)`, `উত্তর: ${ans}`],
        trick: 'ফাঁদ: "শুরু থেকে কোন দিকে" আর "শুরুতে ফিরতে কোন দিকে" — একটা আরেকটার বিপরীত।',
      });
    },
  },
  {
    id: 'angle', lvl: 2, bn: 'ডিগ্রিতে ঘোরা (clockwise / anticlockwise)',
    gen() {
      const P = who(), s = ri(0, 7), n = ri(2, 3);
      const seq = Array.from({ length: n }, () => ({ k: ri(1, 6), cw: Math.random() < 0.5 }));
      const net = seq.reduce((a, t) => a + (t.cw ? t.k : -t.k), 0), fin = m8(s + net);
      const wrongNet = m8(s - net), wrongAll = m8(s + seq.reduce((a, t) => a + t.k, 0));
      return mkS({
        en: `${P.n} is facing ${den(s)}. ${P.He} turns ${seq.map((t) => `${t.k * 45}° ${t.cw ? 'clockwise' : 'anticlockwise'}`).join(', then ')}. Which direction is ${P.he} facing now?`,
        bn: `${P.n} ${dbn(s)} দিকে মুখ করে আছে। সে পরপর ${seq.map((t) => `${t.k * 45}° ${t.cw ? 'ঘড়ির কাঁটার দিকে' : 'ঘড়ির কাঁটার উল্টো দিকে'}`).join(', ')} ঘুরল। এখন সে কোন দিকে মুখ করে?`,
        fig: roseFig('শুরুর মুখের দিক', { labels: [0], person: true, rays: [{ i: s, text: 'শুরু' }], q: '?' }),
        ans: dl(fin), wrong: wrongDir(fin, [wrongNet, wrongAll]),
        steps: ['clockwise = +, anticlockwise = −', `মোট = ${seq.map((t) => (t.cw ? '+' : '−') + t.k * 45 + '°').join(' ')} = ${net * 45}°`, `${net * 45}° = ${Math.abs(net)} ঘর ${net >= 0 ? 'ঘড়ির কাঁটার দিকে' : 'উল্টো দিকে'} (প্রতি ঘর 45°)`, `${dbn(s)} থেকে ${Math.abs(net)} ঘর → ${dbn(fin)}`, `উত্তর: ${dl(fin)}`],
        trick: 'সব কোণ চিহ্নসহ যোগ করে একবারে ঘোরাও; 360° বাদ দাও।',
      });
    },
  },
  {
    id: 'shadow', lvl: 2, bn: 'ছায়ার প্রশ্ন (সকাল / বিকেল)',
    gen() {
      const morning = Math.random() < 0.5, sun = morning ? 2 : 6, sh = m8(sun + 4), P = who();
      const tEn = morning ? pick(['One morning after sunrise', 'Early in the morning', 'At 7 a.m.']) : pick(['One evening before sunset', 'Late in the afternoon', 'At 5 p.m.']);
      const tBn = morning ? 'এক সকালে সূর্যোদয়ের পর' : 'এক বিকেলে সূর্যাস্তের আগে';
      const SIDE = { 0: ['in front of', 'সামনে'], 2: ['to the right of', 'ডানদিকে'], 4: ['behind', 'পিছনে'], 6: ['to the left of', 'বাঁদিকে'] };
      const v = ri(0, 2);
      const sunWhy = `${morning ? 'সকালে সূর্য পূর্বে' : 'বিকেলে সূর্য পশ্চিমে'} → ছায়া ঠিক উল্টো দিকে = ${dbn(sh)}`;
      if (v === 0) {
        const f = pick(CARD), rel = m8(sh - f), ans = `${SIDE[rel][0]} ${P.his === 'his' ? 'him' : 'her'}`;
        return mkS({
          en: `${tEn}, ${P.n} was standing facing ${den(f)}. Where did ${P.his} shadow fall?`,
          bn: `${tBn} ${P.n} ${dbn(f)} দিকে মুখ করে দাঁড়িয়ে ছিল। তার ছায়া কোন দিকে পড়েছিল?`,
          fig: roseFig('সূর্য ও মুখের দিক', { labels: [0], person: true, sun, rays: [{ i: f, text: 'মুখ' }], q: 'ছায়া ?' }),
          ans, wrong: Object.values(SIDE).map((x) => `${x[0]} ${P.his === 'his' ? 'him' : 'her'}`),
          steps: [sunWhy, `মুখ ${dbn(f)}; তার ডান = ${dbn(f + 2)}, বাঁ = ${dbn(f - 2)}, পিছন = ${dbn(f + 4)}`, `ছায়া ${dbn(sh)} → সেটা তার ${SIDE[rel][1]}`, `উত্তর: ${ans}`],
          trick: 'সকাল: ছায়া পশ্চিমে; বিকেল: ছায়া পূর্বে। দুপুর 12টায় প্রায় ছায়া নেই।',
        });
      }
      if (v === 1) {
        const rel = pick([0, 2, 4, 6]), f = m8(sh - rel);
        return mkS({
          en: `${tEn}, ${P.n} was standing in a field. ${P.his === 'his' ? 'His' : 'Her'} shadow fell exactly ${SIDE[rel][0]} ${P.his === 'his' ? 'him' : 'her'}. Which direction was ${P.he} facing?`,
          bn: `${tBn} ${P.n} মাঠে দাঁড়িয়ে ছিল। তার ছায়া ঠিক তার ${SIDE[rel][1]} পড়েছিল। সে কোন দিকে মুখ করে ছিল?`,
          fig: roseFig('সূর্য ও ছায়া', { labels: [0], person: true, sun, rays: [{ i: sh, text: 'ছায়া', dash: true }], q: 'মুখ ?' }),
          ans: dl(f), wrong: wrongDir(f, [m8(f + 4), sh]),
          steps: [sunWhy, `ছায়া তার ${SIDE[rel][1]} → মুখের দিক থেকে ${rel * 45}° ঘুরলে ছায়ার দিক`, `মুখ = ${dbn(sh)} − ${rel * 45}° = ${dbn(f)}`, `উত্তর: ${dl(f)}`],
          trick: 'নিজেকে ছায়ার উল্টো দিকে সূর্যের দিকে দাঁড় করাও, তারপর বাক্য মিলিয়ে ঘোরো।',
        });
      }
      // two persons face to face
      const A = pick(MN), B = pick(FN), bside = pick([2, 6]), bf = m8(sh - bside), af = m8(bf + 4);
      return mkS({
        en: `${tEn}, ${A} and ${B} were talking to each other face to face. If ${A}'s shadow was exactly to the ${bside === 2 ? 'right' : 'left'} of ${B}, which direction was ${A} facing?`,
        bn: `${tBn} ${A} ও ${B} মুখোমুখি কথা বলছিল। ${A}-এর ছায়া যদি ঠিক ${B}-এর ${bside === 2 ? 'ডানদিকে' : 'বাঁদিকে'} পড়ে, ${A} কোন দিকে মুখ করে ছিল?`,
        fig: roseFig('সূর্য ও ছায়ার দিক', { labels: [0], person: true, sun, rays: [{ i: sh, text: 'ছায়া', dash: true }], q: `${A}-এর মুখ ?` }),
        ans: dl(af), wrong: wrongDir(af, [bf, m8(af + 2)]),
        steps: [sunWhy, `ছায়া ${B}-এর ${bside === 2 ? 'ডানদিকে' : 'বাঁদিকে'} → ${B}-এর মুখ ${dbn(bf)}`, `মুখোমুখি, তাই ${A}-এর মুখ ${B}-এর উল্টো = ${dbn(af)}`, `উত্তর: ${dl(af)}`],
        trick: 'প্রথমে যার "ডান/বাঁ" বলা আছে তার মুখ বের করো, তারপর মুখোমুখি মানে 180° উল্টো।',
      });
    },
  },
  {
    id: 'relpos', lvl: 2, bn: 'কয়েকটি বিন্দুর আপেক্ষিক অবস্থান',
    gen() {
      for (;;) {
        const k = ri(3, 4), L = sample('ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''), k + 1), u = pick(UNITS), pts = { [L[0]]: [0, 0] }, ed = [], st = [];
        let prevAxis = null;
        for (let i = 1; i <= k; i++) {
          const base = L[ri(Math.max(0, i - 2), i - 1)];
          let dir;
          do { dir = pick(CARD); } while ((dir % 4 === 0 ? 'V' : 'H') === prevAxis && Math.random() < 0.7);
          prevAxis = dir % 4 === 0 ? 'V' : 'H';
          const d = ri(2, 15), b = pts[base];
          pts[L[i]] = [b[0] + DIRS[dir][3] * d, b[1] + DIRS[dir][4] * d];
          ed.push([base, L[i], `${d}`]);
          st.push(Math.random() < 0.5 ? [`${L[i]} is ${d} ${u[0]} to the ${den(dir)} of ${base}.`, `${L[i]}, ${base}-এর ${d} ${u[1]} ${dbn(dir)}ে।`] : [`${base} is ${d} ${u[0]} to the ${den(dir + 4)} of ${L[i]}.`, `${base}, ${L[i]}-এর ${d} ${u[1]} ${dbn(dir + 4)}ে।`]);
        }
        if (new Set(Object.values(pts).map((p) => p.join(','))).size !== k + 1) continue;
        if (edgesOverlap(pts, ed)) continue;
        const pairs = [];
        for (const a of L) for (const b of L) if (a < b && !ed.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) {
          const dx = pts[a][0] - pts[b][0], dy = pts[a][1] - pts[b][1], dd = Math.hypot(dx, dy);
          if (Number.isInteger(dd) && dd >= 3) pairs.push([a, b, dx, dy, dd]);
        }
        if (!pairs.length) continue;
        let [a, b, dx, dy, dd] = pick(pairs);
        if (Math.random() < 0.5) { [a, b, dx, dy] = [b, a, -dx, -dy]; }
        const d = dirOf(dx, dy), askDist = Math.random() < 0.4, sh = shuffle(st);
        const ans = askDist ? `${dd} ${u[0]}` : dl(d);
        return mkS({
          en: `${sh.map((s) => s[0]).join(' ')} ${askDist ? `What is the shortest distance between ${a} and ${b}?` : `In which direction is ${a} with respect to ${b}?`}`,
          bn: `${sh.map((s) => s[1]).join(' ')} ${askDist ? `${a} ও ${b}-এর সরলরেখা দূরত্ব কত?` : `${b}-এর সাপেক্ষে ${a} কোন দিকে?`}`,
          fig: pointsFig(pts, ed.map(([x, y, t]) => [x, y, `${t} ${u[0]}`]), [a, b], `বিন্দুগুলোর অবস্থান; প্রশ্ন ${a} ও ${b}`),
          ans, wrong: askDist ? [Math.abs(dx) + Math.abs(dy), Math.abs(Math.abs(dx) - Math.abs(dy)), dd + 1, dd + 2, dd - 1, dd + 3].filter((x) => x > 0 && x !== dd).map((x) => `${x} ${u[0]}`) : wrongDir(d),
          steps: [`${L[0]}-কে (0, 0) ধরে প্রতিটি বিন্দুর স্থানাঙ্ক বসাও (পূর্ব +x, উত্তর +y)`, `${b} = (${pts[b].join(', ')}), ${a} = (${pts[a].join(', ')})`, `${b} থেকে ${a}: পূর্ব-পশ্চিমে ${dx}, উত্তর-দক্ষিণে ${dy}`, askDist ? pyLine(dx, dy, dd, u) : `${dy ? (dy > 0 ? 'উত্তর' : 'দক্ষিণ') : ''}${dy && dx ? ' + ' : ''}${dx ? (dx > 0 ? 'পূর্ব' : 'পশ্চিম') : ''} → ${dbn(d)}`, `উত্তর: ${ans}`],
          trick: '"A, B-এর সাপেক্ষে কোন দিকে" = B-তে দাঁড়িয়ে A-কে দেখো। স্থানাঙ্ক বসালে কোনো বিভ্রান্তি থাকে না।',
        });
      }
    },
  },
  {
    id: 'swap', lvl: 2, bn: 'দিকের নাম বদল (North হলো South-East …)',
    gen() {
      const k = ri(1, 7), a = ri(0, 7), b = m8(a + k), q = pick([0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== a)), ans = m8(q + k);
      const a2 = m8(a + ri(1, 3) * 2 + 1), b2 = m8(a2 + k);
      const two = Math.random() < 0.5 && a2 !== q;
      return mkS({
        en: `If ${den(a)} becomes ${den(b)}${two ? `, ${den(a2)} becomes ${den(b2)}` : ''} and all other directions change in the same manner, what will ${den(q)} become?`,
        bn: `যদি ${dbn(a)} হয় ${dbn(b)}${two ? `, ${dbn(a2)} হয় ${dbn(b2)}` : ''} এবং বাকি সব দিক একইভাবে বদলায়, তবে ${dbn(q)} কী হবে?`,
        fig: roseFig('দিকচক্র: পুরোনো দিক থেকে নতুন দিক', { labels: [0, 2, 4, 6], rays: [{ i: a, text: DIRS[a][0], off: 8 }, { i: b, accent: true, text: 'নতুন', off: 8 }, { i: q, dash: true, text: '?', off: 8 }] }),
        ans: dl(ans), wrong: wrongDir(ans, [m8(q - k), m8(q + 4)]),
        steps: [`${dbn(a)} (${a * 45}°) → ${dbn(b)} (${b * 45}°): পুরো দিকচক্র ${k * 45}° ঘড়ির কাঁটার দিকে ঘুরেছে`, 'কেন কাজ করে: সব দিক একইভাবে বদলায় মানে পুরো চক্র একই কোণে ঘোরে', `${dbn(q)} (${q * 45}°) + ${k * 45}° = ${ans * 45}°`, `উত্তর: ${dl(ans)}`],
        trick: `${k * 45 > 180 ? `${k * 45}° ঘড়ির দিকে = ${360 - k * 45}° উল্টো দিকে — ছোটটা ব্যবহার করো।` : 'একটা উদাহরণ থেকে ঘোরার কোণ বের করো, তারপর সেই কোণ সবকিছুতে।'}`,
      });
    },
  },
  {
    id: 'coded', lvl: 2, bn: 'কোডেড দিক (A # B মানে A, B-এর উত্তরে)',
    gen() {
      for (;;) {
        const sy = shuffle(['#', '@', '$', '%', '&', '★']).slice(0, 4), code = Object.fromEntries(CARD.map((d, i) => [d, sy[i]]));
        const L = sample('ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''), 4), u = pick(UNITS);
        const w = walkGen(3, randDisp(0.1, 26));
        // chain L0 → L1 → L2 → L3 following the walk legs (Li+1 is leg dir of Li)
        const pts = Object.fromEntries(L.map((x, i) => [x, w.pts[i]]));
        const st = w.legs.map((g, i) => (Math.random() < 0.5 ? `${L[i + 1]} ${code[g.dir]} ${L[i]} (${g.d} ${u[0]})` : `${L[i]} ${code[m8(g.dir + 4)]} ${L[i + 1]} (${g.d} ${u[0]})`));
        st.splice(0, st.length, ...shuffle(st));
        const a = L[3], b = L[0], d = dirOf(w.dx, w.dy), askDist = Math.random() < 0.5;
        const ans = askDist ? `${w.dist} ${u[0]}` : dl(d);
        return mkS({
          en: `'P ${code[0]} Q' means P is to the North of Q; 'P ${code[2]} Q' means P is to the East of Q; 'P ${code[4]} Q' means P is to the South of Q; 'P ${code[6]} Q' means P is to the West of Q (distance in brackets). Given: ${st.join(', ')}. ${askDist ? `What is the shortest distance between ${a} and ${b}?` : `In which direction is ${a} with respect to ${b}?`}`,
          bn: `'P ${code[0]} Q' মানে P, Q-এর উত্তরে; 'P ${code[2]} Q' মানে পূর্বে; 'P ${code[4]} Q' মানে দক্ষিণে; 'P ${code[6]} Q' মানে পশ্চিমে (বন্ধনীতে দূরত্ব)। দেওয়া আছে: ${st.join(', ')}। ${askDist ? `${a} ও ${b}-এর ন্যূনতম দূরত্ব কত?` : `${b}-এর সাপেক্ষে ${a} কোন দিকে?`}`,
          fig: pointsFig(pts, w.legs.map((g, i) => [L[i], L[i + 1], `${g.d} ${u[0]}`]), [a, b], 'কোড ভেঙে আঁকা বিন্দু'),
          ans, wrong: askDist ? distWrong(w).map((x) => `${x} ${u[0]}`) : wrongDir(d),
          steps: [`কোড ভাঙো: ${st.slice(0, 3).map((s) => s.replace(/ \(.*\)/, '')).join(', ')} → প্রতিটি "X চিহ্ন Y" মানে Y থেকে X ওই দিকে`, `${b} = (0, 0) ধরে: ${L.map((x) => `${x}(${pts[x].join(', ')})`).join(', ')}`, `${b} থেকে ${a}: পূর্ব-পশ্চিমে ${w.dx}, উত্তর-দক্ষিণে ${w.dy}`, askDist ? pyLine(w.dx, w.dy, w.dist, u) : `দিক = ${dbn(d)}`, `উত্তর: ${ans}`],
          trick: '"P # Q" পড়ার নিয়ম: Q-তে দাঁড়াও, P সেই দিকে। প্রথম অক্ষর = যে সরে, দ্বিতীয় = রেফারেন্স।',
        });
      }
    },
  },
  {
    id: 'twowalk', lvl: 3, bn: 'দুজন একই জায়গা থেকে আলাদা পথে: দুজনের দূরত্ব',
    gen() {
      for (;;) {
        const u = pick(UNITS), [dx, dy, dist] = randDisp(0.1, 30);
        const bv = pick([1, -1]) * ri(2, 14), bh = pick([1, -1]) * ri(2, 14), ax = bh + dx, ay = bv + dy;
        if (!ax || !ay || Math.abs(ax) > 25 || Math.abs(ay) > 25 || (ax === bh && ay === bv)) continue;
        const A = pick(MN), B = pick(FN.filter((x) => x !== A));
        const leg = (v, h, nm) => {
          const d1 = v > 0 ? 0 : 4, d2 = h > 0 ? 2 : 6, t = m8(d2 - d1) === 2 ? ['right', 'ডানদিকে'] : ['left', 'বাঁদিকে'];
          return [`${nm} walks ${Math.abs(v)} ${u[0]} towards ${den(d1)}, then turns ${t[0]} and walks ${Math.abs(h)} ${u[0]}`, `${nm} ${dbn(d1)} দিকে ${Math.abs(v)} ${u[1]} গিয়ে ${t[1]} ঘুরে ${Math.abs(h)} ${u[1]} গেল`];
        };
        const la = leg(ay, ax, A), lb = leg(bv, bh, B), d = dirOf(dx, dy), askDir = Math.random() < 0.4;
        const ans = askDir ? dl(d) : `${dist} ${u[0]}`;
        const wrongD = [Math.abs(ax) + Math.abs(bh), Math.abs(ay) + Math.abs(bv), Math.abs(dx) + Math.abs(dy), dist + 1, dist + 2, dist - 1].filter((x) => x > 0 && x !== dist).map((x) => `${x} ${u[0]}`);
        return mkS({
          en: `${A} and ${B} start from the same point. ${la[0]}. ${lb[0]}. ${askDir ? `In which direction is ${A} now with respect to ${B}?` : `What is the distance between them now?`}`,
          bn: `${A} ও ${B} একই জায়গা থেকে শুরু করল। ${la[1]}। ${lb[1]}। ${askDir ? `এখন ${B}-এর সাপেক্ষে ${A} কোন দিকে?` : 'এখন দুজনের দূরত্ব কত?'}`,
          fig: walkFig([{ pts: [[0, 0], [0, ay], [ax, ay]], legs: [Math.abs(ay), Math.abs(ax)], start: 'O', end: A[0] }, { pts: [[0, 0], [0, bv], [bh, bv]], legs: [Math.abs(bv), Math.abs(bh)], end: B[0], accent: true, dash: true }], u[0], 'দুজনের হাঁটার পথ', { q: `${A[0]} ও ${B[0]}-এর মধ্যে = ?` }),
          ans, wrong: askDir ? wrongDir(d) : wrongD,
          steps: ['শুরুর বিন্দু O = (0, 0); পূর্ব +x, উত্তর +y', `${A} পৌঁছায় (${ax}, ${ay}); ${B} পৌঁছায় (${bh}, ${bv})`, `${B} থেকে ${A}: x-এ ${dx}, y-এ ${dy}`, askDir ? `দিক = ${dbn(d)} (কেন: ${B}-কে কেন্দ্রে রেখে ${A}-এর অবস্থান)` : pyLine(dx, dy, dist, u), `উত্তর: ${ans}`],
          trick: 'দুজনের শেষ বিন্দুর স্থানাঙ্ক বিয়োগ করো — দুটো আলাদা হাঁটা তখন একটাই ত্রিভুজ।',
        });
      }
    },
  },
  {
    id: 'codedmap', lvl: 3, bn: 'Bank Mains কোডেড দিক-দূরত্ব (৫–৬ বিন্দু)',
    gen() {
      for (;;) {
        const sy = shuffle(['#', '@', '$', '%', '&', '★', '©']).slice(0, 4), code = Object.fromEntries(CARD.map((d, i) => [d, sy[i]]));
        const n = ri(5, 6), L = sample('ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''), n), u = pick(UNITS), pts = { [L[0]]: [0, 0] }, ed = [], st = [];
        for (let i = 1; i < n; i++) {
          const base = L[ri(Math.max(0, i - 2), i - 1)], dir = pick(CARD), d = ri(2, 16), b = pts[base];
          pts[L[i]] = [b[0] + DIRS[dir][3] * d, b[1] + DIRS[dir][4] * d];
          ed.push([base, L[i], `${d} ${u[0]}`]);
          st.push(Math.random() < 0.5 ? `${L[i]} ${code[dir]} ${base} (${d} ${u[0]})` : `${base} ${code[m8(dir + 4)]} ${L[i]} (${d} ${u[0]})`);
        }
        if (new Set(Object.values(pts).map((p) => p.join(','))).size !== n) continue;
        if (edgesOverlap(pts, ed.map(([a, b]) => [a, b]))) continue;
        const pairs = [];
        for (const a of L) for (const b of L) if (a !== b && !ed.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) {
          const dx = pts[a][0] - pts[b][0], dy = pts[a][1] - pts[b][1], dd = Math.hypot(dx, dy);
          if (Number.isInteger(dd) && dx && dy) pairs.push([a, b, dx, dy, dd]);
        }
        if (!pairs.length) continue;
        st.splice(0, st.length, ...shuffle(st));
        const [a, b, dx, dy, dd] = pick(pairs), d = dirOf(dx, dy), ans = `${dd} ${u[0]}, ${den(d)}`;
        return mkS({
          en: `'P ${code[0]} Q': P is North of Q; 'P ${code[2]} Q': P is East of Q; 'P ${code[4]} Q': P is South of Q; 'P ${code[6]} Q': P is West of Q. Given: ${st.join('; ')}. What is the shortest distance and direction of ${a} with respect to ${b}?`,
          bn: `'P ${code[0]} Q': P, Q-এর উত্তরে; 'P ${code[2]} Q': পূর্বে; 'P ${code[4]} Q': দক্ষিণে; 'P ${code[6]} Q': পশ্চিমে। দেওয়া আছে: ${st.join('; ')}। ${b}-এর সাপেক্ষে ${a}-এর ন্যূনতম দূরত্ব ও দিক কী?`,
          fig: pointsFig(pts, ed, [a, b], 'কোড ভেঙে আঁকা মানচিত্র'),
          ans, wrong: [`${dd} ${u[0]}, ${den(d + 4)}`, `${Math.abs(dx) + Math.abs(dy)} ${u[0]}, ${den(d)}`, `${dd} ${u[0]}, ${den(d + 2)}`, `${dd + 1} ${u[0]}, ${den(d)}`, `${Math.abs(dx) + Math.abs(dy)} ${u[0]}, ${den(d + 4)}`],
          steps: [`প্রতিটি কোড: "X চিহ্ন Y" = Y থেকে X ওই দিকে`, `${L[0]} = (0, 0) ধরে সব বিন্দু: ${L.map((x) => `${x}(${pts[x].join(', ')})`).join(' ')}`, `${b} → ${a}: x = ${dx}, y = ${dy}`, pyLine(dx, dy, dd, u), `দিক: ${dbn(d)}; উত্তর: ${ans}`],
          trick: 'মাথায় না রেখে স্থানাঙ্কের তালিকা লেখো — ৬টা বিন্দু হলেও একই পরিশ্রম।',
        });
      }
    },
  },
  {
    id: 'mapq', lvl: 3, bn: 'মানচিত্র ধাঁধা: কোন শহর সবচেয়ে দূরে / কোন দিকে কে',
    gen() {
      for (;;) {
        const n = 5, T = sample(['Ajodhya', 'Bankura', 'Chandannagar', 'Durgapur', 'Egra', 'Falta', 'Gangtok', 'Haldia', 'Jalpaiguri', 'Kalna'], n), u = ['km', 'কিমি'];
        const pts = { [T[0]]: [0, 0] }, ed = [], st = [];
        for (let i = 1; i < n; i++) {
          const base = T[ri(0, i - 1)], dir = pick(CARD), d = ri(2, 12) * 2, b = pts[base];
          pts[T[i]] = [b[0] + DIRS[dir][3] * d, b[1] + DIRS[dir][4] * d];
          ed.push([base[0], T[i][0], `${d} km`]);
          st.push([`${T[i]} is ${d} km ${den(dir)} of ${base}.`, `${T[i]}, ${base}-এর ${d} কিমি ${dbn(dir)}ে।`]);
        }
        if (new Set(Object.values(pts).map((p) => p.join(','))).size !== n) continue;
        if (edgesOverlap(Object.fromEntries(T.map((x) => [x[0], pts[x]])), ed)) continue;
        const ref = pick(T), others = T.filter((x) => x !== ref), dist = (x) => Math.hypot(pts[x][0] - pts[ref][0], pts[x][1] - pts[ref][1]);
        const v = ri(0, 1);
        let ans, steps, en, bn;
        if (v === 0) {
          const far = Math.random() < 0.5, sorted = [...others].sort((x, y) => dist(y) - dist(x)), best = far ? sorted[0] : sorted[sorted.length - 1];
          const second = far ? sorted[1] : sorted[sorted.length - 2];
          if (Math.abs(dist(best) - dist(second)) < 0.5) continue;
          ans = best;
          en = `Which town is ${far ? 'farthest from' : 'nearest to'} ${ref}?`; bn = `${ref} থেকে কোন শহর সবচেয়ে ${far ? 'দূরে' : 'কাছে'}?`;
          steps = [`${ref}-কে কেন্দ্র ধরে প্রতিটি শহরের সরণ (x, y) লেখো`, others.map((x) => `${x}: (${pts[x][0] - pts[ref][0]}, ${pts[x][1] - pts[ref][1]})`).join('; '), `দূরত্ব² তুলনা: ${others.map((x) => `${x} ${Math.round(dist(x) ** 2)}`).join(', ')} (কেন: √ না নিয়েও বড়-ছোট একই থাকে)`, `উত্তর: ${ans}`];
        } else {
          const byDir = {};
          for (const x of others) { const d = dirOf(pts[x][0] - pts[ref][0], pts[x][1] - pts[ref][1]); (byDir[d] ||= []).push(x); }
          const uniq = Object.keys(byDir).filter((d) => byDir[d].length === 1);
          if (!uniq.length) continue;
          const d = +pick(uniq);
          ans = byDir[d][0];
          en = `Which town lies to the ${den(d)} of ${ref}?`; bn = `${ref}-এর ${dbn(d)} দিকে কোন শহর?`;
          steps = [`${ref}-কে কেন্দ্র ধরে প্রতিটি শহরের সরণ (x, y) লেখো`, others.map((x) => `${x}: (${pts[x][0] - pts[ref][0]}, ${pts[x][1] - pts[ref][1]}) → ${dbn(dirOf(pts[x][0] - pts[ref][0], pts[x][1] - pts[ref][1]))}`).join('; '), `${dbn(d)}-এ (${DIRS[d][3] ? (DIRS[d][3] > 0 ? 'x > 0' : 'x < 0') : 'x = 0'}, ${DIRS[d][4] ? (DIRS[d][4] > 0 ? 'y > 0' : 'y < 0') : 'y = 0'}) কেবল ${ans}`, `উত্তর: ${ans}`];
        }
        st.splice(0, st.length, ...shuffle(st));
        const P0 = Object.fromEntries(T.map((x) => [x[0], pts[x]]));
        return mkS({
          en: `${st.map((s) => s[0]).join(' ')} ${en}`, bn: `${st.map((s) => s[1]).join(' ')} ${bn}`,
          fig: pointsFig(P0, ed, [ref[0]], 'শহরের মানচিত্র (আদ্যক্ষর)', `শহরের আদ্যক্ষর; কেন্দ্র ${ref[0]}`),
          ans, wrong: shuffle(others.filter((x) => x !== ans)),
          steps, trick: 'দূরত্ব তুলনায় √ লাগে না — x² + y² তুলনা করলেই চলে।',
        });
      }
    },
  },
  {
    id: 'combo', lvl: 3, bn: 'শেষে কোথায় ও কোন দিকে মুখ (মিশ্র প্রশ্ন)',
    gen() {
      const P = who(), u = pick(UNITS), w = walkGen(ri(4, 5), randDisp(0.15)), t = walkText(P, w, u, pick(PLACES), true), d = dirOf(w.dx, w.dy), face = w.legs[w.legs.length - 1].dir;
      const pos = w.dx || w.dy ? `${w.dist} ${u[0]} ${den(d)}` : 'at start';
      const ans = `${pos}; facing ${den(face)}`;
      const wr = [`${w.dist} ${u[0]} ${den(d + 4)}; facing ${den(face)}`, `${pos}; facing ${den(face + 4)}`, `${distWrong(w)[0]} ${u[0]} ${den(d)}; facing ${den(face)}`, `${w.dist} ${u[0]} ${den(d)}; facing ${den(face + 2)}`, `${pos}; facing ${den(d)}`];
      return mkS({
        en: `${t.en} Where is ${P.he} now with respect to the starting point, and which direction is ${P.he} facing?`,
        bn: `${t.bn} শুরুর জায়গার সাপেক্ষে সে এখন কোথায় এবং কোন দিকে মুখ করে আছে?`,
        fig: walkFig([{ pts: w.pts, legs: w.legs.map((L) => L.d), start: 'S', end: 'E' }], u[0], 'হাঁটার পথ', { q: 'অবস্থান ও মুখ = ?' }),
        ans, wrong: wr,
        steps: [...netLines(w, u), pyLine(w.dx, w.dy, w.dist, u), `অবস্থান: শুরু থেকে ${dbn(d)}`, `মুখ = শেষ ধাপে যেদিকে হাঁটছে = ${dbn(face)} (কেন: হাঁটার দিকই মুখের দিক)`, `উত্তর: ${ans}`],
        trick: 'শেষ ধাপের দিক = মুখের দিক; অবস্থানের দিক আলাদা — দুটো গুলিয়ো না।',
      });
    },
  },
];

// ---------- teaching figures ----------
const EX_W = { legs: [{ dir: 0, d: 4 }, { dir: 2, d: 6 }, { dir: 0, d: 4 }], pts: [[0, 0], [0, 4], [6, 4], [6, 8]] };
const FIG_EX = walkFig([{ pts: EX_W.pts, legs: [4, 6, 4], start: 'S', end: 'E' }], 'm', 'উদাহরণ: 4 মি. উত্তর, 6 মি. পূর্ব, 4 মি. উত্তর', { q: 'নেট: 8 উত্তর, 6 পূর্ব → 10 মি.' });
const FIG_ROSE = roseFig('আট দিকের দিকচক্র', { labels: [0, 1, 2, 3, 4, 5, 6, 7], note: 'ডান = ঘড়ির কাঁটার দিকে (+90°)' });
const FIG_SUN = roseFig('সকালে সূর্য পূর্বে, ছায়া পশ্চিমে', { labels: [0, 2, 4, 6], person: true, sun: 2, rays: [{ i: 6, text: 'ছায়া', dash: true }], note: 'সকাল: সূর্য E, ছায়া W' });
const FIG_PTS = pointsFig({ P: [0, 0], Q: [0, 6], R: [8, 6] }, [['P', 'Q', '6 m'], ['Q', 'R', '8 m']], ['P', 'R'], 'P, Q, R বিন্দু', 'P থেকে R = ?');

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: আট দিক ও দিকচক্র', lvl: 1, drill: ['compass'],
    points: [
      'প্রশ্ন দেখতে এমন: "রবি উত্তরে 5 মি. হেঁটে ডানে ঘুরে 3 মি. গেল — এখন সে কোথায়?" — মনে মনে একটা মানচিত্র আঁকতে হয়।',
      'মানচিত্রের নিয়ম: ওপরে উত্তর (N), নিচে দক্ষিণ (S), ডানে পূর্ব (E), বাঁয়ে পশ্চিম (W)। দুই মূল দিকের মাঝে কোণ-দিক: NE, SE, SW, NW।',
      'উত্তর থেকে ঘড়ির কাঁটার দিকে: N 0°, NE 45°, E 90°, SE 135°, S 180°, SW 225°, W 270°, NW 315°।',
      'বিপরীত জোড়া: N↔S, E↔W, NE↔SW, NW↔SE (দুটো অক্ষরই উল্টে যায়)।',
      'কেন কাজ করে: সব দিককে কোণে বদলালে "ঘোরা" মানে শুধু কোণ যোগ-বিয়োগ।',
      'মনে রাখার কৌশল: "Never Eat Soggy Waffles" — N, E, S, W ঘড়ির কাঁটার ক্রমে।',
    ],
    table: [['N ↔ S', 'উত্তর ↔ দক্ষিণ'], ['E ↔ W', 'পূর্ব ↔ পশ্চিম'], ['NE ↔ SW', 'উত্তর-পূর্ব ↔ দক্ষিণ-পশ্চিম'], ['NW ↔ SE', 'উত্তর-পশ্চিম ↔ দক্ষিণ-পূর্ব']],
    fig: FIG_ROSE,
    exs: [
      { q: 'দক্ষিণ-পূর্বের বিপরীত দিক কোনটি?', steps: ['SE = 135°', '135° + 180° = 315°', '315° = উত্তর-পশ্চিম (NW)'] },
      { q: 'পশ্চিম থেকে 135° ঘড়ির কাঁটার দিকে কোন দিক?', steps: ['W = 270°', '270° + 135° = 405° − 360° = 45°', '45° = উত্তর-পূর্ব'] },
    ],
  },
  {
    t: 'ডান-বাঁ ঘোরা, about turn ও ডিগ্রি', lvl: 1, drill: ['face', 'angle'],
    points: [
      'ডানদিকে ঘোরা = ঘড়ির কাঁটার দিকে 90° (+90°); বাঁদিকে = ঘড়ির কাঁটার উল্টো 90° (−90°); about turn = 180°।',
      'অনেকবার ঘুরলে সব কোণ চিহ্নসহ যোগ করো, তারপর একবারে শুরুর দিক থেকে ঘোরাও। 360° = পুরো এক পাক = কোনো বদল নেই।',
      'কেন কাজ করে: ঘোরা মানে কোণ যোগ; কোন ক্রমে ঘুরলে তাতে যোগফল বদলায় না।',
      '"এখন তার বাঁদিকে কোন দিক?" — আগে শেষ মুখের দিক বের করো, তারপর আরও −90°।',
    ],
    formula: ['Right = +90°, Left = −90°, About turn = 180°', 'Final = Start + Σ turns (mod 360°)'],
    fig: FIG_ROSE,
    exs: [
      { q: 'পূর্বমুখী একজন ডানে, ডানে, বাঁয়ে ঘুরল। এখন মুখ কোন দিকে?', steps: ['+90 +90 −90 = +90°', 'পূর্ব (90°) + 90° = 180°', 'দক্ষিণ'] },
      { q: 'উত্তরমুখী একজন 135° clockwise, তারপর 225° anticlockwise ঘুরল।', steps: ['+135 − 225 = −90°', '0° − 90° = 270°', 'পশ্চিম'] },
    ],
  },
  {
    t: 'হাঁটার পথ: নেট সরণ পদ্ধতি', lvl: 1, drill: ['walkdist', 'walkdir'],
    points: [
      'প্রথমে প্রতিটি ধাপের আসল দিক লেখো (ডান/বাঁ ঘোরা থেকে)। তারপর সব উত্তর-দক্ষিণ ধাপ এক লাইনে, সব পূর্ব-পশ্চিম ধাপ আরেক লাইনে।',
      'উত্তর +, দক্ষিণ −; পূর্ব +, পশ্চিম −। যোগফল দুটো = নেট সরণ (শুরু থেকে শেষ বিন্দু)।',
      'কেন কাজ করে: উত্তর-দক্ষিণের হাঁটা পূর্ব-পশ্চিম অবস্থান বদলায় না, তাই দুই অক্ষ আলাদা করে যোগ করা যায় (স্থানাঙ্ক জ্যামিতির x, y)।',
      'দিক: নেট উত্তর + নেট পূর্ব → উত্তর-পূর্ব (exam-এ 45° না হলেও এটাই বলা হয়)।',
      'Trap: মোট হাঁটা দূরত্ব ≠ শুরু থেকে দূরত্ব; শেষ ধাপের দিক ≠ শুরু থেকে দিক।',
    ],
    fig: FIG_EX,
    exs: [
      { q: '4 মি. উত্তর, ডানে 6 মি., বাঁয়ে 4 মি.। শুরু থেকে কত দূর ও কোন দিকে?', steps: ['ধাপ: 4 উত্তর, 6 পূর্ব, 4 উত্তর', 'নেট: 8 উত্তর, 6 পূর্ব', '√(64 + 36) = 10 মি.', 'দিক: উত্তর-পূর্ব'], fig: FIG_EX },
    ],
  },
  {
    t: 'Pythagoras ও ফেরার পথ', lvl: 2, drill: ['distdir', 'return'],
    points: [
      'নেট সরণ দুটো লম্ব — তাই সরলরেখা দূরত্ব = √(x² + y²)।',
      'মুখস্থ triple: 3-4-5, 6-8-10, 5-12-13, 8-15-17, 7-24-25, 9-12-15, 12-16-20, 20-21-29, 9-40-41।',
      'কেন কাজ করে: x আর y একটা সমকোণী ত্রিভুজের দুই বাহু, শুরু-শেষের রেখা অতিভুজ।',
      'ফেরার দিক = শুরু থেকে শেষ বিন্দুর দিকের ঠিক বিপরীত; দূরত্ব একই।',
      'উত্তর যাচাই: দূরত্ব কখনো নেট x + y-এর চেয়ে বেশি বা বড় অক্ষের চেয়ে কম হতে পারে না।',
    ],
    formula: ['Distance = √(x² + y²)', 'x = Σ East − Σ West, y = Σ North − Σ South', 'Return direction = opposite of (start → end) direction'],
    fig: FIG_EX,
    exs: [
      { q: '10 কিমি দক্ষিণ, বাঁয়ে 2 কিমি, বাঁয়ে 2 কিমি, ডানে 4 কিমি। শুরুতে ফিরতে কত দূর ও কোন দিকে?', steps: ['ধাপ: 10 S, 2 E, 2 N, 4 E', 'নেট: 10 − 2 = 8 দক্ষিণ, 2 + 4 = 6 পূর্ব', '√(64 + 36) = 10 কিমি', 'শেষ বিন্দু দক্ষিণ-পূর্বে → ফিরতে উত্তর-পশ্চিমে 10 কিমি'] },
      { q: '6 মি. পশ্চিম, ডানে 8 মি.। ফিরতে?', steps: ['নেট: 6 পশ্চিম, 8 উত্তর', '√(36 + 64) = 10 মি.', 'শেষ বিন্দু উত্তর-পশ্চিমে → ফিরতে দক্ষিণ-পূর্বে 10 মি.'] },
    ],
  },
  {
    t: 'ছায়ার প্রশ্ন', lvl: 2, drill: ['shadow'],
    points: [
      'সূর্য সকালে পূর্বে ওঠে, বিকেলে পশ্চিমে অস্ত যায়। ছায়া সবসময় সূর্যের ঠিক উল্টো দিকে পড়ে।',
      'তাই সকালে ছায়া পশ্চিমে, বিকেলে ছায়া পূর্বে। দুপুর 12টায় সূর্য মাথার ওপরে — ছায়া প্রায় নেই (এমন প্রশ্নে "নির্ণয় করা যায় না")।',
      'কেন কাজ করে: আলো সোজা রেখায় চলে; মানুষ আলো আটকালে তার পিছনে (সূর্যের উল্টো দিকে) অন্ধকার পড়ে।',
      'পদ্ধতি: ছায়ার দিক বসাও → "ছায়া তার ডানে" হলে মুখ = ছায়ার দিক − 90°।',
      'মুখোমুখি দুজন: একজনের মুখ জানলে অন্যজনের মুখ ঠিক 180° উল্টো।',
    ],
    fig: FIG_SUN,
    exs: [
      { q: 'সকালে রিতার ছায়া তার ডানদিকে পড়ল। সে কোন দিকে মুখ করে?', steps: ['সকালে ছায়া পশ্চিমে', 'ডান = পশ্চিম হলে মুখ = পশ্চিম − 90° = দক্ষিণ', 'উত্তর: দক্ষিণ'], fig: FIG_SUN },
    ],
  },
  {
    t: 'বিন্দুর আপেক্ষিক অবস্থান ও কোডেড দিক', lvl: 2, drill: ['relpos', 'coded', 'codedmap'],
    points: [
      'অনেকগুলো বিন্দু থাকলে একটাকে (0, 0) ধরে সবার স্থানাঙ্ক লেখো — পূর্ব +x, উত্তর +y।',
      '"A, B-এর 5 মি. উত্তরে" → A = B + (0, 5)। "A, B-এর সাপেক্ষে কোন দিকে" = B থেকে A-র দিক।',
      'কোডেড: "P # Q মানে P, Q-এর উত্তরে" — চিহ্নকে বাক্যে বদলে একই নিয়ম।',
      'কেন কাজ করে: স্থানাঙ্ক বসালে যে কোনো দুই বিন্দুর দূরত্ব/দিক কেবল বিয়োগ ও Pythagoras।',
      'Trap: "A, B-এর উত্তরে" আর "B, A-এর উত্তরে" — কে রেফারেন্স তা দেখো।',
    ],
    fig: FIG_PTS,
    exs: [
      { q: 'Q, P-এর 6 মি. উত্তরে; R, Q-এর 8 মি. পূর্বে। P থেকে R কত দূর ও কোন দিকে?', steps: ['P = (0, 0), Q = (0, 6), R = (8, 6)', 'P → R: x = 8, y = 6', '√(64 + 36) = 10 মি., উত্তর-পূর্ব'], fig: FIG_PTS },
    ],
  },
  {
    t: 'দিকের নাম বদল ও দুজনের হাঁটা', lvl: 3, drill: ['swap', 'twowalk', 'mapq'],
    points: [
      '"North হলো East" মানে পুরো দিকচক্র 90° ঘড়ির কাঁটার দিকে ঘুরেছে — বাকি সব দিকও 90° ঘুরবে।',
      'কেন কাজ করে: দিকগুলোর মধ্যের কোণ বদলায় না; তাই একটার পরিবর্তন থেকে সবার পরিবর্তন জানা যায়।',
      'দুজন একই জায়গা থেকে আলাদা পথে: দুজনের শেষ স্থানাঙ্ক বের করে বিয়োগ, তারপর Pythagoras।',
      'মানচিত্র ধাঁধা: কেন্দ্রের শহর থেকে সবার (x, y) লেখো; সবচেয়ে দূর = x² + y² সবচেয়ে বড়।',
    ],
    exs: [
      { q: 'North যদি South-East হয়, তবে West কী হবে?', steps: ['N (0°) → SE (135°): চক্র 135° ঘড়ির দিকে', 'W (270°) + 135° = 405° → 45°', 'উত্তর: North-East'] },
      { q: 'A ও B একই জায়গা থেকে: A 6 কিমি উত্তরে গিয়ে ডানে 4 কিমি; B 2 কিমি দক্ষিণে গিয়ে ডানে 2 কিমি। দূরত্ব?', steps: ['A = (4, 6); B দক্ষিণমুখী অবস্থায় ডানে = পশ্চিম → B = (−2, −2)', 'পার্থক্য: x = 6, y = 8', '√(36 + 64) = 10 কিমি'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['combo', 'distdir', 'codedmap', 'return'],
    points: [
      'ঘোরার প্রশ্নে: ডান = +1, বাঁ = −1 (প্রতি 90°); যোগফল mod 4 — 0 = একই দিক, 2 = বিপরীত।',
      'হাঁটার প্রশ্নে ছবি আঁকার আগেই দুই লাইনে নেট লেখো: উত্তর-দক্ষিণ ও পূর্ব-পশ্চিম।',
      'দূরত্বের option-এ triple খোঁজো: নেট (6, 8) দেখলেই 10।',
      'দিকের option কাটো: নেট উত্তর আর পূর্ব হলে South লেখা সব option বাদ।',
      '"শুরুতে ফিরতে" প্রশ্নে উত্তর-দিক উল্টে দাও — এটা সবচেয়ে বেশি ধরা ফাঁদ।',
      'কেন কাজ করে: দিক ও দূরত্ব দুটোই নেট সরণ (x, y)-এর ফাংশন — একবার x, y পেলে সব প্রশ্নের উত্তর।',
    ],
    exs: [
      { q: 'একজন 3 কিমি পূর্ব, বাঁয়ে 8 কিমি, বাঁয়ে 9 কিমি — শুরু থেকে?', steps: ['ধাপ: 3 E, 8 N, 9 W', 'নেট: 6 পশ্চিম, 8 উত্তর', '10 কিমি উত্তর-পশ্চিম'] },
    ],
  },
];

// ---------- calculator ----------
const calcs = [
  {
    id: 'walk', name: 'হাঁটার পথ সমাধান (শেষ অবস্থান, দূরত্ব, দিক, মুখ)',
    fields: [{ k: 's', l: 'শুরুর মুখ (N/E/S/W)', d: 'N', text: true }, { k: 'm', l: 'ধাপ: প্রথমটা দূরত্ব, পরেরগুলো R/L + দূরত্ব', d: '5, R 12, L 3, R 4', text: true }],
    run: ({ s, m }) => {
      let f = ['N', 'E', 'S', 'W'].indexOf(String(s).trim().toUpperCase()[0]) * 2;
      if (f < 0) return null;
      const parts = String(m).split(/[,;]/).map((x) => x.trim()).filter(Boolean);
      if (!parts.length) return null;
      let x = 0, y = 0;
      const steps = [];
      for (const [i, p] of parts.entries()) {
        const mt = p.toUpperCase().match(/^([RLA]?)\s*(\d+(\.\d+)?)$/);
        if (!mt) return null;
        if (mt[1] === 'R') f = m8(f + 2); else if (mt[1] === 'L') f = m8(f - 2); else if (mt[1] === 'A') f = m8(f + 4);
        const d = +mt[2];
        x += DIRS[f][3] * d; y += DIRS[f][4] * d;
        steps.push(`ধাপ ${i + 1}: ${dbn(f)} দিকে ${d} → অবস্থান (${x}, ${y})`);
      }
      const dist = Math.round(Math.hypot(x, y) * 100) / 100, d = x || y ? dbn(dirOf(x, y)) : 'শুরুতেই';
      steps.push(`দূরত্ব = √(${x}² + ${y}²) = ${dist}`);
      return { ans: `${dist} একক, ${d}; মুখ ${dbn(f)}`, steps };
    },
  },
];

// ---------- notes ----------
const PT = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'মানচিত্রের নিয়ম: ওপরে উত্তর, নিচে দক্ষিণ, ডানে পূর্ব, বাঁয়ে পশ্চিম; মাঝে NE, SE, SW, NW।',
    'প্রতিটি দিক একটা কোণ: N 0°, E 90°, S 180°, W 270° (উত্তর থেকে ঘড়ির কাঁটার দিকে)।',
    'ডানে ঘোরা = +90°, বাঁয়ে = −90°, about turn = 180°; অনেক ঘোরা = কোণের যোগফল।',
    'হাঁটার প্রশ্নের মূল যন্ত্র: নেট সরণ — উত্তর-দক্ষিণ একসাথে, পূর্ব-পশ্চিম একসাথে।',
    'দুই নেট সরণ লম্ব, তাই সরলরেখা দূরত্ব = √(x² + y²) — Pythagoras triple মুখস্থ রাখো।',
    '"A, B-এর সাপেক্ষে কোন দিকে" = B-তে দাঁড়িয়ে A-কে দেখা। ফেরার দিক সবসময় উল্টো।',
    'কোণ-দিকের নাম: নেট উত্তর + নেট পূর্ব = উত্তর-পূর্ব (exam convention, 45° না হলেও)।',
    'সকালে সূর্য পূর্বে → ছায়া পশ্চিমে; বিকেলে সূর্য পশ্চিমে → ছায়া পূর্বে।',
    'কোডেড দিক ও অনেক বিন্দুর প্রশ্নে একটা বিন্দুকে (0, 0) ধরে স্থানাঙ্ক লেখো।',
    'দিকের নাম বদলের প্রশ্নে পুরো দিকচক্র একই কোণে ঘোরে।',
  ],
  patterns: [
    PT('বিপরীত / মাঝের দিক', 'দেখলেই বুঝবে: "opposite of", "midway between"', ['দিককে কোণে বদলাও', '±180° বা দুই কোণের গড়'], { q: 'NW-এর বিপরীত?', steps: ['NW = 315°', '315 − 180 = 135°', 'SE'] }, ['compass']),
    PT('ডান/বাঁ/about turn করে শেষ মুখ', 'দেখলেই বুঝবে: শুধু ঘোরা, কোনো দূরত্ব নেই।', ['ডান +90, বাঁ −90, about 180', 'যোগফল শুরুর দিকে যোগ'], { q: 'দক্ষিণমুখী, বাঁ-বাঁ-ডান-about turn', steps: ['−90 −90 +90 +180 = +90', '180 + 90 = 270°', 'পশ্চিম'] }, ['face'], 'Final = Start + Σ turns'),
    PT('ডিগ্রিতে ঘোরা', 'দেখলেই বুঝবে: "turns 135° clockwise then 225° anticlockwise"', ['clockwise +, anticlockwise −', 'যোগফল mod 360'], { q: 'পূর্বমুখী, 45° clockwise, 180° anticlockwise', steps: ['+45 − 180 = −135°', '90 − 135 = −45 = 315°', 'NW'] }, ['angle']),
    PT('হাঁটার পর দূরত্ব', 'দেখলেই বুঝবে: "shortest distance from starting point"', ['প্রতি ধাপের দিক', 'নেট x, y', '√(x² + y²)'], { q: '5 কিমি উত্তর, ডানে 3, ডানে 9', steps: ['নেট: 4 দক্ষিণ, 3 পূর্ব', '√(16 + 9)', '5 কিমি'] }, ['walkdist'], 'Distance = √(x² + y²)', 'মোট হাঁটা (17 কিমি) option-এ থাকবে — ধরা পড়ো না।'),
    PT('হাঁটার পর দিক', 'দেখলেই বুঝবে: "in which direction is he from the starting point"', ['নেট উত্তর/দক্ষিণ', 'নেট পূর্ব/পশ্চিম', 'নাম জুড়ো'], { q: '2 মি. পশ্চিম, বাঁয়ে 5 মি.', steps: ['পশ্চিম থেকে বাঁ = দক্ষিণ', 'নেট: 2 W, 5 S', 'দক্ষিণ-পশ্চিম'] }, ['walkdir'], undefined, 'শেষ ধাপের দিক (দক্ষিণ) উত্তর নয়।'),
    PT('দূরত্ব + দিক একসাথে', 'দেখলেই বুঝবে: "how far and in which direction"', ['নেট x, y', 'Pythagoras', 'দিক'], { q: '6 কিমি দক্ষিণ, বাঁয়ে 4, বাঁয়ে 14, বাঁয়ে 10', steps: ['ধাপ: 6 S, 4 E, 14 N, 10 W', 'নেট: 8 উত্তর, 6 পশ্চিম', '10 কিমি, উত্তর-পশ্চিম'] }, ['distdir']),
    PT('শুরুতে ফেরা', 'দেখলেই বুঝবে: "to reach the starting point", "return"', ['শুরু থেকে শেষের দিক বের করো', 'তার বিপরীত'], { q: 'শেষ বিন্দু শুরু থেকে 13 মি. NE', steps: ['ফেরার দূরত্ব 13 মি.', 'দিক NE-এর বিপরীত', 'SW'] }, ['return'], undefined, 'NE লিখে ফেলা — উল্টো দিক।'),
    PT('ছায়া: মুখ জানা, ছায়া কোথায়', 'দেখলেই বুঝবে: "morning … facing north … shadow"', ['সকালে ছায়া W, বিকেলে E', 'মুখের সাপেক্ষে ডান/বাঁ বসাও'], { q: 'বিকেলে উত্তরমুখী, ছায়া?', steps: ['বিকেলে ছায়া পূর্বে', 'উত্তরমুখীর ডান = পূর্ব', 'ছায়া ডানদিকে'], fig: FIG_SUN }, ['shadow']),
    PT('ছায়া: ছায়া জানা, মুখ কোন দিকে', 'দেখলেই বুঝবে: "his shadow fell to his left"', ['ছায়ার দিক', 'মুখ = ছায়া ∓ 90°'], { q: 'সকালে ছায়া বাঁদিকে', steps: ['ছায়া পশ্চিমে', 'বাঁ = পশ্চিম হলে মুখ = উত্তর', 'উত্তর'] }, ['shadow']),
    PT('মুখোমুখি দুজন ও ছায়া', 'দেখলেই বুঝবে: "talking face to face … shadow of A to the right of B"', ['ছায়ার দিক', 'B-এর মুখ', 'A = উল্টো'], { q: 'সকালে A-র ছায়া B-এর বাঁয়ে', steps: ['ছায়া পশ্চিমে = B-এর বাঁ', 'B-এর মুখ উত্তর', 'A-র মুখ দক্ষিণ'] }, ['shadow']),
    PT('আপেক্ষিক অবস্থান (অনেক বিন্দু)', 'দেখলেই বুঝবে: "P is 4 m north of Q, R is 3 m east of Q …"', ['একটা বিন্দু (0, 0)', 'সবার স্থানাঙ্ক', 'চাওয়া জোড়ার বিয়োগ'], { q: 'Q, P-এর 6 উত্তরে; R, Q-এর 8 পূর্বে; P থেকে R?', steps: ['R = (8, 6)', '10 মি.', 'উত্তর-পূর্ব'], fig: FIG_PTS }, ['relpos']),
    PT('কোডেড দিক', 'দেখলেই বুঝবে: "A # B means A is to the north of B"', ['কোড → বাক্য', 'স্থানাঙ্ক', 'দূরত্ব/দিক'], { q: '# = north, @ = east. A # B (3), C @ A (4). B থেকে C?', steps: ['A = (0, 3), C = (4, 3)', '5 একক', 'উত্তর-পূর্ব'] }, ['coded', 'codedmap']),
    PT('দিকের নাম বদল', 'দেখলেই বুঝবে: "If North becomes East …"', ['ঘোরার কোণ বের করো', 'চাওয়া দিকে একই কোণ'], { q: 'NE যদি S হয়, W কী?', steps: ['45° → 180°: +135°', '270 + 135 = 405 → 45°', 'NE'] }, ['swap']),
    PT('দুজনের হাঁটা', 'দেখলেই বুঝবে: "A and B start from the same point …"', ['দুজনের শেষ স্থানাঙ্ক', 'বিয়োগ', 'Pythagoras'], { q: 'A: 3 N, ডানে 4; B: 3 S, বাঁয়ে 4। দূরত্ব?', steps: ['A = (4, 3), B = (4, −3)', 'পার্থক্য (0, 6)', '6 একক'] }, ['twowalk']),
    PT('মানচিত্র: সবচেয়ে দূরের শহর', 'দেখলেই বুঝবে: "which town is farthest from …"', ['কেন্দ্র থেকে (x, y)', 'x² + y² তুলনা'], { q: 'B (6, 8), C (9, 0), D (−5, −5) — A (0,0) থেকে সবচেয়ে দূর?', steps: ['100, 81, 50', 'B'] }, ['mapq']),
    PT('শেষ অবস্থান + মুখ', 'দেখলেই বুঝবে: "where is he and which direction is he facing"', ['নেট সরণ', 'শেষ ধাপের দিক = মুখ'], { q: '4 N, ডানে 3, ডানে 4', steps: ['নেট (3, 0): 3 পূর্বে', 'শেষ ধাপ দক্ষিণে', '3 পূর্বে, মুখ দক্ষিণ'] }, ['combo']),
    PT('সূর্যোদয়/সূর্যাস্তের দিকে হাঁটা', 'দেখলেই বুঝবে: "walking towards the sun in the morning"', ['সকালে সূর্য পূর্বে', 'সূর্যের দিকে হাঁটা = পূর্ব'], { q: 'বিকেলে সূর্যের দিকে হাঁটছে, ডানে ঘুরলে?', steps: ['বিকেলে সূর্য পশ্চিমে', 'পশ্চিম থেকে ডান = উত্তর', 'উত্তর'] }, ['shadow']),
  ],
  mistakes: [
    'মোট হাঁটা দূরত্বকে সরলরেখা দূরত্ব ভাবা।',
    'শেষ ধাপের দিককে "শুরু থেকে দিক" ভাবা।',
    '"শুরুতে ফিরতে" প্রশ্নে দিক উল্টাতে ভুলে যাওয়া।',
    'পশ্চিমমুখী অবস্থায় "ডানে ঘোরা" মানে পূর্ব ভাবা — আসলে উত্তর (নিজেকে সেই দিকে মুখ করে ভাবো)।',
    '"A, B-এর উত্তরে" পড়ে B-কে উত্তরে বসানো।',
    'সকালে ছায়া পূর্বে ভাবা — ছায়া সূর্যের উল্টো দিকে।',
    'কোণ-দিকের নাম উল্টো লেখা (East-North নয়, North-East)।',
    'দিকের নাম বদলে ঘোরার দিক উল্টো ধরা (N → E মানে +90°, −90° নয়)।',
  ],
  revise: [
    'N 0°, NE 45°, E 90°, SE 135°, S 180°, SW 225°, W 270°, NW 315°।',
    'ডান +90°, বাঁ −90°, about turn 180°।',
    'বিপরীত: N↔S, E↔W, NE↔SW, NW↔SE।',
    'Distance = √(x² + y²)।',
    'Triples: 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29, 9-40-41 ও গুণিতক।',
    'ফেরার দিক = উল্টো দিক।',
    'সকাল: সূর্য E, ছায়া W; বিকেল: সূর্য W, ছায়া E।',
    '"A, B-এর সাপেক্ষে" = B থেকে দেখো।',
    'কোডেড/অনেক বিন্দু → স্থানাঙ্ক।',
    'নাম বদল = পুরো চক্র একই কোণে ঘোরে।',
  ],
};

export default { id: 'direction', icon: '🧭', en: 'Direction Sense', bn: 'দিক নির্ণয়', color: '#0e7490', types, lessons, calcs, notes };
