/** Déserts médicaux jouable : le visiteur lance l'évolution ou remonte les générations. */
import { convergenceAt, GENERATIONS, RUN } from './geneticTimeline';

const RANDOM_START = 2000; // nb_hop de la config, comme la scène
/** Hôpitaux de la meilleure solution (public/genetique/data.json). */
export const BEST_HOSPITALS = 1299;

/**
 * Ce que la carte montre à la génération g : hôpitaux encore au hasard + hôpitaux de la meilleure solution
 * (mêmes arrondis que drawGenetic), et la convergence de la population en %.
 */
export function statsAt(g: number, best = BEST_HOSPITALS): { hospitals: number; convergence: number } {
  const conv = convergenceAt(g);
  return { hospitals: Math.round((1 - conv) * RANDOM_START) + Math.round(conv * best), convergence: Math.round(conv * 100) };
}

/** Génération atteinte `s` secondes après « lance l'évolution » (même rythme que la boucle). */
export const generationAfter = (s: number) => Math.floor(Math.min(1, Math.max(0, s) / RUN) * GENERATIONS);
