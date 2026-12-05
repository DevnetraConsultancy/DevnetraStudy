'use client';
import { useEffect, useState } from 'react';

// Shared bottom of every Devnetra Study app sidebar: app switcher + collapse toggle (Ctrl+B).
// The collapsed state lives on <html class="side-mini"> under localStorage 'dn-side', shared across
// Math, Polity, Static GK, Reasoning and GeoOnline on devnetra-study.pages.dev.
export const DN_APPS = [
  { id: 'home', href: 'https://devnetra.vercel.app/', t: 'Devnetra — সব অ্যাপ', glyph: '⌂' },
  { id: 'math', href: '/math', t: 'অঙ্ক চ্যাম্পিয়ন', icon: '/icons/math.svg' },
  { id: 'polity', href: '/polity', t: 'পলিটি মাস্টার', icon: '/icons/polity.svg' },
  { id: 'sgk', href: '/static-gk', t: 'স্ট্যাটিক জিকে', icon: '/icons/sgk.svg' },
  { id: 'rsn', href: '/reasoning', t: 'রিজনিং মাস্টার', icon: '/icons/reasoning.svg' },
  { id: 'geo', href: '/geography/', t: 'GeoOnline ম্যাপ', icon: '/icons/geoonline.webp' },
];

export default function SideDock({ current }) {
  const [mini, setMini] = useState(false);
  useEffect(() => {
    setMini(document.documentElement.classList.contains('side-mini'));
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const toggle = () => {
    const on = document.documentElement.classList.toggle('side-mini');
    try { localStorage.setItem('dn-side', on ? 'mini' : 'full'); } catch {}
    setMini(on);
    window.dispatchEvent(new Event('resize'));
  };
  return (
    <div className="dn-dock">
      <div className="dn-apps" aria-label="Devnetra Study অ্যাপ">
        {DN_APPS.map((a) => (
          <a key={a.id} href={a.href} title={a.t} aria-label={a.t} className={a.id === current ? 'on' : ''}>
            {a.icon ? <img src={a.icon} alt="" /> : <span>{a.glyph}</span>}
          </a>
        ))}
      </div>
      <button className="dn-toggle" onClick={toggle} title={mini ? 'সাইডবার বড় করো (Ctrl+B)' : 'সাইডবার ছোট করো (Ctrl+B)'} aria-label="সাইডবার ছোট/বড় করো">
        {mini ? '»' : '« ছোট করো'}
      </button>
    </div>
  );
}
