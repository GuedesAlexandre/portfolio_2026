import { circuit, GRID, liftAt } from './gridField';

it('suit le pas de la grille du papier', () => { expect(GRID).toBe(72); });

it('soulève les nœuds proches du pointeur seulement', () => {
  expect(liftAt([0, 0], [0, 0], 200)).toBe(1);
  expect(liftAt([300, 0], [0, 0], 200)).toBe(0);
  expect(liftAt([100, 0], [0, 0], 200)).toBeGreaterThan(0);
  expect(liftAt([0, 0], null, 200)).toBe(0);
});

it('trace un circuit entre intersections voisines dans le rayon', () => {
  const segs = circuit([360, 360], 72, 200, 3);
  expect(segs.length).toBeGreaterThan(2);
  for (const [a, b] of segs) {
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBe(72);
    for (const p of [a, b]) expect((p[0] % 72) + (p[1] % 72)).toBe(0);
    for (const p of [a, b]) expect(Math.hypot(p[0] - 360, p[1] - 360)).toBeLessThanOrEqual(200);
  }
});

it('le même pointeur donne le même circuit', () => {
  expect(circuit([400, 300], 72, 200, 3)).toEqual(circuit([400, 300], 72, 200, 3));
});
