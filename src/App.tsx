import { AppProvider } from './context/AppContext';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Resume from './components/Resume';
import Contact from './components/Contact';
import TweaksPanel from './components/TweaksPanel';

export default function App() {
  return (
    <AppProvider>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Experience />
        <Projects />
        <Resume />
        <Contact />
      </main>
      <TweaksPanel />
    </AppProvider>
  );
}
