import { useEffect, useRef, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';

function SkillCard({ children, featured }: { children: ReactNode; featured?: boolean }) {
  const cardRef = useRef<HTMLDivElement>(null);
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

  return (
    <div className={`skill-card${featured ? ' featured' : ''}`} data-reveal ref={cardRef}>
      {children}
    </div>
  );
}

export default function Resume() {
  const { t } = useApp();
  const revealRef = useReveal();

  return (
    <section id="resume" className="section resume" ref={revealRef}>
      <div className="section-inner">
        <div className="section-head">
          <span className="section-num mono">04</span>
          <span className="section-tag mono">{t('s_resume_tag')}</span>
        </div>

        <div className="resume-grid">
          <div className="resume-copy">
            <h2 className="h-display" data-reveal>
              <span>{t('resume_h1')} </span>
              <span className="serif italic">{t('resume_h2')} </span>
              <span>{t('resume_h3')}</span>
            </h2>
            <p className="lede-sm" data-reveal>{t('resume_lede')}</p>

            <div className="resume-ctas" data-reveal>
              <a href="/docs/Resume_Francisco_Pacheco_Mobile_Developer.pdf" target="_blank" className="cta-primary" draggable="false">
                <span className="cta-label">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                  <span>{t('resume_view')}</span>
                </span>
              </a>
              <a href="/docs/Resume_Francisco_Pacheco_Mobile_Developer.pdf" download="Resume_Francisco_Pacheco_Mobile_Developer.pdf" className="cta-ghost" draggable="false">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                <span>{t('resume_dl')}</span>
              </a>
            </div>
          </div>

          <div className="skills-grid">
            <SkillCard featured>
              <div className="skill-head">
                <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Mobile%20Phone.png" alt="📱" />
                <span>{t('res_core_tag')}</span>
              </div>
              <h3 className="skill-title">{t('res_core_title')}</h3>
              <ul className="skill-list">
                <li>Kotlin</li><li>Swift</li><li>Jetpack Compose</li><li>Android SDK</li>
                <li>{t('res_core_kmp')}</li><li>{t('res_core_ios')}</li><li>SwiftUI (basic)</li>
                <li>Clean Architecture</li><li>MVVM</li><li>Retrofit</li>
                <li>Room</li><li>Flow / Coroutines</li>
              </ul>
            </SkillCard>

            <SkillCard>
              <div className="skill-head">
                <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Gear.png" alt="⚙️" />
                <span>{t('res_auto_tag')}</span>
              </div>
              <h3 className="skill-title">{t('res_auto_title')}</h3>
              <ul className="skill-list">
                <li>GitLab CI/CD</li><li>Jenkins</li><li>Docker</li>
                <li>Bash Scripting</li><li>Git Flow</li><li>Fastlane</li>
              </ul>
            </SkillCard>

            <SkillCard>
              <div className="skill-head">
                <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Graduation%20Cap.png" alt="🎓" />
                <span>{t('res_cert_tag')}</span>
              </div>
              <h3 className="skill-title">{t('res_cert_title')}</h3>
              <ul className="skill-list">
                <li>{t('res_cert_c1')}</li>
                <li>{t('res_cert_aws')}</li>
                <li>{t('res_cert_dam')}</li>
              </ul>
            </SkillCard>
          </div>
        </div>
      </div>
    </section>
  );
}
