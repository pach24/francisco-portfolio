import { useEffect, useState, useCallback, useRef, type MouseEvent as RMouseEvent } from 'react';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';
import { useApp } from '../context/AppContext';
import { ART_PROJECTS, type ArtImage, type ArtProject } from '../data/art';

// Moves the zoom origin to the cursor so the image zooms in place, inside its frame.
const track = (e: RMouseEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--zx', ((e.clientX - r.left) / r.width) * 100 + '%');
  el.style.setProperty('--zy', ((e.clientY - r.top) / r.height) * 100 + '%');
};

function Lightbox({ images, index, onClose, onChange }: {
  images: ArtImage[];
  index: number;
  onClose: () => void;
  onChange: (i: number) => void;
}) {
  const { lang } = useApp();
  const total = images.length;
  const go = useCallback((d: number) => onChange((index + d + total) % total), [index, total, onChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  const image = images[index];
  return (
    <div className="art-lb" role="dialog" aria-modal="true" onClick={onClose}>
      <button className="art-lb-btn art-lb-close" aria-label="Close" onClick={onClose}>×</button>
      <button className="art-lb-btn art-lb-prev" aria-label="Previous" onClick={e => { e.stopPropagation(); go(-1); }}>‹</button>
      <button className="art-lb-btn art-lb-next" aria-label="Next" onClick={e => { e.stopPropagation(); go(1); }}>›</button>
      <img src={image.src} alt={image[lang]} onClick={e => e.stopPropagation()} />
      <div className="art-lb-cap mono" onClick={e => e.stopPropagation()}>
        <span>{image[lang]}</span>
        <span>{index + 1} / {total}</span>
      </div>
    </div>
  );
}

function ArtHeader() {
  const { lang, toggleLang, t } = useApp();
  return (
    <header className="art-head">
      <a className="art-back" href="#projects" draggable="false">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M11 7H3M3 7l4-4M3 7l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>{t('art_back')}</span>
      </a>
      <a className="art-brand" href="#/art" draggable="false">
        <img src="/img/logo/fp.png" alt="FP" />
        <span>Francisco Pacheco <em className="mono">/ Art</em></span>
      </a>
      <button className="lang" aria-label="Toggle language" onClick={toggleLang}>
        <span data-active={lang === 'en' ? 'true' : 'false'}>EN</span>
        <span className="sep" data-active="false">/</span>
        <span data-active={lang === 'es' ? 'true' : 'false'}>ES</span>
      </button>
    </header>
  );
}

function Gallery() {
  const { lang, t } = useApp();
  const reveal = useReveal<HTMLDivElement>();
  return (
    <div ref={reveal}>
      <section className="art-intro">
        <span className="mono art-eyebrow" data-reveal>{t('art_eyebrow')}</span>
        <h1 data-line-anim><span>{t('art_title')}</span></h1>
        <p data-reveal>{t('art_lede')}</p>
        <a className="art-ext mono" data-reveal href="https://www.artstation.com/franciscopacheco" target="_blank" rel="noopener noreferrer">
          {t('art_artstation')} ↗
        </a>
      </section>
      <section className="art-grid">
        {ART_PROJECTS.map(p => (
          <a key={p.slug} className="art-card" href={`#/art/${p.slug}`} draggable="false" data-reveal>
            <div className="art-card-img" onMouseMove={track}>
              <img src={p.cover} alt={p.title} loading="lazy" />
              <span className="art-card-view mono">{t('art_view')} →</span>
            </div>
            <div className="art-card-meta">
              <div>
                <h2>{p.title}</h2>
                <p>{p.subtitle[lang]}</p>
              </div>
              <span className="mono">{p.year ? `${p.year} · ` : ''}{p.images.length} {t('art_images')}</span>
            </div>
          </a>
        ))}
      </section>
    </div>
  );
}

function Project({ project }: { project: ArtProject }) {
  const { lang, t } = useApp();
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const stills = project.images.filter(im => !im.video);
  const reveal = useReveal<HTMLDivElement>();

  return (
    <div ref={reveal}>
      <section className="art-project-head">
        <a className="art-crumb mono" href="#/art">← {t('art_all')}</a>
        <h1 data-line-anim><span>{project.title}</span></h1>
        <div className="art-project-meta mono">{project.year ? `${project.year} · ` : ''}{project.subtitle[lang]}</div>
        <p>{project.description[lang]}</p>
        <div className="art-tags">
          {project.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
        {project.credit && (
          <p className="art-credit mono">
            {project.credit[lang]}{' '}
            {project.credit.url
              ? <a href={project.credit.url} target="_blank" rel="noopener noreferrer">{project.credit.name}</a>
              : <strong>{project.credit.name}</strong>}
          </p>
        )}
        {project.link && (
          <a className="art-ext mono" href={project.link.url} target="_blank" rel="noopener noreferrer">
            {project.link[lang]} ↗
          </a>
        )}
      </section>
      <section className="art-stack">
        {project.images.map((im, i) => (
          <figure key={im.src} data-reveal>
            {im.video ? (
              <video className="art-stack-video" src={im.video} poster={im.src} width={im.w} height={im.h}
                controls loop muted playsInline preload="none" aria-label={im[lang]} />
            ) : (
              <button className="art-stack-img" onMouseMove={track} onClick={() => setOpen(stills.indexOf(im))} aria-label={`${im[lang]} — ${t('art_zoom')}`}>
                <img
                  src={im.src}
                  srcSet={im.w > 1280 ? `${im.src.replace('.webp', '-sm.webp')} 1280w, ${im.src} ${im.w}w` : undefined}
                  sizes="(max-width: 900px) 100vw, 1336px"
                  alt={im[lang]} width={im.w} height={im.h} loading={i < 2 ? 'eager' : 'lazy'} />
              </button>
            )}
            <figcaption className="mono">{String(i + 1).padStart(2, '0')} — {im[lang]}</figcaption>
          </figure>
        ))}
      </section>
      {open !== null && <Lightbox images={stills} index={open} onClose={close} onChange={setOpen} />}
    </div>
  );
}

export default function ArtPage({ route }: { route: string }) {
  const { t } = useApp();
  const slug = route.replace(/^#\/art\/?/, '');
  const project = ART_PROJECTS.find(p => p.slug === slug);

  useEffect(() => { window.scrollTo(0, 0); }, [route]);

  const bgRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useGridEffect(canvasRef, bgRef);

  return (
    <div className="art-page">
      <div className="art-bg" ref={bgRef} aria-hidden="true"><canvas ref={canvasRef} /></div>
      <ArtHeader />
      <main>
        {slug && project ? <Project project={project} /> : <Gallery />}
        {slug && !project && <p className="art-empty">{t('art_notfound')}</p>}
      </main>
      <footer className="art-foot mono">
        © 2026 · Francisco Pacheco · Málaga ·{' '}
        <a href="https://www.artstation.com/franciscopacheco" target="_blank" rel="noopener noreferrer">ArtStation</a>
      </footer>
    </div>
  );
}
