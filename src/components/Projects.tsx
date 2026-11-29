import { useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';

interface Project {
  title: string;
  titleAccent?: string;
  tagKey: string;
  descKey: string;
  linkKey: string;
  stack: string[];
  img: string;
  link: string;
}

const PROJECTS: Project[] = [
  {
    title: 'Fleet Ops',
    tagKey: 'proj6_tag', descKey: 'proj6_desc', linkKey: 'proj_link_live',
    stack: ['PWA', 'Supabase', 'Vercel', 'Cloudflare R2'],
    img: '/img/projects/fleet-ops-cover.webp',
    link: '', // private codebase: shows an "in production" status instead of a button
  },
  {
    title: 'Minerva',
    tagKey: 'proj5_tag', descKey: 'proj5_desc', linkKey: 'proj_link_github',
    stack: ['Python', 'FastAPI', 'scikit-learn', 'Kotlin', 'Compose'],
    img: '/img/projects/minerva-cover.webp',
    link: 'https://github.com/pach24/Minerva',
  },
  {
    title: 'S&R',
    tagKey: 'proj2_tag', descKey: 'proj2_desc', linkKey: 'proj_link_github',
    stack: ['Kotlin', 'Compose', 'Firebase', 'MVVM'],
    img: '/img/projects/s&r-cover.webp',
    link: 'https://github.com/pach24/Schednd',
  },
  {
    title: 'IberQube',
    tagKey: 'proj1_tag', descKey: 'proj1_desc', linkKey: 'proj_link_github',
    stack: ['Compose', 'Hilt', 'Clean Arch', 'Retrofit'],
    img: '/img/projects/IB2026FranciscoPG-cover.webp',
    link: 'https://github.com/pach24/IB2026FranciscoPG',
  },
  {
    title: 'Flow Portfolio',
    titleAccent: 'Portfolio',
    tagKey: 'proj3_tag', descKey: 'proj3_desc', linkKey: 'proj_link_github',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind'],
    img: '/img/projects/portfolio-cover.webp',
    link: 'https://github.com/pach24/francisco-portfolio',
  },
];

function ProjectCard({ project, t }: { project: Project; t: (key: string) => string }) {
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const onMove = (e: MouseEvent) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    };
    card.addEventListener('mousemove', onMove);
    return () => card.removeEventListener('mousemove', onMove);
  }, []);

  const isExternal = project.link && project.link !== '#';

  return (
    <article className="proj-card" data-reveal ref={cardRef} style={{ cursor: 'pointer' }}>
      <div className="proj-mock">
        <img src={project.img} alt={project.title} loading="lazy" />
      </div>
      <div className="proj-meta">
        <span className="proj-tag">{t(project.tagKey)}</span>
        <h3 className="proj-title">
          {project.titleAccent ? (
            <>Flow <span className="dot-accent">Portfolio</span></>
          ) : project.title}
        </h3>
        <p className="proj-desc">{t(project.descKey)}</p>
        <div className="proj-stack">
          {project.stack.map(s => <span key={s}>{s}</span>)}
        </div>
        {isExternal ? (
          <a className="proj-link" href={project.link} target="_blank" rel="noopener">
            {t(project.linkKey)}
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          </a>
        ) : (
          <span className="proj-link proj-link-static"><span className="status-dot" aria-hidden="true" />{t(project.linkKey)}</span>
        )}
      </div>
    </article>
  );
}

export default function Projects() {
  const { t } = useApp();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useReveal();
  useGridEffect(canvasRef, sectionRef);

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
        <div className="projects-head">
          <h2 className="h-display" data-reveal>
            <span>{t('proj_h1')} </span>
            <span className="serif italic">{t('proj_h2')} </span>
            <span>{t('proj_h3')}</span>
          </h2>
          <p className="lede-sm" data-reveal>{t('proj_lede')}</p>
        </div>
      </div>

      <div className="section-inner">
        <div className="project-grid" id="project-scroller">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={i} project={p} t={t} />
          ))}
        </div>
        <a className="art-teaser" href="#/art" draggable="false">
          <div>
            <span className="mono">{t('art_teaser_tag')}</span>
            <h3>{t('art_teaser_h')}</h3>
            <p>{t('art_teaser_p')}</p>
          </div>
          <span className="art-teaser-cta">
            {t('art_teaser_cta')}
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          </span>
        </a>
      </div>
    </section>
  );
}
