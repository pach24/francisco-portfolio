import { useState, useEffect, useRef, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';

interface NotifDef {
  appKey: string;
  titleKey: string;
  contentKey: string;
  link?: string;
  linkTextKey?: string;
  linkText?: string;
  app: string;
  title: string;
  content: string;
}

function MobileNotification({ appName, title, content, time, link, linkText, visible }: {
  appName: string;
  title: string;
  content: string;
  time: string;
  link?: string;
  linkText?: string;
  visible: boolean;
}) {
  return (
    <div className={`mobile-notification${visible ? ' visible' : ''}`}>
      <div className="notif-header">
        <div className="notif-app">
          <div className="notif-icon">
            <img src="/img/logo/fp.png" alt="FP" />
          </div>
          <span className="notif-app-name">{appName}</span>
        </div>
        <span className="notif-time">{time}</span>
      </div>
      <div className="notif-title" dangerouslySetInnerHTML={{ __html: title }} />
      <div className="notif-content" dangerouslySetInnerHTML={{ __html: content }} />
      {link && (
        <a className="notif-link" href={link} target="_blank" rel="noopener">{linkText}</a>
      )}
    </div>
  );
}

function TimelineItem({ children, notif, t }: {
  children: ReactNode;
  notif?: NotifDef;
  t: (key: string) => string;
}) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          setTimeout(() => { if (entry.isIntersecting) setVisible(true); else setVisible(false); }, 200);
        });
      },
      { threshold: 0.2, rootMargin: '-20% 0px -20% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <li className="t-item" data-reveal ref={ref}>
      {notif && (
        <MobileNotification
          appName={t(notif.appKey) || notif.app}
          title={t(notif.titleKey) || notif.title}
          content={t(notif.contentKey) || notif.content}
          time={t('notif_time')}
          link={notif.link}
          linkText={(notif.linkTextKey ? t(notif.linkTextKey) : '') || notif.linkText}
          visible={visible}
        />
      )}
      {children}
    </li>
  );
}

function CollapsibleJob({ t }: { t: (key: string) => string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={`collapsible-job${expanded ? ' expanded' : ''}`} style={{ marginTop: 32, paddingTop: 24, borderTop: '1px dashed var(--line)', position: 'relative' }}>
      <div style={{ position: 'absolute', left: -44, top: 12, width: 24, height: 24, borderLeft: '1px solid', borderBottom: '1px solid', borderBottomLeftRadius: 12, borderImage: 'linear-gradient(to bottom, transparent, var(--line-2)) 1' }} />
      <div className="collapsible-trigger" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }} onClick={() => setExpanded(e => !e)}>
        <div className="t-role" style={{ fontSize: 18 }}>{t('exp1_intern_role')}</div>
        <svg className="chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
      </div>
      <div className="t-year mono" style={{ fontSize: 10, marginBottom: 12 }}>2025</div>
      <div className="collapsible-content">
        <ul className="t-points" style={{ fontSize: 14 }}>
          <li>{t('exp1_intern_p1')}</li>
          <li>{t('exp1_intern_p2')}</li>
          <li>{t('exp1_intern_p3')}</li>
          <li>{t('exp1_intern_p4')}</li>
        </ul>
        <div className="t-tags" style={{ marginTop: 16 }}>
          <span>Git</span><span>Agile Methodologies</span><span>MVVM</span><span>REST API</span>
        </div>
      </div>
    </div>
  );
}

export default function Experience() {
  const { t } = useApp();
  const revealRef = useReveal();

  return (
    <section id="experience" className="section experience" ref={revealRef}>
      <div className="section-inner">
        <div className="section-head">
          <span className="section-num mono">02</span>
          <span className="section-tag mono">{t('s_exp_tag')}</span>
        </div>

        <h2 className="h-display" data-reveal>
          <span>{t('exp_h1')} </span>
          <span className="serif italic">{t('exp_h2')} </span>
          <span>{t('exp_h3')}</span>
        </h2>

        <div className="exp-subsection">
          <h3 className="sub-h mono">{t('exp_work_h')}</h3>
          <ol className="timeline">
            <TimelineItem t={t} notif={{ appKey: 'notif_app_milestone', titleKey: 'exp1_notif_title', contentKey: 'exp1_notif_content', link: '#', linkTextKey: 'notif_link_repo', app: 'Milestone', title: 'First App Shipped! 🚀', content: 'Enterprise module is officially live.' }}>
              <div className="t-year mono">JAN 2026 — MAY 2026</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('exp1_role')}</div>
                <div className="t-company">Viewnext <span className="muted">· IBM Group</span> <span className="chip">Málaga</span></div>
                <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.55, margin: '12px 0 16px' }}>{t('exp1_desc')}</p>
                <ul className="t-points">
                  <li dangerouslySetInnerHTML={{ __html: t('exp1_p2') }} />
                  <li dangerouslySetInnerHTML={{ __html: t('exp1_p3') }} />
                  <li dangerouslySetInnerHTML={{ __html: t('exp1_p5') }} />
                </ul>
                <div className="t-tags" style={{ marginTop: 16 }}>
                  <span>Kotlin</span><span>Clean Architecture</span><span>Unit Testing</span><span>Jetpack Compose</span><span>Mockk</span>
                </div>
                <CollapsibleJob t={t} />
              </div>
            </TimelineItem>

            <TimelineItem t={t} notif={{ appKey: 'notif_app_devops', titleKey: 'exp2_notif_title', contentKey: 'exp2_notif_content', app: 'DevOps Lab', title: 'Pipeline Green ✅', content: '100 consecutive successful builds.' }}>
              <div className="t-year mono">2025</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('exp2_role')}</div>
                <div className="t-company">Personal & Academic Projects <span className="chip">DevOps</span></div>
                <ul className="t-points">
                  <li dangerouslySetInnerHTML={{ __html: t('exp2_p1') }} />
                  <li>{t('exp2_p2')}</li>
                  <li>{t('exp2_p3')}</li>
                  <li style={{ marginTop: 8 }} dangerouslySetInnerHTML={{ __html: t('exp2_p4') }} />
                  <li>{t('exp2_p5')}</li>
                  <li>{t('exp2_p6')}</li>
                </ul>
                <div className="t-tags">
                  <span>Jenkins</span><span>Docker</span><span>Linux</span><span>Bash Scripting</span><span>Fastlane</span>
                </div>
              </div>
            </TimelineItem>
          </ol>
        </div>

        <div className="exp-subsection" style={{ marginTop: 80 }}>
          <h3 className="sub-h mono">{t('exp_edu_h')}</h3>
          <ol className="timeline">
            <TimelineItem t={t} notif={{ appKey: 'notif_app_achievement', titleKey: 'edu1_notif_title', contentKey: 'edu1_notif_content', link: '#', linkTextKey: 'notif_link_edu', app: 'Achievement', title: 'DAM Degree Unlocked! 🎓', content: 'Final Project graded 10/10.' }}>
              <div className="t-year mono">2026</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('edu1_role')}</div>
                <div className="t-company">Higher Tech Education <span className="chip">Degree</span></div>
                <ul className="t-points">
                  <li>{t('edu1_p1')}</li>
                  <li>{t('edu1_p2')}</li>
                </ul>
                <div className="t-tags">
                  <span>Kotlin</span><span>Swift</span><span>Java</span><span>SQL</span><span>Software Engineering</span>
                </div>
              </div>
            </TimelineItem>
          </ol>
        </div>
      </div>
    </section>
  );
}
