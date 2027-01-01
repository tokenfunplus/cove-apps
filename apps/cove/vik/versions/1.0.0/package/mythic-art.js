import { hide, cloth, locks, metal, iris } from './traveler-paint.js';

const { sin, cos, PI, abs } = Math;
const tau = 2 * PI;
const gold = 0xf3ae38;

// Hollow, curved vanes grow from the wing's leading edge. Shorter rows
// overlap the flight feathers and hide the seam between wrist and elbow.
export function pinions(kit, body) {
  const { bone, paint, sheet, cord, oval } = kit;
  return [-1, 1].map((s) => {
    const arm = bone(body, s * 0.282, 1.236, -0.436);
    paint(metal, 0.26);
    oval(gold, 0, 0, 0, 0.106, 0.106, 0.115, 12);
    paint(iris, 0.16);
    oval(0x02b5c8, s * 0.073, 0, -0.046, 0.063, 0.069, 0.063, 10);
    paint(locks, 0.36);
    cord(
      0xfff3c9,
      [
        [0, 0, 0],
        [0.34 * s, 0.108, -0.063],
        [0.82 * s, 0.137, -0.102],
        [1.18 * s, 0.125, -0.14],
      ],
      (f) => 0.121 - 0.055 * f,
      10,
      12,
    );
    const wrist = bone(arm, s * 1.18, 0.125, -0.14);
    cord(
      0xfffee7,
      [
        [0, 0, 0],
        [0.43 * s, 0.014, -0.061],
        [0.91 * s, 0.031, 0.012],
        [1.51 * s, 0.142, 0.26],
      ],
      (f) => 0.074 * (1 - f) + 0.005,
      10,
      12,
    );
    for (let layer = 0; layer < 3; layer++) {
      const n = [20, 18, 16][layer];
      for (let j = 0; j < n; j++) {
        const q = j / (n - 1),
          x = 0.036 + q * (1.93 - 0.1 * layer),
          z = -0.184 * sin(q * 1.85);
        const primary = x > 1.18;
        kit.select(primary ? wrist : arm);
        const full = [1, 0.65, 0.34][layer],
          reach = full * (0.16 + 0.77 * q + 0.33 * q * q);
        const trail = full * (0.87 + 0.59 * sin(q * PI) - 0.39 * q ** 5);
        const breadth = (0.132 + 0.035 * sin(q * PI)) * (1 - 0.095 * layer);
        const offset = primary ? 1.18 : 0;
        paint(locks, layer ? 0.18 : 0.31);
        sheet(
          10,
          15,
          (u, v, i) => {
            const a = tau * u;
            const width = breadth * (0.39 + 0.61 * sin(PI * (0.18 + 0.82 * v))) * (1 - v ** 5);
            const bend = 0.116 * sin(v * PI);
            const across = width * cos(a);
            const px = x + v * reach + 0.13 * sin(v * PI) * q + across * trail;
            const pz = z + v * trail - across * reach;
            const py =
              0.132 * sin(2.17 * q) +
              0.052 * layer +
              0.052 * q +
              bend +
              0.045 * sin(a) * (1 - v * v) +
              v ** 3 * (0.21 * q - 0.174) +
              0.019 * cos(j * 4.2) * v;
            const tip = v > 0.93 && !layer;
            const color = tip
              ? 0xffda83
              : !layer && v > 0.69
                ? 0x70d7df
                : layer === 1 && v > 0.72
                  ? 0xffdb85
                  : layer === 2
                    ? 0xfff9d6
                    : i === 3
                      ? 0xffffff
                      : 0xe1f6ff;
            return [
              s * (px - offset),
              py - (primary ? 0.125 : 0),
              pz + (primary ? 0.14 : 0),
              color,
              0.88 + 0.11 * sin(a) + 0.11 * v + 0.06 * cos(j * 2.22),
            ];
          },
          s < 0,
        );
      }
    }
    return { s, arm, wrist };
  });
}

export function beatWings(wings, t, open, climb, turn) {
  const phase = t * 6.25;
  for (const { s, arm, wrist } of wings) {
    const fold = 1 - open;
    arm.scale.set(0.49 + 0.51 * open, 1, 0.42 + 0.58 * open);
    const flap = (0.35 + 0.17 * climb) * sin(phase);
    arm.rotation.set(
      fold * 1.39 + 0.09 * open * cos(phase),
      -s * (fold * 1.275 + open * 0.035),
      s * (fold * (0.24 + 0.022 * sin(t * 2.7)) + open * (0.18 + flap)) - 0.05 * open * turn,
      'YXZ',
    );
    wrist.rotation.set(
      0.07 * open * sin(phase - 1.36),
      -s * 0.098 * fold,
      s * (0.26 * open * sin(phase - 1.2) - 0.093 * fold),
      'YXZ',
    );
  }
}

// A forked caudal fin articulated from the last link of the tail.
export function flukes(kit, tail) {
  const { paint, sheet, cord } = kit;
  kit.select(tail.at(-1));
  for (const s of [-1, 1]) {
    paint(locks, 0.22);
    sheet(
      10,
      14,
      (u, v, i) => {
        const a = u * tau;
        const w = (0.04 + 0.116 * sin(PI * v)) * (1 - v ** 4);
        return [
          s * (0.046 + 0.47 * v ** 1.51 + cos(a) * w),
          -0.408 * v - 0.085 * sin(v * PI) + w * cos(a) * 0.42,
          0.057 * sin(PI * v) + 0.2 * w * sin(a),
          i === 5 ? 0xffdb86 : v > 0.7 ? 0x64f6d7 : 0x0f8d9e,
          0.79 + 0.21 * sin(a) + v * 0.21,
        ];
      },
      s < 0,
    );
    paint(metal, 0.13);
    cord(
      gold,
      [
        [0.03 * s, -0.018, 0],
        [0.1 * s, -0.13, 0.083],
        [0.27 * s, -0.29, 0.059],
        [0.514 * s, -0.404, 0],
      ],
      (f) => 0.012 * (1 - f) + 0.002,
      6,
      10,
    );
  }
}

export function seaCrest({ paint, loft }) {
  for (let i = 0; i < 11; i++) {
    const q = i / 10,
      z = -0.427 + 0.51 * q,
      y = 0.51 - 0.275 * q ** 1.64;
    paint(locks, 0.33);
    loft(
      i % 2 ? 0x3bdfbd : 0x139d99,
      [
        [y - 0.087, 0.071, 0.117, z - 0.041],
        [y + 0.04, 0.067, 0.087, z + 0.023],
        [y + 0.146, 0.034, 0.061, z + 0.085],
        [y + 0.213 + 0.043 * cos(i * 2.18), 0.003, 0.002, z + 0.177],
      ],
      10,
    );
  }
}

export function seaEars({ paint, loft, cord }) {
  for (const s of [-1, 1]) {
    paint(hide, 0.31);
    for (let j = 0; j < 3; j++) {
      const y = 0.015 + j * 0.041;
      loft(
        j === 1 ? 0x249fa0 : 0x5ceacc,
        [
          [y - 0.038, 0.028, 0.067, -0.026, s * 0.108],
          [y + 0.024, 0.046, 0.076, 0.061, s * 0.169],
          [y + 0.079, 0.026, 0.044, 0.163, s * 0.214],
          [y + 0.089 + j * 0.042, 0.002, 0.004, 0.276 - j * 0.041, s * 0.269],
        ],
        9,
      );
    }
    paint(metal, 0.23);
    cord(
      gold,
      [
        [s * 0.113, 0.024, -0.125],
        [s * 0.175, 0.047, -0.036],
        [s * 0.21, 0.098, 0.143],
        [s * 0.268, 0.18, 0.207],
      ],
      (f) => 0.014 * (1 - f) + 0.002,
    );
  }
}

export function browGuard({ paint, loft, cord, oval }) {
  paint(metal, 0.31);
  loft(
    0x40445d,
    [
      [-0.108, 0.001, 0.002, -0.307],
      [-0.035, 0.079, 0.023, -0.267],
      [0.073, 0.105, 0.043, -0.213],
      [0.137, 0.003, 0.008, -0.18],
    ],
    6,
  );
  for (const s of [-1, 1]) {
    paint(metal, 0.18);
    cord(
      gold,
      [
        [0, -0.079, -0.313],
        [s * 0.079, 0.048, -0.267],
        [s * 0.129, 0.094, -0.136],
        [s * 0.139, 0.14, -0.071],
      ],
      0.01,
      7,
      12,
    );
    paint(cloth, 0.28);
    loom(s);
  }
  function loom(s) {
    loft(
      0xcc3c27,
      [
        [0.042, 0.024, 0.037, -0.16, s * 0.117],
        [0.133, 0.049, 0.068, -0.084, s * 0.141],
        [0.236, 0.026, 0.028, 0.034, s * 0.197],
        [0.291, 0.002, 0.002, 0.124, s * 0.24],
      ],
      8,
    );
  }
  paint(iris, 0.14);
  oval(0xff6524, 0, 0.024, -0.29, 0.023, 0.046, 0.019, 8);
}
