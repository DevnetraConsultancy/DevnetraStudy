import { ri, pick, fmt as f, mk, mkS } from '../util.js';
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

// ---- 3D drawing: polyhedra in oblique projection (hidden edges dashed), round solids as front views with elliptical rims ----
const AX = 0.42, AY = 0.3, QY = 0.3;
const ell = (C, rx, ry, a0 = 0, a1 = 360, n) => {
  const m = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) / 6)), o = [];
  for (let i = 0; i <= m; i++) { const a = (a0 + ((a1 - a0) * i) / m) * RAD; o.push([C[0] + rx * Math.cos(a), C[1] + ry * Math.sin(a)]); }
  return o;
};
const rim = (s, C, r, hideBack = true, o = {}) => { s.path(ell(C, r, r * QY, 0, 180), hideBack ? { dash: true, w: 1.4 } : o); s.path(ell(C, r, r * QY, 180, 360), o); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const prj = (x0, y0 = 0) => (v) => [x0 + v[0] + AX * v[2], y0 + v[1] + AY * v[2]];
// convex polyhedron: V = 3D vertices (x right, y up, z depth), Fc = faces as index lists. Returns projected points.
function polyh(s, V, Fc, x0 = 0, o = {}) {
  const P = V.map(prj(x0, o.y0 || 0)), G = V.reduce((a, v) => [a[0] + v[0] / V.length, a[1] + v[1] / V.length, a[2] + v[2] / V.length], [0, 0, 0]), d = [-AX, -AY, 1];
  const vis = Fc.map((f) => {
    const c = f.reduce((a, i) => [a[0] + V[i][0] / f.length, a[1] + V[i][1] / f.length, a[2] + V[i][2] / f.length], [0, 0, 0]);
    let n = cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]]));
    if (dot3(n, sub(c, G)) < 0) n = n.map((x) => -x);
    return dot3(n, d) < -1e-9;
  });
  if (o.shade) Fc.forEach((f, k) => { if (vis[k] && (o.shade === true || o.shade.includes(k))) s.shade(f.map((i) => P[i])); });
  const E = new Map();
  Fc.forEach((f, k) => f.forEach((i, j) => { const a = i, b = f[(j + 1) % f.length], key = Math.min(a, b) + '-' + Math.max(a, b); E.set(key, E.get(key) || vis[k]); }));
  for (const pass of [false, true]) for (const [key, v] of E) if (v === pass) { const [a, b] = key.split('-').map(Number); s.line(P[a], P[b], v ? {} : { dash: true, w: 1.4 }); }
  return P;
}
const BOXF = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
const clamp3 = (a, b, c, m = 3) => { const M = Math.max(a, b, c); return [a, b, c].map((v) => Math.max(v, M / m)); };
const A3 = {
  box(s, x0, l, b, h, o = {}) {
    const [L, B, Hh] = o.raw ? [l, b, h] : clamp3(l, b, h), V = [[0, 0, 0], [L, 0, 0], [L, Hh, 0], [0, Hh, 0], [0, 0, B], [L, 0, B], [L, Hh, B], [0, Hh, B]];
    const pr = prj(x0, o.y0 || 0);
    if (o.water) { const y = Hh * o.water, W = [[0, 0, 0], [L, 0, 0], [L, y, 0], [0, y, 0], [0, 0, B], [L, 0, B], [L, y, B], [0, y, B]].map(pr); s.shade([W[0], W[1], W[2], W[3]]).shade([W[1], W[5], W[6], W[2]]).shade([W[3], W[2], W[6], W[7]]).poly([W[3], W[2], W[6], W[7]], { dash: true, accent: true, w: 1.4 }); }
    if (o.grid) {
      const [nx, ny, nz] = o.grid.map((n) => Math.min(n, 10));
      for (let i = 1; i < nx; i++) { const x = (L * i) / nx; s.path([[x, 0, 0], [x, Hh, 0], [x, Hh, B]].map(pr), { w: 0.8 }); }
      for (let j = 1; j < ny; j++) { const y = (Hh * j) / ny; s.path([[0, y, 0], [L, y, 0], [L, y, B]].map(pr), { w: 0.8 }); }
      for (let k = 1; k < nz; k++) { const z = (B * k) / nz; s.path([[0, Hh, z], [L, Hh, z], [L, 0, z]].map(pr), { w: 0.8 }); }
    }
    const P = polyh(s, V, BOXF, x0, { y0: o.y0, shade: o.shade });
    if (o.diag) s.line(P[0], P[6], { accent: true, dash: true }).seg(P[0], P[6], o.diag, { away: P[1] });
    if (o.ll) s.seg(P[0], P[1], o.ll, { away: P[3] });
    if (o.hl) s.seg(P[1], P[2], o.hl, { away: P[0], d: 8 });
    if (o.bl) s.seg(P[1], P[5], o.bl, { away: P[0] });
    if (o.inn) s.text(o.diag ? [(P[0][0] * 3 + P[1][0]) / 4, (P[0][1] + P[3][1]) * 0.62] : [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[3][1]) / 2], o.inn);
    if (o.top) s.text([(P[3][0] + P[6][0]) / 2, P[6][1] + (P[6][1] - P[0][1]) * 0.18], o.top);
    return P[5][0];
  },
  cyl(s, x0, r, h, o = {}) {
    const H = o.raw ? h : Math.min(Math.max(h, 0.6 * r), 3 * r), cx = x0 + r, y0 = o.y0 || 0, B = [cx, y0], T = [cx, y0 + H];
    if (o.shade) s.shade([...ell(B, r, r * QY, 180, 360), ...ell(T, r, r * QY, 360, 180)]);
    if (o.water) { const y = y0 + H * o.water; s.shade([...ell(B, r, r * QY, 180, 360), ...ell([cx, y], r, r * QY, 360, 180)]); s.path(ell([cx, y], r, r * QY), { dash: true, accent: true, w: 1.5 }); }
    if (!o.noBase) rim(s, B, r, true);
    s.path(ell(T, r, r * QY)).line([cx - r, y0], [cx - r, y0 + H]).line([cx + r, y0], [cx + r, y0 + H]);
    if (o.inner) s.path(ell(T, o.inner, o.inner * QY), { w: 1.8 });
    if (o.rl) s.line(T, [cx + r, y0 + H], { accent: true, w: 2 }).dot(T).seg(T, [cx + r, y0 + H], o.rl, { away: [cx + r / 2, y0 + H - r], d: 8 });
    if (o.rl2 && o.inner) s.line(T, [cx - o.inner, y0 + H], { accent: true, w: 2 }).text([cx - r, y0 + H], o.rl2, { dx: -6, anchor: 'end' });
    if (o.hl) s.seg([cx + r, y0], [cx + r, y0 + H], o.hl, { away: [cx, y0 + H / 2] });
    if (o.inn) s.text([cx, y0 + H * 0.42], o.inn);
    return x0 + 2 * r;
  },
  cone(s, x0, r, h, o = {}) {
    const H = o.raw ? h : Math.min(Math.max(h, 0.7 * r), 4 * r), cx = x0 + r, y0 = o.y0 || 0, B = [cx, y0], A = [cx, y0 + H];
    if (o.shade) s.shade([...ell(B, r, r * QY, 180, 360), A]);
    if (o.cut) { const y = y0 + H * (1 - o.cut), rr = r * o.cut; s.shade([...ell([cx, y], rr, rr * QY, 180, 360), A]); s.path(ell([cx, y], rr, rr * QY), { dash: true, accent: true, w: 1.6 }); }
    if (!o.noBase) rim(s, B, r, true);
    s.line([cx - r, y0], A).line([cx + r, y0], A);
    if (o.hl) s.line(A, B, { dash: true, w: 1.5 }).seg(A, B, o.hl, { away: [cx - r, y0 + H / 2], d: 7 });
    if (o.rl) s.line(B, [cx + r, y0], { accent: true, w: 2 }).dot(B).seg(B, [cx + r, y0], o.rl, { away: [cx + r / 2, y0 + r], d: 9 });
    if (o.ll) s.seg([cx + r, y0], A, o.ll, { away: B });
    if (o.inn) s.text([cx - r * 0.42, y0 + H * 0.3], o.inn);
    return x0 + 2 * r;
  },
  sph(s, x0, r, o = {}) {
    const C = [x0 + r, (o.y0 || 0) + r];
    if (o.shade) s.shade(ell(C, r, r, 0, 360, 72));
    s.circ(C, r).path(ell(C, r, r * QY, 0, 180), { dash: true, w: 1.3 }).path(ell(C, r, r * QY, 180, 360), { w: 1.3 }).dot(C);
    if (o.inner) s.circ(C, o.inner, { dash: true, w: 1.6 });
    if (o.rl) s.line(C, [C[0] + r, C[1]], { accent: true, w: 2 }).seg(C, [C[0] + r, C[1]], o.rl, { away: [C[0], C[1] - r], d: 8 });
    if (o.inn) s.text([C[0], C[1] - r * 0.5], o.inn);
    return x0 + 2 * r;
  },
  hemi(s, x0, r, o = {}) { // default: bowl (flat face up); o.dome: flat face down
    const cx = x0 + r, y0 = o.y0 || 0;
    if (o.dome) {
      const B = [cx, y0];
      if (o.shade) s.shade(ell(B, r, r, 0, 180, 40));
      rim(s, B, r, true);
      s.path(ell(B, r, r, 0, 180, 40));
      if (o.rl) s.line(B, [cx + r, y0], { accent: true, w: 2 }).dot(B).seg(B, [cx + r, y0], o.rl, { away: [cx, y0 + r], d: 9 });
      if (o.inn) s.text([cx, y0 + r * 0.5], o.inn);
    } else {
      const T = [cx, y0 + r];
      if (o.shade) s.shade(ell(T, r, r, 180, 360, 40));
      s.path(ell(T, r, r, 180, 360, 40)).path(ell(T, r, r * QY));
      if (o.inner) s.path(ell(T, o.inner, o.inner * QY), { w: 1.6 }).path(ell(T, o.inner, o.inner, 180, 360, 40), { dash: true, w: 1.4 });
      if (o.rl) s.line(T, [cx + r, y0 + r], { accent: true, w: 2 }).dot(T).seg(T, [cx + r, y0 + r], o.rl, { away: [cx, y0], d: 8 });
      if (o.rl2 && o.inner) s.line(T, [cx - o.inner, y0 + r], { accent: true, w: 2 }).seg(T, [cx - o.inner, y0 + r], o.rl2, { away: [cx, y0], d: 8 });
      if (o.inn) s.text([cx, y0 + r * 0.45], o.inn);
    }
    return x0 + 2 * r;
  },
  frus(s, x0, R, r, h, o = {}) {
    const H = Math.min(Math.max(h, 0.6 * R), 3 * R), cx = x0 + R, B = [cx, 0], T = [cx, H];
    if (o.shade) s.shade([...ell(B, R, R * QY, 180, 360), ...ell(T, r, r * QY, 360, 180)]);
    rim(s, B, R, true);
    s.path(ell(T, r, r * QY)).line([cx - R, 0], [cx - r, H]).line([cx + R, 0], [cx + r, H]);
    if (o.hl) s.line(T, B, { dash: true, w: 1.5 }).seg(T, B, o.hl, { away: [cx - R, H / 2], d: 7 });
    if (o.rl) s.line(T, [cx + r, H], { accent: true, w: 2 }).seg(T, [cx + r, H], o.rl, { away: [cx, 0], d: 8 });
    if (o.Rl) s.line(B, [cx + R, 0], { accent: true, w: 2 }).seg(B, [cx + R, 0], o.Rl, { away: [cx, H], d: 9 });
    if (o.ll) s.seg([cx + R, 0], [cx + r, H], o.ll, { away: B });
    if (o.inn) s.text([cx - R * 0.45, H * 0.45], o.inn);
    return x0 + 2 * R;
  },
  prismT(s, x0, base, h, o = {}) { // base: 2D points in (x, z) plane, extruded up by h
    const n = base.length, V = [...base.map(([x, z]) => [x, 0, z]), ...base.map(([x, z]) => [x, h, z])];
    const Fc = [[...Array(n).keys()], [...Array(n).keys()].map((i) => i + n), ...base.map((_, i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i])];
    return polyh(s, V, Fc, x0, o);
  },
  pyr(s, x0, base, h, apex, o = {}) { // base in (x, z) plane, apex above point apex = [x, z]
    const n = base.length, V = [...base.map(([x, z]) => [x, 0, z]), [apex[0], h, apex[1]]];
    const Fc = [[...Array(n).keys()], ...base.map((_, i) => [i, (i + 1) % n, n])];
    return polyh(s, V, Fc, x0, o);
  },
  arrow(s, x, y, g) { s.arrow([x + g * 0.15, y], [x + g * 0.85, y]); return x + g; },
};
const fig3 = (build, label) => { const s = scene(); build(s); return draw(s, label); };
const hexB = (a) => [0, 1, 2, 3, 4, 5].map((i) => [a + a * Math.cos(i * 60 * RAD), a + a * Math.sin(i * 60 * RAD)]);
const F3 = {
  box: (l, b, h, o = {}) => fig3((s) => A3.box(s, 0, l, b, h, o), o.aria || 'আয়তঘন: দৈর্ঘ্য, প্রস্থ, উচ্চতা'),
  cyl: (r, h, o = {}) => fig3((s) => A3.cyl(s, 0, r, h, o), o.aria || 'বেলন: ব্যাসার্ধ ও উচ্চতা'),
  cone: (r, h, o = {}) => fig3((s) => A3.cone(s, 0, r, h, o), o.aria || 'শঙ্কু: ব্যাসার্ধ, উচ্চতা, তির্যক উচ্চতা'),
  sph: (r, o = {}) => fig3((s) => A3.sph(s, 0, r, o), o.aria || 'গোলক'),
  hemi: (r, o = {}) => fig3((s) => A3.hemi(s, 0, r, o), o.aria || 'অর্ধগোলক'),
  frus: (R, r, h, o = {}) => fig3((s) => A3.frus(s, 0, R, r, h, o), 'শঙ্কুর ছিন্নক (বালতি)'),
  // several solids in a row: items = [[adderName, ...args, opts], ...]; between = '→' (arrow) or a text such as ':' '+' '='
  row(items, between = '→', label = 'রূপান্তর', o = {}) {
    return fig3((s) => {
      let x = 0;
      const ws = items.map((it) => (it[0] === 'sph' || it[0] === 'hemi' ? 2 * it[1] : it[0] === 'box' ? it[1] + AX * it[2] : it[0] === 'frus' ? 2 * it[1] : 2 * it[1]));
      const g = Math.max(...ws) * 0.6;
      items.forEach((it, i) => {
        const [k, ...args] = it;
        x = A3[k](s, x, ...args);
        if (i < items.length - 1) {
          const sep = Array.isArray(between) ? between[i] : between;
          if (sep === '→') x = A3.arrow(s, x, o.ay ?? ws[0] * 0.25, g); else { s.text([x + g / 2, o.ay ?? ws[0] * 0.25], sep, { size: 18 }); x += g; }
        }
      });
      if (o.note) s.text([x * 0.5, -Math.max(...ws) * 0.25], o.note);
    }, label);
  },
  triPrism(p, q, h, o = {}) {
    return fig3((s) => {
      const H = Math.min(Math.max(h, 0.6 * Math.max(p, q)), 2.5 * Math.max(p, q)), P = A3.prismT(s, 0, [[0, 0], [p, 0], [p, q]], H, { shade: o.shade });
      if (o.pl) s.seg(P[0], P[1], o.pl, { away: P[3] });
      if (o.ql) s.seg(P[1], P[2], o.ql, { away: P[0] });
      if (o.hl) s.seg(P[1], P[4], o.hl, { away: P[0], d: 8 });
      if (o.inn) s.text([(P[3][0] + P[4][0]) / 2, (P[1][1] + P[4][1]) / 2], o.inn);
    }, 'ত্রিভুজাকার ভূমির খাড়া প্রিজম');
  },
  eqPrism(a, h, o = {}) {
    return fig3((s) => {
      const H = Math.min(Math.max(h, 0.6 * a), 2.5 * a), P = A3.prismT(s, 0, [[0, 0], [a, 0], [a / 2, (a * Math.sqrt(3)) / 2]], H, {});
      s.ticks(P[0], P[1]).ticks(P[1], P[2]).seg(P[0], P[1], o.al || '', { away: P[3] }).seg(P[1], P[4], o.hl || '', { away: P[0], d: 8 });
      if (o.inn) s.text([(P[0][0] + P[1][0]) / 2, (P[1][1] + P[4][1]) / 2], o.inn);
    }, 'সমবাহু ত্রিভুজ ভূমির প্রিজম');
  },
  sqPyr(a, h, o = {}) {
    return fig3((s) => {
      const H = Math.min(Math.max(h, 0.5 * a), 2.2 * a), P = A3.pyr(s, 0, [[0, 0], [a, 0], [a, a], [0, a]], H, [a / 2, a / 2]);
      const pr = prj(0), O = pr([a / 2, 0, a / 2]), M = pr([a / 2, 0, 0]);
      if (o.hl) s.line(P[4], O, { dash: true, accent: true, w: 1.8 }).seg(P[4], O, o.hl, { away: P[1], d: 7 });
      if (o.ll) s.line(P[4], M, { accent: true, w: 2 }).seg(P[4], M, o.ll, { away: P[0], d: 7 });
      if (o.al) s.seg(P[0], P[1], o.al, { away: P[4] });
      if (o.inn) s.text([P[2][0] + 6, P[4][1]], o.inn, { anchor: 'start' });
    }, 'বর্গাকার ভূমির পিরামিড: উচ্চতা ও তির্যক উচ্চতা');
  },
  triPyr(p, q, h, o = {}) {
    return fig3((s) => {
      const m = Math.max(p, q), H = Math.min(Math.max(h, 0.6 * m), 2.2 * m), P = A3.pyr(s, 0, [[0, 0], [p, 0], [p, q]], H, [(2 * p) / 3, q / 3]);
      s.seg(P[0], P[1], o.pl || '', { away: P[3] }).seg(P[1], P[2], o.ql || '', { away: P[0] });
      const O = prj(0)([(2 * p) / 3, 0, q / 3]);
      s.line(P[3], O, { dash: true, accent: true, w: 1.8 }).seg(P[3], O, o.hl || '', { away: P[1], d: 7 });
      if (o.inn) s.text([P[2][0] + 8, P[3][1]], o.inn, { anchor: 'start' });
    }, 'ত্রিভুজাকার ভূমির পিরামিড');
  },
  hexS(a, h, pyr, o = {}) {
    return fig3((s) => {
      const H = Math.min(Math.max(h, 0.8 * a), 3.5 * a), P = pyr ? A3.pyr(s, 0, hexB(a), H, [a, a]) : A3.prismT(s, 0, hexB(a), H, {});
      s.seg(P[4], P[5], o.al || '', { away: P[1] });
      const pr = prj(0);
      if (pyr) s.line(P[6], pr([a, 0, a]), { dash: true, accent: true, w: 1.8 }).seg(P[6], pr([a, 0, a]), o.hl || '', { away: P[0], d: 7 });
      else s.seg(P[0], P[6], o.hl || '', { away: P[3], d: 8 });
      if (o.inn) s.text([pr([2 * a, 0, a])[0] + 8, (P[0][1] + (pyr ? P[6][1] : P[6][1])) / 2], o.inn, { anchor: 'start' });
    }, pyr ? 'সুষম ষড়ভুজ ভূমির পিরামিড' : 'সুষম ষড়ভুজ ভূমির প্রিজম');
  },
  tetra(a, o = {}) {
    return fig3((s) => {
      const base = [[0, 0], [a, 0], [a / 2, (a * Math.sqrt(3)) / 2]], P = A3.pyr(s, 0, base, a * Math.sqrt(2 / 3), [a / 2, a / (2 * Math.sqrt(3))], { shade: o.shade });
      s.seg(P[0], P[1], o.al || '', { away: P[3] });
      if (o.inn) s.text([P[1][0] + 8, P[3][1] * 0.8 + P[0][1] * 0.2], o.inn, { anchor: 'start' });
    }, 'সুষম চতুস্তলক');
  },
};
Object.assign(F3, {
  toy(r, h, o = {}) {
    return fig3((s) => {
      const H = Math.min(Math.max(h, 0.7 * r), 3.5 * r);
      A3.hemi(s, 0, r, { rl: o.rl, shade: o.shade });
      A3.cone(s, 0, r, H, { y0: r, noBase: true, hl: o.hl, raw: true, shade: o.shade });
      if (o.inn) s.text([-r * 0.2, r * 1.6], o.inn, { anchor: 'end' });
    }, 'অর্ধগোলকের উপর শঙ্কু (খেলনা)');
  },
  capsule(r, Lt, o = {}) {
    return fig3((s) => {
      const L = Math.max(Lt, 2.6 * r), out = [[r, 2 * r], [L - r, 2 * r], ...arcP([L - r, r], r, 90, -90), [r, 0], ...arcP([r, r], r, 270, 90)];
      if (o.shade) s.shade(out);
      s.poly(out).path(ell([r, r], r * QY, r, -90, 90), { dash: true, w: 1.3 }).path(ell([L - r, r], r * QY, r, -90, 90), { dash: true, w: 1.3 });
      s.line([0, -0.45 * r], [L, -0.45 * r], { accent: true, w: 1.6 }).text([L / 2, -0.45 * r], o.ll || '', { dy: 13 });
      s.line([L / 2, 0], [L / 2, 2 * r], { accent: true, w: 2 }).seg([L / 2, 0], [L / 2, 2 * r], o.dl || '', { away: [0, r] });
      if (o.inn) s.text([L * 0.28, r], o.inn);
    }, 'ক্যাপসুল: বেলনের দুই প্রান্তে অর্ধগোলক');
  },
  cylTent(r, H, h, o = {}) {
    return fig3((s) => {
      const Hd = Math.min(Math.max(H, 0.5 * r), 2.5 * r), hd = Math.min(Math.max(h, 0.6 * r), 2.5 * r);
      A3.cyl(s, 0, r, Hd, { raw: true, hl: o.Hl, shade: o.shade });
      A3.cone(s, 0, r, hd, { y0: Hd, noBase: true, raw: true, hl: o.hl, shade: o.shade });
      s.line([r, 0], [2 * r, 0], { accent: true, w: 2 }).seg([r, 0], [2 * r, 0], o.rl || '', { away: [r, r], d: 10 });
      if (o.inn) s.text([-r * 0.15, Hd + hd * 0.5], o.inn, { anchor: 'end' });
    }, 'বেলনের উপর শঙ্কু (তাঁবু)');
  },
  balls(R, r, n, o = {}) {
    return fig3((s) => {
      A3.cyl(s, 0, R, 2.2 * R, { raw: true, water: 0.55, rl: o.Rl });
      const rr = Math.min(Math.max(r, 0.14 * R), 0.32 * R), m = Math.min(n, Math.floor((2 * R) / (2.2 * rr)), 4);
      for (let i = 0; i < m; i++) s.circ([R - (m - 1) * 1.1 * rr + i * 2.2 * rr, rr + 0.05 * R], rr, { w: 1.8, accent: true });
      s.text([2 * R, 2.2 * R * 0.55], o.rise || '', { dx: 8, anchor: 'start' });
      if (o.inn) s.text([R, -0.35 * R], o.inn);
    }, 'জলভর্তি বেলনাকার পাত্রে গোলক ডোবানো');
  },
  tankCube(l, b, a, o = {}) {
    return fig3((s) => {
      const [L, B] = cl(l, b, 2.5), Hd = Math.max(L, B) * 0.55, ad = Math.min(Math.max((a * L) / l, 0.16 * L), 0.4 * Hd);
      A3.box(s, 0, L, B, Hd, { raw: true, water: 0.6, ll: o.ll, bl: o.bl });
      A3.box(s, L * 0.28, ad, ad, ad, { raw: true, y0: 0, ll: o.al, shade: true });
      s.text([L + AX * B + 4, Hd * 0.6 + AY * B], o.rise || '', { anchor: 'start' });
    }, 'জলভর্তি আয়তাকার ট্যাঙ্কে ঘনক ডোবানো');
  },
  pipe(tank, o = {}) { // tank: { k: 'box', l, b } or { k: 'cyl', R }
    return fig3((s) => {
      let top, x0 = 0;
      const pr = 0.12, len = 1.1;
      if (tank.k === 'box') { const [L, B] = cl(tank.l, tank.b, 2.5), sc = 2.4 / Math.max(L, B), Hd = 1.1; A3.box(s, len + 0.3, L * sc, B * sc, Hd, { raw: true, water: 0.35, ll: o.ll, bl: o.bl }); top = Hd; }
      else { A3.cyl(s, len + 0.3, 1, 2, { raw: true, water: 0.35, rl: o.Rl }); top = 2; }
      const y = top + 0.25;
      s.line([x0, y + pr], [len, y + pr]).line([x0, y - pr], [len, y - pr]).path(ell([x0, y], pr * QY, pr), { w: 2 }).path(ell([len, y], pr * QY, pr, -90, 90), { w: 2 });
      s.arrow([len + 0.02, y], [len + 0.45, y - 0.35]);
      s.text([len / 2, y + pr], o.pl || '', { dy: -12 }).text([len / 2, y - pr], o.vl || '', { dy: 14 });
      if (o.inn) s.text([len / 2, 0.4], o.inn);
    }, 'পাইপ দিয়ে জল ট্যাঙ্কে পড়ছে');
  },
  rain(l, b, R, o = {}) {
    return fig3((s) => {
      const [L, B] = cl(l, b, 2.5), sc = 2.4 / Math.max(L, B);
      const x = A3.box(s, 0, L * sc, B * sc, 0.12, { raw: true, ll: o.ll, bl: o.bl, shade: [3] });
      for (let i = 0; i < 5; i++) s.line([0.3 + i * 0.45, 1.05], [0.2 + i * 0.45, 0.75], { accent: true, w: 1.3, dash: true });
      const x2 = A3.arrow(s, x, 0.4, 0.9);
      A3.cyl(s, x2, 0.6, 1.4, { raw: true, water: 0.4, rl: o.rl });
      if (o.inn) s.text([x2 + 0.6, 1.4 * 0.4], o.inn, { dy: -16 });
    }, 'ছাদের বৃষ্টির জল বেলনাকার ট্যাঙ্কে');
  },
  emb(r, w, o = {}) {
    return fig3((s) => {
      const R = r + w, Hd = 0.35 * R, D = 1.4 * r + 0.6 * R;
      s.path(ell([0, 0], R * 1.35, R * 1.35 * QY), { w: 1, dash: true });
      s.shade([...ell([0, 0], R, R * QY, 180, 360), ...ell([0, Hd], R, R * QY, 360, 180)]);
      s.path(ell([0, 0], R, R * QY, 180, 360)).path(ell([0, Hd], R, R * QY)).path(ell([0, Hd], r, r * QY), { w: 1.8 }).line([-R, 0], [-R, Hd]).line([R, 0], [R, Hd]);
      s.line([-r, 0], [-r, -D], { dash: true, w: 1.5 }).line([r, 0], [r, -D], { dash: true, w: 1.5 }).path(ell([0, -D], r, r * QY, 180, 360), { dash: true, w: 1.5 });
      s.seg([r, -D], [r, 0], o.dl || '', { away: [0, -D / 2] }).seg([R, 0], [R, Hd], o.hl || '', { away: [0, Hd / 2] });
      s.line([r, Hd], [R, Hd], { accent: true, w: 2.4 }).text([(r + R) / 2, Hd], o.wl || '', { dy: -13 });
      s.line([0, Hd], [-r, Hd], { accent: true, w: 2 }).text([-r / 2, Hd], o.rl || '', { dy: -13 });
    }, 'কুয়ো খুঁড়ে চারপাশে বলয়াকার বাঁধ');
  },
  field(l, b, o = {}) {
    return fig3((s) => {
      const [L, B] = cl(l, b, 2.5), sc = 3 / Math.max(L, B), P = prj(0);
      A3.box(s, 0, L * sc, B * sc, 0.1, { raw: true, ll: o.ll, bl: o.bl, shade: [3] });
      const C = P([L * sc * 0.4, 0.1, B * sc * 0.5]), rr = 0.22;
      s.path(ell(C, rr, rr * QY), { w: 2, accent: true }).text(C, o.wl || '', { dy: -14 });
      if (o.inn) s.text(P([L * sc * 0.75, 0.1, B * sc * 0.5]), o.inn, { dy: -12 });
    }, 'আয়তাকার মাঠে কুয়ো');
  },
  secCone(R, th, r, h, o = {}) {
    return fig3((s) => {
      const O = [R, R * 0.25], arc = arcP(O, R, 90 - th / 2, 90 + th / 2), A = arc[0];
      s.shade([O, ...arc]).poly([O, ...arc]).dot(O).seg(O, A, o.Rl || '', { away: [O[0], O[1] + R] });
      if (th < 180) s.ang(O, arc[0], arc[arc.length - 1], `${th}°`, { r: 18 }); else s.text([O[0], O[1] + R * 0.18], `${th}°`, { accent: true });
      const x = A3.arrow(s, 2 * R + 0.1 * R, R * 0.4, 0.7 * R);
      A3.cone(s, x, r, h, { raw: true, rl: o.rl, hl: o.hl, ll: o.ll });
    }, 'বৃত্তকলা মুড়িয়ে শঙ্কু');
  },
  carve(kind, a, b, o = {}) { // kind: 'conecyl' (cone hollowed from cylinder), 'hemicyl' (hemispheres scooped from both ends), 'cubehemi', 'coneincube', 'sphbox'
    return fig3((s) => {
      if (kind === 'conecyl' || kind === 'hemicyl') {
        const r = a, H = kind === 'hemicyl' ? Math.max(b, 2.3 * r) : Math.min(Math.max(b, 0.8 * r), 3 * r);
        A3.cyl(s, 0, r, H, { raw: true, rl: o.rl, hl: o.hl, shade: true });
        if (kind === 'conecyl') s.line([0, H], [r, 0], { dash: true, accent: true }).line([2 * r, H], [r, 0], { dash: true, accent: true });
        else s.path(ell([r, H], r, r, 180, 360, 30), { dash: true, accent: true }).path(ell([r, 0], r, r, 0, 180, 30), { dash: true, accent: true });
      } else if (kind === 'cubehemi') {
        const P = A3.box(s, 0, a, a, a, { raw: true, ll: o.ll, shade: [0, 5] }), pr = prj(0), C = pr([a / 2, a, a / 2]);
        s.path(ell(C, a / 2, (a / 2) * QY * 1.4), { w: 2, accent: true }).path(ell(C, a / 2, a / 2, 180, 360, 30), { dash: true, accent: true });
      } else if (kind === 'coneincube') {
        A3.box(s, 0, a, a, a, { raw: true, ll: o.ll });
        const pr = prj(0), B = pr([a / 2, 0, a / 2]), T = pr([a / 2, a, a / 2]);
        s.path(ell(B, a / 2, (a / 2) * QY * 1.4), { dash: true, accent: true }).line([B[0] - a / 2, B[1]], T, { accent: true }).line([B[0] + a / 2, B[1]], T, { accent: true });
      } else {
        const [L, Bb, Hh] = [a[0], a[1], a[2]], m = Math.min(L, Bb, Hh) / 2;
        A3.box(s, 0, L, Bb, Hh, { raw: true, ll: o.ll, bl: o.bl, hl: o.hl });
        const C = prj(0)([L / 2, Hh / 2, Bb / 2]);
        s.circ(C, m, { accent: true }).path(ell(C, m, m * QY, 180, 360), { w: 1.2, accent: true });
      }
      if (o.inn) s.text([-0.05, 0], o.inn, { anchor: 'end', dy: -20 });
    }, 'ঘনবস্তু থেকে কেটে নেওয়া অংশ (ড্যাশ রেখা)');
  },
  eqPyr(a, h, o = {}) {
    return fig3((s) => {
      const r3 = Math.sqrt(3), P = A3.pyr(s, 0, [[0, 0], [a, 0], [a / 2, (a * r3) / 2]], Math.min(Math.max(h, 0.6 * a), 2.2 * a), [a / 2, a / (2 * r3)]);
      const O = prj(0)([a / 2, 0, a / (2 * r3)]);
      s.ticks(P[0], P[1]).seg(P[0], P[1], o.al || '', { away: P[3] }).line(P[3], O, { dash: true, accent: true, w: 1.8 }).seg(P[3], O, o.hl || '', { away: P[1], d: 7 });
      if (o.inn) s.text([P[1][0] + 8, P[3][1] * 0.7 + P[0][1] * 0.3], o.inn, { anchor: 'start' });
    }, 'সমবাহু ত্রিভুজ ভূমির পিরামিড');
  },
  eqv(t) { // figure for the "equal volume" relation questions, chosen from the question text
    if (/cone, a hemisphere and a cylinder/.test(t)) return F3.row([['cone', 1, 1, { raw: true, rl: 'r', hl: 'r' }], ['hemi', 1, { dome: true, rl: 'r' }], ['cyl', 1, 1, { raw: true, rl: 'r', hl: 'r' }]], ':', 'শঙ্কু, অর্ধগোলক ও বেলন — সমান ভূমি ও উচ্চতা');
    if (/sphere and a cylinder/.test(t)) return F3.row([['sph', 1, { rl: 'r' }], ['cyl', 1, 1.33, { raw: true, rl: 'r', hl: '?' }]], '=', 'গোলক ও বেলনের আয়তন সমান');
    if (/cone and a hemisphere/.test(t)) return F3.row([['cone', 1, 2, { raw: true, rl: 'r', hl: '?' }], ['hemi', 1, { dome: true, rl: 'r' }]], '=', 'শঙ্কু ও অর্ধগোলকের আয়তন সমান');
    if (/height is twice/.test(t)) return F3.row([['cone', 1.26, 2.52, { raw: true, rl: '?', hl: '2r' }], ['sph', 1, { rl: 'R' }]], '=', 'শঙ্কু ও গোলকের আয়তন সমান');
    return F3.row([['cone', 1, 3, { raw: true, rl: 'r', hl: '?' }], ['cyl', 1, 1, { raw: true, rl: 'r', hl: 'h' }]], '=', 'শঙ্কু ও বেলনের আয়তন সমান');
  },
  sphCyl(o = {}) {
    return fig3((s) => { A3.cyl(s, 0, 1, 2, { raw: true, rl: o.rl || 'r', hl: '2r' }); s.circ([1, 1], 1, { accent: true }).path(ell([1, 1], 1, QY, 180, 360), { accent: true, w: 1.2 }); }, 'বেলনের ভেতরে আঁটসাঁট গোলক');
  },
});


const PI = 22 / 7;
const clean = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
// cuboids with integer diagonal [l, b, h, d]
const BOX = [[2, 2, 1, 3], [6, 3, 2, 7], [8, 4, 1, 9], [7, 4, 4, 9], [9, 6, 2, 11], [7, 6, 6, 11], [12, 4, 3, 13], [11, 10, 2, 15], [14, 5, 2, 15], [12, 12, 1, 17], [12, 9, 8, 17]];
// cones with r multiple of 7 and integer slant [r, h, l]
const CONE = [[7, 24, 25], [21, 28, 35], [28, 21, 35], [14, 48, 50], [35, 12, 37], [21, 20, 29], [42, 40, 58], [35, 84, 91], [63, 16, 65], [56, 33, 65], [28, 45, 53], [42, 56, 70], [56, 42, 70], [63, 60, 87], [70, 24, 74], [21, 72, 75]];
const lab = (v) => { const x = Math.round(v * 1000) / 1000; return x === 0 ? 'No change' : x > 0 ? `${f(x)}% increase` : `${f(-x)}% decrease`; };

const types = [
  {
    id: 'cube', lvl: 1, bn: 'ঘনক (Cube)',
    gen() {
      const a = ri(2, 25), mode = pick(['vol', 'tsa', 'diag', 't2v']);
      if (mode === 'diag') return mkS({
        en: `Find the length of the diagonal of a cube of edge ${a} cm.`, bn: `${a} সেমি ধারবিশিষ্ট ঘনকের কর্ণের দৈর্ঘ্য কত?`,
        ans: `${a}√3 cm`, wrong: [`${a}√2 cm`, `${3 * a} cm`, `${2 * a}√3 cm`, `${a * a}√3 cm`],
        steps: ['মুখের কর্ণ = a√2, তার সাথে খাড়া ধার a মিলে সমকোণী ত্রিভুজ', 'ঘনকের কর্ণ = √(a² + a² + a²) = a√3', `= ${a}√3 সেমি`],
        trick: 'ঘনকের কর্ণ = a√3 সরাসরি; তলের কর্ণ a√2 অপশনটাই ফাঁদ।', fig: F3.box(a, a, a, { ll: `${a}`, diag: '?' }),
      });
      if (mode === 't2v') return mk({
        en: `The total surface area of a cube is ${6 * a * a} cm². Find its volume.`, bn: `একটি ঘনকের সমগ্র তলের ক্ষেত্রফল ${6 * a * a} বর্গ সেমি। আয়তন কত?`,
        ans: a ** 3, unit: ' cm³', wrong: [a * a, 6 * a ** 3, (a + 1) ** 3],
        steps: [`6a² = ${6 * a * a} → a² = ${a * a}`, `a = ${a} সেমি`, `আয়তন = ${a}³`, `= ${a ** 3} ঘন সেমি`],
        trick: 'a² = TSA ÷ 6 → a, তারপর a³ — 6 দিয়ে ভাগ করেই বর্গসংখ্যা চেনো।', fig: F3.box(a, a, a, { ll: 'a', shade: true, inn: `TSA = ${6 * a * a}` }),
      });
      const V = mode === 'vol';
      return mk({
        en: `Find the ${V ? 'volume' : 'total surface area'} of a cube of edge ${a} cm.`, bn: `${a} সেমি ধারবিশিষ্ট ঘনকের ${V ? 'আয়তন' : 'সমগ্র তলের ক্ষেত্রফল'} কত?`,
        ans: V ? a ** 3 : 6 * a * a, unit: V ? ' cm³' : ' cm²', wrong: V ? [6 * a * a, 3 * a * a, a * a * 4] : [4 * a * a, a ** 3, 12 * a],
        steps: V ? ['ঘনকের আয়তন = a³', `= ${a} × ${a} × ${a}`, `= ${a ** 3} ঘন সেমি`] : ['সমগ্র তল = 6a² (ছয়টি বর্গ তল)', `= 6 × ${a * a}`, `= ${6 * a * a} বর্গ সেমি`],
        trick: V ? 'আয়তন → ঘন একক; তল → বর্গ একক।' : 'পার্শ্বতল (৪ দেওয়াল) = 4a², সমগ্র তল = 6a²।', fig: F3.box(a, a, a, { ll: `${a}`, inn: V ? 'V = ?' : 'TSA = ?', shade: !V }),
      });
    },
  },
  {
    id: 'cuboid', lvl: 1, bn: 'আয়তঘন (Cuboid)',
    gen() {
      const mode = pick(['vol', 'tsa', 'diag', 'walls']);
      if (mode === 'diag') {
        const [l, b, h, d] = pick(BOX), k = ri(1, 4);
        return mk({
          en: `Find the length of the longest rod that can be placed in a room ${l * k} m long, ${b * k} m wide and ${h * k} m high.`,
          bn: `${l * k} মি দৈর্ঘ্য, ${b * k} মি প্রস্থ ও ${h * k} মি উচ্চতার ঘরে সবচেয়ে লম্বা কত মিটারের দণ্ড রাখা যাবে?`,
          ans: d * k, unit: ' m', wrong: [(l + b + h) * k, Math.round(Math.sqrt(l * l + b * b) * k * 100) / 100, (l + b) * k],
          steps: ['সবচেয়ে লম্বা দণ্ড = ঘরের কর্ণ = √(l² + b² + h²)', `= √(${(l * k) ** 2} + ${(b * k) ** 2} + ${(h * k) ** 2})`, `= √${(d * k) ** 2}`, `= ${d * k} মিটার`],
          trick: 'কর্ণ = √(l² + b² + h²); ত্রয়ী মুখস্থ: (3, 4, 12) → 13, (2, 3, 6) → 7, (1, 4, 8) → 9।', fig: F3.box(l * k, b * k, h * k, { ll: `${l * k}`, bl: `${b * k}`, hl: `${h * k}`, diag: '?' }),
        });
      }
      const l = ri(4, 30), b = ri(3, l), h = ri(2, 20);
      if (mode === 'walls') return mk({
        en: `Find the area of the four walls of a room ${l} m long, ${b} m broad and ${h} m high.`, bn: `${l} মি দৈর্ঘ্য, ${b} মি প্রস্থ ও ${h} মি উচ্চতার ঘরের চার দেওয়ালের ক্ষেত্রফল কত?`,
        ans: 2 * (l + b) * h, unit: ' m²', wrong: [2 * (l * b + b * h + h * l), (l + b) * h, l * b * h],
        steps: ['চার দেওয়াল = 2(l + b) × h', `= 2(${l} + ${b}) × ${h}`, `= ${2 * (l + b)} × ${h}`, `= ${2 * (l + b) * h} বর্গমিটার`],
        trick: 'চার দেওয়াল = মেঝের পরিসীমা × উচ্চতা = 2(l + b)h — এক লাইনে।', fig: F3.box(l, b, h, { ll: `${l}`, bl: `${b}`, hl: `${h}`, shade: [0, 5], inn: '?' }),
      });
      const V = mode === 'vol', T = 2 * (l * b + b * h + h * l);
      return mk({
        en: `Find the ${V ? 'volume' : 'total surface area'} of a cuboid of dimensions ${l} cm × ${b} cm × ${h} cm.`, bn: `${l} সেমি × ${b} সেমি × ${h} সেমি আয়তঘনের ${V ? 'আয়তন' : 'সমগ্র তলের ক্ষেত্রফল'} কত?`,
        ans: V ? l * b * h : T, unit: V ? ' cm³' : ' cm²', wrong: V ? [T, l * b + b * h + h * l, 2 * l * b * h] : [T / 2, 2 * (l + b) * h, l * b * h],
        steps: V ? ['আয়তন = l × b × h', `= ${l} × ${b} × ${h}`, `= ${l * b * h} ঘন সেমি`] : ['সমগ্র তল = 2(lb + bh + hl)', `= 2(${l * b} + ${b * h} + ${h * l})`, `= 2 × ${T / 2}`, `= ${T} বর্গ সেমি`],
        trick: V ? 'তিন মাত্রা একই এককে আছে কিনা আগে দেখে নাও।' : 'সমগ্র তলে 2 গুণ করতে ভুলো না — বিপরীত তলগুলো জোড়ায় সমান।', fig: F3.box(l, b, h, { ll: `${l}`, bl: `${b}`, hl: `${h}`, inn: V ? 'V = ?' : 'TSA = ?', shade: !V }),
      });
    },
  },
  {
    id: 'cyl', lvl: 1, bn: 'বেলন (Cylinder)',
    gen() {
      const k = ri(1, 5), r = 7 * k, h = ri(3, 40), mode = pick(['vol', 'csa', 'tsa']);
      const V = 154 * k * k * h, C = 44 * k * h, T = 44 * k * (h + r);
      const ans = { vol: V, csa: C, tsa: T }[mode];
      const nm = { vol: ['volume', 'আয়তন'], csa: ['curved surface area', 'বক্রতলের ক্ষেত্রফল'], tsa: ['total surface area', 'সমগ্র তলের ক্ষেত্রফল'] }[mode];
      return mk({
        en: `Find the ${nm[0]} of a cylinder of radius ${r} cm and height ${h} cm. (π = 22/7)`, bn: `${r} সেমি ব্যাসার্ধ ও ${h} সেমি উচ্চতার বেলনের ${nm[1]} কত? (π = 22/7)`,
        ans, unit: mode === 'vol' ? ' cm³' : ' cm²', wrong: mode === 'vol' ? [C, V / 3, 2 * V] : mode === 'csa' ? [C / 2, T, V] : [C, 44 * k * h + 154 * k * k, T + 154 * k * k],
        steps: mode === 'vol' ? ['আয়তন = πr²h', `= 22/7 × ${r} × ${r} × ${h}`, `= ${V} ঘন সেমি`] : mode === 'csa' ? ['বক্রতল = 2πrh', `= 2 × 22/7 × ${r} × ${h}`, `= ${C} বর্গ সেমি`] : ['সমগ্র তল = 2πr(h + r)', `= 2 × 22/7 × ${r} × (${h} + ${r})`, `= ${44 * k} × ${h + r}`, `= ${T} বর্গ সেমি`],
        trick: 'r = 7k: πr² = 154k², 2πr = 44k → V = 154k²h, CSA = 44kh, TSA = 44k(h + r) — মুখে।', fig: F3.cyl(r, h, { rl: `${r}`, hl: `${h}`, inn: '?', shade: mode !== 'vol' }),
      });
    },
  },
  {
    id: 'sphere', lvl: 1, bn: 'গোলক (Sphere)',
    gen() {
      const ob = pick([['sphere', 'গোলক'], ['spherical ball', 'গোলাকার বল'], ['solid metal sphere', 'নিরেট ধাতব গোলক']]), mode = pick(['sa', 'sa', 'vol', 'sa2r', 'v2sa']);
      if (mode === 'sa' || mode === 'sa2r') {
        const k = ri(1, 15), r = 7 * k, dia = Math.random() < 0.4;
        if (mode === 'sa2r') return mk({
          en: `The surface area of a ${ob[0]} is ${616 * k * k} cm². Find its ${dia ? 'diameter' : 'radius'}. (π = 22/7)`, bn: `একটি ${ob[1]}-এর তলের ক্ষেত্রফল ${616 * k * k} বর্গ সেমি। এর ${dia ? 'ব্যাস' : 'ব্যাসার্ধ'} কত? (π = 22/7)`,
          ans: dia ? 2 * r : r, unit: ' cm', wrong: dia ? [r, 4 * r, 2 * r + 7] : [2 * r, r / 2, r + 7],
          steps: [`4πr² = ${616 * k * k} → r² = ${616 * k * k} × 7/88 = ${r * r}`, `r = ${r}`, ...(dia ? [`ব্যাস = ${2 * r} সেমি`] : [`= ${r} সেমি`])],
          trick: 'S ÷ 616 = k² → r = 7k সরাসরি।', fig: F3.sph(r, { rl: '?', inn: `S = ${616 * k * k}`, shade: true }),
        });
        return mk({
          en: `Find the surface area of a ${ob[0]} of ${dia ? 'diameter ' + 2 * r : 'radius ' + r} cm. (π = 22/7)`, bn: `${dia ? 'ব্যাস ' + 2 * r : 'ব্যাসার্ধ ' + r} সেমি এমন ${ob[1]}-এর তলের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: 616 * k * k, unit: ' cm²', wrong: [154 * k * k, 462 * k * k, 2464 * k * k],
          steps: [...(dia ? [`r = ${2 * r}/2 = ${r} সেমি`] : []), 'তল = 4πr²', `= 4 × 22/7 × ${r} × ${r}`, `= ${616 * k * k} বর্গ সেমি`],
          trick: 'r = 7k হলে S = 616k² সরাসরি (ব্যাস দিলে আগে অর্ধেক)।', fig: F3.sph(r, { rl: dia ? `d = ${2 * r}` : `${r}`, inn: 'S = ?', shade: true }),
        });
      }
      const j = ri(1, 10), r = 10.5 * j, V = (4 / 3) * PI * r ** 3, S = 4 * PI * r * r;
      if (mode === 'v2sa') return mk({
        en: `The volume of a ${ob[0]} is ${f(V)} cm³. Find its surface area. (π = 22/7)`, bn: `একটি ${ob[1]}-এর আয়তন ${f(V)} ঘন সেমি। তলের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: S, unit: ' cm²', wrong: [S / 4, S * 2, (3 * V) / r / 2],
        steps: [`(4/3) × 22/7 × r³ = ${f(V)} → r³ = ${f(r ** 3)} → r = ${f(r)}`, 'তল = 4πr²', `= 4 × 22/7 × ${f(r * r)} = ${f(S)} বর্গ সেমি`],
        trick: 'V থেকে r³ = 3V/4π, তারপর S = 3V/r — দ্বিতীয় সূত্রে π আবার লাগে না।', fig: F3.sph(r, { rl: 'r', inn: `V = ${f(V)}` }),
      });
      return mk({
        en: `Find the volume of a ${ob[0]} of radius ${f(r)} cm. (π = 22/7)`, bn: `${f(r)} সেমি ব্যাসার্ধের ${ob[1]}-এর আয়তন কত? (π = 22/7)`,
        ans: V, unit: ' cm³', wrong: [V / 2, S, (V * 3) / 4],
        steps: ['আয়তন = (4/3)πr³', `= 4/3 × 22/7 × ${f(r)} × ${f(r)} × ${f(r)}`, `= ${f(V)} ঘন সেমি`],
        trick: 'গোলকের আয়তন (4/3)πr³, অর্ধগোলকের (2/3)πr³।', fig: F3.sph(r, { rl: f(r), inn: 'V = ?' }),
      });
    },
  },
  {
    id: 'cone', lvl: 2, bn: 'শঙ্কু (Cone)',
    gen() {
      const [r, h, l] = pick(CONE), mode = pick(['vol', 'csa', 'tsa', 'slant']);
      const V = (1 / 3) * PI * r * r * h, C = PI * r * l, T = PI * r * (l + r);
      if (mode === 'slant') return mk({
        en: `A cone has base radius ${r} cm and height ${h} cm. Find its slant height.`, bn: `একটি শঙ্কুর ভূমির ব্যাসার্ধ ${r} সেমি ও উচ্চতা ${h} সেমি। তির্যক উচ্চতা কত?`,
        ans: l, unit: ' cm', wrong: [r + h, l + 4, l + 7],
        steps: ['l = √(r² + h²)', `= √(${r * r} + ${h * h})`, `= √${l * l} = ${l} সেমি`],
        trick: 'l = √(r² + h²): CONE ত্রয়ী চেনো (7-24-25, 21-28-35, 21-20-29, 35-12-37)।', fig: F3.cone(r, h, { rl: `${r}`, hl: `${h}`, ll: '?' }),
      });
      const ans = { vol: V, csa: C, tsa: T }[mode];
      const nm = { vol: ['volume', 'আয়তন'], csa: ['curved surface area', 'বক্রতলের ক্ষেত্রফল'], tsa: ['total surface area', 'সমগ্র তলের ক্ষেত্রফল'] }[mode];
      return mk({
        en: `Find the ${nm[0]} of a cone of base radius ${r} cm and height ${h} cm. (π = 22/7)`, bn: `${r} সেমি ভূমির ব্যাসার্ধ ও ${h} সেমি উচ্চতার শঙ্কুর ${nm[1]} কত? (π = 22/7)`,
        ans, unit: mode === 'vol' ? ' cm³' : ' cm²', wrong: mode === 'vol' ? [3 * V, 2 * V, C] : mode === 'csa' ? [PI * r * h, T, 2 * C] : [C, PI * r * (h + r), T + PI * r * r],
        steps: mode === 'vol' ? ['আয়তন = (1/3)πr²h', `= 1/3 × 22/7 × ${r} × ${r} × ${h}`, `= ${f(V)} ঘন সেমি`] : [`তির্যক উচ্চতা l = √(${r}² + ${h}²) = ${l} সেমি`, mode === 'csa' ? 'বক্রতল = πrl' : 'সমগ্র তল = πr(l + r)', mode === 'csa' ? `= 22/7 × ${r} × ${l}` : `= 22/7 × ${r} × (${l} + ${r})`, `= ${f(ans)} বর্গ সেমি`],
        trick: mode === 'vol' ? 'শঙ্কু = একই ভূমি ও উচ্চতার বেলনের এক-তৃতীয়াংশ।' : 'বক্রতলে লাগে তির্যক উচ্চতা l, উচ্চতা h নয়।', fig: F3.cone(r, h, { rl: `${r}`, hl: `${h}`, ll: mode === 'vol' ? '' : 'l', inn: '?', shade: mode !== 'vol' }),
      });
    },
  },
  {
    id: 'hemi', lvl: 2, bn: 'অর্ধগোলক (Hemisphere)',
    gen() {
      const mode = pick(['csa', 'tsa', 'vol', 'paint']);
      if (mode === 'vol') {
        const r = 10.5 * ri(1, 10), V = (2 / 3) * PI * r ** 3, ob = pick([['hemispherical bowl', 'অর্ধগোলাকার বাটি'], ['solid hemisphere', 'নিরেট অর্ধগোলক'], ['hemispherical tank', 'অর্ধগোলাকার ট্যাঙ্ক']]);
        return mk({
          en: `Find the volume of a ${ob[0]} of radius ${f(r)} cm. (π = 22/7)`, bn: `${f(r)} সেমি ব্যাসার্ধের ${ob[1]}-এর আয়তন কত? (π = 22/7)`,
          ans: V, unit: ' cm³', wrong: [2 * V, V / 2, 3 * PI * r * r],
          steps: ['অর্ধগোলকের আয়তন = (2/3)πr³', `= 2/3 × 22/7 × ${f(r)}³`, `= ${f(V)} ঘন সেমি`],
          trick: 'অর্ধগোলক = গোলকের অর্ধেক: (2/3)πr³; r = 10.5 হলে πr³ = 3638.25।', fig: F3.hemi(r, { rl: f(r), inn: 'V = ?', shade: true }),
        });
      }
      const k = ri(1, 15), r = 7 * k, C = 308 * k * k, T = 462 * k * k, dia = Math.random() < 0.4, sz = dia ? [`diameter ${2 * r} cm`, `ব্যাস ${2 * r} সেমি`] : [`radius ${r} cm`, `ব্যাসার্ধ ${r} সেমি`];
      if (mode === 'paint') {
        const rate = pick([2, 5, 10, 12, 15, 20, 25]);
        return mk({
          en: `The inner curved surface of a hemispherical dome of ${sz[0]} is to be painted at ₹${rate} per 100 cm². Find the cost. (π = 22/7)`,
          bn: `${sz[1]} এমন একটি অর্ধগোলাকার গম্বুজের ভেতরের বক্রতল প্রতি 100 বর্গ সেমি ₹${rate} হারে রং করতে খরচ কত? (π = 22/7)`,
          ans: (C * rate) / 100, pre: '₹', wrong: [(T * rate) / 100, (616 * k * k * rate) / 100, C * rate / 50],
          steps: [...(dia ? [`r = ${r}`] : []), 'গম্বুজের ভেতরের বক্রতল = অর্ধগোলকের বক্রতল = 2πr²', `= 2 × 22/7 × ${r * r} = ${C} বর্গ সেমি`, `খরচ = ${C} × ${rate}/100 = ₹${f((C * rate) / 100)}`],
          trick: 'বক্রতল 2πr² = 308k² (r = 7k); খরচ = 308k² × হার/100।', fig: F3.hemi(r, { dome: true, rl: dia ? `d = ${2 * r}` : `${r}`, shade: true, inn: '?' }),
        });
      }
      const t = mode === 'tsa';
      return mk({
        en: `Find the ${t ? 'total' : 'curved'} surface area of a solid hemisphere of ${sz[0]}. (π = 22/7)`, bn: `${sz[1]} এমন নিরেট অর্ধগোলকের ${t ? 'সমগ্র তলের' : 'বক্রতলের'} ক্ষেত্রফল কত? (π = 22/7)`,
        ans: t ? T : C, unit: ' cm²', wrong: t ? [C, 616 * k * k, 154 * k * k] : [T, 616 * k * k, 154 * k * k],
        steps: [...(dia ? [`r = ${2 * r}/2 = ${r}`] : []), ...(t ? ['সমগ্র তল = বক্রতল + সমতল বৃত্ত = 2πr² + πr² = 3πr²', `= 3 × 22/7 × ${r}²`, `= ${T} বর্গ সেমি`] : ['বক্রতল = 2πr²', `= 2 × 22/7 × ${r}²`, `= ${C} বর্গ সেমি`])],
        trick: t ? 'নিরেট অর্ধগোলক: 3πr² = 462k² (r = 7k) সরাসরি।' : 'বক্রতল 2πr² = 308k² (r = 7k) সরাসরি।', fig: F3.hemi(r, { dome: true, rl: dia ? `d = ${2 * r}` : `${r}`, shade: true, inn: '?' }),
      });
    },
  },
  {
    id: 'melt', lvl: 2, bn: 'গলিয়ে নতুন আকার (Melting & recasting)',
    gen() {
      const mode = pick(['balls', 'cubes', 'cone', 'sph2cyl']);
      if (mode === 'balls') {
        const r = pick([0.5, 1, 1.5, 2, 3]), n = ri(2, 6), R = r * n;
        return mk({
          en: `A metallic sphere of radius ${f(R)} cm is melted and recast into small spheres of radius ${f(r)} cm each. How many small spheres are obtained?`,
          bn: `${f(R)} সেমি ব্যাসার্ধের একটি ধাতব গোলক গলিয়ে ${f(r)} সেমি ব্যাসার্ধের ছোট গোলক বানানো হলো। কতগুলো ছোট গোলক পাওয়া যাবে?`,
          ans: n ** 3, wrong: [n * n, n, 3 * n],
          steps: ['সংখ্যা = বড় গোলকের আয়তন ÷ ছোট গোলকের আয়তন', `= (4/3)π${f(R)}³ ÷ (4/3)π${f(r)}³`, `= (${f(R)}/${f(r)})³ = ${n}³`, `= ${n ** 3}টি`],
          trick: 'সংখ্যা = (R/r)³ — π, 4/3 কাটাকাটি, ঘন করলেই উত্তর।', fig: F3.row([['sph', R, { rl: f(R) }], ['sph', r, { rl: f(r) }], ['sph', r, {}]], ['→', '+'], 'বড় গোলক গলিয়ে ছোট গোলক', { note: 'n = ?' }),
        });
      }
      if (mode === 'cubes') {
        const [a, b, c, d] = pick([[3, 4, 5, 6], [1, 6, 8, 9], [6, 8, 10, 12]]), k = ri(1, 4);
        return mk({
          en: `Three metallic cubes of edges ${a * k} cm, ${b * k} cm and ${c * k} cm are melted to form a single cube. Find the edge of the new cube.`,
          bn: `${a * k} সেমি, ${b * k} সেমি ও ${c * k} সেমি ধারবিশিষ্ট তিনটি ধাতব ঘনক গলিয়ে একটি ঘনক বানানো হলো। নতুন ঘনকের ধার কত?`,
          ans: d * k, unit: ' cm', wrong: [(a + b + c) * k, Math.round(Math.sqrt((a * a + b * b + c * c)) * k * 100) / 100, (d + 1) * k],
          steps: ['আয়তন অপরিবর্তিত: নতুন a³ = যোগফল', `= ${(a * k) ** 3} + ${(b * k) ** 3} + ${(c * k) ** 3} = ${(d * k) ** 3}`, `ধার = ∛${(d * k) ** 3}`, `= ${d * k} সেমি`],
          trick: 'নতুন ধার = ∛(a³ + b³ + c³); জোড়া মুখস্থ: 3-4-5 → 6, 1-6-8 → 9, 6-8-10 → 12।', fig: F3.row([['box', a * k, a * k, a * k, { raw: true, ll: `${a * k}` }], ['box', b * k, b * k, b * k, { raw: true, ll: `${b * k}` }], ['box', c * k, c * k, c * k, { raw: true, ll: `${c * k}` }], ['box', d * k, d * k, d * k, { raw: true, ll: '?', shade: true }]], ['+', '+', '→'], 'তিনটি ঘনক গলিয়ে একটি ঘনক'),
        });
      }
      if (mode === 'cone') {
        const k = ri(1, 4), r = 7 * k, H = ri(2, 30);
        return mk({
          en: `A solid cylinder of radius ${r} cm and height ${H} cm is melted and recast into a cone of the same radius. Find the height of the cone.`,
          bn: `${r} সেমি ব্যাসার্ধ ও ${H} সেমি উচ্চতার নিরেট বেলন গলিয়ে একই ব্যাসার্ধের শঙ্কু বানানো হলো। শঙ্কুর উচ্চতা কত?`,
          ans: 3 * H, unit: ' cm', wrong: [H, H / 3, 2 * H],
          steps: ['বেলনের আয়তন = শঙ্কুর আয়তন', `πr² × ${H} = (1/3)πr² × h`, `h = 3 × ${H}`, `= ${3 * H} সেমি`],
          trick: 'একই ভূমির শঙ্কু বেলনের 1/3 আয়তন, তাই সমান আয়তনে উচ্চতা 3 গুণ।', fig: F3.row([['cyl', r, H, { rl: `${r}`, hl: `${H}` }], ['cone', r, 3 * H, { hl: '?', shade: true }]], '→', 'বেলন গলিয়ে একই ব্যাসার্ধের শঙ্কু'),
        });
      }
      const r = 3 * ri(1, 10);
      return mk({
        en: `A metallic sphere of radius ${r} cm is melted and recast into a solid cylinder of the same radius. Find the height of the cylinder.`,
        bn: `${r} সেমি ব্যাসার্ধের ধাতব গোলক গলিয়ে একই ব্যাসার্ধের নিরেট বেলন বানানো হলো। বেলনের উচ্চতা কত?`,
        ans: (4 * r) / 3, unit: ' cm', wrong: [2 * r, r, (3 * r) / 4],
        steps: ['(4/3)πr³ = πr²h', 'h = (4/3)r', `= 4/3 × ${r}`, `= ${(4 * r) / 3} সেমি`],
        trick: 'একই ব্যাসার্ধের বেলনে রূপান্তর: উচ্চতা = 4r/3।', fig: F3.row([['sph', r, { rl: `${r}` }], ['cyl', r, (4 * r) / 3, { hl: '?', shade: true, raw: true }]], '→', 'গোলক গলিয়ে একই ব্যাসার্ধের বেলন'),
      });
    },
  },
  {
    id: 'ratio3d', lvl: 2, bn: 'আয়তন ও তলের অনুপাত',
    gen() {
      const mode = pick(['vol', 'sa', 'v2s', 'conecyl']);
      let a, b;
      do { a = ri(1, 7); b = ri(1, 7); } while (a === b || gcdN(a, b) !== 1);
      if (mode === 'conecyl') {
        let p, q, s, t;
        do { p = ri(1, 5); q = ri(1, 5); s = ri(1, 5); t = ri(1, 5); } while ((p === s && q === t) || gcdN(p, s) !== 1 || gcdN(q, t) !== 1);
        const X = p * p * q, Y = 3 * s * s * t, g = gcdN(X, Y);
        const ans = `${X / g} : ${Y / g}`;
        const g2 = gcdN(X * 3, Y);
        return mkSRatio({
          en: `The radii of a cone and a cylinder are in the ratio ${p} : ${s} and their heights are in the ratio ${q} : ${t}. Find the ratio of their volumes.`,
          bn: `একটি শঙ্কু ও একটি বেলনের ব্যাসার্ধের অনুপাত ${p} : ${s} এবং উচ্চতার অনুপাত ${q} : ${t}। তাদের আয়তনের অনুপাত কত?`,
          ans, wrong: [`${(3 * X) / g2} : ${Y / g2}`, `${Y / g} : ${X / g}`, `${p * q} : ${3 * s * t}`, `${p * p * q} : ${s * s * t}`, `${X / g + 1} : ${Y / g}`].filter((x) => x !== ans),
          steps: ['শঙ্কু : বেলন = (1/3)πr₁²h₁ : πr₂²h₂', `= (1/3) × ${p}² × ${q} : ${s}² × ${t}`, `= ${X} : ${Y}`, `= ${ans}`],
          trick: 'p²q : 3s²t সরাসরি — শঙ্কুর 1/3 ভুললে উত্তর 3 গুণ বড় হয়।', fig: F3.row([['cone', p, 2 * q, { rl: `${p}`, hl: `${q}` }], ['cyl', s, 2 * t, { rl: `${s}`, hl: `${t}` }]], ':', 'শঙ্কু ও বেলন'),
        });
      }
      if (mode === 'v2s') return mkSRatio({
        en: `The volumes of two spheres are in the ratio ${a ** 3} : ${b ** 3}. Find the ratio of their surface areas.`, bn: `দুটি গোলকের আয়তনের অনুপাত ${a ** 3} : ${b ** 3}। তাদের তলের ক্ষেত্রফলের অনুপাত কত?`,
        ans: `${a * a} : ${b * b}`, wrong: [`${a} : ${b}`, `${a ** 3} : ${b ** 3}`, `${b * b} : ${a * a}`, `${2 * a} : ${2 * b + 1}`],
        steps: [`r₁³ : r₂³ = ${a ** 3} : ${b ** 3} → r₁ : r₂ = ${a} : ${b}`, 'তল ∝ r²', `= ${a}² : ${b}²`, `= ${a * a} : ${b * b}`],
        trick: 'আয়তনের অনুপাতের ঘনমূল = r-এর অনুপাত; তার বর্গ = তলের অনুপাত।', fig: F3.row([['sph', a, { inn: `${a ** 3}` }], ['sph', b, { inn: `${b ** 3}` }]], ':', 'দুটি গোলক'),
      });
      const v = mode === 'vol';
      return mkSRatio({
        en: `The radii of two spheres are in the ratio ${a} : ${b}. Find the ratio of their ${v ? 'volumes' : 'surface areas'}.`, bn: `দুটি গোলকের ব্যাসার্ধের অনুপাত ${a} : ${b}। তাদের ${v ? 'আয়তনের' : 'তলের ক্ষেত্রফলের'} অনুপাত কত?`,
        ans: v ? `${a ** 3} : ${b ** 3}` : `${a * a} : ${b * b}`, wrong: v ? [`${a * a} : ${b * b}`, `${a} : ${b}`, `${b ** 3} : ${a ** 3}`, `${3 * a} : ${3 * b + 1}`] : [`${a ** 3} : ${b ** 3}`, `${a} : ${b}`, `${b * b} : ${a * a}`, `${2 * a} : ${2 * b + 1}`],
        steps: [v ? 'আয়তন ∝ r³' : 'তল ∝ r²', v ? `= ${a}³ : ${b}³` : `= ${a}² : ${b}²`, v ? `= ${a ** 3} : ${b ** 3}` : `= ${a * a} : ${b * b}`],
        trick: '4/3π বা 4π দুপাশেই আছে, তাই অনুপাতে শুধু r-এর ঘাত থাকে।', fig: F3.row([['sph', a, { rl: `${a}` }], ['sph', b, { rl: `${b}` }]], ':', 'দুটি গোলক'),
      });
    },
  },
  {
    id: 'cubes', lvl: 2, bn: 'ছোট ঘনক গোনা ও কেটে তল বৃদ্ধি',
    gen() {
      const mode = pick(['fit', 'cut', 'sainc']);
      if (mode === 'fit') {
        const a = ri(2, 6), p = ri(2, 8), q = ri(2, 8), s = ri(2, 6);
        return mk({
          en: `How many cubes of edge ${a} cm can be cut from a cuboid measuring ${a * p} cm × ${a * q} cm × ${a * s} cm?`, bn: `${a * p} সেমি × ${a * q} সেমি × ${a * s} সেমি মাপের আয়তঘন থেকে ${a} সেমি ধারের কতগুলো ঘনক কাটা যাবে?`,
          ans: p * q * s, wrong: [p * q * s * a, (p + q + s) * a, p * q * s * 2],
          steps: [`প্রতি দিকে: ${a * p}/${a} = ${p}, ${a * q}/${a} = ${q}, ${a * s}/${a} = ${s}`, `মোট = ${p} × ${q} × ${s}`, `= ${p * q * s}টি`],
          trick: 'প্রতি দিক আলাদা ভাগ: (l/a) × (b/a) × (h/a) — ভাগফল ভাঙা হলে নিচের পূর্ণসংখ্যা।', fig: F3.box(a * p, a * q, a * s, { ll: `${a * p}`, bl: `${a * q}`, hl: `${a * s}`, grid: [p, s, q] }),
        });
      }
      const n = ri(2, 6), a = ri(1, 5);
      if (mode === 'cut') return mk({
        en: `A cube of edge ${n * a} cm is cut into small cubes of edge ${a} cm. How many small cubes are formed?`, bn: `${n * a} সেমি ধারের একটি ঘনক কেটে ${a} সেমি ধারের ছোট ঘনক বানানো হলো। কতগুলো ছোট ঘনক হবে?`,
        ans: n ** 3, wrong: [n * n, 6 * n * n, 3 * n],
        steps: [`প্রতি ধারে ${n * a}/${a} = ${n}টি`, `মোট = ${n}³`, `= ${n ** 3}টি`],
        trick: 'n = বড় ধার ÷ ছোট ধার; ঘনক n³ টি।', fig: F3.box(1, 1, 1, { grid: [n, n, n], ll: `${n * a}` }),
      });
      return mk({
        en: `A cube of edge ${n * a} cm is cut into ${n ** 3} equal small cubes. By what percentage does the total surface area increase?`, bn: `${n * a} সেমি ধারের একটি ঘনককে ${n ** 3}টি সমান ছোট ঘনকে কাটা হলো। মোট তলের ক্ষেত্রফল শতকরা কত বাড়ল?`,
        ans: (n - 1) * 100, unit: '%', wrong: [n * 100, (n ** 3 - 1) * 100, (n * n - 1) * 100],
        steps: [`আগের তল = 6 × ${n * a}² = ${6 * n * n * a * a}`, `পরের তল = ${n ** 3} × 6 × ${a}² = ${6 * n ** 3 * a * a}`, `অনুপাত = ${n} : 1, বৃদ্ধি = ${n - 1} গুণ`, `= ${(n - 1) * 100}%`],
        trick: 'n³ টুকরো → মোট তল n গুণ → বৃদ্ধি (n − 1) × 100% সরাসরি।', fig: F3.box(1, 1, 1, { grid: [n, n, n], ll: `${n * a}`, shade: true }),
      });
    },
  },
  {
    id: 'pctv', lvl: 3, bn: 'মাত্রা বদলালে আয়তন/তলের % পরিবর্তন',
    gen() {
      const mode = pick(['sphV', 'sphS', 'cyl', 'cube']);
      if (mode === 'cyl') {
        let x, y, net;
        do { x = 10 * ri(1, 5); y = 10 * ri(1, 5); net = ((1 + x / 100) ** 2 * (1 - y / 100) - 1) * 100; } while (Math.abs(net) < 0.5);
        const ans = lab(net);
        return mkS({
          en: `The radius of a cylinder is increased by ${x}% and its height is decreased by ${y}%. Find the percentage change in its volume.`,
          bn: `একটি বেলনের ব্যাসার্ধ ${x}% বাড়ানো হলো এবং উচ্চতা ${y}% কমানো হলো। আয়তনে শতকরা কত পরিবর্তন হবে?`,
          ans, wrong: [lab(x - y), lab(2 * x - y), lab(-net), lab((1 + x / 100) * (1 - y / 100) * 100 - 100 || 5), lab(net + 10)].filter((s) => s !== ans && !(s.includes('decrease') && parseFloat(s) >= 100)),
          steps: ['V ∝ r²h', `নতুন/পুরোনো = (${f(1 + x / 100)})² × ${f(1 - y / 100)}`, `= ${Math.round((1 + x / 100) ** 2 * (1 - y / 100) * 1000) / 1000}`, `পরিবর্তন = ${ans}`],
          trick: 'গুণক: (1 + x/100)² × (1 − y/100) — 100 ধরে নিলে 1 লাইনে।', fig: F3.cyl(1, 1.5, { rl: `+${x}%`, hl: `−${y}%`, inn: '?' }),
        });
      }
      const x = pick([10, 20, 30, 40, 50, 100]), inc = mode === 'cube' || x > 50 ? true : Math.random() < 0.7, X = inc ? x : -x;
      const pw = mode === 'sphS' || mode === 'cube' ? 2 : 3;
      const net = ((1 + X / 100) ** pw - 1) * 100, ans = lab(net);
      const sub = mode === 'cube' ? ['the edge of a cube', 'surface area', 'একটি ঘনকের ধার', 'তলের ক্ষেত্রফলে'] : mode === 'sphS' ? ['the radius of a sphere', 'surface area', 'একটি গোলকের ব্যাসার্ধ', 'তলের ক্ষেত্রফলে'] : ['the radius of a sphere', 'volume', 'একটি গোলকের ব্যাসার্ধ', 'আয়তনে'];
      return mkS({
        en: `If ${sub[0]} is ${inc ? 'increased' : 'decreased'} by ${x}%, find the percentage change in its ${sub[1]}.`,
        bn: `${sub[2]} ${x}% ${inc ? 'বাড়ালে' : 'কমালে'} ${sub[3]} শতকরা কত পরিবর্তন হবে?`,
        ans, wrong: [lab(pw * X), lab(X), lab(((1 + X / 100) ** (5 - pw) - 1) * 100), lab(-net), lab(net + 10)].filter((s) => s !== ans && !(s.includes('decrease') && parseFloat(s) >= 100)),
        steps: [`${sub[1] === 'volume' ? 'আয়তন ∝ r³' : 'তল ∝ (দৈর্ঘ্য)²'}`, `গুণক = (${f(1 + X / 100)})${pw === 2 ? '²' : '³'} = ${Math.round((1 + X / 100) ** pw * 1000) / 1000}`, `পরিবর্তন = (${f(Math.round((1 + X / 100) ** pw * 1000) / 1000)} − 1) × 100`, `= ${ans}`],
        trick: pw === 3 ? '10% বাড়লে আয়তন 33.1% বাড়ে, 3 × 10 = 30% নয়।' : '10% বাড়লে তল 21% বাড়ে।', fig: mode === 'cube' ? F3.box(1, 1, 1, { ll: `${inc ? '+' : '−'}${x}%`, inn: '?', shade: true }) : F3.sph(1, { rl: `${inc ? '+' : '−'}${x}%`, inn: '?', shade: mode === 'sphS' }),
      });
    },
  },
  {
    id: 'frustum', lvl: 3, bn: 'ছিন্নক (Frustum)',
    gen() {
      if (Math.random() < 0.5) {
        let a, b;
        do { a = ri(2, 6); b = ri(1, 5); } while (b >= a);
        const R = 7 * a, r = 7 * b, c = ri(1, 8), h = 3 * c, V = 154 * c * (a * a + a * b + b * b);
        return mk({
          en: `A bucket is in the shape of a frustum of a cone with radii of its ends ${R} cm and ${r} cm and depth ${h} cm. Find its capacity. (π = 22/7)`,
          bn: `একটি বালতি শঙ্কুর ছিন্নক আকারের; দুই প্রান্তের ব্যাসার্ধ ${R} সেমি ও ${r} সেমি, গভীরতা ${h} সেমি। ধারণক্ষমতা কত? (π = 22/7)`,
          ans: V, unit: ' cm³', wrong: [3 * V, 154 * c * (a * a + b * b), 154 * c * (a + b) ** 2],
          steps: ['আয়তন = (πh/3)(R² + Rr + r²)', `= (22/7 × ${h}/3)(${R * R} + ${R * r} + ${r * r})`, `= 22/7 × ${c} × ${R * R + R * r + r * r}`, `= ${f(V)} ঘন সেমি`],
          trick: 'R = 7a, r = 7b হলে V = 154 × (h/3) × (a² + ab + b²) — বড় গুণ এড়াও।', fig: F3.frus(R, r, h, { Rl: `${R}`, rl: `${r}`, hl: `${h}`, inn: '?' }),
        });
      }
      const [d, h, l] = pick([[7, 24, 25], [21, 28, 35], [21, 20, 29], [14, 48, 50]]);
      const b = ri(1, 5), r = 7 * b, R = r + d;
      if (Math.random() < 0.5) return mk({
        en: `The radii of the two circular ends of a frustum are ${R} cm and ${r} cm and its height is ${h} cm. Find its slant height.`,
        bn: `একটি ছিন্নকের দুই বৃত্তাকার প্রান্তের ব্যাসার্ধ ${R} সেমি ও ${r} সেমি এবং উচ্চতা ${h} সেমি। তির্যক উচ্চতা কত?`,
        ans: l, unit: ' cm', wrong: [h + d, Math.round(Math.sqrt(h * h + (R + r) ** 2) * 100) / 100, l + 5],
        steps: ['l = √[h² + (R − r)²]', `= √(${h}² + ${d}²) = √(${h * h} + ${d * d})`, `= √${l * l}`, `= ${l} সেমি`],
        trick: 'l = √(h² + (R − r)²): R − r ও h ত্রয়ী বানায় কিনা দেখো।', fig: F3.frus(R, r, h, { Rl: `${R}`, rl: `${r}`, hl: `${h}`, ll: '?' }),
      });
      const C = PI * l * (R + r);
      return mk({
        en: `Find the curved surface area of a frustum with end radii ${R} cm and ${r} cm and height ${h} cm. (π = 22/7)`,
        bn: `${R} সেমি ও ${r} সেমি প্রান্ত-ব্যাসার্ধ এবং ${h} সেমি উচ্চতার ছিন্নকের বক্রতলের ক্ষেত্রফল কত? (π = 22/7)`,
        ans: C, unit: ' cm²', wrong: [PI * h * (R + r), C + PI * (R * R + r * r), PI * l * (R - r)],
        steps: [`l = √(${h}² + ${d}²) = ${l} সেমি`, 'বক্রতল = πl(R + r)', `= 22/7 × ${l} × ${R + r}`, `= ${f(C)} বর্গ সেমি`],
        trick: 'CSA = πl(R + r) — আগে l ত্রয়ী থেকে, তারপর 22/7 × l × (R + r)।', fig: F3.frus(R, r, h, { Rl: `${R}`, rl: `${r}`, hl: `${h}`, ll: 'l', shade: true, inn: '?' }),
      });
    },
  },
  {
    id: 'water', lvl: 3, bn: 'জলের স্তর বৃদ্ধি (নিমজ্জন)',
    gen() {
      if (Math.random() < 0.5) {
        let r, R, n, rise;
        do { r = pick([1, 1.5, 2, 3]); R = pick([3, 4, 5, 6, 7, 8, 9, 10, 12]); n = ri(1, 12); rise = (4 * n * r ** 3) / (3 * R * R); } while (!clean(rise) || R <= 2 * r || rise > 40);
        return mk({
          en: `${n === 1 ? 'A spherical ball' : n + ' spherical balls'} of radius ${f(r)} cm ${n === 1 ? 'is' : 'are'} dropped into a cylindrical vessel of radius ${R} cm containing water. By how much does the water level rise? (balls fully submerged)`,
          bn: `${f(r)} সেমি ব্যাসার্ধের ${n}টি গোলাকার বল, ${R} সেমি ব্যাসার্ধের জলভর্তি বেলনাকার পাত্রে ফেলা হলো (সম্পূর্ণ ডুবে গেছে)। জলের স্তর কত সেমি উঠবে?`,
          ans: rise, unit: ' cm', wrong: [(n * r ** 3) / (R * R), (4 * n * r ** 3) / (3 * R), rise * 3],
          steps: [`বলগুলোর মোট আয়তন = ${n} × (4/3)π × ${f(r)}³`, 'এটাই πR² × উচ্চতা বৃদ্ধি', `বৃদ্ধি = ${n} × 4 × ${r ** 3}/(3 × ${R * R})`, `= ${f(rise)} সেমি`],
          trick: 'π দুপাশেই কেটে যায়: বৃদ্ধি = 4nr³/(3R²)।', fig: F3.balls(R, r, n, { Rl: `${R}`, rise: '?', inn: `${n} × (r = ${f(r)})` }),
        });
      }
      let a, l, b, rise;
      do { a = ri(2, 12); l = ri(5, 30); b = ri(4, 25); rise = a ** 3 / (l * b); } while (!clean(rise) || a >= Math.min(l, b) || rise < 0.1);
      return mk({
        en: `A cube of edge ${a} cm is completely immersed in a rectangular tank of base ${l} cm × ${b} cm containing water. Find the rise in the water level.`,
        bn: `${l} সেমি × ${b} সেমি ভূমির জলভর্তি আয়তাকার ট্যাঙ্কে ${a} সেমি ধারের একটি ঘনক সম্পূর্ণ ডোবানো হলো। জলের স্তর কত উঠবে?`,
        ans: rise, unit: ' cm', wrong: [(a * a) / (l * b) * a * 2, (a * a) / Math.max(l, b), a / 2],
        steps: [`ঘনকের আয়তন = ${a}³ = ${a ** 3} ঘন সেমি`, 'সরানো জল = l × b × বৃদ্ধি', `বৃদ্ধি = ${a ** 3}/(${l} × ${b}) = ${a ** 3}/${l * b}`, `= ${f(rise)} সেমি`],
        trick: 'জলস্তর বৃদ্ধি = a³ ÷ (l × b) এক লাইনে।', fig: F3.tankCube(l, b, a, { ll: `${l}`, bl: `${b}`, al: `${a}`, rise: '?' }),
      });
    },
  },
  {
    id: 'litre', lvl: 1, bn: 'ধারণক্ষমতা: ঘন মিটার ও লিটার',
    gen() {
      const mode = pick(['box', 'depth', 'cyl']);
      if (mode === 'cyl') {
        let k, h, L;
        do { k = ri(1, 10); h = 5 * ri(2, 40); L = (154 * k * k * h) / 1000; } while (!clean(L));
        return mk({
          en: `A cylindrical drum has an internal radius of ${7 * k} cm and height ${h} cm. How many litres of oil can it hold? (π = 22/7)`,
          bn: `একটি বেলনাকার ড্রামের ভেতরের ব্যাসার্ধ ${7 * k} সেমি ও উচ্চতা ${h} সেমি। এতে কত লিটার তেল ধরবে? (π = 22/7)`,
          ans: L, unit: ' L', wrong: [L * 10, L / 10, (44 * k * h) / 1000 || L * 2],
          steps: [`আয়তন = 22/7 × ${7 * k}² × ${h} = ${f(154 * k * k * h)} cm³`, '1 লিটার = 1000 cm³', `ধারণক্ষমতা = ${f(154 * k * k * h)} ÷ 1000 = ${f(L)} লিটার`],
          trick: '154k²h cm³ ÷ 1000 = লিটার (r = 7k)।', fig: F3.cyl(7 * k, h, { rl: `${7 * k}`, hl: `${h}`, water: 0.85, inn: '? L' }),
        });
      }
      const l = pick([1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]), b = pick([1, 1.2, 1.5, 2, 2.5, 3, 4]), h = pick([0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3]), V = l * b * h * 1000;
      if (!clean(V)) return this.gen();
      if (mode === 'depth') {
        const d = pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5]), W = l * b * d * 1000;
        if (!clean(W) || d >= h + 2) return this.gen();
        return mk({
          en: `A rectangular tank with base ${f(l)} m × ${f(b)} m contains ${f(W)} litres of water. Find the depth of the water in cm.`,
          bn: `${f(l)} মি × ${f(b)} মি ভূমির একটি আয়তাকার ট্যাঙ্কে ${f(W)} লিটার জল আছে। জলের গভীরতা কত সেমি?`,
          ans: d * 100, unit: ' cm', wrong: [d * 10, d * 1000, d * 50],
          steps: [`${f(W)} লিটার = ${f(W)} ÷ 1000 m³`, `গভীরতা = ${f(W)} ÷ (1000 × ${f(l)} × ${f(b)}) = ${f(d)} মি`, `= ${f(d * 100)} সেমি`],
          trick: 'গভীরতা (cm) = লিটার ÷ (l × b m²) ÷ 10।', fig: F3.box(l, b, Math.max(l, b) * 0.6, { ll: `${f(l)} m`, bl: `${f(b)} m`, water: 0.55, inn: `${f(W)} L`, top: 'depth = ?' }),
        });
      }
      return mk({
        en: `A rectangular water tank is ${f(l)} m long, ${f(b)} m wide and ${f(h)} m deep. How many litres of water can it hold?`,
        bn: `একটি আয়তাকার জলের ট্যাঙ্ক ${f(l)} মি লম্বা, ${f(b)} মি চওড়া ও ${f(h)} মি গভীর। এতে কত লিটার জল ধরবে?`,
        ans: V, unit: ' L', wrong: [V / 10, V * 10, l * b * h * 100],
        steps: [`আয়তন = ${f(l)} × ${f(b)} × ${f(h)} = ${f(l * b * h)} m³`, '1 m³ = 1000 লিটার', `= ${f(V)} লিটার`],
        trick: '1 m³ = 1000 L — এটাই পুরো অঙ্ক।', fig: F3.box(l, b, h, { ll: `${f(l)}`, bl: `${f(b)}`, hl: `${f(h)}`, water: 0.9, inn: '? L' }),
      });
    },
  },
  {
    id: 'paint', lvl: 1, bn: 'রং করা ঘনক কেটে ছোট ঘনক গোনা',
    gen() {
      if (Math.random() < 0.3) {
        let a, b, c;
        do { a = ri(3, 10); b = ri(3, 10); c = ri(3, 10); } while (a === b && b === c);
        return mk({
          en: `A cuboid ${a} cm × ${b} cm × ${c} cm is painted on all its faces and then cut into 1 cm cubes. How many cubes have no face painted?`,
          bn: `${a} সেমি × ${b} সেমি × ${c} সেমি একটি আয়তঘনের সব তলে রং করে 1 সেমি ঘনকে কাটা হলো। কতগুলো ঘনকে কোনো তলে রং নেই?`,
          ans: (a - 2) * (b - 2) * (c - 2), wrong: [(a - 1) * (b - 1) * (c - 1), a * b * c - 2 * (a * b + b * c + c * a), (a - 2) * (b - 2) * c],
          steps: ['রং-ছাড়া ঘনকগুলো ভেতরের অংশে: প্রতিটি মাত্রা থেকে দুই পাশের 1টি করে বাদ', `= (${a} − 2)(${b} − 2)(${c} − 2)`, `= ${(a - 2) * (b - 2) * (c - 2)}`],
          trick: 'ভেতরের ঘনক = (a − 2)(b − 2)(c − 2)।', fig: F3.box(a, b, c, { ll: `${a}`, bl: `${b}`, hl: `${c}`, grid: [a, c, b], shade: true }),
        });
      }
      const n = ri(3, 12), q = pick([[3, 'three faces', 'তিনটি তলে', 8, 'কোণার ঘনক = 8 (সবসময়)'], [2, 'exactly two faces', 'ঠিক দুটি তলে', 12 * (n - 2), `ধারের ঘনক = 12(n − 2) = 12 × ${n - 2}`], [1, 'exactly one face', 'ঠিক একটি তলে', 6 * (n - 2) ** 2, `তলের মাঝের ঘনক = 6(n − 2)² = 6 × ${(n - 2) ** 2}`], [0, 'no face', 'কোনো তলে নয়', (n - 2) ** 3, `ভেতরের ঘনক = (n − 2)³ = ${n - 2}³`]]);
      const nm = pick([['cube of edge ' + n + ' cm', n + ' সেমি ধারের ঘনক', '1 cm cubes', '1 সেমি ঘনকে'], ['wooden cube', 'কাঠের ঘনক', `${n ** 3} identical small cubes`, `${n ** 3}টি সমান ছোট ঘনকে`]]);
      return mk({
        en: `A ${nm[0]} is painted on all faces and then cut into ${nm[2]}. How many small cubes have ${q[1]} painted?`,
        bn: `একটি ${nm[1]}-এর সব তলে রং করে ${nm[3]} কাটা হলো। কতগুলো ছোট ঘনকের ${q[2]} রং আছে?`,
        ans: q[3], wrong: [8, 12 * (n - 2), 6 * (n - 2) ** 2, (n - 2) ** 3, 6 * n * n, 12 * n].filter((v) => v !== q[3]),
        steps: [`প্রতি ধারে n = ${n}টি ছোট ঘনক`, q[4], `= ${q[3]}টি`],
        trick: '3 তল: 8, 2 তল: 12(n − 2), 1 তল: 6(n − 2)², 0 তল: (n − 2)³ — যোগফল n³।', fig: F3.box(1, 1, 1, { ll: `n = ${n}`, grid: [n, n, n], shade: true }),
      });
    },
  },
  {
    id: 'prism', lvl: 1, bn: 'প্রিজম (Prism)',
    gen() {
      const mode = pick(['vol', 'lsa', 'tsa', 'eq']);
      if (mode === 'eq') {
        const a = 2 * ri(1, 12), h = ri(3, 30), c = (a * a * h) / 4;
        return mkS({
          en: `Find the volume of a right prism of height ${h} cm whose base is an equilateral triangle of side ${a} cm.`,
          bn: `${h} সেমি উচ্চতার একটি খাড়া প্রিজমের ভূমি ${a} সেমি বাহুর সমবাহু ত্রিভুজ। আয়তন কত?`,
          ans: `${c}√3 cm³`, wrong: [`${f(c / 3)}√3 cm³`, `${2 * c}√3 cm³`, `${c} cm³`, `${4 * c}√3 cm³`],
          steps: [`ভূমির ক্ষেত্রফল = (√3/4) × ${a}² = ${(a * a) / 4}√3`, 'আয়তন = ভূমির ক্ষেত্রফল × উচ্চতা', `= ${(a * a) / 4}√3 × ${h} = ${c}√3 ঘন সেমি`],
          trick: 'আয়তন = (√3/4)a² × h — a = 2k হলে k²√3 × h।', fig: F3.eqPrism(a, h, { al: `${a}`, hl: `${h}`, inn: '?' }),
        });
      }
      const [p, q, r] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]]), h = ri(4, 30);
      const B = (p * q) / 2, P = p + q + r;
      const ans = { vol: B * h, lsa: P * h, tsa: P * h + 2 * B }[mode];
      const nm = { vol: ['volume', 'আয়তন'], lsa: ['lateral surface area', 'পার্শ্বতলের ক্ষেত্রফল'], tsa: ['total surface area', 'সমগ্র তলের ক্ষেত্রফল'] }[mode];
      return mk({
        en: `The base of a right prism is a right-angled triangle with sides ${p} cm, ${q} cm and ${r} cm, and its height is ${h} cm. Find its ${nm[0]}.`,
        bn: `একটি খাড়া প্রিজমের ভূমি ${p} সেমি, ${q} সেমি ও ${r} সেমি বাহুর সমকোণী ত্রিভুজ এবং উচ্চতা ${h} সেমি। এর ${nm[1]} কত?`,
        ans, unit: mode === 'vol' ? ' cm³' : ' cm²', wrong: mode === 'vol' ? [p * q * h, (B * h) / 3, P * h] : mode === 'lsa' ? [P * h + 2 * B, B * h, (p + q) * h] : [P * h, P * h + B, B * h],
        steps: [`ভূমির ক্ষেত্রফল = ½ × ${p} × ${q} = ${B}, ভূমির পরিসীমা = ${P}`, mode === 'vol' ? 'আয়তন = ভূমি × উচ্চতা' : mode === 'lsa' ? 'পার্শ্বতল = ভূমির পরিসীমা × উচ্চতা' : 'সমগ্র তল = পার্শ্বতল + 2 × ভূমি', mode === 'vol' ? `= ${B} × ${h} = ${ans} ঘন সেমি` : mode === 'lsa' ? `= ${P} × ${h} = ${ans} বর্গ সেমি` : `= ${P * h} + 2 × ${B} = ${ans} বর্গ সেমি`],
        trick: 'প্রিজমে: আয়তন = ভূমি × h, পার্শ্বতল = পরিসীমা × h।', fig: F3.triPrism(p, q, h, { pl: `${p}`, ql: `${q}`, hl: `${h}`, inn: '?', shade: mode !== 'vol' }),
      });
    },
  },
  {
    id: 'pyramid', lvl: 2, bn: 'পিরামিড (বর্গ ও ত্রিভুজ ভূমি)',
    gen() {
      const [x, h, l] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [6, 8, 10], [8, 6, 10], [7, 24, 25], [24, 7, 25], [9, 12, 15], [12, 9, 15], [16, 12, 20], [20, 21, 29]]), m = ri(1, 3);
      const a = 2 * x * m, H = h * m, L = l * m, mode = pick(['slant', 'vol', 'lsa', 'tsa', 'tri']);
      if (mode === 'tri') {
        const [p, q] = pick([[6, 8], [5, 12], [9, 12], [8, 15], [7, 24], [12, 16]]), hh = 3 * ri(2, 12);
        return mk({
          en: `A pyramid has a right-angled triangular base with perpendicular sides ${p} cm and ${q} cm. If its height is ${hh} cm, find its volume.`,
          bn: `একটি পিরামিডের ভূমি সমকোণী ত্রিভুজ, যার লম্ব বাহু দুটি ${p} সেমি ও ${q} সেমি। উচ্চতা ${hh} সেমি হলে আয়তন কত?`,
          ans: (p * q * hh) / 6, unit: ' cm³', wrong: [(p * q * hh) / 2, (p * q * hh) / 3, p * q * hh],
          steps: [`ভূমি = ½ × ${p} × ${q} = ${(p * q) / 2}`, 'আয়তন = ⅓ × ভূমি × উচ্চতা', `= ⅓ × ${(p * q) / 2} × ${hh} = ${(p * q * hh) / 6} ঘন সেমি`],
          trick: 'V = pqh/6 সরাসরি (½ × ⅓)।', fig: F3.triPyr(p, q, hh, { pl: `${p}`, ql: `${q}`, hl: `${hh}`, inn: '?' }),
        });
      }
      const ans = { slant: L, vol: (a * a * H) / 3, lsa: 2 * a * L, tsa: 2 * a * L + a * a }[mode];
      const nm = { slant: ['slant height', 'তির্যক উচ্চতা'], vol: ['volume', 'আয়তন'], lsa: ['lateral surface area', 'পার্শ্বতলের ক্ষেত্রফল'], tsa: ['total surface area', 'সমগ্র তলের ক্ষেত্রফল'] }[mode];
      if (mode === 'vol' && !clean(ans)) return this.gen();
      return mk({
        en: `A right pyramid stands on a square base of side ${a} cm and its height is ${H} cm. Find its ${nm[0]}.`,
        bn: `একটি খাড়া পিরামিডের ভূমি ${a} সেমি বাহুর বর্গ এবং উচ্চতা ${H} সেমি। এর ${nm[1]} কত?`,
        ans, unit: mode === 'slant' ? ' cm' : mode === 'vol' ? ' cm³' : ' cm²', wrong: mode === 'slant' ? [Math.round(Math.sqrt(H * H + a * a) * 100) / 100, H + x * m, L + 2] : mode === 'vol' ? [a * a * H, (a * a * H) / 2, (4 * a * L) / 3] : mode === 'lsa' ? [4 * a * L, 2 * a * H, a * L] : [2 * a * L, 4 * a * L + a * a, 2 * a * H + a * a],
        steps: [`শীর্ষ, ভূমির কেন্দ্র ও বাহুর মধ্যবিন্দু মিলে সমকোণী ত্রিভুজ: h = ${H}, a/2 = ${x * m}`, `তির্যক উচ্চতা l = √(h² + (a/2)²) = √(${H * H} + ${(x * m) ** 2}) = ${L}`, mode === 'slant' ? `= ${L} সেমি` : mode === 'vol' ? `আয়তন = ⅓ × a² × h = ⅓ × ${a * a} × ${H}` : mode === 'lsa' ? 'পার্শ্বতল = ½ × ভূমির পরিসীমা × l = ½ × 4a × l' : 'সমগ্র তল = পার্শ্বতল + ভূমি = 2al + a²', ...(mode === 'slant' ? [] : [`= ${f(ans)} ${mode === 'vol' ? 'ঘন সেমি' : 'বর্গ সেমি'}`])],
        trick: 'তির্যক উচ্চতায় a/2 (বাহুর অর্ধেক) লাগে, কর্ণের অর্ধেক নয়।', fig: F3.sqPyr(a, H, { al: `${a}`, hl: `${H}`, ll: mode === 'slant' ? '?' : 'l', inn: mode === 'slant' ? '' : '?' }),
      });
    },
  },
  {
    id: 'hollow', lvl: 2, bn: 'ফাঁপা বেলন, পাইপ ও খোলস',
    gen() {
      const mode = pick(['pipe', 'pipe', 'shell', 'bowl']);
      if (mode === 'pipe') {
        let u, t, R, r;
        do { u = ri(1, 6); t = pick([1, 2, 3, 4]); R = (7 * u + t) / 2; r = (7 * u - t) / 2; } while (r <= 0);
        const h = ri(5, 60), V = 22 * u * t * h, dia = Math.random() < 0.4;
        return mk({
          en: dia ? `A metal pipe is ${h} cm long. Its external and internal diameters are ${f(2 * R)} cm and ${f(2 * r)} cm. Find the volume of metal used. (π = 22/7)` : `A hollow cylinder has outer radius ${f(R)} cm, inner radius ${f(r)} cm and height ${h} cm. Find the volume of the material. (π = 22/7)`,
          bn: dia ? `একটি ধাতব পাইপ ${h} সেমি লম্বা; বাইরের ও ভেতরের ব্যাস ${f(2 * R)} সেমি ও ${f(2 * r)} সেমি। ধাতুর আয়তন কত? (π = 22/7)` : `একটি ফাঁপা বেলনের বাইরের ব্যাসার্ধ ${f(R)} সেমি, ভেতরের ${f(r)} সেমি ও উচ্চতা ${h} সেমি। উপাদানের আয়তন কত? (π = 22/7)`,
          ans: V, unit: ' cm³', wrong: [PI * t * t * h, PI * R * R * h, 4 * V],
          steps: [...(dia ? [`R = ${f(R)}, r = ${f(r)}`] : []), 'আয়তন = π(R² − r²)h = π(R + r)(R − r)h', `= 22/7 × ${7 * u} × ${t} × ${h}`, `= ${V} ঘন সেমি`],
          trick: 'π(R + r)(R − r)h: R + r ও R − r আগে বের করো — বর্গ করার দরকার নেই।', fig: F3.cyl(R, h, { inner: r, rl: dia ? `D = ${f(2 * R)}` : `R = ${f(R)}`, rl2: dia ? `d = ${f(2 * r)}` : `r = ${f(r)}`, hl: `${h}`, inn: '?' }),
        });
      }
      if (mode === 'shell') {
        let R, r;
        do { R = ri(3, 12); r = ri(1, R - 1); } while ((R ** 3 - r ** 3) % 3);
        return mkS({
          en: `Find the volume of metal in a hollow sphere with external radius ${R} cm and internal radius ${r} cm (in terms of π).`,
          bn: `বাইরের ব্যাসার্ধ ${R} সেমি ও ভেতরের ব্যাসার্ধ ${r} সেমি এমন ফাঁপা গোলকে ধাতুর আয়তন কত (π-এর মাধ্যমে)?`,
          ans: `${(4 * (R ** 3 - r ** 3)) / 3}π cm³`, wrong: [`${(4 * (R - r) ** 3) / 3 === Math.round((4 * (R - r) ** 3) / 3) ? (4 * (R - r) ** 3) / 3 : 4 * (R - r) ** 3}π cm³`, `${4 * (R * R - r * r)}π cm³`, `${(2 * (R ** 3 - r ** 3)) / 3}π cm³`, `${R ** 3 - r ** 3}π cm³`],
          steps: ['আয়তন = (4/3)π(R³ − r³)', `= (4/3)π(${R ** 3} − ${r ** 3}) = (4/3)π × ${R ** 3 - r ** 3}`, `= ${(4 * (R ** 3 - r ** 3)) / 3}π ঘন সেমি`],
          trick: '(4/3)π(R³ − r³) — ঘনের অন্তর; (R − r)³ ফাঁদ।', fig: F3.sph(R, { inner: r, rl: `${R}`, inn: `r = ${r}` }),
        });
      }
      const k = ri(1, 8), r = 7 * k, t = pick([0.5, 1, 1.5, 2, 3.5, 7]), R = r + t, T = PI * (3 * R * R + r * r);
      if (!clean(T)) return this.gen();
      return mk({
        en: `A hemispherical bowl has inner radius ${r} cm and thickness ${f(t)} cm. Find its total surface area (inner + outer curved surfaces + rim). (π = 22/7)`,
        bn: `একটি অর্ধগোলাকার বাটির ভেতরের ব্যাসার্ধ ${r} সেমি ও পুরুত্ব ${f(t)} সেমি। এর মোট তলের ক্ষেত্রফল (ভেতর + বাইরের বক্রতল + কিনারা) কত? (π = 22/7)`,
        ans: T, unit: ' cm²', wrong: [PI * 2 * (R * R + r * r), PI * 3 * R * R, PI * (2 * R * R + 2 * r * r + R * R)],
        steps: [`R = ${r} + ${f(t)} = ${f(R)}`, 'বাইরে 2πR², ভেতরে 2πr², কিনারা π(R² − r²) → মোট π(3R² + r²)', `= 22/7 × (3 × ${f(R * R)} + ${r * r})`, `= ${f(T)} বর্গ সেমি`],
        trick: 'কিনারার বলয় π(R² − r²) ভুলে গেলে উত্তর কম আসে।', fig: F3.hemi(R, { inner: r, rl: `R = ${f(R)}`, rl2: `${r}`, inn: '?' }),
      });
    },
  },
  {
    id: 'tent', lvl: 2, bn: 'শঙ্কু আকার তাঁবু: ক্যানভাস ও খরচ',
    gen() {
      const [r, h, l] = pick(CONE), mode = pick(['len', 'cost', 'air']);
      const C = PI * r * l;
      if (mode === 'air') {
        const V = (PI * r * r * h) / 3, per = pick([2, 4, 5, 8, 10, 11, 14, 20, 22, 28]);
        if (!Number.isInteger(V / per)) return this.gen();
        return mk({
          en: `A conical tent has base radius ${r} m and height ${h} m. If each person needs ${per} m³ of air, how many persons can the tent hold?`,
          bn: `একটি শঙ্কু আকার তাঁবুর ভূমির ব্যাসার্ধ ${r} মি ও উচ্চতা ${h} মি। প্রতিজনের ${per} ঘন মিটার বাতাস লাগলে কতজন থাকতে পারবে? (π = 22/7)`,
          ans: V / per, wrong: [(3 * V) / per, (PI * r * r) / per, V / per / 2],
          steps: [`আয়তন = ⅓ × 22/7 × ${r}² × ${h} = ${f(V)} m³`, `লোকসংখ্যা = ${f(V)} ÷ ${per}`, `= ${f(V / per)} জন`],
          trick: 'লোক = (⅓πr²h) ÷ প্রতিজনের বাতাস; r = 7k হলে ⅓ × 154k² × h।', fig: F3.cone(r, h, { rl: `${r}`, hl: `${h}`, inn: `${per} m³` }),
        });
      }
      if (mode === 'cost') {
        const rate = pick([2, 5, 10, 12, 15, 20, 25, 50]);
        return mk({
          en: `A conical tent is ${h} m high and the radius of its base is ${r} m. Find the cost of the canvas required at ₹${rate} per m². (π = 22/7)`,
          bn: `একটি শঙ্কু আকার তাঁবু ${h} মি উঁচু ও ভূমির ব্যাসার্ধ ${r} মি। প্রতি বর্গমিটার ₹${rate} হারে ক্যানভাসের খরচ কত? (π = 22/7)`,
          ans: C * rate, pre: '₹', wrong: [PI * r * h * rate, PI * r * (l + r) * rate, (C * rate) / 2],
          steps: [`l = √(${r}² + ${h}²) = ${l}`, `ক্যানভাস = πrl = 22/7 × ${r} × ${l} = ${f(C)} m²`, `খরচ = ${f(C)} × ${rate} = ₹${f(C * rate)}`],
          trick: 'ক্যানভাস = πrl (মেঝে নয়); l ত্রয়ী থেকে মুখে।', fig: F3.cone(r, h, { rl: `${r}`, hl: `${h}`, ll: 'l', shade: true, inn: `₹${rate}/m²` }),
        });
      }
      const w = pick([1, 1.5, 2, 2.5, 4, 5, 10]);
      if (!clean(C / w)) return this.gen();
      return mk({
        en: `How many metres of canvas ${f(w)} m wide is required to make a conical tent of base radius ${r} m and height ${h} m? (π = 22/7)`,
        bn: `${r} মি ভূমির ব্যাসার্ধ ও ${h} মি উচ্চতার শঙ্কু আকার তাঁবু বানাতে ${f(w)} মি চওড়া কত মিটার ক্যানভাস লাগবে? (π = 22/7)`,
        ans: C / w, unit: ' m', wrong: [C, (PI * r * h) / w, C / w / 2],
        steps: [`l = √(${r * r} + ${h * h}) = ${l}`, `ক্যানভাসের ক্ষেত্রফল = πrl = ${f(C)} m²`, `দৈর্ঘ্য = ${f(C)} ÷ ${f(w)} = ${f(C / w)} মি`],
        trick: 'দৈর্ঘ্য = πrl ÷ চওড়া — l ত্রয়ী থেকে।', fig: F3.cone(r, h, { rl: `${r}`, hl: `${h}`, ll: 'l', shade: true, inn: `w = ${f(w)}` }),
      });
    },
  },
  {
    id: 'combo3', lvl: 2, bn: 'মিশ্র ঘনবস্তু (খেলনা, ক্যাপসুল, তাঁবু)',
    gen() {
      const mode = pick(['toy', 'caps', 'cyltent']);
      if (mode === 'toy') {
        let k, h;
        do { k = ri(1, 4); h = ri(3, 40); } while ((14 * k + h) % 3);
        const r = 7 * k, V = (154 * k * k * (2 * r + h)) / 3;
        return mk({
          en: `A toy is in the form of a cone of height ${h} cm mounted on a hemisphere of the same radius ${r} cm. Find the volume of the toy. (π = 22/7)`,
          bn: `একটি খেলনা ${r} সেমি ব্যাসার্ধের অর্ধগোলকের উপর একই ব্যাসার্ধ ও ${h} সেমি উচ্চতার শঙ্কু বসিয়ে তৈরি। খেলনার আয়তন কত? (π = 22/7)`,
          ans: V, unit: ' cm³', wrong: [(154 * k * k * (4 * r + h)) / 3, (154 * k * k * (r + h)) / 3, 154 * k * k * (2 * r + h)],
          steps: ['আয়তন = (2/3)πr³ + (1/3)πr²h = (1/3)πr²(2r + h)', `= ⅓ × 22/7 × ${r * r} × (${2 * r} + ${h})`, `= ${f(V)} ঘন সেমি`],
          trick: 'πr²/3 সাধারণ গুণনীয়ক নিলে হিসাব ছোট হয়।', fig: F3.toy(r, h, { rl: `${r}`, hl: `${h}`, inn: 'V = ?' }),
        });
      }
      if (mode === 'caps') {
        const k = ri(1, 6), r = 3.5 * k, Lt = 2 * r + ri(2, 40);
        return mk({
          en: `A capsule is a cylinder with a hemisphere at each end. Its total length is ${f(Lt)} mm and its diameter is ${f(2 * r)} mm. Find its surface area. (π = 22/7)`,
          bn: `একটি ক্যাপসুল বেলন আকার, দুই প্রান্তে অর্ধগোলক। মোট দৈর্ঘ্য ${f(Lt)} মিমি এবং ব্যাস ${f(2 * r)} মিমি। এর তলের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: 2 * PI * r * Lt, unit: ' mm²', wrong: [2 * PI * r * (Lt - 2 * r), 2 * PI * r * Lt + 2 * PI * r * r, PI * r * Lt],
          steps: [`বেলনের দৈর্ঘ্য = ${f(Lt)} − ${f(2 * r)} = ${f(Lt - 2 * r)}`, `তল = 2πr × ${f(Lt - 2 * r)} + 4πr² = 2πr(${f(Lt - 2 * r)} + ${f(2 * r)}) = 2πr × মোট দৈর্ঘ্য`, `= 2 × 22/7 × ${f(r)} × ${f(Lt)} = ${f(2 * PI * r * Lt)} বর্গ মিমি`],
          trick: 'ক্যাপসুলের তল = 2πr × মোট দৈর্ঘ্য — চমৎকার শর্টকাট।', fig: F3.capsule(r, Lt, { ll: `${f(Lt)}`, dl: `${f(2 * r)}`, shade: true, inn: '?' }),
        });
      }
      const [r, h, l] = pick(CONE), H = ri(2, 20), A = 2 * PI * r * H + PI * r * l;
      return mk({
        en: `A tent is a cylinder of radius ${r} m and height ${H} m surmounted by a cone of the same radius and height ${h} m. Find the area of canvas needed (no floor). (π = 22/7)`,
        bn: `একটি তাঁবু ${r} মি ব্যাসার্ধ ও ${H} মি উচ্চতার বেলনের উপর একই ব্যাসার্ধ ও ${h} মি উচ্চতার শঙ্কু। কত বর্গমিটার ক্যানভাস লাগবে (মেঝে বাদে)? (π = 22/7)`,
        ans: A, unit: ' m²', wrong: [A + PI * r * r, 2 * PI * r * H + PI * r * h, PI * r * (2 * H + l + r)],
        steps: [`শঙ্কুর l = √(${r * r} + ${h * h}) = ${l}`, `বেলনের বক্রতল = 2πrH = ${f(2 * PI * r * H)}`, `শঙ্কুর বক্রতল = πrl = ${f(PI * r * l)}`, `মোট = ${f(A)} বর্গমিটার`],
        trick: 'ক্যানভাস = 2πrH + πrl = πr(2H + l) — একসাথে গুণ।', fig: F3.cylTent(r, H, h, { rl: `${r}`, Hl: `${H}`, hl: `${h}`, shade: true, inn: '?' }),
      });
    },
  },
  {
    id: 'hexp', lvl: 3, bn: 'ষড়ভুজ/ত্রিভুজ ভূমির প্রিজম-পিরামিড ও চতুস্তলক',
    gen() {
      const mode = pick(['hprism', 'hpyr', 'tpyr', 'tetra']), a = 2 * ri(1, 10), h = ri(2, 30);
      if (mode === 'tetra') {
        const k = ri(1, 6), e = 6 * k, sa = Math.random() < 0.5;
        return mkS({
          en: `Find the ${sa ? 'total surface area' : 'volume'} of a regular tetrahedron of edge ${e} cm.`,
          bn: `${e} সেমি ধারের সুষম চতুস্তলকের ${sa ? 'সমগ্র তলের ক্ষেত্রফল' : 'আয়তন'} কত?`,
          ans: sa ? `${e * e}√3 cm²` : `${18 * k ** 3}√2 cm³`, wrong: sa ? [`${(e * e) / 4}√3 cm²`, `${3 * e * e}√3 cm²`, `${e * e}√2 cm²`, `${(3 * e * e) / 4}√3 cm²`] : [`${36 * k ** 3}√2 cm³`, `${18 * k ** 3}√3 cm³`, `${9 * k ** 3}√2 cm³`, `${72 * k ** 3}√2 cm³`],
          steps: sa ? ['চারটি সমবাহু ত্রিভুজ তল', `= 4 × (√3/4) × ${e}²`, `= ${e * e}√3 বর্গ সেমি`] : ['আয়তন = a³/(6√2) = (√2/12)a³', `= (√2/12) × ${e ** 3}`, `= ${18 * k ** 3}√2 ঘন সেমি`],
          trick: 'চতুস্তলক: তল √3a², আয়তন √2a³/12।', fig: F3.tetra(e, { al: `${e}`, inn: '?', shade: sa }),
        });
      }
      const base = mode === 'tpyr' ? (a * a) / 4 : (3 * a * a) / 2, V = mode === 'hprism' ? base * h : (base * h) / 3;
      if (!clean(V)) return this.gen();
      const nm = { hprism: ['right prism with a regular hexagonal base', 'সুষম ষড়ভুজ ভূমির খাড়া প্রিজম'], hpyr: ['pyramid with a regular hexagonal base', 'সুষম ষড়ভুজ ভূমির পিরামিড'], tpyr: ['pyramid with an equilateral triangular base', 'সমবাহু ত্রিভুজ ভূমির পিরামিড'] }[mode];
      return mkS({
        en: `Find the volume of a ${nm[0]} of side ${a} cm and height ${h} cm.`, bn: `${a} সেমি বাহু ও ${h} সেমি উচ্চতার ${nm[1]}-এর আয়তন কত?`,
        ans: `${f(V)}√3 cm³`, wrong: [`${f(mode === 'hprism' ? V / 3 : V * 3)}√3 cm³`, `${f(V * 2)}√3 cm³`, `${f(V)}√2 cm³`, `${f(V / 2)}√3 cm³`],
        steps: [mode === 'tpyr' ? `ভূমি = (√3/4) × ${a}² = ${f(base)}√3` : `ভূমি (ষড়ভুজ) = (3√3/2) × ${a}² = ${f(base)}√3`, mode === 'hprism' ? 'আয়তন = ভূমি × উচ্চতা' : 'আয়তন = ⅓ × ভূমি × উচ্চতা', `= ${f(V)}√3 ঘন সেমি`],
        trick: 'ষড়ভুজ ভূমি = 6 × সমবাহু ত্রিভুজ; পিরামিড হলে ⅓।', fig: mode === 'tpyr' ? F3.eqPyr(a, h, { al: `${a}`, hl: `${h}`, inn: '?' }) : F3.hexS(a, h, mode === 'hpyr', { al: `${a}`, hl: `${h}`, inn: '?' }),
      });
    },
  },
  {
    id: 'pipe', lvl: 3, bn: 'পাইপ দিয়ে জল প্রবাহ ও ট্যাঙ্ক ভরা',
    gen() {
      if (Math.random() < 0.5) {
        let a, v, T, i, j, rise;
        do { a = ri(1, 3); v = pick([3, 5, 6, 9, 10, 12, 15]); T = pick([30, 45, 60, 90, 120, 150, 180]); i = ri(1, 6); j = ri(1, 8); rise = (a * a * v * T) / (3 * i * j); } while (!clean(rise) || rise < 5 || rise > 400);
        const L = 11 * i, B = 7 * j, askT = Math.random() < 0.5;
        return mk({
          en: askT ? `Water flows at ${v} km/h through a pipe of internal diameter ${14 * a} cm into a rectangular tank ${L} m long and ${B} m wide. In how many minutes will the water level rise by ${f(rise)} cm? (π = 22/7)` : `Water flows at ${v} km/h through a pipe of internal diameter ${14 * a} cm into a rectangular tank ${L} m × ${B} m. By how many cm does the water level rise in ${T} minutes? (π = 22/7)`,
          bn: askT ? `${14 * a} সেমি অন্তর্ব্যাসের পাইপ দিয়ে ${v} কিমি/ঘণ্টা বেগে জল ${L} মি × ${B} মি আয়তাকার ট্যাঙ্কে পড়ছে। কত মিনিটে জলস্তর ${f(rise)} সেমি উঠবে? (π = 22/7)` : `${14 * a} সেমি অন্তর্ব্যাসের পাইপ দিয়ে ${v} কিমি/ঘণ্টা বেগে জল ${L} মি × ${B} মি ট্যাঙ্কে পড়ছে। ${T} মিনিটে জলস্তর কত সেমি উঠবে? (π = 22/7)`,
          ans: askT ? T : rise, unit: askT ? ' min' : ' cm', wrong: askT ? [T / 2, T * 2, T + 30] : [rise / 2, rise * 2, rise * 4],
          steps: [`পাইপের ব্যাসার্ধ = ${7 * a} সেমি = ${f(0.07 * a)} মি, বেগ = ${v * 1000} মি/ঘণ্টা`, `প্রতি ঘণ্টায় জল = 22/7 × ${f(0.07 * a)}² × ${v * 1000} = ${f(15.4 * a * a * v)} m³`, `${T} মিনিটে = ${f(15.4 * a * a * v)} × ${T}/60 = ${f((15.4 * a * a * v * T) / 60)} m³`, `জলস্তর = ${f((15.4 * a * a * v * T) / 60)} ÷ (${L} × ${B}) মি = ${f(rise)} সেমি`],
          trick: 'প্রবাহ/ঘণ্টা = πr² × v (সব মিটারে); সময় বা উচ্চতা = আয়তন ÷ (প্রবাহ বা ভূমি) — একক আগে মেলাও।', fig: F3.pipe({ k: 'box', l: L, b: B }, { ll: `${L} m`, bl: `${B} m`, pl: `${14 * a} cm`, vl: `${v} km/h` }),
        });
      }
      let r, s, R, H, t;
      do { r = ri(1, 5); s = pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]); R = ri(1, 6) / 2; H = ri(1, 8); t = (R * R * H * 10000) / (r * r * s); } while (!clean(t) || t < 5 || t > 600 || !Number.isInteger(t));
      return mk({
        en: `Water flows at ${s} m per minute through a cylindrical pipe of internal radius ${r} cm into a cylindrical tank of base radius ${f(R * 100)} cm. In how many minutes will the water rise to a height of ${H} m?`,
        bn: `${r} সেমি অন্তর্ব্যাসার্ধের বেলনাকার পাইপ দিয়ে মিনিটে ${s} মি বেগে জল ${f(R * 100)} সেমি ভূমির ব্যাসার্ধের বেলনাকার ট্যাঙ্কে পড়ছে। কত মিনিটে জল ${H} মি উঁচু হবে?`,
        ans: t, unit: ' min', wrong: [t / 2, t * 2, t / 10],
        steps: ['π দুপাশে কেটে যায়: r²·(বেগ)·t = R²·H', `${r}² × ${s * 100} × t = ${f(R * 100)}² × ${H * 100} (সব সেমিতে)`, `t = ${f(R * R * 10000 * H * 100)} ÷ ${r * r * s * 100}`, `= ${f(t)} মিনিট`],
        trick: 'দুটোই বেলন হলে π বাদ: t = R²H ÷ (r² × বেগ)।', fig: F3.pipe({ k: 'cyl' }, { Rl: `${f(R * 100)} cm`, pl: `r = ${r} cm`, vl: `${s} m/min` }),
      });
    },
  },
  {
    id: 'sec2cone', lvl: 3, bn: 'বৃত্তকলা মুড়িয়ে শঙ্কু',
    gen() {
      if (Math.random() < 0.35) {
        const R = 2 * ri(2, 20), ask = pick(['r', 'h', 'ang']);
        if (ask === 'h') return mkS({
          en: `A semicircular sheet of radius ${R} cm is bent to form a cone. Find the height of the cone.`, bn: `${R} সেমি ব্যাসার্ধের অর্ধবৃত্তাকার পাত মুড়িয়ে শঙ্কু বানানো হলো। শঙ্কুর উচ্চতা কত?`,
          ans: `${R / 2}√3 cm`, wrong: [`${R}√3 cm`, `${R / 2}√2 cm`, `${R / 2} cm`, `${R}√2 cm`],
          steps: [`পরিধি মেলাই: 2πr = πR → r = R/2 = ${R / 2}`, `তির্যক উচ্চতা = R = ${R}`, `h = √(${R}² − ${R / 2}²) = ${R / 2}√3 সেমি`],
          trick: 'অর্ধবৃত্ত → শঙ্কু: r = R/2, h = (√3/2)R, শীর্ষকোণ 60°।', fig: F3.secCone(R, 180, R / 2, (R / 2) * Math.sqrt(3), { Rl: `${R}`, hl: '?' }),
        });
        return mk({
          en: ask === 'r' ? `A semicircular sheet of radius ${R} cm is bent to form a cone. Find the radius of the base of the cone.` : `A semicircular sheet is bent into a cone. Find the vertical angle (apex angle) of the cone in degrees.`,
          bn: ask === 'r' ? `${R} সেমি ব্যাসার্ধের অর্ধবৃত্তাকার পাত মুড়িয়ে শঙ্কু বানানো হলো। শঙ্কুর ভূমির ব্যাসার্ধ কত?` : 'একটি অর্ধবৃত্তাকার পাত মুড়িয়ে শঙ্কু বানানো হলো। শঙ্কুর শীর্ষকোণ কত ডিগ্রি?',
          ans: ask === 'r' ? R / 2 : 60, unit: ask === 'r' ? ' cm' : '°', wrong: ask === 'r' ? [R, R / 4, R / 3] : [90, 30, 120],
          steps: ask === 'r' ? ['চাপের দৈর্ঘ্য = শঙ্কুর ভূমির পরিধি', `πR = 2πr → r = R/2`, `= ${R / 2} সেমি`] : ['r = R/2, তির্যক উচ্চতা = R', 'sin(অর্ধ-শীর্ষকোণ) = r/l = 1/2 → 30°', 'শীর্ষকোণ = 60°'],
          trick: 'চাপের দৈর্ঘ্যই ভূমির পরিধি হয়; ব্যাসার্ধই তির্যক উচ্চতা।', fig: F3.secCone(R, 180, R / 2, (R / 2) * Math.sqrt(3), { Rl: ask === 'r' ? `${R}` : 'R', rl: ask === 'r' ? '?' : '' }),
        });
      }
      const [p, q, s, th] = pick([[3, 4, 5, 216], [4, 3, 5, 288]]), m = ri(1, 12), r = p * m, h = q * m, R = s * m, ask = pick(['r', 'h', 'csa', 'vol']);
      const nm = { r: ['the radius of the base of the cone', 'শঙ্কুর ভূমির ব্যাসার্ধ'], h: ['the height of the cone', 'শঙ্কুর উচ্চতা'], csa: ['the curved surface area of the cone (in terms of π)', 'শঙ্কুর বক্রতল (π-এর মাধ্যমে)'], vol: ['the volume of the cone (in terms of π)', 'শঙ্কুর আয়তন (π-এর মাধ্যমে)'] }[ask];
      const base = [`r = R × θ/360 = ${R} × ${th}/360 = ${r}`, `তির্যক উচ্চতা l = R = ${R}`];
      if (ask === 'r' || ask === 'h') return mk({
        en: `A sector of a circle of radius ${R} cm and central angle ${th}° is folded to form a cone (radii joined). Find ${nm[0]}.`,
        bn: `${R} সেমি ব্যাসার্ধ ও ${th}° কেন্দ্রস্থ কোণের একটি বৃত্তকলা মুড়িয়ে (দুই ব্যাসার্ধ জুড়ে) শঙ্কু বানানো হলো। ${nm[1]} কত?`,
        ans: ask === 'r' ? r : h, unit: ' cm', wrong: ask === 'r' ? [h, R, (R * th) / 180] : [r, R, Math.round(Math.sqrt(R * R + r * r) * 100) / 100],
        steps: [...base, ...(ask === 'h' ? [`h = √(${R}² − ${r}²) = ${h} সেমি`] : [`= ${r} সেমি`])],
        trick: 'r = R × θ/360, l = R; θ = 216° → 3-4-5 ত্রয়ী (r : h : l = 3 : 4 : 5), 288° → 4 : 3 : 5।', fig: F3.secCone(R, th, r, h, { Rl: `${R}`, rl: ask === 'r' ? '?' : '', hl: ask === 'h' ? '?' : '' }),
      });
      const ans = ask === 'csa' ? `${r * R}π cm²` : `${(r * r * h) / 3}π cm³`;
      return mkS({
        en: `A sector of a circle of radius ${R} cm and central angle ${th}° is folded to form a cone. Find ${nm[0]}.`,
        bn: `${R} সেমি ব্যাসার্ধ ও ${th}° কেন্দ্রস্থ কোণের বৃত্তকলা মুড়িয়ে শঙ্কু বানানো হলো। ${nm[1]} কত?`,
        ans, wrong: ask === 'csa' ? [`${r * h}π cm²`, `${R * R}π cm²`, `${r * (R + r)}π cm²`, `${2 * r * R}π cm²`] : [`${r * r * h}π cm³`, `${f((r * r * R) / 3)}π cm³`, `${f((h * h * r) / 3)}π cm³`, `${(2 * r * r * h) / 3}π cm³`],
        steps: [...base, `h = √(${R * R} − ${r * r}) = ${h}`, ask === 'csa' ? `বক্রতল = πrl = π × ${r} × ${R} = ${r * R}π (= বৃত্তকলার ক্ষেত্রফল)` : `আয়তন = ⅓πr²h = ⅓π × ${r * r} × ${h} = ${(r * r * h) / 3}π`],
        trick: 'বক্রতল = মূল বৃত্তকলার ক্ষেত্রফলই।', fig: F3.secCone(R, th, r, h, { Rl: `${R}`, ll: `${R}` }),
      });
    },
  },
  {
    id: 'rain', lvl: 3, bn: 'বৃষ্টির জল, কুয়ো খোঁড়া ও বাঁধ',
    gen() {
      const mode = pick(['rain', 'emb', 'field']);
      if (mode === 'rain') {
        let l, b, x, k, rise;
        do { l = ri(5, 40); b = ri(5, 30); x = pick([1, 2, 2.5, 3, 4, 5, 6, 7, 10]); k = ri(1, 5); rise = (l * b * x) / (100 * 1.54 * k * k); } while (!clean(rise) || rise < 0.1 || rise > 20);
        return mk({
          en: `The rain falling on a flat roof ${l} m × ${b} m is collected in a cylindrical tank of base radius ${f(0.7 * k)} m. If ${f(x)} cm of rain falls, by how many metres does the water in the tank rise? (π = 22/7)`,
          bn: `${l} মি × ${b} মি সমতল ছাদে পড়া বৃষ্টির জল ${f(0.7 * k)} মি ভূমির ব্যাসার্ধের বেলনাকার ট্যাঙ্কে জমা হয়। ${f(x)} সেমি বৃষ্টি হলে ট্যাঙ্কে জল কত মিটার উঠবে? (π = 22/7)`,
          ans: rise, unit: ' m', wrong: [rise * 10, rise / 2, (l * b * x) / (100 * 0.7 * k)],
          steps: [`বৃষ্টির জল = ${l} × ${b} × ${f(x / 100)} = ${f((l * b * x) / 100)} m³`, `ট্যাঙ্কের ভূমি = 22/7 × ${f(0.7 * k)}² = ${f(1.54 * k * k)} m²`, `উচ্চতা = ${f((l * b * x) / 100)} ÷ ${f(1.54 * k * k)} = ${f(rise)} মি`],
          trick: 'উচ্চতা = (l × b × বৃষ্টি m) ÷ (πr²) — বৃষ্টি সেমিকে আগে ÷ 100।', fig: F3.rain(l, b, 0.7 * k, { ll: `${l} m`, bl: `${b} m`, rl: `${f(0.7 * k)} m`, inn: '?' }),
        });
      }
      if (mode === 'emb') {
        let r, w, h, H;
        do { r = pick([1.5, 2, 3, 3.5, 4, 5, 7]); w = pick([1, 2, 3, 4, 5, 7]); h = ri(5, 30); H = (r * r * h) / ((r + w) ** 2 - r * r); } while (!clean(H) || H < 0.2 || H > 10);
        return mk({
          en: `A well of diameter ${f(2 * r)} m is dug ${h} m deep. The earth taken out is spread evenly all around it to form an embankment of width ${w} m. Find the height of the embankment.`,
          bn: `${f(2 * r)} মি ব্যাসের একটি কুয়ো ${h} মি গভীর খোঁড়া হলো। তোলা মাটি চারদিকে ${w} মি চওড়া বাঁধ করে সমানভাবে ছড়ানো হলো। বাঁধের উচ্চতা কত?`,
          ans: H, unit: ' m', wrong: [(r * r * h) / ((r + w) ** 2), (r * h) / w, (r * r * h) / (w * w)],
          steps: [`মাটির আয়তন = π × ${f(r)}² × ${h} = π × ${f(r * r * h)}`, `বাঁধ = বলয়: π[(${f(r)} + ${w})² − ${f(r)}²] × H = π × ${f((r + w) ** 2 - r * r)} × H`, `H = ${f(r * r * h)} ÷ ${f((r + w) ** 2 - r * r)} = ${f(H)} মি`],
          trick: 'H = r²h ÷ [(r + w)² − r²] — π দুপাশে কেটে যায়।', fig: F3.emb(r, w, { dl: `${h}`, hl: '?', wl: `${w}`, rl: `r = ${f(r)}` }),
        });
      }
      let h, l, b, rise;
      do { h = ri(5, 40); l = ri(15, 60); b = ri(10, 40); rise = (38.5 * h) / (l * b - 38.5); } while (!clean(rise) || l * b <= 100);
      return mk({
        en: `A well of diameter 7 m is dug ${h} m deep in a rectangular field ${l} m × ${b} m. The earth dug out is spread evenly over the rest of the field. By how much is the level of the field raised? (π = 22/7)`,
        bn: `${l} মি × ${b} মি আয়তাকার মাঠে 7 মি ব্যাসের একটি কুয়ো ${h} মি গভীর খোঁড়া হলো। তোলা মাটি মাঠের বাকি অংশে সমানভাবে ছড়ানো হলো। মাঠের উচ্চতা কত বাড়ল? (π = 22/7)`,
        ans: rise, unit: ' m', wrong: [(38.5 * h) / (l * b), (38.5 * h) / (l * b + 38.5), rise * 2],
        steps: [`মাটি = 22/7 × 3.5² × ${h} = ${f(38.5 * h)} m³`, `বাকি মাঠ = ${l * b} − 38.5 = ${f(l * b - 38.5)} m²`, `উচ্চতা = ${f(38.5 * h)} ÷ ${f(l * b - 38.5)} = ${f(rise)} মি`],
        trick: 'উচ্চতা = 38.5h ÷ (lb − 38.5) — কুয়োর মুখ বাদ দিতে ভুলো না।', fig: F3.field(l, b, { ll: `${l} m`, bl: `${b} m`, wl: '7 m', inn: '?' }),
      });
    },
  },
  {
    id: 'bowl', lvl: 3, bn: 'অর্ধগোলাকার বাটি থেকে বোতলে ঢালা ও ধাতুর আয়তন',
    gen() {
      const mode = pick(['bottle', 'bottle', 'cone', 'metal']);
      if (mode === 'bottle') {
        let R, r, h, n;
        do { R = pick([6, 9, 12, 15, 18, 21, 24, 30]); r = pick([1, 1.5, 2, 3]); h = ri(2, 12); n = (2 * R ** 3) / (3 * r * r * h); } while (!Number.isInteger(n) || n > 400 || n < 2);
        return mk({
          en: `A hemispherical bowl of internal radius ${R} cm is full of liquid. The liquid is filled into cylindrical bottles of radius ${f(r)} cm and height ${h} cm. How many bottles are needed?`,
          bn: `${R} সেমি অন্তর্ব্যাসার্ধের অর্ধগোলাকার বাটি তরলে ভর্তি। তরলটি ${f(r)} সেমি ব্যাসার্ধ ও ${h} সেমি উচ্চতার বেলনাকার বোতলে ভরা হলো। কতগুলো বোতল লাগবে?`,
          ans: n, wrong: [2 * n, n / 2, (4 * R ** 3) / (3 * r * r * h) === 2 * n ? n + 2 : (4 * R ** 3) / (3 * r * r * h)],
          steps: ['সংখ্যা = (2/3)πR³ ÷ πr²h (π কেটে যায়)', `= (2/3) × ${R ** 3} ÷ (${f(r * r)} × ${h})`, `= ${f((2 * R ** 3) / 3)} ÷ ${f(r * r * h)} = ${n}টি`],
          trick: 'অর্ধগোলক (2/3)πR³ — গোলকের (4/3) বসালে উত্তর দ্বিগুণ।', fig: F3.row([['hemi', R, { rl: `${R}`, shade: true }], ['cyl', Math.max(r, R / 4), Math.max(h, R / 3), { rl: f(r), hl: `${h}`, raw: true }]], '→', 'অর্ধগোলাকার বাটি থেকে বোতলে', { note: 'n = ?' }),
        });
      }
      if (mode === 'cone') {
        const R = ri(3, 30), same = Math.random() < 0.5;
        return mk({
          en: same ? `A solid hemisphere of radius ${R} cm is melted and recast into a cone of the same radius. Find the height of the cone.` : `A hemispherical bowl of radius ${R} cm full of water is emptied into a conical vessel of radius ${R} cm, which it fills exactly. Find the height of the cone.`,
          bn: same ? `${R} সেমি ব্যাসার্ধের নিরেট অর্ধগোলক গলিয়ে একই ব্যাসার্ধের শঙ্কু বানানো হলো। শঙ্কুর উচ্চতা কত?` : `${R} সেমি ব্যাসার্ধের জলভর্তি অর্ধগোলাকার বাটির জল ${R} সেমি ব্যাসার্ধের শঙ্কু আকার পাত্রে ঢাললে ঠিক ভরে যায়। শঙ্কুর উচ্চতা কত?`,
          ans: 2 * R, unit: ' cm', wrong: [R, 4 * R, (2 * R) / 3],
          steps: ['(2/3)πR³ = (1/3)πR²H', 'H = 2R', `= ${2 * R} সেমি`],
          trick: 'অর্ধগোলক = একই ব্যাসার্ধের 2R উচ্চতার শঙ্কু।', fig: F3.row([['hemi', R, { rl: `${R}`, shade: true }], ['cone', R, 2 * R, { hl: '?', raw: true }]], '→', 'অর্ধগোলক থেকে একই ব্যাসার্ধের শঙ্কু'),
        });
      }
      let R, r, V;
      do { R = ri(4, 21); r = ri(2, R - 1); V = (2 / 3) * PI * (R ** 3 - r ** 3); } while (!clean(V));
      return mk({
        en: `A hemispherical bowl has external radius ${R} cm and internal radius ${r} cm. Find the volume of material in it. (π = 22/7)`,
        bn: `একটি অর্ধগোলাকার বাটির বাইরের ব্যাসার্ধ ${R} সেমি ও ভেতরের ব্যাসার্ধ ${r} সেমি। এতে উপাদানের আয়তন কত? (π = 22/7)`,
        ans: V, unit: ' cm³', wrong: [2 * V, (2 / 3) * PI * (R - r) ** 3, (4 / 3) * PI * (R ** 3 - r ** 3) / 4],
        steps: ['আয়তন = (2/3)π(R³ − r³)', `= 2/3 × 22/7 × (${R ** 3} − ${r ** 3})`, `= 2/3 × 22/7 × ${R ** 3 - r ** 3} = ${f(V)} ঘন সেমি`],
        trick: '(2/3)π(R³ − r³) — ঘনের অন্তর।', fig: F3.hemi(R, { inner: r, rl: `${R}`, rl2: `${r}`, inn: '?' }),
      });
    },
  },
  {
    id: 'solidrel', lvl: 3, bn: 'সমান আয়তনের সম্পর্ক, শঙ্কু কাটা, ঘনক জোড়া ও কাটা',
    gen() {
      const mode = pick(['eqv', 'cylhemi', 'num', 'conecut', 'join', 'cuts', 'hall', 'insph']);
      if (mode === 'eqv') {
        const c = pick([
          ['A cone and a cylinder have equal radii and equal volumes. Find the ratio of the height of the cone to that of the cylinder.', 'একটি শঙ্কু ও একটি বেলনের ব্যাসার্ধ ও আয়তন সমান। শঙ্কুর উচ্চতা : বেলনের উচ্চতা কত?', '3 : 1', ['⅓πr²H = πr²h', 'H = 3h', 'H : h = 3 : 1']],
          ['A sphere and a cylinder have the same radius and equal volumes. Find the ratio of the radius to the height of the cylinder.', 'একটি গোলক ও একটি বেলনের ব্যাসার্ধ ও আয়তন সমান। বেলনের ব্যাসার্ধ : উচ্চতা কত?', '3 : 4', ['(4/3)πr³ = πr²h', 'h = 4r/3', 'r : h = 3 : 4']],
          ['A cone and a hemisphere have the same base radius and equal volumes. Find the ratio of the height of the cone to its radius.', 'একটি শঙ্কু ও একটি অর্ধগোলকের ভূমির ব্যাসার্ধ ও আয়তন সমান। শঙ্কুর উচ্চতা : ব্যাসার্ধ কত?', '2 : 1', ['⅓πr²h = (2/3)πr³', 'h = 2r', 'h : r = 2 : 1']],
          ['A cone whose height is twice its radius has the same volume as a sphere. Find the ratio of the radius of the cone to the radius of the sphere.', 'একটি শঙ্কুর উচ্চতা তার ব্যাসার্ধের দ্বিগুণ এবং আয়তন একটি গোলকের সমান। শঙ্কুর ব্যাসার্ধ : গোলকের ব্যাসার্ধ কত?', '∛2 : 1', ['⅓πr² × 2r = (4/3)πR³', 'r³ = 2R³', 'r : R = ∛2 : 1']],
          ['A cone, a hemisphere and a cylinder stand on equal bases and have equal heights (height = radius). Find the ratio of their volumes.', 'একটি শঙ্কু, একটি অর্ধগোলক ও একটি বেলনের ভূমি সমান এবং উচ্চতা সমান (উচ্চতা = ব্যাসার্ধ)। আয়তনের অনুপাত কত?', '1 : 2 : 3', ['শঙ্কু = ⅓πr³, অর্ধগোলক = ⅔πr³, বেলন = πr³', '⅓ : ⅔ : 1', '= 1 : 2 : 3']],
        ]);
        return mkS({ en: c[0], bn: c[1], ans: c[2], wrong: ['3 : 1', '3 : 4', '2 : 1', '∛2 : 1', '1 : 2 : 3', '1 : 3', '4 : 3', '1 : 2', '3 : 2 : 1'].filter((x) => x !== c[2]), steps: c[3], trick: 'সূত্র দুটো সমান বসাও, π ও সাধারণ r কেটে দাও।', fig: F3.eqv(c[0]) });
      }
      if (mode === 'cylhemi') {
        const H = 5 * ri(2, 20), r = (3 * H) / 5;
        return mk({
          en: `A cylinder and a hemisphere have the same radius and equal volumes. If the sum of the height of the cylinder and the radius is ${H} cm, find the radius.`,
          bn: `একটি বেলন ও একটি অর্ধগোলকের ব্যাসার্ধ ও আয়তন সমান। বেলনের উচ্চতা ও ব্যাসার্ধের যোগফল ${H} সেমি হলে ব্যাসার্ধ কত?`,
          ans: r, unit: ' cm', wrong: [H / 2, (2 * H) / 5, (2 * H) / 3],
          steps: ['πr²h = (2/3)πr³ → h = 2r/3', `r + 2r/3 = ${H} → 5r/3 = ${H}`, `r = ${H} × 3/5`, `= ${r} সেমি`],
          trick: 'সমান আয়তন থেকে h-কে r দিয়ে লেখো, তারপর যোগফলে বসাও।', fig: F3.row([['cyl', 1, 0.67, { raw: true, rl: 'r', hl: 'h' }], ['hemi', 1, { dome: true, rl: 'r' }]], '=', 'বেলন ও অর্ধগোলকের আয়তন সমান', { note: `h + r = ${H}` }),
        });
      }
      if (mode === 'num') {
        const c = pick([['sphere', 'গোলকের', 'surface area', 'তলের', 3, '(4/3)πr³ = k × 4πr² → r = 3k'], ['cube', 'ঘনকের', 'total surface area', 'সমগ্র তলের', 6, 'a³ = k × 6a² → a = 6k'], ['hemisphere', 'অর্ধগোলকের', 'total surface area', 'সমগ্র তলের', 4.5, '(2/3)πr³ = k × 3πr² → r = 4.5k']]);
        const k = Math.random() < 0.5 ? 1 : ri(2, 5), ans = c[4] * k;
        return mk({
          en: `The numerical value of the volume of a ${c[0]} is ${k === 1 ? 'equal to' : k + ' times'} the numerical value of its ${c[2]}. Find its ${c[0] === 'cube' ? 'edge' : 'radius'}.`,
          bn: `একটি ${c[1]} আয়তনের সাংখ্যিক মান তার ${c[3]} ক্ষেত্রফলের মানের ${k === 1 ? 'সমান' : k + ' গুণ'}। এর ${c[0] === 'cube' ? 'ধার' : 'ব্যাসার্ধ'} কত?`,
          ans, unit: ' units', wrong: [ans / 2, ans * 2, ans + k],
          steps: [c[5], `এখানে k = ${k}`, 'π ও সাধারণ ঘাত কেটে যায়', `উত্তর = ${f(ans)} একক`],
          trick: 'গোলক r = 3, ঘনক a = 6, অর্ধগোলক r = 4.5 — "k গুণ" হলে k দিয়ে গুণ।', fig: (c[0] === 'cube' ? F3.box(1, 1, 1, { ll: '?', inn: `V = ${k === 1 ? '' : k + ' × '}S` }) : c[0] === 'sphere' ? F3.sph(1, { rl: '?', inn: `V = ${k === 1 ? '' : k + ' × '}S` }) : F3.hemi(1, { dome: true, rl: '?', inn: `V = ${k === 1 ? '' : k + ' × '}S` })),
        });
      }
      if (mode === 'conecut') {
        const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]), small = p ** 3, rest = q ** 3 - p ** 3;
        if (Math.random() < 0.35) return mkS({
          en: `A cone is cut by a plane parallel to its base so that the small cone at the top has ${small}/${q ** 3} of the total volume. Find the ratio of the height of the small cone to that of the original cone.`,
          bn: `একটি শঙ্কুকে ভূমির সমান্তরাল তলে এমনভাবে কাটা হলো যে উপরের ছোট শঙ্কুর আয়তন মোট আয়তনের ${small}/${q ** 3}। ছোট শঙ্কুর উচ্চতা : মূল শঙ্কুর উচ্চতা কত?`,
          ans: `${p} : ${q}`, wrong: [`${small} : ${q ** 3}`, `${p * p} : ${q * q}`, `${p} : ${q - p}`, `${q} : ${p}`],
          steps: ['সমান্তরাল কাটায় ছোট শঙ্কু মূলটির সদৃশ: আয়তন ∝ h³', `h³-এর অনুপাত = ${small} : ${q ** 3}`, `h-এর অনুপাত = ∛${small} : ∛${q ** 3} = ${p} : ${q}`],
          trick: 'আয়তনের অনুপাতের ঘনমূল = উচ্চতার অনুপাত।', fig: F3.cone(1, 2.4, { raw: true, cut: p / q, hl: '?', inn: `${small}/${q ** 3}` }),
        });
        return mkS({
          en: `A cone is cut by a plane parallel to its base at ${p}/${q} of its height measured from the vertex. Find the ratio of the volume of the small cone to that of the frustum.`,
          bn: `একটি শঙ্কুকে শীর্ষ থেকে উচ্চতার ${p}/${q} অংশে ভূমির সমান্তরাল তলে কাটা হলো। ছোট শঙ্কু : ছিন্নকের আয়তন কত?`,
          ans: `${small} : ${rest}`, wrong: [`${small} : ${q ** 3}`, `${p * p} : ${q * q - p * p}`, `${p} : ${q - p}`, `${rest} : ${small}`],
          steps: [`ছোট শঙ্কু : মূল শঙ্কু = (${p}/${q})³ = ${small} : ${q ** 3}`, `ছিন্নক = ${q ** 3} − ${small} = ${rest} ভাগ`, `ছোট শঙ্কু : ছিন্নক = ${small} : ${rest}`],
          trick: 'মাঝখানে (½) কাটলে 1 : 7; তিন সমান ভাগে কাটলে টুকরো 1 : 7 : 19।', fig: F3.cone(1, 2.4, { raw: true, cut: p / q, inn: '?' }),
        });
      }
      if (mode === 'join') {
        const a = ri(2, 15), n = ri(2, 6), askV = Math.random() < 0.3;
        return mk({
          en: `${n} cubes, each of edge ${a} cm, are joined end to end to form a cuboid. Find the ${askV ? 'volume' : 'total surface area'} of the cuboid.`,
          bn: `${a} সেমি ধারের ${n}টি ঘনক পরপর জুড়ে একটি আয়তঘন বানানো হলো। আয়তঘনের ${askV ? 'আয়তন' : 'সমগ্র তলের ক্ষেত্রফল'} কত?`,
          ans: askV ? n * a ** 3 : (4 * n + 2) * a * a, unit: askV ? ' cm³' : ' cm²', wrong: askV ? [a ** 3, n * a * a, (n + 1) * a ** 3] : [6 * n * a * a, 4 * n * a * a, (4 * n + 4) * a * a],
          steps: [`দৈর্ঘ্য = ${n} × ${a} = ${n * a}, প্রস্থ = উচ্চতা = ${a}`, askV ? `আয়তন = ${n * a} × ${a} × ${a}` : `সমগ্র তল = 2(${n * a} × ${a} + ${a} × ${a} + ${n * a} × ${a})`, askV ? `= ${n * a ** 3} ঘন সেমি` : `= ${(4 * n + 2) * a * a} বর্গ সেমি (= (4n + 2)a²)`],
          trick: 'জোড়া দেওয়া মুখগুলো ঢাকা পড়ে: n ঘনকে তল = (4n + 2)a², আয়তন বদলায় না।', fig: F3.box(n * a, a, a, { raw: true, grid: [n, 1, 1], ll: `${n} × ${a}`, shade: !askV }),
        });
      }
      if (mode === 'cuts') {
        const n = ri(2, 10), asks = Math.random() < 0.5;
        return mk({
          en: asks ? `What is the minimum number of straight cuts needed to divide a cube into ${n ** 3} identical smaller cubes?` : `A cube is divided into identical smaller cubes using ${3 * (n - 1)} straight cuts (the minimum possible, equal in each direction). How many small cubes are obtained?`,
          bn: asks ? `একটি ঘনককে ${n ** 3}টি সমান ছোট ঘনকে ভাগ করতে ন্যূনতম কতগুলো সরল কাট লাগবে?` : `একটি ঘনককে প্রতি দিকে সমান করে ${3 * (n - 1)}টি সরল কাট দিয়ে সমান ছোট ঘনকে ভাগ করা হলো। কতগুলো ছোট ঘনক পাওয়া যাবে?`,
          ans: asks ? 3 * (n - 1) : n ** 3, wrong: asks ? [3 * n, n * n, n ** 3 - 1] : [3 * n, (n + 1) ** 3, n * n * (n - 1)],
          steps: [`প্রতি ধারে ${n} টুকরো → প্রতি দিকে ${n - 1}টি কাট`, `তিন দিকে মোট কাট = 3 × ${n - 1} = ${3 * (n - 1)}`, asks ? `উত্তর = ${3 * (n - 1)}` : `ঘনক = ${n}³ = ${n ** 3}`],
          trick: 'n টুকরো করতে n − 1 কাট — তিন দিকেই।', fig: F3.box(1, 1, 1, { grid: [n, n, n], shade: true }),
        });
      }
      if (mode === 'hall') {
        let l, b, h, g = 0;
        do { l = ri(6, 40); b = ri(4, l); h = (l * b) / (l + b); } while ((!clean(h) || l === b) && g++ < 300);
        if (!clean(h) || l === b) return this.gen();
        return mk({
          en: `A hall is ${l} m long and ${b} m wide. The sum of the areas of its floor and flat roof is equal to the sum of the areas of its four walls. Find the height of the hall.`,
          bn: `একটি হলঘরের দৈর্ঘ্য ${l} মিটার ও প্রস্থ ${b} মিটার। মেঝে ও সমতল ছাদের ক্ষেত্রফলের যোগফল চার দেওয়ালের ক্ষেত্রফলের যোগফলের সমান। হলের উচ্চতা কত?`,
          ans: h, unit: ' m', wrong: [(l + b) / 2, (2 * l * b) / (l + b), (l * b) / (2 * (l + b))],
          steps: ['মেঝে + ছাদ = 2lb, চার দেওয়াল = 2(l + b)h', `h = lb/(l + b) = ${l * b}/${l + b}`, `= ${f(h)} মিটার`],
          trick: '2lb = 2(l + b)h থেকে সরাসরি h = lb/(l + b)।', fig: F3.box(l, b, h, { ll: `${l}`, bl: `${b}`, hl: '?', shade: [3] }),
        });
      }
      const c = pick([['ঘনক', 'A solid sphere is placed inside a cube so that it touches all six faces', 'cube', 'গোলকের ব্যাস = ঘনকের ধার a', 'ফাঁকা = 1 − (4/3)π(a/2)³/a³ = 1 − π/6 = 1 − 11/21 = 10/21', '47.62%'], ['বেলন', 'A sphere fits exactly inside a cylinder whose height and diameter both equal the diameter of the sphere', 'cylinder', 'বেলনের ব্যাসার্ধ r, উচ্চতা 2r', 'গোলক/বেলন = (4/3)πr³/(2πr³) = 2/3 → ফাঁকা = 1/3', '33.33%']]);
      return mkS({
        en: `${c[1]}. What percentage of the volume of the ${c[2]} is not occupied by the sphere? (π = 22/7)`,
        bn: `একটি গোলক একটি ${c[0]}-এর ভেতরে ঠিক আঁটসাঁট বসানো। ${c[0]}-এর আয়তনের কত শতাংশ গোলক দখল করেনি? (π = 22/7)`,
        ans: c[5], wrong: ['47.62%', '33.33%', '52.38%', '66.67%', '21.46%'].filter((x) => x !== c[5]),
        steps: [c[3], c[4], `= ${c[5]}`],
        trick: 'ঘনকে গোলক দখল করে π/6 ≈ 52.38%; বেলনে 2/3 (Archimedes)।', fig: c[2] === 'cube' ? F3.carve('sphbox', [2, 2, 2], 0, { ll: 'a' }) : F3.sphCyl(),
      });
    },
  },
  {
    id: 'carve', lvl: 3, bn: 'কেটে/খুঁড়ে নেওয়া ঘনবস্তু: অবশিষ্ট আয়তন ও তল, ভেতরে সবচেয়ে বড় বস্তু',
    gen() {
      const mode = pick(['conecyl', 'conecylT', 'hemicyl', 'cubehemi', 'coneincube', 'sphbox']);
      if (mode === 'conecyl') {
        const k = ri(1, 4), r = 7 * k, j = ri(2, 12), h = 3 * j;
        return mk({
          en: `From a solid cylinder of radius ${r} cm and height ${h} cm, a cone of the same radius and height is hollowed out. Find the volume of the remaining solid. (π = 22/7)`,
          bn: `${r} সেমি ব্যাসার্ধ ও ${h} সেমি উচ্চতার নিরেট বেলন থেকে একই ব্যাসার্ধ ও উচ্চতার শঙ্কু খুঁড়ে বের করা হলো। বাকি অংশের আয়তন কত? (π = 22/7)`,
          ans: 308 * k * k * j, unit: ' cm³', wrong: [154 * k * k * j, 462 * k * k * j, 154 * k * k * h],
          steps: [`বেলন = 22/7 × ${r * r} × ${h} = ${462 * k * k * j}`, `শঙ্কু = বেলনের ⅓ = ${154 * k * k * j}`, `বাকি = ⅔ × বেলন = ${308 * k * k * j} ঘন সেমি`],
          trick: 'বাকি = বেলনের ⅔ = (2/3)πr²h সরাসরি।',
          fig: F3.carve('conecyl', r, h, { rl: `${r}`, hl: `${h}`, inn: '?' }),
        });
      }
      if (mode === 'conecylT') {
        const [r, h, l] = pick(CONE.filter((c) => c[0] <= 42)), T = PI * r * (2 * h + r + l);
        return mk({
          en: `A conical hole of radius ${r} cm and depth ${h} cm is drilled out of a solid cylinder of the same radius and height (base of the cone on the top face). Find the total surface area of the remaining solid. (π = 22/7)`,
          bn: `${r} সেমি ব্যাসার্ধ ও ${h} সেমি উচ্চতার নিরেট বেলনের উপরের তল থেকে একই ব্যাসার্ধ ও গভীরতার শঙ্কু আকার গর্ত খোঁড়া হলো। বাকি বস্তুর সমগ্র তলের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: T, unit: ' cm²', wrong: [PI * r * (2 * h + 2 * r), PI * r * (2 * h + l), PI * r * (2 * h + 2 * r + l)],
          steps: [`শঙ্কুর l = √(${r * r} + ${h * h}) = ${l}`, 'তল = বক্রতল 2πrh + নিচের ভূমি πr² + গর্তের ভেতর πrl (উপরের ভূমি নেই)', `= 22/7 × ${r} × (2 × ${h} + ${r} + ${l})`, `= ${f(T)} বর্গ সেমি`],
          trick: 'তল = πr(2h + r + l): উপরের বৃত্ত চলে গিয়ে শঙ্কুর বক্রতল এল।',
          fig: F3.carve('conecyl', r, h, { rl: `${r}`, hl: `${h}`, inn: 'TSA = ?' }),
        });
      }
      if (mode === 'hemicyl') {
        const k = ri(1, 3), r = 7 * k, h = 2 * r + ri(2, 30);
        return mk({
          en: `A solid cylinder has radius ${r} cm and height ${h} cm. A hemisphere of radius ${r} cm is scooped out from each end. Find the total surface area of the remaining solid. (π = 22/7)`,
          bn: `${r} সেমি ব্যাসার্ধ ও ${h} সেমি উচ্চতার নিরেট বেলনের দুই প্রান্ত থেকে ${r} সেমি ব্যাসার্ধের অর্ধগোলক খুঁড়ে বের করা হলো। বাকি বস্তুর সমগ্র তলের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: 44 * k * h + 616 * k * k, unit: ' cm²', wrong: [44 * k * h + 308 * k * k, 44 * k * (h + r), 44 * k * h + 924 * k * k],
          steps: [`বক্রতল = 2πrh = ${44 * k * h}`, `দুই অর্ধগোলকের গর্ত = 2 × 2πr² = 4πr² = ${616 * k * k}`, `মোট = ${44 * k * h + 616 * k * k} বর্গ সেমি`],
          trick: 'দুই প্রান্তের বৃত্ত বদলে দুই অর্ধগোলকের বক্রতল: 2πrh + 4πr²।',
          fig: F3.carve('hemicyl', r, h, { rl: `${r}`, hl: `${h}`, inn: '?' }),
        });
      }
      if (mode === 'cubehemi') {
        const k = ri(1, 5), a = 14 * k;
        return mk({
          en: `A hemisphere of the largest possible diameter is scooped out of one face of a solid cube of edge ${a} cm. Find the total surface area of the remaining solid. (π = 22/7)`,
          bn: `${a} সেমি ধারের নিরেট ঘনকের একটি তল থেকে সবচেয়ে বড় ব্যাসের অর্ধগোলক খুঁড়ে বের করা হলো। বাকি বস্তুর সমগ্র তলের ক্ষেত্রফল কত? (π = 22/7)`,
          ans: 1330 * k * k, unit: ' cm²', wrong: [1176 * k * k, 1022 * k * k, 1484 * k * k],
          steps: [`r = ${a}/2 = ${7 * k}`, `তল = 6a² − πr² + 2πr² = 6a² + πr²`, `= ${1176 * k * k} + ${154 * k * k}`, `= ${1330 * k * k} বর্গ সেমি`],
          trick: 'গর্ত করলে তল বাড়ে: 6a² + πr² (বৃত্ত গেল, বাটি এল)।',
          fig: F3.carve('cubehemi', a, 0, { ll: `${a}`, inn: '?' }),
        });
      }
      if (mode === 'coneincube') {
        const k = ri(1, 6), a = 6 * k;
        return mkS({
          en: `Find the volume of the largest right circular cone that can be cut out of a cube of edge ${a} cm (in terms of π).`,
          bn: `${a} সেমি ধারের ঘনক থেকে কাটা যায় এমন সবচেয়ে বড় খাড়া বৃত্তাকার শঙ্কুর আয়তন কত (π-এর মাধ্যমে)?`,
          ans: `${18 * k ** 3}π cm³`, wrong: [`${54 * k ** 3}π cm³`, `${72 * k ** 3}π cm³`, `${36 * k ** 3}π cm³`, `${9 * k ** 3}π cm³`],
          steps: [`r = a/2 = ${3 * k}, h = a = ${a}`, `আয়তন = ⅓π × ${9 * k * k} × ${a}`, `= ${18 * k ** 3}π ঘন সেমি (= πa³/12)`],
          trick: 'ঘনকে সবচেয়ে বড় শঙ্কু = πa³/12; সবচেয়ে বড় বেলন = πa³/4; গোলক = πa³/6।',
          fig: F3.carve('coneincube', a, 0, { ll: `${a}`, inn: '?' }),
        });
      }
      const m = ri(1, 5), d = 6 * m, L = d + 2 * ri(1, 8), B = d + 2 * ri(0, 6);
      return mkS({
        en: `Find the volume of the largest sphere that can be placed inside a box measuring ${L} cm × ${B} cm × ${d} cm (in terms of π).`,
        bn: `${L} সেমি × ${B} সেমি × ${d} সেমি মাপের বাক্সে রাখা যায় এমন সবচেয়ে বড় গোলকের আয়তন কত (π-এর মাধ্যমে)?`,
        ans: `${36 * m ** 3}π cm³`, wrong: [`${f((4 / 3) * (L / 2) ** 3)}π cm³`, `${288 * m ** 3}π cm³`, `${12 * m ** 3}π cm³`, `${108 * m ** 3}π cm³`],
        steps: [`গোলকের ব্যাস = সবচেয়ে ছোট মাপ = ${d} → r = ${3 * m}`, `আয়তন = (4/3)π × ${27 * m ** 3}`, `= ${36 * m ** 3}π ঘন সেমি`],
        trick: 'বাক্সে সবচেয়ে বড় গোলক: ব্যাস = সবচেয়ে ছোট মাপ — বড় মাপগুলো ফাঁদ।',
        fig: F3.carve('sphbox', [L, B, d], 0, { ll: `${L}`, bl: `${B}`, hl: `${d}` }),
      });
    },
  },
];
function gcdN(a, b) { return b ? gcdN(b, a % b) : Math.abs(a); }
// mkS for "a : b" answers: reduce every option so two options never show the same ratio (e.g. 36 : 12 and 3 : 1).
function mkSRatio(o) {
  const red = (x) => { const n = String(x).split(' : ').map(Number); if (n.length !== 2 || !n.every((v) => Number.isInteger(v) && v > 0)) return x; const g = gcdN(n[0], n[1]); return `${n[0] / g} : ${n[1] / g}`; };
  const ans = red(o.ans), extra = ans.split(' : ').map(Number);
  return mkS({ ...o, ans, wrong: [...o.wrong.map(red), `${extra[0] + 1} : ${extra[1]}`, `${extra[0]} : ${extra[1] + 1}`, `${extra[0] + 2} : ${extra[1] + 1}`] });
}

const G = (body, label, h = 200) => `<svg viewBox="0 0 340 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_BOX = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M40 70H200V170H40Z"/><path d="M40 70L100 30H260L200 70M260 30V130L200 170"/></g><path d="M40 170L100 130H260M100 130V30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M40 170L260 30" stroke="var(--c)" stroke-width="2.5" stroke-dasharray="7 4"/><g fill="currentColor"><text x="110" y="190">l</text><text x="238" y="162">b</text><text x="268" y="84">h</text><text x="150" y="88" fill="var(--c)">কর্ণ</text></g>`,
  'আয়তঘন: দৈর্ঘ্য l, প্রস্থ b, উচ্চতা h এবং কোণাকুণি কর্ণ',
);
const FIG_CC = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="90" cy="40" rx="50" ry="14"/><path d="M40 40V160M140 40V160"/><path d="M40 160A50 14 0 0 0 140 160"/><path d="M200 160L250 30L300 160"/><path d="M200 160A50 14 0 0 0 300 160"/></g><path d="M40 160A50 14 0 0 1 140 160M200 160A50 14 0 0 1 300 160" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M90 40H140M250 160H300M250 30V160" stroke="var(--c)" stroke-width="2"/><g fill="currentColor"><text x="108" y="34">r</text><text x="146" y="104">h</text><text x="270" y="154">r</text><text x="236" y="104">h</text><text x="280" y="90">l</text><text x="56" y="194">বেলন</text><text x="230" y="194">শঙ্কু</text></g>`,
  'বেলন (ব্যাসার্ধ r, উচ্চতা h) এবং শঙ্কু (ব্যাসার্ধ r, উচ্চতা h, তির্যক উচ্চতা l)',
);
const FIG_SPH = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="90" cy="100" r="60"/><path d="M190 130A60 60 0 0 1 310 130"/><ellipse cx="250" cy="130" rx="60" ry="15"/></g><path d="M30 100A60 15 0 0 0 150 100" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M30 100A60 15 0 0 1 150 100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M90 100H150M250 130H310" stroke="var(--c)" stroke-width="2"/><g fill="currentColor"><text x="114" y="94">r</text><text x="274" y="124">r</text><text x="62" y="190">গোলক</text><text x="222" y="190">অর্ধগোলক</text></g>`,
  'গোলক ও অর্ধগোলক, ব্যাসার্ধ r',
);
const FIG_FR = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="170" cy="45" rx="45" ry="11"/><path d="M125 45L85 160M215 45L255 160"/><path d="M85 160A85 18 0 0 0 255 160"/></g><path d="M85 160A85 18 0 0 1 255 160" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M170 45H215M170 160H255M170 45V160" stroke="var(--c)" stroke-width="2"/><g fill="currentColor"><text x="186" y="39">r</text><text x="206" y="154">R</text><text x="152" y="108">h</text><text x="244" y="100">l</text></g>`,
  'শঙ্কুর ছিন্নক: উপরের ব্যাসার্ধ r, নিচের ব্যাসার্ধ R, উচ্চতা h, তির্যক উচ্চতা l',
);

const FIG_PYR = G(
  `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M40 160L160 160L200 120"/><path d="M40 160L120 30L160 160M120 30L200 120"/></g><path d="M40 160L80 120L200 120M120 30L80 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M120 30V140M120 140H180" stroke="var(--c)" stroke-width="2" stroke-dasharray="4 3"/><path d="M120 30L180 140" stroke="var(--c)" stroke-width="2.5"/><g fill="currentColor"><text x="104" y="96">h</text><text x="156" y="92" fill="var(--c)">l</text><text x="140" y="152">a/2</text><text x="220" y="60">l² = h² + (a/2)²</text><text x="220" y="84">V = ⅓ a² h</text><text x="220" y="108">LSA = 2al</text></g>`,
  'বর্গাকার ভূমির পিরামিড: উচ্চতা h, তির্যক উচ্চতা l, অর্ধ-বাহু a/2',
);

const lessons = [
  {
    t: 'ঘনক, আয়তঘন ও ধারণক্ষমতা', lvl: 1, drill: ['cube', 'cuboid', 'litre', 'solidrel'],
    points: [
      'আয়তঘন: আয়তন = l × b × h; সমগ্র তল = 2(lb + bh + hl); কর্ণ = √(l² + b² + h²)।',
      'চার দেওয়ালের ক্ষেত্রফল = 2(l + b) × h (মেঝে-ছাদ বাদ)।',
      'ঘনক: আয়তন = a³; সমগ্র তল = 6a²; পার্শ্বতল = 4a²; কর্ণ = a√3।',
      '1 m³ = 1000 লিটার; 1 লিটার = 1000 cm³।',
    ],
    fig: FIG_BOX,
    formula: ['V = lbh', 'TSA = 2(lb + bh + hl)', 'Diagonal = √(l² + b² + h²)', 'Cube: V = a³, TSA = 6a², d = a√3', '1 m³ = 1000 L', 'n cubes in a row: TSA = (4n + 2)a²', 'Floor + roof = 4 walls ⇒ h = lb/(l + b)', 'Cuts for n³ cubes = 3(n − 1)'],
    exs: [
      { fig: F3.box(12, 4, 3, { ll: '12', bl: '4', hl: '3', diag: '?' }), q: '12 মি × 4 মি × 3 মি ঘরে সবচেয়ে লম্বা দণ্ড কত?', steps: ['√(144 + 16 + 9)', '= √169', '= 13 মিটার'] },
      { q: '2.5 মি × 2 মি × 1.2 মি ট্যাঙ্কে কত লিটার জল ধরে?', steps: ['আয়তন = 6 m³', '× 1000', '= 6000 লিটার'] },
    ],
  },
  {
    t: 'প্রিজম ও পিরামিড', lvl: 1, drill: ['prism', 'pyramid', 'hexp'],
    points: [
      'খাড়া প্রিজম: আয়তন = ভূমির ক্ষেত্রফল × উচ্চতা; পার্শ্বতল = ভূমির পরিসীমা × উচ্চতা; সমগ্র তল = পার্শ্বতল + 2 × ভূমি।',
      'পিরামিড: আয়তন = ⅓ × ভূমি × উচ্চতা; পার্শ্বতল = ½ × ভূমির পরিসীমা × তির্যক উচ্চতা।',
      'বর্গাকার ভূমির পিরামিডে l = √(h² + (a/2)²), পার্শ্বতল = 2al।',
      'ষড়ভুজ ভূমি = (3√3/2)a²; সমবাহু ত্রিভুজ ভূমি = (√3/4)a²।',
      'সুষম চতুস্তলক (4টি সমবাহু ত্রিভুজ তল): তল √3a², আয়তন √2a³/12।',
    ],
    fig: FIG_PYR,
    formula: ['Prism: V = Base × h, LSA = Perimeter × h', 'Pyramid: V = ⅓ × Base × h', 'Pyramid: LSA = ½ × Perimeter × l', 'Square pyramid: l = √(h² + (a/2)²)', 'Tetrahedron: V = (√2/12)a³'],
    exs: [
      { fig: F3.sqPyr(10, 12, { al: '10', hl: '12', ll: 'l', inn: '?' }), q: '10 সেমি বাহুর বর্গ ভূমি ও 12 সেমি উচ্চতার পিরামিডের পার্শ্বতল?', steps: ['l = √(144 + 25) = 13', 'পার্শ্বতল = 2 × 10 × 13', '= 260 বর্গ সেমি'] },
      { fig: F3.triPrism(6, 8, 15, { pl: '6', ql: '8', hl: '15', inn: '?' }), q: '6, 8, 10 সেমি সমকোণী ত্রিভুজ ভূমি, 15 সেমি উঁচু প্রিজমের আয়তন?', steps: ['ভূমি = ½ × 6 × 8 = 24', 'আয়তন = 24 × 15', '= 360 ঘন সেমি'] },
    ],
  },
  {
    t: 'বেলন ও ফাঁপা বেলন', lvl: 1, drill: ['cyl', 'hollow'],
    points: [
      'বেলন: আয়তন πr²h; বক্রতল 2πrh; সমগ্র তল 2πr(h + r)।',
      'ফাঁপা বেলন/পাইপ: ধাতুর আয়তন π(R² − r²)h = π(R + r)(R − r)h।',
      'r = 7 হলে πr² = 154, 2πr = 44 — এগুলো দিয়ে দ্রুত গুণ।',
      'খোলা বেলন (ঢাকনা ছাড়া): 2πrh + πr²।',
    ],
    fig: FIG_CC,
    formula: ['V = πr²h', 'CSA = 2πrh', 'TSA = 2πr(h + r)', 'Hollow: V = π(R + r)(R − r)h'],
    exs: [
      { fig: F3.cyl(7, 10, { rl: '7', hl: '10', inn: '?' }), q: 'r = 7, h = 10 সেমি বেলনের আয়তন ও সমগ্র তল?', steps: ['আয়তন = 154 × 10 = 1540 ঘন সেমি', 'সমগ্র তল = 44 × (10 + 7)', '= 748 বর্গ সেমি'] },
      { fig: F3.cyl(4, 21, { inner: 3, rl: 'R = 4', rl2: 'r = 3', hl: '21', inn: '?' }), q: 'পাইপের বাইরের ব্যাসার্ধ 4 সেমি, ভেতরের 3 সেমি, দৈর্ঘ্য 21 সেমি। ধাতু?', steps: ['π(4 + 3)(4 − 3) × 21', '= 22/7 × 7 × 1 × 21', '= 462 ঘন সেমি'] },
    ],
  },
  {
    t: 'শঙ্কু, তাঁবু ও বৃত্তকলা থেকে শঙ্কু', lvl: 2, drill: ['cone', 'tent', 'sec2cone'],
    points: [
      'শঙ্কু: l = √(r² + h²); আয়তন ⅓πr²h; বক্রতল πrl; সমগ্র তল πr(l + r)।',
      'একই ভূমি ও উচ্চতার শঙ্কু : বেলন আয়তন = 1 : 3।',
      'তাঁবুর ক্যানভাস = বক্রতল (মেঝে বাদ); ক্যানভাসের দৈর্ঘ্য = ক্ষেত্রফল ÷ চওড়া।',
      'R ব্যাসার্ধ ও θ কোণের বৃত্তকলা মুড়ে শঙ্কু: l = R, r = Rθ/360, বক্রতল = বৃত্তকলার ক্ষেত্রফল।',
      'অর্ধবৃত্ত মুড়লে r = R/2, h = (√3/2)R, শীর্ষকোণ 60°।',
    ],
    formula: ['l = √(r² + h²)', 'V = ⅓πr²h', 'CSA = πrl', 'Sector → cone: r = Rθ/360, l = R', 'CSA = k × base ⇒ l = kr', 'Sphere inscribed in cone: ρ = rh/(l + r)'],
    exs: [
      { fig: F3.cone(7, 24, { rl: '7', hl: '24', ll: 'l', shade: true, inn: '?' }), q: 'r = 7 সেমি, h = 24 সেমি শঙ্কুর বক্রতল?', steps: ['l = √(49 + 576) = 25', 'πrl = 22/7 × 7 × 25', '= 550 বর্গ সেমি'] },
      { fig: F3.secCone(10, 216, 6, 8, { Rl: '10', hl: '?' }), q: '10 সেমি ব্যাসার্ধের 216° বৃত্তকলা মুড়ে শঙ্কু। উচ্চতা?', steps: ['r = 10 × 216/360 = 6', 'l = 10', 'h = √(100 − 36) = 8 সেমি'] },
    ],
  },
  {
    t: 'গোলক, অর্ধগোলক ও বাটি', lvl: 2, drill: ['sphere', 'hemi', 'bowl'],
    points: [
      'গোলক: তল 4πr², আয়তন (4/3)πr³।',
      'অর্ধগোলক: বক্রতল 2πr², নিরেট অর্ধগোলকের সমগ্র তল 3πr², আয়তন (2/3)πr³।',
      'ফাঁপা গোলক: (4/3)π(R³ − r³); অর্ধগোলাকার বাটির উপাদান: (2/3)π(R³ − r³)।',
      'পুরু বাটির মোট তল = 2πR² + 2πr² + π(R² − r²) = π(3R² + r²)।',
      'ব্যাসার্ধ k গুণ হলে তল k² গুণ, আয়তন k³ গুণ।',
    ],
    fig: FIG_SPH,
    formula: ['Sphere: S = 4πr², V = (4/3)πr³', 'Hemisphere: CSA = 2πr², TSA = 3πr², V = (2/3)πr³', 'Shell: V = (4/3)π(R³ − r³)', 'Thick bowl: TSA = π(3R² + r²)'],
    exs: [
      { q: '21 সেমি ব্যাসার্ধের গোলকের আয়তন?', steps: ['(4/3) × 22/7 × 21³', '= 4/3 × 22/7 × 9261', '= 38808 ঘন সেমি'] },
      { fig: F3.row([['hemi', 9, { rl: '9', shade: true }], ['cyl', 2.25, 4, { rl: '1.5', hl: '4', raw: true }]], '→', 'বাটি থেকে বোতলে', { note: 'n = ?' }), q: '9 সেমি ব্যাসার্ধের অর্ধগোলাকার বাটির তরল 1.5 সেমি ব্যাসার্ধ ও 4 সেমি উঁচু বোতলে ঢাললে কটা বোতল?', steps: ['(2/3) × 729 = 486', 'বোতল = 2.25 × 4 = 9', '486 ÷ 9 = 54টি'] },
    ],
  },
  {
    t: 'গলানো, মিশ্র ঘনবস্তু ও রং করা ঘনক', lvl: 2, drill: ['melt', 'combo3', 'cubes', 'paint', 'solidrel'],
    points: [
      'গলিয়ে নতুন আকার দিলে আয়তন একই থাকে, তল বদলায়। সংখ্যা = বড় বস্তুর আয়তন ÷ এক ছোট বস্তুর আয়তন।',
      'একই আকারের বস্তু হলে সংখ্যা = (মাপের অনুপাত)³।',
      'মিশ্র বস্তু: আয়তন যোগ হয়; তলে শুধু বাইরে দেখা অংশ যোগ হয় (জোড়ের বৃত্ত বাদ)। ক্যাপসুলের তল = 2πr × মোট দৈর্ঘ্য।',
      'n ধারের রং-করা ঘনক n³ ভাগে কাটলে: 3 তল 8টি, 2 তল 12(n − 2), 1 তল 6(n − 2)², রং নেই (n − 2)³।',
      'ঘনক n³ টুকরো করলে মোট তল n গুণ হয়।',
    ],
    formula: ['Number = V(big) ÷ V(small)', 'Capsule SA = 2πr × total length', '3 faces: 8, 2 faces: 12(n − 2)', '1 face: 6(n − 2)², 0 faces: (n − 2)³'],
    exs: [
      { fig: F3.row([['sph', 6, { rl: '6' }], ['sph', 2, { rl: '2' }], ['sph', 2, {}]], ['→', '+'], 'গোলক গলিয়ে ছোট গোলক', { note: 'n = ?' }), q: '6 সেমি ব্যাসার্ধের গোলক গলিয়ে 2 সেমি ব্যাসার্ধের কতগুলো গোলক হবে?', steps: ['(6/2)³', '= 3³', '= 27টি'] },
      { q: '5 সেমি ঘনক রং করে 1 সেমি ঘনকে কাটলে ঠিক একটি তলে রং আছে কয়টিতে?', steps: ['n = 5', '6(n − 2)² = 6 × 9', '= 54টি'] },
    ],
  },
  {
    t: 'ছিন্নক (Frustum)', lvl: 3, drill: ['frustum', 'solidrel'],
    points: [
      'শঙ্কুর উপরের অংশ সমান্তরালভাবে কেটে বাদ দিলে নিচের অংশটাই ছিন্নক (বালতির আকার)।',
      'তির্যক উচ্চতা l = √[h² + (R − r)²]।',
      'আয়তন = (πh/3)(R² + Rr + r²) — মাঝের Rr পদটা ভুলো না।',
      'বক্রতল = πl(R + r); সমগ্র তল = πl(R + r) + πR² + πr²; খোলা বালতি: πl(R + r) + πr²।',
    ],
    fig: FIG_FR,
    formula: ['V = (πh/3)(R² + Rr + r²)', 'CSA = πl(R + r)', 'l = √[h² + (R − r)²]', 'TSA = πl(R + r) + πR² + πr²', 'Cut at h₁ from vertex: small : frustum = h₁³ : (h³ − h₁³)'],
    exs: [
      { fig: F3.frus(14, 7, 6, { Rl: '14', rl: '7', hl: '6', inn: '?' }), q: 'R = 14, r = 7, h = 6 সেমি ছিন্নকের আয়তন?', steps: ['(22/7 × 6/3)(196 + 98 + 49)', '= 44/7 × 343', '= 2156 ঘন সেমি'] },
    ],
  },
  {
    t: 'প্রবাহ, বৃষ্টি, কুয়ো ও নিমজ্জন', lvl: 3, drill: ['pipe', 'rain', 'water'],
    points: [
      'পাইপ দিয়ে প্রতি সময়ে জল = পাইপের প্রস্থচ্ছেদ (πr²) × জলের বেগ; সময় = মোট আয়তন ÷ প্রবাহের হার।',
      'দুটোই বেলন হলে π কেটে যায়: সময় = R²H ÷ (r² × বেগ) — সব একই এককে।',
      'বৃষ্টি: ছাদ × বৃষ্টির উচ্চতা = ট্যাঙ্কে জমা জলের আয়তন।',
      'কুয়োর মাটি দিয়ে চারপাশে w চওড়া বাঁধ: উচ্চতা = r²h ÷ [(r + w)² − r²]।',
      'ডোবানো বস্তুর আয়তন = জলস্তর বৃদ্ধি × পাত্রের ভূমির ক্ষেত্রফল।',
    ],
    formula: ['Flow rate = πr² × speed', 'Time = Volume ÷ Flow rate', 'Embankment H = r²h ÷ [(r + w)² − r²]', 'Rise = V(object) ÷ Base area'],
    exs: [
      { q: '14 সেমি ব্যাসের পাইপে 15 কিমি/ঘণ্টা বেগে জল 50 মি × 44 মি ট্যাঙ্কে। 21 সেমি উঠতে কত সময়?', steps: ['প্রতি ঘণ্টায় = 22/7 × 0.07² × 15000 = 231 m³', 'দরকার = 50 × 44 × 0.21 = 462 m³', 'সময় = 462 ÷ 231 = 2 ঘণ্টা'] },
      { fig: F3.emb(1.5, 4, { dl: '14', hl: '?', wl: '4', rl: 'r = 1.5' }), q: '3 মি ব্যাসের কুয়ো 14 মি গভীর; মাটি দিয়ে 4 মি চওড়া বাঁধ। উচ্চতা?', steps: ['r = 1.5: r²h = 2.25 × 14 = 31.5', '(5.5)² − 1.5² = 30.25 − 2.25 = 28', 'H = 31.5 ÷ 28 = 1.125 মি'] },
    ],
  },
  {
    t: '% পরিবর্তন ও আয়তন-তলের অনুপাত', lvl: 3, drill: ['pctv', 'ratio3d', 'solidrel'],
    points: [
      'ব্যাসার্ধ/ধার x% বাড়লে তল (2x + x²/100)% বাড়ে; আয়তন [(1 + x/100)³ − 1] × 100% বাড়ে।',
      'বেলনে V ∝ r²h: গুণক = (1 + a/100)² × (1 + b/100)।',
      'গোলকের ব্যাসার্ধ r₁ : r₂ হলে তল r₁² : r₂², আয়তন r₁³ : r₂³; আয়তনের অনুপাত দিলে আগে ঘনমূল।',
      'শঙ্কু : বেলন আয়তন = (1/3)r₁²h₁ : r₂²h₂।',
    ],
    table: [['+10% r', 'V +33.1%'], ['+20% r', 'V +72.8%'], ['+50% r', 'V +237.5%'], ['+100% r', 'V +700%']],
    formula: ['V factor = (1 + x/100)³', 'S factor = (1 + x/100)²', 'Cylinder: (1 + a/100)² × (1 + b/100)', 'V₁ : V₂ = r₁³ : r₂³', 'Equal r and V: h(cone) : h(cylinder) = 3 : 1', 'Sphere = cylinder (same r): r : h = 3 : 4', 'Cone : hemisphere : cylinder (h = r) = 1 : 2 : 3'],
    exs: [
      { q: 'বেলনের ব্যাসার্ধ 20% বাড়ল, উচ্চতা 10% কমল। আয়তন?', steps: ['V ∝ r²h: গুণক = 1.2² × 0.9', '= 1.44 × 0.9 = 1.296', 'বৃদ্ধি = 29.6%'] },
      { q: 'দুই গোলকের আয়তন 27 : 64। তলের অনুপাত?', steps: ['r₁ : r₂ = 3 : 4', 'তল = 9 : 16', 'উত্তর 9 : 16'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['carve', 'melt', 'water', 'pctv', 'combo3'],
    points: [
      'π = 22/7 প্রশ্নে r = 7k ধরো: πr² = 154k², 2πr = 44k, 4πr² = 616k², 2πr² = 308k², 3πr² = 462k² — বেশিরভাগ উত্তর এদের গুণিতক।',
      'গলানো/ঢালা/ডোবানো: আয়তন সমান বসাও, π ও সাধারণ গুণনীয়ক আগে কেটে দাও — সংখ্যা = (R/r)³, জলস্তর বৃদ্ধি = বস্তুর আয়তন ÷ পাত্রের ভূমি।',
      'একই ব্যাসার্ধ হলে মুখস্থ: শঙ্কু : অর্ধগোলক : বেলন = 1 : 2 : 3 (h = r); গোলক → বেলন h = 4r/3; অর্ধগোলক → শঙ্কু h = 2r; বেলন → শঙ্কু h তিনগুণ।',
      'কেটে নেওয়া বস্তুর তল: যে সমতল অংশ কাটা গেল সেটা বাদ, গর্তের বক্রতল যোগ। আয়তন শুধু বিয়োগ।',
      'স্কেলিং: দৈর্ঘ্য k গুণ → তল k², আয়তন k³; % প্রশ্নে 100 ধরে গুণক নাও (r +10% → V × 1.331)।',
      'ত্রয়ী চিনে বর্গমূল এড়াও: শঙ্কু (7, 24, 25), (21, 28, 35); আয়তঘনের কর্ণ (3, 4, 12 → 13), (2, 3, 6 → 7)।',
      'অপশন বাদ: আয়তনের একক ঘন, তলের বর্গ; π = 22/7 দিলে উত্তর সাধারণত 22 বা 11-র গুণিতক।',
    ],
    formula: ['r = 7k: πr² = 154k², 2πr = 44k, 4πr² = 616k²', 'Cone : hemisphere : cylinder = 1 : 2 : 3 (h = r)', 'Melt: n = (R/r)³', 'Rise = V(object) ÷ base area', 'Cone hollowed from cylinder: V = (2/3)πr²h, TSA = πr(2h + r + l)', 'Hemisphere scooped from cube: TSA = 6a² + πr²', 'Largest cone in cube = πa³/12'],
    exs: [
      { fig: F3.carve('conecyl', 7, 24, { rl: '7', hl: '24', inn: '?' }), q: '7 সেমি ব্যাসার্ধ, 24 সেমি উঁচু বেলন থেকে একই মাপের শঙ্কু খোঁড়া হলো। বাকি বস্তুর সমগ্র তল?', steps: ['l = 25 (7-24-25)', 'তল = πr(2h + r + l) = 22/7 × 7 × (48 + 7 + 25)', '= 22 × 80 = 1760 বর্গ সেমি'] },
      { fig: F3.balls(10, 2, 3, { Rl: '10', rise: '?', inn: '3 × (r = 2)' }), q: '10 সেমি ব্যাসার্ধের জলভর্তি বেলনে 2 সেমি ব্যাসার্ধের 3টি বল ডোবানো হলো। জলস্তর কত বাড়বে?', steps: ['π কেটে: বৃদ্ধি = 4nr³/(3R²)', '= 4 × 3 × 8/(3 × 100)', '= 0.32 সেমি'] },
      { fig: F3.row([['cone', 1, 1, { raw: true, rl: 'r', hl: 'r' }], ['hemi', 1, { dome: true, rl: 'r' }], ['cyl', 1, 1, { raw: true, rl: 'r', hl: 'r' }]], ':', 'শঙ্কু, অর্ধগোলক ও বেলন'), q: 'সমান ভূমি ও উচ্চতা (= r) এর শঙ্কু, অর্ধগোলক ও বেলনের আয়তনের অনুপাত?', steps: ['⅓πr³ : ⅔πr³ : πr³', 'πr³/3 দিয়ে ভাগ', '= 1 : 2 : 3'] },
    ],
  },
];

const calcs = [
  {
    id: 'cuboid', name: 'আয়তঘন', fields: [{ k: 'l', l: 'দৈর্ঘ্য', d: 12 }, { k: 'b', l: 'প্রস্থ', d: 4 }, { k: 'h', l: 'উচ্চতা', d: 3 }],
    run: ({ l, b, h }) => {
      if (!(l > 0 && b > 0 && h > 0)) return null;
      const V = l * b * h, T = 2 * (l * b + b * h + h * l), d = Math.sqrt(l * l + b * b + h * h);
      return { ans: `আয়তন ${f(V)}, সমগ্র তল ${f(T)}, কর্ণ ${f(d)}`, steps: [`আয়তন = ${f(l)} × ${f(b)} × ${f(h)} = ${f(V)}`, `সমগ্র তল = 2(${f(l * b)} + ${f(b * h)} + ${f(h * l)}) = ${f(T)}`, `চার দেওয়াল = 2(${f(l)} + ${f(b)}) × ${f(h)} = ${f(2 * (l + b) * h)}`, `কর্ণ = √${f(l * l + b * b + h * h)} = ${f(d)}`, `(মিটারে হলে) ধারণক্ষমতা = ${f(V * 1000)} লিটার`] };
    },
  },
  {
    id: 'cylcone', name: 'বেলন ও শঙ্কু (π = 22/7)', fields: [{ k: 'r', l: 'ব্যাসার্ধ', d: 7 }, { k: 'h', l: 'উচ্চতা', d: 24 }],
    run: ({ r, h }) => {
      if (!(r > 0 && h > 0)) return null;
      const l = Math.sqrt(r * r + h * h);
      return { ans: `বেলন ${f(PI * r * r * h)}, শঙ্কু ${f((PI * r * r * h) / 3)} (আয়তন)`, steps: [`বেলন: আয়তন = 22/7 × ${f(r)}² × ${f(h)} = ${f(PI * r * r * h)}`, `বেলন: বক্রতল = 2 × 22/7 × ${f(r)} × ${f(h)} = ${f(2 * PI * r * h)}, সমগ্র = ${f(2 * PI * r * (r + h))}`, `শঙ্কু: l = √(${f(r * r)} + ${f(h * h)}) = ${f(l)}`, `শঙ্কু: আয়তন = ${f((PI * r * r * h) / 3)}, বক্রতল = ${f(PI * r * l)}, সমগ্র = ${f(PI * r * (l + r))}`] };
    },
  },
  {
    id: 'sphere', name: 'গোলক ও অর্ধগোলক (π = 22/7)', fields: [{ k: 'r', l: 'ব্যাসার্ধ', d: 21 }],
    run: ({ r }) => (r > 0 ? { ans: `গোলক: তল ${f(4 * PI * r * r)}, আয়তন ${f((4 / 3) * PI * r ** 3)}`, steps: [`গোলকের তল = 4 × 22/7 × ${f(r)}² = ${f(4 * PI * r * r)}`, `গোলকের আয়তন = 4/3 × 22/7 × ${f(r)}³ = ${f((4 / 3) * PI * r ** 3)}`, `অর্ধগোলক: বক্রতল ${f(2 * PI * r * r)}, সমগ্র তল ${f(3 * PI * r * r)}, আয়তন ${f((2 / 3) * PI * r ** 3)}`] } : null),
  },
  {
    id: 'frustum', name: 'ছিন্নক (π = 22/7)', fields: [{ k: 'R', l: 'নিচের ব্যাসার্ধ R', d: 14 }, { k: 'r', l: 'উপরের ব্যাসার্ধ r', d: 7 }, { k: 'h', l: 'উচ্চতা h', d: 24 }],
    run: ({ R, r, h }) => {
      if (!(R > 0 && r >= 0 && h > 0)) return null;
      const l = Math.sqrt(h * h + (R - r) ** 2), V = ((PI * h) / 3) * (R * R + R * r + r * r), C = PI * l * (R + r);
      return { ans: `আয়তন ${f(V)}, বক্রতল ${f(C)}`, steps: [`l = √(${f(h * h)} + ${f((R - r) ** 2)}) = ${f(l)}`, `আয়তন = (22/7 × ${f(h)}/3)(${f(R * R)} + ${f(R * r)} + ${f(r * r)}) = ${f(V)}`, `বক্রতল = 22/7 × ${f(l)} × ${f(R + r)} = ${f(C)}`, `সমগ্র তল = ${f(C + PI * (R * R + r * r))}`] };
    },
  },
  {
    id: 'pyramid', name: 'বর্গাকার ভূমির পিরামিড', fields: [{ k: 'a', l: 'ভূমির বাহু a', d: 10 }, { k: 'h', l: 'উচ্চতা h', d: 12 }],
    run: ({ a, h }) => {
      if (!(a > 0 && h > 0)) return null;
      const l = Math.sqrt(h * h + (a / 2) ** 2);
      return { ans: `আয়তন ${f((a * a * h) / 3)}, পার্শ্বতল ${f(2 * a * l)}`, steps: [`তির্যক উচ্চতা l = √(${f(h * h)} + ${f((a / 2) ** 2)}) = ${f(l)}`, `আয়তন = ⅓ × ${f(a * a)} × ${f(h)} = ${f((a * a * h) / 3)}`, `পার্শ্বতল = 2al = ${f(2 * a * l)}`, `সমগ্র তল = ${f(2 * a * l + a * a)}`] };
    },
  },
];

const notes = {
  concept: [
    'ঘনবস্তুর তিনটে প্রশ্ন: ভেতরে কতটা ধরে (আয়তন), বাইরে কতটা ঢাকা (তল — বক্রতল/সমগ্র তল), আর কোনো দৈর্ঘ্য (কর্ণ, তির্যক উচ্চতা)।',
    '"Prism" পরিবার (আয়তঘন, ঘনক, বেলন, প্রিজম): আয়তন = ভূমির ক্ষেত্রফল × উচ্চতা, পার্শ্বতল = ভূমির পরিসীমা × উচ্চতা।',
    '"Pointed" পরিবার (শঙ্কু, পিরামিড): আয়তন = ⅓ × ভূমি × উচ্চতা; পার্শ্বতলে লাগে তির্যক উচ্চতা l, উচ্চতা h নয়।',
    'গোলক 4πr² ও (4/3)πr³; অর্ধগোলক বক্রতল 2πr², সমগ্র 3πr², আয়তন (2/3)πr³।',
    'গলানো/ঢালা/কাটা — আয়তন একই থাকে (তল বদলায়)। তাই সংখ্যা = বড়টির আয়তন ÷ ছোটটির আয়তন।',
    'ডোবানো বস্তুর আয়তন = সরে যাওয়া জল = পাত্রের ভূমি × জলস্তর বৃদ্ধি।',
    'প্রবাহের প্রশ্নে পাইপ একটা লম্বা বেলন: প্রতি সেকেন্ডে জল = πr² × বেগ।',
    'সদৃশ বস্তুতে তল ∝ দৈর্ঘ্য², আয়তন ∝ দৈর্ঘ্য³ — % ও অনুপাতের সব প্রশ্ন এখান থেকে।',
    'একক: 1 m³ = 1000 লিটার, 1 লিটার = 1000 cm³, 1 cm = 10 mm, 1 km/h = 1000 m/h; π = 22/7 দিলে r 7-এর গুণিতক রাখো।',
  ],
  patterns: [
    {
      name: 'ঘনক: আয়তন, তল, কর্ণ', identify: 'দেখলেই বুঝবে: "cube", ধার/তল/কর্ণ/একটি মুখের পরিসীমা দেওয়া।',
      method: ['V = a³, TSA = 6a², কর্ণ = a√3', 'তল দিলে a = √(TSA/6)', 'মুখের পরিসীমা দিলে a = P/4; মেঝের ক্ষেত্রফল দিলে a = √A'],
      shortcut: 'a = √(TSA/6); d = a√3; V = a³',
      ex: { q: 'ঘনকের সমগ্র তল 864 বর্গ সেমি। আয়তন?', steps: ['a² = 144 → a = 12', 'V = 12³', '= 1728 ঘন সেমি'] },
      types: ['cube'],
    },
    {
      name: 'আয়তঘন: আয়তন, তল, দেওয়াল, সবচেয়ে লম্বা দণ্ড', identify: 'দেখলেই বুঝবে: "cuboid / room / box", "four walls", "longest rod", মাত্রা অনুপাতে।',
      method: ['V = lbh, TSA = 2(lb + bh + hl)', 'চার দেওয়াল = 2(l + b)h; দেওয়াল + ছাদ = 2(l + b)h + lb', 'দণ্ড = √(l² + b² + h²)', 'অনুপাতে মাপ: px, qx, rx বসিয়ে x'],
      shortcut: 'Walls = 2(l + b)h; (l + b + h)² = d² + TSA',
      ex: { q: 'মাত্রা 4 : 5 : 6, আয়তন 960। বড় বাহু?', steps: ['120x³ = 960 → x = 2', 'বাহু 8, 10, 12', 'বড় = 12 সেমি'] },
      types: ['cuboid'],
    },
    {
      name: 'ধারণক্ষমতা (লিটার) ও ইট/বাক্স গোনা', identify: 'দেখলেই বুঝবে: "how many litres", "kilolitres", "bricks required", "buckets to fill a tank"।',
      method: ['আয়তন cm³-এ হলে ÷ 1000 = লিটার', 'm³ × 1000 = লিটার; 1 kL = 1 m³', 'সংখ্যা = মোট আয়তন ÷ একটির আয়তন'],
      shortcut: '1 m³ = 1000 L; bricks = V(wall) ÷ V(brick)',
      ex: { q: '50 × 40 × 3 মিটার ট্যাঙ্কের ধারণক্ষমতা (কিলোলিটার)?', steps: ['V = 6000 m³', '1 m³ = 1 kL', '= 6000 kL'] },
      types: ['litre'],
    },
    {
      name: 'বেলন: আয়তন, বক্রতল, উল্টো প্রশ্ন', identify: 'দেখলেই বুঝবে: "cylinder", CSA + উচ্চতা দিয়ে আয়তন, ভূমির পরিধি দেওয়া, কাগজ মুড়ে বেলন।',
      method: ['V = πr²h, CSA = 2πrh, TSA = 2πr(h + r)', 'CSA ও h দিলে r = CSA/(2πh)', 'কাগজ প্রস্থ বরাবর মুড়লে পরিধি = প্রস্থ, উচ্চতা = দৈর্ঘ্য'],
      shortcut: 'V/CSA = r/2; r = 7k ⇒ CSA = 44kh, V = 154k²h',
      ex: { q: 'CSA 1760 বর্গ সেমি, উচ্চতা 20 সেমি। আয়তন?', steps: ['2πr × 20 = 1760 → r = 14', 'V = 22/7 × 196 × 20', '= 12,320 ঘন সেমি'] },
      types: ['cyl'],
    },
    {
      name: 'ফাঁপা বেলন, পাইপ, খোলস', identify: 'দেখলেই বুঝবে: "hollow cylinder / pipe / thickness", "hole drilled", "spherical shell"।',
      method: ['বেলন: π(R² − r²)h', 'খোলস: (4/3)π(R³ − r³)', 'পুরুত্ব t দিলে r = R − t', 'ফুটো করলে বাদ যায় πr²h; % = (r/R)² × 100'],
      trap: 'পুরুত্বের ঘন নেওয়া (R − r)³।',
      shortcut: 'V = π(R + r)(R − r)h',
      ex: { q: '5 সেমি ব্যাসার্ধ বেলন থেকে 3 সেমি ফুটো (পুরো উচ্চতা 10)। বাকি আয়তন?', steps: ['π(25 − 9) × 10', '= 160π', '≈ 502.86 ঘন সেমি'] },
      types: ['hollow'],
    },
    {
      name: 'শঙ্কু: তির্যক উচ্চতা, বক্রতল, আয়তন', identify: 'দেখলেই বুঝবে: "cone", r ও h বা l দেওয়া; "CSA twice the base area"।',
      method: ['l = √(r² + h²)', 'CSA = πrl, TSA = πr(l + r), V = ⅓πr²h', 'CSA = k × ভূমি হলে l = kr'],
      shortcut: 'CSA = k × base ⇒ l = kr; triples 7-24-25, 21-28-35',
      ex: { fig: F3.cone(5.2, 9, { rl: 'r', hl: '?', ll: '6√3' }), q: 'CSA ভূমির দ্বিগুণ, l = 6√3। উচ্চতা?', steps: ['l = 2r → r = 3√3', 'h² = 108 − 27 = 81', 'h = 9 সেমি'] },
      types: ['cone'],
    },
    {
      name: 'তাঁবু: ক্যানভাস, কাপড়ের দৈর্ঘ্য, বাতাস', identify: 'দেখলেই বুঝবে: "conical tent", "canvas 2 m wide", "each person needs x m³ of air / x m² of floor"।',
      method: ['ক্যানভাস = বক্রতল πrl', 'কাপড়ের দৈর্ঘ্য = ক্ষেত্রফল ÷ চওড়া', 'লোকসংখ্যা = আয়তন ÷ মাথাপিছু বাতাস (বা ভূমি ÷ মাথাপিছু জায়গা)'],
      shortcut: 'Cloth length = πrl ÷ width',
      ex: { q: 'ভূমির ব্যাস 14 মি, তির্যক উচ্চতা 9 মি; 2 মি চওড়া কাপড়। দৈর্ঘ্য?', steps: ['πrl = 22/7 × 7 × 9 = 198', '198 ÷ 2', '= 99 মিটার'] },
      types: ['tent'],
    },
    {
      name: 'বৃত্তকলা মুড়ে শঙ্কু', identify: 'দেখলেই বুঝবে: "sector is folded/bent to form a cone", অর্ধবৃত্তাকার পাত থেকে শঙ্কু।',
      method: ['বৃত্তকলার ব্যাসার্ধ = শঙ্কুর l', 'চাপ = শঙ্কুর ভূমির পরিধি → r = Rθ/360', 'h = √(l² − r²); বক্রতল = বৃত্তকলার ক্ষেত্রফল'],
      shortcut: 'r = Rθ/360, l = R; 216° ⇒ 3 : 4 : 5',
      ex: { q: 'অর্ধবৃত্ত মুড়ে শঙ্কু। শীর্ষকোণ?', steps: ['r = R/2, l = R', 'sin(অর্ধকোণ) = 1/2', 'শীর্ষকোণ = 60°'] },
      types: ['sec2cone'],
    },
    {
      name: 'গোলক ও অর্ধগোলক', identify: 'দেখলেই বুঝবে: "sphere / ball / hemisphere", আয়তন দিয়ে তল বা উল্টো।',
      method: ['S = 4πr², V = (4/3)πr³', 'অর্ধগোলক: CSA 2πr², TSA 3πr², V (2/3)πr³', 'আয়তন দিলে r³ = 3V/(4π)'],
      shortcut: 'r = 7k ⇒ S = 616k²; V = S × r/3',
      ex: { q: 'গোলকের আয়তন 38,808 ঘন সেমি। তল?', steps: ['r³ = 38808 × 21/88 = 9261 → r = 21', 'S = 4 × 22/7 × 441', '= 5544 বর্গ সেমি'] },
      types: ['sphere', 'hemi'],
    },
    {
      name: 'বাটি: ধাতুর আয়তন ও বোতলে ঢালা', identify: 'দেখলেই বুঝবে: "hemispherical bowl", ভেতর-বাইরের ব্যাসার্ধ, "filled into bottles"।',
      method: ['ধাতু = (2/3)π(R³ − r³)', 'ঢালা: (2/3)πR³ ÷ (একটি পাত্রের আয়তন), π কেটে যায়', 'রং/পালিশ: ভেতর 2πr² + বাইরে 2πR² + কিনারা π(R² − r²)'],
      shortcut: 'n = (2/3)R³ ÷ (r²h) (π cancels)',
      ex: { q: '18 সেমি বাটির তরল 3 সেমি ব্যাসার্ধ, 3 সেমি উচ্চতার বোতলে। কয়টি?', steps: ['(2/3) × 5832 = 3888', '9 × 3 = 27', '3888 ÷ 27 = 144টি'] },
      types: ['bowl'],
    },
    {
      name: 'প্রিজম ও পিরামিড', identify: 'দেখলেই বুঝবে: "right prism", "pyramid on a square/triangular/hexagonal base", "tetrahedron"।',
      method: ['প্রিজম: V = ভূমি × h, LSA = ভূমির পরিসীমা × h', 'পিরামিড: V = ⅓ × ভূমি × h', 'বর্গ ভূমির পিরামিড: l = √(h² + (a/2)²), LSA = ½ × পরিসীমা × l', 'ষড়ভুজ ভূমি = (3√3/2)a²; চতুস্তলক V = (√2/12)a³'],
      shortcut: 'Pyramid = ⅓ prism; LSA = ½ × perimeter × slant',
      ex: { q: '10 সেমি বর্গ ভূমি, উচ্চতা 12। পার্শ্বতল?', steps: ['l = √(144 + 25) = 13', 'LSA = ½ × 40 × 13', '= 260 বর্গ সেমি'] },
      types: ['prism', 'pyramid', 'hexp'],
    },
    {
      name: 'ছিন্নক (বালতি)', identify: 'দেখলেই বুঝবে: "frustum", "bucket", দুই প্রান্তের ব্যাসার্ধ।',
      method: ['V = (πh/3)(R² + Rr + r²)', 'l = √[h² + (R − r)²]', 'CSA = πl(R + r); খোলা বালতির তল = πl(R + r) + πr²'],
      shortcut: 'V = (πh/3)(R² + Rr + r²); l = √(h² + (R − r)²)',
      ex: { fig: F3.frus(5, 3, 7, { Rl: '5', rl: '3', hl: '7', inn: '?' }), q: 'ছিন্নক: R = 5, r = 3, h = 7। আয়তন (π = 22/7)?', steps: ['(22/7 × 7/3)(25 + 15 + 9)', '= 22/3 × 49', '≈ 359.3 ঘন সেমি'] },
      types: ['frustum'],
    },
    {
      name: 'শঙ্কু সমান্তরালভাবে কাটা', identify: 'দেখলেই বুঝবে: "cut by a plane parallel to its base", "upper part is 1/8 of the volume", "three parts by two planes"।',
      method: ['ছোট শঙ্কু মূলটির সদৃশ: আয়তন ∝ h³', 'শীর্ষ থেকে h₁ উচ্চতায় কাটলে ছোট : মূল = h₁³ : h³', 'ছিন্নক = মূল − ছোট; তিন সমান ভাগে টুকরো 1 : 7 : 19'],
      shortcut: 'Cut at 1/n of height from apex ⇒ small : frustum = 1 : (n³ − 1)',
      ex: { fig: F3.cone(1, 2.4, { raw: true, cut: 1 / 3, inn: '?' }), q: '30 সেমি শঙ্কু শীর্ষ থেকে 10 সেমিতে কাটা। ছিন্নক : মূল?', steps: ['ছোট : মূল = 1 : 27', 'ছিন্নক = 26', '26 : 27'] },
      types: ['solidrel'],
    },
    {
      name: 'গলিয়ে নতুন আকার / সংখ্যা গোনা / তার টানা', identify: 'দেখলেই বুঝবে: "melted and recast", "how many balls", "drawn into a wire"।',
      method: ['আয়তন সমান বসাও', 'সংখ্যা = বড় ÷ ছোট', 'তার = বেলন: দৈর্ঘ্য = আয়তন ÷ πr² (একক মিলিয়ে)', 'কয়েকটা গলিয়ে একটা গোলক: R³ = r₁³ + r₂³ + …'],
      trap: 'mm আর cm না মিলিয়ে ভাগ করা।',
      shortcut: 'n = (R/r)³; new edge = ∛(a³ + b³ + c³)',
      ex: { q: '3, 4, 5 সেমি ব্যাসার্ধের তিন গোলক গলিয়ে একটি। নতুন ব্যাসার্ধ?', steps: ['R³ = 27 + 64 + 125 = 216', 'R = 6', 'সেমি'] },
      types: ['melt'],
    },
    {
      name: 'সমান আয়তন/সাংখ্যিক সমতা থেকে অনুপাত', identify: 'দেখলেই বুঝবে: "have equal volumes", "same radius", "numerical value of volume equals surface area"।',
      method: ['দুই সূত্র সমান বসাও, π ও সাধারণ r কাটো', 'শঙ্কু = বেলন (সমান r) → h 3 : 1; গোলক = বেলন → r : h = 3 : 4', 'V = S: গোলক r = 3, ঘনক a = 6; বেলনে V = 2 × CSA → r = 4'],
      shortcut: 'Cone : hemisphere : cylinder = 1 : 2 : 3',
      ex: { q: 'বেলন ও অর্ধগোলকের r ও আয়তন সমান, r + h = 30। r?', steps: ['h = 2r/3', '5r/3 = 30', 'r = 18 সেমি'] },
      types: ['solidrel'],
    },
    {
      name: 'আয়তন ও তলের অনুপাত', identify: 'দেখলেই বুঝবে: "radii in the ratio … volumes?", "volumes 27 : 64 — surface areas?", "radii 2 : 5, volumes 3 : 5 — heights?"।',
      method: ['গোলক: V ∝ r³, S ∝ r²', 'বেলন/শঙ্কু: V ∝ r²h → h অনুপাত = V অনুপাত ÷ r² অনুপাত', 'আয়তনের অনুপাতের ঘনমূল = r-এর অনুপাত'],
      shortcut: 'S₁ : S₂ = (V₁ : V₂)^(2/3)',
      ex: { q: 'দুই শঙ্কুর r 2 : 5, V 3 : 5। h-এর অনুপাত?', steps: ['h ∝ V/r²', '(3/4) : (5/25)', '= 15 : 4'] },
      types: ['ratio3d'],
    },
    {
      name: 'মাত্রা বদলালে % পরিবর্তন', identify: 'দেখলেই বুঝবে: "radius increased by 20% and height decreased by 10%", "surface area increases by 21% — volume?"।',
      method: ['গুণক নাও: (1 + x/100)', 'আয়তন: r³ বা r²h অনুযায়ী গুণ', 'তল % দিলে আগে r-এর গুণক = √(তলের গুণক), তারপর ঘন'],
      shortcut: 'Volume factor = (1 + x/100)³; cylinder = (1 + x/100)²(1 + y/100)',
      ex: { q: 'গোলকের তল 21% বাড়ল। আয়তন?', steps: ['r গুণক = √1.21 = 1.1', 'V গুণক = 1.331', '33.1% বৃদ্ধি'] },
      types: ['pctv'],
    },
    {
      name: 'ছোট ঘনক: কাটা, তল বৃদ্ধি, রং করা ঘনক', identify: 'দেখলেই বুঝবে: "cut into 64 small cubes", "painted on all faces", "how many cubes of edge 2 cm from a cuboid"।',
      method: ['সংখ্যা = (l/a)(b/a)(h/a)', 'n³ টুকরোয় তল n গুণ হয় → বৃদ্ধি (n − 1) × 100%', 'রং: 3 মুখ 8, 2 মুখ 12(n − 2), 1 মুখ 6(n − 2)², 0 মুখ (n − 2)³'],
      shortcut: '8 | 12(n − 2) | 6(n − 2)² | (n − 2)³',
      ex: { fig: F3.box(1, 1, 1, { grid: [8, 8, 8], ll: 'n = 8', shade: true }), q: '512 ছোট ঘনক; ঠিক 2 মুখে রং কয়টি?', steps: ['n = 8', '12 × 6', '= 72'] },
      types: ['cubes', 'paint'],
    },
    {
      name: 'ঘনক জোড়া, কাটার সংখ্যা ও হলঘর', identify: 'দেখলেই বুঝবে: "cubes joined end to end", "minimum number of cuts", "floor and roof equal to four walls"।',
      method: ['n ঘনক সারিতে: TSA = (4n + 2)a²', 'n³ টুকরো → 3(n − 1) কাট', '2lb = 2(l + b)h → h = lb/(l + b)'],
      shortcut: 'n cubes in a row: TSA = (4n + 2)a²; cuts = 3(n − 1); h = lb/(l + b)',
      ex: { q: '21 × 14 মি হল; মেঝে + ছাদ = চার দেওয়াল। উচ্চতা?', steps: ['h = 294/35', '= 8.4', 'মিটার'] },
      types: ['solidrel'],
    },
    {
      name: 'মিশ্র ঘনবস্তু (খেলনা, ক্যাপসুল, তাঁবু)', identify: 'দেখলেই বুঝবে: "cone mounted on a hemisphere", "capsule", "cylinder surmounted by a cone", ফ্রাস্টাম + অর্ধগোলক তাঁবু।',
      method: ['আয়তন: অংশগুলো যোগ', 'তল: শুধু বাইরের দেখা অংশ যোগ (জোড়ার মুখ বাদ)', 'ক্যাপসুল তল = 2πr × মোট দৈর্ঘ্য'],
      shortcut: 'Toy V = ⅓πr²(2r + h); capsule S = 2πr × total length',
      ex: { fig: F3.toy(21, 24, { rl: '21', hl: '24', inn: 'V = ?' }), q: 'অর্ধগোলক (r 21) + শঙ্কু (h 24) খেলনার আয়তন?', steps: ['⅓πr²(2r + h)', '= ⅓ × 22/7 × 441 × 66', '= 30,492 ঘন সেমি'] },
      types: ['combo3'],
    },
    {
      name: 'ঘনক/বেলনে গোলক, খালি জায়গা', identify: 'দেখলেই বুঝবে: "largest sphere that can be taken out of a cube", "sphere touches all six faces", "sphere contained in a cylinder"।',
      method: ['ঘনকে গোলকের ব্যাস = ধার', 'বেলনে গোলক: r একই, h = 2r → গোলক = বেলনের 2/3', 'ঘনকে ফাঁকা = 1 − π/6 ≈ 47.62%'],
      shortcut: 'Sphere fills π/6 of cube, 2/3 of cylinder',
      ex: { q: '4.2 সেমি ঘনক থেকে সবচেয়ে বড় গোলকের আয়তন?', steps: ['r = 2.1', '(4/3) × 22/7 × 9.261', '= 38.81 ঘন সেমি'] },
      types: ['solidrel'],
    },
    {
      name: 'জলে ডোবানো ও জলস্তর বৃদ্ধি', identify: 'দেখলেই বুঝবে: "dropped into a vessel", "fully submerged", "rise in water level"।',
      method: ['বস্তুর আয়তন = ভূমি × বৃদ্ধি', 'বেলনে: বৃদ্ধি = V ÷ πR²', 'আয়তাকারে: বৃদ্ধি = V ÷ (l × b)'],
      shortcut: 'Rise = 4nr³ / (3R²)',
      ex: { fig: F3.balls(16, 12, 1, { Rl: '16', rise: '?', inn: 'r = 12' }), q: '32 সেমি ব্যাসের পাত্রে 12 সেমি ব্যাসার্ধের গোলক। জলস্তর বৃদ্ধি?', steps: ['(4/3)π × 1728 = π × 256 × h', 'h = 2304/256', '= 9 সেমি'] },
      types: ['water'],
    },
    {
      name: 'পাইপের প্রবাহ ও ট্যাঙ্ক ভরা', identify: 'দেখলেই বুঝবে: "water flows at x m/min through a pipe", "in how much time will the tank be filled / level rise"।',
      method: ['প্রতি একক সময়ে জল = πr² × বেগ', 'সময় = ট্যাঙ্কের আয়তন ÷ প্রবাহ', 'সব একক এক রকম করো (সেমি বা মিটার)'],
      shortcut: 't = R²H ÷ (r² × speed) (all in same unit)',
      ex: { q: '5 সেমি পাইপ, 20 মি/মিনিট; 200 সেমি ব্যাসার্ধ ট্যাঙ্কে 5 মি জল। সময়?', steps: ['25 × 2000 × t = 40000 × 500', 't = 2,00,00,000 ÷ 50,000', '= 400 মিনিট'] },
      types: ['pipe'],
    },
    {
      name: 'বৃষ্টি, কুয়ো খোঁড়া ও বাঁধ', identify: 'দেখলেই বুঝবে: "rainfall of x cm", "well dug … earth spread to form an embankment", "field … earth spread evenly"।',
      method: ['বৃষ্টির জল = ছাদ/মাঠের ক্ষেত্রফল × বৃষ্টির উচ্চতা', 'মাটি = πr²h (কুয়ো)', 'বাঁধ বলয়: π[(r + w)² − r²] × H = মাটি'],
      shortcut: 'Embankment H = r²h ÷ [(r + w)² − r²]',
      ex: { q: '14 সেমি ব্যাসার্ধ, 23 সেমি গভীর কুয়োর মাটি?', steps: ['V = 22/7 × 196 × 23', '= 616 × 23', '= 14,168 ঘন সেমি'] },
      types: ['rain'],
    },
    {
      name: 'কেটে/খুঁড়ে নেওয়া ঘনবস্তু ও ভেতরের সবচেয়ে বড় বস্তু', identify: 'দেখলেই বুঝবে: "conical cavity / hole drilled", "hemisphere scooped out", "largest cone/sphere that can be cut from a cube/box", "remaining solid"।',
      method: ['আয়তন: মূল − কাটা অংশ', 'তল: যে সমতল অংশ সরে গেল বাদ, গর্তের বক্রতল যোগ', 'ঘনকে সবচেয়ে বড় বস্তু: r = a/2, h = a', 'বাক্সে সবচেয়ে বড় গোলক: ব্যাস = সবচেয়ে ছোট মাপ'],
      shortcut: 'Cylinder − cone: V = (2/3)πr²h, TSA = πr(2h + r + l); cube − hemisphere: TSA = 6a² + πr²; cone in cube = πa³/12',
      trap: 'গর্ত করলে তল কমে না — বেড়ে যায়।',
      ex: { fig: F3.carve('cubehemi', 14, 0, { ll: '14', inn: '?' }), q: '14 সেমি ঘনকের এক তল থেকে সবচেয়ে বড় অর্ধগোলক খোঁড়া হলো। বাকি বস্তুর সমগ্র তল?', steps: ['r = 7', '6a² + πr² = 1176 + 154', '= 1330 বর্গ সেমি'] },
      types: ['carve'],
    },
  ],
  mistakes: [
    'শঙ্কু/পিরামিডের পার্শ্বতলে h বসানো (লাগে তির্যক উচ্চতা l)।',
    'আয়তনে ⅓ ভুলে যাওয়া (শঙ্কু, পিরামিড)।',
    'অর্ধগোলকের সমগ্র তলে 2πr² লেখা (হবে 3πr²)।',
    'ব্যাস দেওয়া থাকলে r না করে বসানো।',
    'mm, cm, m মিশিয়ে ফেলা; লিটারে 1000 দিয়ে ভাগ/গুণ গুলিয়ে ফেলা।',
    'ফাঁপা বস্তুতে (R − r)³ বা (R − r)² নেওয়া।',
    'ছিন্নকের আয়তনে মাঝের Rr পদ বাদ দেওয়া।',
    'গলানোর প্রশ্নে তল সমান ধরা (সমান হয় আয়তন)।',
    'মিশ্র বস্তুর তলে জোড়ার মুখ যোগ করে ফেলা।',
    '% পরিবর্তনে x% × 3 লিখে ফেলা (আসলে (1 + x/100)³ − 1)।',
  ],
  revise: [
    'Cube: V = a³, TSA = 6a², d = a√3; cuboid d = √(l² + b² + h²)',
    'Cuboid: TSA = 2(lb + bh + hl), 4 walls = 2(l + b)h',
    'Cylinder: V = πr²h, CSA = 2πrh, TSA = 2πr(h + r)',
    'Cone: l = √(r² + h²), CSA = πrl, V = ⅓πr²h',
    'Sphere: 4πr², (4/3)πr³; hemisphere: 2πr², 3πr², (2/3)πr³',
    'Frustum: V = (πh/3)(R² + Rr + r²), CSA = πl(R + r)',
    'Prism V = base × h; pyramid V = ⅓ base × h',
    'Hollow: π(R² − r²)h; shell (4/3)π(R³ − r³)',
    'Melting: total volume same; number = V(big) ÷ V(small)',
    'Rise = V(object) ÷ base area',
    'Flow = πr² × speed',
    'Sector → cone: l = R, r = Rθ/360',
    'Painted cube: 8, 12(n − 2), 6(n − 2)², (n − 2)³',
    'n cubes in a row: (4n + 2)a²; cuts for n³ pieces: 3(n − 1)',
    'Cone cut at h₁: small : whole = h₁³ : h³',
    'Equal V same r: cone h = 3 × cylinder h; sphere = cylinder ⇒ h = 4r/3',
    '1 m³ = 1000 L; 1 L = 1000 cm³',
    'Volume factor = (1 + x/100)³; area factor = (1 + x/100)²',
  ],
};

export default { id: 'mens3d', icon: '◫', en: 'Mensuration 3D', bn: 'পরিমিতি (ত্রিমাত্রিক)', color: '#a21caf', types, lessons, calcs, notes };
