'use client';
import SideDock, { BurgerButton, DrawerCloseButton, useMobileDrawer } from './SideDock';
import { useFolds, FoldAll, FoldHead } from './Fold';
import { BadgeIcon, ChapterIcon, TabIcon, UnitIcon } from './StudyIcons';
import {
  AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Brain, Calculator, Check,
  Dices, Flame, Heart, Home as HomeIcon, Lightbulb, Printer, Puzzle, ShieldAlert,
  Star, Swords, Target, Timer, Trophy, Zap,
} from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { pick } from '../lib/util';
import { exactPct, fmtPct, barPct, rollup } from '../lib/progress';
import { keep, onProgress } from '../lib/keep';

// Shared shell for generator-based subjects (Math, Reasoning).
// cfg: { key, sections, units, name: [title, sub], title, sub, dock, cls }
const Cfg = createContext(null);
const blank = { xp: 0, day: '', streak: 0, stats: {}, best: {}, qclear: {}, read: {}, flags: {}, games: {} };
const dstr = (d) => d.toLocaleDateString('en-CA');
const today = () => dstr(new Date());
const yesterday = () => dstr(new Date(Date.now() - 864e5));
const LVL = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

const mastered = (s) => !!s && s.c >= 5 && s.c / (s.c + s.w) >= 0.7;
const typeCleared = (save, cid, tid) => save.qclear?.[cid]?.[tid] === 1;
function chProgress(save, ch) {
  const total = ch.types.length;
  const cleared = ch.types.filter((t) => typeCleared(save, ch.id, t.id)).length;
  return {
    cleared,
    total,
    pct: exactPct(cleared, total),
    pctLabel: fmtPct(cleared, total),
    bar: barPct(cleared, total),
    done: total > 0 && cleared >= total,
  };
}
const chPassed = (save, ch) => chProgress(save, ch).done;
const totals = (save) => {
  let c = 0, w = 0;
  for (const a of Object.values(save.stats)) for (const s of Object.values(a)) { c += s.c; w += s.w; }
  return { c, w };
};
const liveStreak = (s) => (s.day === today() || s.day === yesterday() ? s.streak : 0);

const makeBadges = (CHAPTERS) => [
  { id: 'first', n: 'First Correct Answer', t: (s) => totals(s).c >= 1 },
  { id: 'combo', n: '5 Correct Streak', t: (s) => !!s.flags.combo5 },
  { id: 'c50', n: '50 Correct Answers', t: (s) => totals(s).c >= 50 },
  { id: 'c200', n: '200 Correct Answers', t: (s) => totals(s).c >= 200 },
  { id: 'perfect', n: 'Quiz-এ 100% Score', t: (s) => !!s.flags.perfect },
  { id: 'streak3', n: '3 Day Streak', t: (s) => s.streak >= 3 },
  { id: 'boss', n: 'First Boss Win', t: (s) => !!s.flags.boss },
  { id: 'master', n: 'Chapter 100% Complete', t: (s) => CHAPTERS.some((ch) => chPassed(s, ch)) },
];

// Mutates a draft of the save: one answered question.
function record(n, cid, tid, ok, xp) {
  const st = ((n.stats[cid] ??= {})[tid] ??= { c: 0, w: 0 });
  ok ? st.c++ : st.w++;
  n.xp += xp;
  if (ok && n.day !== today()) {
    n.streak = n.day === yesterday() ? n.streak + 1 : 1;
    n.day = today();
  }
}

function examStats(save, chapters) {
  const r = rollup(chapters.map((ch) => chProgress(save, ch)));
  return { ...r, streak: liveStreak(save) };
}

export default function StudyApp({ cfg }) {
  const KEY = cfg.key, SECTIONS = cfg.sections;
  const UNITS = cfg.units || [{ id: 'all', bn: cfg.title, en: cfg.name[1], secs: SECTIONS.map((_, i) => i) }];
  const [ctx] = useState(() => {
    const CHAPTERS = SECTIONS.flatMap((s) => s.chapters);
    return { KEY: cfg.dock || KEY, cfg, CHAPTERS, SECTIONS, UNITS, BADGES: makeBadges(CHAPTERS) };
  });
  const { CHAPTERS, BADGES } = ctx;
  const f = useFolds(cfg.dock || KEY, [...SECTIONS.map((s) => s.bn), ...UNITS.map((u) => 'u:' + u.id)], (i) => i === 0 || i >= SECTIONS.length);
  const { mobOpen, setMobOpen, closeMob, toggleBurger } = useMobileDrawer();
  const [save, setSave] = useState(blank);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState({ v: 'home' });
  const lang = 'en';
  const [toast, setToast] = useState(null);
  const prevBadges = useRef(null);

  useEffect(() => {
    const read = () => {
      try {
        const s = JSON.parse(localStorage.getItem(KEY));
        if (s) setSave({ ...blank, ...s, qclear: s.qclear || {} });
      } catch {}
    };
    read();
    setReady(true);
    return onProgress(read);
  }, []);

  useEffect(() => {
    if (!ready) return;
    keep(KEY, save);
    const now = BADGES.filter((b) => b.t(save)).map((b) => b.id);
    if (prevBadges.current) {
      const fresh = BADGES.find((b) => now.includes(b.id) && !prevBadges.current.includes(b.id));
      if (fresh) setToast(fresh);
    }
    prevBadges.current = now;
  }, [save, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const mut = (fn) => setSave((s) => { const n = structuredClone(s); fn(n); return n; });
  const goHome = () => { setView({ v: 'home' }); closeMob(); window.scrollTo(0, 0); };
  const go = (id, tab = 'learn', type) => { setView({ v: 'chap', id, tab, type }); closeMob(); window.scrollTo(0, 0); };
  const goSecQuiz = (sec) => { setView({ v: 'secquiz', sec }); closeMob(); window.scrollTo(0, 0); };
  const ch = view.v === 'chap' ? CHAPTERS.find((c) => c.id === view.id) : null;
  const ov = examStats(save, CHAPTERS);
  const BrandIcon = cfg.dock === 'rsn' ? Brain : Calculator;

  const topTitle = ch ? ch.bn : view.v === 'secquiz' ? `${view.sec.bn} — Section Quiz` : cfg.title;
  const topSub = ch ? ch.en : view.v === 'secquiz' ? 'Mixed Exam across all chapters' : cfg.name[1];

  return (
    <Cfg.Provider value={ctx}>
    <div className={'shell study' + (cfg.cls ? ' ' + cfg.cls : '') + (mobOpen ? ' nav-open' : '')}>
      <aside className="side">
        <div className="shead">
          <button type="button" className="logo" onClick={goHome}>
            <span className="logo-mark"><BrandIcon size={17} strokeWidth={2} aria-hidden="true" /></span>
            <span className="logo-tx"><b>{cfg.name[0]}</b><small>{cfg.name[1]}</small></span>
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
          <button type="button" className={view.v === 'home' ? 'on' : ''} onClick={goHome}>
            <em><HomeIcon size={14} strokeWidth={1.9} aria-hidden="true" /></em>
            <span className="ntx">Home</span>
          </button>
          {UNITS.map((u) => {
            const uSecs = u.secs.map((idx) => SECTIONS[idx]).filter(Boolean);
            const uChs = uSecs.flatMap((s) => s.chapters);
            const uRoll = rollup(uChs.map((c) => chProgress(save, c)));
            const uKey = 'u:' + u.id;
            const uOpen = f.isOpen(uKey) || uChs.some((c) => c.id === ch?.id);
            return (
              <div key={u.id} className="nav-unit">
                <button type="button" className="unit-btn" aria-expanded={uOpen} title={`${uRoll.cleared}/${uRoll.total} Cleared · ${uRoll.doneCh}/${uRoll.totalCh} Chapters 100%`} onClick={() => f.toggle(uKey)}>
                  <span className="uic"><UnitIcon id={u.id} size={13} /></span>
                  <span className="utx">{u.bn}</span>
                  <small>{uRoll.pctLabel}</small>
                  <i aria-hidden="true">{uOpen ? '−' : '＋'}</i>
                </button>
                {uOpen && uSecs.map((s) => {
                  const sRoll = rollup(s.chapters.map((c) => chProgress(save, c)));
                  const sOpen = f.isOpen(s.bn) || s.chapters.some((c) => c.id === ch?.id);
                  return (
                    <div key={s.bn} className="nav-grp">
                      <h5>
                        <button type="button" className="fold-t" aria-expanded={sOpen} title={`${sRoll.cleared}/${sRoll.total} Cleared · ${sRoll.doneCh}/${sRoll.totalCh} Chapters 100%`} onClick={() => f.toggle(s.bn)}>
                          <span>{s.bn}</span>
                          <small>{sRoll.pctLabel}</small>
                          <i aria-hidden="true">{sOpen ? '−' : '＋'}</i>
                        </button>
                      </h5>
                      {sOpen && <div className="nav-links">
                        {s.chapters.map((c) => {
                          const pr = chProgress(save, c);
                          return (
                            <button key={c.id} type="button" className={ch?.id === c.id ? 'on' : ''} title={`${pr.cleared}/${pr.total} Question Types Cleared`} onClick={() => go(c.id)}>
                              <em style={{ color: ch?.id === c.id ? 'currentColor' : (pr.done ? '#34d399' : undefined) }}>
                                <ChapterIcon id={c.id} subject={cfg.dock} size={13} />
                              </em>
                              <span className="ntx">{c.bn}</span>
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
          <button type="button" className="link" onClick={() => { if (confirm('সব Quiz Progress ও Score reset করবে? এটা undo করা যাবে না।')) setSave(blank); }}>Progress Reset করো</button>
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
            <button type="button" className="dn-topbtn" onClick={goHome}>
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" /> Home
            </button>
          )}
        </header>

        <main className="main">
          {!ready ? null : ch ? (
            <Chapter key={ch.id} ch={ch} view={view} setView={setView} save={save} mut={mut} lang={lang} />
          ) : view.v === 'secquiz' ? (
            <SectionQuizView sec={view.sec} save={save} mut={mut} lang={lang} />
          ) : (
            <Home save={save} go={go} goSecQuiz={goSecQuiz} ov={ov} f={f} />
          )}
        </main>
      </div>

      {toast && (
        <div className="toast">
          <span className="toast-ic"><BadgeIcon id={toast.id} size={18} /></span>
          <div><small>New Badge!</small><b>{toast.n}</b></div>
        </div>
      )}
    </div>
    </Cfg.Provider>
  );
}

function SectionQuizView({ sec, save, mut, lang }) {
  const sRoll = rollup(sec.chapters.map((c) => chProgress(save, c)));
  const virtualCh = {
    id: 'sec:' + sec.bn,
    bn: sec.bn + ' — Section Quiz',
    en: 'Mixed Quiz Contest',
    color: 'var(--accent)',
    types: sec.chapters.flatMap((c) => c.types.map((t) => ({ ...t, _cid: c.id }))),
  };
  return (
    <div>
      <div className="chbar">
        <header className="chead">
          <span className="chap-icon"><Timer size={17} strokeWidth={2} aria-hidden="true" /></span>
          <div>
            <h1>{sec.bn} — Section Quiz</h1>
            <p>{sec.chapters.length} Chapters · {sRoll.cleared}/{sRoll.total} Cleared ({sRoll.pctLabel}) · প্রতিটি সঠিক উত্তর মূল Chapter-এ যোগ হবে</p>
          </div>
        </header>
      </div>
      <Quiz key={virtualCh.id} ch={virtualCh} save={save} mut={mut} lang={lang} isSec secChapters={sec.chapters} />
    </div>
  );
}

function Home({ save, go, goSecQuiz, ov, f }) {
  const { cfg, CHAPTERS, SECTIONS, UNITS } = useContext(Cfg);
  const next = CHAPTERS.find((c) => !chPassed(save, c)) || CHAPTERS[0];
  return (
    <>
      <section className="hero">
        <div className="hero-t">
          <h1>{cfg.title}</h1>
          <p>{cfg.sub}</p>
        </div>
        <div className="hero-r">
          <div className="stats">
            <div><b>{ov.pctLabel}</b><span>Progress</span></div>
            <div><b>{ov.doneCh}/{ov.totalCh}</b><span>Chapters</span></div>
            <div><b>{ov.cleared}/{ov.total}</b><span>Cleared</span></div>
            <div><b>{ov.streak}d</b><span>Streak</span></div>
          </div>
          <button type="button" className="btn cta" onClick={() => go(next.id, 'learn')}>
            <span>{ov.cleared ? 'Continue' : 'শুরু করো'}: {next.bn}</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <FoldAll f={f} />
        </div>
      </section>

      {UNITS.map((u) => {
        const uSecs = u.secs.map((idx) => SECTIONS[idx]).filter(Boolean);
        const uChs = uSecs.flatMap((s) => s.chapters);
        const uRoll = rollup(uChs.map((c) => chProgress(save, c)));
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

            {uSecs.map((s) => {
              const sRoll = rollup(s.chapters.map((c) => chProgress(save, c)));
              return (
                <section key={s.bn} className="dn-sec">
                  <FoldHead open={f.isOpen(s.bn)} onToggle={() => f.toggle(s.bn)}
                    extra={
                      <button type="button" className="sec-qz" onClick={() => goSecQuiz(s)} title="এই Section-এর সব Chapter মিলিয়ে Quiz">
                        Section Quiz <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
                      </button>
                    }>
                    <span className="ft-title">{s.bn}</span>
                    <small>{sRoll.cleared}/{sRoll.total} ({sRoll.pctLabel}) · {sRoll.doneCh}/{sRoll.totalCh} Ch</small>
                  </FoldHead>
                  {f.isOpen(s.bn) && <div className="grid">
                    {s.chapters.map((c) => {
                      const pr = chProgress(save, c);
                      return (
                        <div key={c.id} className={'card chap' + (pr.done ? ' done' : '')} style={{ '--c': c.color }}
                          role="button" tabIndex={0}
                          onClick={() => go(c.id, 'learn')}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(c.id, 'learn'); } }}>
                          <span className="chap-icon">
                            {pr.done ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <ChapterIcon id={c.id} subject={cfg.dock} size={15} />}
                          </span>
                          <span className="chap-name"><b>{c.bn}</b><small>{c.en} · {pr.cleared}/{pr.total}</small></span>
                          <span className="chap-meta">
                            <span className="bar"><i style={{ width: `${pr.bar}%` }} /></span>
                            <small className={pr.done ? 'pass' : ''}>{pr.pctLabel}</small>
                            <button type="button" className="tile-qz" onClick={(e) => { e.stopPropagation(); go(c.id, 'quiz'); }}>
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
    </>
  );
}

const ALL_TABS = [['learn', 'Study'], ['notes', 'Notes'], ['sheet', 'Formula'], ['practice', 'Practice'], ['games', 'Games'], ['quiz', 'Quiz'], ['calc', 'Calculator']];

function Chapter({ ch, view, setView, save, mut, lang }) {
  const { cfg } = useContext(Cfg);
  const pr = chProgress(save, ch);
  const TABS = ALL_TABS.filter(([k]) => (k !== 'calc' || ch.calcs?.length) && (k !== 'sheet' || ch.lessons.some((L) => L.formula || L.table)));
  return (
    <div style={{ '--c': ch.color }}>
      <div className="chbar">
        <header className="chead">
          <span className="chap-icon">
            {pr.done ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : <ChapterIcon id={ch.id} subject={cfg.dock} size={17} />}
          </span>
          <div>
            <h1>{ch.bn}</h1>
            <p>{ch.en} · {pr.done ? `100% Complete ✓ (${pr.cleared}/${pr.total})` : `${pr.cleared}/${pr.total} Question Types Cleared (${pr.pctLabel})`}</p>
          </div>
        </header>
        <div className="tabs">
          {TABS.map(([k, l]) => (
            <button key={k} type="button" className={view.tab === k ? 'on' : ''} onClick={() => setView({ ...view, tab: k, type: undefined })}>
              <TabIcon id={k} size={13} /> {l}
            </button>
          ))}
        </div>
      </div>
      {view.tab === 'learn' && <Learn ch={ch} save={save} mut={mut} lang={lang} toPractice={() => setView({ ...view, tab: 'practice' })} />}
      {view.tab === 'notes' && <Notes ch={ch} practice={(type) => { setView({ ...view, tab: 'practice', type }); window.scrollTo(0, 0); }} />}
      {view.tab === 'practice' && <Practice key={view.type || 'mix'} ch={ch} save={save} mut={mut} lang={lang} start={view.type} />}
      {view.tab === 'games' && <Games ch={ch} save={save} mut={mut} lang={lang} />}
      {view.tab === 'quiz' && <Quiz ch={ch} save={save} mut={mut} lang={lang} />}
      {view.tab === 'sheet' && <Sheet ch={ch} />}
      {view.tab === 'calc' && <Calc ch={ch} />}
    </div>
  );
}

function Steps({ steps, upto = steps.length }) {
  return (
    <ol className="steps">
      {steps.slice(0, upto).map((s, i) => <li key={i} style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>{s}</li>)}
    </ol>
  );
}

// Full child-friendly walkthrough (q.explain) when the chapter provides one; the short steps stay one tap away.
function Solution({ q }) {
  if (!q.explain?.length) return <Steps steps={q.steps} />;
  return (
    <>
      <div className="explain"><b><BookOpen size={13} strokeWidth={2} aria-hidden="true" /> Step-by-Step Solution</b>{q.explain.map((l, i) => <p key={i}>{l}</p>)}</div>
      <details className="short"><summary>Short Steps</summary><Steps steps={q.steps} /></details>
    </>
  );
}

const LLV = { 1: 'Basic', 2: 'Core', 3: 'Advanced' };
const exsOf = (L) => L.exs || (L.ex ? [L.ex] : []);

function Example({ ex, n, onDone }) {
  const [shown, setShown] = useState(0);
  const more = () => {
    const k = shown + 1;
    setShown(k);
    if (k >= ex.steps.length) onDone();
  };
  return (
    <div className="example">
      <small>Example {n}</small>
      <p>{ex.q}</p>
      {ex.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: ex.fig }} />}
      <Steps steps={ex.steps} upto={shown} />
      {shown < ex.steps.length
        ? <div className="row tight"><button className="btn" onClick={more}>{shown ? 'Next Step' : 'Step দেখাও'}</button>{shown === 0 && <button className="link" onClick={() => { setShown(ex.steps.length); onDone(); }}>Full Solution</button>}</div>
        : <p className="ok-line">✓</p>}
    </div>
  );
}

function Learn({ ch, save, mut, lang, toPractice }) {
  const { KEY } = useContext(Cfg);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(new Set());
  const L = ch.lessons[i], read = save.read[ch.id] || [], exs = exsOf(L);
  const open = (k) => { setI(k); setDone(new Set()); window.scrollTo(0, 0); };
  const finish = (k) => {
    const nd = new Set(done).add(k);
    setDone(nd);
    if (nd.size >= exs.length && !read.includes(i)) mut((d) => { (d.read[ch.id] ??= []).push(i); d.xp += 20; });
  };
  const drill = (L.drill || []).filter((id) => ch.types.some((t) => t.id === id));
  const pool = drill.length ? drill : ch.types.filter((t) => t.lvl === (L.lvl || 1)).map((t) => t.id);
  // Lesson parts fold with ＋/−. All start open: the explanation is the teaching, it must be seen.
  const f = useFolds(KEY + ':learn', ['points', 'explain', 'ex'], () => true);
  return (
    <>
      <div className="map-bar">
        <div className="map" role="list">
          {ch.lessons.map((l, k) => (
            <button key={k} role="listitem" title={l.t} className={'node l' + (l.lvl || 1) + (k === i ? ' on' : '') + (read.includes(k) ? ' done' : '')} onClick={() => open(k)}>
              {read.includes(k) ? '✓' : k + 1}
            </button>
          ))}
        </div>
        <FoldAll f={f} />
      </div>
      <div className="split">
        <article className="card lesson" key={i}>
          <div className="lhead"><h2>{L.t}</h2>{L.lvl && <span className={'tag l' + L.lvl}>{LLV[L.lvl]}</span>}<small>{i + 1}/{ch.lessons.length}</small></div>
          <FoldHead open={f.isOpen('points')} onToggle={() => f.toggle('points')}>Key Points<small>{L.points.length}</small></FoldHead>
          {f.isOpen('points') && <>
            <ul>{L.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
            {L.fig && <div className="fig" dangerouslySetInnerHTML={{ __html: L.fig }} />}
            {L.formula && <div className="formulas">{L.formula.map((x, k) => <code key={k}>{x}</code>)}</div>}
            {L.table && <div className="ftable">{L.table.map(([a, b]) => <div key={a}><code>{a}</code><span>{b}</span></div>)}</div>}
          </>}
          {L.explain && <>
            <FoldHead open={f.isOpen('explain')} onToggle={() => f.toggle('explain')}>Concept Explanation</FoldHead>
            {f.isOpen('explain') && <div className="explain lx">{L.explain.map((p, k) => <p key={k}>{p}</p>)}</div>}
          </>}
          {exs.length > 0 && <FoldHead open={f.isOpen('ex')} onToggle={() => f.toggle('ex')}>Examples<small>{exs.length}</small></FoldHead>}
          {/* Examples stay mounted when folded so their progress (and the read/XP credit) is kept. */}
          <div hidden={!f.isOpen('ex')}>
            {exs.map((ex, k) => <Example key={k} ex={ex} n={k + 1} onDone={() => finish(k)} />)}
          </div>
          <div className="row">
            {i > 0 && <button className="btn ghost" onClick={() => open(i - 1)}>← Previous</button>}
            {i < ch.lessons.length - 1
              ? <button className="btn ghost" onClick={() => open(i + 1)}>Next Lesson →</button>
              : <button className="btn" onClick={toPractice}>Practice →</button>}
          </div>
        </article>
        <TryPanel key={ch.id + i} ch={ch} pool={pool} mut={mut} lang={lang} />
      </div>
    </>
  );
}

const genFrom = (ch, ids) => {
  const ty = ch.types.find((t) => t.id === pick(ids)) || pick(ch.types);
  return { ...ty.gen(), tid: ty.id, lvl: ty.lvl, name: ty.bn };
};

function TryPanel({ ch, pool, mut, lang }) {
  const [q, setQ] = useState(() => genFrom(ch, pool));
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ c: 0, n: 0 });
  const answer = (o) => {
    if (picked != null) return;
    const ok = o === q.ans;
    setPicked(o);
    setScore((s) => ({ c: s.c + (ok ? 1 : 0), n: s.n + 1 }));
    mut((d) => record(d, ch.id, q.tid, ok, ok ? 5 * q.lvl : 0));
  };
  const next = () => { setQ(genFrom(ch, pool)); setPicked(null); };
  const ok = picked === q.ans;
  return (
    <aside className="card try">
      <div className="qhead">
        <b className="try-t"><Target size={14} strokeWidth={2} aria-hidden="true" /> Quick Try</b>
        <span className="spacer" />
        <span className="tag">{score.c}/{score.n}</span>
      </div>
      <p className="qtext small">{q[lang]}</p>
      {q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: q.fig }} />}
      <div className="opts one">
        {q.opts.map((o) => {
          const cls = picked == null ? '' : o === q.ans ? ' right' : picked === o ? ' wrong' : ' dim';
          return <button key={o} className={'opt' + cls} disabled={picked != null} onClick={() => answer(o)}>{o}</button>;
        })}
      </div>
      {picked != null && (
        <div className={'result ' + (ok ? 'good' : 'bad')}>
          <div className="rhead"><b>{ok ? `সঠিক · +${5 * q.lvl} XP` : 'ভুল'}</b><button className="btn" onClick={next}>Next →</button></div>
          <Solution q={q} />
          {q.trick && <div className="trick"><b><Zap size={12} strokeWidth={2} aria-hidden="true" /> Shortcut</b>{q.trick}</div>}
        </div>
      )}
    </aside>
  );
}

function Sheet({ ch }) {
  const { KEY } = useContext(Cfg);
  const Ls = ch.lessons.filter((L) => L.formula || L.table);
  const f = useFolds(KEY + ':sheet:' + ch.id, Ls.map((_, k) => 's' + k), () => true);
  return (
    <div className="card lesson sheet">
      {Ls.length > 1 && <div className="fold-bar"><FoldAll f={f} /></div>}
      {Ls.map((L, k) => (
        <section key={k}>
          <FoldHead open={f.isOpen('s' + k)} onToggle={() => f.toggle('s' + k)}>{L.t}</FoldHead>
          {f.isOpen('s' + k) && <>
            {L.formula && <div className="formulas">{L.formula.map((x, j) => <code key={j}>{x}</code>)}</div>}
            {L.table && <div className="ftable">{L.table.map(([a, b]) => <div key={a}><code>{a}</code><span>{b}</span></div>)}</div>}
          </>}
        </section>
      ))}
    </div>
  );
}

function Question({ q, lang, picked, onPick, reveal }) {
  return (
    <>
      <p className="qtext">{q[lang]}</p>
      {q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: q.fig }} />}
      <div className="opts">
        {q.opts.map((o, k) => {
          const cls = !reveal ? (picked === o ? ' sel' : '') : o === q.ans ? ' right' : picked === o ? ' wrong' : ' dim';
          return (
            <button key={o} className={'opt' + cls} disabled={reveal} onClick={() => onPick(o)}>
              <kbd>{k + 1}</kbd>{o}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Practice({ ch, save, mut, lang, start }) {
  const { KEY } = useContext(Cfg);
  const f = useFolds(KEY + ':practice', ['l1', 'l2', 'l3'], () => true);
  const [tid, setTid] = useState(start || 'mix');
  const [q, setQ] = useState(null);
  const [picked, setPicked] = useState(null);
  const [hint, setHint] = useState(false);
  const [combo, setCombo] = useState(0);
  const [gain, setGain] = useState(0);
  const stats = save.stats[ch.id] || {};

  const next = (t = tid) => {
    const ty = t === 'mix' ? pick(ch.types) : ch.types.find((x) => x.id === t);
    setQ({ ...ty.gen(), tid: ty.id, lvl: ty.lvl, name: ty.bn });
    setPicked(null);
    setHint(false);
  };
  useEffect(() => { next(tid); }, [tid]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (o) => {
    if (picked != null || !q) return;
    const ok = o === q.ans;
    const xp = ok ? Math.round((10 * q.lvl + Math.min(combo, 5) * 2) * (hint ? 0.5 : 1)) : 0;
    const nc = ok ? combo + 1 : 0;
    setPicked(o); setGain(xp); setCombo(nc);
    mut((d) => { record(d, ch.id, q.tid, ok, xp); if (nc >= 5) d.flags.combo5 = 1; });
  };

  useEffect(() => {
    const h = (e) => {
      if (!q || e.target.tagName === 'INPUT') return;
      if (picked == null && '1234'.includes(e.key) && e.key) answer(q.opts[+e.key - 1]);
      else if (picked != null && e.key === 'Enter') next();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const ok = picked === q?.ans;
  return (
    <div className="two">
      <div className="list">
        <div className="list-top">
          <button className={tid === 'mix' ? 'on' : ''} onClick={() => setTid('mix')}><em><Dices size={13} strokeWidth={2} aria-hidden="true" /></em>Mix All</button>
          <FoldAll f={f} />
        </div>
        {[1, 2, 3].filter((lv) => ch.types.some((t) => t.lvl === lv)).map((lv) => (
          <div key={lv}>
            <FoldHead className="lvl-h" open={f.isOpen('l' + lv)} onToggle={() => f.toggle('l' + lv)}>{LVL[lv]}<small>{ch.types.filter((t) => t.lvl === lv).length}</small></FoldHead>
            {ch.types.filter((t) => t.lvl === lv && (f.isOpen('l' + lv) || t.id === tid)).map((t) => {
              const s = stats[t.id];
              return (
                <button key={t.id} className={tid === t.id ? 'on' : ''} onClick={() => setTid(t.id)}>
                  <em title="5+ correct & 70% accuracy-তে Mastered">{mastered(s) ? <Star size={12} fill="currentColor" strokeWidth={2} aria-hidden="true" /> : '○'}</em>{t.bn}
                  <span className="pips">{[0, 1, 2, 3, 4].map((k) => <i key={k} className={s && s.c > k ? 'f' : ''} />)}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {q && (
        <div className="card qcard">
          <div className="qhead">
            <span className={'tag l' + q.lvl}>{LVL[q.lvl]}</span>
            <span className="tag">{q.name}</span>
            <span className="spacer" />
            {combo >= 2 && <span className="combo"><Flame size={12} strokeWidth={2} aria-hidden="true" /> Combo {combo}</span>}
          </div>
          <Question q={q} lang={lang} picked={picked} onPick={answer} reveal={picked != null} />

          {picked == null && (
            hint
              ? <div className="hint"><b>Hint:</b> {q.steps[0]}</div>
              : <button className="link" onClick={() => setHint(true)}><Lightbulb size={13} strokeWidth={2} aria-hidden="true" /> Hint (50% XP)</button>
          )}

          {picked != null && (
            <div className={'result ' + (ok ? 'good' : 'bad')}>
              <div className="rhead">
                <b>{ok ? `সঠিক · +${gain} XP` : `ভুল · Answer ${q.ans}`}</b>
                <button className="btn" onClick={() => next()}>Next Question <kbd>Enter</kbd></button>
              </div>
              <Solution q={q} />
              {q.trick && <div className="trick"><b><Zap size={12} strokeWidth={2} aria-hidden="true" /> Shortcut</b>{q.trick}</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const MODES = [
  { id: 'order', Icon: Puzzle, n: 'Step Order', d: 'এলোমেলো solution steps গুলো ঠিক order-এ সাজাও' },
  { id: 'blitz', Icon: Zap, n: 'True or False', d: '60 sec · Answer টা ঠিক কিনা দ্রুত বলো' },
  { id: 'attack', Icon: Timer, n: 'Time Attack', d: '90 sec · ভুল হলে −5 sec · combo multiplier' },
  { id: 'boss', Icon: Swords, n: 'Boss Battle', d: 'Hard questions · 3 lives · Boss-কে 5 বার hit করো' },
];
const newQ = (ch, lv) => {
  const pool = lv ? ch.types.filter((t) => t.lvl >= lv) : ch.types;
  const ty = pick(pool.length ? pool : ch.types);
  return { ...ty.gen(), tid: ty.id, lvl: ty.lvl, name: ty.bn };
};

function Games({ ch, save, mut, lang }) {
  const [mode, setMode] = useState(null);
  const best = (m) => save.games?.[ch.id + ':' + m];
  const saveBest = (m, v) => mut((d) => { d.games ??= {}; const k = ch.id + ':' + m; d.games[k] = Math.max(d.games[k] || 0, v); });
  if (!mode) return (
    <div className="modes">
      {MODES.map((m) => (
        <button key={m.id} className="card mode" onClick={() => setMode(m.id)}>
          <span className="mode-i"><m.Icon size={20} strokeWidth={1.9} aria-hidden="true" /></span><b>{m.n}</b><small>{m.d}</small>
          {best(m.id) != null && <span className="tag">Best {best(m.id)}</span>}
        </button>
      ))}
    </div>
  );
  const P = { ch, mut, lang, saveBest };
  return (
    <div>
      <button className="link back" onClick={() => setMode(null)}>← All Games</button>
      {mode === 'order' && <OrderGame {...P} />}
      {mode === 'blitz' && <Blitz {...P} />}
      {mode === 'attack' && <Attack {...P} />}
      {mode === 'boss' && <Boss {...P} />}
    </div>
  );
}

function OrderGame({ ch, mut, lang, saveBest }) {
  const make = () => {
    let q, k = 0;
    do { q = newQ(ch); } while ((q.steps.length < 3 || new Set(q.steps).size < q.steps.length) && ++k < 40);
    const idx = q.steps.map((_, j) => j);
    let sh, t = 0;
    do { sh = [...idx].sort(() => Math.random() - 0.5); } while (sh.every((v, j) => v === j) && ++t < 20);
    return { q, sh };
  };
  const [g, setG] = useState(make);
  const [got, setGot] = useState([]);
  const [miss, setMiss] = useState(0);
  const [bad, setBad] = useState(null);
  const [solved, setSolved] = useState(0);
  const n = g.q.steps.length, done = got.length === n, xp = Math.max(5, 15 - miss * 3);
  const tap = (j) => {
    if (done || got.includes(j)) return;
    if (j === got.length) {
      const ng = [...got, j];
      setGot(ng);
      if (ng.length === n) {
        setSolved(solved + 1);
        saveBest('order', solved + 1);
        mut((d) => record(d, ch.id, g.q.tid, miss === 0, xp));
      }
    } else { setMiss(miss + 1); setBad(j); setTimeout(() => setBad(null), 350); }
  };
  const next = () => { setG(make()); setGot([]); setMiss(0); };
  return (
    <div className="card qcard">
      <div className="qhead"><span className="tag"><Puzzle size={12} strokeWidth={2} aria-hidden="true" /> Solved {solved}</span><span className="spacer" /><span className="tag">Miss {miss}</span></div>
      <p className="qtext small">{g.q[lang]}</p>
      {g.q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: g.q.fig }} />}
      <ol className="steps built">{got.map((j) => <li key={j}>{g.q.steps[j]}</li>)}{!done && <li className="slot">Next step কোনটা?</li>}</ol>
      {!done && <div className="pieces">{g.sh.filter((j) => !got.includes(j)).map((j) => <button key={j} className={'piece' + (bad === j ? ' wrong' : '')} onClick={() => tap(j)}>{g.q.steps[j]}</button>)}</div>}
      {done && <div className="result good"><div className="rhead"><b>✓ Answer: {g.q.ans} · +{xp} XP</b><button className="btn" onClick={next}>Next Puzzle →</button></div>{g.q.trick && <div className="trick"><b><Zap size={12} strokeWidth={2} aria-hidden="true" /> Shortcut</b>{g.q.trick}</div>}</div>}
    </div>
  );
}

function useTimer(sec, on, onEnd) {
  const [left, setLeft] = useState(sec);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [on]);
  useEffect(() => { if (on && left <= 0) onEnd(); });
  return [left, setLeft];
}

function GameOver({ title, score, extra, again }) {
  return (
    <div className="card center done-card">
      <div className="score">{score}</div>
      <h2>{title}</h2>
      {extra && <p>{extra}</p>}
      <button className="btn big" onClick={again}>Play Again</button>
    </div>
  );
}

function Blitz({ ch, mut, lang, saveBest }) {
  const mk1 = () => { const q = newQ(ch); const truth = Math.random() < 0.5; return { q, truth, shown: truth ? q.ans : pick(q.opts.filter((o) => o !== q.ans)) }; };
  const [run, setRun] = useState(true);
  const [c, setC] = useState(mk1);
  const [sc, setSc] = useState({ ok: 0, n: 0 });
  const [flash, setFlash] = useState('');
  const [left, setLeft] = useTimer(60, run, () => { setRun(false); saveBest('blitz', sc.ok); mut((d) => { d.xp += sc.ok * 3; }); });
  const say = (v) => {
    const ok = v === c.truth;
    setSc({ ok: sc.ok + (ok ? 1 : 0), n: sc.n + 1 });
    setFlash(ok ? 'good' : 'bad');
    mut((d) => record(d, ch.id, c.q.tid, ok, 0));
    setC(mk1());
  };
  if (!run) return <GameOver title="Time Up" score={`${sc.ok}/${sc.n}`} extra={`+${sc.ok * 3} XP`} again={() => { setSc({ ok: 0, n: 0 }); setLeft(60); setC(mk1()); setRun(true); }} />;
  return (
    <div className={'card qcard flash-' + flash} onAnimationEnd={() => setFlash('')}>
      <div className="qhead"><span className="tag">✓ {sc.ok}/{sc.n}</span><span className="spacer" /><span className={'timer' + (left < 10 ? ' low' : '')}><Timer size={13} strokeWidth={2} aria-hidden="true" /> {left}s</span></div>
      <p className="qtext small">{c.q[lang]}</p>
      {c.q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: c.q.fig }} />}
      <div className="claim">Answer কি <b>{c.shown}</b>?</div>
      <div className="tf"><button className="opt yes" onClick={() => say(true)}>✓ True</button><button className="opt no" onClick={() => say(false)}>✗ False</button></div>
    </div>
  );
}

function Attack({ ch, mut, lang, saveBest }) {
  const [run, setRun] = useState(true);
  const [q, setQ] = useState(() => newQ(ch));
  const [pts, setPts] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flash, setFlash] = useState('');
  const [left, setLeft] = useTimer(90, run, () => { setRun(false); saveBest('attack', pts); mut((d) => { d.xp += Math.round(pts / 5); }); });
  const answer = (o) => {
    const ok = o === q.ans, mult = 1 + Math.min(combo, 4) * 0.5;
    if (ok) { setPts(pts + Math.round(10 * q.lvl * mult)); setCombo(combo + 1); } else { setCombo(0); setLeft((l) => l - 5); }
    setFlash(ok ? 'good' : 'bad');
    mut((d) => record(d, ch.id, q.tid, ok, 0));
    setQ(newQ(ch));
  };
  if (!run) return <GameOver title="Time Attack শেষ" score={pts} extra={`+${Math.round(pts / 5)} XP`} again={() => { setPts(0); setCombo(0); setLeft(90); setQ(newQ(ch)); setRun(true); }} />;
  return (
    <div className={'card qcard flash-' + flash} onAnimationEnd={() => setFlash('')}>
      <div className="qhead"><span className="tag">{pts} pts</span>{combo >= 2 && <span className="combo"><Flame size={12} strokeWidth={2} aria-hidden="true" /> ×{1 + Math.min(combo, 4) * 0.5}</span>}<span className="spacer" /><span className={'timer' + (left < 15 ? ' low' : '')}><Timer size={13} strokeWidth={2} aria-hidden="true" /> {Math.max(0, left)}s</span></div>
      <Question key={q.en} q={q} lang={lang} picked={null} onPick={answer} reveal={false} />
    </div>
  );
}

function Boss({ ch, mut, lang, saveBest }) {
  const [q, setQ] = useState(() => newQ(ch, 3));
  const [hp, setHp] = useState(5);
  const [lives, setLives] = useState(3);
  const [picked, setPicked] = useState(null);
  const over = hp === 0 || lives === 0;
  const answer = (o) => {
    if (picked != null || over) return;
    const ok = o === q.ans;
    setPicked(o);
    mut((d) => record(d, ch.id, q.tid, ok, ok ? 10 : 0));
    if (ok) {
      const h = hp - 1;
      setHp(h);
      if (h === 0) { saveBest('boss', 1); mut((d) => { d.xp += 100; d.flags.boss = 1; }); }
    } else setLives(lives - 1);
  };
  const next = () => { setQ(newQ(ch, 3)); setPicked(null); };
  const again = () => { setHp(5); setLives(3); next(); };
  return (
    <div className="card qcard">
      <div className="boss">
        <span className="boss-face">{hp === 0 ? <Trophy size={20} strokeWidth={2} aria-hidden="true" /> : <ShieldAlert size={20} strokeWidth={2} aria-hidden="true" />}</span>
        <div className="bar hp"><i style={{ width: `${hp * 20}%` }} /></div>
        <span className="lives" aria-label={`${lives} lives left`}>
          {[0, 1, 2].map((k) => <Heart key={k} size={15} strokeWidth={2} fill={k < lives ? '#ef4444' : 'none'} color={k < lives ? '#ef4444' : '#cbd5e1'} aria-hidden="true" />)}
        </span>
      </div>
      {over && <h2 className="center-t">{hp === 0 ? 'Boss Defeated! +100 XP' : 'Lives শেষ — আবার চেষ্টা করো'}</h2>}
      <Question q={q} lang={lang} picked={picked} onPick={answer} reveal={picked != null} />
      {picked != null && (
        <div className={'result ' + (picked === q.ans ? 'good' : 'bad')}>
          <div className="rhead"><b>{picked === q.ans ? 'Direct Hit!' : `ভুল · Answer ${q.ans}`}</b>{over ? <button className="btn" onClick={again}>Fight Again</button> : <button className="btn" onClick={next}>Next Hit →</button>}</div>
          <Solution q={q} />
        </div>
      )}
    </div>
  );
}

function Notes({ ch, practice }) {
  const { KEY } = useContext(Cfg);
  const N = ch.notes;
  const [f, setF] = useState('');
  // Sections and every pattern card fold with ＋/−. Concept and the pattern list start open, each pattern closed.
  const fo = useFolds(KEY + ':notes:' + ch.id, ['concept', 'pats', 'mistakes', 'revise', ...(N?.patterns || []).map((_, k) => 'p' + k)], (k) => k < 2);
  if (!N) return <div className="card center"><p>এই chapter-এর Notes তৈরি হচ্ছে।</p></div>;
  const pats = N.patterns.filter((p) => !f || (p.name + ' ' + p.identify).toLowerCase().includes(f.toLowerCase()));
  const print = () => {
    fo.setAll(true);
    setTimeout(() => { document.querySelectorAll('.notes details').forEach((d) => { d.open = true; }); window.print(); }, 60);
  };
  const sec = (id, title, list, cls) => (
    <section className="card lesson">
      <FoldHead open={fo.isOpen(id)} onToggle={() => fo.toggle(id)}>{title}<small>{list.length}</small></FoldHead>
      {fo.isOpen(id) && <ul className={cls}>{list.map((x, k) => <li key={k}>{x}</li>)}</ul>}
    </section>
  );
  return (
    <div className="notes">
      <div className="notes-bar"><input placeholder="Pattern খোঁজো…" value={f} onChange={(e) => setF(e.target.value)} /><button className="btn ghost" onClick={print}><Printer size={13} strokeWidth={2} aria-hidden="true" /> PDF / Print</button><FoldAll f={fo} /></div>
      {sec('concept', 'Core Concept', N.concept)}
      <FoldHead open={fo.isOpen('pats')} onToggle={() => fo.toggle('pats')}>Question Patterns<small>{N.patterns.length}</small></FoldHead>
      {fo.isOpen('pats') && <div className="pats">
        {pats.map((p) => {
          const k = N.patterns.indexOf(p), id = 'p' + k, op = fo.isOpen(id) || !!f;
          return (
            <section key={p.name} className="card pat">
              <h3 className="pat-h">
                <button type="button" className="fold-t" aria-expanded={op} onClick={() => fo.toggle(id)}>
                  <em>{k + 1}</em>{p.name}<i aria-hidden="true">{op ? '−' : '＋'}</i>
                </button>
              </h3>
              {op && <>
                <p className="idf"><b>Identify:</b> {p.identify}</p>
                <ol className="meth">{p.method.map((m, j) => <li key={j}>{m}</li>)}</ol>
                {p.shortcut && <div className="formulas"><code>{p.shortcut}</code></div>}
                {p.trap && <p className="trap"><b><AlertTriangle size={12} strokeWidth={2} aria-hidden="true" /> Exam Trap:</b> {p.trap}</p>}
                <details>
                  <summary>Example &amp; Solution</summary>
                  <p className="exq">{p.ex.q}</p>
                  {p.ex.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: p.ex.fig }} />}
                  <Steps steps={p.ex.steps} />
                </details>
                {p.types?.length > 0 && <button className="link" onClick={() => practice(p.types[0])}><Target size={13} strokeWidth={2} aria-hidden="true" /> Practice This</button>}
              </>}
            </section>
          );
        })}
      </div>}
      <div className="two-even">
        {sec('mistakes', 'Common Mistakes', N.mistakes)}
        {sec('revise', 'Quick Revision', N.revise, 'rev')}
      </div>
    </div>
  );
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Quiz({ ch, save, mut, lang, isSec, secChapters }) {
  const [st, setSt] = useState('idle');
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [totalTime, setTotalTime] = useState(600);
  const [left, setLeft] = useState(600);
  const [label, setLabel] = useState('');

  const prog = isSec ? rollup(secChapters.map((c) => chProgress(save, c))) : chProgress(save, ch);
  const cidOf = (ty) => ty._cid || ch.id;
  const remTypes = ch.types.filter((ty) => !typeCleared(save, cidOf(ty), ty.id));

  const beginWith = (typeList, title) => {
    if (!typeList.length) return;
    const generated = shuffleArr(typeList).map((ty) => ({
      ...ty.gen(),
      tid: ty.id,
      cid: cidOf(ty),
      lvl: ty.lvl,
      name: ty.bn,
    }));
    const sec = Math.max(300, generated.length * 60);
    setQs(generated);
    setAns({});
    setI(0);
    setTotalTime(sec);
    setLeft(sec);
    setLabel(title || '');
    setSt('run');
  };

  const beginQuick = (n) => {
    const uncleared = shuffleArr(remTypes);
    const cleared = shuffleArr(ch.types.filter((ty) => typeCleared(save, cidOf(ty), ty.id)));
    const pool = [...uncleared, ...cleared].slice(0, Math.min(n, ch.types.length));
    beginWith(pool, `Quick ${pool.length} Q`);
  };

  const score = qs.filter((q, k) => ans[k] === q.ans).length;
  const finish = () => {
    if (st !== 'run') return;
    setSt('done');
    mut((d) => {
      d.qclear ??= {};
      qs.forEach((q, k) => {
        const cid = q.cid || ch.id;
        const answered = ans[k] != null;
        const ok = ans[k] === q.ans;
        record(d, cid, q.tid, ok, ok ? 15 : 0);
        if (!String(cid).startsWith('sec:')) {
          d.qclear[cid] ??= {};
          if (answered) d.qclear[cid][q.tid] = ok ? 1 : 0;
        }
      });
      if (score === qs.length && qs.length >= 5) d.flags.perfect = 1;
    });
  };

  useEffect(() => {
    if (st !== 'run') return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [st]);
  useEffect(() => { if (st === 'run' && left <= 0) finish(); }); // time up

  if (st === 'idle') {
    const lvls = !isSec ? [1, 2, 3].map((lv) => {
      const list = ch.types.filter((t) => t.lvl === lv);
      const clr = list.filter((t) => typeCleared(save, ch.id, t.id)).length;
      return { lv, list, clr, total: list.length };
    }).filter((x) => x.total > 0) : [];

    return (
      <div className="card qsetup">
        <div className="qprog">
          <div className="qp-row">
            <span>{isSec ? 'Section Progress' : 'Chapter Progress'}</span>
            <b className={prog.done ? 'pass' : ''}>{prog.cleared}/{prog.total} Types · {prog.pctLabel}{prog.done ? ' ✓ Complete' : ''}</b>
          </div>
          <div className={'qp-bar' + (prog.done ? ' done' : '')}><i style={{ width: `${prog.bar}%` }} /></div>
          <p className="qp-note">
            {prog.done
              ? `সব ${prog.total}টি Question Type 100% Complete হয়েছে ✓`
              : `সব ${prog.total}টি Question Type সঠিকভাবে clear করলে এই ${isSec ? 'Section' : 'Chapter'} 100% Complete হবে।`}
          </p>
        </div>

        <div className="modes">
          {!isSec && (
            <button type="button" className="card mode" onClick={() => beginWith(ch.types, `Full Chapter (${ch.types.length} Q)`)}>
              <span className="mode-i"><Trophy size={20} strokeWidth={1.9} aria-hidden="true" /></span>
              <b>Full Chapter Quiz ({ch.types.length} Q)</b>
              <small>সব {ch.types.length}টি Question Type · Full marks পেলে 100% Complete</small>
            </button>
          )}
          {remTypes.length > 0 && remTypes.length < ch.types.length && (
            <button type="button" className="card mode" onClick={() => beginWith(isSec ? remTypes.slice(0, 30) : remTypes, `Remaining (${isSec ? Math.min(30, remTypes.length) : remTypes.length} Q)`)}>
              <span className="mode-i"><Target size={20} strokeWidth={1.9} aria-hidden="true" /></span>
              <b>বাকিগুলো Clear করো ({remTypes.length} বাকি)</b>
              <small>{isSec ? `বাকি থাকা type থেকে ${Math.min(30, remTypes.length)}টি প্রশ্ন` : `শুধু uncleared ${remTypes.length}টি type — 100% করতে`}</small>
            </button>
          )}
          {ch.types.length > 10 && (
            <button type="button" className="card mode" onClick={() => beginQuick(isSec ? 15 : 10)}>
              <span className="mode-i"><Timer size={20} strokeWidth={1.9} aria-hidden="true" /></span>
              <b>Quick {isSec ? 15 : 10} Q Quiz</b>
              <small>Uncleared type-গুলো আগে আসবে — ধাপে ধাপে 100% cover করো</small>
            </button>
          )}
          {isSec && (
            <button type="button" className="card mode" onClick={() => beginWith(ch.types, `Full Section (${ch.types.length} Q)`)}>
              <span className="mode-i"><Trophy size={20} strokeWidth={1.9} aria-hidden="true" /></span>
              <b>Full Section Quiz ({ch.types.length} Q)</b>
              <small>এই Section-এর সব {ch.types.length}টি Question Type একসাথে</small>
            </button>
          )}
          {lvls.map(({ lv, list, clr, total }) => {
            const full = clr >= total;
            return (
              <button key={lv} type="button" className="card mode" onClick={() => beginWith(list, `${LVL[lv]} (${total} Q)`)}>
                <span className={'tag l' + lv}>{LVL[lv]}</span>
                <b>{LVL[lv]} Quiz ({clr}/{total} · {fmtPct(clr, total)}{full ? ' ✓' : ''})</b>
                <small>{total}টি {LVL[lv]} question type</small>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (st === 'done') {
    const qn = qs.length;
    const quizPct = exactPct(score, qn);
    const wrongTypes = qs
      .filter((q, k) => ans[k] !== q.ans)
      .map((q) => ch.types.find((t) => t.id === q.tid && cidOf(t) === q.cid))
      .filter(Boolean);
    const took = Math.max(0, totalTime - left);
    return (
      <div>
        <div className="card center done-card">
          <div className="score">{score}<small>/{qn}</small></div>
          <p><b>Quiz Score: {quizPct}%{label ? ` (${label})` : ''}</b> · +{score * 15} XP · {Math.floor(took / 60)}m {took % 60}s</p>
          <div className="qprog end">
            <div className="qp-row">
              <span>{isSec ? 'Section Progress' : 'Chapter Progress'}</span>
              <b className={prog.done ? 'pass' : ''}>{prog.cleared}/{prog.total} Types · {prog.pctLabel}{prog.done ? ' ✓ Complete' : ''}</b>
            </div>
            <div className={'qp-bar' + (prog.done ? ' done' : '')}><i style={{ width: `${prog.bar}%` }} /></div>
            <p className="qp-note">
              {prog.done
                ? `অভিনন্দন! এই ${isSec ? 'Section' : 'Chapter'}-এর সব Question Type 100% Complete!`
                : `আরও ${prog.total - prog.cleared}টি Question Type clear করলে 100% Complete হবে।`}
            </p>
          </div>
          <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            {wrongTypes.length > 0 && (
              <button type="button" className="btn" onClick={() => beginWith(wrongTypes, `Retry Wrong (${wrongTypes.length} Q)`)}>Retry Wrong ({wrongTypes.length})</button>
            )}
            {remTypes.length > 0 && (
              <button type="button" className="btn" onClick={() => beginWith(isSec ? remTypes.slice(0, 30) : remTypes, 'Remaining')}>বাকিগুলো Clear করো ({remTypes.length})</button>
            )}
            <button type="button" className="btn ghost" onClick={() => setSt('idle')}>Quiz Options</button>
          </div>
        </div>
        <h2>Solutions</h2>
        {qs.map((q, k) => {
          const ok = ans[k] === q.ans;
          return (
            <details key={k} className={'card review ' + (ok ? 'good' : 'bad')} open={!ok}>
              <summary><b>{ok ? '✓' : '✗'} Q{k + 1}</b> {q[lang]}</summary>
              {q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: q.fig }} />}
              <p>Your Answer: <b>{ans[k] ?? 'Skipped'}</b> · Correct: <b>{q.ans}</b></p>
              <Solution q={q} />
              {q.trick && <div className="trick"><b><Zap size={12} strokeWidth={2} aria-hidden="true" /> Shortcut / Note</b>{q.trick}</div>}
            </details>
          );
        })}
      </div>
    );
  }

  const q = qs[i];
  const qn = qs.length;
  return (
    <div className="card qcard">
      <div className="qhead">
        <span className="tag">Q {i + 1}/{qn}</span>
        <span className={'tag l' + q.lvl}>{LVL[q.lvl]}</span>
        <span className="tag">{q.name}</span>
        <span className="spacer" />
        <span className={'timer' + (left < 60 ? ' low' : '')}><Timer size={13} strokeWidth={2} aria-hidden="true" /> {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>
      </div>
      <Question q={q} lang={lang} picked={ans[i]} onPick={(o) => setAns({ ...ans, [i]: o })} reveal={false} />
      <div className="dots">
        {qs.map((_, k) => <button key={k} className={(k === i ? 'cur ' : '') + (ans[k] != null ? 'done' : '')} onClick={() => setI(k)}>{k + 1}</button>)}
      </div>
      <div className="row">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← Prev</button>
        {i < qn - 1 && <button className="btn ghost" onClick={() => setI(i + 1)}>Next →</button>}
        <span className="spacer" />
        <button className="btn" onClick={() => { if (Object.keys(ans).length === qn || confirm('কিছু question বাকি আছে। Submit করবে?')) finish(); }}>Submit Quiz</button>
      </div>
    </div>
  );
}

function Calc({ ch }) {
  const [ci, setCi] = useState(0);
  return (
    <div className="two">
      <div className="list">
        {ch.calcs.map((c, k) => <button key={c.id} className={k === ci ? 'on' : ''} onClick={() => setCi(k)}><em><Calculator size={13} strokeWidth={2} aria-hidden="true" /></em>{c.name}</button>)}
      </div>
      <CalcForm key={ch.calcs[ci].id} c={ch.calcs[ci]} />
    </div>
  );
}

function CalcForm({ c }) {
  const [v, setV] = useState(() => Object.fromEntries(c.fields.map((f) => [f.k, String(f.d)])));
  const parsed = {};
  let valid = true;
  for (const f of c.fields) {
    if (f.text) parsed[f.k] = v[f.k];
    else {
      parsed[f.k] = parseFloat(v[f.k]);
      if (!isFinite(parsed[f.k])) valid = false;
    }
  }
  const r = valid ? c.run(parsed) : null;
  return (
    <div className="card lesson">
      <h2>{c.name}</h2>
      <div className="fields">
        {c.fields.map((f) => (
          <label key={f.k}>{f.l}
            <input value={v[f.k]} inputMode={f.text ? 'text' : 'decimal'} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} />
          </label>
        ))}
      </div>
      {r ? (
        <div className="result good">
          <div className="rhead"><b>উত্তর: {r.ans}</b></div>
          <Steps key={JSON.stringify(v)} steps={r.steps} />
        </div>
      ) : <p className="note">ইনপুট ঠিক নয়</p>}
    </div>
  );
}
