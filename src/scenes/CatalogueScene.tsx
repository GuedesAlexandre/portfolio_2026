import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatedCanvas, type Draw } from './AnimatedCanvas';
import { litForMood, MOODS, spotForMood, type Mood } from './catalogueMood';
import { drawCatalogue, drawCatalogueWith } from './catalogueScene';
import { useReveal } from './SceneStage';
import { CATALOGUE_SKETCH } from './sketchPalettes';

const sketch: Draw = (c, t, w, h) => drawCatalogue(c, t, w, h, CATALOGUE_SKETCH);
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Projet MovieRecom : le catalogue s'éteint, il ne reste que le film du soir. Quand la planche est jouable,
 * le visiteur choisit son envie et le catalogue s'éteint jusqu'au film qui lui correspond.
 */
export function CatalogueScene() {
  const { phase, active, touch } = useReveal();
  const [mood, setMood] = useState<Mood | null>(null);
  const chosen = useRef<{ film: number; at: number }>({ film: 0, at: 0 });
  const play = phase === 'play';
  // Après 8 s de calme, la boucle reprend : l'envie choisie s'efface avec elle.
  useEffect(() => { if (!active) setMood(null); }, [active]);
  useLayoutEffect(() => { if (mood) chosen.current = { film: mood.film, at: performance.now() }; }, [mood]);

  const drawMood = useCallback<Draw>((c, _t, w, h) => {
    const { film, at } = chosen.current;
    const elapsed = reducedMotion() ? 99 : (performance.now() - at) / 1000;
    drawCatalogueWith(c, w, h, { lit: (i) => litForMood(i, film, elapsed), spot: spotForMood(elapsed), chosen: film, travel: 0 });
  }, []);

  const pick = (m: Mood) => { touch(); setMood(m); };
  const showMood = play && mood !== null;
  return (
    <div className="mood-play">
      <AnimatedCanvas draw={showMood ? drawMood : drawCatalogue} sketch={showMood ? undefined : sketch} stillAt={9} frameKey={mood?.id ?? 'replay'} />
      {play && (
        <div className="mood-controls">
          <div className="mood-chips" role="group" aria-label="ton envie du soir">
            {MOODS.map((m) => (
              <button key={m.id} type="button" className="mood-chip" aria-pressed={mood?.id === m.id} onClick={() => pick(m)}>{m.label}</button>
            ))}
          </div>
          <p className="mood-note">réponses écrites à l’avance : le vrai LLM tourne en local</p>
        </div>
      )}
      {showMood && <p className="mood-reply" aria-live="polite" key={mood.id}>{mood.reply}</p>}
    </div>
  );
}
