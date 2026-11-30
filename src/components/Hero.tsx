import { useEffect, useRef, useState } from 'react';
import { ScreenViewer, useScreenViewer, type ScreenCaption, type Turn } from './ScreenViewer';
import { useApp } from '../context/AppContext';
import { useHeroReveal } from '../hooks/useReveal';
import { I18N } from '../i18n';

const MOCKS: { img: string }[] = [
  { img: '/img/hero/hero-1.webp' },
  { img: '/img/hero/hero-2.webp' },
  { img: '/img/hero/hero-3.webp' },
  { img: '/img/hero/hero-4.webp' },
  { img: '/img/hero/hero-5.webp' },
  { img: '/img/hero/hero-6.webp' },
];

/** The art card turns sideways when opened, into the full render its screen was cropped from. */
const TURNS: Record<number, Turn> = {
  5: { src: '/img/art/submarine-corridor/cover.webp', size: [1280, 728], crop: [112, 328] },
};

function ScreenGrid({ onCardClick, cardRefs, activeIdx }: {
  onCardClick: (idx: number) => void;
  cardRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  activeIdx: number | null;
}) {
  const [visible, setVisible] = useState<boolean[]>(Array(6).fill(false));

  useEffect(() => {
    const timers = MOCKS.map((_, i) => setTimeout(() => {
      setVisible(prev => {
        const next = [...prev];
        next[i] = true;
        return next;
      });
    }, 200 + i * 80));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Pause the floating phones while the hero is scrolled away.
  const sceneRef = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const floatClasses = (i: number) => {
    const col = i % 3;
    const dir = col === 1 ? 'sc-up' : '';
    const delays = ['sc-d1', 'sc-d2', 'sc-d3', 'sc-d4', 'sc-d5', ''];
    return `sc-float ${dir} ${delays[i]}`.trim();
  };

  return (
    <div
      id="phones-scene"
      ref={sceneRef}
      className={[activeIdx !== null && 'is-viewing', offscreen && 'is-offscreen'].filter(Boolean).join(' ') || undefined}
    >
      {MOCKS.map((m, i) => (
        <div
          key={i}
          ref={(el) => { cardRefs.current[i] = el; }}
          className={`screen-card ${floatClasses(i)}${!visible[i] ? ' sc-hidden' : ''}${activeIdx === i ? ' sc-lifted' : ''}`}
          data-idx={i}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onCardClick(i)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCardClick(i); } }}
          tabIndex={0}
          role="button"
          aria-label={`View screen ${i + 1}`}
          style={{ transitionDelay: visible[i] ? undefined : `${i * 80}ms`, background: '#000' }}
        >
          <img src={m.img} alt="" draggable="false" decoding="async" />
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  const { t, lang } = useApp();
  useHeroReveal();

  const viewer = useScreenViewer(i => TURNS[i]);

  const dict = I18N[lang] || I18N.en;
  const caption: ScreenCaption | null = (() => {
    if (viewer.active === null) return null;
    const raw: string = dict[`hero_tw_${viewer.active + 1}`] || '';
    const [head = '', body = ''] = raw.split('\n\n');
    const [title, tag] = head.split(' · ');
    const links: Record<number, string> = { 0: '#about', 5: '#/art' };
    const href = links[viewer.active];
    const label: string | undefined = dict[`hero_cta_${viewer.active + 1}`];
    return { title, tag, body, link: href && label ? { href, label } : undefined };
  })();

  return (
    <section id="hero" className="hero-ref">
      <div className="hero-ref-inner">
        <div className="hero-ref-left">
          <h1 className="ref-title" data-reveal>
            <span className="nm-line" data-line-anim><span>Francisco</span></span>
            <span className="nm-line" data-line-anim><span>Pacheco</span><span className="plus">.</span></span>
          </h1>
          <p className="ref-sub" data-reveal>{t('ref_sub')}</p>

          <p className="ref-line" data-reveal>{t('hero_line')}</p>

          <div className="ref-ctas" data-reveal>
            <a href="#projects" className="ref-cta-primary" draggable="false">
              <span>{t('cta_work')}</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 11L11 3M11 3H5M11 3V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </a>
            <a href="#resume" className="ref-cta-ghost" draggable="false">
              <span>{t('cta_resume')}</span>
            </a>
          </div>

          <p className="ref-where mono" data-reveal><i aria-hidden="true" />{t('hero_where')}</p>
        </div>

        <div className="hero-ref-right">
          <ScreenGrid onCardClick={viewer.open} cardRefs={viewer.cards} activeIdx={viewer.active} />
        </div>
      </div>

      <ScreenViewer {...viewer} images={MOCKS.map(m => m.img)} caption={caption} backLabel={lang === 'es' ? 'Volver' : 'Back'} />
    </section>
  );
}
