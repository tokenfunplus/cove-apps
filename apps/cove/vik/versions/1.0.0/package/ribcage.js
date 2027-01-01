// The axis of the animal runs north to south. All distances below are
// relative to the floor of the side channel, not to the camera.
export const bed = { x: -1361, y: -182, z: -46 };

const { sin, cos, abs, max, min } = Math;
const clamp = (x) => min(1, max(0, x));
function ease(t) {
  const v = clamp(t);
  return v * v * (3 - 2 * v);
}
function sediment(x, z) {
  return (
    0.82 * sin(0.084 * x + 0.053 * z) +
    0.57 * sin(0.22 * z + 0.06 * x) +
    0.23 * cos(0.45 * x - 0.13 * z) +
    0.28 * sin(0.74 * x + 0.34 * z)
  );
}

export function fossilFloor(x, z, ground) {
  const u = x - bed.x,
    v = z - bed.z;
  if (u < -78 || u > 135 || v < -77 || v > 80 || ground > -7) return ground;
  const ends = ease((v + 77) / 16) * ease((80 - v) / 17);
  const banks = ease((u + 78) / 23) * ease((135 - u) / 23);
  const floor = bed.y + sediment(u, v) + 44 * ease((u - 50) / 40) + 22 * ease((u - 80) / 34);
  // The eroded lip to the east is wide enough to turn on. Preserve
  // both beaches above it, as well as the slope back to the city.
  const rise = ease((u - 48) / 12) * ease((v + 51) / 24) * ease((58 - v) / 25);
  const cut = min(0, floor - ground) + max(0, floor - ground) * rise;
  return ground + cut * banks * ends * ease((-ground - 7) / 23);
}

// The fossil and living animal share the same cranial landmarks.
// One of the tips on the buried skull has worn down.
export function horn(side, intact = false) {
  return [
    [7, 33, 34, 4.08],
    [10, 38, 31, 3.04],
    [13, 42, 26, 2.37],
    [16, 47, 20, 1.66],
    [17, 52, 17, 0.87],
    [16.74, intact || side > 0 ? 57 : 54, 16, 0.16],
  ];
}

let pieces;
export function skeleton() {
  if (pieces) return pieces;
  pieces = [];
  // Resample the same centrelines for the render mesh and the swept
  // volumes used by the mount and camera. The last value is a radius.
  function bone(knots, tone = 1, steps = 4) {
    const points = [];
    for (let i = 0; i < knots.length - 1; i++) {
      const a = knots[max(0, i - 1)],
        b = knots[i],
        c = knots[i + 1],
        d = knots[min(knots.length - 1, i + 2)];
      for (let j = 0; j < steps; j++) {
        const t = j / steps;
        const sample = b.map(
          (v, k) =>
            v +
            0.5 *
              t *
              (c[k] - a[k] + t * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + t * (3 * (v - c[k]) + d[k] - a[k]))),
        );
        sample[3] = max(0.055, sample[3]);
        points.push(sample);
      }
    }
    points.push(knots.at(-1));
    const bounds = [0, 1, 2].map((k) => [
      min(...points.map((p) => p[k] - p[3])),
      max(...points.map((p) => p[k] + p[3])),
    ]);
    pieces.push({ points, bounds, tone });
  }
  function vertebra(z) {
    const tail = clamp((-z - 23) / 48);
    const x = 1.25 * sin(0.093 * z) + 17 * tail * tail;
    const y = 42.8 - 11 * (z / 34) ** 2 - 5 * tail;
    return [x, max(1.15, y), z];
  }
  const knots = [];
  for (let j = 0; j <= 24; j++) {
    const z = 29 - j * 4.24,
      [x, h] = vertebra(z);
    const scale = 1 - 0.78 * ease((-z - 17) / 54);
    const core = (u, r) => [...vertebra(z + u), r * scale];
    knots.push(core(0, 1.91));
    bone(
      [core(-2.04, 2.41), core(-1.6, 3.46), core(-0.05, 2.81), core(1.48, 3.41), core(2, 2.57)],
      0.92,
      2,
    );
    bone(
      [
        [x, h + 1, z, 2.32 * scale],
        [x, h + 4.28 * scale, z - 0.7, 1.77 * scale],
        [x + 0.24, h + (6.83 + 0.91 * sin(j)) * scale, z - 2, 0.32 * scale],
      ],
      0.86,
      3,
    );
    if (j % 2 === 0)
      for (const s of [-1, 1])
        bone(
          [
            [x, h + 0.18, z, 1.73 * scale],
            [x + s * 5 * scale, h + 0.92, z - 1, 0.57 * scale],
          ],
          0.85,
          3,
        );
  }
  bone(knots, 0.55, 2);

  // Tapered ribs rise past the eye line and curve back over the route.
  // The middle spacing leaves an unobstructed transverse swimming lane.
  for (let i = 0; i < 8; i++) {
    const z = 24.75 - 9.9 * i;
    const [x, h] = vertebra(z);
    const span = 24.7 - 9.3 * (z / 54) ** 2;
    for (const s of [-1, 1]) {
      const w = span * (1 + 0.025 * sin(i * 8 + s));
      const radius = (2.6 - 0.69 * abs(z / 54)) * (1 + 0.062 * cos(i * 13 + s));
      const sweep = 0.044 * z - 0.8 + sin(i) * 0.41;
      const path = [
        [x, h, z, 1.04 * radius],
        [x + s * w * 0.39, h - 1.32, z, 1.26 * radius],
        [x + s * w * 0.78, h * 0.82, z + sweep * 0.26, radius],
        [x + s * w, h * 0.53, z + sweep * 0.68, radius * 0.88],
        [x + s * w * 0.96, h * 0.22, z + sweep, radius * 0.79],
        [x + s * w * 0.85, h * 0.082, z + sweep * 1.15, radius * 0.64],
        [x + s * w * 0.68, -2.8, z + sweep * 1.47, radius * 0.55],
      ];
      if ((i === 1 && s < 0) || (i === 6 && s > 0)) {
        path[3][3] *= 0.77;
        bone(path.slice(0, 4), 0.92, 7);
        bone([[path[4][0], h * 0.17, path[4][2], radius * 0.7], ...path.slice(5)], 0.77, 6);
      } else bone(path, 0.95 + 0.05 * cos(i), 6);
    }
  }

  // The skull lies slightly turned into the current. The paired arches
  // leave real openings through the eye sockets and nasal vault.
  const head = (points, tone = 1, steps = 5) =>
    bone(
      points.map(([x, h, z, r]) => [x + 0.26 * (z - 29), h - 0.104 * x, z - 0.25 * x, r]),
      tone,
      steps,
    );
  head(
    [
      [0, 33, 25, 3.46],
      [0, 32, 30, 6.17],
      [0, 32, 35, 6.8],
      [0, 34.9, 40, 4.43],
      [0, 31, 47, 3.46],
      [0, 24, 57, 2.43],
      [0, 20, 64, 1.62],
    ],
    0.93,
  );
  for (const s of [-1, 1]) {
    const side = (points, tone = 1, n = 5) =>
      head(
        points.map(([x, h, z, r]) => [x * s, h, z, r]),
        tone,
        n,
      );
    // Occipital plates, the brow and the cheekbone around the orbit.
    side(
      [
        [2, 32, 29, 4],
        [8, 30, 32, 5.53],
        [11, 26, 33, 4.63],
        [11.8, 18, 35, 3.6],
        [10, 12, 35, 3.23],
      ],
      0.95,
    );
    side([
      [5, 31, 30, 3.2],
      [10, 34.9, 34, 4.12],
      [11, 36.6, 40, 3.47],
      [10.3, 34.8, 45, 2.7],
      [10.4, 29.5, 48, 2.9],
      [10.5, 23.8, 47, 2.8],
      [11.4, 21, 42, 2.34],
      [11.3, 22.5, 36, 3.22],
      [9, 26, 32, 3.64],
    ]);
    side(
      [
        [8, 34, 33, 2.5],
        [5, 37.3, 37, 2.86],
        [2, 37.7, 40, 2.1],
        [0.5, 34, 45, 1.86],
      ],
      0.88,
    );
    side(horn(s), 0.92);
    side(
      [
        [10, 27, 33, 1.96],
        [16, 30, 29, 1.55],
        [20, 34, 24, 0.32],
      ],
      0.83,
    );
    // A long upper jaw and the mandible lying open on the silt.
    side(
      [
        [10.3, 25, 46, 3.2],
        [9.14, 24.14, 50, 2.79],
        [6.12, 21.73, 56, 2.63],
        [3.1, 20.74, 62, 2.21],
        [0, 20.63, 65, 1.92],
      ],
      1,
    );
    side(
      [
        [8.9, 32, 45, 2.57],
        [6.17, 30, 50, 2.01],
        [3, 25.94, 56, 1.81],
        [0.8, 21, 63, 1.52],
      ],
      0.88,
    );
    side(
      [
        [10, 21, 34, 2.53],
        [11.75, 13, 36, 3.47],
        [10.82, 6, 41, 2.64],
        [8.57, 3.46, 49, 2.12],
        [4.13, 2.41, 59, 1.97],
        [0, 3.5, 64, 1.25],
      ],
      0.83,
    );
    for (let j = 0; j < 8; j++) {
      const z = 47 + j * 2.23,
        x = 10 - (z - 47) * 0.48,
        h = 24.32 - (z - 47) * 0.218;
      const l = j === 1 || j === 6 ? 7.59 : 3.46 + 1.21 * cos(j * 4 + s);
      if (!(s > 0 && j === 4))
        side(
          [
            [x, h, z, 1.12],
            [x - 0.19, h - l * 0.52, z + 0.18, 0.86],
            [x - 0.8, h - l, z - 0.67, 0.094],
          ],
          1.14,
          3,
        );
      if (j < 7)
        side(
          [
            [x, 3.93, z + 1, 1.01],
            [x - 0.14, 5.2, z + 1, 0.73],
            [x - 0.49, 6.42 + 0.86 * sin(j * 2), z + 0.64, 0.096],
          ],
          1.04,
          3,
        );
    }
    // Remains of a pair of fins, almost buried.
    for (let j = 0; j < 5; j++)
      bone(
        [
          [s * 17, 2, 19, 1.42],
          [s * (24 + j), 0.91, 15 - j, 1.01],
          [s * (30 + j * 2), 0.34, 6 - j * 1.8, 0.17],
        ],
        0.7,
        4,
      );
  }
  return pieces;
}

export function fossilContact(x, y, z, r = 0) {
  x -= bed.x;
  y -= bed.y;
  z -= bed.z;
  if (abs(x) > 44 || y > 61 || y < -8 || abs(z) > 78) return false;
  for (const {
    points,
    bounds: [bx, by, bz],
  } of skeleton()) {
    if (x < bx[0] - r || x > bx[1] + r || y < by[0] - r || y > by[1] + r || z < bz[0] - r || z > bz[1] + r)
      continue;
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1],
        b = points[j],
        u = b[0] - a[0],
        v = b[1] - a[1],
        w = b[2] - a[2];
      const dx = x - a[0],
        dy = y - a[1],
        dz = z - a[2];
      const t = clamp((dx * u + dy * v + dz * w) / max(0.00001, u * u + v * v + w * w));
      const radius = r + a[3] + t * (b[3] - a[3]);
      if ((dx - t * u) ** 2 + (dy - t * v) ** 2 + (dz - t * w) ** 2 < radius ** 2) return true;
    }
  }
  return false;
}
