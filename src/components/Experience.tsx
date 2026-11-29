import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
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
    <div className={`mobile-notification${visible ? ' visible' : ''}`} aria-hidden={!visible}>
      <div className="notif-header">
        <div className="notif-app">
          <div className="notif-icon">
            <img src="/img/logo/fp.png" alt="" />
          </div>
          <span className="notif-app-name">{appName}</span>
        </div>
        <span className="notif-time">{time}</span>
      </div>
      <div className="notif-title" dangerouslySetInnerHTML={{ __html: title }} />
      <div className="notif-content" dangerouslySetInnerHTML={{ __html: content }} />
      {link && (
        <a className="notif-link" href={link} target={link.startsWith('#') ? undefined : '_blank'} rel="noopener">{linkText}</a>
      )}
    </div>
  );
}

/**
 * Scroll-linked progress line for a timeline: a fill that follows the reader down the
 * timeline (smoothed with a lerp so it glides instead of stepping), and dots that light
 * up as the fill reaches them.
 */
function useTimelineProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const wrap = ref.current;
    if (!wrap) return;
    const track = wrap.querySelector<HTMLElement>('.tl-track');
    const fill = wrap.querySelector<HTMLElement>('.tl-fill');
    const head = wrap.querySelector<HTMLElement>('.tl-head');
    if (!track || !fill || !head) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Markers the light passes: entry dots (light up their entry's bullet branch) and
    // the elbows that branch off to nested entries (light up that nested entry).
    let markers: { el: HTMLElement | SVGElement; host: HTMLElement | null; y: number }[] = [];
    // `current`/`target` are the reading position in px inside the timeline (lerped for a glide).
    let start = 0, span = 1, current = -1e4, target = -1e4, raf = 0, enabled = false;

    const paint = () => {
      const p = Math.min(1, Math.max(0, (current - start) / span));
      fill.style.transform = `translateX(-50%) scaleY(${p})`;
      head.style.transform = `translate(-50%, ${start + p * span}px)`;
      head.style.opacity = p > 0.002 && p < 0.998 ? '1' : '0';
      const reach = current;
      for (const m of markers) {
        const on = reach >= m.y;
        m.el.classList.toggle('reached', on);
        m.host?.classList.toggle('lit', on);
      }
    };

    const tick = () => {
      raf = 0;
      const diff = target - current;
      current = Math.abs(diff) < 0.5 || reduced ? target : current + diff * 0.16;
      paint();
      if (current !== target) raf = requestAnimationFrame(tick);
    };

    const readTarget = () => {
      if (!enabled) return;
      const top = wrap.getBoundingClientRect().top;
      const anchor = window.innerHeight * 0.58 - top;
      // Clamp just outside the line so the lerp never has far to travel.
      target = Math.min(start + span + 60, Math.max(start - 60, anchor));
      if (current < -1e3) current = target;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const measure = () => {
      const box = wrap.getBoundingClientRect();
      const dotEls = Array.from(wrap.querySelectorAll<HTMLElement>('.t-item > .t-bar .t-dot'));
      const rects = dotEls.map(el => el.getBoundingClientRect());
      const elbows = Array.from(wrap.querySelectorAll<SVGElement>('.collapsible-elbow'));
      enabled = rects.length > 1 && rects[0].width > 0;
      wrap.classList.toggle('tl-live', enabled);
      if (!enabled) {
        dotEls.forEach(el => { el.classList.add('reached'); el.closest('.t-item')?.classList.add('lit'); });
        elbows.forEach(el => { el.classList.add('reached'); el.closest('.collapsible-job')?.classList.add('lit'); });
        return;
      }
      const dotMarkers = dotEls.map((el, i) => ({
        el, host: el.closest<HTMLElement>('.t-item'), y: rects[i].top + rects[i].height / 2 - box.top,
      }));
      const elbowMarkers = elbows.map(el => ({
        el, host: el.closest<HTMLElement>('.collapsible-job'), y: el.getBoundingClientRect().top - box.top + 4,
      }));
      markers = [...dotMarkers, ...elbowMarkers];
      start = dotMarkers[0].y;
      span = Math.max(1, dotMarkers[dotMarkers.length - 1].y - start);
      const x = rects[0].left + rects[0].width / 2 - box.left;
      for (const el of [track, fill, head]) el.style.left = `${x}px`;
      track.style.top = fill.style.top = `${start}px`;
      track.style.height = fill.style.height = `${span}px`;
      paint();
      readTarget();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    window.addEventListener('scroll', readTarget, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', readTarget);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}

function Timeline({ children }: { children: ReactNode }) {
  const ref = useTimelineProgress<HTMLDivElement>();
  return (
    <div className="tl-wrap" ref={ref}>
      <span className="tl-track" aria-hidden="true" />
      <span className="tl-fill" aria-hidden="true" />
      <span className="tl-head" aria-hidden="true" />
      <ol className="timeline">{children}</ol>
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
    if (!el || !notif) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0, rootMargin: '-30% 0px -45% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [notif]);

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

const IOS_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';

/** Nested entry with a teaser that expands with a measured, interruptible height animation. */
function Collapsible({ title, meta, more, less, children }: {
  title: string;
  meta: string;
  more: string;
  less: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const anim = useRef<Animation | null>(null);

  const toggle = () => {
    const el = body.current;
    if (el) from.current = el.getBoundingClientRect().height;
    setOpen(o => !o);
  };

  useLayoutEffect(() => {
    const el = body.current;
    if (!el || from.current === null) return;
    const start = from.current;
    from.current = null;
    anim.current?.cancel();
    const end = el.getBoundingClientRect().height;
    if (Math.abs(end - start) < 1) return;
    anim.current = el.animate(
      [{ height: `${start}px` }, { height: `${end}px` }],
      { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 620, easing: IOS_EASE },
    );
  }, [open]);

  return (
    <div className={`collapsible-job${open ? ' expanded' : ''}`}>
      <svg className="collapsible-elbow" width="38" height="28" viewBox="0 0 38 28" fill="none" aria-hidden="true">
        <path className="elbow-base" d="M1 0 V12 A12 12 0 0 0 13 24 H33" />
        <path className="elbow-lit" d="M1 0 V12 A12 12 0 0 0 13 24 H33" pathLength={1} />
        <circle className="elbow-end" cx="33" cy="24" r="2.5" />
      </svg>
      <button className="collapsible-trigger" type="button" aria-expanded={open} onClick={toggle}>
        <span className="t-role collapsible-title">{title}</span>
        <span className="collapsible-toggle mono">
          {open ? less : more}
          <svg className="chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </span>
      </button>
      <div className="t-year mono collapsible-meta">{meta}</div>
      <div className="collapsible-content" ref={body}>
        <div className="collapsible-inner">{children}</div>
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
          <Timeline>
            <TimelineItem t={t} notif={{ appKey: 'notif_app_fleet', titleKey: 'exp0_notif_title', contentKey: 'exp0_notif_content', app: 'Fleet Ops', title: 'In daily use', content: 'Used every day by the whole team.' }}>
              <div className="t-year mono">{t('exp0_date')}</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('exp0_role')}</div>
                <div className="t-company"><img className="t-logo" src="/img/logo/marbella-rent-a-bike.png" alt="Marbella Rent a Bike" />Marbella Rent a Bike <span className="chip">Marbella</span></div>
                <ul className="t-points">
                  <li>{t('exp0_p1')}</li>
                  <li>{t('exp0_p2')}</li>
                  <li>{t('exp0_p3')}</li>
                  <li>{t('exp0_p4')}</li>
                  <li>{t('exp0_p5')}</li>
                </ul>
                <div className="t-tags" style={{ marginTop: 16 }}>
                  <span>Supabase</span><span>Cloudflare R2</span><span>Data Integration</span><span>CSV Export</span><span>Vercel</span><span>PWA</span>
                </div>
              </div>
            </TimelineItem>

            <TimelineItem t={t} notif={{ appKey: 'notif_app_milestone', titleKey: 'exp1_notif_title', contentKey: 'exp1_notif_content', app: 'Milestone', title: 'Enterprise module live', content: 'My first Android module in production.' }}>
              <div className="t-year mono">JAN 2026 — MAY 2026</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('exp1_role')}</div>
                <div className="t-company"><img className="t-logo" src="/img/logo/viewnext.png" alt="Viewnext" />Viewnext <span className="muted">· IBM Group</span> <span className="chip">Málaga</span></div>
                <p className="t-desc">{t('exp1_desc')}</p>
                <ul className="t-points">
                  <li>{t('exp1_p2')}</li>
                  <li>{t('exp1_p3')}</li>
                  <li>{t('exp1_p5')}</li>
                  <li>{t('exp1_p6')}</li>
                </ul>
                <div className="t-tags" style={{ marginTop: 16 }}>
                  <span>Kotlin</span><span>Jetpack Compose</span><span>Clean Architecture</span><span>Firebase</span><span>MockK</span><span>Turbine</span><span>GitFlow</span>
                </div>
                <Collapsible title={t('exp1_intern_role')} meta="2025" more={t('exp_toggle_more')} less={t('exp_toggle_less')}>
                  <ul className="t-points">
                    <li>{t('exp1_intern_p1')}</li>
                    <li>{t('exp1_intern_p2')}</li>
                    <li>{t('exp1_intern_p3')}</li>
                  </ul>
                  <div className="t-tags">
                    <span>Git</span><span>Agile</span><span>MVVM</span><span>REST API</span>
                  </div>
                </Collapsible>
              </div>
            </TimelineItem>



            <TimelineItem t={t}>
              <div className="t-year mono">{t('xn_date')}</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('xn_role')}</div>
                <div className="t-company"><span className="t-logo t-logo-text" aria-hidden="true">NF</span>Nfinite <span className="chip">Remote</span></div>
                <ul className="t-points">
                  <li>{t('xn_p1')}</li>
                  <li>{t('xn_p2')}</li>
                  <li>{t('xn_p3')}</li>
                </ul>
                <div className="t-tags" style={{ marginTop: 16 }}>
                  <span>3ds Max</span><span>UVs</span><span>Materials</span>
                </div>
              </div>
            </TimelineItem>

            <TimelineItem t={t}>
              <div className="t-year mono">{t('xm_date')}</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('xm_role')}</div>
                <div className="t-company"><span className="t-logo t-logo-text" aria-hidden="true">MT</span>Mindiff Technologies <span className="chip">3D Art</span></div>
                <ul className="t-points">
                  <li>{t('xm_p1')}</li>
                  <li>{t('xm_p2')}</li>
                  <li>{t('xm_p3')}</li>
                </ul>
                <div className="t-tags" style={{ marginTop: 16 }}>
                  <span>ZBrush</span><span>Blender</span><span>Substance Painter</span><span>PBR</span>
                </div>
              </div>
            </TimelineItem>

            <TimelineItem t={t}>
              <div className="t-year mono">{t('xc_date')}</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('xc_role')}</div>
                <div className="t-company"><span className="t-logo t-logo-text" aria-hidden="true">CL</span>Chaotic Lab <span className="chip">Released game</span></div>
                <ul className="t-points">
                  <li dangerouslySetInnerHTML={{ __html: t('xc_p1') }} />
                  <li>{t('xc_p2')}</li>
                  <li>{t('xc_p3')}</li>
                </ul>
                <div className="t-tags" style={{ marginTop: 16 }}>
                  <span>ZBrush</span><span>Blender</span><span>Unity</span><span>PBR</span>
                </div>
              </div>
            </TimelineItem>
          </Timeline>
        </div>

        <div className="exp-subsection exp-edu">
          <h3 className="sub-h mono">{t('exp_edu_h')}</h3>
          <Timeline>
            <TimelineItem t={t} notif={{ appKey: 'notif_app_achievement', titleKey: 'edu1_notif_title', contentKey: 'edu1_notif_content', app: 'Achievement', title: 'DAM degree completed', content: 'Final Project graded 10/10.' }}>
              <div className="t-year mono">2024 — 2026</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('edu1_role')}</div>
                <div className="t-company">{t('edu1_school')} <span className="chip">{t('edu1_chip')}</span></div>
                <ul className="t-points">
                  <li>{t('edu1_p1')}</li>
                  <li>{t('edu1_p2')}</li>
                </ul>
                <div className="t-tags">
                  <span>Kotlin</span><span>Swift</span><span>Java</span><span>SQL</span><span>Software Engineering</span>
                </div>
                <Collapsible title={t('exp2_role')} meta={`2025 · ${t('exp2_tag')}`} more={t('exp_toggle_more')} less={t('exp_toggle_less')}>
                  <ul className="t-points">
                    <li>{t('exp2_p1')}</li>
                    <li>{t('exp2_p2')}</li>
                    <li>{t('exp2_p3')}</li>
                    <li>{t('exp2_p4')}</li>
                  </ul>
                  <div className="t-tags">
                    <span>Jenkins</span><span>Docker</span><span>Linux</span><span>Bash</span><span>Fastlane</span>
                  </div>
                </Collapsible>
              </div>
            </TimelineItem>

            <TimelineItem t={t}>
              <div className="t-year mono">2019 — 2020</div>
              <div className="t-bar"><span className="t-dot"></span></div>
              <div className="t-body">
                <div className="t-role">{t('edu2_role')}</div>
                <div className="t-company">EVAD <span className="muted">· Escuela Superior de Videojuegos y Arte Digital</span> <span className="chip">Master</span></div>
              </div>
            </TimelineItem>
          </Timeline>
        </div>
      </div>
    </section>
  );
}
