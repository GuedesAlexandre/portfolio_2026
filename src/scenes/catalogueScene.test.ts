import { drawCatalogue } from './catalogueScene';

function fakeCtx() {
  const calls: string[] = [];
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(target, key: string) {
      if (key in target) return target[key];
      if (key === 'createRadialGradient') return () => ({ addColorStop() {} });
      return (...args: unknown[]) => {
        if (args.some((a) => typeof a === 'number' && !Number.isFinite(a))) throw new Error(`${key} : valeur invalide`);
        calls.push(key);
      };
    },
    set(target, key: string, v) { target[key] = v; return true; },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

it('dessine toute la boucle sans valeur invalide', () => {
  for (const t of [0, 2.5, 6, 8.5, 11, 25]) {
    const { ctx, calls } = fakeCtx();
    drawCatalogue(ctx, t, 1440, 900);
    expect(calls.filter((k) => k === 'fillRect').length).toBeGreaterThan(50);
  }
});

it('écrit « ce soir » sous le film choisi', () => {
  const { ctx, calls } = fakeCtx();
  drawCatalogue(ctx, 9, 1440, 900);
  expect(calls).toContain('fillText');
});

it('la replay garde exactement le même rendu (non-régression bande-annonce)', () => {
  const log: string[] = [];
  const r = (a: unknown) => (typeof a === 'number' ? Math.round(a * 100) / 100 : typeof a === 'string' ? a : typeof a);
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(_t, key: string) {
      if (key === 'createRadialGradient') return (...a: unknown[]) => { log.push(`grad(${a.map(r).join(',')})`); return { addColorStop: (o: number, col: string) => log.push(`stop(${o},${col})`) }; };
      return (...args: unknown[]) => { log.push(`${key}(${args.map(r).join(',')})`); };
    },
    set(_t, key: string, v) { log.push(`${key}=${r(v)}`); return true; },
  }) as unknown as CanvasRenderingContext2D;
  for (const [t, w, h] of [[1, 1440, 900], [5, 1440, 900], [8.2, 840, 900], [10, 390, 470], [11.5, 1000, 700]]) {
    log.length = 0;
    drawCatalogue(ctx, t, w, h);
    expect(log.join('\n')).toMatchSnapshot(`t=${t} ${w}x${h}`);
  }
});
