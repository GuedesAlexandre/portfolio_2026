import { render, screen, within } from '@testing-library/react';
import v3Css from './styles/v3.css?raw';
import menuCss from './styles/menu.css?raw';
import tokensCss from './styles/tokens.css?raw';
// oxlint-disable-next-line import/default -- import brut de Vite
import mainSrc from './main.tsx?raw';
import { Component } from 'react';
import App from './App';
import * as caps from './story/capabilities';
import { MANIFESTO } from './story/about';
import { SafeBoundary } from './SafeBoundary';

afterEach(() => { vi.restoreAllMocks(); history.replaceState(null, '', '/'); });

it('scrolle jusqu’à la section demandée par le lien (#kelp)', () => {
  const spy = vi.fn();
  Element.prototype.scrollIntoView = spy;
  history.replaceState(null, '', '/#kelp');
  render(<App />);
  expect(spy).toHaveBeenCalled();
  expect((spy.mock.contexts[0] as Element).id).toBe('kelp');
});

it('pose la page à plat quand le mouvement est réduit', () => {
  vi.spyOn(caps, 'prefersReducedMotion').mockReturnValue(true);
  const { container } = render(<App />);
  expect(container.querySelector('.site.is-still')).not.toBeNull();
});

it('remplace le nuage de particules par la grille vivante', () => {
  const { container } = render(<App />);
  expect(container.querySelector('canvas.hero-grid')).not.toBeNull();
});

it('lit le manifeste aux lecteurs d’écran', () => {
  render(<App />);
  expect(screen.getByText(MANIFESTO)).toHaveClass('sr-only');
});

it('ne casse pas la page si la 3D plante', () => {
  class Boom extends Component { render(): never { throw new Error('webgl'); } }
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<div><SafeBoundary><Boom /></SafeBoundary><p>texte</p></div>);
  expect(screen.getByText('texte')).toBeInTheDocument();
});

it('n’utilise plus la police manuscrite sur le site', () => {
  expect([v3Css, menuCss, tokensCss].join('\n')).not.toMatch(/--hand|Homemade Apple/);
  expect(mainSrc).not.toMatch(/homemade-apple/);
});

it('affiche la note de projet en étiquette', () => {
  render(<App />);
  expect(within(document.getElementById('kelp')!).getByText(/zéro ligne de YAML/)).toHaveClass('tag');
});

it('ne garde aucune note de marge', () => {
  const { container } = render(<App />);
  expect(container.querySelector('.margin-note')).toBeNull();
});

it('la frise expose l’avancement du trait', () => {
  render(<App />);
  expect(document.querySelector<HTMLElement>('.timeline')!.style.getPropertyValue('--trace')).toBe('0');
});

it('le contact finit sur un trait, sans signature', () => {
  render(<App />);
  const c = document.getElementById('contact')!;
  expect(c.querySelector('.contact-sign')).toBeNull();
  expect(c.querySelector('.contact-line')).not.toBeNull();
});

it('l’intro dit juste « Apprenti ingénieur logiciel. »', () => {
  const { container } = render(<App />);
  expect(container.querySelector('.hero-tagline')).toHaveTextContent(/^Apprenti ingénieur logiciel\.$/);
});

it('le parcours BPCE se raconte comme une histoire', () => {
  render(<App />);
  expect(screen.getByText(/^D’abord stagiaire en avril 2024/)).toBeInTheDocument();
});
