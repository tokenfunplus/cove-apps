import * as T from './three.js';
import { sections, profile } from './sections.js';
import { horn } from './ribcage.js';

// A single closed migration route. Distance is measured along the spine,
// positive toward the snout. There is no player or camera input.
const circuit = new T.CatmullRomCurve3(
  [
    [-1926, -266, -157],
    [-1956, -270, -69],
    [-1950, -278, 49],
    [-1949, -287, 132],
    [-2011, -304, 192],
    [-2096, -314, 215],
    [-2187, -335, 226],
    [-2292, -371, 215],
    [-2391, -398, 165],
    [-2494, -419, 186],
    [-2608, -432, 263],
    [-2700, -437, 258],
    [-2762, -431, 192],
    [-2742, -424, 98],
    [-2667, -428, 50],
    [-2558, -419, 53],
    [-2430, -398, 62],
    [-2327, -376, 91],
    [-2213, -340, 123],
    [-2132, -310, 85],
    [-2102, -294, 7],
    [-2119, -282, -119],
    [-2104, -278, -231],
    [-2042, -272, -282],
    [-1952, -274, -258],
    [-1920, -271, -215],
  ].map((p) => new T.Vector3(...p)),
  true,
);
const speed = 8.55;
const distance = circuit.getLength();
export const returnTime = distance / speed;
export function drift(time, offset = 0, out = new T.Vector3()) {
  const u = T.MathUtils.euclideanModulo((time - 43.5) * speed + offset, distance) / distance;
  return circuit.getPointAt(u, out);
}

// Shape in the fossil's local axes. The buried jaw hangs open and the
// tail rests on the ground. Here the jaw is shut and the tail is afloat.
export function ancientSwimmer(distant = false) {
  const { surface: rings, finish } = sections();
  // The residents share a lighter mesh with the same silhouette.
  function surface(rows, cols, sample) {
    if (distant) {
      rows = Math.max(6, Math.ceil(rows * 0.48));
      cols = Math.max(7, Math.ceil(cols * 0.47));
    }
    rings(rows, cols, sample);
  }
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const body = [
    [-85, -1, 0.18, 0.22],
    [-77, -0.9, 3.65, 2.1],
    [-68, -0.34, 3.51, 3.06],
    [-58, 0.54, 6.21, 6.45],
    [-47, 0.28, 10.4, 11.63],
    [-36, -0.3, 15.26, 16.8],
    [-24, -0.83, 19.97, 21.6],
    [-11, -0.93, 22.6, 25.45],
    [1, -0.62, 23.1, 26.6],
    [13, -0.74, 21.95, 25.3],
    [24, -0.32, 17.1, 19.54],
    [32, 1.03, 14.55, 15.89],
    [40, 2.37, 13.09, 13.84],
    [47, 1.45, 10.71, 11.26],
    [54, 0.12, 7.89, 8.85],
    [62, -1.08, 4.58, 5.13],
    [67, -1.6, 3.27, 2.51],
    [69, -1.68, 0.1, 0.13],
  ];
  // The eight broad folds follow the spacing of the ribs under the hide.
  let row;
  surface(192, 84, (u, v) => {
    const z = -85 + 154 * u,
      a = tau * v;
    if (!v) row = profile(body, z);
    const [h, r, w] = row;
    const sweep = Math.cos(((z - 24.75 + 1.74 * cos(a)) * tau) / 9.9);
    const furrow = Math.exp(-(((z + 7) / 37) ** 4)) * Math.abs(sin(a)) * 0.018 * sweep;
    const edge = 0.017 * sin(12 * a + 0.04 * z) + furrow;
    return [sin(a) * w * (1 + edge), h + cos(a) * r * (1 + edge), z, 0.81 + furrow * 4.4];
  });
  // Tapered sweeps for horns, flexible barbels and flipper margins.
  function sweep(knots, tint, rows = 24, cols = 12) {
    const table = knots.map((p, i) => [i, ...p]);
    const axis = new T.Vector3(),
      right = new T.Vector3(),
      up = new T.Vector3();
    let station;
    surface(rows, cols, (u, v) => {
      if (!v) {
        const q = u * (knots.length - 1),
          a = profile(table, q - 0.003),
          b = profile(table, q + 0.003);
        station = profile(table, q);
        axis.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        if (!u) right.set(1, 0, 0);
        if (Math.abs(right.dot(axis)) > 0.97) right.set(0, 0, 1);
        up.crossVectors(axis, right).normalize();
        right.crossVectors(up, axis).normalize();
      }
      const [x, y, z, r] = station;
      const spread = Math.max(0.018, r) * (u === 0 || u === 1 ? 0.024 : 1);
      const c = cos(tau * v) * spread,
        s = sin(tau * v) * spread;
      return [x + right.x * c + up.x * s, y + right.y * c + up.y * s, z + right.z * c + up.z * s, tint];
    });
  }
  function oval(x, y, z, w, h, d, tint) {
    surface(14, 22, (u, v) => {
      const r = sin(PI * u);
      return [x + w * r * cos(tau * v), y + h * cos(u * PI), z + d * r * sin(tau * v), tint];
    });
  }
  function fin(stations, tint, upright = false) {
    surface(39, 26, (u, v) => {
      if (!v) row = profile(stations, u);
      const [x, y, z, w, t] = row;
      const chord = cos(tau * v);
      const span = sin(tau * v) * t * (1 - 0.47 * chord);
      const ripple = 0.33 * sin(chord * 23 + u * 6) * u * (1 - u);
      return [x + (upright ? span + ripple : 0), y + (upright ? 0 : span + ripple), z + w * chord, tint];
    });
  }
  // The crest follows the vertebrae right to the narrowed tail root.
  for (let j = 0; j < 24; j++) {
    const z = 29 - j * 4.24;
    const [h, r] = profile(body, z),
      y = h + r;
    const size = (1.04 - 0.62 * T.MathUtils.smoothstep(-z, 27, 73)) * (0.94 + 0.1 * sin(1.86 * j));
    fin(
      [
        [0, 0, y - 3, z, 3.62 * size, 2.83 * size],
        [0.46, 0, y + 1.53 * size, z - 0.51, 2.27 * size, 1.23 * size],
        [0.76, 0, y + 4.71 * size, z - 1.21, 1.48 * size, 0.69 * size],
        [1, 0, y + 6.3 * size, z - 2.32, 0.06, 0.05],
      ],
      1.24,
      true,
    );
  }
  for (const s of [-1, 1]) {
    // The sheath projects beyond the exposed bony core.
    sweep(
      horn(s, true).map(([x, h, z, r]) => [s * x, h - 21 + Math.max(0, h - 39) * 0.29, z, r * 1.11]),
      1.74,
      40,
      20,
    );
    sweep(
      [
        [9 * s, 6, 35, 3.7],
        [15 * s, 9, 30, 2.57],
        [19 * s, 13, 25, 1.52],
        [22 * s, 17, 21, 0.08],
      ],
      1.59,
    );
    // Eye set deep below a bony ridge. No emitted light.
    oval(12.12 * s, 5.43, 42.4, 2.44, 2.47, 3.46, 0.34);
    oval(13.23 * s, 5.72, 42.91, 1.61, 1.63, 1.97, -0.55);
    oval(14.51 * s, 5.7, 43.37, 0.56, 1.21, 0.64, -1.1);
    sweep(
      [
        [7.8 * s, 7.72, 49, 1.53],
        [12.58 * s, 8.38, 43, 2.06],
        [13.1 * s, 9.67, 38.6, 1.84],
        [12.86 * s, 11.86, 33.5, 0.55],
      ],
      1.18,
    );
    sweep(
      [
        [0.16 * s, -2.4, 68.94, 0.24],
        [3.91 * s, -1.88, 64.13, 0.34],
        [7.62 * s, -1.16, 56.8, 0.37],
        [10.83 * s, -0.89, 48.27, 0.41],
        [12.36 * s, 0.37, 43.19, 0.12],
      ],
      -1.1,
    );
    sweep(
      [
        [6.2 * s, -5.62, 55, 1.11],
        [11 * s, -8.25, 40, 0.76],
        [20 * s, -10.5, 25, 0.6],
        [27.2 * s, -13.3, 12, 0.37],
        [28.4 * s, -16.47, -4, 0.09],
      ],
      1.23,
    );
    for (let i = 0; i < 4; i++) {
      const z = 30 - i * 3.57;
      const [h, r, w] = profile(body, z);
      sweep(
        [
          [s * 0.57 * w, h + 0.76 * r, z - 0.3, 0.14],
          [s * 0.94 * w, h + 0.38 * r, z, 0.78],
          [s * (w + 0.06), h, z - 0.76, 1.08],
          [s * 0.91 * w, h - 0.4 * r, z - 2.4, 0.86],
          [s * 0.66 * w, h - 0.68 * r, z - 3.1, 0.07],
        ],
        1.21,
      );
    }
    // Paired, broad paddles, with a much smaller pair aft.
    fin(
      [
        [0, 13 * s, -7, 12, 8.4, 4.75],
        [0.25, 21 * s, -11, 12.72, 10.34, 3.84],
        [0.57, 30.8 * s, -17, 8.72, 9.2, 2.46],
        [0.87, 40.83 * s, -24, -2, 4.54, 0.98],
        [1, 44 * s, -25.53, -10.65, 0.06, 0.04],
      ],
      1.4,
    );
    fin(
      [
        [0, 10 * s, -6, -34, 5.9, 2.27],
        [0.65, 21.3 * s, -11.2, -40, 5.88, 1.54],
        [1, 25.04 * s, -12.29, -49, 0.05, 0.04],
      ],
      1.37,
    );
    fin(
      [
        [0, 0, -1, -78, 6.9, 2.45],
        [0.27, 0, -1 + s * 5.67, -79.47, 7.01, 1.43],
        [0.63, 0, -1 + s * 12.54, -84, 4.86, 0.89],
        [1, 0, s > 0 ? 21 : -15, s > 0 ? -95 : -92, 0.03, 0.06],
      ],
      1.32,
      true,
    );
  }
  return finish();
}
