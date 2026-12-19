import { CONTACT } from '../story/about';
import { ArrowIcon } from '../ui/ArrowIcon';
import { useInView } from '../ui/useInView';

const external = (href: string) => /^https?:/.test(href);

/** Le contact : le trait rouge revient une dernière fois souligner l'adresse, et s'arrête sur un point final. */
export function Contact() {
  const [ref, seen] = useInView<HTMLSpanElement>(0.8);
  return (
    <footer id="contact" className="contact">
      <h2 className="contact-title">dis bonjour</h2>
      <span className="contact-address">
        <a className="contact-email" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        <span ref={ref} className={`contact-line${seen ? ' is-drawn' : ''}`} aria-hidden="true" />
      </span>
      <ul className="contact-links">
        {CONTACT.links.map((l) => (
          <li key={l.label}>
            <a href={l.href} {...(external(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label} <ArrowIcon /></a>
          </li>
        ))}
      </ul>
      <p className="contact-foot">carnet tenu en 2026</p>
    </footer>
  );
}
