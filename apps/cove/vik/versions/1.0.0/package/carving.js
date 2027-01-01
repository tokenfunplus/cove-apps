import * as T from './three.js';

const { sin, cos, PI, abs } = Math;
const tau = PI * 2;
export const basalt = 0x263643,
  jade = 0x397074,
  verdigris = 0x326464,
  amber = 0xc88937,
  bright = 0xfade86;
const prism = new T.CylinderGeometry(0.7, 1, 1, 7, 1);
const band = new T.TorusGeometry(1, 0.03, 5, 64);
const bauble = new T.OctahedronGeometry(1);
const pale = new T.Color(0xffcb58).multiplyScalar(2.1);
export function ridge(b, path, r, tint) {
  for (let i = 1; i < path.length; i++) {
    const [x, y, z] = path[i - 1],
      dx = path[i][0] - x,
      dy = path[i][1] - y,
      dz = path[i][2] - z;
    const size = Array.isArray(r) ? r[i - 1] : r;
    b.at(x + dx / 2, y + dy / 2, z + dz / 2, -Math.atan2(dz, dx), () => {
      b.add(
        prism,
        0,
        0,
        0,
        size,
        Math.hypot(dx, dy, dz) + size * 0.22,
        size,
        tint,
        0,
        Math.atan2(dy, Math.hypot(dx, dz)) - PI / 2,
      );
    });
  }
}
export function braid(b, x, y, z, r, steps = 18) {
  b.add(band, x, y, z, r * 1.05, r * 1.05, r, amber);
  b.add(band, x, y, z, r * 0.78, r * 0.78, r, verdigris);
  for (const s of [-1, 1]) {
    const path = [];
    for (let i = 0; i <= steps * 6; i++) {
      const a = (i * tau) / (steps * 6),
        p = steps * a * 0.5,
        k = r * (0.914 + 0.086 * s * cos(p));
      path.push([x + k * sin(a), y + k * cos(a), z + r * (0.03 + 0.024 * s * sin(p))]);
      if (i % 6 === 3)
        b.add(bauble, x + 0.92 * r * sin(a), y + 0.92 * r * cos(a), z, 0.029 * r, 0.029 * r, 0.038 * r, pale);
    }
    ridge(b, path, 0.023 * r, s > 0 ? bright : amber);
  }
}
export function pendant(b, x, y, z, length, size, seed) {
  const n = Math.ceil(length / (size * 0.66));
  for (let i = 0; i < n; i++) {
    b.add(
      band,
      x,
      y - (length * i) / n,
      z,
      0.28 * size,
      0.49 * size,
      0.99 * size,
      i % 2 ? amber : bright,
      0,
      0,
      seed + 1.16 * i,
    );
  }
  b.add(bauble, x, y - length, z, 0.64 * size, 1.27 * size, 0.64 * size, amber);
  b.add(bauble, x, y - length, z + 0.24 * size, 0.48 * size, 1.05 * size, 0.53 * size, jade);
  b.add(bauble, x, y - length, z + 0.53 * size, 0.23 * size, 0.6 * size, 0.23 * size, pale);
}
