import { drawnLength, penAt, pointAt, route, totalLength } from './threadPath';

describe('route', () => {
  it('descend chaque ancre et tourne à angle droit en haut de la suivante', () => {
    expect(route([{ x: 100, top: 0, bottom: 200 }, { x: 300, top: 400, bottom: 600 }])).toEqual([
      [100, 0], [100, 400], [300, 400], [300, 600],
    ]);
  });

  it('finit par un soulignement quand la dernière ancre le demande', () => {
    expect(route([{ x: 10, top: 0, bottom: 100 }, { x: 10, top: 300, bottom: 300, underline: 250 }])).toEqual([
      [10, 0], [10, 300], [250, 300],
    ]);
  });

  it('ne garde pas de points en double quand deux ancres sont alignées', () => {
    expect(route([{ x: 10, top: 0, bottom: 100 }, { x: 10, top: 200, bottom: 300 }])).toEqual([[10, 0], [10, 300]]);
  });

  it('sans ancre, pas de fil', () => expect(route([])).toEqual([]));
});

describe('drawnLength', () => {
  const pts: [number, number][] = [[100, 0], [100, 400], [300, 400], [300, 600]];
  it('suit la plume : tout ce qui est au-dessus est tracé', () => {
    expect(drawnLength(pts, 200)).toBe(200);
    expect(drawnLength(pts, 400)).toBe(600); // le virage horizontal est tracé d'un coup en l'atteignant
    expect(drawnLength(pts, 500)).toBe(700);
  });
  it('rien avant le départ, tout après l’arrivée', () => {
    expect(drawnLength(pts, -50)).toBe(0);
    expect(drawnLength(pts, 9999)).toBe(totalLength(pts));
  });
});

describe('pointAt', () => {
  const pts: [number, number][] = [[100, 0], [100, 400], [300, 400]];
  it('donne la position de la tête du fil', () => {
    expect(pointAt(pts, 0)).toEqual([100, 0]);
    expect(pointAt(pts, 450)).toEqual([150, 400]);
    expect(pointAt(pts, 9999)).toEqual([300, 400]);
  });
});

describe('penAt', () => {
  it('suit les 60 % de l’écran pendant la lecture', () => {
    expect(penAt(1000, 900, 5000)).toBe(1000 + 540);
  });
  it('en bas de page, la plume descend jusqu’au bas de l’écran : le fil peut finir', () => {
    expect(penAt(5000, 900, 5000)).toBe(5000 + 900);
  });
  it('glisse sans à-coup sur la fin', () => {
    const mid = penAt(5000 - 180, 900, 5000);
    expect(mid).toBeGreaterThan(5000 - 180 + 540);
    expect(mid).toBeLessThan(5000 - 180 + 900);
  });
});
