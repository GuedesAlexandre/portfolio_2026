import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader } from './loader/Loader';
import { Contact } from './sections/Contact';
import { Hero } from './sections/Hero';
import { Journey } from './sections/Journey';
import { Manifesto } from './sections/Manifesto';
import { Projects } from './sections/Projects';
import { RedThread } from './thread/RedThread';
import { Menu } from './ui/Menu';
import { MotionToggle } from './ui/MotionToggle';
import './styles/base.css';
import './styles/hero.css';
import './styles/manifesto.css';
import './styles/projects.css';
import './styles/journey.css';
import './styles/contact.css';
import './styles/loader.css';
import './styles/azathro.css';

/** Les sections sont rendues après que le navigateur a tenté d'aller au #fragment : on le refait. */
function scrollToHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
}

export default function App() {
  const manifesto = useRef<HTMLElement>(null);
  const projects = useRef<HTMLElement>(null);
  const [loading, setLoading] = useState(true);
  const endLoading = useCallback(() => setLoading(false), []);
  useEffect(() => {
    scrollToHash();
    document.fonts?.ready.then(scrollToHash);
  }, []);
  const ready = useMemo(() => (typeof document === 'undefined' ? undefined : document.fonts?.ready) ?? Promise.resolve(), []);
  return (
    <div className="site">
      <a href="#main" className="skip-link">aller au contenu</a>
      {/* Le loader se retire seul après son fondu ; `loading` ne sert qu'à révéler le titre. */}
      <Loader whenReady={ready} onDone={endLoading} />
      <header className="nav">
        <a href="#intro" className="logo" aria-label="a. — accueil">a.</a>
        <MotionToggle />
      </header>
      <Menu />
      <main id="main" tabIndex={-1}>
        <Hero revealed={!loading} />
        <Manifesto ref={manifesto} />
        <Projects ref={projects} />
        <Journey />
      </main>
      <Contact />
      <RedThread />
    </div>
  );
}
