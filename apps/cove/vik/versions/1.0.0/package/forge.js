import * as T from './three.js';

// The grip and last cutting edge match the hand socket and reach of the
// original sword. Build both faces so facets flash as the weapon rolls.
const cache = new Map();
export const glows = { briar: 0x87ff4c, rime: 0x65baff, cinder: 0xff521d };
export function forgeShape(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const positions = [],
    colors = [];
  const bright = 0xfff4bb,
    gold = 0xffbf50,
    brass = 0xa34e18,
    ink = 0x172038;
  const glow = glows[kind],
    tint = new T.Color();
  const axe = kind === 'cinder',
    ice = kind === 'rime';
  const deep = ice ? 0x233b8e : axe ? 0x6d1321 : 0x0d513f;
  function face(c, ...corners) {
    tint.set(c);
    for (let i = 2; i < corners.length; i++)
      for (const p of [corners[0], corners[i - 1], corners[i]]) {
        positions.push(...p);
        colors.push(tint.r, tint.g, tint.b);
      }
  }
  function band(y, h, r, R, c) {
    const p = (i, t) => [
      Math.cos((i * Math.PI) / 5) * (t ? R : r),
      y + t * h,
      Math.sin((i * Math.PI) / 5) * (t ? R : r),
    ];
    for (let i = 0; i < 10; i++)
      face(i === 2 && c === gold ? bright : c, p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1));
  }
  band(-0.23, 0.07, 0.002, 0.052, gold);
  band(-0.16, 0.32, 0.029, 0.027, ink);
  for (let i = 0; i < 10; i++) band(-0.145 + i * 0.028, 0.016, 0.031, 0.032, deep);
  band(-0.17, 0.019, 0.049, 0.037, gold);
  band(-0.151, 0.016, 0.034, 0.034, glow);
  band(0.107, 0.038, 0.032, 0.043, gold);
  if (axe) {
    band(0.13, 1.16, 0.042, 0.037, ink);
    for (let j = 0; j < 10; j++) band(0.156 + 0.086 * j, 0.058, 0.043, 0.043, j % 3 ? 0x68342a : brass);
    for (let j of [0.16, 0.35, 0.68, 0.91, 1.04, 1.15, 1.27]) band(j, 0.03, 0.05, 0.051, gold);
    band(1.3, 0.19, 0.067, 0.002, glow);
  }
  for (const side of [-1, 1]) {
    // x, height, ridge half-width, ridge depth; build a bevel to each edge.
    function ridge(rows, light, dark, edge) {
      for (const s of [-1, 1]) {
        const at = ([x, y, w, z], a) => [x + w * s * a, y, z * side * (1 - a * 0.88)];
        for (let i = 1; i < rows.length; i++) {
          const a = rows[i - 1],
            b = rows[i];
          face(s * side > 0 ? light : dark, at(a, 0), at(a, 0.76), at(b, 0.76), at(b, 0));
          face(edge, at(a, 0.76), at(a, 1), at(b, 1), at(b, 0.76));
        }
      }
    }
    function jewel(x, y, z, w, h, c) {
      const p = [x, y, z * side];
      face(c, [x - w, y, z * side], [x, y + h, z * side], [x + w, y, z * side], [x, y - h, z * side]);
      face(
        0xfff8db,
        [x - w * 0.57, y, z * side],
        [x, y + h * 0.63, z * side + 0.001 * side],
        [x, y, z * side + 0.002 * side],
      );
    }
    if (axe) {
      // Broad crescent edge, hooked beard and a short poll.
      for (const s of [-1, 1]) {
        const w = s === 1 ? 1 : 0.68;
        const cuts = [
          [0.24, 0.818],
          [0.361, 0.947],
          [0.425, 1.144],
          [0.404, 1.346],
          [0.337, 1.467],
        ];
        const p = ([x, y], d) => [
          x * s * w * d,
          1.163 + (y - 1.163) * (0.48 + 0.52 * d) * w,
          side * (0.085 - 0.076 * d),
        ];
        for (let i = 1; i < cuts.length; i++) {
          const a = cuts[i - 1],
            b = cuts[i];
          for (const [u, v, c] of [
            [0, 0.46, ink],
            [0.46, 0.53, gold],
            [0.53, 0.73, i % 2 ? 0x632335 : 0x45283d],
            [0.73, 0.85, 0xc63219],
            [0.85, 0.948, glow],
            [0.948, 1, 0xffda69],
          ])
            face(c, p(a, u), p(a, v), p(b, v), p(b, u));
        }
        for (let j = 0; j < 3; j++)
          jewel(0.257 * w * s, 1.16 + (j - 1) * 0.129 * w, 0.055, 0.017, 0.042, glow);
      }
      jewel(0, 1.16, 0.088, 0.113, 0.19, gold);
      jewel(0, 1.16, 0.09, 0.079, 0.149, ink);
      jewel(0, 1.16, 0.092, 0.052, 0.108, glow);
    } else if (ice) {
      ridge(
        [
          [0, 0.154, 0.058, 0.022],
          [0, 0.34, 0.15, 0.044],
          [0, 0.427, 0.117, 0.049],
          [0, 1.09, 0.108, 0.041],
          [0, 1.18, 0.129, 0.035],
          [0, 1.51, 0.001, 0.001],
        ],
        0x6bdfff,
        0x3372e1,
        0xdfffff,
      );
      for (const s of [-1, 1]) {
        ridge(
          [
            [s * 0.045, 0.119, 0.042, 0.027],
            [s * 0.167, 0.18, 0.069, 0.032],
            [s * 0.233, 0.377, 0.002, 0.001],
          ],
          0x65dafa,
          0x3c60c0,
          0xe7ffff,
        );
        ridge(
          [
            [s * 0.035, 0.184, 0.015, 0.055],
            [s * 0.121, 0.207, 0.029, 0.034],
            [s * 0.179, 0.067, 0.005, 0.007],
          ],
          gold,
          brass,
          bright,
        );
        face(0x2042a2, [0, 0.388, 0.052 * side], [s * 0.057, 0.61, 0.038 * side], [0, 1.35, 0.051 * side]);
      }
      jewel(0, 0.79, 0.053, 0.023, 0.393, 0xdfffff);
      jewel(0, 0.254, 0.054, 0.079, 0.159, gold);
      jewel(0, 0.254, 0.055, 0.053, 0.113, deep);
      jewel(0, 0.254, 0.056, 0.03, 0.074, glow);
    } else {
      ridge(
        [
          [0, 0.124, 0.034, 0.02],
          [-0.012, 0.29, 0.063, 0.026],
          [-0.019, 0.645, 0.066, 0.023],
          [0.01, 0.955, 0.075, 0.029],
          [0.075, 1.262, 0.073, 0.026],
          [0.207, 1.49, 0.001, 0.001],
        ],
        0x9ee765,
        0x1c9c75,
        0xfff6a0,
      );
      for (const s of [-1, 1]) {
        ridge(
          [
            [0, 0.092, 0.02, 0.025],
            [s * 0.09, 0.14, 0.069, 0.031],
            [s * 0.152, 0.226, 0.061, 0.027],
            [s * 0.176, 0.376, 0.002, 0.002],
          ],
          0x88d449,
          deep,
          gold,
        );
        ridge(
          [
            [0, 0.113, 0.018, 0.04],
            [s * 0.119, 0.102, 0.046, 0.037],
            [s * 0.246, 0.17, 0.001, 0.001],
          ],
          gold,
          brass,
          bright,
        );
        for (let i = 0; i < 5; i++) {
          const y = 0.343 + i * 0.119,
            x = -0.014 + 0.007 * i;
          face(
            0xefffa2,
            [x, y, 0.032 * side],
            [x + 0.034 * s, y + 0.061, 0.027 * side],
            [x, y + 0.029, 0.032 * side],
          );
        }
      }
      jewel(0, 0.174, 0.046, 0.07, 0.105, gold);
      jewel(0, 0.174, 0.047, 0.047, 0.073, deep);
      jewel(0, 0.174, 0.048, 0.032, 0.057, glow);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  cache.set(kind, geo);
  return geo;
}
