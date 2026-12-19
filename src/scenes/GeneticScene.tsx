import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { generationAfter, statsAt } from './geneticPlay';
import { decodeCommunes, drawGenetic, type GeneticData } from './geneticScene';
import { GENERATIONS } from './geneticTimeline';
import { paintReveal } from './reveal';
import { useReveal } from './SceneStage';
import { GENETIC_SKETCH } from './sketchPalettes';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Milliers séparés par une espace insécable : « 1 299 ». */
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

/**
 * Projet « Déserts médicaux » : l'algo génétique sur la vraie carte de France, données chargées à l'approche.
 * Quand la planche est jouable, le visiteur lance l'évolution ou remonte les générations à la réglette.
 */
export function GeneticScene() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { sweep, phase, active, touch } = useReveal();
  const play = phase === 'play';
  const [gen, setGen] = useState(0);
  const [running, setRunning] = useState(false);
  // La carte du visiteur reste affichée tant qu'il joue ou que l'évolution tourne ; sinon la boucle reprend.
  const showGame = play && (active || running);
  const game = useRef({ show: false, gen: 0 });
  useLayoutEffect(() => { game.current = { show: showGame, gen }; }, [showGame, gen]);

  // L'évolution lancée : 1 000 générations en 11 s, comme la boucle.
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let raf = 0;
    const step = () => {
      const g = generationAfter((performance.now() - start) / 1000);
      setGen(g);
      touch();
      if (g < GENERATIONS) raf = requestAnimationFrame(step); else setRunning(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, touch]);

  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext?.('2d');
    if (!ctx || typeof IntersectionObserver === 'undefined') return;
    const still = reducedMotion();
    let data: GeneticData | null = null, loading = false, w = 0, h = 0, raf = 0, on = false;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const paint = (ms: number) => {
      if (!data) return;
      const d = data, t = still ? 12 : ms / 1000;
      if (game.current.show) { drawGenetic(ctx, t, w, h, d, { generation: game.current.gen }); return; }
      paintReveal(ctx, w, h, sweep.current, () => drawGenetic(ctx, t, w, h, d, { palette: GENETIC_SKETCH }), () => drawGenetic(ctx, t, w, h, d));
    };
    const frame = (ms: number) => { paint(ms); if (on && !still) raf = requestAnimationFrame(frame); };
    redraw.current = () => paint(performance.now());
    const load = () => {
      if (data || loading) return;
      loading = true;
      fetch('/genetique/data.json').then((r) => r.json()).then((raw) => {
        data = { ...raw, communes: decodeCommunes(raw.communes) };
        frame(performance.now());
      }).catch(() => { /* pas de données : fond vide */ });
    };
    size();
    const ro = new ResizeObserver(() => { size(); paint(performance.now()); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on) load();
      cancelAnimationFrame(raf);
      if (on) raf = requestAnimationFrame(frame);
    }, { rootMargin: '50% 0px' });
    io.observe(canvas);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [sweep]);
  // Mouvement réduit : pas de boucle, on redessine à chaque changement de la partie.
  useEffect(() => { redraw.current(); }, [showGame, gen]);

  const launch = () => {
    touch();
    if (reducedMotion()) { setGen(GENERATIONS); return; }
    setGen(0); setRunning(true);
  };
  const scrub = (g: number) => { touch(); setRunning(false); setGen(g); };
  const s = statsAt(gen);
  return (
    <div className="gen-play">
      <canvas ref={ref} className="scene-canvas" aria-hidden="true" />
      {play && (
        <div className="gen-controls">
          <button type="button" className="scene-btn gen-launch" onClick={launch} disabled={running}>lance l’évolution</button>
          <input type="range" className="gen-range" min={0} max={GENERATIONS} step={1} value={gen} aria-label="génération"
            onChange={(e) => scrub(Number(e.target.value))} />
          <p className="gen-stats" aria-live="off">génération {gen} · {fmt(s.hospitals)} hôpitaux · convergence {s.convergence}{'\u00a0'}%</p>
        </div>
      )}
    </div>
  );
}
