import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';
import { ArtHeader } from './ArtPage';
import { WORK, WORK_LABELS, type Diagram, type WorkProject } from '../data/work';

/** Plays a muted screen recording only while it's on screen. */
function ScreenVideo({ src, webm, poster }: { src: string; webm?: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} poster={poster} muted loop playsInline preload="metadata" controls={false}>
      {webm && <source src={webm} type='video/webm; codecs="vp9"' />}
      <source src={src} type="video/mp4" />
    </video>
  );
}

function Phone({ children, tilt = 0 }: { children: React.ReactNode; tilt?: number }) {
  return (
    <div className="wk-phone" style={{ '--tilt': `${tilt}deg` } as CSSProperties}>
      <div className="wk-phone-screen">{children}</div>
    </div>
  );
}

/** The app itself: a recording in a phone frame, else its screenshots, else the cover. */
function Showcase({ p }: { p: WorkProject }) {
  const { lang } = useApp();
  const { videos, shots, wide, framed, noCover } = p.media;
  if (noCover && !videos?.length && !shots?.length) return null;
  return (
    <section className="wk-show" data-reveal>
      {videos?.length ? (
        <div className="wk-phones">
          {videos.map((v, i) => {
            const tilt = videos.length > 1 ? (i - (videos.length - 1) / 2) * 5 : 0;
            const video = <ScreenVideo src={v.src} webm={v.webm} poster={v.poster} />;
            return framed
              ? <div key={v.src} className="wk-shot" style={{ '--tilt': `${tilt}deg` } as CSSProperties}>{video}</div>
              : <Phone key={v.src} tilt={tilt}>{video}</Phone>;
          })}
        </div>
      ) : shots?.length ? (
        <div className="wk-phones">
          {shots.map((s, i) => {
            const tilt = shots.length > 1 ? (i - (shots.length - 1) / 2) * 5 : 0;
            const img = <img src={s} alt={`${p.title} — ${i + 1}`} loading="eager" decoding="async" />;
            return framed
              ? <div key={s} className="wk-shot" style={{ '--tilt': `${tilt}deg` } as CSSProperties}>{img}</div>
              : <Phone key={s} tilt={tilt}>{img}</Phone>;
          })}
        </div>
      ) : (
        <div className="wk-cover"><img src={p.cover} alt={p.title} decoding="async" fetchPriority="high" /></div>
      )}
      {wide && (
        <figure className="wk-wide">
          <img src={wide.src} alt={wide.caption[lang]} loading="lazy" decoding="async" />
          <figcaption className="mono">{wide.caption[lang]}</figcaption>
        </figure>
      )}
    </section>
  );
}

/** Clean Architecture at a glance: three layers pointing inwards, data talking to the outside. */
function ArchDiagram({ d }: { d: Diagram }) {
  const { lang } = useApp();
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !reduced) el.unpauseAnimations(); else el.pauseAnimations(); }, { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const rows = [60, 205, 350]; // layer box tops
  const H = 100, X = 40, W = 430;
  const svcY = d.services.map((_, i) => 110 + i * 120);
  const fromY = rows[d.wireFrom ?? 2] + H / 2;
  const wire = (y: number) => `M ${X + W} ${fromY} C 540 ${fromY}, 520 ${y}, 586 ${y}`;

  return (
    <svg ref={ref} className="fd wk-arch" viewBox="0 0 800 480" role="img"
      aria-label={`${d.layers.map(l => l.name).join(', ')} → ${d.services.map(s => s.name).join(', ')}`}>
      <defs>
        <pattern id="wk-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="rgba(255,255,255,.07)" /></pattern>
        <radialGradient id="wk-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#3B82F6" stopOpacity=".22" /><stop offset="100%" stopColor="#3B82F6" stopOpacity="0" /></radialGradient>
        <marker id="wk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="rgba(147,180,255,.75)" /></marker>
      </defs>
      <rect width="800" height="480" fill="#0b0c10" />
      <rect width="800" height="480" fill="url(#wk-dots)" />
      <ellipse cx={X + W / 2} cy="255" rx="260" ry="200" fill="url(#wk-glow)" />

      {/* presentation calls the domain; the domain is implemented in data */}
      <path d={`M ${X + W / 2} ${rows[0] + H} V ${rows[1] - 4}`} className="wk-dep" markerEnd="url(#wk-arrow)" />
      <path d={`M ${X + W / 2} ${rows[1] + H} V ${rows[2] - 4}`} className="wk-dep" markerEnd="url(#wk-arrow)" />
      {d.edges?.map((e, i) => (
        <text key={e.en} x={X + W / 2 + 14} y={(i === 0 ? rows[0] + H : rows[1] + H) + 27} className="wk-edge">{e[lang]}</text>
      ))}

      {d.layers.map((l, i) => {
        const lines = l.items[lang].split('\n');
        const top = rows[i] + (lines.length > 1 ? 34 : 42);
        return (
          <g key={l.name}>
            <rect x={X} y={rows[i]} width={W} height={H} rx="16" className={`fd-node${i === 1 ? ' wk-core' : ''}`} />
            <text x={X + 26} y={top} className="fd-t">{l.name}</text>
            {lines.map((line, k) => <text key={k} x={X + 26} y={top + 26 + k * 19} className="fd-s">{line}</text>)}
          </g>
        );
      })}

      {d.services.map((s, i) => <path key={'w' + s.name} id={`wk-w-${i}`} d={wire(svcY[i])} className="fd-wire" />)}
      {d.services.map((s, i) => (
        <circle key={'p' + s.name} r="3.2" className="fd-pulse">
          <animateMotion dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .2 1"><mpath href={`#wk-w-${i}`} /></animateMotion>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
        </circle>
      ))}
      {d.services.map((s, i) => (
        <g key={s.name}>
          <rect x="586" y={svcY[i] - 40} width="180" height="80" rx="14" className="fd-node" />
          <text x="606" y={svcY[i] - 6} className="fd-t wk-svc">{s.name}</text>
          <text x="606" y={svcY[i] + 20} className="fd-s">{s.note[lang]}</text>
        </g>
      ))}
    </svg>
  );
}

function CaseStudy({ p }: { p: WorkProject }) {
  const { lang } = useApp();
  const L = WORK_LABELS[lang];
  const reveal = useReveal<HTMLDivElement>();
  const i = WORK.findIndex(w => w.slug === p.slug);
  const next = WORK[(i + 1) % WORK.length];
  const section = (n: number, label: string) => <span className="wk-num mono">{String(n).padStart(2, '0')} · {label}</span>;

  return (
    <div ref={reveal}>
      <section className="art-project-head wk-head">
        <a className="art-crumb mono" href="#projects">← {L.back}</a>
        <div className="art-project-meta mono">{p.kind} · {p.year}</div>
        <h1 data-line-anim><span>{p.title}</span></h1>
        <p className="wk-lede">{p.lede[lang]}</p>
        <dl className="wk-meta" data-reveal>
          <div><dt className="mono">{L.role}</dt><dd>{p.context[lang]}</dd></div>
          <div><dt className="mono">{L.platform}</dt><dd>{p.platform}</dd></div>
          <div className="wk-meta-stack"><dt className="mono">{L.stack}</dt><dd>{p.stack.join(' · ')}</dd></div>
        </dl>
        <a className="art-ext mono" href={p.repo} target="_blank" rel="noopener noreferrer" data-reveal>{L.code} ↗</a>
      </section>

      <Showcase p={p} />

      <section className="wk-facts" data-reveal>
        {p.facts.map(f => (
          <div key={f.value + f.label.en}><strong>{f.value}</strong><span>{f.label[lang]}</span></div>
        ))}
      </section>

      <section className="wk-body">
        <div className="wk-pair" data-reveal>
          <div>{section(1, L.problem)}<p className="wk-big">{p.problem[lang]}</p></div>
          <div>
            {section(2, L.solution)}
            <p>{p.solution[lang]}</p>
            <ul className="wk-list">{p.features.map(f => <li key={f.en}>{f[lang]}</li>)}</ul>
          </div>
        </div>

        <div className="wk-block" data-reveal>
          {section(3, L.arch)}
          <div className="wk-arch-wrap"><ArchDiagram d={p.diagram} /></div>
        </div>

        <div className="wk-block">
          <div data-reveal>{section(4, L.decisions)}</div>
          <div className="wk-decisions">
            {p.decisions.map((d, k) => (
              <article key={d.title.en} data-reveal style={{ '--i': k % 2 } as CSSProperties}>
                <h3>{d.title[lang]}</h3>
                <p>{d.body[lang]}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="wk-block wk-learned" data-reveal>
          {section(5, L.learned)}
          <p className="wk-big">{p.learned[lang]}</p>
        </div>
      </section>

      {next && next.slug !== p.slug && (
        <section className="art-next-wrap">
          <a className="art-next" href={`#/work/${next.slug}`} draggable="false" data-reveal>
            <div className="art-next-img"><img src={next.cover} alt="" loading="lazy" decoding="async" /></div>
            <div className="art-next-text">
              <span className="mono">{L.next}</span>
              <strong>{next.title}</strong>
              <em>{next.kind} · {next.year}</em>
            </div>
            <svg className="art-next-arrow" width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M4 11h13M12 5l6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </section>
      )}
    </div>
  );
}

export default function WorkPage({ route }: { route: string }) {
  const { lang } = useApp();
  const slug = route.replace(/^#\/work\/?/, '');
  const project = WORK.find(p => p.slug === slug);

  // A new page, not a section further down: jump to the top before paint, no smooth scroll.
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [route]);
  useEffect(() => { WORK.forEach(w => { new Image().src = w.cover; }); }, []);

  const bgRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useGridEffect(canvasRef, bgRef);

  return (
    <div className="art-page">
      <div className="art-bg" ref={bgRef} aria-hidden="true"><canvas ref={canvasRef} /></div>
      <ArtHeader section="Work" home="#projects" />
      <main key={route} className="page-in">
        {project ? <CaseStudy key={project.slug} p={project} /> : <p className="art-empty">{WORK_LABELS[lang].notfound}</p>}
      </main>
      <footer className="art-foot mono">© 2026 · Francisco Pacheco · Málaga</footer>
    </div>
  );
}
