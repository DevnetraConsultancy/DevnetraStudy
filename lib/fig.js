// Tiny SVG drawing kit for question figures.
// Work in "math" coordinates (any units, y up), then call fit() to map into the viewBox (y down).
// Every helper returns an SVG string fragment; wrap the fragments with svg().
// Colours: currentColor for ink, var(--c) for the chapter accent, so figures follow the theme.

const r2 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const W = 400, H = 260;

/** Wrap fragments in an <svg>. label = accessible description (Bengali or English). */
export const svg = (body, label, w = W, h = H) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${Array.isArray(body) ? body.join('') : body}</svg>`;

/**
 * Fit named math-coordinate points into the viewBox, preserving aspect ratio and flipping y.
 * pts: { A: [x, y], B: [x, y], ... } → returns same keys with screen coords, plus .k (scale) for radii.
 * extra: optional array of [x, y] that must also fit (e.g. circle extremes) but are not returned.
 */
export function fit(pts, { w = W, h = H, pad = 34, extra = [] } = {}) {
  const all = [...Object.values(pts), ...extra];
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min((w - 2 * pad) / (maxX - minX || 1), (h - 2 * pad) / (maxY - minY || 1));
  const ox = (w - (maxX - minX) * k) / 2, oy = (h - (maxY - minY) * k) / 2;
  const out = { k };
  for (const [n, [x, y]] of Object.entries(pts)) out[n] = [r2(ox + (x - minX) * k), r2(h - oy - (y - minY) * k)];
  return out;
}

/** Point on a circle (math coords, degrees counter-clockwise from +x). */
export const polar = (C, r, deg) => [C[0] + r * Math.cos((deg * Math.PI) / 180), C[1] + r * Math.sin((deg * Math.PI) / 180)];

const ink = (o) => (o.accent ? 'var(--c)' : 'currentColor');

export const line = (A, B, o = {}) =>
  `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${ink(o)}" stroke-width="${o.w || 2.5}" stroke-linecap="round"${o.dash ? ' stroke-dasharray="6 5"' : ''}/>`;

/** Closed polygon through screen points. */
export const poly = (pts, o = {}) =>
  `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${o.fill ? 'var(--c)' : 'none'}" fill-opacity="${o.fill ? 0.15 : 0}" stroke="${ink(o)}" stroke-width="${o.w || 2.5}" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="6 5"' : ''}/>`;

/** Open polyline. */
export const path = (pts, o = {}) =>
  `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${ink(o)}" stroke-width="${o.w || 2.5}" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="6 5"' : ''}/>`;

export const circle = (C, r, o = {}) =>
  `<circle cx="${C[0]}" cy="${C[1]}" r="${r2(r)}" fill="${o.fill ? 'var(--c)' : 'none'}" fill-opacity="${o.fill ? 0.15 : 0}" stroke="${ink(o)}" stroke-width="${o.w || 2.5}"${o.dash ? ' stroke-dasharray="6 5"' : ''}/>`;

export const dot = (P, o = {}) => `<circle cx="${P[0]}" cy="${P[1]}" r="${o.r || 3.5}" fill="${ink(o)}"/>`;

/** Text at a screen point. o: { dx, dy, anchor: 'start'|'middle'|'end', accent, size } */
export const text = (P, s, o = {}) =>
  `<text x="${r2(P[0] + (o.dx || 0))}" y="${r2(P[1] + (o.dy || 0))}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="middle" fill="${ink(o)}" font-size="${o.size || 15}" font-weight="${o.bold ? 700 : 600}">${esc(s)}</text>`;

/** Vertex name pushed outward from a centre point (e.g. the polygon centroid). */
export const vlabel = (P, name, centre, d = 16) => {
  const vx = P[0] - centre[0], vy = P[1] - centre[1], L = Math.hypot(vx, vy) || 1;
  return text([P[0] + (vx / L) * d, P[1] + (vy / L) * d], name, { bold: true });
};

/** Centroid of screen points. */
export const centroid = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

/** Label on the middle of segment AB, pushed perpendicular (away from `away` point if given). */
export const seglabel = (A, B, s, o = {}) => {
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  let nx = -(B[1] - A[1]), ny = B[0] - A[0];
  const L = Math.hypot(nx, ny) || 1;
  nx /= L; ny /= L;
  if (o.away && (o.away[0] - M[0]) * nx + (o.away[1] - M[1]) * ny > 0) { nx = -nx; ny = -ny; }
  const d = o.d || 9;
  // Anchor the text on the side facing away from the segment so wide labels never sit on the line.
  const anchor = nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle';
  const dy = Math.abs(nx) <= 0.35 ? ny * 5 : 0;
  return text([M[0] + nx * d, M[1] + ny * d + dy], s, { anchor, ...o });
};

/** Angle arc at vertex V between rays V→A and V→B (screen coords), with optional label. */
export function angle(V, A, B, s = '', o = {}) {
  const r = o.r || 24;
  let a1 = Math.atan2(A[1] - V[1], A[0] - V[0]), a2 = Math.atan2(B[1] - V[1], B[0] - V[0]);
  let d = a2 - a1;
  while (d <= -Math.PI) d += 2 * Math.PI;
  while (d > Math.PI) d -= 2 * Math.PI;
  const P1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], P2 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)];
  const arc = `<path d="M${r2(P1[0])} ${r2(P1[1])} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${r2(P2[0])} ${r2(P2[1])}" fill="none" stroke="var(--c)" stroke-width="2.2"/>`;
  if (!s) return arc;
  const m = a1 + d / 2, lr = r + (o.lr || 13);
  return arc + text([V[0] + lr * Math.cos(m), V[1] + lr * Math.sin(m)], s, { accent: true, size: o.size || 13 });
}

/** Right-angle square at V between rays V→A and V→B. */
export function right(V, A, B, s = 11) {
  const u = (P) => { const dx = P[0] - V[0], dy = P[1] - V[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  const a = u(A), b = u(B);
  const P1 = [V[0] + a[0] * s, V[1] + a[1] * s], P2 = [P1[0] + b[0] * s, P1[1] + b[1] * s], P3 = [V[0] + b[0] * s, V[1] + b[1] * s];
  return `<polyline points="${[P1, P2, P3].map((p) => p.map(r2).join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
}

/** n small tick marks across the middle of AB (equal-side marks). */
export function ticks(A, B, n = 1) {
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy * 6, py = ux * 6;
  let s = '';
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 5;
    const C = [M[0] + ux * o, M[1] + uy * o];
    s += `<line x1="${r2(C[0] - px)}" y1="${r2(C[1] - py)}" x2="${r2(C[0] + px)}" y2="${r2(C[1] + py)}" stroke="currentColor" stroke-width="1.8"/>`;
  }
  return s;
}

/** Point dividing AB in ratio m:n (screen or math coords). */
export const divide = (A, B, m = 1, n = 1) => [(A[0] * n + B[0] * m) / (m + n), (A[1] * n + B[1] * m) / (m + n)];

/** Foot of perpendicular from P to line AB. */
export function foot(P, A, B) {
  const dx = B[0] - A[0], dy = B[1] - A[1], t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy);
  return [A[0] + t * dx, A[1] + t * dy];
}

/** Light grid with axes for coordinate questions. Returns { body, map } where map([x,y]) → screen. */
export function grid(xmin, xmax, ymin, ymax, { w = W, h = H, pad = 28 } = {}) {
  const k = Math.min((w - 2 * pad) / (xmax - xmin), (h - 2 * pad) / (ymax - ymin));
  const ox = (w - (xmax - xmin) * k) / 2, oy = (h - (ymax - ymin) * k) / 2;
  const map = ([x, y]) => [r2(ox + (x - xmin) * k), r2(h - oy - (y - ymin) * k)];
  let b = '';
  for (let x = Math.ceil(xmin); x <= xmax; x++) b += line(map([x, ymin]), map([x, ymax]), { w: 0.6 }).replace('currentColor', '#8889');
  for (let y = Math.ceil(ymin); y <= ymax; y++) b += line(map([xmin, y]), map([xmax, y]), { w: 0.6 }).replace('currentColor', '#8889');
  if (ymin <= 0 && ymax >= 0) b += line(map([xmin, 0]), map([xmax, 0]), { w: 1.6 }) + text(map([xmax, 0]), 'x', { dx: -6, dy: -10, size: 13 });
  if (xmin <= 0 && xmax >= 0) b += line(map([0, ymin]), map([0, ymax]), { w: 1.6 }) + text(map([0, ymax]), 'y', { dx: 10, dy: 8, size: 13 });
  return { body: b, map, k };
}
