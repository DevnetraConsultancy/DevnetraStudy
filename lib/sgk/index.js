// Static GK question bank. Each topic's `d` is lines of  A|B|note|wrong1;wrong2;wrong3
// (note and fixed wrong options are optional). Questions are generated from these facts:
// q = "ask B from A", r = "ask A from B" (skipped when norev). Wrong options come from the
// same topic's other facts unless fixed ones are given.
import lit from './lit';
import awards from './awards';
import firsts from './firsts';
import days from './days';
import sports from './sports';
import orgs from './orgs';
import science from './science';
import culture from './culture';
import history from './history';
import india from './india';
import states from './states';
import world from './world';
import misc from './misc';

export const CATS = [
  { id: 'lit', t: 'সাহিত্য', icon: '📚', c: '#7b2cbf', topics: lit },
  { id: 'awards', t: 'পুরস্কার ও সম্মান', icon: '🏆', c: '#d97706', topics: awards },
  { id: 'firsts', t: 'প্রথম', icon: '🥇', c: '#0f766e', topics: firsts },
  { id: 'days', t: 'গুরুত্বপূর্ণ দিবস', icon: '📅', c: '#c2410c', topics: days },
  { id: 'sports', t: 'খেলাধুলা', icon: '⚽', c: '#15803d', topics: sports },
  { id: 'orgs', t: 'সংস্থা ও প্রতিষ্ঠাতা', icon: '🏛️', c: '#1d4ed8', topics: orgs },
  { id: 'sci', t: 'বিজ্ঞান', icon: '🔬', c: '#0e7490', topics: science },
  { id: 'cult', t: 'শিল্প ও সংস্কৃতি', icon: '🎨', c: '#be185d', topics: culture },
  { id: 'hist', t: 'ইতিহাস', icon: '⚔️', c: '#92400e', topics: history },
  { id: 'india', t: 'ভারত', icon: '🇮🇳', c: '#ea580c', topics: india },
  { id: 'states', t: 'রাজ্য পরিচিতি', icon: '🗺️', c: '#0d9488', topics: states },
  { id: 'world', t: 'দেশ-বিদেশ', icon: '🌍', c: '#4338ca', topics: world },
  { id: 'misc', t: 'সংক্ষিপ্ত রূপ', icon: '🔤', c: '#475569', topics: misc },
];

export const TOPICS = [];
export const FACTS = [];
for (const cat of CATS) {
  for (const tp of cat.topics) {
    tp.cat = cat.id;
    tp.c = cat.c;
    tp.facts ||= tp.d.trim().split('\n').map((line, i) => {
      const [a, b, note, wrong] = line.split('|').map((s) => (s || '').trim());
      return { id: `${tp.id}:${i}`, tp: tp.id, a, b, note: note || '', wrong: wrong ? wrong.split(';').map((s) => s.trim()) : null };
    });
    FACTS.push(...tp.facts);
    TOPICS.push(tp);
  }
}
export const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
export const FACT = Object.fromEntries(FACTS.map((f) => [f.id, f]));

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fill = (tpl, f) => tpl.replace('{a}', f.a).replace('{b}', f.b);

// One multiple-choice question for a fact. dir: 'f' (A→B) or 'r' (B→A); random when omitted.
export function makeQ(f, dir) {
  const tp = TOPIC[f.tp];
  const canRev = tp.r && !tp.norev && !f.wrong;
  const d = dir === 'r' && canRev ? 'r' : dir === 'f' || !canRev ? 'f' : Math.random() < 0.5 ? 'f' : 'r';
  let answer, pool;
  if (d === 'f') {
    answer = f.b;
    pool = f.wrong || [...new Set(tp.facts.filter((x) => x.b !== f.b).map((x) => x.b))];
  } else {
    answer = f.a;
    // skip facts whose B overlaps this one ("Karl Marx" vs "Karl Marx & Friedrich Engels"), so no distractor is also correct
    pool = tp.facts.filter((x) => x.b !== f.b && !x.b.includes(f.b) && !f.b.includes(x.b)).map((x) => x.a);
  }
  const opts = shuffle([answer, ...shuffle(pool).slice(0, 3)]);
  return { fid: f.id, text: fill(d === 'f' ? tp.q : tp.r, f), opts, answer, note: f.note, fact: f, dir: d };
}

export function makeQuiz(facts, n) {
  return shuffle(facts).slice(0, n).map((f) => makeQ(f));
}

export { shuffle };
