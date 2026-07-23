import type { CSSProperties } from 'react';
import { useApp } from '../context/AppContext';

const ACCENTS = ['#3B82F6', '#7C5CFF', '#FF5E3A', '#F4F5F0', '#FFD23F'];

export default function TweaksPanel() {
  const { tweaksOpen, setTweaksOpen, accent, setAccent, juicy, setJuicy, grid, setGrid, cursor, setCursor } = useApp();

  if (!tweaksOpen) return null;

  return (
    <div className="tweaks-panel">
      <div className="tw-head">
        <span className="mono">TWEAKS</span>
        <button aria-label="Close" onClick={() => setTweaksOpen(false)}>×</button>
      </div>
      <div className="tw-body">
        <div className="tw-group">
          <label className="tw-label mono">Accent</label>
          <div className="tw-swatches">
            {ACCENTS.map(c => (
              <button
                key={c}
                className={`tw-sw${accent === c ? ' active' : ''}`}
                style={{ '--c': c } as CSSProperties}
                onClick={() => setAccent(c)}
                aria-label={`Accent color ${c}`}
              />
            ))}
          </div>
        </div>
        <div className="tw-group">
          <label className="tw-label mono">Juicy level <span>{juicy}</span></label>
          <input type="range" min="0" max="10" value={juicy} onChange={e => setJuicy(parseInt(e.target.value, 10))} />
        </div>
        <div className="tw-group">
          <label className="tw-label mono">Grid background</label>
          <div className="tw-toggle">
            <button className={grid === 'on' ? 'on' : ''} onClick={() => setGrid('on')}>On</button>
            <button className={grid === 'off' ? 'on' : ''} onClick={() => setGrid('off')}>Off</button>
          </div>
        </div>
        <div className="tw-group">
          <label className="tw-label mono">Cursor FX</label>
          <div className="tw-toggle">
            <button className={cursor === 'on' ? 'on' : ''} onClick={() => setCursor('on')}>On</button>
            <button className={cursor === 'off' ? 'on' : ''} onClick={() => setCursor('off')}>Off</button>
          </div>
        </div>
      </div>
    </div>
  );
}
