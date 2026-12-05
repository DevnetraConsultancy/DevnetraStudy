// Reasoning helpers shared by every chapter in lib/reasoning/ch/*.js.
// Text questions: use mk / mkS from ../util.js, or fixed() when the options must keep exam order.
// Figure questions (non-verbal): author each figure "cell" as an SVG fragment in a 0..100 box
// (y down, currentColor ink, var(--c) accent) and let figq() lay out problem + answer figures.
import { ri, pick, shuffle, mkS } from '../util.js';

export { ri, pick, shuffle };
export const r1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- alphabet ----------
export const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const pos = (ch) => AZ.indexOf(ch.toUpperCase()) + 1; // A=1 … Z=26
export const rpos = (ch) => 27 - pos(ch); // reverse position: A=26 … Z=1
export const L = (n) => AZ[(((n - 1) % 26) + 26) % 26]; // L(1)='A', wraps both ways
export const shift = (ch, k) => L(pos(ch) + k);
export const opp = (ch) => L(27 - pos(ch)); // A↔Z, B↔Y …
export const EJOTY = 'E=5 J=10 O=15 T=20 Y=25';

// ---------- MCQ helpers ----------
/** Options kept in the given order (e.g. "Only I follows" … ). opts must hold 4 distinct strings incl. ans. */
export function fixed(o) {
  return { en: o.en, bn: o.bn, steps: o.steps, trick: o.trick, fig: o.fig, ans: o.ans, opts: [...o.opts] };
}

/** gen() for a hand-written bank: items = [{ en, bn, ans, wrong: [...] | opts: [4], steps, trick, fig? }]. */
export const fromBank = (items) => () => {
  const it = pick(items);
  return it.opts ? fixed(it) : mkS(it);
};

/** Unique random sample of k items. */
export const sample = (arr, k) => shuffle(arr).slice(0, k);

// ---------- figure kit (non-verbal) ----------
const INK = 'currentColor', ACC = 'var(--c)';
const pt = (p) => `${r1(p[0])},${r1(p[1])}`;
const rot = (p, c, deg) => {
  const a = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
/** Regular n-gon vertices around (cx,cy), first vertex pointing up, rotated by deg (clockwise). */
export const ngon = (n, cx, cy, r, deg = 0) =>
  Array.from({ length: n }, (_, i) => rot([cx, cy - r], [cx, cy], deg + (360 * i) / n));

const paint = (o = {}) => {
  const stroke = o.accent ? ACC : INK;
  const fill = o.fill === true || o.fill === 'solid' ? stroke : o.fill === 'half' ? 'none' : o.fill === 'light' ? ACC : 'none';
  const fo = o.fill === 'light' ? ' fill-opacity="0.3"' : '';
  return `fill="${fill}"${fo} stroke="${stroke}" stroke-width="${o.w || 3.5}" stroke-linejoin="round" stroke-linecap="round"`;
};

/**
 * One shape as an SVG fragment. kind: circle, square, triangle, diamond, pentagon, hexagon, star, plus,
 * cross, arrow, line, dot, semicircle, heart, moon, L, T, ring, oval, rect, trapezium, flag.
 * o: { r (size, default 14), rot (deg clockwise), fill: false|true|'light', accent, w }
 */
export function shape(kind, cx, cy, o = {}) {
  const r = o.r || 14, d = o.rot || 0, c = [cx, cy];
  const P = (pts) => `<polygon points="${pts.map((p) => pt(rot(p, c, d))).join(' ')}" ${paint(o)}/>`;
  const PL = (pts) => `<polyline points="${pts.map((p) => pt(rot(p, c, d))).join(' ')}" ${paint({ ...o, fill: false })}/>`;
  switch (kind) {
    case 'circle': return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" ${paint(o)}/>`;
    case 'ring': return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" ${paint({ ...o, fill: false })}/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 0.5)}" ${paint(o)}/>`;
    case 'dot': return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(o.r || 4)}" fill="${o.accent ? ACC : INK}"/>`;
    case 'oval': return `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(r)}" ry="${r1(r * 0.6)}" transform="rotate(${d} ${r1(cx)} ${r1(cy)})" ${paint(o)}/>`;
    case 'square': return P([[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]]);
    case 'rect': return P([[cx - r, cy - r * 0.6], [cx + r, cy - r * 0.6], [cx + r, cy + r * 0.6], [cx - r, cy + r * 0.6]]);
    case 'diamond': return P([[cx, cy - r], [cx + r * 0.75, cy], [cx, cy + r], [cx - r * 0.75, cy]]);
    case 'triangle': return P(ngon(3, cx, cy + r * 0.15, r * 1.1));
    case 'pentagon': return P(ngon(5, cx, cy, r));
    case 'hexagon': return P(ngon(6, cx, cy, r));
    case 'trapezium': return P([[cx - r * 0.55, cy - r * 0.7], [cx + r * 0.55, cy - r * 0.7], [cx + r, cy + r * 0.7], [cx - r, cy + r * 0.7]]);
    case 'star': {
      const out = ngon(5, cx, cy, r), inn = ngon(5, cx, cy, r * 0.42, 36);
      return P(out.flatMap((p, i) => [p, inn[i]]));
    }
    case 'plus': { const t = r * 0.32; return P([[cx - t, cy - r], [cx + t, cy - r], [cx + t, cy - t], [cx + r, cy - t], [cx + r, cy + t], [cx + t, cy + t], [cx + t, cy + r], [cx - t, cy + r], [cx - t, cy + t], [cx - r, cy + t], [cx - r, cy - t], [cx - t, cy - t]]); }
    case 'cross': return shape('plus', cx, cy, { ...o, rot: d + 45 });
    case 'arrow': { // points up when rot = 0
      const t = r * 0.28;
      return P([[cx, cy - r], [cx + r * 0.7, cy - r * 0.2], [cx + t, cy - r * 0.2], [cx + t, cy + r], [cx - t, cy + r], [cx - t, cy - r * 0.2], [cx - r * 0.7, cy - r * 0.2]]);
    }
    case 'line': return PL([[cx, cy - r], [cx, cy + r]]);
    case 'L': return PL([[cx - r * 0.5, cy - r], [cx - r * 0.5, cy + r], [cx + r * 0.6, cy + r]]);
    case 'T': return PL([[cx - r, cy - r], [cx + r, cy - r]]) + PL([[cx, cy - r], [cx, cy + r]]);
    case 'flag': return PL([[cx - r * 0.5, cy + r], [cx - r * 0.5, cy - r]]) + P([[cx - r * 0.5, cy - r], [cx + r * 0.7, cy - r * 0.6], [cx - r * 0.5, cy - r * 0.15]]);
    case 'semicircle': {
      const a = rot([cx - r, cy], c, d), b = rot([cx + r, cy], c, d);
      return `<path d="M${pt(a)} A${r1(r)} ${r1(r)} 0 0 1 ${pt(b)} Z" ${paint(o)}/>`;
    }
    case 'moon': {
      const a = rot([cx, cy - r], c, d), b = rot([cx, cy + r], c, d);
      return `<path d="M${pt(a)} A${r1(r)} ${r1(r)} 0 1 0 ${pt(b)} A${r1(r * 0.75)} ${r1(r)} 0 1 1 ${pt(a)} Z" ${paint(o)}/>`;
    }
    case 'heart': {
      const q = (x, y) => pt(rot([cx + x * r, cy + y * r], c, d));
      return `<path d="M${q(0, 0.9)} C${q(-1.2, 0)} ${q(-0.6, -1)} ${q(0, -0.4)} C${q(0.6, -1)} ${q(1.2, 0)} ${q(0, 0.9)} Z" ${paint(o)}/>`;
    }
    default: throw new Error('unknown shape ' + kind);
  }
}
export const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star', 'plus', 'arrow', 'heart', 'moon', 'semicircle', 'trapezium', 'flag'];

/** Line segment (cell coords). */
export const seg = (A, B, o = {}) => `<line x1="${r1(A[0])}" y1="${r1(A[1])}" x2="${r1(B[0])}" y2="${r1(B[1])}" stroke="${o.accent ? ACC : INK}" stroke-width="${o.w || 3}" stroke-linecap="round"${o.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
/** Polygon / polyline from points (cell coords). */
export const polyg = (pts, o = {}) => `<polygon points="${pts.map(pt).join(' ')}" ${paint(o)}/>`;
export const polyl = (pts, o = {}) => `<polyline points="${pts.map(pt).join(' ')}" ${paint({ ...o, fill: false })}${o.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
/** Text inside a cell. */
export const label = (x, y, s, o = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central" fill="${o.accent ? ACC : INK}" font-size="${o.size || 16}" font-weight="${o.bold === false ? 500 : 700}"${o.font ? ` font-family="${o.font}"` : ''}>${esc(s)}</text>`;
/** Group transforms inside a 100-box: mirror (left-right), water (top-bottom), rotate. */
export const mirrorX = (body) => `<g transform="translate(100 0) scale(-1 1)">${body}</g>`;
export const mirrorY = (body) => `<g transform="translate(0 100) scale(1 -1)">${body}</g>`;
export const rotate = (body, deg) => `<g transform="rotate(${deg} 50 50)">${body}</g>`;
/** Slot positions inside a 100-box: 'c', 'tl','tr','bl','br', 't','b','l','r'. */
export const SLOT = { c: [50, 50], tl: [25, 25], tr: [75, 25], bl: [25, 75], br: [75, 75], t: [50, 22], b: [50, 78], l: [22, 50], r: [78, 50] };
export const CORNERS = ['tl', 'tr', 'br', 'bl']; // clockwise order

// ---------- figure layout ----------
const CELL = 72, GAP = 12;
const frame = (x, y, s, body, o = {}) =>
  `<g transform="translate(${r1(x)} ${r1(y)})"><rect x="0" y="0" width="${s}" height="${s}" rx="6" fill="${o.hl ? 'var(--c)' : 'none'}" fill-opacity="0.08" stroke="${INK}" stroke-opacity="${o.faint ? 0.35 : 0.8}" stroke-width="1.5"${o.dash ? ' stroke-dasharray="4 3"' : ''}/>` +
  `<g transform="scale(${s / 100})">${body}</g></g>`;
const qcell = () => label(50, 52, '?', { size: 40, accent: true });

/** Wrap raw fragments in an svg (for lesson / notes figures). */
export const svgWrap = (body, aria, w = 400, h = 200) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(aria)}">${body}</svg>`;

/** A single 100-box figure scaled to size (lesson / example figure). */
export const one = (body, aria, size = 160) => svgWrap(frame(4, 4, size - 8, body), aria, size, size);

/**
 * Row(s) of figure cells. rows: [[cellBody | null (= '?') | { body, cap }], ...]. caps under cells optional.
 * Returns full svg string.
 */
export function cells(rows, aria, o = {}) {
  const s = o.size || CELL, gap = o.gap || GAP, capH = rows.some((r) => r.some((c) => c && c.cap)) ? 18 : 0;
  const cols = Math.max(...rows.map((r) => r.length));
  const w = Math.max(160, cols * (s + gap) + gap), h = rows.length * (s + gap + capH) + gap;
  let body = '';
  rows.forEach((r, ri_) => {
    const x0 = (w - (r.length * (s + gap) - gap)) / 2;
    r.forEach((c, ci) => {
      const x = x0 + ci * (s + gap), y = gap + ri_ * (s + gap + capH);
      const b = c == null ? qcell() : typeof c === 'string' ? c : c.body;
      body += frame(x, y, s, b, { dash: c == null });
      if (c && c.cap) body += `<text x="${r1(x + s / 2)}" y="${r1(y + s + 11)}" text-anchor="middle" dominant-baseline="central" fill="${INK}" font-size="12" font-weight="600">${esc(c.cap)}</text>`;
    });
  });
  return svgWrap(body, aria, Math.round(w), Math.round(h));
}

const ABCD = ['(a)', '(b)', '(c)', '(d)'];
/**
 * Exam-style figure MCQ. problem: array of cell bodies (null = '?' cell), or array of rows for a matrix.
 * right: the correct answer cell; wrong: ≥3 distinct wrong cells (first 3 used). Answer figures are shuffled
 * and labelled (a)–(d); options are the labels in fixed order.
 * Optional: probCaps (captions under problem cells), size.
 */
export function figq(o) {
  const ws = [];
  for (const w of o.wrong) if (ws.length < 3 && w !== o.right && !ws.includes(w)) ws.push(w);
  if (ws.length < 3) throw new Error('figq needs 3 distinct wrong figures');
  const order = shuffle([o.right, ...ws]);
  const k = order.indexOf(o.right);
  const prob = Array.isArray(o.problem[0]) || (o.problem[0] && Array.isArray(o.problem[0])) ? o.problem : [o.problem];
  const s = o.size || CELL;
  const rows = [...prob.map((r) => r.map((c, i) => (o.probCaps && c != null && typeof c === 'string' ? { body: c, cap: o.probCaps[i] } : c))), order.map((b, i) => ({ body: b, cap: ABCD[i] }))];
  const fig = o.noProblem ? cells([rows[rows.length - 1]], o.aria || o.en, { size: s }) : cells(rows, o.aria || o.en, { size: s });
  return {
    en: o.en, bn: o.bn, fig, ans: ABCD[k], opts: [...ABCD],
    steps: [...o.steps.slice(0, -1), o.steps[o.steps.length - 1].replace('{ans}', ABCD[k])],
    trick: o.trick,
  };
}
/** Use "{ans}" inside the last step of figq steps — it is replaced by the right label, e.g. "উত্তর {ans}". */

/** Shuffle-safe distinct check for generated cells. */
export const distinct = (arr) => new Set(arr).size === arr.length;
