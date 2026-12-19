import { act, render, screen } from '@testing-library/react';
import { SceneStage, useReveal } from './SceneStage';

const reduce = (on: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); vi.restoreAllMocks(); });

function Probe() {
  const r = useReveal();
  return <button type="button" onClick={r.touch}>{`${r.phase} ${r.active ? 'actif' : 'repos'}`}</button>;
}

it('en mouvement réduit, la planche est jouable tout de suite et l’invite est là', () => {
  reduce(true);
  render(<SceneStage prompt="tire un câble" label="Kelp"><Probe /></SceneStage>);
  expect(screen.getByRole('note')).toHaveTextContent('tire un câble');
  expect(screen.getByRole('button')).toHaveTextContent('play');
});

it('commence en croquis, sans invite, tant que la planche est sous l’écran', () => {
  reduce(false);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800 } as DOMRect);
  render(<SceneStage prompt="tire un câble" label="Kelp"><Probe /></SceneStage>);
  expect(screen.queryByRole('note')).toBeNull();
  expect(screen.getByRole('button')).toHaveTextContent('sketch');
});

it('une interaction met la boucle en pause, 8 s de calme la relancent', () => {
  reduce(true);
  vi.useFakeTimers();
  render(<SceneStage prompt="p" label="Kelp"><Probe /></SceneStage>);
  act(() => screen.getByRole('button').click());
  expect(screen.getByRole('button')).toHaveTextContent('actif');
  act(() => { vi.advanceTimersByTime(7999); });
  expect(screen.getByRole('button')).toHaveTextContent('actif');
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.getByRole('button')).toHaveTextContent('repos');
});

it('hors planche, une scène se comporte comme avant (vivante, sans balayage)', () => {
  render(<Probe />);
  expect(screen.getByRole('button')).toHaveTextContent('play repos');
});

it('au clavier, entrer dans une planche encore en croquis la rend jouable', () => {
  reduce(false);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800 } as DOMRect);
  render(<SceneStage prompt="tire un câble" label="Kelp"><Probe /></SceneStage>);
  const group = screen.getByRole('group', { name: 'Kelp' });
  expect(group).toHaveAttribute('tabindex', '0');
  act(() => group.focus());
  expect(screen.getByRole('note')).toHaveTextContent('tire un câble');
  // Reste focalisé (le focus ne retombe pas sur la page), mais n'est plus un arrêt de tabulation.
  expect(group).toHaveAttribute('tabindex', '-1');
  expect(document.activeElement).toBe(group);
});
