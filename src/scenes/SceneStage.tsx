import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { sectionProgress } from '../story/sectionMath';
import { IDLE_RESUME_MS, lockPhase, phaseAt, sweepAt, type Phase } from './reveal';

export type Reveal = {
  phase: Phase;
  /** Position du trait rouge (0..1), lue à chaque image par les canvas : pas de re-render au défilement. */
  sweep: { current: number };
  /** Le visiteur joue : la boucle animée est en pause. */
  active: boolean;
  /** À appeler à chaque interaction : pause, puis reprise après IDLE_RESUME_MS de calme. */
  touch: () => void;
};

// Hors planche (tests, bande-annonce), une scène reste vivante, sans croquis ni balayage.
const RevealContext = createContext<Reveal>({ phase: 'play', sweep: { current: 1 }, active: false, touch: () => {} });
export const useReveal = () => useContext(RevealContext);

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Cadre commun des planches : croquis à l'arrivée, trait rouge qui balaie la scène et la rend vivante,
 * puis invite à jouer. `veil` : pour une scène en DOM (Azathro), le croquis est un voile qui désature ce qu'il couvre.
 */
export function SceneStage({ prompt, label, veil = false, children }: { prompt: string; label: string; veil?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const sweep = useRef(0);
  // Même premier rendu qu'au build (croquis) ; le mouvement réduit passe au jeu avant l'affichage.
  const [phase, setPhase] = useState<Phase>('sketch');
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const locked = useRef<Phase>('sketch');

  useLayoutEffect(() => {
    const el = ref.current!;
    const set = (next: Phase, s: number) => { locked.current = next; sweep.current = s; el.style.setProperty('--sweep', String(s)); setPhase(next); };
    if (reducedMotion()) { set('play', 1); return; }
    let raf = 0;
    const read = () => {
      raf = 0;
      const p = sectionProgress(el.getBoundingClientRect(), innerHeight);
      const next = lockPhase(locked.current, phaseAt(p));
      set(next, next === 'play' ? 1 : sweepAt(p));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    read();
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const touch = useCallback(() => {
    setActive(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(false), IDLE_RESUME_MS);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Au clavier, on arrive sur la planche avant d'avoir défilé jusqu'à elle : elle devient jouable tout de suite,
  // et la tabulation suivante entre dans ses contrôles.
  const focusIn = () => {
    if (locked.current === 'play') return;
    locked.current = 'play';
    sweep.current = 1;
    ref.current?.style.setProperty('--sweep', '1');
    setPhase('play');
  };

  const value = useMemo(() => ({ phase, sweep, active, touch }), [phase, active, touch]);
  return (
    <div ref={ref} className={`stage is-${phase}`} role="group" aria-label={label} tabIndex={phase === 'play' ? -1 : 0} onFocus={focusIn}>
      <RevealContext.Provider value={value}>{children}</RevealContext.Provider>
      {veil && phase !== 'play' && <div className="stage-veil" aria-hidden="true" />}
      <span className="stage-sweep" aria-hidden="true" />
      {phase === 'play' && <p className="stage-prompt" role="note">{prompt}</p>}
    </div>
  );
}
