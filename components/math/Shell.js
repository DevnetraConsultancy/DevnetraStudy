import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Calculator, ChartPie, ChevronDown, Languages, Menu, PanelLeftClose, PanelLeftOpen, RotateCcw, Search, Triangle, Volume2, VolumeX, X } from 'lucide-react';
import Account from '../Account';
import { CHAPTERS, DAILY, SECTIONS, UNITS, progressOf, totalsOf } from './store';
import { Icon, Progress, useUi } from './ui';

const LOGO = '/sentinel/icons/math.svg';
const UNIT_ICON = { arith: Calculator, adv: Triangle, data: ChartPie };
export const Learnt = () => { const { t } = useUi(); return <span className="ck"><Icon as={CheckMark} size={16} /><span className="vh">{t('Learned', 'শেখা হয়েছে')}</span></span>; };
const CheckMark = (p) => <svg viewBox="0 0 24 24" width={p.size} height={p.size} className="lu" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>;

// The white column. On a phone it is a sheet that can be pulled up and down, as in Geography.
export function Side({ home, title, mode, go, onMenu, sheet, setSheet, children }) {
  const { t } = useUi();
  const side = useRef(null);
  useEffect(() => {   // the page behind ends where the sheet begins
    const root = document.documentElement.style, ro = new ResizeObserver(() => {
      if (!home && innerWidth < 720) root.setProperty('--sheet', `${side.current.offsetHeight}px`); else root.removeProperty('--sheet');
    });
    ro.observe(side.current);
    return () => { ro.disconnect(); root.removeProperty('--sheet'); };
  }, [home]);
  const drag = (e) => {
    if (innerWidth >= 720 || e.target.closest('.modes')) return;
    const el = side.current, y0 = e.clientY, h0 = el.offsetHeight, head = e.currentTarget;
    let moved = false;
    head.setPointerCapture(e.pointerId);
    const move = (m) => { if (Math.abs(m.clientY - y0) > 5) moved = true; if (moved) { el.style.transition = 'none'; el.style.height = `${Math.max(110, Math.min(innerHeight - 68, h0 + y0 - m.clientY))}px`; } };
    const up = (m) => {
      head.removeEventListener('pointermove', move); head.removeEventListener('pointerup', up); head.removeEventListener('pointercancel', up);
      el.style.transition = ''; el.style.height = '';
      const h = h0 + y0 - m.clientY;
      if (moved) setSheet(h < innerHeight * 0.3 ? 'peek' : h > innerHeight * 0.68 ? 'full' : 'half'); else setSheet(sheet === 'peek' ? 'half' : sheet === 'half' ? 'full' : 'peek');
    };
    head.addEventListener('pointermove', move); head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
  };
  return (
    <div id="side" ref={side}>
      <header id="top">
        <button id="burger" className="icb" type="button" aria-controls="drawer" aria-label={t('Menu', 'মেনু')} onClick={onMenu}><Icon as={Menu} size={22} /></button>
        <a id="brand" href="#/"><img src={LOGO} alt="" width="32" height="32" />Math Champion</a>
        <a id="topHome" href="#/"><Icon as={ArrowLeft} size={20} /><span>{t('All Chapters', 'সব অধ্যায়')}</span></a>
      </header>
      {!home && (
        <div id="sheetHead" onPointerDown={drag}>
          <button id="grab" type="button" aria-expanded={sheet !== 'peek'} aria-label={t('Resize panel', 'প্যানেল ছোট-বড় করো')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSheet(sheet === 'full' ? 'peek' : 'full'); }} />
          <h1 id="ptitle">{title}</h1>
          {mode && (
            <div className="modes" role="group" aria-label={t('Mode', 'মোড')}>
              <button type="button" aria-pressed={mode === 'study'} onClick={() => go('')}>{t('Study', 'পড়া')}</button>
              <button type="button" aria-pressed={mode === 'quiz'} onClick={() => go('quiz')}>{t('Quiz', 'কুইজ')}</button>
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

// Hides the column on a wide screen; the choice is shared by all subjects.
export function PanelButton() {
  const { t } = useUi();
  const [hidden, set] = useState(false);
  useEffect(() => set(document.documentElement.classList.contains('side-hide')), []);
  const flip = () => { document.documentElement.classList.toggle('side-hide', !hidden); set(!hidden); try { localStorage.setItem('dn-side', hidden ? 'full' : 'hide'); } catch {} };
  return <button id="panelBtn" className="fl icb" type="button" aria-label={hidden ? t('Show panel', 'প্যানেল দেখাও') : t('Hide panel', 'প্যানেল লুকাও')} onClick={flip}><Icon as={hidden ? PanelLeftOpen : PanelLeftClose} size={20} /></button>;
}

export function Me({ save }) {
  const { t, num, lang } = useUi(), s = totalsOf(save);
  return (
    <dl className="me">
      <div><dt>{t('Today', 'আজ')}</dt><dd>{num(s.today)} / {num(DAILY)}</dd></div>
      <div><dt>{t('Streak', 'টানা')}</dt><dd>{t(s.streak === 1 ? '1 day' : `${s.streak} days`, `${num(s.streak)} দিন`)}</dd></div>
      <div><dt>{t('Rank', 'র‍্যাঙ্ক')}</dt><dd>{s.rank[lang === 'bn' ? 2 : 1]}</dd></div>
    </dl>
  );
}

export function Find({ value, onChange, label }) {
  return <label className="find"><Icon as={Search} /><input type="search" autoComplete="off" placeholder={label} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}

// Chapters, lessons and question types, found by their English or Bengali name.
export function Hits({ q, save, row }) {
  const { t, name } = useUi(), has = (x) => `${x.en} ${x.bn}`.toLowerCase().includes(q.trim().toLowerCase());
  const chapters = CHAPTERS.filter(has).slice(0, 12), lessons = [], types = [];
  for (const c of CHAPTERS) {
    c.lessons.forEach((l, i) => { if (lessons.length < 15 && has(l)) lessons.push([`#/${c.id}/lesson/${i + 1}`, l, c]); });
    c.types.forEach((x) => { if (types.length < 30 && has(x)) types.push([`#/${c.id}/type/${x.id}`, x, c]); });
  }
  const list = (title, rows) => rows.length > 0 && <><h2 className="lh">{title}</h2><ul className="hits">{rows.map(([href, x, c]) => <li key={href}><a href={href}><b>{name(x)}</b><small>{name(c)}</small></a></li>)}</ul></>;
  if (!chapters.length && !lessons.length && !types.length) return <p className="empty">{t('Nothing found. Try another word.', 'কিছু পাওয়া গেল না। অন্য শব্দ লিখে দেখো।')}</p>;
  return (
    <>
      {chapters.length > 0 && <><h2 className="lh">{t('Chapters', 'অধ্যায়')}</h2><ul className="idx">{chapters.map((c) => row(c, save))}</ul></>}
      {list(t('Lessons', 'পাঠ'), lessons)}
      {list(t('Question Types', 'প্রশ্নের ধরন'), types)}
    </>
  );
}

export function Drawer({ open, close, here, save, reset, lang, setLang, sound, flipSound, row }) {
  const { t, num, name } = useUi();
  const [q, setQ] = useState(''), [shut, setShut] = useState({});
  const box = useRef(null), s = totalsOf(save);
  const isOpen = (id, mine) => shut[id] ?? mine;
  useEffect(() => { if (open) { box.current.querySelector('#drawerClose').focus({ preventScroll: true }); box.current.querySelector('.on')?.scrollIntoView({ block: 'center' }); } else setQ(''); }, [open]);
  const ids = [...UNITS, ...SECTIONS].map((x) => x.id);
  const allOpen = UNITS.every((u) => isOpen(u.id, u.secs.some((i) => SECTIONS[i].id === here?.sec)) && u.secs.every((i) => isOpen(SECTIONS[i].id, SECTIONS[i].id === here?.sec)));
  return (
    <>
      <div id="scrim" aria-hidden="true" onClick={close} />
      <aside id="drawer" ref={box} inert={!open} aria-label={t('Menu', 'মেনু')} onClick={(e) => { if (e.target.closest('a[href^="#"]')) close(); }}>
        <header><a id="brand2" href="#/"><img src={LOGO} alt="" width="32" height="32" />Math Champion</a><button id="drawerClose" className="icb" type="button" aria-label={t('Close', 'বন্ধ করো')} onClick={close}><Icon as={X} size={22} /></button></header>
        <div className="dbody">
          <div className="menu">
            <a href="/sentinel"><img src="/sentinel/icons/sentinel.svg" alt="" width="24" height="24" /><span>{t('Sentinel Home', 'Sentinel হোম')}</span></a>
            <a href="https://devnetra.in/"><img src="/sentinel/icons/devnetra-mark.svg" alt="" width="24" height="24" /><span>Devnetra.in</span></a>
            <Account lang={lang} />
            <button type="button" aria-label={t('Language: English. Switch to Bengali', 'ভাষা: বাংলা। ইংরেজিতে বদলাও')} onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}><Icon as={Languages} size={22} /><span>{t('Language', 'ভাষা')}</span><i className="tg" aria-hidden="true"><b lang="en">EN</b><b lang="bn">বাং</b></i></button>
          </div>
          <Find value={q} onChange={setQ} label={t('Find a topic or chapter', 'বিষয় বা অধ্যায় খোঁজো')} />
          {q.trim().length > 1 ? <div id="gres" className="on"><Hits q={q} save={save} row={row} /></div> : (
            <>
              <nav id="nav" aria-label={t('Chapters', 'অধ্যায়')}>
                {UNITS.map((u) => {
                  const mine = u.secs.some((i) => SECTIONS[i].id === here?.sec), on = isOpen(u.id, mine);
                  return (
                    <div key={u.id} className={`sgrp${on ? '' : ' shut'}`}>
                      <button type="button" aria-expanded={on} onClick={() => setShut({ ...shut, [u.id]: !on })}><Icon as={UNIT_ICON[u.id]} size={20} /><span>{name(u)}</span><Icon as={ChevronDown} /></button>
                      <div className="sub">{u.secs.map((i) => {
                        const sec = SECTIONS[i], up = isOpen(sec.id, sec.id === here?.sec);
                        return (
                          <div key={sec.id} className={`grp${up ? '' : ' shut'}`}>
                            <button type="button" aria-expanded={up} onClick={() => setShut({ ...shut, [sec.id]: !up })}><span>{name(sec)}</span><Icon as={ChevronDown} size={16} /></button>
                            <div className="links">{sec.chapters.map((c) => <a key={c.id} href={`#/${c.id}`} className={c === here ? 'on' : undefined} aria-current={c === here ? 'page' : undefined}>{name(c)}{progressOf(save, c.types).done && <Learnt />}</a>)}</div>
                          </div>
                        );
                      })}</div>
                    </div>
                  );
                })}
              </nav>
              <button id="navAll" type="button" className="link" onClick={() => setShut(Object.fromEntries(ids.map((id) => [id, !allOpen])))}>{allOpen ? t('Close All', 'সব গুটাও') : t('Open All', 'সব খোলো')}</button>
            </>
          )}
          <section id="sideMe"><Progress p={s} /><Me save={save} />{s.nextRank && <p className="src">{t(`${num(s.nextRank[0] - s.n)} more to ${s.nextRank[1]}.`, `আর ${num(s.nextRank[0] - s.n)}টি শিখলে ${s.nextRank[2]}।`)}</p>}</section>
          <div className="setrow">
            <button type="button" aria-pressed={sound} onClick={flipSound}><Icon as={sound ? Volume2 : VolumeX} size={20} /><span>{sound ? t('Sound On', 'শব্দ চালু') : t('Sound Off', 'শব্দ বন্ধ')}</span></button>
            <button type="button" onClick={() => { if (confirm(t('Reset all your Math progress? This cannot be undone.', 'অঙ্কের সব অগ্রগতি মুছে ফেলবে? আর ফেরানো যাবে না।'))) { reset(); close(); } }}><Icon as={RotateCcw} size={20} /><span>{t('Reset All Progress', 'সব অগ্রগতি মুছে ফেলো')}</span></button>
          </div>
          <p className="src copy">© Devnetra Consultancy<a className="mail" href="https://devnetra.in/connect?product=Sentinel" target="_blank" rel="noopener" aria-label="Connect with Us"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg></a></p>
        </div>
      </aside>
    </>
  );
}
