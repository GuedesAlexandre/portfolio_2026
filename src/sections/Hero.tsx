import { HeroGrid } from '../hero/HeroGrid';
import { ROLE, TAGLINE } from '../story/about';

/** `revealed` : le titre apparaît quand l'entrée s'efface. La grille du papier réagit au pointeur. */
export function Hero({ revealed = true }: { revealed?: boolean }) {
  return (
    <section id="intro" className={`hero${revealed ? ' is-revealed' : ''}`}>
      <HeroGrid />
      <p className="hero-role">{ROLE}</p>
      <h1 className="hero-title">Alexandre</h1>
      <p className="hero-tagline">{TAGLINE}</p>
      <a className="hero-down" href="#projets">voir les projets</a>
    </section>
  );
}
