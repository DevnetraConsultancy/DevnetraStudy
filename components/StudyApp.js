'use client';
import SideDock, { BurgerButton, DrawerCloseButton, useMobileDrawer } from './SideDock';
import { useFolds, FoldAll, FoldHead } from './Fold';
import { BadgeIcon, ChapterIcon, TabIcon } from './StudyIcons';
import { ArrowLeft, ArrowRight, Brain, Calculator, Flame, Home as HomeIcon, Zap } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { pick } from '../lib/util';

// Shared shell for generator-based subjects (Math, Reasoning).
// cfg: { key, sections, name: [title, sub], title, sub, dock, cls }
const Cfg = createContext(null);
const blank = { xp: 0, day: '', streak: 0, stats: {}, best: {}, read: {}, flags: {}, games: {} };
const dstr = (d) => d.toLocaleDateString('en-CA');
const today = () => dstr(new Date());
const yesterday = () => dstr(new Date(Date.now() - 864e5));
const TITLES = ['শিক্ষানবিশ', 'শিক্ষার্থী', 'অনুশীলনকারী', 'যোদ্ধা', 'দক্ষ', 'বিশেষজ্ঞ', 'মাস্টার', 'চ্যাম্পিয়ন'];
const XP_PER_LEVEL = 200;
const LVL = { 1: 'সহজ', 2: 'মাঝারি', 3: 'কঠিন' };

const mastered = (s) => !!s && s.c >= 5 && s.c / (s.c + s.w) >= 0.7;
const chDone = (save, ch) => ch.types.filter((t) => mastered(save.stats[ch.id]?.[t.id])).length;
const totals = (save) => {
  let c = 0, w = 0;
  for (const a of Object.values(save.stats)) for (const s of Object.values(a)) { c += s.c; w += s.w; }
  return { c, w };
};
const liveStreak = (s) => (s.day === today() || s.day === yesterday() ? s.streak : 0);

const makeBadges = (CHAPTERS) => [
  { id: 'first', n: 'প্রথম সঠিক উত্তর', t: (s) => totals(s).c >= 1 },
  { id: 'combo', n: 'টানা ৫টি সঠিক', t: (s) => !!s.flags.combo5 },
  { id: 'c50', n: '৫০টি সঠিক উত্তর', t: (s) => totals(s).c >= 50 },
  { id: 'c200', n: '২০০টি সঠিক উত্তর', t: (s) => totals(s).c >= 200 },
  { id: 'perfect', n: 'কুইজে ১০/১০', t: (s) => !!s.flags.perfect },
  { id: 'streak3', n: '৩ দিনের স্ট্রিক', t: (s) => s.streak >= 3 },
  { id: 'boss', n: 'প্রথম বস জয়', t: (s) => !!s.flags.boss },
  { id: 'master', n: 'একটি অধ্যায় মাস্টার', t: (s) => CHAPTERS.some((ch) => chDone(s, ch) === ch.types.length) },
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

export default function StudyApp({ cfg }) {
  const KEY = cfg.key, SECTIONS = cfg.sections;
  const [ctx] = useState(() => {
    const CHAPTERS = SECTIONS.flatMap((s) => s.chapters);
    return { KEY: cfg.dock || KEY, cfg, CHAPTERS, SECTIONS, BADGES: makeBadges(CHAPTERS) };
  });
  const { CHAPTERS, BADGES } = ctx;
  // One fold state for the home sections and the matching sidebar groups.
  const f = useFolds(cfg.dock || KEY, [...SECTIONS.map((s) => s.bn), 'weak', 'badges']);
  const { mobOpen, setMobOpen, closeMob, toggleBurger } = useMobileDrawer();
  const [save, setSave] = useState(blank);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState({ v: 'home' });
  const [lang, setLang] = useState('en');
  const [toast, setToast] = useState(null);
  const prevBadges = useRef(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s) setSave({ ...blank, ...s });
      const l = localStorage.getItem(KEY + '-lang');
      if (l) setLang(l);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(save));
      localStorage.setItem(KEY + '-lang', lang);
    } catch {}
    const now = BADGES.filter((b) => b.t(save)).map((b) => b.id);
    if (prevBadges.current) {
      const fresh = BADGES.find((b) => now.includes(b.id) && !prevBadges.current.includes(b.id));
      if (fresh) setToast(fresh);
    }
    prevBadges.current = now;
  }, [save, lang, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const mut = (fn) => setSave((s) => { const n = structuredClone(s); fn(n); return n; });
  const goHome = () => { setView({ v: 'home' }); closeMob(); window.scrollTo(0, 0); };
  const go = (id, tab = 'learn', type) => { setView({ v: 'chap', id, tab, type }); closeMob(); window.scrollTo(0, 0); };
  const level = Math.floor(save.xp / XP_PER_LEVEL) + 1;
  const ch = view.v === 'chap' ? CHAPTERS.find((c) => c.id === view.id) : null;
  const BrandIcon = cfg.dock === 'rsn' ? Brain : Calculator;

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
          <div className="me-top"><b>লেভেল {level}</b><span>{TITLES[Math.min(level - 1, TITLES.length - 1)]}</span></div>
          <div className="bar"><i style={{ width: `${((save.xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100}%` }} /></div>
          <div className="me-bot">
            <span><Zap size={12} strokeWidth={2} aria-hidden="true" /> {save.xp} XP</span>
            <span><Flame size={12} strokeWidth={2} aria-hidden="true" /> {liveStreak(save)} দিন</span>
          </div>
        </div>

        <nav>
          <button type="button" className={view.v === 'home' ? 'on' : ''} onClick={goHome}>
            <em><HomeIcon size={14} strokeWidth={1.9} aria-hidden="true" /></em>
            <span className="ntx">হোম</span>
          </button>
          {SECTIONS.map((s) => (
            <div key={s.bn} className="nav-grp">
              <h5>
                <button type="button" className="fold-t" aria-expanded={f.isOpen(s.bn)} onClick={() => f.toggle(s.bn)}>
                  <span>{s.bn}</span>
                  <small>{s.chapters.length}</small>
                  <i aria-hidden="true">{f.isOpen(s.bn) ? '−' : '＋'}</i>
                </button>
              </h5>
              {(f.isOpen(s.bn) || s.chapters.some((c) => c.id === ch?.id)) && s.chapters.map((c) => (
                <button key={c.id} type="button" className={ch?.id === c.id ? 'on' : ''} onClick={() => go(c.id)}>
                  <em style={{ color: ch?.id === c.id ? 'currentColor' : c.color }}><ChapterIcon id={c.id} subject={cfg.dock} size={14} /></em>
                  <span className="ntx">{c.bn}</span>
                  <small>{chDone(save, c)}/{c.types.length}</small>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="side-foot">
          <div className="seg" title="প্রশ্নের ভাষা">
            <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
            <button type="button" className={lang === 'bn' ? 'on' : ''} onClick={() => setLang('bn')}>বাংলা</button>
          </div>
          <button type="button" className="link" onClick={() => { if (confirm('সব অগ্রগতি মুছে নতুন করে শুরু করবে? এটা ফেরানো যাবে না।')) setSave(blank); }}>অগ্রগতি মুছে ফেলো</button>
        </div>
        <SideDock current={cfg.dock} onMobileToggle={() => setMobOpen((v) => !v)} />
      </aside>

      <div className="dn-scrim" onClick={closeMob} aria-hidden="true" />

      <div className="dn-col">
        <header className="dn-top">
          <BurgerButton onClick={toggleBurger} />
          <div className="dn-ttl">
            <strong>{ch ? ch.bn : cfg.title}</strong>
            <small>{ch ? ch.en : cfg.name[1]}</small>
          </div>
          {ch && (
            <button type="button" className="dn-topbtn" onClick={goHome}>
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" /> হোম
            </button>
          )}
        </header>

        <main className="main">
          {!ready ? null : ch ? (
            <Chapter key={ch.id} ch={ch} view={view} setView={setView} save={save} mut={mut} lang={lang} />
          ) : (
            <Home save={save} go={go} level={level} f={f} />
          )}
        </main>
      </div>

      {toast && (
        <div className="toast">
          <span className="toast-ic"><BadgeIcon id={toast.id} size={20} /></span>
          <div><small>নতুন ব্যাজ!</small><b>{toast.n}</b></div>
        </div>
      )}
    </div>
    </Cfg.Provider>
  );
}

function Home({ save, go, level, f }) {
  const { cfg, CHAPTERS, SECTIONS, BADGES } = useContext(Cfg);
  const t = totals(save), acc = t.c + t.w ? Math.round((t.c / (t.c + t.w)) * 100) : 0;
  const weak = [];
  for (const ch of CHAPTERS) for (const ty of ch.types) {
    const s = save.stats[ch.id]?.[ty.id];
    if (s && s.c + s.w >= 3 && s.c / (s.c + s.w) < 0.6) weak.push({ ch, ty, s });
  }
  const next = CHAPTERS.find((c) => chDone(save, c) < c.types.length) || CHAPTERS[0];
  return (
    <>
      <section className="hero">
        <div className="hero-t">
          <h1>{cfg.title}</h1>
          <p>{cfg.sub}</p>
        </div>
        <div className="hero-r">
          <div className="stats">
            <div><b>{level}</b><span>লেভেল</span></div>
            <div><b>{t.c}</b><span>সঠিক</span></div>
            <div><b>{acc}%</b><span>নির্ভুলতা</span></div>
            <div><b>{liveStreak(save)}</b><span>স্ট্রিক</span></div>
          </div>
          <button type="button" className="btn cta" onClick={() => go(next.id, t.c ? 'practice' : 'learn')}>
            <span>{t.c ? 'চালিয়ে যাও' : 'শুরু করো'}: {next.bn}</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <FoldAll f={f} />
        </div>
      </section>

      {SECTIONS.map((s) => (
        <section key={s.bn} className="dn-sec">
          <FoldHead open={f.isOpen(s.bn)} onToggle={() => f.toggle(s.bn)}>
            <span>{s.bn}</span><small>{s.chapters.length}</small>
          </FoldHead>
          {f.isOpen(s.bn) && <div className="grid">
            {s.chapters.map((c) => {
              const d = chDone(save, c), n = c.types.length;
              return (
                <button key={c.id} type="button" className="card chap" style={{ '--c': c.color }} onClick={() => go(c.id)}>
                  <span className="chap-icon"><ChapterIcon id={c.id} subject={cfg.dock} size={15} /></span>
                  <span className="chap-name"><b>{c.bn}</b><small>{c.en}</small></span>
                  <span className="chap-meta">
                    <span className="bar"><i style={{ width: `${(d / n) * 100}%` }} /></span>
                    <small>{d}/{n}{save.best[c.id] != null ? ` · ${save.best[c.id]}/10` : ''}</small>
                  </span>
                </button>
              );
            })}
          </div>}
        </section>
      ))}

      {weak.length > 0 && (
        <section className="dn-sec">
          <FoldHead open={f.isOpen('weak')} onToggle={() => f.toggle('weak')}>
            <span>দুর্বল জায়গা</span><small>{Math.min(weak.length, 6)}</small>
          </FoldHead>
          {f.isOpen('weak') && <div className="chips">
            {weak.slice(0, 6).map(({ ch, ty, s }) => (
              <button key={ch.id + ty.id} type="button" className="chip" onClick={() => go(ch.id, 'practice', ty.id)}>
                <b>{ty.bn}</b><small>{ch.bn} · {s.c}/{s.c + s.w} সঠিক</small>
              </button>
            ))}
          </div>}
        </section>
      )}

      <section className="dn-sec">
        <FoldHead open={f.isOpen('badges')} onToggle={() => f.toggle('badges')}>
          <span>ব্যাজ</span><small>{BADGES.filter((b) => b.t(save)).length}/{BADGES.length}</small>
        </FoldHead>
        {f.isOpen('badges') && <div className="badges">
          {BADGES.map((b) => (
            <div key={b.id} className={'badge' + (b.t(save) ? ' got' : '')}>
              <span className="badge-ic"><BadgeIcon id={b.id} size={15} /></span>
              <small>{b.n}</small>
            </div>
          ))}
        </div>}
      </section>
    </>
  );
}

const ALL_TABS = [['learn', 'শেখো'], ['notes', 'নোটস'], ['sheet', 'সূত্র'], ['practice', 'অনুশীলন'], ['games', 'খেলা'], ['quiz', 'কুইজ'], ['calc', 'ক্যালকুলেটর']];

function Chapter({ ch, view, setView, save, mut, lang }) {
  const { cfg } = useContext(Cfg);
  const d = chDone(save, ch);
  const TABS = ALL_TABS.filter(([k]) => (k !== 'calc' || ch.calcs?.length) && (k !== 'sheet' || ch.lessons.some((L) => L.formula || L.table)));
  return (
    <div style={{ '--c': ch.color }}>
      <div className="chbar">
        <header className="chead">
          <span className="chap-icon"><ChapterIcon id={ch.id} subject={cfg.dock} size={17} /></span>
          <div>
            <h1>{ch.bn}</h1>
            <p>{ch.en} · {d}/{ch.types.length} ধরন আয়ত্ত</p>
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
      <div className="explain"><b>📖 বুঝিয়ে সমাধান</b>{q.explain.map((l, i) => <p key={i}>{l}</p>)}</div>
      <details className="short"><summary>সংক্ষেপে ধাপগুলো</summary><Steps steps={q.steps} /></details>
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
      <small>উদাহরণ {n}</small>
      <p>{ex.q}</p>
      {ex.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: ex.fig }} />}
      <Steps steps={ex.steps} upto={shown} />
      {shown < ex.steps.length
        ? <div className="row tight"><button className="btn" onClick={more}>{shown ? 'পরের ধাপ' : 'ধাপ দেখাও'}</button>{shown === 0 && <button className="link" onClick={() => { setShown(ex.steps.length); onDone(); }}>পুরো সমাধান</button>}</div>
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
          <FoldHead open={f.isOpen('points')} onToggle={() => f.toggle('points')}>মূল কথা<small>{L.points.length}</small></FoldHead>
          {f.isOpen('points') && <>
            <ul>{L.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
            {L.fig && <div className="fig" dangerouslySetInnerHTML={{ __html: L.fig }} />}
            {L.formula && <div className="formulas">{L.formula.map((x, k) => <code key={k}>{x}</code>)}</div>}
            {L.table && <div className="ftable">{L.table.map(([a, b]) => <div key={a}><code>{a}</code><span>{b}</span></div>)}</div>}
          </>}
          {L.explain && <>
            <FoldHead open={f.isOpen('explain')} onToggle={() => f.toggle('explain')}>বুঝিয়ে বলা</FoldHead>
            {f.isOpen('explain') && <div className="explain lx">{L.explain.map((p, k) => <p key={k}>{p}</p>)}</div>}
          </>}
          {exs.length > 0 && <FoldHead open={f.isOpen('ex')} onToggle={() => f.toggle('ex')}>উদাহরণ<small>{exs.length}</small></FoldHead>}
          {/* Examples stay mounted when folded so their progress (and the read/XP credit) is kept. */}
          <div hidden={!f.isOpen('ex')}>
            {exs.map((ex, k) => <Example key={k} ex={ex} n={k + 1} onDone={() => finish(k)} />)}
          </div>
          <div className="row">
            {i > 0 && <button className="btn ghost" onClick={() => open(i - 1)}>← আগের</button>}
            {i < ch.lessons.length - 1
              ? <button className="btn ghost" onClick={() => open(i + 1)}>পরের পাঠ →</button>
              : <button className="btn" onClick={toPractice}>অনুশীলন →</button>}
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
        <b className="try-t">🎯 হাতে-কলমে</b>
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
          <div className="rhead"><b>{ok ? `সঠিক · +${5 * q.lvl} XP` : 'ভুল'}</b><button className="btn" onClick={next}>পরেরটা →</button></div>
          <Solution q={q} />
          {q.trick && <div className="trick"><b>⚡ শর্টকাট</b>{q.trick}</div>}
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
          <button className={tid === 'mix' ? 'on' : ''} onClick={() => setTid('mix')}><em>🎲</em>সব মিশিয়ে</button>
          <FoldAll f={f} />
        </div>
        {[1, 2, 3].filter((lv) => ch.types.some((t) => t.lvl === lv)).map((lv) => (
          <div key={lv}>
            <FoldHead className="lvl-h" open={f.isOpen('l' + lv)} onToggle={() => f.toggle('l' + lv)}>{LVL[lv]}<small>{ch.types.filter((t) => t.lvl === lv).length}</small></FoldHead>
            {ch.types.filter((t) => t.lvl === lv && (f.isOpen('l' + lv) || t.id === tid)).map((t) => {
              const s = stats[t.id];
              return (
                <button key={t.id} className={tid === t.id ? 'on' : ''} onClick={() => setTid(t.id)}>
                  <em title="৫টি সঠিক ও ৭০% নির্ভুল হলে ⭐">{mastered(s) ? '⭐' : '○'}</em>{t.bn}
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
            {combo >= 2 && <span className="combo">🔥 টানা {combo}</span>}
          </div>
          <Question q={q} lang={lang} picked={picked} onPick={answer} reveal={picked != null} />

          {picked == null && (
            hint
              ? <div className="hint"><b>ইঙ্গিত:</b> {q.steps[0]}</div>
              : <button className="link" onClick={() => setHint(true)}>💡 ইঙ্গিত (XP অর্ধেক)</button>
          )}

          {picked != null && (
            <div className={'result ' + (ok ? 'good' : 'bad')}>
              <div className="rhead">
                <b>{ok ? `সঠিক · +${gain} XP` : `ভুল · উত্তর ${q.ans}`}</b>
                <button className="btn" onClick={() => next()}>পরের প্রশ্ন <kbd>Enter</kbd></button>
              </div>
              <Solution q={q} />
              {q.trick && <div className="trick"><b>⚡ শর্টকাট</b>{q.trick}</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const MODES = [
  { id: 'order', i: '🧩', n: 'ধাপ সাজাও', d: 'এলোমেলো সমাধানের ধাপগুলো ঠিক ক্রমে সাজাও' },
  { id: 'blitz', i: '⚡', n: 'সত্যি না মিথ্যা', d: '60 সেকেন্ড · উত্তরটা ঠিক কিনা বলো' },
  { id: 'attack', i: '⏱', n: 'টাইম অ্যাটাক', d: '90 সেকেন্ড · ভুল হলে −5 সেকেন্ড · কম্বো গুণক' },
  { id: 'boss', i: '⚔️', n: 'বস ব্যাটল', d: 'কঠিন প্রশ্ন · 3টি প্রাণ · বসকে 5 বার আঘাত করো' },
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
          <span className="mode-i">{m.i}</span><b>{m.n}</b><small>{m.d}</small>
          {best(m.id) != null && <span className="tag">সেরা {best(m.id)}</span>}
        </button>
      ))}
    </div>
  );
  const P = { ch, mut, lang, saveBest };
  return (
    <div>
      <button className="link back" onClick={() => setMode(null)}>← সব খেলা</button>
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
      <div className="qhead"><span className="tag">🧩 সমাধান {solved}</span><span className="spacer" /><span className="tag">ভুল {miss}</span></div>
      <p className="qtext small">{g.q[lang]}</p>
      {g.q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: g.q.fig }} />}
      <ol className="steps built">{got.map((j) => <li key={j}>{g.q.steps[j]}</li>)}{!done && <li className="slot">পরের ধাপ কোনটা?</li>}</ol>
      {!done && <div className="pieces">{g.sh.filter((j) => !got.includes(j)).map((j) => <button key={j} className={'piece' + (bad === j ? ' wrong' : '')} onClick={() => tap(j)}>{g.q.steps[j]}</button>)}</div>}
      {done && <div className="result good"><div className="rhead"><b>✓ উত্তর: {g.q.ans} · +{xp} XP</b><button className="btn" onClick={next}>পরের পাজল →</button></div>{g.q.trick && <div className="trick"><b>⚡ শর্টকাট</b>{g.q.trick}</div>}</div>}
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
      <button className="btn big" onClick={again}>আবার খেলো</button>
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
  if (!run) return <GameOver title="সময় শেষ" score={`${sc.ok}/${sc.n}`} extra={`+${sc.ok * 3} XP`} again={() => { setSc({ ok: 0, n: 0 }); setLeft(60); setC(mk1()); setRun(true); }} />;
  return (
    <div className={'card qcard flash-' + flash} onAnimationEnd={() => setFlash('')}>
      <div className="qhead"><span className="tag">✓ {sc.ok}/{sc.n}</span><span className="spacer" /><span className={'timer' + (left < 10 ? ' low' : '')}>⏱ {left}</span></div>
      <p className="qtext small">{c.q[lang]}</p>
      {c.q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: c.q.fig }} />}
      <div className="claim">উত্তর কি <b>{c.shown}</b>?</div>
      <div className="tf"><button className="opt yes" onClick={() => say(true)}>✓ সত্যি</button><button className="opt no" onClick={() => say(false)}>✗ মিথ্যা</button></div>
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
  if (!run) return <GameOver title="টাইম অ্যাটাক শেষ" score={pts} extra={`+${Math.round(pts / 5)} XP`} again={() => { setPts(0); setCombo(0); setLeft(90); setQ(newQ(ch)); setRun(true); }} />;
  return (
    <div className={'card qcard flash-' + flash} onAnimationEnd={() => setFlash('')}>
      <div className="qhead"><span className="tag">{pts} পয়েন্ট</span>{combo >= 2 && <span className="combo">🔥 ×{1 + Math.min(combo, 4) * 0.5}</span>}<span className="spacer" /><span className={'timer' + (left < 15 ? ' low' : '')}>⏱ {Math.max(0, left)}</span></div>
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
        <span className="boss-face">{hp === 0 ? '💥' : '👾'}</span>
        <div className="bar hp"><i style={{ width: `${hp * 20}%` }} /></div>
        <span className="lives">{'❤️'.repeat(lives)}{'🤍'.repeat(3 - lives)}</span>
      </div>
      {over && <h2 className="center-t">{hp === 0 ? 'বস হেরে গেছে! +100 XP' : 'প্রাণ শেষ — আবার চেষ্টা করো'}</h2>}
      <Question q={q} lang={lang} picked={picked} onPick={answer} reveal={picked != null} />
      {picked != null && (
        <div className={'result ' + (picked === q.ans ? 'good' : 'bad')}>
          <div className="rhead"><b>{picked === q.ans ? '💥 আঘাত!' : `ভুল · উত্তর ${q.ans}`}</b>{over ? <button className="btn" onClick={again}>আবার লড়ো</button> : <button className="btn" onClick={next}>পরের আঘাত →</button>}</div>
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
  if (!N) return <div className="card center"><p>এই অধ্যায়ের নোটস তৈরি হচ্ছে।</p></div>;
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
      <div className="notes-bar"><input placeholder="প্যাটার্ন খোঁজো…" value={f} onChange={(e) => setF(e.target.value)} /><button className="btn ghost" onClick={print}>🖨 PDF / প্রিন্ট</button><FoldAll f={fo} /></div>
      {sec('concept', 'মূল ধারণা', N.concept)}
      <FoldHead open={fo.isOpen('pats')} onToggle={() => fo.toggle('pats')}>প্রশ্নের প্যাটার্ন<small>{N.patterns.length}</small></FoldHead>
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
                <p className="idf"><b>চিনবে:</b> {p.identify}</p>
                <ol className="meth">{p.method.map((m, j) => <li key={j}>{m}</li>)}</ol>
                {p.shortcut && <div className="formulas"><code>{p.shortcut}</code></div>}
                {p.trap && <p className="trap"><b>⚠ ফাঁদ:</b> {p.trap}</p>}
                <details>
                  <summary>উদাহরণ ও সমাধান</summary>
                  <p className="exq">{p.ex.q}</p>
                  {p.ex.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: p.ex.fig }} />}
                  <Steps steps={p.ex.steps} />
                </details>
                {p.types?.length > 0 && <button className="link" onClick={() => practice(p.types[0])}>🎯 এটা অনুশীলন করো</button>}
              </>}
            </section>
          );
        })}
      </div>}
      <div className="two-even">
        {sec('mistakes', 'সাধারণ ভুল', N.mistakes)}
        {sec('revise', 'শেষ মুহূর্তের রিভিশন', N.revise, 'rev')}
      </div>
    </div>
  );
}

const QN = 10, QTIME = 600;

function Quiz({ ch, save, mut, lang }) {
  const [st, setSt] = useState('idle');
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [left, setLeft] = useState(QTIME);

  const begin = () => {
    setQs(Array.from({ length: QN }, () => { const ty = pick(ch.types); return { ...ty.gen(), tid: ty.id, lvl: ty.lvl, name: ty.bn }; }));
    setAns({}); setI(0); setLeft(QTIME); setSt('run');
  };
  const score = qs.filter((q, k) => ans[k] === q.ans).length;
  const finish = () => {
    if (st !== 'run') return;
    setSt('done');
    mut((d) => {
      qs.forEach((q, k) => record(d, ch.id, q.tid, ans[k] === q.ans, ans[k] === q.ans ? 15 : 0));
      d.best[ch.id] = Math.max(d.best[ch.id] || 0, score);
      if (score === QN) d.flags.perfect = 1;
    });
  };

  useEffect(() => {
    if (st !== 'run') return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [st]);
  useEffect(() => { if (st === 'run' && left <= 0) finish(); }); // time up

  if (st === 'idle') return (
    <div className="card center done-card">
      <p>{QN} প্রশ্ন · {QTIME / 60} মিনিট{save.best[ch.id] != null ? ` · সেরা ${save.best[ch.id]}/${QN}` : ''}</p>
      <button className="btn big" onClick={begin}>শুরু করো</button>
    </div>
  );

  if (st === 'done') return (
    <div>
      <div className="card center done-card">
        <div className="score">{score}<small>/{QN}</small></div>
        <p>+{score * 15} XP · {Math.floor((QTIME - left) / 60)} মি {(QTIME - left) % 60} সে</p>
        <button className="btn big" onClick={begin}>নতুন কুইজ</button>
      </div>
      <h2>সমাধান</h2>
      {qs.map((q, k) => {
        const ok = ans[k] === q.ans;
        return (
          <details key={k} className={'card review ' + (ok ? 'good' : 'bad')} open={!ok}>
            <summary><b>{ok ? '✓' : '✗'} প্রশ্ন {k + 1}</b> {q[lang]}</summary>
            {q.fig && <div className="qfig" dangerouslySetInnerHTML={{ __html: q.fig }} />}
            <p>তোমার উত্তর: <b>{ans[k] ?? 'দাওনি'}</b> · সঠিক উত্তর: <b>{q.ans}</b></p>
            <Solution q={q} />
            {q.trick && <div className="trick"><b>⚡ শর্টকাট / সাবধান</b>{q.trick}</div>}
          </details>
        );
      })}
    </div>
  );

  const q = qs[i];
  return (
    <div className="card qcard">
      <div className="qhead">
        <span className="tag">প্রশ্ন {i + 1}/{QN}</span>
        <span className={'tag l' + q.lvl}>{LVL[q.lvl]}</span>
        <span className="spacer" />
        <span className={'timer' + (left < 60 ? ' low' : '')}>⏱ {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>
      </div>
      <Question q={q} lang={lang} picked={ans[i]} onPick={(o) => setAns({ ...ans, [i]: o })} reveal={false} />
      <div className="dots">
        {qs.map((_, k) => <button key={k} className={(k === i ? 'cur ' : '') + (ans[k] != null ? 'done' : '')} onClick={() => setI(k)}>{k + 1}</button>)}
      </div>
      <div className="row">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← আগের</button>
        {i < QN - 1 && <button className="btn ghost" onClick={() => setI(i + 1)}>পরের →</button>}
        <span className="spacer" />
        <button className="btn" onClick={() => { if (Object.keys(ans).length === QN || confirm('কিছু প্রশ্নের উত্তর দাওনি। তবু জমা দেবে?')) finish(); }}>জমা দাও</button>
      </div>
    </div>
  );
}

function Calc({ ch }) {
  const [ci, setCi] = useState(0);
  return (
    <div className="two">
      <div className="list">
        {ch.calcs.map((c, k) => <button key={c.id} className={k === ci ? 'on' : ''} onClick={() => setCi(k)}><em>🧮</em>{c.name}</button>)}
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
