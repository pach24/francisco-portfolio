import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function Nav() {
  const { lang, toggleLang, t } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  // Tapping a menu row: it lights up and the rest step back, then the sheet closes and we go there.
  const pick = (e: React.MouseEvent, i: number, href: string) => {
    e.preventDefault();
    if (picked !== null) return;
    setPicked(i);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      setMenuOpen(false);
      window.location.hash = href;
      window.setTimeout(() => setPicked(null), 500);
    }, reduced ? 0 : 170);
  };

  // Mobile menu: lock the page behind it, close on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [menuOpen]);

  useEffect(() => {
    const sections = ['hero', 'about', 'experience', 'projects', 'resume', 'contact']
      .map(id => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const update = () => {
      setScrolled(window.scrollY > 40);
      const y = window.scrollY + window.innerHeight * 0.35;
      let cur = 'hero';
      for (const s of sections) if (s.offsetTop <= y) cur = s.id;
      setActiveId(cur);
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  const navLinks = [
    { href: '#about', label: t('nav_about') },
    { href: '#experience', label: t('nav_experience') },
    { href: '#projects', label: t('nav_projects') },
    { href: '#/art', label: t('nav_art') },
    { href: '#resume', label: t('nav_resume') },
    { href: '#contact', label: t('nav_contact') },
  ];

  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}${menuOpen ? ' menu-open' : ''}`}>
      <a className="brand" href="#hero" draggable="false">
        <div className="brand-mark">
          <img src="/img/logo/fp.png" alt="FP Logo" />
        </div>
        <span className="brand-name">Pach<span className="dot">.</span></span>
      </a>

      <nav className="nav-links" aria-label="Primary">
        {navLinks.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            draggable="false"
            className={activeId === href.slice(1) ? 'active' : ''}
          >
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <div className="nav-right">
        <button className="lang" aria-label="Toggle language" onClick={toggleLang}>
          <span data-active={lang === 'en' ? 'true' : 'false'}>EN</span>
          <span className="sep" data-active="false">/</span>
          <span data-active={lang === 'es' ? 'true' : 'false'}>ES</span>
        </button>
        <a href="#contact" className="cta-sm" draggable="false">
          <span>Let's talk</span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 11L11 3M11 3H5M11 3V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </a>
        <button
          type="button"
          className="nav-burger"
          aria-label={menuOpen ? (lang === 'es' ? 'Cerrar menú' : 'Close menu') : (lang === 'es' ? 'Abrir menú' : 'Open menu')}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(o => !o)}
        >
          <span /><span />
        </button>
      </div>

      {/* Mobile menu: the same links, big and easy to tap */}
      <nav id="mobile-menu" className={`nav-sheet${menuOpen ? ' is-open' : ''}${picked !== null ? ' has-pick' : ''}`} aria-label="Mobile" aria-hidden={!menuOpen}>
        <ol>
          {navLinks.map(({ href, label }, i) => (
            <li key={href} className={picked === i ? 'is-picked' : undefined} style={{ '--i': i } as React.CSSProperties}>
              <a
                href={href}
                draggable="false"
                tabIndex={menuOpen ? 0 : -1}
                className={activeId === href.slice(1) ? 'active' : ''}
                onClick={(e) => pick(e, i, href)}
              >
                <span>{label}</span>
                <svg className="nav-sheet-chev" width="10" height="16" viewBox="0 0 10 16" fill="none" aria-hidden="true"><path d="M2 2l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </header>
  );
}
