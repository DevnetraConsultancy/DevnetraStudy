'use client';
import SideDock, { BurgerButton, DrawerCloseButton, useMobileDrawer } from '../SideDock';
import { useFolds, FoldAll, FoldHead } from '../Fold';
import { SgkCatIcon, SgkTopicIcon, TabIcon, UnitIcon } from '../StudyIcons';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, Flame,
  Home as HomeIcon, Shuffle, Star, Timer, Trophy, XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATS, TOPICS, TOPIC, FACTS, FACT, makeQuiz, shuffle } from '../../lib/sgk';
import { exactPct, fmtPct, barPct, rollup } from '../../lib/progress';
import { keep, onProgress } from '../../lib/keep';

const KEY = 'sgk-v1';
const bn = (n) => String(n);
const CAT = Object.fromEntries(CATS.map((c) => [c.id, c]));
const catFacts = (id) => CAT[id].topics.flatMap((t) => t.facts);
const TOPIC_IDS = TOPICS.map((t) => t.id);
const CHUNK = 15; // a topic's fact table folds in blocks of this many rows

const dstr = (d) => d.toLocaleDateString('en-CA');
const today = () => dstr(new Date());
const yesterday = () => dstr(new Date(Date.now() - 864e5));

const UNITS = [
  { id: 'ind', bn: 'India & States', en: 'ভারত, রাজ্য ও গুরুত্বপূর্ণ দিবস', cats: ['india', 'states', 'days'] },
  { id: 'cul', bn: 'History, Culture & Literature', en: 'ইতিহাস, সংস্কৃতি ও সাহিত্য', cats: ['hist', 'cult', 'lit'] },
  { id: 'awd', bn: 'Awards, Sports & Organisations', en: 'পুরস্কার, খেলাধুলা ও সংস্থা', cats: ['awards', 'firsts', 'sports', 'orgs'] },
  { id: 'sciw', bn: 'Science, World & Misc', en: 'বিজ্ঞান, বিশ্ব ও বিবিধ', cats: ['sci', 'world', 'misc'] },
];

const factCleared = (st, f) => !!(st.s?.[f.id] && st.s[f.id][2] === 1);
function topicProgress(st, t) {
  const total = t.facts.length;
  const cleared = t.facts.filter((f) => factCleared(st, f)).length;
  return {
    cleared,
    total,
    pct: exactPct(cleared, total),
    pctLabel: fmtPct(cleared, total),
    bar: barPct(cleared, total),
    done: total > 0 && cleared >= total,
  };
}
const topicPassed = (st, t) => topicProgress(st, t).done;
const liveStreak = (st) => {
  const s = st.streak || { day: '', n: 0 };
  return s.day === today() || s.day === yesterday() ? s.n : 0;
};
function examStats(st) {
  const r = rollup(TOPICS.map((t) => topicProgress(st, t)));
  return { ...r, streak: liveStreak(st) };
}
function pickFacts(st, facts, n) {
  const rem = shuffle(facts.filter((f) => !factCleared(st, f)));
  const done = shuffle(facts.filter((f) => factCleared(st, f)));
  return [...rem, ...done].slice(0, Math.min(n, facts.length));
}

// Progress lives in this browser only: s[factId] = [right, wrong, lastWasRight] (quiz-only), fc[factId] = flashcards, bm = bookmarked ids.
function useStore() {
  const blank = { s: {}, fc: {}, bm: [], quizzes: 0, best: {}, streak: { day: '', n: 0 } };
  const [st, setSt] = useState(blank);
  useEffect(() => {
    const read = () => { try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v) setSt({ s: v.s || {}, fc: v.fc || {}, bm: v.bm || [], quizzes: v.quizzes || 0, best: v.best || {}, streak: v.streak || { day: '', n: 0 } });
    } catch {} };
    read();
    return onProgress(read);
  }, []);
  const save = (fn) =>
    setSt((p) => {
      const n = fn(p);
      keep(KEY, n);
      return n;
    });
  return {
    st,
    record: (fid, ok) => save((p) => {
      const [c, w] = p.s[fid] || [0, 0, 0];
      return { ...p, s: { ...p.s, [fid]: ok ? [c + 1, w, 1] : [c, w + 1, 0] } };
    }),
    recordCard: (fid, ok) => save((p) => ({ ...p, fc: { ...(p.fc || {}), [fid]: ok ? 1 : 0 } })),
    toggleBm: (fid) => save((p) => ({ ...p, bm: p.bm.includes(fid) ? p.bm.filter((x) => x !== fid) : [...p.bm, fid] })),
    recordExam: (examKey, scorePct) => save((p) => {
      const prevSt = p.streak || { day: '', n: 0 };
      const td = today();
      const nextStreak = prevSt.day === td
        ? prevSt
        : { day: td, n: prevSt.day === yesterday() ? (prevSt.n || 0) + 1 : 1 };
      const nextBest = { ...(p.best || {}) };
      if (examKey) nextBest[examKey] = Math.max(nextBest[examKey] || 0, scorePct);
      return { ...p, quizzes: (p.quizzes || 0) + 1, best: nextBest, streak: nextStreak };
    }),
    reset: () => save(() => ({ ...blank })),
  };
}

export default function StaticGK() {
  const store = useStore();
  const { st } = store;
  const [view, setView] = useState({ v: 'home' });
  const { mobOpen, setMobOpen, closeMob, toggleBurger } = useMobileDrawer();
  const mainRef = useRef(null);
  const go = (v) => { setView(v); closeMob(); requestAnimationFrame(() => window.scrollTo({ top: 0 })); };

  const ov = examStats(st);
  const wrongIds = Object.entries(st.s).filter(([id, v]) => v[2] === 0 && FACT[id]).map(([id]) => id);

  const startQuiz = (facts, n, title, back, examKey = null) => {
    const chosen = pickFacts(st, facts, n);
    go({ v: 'quiz', qs: makeQuiz(chosen, chosen.length), srcFacts: facts, wantN: n, title, back, examKey });
  };

  const navCat = view.v === 'cat' ? view.id : view.v === 'topic' ? TOPIC[view.id].cat : null;
  const activeTopic = view.v === 'topic' ? view.id : null;
  const f = useFolds('sgk-v2', [...CATS.map((c) => c.id), ...UNITS.map((u) => 'u:' + u.id)], (i) => i === 0 || i >= CATS.length);

  const topTitle = view.v === 'topic' ? TOPIC[view.id].t
    : view.v === 'cat' ? CAT[view.id].t
    : view.v === 'quiz' ? view.title
    : view.v === 'mix' ? 'Mixed Quiz'
    : view.v === 'search' ? 'Search'
    : view.v === 'rev' ? 'Revision'
    : 'Static GK';
  const topSub = view.v === 'topic' ? CAT[TOPIC[view.id].cat].t : 'Static GK · Study & Quiz';

  return (
    <div className={'shell sgk' + (mobOpen ? ' nav-open' : '')}>
      <aside className="side">
        <div className="shead">
          <button type="button" className="logo" onClick={() => go({ v: 'home' })}>
            <span className="logo-mark"><BookOpen size={17} strokeWidth={2} aria-hidden="true" /></span>
            <span className="logo-tx"><b>Static GK</b><small>Study &amp; Quiz</small></span>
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
          <button type="button" className={view.v === 'home' ? 'on' : ''} onClick={() => go({ v: 'home' })}>
            <em><HomeIcon size={14} strokeWidth={1.9} aria-hidden="true" /></em>
            <span className="ntx">Home</span>
          </button>
          {UNITS.map((u) => {
            const uCats = u.cats.map((cid) => CAT[cid]).filter(Boolean);
            const uTopics = uCats.flatMap((c) => c.topics);
            const uRoll = rollup(uTopics.map((tp) => topicProgress(st, tp)));
            const uKey = 'u:' + u.id;
            const uOpen = f.isOpen(uKey) || (navCat && u.cats.includes(navCat));
            return (
              <div key={u.id} className="nav-unit">
                <button type="button" className="unit-btn" aria-expanded={uOpen} title={`${uRoll.cleared}/${uRoll.total} Cleared · ${uRoll.doneCh}/${uRoll.totalCh} Topics 100%`} onClick={() => f.toggle(uKey)}>
                  <span className="uic"><UnitIcon id={u.id} size={13} /></span>
                  <span className="utx">{u.bn}</span>
                  <small>{uRoll.pctLabel}</small>
                  <i aria-hidden="true">{uOpen ? '−' : '＋'}</i>
                </button>
                {uOpen && uCats.map((c) => {
                  const cRoll = rollup(c.topics.map((tp) => topicProgress(st, tp)));
                  const open = f.isOpen(c.id) || navCat === c.id;
                  return (
                    <div key={c.id} className="sg-navcat nav-grp">
                      <h5>
                        <button type="button" className="fold-t" aria-expanded={open} title={`${cRoll.cleared}/${cRoll.total} Cleared · ${cRoll.doneCh}/${cRoll.totalCh} Topics 100%`} onClick={() => f.toggle(c.id)}>
                          <span>{c.t}</span>
                          <small>{cRoll.pctLabel}</small>
                          <i aria-hidden="true">{open ? '−' : '＋'}</i>
                        </button>
                      </h5>
                      {open && <div className="nav-links">
                        {c.topics.map((tp) => {
                          const pr = topicProgress(st, tp);
                          return (
                            <button key={tp.id} type="button" className={activeTopic === tp.id ? 'on' : ''} title={`${pr.cleared}/${pr.total} Facts Cleared`} onClick={() => go({ v: 'topic', id: tp.id })}>
                              <em style={{ color: activeTopic === tp.id ? 'currentColor' : (pr.done ? '#34d399' : undefined) }}>
                                <SgkTopicIcon id={tp.id} cat={c.id} size={13} />
                              </em>
                              <span className="ntx">{tp.t}</span>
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
          <button type="button" className="link" onClick={() => { if (confirm('সব Quiz Progress ও Score reset করবে? এটা undo করা যাবে না।')) store.reset(); }}>Progress Reset করো</button>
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
            <button type="button" className="dn-topbtn" onClick={() => go({ v: 'home' })}>
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" /> Home
            </button>
          )}
        </header>

        <main className="main" ref={mainRef}>
          {view.v === 'home' && <Home st={st} ov={ov} go={go} startQuiz={startQuiz} f={f} />}
          {view.v === 'cat' && <Cat id={view.id} st={st} go={go} startQuiz={startQuiz} />}
          {view.v === 'topic' && <Topic key={view.id} id={view.id} tab={view.tab || 'learn'} store={store} go={go} startQuiz={startQuiz} />}
          {view.v === 'mix' && <Mix startQuiz={startQuiz} />}
          {view.v === 'search' && <Search store={store} go={go} />}
          {view.v === 'rev' && <Revision store={store} wrongIds={wrongIds} startQuiz={startQuiz} />}
          {view.v === 'quiz' && (
            <Quiz key={view.qs.map((q) => q.fid).join() + view.title} qs={view.qs} title={view.title} examKey={view.examKey} store={store}
              onExit={() => go(view.back || { v: 'home' })}
              onAgain={() => startQuiz(view.srcFacts || view.qs.map((q) => FACT[q.fid]), view.wantN || view.qs.length, view.title, view.back, view.examKey)}
              onRetryWrong={(wFacts) => startQuiz(wFacts, wFacts.length, `${view.title} · Retry Wrong`, view.back, view.examKey)} />
          )}
        </main>
      </div>
    </div>
  );
}

function Home({ st, ov, go, startQuiz, f }) {
  const next = TOPICS.find((tp) => !topicPassed(st, tp)) || TOPICS[0];
  return (
    <>
      <section className="hero">
        <div className="hero-t">
          <h1>Static GK</h1>
          <p>WBCS · SSC · Railway · UPSC — প্রতিটি Topic-এর সব Fact 100% clear করে পুরো Static GK complete করো</p>
        </div>
        <div className="hero-r">
          <div className="stats">
            <div><b>{ov.pctLabel}</b><span>Progress</span></div>
            <div><b>{ov.doneCh}/{ov.totalCh}</b><span>Topics</span></div>
            <div><b>{ov.cleared}/{ov.total}</b><span>Cleared</span></div>
            <div><b>{ov.streak}d</b><span>Streak</span></div>
          </div>
          <button type="button" className="btn cta" onClick={() => go({ v: 'topic', id: next.id })}>
            <span>{ov.cleared ? 'Continue' : 'শুরু করো'}: {next.t}</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <FoldAll f={f} />
        </div>
      </section>

      {UNITS.map((u) => {
        const uCats = u.cats.map((cid) => CAT[cid]).filter(Boolean);
        const uTopics = uCats.flatMap((c) => c.topics);
        const uRoll = rollup(uTopics.map((tp) => topicProgress(st, tp)));
        return (
          <div key={u.id} className="dn-unit">
            <div className="hsubj">
              <span className="hsubj-ic"><UnitIcon id={u.id} size={14} /></span>
              <h2>{u.bn}</h2>
              <small className="hsubj-en">{u.en}</small>
              <span className="hsubj-prog" title={`${uRoll.doneCh}/${uRoll.totalCh} Topics 100% Complete`}>
                <span className="mbar"><i style={{ width: `${uRoll.bar}%` }} /></span>
                <b>{uRoll.cleared}/{uRoll.total} · {uRoll.pctLabel}</b>
              </span>
            </div>

            {uCats.map((c) => {
              const cRoll = rollup(c.topics.map((tp) => topicProgress(st, tp)));
              return (
                <section key={c.id} className="dn-sec sg-catsec" style={{ '--c': c.c }}>
                  <FoldHead open={f.isOpen(c.id)} onToggle={() => f.toggle(c.id)}
                    extra={
                      <button type="button" className="sec-qz"
                        title="এই Category-র সব Topic মিলিয়ে Section Quiz"
                        onClick={() => startQuiz(catFacts(c.id), Math.min(20, catFacts(c.id).length), `${c.t} — Section Quiz`, { v: 'home' }, 'sec:' + c.id)}>
                        Section Quiz <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
                      </button>
                    }>
                    <span className="ft-title">{c.t}</span>
                    <small>{cRoll.cleared}/{cRoll.total} ({cRoll.pctLabel}) · {cRoll.doneCh}/{cRoll.totalCh} Topics</small>
                  </FoldHead>
                  {f.isOpen(c.id) && <div className="grid">
                    {c.topics.map((t) => <TopicCard key={t.id} t={t} st={st} go={go} startQuiz={startQuiz} />)}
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

function TopicCard({ t, st, go, startQuiz }) {
  const pr = topicProgress(st, t);
  return (
    <div className={'card chap' + (pr.done ? ' done' : '')} style={{ '--c': t.c }}
      role="button" tabIndex={0}
      onClick={() => go({ v: 'topic', id: t.id, tab: 'learn' })}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go({ v: 'topic', id: t.id, tab: 'learn' }); } }}>
      <span className="chap-icon">
        {pr.done ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <SgkTopicIcon id={t.id} cat={t.cat} size={15} />}
      </span>
      <span className="chap-name"><b>{t.t}</b><small>{pr.cleared}/{pr.total} Facts Cleared</small></span>
      <span className="chap-meta">
        <span className="bar"><i style={{ width: pr.bar + '%' }} /></span>
        <small className={pr.done ? 'pass' : ''}>{pr.pctLabel}</small>
        <button type="button" className="tile-qz" onClick={(e) => {
          e.stopPropagation();
          startQuiz(t.facts, Math.min(15, t.facts.length), `${t.t} — Quiz Contest`, { v: 'home' }, 'topic:' + t.id);
        }}>
          Quiz <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
        </button>
      </span>
    </div>
  );
}

function Cat({ id, st, go, startQuiz }) {
  const c = CAT[id];
  const facts = catFacts(id);
  const cRoll = rollup(c.topics.map((tp) => topicProgress(st, tp)));
  return (
    <div style={{ '--c': c.c }}>
      <div className="chead">
        <span className="chap-icon"><SgkCatIcon id={c.id} size={17} /></span>
        <div><h1>{c.t}</h1><p className="note">{cRoll.cleared}/{cRoll.total} Facts Cleared ({cRoll.pctLabel}) · {cRoll.doneCh}/{cRoll.totalCh} Topics 100%</p></div>
        <button type="button" className="btn" onClick={() => startQuiz(facts, Math.min(20, facts.length), `${c.t} — Section Quiz`, { v: 'cat', id }, 'sec:' + c.id)}>Section Quiz</button>
      </div>
      <div className="grid">{c.topics.map((t) => <TopicCard key={t.id} t={t} st={st} go={go} startQuiz={startQuiz} />)}</div>
    </div>
  );
}

function Topic({ id, tab, store, go, startQuiz }) {
  const t = TOPIC[id];
  const { st } = store;
  const setTab = (x) => go({ v: 'topic', id, tab: x });
  const pr = topicProgress(st, t);
  const remFacts = t.facts.filter((f) => !factCleared(st, f));
  return (
    <div style={{ '--c': t.c }}>
      <div className="chead">
        <span className="chap-icon">
          {pr.done ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : <SgkTopicIcon id={t.id} cat={t.cat} size={17} />}
        </span>
        <div>
          <h1>{t.t}</h1>
          <p className="note">
            <button type="button" className="sg-crumb" onClick={() => go({ v: 'cat', id: t.cat })}>{CAT[t.cat].t}</button>
            {' · '}{pr.done ? `100% Complete ✓ (${pr.cleared}/${pr.total})` : `${pr.cleared}/${pr.total} Facts Cleared (${pr.pctLabel})`}
          </p>
        </div>
        <span className="spacer" />
        <button type="button" className="btn" onClick={() => startQuiz(remFacts.length ? remFacts : t.facts, remFacts.length ? Math.min(15, remFacts.length) : t.facts.length, `${t.t} — Quiz Contest`, { v: 'topic', id, tab: 'quiz' }, 'topic:' + id)}>
          <Timer size={14} strokeWidth={2} aria-hidden="true" /> Quiz Contest
        </button>
      </div>
      <div className="tabs">
        {[['learn', 'Study'], ['cards', 'Flashcards'], ['quiz', 'Quiz']].map(([k, l]) => (
          <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            <TabIcon id={k} size={13} /> {l}
          </button>
        ))}
      </div>
      {tab === 'learn' && <Learn t={t} store={store} />}
      {tab === 'cards' && <Cards key={id} facts={t.facts} t={t} store={store} />}
      {tab === 'quiz' && (
        <div className="card sg-setup">
          <div className="qprog">
            <div className="qp-row">
              <span>Topic Progress ({t.t})</span>
              <b className={pr.done ? 'pass' : ''}>{pr.cleared}/{pr.total} Facts · {pr.pctLabel}{pr.done ? ' ✓ Complete' : ''}</b>
            </div>
            <div className={'qp-bar' + (pr.done ? ' done' : '')}><i style={{ width: `${pr.bar}%` }} /></div>
            <p className="qp-note">
              {pr.done
                ? `এই Topic-এর সব ${pr.total}টি Fact 100% Complete হয়েছে ✓`
                : `সব ${pr.total}টি Fact সঠিকভাবে clear করলে এই Topic 100% Complete হবে।`}
            </p>
          </div>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={() => startQuiz(t.facts, t.facts.length, `${t.t} · All (${t.facts.length} Q)`, { v: 'topic', id, tab: 'quiz' }, 'topic:' + id)}>All ({t.facts.length} Q)</button>
            {remFacts.length > 0 && remFacts.length < t.facts.length && (
              <button type="button" className="btn" onClick={() => startQuiz(remFacts, remFacts.length, `${t.t} · Remaining (${remFacts.length} Q)`, { v: 'topic', id, tab: 'quiz' }, 'topic:' + id)}>বাকিগুলো Clear করো ({remFacts.length})</button>
            )}
            {[10, 15, 20].filter((n) => n < t.facts.length).map((n) => (
              <button key={n} type="button" className="btn ghost" onClick={() => startQuiz(t.facts, n, `${t.t} · ${n} Q Quiz`, { v: 'topic', id, tab: 'quiz' }, 'topic:' + id)}>{n} Questions</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Learn({ t, store }) {
  const { st, toggleBm } = store;
  const [q, setQ] = useState('');
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState({});
  const k = q.trim().toLowerCase();
  const rows = k ? t.facts.filter((f) => (f.a + ' ' + f.b + ' ' + f.note).toLowerCase().includes(k)) : t.facts;
  // Long tables fold in blocks of CHUNK rows (＋/−); a search shows its matches unfolded.
  const chunks = [];
  for (let i = 0; i < t.facts.length; i += CHUNK) chunks.push(t.facts.slice(i, i + CHUNK));
  const fold = useFolds('sgk-learn', chunks.map((_, i) => t.id + '-' + i));
  const folded = !k && chunks.length > 1;
  const row = (f) => {
    const s = st.s[f.id];
    const masked = hide && !shown[f.id];
    const bmOn = st.bm.includes(f.id);
    return (
      <div key={f.id} className={'sg-tr' + (s ? (s[2] ? ' ok' : ' no') : '')} role="row">
        <span className="sg-a">{f.a}</span>
        <span className="sg-b">
          {masked ? <button className="sg-mask" onClick={() => setShown({ ...shown, [f.id]: 1 })}>Show</button> : <>{f.b}{f.note && <small>{f.note}</small>}</>}
        </span>
        <button className={'sg-star' + (bmOn ? ' on' : '')} title="Bookmark" aria-label="Bookmark" onClick={() => toggleBm(f.id)}>
          <Star size={13} strokeWidth={2} fill={bmOn ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>
    );
  };
  return (
    <div className="card sg-learn">
      <div className="sg-tools">
        <input className="sg-input" placeholder="এই list-এ খোঁজো…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sg-check"><input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setShown({}); }} /> Hide Answers</label>
        {folded && <FoldAll f={fold} />}
      </div>
      <div className="sg-table" role="table">
        <div className="sg-tr sg-th" role="row"><span>{t.h[0]}</span><span>{t.h[1]}</span><span /></div>
        {folded
          ? chunks.map((c, i) => {
              const fid = t.id + '-' + i;
              return (
                <div key={fid} className="sg-chunk">
                  <FoldHead open={fold.isOpen(fid)} onToggle={() => fold.toggle(fid)}>
                    {bn(i * CHUNK + 1)}–{bn(i * CHUNK + c.length)}<small>{c[0].a} … {c[c.length - 1].a}</small>
                  </FoldHead>
                  {fold.isOpen(fid) && c.map(row)}
                </div>
              );
            })
          : rows.map(row)}
        {!rows.length && <p className="note">কিছু পাওয়া যায়নি।</p>}
      </div>
    </div>
  );
}

function Cards({ facts, t, store }) {
  const [order, setOrder] = useState(() => facts.map((f) => f.id));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const f = FACT[order[i]];
  const tp = TOPIC[f.tp];
  const step = (d) => { setFlip(false); setI((v) => (v + d + order.length) % order.length); };
  const mark = (ok) => { store.recordCard(f.id, ok); step(1); };
  useEffect(() => {
    const h = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === ' ') { e.preventDefault(); setFlip((x) => !x); }
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
  return (
    <div className="sg-cardwrap">
      <p className="note">Card {bn(i + 1)} / {bn(order.length)} · Flip করতে <kbd>Space</kbd></p>
      <button className={'sg-flash' + (flip ? ' back' : '')} onClick={() => setFlip(!flip)}>
        <small>{flip ? tp.h[1] : tp.h[0]}</small>
        <b>{flip ? f.b : f.a}</b>
        {flip && f.note && <span>{f.note}</span>}
      </button>
      <div className="row sg-center">
        <button className="btn ghost" onClick={() => step(-1)}>← Prev</button>
        {flip ? (
          <>
            <button className="btn sg-no" onClick={() => mark(false)}>Don&apos;t Know</button>
            <button className="btn sg-yes" onClick={() => mark(true)}>Known ✓</button>
          </>
        ) : (
          <button className="btn" onClick={() => setFlip(true)}>Show Answer</button>
        )}
        <button className="btn ghost" onClick={() => step(1)}>Next →</button>
        <button className="btn ghost" onClick={() => { setOrder(shuffle(order)); setI(0); setFlip(false); }}><Shuffle size={13} strokeWidth={2} aria-hidden="true" /> Shuffle</button>
      </div>
    </div>
  );
}

function Mix({ startQuiz }) {
  const [sel, setSel] = useState(() => CATS.map((c) => c.id));
  const [n, setN] = useState(25);
  const pool = sel.flatMap(catFacts);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return (
    <div>
      <h1 className="sg-h1">Mixed Quiz</h1>
      <div className="card sg-setup">
        <h3>Categories
          <button className="link" onClick={() => setSel(CATS.map((c) => c.id))}>All</button>
          <button className="link" onClick={() => setSel([])}>None</button>
        </h3>
        <div className="sg-pills">
          {CATS.map((c) => (
            <button key={c.id} className={sel.includes(c.id) ? 'on' : ''} style={{ '--c': c.c }} onClick={() => toggle(c.id)}>
              <SgkCatIcon id={c.id} size={13} /> {c.t}
            </button>
          ))}
        </div>
        <h3>Questions</h3>
        <div className="sg-pills">
          {[10, 25, 50, 100].map((x) => <button key={x} className={n === x ? 'on' : ''} onClick={() => setN(x)}>{bn(x)}</button>)}
        </div>
        <div className="row">
          <button className="btn big" disabled={!pool.length} onClick={() => startQuiz(pool, Math.min(n, pool.length), `Mixed Quiz · ${bn(Math.min(n, pool.length))} Q`, { v: 'mix' })}>Start Quiz</button>
          <span className="note">{bn(pool.length)} Facts</span>
        </div>
      </div>
    </div>
  );
}

function Search({ store, go }) {
  const [q, setQ] = useState('');
  const k = q.trim().toLowerCase();
  const res = useMemo(() => (k.length < 2 ? [] : FACTS.filter((f) => (f.a + ' ' + f.b + ' ' + f.note).toLowerCase().includes(k)).slice(0, 150)), [k]);
  const fold = useFolds('sgk-search', TOPIC_IDS, () => true);
  return (
    <div>
      <h1 className="sg-h1">Search</h1>
      <div className="sg-tools">
        <input className="sg-input big" autoFocus placeholder="যেমন: Tagore, Geneva, Pulitzer, 1757…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="note">{k.length < 2 ? 'অন্তত 2টি character লেখো' : `${bn(res.length)} results${res.length === 150 ? ' (first 150)' : ''}`}</span>
        {res.length > 0 && <FoldAll f={fold} />}
      </div>
      <FactGroups ids={res.map((f) => f.id)} store={store} go={go} fold={fold} />
    </div>
  );
}

// Facts grouped by topic, each group folding with ＋/−. `go` (optional) adds a ↗ link to the topic.
function FactGroups({ ids, store, go, fold }) {
  const by = {};
  const order = [];
  ids.forEach((id) => {
    const tp = FACT[id].tp;
    if (!by[tp]) { by[tp] = []; order.push(tp); }
    by[tp].push(id);
  });
  return (
    <div className="sg-groups">
      {order.map((tp) => {
        const t = TOPIC[tp];
        return (
          <section key={tp} className="sg-group" style={{ '--c': t.c }}>
            <FoldHead open={fold.isOpen(tp)} onToggle={() => fold.toggle(tp)}
              extra={go && <button type="button" className="fold-go" title={t.t} aria-label={t.t} onClick={() => go({ v: 'topic', id: t.id })}>↗</button>}>
              <SgkTopicIcon id={t.id} cat={t.cat} size={13} /> {t.t}<small>{bn(by[tp].length)}</small>
            </FoldHead>
            {fold.isOpen(tp) && <FactList ids={by[tp]} store={store} />}
          </section>
        );
      })}
    </div>
  );
}

function FactList({ ids, store }) {
  const { st, toggleBm } = store;
  return (
    <div className="sg-table sg-results">
      {ids.map((id) => {
        const f = FACT[id];
        const bmOn = st.bm.includes(id);
        return (
          <div key={id} className="sg-tr">
            <span className="sg-a">{f.a}</span>
            <span className="sg-b">{f.b}{f.note && <small>{f.note}</small>}</span>
            <button className={'sg-star' + (bmOn ? ' on' : '')} aria-label="Bookmark" onClick={() => toggleBm(id)}>
              <Star size={13} strokeWidth={2} fill={bmOn ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function Revision({ store, wrongIds, startQuiz }) {
  const { st, reset } = store;
  const bm = st.bm.filter((id) => FACT[id]);
  const [list, setList] = useState('wrong');
  const ids = list === 'wrong' ? wrongIds : bm;
  const fold = useFolds('sgk-rev', TOPIC_IDS, () => true);
  return (
    <div>
      <h1 className="sg-h1">Revision</h1>
      <div className="tabs">
        <button className={list === 'wrong' ? 'on' : ''} onClick={() => setList('wrong')}><XCircle size={13} strokeWidth={2} aria-hidden="true" /> Mistakes ({bn(wrongIds.length)})</button>
        <button className={list === 'bm' ? 'on' : ''} onClick={() => setList('bm')}><Star size={13} strokeWidth={2} aria-hidden="true" /> Bookmarks ({bn(bm.length)})</button>
      </div>
      {ids.length ? (
        <>
          <div className="row sg-bar">
            <button className="btn" onClick={() => startQuiz(ids.map((id) => FACT[id]), Math.min(30, ids.length), list === 'wrong' ? 'Mistakes Quiz' : 'Bookmarks Quiz', { v: 'rev' })}>Quiz from List ({bn(Math.min(30, ids.length))})</button>
            <FoldAll f={fold} />
          </div>
          <FactGroups ids={ids} store={store} fold={fold} />
        </>
      ) : (
        <p className="card note">{list === 'wrong' ? 'এখনও কোনো ভুল নেই। Quiz দিলে ভুল উত্তরগুলো এখানে জমা হবে।' : 'Study list-এ Star icon চাপলে fact-টা এখানে save হবে।'}</p>
      )}
      <div className="row sg-reset">
        <button className="link" onClick={() => { if (confirm('সব Quiz Progress ও Bookmarks reset করবে? এটা undo করা যাবে না।')) reset(); }}>Progress Reset করো</button>
      </div>
    </div>
  );
}

function Quiz({ qs, title, examKey, store, onExit, onAgain, onRetryWrong }) {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState([]);
  const q = qs[i];
  const picked = ans[i];
  const rf = useFolds('sgk-review', ['bad', 'good']); // wrong answers open, right ones folded

  const choose = (o) => {
    if (picked !== undefined) return;
    const next = ans.slice();
    next[i] = o;
    setAns(next);
    store.record(q.fid, o === q.answer);
  };
  const next = () => {
    if (i + 1 >= qs.length) {
      const score = qs.filter((x, k) => ans[k] === x.answer).length;
      const scorePct = exactPct(score, qs.length);
      store.recordExam(examKey, scorePct);
      setI(qs.length);
    } else setI(i + 1);
  };

  useEffect(() => {
    if (!q) return;
    const h = (e) => {
      if (e.target.tagName === 'INPUT') return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= q.opts.length) choose(q.opts[n - 1]);
      if (e.key === 'Enter' && picked !== undefined) next();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  if (i >= qs.length) {
    const score = qs.filter((x, k) => ans[k] === x.answer).length;
    const p = exactPct(score, qs.length);
    const wrongFacts = qs.filter((x, k) => ans[k] !== x.answer).map((x) => x.fact);
    let scopePr = null, scopeLabel = '';
    if (examKey && examKey.startsWith('topic:')) {
      const tp = TOPIC[examKey.slice(6)];
      if (tp) { scopePr = topicProgress(store.st, tp); scopeLabel = 'Topic Progress'; }
    } else if (examKey && examKey.startsWith('sec:')) {
      const c = CAT[examKey.slice(4)];
      if (c) { scopePr = rollup(c.topics.map((tp) => topicProgress(store.st, tp))); scopeLabel = 'Section Progress'; }
    }
    const groups = [['bad', '✗ Wrong', false], ['good', '✓ Correct', true]]
      .map(([gid, label, want]) => [gid, label, qs.map((x, k) => k).filter((k) => (ans[k] === qs[k].answer) === want)])
      .filter((g) => g[2].length);
    return (
      <div>
        <h1 className="sg-h1">{title}</h1>
        <div className="card sg-score">
          <div className="score">{bn(score)}<small>/{bn(qs.length)}</small></div>
          <p className="lead">
            {scopePr?.done
              ? <><Trophy size={15} strokeWidth={2} aria-hidden="true" /> Quiz {bn(p)}% · {scopeLabel} 100% Complete ✓</>
              : `Quiz Score: ${bn(p)}% (${bn(score)}/${bn(qs.length)})`}
          </p>
          {scopePr && (
            <div className="qprog end">
              <div className="qp-row">
                <span>{scopeLabel}</span>
                <b className={scopePr.done ? 'pass' : ''}>{scopePr.cleared}/{scopePr.total} Facts · {scopePr.pctLabel}{scopePr.done ? ' ✓ Complete' : ''}</b>
              </div>
              <div className={'qp-bar' + (scopePr.done ? ' done' : '')}><i style={{ width: `${scopePr.bar}%` }} /></div>
            </div>
          )}
          <div className="row" style={{ flexWrap: 'wrap' }}>
            {wrongFacts.length > 0 && onRetryWrong && (
              <button className="btn" onClick={() => onRetryWrong(wrongFacts)}>Retry Wrong ({bn(wrongFacts.length)})</button>
            )}
            <button className="btn" onClick={onAgain}>{scopePr && !scopePr.done ? 'Next Batch (Remaining)' : 'Try Again (New Order)'}</button>
            <button className="btn ghost" onClick={onExit}>Back</button>
            {groups.length > 1 && <FoldAll f={rf} />}
          </div>
        </div>
        {groups.map(([gid, label, ks]) => (
          <section key={gid} className="sg-group">
            <FoldHead open={rf.isOpen(gid)} onToggle={() => rf.toggle(gid)}>{label}<small>{bn(ks.length)}</small></FoldHead>
            {rf.isOpen(gid) && ks.map((k) => {
              const x = qs[k];
              const ok = ans[k] === x.answer;
              return (
                <details key={k} className={'card review ' + (ok ? 'good' : 'bad')} open={!ok}>
                  <summary><b>{ok ? '✓' : '✗'}</b> {bn(k + 1)}. {x.text}</summary>
                  <p>{!ok && <>Your Answer: <s>{ans[k]}</s><br /></>}Correct: <b>{x.answer}</b></p>
                  <p className="note">{x.fact.a} → {x.fact.b}{x.note ? ` · ${x.note}` : ''}</p>
                </details>
              );
            })}
          </section>
        ))}
      </div>
    );
  }

  const tp = TOPIC[q.fact.tp];
  const ok = picked === q.answer;
  return (
    <div style={{ '--c': tp.c }}>
      <div className="sg-qtop">
        <button className="link" onClick={onExit}>← Exit</button>
        <span className="note">{title}</span>
      </div>
      <div className="bar sg-qbar"><i style={{ width: (100 * i) / qs.length + '%' }} /></div>
      <div className="card qcard">
        <div className="qhead">
          <span className="tag">{bn(i + 1)} / {bn(qs.length)}</span>
          <span className="tag"><SgkTopicIcon id={tp.id} cat={tp.cat} size={12} /> {tp.t}</span>
        </div>
        <p className="qtext">{q.text}</p>
        <div className="opts sg-opts">
          {q.opts.map((o, k) => {
            const cls = picked === undefined ? '' : o === q.answer ? ' right' : o === picked ? ' wrong' : ' dim';
            return (
              <button key={o} className={'opt' + cls} disabled={picked !== undefined} onClick={() => choose(o)}>
                <kbd>{k + 1}</kbd><span>{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== undefined && (
          <div className={'result ' + (ok ? 'good' : 'bad')}>
            <div className="rhead">
              <b>{ok ? 'সঠিক! ✓' : 'ভুল ✗'}</b>
              <button className="btn" onClick={next}>{i + 1 >= qs.length ? 'See Result' : 'Next Question →'} <kbd>Enter</kbd></button>
            </div>
            <p className="sg-explain"><b>{q.fact.a}</b> → {q.fact.b}{q.note && <><br /><span className="note">{q.note}</span></>}</p>
          </div>
        )}
      </div>
    </div>
  );
}
