import { AnimatedCanvas, type Draw } from './AnimatedCanvas';
import { drawCatalogue } from './catalogueScene';
import { CATALOGUE_SKETCH } from './sketchPalettes';

const sketch: Draw = (c, t, w, h) => drawCatalogue(c, t, w, h, CATALOGUE_SKETCH);

/** Fond du projet MovieRecom : le catalogue s'éteint, il ne reste que le film du soir. */
export const CatalogueScene = () => <AnimatedCanvas draw={drawCatalogue} sketch={sketch} stillAt={9} />;
