import { useEffect, useRef } from 'react';
import { circuit, GRID, liftAt, type Pt } from './gridField';

const RADIUS = 210;
const FADE_MS = 600;
const ACCENT = '#cf2a25';
const INK = '22, 21, 19';

/**
 * La grille du papier, vivante : sous le pointeur, les intersections grossissent et un petit circuit rouge
 * les relie, puis tout s'efface. Calée sur la grille CSS du body (pas de 72px, origine en haut de page).
 * Ne dessine qu'au mouvement, tant que l'intro est à l'écran ; rien en mouvement réduit.
 */
export function HeroGrid() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let pointer: Pt | null = null;
    let lastMove = 0;
    let raf = 0;
    let visible = true;
    let ox = 0, oy = 0, w = 0, h = 0; // position de l'intro dans la page, et sa taille
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      const r = host.getBoundingClientRect();
      ox = r.left + scrollX; oy = r.top + scrollY; w = r.width; h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    };
    const frame = (now: number) => {
      raf = 0;
      const fade = Math.max(0, 1 - (now - lastMove) / FADE_MS);
      // On dessine en coordonnées de page : les intersections tombent sur celles du papier.
      ctx.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
      ctx.clearRect(ox, oy, w, h);
      if (!pointer || fade <= 0) return;
      const [px, py] = pointer;
      // Circuit : des arêtes de la grille, en rouge.
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = fade * 0.85;
      ctx.beginPath();
      for (const [a, b] of circuit(pointer, GRID, RADIUS, 7)) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      ctx.stroke();
      // Intersections soulevées.
      ctx.globalAlpha = 1;
      const x0 = Math.floor((px - RADIUS) / GRID) * GRID, y0 = Math.floor((py - RADIUS) / GRID) * GRID;
      for (let x = x0; x <= px + RADIUS; x += GRID) {
        for (let y = y0; y <= py + RADIUS; y += GRID) {
          const k = liftAt([x, y], pointer, RADIUS) * fade;
          if (k <= 0) continue;
          ctx.fillStyle = `rgba(${INK}, ${0.25 + 0.6 * k})`;
          ctx.beginPath();
          ctx.arc(x, y, 1 + 2.2 * k, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    const move = (e: PointerEvent) => { pointer = [e.pageX, e.pageY]; lastMove = performance.now(); kick(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) pointer = null; });
    io.observe(host);
    resize();
    addEventListener('resize', resize);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerdown', move);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('resize', resize);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerdown', move);
    };
  }, []);
  return <canvas ref={ref} className="hero-grid" aria-hidden="true" />;
}
