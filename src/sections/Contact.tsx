import { CONTACT } from '../story/about';
import { ArrowIcon } from '../ui/ArrowIcon';

const external = (href: string) => /^https?:/.test(href);

export function Contact() {
  return (
    <footer id="contact" className="contact">
      <h2 className="contact-title">dis bonjour</h2>
      <a className="contact-email" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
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
