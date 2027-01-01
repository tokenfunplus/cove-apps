import * as T from './three.js';
import { sections, profile } from './sections.js';

// The fish follows a circuit through open water above the drowned roofs.
// Sample by arc length so even the tail clears the headland on a bend.
const course = new T.CatmullRomCurve3(
  [
    [-1342, -58, -157],
    [-1329, -62, -194],
    [-1293, -68, -205],
    [-1248, -65, -199],
    [-1211, -58, -183],
    [-1208, -58, -158],
    [-1233, -63, -140],
    [-1265, -67, -108],
    [-1307, -64, -94],
    [-1337, -60, -116],
  ].map((v) => new T.Vector3(...v)),
  true,
);
const length = course.getLength();
export const circuit = length / 6.35;
export function passage(time, offset = 0, out = new T.Vector3()) {
  const distance = (time - 26) * 6.35 + offset;
  return course.getPointAt(T.MathUtils.euclideanModulo(distance, length) / length, out);
}

export function baskingFish() {
  const { surface, finish } = sections();
  const { PI, cos, sin } = Math,
    tau = 2 * PI;
  // Local X measures metres behind the snout. The broad head tapers
  // gradually into a narrow caudal peduncle.
  const body = [
    [0, -0.63, 0.12, 0.18],
    [0.44, -0.46, 2.24, 4.35],
    [1.95, -0.02, 4.58, 6.03],
    [6, 0.51, 6.1, 7.2],
    [14, 0.66, 7.8, 8.43],
    [23, 0.71, 8.4, 8.27],
    [34, 0.52, 7.27, 6.87],
    [46, 0.45, 5.1, 4.95],
    [57, 0.47, 3.22, 2.55],
    [65, 0.8, 1.91, 1.55],
    [72, 1.43, 2.69, 0.88],
    [74, 1.8, 0.11, 0.07],
  ];
  surface(142, 66, (u, v) => {
    const x = u * 74,
      a = v * tau;
    const [h, r, w] = profile(body, x);
    const ridge = 1 + 0.037 * Math.cos(11 * a) * Math.sin(u * PI);
    return [x, h + r * cos(a) * ridge, w * sin(a) * ridge, 0.78 + 0.16 * cos(a)];
  });
  function fin(shape, across, s, tint) {
    surface(34, 28, (u, v) => {
      const [x, y, z, r, b] = profile(shape, u);
      const t = tau * v;
      return [
        x + r * cos(t),
        y + (across ? b * sin(t) : 0),
        s * (z + (across ? 0 : b * sin(t))),
        tint + 0.03 * sin(u * 64),
      ];
    });
  }
  for (const s of [-1, 1]) {
    fin(
      [
        [0, 23, -2, 5, 6.4, 2.51],
        [0.35, 25, -3.6, 10.53, 6.12, 1.49],
        [0.71, 29, -5.94, 17.34, 3.36, 0.72],
        [1, 36, -7.9, 22.38, 0.1, 0.06],
      ],
      true,
      s,
      0.65,
    );
    fin(
      [
        [0, 48, -2.2, 2.6, 3.53, 1.24],
        [0.5, 51, -3.54, 5.32, 2.86, 0.61],
        [1, 56, -4.08, 7.7, 0.06, 0.06],
      ],
      true,
      s,
      0.63,
    );
    fin(
      [
        [0, 71, 1, 0, 3.5, 1.02],
        [0.27, 72, 1 + s * 4.57, 0, 3.94, 0.98],
        [0.64, 75, 1 + s * 9.84, 0, 2.75, 0.59],
        [1, s > 0 ? 83 : 81, s > 0 ? 19.3 : -13.05, 0, 0.07, 0.04],
      ],
      false,
      1,
      0.78,
    );
    // Small recessed eyes, a level closed mouth and five gill slits.
    for (const [z, r, tone] of [
      [6.91, 0.82, 0.36],
      [7.14, 0.55, 0.026],
      [7.65, 0.105, 2.2],
    ]) {
      surface(12, 20, (u, v) => {
        const k = r * sin(PI * u);
        return [
          6.13 + k * cos(tau * v),
          0.86 + r * cos(PI * u) + (r < 0.2 ? 0.23 : 0),
          s * (z + k * sin(tau * v)),
          tone,
        ];
      });
    }
    for (let i = 0; i < 5; i++)
      surface(24, 8, (u, v) => {
        const x = 11.3 + i * 1.57 + 1.38 * sin(u * PI),
          [h, r, w] = profile(body, x);
        const a = (0.294 + 0.44 * u) * PI,
          k = sin(u * PI);
        return [
          x + 0.21 * k * cos(tau * v),
          h + cos(a) * r,
          s * (w * sin(a) + 0.046 + 0.29 * k * sin(tau * v)),
          0.25,
        ];
      });
    surface(40, 10, (u, v) => {
      const x = 0.01 + 4.83 * u * u,
        [h, r, w] = profile(body, x);
      const a = Math.asin(Math.min(0.88, (1.05 * u) / r));
      return [
        x + 0.11 * cos(tau * v),
        h - r * sin(a) + 0.107 * sin(tau * v),
        s * (w * cos(a) + 0.046),
        0.32,
      ];
    });
  }
  fin(
    [
      [0, 31, 6, 0, 9.12, 2.2],
      [0.35, 31.34, 9.3, 0, 6.54, 1.22],
      [0.7, 33, 13, 0, 3.05, 0.72],
      [1, 37, 16.21, 0, 0.07, 0.03],
    ],
    false,
    1,
    0.68,
  );
  fin(
    [
      [0, 55, 3, 0, 4.36, 1.15],
      [1, 58, 7.08, 0, 0.03, 0.03],
    ],
    false,
    1,
    0.64,
  );
  return finish();
}
