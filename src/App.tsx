import { useEffect, useState } from 'react';
import { AppProvider } from './context/AppContext';
import Nav from './components/Nav';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Resume from './components/Resume';
import Contact from './components/Contact';
import TweaksPanel from './components/TweaksPanel';
import ArtPage from './components/ArtPage';
import WorkPage from './components/WorkPage';
import { warmCovers } from './artPreload';

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  const isArt = hash.startsWith('#/art');
  const isWork = hash.startsWith('#/work');

  // When coming back from the art pages, jump to the section the link points to.
  useEffect(() => {
    if (isArt || isWork || !hash || hash.startsWith('#/')) return;
    const el = document.getElementById(hash.slice(1));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'instant' }));
  }, [isArt, isWork]); // eslint-disable-line react-hooks/exhaustive-deps

  // Once the home page has settled, fetch the gallery covers so "Arte" opens instantly.
  useEffect(() => {
    const t = window.setTimeout(warmCovers, 2500);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <AppProvider>
      {isArt ? (
        <ArtPage route={hash} />
      ) : isWork ? (
        <WorkPage route={hash} />
      ) : (
        <>
          <Nav />
          <main>
            <Hero />
            <About />
            <Experience />
            <Projects />
            <Resume />
            <Contact />
          </main>
          <TweaksPanel />
        </>
      )}
    </AppProvider>
  );
}
