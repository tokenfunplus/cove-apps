import { crest, armor } from './carapace.js';
import { footprint, plume, gate, petrels, diffusion } from './alpine-art.js';
import {
  Batch,
  sweep,
  surface,
  randomStream,
  finish,
  group,
  cone,
  egg,
  pole,
  pebble,
  hoop,
  sides,
  tau,
  ice,
  flecks,
  T,
} from './wonder-art.js';
import { weathered } from './patina.js';
import { lathe, section } from './relief-sculpt.js';
const { cos, sin, PI, max, min, hypot } = Math;
export function pilots(g, map, height) {
  const b = new Batch(),
    lights = [];
  const birds = petrels(g);
  gate(g, b, height);
  weathered(g, b, 0.64, 0.09);
  const ash = 0x617282,
    coal = 0x283e4a,
    pale = 0xa4b3b6,
    silver = 0x889a9c,
    verdigris = 0x416f72,
    bronze = 0xc28a4b;
  for (const s of sides) {
    const elder = s === -1;
    const statue = group(g, 475 + s * 63, 244, -2274);
    statue.rotation.y = -s * 0.982;
    // Both figures were quarried from the same bed of slate.
    for (let i = 0; i < 5; i++) {
      const r = 24 - i * 1.1;
      b.add(pole, 0, 2 * i - 1, 0, r, 2.34, r, i % 2 ? silver : coal);
    }
    for (let i = 0; i < 28; i++) {
      const a = (i * tau) / 28;
      b.at(0, 0, 0, a, () => {
        const h = 7 + 7 * sin(i * 8.73);
        b.add(pebble, 0, h * 0.33 - 13, 21, 3.49, 18 + h, 3.78, i % 3 ? ash : silver, 0, 0.13, 0, -0.21);
        b.box(0, 4.3, 21.6, 1.36, 1.36, 1.1, bronze, 0, PI / 4);
      });
    }
    // Inset bronze seams and shadow gaps separate the stone courses.
    for (let i = 0; i < 22; i++) {
      b.at(0, 2, 0, (i * tau) / 22, () => {
        b.box(0, 0, 22.6, 5.74, 3.82, 1.78, i % 3 ? coal : ash);
        for (const d of sides) b.beam([0, 1.32, 23.52], [d * 2.42, -0.3, 23.52], 0.23, 0.22, bronze);
        b.box(0, -0.34, 23.57, 1.22, 1.22, 0.26, verdigris, 0, 0.785);
      });
    }
    // A heavy cloak flares over the plinth, with pleats cut into the silhouette.
    lathe(
      b,
      [
        [4, 19, 17, 0],
        [14, 17, 14, 0],
        [46, 12, 10, 0],
        [57, 14, 11, 0],
        [71, 18.3, 11, 0],
        [77, 12, 9, 0],
        [86, 7, 6, 0],
      ],
      ash,
      (a, y) => [1.29 * cos(14 * a + 0.019 * y + 0.7 * sin(6 * a)) + 0.52 * cos(25 * a), 0.78 * cos(8 * a)],
      40,
      96,
    );
    for (const d of sides) {
      const rib = (points, r, color, n = 10) =>
        sweep(
          b,
          points.map(([x, y, z]) => [x * d, y, z]),
          r,
          color,
          n,
        );
      for (let j = 0; j < 6; j++) {
        const yaw = 0.23 + j * 0.44;
        rib(
          [
            [7 * sin(yaw), 69, 8 * cos(yaw)],
            [10 * sin(yaw), 52, 10 * cos(yaw)],
            [13 * sin(yaw), 30, 12 * cos(yaw)],
            [19 * sin(yaw), 7, 15 * cos(yaw)],
          ],
          [0.16, 1.1, 1.2, 0.26],
          silver,
          7,
        );
      }
      b.at(0, -11, 0, 0, () => {
        const arm = [
          [12, 80, 0],
          [18, 68, 2],
          [19, 50, 9],
          [13, 51, 16],
          [7, 57, 21],
        ];
        rib(arm, [8, 7.5, 6.15, 5.61, 3.42], coal, 22);
        for (let k = 0; k < 6; k++) {
          const f = cos(k * 0.6),
            r = sin(k * 0.6);
          rib(
            [
              [10 + 5 * f, 81, 3 * r],
              [17 + 6 * f, 69, 2 + 6 * r],
              [18 + 5 * f, 50, 10 + 5 * r],
              [12 + 3 * f, 52, 15 + 4 * r],
            ],
            [1.9, 1.8, 1.52, 0.08],
            ash,
            9,
          );
        }
        rib(
          [
            [14, 50.8, 15],
            [11, 52.2, 17.7],
            [7.7, 55.8, 20.8],
          ],
          [5.95, 5.71, 4.91],
          verdigris,
          20,
        );
        for (const t of [0, 0.28, 0.89]) {
          const x = 12.6 - t * 4.8,
            y = 51.22 + t * 4.2,
            z = 16.35 + t * 4.25;
          rib(
            [
              [x + 0.3, y - 0.22, z - 0.2],
              [x - 0.3, y + 0.22, z + 0.2],
            ],
            [6.11 - t, 6.07 - t],
            bronze,
            22,
          );
        }
        rib(
          [
            [10, 54.2, 19.4],
            [7, 56, 21],
            [3.52, 56.4, 23],
          ],
          [3.7, 3.29, 2.77],
          silver,
          15,
        );
        for (let j = 0; j < 4; j++) {
          const y = 56.21 + j * 1.13,
            z = 25.08 - 0.42 * j,
            x = 1 + j * 0.61;
          rib(
            [
              [6.38, y - 0.9, z - 1],
              [4.05, y - 0.33, z],
              [x, y + 0.32, z - 0.24],
              [x - 0.51, y + 1.03, z - 0.9],
            ],
            [1.08, 0.86, 0.71, 0.5],
            pale,
            10,
          );
        }
        rib(
          [
            [8.3, 56.3, 21.7],
            [7.1, 60.6, 22.1],
            [5.12, 61.4, 22.8],
          ],
          [1.37, 1.22, 0.45],
          pale,
        );
      });
      // Long interlocked folds hang over a recessed woven border.
      for (let i = 0; i < 6; i++) {
        const a = 0.34 + i * 0.39,
          dx = sin(a),
          dz = cos(a);
        const line = (u, h, v) => [d * u * dx, h, v * dz];
        crest(
          b,
          [
            line(14, 61, 11),
            line(13.9, 48, 12),
            line(16.13, 29, 14.7),
            line(18.71, 17, 16),
            line(20.34, 7, 18.1),
          ],
          [0.31, 1.77, 2.02, 2.52, 0.24],
          i % 2 ? coal : ash,
          [1, 0, 0],
          0.81,
          0.11,
          11,
          14,
        );
        if (i % 2 === 0)
          rib(
            [
              [16 * dx, 35, 14.1 * dz],
              [16.8 * dx, 24, 15.69 * dz],
              [19.3 * dx, 15, 17.9 * dz],
              [19.9 * dx, 10, 18.6 * dz],
            ],
            [0.08, 0.37, 0.5, 0.08],
            bronze,
          );
      }
      // Repeated folds around the shoulder fasteners.
      for (let k = 0; k < 5; k++)
        rib(
          [
            [7, 79, -4],
            [18 + k * 0.78, 72 - k, 0],
            [18 + k * 0.55, 69 - 1.5 * k, 7],
            [11, 68 - k * 1.9, 11.2],
            [0.25, 61 - 2 * k, 12],
          ],
          [2.81, 2.28, 1.8, 1.43, 0.48],
          k === 4 ? bronze : k % 2 ? silver : verdigris,
        );
      b.add(egg, 13 * d, 69.6, 10.2, 3.03, 3.03, 1.6, coal);
      b.add(hoop, 13 * d, 69.6, 11.31, 2.48, 2.48, 2.5, bronze);
      b.box(13 * d, 69.6, 11.75, 2.03, 2.03, 1, bronze, 0, PI / 4);
    }
    // The older pilot wears an iron nasal helm. His companion wears a deep hood.
    lathe(
      b,
      [
        [77, 3.2, 3.7, 3],
        [80, 5.28, 5.8, 3.8],
        [85, 7.3, 7.4, 2.8],
        [89, 7.66, 7.12, 2.7],
        [94, 7.5, 7.36, 2.1],
        [101, 5, 6, 1],
        [103, 0.1, 0.1, 1],
      ],
      pale,
      (a, y) => [0.35 * cos(a * 5), -0.68 * cos(a)],
      28,
      48,
    );
    b.add(egg, 0, 94, -3, 12, 12.93, 10.9, coal);
    lathe(
      b,
      [
        [85, 0.4, 0.41, 12.55],
        [85.7, 1.32, 1.81, 11.76],
        [87, 0.9, 2.2, 11.21],
        [91, 0.86, 1.6, 9.53],
        [94, 1.22, 1.03, 8.3],
      ],
      pale,
      undefined,
      13,
      10,
    );
    for (const d of sides) {
      const strand = (points, r, c, n = 10, flat = 1) =>
        sweep(
          b,
          points.map(([x, y, z]) => [x * d, y, z]),
          r,
          c,
          n,
          21,
          flat,
        );
      strand(
        [
          [0.81, 88.4, 10.53],
          [2.42, 88.3, 9.62],
          [4.1, 88.6, 8.75],
          [6.22, 89.6, 7.23],
        ],
        [0.12, 0.65, 0.64, 0.1],
        coal,
        12,
        0.72,
      );
      strand(
        [
          [0.23, 90.1, 10.19],
          [2.68, 90.9, 10.23],
          [4.81, 91.33, 8.9],
          [7.21, 90.5, 6],
        ],
        [0.64, 1.42, 1.22, 0.51],
        silver,
      );
      strand(
        [
          [1.13, 87.2, 10.24],
          [3.57, 86.8, 9.31],
          [6.48, 88.36, 7.5],
        ],
        [0.15, 0.72, 0.32],
        pale,
      );
      strand(
        [
          [0.13, 82.92, 10.96],
          [1.41, 82.87, 10.8],
          [2.62, 82.79, 9.92],
        ],
        [0.23, 0.22, 0.04],
        coal,
      );
      // Cut brows, cheek ridges and a deep, closed eyelid.
      strand(
        [
          [0.63, 89.01, 10.38],
          [2.5, 89.3, 10.32],
          [4.81, 89.91, 9.25],
          [6.5, 90.7, 7.45],
        ],
        [0.12, 0.43, 0.37, 0.09],
        coal,
        10,
      );
      strand(
        [
          [1.69, 85.82, 10.29],
          [3.87, 86.29, 9.57],
          [6.11, 87.86, 8.22],
          [7.36, 88.7, 6.39],
        ],
        [0.16, 0.68, 1.03, 0.33],
        silver,
      );
      for (let i = 0; i < 5; i++) {
        const y = 76 + i * 1.39;
        strand(
          [
            [7.9, y + 9.1, 4.9],
            [8.55, y + 4.2, 6.51],
            [11, y - 1.8, 8.39],
            [15 + i * 0.6, y - 8, 10.4],
            [19 + i * 0.56, y - 12, 8.21],
          ],
          [0.35, 1.14, 1.8, 2.15, 0.08],
          i === 4 ? bronze : i % 2 ? coal : silver,
          9,
        );
      }
      if (elder) {
        for (let i = 0; i < 6; i++) {
          const a = 0.57 + i * 1.17;
          strand(
            [
              [a, 81 + i, 9.35 - 0.36 * i],
              [a * 1.04, 78, 10.41 - 0.3 * i],
              [a * 0.84 + 1.3, 73, 12.52 - 0.24 * i],
              [a * 0.36, 65 + i * 1.2, 15 - 0.58 * i],
            ],
            [1.42, 1.89, 1.53, 0.11],
            i % 2 ? silver : ash,
          );
        }
        strand(
          [
            [0.03, 84.13, 11.96],
            [2.69, 84.07, 11.47],
            [5.01, 81.57, 11.58],
            [7, 78.21, 9.7],
          ],
          [0.6, 1.16, 1.35, 0.07],
          silver,
          14,
        );
      }
      for (let i = 0; i < 4; i++) {
        strand(
          [
            [0.12, 102 + i, -1],
            [8 + i, 96, 3 - i * 2],
            [9 + i, 84, 4 - i * 2],
            [12 + i, 76, 3 - 2 * i],
            [19 + i, 66, 2 - 2 * i],
          ],
          [3.54, 3.79, 3.95, 5.25, 2.1],
          i % 2 ? ash : coal,
        );
      }
      if (!elder)
        for (let j = 0; j < 3; j++) {
          const plait = Array.from({ length: 34 }, (_, k) => [
            d * (7.6 + k * 0.043 + 0.95 * cos(k * 0.98 + (j * tau) / 3)),
            91 - k * 0.78,
            6.09 + 0.17 * k + 0.89 * sin(k * 0.98 + (j * tau) / 3),
          ]);
          sweep(b, plait, 1, j === 1 ? pale : silver, 8, 67);
        }
      // Heavy arched brow framing the face. One helmet has raven pinions.
      strand(
        [
          [0, elder ? 94 : 99, 11],
          [6.32, 94, 9],
          [8.77, 88, 6.23],
          [10, 78, 6.47],
          [14.2, 72, 8],
        ],
        [1.44, 1.51, 1.33, 2.1, 0.24],
        bronze,
      );
      if (elder)
        for (let k = 0; k < 5; k++) {
          strand(
            [
              [6, 95 - k, 3],
              [11 + k * 0.7, 99 - k, 2],
              [15 + k, 107 - k * 1.5, 1 - k],
              [16 + k * 1.36, 117 - k * 2.56, -3 - k],
            ],
            [2.1, 2.45, 1.98, 0.06],
            k % 2 ? ash : silver,
            9,
          );
        }
    }
    lathe(
      b,
      [
        [93, 10.51, 10.11, 0],
        [96, 11, 10.75, 0],
        [101, 9.3, 10.07, -0.89],
        [106, 5.53, 6.61, -1.6],
        [elder ? 112 : 108, 0.05, 0.1, -1.8],
      ],
      elder ? verdigris : ash,
      (a, y) => [0.51 * cos(9 * a), elder ? 0 : 3 * cos(a) * max(0, 1 - (y - 93) * 0.091)],
      24,
      66,
    );
    if (elder)
      sweep(
        b,
        [
          [0, 88, 12.15],
          [0, 94, 11.37],
          [0, 100, 10.37],
          [0, 107, 4.9],
          [0, 111, 0.2],
        ],
        [0.61, 0.93, 1.09, 0.86, 0.15],
        bronze,
      );
    else b.box(0, 96.3, 11.92, 2.3, 2.3, 1.45, verdigris, 0, PI / 4);
    // Openwork beacon, with a separate slowly breathing flame behind the ribs.
    b.at(0, -11, 0, 0, () => {
      for (const [y, r, h] of [
        [59, 7.42, 1.08],
        [60.3, 6.73, 1.63],
        [61.37, 5.92, 0.41],
        [72.21, 5.96, 0.73],
        [73.02, 6.57, 0.91],
      ]) {
        b.add(pole, 0, y, 22, r, h, r, h < 1 ? bronze : coal);
      }
      for (let j = 0; j < 8; j++) {
        b.at(0, 0, 22, ((j + 0.5) * tau) / 8, () => {
          sweep(
            b,
            [
              [0, 60.5, 5.5],
              [0, 66.1, 6.43],
              [0, 72.36, 5.33],
            ],
            [0.48, 0.29, 0.47],
            verdigris,
            8,
          );
          b.box(0, 62, 5.8, 1.37, 1.37, 0.38, bronze, 0, 0.78);
        });
      }
      b.add(cone, 0, 75.47, 22, 6.8, 4.15, 6.8, verdigris);
      b.add(egg, 0, 77.2, 22, 1.08, 1.5, 1.08, bronze);
    });
    // Radial bosses and inlaid stars are visible from the arch or the air.
    for (const d of sides) {
      b.at(13 * d, 69.6, 12, 0, () => {
        for (let i = 0; i < 10; i++) {
          const a = (i * tau) / 10;
          b.add(egg, 1.81 * sin(a), 1.81 * cos(a), 0, 0.26, 0.63, 0.33, i % 2 ? verdigris : bronze, 0, -a);
        }
        b.add(egg, 0, 0, 0.47, 0.82, 0.82, 0.45, verdigris);
      });
      for (let j = 0; j < 6; j++) {
        const dx = 7.1 + j * 2.2,
          h = 68.4 - 0.41 * j;
        b.at(d * dx, h, 13.27 - 0.31 * j, 0, () => {
          b.add(hoop, 0, 0, 0, 0.68, 0.91, 0.82, bronze);
          b.add(egg, 0, -1.22, 0, 0.38, 0.78, 0.46, j % 2 ? silver : bronze);
        });
      }
    }
    armor(statue, b, 0.52, 0.26);
    const flame = group(statue, 0, 55.37, 22);
    lathe(
      b,
      [
        [-4, 0.1, 0.1, 0],
        [-2.7, 2.82, 2.8, 0],
        [0, 3.29, 3.28, 0],
        [2, 2.09, 2.09, 0],
        [5.44, 0.12, 0.1, 0],
      ],
      ice,
      undefined,
      12,
      13,
    );
    finish(flame, b, null, { emissive: elder ? 0xc78937 : 0x68c2db });
    const bloom = diffusion(statue, elder ? 0xffbd56 : 0x67f6ff, 0, 55.63, 26.63, 32, 34, 0.52);
    lights.push({ flame, bloom });
  }
  return (p) => {
    birds(p.time);
    lights.forEach(({ flame, bloom }, i) => {
      const pulse = sin(2.4 * p.time + i);
      flame.scale.y = 1 + 0.082 * pulse;
      bloom.material.uniforms.density.value = 0.52 + 0.09 * pulse;
    });
  };
}
export function crab(g, map, height) {
  const b = new Batch(),
    mantle = group(g),
    joints = [],
    pincers = [],
    rng = randomStream(1706);
  const drift = spindrift(g, 0, 0, -25, 44);
  const bodyShade = footprint(g, 0, 0, -19, 88, 65, 0, 0.91);
  const abyss = 0x101925,
    shell = 0x443938,
    granite = 0x554f4d,
    iron = 0x414952,
    oxblood = 0x6b3223,
    umber = 0x834532,
    rust = 0x9a5940,
    ochre = 0xb59169,
    edge = 0x928877;
  const colors = [0x714033, 0x5a3d35, 0x623829, 0x874830, 0x734837];
  const arr = (s, list) => list.map(([x, y, z]) => [s * x, y, z]);
  const spine = (p, q, r, w, c) => crest(b, [p, q, r], [w, w * 0.68, 0.012], c, [1, 0, 0], 0.78, 0.092, 8, 7);
  // Broad convex carapace, narrowing at the mouth. Plates overlap at the
  // branchial chambers and merge into a row of swept lateral spines.
  lathe(
    b,
    [
      [-6, 5, 6, -1],
      [-4, 13.8, 9.8, -0.45],
      [-1, 18, 12, 0],
      [2.4, 20.6, 13.7, 0.1],
      [4.1, 20.1, 14, 0.1],
      [7.4, 17.6, 12, -0.5],
      [10.5, 12, 9, -1],
      [12.5, 5.4, 4, -1.8],
      [12.8, 0.1, 0.1, -2],
    ],
    shell,
    (a, y) => [
      0.88 * cos(4 * a) + 0.29 * cos(12 * a) + 0.22 * sin(17 * a + y),
      0.46 * cos(7 * a) + 0.23 * sin(14 * a + y * 0.54),
    ],
    42,
    96,
  );
  for (let i = 0; i < 6; i++) {
    const z = 8.6 - 2.39 * i,
      w = 10.4 + i * 0.28,
      y = -3.62 - i * 0.31;
    crest(
      b,
      [
        [-w, y + 2, z - 1],
        [-w * 0.52, y, z],
        [0, y - 0.54, z + 0.81],
        [w * 0.52, y, z],
        [w, y + 2, z - 1],
      ],
      [0.1, 1.24, 1.5, 1.24, 0.1],
      i % 2 ? granite : 0x60483b,
      [0, 1, 0],
      1.47,
    );
  }
  for (let j = 0; j < 36; j++) {
    const a = (tau * j) / 36,
      x = 19.3 * sin(a),
      z = 13.32 * cos(a),
      l = 1.93 + 3.4 * Math.abs(sin(a)) + 0.83 * rng();
    b.at(x, 0, z, a, () => {
      const v = sin(a) * 2.17;
      crest(
        b,
        [
          [0, 1.9, -1.6],
          [0, 2.6, 0.79],
          [v * 0.5, 2.97, 1.7],
          [v, 3.3 + rng(), l],
        ],
        [1.96, 1.78, 1.29, 0.03],
        j % 2 ? iron : granite,
        [1, 0, 0],
        0.66,
      );
      crest(
        b,
        [
          [-0.5, 6.5, -2.1],
          [0.33, 5.1, -0.5],
          [0.21, 3.76, 0.97],
          [v * 0.78, 3.84, l - 0.1],
        ],
        [1.46, 1.92, 1.38, 0.013],
        colors[j % 5],
        [1, 0, 0],
        0.96,
      );
      sweep(
        b,
        [
          [-1.81, 1.62, 0.46],
          [-0.23, 1.44, 1.41],
          [1.62, 2.09, 0.93],
        ],
        [0.08, 0.26, 0.067],
        ochre,
        6,
        8,
      );
    });
  }
  for (let j = 0; j < 103; j++) {
    const a = j * 2.4,
      r = Math.sqrt(j / 103),
      x = 15.9 * r * sin(a),
      z = -1 + 11.1 * r * cos(a),
      y = 12.2 - 4.14 * r * r;
    const w = 1.4 + 1.41 * rng(),
      h = rng() * 2.6 + 1;
    b.add(pebble, x, y, z, w, h, w * 1.3, j % 2 ? iron : granite, 0, -0.39 * r * sin(a), a);
    if (j % 4 !== 0)
      spine(
        [x, y + 0.1, z],
        [x + 0.13 * x, y + h, z - 0.45],
        [x + x * 0.21, y + h + 1.72 + rng() * 2.21, z - 1.99],
        w * 0.68,
        j % 3 ? 0x5e5955 : edge,
      );
    if (j % 6 === 0) b.add(pebble, x, y + h * 0.85, z, w * 0.81, 0.57, w, 0xb4c7c9);
  }
  for (const s of sides) {
    const rib = (p, rs, c, axis = [0, 1, 0], k = 0.64) => crest(b, arr(s, p), rs, c, axis, k);
    const barb = (p, r, c) => sweep(b, arr(s, p), r, c, 9, 15);
    // Paired mouthparts fold into the shadow under the rostrum.
    rib(
      [
        [0, -0.38, 9],
        [2.82, -0.51, 11],
        [5.23, 0.06, 10.82],
        [10, 2, 10.52],
      ],
      [5.31, 5.87, 5.24, 2.25],
      abyss,
      [0, 1, 0],
      0.76,
    );
    for (let j = 0; j < 6; j++) {
      const x = 1.33 + j * 1.56;
      rib(
        [
          [x, 2.47, 12.84],
          [x + 0.62, 0.17, 14.43],
          [x + 0.28, -2.93, 14.1],
          [x - 1.3, -5.61 + j * 0.42, 12.48],
          [x - 2.94, -6.43 + j * 0.45, 11.38],
        ],
        [1.1, 1.58, 1.33, 0.98, 0.06],
        j % 2 ? umber : granite,
        [s, 0, 0],
        1.18,
      );
      if (j < 4)
        rib(
          [
            [x, 0.62, 14.72],
            [x + 0.22, -1.86, 15.15],
            [x - 0.32, -3.71, 14.78],
            [x - 1.9, -5.09, 13.18],
          ],
          [0.11, 0.4, 0.4, 0.01],
          edge,
          [s, 0, 0],
          1.15,
        );
    }
    for (let j = 0; j < 3; j++) {
      const x = 3 + j * 3.21;
      rib(
        [
          [x, 3.62, 14.27],
          [x, 2.31, 15.41],
          [x - 1, -0.61, 16.28],
          [x - 2.49, -2.5 - j * 0.58, 17.46],
        ],
        [1.2, 1.05, 0.61, 0.025],
        j === 0 ? ochre : 0x72402a,
        [s, 0, 0],
        0.84,
      );
    }
    // Short eye stalks shielded by angular spines. The glint is a pin of amber.
    rib(
      [
        [2.71, 3.19, 12.58],
        [5.79, 3.6, 15.16],
        [8.56, 3.16, 13.6],
        [11.38, 3.49, 11.67],
      ],
      [0.08, 2.59, 2.04, 0.22],
      abyss,
      [0, 1, 0],
      0.99,
    );
    b.add(egg, s * 6.46, 3.77, 16.39, 1.22, 1.14, 1.23, 0x201b18);
    b.add(egg, s * 6.44, 3.64, 17.07, 0.79, 0.63, 0.72, 0xb0410e);
    rib(
      [
        [0.4, 4.28, 15.27],
        [4.9, 5.35, 16.66],
        [8.18, 5.94, 15.91],
        [12.64, 6.27, 13.46],
        [17.16, 8.38, 13.03],
      ],
      [1.02, 1.32, 1.61, 1.83, 0.08],
      umber,
      [0, 1, 0],
      1.47,
    );
    rib(
      [
        [4.01, 2.38, 14.96],
        [6.73, 2.61, 16.46],
        [9.1, 3.36, 15.52],
        [11.89, 4.33, 15.06],
      ],
      [0.09, 0.59, 0.84, 0.05],
      rust,
    );
    for (let i = 0; i < 4; i++) {
      const d = i * 3.15;
      rib(
        [
          [1.26 + d, 4.87, 11.16 - i * 0.98],
          [1.77 + d, 7.28, 12.31 - i * 0.96],
          [3.16 + d, 9.18, 13.14 - i * 0.73],
          [4.81 + d, 9.24 + 1.41 * i, 15.4 - i * 0.63],
        ],
        [1.93, 1.81, 1.16, 0.03],
        i % 2 ? iron : umber,
        [1, 0, 0],
        0.8,
      );
    }
    // Spear-like antennal shafts with a thinner flexible tip.
    barb(
      [
        [8, 1, 13],
        [11, 0.27, 17],
        [14, 1.16, 21.1],
        [17.72, 3.61, 26.81],
        [20.36, 5.62, 31.2],
      ],
      [0.61, 0.41, 0.24, 0.12, 0.025],
      ochre,
    );
    barb(
      [
        [3, 2.1, 14],
        [4.4, 2.51, 18.51],
        [7.84, 4.35, 21.4],
        [10.56, 5.79, 23.67],
      ],
      [0.42, 0.24, 0.13, 0.02],
      rust,
    );
  }
  armor(mantle, b, 1, 0.47);
  for (const s of sides) {
    b.add(egg, 6.43 * s, 3.64, 17.59, 0.493, 0.33, 0.42, 0xffce6c);
    b.add(egg, 6.22 * s, 3.78, 17.94, 0.09, 0.1, 0.09, 0xffedc4);
    diffusion(mantle, 0xf98022, 6.4 * s, 3.64, 17.95, 4.2, 3.56, 0.41);
  }
  finish(mantle, b, null, { emissive: 0xff5116 });
  for (const s of sides) {
    const rib = (p, rs, c, axis = [0, 1, 0], k = 0.73, n = 12) =>
      crest(b, arr(s, p), rs, c, axis, k, 0.119, n);
    for (let i = 0; i < 4; i++) {
      const k = i,
        thigh = group(mantle, 9 * s, 0, -8.76 + 5.64 * i);
      thigh.rotation.y = s * (1.44 - i) * 0.448;
      // Raised knee, heavy coxa, and thin scythe-shaped dactyl.
      rib(
        [
          [1, -2, 0],
          [7.8, 1.81, 0],
          [14.13, 5.51, 0],
          [20, 7.11, 0],
        ],
        [4.11, 3.61, 3.84, 2.66],
        abyss,
      );
      rib(
        [
          [6, 0.71, 0.18],
          [12, 5.17, 0.27],
          [16.92, 7.1, 0.04],
          [21, 8.04, 0.12],
        ],
        [3.26, 4.09, 3.93, 1.33],
        oxblood,
      );
      rib(
        [
          [8, 3.41, 2.34],
          [12, 6.29, 2.82],
          [17.64, 8.32, 2.57],
          [20.61, 8.76, 0.74],
        ],
        [0.12, 0.81, 0.69, 0.12],
        rust,
      );
      b.add(pebble, 20 * s, 7.41, 0, 3.49, 3.24, 3.61, iron, 0, 0.21 * s, 0.34 * s);
      for (let j = 0; j < 4; j++) {
        const x = 10 + j * 3.09;
        rib(
          [
            [x, 4 + j, 0],
            [x + 0.57, 8 + j, 0],
            [x + 3, 12.33 + 0.69 * j, -1],
          ],
          [2.4, 1.62, 0.015],
          j === 3 ? granite : 0x734336,
          [s, 0.07, 0],
          1.1,
        );
      }
      armor(thigh, b, 1.27, 0.34);
      const shin = group(thigh, 20 * s, 7, 0);
      rib(
        [
          [0, 1.1, 0],
          [4.43, -3.4, 0.53],
          [7.21, -8.41, 1.11],
          [9.33, -14, 1.06],
          [10.61, -19.41, 0.83],
          [9.24, -23, 0.36],
        ],
        [2.7, 3.46, 2.39, 1.74, 1.04, 0.032],
        0x242931,
        [s, 0.3, 0],
        0.89,
      );
      rib(
        [
          [-0.8, 1.61, 0],
          [5.34, -3, 0],
          [8.03, -8.11, 0],
          [10.08, -13.7, 0],
        ],
        [2.46, 3.71, 2.64, 0.08],
        granite,
        [s, 0.46, 0],
        0.88,
      );
      rib(
        [
          [1, -1, 1.89],
          [5.87, -4, 2.96],
          [8.1, -8.76, 2.13],
          [9.13, -13.86, 1.35],
        ],
        [0.13, 0.79, 0.48, 0.027],
        rust,
        [s, 0.46, 0],
        0.9,
      );
      for (let j = 0; j < 4; j++) {
        const x = 4.93 + j * 1.8,
          y = -1 - j * 3.27;
        rib(
          [
            [x, y - 1, 0],
            [x + 3.69, y + 1, 0],
            [x + 6.91 - j * 0.52, y + 0.4, -0.81],
          ],
          [1.48, 1.19, 0.031],
          j % 2 ? oxblood : umber,
        );
      }
      armor(shin, b, 1.38, 0.24);
      const shadow = footprint(g, 0, 0, 0, 9.52, 6.85, 0, 0.85);
      const powder = diffusion(g, 0xf3fcff, 0, 0, 0, 1, 1, 0);
      joints.push({ thigh, shin, k, s, shadow, powder, last: 1, age: 5 });
    }
    const arm = group(mantle, s * 9.16, -1.84, 5.42);
    // Heavy, asymmetrical chelae. The palm's outer ridge continues right
    // down the immobile finger. The other finger hinges at a real condyle.
    rib(
      [
        [0, -1, 0],
        [8.6, -3.14, 5.02],
        [16.3, -2.82, 8.57],
        [20.72, -0.64, 12.35],
      ],
      [3.53, 4.16, 4.57, 4.03],
      abyss,
    );
    rib(
      [
        [6.14, -3.6, 4.71],
        [14.75, -2.1, 6.54],
        [20.28, 0.14, 9.16],
        [22.61, 0.41, 14.13],
      ],
      [2.42, 4.41, 5.31, 1.17],
      oxblood,
    );
    rib(
      [
        [19.96, -0.87, 8],
        [20.41, -0.23, 12.52],
        [18.21, 1.63, 17.52],
        [15.72, 1.88, 21.03],
        [12.57, 0.24, 23.84],
        [9.63, -1.86, 25.15],
      ],
      [4.2, 6.65, 7.88, 7.28, 5.77, 3.01],
      0x6e3828,
      [0, 1, 0],
      0.99,
      26,
    );
    rib(
      [
        [21.09, 0.46, 13],
        [18.51, -1.5, 18.6],
        [15.06, -2.57, 22.3],
        [10.21, -3.58, 25.4],
        [5.24, -4.33, 26.54],
        [0.09, -3.34, 27.24],
        [-3.44, -0.02, 27.77],
      ],
      [3.74, 4.72, 4.13, 3.76, 2.53, 1.79, 0.024],
      0x593326,
      [0, 1, 0],
      0.96,
      20,
    );
    rib(
      [
        [7.19, -4.43, 26.26],
        [2.61, -4.41, 26.96],
        [-1.74, -2.58, 27.66],
        [-3.79, 0.94, 27.82],
      ],
      [2.92, 2.48, 1.31, 0.018],
      0x22232a,
    );
    for (let j = 0; j < 5; j++) {
      const x = 1.23 + j * 2.02,
        y = -2.4 + j * 0.41;
      rib(
        [
          [x, y - 1.39, 26.89 - j * 0.29],
          [x - 0.29, y + 0.64, 27 - j * 0.24],
          [x - 0.81, y + 1.71 + 0.95 * cos(j * 3.2), 27.21 - j * 0.24],
        ],
        [1.16, 1, 0.043],
        j % 2 ? 0x927158 : granite,
        [s, 0, 0],
        0.81,
      );
    }
    for (let j = 0; j < 5; j++) {
      const y = -4.11 + 2.27 * j;
      rib(
        [
          [22.09, y * 0.7, 12.73],
          [21.56, y, 19.28],
          [18.61, y + 0.11, 24.28],
          [14.53, y - 0.51, 27.45],
          [10.58, y * 0.63 - 1.49, 27.86],
        ],
        [0.32, 1.24, 1.48, 1.29, 0.036],
        colors[j],
      );
      rib(
        [
          [19.24, y, 23.55],
          [16.58, y + 0.82, 26.49],
          [12.38, y * 0.69, 27.87],
        ],
        [0.03, 0.25, 0.035],
        j % 2 ? ochre : rust,
      );
    }
    for (let j = 0; j < 7; j++) {
      const x = 14.81 + 1.18 * j,
        y = 3.9 - 0.47 * j,
        z = 21.91 - 1.82 * j;
      rib(
        [
          [x, y - 1.5, z],
          [x + 2.22, y + 1.4, z + 0.71],
          [x + 3.41, y + 3.24, z + 0.64],
          [x + 4.93, y + 6.08 - 0.5 * j, z - 0.33],
        ],
        [2.46, 2.23, 1.51, 0.02],
        j % 3 ? granite : umber,
        [0, 0, 1],
        0.76,
      );
    }
    for (let j = 0; j < 42; j++) {
      const a = j * 2.41,
        r = Math.sqrt(j / 42),
        x = 16.21 + 4.69 * r * cos(a),
        y = 1.27 + 6.14 * r * sin(a),
        z = 26.58 + 1.37 * (1 - r * r) - 0.59 * (x - 16.21),
        w = 0.18 + rng() ** 2 * 0.67;
      if (r < 0.91)
        b.add(pebble, s * x, y, z - 0.63, w, w * 0.85, w + 0.83, j % 5 ? umber : edge, 0, 0.51, 0.37 * s);
    }
    // Interleaved seams along the mobile palm, with the strongest wear on its lip.
    rib(
      [
        [6.21, -4.82, 27.91],
        [10.46, -3.68, 28.47],
        [15.83, -2.4, 26.79],
        [20.73, -1.26, 23.86],
      ],
      [0.03, 0.37, 0.28, 0.014],
      0xac6e4a,
    );
    rib(
      [
        [6, -5.21, 27.83],
        [11.21, -4.36, 28.07],
        [16.76, -3.11, 26.2],
        [21.03, -2.14, 23.1],
      ],
      [0.01, 0.19, 0.26, 0.012],
      0x4c2421,
    );
    armor(arm, b, 1.53, 0.28);
    const claw = group(arm, s * 12.81, 3.31, 22.69);
    rib(
      [
        [0.62, 0, -2.31],
        [-1.33, 1.68, 1.12],
        [-5.12, 2.57, 3.77],
        [-9.66, 2.02, 5.34],
        [-13.04, 0.13, 5.81],
        [-15.59, -3.09, 5.42],
      ],
      [4.65, 4.23, 3.37, 2.63, 1.4, 0.04],
      0x83412c,
      [0, 1, 0],
      0.88,
      20,
    );
    rib(
      [
        [-6.14, 2.69, 4.31],
        [-10.71, 1.99, 5.62],
        [-14.19, -0.87, 5.74],
        [-15.58, -4.04, 5.66],
      ],
      [3.05, 2.41, 1.44, 0.023],
      0x25242a,
    );
    for (let i = 0; i < 5; i++) {
      const x = -2.11 - 2.12 * i,
        y = 0.64 + 0.33 * i;
      rib(
        [
          [x, y + 1.07, 2.01 + i * 0.89],
          [x - 0.44, y - 1.81, 2.5 + i * 0.82],
          [x - 0.95, y - 2.74 - 0.95 * cos(i * 3.19), 2.8 + i * 0.67],
        ],
        [0.89, 0.76, 0.03],
        i % 2 ? ochre : 0x80604c,
        [s, 0, 0],
        0.97,
      );
    }
    rib(
      [
        [0, 2.48, 1.81],
        [-3, 4.69, 4.11],
        [-7.71, 5, 5.01],
        [-13, 1.49, 5.44],
      ],
      [0.04, 0.59, 0.51, 0.018],
      rust,
    );
    armor(claw, b, 1.49, 0.26);
    arm.scale.setScalar(s === 1 ? 1.02 : 0.91);
    pincers.push({ arm, claw, s });
  }
  // Each leg transfers its weight for a quarter cycle. Hold planted toes in
  // world coordinates during the other three quarters, independent of sway.
  const foot = new T.Vector3(),
    target = new T.Vector3(),
    normal = new T.Vector3();
  const up = new T.Vector3(0, 1, 0),
    liftAxis = new T.Vector3(),
    ref = new T.Vector3();
  const turn = new T.Quaternion(),
    inverse = new T.Quaternion();
  const stride = 4.72,
    bodyX = (t) => 8 * sin(t * 0.109),
    bodyZ = (t) => -20 + 2.86 * cos(t * 0.119);
  function step(joint, t) {
    const { thigh, shin, k, s } = joint;
    const phase = t / stride + ((k * 2 + (s > 0 ? 3 : 0)) % 8) / 8;
    const f = phase - Math.floor(phase),
      swing = max(0, (f - 0.73) / 0.27);
    const v = swing * swing * (3 - 2 * swing);
    const time = t + (0.365 - f) * stride;
    const x = s * [29, 37, 36, 30][k] + bodyX(time) * (1 - v) + bodyX(time + stride) * v;
    const z = [-41, -29, -8, 8][k] + (bodyZ(time) * (1 - v) + bodyZ(time + stride) * v + 20) * 0.81;
    const r = min(1, 51 / hypot(x, z));
    const floor = height(973 + x * r, -2300 + z * r) - 238;
    const lift = sin(PI * swing) ** 2;
    foot.set(x * r, floor - 0.21 + 3.9 * lift, z * r + 1.53 * lift);
    // Solve the two rigid segments in the vertically bending plane of the knee.
    inverse.copy(mantle.quaternion).invert();
    target.copy(foot).sub(mantle.position).applyQuaternion(inverse).sub(thigh.position);
    const length = target.length();
    const upper = shin.position.length(),
      lower = hypot(9.24, 23, 0.36);
    const along = (length * length + upper * upper - lower * lower) / (2 * length);
    normal.copy(target).normalize();
    liftAxis.copy(up).addScaledVector(normal, -normal.y).normalize();
    const knee = liftAxis
      .multiplyScalar(Math.sqrt(max(0, upper * upper - along * along)))
      .addScaledVector(normal, along);
    joint.yaw ??= thigh.rotation.y;
    thigh.quaternion.setFromAxisAngle(up, joint.yaw);
    ref.copy(shin.position).applyQuaternion(thigh.quaternion).normalize();
    turn.setFromUnitVectors(ref, normal.copy(knee).normalize());
    thigh.quaternion.premultiply(turn);
    target.sub(knee).applyQuaternion(inverse.copy(thigh.quaternion).invert()).normalize();
    shin.quaternion.setFromUnitVectors(ref.set(9.24 * s, -23, 0.36).normalize(), target);
    return floor;
  }

  const burst = flecks(
    g,
    264,
    (i, t) => {
      const { age, powder } = joints[i % 8],
        v = age * (0.94 + 0.43 * sin(8.2 * i)),
        a = i * 6.93;
      if (v > 1) return [0, -36, 0];
      const r = 0.76 + v * (2.54 + 1.35 * cos(6.44 * i));
      return [
        powder.position.x + r * sin(a),
        powder.position.y - 0.22 + v * (1 - v) * (5 + 4 * sin(a * 3)),
        powder.position.z + r * cos(a),
      ];
    },
    0.22,
    0xe6f5ff,
    0.92,
  );
  return (p) => {
    const t = p.time,
      close = 1 - min(1, hypot(p.x - 973, p.z + 2300) / 75);
    mantle.position.set(bodyX(t), 11.6 + 0.31 * sin(t * 1.82) + close * 3.41, bodyZ(t));
    mantle.rotation.y = 0.059 * cos(t * 0.128);
    bodyShade.position.x = mantle.position.x;
    bodyShade.position.z = mantle.position.z;
    mantle.updateMatrix();
    for (const joint of joints) {
      const { shadow, powder } = joint;
      const floor = step(joint, t);
      shadow.position.set(foot.x, floor + 0.043, foot.z);
      shadow.material.uniforms.density.value = 0.79 / (1 + max(0, foot.y - floor));
      const lifting = foot.y - floor;
      if (lifting <= 0 && joint.last > 0) {
        powder.position.set(foot.x, floor + 0.38, foot.z);
        joint.age = 0;
        joint.strike = t;
      }
      if (joint.strike !== undefined) joint.age = (t - joint.strike) * 1.19;
      const v = min(1, joint.age);
      powder.material.uniforms.density.value = 0.73 * (1 - v) ** 2;
      powder.scale.set(2.1 + v * 10, 1.66 + v * 5, 1);
      joint.last = lifting;
    }
    burst(t);
    drift(t);
    for (const { arm, claw, s } of pincers) {
      arm.rotation.x = s * 0.083 + 0.052 * sin(t * 0.59 + s) - close * (s < 0 ? 0.5 : 0.249);
      claw.rotation.z = s * (-0.133 + 0.061 * sin(t * 1.11 + s) - close * (s < 0 ? 0.64 : 0.41));
    }
  };
}
// Section stations of the skull: depth, half breadth, tooth line and bridge.
// Both jaws, teeth, facial planes and shields sample these same stations.
const jaw = [
  [-45, 0.6, 6, 10],
  [-35, 22, 8, 35],
  [-16, 30, 11, 41],
  [1, 25, 11.8, 38],
  [12, 21.6, 9.3, 32],
  [21, 17, 8.4, 27],
  [31, 13.4, 9.7, 21],
  [39, 12.9, 8.4, 18.6],
  [47, 10.7, 7.5, 20.8],
  [52, 7.35, 6.7, 18.2],
  [55.6, 4.6, 4.6, 12.1],
  [57, 0.03, 3.7, 5.3],
];
const slate = 0x354f60,
  iron = 0x273a47,
  under = 0x141c28,
  rime = 0x879f9e,
  shale = 0x4e6773,
  bone = 0xb6aa8e;
const flare = (t) => Math.sign(t) * Math.abs(t) ** 0.65;
function skull(b) {
  // The angular zygomatic arch narrows sharply below the eye.
  surface(b, 72, 87, iron, (u, v) => {
    const z = -45 + 102 * v,
      [w, low, hi] = section(jaw, z);
    const a = tau * u,
      l = sin(a),
      c = cos(a),
      v1 = 0.5 + flare(l) * 0.5;
    const brow = 1 + 0.029 * cos(a * 10) + 0.015 * cos(a * 14 + z * 0.17);
    const x = w * flare(c) * (1 - 0.116 * l) * brow;
    return [x, low + (hi - low) * v1 + 0.39 * sin(13 * a + z * 0.37) * l, z];
  });
  // Recessed mouth and ossified chin. Squeeze the joint close near the hinge.
  for (const j of [0, 1]) {
    surface(b, 54, 65, j ? 0x59615e : 0x110f18, (u, v) => {
      const z = -32 + (j ? 88.4 : 87.8) * v,
        [w, h] = section(jaw, z);
      const a = tau * u,
        lo = j ? -2.4 + max(0, z - 39) * 0.202 : h - 1.98,
        hi = j ? h - 1.08 : h + 2.24;
      const taper = min(1, (1 - v) * 27);
      return [
        (j ? 1.015 : 0.958) * w * flare(cos(a)) * taper,
        (hi + lo) * 0.5 + flare(sin(a)) * (hi - lo) * 0.51,
        z,
      ];
    });
  }
  // Segmented nasal armor, with the ridge running forward into a sharp beak.
  for (let j = 0; j < 12; j++) {
    const z = 48 - j * 5.06;
    surface(b, 16, 7, [slate, 0x4e6571, 0x435d6e][j % 3], (u, v) => {
      const t = 2 * u - 1,
        r = Math.abs(t),
        k = z + 3.39 - 7.16 * v - 2.92 * r;
      const [w, , hi] = section(jaw, k);
      return [w * t * 0.764, hi + (1 - r) ** 1.46 * (3.08 - 2.1 * v + 0.21 * j) - r * r * 1.9, k];
    });
  }
  for (const s of sides) {
    const pts = (p) => p.map(([x, y, z]) => [s * x, y, z]);
    const strip = (p, r, c, n = 9) => sweep(b, pts(p), r, c, n, 12);
    const plate = (p, r, c, ax = [0, 1, 0], depth = 0.54, rough = 0.11, edges = 14, n = 15) =>
      crest(b, pts(p), r, c, ax, depth, rough, edges, n);
    // Orbital hollows and the scaly skin in front of the temple. No exposed eyeball.
    plate(
      [
        [13, 22, 25],
        [18.7, 24, 19],
        [22, 25.37, 13],
        [25, 25.8, 6],
        [27, 27, -2],
      ],
      [0.06, 2.89, 4.07, 3.27, 0.12],
      under,
      [0, 1, 0],
      0.86,
    );
    plate(
      [
        [13, 21, 26],
        [19.3, 21.9, 19],
        [24, 22.06, 12],
        [27, 23.61, 5],
        [34, 27, -7],
      ],
      [0.2, 2.46, 2.82, 2.07, 0.01],
      slate,
    );
    plate(
      [
        [12, 24.4, 28],
        [19.4, 27.53, 20],
        [25, 29.19, 11],
        [32, 33, 1],
        [38, 39, -11],
      ],
      [0.16, 3.42, 4.03, 3.21, 0.01],
      0x61717a,
      [0, 1, 0],
      0.94,
    );
    strip(
      [
        [16, 23.89, 23],
        [21, 24.31, 18],
        [25.62, 24.59, 11],
        [29.14, 26.74, 3],
      ],
      [0.05, 0.53, 0.49, 0.017],
      0x0d1722,
    );
    strip(
      [
        [16, 24.9, 24],
        [21.2, 25.23, 18],
        [25.87, 25.78, 11],
        [30.28, 27.7, 3],
      ],
      [0.08, 0.44, 0.71, 0.01],
      0x97b4b1,
    );
    for (let j = 0; j < 5; j++) {
      const x = 14 + j * 3.64,
        y = 25.04 + j * 2.21,
        z = 25 - j * 7.22;
      plate(
        [
          [x, y, z],
          [x + 4, y + 4.5, z - 4.61],
          [x + 7, y + 7, z - 9],
          [x + 11, y + 10.04 + j * 0.44, z - 18],
        ],
        [2.31, 3.91, 2.39, 0.032],
        j % 2 ? slate : shale,
      );
    }
    // A heavily swept horn pair, a broken secondary tine and a fan of swept
    // cheek spines. Relief runs lengthwise with raised growth rings.
    const main = [
      [12, 31, 4],
      [18.81, 43, -7],
      [28, 50, -20],
      [42, 64, -33],
      [54, 84, -43],
      [51, 111, -56],
    ];
    plate(main, [10.7, 10.1, 8.04, 6.62, 3.82, 0.016], 0x877357, [s, 0, 0], 0.85, 0.17, 32, 69);
    plate(
      [
        [26, 48, -19],
        [35, 56, -26],
        [37, 70, -30],
        [33, 86, -35],
      ],
      [4.1, 3.81, 2.91, 0.02],
      rime,
      [s, 0, 0],
      0.88,
      0.14,
      18,
      31,
    );
    plate(
      [
        [19, 29, -1],
        [33, 35, -14],
        [51, 47, -31],
        [69, 61, -43],
        [79, 87, -48],
      ],
      [7.6, 6.44, 4.76, 2.91, 0.02],
      0x596675,
      [0, 1, 0],
      0.82,
      0.12,
      24,
      56,
    );
    plate(
      [
        [19, 27, -11],
        [33, 33, -24],
        [47, 35, -47],
        [62, 43, -68],
      ],
      [7.82, 6.11, 3.34, 0.012],
      0x73818a,
    );
    for (let k = 0; k < 7; k++) {
      const d = k * 3.61,
        y = 5.93 + d,
        z = 17 - d * 1.39,
        l = 44 + 6 * sin(2.31 * k);
      plate(
        [
          [15, y + 4.54, z],
          [24 + d * 0.21, y + 2.77, z - 6.16],
          [32 + d * 0.28, y + 0.24 * k, z - 13.69],
          [37 + d * 0.35, y + 0.76 * k, z - 24.81],
          [l + d * 0.28, y + 1.64 * k, z - 37],
        ],
        [3.3, 6.14, 5.37, 3.54, 0.021],
        [0x344e5d, 0x455f6d, 0x516776][k % 3],
        [0, 1, 0],
        0.69,
        0.18,
      );
      plate(
        [
          [21 + 0.22 * d, y + 5.4, z - 4],
          [31 + d * 0.27, y + 0.25 * k + 3.87, z - 13],
          [38 + d * 0.31, y + 0.76 * k + 2.67, z - 25],
          [l + d * 0.28, y + 1.64 * k, z - 37],
        ],
        [0.15, 1.44, 0.8, 0.022],
        0x77848a,
      );
    }
    for (let j = 0; j < 3; j++)
      plate(
        [
          [15 + 5 * j, 10 + 6 * j, 23 - j * 3.41],
          [23 + 3.7 * j, 11 + 6 * j, 11 - j * 3.44],
          [34 + 3.7 * j, 10 + 6.25 * j, 1 - j * 2],
          [43 + 3 * j, 9 + 6.96 * j, -8],
        ],
        [0.32, 3.36, 2.46, 0.024],
        j === 0 ? 0x798280 : slate,
      );
    // Chiselled overlapping scales, changing size as they reach the nose.
    const rand = randomStream(631);
    for (let j = 0; j < 7; j++) {
      for (let k = 0; k < 14; k++) {
        const z = 4 + 3.55 * k + 1.75 * (j % 2),
          a = -0.32 + 0.213 * j;
        if ((z < 20 && j > 2) || (z > 39 && j > 2) || z > 51) continue;
        const point = (l, d, t) => {
          const [w, y, h] = section(jaw, d);
          const x = w * flare(cos(l)) * (1 - 0.116 * sin(l));
          return [
            s * (x * (1 + 0.029 * cos(l * 10) + 0.015 * cos(l * 14 + d * 0.17)) + 0.28 + t),
            y + (h - y) * (0.5 + 0.5 * flare(sin(l))) + 0.36 * sin(13 * l + d * 0.37) * sin(l),
            d,
          ];
        };
        const v1 = rand();
        surface(
          b,
          6,
          5,
          [0x42586b, 0x344c59, 0x3e606b, 0x4e636f][Math.floor(v1 * 4)],
          (u, v) => {
            const t = 2 * u - 1,
              r = Math.abs(t),
              d = z + 2.8 - v * (5.71 - 2.3 * r);
            return point(a + t * 0.147, d, (0.27 + 0.59 * v) * (1 - r) - 0.44 * r * r);
          },
          s > 0,
        );
      }
    }
    // A low slit behind a flared, backward-facing nostril. No round button nose.
    plate(
      [
        [6.5, 11.5, 53.65],
        [9.83, 13.16, 50.72],
        [11.92, 14.5, 48.3],
        [12.1, 15.89, 46.39],
      ],
      [0.1, 0.99, 0.68, 0.02],
      0x0b1520,
      [0, 1, 0],
      0.88,
    );
    plate(
      [
        [3.99, 12, 55.31],
        [9.95, 15.78, 50.1],
        [12.38, 17.5, 46.45],
        [15.27, 20.6, 37.7],
      ],
      [0.07, 1.92, 1.86, 0.02],
      0x586976,
      [0, 1, 0],
      0.93,
    );
    plate(
      [
        [5.11, 9.44, 54],
        [10.41, 11.21, 50.54],
        [12.67, 12.68, 46.1],
        [14, 16.2, 41.91],
      ],
      [0.12, 1.12, 1.13, 0.02],
      iron,
    );
    plate(
      [
        [4, 17.6, 48],
        [5.2, 21, 46],
        [5.7, 24.39, 42],
        [6.02, 26.35, 37],
      ],
      [1.91, 1.49, 1.22, 0.025],
      0x7a8382,
      [s, 0, 0],
      0.87,
    );
    // Inset the tooth roots underneath an irregular upper gum, then carve
    // a second set of much shorter interlocking barbs on the lower jaw.
    const gums = [],
      lips = [],
      chin = [],
      radii = [];
    for (let j = 0; j <= 24; j++) {
      const z = 56.39 - 2.22 * j,
        [w, h] = section(jaw, z);
      gums.push([w - 0.16, h - 0.21, z]);
      lips.push([w + 0.56, h + 1.07, z]);
      chin.push([w * 0.96, h - 2.39, z]);
      radii.push(Math.min(1, 0.03 + j * 0.39) * (1 + 0.11 * cos(j * 1.9)));
    }
    strip(
      gums,
      radii.map((v) => v * 0.79),
      under,
      11,
    );
    strip(
      lips,
      radii.map((v) => v * 1.93),
      slate,
      12,
    );
    const lowerEdge = lips.map(([x, y, z], i) => [x + 0.61, y - 1.21 + 0.14 * sin(i * 3), z]);
    strip(
      lowerEdge,
      radii.map((v) => v * 0.61),
      0x394b54,
      10,
    );
    strip(
      chin,
      radii.map((v) => v * 0.67),
      0x546461,
      10,
    );
    for (const [j, z] of [
      51, 49.1, 46.6, 42.67, 39.84, 37.61, 34.58, 31.1, 27.78, 24.9, 21.1, 18.1, 15.6, 12.4,
    ].entries()) {
      const [x, y] = section(jaw, z),
        l = [2.3, 3.1, 5.94, 3.74, 2.53, 2.89, 6.71, 3.47, 2.61, 3.38, 4.7, 2.69, 1.74, 2.31][j],
        r = 0.25 + 0.148 * l;
      if (![0, 5, 10, 13].includes(j))
        plate(
          [
            [x - 0.12, y + 1.61, z],
            [x + 0.63, y - 0.12, z],
            [x + 1.21, y - l * 0.49, z + 0.29],
            [x + 1.16, y - l, z - l * 0.43],
          ],
          [r, r, r * 0.61, 0.019],
          j % 3 ? 0xb5a891 : 0x90866d,
          [0, 0, 1],
          0.73,
          0.05,
          10,
          12,
        );
      if (j % 3 !== 1)
        plate(
          [
            [x * 0.86, y - 4.62, z + 0.25],
            [x + 0.31, y - 3.61, z - 0.73],
            [x + 1.42, y - 4.92, z - 1.91],
            [x + 1.62, y - 6.41, z - 3.83],
          ],
          [1.27, 1.6, 1.04, 0.019],
          j % 3 ? 0x536267 : 0x586872,
          [0, 1, 0],
          0.63,
        );
    }
    for (let j = 0; j < 5; j++) {
      const z = 5.74 - j * 5.3;
      plate(
        [
          [18 + j * 0.86, 29, z],
          [23 + j * 0.57, 35, z - 1.7],
          [25 + j * 0.86, 39 + j * 0.42, z - 7],
          [26 + j * 0.96, 42 + j * 1.42, z - 16],
        ],
        [3.61, 3.68, 2.47, 0.01],
        j % 2 ? shale : slate,
      );
    }
    for (let j = 0; j < 6; j++) {
      const z = 31 - j * 3.71,
        [w, , h] = section(jaw, z);
      plate(
        [
          [w * 0.17, h - 2, z + 2],
          [w * 0.29, h + 2, z],
          [w * 0.39, h + 3.3, z - 3],
          [w * 0.41, h + 5.3, z - 7.8],
        ],
        [1.84, 2.4, 1.66, 0.024],
        j % 2 ? slate : 0x667e85,
      );
    }
    // A crease across the orbital plates makes the closed lid distinct from
    // the much smaller nasal slit. Fine pale scoring follows the old wound.
    strip(
      [
        [16, 22.74, 24],
        [21.7, 23.79, 18],
        [25.3, 24.35, 13],
        [29.16, 25.24, 3.32],
      ],
      [0.04, 0.44, 0.57, 0.05],
      0x162533,
    );
    strip(
      [
        [15.3, 23.43, 24.63],
        [21.51, 24.1, 18],
        [25.3, 24.57, 12],
        [29, 25.41, 4.1],
      ],
      [0.045, 0.17, 0.15, 0.03],
      0x6293a3,
      7,
    );
    for (let i = 0; i < 5; i++) {
      const d = i * 2.04,
        x = 22.16 + d * 0.62;
      plate(
        [
          [x - 2.3, 25, 12 - d],
          [x + 3, 26.9, 9 - d],
          [x + 6, 27.02 + 0.57 * i, 6 - d],
          [x + 10.7, 29 + 1.27 * i, -6 - d],
        ],
        [0.52, 2.1, 2.16, 0.01],
        i % 2 ? shale : 0x445b64,
      );
    }
    // Flecks follow the roots of the horn, becoming sparser toward the tip.
    for (let j = 0; j < 13; j++) {
      const t = j * 0.071,
        x = 13.6 + 12.51 * t,
        y = 34.21 + 14.42 * t,
        z = -4 - 12 * t;
      const a = sin(j * 4.38);
      strip(
        [
          [x - 2, y - 2, z],
          [x - 1.21, y + 0.72, z - 1.12 + a],
          [x + 1.42, y + 1.51, z - 3.6 + a],
        ],
        [0.04, 0.37, 0.04],
        0x849596,
        6,
      );
    }
    // Jagged ice along the shaded cheek.
    for (let j = 0; j < 22; j++) {
      const w = rand(),
        x = 28 + 10 * w,
        y = 6 + 6 * rand(),
        z = 7 - 17 * w;
      strip(
        [
          [x - 1.27, y + 1, z],
          [x, y - 1, z],
          [x + 0.08, y - 3 - 5 * rand(), z - 0.33],
        ],
        [0.65, 0.54, 0.01],
        j % 2 ? rime : 0xcddee3,
        6,
      );
    }
  }
}
// A folded foreleg holds the head against the glacier. Keep the forearm
// embedded in the lee side of the ridge and splay the talons onto the shelf.
function foreleg(g, b) {
  const limb = group(g, -248, 276, -1564);
  const x = [1, 0, 0];
  crest(
    b,
    [
      [-1, 8, -51],
      [-21, 13, -40],
      [-25, 15, -25],
      [-18, 9, -9],
      [-7, 4, 1],
      [-1, 3.84, 6],
    ],
    [17, 16, 14.82, 11, 10, 7],
    iron,
    x,
    0.91,
    0.11,
    24,
    36,
  );
  for (let i = 0; i < 5; i++) {
    const u = i * 4.67;
    crest(
      b,
      [
        [-11 - 0.36 * u, 7, -3 - u],
        [-18 - 0.44 * u, 13, -6 - u],
        [-25 - 0.34 * u, 16, -7.84 - u],
        [-34 - 0.32 * u, 21, -14 - u],
      ],
      [4.5, 5.67, 4.66, 0.02],
      i % 2 ? slate : shale,
      [0, 0, 1],
      0.8,
    );
  }
  crest(
    b,
    [
      [-13, 4, -4],
      [-7, 5.21, 1],
      [-1, 4, 6],
      [1.82, 2, 11],
    ],
    [11.4, 12.1, 12.36, 7.14],
    slate,
    x,
    0.76,
  );
  for (let k = 0; k < 4; k++) {
    const a = (k - 1.5) * 6.05,
      z = 10 - Math.abs(a) * 0.37;
    crest(
      b,
      [
        [a - 6, 5, -1],
        [a - 2, 6.57, z - 5],
        [a, 6.58, z],
        [a + 1.73, 5.64, z + 4],
        [a + 3.51, 4.52, z + 6.94],
      ],
      [3.52, 4.12, 4.13, 3.46, 2.17],
      iron,
      x,
      0.99,
      0.17,
    );
    for (let i = 0; i < 3; i++) {
      const h = a + 0.88 * i;
      crest(
        b,
        [
          [h - 2.33, 8.17, z + 2 * i - 5],
          [h + 2.61, 9.45, z + 2 * i - 3],
          [h + 3.77, 8.4, z + 2 * i - 0.76],
        ],
        [1.38, 1.89, 0.03],
        i % 2 ? slate : shale,
        [0, 0, 1],
        0.62,
      );
    }
    crest(
      b,
      [
        [a + 1.61, 6.6, z + 3],
        [a + 3.11, 5.64, z + 6],
        [a + 4.66, 3.72, z + 8.33],
        [a + 6.81, 0.21, z + 10],
        [a + 7, -1, z + 10.32],
      ],
      [2.51, 2.12, 1.41, 0.4, 0.014],
      0x645945,
      x,
      0.83,
      0.13,
      20,
      25,
    );
    crest(
      b,
      [
        [a + 1.27, 6.46, z + 2.12],
        [a + 2.41, 6.89, z + 3.82],
        [a + 3.41, 6.76, z + 5.14],
        [a + 4.33, 5.51, z + 6.26],
      ],
      [2.54, 2.75, 2.32, 0.18],
      0x344757,
      x,
      0.77,
      0.12,
    );
    crest(
      b,
      [
        [a + 3.29, 6.47, z + 5.1],
        [a + 4.13, 5.82, z + 6.99],
        [a + 5.02, 4.29, z + 8.86],
        [a + 6.76, 0.39, z + 10.16],
      ],
      [0.16, 0.38, 0.26, 0.013],
      0x988469,
      x,
      0.61,
      0.16,
    );
    footprint(g, -248 + a + 6.51, 276, -1564 + z + 10, 7.31, 8.21, 0.24, 0.86);
  }
  armor(limb, b, 0.69, 0.71);
  footprint(g, -249, 276, -1557, 57, 44, 0.58, 0.89);
}
function spindrift(g, x, y, z, r) {
  const clouds = Array.from({ length: 9 }, () => diffusion(g, 0xc8ddee, 0, 0, 0, 1, 1, 0));
  const snow = flecks(
    g,
    493,
    (i, t) => {
      const f = (t * 0.103 + i * 0.3729) % 1;
      return [
        x + (f - 0.5) * r * 2,
        y + 1.33 + sin(f * PI) * (12 + 11.6 * sin(i * 23.03)) + 0.82 * cos(3 * t + i),
        z + r * (0.4 + 0.46 * sin(i * 3.44)) + 3 * cos(i * 67.4 + t),
      ];
    },
    0.19,
    0xf0f7ff,
    0.69,
  );
  return (t) => {
    for (let i = 0; i < clouds.length; i++) {
      const m = clouds[i],
        a = i * 2.37,
        v = (t * 0.059 + i * 0.3781) % 1;
      m.position.set(x + (v - 0.5) * 2 * r, y + 1.79 + 0.78 * sin(t + i), z + 11 + 0.52 * r * cos(a));
      m.scale.set(51 + 13 * cos(a), 7.35 + 2.74 * sin(t + i * 3), 1);
      m.material.uniforms.density.value = 0.22 * sin(PI * v);
    }
    snow(t);
  };
}
export function dragon(g, map, height) {
  const drift = spindrift(g, -215, 276, -1571, 58);

  footprint(g, -204, 276, -1570, 61, 91, 0.54, 0.86);
  footprint(g, -189, 276, -1558, 27, 38, 0.54, 0.76);
  footprint(g, -235, 276, -1582, 53, 63, -0.4, 0.72);

  const b = new Batch();
  const rock = 0x233545,
    moss = 0x354855,
    snow = 0xd6e6ef,
    horn = 0xb69f7e;
  const point = (t) => {
    const x = -215 - 1996 * t,
      z = -1625 + min(1, t * 5) * (99 * sin(15 * t) + 38 * sin(37 * t));
    return [x, height(x, z) - 13, z];
  };
  const line = Array.from({ length: 124 }, (_, j) => point(j / 123));
  sweep(
    b,
    line,
    line.map((_, i) => 41 * (1 - i / 126) ** 0.62),
    rock,
    16,
    268,
  );
  for (let i = 0; i < 122; i++) {
    const [x, y, z] = line[i],
      r = 40 * (1 - i / 124) ** 0.62;
    b.add(pebble, x, y + r * 0.73, z, r * 0.66, r * 0.54, r * 0.75, i % 2 ? moss : rock);
    b.add(pebble, x, y + 1.13 * r, z, r * 0.49, r * 0.25, r * 0.7, snow);
    const rake = 0.71 + 0.22 * sin(i * 1.72);
    sweep(
      b,
      [
        [x, y + r * 0.85, z],
        [x - r * 0.21, y + r * 1.29, z],
        [x - r * rake, y + r * (1.48 + 0.22 * cos(i)), z + 0.1 * r],
      ],
      [r * 0.34, r * 0.178, 0.08],
      i % 3 ? 0xbacbd2 : horn,
      8,
      6,
    );
    for (const s of sides) {
      b.add(
        pebble,
        x,
        y + 0.42 * r,
        z + 0.73 * r * s,
        0.64 * r,
        0.49 * r,
        0.44 * r,
        i % 2 ? 0x3b606b : 0x466776,
        0,
        0.48,
        0,
        0.42 * s,
      );
      b.add(
        pebble,
        x,
        y + 0.72 * r,
        z + 0.76 * r * s,
        0.51 * r,
        0.18 * r,
        0.33 * r,
        snow,
        0,
        0.17,
        0,
        0.39 * s,
      );
    }
  }
  const head = group(g, -215, 276, -1596);
  head.rotation.y = 0.59;
  weathered(g, b, 0.25, 0.08);
  foreleg(g, b);
  skull(b);
  armor(head, b, 0.64, 0.51);
  const vapor = plume(head);
  const breath = flecks(
    head,
    174,
    (i, t) => {
      const v = (0.27 * t + i * 0.3447) % 1;
      return [
        (i % 2 ? -1 : 1) * (11.36 + v * (6 + 3 * sin(i))),
        15.57 + v * (11 + 6 * cos(i)),
        46 + v * (14 + 3 * cos(i * 4.3)),
      ];
    },
    0.39,
    0xe3f7ff,
    0.31,
  );
  return (p) => {
    const t = p.time;
    head.scale.y = 1 + 0.014 * sin(t * 0.56);
    drift(t);
    vapor(t);
    breath(t);
  };
}
