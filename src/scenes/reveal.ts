/**
 * Du croquis à l'objet : chaque planche arrive en croquis au trait, un trait rouge la balaie et la rend vivante,
 * puis elle se laisse manipuler. La progression vient du défilement de la planche (sectionProgress).
 */
export type Phase = 'sketch' | 'object' | 'play';

const SWEEP_FROM = 0.22;
const SWEEP_TO = 0.36;
/** Sans interaction pendant ce temps, la scène reprend sa boucle animée. */
export const IDLE_RESUME_MS = 8000;

export function phaseAt(progress: number): Phase {
  if (progress < SWEEP_FROM) return 'sketch';
  return progress < SWEEP_TO ? 'object' : 'play';
}

/** Une fois jouable, une planche le reste (on ne repasse pas au croquis en remontant). */
export const lockPhase = (prev: Phase, next: Phase): Phase => (prev === 'play' ? 'play' : next);

/** Position du trait rouge, de 0 (bord gauche) à 1 (bord droit). */
export function sweepAt(progress: number): number {
  return Math.min(1, Math.max(0, (progress - SWEEP_FROM) / (SWEEP_TO - SWEEP_FROM)));
}

/** Croquis partout, puis l'objet à gauche du trait. */
export function paintReveal(c: CanvasRenderingContext2D, w: number, h: number, sweep: number, sketch: () => void, live: () => void) {
  if (sweep >= 1) { live(); return; }
  sketch();
  if (sweep <= 0) return;
  c.save();
  c.beginPath();
  c.rect(0, 0, sweep * w, h);
  c.clip();
  live();
  c.restore();
}
