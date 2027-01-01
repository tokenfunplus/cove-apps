import * as T from './three.js';
import { skeleton } from './ribcage.js';
import { sections } from './sections.js';

// Sweep slightly fluted cross-sections along the shared centrelines,
// transporting the frame across bends to avoid twisting the grain.
export function remains() {
  const { surface, finish } = sections();
  const axis = new T.Vector3(),
    u = new T.Vector3(),
    v = new T.Vector3();
  let phase = 0;
  for (const { points, tone } of skeleton()) {
    const count = points.length;
    const sides = count > 22 ? 19 : 12;
    phase += 4.67;
    surface(count + 1, sides, (a, b) => {
      const k = Math.round(a * (count + 1)) - 1;
      const index = Math.min(count - 1, Math.max(0, k));
      const [x, y, z, r] = points[index];
      if (!b) {
        const prev = points[Math.max(0, index - 1)],
          next = points[Math.min(count - 1, index + 1)];
        axis.set(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]).normalize();
        if (k < 1) u.set(0, 0, 1);
        if (Math.abs(axis.dot(u)) > 0.98) u.set(1, 0, 0);
        v.crossVectors(axis, u).normalize();
        u.crossVectors(v, axis).normalize();
      }
      const end = k < 0 ? -1 : k === count ? 1 : 0;
      const angle = b * Math.PI * 2;
      const groove = 0.039 * Math.sin(angle * 5 + phase + a * 3.47) + 0.028 * Math.sin(angle * 8 - a * 2.3);
      const spread = r * (1 + groove) * (end ? 0.012 : 1),
        cap = r * end * 0.21;
      const i = spread * Math.cos(angle),
        j = spread * Math.sin(angle);
      return [
        x + i * u.x + j * v.x + cap * axis.x,
        y + i * u.y + j * v.y + cap * axis.y,
        z + i * u.z + j * v.z + cap * axis.z,
        tone * (0.93 + groove * 1.8 + 0.046 * Math.sin(a * 13 + phase)),
      ];
    });
  }
  return finish();
}
