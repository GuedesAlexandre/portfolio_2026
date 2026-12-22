import { useCallback, useMemo, useState } from 'react';
import { AnimatedCanvas, type Draw } from './AnimatedCanvas';
import { decodeCommunes, drawGenetic, type GeneticData } from './geneticScene';
import { GENETIC_SKETCH } from './sketchPalettes';

/** Fond du projet « Déserts médicaux » : l'algo génétique sur la vraie carte de France. Données chargées à l'approche. */
export function GeneticScene() {
  const [data, setData] = useState<GeneticData | null>(null);
  const load = useCallback(() => {
    fetch('/genetique/data.json')
      .then((r) => { if (!r.ok) throw new Error(`carte : HTTP ${r.status}`); return r.json(); })
      .then((raw) => setData({ ...raw, communes: decodeCommunes(raw.communes) }))
      .catch((e) => console.warn(e)); // sans données, la planche reste en papier ; le texte dit l'essentiel
  }, []);
  const [draw, sketch] = useMemo((): [Draw, Draw] => [
    (c, t, w, h) => { if (data) drawGenetic(c, t, w, h, data); },
    (c, t, w, h) => { if (data) drawGenetic(c, t, w, h, data, { palette: GENETIC_SKETCH }); },
  ], [data]);
  return <AnimatedCanvas draw={draw} sketch={sketch} stillAt={12} onNear={load} />;
}
