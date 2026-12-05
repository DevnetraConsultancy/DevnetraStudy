'use client';
import SideDock, { BurgerButton, DrawerCloseButton, useMobileDrawer } from '../SideDock';
import { useFolds, FoldAll, FoldHead } from '../Fold';
import { TabIcon } from '../StudyIcons';
import {
  ArrowLeft, ArrowRight, Bookmark, CalendarDays, Check, Circle, Flame,
  Home as HomeIcon, Scale, ScrollText, Search as SearchIcon, Target, Timer,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PARTS, CHAPTERS } from '../../lib/polity/chapters';

const KEY = 'devnetra-polity-v1';
const blank = { read: {}, ans: {}, book: {}, known: {}, tests: [], day: '', streak: 0, last: null, lang: 'bn', plan: 45 };
const LV = { 1: 'সহজ', 2: 'মাঝারি', 3: 'কঠিন' };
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

// ---- data (static JSON compiled by scripts/polity-build.mjs) ----
const cache = {};
const getJSON = (p) => (cache[p] ??= fetch(`/polity/data/${p}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { delete cache[p]; throw e; }));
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
const Loading = ({ err }) => <div className="card pl-load">{err ? 'লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।' : 'লোড হচ্ছে…'}</div>;

// Stratified sample: round-robin across chapters so every chapter in the pool is represented.
function sample(pool, n) {
  const by = {};
  shuffle(pool).forEach((q) => (by[q.c] ??= []).push(q));
  const groups = shuffle(Object.values(by));
  const out = [];
  while (out.length < n && groups.some((g) => g.length)) for (const g of groups) { if (g.length && out.length < n) out.push(g.pop()); }
  return shuffle(out);
}

const NAV_ITEMS = [
  ['home', HomeIcon, 'হোম'],
  ['practice', Target, 'অনুশীলন'],
  ['mock', Timer, 'মক টেস্ট'],
  ['pyq', ScrollText, 'PYQ'],
  ['search', SearchIcon, 'খুঁজুন'],
  ['review', Bookmark, 'ভুল ও বুকমার্ক'],
  ['plan', CalendarDays, 'স্টাডি প্ল্যান'],
];

export default function PolityApp() {
  const [save, setSave] = useState(blank);
  const [ready, setReady] = useState(false);
  const [view, setViewRaw] = useState({ v: 'home' });
  const { mobOpen, setMobOpen, closeMob, toggleBurger } = useMobileDrawer();
  const busy = useRef(false);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) setSave({ ...blank, ...s }); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} }, [save, ready]);

  const mut = (fn) => setSave((s) => { const n = structuredClone(s); fn(n); return n; });
  const setView = (v) => {
    if (busy.current && !confirm('পরীক্ষা চলছে। ছেড়ে গেলে এই টেস্টের উত্তর সেভ হবে না। বেরিয়ে যাবে?')) return;
    busy.current = false;
    setViewRaw(v);
    closeMob();
    window.scrollTo(0, 0);
  };
  const openCh = (id, tab = 'notes', sec) => { setView({ v: 'chap', id, tab, sec }); mut((n) => { n.last = id; }); };
  const startQuiz = (cfg) => setView({ v: 'quiz', cfg: { ...cfg, back: cfg.back || view, id: Date.now() } });
  const readN = CHAPTERS.filter((c) => save.read[c.id]).length;
  // One fold state for the home "ভাগ" sections and the matching sidebar groups.
  const f = useFolds('polity', PARTS.map((p) => p.id));
  const ctx = { save, mut, setView, openCh, startQuiz, view, busy };

  const ch = view.v === 'chap' ? CH[view.id] : null;
  const navLabel = NAV_ITEMS.find(([v]) => v === view.v)?.[2];
  const topTitle = ch ? `${ch.no}. ${ch.bn}` : view.v === 'quiz' ? (view.cfg?.title || 'কুইজ') : (view.v === 'home' ? 'পলিটি মাস্টার' : navLabel || 'পলিটি মাস্টার');
  const topSub = ch ? ch.en : 'Indian Polity · UPSC & WBCS';

  return (
    <div className={'shell pol' + (mobOpen ? ' nav-open' : '')}>
      <aside className="side">
        <div className="shead">
          <button type="button" className="logo" onClick={() => setView({ v: 'home' })}>
            <span className="logo-mark"><Scale size={17} strokeWidth={2} aria-hidden="true" /></span>
            <span className="logo-tx"><b>পলিটি মাস্টার</b><small>Indian Polity · UPSC</small></span>
          </button>
          <FoldAll f={f} className="side-fa" />
          <DrawerCloseButton onClick={closeMob} />
        </div>

        <div className="me">
          <div className="me-top">
            <b>{readN}/{CHAPTERS.length} অধ্যায়</b>
            <span><Flame size={12} strokeWidth={2} aria-hidden="true" /> {liveStreak(save)} দিন</span>
          </div>
          <div className="bar"><i style={{ width: `${(readN / CHAPTERS.length) * 100}%` }} /></div>
          <div className="me-bot"><span>পড়া শেষ</span><span>{Math.round((readN / CHAPTERS.length) * 100)}%</span></div>
        </div>

        <nav>
          {NAV_ITEMS.map(([v, Icon, t]) => (
            <button key={v} type="button" className={view.v === v ? 'on' : ''} onClick={() => setView({ v })}>
              <em><Icon size={14} strokeWidth={1.9} aria-hidden="true" /></em>
              <span className="ntx">{t}</span>
            </button>
          ))}
          {PARTS.map((p) => {
            const open = f.isOpen(p.id) || ch?.part === p.id;
            return (
              <div key={p.id} className="pl-navpart nav-grp">
                <button type="button" className="fold-t" aria-expanded={open} onClick={() => f.toggle(p.id)}>
                  <i className="pl-dot" style={{ background: p.color }} />
                  <span>{p.bn}</span>
                  <small>{p.chapters.filter(([id]) => save.read[id]).length}/{p.chapters.length}</small>
                  <i aria-hidden="true">{open ? '−' : '＋'}</i>
                </button>
                {open && p.chapters.map(([id, bn]) => (
                  <button key={id} type="button" className={ch?.id === id ? 'on' : ''} onClick={() => openCh(id)}>
                    <em>{String(CH[id].no).padStart(2, '0')}</em>
                    <span className="ntx">{bn}</span>
                    {save.read[id] && <small className="pl-chk-sm"><Check size={12} strokeWidth={2.4} aria-hidden="true" /></small>}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="side-foot">
          <div className="seg" title="প্রশ্নের ভাষা">
            <button type="button" className={save.lang === 'bn' ? 'on' : ''} onClick={() => mut((n) => { n.lang = 'bn'; })}>বাংলা</button>
            <button type="button" className={save.lang === 'en' ? 'on' : ''} onClick={() => mut((n) => { n.lang = 'en'; })}>English</button>
          </div>
          <button type="button" className="link" onClick={() => { if (confirm('সব অগ্রগতি (পড়া, উত্তর, বুকমার্ক, টেস্টের ফল) মুছে ফেলবে? এটা ফেরানো যাবে না।')) setSave({ ...blank, lang: save.lang }); }}>অগ্রগতি মুছে ফেলো</button>
        </div>
        <SideDock current="polity" onMobileToggle={() => setMobOpen((v) => !v)} />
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
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" /> হোম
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
            : <Home {...ctx} readN={readN} f={f} />}
        </main>
      </div>
    </div>
  );
}

// ---------------- Home ----------------
function Home({ save, openCh, setView, readN, f }) {
  const [meta] = useData('meta');
  const M = useMemo(() => Object.fromEntries((meta || []).map((m) => [m.id, m])), [meta]);
  const totalPyq = (meta || []).reduce((a, m) => a + m.pyq, 0);
  const ans = Object.values(save.ans), c = ans.filter((a) => a.last).length;
  const acc = ans.length ? Math.round((c / ans.length) * 100) : 0;
  const next = (save.last && !save.read[save.last] && CH[save.last]) || CHAPTERS.find((x) => !save.read[x.id]) || CHAPTERS[0];
  const chStat = (id) => {
    let a = 0, ok = 0;
    for (const k in save.ans) if (k.startsWith(id + ':')) { a++; if (save.ans[k].last) ok++; }
    return { a, ok };
  };
  const QUICK = [
    ['practice', Target, 'অনুশীলন', 'অধ্যায়, লেভেল, প্রশ্নসংখ্যা বেছে নাও'],
    ['mock', Timer, 'মক টেস্ট', '100 প্রশ্ন · 2 ঘণ্টা · নেগেটিভ মার্কিং'],
    ['pyq', ScrollText, 'PYQ', totalPyq ? `${totalPyq}টি UPSC PYQ` : 'UPSC PYQ'],
    ['search', SearchIcon, 'খুঁজুন', 'Article নম্বর বা শব্দ'],
    ['review', Bookmark, 'ভুল ও বুকমার্ক', 'ভুল প্রশ্ন আবার করো'],
    ['plan', CalendarDays, 'স্টাডি প্ল্যান', '30 / 45 / 60 দিনের প্ল্যান'],
  ];
  return (
    <>
      <section className="hero">
        <div className="hero-t">
          <h1>ভারতীয় সংবিধান ও রাজনীতি</h1>
          <p>UPSC · WBCS · রাজ্য PSC — {CHAPTERS.length}টি অধ্যায়, ধারা, ঐতিহাসিক রায়, PYQ ও মক টেস্ট</p>
        </div>
        <div className="hero-r">
          <div className="stats">
            <div><b>{readN}/{CHAPTERS.length}</b><span>অধ্যায়</span></div>
            <div><b>{ans.length}</b><span>সমাধান</span></div>
            <div><b>{acc}%</b><span>নির্ভুলতা</span></div>
            <div><b>{liveStreak(save)}</b><span>স্ট্রিক</span></div>
          </div>
          <button type="button" className="btn cta" onClick={() => openCh(next.id)}>
            <span>{readN ? 'চালিয়ে যাও' : 'শুরু করো'}: {next.no}. {next.bn}</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <FoldAll f={f} />
        </div>
      </section>

      <div className="pl-quick">
        {QUICK.map(([v, Icon, t, d]) => (
          <button key={v} type="button" className="qpill" title={d} onClick={() => setView({ v })}>
            <span className="qpill-ic"><Icon size={14} strokeWidth={1.9} aria-hidden="true" /></span>
            <b>{t}</b>
          </button>
        ))}
      </div>

      {PARTS.map((p, pi) => (
        <section key={p.id} className="dn-sec">
          <FoldHead className="pl-parth" open={f.isOpen(p.id)} onToggle={() => f.toggle(p.id)}>
            <span className="pl-ptag" style={{ background: p.color }}>ভাগ {pi + 1}</span>
            <span>{p.bn}</span>
            <small>{p.en} · {p.chapters.length}</small>
          </FoldHead>
          {f.isOpen(p.id) && <div className="grid">
            {p.chapters.map(([id, bn, en]) => {
              const s = chStat(id), m = M[id];
              return (
                <button key={id} type="button" className={'card chap pl-chap' + (save.read[id] ? ' read' : '')} style={{ '--c': p.color }} title={`${bn} — ${en}`} onClick={() => openCh(id)}>
                  <span className="chap-icon chap-num">{save.read[id] ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : String(CH[id].no).padStart(2, '0')}</span>
                  <span className="chap-name"><b>{bn}</b><small>{en}</small></span>
                  <span className="chap-meta">
                    <span className="bar"><i style={{ width: `${m?.n ? (Math.min(s.a, m.n) / m.n) * 100 : 0}%` }} /></span>
                    <small>{m ? `${s.a}/${m.n}` : '…'}{s.a ? ` · ${Math.round((s.ok / s.a) * 100)}%` : ''}</small>
                  </span>
                </button>
              );
            })}
          </div>}
        </section>
      ))}
      <p className="note pl-disc">নোটস ও প্রশ্ন Devnetra-র নিজস্ব লেখা · পরীক্ষার আগে সাম্প্রতিক সংশোধনী মিলিয়ে নিও।</p>
    </>
  );
}

// ---------------- Chapter ----------------
const TABS = [['notes', 'নোটস'], ['articles', 'ধারা'], ['cases', 'রায়'], ['revise', 'দ্রুত রিভিশন'], ['flash', 'ফ্ল্যাশকার্ড'], ['quiz', 'প্রশ্ন']];

function Chapter({ ch, save, mut, view, setView, openCh, startQuiz }) {
  const [d, err] = useData(ch.id);
  const tab = view.tab || 'notes';
  const setTab = (t) => setView({ ...view, tab: t, sec: undefined });
  const p = PART[ch.part];
  const prev = CHAPTERS[ch.no - 2], next = CHAPTERS[ch.no];
  useEffect(() => {
    if (d && view.sec != null) document.getElementById('sec-' + view.sec)?.scrollIntoView({ block: 'start' });
  }, [d, view.sec]);

  return (
    <div style={{ '--c': p.color }}>
      <div className="chead">
        <span className="chap-icon chap-num">{String(ch.no).padStart(2, '0')}</span>
        <div>
          <p className="pl-crumb">{p.bn} · {p.en}</p>
          <h1>{ch.bn}</h1>
          <p>{ch.en}</p>
        </div>
        <span className="spacer" />
        <button type="button" className={'btn' + (save.read[ch.id] ? '' : ' ghost')} onClick={() => mut((n) => { if (n.read[ch.id]) delete n.read[ch.id]; else n.read[ch.id] = today(); })}>
          {save.read[ch.id] ? <><Check size={14} strokeWidth={2.4} aria-hidden="true" /> পড়া শেষ</> : <><Circle size={13} strokeWidth={2} aria-hidden="true" /> পড়া শেষ চিহ্ন দাও</>}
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
        {next && <button type="button" className="btn" onClick={() => { if (!save.read[ch.id]) mut((n) => { n.read[ch.id] = today(); }); openCh(next.id); }}>{save.read[ch.id] ? '' : 'পড়া শেষ · '}পরের → {next.no}. {next.bn}</button>}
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
              {s.tip && <p className="hint">💡 {s.tip}</p>}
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
  if (!d.articles?.length) return <p className="card note">এই অধ্যায়টি সংবিধিবদ্ধ / প্রশাসনিক সংস্থা নিয়ে — নির্দিষ্ট Article নেই। গঠন ও আইন নোটস ট্যাবে দেখো।</p>;
  return (
    <div className="card">
      <div className="notes-bar"><input placeholder="Article নম্বর বা শব্দ লেখো…" value={f} onChange={(e) => setF(e.target.value)} /></div>
      <div className="pl-arts">{rows.map(([a, t], i) => <div key={i}><b>{a}</b><span>{t}</span></div>)}</div>
    </div>
  );
}

function Cases({ d }) {
  if (!d.cases?.length) return <p className="card note">এই অধ্যায়ে আলাদা করে মনে রাখার মতো রায় নেই।</p>;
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
      <div className="card"><h3>⚡ মনে রাখো</h3><ol>{(d.facts || []).map((x, i) => <li key={i}>{x}</li>)}</ol></div>
      <div className="card"><h3>⚠ পরীক্ষার ফাঁদ</h3><ul>{(d.traps || []).map((x, i) => <li key={i} className="trap">{x}</li>)}</ul></div>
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
  if (!all.length) return <p className="card note">ফ্ল্যাশকার্ড নেই।</p>;
  return (
    <div className="pl-flashwrap">
      <div className="row tight">
        <span className="note">জানা: {known}/{all.length}</span><span className="spacer" />
        <label className="pl-chk"><input type="checkbox" checked={only} onChange={(e) => { setOnly(e.target.checked); setPos(0); setFlip(false); }} /> শুধু অজানাগুলো</label>
        <button className="btn ghost" onClick={() => { setOrder(shuffle(order)); setPos(0); setFlip(false); }}>🔀 এলোমেলো</button>
      </div>
      {i == null ? <div className="card center">🎉 সব কার্ড জানা হয়ে গেছে!</div> : (
        <>
          <button className={'card pl-flash' + (flip ? ' flip' : '')} onClick={() => setFlip(!flip)}>
            <small>{flip ? 'উত্তর' : 'প্রশ্ন'} · {Math.min(pos, list.length - 1) + 1}/{list.length}</small>
            <span>{flip ? all[i][1] : all[i][0]}</span>
            {!flip && <em>ট্যাপ করে উত্তর দেখো</em>}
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
  const ok = tried.filter((k) => save.ans[k].last).length;
  const wrong = tried.filter((k) => !save.ans[k].last);
  const fresh = keys.filter((k) => !save.ans[k]);
  const pyq = d.mcqs.map((q, i) => q.pyq && keys[i]).filter(Boolean);
  const back = { ...view, tab: 'quiz' };
  const lv = (l) => d.mcqs.map((q, i) => q.lvl === l && keys[i]).filter(Boolean);
  return (
    <>
      <div className="stats pl-cstats">
        <div><b>{d.mcqs.length}</b><span>মোট প্রশ্ন</span></div>
        <div><b>{tried.length}</b><span>চেষ্টা করেছ</span></div>
        <div><b>{tried.length ? Math.round((ok / tried.length) * 100) : 0}%</b><span>নির্ভুলতা</span></div>
        <div><b>{pyq.length}</b><span>UPSC PYQ</span></div>
      </div>
      <div className="modes pl-modes">
        <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — সব প্রশ্ন', keys, mode: 'practice', back })}><span className="mode-i">📘</span><b>সব প্রশ্ন অনুশীলন</b><small>সঙ্গে সঙ্গে ব্যাখ্যা</small></button>
        <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — অধ্যায় টেস্ট', keys: shuffle(keys).slice(0, 15), mode: 'exam', time: 18 * 60, back })}><span className="mode-i">⏱</span><b>অধ্যায় টেস্ট</b><small>15 প্রশ্ন · 18 মিনিট · নেগেটিভ মার্কিং</small></button>
        {fresh.length > 0 && <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — নতুন প্রশ্ন', keys: fresh, mode: 'practice', back })}><span className="mode-i">✨</span><b>শুধু নতুনগুলো</b><small>{fresh.length}টি এখনও করোনি</small></button>}
        {wrong.length > 0 && <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — ভুলগুলো আবার', keys: wrong, mode: 'practice', back })}><span className="mode-i">🔁</span><b>ভুলগুলো আবার</b><small>{wrong.length}টি ভুল হয়েছিল</small></button>}
        {pyq.length > 0 && <button className="card mode" onClick={() => startQuiz({ title: ch.bn + ' — PYQ', keys: pyq, mode: 'practice', back })}><span className="mode-i">📜</span><b>শুধু PYQ</b><small>{pyq.length}টি UPSC প্রশ্ন</small></button>}
        {[1, 2, 3].map((l) => lv(l).length > 0 && (
          <button key={l} className="card mode" onClick={() => startQuiz({ title: `${ch.bn} — ${LV[l]}`, keys: lv(l), mode: 'practice', back })}><span className={'tag l' + l}>{LV[l]}</span><b>{LV[l]} প্রশ্ন</b><small>{lv(l).length}টি</small></button>
        ))}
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
    if (cfg.pickFrom) { const ids = new Set(cfg.pickFrom); return sample(bank.list.filter((q) => ids.has(q.c)), cfg.n); }
    return cfg.keys.map((k) => bank.map.get(k)).filter(Boolean);
  }, [bank, cfg]);
  const exam = cfg.mode === 'exam';
  const [cur, setCur] = useState(0);
  const [pick, setPick] = useState({});
  const [mark, setMark] = useState({});
  const [seen, setSeen] = useState({ 0: 1 });
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState(cfg.time || 0);
  const [lang, setLang] = useState(save.lang);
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
  if (!qs.length) return <div className="card center"><p>এই নির্বাচনে কোনো প্রশ্ন পাওয়া যায়নি।</p><button className="btn" onClick={() => setView(cfg.back)}>← ফিরে যাও</button></div>;
  if (done) return <Result cfg={cfg} qs={qs} pick={pick} took={took.current} save={save} mut={mut} setView={setView} lang={lang} />;

  const q = qs[cur], p = pick[cur], answered = Object.values(pick).filter((x) => x != null).length;
  const showAns = !exam && p != null;
  const B = save.book[qk(q)];
  return (
    <div className="pl-quiz">
      <div className="pl-qtop">
        <button className="link" onClick={() => { if (!exam || confirm('টেস্ট ছেড়ে বেরোবে? উত্তর সেভ হবে না।')) { busy.current = false; setView(cfg.back); } }}>← বেরোও</button>
        <b>{cfg.title}</b>
        <span className="spacer" />
        <div className="seg pl-lang">
          <button className={lang === 'bn' ? 'on' : ''} onClick={() => setLang('bn')}>বাংলা</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
        </div>
        {exam && cfg.time ? <span className={'timer' + (left < 120 ? ' low' : '')}>⏱ {fmtT(Math.max(0, left))}</span> : null}
      </div>
      <div className="bar"><i style={{ width: `${((exam ? answered : cur + (p != null ? 1 : 0)) / qs.length) * 100}%` }} /></div>

      <div className={exam ? 'pl-examgrid' : ''}>
        <div className="card qcard pl-qcard">
          <div className="qhead">
            <span className="tag">প্রশ্ন {cur + 1}/{qs.length}</span>
            <span className={'tag l' + q.lvl}>{LV[q.lvl]}</span>
            {q.pyq ? <span className="tag pl-pyq">UPSC {q.pyq}</span> : null}
            <span className="pl-chname">{CH[q.c]?.bn}</span>
            <span className="spacer" />
            <button className={'pl-book' + (B ? ' on' : '')} title="বুকমার্ক" onClick={() => mut((n) => { if (n.book[qk(q)]) delete n.book[qk(q)]; else n.book[qk(q)] = 1; })}>{B ? '★' : '☆'}</button>
          </div>
          <p className="qtext pl-qtext">{lang === 'en' ? q.q : q.qbn}</p>
          <div className="opts one pl-opts" title="কিবোর্ড: A–D বা 1–4 দিয়ে উত্তর, Enter দিয়ে পরের প্রশ্ন">
            {(lang === 'en' ? q.o : q.obn || q.o).map((o, i) => {
              let c = 'opt';
              if (showAns) c += i === q.a ? ' right' : i === p ? ' wrong' : ' dim';
              else if (p === i) c += ' sel';
              return <button key={i} className={c} disabled={showAns} onClick={() => choose(i)}><kbd>{ABCD[i]}</kbd><span>{o}</span></button>;
            })}
          </div>
          {showAns && (
            <div className={'result ' + (p === q.a ? 'good' : 'bad')}>
              <div className="rhead"><b>{p === q.a ? '✓ সঠিক!' : `✗ ভুল — সঠিক উত্তর ${ABCD[q.a]}`}</b></div>
              <p className="pl-ex">{q.ex}</p>
            </div>
          )}
          <div className="row">
            <button className="btn ghost" disabled={cur === 0} onClick={() => go(cur - 1)}>← আগের</button>
            {exam && <button className="btn ghost" title={mark[cur] ? 'রিভিউ থেকে সরাও' : 'রিভিউয়ের জন্য রাখো'} onClick={() => setMark((m) => ({ ...m, [cur]: !m[cur] }))}>{mark[cur] ? '⚑ রিভিউ ✓' : '⚐ রিভিউ'}</button>}
            {exam && p != null && <button className="link" onClick={() => setPick((x) => ({ ...x, [cur]: undefined }))}>উত্তর মুছো</button>}
            <span className="spacer" />
            {cur < qs.length - 1
              ? <button className="btn" disabled={!exam && p == null} onClick={() => go(cur + 1)}>{exam ? 'সেভ করে পরের' : 'পরের'} →</button>
              : <button className="btn" disabled={!exam && p == null} onClick={() => { if (!exam || confirm(`${answered}/${qs.length} প্রশ্নের উত্তর দিয়েছ। জমা দেবে?`)) submit(); }}>{exam ? 'জমা দাও' : 'ফল দেখো'} ✓</button>}
          </div>
        </div>

        {exam && (
          <div className="card pl-palette">
            <b>প্রশ্ন প্যালেট</b>
            <div className="dots">
              {qs.map((_, i) => (
                <button key={i} className={[pick[i] != null ? 'ans' : seen[i] ? 'skip' : '', mark[i] ? 'mk' : '', i === cur ? 'cur' : ''].join(' ')} onClick={() => go(i)}>{i + 1}</button>
              ))}
            </div>
            <div className="pl-legend">
              <span><i className="ans" />উত্তর দেওয়া {answered}</span>
              <span><i className="skip" />দেখা, উত্তর নেই</span>
              <span><i className="mk" />রিভিউ</span>
              <span><i />দেখা হয়নি</span>
            </div>
            <button className="btn" onClick={() => { if (confirm(`${answered}/${qs.length} প্রশ্নের উত্তর দিয়েছ। জমা দেবে?`)) submit(); }}>জমা দাও</button>
            <p className="note">সঠিক +2 · ভুল −0.66 · উত্তর না দিলে 0</p>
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
  const score = r2(2 * c - NEG * w), max = 2 * qs.length;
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
          <p className="note">{cfg.mode === 'exam' ? 'UPSC মার্কিং (+2 / −0.66)' : 'সঠিক উত্তর'} · সময় {fmtT(took)}</p>
        </div>
        <div className="stats">
          <div><b>{c}</b><span>সঠিক</span></div>
          <div><b>{w}</b><span>ভুল</span></div>
          <div><b>{sk}</b><span>বাদ</span></div>
          <div><b>{c + w ? Math.round((c / (c + w)) * 100) : 0}%</b><span>নির্ভুলতা</span></div>
        </div>
      </div>
      <div className="row">
        <button className="btn ghost" onClick={() => setView(cfg.back)}>← ফিরে যাও</button>
        {wrongKeys.length > 0 && <button className="btn" onClick={() => setView({ v: 'quiz', cfg: { title: 'ভুল ও বাদ পড়া প্রশ্ন', keys: wrongKeys, mode: 'practice', back: cfg.back, id: Date.now() } })}>ভুলগুলো আবার অনুশীলন ({wrongKeys.length})</button>}
        <span className="spacer" />
        {ids.length > 1 && <FoldAll f={f} />}
      </div>
      {rows.length > 1 && (
        <>
          <FoldHead open={f.isOpen('by')} onToggle={() => f.toggle('by')}>অধ্যায়ভিত্তিক বিশ্লেষণ <small>{rows.length}</small></FoldHead>
          {f.isOpen('by') && <div className="pl-tw"><table className="pl-table">
            <thead><tr><th>অধ্যায়</th><th>প্রশ্ন</th><th>সঠিক</th><th>ভুল</th><th>নির্ভুলতা</th></tr></thead>
            <tbody>{rows.map(([id, b]) => (
              <tr key={id}><td><button className="link" onClick={() => setView({ v: 'chap', id, tab: 'notes' })}>{CH[id]?.bn}</button></td><td>{b.n}</td><td>{b.c}</td><td>{b.w}</td><td className={b.c / b.n < 0.5 ? 'pl-badv' : ''}>{Math.round((b.c / b.n) * 100)}%</td></tr>
            ))}</tbody>
          </table></div>}
        </>
      )}
      <FoldHead open={f.isOpen('ans')} onToggle={() => f.toggle('ans')}>উত্তর মিলিয়ে নাও <small>{qs.length}</small></FoldHead>
      {f.isOpen('ans') && (
        <>
          <div className="pl-filter">
            {[['all', 'সব'], ['wrong', `ভুল (${w})`], ['skip', `বাদ (${sk})`], ['right', `সঠিক (${c})`]].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}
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
        <button className={'pl-book' + (B ? ' on' : '')} onClick={() => mut((x) => { if (x.book[qk(q)]) delete x.book[qk(q)]; else x.book[qk(q)] = 1; })}>{B ? '★ বুকমার্ক করা' : '☆ বুকমার্ক'}</button>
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
  const go = () => startQuiz({ title: 'কাস্টম অনুশীলন', keys: sample(pool, Math.min(n, pool.length)).map(qk), mode, time: mode === 'exam' ? Math.ceil(Math.min(n, pool.length) * 1.2) * 60 : 0, back: { v: 'practice' } });
  return (
    <>
      <h1 className="pl-h1">🎯 অনুশীলন</h1>
      <div className="card pl-builder">
        <div className="pl-opt"><b>প্রশ্নের উৎস</b><div className="pl-filter">
          {[['all', 'সব প্রশ্ন'], ['new', 'শুধু নতুন'], ['wrong', 'আগে ভুল হয়েছে'], ['pyq', 'শুধু UPSC PYQ'], ['book', 'বুকমার্ক']].map(([v, l]) => <button key={v} className={src === v ? 'on' : ''} onClick={() => setSrc(v)}>{l}</button>)}
        </div></div>
        <div className="pl-opt"><b>কাঠিন্য</b><div className="pl-filter">
          {[1, 2, 3].map((l) => <button key={l} className={lv.has(l) ? 'on' : ''} onClick={() => tog(lv, setLv, l)}>{LV[l]}</button>)}
        </div></div>
        <div className="pl-opt"><b>প্রশ্নসংখ্যা</b><div className="pl-filter">
          {[10, 20, 30, 50, 100].map((v) => <button key={v} className={n === v ? 'on' : ''} onClick={() => setN(v)}>{v}</button>)}
        </div></div>
        <div className="pl-opt"><b>ধরন</b><div className="pl-filter">
          <button className={mode === 'practice' ? 'on' : ''} onClick={() => setMode('practice')}>অনুশীলন (সঙ্গে সঙ্গে ব্যাখ্যা)</button>
          <button className={mode === 'exam' ? 'on' : ''} onClick={() => setMode('exam')}>পরীক্ষা (টাইমার + নেগেটিভ)</button>
        </div></div>
        <div className="row">
          <span className="note">{pool.length}টি প্রশ্ন পাওয়া গেছে</span><span className="spacer" />
          <button className="btn big" disabled={!pool.length} onClick={go}>শুরু করো ({Math.min(n, pool.length)}) →</button>
        </div>
      </div>
      <div className="row pl-selbar"><b>অধ্যায় বেছে নাও</b><span className="spacer" />
        <button className="link" onClick={() => setSel(new Set(CHAPTERS.map((c) => c.id)))}>সব</button>
        <button className="link" onClick={() => setSel(new Set())}>কোনোটিই নয়</button>
        <button className="link" onClick={() => setSel(new Set(CHAPTERS.filter((c) => save.read[c.id]).map((c) => c.id)))}>শুধু পড়া অধ্যায়</button>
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
        <h1 className="pl-h1">⏱ মক টেস্ট</h1>
        <span className="note">সঠিক +2 · ভুল −0.66 · প্রতিবার নতুন প্রশ্ন</span>
        <span className="spacer" />
        <FoldAll f={f} />
      </div>
      <div className="modes">
        <button className="card mode pl-big" onClick={() => mk('পূর্ণ মক টেস্ট', L, 100, 120)}><span className="mode-i">🏛</span><b>পূর্ণ মক টেস্ট</b><small>100 প্রশ্ন · 120 মিনিট · পুরো সিলেবাস</small></button>
        <button className="card mode" onClick={() => mk('হাফ মক টেস্ট', L, 50, 60)}><span className="mode-i">📝</span><b>হাফ মক</b><small>50 প্রশ্ন · 60 মিনিট</small></button>
        <button className="card mode" onClick={() => mk('দ্রুত টেস্ট', L, 25, 30)}><span className="mode-i">⚡</span><b>দ্রুত টেস্ট</b><small>25 প্রশ্ন · 30 মিনিট</small></button>
        <button className="card mode" onClick={() => mk('কঠিন মক টেস্ট', hard, 50, 70)}><span className="mode-i">🔥</span><b>কঠিন মক</b><small>50টি মাঝারি/কঠিন প্রশ্ন · 70 মিনিট</small></button>
        <button className="card mode" onClick={() => mk('PYQ মক টেস্ট', L.filter((q) => q.pyq), 50, 60)}><span className="mode-i">📜</span><b>PYQ মক</b><small>শুধু UPSC-র আসল প্রশ্ন · 50 প্রশ্ন</small></button>
      </div>
      <FoldHead open={f.isOpen('parts')} onToggle={() => f.toggle('parts')}>ভাগভিত্তিক টেস্ট <small>{PARTS.length}</small></FoldHead>
      {f.isOpen('parts') && <div className="grid">
        {PARTS.map((p, i) => {
          const pool = L.filter((q) => CH[q.c]?.part === p.id);
          return (
            <button key={p.id} className="card chap" style={{ '--c': p.color }} disabled={!pool.length} onClick={() => mk(`ভাগ ${i + 1}: ${p.bn}`, pool, 30, 36)}>
              <span className="chap-icon">{i + 1}</span>
              <span className="chap-name"><b>{p.bn}</b><small>30 প্রশ্ন · 36 মিনিট · {pool.length}টি থেকে</small></span>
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
      <FoldHead open={open} onToggle={onToggle}>আগের টেস্টের ফল <small>{tests.length}</small></FoldHead>
      {open && <div className="pl-tw"><table className="pl-table">
        <thead><tr><th>তারিখ</th><th>টেস্ট</th><th>সঠিক / ভুল / মোট</th><th>স্কোর</th><th>সময়</th></tr></thead>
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
      {!p.length ? <><h1 className="pl-h1">📜 UPSC PYQ</h1><p className="card">PYQ এখনও যোগ হয়নি।</p></> : (
        <>
          <div className="row pl-titlebar">
            <h1 className="pl-h1">📜 UPSC PYQ</h1>
            <button className="btn big" onClick={() => startQuiz({ title: 'সব PYQ', keys: shuffle(p).map(qk), mode: 'practice', back: { v: 'pyq' } })}>সব PYQ অনুশীলন ({p.length})</button>
            <span className="spacer" />
            <FoldAll f={f} />
          </div>
          <FoldHead open={f.isOpen('years')} onToggle={() => f.toggle('years')}>বছর অনুযায়ী <small>{years.length}</small></FoldHead>
          {f.isOpen('years') && <div className="pl-years">
            {years.map((y) => {
              const l = p.filter((q) => q.pyq === y);
              return <button key={y} className="card" onClick={() => startQuiz({ title: `UPSC ${y} — Polity`, keys: l.map(qk), mode: 'practice', back: { v: 'pyq' } })}><b>{y}</b><small>{l.length}টি প্রশ্ন · {done(l)} করা</small></button>;
            })}
          </div>}
          <FoldHead open={f.isOpen('chaps')} onToggle={() => f.toggle('chaps')}>অধ্যায় অনুযায়ী <small>{byCh.length}</small></FoldHead>
          {f.isOpen('chaps') && <div className="grid">
            {byCh.map(([c, l]) => (
              <button key={c.id} className="card chap" style={{ '--c': c.color }} onClick={() => startQuiz({ title: `${c.bn} — PYQ`, keys: l.map(qk), mode: 'practice', back: { v: 'pyq' } })}>
                <span className="chap-icon">{l.length}</span><span className="chap-name"><b>{c.bn}</b><small>{done(l)}/{l.length} করা</small></span>
              </button>
            ))}
          </div>}
        </>
      )}
    </>
  );
}

// ---------------- Search ----------------
const KIND = { a: '§ ধারা', k: '⚖ রায়', f: '⚡ তথ্য', t: '⚠ ফাঁদ' };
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
      <h1 className="pl-h1">🔎 খুঁজুন</h1>
      <div className="notes-bar pl-search"><input autoFocus placeholder="যেমন: 21, 356, Money Bill, writ, অর্থ কমিশন, Kesavananda…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!idx ? <Loading err={err} /> : q.trim().length < 2 ? (
        <div className="pl-sugg">{['14', '19', '21', '32', '44', '72', '110', '123', '226', '262', '280', '312', '356', '368', 'Money Bill', 'Habeas Corpus', 'Quorum', 'Ordinance', 'Joint sitting', 'Basic Structure'].map((x) => <button key={x} className="tag" onClick={() => setQ(x)}>{x}</button>)}</div>
      ) : !res.length ? <p className="card note">কিছু পাওয়া যায়নি। অন্য শব্দ (English বা বাংলা) দিয়ে চেষ্টা করো।</p> : (
        <>
          <p className="note">{res.length}{res.length === 200 ? '+' : ''}টি ফল · {groups.length}টি অধ্যায়ে</p>
          {groups.map(([c, rs]) => (
            <div key={c} className="card pl-sres" style={{ '--c': CH[c]?.color }}>
              <button className="pl-sresh" onClick={() => openCh(c)}><em>{CH[c]?.no}</em>{CH[c]?.bn} →</button>
              {rs.map((r, i) => (
                <button key={i} className="pl-srow" onClick={() => r[1][0] === 's' ? setView({ v: 'chap', id: c, tab: 'notes', sec: +r[1].slice(1) }) : setView({ v: 'chap', id: c, tab: { a: 'articles', k: 'cases', f: 'revise', t: 'revise' }[r[1]] })}>
                  <small>{KIND[r[1]] || '📖 নোটস'}</small><span>{r[2]}</span>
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
      <h1 className="pl-h1">🔖 ভুল ও বুকমার্ক</h1>
      <div className="pl-filter">
        <button className={tab === 'wrong' ? 'on' : ''} onClick={() => setTab('wrong')}>শেষবার ভুল ({wrong.length})</button>
        <button className={tab === 'book' ? 'on' : ''} onClick={() => setTab('book')}>বুকমার্ক ({book.length})</button>
      </div>
      {!list.length ? <p className="card note">{tab === 'wrong' ? 'কোনো ভুল প্রশ্ন নেই — দারুণ! অনুশীলন করলে ভুলগুলো এখানে জমা হবে।' : 'প্রশ্নের পাশে ☆ চিহ্নে ট্যাপ করলে এখানে জমা হবে।'}</p> : (
        <>
          <div className="row"><button className="btn" onClick={() => startQuiz({ title: tab === 'wrong' ? 'ভুল প্রশ্ন আবার' : 'বুকমার্ক করা প্রশ্ন', keys: shuffle(list).map(qk), mode: 'practice', back: { v: 'review' } })}>সবগুলো অনুশীলন করো ({list.length})</button></div>
          {list.map((q) => <QReview key={qk(q)} q={q} p={null} lang={save.lang} save={save} mut={mut} />)}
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
  const doneDay = (d) => d.chs?.every((c) => save.read[c.id]);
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
        <h1 className="pl-h1">🗓 স্টাডি প্ল্যান</h1>
        <div className="pl-filter">{[30, 45, 60].map((n) => <button key={n} className={days === n ? 'on' : ''} onClick={() => mut((x) => { x.plan = n; })}>{n} দিন</button>)}</div>
        <span className="spacer" />
        <FoldAll f={fa} />
      </div>
      <p className="note">প্রতিদিন: নোটস → রিভিশন → ফ্ল্যাশকার্ড → প্রশ্ন · প্রতি 7ম দিন রিভিশন ও মক · "পড়া শেষ" চিহ্ন দিলে টিক পড়বে।</p>
      {weeks.map((w, wi) => {
        const ds = plan.slice(wi * 7, wi * 7 + 7);
        const chs = ds.flatMap((d) => d.chs || []);
        return (
          <section key={w}>
            <FoldHead open={isOpen(w)} onToggle={() => toggle(w)}>সপ্তাহ {wi + 1} <small>দিন {wi * 7 + 1}–{wi * 7 + ds.length} · {chs.filter((c) => save.read[c.id]).length}/{chs.length} অধ্যায়{w === nowW ? ' · এখন' : ''}</small></FoldHead>
            {isOpen(w) && (
              <div className="pl-plan">
                {ds.map((d, k) => {
                  const i = wi * 7 + k;
                  return (
                    <div key={i} className={'card pl-day' + (d.rev ? ' rev' : '') + (doneDay(d) ? ' done' : '') + (i === firstOpen ? ' now' : '')}>
                      <b>দিন {i + 1}{i === firstOpen ? ' · আজকের পড়া' : ''}</b>
                      {d.rev ? (
                        <><span>🔁 রিভিশন + মক টেস্ট</span><button className="link" onClick={() => startQuiz({ mode: 'exam', back: { v: 'plan' }, ...reviseCfg(plan, i) })}>টেস্ট দাও →</button></>
                      ) : d.chs.map((c) => (
                        <button key={c.id} className="pl-dayc" onClick={() => openCh(c.id)}>{save.read[c.id] ? '✓' : '○'} {c.no}. {c.bn}</button>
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
  return { title: `রিভিশন টেস্ট (${ids.size}টি অধ্যায়)`, pickFrom: [...ids], n: 30, time: 36 * 60 };
}
