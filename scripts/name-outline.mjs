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
// Contour calculé une fois par glyphe, à l'origine, puis décalé : opentype.js renvoie des NaN quand on retrace
// un glyphe déjà tracé (le second « e » disparaissait).
const atOrigin = new Map();
const outline = (g) => { if (!atOrigin.has(g)) atOrigin.set(g, g.getPath(0, 0, SIZE).commands.map((c) => ({ ...c }))); return atOrigin.get(g); };
const moved = (g, dx, dy) => outline(g).map((c) => {
  const m = { type: c.type };
  for (const k of ['x', 'y', 'x1', 'y1', 'x2', 'y2']) if (c[k] !== undefined) m[k] = c[k] + (k.startsWith('x') ? dx : dy);
  return m;
});
const pts = placed.flatMap(({ g, at }) => moved(g, at, 0)).filter((c) => c.x !== undefined);
const b = { x1: Math.min(...pts.map((c) => c.x)), y1: Math.min(...pts.map((c) => c.y)), x2: Math.max(...pts.map((c) => c.x)), y2: Math.max(...pts.map((c) => c.y)) };
const pad = 20;
const f = (v) => String(Math.round(v * 10) / 10);
const toD = (cmds) => cmds.map((c) => c.type === 'Z' ? 'Z'
  : c.type === 'Q' ? `Q${f(c.x1)} ${f(c.y1)} ${f(c.x)} ${f(c.y)}`
  : c.type === 'C' ? `C${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ${f(c.x)} ${f(c.y)}`
  : `${c.type}${f(c.x)} ${f(c.y)}`).join('');
const glyphs = placed.map(({ g, at }) => toD(moved(g, at - b.x1 + pad, -b.y1 + pad))).filter(Boolean);
const w = Math.ceil(b.x2 - b.x1 + pad * 2), h = Math.ceil(b.y2 - b.y1 + pad * 2);
writeFileSync('src/loader/nameOutline.ts', `// Généré par scripts/name-outline.mjs — contours de « Alexandre » en Instrument Serif.\nexport const NAME_OUTLINE = { width: ${w}, height: ${h}, glyphs: ${JSON.stringify(glyphs)} };\n`);
console.log(w, h, glyphs.length);
