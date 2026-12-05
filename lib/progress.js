// Unified Micro-to-Macro Quiz Progress helpers across Devnetra Study.
// 100% completion is reached ONLY when every single micro item (question / type / fact)
// is cleared (cleared >= total && total > 0). Partial progress never rounds up to 100%.

export function exactPct(done, total) {
  if (!total || done <= 0) return 0;
  if (done >= total) return 100;
  return Math.min(99, Math.floor((done / total) * 100));
}

export function fmtPct(done, total) {
  if (!total || done <= 0) return '0%';
  if (done >= total) return '100%';
  const whole = Math.floor((done / total) * 100);
  if (whole >= 1) return Math.min(99, whole) + '%';
  const dec = Math.max(0.1, Math.floor((done / total) * 1000) / 10);
  return dec + '%';
}

export function barPct(done, total) {
  if (!total || done <= 0) return 0;
  if (done >= total) return 100;
  return Math.min(99.5, (done / total) * 100);
}

export function isFullDone(done, total) {
  return total > 0 && done >= total;
}

export function rollup(items) {
  let cleared = 0;
  let total = 0;
  let doneCh = 0;
  let totalCh = 0;
  for (const it of items) {
    if (!it || it.total <= 0) continue;
    totalCh++;
    const c = Math.max(0, Math.min(it.cleared, it.total));
    cleared += c;
    total += it.total;
    if (c >= it.total) doneCh++;
  }
  return {
    cleared,
    total,
    doneCh,
    totalCh,
    pct: exactPct(cleared, total),
    pctLabel: fmtPct(cleared, total),
    bar: barPct(cleared, total),
    done: isFullDone(cleared, total),
  };
}
