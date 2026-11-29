/**
 * Picks a rendering tier once at startup.
 *
 * "Lite" keeps the same design but drops live backdrop blurs, filter-based
 * transitions and runs the dot grids at 30 fps. It is enabled when:
 * - the GPU is an older Intel HD/UHD integrated chip (e.g. HD Graphics 620), or
 * - the browser asks for less (Save-Data, reduced transparency), or
 * - a short frame-rate probe after load shows the device can't hold ~50 fps.
 */
const LITE_CLASS = 'perf-lite';

function weakGpu(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (!gl) return true; // no hardware acceleration at all
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    // Intel HD / UHD (pre-Iris Xe), and software renderers.
    return /Intel.*\b(U?HD) Graphics\b|SwiftShader|llvmpipe|Software/i.test(renderer);
  } catch {
    return false;
  }
}

function prefersLess(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(nav.connection?.saveData) || window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
}

export function isLite(): boolean {
  return document.documentElement.classList.contains(LITE_CLASS);
}

/** Measure ~1 s of frames once the page has settled; drop to lite if it struggles. */
function probeFrameRate() {
  const frames: number[] = [];
  let last = 0;
  const step = (t: number) => {
    if (last) frames.push(t - last);
    last = t;
    if (frames.length < 60) { requestAnimationFrame(step); return; }
    const sorted = [...frames].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    // Ignore probes taken while the tab was hidden (rAF is throttled there).
    if (!document.hidden && median > 20) document.documentElement.classList.add(LITE_CLASS);
  };
  requestAnimationFrame(step);
}

export function initPerformanceTier() {
  const root = document.documentElement;
  const params = new URLSearchParams(window.location.search);
  if (params.get('perf') === 'full') return; // manual override for testing
  if (params.get('perf') === 'lite' || weakGpu() || prefersLess()) {
    root.classList.add(LITE_CLASS);
    return;
  }
  const start = () => setTimeout(probeFrameRate, 1500);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
