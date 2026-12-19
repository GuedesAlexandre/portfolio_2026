/**
 * Le fil rouge de la page : une seule ligne, à angles droits, qui relie toutes les planches de l'intro au contact.
 * Chaque ancre est une descente verticale (x, de top à bottom, en coordonnées de page) ; le fil continue tout droit
 * jusqu'au haut de l'ancre suivante, puis tourne vers elle. La dernière peut finir en soulignant (jusqu'à `underline`).
 */
export type Pt = [number, number];
export type Run = { x: number; top: number; bottom: number; underline?: number };

export function route(runs: Run[]): Pt[] {
  const pts: Pt[] = [];
  const push = (p: Pt) => {
    const last = pts[pts.length - 1];
    if (last && last[0] === p[0] && last[1] === p[1]) return;
    // Trois points alignés : celui du milieu ne sert à rien.
    const prev = pts[pts.length - 2];
    if (prev && last && ((prev[0] === last[0] && last[0] === p[0]) || (prev[1] === last[1] && last[1] === p[1]))) pts.pop();
    pts.push(p);
  };
  runs.forEach((r, i) => {
    if (i === 0) push([r.x, r.top]);
    else { push([pts[pts.length - 1][0], r.top]); push([r.x, r.top]); }
    push([r.x, r.bottom]);
    if (r.underline !== undefined && i === runs.length - 1) push([r.underline, r.bottom]);
  });
  return pts;
}

const segLen = (a: Pt, b: Pt) => Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);

export const totalLength = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + segLen(pts[i], p), 0);

/** Longueur tracée quand la plume est à la hauteur `penY` : le fil ne remonte jamais, il se dessine de haut en bas. */
export function drawnLength(pts: Pt[], penY: number): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (penY < a[1]) break;
    if (b[1] === a[1]) { len += segLen(a, b); continue; }
    len += Math.min(penY, b[1]) - a[1];
    if (penY < b[1]) break;
  }
  return len;
}

/** Point du fil à la distance `len` du départ (la tête de la plume). */
export function pointAt(pts: Pt[], len: number): Pt {
  if (!pts.length) return [0, 0];
  let rest = Math.max(0, len);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = segLen(a, b);
    if (rest <= l) { const t = l ? rest / l : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    rest -= l;
  }
  return pts[pts.length - 1];
}

/** La plume est aux 60 % de l'écran : ce qui passe cette ligne est tracé (la frise s'allume au même endroit). */
export const PEN = 0.6;
/** Sur la dernière demi-hauteur d'écran défilable, la plume glisse jusqu'au bas de l'écran : le fil peut finir. */
export function penAt(scrollY: number, viewport: number, maxScroll: number): number {
  const ramp = viewport * 0.5;
  const t = Math.min(1, Math.max(0, (scrollY - (maxScroll - ramp)) / ramp));
  return scrollY + viewport * (PEN + (1 - PEN) * t);
}
