import type { CataloguePalette } from './catalogueScene';
import type { GeneticPalette } from './geneticScene';
import type { KelpPalette } from './kelpScene';

/** Les mêmes scènes, au crayon : papier, traits d'encre, pas de rouge (le rouge, c'est le trait qui les rend vivantes). */
export const KELP_SKETCH: KelpPalette = {
  ink: '#4a463f', accent: '#4a463f', dim: '#9d968b', cell: '#f3efe7', bg: '#f3efe7',
  grid: 'rgba(22,21,19,0.05)', kelp: '#d9d3c7', lbUp: '#4a463f',
};

export const CATALOGUE_SKETCH: CataloguePalette = {
  bg: '#f3efe7', ink: '#4a463f', tones: ['#ebe6dc', '#e6e0d5'], accents: ['#a59e93', '#bdb6aa'], credits: 'rgba(22,21,19,0.3)',
};

export const GENETIC_SKETCH: GeneticPalette = {
  ink: '#4a463f', accent: '#4a463f', dim: '#9d968b', bg: '#f3efe7',
  outline: 'rgba(22,21,19,0.28)', land: 'rgba(22,21,19,0)', commune: 'rgba(22,21,19,0.12)',
};
