import { forwardRef, type ReactNode } from 'react';
import { MANIFESTO } from '../story/about';
import { useInView } from '../ui/useInView';

const KEEP = 'encore utiles demain';
const STRIKE = 'briller le temps d’une démo';

/** Entoure la première occurrence de `part` dans `text` (si elle y est) d'un span de classe `cls`. */
function mark(text: ReactNode[], part: string, cls: string): ReactNode[] {
  return text.flatMap((chunk) => {
    if (typeof chunk !== 'string' || !chunk.includes(part)) return [chunk];
    const [before, ...rest] = chunk.split(part);
    return [before, <span key={cls} className={cls}>{part}</span>, rest.join(part)];
  });
}

/**
 * Le manifeste : la phrase se lit d'un coup, en défilant normalement. À son arrivée, le trait rouge du site
 * souligne ce qui compte et barre ce qu'on refuse.
 */
export const Manifesto = forwardRef<HTMLElement>(function Manifesto(_, ref) {
  const [text, seen] = useInView<HTMLParagraphElement>(0.6);
  return (
    <section id="manifeste" className="manifesto" ref={ref} aria-label="manifeste">
      <span className="thread-anchor thread-margin" data-thread="" aria-hidden="true" />
      <p ref={text} className={`manifesto-text${seen ? ' is-drawn' : ''}`}>
        {mark(mark([MANIFESTO], KEEP, 'manifesto-keep'), STRIKE, 'manifesto-strike')}
      </p>
    </section>
  );
});
