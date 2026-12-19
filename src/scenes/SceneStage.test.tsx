import { render, screen } from '@testing-library/react';
import { SceneStage, useReveal } from './SceneStage';

const reduce = (on: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function Probe() {
  const r = useReveal();
  return <span>{r.phase}</span>;
}

it('en mouvement réduit, la planche est vivante tout de suite', () => {
  reduce(true);
  render(<SceneStage label="Kelp"><Probe /></SceneStage>);
  expect(screen.getByText('live')).toBeInTheDocument();
});

it('commence en croquis tant que la planche est sous l’écran', () => {
  reduce(false);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800 } as DOMRect);
  render(<SceneStage label="Kelp"><Probe /></SceneStage>);
  expect(screen.getByText('sketch')).toBeInTheDocument();
});

it('rien à manipuler : ni invite, ni arrêt de tabulation', () => {
  reduce(true);
  render(<SceneStage label="Kelp"><Probe /></SceneStage>);
  expect(screen.queryByRole('note')).toBeNull();
  expect(screen.getByRole('img', { name: 'Kelp' })).not.toHaveAttribute('tabindex');
});

it('hors planche, une scène se comporte comme avant (vivante, sans balayage)', () => {
  render(<Probe />);
  expect(screen.getByText('live')).toBeInTheDocument();
});
