import { NAME_OUTLINE } from './nameOutline';

it('contient les 9 lettres d’Alexandre', () => { expect(NAME_OUTLINE.glyphs).toHaveLength(9); });

it('aucun contour n’a de coordonnée invalide (sinon la lettre disparaît)', () => {
  NAME_OUTLINE.glyphs.forEach((d, i) => expect(d, `lettre ${i + 1}`).not.toMatch(/NaN|Infinity|undefined/));
});

it('les deux « e » ont la même forme, décalée', () => {
  const nums = (d: string) => d.match(/-?\d+(\.\d+)?/g)!.length;
  expect(nums(NAME_OUTLINE.glyphs[8])).toBe(nums(NAME_OUTLINE.glyphs[2]));
});
