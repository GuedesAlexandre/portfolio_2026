/**
 * MovieRecom jouable : le visiteur choisit son envie, le catalogue s'éteint jusqu'au film du soir.
 * Les réponses sont écrites à l'avance (le vrai MovieRecom interroge un LLM local) : la scène le dit.
 */
import { rnd } from './catalogue';

export type Mood = { id: 'drole' | 'court' | 'frisson' | 'culte'; label: string; film: number; reply: string };

// Colonnes 1 à 4 : visibles dans la planche même sur un téléphone, grille à l'arrêt.
const at = (row: number, col: number) => row * 14 + col;
export const MOODS: Mood[] = [
  { id: 'drole', label: 'drôle', film: at(0, 2), reply: 'Une comédie qui assume d’être absurde : tu ris dès la première scène.' },
  { id: 'court', label: 'court', film: at(1, 4), reply: '1 h 24, générique compris. Couché avant minuit.' },
  { id: 'frisson', label: 'frisson', film: at(3, 1), reply: 'Huis clos, lumière éteinte : regarde-le à deux.' },
  { id: 'culte', label: 'culte', film: at(4, 3), reply: 'Tout le monde le cite. Ce soir, tu sauras pourquoi.' },
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Le catalogue s'éteint en cascade sur 1,6 s. */
const offAt = (i: number) => rnd(i + 5) * 1.6;

/** Luminosité de l'affiche i, `elapsed` secondes après le choix du film `film`. */
export function litForMood(i: number, film: number, elapsed: number): number {
  if (i === film) return 1;
  return 1 - clamp01((elapsed - offAt(i)) / 0.3);
}

/** Le film s'avance une fois le catalogue éteint. */
export const spotForMood = (elapsed: number) => clamp01((elapsed - 1.6) / 0.8);
