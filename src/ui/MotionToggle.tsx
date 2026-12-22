import { setPaused, usePaused } from '../lib/motion';

/** Arrête ou relance toutes les animations en boucle (masqué quand le système demande déjà moins de mouvement). */
export function MotionToggle() {
  const paused = usePaused();
  return (
    <button type="button" className="motion-toggle" aria-label={paused ? 'relancer les animations' : 'mettre les animations en pause'} onClick={() => setPaused(!paused)}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d={paused ? 'M4.5 2.5 L13 8 L4.5 13.5 Z' : 'M5 2.5 V13.5 M11 2.5 V13.5'} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
