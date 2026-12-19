import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CatalogueScene } from './CatalogueScene';
import { MOODS } from './catalogueMood';
import { SceneStage } from './SceneStage';

const reduce = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
afterEach(() => vi.unstubAllGlobals());
const stage = () => render(<SceneStage prompt="choisis ton envie du soir" label="MovieRecom"><CatalogueScene /></SceneStage>);

it('choisir une envie la marque et affiche la réplique', async () => {
  reduce();
  stage();
  await userEvent.click(screen.getByRole('button', { name: 'frisson' }));
  expect(screen.getByRole('button', { name: 'frisson' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'drôle' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByText(MOODS.find((m) => m.id === 'frisson')!.reply)).toBeInTheDocument();
});

it('dit que les réponses sont écrites à l’avance', () => {
  reduce();
  stage();
  expect(screen.getByText(/réponses écrites à l’avance : le vrai LLM tourne en local/)).toBeInTheDocument();
});

it('hors phase de jeu, pas de pastilles', () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 2000, height: 800 } as DOMRect);
  stage();
  expect(screen.queryByRole('button', { name: 'frisson' })).toBeNull();
  vi.restoreAllMocks();
});
