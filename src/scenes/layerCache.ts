type Paint = (c: CanvasRenderingContext2D) => void;

export const canvasDpr = () => Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);

/**
 * Un fond coûteux (34 437 communes, grille d'alvéoles) peint une fois puis recopié à chaque image, net sur écran dense.
 * Deux entrées par scène : pendant le balayage, le croquis et la scène vivante alternent dans la même image.
 */
export function layerCache(max = 2) {
  const layers = new Map<string, HTMLCanvasElement>();
  return (c: CanvasRenderingContext2D, key: string, w: number, h: number, paint: Paint) => {
    if (typeof document === 'undefined' || w <= 0 || h <= 0) return;
    const dpr = canvasDpr();
    const id = `${w}x${h}@${dpr}|${key}`;
    let layer = layers.get(id);
    if (!layer) {
      layer = document.createElement('canvas');
      layer.width = Math.round(w * dpr); layer.height = Math.round(h * dpr);
      const lc = layer.getContext('2d');
      if (!lc) return;
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(lc);
      layers.set(id, layer);
      if (layers.size > max) layers.delete(layers.keys().next().value!);
    }
    c.drawImage(layer, 0, 0, w, h);
  };
}
