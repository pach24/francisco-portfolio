import { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';

export default function About() {
  const { t } = useApp();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useReveal();
  useGridEffect(canvasRef, sectionRef);

  return (
    <section id="about" className="section about" ref={(el: HTMLElement | null) => { sectionRef.current = el; revealRef.current = el; }}>
      <canvas id="about-canvas" ref={canvasRef}></canvas>
      <div className="section-inner">
        <div className="section-head">
          <span className="section-num mono" style={{ fontSize: '17px' }}>01</span>
          <span className="section-tag mono">{t('s_about_tag')}</span>
        </div>

        <div className="about-grid">
          <div className="about-copy">
            <h2 className="h-display" data-reveal>
              <span>{t('about_h1')}</span><br />
              <span className="serif italic">{t('about_h2')}</span>
              <span> {t('about_h3')}</span><br />
              <span>{t('about_h4')}</span>
            </h2>
            <div className="about-body">
              <p data-reveal dangerouslySetInnerHTML={{ __html: t('about_p1') }} />
              <p data-reveal dangerouslySetInnerHTML={{ __html: t('about_p2') }} />
              <p data-reveal dangerouslySetInnerHTML={{ __html: t('about_p3') }} />
            </div>
          </div>

          <aside className="about-card" data-reveal>
            <div className="card-head">
              <div className="avatar-wrap">
                <div className="avatar">
                  <img src="/img/avatar.png" alt="Francisco Pacheco" />
                </div>
              </div>
              <div>
                <div className="card-name">Francisco Pacheco</div>
                <div className="card-role mono">{t('about_card_role')}</div>
                <div className="status-pill">
                  <span className="pulse-dot"></span>
                  <span>{t('about_status')}</span>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.55, margin: '0 0 18px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <img
                  src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Hand%20gestures/Waving%20Hand.png"
                  alt="👋"
                  style={{ width: '32px', height: '32px' }}
                />
                <b>Hey! I'm Pach<span className="dot-accent">.</span></b>
              </span>
              I am a mobile software engineer from Málaga who loves clean code, smooth animations, and shipping things that actually work.<br /><br />
              Currently, I work as an Android Developer at Viewnext (IBM Group), focused on enterprise-grade architectures and transitioning to Kotlin Multiplatform (KMP).
            </p>

            <dl className="stat-list">
              <div className="stat">
                <dt>{t('about_loc_label')}</dt>
                <dd>Málaga, ES</dd>
              </div>
              <div className="stat">
                <dt>Stack</dt>
                <dd>100% Kotlin</dd>
              </div>
              <div className="stat">
                <dt>{t('about_exp_label')}</dt>
                <dd>{t('about_exp_val')}</dd>
              </div>
            </dl>

            <div className="card-pulls">
              <div className="pull">
                <span className="num">842+</span>
                <span className="lbl mono">{t('about_pull1')}</span>
              </div>
              <div className="pull">
                <span className="num">KMP</span>
                <span className="lbl mono">{t('about_pull2')}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
