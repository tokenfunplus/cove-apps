export { hide, locks, metal, iris } from './traveler-paint.js';
export const ink = 0x11162a,
  bronze = 0x9d562d,
  gold = 0xf7ae39,
  cream = 0xffefa0,
  ivory = 0xfff3db,
  glow = 6,
  sides = [-1, 1];
// The kit uses Y-up rings with separate X and Z radii. Pinched tips keep
// tessellated outlines closed without zero length bones or coplanar faces.
export function jewel(k, c, x, y, z, w, h, d = w, n = 6) {
  k.loft(
    c,
    [
      [y - h, 0.002, 0.002, z, x],
      [y - h * 0.1, w, d, z, x],
      [y + h, 0.002, 0.002, z, x],
    ],
    n,
  );
}
export function arc(k, c, x, y, z, w, h, r, n = 24) {
  const path = [];
  for (let i = 0; i <= n; i++) {
    const a = (i * Math.PI * 2) / n;
    path.push([x + w * Math.cos(a), y + h * Math.sin(a), z]);
  }
  k.cord(c, path, r, 6, n);
}
export function spike(k, c, start, end, r, tip = 0.003) {
  k.cord(c, [start, end], (t) => r * (1 - t) + tip * t, 7, 2);
}
export function facets(k, s, outline, peak, tint, edge = gold) {
  const boundary = outline.map(([x, y, z]) => [s * x, y, z, edge]);
  const middle = outline.map((v) => [
    s * (v[0] * 0.84 + peak[0] * 0.16),
    v[1] * 0.84 + peak[1] * 0.16,
    v[2] * 0.84 + peak[2] * 0.16,
    tint,
  ]);
  const core = [s * peak[0], peak[1], peak[2], tint];
  for (let j = 0; j < outline.length; j++) {
    const i = (j + 1) % outline.length;
    const rows = [
      [boundary[j], boundary[i]],
      [middle[j], middle[i]],
      [core, core],
    ];
    k.sheet(1, 2, (_, __, col, row) => rows[row][col], s < 0);
  }
}
