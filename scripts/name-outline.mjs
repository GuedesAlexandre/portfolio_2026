// Génère les contours de « Alexandre » en Instrument Serif (entrée du site) (exécuté une fois, résultat versionné).
// opentype.js est publié en CommonJS : l'export par défaut existe à l'exécution, oxlint ne le voit pas.
// oxlint-disable-next-line import/default
import opentype from 'opentype.js';
import { readFileSync, writeFileSync } from 'node:fs';
const buf = readFileSync('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff');
// oxlint-disable-next-line import/no-named-as-default-member
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
// Placement glyphe par glyphe : le moteur de mise en forme d'opentype.js ne gère pas le ccmp de cette police.
const SIZE = 200, scale = SIZE / font.unitsPerEm;
const chars = [...'Alexandre'].map((ch) => font.charToGlyph(ch));
let x = 0;
const placed = chars.map((g, i) => {
  const at = x;
  x += g.advanceWidth * scale + (chars[i + 1] ? font.getKerningValue(g, chars[i + 1]) * scale : 0);
  return { g, at };
});
const paths0 = placed.map(({ g, at }) => g.getPath(at, 0, SIZE));
const boxes = paths0.map((p) => p.getBoundingBox());
const b = { x1: Math.min(...boxes.map((q) => q.x1)), y1: Math.min(...boxes.map((q) => q.y1)), x2: Math.max(...boxes.map((q) => q.x2)), y2: Math.max(...boxes.map((q) => q.y2)) };
const pad = 20;
const glyphs = placed.map(({ g, at }) => g.getPath(at - b.x1 + pad, -b.y1 + pad, SIZE).toPathData(1)).filter(Boolean);
const w = Math.ceil(b.x2 - b.x1 + pad * 2), h = Math.ceil(b.y2 - b.y1 + pad * 2);
writeFileSync('src/loader/nameOutline.ts', `// Généré par scripts/name-outline.mjs — contours de « Alexandre » en Instrument Serif.\nexport const NAME_OUTLINE = { width: ${w}, height: ${h}, glyphs: ${JSON.stringify(glyphs)} };\n`);
console.log(w, h, glyphs.length);
