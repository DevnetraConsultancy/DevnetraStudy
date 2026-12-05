'use client';
import { useEffect, useState } from 'react';
import { Home, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';

// Shared bottom of every Devnetra Study app sidebar: app switcher + collapse toggle (Ctrl+B).
// Collapsed states live on <html class="side-mini"> / <html class="side-hide"> under localStorage 'dn-side',
// shared across Geography, Math, Polity, Reasoning and Static GK.
export const DN_APPS = [
  { id: 'home', href: 'https://devnetra.vercel.app/', t: 'Devnetra — সব অ্যাপ' },
  { id: 'geo', href: '/geography/', t: 'GeoOnline ম্যাপ', icon: '/icons/geoonline.webp' },
  { id: 'math', href: '/math', t: 'অঙ্ক চ্যাম্পিয়ন', icon: '/icons/math.svg' },
  { id: 'polity', href: '/polity', t: 'পলিটি মাস্টার', icon: '/icons/polity.svg' },
  { id: 'rsn', href: '/reasoning', t: 'রিজনিং মাস্টার', icon: '/icons/reasoning.svg' },
  { id: 'sgk', href: '/static-gk', t: 'স্ট্যাটিক জিকে', icon: '/icons/sgk.svg' },
];

export function useMobileDrawer() {
  const [mobOpen, setMobOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMobOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleBurger = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setMobOpen((v) => !v);
    } else if (typeof document !== 'undefined') {
      const root = document.documentElement;
      const hiding = root.classList.toggle('side-hide');
      if (hiding) root.classList.remove('side-mini');
      try { localStorage.setItem('dn-side', hiding ? 'hide' : 'full'); } catch {}
      window.dispatchEvent(new Event('resize'));
    }
  };

  return { mobOpen, setMobOpen, closeMob: () => setMobOpen(false), toggleBurger };
}

export function BurgerButton({ onClick }) {
  return (
    <button type="button" className="dn-burger" onClick={onClick} aria-label="সাইডবার মেনু টগল করো" title="মেনু (Ctrl+B)">
      <Menu size={18} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

export function DrawerCloseButton({ onClick }) {
  return (
    <button type="button" className="dn-sclose" onClick={onClick} aria-label="মেনু বন্ধ করো">
      <X size={17} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

export default function SideDock({ current, onMobileToggle }) {
  const [mini, setMini] = useState(false);

  const toggleMini = () => {
    const root = document.documentElement;
    root.classList.remove('side-hide');
    const on = root.classList.toggle('side-mini');
    try { localStorage.setItem('dn-side', on ? 'mini' : 'full'); } catch {}
    setMini(on);
    window.dispatchEvent(new Event('resize'));
  };

  useEffect(() => {
    setMini(document.documentElement.classList.contains('side-mini'));
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        if (window.innerWidth <= 900) {
          onMobileToggle?.();
        } else if (document.documentElement.classList.contains('side-hide')) {
          document.documentElement.classList.remove('side-hide');
          const m = document.documentElement.classList.contains('side-mini');
          try { localStorage.setItem('dn-side', m ? 'mini' : 'full'); } catch {}
          setMini(m);
          window.dispatchEvent(new Event('resize'));
        } else {
          toggleMini();
        }
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <>
      <div className="dn-dock">
        <div className="dn-apps" aria-label="Devnetra Study অ্যাপ">
          {DN_APPS.map((a) => (
            <a key={a.id} href={a.href} title={a.t} aria-label={a.t} className={a.id === current ? 'on' : ''}>
              {a.icon ? <img src={a.icon} alt="" /> : <Home size={16} strokeWidth={1.85} aria-hidden="true" />}
            </a>
          ))}
        </div>
        <button type="button" className="dn-toggle" onClick={toggleMini} title={mini ? 'সাইডবার বড় করো (Ctrl+B)' : 'সাইডবার ছোট করো (Ctrl+B)'} aria-label="সাইডবার ছোট/বড় করো">
          {mini ? <PanelLeftOpen size={15} strokeWidth={1.85} aria-hidden="true" /> : <><PanelLeftClose size={15} strokeWidth={1.85} aria-hidden="true" /><span>ছোট করো</span></>}
        </button>
      </div>
      <div className="dn-copy">© 2026 Devnetra Consultancy</div>
    </>
  );
}
