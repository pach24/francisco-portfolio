import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

/* ------------------------------------------------------------------ *
 * Spring physics → CSS `linear()` easing.
 * Gives an Apple-style spring (velocity-aware settle, tiny overshoot)
 * while still running on the compositor via the Web Animations API.
 * ------------------------------------------------------------------ */
type Spring = { duration: number; easing: string };

const SUPPORTS_LINEAR =
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timing-function', 'linear(0, 1)');

function makeSpring(stiffness: number, dampingRatio: number, fallback: Spring): Spring {
  if (!SUPPORTS_LINEAR) return fallback;
  const damping = 2 * dampingRatio * Math.sqrt(stiffness);
  const dt = 1 / 600;
  let x = 0, v = 0, t = 0;
  const pts: number[] = [0];
  while (t < 2.5) {
    const a = stiffness * (1 - x) - damping * v;
    v += a * dt;
    x += v * dt;
    t += dt;
    pts.push(x);
    if (t > 0.2 && Math.abs(1 - x) < 0.0008 && Math.abs(v) < 0.02) break;
  }
  const n = 80;
  const stops: string[] = [];
  for (let i = 0; i <= n; i++) {
    const val = i === n ? 1 : pts[Math.round((i / n) * (pts.length - 1))];
    stops.push(String(Math.round(val * 10000) / 10000));
  }
  return { duration: Math.round(t * 1000), easing: `linear(${stops.join(', ')})` };
}

const IOS_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const OPEN_SPRING = makeSpring(190, 0.8, { duration: 680, easing: IOS_EASE });
const CLOSE_SPRING = makeSpring(250, 1, { duration: 520, easing: IOS_EASE });

const SCENE_ROTATION = -25; // must match #phones-scene { transform: rotate(-25deg) }

type Layout = { left: number; top: number; w: number; h: number; radius: number; caption: CSSProperties };
type Origin = { cx: number; cy: number; w: number };

function originOf(card: HTMLElement): Origin {
  const r = card.getBoundingClientRect();
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: card.offsetWidth };
}

function computeLayout(card: HTMLElement): Layout {
  const vw = window.innerWidth, vh = window.innerHeight;
  const aspect = card.offsetWidth / card.offsetHeight;
  const cardRadius = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 20;
  const wide = vw > 900;
  const h = Math.round(Math.min(vh * (wide ? 0.82 : 0.62), 780));
  const w = Math.round(h * aspect);
  const radius = cardRadius * (w / card.offsetWidth);
  if (wide) {
    const capW = Math.round(Math.min(380, vw * 0.3));
    const gap = Math.round(Math.min(88, vw * 0.05));
    const left = Math.round((vw - (w + gap + capW)) / 2);
    const top = Math.round((vh - h) / 2);
    return { left, top, w, h, radius, caption: { left: left + w + gap, top: top + h / 2, width: capW, transform: 'translateY(-50%)' } };
  }
  const left = Math.round((vw - w) / 2);
  const top = Math.round(vh * 0.08);
  return { left, top, w, h, radius, caption: { left: '50%', top: top + h + 28, width: 'min(86vw, 420px)', transform: 'translateX(-50%)', textAlign: 'center' } };
}

/** Transform that makes the centred phone sit exactly on top of the grid card. */
function landingTransform(o: Origin, l: Layout) {
  const dx = o.cx - (l.left + l.w / 2);
  const dy = o.cy - (l.top + l.h / 2);
  return `translate(${dx}px, ${dy}px) rotate(${SCENE_ROTATION}deg) scale(${o.w / l.w})`;
}
const IDENTITY = 'translate(0px, 0px) rotate(0deg) scale(1)';

type Phase = 'idle' | 'opening' | 'open' | 'closing';

export type ScreenCaption = { title: string; tag?: string; body: string; link?: { label: string; href: string } };

export function useScreenViewer() {
  const [active, setActive] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [layout, setLayout] = useState<Layout | null>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const phone = useRef<HTMLDivElement | null>(null);
  const anim = useRef<Animation | null>(null);
  const origin = useRef<Origin | null>(null);
  const hovered = useRef(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const lockScroll = (on: boolean) => {
    document.body.style.overflow = on ? 'hidden' : '';
  };

  const open = useCallback((idx: number) => {
    if (phase !== 'idle') return;
    const card = cards.current[idx];
    if (!card) return;
    origin.current = originOf(card);
    hovered.current = card.matches(':hover');
    setLayout(computeLayout(card));
    setActive(idx);
    setPhase('opening');
    lockScroll(true);
  }, [phase]);

  // Fly the phone in before the first paint, so the clone never flashes at its final spot.
  useLayoutEffect(() => {
    if (phase !== 'opening' || !phone.current || !layout || !origin.current) return;
    const a = phone.current.animate(
      [{ transform: landingTransform(origin.current, layout) }, { transform: IDENTITY }],
      { duration: reduced.current ? 1 : OPEN_SPRING.duration, easing: OPEN_SPRING.easing, fill: 'both' },
    );
    anim.current = a;
    a.onfinish = () => { if (anim.current === a) setPhase('open'); };
    // The grid card zooms its screenshot on hover; start from that zoom so there's no jump.
    const img = phone.current.querySelector('img');
    if (hovered.current && img && !reduced.current) {
      img.animate([{ transform: 'scale(1.045)' }, { transform: 'scale(1)' }], { duration: OPEN_SPRING.duration * 0.8, easing: OPEN_SPRING.easing });
    }
    return () => { if (anim.current === a && a.playState === 'running') a.cancel(); };
  }, [phase, layout]);

  /** Close the viewer; `after` (if a function) runs once the phone has landed back. */
  const close = useCallback((after?: unknown) => {
    if (active === null || phase === 'closing' || phase === 'idle') return;
    const then = typeof after === 'function' ? (after as () => void) : undefined;
    const el = phone.current, card = cards.current[active];
    const finish = () => {
      setActive(null);
      setPhase('idle');
      setLayout(null);
      lockScroll(false);
      if (then) then();
      else card?.focus({ preventScroll: true });
    };
    if (!el || !card || !layout) { finish(); return; }
    // Start from wherever the phone is right now (the close can interrupt the open).
    const current = getComputedStyle(el).transform;
    anim.current?.cancel();
    const a = el.animate(
      [{ transform: current === 'none' ? IDENTITY : current }, { transform: landingTransform(originOf(card), layout) }],
      { duration: reduced.current ? 1 : CLOSE_SPRING.duration, easing: CLOSE_SPRING.easing, fill: 'forwards' },
    );
    anim.current = a;
    a.onfinish = () => { if (anim.current === a) finish(); };
    setPhase('closing');
  }, [active, phase, layout]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onResize = () => { const c = cards.current[active]; if (c && phase !== 'closing') setLayout(computeLayout(c)); };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [active, phase, close]);

  useEffect(() => () => lockScroll(false), []);

  return { active, phase, layout, cards, phone, open, close };
}

type ViewerProps = ReturnType<typeof useScreenViewer> & {
  images: string[];
  caption: ScreenCaption | null;
  backLabel: string;
};

export function ScreenViewer({ active, phase, layout, phone, close, images, caption, backLabel }: ViewerProps) {
  const backBtn = useRef<HTMLButtonElement | null>(null);
  const isOpen = phase === 'opening' || phase === 'open';

  useEffect(() => {
    // Move focus into the dialog without painting a focus ring on mouse opens.
    if (phase === 'opening') backBtn.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  }, [phase]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return createPortal(
    <div className={`scv${isOpen ? ' is-open' : ''}${phase === 'closing' ? ' is-closing' : ''}`} role="dialog" aria-modal="true" aria-hidden={active === null}>
      <div className="scv-backdrop" onClick={close} />

      {active !== null && layout && (
        <>
          <div
            className="scv-glow"
            style={{ left: layout.left + layout.w / 2, top: layout.top + layout.h / 2, width: layout.w * 2.4, height: layout.h * 1.3 }}
          />
          <div
            ref={phone}
            className="scv-phone"
            style={{ left: layout.left, top: layout.top, width: layout.w, height: layout.h, borderRadius: layout.radius }}
            onClick={close}
          >
            <img src={images[active]} alt="" draggable={false} />
          </div>
          {caption && (
            <div className="scv-caption" style={layout.caption}>
              {/* Back sits right next to the content the reader is looking at, not in a far corner */}
              <button
                ref={backBtn}
                type="button"
                className="scv-back"
                style={{ '--i': 0 } as CSSProperties}
                onClick={() => close()}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M15 9H3.5M8 4L3 9l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{backLabel}</span>
              </button>
              <span className="scv-cap-idx" style={{ '--i': 1 } as CSSProperties}>{pad(active + 1)} / {pad(images.length)}</span>
              <h3 style={{ '--i': 2 } as CSSProperties}>{caption.title}</h3>
              {caption.tag && <span className="scv-cap-tag" style={{ '--i': 3 } as CSSProperties}>{caption.tag}</span>}
              <p style={{ '--i': 4 } as CSSProperties}>{caption.body}</p>
              {caption.link && (
                <a
                  className="scv-cap-link"
                  href={caption.link.href}
                  style={{ '--i': 5 } as CSSProperties}
                  onClick={(e) => { e.preventDefault(); const href = caption.link!.href; close(() => { window.location.hash = href; }); }}
                >
                  <span>{caption.link.label}</span>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 11L11 3M11 3H5M11 3V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                </a>
              )}
            </div>
          )}
        </>
      )}

    </div>,
    document.body,
  );
}
