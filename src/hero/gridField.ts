/** La grille vivante de l'intro : des traits rouges se baladent seuls le long des lignes du papier. */
export type Pt = [number, number];
type Dir = [number, number];
export type Walker = { at: Pt; dir: Dir };
export type Bounds = { w: number; h: number };

/** Pas de la grille CSS du body (tokens). */
export const GRID = 72;
/** Chance de tourner à chaque intersection. */
const TURN = 0.3;

const DIRS: Dir[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const inside = (p: Pt, b: Bounds) => p[0] >= 0 && p[0] <= b.w && p[1] >= 0 && p[1] <= b.h;

/** Un trait naît sur une intersection au hasard de l'intro, dans une direction au hasard. */
export function spawnWalker(b: Bounds, rand: () => number): Walker {
  const cols = Math.floor(b.w / GRID), rows = Math.floor(b.h / GRID);
  return { at: [Math.floor(rand() * (cols + 1)) * GRID, Math.floor(rand() * (rows + 1)) * GRID], dir: DIRS[Math.floor(rand() * 4)] };
}

/** Une case plus loin : tout droit le plus souvent, parfois à angle droit, jamais en arrière, jamais hors de l'intro. */
export function stepWalker(w: Walker, b: Bounds, rand: () => number): Walker {
  const left: Dir = [w.dir[1], -w.dir[0]], right: Dir = [-w.dir[1], w.dir[0]];
  const turn = rand() < TURN;
  const side = rand() < 0.5 ? [left, right] : [right, left];
  const order: Dir[] = turn ? [...side, w.dir] : [w.dir, ...side];
  for (const d of order) {
    const at: Pt = [w.at[0] + d[0] * GRID, w.at[1] + d[1] * GRID];
    if (inside(at, b)) return { at, dir: d };
  }
  // Coin sans issue : seul cas où l'on repart en arrière.
  const back: Dir = [-w.dir[0], -w.dir[1]];
  return { at: [w.at[0] + back[0] * GRID, w.at[1] + back[1] * GRID], dir: back };
}

/**
 * Points de la traîne, de la tête vers l'arrière, coupés à `length` pixels le long du chemin parcouru :
 * le bout de la traîne glisse en continu au lieu de sauter d'une case à chaque intersection.
 */
export function trailBack(path: Pt[], head: Pt, length: number): Pt[] {
  const out: Pt[] = [head];
  let left = length, cur = head;
  for (let i = path.length - 1; i >= 0 && left > 0; i--) {
    const p = path[i];
    const d = Math.hypot(p[0] - cur[0], p[1] - cur[1]);
    if (d === 0) continue;
    if (d >= left) {
      const k = left / d;
      out.push([cur[0] + (p[0] - cur[0]) * k, cur[1] + (p[1] - cur[1]) * k]);
      return out;
    }
    out.push(p);
    left -= d;
    cur = p;
  }
  return out;
}
