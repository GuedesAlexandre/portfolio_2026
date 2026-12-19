# Portfolio « le labo » Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Faire du portfolio une expérience : entrée par un trait qui construit le nom, grille vivante dans l'intro, projets qui passent du croquis à l'objet puis se manipulent, sans aucun manuscrit.

**Architecture:** Logique pure et testée dans des modules `.ts` à côté de chaque scène (état de jeu, barèmes, tracés), composants React minces qui branchent pointeur/clavier et rendent sur le canvas existant. Les fonctions de dessin actuelles (`drawKelp`, `drawCatalogue`, `drawGenetic`) gardent leur signature : la bande-annonce les importe. La version « croquis » réutilise ces fonctions avec une palette au trait.

**Tech Stack:** React 19, Vite, TypeScript, canvas 2D, Vitest + Testing Library, opentype.js (build), oxlint.

**Spec:** `docs/superpowers/specs/2026-12-19-portfolio-experience-design.md`

## Global Constraints

- Palette : papier `#f3efe7`, encre `#161513`, rouge `#cf2a25`, gris `#716b62` ; polices Instrument Serif + Hanken Grotesk. Aucune nouvelle couleur de marque ni police.
- Aucun manuscrit sur le site : plus aucune règle CSS du site n'utilise `var(--hand)`, `main.tsx` n'importe plus `@fontsource/homemade-apple`. `src/loader/signature.ts`, `src/particles/field.ts` et la dépendance `@fontsource/homemade-apple` **restent** (importés par `trailer/`).
- Signatures inchangées : `drawKelp(c, t, w, h, pal?)`, `drawCatalogue(c, t, w, h, pal?)`, `drawGenetic(c, t, w, h, d, opts?)`, les palettes `KELP_LIGHT`, `CATALOGUE_LIGHT`, `GENETIC_LIGHT` et leurs types.
- Même structure : intro, manifeste, projets (Kelp, MovieRecom, Azathro, Déserts médicaux), parcours, contact ; une seule page.
- Premier rendu identique au build et au navigateur (test `src/seo/prerender.test.tsx`) : tout tirage aléatoire du premier rendu est déterministe.
- Toute interaction marche au clavier et au tactile, a un libellé accessible ; `prefers-reduced-motion` → état final statique, aucune boucle.
- Le texte de chaque projet reste lisible sans toucher aux scènes ; rien ne tourne hors écran (IntersectionObserver, comme `AnimatedCanvas`).
- Reprise de la boucle animée après `IDLE_RESUME_MS = 8000` ms sans interaction.
- Copy en français, minuscules pour les invites (« tire un câble », « choisis ton envie », « joue jusqu'à 5 cartes », « lance l'évolution »).
- `npm run check` passe à la fin de chaque tâche.

## Review Focus

- Visiteur au clavier seul : chaque scène jouable atteignable par Tab, actionnable par Entrée/Espace/flèches, focus visible → tests clavier dans les tâches 5 à 8.
- Tactile : glisser un câble Kelp sur mobile ne doit pas faire défiler la page (`touch-action: none` sur la scène en mode jeu seulement) → test du gestionnaire pointeur dans la tâche 5.
- Mouvement réduit : pas de trait d'entrée, scènes figées en état « objet », interactions toujours disponibles sans animation → tests dans les tâches 2 et 4.
- Redimensionnement en pleine partie (rotation du téléphone) : l'état de jeu survit, seules les positions sont recalculées → test de `nodeAt` à deux tailles dans la tâche 5.
- Hydratation : la main Azathro et l'état initial des scènes sont identiques au build → test de donne déterministe dans la tâche 7, test prérendu existant.

---

### Task 1: Retirer le manuscrit

**Files:**
- Modify: `src/main.tsx` (retirer l'import Homemade Apple), `src/styles/tokens.css` (retirer `--hand`), `src/styles/v3.css` (`.logo`, `.margin-note`, `.contact-sign`, notes du loader), `src/styles/menu.css` (`.menu-close`, `.menu-note`, `.menu-here`, `.menu-sub-note`), `src/ui/Menu.tsx`, `src/sections/Hero.tsx`, `src/sections/Journey.tsx`, `src/sections/Projects.tsx`
- Test: `src/review.test.tsx`, `src/App.test.tsx`

**Interfaces:**
- Produces: classe `.tag` (étiquette rouge Hanken Grotesk 13px, `letter-spacing: .04em`, préfixe « ↳ ») utilisée par les tâches 4 et 9 ; le logo reste `<a class="logo">a.</a>` en Instrument Serif italique.

- [ ] **Step 1: Tests qui échouent**

```tsx
it('n’utilise plus la police manuscrite sur le site', () => {
  const css = ['src/styles/v3.css', 'src/styles/menu.css', 'src/styles/tokens.css'].map((f) => readFileSync(f, 'utf8')).join('\n');
  expect(css).not.toMatch(/--hand|Homemade Apple/);
  expect(readFileSync('src/main.tsx', 'utf8')).not.toMatch(/homemade-apple/);
});
it('affiche la note de projet en étiquette', () => {
  render(<App />);
  expect(within(document.getElementById('kelp')!).getByText(/zéro ligne de YAML/)).toHaveClass('tag');
});
it('ne garde aucune note de marge', () => {
  const { container } = render(<App />);
  expect(container.querySelector('.margin-note')).toBeNull();
});
```

- [ ] **Step 2: Lancer** `npx vitest run src/review.test.tsx src/App.test.tsx` → FAIL.
- [ ] **Step 3: Implémenter.** Notes de projet → `<p className="tag">↳ {p.note}</p>` ; supprimer la note du hero (« 4 projets plus bas ») ; « ingénieur, 2028 » devient `<p className="tag journey-tag">↳ ingénieur, 2028</p>` ; menu : `.menu-close` en Hanken Grotesk 14px, `.menu-note`/`.menu-here`/`.menu-sub-note` en Instrument Serif italique rouge sans rotation. La signature du contact est retirée ici (remplacée en tâche 9) ; celle du loader en tâche 2.
- [ ] **Step 4: Lancer** `npm run check` → PASS.
- [ ] **Step 5: Commit** `refactor: retire le manuscrit du site`

### Task 2: Entrée « le trait construit le nom »

**Files:**
- Create: `scripts/name-outline.mjs`, `src/loader/nameOutline.ts` (généré, versionné), `src/loader/gridRoute.ts`, `src/loader/gridRoute.test.ts`
- Modify: `src/loader/Loader.tsx`, `src/loader/Loader.test.tsx`, `src/styles/v3.css` (section Loader), `package.json` (script `outline`)
- Delete: `src/loader/thread.ts`, `src/loader/thread.test.ts` (n'est plus utilisé ; vérifier avec grep que `trailer/` ne l'importe pas)

**Interfaces:**
- Produces: `NAME_OUTLINE: { width: number; height: number; glyphs: string[] }` (contours de « Alexandre » en Instrument Serif 400, taille 200, même format que `SIGNATURE`) ; `gridRoute(width: number, height: number, cell: number, end: Pt, seed?: number): Pt[]` ; `Loader` garde ses props (`whenReady`, `onDone`, `minMs`, `maxMs`) et `STORY_MS`.

- [ ] **Step 1: Générer les contours.** `scripts/name-outline.mjs` reprend `scripts/signature.mjs` avec `node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff` ; `npm run outline` écrit `src/loader/nameOutline.ts`. Vérifier : 9 glyphes non vides.
- [ ] **Step 2: Tests de la route**

```ts
it('ne suit que les lignes de la grille', () => {
  const r = gridRoute(1200, 300, 40, [600, 150], 1);
  for (let i = 1; i < r.length; i++) expect(r[i][0] === r[i - 1][0] || r[i][1] === r[i - 1][1]).toBe(true);
  for (const [x, y] of r.slice(0, -1)) expect(x % 40 === 0 || y % 40 === 0).toBe(true);
});
it('part d’un bord et finit sur le point demandé', () => {
  const r = gridRoute(1200, 300, 40, [600, 150], 1);
  const [x0, y0] = r[0];
  expect(x0 === 0 || y0 === 0 || x0 === 1200 || y0 === 300).toBe(true);
  expect(r.at(-1)).toEqual([600, 150]);
});
it('est déterministe pour une graine', () => { expect(gridRoute(800, 300, 40, [400, 100], 7)).toEqual(gridRoute(800, 300, 40, [400, 100], 7)); });
```

- [ ] **Step 3: Lancer** `npx vitest run src/loader/gridRoute.test.ts` → FAIL.
- [ ] **Step 4: Implémenter `gridRoute`** : 5 à 8 segments à angle droit, sur des multiples de `cell`, qui s'approchent du point d'arrivée ; le dernier segment rejoint `end` (début du premier glyphe).
- [ ] **Step 5: Réécrire `Loader`.** Histoire (secondes) : route tracée 0,2 → 1,2 (`stroke-dashoffset`, trait rouge 2px), contours des glyphes tracés en rouge en cascade 1,2 → 2,0 (0,09 s d'écart), remplissage encre 2,0 → 2,4, le trait s'efface ; `STORY_MS ≈ 2600`. Garder : bouton « passer », clic pour passer, version courte si déjà vu (`sessionStorage`) ou mouvement réduit (nom posé, fondu 0,7 s), `maxMs = 4000`. Supprimer les notes « un truc complexe / … rendu simple ».
- [ ] **Step 6: Tests du loader**

```tsx
it('appelle onDone après l’histoire', async () => { /* comme le test existant, avec STORY_MS */ });
it('version courte quand le mouvement est réduit : pas de route tracée', () => {
  mockReducedMotion(true);
  const { container } = render(<Loader whenReady={Promise.resolve()} onDone={() => {}} />);
  expect(container.querySelector('.route')).toBeNull();
  expect(container.querySelectorAll('.name-glyph')).toHaveLength(NAME_OUTLINE.glyphs.length);
});
```

- [ ] **Step 7: Lancer** `npm run check` → PASS ; vérifier en navigateur (captures 0 s, 1 s, 2 s, 3 s).
- [ ] **Step 8: Commit** `feat(loader): un trait parcourt la grille et construit le nom`

### Task 3: Intro, la grille vivante

**Files:**
- Create: `src/hero/gridField.ts`, `src/hero/gridField.test.ts`, `src/hero/HeroGrid.tsx`
- Modify: `src/App.tsx` (retirer `ParticleStage`, son chargement et la promesse 3D du loader ; garder la classe `no-3d` et `show3d` pour le manifeste), `src/sections/Hero.tsx`, `src/seo/prerender.test.tsx` (retirer le mock), `src/styles/v3.css`
- Delete: `src/particles/ParticleStage.tsx` (garder `field.ts` et son test) ; retirer `three`, `@react-three/fiber`, `@types/three` de `package.json` si plus rien ne les importe (grep `src/` et `trailer/`)

**Interfaces:**
- Produces: `GRID = 72` (pas de la grille CSS du body) ; `liftAt(node: Pt, pointer: Pt | null, radius: number): number` (0..1) ; `circuit(pointer: Pt, cell: number, radius: number, seed: number): [Pt, Pt][]` (segments entre intersections voisines dans le rayon).

- [ ] **Step 1: Tests**

```ts
it('soulève les nœuds proches du pointeur seulement', () => {
  expect(liftAt([0, 0], [0, 0], 200)).toBe(1);
  expect(liftAt([300, 0], [0, 0], 200)).toBe(0);
  expect(liftAt([100, 0], [0, 0], 200)).toBeGreaterThan(0);
  expect(liftAt([0, 0], null, 200)).toBe(0);
});
it('trace un circuit entre intersections voisines dans le rayon', () => {
  const segs = circuit([360, 360], 72, 200, 3);
  expect(segs.length).toBeGreaterThan(2);
  for (const [a, b] of segs) {
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBe(72);
    for (const p of [a, b]) expect(p[0] % 72 + p[1] % 72).toBe(0);
  }
});
```

- [ ] **Step 2: Lancer** → FAIL. **Step 3: Implémenter** les deux fonctions. **Step 4: Lancer** → PASS.
- [ ] **Step 5: `HeroGrid`** : canvas fixe derrière le hero (`aria-hidden`), calé sur la grille du body (`background-position` identique), dessine les intersections soulevées (point encre 2px qui grossit) et les segments rouges du circuit, avec un fondu de ~600 ms après le passage. Ne rend qu'au mouvement du pointeur ou au toucher, et seulement tant que le hero est à l'écran ; rien si mouvement réduit. Prérendu : le canvas est vide, aucun écart d'hydratation.
- [ ] **Step 6: Lancer** `npm run check` → PASS ; capture navigateur avec pointeur simulé.
- [ ] **Step 7: Commit** `feat(hero): la grille du papier réagit au curseur`

### Task 4: Du croquis à l'objet (cadre commun des planches)

**Files:**
- Create: `src/scenes/reveal.ts`, `src/scenes/reveal.test.ts`, `src/scenes/SceneStage.tsx`, `src/scenes/sketchPalettes.ts`
- Modify: `src/scenes/AnimatedCanvas.tsx` (option `sweep`), `src/sections/Projects.tsx`, `src/styles/v3.css`

**Interfaces:**
- Produces:
  - `type Phase = 'sketch' | 'object' | 'play'`
  - `phaseAt(progress: number): Phase` (progress = `sectionProgress` de la planche : `< 0.22` croquis, `< 0.36` objet, sinon jeu ; une fois `play` atteint, on y reste : `lockPhase(prev, next)`)
  - `sweepAt(progress: number): number` (0..1, position du trait rouge entre 0.22 et 0.36)
  - `KELP_SKETCH: KelpPalette`, `CATALOGUE_SKETCH: CataloguePalette`, `GENETIC_SKETCH: GeneticPalette` (fonds papier, remplissages papier, traits encre, pas de rouge)
  - `<SceneStage phase prompt label onIdle>{children}</SceneStage>` : enveloppe la scène, affiche le trait rouge de balayage, l'invite (`prompt`) en phase `play`, gère `IDLE_RESUME_MS` (appelle `onIdle`), pose `touch-action: none` en phase `play`.
  - `AnimatedCanvas` accepte `sketch?: Draw` et `sweep?: number` : dessine `sketch` puis `draw` clippé à gauche de `sweep * w`, et la ligne rouge à `sweep * w`.

- [ ] **Step 1: Tests**

```ts
it('passe du croquis à l’objet puis au jeu', () => {
  expect(phaseAt(0.1)).toBe('sketch'); expect(phaseAt(0.3)).toBe('object'); expect(phaseAt(0.5)).toBe('play');
});
it('reste en jeu une fois atteint', () => { expect(lockPhase('play', 'sketch')).toBe('play'); });
it('balaye de 0 à 1 pendant la phase objet', () => { expect(sweepAt(0.22)).toBe(0); expect(sweepAt(0.36)).toBe(1); expect(sweepAt(0.29)).toBeCloseTo(0.5, 1); });
```

- [ ] **Step 2: Lancer** → FAIL. **Step 3: Implémenter `reveal.ts`.** **Step 4: Lancer** → PASS.
- [ ] **Step 5: Brancher** `SceneStage` dans `ProjectBlock` pour les quatre projets (la progression vient d'un `useSectionProgress` local par planche). Azathro (DOM) : la version croquis est la même scène avec `filter: grayscale(1) contrast(1.6) brightness(1.15)` sous un `clip-path: inset(0 0 0 X%)` piloté par `sweep`. Mouvement réduit : phase `play` directe, pas de balayage.
- [ ] **Step 6: Test composant** : en mouvement réduit, `SceneStage` rend l'invite immédiatement ; l'invite a `role="note"`.
- [ ] **Step 7: Lancer** `npm run check` → PASS ; captures d'une planche aux trois phases.
- [ ] **Step 8: Commit** `feat(projets): chaque planche passe du croquis à l'objet`

### Task 5: Kelp jouable (tirer des câbles)

**Files:**
- Create: `src/scenes/kelpPlay.ts`, `src/scenes/kelpPlay.test.ts`, `src/scenes/KelpPlay.tsx`
- Modify: `src/scenes/kelpScene.ts` (extraire le rendu d'un état), `src/scenes/KelpScene.tsx`

**Interfaces:**
- Consumes: `SceneStage`, `KELP_SKETCH` (tâche 4).
- Produces:
  - `type KelpState = { nodes: string[]; cables: [string, string][]; namespaces: { id: string; members: string[] }[]; log: KelpEvent[] }`
  - `initialPlay(): KelpState` (les 6 alvéoles posées, aucun câble, journal : `ClusterCreated` + 6 `ContainerCreated`)
  - `connect(s: KelpState, a: string, b: string): KelpState` (refuse `a === b`, doublon, ou le load balancer vers autre chose que nginx ; deux alvéoles hors namespace → `NamespaceCreated` `ns-<n>` ; une alvéole rejoint le namespace de l'autre → `ContainerAssignedToNamespace` ; `lb`↔`nginx` → `LoadBalancerCreated` puis `LoadBalancerStatusChanged · UP`)
  - `nodeAt(x: number, y: number, w: number, h: number): string | null` (même placement `fx/fy` + `snap` que la replay)
  - `renderKelp(c, w, h, view: KelpView, pal)` utilisé à la fois par `drawKelp` (vue calculée depuis `t`) et par le jeu ; `drawKelp` garde sa signature et son rendu.

- [ ] **Step 1: Tests**

```ts
it('crée un namespace en reliant deux conteneurs libres', () => {
  const s = connect(initialPlay(), 'api', 'postgres');
  expect(s.namespaces).toEqual([{ id: 'ns-1', members: ['api', 'postgres'] }]);
  expect(s.log.at(-1)).toMatchObject({ name: 'NamespaceCreated', detail: 'ns-1 · api ↔ postgres' });
});
it('rattache un conteneur au namespace existant', () => {
  const s = connect(connect(initialPlay(), 'api', 'postgres'), 'nginx', 'api');
  expect(s.namespaces[0].members).toContain('nginx');
  expect(s.log.at(-1)?.name).toBe('ContainerAssignedToNamespace');
});
it('refuse un câble vers soi-même ou en double', () => {
  const s = connect(initialPlay(), 'api', 'postgres');
  expect(connect(s, 'api', 'api')).toBe(s);
  expect(connect(s, 'postgres', 'api')).toBe(s);
});
it('met le load balancer UP quand il est relié à nginx', () => {
  expect(connect(initialPlay(), 'lb', 'nginx').log.slice(-2).map((e) => e.name)).toEqual(['LoadBalancerCreated', 'LoadBalancerStatusChanged']);
});
it('retrouve l’alvéole sous le pointeur, à deux tailles', () => {
  for (const [w, h] of [[1000, 700], [390, 560]]) expect(nodeAt(0.22 * w, 0.5 * h, w, h)).toBe('api');
});
it('drawKelp rend toujours la replay (non-régression bande-annonce)', () => { /* test existant kelpScene.test.ts inchangé */ });
```

- [ ] **Step 2: Lancer** → FAIL. **Step 3: Implémenter** `kelpPlay.ts` et extraire `renderKelp`. **Step 4: Lancer** `npx vitest run src/scenes` → PASS.
- [ ] **Step 5: `KelpPlay`** : en phase `play`, pointeur bas sur une alvéole → câble élastique suivant le pointeur → relâché sur une autre → `connect`. Clavier : les alvéoles sont des boutons invisibles superposés (`aria-label="alvéole api"`), Entrée sur une puis sur une autre relie ; Échap annule. Bouton « remettre à zéro ». Invite : « tire un câble entre deux alvéoles ».
- [ ] **Step 6: Test composant** clavier : focus « alvéole api », Entrée, focus « alvéole postgres », Entrée → le journal affiche `NamespaceCreated`.
- [ ] **Step 7: Lancer** `npm run check` → PASS ; capture navigateur après deux connexions.
- [ ] **Step 8: Commit** `feat(kelp): le visiteur tire ses propres câbles`

### Task 6: MovieRecom jouable (l'envie du soir)

**Files:**
- Create: `src/scenes/catalogueMood.ts`, `src/scenes/catalogueMood.test.ts`, `src/scenes/CataloguePlay.tsx`
- Modify: `src/scenes/catalogueScene.ts` (accepter une fonction d'allumage optionnelle sans changer la signature publique : `drawCatalogueWith(c, w, h, lit: (i) => number, spot: number, chosen: number, pal)` appelé par `drawCatalogue`)

**Interfaces:**
- Produces: `MOODS: { id: 'drole' | 'court' | 'frisson' | 'culte'; label: string; film: number; reply: string }[]` (4 humeurs, chaque `film` est un indice d'affiche distinct dans `[0, POSTERS)`, hors des colonnes 4 à 9 que couvre le texte) ; `litForMood(i: number, film: number, elapsed: number): number` (affiches éteintes en cascade sur 1,6 s, le film reste à 1) ; `spotForMood(elapsed: number): number`.
- Copy fixée : labels « drôle », « court », « frisson », « culte » ; mention sous les pastilles : « réponses écrites à l’avance : le vrai LLM tourne en local ».

- [ ] **Step 1: Tests**

```ts
it('propose quatre envies menant à quatre films différents', () => {
  expect(MOODS.map((m) => m.label)).toEqual(['drôle', 'court', 'frisson', 'culte']);
  expect(new Set(MOODS.map((m) => m.film)).size).toBe(4);
});
it('éteint tout sauf le film choisi', () => {
  expect(litForMood(MOODS[0].film, MOODS[0].film, 5)).toBe(1);
  expect(litForMood((MOODS[0].film + 1) % 70, MOODS[0].film, 5)).toBe(0);
  expect(litForMood(3, MOODS[0].film, 0)).toBe(1);
});
```

- [ ] **Step 2: Lancer** → FAIL. **Step 3: Implémenter.** **Step 4: Lancer** → PASS.
- [ ] **Step 5: `CataloguePlay`** : pastilles (`<button aria-pressed>`) en bas de scène ; au choix, le catalogue s'éteint vers le film, puis la réplique (`reply`, une phrase) s'affiche dans une bulle sobre à côté de l'affiche. Re-cliquer une autre envie relance. Invite : « choisis ton envie du soir ».
- [ ] **Step 6: Test composant** : clic sur « frisson » → `aria-pressed="true"` et la réplique de `frisson` est visible ; la mention « réponses écrites à l’avance » est présente.
- [ ] **Step 7: Lancer** `npm run check` → PASS. **Step 8: Commit** `feat(movierecom): le visiteur choisit son envie du soir`

### Task 7: Azathro jouable (une vraie main)

**Files:**
- Create: `src/scenes/azathroRules.ts`, `src/scenes/azathroRules.test.ts`, `scripts/azathro-cards.mjs`, `public/azathro/cards/*.webp`
- Modify: `src/scenes/AzathroScene.tsx`, `src/scenes/AzathroScene.test.tsx`, `src/styles/v3.css`

**Interfaces:**
- Produces: `type Card = { rank: 2|3|4|5|6|7|8|9|10|11|12|13|14; suit: 'heart'|'spade'|'club'|'diamond' }` ; `evaluate(cards: Card[]): { name: string; chips: number; mult: number }` ; `deal(seed: number, n = 8): Card[]` (paquet de 52 mélangé de façon déterministe) ; `cardSrc(c: Card): string` (`/azathro/cards/<rank>_<suit>.webp`).
- Barème exact (`Dealer.java`, premier qui s'applique) : Quinte flush 100 × 8, Carré 60 × 7, Full 40 × 4, Couleur 35 × 4, Quinte 30 × 4, Brelan 30 × 3, Double paire 20 × 2, Paire 10 × 2, Carte haute 5 × 1. Quinte et couleur exigent 5 cartes ; la roue A-2-3-4-5 est une quinte. Noms affichés en anglais comme dans le jeu : « Straight Flush », « Four of a Kind », « Full House », « Flush », « Straight », « Three of a Kind », « Two Pair », « Pair », « High Card ».

- [ ] **Step 1: Assets.** `scripts/azathro-cards.mjs` : télécharger les 52 PNG de cartes du dépôt public `GuedesAlexandre/Azathro` (chemins relevés via l'API GitHub), convertir en webp (`magick`), écrire `public/azathro/cards/`. Vérifier le poids total (< 400 Ko).
- [ ] **Step 2: Tests**

```ts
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
])('évalue %j', (cards, name, chips, mult) => { expect(evaluate(cards)).toEqual({ name, chips, mult }); });
it('distribue 8 cartes distinctes, toujours les mêmes pour une graine', () => {
  const h = deal(1); expect(h).toHaveLength(8);
  expect(new Set(h.map((x) => `${x.rank}${x.suit}`)).size).toBe(8);
  expect(deal(1)).toEqual(h);
});
```

- [ ] **Step 3: Lancer** → FAIL. **Step 4: Implémenter `azathroRules.ts`.** **Step 5: Lancer** → PASS.
- [ ] **Step 6: Scène jouable** : en phase `play`, la main de 8 (`deal(1)` au premier rendu pour l'hydratation, puis graine aléatoire à « redistribuer ») ; cartes = `<button aria-pressed>` (5 max, une 6e est refusée) ; « jouer » affiche le nom, `chips × mult` puis le total, les yeux du Cthulhu s'allument (classe existante `.az-eye`). Invite : « joue jusqu'à 5 cartes ». Hors phase `play`, la scène actuelle (Full House 40 × 4) reste.
- [ ] **Step 7: Test composant** : sélectionner deux rois puis « jouer » → texte « Pair » et « 10 × 2 » ; une 6e sélection laisse 5 cartes pressées.
- [ ] **Step 8: Lancer** `npm run check` → PASS. **Step 9: Commit** `feat(azathro): le visiteur joue une main avec le vrai barème`

### Task 8: Déserts médicaux jouable (lancer l'évolution)

**Files:**
- Create: `src/scenes/geneticPlay.ts`, `src/scenes/geneticPlay.test.ts`
- Modify: `src/scenes/geneticTimeline.ts` (exporter `RUN`), `src/scenes/GeneticScene.tsx`

**Interfaces:**
- Consumes: `GENERATIONS`, `RUN`, `convergenceAt`, `drawGenetic`.
- Produces: `timeForGeneration(g: number): number` (`g / GENERATIONS * RUN`, borné, pour piloter `drawGenetic`) ; `statsAt(g: number, d: GeneticData): { hospitals: number; coverage: number }` (hôpitaux : de 2 000 au départ jusqu'à `d.hospitals.length` = 1 299 à la fin, suivant `convergenceAt` ; couverture en % arrondi, croissante, 100 à la fin).

- [ ] **Step 1: Tests**

```ts
it('cale la génération sur la ligne de temps de la scène', () => {
  expect(timeForGeneration(0)).toBe(0); expect(timeForGeneration(1000)).toBe(RUN); expect(timeForGeneration(5000)).toBe(RUN);
});
it('converge vers la meilleure solution', () => {
  const d = { hospitals: new Array(1299) } as GeneticData;
  expect(statsAt(0, d).hospitals).toBe(2000);
  expect(statsAt(1000, d)).toEqual({ hospitals: 1299, coverage: 100 });
  expect(statsAt(300, d).coverage).toBeLessThan(statsAt(600, d).coverage);
});
```

- [ ] **Step 2: Lancer** → FAIL. **Step 3: Implémenter.** **Step 4: Lancer** → PASS.
- [ ] **Step 5: Contrôles** en phase `play` : bouton « lance l'évolution » (fait avancer `g` de 0 à 1 000 en `RUN` secondes) et réglette `<input type="range" min=0 max=1000 aria-label="génération">` pour remonter ; compteur « génération N · H hôpitaux · C % couverts ». La boucle automatique s'arrête dès que le visiteur agit (reprise via `onIdle`).
- [ ] **Step 6: Test composant** : déplacer la réglette à 1000 → texte « 1 299 hôpitaux ».
- [ ] **Step 7: Lancer** `npm run check` → PASS. **Step 8: Commit** `feat(deserts): le visiteur lance et remonte l'évolution`

### Task 9: Le fil jusqu'au bout (parcours et contact)

**Files:**
- Modify: `src/sections/Journey.tsx`, `src/sections/Contact.tsx`, `src/styles/v3.css`
- Test: `src/review.test.tsx`

**Interfaces:**
- Consumes: `useInView` existant ; `sectionProgress` / `stickyProgress` de `src/story/sectionMath.ts`.

- [ ] **Step 1: Tests**

```tsx
it('la frise expose l’avancement du trait', () => {
  render(<App />);
  expect(document.querySelector('.timeline')).toHaveStyle({ '--trace': '0' });
});
it('le contact finit sur un trait, sans signature', () => {
  render(<App />);
  const c = document.getElementById('contact')!;
  expect(c.querySelector('.contact-sign')).toBeNull();
  expect(c.querySelector('.contact-line')).not.toBeNull();
});
```

- [ ] **Step 2: Lancer** → FAIL.
- [ ] **Step 3: Implémenter.** Parcours : la ligne verticale de la frise est un trait rouge dont la hauteur suit la progression du scroll (`--trace` 0..1 sur `.timeline`) ; chaque étape s'allume (`.is-lit`) quand le trait l'atteint. Contact : un SVG `.contact-line` sous l'adresse, un trait rouge qui souligne l'e-mail puis se termine en point final, tracé quand le pied de page entre à l'écran. Mouvement réduit : traits complets d'emblée.
- [ ] **Step 4: Lancer** `npm run check` → PASS. **Step 5: Commit** `feat: le trait rouge relie parcours et contact`

### Task 10: Finition et vérification

**Files:** selon les retouches ; aucun nouveau module.

- [ ] **Step 1:** `npm run check` → PASS.
- [ ] **Step 2:** Captures navigateur (1440×900 et 390×844) : entrée à 0 / 1 / 2 / 3 s, hero avec pointeur, chaque planche aux phases croquis / objet / jeu, une partie jouée par projet, parcours, contact. Corriger chevauchements et débordements.
- [ ] **Step 3:** Mouvement réduit (émulé) : aucune boucle, toutes les interactions disponibles.
- [ ] **Step 4:** Parcours au clavier seul de bout en bout : tous les contrôles atteignables, focus visible.
- [ ] **Step 5:** `npx tsc -p trailer` → PASS (la bande-annonce compile toujours).
- [ ] **Step 6: Commit** `chore: finition du labo`
