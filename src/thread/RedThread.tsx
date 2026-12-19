import { useLayoutEffect, useRef } from 'react';
import { drawnLength, penAt, pointAt, route, totalLength, type Pt, type Run } from './threadPath';

/** Sous 768 px, le fil devient une simple marge à gauche, comme dans un cahier. */
const MOBILE = 768, MARGIN = 10;

const toD = (pts: Pt[]) => pts.map((p, i) => (i === 0 ? `M${p[0]} ${p[1]}` : p[0] === pts[i - 1][0] ? `V${p[1]}` : `H${p[0]}`)).join('');

/** Lit les ancres `[data-thread]` posées par chaque section (une descente verticale chacune, sur leur bord gauche). */
function readRuns(): Run[] {
  const mobile = innerWidth < MOBILE;
  return [...document.querySelectorAll<HTMLElement>('[data-thread]')].map((el) => {
    const r = el.getBoundingClientRect();
    const run: Run = { x: Math.round(mobile ? MARGIN : r.left + scrollX), top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY) };
    if (el.dataset.thread === 'underline') run.underline = Math.round(r.right + scrollX);
    return run;
  });
}

/**
 * Le fil rouge : de l'intro au contact, une seule ligne qui se dessine au fil du défilement, passe entre le texte et la
 * scène de chaque projet, devient le rail de la frise et finit en soulignant l'adresse, sur un point final.
 */
export function RedThread() {
  const svg = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const el = svg.current!;
    const path = el.querySelector('path')!;
    const head = el.querySelector<SVGCircleElement>('.thread-head')!;
    const end = el.querySelector<SVGCircleElement>('.thread-end')!;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pts: Pt[] = [], total = 0, raf = 0;

    const draw = () => {
      raf = 0;
      const len = still ? total : Math.min(total, drawnLength(pts, penAt(scrollY, innerHeight, document.documentElement.scrollHeight - innerHeight)));
      path.setAttribute('stroke-dashoffset', String(Math.round(total - len)));
      const [hx, hy] = pointAt(pts, len);
      head.setAttribute('cx', String(hx)); head.setAttribute('cy', String(hy));
      const done = total > 0 && len >= total - 1;
      head.classList.toggle('is-shown', len > 0 && !done);
      end.classList.toggle('is-shown', done);
    };
    const layout = () => {
      pts = route(readRuns());
      total = totalLength(pts);
      const host = el.parentElement!;
      el.setAttribute('width', String(host.scrollWidth)); el.setAttribute('height', String(host.scrollHeight));
      path.setAttribute('d', pts.length ? toD(pts) : '');
      path.setAttribute('stroke-dasharray', String(total));
      const last = pts[pts.length - 1] ?? [0, 0];
      end.setAttribute('cx', String(last[0] + 9)); end.setAttribute('cy', String(last[1]));
      draw();
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(draw); };
    layout();
    // La page change de hauteur (polices, « lire la suite », redimensionnement) : on retrace.
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => layout());
    ro?.observe(el.parentElement!);
    document.fonts?.ready.then(layout);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', layout);
    return () => { ro?.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', layout); cancelAnimationFrame(raf); };
  }, []);
  return (
    <svg ref={svg} className="red-thread" aria-hidden="true" focusable="false">
      <path />
      <circle className="thread-head" r="3" />
      <circle className="thread-end" r="3.5" />
    </svg>
  );
}
