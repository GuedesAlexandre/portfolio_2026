import { useEffect, useRef } from 'react';
import { GRID, spawnWalker, stepWalker, trailBack, type Pt, type Walker } from './gridField';

const ACCENT = '207, 42, 37';
const COUNT = 4;
const CELL_S = 0.55; // secondes pour parcourir une case
const TAIL = 5.5 * GRID; // longueur de la traîne, en pixels
const CHUNK = 6; // la traîne est tracée par tronçons de 6 px, chacun un peu plus pâle
const LIFE: [number, number] = [14, 30]; // cases parcourues avant de s'éteindre

type Trail = { w: Walker; path: Pt[]; t: number; steps: number; life: number; fade: number };

/**
 * La grille du papier, vivante : quelques traits rouges se baladent seuls le long de ses lignes, à angles droits,
 * avec une traîne qui s'efface ; chacun finit par s'éteindre et renaît ailleurs. Calée sur la grille CSS du body
 * (pas de 72px, origine en haut de page). Tourne seulement tant que l'intro est à l'écran ; rien en mouvement réduit.
 */
export function HeroGrid() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, last = 0, visible = true;
    let ox = 0, oy = 0, w = 0, h = 0; // position de l'intro dans la page, et sa taille
    const dpr = Math.min(devicePixelRatio || 1, 2);
    // Bornes en coordonnées de page, calées sur les intersections du papier.
    const bounds = () => ({ x0: Math.ceil(ox / GRID) * GRID, y0: Math.ceil(oy / GRID) * GRID, w: Math.floor(w / GRID) * GRID, h: Math.floor(h / GRID) * GRID });
    const born = (): Trail => {
      const b = bounds();
      const s = spawnWalker(b, Math.random);
      const at: Pt = [s.at[0] + b.x0, s.at[1] + b.y0];
      return { w: { at, dir: s.dir }, path: [at], t: Math.random(), steps: 0, life: LIFE[0] + Math.floor(Math.random() * (LIFE[1] - LIFE[0])), fade: 0 };
    };
    let trails: Trail[] = [];
    const resize = () => {
      const r = host.getBoundingClientRect();
      ox = r.left + scrollX; oy = r.top + scrollY; w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      trails = Array.from({ length: COUNT }, born);
    };
    const advance = (tr: Trail, dt: number) => {
      tr.t += dt / CELL_S;
      while (tr.t >= 1) {
        tr.t -= 1;
        const b = bounds();
        const local: Walker = { at: [tr.w.at[0] - b.x0, tr.w.at[1] - b.y0], dir: tr.w.dir };
        const n = stepWalker(local, b, Math.random);
        tr.w = { at: [n.at[0] + b.x0, n.at[1] + b.y0], dir: n.dir };
        tr.path.push(tr.w.at);
        if (tr.path.length > TAIL / GRID + 3) tr.path.shift();
        tr.steps++;
      }
      // Apparition, puis extinction en fin de vie.
      tr.fade = Math.min(1, tr.steps / 2 + tr.t / 2, (tr.life - tr.steps) / 3);
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
      ctx.clearRect(ox, oy, w, h);
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'butt';
      trails = trails.map((tr) => {
        advance(tr, dt);
        if (tr.steps >= tr.life) return born();
        // Tête : entre la dernière intersection et la suivante dans la direction actuelle.
        const p = tr.path, a = p[p.length - 1];
        const head: Pt = [a[0] + tr.w.dir[0] * GRID * tr.t, a[1] + tr.w.dir[1] * GRID * tr.t];
        // Traîne de longueur fixe depuis la tête, de plus en plus pâle avec la distance : aucun saut.
        const pts = trailBack(p, head, TAIL);
        let dist = 0;
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
          const len = Math.hypot(x1 - x0, y1 - y0);
          for (let s = 0; s < len; s += CHUNK) {
            const e = Math.min(len, s + CHUNK);
            const k = 1 - (dist + s) / TAIL; // 1 à la tête, 0 au bout
            ctx.strokeStyle = `rgba(${ACCENT}, ${(k * k * 0.85 * tr.fade).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(x0 + ((x1 - x0) * s) / len, y0 + ((y1 - y0) * s) / len);
            ctx.lineTo(x0 + ((x1 - x0) * e) / len, y0 + ((y1 - y0) * e) / len);
            ctx.stroke();
          }
          dist += len;
        }
        ctx.fillStyle = `rgba(${ACCENT}, ${tr.fade.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(head[0], head[1], 2.2, 0, Math.PI * 2); ctx.fill();
        return tr;
      });
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    });
    resize();
    io.observe(host);
    addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="hero-grid" aria-hidden="true" />;
}
