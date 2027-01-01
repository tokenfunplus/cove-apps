import { cloth, hide, metal } from './traveler-paint.js';

const { sin, cos, PI, abs, exp } = Math;
const pine = 0x974723,
  brass = 0xdba050,
  cream = 0xffdfa1,
  blue = 0x336674;

// Like a villager's outdoor equipment, all of these are skinned into the same
// draw. The utensil handle is authored from the middle of a closed palm.
export function implementsFor(kit, base, c) {
  const { bone, oval, loft, paint, block, cord, sheet } = kit;
  const spoon = bone(base);
  paint(hide, 0.24);
  loft(
    pine,
    [
      [-0.048, 0.01, 0.01],
      [0, 0.012, 0.012],
      [0.78, 0.009, 0.009],
      [0.9, 0.017, 0.017],
    ],
    9,
  );
  paint(metal, 0.16);
  for (const at of [0.22, 0.68])
    loft(
      brass,
      [
        [at, 0.012, 0.012],
        [at + 0.024, 0.012, 0.012],
      ],
      9,
    );
  oval(brass, 0, 0.94, 0, 0.035, 0.089, 0.021);
  oval(0xf79829, 0, 0.96, 0.014, 0.024, 0.055, 0.014);

  const bowl = bone(base);
  paint(cloth, 0.24);
  loft(
    blue,
    [
      [0, 0.084, 0.084],
      [0.025, 0.088, 0.088],
      [0.06, 0.119, 0.119],
      [0.116, 0.138, 0.138],
    ],
    20,
  );
  loft(
    cream,
    [
      [0.103, 0.137, 0.137],
      [0.112, 0.141, 0.141],
      [0.119, 0.135, 0.135],
    ],
    20,
  );
  loft(
    0xc34419,
    [
      [0.119, 0.112, 0.112],
      [0.121, 0.121, 0.121],
    ],
    18,
  );
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4;
    oval(
      [0xf89931, 0xf0be70, 0x859246][i % 3],
      sin(a) * 0.077,
      0.123,
      cos(a) * 0.051,
      0.015,
      0.007,
      0.011,
      6,
    );
    oval(0xef9948, 0.132 * sin(a), 0.088, 0.132 * cos(a), 0.008, 0.012, 0.008, 6);
  }

  const book = bone(base);
  paint(hide, 0.25);
  block(0x682d20, 0, 0.013, 0, 0.213, 0.013, 0.139);
  for (const side of [-1, 1]) {
    block(0xf2d29a, 0.096 * side, 0.032, 0, 0.094, 0.013, 0.129);
    for (let i = 0; i < 8; i++) {
      const right = side * (0.16 - 0.009 * (i % 3));
      const z = -0.089 + i * 0.022;
      cord(
        i === 7 ? 0x994529 : 0x8f684b,
        [
          [side * 0.028, 0.046, z],
          [0.073 * side, 0.047, z + 0.002],
          [right, 0.046, z],
        ],
        0.0018,
        4,
        3,
      );
    }
  }
  block(0xba3320, 0.031, 0.047, 0.104, 0.008, 0.003, 0.074);

  // A shaped quilt rolls over the knees and shoulders, with woven checks,
  // a folded linen edge, rows of diamond motifs and a hem at both sides.
  const quilt = bone(base);
  paint(cloth, 0.13);
  const surface = (u, v, lift, color) => {
    const side = (u - 0.5) * 2;
    const x = 0.632 * side,
      z = 0.438 - v * 1.383;
    const body = exp(-5.6 * side ** 4) * (1 - 0.49 * v ** 3);
    const tuck = 0.011 * cos(v * 16 + side * 0.72) + 0.009 * sin(side * 19 + 0.8 * sin(v * 17));
    const raised = 0.019 * exp(-((v - 0.06) ** 2) * 330);
    const y = 0.572 + body * (0.361 + tuck) - 0.032 * exp(-150 * v * v) + raised - 0.042 * side ** 8 + lift;
    return [x, y, z + 0.025 * sin(side * 3.5), color, 0.89 + 0.078 * (cos(u * PI * 16) + cos(v * PI * 20))];
  };
  const wool = [0x356776, 0x963d39, 0x346557, 0x75465c][c.id % 4];
  sheet(48, 36, (u, v) => surface(u, v, 0, wool));
  sheet(48, 6, (u, v) => surface(u, v * 0.104, 0.007, cream));
  for (const pos of [0.064, 0.118, 0.223, 0.87, 0.972]) {
    sheet(48, 2, (u, v) => surface(u, pos + v * 0.011, 0.012, pos < 0.1 ? wool : 0xefa54c));
  }
  for (let j = 0; j < 9; j++) {
    sheet(4, 4, (u, v) =>
      surface((0.5 + j + (u - 0.5) * 0.61 * (1 - abs(2 * v - 1))) / 9, 0.139 + v * 0.069, 0.014, cream),
    );
  }
  for (const side of [-1, 1]) {
    sheet(2, 36, (u, v) => surface((side + 1) / 2 - side * u * 0.014, v, 0.009, cream), side === 1);
  }
  // The binding falls back onto the pillow instead of leaving a visible gap.
  sheet(48, 3, (u, v) => {
    const a = surface(u, 0, 0.007, cream);
    a[1] = a[1] * (1 - v) + 0.56 * v;
    a[2] += 0.038 * sin(v * PI);
    return a;
  });
  sheet(
    48,
    3,
    (u, v) => {
      const a = surface(u, 1, 0, wool);
      a[1] = a[1] * (1 - v) + 0.524 * v;
      a[2] -= 0.046 * sin(v * PI);
      return a;
    },
    true,
  );
  return { spoon, bowl, book, quilt };
}
