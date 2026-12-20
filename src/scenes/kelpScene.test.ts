import { drawKelp } from './kelpScene';

/** Contexte 2D factice : enregistre les appels et refuse toute coordonnée invalide. */
function fakeCtx() {
  const calls: string[] = [];
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(target, key: string) {
      if (key in target) return target[key];
      if (key === 'measureText') return () => ({ width: 100 });
      return (...args: unknown[]) => {
        if (args.some((a) => typeof a === 'number' && !Number.isFinite(a))) throw new Error(`${key} reçoit une valeur invalide`);
        calls.push(key);
      };
    },
    set(target, key: string, v) { target[key] = v; return true; },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

it('dessine toute la session sans valeur invalide', () => {
  for (const t of [0, 0.5, 3.1, 4.5, 8.5, 11, 15.5, 33]) {
    const { ctx, calls } = fakeCtx();
    drawKelp(ctx, t, 1440, 900);
    expect(calls.length).toBeGreaterThan(5);
  }
});

it('trace des alvéoles une fois les conteneurs créés', () => {
  const early = fakeCtx(); drawKelp(early.ctx, 0.1, 1440, 900);
  const later = fakeCtx(); drawKelp(later.ctx, 9, 1440, 900);
  const count = (c: string[]) => c.filter((k) => k === 'closePath').length;
  expect(count(later.calls)).toBeGreaterThan(count(early.calls));
});

/** Journal complet : appels avec arguments arrondis et affectations de style, pour verrouiller le rendu de la bande-annonce. */
function traceCtx() {
  const log: string[] = [];
  const r = (a: unknown) => (typeof a === 'number' ? Math.round(a * 100) / 100 : typeof a === 'string' ? a : typeof a);
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(_t, key: string) {
      if (key === 'measureText') return (s: string) => ({ width: s.length * 7 });
      return (...args: unknown[]) => { log.push(`${key}(${args.map(r).join(',')})`); };
    },
    set(_t, key: string, v) { log.push(`${key}=${r(v)}`); return true; },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, log };
}

it('la replay garde exactement le même rendu (non-régression bande-annonce)', () => {
  for (const [t, w, h] of [[2, 1440, 900], [4.5, 1440, 900], [9.3, 1440, 900], [12, 390, 560], [15, 1000, 700]]) {
    const { ctx, log } = traceCtx();
    drawKelp(ctx, t, w, h);
    expect(log.join('\n')).toMatchSnapshot(`t=${t} ${w}x${h}`);
  }
});
