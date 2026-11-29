/* Shared motion primitives: one spring language for the whole site. */
/* ------------------------------------------------------------------ *
 * Spring physics → CSS `linear()` easing.
 * Gives an Apple-style spring (velocity-aware settle, tiny overshoot)
 * while still running on the compositor via the Web Animations API.
 * ------------------------------------------------------------------ */
export type Spring = { duration: number; easing: string };

const SUPPORTS_LINEAR =
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timing-function', 'linear(0, 1)');

export function makeSpring(stiffness: number, dampingRatio: number, fallback: Spring): Spring {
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

export const IOS_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
export const OPEN_SPRING = makeSpring(190, 0.8, { duration: 680, easing: IOS_EASE });
export const CLOSE_SPRING = makeSpring(250, 1, { duration: 520, easing: IOS_EASE });

/** Gentler spring for swapping images inside a viewer. */
export const SWAP_SPRING = makeSpring(260, 0.9, { duration: 520, easing: IOS_EASE });

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
