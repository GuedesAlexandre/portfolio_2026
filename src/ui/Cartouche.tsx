import { useEffect, useState } from 'react';

declare const SITE_REVISION: string;
declare const SITE_REVISED_AT: string;

/** Les planches du site, dans l'ordre du document. */
export const PLATES = [
  { id: 'intro', label: 'Intro' },
  { id: 'manifeste', label: 'Manifeste' },
  { id: 'projets', label: 'Projets' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'contact', label: 'Contact' },
] as const;

const two = (n: number) => String(n).padStart(2, '0');

/** « rév. 9f2e082 · 19.12.2026 » : le commit mis en ligne et sa date, de vraies données plutôt qu'un décor. */
export function formatRevision(sha: string, at: string): string {
  const d = new Date(at);
  const date = Number.isNaN(d.getTime()) ? '' : ` · ${two(d.getUTCDate())}.${two(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
  return `rév. ${sha ? sha.slice(0, 7) : 'locale'}${date}`;
}

/** La planche dont le haut a passé les 40 % de l'écran. */
function currentPlate(): number {
  let here = 0;
  PLATES.forEach((p, i) => {
    const el = document.getElementById(p.id);
    if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) here = i;
  });
  return here;
}

/**
 * Le cartouche, comme en bas d'un plan d'ingénieur : le nom, la planche en cours, le sommaire et la révision du site.
 * Il remplace le menu : les cinq planches sont toujours à un clic.
 */
export function Cartouche() {
  const [here, setHere] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => { raf = 0; setHere(currentPlate()); };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    read();
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <aside className="cartouche" aria-label="cartouche">
      <p className="cartouche-head">
        <span className="cartouche-name">Alexandre Guedes</span>
        <span className="cartouche-plate">
          <span className="cartouche-count">{two(here + 1)} / {two(PLATES.length)}</span>
          <span className="cartouche-label">{PLATES[here].label}</span>
        </span>
      </p>
      <nav className="cartouche-nav" aria-label="planches">
        {PLATES.map((p, i) => (
          <a key={p.id} href={`#${p.id}`} aria-current={i === here ? 'location' : undefined}>
            <span aria-hidden="true">{two(i + 1)}</span><span className="sr-only">{p.label}</span>
          </a>
        ))}
      </nav>
      <p className="cartouche-rev">{formatRevision(SITE_REVISION, SITE_REVISED_AT)}</p>
    </aside>
  );
}
