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

const NOTES = [{ text: 'une alvéole = un conteneur', at: [15, 30] as [number, number], label: [40, 22] as [number, number] }];

it('les annotations apparaissent quand la scène est révélée, lisibles par tous', () => {
  reduce(true);
  render(<SceneStage label="Kelp" notes={NOTES}><Probe /></SceneStage>);
  const list = screen.getByRole('list', { name: 'Kelp, annoté' });
  expect(list).toHaveClass('is-shown');
  expect(screen.getByText('une alvéole = un conteneur')).toBeInTheDocument();
});

it('pas d’annotation tant que la planche est en croquis', () => {
  reduce(false);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800 } as DOMRect);
  render(<SceneStage label="Kelp" notes={NOTES}><Probe /></SceneStage>);
  expect(screen.getByRole('list', { name: 'Kelp, annoté' })).not.toHaveClass('is-shown');
});
