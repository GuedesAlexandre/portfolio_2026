import { IDLE_RESUME_MS, lockPhase, paintReveal, phaseAt, sweepAt } from './reveal';

it('passe du croquis à l’objet puis au jeu', () => {
  expect(phaseAt(0.1)).toBe('sketch');
  expect(phaseAt(0.3)).toBe('object');
  expect(phaseAt(0.5)).toBe('play');
});

it('reste en jeu une fois atteint', () => {
  expect(lockPhase('play', 'sketch')).toBe('play');
  expect(lockPhase('object', 'sketch')).toBe('sketch');
  expect(lockPhase('sketch', 'play')).toBe('play');
});

it('balaye de 0 à 1 pendant la phase objet', () => {
  expect(sweepAt(0.1)).toBe(0);
  expect(sweepAt(0.22)).toBe(0);
  expect(sweepAt(0.36)).toBe(1);
  expect(sweepAt(0.29)).toBeCloseTo(0.5, 1);
  expect(sweepAt(0.9)).toBe(1);
});

it('reprend la boucle après 8 s sans interaction', () => { expect(IDLE_RESUME_MS).toBe(8000); });

it('dessine le croquis puis l’objet à gauche du trait', () => {
  const calls: string[] = [];
  const ctx = { save: () => calls.push('save'), restore: () => calls.push('restore'), beginPath() {}, rect: (x: number, y: number, w: number) => calls.push(`clip ${w}`), clip() {} } as unknown as CanvasRenderingContext2D;
  paintReveal(ctx, 200, 100, 0.25, () => calls.push('sketch'), () => calls.push('live'));
  expect(calls).toEqual(['sketch', 'save', 'clip 50', 'live', 'restore']);
});

it('ne dessine que l’objet une fois le trait passé', () => {
  const calls: string[] = [];
  paintReveal({} as CanvasRenderingContext2D, 200, 100, 1, () => calls.push('sketch'), () => calls.push('live'));
  expect(calls).toEqual(['live']);
});
