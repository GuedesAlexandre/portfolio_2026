import { gridRoute } from './gridRoute';

it('ne suit que les lignes de la grille', () => {
  const r = gridRoute(1200, 300, 40, [600, 150], 1);
  for (let i = 1; i < r.length; i++) expect(r[i][0] === r[i - 1][0] || r[i][1] === r[i - 1][1]).toBe(true);
  for (const [x, y] of r.slice(0, -1)) expect(x % 40 === 0 || y % 40 === 0).toBe(true);
});

it('part d’un bord et finit sur le point demandé', () => {
  const r = gridRoute(1200, 300, 40, [600, 150], 1);
  const [x0, y0] = r[0];
  expect(x0 === 0 || y0 === 0 || x0 === 1200 || y0 === 300).toBe(true);
  expect(r.at(-1)).toEqual([600, 150]);
});

it('fait entre 5 et 9 segments', () => {
  for (const seed of [1, 2, 3, 9]) {
    const n = gridRoute(1200, 300, 40, [600, 150], seed).length - 1;
    expect(n).toBeGreaterThanOrEqual(5);
    expect(n).toBeLessThanOrEqual(9);
  }
});

it('est déterministe pour une graine', () => {
  expect(gridRoute(800, 300, 40, [400, 100], 7)).toEqual(gridRoute(800, 300, 40, [400, 100], 7));
});
