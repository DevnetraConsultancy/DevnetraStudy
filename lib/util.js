export const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const pick = (a) => a[ri(0, a.length - 1)];
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const NF = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
export const fmt = (n) => NF.format(Math.round(n * 100) / 100);
export const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

// Numeric-answer question. `wrong` = typical mistake values; rest are auto-filled.
export function mk(o) {
  const { ans, unit = '', pre = '' } = o;
  const show = (v) => pre + fmt(v) + unit;
  const seen = new Set([fmt(ans)]);
  const opts = [];
  const add = (v) => {
    if (!isFinite(v) || v <= 0) return;
    const k = fmt(v);
    if (seen.has(k)) return;
    seen.add(k);
    opts.push(v);
  };
  shuffle(o.wrong || []).forEach((v) => opts.length < 3 && add(v));
  const r = Math.round(ans * 100) / 100;
  const int = Number.isInteger(r);
  // Distractors stay on the same "grid" as the answer (multiples of 100/50/10/5/1) so none looks odd.
  const step = !int ? 0.5 : [100, 50, 10, 5].find((s) => r % s === 0 && s <= r / 5) || 1;
  let guard = 0;
  while (opts.length < 3 && guard++ < 300) {
    const d = r >= 50 && Math.random() < 0.6
      ? Math.max(step, Math.round((r * pick([0.05, 0.1, 0.15, 0.2, 0.25])) / step) * step)
      : step * ri(1, 5);
    add(Math.round((r + pick([-1, 1]) * d) * 100) / 100);
  }
  return { en: o.en, bn: o.bn, steps: o.steps, trick: o.trick, fig: o.fig, explain: o.explain, ans: show(ans), opts: shuffle([ans, ...opts]).map(show) };
}

// String-answer question. `wrong` = candidate strings; first 3 distinct ones are used.
export function mkS(o) {
  const seen = new Set([o.ans]);
  const w = [];
  for (const x of o.wrong) {
    if (w.length < 3 && !seen.has(x)) {
      seen.add(x);
      w.push(x);
    }
  }
  return { en: o.en, bn: o.bn, steps: o.steps, trick: o.trick, fig: o.fig, explain: o.explain, ans: o.ans, opts: shuffle([o.ans, ...w]) };
}
