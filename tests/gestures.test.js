import { describe, it, expect } from 'vitest';
import { GestureController } from '../src/gestures.js';

function hand(x, pinching) {
  const h = Array.from({ length: 21 }, () => ({ x, y: 0.5 }));
  h[0] = { x, y: 0.8 };
  h[9] = { x, y: 0.6 };
  h[4] = { x: pinching ? x : x - 0.15, y: 0.5 };
  return h;
}

describe('GestureController', () => {
  it('rotates when one pinching hand moves', () => {
    const g = new GestureController();
    g.update([hand(0.5, true)]);
    expect(g.update([hand(0.4, true)]).dx).toBeCloseTo(0.1);
  });

  it('ignores an open hand', () => {
    const g = new GestureController();
    g.update([hand(0.5, false)]);
    expect(g.update([hand(0.4, false)]).dx).toBe(0);
  });

  it('zooms in when two pinches move apart', () => {
    const g = new GestureController();
    g.update([hand(0.4, true), hand(0.6, true)]);
    expect(g.update([hand(0.3, true), hand(0.7, true)]).zoom).toBeCloseTo(2);
  });
});