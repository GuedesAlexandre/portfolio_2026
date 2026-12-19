import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatedCanvas, type Draw } from './AnimatedCanvas';
import { connect, initialPlay, nodeAt, playView, type KelpState } from './kelpPlay';
import { drawKelp, kelpLayout, renderKelp } from './kelpScene';
import { useReveal } from './SceneStage';
import { KELP_SKETCH } from './sketchPalettes';

const sketch: Draw = (c, t, w, h) => drawKelp(c, t, w, h, KELP_SKETCH);
type Drag = { from: string; x: number; y: number; x0: number; y0: number };
const DRAG_MIN = 6;

/**
 * Projet Kelp : une session de l'appli rejouée en boucle, puis, quand la planche est jouable, le visiteur tire
 * ses propres câbles (pointeur ou clavier). Sa partie reste affichée tant qu'il joue ; après 8 s de calme,
 * la replay reprend, et sa partie revient dès qu'il touche à nouveau.
 */
export function KelpScene() {
  const { phase, active, touch } = useReveal();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [game, setGame] = useState<KelpState>(initialPlay);
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const play = phase === 'play';
  // Partie affichée tant qu'il joue, ou tant qu'il a quelque chose de branché en cours.
  const showGame = play && (active || drag !== null || selected !== null);
  const suppressClick = useRef(false);
  const state = useRef({ game, drag, selected });
  // Avant les effets passifs (dont le redessin du canvas enfant), pour que le dessin lise l'état à jour.
  useLayoutEffect(() => { state.current = { game, drag, selected }; }, [game, drag, selected]);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const drawGame = useCallback<Draw>((c, t, w, h) => {
    const s = state.current;
    renderKelp(c, w, h, playView(s.game, t, s.drag, s.selected));
  }, []);

  const link = (a: string, b: string) => { setGame((g) => connect(g, a, b)); setSelected(null); };
  const local = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  const onNodeDown = (id: string) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    touch();
    // Capture sur l'alvéole elle-même : le déplacement remonte au cadre, et le clic souris arrive encore au bouton.
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = local(e);
    setDrag({ from: id, ...p, x0: p.x, y0: p.y });
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => { if (drag) { touch(); setDrag({ ...drag, ...local(e) }); } };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const { x, y } = local(e);
    setDrag(null);
    // Sans vrai déplacement, c'est un clic : il sert de premier choix, comme au clavier (géré par onClick).
    if (Math.hypot(x - drag.x0, y - drag.y0) < DRAG_MIN) return;
    suppressClick.current = true;
    const to = nodeAt(x, y, size.w || box.current!.clientWidth, size.h || box.current!.clientHeight);
    if (to && to !== drag.from) link(drag.from, to);
  };
  const onNodeClick = (id: string) => {
    touch();
    if (!selected) setSelected(id);
    else if (selected === id) setSelected(null);
    else link(selected, id);
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSelected(null); setDrag(null); } };
  const reset = () => { touch(); setGame(initialPlay()); setSelected(null); };

  const { r, pos } = kelpLayout(size.w, size.h);
  const last = game.log.length > initialPlay().log.length ? game.log.at(-1) : undefined;
  return (
    <div ref={box} className={`kelp-play${play ? ' is-play' : ''}`} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => setDrag(null)} onKeyDown={onKey}>
      <AnimatedCanvas draw={showGame ? drawGame : drawKelp} sketch={showGame ? undefined : sketch} stillAt={11} frameKey={showGame ? `${game.log.length}:${selected}:${drag?.x},${drag?.y}` : 'replay'} />
      {play && (
        <>
          {game.nodes.map((id) => (
            <button
              key={id} type="button" className="kelp-node" aria-label={`alvéole ${id}`} aria-pressed={selected === id}
              style={{ left: pos[id].x - r, top: pos[id].y - r, width: r * 2, height: r * 2 }}
              onPointerDown={onNodeDown(id)} onClick={() => { if (suppressClick.current) suppressClick.current = false; else onNodeClick(id); }}
            />
          ))}
          {game.cables.length > 0 && <button type="button" className="kelp-reset" onClick={reset}>remettre à zéro</button>}
        </>
      )}
      <p className="sr-only" role="status">{last ? `${last.name} · ${last.detail}` : ''}</p>
    </div>
  );
}
