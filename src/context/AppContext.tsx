import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { I18N, type Lang } from '../i18n';

interface AppContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: (key: string) => string;
  accent: string;
  setAccent: (accent: string) => void;
  juicy: number;
  setJuicy: (juicy: number) => void;
  grid: string;
  setGrid: (grid: string) => void;
  cursor: string;
  setCursor: (cursor: string) => void;
  tweaksOpen: boolean;
  setTweaksOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('fp_lang') as Lang) || 'en');
  const [accent, setAccent] = useState(() => localStorage.getItem('fp_accent') || '#3B82F6');
  const [juicy, setJuicy] = useState(() => parseInt(localStorage.getItem('fp_juicy') || '10', 10));
  const [grid, setGrid] = useState(() => localStorage.getItem('fp_grid') || 'on');
  const [cursor, setCursor] = useState(() => localStorage.getItem('fp_cursor') || 'on');
  const [tweaksOpen, setTweaksOpen] = useState(false);

  const t = (key: string) => (I18N[lang] || I18N.en)[key] || key;

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
    localStorage.setItem('fp_accent', accent);
  }, [accent]);

  useEffect(() => {
    localStorage.setItem('fp_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => { localStorage.setItem('fp_juicy', String(juicy)); }, [juicy]);
  useEffect(() => { localStorage.setItem('fp_grid', grid); }, [grid]);
  useEffect(() => { localStorage.setItem('fp_cursor', cursor); }, [cursor]);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (!e.data || !e.data.type) return;
      if (e.data.type === '__activate_edit_mode') setTweaksOpen(true);
      else if (e.data.type === '__deactivate_edit_mode') setTweaksOpen(false);
    };
    window.addEventListener('message', handler);
    try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (_) {}
    return () => window.removeEventListener('message', handler);
  }, []);

  const toggleLang = () => setLang(l => l === 'en' ? 'es' : 'en');

  return (
    <AppContext.Provider value={{ lang, toggleLang, t, accent, setAccent, juicy, setJuicy, grid, setGrid, cursor, setCursor, tweaksOpen, setTweaksOpen }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
