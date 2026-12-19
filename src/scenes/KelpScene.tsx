import { AnimatedCanvas, type Draw } from './AnimatedCanvas';
import { drawKelp } from './kelpScene';
import { KELP_SKETCH } from './sketchPalettes';

const sketch: Draw = (c, t, w, h) => drawKelp(c, t, w, h, KELP_SKETCH);

/** Fond du projet Kelp : une session de l'appli rejouée en boucle. */
export const KelpScene = () => <AnimatedCanvas draw={drawKelp} sketch={sketch} stillAt={11} />;
