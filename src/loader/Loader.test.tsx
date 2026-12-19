import { act, render, screen } from '@testing-library/react';
import { Loader } from './Loader';
import { NAME_OUTLINE } from './nameOutline';

const mockReducedMotion = (on: boolean) => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); sessionStorage.clear(); });

it('annonce le chargement puis disparaît quand tout est prêt', async () => {
  let ready!: () => void;
  const whenReady = new Promise<void>((r) => { ready = r; });
  const onDone = vi.fn();
  render(<Loader whenReady={whenReady} onDone={onDone} minMs={1000} />);
  expect(screen.getByRole('status')).toHaveTextContent(/chargement/i);
  await act(async () => { ready(); await vi.advanceTimersByTimeAsync(1000); });
  await act(async () => { await vi.advanceTimersByTimeAsync(1200); });
  expect(onDone).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('status')).toBeNull();
});

it('ne bloque jamais la page plus de maxMs', async () => {
  const onDone = vi.fn();
  render(<Loader whenReady={new Promise(() => {})} onDone={onDone} minMs={500} maxMs={3000} />);
  await act(async () => { await vi.advanceTimersByTimeAsync(3000 + 1200); });
  expect(onDone).toHaveBeenCalledTimes(1);
});

it('un trait parcourt la grille puis trace le nom', () => {
  const { container } = render(<Loader whenReady={new Promise(() => {})} onDone={() => {}} />);
  expect(container.querySelector('path.route')).toHaveAttribute('pathLength', '1');
  expect(container.querySelectorAll('path.name-glyph')).toHaveLength(NAME_OUTLINE.glyphs.length);
});

it('version courte quand le mouvement est réduit : pas de route tracée', () => {
  mockReducedMotion(true);
  const { container } = render(<Loader whenReady={new Promise(() => {})} onDone={() => {}} />);
  expect(container.querySelector('.route')).toBeNull();
  expect(container.querySelectorAll('.name-glyph')).toHaveLength(NAME_OUTLINE.glyphs.length);
});

it('ne garde plus la signature manuscrite', () => {
  const { container } = render(<Loader whenReady={new Promise(() => {})} onDone={() => {}} />);
  expect(container.querySelector('.signature')).toBeNull();
  expect(container.textContent).not.toMatch(/un truc complexe/);
});
