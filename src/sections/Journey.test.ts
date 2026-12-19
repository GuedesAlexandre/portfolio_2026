import { traceAt } from './Journey';

it('le trait n’a pas commencé tant que la frise est sous les 60 % de l’écran', () => {
  expect(traceAt({ top: 800, height: 600 }, 1000)).toBe(0);
});
it('le trait est à mi-frise quand le milieu de la frise passe aux 60 %', () => {
  expect(traceAt({ top: 300, height: 600 }, 1000)).toBe(0.5);
});
it('le trait est complet une fois la frise passée', () => {
  expect(traceAt({ top: -400, height: 600 }, 1000)).toBe(1);
});
it('frise sans hauteur (rendu sans mise en page) : rien', () => {
  expect(traceAt({ top: 0, height: 0 }, 1000)).toBe(0);
});
