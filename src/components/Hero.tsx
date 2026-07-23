import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useApp } from '../context/AppContext';
import { useHeroReveal } from '../hooks/useReveal';
import { I18N } from '../i18n';

const MOCKS: { img: string }[] = [
  { img: '/img/hero/hero-1.png' },
  { img: '/img/hero/hero-2.png' },
  { img: '/img/hero/hero-3.png' },
  { img: '/img/hero/hero-4.png' },
  { img: '/img/hero/hero-5.png' },
  { img: '/img/hero/hero-6.png' },
];

function ScreenGrid({ onCardClick }: { onCardClick: (idx: number) => void }) {
  const [visible, setVisible] = useState<boolean[]>(Array(6).fill(false));

  useEffect(() => {
    MOCKS.forEach((_, i) => {
      setTimeout(() => {
        setVisible(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, 200 + i * 80);
    });
  }, []);

  const floatClasses = (i: number) => {
    const col = i % 3;
    const dir = col === 1 ? 'sc-up' : '';
    const delays = ['sc-d1', 'sc-d2', 'sc-d3', 'sc-d4', 'sc-d5', ''];
    return `sc-float ${dir} ${delays[i]}`.trim();
  };

  return (
    <div id="phones-scene">
      {MOCKS.map((m, i) => (
        <div
          key={i}
          className={`screen-card ${floatClasses(i)}${!visible[i] ? ' sc-hidden' : ''}`}
          data-idx={i}
          onClick={() => onCardClick(i)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCardClick(i); } }}
          tabIndex={0}
          role="button"
          aria-label={`View screen ${i + 1}`}
          style={{ transitionDelay: `${i * 80}ms`, background: '#000' }}
        >
          <img src={m.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" draggable="false" />
        </div>
      ))}
    </div>
  );
}

function Typewriter({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState('');
  useEffect(() => {
    setDisplayed('');
    let i = 0;
    const id = setInterval(() => {
      if (i < text.length) { setDisplayed(prev => prev + text[i]); i++; }
      else clearInterval(id);
    }, 3);
    return () => clearInterval(id);
  }, [text]);

  return (
    <span>
      {displayed.split('\n').map((line, idx) => (
        <span key={idx}>{line}{idx < displayed.split('\n').length - 1 && <br />}</span>
      ))}
      <span className="cursor" />
    </span>
  );
}

export default function Hero() {
  const { t, lang } = useApp();
  useHeroReveal();

  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [cloneStyle, setCloneStyle] = useState<CSSProperties | null>(null);
  const [showTypewriter, setShowTypewriter] = useState(false);
  const [typewriterStyle, setTypewriterStyle] = useState<CSSProperties>({});
  const twTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const openCard = (idx: number) => {
    if (activeIdx !== null) return;
    const cardEl = document.querySelector(`[data-idx="${idx}"]`);
    if (!cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const startW = 200, startH = 420;

    setCloneStyle({
      position: 'fixed',
      left: cx - startW / 2,
      top: cy - startH / 2,
      width: startW,
      height: startH,
      transform: 'rotate(-25deg)',
    });
    setActiveIdx(idx);

    requestAnimationFrame(() => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const targetH = Math.min(vh * 0.86, 760);
      const targetW = targetH * (200 / 420);
      const targetLeft = (vw - targetW) / 2;
      const targetTop = (vh - targetH) / 2;

      setCloneStyle({
        position: 'fixed',
        left: targetLeft,
        top: targetTop,
        width: targetW,
        height: targetH,
        transform: 'rotate(0deg)',
      });

      if (vw > 900) {
        setTypewriterStyle({ left: targetLeft + targetW + 50, top: targetTop });
      } else {
        setTypewriterStyle({ left: '50%', transform: 'translateX(-50%)', top: targetTop + targetH + 30 });
      }

      twTimeout.current = setTimeout(() => setShowTypewriter(true), 600);
    });

    setOverlayOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeCard = () => {
    if (activeIdx === null) return;
    clearTimeout(twTimeout.current);
    setShowTypewriter(false);

    const cardEl = document.querySelector(`[data-idx="${activeIdx}"]`);
    if (cardEl) {
      const rect = cardEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      setCloneStyle({
        position: 'fixed',
        left: cx - 100,
        top: cy - 210,
        width: 200,
        height: 420,
        transform: 'rotate(-25deg)',
      });
    }

    setOverlayOpen(false);
    document.body.style.overflow = '';
    setTimeout(() => {
      setActiveIdx(null);
      setCloneStyle(null);
    }, 700);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeCard(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [activeIdx]);

  const dict = I18N[lang] || I18N.en;
  const typewriterText = activeIdx !== null ? (dict[`hero_tw_${activeIdx + 1}`] || 'Building the future of mobile.') : '';

  return (
    <section id="hero" className="hero-ref">
      <div className="hero-ref-inner">
        <div className="hero-ref-left">
          <h1 className="ref-title" data-reveal>
            <span className="nm-line" data-line-anim><span>Francisco</span></span>
            <span className="nm-line" data-line-anim><span>Pacheco</span><span className="plus">.</span></span>
          </h1>
          <p className="ref-sub" data-reveal>{t('ref_sub')}</p>

          <ul className="ref-bullets" data-reveal>
            <li>
              <span className="rb-ic">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>
              </span>
              <span>{t('rb_1')}</span>
            </li>
            <li>
              <span className="rb-ic">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
              </span>
              <span>{t('rb_2')}</span>
            </li>
            <li>
              <span className="rb-ic">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
              </span>
              <span>{t('rb_3')}</span>
            </li>
          </ul>

          <div className="ref-ctas" data-reveal>
            <a href="#projects" className="ref-cta-primary" draggable="false">
              <span>{t('cta_work')}</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 11L11 3M11 3H5M11 3V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </a>
            <a href="#resume" className="ref-cta-ghost" draggable="false">
              <span>{t('cta_resume')}</span>
            </a>
          </div>

          <div className="ref-foot" data-reveal>
            <div className="ref-stack">
              <span className="rs-logo rs-kotlin" title="Kotlin">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" style={{ color: '#7F52FF' }}><path d="M24 24H0V0h24L12 12Z" /></svg>
              </span>
              <span className="rs-logo rs-android" title="Android">
                <img src="/img/icons/android-head.png" alt="Android" />
              </span>
              <span className="rs-logo rs-compose" title="Compose">
                <img src="/img/icons/compose-logo.png" alt="Compose" />
              </span>
            </div>
            <div className="ref-socials">
              <a href="https://github.com/pach24" target="_blank" rel="noopener" className="rs-logo rs-social" title="GitHub">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>
              </a>
              <a href="https://www.linkedin.com/in/franciscopachecogomez/" target="_blank" rel="noopener" className="rs-logo rs-social" title="LinkedIn">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.238 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
              </a>
            </div>
          </div>
        </div>

        <div className="hero-ref-right" aria-hidden="true">
          <ScreenGrid onCardClick={openCard} />
        </div>
      </div>

      {/* Overlay */}
      <div className={`sc-overlay${overlayOpen ? ' sc-open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) closeCard(); }}>
        <button className="sc-overlay-close" aria-label="Close" onClick={closeCard}>✕</button>
      </div>

      {/* Clone card */}
      {activeIdx !== null && cloneStyle && (
        <div
          className="screen-card sc-active"
          style={{
            ...cloneStyle,
            position: 'fixed',
            zIndex: 201,
            margin: 0,
            overflow: 'hidden',
            borderRadius: '20px',
            background: '#000',
            cursor: 'zoom-out',
          }}
          onClick={closeCard}
        >
          <img src={MOCKS[activeIdx].img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} draggable="false" />
        </div>
      )}

      {/* Typewriter */}
      {activeIdx !== null && (
        <div
          className={`sc-typewriter${showTypewriter ? ' sc-visible' : ''}`}
          style={{ ...typewriterStyle, position: 'fixed', zIndex: 202 }}
        >
          {showTypewriter && <Typewriter text={typewriterText} />}
        </div>
      )}
    </section>
  );
}
