import { useEffect, useState } from 'react';
import list from '../../lib/chapters/index.json';
import { keep, onProgress } from '../../lib/keep';
import { exactPct } from '../../lib/progress';

const KEY = 'onko-champion-v1';
const blank = { xp: 0, day: '', streak: 0, stats: {}, best: {}, qclear: {}, read: {}, flags: {}, games: {}, daily: { day: '', n: 0 }, last: '' };

// Names first: [level, Bengali, English] for lessons, [id, level, Bengali, English] for question types.
const chapterOf = (c, s) => ({
  ...c, sec: s.id,
  lessons: c.lessons.map(([lvl, bn, en]) => ({ lvl, bn, en })),
  types: c.types.map(([id, lvl, bn, en]) => ({ id, lvl, bn, en, cid: c.id })),
});
export const SECTIONS = list.map((s) => ({ ...s, chapters: s.chapters.map((c) => chapterOf(c, s)) }));
export const CHAPTERS = SECTIONS.flatMap((s) => s.chapters);
export const UNITS = [
  { id: 'arith', bn: 'পাটিগণিত', en: 'Arithmetic', secs: [0, 1, 2, 3] },
  { id: 'adv', bn: 'বীজগণিত', en: 'Algebra', secs: [4, 5] },
  { id: 'data', bn: 'ডেটা', en: 'Data', secs: [6, 7] },
];
export const DAILY = 15;
const RANKS = [[0, 'Beginner', 'নতুন'], [25, 'Learner', 'শিক্ষার্থী'], [100, 'Problem Solver', 'সমাধানী'], [250, 'Quick Thinker', 'চটপটে'], [500, 'Exam Ready', 'পরীক্ষার জন্য তৈরি'], [800, 'Expert', 'বিশেষজ্ঞ'], [1104, 'Math Champion', 'অঙ্ক চ্যাম্পিয়ন']];

const files = {};
export const loadChapter = (id) => (files[id] ??= import(`../../lib/chapters/${id}.js`).then((m) => m.default, (e) => { delete files[id]; throw e; }));

const day = (ago = 0) => new Date(Date.now() - ago * 864e5).toLocaleDateString('en-CA');
export const isCleared = (save, t) => save.qclear?.[t.cid]?.[t.id] === 1;
export const progressOf = (save, types) => {
  const n = types.filter((t) => isCleared(save, t)).length;
  return { n, total: types.length, done: types.length > 0 && n === types.length, pct: exactPct(n, types.length) };
};
export function totalsOf(save) {
  const all = progressOf(save, CHAPTERS.flatMap((c) => c.types));
  const at = RANKS.findLastIndex(([n]) => all.n >= n);
  return {
    ...all, rank: RANKS[at], nextRank: RANKS[at + 1],
    streak: save.day === day() || save.day === day(1) ? save.streak : 0,
    today: save.daily?.day === day() ? save.daily.n : 0,
  };
}

// One answered question. learn: a right answer clears this kind of question, a wrong one opens it again.
export function record(d, t, ok, xp, learn) {
  const s = ((d.stats[t.cid] ??= {})[t.id] ??= { c: 0, w: 0 });
  if (ok) s.c += 1; else s.w += 1;
  d.xp += xp;
  if (learn) (d.qclear[t.cid] ??= {})[t.id] = ok ? 1 : 0;
  if (!ok) return;
  if (d.day !== day()) { d.streak = d.day === day(1) ? d.streak + 1 : 1; d.day = day(); }
  d.daily = { day: day(), n: (d.daily?.day === day() ? d.daily.n : 0) + 1 };
}

export function useSave() {
  const [save, setSave] = useState(blank);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) setSave({ ...blank, ...s, qclear: s.qclear || {} }); } catch {} };
    read();
    setReady(true);
    return onProgress(read);
  }, []);
  useEffect(() => { if (ready) keep(KEY, save); }, [save, ready]);
  const mut = (fn) => setSave((s) => { const n = structuredClone(s); fn(n); return n; });
  return { save, mut, ready, reset: () => setSave({ ...blank, last: save.last }) };
}

// One language and one sound setting for all of Sentinel.
export function useLang() {
  const [lang, set] = useState('en');
  useEffect(() => {
    let l = new URLSearchParams(location.search).get('lang');
    try { l ||= localStorage.getItem('sentinel-lang'); } catch {}
    if (l === 'bn') set('bn');
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return [lang, (l) => { set(l); try { localStorage.setItem('sentinel-lang', l); } catch {} }];
}
export function useSound() {
  const [on, set] = useState(true);
  useEffect(() => { try { set(localStorage.getItem('geo.sfx') !== 'false'); } catch {} }, []);
  return [on, () => { set(!on); try { localStorage.setItem('geo.sfx', String(!on)); } catch {} if (!on) tone('ok', 1); }];
}
let audio;
export function tone(kind, streak = 1) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const note = (freq, start, dur, type, vol) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + start;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
    };
    if (kind === 'ok') { const up = Math.min(8, streak - 1) * 28; note(523.25 + up, 0, 0.14, 'triangle', 0.08); note(659.25 + up, 0.07, 0.18, 'triangle', 0.08); } else note(196, 0, 0.2, 'triangle', 0.07);
  } catch {}
}
