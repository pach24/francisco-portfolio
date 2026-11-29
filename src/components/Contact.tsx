import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useReveal } from '../hooks/useReveal';
import { useGridEffect } from '../hooks/useGridEffect';
import { useMagnetic } from '../hooks/useMagnetic';

export default function Contact() {
  const { t } = useApp();
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useReveal();
  const emailRef = useMagnetic<HTMLAnchorElement>(0.35);
  const gh = useMagnetic<HTMLAnchorElement>(0.35);
  const li = useMagnetic<HTMLAnchorElement>(0.35);
  const art = useMagnetic<HTMLAnchorElement>(0.35);
  useGridEffect(canvasRef, sectionRef);

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard?.writeText('franciscopachecojob@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="contact"
      className="section contact"
      ref={(el: HTMLElement | null) => { sectionRef.current = el; revealRef.current = el; }}
    >
      <canvas id="contact-canvas" className="section-canvas" ref={canvasRef}></canvas>
      <div className="section-inner">
        <div className="contact-main">
          <div className="section-head">
            <span className="section-num mono">05</span>
            <span className="section-tag mono">{t('s_contact_tag')}</span>
          </div>

          <div className="contact-wrap">
            <h2 className="mega-display" data-reveal>
              <span className="mega-line">{t('contact_h1')}</span>
              <span className="mega-line serif italic">{t('contact_h2')}</span>
              <span className="mega-line">{t('contact_h3')}</span>
            </h2>

            <a
              className="email-cta"
              ref={emailRef}
              draggable="false"
              href="mailto:franciscopachecojob@gmail.com"
              onClick={handleCopy}
            >
              <span className="em-arrow">↗</span>
              <span className="em-text">franciscopachecojob@gmail.com</span>
              <span className="em-copy">{copied ? '✓ copied' : t('copy')}</span>
            </a>

            <div className="social-row">
              <a className="social" ref={gh} href="https://github.com/pach24" target="_blank" rel="noopener" draggable="false">
                <span className="mono">01</span><span>GitHub</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </a>
              <a className="social" ref={li} href="https://www.linkedin.com/in/franciscopachecogomez/" target="_blank" rel="noopener" draggable="false">
                <span className="mono">02</span><span>LinkedIn</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 9L9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </a>
              <a className="social" ref={art} href="https://www.artstation.com/franciscopacheco" target="_blank" rel="noopener" draggable="false">
                <span className="mono">03</span><span>ArtStation</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 9L9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </a>
            </div>
          </div>
        </div>

        <footer className="foot">
          <div className="foot-inner">
            <span className="mono">© 2026 · FRANCISCO PACHECO · MÁLAGA</span>
            <span className="mono">
              <span className="dot-accent">v3.0</span> — MADE IN <span className="dot-accent"><b>MÁLAGA</b></span>
            </span>
          </div>
        </footer>
      </div>
    </section>
  );
}
