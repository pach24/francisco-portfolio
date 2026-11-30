import { useEffect, useLayoutEffect, useState, useCallback, useRef, useMemo, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';
import { useApp } from '../context/AppContext';
import { ART_PROJECTS, type ArtImage, type ArtProject } from '../data/art';
import { OPEN_SPRING, CLOSE_SPRING, SWAP_SPRING, IOS_EASE, prefersReducedMotion } from '../motion';
import { ART_BLUR } from '../data/art-blur';
import { sized, thumbSrc, warm, warmGallery, warmProject } from '../artPreload';

const smallSrc = (im: ArtImage) => sized(im.src, im.w, 'sm');
const blurOf = (src: string): CSSProperties | undefined => (ART_BLUR[src] ? { backgroundImage: `url("${ART_BLUR[src]}")` } : undefined);
/** Fades a picture in over its blurred preview once it has decoded. */
const markLoaded = (img: HTMLImageElement | null) => {
  if (!img) return;
  if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
  else img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
};

/* ------------------------------------------------------------------ *
 * Image viewer: the picture lifts out of its tile with a spring,
 * swaps with a short slide, and flies back home when you leave.
 * ------------------------------------------------------------------ */

type Rect = { left: number; top: number; width: number; height: number };

function fitRect(im: ArtImage): Rect {
  const vw = window.innerWidth, vh = window.innerHeight;
  const narrow = vw < 720;
  const padX = narrow ? 12 : 96;
  const padTop = narrow ? 72 : 84;
  const padBottom = narrow ? 92 : 76;
  const maxW = vw - padX * 2, maxH = vh - padTop - padBottom;
  const scale = Math.min(maxW / im.w, maxH / im.h, 1.6);
  const width = Math.round(im.w * scale), height = Math.round(im.h * scale);
  return { left: Math.round((vw - width) / 2), top: Math.round(padTop + (maxH - height) / 2), width, height };
}

function flipFrom(from: DOMRect, to: Rect) {
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${from.width / to.width})`;
}

const onScreen = (r: DOMRect) => r.bottom > 0 && r.top < window.innerHeight && r.width > 0;

function ImageViewer({ images, index, thumbs, onIndex, onClosed }: {
  images: ArtImage[];
  index: number;
  thumbs: React.MutableRefObject<(HTMLElement | null)[]>;
  onIndex: (i: number) => void;
  onClosed: () => void;
}) {
  const { lang } = useApp();
  const image = images[index];
  const total = images.length;
  const [rect, setRect] = useState<Rect>(() => fitRect(image));
  const [closing, setClosing] = useState(false);
  const [src, setSrc] = useState(() => (thumbs.current[index] as HTMLImageElement | null)?.querySelector('img')?.currentSrc || smallSrc(image));
  const imgRef = useRef<HTMLImageElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  const dir = useRef(0);
  const anim = useRef<Animation | null>(null);
  const reduced = prefersReducedMotion();

  // Hide the tile whose picture is "out" in the viewer, so it really looks lifted.
  useEffect(() => {
    const el = thumbs.current[index];
    el?.classList.add('is-lifted');
    return () => el?.classList.remove('is-lifted');
  }, [index, thumbs]);

  // Sharp version: show the cached thumbnail at once, then swap to full size when ready.
  useEffect(() => {
    const thumbImg = thumbs.current[index]?.querySelector('img');
    setSrc(thumbImg?.currentSrc || smallSrc(image));
    const full = new Image();
    full.src = image.src;
    full.decode?.().then(() => setSrc(image.src)).catch(() => setSrc(image.src));
    // Warm up the neighbours for instant swaps.
    [index + 1, index - 1].forEach(i => { const n = images[(i + total) % total]; if (n) new Image().src = n.src; });
  }, [index, image, images, total, thumbs]);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    const target = fitRect(image);
    setRect(target);
    anim.current?.cancel();
    if (first.current) {
      first.current = false;
      const thumb = thumbs.current[index]?.getBoundingClientRect();
      if (thumb && onScreen(thumb) && !reduced) {
        anim.current = el.animate(
          [{ transform: flipFrom(thumb, target) }, { transform: 'none' }],
          { duration: OPEN_SPRING.duration, easing: OPEN_SPRING.easing },
        );
      }
      return;
    }
    if (reduced) return;
    anim.current = el.animate(
      [{ transform: `translateX(${dir.current * 64}px) scale(.97)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: SWAP_SPRING.duration, easing: SWAP_SPRING.easing },
    );
  }, [index, image, thumbs, reduced]);

  const go = useCallback((d: number) => {
    if (closing) return;
    dir.current = d;
    onIndex((index + d + total) % total);
  }, [closing, index, total, onIndex]);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    // The header fades back in while the picture flies home underneath it.
    document.documentElement.classList.remove('art-viewing');
    const el = imgRef.current;
    const thumb = thumbs.current[index]?.getBoundingClientRect();
    const current = el ? getComputedStyle(el).transform : 'none';
    anim.current?.cancel();
    if (!el || reduced) { onClosed(); return; }
    const to = thumb && onScreen(thumb)
      ? [{ transform: flipFrom(thumb, rect) }]
      : [{ transform: 'scale(.94)', opacity: 0 }];
    const a = el.animate(
      [{ transform: current === 'none' ? 'none' : current, opacity: 1 }, ...to],
      { duration: thumb && onScreen(thumb) ? CLOSE_SPRING.duration : 320, easing: thumb && onScreen(thumb) ? CLOSE_SPRING.easing : IOS_EASE, fill: 'forwards' },
    );
    a.onfinish = onClosed;
  }, [closing, index, rect, thumbs, reduced, onClosed]);

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    document.documentElement.classList.add('art-viewing');
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.classList.remove('art-viewing');
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    const onResize = () => setRect(fitRect(image));
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [close, go, image]);

  // Swipe on touch screens.
  const swipe = useRef<{ x: number; y: number } | null>(null);

  return createPortal(
    <div
      className={`art-viewer${closing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={image[lang]}
      onPointerDown={e => { swipe.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={e => {
        const s = swipe.current; swipe.current = null;
        if (!s || e.pointerType === 'mouse') return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="art-viewer-backdrop" onClick={close} />
      <img
        ref={imgRef}
        key={index}
        className="art-viewer-img"
        src={src}
        alt={image[lang]}
        draggable={false}
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        onClick={close}
      />
      <div className="art-viewer-top">
        <button ref={backRef} type="button" className="art-viewer-back" onClick={close}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M15 9H3.5M8 4L3 9l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>{lang === 'es' ? 'Volver' : 'Back'}</span>
        </button>
        <span className="art-viewer-count mono">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
      </div>
      {total > 1 && (
        <>
          <button type="button" className="art-viewer-nav is-prev" aria-label={lang === 'es' ? 'Anterior' : 'Previous'} onClick={() => go(-1)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="art-viewer-nav is-next" aria-label={lang === 'es' ? 'Siguiente' : 'Next'} onClick={() => go(1)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </>
      )}
      <p className="art-viewer-cap" key={`cap-${index}`}>{image[lang]}</p>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ *
 * Justified rows: every image keeps its real proportions and each row
 * fills the width exactly, so there are no grey bars and no gaps.
 * ------------------------------------------------------------------ */

type Tile = { im: ArtImage; i: number; aspect: number; still: number };

function buildRows(tiles: Tile[], width: number, gap: number): Tile[][] {
  if (width < 640) return tiles.map(t => [t]);
  const target = Math.max(240, Math.min(340, width * 0.29));
  const n = tiles.length;
  const heightOf = (i: number, j: number) => {
    let sum = 0;
    for (let k = i; k < j; k++) sum += tiles[k].aspect;
    return (width - gap * (j - i - 1)) / sum;
  };
  // Pick the row breaks that keep every row closest to the target height
  // (each row always fills the width exactly). Tall rows are penalised more.
  const cost = new Array<number>(n + 1).fill(Infinity);
  const prev = new Array<number>(n + 1).fill(0);
  cost[0] = 0;
  for (let j = 1; j <= n; j++) {
    for (let i = Math.max(0, j - 4); i < j; i++) {
      const h = heightOf(i, j);
      const d = (h - target) / target;
      const c = cost[i] + (d > 0 ? d * d * 2.2 : d * d);
      if (c < cost[j]) { cost[j] = c; prev[j] = i; }
    }
  }
  const rows: Tile[][] = [];
  for (let j = n; j > 0; j = prev[j]) rows.unshift(tiles.slice(prev[j], j));
  return rows;
}

function JustifiedStack({ project, onOpen, thumbs }: {
  project: ArtProject;
  onOpen: (still: number) => void;
  thumbs: React.MutableRefObject<(HTMLElement | null)[]>;
}) {
  const { lang, t } = useApp();
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const gap = width < 640 ? 10 : 14;

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tiles = useMemo(() => {
    let still = 0;
    return project.images.map((im, i) => ({ im, i, aspect: im.w / im.h, still: im.video ? -1 : still++ }));
  }, [project]);
  const rows = useMemo(() => (width ? buildRows(tiles, width, gap) : []), [tiles, width, gap]);

  // Tiles glide in as they scroll into view.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    el.querySelectorAll('.art-tile:not(.in)').forEach(n => io.observe(n));
    return () => io.disconnect();
  }, [rows]);

  return (
    <section className="art-stack" ref={wrap} style={{ '--gap': `${gap}px` } as CSSProperties}>
      {rows.map((row, r) => (
        <div className="art-row" key={r}>
          {row.map((tile, k) => {
            const { im } = tile;
            const style = { flex: `${tile.aspect} 1 0%`, aspectRatio: `${im.w} / ${im.h}`, '--k': k } as CSSProperties;
            return (
              <figure className="art-tile" key={im.src} style={style}>
                {im.video ? (
                  <video src={im.video} poster={im.src} controls loop muted playsInline preload="none" aria-label={im[lang]} />
                ) : (
                  <button
                    type="button"
                    className="art-tile-btn"
                    ref={el => { thumbs.current[tile.still] = el; }}
                    onClick={() => onOpen(tile.still)}
                    aria-label={`${im[lang]} — ${t('art_zoom')}`}
                  >
                    <span className="art-blur" style={blurOf(im.src)} aria-hidden="true" />
                    <img
                      ref={markLoaded}
                      src={thumbSrc(im)}
                      alt={im[lang]}
                      loading={r < 3 ? 'eager' : 'lazy'}
                      fetchPriority={r === 0 ? 'high' : undefined}
                      decoding="async"
                      draggable={false}
                    />
                    <figcaption>{im[lang]}</figcaption>
                  </button>
                )}
              </figure>
            );
          })}
        </div>
      ))}
    </section>
  );
}

/* ------------------------------------------------------------------ */

/** Sticky header shared by the art and case-study pages. */
export function ArtHeader({ section = 'Art', home = '#/art' }: { section?: string; home?: string }) {
  const { lang, toggleLang, t } = useApp();
  return (
    <header className="art-head">
      <a className="art-back" href="#projects" draggable="false">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M11 7H3M3 7l4-4M3 7l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>{t('art_back')}</span>
      </a>
      <a className="art-brand" href={home} draggable="false">
        <img src="/img/logo/fp.png" alt="FP" />
        <span>Francisco Pacheco <em className="mono">/ {section}</em></span>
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
  useEffect(() => { warmGallery(); }, []);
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
        {ART_PROJECTS.map((p, i) => (
          <a key={p.slug} className="art-card" href={`#/art/${p.slug}`} draggable="false" data-reveal style={{ '--i': i % 3 } as CSSProperties}
            onPointerEnter={() => warmProject(p.slug, true)} onFocus={() => warmProject(p.slug, true)} onPointerDown={() => warmProject(p.slug, true)}>
            <div className="art-card-img">
              <span className="art-blur" style={blurOf(p.cover)} aria-hidden="true" />
              <img
                ref={markLoaded}
                src={sized(p.cover, 1280, 'xs')}
                srcSet={`${sized(p.cover, 1280, 'xs')} 640w, ${p.cover} 1280w`}
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 30vw"
                alt={p.title}
                loading="eager"
                fetchPriority={i < 3 ? 'high' : undefined}
                decoding="async"
              />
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
  const stills = useMemo(() => project.images.filter(im => !im.video), [project]);
  const thumbs = useRef<(HTMLElement | null)[]>([]);
  const reveal = useReveal<HTMLDivElement>();
  const next = ART_PROJECTS[(ART_PROJECTS.findIndex(p => p.slug === project.slug) + 1) % ART_PROJECTS.length];
  // Once this project is on screen, quietly fetch the rest of it and the next one.
  useEffect(() => { warmGallery(); warm(project.images.map(thumbSrc)); if (next) warmProject(next.slug); }, [project, next]);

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

      <JustifiedStack key={project.slug} project={project} thumbs={thumbs} onOpen={setOpen} />

      {next && next.slug !== project.slug && (
        <section className="art-next-wrap">
          <a className="art-next" href={`#/art/${next.slug}`} draggable="false" data-reveal>
            <div className="art-next-img"><img src={sized(next.cover, 1280, 'xs')} srcSet={`${sized(next.cover, 1280, 'xs')} 640w, ${next.cover} 1280w`} sizes="(max-width: 640px) 100vw, 40vw" alt="" loading="lazy" decoding="async" /></div>
            <div className="art-next-text">
              <span className="mono">{t('art_next')}</span>
              <strong>{next.title}</strong>
              <em>{next.subtitle[lang]}</em>
            </div>
            <svg className="art-next-arrow" width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M4 11h13M12 5l6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </section>
      )}

      {open !== null && (
        <ImageViewer images={stills} index={open} thumbs={thumbs} onIndex={setOpen} onClosed={() => setOpen(null)} />
      )}
    </div>
  );
}

export default function ArtPage({ route }: { route: string }) {
  const { t } = useApp();
  const slug = route.replace(/^#\/art\/?/, '');
  const project = ART_PROJECTS.find(p => p.slug === slug);

  // A new page, not a section further down: jump to the top before paint, no smooth scroll.
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [route]);

  const bgRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useGridEffect(canvasRef, bgRef);

  return (
    <div className="art-page">
      <div className="art-bg" ref={bgRef} aria-hidden="true"><canvas ref={canvasRef} /></div>
      <ArtHeader />
      <main key={route} className="page-in">
        {slug && project ? <Project key={project.slug} project={project} /> : <Gallery />}
        {slug && !project && <p className="art-empty">{t('art_notfound')}</p>}
      </main>
      <footer className="art-foot mono">
        © 2026 · Francisco Pacheco · Málaga ·{' '}
        <a href="https://www.artstation.com/franciscopacheco" target="_blank" rel="noopener noreferrer">ArtStation</a>
      </footer>
    </div>
  );
}
