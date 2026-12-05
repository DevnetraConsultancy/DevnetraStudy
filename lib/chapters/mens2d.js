import { ri, pick, gcd as gcdN, fmt as f, mk as mk0, mkS as mkS0 } from '../util.js';

// ---- "বুঝিয়ে সমাধান": every question passes x = { g, f, r, s: [...], c, m } built from its own numbers ----
const X = (o, ans, trick) => [
  `📌 প্রশ্নে যা দেওয়া আছে: ${o.g}`,
  `🎯 আমাদের বের করতে হবে: ${o.f}`,
  `💡 কোন নিয়ম লাগবে আর কেন: ${o.r}`,
  ...o.s.map((t, i) => `✏️ ধাপ ${i + 1}: ${t}`),
  `✅ উত্তর: ${ans}`,
  `🔍 মিলিয়ে দেখি: ${o.c}`,
  `⚠️ সাধারণ ভুল: ${o.m}`,
  ...(trick ? [`⚡ দ্রুত উপায়: ${trick}`] : []),
];
const mk = (o) => { const q = mk0(o); if (o.x) q.explain = X(o.x, q.ans, o.trick); return q; };
const mkS = (o) => { const q = mkS0(o); if (o.x) q.explain = X(o.x, q.ans, o.trick); return q; };
import { svg, fit, foot, line as fLine, poly as fPoly, path as fPath, circle as fCirc, dot as fDot, text as fText, right as fRight, angle as fAng, ticks as fTicks, W as FW, H as FH } from '../fig.js';

// ---------- question-figure kit (local helpers built on lib/fig.js) ----------
// Shapes are built in math coordinates (y up) inside a "scene", then fitted into the 400×260 viewBox.
const RAD = Math.PI / 180;
const arcP = (C, r, a0, a1, n) => {
  const m = n || Math.max(6, Math.ceil(Math.abs(a1 - a0) / 5)), o = [];
  for (let i = 0; i <= m; i++) { const a = (a0 + ((a1 - a0) * i) / m) * RAD; o.push([C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]); }
  return o;
};
const ang = (C, P) => Math.atan2(P[1] - C[1], P[0] - C[0]) / RAD;
// arc of circle (C, r) from P1 to P2 on the side away from point `avoid`
const arcBy = (C, r, P1, P2, avoid) => {
  const a1 = ang(C, P1);
  let a2 = ang(C, P2);
  while (a2 <= a1) a2 += 360;
  const ccw = arcP(C, r, a1, a2), cw = arcP(C, r, a1, a2 - 360);
  const far = (pts) => { const M = pts[Math.floor(pts.length / 2)]; return Math.hypot(M[0] - avoid[0], M[1] - avoid[1]); };
  return far(ccw) >= far(cw) ? ccw : cw;
};
const holeP = (O, I) => [...O, O[0], ...I.slice().reverse(), I[I.length - 1]]; // both CCW → polygon with a hole
const cl = (x, y, m = 3) => (x / y > m ? [x, x / m] : y / x > m ? [y / m, y] : [x, y]); // keep drawings readable
const hasQ = (s) => /\?/.test(String(s));
const rectP = (x0, y0, L, B) => [[x0, y0], [x0 + L, y0], [x0 + L, y0 + B], [x0, y0 + B]];
const triS = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return [[0, 0], [c, 0], [x, Math.sqrt(Math.max(b * b - x * x, 0))]]; }; // a = BC, b = CA, c = AB
function scene() {
  const it = [];
  const s = {
    it,
    shade: (p) => (it.push(['shade', p, {}]), s),
    poly: (p, o = {}) => (it.push(['poly', p, o]), s),
    path: (p, o = {}) => (it.push(['path', p, o]), s),
    line: (A, B, o = {}) => (it.push(['line', [A, B], o]), s),
    circ: (C, r, o = {}) => (it.push(['circ', [C, [C[0] - r, C[1] - r], [C[0] + r, C[1] + r]], o]), s),
    dot: (P, o = {}) => (it.push(['dot', [P], o]), s),
    text: (P, str, o = {}) => (it.push(['text', [P], { ...o, s: String(str) }]), s),
    seg: (A, B, str, o = {}) => (it.push(['seg', o.away ? [A, B, o.away] : [A, B], { ...o, s: String(str) }]), s),
    right: (V, A, B) => (it.push(['right', [V, A, B], {}]), s),
    ang: (V, A, B, str = '', o = {}) => (it.push(['ang', [V, A, B], { ...o, s: String(str) }]), s),
    ticks: (A, B, n = 1) => (it.push(['ticks', [A, B], { n }]), s),
    arrow: (A, B) => (it.push(['arrow', [A, B], {}]), s),
  };
  return s;
}
function draw(s, label, { h = FH, pad = 30 } = {}) {
  const w = FW, pts = {};
  let n = 0;
  for (const [k, P] of s.it) P.forEach((p, i) => { if (!(k === 'seg' && i === 2)) pts['k' + n] = p; n++; });
  const F = fit(pts, { w, h, pad }), k0 = Object.keys(pts)[0], p0 = pts[k0], q0 = F[k0];
  const map = (p) => [q0[0] + (p[0] - p0[0]) * F.k, q0[1] - (p[1] - p0[1]) * F.k];
  n = 0;
  const M = s.it.map(([k, P, o]) => [k, P.map((p) => F['k' + n++] || map(p)), o]);
  const body = M.filter(([k]) => !['text', 'seg', 'ang'].includes(k)).flatMap(([, P]) => P);
  const cen = [body.reduce((a, p) => a + p[0], 0) / body.length, body.reduce((a, p) => a + p[1], 0) / body.length];
  const T = (P, str, o = {}) => {
    const sz = o.size || 14, wd = str.length * sz * 0.56, an = o.anchor || 'middle';
    const lo = an === 'start' ? 6 : an === 'end' ? 6 + wd : 6 + wd / 2, hi = an === 'start' ? w - 6 - wd : an === 'end' ? w - 6 : w - 6 - wd / 2;
    const x = Math.min(Math.max(P[0] + (o.dx || 0), lo), Math.max(lo, hi)), y = Math.min(Math.max(P[1] + (o.dy || 0), 13), h - 10);
    return fText([x, y], str, { anchor: an, size: sz, accent: o.accent || hasQ(str), bold: o.bold || hasQ(str) });
  };
  const out = [];
  for (const [k, P, o] of M) {
    if (k === 'shade') out.push(fPoly(P, { fill: true, w: 0.01 }));
    else if (k === 'poly') out.push(fPoly(P, o));
    else if (k === 'path') out.push(fPath(P, o));
    else if (k === 'line') out.push(fLine(P[0], P[1], o));
    else if (k === 'circ') out.push(fCirc(P[0], (P[2][0] - P[1][0]) / 2, o));
    else if (k === 'dot') out.push(fDot(P[0], o));
    else if (k === 'text') out.push(T(P[0], o.s, o));
    else if (k === 'right') out.push(fRight(P[0], P[1], P[2]));
    else if (k === 'ticks') out.push(fTicks(P[0], P[1], o.n));
    else if (k === 'ang') out.push(fAng(P[0], P[1], P[2], o.s, o));
    else if (k === 'arrow') {
      const [A, B] = P, L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
      out.push(fLine(A, B, { accent: true, w: 2.2 }), fPath([[B[0] - ux * 9 - uy * 6, B[1] - uy * 9 + ux * 6], B, [B[0] - ux * 9 + uy * 6, B[1] - uy * 9 - ux * 6]].map((p) => p.map((v) => Math.round(v * 10) / 10)), { accent: true, w: 2.2 }));
    } else if (k === 'seg') {
      const [A, B] = P, aw = P[2] || cen, Mx = (A[0] + B[0]) / 2, My = (A[1] + B[1]) / 2;
      let nx = -(B[1] - A[1]), ny = B[0] - A[0];
      const L = Math.hypot(nx, ny) || 1;
      nx /= L; ny /= L;
      if ((aw[0] - Mx) * nx + (aw[1] - My) * ny > 0) { nx = -nx; ny = -ny; }
      const d = o.d || 11, an = nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle';
      out.push(T([Mx + nx * d, My + ny * d + (Math.abs(nx) <= 0.35 ? ny * 5 : 0)], o.s, { ...o, anchor: an }));
    }
  }
  return svg(out, label, w, h);
}
const circP = (C, r) => arcP(C, r, 0, 360, 72);

// ---- figure builders (each returns an <svg> string) ----
const F2 = {
  rect(l, b, o = {}) {
    const [L, B] = cl(l, b), s = scene(), P = rectP(0, 0, L, B), m = Math.max(L, B);
    if (o.fill) s.shade(P);
    if (o.strips) for (let i = 1; i < o.strips; i++) s.line([0, (B * i) / o.strips], [L, (B * i) / o.strips], { dash: true, w: 1.2 });
    s.poly(P, o.fence ? { accent: true, w: 3.5 } : {});
    if (o.sq) [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([i, j]) => s.ticks(P[i], P[j]));
    if (o.diag) s.line(P[0], P[2], { accent: true, dash: true }).seg(P[0], P[2], o.diag, { away: P[1] });
    if (o.bl) s.seg(P[0], P[1], o.bl);
    if (o.sl) s.seg(P[1], P[2], o.sl);
    if (o.inn) s.text(o.diag ? [L * 0.7, B * 0.25] : [L / 2, B / 2], o.inn);
    if (o.top) s.text([L / 2, B + 0.13 * m], o.top);
    return draw(s, o.aria || 'আয়তক্ষেত্র');
  },
  sq(a, o = {}) { return F2.rect(a, a, { sq: true, aria: 'বর্গক্ষেত্র', ...o }); },
  tri(T, o = {}) {
    const [A, B, C] = T, s = scene(), G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    if (o.fill) s.shade(T);
    s.poly(T);
    if (o.alt) { const Fo = foot(C, A, B); s.line(C, Fo, { dash: true, accent: true, w: 2 }).right(Fo, B, C).seg(C, Fo, o.alt, { away: A }); }
    if (o.ab) s.seg(A, B, o.ab, { away: G });
    if (o.bc) s.seg(B, C, o.bc, { away: G });
    if (o.ca) s.seg(C, A, o.ca, { away: G });
    for (const [i, j, k] of o.tk || []) s.ticks(T[i], T[j], k);
    if (o.rt) s.right(T[o.rt[0]], T[o.rt[1]], T[o.rt[2]]);
    if (o.inn) s.text(o.alt ? [(foot(C, A, B)[0] + B[0]) / 2 + (B[0] - A[0]) * 0.06, (C[1] - A[1]) * 0.22] : G, o.inn);
    return draw(s, o.aria || 'ত্রিভুজ');
  },
  triBH(b, h, o = {}) { const [B, Hh] = cl(b, h, 2.2); return F2.tri([[0, 0], [B, 0], [B * 0.32, Hh]], o); },
  par(b, h, o = {}) {
    const [B, Hh] = cl(b, h, 2.5), off = 0.3 * B, s = scene(), P = [[0, 0], [B, 0], [B + off, Hh], [off, Hh]];
    s.poly(P).line(P[3], [off, 0], { dash: true, accent: true, w: 2 }).right([off, 0], P[1], P[3]);
    if (o.bl) s.seg(P[0], P[1], o.bl);
    if (o.hl) s.seg(P[3], [off, 0], o.hl, { away: P[0] });
    if (o.inn) s.text([B * 0.75, Hh / 2], o.inn);
    return draw(s, 'সামান্তরিক');
  },
  rhom(d1, d2, o = {}) {
    const [X, Y] = cl(d1, d2, 2.6), s = scene(), P = [[-X / 2, 0], [0, -Y / 2], [X / 2, 0], [0, Y / 2]];
    if (o.fill) s.shade(P);
    s.poly(P).line(P[0], P[2], { dash: true, accent: true, w: 2 }).line(P[1], P[3], { dash: true, accent: true, w: 2 }).right([0, 0], P[2], P[3]);
    if (o.l1) s.seg(P[0], [0, 0], o.l1, { away: [-X / 4, Y] });
    if (o.l2) s.seg([0, 0], P[3], o.l2, { away: [-X, Y / 4] });
    if (o.side) s.seg(P[1], P[2], o.side, { away: [0, 0] });
    if (o.inn) s.text([X / 4, Y / 6], o.inn);
    return draw(s, 'রম্বস ও তার কর্ণ');
  },
  trap(a, b, h, o = {}) {
    const [A, Hh] = cl(a, h, 2.6), Bt = (b * A) / a, x0 = (A - Bt) * 0.35, s = scene(), P = [[0, 0], [A, 0], [x0 + Bt, Hh], [x0, Hh]];
    s.poly(P).line(P[3], [x0, 0], { dash: true, accent: true, w: 2 }).right([x0, 0], P[1], P[3]);
    if (o.al) s.seg(P[0], P[1], o.al);
    if (o.bl) s.seg(P[2], P[3], o.bl);
    if (o.hl) s.seg(P[3], [x0, 0], o.hl, { away: P[1] });
    if (o.inn) s.text([A / 2, Hh / 2], o.inn);
    return draw(s, 'ট্রাপিজিয়াম');
  },
  circ(r, o = {}) {
    const s = scene(), C = [0, 0];
    if (o.fill) s.shade(circP(C, r));
    s.circ(C, r, o.fence ? { accent: true, w: 3.5 } : {}).dot(C);
    if (o.dia) s.line([-r, 0], [r, 0], { accent: true, w: 2 }).seg([-r, 0], [r, 0], o.dia, { away: [0, -r] });
    else if (o.rl) s.line(C, [r, 0], { accent: true, w: 2 }).seg(C, [r, 0], o.rl, { away: [0, -r] });
    if (o.inn) s.text([0, -r * 0.42], o.inn);
    if (o.top) s.text([0, r * 1.25], o.top);
    if (o.below) s.text([0, -r * 1.27], o.below);
    return draw(s, o.aria || 'বৃত্ত');
  },
  ring(R, r, o = {}) {
    const s = scene(), C = [0, 0];
    s.shade(holeP(circP(C, R), circP(C, r))).circ(C, R).circ(C, r).dot(C);
    if (o.Rl) { const P = [R * Math.cos(40 * RAD), R * Math.sin(40 * RAD)]; s.line(C, P, { accent: true, w: 2 }).seg(C, P, o.Rl, { away: [R, -R] }); }
    if (o.rl) { const P = [r * Math.cos(200 * RAD), r * Math.sin(200 * RAD)]; s.line(C, P, { accent: true, w: 2 }).seg(C, P, o.rl, { away: [r, -2 * r] }); }
    if (o.wl) s.line([r, 0], [R, 0], { accent: true, w: 3 }).seg([r, 0], [R, 0], o.wl, { away: [(r + R) / 2, R] });
    if (o.inn) s.text([0, -(R + r) / 2], o.inn);
    if (o.top) s.text([0, R * 1.22], o.top);
    return draw(s, o.aria || 'বলয়: এককেন্দ্রিক দুই বৃত্তের মাঝের অংশ');
  },
  road(l, b, w, mode, o = {}) {
    const [L, B] = cl(l, b, 2.6), sc = L / l, W2 = Math.min(Math.max(w * sc, 0.07 * Math.min(L, B)), 0.2 * Math.min(L, B)), s = scene();
    if (mode === 'cross') {
      const P = rectP(0, 0, L, B), hR = rectP(0, B / 2 - W2 / 2, L, W2), vR = rectP(L / 2 - W2 / 2, 0, W2, B);
      s.shade(hR).shade(vR).poly(P).poly(hR, { w: 1.4 }).poly(vR, { w: 1.4 });
      s.seg(P[0], P[1], o.ll || '').seg(P[1], P[2], o.bl || '').seg(vR[2], vR[3], o.wl || '', { away: [L / 2, 0] });
    } else {
      const out = mode === 'out', O = out ? rectP(-W2, -W2, L + 2 * W2, B + 2 * W2) : rectP(0, 0, L, B), I = out ? rectP(0, 0, L, B) : rectP(W2, W2, L - 2 * W2, B - 2 * W2);
      s.shade(holeP(O, I)).poly(O).poly(I);
      if (out) s.seg(I[0], I[1], o.ll || '', { away: [L / 2, -B] }).seg(I[1], I[2], o.bl || '', { away: [2 * L, B / 2] });
      else s.seg(O[0], O[1], o.ll || '').seg(O[1], O[2], o.bl || '');
      const x = L * 0.3, y0 = out ? B : B - W2;
      s.line([x, y0], [x, y0 + W2], { accent: true, w: 2.5 }).seg([x, y0], [x, y0 + W2], o.wl || '', { away: [x + 10, B] });
    }
    if (o.inn) s.text([L * 0.72, B * 0.72], o.inn);
    return draw(s, 'আয়তাকার বাগান ও তার রাস্তা (ছায়াঘেরা)');
  },
  sector(r, th, o = {}) {
    const s = scene(), O = [0, 0], a0 = 90 - th / 2, a1 = 90 + th / 2, arc = arcP(O, r, a0, a1), A = arc[0], B = arc[arc.length - 1];
    s.circ(O, r, { dash: true, w: 1.1 }).shade([O, ...arc]).poly([O, ...arc], o.per ? { accent: true, w: 3 } : {});
    if (o.arc) s.path(arc, { accent: true, w: 4 });
    s.dot(O).seg(O, A, o.rl || '', { away: [0, r] });
    if (th < 180) s.ang(O, A, B, `${th}°`, { r: 20 }); else s.text([0, -r * 0.18], `${th}°`, { accent: true });
    if (o.inn) s.text([0, r * (th > 200 ? 0.45 : 0.62)], o.inn);
    if (o.top) s.text([0, -r * 1.22], o.top);
    return draw(s, 'বৃত্তকলা: ব্যাসার্ধ ও কেন্দ্রস্থ কোণ');
  },
  semi(r, quarter, o = {}) {
    const s = scene(), O = [0, 0], arc = quarter ? arcP(O, r, 0, 90) : arcP(O, r, 0, 180), P = quarter ? [O, ...arc] : arc;
    s.shade(P).poly(P, o.per ? { accent: true, w: 3 } : {}).dot(O);
    s.line(O, [r, 0], { accent: true, w: 2 }).seg(O, [r, 0], o.rl || '', { away: [r / 2, r] });
    if (o.inn) s.text([quarter ? r * 0.42 : 0, r * 0.45], o.inn);
    if (o.top) s.text([quarter ? r / 2 : 0, r * 1.25], o.top);
    return draw(s, quarter ? 'পাদবৃত্ত (বৃত্তের এক-চতুর্থাংশ)' : 'অর্ধবৃত্ত');
  },
  clock(r, deg, o = {}) {
    const s = scene(), O = [0, 0], arc = arcP(O, r, 90, 90 - deg);
    s.shade([O, ...arc]).circ(O, r);
    for (let i = 0; i < 12; i++) { const a = i * 30 * RAD; s.line([r * 0.88 * Math.cos(a), r * 0.88 * Math.sin(a)], [r * Math.cos(a), r * Math.sin(a)], { w: 1.5 }); }
    s.line(O, arc[0], { w: 3 }).line(O, arc[arc.length - 1], { accent: true, w: 3 }).dot(O);
    s.seg(O, arc[0], o.rl || '', { away: [r, 0] });
    const mid = (90 - deg / 2) * RAD;
    s.text([r * 0.5 * Math.cos(mid), r * 0.5 * Math.sin(mid)], o.inn || `${deg}°`, { accent: true });
    return draw(s, 'ঘড়ির কাঁটার ঘোরা অংশ (বৃত্তকলা)');
  },
  segm(r, th, major, o = {}) {
    const s = scene(), O = [0, 0], A = [r * Math.cos((270 - th / 2) * RAD), r * Math.sin((270 - th / 2) * RAD)], B = [r * Math.cos((270 + th / 2) * RAD), r * Math.sin((270 + th / 2) * RAD)];
    s.shade(major ? arcP(O, r, 270 + th / 2, 270 - th / 2 + 360) : arcP(O, r, 270 - th / 2, 270 + th / 2)).circ(O, r).line(A, B, { w: 2.5 }).line(O, A, { w: 1.8 }).line(O, B, { w: 1.8 }).dot(O);
    s.text(O, 'O', { dy: -12, bold: true }).text(A, 'A', { dx: -12, dy: 6, bold: true }).text(B, 'B', { dx: 12, dy: 6, bold: true });
    s.ang(O, A, B, `${th}°`, { r: 18 }).seg(O, A, o.rl || '', { away: B });
    if (o.inn) s.text(major ? [0, r * 0.55] : [0, -r * 0.92], o.inn, { dy: major ? 0 : 2 });
    return draw(s, `বৃত্তাংশ: জ্যা AB কেন্দ্রে ${th}° কোণ`);
  },
  quad4(a, circles, o = {}) {
    const r = a / 2, s = scene(), P = rectP(0, 0, a, a);
    const reg = [...arcP([a, 0], r, 180, 90), ...arcP([a, a], r, 270, 180), ...arcP([0, a], r, 360, 270), ...arcP([0, 0], r, 90, 0)];
    s.shade(reg).poly(P, circles ? { dash: true, w: 1.5 } : {});
    if (circles) [[0, 0], [a, 0], [a, a], [0, a]].forEach((C) => s.circ(C, r).dot(C));
    else s.path(arcP([0, 0], r, 0, 90)).path(arcP([a, 0], r, 90, 180)).path(arcP([a, a], r, 180, 270)).path(arcP([0, a], r, 270, 360));
    s.seg([0, 0], [r, 0], o.rl || '', { away: [r / 2, a] });
    if (!circles && o.al) s.seg([0, a], [a, a], o.al, { away: [a / 2, 0] });
    if (o.inn) s.text([a / 2, a / 2], o.inn);
    return draw(s, circles ? 'বর্গের চার কোণে কেন্দ্র রেখে চারটি বৃত্ত, মাঝের অংশ ছায়াঘেরা' : 'বর্গের চার কোণে চারটি পাদবৃত্ত কাটা, বাকি অংশ ছায়াঘেরা');
  },
  circ3(r, o = {}) { // o.tri: equilateral triangle with 60° sectors at its vertices instead of full circles
    const s = scene(), A = [0, 0], B = [2 * r, 0], C = [r, Math.sqrt(3) * r];
    const reg = [...arcP(B, r, 180, 120), ...arcP(C, r, 300, 240), ...arcP(A, r, 60, 0)];
    s.shade(reg);
    if (o.tri) s.poly([A, B, C]).path(arcP(A, r, 0, 60)).path(arcP(B, r, 120, 180)).path(arcP(C, r, 240, 300)).ticks(A, B).ticks(B, C).ticks(C, A);
    else s.poly([A, B, C], { dash: true, w: 1.4 }).circ(A, r).circ(B, r).circ(C, r).dot(A).dot(B).dot(C);
    s.seg(A, [r, 0], o.rl || '', { away: [r, r] });
    if (o.al) s.seg(A, B, o.al, { away: C, d: 26 });
    if (o.inn) s.text([r, -r * 1.25], o.inn);
    return draw(s, 'পরস্পর স্পর্শকারী তিনটি সমান বৃত্ত, মাঝের অংশ ছায়াঘেরা');
  },
  track(L, r, cut, o = {}) {
    const s = scene(), [Ld] = [Math.max(L, r * 1.2)];
    if (cut) {
      const reg = [[0, 0], [Ld, 0], ...arcP([Ld, r], r, 270, 90), [0, 2 * r], ...arcP([0, r], r, 90, -90)];
      s.shade(reg).poly(rectP(0, 0, Ld, 2 * r), { dash: true, w: 1.4 }).path(arcP([Ld, r], r, 270, 90)).path(arcP([0, r], r, 90, -90)).line([0, 0], [Ld, 0]).line([0, 2 * r], [Ld, 2 * r]);
    } else {
      const reg = [[0, 0], [Ld, 0], ...arcP([Ld, r], r, -90, 90), [0, 2 * r], ...arcP([0, r], r, 90, 270)];
      s.shade(reg).poly(reg).line([0, 0], [0, 2 * r], { dash: true, w: 1.4 }).line([Ld, 0], [Ld, 2 * r], { dash: true, w: 1.4 });
    }
    s.seg([0, 0], [Ld, 0], o.ll || '', { away: [Ld / 2, r] }).seg([cut ? Ld : 0, 0], [cut ? Ld : 0, 2 * r], o.wl || '', { away: [cut ? 0 : Ld, r] });
    if (o.inn) s.text([Ld / 2, r], o.inn);
    return draw(s, cut ? 'আয়তাকার পাত থেকে দুই প্রান্তে অর্ধবৃত্ত কাটা' : 'আয়তের দুই প্রান্তে অর্ধবৃত্ত (রেসিং ট্র্যাক)');
  },
  sqcirc(a, mode, o = {}) { // mode: 'in' circle inside square, 'out' square inside circle
    const s = scene();
    if (mode === 'in') {
      const r = a / 2, C = [r, r], sqP = rectP(0, 0, a, a);
      if (o.shadeC) s.shade(circP(C, r)); else s.shade(holeP([[a, r], [a, a], [0, a], [0, 0], [a, 0]], circP(C, r)));
      s.poly(sqP).circ(C, r).dot(C).seg([0, 0], [a, 0], o.al || '').line(C, [a, r], { accent: true, w: 2 });
      if (o.rl) s.seg(C, [a, r], o.rl, { away: [r, a] });
      if (o.inn) s.text([r, r * 0.55], o.inn);
    } else {
      const R = a, C = [0, 0], sq = [[R, 0], [0, R], [-R, 0], [0, -R]];
      if (o.shadeS) s.shade(sq); else s.shade(holeP(circP(C, R), sq));
      s.circ(C, R).poly(sq).line(C, [R, 0], { accent: true, w: 2 }).dot(C).seg(C, [R, 0], o.rl || '', { away: [0, R] });
      if (o.inn) s.text([0, -R * 0.4], o.inn);
    }
    return draw(s, mode === 'in' ? 'বর্গের ভেতরে সবচেয়ে বড় বৃত্ত' : 'বৃত্তে অন্তর্লিখিত বর্গ');
  },
  eqc(a, inc, o = {}) {
    const T = triS(a, a, a), s = scene(), G = [a / 2, a / (2 * Math.sqrt(3))], R = inc ? a / (2 * Math.sqrt(3)) : a / Math.sqrt(3);
    s.shade(circP(G, R)).circ(G, R).poly(T).dot(G);
    [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => s.ticks(T[i], T[j]));
    s.seg(T[0], T[1], o.al || '', { away: inc ? G : [a / 2, a] });
    if (inc) s.line(G, [a / 2, 0], { accent: true, w: 2 }); else s.line(G, T[2], { accent: true, w: 2 });
    if (o.inn) s.text(inc ? [a / 2, a * 0.62] : [a / 2, -a * 0.12], o.inn);
    return draw(s, inc ? 'সমবাহু ত্রিভুজের অন্তর্বৃত্ত' : 'সমবাহু ত্রিভুজের পরিবৃত্ত');
  },
  rectInC(x, y, o = {}) {
    const d = Math.hypot(x, y), s = scene(), P = rectP(-x / 2, -y / 2, x, y);
    s.shade(circP([0, 0], d / 2)).circ([0, 0], d / 2).poly(P).line(P[0], P[2], { accent: true, dash: true }).dot([0, 0]);
    s.seg(P[0], P[1], o.xl || '', { away: [0, d] }).seg(P[1], P[2], o.yl || '', { away: [-d, 0] });
    if (o.inn) s.text([0, d * 0.42], o.inn);
    return draw(s, 'বৃত্তে অন্তর্লিখিত আয়তক্ষেত্র; কর্ণ = ব্যাস');
  },
  tiles(L, B, tl, tb, o = {}) {
    const [Ld, Bd] = cl(L, B, 2.6), s = scene(), nx = Math.max(2, Math.min(Math.round(L / tl), 12)), ny = Math.max(2, Math.min(Math.round(B / tb), 8)), dx = Ld / nx, dy = Bd / ny;
    s.shade(rectP(0, 0, dx, dy));
    for (let i = 1; i < nx; i++) s.line([i * dx, 0], [i * dx, Bd], { w: 0.9 });
    for (let j = 1; j < ny; j++) s.line([0, j * dy], [Ld, j * dy], { w: 0.9 });
    s.poly(rectP(0, 0, Ld, Bd)).seg([0, 0], [Ld, 0], o.ll || '').seg([Ld, 0], [Ld, Bd], o.bl || '');
    if (o.tl) s.seg([0, Bd], [dx, Bd], o.tl, { away: [0, 0] });
    if (o.inn) s.text([Ld / 2, Bd / 2], o.inn);
    return draw(s, 'মেঝেতে টালি বসানো');
  },
  wheel(r, o = {}) {
    const s = scene(), C = [0, 0];
    s.circ(C, r).circ(C, r * 0.12).line([-r * 1.2, -r], [r * 4.2, -r], { w: 1.8 });
    for (let i = 0; i < 6; i++) { const a = i * 60 * RAD; s.line([r * 0.12 * Math.cos(a), r * 0.12 * Math.sin(a)], [r * Math.cos(a), r * Math.sin(a)], { w: 1.2 }); }
    s.line(C, [r * Math.cos(-30 * RAD), r * Math.sin(-30 * RAD)], { accent: true, w: 2.4 }).seg(C, [r * Math.cos(-30 * RAD), r * Math.sin(-30 * RAD)], o.rl || '', { away: [0, -2 * r] });
    s.arrow([r * 1.3, -r * 1.35], [r * 4, -r * 1.35]).text([r * 2.65, -r * 1.35], o.dl || '', { dy: 16 });
    if (o.top) s.text([r * 2.6, r * 0.5], o.top);
    return draw(s, 'চাকা: ব্যাসার্ধ ও অতিক্রান্ত দূরত্ব');
  },
  pair(A, B, o = {}) { // two simple shapes side by side with an arrow: A, B = { k: 'c'|'s'|'r', r, a, l, b, lab, inn }
    const s = scene();
    const put = (S, x0) => {
      if (S.k === 'c') { s.circ([x0 + S.r, 0], S.r); if (S.fill) s.shade(circP([x0 + S.r, 0], S.r)); s.line([x0 + S.r, 0], [x0 + 2 * S.r, 0], { accent: true, w: 2 }).dot([x0 + S.r, 0]); if (S.lab) s.seg([x0 + S.r, 0], [x0 + 2 * S.r, 0], S.lab, { away: [x0 + S.r, -S.r] }); if (S.inn) s.text([x0 + S.r, -S.r * 0.45], S.inn); return x0 + 2 * S.r; }
      const l = S.k === 's' ? S.a : S.l, b = S.k === 's' ? S.a : S.b, P = rectP(x0, -b / 2, l, b);
      if (S.fill) s.shade(P);
      s.poly(P);
      if (S.k === 's') [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([i, j]) => s.ticks(P[i], P[j]));
      if (S.lab) s.seg(P[0], P[1], S.lab, { away: [x0, b] });
      if (S.lab2) s.seg(P[1], P[2], S.lab2, { away: [x0, 0] });
      if (S.inn) s.text([x0 + l / 2, 0], S.inn);
      return x0 + l;
    };
    const e = put(A, 0), g = Math.max(e * 0.45, 0.8), x1 = e + g;
    if (o.mid) s.text([e + g / 2, 0], o.mid, { size: 18 }); else s.arrow([e + g * 0.15, 0], [e + g * 0.85, 0]);
    const e2 = put(B, x1);
    if (o.C) { const g2 = g, x2 = e2 + g2; s.text([e2 + g2 / 2, 0], o.mid2 || '=', { size: 18 }); put(o.C, x2); }
    return draw(s, o.aria || 'একই দৈর্ঘ্যের তার দিয়ে আকার বদল');
  },
  leaf(a, flower, o = {}) {
    const s = scene(), h = a / 2;
    if (flower) {
      const pet = [[[h, 0], 0, 90, [a, h], 180, 270], [[a, h], 90, 180, [h, a], 270, 360], [[h, a], 180, 270, [0, h], 0, 90], [[0, h], 270, 360, [h, 0], 90, 180]];
      for (const [C1, a0, a1, C2, b0, b1] of pet) s.shade([...arcP(C1, h, a0, a1), ...arcP(C2, h, b0, b1)]);
      s.poly(rectP(0, 0, a, a)).path(arcP([h, 0], h, 0, 180)).path(arcP([a, h], h, 90, 270)).path(arcP([h, a], h, 180, 360)).path(arcP([0, h], h, -90, 90));
    } else {
      s.shade([...arcP([0, 0], a, 0, 90), ...arcP([a, a], a, 180, 270)]).poly(rectP(0, 0, a, a)).path(arcP([0, 0], a, 0, 90)).path(arcP([a, a], a, 180, 270));
    }
    s.seg([0, 0], [a, 0], o.al || '', { away: [h, a] });
    if (o.inn) s.text(flower ? [h, h * 0.25] : [a * 0.8, a * 0.8], o.inn);
    return draw(s, flower ? 'বর্গের প্রতিটি বাহুকে ব্যাস করে ভেতরে অর্ধবৃত্ত; পাপড়িগুলো ছায়াঘেরা' : 'বর্গের দুই বিপরীত কোণে কেন্দ্র রেখে পাদবৃত্ত; মাঝের পাতা ছায়াঘেরা');
  },
  lune(p, q, o = {}) {
    const s = scene(), C = [0, 0], A = [0, p], B = [q, 0], M = [q / 2, p / 2], c = Math.hypot(p, q), far = [q, p];
    const big = arcBy(M, c / 2, A, B, far);
    const sA = arcBy([0, p / 2], p / 2, A, C, B), sB = arcBy([q / 2, 0], q / 2, C, B, A);
    s.shade([...sA, ...arcBy(M, c / 2, C, A, B)]).shade([...sB, ...arcBy(M, c / 2, B, C, A)]);
    s.poly([A, B, C]).path(big, { w: 1.8 }).path(sA).path(sB).right(C, A, B);
    s.seg(A, C, o.pl || '', { away: B, d: 8 }).seg(C, B, o.ql || '', { away: A, d: 8 }).seg(A, B, o.cl || '', { away: C, d: 8 });
    if (o.inn) s.text([q * 0.62, -q * 0.62], o.inn);
    return draw(s, 'সমকোণী ত্রিভুজের তিন বাহুর উপর অর্ধবৃত্ত; বাইরের চাঁদ-আকৃতি অংশ ছায়াঘেরা');
  },
  arbelos(a, b, o = {}) {
    const s = scene(), R = (a + b) / 2, A = [0, 0], Cc = [a, 0], B = [a + b, 0];
    const reg = [...arcP([R, 0], R, 0, 180), ...arcP([a / 2, 0], a / 2, 180, 0), ...arcP([a + b / 2, 0], b / 2, 180, 0)];
    s.shade(reg).path(arcP([R, 0], R, 0, 180)).path(arcP([a / 2, 0], a / 2, 180, 0)).path(arcP([a + b / 2, 0], b / 2, 180, 0)).line(A, B, { w: 1.6 }).dot(A).dot(Cc).dot(B);
    s.text(A, 'A', { dy: 14, bold: true }).text(Cc, 'C', { dy: 14, bold: true }).text(B, 'B', { dy: 14, bold: true });
    s.text([a / 2, 0], o.al || '', { dy: 14 }).text([a + b / 2, 0], o.bl || '', { dy: 14 });
    if (o.inn) s.text([R, R * 0.78], o.inn);
    return draw(s, 'AB ব্যাসের অর্ধবৃত্তের ভেতরে AC ও CB ব্যাসের অর্ধবৃত্ত; মাঝের অংশ ছায়াঘেরা');
  },
  rtin(p, q, r, rem, o = {}) {
    const s = scene(), C = [0, 0], B = [q, 0], A = [0, p], I = [r, r];
    s.shade(rem ? holeP([C, B, A], circP(I, r)) : circP(I, r)).poly([C, B, A]).circ(I, r).right(C, B, A).dot(I);
    s.line(I, [r, 0], { accent: true, w: 2 }).seg(C, B, o.ql || '', { away: A }).seg(A, C, o.pl || '', { away: B }).seg(A, B, o.cl || '', { away: C });
    if (o.inn) s.text(rem ? [q * 0.45, p * 0.42] : [r, r * 1.5], o.inn);
    return draw(s, 'সমকোণী ত্রিভুজের অন্তর্বৃত্ত');
  },
  semiIn(r, kind, o = {}) { // kind: 'sq' square in semicircle, 'q' square in quadrant, 'tri' triangle in semicircle
    const s = scene(), O = [0, 0];
    if (kind === 'q') {
      const t = r / Math.SQRT2, P = rectP(0, 0, t, t);
      s.shade(P).poly([O, ...arcP(O, r, 0, 90)]).poly(P).line(O, P[2], { accent: true, dash: true }).seg(O, P[2], o.rl || '', { away: [t, 0] });
      if (o.inn) s.text([t / 2, t / 3], o.inn);
    } else if (kind === 'sq') {
      const t = (2 * r) / Math.sqrt(5), P = rectP(-t / 2, 0, t, t);
      s.shade(P).poly(arcP(O, r, 0, 180)).poly(P).dot(O).line(O, P[2], { accent: true, dash: true }).seg(O, P[2], o.rl || '', { away: [t, 0] });
      if (o.inn) s.text([-t / 4, t * 0.6], o.inn);
    } else {
      const T = [[-r, 0], [r, 0], [0, r]], arc = arcP(O, r, 0, 180);
      if (o.seg) s.shade(arcP(O, r, 0, 90)).shade(arcP(O, r, 90, 180)); else s.shade(T);
      s.poly(arc).poly(T).dot(O).line(O, [0, r], { dash: true, w: 1.4 }).seg(O, [r, 0], o.rl || '', { away: [0, r] }).right([0, r], [-r, 0], [r, 0]);
      if (o.inn) s.text([0, r * 0.36], o.inn);
    }
    return draw(s, kind === 'q' ? 'পাদবৃত্তে অন্তর্লিখিত বর্গ' : kind === 'sq' ? 'অর্ধবৃত্তে অন্তর্লিখিত বর্গ' : 'অর্ধবৃত্তে সবচেয়ে বড় ত্রিভুজ');
  },
  hex(a, circ, o = {}) {
    const s = scene(), P = [0, 1, 2, 3, 4, 5].map((i) => [a * Math.cos(i * 60 * RAD), a * Math.sin(i * 60 * RAD)]);
    s.shade(circ ? holeP(circP([0, 0], a), P) : P);
    if (circ) s.circ([0, 0], a);
    s.poly(P).dot([0, 0]).seg(P[4], P[5], o.al || '', { away: [0, 0] });
    P.forEach((V) => s.line([0, 0], V, { dash: true, w: 1 }));
    if (o.inn) s.text([0, a * 0.5], o.inn);
    return draw(s, circ ? 'বৃত্তে অন্তর্লিখিত সুষম ষড়ভুজ' : 'সুষম ষড়ভুজ = ছয়টি সমবাহু ত্রিভুজ');
  },
  lsh(a, b, c, d, o = {}) {
    const s = scene(), P = [[0, 0], [a, 0], [a, b], [c, b], [c, b + d], [0, b + d]];
    s.shade(P).poly(P).line([0, b], [c, b], { dash: true, w: 1.4 });
    s.seg(P[0], P[1], `${a}`).seg(P[1], P[2], `${b}`).seg(P[3], P[4], `${d}`).seg(P[4], P[5], `${c}`);
    if (o.inn) s.text([a * 0.62, b / 2], o.inn);
    return draw(s, 'দুটি আয়তক্ষেত্র জুড়ে L-আকারের মেঝে');
  },
  scaled(kind, f1, f2, o = {}) { // original solid, changed figure dashed
    const s = scene();
    if (kind === 'c') {
      const m = Math.max(1, f1);
      s.circ([0, 0], 1).circ([0, 0], f1, { dash: true, accent: true }).line([0, 0], [m, 0], { accent: true, w: 2 }).dot([0, 0]).seg([0, 0], [m, 0], o.bl || '', { away: [0, -1] });
    } else {
      const [L, B] = kind === 's' ? [1, 1] : [1.5, 1], P = rectP(0, 0, L, B), N = rectP(0, 0, L * f1, B * f2);
      s.poly(P).poly(N, { dash: true, accent: true });
      s.seg(N[0], N[1], o.bl || '', { away: [0, 5] }).seg(N[1], N[2], o.sl || '', { away: [-5, 0] });
    }
    if (o.inn) s.text(kind === 'c' ? [0, -0.45] : [0.5, 0.5], o.inn);
    return draw(s, 'মূল চিত্র (কঠিন রেখা) ও বদলানো চিত্র (ড্যাশ রেখা)');
  },
  overlay(l, b, t, o = {}) { // rectangle l×b and dashed square t×t from the same corner
    const s = scene(), P = rectP(0, 0, l, b), S = rectP(0, 0, t, t);
    s.shade(S).poly(P).poly(S, { dash: true, accent: true });
    s.seg(P[0], P[1], o.bl || '', { away: [0, 2 * b] }).seg(P[1], P[2], o.sl || '', { away: [0, b / 2] });
    if (o.sql) s.text([t / 2, t * 0.8], o.sql);
    return draw(s, 'আয়তক্ষেত্র ও সমান ক্ষেত্রফলের বর্গ');
  },
};


const PI = 22 / 7;
const clean = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
// integer-area triangles [a, b, c, area]
const HERON = [[13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [9, 10, 17, 36], [7, 15, 20, 42], [11, 13, 20, 66], [13, 20, 21, 126], [10, 17, 21, 84], [6, 25, 29, 60], [17, 25, 28, 210]];
const r3 = (k, u) => `${k === 1 ? '' : f(k)}√3${u}`;

const types = [
  {
    id: 'rect', lvl: 1, bn: 'আয়তক্ষেত্র',
    gen() {
      const mode = pick(['area', 'diag', 'per']);
      if (mode === 'diag') {
        const [p, q, d] = pick(TRIP), k = ri(1, 4), l = Math.max(p, q) * k, b = Math.min(p, q) * k;
        return mk({
          en: `Find the length of the diagonal of a rectangle ${l} m long and ${b} m wide.`, bn: `${l} মিটার দৈর্ঘ্য ও ${b} মিটার প্রস্থের আয়তক্ষেত্রের কর্ণের দৈর্ঘ্য কত?`,
          ans: d * k, unit: ' m', wrong: [l + b, (l + b) / 2, l - b + d],
          x: {
            g: `আয়তক্ষেত্রের দৈর্ঘ্য l = ${l} m আর প্রস্থ b = ${b} m।`,
            f: 'কর্ণের দৈর্ঘ্য, মানে এক কোণা থেকে উল্টো দিকের কোণা পর্যন্ত সোজা দূরত্ব।',
            r: 'আয়তের প্রতিটি কোণ 90°, তাই কর্ণ টানলে দৈর্ঘ্য আর প্রস্থকে দুই লম্ব বাহু করে একটা সমকোণী ত্রিভুজ তৈরি হয়, আর কর্ণ হয় তার অতিভুজ। পিথাগোরাস: d² = l² + b², তাই d = √(l² + b²)।',
            s: [`l² = ${l} × ${l} = ${l * l}`, `b² = ${b} × ${b} = ${b * b}`, `যোগ করি: ${l * l} + ${b * b} = ${l * l + b * b}`, `d = √${l * l + b * b} = ${d * k} (কারণ ${d * k} × ${d * k} = ${d * d * k * k})`],
            c: `${l} : ${b} : ${d * k} = ${Math.max(p, q)} : ${Math.min(p, q)} : ${d} এর ${k} গুণ — চেনা পিথাগোরাস ত্রয়ী, আর কর্ণ দুই বাহুর যেকোনোটার চেয়ে বড় কিন্তু যোগফলের (${l + b}) চেয়ে ছোট ✓`,
            m: `l + b = ${l + b} লেখা — কর্ণ কখনো দুই বাহুর যোগফল নয়; বর্গ করে যোগ করে তারপর বর্গমূল নিতে হয়।`,
          },
          steps: ['কর্ণ = √(দৈর্ঘ্য² + প্রস্থ²)', `= √(${l * l} + ${b * b}) = √${d * d * k * k}`, `= ${d * k} মিটার`],
          trick: 'l, b থেকে সাধারণ গুণনীয়ক k বের করে ত্রয়ী চেনো (3-4-5, 5-12-13, 8-15-17): কর্ণ = k × বড় সংখ্যা — বর্গমূল লাগে না।', fig: F2.rect(l, b, { bl: `${l}`, sl: `${b}`, diag: '?' }),
        });
      }
      if (mode === 'per') {
        const b = ri(5, 40), l = b + ri(2, 30), P = 2 * (l + b);
        return mk({
          en: `The perimeter of a rectangle is ${P} m and its length is ${l} m. Find its area.`, bn: `একটি আয়তক্ষেত্রের পরিসীমা ${P} মিটার এবং দৈর্ঘ্য ${l} মিটার। ক্ষেত্রফল কত?`,
          ans: l * b, unit: ' m²', wrong: [l * (P - l), l * (P / 2), l * (P / 2 - l + 2)],
          x: {
            g: `পরিসীমা P = ${P} m (চারদিকের মোট সীমানা) আর দৈর্ঘ্য l = ${l} m।`,
            f: 'ক্ষেত্রফল = l × b, কিন্তু প্রস্থ b দেওয়া নেই, আগে সেটা বের করতে হবে।',
            r: 'পরিসীমা = 2(l + b), কারণ সীমানায় দুটো দৈর্ঘ্য আর দুটো প্রস্থ আছে। তাই P-কে 2 দিয়ে ভাগ করলে একটা দৈর্ঘ্য + একটা প্রস্থ পাওয়া যায়।',
            s: [`l + b = P ÷ 2 = ${P} ÷ 2 = ${P / 2}`, `b = ${P / 2} − ${l} = ${b} m`, `ক্ষেত্রফল = l × b = ${l} × ${b} = ${l * b} m²`],
            c: `2 × (${l} + ${b}) = 2 × ${l + b} = ${P} — প্রশ্নের পরিসীমার সঙ্গে মিলল ✓`,
            m: `2 দিয়ে ভাগ না করে b = ${P} − ${l} = ${P - l} ধরে ${l} × ${P - l} = ${l * (P - l)} লেখা — ভুল, কারণ ${P} হলো দুই দৈর্ঘ্য + দুই প্রস্থ।`,
          },
          steps: ['দৈর্ঘ্য + প্রস্থ = পরিসীমা/2', `প্রস্থ = ${P}/2 − ${l} = ${P / 2} − ${l} = ${b} মিটার`, `ক্ষেত্রফল = ${l} × ${b}`, `= ${l * b} বর্গমিটার`],
          trick: 'b = P/2 − l এক ধাপে; তারপর l × b। অপশনে 2 গুণ বড় মান থাকলে সেটা ফাঁদ।', fig: F2.rect(l, b, { bl: `${l}`, sl: '?', top: `P = ${P}`, inn: 'A = ?' }),
        });
      }
      const l = ri(8, 60), b = ri(4, l - 1), askA = Math.random() < 0.5;
      return mk({
        en: `A rectangular field is ${l} m long and ${b} m broad. Find its ${askA ? 'area' : 'perimeter'}.`,
        bn: `একটি আয়তাকার মাঠের দৈর্ঘ্য ${l} মিটার, প্রস্থ ${b} মিটার। এর ${askA ? 'ক্ষেত্রফল' : 'পরিসীমা'} কত?`,
        ans: askA ? l * b : 2 * (l + b), unit: askA ? ' m²' : ' m', wrong: askA ? [2 * (l + b), l * b * 2, (l + b) * 2 + l * b] : [l + b, l * b, 4 * l],
        x: askA ? {
          g: `মাঠের দৈর্ঘ্য l = ${l} m, প্রস্থ b = ${b} m।`,
          f: 'ক্ষেত্রফল, মানে মাঠের ভেতরের মোট জায়গা (কত বর্গমিটার)।',
          r: `ক্ষেত্রফল = l × b। কল্পনা করো মাঠটা 1 m × 1 m মাপের ছোট বর্গে ভাগ করা: প্রতি সারিতে ${l}টা বর্গ, আর এমন সারি ${b}টা — মোট বর্গের সংখ্যা = ${l} × ${b}।`,
          s: [`l × b = ${l} × ${b}`, `= ${l * b}`, 'একক: m × m = m² (বর্গমিটার)'],
          c: `${l * b} ÷ ${l} = ${b} = প্রস্থ, মিলে গেল ✓`,
          m: `পরিসীমার সূত্র 2(l + b) = ${2 * (l + b)} লিখে ফেলা — সেটা সীমানার দৈর্ঘ্য, ভেতরের জায়গা নয়।`,
        } : {
          g: `মাঠের দৈর্ঘ্য l = ${l} m, প্রস্থ b = ${b} m।`,
          f: 'পরিসীমা, মানে মাঠের চারদিকে একবার ঘুরে আসতে মোট কত মিটার।',
          r: 'আয়তের চারটে বাহু: দুটো দৈর্ঘ্য আর দুটো প্রস্থ। তাই পরিসীমা = l + b + l + b = 2(l + b)।',
          s: [`l + b = ${l} + ${b} = ${l + b}`, `2 × ${l + b} = ${2 * (l + b)}`, 'একক: m (দৈর্ঘ্যের একক, বর্গ নয়)'],
          c: `${l} + ${b} + ${l} + ${b} = ${2 * (l + b)} ✓`,
          m: `শুধু l + b = ${l + b} লেখা — সেটা অর্ধেক সীমানা; পুরোটা ঘুরতে 2 দিয়ে গুণ করতে হয়।`,
        },
        steps: askA ? ['ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ', `= ${l} × ${b}`, `= ${l * b} বর্গমিটার`] : ['পরিসীমা = 2(দৈর্ঘ্য + প্রস্থ)', `= 2(${l} + ${b}) = 2 × ${l + b}`, `= ${2 * (l + b)} মিটার`],
        trick: 'ক্ষেত্রফলের একক বর্গ (m²), পরিসীমার একক সাধারণ (m)।', fig: F2.rect(l, b, { bl: `${l}`, sl: `${b}`, inn: askA ? 'A = ?' : 'P = ?', fill: askA }),
      });
    },
  },
  {
    id: 'square', lvl: 1, bn: 'বর্গক্ষেত্র',
    gen() {
      const mode = pick(['diag', 'per', 'area']);
      if (mode === 'diag') {
        const d = ri(4, 40);
        return mk({
          en: `The diagonal of a square is ${d} cm. Find its area.`, bn: `একটি বর্গক্ষেত্রের কর্ণ ${d} সেমি। এর ক্ষেত্রফল কত?`,
          ans: (d * d) / 2, unit: ' cm²', wrong: [d * d, (d * d) / 4, 2 * d * d],
          x: {
            g: `বর্গের কর্ণ d = ${d} cm।`,
            f: 'বর্গের ক্ষেত্রফল।',
            r: 'বর্গের বাহু a হলে পিথাগোরাসে d² = a² + a² = 2a², তাই a² = d²/2। আর বর্গের ক্ষেত্রফল = a², অর্থাৎ ক্ষেত্রফল = d²/2 — বাহু আলাদা করে বের করতে হয় না।',
            s: [`d² = ${d} × ${d} = ${d * d}`, `ক্ষেত্রফল = d² ÷ 2 = ${d * d} ÷ 2 = ${f((d * d) / 2)} cm²`],
            c: `বাহু a = ${d}/√2 ≈ ${f(d / Math.SQRT2)}; a² ≈ ${f((d / Math.SQRT2) ** 2)} — একই ✓`,
            m: `d² = ${d * d} লিখে থেমে যাওয়া — কর্ণের বর্গ বাহুর বর্গের দ্বিগুণ, তাই 2 দিয়ে ভাগ করতে হয়।`,
          },
          steps: ['বর্গের ক্ষেত্রফল = কর্ণ²/2', `= ${d}²/2 = ${d * d}/2`, `= ${f((d * d) / 2)} বর্গ সেমি`],
          trick: 'ক্ষেত্রফল = d²/2 সরাসরি — বাহু বের করার দরকার নেই।', fig: F2.sq(d / Math.SQRT2, { diag: `${d}`, inn: 'A = ?' }),
        });
      }
      const a = ri(3, 45);
      if (mode === 'per') return mk({
        en: `The perimeter of a square is ${4 * a} m. Find its area.`, bn: `একটি বর্গক্ষেত্রের পরিসীমা ${4 * a} মিটার। এর ক্ষেত্রফল কত?`,
        ans: a * a, unit: ' m²', wrong: [16 * a * a, 4 * a * a, (2 * a) ** 2 / 2 + a],
        x: {
          g: `বর্গের পরিসীমা = ${4 * a} m।`,
          f: 'বর্গের ক্ষেত্রফল।',
          r: 'বর্গের চারটে বাহুই সমান, তাই পরিসীমা = 4a → a = পরিসীমা ÷ 4। তারপর ক্ষেত্রফল = a × a = a²।',
          s: [`বাহু a = ${4 * a} ÷ 4 = ${a} m`, `ক্ষেত্রফল = ${a} × ${a} = ${a * a} m²`],
          c: `4 × ${a} = ${4 * a} = দেওয়া পরিসীমা ✓`,
          m: `পরিসীমাকেই বাহু ধরে ${4 * a}² = ${16 * a * a} লেখা — আগে 4 দিয়ে ভাগ করে বাহু বের করতে হবে।`,
        },
        steps: [`বাহু = পরিসীমা/4 = ${4 * a}/4 = ${a} মিটার`, `ক্ষেত্রফল = ${a}²`, `= ${a * a} বর্গমিটার`],
        trick: 'A = (P/4)² — P ÷ 4 করেই বর্গ।', fig: F2.sq(a, { bl: 'a', top: `P = ${4 * a}`, inn: 'A = ?' }),
      });
      return mk({
        en: `The area of a square plot is ${a * a} m². Find the length of wire needed to go once around it.`, bn: `একটি বর্গাকার জমির ক্ষেত্রফল ${a * a} বর্গমিটার। একবার চারদিকে ঘিরতে কত মিটার তার লাগবে?`,
        ans: 4 * a, unit: ' m', wrong: [2 * a, a, 4 * a + 4],
        x: {
          g: `বর্গাকার জমির ক্ষেত্রফল = ${a * a} m²।`,
          f: 'চারদিকে একবার ঘিরতে তারের দৈর্ঘ্য, মানে পরিসীমা।',
          r: 'ক্ষেত্রফল = a² থেকে a = √(ক্ষেত্রফল)। তার চারদিকে ঘোরে বলে লাগে পরিসীমা = 4a।',
          s: [`a² = ${a * a} → a = √${a * a} = ${a} m (কারণ ${a} × ${a} = ${a * a})`, `পরিসীমা = 4 × ${a} = ${4 * a} m`],
          c: `${a} × ${a} = ${a * a} ✓, আর চার বাহু মিলে ${a} + ${a} + ${a} + ${a} = ${4 * a} ✓`,
          m: `শুধু বাহু ${a} m বা দুই বাহু ${2 * a} m লেখা — তার পুরো চারটে বাহু ঘেরে।`,
        },
        steps: [`বাহু = √${a * a} = ${a} মিটার`, 'তারের দৈর্ঘ্য = পরিসীমা = 4 × বাহু', `= 4 × ${a} = ${4 * a} মিটার`],
        trick: 'তার = 4√A — বর্গমূল × 4।', fig: F2.sq(a, { fill: true, inn: `A = ${a * a}`, top: 'P = ?' }),
      });
    },
  },
  {
    id: 'tri', lvl: 1, bn: 'ত্রিভুজের ক্ষেত্রফল',
    gen() {
      const mode = pick(['bh', 'heron', 'eq']);
      if (mode === 'bh') {
        const b = ri(4, 40), h = 2 * ri(2, 20);
        return mk({
          en: `Find the area of a triangle with base ${b} cm and height ${h} cm.`, bn: `একটি ত্রিভুজের ভূমি ${b} সেমি ও উচ্চতা ${h} সেমি। ক্ষেত্রফল কত?`,
          ans: (b * h) / 2, unit: ' cm²', wrong: [b * h, b + h, (b * h) / 4],
          x: {
            g: `ত্রিভুজের ভূমি b = ${b} cm, উচ্চতা h = ${h} cm (শীর্ষ থেকে ভূমির উপর লম্ব)।`,
            f: 'ত্রিভুজের ক্ষেত্রফল।',
            r: `একই ভূমি ও উচ্চতার আয়তক্ষেত্র (${b} × ${h}) কে কর্ণ বরাবর কাটলে দুটো সমান ত্রিভুজ হয় — তাই ত্রিভুজ = আয়তের অর্ধেক: Area = ½ × b × h।`,
            s: [`b × h = ${b} × ${h} = ${b * h}`, `অর্ধেক নিই: ${b * h} ÷ 2 = ${f((b * h) / 2)} cm²`],
            c: `উল্টো দিক থেকে: 2 × ${f((b * h) / 2)} ÷ ${b} = ${h} = উচ্চতা ✓`,
            m: `½ ভুলে ${b * h} লেখা — সেটা পুরো আয়তের ক্ষেত্রফল, ত্রিভুজ তার অর্ধেক।`,
          },
          steps: ['ক্ষেত্রফল = ½ × ভূমি × উচ্চতা', `= ½ × ${b} × ${h}`, `= ${f((b * h) / 2)} বর্গ সেমি`],
          trick: '½ × b × h: জোড় সংখ্যাটা আগে অর্ধেক করো, তারপর গুণ — ½ ভুললে ঠিক দ্বিগুণ অপশনটা ফাঁদ।', fig: F2.triBH(b, h, { ab: `${b}`, alt: `${h}`, inn: '?' }),
        });
      }
      if (mode === 'heron') {
        const [a, b, c, A] = pick(HERON), k = ri(1, 3), [x, y, z] = [a, b, c].map((v) => v * k), s = (x + y + z) / 2;
        return mk({
          en: `Find the area of a triangle whose sides are ${x} cm, ${y} cm and ${z} cm.`, bn: `একটি ত্রিভুজের বাহু ${x} সেমি, ${y} সেমি ও ${z} সেমি। এর ক্ষেত্রফল কত?`,
          ans: A * k * k, unit: ' cm²', wrong: [A * k, 2 * A * k * k, s * k],
          x: {
            g: `ত্রিভুজের তিন বাহু a = ${x}, b = ${y}, c = ${z} cm; উচ্চতা দেওয়া নেই।`,
            f: 'ত্রিভুজের ক্ষেত্রফল।',
            r: 'উচ্চতা জানা না থাকলে শুধু তিন বাহু দিয়ে Heron-এর সূত্র: Area = √[s(s − a)(s − b)(s − c)], যেখানে s = অর্ধ-পরিসীমা = (a + b + c)/2।',
            s: [`s = (${x} + ${y} + ${z}) ÷ 2 = ${x + y + z} ÷ 2 = ${s}`, `s − a = ${s} − ${x} = ${s - x}, s − b = ${s} − ${y} = ${s - y}, s − c = ${s} − ${z} = ${s - z}`, `গুণফল = ${s} × ${s - x} × ${s - y} × ${s - z} = ${A * A * k ** 4}`, `Area = √${A * A * k ** 4} = ${A * k * k} cm² (কারণ ${A * k * k}² = ${A * A * k ** 4})`],
            c: k > 1 ? `সব বাহু ${k} দিয়ে ভাগ করলে ${a}-${b}-${c} ত্রিভুজ, যার ক্ষেত্রফল ${A}; বাহু ${k} গুণ হলে ক্ষেত্রফল ${k}² = ${k * k} গুণ: ${A} × ${k * k} = ${A * k * k} ✓` : `${a}-${b}-${c} একটি পরিচিত ত্রিভুজ, যার ক্ষেত্রফল ${A} ✓`,
            m: `s-কে ক্ষেত্রফল ভাবা বা বর্গমূল নিতে ভুলে যাওয়া; আর বাহু ${k} গুণ হলে ক্ষেত্রফল ${k} গুণ (${A * k}) ধরা — আসলে ${k}² গুণ হয়।`,
          },
          steps: [`s = (${x} + ${y} + ${z})/2 = ${s}`, `s − a = ${s - x}, s − b = ${s - y}, s − c = ${s - z}`, `ক্ষেত্রফল = √(${s} × ${s - x} × ${s - y} × ${s - z})`, `= √${A * A * k ** 4} = ${A * k * k} বর্গ সেমি`],
          trick: 'বাহুগুলোর HCF k বের করো: মৌলিক ত্রিভুজের (13-14-15 = 84, 5-5-6 = 12…) ক্ষেত্রফল × k²।', fig: F2.tri(triS(x, y, z), { ab: `${z}`, bc: `${x}`, ca: `${y}`, inn: '?', fill: true }),
        });
      }
      const a = 2 * ri(2, 15), k = (a * a) / 4;
      return mkS({
        en: `Find the area of an equilateral triangle of side ${a} cm.`, bn: `${a} সেমি বাহুবিশিষ্ট সমবাহু ত্রিভুজের ক্ষেত্রফল কত?`,
        ans: r3(k, ' cm²'), wrong: [r3(k / 2, ' cm²'), r3(2 * k, ' cm²'), `${f(k)} cm²`, r3(a, ' cm²'), r3(k + 1, ' cm²')],
        x: {
          g: `সমবাহু ত্রিভুজ, প্রতিটি বাহু a = ${a} cm।`,
          f: 'ক্ষেত্রফল (√3 রেখে, দশমিক নয়)।',
          r: 'সমবাহু ত্রিভুজের উচ্চতা = √(a² − (a/2)²) = (√3/2)a। তাই ক্ষেত্রফল = ½ × a × (√3/2)a = (√3/4)a²।',
          s: [`a² = ${a} × ${a} = ${a * a}`, `a² ÷ 4 = ${a * a} ÷ 4 = ${f(k)}`, `ক্ষেত্রফল = ${f(k)} × √3 = ${r3(k, '')} cm²`],
          c: `≈ ${f(k)} × 1.732 = ${f(k * 1.732)}; আর একই ভূমির ${a} × ${a} বর্গের (${a * a}) অর্ধেকেরও কম — যুক্তিসঙ্গত ✓`,
          m: `4 দিয়ে ভাগ না করে বা 2 দিয়ে ভাগ করে ${r3(2 * k, '')} লেখা; অথবা √3 বাদ দিয়ে শুধু ${f(k)} লেখা।`,
        },
        steps: ['সমবাহু ত্রিভুজের ক্ষেত্রফল = (√3/4) × বাহু²', `= (√3/4) × ${a * a}`, `= ${r3(k, ' বর্গ সেমি')}`],
        trick: '(√3/4)a²: a² ÷ 4 করে √3 বসাও — a = 2k হলে উত্তর k²√3।', fig: F2.tri(triS(a, a, a), { ab: `${a}`, tk: [[0, 1, 1], [1, 2, 1], [2, 0, 1]], inn: '?', fill: true }),
      });
    },
  },
  {
    id: 'quad', lvl: 1, bn: 'সামান্তরিক ও রম্বস',
    gen() {
      const mode = pick(['para', 'rhA', 'rhS']);
      if (mode === 'para') {
        const b = ri(5, 40), h = ri(3, 25);
        return mk({
          en: `Find the area of a parallelogram with base ${b} cm and corresponding height ${h} cm.`, bn: `একটি সামান্তরিকের ভূমি ${b} সেমি এবং সংশ্লিষ্ট উচ্চতা ${h} সেমি। ক্ষেত্রফল কত?`,
          ans: b * h, unit: ' cm²', wrong: [(b * h) / 2, 2 * (b + h), b * h + h],
          x: {
            g: `সামান্তরিকের ভূমি = ${b} cm, ওই ভূমির উপর লম্ব উচ্চতা = ${h} cm।`,
            f: 'সামান্তরিকের ক্ষেত্রফল।',
            r: 'সামান্তরিকের একপাশ থেকে একটা ত্রিভুজ কেটে অন্য পাশে বসালে সেটা ঠিক একই ভূমি ও উচ্চতার আয়তক্ষেত্র হয়ে যায়। তাই Area = base × height (এখানে ½ নেই)।',
            s: [`ক্ষেত্রফল = ${b} × ${h}`, `= ${b * h} cm²`],
            c: `${b * h} ÷ ${b} = ${h} = উচ্চতা ✓`,
            m: `ত্রিভুজের মতো ½ বসিয়ে ${f((b * h) / 2)} লেখা — সামান্তরিক আসলে দুটো ত্রিভুজ মিলে, তাই পুরো b × h।`,
          },
          steps: ['সামান্তরিকের ক্ষেত্রফল = ভূমি × উচ্চতা', `= ${b} × ${h}`, `= ${b * h} বর্গ সেমি`],
          trick: 'সামান্তরিকে ½ নেই — ত্রিভুজের সঙ্গে গুলিয়ো না।', fig: F2.par(b, h, { bl: `${b}`, hl: `${h}`, inn: '?' }),
        });
      }
      if (mode === 'rhA') {
        const d1 = 2 * ri(3, 20), d2 = ri(4, 40);
        return mk({
          en: `The diagonals of a rhombus are ${d1} cm and ${d2} cm. Find its area.`, bn: `একটি রম্বসের কর্ণ দুটি ${d1} সেমি ও ${d2} সেমি। ক্ষেত্রফল কত?`,
          ans: (d1 * d2) / 2, unit: ' cm²', wrong: [d1 * d2, (d1 * d2) / 4, d1 + d2],
          x: {
            g: `রম্বসের দুই কর্ণ d₁ = ${d1} cm, d₂ = ${d2} cm।`,
            f: 'রম্বসের ক্ষেত্রফল।',
            r: 'রম্বসের কর্ণ দুটো পরস্পরকে লম্বভাবে কাটে। রম্বসকে ঘিরে d₁ × d₂ মাপের একটা আয়ত আঁকলে রম্বস ঠিক তার অর্ধেক জায়গা নেয়। তাই Area = ½ × d₁ × d₂।',
            s: [`d₁ × d₂ = ${d1} × ${d2} = ${d1 * d2}`, `অর্ধেক: ${d1 * d2} ÷ 2 = ${(d1 * d2) / 2} cm²`],
            c: `চারটে সমকোণী ত্রিভুজ, প্রতিটি ½ × ${d1 / 2} × ${f(d2 / 2)} = ${f((d1 * d2) / 8)}; চার গুণ = ${(d1 * d2) / 2} ✓`,
            m: `½ ভুলে ${d1 * d2} লেখা — সেটা ঘিরে রাখা আয়তের ক্ষেত্রফল।`,
          },
          steps: ['রম্বসের ক্ষেত্রফল = ½ × কর্ণ₁ × কর্ণ₂', `= ½ × ${d1} × ${d2}`, `= ${(d1 * d2) / 2} বর্গ সেমি`],
          trick: '½ d₁d₂: জোড় কর্ণটা অর্ধেক করে অন্যটা দিয়ে গুণ।', fig: F2.rhom(d1, d2, { l1: `d₁ = ${d1}`, l2: `d₂ = ${d2}`, inn: '?', fill: true }),
        });
      }
      const [p, q, c] = pick(TRIP.slice(0, 4)), k = ri(1, 3), d1 = 2 * p * k, d2 = 2 * q * k, s = c * k, per = Math.random() < 0.5;
      return mk({
        en: `The diagonals of a rhombus are ${d1} cm and ${d2} cm. Find its ${per ? 'perimeter' : 'side'}.`, bn: `একটি রম্বসের কর্ণ দুটি ${d1} সেমি ও ${d2} সেমি। এর ${per ? 'পরিসীমা' : 'বাহুর দৈর্ঘ্য'} কত?`,
        ans: per ? 4 * s : s, unit: ' cm', wrong: per ? [2 * (d1 + d2), 8 * s, 4 * (p + q) * k] : [2 * s, (d1 + d2) / 2, (p + q) * k],
        x: {
          g: `রম্বসের দুই কর্ণ ${d1} cm ও ${d2} cm।`,
          f: per ? 'রম্বসের পরিসীমা (চার বাহুর যোগফল)।' : 'রম্বসের এক বাহুর দৈর্ঘ্য।',
          r: 'রম্বসের কর্ণ দুটো পরস্পরকে সমকোণে সমান দুই ভাগে কাটে। ফলে অর্ধ-কর্ণ দুটো আর এক বাহু মিলে একটা সমকোণী ত্রিভুজ হয়, যেখানে বাহু = অতিভুজ: side = √[(d₁/2)² + (d₂/2)²]।',
          s: [`অর্ধ-কর্ণ: ${d1} ÷ 2 = ${d1 / 2}, ${d2} ÷ 2 = ${d2 / 2}`, `বর্গ: ${d1 / 2}² = ${(d1 / 2) ** 2}, ${d2 / 2}² = ${(d2 / 2) ** 2}; যোগ = ${(d1 / 2) ** 2 + (d2 / 2) ** 2}`, `বাহু = √${(d1 / 2) ** 2 + (d2 / 2) ** 2} = ${s} cm`, ...(per ? [`রম্বসের চার বাহু সমান, তাই পরিসীমা = 4 × ${s} = ${4 * s} cm`] : [])],
          c: `${d1 / 2}-${d2 / 2}-${s} হলো ${p}-${q}-${c} ত্রয়ীর ${k} গুণ ✓`,
          m: `পুরো কর্ণ ${d1} ও ${d2} দিয়ে পিথাগোরাস করা (তাহলে দ্বিগুণ ${2 * s} আসে) — কর্ণ অর্ধেক না করলেই এই ভুল।`,
        },
        steps: ['রম্বসের কর্ণ পরস্পরকে লম্বভাবে সমদ্বিখণ্ডিত করে', `অর্ধ-কর্ণ = ${d1 / 2} ও ${d2 / 2}`, `বাহু = √(${(d1 / 2) ** 2} + ${(d2 / 2) ** 2}) = ${s} সেমি`, ...(per ? [`পরিসীমা = 4 × ${s} = ${4 * s} সেমি`] : [])],
        trick: 'অর্ধ-কর্ণ দুটো ত্রয়ীর অংশ কিনা দেখো (6, 8 → 10); পরিসীমা = 2√(d₁² + d₂²)।', fig: F2.rhom(d1, d2, { l1: `d₁ = ${d1}`, l2: `d₂ = ${d2}`, side: '?' }),
      });
    },
  },
  {
    id: 'circle', lvl: 1, bn: 'বৃত্তের ক্ষেত্রফল ও পরিধি',
    gen() {
      const k = ri(1, 15), r = 7 * k, mode = pick(['area', 'circ', 'c2a', 'a2c']);
      if (mode === 'area' || mode === 'circ') {
        const dia = Math.random() < 0.4, A = mode === 'area';
        return mk({
          en: `Find the ${A ? 'area' : 'circumference'} of a circle of ${dia ? 'diameter ' + 2 * r : 'radius ' + r} cm. (π = 22/7)`,
          bn: `${dia ? 'ব্যাস ' + 2 * r : 'ব্যাসার্ধ ' + r} সেমি এমন বৃত্তের ${A ? 'ক্ষেত্রফল' : 'পরিধি'} কত? (π = 22/7)`,
          ans: A ? 154 * k * k : 44 * k, unit: A ? ' cm²' : ' cm', wrong: A ? [44 * k, 4 * 154 * k * k, 77 * k * k] : [22 * k, 88 * k, 154 * k * k],
          x: {
            g: dia ? `বৃত্তের ব্যাস = ${2 * r} cm, π = 22/7।` : `বৃত্তের ব্যাসার্ধ r = ${r} cm, π = 22/7।`,
            f: A ? 'বৃত্তের ক্ষেত্রফল (ভেতরের জায়গা)।' : 'বৃত্তের পরিধি (চারদিকের বাঁকা সীমানার দৈর্ঘ্য)।',
            r: A ? 'Area = πr²। বৃত্তকে অনেক সরু টুকরো করে উল্টেপাল্টে সাজালে প্রায় একটা আয়ত হয় যার দৈর্ঘ্য πr (অর্ধ-পরিধি) আর প্রস্থ r — তাই ক্ষেত্রফল πr × r = πr²।' : 'Circumference = 2πr = πd। যেকোনো বৃত্তে পরিধি ÷ ব্যাস সবসময় একই সংখ্যা π ≈ 22/7, তাই পরিধি = π × ব্যাস = 2πr।',
            s: [...(dia ? [`ব্যাসার্ধ = ব্যাস ÷ 2 = ${2 * r} ÷ 2 = ${r} cm`] : []), A ? `πr² = 22/7 × ${r} × ${r}` : `2πr = 2 × 22/7 × ${r}`, A ? `${r} ÷ 7 = ${k}, তাই = 22 × ${k} × ${r} = ${154 * k * k}` : `${r} ÷ 7 = ${k}, তাই = 2 × 22 × ${k} = ${44 * k}`, A ? `ক্ষেত্রফল = ${154 * k * k} cm²` : `পরিধি = ${44 * k} cm`],
            c: A ? `r = 7 হলে ক্ষেত্রফল 154; এখানে r = 7 × ${k}, তাই 154 × ${k}² = ${154 * k * k} ✓` : `r = 7 হলে পরিধি 44; এখানে r = 7 × ${k}, তাই 44 × ${k} = ${44 * k} ✓`,
            m: A ? (dia ? `ব্যাস ${2 * r}-কেই r ধরে 4 গুণ বড় ${616 * k * k} পাওয়া।` : `ক্ষেত্রফলের বদলে পরিধি ${44 * k} লেখা, বা ½ লাগিয়ে ${77 * k * k} লেখা।`) : (dia ? `ব্যাসকে r ধরে 2π × ${2 * r} = ${88 * k} লেখা।` : `2 ভুলে πr = ${22 * k} লেখা — সেটা অর্ধেক পরিধি।`),
          },
          steps: [...(dia ? [`ব্যাসার্ধ = ${2 * r}/2 = ${r} সেমি`] : []), A ? 'ক্ষেত্রফল = πr²' : 'পরিধি = 2πr', A ? `= 22/7 × ${r} × ${r}` : `= 2 × 22/7 × ${r}`, A ? `= ${154 * k * k} বর্গ সেমি` : `= ${44 * k} সেমি`],
          trick: dia ? 'ব্যাস দেওয়া থাকলে আগে অর্ধেক করো।' : 'r = 7 হলে ক্ষেত্রফল 154, পরিধি 44 — বাকিগুলো এর গুণিতক।', fig: F2.circ(r, { [dia ? 'dia' : 'rl']: `${dia ? 2 * r : r}`, inn: A ? 'A = ?' : 'C = ?', fill: A }),
        });
      }
      if (mode === 'c2a') return mk({
        en: `The circumference of a circle is ${44 * k} cm. Find its area. (π = 22/7)`, bn: `একটি বৃত্তের পরিধি ${44 * k} সেমি। এর ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 154 * k * k, unit: ' cm²', wrong: [616 * k * k, 44 * k * k, 77 * k * k],
        x: {
          g: `বৃত্তের পরিধি = ${44 * k} cm, π = 22/7।`,
          f: 'বৃত্তের ক্ষেত্রফল।',
          r: 'ক্ষেত্রফল πr² বের করতে r লাগবে। পরিধি = 2πr জানা আছে, তাই সেখান থেকে উল্টো করে r বের করব: r = পরিধি ÷ (2π) = পরিধি × 7/44।',
          s: [`2 × 22/7 × r = ${44 * k} → 44r/7 = ${44 * k}`, `r = ${44 * k} × 7 ÷ 44 = ${k} × 7 = ${r} cm`, `ক্ষেত্রফল = 22/7 × ${r} × ${r} = 22 × ${k} × ${r} = ${154 * k * k} cm²`],
          c: `r = ${r} হলে পরিধি 2 × 22/7 × ${r} = ${44 * k} ✓`,
          m: `পরিধি থেকে r না বের করে ব্যাস ${2 * r}-কে r ধরে ${616 * k * k} লেখা।`,
        },
        steps: ['2πr = পরিধি', `r = ${44 * k} × 7/44 = ${r} সেমি`, `ক্ষেত্রফল = 22/7 × ${r}²`, `= ${154 * k * k} বর্গ সেমি`],
        trick: 'r = C ÷ 44 × 7; তারপর A = 154 × (r/7)² — r = 7k হলে A = 154k²।', fig: F2.circ(r, { rl: 'r', below: `C = ${44 * k}`, inn: 'A = ?', fill: true }),
      });
      return mk({
        en: `The area of a circular plot is ${154 * k * k} m². Find its circumference. (π = 22/7)`, bn: `একটি বৃত্তাকার জমির ক্ষেত্রফল ${154 * k * k} বর্গমিটার। পরিধি কত? (π = 22/7)`,
        ans: 44 * k, unit: ' m', wrong: [22 * k, 88 * k, 7 * k],
        x: {
          g: `বৃত্তাকার জমির ক্ষেত্রফল = ${154 * k * k} m², π = 22/7।`,
          f: 'পরিধি, অর্থাৎ জমির চারদিকের বাঁকা সীমানা।',
          r: 'পরিধি 2πr বের করতে r লাগবে। ক্ষেত্রফল = πr² থেকে r² = ক্ষেত্রফল × 7/22, তারপর বর্গমূল।',
          s: [`r² = ${154 * k * k} × 7 ÷ 22 = ${7 * k * k} × 7 = ${49 * k * k}`, `r = √${49 * k * k} = ${r} m`, `পরিধি = 2 × 22/7 × ${r} = 44 × ${k} = ${44 * k} m`],
          c: `r = ${r} হলে ক্ষেত্রফল 22/7 × ${r * r} = ${154 * k * k} ✓`,
          m: `r = ${r} পেয়েই সেটাকে উত্তর ভাবা, বা 2 ভুলে πr = ${22 * k} লেখা।`,
        },
        steps: [`r² = ${154 * k * k} × 7/22 = ${49 * k * k}`, `r = ${r} মিটার`, `পরিধি = 2 × 22/7 × ${r}`, `= ${44 * k} মিটার`],
        trick: 'A ÷ 154 = k² → k; পরিধি = 44k।', fig: F2.circ(r, { rl: 'r', inn: `A = ${154 * k * k}`, below: 'C = ?', fill: true }),
      });
    },
  },
  {
    id: 'trap', lvl: 2, bn: 'ট্রাপিজিয়াম',
    gen() {
      const a = ri(6, 40), b = ri(4, 40), h = 2 * ri(2, 15), A = ((a + b) * h) / 2;
      if (a === b) return this.gen();
      if (Math.random() < 0.5) return mk({
        en: `The parallel sides of a trapezium are ${a} cm and ${b} cm, and the distance between them is ${h} cm. Find its area.`,
        bn: `একটি ট্রাপিজিয়ামের সমান্তরাল বাহু ${a} সেমি ও ${b} সেমি এবং এদের মধ্যে দূরত্ব ${h} সেমি। ক্ষেত্রফল কত?`,
        ans: A, unit: ' cm²', wrong: [(a + b) * h, Math.abs(a - b) * h / 2 || A + h, (a * b * h) / 2 / Math.min(a, b)],
        steps: ['ক্ষেত্রফল = ½ × (সমান্তরাল বাহুর যোগফল) × উচ্চতা', `= ½ × (${a} + ${b}) × ${h}`, `= ½ × ${a + b} × ${h}`, `= ${A} বর্গ সেমি`],
        trick: 'সমান্তরাল বাহুর গড় × উচ্চতা: (a + b)/2 × h — জোড়টা আগে অর্ধেক।', fig: F2.trap(a, b, h, { al: `${a}`, bl: `${b}`, hl: `${h}`, inn: '?' }),
      });
      return mk({
        en: `The area of a trapezium is ${A} cm² and its parallel sides are ${a} cm and ${b} cm. Find the distance between the parallel sides.`,
        bn: `একটি ট্রাপিজিয়ামের ক্ষেত্রফল ${A} বর্গ সেমি এবং সমান্তরাল বাহু ${a} সেমি ও ${b} সেমি। সমান্তরাল বাহু দুটির মধ্যে দূরত্ব কত?`,
        ans: h, unit: ' cm', wrong: [h / 2, 2 * h, A / Math.max(a, b)],
        steps: ['উচ্চতা = 2 × ক্ষেত্রফল/(a + b)', `= 2 × ${A}/(${a} + ${b})`, `= ${2 * A}/${a + b}`, `= ${h} সেমি`],
        trick: 'h = 2A ÷ (a + b) — এক লাইনে।', fig: F2.trap(a, b, h, { al: `${a}`, bl: `${b}`, hl: '?', inn: `A = ${A}` }),
      });
    },
  },
  {
    id: 'ring', lvl: 2, bn: 'বলয় ও বৃত্তাকার পথ',
    gen() {
      if (Math.random() < 0.5) {
        let m, n;
        do { m = ri(2, 8); n = ri(1, 7); } while (n >= m);
        const R = 7 * m, r = 7 * n, A = 154 * (m * m - n * n);
        return mk({
          en: `Find the area of the ring between two concentric circles of radii ${R} cm and ${r} cm. (π = 22/7)`,
          bn: `${R} সেমি ও ${r} সেমি ব্যাসার্ধের দুটি এককেন্দ্রিক বৃত্তের মাঝের বলয়ের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: A, unit: ' cm²', wrong: [154 * (m - n) ** 2, 44 * (m - n) * 7, 154 * (m * m + n * n)],
          steps: ['বলয়ের ক্ষেত্রফল = π(R² − r²) = π(R + r)(R − r)', `= 22/7 × (${R} + ${r}) × (${R} − ${r})`, `= 22/7 × ${R + r} × ${R - r}`, `= ${A} বর্গ সেমি`],
          trick: 'π(R + r)(R − r): R = 7m, r = 7n হলে উত্তর 154(m² − n²) সরাসরি।', fig: F2.ring(R, r, { Rl: `${R}`, rl: `${r}`, inn: '?' }),
        });
      }
      let n, w, A;
      do { n = ri(1, 8); w = pick([3.5, 7, 10.5, 14]); A = PI * w * (14 * n + w); } while (!clean(A));
      const r = 7 * n, R = r + w;
      return mk({
        en: `A circular park of radius ${r} m has a path ${f(w)} m wide running around it on the outside. Find the area of the path. (π = 22/7)`,
        bn: `${r} মিটার ব্যাসার্ধের বৃত্তাকার পার্কের বাইরের দিকে চারপাশে ${f(w)} মিটার চওড়া পথ আছে। পথের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: A, unit: ' m²', wrong: [PI * w * w, 2 * PI * r * w, PI * R * R],
        steps: [`বাইরের ব্যাসার্ধ R = ${r} + ${f(w)} = ${f(R)} মিটার`, 'পথ = π(R + r)(R − r)', `= 22/7 × ${f(R + r)} × ${f(w)}`, `= ${f(A)} বর্গমিটার`],
        trick: 'পথ = π × w × (2r + w) — R − r = w, R + r = 2r + w।', fig: F2.ring(R, r, { rl: `${r}`, wl: f(w), inn: '?' }),
      });
    },
  },
  {
    id: 'path', lvl: 2, bn: 'আয়তাকার মাঠের চারপাশে/মাঝে রাস্তা',
    gen() {
      const l = ri(20, 90), b = ri(12, l - 4), w = pick([1, 1.5, 2, 2.5, 3, 4, 5]), mode = pick(['out', 'in', 'cross', 'pct']);
      if (mode === 'pct') {
        const L = 10 * ri(3, 10), B = 10 * ri(2, L / 10 - 1 || 2), W = pick([1, 2, 2.5, 5]), Ap = L * B - (L - 2 * W) * (B - 2 * W), P = (Ap / (L * B)) * 100;
        if (!clean(P) || B >= L) return this.gen();
        return mk({
          en: `A rectangular lawn measures ${L} m by ${B} m. A ${f(W)} m wide path is built all around the inside of the lawn. What percentage of the lawn's area is occupied by the path?`,
          bn: `একটি আয়তাকার লনের মাপ ${L} মি × ${B} মি। লনের ভিতরে চারপাশে ${f(W)} মিটার চওড়া রাস্তা বানানো হলো। লনের কত শতাংশ জায়গা রাস্তা নিয়েছে?`,
          ans: P, unit: '%', wrong: [100 - P, (2 * W * (L + B) * 100) / (L * B), P / 2],
          steps: [`ভিতরের অংশ = ${f(L - 2 * W)} × ${f(B - 2 * W)} = ${f((L - 2 * W) * (B - 2 * W))}`, `রাস্তা = ${L * B} − ${f((L - 2 * W) * (B - 2 * W))} = ${f(Ap)} বর্গমিটার`, `শতাংশ = ${f(Ap)}/${L * B} × 100`, `= ${f(P)}%`],
          trick: 'ভিতরের রাস্তা = 2w(L + B − 2w) এক লাইনে; তারপর ÷ LB × 100।', fig: F2.road(L, B, W, 'in', { ll: `${L}`, bl: `${B}`, wl: f(W), inn: '?%' }),
        });
      }
      const rate = Math.random() < 0.4 ? pick([2, 5, 10, 12, 15, 20, 25]) : 0;
      let A, steps, wrong;
      if (mode === 'out') {
        A = (l + 2 * w) * (b + 2 * w) - l * b;
        steps = [`বাইরের দৈর্ঘ্য = ${l} + 2 × ${f(w)} = ${f(l + 2 * w)}, প্রস্থ = ${f(b + 2 * w)}`, `রাস্তা = ${f(l + 2 * w)} × ${f(b + 2 * w)} − ${l} × ${b}`, `= ${f((l + 2 * w) * (b + 2 * w))} − ${l * b} = ${f(A)} বর্গমিটার`];
        wrong = [(l + w) * (b + w) - l * b, 2 * w * (l + b), (l + 2 * w) * (b + 2 * w)];
      } else if (mode === 'in') {
        A = l * b - (l - 2 * w) * (b - 2 * w);
        steps = [`ভিতরের দৈর্ঘ্য = ${l} − 2 × ${f(w)} = ${f(l - 2 * w)}, প্রস্থ = ${f(b - 2 * w)}`, `রাস্তা = ${l} × ${b} − ${f(l - 2 * w)} × ${f(b - 2 * w)}`, `= ${l * b} − ${f((l - 2 * w) * (b - 2 * w))} = ${f(A)} বর্গমিটার`];
        wrong = [l * b - (l - w) * (b - w), 2 * w * (l + b), (l - 2 * w) * (b - 2 * w)];
      } else {
        A = w * (l + b) - w * w;
        steps = [`দৈর্ঘ্য বরাবর রাস্তা = ${l} × ${f(w)} = ${f(l * w)}`, `প্রস্থ বরাবর রাস্তা = ${b} × ${f(w)} = ${f(b * w)}`, `মাঝের বর্গ দুবার গোনা হয়েছে: ${f(w)}² = ${f(w * w)} বাদ`, `= ${f(l * w + b * w)} − ${f(w * w)} = ${f(A)} বর্গমিটার`];
        wrong = [w * (l + b), w * (l + b) + w * w, 2 * w * (l + b)];
      }
      const desc = { out: [`A path ${f(w)} m wide runs all around outside`, `বাইরের দিকে চারপাশে ${f(w)} মিটার চওড়া একটি রাস্তা আছে`], in: [`A path ${f(w)} m wide runs all around inside`, `ভিতরের দিকে চারপাশে ${f(w)} মিটার চওড়া একটি রাস্তা আছে`], cross: [`Two roads, each ${f(w)} m wide, cross each other at the centre, parallel to the sides of`, `মাঝখান দিয়ে বাহুগুলোর সমান্তরাল ${f(w)} মিটার চওড়া দুটি রাস্তা পরস্পরকে ছেদ করেছে`] }[mode];
      const en = `${desc[0]} a rectangular garden ${l} m × ${b} m. Find the ${rate ? `cost of gravelling the ${mode === 'cross' ? 'roads' : 'path'} at ₹${rate} per m²` : `area of the ${mode === 'cross' ? 'roads' : 'path'}`}.`;
      const bn = `${l} মি × ${b} মি আয়তাকার বাগানের ${desc[1]}। ${rate ? `প্রতি বর্গমিটার ₹${rate} হারে রাস্তায় খোয়া বিছানোর খরচ কত` : 'রাস্তার ক্ষেত্রফল কত'}?`;
      if (rate) return mk({ en, bn, ans: A * rate, pre: '₹', wrong: wrong.map((x) => x * rate), steps: [...steps, `খরচ = ${f(A)} × ${rate} = ₹${f(A * rate)}`], trick: mode === 'cross' ? 'আড়াআড়ি রাস্তা = w(l + b − w); তারপর × হার।' : mode === 'out' ? 'বাইরের রাস্তা = 2w(l + b + 2w); তারপর × হার।' : 'ভিতরের রাস্তা = 2w(l + b − 2w); তারপর × হার।', fig: F2.road(l, b, w, mode, { ll: `${l}`, bl: `${b}`, wl: f(w) }) });
      return mk({ en, bn, ans: A, unit: ' m²', wrong, steps, trick: mode === 'cross' ? 'আড়াআড়ি = w(l + b − w) — মোড়ের বর্গ একবারই গোনো।' : mode === 'out' ? 'বাইরের রাস্তা = 2w(l + b + 2w) — দুই আয়তক্ষেত্র গুণ না করে এক লাইনে।' : 'ভিতরের রাস্তা = 2w(l + b − 2w) — এক লাইনে।', fig: F2.road(l, b, w, mode, { ll: `${l}`, bl: `${b}`, wl: f(w) }) });
    },
  },
  {
    id: 'cost', lvl: 2, bn: 'বেড়া ও মেঝের খরচ',
    gen() {
      const mode = pick(['fence', 'floor', 'cfence', 'carpet']);
      if (mode === 'fence') {
        const l = ri(10, 80), b = ri(6, l), rate = pick([5, 8, 10, 12, 15, 20, 25, 30]), P = 2 * (l + b);
        return mk({
          en: `Find the cost of fencing a rectangular field ${l} m × ${b} m at ₹${rate} per metre.`, bn: `${l} মি × ${b} মি আয়তাকার মাঠে প্রতি মিটার ₹${rate} হারে বেড়া দিতে কত খরচ?`,
          ans: P * rate, pre: '₹', wrong: [l * b * rate, (l + b) * rate, 4 * l * rate],
          steps: ['বেড়ার দৈর্ঘ্য = পরিসীমা', `= 2(${l} + ${b}) = ${P} মিটার`, `খরচ = ${P} × ${rate}`, `= ₹${f(P * rate)}`],
          trick: 'খরচ = 2(l + b) × হার; হার "প্রতি মিটার" মানেই পরিসীমা।', fig: F2.rect(l, b, { bl: `${l}`, sl: `${b}`, fence: true, inn: `₹${rate}/m` }),
        });
      }
      if (mode === 'floor') {
        const l = ri(4, 25), b = ri(3, l), rate = pick([20, 25, 40, 50, 60, 75, 80, 100]);
        return mk({
          en: `Find the cost of flooring a room ${l} m long and ${b} m wide at ₹${rate} per m².`, bn: `${l} মি দৈর্ঘ্য ও ${b} মি প্রস্থের ঘরের মেঝে প্রতি বর্গমিটার ₹${rate} হারে বাঁধাতে কত খরচ?`,
          ans: l * b * rate, pre: '₹', wrong: [2 * (l + b) * rate, (l + b) * rate, l * b * rate / 2],
          steps: ['মেঝের ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ', `= ${l} × ${b} = ${l * b} বর্গমিটার`, `খরচ = ${l * b} × ${rate}`, `= ₹${f(l * b * rate)}`],
          trick: 'খরচ = l × b × হার; হার "প্রতি m²" মানেই ক্ষেত্রফল।', fig: F2.rect(l, b, { bl: `${l}`, sl: `${b}`, fill: true, inn: `₹${rate}/m²` }),
        });
      }
      if (mode === 'cfence') {
        const k = ri(1, 8), rate = pick([5, 10, 12, 15, 20, 25]);
        return mk({
          en: `Find the cost of fencing a circular field of radius ${7 * k} m at ₹${rate} per metre. (π = 22/7)`, bn: `${7 * k} মিটার ব্যাসার্ধের বৃত্তাকার মাঠে প্রতি মিটার ₹${rate} হারে বেড়া দিতে কত খরচ? (π = 22/7)`,
          ans: 44 * k * rate, pre: '₹', wrong: [154 * k * k * rate, 22 * k * rate, 88 * k * rate],
          steps: ['বেড়ার দৈর্ঘ্য = পরিধি = 2πr', `= 2 × 22/7 × ${7 * k} = ${44 * k} মিটার`, `খরচ = ${44 * k} × ${rate}`, `= ₹${f(44 * k * rate)}`],
          trick: 'খরচ = 44k × হার (r = 7k) — পরিধি মুখে।', fig: F2.circ(7 * k, { rl: `${7 * k}`, fence: true, inn: `₹${rate}/m` }),
        });
      }
      const w = pick([0.5, 0.75, 1, 1.25, 1.5, 2]), l = ri(4, 20), b = ri(3, l), len = (l * b) / w;
      if (!clean(len)) return this.gen();
      const rate = pick([10, 20, 25, 40, 50]);
      return mk({
        en: `How many metres of carpet ${f(w)} m wide will be needed to cover the floor of a room ${l} m × ${b} m? Find the cost at ₹${rate} per metre.`,
        bn: `${l} মি × ${b} মি ঘরের মেঝে ঢাকতে ${f(w)} মিটার চওড়া কার্পেট কত মিটার লাগবে? প্রতি মিটার ₹${rate} হলে খরচ কত?`,
        ans: len * rate, pre: '₹', wrong: [l * b * rate, len * rate * w * w || len * rate + rate, (l * b * rate) / (w * 2)],
        steps: [`মেঝের ক্ষেত্রফল = ${l} × ${b} = ${l * b} বর্গমিটার`, `কার্পেটের দৈর্ঘ্য = ক্ষেত্রফল ÷ চওড়া = ${l * b} ÷ ${f(w)} = ${f(len)} মিটার`, `খরচ = ${f(len)} × ${rate}`, `= ₹${f(len * rate)}`],
        trick: 'খরচ = (l × b ÷ চওড়া) × হার — কার্পেটের হার দৈর্ঘ্যে।', fig: F2.rect(l, b, { bl: `${l}`, sl: `${b}`, strips: Math.min(8, Math.max(2, Math.round(b / w))), inn: `w = ${f(w)}` }),
      });
    },
  },
  {
    id: 'pct', lvl: 3, bn: 'বাহু বদলালে ক্ষেত্রফলের % পরিবর্তন',
    gen() {
      const mode = pick(['rect', 'sq', 'circ']);
      const lbl = (v) => (v > 0 ? `${f(v)}% increase` : `${f(-v)}% decrease`);
      let x, y, net, en, bn, steps, wrong, fig;
      if (mode === 'rect') {
        do { x = 5 * ri(1, 10); y = 5 * ri(1, 10); } while (x === y || x - y - (x * y) / 100 === 0);
        const yi = Math.random() < 0.35; // both increase sometimes
        const Y = yi ? y : -y;
        net = x + Y + (x * Y) / 100;
        en = `The length of a rectangle is increased by ${x}% and its breadth is ${yi ? 'increased' : 'decreased'} by ${y}%. Find the percentage change in its area.`;
        bn = `একটি আয়তক্ষেত্রের দৈর্ঘ্য ${x}% বাড়ানো হলো এবং প্রস্থ ${y}% ${yi ? 'বাড়ানো' : 'কমানো'} হলো। ক্ষেত্রফলে শতকরা কত পরিবর্তন হবে?`;
        steps = ['নিট পরিবর্তন = a + b + ab/100', `= ${x} + (${f(Y)}) + (${x} × ${f(Y)})/100`, `= ${f(x + Y)} + (${f((x * Y) / 100)})`, `= ${f(net)}% (${net > 0 ? 'বৃদ্ধি' : 'হ্রাস'})`];
        wrong = [x + Y, x + Y - (x * Y) / 100, -net, x - Y];
        fig = F2.scaled('r', 1 + x / 100, 1 + Y / 100, { bl: `+${x}%`, sl: `${yi ? '+' : '−'}${y}%`, inn: '?' });
      } else {
        x = 5 * ri(1, 12);
        const inc = mode === 'sq' ? true : Math.random() < 0.5, X = inc ? x : -x;
        net = 2 * X + (X * X) / 100;
        const shape = mode === 'sq' ? ['each side of a square', 'একটি বর্গক্ষেত্রের প্রতিটি বাহু'] : ['the radius of a circle', 'একটি বৃত্তের ব্যাসার্ধ'];
        en = `If ${shape[0]} is ${inc ? 'increased' : 'decreased'} by ${x}%, find the percentage change in its area.`;
        bn = `${shape[1]} ${x}% ${inc ? 'বাড়ালে' : 'কমালে'} ক্ষেত্রফলে শতকরা কত পরিবর্তন হবে?`;
        steps = ['ক্ষেত্রফল ∝ (বাহু বা ব্যাসার্ধ)², তাই a = b = ' + f(X), `নিট = ${f(X)} + (${f(X)}) + (${f(X)} × ${f(X)})/100`, `= ${f(2 * X)} + ${f((X * X) / 100)}`, `= ${f(net)}% (${net > 0 ? 'বৃদ্ধি' : 'হ্রাস'})`];
        wrong = [X, 2 * X, -net, X * X / 100 + X];
        fig = F2.scaled(mode === 'sq' ? 's' : 'c', 1 + X / 100, 1 + X / 100, { bl: `${inc ? '+' : '−'}${x}%`, sl: `${inc ? '+' : '−'}${x}%`, inn: '?' });
      }
      const ans = lbl(net);
      return mkS({
        en, bn, ans, wrong: wrong.filter((v) => v !== 0 && v !== net).map(lbl).concat([lbl(net + 5), lbl(net - 1)]),
        steps,
        trick: 'a + b + ab/100 (কমলে ঋণাত্মক); বর্গ/বৃত্তে a = b। দ্রুত যাচাই: 100 ধরে নতুন মাপ গুণ করো।', fig: fig,
      });
    },
  },
  {
    id: 'sector', lvl: 3, bn: 'বৃত্তকলা (Sector) ও চাপ',
    gen() {
      let th, k, r, A, L;
      do { th = pick([30, 36, 45, 60, 72, 90, 120, 135, 150, 180, 210, 240, 270]); k = ri(1, 6); r = 7 * k; A = (th / 360) * PI * r * r; L = (th / 360) * 2 * PI * r; } while (!clean(A) || !clean(L));
      const mode = pick(['area', 'arc', 'per']);
      if (mode === 'area') return mk({
        en: `Find the area of a sector of a circle of radius ${r} cm with central angle ${th}°. (π = 22/7)`, bn: `${r} সেমি ব্যাসার্ধের বৃত্তের ${th}° কেন্দ্রস্থ কোণের বৃত্তকলার ক্ষেত্রফল কত? (π = 22/7)`,
        ans: A, unit: ' cm²', wrong: [L, PI * r * r, A * 2],
        steps: ['বৃত্তকলার ক্ষেত্রফল = (θ/360) × πr²', `= (${th}/360) × 22/7 × ${r} × ${r}`, `= ${f(th / 360)} × ${f(PI * r * r)}`, `= ${f(A)} বর্গ সেমি`],
        trick: `θ/360 সরল করো (${th}° = ${f(th / 360)} ভাগ): বৃত্তকলা = সেই ভাগ × πr²।`, fig: F2.sector(r, th, { rl: `${r}`, inn: '?' }),
      });
      if (mode === 'arc') return mk({
        en: `Find the length of the arc of a circle of radius ${r} cm that subtends an angle of ${th}° at the centre. (π = 22/7)`, bn: `${r} সেমি ব্যাসার্ধের বৃত্তের যে চাপ কেন্দ্রে ${th}° কোণ উৎপন্ন করে, তার দৈর্ঘ্য কত? (π = 22/7)`,
        ans: L, unit: ' cm', wrong: [L / 2, A, L + 2 * r],
        steps: ['চাপের দৈর্ঘ্য = (θ/360) × 2πr', `= (${th}/360) × 2 × 22/7 × ${r}`, `= ${f(th / 360)} × ${f(2 * PI * r)}`, `= ${f(L)} সেমি`],
        trick: 'চাপ = (θ/360) × 2πr; r = 7k হলে 2πr = 44k — শুধু ভগ্নাংশ দিয়ে গুণ।', fig: F2.sector(r, th, { rl: `${r}`, arc: true, top: 'arc = ?' }),
      });
      return mk({
        en: `Find the perimeter of a sector of a circle of radius ${r} cm with central angle ${th}°. (π = 22/7)`, bn: `${r} সেমি ব্যাসার্ধ ও ${th}° কেন্দ্রস্থ কোণের বৃত্তকলার পরিসীমা কত? (π = 22/7)`,
        ans: L + 2 * r, unit: ' cm', wrong: [L, L + r, A],
        steps: [`চাপ = (${th}/360) × 2 × 22/7 × ${r} = ${f(L)} সেমি`, 'পরিসীমা = চাপ + 2r', `= ${f(L)} + ${2 * r}`, `= ${f(L + 2 * r)} সেমি`],
        trick: 'পরিসীমা = চাপ + 2r — শুধু চাপ লেখা অপশনটাই ফাঁদ।', fig: F2.sector(r, th, { rl: `${r}`, per: true, top: 'P = ?' }),
      });
    },
  },
  {
    id: 'wire', lvl: 3, bn: 'তার বাঁকানো ও অন্তর্লিখিত বৃত্ত',
    gen() {
      const k = ri(1, 12), mode = pick(['c2s', 's2c', 'insc', 'c2r', 'ratio']);
      if (mode === 'ratio') {
        const L = pick([44, 88, 100, 132, 176, 200, 220]), nm = pick([['wire', 'তার'], ['fencing wire', 'বেড়ার তার'], ['rope', 'দড়ি']]);
        return mkS({
          en: `A ${nm[0]} of length ${L} m can enclose either a circle or a square. Find the ratio of the area of the circle to the area of the square. (π = 22/7)`,
          bn: `${L} মিটার লম্বা একটি ${nm[1]} দিয়ে হয় বৃত্ত নয়তো বর্গ ঘেরা যায়। বৃত্ত : বর্গের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: '14 : 11', wrong: ['11 : 14', '22 : 7', '4 : π', '7 : 11', '1 : 1'],
          steps: ['পরিধি = পরিসীমা = L', 'বৃত্ত: r = L/(2π) → ক্ষেত্রফল = L²/(4π); বর্গ: a = L/4 → ক্ষেত্রফল = L²/16', 'অনুপাত = (1/4π) : (1/16) = 4 : π = 4 × 7 : 22 = 14 : 11'],
          trick: 'একই পরিসীমায় বৃত্ত : বর্গ = 4 : π = 14 : 11 — L যাই হোক।', fig: F2.pair({ k: 'c', r: 2 / Math.PI, fill: true, inn: `${L}` }, { k: 's', a: 1, fill: true, inn: `${L}` }, { mid: ':' }),
        });
      }
      if (mode === 'c2s') return mk({
        en: `A wire in the form of a circle of radius ${7 * k} cm is reshaped into a square. Find the area of the square. (π = 22/7)`,
        bn: `${7 * k} সেমি ব্যাসার্ধের বৃত্তাকার একটি তারকে বাঁকিয়ে বর্গক্ষেত্র বানানো হলো। বর্গের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 121 * k * k, unit: ' cm²', wrong: [154 * k * k, 242 * k * k, 484 * k * k],
        steps: [`তারের দৈর্ঘ্য = 2πr = 2 × 22/7 × ${7 * k} = ${44 * k} সেমি`, `বর্গের বাহু = ${44 * k}/4 = ${11 * k} সেমি`, `ক্ষেত্রফল = ${11 * k}²`, `= ${121 * k * k} বর্গ সেমি`],
        trick: 'r = 7k হলে তার 44k → বর্গের বাহু 11k → ক্ষেত্রফল 121k² — সরাসরি।', fig: F2.pair({ k: 'c', r: 7 * k, lab: `${7 * k}` }, { k: 's', a: 11 * k, fill: true, inn: '?' }),
      });
      if (mode === 's2c') return mk({
        en: `A wire bent in the form of a square of side ${11 * k} cm is rebent into a circle. Find the area of the circle. (π = 22/7)`,
        bn: `${11 * k} সেমি বাহুর বর্গাকারে বাঁকানো একটি তারকে আবার বৃত্তাকার করা হলো। বৃত্তের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 154 * k * k, unit: ' cm²', wrong: [121 * k * k, 616 * k * k, 44 * k * k],
        steps: [`তারের দৈর্ঘ্য = 4 × ${11 * k} = ${44 * k} সেমি`, `2πr = ${44 * k} → r = ${44 * k} × 7/44 = ${7 * k} সেমি`, `ক্ষেত্রফল = 22/7 × ${7 * k}²`, `= ${154 * k * k} বর্গ সেমি`],
        trick: 'বাহু 11k হলে তার 44k → r = 7k → ক্ষেত্রফল 154k² — সরাসরি।', fig: F2.pair({ k: 's', a: 11 * k, lab: `${11 * k}` }, { k: 'c', r: 7 * k, fill: true, inn: '?' }),
      });
      if (mode === 'c2r') {
        const Lr = ri(11 * k + 1, 21 * k), Br = 22 * k - Lr;
        return mk({
          en: `A wire bent into a circle of radius ${7 * k} cm is rebent into a rectangle of length ${Lr} cm. Find the area of the rectangle. (π = 22/7)`,
          bn: `${7 * k} সেমি ব্যাসার্ধের বৃত্তাকার তারকে বাঁকিয়ে ${Lr} সেমি দৈর্ঘ্যের আয়তক্ষেত্র বানানো হলো। আয়তক্ষেত্রের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: Lr * Br, unit: ' cm²', wrong: [Lr * (44 * k - Lr), 154 * k * k, Lr * Br + Lr],
          steps: [`তারের দৈর্ঘ্য = 2πr = ${44 * k} সেমি = আয়তের পরিসীমা`, `l + b = ${22 * k} → b = ${22 * k} − ${Lr} = ${Br}`, `ক্ষেত্রফল = ${Lr} × ${Br} = ${Lr * Br} বর্গ সেমি`],
          trick: 'l + b = πr = 22k; b = 22k − l, তারপর l × b।', fig: F2.pair({ k: 'c', r: 7 * k, lab: `${7 * k}` }, { k: 'r', l: Lr, b: Br, lab: `${Lr}`, fill: true, inn: '?' }),
        });
      }
      const a = 14 * k, r = 7 * k;
      return mk({
        en: `The largest possible circle is cut out from a square sheet of side ${a} cm. Find the area of the remaining sheet. (π = 22/7)`,
        bn: `${a} সেমি বাহুর বর্গাকার পাত থেকে সবচেয়ে বড় বৃত্ত কেটে নেওয়া হলো। বাকি পাতের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 42 * k * k, unit: ' cm²', wrong: [154 * k * k, 196 * k * k, 84 * k * k],
        steps: [`বৃত্তের ব্যাস = বর্গের বাহু = ${a}, তাই r = ${r} সেমি`, `বর্গ = ${a}² = ${a * a}, বৃত্ত = 22/7 × ${r}² = ${154 * k * k}`, `বাকি = ${a * a} − ${154 * k * k}`, `= ${42 * k * k} বর্গ সেমি`],
        trick: 'বাকি = (3/14) × a² (π = 22/7) — a = 14k হলে 42k²।', fig: F2.sqcirc(a, 'in', { al: `${a}`, inn: '?' }),
      });
    },
  },
  {
    id: 'semi', lvl: 1, bn: 'অর্ধবৃত্ত ও পাদবৃত্ত (Quadrant)',
    gen() {
      const k = ri(1, 15), r = 7 * k, mode = pick(['sp', 'sa', 'qp', 'qa', 'rev']);
      if (mode === 'rev') return mk({
        en: `The perimeter of a semicircular plate is ${36 * k} cm. Find its area. (π = 22/7)`, bn: `একটি অর্ধবৃত্তাকার প্লেটের পরিসীমা ${36 * k} সেমি। এর ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 77 * k * k, unit: ' cm²', wrong: [154 * k * k, 99 * k * k, 38.5 * k * k],
        steps: ['পরিসীমা = πr + 2r = r(22/7 + 2) = 36r/7', `36r/7 = ${36 * k} → r = ${r}`, `ক্ষেত্রফল = ½ × 22/7 × ${r}² = ${77 * k * k} বর্গ সেমি`],
        trick: '36r/7 = P → r = 7P/36; তারপর ক্ষেত্রফল 77k²।', fig: F2.semi(r, false, { rl: 'r', top: `P = ${36 * k}`, inn: '?', per: true }),
      });
      const semi = mode[0] === 's', per = mode[1] === 'p';
      const ans = semi ? (per ? 36 * k : 77 * k * k) : per ? 25 * k : 38.5 * k * k;
      return mk({
        en: `Find the ${per ? 'perimeter' : 'area'} of a ${semi ? 'semicircle' : 'quadrant of a circle'} of radius ${r} cm. (π = 22/7)`,
        bn: `${r} সেমি ব্যাসার্ধের ${semi ? 'অর্ধবৃত্তের' : 'পাদবৃত্তের (বৃত্তের এক-চতুর্থাংশ)'} ${per ? 'পরিসীমা' : 'ক্ষেত্রফল'} কত? (π = 22/7)`,
        ans, unit: per ? ' cm' : ' cm²', wrong: per ? (semi ? [22 * k, 44 * k, 29 * k] : [11 * k, 18 * k, 36 * k]) : semi ? [154 * k * k, 38.5 * k * k, 36 * k * k] : [77 * k * k, 154 * k * k, 49 * k * k],
        steps: per
          ? [semi ? 'অর্ধবৃত্তের পরিসীমা = πr + 2r' : 'পাদবৃত্তের পরিসীমা = πr/2 + 2r', semi ? `= 22/7 × ${r} + ${2 * r}` : `= 11/7 × ${r} + ${2 * r}`, `= ${semi ? 22 * k : 11 * k} + ${2 * r} = ${ans} সেমি`]
          : [semi ? 'অর্ধবৃত্ত = πr²/2' : 'পাদবৃত্ত = πr²/4', `= ${semi ? '½' : '¼'} × 22/7 × ${r}²`, `= ${f(ans)} বর্গ সেমি`],
        trick: per ? (semi ? 'অর্ধবৃত্তের পরিসীমা = 36r/7 সরাসরি (r = 7k → 36k)।' : 'পাদবৃত্তের পরিসীমা = 25r/7 সরাসরি (r = 7k → 25k)।') : 'পুরো বৃত্ত 154k² হলে অর্ধেক 77k², চার ভাগের এক 38.5k²।', fig: F2.semi(r, !semi, { rl: `${r}`, per, inn: '?' }),
      });
    },
  },
  {
    id: 'cdiff', lvl: 1, bn: 'পরিধি ও ব্যাসের সম্পর্ক থেকে ব্যাসার্ধ',
    gen() {
      const k = ri(1, 20), mode = pick(['diff', 'sumd', 'diffr', 'eq']);
      if (mode === 'eq') {
        const m = ri(1, 12), askC = Math.random() < 0.5;
        return mk({
          en: `The area of a circle is numerically equal to ${m === 1 ? '' : m + ' times '}its circumference. Find its ${askC ? 'diameter' : 'radius'}.`,
          bn: `একটি বৃত্তের ক্ষেত্রফলের মান তার পরিধির মানের ${m === 1 ? 'সমান' : m + ' গুণ'}। এর ${askC ? 'ব্যাস' : 'ব্যাসার্ধ'} কত?`,
          ans: askC ? 4 * m : 2 * m, unit: ' units', wrong: askC ? [2 * m, m, 8 * m] : [m, 4 * m, m / 2],
          steps: [`πr² = ${m} × 2πr`, `r = 2 × ${m} = ${2 * m}`, askC ? `ব্যাস = ${4 * m} একক` : `= ${2 * m} একক`],
          trick: 'πr² = k × 2πr → r = 2k সরাসরি; ব্যাস = 4k।', fig: F2.circ(1, { [askC ? 'dia' : 'rl']: '?', inn: m === 1 ? 'A = C' : `A = ${m} × C` }),
        });
      }
      const Q = {
        diff: ['exceeds its diameter by', 'ব্যাসের চেয়ে', 'বেশি', 30, 'C − d = 2πr − 2r = (44/7 − 2)r = 30r/7'],
        sumd: ['plus its diameter is', 'ও ব্যাসের যোগফল', '', 58, 'C + d = 2πr + 2r = 58r/7'],
        diffr: ['exceeds its radius by', 'ব্যাসার্ধের চেয়ে', 'বেশি', 37, 'C − r = 2πr − r = 37r/7'],
      }[mode];
      const v = Q[3] * k;
      return mk({
        en: mode === 'sumd' ? `The circumference of a circle plus its diameter is ${v} cm. Find the radius. (π = 22/7)` : `The circumference of a circle ${Q[0]} ${v} cm. Find the radius. (π = 22/7)`,
        bn: mode === 'sumd' ? `একটি বৃত্তের পরিধি ও ব্যাসের যোগফল ${v} সেমি। ব্যাসার্ধ কত? (π = 22/7)` : `একটি বৃত্তের পরিধি তার ${Q[1]} ${v} সেমি ${Q[2]}। ব্যাসার্ধ কত? (π = 22/7)`,
        ans: 7 * k, unit: ' cm', wrong: [14 * k, 3.5 * k, (v * 7) / 44],
        steps: [Q[4], `${Q[3]}r/7 = ${v}`, `r = ${v} × 7/${Q[3]} = ${7 * k} সেমি`],
        trick: 'π = 22/7 ধরে r-এর সহগ বানাও: C − d = 30r/7, C + d = 58r/7, C − r = 37r/7।', fig: F2.circ(7 * k, { rl: '?', below: mode === 'sumd' ? `C + d = ${v}` : mode === 'diff' ? `C − d = ${v}` : `C − r = ${v}` }),
      });
    },
  },
  {
    id: 'rectr', lvl: 1, bn: 'অনুপাতে বাহু: আয়তক্ষেত্রের ক্ষেত্রফল/পরিসীমা',
    gen() {
      const [p, q] = pick([[3, 2], [4, 3], [5, 3], [5, 4], [7, 5], [2, 1], [3, 1], [7, 4], [8, 5], [9, 4], [5, 2], [4, 1]]), t = ri(2, 15), l = p * t, b = q * t, mode = pick(['p2a', 'a2p', 'a2d']);
      const nm = pick([['rectangular field', 'আয়তাকার মাঠ'], ['rectangular hall', 'আয়তাকার হলঘর'], ['rectangular plot', 'আয়তাকার জমি']]);
      if (mode === 'p2a') return mk({
        en: `The length and breadth of a ${nm[0]} are in the ratio ${p} : ${q} and its perimeter is ${2 * (l + b)} m. Find its area.`,
        bn: `একটি ${nm[1]}-এর দৈর্ঘ্য ও প্রস্থের অনুপাত ${p} : ${q} এবং পরিসীমা ${2 * (l + b)} মিটার। ক্ষেত্রফল কত?`,
        ans: l * b, unit: ' m²', wrong: [p * q * t, (l + b) * b, l * l],
        steps: [`দৈর্ঘ্য = ${p}x, প্রস্থ = ${q}x → 2(${p + q}x) = ${2 * (l + b)}`, `x = ${t} → দৈর্ঘ্য ${l}, প্রস্থ ${b}`, `ক্ষেত্রফল = ${l} × ${b} = ${l * b} বর্গমিটার`],
        trick: 'x = P ÷ 2(p + q); ক্ষেত্রফল = pq × x² — এক লাইনে।', fig: F2.rect(l, b, { bl: `${p}x`, sl: `${q}x`, top: `P = ${2 * (l + b)}`, inn: 'A = ?' }),
      });
      if (mode === 'a2p') return mk({
        en: `The sides of a ${nm[0]} are in the ratio ${p} : ${q} and its area is ${l * b} m². Find its perimeter.`,
        bn: `একটি ${nm[1]}-এর বাহুর অনুপাত ${p} : ${q} এবং ক্ষেত্রফল ${l * b} বর্গমিটার। পরিসীমা কত?`,
        ans: 2 * (l + b), unit: ' m', wrong: [l + b, 2 * (p + q) * t * t, 4 * l],
        steps: [`${p}x × ${q}x = ${l * b} → ${p * q}x² = ${l * b}`, `x² = ${t * t} → x = ${t}`, `পরিসীমা = 2(${l} + ${b}) = ${2 * (l + b)} মিটার`],
        trick: 'x = √(A ÷ pq); পরিসীমা = 2(p + q)x।', fig: F2.rect(l, b, { bl: `${p}x`, sl: `${q}x`, inn: `A = ${l * b}`, top: 'P = ?' }),
      });
      const tr = pick([[4, 3, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25]]), u = ri(1, 6);
      return mk({
        en: `The sides of a ${nm[0]} are in the ratio ${tr[0]} : ${tr[1]} and its diagonal is ${tr[2] * u} m. Find its area.`,
        bn: `একটি ${nm[1]}-এর বাহুর অনুপাত ${tr[0]} : ${tr[1]} এবং কর্ণ ${tr[2] * u} মিটার। ক্ষেত্রফল কত?`,
        ans: tr[0] * tr[1] * u * u, unit: ' m²', wrong: [tr[0] * tr[1] * u, (tr[2] * tr[2] * u * u) / 2, tr[0] * tr[2] * u * u],
        steps: [`বাহু ${tr[0]}x, ${tr[1]}x → কর্ণ = ${tr[2]}x`, `${tr[2]}x = ${tr[2] * u} → x = ${u}`, `ক্ষেত্রফল = ${tr[0] * u} × ${tr[1] * u} = ${tr[0] * tr[1] * u * u} বর্গমিটার`],
        trick: 'অনুপাত ত্রয়ীর অংশ: কর্ণ ÷ বড় সংখ্যা = x; ক্ষেত্রফল = pq × x²।', fig: F2.rect(tr[0], tr[1], { bl: `${tr[0]}x`, sl: `${tr[1]}x`, diag: `${tr[2] * u}`, inn: 'A = ?' }),
      });
    },
  },
  {
    id: 'wheel', lvl: 2, bn: 'চাকার ঘূর্ণন ও গতি',
    gen() {
      const k = ri(1, 10), r = 7 * k, mode = pick(['rev', 'dist', 'speed']), dia = Math.random() < 0.4;
      const sz = dia ? [`diameter ${2 * r} cm`, `ব্যাস ${2 * r} সেমি`] : [`radius ${r} cm`, `ব্যাসার্ধ ${r} সেমি`];
      if (mode === 'speed') {
        const j = ri(1, 12), rpm = 25 * j, v = 0.66 * k * j;
        return mk({
          en: `A wheel of ${sz[0]} makes ${rpm} revolutions per minute. Find the speed of the vehicle in km/h. (π = 22/7)`,
          bn: `${sz[1]} এমন একটি চাকা মিনিটে ${rpm} বার ঘোরে। গাড়ির গতি কত কিমি/ঘণ্টা? (π = 22/7)`,
          ans: v, unit: ' km/h', wrong: [v / 2, v * 2, (44 * k * rpm) / 1000],
          steps: [`পরিধি = 2 × 22/7 × ${r} = ${44 * k} সেমি`, `মিনিটে দূরত্ব = ${44 * k} × ${rpm} = ${44 * k * rpm} সেমি`, `ঘণ্টায় = ${44 * k * rpm} × 60 সেমি = ${f((44 * k * rpm * 60) / 100000)} কিমি`, `গতি = ${f(v)} কিমি/ঘণ্টা`],
          trick: 'km/h = পরিধি (cm) × rpm × 60 ÷ 1,00,000 = পরিধি × rpm × 0.0006।', fig: F2.wheel(r, { rl: dia ? `d = ${2 * r}` : `${r}`, dl: `${rpm} rpm`, top: '? km/h' }),
        });
      }
      const j = ri(1, 20), n = 50 * j, Dm = 22 * k * j;
      if (mode === 'rev') return mk({
        en: `How many revolutions will a wheel of ${sz[0]} make in covering a distance of ${f(Dm)} m? (π = 22/7)`,
        bn: `${sz[1]} এমন একটি চাকা ${f(Dm)} মিটার পথ যেতে কতবার ঘুরবে? (π = 22/7)`,
        ans: n, wrong: [n / 2, 2 * n, 25 * j],
        steps: [`পরিধি = 2πr = ${44 * k} সেমি`, `দূরত্ব = ${f(Dm)} মি = ${f(Dm * 100)} সেমি`, `ঘূর্ণন = ${f(Dm * 100)} ÷ ${44 * k} = ${n}`],
        trick: 'ঘূর্ণন = দূরত্ব (cm) ÷ 44k (r = 7k) — একক মিলিয়ে একটাই ভাগ।', fig: F2.wheel(r, { rl: dia ? `d = ${2 * r}` : `${r}`, dl: `${f(Dm)} m`, top: 'n = ?' }),
      });
      return mk({
        en: `A wheel of ${sz[0]} makes ${n} revolutions. Find the distance covered in metres. (π = 22/7)`,
        bn: `${sz[1]} এমন একটি চাকা ${n} বার ঘোরে। কত মিটার পথ যায়? (π = 22/7)`,
        ans: Dm, unit: ' m', wrong: [Dm / 2, Dm * 2, (154 * k * k * n) / 100],
        steps: [`পরিধি = ${44 * k} সেমি`, `দূরত্ব = ${n} × ${44 * k} = ${44 * k * n} সেমি`, `= ${f(Dm)} মিটার`],
        trick: 'দূরত্ব = n × 44k cm (r = 7k) — শেষে 100 দিয়ে ভাগ করে মিটার।', fig: F2.wheel(r, { rl: dia ? `d = ${2 * r}` : `${r}`, dl: '?', top: `n = ${n}` }),
      });
    },
  },
  {
    id: 'inscr2', lvl: 2, bn: 'অন্তর্লিখিত ও পরিলিখিত চিত্রের ক্ষেত্রফল',
    gen() {
      const k = ri(1, 12), mode = pick(['sqc', 'csq', 'eq', 'rect']);
      if (mode === 'sqc') {
        const ask = pick(['sq', 'gap']);
        return mk({
          en: `A square is inscribed in a circle of radius ${7 * k} cm. Find the ${ask === 'sq' ? 'area of the square' : 'area of the circle lying outside the square'}. (π = 22/7)`,
          bn: `${7 * k} সেমি ব্যাসার্ধের বৃত্তে একটি বর্গ অন্তর্লিখিত। ${ask === 'sq' ? 'বর্গের ক্ষেত্রফল' : 'বর্গের বাইরে বৃত্তের অংশের ক্ষেত্রফল'} কত? (π = 22/7)`,
          ans: ask === 'sq' ? 98 * k * k : 56 * k * k, unit: ' cm²', wrong: ask === 'sq' ? [196 * k * k, 49 * k * k, 154 * k * k] : [42 * k * k, 98 * k * k, 112 * k * k],
          steps: [`বর্গের কর্ণ = ব্যাস = ${14 * k}`, `বর্গ = কর্ণ²/2 = ${196 * k * k}/2 = ${98 * k * k}`, ...(ask === 'sq' ? [`= ${98 * k * k} বর্গ সেমি`] : [`বৃত্ত = ${154 * k * k}`, `বাইরের অংশ = ${154 * k * k} − ${98 * k * k} = ${56 * k * k} বর্গ সেমি`])],
          trick: ask === 'sq' ? 'বৃত্তে বর্গ = 2r² সরাসরি (কর্ণ = ব্যাস)।' : 'বাইরের অংশ = πr² − 2r² = (8/7)r² (π = 22/7) — r = 7k হলে 56k²।', fig: F2.sqcirc(7 * k, 'out', { rl: `${7 * k}`, shadeS: ask === 'sq', inn: ask === 'sq' ? '?' : '' }),
        });
      }
      if (mode === 'csq') return mk({
        en: `The perimeter of a square is ${56 * k} cm. Find the area of the largest circle that can be drawn inside it. (π = 22/7)`,
        bn: `একটি বর্গের পরিসীমা ${56 * k} সেমি। এর ভেতরে আঁকা সবচেয়ে বড় বৃত্তের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 154 * k * k, unit: ' cm²', wrong: [616 * k * k, 196 * k * k, 308 * k * k],
        steps: [`বাহু = ${56 * k}/4 = ${14 * k}`, `বৃত্তের ব্যাস = বাহু → r = ${7 * k}`, `ক্ষেত্রফল = 22/7 × ${7 * k}² = ${154 * k * k} বর্গ সেমি`],
        trick: 'বাহু = P/4, r = বাহু/2 → সরাসরি πr²; P = 56k হলে উত্তর 154k²।', fig: F2.sqcirc(14 * k, 'in', { al: `P = ${56 * k}`, shadeC: true, inn: '?' }),
      });
      if (mode === 'eq') {
        const inc = Math.random() < 0.5;
        return mkS({
          en: `Find the area of the ${inc ? 'incircle' : 'circumcircle'} of an equilateral triangle of side ${6 * k} cm (in terms of π).`,
          bn: `${6 * k} সেমি বাহুর সমবাহু ত্রিভুজের ${inc ? 'অন্তর্বৃত্তের' : 'পরিবৃত্তের'} ক্ষেত্রফল কত (π-এর মাধ্যমে)?`,
          ans: `${inc ? 3 * k * k : 12 * k * k}π cm²`, wrong: [`${inc ? 12 * k * k : 3 * k * k}π cm²`, `${6 * k * k}π cm²`, `${9 * k * k}π cm²`, `${36 * k * k}π cm²`],
          steps: [inc ? `r = a/(2√3) = ${6 * k}/(2√3) = ${k === 1 ? '' : k}√3` : `R = a/√3 = ${6 * k}/√3 = ${2 * k}√3`, inc ? `r² = ${3 * k * k}` : `R² = ${12 * k * k}`, `ক্ষেত্রফল = ${inc ? 3 * k * k : 12 * k * k}π বর্গ সেমি`],
          trick: 'অন্তর্বৃত্ত πa²/12, পরিবৃত্ত πa²/3 সরাসরি — অনুপাত 1 : 4।', fig: F2.eqc(6 * k, inc, { al: `${6 * k}`, inn: '?' }),
        });
      }
      const [x, y, d] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), m = ri(1, 4);
      return mkS({
        en: `A rectangle ${x * m} cm × ${y * m} cm is inscribed in a circle. Find the area of the circle (in terms of π).`,
        bn: `${x * m} সেমি × ${y * m} সেমি একটি আয়তক্ষেত্র বৃত্তে অন্তর্লিখিত। বৃত্তের ক্ষেত্রফল কত (π-এর মাধ্যমে)?`,
        ans: `${f((d * m) ** 2 / 4)}π cm²`, wrong: [`${(d * m) ** 2}π cm²`, `${f((d * m) ** 2 / 2)}π cm²`, `${f((y * m) ** 2 / 4)}π cm²`, `${x * y * m * m}π cm²`],
        steps: [`কর্ণ = √(${(x * m) ** 2} + ${(y * m) ** 2}) = ${d * m} = ব্যাস`, `r = ${f((d * m) / 2)}`, `ক্ষেত্রফল = π × ${f((d * m) / 2)}² = ${f((d * m) ** 2 / 4)}π বর্গ সেমি`],
        trick: 'কর্ণ = ব্যাস: ক্ষেত্রফল = π × (কর্ণ²/4) = π(l² + b²)/4 — বর্গমূলও লাগে না।', fig: F2.rectInC(x * m, y * m, { xl: `${x * m}`, yl: `${y * m}`, inn: '?' }),
      });
    },
  },
  {
    id: 'eqiso', lvl: 2, bn: 'সমবাহু ও সমদ্বিবাহু ত্রিভুজের ক্ষেত্রফল',
    gen() {
      const mode = pick(['per', 'h', 'a2s', 'iso', 'iso']);
      if (mode === 'iso') {
        const [x, y, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [6, 8, 10], [8, 6, 10]]), m = ri(1, 4);
        return mk({
          en: `The equal sides of an isosceles triangle are ${c * m} cm each and its base is ${2 * x * m} cm. Find its area.`,
          bn: `একটি সমদ্বিবাহু ত্রিভুজের সমান বাহু দুটি ${c * m} সেমি করে এবং ভূমি ${2 * x * m} সেমি। ক্ষেত্রফল কত?`,
          ans: x * y * m * m, unit: ' cm²', wrong: [2 * x * y * m * m, x * c * m * m, (c * c * m * m) / 2],
          steps: [`শীর্ষ থেকে লম্ব ভূমিকে সমদ্বিখণ্ডিত করে: অর্ধ-ভূমি = ${x * m}`, `উচ্চতা = √(${c * m}² − ${x * m}²) = ${y * m}`, `ক্ষেত্রফল = ½ × ${2 * x * m} × ${y * m} = ${x * y * m * m} বর্গ সেমি`],
          trick: 'অর্ধ-ভূমি ও সমান বাহু ত্রয়ী বানায় (5-12-13, 8-15-17…): উচ্চতা = ত্রয়ীর তৃতীয় সংখ্যা।', fig: F2.tri(triS(c * m, c * m, 2 * x * m), { ab: `${2 * x * m}`, bc: `${c * m}`, ca: `${c * m}`, tk: [[1, 2, 1], [2, 0, 1]], inn: '?', fill: true }),
        });
      }
      const k = ri(1, 15), c2 = k * k === 1 ? '' : k * k;
      if (mode === 'a2s') return mk({
        en: `The area of an equilateral triangle is ${c2}√3 cm². Find its perimeter.`, bn: `একটি সমবাহু ত্রিভুজের ক্ষেত্রফল ${c2}√3 বর্গ সেমি। পরিসীমা কত?`,
        ans: 6 * k, unit: ' cm', wrong: [3 * k, 2 * k, 12 * k],
        steps: [`(√3/4)a² = ${k * k}√3 → a² = ${4 * k * k}`, `a = ${2 * k}`, `পরিসীমা = 3 × ${2 * k} = ${6 * k} সেমি`],
        trick: '√3 কেটে দাও: a² = 4 × সহগ → a; পরিসীমা 3a।', fig: F2.tri(triS(1, 1, 1), { ab: '?', tk: [[0, 1, 1], [1, 2, 1], [2, 0, 1]], inn: `${c2}√3`, fill: true }),
      });
      if (mode === 'h') return mkS({
        en: `The height of an equilateral triangle is ${k === 1 ? '' : k}√3 cm. Find its area.`, bn: `একটি সমবাহু ত্রিভুজের উচ্চতা ${k === 1 ? '' : k}√3 সেমি। ক্ষেত্রফল কত?`,
        ans: `${c2}√3 cm²`, wrong: [`${2 * k * k}√3 cm²`, `${4 * k * k}√3 cm²`, `${3 * k * k} cm²`, `${c2}√2 cm²`],
        steps: ['h = (√3/2)a → a = 2h/√3', `a = 2 × ${k}√3/√3 = ${2 * k}`, `ক্ষেত্রফল = (√3/4) × ${4 * k * k} = ${c2}√3 বর্গ সেমি`],
        trick: 'ক্ষেত্রফল = h²/√3 সরাসরি: (k√3)²/√3 = k²√3।', fig: F2.tri(triS(1, 1, 1), { alt: `${k === 1 ? '' : k}√3`, tk: [[0, 1, 1], [1, 2, 1], [2, 0, 1]], inn: '?' }),
      });
      const a = 2 * k;
      return mkS({
        en: `The perimeter of an equilateral triangle is ${3 * a} cm. Find its area.`, bn: `একটি সমবাহু ত্রিভুজের পরিসীমা ${3 * a} সেমি। ক্ষেত্রফল কত?`,
        ans: `${c2}√3 cm²`, wrong: [`${a * a}√3 cm²`, `${2 * k * k}√3 cm²`, `${k * k} cm²`, `${9 * k * k}√3 cm²`],
        steps: [`বাহু = ${3 * a}/3 = ${a}`, `ক্ষেত্রফল = (√3/4) × ${a}²`, `= ${c2}√3 বর্গ সেমি`],
        trick: 'a = P/3, তারপর (√3/4)a²; a = 2k হলে উত্তর k²√3।', fig: F2.tri(triS(a, a, a), { ab: `P = ${3 * a}`, tk: [[0, 1, 1], [1, 2, 1], [2, 0, 1]], inn: '?', fill: true }),
      });
    },
  },
  {
    id: 'tiles', lvl: 2, bn: 'টালি ও পাথর বসানো',
    gen() {
      if (Math.random() < 0.25) {
        const t = pick([20, 25, 40, 50]), a = ri(2, 10), b = ri(2, 10), L = (t * 5 * a) / 100, B = (t * 2 * b) / 100, n = 10 * a * b, ex = pick([10, 20, 5, 15]), tot = Math.ceil((n * (100 + ex)) / 100);
        return mk({
          en: `A room ${f(L)} m long and ${f(B)} m wide is to be covered with square tiles of side ${t} cm. If ${ex}% extra tiles are bought for cutting and breakage, how many tiles are bought in all?`,
          bn: `${f(L)} মি দৈর্ঘ্য ও ${f(B)} মি প্রস্থের ঘরে ${t} সেমি বাহুর বর্গাকার টালি বসানো হবে। কাটা ও ভাঙার জন্য ${ex}% বেশি টালি কেনা হলে মোট কতগুলো টালি কেনা হলো?`,
          ans: tot, wrong: [n, n + ex, Math.ceil((n * (100 - ex)) / 100)],
          steps: [`ঘর = ${f(L * 100)} × ${f(B * 100)} = ${f(L * B * 10000)} বর্গ সেমি`, `একটি টালি = ${t * t} বর্গ সেমি → দরকার ${f(L * B * 10000)}/${t * t} = ${n}টি`, `${ex}% বেশি: ${n} × ${(100 + ex) / 100}`, `= ${tot}টি`],
          trick: 'আগে ঠিক সংখ্যা, তারপর (100 + x)% — ভগ্নাংশ এলে উপরের পূর্ণসংখ্যা নাও।', fig: F2.tiles(L * 100, B * 100, t, t, { ll: `${f(L)} m`, bl: `${f(B)} m`, tl: `${t}` }),
        });
      }
      if (Math.random() < 0.5) {
        let p, q;
        do { p = ri(4, 18); q = ri(4, 18); } while (p === q || gcdN(p, q) !== 1);
        const g = pick([20, 25, 30, 40, 50, 60, 75, 80]), L = g * p, B = g * q, ask = pick(['n', 's']);
        return mk({
          en: `A room is ${f(L / 100)} m long and ${f(B / 100)} m broad. Find the ${ask === 'n' ? 'least number of identical square tiles' : 'side (in cm) of the largest square tile'} that can cover the floor exactly.`,
          bn: `একটি ঘরের দৈর্ঘ্য ${f(L / 100)} মিটার ও প্রস্থ ${f(B / 100)} মিটার। মেঝে ঠিকঠাক ঢাকতে ${ask === 'n' ? 'ন্যূনতম কতগুলো একই মাপের বর্গাকার টালি' : 'সবচেয়ে বড় বর্গাকার টালির বাহু (সেমি)'} লাগবে?`,
          ans: ask === 'n' ? p * q : g, unit: ask === 'n' ? '' : ' cm', wrong: ask === 'n' ? [p * q * 2, p + q, p * q + p] : [g / 2, g * 2, g + 5],
          steps: [`সেমিতে: ${L} ও ${B}`, `টালির বাহু = HCF(${L}, ${B}) = ${g} সেমি`, ask === 'n' ? `সংখ্যা = (${L} × ${B})/(${g} × ${g}) = ${p} × ${q} = ${p * q}` : `= ${g} সেমি`],
          trick: 'সব সেমিতে → টালির বাহু = HCF; সংখ্যা = (L ÷ HCF) × (B ÷ HCF) — ক্ষেত্রফল ভাগের দরকার নেই।', fig: F2.tiles(L, B, g, g, { ll: `${f(L / 100)} m`, bl: `${f(B / 100)} m`, tl: ask === 'n' ? '' : '?' }),
        });
      }
      const [tl, tb] = pick([[20, 10], [25, 20], [30, 20], [40, 25], [50, 40], [25, 25], [30, 30], [40, 40], [60, 40]]), a = ri(2, 12), b = ri(2, 12);
      const L = tl * 4 * a, B = tb * 4 * b, n = (L * B) / (tl * tb), rate = pick([0, 0, 5, 10, 12, 15, 20]);
      return mk({
        en: `How many tiles, each ${tl} cm × ${tb} cm, are needed to pave a floor ${f(L / 100)} m × ${f(B / 100)} m?${rate ? ` Find the cost at ₹${rate} per tile.` : ''}`,
        bn: `${f(L / 100)} মি × ${f(B / 100)} মি মেঝেতে ${tl} সেমি × ${tb} সেমি মাপের কতগুলো টালি লাগবে?${rate ? ` প্রতি টালি ₹${rate} হলে খরচ কত?` : ''}`,
        ans: rate ? n * rate : n, pre: rate ? '₹' : '', wrong: [n / 2, n * 2, n + 100].map((v) => (rate ? v * rate : v)),
        steps: [`মেঝে = ${L} × ${B} = ${L * B} বর্গ সেমি`, `একটি টালি = ${tl} × ${tb} = ${tl * tb} বর্গ সেমি`, `সংখ্যা = ${L * B}/${tl * tb} = ${n}`, ...(rate ? [`খরচ = ${n} × ${rate} = ₹${f(n * rate)}`] : [])],
        trick: 'সংখ্যা = (L ÷ টালির দৈর্ঘ্য) × (B ÷ টালির প্রস্থ) — প্রতিটা দিক আলাদা ভাগ, সব সেমিতে।', fig: F2.tiles(L, B, tl, tb, { ll: `${f(L / 100)} m`, bl: `${f(B / 100)} m`, tl: `${tl}×${tb}` }),
      });
    },
  },
  {
    id: 'hand', lvl: 2, bn: 'ঘড়ির কাঁটার ঘোরা ক্ষেত্রফল ও পথ',
    gen() {
      let k, t, A, L, hr;
      do { k = ri(1, 6); hr = Math.random() < 0.3; t = hr ? ri(1, 11) : 5 * ri(1, 12); const fr = hr ? t / 12 : t / 60; A = fr * 154 * k * k; L = fr * 44 * k; } while (!clean(A) || !clean(L));
      const r = 7 * k, unitT = hr ? [`${t} hour${t > 1 ? 's' : ''}`, `${t} ঘণ্টায়`] : [`${t} minutes`, `${t} মিনিটে`], hand = hr ? ['hour', 'ঘণ্টার'] : ['minute', 'মিনিটের'];
      const deg = hr ? 30 * t : 6 * t, askA = Math.random() < 0.6;
      return mk({
        en: askA ? `The ${hand[0]} hand of a clock is ${r} cm long. Find the area swept by it in ${unitT[0]}. (π = 22/7)` : `The ${hand[0]} hand of a clock is ${r} cm long. How far does its tip move in ${unitT[0]}? (π = 22/7)`,
        bn: askA ? `ঘড়ির ${hand[1]} কাঁটা ${r} সেমি লম্বা। ${unitT[1]} কাঁটাটি কত ক্ষেত্রফল ঘুরে আসে? (π = 22/7)` : `ঘড়ির ${hand[1]} কাঁটা ${r} সেমি লম্বা। ${unitT[1]} এর ডগা কত দূর যায়? (π = 22/7)`,
        ans: askA ? A : L, unit: askA ? ' cm²' : ' cm', wrong: askA ? [L, A * 2, A / 2] : [A, L * 2, L / 2],
        steps: [`${hand[1]} কাঁটা ${hr ? '1 ঘণ্টায় 30°' : '1 মিনিটে 6°'} ঘোরে → θ = ${deg}°`, askA ? `ক্ষেত্রফল = (${deg}/360) × 22/7 × ${r}²` : `দূরত্ব = (${deg}/360) × 2 × 22/7 × ${r}`, `= ${f(askA ? A : L)} ${askA ? 'বর্গ সেমি' : 'সেমি'}`],
        trick: 'ঘোরা অংশ = (মিনিট/60) বা (ঘণ্টা/12) × পুরো বৃত্ত — ডিগ্রিতে না গিয়েই ভগ্নাংশ।', fig: F2.clock(r, deg, { rl: `${r}`, inn: askA ? '?' : `${deg}°` }),
      });
    },
  },
  {
    id: 'segment', lvl: 3, bn: 'বৃত্তাংশ (Segment) এর ক্ষেত্রফল',
    gen() {
      const mode = pick(['q90', 'q90maj', 'p60', 'p120']);
      if (mode === 'q90' || mode === 'q90maj') {
        const k = ri(1, 20), maj = mode === 'q90maj', w = Math.random() < 0.5;
        return mk({
          en: w ? `A chord of a circle of radius ${7 * k} cm subtends a right angle at the centre. Find the area of the ${maj ? 'major' : 'minor'} segment. (π = 22/7)` : `AB is a chord of a circle with centre O and radius ${7 * k} cm such that ∠AOB = 90°. Find the area of the ${maj ? 'major' : 'minor'} segment cut off by AB. (π = 22/7)`,
          bn: `${7 * k} সেমি ব্যাসার্ধের বৃত্তের একটি জ্যা কেন্দ্রে সমকোণ উৎপন্ন করে। ${maj ? 'বৃহৎ' : 'ক্ষুদ্র'} বৃত্তাংশের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: maj ? 140 * k * k : 14 * k * k, unit: ' cm²', wrong: maj ? [154 * k * k, 115.5 * k * k, 129.5 * k * k] : [38.5 * k * k, 24.5 * k * k, 28 * k * k],
          steps: [`বৃত্তকলা (90°) = ¼ × 22/7 × ${7 * k}² = ${f(38.5 * k * k)}`, `△OAB = ½ × ${7 * k} × ${7 * k} = ${f(24.5 * k * k)}`, `ক্ষুদ্র বৃত্তাংশ = ${f(38.5 * k * k)} − ${f(24.5 * k * k)} = ${14 * k * k}`, maj ? `বৃহৎ বৃত্তাংশ = ${154 * k * k} − ${14 * k * k} = ${140 * k * k} বর্গ সেমি` : `= ${14 * k * k} বর্গ সেমি`],
          trick: maj ? 'বৃহৎ বৃত্তাংশ = πr² − 2r²/7 = 20r²/7 (π = 22/7) — r = 7k হলে 140k²।' : 'ক্ষুদ্র বৃত্তাংশ (90°) = 2r²/7 সরাসরি — r = 7k হলে 14k²।', fig: F2.segm(7 * k, 90, maj, { rl: `${7 * k}`, inn: '?' }),
        });
      }
      const k = ri(1, 15), r = 6 * k, sixty = mode === 'p60', P = sixty ? 6 * k * k : 12 * k * k, S = 9 * k * k, w = Math.random() < 0.5;
      return mkS({
        en: w ? `A chord of a circle of radius ${r} cm subtends an angle of ${sixty ? 60 : 120}° at the centre. Find the area of the minor segment (in terms of π).` : `In a circle of radius ${r} cm, chord AB makes ∠AOB = ${sixty ? 60 : 120}° at the centre O. Find the area of the minor segment (in terms of π).`,
        bn: `${r} সেমি ব্যাসার্ধের বৃত্তের একটি জ্যা কেন্দ্রে ${sixty ? 60 : 120}° কোণ উৎপন্ন করে। ক্ষুদ্র বৃত্তাংশের ক্ষেত্রফল কত (π-এর মাধ্যমে)?`,
        ans: `(${P}π − ${S}√3) cm²`, wrong: [`(${P}π − ${2 * S}√3) cm²`, `(${P}π + ${S}√3) cm²`, `(${sixty ? 12 * k * k : 6 * k * k}π − ${S}√3) cm²`, `(${P}π − ${S}) cm²`],
        steps: [`বৃত্তকলা = (${sixty ? 60 : 120}/360) × π × ${r * r} = ${P}π`, `△OAB = ½r² sin ${sixty ? 60 : 120}° = ½ × ${r * r} × √3/2 = ${S}√3`, `বৃত্তাংশ = (${P}π − ${S}√3) বর্গ সেমি`],
        trick: '60° বা 120° — দুই ক্ষেত্রেই ত্রিভুজ = (√3/4)r²; বৃত্তকলা πr²/6 বা πr²/3।', fig: F2.segm(r, sixty ? 60 : 120, false, { rl: `${r}`, inn: '?' }),
      });
    },
  },
  {
    id: 'combo', lvl: 3, bn: 'মিশ্র চিত্রের ছায়াঘেরা অংশ',
    gen() {
      const k = ri(1, 10), mode = pick(['quad4', 'circ4', 'circ3', 'track', 'trackp', 'cut']);
      if (mode === 'circ3') return mkS({
        en: `Three circles, each of radius ${7 * k} cm, touch one another externally. Find the area enclosed between them. (π = 22/7)`,
        bn: `${7 * k} সেমি ব্যাসার্ধের তিনটি বৃত্ত পরস্পরকে বাইরে থেকে স্পর্শ করে। এদের মাঝে আবদ্ধ অংশের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: `(${49 * k * k}√3 − ${77 * k * k}) cm²`, wrong: [`(${196 * k * k}√3 − ${77 * k * k}) cm²`, `(${49 * k * k}√3 − ${154 * k * k}) cm²`, `(${49 * k * k}√3 − ${f(38.5 * k * k)}) cm²`, `(${98 * k * k}√3 − ${77 * k * k}) cm²`],
        steps: [`কেন্দ্রগুলো ${14 * k} সেমি বাহুর সমবাহু ত্রিভুজ বানায়: ক্ষেত্রফল = (√3/4) × ${196 * k * k} = ${49 * k * k}√3`, `তিনটি 60° বৃত্তকলা = অর্ধবৃত্ত = ½ × 22/7 × ${49 * k * k} = ${77 * k * k}`, `আবদ্ধ অংশ = (${49 * k * k}√3 − ${77 * k * k}) বর্গ সেমি`],
        trick: 'মাঝের অংশ = (√3 − π/2)r² — r = 7k হলে (49√3 − 77)k² সরাসরি।', fig: F2.circ3(7 * k, { rl: `${7 * k}`, inn: '?' }),
      });
      if (mode === 'quad4' || mode === 'circ4') {
        const q4 = mode === 'quad4';
        return mk({
          en: q4 ? `From each corner of a square of side ${14 * k} cm, a quadrant of radius ${7 * k} cm is cut off. Find the area of the remaining part. (π = 22/7)` : `Four circles, each of radius ${7 * k} cm, are drawn with centres at the corners of a square so that each touches two others. Find the area enclosed between the circles. (π = 22/7)`,
          bn: q4 ? `${14 * k} সেমি বাহুর বর্গের প্রতিটি কোণ থেকে ${7 * k} সেমি ব্যাসার্ধের একটি পাদবৃত্ত কেটে নেওয়া হলো। বাকি অংশের ক্ষেত্রফল কত? (π = 22/7)` : `${7 * k} সেমি ব্যাসার্ধের চারটি বৃত্ত একটি বর্গের চার কোণে কেন্দ্র রেখে এমনভাবে আঁকা যে প্রতিটি পাশের দুটিকে ছোঁয়। মাঝের আবদ্ধ অংশের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: 42 * k * k, unit: ' cm²', wrong: [154 * k * k, 196 * k * k, 84 * k * k],
          steps: [`বর্গের বাহু = 2r = ${14 * k}, ক্ষেত্রফল = ${196 * k * k}`, `চারটি পাদবৃত্ত = একটি পূর্ণ বৃত্ত = 22/7 × ${49 * k * k} = ${154 * k * k}`, `বাকি = ${196 * k * k} − ${154 * k * k} = ${42 * k * k} বর্গ সেমি`],
          trick: 'চার পাদবৃত্ত = এক বৃত্ত; বাকি = (3/14)a² — a = 14k হলে 42k²।', fig: F2.quad4(14 * k, !q4, { rl: `${7 * k}`, al: `${14 * k}`, inn: '?' }),
        });
      }
      const L = 14 * k + ri(5, 80);
      if (mode === 'track' || mode === 'trackp') {
        const per = mode === 'trackp';
        return mk({
          en: `A ground is a rectangle ${L} m long and ${14 * k} m wide with a semicircle on each of its shorter sides (outside). Find its ${per ? 'perimeter' : 'area'}. (π = 22/7)`,
          bn: `একটি মাঠ ${L} মি লম্বা ও ${14 * k} মি চওড়া আয়তক্ষেত্র, যার দুই ছোট বাহুর উপর বাইরের দিকে অর্ধবৃত্ত আছে। মাঠের ${per ? 'পরিসীমা' : 'ক্ষেত্রফল'} কত? (π = 22/7)`,
          ans: per ? 2 * L + 44 * k : 14 * k * L + 154 * k * k, unit: per ? ' m' : ' m²', wrong: per ? [2 * L + 72 * k, 2 * L + 22 * k, 2 * (L + 14 * k)] : [14 * k * L + 77 * k * k, 14 * k * L + 308 * k * k, 14 * k * L],
          steps: per ? [`দুই অর্ধবৃত্ত = একটি পূর্ণ বৃত্তের পরিধি = 2 × 22/7 × ${7 * k} = ${44 * k}`, `সোজা অংশ = 2 × ${L} = ${2 * L}`, `পরিসীমা = ${2 * L} + ${44 * k} = ${2 * L + 44 * k} মি (চওড়া বাহু দুটি সীমানায় নেই)`] : [`আয়ত = ${L} × ${14 * k} = ${14 * k * L}`, `দুই অর্ধবৃত্ত = একটি পূর্ণ বৃত্ত = 22/7 × ${7 * k}² = ${154 * k * k}`, `মোট = ${14 * k * L + 154 * k * k} বর্গমিটার`],
          trick: per ? 'পরিসীমা = 2L + 2πr (দুই অর্ধবৃত্ত = এক পরিধি) — প্রস্থ যোগ হয় না।' : 'ক্ষেত্রফল = L × 2r + πr² (দুই অর্ধবৃত্ত = এক বৃত্ত)।', fig: F2.track(L, 7 * k, false, { ll: `${L}`, wl: `${14 * k}`, inn: '?' }),
        });
      }
      const Lc = L + 14 * k;
      return mk({
        en: `From a rectangular sheet ${Lc} cm × ${14 * k} cm, a semicircle is cut out on each of the two shorter sides (diameter = breadth). Find the area of the remaining sheet. (π = 22/7)`,
        bn: `${Lc} সেমি × ${14 * k} সেমি আয়তাকার পাত থেকে দুই ছোট বাহুকে ব্যাস করে দুটি অর্ধবৃত্ত কেটে নেওয়া হলো। বাকি পাতের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: 14 * k * Lc - 154 * k * k, unit: ' cm²', wrong: [14 * k * Lc - 77 * k * k, 14 * k * Lc + 154 * k * k, 14 * k * Lc - 308 * k * k],
        steps: [`পাত = ${Lc} × ${14 * k} = ${14 * k * Lc}`, `দুই অর্ধবৃত্ত = একটি বৃত্ত (r = ${7 * k}) = ${154 * k * k}`, `বাকি = ${14 * k * Lc} − ${154 * k * k} = ${14 * k * Lc - 154 * k * k} বর্গ সেমি`],
        trick: 'দুই অর্ধবৃত্ত = এক বৃত্ত: বাকি = l × 2r − πr²।', fig: F2.track(Lc, 7 * k, true, { ll: `${Lc}`, wl: `${14 * k}`, inn: '?' }),
      });
    },
  },
  {
    id: 'keep', lvl: 3, bn: 'ক্ষেত্রফল অপরিবর্তিত রাখা ও উল্টো % হিসাব',
    gen() {
      const mode = pick(['incl', 'decl', 'sqA', 'cirA']);
      if (mode === 'incl' || mode === 'decl') {
        const inc = mode === 'incl', [x, y] = pick(inc ? [[25, 20], [60, 37.5], [100, 50], [150, 60], [300, 75], [400, 80], [12.5, 11.11], [20, 16.67], [50, 33.33], [10, 9.09]] : [[20, 25], [50, 100], [60, 150], [75, 300], [37.5, 60], [80, 400], [25, 33.33], [10, 11.11], [40, 66.67], [12.5, 14.29]]);
        const nm = pick([['rectangle', 'আয়তক্ষেত্রের'], ['rectangular field', 'আয়তাকার মাঠের'], ['rectangular carpet', 'আয়তাকার কার্পেটের']]);
        return mk({
          en: `The length of a ${nm[0]} is ${inc ? 'increased' : 'decreased'} by ${f(x)}%. By what percentage (approx. to 2 decimals) must its breadth be ${inc ? 'decreased' : 'increased'} to keep the area unchanged?`,
          bn: `একটি ${nm[1]} দৈর্ঘ্য ${f(x)}% ${inc ? 'বাড়ানো' : 'কমানো'} হলো। ক্ষেত্রফল একই রাখতে প্রস্থ শতকরা কত ${inc ? 'কমাতে' : 'বাড়াতে'} হবে?`,
          ans: y, unit: '%', wrong: [x, inc ? Math.round(((100 * x) / Math.max(100 - x, 10)) * 100) / 100 : Math.round(((100 * x) / (100 + x)) * 100) / 100, x / 2],
          steps: [`নতুন দৈর্ঘ্য = ${f(inc ? 100 + x : 100 - x)}% → প্রস্থ হতে হবে 100/${f(inc ? 100 + x : 100 - x)} অংশ`, `পরিবর্তন = ${f(x)}/(100 ${inc ? '+' : '−'} ${f(x)}) × 100`, `= ${f(y)}% ${inc ? 'হ্রাস' : 'বৃদ্ধি'}`],
          trick: inc ? 'x% বাড়লে অন্যটা x/(100 + x) × 100% কমাতে হয়।' : 'x% কমলে অন্যটা x/(100 − x) × 100% বাড়াতে হয়।', fig: F2.scaled('r', inc ? 1 + x / 100 : 1 - x / 100, inc ? 1 - y / 100 : 1 + y / 100, { bl: `${inc ? '+' : '−'}${f(x)}%`, sl: '?', inn: 'A = A' }),
        });
      }
      const sq = mode === 'sqA', [A, s] = pick(sq ? [[21, 10], [44, 20], [69, 30], [96, 40], [125, 50], [56.25, 25], [300, 100], [156, 60], [110.25, 45]] : [[19, 10], [36, 20], [51, 30], [64, 40], [75, 50], [84, 60], [43.75, 25], [91, 70]]);
      const nm = sq ? pick([['square', 'বর্গের'], ['square garden', 'বর্গাকার বাগানের'], ['square tile', 'বর্গাকার টালির']]) : pick([['circle', 'বৃত্তের'], ['circular park', 'বৃত্তাকার পার্কের'], ['circular plate', 'বৃত্তাকার থালার']]);
      return mk({
        en: sq ? `When each side of a ${nm[0]} is increased by the same percentage, its area increases by ${f(A)}%. Find the percentage increase in each side.` : `The radius of a ${nm[0]} is decreased so that its area decreases by ${f(A)}%. By what percentage was the radius decreased?`,
        bn: sq ? `একটি ${nm[1]} প্রতিটি বাহু একই শতাংশে বাড়ালে ক্ষেত্রফল ${f(A)}% বাড়ে। বাহু শতকরা কত বাড়ানো হয়েছিল?` : `একটি ${nm[1]} ব্যাসার্ধ কমানোয় ক্ষেত্রফল ${f(A)}% কমে গেল। ব্যাসার্ধ শতকরা কত কমানো হয়েছিল?`,
        ans: s, unit: '%', wrong: [A / 2, A, s + 5],
        steps: [sq ? `নতুন ক্ষেত্রফল = ${f(100 + A)}% → গুণক ${f(1 + A / 100)}` : `নতুন ক্ষেত্রফল = ${f(100 - A)}% → গুণক ${f(1 - A / 100)}`, `বাহু/ব্যাসার্ধের গুণক = √${f(sq ? 1 + A / 100 : 1 - A / 100)} = ${f(sq ? 1 + s / 100 : 1 - s / 100)}`, `পরিবর্তন = ${f(s)}% ${sq ? 'বৃদ্ধি' : 'হ্রাস'}`],
        trick: sq ? 'বাহুর গুণক = √(1 + A/100): 21% → 1.1, 44% → 1.2, 69% → 1.3 — বর্গসংখ্যা চিনে ফেলো।' : 'ব্যাসার্ধের গুণক = √(1 − A/100): 36% কমা → 0.8 → 20% কমা।', fig: F2.scaled(sq ? 's' : 'c', sq ? 1 + s / 100 : 1 - s / 100, sq ? 1 + s / 100 : 1 - s / 100, { bl: '?', sl: '?', inn: `A ${sq ? '+' : '−'}${f(A)}%` }),
      });
    },
  },
  {
    id: 'rectsq', lvl: 2, bn: 'আয়ত ↔ বর্গ: সমান ক্ষেত্রফল, মাপ বদল, L-আকার',
    gen() {
      const mode = pick(['sqsame', 'keepA', 'eqarea', 'lshape', 'cut']);
      if (mode === 'sqsame') {
        let a, c, sd, g = 0;
        do { a = ri(2, 12); c = ri(1, a - 1); sd = (a * c) / (a - c); } while ((!Number.isInteger(sd) || sd <= c || sd > 60) && g++ < 200);
        if (!Number.isInteger(sd) || sd <= c) return this.gen();
        const l = sd + a, b = sd - c;
        return mk({
          en: `If the length of a rectangle is decreased by ${a} cm and its breadth is increased by ${c} cm, it becomes a square of the same area. Find the perimeter of the original rectangle.`,
          bn: `একটি আয়তক্ষেত্রের দৈর্ঘ্য ${a} সেমি কমালে ও প্রস্থ ${c} সেমি বাড়ালে একই ক্ষেত্রফলের একটি বর্গ হয়। মূল আয়তক্ষেত্রের পরিসীমা কত?`,
          ans: 2 * (l + b), unit: ' cm', wrong: [4 * sd, l + b, 2 * (l + b) + 2 * (a - c)],
          steps: [`বর্গের বাহু s ধরো: দৈর্ঘ্য = s + ${a}, প্রস্থ = s − ${c}`, `(s + ${a})(s − ${c}) = s² → ${a - c}s = ${a * c}`, `s = ${sd} → দৈর্ঘ্য ${l}, প্রস্থ ${b}`, `পরিসীমা = 2(${l} + ${b}) = ${2 * (l + b)} সেমি`],
          trick: 's = ac/(a − c) সরাসরি; পরিসীমা = 2(2s + a − c)।', fig: F2.overlay(l, b, sd, { bl: `s + ${a}`, sl: `s − ${c}`, sql: 's' }),
        });
      }
      if (mode === 'keepA') {
        let b, p, q, l, g = 0;
        do { b = ri(6, 40); q = ri(1, 6); p = ri(2, 20); l = (p * (b - q)) / q; } while ((!Number.isInteger(l) || l <= 0 || l === b || l > 120) && g++ < 300);
        if (!Number.isInteger(l) || l <= 0 || l === b) return this.gen();
        const A = l * b;
        return mk({
          en: `A rectangular field has an area of ${A} m². If its length were increased by ${p} m and its breadth decreased by ${q} m, the area would remain the same. Find the original length.`,
          bn: `একটি আয়তাকার মাঠের ক্ষেত্রফল ${A} বর্গমিটার। দৈর্ঘ্য ${p} মিটার বাড়িয়ে প্রস্থ ${q} মিটার কমালে ক্ষেত্রফল একই থাকে। মূল দৈর্ঘ্য কত?`,
          ans: l, unit: ' m', wrong: [b, l + p, A / (b - q)],
          steps: [`(l + ${p})(b − ${q}) = lb → ${p}b − ${q}l = ${p * q}`, `lb = ${A} বসিয়ে অপশন যাচাই: l = ${l} হলে b = ${A}/${l} = ${b}`, `${p} × ${b} − ${q} × ${l} = ${p * b - q * l} = ${p * q} ✓`, `দৈর্ঘ্য = ${l} মিটার`],
          trick: 'pb − ql = pq — অপশন থেকে l বসিয়ে মিলিয়ে নাও।', fig: F2.scaled('r', (l + p) / l, (b - q) / b, { bl: `+${p}`, sl: `−${q}`, inn: `A = ${A}` }),
        });
      }
      if (mode === 'eqarea') {
        let sd, l, b, g = 0;
        do { sd = ri(6, 80); const ds = []; for (let d = 2; d < sd; d++) if ((sd * sd) % d === 0 && sd * sd / d > sd && sd * sd / d <= 300) ds.push(d); b = ds.length ? pick(ds) : 0; l = b ? (sd * sd) / b : 0; } while (!b && g++ < 100);
        if (!b) return this.gen();
        return mk({
          en: `A rectangular sheet ${l} m long and ${b} m broad has the same area as a square plot. Find the perimeter of the square plot.`,
          bn: `${l} মি দৈর্ঘ্য ও ${b} মি প্রস্থের আয়তাকার পাতের ক্ষেত্রফল একটি বর্গাকার জমির সমান। বর্গাকার জমির পরিসীমা কত?`,
          ans: 4 * sd, unit: ' m', wrong: [2 * (l + b), sd, 4 * ((l + b) / 2)],
          steps: [`ক্ষেত্রফল = ${l} × ${b} = ${l * b}`, `বর্গের বাহু = √${l * b} = ${sd}`, `পরিসীমা = 4 × ${sd} = ${4 * sd} মিটার`],
          trick: 'বর্গের বাহু = √(lb); l ও b-র মৌলিক গুণনীয়ক জোড়ায় মিলিয়ে বর্গমূল নাও।', fig: (() => { const [L1, B1] = cl(l, b); return F2.pair({ k: 'r', l: L1, b: B1, lab: `${l}`, lab2: `${b}`, fill: true }, { k: 's', a: Math.sqrt(L1 * B1), fill: true, inn: '?' }, { mid: '=' }); })(),
        });
      }
      if (mode === 'cut') {
        const a = 2 * ri(2, 20);
        return mk({
          en: `A square tile of area ${a * a} cm² is cut into two equal rectangular tiles. Find the perimeter of each new tile.`,
          bn: `${a * a} বর্গ সেমি ক্ষেত্রফলের একটি বর্গাকার টালি কেটে সমান দুটি আয়তাকার টালি করা হলো। প্রতিটি নতুন টালির পরিসীমা কত?`,
          ans: 3 * a, unit: ' cm', wrong: [2 * a, 4 * a, a + a / 2],
          steps: [`বর্গের বাহু = √${a * a} = ${a}`, `প্রতিটি আয়ত = ${a} × ${a / 2}`, `পরিসীমা = 2(${a} + ${a / 2}) = ${3 * a} সেমি`],
          trick: 'নতুন পরিসীমা = 2(a + a/2) = 3a সরাসরি।', fig: F2.rect(a, a, { sq: true, strips: 2, bl: `A = ${a * a}`, inn: '?' }),
        });
      }
      const a = ri(6, 16), b = ri(3, 8), c = ri(3, a - 2), d = ri(2, 8), rate = pick([150, 200, 250, 300, 350, 400, 450]), A = a * b + c * d;
      return mk({
        en: `An L-shaped floor is formed by joining a ${a} m × ${b} m rectangle and a ${c} m × ${d} m rectangle. Find the cost of tiling it at ₹${rate} per m².`,
        bn: `${a} মি × ${b} মি ও ${c} মি × ${d} মি দুটি আয়তক্ষেত্র জুড়ে L-আকারের মেঝে বানানো হলো। প্রতি বর্গমিটার ₹${rate} হারে টালি বসাতে খরচ কত?`,
        ans: A * rate, pre: '₹', wrong: [a * b * rate, (a + c) * (b + d) * rate, 2 * (a + b + c + d) * rate],
        steps: [`প্রথম অংশ = ${a} × ${b} = ${a * b}`, `দ্বিতীয় অংশ = ${c} × ${d} = ${c * d}`, `মোট = ${A} বর্গমিটার`, `খরচ = ${A} × ${rate} = ₹${f(A * rate)}`],
        trick: 'L-আকার = দুই আয়তের যোগ; খরচ = (ab + cd) × হার।', fig: F2.lsh(a, b, c, d, { inn: `₹${rate}/m²` }),
      });
    },
  },
  {
    id: 'circx', lvl: 2, bn: 'বৃত্তের অনুপাত, যোগফল, পথের % ও খরচ থেকে ব্যাসার্ধ',
    gen() {
      const mode = pick(['ratioA', 'pctpath', 'fcost', 'sumC', 'sumA']);
      if (mode === 'ratioA') {
        let p, q;
        do { p = ri(1, 7); q = ri(2, 9); } while (p >= q || gcdN(p, q) !== 1);
        const m = ri(2, 30), A = p * p * m, what = pick([['circumferences', 'পরিধির'], ['radii', 'ব্যাসার্ধের'], ['diameters', 'ব্যাসের']]);
        return mk({
          en: `The ${what[0]} of two circular ponds are in the ratio ${p} : ${q}. If the area of the smaller pond is ${A} m², find the area of the larger pond.`,
          bn: `দুটি বৃত্তাকার পুকুরের ${what[1]} অনুপাত ${p} : ${q}। ছোট পুকুরের ক্ষেত্রফল ${A} বর্গমিটার হলে বড়টির ক্ষেত্রফল কত?`,
          ans: q * q * m, unit: ' m²', wrong: [(A * q) / p, q * q * q * m, A + (q - p) * m],
          steps: [`পরিধি, ব্যাস, ব্যাসার্ধ — সবই r-এর সমানুপাতিক, তাই r₁ : r₂ = ${p} : ${q}`, `ক্ষেত্রফলের অনুপাত = ${p * p} : ${q * q}`, `বড়টি = ${A} × ${q * q}/${p * p} = ${q * q * m} বর্গমিটার`],
          trick: 'ক্ষেত্রফল ∝ (r বা C বা d)²: বড় = ছোট × (q/p)²।', fig: F2.pair({ k: 'c', r: p, fill: true, inn: `${A}` }, { k: 'c', r: q, fill: true, inn: '?' }, { mid: `${p} : ${q}` }),
        });
      }
      if (mode === 'pctpath') {
        const r = pick([5, 10, 20, 25, 50, 4, 8]), w = pick([1, 2, 5, 0.5, 2.5].filter((x) => x < r)), R = r + w, P = ((R * R - r * r) / (r * r)) * 100;
        if (!clean(P)) return this.gen();
        return mk({
          en: `A circular garden of diameter ${2 * r} m is surrounded by a path ${f(w)} m wide. Find the percentage increase in area due to the path.`,
          bn: `${2 * r} মিটার ব্যাসের বৃত্তাকার বাগানের চারপাশে ${f(w)} মিটার চওড়া পথ। পথের জন্য মোট ক্ষেত্রফল শতকরা কত বাড়ল?`,
          ans: P, unit: '%', wrong: [(w / r) * 100, ((R * R - r * r) / (R * R)) * 100, (2 * w / r) * 100],
          steps: [`r = ${r}, R = ${r} + ${f(w)} = ${f(R)}`, `বৃদ্ধি = (R² − r²)/r² × 100 = (${f(R * R)} − ${r * r})/${r * r} × 100`, `= ${f(P)}%`],
          trick: '% বৃদ্ধি = (R²/r² − 1) × 100 — π লাগেই না।', fig: F2.ring(R, r, { rl: `${r}`, wl: f(w), inn: '?%' }),
        });
      }
      if (mode === 'fcost') {
        const k = ri(1, 12), rate = pick([5, 10, 12, 15, 20, 25, 30, 50, 120]), C = 44 * k * rate;
        return mk({
          en: `The cost of fencing a circular ground at ₹${rate} per metre is ₹${f(C)}. Find the radius of the ground. (π = 22/7)`,
          bn: `প্রতি মিটার ₹${rate} হারে একটি বৃত্তাকার মাঠে বেড়া দিতে খরচ ₹${f(C)}। মাঠের ব্যাসার্ধ কত? (π = 22/7)`,
          ans: 7 * k, unit: ' m', wrong: [14 * k, 3.5 * k, 44 * k],
          steps: [`পরিধি = ${f(C)} ÷ ${rate} = ${44 * k} মিটার`, `2 × 22/7 × r = ${44 * k}`, `r = ${44 * k} × 7/44 = ${7 * k} মিটার`],
          trick: 'r = (খরচ ÷ হার) × 7/44 এক লাইনে।', fig: F2.circ(7 * k, { rl: '?', fence: true, below: `₹${f(C)}`, inn: `₹${rate}/m` }),
        });
      }
      if (mode === 'sumC') {
        const a = ri(3, 30), b = ri(3, 30), askD = Math.random() < 0.5;
        return mk({
          en: `Find the ${askD ? 'diameter' : 'radius'} of a circle whose circumference is equal to the sum of the circumferences of two circles of radii ${a} cm and ${b} cm.`,
          bn: `${a} সেমি ও ${b} সেমি ব্যাসার্ধের দুটি বৃত্তের পরিধির যোগফলের সমান পরিধির বৃত্তের ${askD ? 'ব্যাস' : 'ব্যাসার্ধ'} কত?`,
          ans: askD ? 2 * (a + b) : a + b, unit: ' cm', wrong: askD ? [a + b, Math.round(2 * Math.sqrt(a * a + b * b) * 100) / 100, 4 * (a + b)] : [2 * (a + b), Math.round(Math.sqrt(a * a + b * b) * 100) / 100, (a + b) / 2],
          steps: [`2πR = 2π × ${a} + 2π × ${b}`, `R = ${a} + ${b} = ${a + b}`, askD ? `ব্যাস = ${2 * (a + b)} সেমি` : `= ${a + b} সেমি`],
          trick: 'পরিধির যোগ → ব্যাসার্ধের যোগ; ক্ষেত্রফলের যোগ → R² = r₁² + r₂²।', fig: F2.pair({ k: 'c', r: a, lab: `${a}` }, { k: 'c', r: b, lab: `${b}` }, { mid: '+', C: { k: 'c', r: a + b, lab: '?' } }),
        });
      }
      const [x, y, z] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20]]);
      return mkS({
        en: `Find the circumference of the circle whose area is equal to the sum of the areas of two circles of radii ${x} cm and ${y} cm.`,
        bn: `${x} সেমি ও ${y} সেমি ব্যাসার্ধের দুটি বৃত্তের ক্ষেত্রফলের যোগফলের সমান ক্ষেত্রফলের বৃত্তের পরিধি কত?`,
        ans: `${2 * z}π cm`, wrong: [`${2 * (x + y)}π cm`, `${z}π cm`, `${z * z}π cm`, `${4 * z}π cm`],
        steps: [`πR² = π × ${x}² + π × ${y}²`, `R² = ${x * x} + ${y * y} = ${z * z} → R = ${z}`, `পরিধি = 2π × ${z} = ${2 * z}π সেমি`],
        trick: 'R² = r₁² + r₂² → পিথাগোরাস ত্রয়ী চেনো (3, 4 → 5); পরিধি 2πR।', fig: F2.pair({ k: 'c', r: x, lab: `${x}`, fill: true }, { k: 'c', r: y, lab: `${y}`, fill: true }, { mid: '+', C: { k: 'c', r: z, fill: true, inn: 'C = ?' } }),
      });
    },
  },
  {
    id: 'shade', lvl: 3, bn: 'ছায়াঘেরা অংশ: পাতা, ফুল, চাঁদ (lune), arbelos, ত্রিভুজের কোণে বৃত্তকলা',
    gen() {
      const mode = pick(['leaf', 'leaf', 'flower', 'lune', 'arb', 'arbp', 'trisec']);
      if (mode === 'leaf' || mode === 'flower') {
        const k = ri(1, 8), a = 14 * k, rest = mode === 'leaf' && Math.random() < 0.4;
        const nm = pick([['square', 'বর্গ'], ['square tile', 'বর্গাকার টালি'], ['square garden', 'বর্গাকার বাগান']]);
        return mk({
          en: mode === 'leaf'
            ? `In a ${nm[0]} ABCD of side ${a} cm, two quadrants of radius ${a} cm are drawn with centres A and C. Find the area of the ${rest ? 'part of the square outside the leaf-shaped overlap' : 'leaf-shaped region common to both quadrants'}. (π = 22/7)`
            : `Four semicircles are drawn inside a ${nm[0]} of side ${a} cm, each having one side of the square as diameter. Find the total area of the four petal-shaped overlapping regions. (π = 22/7)`,
          bn: mode === 'leaf'
            ? `${a} সেমি বাহুর ${nm[1]} ABCD-তে A ও C কেন্দ্র করে ${a} সেমি ব্যাসার্ধের দুটি পাদবৃত্ত আঁকা হলো। ${rest ? 'পাতা-আকৃতি অংশের বাইরে বর্গের বাকি অংশের' : 'দুই পাদবৃত্তের সাধারণ পাতা-আকৃতি অংশের'} ক্ষেত্রফল কত? (π = 22/7)`
            : `${a} সেমি বাহুর ${nm[1]}-এর ভেতরে প্রতিটি বাহুকে ব্যাস করে চারটি অর্ধবৃত্ত আঁকা হলো। চারটি পাপড়ি-আকৃতি অংশের মোট ক্ষেত্রফল কত? (π = 22/7)`,
          ans: rest ? 84 * k * k : 112 * k * k, unit: ' cm²', wrong: rest ? [112 * k * k, 42 * k * k, 196 * k * k] : [56 * k * k, 154 * k * k, 84 * k * k],
          steps: mode === 'leaf'
            ? [`একটি পাদবৃত্ত = ¼ × 22/7 × ${a}² = ${154 * k * k}`, `দুই পাদবৃত্ত − বর্গ = ${308 * k * k} − ${196 * k * k} = সাধারণ অংশ`, `পাতা = ${112 * k * k} বর্গ সেমি`, ...(rest ? [`বাকি = ${196 * k * k} − ${112 * k * k} = ${84 * k * k} বর্গ সেমি`] : [])]
            : [`r = ${a / 2}; চার অর্ধবৃত্ত = 2 × 22/7 × ${(a / 2) ** 2} = ${308 * k * k}`, `অর্ধবৃত্তগুলো মিলে বর্গ ঢাকে, পাপড়িগুলো দুবার গোনা হয়`, `পাপড়ি = ${308 * k * k} − ${196 * k * k}`, `= ${112 * k * k} বর্গ সেমি`],
          trick: 'পাতা বা চার পাপড়ি — দুটোই (π/2 − 1)a² = (4/7)a²; বাকি অংশ (3/7)a²।',
          fig: F2.leaf(a, mode === 'flower', { al: `${a}`, inn: '?' }),
        });
      }
      if (mode === 'lune') {
        const [p, q, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]]), m = ri(1, 7), P = p * m, Q = q * m, C = c * m, A = (P * Q) / 2;
        return mk({
          en: `ABC is a right triangle with ∠C = 90°, AC = ${P} cm, BC = ${Q} cm and AB = ${C} cm. Semicircles are drawn outward on AC and BC, and a semicircle on AB passing through C. Find the total area of the two crescent-shaped (lune) regions.`,
          bn: `ABC সমকোণী ত্রিভুজে ∠C = 90°, AC = ${P} সেমি, BC = ${Q} সেমি, AB = ${C} সেমি। AC ও BC-র উপর বাইরের দিকে অর্ধবৃত্ত এবং AB-র উপর C দিয়ে যাওয়া অর্ধবৃত্ত আঁকা হলো। দুটি চাঁদ-আকৃতি অংশের মোট ক্ষেত্রফল কত?`,
          ans: A, unit: ' cm²', wrong: [2 * A, A / 2, P * Q + C],
          steps: ['লুন = (AC-র অর্ধবৃত্ত + BC-র অর্ধবৃত্ত + △ABC) − AB-র অর্ধবৃত্ত', `পিথাগোরাস: AC² + BC² = AB², তাই দুই ছোট অর্ধবৃত্ত = বড় অর্ধবৃত্ত`, `লুন = △ABC = ½ × ${P} × ${Q}`, `= ${f(A)} বর্গ সেমি`],
          trick: 'Hippocrates: দুই চাঁদের মোট ক্ষেত্রফল = ত্রিভুজের ক্ষেত্রফল — π-র হিসাবই লাগে না।',
          fig: F2.lune(P, Q, { pl: `${P}`, ql: `${Q}`, cl: `${C}`, inn: '?' }),
        });
      }
      if (mode === 'arb' || mode === 'arbp') {
        const per = mode === 'arbp', i = ri(1, 6), j = ri(1, 6), a = 7 * i, b = per ? 7 * j : 2 * j;
        if (a === b) return this.gen();
        const ans = per ? 22 * (i + j) : 11 * i * j;
        return mk({
          en: `AB is a line segment and C is a point on it with AC = ${a} cm and CB = ${b} cm. Semicircles are drawn on the same side with AB, AC and CB as diameters. Find the ${per ? 'perimeter' : 'area'} of the region enclosed between the three semicircles. (π = 22/7)`,
          bn: `AB রেখাংশের উপর C বিন্দু, AC = ${a} সেমি, CB = ${b} সেমি। AB, AC ও CB-কে ব্যাস করে একই দিকে তিনটি অর্ধবৃত্ত আঁকা হলো। তিন অর্ধবৃত্তের মাঝের অংশের ${per ? 'পরিসীমা' : 'ক্ষেত্রফল'} কত? (π = 22/7)`,
          ans, unit: per ? ' cm' : ' cm²', wrong: per ? [11 * (i + j), 44 * (i + j), 22 * (i + j) + a + b] : [22 * i * j, 5.5 * i * j, 11 * i * j + 7],
          steps: per
            ? [`বড় চাপ = π × ${a + b}/2, ছোট দুটি = π × ${a}/2 ও π × ${b}/2`, `যোগ = π(${a + b}/2 + ${a}/2 + ${b}/2) = π × ${a + b}`, `= 22/7 × ${a + b} = ${ans} সেমি`]
            : [`ক্ষেত্রফল = π/8 × [(a + b)² − a² − b²] = π/8 × 2ab = πab/4`, `= 22/7 × ${a} × ${b} / 4`, `= ${f(ans)} বর্গ সেমি`],
          trick: per ? 'Arbelos-এর পরিসীমা = π × AB — শুধু বড় ব্যাস লাগে।' : 'Arbelos = πab/4 (a = AC, b = CB) — বড় অর্ধবৃত্ত আলাদা করে হিসাব নয়।',
          fig: F2.arbelos(a, b, { al: `${a}`, bl: `${b}`, inn: '?' }),
        });
      }
      const k = ri(1, 8), a = 14 * k;
      return mkS({
        en: `With each vertex of an equilateral triangle of side ${a} cm as centre, a sector of radius ${a / 2} cm is drawn inside the triangle. Find the area of the triangle not covered by the sectors. (π = 22/7)`,
        bn: `${a} সেমি বাহুর সমবাহু ত্রিভুজের প্রতিটি শীর্ষবিন্দুকে কেন্দ্র করে ${a / 2} সেমি ব্যাসার্ধের বৃত্তকলা ত্রিভুজের ভেতরে আঁকা হলো। ত্রিভুজের যে অংশ বৃত্তকলায় ঢাকা পড়েনি তার ক্ষেত্রফল কত? (π = 22/7)`,
        ans: `(${49 * k * k}√3 − ${77 * k * k}) cm²`, wrong: [`(${196 * k * k}√3 − ${77 * k * k}) cm²`, `(${49 * k * k}√3 − ${154 * k * k}) cm²`, `(${98 * k * k}√3 − ${77 * k * k}) cm²`, `(${49 * k * k}√3 − ${f(38.5 * k * k)}) cm²`],
        steps: [`ত্রিভুজ = (√3/4) × ${a}² = ${49 * k * k}√3`, `তিনটি 60° বৃত্তকলা = একটি অর্ধবৃত্ত = ½ × 22/7 × ${(a / 2) ** 2} = ${77 * k * k}`, `বাকি = (${49 * k * k}√3 − ${77 * k * k}) বর্গ সেমি`],
        trick: 'তিন কোণের 60° + 60° + 60° = 180° = একটা অর্ধবৃত্ত; উত্তর (√3/4)a² − πa²/8।',
        fig: F2.circ3(a / 2, { tri: true, rl: `${a / 2}`, al: `${a}`, inn: '?' }),
      });
    },
  },
  {
    id: 'inshape', lvl: 2, bn: 'অন্তর্লিখিত চিত্র: ত্রিভুজের অন্তর্বৃত্ত, অর্ধবৃত্তে বর্গ/ত্রিভুজ, ষড়ভুজ',
    gen() {
      const mode = pick(['rtr', 'rtrem', 'sqsemi', 'sqq', 'trisemi', 'hex', 'hexc']);
      if (mode === 'rtr') {
        const [p, q, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), m = ri(1, 6), P = p * m, Q = q * m, C = c * m, r = (P + Q - C) / 2;
        return mk({
          en: `Find the radius of the circle inscribed in a right-angled triangle whose sides are ${P} cm, ${Q} cm and ${C} cm.`,
          bn: `${P} সেমি, ${Q} সেমি ও ${C} সেমি বাহুর সমকোণী ত্রিভুজের অন্তর্বৃত্তের ব্যাসার্ধ কত?`,
          ans: r, unit: ' cm', wrong: [C / 2, (P + Q + C) / 2 - r, 2 * r],
          steps: ['সমকোণী ত্রিভুজে r = (a + b − c)/2 (c = অতিভুজ)', `= (${P} + ${Q} − ${C})/2`, `= ${f(r)} সেমি`],
          trick: 'r = (দুই লম্ব বাহু − অতিভুজ)/2; বিকল্প: r = ক্ষেত্রফল ÷ s। পরিব্যাসার্ধ = অতিভুজ/2 — ফাঁদ।',
          fig: F2.rtin(P, Q, r, false, { pl: `${P}`, ql: `${Q}`, cl: `${C}`, inn: 'r = ?' }),
        });
      }
      if (mode === 'rtrem') {
        const k = ri(1, 6);
        return mk({
          en: `A circle is inscribed in a right triangle with sides ${21 * k} cm, ${28 * k} cm and ${35 * k} cm. Find the area of the triangle lying outside the circle. (π = 22/7)`,
          bn: `${21 * k} সেমি, ${28 * k} সেমি ও ${35 * k} সেমি বাহুর সমকোণী ত্রিভুজে একটি বৃত্ত অন্তর্লিখিত। ত্রিভুজের যে অংশ বৃত্তের বাইরে তার ক্ষেত্রফল কত? (π = 22/7)`,
          ans: 140 * k * k, unit: ' cm²', wrong: [294 * k * k, 154 * k * k, 448 * k * k],
          steps: [`r = (${21 * k} + ${28 * k} − ${35 * k})/2 = ${7 * k}`, `ত্রিভুজ = ½ × ${21 * k} × ${28 * k} = ${294 * k * k}`, `বৃত্ত = 22/7 × ${7 * k}² = ${154 * k * k}`, `বাকি = ${140 * k * k} বর্গ সেমি`],
          trick: 'আগে r = (a + b − c)/2, তারপর ত্রিভুজ − πr²।',
          fig: F2.rtin(21 * k, 28 * k, 7 * k, true, { pl: `${21 * k}`, ql: `${28 * k}`, cl: `${35 * k}`, inn: '?' }),
        });
      }
      if (mode === 'sqsemi' || mode === 'sqq') {
        const semi = mode === 'sqsemi', r = semi ? 5 * ri(1, 8) : 2 * ri(1, 15), A = semi ? (4 * r * r) / 5 : (r * r) / 2;
        return mk({
          en: semi ? `A square is inscribed in a semicircle of radius ${r} cm, with one side on the diameter. Find the area of the square.` : `A square is inscribed in a quadrant of radius ${r} cm, with one vertex at the centre and the opposite vertex on the arc. Find the area of the square.`,
          bn: semi ? `${r} সেমি ব্যাসার্ধের অর্ধবৃত্তে একটি বর্গ অন্তর্লিখিত, যার একটি বাহু ব্যাসের উপর। বর্গের ক্ষেত্রফল কত?` : `${r} সেমি ব্যাসার্ধের পাদবৃত্তে একটি বর্গ অন্তর্লিখিত — এক শীর্ষ কেন্দ্রে, বিপরীত শীর্ষ চাপের উপর। বর্গের ক্ষেত্রফল কত?`,
          ans: A, unit: ' cm²', wrong: semi ? [r * r, (r * r) / 2, 2 * r * r] : [r * r, (r * r) / 4, (4 * r * r) / 5],
          steps: semi ? ['বাহু a হলে কেন্দ্র থেকে উপরের কোণ: (a/2)² + a² = r²', `5a²/4 = ${r * r}`, `a² = 4 × ${r * r}/5 = ${f(A)} বর্গ সেমি`] : ['বর্গের কর্ণ = ব্যাসার্ধ', `ক্ষেত্রফল = কর্ণ²/2 = ${r * r}/2`, `= ${f(A)} বর্গ সেমি`],
          trick: semi ? 'অর্ধবৃত্তে বর্গ = (4/5)r²; পুরো বৃত্তে বর্গ = 2r² — গুলিয়ো না।' : 'পাদবৃত্তে বর্গ: কর্ণ = r, তাই ক্ষেত্রফল r²/2।',
          fig: F2.semiIn(r, semi ? 'sq' : 'q', { rl: `${r}`, inn: '?' }),
        });
      }
      if (mode === 'trisemi') {
        const k = ri(1, 10), r = 7 * k, seg = Math.random() < 0.5;
        return mk({
          en: seg ? `The largest triangle is inscribed in a semicircle of radius ${r} cm. Find the area of the semicircle lying outside the triangle. (π = 22/7)` : `Find the area of the largest triangle that can be inscribed in a semicircle of radius ${r} cm.`,
          bn: seg ? `${r} সেমি ব্যাসার্ধের অর্ধবৃত্তে সবচেয়ে বড় ত্রিভুজ অন্তর্লিখিত। ত্রিভুজের বাইরে অর্ধবৃত্তের অংশের ক্ষেত্রফল কত? (π = 22/7)` : `${r} সেমি ব্যাসার্ধের অর্ধবৃত্তে অন্তর্লিখিত সবচেয়ে বড় ত্রিভুজের ক্ষেত্রফল কত?`,
          ans: seg ? 28 * k * k : r * r, unit: ' cm²', wrong: seg ? [77 * k * k, 49 * k * k, 56 * k * k] : [2 * r * r, (r * r) / 2, 77 * k * k],
          steps: ['সবচেয়ে বড় ত্রিভুজ: ভূমি = ব্যাস 2r, উচ্চতা = r', `ত্রিভুজ = ½ × ${2 * r} × ${r} = ${r * r}`, ...(seg ? [`অর্ধবৃত্ত = ½ × 22/7 × ${r * r} = ${77 * k * k}`, `বাইরের অংশ = ${77 * k * k} − ${r * r} = ${28 * k * k} বর্গ সেমি`] : [`= ${r * r} বর্গ সেমি`])],
          trick: seg ? 'বাইরের অংশ = (π/2 − 1)r² = (4/7)r² সরাসরি।' : 'অর্ধবৃত্তে সবচেয়ে বড় ত্রিভুজ = r² (ভূমি 2r, উচ্চতা r)।',
          fig: F2.semiIn(r, 'tri', { rl: `${r}`, seg, inn: seg ? '' : '?' }),
        });
      }
      if (mode === 'hex') {
        const k = ri(1, 12), a = 2 * k, per = Math.random() < 0.4;
        return mkS({
          en: per ? `The perimeter of a regular hexagon is ${6 * a} cm. Find its area.` : `Find the area of a regular hexagon of side ${a} cm.`,
          bn: per ? `একটি সুষম ষড়ভুজের পরিসীমা ${6 * a} সেমি। এর ক্ষেত্রফল কত?` : `${a} সেমি বাহুর সুষম ষড়ভুজের ক্ষেত্রফল কত?`,
          ans: `${6 * k * k}√3 cm²`, wrong: [`${k * k}√3 cm²`, `${3 * k * k}√3 cm²`, `${12 * k * k}√3 cm²`, `${6 * k * k}√2 cm²`],
          steps: [...(per ? [`বাহু = ${6 * a}/6 = ${a}`] : []), 'ষড়ভুজ = 6টি সমবাহু ত্রিভুজ = 6 × (√3/4)a² = (3√3/2)a²', `= (3√3/2) × ${a * a}`, `= ${6 * k * k}√3 বর্গ সেমি`],
          trick: 'ষড়ভুজ = 6 × সমবাহু ত্রিভুজ: (3√3/2)a²; পরিবৃত্তের ব্যাসার্ধ = বাহু।',
          fig: F2.hex(a, false, { al: per ? `P = ${6 * a}` : `${a}`, inn: '?' }),
        });
      }
      const k = ri(1, 6), a = 7 * k, H = 73.5 * k * k;
      return mkS({
        en: `A regular hexagon of side ${a} cm is inscribed in a circle. Find the area of the circle lying outside the hexagon. (π = 22/7)`,
        bn: `${a} সেমি বাহুর সুষম ষড়ভুজ একটি বৃত্তে অন্তর্লিখিত। ষড়ভুজের বাইরে বৃত্তের অংশের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: `(${154 * k * k} − ${f(H)}√3) cm²`, wrong: [`(${154 * k * k} − ${f(H / 3)}√3) cm²`, `(${616 * k * k} − ${f(H)}√3) cm²`, `(${154 * k * k} − ${f(2 * H)}√3) cm²`, `(${f(H)}√3 − ${77 * k * k}) cm²`],
        steps: [`পরিবৃত্তের ব্যাসার্ধ = বাহু = ${a}; বৃত্ত = 22/7 × ${a * a} = ${154 * k * k}`, `ষড়ভুজ = (3√3/2) × ${a * a} = ${f(H)}√3`, `বাইরের অংশ = (${154 * k * k} − ${f(H)}√3) বর্গ সেমি`],
        trick: 'সুষম ষড়ভুজে R = a — তাই উত্তর πa² − (3√3/2)a²।',
        fig: F2.hex(a, true, { al: `${a}`, inn: '?' }),
      });
    },
  },
];

const G = (body, label, h = 190) => `<svg viewBox="0 0 340 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_RECT = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5"><rect x="40" y="30" width="220" height="120"/></g><path d="M40 150L260 30" stroke="var(--c)" stroke-width="2.5" stroke-dasharray="6 4"/><g fill="currentColor"><text x="130" y="174">দৈর্ঘ্য l</text><text x="268" y="96">প্রস্থ b</text><text x="150" y="82" fill="var(--c)">কর্ণ</text></g>`,
  'আয়তক্ষেত্র: দৈর্ঘ্য l, প্রস্থ b এবং কর্ণ',
);
const FIG_QUAD = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M30 150L120 150L160 40L70 40Z"/><path d="M250 30L310 95L250 160L190 95Z"/></g><path d="M70 40V150" stroke="var(--c)" stroke-width="2" stroke-dasharray="5 4"/><path d="M250 30V160M190 95H310" stroke="var(--c)" stroke-width="2" stroke-dasharray="5 4"/><g fill="currentColor"><text x="60" y="174">ভূমি b</text><text x="76" y="100">h</text><text x="256" y="66">d₁</text><text x="276" y="90">d₂</text><text x="40" y="22">সামান্তরিক</text><text x="222" y="186">রম্বস</text></g>`,
  'সামান্তরিক (ভূমি b, উচ্চতা h) এবং রম্বস (কর্ণ d₁, d₂)',
);
const FIG_SECT = G(
  `<circle cx="110" cy="95" r="70" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M110 95L180 95A70 70 0 0 0 145 34.4Z" fill="var(--c)" fill-opacity=".25" stroke="var(--c)" stroke-width="2.5"/><circle cx="270" cy="95" r="60" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="270" cy="95" r="35" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M270 95H330M270 95L245.3 119.7" stroke="var(--c)" stroke-width="2"/><g fill="currentColor"><text x="122" y="88">θ</text><text x="140" y="112">r</text><text x="300" y="90">R</text><text x="246" y="106">r</text><text x="80" y="185">বৃত্তকলা</text><text x="250" y="185">বলয়</text></g>`,
  'বৃত্তকলা: ব্যাসার্ধ r, কেন্দ্রস্থ কোণ θ; বলয়: বাইরের ব্যাসার্ধ R, ভিতরের ব্যাসার্ধ r',
);
const FIG_PATH = G(
  `<rect x="40" y="25" width="260" height="140" fill="var(--c)" fill-opacity=".25" stroke="currentColor" stroke-width="2.5"/><rect x="65" y="50" width="210" height="90" fill="none" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor"><text x="150" y="100">l × b</text><text x="44" y="42" font-size="13">w</text><text x="110" y="184">(l + 2w) × (b + 2w)</text></g>`,
  'l × b বাগানের বাইরে চারপাশে w চওড়া রাস্তা',
);

const lessons = [
  {
    t: 'আয়তক্ষেত্র ও বর্গক্ষেত্র', lvl: 1, drill: ['rect', 'square', 'rectr', 'rectsq'],
    points: [
      'আয়তক্ষেত্র: ক্ষেত্রফল = l × b, পরিসীমা = 2(l + b), কর্ণ = √(l² + b²)।',
      'বর্গক্ষেত্র: ক্ষেত্রফল = a², পরিসীমা = 4a, কর্ণ = a√2; ক্ষেত্রফল = কর্ণ²/2।',
      'বাহুর অনুপাত p : q দিলে px ও qx ধরে x বের করো।',
      'একক: 1 m² = 10,000 cm², 1 হেক্টর = 10,000 m², 1 km² = 100 হেক্টর।',
    ],
    fig: FIG_RECT,
    formula: ['A = l × b', 'P = 2(l + b)', 'd = √(l² + b²)', 'Square: A = a² = d²/2, P = 4a', '(l − a)(b + c) square: s = ac/(a − c)'],
    exs: [
      { fig: F2.rect(15, 8, { bl: '15', sl: 'b', top: 'P = 46', inn: 'A = ?' }), q: 'একটি আয়তক্ষেত্রের পরিসীমা 46 মি, দৈর্ঘ্য 15 মি। ক্ষেত্রফল কত?', steps: ['l + b = 46/2 = 23', 'b = 23 − 15 = 8 মি', 'ক্ষেত্রফল = 15 × 8 = 120 বর্গমিটার'] },
      { q: 'দৈর্ঘ্য : প্রস্থ = 5 : 3, পরিসীমা 96 মি। ক্ষেত্রফল?', steps: ['2(5x + 3x) = 96 → x = 6', 'দৈর্ঘ্য 30, প্রস্থ 18', 'ক্ষেত্রফল = 540 বর্গমিটার'] },
    ],
  },
  {
    t: 'ত্রিভুজের ক্ষেত্রফল', lvl: 1, drill: ['tri', 'eqiso', 'inshape'],
    points: [
      'যেকোনো ত্রিভুজ: ½ × ভূমি × উচ্চতা; তিন বাহু জানা থাকলে হেরন।',
      'সমবাহু ত্রিভুজ: ক্ষেত্রফল (√3/4)a², উচ্চতা (√3/2)a, ক্ষেত্রফল = h²/√3।',
      'সমদ্বিবাহু ত্রিভুজ (সমান বাহু a, ভূমি b): উচ্চতা √(a² − b²/4), ক্ষেত্রফল (b/4)√(4a² − b²)।',
      'সমকোণী ত্রিভুজ: ক্ষেত্রফল = ½ × দুই লম্ব বাহুর গুণফল।',
    ],
    formula: ['Area = ½ × b × h', 'Heron: √[s(s − a)(s − b)(s − c)]', 'Equilateral: (√3/4)a²', 'Isosceles: (b/4)√(4a² − b²)'],
    exs: [
      { fig: F2.tri(triS(13, 13, 10), { ab: '10', bc: '13', ca: '13', tk: [[1, 2, 1], [2, 0, 1]], inn: '?', fill: true }), q: 'সমদ্বিবাহু ত্রিভুজের সমান বাহু 13 সেমি, ভূমি 10 সেমি। ক্ষেত্রফল?', steps: ['অর্ধ-ভূমি 5, উচ্চতা = √(169 − 25) = 12', '½ × 10 × 12', '= 60 বর্গ সেমি'] },
      { q: 'সমবাহু ত্রিভুজের ক্ষেত্রফল 16√3। পরিসীমা?', steps: ['(√3/4)a² = 16√3 → a² = 64', 'a = 8', 'পরিসীমা = 24 সেমি'] },
    ],
  },
  {
    t: 'সামান্তরিক, রম্বস ও ট্রাপিজিয়াম', lvl: 1, drill: ['quad', 'trap'],
    points: [
      'সামান্তরিক = ভূমি × উচ্চতা (½ নেই)।',
      'রম্বস = ½ × d₁ × d₂; বাহু = √[(d₁/2)² + (d₂/2)²]।',
      'ট্রাপিজিয়াম = ½ × (সমান্তরাল বাহুর যোগফল) × উচ্চতা।',
      'কোণ ও কর্ণের বিস্তারিত নিয়ম "চতুর্ভুজ ও বহুভুজ" অধ্যায়ে।',
    ],
    fig: FIG_QUAD,
    formula: ['Parallelogram = b × h', 'Rhombus = ½ × d₁ × d₂', 'Trapezium = ½(a + b)h'],
    exs: [
      { fig: F2.rhom(16, 12, { l1: 'd₁ = 16', l2: 'd₂ = 12', side: '?' }), q: 'রম্বসের কর্ণ 16 সেমি ও 12 সেমি। বাহু ও ক্ষেত্রফল?', steps: ['অর্ধ-কর্ণ 8 ও 6', 'বাহু = √(64 + 36) = 10 সেমি', 'ক্ষেত্রফল = ½ × 16 × 12 = 96 বর্গ সেমি'] },
    ],
  },
  {
    t: 'বৃত্ত, অর্ধবৃত্ত ও পাদবৃত্ত', lvl: 1, drill: ['circle', 'semi', 'cdiff', 'circx'],
    points: [
      'পরিধি = 2πr = πd; ক্ষেত্রফল = πr²। π = 22/7 নিলে r-কে 7-এর গুণিতক রাখলে হিসাব সহজ।',
      'অর্ধবৃত্ত: ক্ষেত্রফল πr²/2, পরিসীমা πr + 2r = 36r/7।',
      'পাদবৃত্ত (quadrant): ক্ষেত্রফল πr²/4, পরিসীমা πr/2 + 2r = 25r/7।',
      'পরিধি ও ব্যাসের অন্তর = 30r/7, যোগফল = 58r/7; পরিধি − ব্যাসার্ধ = 37r/7।',
      'ক্ষেত্রফল ও পরিধির মান সমান হলে r = 2।',
    ],
    table: [['r = 7', 'A 154, C 44'], ['r = 14', 'A 616, C 88'], ['r = 21', 'A 1386, C 132'], ['r = 3.5', 'A 38.5, C 22']],
    formula: ['C = 2πr', 'A = πr²', 'Semicircle: P = πr + 2r = 36r/7', 'Quadrant: P = πr/2 + 2r = 25r/7', 'C − d = 30r/7', 'A₁ : A₂ = r₁² : r₂² = C₁² : C₂²', 'Equal to sum of areas: R² = r₁² + r₂²'],
    exs: [
      { q: 'বৃত্তের পরিধি ব্যাসের চেয়ে 30 সেমি বেশি। ব্যাসার্ধ?', steps: ['30r/7 = 30', 'r = 7 সেমি', 'যাচাই: 44 − 14 = 30'] },
      { fig: F2.semi(14, false, { rl: '14', per: true, inn: 'P = ?' }), q: '14 সেমি ব্যাসার্ধের অর্ধবৃত্তের পরিসীমা?', steps: ['πr = 22/7 × 14 = 44', 'ব্যাস = 28', 'পরিসীমা = 72 সেমি'] },
    ],
  },
  {
    t: 'রাস্তা, টালি ও খরচ', lvl: 2, drill: ['path', 'tiles', 'cost', 'rectsq'],
    points: [
      'বাইরে চারপাশে w চওড়া রাস্তা: (l + 2w)(b + 2w) − lb = 2w(l + b + 2w)।',
      'ভিতরে চারপাশে রাস্তা: lb − (l − 2w)(b − 2w) = 2w(l + b − 2w)।',
      'মাঝখানে আড়াআড়ি দুই রাস্তা: w(l + b) − w² (মোড়ের বর্গ একবার বাদ)।',
      'বেড়া/সীমানা → পরিসীমা × হার; মেঝে/রং/ঘাস → ক্ষেত্রফল × হার; কার্পেটের দৈর্ঘ্য = ক্ষেত্রফল ÷ চওড়া।',
      'সবচেয়ে বড় বর্গাকার টালির বাহু = HCF(l, b); টালির সংখ্যা = মেঝের ক্ষেত্রফল ÷ টালির ক্ষেত্রফল।',
    ],
    fig: FIG_PATH,
    formula: ['Outer path = 2w(l + b + 2w)', 'Inner path = 2w(l + b − 2w)', 'Cross roads = w(l + b) − w²', 'Largest square tile = HCF(l, b)', 'Carpet length = Area ÷ width', 'Tiles with x% extra = N × (100 + x)/100'],
    exs: [
      { fig: F2.road(40, 25, 2.5, 'out', { ll: '40', bl: '25', wl: '2.5' }), q: '40 মি × 25 মি বাগানের বাইরে চারপাশে 2.5 মি রাস্তা। ক্ষেত্রফল?', steps: ['2w(l + b + 2w) = 5 × (40 + 25 + 5)', '= 5 × 70', '= 350 বর্গমিটার'] },
      { q: '6 মি × 4.5 মি মেঝেতে সবচেয়ে বড় বর্গাকার টালি কত সেমি? কয়টি লাগবে?', steps: ['HCF(600, 450) = 150 সেমি', 'সংখ্যা = (600 × 450)/(150 × 150)', '= 4 × 3 = 12টি'] },
    ],
  },
  {
    t: 'বলয়, চাকা ও ঘড়ির কাঁটা', lvl: 2, drill: ['ring', 'wheel', 'hand', 'circx'],
    points: [
      'বলয় (ring) = π(R² − r²) = π(R + r)(R − r); বৃত্তাকার পথের চওড়া w = R − r।',
      'চাকা এক ঘূর্ণনে এক পরিধি এগোয়: ঘূর্ণন = দূরত্ব ÷ 2πr।',
      'গতি (কিমি/ঘণ্টা) = rpm × পরিধি (সেমি) × 60 ÷ 1,00,000।',
      'মিনিটের কাঁটা প্রতি মিনিটে 6° ঘোরে; ঘণ্টার কাঁটা প্রতি ঘণ্টায় 30°। ঘোরা অংশ = বৃত্তকলা।',
    ],
    formula: ['Ring = π(R + r)(R − r)', 'Path % increase = (R² − r²)/r² × 100', 'Radius from fencing: r = (Cost ÷ rate) × 7/44', 'Revolutions = Distance ÷ (2πr)', 'Minute hand: θ = 6° × t (min)', 'Hour hand: θ = 30° × t (hr)'],
    exs: [
      { q: '35 সেমি ব্যাসার্ধের চাকা 1.1 কিমি যেতে কতবার ঘোরে?', steps: ['পরিধি = 2 × 22/7 × 35 = 220 সেমি', '1.1 কিমি = 1,10,000 সেমি', 'ঘূর্ণন = 1,10,000 ÷ 220 = 500'] },
      { fig: F2.clock(14, 90, { rl: '14', inn: '?' }), q: '14 সেমি মিনিটের কাঁটা 15 মিনিটে কত ক্ষেত্রফল ঘোরে?', steps: ['θ = 90°', '¼ × 22/7 × 196', '= 154 বর্গ সেমি'] },
    ],
  },
  {
    t: 'বৃত্তকলা, বৃত্তাংশ ও মিশ্র চিত্র', lvl: 3, drill: ['sector', 'segment', 'combo', 'inscr2', 'shade'],
    points: [
      'বৃত্তকলা = (θ/360) × πr²; চাপ = (θ/360) × 2πr; বৃত্তকলার পরিসীমা = চাপ + 2r।',
      'ক্ষুদ্র বৃত্তাংশ = বৃত্তকলা − △OAB = (θ/360)πr² − ½r² sin θ; বৃহৎ বৃত্তাংশ = বৃত্ত − ক্ষুদ্র।',
      'বর্গের চার কোণে চার পাদবৃত্ত = একটি পুরো বৃত্ত; বাকি = a² − πr²।',
      'তিনটি সমান বৃত্ত পরস্পর ছুঁলে মাঝের অংশ = (√3 − π/2)r²।',
      'বৃত্তে বর্গ: 2r²; বর্গে বৃত্ত: r = a/2; সমবাহু ত্রিভুজে অন্তর্বৃত্ত πa²/12, পরিবৃত্ত πa²/3।',
    ],
    fig: FIG_SECT,
    formula: ['Sector = (θ/360)πr²', 'Segment = (θ/360)πr² − ½r² sin θ', '90° minor segment = (π/4 − ½)r²', 'Three touching circles: gap = (√3 − π/2)r²', 'Square with 4 quadrants: a² − πr²'],
    exs: [
      { fig: F2.segm(14, 90, false, { rl: '14', inn: '?' }), q: '14 সেমি ব্যাসার্ধে 90° জ্যার ক্ষুদ্র বৃত্তাংশ?', steps: ['বৃত্তকলা = ¼ × 616 = 154', '△ = ½ × 14 × 14 = 98', 'বৃত্তাংশ = 56 বর্গ সেমি'] },
      { fig: F2.circ3(7, { rl: '7', inn: '?' }), q: '7 সেমি ব্যাসার্ধের তিন বৃত্ত পরস্পর ছোঁয়। মাঝের অংশ?', steps: ['কেন্দ্রের ত্রিভুজ: বাহু 14, ক্ষেত্রফল 49√3', 'তিন 60° বৃত্তকলা = অর্ধবৃত্ত = 77', 'উত্তর = (49√3 − 77) ≈ 7.87 বর্গ সেমি'] },
    ],
  },
  {
    t: '% পরিবর্তন ও তার বাঁকানো', lvl: 3, drill: ['pct', 'keep', 'wire'],
    points: [
      'দুই মাত্রা a% ও b% বদলালে ক্ষেত্রফল বদলায় (a + b + ab/100)% (কমলে ঋণাত্মক)।',
      'বর্গ বা বৃত্তে একই মাত্রা দুবার: 2a + a²/100।',
      'ক্ষেত্রফল একই রাখতে: একটা x% বাড়লে অন্যটা x/(100 + x) × 100% কমাতে হয়; x% কমলে x/(100 − x) × 100% বাড়াতে হয়।',
      'ক্ষেত্রফলের গুণক জানা থাকলে বাহুর গুণক = তার বর্গমূল (যেমন +44% → বাহু +20%)।',
      'তার বাঁকালে দৈর্ঘ্য (পরিসীমা) একই থাকে: বৃত্তের পরিধি = বর্গ/আয়তের পরিসীমা।',
    ],
    formula: ['Net % = a + b + ab/100', 'Same area: y = 100x/(100 + x)', 'Side factor = √(Area factor)', 'Wire: 2πr = 4a = 2(l + b)', 'Same perimeter: circle : square area = 14 : 11'],
    exs: [
      { q: 'বর্গের প্রতিটি বাহু 10% বাড়লে ক্ষেত্রফল কত % বাড়ে?', steps: ['a = b = 10', '10 + 10 + (10 × 10)/100', '= 21% বৃদ্ধি'] },
      { q: 'দৈর্ঘ্য 25% বাড়ালে ক্ষেত্রফল একই রাখতে প্রস্থ কত % কমাতে হবে?', steps: ['25/(100 + 25) × 100', '= 25/125 × 100', '= 20%'] },
      { fig: F2.pair({ k: 'c', r: 28, lab: '28' }, { k: 's', a: 44, fill: true, inn: '?' }), q: '28 সেমি ব্যাসার্ধের বৃত্তাকার তার বর্গ বানালে বর্গের ক্ষেত্রফল?', steps: ['তার = 2 × 22/7 × 28 = 176', 'বাহু = 44', 'ক্ষেত্রফল = 1936 বর্গ সেমি'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['shade', 'combo', 'segment', 'inshape', 'pct'],
    points: [
      'π = 22/7 প্রশ্নে r = 7k ধরে নাও: পরিধি 44k, ক্ষেত্রফল 154k², অর্ধবৃত্তের পরিসীমা 36k, পাদবৃত্তের 25k — গুণ না করে মুখে।',
      'ছায়াঘেরা অংশ = (যা দেখা যাচ্ছে তার বড় চিত্র) − (সাদা অংশ)। আগে চিত্রটা টুকরো করে নাম দাও: বর্গ, পাদবৃত্ত, ত্রিভুজ।',
      'টুকরো জোড়া দাও: চার কোণের চার পাদবৃত্ত = এক বৃত্ত; তিন 60° বৃত্তকলা = অর্ধবৃত্ত; দুই প্রান্তের অর্ধবৃত্ত = এক বৃত্ত।',
      'মুখস্থ ফল: বর্গে পাতা/চার পাপড়ি = (4/7)a²; বর্গে বৃত্ত কাটলে বাকি (3/14)a²; 90° ক্ষুদ্র বৃত্তাংশ = 2r²/7; তিন স্পর্শকারী বৃত্তের ফাঁক = (√3 − π/2)r²।',
      'Hippocrates: সমকোণী ত্রিভুজের বাহুগুলোর উপর অর্ধবৃত্তে দুই চাঁদের যোগফল = ত্রিভুজের ক্ষেত্রফল; arbelos = πab/4, পরিসীমা = π × AB।',
      'অপশন বাদ দাও: π = 22/7 প্রশ্নে উত্তর প্রায়ই 11, 7 বা 22-এর গুণিতক; √3 থাকলে উত্তরও √3-যুক্ত; ক্ষেত্রফলের একক সবসময় বর্গ।',
      '% প্রশ্নে 100 ধরে নাও (বাহু 10 → ক্ষেত্রফল 100): বাহু +20% → 12² = 144 → +44%। আর ক্ষেত্রফল একই রাখতে x/(100 + x)।',
      'অনুপাত-স্কেলিং: দৈর্ঘ্য k গুণ → ক্ষেত্রফল k² গুণ। 13-14-15 = 84 জানা থাকলে 26-28-30 = 336 এক মুহূর্তে।',
    ],
    formula: ['r = 7k: C = 44k, A = 154k²', 'Leaf / 4 petals = (π/2 − 1)a² = (4/7)a²', 'Square − incircle = (3/14)a²', '90° segment = 2r²/7', 'Three touching circles gap = (√3 − π/2)r²', 'Lunes = area of right triangle', 'Arbelos = πab/4, perimeter = π(a + b)', 'Inradius (right △) = (a + b − c)/2'],
    exs: [
      { fig: F2.leaf(14, false, { al: '14', inn: '?' }), q: '14 সেমি বাহুর বর্গে দুই বিপরীত কোণে কেন্দ্র রেখে 14 সেমি ব্যাসার্ধের পাদবৃত্ত। মাঝের পাতার ক্ষেত্রফল?', steps: ['দুই পাদবৃত্ত − বর্গ = পাতা', '154 + 154 − 196', '= 112 বর্গ সেমি (= 4/7 × 196)'] },
      { fig: F2.quad4(28, false, { rl: '14', al: '28', inn: '?' }), q: '28 সেমি বাহুর বর্গের চার কোণে 14 সেমি পাদবৃত্ত কাটা হলো। বাকি অংশ?', steps: ['চার পাদবৃত্ত = একটি বৃত্ত (r = 14) = 616', 'বর্গ = 784', 'বাকি = 168 = (3/14) × 784'] },
      { fig: F2.lune(21, 28, { pl: '21', ql: '28', cl: '35', inn: '?' }), q: 'সমকোণী ত্রিভুজের বাহু 21, 28, 35 সেমি; তিন বাহুর উপর অর্ধবৃত্ত। দুই চাঁদের মোট ক্ষেত্রফল?', steps: ['দুই ছোট অর্ধবৃত্ত = বড় অর্ধবৃত্ত (পিথাগোরাস)', 'চাঁদ = ত্রিভুজ', '= ½ × 21 × 28 = 294 বর্গ সেমি'] },
    ],
  },
];

const calcs = [
  {
    id: 'circle', name: 'বৃত্ত (π = 22/7)', fields: [{ k: 'r', l: 'ব্যাসার্ধ', d: 14 }],
    run: ({ r }) => (r > 0 ? { ans: `ক্ষেত্রফল ${f(PI * r * r)}, পরিধি ${f(2 * PI * r)}`, steps: [`ক্ষেত্রফল = 22/7 × ${f(r)}² = 22/7 × ${f(r * r)}`, `= ${f(PI * r * r)}`, `পরিধি = 2 × 22/7 × ${f(r)} = ${f(2 * PI * r)}`, `অর্ধবৃত্তের পরিসীমা = ${f(PI * r + 2 * r)}, পাদবৃত্তের পরিসীমা = ${f((PI * r) / 2 + 2 * r)}`] } : null),
  },
  {
    id: 'segment', name: 'বৃত্তকলা ও বৃত্তাংশ', fields: [{ k: 'r', l: 'ব্যাসার্ধ', d: 14 }, { k: 't', l: 'কেন্দ্রস্থ কোণ θ (°)', d: 90 }],
    run: ({ r, t }) => {
      if (!(r > 0 && t > 0 && t < 360)) return null;
      const S = (t / 360) * PI * r * r, T = 0.5 * r * r * Math.sin((t * Math.PI) / 180), L = (t / 360) * 2 * PI * r;
      return { ans: `বৃত্তকলা ${f(S)}, বৃত্তাংশ ${f(S - T)}`, steps: [`বৃত্তকলা = (${f(t)}/360) × 22/7 × ${f(r * r)} = ${f(S)}`, `চাপ = ${f(L)}, বৃত্তকলার পরিসীমা = ${f(L + 2 * r)}`, `△OAB = ½r² sin θ = ${f(T)}`, `বৃত্তাংশ = ${f(S)} − ${f(T)} = ${f(S - T)}`] };
    },
  },
  {
    id: 'path', name: 'আয়তক্ষেত্রের চারপাশে রাস্তা', fields: [{ k: 'l', l: 'দৈর্ঘ্য', d: 40 }, { k: 'b', l: 'প্রস্থ', d: 25 }, { k: 'w', l: 'রাস্তার চওড়া', d: 2.5 }],
    run: ({ l, b, w }) => {
      if (!(l > 0 && b > 0 && w > 0) || 2 * w >= Math.min(l, b)) return null;
      const out = (l + 2 * w) * (b + 2 * w) - l * b, inn = l * b - (l - 2 * w) * (b - 2 * w), cr = w * (l + b) - w * w;
      return { ans: `বাইরে ${f(out)}, ভিতরে ${f(inn)}, আড়াআড়ি ${f(cr)}`, steps: [`বাইরে: ${f(l + 2 * w)} × ${f(b + 2 * w)} − ${f(l * b)} = ${f(out)}`, `ভিতরে: ${f(l * b)} − ${f(l - 2 * w)} × ${f(b - 2 * w)} = ${f(inn)}`, `আড়াআড়ি: ${f(w)} × (${f(l)} + ${f(b)}) − ${f(w)}² = ${f(cr)}`] };
    },
  },
  {
    id: 'tri', name: 'ত্রিভুজ (তিন বাহু)', fields: [{ k: 'a', l: 'বাহু a', d: 13 }, { k: 'b', l: 'বাহু b', d: 13 }, { k: 'c', l: 'বাহু c', d: 10 }],
    run: ({ a, b, c }) => {
      const s = (a + b + c) / 2, p = s * (s - a) * (s - b) * (s - c);
      if (!(a > 0 && b > 0 && c > 0) || p <= 0) return null;
      return { ans: `ক্ষেত্রফল ${f(Math.sqrt(p))}`, steps: [`s = ${f(s)}`, `ক্ষেত্রফল = √(${f(s)} × ${f(s - a)} × ${f(s - b)} × ${f(s - c)}) = ${f(Math.sqrt(p))}`, `পরিসীমা = ${f(a + b + c)}`, `c-এর উপর উচ্চতা = 2 × ক্ষেত্রফল ÷ c = ${f((2 * Math.sqrt(p)) / c)}`] };
    },
  },
  {
    id: 'pct', name: 'ক্ষেত্রফলের % পরিবর্তন', fields: [{ k: 'a', l: 'প্রথম মাত্রার পরিবর্তন % (কমলে −)', d: 20 }, { k: 'b', l: 'দ্বিতীয় মাত্রার পরিবর্তন % (কমলে −)', d: -10 }],
    run: ({ a, b }) => {
      if (!isFinite(a) || !isFinite(b) || a <= -100 || b <= -100) return null;
      const n = a + b + (a * b) / 100;
      return { ans: `${f(Math.abs(n))}% ${n >= 0 ? 'বৃদ্ধি' : 'হ্রাস'}`, steps: ['নিট = a + b + ab/100', `= ${f(a)} + (${f(b)}) + (${f(a)} × ${f(b)})/100`, `= ${f(a + b)} + (${f((a * b) / 100)})`, `= ${f(n)}%`] };
    },
  },
];

const notes = {
  concept: [
    'পরিমিতিতে দুটো জিনিস মাপি: সীমানার দৈর্ঘ্য (পরিসীমা/পরিধি — বেড়া, তার, চাকার ঘোরা) আর ভেতরের জায়গা (ক্ষেত্রফল — মেঝে, রং, ঘাস, টালি)।',
    'প্রশ্ন পড়েই ঠিক করো কোনটা লাগবে: "fence / wire / boundary / revolutions" → পরিসীমা; "floor / paint / carpet / tiles / grass" → ক্ষেত্রফল।',
    'জটিল চিত্র = সরল চিত্রের যোগ বা বিয়োগ: রাস্তা = বড় আয়ত − ছোট আয়ত, বৃত্তাংশ = বৃত্তকলা − ত্রিভুজ, ছায়া = বর্গ − পাদবৃত্তগুলো।',
    'সবচেয়ে বেশি ব্যবহৃত ত্রিভুজ-সূত্র তিনটে: ½ × ভূমি × উচ্চতা, Heron, আর সমবাহুর (√3/4)a²।',
    'বৃত্তে π = 22/7 দিলে r 7-এর গুণিতক: r = 7 → পরিধি 44, ক্ষেত্রফল 154; অর্ধবৃত্ত পরিসীমা 36r/7, পাদবৃত্ত 25r/7।',
    'সদৃশ চিত্রে ক্ষেত্রফল ∝ (দৈর্ঘ্য)²: বাহু/ব্যাসার্ধ x% বদলালে ক্ষেত্রফল 2x + x²/100 % বদলায়; দুই মাত্রা আলাদা বদলালে a + b + ab/100।',
    'তার বাঁকিয়ে আকার বদলালে দৈর্ঘ্য (পরিসীমা) একই থাকে; গলালে/কাটলে ক্ষেত্রফল একই থাকে।',
    'একক মেলানো বাধ্যতামূলক: 1 m = 100 cm, 1 m² = 10,000 cm², 1 hectare = 10,000 m², 1 km = 1000 m।',
  ],
  patterns: [
    {
      name: 'আয়ত: পরিসীমা/কর্ণ/ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: দৈর্ঘ্য-প্রস্থ বা পরিসীমা ও একটি বাহু দিয়ে ক্ষেত্রফল/কর্ণ।',
      method: ['l + b = P/2', 'A = lb, d = √(l² + b²)', 'P ও d দিলে 2lb = (l + b)² − d²'],
      trap: 'পরিসীমা থেকে প্রস্থ বের করতে আগে 2 দিয়ে ভাগ না করা।',
      shortcut: 'A = [(P/2)² − d²]/2 when P and d are given',
      ex: { q: 'আয়তের পরিসীমা 48 মি, দৈর্ঘ্য প্রস্থের চেয়ে 6 মি বেশি। ক্ষেত্রফল?', steps: ['l + b = 24, l − b = 6', 'l = 15, b = 9', 'ক্ষেত্রফল = 135 বর্গমিটার'] },
      types: ['rect'],
    },
    {
      name: 'অনুপাতে বাহু / দৈর্ঘ্য = k × প্রস্থ', identify: 'দেখলেই বুঝবে: "length and breadth in the ratio", "length is four times the width"।',
      method: ['দৈর্ঘ্য px, প্রস্থ qx', 'পরিসীমা দিলে 2(p + q)x, ক্ষেত্রফল দিলে pqx²', 'x বের করে আসল মাপ'],
      shortcut: 'A = pq × [P / 2(p + q)]²',
      ex: { q: 'দৈর্ঘ্য : প্রস্থ = 3 : 2, ক্ষেত্রফল 150। পরিসীমা?', steps: ['6x² = 150 → x = 5', 'বাহু 15 ও 10', 'পরিসীমা = 50 সেমি'] },
      types: ['rectr'],
    },
    {
      name: 'আয়ত ↔ বর্গ (সমান ক্ষেত্রফল, মাপ বদল)', identify: 'দেখলেই বুঝবে: "becomes a square of the same area", "area remains the same", "has the same area as a square"।',
      method: ['বর্গের বাহু s ধরে আয়তের মাপ লেখো', '(s + a)(s − c) = s² → s = ac/(a − c)', 'ক্ষেত্রফল একই: (l + p)(b − q) = lb → pb − ql = pq', 'সমান ক্ষেত্রফলের বর্গ: বাহু = √(lb)'],
      shortcut: 's = ac/(a − c); same area: pb − ql = pq',
      ex: { q: 'আয়তের দৈর্ঘ্য 4 কমালে, প্রস্থ 2 বাড়ালে একই ক্ষেত্রফলের বর্গ। পরিসীমা?', steps: ['s = (4 × 2)/(4 − 2) = 4', 'দৈর্ঘ্য 8, প্রস্থ 2', 'পরিসীমা = 20 সেমি'] },
      types: ['rectsq'],
    },
    {
      name: 'বর্গ: কর্ণ, পরিসীমা, ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: বর্গের কর্ণ/পরিসীমা/ক্ষেত্রফলের যেকোনো একটা দিয়ে অন্যটা।',
      method: ['A = a² = d²/2', 'P = 4a', 'চারদিকে হাঁটা/তার = পরিসীমা'],
      shortcut: 'A = d²/2 = P²/16',
      ex: { q: 'বর্গাকার জমির ক্ষেত্রফল 121 বর্গমিটার। চারদিকে একবার হাঁটলে দূরত্ব?', steps: ['a = 11', 'P = 4 × 11', '= 44 মিটার'] },
      types: ['square'],
    },
    {
      name: 'ত্রিভুজ: ভূমি-উচ্চতা, Heron, সমবাহু, সমদ্বিবাহু', identify: 'দেখলেই বুঝবে: তিন বাহু দেওয়া, "equilateral triangle of side/perimeter/height", সমদ্বিবাহুর সমান বাহু ও ভূমি।',
      method: ['ভূমি-উচ্চতা থাকলে ½bh', 'তিন বাহু: s বের করে √[s(s − a)(s − b)(s − c)]', 'সমবাহু: (√3/4)a², উচ্চতা (√3/2)a, ক্ষেত্রফল = h²/√3', 'সমদ্বিবাহু: অর্ধ-ভূমি দিয়ে উচ্চতা'],
      shortcut: 'Equilateral A = (√3/4)a² = h²/√3; sides × k ⇒ area × k²',
      ex: { q: 'সমবাহু ত্রিভুজের পরিসীমা 48 সেমি। ক্ষেত্রফল?', steps: ['a = 16', '(√3/4) × 256', '= 64√3 বর্গ সেমি'] },
      types: ['tri', 'eqiso'],
    },
    {
      name: 'সামান্তরিক, রম্বস ও ট্রাপিজিয়ামের ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: ভূমি ও উচ্চতা, কর্ণ দুটি, সমান্তরাল বাহু ও দূরত্ব।',
      method: ['সামান্তরিক = ভূমি × উচ্চতা', 'রম্বস = ½d₁d₂, বাহু = √[(d₁/2)² + (d₂/2)²]', 'ট্রাপিজিয়াম = ½(a + b)h; জোড়া ট্রাপিজিয়াম হলে আলাদা করে যোগ'],
      shortcut: 'Rhombus side = √(d₁² + d₂²)/2; trapezium = mean of parallel sides × h',
      ex: { q: 'ব্যানার ট্রাপিজিয়াম: ভূমি 5 ও 3 মি, উচ্চতা 4 মি; ছাপার খরচ ₹250/মি²। মোট?', steps: ['ক্ষেত্রফল = ½ × 8 × 4 = 16', 'খরচ = 16 × 250', '= ₹4,000'] },
      types: ['quad', 'trap'],
    },
    {
      name: 'বৃত্ত: পরিধি ↔ ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: পরিধি দিয়ে ক্ষেত্রফল বা উল্টো, ব্যাস দেওয়া।',
      method: ['r = C × 7/44', 'A = 22/7 × r²', 'ব্যাস দিলে আগে অর্ধেক'],
      shortcut: 'r = 7k ⇒ C = 44k, A = 154k²',
      ex: { q: 'পরিধি 88 সেমি। ক্ষেত্রফল?', steps: ['r = 88 × 7/44 = 14', 'A = 22/7 × 196', '= 616 বর্গ সেমি'] },
      types: ['circle'],
    },
    {
      name: 'বৃত্তের অনুপাত, যোগফল ও বেড়ার খরচ', identify: 'দেখলেই বুঝবে: "circumferences in the ratio", "sum of the areas/circumferences of two circles", "cost of fencing … find radius"।',
      method: ['ক্ষেত্রফলের অনুপাত = (r বা C-এর অনুপাত)²', 'পরিধির যোগ: R = r₁ + r₂; ক্ষেত্রফলের যোগ: R² = r₁² + r₂²', 'খরচ ÷ হার = পরিধি → r'],
      shortcut: 'A₂ = A₁(r₂/r₁)²; C-sum ⇒ R = r₁ + r₂; A-sum ⇒ R² = r₁² + r₂²',
      ex: { q: '₹120/মি হারে বৃত্তাকার মাঠে বেড়ার খরচ ₹5,280। ব্যাসার্ধ?', steps: ['পরিধি = 44 মি', 'r = 44 × 7/44', '= 7 মিটার'] },
      types: ['circx'],
    },
    {
      name: 'পরিধি − ব্যাস, পরিধি + ব্যাস, ক্ষেত্রফল = k × পরিধি', identify: 'দেখলেই বুঝবে: "circumference exceeds its diameter by", "area is numerically equal to circumference"।',
      method: ['C − d = 30r/7, C + d = 58r/7, C − r = 37r/7', 'πr² = k × 2πr → r = 2k'],
      shortcut: 'C − d = 30r/7, C + d = 58r/7; A = kC ⇒ r = 2k',
      ex: { q: 'পরিধি ব্যাসের চেয়ে 60 সেমি বেশি। ব্যাসার্ধ?', steps: ['30r/7 = 60', 'r = 14', 'সেমি'] },
      types: ['cdiff'],
    },
    {
      name: 'অর্ধবৃত্ত ও পাদবৃত্ত', identify: 'দেখলেই বুঝবে: "semicircular", "quadrant", "one-quarter of a pizza removed — perimeter of remaining"।',
      method: ['অর্ধবৃত্ত: পরিসীমা πr + 2r, ক্ষেত্রফল πr²/2', 'পাদবৃত্ত: πr/2 + 2r, πr²/4', '¾ বৃত্তের পরিসীমা = (3/4) × 2πr + 2r'],
      trap: 'শুধু চাপ নিয়ে সোজা অংশ (2r) বাদ দেওয়া।',
      shortcut: 'Semicircle P = 36r/7, quadrant P = 25r/7',
      ex: { q: '21 সেমি পিৎজার ¼ সরানো হলো। বাকি অংশের পরিসীমা?', steps: ['চাপ = ¾ × 132 = 99', 'দুই ব্যাসার্ধ = 42', 'পরিসীমা = 141 সেমি'] },
      types: ['semi'],
    },
    {
      name: 'আয়তাকার মাঠে রাস্তা (বাইরে/ভিতরে/আড়াআড়ি) ও %', identify: 'দেখলেই বুঝবে: "path w m wide all around outside/inside", "two roads cross at the centre", "what percentage of the lawn"।',
      method: ['বাইরে: (l + 2w)(b + 2w) − lb', 'ভিতরে: lb − (l − 2w)(b − 2w)', 'আড়াআড়ি: w(l + b) − w²', '% চাইলে রাস্তা ÷ মোট × 100; খরচ চাইলে × হার'],
      shortcut: 'Outer 2w(l + b + 2w); inner 2w(l + b − 2w); cross w(l + b − w)',
      ex: { fig: F2.road(40, 30, 2, 'in', { ll: '40', bl: '30', wl: '2', inn: '?%' }), q: '40 × 30 মি লনের ভিতরে 2 মি রাস্তা। কত %?', steps: ['ভিতর = 36 × 26 = 936', 'রাস্তা = 1200 − 936 = 264', '264/1200 × 100 = 22%'] },
      types: ['path'],
    },
    {
      name: 'বেড়া, মেঝে, কার্পেট ও রঙের খরচ', identify: 'দেখলেই বুঝবে: "cost of fencing / flooring / carpeting at ₹… per m / m²"।',
      method: ['প্রতি মিটার → পরিসীমা; প্রতি m² → ক্ষেত্রফল', 'কার্পেটের দৈর্ঘ্য = ক্ষেত্রফল ÷ চওড়া', 'কাটা জানালা/দরজা থাকলে ক্ষেত্রফল থেকে বাদ'],
      shortcut: 'Per m ⇒ perimeter × rate; per m² ⇒ area × rate; carpet length = area ÷ width',
      ex: { q: '12 × 9 মি দেওয়ালে 4 মি ভূমি ও 3 মি উচ্চতার ত্রিভুজাকার জানালা; ₹120/মি² রং। খরচ?', steps: ['দেওয়াল = 108', 'জানালা = 6 → রং = 102', 'খরচ = ₹12,240'] },
      types: ['cost'],
    },
    {
      name: 'টালি: সবচেয়ে বড় টালি, সংখ্যা, বাড়তি %', identify: 'দেখলেই বুঝবে: "largest square tile", "how many tiles", "x% extra tiles for breakage"।',
      method: ['সব মাপ সেমিতে আনো', 'সবচেয়ে বড় বর্গ টালি = HCF(l, b)', 'সংখ্যা = মেঝে ÷ টালি', 'বাড়তি x%: N × (100 + x)/100, ভগ্নাংশ হলে উপরের পূর্ণসংখ্যা'],
      shortcut: 'Tiles = (L ÷ HCF) × (B ÷ HCF)',
      ex: { q: '8 × 6 মি ঘরে 40 সেমি টালি, 10% বাড়তি। মোট টালি?', steps: ['800 × 600 / 1600 = 300', '10% বাড়তি → 330', '330টি'] },
      types: ['tiles'],
    },
    {
      name: 'বলয় ও বৃত্তাকার পথ', identify: 'দেখলেই বুঝবে: "concentric circles", "circular path around a park", "ring-shaped", পথের % বৃদ্ধি।',
      method: ['বলয় = π(R + r)(R − r)', 'বাইরের পথ: R = r + w; ভিতরের পথ: r = R − w', '% বৃদ্ধি = (R² − r²)/r² × 100'],
      trap: 'π(R − r)² নেওয়া।',
      shortcut: 'Path = πw(2r + w)',
      ex: { q: '10 মি ব্যাসের বাগানের চারদিকে 1 মি পথ। % বৃদ্ধি?', steps: ['r = 5, R = 6', '(36 − 25)/25 × 100', '= 44%'] },
      types: ['ring', 'circx'],
    },
    {
      name: 'চাকার ঘূর্ণন ও গতি', identify: 'দেখলেই বুঝবে: "revolutions", "wheel of radius … covers", "rpm → km/h"।',
      method: ['এক ঘূর্ণন = এক পরিধি', 'ঘূর্ণন = দূরত্ব ÷ পরিধি (একক মিলিয়ে)', 'গতি = পরিধি × rpm × 60 ÷ 1,00,000 km/h'],
      shortcut: 'km/h = C(cm) × rpm × 0.0006',
      ex: { q: '35 সেমি ব্যাসার্ধের চাকা ¼ ঘুরলে পরিধির কত %?', steps: ['¼ ঘূর্ণন = ¼ পরিধি', '= 25%', 'উত্তর 25%'] },
      types: ['wheel'],
    },
    {
      name: 'ঘড়ির কাঁটা: ঘোরা পথ ও ক্ষেত্রফল', identify: 'দেখলেই বুঝবে: "minute hand … in 30 minutes", "area swept by hour hand"।',
      method: ['মিনিটের কাঁটা 6°/মিনিট, ঘণ্টার কাঁটা 30°/ঘণ্টা', 'পথ = (θ/360) × 2πr', 'ক্ষেত্রফল = (θ/360) × πr²'],
      shortcut: 'Swept = (minutes/60) × πr² (minute hand)',
      ex: { q: '14 সেমি মিনিটের কাঁটা 30 মিনিটে কত পথ?', steps: ['θ = 180°', '½ × 2 × 22/7 × 14', '= 44 সেমি'] },
      types: ['hand'],
    },
    {
      name: 'বৃত্তকলা: চাপ, ক্ষেত্রফল, পরিসীমা, উল্টো', identify: 'দেখলেই বুঝবে: "sector", "arc", "8 equal sectors each of area …", রেডিয়ানে কোণ।',
      method: ['চাপ = (θ/360) × 2πr; ক্ষেত্রফল = (θ/360) × πr² = ½lr', 'পরিসীমা = চাপ + 2r', 'n সমান ভাগ: প্রতিটি = πr²/n', 'রেডিয়ানে: l = rθ, A = ½r²θ'],
      shortcut: 'Sector = ½ × arc × r',
      ex: { fig: F2.sector(14, 45, { rl: 'r = ?', inn: '77' }), q: 'চাকা 8 সমান বৃত্তকলায় ভাগ, প্রতিটি 77 বর্গ সেমি। ব্যাসার্ধ?', steps: ['πr² = 616', 'r² = 196', 'r = 14 সেমি'] },
      types: ['sector'],
    },
    {
      name: 'বৃত্তাংশ (Segment)', identify: 'দেখলেই বুঝবে: "area of the minor/major segment", জ্যা কেন্দ্রে 60°/90°/120° উৎপন্ন করে, "chord equal to radius"।',
      method: ['বৃত্তাংশ = বৃত্তকলা − △OAB', '△OAB = ½r² sin θ', 'বৃহৎ বৃত্তাংশ = পুরো বৃত্ত − ক্ষুদ্র'],
      shortcut: '90°: (π/4 − ½)r² = 2r²/7 (π = 22/7)',
      ex: { fig: F2.segm(10, 90, false, { rl: '10', inn: '?' }), q: '10 সেমি ব্যাসার্ধ, জ্যা কেন্দ্রে 90°। ক্ষুদ্র বৃত্তাংশ (π = 3.14)?', steps: ['বৃত্তকলা = 78.5', 'ত্রিভুজ = 50', 'বৃত্তাংশ = 28.5 বর্গ সেমি'] },
      types: ['segment'],
    },
    {
      name: 'অন্তর্লিখিত/পরিলিখিত চিত্র', identify: 'দেখলেই বুঝবে: "square inscribed in circle", "largest circle in a square", "circular logo fitted inside a square plaque"।',
      method: ['বৃত্তে বর্গ: কর্ণ = ব্যাস → বর্গ = 2r²', 'বর্গে বৃত্ত: r = a/2 → বাকি = a² − πa²/4 = (3/14)a²', 'আয়ত বৃত্তে: কর্ণ = ব্যাস', 'সমবাহু ত্রিভুজ: R = a/√3, r = a/(2√3)'],
      shortcut: 'Square in circle = 2r²; square − incircle = (3/14)a²; equilateral R = 2r',
      ex: { fig: F2.sqcirc(28, 'in', { al: '28', inn: '?' }), q: '14 সেমি ব্যাসার্ধের লোগো বর্গাকার ফলকে ঠিক বসেছে। ফাঁকা অংশ?', steps: ['বর্গের বাহু 28 → 784', 'বৃত্ত = 616', 'ফাঁকা = 168 বর্গ সেমি'] },
      types: ['inscr2'],
    },
    {
      name: 'মিশ্র চিত্রের ছায়াঘেরা অংশ', identify: 'দেখলেই বুঝবে: চার কোণে পাদবৃত্ত, তিনটে স্পর্শকারী বৃত্ত, দুই প্রান্তে অর্ধবৃত্তের ট্র্যাক, ত্রিভুজের শীর্ষে বৃত্তকলা।',
      method: ['মোট চিত্র থেকে কাটা অংশ বাদ', 'চারটি পাদবৃত্ত = একটি বৃত্ত; তিনটি 60° বৃত্তকলা = অর্ধবৃত্ত', 'দুই প্রান্তের অর্ধবৃত্ত = একটি বৃত্ত'],
      shortcut: '4 quadrants = 1 circle; 3 × 60° sectors = semicircle; gap = (√3 − π/2)r²',
      ex: { fig: F2.circ3(14, { tri: true, rl: '14', al: '28', inn: '?' }), q: '28 সেমি বাহুর সমবাহু ত্রিভুজের প্রতিটি শীর্ষে 14 সেমি ব্যাসার্ধের বৃত্তকলা। ত্রিভুজের যে অংশ বৃত্তের বাইরে?', steps: ['ত্রিভুজ = 196√3 ≈ 339.48', 'তিন বৃত্তকলা = অর্ধবৃত্ত = 308', 'বাকি ≈ 31.48 বর্গ সেমি'] },
      types: ['combo'],
    },
    {
      name: 'তার বাঁকানো (বৃত্ত ↔ বর্গ ↔ আয়ত)', identify: 'দেখলেই বুঝবে: "wire bent into", "rebent", "same length of fencing encloses circle or square"।',
      method: ['পরিধি = পরিসীমা', 'নতুন আকারের বাহু/ব্যাসার্ধ বের করো', 'একই পরিসীমায় বৃত্ত : বর্গ ক্ষেত্রফল = 14 : 11'],
      shortcut: 'r = 7k ⇒ wire 44k ⇒ square side 11k, area 121k²',
      ex: { q: '100 মি তারে বৃত্ত বা বর্গ। ক্ষেত্রফলের অনুপাত?', steps: ['বৃত্ত = L²/4π, বর্গ = L²/16', 'অনুপাত = 4 : π', '= 14 : 11'] },
      types: ['wire'],
    },
    {
      name: 'মাত্রা বদলালে ক্ষেত্রফলের %', identify: 'দেখলেই বুঝবে: "length increased by x% and breadth decreased by y%", "radius decreased by 10%"।',
      method: ['দুই মাত্রা: a + b + ab/100 (কমলে ঋণাত্মক)', 'একই মাত্রা দুবার: 2x + x²/100', 'ফল ধনাত্মক → বৃদ্ধি, ঋণাত্মক → হ্রাস'],
      shortcut: 'Net % = a + b + ab/100',
      ex: { q: 'ব্যাসার্ধ 10% কমলে ক্ষেত্রফল?', steps: ['−10 − 10 + 100/100', '= −19', '19% হ্রাস'] },
      types: ['pct'],
    },
    {
      name: 'ক্ষেত্রফল অপরিবর্তিত / উল্টো %', identify: 'দেখলেই বুঝবে: "to keep the area unchanged", "area increases by 44%, side?"।',
      method: ['দৈর্ঘ্য x% বাড়লে প্রস্থ 100x/(100 + x) % কমাতে হয়', 'ক্ষেত্রফলের গুণকের বর্গমূল = বাহুর গুণক'],
      trap: 'ক্ষেত্রফলের % অর্ধেক করে বাহুর % ধরা।',
      shortcut: 'Other side changes by 100x/(100 ± x) %',
      ex: { q: 'দৈর্ঘ্য 25% বাড়লে প্রস্থ কত % কমালে ক্ষেত্রফল একই?', steps: ['100 × 25/125', '= 20', '20% কমাতে হবে'] },
      types: ['keep'],
    },
    {
      name: 'বর্গে পাতা ও চার পাপড়ি', identify: 'দেখলেই বুঝবে: বর্গের দুই বিপরীত কোণে পাদবৃত্ত, বা প্রতিটি বাহুকে ব্যাস করে ভেতরে অর্ধবৃত্ত — মাঝে পাতা/ফুল ছায়াঘেরা।',
      method: ['পাতা = দুই পাদবৃত্ত − বর্গ', 'চার পাপড়ি = চার অর্ধবৃত্ত − বর্গ', 'দুটোই (π/2 − 1)a²'],
      shortcut: 'Leaf = 4 petals = (4/7)a²; rest = (3/7)a² (π = 22/7)',
      ex: { fig: F2.leaf(28, true, { al: '28', inn: '?' }), q: '28 সেমি বাহুর বর্গে প্রতিটি বাহুকে ব্যাস করে চারটি অর্ধবৃত্ত। পাপড়িগুলোর মোট ক্ষেত্রফল?', steps: ['চার অর্ধবৃত্ত = 2 × 22/7 × 196 = 1232', 'বর্গ = 784', 'পাপড়ি = 448 বর্গ সেমি'] },
      types: ['shade'],
    },
    {
      name: 'চাঁদ (lune) ও arbelos', identify: 'দেখলেই বুঝবে: সমকোণী ত্রিভুজের তিন বাহুতে অর্ধবৃত্ত; একটি ব্যাসের উপর তিনটি অর্ধবৃত্ত (AB, AC, CB)।',
      method: ['Lune: দুই চাঁদ = △ (পিথাগোরাসে অর্ধবৃত্তগুলো কাটাকাটি)', 'Arbelos ক্ষেত্রফল = π/8[(a + b)² − a² − b²] = πab/4', 'Arbelos পরিসীমা = সব চাপ = π(a + b)'],
      shortcut: 'Lunes = ½ab; arbelos area = πab/4, perimeter = π × AB',
      ex: { fig: F2.arbelos(14, 7, { al: '14', bl: '7', inn: '?' }), q: 'AC = 14, CB = 7 সেমি; AB, AC, CB ব্যাসের অর্ধবৃত্ত একই দিকে। মাঝের অংশের ক্ষেত্রফল?', steps: ['πab/4 = 22/7 × 14 × 7/4', '= 77 বর্গ সেমি', 'যাচাই: 173.25 − 77 − 19.25 = 77'] },
      types: ['shade'],
    },
    {
      name: 'অন্তর্বৃত্ত, অর্ধবৃত্তে বর্গ ও ষড়ভুজ', identify: 'দেখলেই বুঝবে: "circle inscribed in a right triangle", "square inscribed in a semicircle/quadrant", "regular hexagon"।',
      method: ['সমকোণী △: r = (a + b − c)/2 = Area ÷ s', 'অর্ধবৃত্তে বর্গ: (a/2)² + a² = r² → a² = 4r²/5', 'পাদবৃত্তে বর্গ: কর্ণ = r → r²/2', 'ষড়ভুজ = 6 সমবাহু △ = (3√3/2)a², পরিব্যাসার্ধ = a'],
      shortcut: 'r = (a + b − c)/2; square in semicircle = 0.8r²; hexagon = (3√3/2)a²',
      ex: { fig: F2.rtin(21, 28, 7, true, { pl: '21', ql: '28', cl: '35', inn: '?' }), q: '21, 28, 35 সেমি সমকোণী ত্রিভুজে অন্তর্বৃত্ত। বৃত্তের বাইরের অংশ?', steps: ['r = (21 + 28 − 35)/2 = 7', '△ = 294, বৃত্ত = 154', 'বাকি = 140 বর্গ সেমি'] },
      types: ['inshape'],
    },
  ],
  mistakes: [
    'বেড়া/তারে ক্ষেত্রফল আর মেঝে/রঙে পরিসীমা নেওয়া — শব্দ দেখে ঠিক করো।',
    'মিটার আর সেমি মিশিয়ে ফেলা (1 m² = 10,000 cm²)।',
    'ত্রিভুজে ½ ভুলে যাওয়া, সামান্তরিকে ½ বসিয়ে ফেলা।',
    'রাস্তার চওড়া একদিকেই যোগ করা — দুই দিকে 2w।',
    'আড়াআড়ি রাস্তায় মোড়ের বর্গ w² বাদ না দেওয়া।',
    'অর্ধবৃত্ত/পাদবৃত্তের পরিসীমায় সোজা অংশ (ব্যাস/দুই ব্যাসার্ধ) বাদ দেওয়া।',
    'বলয়ে π(R − r)² নেওয়া।',
    'ক্ষেত্রফলের অনুপাত = ব্যাসার্ধ/পরিধির অনুপাত ধরা (বর্গ করতে হয়)।',
    'বৃত্তাংশে ত্রিভুজ বাদ না দেওয়া, বা বৃহৎ বৃত্তাংশ চাইলে ক্ষুদ্রটা লেখা।',
    'টালির বাড়তি % নিচের পূর্ণসংখ্যায় নামানো।',
  ],
  revise: [
    'Rectangle: A = lb, P = 2(l + b), d = √(l² + b²)',
    'Square: A = a² = d²/2, P = 4a',
    'Triangle: ½bh = √[s(s − a)(s − b)(s − c)]; equilateral (√3/4)a², h = (√3/2)a',
    'Parallelogram bh; rhombus ½d₁d₂; trapezium ½(a + b)h',
    'Circle: C = 2πr, A = πr²; r = 7 → 44, 154',
    'Semicircle P = 36r/7; quadrant P = 25r/7; C − d = 30r/7',
    'Sector = (θ/360)πr² = ½lr; arc = (θ/360)2πr; perimeter = l + 2r',
    'Segment = sector − ½r² sin θ',
    'Ring = π(R + r)(R − r)',
    'Outer path 2w(l + b + 2w); inner 2w(l + b − 2w); cross w(l + b) − w²',
    'Largest tile = HCF; number = floor area ÷ tile area',
    'Revolutions = distance ÷ 2πr',
    'Minute hand 6°/min, hour hand 30°/hr',
    'Square in circle: 2r²; circle in square: πa²/4, leftover (3/14)a²',
    'Two changes: a + b + ab/100; same-area: 100x/(100 + x)',
    'Same perimeter: circle : square = 14 : 11',
    'Sum of areas: R² = r₁² + r₂²; sum of circumferences: R = r₁ + r₂',
  ],
};

export default { id: 'mens2d', icon: '▭', en: 'Mensuration 2D', bn: 'পরিমিতি (দ্বিমাত্রিক)', color: '#b45309', types, lessons, calcs, notes };
