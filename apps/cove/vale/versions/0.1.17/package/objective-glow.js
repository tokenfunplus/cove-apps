import * as T from './three.js';

let bloom;
const colors = new Map();
export function glow(color) {
  if (!bloom) {
    const size = 48,
      pixels = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const x = (((i % size) + 0.5) / size) * 2 - 1,
        y = ((Math.floor(i / size) + 0.5) / size) * 2 - 1;
      const k = 1 - Math.min(1, Math.hypot(x, y));
      pixels.set([255, 255, 255, Math.round(255 * k * k * k)], 4 * i);
    }
    bloom = new T.DataTexture(pixels, size, size);
    bloom.magFilter = T.LinearFilter;
    bloom.needsUpdate = true;
  }
  if (!colors.has(color))
    colors.set(
      color,
      new T.SpriteMaterial({ map: bloom, color, blending: T.AdditiveBlending, depthWrite: false }),
    );
  return colors.get(color);
}
