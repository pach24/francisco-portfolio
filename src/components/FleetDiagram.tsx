import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

/**
 * How Fleet Ops works: three locations feed one app, which keeps live data in
 * Supabase, damage photos in Cloudflare R2 and exports CSV to the company's software.
 * Pure SVG; data pulses only run while it's on screen.
 */
export default function FleetDiagram() {
  const { lang } = useApp();
  const es = lang === 'es';
  const ref = useRef<SVGSVGElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting && !reduced), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (live) el.unpauseAnimations(); else el.pauseAnimations();
  }, [live]);

  const left = [
    { y: 110, t: es ? 'Tienda' : 'Shop', s: 'Marbella' },
    { y: 250, t: es ? 'Puesto de hotel' : 'Hotel stand', s: 'Marbella' },
    { y: 390, t: es ? 'Puesto de hotel' : 'Hotel stand', s: 'Marbella' },
  ];
  const right = [
    { y: 110, t: 'Supabase', s: es ? 'Datos en tiempo real' : 'Live data, realtime' },
    { y: 250, t: 'Cloudflare R2', s: es ? 'Fotos de daños' : 'Damage photos' },
    { y: 390, t: es ? 'Exportación CSV' : 'CSV export', s: es ? 'Al software de la empresa' : "To the company's software" },
  ];
  const inPath = (y: number) => `M 214 ${y} C 262 ${y}, 262 250, 306 250`;
  const outPath = (y: number) => `M 494 250 C 538 250, 538 ${y}, 586 ${y}`;

  return (
    <svg ref={ref} className="fd" viewBox="0 0 800 500" role="img"
      aria-label={es ? 'Esquema: tres sedes usan la app, que guarda datos en Supabase, fotos en Cloudflare R2 y exporta CSV' : 'Diagram: three locations use the app, which stores data in Supabase, photos in Cloudflare R2 and exports CSV'}>
      <defs>
        <radialGradient id="fd-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity=".28" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
        </radialGradient>
        <pattern id="fd-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,.07)" />
        </pattern>
      </defs>
      <rect width="800" height="500" fill="#0b0c10" />
      <rect width="800" height="500" fill="url(#fd-dots)" />
      <ellipse cx="400" cy="250" rx="230" ry="190" fill="url(#fd-glow)" />

      {/* wires */}
      {left.map(n => <path key={'i' + n.y} id={`fd-in-${n.y}`} d={inPath(n.y)} className="fd-wire" />)}
      {right.map(n => <path key={'o' + n.y} id={`fd-out-${n.y}`} d={outPath(n.y)} className="fd-wire" />)}

      {/* pulses */}
      {left.map((n, i) => (
        <circle key={'pi' + n.y} r="3.2" className="fd-pulse">
          <animateMotion dur="2.6s" begin={`${i * 0.7}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .2 1">
            <mpath href={`#fd-in-${n.y}`} />
          </animateMotion>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="2.6s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
        </circle>
      ))}
      {right.map((n, i) => (
        <circle key={'po' + n.y} r="3.2" className="fd-pulse">
          <animateMotion dur="2.6s" begin={`${1.3 + i * 0.6}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .2 1">
            <mpath href={`#fd-out-${n.y}`} />
          </animateMotion>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="2.6s" begin={`${1.3 + i * 0.6}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* locations */}
      {left.map(n => (
        <g key={'l' + n.y} transform={`translate(36 ${n.y - 32})`}>
          <rect width="178" height="64" rx="14" className="fd-node" />
          <g transform="translate(16 18)" className="fd-icon">
            <rect x="0" y="0" width="17" height="28" rx="4" />
            <line x1="6" y1="23" x2="11" y2="23" />
          </g>
          <text x="46" y="29" className="fd-t">{n.t}</text>
          <text x="46" y="47" className="fd-s">{n.s}</text>
        </g>
      ))}

      {/* app */}
      <g transform="translate(306 178)">
        <rect width="188" height="144" rx="22" className="fd-app" />
        <image href="/img/logo/marbella-rent-a-bike.png" x="20" y="20" width="34" height="34" />
        <text x="20" y="88" className="fd-app-t">Fleet Ops</text>
        <text x="20" y="110" className="fd-s">PWA · Android · iOS · Web</text>
        <circle cx="166" cy="26" r="4" className="fd-live" />
      </g>

      {/* services */}
      {right.map(n => (
        <g key={'r' + n.y} transform={`translate(586 ${n.y - 32})`}>
          <rect width="178" height="64" rx="14" className="fd-node" />
          <text x="18" y="29" className="fd-t">{n.t}</text>
          <text x="18" y="47" className="fd-s">{n.s}</text>
        </g>
      ))}

      <text x="36" y="474" className="fd-cap">{es ? 'CÓMO FUNCIONA' : 'HOW IT WORKS'}</text>
      <text x="764" y="474" textAnchor="end" className="fd-cap">{es ? 'Vercel · sincronizado en las 3 sedes' : 'Vercel · synced across 3 locations'}</text>
    </svg>
  );
}
