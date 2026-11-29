import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';

export default function About() {
  const { t } = useApp();
  const revealRef = useReveal();
  const facts = [
    [t('ab_k1'), t('ab_v1')],
    [t('ab_k2'), t('ab_v2')],
    [t('ab_k3'), t('ab_v3')],
    [t('ab_k4'), t('ab_v4')],
  ];

  return (
    <section id="about" className="section about" ref={revealRef}>
      <div className="section-inner">
        <div className="section-head">
          <span className="section-num mono">01</span>
          <span className="section-tag mono">{t('s_about_tag')}</span>
        </div>

        <div className="ab">
          <div className="ab-copy">
            <h2 className="h-display" data-reveal>
              <span className="ab-l1">{t('about_h1')} <span className="serif">{t('about_h2')}</span></span>{' '}
              <span>{t('about_h3')}</span>
            </h2>
            <div className="ab-body">
              <p data-reveal>{t('ab_p1')}</p>
              <p data-reveal>{t('ab_p2')}</p>
              <p data-reveal>{t('ab_p3')}</p>
            </div>
          </div>

          <aside className="ab-side" data-reveal>
            <figure className="ab-photo">
              <img src="/img/avatar.webp" alt="Francisco Pacheco" loading="lazy" decoding="async" />
              <figcaption className="mono">{t('ab_cap')}</figcaption>
            </figure>
            <dl className="ab-facts">
              {facts.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
