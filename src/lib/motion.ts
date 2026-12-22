import { useSyncExternalStore } from 'react';

/** Le système demande moins de mouvement : rien ne s'anime, tout est montré dans son état final. */
export const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * La pause choisie par le visiteur (bouton de l'en-tête) : les boucles se figent, le défilement continue de révéler la page.
 * L’état est aussi posé sur <html data-paused> pour les animations CSS.
 */
const KEY = 'animations-en-pause';
const listeners = new Set<() => void>();
let paused = false;
try { paused = typeof window !== 'undefined' && localStorage.getItem(KEY) === '1'; } catch { /* stockage refusé : animations actives */ }

const mark = () => { if (typeof document !== 'undefined') document.documentElement.toggleAttribute('data-paused', paused); };
mark();

export const isPaused = () => paused;

export function setPaused(next: boolean) {
  paused = next;
  try { localStorage.setItem(KEY, next ? '1' : '0'); } catch { /* le choix vaut pour cette visite */ }
  mark();
  for (const l of listeners) l();
}

export function onPauseChange(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Au build et à l'hydratation, on part de « non » : le choix enregistré s'applique juste après. */
export const usePaused = () => useSyncExternalStore(onPauseChange, isPaused, () => false);
