// Counting figures (triangles, squares, rectangles, straight lines).
// Every figure is a list of drawn segments. Counts are found by brute force on the drawing itself:
// all end/intersection points are found, two points are "joined" if one drawn segment contains both,
// a triangle = 3 mutually joined non-collinear points, a rectangle = 4 joined points with right angles.
// Where a formula exists the code checks that formula == brute force.
import { ri, pick, shuffle, svgWrap, label, r1 } from '../kit.js';
import { mk } from '../../util.js';

function seeded(seed, fn) {
  const R = Math.random;
  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { return fn(); } finally { Math.random = R; }
}

// ---------- geometry engine ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const distSeg = (p, A, B) => { const d = sub(B, A), t = Math.max(0, Math.min(1, dot(sub(p, A), d) / dot(d, d))); return dist(p, [A[0] + d[0] * t, A[1] + d[1] * t]); };
function analyze(segs) {
  const P = [];
  const addP = (p) => { let i = P.findIndex((q) => dist(p, q) < 0.6); if (i < 0) { P.push(p); i = P.length - 1; } return i; };
  segs.forEach(([a, b]) => { addP(a); addP(b); });
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const [a, b] = segs[i], [c, d] = segs[j], r = sub(b, a), s = sub(d, c), den = cross(r, s);
    if (Math.abs(den) < 1e-9) continue;
    const t = cross(sub(c, a), s) / den, u = cross(sub(c, a), r) / den;
    if (t > -1e-6 && t < 1 + 1e-6 && u > -1e-6 && u < 1 + 1e-6) addP([a[0] + t * r[0], a[1] + t * r[1]]);
  }
  const on = P.map((p) => segs.map((s, k) => (distSeg(p, s[0], s[1]) < 0.35 ? k : -1)).filter((k) => k >= 0));
  const n = P.length, J = Array.from({ length: n }, () => new Array(n).fill(false));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (on[i].some((k) => on[j].includes(k))) J[i][j] = J[j][i] = true;
  return { P, J, n };
}
const triArea = (a, b, c) => Math.abs(cross(sub(b, a), sub(c, a))) / 2;
function triangles(segs) {
  const { P, J, n } = analyze(segs), out = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (J[i][j]) for (let k = j + 1; k < n; k++) if (J[i][k] && J[j][k] && triArea(P[i], P[j], P[k]) > 1) out.push([P[i], P[j], P[k]]);
  return out;
}
function rects(segs) { // all rectangles (any orientation) whose 4 sides are drawn; returns {rect, sq}
  const { P, J, n } = analyze(segs), seen = new Set(), R = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (J[i][j]) for (let k = i + 1; k < n; k++) if (J[j][k]) {
    const u = sub(P[i], P[j]), v = sub(P[k], P[j]);
    if (Math.abs(dot(u, v)) > 0.01 * Math.hypot(...u) * Math.hypot(...v)) continue;
    const q = [P[i][0] + v[0], P[i][1] + v[1]], l = P.findIndex((p) => dist(p, q) < 0.6);
    if (l < 0 || !J[k][l] || !J[l][i]) continue;
    const key = [i, j, k, l].sort((a, b) => a - b).join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    R.push({ pts: [P[i], P[j], P[k], P[l]], sq: Math.abs(Math.hypot(...u) - Math.hypot(...v)) < 0.6, area: Math.hypot(...u) * Math.hypot(...v) });
  }
  return R;
}
function lineCount(segs) { // maximal straight lines
  const groups = [];
  for (const [a, b] of segs) {
    let d = sub(b, a); const L = Math.hypot(...d); d = [d[0] / L, d[1] / L];
    if (d[0] < -1e-9 || (Math.abs(d[0]) < 1e-9 && d[1] < 0)) d = [-d[0], -d[1]];
    const off = cross(d, a);
    let g = groups.find((x) => Math.abs(x.d[0] - d[0]) < 1e-6 && Math.abs(x.d[1] - d[1]) < 1e-6 && Math.abs(x.off - off) < 0.3);
    if (!g) { g = { d, off, iv: [] }; groups.push(g); }
    const ta = dot(a, d), tb = dot(b, d);
    g.iv.push([Math.min(ta, tb), Math.max(ta, tb)]);
  }
  let cnt = 0;
  const byDir = new Map(); // direction (angle in degrees, 0..179) → number of lines
  for (const g of groups) {
    g.iv.sort((x, y) => x[0] - y[0]);
    let end = -Infinity, c = 0;
    for (const [s, e] of g.iv) { if (s > end + 0.3) c++; end = Math.max(end, e); }
    cnt += c;
    const ang = (Math.round((Math.atan2(g.d[1], g.d[0]) * 180) / Math.PI) + 180) % 180;
    byDir.set(ang, (byDir.get(ang) || 0) + c);
  }
  lineCount.dirs = [...byDir.entries()].sort((a, b) => a[0] - b[0]);
  return cnt;
}
const dirName = (ang) => (ang === 0 ? 'আড়াআড়ি (—)' : ang === 90 ? 'খাড়া (|)' : ang < 90 ? `তেরছা ↘ (${ang}°)` : `তেরছা ↗ (${180 - ang}°)`);
// ---------- region (face) engine: the "ঘর-গোনা" method ----------
// The drawn lines cut the figure into small regions (faces). Every triangle is a union of some of them,
// so triangles are grouped by "how many small regions they cover" (T1, T2, T3 …).
// Faces are found by rasterising the lines and flood-filling; the count is cross-checked with
// Euler's formula F = E − V + 1 (connected drawing). If the check fails, null is returned.
function regionReps(segs) {
  const { P } = analyze(segs);
  const keys = new Set(), used = new Set();
  for (const [a, b] of segs) {
    const d = sub(b, a), L2 = dot(d, d);
    const on = P.map((p, i) => [i, dot(sub(p, a), d) / L2]).filter(([i]) => distSeg(P[i], a, b) < 0.35).sort((x, y) => x[1] - y[1]);
    for (let k = 0; k + 1 < on.length; k++) { const i = on[k][0], j = on[k + 1][0]; keys.add(Math.min(i, j) + ',' + Math.max(i, j)); used.add(i); used.add(j); }
  }
  const want = keys.size - used.size + 1;
  const S = 0.5, N = 201, wall = new Uint8Array(N * N), lab = new Int32Array(N * N).fill(-1);
  for (const [a, b] of segs) {
    const steps = Math.ceil(dist(a, b) / 0.15);
    for (let s = 0; s <= steps; s++) {
      const p = lerp(a, b, s / steps), gx = Math.round(p[0] / S), gy = Math.round(p[1] / S);
      for (let y = gy - 1; y <= gy + 1; y++) for (let x = gx - 1; x <= gx + 1; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        if (Math.hypot(x * S - p[0], y * S - p[1]) < 0.45) wall[y * N + x] = 1;
      }
    }
  }
  const reps = [], st = new Int32Array(N * N);
  let id = 0;
  for (let s = 0; s < N * N; s++) {
    if (wall[s] || lab[s] >= 0) continue;
    let top = 0, size = 0, border = false;
    st[top++] = s; lab[s] = id;
    while (top) {
      const c = st[--top], x = c % N, y = (c - x) / N; size++;
      if (x === 0 || y === 0 || x === N - 1 || y === N - 1) { border = true; }
      if (x + 1 < N && !wall[c + 1] && lab[c + 1] < 0) { lab[c + 1] = id; st[top++] = c + 1; }
      if (x > 0 && !wall[c - 1] && lab[c - 1] < 0) { lab[c - 1] = id; st[top++] = c - 1; }
      if (y + 1 < N && !wall[c + N] && lab[c + N] < 0) { lab[c + N] = id; st[top++] = c + N; }
      if (y > 0 && !wall[c - N] && lab[c - N] < 0) { lab[c - N] = id; st[top++] = c - N; }
    }
    if (!border && size >= 16) reps.push([(s % N) * S, Math.floor(s / N) * S]);
    id++;
  }
  return reps.length === want ? reps : null;
}
const inTri = (p, a, b, c) => { const d1 = cross(sub(b, a), sub(p, a)), d2 = cross(sub(c, b), sub(p, b)), d3 = cross(sub(a, c), sub(p, c)); return (d1 > 0 && d2 > 0 && d3 > 0) || (d1 < 0 && d2 < 0 && d3 < 0); };
// letters for every corner/intersection, in reading order (top → bottom, left → right)
function namePoints(segs) {
  const { P } = analyze(segs);
  if (P.length > 26) return null;
  const order = P.map((p, i) => i).sort((i, j) => (Math.abs(P[i][1] - P[j][1]) > 1 ? P[i][1] - P[j][1] : P[i][0] - P[j][0]));
  const nm = new Array(P.length);
  order.forEach((i, k) => { nm[i] = String.fromCharCode(65 + k); });
  return { P, nm, nameOf: (p) => nm[P.findIndex((q) => dist(q, p) < 0.6)] };
}
function labelPos(P) {
  const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length;
  return P.map((p) => {
    const m = MAP(p); let dx = p[0] - cx, dy = p[1] - cy; const L = Math.hypot(dx, dy);
    if (L < 2) { dx = 0.7; dy = -0.7; } else { dx /= L; dy /= L; }
    return [Math.max(10, Math.min(190, m[0] + dx * 9)), Math.max(12, Math.min(192, m[1] + dy * 9 + 4))];
  });
}
const labelsClash = (pos) => pos.some((a, i) => pos.some((b, j) => j > i && Math.abs(a[0] - b[0]) < 10 && Math.abs(a[1] - b[1]) < 10));
const labelSvg = (P, nm) => labelPos(P).map(([x, y], i) => label(r1(x), r1(y), nm[i], { size: 11, accent: true })).join('');
// Region-wise breakdown of a list of triangles. Returns {groups: [[k, [tri…]]…], F} or null.
function byRegions(segs, tr) {
  const reps = regionReps(segs);
  if (!reps) return null;
  const m = new Map();
  for (const t of tr) { const k = reps.filter((p) => inTri(p, ...t)).length; if (!k) return null; if (!m.has(k)) m.set(k, []); m.get(k).push(t); }
  return { groups: [...m.entries()].sort((a, b) => a[0] - b[0]), F: reps.length };
}
// Full worked solution (q.explain) + short region line for steps + labelled figure.
function triSolution(segs, tr, T, extra = []) {
  const R = byRegions(segs, tr);
  let N = namePoints(segs);
  if (N && labelsClash(labelPos(N.P))) N = null; // too crowded to letter every point clearly
  const nmT = (t) => (N ? t.map(N.nameOf).sort().join('') : '');
  const ex = [];
  let short;
  if (R) {
    const maxK = R.groups[R.groups.length - 1][0];
    ex.push(`পদ্ধতি — ঘর-গোনা (region) পদ্ধতি: রেখাগুলো ছবিটাকে ${R.F}টি ছোট ঘরে ভাগ করেছে। প্রতিটি ত্রিভুজ এক বা একাধিক পাশাপাশি ঘর জুড়ে তৈরি। তাই Total = T1 + T2 + T3 + … (Tk = ঠিক k টি ঘর জুড়ে তৈরি ত্রিভুজ)।`);
    ex.push(N ? 'ধাপ 1: ছবির প্রতিটি কোণা ও ছেদবিন্দুর নাম দেওয়া আছে (A, B, C …) — ত্রিভুজের নাম তিনটি শীর্ষের অক্ষর দিয়ে লেখা হবে।' : 'ধাপ 1: বিন্দু অনেক বেশি, তাই ঘরের সংখ্যা ধরে দল বানিয়ে গোনো (সবচেয়ে ছোট ঘর থেকে শুরু)।');
    for (let k = 1; k <= maxK; k++) {
      const l = R.groups.find((g) => g[0] === k)?.[1] || [];
      if (!l.length) { if (k <= 4) ex.push(`T${k} (${k}টি ঘর জুড়ে): 0টি — ${k}টি ঘর মিলে কোনো ত্রিভুজ হয় না (চতুর্ভুজ বা অন্য আকার হয়)।`); continue; }
      const names = N ? l.map(nmT) : [];
      ex.push(`T${k} (${k}টি ঘর জুড়ে): ${l.length}টি${N ? ` → ${names.slice(0, 16).join(', ')}${names.length > 16 ? ', …' : ''}` : ''}।`);
    }
    const parts = R.groups.map(([, l]) => l.length);
    ex.push(`যোগ করো: ${parts.join(' + ')} = ${T}।`);
    short = `ঘর ধরে গোনা: ${R.groups.map(([k, l]) => `T${k} = ${l.length}`).join(', ')} → ${parts.join(' + ')} = ${T}।`;
  } else {
    const cl = sizeClasses(tr.map((t) => triArea(...t)));
    ex.push('পদ্ধতি — সাইজ ধরে গোনা: সবচেয়ে ছোট ত্রিভুজ আগে, তারপর তার 2 গুণ, 3 গুণ … ক্ষেত্রফলের ত্রিভুজ — প্রতিটি দল আলাদা করে গুনে যোগ করো।');
    ex.push(`সাইজ অনুযায়ী (ক্ষেত্রফল): ${fmtClasses(cl)}।`);
    ex.push(`যোগ করো: ${cl.map(([, c]) => c).join(' + ')} = ${T}।`);
    short = `সাইজ অনুযায়ী (ক্ষেত্রফল): ${fmtClasses(cl)}।`;
  }
  ex.push(...extra);
  ex.push('কেন কাজ করে: প্রতিটি ত্রিভুজের ভেতরে নির্দিষ্ট সংখ্যক ছোট ঘর থাকে, তাই প্রতিটি ত্রিভুজ ঠিক একটা দলে পড়ে — কোনোটা দুবার গোনা হয় না, বাদও পড়ে না।');
  ex.push('যাচাই: ত্রিভুজের তিন বাহুই আঁকা রেখার ওপর থাকতে হবে, আর দুটো ঘর জুড়লে মাঝের সীমারেখা সোজা হলে তবেই নতুন বাহু তৈরি হয় — সন্দেহ হলে অক্ষর ধরে মিলিয়ে নাও।');
  ex.push(`উত্তর: ${T}`);
  return { explain: ex, short, labels: N ? labelSvg(N.P, N.nm) : '' };
}
// size-wise breakdown (systematic counting by area classes)
function sizeClasses(areas) {
  const s = Math.min(...areas), m = new Map();
  for (const a of areas) { const k = Math.round((a / s) * 4) / 4; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((x, y) => x[0] - y[0]);
}
const fmtClasses = (cl) => {
  const show = cl.slice(0, 4).map(([k, c]) => `${k === 1 ? 'সবচেয়ে ছোট' : `${k}×`}: ${c}টি`);
  const rest = cl.slice(4).reduce((s, [, c]) => s + c, 0);
  return show.join(', ') + (rest ? `, আরও বড়গুলো: ${rest}টি` : '');
};

// ---------- drawing ----------
const MAP = (p) => [12 + 1.76 * p[0], 12 + 1.76 * p[1]];
const drawSegs = (segs) => segs.map(([a, b]) => { const A = MAP(a), B = MAP(b); return `<line x1="${r1(A[0])}" y1="${r1(A[1])}" x2="${r1(B[0])}" y2="${r1(B[1])}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`; }).join('');
const figOf = (segs, aria) => svgWrap(drawSegs(segs), aria, 200, 200);
const rotP = (p, deg) => { const a = (deg * Math.PI) / 180, x = p[0] - 50, y = p[1] - 50; return [50 + x * Math.cos(a) - y * Math.sin(a), 50 + x * Math.sin(a) + y * Math.cos(a)]; };
const rotS = (segs, deg) => segs.map(([a, b]) => [rotP(a, deg), rotP(b, deg)]);
const ORI = [[0, 'up', 'ওপরের দিকে'], [90, 'right', 'ডান দিকে'], [180, 'down', 'নিচের দিকে'], [270, 'left', 'বাঁ দিকে']];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const C2 = (n) => (n * (n - 1)) / 2;
const poly = (pts) => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
const ngonPts = (n, r, deg = 0) => Array.from({ length: n }, (_, i) => { const a = ((deg + (360 * i) / n - 90) * Math.PI) / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; });
const TPL = [
  (what, d) => ({ en: `How many ${what} are there in the given figure (${d.en})?`, bn: `প্রদত্ত ছবিতে (${d.bn}) মোট কতগুলো ${what === 'triangles' ? 'ত্রিভুজ' : what === 'squares' ? 'বর্গক্ষেত্র' : what === 'rectangles' ? 'আয়তক্ষেত্র' : what === 'straight lines' ? 'সরলরেখা' : 'আয়তক্ষেত্র (বর্গ বাদে)'} আছে?` }),
  (what, d) => ({ en: `Count the number of ${what} in the figure, which shows ${d.en}.`, bn: `ছবিতে ${d.bn} দেখানো আছে। ${what === 'triangles' ? 'ত্রিভুজ' : what === 'squares' ? 'বর্গক্ষেত্র' : what === 'rectangles' ? 'আয়তক্ষেত্র' : what === 'straight lines' ? 'সরলরেখা' : 'বর্গ নয় এমন আয়তক্ষেত্র'}-এর সংখ্যা কত?` }),
  (what, d) => ({ en: `Find the minimum number of ${what} needed to draw the figure: ${d.en}.`.replace('minimum number of triangles needed to draw', 'total number of triangles in').replace('minimum number of squares needed to draw', 'total number of squares in').replace('minimum number of rectangles needed to draw', 'total number of rectangles in').replace('minimum number of non-square rectangles needed to draw', 'number of non-square rectangles in'), bn: `${d.bn} — এই ছবিতে ${what === 'triangles' ? 'ত্রিভুজ' : what === 'squares' ? 'বর্গক্ষেত্র' : what === 'rectangles' ? 'আয়তক্ষেত্র' : what === 'straight lines' ? 'সবচেয়ে কম কতগুলো সরলরেখা দিয়ে আঁকা যায়' : 'বর্গ নয় এমন আয়তক্ষেত্র'}${what === 'straight lines' ? '?' : ' কয়টি?'}` }),
];
function ask(what, d, ans, wrong, steps, trick, segs, sol) {
  const t = pick(TPL)(what, d);
  const q = mk({ en: t.en, bn: t.bn, ans, wrong: wrong.filter((x) => x > 0 && x !== ans), steps, trick });
  q.fig = sol?.labels ? svgWrap(drawSegs(segs) + sol.labels, d.bn, 200, 200) : figOf(segs, d.bn);
  if (sol?.explain) q.explain = sol.explain;
  return q;
}
const check = (a, b, tag) => { if (a !== b) throw new Error(`formula mismatch ${tag}: ${a} vs ${b}`); };

// ---------- figure families ----------
function apexFig(k, m, deg) {
  const A = [50, 8], B = [8, 92], C = [92, 92], segs = poly([A, B, C]);
  for (let i = 1; i <= k; i++) segs.push([A, lerp(B, C, i / (k + 1))]);
  for (let j = 1; j <= m; j++) { const t = j / (m + 1); segs.push([lerp(A, B, t), lerp(A, C, t)]); }
  return rotS(segs, deg);
}
function triGrid(n) {
  const h = 84 * Math.sqrt(3) / 2, A = [50, 50 - h / 2 - 4], B = [8, 50 + h / 2 - 4], C = [92, 50 + h / 2 - 4], segs = poly([A, B, C]);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    segs.push([lerp(A, B, t), lerp(A, C, t)], [lerp(B, A, t), lerp(B, C, t)], [lerp(C, A, t), lerp(C, B, t)]);
  }
  return { segs, A, B, C };
}
function sierp(L) {
  const h = 84 * Math.sqrt(3) / 2, A = [50, 50 - h / 2 - 4], B = [8, 50 + h / 2 - 4], C = [92, 50 + h / 2 - 4], segs = poly([A, B, C]);
  let T = [A, B, C];
  for (let l = 0; l < L; l++) { const m = [lerp(T[0], T[1], 0.5), lerp(T[1], T[2], 0.5), lerp(T[2], T[0], 0.5)]; segs.push(...poly(m)); T = m; }
  return segs;
}
function gridSegs(nx, ny, x0 = 8, y0 = 8, w = 84, h = 84) {
  const segs = [];
  for (let i = 0; i <= nx; i++) segs.push([[x0 + (w * i) / nx, y0], [x0 + (w * i) / nx, y0 + h]]);
  for (let j = 0; j <= ny; j++) segs.push([[x0, y0 + (h * j) / ny], [x0 + w, y0 + (h * j) / ny]]);
  return segs;
}

// ---------- types ----------
function apexQ(withH) {
  const k = withH ? ri(1, 5) : ri(1, 7), m = withH ? ri(1, 3) : 0, [deg, oe, ob] = pick(ORI), segs = apexFig(k, m, deg);
  const n = k + 1, f = ((m + 1) * n * (n + 1)) / 2, tr = triangles(segs), T = tr.length;
  check(f, T, 'apex');
  const d = { en: `a triangle pointing ${oe} with ${k} line${k > 1 ? 's' : ''} from the vertex to the opposite side${m ? ` and ${m} line${m > 1 ? 's' : ''} parallel to that side` : ''}`, bn: `${ob} মুখ করা একটি ত্রিভুজ, শীর্ষ থেকে বিপরীত বাহুতে ${k}টি রেখা${m ? ` এবং সেই বাহুর সমান্তরাল ${m}টি রেখা` : ''}` };
  const base = (n * (n + 1)) / 2;
  const sol = triSolution(segs, tr, T, [
    `সূত্র দিয়ে মিলিয়ে নাও: শীর্ষ থেকে ${k}টি রেখা ভূমিকে n = ${n} ভাগে ভাগ করে, ভূমিতে n + 1 = ${n + 1}টি বিন্দু। প্রতিটি ত্রিভুজ = শীর্ষ + ভূমির 2টি বিন্দু → C(${n + 1}, 2) = n(n + 1)/2 = ${n}×${n + 1}/2 = ${base}।`,
    m ? `ভূমির সমান্তরাল ${m}টি রেখা প্রত্যেকে আরেকটা "ভূমি" — মোট ভূমি m + 1 = ${m + 1}টি; প্রতিটি ভূমিতে ${base}টি → ${base} × ${m + 1} = ${f}।` : `ঘর-গোনার সাথে মিল: শুধু শীর্ষ-রেখা থাকলে T1 = ${n}, T2 = ${n - 1}, … , T${n} = 1 → ${n} + ${n - 1} + … + 1 = n(n + 1)/2 = ${base}।`,
  ]);
  return ask('triangles', d, T, [n * n, base + (m ? 0 : 1), n * (n - 1) / 2 * (m + 1), (m + 1) * n + m, f - (m + 1)], [
    `শীর্ষ থেকে যাওয়া রেখাগুলো বিপরীত বাহুকে n = ${n} ভাগে ভাগ করে (বাহুর ওপর মোট ${n + 1}টি বিন্দু)।`,
    `সূত্র: প্রতিটি ত্রিভুজ = শীর্ষ + ভূমির যেকোনো 2টি বিন্দু → C(${n + 1}, 2) = n(n + 1)/2 = ${n}×${n + 1}/2 = ${base}।`,
    'কেন কাজ করে: শীর্ষটা সব রেখার সাধারণ বিন্দু, তাই ভূমির যেকোনো দুটো বিন্দু বাছলেই দুই বাহু আগে থেকেই আঁকা থাকে; তৃতীয় বাহু ভূমি নিজেই।',
    ...(m ? [`সমান্তরাল ${m}টি রেখাও প্রতিটি একেকটা "ভূমি" → মোট ভূমি ${m + 1}টি; ${base} × ${m + 1} = ${f}।`] : []),
    sol.short,
    `উত্তর: ${T}`,
  ], `সূত্র: n(n + 1)/2 × (ভূমির সংখ্যা), n = ভূমির ভাগ — এখানে n = ${n}।`, segs, sol);
}
function trigridQ() {
  const v = ri(0, 2), [deg, oe, ob] = pick(ORI);
  let segs, d, steps, f = null, n = 0;
  if (v < 2) {
    n = ri(2, 5);
    const g = triGrid(n);
    segs = g.segs;
    if (v === 1) segs.push([g.A, lerp(g.B, g.C, 0.5)]);
    d = { en: `an equilateral triangle pointing ${oe}, each side divided into ${n} equal parts with lines parallel to the sides${v ? ', plus one median' : ''}`, bn: `${ob} মুখ করা সমবাহু ত্রিভুজ, প্রতিটি বাহু ${n} ভাগে ভাগ করে বাহুর সমান্তরাল রেখা টানা${v ? ', সাথে একটি মধ্যমা' : ''}` };
    if (!v) f = Math.floor((n * (n + 2) * (2 * n + 1)) / 8);
  } else {
    const L = ri(1, 4);
    segs = sierp(L);
    d = { en: `a triangle pointing ${oe} whose side mid-points are joined, then the mid-points of the middle triangle are joined, ${L} time${L > 1 ? 's' : ''} in all`, bn: `${ob} মুখ করা ত্রিভুজের বাহুর মধ্যবিন্দু যোগ করা, তারপর মাঝের ত্রিভুজের মধ্যবিন্দু — মোট ${L} বার` };
    f = 4 * L + 1;
  }
  segs = rotS(segs, deg);
  const tr = triangles(segs), T = tr.length;
  if (f != null) check(f, T, 'trigrid');
  const cl = sizeClasses(tr.map((t) => triArea(...t)));
  const up = (k) => ((n - k + 1) * (n - k + 2)) / 2, dn = (k) => (n >= 2 * k ? ((n - 2 * k + 1) * (n - 2 * k + 2)) / 2 : 0);
  const ups = n ? Array.from({ length: n }, (_, i) => up(i + 1)) : [], dns = n ? Array.from({ length: Math.floor(n / 2) }, (_, i) => dn(i + 1)) : [];
  const extra = v === 2
    ? [`সূত্র দিয়ে মিলিয়ে নাও: প্রতিবার মাঝের ত্রিভুজের মধ্যবিন্দু যোগ করলে 4টি নতুন ত্রিভুজ আসে (3টি কোণার ছোট + 1টি উল্টো মাঝের)। শুরুতে 1টি বড় ত্রিভুজ, L = ${(f - 1) / 4} বার → 4L + 1 = ${f}।`]
    : [`সাইজ ধরে মিলিয়ে নাও (n = ${n}): ওপরমুখী সাইজ k-এর ত্রিভুজ = (n − k + 1)(n − k + 2)/2 → ${ups.join(' + ')} = ${ups.reduce((s, x) => s + x, 0)}।`,
      `নিচমুখী (উল্টো) সাইজ k-এর ত্রিভুজ = (n − 2k + 1)(n − 2k + 2)/2, যতক্ষণ n ≥ 2k → ${dns.join(' + ') || '0'} = ${dns.reduce((s, x) => s + x, 0)}।${v ? ' মধ্যমার জন্য আরও কিছু নতুন ত্রিভুজ যোগ হয় — সেগুলো ওপরের ঘর-গোনায় ধরা আছে।' : ` সূত্র [n(n + 2)(2n + 1)/8] = [${n}×${n + 2}×${2 * n + 1}/8] = ${f}।`}`];
  if (v === 0) check(ups.reduce((s, x) => s + x, 0) + dns.reduce((s, x) => s + x, 0), T, 'trigrid-updown');
  const sol = triSolution(segs, tr, T, extra);
  return ask('triangles', d, T, [n ? n * n : T - 2, T - (n || 2), T + 2, cl[0][1]], [
    v === 2 ? 'প্রতিবার মধ্যবিন্দু যোগ করলে 4টি নতুন ত্রিভুজ যোগ হয় (3টি কোণার + 1টি উল্টো মাঝের), আর পুরোনো বড়টা থাকেই।' : `ওপরমুখী ত্রিভুজ: সাইজ k-তে (n − k + 1)(n − k + 2)/2টি → ${ups.join(' + ')}।`,
    v === 2 ? `সূত্র: 4L + 1 = 4 × ${(f - 1) / 4} + 1 = ${f}।` : `উল্টো (নিচমুখী) ত্রিভুজ: সাইজ k-তে (n − 2k + 1)(n − 2k + 2)/2টি (n ≥ 2k হলে) → ${dns.join(' + ') || '0'}।`,
    sol.short,
    'কেন কাজ করে: ওপরমুখী আর নিচমুখী দুই দল আলাদা, আর প্রতি দলে সাইজ ধরে গুনলে একটা ত্রিভুজও দুবার আসে না, বাদও পড়ে না।',
    `উত্তর: ${T}`,
  ], v === 0 ? 'Triangle grid of n: [n(n + 2)(2n + 1)/8] (পূর্ণসংখ্যা অংশ) — n = 2 → 5, 3 → 13, 4 → 27, 5 → 48।' : v === 2 ? 'প্রতিবার মধ্যবিন্দু যোগে +4: 5, 9, 13, 17 …' : 'আগে মধ্যমা ছাড়া গোনো, তারপর মধ্যমা যে নতুন ত্রিভুজ বানায় সেগুলো আলাদা যোগ করো।', segs, sol);
}
function rectdiagQ() {
  const fam = ri(0, 4);
  let segs = [], d;
  const W = pick([84, 84, 70]), H = pick([60, 84]), x0 = 50 - W / 2, y0 = 50 - H / 2;
  const box = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  if (fam === 0 || fam === 1) {
    const a = ri(1, fam ? 4 : 3), b = ri(1, 2), cw = W / a, chh = H / b;
    segs = gridSegs(a, b, x0, y0, W, H);
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
      const p = [x0 + i * cw, y0 + j * chh];
      segs.push([p, [p[0] + cw, p[1] + chh]]);
      if (!fam) segs.push([[p[0] + cw, p[1]], [p[0], p[1] + chh]]);
    }
    d = { en: `a rectangle divided into ${a} × ${b} equal parts with ${fam ? 'one diagonal (same direction)' : 'both diagonals'} drawn in every part`, bn: `একটি আয়তক্ষেত্র ${a} × ${b} সমান ভাগে ভাগ, প্রতিটি ভাগে ${fam ? 'একটি করে কর্ণ (একই দিকে)' : 'দুটি কর্ণই'} আঁকা` };
  } else if (fam === 2) {
    const a = ri(1, 3), b = ri(1, 3);
    segs = [...gridSegs(a, b, x0, y0, W, H), [[x0, y0], [x0 + W, y0 + H]], [[x0 + W, y0], [x0, y0 + H]]];
    d = { en: `a rectangle with both its diagonals and divided into ${a} × ${b} parts by lines parallel to its sides`, bn: `একটি আয়তক্ষেত্রের দুটি কর্ণ আঁকা এবং বাহুর সমান্তরাল রেখায় ${a} × ${b} ভাগে ভাগ করা` };
  } else if (fam === 3) {
    const k = ri(1, 3), vert = Math.random() < 0.5;
    segs = [...box(x0, y0, W, H), [[x0, y0], [x0 + W, y0 + H]], [[x0 + W, y0], [x0, y0 + H]]];
    for (let i = 1; i <= k; i++) segs.push(vert ? [[x0 + (W * i) / (k + 1), y0], [x0 + (W * i) / (k + 1), y0 + H]] : [[x0, y0 + (H * i) / (k + 1)], [x0 + W, y0 + (H * i) / (k + 1)]]);
    d = { en: `a rectangle with both diagonals and ${k} equally spaced ${vert ? 'vertical' : 'horizontal'} line${k > 1 ? 's' : ''}`, bn: `একটি আয়তক্ষেত্রের দুটি কর্ণ এবং সমান দূরত্বে ${k}টি ${vert ? 'খাড়া' : 'আড়াআড়ি'} রেখা` };
  } else {
    const mid = Math.random() < 0.5, dg = Math.random() < 0.7;
    const s = 84, q0 = 8, M = [[50, q0], [q0 + s, 50], [50, q0 + s], [q0, 50]];
    segs = [...box(q0, q0, s, s), ...poly(M)];
    if (dg) segs.push([[q0, q0], [q0 + s, q0 + s]], [[q0 + s, q0], [q0, q0 + s]]);
    if (mid) segs.push([[50, q0], [50, q0 + s]], [[q0, 50], [q0 + s, 50]]);
    d = { en: `a square with its side mid-points joined${dg ? ', both diagonals' : ''}${mid ? ' and both mid-lines' : ''}`, bn: `একটি বর্গের বাহুর মধ্যবিন্দুগুলো যোগ করা${dg ? ', দুটি কর্ণ' : ''}${mid ? ' ও দুটি মাঝরেখা' : ''} আঁকা` };
  }
  const tr = triangles(segs), T = tr.length, cl = sizeClasses(tr.map((t) => triArea(...t)));
  const sol = triSolution(segs, tr, T, ['মনে রাখার ব্লক: দুই কর্ণ আঁকা একটি আয়ত/বর্গ = T1 4টি (কেন্দ্র ছোঁয়া) + T2 4টি (একটি কর্ণ + দুই বাহু) = 8। বড় ছবিকে এমন ব্লকে ভেঙে, তারপর ব্লক জুড়ে তৈরি বড় ত্রিভুজ খোঁজো।']);
  return ask('triangles', d, T, [cl[0][1], T - cl[cl.length - 1][1], T + 4, T - 4, T + 2], [
    'পদ্ধতি — ঘর-গোনা: আগে 1টি ঘরের ত্রিভুজ (ভেতরে কোনো দাগ নেই), তারপর 2টি, 3টি, 4টি পাশাপাশি ঘর জুড়ে তৈরি ত্রিভুজ।',
    sol.short,
    'কেন কাজ করে: প্রতিটি ত্রিভুজের ভেতরে নির্দিষ্ট সংখ্যক ঘর থাকে — ঘরের সংখ্যা ধরে গুনলে দুবার গোনা বা বাদ পড়ার ভয় নেই।',
    'মনে রাখো: দুই কর্ণ আঁকা প্রতিটি আয়ত = 4টি 1-ঘরের + 4টি 2-ঘরের = 8টি ত্রিভুজ।',
    `উত্তর: ${T}`,
  ], 'দুই কর্ণ আঁকা আয়তক্ষেত্র = 8টি ত্রিভুজ (4 ছোট + 4 অর্ধেক) — বড় ছবিকে এমন ব্লকে ভেঙে গোনো।', segs, sol);
}
const POLY = [
  { k: 'pentagram', en: 'a five-pointed star (pentagram)', bn: 'একটি পাঁচকোণা তারা (pentagram)', segs: () => { const v = ngonPts(5, 44); return [0, 1, 2, 3, 4].map((i) => [v[i], v[(i + 2) % 5]]); }, f: 10 },
  { k: 'pentfull', en: 'a regular pentagon with all its diagonals', bn: 'সব কর্ণসহ একটি সুষম পঞ্চভুজ', segs: () => { const v = ngonPts(5, 44); return [...poly(v), ...[0, 1, 2, 3, 4].map((i) => [v[i], v[(i + 2) % 5]])]; }, f: 35 },
  { k: 'pentone', en: 'a regular pentagon with the diagonals from one vertex', bn: 'একটি সুষম পঞ্চভুজ, একটি শীর্ষ থেকে সব কর্ণ', segs: () => { const v = ngonPts(5, 44); return [...poly(v), [v[0], v[2]], [v[0], v[3]]]; } },
  { k: 'hexagram', en: 'a six-pointed star made of two triangles', bn: 'দুটি ত্রিভুজ দিয়ে তৈরি ছয়কোণা তারা', segs: () => { const v = ngonPts(6, 44); return [...poly([v[0], v[2], v[4]]), ...poly([v[1], v[3], v[5]])]; } },
  { k: 'hexmain', en: 'a regular hexagon with its three long diagonals', bn: 'তিনটি বড় কর্ণসহ একটি সুষম ষড়ভুজ', segs: () => { const v = ngonPts(6, 44); return [...poly(v), [v[0], v[3]], [v[1], v[4]], [v[2], v[5]]]; } },
  { k: 'hexstar', en: 'a regular hexagon with a six-pointed star inside (all short diagonals)', bn: 'একটি সুষম ষড়ভুজ ও তার ভেতরে ছয়কোণা তারা (সব ছোট কর্ণ)', segs: () => { const v = ngonPts(6, 44); return [...poly(v), ...poly([v[0], v[2], v[4]]), ...poly([v[1], v[3], v[5]])]; } },
  { k: 'penthouse', en: 'a square with a triangle on top (house shape) and both diagonals of the square', bn: 'একটি বর্গের ওপর ত্রিভুজ (বাড়ির আকার) ও বর্গের দুটি কর্ণ', segs: () => [...poly([[14, 40], [86, 40], [86, 92], [14, 92]]), [[14, 40], [50, 8]], [[50, 8], [86, 40]], [[14, 40], [86, 92]], [[86, 40], [14, 92]]] },
  { k: 'sqstar', en: 'a square with both diagonals and lines from one corner to the mid-points of the two far sides', bn: 'একটি বর্গের দুটি কর্ণ এবং একটি কোণা থেকে দূরের দুই বাহুর মধ্যবিন্দু পর্যন্ত রেখা', segs: () => [...poly([[8, 8], [92, 8], [92, 92], [8, 92]]), [[8, 8], [92, 92]], [[92, 8], [8, 92]], [[8, 8], [92, 50]], [[8, 8], [50, 92]]] },
];
function polystarQ() {
  const F = pick(POLY), spokes = (F.k === 'hexagram' || F.k === 'hexstar') && Math.random() < 0.4;
  let segs = F.segs();
  if (spokes) segs.push(...ngonPts(6, 44).map((p) => [[50, 50], p]));
  const deg = pick([0, 0, 90, 180]);
  segs = rotS(segs, deg);
  const tr = triangles(segs), T = tr.length;
  if (F.f && !spokes) check(F.f, T, F.k);
  const cl = sizeClasses(tr.map((t) => triArea(...t)));
  const d = { en: F.en + (spokes ? ' and lines from the centre to its six points' : '') + (deg ? ` (turned ${deg}°)` : ''), bn: F.bn + (spokes ? ' এবং কেন্দ্র থেকে ছয় ডগায় রেখা' : '') + (deg ? ` (${deg}° ঘোরানো)` : '') };
  const sol = triSolution(segs, tr, T, ['প্রতিসাম্য দিয়ে যাচাই: প্রতিসম ছবিতে একই রকম ত্রিভুজ ঘুরে ঘুরে আসে — তাই প্রতিটি দলের সংখ্যা সাধারণত 5 (পঞ্চভুজ) বা 6/3/2 (ষড়ভুজ)-এর গুণিতক হয়।']);
  return ask('triangles', d, T, [cl[0][1], T - 5, T + 5, T - 10, 2 * cl[0][1]], [
    F.k === 'pentagram' ? 'পাঁচটি ডগা = 5টি 1-ঘরের ত্রিভুজ; প্রতিটি ডগা + মাঝের পঞ্চভুজের পাশের অংশ মিলে আরও 5টি বড় ত্রিভুজ।' : 'পদ্ধতি — ঘর-গোনা: সব ছেদবিন্দু চিহ্নিত করো (ভেতরের ছেদবিন্দু ভুলবে না), তারপর 1-ঘর, 2-ঘর … ধরে গোনো।',
    sol.short,
    'কেন কাজ করে: প্রতিসম ছবিতে একই সাইজের ত্রিভুজ ঘুরে ঘুরে আসে — একটা খুঁজে পেলে প্রতিসাম্য দিয়ে সংখ্যা গুণ করো (পঞ্চভুজে ×5, ষড়ভুজে ×6 বা ×2)।',
    `উত্তর: ${T}`,
  ], F.k === 'pentfull' ? 'মুখস্থ: পঞ্চভুজ + সব কর্ণ = 35, শুধু তারা = 10।' : 'প্রতিসাম্যের অক্ষ ধরে এক ভাগ গুনে গুণ করো, মাঝখানের (কেন্দ্র ছোঁয়া) ত্রিভুজ আলাদা যোগ করো।', segs, sol);
}
function twocevQ() {
  const a = ri(1, 3), b = ri(1, 3), [deg, oe, ob] = pick(ORI);
  const A = [50, 8], B = [8, 92], C = [92, 92], segs = poly([A, B, C]);
  for (let i = 1; i <= a; i++) segs.push([A, lerp(B, C, i / (a + 1))]);
  for (let j = 1; j <= b; j++) segs.push([B, lerp(A, C, j / (b + 1))]);
  const S = rotS(segs, deg), tr = triangles(S), T = tr.length;
  const onlyA = ((a + 1) * (a + 2)) / 2, onlyB = ((b + 1) * (b + 2)) / 2;
  const d = { en: `a triangle pointing ${oe} with ${a} line${a > 1 ? 's' : ''} from the top vertex and ${b} line${b > 1 ? 's' : ''} from the left base vertex to the opposite sides`, bn: `${ob} মুখ করা ত্রিভুজ, ওপরের শীর্ষ থেকে ${a}টি ও বাঁ ভূমি-শীর্ষ থেকে ${b}টি রেখা বিপরীত বাহুতে` };
  const sol = triSolution(S, tr, T, [`ফাঁদ দেখো: শুধু ওপরের শীর্ষের রেখা ধরলে C(${a + 2}, 2) = ${onlyA}টি, শুধু বাঁ শীর্ষের রেখা ধরলে C(${b + 2}, 2) = ${onlyB}টি — কিন্তু ${onlyA} + ${onlyB} = ${onlyA + onlyB} ভুল, কারণ দুই দলের রেখা ভেতরে কাটাকাটি করে নতুন ত্রিভুজ বানায় (আর বড় ত্রিভুজটা দুবার গোনা হয়)।`]);
  return ask('triangles', d, T, [onlyA + onlyB, onlyA + onlyB - 1, onlyA * onlyB, T + 3, T - 3], [
    `শুধু ওপরের শীর্ষের রেখা ধরলে C(${a + 2}, 2) = ${onlyA}টি, শুধু বাঁ শীর্ষের রেখা ধরলে C(${b + 2}, 2) = ${onlyB}টি (বড় ত্রিভুজটা দুটোতেই আছে)।`,
    'কিন্তু দুই দলের রেখা ভেতরে কাটাকাটি করে নতুন ত্রিভুজ বানায় — তাই সূত্র যোগ না করে ঘর ধরে গোনো।',
    sol.short,
    'কেন কাজ করে: যে তিনটি বিন্দুর প্রতিটি জোড়া একই আঁকা রেখায় আছে, তারাই একটা ত্রিভুজ — ভেতরের ছেদবিন্দু থেকেও এমন জোড়া তৈরি হয়।',
    `উত্তর: ${T}`,
  ], 'শুধু দুই সূত্র যোগ করো না — ভেতরের ছেদবিন্দু থেকে তৈরি ত্রিভুজ যোগ হয়; বড় ছবিতে অক্ষর বসিয়ে গোনো।', S, sol);
}
function sqgridQ(kind) {
  const nx = ri(1, 7), ny = kind === 'sq' ? ri(1, 6) : ri(1, 5);
  if (nx * ny < (kind === 'non' ? 6 : 2)) return sqgridQ(kind);
  const w = nx >= ny ? 84 : (84 * nx) / ny, h = ny >= nx ? 84 : (84 * ny) / nx;
  const segs = gridSegs(nx, ny, 50 - w / 2, 50 - h / 2, w, h);
  const R = rects(segs), S = R.filter((r) => r.sq).length, A = R.length;
  const fs = Array.from({ length: Math.min(nx, ny) }, (_, i) => (nx - i) * (ny - i)), fsum = fs.reduce((s, x) => s + x, 0);
  const fr = C2(nx + 1) * C2(ny + 1);
  check(fsum, S, 'sq'); check(fr, A, 'rect');
  const d = { en: `a grid of ${nx} × ${ny} equal squares`, bn: `${nx} × ${ny} সমান ছোট বর্গের একটি জাল (grid)` };
  const sqLines = fs.map((c, i) => `${i + 1}×${i + 1} বর্গ: (${nx} − ${i + 1} + 1) × (${ny} − ${i + 1} + 1) = ${nx - i} × ${ny - i} = ${c}টি`);
  const sqExplain = [
    `পদ্ধতি — সাইজ ধরে বর্গ (formula): m × n জালে (এখানে m = ${nx} ঘর চওড়া, n = ${ny} ঘর উঁচু) k×k সাইজের বর্গ = (m − k + 1) × (n − k + 1)টি। k = 1 থেকে ছোট দিকটা (${Math.min(nx, ny)}) পর্যন্ত সব যোগ করবো।`,
    `পদগুলো বোঝো: k = বর্গের বাহু কতগুলো ছোট ঘরের সমান; (m − k + 1) = আড়াআড়ি কতগুলো জায়গায় k-চওড়া বর্গ বসানো যায়; (n − k + 1) = খাড়াভাবে কতগুলো জায়গায়।`,
    'কেন কাজ করে: প্রতিটি k×k বর্গকে তার বাঁ-ওপরের কোণা দিয়ে চেনা যায়। ওই কোণা আড়াআড়ি (m − k + 1)টি আর খাড়া (n − k + 1)টি জায়গায় বসতে পারে — দুটো গুণ করলে সব জায়গা, প্রতিটি জায়গা ঠিক একটা বর্গ।',
    ...sqLines.map((l) => l + '।'),
    `যোগ: ${fs.join(' + ')} = ${S}।`,
    nx === ny ? `যাচাই (বর্গ জাল n × n): 1² + 2² + … + n² = n(n + 1)(2n + 1)/6 = ${nx}×${nx + 1}×${2 * nx + 1}/6 = ${S}।` : `যাচাই: ${Math.min(nx, ny) + 1}×${Math.min(nx, ny) + 1} বা বড় বর্গ সম্ভব নয়, কারণ জালের ছোট দিক মাত্র ${Math.min(nx, ny)} ঘর।`,
    `উত্তর: ${S}`,
  ];
  const rectExplain = [
    `পদ্ধতি — রেখা বাছাই (combination): ${nx} × ${ny} জালে খাড়া রেখা ${nx} + 1 = ${nx + 1}টি, আড়াআড়ি রেখা ${ny} + 1 = ${ny + 1}টি (বাইরের বাহু দুটোসহ)।`,
    'মূল কথা: যেকোনো 2টি খাড়া রেখা (বাঁ ও ডান বাহু) আর যেকোনো 2টি আড়াআড়ি রেখা (ওপর ও নিচের বাহু) বাছলেই ঠিক একটা আয়তক্ষেত্র তৈরি হয়।',
    `C(r, 2) = r(r − 1)/2 মানে r টি রেখা থেকে 2টি বাছার উপায়। খাড়া: C(${nx + 1}, 2) = ${nx + 1}×${nx}/2 = ${C2(nx + 1)}; আড়াআড়ি: C(${ny + 1}, 2) = ${ny + 1}×${ny}/2 = ${C2(ny + 1)}।`,
    `সূত্র: Rectangles = C(m + 1, 2) × C(n + 1, 2) = ${C2(nx + 1)} × ${C2(ny + 1)} = ${A}।`,
    'কেন কাজ করে: প্রতিটি আয়তক্ষেত্রের বাঁ-ডান বাহু দুটো খাড়া রেখা আর ওপর-নিচ বাহু দুটো আড়াআড়ি রেখার ওপর — তাই প্রতিটি আয়ত ঠিক একটা "2 খাড়া + 2 আড়াআড়ি" বাছাই, আর প্রতিটি বাছাই একটা আয়ত।',
    `মনে রেখো: বর্গও আয়তক্ষেত্র — তাই এই ${A}-এর মধ্যে ${S}টি বর্গও ধরা আছে।`,
    `উত্তর: ${A}`,
  ];
  if (kind === 'sq') return ask('squares', d, S, [nx * ny, fsum - 1, fr, fs[0] + (fs[1] || 0), fsum + nx], [
    `1×1 বর্গ: ${nx}×${ny} = ${fs[0]}${fs[1] ? `; 2×2: ${nx - 1}×${ny - 1} = ${fs[1]}` : ''}${fs[2] ? `; 3×3: ${fs[2]}` : ''}${fs.length > 3 ? '; …' : ''}।`,
    'কেন কাজ করে: k×k বর্গের বাঁ-ওপরের কোণা (nx − k + 1) × (ny − k + 1) জায়গায় বসতে পারে।',
    `যোগফল = ${fs.join(' + ')} = ${S}।`,
    `উত্তর: ${S}`,
  ], `Squares = Σ (m − k + 1)(n − k + 1); বর্গ জাল n×n হলে 1² + 2² + … + n² = n(n + 1)(2n + 1)/6।`, segs, { explain: sqExplain });
  if (kind === 'rect') return ask('rectangles', d, A, [S, nx * ny, (nx + 1) * (ny + 1), C2(nx) * C2(ny), A - S], [
    `খাড়া রেখা ${nx + 1}টি, আড়াআড়ি রেখা ${ny + 1}টি।`,
    'প্রতিটি আয়তক্ষেত্র = 2টি খাড়া রেখা + 2টি আড়াআড়ি রেখা বেছে নেওয়া।',
    'কেন কাজ করে: যেকোনো দুটো খাড়া আর দুটো আড়াআড়ি রেখা ঠিক একটা আয়তক্ষেত্রের চার বাহু হয় — আর প্রতিটি আয়তক্ষেত্র এভাবেই আসে।',
    `C(${nx + 1}, 2) × C(${ny + 1}, 2) = ${C2(nx + 1)} × ${C2(ny + 1)} = ${A}।`,
    `উত্তর: ${A}`,
  ], 'Rectangles = C(m + 1, 2) × C(n + 1, 2) — বর্গগুলোও আয়তক্ষেত্রের মধ্যে গোনা হয়।', segs, { explain: rectExplain });
  return ask('non-square rectangles', d, A - S, [A, S, A - S + nx * ny, A - S - 1, C2(nx) * C2(ny)], [
    `মোট আয়তক্ষেত্র = C(${nx + 1}, 2) × C(${ny + 1}, 2) = ${A} (বর্গসহ)।`,
    `বর্গ = ${fs.join(' + ')} = ${S}।`,
    'কেন কাজ করে: প্রতিটি বর্গও একটা আয়তক্ষেত্র; তাই "বর্গ নয়" চাইলে মোট থেকে বর্গ বাদ দিতে হয়।',
    `বর্গ নয় এমন আয়তক্ষেত্র = ${A} − ${S} = ${A - S}।`,
    `উত্তর: ${A - S}`,
  ], 'মোট আয়তক্ষেত্র − বর্গ; উত্তরে মোট সংখ্যাটা দেখলে সেটা ফাঁদ।', segs, { explain: [
    'পদ্ধতি — মোট থেকে বাদ: "বর্গ নয় এমন আয়তক্ষেত্র" = (সব আয়তক্ষেত্র) − (বর্গ)। দুটো আলাদা সূত্রে বের করে বিয়োগ করবো।',
    ...rectExplain.slice(0, 4),
    ...sqExplain.slice(3, 3 + fs.length),
    `বর্গের যোগফল = ${fs.join(' + ')} = ${S}।`,
    'কেন কাজ করে: প্রতিটি বর্গেরও চার কোণ সমকোণ, তাই বর্গ আয়তক্ষেত্রের একটা বিশেষ রূপ — আয়তের সূত্র বর্গগুলোকেও গুনে ফেলে, তাই বাদ দিতে হয়।',
    `বর্গ নয় এমন আয়তক্ষেত্র = ${A} − ${S} = ${A - S}।`,
    `উত্তর: ${A - S}`,
  ] });
}
function sqmixedQ() {
  const fam = ri(0, 3);
  let segs, d;
  const box = (x, y, s) => poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]]);
  if (fam === 0) {
    const L = ri(2, 4);
    segs = []; let pts = [[8, 8], [92, 8], [92, 92], [8, 92]];
    for (let l = 0; l < L; l++) { segs.push(...poly(pts)); pts = pts.map((p, i) => lerp(p, pts[(i + 1) % 4], 0.5)); }
    const dg = L === 2 || Math.random() < 0.5;
    if (dg) segs.push([[8, 8], [92, 92]], [[92, 8], [8, 92]]);
    d = { en: `${L} nested squares, each formed by joining the mid-points of the sides of the previous one${dg ? ', with both diagonals of the outer square' : ''}`, bn: `একটার ভেতর একটা ${L}টি বর্গ — প্রতিটি আগেরটার বাহুর মধ্যবিন্দু যোগ করে${dg ? ', সাথে বাইরের বর্গের দুটি কর্ণ' : ''}` };
  } else if (fam === 1) {
    const n = ri(2, 4);
    segs = [...gridSegs(n, n), ...poly([[50, 8], [92, 50], [50, 92], [8, 50]])];
    d = { en: `a ${n} × ${n} grid of squares with a tilted square joining the mid-points of the outer sides`, bn: `${n} × ${n} বর্গের জাল এবং বাইরের বাহুগুলোর মধ্যবিন্দু যোগ করে একটি হেলানো বর্গ` };
  } else if (fam === 2) {
    const n = ri(1, 3);
    segs = gridSegs(n, n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const s = 84 / n, p = [8 + i * s, 8 + j * s]; segs.push([p, [p[0] + s, p[1] + s]], [[p[0] + s, p[1]], [p[0], p[1] + s]]); }
    d = { en: `a ${n} × ${n} grid of squares with both diagonals drawn in every small square`, bn: `${n} × ${n} বর্গের জাল, প্রতিটি ছোট বর্গে দুটি কর্ণ আঁকা` };
  } else {
    const n = ri(2, 4);
    segs = [...gridSegs(n, n), [[8, 8], [92, 92]], [[92, 8], [8, 92]]];
    d = { en: `a ${n} × ${n} grid of squares with the two diagonals of the whole square`, bn: `${n} × ${n} বর্গের জাল এবং পুরো বর্গের দুটি কর্ণ` };
  }
  const R = rects(segs).filter((r) => r.sq), S = R.length;
  const tilted = R.filter((r) => Math.abs(r.pts[0][0] - r.pts[1][0]) > 0.6 && Math.abs(r.pts[0][1] - r.pts[1][1]) > 0.6).length;
  const cl = sizeClasses(R.map((r) => r.area));
  const isT = (r) => Math.abs(r.pts[0][0] - r.pts[1][0]) > 0.6 && Math.abs(r.pts[0][1] - r.pts[1][1]) > 0.6;
  const clS = R.some((r) => !isT(r)) ? sizeClasses(R.filter((r) => !isT(r)).map((r) => r.area)) : [], clT = tilted ? sizeClasses(R.filter(isT).map((r) => r.area)) : [];
  const explain = [
    'পদ্ধতি — দুই দলে ভাগ (straight + tilted): বর্গ দুই রকম — সোজা বর্গ (বাহু খাড়া ও আড়াআড়ি) আর হেলানো বর্গ (বাহু 45° তেরছা, "ডায়মন্ড")। প্রতিটি দল সাইজ ধরে আলাদা গুনে যোগ করবো।',
    'বর্গ চেনার শর্ত: চারটি বাহুই আঁকা রেখার ওপর, চার বাহু সমান, আর প্রতিটি কোণ সমকোণ।',
    `দল 1 — সোজা বর্গ: ${S - tilted}টি${clS.length ? ` (সাইজ অনুযায়ী ${clS.map(([k, c]) => `${k === 1 ? 'সবচেয়ে ছোট' : k + '×'}: ${c}`).join(', ')})` : ''}।`,
    `দল 2 — হেলানো বর্গ: ${tilted}টি${clT.length ? ` (সাইজ অনুযায়ী ${clT.map(([k, c]) => `${k === 1 ? 'সবচেয়ে ছোট' : k + '×'}: ${c}`).join(', ')})` : ''}।`,
    'হেলানো বর্গ কোথায় খুঁজবে: কর্ণ বা মধ্যবিন্দু-যোগ রেখা যেখানে চারদিকে মিলে একটা "ডায়মন্ড" বানায় — জালের প্রতিটি ছোট বর্গের দুই কর্ণ থাকলে কেন্দ্রের চারপাশেও ডায়মন্ড তৈরি হয়।',
    `যোগ: ${S - tilted} + ${tilted} = ${S}।`,
    'কেন কাজ করে: প্রতিটি বর্গ হয় সোজা নয় হেলানো — তৃতীয় কোনো রকম নেই; তাই দুই দল আলাদা গুনলে কোনো বর্গ বাদ পড়ে না বা দুবার আসে না। ভুল সাধারণত হয় হেলানো দল ভুলে গেলে।',
    `উত্তর: ${S}`,
  ];
  return ask('squares', d, S, [S - tilted, S + 2, S - 1, cl[0][1], S + tilted], [
    'সোজা (বাহু খাড়া-আড়াআড়ি) বর্গ আর হেলানো (45°) বর্গ — দুই দল আলাদা করে গোনো।',
    `সোজা বর্গ: ${S - tilted}টি; হেলানো বর্গ: ${tilted}টি।`,
    `সাইজ অনুযায়ী: ${fmtClasses(cl)}।`,
    'কেন কাজ করে: হেলানো বর্গের চার বাহুও আঁকা রেখার ওপর থাকে (কর্ণ বা মধ্যবিন্দু-রেখা) — চোখ সোজা বর্গে আটকে থাকে বলে এগুলোই বাদ পড়ে।',
    `উত্তর: ${S}`,
  ], 'হেলানো বর্গ খুঁজতে কর্ণ/মধ্যবিন্দু-রেখা দিয়ে তৈরি "ডায়মন্ড" খোঁজো — এগুলোই সবচেয়ে বেশি বাদ পড়ে।', segs, { explain });
}
function linesQ() {
  const fam = ri(0, 3);
  let segs, d, how;
  if (fam === 0) {
    const n = ri(4, 7), v = ngonPts(n, 42), k = ri(1, n - 3);
    segs = [...poly(v), ...Array.from({ length: k }, (_, i) => [v[0], v[2 + i]])];
    d = { en: `a ${n}-sided polygon with ${k} diagonal${k > 1 ? 's' : ''} from one vertex`, bn: `${n} বাহুর বহুভুজ, একটি শীর্ষ থেকে ${k}টি কর্ণ` };
    how = `বাহু ${n}টি + কর্ণ ${k}টি`;
  } else if (fam === 1) {
    const a = ri(1, 4), b = ri(1, 4), dg = ri(0, 2);
    segs = [...gridSegs(a, b)];
    if (dg >= 1) segs.push([[8, 8], [92, 92]]);
    if (dg >= 2) segs.push([[92, 8], [8, 92]]);
    d = { en: `a square divided into ${a} × ${b} parts${dg ? ` with ${dg === 1 ? 'one diagonal' : 'both diagonals'}` : ''}`, bn: `একটি বর্গ ${a} × ${b} ভাগে ভাগ${dg ? `, সাথে ${dg === 1 ? 'একটি কর্ণ' : 'দুটি কর্ণ'}` : ''}` };
    how = `খাড়া ${a + 1}টি + আড়াআড়ি ${b + 1}টি${dg ? ` + কর্ণ ${dg}টি` : ''}`;
  } else if (fam === 2) {
    const roof = Math.random() < 0.5, k = ri(0, 2);
    segs = [...poly([[14, 40], [86, 40], [86, 92], [14, 92]]), [[14, 40], [86, 92]], [[86, 40], [14, 92]]];
    if (roof) segs.push([[14, 40], [50, 8]], [[50, 8], [86, 40]]);
    for (let i = 1; i <= k; i++) segs.push([[14 + (72 * i) / (k + 1), 40], [14 + (72 * i) / (k + 1), 92]]);
    d = { en: `a rectangle with both diagonals${roof ? ' and a triangular roof' : ''}${k ? ` and ${k} vertical line${k > 1 ? 's' : ''}` : ''}`, bn: `দুটি কর্ণসহ একটি আয়তক্ষেত্র${roof ? ', ওপরে ত্রিভুজাকার ছাদ' : ''}${k ? `, ${k}টি খাড়া রেখা` : ''}` };
    how = `আয়তের 4 বাহু + 2 কর্ণ${roof ? ' + ছাদের 2' : ''}${k ? ` + খাড়া ${k}` : ''}`;
  } else {
    const n = ri(2, 5);
    const g = triGrid(n); segs = g.segs;
    d = { en: `an equilateral triangle divided into ${n * n} small triangles`, bn: `${n * n}টি ছোট ত্রিভুজে ভাগ করা সমবাহু ত্রিভুজ` };
    how = `প্রতিটি দিকে ${n}টি করে সমান্তরাল রেখা (বাহুসহ) × 3 দিক`;
  }
  const Lc = lineCount(segs), dirs = lineCount.dirs;
  const dl = dirs.map(([a, c]) => `${dirName(a)}: ${c}টি`).join(', ');
  const explain = [
    'পদ্ধতি — দিক ধরে দল (direction grouping): ছবির প্রতিটি সরলরেখার একটা দিক আছে — আড়াআড়ি, খাড়া, বা কোনো তেরছা কোণে। একই দিকের রেখাগুলো একদলে রেখে প্রতিটি দল আলাদা গুনবো, তারপর যোগ।',
    'নিয়ম 1: একটা সোজা রেখা যত বিন্দু বা ছেদ পেরোক, এক টানে যতদূর সোজা যায় পুরোটা 1টি রেখা — মাঝখানের টুকরোগুলো আলাদা রেখা নয়।',
    'নিয়ম 2: একই দিকের দুটো রেখা যদি এক লাইনে জোড়া লেগে থাকে (মাঝে ফাঁক নেই), সেটাও 1টি রেখা।',
    `এই ছবিতে দল অনুযায়ী: ${dl}।`,
    `মিলিয়ে নাও: ${how}।`,
    `যোগ: ${dirs.map(([, c]) => c).join(' + ')} = ${Lc}।`,
    'কেন কাজ করে: প্রতিটি রেখার দিক একটাই, তাই প্রতিটি রেখা ঠিক একটা দলে পড়ে — দুবার গোনা হয় না; আর একই দলের রেখাগুলো সমান্তরাল বলে আলাদা চোখে পড়ে, বাদও যায় না।',
    `উত্তর: ${Lc}`,
  ];
  return ask('straight lines', d, Lc, [Lc + 1, Lc - 1, Lc + 2, segs.length + 2, Lc * 2], [
    'একটা সরলরেখা যতগুলো বিন্দু বা ছেদ পেরোক না কেন, পুরোটা মিলে একটাই রেখা — টুকরো আলাদা গুনবে না।',
    `দিক ধরে গোনো: ${dl}।`,
    `${how}।`,
    'কেন কাজ করে: দিক ধরে গুনলে একই রেখা দুবার আসে না; আর একই দিকের রেখাগুলো সমান্তরাল বলে আলাদা আলাদা দেখা যায়।',
    `উত্তর: ${Lc}`,
  ], 'এক টানে সোজা যতদূর যায় = 1টি রেখা; দিক ভাগ করে গোনো।', segs, { explain });
}
function mixedQ() {
  const COMP = [
    { s: [[[8, 8], [92, 92]]], en: 'the diagonal from top-left', bn: 'ওপর-বাঁ থেকে কর্ণ' },
    { s: [[[92, 8], [8, 92]]], en: 'the diagonal from top-right', bn: 'ওপর-ডান থেকে কর্ণ' },
    { s: [[[50, 8], [50, 92]]], en: 'the vertical mid-line', bn: 'খাড়া মাঝরেখা' },
    { s: [[[8, 50], [92, 50]]], en: 'the horizontal mid-line', bn: 'আড়াআড়ি মাঝরেখা' },
    { s: poly([[50, 8], [92, 50], [50, 92], [8, 50]]), en: 'the square joining the side mid-points', bn: 'মধ্যবিন্দু যোগ করা হেলানো বর্গ' },
    { s: [[[8, 8], [50, 92]]], en: 'a line from the top-left corner to the bottom mid-point', bn: 'ওপর-বাঁ কোণা থেকে নিচের মধ্যবিন্দুতে রেখা' },
    { s: [[[92, 8], [50, 92]]], en: 'a line from the top-right corner to the bottom mid-point', bn: 'ওপর-ডান কোণা থেকে নিচের মধ্যবিন্দুতে রেখা' },
    { s: [[[8, 92], [50, 8]]], en: 'a line from the bottom-left corner to the top mid-point', bn: 'নিচ-বাঁ কোণা থেকে ওপরের মধ্যবিন্দুতে রেখা' },
  ];
  const pickC = shuffle(COMP.map((_, i) => i)).slice(0, ri(3, 4)).sort((a, b) => a - b).map((i) => COMP[i]);
  const segs = [...poly([[8, 8], [92, 8], [92, 92], [8, 92]]), ...pickC.flatMap((c) => c.s)];
  const tr = triangles(segs), T = tr.length;
  if (T < 4 || T > 70) return null;
  const cl = sizeClasses(tr.map((t) => triArea(...t)));
  const d = { en: `a square with ${pickC.map((c) => c.en).join(', ')}`, bn: `একটি বর্গ, সাথে ${pickC.map((c) => c.bn).join(', ')}` };
  const sol = triSolution(segs, tr, T, ['দ্বিতীয় পদ্ধতিতে মিলিয়ে নাও (labelling): A দিয়ে শুরু হওয়া সব ত্রিভুজ, তারপর B দিয়ে (A বাদে), তারপর C … — অক্ষরের ক্রমে গুনলেও একই মোট আসবে।']);
  return ask('triangles', d, T, [cl[0][1], T - 2, T + 3, T - 4, T + 6], [
    'সব শীর্ষবিন্দু ও ছেদবিন্দুর নাম দাও (A, B, C …) — এটাই systematic labelling পদ্ধতি।',
    'একটা করে বিন্দু ধরে, সেটা যে দুটো রেখায় আছে তার ওপরের অন্য দুটো বিন্দু নিলে তৃতীয় বাহুটা আঁকা আছে কিনা দেখো।',
    sol.short,
    'কেন কাজ করে: ত্রিভুজের তিন বাহুই আঁকা রেখার অংশ হতে হবে — নাম দিয়ে গুনলে প্রতিটি ত্রিভুজ ঠিক একবার আসে।',
    `উত্তর: ${T}`,
  ], 'প্রথমে ছোট ঘর (ভেতরে কোনো দাগ নেই) গোনো, তারপর 2-ঘর, 3-ঘর, 4-ঘর মিলে তৈরি ত্রিভুজ — ছোট থেকে বড়।', segs, sol);
}
const retry = (f) => { for (let g = 0; g < 60; g++) { const q = f(); if (q) return q; } throw new Error('generation failed'); };

const types = [
  { id: 'apex', lvl: 1, bn: 'শীর্ষ থেকে রেখা — ত্রিভুজ গোনা (n(n + 1)/2)', gen: () => apexQ(false) },
  { id: 'rectdiag', lvl: 1, bn: 'কর্ণ আঁকা আয়তক্ষেত্রে ত্রিভুজ', gen: rectdiagQ },
  { id: 'sqgrid', lvl: 1, bn: 'জালের (grid) মধ্যে বর্গ গোনা', gen: () => sqgridQ('sq') },
  { id: 'lines', lvl: 1, bn: 'ছবিতে সরলরেখা গোনা', gen: linesQ },
  { id: 'apexh', lvl: 2, bn: 'শীর্ষ রেখা + সমান্তরাল রেখা — ত্রিভুজ', gen: () => apexQ(true) },
  { id: 'trigrid', lvl: 2, bn: 'ভাগ করা সমবাহু ত্রিভুজে ত্রিভুজ', gen: trigridQ },
  { id: 'rectgrid', lvl: 2, bn: 'জালের মধ্যে আয়তক্ষেত্র গোনা', gen: () => sqgridQ('rect') },
  { id: 'polystar', lvl: 2, bn: 'তারা, পঞ্চভুজ, ষড়ভুজে ত্রিভুজ', gen: polystarQ },
  { id: 'twocev', lvl: 3, bn: 'দুই শীর্ষ থেকে রেখা — ত্রিভুজ', gen: twocevQ },
  { id: 'sqmixed', lvl: 3, bn: 'হেলানো বর্গসহ বর্গ গোনা', gen: sqmixedQ },
  { id: 'mixed', lvl: 3, bn: 'জটিল ছবিতে ত্রিভুজ (labelling পদ্ধতি)', gen: () => retry(mixedQ) },
  { id: 'nonsq', lvl: 3, bn: 'বর্গ নয় এমন আয়তক্ষেত্র', gen: () => sqgridQ('non') },
];
const TY = Object.fromEntries(types.map((t) => [t.id, t]));
const exOf = (id, seed) => seeded(seed, () => { const g = TY[id].gen(); return { q: `${g.bn} (বিকল্প: ${g.opts.join(' / ')})`, steps: g.steps, fig: g.fig }; });

// ---------- lesson figures ----------
const lab = (segs, names) => {
  const { P } = analyze(segs);
  return drawSegs(segs) + names.map(([p, t]) => { const i = P.findIndex((q) => dist(q, p) < 0.6); const m = MAP(P[i] || p); const dx = m[0] < 100 ? -9 : m[0] > 100 ? 9 : 0, dy = m[1] < 100 ? -8 : 9; return label(Math.max(8, Math.min(192, m[0] + dx)), Math.max(10, Math.min(192, m[1] + dy)), t, { size: 13, accent: true }); }).join('');
};
const regNum = (pts) => pts.map(([p, t]) => { const m = MAP(p); return label(r1(m[0]), r1(m[1] + 5), t, { size: 14 }); }).join('');
const apex2 = apexFig(2, 0, 0);
const apexNames = [[[50, 8], 'A'], [[8, 92], 'B'], [lerp([8, 92], [92, 92], 1 / 3), 'D'], [lerp([8, 92], [92, 92], 2 / 3), 'E'], [[92, 92], 'C']];
const lfigApex = svgWrap(lab(apex2, apexNames), 'শীর্ষ থেকে দুটি রেখা আঁকা ত্রিভুজ', 200, 200);
const lfigApexReg = svgWrap(lab(apex2, apexNames) + regNum([[[31, 70], '1'], [[50, 70], '2'], [[69, 70], '3']]), 'শীর্ষ থেকে দুটি রেখা — তিনটি ঘরে নম্বর 1, 2, 3', 200, 200);
const rd = [...poly([[8, 22], [92, 22], [92, 78], [8, 78]]), [[8, 22], [92, 78]], [[92, 22], [8, 78]]];
const rdNames = [[[8, 22], 'A'], [[92, 22], 'B'], [[92, 78], 'C'], [[8, 78], 'D'], [[50, 50], 'O']];
const lfigRectReg = svgWrap(lab(rd, rdNames) + regNum([[[50, 31], '1'], [[78, 49], '2'], [[50, 67], '3'], [[22, 49], '4']]), 'দুই কর্ণসহ আয়তক্ষেত্র ABCD — চারটি ঘরে নম্বর 1, 2, 3, 4', 200, 200);
const lfigGrid3 = svgWrap(drawSegs(gridSegs(3, 3)), '3 × 3 বর্গের জাল', 200, 200);
const lfigGrid32 = svgWrap(drawSegs(gridSegs(3, 2, 8, 22, 84, 56)), '3 × 2 বর্গের জাল', 200, 200);
const lfigTri3 = svgWrap(drawSegs(triGrid(3).segs), 'প্রতিটি বাহু 3 ভাগে ভাগ করা সমবাহু ত্রিভুজ', 200, 200);
const g22d = [...gridSegs(2, 2), [[8, 8], [92, 92]]];
const lfigLines = svgWrap(drawSegs(g22d), '2 × 2 বর্গের জাল ও একটি কর্ণ', 200, 200);

const lessons = [
  {
    t: 'শূন্য থেকে শুরু: ঘর-গোনা (region) পদ্ধতি', lvl: 1, drill: ['rectdiag', 'apex', 'lines'],
    points: [
      'প্রশ্নের চেহারা: কয়েকটা রেখা দিয়ে আঁকা একটা ছবি — জিজ্ঞেস, এতে কতগুলো ত্রিভুজ / বর্গ / আয়তক্ষেত্র / সরলরেখা আছে?',
      'ত্রিভুজ মানে: তিনটি বিন্দু, যাদের প্রতিটি জোড়া একটা আঁকা রেখার ওপর আছে, আর তিনটি এক লাইনে নয়। চার বা তার বেশি কোণার আকার গুনবে না।',
      'ঘর (region) মানে: রেখাগুলো ছবিটাকে যে ছোট ছোট বন্ধ অংশে ভাগ করে, যার ভেতরে আর কোনো দাগ নেই। প্রতিটি ঘরে একটা নম্বর দাও: 1, 2, 3 …',
      'সূত্র: মোট ত্রিভুজ = T1 + T2 + T3 + … — এখানে Tk = ঠিক k টি পাশাপাশি ঘর জুড়ে তৈরি ত্রিভুজের সংখ্যা।',
      'ধাপগুলো: (১) ঘরে নম্বর দাও → (২) T1: কোন একক ঘর নিজেই ত্রিভুজ → (৩) T2: পাশাপাশি 2টি ঘর জুড়লে ত্রিভুজ হয় কি? → (৪) T3, T4 … পুরো ছবি পর্যন্ত → (৫) সব যোগ করো।',
      'দুটো ঘর জুড়ে কখন ত্রিভুজ হয়: জোড়ের জায়গায় দুই ঘরের বাহু যদি একই সরলরেখায় পড়ে (যেমন A–O–C একটাই কর্ণ), তাহলে দুটো বাহু মিলে একটা বাহু হয় আর জোড়া আকারটার মোট বাহু থাকে 3টি।',
      'কেন কাজ করে: প্রতিটি ত্রিভুজের ভেতরে নির্দিষ্ট সংখ্যক ঘর থাকে — তাই প্রতিটি ত্রিভুজ ঠিক একটা দলে (T1, T2, …) পড়ে। দল ধরে গুনলে কোনোটা দুবার আসে না, বাদও পড়ে না।',
    ],
    formula: ['Total triangles = T1 + T2 + T3 + … (Tk = triangles made of exactly k small regions)', 'Rectangle (or square) with both diagonals: T1 = 4, T2 = 4, T3 = 0, T4 = 0 → 8'],
    fig: lfigRectReg,
    explain: [
      'এসো একটা ছবি দিয়ে পুরো পদ্ধতিটা শিখি। আয়তক্ষেত্র ABCD, তার দুটি কর্ণ AC ও BD আঁকা, কর্ণ দুটো O বিন্দুতে কাটে। প্রশ্ন: ছবিতে কয়টি ত্রিভুজ?',
      'ধাপ 1 — ঘরে নম্বর দাও: কর্ণ দুটো আয়তটাকে 4টি ঘরে ভাগ করেছে। ঘর 1 = AOB (ওপরে), ঘর 2 = BOC (ডানে), ঘর 3 = COD (নিচে), ঘর 4 = DOA (বাঁয়ে)। ওপরের ছবিতে নম্বরগুলো দেখো।',
      'ধাপ 2 — T1 (একটি ঘর): প্রতিটি ঘরের তিনটি বাহু, তাই প্রতিটি নিজেই ত্রিভুজ: AOB, BOC, COD, DOA। T1 = 4।',
      'ধাপ 3 — T2 (দুটি পাশাপাশি ঘর): ঘর 1 + ঘর 2 = AOB + BOC। জোড়া আকারটার সীমানা AB, BC, CO আর OA। কিন্তু C, O, A একই কর্ণ AC-র ওপর, তাই CO আর OA মিলে একটাই সোজা বাহু CA। ফলে আকারটা ABC — তিন বাহু, তাই ত্রিভুজ! একইভাবে 2 + 3 = BCD, 3 + 4 = CDA, 4 + 1 = DAB। T2 = 4। (ঘর 1 আর ঘর 3 পাশাপাশি নয়, শুধু O বিন্দুতে ছোঁয় — তাই এরা কোনো আকার বানায় না।)',
      'ধাপ 4 — T3 (তিনটি ঘর): যেমন 1 + 2 + 3 নিলে আকারটা পুরো আয়ত থেকে DOA বাদ — এর কোণা A, B, C, D, O — পাঁচ কোণার আকার, ত্রিভুজ নয়। চারটি তিন-ঘরের জোড়ার কোনোটাই ত্রিভুজ নয়, তাই T3 = 0।',
      'ধাপ 5 — T4 (চারটি ঘর): চারটি ঘর মিলে পুরো আয়তক্ষেত্র ABCD — চার বাহু, ত্রিভুজ নয়। T4 = 0।',
      'যোগ: মোট = T1 + T2 + T3 + T4 = 4 + 4 + 0 + 0 = 8।',
      'অন্যভাবে যাচাই: প্রতিটি ত্রিভুজ হয় O ছোঁয় (O আর আয়তের একটা বাহু — 4টি), নয়তো আয়তের 4টি কোণা থেকে যেকোনো 3টি নেয় — C(4, 3) = 4টি। 4 + 4 = 8। দুই পদ্ধতিতে একই উত্তর, তাই নিশ্চিত।',
      'এই পদ্ধতিটাই সব ছবিতে চলবে: যত জটিল ছবিই হোক, আগে ঘরে নম্বর, তারপর 1-ঘর, 2-ঘর, 3-ঘর … ধরে গোনো। পরের পাঠগুলোতে দেখবে, কিছু নির্দিষ্ট ছবিতে এই গোনাটাই একটা ছোট সূত্রে পরিণত হয়। প্র্যাকটিসের প্রতিটি প্রশ্নের "📖 বুঝিয়ে সমাধান"-এ এই ঘর-গোনা নাম ধরে ধরে দেখানো আছে।',
    ],
    exs: [
      { q: 'আয়তক্ষেত্র ABCD-র দুটি কর্ণ AC ও BD আঁকা, তারা O-তে ছেদ করে। ছবিতে কয়টি ত্রিভুজ? (ঘর-গোনা পদ্ধতিতে)', fig: lfigRectReg, steps: ['পদ্ধতি: ঘর-গোনা — Total = T1 + T2 + T3 + T4', 'ঘরে নম্বর: 1 = AOB, 2 = BOC, 3 = COD, 4 = DOA', 'T1: প্রতিটি ঘর নিজেই ত্রিভুজ → AOB, BOC, COD, DOA = 4', 'T2: পাশাপাশি জোড়া 1+2 = ABC, 2+3 = BCD, 3+4 = CDA, 4+1 = DAB (জোড়ের দুই বাহু একই কর্ণে) → 4', 'T3: তিন ঘর মিলে পাঁচ-কোণা আকার → 0; T4: পুরো আয়ত → 0', 'মোট = 4 + 4 + 0 + 0 = 8 (যাচাই: O-ছোঁয়া 4 + তিন কোণার C(4, 3) = 4 → 8)'] },
      { q: 'ত্রিভুজ ABC-র শীর্ষ A থেকে ভূমি BC-তে AD ও AE দুটি রেখা টানা হলো (ভূমিতে ক্রম B, D, E, C)। কয়টি ত্রিভুজ?', fig: lfigApexReg, steps: ['পদ্ধতি: ঘর-গোনা — রেখাগুলো ত্রিভুজটাকে 3টি ঘরে ভাগ করেছে: 1 = ABD, 2 = ADE, 3 = AEC', 'T1: ABD, ADE, AEC → 3', 'T2: 1+2 = ABE, 2+3 = ADC → 2 (জোড়ের জায়গায় BD ও DE একই ভূমির ওপর, তাই এক বাহু)', 'T3: 1+2+3 = ABC → 1', 'মোট = 3 + 2 + 1 = 6', 'লক্ষ করো: 3 + 2 + 1 — এটাই পরের পাঠের সূত্র n(n + 1)/2, n = 3 → 6'] },
      exOf('rectdiag', 4),
    ],
  },
  {
    t: 'শীর্ষ থেকে রেখা: n(n + 1)/2 সূত্র', lvl: 1, drill: ['apex', 'apexh'],
    points: [
      'ত্রিভুজের শীর্ষ থেকে ভূমিতে k টি রেখা টানলে ভূমি n = k + 1 ভাগে ভাগ হয় (ভূমির ওপর n + 1টি বিন্দু)।',
      'সূত্র: ত্রিভুজ = n(n + 1)/2। পদ: n = ভূমির ভাগের সংখ্যা = রেখার সংখ্যা + 1।',
      'কেন কাজ করে (ঘর-গোনায়): 1-ঘর n টি, 2-ঘর n − 1 টি, … , n-ঘর 1টি → n + (n − 1) + … + 1 = n(n + 1)/2।',
      'কেন কাজ করে (combination): প্রতিটি ত্রিভুজ = শীর্ষ + ভূমির যেকোনো 2টি বিন্দু → C(n + 1, 2) = n(n + 1)/2।',
      'ভূমির সমান্তরাল m টি রেখা থাকলে প্রতিটিই নতুন ভূমি → মোট (m + 1) × n(n + 1)/2।',
      'দ্রুত তালিকা: n = 2 → 3, 3 → 6, 4 → 10, 5 → 15, 6 → 21, 7 → 28।',
    ],
    formula: ['Triangles (lines from apex) = n(n + 1)/2, n = parts of the base = lines + 1', 'With m lines parallel to the base: (m + 1) × n(n + 1)/2'],
    fig: lfigApex,
    explain: [
      'আগের পাঠে ঘর-গোনায় পেয়েছি: শীর্ষ থেকে 2টি রেখা → T1 = 3, T2 = 2, T3 = 1 → 6। এবার সাধারণ নিয়মটা বের করি, যাতে প্রতিবার গুনতে না হয়।',
      'ধরো শীর্ষ থেকে k টি রেখা টানা হলো। তাহলে ভূমি n = k + 1 টি ভাগে, মানে ত্রিভুজটা n টি ঘরে ভাগ হয়। এখানে যেকোনো পাশাপাশি ঘর জুড়লেই ত্রিভুজ হয় — কারণ সবার শীর্ষ একই (A), আর সবার ভূমি একই সরলরেখার ওপর।',
      'ঘর-গোনা: 1টি ঘরের ত্রিভুজ n টি; পাশাপাশি 2টি ঘর → n − 1 টি জোড়া; 3টি → n − 2 টি; … ; n টি ঘর (পুরোটা) → 1টি। মোট = n + (n − 1) + … + 2 + 1 = n(n + 1)/2।',
      'একই সূত্র অন্যভাবে: ভূমিতে বিন্দু আছে n + 1টি। যেকোনো 2টি বিন্দু P, Q বাছলে ত্রিভুজ APQ তৈরি — AP ও AQ আঁকা রেখা, PQ ভূমির অংশ। 2টি বাছার উপায় C(n + 1, 2) = (n + 1) × n/2। দুটো পথে একই উত্তর।',
      'ভূমির সমান্তরাল রেখা: প্রতিটি সমান্তরাল রেখাও শীর্ষ-রেখাগুলোকে কেটে n + 1টি বিন্দু পায় — তাই সেটা আরেকটা ভূমি, সেখানেও n(n + 1)/2টি ত্রিভুজ। m টি সমান্তরাল রেখা থাকলে ভূমি মোট m + 1টি → (m + 1) × n(n + 1)/2।',
      'উদাহরণ: শীর্ষ থেকে 3টি রেখা আর ভূমির সমান্তরাল 1টি রেখা। n = 3 + 1 = 4, m = 1। প্রতি ভূমিতে 4 × 5/2 = 10, ভূমি 2টি → 2 × 10 = 20।',
    ],
    exs: [
      { q: 'ত্রিভুজ ABC-তে A থেকে ভূমিতে AD ও AE টানা হলো — সূত্র দিয়ে কয়টি ত্রিভুজ?', steps: ['পদ্ধতি: শীর্ষ-রেখা সূত্র n(n + 1)/2', 'রেখা 2টি → ভূমি n = 2 + 1 = 3 ভাগে; ভূমিতে বিন্দু B, D, E, C = 4টি', 'প্রতিটি ত্রিভুজ = A + দুটি ভূমি-বিন্দু: BD, BE, BC, DE, DC, EC', 'সূত্রে: 3 × 4/2 = 6', 'যাচাই (ঘর-গোনা): 3 + 2 + 1 = 6'], fig: lfigApex },
      { q: 'একটি ত্রিভুজের শীর্ষ থেকে ভূমিতে 3টি রেখা এবং ভূমির সমান্তরাল 1টি রেখা আঁকা। কয়টি ত্রিভুজ?', steps: ['পদ্ধতি: (m + 1) × n(n + 1)/2', 'n = 3 + 1 = 4 (ভূমির ভাগ), m = 1 (সমান্তরাল রেখা)', 'একটি ভূমিতে: 4 × 5/2 = 10', 'ভূমি মোট m + 1 = 2টি (আসল ভূমি + সমান্তরাল রেখা)', 'মোট = 2 × 10 = 20'] },
      exOf('apexh', 6),
    ],
  },
  {
    t: 'বর্গ ও আয়তক্ষেত্র গোনা (grid সূত্র)', lvl: 1, drill: ['sqgrid', 'rectgrid', 'nonsq'],
    points: [
      'বর্গ (m × n জালে): k×k বর্গ = (m − k + 1)(n − k + 1)টি; k = 1 থেকে ছোট দিক পর্যন্ত যোগ করো।',
      'n × n জালে বর্গ = 1² + 2² + … + n² = n(n + 1)(2n + 1)/6।',
      'কেন কাজ করে: প্রতিটি k×k বর্গকে তার বাঁ-ওপরের কোণা দিয়ে চেনা যায় — সেই কোণা আড়াআড়ি (m − k + 1)টি, খাড়া (n − k + 1)টি জায়গায় বসতে পারে।',
      'আয়তক্ষেত্র = C(খাড়া রেখা, 2) × C(আড়াআড়ি রেখা, 2) = C(m + 1, 2) × C(n + 1, 2)।',
      'কেন কাজ করে: যেকোনো 2টি খাড়া আর 2টি আড়াআড়ি রেখা ঠিক একটা আয়তক্ষেত্র বানায় — একটাও বাদ যায় না, দুবারও আসে না।',
      'বর্গও আয়তক্ষেত্র — "বর্গ নয় এমন আয়তক্ষেত্র" = মোট আয়ত − বর্গ।',
    ],
    formula: ['Squares in m × n grid = Σ (m − k + 1)(n − k + 1), k = 1 … min(m, n)', 'Squares in n × n grid = n(n + 1)(2n + 1)/6', 'Rectangles in m × n grid = C(m + 1, 2) × C(n + 1, 2), C(r, 2) = r(r − 1)/2'],
    fig: lfigGrid3,
    explain: [
      'বর্গ গোনার সূত্রটা বুঝি ওপরের 3 × 3 জাল দিয়ে। এখানে m = 3 (চওড়ায় 3 ঘর), n = 3 (উচ্চতায় 3 ঘর)।',
      '1×1 বর্গ (k = 1): সবচেয়ে ছোট ঘরগুলো — (3 − 1 + 1) × (3 − 1 + 1) = 3 × 3 = 9টি।',
      '2×2 বর্গ (k = 2): একটা 2×2 বর্গকে তার বাঁ-ওপরের কোণা দিয়ে চিনি। ওই কোণা আড়াআড়ি 2টি জায়গায় (প্রথম বা দ্বিতীয় কলাম) আর খাড়া 2টি জায়গায় বসতে পারে → (3 − 2 + 1) × (3 − 2 + 1) = 2 × 2 = 4টি। তৃতীয় কলামে বসালে বর্গটা জালের বাইরে চলে যায় — এই জন্যই "− k + 1"।',
      '3×3 বর্গ (k = 3): (3 − 3 + 1) × (3 − 3 + 1) = 1টি — পুরো জাল। মোট = 9 + 4 + 1 = 14 = 1² + 2² + 3²; সূত্রে 3 × 4 × 7/6 = 14 ✓।',
      'আয়তক্ষেত্র: নিচের দ্বিতীয় উদাহরণের 3 × 2 জালে খাড়া রেখা 3 + 1 = 4টি, আড়াআড়ি রেখা 2 + 1 = 3টি। আয়তের বাঁ ও ডান বাহু = যেকোনো 2টি খাড়া রেখা → C(4, 2) = 4 × 3/2 = 6 উপায়; ওপর ও নিচের বাহু = যেকোনো 2টি আড়াআড়ি রেখা → C(3, 2) = 3 উপায়। মোট আয়ত = 6 × 3 = 18।',
      'বর্গ নয় এমন আয়ত: 3 × 2 জালে বর্গ = 3 × 2 + 2 × 1 = 6 + 2 = 8। তাই 18 − 8 = 10টি আয়ত বর্গ নয়।',
    ],
    exs: [
      { q: '3 × 3 বর্গের জালে মোট কয়টি বর্গ?', fig: lfigGrid3, steps: ['পদ্ধতি: k×k বর্গ = (m − k + 1)(n − k + 1), m = n = 3', 'k = 1: 3 × 3 = 9', 'k = 2: 2 × 2 = 4', 'k = 3: 1 × 1 = 1', 'মোট = 9 + 4 + 1 = 14', 'যাচাই: n(n + 1)(2n + 1)/6 = 3 × 4 × 7/6 = 14'] },
      { q: '3 × 2 বর্গের জালে মোট কয়টি আয়তক্ষেত্র, আর তার কয়টি বর্গ নয়?', fig: lfigGrid32, steps: ['পদ্ধতি: Rectangles = C(m + 1, 2) × C(n + 1, 2)', 'খাড়া রেখা 4টি → C(4, 2) = 6; আড়াআড়ি রেখা 3টি → C(3, 2) = 3', 'মোট আয়ত = 6 × 3 = 18', 'বর্গ: k = 1 → 3 × 2 = 6, k = 2 → 2 × 1 = 2 → মোট 8', 'বর্গ নয় এমন আয়ত = 18 − 8 = 10'] },
      exOf('sqgrid', 8), exOf('rectgrid', 9),
    ],
  },
  {
    t: 'ভাগ করা ত্রিভুজ ও তারা', lvl: 2, drill: ['trigrid', 'polystar'],
    points: [
      'সমবাহু ত্রিভুজের প্রতিটি বাহু n ভাগে ভাগ করে সমান্তরাল রেখা টানলে দুই রকম ত্রিভুজ: ওপরমুখী (▲) আর উল্টো (▼) — আলাদা গোনো।',
      '▲ সাইজ k: (n − k + 1)(n − k + 2)/2টি; ▼ সাইজ k: (n − 2k + 1)(n − 2k + 2)/2টি (যতক্ষণ n ≥ 2k)।',
      'শর্টকাট: মোট = [n(n + 2)(2n + 1)/8] ([ ] = পূর্ণসংখ্যা অংশ) — n = 2 → 5, 3 → 13, 4 → 27, 5 → 48।',
      'মধ্যবিন্দু যোগ বারবার (শুধু মাঝের ত্রিভুজে): প্রতিবার +4 → 4L + 1।',
      'পাঁচকোণা তারা = 10, পঞ্চভুজ + সব কর্ণ = 35 — মুখস্থ রাখো, তবে ঘর-গোনায় একবার নিজে মিলিয়ে নাও।',
    ],
    formula: ['Upward triangles of size k = (n − k + 1)(n − k + 2)/2', 'Downward triangles of size k = (n − 2k + 1)(n − 2k + 2)/2 (only while n ≥ 2k)', 'Triangle grid of side n: [n(n + 2)(2n + 1)/8]', 'Mid-points joined L times (middle triangle): 4L + 1', 'Pentagram = 10; pentagon with all diagonals = 35'],
    fig: lfigTri3,
    explain: [
      'ওপরের ছবির ত্রিভুজের প্রতিটি বাহু 3 ভাগে ভাগ (n = 3)। আগের পাঠের মতো এখানেও সাইজ ধরে গুনবো, কিন্তু দুটো দিক আলাদা: ওপরমুখী ▲ আর নিচমুখী ▼।',
      '▲ গোনা: সাইজ k-এর ▲-এর চূড়া বসতে পারে ওপরের (n − k + 1)টি সারিতে — প্রথম সারিতে 1টি জায়গা, দ্বিতীয়তে 2টি … ; যোগ = 1 + 2 + … + (n − k + 1) = (n − k + 1)(n − k + 2)/2। n = 3: সাইজ 1 → 3 × 4/2 = 6, সাইজ 2 → 2 × 3/2 = 3, সাইজ 3 → 1। ▲ মোট 10।',
      '▼ গোনা: উল্টো ত্রিভুজের চারপাশে ওপরমুখী জায়গা লাগে বলে সে বড় হলে জায়গা তাড়াতাড়ি ফুরোয় — সূত্র (n − 2k + 1)(n − 2k + 2)/2, শুধু n ≥ 2k হলে। n = 3: সাইজ 1 → 2 × 3/2 = 3; সাইজ 2-এর জন্য 3 < 4, তাই 0। ▼ মোট 3।',
      'মোট = 10 + 3 = 13। শর্টকাটে [3 × 5 × 7/8] = [13.125] = 13 ✓।',
      'মধ্যবিন্দু বারবার যোগ (শুধু মাঝের উল্টো ত্রিভুজে): প্রথমবার 1টি বড় + 4টি ছোট = 5। প্রতিবার মাঝের ত্রিভুজটা আবার 4 ভাগ হয় → +4। L বার করলে 4L + 1।',
      'পাঁচকোণা তারা (ঘর-গোনা): তারার 5টি রেখা ছবিটাকে 6টি ঘরে ভাগ করে — 5টি ডগা আর মাঝের 1টি পঞ্চভুজ। T1: 5টি ডগা প্রতিটি ত্রিভুজ (পঞ্চভুজ নিজে ত্রিভুজ নয়) = 5। T3: দুটি ডগা + মাঝের পঞ্চভুজ জুড়ে বড় ত্রিভুজ = 5টি। মোট 10।',
    ],
    exs: [
      { q: 'প্রতিটি বাহু 3 ভাগে ভাগ করা সমবাহু ত্রিভুজে (ছবি) কয়টি ত্রিভুজ?', fig: lfigTri3, steps: ['পদ্ধতি: ▲ ও ▼ আলাদা, সাইজ ধরে', '▲: সাইজ 1 → 6, সাইজ 2 → 3, সাইজ 3 → 1 = 10', '▼: সাইজ 1 → (3 − 2 + 1)(3 − 2 + 2)/2 = 3; সাইজ 2 সম্ভব নয় (n < 2k)', 'মোট = 10 + 3 = 13', 'যাচাই: [n(n + 2)(2n + 1)/8] = [105/8] = 13'] },
      exOf('trigrid', 10), exOf('polystar', 11),
    ],
  },
  {
    t: 'সরলরেখা গোনা', lvl: 2, drill: ['lines'],
    points: [
      'একটা সোজা রেখা যত বিন্দু বা ছেদই পেরোক, এক টানে যতদূর সোজা যায় পুরোটা একটাই রেখা।',
      'দিক ধরে দল করো: আড়াআড়ি, খাড়া, প্রতিটি তেরছা দিক — প্রতিটি দল আলাদা গোনো, তারপর যোগ।',
      'কেন কাজ করে: প্রতিটি রেখার দিক একটাই, তাই প্রতিটি রেখা ঠিক একটা দলে পড়ে; একই দলের রেখাগুলো সমান্তরাল বলে আলাদা চোখে পড়ে।',
      'বহুভুজ: বাহুর সংখ্যা + কর্ণের সংখ্যা (কর্ণ একটানা হলে একটাই রেখা)। m × n জাল = (m + 1) + (n + 1) রেখা।',
    ],
    formula: ['Straight lines = Σ (lines in each direction)', 'm × n grid: (m + 1) vertical + (n + 1) horizontal'],
    fig: lfigLines,
    explain: [
      'আগের পাঠগুলোতে আকৃতি গুনেছি; এবার রেখা গুনবো। ভুল হয় দুইভাবে: একটা লম্বা রেখার টুকরোগুলোকে আলাদা রেখা ধরা, আর তেরছা রেখা ভুলে যাওয়া। দিক ধরে দল করলে দুটো ভুলই এড়ানো যায়।',
      'ওপরের ছবি (2 × 2 জাল + একটি কর্ণ): আড়াআড়ি দল — ওপর, মাঝ, নিচ = 3টি (মাঝের রেখা কর্ণকে কাটলেও সেটা একটাই রেখা)। খাড়া দল — বাঁ, মাঝ, ডান = 3টি। তেরছা দল — কর্ণ 1টি (কেন্দ্র পেরোলেও এক টানে সোজা, তাই 1টি)।',
      'যোগ: 3 + 3 + 1 = 7টি সরলরেখা। সূত্রে মিলিয়ে নাও: (m + 1) + (n + 1) + কর্ণ = 3 + 3 + 1 = 7।',
      'বহুভুজে: প্রতিটি বাহু আলাদা দিকের, তাই বাহু = রেখা; কর্ণগুলো একটানা বলে প্রতিটি কর্ণ = 1টি রেখা।',
    ],
    exs: [
      { q: '2 × 2 বর্গের জাল আর একটি কর্ণ (ছবি) — কয়টি সরলরেখা?', fig: lfigLines, steps: ['পদ্ধতি: দিক ধরে দল', 'আড়াআড়ি: 3টি (ওপর, মাঝ, নিচ)', 'খাড়া: 3টি (বাঁ, মাঝ, ডান)', 'তেরছা: 1টি (কর্ণ, কেন্দ্র পেরোলেও এক টানে)', 'মোট = 3 + 3 + 1 = 7'] },
      exOf('lines', 12), exOf('lines', 13),
    ],
  },
  {
    t: 'জটিল ছবি: labelling (নাম দেওয়া) পদ্ধতি', lvl: 3, drill: ['mixed', 'twocev', 'rectdiag'],
    points: [
      'ধাপ 1: সব কোণা ও ছেদবিন্দুর নাম দাও (A, B, C …)।',
      'ধাপ 2: প্রতিটি রেখায় কোন কোন বিন্দু আছে লিখে ফেলো (যেমন AC রেখায় A, O, C)।',
      'ধাপ 3: A দিয়ে শুরু হওয়া সব ত্রিভুজ গোনো, তারপর B দিয়ে (A বাদে), তারপর C (A, B বাদে) … — অক্ষরের ক্রমে।',
      'নিয়ম: P, Q, R ত্রিভুজ হবে যদি PQ, QR, RP — প্রতিটি জোড়া কোনো আঁকা রেখার ওপর থাকে আর তিনটি এক রেখায় না থাকে।',
      'কেন কাজ করে: প্রতিটি ত্রিভুজকে তার সবচেয়ে ছোট অক্ষরের বিন্দুতে একবারই গোনা হয় — দুবার গোনা অসম্ভব।',
      'ফাঁদ: দুই শীর্ষ থেকে রেখা থাকলে দুই সূত্রের যোগফল ভুল — ভেতরের ছেদবিন্দু থেকে নতুন ত্রিভুজ তৈরি হয়।',
    ],
    fig: svgWrap(lab(rd, rdNames), 'দুই কর্ণসহ আয়তক্ষেত্র ABCD', 200, 200),
    explain: [
      'ঘর-গোনা খুব ভালো, কিন্তু ঘর অনেক বেশি হলে (15–20টি) পাশাপাশি জোড়া খোঁজা কঠিন। তখন labelling পদ্ধতি — এটা যান্ত্রিক, তাই নিশ্চিত।',
      'ওপরের আয়ত দিয়ে দেখি। রেখা-তালিকা: AB, BC, CD, DA, A–O–C, B–O–D। এখন ত্রিভুজ খুঁজি অক্ষরের ক্রমে।',
      'A দিয়ে: AOB, AOD, ABC, ACD, ABD → 5টি (A-র সাথে যুক্ত বিন্দু B, C, D, O — এদের যেকোনো জোড়া যদি নিজেরা আঁকা রেখায় থাকে আর A-র সাথে এক রেখায় না থাকে)। লক্ষ করো AOC বাদ, কারণ A, O, C এক রেখায়।',
      'B দিয়ে (A বাদে): BOC, BCD → 2টি। C দিয়ে (A, B বাদে): COD → 1টি। D দিয়ে (A, B, C বাদে): আর কিছু বাকি নেই।',
      'মোট = 5 + 2 + 1 = 8 — ঘর-গোনার উত্তরের সাথে মিলে গেল। কঠিন ছবিতে দুই পদ্ধতিতে মিলিয়ে নিলে ভুলের সুযোগ থাকে না।',
      'প্র্যাকটিসের কঠিন প্রশ্নগুলোতে ছবিতে অক্ষর বসানো থাকে, আর "📖 বুঝিয়ে সমাধান"-এ প্রতিটি দলের ত্রিভুজের নাম লেখা থাকে — নিজে খুঁজে মিলিয়ে নাও।',
    ],
    exs: [
      { q: 'আয়ত ABCD, কর্ণ AC ও BD ছেদ করে O-তে — labelling পদ্ধতিতে ত্রিভুজ গোনো।', fig: svgWrap(lab(rd, rdNames), 'দুই কর্ণসহ আয়তক্ষেত্র ABCD', 200, 200), steps: ['পদ্ধতি: labelling — রেখা-তালিকা AB, BC, CD, DA, AOC, BOD', 'A দিয়ে: AOB, AOD, ABC, ACD, ABD = 5 (AOC এক রেখায়, বাদ)', 'B দিয়ে (A বাদে): BOC, BCD = 2', 'C দিয়ে (A, B বাদে): COD = 1', 'মোট = 5 + 2 + 1 = 8 (ঘর-গোনার সাথে মিল)'] },
      exOf('mixed', 14), exOf('twocev', 15),
    ],
  },
  {
    t: 'হেলানো বর্গ ও মিশ্র ছবিতে বর্গ', lvl: 3, drill: ['sqmixed', 'nonsq'],
    points: [
      'সোজা বর্গ আর হেলানো (45°) বর্গ — দুই দলে আলাদা গোনো, তারপর যোগ।',
      'মধ্যবিন্দু যোগ করে বানানো বর্গ, বা ছোট বর্গের কর্ণ দিয়ে তৈরি "ডায়মন্ড" — এগুলোই হেলানো বর্গ।',
      'কেন কাজ করে: বর্গের চার বাহু সমান ও পরস্পর লম্ব — কর্ণগুলো 45°-এ থাকায় তারাও লম্বভাবে মিলে বর্গ বানায়।',
      'একটার ভেতর একটা L টি বর্গ (মধ্যবিন্দু যোগ): শুধু বর্গগুলো = L; কর্ণ থাকলে ভেতরে আরও ছোট বর্গ তৈরি হয়।',
    ],
    explain: [
      'পাঠ 3-এর সূত্র শুধু সোজা বর্গ গোনে। কিন্তু ছবিতে কর্ণ বা মধ্যবিন্দু-রেখা থাকলে তেরছা বাহুর বর্গও তৈরি হয় — এগুলো আলাদা দল।',
      'পদ্ধতি: দল 1 = সোজা বর্গ (পাঠ 3-এর মতো সাইজ ধরে)। দল 2 = হেলানো বর্গ — খোঁজো কোথায় চারটি তেরছা রেখা মিলে একটা "ডায়মন্ড" বানায়।',
      'উদাহরণ: একটি বর্গের বাহুর মধ্যবিন্দু যোগ করলে ভেতরে 1টি হেলানো বর্গ। তার ভেতরের মধ্যবিন্দু আবার যোগ করলে আরেকটা সোজা বর্গ। তাই "একটার ভেতর একটা" L টি বর্গ = L।',
      'জালের প্রতিটি ছোট বর্গে দুই কর্ণ থাকলে: চারটি পাশাপাশি ছোট বর্গের মিলনবিন্দুর চারদিকে কর্ণগুলো মিলে একটা হেলানো বর্গ বানায় — এগুলোই সবচেয়ে বেশি বাদ পড়ে।',
    ],
    exs: [
      { q: 'একটি বর্গ ABCD-র বাহুগুলোর মধ্যবিন্দু যোগ করে ভেতরে একটি বর্গ আঁকা হলো, আবার তার মধ্যবিন্দু যোগ করে আরেকটি বর্গ। মোট কয়টি বর্গ?', steps: ['পদ্ধতি: সোজা ও হেলানো দুই দল', 'সোজা বর্গ: বাইরের ABCD আর সবচেয়ে ভেতরেরটা = 2', 'হেলানো বর্গ: মাঝেরটা (মধ্যবিন্দু যোগ) = 1', 'কোনো কর্ণ বা মাঝরেখা নেই, তাই আর কোনো বর্গ তৈরি হয় না', 'মোট = 2 + 1 = 3 (= L, L = 3)'] },
      exOf('sqmixed', 16),
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['apexh', 'trigrid', 'rectgrid', 'polystar'],
    points: [
      'ছবি চেনো আগে: শীর্ষ-রেখা → n(n + 1)/2; জাল → বর্গ/আয়ত সূত্র; ভাগ করা ত্রিভুজ → [n(n + 2)(2n + 1)/8]; অন্য সব → ঘর-গোনা।',
      'প্রতিসম ছবি: এক ভাগ গুনে প্রতিসাম্য দিয়ে গুণ, তারপর মাঝখানের সাধারণ আকৃতি যোগ।',
      'দুই কর্ণ আঁকা প্রতিটি আয়ত = 8 ত্রিভুজ — বড় ছবিকে এমন ব্লকে ভাঙো, তারপর ব্লক জুড়ে বড় ত্রিভুজ খোঁজো।',
      'Option দেখে ঠিক করো কতটা নিখুঁত হতে হবে — কাছাকাছি সংখ্যা থাকলে labelling করো।',
      'কেন কাজ করে: সূত্রগুলো আসলে ঘর-গোনা বা "কয়টা উপায়ে বাছা যায়" (combination)-এর সংক্ষিপ্ত রূপ — ছবির গঠন জানলে গোনার দরকারই পড়ে না।',
    ],
    explain: [
      'পরীক্ষায় সময় কম। তাই প্রথম 5 সেকেন্ডে ছবিটা কোন পরিবারের তা চেনো: শীর্ষ থেকে রেখা? জাল? ভাগ করা ত্রিভুজ? তারা/পঞ্চভুজ? চেনা গেলে সরাসরি সূত্র বসাও।',
      'চেনা না গেলে ঘর-গোনা: ঘরে নম্বর দিয়ে T1, T2, T3 … — এটা সবসময় কাজ করে। খুব জটিল হলে labelling দিয়ে মিলিয়ে নাও।',
      'Option-এ যদি দুটো কাছাকাছি সংখ্যা থাকে (যেমন 16 আর 18), বুঝবে প্রশ্নকর্তা কোনো একটা দল (সাধারণত বড় ত্রিভুজ বা হেলানো বর্গ) বাদ পড়ার ফাঁদ পেতেছেন — সেই দলটা আবার দেখো।',
    ],
    exs: [exOf('apexh', 17), exOf('nonsq', 18)],
  },
];

const PT = (name, identify, method, ex, types_, shortcut, trap) => ({ name, identify, method, ex, types: types_, ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'গোনার প্রশ্নে আসল কাজ: কিছু বাদ না দেওয়া, কিছু দুবার না গোনা — তাই একটা নিয়ম ধরে (ঘর, সাইজ বা নাম) গোনো।',
    'ঘর-গোনা (region) পদ্ধতি: ছোট ঘরে নম্বর দাও, তারপর Total = T1 + T2 + T3 + … (Tk = ঠিক k টি পাশাপাশি ঘর জুড়ে তৈরি ত্রিভুজ)। দুই কর্ণ আঁকা আয়ত: 4 + 4 = 8।',
    'ত্রিভুজ = তিনটি বিন্দু যাদের প্রতিটি জোড়া একই আঁকা রেখায়; তিনটি এক লাইনে হলে ত্রিভুজ নয়।',
    'আয়তক্ষেত্র = দুটি খাড়া রেখা × দুটি আড়াআড়ি রেখা; বর্গও আয়তক্ষেত্র।',
    'শীর্ষ থেকে রেখা → C(বিন্দু, 2) = n(n + 1)/2; সমান্তরাল রেখা = নতুন ভূমি।',
    'সরলরেখা: এক টানে সোজা যতটা = একটা রেখা।',
    'হেলানো বর্গ ও উল্টো ত্রিভুজ সবচেয়ে বেশি বাদ পড়ে — আলাদা দলে খোঁজো।',
    'প্রতিসম ছবিতে এক ভাগ গুনে গুণ করো।',
    'সূত্রগুলো combination থেকে আসে: কোন জিনিস বাছলে আকৃতি ঠিক হয়, সেটা গুনলেই হয়।',
  ],
  patterns: [
    PT('শীর্ষ থেকে n রেখা', 'দেখলেই বুঝবে: এক কোণা থেকে ভূমিতে কয়েকটি রেখা।', ['ভূমির ভাগ n গোনো', 'n(n + 1)/2'], exOf('apex', 31), ['apex'], 'n(n + 1)/2'),
    PT('শীর্ষ-রেখা + সমান্তরাল রেখা', 'দেখলেই বুঝবে: ভূমির সমান্তরাল আড়াআড়ি রেখাও আছে।', ['n(n + 1)/2 বের করো', '× (সমান্তরাল রেখা + 1)'], exOf('apexh', 32), ['apexh'], '(m + 1) × n(n + 1)/2', 'ভূমিটাকে না গোনা'),
    PT('দুই কর্ণ আঁকা আয়ত', 'দেখলেই বুঝবে: আয়ত/বর্গে X আঁকা।', ['ছোট 4 + বড় 4 = 8', 'ভাগ থাকলে ব্লক ধরে গোনো'], exOf('rectdiag', 33), ['rectdiag'], 'প্রতিটি X-আয়ত = 8'),
    PT('মধ্যবিন্দু যোগ করা বর্গ', 'দেখলেই বুঝবে: বর্গের ভেতরে হেলানো ডায়মন্ড।', ['কোণার 4টি ত্রিভুজ', 'কর্ণ/মাঝরেখা থাকলে ভেতরের ত্রিভুজ সাইজ ধরে'], exOf('rectdiag', 34), ['rectdiag', 'mixed']),
    PT('ভাগ করা সমবাহু ত্রিভুজ', 'দেখলেই বুঝবে: ত্রিভুজের ভেতর ছোট ছোট ত্রিভুজের জাল।', ['ওপরমুখী সাইজ ধরে', 'নিচমুখী আলাদা'], exOf('trigrid', 35), ['trigrid'], '[n(n + 2)(2n + 1)/8]', 'উল্টো ত্রিভুজ বাদ দেওয়া'),
    PT('বারবার মধ্যবিন্দু যোগ', 'দেখলেই বুঝবে: ত্রিভুজের ভেতর ত্রিভুজ, তার ভেতর আবার।', ['প্রতি ধাপে +4'], exOf('trigrid', 36), ['trigrid'], '4L + 1'),
    PT('পাঁচকোণা তারা / পঞ্চভুজ', 'দেখলেই বুঝবে: পঞ্চভুজ ও তার কর্ণ।', ['শুধু তারা = 10', 'পঞ্চভুজ + সব কর্ণ = 35'], exOf('polystar', 37), ['polystar'], 'মুখস্থ: 10 ও 35'),
    PT('ষড়ভুজ ও ছয়কোণা তারা', 'দেখলেই বুঝবে: ষড়ভুজ, দুটো উল্টো ত্রিভুজ।', ['প্রতিসাম্য দিয়ে এক ভাগ ×6', 'কেন্দ্রের আকৃতি আলাদা'], exOf('polystar', 38), ['polystar']),
    PT('দুই শীর্ষ থেকে রেখা', 'দেখলেই বুঝবে: দুটো কোণা থেকে রেখা, ভেতরে কাটাকাটি।', ['বিন্দুর নাম দাও', 'labelling পদ্ধতিতে গোনো'], exOf('twocev', 39), ['twocev'], undefined, 'দুই সূত্রের যোগফল বসিয়ে দেওয়া'),
    PT('জটিল বর্গ-ছবিতে ত্রিভুজ', 'দেখলেই বুঝবে: বর্গে কর্ণ, মাঝরেখা, কোণা থেকে রেখা মিলেমিশে।', ['নাম দাও', 'ছোট থেকে বড় সাইজ'], exOf('mixed', 40), ['mixed']),
    PT('জালে বর্গ', 'দেখলেই বুঝবে: সমান ছোট বর্গের জাল, প্রশ্ন "squares"।', ['প্রতিটি সাইজ k: (m − k + 1)(n − k + 1)', 'যোগ করো'], exOf('sqgrid', 41), ['sqgrid'], 'n × n: n(n + 1)(2n + 1)/6'),
    PT('জালে আয়তক্ষেত্র', 'দেখলেই বুঝবে: প্রশ্ন "rectangles"।', ['খাড়া ও আড়াআড়ি রেখা গোনো', 'C(·, 2) × C(·, 2)'], exOf('rectgrid', 42), ['rectgrid'], 'C(m + 1, 2) × C(n + 1, 2)', 'ছোট ঘর গুনে থেমে যাওয়া'),
    PT('বর্গ নয় এমন আয়ত', 'দেখলেই বুঝবে: "rectangles which are not squares"।', ['মোট আয়ত', '− বর্গ'], exOf('nonsq', 43), ['nonsq']),
    PT('হেলানো বর্গ', 'দেখলেই বুঝবে: কর্ণ বা মধ্যবিন্দু-রেখা দিয়ে ডায়মন্ড।', ['সোজা বর্গ গোনো', 'হেলানো বর্গ আলাদা গোনো'], exOf('sqmixed', 44), ['sqmixed'], undefined, 'হেলানো বর্গ বাদ দেওয়া'),
    PT('সরলরেখা গোনা', 'দেখলেই বুঝবে: "straight lines" বা "minimum lines to draw"।', ['দিক ধরে দল করো', 'একটানা রেখা = 1'], exOf('lines', 45), ['lines'], undefined, 'ছেদবিন্দুতে রেখা ভেঙে দুবার গোনা'),
  ],
  mistakes: [
    'শুধু ছোট (চোখে পড়া) আকৃতি গুনে থেমে যাওয়া।',
    'উল্টো ত্রিভুজ বা হেলানো বর্গ বাদ দেওয়া।',
    'একই আকৃতি দুবার গোনা — নিয়ম (সাইজ/নাম) না মেনে গোনায়।',
    'সমান্তরাল-রেখার প্রশ্নে ভূমিটাকে না গোনা।',
    'দুই শীর্ষ থেকে রেখায় সূত্র যোগ করে দেওয়া।',
    'সরলরেখা ছেদবিন্দুতে ভেঙে গোনা।',
    'বর্গ নয় এমন আয়ত চাইলে বর্গ বাদ না দেওয়া।',
  ],
  revise: [
    'Lines from apex (n base parts): n(n + 1)/2',
    'With m parallel lines: (m + 1) × n(n + 1)/2',
    'Rectangle with both diagonals = 8 triangles',
    'Triangle grid of side n: [n(n + 2)(2n + 1)/8] → 5, 13, 27, 48',
    'Pentagram = 10; pentagon + all diagonals = 35',
    'Squares in n × n grid = 1² + 2² + … + n²',
    'Rectangles in m × n grid = C(m + 1, 2) × C(n + 1, 2)',
    'Non-square rectangles = rectangles − squares',
    'Mid-points joined L times (middle triangle) = 4L + 1',
    'Count by size or by labels — never by eye only',
  ],
};

const calcs = [
  {
    id: 'apex', name: 'শীর্ষ-রেখা ত্রিভুজ', fields: [{ k: 'k', l: 'শীর্ষ থেকে রেখা', d: 3 }, { k: 'm', l: 'ভূমির সমান্তরাল রেখা', d: 1 }],
    run: ({ k, m }) => { if (![k, m].every((x) => Number.isInteger(x) && x >= 0 && x < 50)) return null; const n = k + 1, a = (n * (n + 1)) / 2; return { ans: `${a * (m + 1)}টি ত্রিভুজ`, steps: [`ভূমির ভাগ n = ${k} + 1 = ${n}`, `এক ভূমিতে n(n + 1)/2 = ${a}`, `ভূমি মোট ${m} + 1 = ${m + 1}টি`, `মোট = ${a} × ${m + 1} = ${a * (m + 1)}`] }; },
  },
  {
    id: 'grid', name: 'জালে বর্গ ও আয়ত', fields: [{ k: 'm', l: 'কলাম (ঘর)', d: 4 }, { k: 'n', l: 'সারি (ঘর)', d: 3 }],
    run: ({ m, n }) => { if (![m, n].every((x) => Number.isInteger(x) && x >= 1 && x < 60)) return null; let s = 0; const parts = []; for (let k = 1; k <= Math.min(m, n); k++) { s += (m - k + 1) * (n - k + 1); parts.push((m - k + 1) * (n - k + 1)); } const r = C2(m + 1) * C2(n + 1); return { ans: `বর্গ ${s}, আয়ত ${r}, বর্গ নয় এমন আয়ত ${r - s}`, steps: [`বর্গ = ${parts.join(' + ')} = ${s}`, `আয়ত = C(${m + 1}, 2) × C(${n + 1}, 2) = ${C2(m + 1)} × ${C2(n + 1)} = ${r}`, `বর্গ নয় = ${r} − ${s} = ${r - s}`] }; },
  },
  {
    id: 'trigrid', name: 'ভাগ করা ত্রিভুজ', fields: [{ k: 'n', l: 'প্রতিটি বাহুর ভাগ n', d: 4 }],
    run: ({ n }) => { if (!Number.isInteger(n) || n < 1 || n > 100) return null; const t = Math.floor((n * (n + 2) * (2 * n + 1)) / 8); return { ans: `${t}টি ত্রিভুজ`, steps: [`n(n + 2)(2n + 1)/8 = ${n} × ${n + 2} × ${2 * n + 1} / 8 = ${(n * (n + 2) * (2 * n + 1)) / 8}`, `পূর্ণসংখ্যা অংশ = ${t}`] }; },
  },
];

export default { id: 'counting', icon: '△', en: 'Counting Figures (Triangles, Squares, Lines)', bn: 'ছবিতে আকৃতি গোনা', color: '#b45309', types, lessons, notes, calcs };
