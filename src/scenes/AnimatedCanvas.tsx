import { useEffect, useRef } from 'react';
import { paintReveal } from './reveal';
import { useReveal } from './SceneStage';

export type Draw = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;

/**
 * Canvas plein cadre, net à toutes les tailles, qui n'anime que lorsqu'il est à l'écran. `stillAt` : image figée si mouvement réduit.
 * `sketch` : la même scène au crayon, montrée à droite du trait rouge tant que la planche n'est pas révélée.
 * `frameKey` : redessine dès qu'il change (une partie avance même quand la boucle est figée).
 */
export function AnimatedCanvas({ draw, sketch, stillAt, frameKey }: { draw: Draw; sketch?: Draw; stillAt: number; frameKey?: unknown }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<() => void>(() => {});
  const { sweep } = useReveal();
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, on = false;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const paint = (t: number) => {
      if (!sketch) { draw(ctx, t, w, h); return; }
      paintReveal(ctx, w, h, sweep.current, () => sketch(ctx, t, w, h), () => draw(ctx, t, w, h));
    };
    const frame = (ms: number) => { paint(still ? stillAt : ms / 1000); if (on && !still) raf = requestAnimationFrame(frame); };
    size(); frame(stillAt * 1000);
    redraw.current = () => paint(still ? stillAt : performance.now() / 1000);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { size(); frame(performance.now()); }) : null;
    ro?.observe(canvas);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => {
      on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(frame);
    }) : null;
    io?.observe(canvas);
    return () => { ro?.disconnect(); io?.disconnect(); cancelAnimationFrame(raf); };
  }, [draw, sketch, stillAt, sweep]);
  useEffect(() => { redraw.current(); }, [frameKey]);
  return <canvas ref={ref} className="scene-canvas" aria-hidden="true" />;
}
