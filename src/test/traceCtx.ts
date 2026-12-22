import { createHash } from 'node:crypto';

/**
 * Contexte 2D factice qui note chaque appel et chaque style. `digest()` résume le dessin en une ligne : le nombre
 * d'opérations et une empreinte, pour repérer un changement de rendu sans versionner des milliers de lignes.
 */
export function traceCtx() {
  const log: string[] = [];
  const r = (a: unknown) => (typeof a === 'number' ? Math.round(a * 100) / 100 : typeof a === 'string' ? a : typeof a);
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(_t, key: string) {
      if (key === 'measureText') return (s: string) => ({ width: s.length * 7 });
      return (...args: unknown[]) => {
        log.push(`${key}(${args.map(r).join(',')})`);
        if (key === 'createRadialGradient') return { addColorStop: (o: number, col: string) => log.push(`stop(${o},${col})`) };
      };
    },
    set(_t, key: string, v) { log.push(`${key}=${r(v)}`); return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, digest: () => `${log.length} opérations, ${createHash('sha256').update(log.join('\n')).digest('hex').slice(0, 16)}` };
}
