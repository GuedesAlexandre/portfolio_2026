import { cardSrc, deal, evaluate, type Card } from './azathroRules';

const c = (rank: Card['rank'], suit: Card['suit'] = 'heart'): Card => ({ rank, suit });

it.each([
  [[c(10), c(11), c(12), c(13), c(14)], 'Straight Flush', 100, 8],
  [[c(9), c(9, 'spade'), c(9, 'club'), c(9, 'diamond'), c(2)], 'Four of a Kind', 60, 7],
  [[c(13), c(13, 'spade'), c(13, 'club'), c(14), c(14, 'spade')], 'Full House', 40, 4],
  [[c(2), c(5), c(9), c(11), c(13)], 'Flush', 35, 4],
  [[c(14, 'spade'), c(2), c(3), c(4), c(5)], 'Straight', 30, 4],
  [[c(7), c(7, 'spade'), c(7, 'club'), c(2), c(9, 'spade')], 'Three of a Kind', 30, 3],
  [[c(4), c(4, 'spade'), c(8), c(8, 'club')], 'Two Pair', 20, 2],
  [[c(12), c(12, 'spade')], 'Pair', 10, 2],
  [[c(3)], 'High Card', 5, 1],
] as [Card[], string, number, number][])('évalue %#', (cards, name, chips, mult) => {
  expect(evaluate(cards)).toEqual({ name, chips, mult });
});

it('quinte et couleur exigent cinq cartes', () => {
  expect(evaluate([c(2), c(3), c(4), c(5)]).name).toBe('High Card');
  expect(evaluate([c(2), c(6), c(9), c(11)]).name).toBe('High Card');
});

it('pas de quinte qui boucle par l’as au milieu (Q-K-A-2-3)', () => {
  expect(evaluate([c(12, 'spade'), c(13), c(14), c(2), c(3)]).name).toBe('High Card');
});

it('distribue 8 cartes distinctes, toujours les mêmes pour une graine', () => {
  const h = deal(1);
  expect(h).toHaveLength(8);
  expect(new Set(h.map((x) => `${x.rank}${x.suit}`)).size).toBe(8);
  expect(deal(1)).toEqual(h);
  expect(deal(2)).not.toEqual(h);
});

it('pointe vers l’image de la carte', () => {
  expect(cardSrc(c(14, 'spade'))).toBe('/azathro/cards/14_spade.webp');
});
