import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Loader } from './loader/Loader';
import { prefersReducedMotion } from './story/capabilities';
import { Contact } from './sections/Contact';
import { Hero } from './sections/Hero';
import { Journey } from './sections/Journey';
import { Manifesto } from './sections/Manifesto';
import { Projects } from './sections/Projects';
import { Menu } from './ui/Menu';
import './styles/v3.css';

/** Les sections sont rendues après que le navigateur a tenté d'aller au #fragment : on le refait. */
function scrollToHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
}

export default function App() {
  const manifesto = useRef<HTMLElement>(null);
  const projects = useRef<HTMLElement>(null);
  // Le premier rendu est le même qu'au build (page à plat) pour que l'hydratation colle ; on ajuste avant l'affichage.
  const [still, setStill] = useState(true);
  useLayoutEffect(() => { setStill(prefersReducedMotion()); }, []);
  const [loading, setLoading] = useState(true);
  const endLoading = useCallback(() => setLoading(false), []);
  useEffect(() => {
    scrollToHash();
    document.fonts?.ready.then(scrollToHash);
  }, []);
  const ready = useMemo(() => (typeof document === 'undefined' ? undefined : document.fonts?.ready) ?? Promise.resolve(), []);
  return (
    <div className={`site${still ? ' is-still' : ''}`}>
      {/* Le loader se retire seul après son fondu ; `loading` ne sert qu'à révéler le titre. */}
      <Loader whenReady={ready} onDone={endLoading} />
      <header className="nav">
        <a href="#intro" className="logo" aria-label="accueil">a.</a>
      </header>
      <Menu />
      <main>
        <Hero revealed={!loading} />
        <Manifesto ref={manifesto} />
        <Projects ref={projects} />
        <Journey />
      </main>
      <Contact />
    </div>
  );
}
