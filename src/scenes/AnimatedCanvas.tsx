import { useEffect, useRef } from 'react';
import { isPaused, onPauseChange, prefersReducedMotion } from '../lib/motion';
import { canvasDpr } from './layerCache';
import { paintReveal } from './reveal';
import { useReveal } from './SceneStage';

export type Draw = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;

/**
 * Canvas plein cadre, net à toutes les tailles, qui n'anime que lorsqu'il est à l'écran.
 * `sketch` : la même scène au crayon, montrée à droite du trait rouge tant que la planche n'est pas révélée.
 * `stillAt` : l'instant le plus parlant ; la boucle en part, et c'est l'image figée en mouvement réduit ou en pause.
 * `onNear` : appelé quand la planche approche de l'écran (charger ses données).
 */
export function AnimatedCanvas({ draw, sketch, stillAt, onNear }: { draw: Draw; sketch: Draw; stillAt: number; onNear?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef(stillAt);
  const { sweep } = useReveal();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;
    const still = prefersReducedMotion();
    let w = 0, h = 0, raf = 0, last = 0, on = false;
    const size = () => {
      const dpr = canvasDpr();
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const paint = () => {
      const t = clock.current;
      paintReveal(ctx, w, h, sweep.current, () => sketch(ctx, t, w, h), () => draw(ctx, t, w, h));
    };
    const frame = (now: number) => {
      const frozen = still || isPaused();
      if (!frozen && last) clock.current += Math.min(0.1, (now - last) / 1000);
      last = now;
      paint();
      // En pause, l'image est figée, mais le balayage suit encore le défilement jusqu'à ce que la planche soit révélée.
      raf = on && (!frozen || sweep.current < 1) ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => { if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } };

    size(); paint();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { size(); paint(); });
    ro?.observe(canvas);
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on) wake(); else { cancelAnimationFrame(raf); raf = 0; }
    });
    io?.observe(canvas);
    const offPause = onPauseChange(wake);
    return () => { ro?.disconnect(); io?.disconnect(); offPause(); cancelAnimationFrame(raf); };
  }, [draw, sketch, sweep]);

  useEffect(() => {
    if (!onNear || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); onNear(); } }, { rootMargin: '50% 0px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [onNear]);

  return <canvas ref={ref} className="scene-canvas" aria-hidden="true" />;
}
