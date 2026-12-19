// Récupère les 52 cartes du dépôt public d'Azathro et les écrit en webp sans perte dans public/azathro/cards/
// (<rang>_<couleur>.webp, rang 2 à 14). Usage : node scripts/azathro-cards.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = 'https://raw.githubusercontent.com/GuedesAlexandre/Azathro/HEAD/src/fr/uge/azathro/view/assets/cards';
const RANKS = { TWO: 2, THREE: 3, FOUR: 4, FIVE: 5, SIX: 6, SEVEN: 7, EIGHT: 8, NINE: 9, TEN: 10, JACK: 11, QUEEN: 12, KING: 13, ACE: 14 };
const SUITS = ['HEART', 'SPADE', 'CLUB', 'DIAMOND'];
const out = 'public/azathro/cards';
const tmp = mkdtempSync(join(tmpdir(), 'azathro-'));
mkdirSync(out, { recursive: true });
let total = 0;
try {
  for (const [name, rank] of Object.entries(RANKS)) for (const suit of SUITS) {
    const res = await fetch(`${BASE}/${name}_${suit}.png`);
    if (!res.ok) throw new Error(`${name}_${suit} : ${res.status}`);
    const png = join(tmp, `${name}_${suit}.png`);
    writeFileSync(png, Buffer.from(await res.arrayBuffer()));
    const webp = join(out, `${rank}_${suit.toLowerCase()}.webp`);
    execFileSync('magick', [png, '-define', 'webp:lossless=true', '-define', 'webp:method=6', webp]);
    total += statSync(webp).size;
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }
console.log(`52 cartes, ${Math.round(total / 1024)} Ko`);
