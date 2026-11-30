import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';
import { IOS_EASE, prefersReducedMotion } from '../motion';

/**
 * Expands/collapses with a measured height animation.
 * Height is driven only from here (never by React's style prop), so the start
 * size is always the real one and a click mid-animation reverses smoothly.
 */
function Disclosure({ open, peek = 0, onPeek, children }: { open: boolean; peek?: number; onPeek?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const anim = useRef<Animation | null>(null);
  // Preview = the first point in full plus the top of the second, never a line cut in half.
  const peekOf = (el: HTMLElement) => {
    if (!peek) return 0;
    const items = el.querySelectorAll<HTMLElement>('li');
    if (items.length < 2) return el.scrollHeight;
    return Math.min(el.scrollHeight, items[1].offsetTop + 22);
  };
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!mounted.current) {
      mounted.current = true;
      el.style.height = open ? 'auto' : `${peekOf(el)}px`;
      el.classList.toggle('is-open', open);
      el.classList.toggle('is-short', peekOf(el) >= el.scrollHeight - 2);
      return;
    }
    const from = el.getBoundingClientRect().height; // current visual height, even mid-animation
    anim.current?.cancel();
    el.style.height = 'auto';
    const to = open ? el.scrollHeight : peekOf(el);
    el.style.height = `${to}px`;
    el.classList.toggle('is-open', open);
    if (prefersReducedMotion()) { el.style.height = open ? 'auto' : `${to}px`; return; }
    const a = el.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration: open ? 640 : 460, easing: IOS_EASE },
    );
    anim.current = a;
    a.onfinish = () => { if (anim.current === a && open) el.style.height = 'auto'; };
  }, [open]);
  return (
    <div ref={ref} className={`xc-disclosure${peek ? ' has-peek' : ''}`} aria-hidden={!open && !peek}
      onClick={!open && onPeek ? onPeek : undefined}>
      {children}
    </div>
  );
}

function Toggle({ open, onClick, label }: { open: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" className={`xc-toggle${open ? ' is-open' : ''}`} aria-expanded={open} onClick={onClick}>
      <span>{label}</span>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
    </button>
  );
}

/**
 * Scroll-linked light for the rail: follows the reader (lerped so it glides),
 * lights each chapter dot and each row tick as it reaches them, and marks the
 * chapter being read so its sticky year comes forward.
 */
function useRailLight<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const fill = root.querySelector<HTMLElement>('.xt-fill');
    const head = root.querySelector<HTMLElement>('.xt-head');
    const track = root.querySelector<HTMLElement>('.xt-track');
    if (!fill || !head || !track) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    type Marker = { el: HTMLElement; y: number; chapter?: HTMLElement };
    let markers: Marker[] = [];
    let chapters: { el: HTMLElement; y: number }[] = [];
    let start = 0, span = 1, current = -1e4, target = -1e4, raf = 0;


    const paint = () => {
      const p = Math.min(1, Math.max(0, (current - start) / span));
      fill.style.transform = `scaleY(${p})`;
      head.style.transform = `translate(-50%, ${start + p * span}px)`;
      head.style.opacity = p > 0.002 && p < 0.998 ? '1' : '0';
      for (const m of markers) m.el.classList.toggle('is-lit', current >= m.y);
      let cur: HTMLElement | null = null;
      for (const c of chapters) if (current >= c.y - 40) cur = c.el;
      for (const c of chapters) c.el.classList.toggle('is-current', c.el === cur);
    };
    const tick = () => {
      raf = 0;
      const d = target - current;
      current = Math.abs(d) < 0.5 || reduced ? target : current + d * 0.16;
      paint();
      if (current !== target) raf = requestAnimationFrame(tick);
    };
    const read = () => {
      const top = root.getBoundingClientRect().top;
      target = Math.min(start + span + 60, Math.max(start - 60, window.innerHeight * 0.55 - top));
      if (current < -1e3) current = target;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const measure = () => {
      // Layout positions (offsetTop chain) so entrance transforms don't skew the markers.
      const offY = (el: HTMLElement) => { let y = 0, n: HTMLElement | null = el; while (n && n !== root) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null; } return y; };
      const y = (el: HTMLElement) => offY(el) + el.offsetHeight / 2;
      markers = Array.from(root.querySelectorAll<HTMLElement>('.xt-dot, .xt-tick')).map(el => ({ el, y: y(el) }));
      chapters = Array.from(root.querySelectorAll<HTMLElement>('.cv-item, .cv-switch')).map(el => ({ el, y: offY(el) }));
      const dots = markers.filter(m => m.el.classList.contains('xt-dot'));
      if (!dots.length) return;
      start = dots[0].y;
      span = Math.max(1, markers[markers.length - 1].y - start);
      track.style.top = fill.style.top = `${start}px`;
      track.style.height = fill.style.height = `${span}px`;
      read();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => { ro.disconnect(); window.removeEventListener('scroll', read); window.removeEventListener('resize', measure); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}

function Timeline({ children }: { children: ReactNode }) {
  const ref = useRailLight<HTMLDivElement>();
  return (
    <div className="xt" ref={ref}>
      <span className="xt-track" aria-hidden="true" />
      <span className="xt-fill" aria-hidden="true" />
      <span className="xt-head" aria-hidden="true" />
      {children}
    </div>
  );
}

type Item = {
  date: string;
  role: string;
  org: string;
  place?: string;
  logo?: string;
  mono?: string;
  line: string;
  stack?: string;
  points?: string[];
  current?: boolean;
  sub?: boolean;
  /** A sub-entry whose points fold behind "Read more", like a main entry. */
  fold?: boolean;
};

/** Smooth scroll on the same curve as the disclosure, so both move as one. */
function glideBy(dy: number, ms: number) {
  if (Math.abs(dy) < 2) return;
  const y0 = window.scrollY, t0 = performance.now();
  const ease = (k: number) => 1 - Math.pow(1 - k, 4);
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms);
    window.scrollTo(0, y0 + dy * ease(k));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function CvItem({ it }: { it: Item }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const self = useRef<HTMLLIElement>(null);
  const toggle = (next: boolean) => {
    setOpen(next);
    const el = self.current;
    if (!el || !next || prefersReducedMotion()) return;
    // If the reading light is already past this entry, bring the entry back up so
    // its expanded content is in view and the light lands inside it.
    const vh = window.innerHeight;
    const dot = el.querySelector('.xt-dot, .xt-tick')?.getBoundingClientRect();
    if (!dot || dot.top > vh * 0.55) return;
    const desired = Math.max(120, vh * 0.2);
    glideBy(dot.top - desired, 640);
  };
  const has = Boolean(it.points?.length);
  return (
    <li ref={self} className={`cv-item${it.sub ? ' is-sub' : ''}${open ? ' is-open' : ''}`}>
      <div className="cv-date mono" data-reveal>{it.current && <i className="cv-live" aria-hidden="true" />}{it.date}</div>
      <div className="cv-rail"><span className={it.sub ? 'xt-tick' : 'xt-dot'} /></div>
      <div className="cv-body" data-reveal>
        <div className="cv-head">
          <span className="cv-logo">{it.logo ? <img src={it.logo} alt="" /> : <span className="mono">{it.mono}</span>}</span>
          <div>
            <h4>{it.role}</h4>
            <p className="cv-org">{it.org}{it.place && <span> · {it.place}</span>}</p>
          </div>
        </div>
        <p className="cv-line">{it.line}</p>
        {it.stack && <p className="cv-stack mono">{it.stack}</p>}
        {has && it.sub && !it.fold && (
          <ul className="xc-points cv-sub-points">{it.points!.map((p, i) => <li key={i} dangerouslySetInnerHTML={{ __html: p }} />)}</ul>
        )}
        {has && (!it.sub || it.fold) && (
          <>
            <Disclosure open={open} peek={74} onPeek={() => toggle(true)}>
              <ul className="xc-points">{it.points!.map((p, i) => <li key={i} dangerouslySetInnerHTML={{ __html: p }} />)}</ul>
            </Disclosure>
            <Toggle open={open} onClick={() => toggle(!open)} label={open ? t('xc_hide') : t('xc_more')} />
          </>
        )}
      </div>
    </li>
  );
}

function Group({ label, items, footer }: { label: string; items: Item[]; footer?: React.ReactNode }) {
  return (
    <section className="cv-group">
      <h3 className="cv-group-h mono"><span>{label}</span></h3>
      <ol className="cv-list">{items.map((it, i) => <CvItem key={i} it={it} />)}</ol>
      {footer}
    </section>
  );
}

export default function Experience() {
  const { t, lang } = useApp();
  const revealRef = useReveal();
  const now = lang === 'es' ? 'hoy' : 'now';

  const code: Item[] = [
    { date: `2026 — ${now}`, current: true, role: t('exp0_role'), org: 'Marbella Rent a Bike', place: 'Marbella', logo: '/img/logo/marbella-rent-a-bike.png',
      line: t('cv_m_line'), stack: 'Supabase · Cloudflare R2 · Vercel · CSV', points: [t('exp0_p1'), t('exp0_p2'), t('exp0_p3'), t('exp0_p4'), t('exp0_p5')] },
    { date: 'Jan — May 2026'.replace('Jan', lang === 'es' ? 'Ene' : 'Jan').replace('May', lang === 'es' ? 'May' : 'May'), role: t('exp1_role'), org: 'Viewnext · IBM Group', place: 'Málaga', logo: '/img/logo/viewnext.png',
      line: t('cv_v_line'), stack: 'Kotlin · Compose · Clean Architecture · Firebase · MockK · Turbine', points: [t('exp1_p2'), t('exp1_p3'), t('exp1_p5'), t('exp1_p6')] },
    { date: '2025', sub: true, role: t('exp1_intern_role'), org: 'Viewnext', logo: '/img/logo/viewnext.png', line: t('cv_i_line'), stack: 'Git · Agile · MVVM · REST', points: [t('exp1_intern_p1'), t('exp1_intern_p2'), t('exp1_intern_p3')] },
  ];
  const art: Item[] = [
    { date: '2024', role: t('xn_role'), org: 'Nfinite', place: 'Remote', logo: '/img/logo/nfinite.webp', line: t('cv_n_line'), stack: '3ds Max · UVs · Materials', points: [t('xn_p1'), t('xn_p2'), t('xn_p3')] },
    { date: '2022 — 2023', role: t('xm_role'), org: 'Mindiff Technologies', place: 'Málaga', logo: '/img/logo/mindiff.webp', line: t('cv_md_line'), stack: 'ZBrush · Blender · Substance Painter', points: [t('xm_p1'), t('xm_p2'), t('xm_p3')] },
    { date: '2019 — 2021', role: t('xc_role'), org: 'Chaotic Lab', place: 'Málaga', logo: '/img/logo/chaotic-lab.webp', line: t('cv_c_line'), stack: 'ZBrush · Blender · Unity', points: [t('xc_p1'), t('xc_p2'), t('xc_p3')] },
  ];
  const edu: Item[] = [
    { date: '2024 — 2026', role: t('edu1_role'), org: t('edu1_school'), logo: '/img/logo/ies-los-montecillos.webp', line: t('cv_dam_line'), points: [t('edu1_p1'), t('edu1_p2')] },
    { date: '2025', sub: true, fold: true, role: t('exp2_role'), org: t('exp2_tag'), logo: '/img/logo/ies-los-montecillos.webp', line: t('cv_devops_line'), stack: 'Jenkins · Docker · Linux · Bash', points: [t('exp2_p1'), t('exp2_p2'), t('exp2_p3'), t('exp2_p4')] },
    { date: '2019 — 2020', role: t('edu2_role'), org: 'EVAD', place: 'Málaga', logo: '/img/logo/evad.webp', line: t('cv_evad_line') },
  ];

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

        <Timeline>
          <Group label={t('cv_code')} items={code} />
          <div className="cv-switch">
            <div className="cv-date mono" data-reveal>{t('cv_switch_y')}</div>
            <div className="cv-rail"><span className="xt-dot cv-switch-dot" /></div>
            <div data-reveal><p className="cv-switch-h">{t('cv_switch')}</p><p className="cv-switch-sub">{t('cv_switch_sub')}</p></div>
          </div>
          <Group label={t('cv_art')} items={art} footer={
            <div className="cv-art-row"><a className="cv-art-link" href="#/art" draggable="false" data-reveal>
              <span>{t('cv_art_link')}</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 11L11 3M11 3H5M11 3V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </a></div>
          } />
          <Group label={t('exp_edu_h').replace('// ', '')} items={edu} />
        </Timeline>
      </div>
    </section>
  );
}
