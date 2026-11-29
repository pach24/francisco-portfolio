import { useEffect, type RefObject } from 'react';
import { isLite } from '../perf';

/**
 * Animated dot grid that bends toward the pointer.
 *
 * Performance notes (it runs behind several sections at once):
 * - Only animates while its section is on screen and the tab is visible.
 * - Only redraws the band of the canvas that is inside the viewport.
 * - Resting dots are batched into a single path and filled once per frame;
 *   only the few dots near the pointer are drawn one by one.
 * - Device pixel ratio is capped, since the dots are tiny and soft anyway.
 * - In lite mode (see src/perf.ts) it redraws at 30 fps.
 */
class GridEffect {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  section: HTMLElement;
  width = 0;
  height = 0;
  client = { x: -1e4, y: -1e4 };
  target = { x: 0, y: 0 };
  time = 0;
  density = 35;
  defaultWidth = 2;
  defaultHeight = 2;
  maxExtraLength = 4;
  maxExtraThickness = 5;
  influenceRadius = 250;
  easeFactor = 0.08;
  waveSpeed = 0.02;
  baseWaveAmplitude = 8;
  waveFrequency = 0.02;
  destroyed = false;
  running = false;
  onScreen = false;
  dpr = 1;
  rafId = 0;
  lastFrame = 0;
  observer: IntersectionObserver;
  resizeHandler: () => void = () => {};
  pointerHandler: (e: MouseEvent) => void = () => {};
  touchHandler: (e: TouchEvent) => void = () => {};
  visibilityHandler: () => void = () => {};

  constructor(canvas: HTMLCanvasElement, section: HTMLElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.section = section;
    this.observer = new IntersectionObserver(([entry]) => {
      this.onScreen = entry.isIntersecting;
      this.sync();
    }, { rootMargin: '120px 0px' });
    this.init();
  }

  init() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.resizeCanvas();
    this.resizeHandler = () => this.resizeCanvas();
    this.pointerHandler = (e) => { this.client.x = e.clientX; this.client.y = e.clientY; };
    this.touchHandler = (e) => {
      const t = e.touches[0];
      if (t) { this.client.x = t.clientX; this.client.y = t.clientY; }
    };
    this.visibilityHandler = () => this.sync();
    window.addEventListener('resize', this.resizeHandler);
    window.addEventListener('mousemove', this.pointerHandler, { passive: true });
    window.addEventListener('touchmove', this.touchHandler, { passive: true });
    window.addEventListener('touchstart', this.touchHandler, { passive: true });
    document.addEventListener('visibilitychange', this.visibilityHandler);
    this.observer.observe(this.section);
  }

  /** Start or stop the loop depending on whether anyone can see it. */
  sync() {
    const shouldRun = this.onScreen && !document.hidden && !this.destroyed;
    if (shouldRun && !this.running) {
      this.running = true;
      this.lastFrame = 0;
      this.rafId = requestAnimationFrame(this.frame);
    } else if (!shouldRun && this.running) {
      this.running = false;
      cancelAnimationFrame(this.rafId);
    }
  }

  resizeCanvas() {
    if (!this.section) return;
    const w = this.section.offsetWidth;
    const h = this.section.offsetHeight;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.width = w;
    this.height = h;
    this.target.x = w / 2;
    this.target.y = h / 2;
  }

  frame = (now: number) => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.frame);
    // On modest GPUs the grid runs at 30 fps; motion stays time-based so it looks the same.
    if (isLite() && this.lastFrame && now - this.lastFrame < 30) return;
    // Keep the wave speed tied to time rather than frame rate (60 fps reference).
    const dt = this.lastFrame ? Math.min(3, (now - this.lastFrame) / 16.667) : 1;
    this.lastFrame = now;
    this.draw(dt);
  };

  draw(dt: number) {
    const { ctx, dpr, density, influenceRadius } = this;
    const rect = this.canvas.getBoundingClientRect();
    const mouseX = this.client.x - rect.left;
    const mouseY = this.client.y - rect.top;

    this.time += this.waveSpeed * dt;
    const ease = 1 - Math.pow(1 - this.easeFactor, dt);
    this.target.x += (mouseX - this.target.x) * ease;
    this.target.y += (mouseY - this.target.y) * ease;

    // Only the slice of the canvas that is inside the viewport (plus a margin).
    const margin = density + this.baseWaveAmplitude + this.maxExtraLength + 4;
    const bandTop = Math.max(0, -rect.top - margin);
    const bandBottom = Math.min(this.height + density, window.innerHeight - rect.top + margin);
    if (bandBottom <= bandTop) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, bandTop, this.width, bandBottom - bandTop);

    const tx = this.target.x, ty = this.target.y;
    const firstRow = Math.max(0, Math.floor(bandTop / density) * density);
    const resting = new Path2D();
    const active: number[] = [];

    for (let i = 0; i < this.width + density; i += density) {
      for (let j = firstRow; j < bandBottom; j += density) {
        const dxInit = i - tx;
        const dyInit = j - ty;
        const distInit = Math.sqrt(dxInit * dxInit + dyInit * dyInit);
        const influence = distInit < influenceRadius ? 1 - distInit / influenceRadius : 0;
        const waveReducer = 1 - influence * influence * 0.8;
        const amp = this.baseWaveAmplitude * waveReducer;
        const posX = i + Math.sin(this.time + (i + j) * this.waveFrequency) * amp;
        const posY = j + Math.cos(this.time + (i - j) * this.waveFrequency) * amp;
        const dx = posX - tx;
        const dy = posY - ty;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < influenceRadius) {
          active.push(posX, posY, dx, dy, distance);
        } else {
          resting.moveTo(posX + 1, posY);
          resting.arc(posX, posY, 1, 0, Math.PI * 2);
        }
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill(resting);

    for (let k = 0; k < active.length; k += 5) {
      const posX = active[k], posY = active[k + 1], dx = active[k + 2], dy = active[k + 3], distance = active[k + 4];
      const f = 1 - distance / influenceRadius;
      const smooth = f * f;
      const w = this.defaultWidth + this.maxExtraThickness * smooth;
      const h = this.defaultHeight + this.maxExtraLength * smooth;
      const angle = Math.atan2(dy, dx) + Math.PI / 2;
      const cos = Math.cos(angle) * dpr, sin = Math.sin(angle) * dpr;
      ctx.setTransform(cos, sin, -sin, cos, posX * dpr, posY * dpr);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, w / 2);
      else ctx.rect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = `rgba(255,255,255,${0.08 + 0.25 * smooth})`;
      ctx.fill();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  destroy() {
    this.destroyed = true;
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.observer.disconnect();
    window.removeEventListener('resize', this.resizeHandler);
    window.removeEventListener('mousemove', this.pointerHandler);
    window.removeEventListener('touchmove', this.touchHandler);
    window.removeEventListener('touchstart', this.touchHandler);
    document.removeEventListener('visibilitychange', this.visibilityHandler);
  }
}

export function useGridEffect(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  sectionRef: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const effect = new GridEffect(canvas, section);
    // Sections grow as images and fonts load: keep the canvas matched to them.
    const ro = new ResizeObserver(() => effect.resizeCanvas());
    ro.observe(section);
    return () => {
      ro.disconnect();
      effect.destroy();
    };
  }, []);
}
