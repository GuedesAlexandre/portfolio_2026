import { POSTERS } from './catalogue';
import { litForMood, MOODS, spotForMood } from './catalogueMood';

it('propose quatre envies menant à quatre films différents', () => {
  expect(MOODS.map((m) => m.label)).toEqual(['drôle', 'court', 'frisson', 'culte']);
  expect(new Set(MOODS.map((m) => m.film)).size).toBe(4);
  for (const m of MOODS) {
    expect(m.film).toBeGreaterThanOrEqual(0);
    expect(m.film).toBeLessThan(POSTERS);
    expect(m.reply.length).toBeGreaterThan(10);
  }
});

it('les films choisis restent dans les colonnes visibles même sur mobile (colonnes 1 à 4)', () => {
  for (const m of MOODS) {
    expect(m.film % 14).toBeGreaterThanOrEqual(1);
    expect(m.film % 14).toBeLessThanOrEqual(4);
  }
});

it('éteint tout sauf le film choisi', () => {
  const film = MOODS[0].film;
  expect(litForMood(film, film, 5)).toBe(1);
  expect(litForMood((film + 1) % POSTERS, film, 5)).toBe(0);
  expect(litForMood(3, film, 0)).toBe(1);
});

it('met le film en avant une fois le catalogue éteint', () => {
  expect(spotForMood(0)).toBe(0);
  expect(spotForMood(1)).toBe(0);
  expect(spotForMood(3)).toBe(1);
});
