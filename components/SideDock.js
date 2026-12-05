'use client';
import { useEffect, useState } from 'react';
import { Home, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';

// Shared bottom of every Devnetra Study app sidebar: app switcher + collapse toggle (Ctrl+B).
// Collapsed states live on <html class="side-mini"> / <html class="side-hide"> under localStorage 'dn-side',
// shared across Geography, Math, Polity, Reasoning and Static GK.
export const DN_APPS = [
  { id: 'home', href: 'https://devnetra.vercel.app/', t: 'Devnetra — সব Apps' },
  { id: 'geo', href: '/geography/', t: 'GeoOnline Map Atlas', icon: '/icons/geoonline.webp' },
  { id: 'math', href: '/math', t: 'Math Champion', icon: '/icons/math.svg' },
  { id: 'polity', href: '/polity', t: 'Polity Master', icon: '/icons/polity.svg' },
  { id: 'rsn', href: '/reasoning', t: 'Reasoning Master', icon: '/icons/reasoning.svg' },
  { id: 'sgk', href: '/static-gk', t: 'Static GK', icon: '/icons/sgk.svg' },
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
    <button type="button" className="dn-burger" onClick={onClick} aria-label="Toggle sidebar menu" title="Menu (Ctrl+B)">
      <Menu size={18} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

export function DrawerCloseButton({ onClick }) {
  return (
    <button type="button" className="dn-sclose" onClick={onClick} aria-label="Close menu">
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
        <div className="dn-apps" aria-label="Devnetra Study Apps">
          {DN_APPS.map((a) => (
            <a key={a.id} href={a.href} title={a.t} aria-label={a.t} className={a.id === current ? 'on' : ''}>
              {a.icon ? <img src={a.icon} alt="" /> : <Home size={16} strokeWidth={1.85} aria-hidden="true" />}
            </a>
          ))}
        </div>
        <button type="button" className="dn-toggle" onClick={toggleMini} title={mini ? 'Sidebar Expand করো (Ctrl+B)' : 'Sidebar Collapse করো (Ctrl+B)'} aria-label="Toggle sidebar">
          {mini ? <PanelLeftOpen size={15} strokeWidth={1.85} aria-hidden="true" /> : <><PanelLeftClose size={15} strokeWidth={1.85} aria-hidden="true" /><span>Collapse</span></>}
        </button>
      </div>
      <div className="dn-copy">© 2026 Devnetra Consultancy</div>
    </>
  );
}
