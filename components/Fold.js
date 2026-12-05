'use client';
// Shared ＋/− section folding for every Devnetra study app (Math, Reasoning, Polity, Static GK),
// matching GeoOnline: a ＋/− on each heading and one VS Code-style "collapse all / expand all"
// button. Open/closed state is remembered per app in localStorage ('dn-fold:<key>').
import { useCallback, useEffect, useState } from 'react';

// By default only the first section is open, so a home page fits one screen.
export function useFolds(key, ids, defaultOpen = (i) => i === 0) {
  const sk = 'dn-fold:' + key;
  const [open, setOpen] = useState(() => Object.fromEntries(ids.map((id, i) => [id, defaultOpen(i)])));
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(sk) || 'null');
      if (s) setOpen((o) => ({ ...o, ...s }));
    } catch {}
  }, [sk]);
  const persist = (n) => { try { localStorage.setItem(sk, JSON.stringify(n)); } catch {} return n; };
  const toggle = useCallback((id) => setOpen((o) => persist({ ...o, [id]: !o[id] })), []); // eslint-disable-line react-hooks/exhaustive-deps
  const setAll = (v) => setOpen((o) => persist({ ...o, ...Object.fromEntries(ids.map((id) => [id, v])) }));
  const allOpen = ids.every((id) => open[id]);
  return { isOpen: (id) => !!open[id], toggle, setAll, allOpen, openIt: (id) => !open[id] && toggle(id) };
}

// The same icon as GeoOnline's sidebar toggle: stacked squares with − (collapse) or ＋ (expand).
export function FoldAll({ f, className = '' }) {
  const t = f.allOpen ? 'সব বন্ধ করো (Collapse all)' : 'সব খোলো (Expand all)';
  return (
    <button type="button" className={'fold-all' + (className ? ' ' + className : '')} title={t} aria-label={t} onClick={() => f.setAll(!f.allOpen)}>
      <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" aria-hidden="true">
        <path d="M5.5 2.5h7a1 1 0 0 1 1 1v7" />
        <rect x="2.5" y="5.5" width="8" height="8" rx="1" />
        <path d="M4.5 9.5h4" />
        {!f.allOpen && <path d="M6.5 7.5v4" />}
      </svg>
    </button>
  );
}

// A section heading that folds its content. `extra` sits after the toggle (e.g. a link).
export function FoldHead({ open, onToggle, children, extra, className = '' }) {
  return (
    <h2 className={'fold-h ' + className}>
      <button type="button" className="fold-t" aria-expanded={open} onClick={onToggle}>
        {children}
        <i aria-hidden="true">{open ? '−' : '＋'}</i>
      </button>
      {extra}
    </h2>
  );
}
