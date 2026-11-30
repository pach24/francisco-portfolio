import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { OPEN_SPRING, CLOSE_SPRING, TURN_SPRING, springTo, type SpringState } from '../motion';

const SCENE_ROTATION = -25; // must match #phones-scene { transform: rotate(-25deg) }

/**
 * A card that turns sideways once it's open, into the landscape render it was cropped from.
 * `size` is the render's pixel size and `crop` the [x, width] slice of it the portrait card shows,
 * so the two line up exactly and only the card's labels fade during the turn.
 */
export type Turn = { src: string; size: [number, number]; crop: [number, number] };

/** Landscape frame the phone turns into, centred where the portrait phone lands. */
type Wide = { w: number; h: number; shift: [number, number] };
type Layout = { left: number; top: number; w: number; h: number; radius: number; caption: CSSProperties; wide?: Wide };
type Origin = { cx: number; cy: number; w: number };

function originOf(card: HTMLElement): Origin {
  const r = card.getBoundingClientRect();
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: card.offsetWidth };
}

function computeLayout(card: HTMLElement, turn?: Turn): Layout {
  const vw = window.innerWidth, vh = window.innerHeight;
  const aspect = card.offsetWidth / card.offsetHeight;
  const cardRadius = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 20;
  const wide = vw > 900;
  const h = Math.round(Math.min(vh * (wide ? 0.82 : 0.62), 780));
  const w = Math.round(h * aspect);
  const radius = cardRadius * (w / card.offsetWidth);
  const ratio = turn ? turn.size[0] / turn.size[1] : 1;
  if (wide) {
    const capW = Math.round(Math.min(turn ? 340 : 380, vw * (turn ? 0.26 : 0.3)));
    const gap = Math.round(Math.min(88, vw * 0.05));
    if (turn) {
      // Lay out the landscape end state, then land the portrait phone on its centre so it turns in place.
      const lw = Math.round(Math.min(vw * 0.58, 980, vh * 0.72 * ratio));
      const lh = Math.round(lw / ratio);
      const lLeft = (vw - (lw + gap + capW)) / 2;
      const cx = lLeft + lw / 2, cy = vh / 2;
      const left = Math.round(cx - w / 2), top = Math.round(cy - h / 2);
      const capLeft = left + w + gap;
      return {
        left, top, w, h, radius,
        caption: { left: capLeft, top: cy, width: capW, transform: 'translateY(-50%)' },
        wide: { w: lw, h: lh, shift: [Math.round(lLeft + lw + gap - capLeft), 0] },
      };
    }
    const left = Math.round((vw - (w + gap + capW)) / 2);
    const top = Math.round((vh - h) / 2);
    return { left, top, w, h, radius, caption: { left: left + w + gap, top: top + h / 2, width: capW, transform: 'translateY(-50%)' } };
  }
  const left = Math.round((vw - w) / 2);
  const top = Math.round(vh * 0.08);
  const caption: CSSProperties = { left: '50%', top: top + h + 28, width: 'min(86vw, 420px)', transform: 'translateX(-50%)', textAlign: 'center' };
  if (!turn) return { left, top, w, h, radius, caption };
  const lw = Math.round(Math.min(vw * 0.92, 640));
  const lh = Math.round(lw / ratio);
  return { left, top, w, h, radius, caption, wide: { w: lw, h: lh, shift: [0, Math.round(lh / 2 - h / 2)] } };
}

/** Transform that makes the centred phone sit exactly on top of the grid card. */
function landingTransform(o: Origin, l: Layout) {
  const dx = o.cx - (l.left + l.w / 2);
  const dy = o.cy - (l.top + l.h / 2);
  return `translate(${dx}px, ${dy}px) rotate(${SCENE_ROTATION}deg) scale(${o.w / l.w})`;
}
const IDENTITY = 'translate(0px, 0px) rotate(0deg) scale(1)';

/** How long after the fly-in starts the phone begins to turn: it's still settling, so the motion flows on. */
const TURN_DELAY = 0.55;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smoothstep = (a: number, b: number, t: number) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };

type TurnEls = { frame: HTMLDivElement | null; scene: HTMLDivElement | null; card: HTMLImageElement | null; caption: HTMLDivElement | null };

/**
 * Pose for turn progress `p` (0 portrait, 1 landscape). The frame rotates 90° and opens up around its
 * centre while the render inside stays level, so nothing is ever cross-faded except the card's labels.
 */
function paintTurn(p: number, l: Layout, t: Turn, els: TurnEls) {
  const { frame, scene, card, caption } = els;
  if (!frame || !scene || !l.wide) return;
  const W = l.wide;
  const [sw, sh] = t.size, [cropX, cropW] = t.crop;
  const ratio = sw / sh;
  const k = clamp01(p);

  // The frame keeps its size while it turns, then opens up as it comes level. It ends rotated, so
  // its own width/height grow towards the landscape height/width.
  const q = k * k;
  const fw = lerp(l.w, W.h, q), fh = lerp(l.h, W.w, q);
  const angle = p * 90;
  const rad = (p * Math.PI) / 2; // unclamped: the spring's overshoot must stay covered too
  const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
  const footW = fw * cos + fh * sin;
  const footH = fw * sin + fh * cos;

  // The render stays upright, pinned at the point the frame's centre is looking at: the card's slice
  // at the start, the middle of the render at the end. It's sized to always cover the turning frame.
  const u = lerp((cropX + cropW / 2) / sw, 0.5, k);
  const startH = (sh * l.w) / cropW; // height at which the card's slice is exactly the phone's width
  const base = lerp(startH, W.h, k);
  const need = Math.max(footH, footW / (2 * ratio * Math.min(u, 1 - u)));
  const soft = 80 * k * (1 - k);
  const ch = (base + need + Math.sqrt((base - need) ** 2 + soft * soft)) / 2; // smooth max, exact at both ends
  const cw = ch * ratio;

  frame.style.width = `${fw}px`;
  frame.style.height = `${fh}px`;
  frame.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
  frame.style.setProperty('--lift', String(Math.sin(k * Math.PI) ** 2));
  scene.style.width = `${cw}px`;
  scene.style.height = `${ch}px`;
  scene.style.left = `${fw / 2 - u * cw}px`;
  scene.style.top = `${fh / 2 - ch / 2}px`;
  scene.style.transformOrigin = `${u * 100}% 50%`;
  scene.style.transform = `rotate(${-angle}deg)`;
  if (card) card.style.opacity = String(1 - smoothstep(0.04, 0.36, p));
  // The caption steps aside early, so the frame's corners never brush it at the widest point of the turn.
  const slide = 1 - (1 - k) ** 2.5;
  if (caption) caption.style.setProperty('translate', `${W.shift[0] * slide}px ${W.shift[1] * slide}px`);
}

type Phase = 'idle' | 'opening' | 'open' | 'closing';

export type ScreenCaption = { title: string; tag?: string; body: string; link?: { label: string; href: string } };

export function useScreenViewer(turnFor?: (idx: number) => Turn | undefined) {
  const [active, setActive] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [layout, setLayout] = useState<Layout | null>(null);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [leaving, setLeaving] = useState(false); // turning back upright before flying home
  const cards = useRef<(HTMLElement | null)[]>([]);
  const phone = useRef<HTMLDivElement | null>(null);
  const turnEls = useRef<TurnEls>({ frame: null, scene: null, card: null, caption: null });
  const anim = useRef<Animation | null>(null);
  const origin = useRef<Origin | null>(null);
  const hovered = useRef(false);
  const reduced = useRef(false);
  const spring = useRef<SpringState>({ x: 0, v: 0 });
  const stopSpring = useRef<(() => void) | null>(null);
  const turnTimer = useRef<number | null>(null);
  const turnForRef = useRef(turnFor);
  turnForRef.current = turnFor;
  const live = useRef({ layout, turn });
  live.current = { layout, turn };

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const lockScroll = (on: boolean) => {
    document.body.style.overflow = on ? 'hidden' : '';
  };

  const paint = useCallback(() => {
    const { layout: l, turn: t } = live.current;
    if (l && t) paintTurn(spring.current.x, l, t, turnEls.current);
  }, []);

  /** Spring the turn to `target`; `then` runs once it's within `early` of it (or at rest). */
  const turnTo = useCallback((target: number, then?: () => void, early = 0) => {
    stopSpring.current?.();
    let pending = then;
    const fire = () => { const f = pending; pending = undefined; f?.(); };
    if (reduced.current) {
      spring.current = { x: target, v: 0 };
      paint();
      fire();
      return;
    }
    stopSpring.current = springTo(spring.current, target, TURN_SPRING, () => {
      paint();
      if (Math.abs(spring.current.x - target) <= early) fire();
    }, () => { stopSpring.current = null; fire(); });
  }, [paint]);

  const clearTurn = () => {
    if (turnTimer.current !== null) window.clearTimeout(turnTimer.current);
    turnTimer.current = null;
    stopSpring.current?.();
    stopSpring.current = null;
  };

  const open = useCallback((idx: number) => {
    if (phase !== 'idle') return;
    const card = cards.current[idx];
    if (!card) return;
    const spec = turnForRef.current?.(idx);
    origin.current = originOf(card);
    hovered.current = card.matches(':hover');
    spring.current = { x: 0, v: 0 };
    setLayout(computeLayout(card, spec));
    setTurn(spec ?? null);
    setActive(idx);
    setPhase('opening');
    lockScroll(true);
    if (spec) {
      turnTimer.current = window.setTimeout(() => { turnTimer.current = null; turnTo(1); },
        reduced.current ? 0 : OPEN_SPRING.duration * TURN_DELAY);
    }
  }, [phase, turnTo]);

  // Pose the turning frame before every paint, so it's never seen at the wrong size (also on resize).
  useLayoutEffect(() => { paint(); }, [active, layout, turn, paint]);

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
    const zoomed = phone.current.querySelector<HTMLElement>('.scv-turn-scene') ?? phone.current.querySelector('img');
    if (hovered.current && zoomed && !reduced.current) {
      zoomed.animate([{ scale: '1.045' }, { scale: '1' }], { duration: OPEN_SPRING.duration * 0.8, easing: OPEN_SPRING.easing });
    }
    return () => { if (anim.current === a && a.playState === 'running') a.cancel(); };
  }, [phase, layout]);

  /** Fly the (upright) phone back onto its grid card; `after` (if a function) runs once it has landed. */
  const flyHome = useCallback((after?: unknown) => {
    if (active === null || phase === 'closing' || phase === 'idle') return;
    const then = typeof after === 'function' ? (after as () => void) : undefined;
    const el = phone.current, card = cards.current[active];
    const finish = () => {
      clearTurn();
      spring.current = { x: 0, v: 0 };
      setActive(null);
      setPhase('idle');
      setLayout(null);
      setTurn(null);
      setLeaving(false);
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

  /** Close the viewer. A turned phone first swings back upright, then flies home as it straightens. */
  const close = useCallback((after?: unknown) => {
    if (active === null || phase === 'closing' || phase === 'idle' || leaving) return;
    const turning = turnTimer.current === null && (spring.current.x > 0.001 || stopSpring.current !== null);
    clearTurn();
    if (!turn || !turning) { flyHome(after); return; }
    setLeaving(true);
    turnTo(0, () => flyHome(after), 0.14);
  }, [active, phase, leaving, turn, turnTo, flyHome]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onResize = () => {
      const c = cards.current[active];
      if (c && phase !== 'closing') setLayout(computeLayout(c, live.current.turn ?? undefined));
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [active, phase, close]);

  useEffect(() => () => { lockScroll(false); clearTurn(); }, []);

  return { active, phase, layout, turn, leaving, cards, phone, turnEls, open, close };
}

type ViewerProps = ReturnType<typeof useScreenViewer> & {
  images: string[];
  caption: ScreenCaption | null;
  backLabel: string;
};

export function ScreenViewer({ active, phase, layout, turn, leaving, phone, turnEls, close, images, caption, backLabel }: ViewerProps) {
  const backBtn = useRef<HTMLButtonElement | null>(null);
  const isOpen = phase === 'opening' || phase === 'open';

  // Let the nav fade out while open and back in as the phone flies home.
  useEffect(() => {
    document.documentElement.classList.toggle('scv-active', phase === 'opening' || phase === 'open');
  }, [phase]);
  useEffect(() => () => document.documentElement.classList.remove('scv-active'), []);

  useEffect(() => {
    // Move focus into the dialog without painting a focus ring on mouse opens.
    if (phase === 'opening') backBtn.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  }, [phase]);

  const pad = (n: number) => String(n).padStart(2, '0');
  const els = turnEls.current;
  // A turning phone's glow belongs to the landscape frame it's about to become.
  const glow = layout && (turn && layout.wide
    ? { w: layout.wide.w * 1.9, h: layout.wide.h * 1.9 }
    : { w: layout.w * 2.4, h: layout.h * 1.3 });

  return createPortal(
    <div className={`scv${isOpen ? ' is-open' : ''}${phase === 'closing' ? ' is-closing' : ''}${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-hidden={active === null}>
      <div className="scv-backdrop" onClick={close} />

      {active !== null && layout && glow && (
        <>
          <div
            className="scv-glow"
            style={{ left: layout.left + layout.w / 2, top: layout.top + layout.h / 2, width: glow.w, height: glow.h }}
          />
          <div
            ref={phone}
            className={`scv-phone${turn ? ' is-turnable' : ''}`}
            style={{ left: layout.left, top: layout.top, width: layout.w, height: layout.h, borderRadius: layout.radius }}
            onClick={close}
          >
            {turn ? (
              <div className="scv-turn" ref={el => { els.frame = el; }}>
                <div className="scv-turn-scene" ref={el => { els.scene = el; }}>
                  <img src={turn.src} alt="" draggable={false} />
                  <img
                    ref={el => { els.card = el; }}
                    className="scv-turn-card"
                    src={images[active]}
                    alt=""
                    draggable={false}
                    style={{ left: `${(turn.crop[0] / turn.size[0]) * 100}%`, width: `${(turn.crop[1] / turn.size[0]) * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <img src={images[active]} alt="" draggable={false} />
            )}
          </div>
          {caption && (
            <div className="scv-caption" style={layout.caption} ref={el => { els.caption = el; }}>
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
                  target={caption.link.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener"
                  onClick={(e) => { const href = caption.link!.href; if (href.startsWith('http')) return; e.preventDefault(); close(() => { window.location.hash = href; }); }}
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
