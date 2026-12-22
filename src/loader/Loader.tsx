import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import { gridRoute, type Pt } from './gridRoute';
import { NAME_OUTLINE } from './nameOutline';

/**
 * L'entrée, en secondes : un trait rouge part du bord, suit la grille du papier à angles droits jusqu'au nom,
 * puis en trace les contours lettre par lettre ; les lettres prennent l'encre et le trait s'efface.
 * Tout est en CSS : l'animation tourne dès le HTML prérendu, avant même que React s'hydrate. Si le script ne se charge
 * jamais, le CSS retire l'entrée tout seul (voir `loader-timeout` dans loader.css).
 */
const T = { route: 0.2, routeDur: 1.0, glyph: 1.15, glyphGap: 0.09, glyphDur: 0.5, ink: 2.05 } as const;
export const STORY_MS = Math.round((T.ink + 0.55) * 1000);

/** Scène fixe (unités SVG) : le nom y est centré, la route suit une grille de 40. */
const VIEW = { w: 1200, h: 600, cell: 40, nameW: 760 };
const S = VIEW.nameW / NAME_OUTLINE.width;
const NAME_X = (VIEW.w - VIEW.nameW) / 2, NAME_Y = (VIEW.h - NAME_OUTLINE.height * S) / 2;
/** Le trait arrive là où commence le contour du « A ». */
const firstPoint = (d: string): Pt => { const [x, y] = d.slice(1).split(/[ L]/).map(Number); return [NAME_X + x * S, NAME_Y + y * S]; };
const ROUTE = gridRoute(VIEW.w, VIEW.h, VIEW.cell, firstPoint(NAME_OUTLINE.glyphs[0]), 3);
const ROUTE_D = ROUTE.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const SEEN = 'carnet-intro-vu';

const seenBefore = () => { try { return sessionStorage.getItem(SEEN) === '1'; } catch { return false; } };
const markSeen = () => { try { sessionStorage.setItem(SEEN, '1'); } catch { /* navigation privée : on rejouera */ } };
/** Quand l'histoire a commencé (temps de `performance.now()`) : les animations CSS partent avant l'hydratation. */
function storyStart(svg: SVGSVGElement | null): number {
  const t = svg?.querySelector('path')?.getAnimations?.()[0]?.startTime;
  return typeof t === 'number' ? t : performance.now();
}

/** Écran d'entrée : une courte histoire, puis le titre prend le relais. Rejouée une seule fois par session. */
export function Loader({ whenReady, onDone, minMs = STORY_MS, maxMs = 4000 }: {
  whenReady: Promise<unknown>; onDone: () => void; minMs?: number; maxMs?: number;
}) {
  // Même premier rendu qu'au build (histoire complète) ; la version courte est choisie avant l'affichage.
  const [brief, setBrief] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const left = useRef(false);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    markSeen();
    setLeaving(true);
    // Le titre apparaît pendant que l'entrée s'efface (fondu croisé), pas après.
    onDone();
    setTimeout(() => setGone(true), 750);
  }, [onDone]);

  useLayoutEffect(() => {
    // Un lien direct (#kelp) mène à sa section, sans repasser par l'entrée.
    if (location.hash.length > 1) { left.current = true; setGone(true); onDone(); return; }
    if (seenBefore() || prefersReducedMotion()) setBrief(true);
  }, [onDone]);

  // Tant que l'entrée couvre la page, le clavier n'atteint rien derrière elle ; Échap la passe, comme un clic.
  const covering = !leaving && !gone;
  useEffect(() => {
    if (!covering) return;
    const behind = [...root.current!.parentElement!.children].filter((el) => el !== root.current && !el.hasAttribute('inert'));
    for (const el of behind) el.setAttribute('inert', '');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') leave(); };
    addEventListener('keydown', onKey);
    return () => { for (const el of behind) el.removeAttribute('inert'); removeEventListener('keydown', onKey); };
  }, [covering, leave]);

  useEffect(() => {
    let alive = true;
    const elapsed = performance.now() - storyStart(svg.current);
    const min = new Promise((r) => setTimeout(r, Math.max(0, (brief ? Math.min(minMs, 700) : minMs) - elapsed)));
    const max = new Promise((r) => setTimeout(r, maxMs));
    Promise.race([Promise.all([whenReady, min]), max]).then(() => { if (alive) leave(); });
    return () => { alive = false; };
  }, [whenReady, minMs, maxMs, brief, leave]);

  if (gone) return null;
  return (
    <div ref={root} className={`loader${leaving ? ' is-leaving' : ''}${brief ? ' is-brief' : ''}`} onPointerDown={leave}>
      <svg ref={svg} className="entry" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {!brief && <path className="route" d={ROUTE_D} pathLength="1" style={{ animationDelay: `${T.route}s, ${T.ink}s`, animationDuration: `${T.routeDur}s, 0.5s` }} />}
        <g transform={`translate(${NAME_X} ${NAME_Y}) scale(${S})`}>
          {NAME_OUTLINE.glyphs.map((d, i) => (
            <path key={i} className="name-glyph" d={d} pathLength="1"
              style={{ animationDelay: `${T.glyph + i * T.glyphGap}s, ${T.ink}s`, animationDuration: `${T.glyphDur}s, 0.5s` } as CSSProperties} />
          ))}
        </g>
      </svg>
      {!brief && <button type="button" className="loader-skip" onClick={leave}>passer</button>}
      <p className="sr-only" role="status">chargement</p>
    </div>
  );
}
