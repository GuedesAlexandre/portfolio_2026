import { CONTACT, CV } from '../story/about';
import { ArrowIcon } from '../ui/ArrowIcon';

const external = (href: string) => /^https?:|\.pdf$/.test(href);

/** Le contact : le fil rouge arrive par la marge, souligne l'adresse et s'arrête sur un point final. */
export function Contact() {
  return (
    <footer id="contact" className="contact">
      <span className="thread-anchor thread-margin" data-thread="" aria-hidden="true" />
      <p className="plate-num contact-plate" aria-hidden="true">05</p>
      <h2 className="contact-title">dis bonjour</h2>
      <span className="contact-address">
        <a className="contact-email" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        <span className="thread-anchor thread-underline" data-thread="underline" aria-hidden="true" />
      </span>
      <ul className="contact-links">
        {[...CONTACT.links, { label: 'CV (PDF)', href: CV }].map((l) => (
          <li key={l.label}>
            <a href={l.href} {...(external(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label} <ArrowIcon /></a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
