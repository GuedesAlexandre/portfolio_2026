import { render, screen, within } from '@testing-library/react';
import v3Css from './styles/v3.css?raw';
import tokensCss from './styles/tokens.css?raw';
// oxlint-disable-next-line import/default -- import brut de Vite
import mainSrc from './main.tsx?raw';
import { Component } from 'react';
import App from './App';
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

it('remplace le nuage de particules par la grille vivante', () => {
  const { container } = render(<App />);
  expect(container.querySelector('canvas.hero-grid')).not.toBeNull();
});

it('lit le manifeste d’un seul tenant, sans section collée à l’écran', () => {
  const { container } = render(<App />);
  expect(container.querySelector('.manifesto-text')).toHaveTextContent(MANIFESTO);
  expect(container.querySelector('.manifesto-sticky')).toBeNull();
});

it('ne casse pas la page si la 3D plante', () => {
  class Boom extends Component { render(): never { throw new Error('webgl'); } }
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<div><SafeBoundary><Boom /></SafeBoundary><p>texte</p></div>);
  expect(screen.getByText('texte')).toBeInTheDocument();
});

it('n’utilise plus la police manuscrite sur le site', () => {
  expect([v3Css, tokensCss].join('\n')).not.toMatch(/--hand|Homemade Apple/);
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

it('le fil rouge traverse la frise et souligne l’adresse du contact', () => {
  render(<App />);
  expect(document.querySelector('.timeline [data-thread]')).not.toBeNull();
  expect(document.querySelector('.contact-address [data-thread="underline"]')).not.toBeNull();
  expect(document.querySelector('svg.red-thread')).not.toBeNull();
});

it('garde le burger, et son sommaire donne la révision du site', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'ouvrir le menu' })).toBeInTheDocument();
  expect(document.querySelector('.cartouche')).toBeNull();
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
