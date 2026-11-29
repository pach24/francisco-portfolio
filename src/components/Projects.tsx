import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';
import FleetDiagram from './FleetDiagram';

type Work = { title: string; year: string; kind: string; line: string; stack: string; img: string; href: string; external?: boolean };

/** Floating preview that trails the pointer over the list (desktop only). */
function useHoverPreview() {
  const box = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<string | null>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });
  useEffect(() => () => cancelAnimationFrame(pos.current.raf), []);
  const loop = () => {
    const p = pos.current;
    p.x += (p.tx - p.x) * 0.16;
    p.y += (p.ty - p.y) * 0.16;
    const vx = Math.max(-14, Math.min(14, (p.tx - p.x) * 0.12));
    if (box.current) box.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${vx}deg)`;
    p.raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  const move = (e: React.MouseEvent) => {
    const p = pos.current;
    const host = (e.currentTarget as HTMLElement).getBoundingClientRect();
    p.tx = e.clientX - host.left; p.ty = e.clientY - host.top;
    if (!p.raf) p.raf = requestAnimationFrame(loop);
  };
  const enter = (src: string, e: React.MouseEvent) => {
    const p = pos.current;
    if (!img) { const host = (e.currentTarget.closest('.pw-list') as HTMLElement).getBoundingClientRect(); p.x = p.tx = e.clientX - host.left; p.y = p.ty = e.clientY - host.top; }
    setImg(src);
  };
  return { box, img, move, enter, leave: () => setImg(null) };
}

export default function Projects() {
  const { t } = useApp();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useReveal();
  useGridEffect(canvasRef, sectionRef);
  const preview = useHoverPreview();

  const rest: Work[] = [
    { title: 'Minerva', year: '2025', kind: 'ML · Android', line: t('pw_minerva'), stack: 'Python · FastAPI · scikit-learn · Kotlin · Compose', img: '/img/projects/minerva-cover.webp', href: 'https://github.com/pach24/Minerva', external: true },
    { title: 'S&R', year: '2025', kind: 'Android', line: t('pw_sr'), stack: 'Kotlin · Compose · Firebase · MVVM', img: '/img/projects/s&r-cover.webp', href: 'https://github.com/pach24/Schednd', external: true },
    { title: 'IberQube', year: '2026', kind: 'Android', line: t('pw_iber'), stack: 'Compose · Hilt · Clean Architecture · Retrofit', img: '/img/projects/IB2026FranciscoPG-cover.webp', href: 'https://github.com/pach24/IB2026FranciscoPG', external: true },
    { title: 'Flow Portfolio', year: '2026', kind: 'Web', line: t('pw_folio'), stack: 'React · TypeScript · Vite · Tailwind', img: '/img/projects/portfolio-cover.webp', href: 'https://github.com/pach24/francisco-portfolio', external: true },
    { title: t('pw_art_t'), year: '2019 — 2024', kind: '3D', line: t('pw_art'), stack: 'ZBrush · Blender · Substance · Unreal', img: '/img/art/submarine-corridor/cover.webp', href: '#/art' },
  ];

  return (
    <section
      id="projects"
      className="section projects"
      ref={(el: HTMLElement | null) => { sectionRef.current = el; revealRef.current = el; }}
    >
      <canvas id="projects-canvas" className="section-canvas" ref={canvasRef}></canvas>

      <div className="section-inner">
        <div className="section-head">
          <span className="section-num mono">03</span>
          <span className="section-tag mono">{t('s_proj_tag')}</span>
        </div>
        <h2 className="h-display" data-reveal>
          <span>{t('proj_h1')} </span>
          <span className="serif italic">{t('proj_h2')} </span>
          <span>{t('proj_h3')}</span>
        </h2>

        {/* Featured: the one in production */}
        <article className="pw-feat" data-reveal>
          <div className="pw-feat-img is-diagram"><FleetDiagram /></div>
          <div className="pw-feat-body">
            <p className="pw-live mono"><i aria-hidden="true" />{t('pw_feat')} · 2026</p>
            <h3>Fleet Ops</h3>
            <p className="pw-feat-line">{t('pw_fleet')}</p>
            <p className="pw-stack mono">Supabase · Cloudflare R2 · Vercel · PWA</p>
            <p className="pw-note">{t('pw_private')}</p>
          </div>
        </article>

        <h3 className="pw-more mono" data-reveal>{t('pw_more')}</h3>
        <div className="pw-list" onMouseMove={preview.move} onMouseLeave={preview.leave}>
          <div ref={preview.box} className={`pw-float${preview.img ? ' is-on' : ''}`} aria-hidden="true">
            {rest.map(w => <img key={w.img} src={w.img} alt="" className={preview.img === w.img ? 'is-active' : undefined} loading="lazy" />)}
          </div>
          <ol>
            {rest.map((w, i) => (
              <li key={w.title} data-reveal>
                <a
                  className="pw-row"
                  href={w.href}
                  target={w.external ? '_blank' : undefined}
                  rel={w.external ? 'noopener' : undefined}
                  draggable="false"
                  onMouseEnter={e => preview.enter(w.img, e)}
                >
                  <span className="pw-num mono">{String(i + 2).padStart(2, '0')}</span>
                  <span className="pw-thumb" aria-hidden="true"><img src={w.img} alt="" loading="lazy" /></span>
                  <span className="pw-main">
                    <span className="pw-title">{w.title}</span>
                    <span className="pw-line">{w.line}</span>
                    <span className="pw-stack mono">{w.stack}</span>
                  </span>
                  <span className="pw-side mono">{w.kind}<br />{w.year}</span>
                  <span className="pw-arrow" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 14L14 4M14 4H6.5M14 4v7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
