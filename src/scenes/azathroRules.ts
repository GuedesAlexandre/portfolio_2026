/** Azathro jouable : le barème exact du Dealer du jeu (jetons × multiplicateur), et une donne déterministe. */
export type Suit = 'heart' | 'spade' | 'club' | 'diamond';
export type Card = { rank: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14; suit: Suit };
export type Combo = { name: string; chips: number; mult: number };

const SUITS: Suit[] = ['heart', 'spade', 'club', 'diamond'];

/** COMBINATION_RULES de Dealer.java, du plus fort au plus faible : la première qui s'applique gagne. */
export function evaluate(cards: Card[]): Combo {
  const counts = new Map<number, number>();
  for (const c of cards) counts.set(c.rank, (counts.get(c.rank) ?? 0) + 1);
  const groups = [...counts.values()];
  const n = (k: number) => groups.filter((g) => g === k).length;
  const five = cards.length === 5;
  const flush = five && cards.every((c) => c.suit === cards[0].suit);
  const ranks = [...counts.keys()];
  const lo = Math.min(...ranks), hi = Math.max(...ranks);
  // Cinq rangs distincts consécutifs, ou la roue A-2-3-4-5 (l'as compte pour 1).
  const wheel = ranks.length === 5 && [14, 2, 3, 4, 5].every((r) => counts.has(r));
  const straight = five && ranks.length === 5 && (hi - lo === 4 || wheel);
  if (straight && flush) return { name: 'Straight Flush', chips: 100, mult: 8 };
  if (n(4) >= 1) return { name: 'Four of a Kind', chips: 60, mult: 7 };
  if (n(3) >= 1 && n(2) >= 1) return { name: 'Full House', chips: 40, mult: 4 };
  if (flush) return { name: 'Flush', chips: 35, mult: 4 };
  if (straight) return { name: 'Straight', chips: 30, mult: 4 };
  if (n(3) >= 1) return { name: 'Three of a Kind', chips: 30, mult: 3 };
  if (n(2) >= 2) return { name: 'Two Pair', chips: 20, mult: 2 };
  if (n(2) >= 1) return { name: 'Pair', chips: 10, mult: 2 };
  return { name: 'High Card', chips: 5, mult: 1 };
}

/** Générateur pseudo-aléatoire (mulberry32) : même graine, même donne, au build comme dans le navigateur. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Les n premières cartes d'un paquet de 52 mélangé (Fisher-Yates). */
export function deal(seed: number, n = 8): Card[] {
  const deck: Card[] = SUITS.flatMap((suit) => Array.from({ length: 13 }, (_, i) => ({ rank: (i + 2) as Card['rank'], suit })));
  const r = rng(seed);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, n);
}

export const cardSrc = (c: Card) => `/azathro/cards/${c.rank}_${c.suit}.webp`;

const RANK_NAMES: Record<number, string> = { 11: 'valet', 12: 'dame', 13: 'roi', 14: 'as' };
const SUIT_NAMES: Record<Suit, string> = { heart: 'cœur', spade: 'pique', club: 'trèfle', diamond: 'carreau' };
/** Nom lisible d'une carte, pour les lecteurs d'écran : « roi de cœur ». */
export const cardName = (c: Card) => `${RANK_NAMES[c.rank] ?? c.rank} de ${SUIT_NAMES[c.suit]}`;
