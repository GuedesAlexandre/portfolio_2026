import { render, screen, within } from '@testing-library/react';
import App from './App';
import { MANIFESTO } from './story/about';

afterEach(() => { vi.restoreAllMocks(); history.replaceState(null, '', '/'); });

it('scrolle jusqu’à la section demandée par le lien (#kelp)', () => {
  const spy = vi.fn();
  Element.prototype.scrollIntoView = spy;
  history.replaceState(null, '', '/#kelp');
  render(<App />);
  expect(spy).toHaveBeenCalled();
  expect((spy.mock.contexts[0] as Element).id).toBe('kelp');
});

it('l’intro porte la grille vivante', () => {
  const { container } = render(<App />);
  expect(container.querySelector('canvas.hero-grid')).not.toBeNull();
});

it('lit le manifeste d’un seul tenant', () => {
  const { container } = render(<App />);
  expect(container.querySelector('.manifesto-text')).toHaveTextContent(MANIFESTO);
});

it('affiche la note de projet en étiquette', () => {
  render(<App />);
  expect(within(document.getElementById('kelp')!).getByText(/zéro ligne de YAML/)).toHaveClass('tag');
});

it('le fil rouge traverse la frise et souligne l’adresse du contact', () => {
  render(<App />);
  expect(document.querySelector('.timeline [data-thread]')).not.toBeNull();
  expect(document.querySelector('.contact-address [data-thread="underline"]')).not.toBeNull();
  expect(document.querySelector('svg.red-thread')).not.toBeNull();
});

it('garde le burger, et son sommaire donne la révision du site', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'ouvrir le menu' })).toBeInTheDocument();
  expect(document.querySelector('.menu-rev')).toHaveTextContent(/^rév\. /);
});

it('chaque projet passe le fil entre son texte et sa scène, et porte ses annotations', () => {
  render(<App />);
  for (const id of ['kelp', 'movierecom', 'azathro', 'deserts']) {
    expect(document.querySelector(`#${id} .project-painting [data-thread]`)).not.toBeNull();
    expect(document.querySelector(`#${id} .notes`)).not.toBeNull();
  }
});

it('l’intro dit juste « Apprenti ingénieur logiciel. »', () => {
  const { container } = render(<App />);
  expect(container.querySelector('.hero-tagline')).toHaveTextContent(/^Apprenti ingénieur logiciel\.$/);
});

it('le parcours BPCE se raconte comme une histoire', () => {
  render(<App />);
  expect(screen.getByText(/^D’abord stagiaire en avril 2024/)).toBeInTheDocument();
});

it('donne le nom complet et le CV dès l’intro', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Alexandre Guedes');
  expect(within(document.getElementById('intro')!).getByRole('link', { name: /mon CV/ })).toHaveAttribute('href', '/cv-alexandre-guedes.pdf');
});

it('chaque « lire la suite » dit de quel projet il parle', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'lire la suite : Azathro' })).toBeInTheDocument();
});
