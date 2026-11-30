import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';
import ContactForm from './ContactForm';

const EMAIL = 'franciscopachecojob@gmail.com';

function useMalagaTime(lang: string) {
  const fmt = () => new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }).format(new Date());
  const [now, setNow] = useState(fmt);
  useEffect(() => {
    setNow(fmt());
    const id = setInterval(() => setNow(fmt()), 20000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return now;
}

export default function Contact() {
  const { t, lang } = useApp();
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useReveal();
  useGridEffect(canvasRef, sectionRef);
  const time = useMalagaTime(lang);

  const copy = () => {
    navigator.clipboard?.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const links = [
    { name: 'LinkedIn', handle: 'franciscopachecogomez', href: 'https://www.linkedin.com/in/franciscopachecogomez/' },
    { name: 'GitHub', handle: 'pach24', href: 'https://github.com/pach24' },
    { name: 'ArtStation', handle: 'franciscopacheco', href: 'https://www.artstation.com/franciscopacheco' },
    { name: t('ct_cv'), handle: 'A4 · 1 page', href: '/docs/Resume_Francisco_Pacheco_Mobile_Developer.pdf' },
  ];

  return (
    <section
      id="contact"
      className="section contact"
      ref={(el: HTMLElement | null) => { sectionRef.current = el; revealRef.current = el; }}
    >
      <canvas id="contact-canvas" className="section-canvas" ref={canvasRef}></canvas>
      <div className="section-inner">
        <div className="contact-main">
          <div className="section-head">
            <span className="section-num mono">05</span>
            <span className="section-tag mono">{t('s_contact_tag')}</span>
          </div>

          <div className="ct">
            <div className="ct-left">
              <p className="ct-status mono" data-reveal><i aria-hidden="true" />{t('ct_open')}</p>
              <h2 className="ct-h" data-reveal>{t('ct_h')}</h2>
              <p className="ct-meta" data-reveal>
                {t('ct_where')}<br />
                <span>{t('ct_time').replace('{t}', time)} {t('ct_reply')}</span>
              </p>

              <div className="ct-mail" data-reveal>
                <span className="ct-label mono">{t('ct_write')}</span>
                <div className="ct-mail-row">
                  <a className="ct-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  <button type="button" className={`ct-copy${copied ? ' is-done' : ''}`} onClick={copy} aria-live="polite">
                    <span className="ct-copy-a">{t('ct_copy')}</span>
                    <span className="ct-copy-b">✓ {t('ct_copied')}</span>
                  </button>
                </div>
              </div>

              <div data-reveal><ContactForm /></div>
            </div>

            <div className="ct-right" data-reveal>
              <span className="ct-label mono">{t('ct_elsewhere')}</span>
              <ul className="ct-links">
                {links.map(l => (
                  <li key={l.name}>
                    <a href={l.href} target="_blank" rel="noopener" draggable="false">
                      <span className="ct-name">{l.name}</span>
                      <span className="ct-handle mono">{l.handle}</span>
                      <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 14L14 4M14 4H6.5M14 4v7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <footer className="foot">
          <div className="foot-inner">
            <span className="mono">© 2026 · Francisco Pacheco</span>
            <span className="mono">{t('ct_made')}</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
