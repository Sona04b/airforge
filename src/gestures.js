const dist = (a, b) => Math.hypot(((a.x - b.x) * 4) / 3, a.y - b.y);

// Landmarks: 0 wrist, 4 thumb tip, 8 index tip, 9 middle knuckle.
export function pinchRatio(hand) {
  return dist(hand[4], hand[8]) / dist(hand[0], hand[9]);
}

export class GestureController {
  pinched = [];
  previous = null;

  update(hands) {
    // Sort left to right so each hand keeps its slot.
    const sorted = [...hands].sort((a, b) => a[0].x - b[0].x);
    const active = [];
    this.pinched = sorted.map((hand, i) => {
      const on = pinchRatio(hand) < (this.pinched[i] ? 0.45 : 0.3);
      if (on) {
        active.push({
          x: 1 - (hand[4].x + hand[8].x) / 2,
          y: (hand[4].y + hand[8].y) / 2
        });
      }
      return on;
    });

    const out = { dx: 0, dy: 0, zoom: 1 };
    const before = this.previous;
    if (before && before.length === active.length) {
      if (active.length === 1) {
        out.dx = active[0].x - before[0].x;
        out.dy = active[0].y - before[0].y;
      } else if (active.length === 2) {
        const was = dist(before[0], before[1]);
        if (was > 0.05) out.zoom = dist(active[0], active[1]) / was;
      }
    }
    this.previous = active;
    return out;
  }
}