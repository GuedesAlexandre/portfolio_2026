// Après `vite build` : écrit le HTML de la page dans dist/index.html (lisible sans JavaScript par les
// moteurs et les aperçus de partage), ajoute les balises qui dépendent du domaine, robots.txt et sitemap.xml.
// Le domaine vient de SITE_URL (ou des variables de Netlify / Vercel), voir src/seo/seo.ts.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, loadEnv } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { renderApp, headTags, resolveSiteUrl, robotsTxt, sitemapXml } = await vite.ssrLoadModule('/src/seo/prerender.tsx');
  const site = resolveSiteUrl({ ...loadEnv('production', process.cwd(), ''), ...process.env });

  const file = 'dist/index.html';
  const html = readFileSync(file, 'utf8');
  for (const marker of ['<!--seo-head-->', '<!--app-html-->']) {
    if (!html.includes(marker)) throw new Error(`${marker} introuvable dans ${file}`);
  }
  // Les polices du premier écran, demandées avant le CSS : le texte ne saute pas quand elles arrivent.
  const fonts = ['instrument-serif-latin-400-normal', 'instrument-serif-latin-400-italic', 'hanken-grotesk-latin-400-normal', 'hanken-grotesk-latin-500-normal'].map((name) => {
    const found = readdirSync('dist/assets').find((a) => a.startsWith(`${name}-`) && a.endsWith('.woff2'));
    if (!found) throw new Error(`police ${name} introuvable dans dist/assets`);
    return `<link rel="preload" href="/assets/${found}" as="font" type="font/woff2" crossorigin />`;
  });
  writeFileSync(file, html.replace('<!--seo-head-->', () => [...fonts, headTags(site)].join('\n    ')).replace('<!--app-html-->', () => renderApp()));

  writeFileSync('dist/robots.txt', robotsTxt(site));
  if (site) {
    writeFileSync('dist/sitemap.xml', sitemapXml(site, new Date().toISOString().slice(0, 10)));
    console.log(`prerender : ${site}`);
  } else {
    console.warn('\x1b[33mprerender : SITE_URL absent, pas de canonical, og:url ni sitemap. Renseigne-le chez l’hébergeur (ex. SITE_URL=https://mon-domaine.fr).\x1b[0m');
  }
} finally {
  await vite.close();
}
