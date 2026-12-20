/** Le trait de l'entrée : il part du bord gauche et suit les lignes de la grille, à angles droits, jusqu'au nom. */
export type Pt = [number, number];

const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/**
 * Route à angles droits de largeur × hauteur, sur une grille de pas `cell`, qui finit exactement sur `end`
 * (le début du premier glyphe). Tous les points sauf le dernier sont sur une ligne de la grille.
 * Entre 5 et 9 segments ; même graine, même route.
 */
export function gridRoute(width: number, height: number, cell: number, end: Pt, seed = 1): Pt[] {
  const r = (k: number) => rnd(seed * 97 + k);
  const snap = (v: number, max: number) => Math.min(Math.floor(max / cell) * cell, Math.max(0, Math.round(v / cell) * cell));
  const gy = snap(end[1], height);
  const turns = 3 + 2 * Math.floor(r(1) * 2); // 3 ou 5 virages libres (le dernier est horizontal), puis 3 d'approche
  let cur: Pt = [0, snap(r(2) * height, height)];
  const pts: Pt[] = [cur];
  for (let i = 0; i < turns; i++) {
    // Chaque virage avance vers la cible, avec un écart qui donne au trait une allure de circuit.
    const k = (i + 1) / (turns + 1);
    if (i % 2 === 0) {
      let x = snap(cur[0] + (end[0] - cur[0]) * k * 1.4 + (r(10 + i) - 0.5) * cell * 4, width);
      if (x === cur[0]) x = snap(x + cell, width);
      cur = [x, cur[1]];
    } else {
      let y = snap(cur[1] + (gy - cur[1]) * k + (r(20 + i) - 0.5) * height * 0.8, height);
      if (y === cur[1]) y = snap(y + (y + cell > height ? -cell : cell), height);
      cur = [cur[0], y];
    }
    pts.push(cur);
  }
  // Approche : on rejoint la ligne du nom, on glisse jusqu'à sa verticale, puis on descend sur le point exact.
  pts.push(cur = [cur[0], gy]);
  pts.push(cur = [end[0], gy]);
  pts.push([end[0], end[1]]);
  // Pas de segment de longueur nulle.
  return pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
}
