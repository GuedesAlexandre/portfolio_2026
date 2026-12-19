import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { KelpScene } from './KelpScene';
import { SceneStage } from './SceneStage';

const reduce = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
afterEach(() => vi.unstubAllGlobals());

const stage = () => render(<SceneStage prompt="tire un câble entre deux alvéoles" label="Kelp"><KelpScene /></SceneStage>);

it('relie deux alvéoles au clavier et l’annonce', async () => {
  reduce();
  stage();
  const user = userEvent.setup();
  screen.getByRole('button', { name: 'alvéole api' }).focus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('button', { name: 'alvéole api' })).toHaveAttribute('aria-pressed', 'true');
  screen.getByRole('button', { name: 'alvéole postgres' }).focus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent('NamespaceCreated · ns-1 · api ↔ postgres');
});

it('Échap annule le câble en cours', async () => {
  reduce();
  stage();
  const user = userEvent.setup();
  screen.getByRole('button', { name: 'alvéole api' }).focus();
  await user.keyboard('{Enter}{Escape}');
  expect(screen.getByRole('button', { name: 'alvéole api' })).toHaveAttribute('aria-pressed', 'false');
});

it('remet la partie à zéro', async () => {
  reduce();
  stage();
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'alvéole api' }));
  await user.click(screen.getByRole('button', { name: 'alvéole postgres' }));
  await user.click(screen.getByRole('button', { name: 'remettre à zéro' }));
  expect(screen.getByRole('status')).toHaveTextContent('');
  expect(screen.queryByRole('button', { name: 'remettre à zéro' })).toBeNull();
});

it('hors phase de jeu, pas de cible cliquable', () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800, left: 0, width: 1000 } as DOMRect);
  stage();
  expect(screen.queryByRole('button', { name: /alvéole/ })).toBeNull();
  vi.restoreAllMocks();
});

it('capture le pointeur sur l’alvéole, pour que le clic souris y arrive encore', async () => {
  reduce();
  stage();
  const targets: Element[] = [];
  Element.prototype.setPointerCapture = function (this: Element) { targets.push(this); };
  const { fireEvent } = await import('@testing-library/react');
  const api = screen.getByRole('button', { name: 'alvéole api' });
  fireEvent.pointerDown(api, { button: 0, pointerId: 1 });
  expect(targets).toEqual([api]);
});
