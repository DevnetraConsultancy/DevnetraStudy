import { ri, pick, gcd, fmt as f, mk, mkS } from '../util.js';
import { svg, fit, line, circle, dot, text, seglabel, angle, right } from '../fig.js';

// length a + b√3 as an exam-style string: "5√3 m", "4(3 + √3) m", "7(√3 − 1) m"
const S = (a, b, u = ' m') => {
  const r = (k) => (k === 1 ? '√3' : `${k}√3`);
  if (!(a + b * Math.sqrt(3) > 0)) return null;
  if (b === 0) return `${a}${u}`;
  if (a === 0) return `${b < 0 ? '−' : ''}${r(Math.abs(b))}${u}`;
  const g = gcd(Math.abs(a), Math.abs(b)), A = a / g, B = b / g;
  const inner = B > 0 ? (A > 0 ? `${A} + ${r(B)}` : `${r(B)} − ${-A}`) : `${A} − ${r(-B)}`;
  return g === 1 ? `${inner}${u}` : `${g}(${inner})${u}`;
};
// typical-mistake neighbours of a + b√3 (used after the specific distractors)
const dis = (a, b) => (b === 0 ? [S(0, a), S(2 * a, 0), S(0, 2 * a), S(a + 1, 0)] : a === 0 ? [S(b, 0), S(0, 3 * b), S(0, 2 * b), S(3 * b, 0)] : [S(a, -b), S(b, a), S(2 * a, 2 * b), S(a, 0), S(0, b)]);
const ok = (a, b) => a > 0 || b > 0 && a + b * Math.sqrt(3) > 0;
const W = (ans, ...xs) => xs.flat().filter((x) => x && x !== ans);

const TAN = { 30: '1/√3', 45: '1', 60: '√3' };
const COT = { 30: '√3', 45: '1', 60: '1/√3' };

// ---------- figures (built only with lib/fig.js) ----------
const R3 = Math.sqrt(3);
const tn = (t) => Math.tan((t * Math.PI) / 180);
const ct = (t) => 1 / tn(t);
const nv = (a, b) => a + b * R3; // numeric value of a + b√3
const dg = (t) => `${t}°`;

// Draw a scene from math points (y up). spec:
// seg [[A, B, opt]], lab [[A, B, text, opt]] (opt.away = point name to move away from), ang [[V, A, B, text, opt]], rt [[V, A, B]],
// nm [[P, text, dx, dy]], dots [[P, opt]], dim [[A, B, text, opt]] (dimension line 28px below, opt.off = [dx, dy] px),
// txt [[P, text, opt]], sun [P]. A '?' in a label is drawn in the accent colour.
function scene(P0, sp, label, { lift = 0 } = {}) {
  const vals = Object.values(P0), xs = vals.map((p) => p[0]), ys = vals.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1;
  // keep extreme shapes readable (representative, not to scale)
  const r = w / h, sx = r < 0.75 ? 0.75 / r : 1, sy = r > 3 ? r / 3 : 1;
  const P = {};
  for (const [k, [x, y]] of Object.entries(P0)) P[k] = [x * sx, y * sy];
  const extra = lift ? [[Math.min(...xs) * sx, (Math.min(...ys) - lift * h) * sy]] : [];
  const S = fit(P, { pad: 38, extra });
  const acc = (s, o) => (o && o.accent != null ? o.accent : /\?/.test(s));
  const out = [];
  for (const [a, b, o = {}] of sp.seg || []) out.push(line(S[a], S[b], o));
  for (const [a, b, s, o = {}] of sp.dim || []) {
    const [ox, oy] = o.off || [0, 28];
    const A = [S[a][0] + ox, S[a][1] + oy], B = [S[b][0] + ox, S[b][1] + oy];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = (-(B[1] - A[1]) / L) * 5, ny = ((B[0] - A[0]) / L) * 5;
    out.push(line(A, B, { w: 1.3 }), line([A[0] - nx, A[1] - ny], [A[0] + nx, A[1] + ny], { w: 1.3 }), line([B[0] - nx, B[1] - ny], [B[0] + nx, B[1] + ny], { w: 1.3 }));
    out.push(seglabel(A, B, s, { away: S[a], accent: acc(s, o), size: 14 }));
  }
  for (const [v, a, b] of sp.rt || []) out.push(right(S[v], S[a], S[b]));
  for (const [v, a, b, s, o = {}] of sp.ang || []) out.push(angle(S[v], S[a], S[b], s, o));
  for (const [p, o = {}] of sp.dots || []) out.push(dot(S[p], o));
  for (const p of sp.sun || []) out.push(circle(S[p], 11, { fill: true, accent: true, w: 2 }));
  for (const [a, b, s, o = {}] of sp.lab || []) out.push(seglabel(S[a], S[b], s, { size: 14, ...o, away: o.away ? S[o.away] : undefined, accent: acc(s, o) }));
  for (const [p, s, dx = 0, dy = 0] of sp.nm || []) out.push(text(S[p], s, { dx, dy, bold: true, size: 14 }));
  for (const [p, s, o = {}] of sp.txt || []) out.push(text(S[p], s, { size: 14, ...o, accent: acc(s, o) }));
  return svg(out, label);
}

// Tower FT (foot F at x = 0, top T at height h) with ground points obs [{ n, x, t, r }] joined to the top by sight lines.
// o: hl (tower label), top, foot, dep (angles of depression drawn at the top), gl [[p, q, text]] ground labels,
//    dim [[p, q, text]] dimension lines, sun, more(P, sp) for extra parts, label.
function towerFig(h, obs, o = {}) {
  const T = o.top || 'A', F = o.foot || 'B';
  const P = { [T]: [0, h], [F]: [0, 0] };
  const xs = [0, ...obs.map((q) => q.x)], lo = Math.min(...xs), hi = Math.max(...xs), span = hi - lo || h;
  P.g1 = [lo - span * 0.12, 0];
  P.g2 = [hi + span * 0.12, 0];
  const left = obs.filter((q) => q.x < 0), right = obs.filter((q) => q.x > 0);
  const sp = { seg: [['g1', 'g2', { w: 2 }], [F, T, { w: 4.5 }]], ang: [], lab: [], dim: [], txt: [], dots: [], sun: [], nm: [[T, T, 0, -15], [F, F, 0, 18]], rt: [[F, T, left.length ? 'g1' : 'g2']] };
  if (o.dep) {
    if (left.length) { P.hl = [lo, h]; sp.seg.push([T, 'hl', { w: 1.5, dash: true }]); }
    if (right.length) { P.hr = [hi, h]; sp.seg.push([T, 'hr', { w: 1.5, dash: true }]); }
  }
  for (const q of obs) {
    P[q.n] = [q.x, 0];
    sp.seg.push([q.n, T, { accent: true, w: 2.2 }]);
    sp.nm.push([q.n, q.n, 0, 18]);
    if (q.t) sp.ang.push(o.dep ? [T, q.x < 0 ? 'hl' : 'hr', q.n, q.t, { r: q.r || 26 }] : [q.n, F, T, q.t, { r: q.r || 26 }]);
  }
  if (o.hl) sp.lab.push([F, T, o.hl, { away: (left[0] || obs[0] || {}).n }]);
  for (const [a, b, s] of o.gl || []) sp.lab.push([a, b, s, { away: T }]);
  for (const [a, b, s] of o.dim || []) sp.dim.push([a, b, s]);
  if (o.sun && obs[0]) {
    const q = obs[0];
    P.sun = [-q.x * 0.28, h * 1.28];
    sp.seg.push([T, 'sun', { accent: true, w: 1.6, dash: true }]);
    sp.sun.push('sun');
  }
  if (o.more) o.more(P, sp);
  return scene(P, sp, o.label || 'টাওয়ার, মাটির বিন্দু ও দৃষ্টিরেখা', { lift: (o.dim || []).length || o.lift ? 0.34 : 0 });
}

// Right triangle on level ground: O (ground end), V (foot of the vertical), T (top). OT = ladder / string / cable.
// o: names, hyp, vert, base (labels), angTxt, wallAng (angle drawn at T with the wall), wall, kite, label.
function hypFig(L, t, o = {}) {
  const c = L * Math.cos((t * Math.PI) / 180), s = L * Math.sin((t * Math.PI) / 180);
  const [On, Vn, Tn] = o.names || ['A', 'B', 'C'];
  const P = { [On]: [0, 0], [Vn]: [c, 0], [Tn]: [c, s], g1: [-c * 0.15, 0], g2: [c * 1.18, 0] };
  const sp = { seg: [['g1', 'g2', { w: 2 }], [On, Tn, { accent: true, w: 3.5 }]], rt: [[Vn, On, Tn]], ang: [], lab: [], dots: [], nm: [[On, On, -4, 18], [Vn, Vn, 8, 18], [Tn, Tn, -14, -8]] };
  if (o.wall) { P.w2 = [c, s * 1.15]; sp.seg.push([Vn, 'w2', { w: 5 }]); } else sp.seg.push([Vn, Tn, { w: 1.6, dash: true }]);
  if (o.kite) sp.dots.push([Tn, { accent: true, r: 6 }]);
  sp.ang.push(o.wallAng ? [Tn, Vn, On, o.angTxt, { r: 30 }] : [On, Vn, Tn, o.angTxt, { r: 30 }]);
  if (o.hyp) sp.lab.push([On, Tn, o.hyp, { away: Vn }]);
  if (o.vert) sp.lab.push([Vn, Tn, o.vert, { away: On }]);
  if (o.base) sp.lab.push([On, Vn, o.base, { away: Tn }]);
  return scene(P, sp, o.label || 'সমকোণী ত্রিভুজ: মাটি, খাড়া রেখা ও অতিভুজ');
}

// Aeroplane flying horizontally at height h, seen from O first at angle a1 (point P) and later at a2 (point Q).
function planeFig(h, a1, a2, hl, ql) {
  const x1 = h * ct(a1), x2 = h * ct(a2);
  const P = { O: [0, 0], P: [x1, h], Q: [x2, h], F: [x1, 0], G: [x2, 0], f1: [x1 - (x2 - x1) * 0.35, h], f2: [x2 + (x2 - x1) * 0.2, h], g1: [-x2 * 0.08, 0], g2: [x2 * 1.12, 0] };
  return scene(P, {
    seg: [['g1', 'g2', { w: 2 }], ['f1', 'f2', { w: 1.4, dash: true }], ['P', 'F', { w: 1.4, dash: true }], ['Q', 'G', { w: 1.4, dash: true }], ['O', 'P', { accent: true, w: 2.2 }], ['O', 'Q', { accent: true, w: 2.2 }]],
    rt: [['F', 'O', 'P']], ang: [['O', 'g2', 'P', dg(a1), { r: 24 }], ['O', 'g2', 'Q', dg(a2), { r: 64 }]], dots: [['P', { accent: true, r: 6 }], ['Q', { accent: true, r: 6 }]],
    lab: [['F', 'P', hl, { away: 'O' }], ['P', 'Q', ql, { away: 'O' }]], nm: [['O', 'O', 0, 18], ['P', 'P', -4, -28], ['Q', 'Q', 0, -28]],
  }, `বিমান ${hl} উচ্চতায় P থেকে Q-তে; O থেকে কোণ ${a1}° থেকে ${a2}°; PQ = ?`);
}

// From a raised point E (roof / hill top / bridge) at height h: horizontal dashed line, sight lines to points of a vertical at distance X.
// Used for building–tower, hill–pole and two-tower figures.
function bldgFig(h, X, H, o = {}) {
  const bw = X * 0.16;
  const P = { E: [0, h], B0: [0, 0], B1: [-bw, 0], B2: [-bw, h], D: [X, 0], C: [X, H], M: [X, h], g1: [-bw - X * 0.12, 0], g2: [X * 1.12, 0] };
  const sp = { seg: [['g1', 'g2', { w: 2 }], ['B1', 'B2', { w: 2.5 }], ['B2', 'E', { w: 2.5 }], ['E', 'B0', { w: 2.5 }], ['D', 'C', { w: 4.5 }], ['E', 'M', { w: 1.5, dash: true }]], ang: [], lab: [], dim: [], txt: [], dots: [], nm: [] };
  if (o.up) { sp.seg.push(['E', 'C', { accent: true, w: 2.2 }]); sp.ang.push(['E', 'M', 'C', o.up, { r: 30 }]); }
  if (o.down) { sp.seg.push(['E', 'D', { accent: true, w: 2.2 }]); sp.ang.push(['E', 'M', 'D', o.down, { r: o.down2 ? 24 : 30 }]); }
  if (o.down2) { sp.seg.push(['E', 'C', { accent: true, w: 2.2 }]); sp.ang.push(['E', 'M', 'C', o.down2, { r: 60 }]); }
  if (o.hl) sp.lab.push(['B1', 'B2', o.hl, { away: 'E' }]);
  if (o.Hl) sp.lab.push(['D', 'C', o.Hl, { away: 'E' }]);
  if (o.xl) sp.lab.push(['B0', 'D', o.xl, { away: 'E' }]);
  if (o.names) { const [e, f, c, d] = o.names; sp.nm.push(['E', e, -10, -14], ['B0', f, 0, 18], ['C', c, 12, -8], ['D', d, 10, 18]); }
  if (o.more) o.more(P, sp);
  return scene(P, sp, o.label || 'বাড়ির ছাদ থেকে টাওয়ার: উন্নতি ও অবনতি কোণ');
}

const types = [
  {
    id: 'tower', lvl: 1, bn: 'একটি কোণ থেকে উচ্চতা/দূরত্ব',
    gen() {
      const t = pick([30, 45, 60]), k = ri(2, 30), dep = Math.random() < 0.5;
      if (Math.random() < 0.5) {
        // height from distance: h = d tanθ
        const d = t === 30 ? 3 * k : k, [a, b] = t === 30 ? [0, k] : t === 60 ? [0, k] : [k, 0];
        const ans = S(a, b);
        const en = dep
          ? `From the top of a tower, the angle of depression of a point on the ground ${d} m from its foot is ${t}°. Find the height of the tower.`
          : `The angle of elevation of the top of a tower from a point ${d} m away from its foot is ${t}°. Find the height of the tower.`;
        const bn = dep
          ? `একটি টাওয়ারের চূড়া থেকে তার পাদদেশ থেকে ${d} মিটার দূরের একটি বিন্দুর অবনতি কোণ ${t}°। টাওয়ারের উচ্চতা কত?`
          : `টাওয়ারের পাদদেশ থেকে ${d} মিটার দূরের একটি বিন্দু থেকে চূড়ার উন্নতি কোণ ${t}°। টাওয়ারের উচ্চতা কত?`;
        return mkS({
          fig: towerFig(d * tn(t), [{ n: 'P', x: -d, t: dg(t) }], { dep, hl: '?', gl: [['P', 'B', `${d} m`]], label: `টাওয়ার AB, P থেকে দূরত্ব ${d} মিটার, কোণ ${t}°, উচ্চতা ?` }),
          en, bn, ans, wrong: W(ans, t === 30 ? S(0, 3 * k) : t === 60 ? S(k, 0) : S(0, k), dis(a, b)),
          steps: [dep ? 'অবনতি কোণ = নিচের বিন্দু থেকে উন্নতি কোণ (একান্তর কোণ)' : 'tan θ = উচ্চতা/দূরত্ব', `h = ${d} × tan ${t}° = ${d} × ${TAN[t]}`, `h = ${ans}`],
          trick: 'ভাগ পদ্ধতি: উচ্চতা : দূরত্ব = 30°-এ 1 : √3, 45°-এ 1 : 1, 60°-এ √3 : 1 — দূরত্বকে সেই ভাগে বসাও, tan লেখার দরকার নেই।',
        });
      }
      const h = t === 60 ? 3 * k : k, [a, b] = t === 45 ? [k, 0] : [0, k];
      const ans = S(a, b);
      return mkS({
        fig: towerFig(h, [{ n: 'P', x: -h * ct(t), t: dg(t) }], { dep, hl: `${h} m`, gl: [['P', 'B', '?']], label: `উচ্চতা ${h} মিটার, কোণ ${t}°, দূরত্ব ?` }),
        en: dep ? `From the top of a ${h} m high cliff, the angle of depression of a boat is ${t}°. How far is the boat from the foot of the cliff?` : `The top of a ${h} m high pole is seen at an angle of elevation of ${t}° from a point on the ground. Find the distance of the point from the foot of the pole.`,
        bn: dep ? `${h} মিটার উঁচু খাড়া পাহাড়ের চূড়া থেকে একটি নৌকার অবনতি কোণ ${t}°। পাহাড়ের পাদদেশ থেকে নৌকা কত দূরে?` : `মাটির একটি বিন্দু থেকে ${h} মিটার উঁচু খুঁটির মাথার উন্নতি কোণ ${t}°। খুঁটির গোড়া থেকে বিন্দুটি কত দূরে?`,
        ans, wrong: W(ans, t === 30 ? S(k, 0) : t === 60 ? S(0, 3 * k) : S(0, k), dis(a, b)),
        steps: ['cot θ = দূরত্ব/উচ্চতা', `দূরত্ব = ${h} × cot ${t}° = ${h} × ${COT[t]}`, `= ${ans}`],
        trick: '1/√3 দিয়ে গুণ = √3 দিয়ে গুণ করে 3 দিয়ে ভাগ; যেমন 15/√3 = 5√3।',
      });
    },
  },
  {
    id: 'shadow', lvl: 1, bn: 'ছায়া ও সূর্যের উন্নতি কোণ',
    gen() {
      const t = pick([30, 45, 60]), k = ri(2, 30);
      if (Math.random() < 0.5) {
        const [ph, sh] = t === 30 ? [S(k, 0, ''), S(0, k, '')] : t === 60 ? [S(0, k, ''), S(k, 0, '')] : [S(k, 0, ''), S(k, 0, '')];
        const hN = t === 60 ? k * R3 : k, rat = { 30: '1 : √3', 45: '1 : 1', 60: '√3 : 1' }[t], asR = Math.random() < 0.3;
        return mk({
          fig: towerFig(hN, [{ n: 'C', x: -hN * ct(t), t: '?' }], { sun: true, hl: asR ? 'h' : `${ph} m`, gl: [['C', 'B', asR ? 's' : `${sh} m`]], label: 'খুঁটি AB, ছায়া BC, সূর্যের উন্নতি কোণ ?' }),
          en: asR ? `The ratio of the height of a pole to the length of its shadow is ${rat}. Find the angle of elevation of the sun.` : `A pole ${ph} m high casts a shadow ${sh} m long on level ground. Find the angle of elevation of the sun.`,
          bn: asR ? `একটি খুঁটির উচ্চতা ও তার ছায়ার দৈর্ঘ্যের অনুপাত ${rat}। সূর্যের উন্নতি কোণ কত?` : `${ph} মিটার উঁচু একটি খুঁটির ছায়া সমতল মাটিতে ${sh} মিটার লম্বা। সূর্যের উন্নতি কোণ কত?`,
          ans: t, unit: '°', wrong: [90 - t === t ? 60 : 90 - t, t === 45 ? 30 : 45, 90],
          steps: ['tan θ = খুঁটির উচ্চতা/ছায়ার দৈর্ঘ্য', `tan θ = ${ph}/${sh} = ${TAN[t]}`, `θ = ${t}°`],
          trick: 'ছায়া উচ্চতার √3 গুণ → 30°; সমান → 45°; উচ্চতা ছায়ার √3 গুণ → 60°।',
        });
      }
      const h = t === 60 ? 3 * k : k, [a, b] = t === 45 ? [k, 0] : [0, k];
      const ans = S(a, b);
      return mkS({
        fig: towerFig(h, [{ n: 'C', x: -h * ct(t), t: dg(t) }], { sun: true, hl: `${h} m`, gl: [['C', 'B', '?']], label: `গাছ AB = ${h} মিটার, সূর্যের কোণ ${t}°, ছায়া BC = ?` }),
        en: `Find the length of the shadow of a ${h} m tall tree when the sun's altitude is ${t}°.`,
        bn: `সূর্যের উন্নতি কোণ ${t}° হলে ${h} মিটার লম্বা গাছের ছায়ার দৈর্ঘ্য কত?`,
        ans, wrong: W(ans, t === 30 ? S(k, 0) : t === 60 ? S(0, 3 * k) : S(0, k), dis(a, b)),
        steps: ['ছায়া = উচ্চতা × cot θ', `= ${h} × ${COT[t]}`, `= ${ans}`],
        trick: 'ছায়া = h cot θ: 30° → h√3, 45° → h, 60° → h/√3 (= h√3/3) — সরাসরি লেখো।',
      });
    },
  },
  {
    id: 'ladder', lvl: 1, bn: 'মই / ঘুড়ির সুতো (sin, cos)',
    gen() {
      const k = ri(2, 25), t = pick([30, 60]), mode = pick(['h', 'foot', 'len']);
      if (mode === 'len') {
        // kite: height given, string length = h / sinθ
        const h = t === 60 ? 3 * k : k, [a, b] = t === 30 ? [2 * k, 0] : [0, 2 * k];
        const ans = S(a, b);
        return mkS({
          fig: hypFig(h / Math.sin((t * Math.PI) / 180), t, { kite: true, names: ['O', 'B', 'K'], angTxt: dg(t), vert: `${h} m`, hyp: '?', label: `ঘুড়ি K, উচ্চতা ${h} মিটার, সুতো OK = ?, কোণ ${t}°` }),
          en: `A kite is flying at a height of ${h} m. Its string makes an angle of ${t}° with the ground. Find the length of the string (assume it is straight).`,
          bn: `একটি ঘুড়ি ${h} মিটার উচ্চতায় উড়ছে। সুতো মাটির সঙ্গে ${t}° কোণ করেছে। সুতোর দৈর্ঘ্য কত (সুতো টানটান)?`,
          ans, wrong: W(ans, t === 30 ? [S(0, k), S(k, 0)] : [S(0, k), S(2 * k * 3, 0)], dis(a, b)),
          steps: ['sin θ = উচ্চতা/সুতোর দৈর্ঘ্য', `সুতো = ${h} ÷ sin ${t}° = ${h} ÷ ${t === 30 ? '1/2' : '√3/2'}`, t === 30 ? `= ${h} × 2 = ${ans}` : `= ${2 * h}/√3 = ${ans}`],
          trick: 'সুতো/মই সবসময় অতিভুজ — তাই sin বা cos লাগবে, tan নয়।',
        });
      }
      const l = 2 * k, hi = mode === 'h';
      // height = l sinθ, foot = l cosθ
      const useSqrt = (t === 60) === hi;
      const [a, b] = useSqrt ? [0, k] : [k, 0];
      const ans = S(a, b), wa = Math.random() < 0.35; // wa: angle given with the WALL (PYQ trap)
      const [ob, obB] = pick([['ladder', 'মই'], ['ladder', 'মই'], ['pole', 'খুঁটি'], ['plank', 'তক্তা']]);
      return mkS({
        fig: hypFig(l, t, { wall: true, wallAng: wa, names: ['A', 'B', 'C'], angTxt: dg(wa ? 90 - t : t), hyp: `${l} m`, vert: hi ? '?' : '', base: hi ? '' : '?', label: `${obB} AC = ${l} মিটার দেওয়াল BC-তে হেলানো, ${wa ? 'দেওয়ালের' : 'মাটির'} সঙ্গে কোণ ${wa ? 90 - t : t}°` }),
        en: `A ${l} m long ${ob} rests against a vertical wall making an angle of ${wa ? 90 - t : t}° with the ${wa ? 'wall' : 'ground'}. Find the ${hi ? 'height of the point where it touches the wall' : 'distance of its foot from the wall'}.`,
        bn: `${l} মিটার লম্বা একটি ${obB} খাড়া দেওয়ালে হেলান দিয়ে ${wa ? 'দেওয়ালের' : 'মাটির'} সঙ্গে ${wa ? 90 - t : t}° কোণ করে আছে। ${hi ? `${obB} দেওয়ালের কত উচ্চতায় ছুঁয়েছে` : `${obB}-এর গোড়া দেওয়াল থেকে কত দূরে`}?`,
        ans, wrong: W(ans, useSqrt ? S(k, 0) : S(0, k), S(l, 0), dis(a, b)),
        steps: [...(wa ? [`দেওয়ালের সঙ্গে ${90 - t}° → মাটির সঙ্গে কোণ = 90° − ${90 - t}° = ${t}°`] : []), hi ? 'sin θ = উচ্চতা/মইয়ের দৈর্ঘ্য' : 'cos θ = গোড়ার দূরত্ব/মইয়ের দৈর্ঘ্য', `= ${l} × ${hi ? 'sin' : 'cos'} ${t}° = ${l} × ${useSqrt ? '√3/2' : '1/2'}`, `= ${ans}`],
        trick: wa ? 'কোণ দেওয়ালের সঙ্গে দিলে আগে 90° থেকে বাদ দাও; 30°-এর বিপরীত বাহু = অতিভুজের অর্ধেক।' : '30-60-90-তে বাহু 1 : √3 : 2 — 30°-এর বিপরীত বাহু = মই/2, 60°-এর বিপরীত = মই × √3/2।',
      });
    },
  },
  {
    id: 'twopt', lvl: 2, bn: 'একই দিকে দুই বিন্দু থেকে উচ্চতা',
    gen() {
      const k = ri(2, 30), d = 2 * k; const [oe, ob, ol] = pick([['tower', 'টাওয়ারের', 'টাওয়ারে'], ['pillar', 'স্তম্ভের', 'স্তম্ভে'], ['temple', 'মন্দিরের', 'মন্দিরে'], ['minaret', 'মিনারের', 'মিনারে'], ['building', 'বাড়ির', 'বাড়িতে']]);
      const P = { '30,60': [0, k], '30,45': [k, k], '45,60': [3 * k, k] };
      const key = pick(Object.keys(P)), [al, be] = key.split(',').map(Number), [a, b] = P[key];
      const ans = S(a, b);
      const den = { '30,60': '√3 − 1/√3 = 2/√3', '30,45': '√3 − 1', '45,60': '1 − 1/√3 = (√3 − 1)/√3' }[key];
      const mid = { '30,60': `h = ${d} × √3/2`, '30,45': `h = ${d}/(√3 − 1) = ${d}(√3 + 1)/2`, '45,60': `h = ${d}√3/(√3 − 1) = ${d}√3(√3 + 1)/2` }[key];
      if (Math.random() < 0.35) {
        // reverse: height known, find how far apart the two points are
        const HS = { '30,60': [0, k], '30,45': [k, 0], '45,60': [3 * k, 0] }[key], Dv = { '30,60': [2 * k, 0], '30,45': [-k, k], '45,60': [3 * k, -k] }[key];
        const hs = S(...HS), dans = S(...Dv), hv = nv(...HS);
        return mkS({
          fig: towerFig(hv, [{ n: 'C', x: -hv * ct(al), t: dg(al) }, { n: 'D', x: -hv * ct(be), t: dg(be), r: 22 }], { hl: hs, gl: [['C', 'D', '?']], label: `${oe} AB = ${hs}, C ও D থেকে কোণ ${al}° ও ${be}°, CD = ?` }),
          en: `A man standing at a point C sees the top of a ${hs.replace(' m', '')} m high ${oe} at an angle of elevation of ${al}°. He walks towards it to a point D, from where the angle of elevation is ${be}°. How far did he walk?`,
          bn: `C বিন্দু থেকে একজন লোক ${hs.replace(' m', '')} মিটার উঁচু ${ob} চূড়া ${al}° উন্নতি কোণে দেখে। সে ${ob} দিকে হেঁটে D বিন্দুতে গেলে কোণ হয় ${be}°। সে কত দূর হাঁটল?`,
          ans: dans, wrong: W(dans, S(...HS.map((v) => 2 * v)), S(Dv[0], -Dv[1]), S(...HS), dis(...Dv)),
          steps: [`CB = h cot ${al}° = ${hs.replace(' m', '')} × ${COT[al]}`, `DB = h cot ${be}° = ${hs.replace(' m', '')} × ${COT[be]}`, `CD = h(cot ${al}° − cot ${be}°) = h(${den})`, `= ${dans}`],
          trick: key === '30,60' ? '30° → 60°: হাঁটা পথ = 2h/√3 (h = k√3 হলে সোজা 2k)।' : 'হাঁটা পথ = h(cot ছোট কোণ − cot বড় কোণ) — এক লাইনে।',
        });
      }
      const hv = nv(a, b);
      return mkS({
        fig: towerFig(hv, [{ n: 'C', x: -hv * ct(al), t: dg(al) }, { n: 'D', x: -hv * ct(be), t: dg(be), r: 22 }], { hl: '?', gl: [['C', 'D', `${d} m`]], label: `${oe} AB, একই দিকে C ও D থেকে কোণ ${al}° ও ${be}°, CD = ${d} মিটার, উচ্চতা ?` }),
        en: `From two points on the same side of a ${oe} and in line with its foot, the angles of elevation of its top are ${al}° and ${be}°. If the points are ${d} m apart, find the height of the ${oe}.`,
        bn: `একটি ${ob} একই পাশে, পাদদেশের সঙ্গে এক সরলরেখায় থাকা দুটি বিন্দু থেকে চূড়ার উন্নতি কোণ ${al}° ও ${be}°। বিন্দু দুটির দূরত্ব ${d} মিটার হলে ${ob} উচ্চতা কত?`,
        ans, wrong: W(ans, Object.values(P).map(([x, y]) => S(x, y)), S(a, -b), dis(a, b)),
        steps: ['উচ্চতা h হলে দূরত্ব দুটি h cot α ও h cot β', `h(cot ${al}° − cot ${be}°) = ${d}`, `cot ${al}° − cot ${be}° = ${den}`, mid, `h = ${ans}`],
        trick: '30° ও 60° হলে সরাসরি h = (√3/2) × দূরত্ব।',
      });
    },
  },
  {
    id: 'opp', lvl: 2, bn: 'টাওয়ারের দুই বিপরীত দিকে দুই বিন্দু',
    gen() {
      const k = ri(2, 20), d = 4 * k; const [oe, ob, ol] = pick([['tower', 'টাওয়ারের', 'টাওয়ারে'], ['pillar', 'স্তম্ভের', 'স্তম্ভে'], ['temple', 'মন্দিরের', 'মন্দিরে'], ['minaret', 'মিনারের', 'মিনারে'], ['building', 'বাড়ির', 'বাড়িতে']]);
      const P = { '30,60': [0, k], '45,45': [2 * k, 0], '30,45': [-2 * k, 2 * k], '45,60': [6 * k, -2 * k] };
      const key = pick(Object.keys(P)), [al, be] = key.split(',').map(Number), [a, b] = P[key];
      const ans = S(a, b);
      const sum = { '30,60': '√3 + 1/√3 = 4/√3', '45,45': '1 + 1 = 2', '30,45': '√3 + 1', '45,60': '1 + 1/√3 = (√3 + 1)/√3' }[key];
      const mid = { '30,60': `h = ${d} × √3/4`, '45,45': `h = ${d}/2`, '30,45': `h = ${d}/(√3 + 1) = ${d}(√3 − 1)/2`, '45,60': `h = ${d}√3/(√3 + 1) = ${d}√3(√3 − 1)/2` }[key];
      const same = { '30,60': [0, 2 * k], '45,45': [4 * k, 0], '30,45': [2 * k, 2 * k], '45,60': [6 * k, 2 * k] }[key];
      const hv = nv(a, b);
      return mkS({
        fig: towerFig(hv, [{ n: 'C', x: -hv * ct(al), t: dg(al) }, { n: 'D', x: hv * ct(be), t: dg(be) }], { hl: '?', dim: [['C', 'D', `${d} m`]], label: `${oe} AB-এর দুই পাশে C ও D, কোণ ${al}° ও ${be}°, CD = ${d} মিটার, উচ্চতা ?` }),
        en: `Two points lie on opposite sides of a ${oe}, in line with its foot, and are ${d} m apart. The angles of elevation of the top of the ${oe} from them are ${al}° and ${be}°. Find the height of the ${oe}.`,
        bn: `একটি ${ob} দুই বিপরীত পাশে, পাদদেশের সঙ্গে এক সরলরেখায় দুটি বিন্দু আছে; তাদের দূরত্ব ${d} মিটার। বিন্দু দুটি থেকে চূড়ার উন্নতি কোণ ${al}° ও ${be}°। ${ob} উচ্চতা কত?`,
        ans, wrong: W(ans, S(...same), Object.values(P).map(([x, y]) => S(x, y)), dis(a, b)),
        steps: ['দুই দিকের দূরত্ব h cot α ও h cot β; যোগফল = মোট দূরত্ব', `h(cot ${al}° + cot ${be}°) = ${d}`, `cot ${al}° + cot ${be}° = ${sum}`, mid, `h = ${ans}`],
        trick: 'বিপরীত দিকে হলে cot যোগ, একই দিকে হলে cot বিয়োগ।',
      });
    },
  },
  {
    id: 'move', lvl: 2, bn: 'টাওয়ারের দিকে হাঁটা (30° → 60°)',
    gen() {
      const k = ri(3, 60), d = 2 * k; const [oe, ob, ol] = pick([['tower', 'টাওয়ারের', 'টাওয়ারে'], ['pillar', 'স্তম্ভের', 'স্তম্ভে'], ['temple', 'মন্দিরের', 'মন্দিরে'], ['minaret', 'মিনারের', 'মিনারে'], ['building', 'বাড়ির', 'বাড়িতে']]);
      const mf = (walked) => towerFig(k * R3, [{ n: 'C', x: -3 * k, t: '30°' }, { n: 'D', x: -k, t: '60°', r: 22 }], { gl: [['C', 'D', walked], ['D', 'B', '?']], label: `${oe} AB, C থেকে 30°, D থেকে 60°, CD = ${walked}, DB = ?` });
      if (Math.random() < 0.5) return mk({
        fig: mf(`${d} m`),
        en: `A man observes the top of a ${oe} at an angle of elevation of 30°. After walking ${d} m towards the ${oe}, the angle becomes 60°. How much farther must he walk to reach the foot of the ${oe}?`,
        bn: `একজন লোক একটি ${ob} চূড়া 30° উন্নতি কোণে দেখে। ${ob} দিকে ${d} মিটার হাঁটার পর কোণ হয় 60°। ${ob} পাদদেশে পৌঁছাতে আর কত মিটার হাঁটতে হবে?`,
        ans: k, unit: ' m', wrong: [d, 3 * k, k * 1.5],
        steps: ['বাকি দূরত্ব x হলে h = x tan 60° = x√3', 'আবার h = (x + d) tan 30° = (x + d)/√3', `x√3 = (x + ${d})/√3 → 3x = x + ${d}`, `2x = ${d} → x = ${k} মিটার`],
        trick: '30° থেকে 60° হলে বাকি পথ = হাঁটা পথের অর্ধেক।',
      });
      const t = 2 * ri(2, 20);
      return mk({
        fig: mf(`${t} min`),
        en: `A ${pick(['car', 'bus', 'jeep'])} moving towards a ${oe} at uniform speed sees its top at elevation 30°. ${t} minutes later the elevation is 60°. How many more minutes will it take to reach the ${oe}?`,
        bn: `সমবেগে একটি ${ob} দিকে যাওয়া গাড়ি থেকে চূড়ার উন্নতি কোণ 30°। ${t} মিনিট পরে কোণ হয় 60°। ${ol} পৌঁছাতে আর কত মিনিট লাগবে?`,
        ans: t / 2, unit: ' min', wrong: [t, 2 * t, t / 3 > 0 && t % 3 === 0 ? t / 3 : t + 2],
        steps: ['30° থেকে 60°: বাকি দূরত্ব x, অতিক্রান্ত দূরত্ব = 3x − x = 2x', `2x যেতে ${t} মিনিট`, `x যেতে ${t} ÷ 2 মিনিট`, `= ${t / 2} মিনিট`],
        trick: 'দূরত্ব h√3 থেকে h/√3: অনুপাত 3 : 1, তাই হাঁটা 2 ভাগ, বাকি 1 ভাগ।',
      });
    },
  },
  {
    id: 'depress', lvl: 2, bn: 'পাহাড় থেকে দুই নৌকা (অবনতি কোণ)',
    gen() {
      const k = ri(2, 30), h = 3 * k, same = Math.random() < 0.6;
      const P = same ? { '30,60': [0, 2 * k], '45,60': [3 * k, -k], '30,45': [-h, h] } : { '30,60': [0, 4 * k], '45,60': [3 * k, k], '30,45': [h, h] };
      const key = pick(Object.keys(P)), [al, be] = key.split(',').map(Number), [a, b] = P[key];
      const ans = S(a, b);
      const op = same ? '−' : '+';
      const [ctx, cB] = pick([[`From the top of a ${h} m high lighthouse, the angles of depression of two boats`, `${h} মিটার উঁচু বাতিঘরের চূড়া থেকে তার`], [`A man on the top of a ${h} m high tower observes that the angles of depression of two cars`, `${h} মিটার উঁচু টাওয়ারের চূড়া থেকে একজন লোক দেখে তার`], [`An aeroplane flying at a height of ${h} m observes that the angles of depression of two ships`, `${h} মিটার উচ্চতায় উড়ন্ত একটি বিমান থেকে তার নিচে`]]);
      const hv = h, nearX = -hv * ct(be);
      return mkS({
        fig: towerFig(hv, same ? [{ n: 'C', x: -hv * ct(al), t: dg(al), r: 62 }, { n: 'D', x: nearX, t: dg(be), r: 24 }] : [{ n: 'C', x: -hv * ct(al), t: dg(al) }, { n: 'D', x: hv * ct(be), t: dg(be) }], { dep: true, hl: `${h} m`, ...(same ? { gl: [['C', 'D', '?']] } : { dim: [['C', 'D', '?']] }), label: `উচ্চতা ${h} মিটার, ${same ? 'একই পাশে' : 'দুই পাশে'} C ও D-এর অবনতি কোণ ${al}° ও ${be}°, CD = ?` }),
        en: `${ctx} on ${same ? 'the same side' : 'opposite sides'} of it (in line with the point directly below) are ${al}° and ${be}°. Find the distance between them.`,
        bn: `${cB} ${same ? 'একই পাশে' : 'দুই বিপরীত পাশে'} (ঠিক নিচের বিন্দুর সঙ্গে এক রেখায়) দুটি বস্তুর অবনতি কোণ ${al}° ও ${be}°। বস্তু দুটির মধ্যে দূরত্ব কত?`,
        ans, wrong: W(ans, Object.values(P).map(([x, y]) => S(x, y)), S(a, -b), dis(a, b)),
        steps: ['প্রতিটি নৌকার দূরত্ব = h × cot(অবনতি কোণ)', `দূরত্ব = ${h}(cot ${al}° ${op} cot ${be}°)`, `= ${h}(${COT[al]} ${op} ${COT[be]})`, key === '30,60' ? `= ${h} × ${same ? '2/√3' : '4/√3'} = ${ans}` : `= ${ans}`],
        trick: 'দূরত্ব = h(cot α ∓ cot β); (30°, 60°) একই দিকে → 2h/√3, দুই দিকে → 4h/√3 — h = 3k হলে উত্তর 2k√3 / 4k√3।',
      });
    },
  },
  {
    id: 'tree', lvl: 2, bn: 'ভাঙা গাছ',
    gen() {
      const t = pick([30, 60]), askTotal = Math.random() < 0.6;
      const tf = (d, dl, total) => {
        const y = d * tn(t), L = d / Math.cos((t * Math.PI) / 180);
        const P = { B: [0, 0], P: [0, y], Q: [d, 0], T0: [0, y + L], g1: [-d * 0.25, 0], g2: [d * 1.2, 0] };
        const sp = { seg: [['g1', 'g2', { w: 2 }], ['B', 'P', { w: 4.5 }], ['P', 'Q', { w: 4 }], ['P', 'T0', { w: 1.6, dash: true }]], rt: [['B', 'P', 'Q']], ang: [['Q', 'B', 'P', dg(t), { r: 28 }]],
          lab: [['B', 'Q', dl, { away: 'P' }]], nm: [['B', 'B', -4, 18], ['Q', 'Q', 4, 18], ['P', 'P', -14, 0]], dim: [] };
        if (total) sp.dim.push(['B', 'T0', '?', { off: [-30, 0] }]); else sp.lab.push(['P', 'Q', '?', { away: 'B' }]);
        return scene(P, sp, `ভাঙা গাছ: গোড়া B, ভাঙার বিন্দু P, মাথা মাটির Q-তে, BQ = ${dl}, কোণ ${t}°; ${total ? 'মূল উচ্চতা' : 'ভাঙা অংশ PQ'} = ?`);
      };
      if (askTotal) {
        const d = ri(2, 30), [a, b] = t === 30 ? [0, d] : [2 * d, d];
        const ans = S(a, b);
        return mkS({
          fig: tf(d, `${d} m`, true),
          en: `A tree breaks due to a storm and the broken part bends so that its top touches the ground ${d} m from the foot, making an angle of ${t}° with the ground. Find the original height of the tree.`,
          bn: `ঝড়ে একটি গাছ ভেঙে গেল; ভাঙা অংশের মাথা গাছের গোড়া থেকে ${d} মিটার দূরে মাটি ছুঁয়ে মাটির সঙ্গে ${t}° কোণ করেছে। গাছের আসল উচ্চতা কত?`,
          ans, wrong: W(ans, t === 30 ? [S(0, 2 * d), S(d, d)] : [S(0, d), S(2 * d, 0), S(d, d)], dis(a, b)),
          steps: t === 30
            ? [`দাঁড়িয়ে থাকা অংশ = ${d} tan 30° = ${d}/√3`, `ভাঙা অংশ (অতিভুজ) = ${d}/cos 30° = ${2 * d}/√3`, `মোট = ${3 * d}/√3 = ${ans}`]
            : [`দাঁড়িয়ে থাকা অংশ = ${d} tan 60° = ${d}√3`, `ভাঙা অংশ = ${d}/cos 60° = ${2 * d}`, `মোট = ${ans}`],
          trick: 'মোট = d(tan θ + sec θ): 30° → d√3, 60° → d(2 + √3) — সরাসরি লেখো; শুধু খাড়া অংশ নিলে ভুল।',
        });
      }
      const k = ri(2, 20), d = t === 30 ? 3 * k : k, [a, b] = t === 30 ? [0, 2 * k] : [2 * k, 0];
      const ans = S(a, b);
      return mkS({
        fig: tf(d, `${d} m`, false),
        en: `The upper part of a tree, broken by wind, touches the ground ${d} m from its foot and makes an angle of ${t}° with the ground. Find the length of the broken part.`,
        bn: `বাতাসে ভাঙা গাছের উপরের অংশ গোড়া থেকে ${d} মিটার দূরে মাটি ছুঁয়ে মাটির সঙ্গে ${t}° কোণ করেছে। ভাঙা অংশের দৈর্ঘ্য কত?`,
        ans, wrong: W(ans, t === 30 ? [S(0, k), S(2 * k * 3, 0)] : [S(0, k), S(k, 0)], dis(a, b)),
        steps: ['ভাঙা অংশ = অতিভুজ = দূরত্ব/cos θ', `= ${d}/cos ${t}° = ${d} ÷ ${t === 30 ? '√3/2' : '1/2'}`, `= ${ans}`],
        trick: 'মাটি বরাবর দূরত্ব হলো ভূমি; ভাঙা অংশ অতিভুজ — তাই cos।',
      });
    },
  },
  {
    id: 'bldg', lvl: 3, bn: 'বাড়ির ছাদ থেকে টাওয়ার (উন্নতি + অবনতি)',
    gen() {
      const k = ri(2, 15), h = 3 * k;
      const P = { '60,45': [h, h], '30,45': [h, k], '60,30': [4 * h, 0], '45,30': [h, h], '30,60': [4 * k, 0], '45,60': [h, k] };
      const X = { 45: [h, 0], 30: [0, h], 60: [0, k] }; // x = h cot β
      const key = pick(Object.keys(P)), [al, be] = key.split(',').map(Number), [a, b] = P[key];
      if (Math.random() < 0.3) {
        const [xa, xb] = X[be], ans = S(xa, xb);
        return mkS({
          fig: bldgFig(h, h * ct(be), h * 1.7, { down: dg(be), hl: `${h} m`, xl: '?', names: ['A', 'B', 'C', 'D'], label: `বাড়ি AB = ${h} মিটার, ছাদ থেকে টাওয়ারের পাদদেশ D-এর অবনতি কোণ ${be}°, BD = ?` }),
          en: `From the top of a ${h} m high building, the angle of depression of the foot of a tower is ${be}°. Find the distance between the building and the tower.`,
          bn: `${h} মিটার উঁচু বাড়ির ছাদ থেকে একটি টাওয়ারের পাদদেশের অবনতি কোণ ${be}°। বাড়ি ও টাওয়ারের মধ্যে দূরত্ব কত?`,
          ans, wrong: W(ans, Object.values(X).map(([x, y]) => S(x, y)), dis(xa, xb)),
          steps: ['দূরত্ব = বাড়ির উচ্চতা × cot(অবনতি কোণ)', `= ${h} × ${COT[be]}`, `= ${ans}`],
          trick: 'অবনতি কোণ = নিচ থেকে উন্নতি কোণ; দূরত্ব = h cot β — 30° → h√3, 45° → h, 60° → h/√3।',
        });
      }
      const [xa, xb] = X[be];
      const ans = S(a, b);
      const up = [a - h, b]; // tower part above roof level
      return mkS({
        fig: bldgFig(h, h * ct(be), nv(a, b), { up: dg(al), down: dg(be), hl: `${h} m`, Hl: '?', names: ['A', 'B', 'C', 'D'], label: `বাড়ি AB = ${h} মিটার; ছাদ A থেকে টাওয়ার CD-র চূড়ার উন্নতি কোণ ${al}°, পাদদেশের অবনতি কোণ ${be}°; CD = ?` }),
        en: `From the top of a ${h} m high building, the angle of elevation of the top of a tower is ${al}° and the angle of depression of its foot is ${be}°. Find the height of the tower.`,
        bn: `${h} মিটার উঁচু বাড়ির ছাদ থেকে একটি টাওয়ারের চূড়ার উন্নতি কোণ ${al}° এবং পাদদেশের অবনতি কোণ ${be}°। টাওয়ারের উচ্চতা কত?`,
        ans, wrong: W(ans, ok(...up) ? S(...up) : null, P[`${be},${al}`] ? S(...P[`${be},${al}`]) : null, S(a + h, b), dis(a, b)),
        steps: [`দূরত্ব x = ${h} × cot ${be}° = ${S(xa, xb)}`, `ছাদের উপরের অংশ = x × tan ${al}° = ${S(xa, xb, '')} × ${TAN[al]} = ${S(...up)}`, `টাওয়ার = ${h} + ${S(...up, '')}`, `= ${ans}`],
        trick: 'H = h(1 + tan α cot β): (উপরে 60°, নিচে 30°) → 4h, (30°, 60°) → 4h/3, (45°, 45°) → 2h, (60°, 45°) → h(1 + √3)।',
      });
    },
  },
  {
    id: 'flag', lvl: 3, bn: 'টাওয়ারের উপর পতাকাদণ্ড',
    gen() {
      if (Math.random() < 0.5) {
        const k = ri(2, 20), d = 3 * k;
        const P = { '30,60': [0, 2 * k], '45,60': [-d, d], '30,45': [d, -k] };
        const key = pick(Object.keys(P)), [al, be] = key.split(',').map(Number), [a, b] = P[key];
        const ans = S(a, b), v = ri(0, 2);
        const en = [
          `From a point ${d} m from the foot of a tower, the angles of elevation of the bottom and the top of a flagstaff fixed on the tower are ${al}° and ${be}°. Find the length of the flagstaff.`,
          `A person standing ${d} m from a building sees the bottom and the top of a poster fixed on top of the building at angles of elevation ${al}° and ${be}°. Find the height of the poster.`,
          `The angle of elevation of the top of an unfinished tower from a point ${d} m from its base is ${al}°. How much higher must the tower be raised so that the angle of elevation of its top from the same point becomes ${be}°?`,
        ][v];
        const bn = [
          `টাওয়ারের পাদদেশ থেকে ${d} মিটার দূরের বিন্দু থেকে টাওয়ারের মাথায় বসানো পতাকাদণ্ডের নিচ ও উপরের প্রান্তের উন্নতি কোণ ${al}° ও ${be}°। পতাকাদণ্ডের দৈর্ঘ্য কত?`,
          `একটি বাড়ি থেকে ${d} মিটার দূরে দাঁড়িয়ে একজন বাড়ির মাথায় লাগানো পোস্টারের নিচ ও উপরের প্রান্ত ${al}° ও ${be}° উন্নতি কোণে দেখে। পোস্টারের উচ্চতা কত?`,
          `একটি অসমাপ্ত টাওয়ারের গোড়া থেকে ${d} মিটার দূরের বিন্দু থেকে চূড়ার উন্নতি কোণ ${al}°। একই বিন্দু থেকে কোণ ${be}° করতে টাওয়ার আর কত উঁচু করতে হবে?`,
        ][v];
        return mkS({
          fig: towerFig(d * tn(al), [{ n: 'P', x: -d, t: dg(al), r: 24 }], { gl: [['P', 'B', `${d} m`]], label: `P থেকে দূরত্ব ${d} মিটার; A পর্যন্ত কোণ ${al}°, C পর্যন্ত কোণ ${be}°; AC = ?`, more: (P, sp) => {
            P.C = [0, d * tn(be)];
            sp.seg.push(['A', 'C', { w: 3, accent: true, dash: v === 2 }], ['P', 'C', { accent: true, w: 2.2 }]);
            sp.ang.push(['P', 'B', 'C', dg(be), { r: 62 }]);
            sp.lab.push(['A', 'C', '?', { away: 'P' }]);
            sp.nm = sp.nm.map((x) => (x[0] === 'A' ? ['A', 'A', -12, 0] : x)).concat([['C', 'C', 0, -15]]);
          } }),
          en, bn,
          ans, wrong: W(ans, Object.values(P).map(([x, y]) => S(x, y)), S(a, -b), dis(a, b)),
          steps: [`টাওয়ার = ${d} tan ${al}°, টাওয়ার + দণ্ড = ${d} tan ${be}°`, `দণ্ড = ${d}(tan ${be}° − tan ${al}°) = ${d}(${TAN[be]} − ${TAN[al]})`, `= ${ans}`],
          trick: 'দণ্ড = দূরত্ব × (বড় কোণের tan − ছোট কোণের tan)।',
        });
      }
      const k = ri(2, 20), L = 2 * k;
      const P = { '45,60': [k, k], '30,60': [k, 0], '30,45': [k, k] };
      const key = pick(Object.keys(P)), [al, be] = key.split(',').map(Number), [a, b] = P[key];
      const ans = S(a, b);
      const mid = { '45,60': `h(√3 − 1) = ${L} → h = ${L}/(√3 − 1) = ${L}(√3 + 1)/2`, '30,60': `3h = h + ${L} → 2h = ${L} → h = ${L}/2`, '30,45': `h√3 = h + ${L} → h = ${L}/(√3 − 1) = ${L}(√3 + 1)/2` }[key];
      const rel = { '45,60': `x = h, h + ${L} = x√3 = h√3`, '30,60': `x = h√3, h + ${L} = x√3 = 3h`, '30,45': `x = h√3, h + ${L} = x = h√3` }[key];
      const st = Math.random() < 0.4, hv = nv(a, b);
      return mkS({
        fig: towerFig(hv, [{ n: 'P', x: -hv * ct(al), t: dg(al), r: 24 }], { hl: '?', label: `${st ? 'বেদি' : 'টাওয়ার'} AB = ?, উপরে ${st ? 'মূর্তি' : 'দণ্ড'} AC = ${L} মিটার; P থেকে কোণ ${al}° ও ${be}°`, more: (P, sp) => {
          P.C = [0, hv + L];
          sp.seg.push(['A', 'C', { w: 3, accent: true }], ['P', 'C', { accent: true, w: 2.2 }]);
          sp.ang.push(['P', 'B', 'C', dg(be), { r: 62 }]);
          sp.lab.push(['A', 'C', `${L} m`, { away: 'P' }]);
          sp.nm = sp.nm.map((x) => (x[0] === 'A' ? ['A', 'A', -12, 0] : x)).concat([['C', 'C', 0, -15]]);
        } }),
        en: st ? `A statue ${L} m tall stands on a pedestal. From a point on the ground, the angles of elevation of the top of the pedestal and the top of the statue are ${al}° and ${be}°. Find the height of the pedestal.` : `A ${L} m long flagstaff stands on top of a tower. From a point on the ground, the angles of elevation of the bottom and the top of the flagstaff are ${al}° and ${be}°. Find the height of the tower.`,
        bn: st ? `${L} মিটার উঁচু একটি মূর্তি একটি বেদির উপর দাঁড়িয়ে। মাটির একটি বিন্দু থেকে বেদির মাথা ও মূর্তির মাথার উন্নতি কোণ ${al}° ও ${be}°। বেদির উচ্চতা কত?` : `একটি টাওয়ারের মাথায় ${L} মিটার লম্বা পতাকাদণ্ড আছে। মাটির একটি বিন্দু থেকে দণ্ডের নিচ ও উপরের প্রান্তের উন্নতি কোণ ${al}° ও ${be}°। টাওয়ারের উচ্চতা কত?`,
        ans, wrong: W(ans, S(a, -b), S(L, 0), S(0, k), S(a + L, b), dis(a, b)),
        steps: ['টাওয়ারের উচ্চতা h, বিন্দুর দূরত্ব x ধরি', rel, mid, `h = ${ans}`],
        trick: 'দুটি সমীকরণ: h = x tan α এবং h + দণ্ড = x tan β; x বাদ দাও।',
      });
    },
  },
  {
    id: 'shadow2', lvl: 3, bn: 'সূর্যের কোণ বদলালে ছায়ার পার্থক্য',
    gen() {
      const P2 = { '30,60': [0, 1], '30,45': [1, 1], '45,60': [3, 1] }; // h for x = 2 : h = x/(cot α − cot β)
      const key = pick(Object.keys(P2)), [al, be] = key.split(',').map(Number);
      const den = { '30,60': '√3 − 1/√3 = 2/√3', '30,45': '√3 − 1', '45,60': '1 − 1/√3' }[key];
      if (Math.random() < 0.5) {
        const k = ri(2, 30), x = 2 * k, [a, b] = P2[key].map((v) => v * k);
        const ans = S(a, b), hv = nv(a, b);
        return mkS({
          fig: towerFig(hv, [{ n: 'C', x: -hv * ct(al), t: dg(al) }, { n: 'D', x: -hv * ct(be), t: dg(be), r: 22 }], { hl: '?', gl: [['C', 'D', `${x} m`]], label: `টাওয়ার AB, ছায়ার প্রান্ত D (${be}°) থেকে C (${al}°), CD = ${x} মিটার, উচ্চতা ?` }),
          en: `The shadow of a tower is ${x} m longer when the sun's altitude is ${al}° than when it is ${be}°. Find the height of the tower.`,
          bn: `সূর্যের উন্নতি কোণ ${be}° থেকে ${al}° হলে একটি টাওয়ারের ছায়া ${x} মিটার বেড়ে যায়। টাওয়ারের উচ্চতা কত?`,
          ans, wrong: W(ans, Object.values(P2).map(([p, q]) => S(p * k, q * k)), S(a, -b), dis(a, b)),
          steps: ['ছায়া = h cot θ', `h(cot ${al}° − cot ${be}°) = ${x}`, `cot ${al}° − cot ${be}° = ${den}`, `h = ${ans}`],
          trick: 'এটা "একই দিকে দুই বিন্দু" প্রশ্নেরই আরেক রূপ — দুই ছায়ার প্রান্ত দুটোই সেই দুই বিন্দু।',
        });
      }
      const k = ri(2, 20), h = 3 * k;
      const D = { '30,60': [0, 2 * k], '30,45': [-h, h], '45,60': [h, -k] }, [a, b] = D[key];
      const ans = S(a, b);
      return mkS({
        fig: towerFig(h, [{ n: 'C', x: -h * ct(al), t: dg(al) }, { n: 'D', x: -h * ct(be), t: dg(be), r: 22 }], { hl: `${h} m`, gl: [['C', 'D', '?']], label: `খুঁটি AB = ${h} মিটার, সূর্যের কোণ ${be}° থেকে ${al}°, ছায়ার বৃদ্ধি CD = ?` }),
        en: `A pole is ${h} m high. By how much does its shadow lengthen when the sun's altitude falls from ${be}° to ${al}°?`,
        bn: `একটি খুঁটির উচ্চতা ${h} মিটার। সূর্যের উন্নতি কোণ ${be}° থেকে কমে ${al}° হলে ছায়া কত বাড়বে?`,
        ans, wrong: W(ans, Object.values(D).map(([p, q]) => S(p, q)), S(a, -b), dis(a, b)),
        steps: [`নতুন ছায়া = ${h} cot ${al}°, পুরোনো ছায়া = ${h} cot ${be}°`, `বৃদ্ধি = ${h}(${COT[al]} − ${COT[be]})`, `= ${ans}`],
        trick: 'কোণ কমলে ছায়া বাড়ে; বৃদ্ধি = h(cot ছোট কোণ − cot বড় কোণ)।',
      });
    },
  },
  {
    id: 'eye', lvl: 1, bn: 'পর্যবেক্ষকের উচ্চতা যোগ করে টাওয়ারের উচ্চতা',
    gen() {
      const e = pick([1.5, 1.6, 1.8, 1.2, 2]), t = pick([30, 45, 60]), k = ri(5, 60);
      const who = pick([['a man', 'একজন লোক', 'man', 'একজন লোকের'], ['a boy', 'একটি ছেলে', 'boy', 'একটি ছেলের'], ['an observer', 'একজন পর্যবেক্ষক', 'observer', 'একজন পর্যবেক্ষকের'], ['a girl', 'একটি মেয়ে', 'girl', 'একটি মেয়ের']]);
      const obj = pick([['tower', 'টাওয়ার', 'টাওয়ারের'], ['tree', 'গাছ', 'গাছের'], ['temple', 'মন্দির', 'মন্দিরের'], ['chimney', 'চিমনি', 'চিমনির']]);
      const dS = { 30: `${k}√3`, 45: `${k}`, 60: `${k}`, }[t], up = { 30: k, 45: k, 60: null }[t];
      // man ME (eye E) at distance d, horizontal EK, sight line EA
      const ef = (dN, H, eL, dL, HL) => {
        const eD = Math.max(e, H * 0.14);
        const P = { B: [0, 0], A: [0, H], M: [-dN, 0], E: [-dN, eD], K: [0, eD], g1: [-dN * 1.15, 0], g2: [dN * 0.12, 0] };
        return scene(P, {
          seg: [['g1', 'g2', { w: 2 }], ['B', 'A', { w: 4.5 }], ['M', 'E', { w: 3.5 }], ['E', 'K', { w: 1.5, dash: true }], ['E', 'A', { accent: true, w: 2.2 }]],
          rt: [['K', 'E', 'A']], ang: [['E', 'K', 'A', dg(t), { r: 28 }]], dots: [['E', { r: 4 }]],
          lab: [['M', 'E', eL, { away: 'K' }], ['M', 'B', dL, { away: 'A' }], ['B', 'A', HL, { away: 'M' }]],
          nm: [['A', 'A', 0, -15], ['B', 'B', 0, 18], ['M', 'M', 0, 18], ['E', 'E', -4, -14]],
        }, `চোখ E মাটি থেকে ${e} মিটার, দূরত্ব ${dL}, উন্নতি কোণ ${t}°, ${obj[0]} AB = ${HL}`);
      };
      if (t === 60) {
        // d = k√3 → part above eye = 3k
        const d = `${k}√3`, H = e + 3 * k;
        return mk({
          fig: ef(k * R3, H, `${e} m`, `${d} m`, '?'),
          en: `${who[0][0].toUpperCase() + who[0].slice(1)}, ${e} m tall, stands ${d} m away from a ${obj[0]} and sees its top at an angle of elevation of 60°. Find the height of the ${obj[0]}.`,
          bn: `${e} মিটার লম্বা ${who[1]} একটি ${obj[1]} থেকে ${d} মিটার দূরে দাঁড়িয়ে তার চূড়া 60° উন্নতি কোণে দেখে। ${obj[2]} উচ্চতা কত?`,
          ans: H, unit: ' m', wrong: [3 * k, H + e, e + k, 3 * k - e],
          steps: ['চোখের উচ্চতা থেকে অনুভূমিক রেখা টানো', `চোখের উপরের অংশ = ${d} × tan 60° = ${d} × √3 = ${3 * k}`, `মোট উচ্চতা = ${3 * k} + ${e}`, `= ${f(H)} মিটার`],
          trick: 'কোণ মাপা হয় চোখ থেকে — শেষে মানুষের উচ্চতা যোগ করতে ভুলো না।',
        });
      }
      if (Math.random() < 0.65) {
        const H = e + up;
        return mk({
          fig: ef(t === 30 ? k * R3 : k, H, `${e} m`, `${dS} m`, '?'),
          en: `${who[0][0].toUpperCase() + who[0].slice(1)} whose eye level is ${e} m above the ground stands ${dS} m from the foot of a ${obj[0]}. The angle of elevation of the top of the ${obj[0]} from the eye is ${t}°. Find the height of the ${obj[0]}.`,
          bn: `${who[3]} চোখ মাটি থেকে ${e} মিটার উঁচুতে; সে একটি ${obj[2]} গোড়া থেকে ${dS} মিটার দূরে দাঁড়িয়ে চূড়ার উন্নতি কোণ ${t}° দেখে। ${obj[2]} উচ্চতা কত?`,
          ans: H, unit: ' m', wrong: [up, H + e, t === 30 ? e + 3 * k : e + 2 * k, up - e > 0 ? up - e : H + 1],
          steps: [`চোখের উপরের অংশ = ${dS} × tan ${t}° = ${dS} × ${TAN[t]} = ${up}`, `মোট উচ্চতা = ${up} + ${e}`, `= ${f(H)} মিটার`],
          trick: 'উচ্চতা = চোখের উচ্চতা + দূরত্ব × tan θ।',
        });
      }
      const H = e + k, ans = t === 45 ? S(k, 0) : S(0, k);
      return mkS({
        fig: ef(k * ct(t), H, `${e} m`, '?', `${f(H)} m`),
        en: `A ${obj[0]} is ${f(H)} m high. ${who[0][0].toUpperCase() + who[0].slice(1)} with eye level ${e} m above the ground sees its top at an angle of elevation of ${t}°. How far is the ${who[2]} from the ${obj[0]}?`,
        bn: `একটি ${obj[1]} ${f(H)} মিটার উঁচু। ${who[3]} চোখ মাটি থেকে ${e} মিটার উঁচুতে; সে চূড়া ${t}° উন্নতি কোণে দেখে। ${obj[1]} থেকে তার দূরত্ব কত?`,
        ans, wrong: W(ans, t === 45 ? [`${f(H)} m`, S(0, k)] : [`${f(H)}√3 m`, S(k, 0), S(0, 3 * k)], dis(...(t === 45 ? [k, 0] : [0, k]))),
        steps: [`চোখের উপরের অংশ = ${f(H)} − ${e} = ${k} মিটার`, `দূরত্ব = ${k} × cot ${t}° = ${k} × ${COT[t]}`, `= ${ans}`],
        trick: 'আগে মোট উচ্চতা থেকে চোখের উচ্চতা বাদ দাও, তারপর cot θ দিয়ে গুণ।',
      });
    },
  },
  {
    id: 'balloon', lvl: 2, bn: 'উঠতে থাকা বেলুন / বেলুনের তার',
    gen() {
      const obj = pick([['balloon', 'বেলুন'], ['helicopter', 'হেলিকপ্টার'], ['drone', 'ড্রোন']]);
      const v = ri(0, 3);
      // observer O on the ground, balloon rising along the vertical through A from B1 to B2
      const bf = (dN, a1, a2, dL, rl) => scene({ O: [-dN, 0], A: [0, 0], B1: [0, dN * tn(a1)], B2: [0, dN * tn(a2)], g1: [-dN * 1.15, 0], g2: [dN * 0.15, 0] }, {
        seg: [['g1', 'g2', { w: 2 }], ['A', 'B2', { w: 1.5, dash: true }], ['O', 'B1', { accent: true, w: 2.2 }], ['O', 'B2', { accent: true, w: 2.2 }]],
        rt: [['A', 'O', 'B2']], ang: [['O', 'A', 'B1', dg(a1), { r: 64 }], ['O', 'A', 'B2', dg(a2), { r: 24 }]], dots: [['B1', { accent: true, r: 6 }], ['B2', { accent: true, r: 6 }]],
        lab: [['O', 'A', dL, { away: 'B2' }], ['B1', 'B2', rl, { away: 'O' }]], nm: [['O', 'O', 0, 18], ['A', 'A', 0, 18], ['B1', 'P', 14, 4], ['B2', 'Q', 14, -4]],
      }, `${obj[1]} A-র ঠিক উপরে P থেকে Q-তে উঠল; O থেকে AO = ${dL}, কোণ ${a1}° থেকে ${a2}°; PQ = ?`);
      if (v === 0) {
        let k, t; do { k = ri(5, 120); t = pick([2, 3, 4, 5, 6, 8, 10]); } while ((2 * k) % t !== 0);
        const d = `${k}√3`, rise = 2 * k;
        return mk({
          fig: bf(k * R3, 30, 60, `${d} m`, `? (${t} min)`),
          en: `A ${obj[0]} rises vertically from a point A on the ground. An observer standing ${d} m from A sees it at an angle of elevation of 30°, and ${t} minutes later at 60°. Find the speed of the ${obj[0]} (in m/min).`,
          bn: `মাটির A বিন্দু থেকে একটি ${obj[1]} খাড়া উপরে উঠছে। A থেকে ${d} মিটার দূরের পর্যবেক্ষক সেটিকে প্রথমে 30° উন্নতি কোণে এবং ${t} মিনিট পরে 60° উন্নতি কোণে দেখে। ${obj[1]}-এর গতিবেগ কত (মিটার/মিনিট)?`,
          ans: rise / t, unit: ' m/min', wrong: [3 * k / t, k / t, rise, (4 * k) / t],
          steps: [`প্রথম উচ্চতা = ${d} × tan 30° = ${d}/√3 = ${k} মিটার`, `পরের উচ্চতা = ${d} × tan 60° = ${d} × √3 = ${3 * k} মিটার`, `উঠেছে = ${3 * k} − ${k} = ${rise} মিটার`, `গতিবেগ = ${rise} ÷ ${t} = ${f(rise / t)} মিটার/মিনিট`],
          trick: '30° থেকে 60°: উচ্চতা 3 গুণ হয়; ওঠা = প্রথম উচ্চতার 2 গুণ।',
        });
      }
      if (v === 1) {
        const [al, be] = pick([[30, 45], [45, 60]]), k = ri(3, 40);
        const d = al === 30 ? 3 * k : k, [a, b] = al === 30 ? [3 * k, -k] : [-k, k];
        const ans = S(a, b);
        return mkS({
          fig: bf(d, al, be, `${d} m`, '?'),
          en: `A ${obj[0]} rising vertically is observed from a point ${d} m from the point directly below it on the ground. Its angle of elevation changes from ${al}° to ${be}°. How much has it risen?`,
          bn: `একটি ${obj[1]} খাড়া উপরে উঠছে। তার ঠিক নিচের বিন্দু থেকে ${d} মিটার দূরের একটি বিন্দু থেকে উন্নতি কোণ ${al}° থেকে ${be}° হলো। ${obj[1]}টি কত উপরে উঠল?`,
          ans, wrong: W(ans, S(a, -b), S(...(al === 30 ? [3 * k, 0] : [0, k])), S(...(al === 30 ? [0, k] : [k, 0])), dis(a, b)),
          steps: ['ওঠা = d(tan β − tan α)', `= ${d}(${TAN[be]} − ${TAN[al]})`, al === 30 ? `= ${d} − ${d}/√3 = ${3 * k} − ${k}√3` : `= ${k}√3 − ${k}`, `= ${ans}`],
          trick: 'দূরত্ব স্থির, শুধু কোণ বদলাচ্ছে — দুই উচ্চতা d tan α ও d tan β বিয়োগ করো।',
        });
      }
      const k = ri(3, 50), t = pick([30, 45, 60]), L = 2 * k;
      const ans = t === 30 ? `${k} m` : t === 60 ? S(0, k) : `${k}√2 m`;
      return mkS({
        fig: hypFig(L, t, { kite: true, names: ['O', 'B', 'K'], angTxt: dg(t), hyp: `${L} m`, vert: '?', label: `বেলুন K, তার OK = ${L} মিটার, কোণ ${t}°, উচ্চতা KB = ?` }),
        en: `A balloon is tied to a point on the ground by a ${L} m long cable, which is straight and inclined at ${t}° to the ground. Find the height of the balloon.`,
        bn: `একটি বেলুন মাটির একটি বিন্দুর সঙ্গে ${L} মিটার লম্বা টানটান তার দিয়ে বাঁধা; তারটি মাটির সঙ্গে ${t}° কোণ করে। বেলুনটি কত উঁচুতে?`,
        ans, wrong: W(ans, [`${k} m`, S(0, k), `${k}√2 m`, `${L} m`, S(0, L), `${2 * L} m`]),
        steps: ['তার = অতিভুজ, তাই উচ্চতা = তার × sin θ', `= ${L} × sin ${t}° = ${L} × ${{ 30: '1/2', 45: '1/√2', 60: '√3/2' }[t]}`, `= ${ans}`],
        trick: 'তার বা সুতো অতিভুজ — উচ্চতা চাইলে sin, মাটির দূরত্ব চাইলে cos।',
      });
    },
  },
  {
    id: 'compAng', lvl: 2, bn: 'পূরক উন্নতি কোণ: h = √(ab)',
    gen() {
      let h, a, b;
      do { h = ri(4, 40); a = ri(2, h - 1); b = (h * h) / a; } while (!Number.isInteger(b) || b === a || b > 400);
      const obj = pick([['tower', 'টাওয়ার', 'টাওয়ারের'], ['pole', 'খুঁটি', 'খুঁটির'], ['building', 'বাড়ি', 'বাড়ির'], ['lighthouse', 'বাতিঘর', 'বাতিঘরের']]);
      // representative: keep the near point visible, height √(xa·b) keeps the two angles complementary
      const xa = Math.max(a, b * 0.3), hv = Math.sqrt(xa * b);
      const cf = (hl, al, bl, sw) => towerFig(hv, [{ n: 'Q', x: -b, t: sw ? '90° − θ' : 'θ', r: 30 }, { n: 'P', x: -xa, t: sw ? 'θ' : '90° − θ', r: 22 }], { hl, gl: [['P', 'B', al]], dim: [['Q', 'B', bl]], label: `PB = ${al}, QB = ${bl}, উন্নতি কোণ পূরক, উচ্চতা ${hl}` });
      if (Math.random() < 0.6) return mk({
        fig: cf('?', `${a} m`, `${b} m`),
        en: `The angles of elevation of the top of a ${obj[0]} from two points at distances ${a} m and ${b} m from its foot, on the same side and in the same straight line, are complementary. Find the height of the ${obj[0]}.`,
        bn: `একটি ${obj[2]} পাদদেশ থেকে একই দিকে, একই সরলরেখায় ${a} মিটার ও ${b} মিটার দূরের দুটি বিন্দু থেকে চূড়ার উন্নতি কোণ পরস্পর পূরক। ${obj[2]} উচ্চতা কত?`,
        ans: h, unit: ' m', wrong: [(a + b) / 2, b - a, a + b, Math.round(Math.sqrt(a + b))],
        steps: ['কোণ θ ও 90° − θ ধরি', `tan θ = h/${a}, tan(90° − θ) = cot θ = h/${b}`, `গুণ করে: tan θ × cot θ = 1 = h²/(${a} × ${b})`, `h² = ${a * b} → h = ${h} মিটার`],
        trick: 'উন্নতি কোণ পূরক হলে উচ্চতা = দুই দূরত্বের গুণোত্তর গড় √(ab)।',
      });
      return mk({
        fig: cf(`${h} m`, `${a} m`, '?', true),
        en: `From a point ${a} m from the foot of a ${h} m high ${obj[0]}, the angle of elevation of its top is θ. From another point on the same line, the angle of elevation is (90° − θ). How far is the second point from the foot?`,
        bn: `${h} মিটার উঁচু ${obj[2]} পাদদেশ থেকে ${a} মিটার দূরের বিন্দু থেকে চূড়ার উন্নতি কোণ θ। একই রেখার আরেকটি বিন্দু থেকে উন্নতি কোণ (90° − θ)। দ্বিতীয় বিন্দুটি পাদদেশ থেকে কত দূরে?`,
        ans: b, unit: ' m', wrong: [2 * h - a > 0 ? 2 * h - a : h + a, h + a, (h * h) / (2 * a), h],
        steps: ['h² = a × b (পূরক কোণ)', `${h}² = ${a} × b`, `b = ${h * h} ÷ ${a}`, `= ${b} মিটার`],
        trick: 'h = √(ab) উল্টে b = h²/a।',
      });
    },
  },
  {
    id: 'twotower', lvl: 2, bn: 'দুটি টাওয়ার / রাস্তার দুপাশে দুটি খুঁটি',
    gen() {
      const v = ri(0, 3);
      if (v === 0) {
        const k = ri(3, 40), H = 3 * k, X = k * R3;
        const P = { B: [0, 0], A: [0, k], D: [X, 0], C: [X, H], g1: [-X * 0.15, 0], g2: [X * 1.15, 0] };
        const fig = scene(P, {
          seg: [['g1', 'g2', { w: 2 }], ['B', 'A', { w: 4.5 }], ['D', 'C', { w: 4.5 }], ['B', 'C', { accent: true, w: 2.2 }], ['D', 'A', { accent: true, w: 2.2 }]],
          ang: [['B', 'D', 'C', '60°', { r: 26 }], ['D', 'B', 'A', '30°', { r: 34 }]], lab: [['B', 'A', '?', { away: 'D' }], ['D', 'C', `${H} m`, { away: 'B' }]],
          nm: [['A', 'A', 0, -15], ['B', 'B', 0, 18], ['C', 'C', 0, -15], ['D', 'D', 0, 18]],
        }, `ছোট টাওয়ার AB = ?, বড় টাওয়ার CD = ${H} মিটার; B থেকে C-র কোণ 60°, D থেকে A-র কোণ 30°`);
        return mk({
          fig,
          en: `The angle of elevation of the top of a tall tower from the foot of a short tower is 60°, and the angle of elevation of the top of the short tower from the foot of the tall tower is 30°. If the tall tower is ${H} m high, find the height of the short tower.`,
          bn: `ছোট টাওয়ারের পাদদেশ থেকে বড় টাওয়ারের চূড়ার উন্নতি কোণ 60° এবং বড় টাওয়ারের পাদদেশ থেকে ছোট টাওয়ারের চূড়ার উন্নতি কোণ 30°। বড় টাওয়ার ${H} মিটার উঁচু হলে ছোট টাওয়ারের উচ্চতা কত?`,
          ans: k, unit: ' m', wrong: [H / 2, 2 * k, H, H / 1.5],
          steps: [`দূরত্ব x = ${H} × cot 60° = ${H}/√3`, `ছোট টাওয়ার = x × tan 30° = (${H}/√3) × (1/√3)`, `= ${H}/3`, `= ${k} মিটার`],
          trick: '60° ও 30° হলে ছোট : বড় = tan 30° : tan 60° = 1 : 3।',
        });
      }
      if (v === 1) {
        const k = ri(2, 30), w = 4 * k, ask = pick(['h', 'x']), hv = k * R3;
        const P = { B: [0, 0], A: [0, hv], D: [w, 0], C: [w, hv], O: [k, 0], g1: [-w * 0.08, 0], g2: [w * 1.08, 0] };
        const fig = scene(P, {
          seg: [['g1', 'g2', { w: 2 }], ['B', 'A', { w: 4.5 }], ['D', 'C', { w: 4.5 }], ['O', 'A', { accent: true, w: 2.2 }], ['O', 'C', { accent: true, w: 2.2 }]],
          ang: [['O', 'B', 'A', '60°', { r: 22 }], ['O', 'D', 'C', '30°', { r: 30 }]], lab: [['B', 'A', ask === 'h' ? '?' : 'h', { away: 'O' }], ['D', 'C', 'h', { away: 'O' }], ...(ask === 'x' ? [['B', 'O', '?', { away: 'A' }]] : [])],
          dim: [['B', 'D', `${w} m`]], nm: [['A', 'A', 0, -15], ['B', 'B', 0, 18], ['C', 'C', 0, -15], ['D', 'D', 0, 18], ['O', 'O', 0, 18]],
        }, `রাস্তা BD = ${w} মিটার, দুপাশে সমান খুঁটি AB ও CD, O থেকে কোণ 60° ও 30°`, { lift: 0.34 });
        return ask === 'h' ? mkS({
          fig,
          en: `Two poles of equal height stand on either side of a road ${w} m wide. From a point on the road between them, the angles of elevation of their tops are 60° and 30°. Find the height of each pole.`,
          bn: `${w} মিটার চওড়া রাস্তার দুপাশে সমান উচ্চতার দুটি খুঁটি। মাঝখানের রাস্তার একটি বিন্দু থেকে খুঁটি দুটির মাথার উন্নতি কোণ 60° ও 30°। প্রতিটি খুঁটির উচ্চতা কত?`,
          ans: S(0, k), wrong: W(S(0, k), S(0, 2 * k), S(k, 0), S(3 * k, 0), S(0, 3 * k), dis(0, k)),
          steps: ['বিন্দু থেকে খুঁটি দুটির দূরত্ব h cot 60° ও h cot 30°', `h(1/√3 + √3) = ${w} → h × 4/√3 = ${w}`, `h = ${w}√3/4`, `= ${S(0, k)}`],
          trick: 'দুপাশে হলে cot যোগ: h = w/(cot α + cot β)।',
        }) : mk({
          fig,
          en: `Two poles of equal height stand on either side of a road ${w} m wide. From a point on the road between them, the angles of elevation of their tops are 60° and 30°. How far is the point from the pole whose top is seen at 60°?`,
          bn: `${w} মিটার চওড়া রাস্তার দুপাশে সমান উচ্চতার দুটি খুঁটি। মাঝের একটি বিন্দু থেকে মাথার উন্নতি কোণ 60° ও 30°। 60° কোণের খুঁটি থেকে বিন্দুটি কত দূরে?`,
          ans: k, unit: ' m', wrong: [3 * k, 2 * k, w / 3],
          steps: ['দূরত্ব h cot 60° : h cot 30° = 1/√3 : √3 = 1 : 3', `মোট ${w} মিটারকে 1 : 3 অনুপাতে ভাগ`, `60°-এর খুঁটি থেকে = ${w} × 1/4`, `= ${k} মিটার`],
          trick: 'বড় কোণ মানে কাছের খুঁটি — তার দিকে ছোট ভাগ।',
        });
      }
      if (v === 2) {
        let [x, y, z] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [12, 16, 20], [20, 21, 29]]);
        if (Math.random() < 0.5) [x, y] = [y, x];
        const s = ri(2, 20), tall = s + y;
        const pf = (X, Y, xl, cl, wire) => scene({ B: [0, 0], A: [0, s], D: [X, 0], C: [X, s + Y], M: [X, s], g1: [-X * 0.15, 0], g2: [X * 1.15, 0] }, {
          seg: [['g1', 'g2', { w: 2 }], ['B', 'A', { w: 4.5 }], ['D', 'C', { w: 4.5 }], ['A', 'M', { w: 1.5, dash: true }], ['A', 'C', { accent: true, w: 2.4 }]],
          rt: [['M', 'A', 'C']], ang: wire ? [['A', 'M', 'C', '30°', { r: 28 }]] : [],
          lab: [['B', 'A', `${s} m`, { away: 'D' }], ['D', 'C', `${f(s + Y)} m`, { away: 'B' }], ...(xl ? [['B', 'D', xl, { away: 'A' }]] : []), ['A', 'C', cl, { away: 'M' }]],
          nm: [['A', 'A', -12, -8], ['B', 'B', 0, 18], ['C', 'C', 0, -15], ['D', 'D', 0, 18]],
        }, `খুঁটি AB = ${s} মিটার, CD = ${f(s + Y)} মিটার${xl ? `, BD = ${xl}` : ''}; মাথার দূরত্ব AC = ?`);
        if (Math.random() < 0.35) {
          const dif = pick([y, y + 0.5]), T2 = s + dif;
          return mk({
            fig: pf(dif * R3, dif, '', '?', true),
            en: `The tops of two vertical poles of heights ${s} m and ${f(T2)} m are joined by a straight wire that makes an angle of 30° with the horizontal. Find the length of the wire.`,
            bn: `${s} মিটার ও ${f(T2)} মিটার উঁচু দুটি খাড়া খুঁটির মাথা একটি টানটান তার দিয়ে জোড়া; তারটি অনুভূমিকের সঙ্গে 30° কোণ করে। তারের দৈর্ঘ্য কত?`,
            ans: 2 * dif, unit: ' m', wrong: [dif, s + T2, 2 * T2, dif * 1.5],
            steps: [`উচ্চতার পার্থক্য = ${f(T2)} − ${s} = ${f(dif)} মিটার`, 'তার = অতিভুজ, পার্থক্য = 30°-এর বিপরীত বাহু', `তার = ${f(dif)} ÷ sin 30° = ${f(dif)} × 2`, `= ${f(2 * dif)} মিটার`],
            trick: '30°-এর বিপরীত বাহু অতিভুজের অর্ধেক — তার = 2 × উচ্চতার পার্থক্য।',
          });
        }
        return mk({
          fig: pf(x, y, `${x} m`, '?', false),
          en: `Two vertical poles of heights ${s} m and ${tall} m stand ${x} m apart on level ground. Find the distance between their tops.`,
          bn: `সমতল মাটিতে ${x} মিটার দূরত্বে ${s} মিটার ও ${tall} মিটার উঁচু দুটি খাড়া খুঁটি। খুঁটি দুটির মাথার মধ্যে দূরত্ব কত?`,
          ans: z, unit: ' m', wrong: [x + y, Math.round(Math.sqrt(x * x + tall * tall)), tall - s + x > z ? tall - s + x : z + 2, z + 1],
          steps: [`উচ্চতার পার্থক্য = ${tall} − ${s} = ${y}`, `দূরত্ব = √(${x}² + ${y}²) = √${x * x + y * y}`, `= ${z} মিটার`],
          trick: 'ছোট খুঁটির মাথা থেকে অনুভূমিক রেখা টানো — উচ্চতার পার্থক্য আর মাটির দূরত্ব নিয়ে সমকোণী ত্রিভুজ।',
        });
      }
      const k = ri(2, 25), d = 3 * k, h = ri(5, 30), t = pick([30, 45, 60]);
      const [a, b] = t === 30 ? [h, k] : t === 45 ? [h + d, 0] : [h, 3 * k];
      const ans = S(a, b);
      return mkS({
        fig: bldgFig(h, d, nv(a, b), { up: dg(t), hl: `${h} m`, Hl: '?', xl: `${d} m`, names: ['A', 'B', 'C', 'D'], label: `বাড়ি AB = ${h} মিটার, দূরত্ব BD = ${d} মিটার, ছাদ থেকে টাওয়ার CD-র চূড়ার কোণ ${t}°, CD = ?` }),
        en: `From the top of a ${h} m high building, the angle of elevation of the top of a tower ${d} m away is ${t}°. Find the height of the tower.`,
        bn: `${h} মিটার উঁচু বাড়ির ছাদ থেকে ${d} মিটার দূরের একটি টাওয়ারের চূড়ার উন্নতি কোণ ${t}°। টাওয়ারের উচ্চতা কত?`,
        ans, wrong: W(ans, S(a - h, b), S(a + h, b), S(h, 0), dis(a, b)),
        steps: [`ছাদের উপরের অংশ = ${d} × tan ${t}° = ${d} × ${TAN[t]} = ${S(a - h, b, '')}`, `টাওয়ার = ${h} + ${S(a - h, b, '')}`, `= ${ans}`],
        trick: 'ছাদ থেকে মাপা কোণে পাওয়া অংশের সঙ্গে বাড়ির উচ্চতা যোগ করো।',
      });
    },
  },
  {
    id: 'lake', lvl: 3, bn: 'হ্রদে প্রতিবিম্ব (মেঘ / বিমান)',
    gen() {
      const [al, be] = pick([[30, 60], [30, 60], [30, 45], [45, 60]]), h = ri(5, 60);
      const obj = pick([['a cloud', 'একটি মেঘের', 'the cloud'], ['an aeroplane', 'একটি বিমানের', 'the aeroplane'], ['a helicopter', 'একটি হেলিকপ্টারের', 'the helicopter'], ['a bird', 'একটি পাখির', 'the bird']]);
      const above = Math.random() < 0.35;
      const H = al === 30 && be === 60 ? [2 * h, 0] : [2 * h, h];
      const [a, b] = above ? [H[0] - h, H[1]] : H;
      const ans = S(a, b);
      const ratio = al === 30 && be === 60 ? '3' : '√3';
      const ta = tn(al), tb = tn(be), Hn = (h * (tb + ta)) / (tb - ta), xn = (Hn - h) / ta;
      const LP = { O: [0, h], W: [0, 0], C: [xn, Hn], R: [xn, -Hn], N: [xn, h], X: [xn, 0], w1: [-xn * 0.12, 0], w2: [xn * 1.12, 0] };
      const fig = scene(LP, {
        seg: [['w1', 'w2', { accent: true, w: 1.6, dash: true }], ['W', 'O', { w: 3.5 }], ['O', 'N', { w: 1.5, dash: true }], ['C', 'R', { w: 1.2, dash: true }], ['O', 'C', { accent: true, w: 2.2 }], ['O', 'R', { accent: true, w: 2.2 }]],
        ang: [['O', 'N', 'C', dg(al), { r: 32 }], ['O', 'N', 'R', dg(be), { r: 26 }]], dots: [['C', { accent: true, r: 6 }], ['R', { r: 5 }]],
        lab: [['W', 'O', `${h} m`, { away: 'N' }], above ? ['N', 'C', '?', { away: 'O' }] : ['X', 'C', '?', { away: 'O' }]],
        nm: [['O', 'O', -12, -10], ['C', 'C', 14, 0], ['R', "C′", 14, 0]], txt: [['w2', 'জলতল', { dx: -22, dy: 14, size: 12, accent: false }]],
      }, `জলতল থেকে ${h} মিটার উঁচু O থেকে ${obj[2]} C-র উন্নতি কোণ ${al}°, প্রতিবিম্ব C′-এর অবনতি কোণ ${be}°; উচ্চতা ?`);
      return mkS({
        fig,
        en: `From a point ${h} m above the surface of a still lake, the angle of elevation of ${obj[0]} is ${al}° and the angle of depression of its reflection in the lake is ${be}°. Find the height of ${obj[2]} ${above ? 'above the point of observation' : 'above the lake'}.`,
        bn: `স্থির হ্রদের জলতল থেকে ${h} মিটার উঁচু একটি বিন্দু থেকে ${obj[1]} উন্নতি কোণ ${al}° এবং হ্রদে তার প্রতিবিম্বের অবনতি কোণ ${be}°। ${above ? 'পর্যবেক্ষণ বিন্দু থেকে' : 'হ্রদের জলতল থেকে'} সেটি কত উঁচুতে?`,
        ans, wrong: W(ans, above ? S(...H) : S(H[0] - h, H[1]), S(3 * h, 0), S(0, 2 * h), S(h, 0), S(4 * h, 0), dis(a, b)),
        steps: [`জলতল থেকে উচ্চতা H, অনুভূমিক দূরত্ব x ধরি`, `tan ${al}° = (H − ${h})/x; প্রতিবিম্ব জলতলের H মিটার নিচে, তাই tan ${be}° = (H + ${h})/x`, `ভাগ করে: (H + ${h})/(H − ${h}) = tan ${be}°/tan ${al}° = ${ratio}`, ratio === '3' ? `H + ${h} = 3H − ${3 * h} → H = ${2 * h}` : `H(√3 − 1) = ${h}(√3 + 1) → H = ${h}(2 + √3)`, above ? `পর্যবেক্ষক থেকে = H − ${h} = ${ans}` : `H = ${ans}`],
        trick: 'H = h(tan β + tan α)/(tan β − tan α): (30°, 60°) → সরাসরি H = 2h; (30°, 45°) বা (45°, 60°) → H = h(2 + √3)।',
      });
    },
  },
  {
    id: 'plane', lvl: 3, bn: 'অনুভূমিকভাবে উড়ন্ত বিমানের গতি',
    gen() {
      if (Math.random() < 0.6) {
        let t, v, d; do { t = pick([10, 12, 15, 20, 24, 30]); v = pick([180, 216, 240, 288, 360, 432, 540, 720]); d = (v * t) / 3.6; } while (!Number.isInteger(d / 2));
        const k = d / 2, kmh = Math.random() < 0.6;
        const ans = kmh ? v : d / t;
        return mk({
          fig: planeFig(k * R3, 60, 30, `${k}√3 m`, `? (${t} s)`),
          en: `An aeroplane flying horizontally at a height of ${k}√3 m is observed from a point on the ground at an angle of elevation of 60°. After ${t} seconds the angle of elevation becomes 30°. Find the speed of the aeroplane in ${kmh ? 'km/h' : 'm/s'}.`,
          bn: `${k}√3 মিটার উচ্চতায় অনুভূমিকভাবে উড়ন্ত একটি বিমানকে মাটির একটি বিন্দু থেকে 60° উন্নতি কোণে দেখা গেল। ${t} সেকেন্ড পরে উন্নতি কোণ হলো 30°। বিমানের গতিবেগ কত ${kmh ? 'কিমি/ঘণ্টা' : 'মিটার/সেকেন্ড'}?`,
          ans, unit: kmh ? ' km/h' : ' m/s', wrong: kmh ? [d / t, (3 * k * 3.6) / t, v / 2, v * 1.5] : [v, (3 * k) / t, k / t, (4 * k) / t],
          steps: [`প্রথমে অনুভূমিক দূরত্ব = h cot 60° = ${k}√3 × 1/√3 = ${k} মিটার`, `পরে = h cot 30° = ${k}√3 × √3 = ${3 * k} মিটার`, `${t} সেকেন্ডে অতিক্রান্ত = ${3 * k} − ${k} = ${d} মিটার → ${f(d / t)} মিটার/সেকেন্ড`, kmh ? `কিমি/ঘণ্টা = ${f(d / t)} × 18/5 = ${v}` : `= ${f(d / t)} মিটার/সেকেন্ড`],
          trick: 'উচ্চতা স্থির, অনুভূমিক দূরত্ব h cot α থেকে h cot β — 60° থেকে 30° হলে দূরত্ব = 2h/√3।',
        });
      }
      const [al, be] = pick([[45, 30], [60, 45]]), k = ri(3, 60);
      const h = al === 45 ? k : 3 * k, [a, b] = al === 45 ? [-k, k] : [3 * k, -k];
      const ans = S(a, b);
      return mkS({
        fig: planeFig(h, al, be, `${h} m`, '?'),
        en: `An aeroplane flying horizontally at a height of ${h} m is seen from a point on the ground at an angle of elevation of ${al}°. A little later the angle of elevation becomes ${be}°. Find the horizontal distance flown in that time.`,
        bn: `${h} মিটার উচ্চতায় অনুভূমিকভাবে উড়ন্ত বিমানকে মাটির একটি বিন্দু থেকে ${al}° উন্নতি কোণে দেখা গেল; কিছু পরে কোণ হলো ${be}°। এর মধ্যে বিমান অনুভূমিকভাবে কত দূর গেল?`,
        ans, wrong: W(ans, S(-a, b), S(...(al === 45 ? [k, k] : [3 * k, k])), S(...(al === 45 ? [0, k] : [3 * k, 0])), dis(a, b)),
        steps: ['অতিক্রান্ত দূরত্ব = h(cot β − cot α)', `= ${h}(${COT[be]} − ${COT[al]})`, al === 45 ? `= ${k}√3 − ${k}` : `= ${3 * k} − ${3 * k}/√3 = ${3 * k} − ${k}√3`, `= ${ans}`],
        trick: 'বিমান দূরে গেলে উন্নতি কোণ কমে; দূরত্ব = h × (cot ছোট কোণ − cot বড় কোণ)।',
      });
    },
  },
  {
    id: 'hillpole', lvl: 3, bn: 'পাহাড় থেকে খুঁটির মাথা ও গোড়ার অবনতি কোণ',
    gen() {
      const k = ri(2, 40), H = 3 * k;
      const [al, be] = pick([[30, 60], [30, 60], [30, 45], [45, 60]]);
      const [hill, hillB] = pick([['hill', 'পাহাড়ের'], ['cliff', 'খাড়া পাহাড়ের'], ['tower', 'টাওয়ারের'], ['lighthouse', 'বাতিঘরের']]);
      const X = { 60: [0, k], 45: [H, 0] }[be]; // x = H cot β
      const drop = al === 30 && be === 60 ? [k, 0] : [0, k]; // x tan α
      const pole = [H - drop[0], -drop[1]];
      const diff = al === 30 && be === 60 && Math.random() < 0.35;
      const Xn = H * ct(be), pn = H - Xn * tn(al);
      const hf = (pl, xl) => bldgFig(H, Xn, pn, { down: dg(be), down2: dg(al), downR: 40, hl: `${H} m`, Hl: pl, xl, names: ['A', 'B', 'C', 'D'], label: `${hill} AB = ${H} মিটার, A থেকে খুঁটি CD-র মাথা ও গোড়ার অবনতি কোণ ${al}° ও ${be}°` });
      if (diff) {
        const ans = S(2 * k, -k);
        return mkS({
          fig: hf('h', 'x'),
          en: `From the top of a ${H} m high ${hill}, the angles of depression of the top and the bottom of a pole are 30° and 60° respectively. Find the difference between the height of the pole and its distance from the ${hill}.`,
          bn: `${H} মিটার উঁচু ${hillB} চূড়া থেকে একটি খুঁটির মাথা ও গোড়ার অবনতি কোণ যথাক্রমে 30° ও 60°। খুঁটির উচ্চতা আর ${hillB} থেকে তার দূরত্বের পার্থক্য কত?`,
          ans, wrong: W(ans, S(2 * k, 0), S(0, k), S(2 * k, k), S(k, -k), S(3 * k, -k)),
          steps: [`দূরত্ব x = ${H} × cot 60° = ${H}/√3 = ${k}√3`, `চূড়ার লেভেল থেকে খুঁটির মাথা নিচে = x tan 30° = ${k}√3 × 1/√3 = ${k}`, `খুঁটি = ${H} − ${k} = ${2 * k} মিটার`, `পার্থক্য = ${2 * k} − ${k}√3`, `= ${ans}`],
          trick: '30° ও 60° হলে খুঁটি = পাহাড়ের 2/3, দূরত্ব = H/√3।',
        });
      }
      const ans = S(...pole);
      return mkS({
        fig: hf('?', ''),
        en: `From the top of a ${H} m high ${hill}, the angles of depression of the top and the bottom of a vertical pole standing on level ground are ${al}° and ${be}°. Find the height of the pole.`,
        bn: `${H} মিটার উঁচু ${hillB} চূড়া থেকে সমতলে দাঁড়ানো একটি খাড়া খুঁটির মাথা ও গোড়ার অবনতি কোণ ${al}° ও ${be}°। খুঁটির উচ্চতা কত?`,
        ans, wrong: W(ans, S(...drop), S(H + drop[0], drop[1]), S(...X), S(2 * k, 0), S(3 * k, -k), S(0, 2 * k), S(k, 0)),
        steps: [`দূরত্ব x = ${H} × cot ${be}° = ${S(...X)}`, `চূড়ার লেভেল থেকে খুঁটির মাথা নিচে = x × tan ${al}° = ${S(...drop)}`, `খুঁটি = ${H} − ${S(...drop, '')}`, `= ${ans}`],
        trick: 'বড় অবনতি কোণ গোড়ার, ছোটটা মাথার; খুঁটি = H − x tan(ছোট কোণ)।',
      });
    },
  },
  {
    id: 'double', lvl: 2, bn: 'কোণ θ থেকে 2θ (সমদ্বিবাহু ত্রিভুজ)',
    gen() {
      const k = ri(3, 60), d = 2 * k, th = pick([15, 30, 22.5]);
      const [oe, ob] = pick([['tower', 'টাওয়ারের'], ['hill', 'পাহাড়ের'], ['pillar', 'স্তম্ভের'], ['temple', 'মন্দিরের']]);
      const askFoot = th !== 22.5 && Math.random() < 0.3;
      const val = { 15: [`${k} m`, `${k}√3 m`], 30: [`${k}√3 m`, `${k} m`], 22.5: [`${k}√2 m`, null] }[th];
      const ans = askFoot ? val[1] : val[0];
      const sin2 = { 15: '1/2', 30: '√3/2', 22.5: '1/√2' }[th], cos2 = { 15: '√3/2', 30: '1/2' }[th];
      const hv = d * Math.sin((2 * th * Math.PI) / 180), xq = hv * ct(2 * th);
      return mkS({
        fig: towerFig(hv, [{ n: 'P', x: -xq - d, t: dg(th), r: 40, }, { n: 'Q', x: -xq, t: dg(2 * th), r: 24 }], { hl: askFoot ? '' : '?', gl: askFoot ? [['P', 'Q', `${d} m`], ['Q', 'B', '?']] : [['P', 'Q', `${d} m`]], label: `P থেকে কোণ ${th}°, ${d} মিটার হেঁটে Q থেকে ${2 * th}°; ${askFoot ? 'QB' : 'উচ্চতা AB'} = ?` }),
        en: `The angle of elevation of the top of a ${oe} from a point on the ground is ${th}°. On walking ${d} m towards the ${oe}, the angle of elevation becomes ${2 * th}°. Find ${askFoot ? `the distance of the second point from the foot of the ${oe}` : `the height of the ${oe}`}.`,
        bn: `মাটির একটি বিন্দু থেকে একটি ${ob} চূড়ার উন্নতি কোণ ${th}°। ${ob} দিকে ${d} মিটার হাঁটার পর উন্নতি কোণ হয় ${2 * th}°। ${askFoot ? `দ্বিতীয় বিন্দু থেকে ${ob} পাদদেশের দূরত্ব` : `${ob} উচ্চতা`} কত?`,
        ans, wrong: W(ans, [`${k} m`, `${k}√3 m`, `${k}√2 m`, `${d} m`, `${d}√3 m`, `${3 * k} m`]),
        steps: [`বহিঃস্থ কোণ ${2 * th}° = ${th}° + চূড়ার কোণ → চূড়ার কোণ = ${th}°`, `ত্রিভুজটি সমদ্বিবাহু: দ্বিতীয় বিন্দু থেকে চূড়ার দৃষ্টিরেখা = ${d} মিটার`, askFoot ? `দূরত্ব = ${d} × cos ${2 * th}° = ${d} × ${cos2}` : `h = ${d} × sin ${2 * th}° = ${d} × ${sin2}`, `= ${ans}`],
        trick: 'θ থেকে 2θ হলে হাঁটা পথ = কাছের বিন্দুর দৃষ্টিরেখা; h = d sin 2θ।',
      });
    },
  },
  {
    id: 'ratiod', lvl: 1, bn: 'একই উচ্চতা, দুই কোণ → দূরত্ব বা উচ্চতার অনুপাত',
    gen() {
      const [al, be] = pick([[30, 60], [30, 45], [45, 60]]), k = ri(5, 90);
      const R = { '30,60': '3 : 1', '30,45': '√3 : 1', '45,60': '√3 : 1' }[`${al},${be}`];
      const inv = (r) => r.split(' : ').reverse().join(' : ');
      const pool = ['3 : 1', '1 : 3', '√3 : 1', '1 : √3', '2 : 1', '3 : 2', '1 : 2'];
      const [oe, ob] = pick([['tower', 'টাওয়ারের'], ['pole', 'খুঁটির'], ['building', 'বাড়ির'], ['chimney', 'চিমনির'], ['temple', 'মন্দিরের']]);
      if (Math.random() < 0.5) {
        return mkS({
          fig: towerFig(k, [{ n: 'A', x: -k * ct(al), t: dg(al), r: 30 }, { n: 'B', x: -k * ct(be), t: dg(be), r: 22 }], { top: 'T', foot: 'F', hl: `${k} m`, gl: [['B', 'F', 'x₂']], dim: [['A', 'F', 'x₁']], label: `${oe} TF = ${k} মিটার, A ও B থেকে কোণ ${al}° ও ${be}°; x₁ : x₂ = ?`, more: (P, sp) => sp.txt.push(['T', 'x₁ : x₂ = ?', { dx: 16, dy: 4, anchor: 'start' }]) }),
          en: `The top of a ${k} m high ${oe} is seen from points A and B on the ground (on the same side) at angles of elevation ${al}° and ${be}° respectively. Find the ratio of the distances of A and B from the foot of the ${oe}.`,
          bn: `${k} মিটার উঁচু ${ob} চূড়া মাটির A ও B বিন্দু (একই দিকে) থেকে যথাক্রমে ${al}° ও ${be}° উন্নতি কোণে দেখা যায়। ${ob} পাদদেশ থেকে A ও B-এর দূরত্বের অনুপাত কত?`,
          ans: R, wrong: [inv(R), ...pool.filter((x) => x !== R)],
          steps: ['দূরত্ব = h cot θ, h একই', `অনুপাত = cot ${al}° : cot ${be}° = ${COT[al]} : ${COT[be]}`, `= ${R}`],
          trick: 'উচ্চতার মান লাগে না; ছোট কোণের বিন্দু দূরে।',
        });
      }
      const Rh = inv(R);
      const P = { B: [0, 0], A: [0, k * tn(al)], M: [k, 0], D: [2 * k, 0], C: [2 * k, k * tn(be)], g1: [-k * 0.15, 0], g2: [2.15 * k, 0] };
      const fig = scene(P, {
        seg: [['g1', 'g2', { w: 2 }], ['B', 'A', { w: 4.5 }], ['D', 'C', { w: 4.5 }], ['M', 'A', { accent: true, w: 2.2 }], ['M', 'C', { accent: true, w: 2.2 }]],
        ang: [['M', 'B', 'A', dg(al), { r: 26 }], ['M', 'D', 'C', dg(be), { r: 26 }]], lab: [['B', 'A', 'h₁', { away: 'M' }], ['D', 'C', 'h₂', { away: 'M' }], ['B', 'M', `${k} m`, { away: 'A' }], ['M', 'D', `${k} m`, { away: 'A' }]],
        nm: [['A', 'A', 0, -15], ['B', 'B', 0, 18], ['C', 'C', 0, -15], ['D', 'D', 0, 18], ['M', 'M', 0, 18]], txt: [['A', 'h₁ : h₂ = ?', { dx: 14, dy: -6, anchor: 'start' }]],
      }, `দুটি ${oe} AB ও CD, মধ্যবিন্দু M থেকে কোণ ${al}° ও ${be}°; h₁ : h₂ = ?`);
      return mkS({
        fig,
        en: `Two ${oe}s stand ${2 * k} m apart. From the mid-point of the line joining their feet, the angles of elevation of their tops are ${al}° and ${be}°. Find the ratio of their heights.`,
        bn: `দুটি ${ob} পাদদেশের দূরত্ব ${2 * k} মিটার। পাদদেশ দুটির সংযোগরেখার মধ্যবিন্দু থেকে চূড়া দুটির উন্নতি কোণ ${al}° ও ${be}°। উচ্চতার অনুপাত কত?`,
        ans: Rh, wrong: [R, ...pool.filter((x) => x !== Rh)],
        steps: ['মধ্যবিন্দু থেকে দুই দূরত্ব সমান = ' + k + ' মিটার', `উচ্চতা = ${k} tan θ → অনুপাত = tan ${al}° : tan ${be}°`, `= ${TAN[al]} : ${TAN[be]}`, `= ${Rh}`],
        trick: 'দূরত্ব সমান হলে উচ্চতার অনুপাত = tan-এর অনুপাত।',
      });
    },
  },
  // ---------- round 4: more PYQ patterns ----------
  {
    id: 'river', lvl: 2, bn: 'নদীর প্রস্থ (পাড় থেকে পিছিয়ে যাওয়া / সেতু থেকে দুই পাড়)',
    gen() {
      if (Math.random() < 0.5) {
        const k = ri(3, 40), d = 2 * k, [obj, objB] = pick([['tree', 'গাছের'], ['tower', 'টাওয়ারের'], ['temple', 'মন্দিরের'], ['pole', 'খুঁটির']]), askW = Math.random() < 0.6;
        const fig = towerFig(k * R3, [{ n: 'D', x: -3 * k, t: '30°' }, { n: 'C', x: -k, t: '60°', r: 22 }], { gl: [['D', 'C', `${d} m`], ['C', 'B', askW ? '?' : 'w']], hl: askW ? '' : '?', label: `নদীর ওপারে ${obj} AB; এপারের C থেকে 60°, ${d} মিটার পিছিয়ে D থেকে 30°; ${askW ? 'নদীর প্রস্থ CB' : 'উচ্চতা AB'} = ?`, more: (P, sp) => sp.seg.push(['C', 'B', { accent: true, w: 5, dash: true }]) });
        const en = `A person standing on the bank of a river observes that the angle of elevation of the top of a ${obj} on the opposite bank is 60°. When he moves ${d} m away from the bank, the angle of elevation becomes 30°. Find the ${askW ? 'width of the river' : `height of the ${obj}`}.`;
        const bn = `নদীর পাড়ে দাঁড়িয়ে একজন দেখে ওপারের একটি ${objB} চূড়ার উন্নতি কোণ 60°। পাড় থেকে ${d} মিটার পিছিয়ে গেলে কোণ হয় 30°। ${askW ? 'নদীর প্রস্থ' : `${objB} উচ্চতা`} কত?`;
        if (askW) return mk({
          fig, en, bn, ans: k, unit: ' m', wrong: [d, 3 * k, k * 1.5],
          steps: ['প্রস্থ w হলে h = w tan 60° = w√3', `আবার h = (w + ${d}) tan 30° = (w + ${d})/√3`, `3w = w + ${d} → 2w = ${d}`, `w = ${k} মিটার`],
          trick: '60° থেকে 30°-এ পিছোলে: পিছোনো পথ = 2 × প্রস্থ, তাই প্রস্থ = অর্ধেক।',
        });
        const ans = S(0, k);
        return mkS({
          fig, en, bn, ans, wrong: W(ans, S(0, 2 * k), S(k, 0), S(3 * k, 0), dis(0, k)),
          steps: ['প্রস্থ w হলে h = w√3 = (w + ' + d + ')/√3', `3w = w + ${d} → w = ${k}`, `h = ${k} × √3`, `= ${ans}`],
          trick: '30° ও 60° একই দিকে: h = (√3/2) × মাঝের দূরত্ব = (√3/2) × ' + d + '।',
        });
      }
      const [al, be] = pick([[30, 45], [30, 60], [45, 60]]), k = ri(2, 40);
      const h = al === 30 && be === 45 ? k : 3 * k;
      const A = { '30,45': [k, k], '30,60': [0, 4 * k], '45,60': [3 * k, k] }[`${al},${be}`], ans = S(...A);
      const same = { '30,45': [-k, k], '30,60': [0, 2 * k], '45,60': [3 * k, -k] }[`${al},${be}`];
      const x1 = h * ct(al), x2 = h * ct(be);
      const P = { P: [0, h], F: [0, 0], L: [-x1, 0], R: [x2, 0], l2: [-x1, h], r2: [x2, h], g1: [-x1 * 1.12, 0], g2: [x2 * 1.12 + x1 * 0.12, 0] };
      const fig = scene(P, {
        seg: [['g1', 'L', { w: 2 }], ['R', 'g2', { w: 2 }], ['L', 'R', { accent: true, w: 2, dash: true }], ['l2', 'r2', { w: 3.5 }], ['P', 'F', { w: 1.4, dash: true }], ['P', 'L', { accent: true, w: 2.2 }], ['P', 'R', { accent: true, w: 2.2 }]],
        rt: [['F', 'P', 'R']], ang: [['P', 'l2', 'L', dg(al), { r: 30 }], ['P', 'r2', 'R', dg(be), { r: 30 }]], dots: [['P', { r: 4.5 }]],
        lab: [['F', 'P', `${h} m`, { away: 'R', d: 6 }]], dim: [['L', 'R', '?']], nm: [['P', 'P', 0, -16], ['L', 'L', 0, 18], ['R', 'R', 0, 18], ['F', 'F', 8, 16]],
      }, `সেতুর বিন্দু P নদী থেকে ${h} মিটার উঁচু; দুই পাড় L ও R-এর অবনতি কোণ ${al}° ও ${be}°; নদীর প্রস্থ LR = ?`, { lift: 0.34 });
      return mkS({
        fig,
        en: `From a point on a bridge across a river, ${h} m above the water, the angles of depression of the two banks on opposite sides of the river are ${al}° and ${be}°. Find the width of the river.`,
        bn: `নদীর উপরের সেতুর একটি বিন্দু জল থেকে ${h} মিটার উঁচু। সেখান থেকে নদীর দুই বিপরীত পাড়ের অবনতি কোণ ${al}° ও ${be}°। নদীর প্রস্থ কত?`,
        ans, wrong: W(ans, ok(...same) ? S(...same) : null, S(0, A[1] * 2), S(A[0] + A[1], 0), dis(...A)),
        steps: [`এক পাড় পর্যন্ত = ${h} cot ${al}° = ${h} × ${COT[al]}`, `অন্য পাড় পর্যন্ত = ${h} cot ${be}° = ${h} × ${COT[be]}`, `প্রস্থ = ${h}(${COT[al]} + ${COT[be]})`, `= ${ans}`],
        trick: 'দুই পাড় সেতুর দুই দিকে — তাই cot যোগ: প্রস্থ = h(cot α + cot β)।',
      });
    },
  },
  {
    id: 'brokeOpp', lvl: 3, bn: 'ভাঙা টাওয়ার + উল্টো দিকের পর্যবেক্ষক',
    gen() {
      const key = pick(['30,60', '60,30', '45,45', '45,60']), [t1, t2] = key.split(',').map(Number), k = ri(2, 15);
      const y = key === '45,45' ? k : 3 * k;
      const QR = { '30,60': S(0, 4 * k), '60,30': S(0, 4 * k), '45,45': S(2 * k, 0), '45,60': S(3 * k, k) }[key];
      const ans = { '30,60': `${9 * k} m`, '60,30': S(3 * k, 2 * k), '45,45': `${k}(1 + √2) m`, '45,60': `${3 * k}(1 + √2) m` }[key];
      const wrong = W(ans, `${2 * y} m`, `${y} m`, key.startsWith('45') ? [`${y}√2 m`, `${2 * y}√2 m`, `${y}(2 + √2) m`] : [S(y, 2 * y), S(0, 3 * y), S(4 * y, 0), S(3 * k, 4 * k), `${6 * k} m`]);
      const xq = y * ct(t1), xr = y * ct(t2);
      const P = { B: [0, 0], P: [0, y], Q: [-xq, 0], R: [xr, 0], g1: [-xq * 1.15, 0], g2: [xr * 1.15, 0], T0: [0, y * 1.25] };
      const fig = scene(P, {
        seg: [['g1', 'g2', { w: 2 }], ['B', 'P', { w: 4.5 }], ['P', 'Q', { w: 4 }], ['R', 'P', { accent: true, w: 2.2 }]],
        rt: [['B', 'P', 'R']], ang: [['Q', 'B', 'P', dg(t1), { r: 26 }], ['R', 'B', 'P', dg(t2), { r: 26 }]], dim: [['Q', 'R', QR]],
        nm: [['B', 'B', 6, 16], ['P', 'P', -14, -2], ['Q', 'Q', 0, 18], ['R', 'R', 0, 18]], txt: [['T0', 'BP + PQ = ?', { dx: 0, dy: -4 }]],
      }, `টাওয়ার P-তে ভেঙে মাথা Q-তে মাটি ছোঁয় (${t1}°), উল্টো দিকের R থেকে P-এর কোণ ${t2}°, QR = ${QR}; মোট উচ্চতা ?`, { lift: 0.34 });
      const isN = key === '30,60';
      const q = {
        fig,
        en: `A tower is broken at a point P above the ground. Its top touches the ground at Q, making an angle of ${t1}° with the ground. From a point R on the other side of the tower (Q, foot of the tower and R in one line), the angle of elevation of P is ${t2}°. If QR = ${QR}, find the original height of the tower.`,
        bn: `একটি টাওয়ার মাটির উপরে P বিন্দুতে ভেঙে গেল; মাথা Q বিন্দুতে মাটি ছুঁয়ে মাটির সঙ্গে ${t1}° কোণ করল। টাওয়ারের উল্টো দিকের R বিন্দু থেকে P-এর উন্নতি কোণ ${t2}° (Q, পাদদেশ ও R এক রেখায়)। QR = ${QR} হলে টাওয়ারের আসল উচ্চতা কত?`,
        steps: [`P-এর উচ্চতা y ধরি: QB = y cot ${t1}°, BR = y cot ${t2}°`, `y(${COT[t1]} + ${COT[t2]}) = ${QR.replace(' m', '')}`, `y = ${y}`, `ভাঙা অংশ PQ = y ÷ sin ${t1}° = ${t1 === 45 ? `${y}√2` : t1 === 30 ? 2 * y : `${2 * k}√3`}`, `মোট = ${y} + ${t1 === 45 ? `${y}√2` : t1 === 30 ? 2 * y : `${2 * k}√3`} = ${ans}`],
        trick: 'আগে শুধু y (ভাঙার উচ্চতা) — cot যোগ করে; তারপর মোট = y(1 + cosec θ₁)। 30° হলে মোট = 3y।',
      };
      return isN ? mk({ ...q, ans: 9 * k, unit: ' m', wrong: [6 * k, 3 * k, 12 * k, 4 * k] }) : mkS({ ...q, ans, wrong });
    },
  },
  {
    id: 'propshadow', lvl: 1, bn: 'একই সময়ে দুই বস্তুর ছায়া (অনুপাত)',
    gen() {
      let p, q; do { p = ri(1, 9); q = ri(1, 9); } while (p === q || gcd(p, q) !== 1);
      const m = ri(1, 6), n = ri(2, 12), storey = Math.random() < 0.3;
      let h1 = q * m, s1 = p * m, h2 = q * n, s2 = p * n;
      if (n === m) { h2 += q; s2 += p; }
      const [o1, o1B, o2, o2B] = pick([['a lamp post', 'একটি ল্যাম্পপোস্টের', 'a tree', 'একটি গাছের'], ['a pole', 'একটি খুঁটির', 'a tower', 'একটি টাওয়ারের'], ['a pillar', 'একটি স্তম্ভের', 'a building', 'একটি বাড়ির']]);
      const u = storey ? ' তলা' : ' m';
      const P = { B1: [0, 0], A1: [0, h1], C1: [-s1, 0], B2: [s1 * 0.6 + s2, 0], A2: [s1 * 0.6 + s2, h2], C2: [s1 * 0.6, 0], g1: [-s1 * 1.2, 0], g2: [s1 * 0.6 + s2 * 1.15, 0] };
      const fig = scene(P, {
        seg: [['g1', 'g2', { w: 2 }], ['B1', 'A1', { w: 4 }], ['B2', 'A2', { w: 4.5 }], ['C1', 'A1', { accent: true, w: 2 }], ['C2', 'A2', { accent: true, w: 2 }]],
        ang: [['C1', 'B1', 'A1', 'θ', { r: 22 }], ['C2', 'B2', 'A2', 'θ', { r: 22 }]],
        lab: [['B1', 'A1', storey ? `${h1} তলা` : `${h1} m`, { away: 'C1' }], ['C1', 'B1', `${s1} m`, { away: 'A1' }], ['C2', 'B2', `${s2} m`, { away: 'A2' }], ['B2', 'A2', '?', { away: 'C2' }]],
      }, `একই সময়ে: উচ্চতা ${h1}${u}-এর ছায়া ${s1} মিটার; ছায়া ${s2} মিটার হলে উচ্চতা ?`);
      if (storey) return mk({
        fig,
        en: `At a certain time, a ${h1}-storey building casts a shadow ${s1} m long. At the same time, how many storeys does a building have whose shadow is ${s2} m long?`,
        bn: `একই সময়ে ${h1} তলা বাড়ির ছায়া ${s1} মিটার। সেই সময়ে যে বাড়ির ছায়া ${s2} মিটার, সেটি কত তলা?`,
        ans: h2, wrong: [h2 + 1, h2 - 1 > 0 ? h2 - 1 : h2 + 2, Math.round((s2 * s1) / h1) || h2 + 3],
        steps: ['একই সময়ে সূর্যের কোণ এক — উচ্চতা : ছায়া স্থির', `${h1}/${s1} = x/${s2}`, `x = ${h1} × ${s2} ÷ ${s1}`, `= ${h2} তলা`],
        trick: 'একই সময় = একই tan θ: উচ্চতা ছায়ার সমানুপাতিক — সরাসরি ঐকিক নিয়ম।',
      });
      return mk({
        fig,
        en: `At a certain time of the day, ${o1} ${h1} m tall casts a shadow ${s1} m long. At the same time, ${o2} casts a shadow ${s2} m long. Find the height of ${o2.replace('a ', 'the ')}.`,
        bn: `দিনের একই সময়ে ${h1} মিটার উঁচু ${o1B} ছায়া ${s1} মিটার, আর ${o2B} ছায়া ${s2} মিটার। ${o2B.replace('একটি ', '')} উচ্চতা কত?`,
        ans: h2, unit: ' m', wrong: [Math.round((s1 * s2) / h1), h2 + h1, s2 - s1 + h1 > 0 && s2 - s1 + h1 !== h2 ? s2 - s1 + h1 : h2 * 2],
        steps: ['একই সময়ে সূর্যের উন্নতি কোণ θ একই', `tan θ = ${h1}/${s1} = h/${s2}`, `h = ${h1} × ${s2} ÷ ${s1}`, `= ${h2} মিটার`],
        trick: 'উচ্চতা/ছায়া অনুপাত একই — h₂ = h₁ × s₂/s₁ (কোণ জানার দরকার নেই)।',
      });
    },
  },
  {
    id: 'street', lvl: 3, bn: 'রাস্তার দুপাশের জানালায় একই মই',
    gen() {
      const sets = [[25, [7, 24], [15, 20]], [13, [5, 12], [12, 5]], [5, [3, 4], [4, 3]], [17, [8, 15], [15, 8]], [65, [16, 63], [33, 56]], [65, [25, 60], [39, 52]], [85, [13, 84], [36, 77]], [85, [40, 75], [51, 68]], [25, [7, 24], [20, 15]], [29, [20, 21], [21, 20]]];
      let [L, [b1, h1], [b2, h2]] = pick(sets);
      const m = L <= 29 ? ri(1, 4) : 1, [lo, loB] = pick([['ladder', 'মই'], ['pole', 'খুঁটি'], ['bamboo', 'বাঁশ']]);
      L *= m; b1 *= m; h1 *= m; b2 *= m; h2 *= m;
      if (Math.random() < 0.5) [b1, h1, b2, h2] = [b2, h2, b1, h1];
      const w = b1 + b2;
      const P = { W1: [0, 0], H1: [0, h1], O: [b1, 0], W2: [w, 0], H2: [w, h2], t1: [0, Math.max(h1, h2) * 1.12], t2: [w, Math.max(h1, h2) * 1.12] };
      const fig = scene(P, {
        seg: [['W1', 'W2', { w: 2 }], ['W1', 't1', { w: 5 }], ['W2', 't2', { w: 5 }], ['O', 'H1', { accent: true, w: 3 }], ['O', 'H2', { accent: true, w: 3, dash: true }]],
        rt: [['W1', 'O', 'H1'], ['W2', 'O', 'H2']], dots: [['H1', { r: 5 }], ['H2', { r: 5 }]],
        lab: [['W1', 'H1', `${h1} m`, { away: 'O' }], ['W2', 'H2', `${h2} m`, { away: 'O' }], ['O', 'H1', `${L} m`, { away: 'W1' }]], dim: [['W1', 'W2', '?']], nm: [['O', 'O', 0, 16]],
      }, `রাস্তার মাঝে O থেকে ${L} মিটার মই বাঁ দিকে ${h1} মিটার, ডান দিকে ${h2} মিটার উঁচু জানালা ছোঁয়; রাস্তার প্রস্থ ?`, { lift: 0.34 });
      return mk({
        fig,
        en: `A ${L} m long ${lo} placed at a point in a street reaches a window ${h1} m high on one side. Keeping its foot at the same point, it is turned to the other side and reaches a window ${h2} m high. Find the width of the street.`,
        bn: `রাস্তার একটি বিন্দুতে রাখা ${L} মিটার লম্বা ${loB} একপাশের ${h1} মিটার উঁচু জানালায় পৌঁছায়। গোড়া একই জায়গায় রেখে অন্য পাশে ঘোরালে সেটি ${h2} মিটার উঁচু জানালায় পৌঁছায়। রাস্তার প্রস্থ কত?`,
        ans: w, unit: ' m', wrong: [Math.abs(b1 - b2) || w + 2, h1 + h2, 2 * L > w ? 2 * L : w + 5, b1 + h2],
        steps: [`এক দিকের গোড়ার দূরত্ব = √(${L}² − ${h1}²) = √${L * L - h1 * h1} = ${b1}`, `অন্য দিকে = √(${L}² − ${h2}²) = √${L * L - h2 * h2} = ${b2}`, `প্রস্থ = ${b1} + ${b2}`, `= ${w} মিটার`],
        trick: 'দুটো সমকোণী ত্রিভুজ, অতিভুজ একই (মই) — ত্রয়ী চিনে ফেলো (3-4-5, 5-12-13, 7-24-25, 15-20-25)।',
      });
    },
  },
  {
    id: 'approx', lvl: 1, bn: '√3 = 1.732 বসিয়ে দশমিকে উত্তর',
    gen() {
      const v = ri(0, 2), r3 = pick(['1.732', '1.73']), R = Number(r3);
      const obj = pick([['tower', 'টাওয়ারের', 'টাওয়ার'], ['building', 'বাড়ির', 'বাড়ি'], ['tree', 'গাছের', 'গাছ'], ['pole', 'খুঁটির', 'খুঁটি']]);
      if (v === 0) {
        const d = r3 === '1.732' ? 5 * ri(2, 40) : ri(5, 150), ans = Math.round(d * R * 100) / 100;
        return mk({
          fig: towerFig(d * R3, [{ n: 'P', x: -d, t: '60°' }], { hl: '?', gl: [['P', 'B', `${d} m`]], label: `দূরত্ব ${d} মিটার, কোণ 60°, উচ্চতা ?` }),
          en: `From a point ${d} m away from the foot of a ${obj[0]}, the angle of elevation of its top is 60°. Find the height of the ${obj[0]} (take √3 = ${r3}).`,
          bn: `একটি ${obj[1]} পাদদেশ থেকে ${d} মিটার দূরের বিন্দু থেকে চূড়ার উন্নতি কোণ 60°। উচ্চতা কত? (√3 = ${r3} ধরো)`,
          ans, unit: ' m', wrong: [Math.round((d / R) * 100) / 100, Math.round(d * 1.414 * 100) / 100, Math.round(d * R * 50) / 100],
          steps: ['h = d tan 60° = d√3', `= ${d} × ${r3}`, `= ${f(ans)} মিটার`],
          trick: 'আগে k√3 আকারে উত্তর লেখো, শেষে একবারই √3 বসাও — অপশন প্রায়ই d × 1.732 আর d ÷ 1.732 দুটোই রাখে।',
        });
      }
      if (v === 1) {
        const h = r3 === '1.732' ? 5 * ri(2, 40) : ri(5, 150), ans = Math.round(h * R * 100) / 100;
        return mk({
          fig: towerFig(h, [{ n: 'P', x: -h * R3, t: '30°' }], { hl: `${h} m`, gl: [['P', 'B', '?']], label: `উচ্চতা ${h} মিটার, কোণ 30°, দূরত্ব ?` }),
          en: `A ${obj[0]} is ${h} m high. Find the distance of a point on the ground from its foot if the angle of elevation of its top from that point is 30° (take √3 = ${r3}).`,
          bn: `একটি ${obj[2]} ${h} মিটার উঁচু। মাটির যে বিন্দু থেকে চূড়ার উন্নতি কোণ 30°, সেটি পাদদেশ থেকে কত দূরে? (√3 = ${r3})`,
          ans, unit: ' m', wrong: [Math.round((h / R) * 100) / 100, Math.round(h * 2 * 100) / 100, Math.round(h * 1.5 * 100) / 100],
          steps: ['d = h cot 30° = h√3', `= ${h} × ${r3}`, `= ${f(ans)} মিটার`],
          trick: '30°-তে দূরত্ব = উচ্চতা × 1.732 (বড় সংখ্যা), 60°-তে দূরত্ব = উচ্চতা ÷ 1.732 (ছোট সংখ্যা)।',
        });
      }
      const k = r3 === '1.732' ? 5 * ri(1, 30) : ri(3, 100), d = 2 * k, ans = Math.round(k * R * 100) / 100;
      return mk({
        fig: towerFig(k * R3, [{ n: 'C', x: -3 * k, t: '30°' }, { n: 'D', x: -k, t: '60°', r: 22 }], { hl: '?', gl: [['C', 'D', `${d} m`]], label: `C থেকে 30°, D থেকে 60°, CD = ${d} মিটার, উচ্চতা ?` }),
        en: `The angles of elevation of the top of a ${obj[0]} from two points on the same side of it, ${d} m apart, are 30° and 60°. Find the height of the ${obj[0]} (take √3 = ${r3}).`,
        bn: `একই দিকে ${d} মিটার ব্যবধানের দুটি বিন্দু থেকে একটি ${obj[1]} চূড়ার উন্নতি কোণ 30° ও 60°। উচ্চতা কত? (√3 = ${r3})`,
        ans, unit: ' m', wrong: [Math.round(d * R * 100) / 100, Math.round(k * 1.414 * 100) / 100, Math.round((k / R) * 100) / 100],
        steps: ['30° ও 60° একই দিকে: h = (√3/2) × CD', `= (√3/2) × ${d} = ${k}√3`, `= ${k} × ${r3}`, `= ${f(ans)} মিটার`],
        trick: 'h = (√3/2)d — সূত্রে k√3 পেয়ে তবেই 1.732 দিয়ে গুণ।',
      });
    },
  },
];

const G = (body, label, h = 200) => `<svg viewBox="0 0 340 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_ELEV = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M20 170H320"/><path d="M270 170V40"/><path d="M258 170V158H270"/></g><path d="M60 170L270 40" stroke="var(--c)" stroke-width="3"/><path d="M110 170A50 50 0 0 0 102.5 144" fill="none" stroke="var(--c)" stroke-width="2.5"/><path d="M270 40H130" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M220 40A50 50 0 0 0 227.5 66" fill="none" stroke="currentColor" stroke-width="2"/><g fill="currentColor"><text x="114" y="160" fill="var(--c)">উন্নতি θ</text><text x="140" y="80">অবনতি θ</text><text x="276" y="110">h</text><text x="150" y="190">d</text><text x="44" y="190">P</text><text x="276" y="36">A</text><text x="276" y="190">B</text></g>`,
  'টাওয়ার AB, মাটির বিন্দু P থেকে উন্নতি কোণ θ, চূড়া A থেকে P-এর অবনতি কোণ θ, উচ্চতা h, দূরত্ব d',
);
const FIG_TWO = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M10 170H330"/><path d="M300 170V40"/></g><path d="M30 170L300 40M180 170L300 40" stroke="var(--c)" stroke-width="2.5"/><g fill="currentColor"><text x="68" y="162" fill="var(--c)">α</text><text x="210" y="162" fill="var(--c)">β</text><text x="306" y="110">h</text><text x="96" y="190">d</text><text x="22" y="190">C</text><text x="172" y="190">D</text><text x="294" y="190">B</text><text x="306" y="40">A</text></g><path d="M30 182H180" stroke="currentColor" stroke-width="1.5"/>`,
  'একই দিকে দুই বিন্দু C ও D থেকে টাওয়ার AB-এর উন্নতি কোণ α ও β, CD = d',
);
const FIG_BLDG = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M10 175H330"/><path d="M40 175V105H80V175"/><path d="M280 175V25"/></g><path d="M80 105L280 25M80 105L280 175" stroke="var(--c)" stroke-width="2.5"/><path d="M80 105H280" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5"/><g fill="currentColor"><text x="120" y="100" fill="var(--c)">α</text><text x="120" y="128" fill="var(--c)">β</text><text x="18" y="145">h</text><text x="288" y="70">H − h</text><text x="288" y="145">h</text><text x="170" y="195">x</text></g>`,
  'h উচ্চতার বাড়ির ছাদ থেকে টাওয়ারের চূড়ার উন্নতি কোণ α, পাদদেশের অবনতি কোণ β, দূরত্ব x',
);
const FIG_LAKE = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10 120H330"/><path d="M40 120V90"/></g><path d="M10 120H330" stroke="var(--c)" stroke-width="1" stroke-dasharray="2 4"/><path d="M40 90L280 20M40 90L280 190" stroke="var(--c)" stroke-width="2.5"/><path d="M40 90H280" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M280 20V190" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 4"/><circle cx="280" cy="20" r="6" fill="var(--c)"/><circle cx="280" cy="190" r="6" fill="none" stroke="var(--c)" stroke-width="2"/><g fill="currentColor" font-size="13"><text x="90" y="84" fill="var(--c)">α</text><text x="90" y="110" fill="var(--c)">β</text><text x="16" y="110">h</text><text x="288" y="62">H − h</text><text x="288" y="160">H + h</text><text x="200" y="135">জলতল</text><text x="292" y="24">মেঘ</text><text x="196" y="196">প্রতিবিম্ব</text></g>`,
  'হ্রদের জলতল থেকে h উঁচু বিন্দু থেকে মেঘের উন্নতি কোণ α, প্রতিবিম্বের অবনতি কোণ β; মেঘ জলতল থেকে H উঁচু, প্রতিবিম্ব H নিচে',
  200,
);

const lessons = [
  {
    t: 'উন্নতি কোণ ও অবনতি কোণ', lvl: 1, drill: ['tower', 'ratiod'],
    points: [
      'উন্নতি কোণ (angle of elevation): চোখ থেকে অনুভূমিক রেখা ধরে উপরের দিকে বস্তুটা দেখতে যে কোণ।',
      'অবনতি কোণ (angle of depression): উপর থেকে অনুভূমিক রেখা ধরে নিচের বস্তুটা দেখতে যে কোণ।',
      'A থেকে P-এর অবনতি কোণ = P থেকে A-এর উন্নতি কোণ (একান্তর কোণ)।',
      'টাওয়ার, মাটি আর দৃষ্টিরেখা মিলে সমকোণী ত্রিভুজ হয়; টাওয়ার লম্ব, মাটির দূরত্ব ভূমি।',
      'উচ্চতা চাইলে দূরত্ব × tan θ; দূরত্ব চাইলে উচ্চতা × cot θ।',
    ],
    fig: FIG_ELEV,
    formula: ['h = d × tan θ', 'd = h × cot θ'],
    exs: [
      { q: 'টাওয়ার থেকে 30 মিটার দূরে উন্নতি কোণ 60° হলে উচ্চতা কত?', fig: towerFig(30 * R3, [{ n: 'P', x: -30, t: '60°' }], { hl: '?', gl: [['P', 'B', '30 m']], label: 'দূরত্ব 30 মিটার, কোণ 60°, উচ্চতা ?' }), steps: ['h = 30 × tan 60°', '= 30√3 মিটার'] },
      { q: '75 মিটার উঁচু পাহাড়ের চূড়া থেকে একটি নৌকার অবনতি কোণ 30°। নৌকা পাহাড় থেকে কত দূরে?', fig: towerFig(75, [{ n: 'P', x: -75 * R3, t: '30°' }], { dep: true, hl: '75 m', gl: [['P', 'B', '?']], label: 'পাহাড় 75 মিটার, নৌকা P-এর অবনতি কোণ 30°, দূরত্ব ?' }), steps: ['অবনতি কোণ = নৌকা থেকে উন্নতি কোণ = 30°', 'd = 75 × cot 30° = 75√3', '≈ 75 × 1.732 = 129.9 মিটার'] },
    ],
  },
  {
    t: 'দরকারি মান, ছায়া ও পর্যবেক্ষকের উচ্চতা', lvl: 1, drill: ['shadow', 'eye', 'propshadow', 'approx', 'tower'],
    points: [
      '30°-60°-90° ত্রিভুজে বাহু (30°-এর বিপরীত : 60°-এর বিপরীত : অতিভুজ) = 1 : √3 : 2। 45°-45°-90°-তে 1 : 1 : √2।',
      'ছায়া = উচ্চতা × cot(সূর্যের উন্নতি কোণ)। ছায়া উচ্চতার √3 গুণ → 30°, সমান → 45°, উচ্চতা ছায়ার √3 গুণ → 60°।',
      'পর্যবেক্ষকের চোখ মাটি থেকে e উঁচু হলে: বস্তুর উচ্চতা = e + d tan θ।',
      '1/√3 = √3/3, 1/(√3 − 1) = (√3 + 1)/2, 1/(√3 + 1) = (√3 − 1)/2।',
      '√3 ≈ 1.732 দরকার হলে শেষে বসাও।',
    ],
    table: [['tan 30°', '1/√3'], ['tan 45°', '1'], ['tan 60°', '√3'], ['sin 30°', '1/2'], ['cot 30°', '√3'], ['cot 45°', '1'], ['cot 60°', '1/√3'], ['sin 60°', '√3/2']],
    formula: ['shadow = h × cot θ', 'H = e + d × tan θ (e = eye level)'],
    exs: [
      { q: '1.5 মিটার লম্বা একজন লোক 28.5 মিটার উঁচু চিমনি থেকে কত দূরে দাঁড়ালে চূড়ার উন্নতি কোণ 45° হবে?', steps: ['চোখের উপরের অংশ = 28.5 − 1.5 = 27 মিটার', 'd = 27 × cot 45°', '= 27 মিটার'] },
      { q: 'সূর্যের উন্নতি কোণ 30° হলে 12 মিটার খুঁটির ছায়া কত?', fig: towerFig(12, [{ n: 'C', x: -12 * R3, t: '30°' }], { sun: true, hl: '12 m', gl: [['C', 'B', '?']], label: 'খুঁটি 12 মিটার, সূর্যের কোণ 30°, ছায়া ?' }), steps: ['ছায়া = 12 × cot 30°', '= 12√3 মিটার'] },
    ],
  },
  {
    t: 'মই, ঘুড়ি, বেলুনের তার ও ভাঙা গাছ (sin, cos)', lvl: 1, drill: ['ladder', 'balloon', 'tree', 'street'],
    points: [
      'মই, সুতো, তার, ভাঙা অংশ — এগুলো সবসময় অতিভুজ।',
      'উচ্চতা = অতিভুজ × sin θ; মাটির দূরত্ব = অতিভুজ × cos θ।',
      'ভাঙা গাছ: মোট উচ্চতা = দাঁড়িয়ে থাকা অংশ + ভাঙা অংশ (অতিভুজ)।',
      'ভাঙা অংশ মাটির সঙ্গে θ কোণ করলে: দাঁড়ানো অংশ = d tan θ, ভাঙা অংশ = d sec θ।',
    ],
    formula: ['height = L × sin θ', 'foot distance = L × cos θ', 'tree height = d tan θ + d sec θ'],
    exs: [
      { q: '20 মিটার লম্বা মই মাটির সঙ্গে 60° কোণে দেওয়ালে ঠেকানো। দেওয়ালে কত উঁচুতে ছোঁয়?', fig: hypFig(20, 60, { wall: true, angTxt: '60°', hyp: '20 m', vert: '?', label: 'মই 20 মিটার, মাটির সঙ্গে 60°, উচ্চতা ?' }), steps: ['উচ্চতা = 20 × sin 60°', '= 20 × √3/2', '= 10√3 মিটার'] },
      { q: 'ঝড়ে ভাঙা গাছের মাথা গোড়া থেকে 9 মিটার দূরে মাটি ছুঁয়ে 30° কোণ করে। গাছের উচ্চতা?', steps: ['দাঁড়ানো অংশ = 9 tan 30° = 9/√3 = 3√3', 'ভাঙা অংশ = 9 sec 30° = 18/√3 = 6√3', 'মোট = 9√3 মিটার'] },
    ],
  },
  {
    t: 'দুই বিন্দু থেকে পর্যবেক্ষণ (একই দিক / বিপরীত দিক)', lvl: 2, drill: ['twopt', 'opp', 'ratiod', 'shadow2', 'river'],
    points: [
      'একই দিকে দুই বিন্দু (দূরত্ব d): h(cot α − cot β) = d।',
      'বিপরীত দিকে দুই বিন্দু: h(cot α + cot β) = d।',
      '30° ও 60° একই দিকে: h = (√3/2)d; কাছের বিন্দু থেকে পাদদেশ = d/2।',
      'রাস্তার দুপাশে সমান দুটি খুঁটি, মাঝখান থেকে 60° ও 30°: h = (√3/4) × রাস্তার প্রস্থ।',
      'ছায়ার বৃদ্ধি আর হেঁটে কাছে যাওয়া — দুটোই একই সমীকরণ।',
    ],
    fig: FIG_TWO,
    formula: ['Same side: h = d/(cot α − cot β)', 'Opposite sides: h = d/(cot α + cot β)'],
    exs: [
      { q: 'একই দিকের দুই বিন্দু থেকে উন্নতি কোণ 30° ও 60°, বিন্দু দুটির দূরত্ব 40 মিটার। উচ্চতা কত?', fig: towerFig(20 * R3, [{ n: 'C', x: -60, t: '30°' }, { n: 'D', x: -20, t: '60°', r: 22 }], { hl: '?', gl: [['C', 'D', '40 m']], label: 'C থেকে 30°, D থেকে 60°, CD = 40 মিটার' }), steps: ['h(√3 − 1/√3) = 40', 'h × 2/√3 = 40', 'h = 20√3 মিটার'] },
      { q: '80 মিটার চওড়া রাস্তার দুপাশে সমান দুটি খুঁটি; মাঝের একটি বিন্দু থেকে উন্নতি কোণ 60° ও 30°। খুঁটির উচ্চতা?', steps: ['h(cot 60° + cot 30°) = 80', 'h × 4/√3 = 80', 'h = 20√3 মিটার'] },
    ],
  },
  {
    t: 'চলমান পর্যবেক্ষক ও বস্তু: হাঁটা, গাড়ি, বিমান, বেলুন', lvl: 2, drill: ['move', 'plane', 'balloon', 'double'],
    points: [
      'টাওয়ারের দিকে হাঁটলে উচ্চতা স্থির, দূরত্ব h cot α থেকে h cot β হয়।',
      '30° থেকে 60°: হাঁটা পথ = 2 ভাগ, বাকি পথ = 1 ভাগ (দূরত্ব 3 : 1)। সমবেগে চললে বাকি সময় = আগের সময়ের অর্ধেক।',
      'অনুভূমিক বিমান: উচ্চতা h স্থির; অতিক্রান্ত দূরত্ব = h(cot ছোট কোণ − cot বড় কোণ); গতি = দূরত্ব ÷ সময়।',
      'খাড়া উঠতে থাকা বেলুন: মাটির দূরত্ব d স্থির; ওঠা = d(tan β − tan α)।',
      'm/s থেকে km/h: × 18/5।',
    ],
    formula: ['distance moved = h(cot α − cot β)', 'rise = d(tan β − tan α)', 'speed = distance ÷ time; 1 m/s = 18/5 km/h'],
    exs: [
      { q: '1500√3 মিটার উঁচুতে অনুভূমিক বিমানের উন্নতি কোণ 15 সেকেন্ডে 60° থেকে 30° হলো। গতি (কিমি/ঘণ্টা)?', fig: planeFig(1500 * R3, 60, 30, '1500√3 m', '? (15 s)'), steps: ['দূরত্ব = 1500√3(√3 − 1/√3) = 4500 − 1500 = 3000 মিটার', 'গতি = 3000 ÷ 15 = 200 মিটার/সেকেন্ড', '= 200 × 18/5 = 720 কিমি/ঘণ্টা'] },
      { q: 'একটি গাড়ি টাওয়ারের দিকে যাচ্ছে; উন্নতি কোণ 30° থেকে 60° হতে 12 মিনিট লাগল। আর কত সময়ে পৌঁছাবে?', steps: ['30° থেকে 60°: অতিক্রান্ত : বাকি = 2 : 1', '2 ভাগ যেতে 12 মিনিট', 'বাকি 1 ভাগ = 6 মিনিট'] },
    ],
  },
  {
    t: 'বাড়ি ও টাওয়ার, দুটি টাওয়ার', lvl: 2, drill: ['bldg', 'twotower', 'hillpole', 'depress'],
    points: [
      'বাড়ির ছাদ থেকে অনুভূমিক রেখা টাওয়ারকে দুই ভাগে ভাগ করে: নিচের অংশ = বাড়ির উচ্চতা h।',
      'পাদদেশের অবনতি কোণ β থেকে দূরত্ব x = h cot β; চূড়ার উন্নতি কোণ α থেকে উপরের অংশ = x tan α।',
      'টাওয়ারের উচ্চতা H = h + x tan α।',
      'দুটি টাওয়ারের পাদদেশ থেকে পরস্পরের চূড়ার উন্নতি কোণ α ও β হলে উচ্চতার অনুপাত = tan α : tan β।',
      'দুটি খুঁটির মাথার দূরত্ব = √(d² + (উচ্চতার পার্থক্য)²)।',
      'পাহাড় থেকে খুঁটির মাথা ও গোড়ার অবনতি কোণ α < β: x = H cot β, খুঁটি = H − x tan α। (30°, 60°) হলে খুঁটি = 2H/3।',
    ],
    fig: FIG_BLDG,
    formula: ['x = h cot β', 'H = h + x tan α', 'H₁ : H₂ = tan α : tan β'],
    exs: [
      { q: '12 মিটার উঁচু বাড়ির ছাদ থেকে টাওয়ারের চূড়ার উন্নতি কোণ 60°, পাদদেশের অবনতি কোণ 30°। টাওয়ারের উচ্চতা?', fig: bldgFig(12, 12 * R3, 48, { up: '60°', down: '30°', hl: '12 m', Hl: '?', names: ['A', 'B', 'C', 'D'], label: 'বাড়ি 12 মিটার, চূড়া 60°, পাদদেশ 30°' }), steps: ['x = 12 × cot 30° = 12√3', 'উপরের অংশ = 12√3 × √3 = 36', 'H = 12 + 36 = 48 মিটার'] },
      { q: 'ছোট টাওয়ারের গোড়া থেকে বড়টির চূড়া 60°, বড়টির গোড়া থেকে ছোটটির চূড়া 30°। বড়টি 90 মিটার হলে ছোটটি?', steps: ['দূরত্ব = 90 cot 60° = 90/√3', 'ছোট = (90/√3) × tan 30° = 90/3', '= 30 মিটার'] },
    ],
  },
  {
    t: 'পূরক কোণ ও পতাকাদণ্ড', lvl: 3, drill: ['compAng', 'flag', 'double'],
    points: [
      'পাদদেশ থেকে a ও b দূরের দুই বিন্দুতে উন্নতি কোণ পূরক (θ ও 90° − θ) হলে h = √(ab)।',
      'টাওয়ারের মাথায় পতাকাদণ্ড: টাওয়ার = d tan α, টাওয়ার + দণ্ড = d tan β।',
      'দণ্ডের দৈর্ঘ্য L জানা থাকলে: h = x tan α, h + L = x tan β; x বাদ দিয়ে h বের করো।',
      'মূর্তি ও বেদি (statue on pedestal) একই ধাঁচ।',
      'θ থেকে 2θ: চূড়ার কোণও θ, তাই ত্রিভুজ সমদ্বিবাহু — কাছের দৃষ্টিরেখা = হাঁটা পথ d, h = d sin 2θ।',
    ],
    formula: ['h = √(ab)', 'flagstaff = d(tan β − tan α)', 'h = L tan α/(tan β − tan α)'],
    exs: [
      { q: 'পাদদেশ থেকে 4 মিটার ও 9 মিটার দূরের দুই বিন্দুতে উন্নতি কোণ পূরক। উচ্চতা?', steps: ['tan θ = h/4, cot θ = h/9', 'গুণ: 1 = h²/36', 'h = 6 মিটার'] },
      { q: 'টাওয়ারের মাথায় 10 মিটার দণ্ড; মাটির বিন্দু থেকে দণ্ডের নিচ ও উপর 30° ও 60°। টাওয়ারের উচ্চতা?', steps: ['h = x/√3, h + 10 = x√3', 'h + 10 = 3h', 'h = 5 মিটার'] },
    ],
  },
  {
    t: 'হ্রদে প্রতিবিম্ব (Reflection in a lake)', lvl: 3, drill: ['lake'],
    points: [
      'স্থির জলে বস্তু জলতল থেকে যত উপরে, প্রতিবিম্ব ঠিক তত নিচে।',
      'পর্যবেক্ষক জলতল থেকে h উঁচু হলে: বস্তু তার থেকে (H − h) উপরে, প্রতিবিম্ব (H + h) নিচে।',
      'tan α = (H − h)/x, tan β = (H + h)/x → H = h(tan β + tan α)/(tan β − tan α)।',
      'α = 30°, β = 60° হলে H = 2h; (30°, 45°) বা (45°, 60°) হলে H = h(2 + √3)।',
    ],
    fig: FIG_LAKE,
    formula: ['H = h(tan β + tan α)/(tan β − tan α)', '(H + h)/(H − h) = tan β/tan α'],
    exs: [
      { q: 'হ্রদ থেকে 20 মিটার উঁচু বিন্দু থেকে মেঘের উন্নতি কোণ 30°, প্রতিবিম্বের অবনতি কোণ 60°। মেঘের উচ্চতা?', steps: ['(H + 20)/(H − 20) = tan 60°/tan 30° = 3', 'H + 20 = 3H − 60', 'H = 40 মিটার'] },
      { q: 'একই প্রশ্নে কোণ 45° ও 60° হলে?', steps: ['(H + 20)/(H − 20) = √3', 'H(√3 − 1) = 20(√3 + 1)', 'H = 20(2 + √3) ≈ 74.64 মিটার'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['twopt', 'move', 'bldg', 'brokeOpp', 'river'],
    points: [
      'ভাগ পদ্ধতি (unit method): 30-60-90 ত্রিভুজে 30°-এর বিপরীত বাহু = 1 ভাগ, 60°-এর বিপরীত = √3 ভাগ, অতিভুজ = 2 ভাগ। tan/cot না লিখে সোজা ভাগ বসাও।',
      '45° মানে উচ্চতা = দূরত্ব; 30° মানে দূরত্ব = উচ্চতা × √3; 60° মানে উচ্চতা = দূরত্ব × √3।',
      'একই দিকে 30° ও 60°: পাদদেশ থেকে দূরত্ব 3 ভাগ ও 1 ভাগ — হাঁটা পথ 2 ভাগ, বাকি পথ 1 ভাগ, উচ্চতা √3 ভাগ। তাই h = (√3/2) × হাঁটা পথ, বাকি পথ = হাঁটা পথের অর্ধেক।',
      'বিপরীত দিকে 30° ও 60°: মোট 4 ভাগ, উচ্চতা √3 ভাগ → h = (√3/4) × মোট দূরত্ব; দূরত্ব ভাগ হয় 3 : 1।',
      '45° আর 30° বা 60° মিশলে উত্তরে (√3 ± 1) আসে: 1/(√3 − 1) = (√3 + 1)/2, 1/(√3 + 1) = (√3 − 1)/2 মুখস্থ রাখো।',
      'বাড়ি h থেকে টাওয়ার: (উপরে 60°, নিচে 30°) → 4h; (উপরে 30°, নিচে 60°) → 4h/3; (45°, 45°) → 2h; (উপরে 60°, নিচে 45°) → h(1 + √3)।',
      'আরও তৈরি ফল: হ্রদ (30°, 60°) → H = 2h; পাহাড় থেকে খুঁটি (30°, 60°) → খুঁটি = 2H/3; পূরক কোণ → h = √(ab); θ → 2θ → h = d sin 2θ; ভাঙা গাছ 30° → মোট = d√3।',
      'অপশন বাছাই: উত্তর k√3 আকারে আসবে জানলে অপশনে √3 খোঁজো; দশমিক অপশনে √3 ≈ 1.732 বসিয়ে আসন্ন মান মেলাও। উচ্চতা অবশ্যই দূরত্বের চেয়ে বড় (কোণ > 45°) না ছোট (কোণ < 45°) — এক নজরে অর্ধেক অপশন বাদ।',
    ],
    formula: ['30-60-90: sides 1 : √3 : 2', '45-45-90: sides 1 : 1 : √2', 'Same side (30°, 60°): h = (√3/2)d', 'Opposite sides (30°, 60°): h = (√3/4)d', 'Building h, tower (60° up, 30° down): H = 4h', 'Lake (30°, 60°): H = 2h'],
    exs: [
      { q: 'একই দিকে দুই বিন্দু থেকে উন্নতি কোণ 30° ও 60°, বিন্দু দুটির দূরত্ব 60 মিটার। উচ্চতা ও কাছের বিন্দু থেকে পাদদেশের দূরত্ব?', fig: towerFig(30 * R3, [{ n: 'C', x: -90, t: '30°' }, { n: 'D', x: -30, t: '60°', r: 22 }], { hl: '?', gl: [['C', 'D', '60 m'], ['D', 'B', '?']], label: 'C থেকে 30°, D থেকে 60°, CD = 60 মিটার' }), steps: ['ভাগ: CB = 3 ভাগ, DB = 1 ভাগ → CD = 2 ভাগ = 60', '1 ভাগ = 30 → DB = 30 মিটার', 'উচ্চতা = √3 ভাগ = 30√3 মিটার'] },
      { q: '20 মিটার উঁচু বাড়ির ছাদ থেকে টাওয়ারের চূড়ার উন্নতি কোণ 60°, পাদদেশের অবনতি কোণ 30°। টাওয়ার কত উঁচু?', fig: bldgFig(20, 20 * R3, 80, { up: '60°', down: '30°', hl: '20 m', Hl: '?', names: ['A', 'B', 'C', 'D'], label: 'বাড়ি 20 মিটার, চূড়া 60°, পাদদেশ 30°' }), steps: ['(উপরে 60°, নিচে 30°) → টাওয়ার = 4 × বাড়ি', '= 4 × 20 = 80 মিটার', 'যাচাই: x = 20√3, উপরের অংশ = 20√3 × √3 = 60, মোট 80'] },
      { q: 'টাওয়ার ভেঙে মাথা Q-তে মাটির সঙ্গে 30° কোণে ছোঁয়; উল্টো দিকের R থেকে ভাঙার বিন্দুর উন্নতি কোণ 60°, QR = 20√3 মিটার। আসল উচ্চতা?', steps: ['Q ও R উল্টো দিকে, কোণ 30° ও 60° → ভাঙার উচ্চতা y = (√3/4) × 20√3 = 15', 'ভাঙা অংশ 30° কোণে = অতিভুজ = 2y = 30', 'মোট = 3y = 45 মিটার'] },
    ],
  },
];


const notes = {
  concept: [
    'প্রতিটি প্রশ্নই আসলে এক বা একাধিক সমকোণী ত্রিভুজ: খাড়া জিনিস (টাওয়ার, গাছ, খুঁটি) = লম্ব, মাটির দূরত্ব = ভূমি, দৃষ্টিরেখা/মই/সুতো = অতিভুজ।',
    'উন্নতি কোণ: নিচ থেকে উপরে দেখা; অবনতি কোণ: উপর থেকে নিচে দেখা। দুটো একান্তর কোণ, তাই সমান — অবনতি কোণকে সবসময় নিচের বিন্দুর উন্নতি কোণ বানিয়ে নাও।',
    'লম্ব আর ভূমি জড়িত হলে tan/cot; অতিভুজ (মই, সুতো, তার, ভাঙা অংশ) জড়িত হলে sin/cos।',
    'মূল মডেল: h = d tan θ, d = h cot θ। বাকি সব প্রশ্ন এই দুটো লাইন দুই-তিনবার লিখে যোগ/বিয়োগ করা।',
    'দুই বিন্দু একই দিকে → দূরত্ব বিয়োগ (cot α − cot β); বিপরীত দিকে → দূরত্ব যোগ (cot α + cot β)।',
    'উচ্চতা স্থির, বিন্দু সরে (হাঁটা, বিমান, ছায়া বাড়া) → দূরত্বের পার্থক্য = h(cot ছোট − cot বড়)। দূরত্ব স্থির, বস্তু ওঠে (বেলুন, পতাকাদণ্ড) → উচ্চতার পার্থক্য = d(tan বড় − tan ছোট)।',
    'দরকারি মান: tan 30° = 1/√3, tan 45° = 1, tan 60° = √3; 30-60-90 ত্রিভুজে বাহু 1 : √3 : 2, 45-45-90-তে 1 : 1 : √2।',
    'চোখের উচ্চতা, বাড়ির উচ্চতা — অনুভূমিক রেখা যে উচ্চতা থেকে টানা, সেটা শেষে যোগ করতে হয়।',
    'ছবি আঁকা বাধ্যতামূলক: কোন বিন্দু কোথায়, কোন কোণ কোথায় — 10 সেকেন্ডের স্কেচেই অর্ধেক সমাধান।',
  ],
  patterns: [
    { name: 'এক কোণ: দূরত্ব থেকে উচ্চতা', identify: 'দেখলেই বুঝবে: একটি কোণ আর পাদদেশ থেকে দূরত্ব দেওয়া, উচ্চতা চাই।', method: ['h = d × tan θ', 'অবনতি কোণ দিলে সেটাকেই নিচের বিন্দুর উন্নতি কোণ ধরো'], shortcut: 'h = d tan θ', trap: 'tan-এর জায়গায় cot বসানো — 30°-তে h = d/√3, d√3 নয়।', ex: { q: 'পাদদেশ থেকে 45 মিটার দূরে উন্নতি কোণ 30°। উচ্চতা?', fig: towerFig(15 * R3, [{ n: 'P', x: -45, t: '30°' }], { hl: '?', gl: [['P', 'B', '45 m']], label: 'দূরত্ব 45 মিটার, কোণ 30°, উচ্চতা ?' }), steps: ['h = 45 × tan 30° = 45/√3', '= 15√3 মিটার'] }, types: ['tower'] },
    { name: 'এক কোণ: উচ্চতা থেকে দূরত্ব (অবনতি কোণ)', identify: 'দেখলেই বুঝবে: পাহাড়/বাতিঘরের উচ্চতা আর নৌকা/গাড়ির অবনতি কোণ দেওয়া।', method: ['অবনতি কোণ = নৌকা থেকে উন্নতি কোণ', 'd = h × cot θ'], shortcut: 'd = h cot θ', ex: { q: '60 মিটার উঁচু বাতিঘর থেকে নৌকার অবনতি কোণ 60°। দূরত্ব?', steps: ['d = 60 × cot 60° = 60/√3', '= 20√3 মিটার'] }, types: ['tower'] },
    { name: 'ছায়া ও সূর্যের কোণ', identify: 'দেখলেই বুঝবে: shadow, sun\'s altitude।', method: ['ছায়া = h cot θ', 'কোণ চাইলে tan θ = h/ছায়া'], shortcut: 'shadow = h√3 → 30°, = h → 45°, = h/√3 → 60°', trap: 'সূর্যের কোণ কমলে ছায়া বাড়ে, কমে না।', ex: { q: '8√3 মিটার খুঁটির ছায়া 8 মিটার। সূর্যের কোণ?', steps: ['tan θ = 8√3/8 = √3', 'θ = 60°'] }, types: ['shadow'] },
    { name: 'অনুপাত দিয়ে কোণ / দূরত্বের অনুপাত', identify: 'দেখলেই বুঝবে: "ratio of height and shadow is √3 : 1" বা "ratio of distances / heights"।', method: ['tan θ = উচ্চতা : দূরত্ব', 'একই উচ্চতায় দূরত্বের অনুপাত = cot α : cot β', 'একই দূরত্বে উচ্চতার অনুপাত = tan α : tan β'], shortcut: '(30°, 60°) → 3 : 1; (30°, 45°) বা (45°, 60°) → √3 : 1 — মান লাগে না', ex: { q: 'একই টাওয়ারকে দুই বিন্দু থেকে 30° ও 60° কোণে দেখা যায়। দূরত্বের অনুপাত?', steps: ['cot 30° : cot 60° = √3 : 1/√3', '= 3 : 1'] }, types: ['ratiod', 'shadow'] },
    { name: 'মই / ঘুড়ি / বেলুনের তার (অতিভুজ)', identify: 'দেখলেই বুঝবে: ladder, kite string, cable, rope — দৈর্ঘ্য দেওয়া বা চাওয়া।', method: ['অতিভুজ L', 'উচ্চতা = L sin θ, মাটির দূরত্ব = L cos θ', 'উচ্চতা থেকে সুতো: L = h/sin θ'], shortcut: '30°: সুতো = 2h; 60°: সুতো = 2h/√3; 45°: সুতো = h√2', trap: 'tan ব্যবহার করা — সুতো অতিভুজ, তাই sin/cos। কোণ দেওয়ালের সঙ্গে দিলে আগে 90° থেকে বাদ দাও।', ex: { q: '60 মিটার উঁচুতে ঘুড়ি, সুতো মাটির সঙ্গে 60°। সুতো?', steps: ['L = 60 ÷ sin 60° = 60 × 2/√3', '= 40√3 মিটার'] }, types: ['ladder', 'balloon'] },
    { name: 'পর্যবেক্ষকের চোখের উচ্চতা', identify: 'দেখলেই বুঝবে: "a man 1.6 m tall", "eye level"।', method: ['চোখ থেকে অনুভূমিক রেখা', 'উপরের অংশ = d tan θ', 'মোট = উপরের অংশ + চোখের উচ্চতা'], shortcut: 'H = e + d tan θ', trap: 'চোখের উচ্চতা যোগ করতে ভুলে যাওয়া; দূরত্ব চাইলে আগে বিয়োগ করা।', ex: { q: '1.5 মিটার লম্বা লোক 30√3 মিটার দূর থেকে 30° কোণে চূড়া দেখে। উচ্চতা?', steps: ['উপরের অংশ = 30√3 × 1/√3 = 30', 'মোট = 30 + 1.5 = 31.5 মিটার'] }, types: ['eye'] },
    { name: 'ভাঙা গাছ / ভাঙা খুঁটি', identify: 'দেখলেই বুঝবে: storm, broken, top touches the ground।', method: ['দাঁড়ানো অংশ = d tan θ', 'ভাঙা অংশ = d sec θ (অতিভুজ)', 'মূল উচ্চতা = দুটো যোগ'], shortcut: '30° হলে মোট = d√3; 60° হলে মোট = d(2 + √3)', trap: 'শুধু দাঁড়ানো অংশকে উচ্চতা ধরা।', ex: { q: 'ভাঙা মাথা গোড়া থেকে 12 মিটার দূরে 30° কোণে মাটি ছোঁয়। মূল উচ্চতা?', steps: ['দাঁড়ানো = 12/√3 = 4√3', 'ভাঙা = 12 × 2/√3 = 8√3', 'মোট = 12√3 মিটার'] }, types: ['tree'] },
    { name: 'একই দিকে দুই বিন্দু', identify: 'দেখলেই বুঝবে: দুই বিন্দু "same side", দূরত্ব d, কোণ α < β।', method: ['h cot α − h cot β = d', 'h = d/(cot α − cot β)'], shortcut: '(30°, 60°): h = (√3/2)d; (30°, 45°): h = d(√3 + 1)/2; (45°, 60°): h = d√3(√3 + 1)/2', ex: { q: '30° ও 60°, বিন্দু দুটির দূরত্ব 50 মিটার। উচ্চতা?', steps: ['h = 50 × √3/2', '= 25√3 মিটার'] }, types: ['twopt'] },
    { name: 'বিপরীত দিকে দুই বিন্দু / রাস্তার দুপাশে খুঁটি', identify: 'দেখলেই বুঝবে: "opposite sides", "either side of a road", "point between them"।', method: ['h cot α + h cot β = d', 'h = d/(cot α + cot β)', 'বিন্দুর অবস্থান: দূরত্ব অনুপাত cot α : cot β'], shortcut: '(30°, 60°): h = (√3/4)d, দূরত্ব ভাগ 3 : 1', ex: { q: '100 মিটার চওড়া রাস্তার দুপাশে সমান দুটি খুঁটি, মাঝের বিন্দু থেকে 30° ও 60°। উচ্চতা?', steps: ['h(√3 + 1/√3) = 100', 'h × 4/√3 = 100', 'h = 25√3 মিটার'] }, types: ['opp', 'twotower'] },
    { name: 'টাওয়ারের দিকে হাঁটা / গাড়ি — বাকি দূরত্ব বা সময়', identify: 'দেখলেই বুঝবে: "walks towards", "car approaching", "how much more time"।', method: ['দূরত্ব h cot α থেকে h cot β', 'অতিক্রান্ত : বাকি = (cot α − cot β) : cot β', 'সমবেগে সময়ও একই অনুপাতে'], shortcut: '30° → 60°: অতিক্রান্ত : বাকি = 2 : 1; 30° → 45° বা 45° → 60°: (√3 − 1) : 1', trap: 'মোট সময় আর বাকি সময় গুলিয়ে ফেলা।', ex: { q: 'গাড়ি টাওয়ারের দিকে যাচ্ছে; 30° থেকে 60° হতে 10 মিনিট। আর কত সময়?', steps: ['অতিক্রান্ত : বাকি = 2 : 1', 'বাকি = 10 ÷ 2 = 5 মিনিট'] }, types: ['move'] },
    { name: 'কোণ θ থেকে 2θ', identify: 'দেখলেই বুঝবে: কোণ দ্বিগুণ হয় — 15° → 30°, 30° → 60°, 22.5° → 45°।', method: ['বহিঃস্থ কোণ নিয়মে চূড়ার কোণ = θ', 'ত্রিভুজ সমদ্বিবাহু → কাছের বিন্দু থেকে দৃষ্টিরেখা = d', 'h = d sin 2θ'], shortcut: 'h = d sin 2θ', ex: { q: '15° থেকে 100 মিটার হেঁটে কোণ 30°। উচ্চতা?', steps: ['দৃষ্টিরেখা = 100', 'h = 100 × sin 30° = 50 মিটার'] }, types: ['double'] },
    { name: 'বাতিঘর থেকে দুই নৌকা', identify: 'দেখলেই বুঝবে: দুই নৌকা/গাড়ির দুটি অবনতি কোণ, তাদের মধ্যে দূরত্ব চাই।', method: ['প্রতিটির দূরত্ব = h cot(অবনতি কোণ)', 'একই দিকে বিয়োগ, বিপরীত দিকে যোগ'], shortcut: 'distance = h(cot α ∓ cot β); (30°, 60°): একই দিকে 2h/√3, দুই দিকে 4h/√3', ex: { q: '90 মিটার বাতিঘর থেকে একই দিকে দুই নৌকার অবনতি কোণ 30° ও 60°। দূরত্ব?', fig: towerFig(90, [{ n: 'C', x: -90 * R3, t: '30°', r: 62 }, { n: 'D', x: -90 / R3, t: '60°', r: 24 }], { dep: true, hl: '90 m', gl: [['C', 'D', '?']], label: 'বাতিঘর 90 মিটার, দুই নৌকার অবনতি কোণ 30° ও 60°' }), steps: ['90(√3 − 1/√3) = 90 × 2/√3', '= 60√3 মিটার'] }, types: ['depress'] },
    { name: 'বাড়ির ছাদ থেকে টাওয়ার (উন্নতি + অবনতি)', identify: 'দেখলেই বুঝবে: ছাদ থেকে টাওয়ারের চূড়ার উন্নতি আর পাদদেশের অবনতি কোণ।', method: ['x = h cot β (অবনতি থেকে)', 'উপরের অংশ = x tan α', 'H = h + x tan α'], shortcut: 'H = h(1 + tan α cot β)', trap: 'শেষে বাড়ির উচ্চতা যোগ না করা।', ex: { q: '15 মিটার বাড়ি থেকে চূড়া 60°, পাদদেশ 30°। টাওয়ার?', steps: ['x = 15√3', 'উপরের অংশ = 15√3 × √3 = 45', 'H = 15 + 45 = 60 মিটার'] }, types: ['bldg'] },
    { name: 'উঁচু থেকে ছোট খুঁটির মাথা ও গোড়ার অবনতি কোণ', identify: 'দেখলেই বুঝবে: পাহাড়/টাওয়ারের চূড়া থেকে খুঁটির "top and bottom" দুটোরই অবনতি কোণ।', method: ['গোড়ার কোণ (বড়) থেকে x = H cot β', 'মাথা চূড়ার লেভেলের x tan α নিচে', 'খুঁটি = H − x tan α'], shortcut: 'pole = H(1 − tan α cot β); (30°, 60°) → 2H/3', ex: { q: '90 মিটার পাহাড় থেকে খুঁটির মাথা 30°, গোড়া 60°। খুঁটি?', fig: bldgFig(90, 30 * R3, 60, { down: '60°', down2: '30°', hl: '90 m', Hl: '?', names: ['A', 'B', 'C', 'D'], label: 'পাহাড় 90 মিটার, খুঁটির মাথা 30°, গোড়া 60°' }), steps: ['x = 90/√3 = 30√3', 'নিচে নামা = 30√3 × 1/√3 = 30', 'খুঁটি = 90 − 30 = 60 মিটার'] }, types: ['hillpole'] },
    { name: 'দুটি টাওয়ার: পরস্পরের পাদদেশ থেকে', identify: 'দেখলেই বুঝবে: ছোটটির গোড়া থেকে বড়টির চূড়া, বড়টির গোড়া থেকে ছোটটির চূড়া।', method: ['দূরত্ব একই x', 'H₁ = x tan α, H₂ = x tan β', 'অনুপাত = tan α : tan β'], shortcut: '(60°, 30°) → বড় : ছোট = 3 : 1', ex: { q: '60° ও 30°, বড়টি 75 মিটার। ছোটটি?', steps: ['অনুপাত = √3 : 1/√3 = 3 : 1', 'ছোট = 75 ÷ 3 = 25 মিটার'] }, types: ['twotower'] },
    { name: 'দুই খুঁটির মাথার দূরত্ব', identify: 'দেখলেই বুঝবে: দুটি খুঁটির উচ্চতা ও মাঝের দূরত্ব দিয়ে "distance between their tops"।', method: ['উচ্চতার পার্থক্য বের করো', 'দূরত্ব = √(d² + পার্থক্য²)', 'তার অনুভূমিকের সঙ্গে 30° দিলে তার = 2 × পার্থক্য'], shortcut: 'ত্রয়ী চেনো: (পার্থক্য, d) = (5, 12) → 13', ex: { q: '6 ও 11 মিটার খুঁটি 12 মিটার দূরে। মাথার দূরত্ব?', steps: ['পার্থক্য = 5', '√(144 + 25) = 13 মিটার'] }, types: ['twotower'] },
    { name: 'ছাদ থেকে টাওয়ারের চূড়া (শুধু উন্নতি)', identify: 'দেখলেই বুঝবে: বাড়ির উচ্চতা, টাওয়ারের দূরত্ব আর একটি উন্নতি কোণ।', method: ['উপরের অংশ = d tan θ', 'টাওয়ার = বাড়ি + উপরের অংশ'], shortcut: 'H = h + d tan θ', ex: { q: '10 মিটার বাড়ি থেকে 30 মিটার দূরের টাওয়ারের চূড়া 45°। টাওয়ার?', steps: ['উপরের অংশ = 30', 'টাওয়ার = 40 মিটার'] }, types: ['twotower'] },
    { name: 'টাওয়ারের মাথায় পতাকাদণ্ড / বেদির উপর মূর্তি', identify: 'দেখলেই বুঝবে: flagstaff, statue on pedestal, "bottom and top of the flagstaff"।', method: ['দূরত্ব জানা: দণ্ড = d(tan β − tan α)', 'দণ্ড জানা: h = x tan α, h + L = x tan β থেকে x বাদ'], shortcut: 'h = L tan α/(tan β − tan α); (30°, 60°) → h = L/2', ex: { q: '12 মিটার দণ্ড; নিচ 30°, উপর 60°। টাওয়ার?', fig: towerFig(6, [{ n: 'P', x: -6 * R3, t: '30°', r: 24 }], { hl: '?', label: 'টাওয়ার AB = ?, দণ্ড AC = 12 মিটার, P থেকে 30° ও 60°', more: (P, sp) => { P.C = [0, 18]; sp.seg.push(['A', 'C', { w: 3, accent: true }], ['P', 'C', { accent: true, w: 2.2 }]); sp.ang.push(['P', 'B', 'C', '60°', { r: 62 }]); sp.lab.push(['A', 'C', '12 m', { away: 'P' }]); sp.nm.push(['C', 'C', 0, -15]); } }), steps: ['h = x/√3, h + 12 = x√3 = 3h', 'h = 6 মিটার'] }, types: ['flag'] },
    { name: 'ছায়া বেড়ে যাওয়া', identify: 'দেখলেই বুঝবে: "shadow is x m longer when the sun\'s altitude is 30° than when it is 60°"।', method: ['h(cot α − cot β) = বৃদ্ধি', 'এটা একই-দিকে-দুই-বিন্দু প্রশ্নই'], shortcut: '(30°, 60°): h = (√3/2) × বৃদ্ধি; (30°, 45°): h = বৃদ্ধি × (√3 + 1)/2', ex: { q: 'কোণ 60° থেকে 30° হলে ছায়া 40 মিটার বাড়ে। উচ্চতা?', steps: ['h × 2/√3 = 40', 'h = 20√3 মিটার'] }, types: ['shadow2'] },
    { name: 'পূরক উন্নতি কোণ', identify: 'দেখলেই বুঝবে: "angles are complementary" বা θ ও (90° − θ)।', method: ['tan θ = h/a, cot θ = h/b', 'গুণ করে h² = ab'], shortcut: 'h = √(ab)', trap: '(a + b)/2 নেওয়া।', ex: { q: '4 ও 16 মিটার দূরে পূরক কোণ। উচ্চতা?', steps: ['h² = 64', 'h = 8 মিটার'] }, types: ['compAng'] },
    { name: 'খাড়া উঠতে থাকা বেলুন / হেলিকপ্টার', identify: 'দেখলেই বুঝবে: "rises vertically", কোণ বদলায়, গতি চাই।', method: ['মাটির দূরত্ব d স্থির', 'ওঠা = d(tan β − tan α)', 'গতি = ওঠা ÷ সময়'], shortcut: '30° → 60°: ওঠা = প্রথম উচ্চতার 2 গুণ', ex: { q: '50√3 মিটার দূর থেকে 30° থেকে 60°, 4 মিনিটে। গতি?', steps: ['উচ্চতা 50 থেকে 150', 'ওঠা = 100 মিটার', 'গতি = 25 মিটার/মিনিট'] }, types: ['balloon'] },
    { name: 'অনুভূমিক বিমানের গতি', identify: 'দেখলেই বুঝবে: "flying horizontally at a height", কোণ 60° থেকে 30° কয়েক সেকেন্ডে।', method: ['h স্থির', 'অতিক্রান্ত = h(cot β − cot α)', 'গতি = দূরত্ব ÷ সময়; km/h চাইলে × 18/5'], shortcut: '60° → 30°: দূরত্ব = 2h/√3', trap: 'm/s থেকে km/h রূপান্তর ভুলে যাওয়া।', ex: { q: '1000√3 মিটার উঁচু বিমান, 60° থেকে 30° 10 সেকেন্ডে। গতি?', steps: ['দূরত্ব = 2 × 1000√3/√3 = 2000 মিটার', '200 m/s = 720 km/h'] }, types: ['plane'] },
    { name: 'হ্রদে প্রতিবিম্ব', identify: 'দেখলেই বুঝবে: lake, reflection, "angle of depression of its reflection"।', method: ['বস্তু জলতল থেকে H, পর্যবেক্ষক h', 'tan α = (H − h)/x, tan β = (H + h)/x', 'ভাগ করে H বের করো'], shortcut: 'H = h(tan β + tan α)/(tan β − tan α); (30°, 60°) → H = 2h', trap: 'প্রতিবিম্বকে (H + h) নিচে না ধরে H ধরা।', ex: { q: '25 মিটার উঁচু থেকে মেঘ 30°, প্রতিবিম্ব 60°। মেঘ?', steps: ['(H + 25)/(H − 25) = 3', 'H = 50 মিটার'] }, types: ['lake'] },
    { name: 'ভাঙা টাওয়ার + বিপরীত দিকের পর্যবেক্ষক (মিশ্র)', identify: 'দেখলেই বুঝবে: টাওয়ার P-তে ভেঙে মাথা Q-তে মাটি ছোঁয়, উল্টো দিকের R থেকে P-এর উন্নতি কোণ।', method: ['P-এর উচ্চতা y ধরো', 'Q থেকে ভূমি = y cot θ₁, R থেকে = y cot θ₂, যোগ = QR', 'মোট উচ্চতা = y + y cosec θ₁'], shortcut: 'θ₁ = 30° হলে মোট = 3y; (30°, 60°) হলে y = (√3/4) × QR', types: ['brokeOpp'], ex: { q: 'ভাঙা অংশ মাটির সঙ্গে 30°, R থেকে P-এর কোণ 60°, QR = 40√3 মিটার। মোট উচ্চতা?', steps: ['y(√3 + 1/√3) = 40√3 → y × 4/√3 = 40√3', 'y = 30', 'ভাঙা অংশ = 30 × 2 = 60', 'মোট = 90 মিটার'] } },
    { name: 'আসন্ন মান (√3 = 1.732)', identify: 'দেখলেই বুঝবে: অপশনগুলো দশমিকে, বা "take √3 = 1.73"।', method: ['আগে সূত্রে উত্তর বের করো (k√3 আকারে)', 'শেষে √3 = 1.732 বসাও'], shortcut: 'k√3 ≈ 1.732k; k/√3 ≈ 0.577k', trap: 'মাঝপথে রাউন্ড করলে অপশনের সঙ্গে মেলে না।', ex: { q: '100 মিটার টাওয়ার, 30° কোণ। দূরত্ব (√3 = 1.732)?', steps: ['d = 100√3', '= 173.2 মিটার'] }, types: ['approx', 'tower'] },
    { name: 'নদীর প্রস্থ: পাড় থেকে পিছিয়ে যাওয়া', identify: 'দেখলেই বুঝবে: ওপারের গাছ/টাওয়ার, এপারে কোণ 60°, পিছিয়ে গেলে 30°।', method: ['প্রস্থ w, উচ্চতা h', 'h = w tan 60°, h = (w + d) tan 30°', 'w বের করো'], shortcut: '60° → 30°: প্রস্থ = d/2, উচ্চতা = (√3/2)d', ex: { q: 'পাড় থেকে 60°, 40 মিটার পিছিয়ে 30°। নদীর প্রস্থ?', fig: towerFig(20 * R3, [{ n: 'D', x: -60, t: '30°' }, { n: 'C', x: -20, t: '60°', r: 22 }], { gl: [['D', 'C', '40 m'], ['C', 'B', '?']], label: 'C থেকে 60°, 40 মিটার পিছিয়ে D থেকে 30°, নদীর প্রস্থ CB = ?' }), steps: ['3w = w + 40', 'w = 20 মিটার'] }, types: ['river'] },
    { name: 'সেতু থেকে নদীর দুই পাড়', identify: 'দেখলেই বুঝবে: bridge, দুই পাড়ের অবনতি কোণ, নদীর প্রস্থ।', method: ['দুই পাড় সেতুর দুই দিকে', 'প্রস্থ = h(cot α + cot β)'], shortcut: '(30°, 45°): h(√3 + 1); (30°, 60°): 4h/√3', ex: { q: '10 মিটার উঁচু সেতু থেকে দুই পাড় 30° ও 45°। প্রস্থ?', steps: ['10(√3 + 1)', '≈ 27.32 মিটার'] }, types: ['river'] },
    { name: 'একই সময়ে দুই বস্তুর ছায়া', identify: 'দেখলেই বুঝবে: "at the same time", একটার উচ্চতা ও ছায়া জানা, অন্যটার ছায়া দেওয়া; বা "n-storey building"।', method: ['একই সময় = সূর্যের কোণ এক', 'উচ্চতা/ছায়া সমান', 'ঐকিক নিয়ম'], shortcut: 'h₂ = h₁ × s₂/s₁', trap: 'বিয়োগ/যোগ করে ফেলা — এটা অনুপাত।', ex: { q: '5 ফুট লোকের ছায়া 4 ফুট; একই সময়ে গাছের ছায়া 20 ফুট। গাছ?', steps: ['h = 5 × 20/4', '= 25 ফুট'] }, types: ['propshadow'] },
    { name: 'রাস্তার দুপাশের জানালায় একই মই', identify: 'দেখলেই বুঝবে: মইয়ের গোড়া এক জায়গায়, একবার এদিকে একবার ওদিকে ঘোরানো।', method: ['প্রতিটি দিকে গোড়ার দূরত্ব = √(L² − h²)', 'প্রস্থ = দুটো যোগ'], shortcut: 'ত্রয়ী: 25-এ (7, 24), (15, 20); 65-এ (16, 63), (33, 56), (25, 60), (39, 52)', ex: { q: '25 মিটার মই একদিকে 24 মিটার, অন্যদিকে 20 মিটার উঁচু জানালা ছোঁয়। প্রস্থ?', steps: ['√(625 − 576) = 7', '√(625 − 400) = 15', 'প্রস্থ = 22 মিটার'] }, types: ['street'] },
    { name: 'মূর্তি-বেদি / পোস্টার / অসমাপ্ত টাওয়ার', identify: 'দেখলেই বুঝবে: statue on pedestal, poster on building, "how much higher must the tower be raised"।', method: ['নিচের অংশ = x tan α, পুরো = x tan β', 'দূরত্ব জানা: উপরের অংশ = d(tan β − tan α)', 'উপরের অংশ জানা: x বাদ দিয়ে নিচের অংশ'], shortcut: '(45°, 60°) আর উপরের অংশ L: বেদি = L(√3 + 1)/2', ex: { q: '1.6 মিটার মূর্তি; বেদির মাথা 45°, মূর্তির মাথা 60°। বেদি?', steps: ['h = x, h + 1.6 = x√3 = h√3', 'h = 1.6/(√3 − 1) = 0.8(√3 + 1)', '≈ 2.19 মিটার'] }, types: ['flag'] },
  ],
  mistakes: [
    'অবনতি কোণকে খাড়া রেখার সঙ্গে মাপা — অবনতি কোণ সবসময় অনুভূমিক রেখা থেকে।',
    'মই/সুতো/তার প্রশ্নে tan ব্যবহার — এগুলো অতিভুজ, sin বা cos লাগে।',
    'ভাঙা গাছে শুধু খাড়া অংশ নেওয়া; ভাঙা অংশ (অতিভুজ) যোগ করতে হয়।',
    'পর্যবেক্ষক বা বাড়ির উচ্চতা শেষে যোগ না করা।',
    'একই দিক আর বিপরীত দিক গুলিয়ে cot যোগ/বিয়োগ উল্টে ফেলা।',
    'বাকি সময় চাইলে মোট সময় লেখা (30° → 60°-তে বাকি = অর্ধেক)।',
    'হ্রদের প্রশ্নে প্রতিবিম্বের দূরত্ব (H + h) না নিয়ে H নেওয়া।',
    '1/√3 সরল করতে ভুল: 30/√3 = 10√3, 30√3 নয়।',
    'km/h চাইলে m/s-এ উত্তর দেওয়া।',
  ],
  revise: [
    'h = d tan θ; d = h cot θ',
    'Ladder/string: h = L sin θ, foot = L cos θ',
    'Same side: h = d/(cot α − cot β); opposite sides: h = d/(cot α + cot β)',
    '30° & 60° same side: h = (√3/2)d; opposite sides: h = (√3/4)d',
    '30° → 60° walking: covered : remaining = 2 : 1',
    'θ → 2θ: h = d sin 2θ',
    'Complementary angles: h = √(ab)',
    'Building & tower: H = h + h cot β tan α',
    'Pole seen from hill top: pole = H − H cot β tan α',
    'Flagstaff: L = d(tan β − tan α)',
    'Plane: distance = h(cot β − cot α); 1 m/s = 18/5 km/h',
    'Balloon: rise = d(tan β − tan α)',
    'Lake: H = h(tan β + tan α)/(tan β − tan α)',
    'Broken tree: total = d tan θ + d sec θ',
    'Two towers from each other\'s foot: H₁ : H₂ = tan α : tan β',
    '1/(√3 − 1) = (√3 + 1)/2; 1/(√3 + 1) = (√3 − 1)/2',
  ],
};
const rad = (d) => (d * Math.PI) / 180;
const calcs = [
  {
    id: 'height', name: 'দূরত্ব ও কোণ থেকে উচ্চতা', fields: [{ k: 'd', l: 'দূরত্ব (মিটার)', d: 50 }, { k: 't', l: 'উন্নতি কোণ (°)', d: 60 }, { k: 'e', l: 'চোখের উচ্চতা (মিটার, না থাকলে 0)', d: 0 }],
    run: ({ d, t, e = 0 }) => {
      if (!(d > 0 && t > 0 && t < 90) || !isFinite(e) || e < 0) return null;
      const h = d * Math.tan(rad(t));
      return { ans: `${f(h + e)} মিটার`, steps: ['h = d × tan θ (+ চোখের উচ্চতা)', `= ${f(d)} × tan ${f(t)}°`, `= ${f(d)} × ${f(Math.tan(rad(t)))} = ${f(h)}`, `মোট = ${f(h)} + ${f(e)} = ${f(h + e)} মিটার`] };
    },
  },
  {
    id: 'two', name: 'একই দিকে দুই বিন্দু → উচ্চতা', fields: [{ k: 'a', l: 'দূরের বিন্দুর কোণ α (°)', d: 30 }, { k: 'b', l: 'কাছের বিন্দুর কোণ β (°)', d: 60 }, { k: 'd', l: 'বিন্দু দুটির দূরত্ব (মিটার)', d: 100 }],
    run: ({ a, b, d }) => {
      if (!(a > 0 && b < 90 && a < b && d > 0)) return null;
      const ca = 1 / Math.tan(rad(a)), cb = 1 / Math.tan(rad(b)), h = d / (ca - cb);
      return { ans: `${f(h)} মিটার`, steps: ['h(cot α − cot β) = d', `cot ${f(a)}° = ${f(ca)}, cot ${f(b)}° = ${f(cb)}`, `h = ${f(d)} ÷ ${f(ca - cb)}`, `= ${f(h)} মিটার`, `কাছের বিন্দু থেকে পাদদেশ = h cot β = ${f(h * cb)} মিটার`] };
    },
  },
  {
    id: 'shadow', name: 'ছায়ার দৈর্ঘ্য', fields: [{ k: 'h', l: 'উচ্চতা (মিটার)', d: 15 }, { k: 't', l: 'সূর্যের উন্নতি কোণ (°)', d: 30 }],
    run: ({ h, t }) => {
      if (!(h > 0 && t > 0 && t < 90)) return null;
      const c = 1 / Math.tan(rad(t));
      return { ans: `${f(h * c)} মিটার`, steps: ['ছায়া = h × cot θ', `= ${f(h)} × ${f(c)}`, `= ${f(h * c)} মিটার`] };
    },
  },
  {
    id: 'plane', name: 'অনুভূমিক বিমানের গতি', fields: [{ k: 'h', l: 'উচ্চতা (মিটার)', d: 2598.08 }, { k: 'a', l: 'প্রথম উন্নতি কোণ (°)', d: 60 }, { k: 'b', l: 'পরের উন্নতি কোণ (°)', d: 30 }, { k: 't', l: 'সময় (সেকেন্ড)', d: 15 }],
    run: ({ h, a, b, t }) => {
      if (!(h > 0 && a > 0 && a < 90 && b > 0 && b < 90 && a !== b && t > 0)) return null;
      const x1 = h / Math.tan(rad(a)), x2 = h / Math.tan(rad(b)), d = Math.abs(x2 - x1);
      return { ans: `${f(d / t)} m/s = ${f((d / t) * 3.6)} km/h`, steps: [`প্রথম অনুভূমিক দূরত্ব = h cot ${f(a)}° = ${f(x1)} মিটার`, `পরের দূরত্ব = h cot ${f(b)}° = ${f(x2)} মিটার`, `অতিক্রান্ত = ${f(d)} মিটার`, `গতি = ${f(d)} ÷ ${f(t)} = ${f(d / t)} m/s`, `= ${f(d / t)} × 18/5 = ${f((d / t) * 3.6)} km/h`] };
    },
  },
  {
    id: 'lake', name: 'হ্রদে প্রতিবিম্ব → বস্তুর উচ্চতা', fields: [{ k: 'h', l: 'জলতল থেকে পর্যবেক্ষকের উচ্চতা (মিটার)', d: 20 }, { k: 'a', l: 'বস্তুর উন্নতি কোণ α (°)', d: 30 }, { k: 'b', l: 'প্রতিবিম্বের অবনতি কোণ β (°)', d: 60 }],
    run: ({ h, a, b }) => {
      if (!(h > 0 && a > 0 && b < 90 && a < b)) return null;
      const ta = Math.tan(rad(a)), tb = Math.tan(rad(b)), H = (h * (tb + ta)) / (tb - ta);
      return { ans: `${f(H)} মিটার (জলতল থেকে)`, steps: ['H = h(tan β + tan α)/(tan β − tan α)', `tan α = ${f(ta)}, tan β = ${f(tb)}`, `H = ${f(h)} × ${f(tb + ta)} ÷ ${f(tb - ta)}`, `= ${f(H)} মিটার`, `অনুভূমিক দূরত্ব = (H − h) cot α = ${f((H - h) / ta)} মিটার`] };
    },
  },
];

export default { id: 'heights', icon: '⛰', en: 'Heights & Distances', bn: 'উচ্চতা ও দূরত্ব', color: '#4d7c0f', types, lessons, calcs, notes };
