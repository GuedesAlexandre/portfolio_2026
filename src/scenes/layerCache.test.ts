import { layerCache } from './layerCache';

const target = { drawImage: vi.fn() } as unknown as CanvasRenderingContext2D;
beforeEach(() => { vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ setTransform() {} } as never); });
afterEach(() => vi.restoreAllMocks());

it('ne repeint pas quand le croquis et la scène alternent à chaque image', () => {
  const paint = vi.fn(), layer = layerCache();
  for (let i = 0; i < 10; i++) { layer(target, 'croquis', 800, 600, paint); layer(target, 'vivant', 800, 600, paint); }
  expect(paint).toHaveBeenCalledTimes(2);
});

it('repeint à une nouvelle taille, et peint à la densité de l’écran', () => {
  vi.stubGlobal('devicePixelRatio', 2);
  const paint = vi.fn(), layer = layerCache();
  layer(target, 'vivant', 800, 600, paint);
  layer(target, 'vivant', 400, 300, paint);
  expect(paint).toHaveBeenCalledTimes(2);
  const last = vi.mocked(target.drawImage).mock.lastCall![0] as HTMLCanvasElement;
  expect([last.width, last.height]).toEqual([800, 600]);
  vi.unstubAllGlobals();
});
