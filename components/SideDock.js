'use client';
import { useEffect, useState } from 'react';
import { BASE } from '../lib/base';
import Account from './Account';
import { Mail, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';

// Shared bottom of every Sentinel app sidebar: the ways to Sentinel and Devnetra + collapse toggle (Ctrl+B).
// Collapsed states live on <html class="side-mini"> / <html class="side-hide"> under localStorage 'dn-side',
// shared across Geography, Math, Polity, Reasoning and Static GK.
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

export default function SideDock({ onMobileToggle }) {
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
        <a className="dn-home" href={BASE} aria-label="Sentinel Home">
          <img src={`${BASE}/icons/sentinel.svg`} alt="" width="22" height="22" /><span>Sentinel Home</span>
        </a>
        <a className="dn-home" href="https://devnetra.in/" aria-label="Devnetra.in">
          <img src={`${BASE}/icons/devnetra-mark.svg`} alt="" width="22" height="22" /><span>Devnetra.in</span>
        </a>
        <Account lang="en" row="dn-home" />
        <button type="button" className="dn-toggle" onClick={toggleMini} title={mini ? 'Open the sidebar (Ctrl+B)' : 'Collapse the sidebar (Ctrl+B)'} aria-label="Toggle sidebar">
          {mini ? <PanelLeftOpen size={15} strokeWidth={1.85} aria-hidden="true" /> : <><PanelLeftClose size={15} strokeWidth={1.85} aria-hidden="true" /><span>Collapse</span></>}
        </button>
      </div>
      <div className="dn-copy">© Devnetra Consultancy<a href="https://devnetra.in/connect?product=Sentinel" aria-label="Connect with Us"><Mail size={14} strokeWidth={1.75} aria-hidden="true" /></a></div>
    </>
  );
}
