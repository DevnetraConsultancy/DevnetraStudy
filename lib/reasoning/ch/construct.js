// Construction of squares & triangles, figure formation & analysis, shapes construction, superimposition.
// Model: every piece is a set of "quarter-triangles" of a unit grid (each unit square split by both diagonals),
// so cuts along grid lines and 45° diagonals are exact. A brute-force tiling solver (all rotations + flips,
// all lattice positions) proves the right set of pieces forms the target and every wrong set cannot.
import { ri, pick, shuffle, cells, polyg, seg, shape, one, svgWrap, fixed } from '../kit.js';
import { fmt } from '../../util.js';

// ---------- quarter-triangle lattice ----------
// A triangle is stored by its centroid ×6: top (6x+3,6y+1), right (6x+5,6y+3), bottom (6x+3,6y+5), left (6x+1,6y+3).
const K = (p) => p[0] + ',' + p[1];
const UK = (k) => k.split(',').map(Number);
const OFF = [[3, 1], [5, 3], [3, 5], [1, 3]];
function triVerts(X, Y) { // vertices in doubled unit coords
  const x = Math.floor(X / 6), y = Math.floor(Y / 6), rx = X - 6 * x, ry = Y - 6 * y;
  const c = [2 * x + 1, 2 * y + 1], tl = [2 * x, 2 * y], tr = [2 * x + 2, 2 * y], br = [2 * x + 2, 2 * y + 2], bl = [2 * x, 2 * y + 2];
  if (rx === 3 && ry === 1) return [c, tl, tr];
  if (rx === 5) return [c, tr, br];
  if (rx === 3 && ry === 5) return [c, br, bl];
  return [c, bl, tl];
}
function inPoly(x, y, P) {
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins;
  }
  return ins;
}
/** All quarter-triangles inside a lattice polygon (vertices on integer points, edges horizontal/vertical/45°). */
function region(poly) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), out = [];
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) for (let x = Math.min(...xs); x < Math.max(...xs); x++)
    for (const [a, b] of OFF) if (inPoly(x + a / 6, y + b / 6, poly)) out.push([6 * x + a, 6 * y + b]);
  return out;
}
const sortP = (Q) => Q.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
function tfRaw(P, t) {
  let Q = P.map(([X, Y]) => [t >= 4 ? -X : X, Y]);
  for (let i = 0; i < t % 4; i++) Q = Q.map(([X, Y]) => [-Y, X]); // 90° clockwise on screen (y down)
  return Q;
}
function norm(Q) {
  const mx = Math.min(...Q.map((p) => Math.floor(p[0] / 6))), my = Math.min(...Q.map((p) => Math.floor(p[1] / 6)));
  return sortP(Q.map(([X, Y]) => [X - 6 * mx, Y - 6 * my]));
}
const tf = (P, t) => norm(tfRaw(P, t));
const canon = (P) => [0, 1, 2, 3, 4, 5, 6, 7].map((t) => tf(P, t).map(K).join(' ')).sort()[0];
function orients(P) {
  const seen = new Set(), out = [];
  for (let t = 0; t < 8; t++) { const Q = tf(P, t), k = Q.map(K).join(' '); if (!seen.has(k)) { seen.add(k); out.push(Q); } }
  return out;
}
/** Can `pieces` (rotate / flip / move freely) exactly cover `target`? Exhaustive backtracking. */
function tiles(target, pieces) {
  const T = new Set(target.map(K));
  if (pieces.reduce((s, p) => s + p.length, 0) !== T.size) return false;
  const ors = pieces.map(orients), used = pieces.map(() => false), order = sortP([...target]);
  let steps = 0;
  const rec = () => {
    if (++steps > 200000) throw new Error('tiling search too long');
    const f = order.find((p) => T.has(K(p)));
    if (!f) return true;
    for (let i = 0; i < pieces.length; i++) {
      if (used[i]) continue;
      for (const O of ors[i]) for (const a of O) {
        const dx = f[0] - a[0], dy = f[1] - a[1];
        if (dx % 6 || dy % 6) continue;
        const pl = O.map(([X, Y]) => K([X + dx, Y + dy]));
        if (!pl.every((k) => T.has(k))) continue;
        pl.forEach((k) => T.delete(k)); used[i] = true;
        if (rec()) return true;
        pl.forEach((k) => T.add(k)); used[i] = false;
      }
    }
    return false;
  };
  return rec();
}
const area = (P) => P.length / 4; // in unit squares

// edges / connectivity / outline
const EK = (a, b) => (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? K(a) + '|' + K(b) : K(b) + '|' + K(a));
function edgesOf(P) {
  const m = new Map();
  P.forEach((p, i) => { const v = triVerts(...p); [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => { const e = EK(v[a], v[b]); m.set(e, [...(m.get(e) || []), i]); }); });
  return m;
}
function connected(P) {
  if (!P.length) return false;
  const adj = P.map(() => []);
  for (const ids of edgesOf(P).values()) if (ids.length === 2) { adj[ids[0]].push(ids[1]); adj[ids[1]].push(ids[0]); }
  const seen = new Set([0]), st = [0];
  while (st.length) for (const j of adj[st.pop()]) if (!seen.has(j)) { seen.add(j); st.push(j); }
  return seen.size === P.length;
}
/** Outline polygon (unit coords) of a simply-connected piece without pinch points; null otherwise. */
function outline(P) {
  const bd = [...edgesOf(P)].filter(([, ids]) => ids.length === 1).map(([e]) => e.split('|'));
  const nb = new Map();
  for (const [a, b] of bd) { nb.set(a, [...(nb.get(a) || []), b]); nb.set(b, [...(nb.get(b) || []), a]); }
  if ([...nb.values()].some((l) => l.length !== 2)) return null;
  const start = bd[0][0], loop = [start];
  let prev = start, cur = bd[0][1];
  while (cur !== start) { loop.push(cur); const nx = nb.get(cur).find((v) => v !== prev); prev = cur; cur = nx; if (loop.length > bd.length) return null; }
  if (loop.length !== bd.length) return null;
  const pts = loop.map(UK), out = [];
  pts.forEach((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
    if ((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0) out.push([p[0] / 2, p[1] / 2]);
  });
  return out;
}

// ---------- cutting a shape into pieces ----------
function cutLine(P) {
  const [a, b] = pick([[1, 0], [0, 1], [1, 1], [1, -1], [1, 0], [0, 1]]);
  const v = P.map(([X, Y]) => (a * X + b * Y) / 6), lo = Math.ceil(Math.min(...v)), hi = Math.floor(Math.max(...v));
  if (hi < lo) return null;
  const c = ri(lo, hi), A = P.filter((_, i) => v[i] < c), B = P.filter((_, i) => v[i] >= c);
  return A.length && B.length ? [A, B] : null;
}
function cutStep(P) {
  const sw = Math.random() < 0.5, cx = (p) => Math.floor((sw ? p[1] : p[0]) / 6), cy = (p) => Math.floor((sw ? p[0] : p[1]) / 6);
  const xs = P.map(cx), ys = P.map(cy), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (x1 === x0 || y1 - y0 < 1) return null;
  const s = ri(x0 + 1, x1), h0 = ri(y0 + 1, y1), h1 = Math.max(y0 + 1, Math.min(y1, h0 + pick([-2, -1, 1, 2])));
  const A = P.filter((p) => cy(p) < (cx(p) < s ? h0 : h1)), B = P.filter((p) => cy(p) >= (cx(p) < s ? h0 : h1));
  return A.length && B.length ? [A, B] : null;
}
const nice = (P, minSz) => P.length >= minSz && connected(P) && (() => { const o = outline(P); return o && o.length <= 8; })();
/** Random partition of target T into k nice, pairwise non-congruent pieces. */
function partition(T, k, o = {}) {
  const minSz = Math.max(4, Math.round(T.length * (o.min || 0.14)));
  for (let tries = 0; tries < 400; tries++) {
    let parts = [T], ok = true;
    while (parts.length < k && ok) {
      const i = parts.reduce((bi, p, j) => (p.length > parts[bi].length ? j : bi), 0);
      let r = null;
      for (let t = 0; t < 12 && !r; t++) { const c = Math.random() < (o.step ?? 0.45) ? cutStep(parts[i]) : cutLine(parts[i]); if (c && c.every((q) => nice(q, minSz))) r = c; }
      if (!r) ok = false; else parts.splice(i, 1, ...r);
    }
    if (!ok) continue;
    if (!o.same && new Set(parts.map(canon)).size !== k) continue;
    return parts;
  }
  return null;
}

// ---------- drawing ----------
const bbox = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const latticeDots = (P, map) => {
  const s = new Set();
  P.forEach((p) => triVerts(...p).slice(1).forEach((v) => s.add(K(v))));
  return [...s].map(UK).map((v) => { const q = map([v[0] / 2, v[1] / 2]); return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.3" fill="currentColor" fill-opacity="0.35"/>`; }).join('');
};
/** Draw pieces (already placed in one coordinate frame) scaled by u, centred at (cx, cy). */
function drawSet(parts, u, cx = 50, cy = 50, o = {}) {
  const ols = parts.map(outline), [x0, y0, x1, y1] = bbox(ols.flat());
  const map = (p) => [cx + (p[0] - (x0 + x1) / 2) * u, cy + (p[1] - (y0 + y1) / 2) * u];
  return ols.map((ol, i) => polyg(ol.map(map), { w: o.w || 2.4, fill: o.fill ? 'light' : false }) + (o.dots ? latticeDots(parts[i], map) : '')).join('');
}
const dims = (P) => { const [x0, y0, x1, y1] = bbox(outline(P)); return [x1 - x0, y1 - y0]; };
const maxDim = (list) => Math.max(...list.flatMap((P) => dims(P)));
/** Several pieces kept in their positions inside the whole shape, after a joint rotation/flip t. */
function jointTf(parts, t) {
  const raw = parts.map((P) => tfRaw(P, t)), all = raw.flat();
  const mx = Math.min(...all.map((p) => Math.floor(p[0] / 6))), my = Math.min(...all.map((p) => Math.floor(p[1] / 6)));
  return raw.map((Q) => sortP(Q.map(([X, Y]) => [X - 6 * mx, Y - 6 * my])));
}

// ---------- targets ----------
const TARGETS = {
  sq2: { poly: [[0, 0], [2, 0], [2, 2], [0, 2]], en: 'square', bn: 'বর্গ', gen: 'বর্গের' },
  sq3: { poly: [[0, 0], [3, 0], [3, 3], [0, 3]], en: 'square', bn: 'বর্গ', gen: 'বর্গের' },
  sq4: { poly: [[0, 0], [4, 0], [4, 4], [0, 4]], en: 'square', bn: 'বর্গ', gen: 'বর্গের' },
  rt3: { poly: [[0, 0], [0, 4], [4, 4]], en: 'triangle', bn: 'ত্রিভুজ', gen: 'ত্রিভুজের' },
  rt4: { poly: [[0, 0], [0, 5], [5, 5]], en: 'triangle', bn: 'ত্রিভুজ', gen: 'ত্রিভুজের' },
  iso: { poly: [[3, 0], [6, 3], [0, 3]], en: 'triangle', bn: 'ত্রিভুজ', gen: 'ত্রিভুজের' },
  iso4: { poly: [[4, 0], [8, 4], [0, 4]], en: 'triangle', bn: 'ত্রিভুজ', gen: 'ত্রিভুজের' },
  rc32: { poly: [[0, 0], [4, 0], [4, 2], [0, 2]], en: 'rectangle', bn: 'আয়তক্ষেত্র', gen: 'আয়তক্ষেত্রের' },
  rc43: { poly: [[0, 0], [4, 0], [4, 3], [0, 3]], en: 'rectangle', bn: 'আয়তক্ষেত্র', gen: 'আয়তক্ষেত্রের' },
  trap: { poly: [[2, 0], [4, 0], [6, 2], [0, 2]], en: 'trapezium', bn: 'ট্রাপিজিয়াম', gen: 'ট্রাপিজিয়ামের' },
  para: { poly: [[2, 0], [5, 0], [3, 2], [0, 2]], en: 'parallelogram', bn: 'সামান্তরিক', gen: 'সামান্তরিকের' },
  hexa: { poly: [[1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 2], [0, 1]], en: 'octagon', bn: 'অষ্টভুজ', gen: 'অষ্টভুজের' },
};
const tgt = (id) => region(TARGETS[id].poly);

// wording variety (same meaning): optional lead-in + closing phrase, kept in sync in both languages
const LEADS = [['', ''], ['Study the figures carefully. ', 'চিত্রগুলো মন দিয়ে দেখো। '], ['Look at the given figures. ', 'দেওয়া চিত্রগুলো দেখো। '], ['Non-verbal reasoning: ', 'Non-verbal reasoning: '], ['Observe the figures. ', 'চিত্রগুলো লক্ষ করো। ']];
const TAILS = [['', ''], [' Choose the correct option.', ' সঠিক বিকল্পটি বেছে নাও।'], [' (Figures are drawn to scale.)', ' (চিত্রগুলো স্কেলে আঁকা।)'], [' Mark the right answer.', ' সঠিক উত্তর চিহ্নিত করো।']];
const varyQ = (q) => { const [en, bn] = vary(q.en, q.bn); return { ...q, en, bn }; };
function vary(en, bn) { const a = pick(LEADS), b = pick(TAILS); return [(a[0] + en + b[0]).replace(/\b([Aa]) (?=[aeiouAEIOU])/g, '$1n '), a[1] + bn + b[1]]; }

const LSETS = ['ABCDEF', 'PQRSTU', '123456', 'KLMNOP'];
const ROT = ['যেমন আছে তেমনই রেখে', '90° ঘড়ির কাঁটার উল্টো দিকে ঘুরিয়ে', '180° ঘুরিয়ে', '90° ঘড়ির কাঁটার দিকে ঘুরিয়ে'];
function zone(P, T) {
  const [x0, y0, x1, y1] = bbox(outline(T)), o = outline(P);
  const cx = o.reduce((s, p) => s + p[0], 0) / o.length, cy = o.reduce((s, p) => s + p[1], 0) / o.length;
  const h = cx < x0 + (x1 - x0) / 3 ? 'বাঁ' : cx > x0 + (2 * (x1 - x0)) / 3 ? 'ডান' : '', v = cy < y0 + (y1 - y0) / 3 ? 'উপর' : cy > y0 + (2 * (y1 - y0)) / 3 ? 'নিচ' : '';
  return h && v ? `${v}-${h} কোণে` : h ? `${h} দিকে` : v ? `${v}ের দিকে` : 'মাঝখানে';
}
const combos = (n, k) => { const out = []; const rec = (s, a) => { if (a.length === k) { out.push(a); return; } for (let i = s; i < n; i++) rec(i + 1, [...a, i]); }; rec(0, []); return out; };

/**
 * "Which k of the n pieces form the target?" — pieces A.. drawn to one scale (lattice dots = 1 unit apart).
 * Exactly one k-subset tiles the target (checked by the solver); wrong options are proved impossible.
 */
function buildQ(tid, k, n, lvl) {
  const LET = pick(LSETS);
  for (let att = 0; att < 60; att++) {
    const T = tgt(tid), good = partition(T, k, { min: k >= 4 ? 0.1 : 0.14, same: k === 2 });
    if (!good) continue;
    const extra = [], gc = new Set(good.map(canon));
    for (let t = 0; t < 30 && extra.length < n - k; t++) {
      const alt = partition(T, Math.max(2, k + ri(-1, 1)), {});
      if (!alt) continue;
      for (const p of shuffle(alt)) if (extra.length < n - k && !gc.has(canon(p)) && !extra.some((q) => canon(q) === canon(p))) extra.push(p);
    }
    if (extra.length < n - k) continue;
    const all = [...good, ...extra], idx = shuffle(all.map((_, i) => i)); // idx[letter] = piece index
    const L = (pi) => LET[idx.indexOf(pi)];
    const name = (set) => set.map(L).sort().join(', ');
    const sumTxt = (c) => [...c].sort((a, b) => L(a).localeCompare(L(b))).map((i) => fmt(area(all[i]))).join(' + ');
    let ok = true;
    const wrongSets = [];
    for (const c of combos(n, k)) {
      const isGood = c.every((i) => i < k);
      if (isGood) continue;
      if (tiles(T, c.map((i) => all[i]))) { ok = false; break; }
      wrongSets.push(c);
    }
    if (!ok) continue;
    const tot = area(T);
    const eqA = shuffle(wrongSets.filter((c) => c.reduce((s, i) => s + area(all[i]), 0) === tot)), neA = shuffle(wrongSets.filter((c) => !eqA.includes(c)));
    const pickW = [...(lvl >= 2 ? eqA.slice(0, lvl === 3 ? 2 : 1) : []), ...neA, ...eqA].slice(0, 3);
    if (pickW.length < 3) continue;
    const rots = all.map(() => ri(0, 3)), shown = all.map((P, i) => tf(P, rots[i]));
    const u = Math.min(30, 84 / maxDim(shown));
    const probRow = idx.map((pi) => ({ body: drawSet([shown[pi]], u, 50, 50, { dots: true }), cap: LET[idx.indexOf(pi)] }));
    const goodName = name([...Array(k).keys()]);
    const opts = shuffle([goodName, ...pickW.map(name)]);
    const areaLine = 'ক্ষেত্রফল (1 ঘর = বিন্দুর মাঝের 1 × 1 বর্গ): ' + idx.map((pi) => `${L(pi)} = ${fmt(area(all[pi]))}`).join(', ');
    const steps = [
      `লক্ষ্য ${TARGETS[tid].gen} ক্ষেত্রফল = ${fmt(tot)} ঘর — বেছে নেওয়া ${k}টি টুকরোর ক্ষেত্রফলের যোগফল ঠিক ${fmt(tot)} হতেই হবে।`,
      areaLine,
      ...pickW.map((c) => { const s = c.reduce((a, i) => a + area(all[i]), 0); return s !== tot ? `${name(c)}: ${sumTxt(c)} = ${fmt(s)} ≠ ${fmt(tot)} → বাদ` : `${name(c)}: ক্ষেত্রফল ${fmt(tot)} মেলে, কিন্তু ঘুরিয়ে/উল্টে যেভাবেই বসাও ফাঁক বা উপরিপাত থাকে → বাদ`; }),
      `${goodName}: ` + good.map((P, i) => `${L(i)}-কে ${ROT[(4 - rots[i]) % 4]} ${zone(P, T)}`).join('; ') + ` বসালে পুরো ${TARGETS[tid].bn} হয় → উত্তর ${goodName}`,
    ];
    return {
      ...varyQ(fixed({
        ...(() => { const ls = LET.slice(0, n).split('').join(', '), te = TARGETS[tid].en, tb = TARGETS[tid].bn; return pick([
          { en: `Which ${k} of the pieces ${ls} (drawn to the same scale; dots are one unit apart) can be fitted together to form a complete ${te}?`, bn: `${ls} টুকরোগুলো একই স্কেলে আঁকা (পাশাপাশি বিন্দু 1 একক দূরে)। কোন ${k}টি টুকরো জুড়ে একটি সম্পূর্ণ ${tb} তৈরি হয়?` },
          { en: `Select the set of ${k} pieces from ${ls} that together make a ${te} with no gap or overlap.`, bn: `${ls} থেকে কোন ${k}টি টুকরো মিলে ফাঁক বা উপরিপাত ছাড়া একটি ${tb} তৈরি করে?` },
          { en: `Construction of a ${te}: pieces ${ls} are given. Which combination of ${k} pieces forms the ${te}?`, bn: `${tb} গঠন: ${ls} টুকরো দেওয়া আছে। কোন ${k}টি টুকরোর সমন্বয়ে ${tb}টি তৈরি হবে?` },
          { en: `Pieces ${ls} may be rotated or turned over. Which ${k} of them join to form a ${te}?`, bn: `${ls} টুকরোগুলো ঘোরানো বা উল্টানো যায়। এদের কোন ${k}টি জুড়ে একটি ${tb} হয়?` },
        ]); })(),
        ans: goodName, opts, steps: steps.length > 7 ? [...steps.slice(0, 2), steps.slice(2, -1).join('; '), steps[steps.length - 1]] : steps,
        trick: 'আগে ক্ষেত্রফল যোগ করে অপশন ছাঁটো (দ্রুততম), তারপর সবচেয়ে বড় টুকরোর সোজা ধারগুলো লক্ষ্য-আকারের ধারে বসিয়ে বাকিগুলো মেলাও।',
      })),
      fig: cells([probRow], 'pieces', { size: n > 5 ? 60 : 68 }),
    };
  }
  throw new Error('buildQ failed ' + tid);
}


// ---------- figure MCQ with named options ----------
const ABCD = ['(a)', '(b)', '(c)', '(d)'];
/** steps / trick may use {R} (right label) and {W0}..{W2} (wrong labels). */
function figQ(o) {
  const figs = [o.right, ...o.wrong.slice(0, 3)];
  if (new Set(figs).size < 4) throw new Error('figQ: option figures not distinct');
  const ord = shuffle([0, 1, 2, 3]), lab = [];
  ord.forEach((idx, p) => { lab[idx] = ABCD[p]; });
  const rep = (x) => x.replace(/\{R\}/g, lab[0]).replace(/\{W(\d)\}/g, (_, d) => lab[+d + 1]);
  const optRow = ord.map((idx, p) => ({ body: figs[idx], cap: ABCD[p] }));
  const rows = o.problem ? [o.problem.map((c, i) => (typeof c === 'string' ? { body: c, cap: (o.probCaps || [])[i] || '(X)' } : c)), optRow] : [optRow];
  const [en, bn] = vary(o.en, o.bn);
  return { en, bn, fig: cells(rows, o.en, { size: o.size || 80 }), ans: lab[0], opts: [...ABCD], steps: o.steps.map(rep), trick: rep(o.trick) };
}
const msKey = (parts) => parts.map(canon).sort().join('#');
const areasTxt = (parts) => parts.map(area).sort((a, b) => a - b).map(fmt).join(', ');
/** canonical forms of every connected union of pieces (what the eye can "see" as a part of the figure) */
function visibleParts(parts) {
  const out = new Set();
  for (let m = 1; m < 1 << parts.length; m++) {
    const U = parts.filter((_, i) => m & (1 << i)).flat();
    if (connected(U)) out.add(canon(U));
  }
  return out;
}
/** pieces from other cuts of T that are NOT visible in `parts` and have similar size */
function foreign(T, parts, n) {
  const vis = visibleParts(parts), avg = T.length / parts.length, out = [];
  for (let t = 0; t < 40 && out.length < n; t++) {
    const alt = partition(T, Math.max(2, parts.length + ri(-1, 1)));
    if (!alt) continue;
    for (const p of shuffle(alt)) {
      const c = canon(p);
      if (out.length < n && !vis.has(c) && !out.some((q) => canon(q) === c) && p.length >= avg * 0.5 && p.length <= avg * 1.7) out.push(p);
    }
  }
  return out.length >= n ? out : null;
}
const FIGT = ['sq3', 'sq4', 'rc43', 'rt4', 'iso4', 'trap', 'para', 'hexa'];

/** Which option is (not) a part of the given cut figure. */
function partQ(not) {
  for (let att = 0; att < 40; att++) {
    const tid = pick(FIGT), T = tgt(tid), k = tid === 'sq3' ? 3 : pick([3, 4]), parts = partition(T, k);
    if (!parts) continue;
    const fo = foreign(T, parts, not ? 1 : 3);
    if (!fo) continue;
    const shownFig = jointTf(parts, ri(0, 7)), U = shownFig.flat();
    const u = Math.min(28, 80 / maxDim([U]));
    const real = shuffle(shownFig.map((P, i) => i)).slice(0, not ? 3 : 1);
    const rightP = not ? fo[0] : shownFig[real[0]], wrongP = not ? real.map((i) => shownFig[i]) : fo;
    const draw = (P) => drawSet([tf(P, ri(0, 3))], u, 50, 50, { dots: true });
    const desc = (P) => `যে টুকরোটি ${zone(P, U)} আছে (ক্ষেত্রফল ${fmt(area(P))} ঘর)`;
    const steps = not
      ? ['চিত্র (X)-এর রেখাগুলো যে টুকরোগুলো তৈরি করে, অপশনের প্রতিটি টুকরো ঘুরিয়ে মিলিয়ে দেখো।', ...wrongP.map((P, i) => `{W${i}}: চিত্রের ${desc(P)} — ঘোরানো অবস্থায় আছে → চিত্রের অংশ।`), `{R}: ক্ষেত্রফল ${fmt(area(rightP))} ঘর, কিন্তু চিত্রের কোনো টুকরো বা পাশাপাশি টুকরোর জোড় এই আকারের নয় → উত্তর {R}`]
      : ['চিত্র (X)-এর প্রতিটি বদ্ধ টুকরোর ক্ষেত্রফল (বিন্দু গুনে): ' + areasTxt(shownFig) + ' ঘর।', ...wrongP.map((P, i) => `{W${i}}: ক্ষেত্রফল ${fmt(area(P))} ঘর — চিত্রে এই আকারের টুকরো বা টুকরোর জোড় নেই → বাদ।`), `{R}: চিত্রের ${desc(rightP)} — শুধু ঘোরানো → উত্তর {R}`];
    const tn = TARGETS[tid];
    const [en, bn] = not
      ? pick([[`Which of the answer figures is NOT a part of figure (X) (a ${tn.en} divided into ${k} pieces)?`, `কোন উত্তর-চিত্রটি চিত্র (X)-এর (${k} টুকরোয় ভাগ করা ${tn.bn}) অংশ নয়?`], [`Figure (X) is a ${tn.en} cut into ${k} parts. Which option cannot be found in it, even after rotation?`, `চিত্র (X) একটি ${tn.bn}, ${k} ভাগে কাটা। কোন অপশনটি ঘোরালেও এতে খুঁজে পাওয়া যায় না?`], [`Find the odd piece: three options are parts of the ${tn.en} in figure (X) and one is not. Which is not?`, `তিনটি অপশন চিত্র (X)-এর ${tn.bn}-এর অংশ, একটি নয়। কোনটি নয়?`]])
      : pick([[`Which of the answer figures is a part of figure (X) (a ${tn.en} divided into ${k} pieces)?`, `কোন উত্তর-চিত্রটি চিত্র (X)-এর (${k} টুকরোয় ভাগ করা ${tn.bn}) অংশ?`], [`Figure (X) is a ${tn.en} cut into ${k} parts. Which option is one of its parts (it may be rotated)?`, `চিত্র (X) একটি ${tn.bn}, ${k} ভাগে কাটা। কোন অপশনটি এর একটি অংশ (ঘোরানো থাকতে পারে)?`], [`Figure analysis: which answer figure is exactly one of the pieces of the ${tn.en} in figure (X)?`, `Figure analysis: কোন উত্তর-চিত্রটি চিত্র (X)-এর ${tn.bn}-এর একটি টুকরোর সাথে হুবহু মেলে?`]]);
    return figQ({
      en, bn, problem: [drawSet(shownFig, u, 50, 50, { dots: true })], right: draw(rightP), wrong: wrongP.map(draw), steps,
      trick: 'সবচেয়ে চোখে পড়া বৈশিষ্ট্য (খাঁজ, তির্যক ধার, সমকোণ) ধরে খোঁজো; বিন্দু গুনে ক্ষেত্রফল মেলালে ভুল অপশন সাথে সাথে বাদ পড়ে।',
    });
  }
  throw new Error('partQ failed');
}

/** Pieces given → which composite figure do they form (internal lines visible). */
function joinQ(tids, ks) {
  for (let att = 0; att < 40; att++) {
    const tid = pick(tids), T = tgt(tid), k = pick(ks), good = partition(T, k);
    if (!good) continue;
    const key = msKey(good), alts = [];
    for (let t = 0; t < 40 && alts.length < 3; t++) {
      const a = partition(T, Math.max(2, k + pick([0, 0, 1, -1])));
      if (a && msKey(a) !== key && !alts.some((x) => msKey(x) === msKey(a))) alts.push(a);
    }
    if (alts.length < 3) continue;
    const u = Math.min(26, 78 / maxDim([T]));
    const comp = (parts) => drawSet(jointTf(parts, ri(0, 7)), u, 50, 50);
    const rots = good.map(() => ri(0, 3));
    const prob = good.map((P, i) => ({ body: drawSet([tf(P, rots[i])], u, 50, 50, { dots: true }), cap: String(i + 1) }));
    const ga = areasTxt(good);
    const why = (a) => (areasTxt(a) !== ga ? `টুকরোগুলোর ক্ষেত্রফল ${areasTxt(a)} — দেওয়া টুকরো ${ga} → মেলে না` : 'ক্ষেত্রফল মেলে, কিন্তু অন্তত একটি টুকরোর আকার আলাদা (কোণ/খাঁজ মেলে না)');
    const tn = TARGETS[tid];
    return figQ({
      en: pick([`Which answer figure can be formed by joining the ${k} given pieces (1–${k})?`, `Select the figure formed when the ${k} pieces shown are put together (pieces may be rotated or turned over).`, `Shape construction: the ${k} parts shown join to make a ${tn.en}. Which answer figure shows the correct way?`, `The pieces 1 to ${k} are fitted together. Which ${tn.en} with dividing lines do they form?`]),
      bn: pick([`দেওয়া ${k}টি টুকরো (1–${k}) জুড়ে কোন উত্তর-চিত্রটি তৈরি করা যায়?`, `দেখানো ${k}টি টুকরো (ঘুরিয়ে/উল্টে) একসাথে বসালে কোন চিত্র তৈরি হয়?`, `Shape construction: টুকরোগুলো জুড়ে একটি ${tn.bn} হয়। কোন উত্তর-চিত্রে ঠিক এভাবে ভাগ দেখানো আছে?`]),
      problem: prob, right: comp(good), wrong: alts.map(comp), size: k > 3 ? 72 : 80,
      steps: [`টুকরোগুলোর ক্ষেত্রফল (বিন্দু গুনে): ${ga} ঘর; মোট ${fmt(area(T))} ঘর।`, ...alts.map((a, i) => `{W${i}}: ${why(a)} → বাদ।`), `{R}: ভিতরের রেখাগুলো ঠিক ${k}টি টুকরো দেখায় — ` + good.map((P, i) => `টুকরো ${i + 1} ${zone(P, T)}`).join(', ') + ' → উত্তর {R}'],
      trick: 'অপশনের ভিতরের রেখা দিয়ে তৈরি প্রতিটি টুকরো গুনে ও মেপে দেখো — টুকরোর সংখ্যা বা একটি টুকরোর আকার না মিললেই বাদ।',
    });
  }
  throw new Error('joinQ failed');
}

/** Target given → which set of pieces forms it (options are piece-sets; solver-checked). */
function pieceSetQ() {
  for (let att = 0; att < 40; att++) {
    const tid = pick(['sq3', 'rc43', 'rt4', 'iso4', 'trap', 'para', 'sq4']), T = tgt(tid), good = partition(T, 3);
    if (!good) continue;
    const wrongs = [];
    for (let t = 0; t < 60 && wrongs.length < 3; t++) {
      const alt = partition(T, 3);
      if (!alt) continue;
      const i = ri(0, 2), p = pick(alt), cand = good.map((q, j) => (j === i ? p : q));
      if (msKey(cand) === msKey(good) || wrongs.some((w) => msKey(w) === msKey(cand))) continue;
      if (Math.abs(area(p) - area(good[i])) > 1) continue; // keep it a near miss
      if (tiles(T, cand)) continue;
      wrongs.push(cand);
    }
    if (wrongs.length < 3) continue;
    const us = Math.min(13, 38 / maxDim([...good, ...wrongs.flat()]));
    const P3 = [[27, 30], [73, 30], [50, 74]];
    const setFig = (S) => shuffle(S.map((P) => tf(P, ri(0, 3)))).map((P, j) => drawSet([P], us, P3[j][0], P3[j][1], { dots: true })).join('');
    const uT = Math.min(26, 80 / maxDim([T]));
    const tn = TARGETS[tid];
    return figQ({
      en: pick([`Which set of pieces can be joined to form the ${tn.en} in figure (X)?`, `Figure formation: select the alternative whose three pieces together make figure (X) (a ${tn.en}).`, `Figure (X) is a ${tn.en}. In which answer figure do the pieces exactly make up figure (X)?`]),
      bn: pick([`কোন টুকরো-গুচ্ছ জুড়ে চিত্র (X)-এর ${tn.bn}টি তৈরি করা যায়?`, `Figure formation: কোন বিকল্পের তিনটি টুকরো মিলে চিত্র (X) তৈরি করে?`, `চিত্র (X) একটি ${tn.bn}। কোন উত্তর-চিত্রের টুকরোগুলো হুবহু চিত্র (X) পূরণ করে?`]),
      problem: [drawSet([T], uT, 50, 50, { dots: true })], right: setFig(good), wrong: wrongs.map(setFig),
      steps: [`চিত্র (X)-এর ক্ষেত্রফল = ${fmt(area(T))} ঘর (বিন্দু গুনে)।`, ...wrongs.map((w, i) => { const a = w.reduce((x, P) => x + area(P), 0); return a !== area(T) ? `{W${i}}: ${areasTxt(w)} → যোগফল ${fmt(a)} ≠ ${fmt(area(T))} → বাদ।` : `{W${i}}: ক্ষেত্রফল ${fmt(a)} মেলে, কিন্তু কোনোভাবেই (ঘুরিয়ে/উল্টে) ফাঁক ছাড়া বসে না → বাদ।`; }), `{R}: ${areasTxt(good)} → যোগফল ${fmt(area(T))}, এবং ` + good.map((P) => `${fmt(area(P))}-ঘরের টুকরো ${zone(P, T)}`).join(', ') + ' বসে → উত্তর {R}'],
      trick: 'প্রথমে ক্ষেত্রফলের যোগফল মেলাও; তারপর লক্ষ্য-চিত্রের কোণগুলো (সমকোণ/45°) কোন টুকরো ভরাবে দেখো।',
    });
  }
  throw new Error('pieceSetQ failed');
}

// ---------- superimposition of transparent sheets ----------
// Sheet = set of elements on a 3×3 lattice (doubled coords 0..4): unit edges, small diagonals, dots, centre ring.
const ELS = [];
for (let y = 0; y <= 4; y += 2) for (let x = 0; x < 4; x += 2) ELS.push(`S${x},${y},${x + 2},${y}`);
for (let x = 0; x <= 4; x += 2) for (let y = 0; y < 4; y += 2) ELS.push(`S${x},${y},${x},${y + 2}`);
for (let x = 0; x < 4; x += 2) for (let y = 0; y < 4; y += 2) ELS.push(`S${x},${y},${x + 2},${y + 2}`, `S${x},${y + 2},${x + 2},${y}`);
ELS.push('D1,1', 'D3,1', 'D1,3', 'D3,3', 'O2,2');
const cc = (v) => 15 + v * 17.5;
/** transform one element: t = 0..3 quarter turns clockwise, t >= 4 = mirror left-right first */
const tfE = (e, t) => {
  const v = e.slice(1).split(',').map(Number), pts = [];
  for (let i = 0; i < v.length; i += 2) {
    let x = v[i], y = v[i + 1];
    if (t >= 4) x = 4 - x;
    for (let r = 0; r < t % 4; r++) [x, y] = [4 - y, x];
    pts.push([x, y]);
  }
  if (e[0] === 'S') { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return `S${pts[0]},${pts[1]}`; }
  return e[0] + pts[0];
};
const ELN = ELS.map((e) => tfE(e, 0));
const tfSet = (S, t) => [...new Set(S.map((e) => tfE(e, t)))].sort();
const uni = (...Ss) => [...new Set(Ss.flat())].sort();
const same = (a, b) => a.join() === b.join();
function drawSheet(S) {
  return S.map((e) => {
    const v = e.slice(1).split(',').map(Number);
    if (e[0] === 'S') return seg([cc(v[0]), cc(v[1])], [cc(v[2]), cc(v[3])], { w: 3 });
    if (e[0] === 'D') return shape('dot', cc(v[0]), cc(v[1]), { r: 4.5 });
    return shape('circle', cc(v[0]), cc(v[1]), { r: 9, w: 2.6 });
  }).join('');
}
const randSheet = (n) => shuffle(ELN).slice(0, n).sort();
const ROTN = { 1: '90° ঘড়ির কাঁটার দিকে', 2: '180°', 3: '90° ঘড়ির কাঁটার উল্টো দিকে' };
const ROTE = { 1: '90° clockwise', 2: 'through 180°', 3: '90° anticlockwise' };
const cnt = (S) => `${S.filter((e) => e[0] === 'S').length}টি রেখা${S.some((e) => e[0] === 'D') ? `, ${S.filter((e) => e[0] === 'D').length}টি dot` : ''}${S.includes('O2,2') ? ', মাঝে একটি বৃত্ত' : ''}`;

/** mode: 'two' | 'three' | 'rot' | 'flip' | 'inv' */
function overlayQ(mode) {
  for (let att = 0; att < 80; att++) {
    const n = mode === 'three' ? 3 : 2, sh = Array.from({ length: n }, () => randSheet(ri(3, 5)));
    if (sh.some((S, i) => sh.some((T2, j) => i !== j && S.every((e) => T2.includes(e))))) continue;
    if (mode === 'inv') {
      const [A, B] = sh, Y = uni(A, B), need = B.filter((e) => !A.includes(e));
      if (need.length < 2) continue;
      const extra = ELN.filter((e) => !Y.includes(e));
      const cands = [B.filter((e) => e !== pick(need)), uni(B, [pick(extra)]), tfSet(B, 1), tfSet(B, 4), tfSet(B, 2), tfSet(B, 3), need.slice(1)]
        .filter((Z) => Z.length && !same(uni(A, Z), Y));
      const W = [];
      for (const Z of shuffle(cands)) if (!W.some((w) => same(w, Z)) && !same(Z, B)) W.push(Z);
      if (W.length < 3) continue;
      const W3 = W.slice(0, 3);
      const bad = (Z) => { const U = uni(A, Z), miss = Y.filter((e) => !U.includes(e)).length, ext = U.filter((e) => !Y.includes(e)).length; return [miss ? `${miss}টি দরকারি রেখা/চিহ্ন বাদ থাকে` : '', ext ? `${ext}টি বাড়তি রেখা/চিহ্ন আসে` : ''].filter(Boolean).join(', '); };
      return figQ({
        en: pick(['Which transparent sheet, when placed exactly on sheet (X), gives figure (Y)?', 'Sheet (X) is overlapped by one of the answer sheets (without rotating it) to produce (Y). Which one?', 'Find the sheet that completes (X) to make (Y) when the two transparent sheets are superimposed.']),
        bn: pick(['কোন স্বচ্ছ শিটটি শিট (X)-এর উপর হুবহু বসালে চিত্র (Y) পাওয়া যায়?', 'শিট (X)-এর উপর (না ঘুরিয়ে) কোন উত্তর-শিট রাখলে (Y) তৈরি হয়?', 'দুটি স্বচ্ছ শিট একসাথে রাখলে (X) থেকে (Y) হয় — কোন শিটটি লাগবে?']),
        problem: [drawSheet(A), drawSheet(Y)], probCaps: ['(X)', '(Y)'], right: drawSheet(B), wrong: W3.map(drawSheet),
        steps: [`(Y)-তে আছে কিন্তু (X)-এ নেই: ${cnt(need)} — এগুলো নতুন শিটে থাকতেই হবে।`, 'নতুন শিটে (Y)-এর বাইরের কোনো রেখা থাকতে পারবে না (স্বচ্ছ শিটে কিছু ঢাকা পড়ে না)।', ...W3.map((Z, i) => `{W${i}}: (X)-এর সাথে মেলালে ${bad(Z)} → বাদ।`), '{R}: (X) + {R} = (Y) হুবহু → উত্তর {R}'],
        trick: '(Y) − (X) = যে রেখাগুলো অবশ্যই লাগবে; আর (Y)-তে নেই এমন রেখা কোনো অপশনে থাকলে সেটি সাথে সাথে বাদ।',
      });
    }
    const t = mode === 'rot' ? ri(1, 3) : mode === 'flip' ? 4 : 0;
    const prev = uni(...sh.slice(0, n - 1)), Sl = sh[n - 1], last = tfSet(Sl, t), R = uni(prev, last);
    const only = R.filter((e) => !prev.includes(e) || !last.includes(e));
    const cands = [
      [uni(prev, tfSet(Sl, t === 0 ? 1 : 0)), t === 0 ? 'শেষ শিটটি ঘুরে গেছে' : 'শেষ শিটটি না ঘুরিয়ে/না উল্টে বসানো হয়েছে'],
      [uni(prev, tfSet(Sl, t === 4 ? 2 : 4)), t === 4 ? 'শিটটি উল্টানোর বদলে 180° ঘোরানো হয়েছে' : 'শেষ শিটটি উল্টে (mirror) গেছে'],
      [uni(prev, tfSet(Sl, t === 1 ? 3 : t === 3 ? 1 : 2)), t === 1 || t === 3 ? 'উল্টো দিকে ঘোরানো হয়েছে' : 'শেষ শিটটি 180° ঘুরে গেছে'],
      [R.filter((e) => e !== pick(only.length ? only : R)), 'একটি রেখা/চিহ্ন বাদ পড়েছে'],
      [uni(R, [pick(ELN.filter((e) => !R.includes(e)))]), 'একটি বাড়তি রেখা/চিহ্ন আছে যা কোনো শিটে নেই'],
      [uni(tfSet(prev, 1), last), 'নিচের শিটটিও ঘুরে গেছে'],
    ];
    const W = [];
    for (const c of shuffle(cands)) if (!same(c[0], R) && !W.some((w) => same(w[0], c[0]))) W.push(c);
    if (W.length < 3) continue;
    const W3 = W.slice(0, 3);
    const enH = mode === 'rot' ? `Sheet (Y) is rotated ${ROTE[t]} and then placed exactly on sheet (X).` : mode === 'flip' ? 'Sheet (Y) is turned over (flipped left to right) and then placed exactly on sheet (X).' : mode === 'three' ? 'The three transparent sheets (X), (Y) and (Z) are placed exactly one on another.' : 'The transparent sheets (X) and (Y) are placed exactly one on the other.';
    const bnH = mode === 'rot' ? `শিট (Y)-কে ${ROTN[t]} ঘুরিয়ে শিট (X)-এর উপর হুবহু বসানো হলো।` : mode === 'flip' ? 'শিট (Y)-কে উল্টে (বাঁ-ডান বদলে) শিট (X)-এর উপর হুবহু বসানো হলো।' : mode === 'three' ? 'তিনটি স্বচ্ছ শিট (X), (Y), (Z) একটার উপর আরেকটা হুবহু বসানো হলো।' : 'স্বচ্ছ শিট (X) ও (Y) একটার উপর আরেকটা হুবহু বসানো হলো।';
    return figQ({
      en: enH + ' ' + pick(['Which figure is seen?', 'How does the combined figure look?', 'Select the resulting figure.', 'Which answer figure shows the result?']),
      bn: bnH + ' ' + pick(['কোন চিত্র দেখা যাবে?', 'মিলিত চিত্রটি কেমন দেখাবে?', 'ফলাফল চিত্রটি বেছে নাও।']),
      problem: sh.map(drawSheet), probCaps: ['(X)', '(Y)', '(Z)'], right: drawSheet(R), wrong: W3.map((w) => drawSheet(w[0])), size: n === 3 ? 76 : 80,
      steps: [
        'স্বচ্ছ শিট: উপরের শিটের মধ্য দিয়ে নিচের শিটের রেখাও দেখা যায় → ফল = সব শিটের রেখার যোগ (union); একই জায়গার রেখা একটাই দেখায়।',
        ...(t ? [`আগে শিট (Y)-কে ${t === 4 ? 'উল্টাও: বাঁ দিকের রেখা ডানে, ডানেরটা বাঁয়ে যায় (উপর-নিচ একই থাকে)' : `${ROTN[t]} ঘোরাও: প্রতিটি রেখা কেন্দ্রের চারদিকে ${ROTN[t]} সরে যায়`}।`] : []),
        `মিলিত চিত্রে মোট ${cnt(R)}।`,
        ...W3.map((w, i) => `{W${i}}: ${w[1]} → বাদ।`),
        'উত্তর {R}',
      ],
      trick: t ? 'ঘোরানো/উল্টানো শিটের একটা অনন্য রেখা (যেমন কোণের তির্যক) কোথায় যায় আগে বের করো — সেটা দিয়েই অপশন ছাঁটো।' : 'প্রতিটি শিটের একটা করে অনন্য রেখা বেছে নাও; যে অপশনে সবকটি আছে আর বাড়তি কিছু নেই সেটাই উত্তর।',
    });
  }
  throw new Error('overlayQ failed');
}

const types = [
  { id: 'sq2', lvl: 1, bn: 'কোন দুটি টুকরো জুড়ে বর্গ হয়?', gen: () => buildQ(pick(['sq3', 'sq3', 'sq4']), 2, 4, 1) },
  { id: 'notpart', lvl: 1, bn: 'কোনটি চিত্রের অংশ নয়?', gen: () => partQ(true) },
  { id: 'ispart', lvl: 1, bn: 'কোনটি চিত্রের অংশ?', gen: () => partQ(false) },
  { id: 'overlay2', lvl: 1, bn: 'দুটি স্বচ্ছ শিট একসাথে রাখলে', gen: () => overlayQ('two') },
  { id: 'sq3', lvl: 2, bn: 'কোন তিনটি টুকরো জুড়ে বর্গ হয়?', gen: () => buildQ('sq3', 3, 5, 2) },
  { id: 'tri3', lvl: 2, bn: 'কোন তিনটি টুকরো জুড়ে ত্রিভুজ হয়?', gen: () => buildQ(pick(['rt3', 'rt4', 'iso', 'iso4']), 3, 5, 2) },
  { id: 'rect3', lvl: 2, bn: 'কোন তিনটি টুকরো জুড়ে আয়তক্ষেত্র হয়?', gen: () => buildQ(pick(['rc32', 'rc43']), 3, 5, 2) },
  { id: 'join', lvl: 2, bn: 'টুকরো জুড়ে কোন চিত্র হয়? (shape construction)', gen: () => joinQ(['sq3', 'sq4', 'rc43', 'rt4'], [3]) },
  { id: 'pieceset', lvl: 2, bn: 'কোন টুকরো-গুচ্ছ চিত্রটি তৈরি করে?', gen: pieceSetQ },
  { id: 'overlay3', lvl: 2, bn: 'তিনটি স্বচ্ছ শিট একসাথে', gen: () => overlayQ('three') },
  { id: 'sq4', lvl: 3, bn: '6টি থেকে কোন 4টি টুকরো জুড়ে বর্গ হয়?', gen: () => buildQ('sq4', 4, 6, 3) },
  { id: 'jointri', lvl: 3, bn: '3–4টি টুকরো জুড়ে ত্রিভুজ/ট্রাপিজিয়াম/সামান্তরিক/অষ্টভুজ', gen: () => joinQ(['iso4', 'trap', 'para', 'hexa', 'rt4'], [3, 4]) },
  { id: 'overlayrot', lvl: 3, bn: 'শিট ঘুরিয়ে বা উল্টে বসালে', gen: () => overlayQ(Math.random() < 0.65 ? 'rot' : 'flip') },
  { id: 'overlayinv', lvl: 3, bn: 'কোন শিট বসালে (X) থেকে (Y) হয়?', gen: () => overlayQ('inv') },
];

// ---------- fixed figures for lessons / notes ----------
const PA = region([[0, 0], [3, 0], [0, 3]]), PB = region([[3, 0], [3, 2], [1, 2]]), PC = region([[1, 2], [3, 2], [3, 3], [0, 3]]);
const PX = region([[0, 0], [2, 0], [2, 1], [0, 1]]); // a 2 × 1 domino (distractor)
const place = (body, x, y = 0) => `<g transform="translate(${x} ${y})">${body}</g>`;
const FIG_SQ = svgWrap(
  place(drawSet([PA, PB, PC], 26, 50, 50, { dots: true }), 0) +
  place(drawSet([tf(PA, 1)], 22, 50, 50, { dots: true }), 105) + place(drawSet([tf(PB, 2)], 22, 50, 50, { dots: true }), 190) +
  place(drawSet([tf(PC, 3)], 22, 50, 50, { dots: true }), 275),
  'a 3 by 3 square cut into three pieces, and the pieces shown separately', 380, 100);
const FIG_AREA = svgWrap(
  place(drawSet([PA], 24, 50, 50, { dots: true, fill: true }), 0) + place(drawSet([PB], 24, 50, 50, { dots: true, fill: true }), 100) +
  place(drawSet([PC], 24, 50, 50, { dots: true, fill: true }), 200) + place(drawSet([PX], 24, 50, 50, { dots: true, fill: true }), 300),
  'pieces with lattice dots for counting area: 4.5, 2, 2.5 and 2 squares', 400, 100);
const RT = region([[0, 0], [0, 4], [4, 4]]), RT1 = region([[0, 0], [0, 2], [2, 2]]), RT2 = region([[0, 2], [0, 4], [2, 4]]), RT3 = region([[0, 2], [2, 2], [4, 4], [2, 4]]);
const FIG_TRI = svgWrap(place(drawSet([RT1, RT2, RT3], 20, 50, 50, { dots: true }), 0) + place(drawSet([tf(RT3, 1)], 20, 50, 50, { dots: true }), 110) + place(drawSet([tf(RT1, 2)], 20, 50, 50, { dots: true }), 200) + place(drawSet([tf(RT2, 3)], 20, 50, 50, { dots: true }), 290), 'a right isosceles triangle cut into two small triangles and a parallelogram', 390, 100);
const SH1 = ['S0,0,2,2', 'S2,0,2,2', 'D3,3'], SH2 = ['S0,2,2,2', 'S2,2,4,4', 'O2,2'];
const FIG_OV = cells([[{ body: drawSheet(SH1), cap: '(X)' }, { body: drawSheet(SH2), cap: '(Y)' }, { body: drawSheet(uni(SH1, SH2)), cap: '(X)+(Y)' }]], 'two transparent sheets and their union', { size: 80 });
const FIG_ROT = cells([[{ body: drawSheet(SH2), cap: '(Y)' }, { body: drawSheet(tfSet(SH2, 1)), cap: '90° ↻' }, { body: drawSheet(tfSet(SH2, 2)), cap: '180°' }, { body: drawSheet(tfSet(SH2, 4)), cap: 'উল্টানো' }]], 'a sheet rotated 90 degrees clockwise, 180 degrees and flipped', { size: 72 });
const FIG_PART = cells([[{ body: drawSet([PA, PB, PC], 26, 50, 50), cap: '(X)' }, { body: drawSet([region([[0, 0], [3, 0], [3, 2], [1, 2], [0, 3]])], 26, 50, 50), cap: 'A + B' }, { body: drawSet([region([[1, 2], [3, 0], [3, 3], [0, 3]])], 26, 50, 50), cap: 'B + C' }]], 'a cut square and two parts made of two pieces each', { size: 80 });

const lessons = [
  {
    t: 'টুকরো জুড়ে আকার তৈরি — একদম শুরু থেকে', lvl: 1,
    points: [
      'প্রশ্নে কয়েকটি কাটা টুকরো (A, B, C …) দেওয়া থাকে; জানতে চাওয়া হয় কোনগুলো জুড়ে একটি সম্পূর্ণ বর্গ (বা ত্রিভুজ, আয়তক্ষেত্র) তৈরি হয় — ফাঁক বা একটার উপর আরেকটা ছাড়া।',
      'টুকরো ঘোরানো যায় (প্রয়োজনে উল্টানোও যায়), কিন্তু কাটা, ভাঁজ করা বা বড়-ছোট করা যায় না — তাই প্রতিটি টুকরোর ক্ষেত্রফল, ধারের দৈর্ঘ্য ও কোণ বদলায় না।',
      'কেন কাজ করে: জোড়া লাগালে কিছু হারায় না, কিছু যোগও হয় না → লক্ষ্য-আকারের ক্ষেত্রফল = বেছে নেওয়া টুকরোগুলোর ক্ষেত্রফলের যোগফল। যোগফল না মিললে সেই অপশন অসম্ভব।',
      'বর্গের চার কোণই 90°, চার বাহু সমান। তাই প্রতিটি কোণে হয় কোনো টুকরোর 90° কোণ বসবে, নয়তো দুটি 45° কোণ পাশাপাশি বসে 90° বানাবে।',
      'এই অ্যাপের চিত্রে সব টুকরো একই স্কেলে আঁকা, আর পাশাপাশি বিন্দু 1 একক দূরে — বিন্দু গুনে দৈর্ঘ্য ও ক্ষেত্রফল মাপা যায়।',
      'পরীক্ষায় (R.S. Aggarwal-এর "Construction of Squares and Triangles") সাধারণত 5টি টুকরো থেকে 3টি বা 4টি থেকে 2টি বাছতে হয়।',
    ],
    fig: FIG_SQ,
    exs: [{ q: 'উপরের চিত্রে 3 × 3 বর্গটি তিন টুকরোয় কাটা; ডানে টুকরোগুলো ঘোরানো অবস্থায় আলাদা দেখানো। এগুলো আবার বর্গ বানায় কেন?', steps: ['বড় ত্রিভুজ: বর্গের অর্ধেক = 9 ÷ 2 = 4.5 ঘর', 'ছোট ত্রিভুজ = 2 ঘর, ট্রাপিজিয়াম = 2.5 ঘর', 'যোগফল 4.5 + 2 + 2.5 = 9 = বর্গের ক্ষেত্রফল (প্রথম শর্ত মেলে)', 'বড় ত্রিভুজের 90° কোণ বর্গের উপর-বাঁ কোণে, বাকি দুটি টুকরোর 90° কোণ ডান দিকের দুই কোণে বসে', 'তির্যক ধারগুলো একে অপরের সাথে মিলে যায় → কোনো ফাঁক নেই → বর্গ তৈরি'] }],
    drill: ['sq2'],
  },
  {
    t: 'ক্ষেত্রফল গুনে অপশন ছাঁটা (Area method)', lvl: 1,
    points: [
      'পূর্ণ ঘর (1 × 1) = 1; ঘরের কোণ থেকে কোণে তির্যকে কাটা অর্ধেক = 0.5; চারটি তির্যক-ত্রিভুজের একটি = 0.25।',
      'দুই বাহু a ও a-র সমকোণী সমদ্বিবাহু ত্রিভুজ = a²/2; আয়তক্ষেত্র = দৈর্ঘ্য × প্রস্থ; ট্রাপিজিয়াম = (সমান্তরাল বাহুর যোগ ÷ 2) × উচ্চতা।',
      'কেন কাজ করে: ক্ষেত্রফল একটা "সংরক্ষিত রাশি" — যত ভাবেই ঘোরাও, এটা বদলায় না। তাই এক যোগেই অনেক ভুল অপশন বাদ পড়ে, ছবি জোড়া লাগানোর দরকারই পড়ে না।',
      'কিন্তু ক্ষেত্রফল মেলা মানেই উত্তর নয় — ক্ষেত্রফল মেলা অপশনেও আকার না মিলতে পারে। তখন কোণ ও ধার মিলিয়ে দেখতে হয় (পরের পাঠ)।',
      'ধাপ: ① লক্ষ্যের ক্ষেত্রফল ② প্রতিটি টুকরোর ক্ষেত্রফল ③ প্রতিটি অপশনের যোগফল ④ যেগুলো মেলে শুধু সেগুলো জোড়া লাগিয়ে যাচাই।',
    ],
    formula: ['Target area = sum of areas of chosen pieces', 'Right isosceles triangle (legs a) = a² / 2', 'Trapezium = (a + b) / 2 × h', 'Half unit square (cut along a diagonal) = 0.5'],
    table: [['টুকরোর ধরন', 'ক্ষেত্রফল (ঘর)'], ['1 × 1 পূর্ণ ঘর', '1'], ['ঘরের তির্যক অর্ধেক', '0.5'], ['বাহু 2-এর সমকোণী সমদ্বিবাহু ত্রিভুজ', '2'], ['বাহু 3-এর সমকোণী সমদ্বিবাহু ত্রিভুজ', '4.5'], ['2 × 1 আয়ত', '2']],
    fig: FIG_AREA,
    exs: [{ q: 'টুকরোর ক্ষেত্রফল A = 4.5, B = 2, C = 2.5, D = 2 (উপরের চিত্র)। 3 × 3 বর্গ বানাতে কোন তিনটি সম্ভব?', steps: ['লক্ষ্য = 3 × 3 = 9', 'A + B + C = 4.5 + 2 + 2.5 = 9 ✓', 'A + B + D = 8.5, A + C + D = 9 ✓, B + C + D = 6.5 → বাদ', 'A, C, D-র ক্ষেত্রফল 9 হলেও D (2 × 1 আয়ত) রাখলে ট্রাপিজিয়ামের তির্যক ধারের পাশে ফাঁক থাকে', 'তাই উত্তর A, B, C'] }],
    drill: ['sq2', 'sq3'],
  },
  {
    t: 'কোণ ও ধার মেলানো (Edge–corner method)', lvl: 2,
    points: [
      'লক্ষ্য-আকারের প্রতিটি কোণ (বর্গের 90°, ত্রিভুজের 45° বা 90°) কোনো না কোনো টুকরোর কোণ দিয়েই ভরতে হবে।',
      'কেন কাজ করে: একটি বিন্দুর চারপাশে টুকরোর কোণগুলোর যোগফল ভিতরে 360°, বাহুর উপর 180°, আর লক্ষ্যের কোণে ঠিক সেই কোণ — না মিললে ফাঁক বা উপরিপাত থাকবেই।',
      'লম্বা সোজা ধারওয়ালা টুকরো সাধারণত লক্ষ্যের বাহুর উপর বসে; 45° তির্যক ধার অন্য টুকরোর তির্যক ধারের সাথেই জোড়া লাগে।',
      'ধারের দৈর্ঘ্যও মেলাও: যে দুটি টুকরোর ধার জোড়া লাগবে, তাদের দৈর্ঘ্য সমান হতে হবে (বিন্দু গুনে)।',
      'কৌশল: সবচেয়ে বড় টুকরোটি আগে বসাও — বাকি ফাঁকা অংশের আকার দেখে কোন টুকরো লাগবে তা সহজে বোঝা যায়।',
    ],
    exs: [
      { q: 'একটি 3 × 3 বর্গের জন্য দুটি অপশনের ক্ষেত্রফল 9 মিলেছে: (i) বড় ত্রিভুজ (4.5) + ট্রাপিজিয়াম (2.5) + ছোট ত্রিভুজ (2); (ii) বড় ত্রিভুজ + ট্রাপিজিয়াম + 2 × 1 আয়ত। কোনটি সঠিক?', steps: ['বড় ত্রিভুজ বসালে বাকি থাকে আরেকটি বড় ত্রিভুজের মতো ফাঁকা অংশ (তির্যক ধারসহ)', 'ট্রাপিজিয়াম নিচে বসালে উপরে থাকে বাহু 2-এর সমকোণী ত্রিভুজের আকারের ফাঁক', 'সেই ফাঁকে ছোট ত্রিভুজ বসে, কিন্তু 2 × 1 আয়তের কোনো তির্যক ধার নেই — বসে না', 'উত্তর (i)'] },
    ],
    drill: ['sq3', 'rect3'],
  },
  {
    t: 'ত্রিভুজ গঠন (Construction of triangles)', lvl: 2,
    points: [
      'সাধারণ লক্ষ্য: সমকোণী সমদ্বিবাহু ত্রিভুজ (কোণ 90°, 45°, 45°) বা সমদ্বিবাহু ত্রিভুজ (ভূমির দুই কোণ 45°, শীর্ষ 90°)।',
      'ক্ষেত্রফল = ½ × ভূমি × উচ্চতা; বাহু 4-এর সমকোণী সমদ্বিবাহু ত্রিভুজ = 8 ঘর।',
      'কেন কাজ করে: ত্রিভুজের দুটি তীক্ষ্ণ 45° কোণ কেবল এমন টুকরো দিয়েই ভরে যার নিজেরও 45° কোণ আছে — তাই 45° কোণহীন টুকরো সেই কোণে বসতে পারে না।',
      'অতিভুজ (লম্বা তির্যক বাহু) জুড়ে যে টুকরোগুলো বসবে, তাদের তির্যক ধারগুলো এক সরলরেখায় থাকতে হবে।',
      'ত্রিভুজ প্রায়ই দুটি ছোট ত্রিভুজ + একটি সামান্তরিক/ট্রাপিজিয়াম বা একটি বর্গ + দুটি ত্রিভুজে কাটা হয়।',
    ],
    formula: ['Triangle area = (1/2) × base × height', 'Right isosceles triangle: angles 90°, 45°, 45°; hypotenuse = leg × √2'],
    fig: FIG_TRI,
    exs: [{ q: 'বাহু 4-এর সমকোণী সমদ্বিবাহু ত্রিভুজ: দুটি বাহু-2 ত্রিভুজ (2 + 2) আর একটি সামান্তরিক (4) দিয়ে কীভাবে তৈরি হয়?', steps: ['লক্ষ্য = 4²/2 = 8 ঘর; 2 + 2 + 4 = 8 ✓', 'একটি ছোট ত্রিভুজ শীর্ষের 45° কোণে বসে', 'আরেকটি ছোট ত্রিভুজ সমকোণের কোণে বসে (তার 90° কোণ দিয়ে)', 'মাঝের ফাঁকটা দুই তির্যক ধারওয়ালা সামান্তরিক — সামান্তরিকটি সেখানে বসে', 'তিনটি মিলে পুরো ত্রিভুজ'] }],
    drill: ['tri3'],
  },
  {
    t: 'চিত্র বিশ্লেষণ: কোনটি চিত্রের অংশ, কোনটি নয় (Figure analysis)', lvl: 2,
    points: [
      'একটি বড় চিত্রকে রেখা দিয়ে কয়েক টুকরোয় ভাগ করা থাকে; অপশনে টুকরো দেওয়া থাকে (প্রায়ই ঘোরানো)। প্রশ্ন: কোনটি চিত্রের অংশ / অংশ নয়।',
      '"অংশ" মানে চিত্রের রেখা দিয়ে ঘেরা যেকোনো অংশ — একটি টুকরো, অথবা পাশাপাশি দুই-তিনটি টুকরো মিলে তৈরি আকারও!',
      'কেন কাজ করে: অংশ হতে হলে তার প্রতিটি ধার চিত্রের কোনো রেখার উপর থাকতে হবে আর ক্ষেত্রফল চিত্রের কোনো টুকরো (বা জোড়)-এর ক্ষেত্রফলের সমান হতে হবে — একটাও না মিললে সেটা অংশ নয়।',
      'পদ্ধতি: অপশনের টুকরোর সবচেয়ে অদ্ভুত বৈশিষ্ট্য (খাঁজ, তির্যক ধার, সরু কোণ) ধরো → চিত্রে সেই বৈশিষ্ট্য খোঁজো → মনে মনে ঘুরিয়ে মেলাও।',
      'ঘোরানো টুকরো চেনার উপায়: সমকোণ ও তির্যক ধারের পরস্পর অবস্থান (কোন দিকে কোনটা) ঘোরালেও বদলায় না।',
    ],
    fig: FIG_PART,
    exs: [{ q: 'বর্গ (X) তিন টুকরোয় কাটা (বড় ত্রিভুজ A, ছোট ত্রিভুজ B, ট্রাপিজিয়াম C)। "A + B" আকারের পঞ্চভুজটি কি (X)-এর অংশ?', steps: ['A ও B পাশাপাশি (তির্যক রেখার একই পাশে নয়, কিন্তু একটি ধার ভাগ করে)', 'A + B মিলে একটি পঞ্চভুজ, যার সব ধার চিত্রের রেখার উপর', 'তাই এটি (X)-এর অংশ (দুই টুকরোর জোড়)', 'ফাঁদ: শুধু একক টুকরো দেখে "অংশ নয়" বলে দেওয়া'] }],
    drill: ['notpart', 'ispart'],
  },
  {
    t: 'Shape construction: টুকরো থেকে চিত্র, চিত্র থেকে টুকরো', lvl: 2,
    points: [
      'ধরন ১ (join): কয়েকটি টুকরো দেওয়া; অপশনে ভিতরে ভাগ-রেখাসহ সম্পূর্ণ চিত্র। যে অপশনের ভাগগুলো হুবহু দেওয়া টুকরোগুলো, সেটাই উত্তর।',
      'ধরন ২ (pieceset): একটি সম্পূর্ণ চিত্র দেওয়া; অপশনে টুকরোর গুচ্ছ। যে গুচ্ছ চিত্রটিকে হুবহু ভরে, সেটাই উত্তর।',
      'কেন কাজ করে: দুটি চিত্র এক হতে হলে টুকরোর সংখ্যা, প্রতিটি টুকরোর ক্ষেত্রফল ও আকার — তিনটিই মিলতে হবে; একটি না মিললেই সেই অপশন অসম্ভব।',
      'দ্রুত পরীক্ষা: ① অপশনে টুকরোর সংখ্যা গোনো ② ক্ষেত্রফলের তালিকা মেলাও ③ তবুও দুটি অপশন বাকি থাকলে অদ্ভুত আকারের টুকরোটি খোঁজো।',
    ],
    exs: [{ q: 'তিনটি টুকরোর ক্ষেত্রফল 2, 3, 4। একটি অপশনের বর্গে ভাগ-রেখা দিয়ে 4টি অংশ (1.5, 2, 2.5, 3), আরেকটিতে 3টি অংশ (2, 3, 4)। কোনটি সম্ভাব্য উত্তর?', steps: ['প্রথম অপশনে 4টি অংশ — দেওয়া টুকরো 3টি → বাদ', 'দ্বিতীয় অপশনে 3টি অংশ ও ক্ষেত্রফল 2, 3, 4 মেলে', 'এবার প্রতিটি অংশের আকার দেওয়া টুকরোর সাথে (ঘুরিয়ে) মিলিয়ে নিশ্চিত হও', 'উত্তর দ্বিতীয় অপশন'] }],
    drill: ['join', 'pieceset'],
  },
  {
    t: 'স্বচ্ছ শিট একসাথে রাখা (Superimposition)', lvl: 1,
    points: [
      'কয়েকটি স্বচ্ছ (transparent) শিটে আলাদা নকশা আঁকা; শিটগুলো একটার উপর আরেকটা হুবহু রাখলে কেমন দেখাবে — সেটাই প্রশ্ন।',
      'কেন কাজ করে: শিট স্বচ্ছ, তাই উপরের শিট নিচের কিছু ঢাকে না → মিলিত চিত্র = সব শিটের রেখার যোগ (union)। একই জায়গায় দুটি রেখা পড়লে একটাই দেখায়।',
      'শিট "হুবহু" রাখা মানে ঘোরানো বা সরানো নয় — প্রতিটি রেখা নিজের জায়গাতেই থাকে।',
      'অপশন ছাঁটা: প্রতিটি শিটের একটা অনন্য রেখা বেছে নাও; যে অপশনে সেটা নেই → বাদ। যে অপশনে কোনো শিটে-না-থাকা রেখা আছে → বাদ।',
      'ভুল অপশন সাধারণত বানানো হয় শিট ঘুরিয়ে, উল্টে, একটা রেখা বাদ দিয়ে বা বাড়তি রেখা যোগ করে।',
    ],
    fig: FIG_OV,
    exs: [{ q: 'শিট (X)-এ উপর-বাঁ ঘরের তির্যক, একটি খাড়া রেখা ও নিচে-ডানে dot; শিট (Y)-এ একটি আড়াআড়ি রেখা, একটি তির্যক ও মাঝে বৃত্ত। একসাথে রাখলে কী দেখা যাবে?', steps: ['(X)-এর সব রেখা ও dot নিজের জায়গায় থাকবে', '(Y)-এর সব রেখা ও বৃত্তও নিজের জায়গায় যোগ হবে', 'কোনো রেখা দুই শিটে একই জায়গায় নেই, তাই সব আলাদা দেখা যাবে', 'মিলিত চিত্র = 4টি রেখা + 1টি dot + মাঝের বৃত্ত (চিত্রের তৃতীয় ঘর)'] }],
    drill: ['overlay2', 'overlay3'],
  },
  {
    t: 'শিট ঘুরিয়ে বা উল্টে বসানো, আর উল্টো প্রশ্ন', lvl: 3,
    points: [
      '90° ঘড়ির কাঁটার দিকে ঘোরালে: উপরের জিনিস ডানে, ডানেরটা নিচে, নিচেরটা বাঁয়ে, বাঁয়েরটা উপরে যায়; উপর-বাঁ কোণ → উপর-ডান কোণ।',
      '180° ঘোরালে প্রতিটি বিন্দু কেন্দ্রের ঠিক উল্টো পাশে যায় (উপর-বাঁ ↔ নিচ-ডান)।',
      'উল্টানো (turned over, বাঁ-ডান বরাবর) = mirror image: বাঁ ↔ ডান বদলায়, উপর-নিচ একই থাকে; "\\" তির্যক "/" হয়ে যায়।',
      'কেন কাজ করে: ঘোরানো/উল্টানো শিটের আকার বদলায় না, শুধু প্রতিটি রেখার অবস্থান নির্দিষ্ট নিয়মে সরে — তাই একটা অনন্য রেখার নতুন জায়গা বের করলেই ঠিক অপশন ধরা পড়ে।',
      'উল্টো প্রশ্ন: (X) + ? = (Y) হলে, (Y) − (X)-এর সব রেখা "?"-তে থাকতেই হবে, আর (Y)-তে নেই এমন কোনো রেখা "?"-তে থাকতে পারবে না।',
    ],
    table: [['কোথায় ছিল', '90° ↻ পরে', '180° পরে', 'উল্টানোর পরে'], ['উপর-বাঁ', 'উপর-ডান', 'নিচ-ডান', 'উপর-ডান'], ['উপর-ডান', 'নিচ-ডান', 'নিচ-বাঁ', 'উপর-বাঁ'], ['নিচ-ডান', 'নিচ-বাঁ', 'উপর-বাঁ', 'নিচ-বাঁ'], ['নিচ-বাঁ', 'উপর-বাঁ', 'উপর-ডান', 'নিচ-ডান']],
    fig: FIG_ROT,
    exs: [
      { q: 'শিট (Y)-এর উপর-বাঁ ঘরে "\\" তির্যক আছে। (Y)-কে 90° ঘড়ির কাঁটার দিকে ঘোরালে সেটা কোথায় ও কেমন হবে?', steps: ['উপর-বাঁ ঘর → উপর-ডান ঘর', 'রেখার দিকও 90° ঘোরে: "\\" → "/"', 'তাই উপর-ডান ঘরে "/" তির্যক', 'অপশনে এটা না থাকলে সেটা বাদ'] },
      { q: '(X)-এ 3টি রেখা, (Y)-তে 5টি রেখা (X-এর 3টি সহ)। (X)-এর উপর কোন শিট রাখলে (Y) হবে?', steps: ['(Y) − (X) = 2টি নতুন রেখা → উত্তর-শিটে এ দুটি থাকতেই হবে', '(Y)-তে নেই এমন রেখা উত্তর-শিটে থাকলে বাদ', '(X)-এর রেখাও উত্তর-শিটে থাকতে পারে (একই জায়গায় পড়ে, ক্ষতি নেই)'] },
    ],
    drill: ['overlayrot', 'overlayinv'],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3,
    points: [
      'টুকরো-প্রশ্নে প্রথম 10 সেকেন্ড: শুধু ক্ষেত্রফল যোগ — সাধারণত 2–3টি অপশন সাথে সাথে বাদ।',
      'বাকি অপশনে সবচেয়ে বড় টুকরো আগে বসাও, তারপর ফাঁকা জায়গার আকার দেখে বাকিটা — "puzzle from the biggest piece"।',
      'অদ্ভুত টুকরো (খাঁজওয়ালা, L-আকার) যে অপশনে নেই অথচ ক্ষেত্রফল মেলাতে সেটা লাগবেই — এমন যুক্তিতেও অপশন কাটা যায়।',
      'চিত্র-বিশ্লেষণে: টুকরো সংখ্যা গোনো → ক্ষেত্রফলের তালিকা মেলাও → একটা অনন্য কোণ খোঁজো।',
      'স্বচ্ছ শিটে: প্রতিটি শিট থেকে একটা অনন্য রেখা "চিহ্নিত" রাখো; ঘোরানো শিটে শুধু সেই রেখার নতুন জায়গা বের করো।',
      'কেন কাজ করে: প্রতিটি পরীক্ষা (ক্ষেত্রফল, টুকরো সংখ্যা, অনন্য রেখা) একটা "অবশ্যই সত্য" শর্ত — যে অপশন এটা ভাঙে সে কখনো সঠিক হতে পারে না, তাই পুরো ছবি মেলানোর আগেই বাদ।',
    ],
    exs: [{ q: '6টি টুকরো (8, 4.5, 4, 4.5, 3, 3 ঘর) থেকে 4টি দিয়ে 4 × 4 বর্গ: অপশন (P,Q,R,S), (Q,R,S,T), (Q,R,T,U), (P,Q,T,U)। ক্ষেত্রফল দিয়ে ছাঁটো।', steps: ['লক্ষ্য 16', 'P,Q,R,S = 8 + 4.5 + 4 + 4.5 = 21 → বাদ', 'Q,R,T,U = 4.5 + 4 + 3 + 3 = 14.5 → বাদ; P,Q,T,U = 18.5 → বাদ', 'Q,R,S,T = 16 → শুধু এটাই যাচাই করতে হবে'] }],
    drill: ['sq4', 'jointri', 'overlayrot'],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'টুকরো জোড়া লাগানো মানে ঘোরানো (ও দরকারে উল্টানো) আর সরানো — কাটা, প্রসারিত বা ভাঁজ নয়; তাই ক্ষেত্রফল, ধারের দৈর্ঘ্য, কোণ সব অপরিবর্তিত।',
    'Area conservation: লক্ষ্য-আকারের ক্ষেত্রফল = বেছে নেওয়া টুকরোগুলোর ক্ষেত্রফলের যোগফল — এটি না মিললে উত্তর অসম্ভব।',
    'ক্ষেত্রফল মেলা জরুরি কিন্তু যথেষ্ট নয়: কোণ ও ধারও মিলতে হবে (লক্ষ্যের প্রতিটি কোণ টুকরোর কোণ দিয়ে ভরতে হবে)।',
    'একটি বিন্দুর চারপাশে কোণের যোগ: ভিতরে 360°, সোজা বাহুর উপর 180°; 45° + 45° = 90° দিয়ে বর্গের কোণ ভরে।',
    'চিত্রের "অংশ" = রেখা দিয়ে ঘেরা যেকোনো অংশ — একক টুকরো বা পাশাপাশি টুকরোর জোড়।',
    'দুটি ভাগ-করা চিত্র এক হতে হলে টুকরো সংখ্যা, ক্ষেত্রফলের তালিকা ও প্রতিটি টুকরোর আকার মিলতে হবে।',
    'স্বচ্ছ শিট একসাথে রাখলে ফল = সব রেখার যোগ (union); উপরের শিট নিচের কিছু ঢাকে না।',
    'ঘোরানো শিট: প্রতিটি রেখা কেন্দ্রের চারদিকে একই কোণে সরে; উল্টানো শিট = বাঁ-ডান mirror।',
    '(X) + ? = (Y) হলে ? -তে (Y) − (X) অবশ্যই থাকবে এবং (Y)-এর বাইরের কিছু থাকবে না।',
  ],
  patterns: [
    P('5টি টুকরো থেকে 3টি দিয়ে বর্গ', 'দেখলেই বুঝবে: A–E টুকরো, অপশনে "ABC, ABD …"।', ['প্রতিটি টুকরোর ক্ষেত্রফল লেখো', 'যোগফল ≠ বর্গের ক্ষেত্রফল → বাদ', 'বাকিগুলোয় বড় টুকরো আগে বসিয়ে যাচাই'], { q: 'টুকরো 2, 3, 4, 1.5, 2 (A–E); 3 × 3 বর্গের জন্য অপশন ABC, ABE, BCE, ACD — কোনটি সম্ভাব্য?', steps: ['লক্ষ্য 9', 'ABC = 9 ✓, ABE = 7, BCE = 9 ✓, ACD = 7.5', 'ABC ও BCE-কে আকার দিয়ে যাচাই করতে হবে'] }, ['sq3'], 'Sum of areas = side²', 'ক্ষেত্রফল মিললেই উত্তর ধরে নেওয়া।'),
    P('4টি টুকরো থেকে 2টি দিয়ে বর্গ', 'দেখলেই বুঝবে: চারটি টুকরো, অপশনে জোড়া।', ['দুটি টুকরোর যোগফল = বর্গের ক্ষেত্রফল', 'একটির খাঁজে অন্যটি বসে কিনা দেখো'], { q: '3 × 3 বর্গের জন্য টুকরো 6, 2, 3, 1.5 — কোন জোড়া?', steps: ['6 + 3 = 9 ✓', 'অন্য কোনো জোড়ার যোগ 9 নয়', 'উত্তর 6 ও 3-এর টুকরো (আকার যাচাই করে)'] }, ['sq2']),
    P('6টি থেকে 4টি দিয়ে বড় বর্গ', 'দেখলেই বুঝবে: A–F, অপশনে চারটি করে অক্ষর।', ['ক্ষেত্রফল দিয়ে ছাঁটো', 'বর্গের চার কোণে কোন টুকরোর 90° কোণ বসবে ঠিক করো', 'মাঝের ফাঁক বাকি টুকরো দিয়ে ভরো'], { q: '4 × 4 বর্গ, টুকরো 8, 4.5, 4, 4.5, 3, 3', steps: ['লক্ষ্য 16', 'যে চারটির যোগফল 16 শুধু সেগুলো (যেমন 4.5 + 4 + 4.5 + 3)', 'তারপর আকার মিলিয়ে চূড়ান্ত'] }, ['sq4']),
    P('ত্রিভুজ গঠন', 'দেখলেই বুঝবে: "form a triangle"।', ['ক্ষেত্রফল = ½ × ভূমি × উচ্চতা', 'দুই 45° কোণে 45° কোণওয়ালা টুকরো লাগবে', 'অতিভুজ বরাবর তির্যক ধারগুলো এক সরলরেখায়'], { q: 'বাহু 4-এর সমকোণী সমদ্বিবাহু ত্রিভুজ; টুকরো 2, 2, 4 (দুটি ছোট ত্রিভুজ ও সামান্তরিক)', steps: ['লক্ষ্য 8 = 2 + 2 + 4 ✓', 'ছোট ত্রিভুজ দুটি দুই কোণে', 'সামান্তরিক মাঝের তির্যক ফাঁকে'] }, ['tri3']),
    P('আয়তক্ষেত্র গঠন', 'দেখলেই বুঝবে: "form a rectangle"।', ['ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ', 'লম্বা সোজা ধারওয়ালা টুকরো দৈর্ঘ্য বরাবর'], { q: '4 × 2 আয়ত; টুকরো 2, 2, 3, 1, 4', steps: ['লক্ষ্য 8', '4 + 2 + 2 = 8 বা 4 + 3 + 1 = 8', 'দুটোই আকার দিয়ে যাচাই — যেটায় ফাঁক থাকে বাদ'] }, ['rect3']),
    P('ক্ষেত্রফল সমান কিন্তু আকার মেলে না (ফাঁদ অপশন)', 'দেখলেই বুঝবে: দুই বা তার বেশি অপশনের ক্ষেত্রফল লক্ষ্যের সমান।', ['বড় টুকরো বসাও', 'ফাঁকা অংশের আকার আঁকো', 'কোন টুকরো সেখানে হুবহু বসে দেখো'], { q: 'দুটি অপশনেরই যোগফল 9; একটিতে 2 × 1 আয়ত আছে যেখানে তির্যক ফাঁক ভরতে হবে', steps: ['তির্যক ফাঁক সোজা-ধারের আয়ত দিয়ে ভরে না', 'সেই অপশন বাদ', 'অন্যটি উত্তর'] }, ['sq3', 'sq4'], undefined, 'শুধু ক্ষেত্রফল দেখে উত্তর দেওয়া।'),
    P('টুকরো জুড়ে কোন চিত্র (shape construction)', 'দেখলেই বুঝবে: টুকরো উপরে, অপশনে ভাগ-রেখাসহ সম্পূর্ণ চিত্র।', ['অপশনে টুকরো সংখ্যা গোনো', 'প্রতিটি ভাগের ক্ষেত্রফল মেলাও', 'অনন্য আকারের টুকরো খোঁজো'], { q: 'টুকরো 2, 3, 4; অপশনে ভাগ (3, 6), (1.5, 2, 2.5, 3), (2, 2.5, 4.5), (2, 3, 4)', steps: ['প্রথম দুটি টুকরো সংখ্যায় ভুল', 'তৃতীয়টির ক্ষেত্রফল তালিকা ভুল', 'চতুর্থটি উত্তর'] }, ['join', 'jointri']),
    P('কোন টুকরো-গুচ্ছ চিত্রটি তৈরি করে', 'দেখলেই বুঝবে: একটি সম্পূর্ণ চিত্র, অপশনে টুকরোর সেট।', ['চিত্রের ক্ষেত্রফল', 'প্রতিটি সেটের যোগফল', 'মেলা সেটে কোণ মেলাও'], { q: '4 × 4 বর্গ (16); সেট (3, 6, 8), (4, 5, 8), (3, 4.5, 8), (3, 5, 8)', steps: ['যোগফল 17, 17, 15.5, 16', 'শুধু শেষটি 16', 'উত্তর (3, 5, 8)'] }, ['pieceset']),
    P('কোনটি চিত্রের অংশ নয়', 'দেখলেই বুঝবে: "is not a part of the given figure"।', ['চিত্রের প্রতিটি টুকরো ও পাশাপাশি টুকরোর জোড় চিহ্নিত করো', 'অপশন ঘুরিয়ে মেলাও', 'যেটা কোথাও মেলে না সেটাই উত্তর'], { q: 'বর্গ তিন টুকরোয় (4.5, 2, 2.5); অপশনে 4.5, 2.5, 2 ও 3 ক্ষেত্রফলের টুকরো', steps: ['4.5, 2.5, 2 — তিনটিই চিত্রের টুকরো', '3: কোনো টুকরো বা জোড়ের ক্ষেত্রফল 3 নয় (জোড়: 6.5, 7, 4.5)', 'উত্তর 3-এর টুকরো'] }, ['notpart'], undefined, 'পাশাপাশি দুই টুকরোর জোড়কেও "অংশ" ধরা হয় — ভুলে যেও না।'),
    P('কোনটি চিত্রের অংশ', 'দেখলেই বুঝবে: "which is a part of the figure"।', ['প্রতিটি অপশনের ক্ষেত্রফল চিত্রের টুকরোর তালিকায় আছে কিনা দেখো', 'আকার ঘুরিয়ে মেলাও'], { q: 'চিত্রের টুকরো 2.25, 2.75, 3; অপশন 1.5, 2.5, 4, 3', steps: ['শুধু 3 তালিকায় আছে', 'আকার মিলিয়ে নিশ্চিত', 'উত্তর 3-এর টুকরো'] }, ['ispart']),
    P('দুটি স্বচ্ছ শিট একসাথে', 'দেখলেই বুঝবে: "transparent sheets placed one over another"।', ['ফল = দুই শিটের রেখার union', 'প্রতিটি শিটের অনন্য রেখা অপশনে খোঁজো', 'বাড়তি রেখাওয়ালা অপশন বাদ'], { q: '(X)-এ 2টি রেখা ও dot, (Y)-তে 2টি রেখা ও বৃত্ত', steps: ['মিলিত: 4টি রেখা + dot + বৃত্ত', 'যে অপশনে বৃত্ত নেই → বাদ', 'যে অপশনে (Y)-এর তির্যক উল্টো দিকে → বাদ'] }, ['overlay2']),
    P('তিনটি শিট একসাথে', 'দেখলেই বুঝবে: (X), (Y), (Z) তিনটি স্বচ্ছ শিট।', ['তিনটির রেখা যোগ', 'একই জায়গার রেখা একবার', 'অনন্য রেখা দিয়ে অপশন ছাঁটো'], { q: 'তিন শিটে মোট 8টি রেখা, যার 1টি দুই শিটে একই জায়গায়', steps: ['মিলিত চিত্রে 7টি রেখা দেখা যাবে', '7টির কম বা বেশি রেখার অপশন বাদ'] }, ['overlay3']),
    P('শিট ঘুরিয়ে তারপর বসানো', 'দেখলেই বুঝবে: "rotated 90° clockwise and placed on"।', ['আগে শুধু ঘোরানো শিটটি ঘোরাও (কোণ: উপর-বাঁ → উপর-ডান …)', 'তারপর union', 'ভুল দিকে ঘোরানো অপশন বাদ'], { q: '(Y)-এর উপর-বাঁ ঘরে "\\" — 90° ↻ ঘুরিয়ে (X)-এর উপর', steps: ['"\\" যায় উপর-ডান ঘরে, হয়ে যায় "/"', 'যে অপশনে উপর-ডানে "/" নেই → বাদ'] }, ['overlayrot'], '90° clockwise: top → right → bottom → left → top'),
    P('শিট উল্টে (turned over) বসানো', 'দেখলেই বুঝবে: "the sheet is turned over / flipped"।', ['উল্টানো = বাঁ-ডান mirror', '"\\" ↔ "/"', 'তারপর union'], { q: '(Y)-এর বাঁ দিকের খাড়া রেখা — উল্টালে?', steps: ['ডান দিকে চলে যায়', 'উপর-নিচ একই থাকে'] }, ['overlayrot'], undefined, 'উল্টানোকে 180° ঘোরানোর সাথে গুলিয়ে ফেলা — 180°-তে উপর-নিচও বদলায়।'),
    P('কোন শিট বসালে (X) থেকে (Y) হয়', 'দেখলেই বুঝবে: (X) ও ফল (Y) দেওয়া, মাঝের শিট খুঁজতে হবে।', ['(Y) − (X) = দরকারি রেখা', 'অপশনে সব দরকারি রেখা আছে কিনা', '(Y)-এর বাইরের রেখা থাকলে বাদ'], { q: '(Y)-তে (X)-এর চেয়ে 2টি রেখা বেশি', steps: ['উত্তর-শিটে ঐ 2টি রেখা থাকতেই হবে', 'অন্য রেখা থাকলে সেগুলো (X)-এরই হতে হবে'] }, ['overlayinv']),
    P('বহুভুজ লক্ষ্য (ট্রাপিজিয়াম, সামান্তরিক, অষ্টভুজ)', 'দেখলেই বুঝবে: লক্ষ্য বর্গ/ত্রিভুজ নয়, তির্যক বাহুওয়ালা অন্য আকার।', ['লক্ষ্যের 45° ও 135° কোণগুলো চিহ্নিত করো', '135° কোণ = 90° + 45° — দুটি টুকরোর কোণ মিলে', 'ক্ষেত্রফল + টুকরো সংখ্যা দিয়ে ছাঁটো'], { q: 'ট্রাপিজিয়াম (উপরে 2, নিচে 6, উচ্চতা 2): ক্ষেত্রফল?', steps: ['(2 + 6) ÷ 2 × 2', '= 8 ঘর'] }, ['jointri'], 'Trapezium = (a + b) / 2 × h'),
    P('অপশনের টুকরো সংখ্যা ভুল', 'দেখলেই বুঝবে: অপশনের ভাগ-রেখা বেশি বা কম।', ['ভাগ গোনো — দেওয়া টুকরোর সংখ্যা ≠ ভাগের সংখ্যা → বাদ'], { q: '3টি টুকরো, অপশনে 4 ভাগ', steps: ['4 ≠ 3', 'বাদ'] }, ['join']),
  ],
  mistakes: [
    'ক্ষেত্রফল মিললেই উত্তর ধরে নেওয়া — আকার ও কোণ যাচাই না করা।',
    'টুকরো ঘোরানো যায় ভুলে গিয়ে ঘোরানো টুকরোকে "আলাদা" ভাবা।',
    'চিত্রের "অংশ" খোঁজার সময় পাশাপাশি দুই টুকরোর জোড় বাদ দেওয়া।',
    'তির্যক অর্ধ-ঘরকে পূর্ণ ঘর গোনা (0.5-কে 1 ধরা)।',
    'স্বচ্ছ শিটে উপরের শিট নিচেরটা ঢেকে দেয় ভাবা — আসলে সব রেখা দেখা যায়।',
    '90° ঘড়ির কাঁটার দিক ও উল্টো দিক গুলিয়ে ফেলা।',
    'উল্টানো (mirror) আর 180° ঘোরানোকে এক ভাবা।',
    'ঘোরানোর পর তির্যক রেখার দিক ("\\" → "/") বদলানো ভুলে যাওয়া।',
  ],
  revise: [
    'Target area = sum of chosen pieces\' areas (area conservation)',
    'Square corner 90° = one 90° corner or two 45° corners',
    'Angles round a point = 360°, on a straight edge = 180°',
    'Right isosceles triangle (legs a): area = a² / 2',
    'Half square cut on a diagonal = 0.5 unit',
    'Order of checks: area → number of pieces → special corner/notch',
    '"Part of figure" includes unions of adjacent pieces',
    'Transparent sheets: result = union of all lines',
    '90° clockwise: top-left → top-right → bottom-right → bottom-left',
    'Turned over (left-right): "\\" becomes "/", top/bottom unchanged',
    '180°: every point goes to the opposite side of the centre',
    '(X) + ? = (Y)  ⇒  ? ⊇ (Y) − (X) and ? ⊆ (Y)',
  ],
};

export { tiles, region };
export default { id: 'construct', icon: '◩', en: 'Construction of Squares & Triangles, Figure Formation', bn: 'বর্গ-ত্রিভুজ গঠন ও চিত্র গঠন', color: '#0f766e', types, lessons, notes, calcs: [] };
