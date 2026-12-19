import { useState, type CSSProperties } from 'react';
import { cardName, cardSrc, deal, evaluate, type Card, type Combo } from './azathroRules';
import { useReveal } from './SceneStage';

/** Fond du projet Azathro, fait avec les vrais assets du jeu : le Cthulhu en pixel art et une main de cartes. */
export const HAND = {
  cards: ['king_heart', 'king_spade', 'king_club', 'ace_spade', 'ace_heart'],
  // Valeurs réelles du Dealer d'Azathro : Full House = 40 jetons × 4.
  combo: { name: 'Full House', chips: 40, mult: 4 },
};
const MAX = 5;
/** Première donne : la même au build et dans le navigateur (hydratation), et trois paires à jouer. */
const FIRST_SEED = 1;

function Score({ combo, total }: { combo: Combo; total?: number }) {
  return (
    <>
      <span className="az-combo">{combo.name}</span>
      <span className="az-chips">{combo.chips}</span>
      <span className="az-x">×</span>
      <span className="az-mult">{combo.mult}</span>
      {total !== undefined && <span className="az-total">= {total}</span>}
    </>
  );
}

/** Avant la phase de jeu : la main qui se joue toute seule, en boucle. */
function Demo() {
  return (
    <>
      <div className="az-hand" aria-hidden="true">
        {HAND.cards.map((c, i) => (
          <img key={c} className="az-card" src={`/azathro/${c}.png`} alt="" loading="lazy" decoding="async" style={{ '--i': i } as CSSProperties} />
        ))}
      </div>
      <p className="az-score" aria-hidden="true"><Score combo={HAND.combo} /></p>
    </>
  );
}

/** Phase de jeu : 8 cartes, jusqu'à 5 choisies, jouées avec le barème exact du jeu. */
function Table() {
  const { active, touch } = useReveal();
  const [seed, setSeed] = useState(FIRST_SEED);
  const [hand, setHand] = useState<Card[]>(() => deal(FIRST_SEED));
  const [picked, setPicked] = useState<number[]>([]);
  const [played, setPlayed] = useState<Combo | null>(null);

  const toggle = (i: number) => {
    touch();
    setPlayed(null);
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : p.length < MAX ? [...p, i] : p));
  };
  const play = () => { touch(); setPlayed(evaluate(picked.map((i) => hand[i]))); };
  const redeal = () => {
    touch();
    const next = seed + 1 + Math.floor(Math.random() * 1e6);
    setSeed(next); setHand(deal(next)); setPicked([]); setPlayed(null);
  };
  const full = picked.length >= MAX;
  const n = hand.length;
  return (
    <>
      <div className={`az-table${played ? ' is-played' : ''}${active ? ' is-active' : ''}`} role="group" aria-label="ta main">
        {hand.map((c, i) => {
          const on = picked.includes(i);
          return (
            <button
              key={`${seed}-${i}`} type="button" className={`az-pick${on ? ' is-on' : ''}`} aria-pressed={on} aria-label={cardName(c)}
              aria-disabled={!on && full ? true : undefined} onClick={() => toggle(i)} style={{ '--i': i, '--n': n } as CSSProperties}
            >
              <img src={cardSrc(c)} alt="" decoding="async" />
            </button>
          );
        })}
      </div>
      <div className="az-actions">
        <button type="button" className="scene-btn az-play" disabled={!picked.length} onClick={play}>jouer</button>
        <button type="button" className="scene-btn" onClick={redeal}>redistribuer</button>
      </div>
      {played && <p className="az-score is-shown" aria-hidden="true"><Score combo={played} total={played.chips * played.mult} /></p>}
      <p className="sr-only" role="status">{played ? `${played.name} · ${played.chips} × ${played.mult} = ${played.chips * played.mult}` : ''}</p>
    </>
  );
}

export function AzathroScene() {
  const { phase } = useReveal();
  const play = phase === 'play';
  return (
    <div className={`az${play ? ' is-play' : ''}`}>
      <div className="az-frame" aria-hidden="true">
        <img className="az-bg" src="/azathro/background.webp" alt="" loading="lazy" decoding="async" />
        <span className="az-eye" style={{ left: '41.9%' }} />
        <span className="az-eye" style={{ left: '50.5%' }} />
      </div>
      {play ? <Table /> : <Demo />}
    </div>
  );
}
