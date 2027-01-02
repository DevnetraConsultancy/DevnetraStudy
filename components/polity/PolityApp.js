'use client';
import { BASE } from '../../lib/base';
import SideDock, { BurgerButton, DrawerCloseButton, useMobileDrawer } from '../SideDock';
import { useFolds, FoldAll, FoldHead } from '../Fold';
import { ChapterIcon, TabIcon, UnitIcon } from '../StudyIcons';
import {
  AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, CalendarDays,
  Check, Flame, Home as HomeIcon, Landmark, Lightbulb, Repeat, Scale, ScrollText,
  Search as SearchIcon, Shuffle, Sparkles, Star, Target, Timer, Trophy, Zap,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PARTS, CHAPTERS } from '../../lib/polity/chapters';
import { exactPct, fmtPct, barPct, rollup } from '../../lib/progress';
import META from '../../public/polity/data/meta.json';
import { keep, onProgress } from '../../lib/keep';

const KEY = 'devnetra-polity-v1';
const META_N = Object.fromEntries(META.map((m) => [m.id, m.n || 0]));
const blank = { read: {}, ans: {}, book: {}, known: {}, tests: [], examBest: {}, day: '', streak: 0, last: null, lang: 'bn', plan: 45 };
const LV = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const ABCD = ['A', 'B', 'C', 'D'];
const NEG = 2 / 3; // UPSC Prelims: +2 for right, −1/3 of 2 marks for wrong
const dstr = (d) => d.toLocaleDateString('en-CA');
const today = () => dstr(new Date());
const yesterday = () => dstr(new Date(Date.now() - 864e5));
const liveStreak = (s) => (s.day === today() || s.day === yesterday() ? s.streak : 0);
const CH = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
const PART = Object.fromEntries(PARTS.map((p) => [p.id, p]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const qk = (q) => q.c + ':' + q.i;
const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const r2 = (x) => Math.round(x * 100) / 100;

const UNITS = [
  { id: 'const', bn: 'Constitutional Framework', en: 'সাংবিধানিক কাঠামো ও শাসনব্যবস্থা', parts: ['p1', 'p2'] },
  { id: 'govt', bn: 'Union, State & Local Govt', en: 'কেন্দ্র, রাজ্য ও স্থানীয় সরকার', parts: ['p3', 'p4', 'p5', 'p6'] },
  { id: 'bodies', bn: 'Constitutional & Statutory Bodies', en: 'সংস্থা ও অন্যান্য দিক', parts: ['p7', 'p8', 'p9'] },
  { id: 'dyn', bn: 'Political Dynamics & Quick Ref', en: 'রাজনৈতিক গতিপ্রকৃতি ও রিভিশন', parts: ['p10', 'p11'] },
];

function chProgress(save, id, totalOverride) {
  const total = totalOverride != null ? totalOverride : (META_N[id] || 0);
  let cleared = 0;
  if (total > 0) {
    for (let i = 0; i < total; i++) {
      if (save.ans?.[id + ':' + i]?.last === 1) cleared++;
    }
  }
  return {
    cleared,
    total,
    pct: exactPct(cleared, total),
    pctLabel: fmtPct(cleared, total),
    bar: barPct(cleared, total),
    done: total > 0 && cleared >= total,
  };
}
const chPassed = (save, id) => chProgress(save, id).done;
function examStats(save) {
  const r = rollup(CHAPTERS.map((c) => chProgress(save, c.id)));
  return { ...r, streak: liveStreak(save) };
}

// ---- data (static JSON compiled by scripts/polity-build.mjs) ----
const cache = {};
const getJSON = (p) => (cache[p] ??= fetch(`${BASE}/polity/data/${p}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { delete cache[p]; throw e; }));
function useData(p) {
  const [s, set] = useState({ d: null, err: null });
  useEffect(() => {
    let on = true;
    set({ d: null, err: null });
    if (p) getJSON(p).then((d) => on && set({ d, err: null }), (err) => on && set({ d: null, err }));
    return () => { on = false; };
  }, [p]);
  return [s.d, s.err];
}
function useBank() {
  const [b] = useData('bank');
  return useMemo(() => (b ? { list: b, map: new Map(b.map((q) => [qk(q), q])) } : null), [b]);
}
const Loading = ({ err }) => <div className="card pl-load">{err ? 'Load করা যায়নি — Internet connection check করে আবার চেষ্টা করো।' : 'Loading…'}</div>;

// Stratified sample: round-robin across chapters so every chapter in the pool is represented.
function sample(pool, n) {
  const by = {};
  shuffle(pool).forEach((q) => (by[q.c] ??= []).push(q));
  const groups = shuffle(Object.values(by));
  const out = [];
  while (out.length < n && groups.some((g) => g.length)) for (const g of groups) { if (g.length && out.length < n) out.push(g.pop()); }
  return shuffle(out);
}

export default function PolityApp() {
  const [save, setSave] = useState(blank);
  const [ready, setReady] = useState(false);
  const [view, setViewRaw] = useState({ v: 'home' });
  const { mobOpen, setMobOpen, closeMob, toggleBurger } = useMobileDrawer();
  const busy = useRef(false);

  useEffect(() => {
    const read = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) setSave({ ...blank, ...s, examBest: s.examBest || {} }); } catch {} };
    read();
    setReady(true);
    return onProgress(read);
  }, []);
  useEffect(() => { if (ready) keep(KEY, save); }, [save, ready]);

  const mut = (fn) => setSave((s) => { const n = structuredClone(s); fn(n); return n; });
  const setView = (v) => {
    if (busy.current && !confirm('Exam চলছে। বেরিয়ে গেলে এই test-এর উত্তর save হবে না। বেরোবে?')) return;
    busy.current = false;
    setViewRaw(v);
    closeMob();
    window.scrollTo(0, 0);
  };
  const openCh = (id, tab = 'notes', sec) => { setView({ v: 'chap', id, tab, sec }); mut((n) => { n.last = id; }); };
  const startQuiz = (cfg) => setView({ v: 'quiz', cfg: { ...cfg, back: cfg.back || view, id: Date.now() } });
  const ov = examStats(save);
  // 3-level fold state: Units start open, first Part starts open.
  const f = useFolds('polity-v2', [...PARTS.map((p) => p.id), ...UNITS.map((u) => 'u:' + u.id)], (i) => i === 0 || i >= PARTS.length);
  const ctx = { save, mut, setView, openCh, startQuiz, view, busy };

  const ch = view.v === 'chap' ? CH[view.id] : null;
  const topTitle = ch ? `${ch.no}. ${ch.bn}` : view.v === 'quiz' ? (view.cfg?.title || 'Quiz Contest') : 'Indian Polity';
  const topSub = ch ? ch.en : 'Polity · Study & Quiz';

  return (
    <div className={'shell pol' + (mobOpen ? ' nav-open' : '')}>
      <aside className="side">
        <div className="shead">
          <button type="button" className="logo" onClick={() => setView({ v: 'home' })}>
            <span className="logo-mark"><Scale size={17} strokeWidth={2} aria-hidden="true" /></span>
            <span className="logo-tx"><b>Indian Polity</b><small>UPSC &amp; WBCS</small></span>
          </button>
          <FoldAll f={f} className="side-fa" />
          <DrawerCloseButton onClick={closeMob} />
        </div>

        <div className="me">
          <div className="me-top"><b>Progress</b><span>{ov.pctLabel}</span></div>
          <div className="bar"><i style={{ width: `${ov.bar}%` }} /></div>
          <div className="me-bot">
            <span>{ov.cleared}/{ov.total} Cleared</span>
            <span><Flame size={11} strokeWidth={2} aria-hidden="true" /> {ov.streak}d · {ov.doneCh}/{ov.totalCh} Ch</span>
          </div>
        </div>

        <nav>
          <button type="button" className={view.v === 'home' ? 'on' : ''} onClick={() => setView({ v: 'home' })}>
            <em><HomeIcon size={14} strokeWidth={1.9} aria-hidden="true" /></em>
            <span className="ntx">Home</span>
          </button>
          {UNITS.map((u) => {
            const uParts = u.parts.map((pid) => PART[pid]).filter(Boolean);
            const uChIds = uParts.flatMap((p) => p.chapters.map(([id]) => id));
            const uRoll = rollup(uChIds.map((id) => chProgress(save, id)));
            const uKey = 'u:' + u.id;
            const uOpen = f.isOpen(uKey) || (ch && u.parts.includes(ch.part));
            return (
              <div key={u.id} className="nav-unit">
                <button type="button" className="unit-btn" aria-expanded={uOpen} title={`${uRoll.cleared}/${uRoll.total} Cleared · ${uRoll.doneCh}/${uRoll.totalCh} Chapters 100%`} onClick={() => f.toggle(uKey)}>
                  <span className="uic"><UnitIcon id={u.id} size={13} /></span>
                  <span className="utx">{u.bn}</span>
                  <small>{uRoll.pctLabel}</small>
                  <i aria-hidden="true">{uOpen ? '−' : '＋'}</i>
                </button>
                {uOpen && uParts.map((p) => {
                  const pRoll = rollup(p.chapters.map(([id]) => chProgress(save, id)));
                  const open = f.isOpen(p.id) || ch?.part === p.id;
                  return (
                    <div key={p.id} className="pl-navpart nav-grp">
                      <h5>
                        <button type="button" className="fold-t" aria-expanded={open} title={`${pRoll.cleared}/${pRoll.total} Cleared · ${pRoll.doneCh}/${pRoll.totalCh} Chapters 100%`} onClick={() => f.toggle(p.id)}>
                          <span>{p.bn}</span>
                          <small>{pRoll.pctLabel}</small>
                          <i aria-hidden="true">{open ? '−' : '＋'}</i>
                        </button>
                      </h5>
                      {open && <div className="nav-links">
                        {p.chapters.map(([id, bn]) => {
                          const pr = chProgress(save, id);
                          return (
                            <button key={id} type="button" className={ch?.id === id ? 'on' : ''} title={`${pr.cleared}/${pr.total} Cleared`} onClick={() => openCh(id)}>
                              <em style={{ color: ch?.id === id ? 'currentColor' : (pr.done ? '#34d399' : undefined) }}>
                                <ChapterIcon id={id} subject="polity" size={13} />
                              </em>
                              <span className="ntx">{bn}</span>
                              {pr.done
                                ? <small className="nav-pass"><Check size={11} strokeWidth={2.5} aria-hidden="true" />100%</small>
                                : pr.cleared > 0 ? <small>{pr.pctLabel}</small> : null}
                            </button>
                          );
                        })}
                      </div>}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="side-foot">
          <button type="button" className="link" onClick={() => { if (confirm('সব Quiz Progress ও Score reset করবে? এটা undo করা যাবে না।')) setSave({ ...blank }); }}>Progress Reset করো</button>
        </div>
        <SideDock onMobileToggle={() => setMobOpen((v) => !v)} />
      </aside>

      <div className="dn-scrim" onClick={closeMob} aria-hidden="true" />

      <div className="dn-col">
        <header className="dn-top">
          <BurgerButton onClick={toggleBurger} />
          <div className="dn-ttl">
            <strong>{topTitle}</strong>
            <small>{topSub}</small>
          </div>
          {view.v !== 'home' && (
            <button type="button" className="dn-topbtn" onClick={() => setView({ v: 'home' })}>
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" /> Home
            </button>
          )}
        </header>

        <main className="main">
          {!ready ? null
            : view.v === 'chap' && ch ? <Chapter key={ch.id + (view.sec ?? '')} ch={ch} {...ctx} />
            : view.v === 'quiz' ? <Quiz key={view.cfg.id} cfg={view.cfg} {...ctx} />
            : view.v === 'practice' ? <Practice {...ctx} />
            : view.v === 'mock' ? <Mock {...ctx} />
            : view.v === 'pyq' ? <Pyq {...ctx} />
            : view.v === 'search' ? <Search {...ctx} />
            : view.v === 'review' ? <Review {...ctx} />
            : view.v === 'plan' ? <Plan {...ctx} />
            : <Home {...ctx} ov={ov} f={f} />}
        </main>
      </div>
    </div>
  );
}

// ---------------- Home ----------------
function Home({ save, openCh, startQuiz, ov, f }) {
  const next = (save.last && !chPassed(save, save.last) && META_N[save.last] && CH[save.last]) || CHAPTERS.find((x) => META_N[x.id] && !chPassed(save, x.id)) || CHAPTERS[0];
  return (
    <>
      <section className="hero">
        <div className="hero-t">
          <h1>Indian Polity</h1>
          <p>UPSC · WBCS · State PSC — প্রতিটি Chapter-এর সব Question 100% clear করে Subject complete করো</p>
        </div>
        <div className="hero-r">
          <div className="stats">
            <div><b>{ov.pctLabel}</b><span>Progress</span></div>
            <div><b>{ov.doneCh}/{ov.totalCh}</b><span>Chapters</span></div>
            <div><b>{ov.cleared}/{ov.total}</b><span>Cleared</span></div>
            <div><b>{ov.streak}d</b><span>Streak</span></div>
          </div>
          <button type="button" className="btn cta" onClick={() => openCh(next.id)}>
            <span>{ov.cleared ? 'Continue' : 'শুরু করো'}: {next.no}. {next.bn}</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <FoldAll f={f} />
        </div>
      </section>

      {UNITS.map((u) => {
        const uParts = u.parts.map((pid) => PART[pid]).filter(Boolean);
        const uChIds = uParts.flatMap((p) => p.chapters.map(([id]) => id));
        const uRoll = rollup(uChIds.map((id) => chProgress(save, id)));
        return (
          <div key={u.id} className="dn-unit">
            <div className="hsubj">
              <span className="hsubj-ic"><UnitIcon id={u.id} size={14} /></span>
              <h2>{u.bn}</h2>
              <small className="hsubj-en">{u.en}</small>
              <span className="hsubj-prog" title={`${uRoll.doneCh}/${uRoll.totalCh} Chapters 100% Complete`}>
                <span className="mbar"><i style={{ width: `${uRoll.bar}%` }} /></span>
                <b>{uRoll.cleared}/{uRoll.total} · {uRoll.pctLabel}</b>
              </span>
            </div>

            {uParts.map((p) => {
              const pRoll = rollup(p.chapters.map(([id]) => chProgress(save, id)));
              return (
                <section key={p.id} className="dn-sec">
                  <FoldHead open={f.isOpen(p.id)} onToggle={() => f.toggle(p.id)}
                    extra={
                      <button type="button" className="sec-qz"
                        title="এই Part-এর সব Chapter মিলিয়ে Section Quiz"
                        onClick={() => startQuiz({
                          title: `${p.bn} — Section Quiz`,
                          pickFrom: p.chapters.map(([id]) => id),
                          n: 20,
                          mode: 'exam',
                          time: 20 * 60,
                          partId: p.id,
                          back: { v: 'home' },
                        })}>
                        Section Quiz <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
                      </button>
                    }>
                    <span className="ft-title">{p.bn}</span>
                    <small>{pRoll.cleared}/{pRoll.total} ({pRoll.pctLabel}) · {pRoll.doneCh}/{pRoll.totalCh} Ch</small>
                  </FoldHead>
                  {f.isOpen(p.id) && <div className="grid">
                    {p.chapters.map(([id, bn, en]) => {
                      const pr = chProgress(save, id);
                      return (
                        <div key={id} className={'card chap pl-chap' + (pr.done ? ' done' : '')} style={{ '--c': p.color }}
                          role="button" tabIndex={0} title={`${bn} — ${en}`}
                          onClick={() => openCh(id, 'notes')}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCh(id, 'notes'); } }}>
                          <span className="chap-icon">
                            {pr.done ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <ChapterIcon id={id} subject="polity" size={15} />}
                          </span>
                          <span className="chap-name"><b>{String(CH[id].no).padStart(2, '0')}. {bn}</b><small>{en}{pr.total ? ` · ${pr.cleared}/${pr.total}` : ''}</small></span>
                          <span className="chap-meta">
                            <span className="bar"><i style={{ width: `${pr.bar}%` }} /></span>
                            <small className={pr.done ? 'pass' : ''}>{pr.pctLabel}</small>
                            <button type="button" className="tile-qz" onClick={(e) => { e.stopPropagation(); openCh(id, 'quiz'); }}>
                              Quiz <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
                            </button>
                          </span>
                        </div>
                      );
                    })}
                  </div>}
                </section>
              );
            })}
          </div>
        );
      })}
      <p className="note pl-disc">Notes ও Questions Devnetra-র নিজস্ব লেখা · Exam-এর আগে latest amendments মিলিয়ে নিও।</p>
    </>
  );
}

// ---------------- Chapter ----------------
const TABS = [['notes', 'Notes'], ['articles', 'Articles'], ['cases', 'Cases'], ['revise', 'Revision'], ['flash', 'Flashcards'], ['quiz', 'Quiz']];

function Chapter({ ch, save, mut, view, setView, openCh, startQuiz }) {
  const [d, err] = useData(ch.id);
  const tab = view.tab || 'notes';
  const setTab = (t) => setView({ ...view, tab: t, sec: undefined });
  const p = PART[ch.part];
  const prev = CHAPTERS[ch.no - 2], next = CHAPTERS[ch.no];
  const pr = chProgress(save, ch.id, d?.mcqs?.length);
  useEffect(() => {
    if (d && view.sec != null) document.getElementById('sec-' + view.sec)?.scrollIntoView({ block: 'start' });
  }, [d, view.sec]);

  return (
    <div style={{ '--c': p.color }}>
      <div className="chead">
        <span className="chap-icon">
          {pr.done ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : <ChapterIcon id={ch.id} subject="polity" size={17} />}
        </span>
        <div>
          <p className="pl-crumb">{p.bn} · {p.en}</p>
          <h1>{String(ch.no).padStart(2, '0')}. {ch.bn}</h1>
          <p>{ch.en} · {pr.done ? `100% Complete ✓ (${pr.cleared}/${pr.total})` : pr.total ? `${pr.cleared}/${pr.total} Questions Cleared (${pr.pctLabel})` : 'Notes'}</p>
        </div>
        <span className="spacer" />
        <button type="button" className="btn" onClick={() => setTab('quiz')}>
          <Timer size={14} strokeWidth={2} aria-hidden="true" /> Quiz Contest
        </button>
      </div>
      <div className="tabs">
        {TABS.map(([t, l]) => {
          const cnt = d && { articles: d.articles?.length, cases: d.cases?.length, flash: d.flash?.length, quiz: d.mcqs?.length }[t];
          return (
            <button key={t} type="button" className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              <TabIcon id={t} size={13} /> {l}{cnt ? <small className="pl-cnt">{cnt}</small> : null}
            </button>
          );
        })}
      </div>
      {!d ? <Loading err={err} />
        : tab === 'notes' ? <Notes d={d} ch={ch} sec={view.sec} />
        : tab === 'articles' ? <Articles d={d} />
        : tab === 'cases' ? <Cases d={d} />
        : tab === 'revise' ? <Revise d={d} />
        : tab === 'flash' ? <Flash d={d} ch={ch} save={save} mut={mut} />
        : <ChQuiz d={d} ch={ch} save={save} startQuiz={startQuiz} view={view} />}
      <div className="row pl-pn">
        {prev && <button type="button" className="btn ghost" onClick={() => openCh(prev.id)}>← {prev.no}. {prev.bn}</button>}
        <span className="spacer" />
        {next && <button type="button" className="btn" onClick={() => openCh(next.id)}>Next → {next.no}. {next.bn}</button>}
      </div>
    </div>
  );
}

function Table({ t }) {
  return (
    <div className="pl-tw">
      <table className="pl-table">
        <thead><tr>{t.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

// Note sections fold with ＋/− (first open by default); a section reached from search opens itself.
function Notes({ d, ch, sec }) {
  const ids = d.sections.map((_, i) => ch.id + ':' + i);
  const f = useFolds('polity-notes', ids);
  const [force, setForce] = useState(sec ?? null);
  const isOpen = (i) => force === i || f.isOpen(ids[i]);
  const toggle = (i) => { if (force === i) { setForce(null); if (f.isOpen(ids[i])) f.toggle(ids[i]); } else f.toggle(ids[i]); };
  const fa = { ...f, allOpen: ids.every((_, i) => isOpen(i)), setAll: (v) => { setForce(null); f.setAll(v); } };
  return (
    <>
      <div className="pl-nhead">
        <p className="pl-intro">{d.intro}</p>
        <FoldAll f={fa} />
      </div>
      {d.sections.map((s, i) => (
        <section key={i} id={'sec-' + i} className="card pl-sec">
          <FoldHead open={isOpen(i)} onToggle={() => toggle(i)}><em>{i + 1}</em>{s.h}</FoldHead>
          {isOpen(i) && (
            <>
              <ul>{s.points.map((x, j) => <li key={j}>{x}</li>)}</ul>
              {s.table && <Table t={s.table} />}
              {s.tip && <p className="hint"><Lightbulb size={13} strokeWidth={2} aria-hidden="true" /> {s.tip}</p>}
            </>
          )}
        </section>
      ))}
    </>
  );
}

function Articles({ d }) {
  const [f, setF] = useState('');
  const rows = (d.articles || []).filter(([a, t]) => !f || (a + ' ' + t).toLowerCase().includes(f.toLowerCase()));
  if (!d.articles?.length) return <p className="card note">এই chapter-টি statutory / administrative body নিয়ে — নির্দিষ্ট Article নেই। গঠন ও আইন Notes tab-এ দেখো।</p>;
  return (
    <div className="card">
      <div className="notes-bar"><input placeholder="Article number বা keyword লেখো…" value={f} onChange={(e) => setF(e.target.value)} /></div>
      <div className="pl-arts">{rows.map(([a, t], i) => <div key={i}><b>{a}</b><span>{t}</span></div>)}</div>
    </div>
  );
}

function Cases({ d }) {
  if (!d.cases?.length) return <p className="card note">এই chapter-এ আলাদা করে মনে রাখার মতো landmark case নেই।</p>;
  return (
    <div className="pl-cases">
      {d.cases.map(([n, y, h], i) => (
        <div key={i} className="card"><b>{n}</b>{y ? <span className="tag">{y}</span> : null}<p>{h}</p></div>
      ))}
    </div>
  );
}

function Revise({ d }) {
  return (
    <div className="two-even pl-rev">
      <div className="card"><h3><Zap size={14} strokeWidth={2} aria-hidden="true" /> Key Facts</h3><ol>{(d.facts || []).map((x, i) => <li key={i}>{x}</li>)}</ol></div>
      <div className="card"><h3><AlertTriangle size={14} strokeWidth={2} aria-hidden="true" /> Exam Traps</h3><ul>{(d.traps || []).map((x, i) => <li key={i} className="trap">{x}</li>)}</ul></div>
    </div>
  );
}

function Flash({ d, ch, save, mut }) {
  const all = d.flash || [];
  const [only, setOnly] = useState(false);
  const [order, setOrder] = useState(() => all.map((_, i) => i));
  const list = order.filter((i) => !only || !save.known[ch.id + ':' + i]);
  const [pos, setPos] = useState(0);
  const [flip, setFlip] = useState(false);
  const i = list[Math.min(pos, list.length - 1)];
  const known = all.filter((_, k) => save.known[ch.id + ':' + k]).length;
  const go = (dx) => { setFlip(false); setPos((p) => Math.max(0, Math.min(list.length - 1, p + dx))); };
  const mark = (v) => { mut((n) => { if (v) n.known[ch.id + ':' + i] = 1; else delete n.known[ch.id + ':' + i]; }); if (!only) go(1); else setFlip(false); };
  if (!all.length) return <p className="card note">Flashcards নেই।</p>;
  return (
    <div className="pl-flashwrap">
      <div className="row tight">
        <span className="note">Known: {known}/{all.length}</span><span className="spacer" />
        <label className="pl-chk"><input type="checkbox" checked={only} onChange={(e) => { setOnly(e.target.checked); setPos(0); setFlip(false); }} /> Only Unknown</label>
        <button className="btn ghost" onClick={() => { setOrder(shuffle(order)); setPos(0); setFlip(false); }}><Shuffle size={13} strokeWidth={2} aria-hidden="true" /> Shuffle</button>
      </div>
      {i == null ? <div className="card center"><Trophy size={16} strokeWidth={2} aria-hidden="true" /> সব card জানা হয়ে গেছে!</div> : (
        <>
          <button className={'card pl-flash' + (flip ? ' flip' : '')} onClick={() => setFlip(!flip)}>
            <small>{flip ? 'Answer' : 'Question'} · {Math.min(pos, list.length - 1) + 1}/{list.length}</small>
            <span>{flip ? all[i][1] : all[i][0]}</span>
            {!flip && <em>Tap করে উত্তর দেখো</em>}
          </button>
          <div className="row">
            <button className="btn ghost" onClick={() => go(-1)} disabled={pos === 0}>←</button>
            <span className="spacer" />
            <button className="btn ghost" onClick={() => mark(false)}>আবার দেখব</button>
            <button className="btn" onClick={() => mark(true)}>✓ জানি</button>
            <span className="spacer" />
            <button className="btn ghost" onClick={() => go(1)} disabled={pos >= list.length - 1}>→</button>
          </div>
        </>
      )}
    </div>
  );
}

function ChQuiz({ d, ch, save, startQuiz, view }) {
  const keys = d.mcqs.map((_, i) => ch.id + ':' + i);
  const tried = keys.filter((k) => save.ans[k]);
  const cleared = keys.filter((k) => save.ans[k]?.last === 1);
  const remaining = keys.filter((k) => save.ans[k]?.last !== 1);
  const wrong = tried.filter((k) => !save.ans[k].last);
  const fresh = keys.filter((k) => !save.ans[k]);
  const pyq = d.mcqs.map((q, i) => q.pyq && keys[i]).filter(Boolean);
  const pyqClr = pyq.filter((k) => save.ans[k]?.last === 1).length;
  const back = { ...view, tab: 'quiz' };
  const lv = (l) => d.mcqs.map((q, i) => q.lvl === l && keys[i]).filter(Boolean);
  const pr = chProgress(save, ch.id, d.mcqs.length);
  return (
    <>
      <div className="card qprog">
        <div className="qp-row">
          <span>Chapter Progress ({ch.bn})</span>
          <b className={pr.done ? 'pass' : ''}>{pr.cleared}/{pr.total} Questions · {pr.pctLabel}{pr.done ? ' ✓ Complete' : ''}</b>
        </div>
        <div className={'qp-bar' + (pr.done ? ' done' : '')}><i style={{ width: `${pr.bar}%` }} /></div>
        <p className="qp-note">
          {pr.done
            ? `এই Chapter-এর সব ${pr.total}টি Question 100% Complete হয়েছে ✓`
            : `সব ${pr.total}টি Question সঠিকভাবে clear করলে এই Chapter 100% Complete হবে।`}
        </p>
      </div>
      <div className="stats pl-cstats">
        <div><b>{pr.pctLabel}</b><span>Progress</span></div>
        <div><b>{cleared.length}/{d.mcqs.length}</b><span>Cleared</span></div>
        <div><b>{remaining.length}</b><span>Remaining</span></div>
        <div><b>{pyqClr}/{pyq.length}</b><span>UPSC PYQ</span></div>
      </div>
      <div className="modes pl-modes">
        <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ` — Full Chapter Quiz (${keys.length} Q)`, keys: shuffle(keys), mode: 'exam', time: Math.max(15, keys.length) * 60, chId: ch.id, back })}>
          <span className="mode-i"><Trophy size={20} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>Full Chapter Quiz ({keys.length} Q)</b>
          <small>সব {keys.length}টি Question · Exam Mode · Full marks পেলে 100% Complete</small>
        </button>
        {remaining.length > 0 && remaining.length < keys.length && (
          <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ` — Remaining (${remaining.length} Q)`, keys: shuffle(remaining), mode: 'exam', time: Math.max(10, remaining.length) * 60, chId: ch.id, back })}>
            <span className="mode-i"><Target size={20} strokeWidth={1.9} aria-hidden="true" /></span>
            <b>বাকিগুলো Clear করো ({remaining.length} বাকি)</b>
            <small>শুধু uncleared {remaining.length}টি question — 100% complete করতে</small>
          </button>
        )}
        <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — Practice All', keys, mode: 'practice', chId: ch.id, back })}>
          <span className="mode-i"><BookOpen size={20} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>Practice All Questions</b>
          <small>Instant explanation সহ সব {keys.length}টি question</small>
        </button>
        {fresh.length > 0 && <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — New Questions', keys: fresh, mode: 'practice', chId: ch.id, back })}>
          <span className="mode-i"><Sparkles size={20} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>Only Unseen</b>
          <small>{fresh.length}টি এখনও করোনি</small>
        </button>}
        {wrong.length > 0 && <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — Retry Wrong', keys: wrong, mode: 'practice', chId: ch.id, back })}>
          <span className="mode-i"><Repeat size={20} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>Retry Mistakes</b>
          <small>{wrong.length}টি ভুল হয়েছিল</small>
        </button>}
        {pyq.length > 0 && <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — PYQ', keys: pyq, mode: 'practice', chId: ch.id, back })}>
          <span className="mode-i"><ScrollText size={20} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>UPSC PYQ ({pyqClr}/{pyq.length} · {fmtPct(pyqClr, pyq.length)})</b>
          <small>{pyq.length}টি UPSC question</small>
        </button>}
        {[1, 2, 3].map((l) => {
          const lKeys = lv(l);
          if (!lKeys.length) return null;
          const lClr = lKeys.filter((k) => save.ans[k]?.last === 1).length;
          return (
            <button key={l} className="card mode" onClick={() => startQuiz({ title: `${ch.bn} — ${LV[l]}`, keys: lKeys, mode: 'practice', chId: ch.id, back })}>
              <span className={'tag l' + l}>{LV[l]}</span>
              <b>{LV[l]} ({lClr}/{lKeys.length} · {fmtPct(lClr, lKeys.length)}{lClr >= lKeys.length ? ' ✓' : ''})</b>
              <small>{lKeys.length}টি {LV[l]} question</small>
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------------- Quiz engine ----------------
function record(n, key, ok) {
  const a = (n.ans[key] ??= { c: 0, w: 0, last: 0 });
  ok ? a.c++ : a.w++;
  a.last = ok ? 1 : 0;
  if (n.day !== today()) { n.streak = n.day === yesterday() ? n.streak + 1 : 1; n.day = today(); }
}

function Quiz({ cfg, save, mut, setView, busy }) {
  const bank = useBank();
  const qs = useMemo(() => {
    if (!bank) return null;
    if (cfg.pickFrom) {
      const ids = new Set(cfg.pickFrom);
      const pool = bank.list.filter((q) => ids.has(q.c));
      const rem = pool.filter((q) => save.ans?.[qk(q)]?.last !== 1);
      if (rem.length >= cfg.n) return sample(rem, cfg.n);
      const rest = pool.filter((q) => save.ans?.[qk(q)]?.last === 1);
      return shuffle([...rem, ...sample(rest, cfg.n - rem.length)]);
    }
    return cfg.keys.map((k) => bank.map.get(k)).filter(Boolean);
  }, [bank, cfg]);
  const exam = cfg.mode === 'exam';
  const [cur, setCur] = useState(0);
  const [pick, setPick] = useState({});
  const [mark, setMark] = useState({});
  const [seen, setSeen] = useState({ 0: 1 });
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState(cfg.time || 0);
  const lang = 'bn';
  const t0 = useRef(Date.now());
  const took = useRef(0);
  const pickRef = useRef(pick); pickRef.current = pick;

  useEffect(() => { busy.current = exam && !done; return () => { busy.current = false; }; }, [exam, done, busy]);

  const submit = () => {
    if (done || !qs) return;
    const p = pickRef.current;
    took.current = Math.round((Date.now() - t0.current) / 1000);
    const c = qs.filter((q, i) => p[i] === q.a).length, w = qs.filter((q, i) => p[i] != null && p[i] !== q.a).length;
    mut((n) => {
      if (exam) qs.forEach((q, i) => { if (p[i] != null) record(n, qk(q), p[i] === q.a); });
      if (n.day !== today()) { n.streak = n.day === yesterday() ? n.streak + 1 : 1; n.day = today(); }
      if (exam || qs.length >= 5) n.tests = [{ t: cfg.title, d: today(), n: qs.length, c, w, s: r2(2 * c - NEG * w), sec: took.current, exam }, ...n.tests].slice(0, 60);
    });
    setDone(true);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (!exam || !cfg.time || done || !qs) return;
    const t = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, [exam, cfg.time, done, qs]);
  useEffect(() => { if (exam && cfg.time && left <= 0 && !done && qs) submit(); });

  const go = (i) => { setCur(i); setSeen((s) => ({ ...s, [i]: 1 })); };
  const choose = (o) => {
    if (done) return;
    if (exam) { setPick((p) => ({ ...p, [cur]: p[cur] === o ? undefined : o })); return; }
    if (pick[cur] != null) return;
    setPick((p) => ({ ...p, [cur]: o }));
    mut((n) => record(n, qk(qs[cur]), o === qs[cur].a));
  };

  useEffect(() => {
    const h = (e) => {
      if (done || !qs || e.target.tagName === 'INPUT') return;
      const k = e.key.toUpperCase(), i = ['1', '2', '3', '4'].indexOf(k) >= 0 ? +k - 1 : ABCD.indexOf(k);
      if (i >= 0) choose(i);
      else if (e.key === 'Enter' || e.key === 'ArrowRight') { if (cur < qs.length - 1 && (exam || pick[cur] != null)) go(cur + 1); else if (!exam && pick[cur] != null && cur === qs.length - 1) submit(); }
      else if (e.key === 'ArrowLeft' && cur > 0) go(cur - 1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  if (!qs) return <Loading />;
  if (!qs.length) return <div className="card center"><p>এই selection-এ কোনো question পাওয়া যায়নি।</p><button className="btn" onClick={() => setView(cfg.back)}>← Back</button></div>;
  if (done) return <Result cfg={cfg} qs={qs} pick={pick} took={took.current} save={save} mut={mut} setView={setView} lang={lang} />;

  const q = qs[cur], p = pick[cur], answered = Object.values(pick).filter((x) => x != null).length;
  const showAns = !exam && p != null;
  const B = save.book[qk(q)];
  return (
    <div className="pl-quiz">
      <div className="pl-qtop">
        <button className="link" onClick={() => { if (!exam || confirm('Exam ছেড়ে বেরোবে? উত্তর save হবে না।')) { busy.current = false; setView(cfg.back); } }}>← Exit</button>
        <b>{cfg.title}</b>
        <span className="spacer" />
        {exam && cfg.time ? <span className={'timer' + (left < 120 ? ' low' : '')}><Timer size={13} strokeWidth={2} aria-hidden="true" /> {fmtT(Math.max(0, left))}</span> : null}
      </div>
      <div className="bar"><i style={{ width: `${((exam ? answered : cur + (p != null ? 1 : 0)) / qs.length) * 100}%` }} /></div>

      <div className={exam ? 'pl-examgrid' : ''}>
        <div className="card qcard pl-qcard">
          <div className="qhead">
            <span className="tag">Q {cur + 1}/{qs.length}</span>
            <span className={'tag l' + q.lvl}>{LV[q.lvl]}</span>
            {q.pyq ? <span className="tag pl-pyq">UPSC {q.pyq}</span> : null}
            <span className="pl-chname">{CH[q.c]?.bn}</span>
            <span className="spacer" />
            <button className={'pl-book' + (B ? ' on' : '')} title="Bookmark" onClick={() => mut((n) => { if (n.book[qk(q)]) delete n.book[qk(q)]; else n.book[qk(q)] = 1; })}>
              <Star size={14} strokeWidth={2} fill={B ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
          <p className="qtext pl-qtext">{lang === 'en' ? q.q : q.qbn}</p>
          <div className="opts one pl-opts" title="Keyboard: A–D বা 1–4 দিয়ে উত্তর, Enter দিয়ে পরের question">
            {(lang === 'en' ? q.o : q.obn || q.o).map((o, i) => {
              let c = 'opt';
              if (showAns) c += i === q.a ? ' right' : i === p ? ' wrong' : ' dim';
              else if (p === i) c += ' sel';
              return <button key={i} className={c} disabled={showAns} onClick={() => choose(i)}><kbd>{ABCD[i]}</kbd><span>{o}</span></button>;
            })}
          </div>
          {showAns && (
            <div className={'result ' + (p === q.a ? 'good' : 'bad')}>
              <div className="rhead"><b>{p === q.a ? '✓ সঠিক!' : `✗ ভুল — Correct Answer ${ABCD[q.a]}`}</b></div>
              <p className="pl-ex">{q.ex}</p>
            </div>
          )}
          <div className="row">
            <button className="btn ghost" disabled={cur === 0} onClick={() => go(cur - 1)}>← Prev</button>
            {exam && <button className="btn ghost" title={mark[cur] ? 'Review থেকে সরাও' : 'Review-এর জন্য রাখো'} onClick={() => setMark((m) => ({ ...m, [cur]: !m[cur] }))}>{mark[cur] ? 'Review ✓' : 'Mark Review'}</button>}
            {exam && p != null && <button className="link" onClick={() => setPick((x) => ({ ...x, [cur]: undefined }))}>Clear</button>}
            <span className="spacer" />
            {cur < qs.length - 1
              ? <button className="btn" disabled={!exam && p == null} onClick={() => go(cur + 1)}>{exam ? 'Save & Next' : 'Next'} →</button>
              : <button className="btn" disabled={!exam && p == null} onClick={() => { if (!exam || confirm(`${answered}/${qs.length} questions answered। Submit করবে?`)) submit(); }}>{exam ? 'Submit Quiz' : 'See Result'} ✓</button>}
          </div>
        </div>

        {exam && (
          <div className="card pl-palette">
            <b>Question Palette</b>
            <div className="dots">
              {qs.map((_, i) => (
                <button key={i} className={[pick[i] != null ? 'ans' : seen[i] ? 'skip' : '', mark[i] ? 'mk' : '', i === cur ? 'cur' : ''].join(' ')} onClick={() => go(i)}>{i + 1}</button>
              ))}
            </div>
            <div className="pl-legend">
              <span><i className="ans" />Answered {answered}</span>
              <span><i className="skip" />Visited, Unanswered</span>
              <span><i className="mk" />Review</span>
              <span><i />Not Visited</span>
            </div>
            <button className="btn" onClick={() => { if (confirm(`${answered}/${qs.length} questions answered। Submit করবে?`)) submit(); }}>Submit Quiz</button>
            <p className="note">Right +2 · Wrong −0.66 · Skip 0</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Result({ cfg, qs, pick, took, save, mut, setView, lang }) {
  const [filter, setFilter] = useState('all');
  const c = qs.filter((q, i) => pick[i] === q.a).length;
  const w = qs.filter((q, i) => pick[i] != null && pick[i] !== q.a).length;
  const sk = qs.length - c - w;
  const pct = exactPct(c, qs.length);
  const score = r2(2 * c - NEG * w), max = 2 * qs.length;
  const chPr = cfg.chId ? chProgress(save, cfg.chId) : null;
  const partPr = cfg.partId && PART[cfg.partId] ? rollup(PART[cfg.partId].chapters.map(([id]) => chProgress(save, id))) : null;
  const scopePr = chPr || partPr;
  const by = {};
  qs.forEach((q, i) => { const b = (by[q.c] ??= { n: 0, c: 0, w: 0 }); b.n++; if (pick[i] === q.a) b.c++; else if (pick[i] != null) b.w++; });
  const rows = Object.entries(by).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
  const wrongKeys = qs.filter((q, i) => pick[i] !== q.a).map(qk);
  const list = qs.map((q, i) => ({ q, i })).filter(({ q, i }) => filter === 'all' || (filter === 'wrong' ? pick[i] != null && pick[i] !== q.a : filter === 'skip' ? pick[i] == null : pick[i] === q.a));
  const ids = rows.length > 1 ? ['by', 'ans'] : ['ans'];
  const f = useFolds('polity-result', ids, (i) => ids[i] === 'ans');
  return (
    <>
      <div className="card pl-res">
        <div>
          <p className="kicker">{cfg.title}</p>
          <div className="score">{cfg.mode === 'exam' ? score : c}<small>/{cfg.mode === 'exam' ? max : qs.length}</small></div>
          <p className="note">
            <b>Quiz Score: {pct}% ({c}/{qs.length})</b> · {cfg.mode === 'exam' ? 'UPSC Marking (+2 / −0.66)' : 'Practice'} · Time {fmtT(took)}
          </p>
          {scopePr && (
            <div className="qprog end">
              <div className="qp-row">
                <span>{chPr ? 'Chapter Progress' : 'Section Progress'}</span>
                <b className={scopePr.done ? 'pass' : ''}>{scopePr.cleared}/{scopePr.total} · {scopePr.pctLabel}{scopePr.done ? ' ✓ Complete' : ''}</b>
              </div>
              <div className={'qp-bar' + (scopePr.done ? ' done' : '')}><i style={{ width: `${scopePr.bar}%` }} /></div>
            </div>
          )}
        </div>
        <div className="stats">
          <div><b>{c}</b><span>Correct</span></div>
          <div><b>{w}</b><span>Wrong</span></div>
          <div><b>{sk}</b><span>Skipped</span></div>
          <div><b>{pct}%</b><span>Quiz</span></div>
        </div>
      </div>
      <div className="row">
        <button className="btn ghost" onClick={() => setView(cfg.back)}>← Back</button>
        {wrongKeys.length > 0 && <button className="btn" onClick={() => setView({ v: 'quiz', cfg: { title: 'Retry Mistakes', keys: wrongKeys, mode: 'practice', chId: cfg.chId, partId: cfg.partId, back: cfg.back, id: Date.now() } })}>Retry Wrong ({wrongKeys.length})</button>}
        <span className="spacer" />
        {ids.length > 1 && <FoldAll f={f} />}
      </div>
      {rows.length > 1 && (
        <>
          <FoldHead open={f.isOpen('by')} onToggle={() => f.toggle('by')}>Chapter-wise Analysis <small>{rows.length}</small></FoldHead>
          {f.isOpen('by') && <div className="pl-tw"><table className="pl-table">
            <thead><tr><th>Chapter</th><th>Q</th><th>Right</th><th>Wrong</th><th>Accuracy</th></tr></thead>
            <tbody>{rows.map(([id, b]) => (
              <tr key={id}><td><button className="link" onClick={() => setView({ v: 'chap', id, tab: 'notes' })}>{CH[id]?.bn}</button></td><td>{b.n}</td><td>{b.c}</td><td>{b.w}</td><td className={b.c / b.n < 0.5 ? 'pl-badv' : ''}>{Math.round((b.c / b.n) * 100)}%</td></tr>
            ))}</tbody>
          </table></div>}
        </>
      )}
      <FoldHead open={f.isOpen('ans')} onToggle={() => f.toggle('ans')}>Answer Review <small>{qs.length}</small></FoldHead>
      {f.isOpen('ans') && (
        <>
          <div className="pl-filter">
            {[['all', 'All'], ['wrong', `Wrong (${w})`], ['skip', `Skipped (${sk})`], ['right', `Correct (${c})`]].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}
          </div>
          {list.map(({ q, i }) => <QReview key={i} q={q} n={i + 1} p={pick[i]} lang={lang} save={save} mut={mut} />)}
        </>
      )}
    </>
  );
}

function QReview({ q, n, p, lang, save, mut, open }) {
  const ok = p === q.a, B = save.book[qk(q)];
  const opts = lang === 'en' ? q.o : q.obn || q.o;
  return (
    <details className={'card review ' + (p == null ? '' : ok ? 'good' : 'bad')} open={open}>
      <summary><b>{n != null ? n + '. ' : ''}{p == null ? '— ' : ok ? '✓ ' : '✗ '}</b><span className="pl-sumq">{lang === 'en' ? q.q : q.qbn}</span></summary>
      <ol className="pl-ropts" type="A">
        {opts.map((o, i) => <li key={i} className={i === q.a ? 'right' : i === p ? 'wrong' : ''}>{o}</li>)}
      </ol>
      <p className="pl-ex">{q.ex}</p>
      <div className="row tight">
        <span className="tag">{CH[q.c]?.bn}</span>{q.pyq ? <span className="tag pl-pyq">UPSC {q.pyq}</span> : null}
        <span className="spacer" />
        <button className={'pl-book' + (B ? ' on' : '')} onClick={() => mut((x) => { if (x.book[qk(q)]) delete x.book[qk(q)]; else x.book[qk(q)] = 1; })}>
          <Star size={12} strokeWidth={2} fill={B ? 'currentColor' : 'none'} aria-hidden="true" /> {B ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>
    </details>
  );
}

// ---------------- Practice builder ----------------
function Practice({ save, startQuiz }) {
  const bank = useBank();
  const [sel, setSel] = useState(() => new Set(CHAPTERS.map((c) => c.id)));
  const [lv, setLv] = useState(new Set([1, 2, 3]));
  const [src, setSrc] = useState('all');
  const [n, setN] = useState(20);
  const [mode, setMode] = useState('practice');
  const pool = useMemo(() => (bank ? bank.list.filter((q) => sel.has(q.c) && lv.has(q.lvl) && (
    src === 'all' || (src === 'pyq' ? q.pyq : src === 'new' ? !save.ans[qk(q)] : src === 'wrong' ? save.ans[qk(q)] && !save.ans[qk(q)].last : save.book[qk(q)])
  )) : []), [bank, sel, lv, src, save.ans, save.book]);
  const tog = (set, setF, v) => { const s = new Set(set); s.has(v) ? s.delete(v) : s.add(v); setF(s); };
  const togPart = (p) => { const s = new Set(sel); const all = p.chapters.every(([id]) => s.has(id)); p.chapters.forEach(([id]) => (all ? s.delete(id) : s.add(id))); setSel(s); };
  const f = useFolds('polity-practice', PARTS.map((p) => p.id));
  if (!bank) return <Loading />;
  const cnt = (id) => bank.list.filter((q) => q.c === id).length;
  const go = () => startQuiz({ title: 'Custom Practice', keys: sample(pool, Math.min(n, pool.length)).map(qk), mode, time: mode === 'exam' ? Math.ceil(Math.min(n, pool.length) * 1.2) * 60 : 0, back: { v: 'practice' } });
  return (
    <>
      <h1 className="pl-h1"><Target size={18} strokeWidth={2} aria-hidden="true" /> Practice</h1>
      <div className="card pl-builder">
        <div className="pl-opt"><b>Source</b><div className="pl-filter">
          {[['all', 'All'], ['new', 'Unseen'], ['wrong', 'Previous Mistakes'], ['pyq', 'UPSC PYQ'], ['book', 'Bookmarked']].map(([v, l]) => <button key={v} className={src === v ? 'on' : ''} onClick={() => setSrc(v)}>{l}</button>)}
        </div></div>
        <div className="pl-opt"><b>Difficulty</b><div className="pl-filter">
          {[1, 2, 3].map((l) => <button key={l} className={lv.has(l) ? 'on' : ''} onClick={() => tog(lv, setLv, l)}>{LV[l]}</button>)}
        </div></div>
        <div className="pl-opt"><b>Questions</b><div className="pl-filter">
          {[10, 20, 30, 50, 100].map((v) => <button key={v} className={n === v ? 'on' : ''} onClick={() => setN(v)}>{v}</button>)}
        </div></div>
        <div className="pl-opt"><b>Mode</b><div className="pl-filter">
          <button className={mode === 'practice' ? 'on' : ''} onClick={() => setMode('practice')}>Practice (Instant Explanation)</button>
          <button className={mode === 'exam' ? 'on' : ''} onClick={() => setMode('exam')}>Exam (Timer + Negative)</button>
        </div></div>
        <div className="row">
          <span className="note">{pool.length} questions available</span><span className="spacer" />
          <button className="btn big" disabled={!pool.length} onClick={go}>Start ({Math.min(n, pool.length)}) →</button>
        </div>
      </div>
      <div className="row pl-selbar"><b>Select Chapters</b><span className="spacer" />
        <button className="link" onClick={() => setSel(new Set(CHAPTERS.map((c) => c.id)))}>All</button>
        <button className="link" onClick={() => setSel(new Set())}>None</button>
        <button className="link" onClick={() => setSel(new Set(CHAPTERS.filter((c) => chPassed(save, c.id)).map((c) => c.id)))}>100% Completed Only</button>
        <FoldAll f={f} />
      </div>
      <div className="pl-partsel">
        {PARTS.map((p) => {
          const open = f.isOpen(p.id);
          return (
            <div key={p.id} className="card" style={{ '--c': p.color }}>
              <div className="pl-ph">
                <label className="pl-chk"><input type="checkbox" checked={p.chapters.every(([id]) => sel.has(id))} onChange={() => togPart(p)} /> <b>{p.bn}</b></label>
                <button type="button" className="pl-ftog" aria-expanded={open} onClick={() => f.toggle(p.id)}><small>{p.chapters.filter(([id]) => sel.has(id)).length}/{p.chapters.length}</small><i aria-hidden="true">{open ? '−' : '＋'}</i></button>
              </div>
              {open && p.chapters.map(([id, bn]) => (
                <label key={id} className="pl-chk"><input type="checkbox" checked={sel.has(id)} onChange={() => tog(sel, setSel, id)} /> {bn} <small>{cnt(id)}</small></label>
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}

// ---------------- Mock tests ----------------
function Mock({ save, startQuiz }) {
  const bank = useBank();
  const f = useFolds('polity-mock', ['parts', 'hist']);
  if (!bank) return <Loading />;
  const L = bank.list;
  const mk = (title, pool, n, min) => startQuiz({ title, keys: sample(pool, n).map(qk), mode: 'exam', time: min * 60, back: { v: 'mock' } });
  const hard = L.filter((q) => q.lvl >= 2);
  return (
    <>
      <div className="row pl-titlebar">
        <h1 className="pl-h1"><Timer size={18} strokeWidth={2} aria-hidden="true" /> Mock Tests</h1>
        <span className="note">Right +2 · Wrong −0.66 · Fresh mix every time</span>
        <span className="spacer" />
        <FoldAll f={f} />
      </div>
      <div className="modes">
        <button className="card mode pl-big" onClick={() => mk('Full Mock Test', L, 100, 120)}><span className="mode-i"><Landmark size={20} strokeWidth={1.9} aria-hidden="true" /></span><b>Full Mock Test</b><small>100 Q · 120 min · Full syllabus</small></button>
        <button className="card mode" onClick={() => mk('Half Mock Test', L, 50, 60)}><span className="mode-i"><BookOpen size={20} strokeWidth={1.9} aria-hidden="true" /></span><b>Half Mock</b><small>50 Q · 60 min</small></button>
        <button className="card mode" onClick={() => mk('Quick Test', L, 25, 30)}><span className="mode-i"><Zap size={20} strokeWidth={1.9} aria-hidden="true" /></span><b>Quick Test</b><small>25 Q · 30 min</small></button>
        <button className="card mode" onClick={() => mk('Hard Mock Test', hard, 50, 70)}><span className="mode-i"><Flame size={20} strokeWidth={1.9} aria-hidden="true" /></span><b>Hard Mock</b><small>50 Medium/Hard Q · 70 min</small></button>
        <button className="card mode" onClick={() => mk('PYQ Mock Test', L.filter((q) => q.pyq), 50, 60)}><span className="mode-i"><ScrollText size={20} strokeWidth={1.9} aria-hidden="true" /></span><b>PYQ Mock</b><small>UPSC PYQ only · 50 Q</small></button>
      </div>
      <FoldHead open={f.isOpen('parts')} onToggle={() => f.toggle('parts')}>Part-wise Tests <small>{PARTS.length}</small></FoldHead>
      {f.isOpen('parts') && <div className="grid">
        {PARTS.map((p, i) => {
          const pool = L.filter((q) => CH[q.c]?.part === p.id);
          return (
            <button key={p.id} className="card chap" style={{ '--c': p.color }} disabled={!pool.length} onClick={() => mk(`Part ${i + 1}: ${p.bn}`, pool, 30, 36)}>
              <span className="chap-icon">{i + 1}</span>
              <span className="chap-name"><b>{p.bn}</b><small>30 Q · 36 min · {pool.length} available</small></span>
            </button>
          );
        })}
      </div>}
      <TestHistory tests={save.tests} open={f.isOpen('hist')} onToggle={() => f.toggle('hist')} />
    </>
  );
}

function TestHistory({ tests, open, onToggle }) {
  if (!tests.length) return null;
  return (
    <>
      <FoldHead open={open} onToggle={onToggle}>Past Test Results <small>{tests.length}</small></FoldHead>
      {open && <div className="pl-tw"><table className="pl-table">
        <thead><tr><th>Date</th><th>Test</th><th>Right / Wrong / Total</th><th>Score</th><th>Time</th></tr></thead>
        <tbody>{tests.map((t, i) => (
          <tr key={i}><td>{t.d}</td><td>{t.t}</td><td>{t.c} / {t.w} / {t.n}</td><td><b>{t.exam ? `${t.s}/${2 * t.n}` : `${t.c}/${t.n}`}</b></td><td>{fmtT(t.sec)}</td></tr>
        ))}</tbody>
      </table></div>}
    </>
  );
}

// ---------------- PYQ ----------------
function Pyq({ save, startQuiz }) {
  const bank = useBank();
  const f = useFolds('polity-pyq', ['years', 'chaps']);
  if (!bank) return <Loading />;
  const p = bank.list.filter((q) => q.pyq);
  const years = [...new Set(p.map((q) => q.pyq))].sort((a, b) => b - a);
  const byCh = CHAPTERS.map((c) => [c, p.filter((q) => q.c === c.id)]).filter(([, l]) => l.length);
  const done = (l) => l.filter((q) => save.ans[qk(q)]).length;
  return (
    <>
      {!p.length ? <><h1 className="pl-h1"><ScrollText size={18} strokeWidth={2} aria-hidden="true" /> UPSC PYQ</h1><p className="card">PYQ এখনও যোগ হয়নি।</p></> : (
        <>
          <div className="row pl-titlebar">
            <h1 className="pl-h1"><ScrollText size={18} strokeWidth={2} aria-hidden="true" /> UPSC PYQ</h1>
            <button className="btn big" onClick={() => startQuiz({ title: 'All PYQ', keys: shuffle(p).map(qk), mode: 'practice', back: { v: 'pyq' } })}>Practice All PYQ ({p.length})</button>
            <span className="spacer" />
            <FoldAll f={f} />
          </div>
          <FoldHead open={f.isOpen('years')} onToggle={() => f.toggle('years')}>Year-wise <small>{years.length}</small></FoldHead>
          {f.isOpen('years') && <div className="pl-years">
            {years.map((y) => {
              const l = p.filter((q) => q.pyq === y);
              return <button key={y} className="card" onClick={() => startQuiz({ title: `UPSC ${y} — Polity`, keys: l.map(qk), mode: 'practice', back: { v: 'pyq' } })}><b>{y}</b><small>{l.length} Q · {done(l)} done</small></button>;
            })}
          </div>}
          <FoldHead open={f.isOpen('chaps')} onToggle={() => f.toggle('chaps')}>Chapter-wise <small>{byCh.length}</small></FoldHead>
          {f.isOpen('chaps') && <div className="grid">
            {byCh.map(([c, l]) => (
              <button key={c.id} className="card chap" style={{ '--c': c.color }} onClick={() => startQuiz({ title: `${c.bn} — PYQ`, keys: l.map(qk), mode: 'practice', back: { v: 'pyq' } })}>
                <span className="chap-icon">{l.length}</span><span className="chap-name"><b>{c.bn}</b><small>{done(l)}/{l.length} done</small></span>
              </button>
            ))}
          </div>}
        </>
      )}
    </>
  );
}

// ---------------- Search ----------------
const KIND = { a: 'Article', k: 'Case', f: 'Fact', t: 'Trap' };
function Search({ openCh, setView }) {
  const [idx, err] = useData('search');
  const [q, setQ] = useState('');
  const res = useMemo(() => {
    if (!idx || q.trim().length < 2) return [];
    const s = q.trim().toLowerCase();
    const art = /^(art\.?\s*|article\s*|অনুচ্ছেদ\s*)?(\d+[a-z]*)$/i.exec(s);
    if (art) {
      const n = art[2].toUpperCase(), re = new RegExp(`(art\\.?|article|articles|অনুচ্ছেদ)\\s*${n}(?![0-9A-Z])`, 'i');
      return idx.filter((r) => re.test(r[2])).sort((a, b) => (b[1] === 'a') - (a[1] === 'a')).slice(0, 200);
    }
    const toks = s.split(/\s+/);
    return idx.filter((r) => { const t = r[2].toLowerCase(); return toks.every((k) => t.includes(k)); }).slice(0, 200);
  }, [idx, q]);
  const groups = useMemo(() => { const g = {}; res.forEach((r) => (g[r[0]] ??= []).push(r)); return Object.entries(g); }, [res]);
  return (
    <>
      <h1 className="pl-h1"><SearchIcon size={18} strokeWidth={2} aria-hidden="true" /> Search</h1>
      <div className="notes-bar pl-search"><input autoFocus placeholder="যেমন: 21, 356, Money Bill, writ, অর্থ কমিশন, Kesavananda…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!idx ? <Loading err={err} /> : q.trim().length < 2 ? (
        <div className="pl-sugg">{['14', '19', '21', '32', '44', '72', '110', '123', '226', '262', '280', '312', '356', '368', 'Money Bill', 'Habeas Corpus', 'Quorum', 'Ordinance', 'Joint sitting', 'Basic Structure'].map((x) => <button key={x} className="tag" onClick={() => setQ(x)}>{x}</button>)}</div>
      ) : !res.length ? <p className="card note">কিছু পাওয়া যায়নি। অন্য keyword (English বা বাংলা) দিয়ে চেষ্টা করো।</p> : (
        <>
          <p className="note">{res.length}{res.length === 200 ? '+' : ''} results · {groups.length} chapters</p>
          {groups.map(([c, rs]) => (
            <div key={c} className="card pl-sres" style={{ '--c': CH[c]?.color }}>
              <button className="pl-sresh" onClick={() => openCh(c)}><em>{CH[c]?.no}</em>{CH[c]?.bn} →</button>
              {rs.map((r, i) => (
                <button key={i} className="pl-srow" onClick={() => r[1][0] === 's' ? setView({ v: 'chap', id: c, tab: 'notes', sec: +r[1].slice(1) }) : setView({ v: 'chap', id: c, tab: { a: 'articles', k: 'cases', f: 'revise', t: 'revise' }[r[1]] })}>
                  <small>{KIND[r[1]] || 'Notes'}</small><span>{r[2]}</span>
                </button>
              ))}
            </div>
          ))}
        </>
      )}
    </>
  );
}

// ---------------- Review ----------------
function Review({ save, mut, startQuiz }) {
  const bank = useBank();
  const [tab, setTab] = useState('wrong');
  if (!bank) return <Loading />;
  const wrong = bank.list.filter((q) => save.ans[qk(q)] && !save.ans[qk(q)].last);
  const book = bank.list.filter((q) => save.book[qk(q)]);
  const list = tab === 'wrong' ? wrong : book;
  return (
    <>
      <h1 className="pl-h1"><Bookmark size={18} strokeWidth={2} aria-hidden="true" /> Mistakes &amp; Bookmarks</h1>
      <div className="pl-filter">
        <button className={tab === 'wrong' ? 'on' : ''} onClick={() => setTab('wrong')}>Mistakes ({wrong.length})</button>
        <button className={tab === 'book' ? 'on' : ''} onClick={() => setTab('book')}>Bookmarked ({book.length})</button>
      </div>
      {!list.length ? <p className="card note">{tab === 'wrong' ? 'কোনো ভুল প্রশ্ন নেই — দারুণ! Quiz দিলে ভুলগুলো এখানে জমা হবে।' : 'Question-এর পাশে Star icon-এ tap করলে এখানে save হবে।'}</p> : (
        <>
          <div className="row"><button className="btn" onClick={() => startQuiz({ title: tab === 'wrong' ? 'Retry Mistakes' : 'Bookmarked Questions', keys: shuffle(list).map(qk), mode: 'practice', back: { v: 'review' } })}>Practice All ({list.length})</button></div>
          {list.map((q) => <QReview key={qk(q)} q={q} p={null} lang="bn" save={save} mut={mut} />)}
        </>
      )}
    </>
  );
}

// ---------------- Study plan ----------------
function Plan({ save, mut, openCh, startQuiz }) {
  const [meta] = useData('meta');
  const days = save.plan;
  const plan = useMemo(() => {
    const W = Object.fromEntries((meta || []).map((m) => [m.id, m.secs * 2 + m.n / 3]));
    const ws = CHAPTERS.map((c) => W[c.id] || 6);
    const studyDays = days - Math.floor(days / 7); // every 7th day = revision + mock
    const per = ws.reduce((a, b) => a + b, 0) / studyDays;
    const out = []; let cur = [], acc = 0, k = 0;
    CHAPTERS.forEach((c, i) => {
      cur.push(c); acc += ws[i];
      if (acc >= per * 0.9 || i === CHAPTERS.length - 1) { out.push({ chs: cur }); cur = []; acc = 0; k++; if (out.length % 7 === 6) out.push({ rev: true }); }
    });
    while (out.length < days) out.push({ rev: true });
    return out.slice(0, Math.max(days, out.length));
  }, [meta, days]);
  const doneDay = (d) => d.chs?.every((c) => chPassed(save, c.id));
  const firstOpen = plan.findIndex((d) => d.chs && !doneDay(d));
  // Days are grouped by week; each week folds. The week holding today's reading opens by default.
  const weeks = Array.from({ length: Math.ceil(plan.length / 7) }, (_, w) => 'w' + w);
  const nowW = firstOpen >= 0 ? 'w' + Math.floor(firstOpen / 7) : null;
  const f = useFolds('polity-plan', weeks, () => false);
  const [shutNow, setShutNow] = useState(false);
  const isOpen = (w) => f.isOpen(w) || (w === nowW && !shutNow);
  const toggle = (w) => { if (isOpen(w)) { if (w === nowW) setShutNow(true); if (f.isOpen(w)) f.toggle(w); } else f.toggle(w); };
  const fa = { ...f, allOpen: weeks.every(isOpen), setAll: (v) => { if (!v) setShutNow(true); f.setAll(v); } };
  return (
    <>
      <div className="row pl-titlebar">
        <h1 className="pl-h1"><CalendarDays size={18} strokeWidth={2} aria-hidden="true" /> Study Plan</h1>
        <div className="pl-filter">{[30, 45, 60].map((n) => <button key={n} className={days === n ? 'on' : ''} onClick={() => mut((x) => { x.plan = n; })}>{n} Days</button>)}</div>
        <span className="spacer" />
        <FoldAll f={fa} />
      </div>
      <p className="note">Daily flow: Notes → Revision → Flashcards → Quiz Contest (100% clear) · Every 7th day Revision + Mock Test।</p>
      {weeks.map((w, wi) => {
        const ds = plan.slice(wi * 7, wi * 7 + 7);
        const chs = ds.flatMap((d) => d.chs || []);
        return (
          <section key={w}>
            <FoldHead open={isOpen(w)} onToggle={() => toggle(w)}>Week {wi + 1} <small>Day {wi * 7 + 1}–{wi * 7 + ds.length} · {chs.filter((c) => chPassed(save, c.id)).length}/{chs.length} Done{w === nowW ? ' · Current' : ''}</small></FoldHead>
            {isOpen(w) && (
              <div className="pl-plan">
                {ds.map((d, k) => {
                  const i = wi * 7 + k;
                  return (
                    <div key={i} className={'card pl-day' + (d.rev ? ' rev' : '') + (doneDay(d) ? ' done' : '') + (i === firstOpen ? ' now' : '')}>
                      <b>Day {i + 1}{i === firstOpen ? ' · Today' : ''}</b>
                      {d.rev ? (
                        <><span><Repeat size={13} strokeWidth={2} aria-hidden="true" /> Revision + Mock Test</span><button className="link" onClick={() => startQuiz({ mode: 'exam', back: { v: 'plan' }, ...reviseCfg(plan, i) })}>Take Test →</button></>
                      ) : d.chs.map((c) => (
                        <button key={c.id} className="pl-dayc" onClick={() => openCh(c.id)}>{chPassed(save, c.id) ? '✓' : '○'} {c.no}. {c.bn}</button>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
// Revision test on a plan's revision day: chapters covered so far are encoded as a filter the Quiz resolves.
function reviseCfg(plan, i) {
  const ids = new Set(plan.slice(0, i).flatMap((d) => (d.chs || []).map((c) => c.id)));
  return { title: `Revision Test (${ids.size} Chapters)`, pickFrom: [...ids], n: 30, time: 36 * 60 };
}
