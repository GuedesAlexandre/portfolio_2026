import { isPaused, onPauseChange, setPaused } from './motion';

afterEach(() => { setPaused(false); localStorage.clear(); });

it('fige et relance les animations, prévient les canvas et marque la page pour le CSS', () => {
  const seen = vi.fn();
  const off = onPauseChange(seen);
  setPaused(true);
  expect(isPaused()).toBe(true);
  expect(document.documentElement).toHaveAttribute('data-paused');
  setPaused(false);
  expect(document.documentElement).not.toHaveAttribute('data-paused');
  expect(seen).toHaveBeenCalledTimes(2);
  off();
  setPaused(true);
  expect(seen).toHaveBeenCalledTimes(2);
});
