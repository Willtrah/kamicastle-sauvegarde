// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { EdenSakuraCanvas } from './EdenSakuraCanvas';

class Preference extends EventTarget { matches = true; }
const preference = new Preference();
const fillRect = vi.fn();
const frames = new Map<number, FrameRequestCallback>();
let sequence = 0;
beforeEach(() => {
  frames.clear(); sequence = 0; fillRect.mockClear(); preference.matches = true;
  vi.stubGlobal('matchMedia', () => preference);
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { frames.set(++sequence, fn); return sequence; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  const gradient = { addColorStop: vi.fn() };
  const ctx = new Proxy({ fillRect }, {
    get(target, key) {
      if (key === 'fillRect') return target.fillRect;
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      return () => {};
    },
  }) as unknown as CanvasRenderingContext2D;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('garde un sanctuaire visible et statique en mouvement réduit, y compris après resize', () => {
  render(<EdenSakuraCanvas active dark/>);
  expect(fillRect).toHaveBeenCalled(); expect(frames.size).toBe(0);
  const appels = fillRect.mock.calls.length;
  act(() => { window.dispatchEvent(new Event('resize')); });
  expect(fillRect.mock.calls.length).toBeGreaterThan(appels);
  expect(frames.size).toBe(0);
});
it('suspend le rendu masqué et réagit au changement de préférence sans boucle doublée', () => {
  preference.matches = false;
  render(<EdenSakuraCanvas active/>);
  expect(frames.size).toBe(1);
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(frames.size).toBe(0);
  const appels = fillRect.mock.calls.length;
  act(() => { window.dispatchEvent(new Event('resize')); });
  expect(fillRect).toHaveBeenCalledTimes(appels);
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(frames.size).toBe(1);
  preference.matches = true;
  act(() => { preference.dispatchEvent(new Event('change')); });
  expect(frames.size).toBe(0);
});
