import { BEST_HOSPITALS, generationAfter, statsAt } from './geneticPlay';
import { GENERATIONS } from './geneticTimeline';

it('part de 2 000 hôpitaux au hasard et converge vers les 1 299 de la meilleure solution', () => {
  expect(statsAt(0)).toEqual({ hospitals: 2000, convergence: 0 });
  expect(statsAt(1000)).toEqual({ hospitals: 1299, convergence: 100 });
});

it('la meilleure solution compte bien 1 299 hôpitaux', () => { expect(BEST_HOSPITALS).toBe(1299); });

it('la convergence ne fait que monter', () => {
  expect(statsAt(300).convergence).toBeLessThan(statsAt(600).convergence);
});

it('l’évolution parcourt les 1 000 générations en 11 s, puis s’arrête', () => {
  expect(generationAfter(0)).toBe(0);
  expect(generationAfter(5.5)).toBe(500);
  expect(generationAfter(11)).toBe(GENERATIONS);
  expect(generationAfter(40)).toBe(GENERATIONS);
});
