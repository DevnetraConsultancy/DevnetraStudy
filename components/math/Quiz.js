import { useEffect, useRef, useState } from 'react';
import { Check, Dumbbell, Feather, Flame, Gauge, Heart, ListChecks, Mountain, Puzzle, RotateCcw, Scale, Swords, Target, Volume2, VolumeX, X } from 'lucide-react';
import { CHAPTERS, isCleared, progressOf, record, tone } from './store';
import { Fig, Icon, Progress, useUi } from './ui';
import { pick, shuffle } from '../../lib/util';

// Three kinds run against the clock or on lives; the others go through a fixed number of questions.
const ENDLESS = { truth: 60, attack: 90, boss: 0 };
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const chapterName = (t) => CHAPTERS.find((c) => c.id === t.cid);

export function useQuiz({ ch, data, save, mut, sound }) {
  const [run, setRun] = useState(null), [done, setDone] = useState(null), [count, setCount] = useState(10);
  const [now, setNow] = useState(0), wait = useRef(0), waiting = useRef(null);
  const question = (kind, t) => {
    const make = () => data[t.cid].types.find((x) => x.id === t.id).gen();
    let q = make();
    if (kind === 'order') for (let n = 0; n < 40 && (q.steps.length < 3 || new Set(q.steps).size < q.steps.length); n++) q = make();
    const out = { ...q, type: t };
    if (kind === 'truth') { out.truth = Math.random() < 0.5; out.shown = out.truth ? q.ans : pick(q.opts.filter((o) => o !== q.ans)); }
    if (kind === 'order') { const ids = q.steps.map((_, i) => i); do out.pieces = shuffle(ids); while (out.pieces.every((x, i) => x === i)); }
    return out;
  };
  const begin = (kind, types) => {
    clearTimeout(wait.current);
    const endless = kind in ENDLESS, size = kind === 'drill' ? 10 : count || types.length;
    // mistakes first, then what is not learned yet, then the rest
    const tier = (t) => { const v = save.qclear?.[t.cid]?.[t.id]; return v === 0 ? 0 : v === 1 ? 2 : 1; };
    let list = shuffle(types).sort((a, b) => tier(a) - tier(b));
    if (kind === 'drill') while (list.length < size) list = [...list, ...shuffle(types)];
    list = endless ? types : list.slice(0, size);
    setDone(null);
    setRun({ kind, types, list, i: 0, q: question(kind, endless ? pick(types) : list[0]), n: endless ? 0 : list.length, ok: 0, streak: 0, best: 0, points: 0, hits: 5, lives: 3, lost: 0, t0: Date.now(), log: [], picked: null, order: [], hint: false });
    setNow(Date.now());
  };
  const start = (kind, types) => { if (data) begin(kind, types); else waiting.current = [kind, types]; };
  useEffect(() => { if (data && waiting.current) { begin(...waiting.current); waiting.current = null; } }, [data]);
  useEffect(() => () => clearTimeout(wait.current), []);

  const answer = (o) => {
    if (!run || run.picked !== null) return;
    const { q, kind } = run, t = q.type, endless = kind in ENDLESS;
    const ok = kind === 'truth' ? o === q.truth : kind === 'order' ? o === true : o === q.ans, streak = ok ? run.streak + 1 : 0;
    const gain = kind === 'attack' && ok ? Math.round(10 * t.lvl * (1 + Math.min(run.streak, 4) * 0.5)) : 0;
    if (sound) tone(ok ? 'ok' : 'no', streak);
    mut((d) => { record(d, t, ok, !ok ? 0 : endless ? 5 : 10 * t.lvl, !endless && kind !== 'order'); if (streak >= 5) d.flags.combo5 = 1; });
    const nextRun = { ...run, picked: o, right: ok, streak, best: Math.max(run.best, streak), ok: run.ok + (ok ? 1 : 0), points: run.points + gain, lost: run.lost + (kind === 'attack' && !ok ? 5 : 0), hits: run.hits - (kind === 'boss' && ok ? 1 : 0), lives: run.lives - (kind === 'boss' && !ok ? 1 : 0), log: [...run.log, { ...q, picked: o, right: ok }] };
    setRun(nextRun);
    if (kind === 'truth' || kind === 'attack') wait.current = setTimeout(() => step(nextRun), ok ? 450 : 1100);
  };
  const end = (r) => {
    clearTimeout(wait.current);
    const { kind } = r, n = r.log.length, secs = Math.round((Date.now() - r.t0) / 1000), key = `${ch.id}:${{ truth: 'blitz', attack: 'attack', boss: 'boss', order: 'order' }[kind]}`;
    const score = kind === 'attack' ? r.points : kind === 'boss' ? (r.hits === 0 ? 1 : 0) : r.ok, before = save.games?.[key] || 0;
    if (kind in ENDLESS || kind === 'order') mut((d) => { d.games ??= {}; d.games[key] = Math.max(d.games[key] || 0, score); if (kind === 'boss' && r.hits === 0) { d.flags.boss = 1; d.xp += 100; } });
    else if (r.ok === n && n >= 5) mut((d) => { d.flags.perfect = 1; });
    setRun(null);
    setDone({ ...r, n, secs, score, record: score > before && before > 0, shown: null });
  };
  const step = (r = run) => {
    if (!r) return;
    const endless = r.kind in ENDLESS;
    if (endless ? r.kind === 'boss' && (r.hits <= 0 || r.lives <= 0) : r.i + 1 >= r.n) { end(r); return; }
    setRun({ ...r, i: r.i + 1, q: question(r.kind, endless ? pick(r.types) : r.list[r.i + 1]), picked: null, order: [], hint: false });
  };
  const place = (i) => {
    if (!run || run.picked !== null || run.order.includes(i)) return;
    const order = [...run.order, i];
    setRun({ ...run, order });
  };
  useEffect(() => { if (run?.kind === 'order' && run.picked === null && run.order.length === run.q.pieces.length) answer(run.order.every((x, i) => x === i)); }, [run?.order]);

  const limit = run && ENDLESS[run.kind], past = run ? Math.max(0, Math.floor((now - run.t0) / 1000)) : 0, left = limit ? Math.max(0, limit - past - run.lost) : 0;
  useEffect(() => { if (!run) return; const id = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id); }, [!!run]);
  useEffect(() => { if (limit && left <= 0) end(run); }, [left, limit]);
  useEffect(() => {
    if (!run) return;
    const key = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('nav')) return;
      const k = Number(e.key) - 1;
      if (run.picked !== null) { if (e.key === 'Enter' && !e.target.closest?.('button') && !(run.kind in ENDLESS && run.kind !== 'boss')) step(); return; }
      if (run.kind === 'order') { if (run.q.pieces[k] !== undefined) place(run.q.pieces[k]); } else if (run.kind === 'truth') { if (k === 0 || k === 1) answer(k === 0); } else if (run.q.opts[k] !== undefined) answer(run.q.opts[k]);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });
  return {
    run, done, count, setCount, start, answer, step, place, past, left, timed: !!limit,
    quit: () => { clearTimeout(wait.current); if (run.log.length) end(run); else setRun(null); },
    stop: () => { clearTimeout(wait.current); setRun(null); setDone(null); },
    hint: () => setRun({ ...run, hint: true }), skip: () => answer(run.kind === 'order' ? false : ''),
    clearOrder: () => setRun({ ...run, order: [] }), look: (i) => setDone({ ...done, shown: i }),
  };
}

export function Steps({ list }) { return <ol className="steps">{list.map((s, i) => <li key={i}>{s}</li>)}</ol>; }

// A question with its solution: on the stage after an answer, in the list of mistakes, and on a question type's page.
export function Solved({ q, closed }) {
  const { t, lang } = useUi(), [open, set] = useState(!closed);
  return (
    <div className="solved">
      <p className="exq">{q[lang]}</p>
      <Fig svg={q.fig} />
      {open ? <Solution q={q} answer /> : <p className="exb"><button type="button" className="link" onClick={() => set(true)}>{t('Show Solution', 'সমাধান দেখাও')}</button></p>}
    </div>
  );
}
function Solution({ q, answer }) {
  const { t } = useUi();
  return (
    <>
      {answer && <><h3>{t('Answer', 'উত্তর')}</h3><p className="ans">{q.ans}</p></>}
      <h3>{t('Solution', 'সমাধান')}</h3>
      {q.explain?.length ? <><div className="text">{q.explain.map((x, i) => <p key={i}>{x}</p>)}</div><details className="more-steps"><summary>{t('Short Steps', 'সংক্ষেপে ধাপ')}</summary><Steps list={q.steps} /></details></> : <Steps list={q.steps} />}
      {q.trick && <><h3>{t('Shortcut', 'শর্টকাট')}</h3><p>{q.trick}</p></>}
    </>
  );
}

// The stage holds the question, as the map does in Geography; the answers are in the white column.
export function QuizStage({ quiz }) {
  const { t, lang } = useUi(), { run, done } = quiz;
  if (!run) return done && done.shown !== null ? <article className="sheet" key={done.shown}><Solved q={done.log[done.shown]} /></article> : null;
  const { q, kind } = run, over = run.picked !== null && !quiz.timed;
  return (
    <article className="sheet board">
      <h2 className="question">{q[lang]}</h2>
      <Fig svg={q.fig} />
      {kind === 'truth' && <p className="claim">{t('Is the answer ', 'উত্তর কি ')}<b>{q.shown}</b>?</p>}
      {over && <Solution q={q} />}
    </article>
  );
}

const KIND = {
  drill: [Target, 'Practice', 'অনুশীলন'], rem: [ListChecks, 'What Is Left', 'যা বাকি'], weak: [RotateCcw, 'Your Mistakes', 'তোমার ভুলগুলো'],
  solve: [Target, 'All Types', 'সব ধরন'], easy: [Feather, 'Easy', 'সহজ'], medium: [Dumbbell, 'Medium', 'মাঝারি'], hard: [Mountain, 'Hard', 'কঠিন'],
  order: [Puzzle, 'Put the Steps in Order', 'ধাপ সাজাও'], truth: [Scale, 'True or False', 'ঠিক না ভুল'], attack: [Gauge, 'Race the Clock', 'সময়ের দৌড়'], boss: [Swords, 'Final Challenge', 'শেষ লড়াই'],
};

export function QuizPanel({ quiz, ch, save, mut, sound, flipSound, ready }) {
  if (quiz.run) return <Live quiz={quiz} sound={sound} flipSound={flipSound} />;
  return quiz.done ? <Result quiz={quiz} ch={ch} save={save} /> : <Setup quiz={quiz} ch={ch} save={save} mut={mut} ready={ready} />;
}

function Setup({ quiz, ch, save, mut, ready }) {
  const { t, num } = useUi(), p = progressOf(save, ch.types), lv = (l) => ch.types.filter((x) => x.lvl === l);
  const left = ch.types.filter((x) => !isCleared(save, x)), weak = ch.types.filter((x) => save.qclear?.[x.cid]?.[x.id] === 0);
  const hard = lv(3).length ? lv(3) : ch.types, best = (k) => save.games?.[`${ch.id}:${k}`];
  const types = (n) => t(`${num(n)} question types`, `${num(n)}টি প্রশ্নের ধরন`), again = (n) => t(`${num(n)} to try again`, `${num(n)}টি আবার চেষ্টা করো`);
  const kinds = [
    left.length > 0 && left.length < ch.types.length && ['rem', left, t(`${num(left.length)} types not learned yet`, `${num(left.length)}টি ধরন এখনও শেখা বাকি`)],
    weak.length > 0 && ['weak', weak, again(weak.length)],
    ['solve', ch.types, t('Solve it, then pick one of four answers', 'অঙ্ক করে চারটে উত্তর থেকে বাছো')],
    ...[['easy', 1], ['medium', 2], ['hard', 3]].map(([k, l]) => lv(l).length > 0 && [k, lv(l), types(lv(l).length)]),
    ['order', ch.types, t('Put a mixed-up solution in order', 'এলোমেলো সমাধান ঠিক ক্রমে সাজাও')],
    ['truth', ch.types, t('60 seconds: is the given answer right?', '৬০ সেকেন্ড: দেওয়া উত্তরটা ঠিক কি?'), best('blitz')],
    ['attack', ch.types, t('90 seconds, each mistake costs 5', '৯০ সেকেন্ড, প্রতি ভুলে ৫ কমে'), best('attack')],
    ['boss', hard, t('5 right answers, only 3 lives', '৫টা ঠিক উত্তর, জীবন মাত্র ৩টে')],
  ].filter(Boolean);
  return (
    <>
      <Progress p={p} />
      <div className="qlen"><span id="qnl">{t('Questions', 'প্রশ্ন')}</span><div className="seg" role="group" aria-labelledby="qnl">{[10, 20, 0].filter((c) => c < ch.types.length).map((c) => <button key={c} type="button" aria-pressed={quiz.count === c} onClick={() => quiz.setCount(c)}>{c ? num(c) : t(`All ${num(ch.types.length)}`, `সব ${num(ch.types.length)}টি`)}</button>)}</div></div>
      <div className="qmodes">{kinds.map(([k, list, text, top]) => { const [I, en, bn] = KIND[k]; return <button key={k} type="button" className="qmode" disabled={!ready} onClick={() => quiz.start(k, list)}><Icon as={I} size={22} /><span><b>{t(en, bn)}</b><small>{text}{top > 0 && t(`, best ${num(top)}`, `, সেরা ${num(top)}`)}</small></span></button>; })}</div>
      {!ch.whole && (p.n > 0 || weak.length > 0) && <button type="button" className="link" onClick={() => { if (confirm(t('Reset your progress in this chapter?', 'এই অধ্যায়ের অগ্রগতি মুছে ফেলবে?'))) mut((d) => { for (const k of ['qclear', 'stats', 'read']) delete d[k][ch.id]; }); }}>{t('Reset This Chapter', 'এই অধ্যায় আবার শুরু করো')}</button>}
    </>
  );
}

function Live({ quiz, sound, flipSound }) {
  const { t, num } = useUi(), { run } = quiz, { q, kind, picked } = run, over = picked !== null, next = useRef(null);
  useEffect(() => { if (over && !quiz.timed) next.current?.scrollIntoView({ block: 'nearest' }); }, [over]);
  const mark = (good, mine) => (over ? (good ? 'ok' : mine ? 'no' : undefined) : undefined);
  const title = kind === 'order' ? t('Tap the steps in order', 'ধাপগুলো পরপর ছোঁও') : kind === 'truth' ? t('Is the given answer right?', 'দেওয়া উত্তরটা কি ঠিক?') : t('Pick the answer', 'উত্তর বাছো');
  const last = kind === 'boss' ? run.hits <= 0 || run.lives <= 0 : run.i + 1 >= run.n;
  return (
    <>
      <div className="qbar">
        <button type="button" className="icb" aria-label={t('End quiz', 'কুইজ শেষ করো')} onClick={quiz.quit}><Icon as={X} size={20} /></button>
        <span className="qn">{kind === 'boss' ? `${num(5 - run.hits)} / ${num(5)}` : quiz.timed ? num(clock(quiz.left)) : `${num(run.i + 1)} / ${num(run.n)}`}</span>
        {kind === 'boss' ? <span className="qst"><Icon as={Heart} size={16} /><span className="vh">{t('Lives', 'জীবন')} </span>{num(run.lives)}</span> : <span className="qok"><Icon as={Check} size={16} /><span className="vh">{t('Correct', 'ঠিক')} </span>{num(kind === 'attack' ? run.points : run.ok)}</span>}
        <span className="qst"><Icon as={Flame} size={16} /><span className="vh">{t('In a row', 'পরপর')} </span>{num(run.streak)}</span>
        {!quiz.timed && <span id="qt">{num(clock(quiz.past))}</span>}
        <button type="button" className="icb" aria-pressed={sound} aria-label={sound ? t('Turn sound off', 'শব্দ বন্ধ করো') : t('Turn sound on', 'শব্দ চালু করো')} onClick={flipSound}><Icon as={sound ? Volume2 : VolumeX} size={20} /></button>
      </div>
      <div className="bar"><i style={{ width: `${quiz.timed ? (quiz.left / ENDLESS[kind]) * 100 : kind === 'boss' ? (5 - run.hits) * 20 : (run.i / run.n) * 100}%` }} /></div>
      <div className="ask"><p>{title}</p></div>
      <div className="opts">
        {kind === 'order' ? (over ? q.steps.map((s, i) => <button key={i} type="button" disabled className={run.right ? 'ok' : undefined}><kbd>{num(i + 1)}</kbd><span>{s}</span></button>)
          : q.pieces.map((p) => { const k = run.order.indexOf(p); return <button key={p} type="button" className={k >= 0 ? 'picked' : undefined} onClick={() => quiz.place(p)}><kbd>{k >= 0 ? num(k + 1) : ''}</kbd><span>{q.steps[p]}</span></button>; }))
          : kind === 'truth' ? [true, false].map((v, i) => <button key={i} type="button" disabled={over} className={mark(v === q.truth, v === picked)} onClick={() => quiz.answer(v)}><kbd>{num(i + 1)}</kbd><span>{v ? t('True', 'ঠিক') : t('False', 'ভুল')}</span></button>)
            : q.opts.map((o, i) => <button key={o} type="button" disabled={over} className={mark(o === q.ans, o === picked)} onClick={() => quiz.answer(o)}><kbd>{num(i + 1)}</kbd><span>{o}</span></button>)}
      </div>
      <div id="fb" aria-live="polite">
        {over && !quiz.timed && <><div className={`fb ${run.right ? 'ok' : 'no'}`}><p className="verdict"><Icon as={run.right ? Check : X} />{run.right ? t('Correct', 'ঠিক') : picked === '' ? t('Answer', 'উত্তর') : kind === 'order' ? t('This is the order', 'এটাই ঠিক ক্রম') : t('Not this one', 'এটা নয়')}{run.right && run.streak >= 3 && <span className="combo"><Icon as={Flame} size={16} />{t(`${num(run.streak)} in a row`, `পরপর ${num(run.streak)}টি`)}</span>}</p></div>
          <button ref={next} type="button" className="btn next" onClick={() => quiz.step()}>{last ? t('See Result', 'ফল দেখো') : t('Next', 'পরের প্রশ্ন')}</button></>}
      </div>
      {!over && run.hint && <p className="hint">{q.steps[0]}</p>}
      {!over && !quiz.timed && <div className="qacts">{kind === 'order' ? run.order.length > 0 && <button type="button" className="btn ghost" onClick={quiz.clearOrder}>{t('Start Over', 'আবার সাজাও')}</button> : !run.hint && <button type="button" className="btn ghost" onClick={quiz.hint}>{t('Hint', 'ইঙ্গিত')}</button>}<button type="button" className="btn ghost" onClick={quiz.skip}>{t('Show Answer', 'উত্তর দেখাও')}</button></div>}
    </>
  );
}

function Result({ quiz, ch, save }) {
  const { t, num, name, lang } = useUi(), { done } = quiz, { kind } = done, p = progressOf(save, ch.types);
  const left = ch.types.filter((x) => !isCleared(save, x)), wrong = done.log.map((q, i) => [q, i]).filter(([q]) => !q.right), games = kind in ENDLESS || kind === 'order';
  const retry = [...new Set(wrong.map(([q]) => q.type))];
  return (
    <>
      <div className="score">
        <p className="big">{kind === 'attack' ? <>{num(done.points)} <span>{t('points', 'পয়েন্ট')}</span></> : <>{num(done.ok)} <span>/ {num(done.n)}</span></>}</p>
        <p className="sline">{kind === 'boss' ? (done.hits <= 0 ? t('You won the challenge', 'লড়াই জিতেছ') : t('The challenge is not won yet', 'লড়াইটা এখনও জেতা হয়নি')) : t(`correct in ${num(clock(done.secs))}`, `ঠিক, সময় ${num(clock(done.secs))}`)}{done.record && t(', a new best', ', নতুন সেরা')}{done.best >= 3 && t(`, best run ${num(done.best)}`, `, সবচেয়ে বেশি পরপর ${num(done.best)}`)}</p>
        <Progress p={p} />
        <div className="sbtns">
          {!games && kind !== 'drill' && left.length > 0 ? <button type="button" className="btn" onClick={() => quiz.start('rem', left)}>{t(`Continue with ${num(left.length)} Left`, `বাকি ${num(left.length)}টি নিয়ে এগোও`)}</button> : <button type="button" className="btn" onClick={() => quiz.start(kind, done.types)}>{kind === 'drill' ? t('Practise Again', 'আবার অনুশীলন করো') : t('Play Again', 'আবার খেলো')}</button>}
          {!games && retry.length > 0 && kind !== 'drill' && <button type="button" className="btn ghost" onClick={() => quiz.start('weak', retry)}>{t('Retry Mistakes', 'ভুলগুলো আবার')}</button>}
          <button type="button" className="btn ghost" onClick={quiz.stop}>{t('Other Quizzes', 'অন্য কুইজ')}</button>
        </div>
      </div>
      {wrong.length > 0 && <><h3 className="lh">{t('Mistakes', 'ভুল হয়েছে')}</h3><div>{wrong.map(([q, i]) => <button key={i} type="button" className={`row${done.shown === i ? ' on' : ''}`} onClick={() => quiz.look(i)}><i style={{ background: 'var(--no)' }} /><span><b>{name(q.type)}</b><small>{ch.whole ? name(chapterName(q.type)) : q[lang]}</small></span></button>)}</div></>}
    </>
  );
}
