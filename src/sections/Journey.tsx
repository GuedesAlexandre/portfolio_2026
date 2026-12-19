import { useEffect, type CSSProperties } from 'react';
import { INVENTORY, JOURNEY, STACK } from '../story/about';
import { useInView } from '../ui/useInView';

/** Avancement du trait rouge dans la frise : il atteint un point de la frise quand ce point passe aux 60 % de l'écran. */
export function traceAt(rect: { top: number; height: number }, viewport: number): number {
  if (rect.height <= 0) return 0;
  return Math.min(1, Math.max(0, (viewport * 0.6 - rect.top) / rect.height));
}

/** Le parcours : le trait rouge descend la frise au fil du défilement et allume chaque étape, puis deux fiches. */
export function Journey() {
  const [ref, seen] = useInView<HTMLOListElement>();
  useEffect(() => {
    const ol = ref.current;
    if (!ol) return;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = ol.getBoundingClientRect();
      const trace = still ? 1 : traceAt(r, innerHeight);
      ol.style.setProperty('--trace', String(trace));
      // Une étape s'allume quand le trait atteint son point.
      for (const li of ol.querySelectorAll<HTMLElement>('li')) {
        const dot = li.querySelector<HTMLElement>('.timeline-dot');
        const at = r.height > 0 && dot ? (dot.getBoundingClientRect().top + dot.offsetHeight / 2 - r.top) / r.height : 1;
        li.classList.toggle('is-lit', trace >= at);
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    read();
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref]);
  return (
    <section id="parcours" className="journey" aria-labelledby="parcours-title">
      <h2 id="parcours-title" className="section-title">Parcours</h2>
      <ol ref={ref} className={`timeline${seen ? ' is-drawn' : ''}`} style={{ '--trace': 0 } as CSSProperties}>
        {JOURNEY.map((j, i) => (
          <li key={j.what} style={{ '--i': i } as CSSProperties}>
            <span className="timeline-when">{j.when}</span>
            <span className="timeline-dot" aria-hidden="true" />
            <span className="timeline-what"><strong>{j.what}</strong>{j.how}</span>
          </li>
        ))}
      </ol>
      <p className="tag journey-tag">↳ ingénieur, 2028</p>
      <div className="sheets">
        <Sheet title="La stack" rows={STACK.map((s) => [s.part, s.value])} />
        <Sheet title="Le reste" rows={INVENTORY} />
      </div>
    </section>
  );
}

function Sheet({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <div className="sheet">
      <h3 className="sheet-title">{title}</h3>
      <dl>
        {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </div>
  );
}
