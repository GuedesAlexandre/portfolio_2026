import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AzathroScene, HAND } from './AzathroScene';
import { SceneStage } from './SceneStage';

const reduce = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
const belowScreen = () => vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800 } as DOMRect);
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const stage = () => render(<SceneStage prompt="joue jusqu’à 5 cartes" label="Azathro" veil><AzathroScene /></SceneStage>);

it('avant de jouer : le fond du jeu et une main de 5 vraies cartes', () => {
  belowScreen();
  const { container } = stage();
  expect(container.querySelector('.az-bg')).not.toBeNull();
  expect(container.querySelectorAll('.az-card')).toHaveLength(5);
});

it('avant de jouer : le vrai score de la main (Full House 40 × 4)', () => {
  belowScreen();
  stage();
  expect(HAND.combo).toEqual({ name: 'Full House', chips: 40, mult: 4 });
  expect(screen.getByText('Full House')).toBeInTheDocument();
});

it('en jeu : une main de 8 cartes à choisir', () => {
  reduce();
  stage();
  const hand = screen.getByRole('group', { name: 'ta main' });
  expect(within(hand).getAllByRole('button')).toHaveLength(8);
  expect(screen.getByRole('button', { name: 'roi de pique' })).toHaveAttribute('aria-pressed', 'false');
});

it('jouer deux rois donne une paire, 10 × 2', async () => {
  reduce();
  stage();
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'roi de pique' }));
  await user.click(screen.getByRole('button', { name: 'roi de carreau' }));
  await user.click(screen.getByRole('button', { name: 'jouer' }));
  expect(screen.getByRole('status')).toHaveTextContent('Pair · 10 × 2 = 20');
});

it('refuse une sixième carte', async () => {
  reduce();
  stage();
  const user = userEvent.setup();
  const cards = within(screen.getByRole('group', { name: 'ta main' })).getAllByRole('button');
  for (const c of cards.slice(0, 6)) await user.click(c);
  expect(cards.filter((c) => c.getAttribute('aria-pressed') === 'true')).toHaveLength(5);
});

it('jouer est indisponible sans carte choisie', () => {
  reduce();
  stage();
  expect(screen.getByRole('button', { name: 'jouer' })).toBeDisabled();
});

it('redistribue une nouvelle main', async () => {
  reduce();
  stage();
  const before = within(screen.getByRole('group', { name: 'ta main' })).getAllByRole('button').map((b) => b.getAttribute('aria-label')).join();
  await userEvent.click(screen.getByRole('button', { name: 'redistribuer' }));
  const after = within(screen.getByRole('group', { name: 'ta main' })).getAllByRole('button').map((b) => b.getAttribute('aria-label')).join();
  expect(after).not.toBe(before);
});
