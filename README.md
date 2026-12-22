# Portfolio d'Alexandre Guedes

[alexandreguedes.dev](https://www.alexandreguedes.dev) : une page React prérendue au build, sans dépendance d'animation.

## Commandes

Node 26.

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run check` | lint, types, tests unitaires, build |
| `npm run test:e2e` | tests en vrai navigateur, sur le build (`npx playwright install chromium` la première fois, ou `CHROMIUM_PATH=/usr/bin/chromium`) |

`SITE_URL` (dans `.env.production`) donne le domaine des balises canoniques et du sitemap.

## Où trouver quoi

- `src/story/` : tous les textes (projets, parcours, contact). C'est ici qu'on change le contenu.
- `src/sections/` : une section de la page par fichier ; son style est dans `src/styles/` sous le même nom.
- `src/scenes/` : les scènes des projets. Un fichier `*Scene.ts` dessine l'instant `t`, sans état ; `AnimatedCanvas` gère la boucle, la pause et la taille ; `SceneStage` fait passer du croquis à la scène au défilement.
- `src/thread/` : le fil rouge. Chaque section pose des ancres `[data-thread]`, le tracé les relie.
- `src/lib/motion.ts` : mouvement réduit et bouton pause. Toute nouvelle animation en boucle doit le respecter.
- `src/seo/` et `scripts/prerender.mjs` : HTML prérendu, données structurées, sitemap.

## Fichiers générés

- `public/genetique/data.json` : `node scripts/genetique-data.mjs <dépôt Projet_Multidisciplinaire_S2>`
- `src/loader/nameOutline.ts` : `node scripts/name-outline.mjs`
- `public/azathro/pix32.woff2` : `node scripts/pix32.mjs`
- `src/loader/signature.ts` : `node scripts/signature.mjs` ; sert à la bannière du profil GitHub (`scripts/github-profile.mjs`), pas au site.
- `public/cv-alexandre-guedes.pdf` : impression PDF de `cv/cv.html`
