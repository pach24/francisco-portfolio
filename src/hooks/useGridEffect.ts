import { useEffect, type RefObject } from 'react';

class GridEffect {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  section: HTMLElement;
  width = 0;
  height = 0;
  mouse = { x: 0, y: 0 };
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
  dpr = 1;
  rafId = 0;
  resizeHandler: () => void = () => {};
  mouseMoveHandler: (e: MouseEvent) => void = () => {};
  touchMoveHandler: (e: TouchEvent) => void = () => {};

  constructor(canvas: HTMLCanvasElement, section: HTMLElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.section = section;
    this.init();
  }

  init() {
    this.dpr = window.devicePixelRatio || 1;
    this.resizeCanvas();
    this.resizeHandler = () => this.resizeCanvas();
    this.mouseMoveHandler = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    };
    this.touchMoveHandler = (e) => {
      const t = e.touches[0];
      if (t) this.mouseMoveHandler({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
    };
    window.addEventListener('resize', this.resizeHandler);
    window.addEventListener('mousemove', this.mouseMoveHandler);
    window.addEventListener('touchmove', this.touchMoveHandler, { passive: true });
    window.addEventListener('touchstart', this.touchMoveHandler, { passive: true });
    this.animate();
  }

  resizeCanvas() {
    if (!this.section) return;
    const w = this.section.offsetWidth;
    const h = this.section.offsetHeight;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.width = w;
    this.height = h;
    this.target.x = w / 2;
    this.target.y = h / 2;
  }

  drawRoundedRect(x: number, y: number, w: number, h: number, r: number, color: string) {
    this.ctx.beginPath();
    if (this.ctx.roundRect) this.ctx.roundRect(x, y, w, h, r);
    else this.ctx.rect(x, y, w, h);
    this.ctx.fillStyle = color;
    this.ctx.fill();
  }

  animate() {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(() => this.animate());
    this.time += this.waveSpeed;
    this.target.x += (this.mouse.x - this.target.x) * this.easeFactor;
    this.target.y += (this.mouse.y - this.target.y) * this.easeFactor;
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.width + this.density; i += this.density) {
      for (let j = 0; j < this.height + this.density; j += this.density) {
        const dxInit = i - this.target.x;
        const dyInit = j - this.target.y;
        const distInit = Math.sqrt(dxInit * dxInit + dyInit * dyInit);
        const influence = distInit < this.influenceRadius ? 1 - distInit / this.influenceRadius : 0;
        const smoothInfluence = Math.pow(influence, 2);
        const waveReducer = 1 - smoothInfluence * 0.8;
        const currentAmplitude = this.baseWaveAmplitude * waveReducer;
        const offsetX = Math.sin(this.time + (i + j) * this.waveFrequency) * currentAmplitude;
        const offsetY = Math.cos(this.time + (i - j) * this.waveFrequency) * currentAmplitude;
        const posX = i + offsetX;
        const posY = j + offsetY;
        const dx = posX - this.target.x;
        const dy = posY - this.target.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        let capWidth = this.defaultWidth;
        let capHeight = this.defaultHeight;
        let opacity = 0.08;
        let angle = 0;
        if (distance < this.influenceRadius) {
          const finalInfluence = 1 - distance / this.influenceRadius;
          const finalSmooth = Math.pow(finalInfluence, 2);
          capWidth = this.defaultWidth + this.maxExtraThickness * finalSmooth;
          capHeight = this.defaultHeight + this.maxExtraLength * finalSmooth;
          opacity = 0.08 + 0.25 * finalSmooth;
          angle = Math.atan2(dy, dx) + Math.PI / 2;
        }
        this.ctx.save();
        this.ctx.translate(posX, posY);
        this.ctx.rotate(angle);
        this.drawRoundedRect(-capWidth / 2, -capHeight / 2, capWidth, capHeight, capWidth / 2, `rgba(255,255,255,${opacity})`);
        this.ctx.restore();
      }
    }
  }

  destroy() {
    this.destroyed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resizeHandler);
    window.removeEventListener('mousemove', this.mouseMoveHandler);
    window.removeEventListener('touchmove', this.touchMoveHandler);
    window.removeEventListener('touchstart', this.touchMoveHandler);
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
    const timer = setTimeout(() => effect.resizeCanvas(), 800);
    return () => {
      clearTimeout(timer);
      effect.destroy();
    };
  }, []);
}
