/** La grille vivante de l'intro : autour du pointeur, les intersections du papier se soulèvent et se relient. */
export type Pt = [number, number];

/** Pas de la grille CSS du body (tokens). */
export const GRID = 72;

/** Soulèvement d'une intersection, de 1 sous le pointeur à 0 au bord du rayon (courbe douce). */
export function liftAt(node: Pt, pointer: Pt | null, radius: number): number {
  if (!pointer) return 0;
  const d = Math.hypot(node[0] - pointer[0], node[1] - pointer[1]) / radius;
  if (d >= 1) return 0;
  const k = 1 - d;
  return k * k * (3 - 2 * k);
}

const rnd = (i: number) => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

/**
 * Petit circuit : un chemin qui part de l'intersection la plus proche du pointeur et avance d'arête en arête
 * (toujours voisines, toujours dans le rayon), plus une branche. Déterministe pour un pointeur et une graine.
 */
export function circuit(pointer: Pt, cell: number, radius: number, seed: number): [Pt, Pt][] {
  const inside = (p: Pt) => Math.hypot(p[0] - pointer[0], p[1] - pointer[1]) <= radius;
  const start: Pt = [Math.round(pointer[0] / cell) * cell, Math.round(pointer[1] / cell) * cell];
  if (!inside(start)) return [];
  const key = (p: Pt) => `${p[0]},${p[1]}`;
  const dirs: Pt[] = [[cell, 0], [0, cell], [-cell, 0], [0, -cell]];
  const segs: [Pt, Pt][] = [];
  const used = new Set<string>([key(start)]);
  const walk = (from: Pt, steps: number, salt: number) => {
    let cur = from;
    for (let s = 0; s < steps; s++) {
      const base = Math.floor(rnd(seed * 31 + salt * 7 + s + start[0] * 0.13 + start[1] * 0.07) * 4);
      let next: Pt | null = null;
      for (let k = 0; k < 4 && !next; k++) {
        const d = dirs[(base + k) % 4];
        const p: Pt = [cur[0] + d[0], cur[1] + d[1]];
        if (inside(p) && !used.has(key(p))) next = p;
      }
      if (!next) return;
      used.add(key(next));
      segs.push([cur, next]);
      cur = next;
    }
  };
  walk(start, 5, 1);
  walk(start, 3, 2);
  return segs;
}
