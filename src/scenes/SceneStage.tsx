import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { sectionProgress } from '../story/sectionMath';
import { lockPhase, phaseAt, sweepAt, type Phase } from './reveal';

export type Reveal = {
  phase: Phase;
  /** Position du trait rouge (0..1), lue à chaque image par les canvas : pas de re-render au défilement. */
  sweep: { current: number };
};

// Hors planche (tests, bande-annonce), une scène reste vivante, sans croquis ni balayage.
const RevealContext = createContext<Reveal>({ phase: 'live', sweep: { current: 1 } });
export const useReveal = () => useContext(RevealContext);

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Cadre commun des planches : croquis à l'arrivée, puis un trait rouge balaie la scène et la rend vivante.
 * `veil` : pour une scène en DOM (Azathro), le croquis est un voile qui désature ce qu'il couvre.
 */
export function SceneStage({ label, veil = false, children }: { label: string; veil?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const sweep = useRef(0);
  // Même premier rendu qu'au build (croquis) ; le mouvement réduit passe au vivant avant l'affichage.
  const [phase, setPhase] = useState<Phase>('sketch');

  useLayoutEffect(() => {
    const el = ref.current!;
    const set = (next: Phase, s: number) => { sweep.current = s; el.style.setProperty('--sweep', String(s)); setPhase(next); };
    if (reducedMotion()) { set('live', 1); return; }
    let raf = 0;
    let current: Phase = 'sketch';
    const off = () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
    const read = () => {
      raf = 0;
      const p = sectionProgress(el.getBoundingClientRect(), innerHeight);
      current = lockPhase(current, phaseAt(p));
      set(current, current === 'live' ? 1 : sweepAt(p));
      // Révélée pour de bon : plus besoin de suivre le défilement.
      if (current === 'live') off();
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    read();
    return () => { off(); cancelAnimationFrame(raf); };
  }, []);

  const value = useMemo(() => ({ phase, sweep }), [phase]);
  return (
    <div ref={ref} className={`stage is-${phase}`} role="img" aria-label={label}>
      <RevealContext.Provider value={value}>{children}</RevealContext.Provider>
      {veil && phase !== 'live' && <div className="stage-veil" aria-hidden="true" />}
      <span className="stage-sweep" aria-hidden="true" />
    </div>
  );
}
