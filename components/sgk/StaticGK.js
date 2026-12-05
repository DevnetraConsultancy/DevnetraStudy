'use client';
import SideDock, { BurgerButton, DrawerCloseButton, useMobileDrawer } from '../SideDock';
import { useFolds, FoldAll, FoldHead } from '../Fold';
import { SgkCatIcon, SgkTopicIcon, TabIcon } from '../StudyIcons';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Dices, Home as HomeIcon,
  Repeat, Search as SearchIcon, SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATS, TOPICS, TOPIC, FACTS, FACT, makeQuiz, shuffle } from '../../lib/sgk';

const KEY = 'sgk-v1';
const bn = (n) => String(n);
const CAT = Object.fromEntries(CATS.map((c) => [c.id, c]));
const catFacts = (id) => CAT[id].topics.flatMap((t) => t.facts);
const TOPIC_IDS = TOPICS.map((t) => t.id);
const CHUNK = 15; // a topic's fact table folds in blocks of this many rows

// Progress lives in this browser only: s[factId] = [right, wrong, lastWasRight], bm = bookmarked ids.
function useStore() {
  const [st, setSt] = useState({ s: {}, bm: [], quizzes: 0 });
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v) setSt({ s: v.s || {}, bm: v.bm || [], quizzes: v.quizzes || 0 });
    } catch {}
  }, []);
  const save = (fn) =>
    setSt((p) => {
      const n = fn(p);
      try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
      return n;
    });
  return {
    st,
    record: (fid, ok) => save((p) => {
      const [c, w] = p.s[fid] || [0, 0, 0];
      return { ...p, s: { ...p.s, [fid]: ok ? [c + 1, w, 1] : [c, w + 1, 0] } };
    }),
    toggleBm: (fid) => save((p) => ({ ...p, bm: p.bm.includes(fid) ? p.bm.filter((x) => x !== fid) : [...p.bm, fid] })),
    quizDone: () => save((p) => ({ ...p, quizzes: p.quizzes + 1 })),
    reset: () => save(() => ({ s: {}, bm: [], quizzes: 0 })),
  };
}

const mastered = (s, f) => { const v = s[f.id]; return v && v[2] === 1 && v[0] > v[1]; };
const pct = (s, facts) => (facts.length ? Math.round((100 * facts.filter((f) => mastered(s, f)).length) / facts.length) : 0);

export default function StaticGK() {
  const store = useStore();
  const { st } = store;
  const [view, setView] = useState({ v: 'home' });
  const { mobOpen, setMobOpen, closeMob, toggleBurger } = useMobileDrawer();
  const mainRef = useRef(null);
  const go = (v) => { setView(v); closeMob(); requestAnimationFrame(() => window.scrollTo({ top: 0 })); };

  const seen = Object.keys(st.s).length;
  const right = Object.values(st.s).reduce((a, v) => a + v[0], 0);
  const tried = Object.values(st.s).reduce((a, v) => a + v[0] + v[1], 0);
  const acc = tried ? Math.round((100 * right) / tried) : 0;
  const wrongIds = Object.entries(st.s).filter(([id, v]) => v[2] === 0 && FACT[id]).map(([id]) => id);

  const startQuiz = (facts, n, title, back) => go({ v: 'quiz', qs: makeQuiz(facts, n), title, back });

  const navCat = view.v === 'cat' ? view.id : view.v === 'topic' ? TOPIC[view.id].cat : null;
  const activeTopic = view.v === 'topic' ? view.id : null;
  const f = useFolds('sgk', CATS.map((c) => c.id));
  const navItems = [
    { k: 'home', t: 'হোম', Icon: HomeIcon, on: view.v === 'home', go: () => go({ v: 'home' }) },
    { k: 'mix', t: 'মিশ্র কুইজ', Icon: Dices, on: view.v === 'mix', go: () => go({ v: 'mix' }) },
    { k: 'search', t: 'খুঁজুন', Icon: SearchIcon, on: view.v === 'search', go: () => go({ v: 'search' }) },
    { k: 'rev', t: 'রিভিশন', Icon: Repeat, on: view.v === 'rev', go: () => go({ v: 'rev' }), n: wrongIds.length + st.bm.length },
  ];

  const topTitle = view.v === 'topic' ? TOPIC[view.id].t
    : view.v === 'cat' ? CAT[view.id].t
    : view.v === 'quiz' ? view.title
    : view.v === 'mix' ? 'মিশ্র কুইজ'
    : view.v === 'search' ? 'খুঁজুন'
    : view.v === 'rev' ? 'রিভিশন'
    : 'স্ট্যাটিক জিকে';
  const topSub = view.v === 'topic' ? CAT[TOPIC[view.id].cat].t : 'Static GK · Learn & Quiz';

  return (
    <div className={'shell sgk' + (mobOpen ? ' nav-open' : '')}>
      <aside className="side">
        <div className="shead">
          <button type="button" className="logo" onClick={() => go({ v: 'home' })}>
            <span className="logo-mark"><BookOpen size={17} strokeWidth={2} aria-hidden="true" /></span>
            <span className="logo-tx"><b>স্ট্যাটিক জিকে</b><small>শিখুন ও কুইজ</small></span>
          </button>
          <FoldAll f={f} className="side-fa" />
          <DrawerCloseButton onClick={closeMob} />
        </div>

        <div className="me">
          <div className="me-top"><b>অগ্রগতি</b><span>{pct(st.s, FACTS)}%</span></div>
          <div className="bar"><i style={{ width: pct(st.s, FACTS) + '%' }} /></div>
          <div className="me-bot"><span>{seen}/{FACTS.length} তথ্য</span><span>সঠিক {acc}%</span></div>
        </div>

        <nav>
          {navItems.map((n) => (
            <button key={n.k} type="button" className={n.on ? 'on' : ''} onClick={n.go}>
              <em><n.Icon size={14} strokeWidth={1.9} aria-hidden="true" /></em>
              <span className="ntx">{n.t}</span>
              {n.n ? <small>{n.n}</small> : null}
            </button>
          ))}
          {CATS.map((c) => {
            const open = f.isOpen(c.id) || navCat === c.id;
            return (
              <div key={c.id} className="sg-navcat nav-grp">
                <button type="button" className="fold-t" aria-expanded={open} onClick={() => f.toggle(c.id)}>
                  <i className="pl-dot" style={{ background: c.c }} />
                  <span>{c.t}</span>
                  <small>{pct(st.s, catFacts(c.id))}%</small>
                  <i aria-hidden="true">{open ? '−' : '＋'}</i>
                </button>
                {open && c.topics.map((tp) => (
                  <button key={tp.id} type="button" className={activeTopic === tp.id ? 'on' : ''} onClick={() => go({ v: 'topic', id: tp.id })}>
                    <em style={{ color: activeTopic === tp.id ? 'currentColor' : c.c }}><SgkTopicIcon id={tp.id} cat={c.id} size={13} /></em>
                    <span className="ntx">{tp.t}</span>
                    <small>{tp.facts.length}</small>
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        <SideDock current="sgk" onMobileToggle={() => setMobOpen((v) => !v)} />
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
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" /> হোম
            </button>
          )}
        </header>

        <main className="main" ref={mainRef}>
          {view.v === 'home' && <Home st={st} acc={acc} wrongN={wrongIds.length + st.bm.length} go={go} startQuiz={startQuiz} f={f} />}
          {view.v === 'cat' && <Cat id={view.id} st={st} go={go} startQuiz={startQuiz} />}
          {view.v === 'topic' && <Topic key={view.id} id={view.id} tab={view.tab || 'learn'} store={store} go={go} startQuiz={startQuiz} />}
          {view.v === 'mix' && <Mix startQuiz={startQuiz} />}
          {view.v === 'search' && <Search store={store} go={go} />}
          {view.v === 'rev' && <Revision store={store} wrongIds={wrongIds} startQuiz={startQuiz} />}
          {view.v === 'quiz' && (
            <Quiz key={view.qs.map((q) => q.fid).join()} qs={view.qs} title={view.title} store={store}
              onExit={() => go(view.back || { v: 'home' })}
              onAgain={() => startQuiz(view.qs.map((q) => FACT[q.fid]), view.qs.length, view.title, view.back)} />
          )}
        </main>
      </div>
    </div>
  );
}

function Home({ st, acc, wrongN, go, startQuiz, f }) {
  return (
    <>
      <section className="hero">
        <div className="hero-t">
          <h1>স্ট্যাটিক জিকে</h1>
          <p>WBCS · SSC · Railway · UPSC — {TOPICS.length}টি টপিক, {FACTS.length}+ তথ্য, ফ্ল্যাশকার্ড ও কুইজ</p>
        </div>
        <div className="hero-r">
          <div className="stats">
            <div><b>{FACTS.length}</b><span>তথ্য</span></div>
            <div><b>{TOPICS.length}</b><span>টপিক</span></div>
            <div><b>{Object.keys(st.s).length}</b><span>অনুশীলিত</span></div>
            <div><b>{acc}%</b><span>সঠিক</span></div>
          </div>
          <button type="button" className="btn cta" onClick={() => startQuiz(FACTS, 20, 'মিশ্র কুইজ · 20টি প্রশ্ন', { v: 'home' })}>
            <span>২০ প্রশ্নের কুইজ</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <FoldAll f={f} />
        </div>
      </section>

      <div className="sg-quick">
        <button type="button" className="qpill" onClick={() => go({ v: 'mix' })}>
          <span className="qpill-ic"><SlidersHorizontal size={14} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>কাস্টম কুইজ</b>
        </button>
        <button type="button" className="qpill" onClick={() => go({ v: 'search' })}>
          <span className="qpill-ic"><SearchIcon size={14} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>সব তথ্যে খুঁজুন</b>
        </button>
        <button type="button" className="qpill" onClick={() => go({ v: 'rev' })}>
          <span className="qpill-ic"><Repeat size={14} strokeWidth={1.9} aria-hidden="true" /></span>
          <b>রিভিশন {wrongN > 0 ? `(${wrongN})` : ''}</b>
        </button>
      </div>

      {CATS.map((c) => (
        <section key={c.id} className="dn-sec sg-catsec" style={{ '--c': c.c }}>
          <FoldHead open={f.isOpen(c.id)} onToggle={() => f.toggle(c.id)}
            extra={
              <button type="button" className="fold-go" title={c.t + ' — সব দেখুন'} aria-label={c.t + ' — সব দেখুন'} onClick={() => go({ v: 'cat', id: c.id })}>
                <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            }>
            <span className="sg-cat-ic" style={{ color: c.c }}><SgkCatIcon id={c.id} size={15} /></span>
            <span>{c.t}</span>
            <small>{c.topics.length} টপিক · {catFacts(c.id).length} তথ্য</small>
          </FoldHead>
          {f.isOpen(c.id) && <div className="grid">
            {c.topics.map((t) => <TopicCard key={t.id} t={t} st={st} go={go} />)}
          </div>}
        </section>
      ))}
    </>
  );
}

function TopicCard({ t, st, go }) {
  const p = pct(st.s, t.facts);
  return (
    <button type="button" className="card chap" style={{ '--c': t.c }} onClick={() => go({ v: 'topic', id: t.id })}>
      <span className="chap-icon"><SgkTopicIcon id={t.id} cat={t.cat} size={15} /></span>
      <span className="chap-name"><b>{t.t}</b><small>{t.facts.length}টি তথ্য</small></span>
      <span className="chap-meta"><span className="bar"><i style={{ width: p + '%' }} /></span><small>{p}%</small></span>
    </button>
  );
}

function Cat({ id, st, go, startQuiz }) {
  const c = CAT[id];
  const facts = catFacts(id);
  return (
    <div style={{ '--c': c.c }}>
      <div className="chead">
        <span className="chap-icon"><SgkCatIcon id={c.id} size={17} /></span>
        <div><h1>{c.t}</h1><p className="note">{c.topics.length}টি টপিক · {facts.length}টি তথ্য · আয়ত্ত {pct(st.s, facts)}%</p></div>
        <button type="button" className="btn" onClick={() => startQuiz(facts, 15, `${c.t} · মিশ্র কুইজ`, { v: 'cat', id })}>১৫টি প্রশ্নের কুইজ</button>
      </div>
      <div className="grid">{c.topics.map((t) => <TopicCard key={t.id} t={t} st={st} go={go} />)}</div>
    </div>
  );
}

function Topic({ id, tab, store, go, startQuiz }) {
  const t = TOPIC[id];
  const { st } = store;
  const setTab = (x) => go({ v: 'topic', id, tab: x });
  return (
    <div style={{ '--c': t.c }}>
      <div className="chead">
        <span className="chap-icon"><SgkTopicIcon id={t.id} cat={t.cat} size={17} /></span>
        <div>
          <h1>{t.t}</h1>
          <p className="note"><button type="button" className="sg-crumb" onClick={() => go({ v: 'cat', id: t.cat })}>{CAT[t.cat].t}</button> · {t.facts.length}টি তথ্য · আয়ত্ত {pct(st.s, t.facts)}%</p>
        </div>
      </div>
      <div className="tabs">
        {[['learn', 'শিখুন'], ['cards', 'ফ্ল্যাশকার্ড'], ['quiz', 'কুইজ']].map(([k, l]) => (
          <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            <TabIcon id={k} size={13} /> {l}
          </button>
        ))}
      </div>
      {tab === 'learn' && <Learn t={t} store={store} />}
      {tab === 'cards' && <Cards key={id} facts={t.facts} t={t} store={store} />}
      {tab === 'quiz' && (
        <div className="card sg-setup">
          <h3>প্রশ্নের সংখ্যা</h3>
          <div className="row">
            {[10, 20].filter((n) => n < t.facts.length).map((n) => (
              <button key={n} type="button" className="btn" onClick={() => startQuiz(t.facts, n, `${t.t} · ${n}টি প্রশ্ন`, { v: 'topic', id, tab: 'quiz' })}>{n}টি প্রশ্ন</button>
            ))}
            <button type="button" className="btn ghost" onClick={() => startQuiz(t.facts, t.facts.length, `${t.t} · সব প্রশ্ন`, { v: 'topic', id, tab: 'quiz' })}>সবগুলি ({t.facts.length})</button>
            {t.facts.some((f) => !mastered(st.s, f)) && (
              <button type="button" className="btn ghost" onClick={() => { const left = t.facts.filter((f) => !mastered(st.s, f)); startQuiz(left, Math.min(20, left.length), `${t.t} · যেগুলি এখনও আয়ত্ত হয়নি`, { v: 'topic', id, tab: 'quiz' }); }}>শুধু অনায়ত্ত</button>
            )}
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
    return (
      <div key={f.id} className={'sg-tr' + (s ? (s[2] ? ' ok' : ' no') : '')} role="row">
        <span className="sg-a">{f.a}</span>
        <span className="sg-b">
          {masked ? <button className="sg-mask" onClick={() => setShown({ ...shown, [f.id]: 1 })}>দেখুন</button> : <>{f.b}{f.note && <small>{f.note}</small>}</>}
        </span>
        <button className={'sg-star' + (st.bm.includes(f.id) ? ' on' : '')} title="বুকমার্ক" aria-label="বুকমার্ক" onClick={() => toggleBm(f.id)}>★</button>
      </div>
    );
  };
  return (
    <div className="card sg-learn">
      <div className="sg-tools">
        <input className="sg-input" placeholder="এই তালিকায় খুঁজুন…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sg-check"><input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setShown({}); }} /> উত্তর লুকান</label>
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
        {!rows.length && <p className="note">কিছু পাওয়া যায়নি।</p>}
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
  const mark = (ok) => { store.record(f.id, ok); step(1); };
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
      <p className="note">কার্ড {bn(i + 1)} / {bn(order.length)} · উল্টাতে <kbd>Space</kbd></p>
      <button className={'sg-flash' + (flip ? ' back' : '')} onClick={() => setFlip(!flip)}>
        <small>{flip ? tp.h[1] : tp.h[0]}</small>
        <b>{flip ? f.b : f.a}</b>
        {flip && f.note && <span>{f.note}</span>}
      </button>
      <div className="row sg-center">
        <button className="btn ghost" onClick={() => step(-1)}>← আগের</button>
        {flip ? (
          <>
            <button className="btn sg-no" onClick={() => mark(false)}>জানতাম না</button>
            <button className="btn sg-yes" onClick={() => mark(true)}>জানতাম ✓</button>
          </>
        ) : (
          <button className="btn" onClick={() => setFlip(true)}>উত্তর দেখুন</button>
        )}
        <button className="btn ghost" onClick={() => step(1)}>পরের →</button>
        <button className="btn ghost" onClick={() => { setOrder(shuffle(order)); setI(0); setFlip(false); }}>🔀 এলোমেলো</button>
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
      <h1 className="sg-h1">মিশ্র কুইজ</h1>
      <div className="card sg-setup">
        <h3>বিভাগ
          <button className="link" onClick={() => setSel(CATS.map((c) => c.id))}>সব</button>
          <button className="link" onClick={() => setSel([])}>কোনোটিই নয়</button>
        </h3>
        <div className="sg-pills">
          {CATS.map((c) => (
            <button key={c.id} className={sel.includes(c.id) ? 'on' : ''} style={{ '--c': c.c }} onClick={() => toggle(c.id)}>{c.icon} {c.t}</button>
          ))}
        </div>
        <h3>প্রশ্নের সংখ্যা</h3>
        <div className="sg-pills">
          {[10, 25, 50, 100].map((x) => <button key={x} className={n === x ? 'on' : ''} onClick={() => setN(x)}>{bn(x)}</button>)}
        </div>
        <div className="row">
          <button className="btn big" disabled={!pool.length} onClick={() => startQuiz(pool, Math.min(n, pool.length), `মিশ্র কুইজ · ${bn(Math.min(n, pool.length))}টি প্রশ্ন`, { v: 'mix' })}>শুরু করুন</button>
          <span className="note">{bn(pool.length)}টি তথ্য</span>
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
      <h1 className="sg-h1">খুঁজুন</h1>
      <div className="sg-tools">
        <input className="sg-input big" autoFocus placeholder="যেমন: Tagore, Geneva, পুলিৎজার, 1757…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="note">{k.length < 2 ? 'অন্তত দুটি অক্ষর লিখুন' : `${bn(res.length)}টি ফলাফল${res.length === 150 ? ' (প্রথম ১৫০টি)' : ''}`}</span>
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
              {t.icon} {t.t}<small>{bn(by[tp].length)}</small>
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
        return (
          <div key={id} className="sg-tr">
            <span className="sg-a">{f.a}</span>
            <span className="sg-b">{f.b}{f.note && <small>{f.note}</small>}</span>
            <button className={'sg-star' + (st.bm.includes(id) ? ' on' : '')} aria-label="বুকমার্ক" onClick={() => toggleBm(id)}>★</button>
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
      <h1 className="sg-h1">রিভিশন</h1>
      <div className="tabs">
        <button className={list === 'wrong' ? 'on' : ''} onClick={() => setList('wrong')}>❌ ভুল হয়েছে ({bn(wrongIds.length)})</button>
        <button className={list === 'bm' ? 'on' : ''} onClick={() => setList('bm')}>★ বুকমার্ক ({bn(bm.length)})</button>
      </div>
      {ids.length ? (
        <>
          <div className="row sg-bar">
            <button className="btn" onClick={() => startQuiz(ids.map((id) => FACT[id]), Math.min(30, ids.length), list === 'wrong' ? 'ভুলগুলির কুইজ' : 'বুকমার্কের কুইজ', { v: 'rev' })}>এগুলি দিয়ে কুইজ ({bn(Math.min(30, ids.length))})</button>
            <FoldAll f={fold} />
          </div>
          <FactGroups ids={ids} store={store} fold={fold} />
        </>
      ) : (
        <p className="card note">{list === 'wrong' ? 'এখনও কোনো ভুল নেই। কুইজ দিলে ভুল উত্তরগুলি এখানে জমা হবে।' : 'শিখুন তালিকা বা ফলাফলে ★ চাপলে তথ্যটি এখানে জমা হবে।'}</p>
      )}
      <div className="row sg-reset">
        <button className="link" onClick={() => { if (confirm('এই ব্রাউজারে রাখা সব অগ্রগতি ও বুকমার্ক মুছে যাবে। নিশ্চিত?')) reset(); }}>সব অগ্রগতি মুছুন</button>
      </div>
    </div>
  );
}

function Quiz({ qs, title, store, onExit, onAgain }) {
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
    if (i + 1 >= qs.length) { store.quizDone(); setI(qs.length); } else setI(i + 1);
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
    const p = Math.round((100 * score) / qs.length);
    const groups = [['bad', '✗ ভুল', false], ['good', '✓ সঠিক', true]]
      .map(([gid, label, want]) => [gid, label, qs.map((x, k) => k).filter((k) => (ans[k] === qs[k].answer) === want)])
      .filter((g) => g[2].length);
    return (
      <div>
        <h1 className="sg-h1">{title}</h1>
        <div className="card sg-score">
          <div className="score">{bn(score)}<small>/{bn(qs.length)}</small></div>
          <p className="lead">{p >= 80 ? 'দারুণ! 🎉' : p >= 50 ? 'ভালো, আরেকটু অনুশীলন করুন।' : 'আবার পড়ে নিয়ে চেষ্টা করুন।'} সঠিক {bn(p)}%</p>
          <div className="row">
            <button className="btn" onClick={onAgain}>আবার (নতুন ক্রমে)</button>
            <button className="btn ghost" onClick={onExit}>ফিরে যান</button>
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
                  <p>{!ok && <>আপনার উত্তর: <s>{ans[k]}</s><br /></>}সঠিক উত্তর: <b>{x.answer}</b></p>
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
        <button className="link" onClick={onExit}>← বেরিয়ে যান</button>
        <span className="note">{title}</span>
      </div>
      <div className="bar sg-qbar"><i style={{ width: (100 * i) / qs.length + '%' }} /></div>
      <div className="card qcard">
        <div className="qhead">
          <span className="tag">{bn(i + 1)} / {bn(qs.length)}</span>
          <span className="tag">{tp.icon} {tp.t}</span>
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
              <button className="btn" onClick={next}>{i + 1 >= qs.length ? 'ফলাফল দেখুন' : 'পরের প্রশ্ন →'} <kbd>Enter</kbd></button>
            </div>
            <p className="sg-explain"><b>{q.fact.a}</b> → {q.fact.b}{q.note && <><br /><span className="note">{q.note}</span></>}</p>
          </div>
        )}
      </div>
    </div>
  );
}
