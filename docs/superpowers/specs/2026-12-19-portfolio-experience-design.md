# Portfolio « le labo » : design

Date : 2026-12-19 · Statut : à valider

## Intention

Transformer le portfolio existant en une **expérience** dont le visiteur (recruteur, pair) retient deux choses :
**la passion d'Alexandre pour l'ingénierie logicielle** et **sa créativité**. Le visiteur ne doit pas seulement
lire qu'il construit des choses : il doit pouvoir **les manipuler**.

Référence d'esprit : sarahli.ca (fantaisie, ton personnel, on joue avec la page). On n'en reprend **ni la structure,
ni la mise en page, ni les codes visuels** (pas de police pixel, pas d'art ASCII, pas de pages séparées).

## Objectifs

1. Chaque projet devient **manipulable** : le visiteur agit sur une version jouable de la scène (piste C, « le labo »).
2. Un **fil conducteur** relie le site : un trait continu, géométrique, qui construit l'entrée puis fait passer chaque
   projet **du croquis (l'idée) à l'objet (la scène vivante)** (transitions de la piste B).
3. **Retirer tout le manuscrit** (police Homemade Apple) et **réinventer l'entrée**, qui reposait sur la signature.
4. Affiner l'ensemble (rythme, finition) sans changer la structure.

## Non-objectifs

- Pas de personnage, pas de portrait d'Alexandre (dessiné ou photo) : essayés et rejetés.
- Pas de nouvelle structure : mêmes sections, même ordre (intro, manifeste, projets, parcours, contact), une seule page.
- Pas de nouvelle palette ni de nouvelle police : papier `#f3efe7`, encre `#161513`, rouge `#cf2a25`,
  Instrument Serif + Hanken Grotesk. Homemade Apple disparaît.
- Pas de backend : aucune interaction n'appelle un vrai service (le LLM de MovieRecom est simulé, et dit qu'il l'est).

## Anti-objectifs (échec même si « ça marche »)

- Des gadgets qui **cachent le contenu** : le texte de chaque projet reste lisible sans jamais toucher à la scène.
- Une copie de Sarah Li, ou l'effet « terminal de hacker » générique.
- Un site lourd : pas de saccade sur un portable moyen ni sur mobile ; rien ne tourne hors écran.
- Une interaction qu'on ne comprend pas en 2 secondes.

## Contraintes

- Stack existante : React 19 + Vite, canvas 2D, prérendu au build (`scripts/prerender.mjs`) : le premier rendu doit
  rester identique côté build et navigateur (hydratation sans écart, test `src/seo/prerender.test.tsx`).
- La **bande-annonce** (`trailer/`) réutilise `src/particles/field.ts`, `drawKelp`, `drawGenetic` et leurs palettes :
  ces fonctions et leurs signatures restent compatibles.
- Accessibilité : toute interaction est faisable au clavier, a un libellé ; `prefers-reduced-motion` donne un état
  final statique ; le contenu est complet sans JavaScript (prérendu).
- `npm run check` (lint, typecheck, tests, build) passe.

## Approches envisagées

- **A. Le site se construit** (démarrage façon build, sections en plan filaire puis rendues) : très « ingénieur »,
  mais effet terminal déjà vu, et peu de créativité visible.
- **B. Le personnage guide** (un petit Alexandre dessiné qui réagit dans chaque section) : choisi puis rejeté après
  esquisses ; le personnage ne plaisait pas.
- **C. Le labo : tout se manipule**, avec l'entrée et les transitions de B'(« de l'idée à l'objet ») :
  **retenu**. Il prouve l'ingénierie (le visiteur touche ce qui a été construit) et la créativité (le passage du
  croquis à l'objet, les interactions inventées pour chaque projet), et s'appuie sur les scènes qui existent déjà.

## Le design

### 1. Entrée (remplace le loader « pelote → signature »)

- Page papier quadrillée vide. **Un trait rouge unique** part d'un coin, suit les lignes de la grille (angles droits,
  rythme rapide puis ralenti), puis **trace le contour de « Alexandre » en Instrument Serif** ; le contour se remplit
  d'encre et le trait s'efface. Durée cible : ~2,2 s, jamais bloquante au-delà de 4 s (comme le loader actuel :
  `minMs`/`maxMs`).
- Les contours des lettres sont extraits au build depuis la police (comme `scripts/signature.mjs` le fait déjà
  pour Homemade Apple, avec opentype.js) et stockés en chemins SVG.
- Déjà vu dans la session ou mouvement réduit : le nom est déjà posé, pas d'animation (comportement actuel conservé).

### 2. Intro (hero)

- Garde la composition actuelle : rôle, grand « Alexandre », phrase d'accroche, lien vers les projets.
- Le nuage de particules qui forme le « a. » manuscrit disparaît (il dépend de Homemade Apple). À sa place,
  **la grille du papier devient vivante** : autour du curseur, les intersections de la grille se soulèvent légèrement
  et se relient en petits segments rouges (comme un circuit qu'on trace), qui retombent après son passage. Au tactile :
  au toucher. Discret : la grille réagit, elle ne bouge pas seule.
- Le logo « a. » passe en Instrument Serif italique.

### 3. Manifeste

- Inchangé dans le principe (les mots s'allument au scroll). Finition seulement.

### 4. Projets : du croquis à l'objet, puis à toi de jouer

Chaque planche suit le même rythme, en trois temps, piloté par le scroll :

1. **Croquis** : quand la planche entre à l'écran, la scène apparaît en **dessin au trait** (contours encre fins sur le
   papier, sans couleur ni mouvement) : l'idée.
2. **Objet** : le trait rouge du fil conducteur traverse la scène et, sur son passage, le croquis devient la scène
   vivante actuelle (couleurs, animation). Transition ~0,8 s.
3. **À toi** : une invite courte apparaît dans la scène (ex. « tire un câble ») et la scène devient manipulable.
   La boucle animée actuelle s'interrompt dès que le visiteur agit, et reprend après ~8 s d'inactivité.

Interactions par projet :

- **Kelp** : le visiteur **tire un câble** d'une alvéole à une autre (glisser, ou clavier : choisir une alvéole puis une
  autre). À la connexion, le namespace se forme et une ligne s'ajoute au journal d'événements, comme dans la vraie
  appli. Bouton « remettre à zéro ».
- **MovieRecom** : le visiteur choisit **son envie du soir** parmi 4 ou 5 pastilles (ex. « drôle », « court »,
  « frisson », « culte »). Le catalogue s'éteint tuile par tuile jusqu'au film retenu, avec une réplique courte
  façon conseil du LLM. Mention visible : « réponses écrites à l'avance, le vrai LLM tourne en local ».
- **Azathro** : une **main de 8 cartes** est distribuée ; le visiteur en sélectionne jusqu'à 5 et joue. La combinaison
  et son score (jetons × multiplicateur) s'affichent avec les **vraies valeurs du Dealer d'Azathro**
  (`Dealer.java`, `COMBINATION_RULES`) : quinte flush 100 × 8, carré 60 × 7, full 40 × 4, couleur 35 × 4,
  quinte 30 × 4, brelan 30 × 3, double paire 20 × 2, paire 10 × 2, carte haute 5 × 1 ; l'as compte en bas pour la
  roue A-2-3-4-5. Le Cthulhu réagit (yeux). Bouton « redistribuer ». Les images des 52 cartes viennent des assets du
  dépôt Azathro (le site n'en a que 5 aujourd'hui) ; à optimiser (webp ou sprite) pour le poids.
- **Déserts médicaux** : un bouton **« lancer l'évolution »** démarre l'algorithme génétique sur la carte ; une
  réglette permet de **remonter les générations** (0 → 1 000) et de voir les hôpitaux se placer ; compteur
  d'hôpitaux et part de la population couverte. S'appuie sur la ligne de temps existante (`generationAt`, etc.).

### 5. Parcours

- La frise verticale existante est **tracée par le même trait rouge** au scroll ; chaque étape s'allume quand le trait
  l'atteint. La note manuscrite « ingénieur, 2028 » devient une étiquette en Hanken Grotesk.

### 6. Contact

- « dis bonjour » inchangé. La signature manuscrite est remplacée par **la fin du fil** : le trait rouge revient,
  souligne l'adresse e-mail et s'arrête sur un point final.

### 7. Retrait du manuscrit (inventaire)

Logo, notes de marge (intro, projets, parcours), signature du loader, signature du contact, éléments du menu
(`src/styles/menu.css`). Les notes de projet (`note` dans `src/story/projects.ts`) deviennent une petite étiquette
rouge en Hanken Grotesk (ex. « ↳ zéro ligne de YAML »). La police Homemade Apple est retirée du bundle.

## Laissé au builder

- Le tracé exact du trait d'entrée sur la grille, les courbes d'accélération, les durées fines.
- Le style précis des « croquis » de chaque scène (épaisseurs, niveau de détail), tant qu'ils restent au trait.
- La forme exacte de l'effet de grille du hero (portée, nombre de segments).
- Le texte des répliques MovieRecom et le choix des films (cohérents avec la scène actuelle).
- Le découpage du code (un module d'interaction par scène, à côté des fonctions de dessin existantes).

## Choix faits par Claude (à vérifier à la lecture)

- Le nuage de particules du hero est retiré (il formait le « a. » manuscrit) et remplacé par la grille vivante.
- Le logo « a. » passe en Instrument Serif italique.
- Les notes de projet deviennent des étiquettes rouges en Hanken Grotesk plutôt que d'être supprimées.
- La boucle animée de chaque scène reprend après ~8 s sans interaction.
- MovieRecom affiche explicitement que ses répliques sont écrites à l'avance.

## Questions ouvertes

- Aucune bloquante.
