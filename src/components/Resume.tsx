import { useRef, type MouseEvent as RMouseEvent } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';

const PDF = '/docs/Resume_Francisco_Pacheco_Mobile_Developer.pdf';

/** The actual first page of the CV, as a sheet of paper that tilts toward the pointer. */
function Sheet({ label }: { label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: RMouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
  };
  const reset = () => { ref.current?.style.setProperty('--rx', '0deg'); ref.current?.style.setProperty('--ry', '0deg'); };
  return (
    <a ref={ref} className="rs-sheet" href={PDF} target="_blank" rel="noopener" onMouseMove={onMove} onMouseLeave={reset} aria-label={label} draggable="false">
      <span className="rs-sheet-under" aria-hidden="true" />
      <img src="/img/cv-preview.webp" alt="" loading="lazy" decoding="async" draggable="false" />
    </a>
  );
}

export default function Resume() {
  const { t } = useApp();
  const revealRef = useReveal();

  const tools: { label: string; items: string[]; dim?: boolean }[] = [
    { label: t('rs_daily'), items: ['Kotlin', 'Jetpack Compose', 'Coroutines & Flow', 'Room', 'Retrofit', 'Git'] },
    { label: t('rs_comfy'), items: ['Clean Architecture', 'MVVM / MVI', 'Firebase', 'Supabase', 'Swift & SwiftUI', 'Figma'] },
    { label: t('rs_ops'), items: ['MockK & Turbine', 'Jenkins', 'Docker', 'Bash', 'AWS', 'Cloudflare R2'] },
    { label: t('rs_learning'), items: ['Kotlin Multiplatform', 'iOS'], dim: true },
  ];
  const creds = [
    { y: '2026', what: t('rs_dam'), who: 'IES Los Montecillos' },
    { y: '2025', what: t('rs_aws'), who: 'AWS Academy' },
    { y: '2023', what: t('rs_c1'), who: 'Cambridge Assessment' },
    { y: '2020', what: t('rs_master'), who: 'Málaga' },
  ];

  return (
    <section id="resume" className="section resume" ref={revealRef}>
      <div className="section-inner">
        <div className="section-head">
          <span className="section-num mono">04</span>
          <span className="section-tag mono">{t('s_resume_tag')}</span>
        </div>

        <div className="rs">
          <div className="rs-left">
            <h2 className="h-display" data-reveal>
              <span>{t('resume_h1')} </span>
              <span className="serif italic">{t('resume_h2')} </span>
              <span>{t('resume_h3')}</span>
            </h2>
            <p className="rs-lede" data-reveal>{t('rs_lede')}</p>
            <div className="rs-sheet-wrap" data-reveal>
              <Sheet label={t('rs_open')} />
              <div className="rs-actions">
                <a className="rs-btn is-primary" href={PDF} target="_blank" rel="noopener" draggable="false">
                  {t('rs_open')}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 11L11 3M11 3H5M11 3V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                </a>
                <a className="rs-btn" href={PDF} download draggable="false">
                  {t('rs_dl')}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 2v8M3.5 6.5L7 10l3.5-3.5M2.5 12h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
                <span className="rs-meta mono">PDF · A4 · {t('rs_page')}</span>
              </div>
            </div>
          </div>

          <div className="rs-right">
            <div className="rs-block" data-reveal>
              <h3 className="rs-h mono">{t('rs_tools')}</h3>
              <dl className="rs-tools">
                {tools.map(g => (
                  <div key={g.label} className={g.dim ? 'is-dim' : undefined}>
                    <dt>{g.label}</dt>
                    <dd>{g.items.map((it, i) => <span key={it}>{it}{i < g.items.length - 1 && <i aria-hidden="true">, </i>}</span>)}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rs-block" data-reveal>
              <h3 className="rs-h mono">{t('rs_creds')}</h3>
              <ol className="rs-creds">
                {creds.map(c => (
                  <li key={c.what}>
                    <span className="rs-year mono">{c.y}</span>
                    <span className="rs-what">{c.what}</span>
                    <span className="rs-who">{c.who}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rs-block" data-reveal>
              <h3 className="rs-h mono">{t('rs_langs')}</h3>
              <ul className="rs-langs">
                <li><strong>{t('rs_es')}</strong><span>{t('rs_es_l')}</span></li>
                <li><strong>{t('rs_en')}</strong><span>{t('rs_en_l')}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
