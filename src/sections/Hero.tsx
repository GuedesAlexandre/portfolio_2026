import { HeroGrid } from '../hero/HeroGrid';
import { CV, IDENTITY, ROLE, TAGLINE } from '../story/about';

/**
 * `revealed` : le titre apparaît quand l'entrée s'efface. Le nom tient la gauche ; la phrase et le lien sont posés à
 * droite comme une annotation, et c'est de là que part le fil rouge. Des traits rouges se baladent sur la grille.
 */
export function Hero({ revealed = true }: { revealed?: boolean }) {
  return (
    <section id="intro" className={`hero${revealed ? ' is-revealed' : ''}`}>
      <HeroGrid />
      <p className="hero-role">{ROLE}</p>
      <h1 className="hero-title">{IDENTITY.givenName} <span className="hero-surname">{IDENTITY.familyName}</span></h1>
      <div className="hero-note">
        <p className="hero-tagline">{TAGLINE}</p>
        <p className="hero-links">
          <a className="hero-down" href={CV} target="_blank" rel="noopener">lire mon CV<span className="sr-only"> (PDF, nouvel onglet)</span></a>
          <a className="hero-down" href="#projets">voir les projets</a>
        </p>
        <span className="thread-anchor thread-start" data-thread="" aria-hidden="true" />
      </div>
    </section>
  );
}
