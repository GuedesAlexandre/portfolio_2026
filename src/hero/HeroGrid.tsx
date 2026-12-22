import { useEffect, useRef } from 'react';
import { isPaused, onPauseChange, prefersReducedMotion } from '../lib/motion';
import { advanceTrail, GRID, headOf, spawnWalker, startTrail, trailBack, type Bounds, type Trail } from './gridField';

const ACCENT = '193, 36, 32';
const COUNT = 4;
const CELL_S = 0.55; // secondes pour parcourir une case
const TAIL = 5.5 * GRID; // longueur de la traîne, en pixels
const CHUNK = 6; // la traîne est tracée par tronçons de 6 px, chacun un peu plus pâle
const LIFE: [number, number] = [14, 30]; // cases parcourues avant de s'éteindre

/** Un trait et son âge, en cases parcourues (continu : sert au fondu d'apparition et d'extinction). */
type Life = { trail: Trail; age: number; life: number };

/**
 * La grille du papier, vivante : quelques traits rouges se baladent seuls le long de ses lignes, à angles droits,
 * avec une traîne qui s'efface ; chacun s'éteint en douceur et renaît ailleurs. Calée sur la grille CSS du body
 * (pas de 72px, origine en haut de page). Tourne seulement tant que l'intro est à l'écran ; figée en pause, rien en mouvement réduit.
 */
export function HeroGrid() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx || prefersReducedMotion()) return;
    let raf = 0, last = 0, visible = true;
    let ox = 0, oy = 0, w = 0, h = 0; // position de l'intro dans la page, et sa taille
    let x0 = 0, y0 = 0; // première intersection du papier dans l'intro
    let b: Bounds = { w: 0, h: 0 }; // bornes locales, calées sur les intersections
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const born = (): Life => ({
      trail: startTrail(spawnWalker(b, Math.random), b, Math.random), age: 0,
      life: LIFE[0] + Math.random() * (LIFE[1] - LIFE[0]),
    });
    let lives: Life[] = [];
    const resize = () => {
      const r = host.getBoundingClientRect();
      ox = r.left + scrollX; oy = r.top + scrollY; w = r.width; h = r.height;
      x0 = Math.ceil(ox / GRID) * GRID; y0 = Math.ceil(oy / GRID) * GRID;
      b = { w: Math.floor((ox + w - x0) / GRID) * GRID, h: Math.floor((oy + h - y0) / GRID) * GRID };
      canvas.width = w * dpr; canvas.height = h * dpr;
      lives = Array.from({ length: COUNT }, born);
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Coordonnées locales des traits → page → canvas de l'intro.
      ctx.translate(x0 - ox, y0 - oy);
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'butt';
      lives = lives.map((l) => {
        const trail = advanceTrail(l.trail, dt, CELL_S, b, Math.random);
        const age = l.age + dt / CELL_S;
        if (age >= l.life) return born();
        // Apparition et extinction progressives, sans coupure.
        const fade = Math.max(0, Math.min(1, age / 1.5, (l.life - age) / 2.5));
        const head = headOf(trail);
        // Traîne de longueur fixe depuis la tête, de plus en plus pâle avec la distance : aucun saut.
        const pts = trailBack(trail.path, head, TAIL);
        let dist = 0;
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
          const len = Math.hypot(bx - ax, by - ay);
          for (let s = 0; s < len; s += CHUNK) {
            const e = Math.min(len, s + CHUNK);
            const k = 1 - (dist + s) / TAIL; // 1 à la tête, 0 au bout
            ctx.strokeStyle = `rgba(${ACCENT}, ${(k * k * 0.85 * fade).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax + ((bx - ax) * s) / len, ay + ((by - ay) * s) / len);
            ctx.lineTo(ax + ((bx - ax) * e) / len, ay + ((by - ay) * e) / len);
            ctx.stroke();
          }
          dist += len;
        }
        ctx.fillStyle = `rgba(${ACCENT}, ${fade.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(head[0], head[1], 2.2, 0, Math.PI * 2); ctx.fill();
        return { trail, age, life: l.life };
      });
      raf = visible && !isPaused() ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => { if (visible && !raf && !isPaused()) { last = 0; raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    const offPause = onPauseChange(wake);
    resize();
    io.observe(host);
    addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); io.disconnect(); offPause(); removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="hero-grid" aria-hidden="true" />;
}
