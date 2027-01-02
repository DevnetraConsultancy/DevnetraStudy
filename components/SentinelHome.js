'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, ChartColumn, Mail, Target } from 'lucide-react';
import { BASE } from '../lib/base';
import Account from './Account';
import s from './sentinel.module.css';

const KEY = 'sentinel-lang';

const TEXT = {
  en: {
    title: 'Everything for UPSC, WBCS and SSC, one click apart.',
    lead: 'Sentinel keeps five study apps together: maps, polity, maths, reasoning and static GK. Read a chapter, practise it, then test yourself. It is free. Sign in to keep your progress on every device, or just start reading.',
    pick: 'Choose a subject',
    open: 'Open',
    note: 'Geography is in English and Bengali. The other lessons are in Bengali, with the key terms in English.',
    how: 'How every chapter works',
    steps: [
      ['Study', 'Short notes, maps and worked examples come first.'],
      ['Practise', 'Answer one kind of question at a time and read why the answer is right.'],
      ['Complete', 'Clear every question to finish a chapter. Your progress stays in this browser, and in your account when you sign in.'],
    ],
    all: 'All Devnetra Software',
    connect: 'Connect with Us',
    lang: 'Language: English. Switch to Bengali',
    subjects: {
      geo: ['Geography', 'An interactive atlas of India and the world, with history, culture and international relations on the map.', '234 chapters and 9,906 places'],
      math: ['Mathematics', 'Quantitative aptitude for SSC, with a figure and a step-by-step solution for each kind of question.', '45 chapters and 1,104 question types'],
      rsn: ['Reasoning', 'Verbal and non-verbal reasoning, including figure series, mirror images, cubes and dice.', '38 chapters and 590 question types'],
      polity: ['Polity', 'The Indian Constitution chapter by chapter: articles, landmark cases, flashcards and quizzes.', '78 chapters and 1,606 questions'],
      sgk: ['Static GK', 'Books, awards, important days, sports, science and more, as lists, flashcards and quizzes.', '88 topics and 2,851 facts'],
    },
  },
  bn: {
    title: 'UPSC, WBCS ও SSC, সব পড়া এক ক্লিকে।',
    lead: 'মানচিত্র, পলিটি, অঙ্ক, রিজনিং ও স্ট্যাটিক জিকে: পাঁচটা পড়ার অ্যাপ একসঙ্গে রাখে Sentinel। অধ্যায় পড়ো, অনুশীলন করো, তারপর নিজেকে যাচাই করো। পুরোটা বিনামূল্যে। সাইন ইন করলে সব যন্ত্রে তোমার অগ্রগতি থাকবে, না করলেও পড়া যাবে।',
    pick: 'বিষয় বেছে নাও',
    open: 'খোলো',
    note: 'ভূগোল ইংরেজি ও বাংলায়। বাকি পড়া বাংলায়, দরকারি শব্দগুলো ইংরেজিতেও দেওয়া আছে।',
    how: 'প্রতিটা অধ্যায় যেভাবে এগোয়',
    steps: [
      ['পড়ো', 'আগে ছোট নোট, মানচিত্র আর কষে দেখানো উদাহরণ।'],
      ['অনুশীলন করো', 'এক এক ধরনের প্রশ্ন ধরে উত্তর দাও, আর উত্তরটা কেন ঠিক সেটা পড়ো।'],
      ['শেষ করো', 'সব প্রশ্ন পারলে অধ্যায় শেষ। অগ্রগতি এই ব্রাউজারে জমা থাকে, সাইন ইন করলে তোমার অ্যাকাউন্টেও।'],
    ],
    all: 'Devnetra-র সব সফটওয়্যার',
    connect: 'যোগাযোগ করুন',
    lang: 'ভাষা: বাংলা। ইংরেজিতে বদলাও',
    subjects: {
      geo: ['ভূগোল', 'ভারত ও বিশ্বের ইন্টার‍্যাক্টিভ মানচিত্র। ইতিহাস, সংস্কৃতি আর আন্তর্জাতিক সম্পর্কও মানচিত্রেই।', '২৩৪টি অধ্যায়, ৯,৯০৬টি জায়গা'],
      math: ['অঙ্ক', 'SSC-র কোয়ান্টিটেটিভ অ্যাপটিটিউড। প্রতিটা ধরনের প্রশ্নে ছবি আর ধাপে ধাপে সমাধান।', '৪৫টি অধ্যায়, ১,১০৪ ধরনের প্রশ্ন'],
      rsn: ['রিজনিং', 'ভার্বাল ও নন-ভার্বাল রিজনিং: চিত্র-ধারা, আয়না-প্রতিবিম্ব, ঘনক ও ছক্কা।', '৩৮টি অধ্যায়, ৫৯০ ধরনের প্রশ্ন'],
      polity: ['পলিটি', 'অধ্যায় ধরে ভারতের সংবিধান: ধারা, গুরুত্বপূর্ণ রায়, ফ্ল্যাশকার্ড ও কুইজ।', '৭৮টি অধ্যায়, ১,৬০৬টি প্রশ্ন'],
      sgk: ['স্ট্যাটিক জিকে', 'বই, পুরস্কার, গুরুত্বপূর্ণ দিন, খেলা, বিজ্ঞান ও আরও অনেক কিছু: তালিকা, ফ্ল্যাশকার্ড ও কুইজে।', '৮৮টি টপিক, ২,৮৫১টি তথ্য'],
    },
  },
};

const SUBJECTS = [
  { id: 'geo', href: `${BASE}/geography/`, icon: `${BASE}/icons/geoonline.webp`, shots: ['geo-rivers', 'geo-empires'] },
  { id: 'math', href: `${BASE}/math`, icon: `${BASE}/icons/math.svg`, shots: ['math-practice'] },
  { id: 'rsn', href: `${BASE}/reasoning`, icon: `${BASE}/icons/reasoning.svg`, shots: ['rsn-series'] },
  { id: 'polity', href: `${BASE}/polity`, icon: `${BASE}/icons/polity.svg`, shots: ['polity-cases'] },
  { id: 'sgk', href: `${BASE}/static-gk`, icon: `${BASE}/icons/sgk.svg`, shots: ['sgk-learn'] },
];
const STEP_ICONS = [BookOpen, Target, ChartColumn];

export default function SentinelHome() {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('lang');
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    const first = TEXT[asked] ? asked : TEXT[saved] ? saved : 'en';
    setLang(first);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const choose = (l) => {
    setLang(l);
    try { localStorage.setItem(KEY, l); } catch {}
  };
  const t = TEXT[lang];

  return (
    <div className={s.page} lang={lang}>
      <header className={s.bar}>
        <a className={s.brand} href={BASE}>
          <img src={`${BASE}/icons/sentinel.svg`} alt="" width="36" height="36" />
          Sentinel
        </a>
        <div className={s.tools}>
          <a className={s.home} href="https://devnetra.in/"><img src={`${BASE}/icons/devnetra-mark.svg`} alt="" width="24" height="24" />Devnetra.in</a>
          <button type="button" className={s.lang} onClick={() => choose(lang === 'en' ? 'bn' : 'en')} aria-label={t.lang}>
            <span lang="en" className={lang === 'en' ? s.on : undefined} aria-hidden="true">EN</span>
            <span lang="bn" className={lang === 'bn' ? s.on : undefined} aria-hidden="true">বাং</span>
          </button>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
          <Account lang={lang} row={s.account} />
          <nav aria-label={t.pick} className={s.quick}>
            {SUBJECTS.map((x) => (
              <a key={x.id} href={x.href}>
                <img src={x.icon} alt="" width="28" height="28" />
                {t.subjects[x.id][0]}
              </a>
            ))}
          </nav>
        </section>

        <div className={s.wall}>
          {SUBJECTS.map((x, i) => {
            const [name, about, size] = t.subjects[x.id];
            return (
              <a key={x.id} href={x.href} className={`${s.tile} ${s[x.id]}`}>
                <div className={s.copy}>
                  <h2>{name}</h2>
                  <p>{about}</p>
                  <p className={s.size}>{size}</p>
                  <span className={s.open}>{t.open}<ArrowUpRight size={18} aria-hidden="true" /></span>
                </div>
                <div className={s.shots}>
                  {x.shots.map((f) => (
                    <img key={f} src={`${BASE}/home/${f}.webp`} alt="" width="1600" height="1000" loading={i ? 'lazy' : 'eager'} decoding="async" />
                  ))}
                </div>
              </a>
            );
          })}
        </div>

        <section className={s.how}>
          <h2>{t.how}</h2>
          <ol>
            {t.steps.map(([a, b], i) => {
              const Icon = STEP_ICONS[i];
              return <li key={a}><Icon size={26} strokeWidth={1.75} aria-hidden="true" /><h3>{a}</h3><p>{b}</p></li>;
            })}
          </ol>
          <p className={s.note}>{t.note}</p>
        </section>
      </main>

      <footer className={s.foot}>
        <img src={`${BASE}/icons/devnetra.svg`} alt="Devnetra Consultancy" width="220" height="76" />
        <a className={s.all} href="https://devnetra.in/products">{t.all}<ArrowUpRight size={16} aria-hidden="true" /></a>
        <p className={s.legal}>© Devnetra Consultancy<a href="https://devnetra.in/connect?product=Sentinel" aria-label={t.connect}><Mail size={18} strokeWidth={1.75} aria-hidden="true" /></a></p>
      </footer>
    </div>
  );
}
