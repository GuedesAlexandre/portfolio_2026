import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GeneticScene } from './GeneticScene';
import { SceneStage } from './SceneStage';

const reduce = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const stage = () => render(<SceneStage prompt="lance l’évolution" label="Déserts médicaux"><GeneticScene /></SceneStage>);

it('la réglette remonte jusqu’à la meilleure solution', () => {
  reduce();
  stage();
  fireEvent.change(screen.getByRole('slider', { name: 'génération' }), { target: { value: '1000' } });
  expect(screen.getByText(/génération 1000 · 1\s299 hôpitaux · convergence 100\s%/)).toBeInTheDocument();
});

it('au départ : génération 0, 2 000 hôpitaux au hasard', () => {
  reduce();
  stage();
  fireEvent.change(screen.getByRole('slider', { name: 'génération' }), { target: { value: '0' } });
  expect(screen.getByText(/génération 0 · 2\s000 hôpitaux · convergence 0\s%/)).toBeInTheDocument();
});

it('lancer l’évolution en mouvement réduit va droit au résultat', async () => {
  reduce();
  stage();
  await userEvent.click(screen.getByRole('button', { name: 'lance l’évolution' }));
  expect(screen.getByRole('slider', { name: 'génération' })).toHaveValue('1000');
});

it('hors phase de jeu, pas de contrôles', () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800 } as DOMRect);
  stage();
  expect(screen.queryByRole('slider')).toBeNull();
});
