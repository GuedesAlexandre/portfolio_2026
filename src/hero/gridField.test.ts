import { advanceTrail, GRID, headOf, spawnWalker, startTrail, stepWalker, trailBack, type Walker } from './gridField';

const bounds = { w: 1440, h: 900 };
const seq = (...xs: number[]) => { let i = 0; return () => xs[i++ % xs.length]; };

it('suit le pas de la grille du papier', () => { expect(GRID).toBe(72); });

it('naît sur une intersection de la grille, dans l’intro', () => {
  const w = spawnWalker(bounds, seq(0.5, 0.3, 0.7));
  expect(w.at[0] % GRID).toBe(0);
  expect(w.at[1] % GRID).toBe(0);
  expect(w.at[0]).toBeGreaterThanOrEqual(0);
  expect(w.at[0]).toBeLessThanOrEqual(bounds.w);
});

it('avance d’une case le long d’une ligne', () => {
  const w: Walker = { at: [360, 360], dir: [1, 0] };
  const n = stepWalker(w, bounds, seq(0.9));
  expect(n.at).toEqual([432, 360]);
});

it('ne fait jamais demi-tour', () => {
  let w: Walker = { at: [360, 360], dir: [1, 0] };
  const r = seq(0.1, 0.6, 0.2, 0.9, 0.05, 0.45);
  for (let i = 0; i < 50; i++) {
    const n = stepWalker(w, bounds, r);
    expect(n.dir[0] === -w.dir[0] && n.dir[1] === -w.dir[1]).toBe(false);
    w = n;
  }
});

it('tourne parfois, à angle droit', () => {
  const n = stepWalker({ at: [360, 360], dir: [1, 0] }, bounds, seq(0.1, 0.2));
  expect(n.dir[0]).toBe(0);
  expect(Math.abs(n.dir[1])).toBe(1);
});

it('reste dans l’intro', () => {
  let w: Walker = { at: [0, 0], dir: [-1, 0] };
  const r = seq(0.95, 0.3, 0.7, 0.99);
  for (let i = 0; i < 200; i++) {
    w = stepWalker(w, bounds, r);
    expect(w.at[0]).toBeGreaterThanOrEqual(0);
    expect(w.at[0]).toBeLessThanOrEqual(bounds.w);
    expect(w.at[1]).toBeGreaterThanOrEqual(0);
    expect(w.at[1]).toBeLessThanOrEqual(bounds.h);
  }
});

it('la traîne a une longueur fixe, mesurée depuis la tête le long du chemin', () => {
  const pts = trailBack([[0, 0], [72, 0], [72, 72]], [72, 100], 120);
  // tête (72,100) → (72,72) : 28, puis (72,72) → (72,0) : 72, puis 20 de plus vers (0,0)
  expect(pts).toEqual([[72, 100], [72, 72], [72, 0], [52, 0]]);
});

it('la traîne glisse en continu quand la tête avance', () => {
  const a = trailBack([[0, 0], [72, 0]], [100, 0], 60).at(-1)!;
  const b = trailBack([[0, 0], [72, 0]], [101, 0], 60).at(-1)!;
  expect(b[0] - a[0]).toBeCloseTo(1);
});

it('traîne plus courte que demandé si le chemin ne suffit pas', () => {
  expect(trailBack([[0, 0]], [30, 0], 100)).toEqual([[30, 0], [0, 0]]);
});

it('la tête ne saute jamais, même quand le trait tourne', () => {
  let rng = 7;
  const rand = () => { rng = (rng * 16807) % 2147483647; return rng / 2147483647; };
  let tr = startTrail({ at: [360, 360], dir: [1, 0] }, bounds, rand);
  let prev = headOf(tr);
  const dt = 1 / 60, cellS = 0.55, maxMove = (GRID / cellS) * dt + 1e-6;
  for (let i = 0; i < 3000; i++) {
    tr = advanceTrail(tr, dt, cellS, bounds, rand);
    const h = headOf(tr);
    expect(Math.hypot(h[0] - prev[0], h[1] - prev[1])).toBeLessThanOrEqual(maxMove);
    prev = h;
  }
});

it('la tête est toujours sur une ligne de la grille', () => {
  let tr = startTrail({ at: [360, 360], dir: [0, 1] }, bounds, seq(0.1, 0.7, 0.2));
  for (let i = 0; i < 200; i++) {
    tr = advanceTrail(tr, 0.037, 0.55, bounds, seq(0.1, 0.7, 0.2, 0.9));
    const [x, y] = headOf(tr);
    expect(Math.abs(x % GRID) < 1e-6 || Math.abs(y % GRID) < 1e-6).toBe(true);
  }
});
