import { sections, profile } from './sections.js';
import { city, halls, piers } from './drowned.js';
import { sculpt } from './reef.js';
import { randomStream } from './valley.js';

const { sin, cos, PI, abs } = Math;
const slate = 0x526980,
  basalt = 0x203552,
  ridge = 0x829199,
  moss = 0x3e7776;
const trim = 0xbf9550,
  gold = 0xeac881,
  lamp = 0x00ffdc,
  coal = 0x08152b;
const turn = PI / 4;

// Bronze edging, shingled roofs and crooked ridge poles echo the stave
// buildings above the water. The interior light survives in a few windows.
export function town() {
  const { block, tube, rock, finish } = sculpt(),
    rand = randomStream(419);
  const bed = city.y;
  for (const { x, z, w, d, h, s } of halls) {
    const base = bed - 0.23;
    const tower = h > 23;
    const levels = tower ? 3 : 2;
    const span = h / levels;
    const tilt = (rand() - 0.5) * 0.081;
    const worn = rand() > 0.68;
    for (let i = 0; i < levels; i++) {
      const foot = base + i * span;
      const y = foot + span * 0.51;
      const a = (w - 0.9 * i) * 0.86,
        b = (d - 0.81 * i) * 0.86;
      block(i % 2 ? basalt : slate, x, y, z, 2 * a, span * 1.1, 2 * b, tilt);
      for (let v of [-1, 1]) {
        for (let l = -1; l <= 1; l++) {
          const lit = rand() > 0.44;
          block(coal, x + l * a * 0.56, y - 0.31, z + b * v, 1.29, span * 0.52, 0.51);
          block(coal, x + a * v, y - 0.31, z + l * b * 0.56, 0.51, span * 0.52, 1.29);
          if (lit) {
            block(lamp, x + l * a * 0.56, y - 0.51, z + (b + 0.28) * v, 0.34, span * 0.34, 0.09);
            block(lamp, x + (a + 0.28) * v, y - 0.51, z + l * b * 0.56, 0.09, span * 0.34, 0.34);
          }
        }
        for (const u of [-1, 1]) {
          block(ridge, x + u * a, y, z + v * b, 0.82, span, 0.85);
          block(trim, x + u * a, y + 0.31 * span, z + v * b, 1.01, 0.34, 1.01);
        }
      }
      const top = foot + span - 0.33;
      block(coal, x, top - 0.93, z, 2 * a + 2.4, 0.5, 2 * b + 2.3);
      block(trim, x, top - 0.72, z, 2 * a + 2.53, 0.21, 2 * b + 2.44);
      for (let side of [-1, 1]) {
        const roof = top - 0.28;
        const angle = side * (i === levels - 1 ? 0.72 : 0.36);
        const rw = b + 1.65;
        block(
          i % 2 ? basalt : moss,
          x,
          roof + rw * 0.5 * Math.tan(abs(angle)),
          z + side * rw * 0.5,
          2 * a + 2.89,
          0.68,
          rw / Math.cos(angle),
          angle,
        );
        for (let k = -1; k <= 1; k += 2) {
          const end = x + k * (a + 1.36);
          const peak = roof + rw * Math.tan(abs(angle));
          tube(trim, [end, roof, z + side * rw], [end, peak, z], 0.158);
          tube(
            ridge,
            [end, roof - 0.1, z + side * rw],
            [end + k * 0.48, roof + 1.01, z + side * (rw + 1)],
            0.32,
            0.063,
          );
          if (i === levels - 1) tube(trim, [end, peak, z], [end + k * 0.89, peak + 1.51, z], 0.21, 0.039);
        }
      }
    }
    if (tower && !worn) {
      tube(slate, [x, base + h, z], [x, base + h + 8, z], 1.63, 0.08);
      tube(lamp, [x, base + h + 6.93, z], [x, base + h + 7.37, z], 0.37, 0.21);
    }
    if (worn)
      for (let i = 0; i < 8; i++)
        rock(
          i % 2 ? basalt : slate,
          x + rand() * 6 - 3,
          base + rand(),
          z - s * (d + rand() * 2),
          2.13,
          0.74,
          1.1,
          rand(),
          i,
        );
  }
  for (const { x, z, h } of piers) {
    block(basalt, x, bed + 0.34, z, 3.8, 2.01, 3.88);
    for (let side of [-1, 1]) {
      block(slate, x, bed + h * 0.5, z, 2.64, h, 2.64, 0, (side * PI) / 8);
      block(coal, x + side * 1.42, bed + h * 0.5, z, 0.11, h * 0.78, 0.68);
      block(trim, x + side * 1.58, bed + h * 0.52, z, 0.14, h * 0.74, 0.099);
      block(trim, x + side * 1.54, bed + h - 2.04, z, 0.35, 1.47, 1.47, turn);
      block(coal, x + side * 1.78, bed + h - 2.04, z, 0.18, 1.12, 1.12, turn);
      block(lamp, x + side * 1.93, bed + h - 2.04, z, 0.18, 0.74, 0.74, turn);
    }
    block(ridge, x, bed + h - 0.25, z, 3.52, 0.64, 3.51);
    block(trim, x, bed + h + 0.14, z, 3.26, 0.19, 3.26);
    for (let i = 0; i < 4; i++)
      rock(slate, x + rand() - 0.5, bed + h + 0.49, z + rand() - 0.5, 0.77, 0.89, 0.91, i, rand(), rand());
  }
  // The old causeway has a narrow open seam leading to the idol.
  for (let i = 0; i < 38; i++) {
    const x = -1263 - 2.57 * i;
    for (let s of [-1, 1]) {
      block(
        i % 3 ? slate : basalt,
        x,
        bed + 0.08,
        city.z + 2.4 * s,
        2.48,
        0.55,
        4.63,
        0.036 * sin(i * 3),
        0,
        rand() * 0.022,
      );
      block(i % 4 === 0 ? lamp : trim, x, bed + 0.38, city.z + 4.21 * s, 2.46, 0.06, 0.127);
      block(basalt, x, bed + 0.23, city.z + 5.2 * s, 2.42, 1.16, 0.68);
      if (i % 3 === 1) {
        block(trim, x, bed + 0.51, city.z + 1.78 * s, 0.19, 0.1, 2.1, 0, turn * s);
        block(lamp, x, bed + 0.53, city.z + 1.78 * s, 0.17, 0.1, 1.6, 0, turn * s);
      }
    }
  }
  return finish();
}

// The effigy is a single kind of weathered stone. The face is relief in
// the surface of the head, with no painted eyes or separate facial parts.
export function effigy() {
  const { surface, finish } = sections();
  const tau = PI * 2,
    sq = (t) => t * t,
    bell = (t) => Math.exp(-t * t);
  function lathe(stations, rows, cols, carve) {
    const start = stations[0][0],
      length = stations.at(-1)[0] - start;
    let prev, shape;
    surface(rows, cols, (u, v) => {
      const h = start + length * u,
        a = tau * v;
      if (h !== prev) {
        shape = profile(stations, h);
        prev = h;
      }
      const [cx, rx, rz] = shape;
      return carve(cx + rx * cos(a), h, rz * sin(a), a);
    });
  }
  lathe(
    [
      [-11, 0, 15, 22],
      [3, 0, 15, 22],
      [4, 0, 14, 21],
      [6, 0, 14, 21],
      [7, 0, 13, 20],
    ],
    16,
    64,
    (x, h, z) => [x, h, z, 0.71],
  );
  // Long, worn pleats cut deeply into the mantle below the hands.
  lathe(
    [
      [5, 0, 13, 20],
      [25, -1, 12, 18],
      [59, -0.9, 10.4, 14],
      [72, -0.1, 11.6, 16],
      [90, 0, 12.2, 21],
      [96, 0, 11.3, 20],
      [101, 0, 9.8, 14],
      [108, 0, 8.7, 9.5],
      [118, 0, 8, 9],
      [121, 0, 0.01, 0.01],
    ],
    84,
    132,
    (x, h, z, a) => {
      const f = a + 0.095 * sin(h * 0.038 + 2 * a) + 0.23 * bell((h - 64) / 24) * sin(2 * a);
      const wave = sin(f * 17 + 0.42 * cos(7 * f)) + 0.49 * sin(26 * f);
      const fold = wave * (0.49 + 0.38 * bell((h - 29) / 33));
      const drape =
        cos((h - 0.46 * abs(z) - 0.008 * sq(z)) * 0.72) * bell((h - 82) / 16) * Math.max(0, cos(a));
      return [x + fold * cos(a) + 0.87 * drape, h, z + fold * sin(a), 0.83 + 0.093 * wave + 0.092 * drape];
    },
  );
  // A bowed head. The shadows under the brows and lids remain visible
  // when the only light is the weak skylight from the surface.
  const face = [
    [102, 8, 0.1, 0.1],
    [103, 7, 4.2, 4.7],
    [106, 5.8, 6.3, 7.64],
    [111, 4.3, 8.46, 9.4],
    [118, 3.45, 10.1, 11.25],
    [124, 3.1, 10.81, 11.52],
    [130, 2.8, 10.5, 10.92],
    [135, 2, 8.9, 9.6],
    [138, 2, 5.72, 6.5],
    [139.6, 2, 0.17, 0.18],
  ];
  lathe(face, 156, 224, (x, h, z, a) => {
    const az = abs(z),
      front = Math.max(0, cos(a)),
      mask = Math.min(1, front * 2.2);
    if (!front) return [x, h, z, 0.46];
    const eye = (az - 4.62) / 3.14,
      line = h - 119.63 - 0.54 * sq(eye) - 0.19 * eye;
    const nest = bell(eye * 0.77) * bell((line - 0.64) / 2.46);
    const brow = bell(eye * 0.77) * bell((line - 3.09 + 0.46 * eye) / 1.23);
    const lid = bell(eye * 1.14) * bell((line - 0.56) / 0.89);
    const seam = bell(eye * 1.27) * bell(line / 0.208);
    const cheek = bell((az - 6.29) / 3.08) * bell((h - 115) / 3.14);
    const bridge = bell(z / (1.09 + 0.084 * Math.max(0, 121 - h))) * bell((h - 117) / 5.49);
    const tip = bell(z / 1.48) * bell((h - 114.88) / 1.33);
    const wing = bell((az - 1.52) / 0.81) * bell((h - 114.25) / 0.74);
    const nostril = bell((az - 1.23) / 0.48) * bell((h - 113.81) / 0.32);
    const crease = h - 110.32 + 0.26 * bell(z / 0.71) + 0.23 * sq(z / 3.36);
    const lips = bell(sq(z / 3.21)),
      lipLine = lips * bell(crease / 0.172);
    const mouth = lips * (0.56 * bell((crease - 0.49) / 0.49) + 0.62 * bell((crease + 0.63) / 0.66));
    const chin = bell((h - 105.64) / 1.77) * bell(z / 4.21);
    x +=
      mask *
      (1.24 * brow -
        1.46 * nest +
        0.96 * lid -
        0.37 * seam +
        0.78 * cheek +
        2.41 * bridge +
        1.56 * tip +
        wing -
        0.39 * nostril +
        mouth -
        0.33 * lipLine +
        0.53 * chin +
        0.18 * bell((az - 3) / 2) * bell((h - 115) / 9));
    const shadow =
      1 -
      0.38 * nest -
      0.53 * seam -
      0.49 * lipLine -
      0.53 * nostril -
      0.23 * bell((h - 113.61) / 0.34) * bell(z / 2);
    const hoodShade = 1 - 0.62 * bell((h - 135) / 5.61) - 0.29 * bell((az - 10.31) / 2.57);
    return [x, h, z, Math.max(0.12, shadow * hoodShade) * (0.48 + 0.52 * front)];
  });
  // The back of the cowl continues down into the shoulder blades.
  lathe(
    [
      [80, -3, 7, 14],
      [95, -4, 9.9, 21],
      [109, -4.4, 10, 15.9],
      [128, -4.35, 10.7, 15.1],
      [138, -1.83, 10.18, 12],
      [144, 0.13, 7.86, 7.5],
      [145.6, 2, 0.1, 0.12],
    ],
    54,
    90,
    (x, h, z, a) => {
      const fold = 0.6 * sin(13 * a + 0.08 * h) * (0.28 + 0.72 * bell((h - 99) / 24));
      return [x + fold * cos(a), h, z + fold * sin(a), 0.74 + 0.14 * fold];
    },
  );
  const rim = [
    [0, 92, 18.94, 5.2, 3.24],
    [0.22, 107, 14.1, 8.8, 3.44],
    [0.5, 125, 13.38, 10.26, 2.86],
    [0.68, 135, 11.68, 12.46, 2.64],
    [0.86, 141.12, 6.51, 12.5, 2.39],
    [1, 142.8, 0, 11.72, 2.32],
  ];
  for (const side of [-1, 1]) {
    // The plain folded edge frames the recessed face and meets the
    // continuous hood behind it. The crown has no emblem or trim.
    surface(68, 48, (u, v) => {
      const [h, w, lip, r] = profile(rim, u);
      const a = tau * v;
      const bend = Math.max(0, Math.min(1, (u - 0.49) * 2.08)) * PI * 0.5;
      const roll = (r + 0.14 * cos(a * 4) + 0.27 * cos(a * 3 + 0.7)) * sin(a);
      const drape = 0.5 - 0.5 * cos(a);
      return [
        lip - (lip + 7.2) * drape,
        h + roll * sin(bend) - drape * 0.53,
        w * side + side * roll * cos(bend),
        0.8 + 0.15 * sin(a) + 0.096 * cos(3 * a),
      ];
    });
    // Bell sleeves curve forward, gathering around the wrists.
    surface(52, 56, (u, v) => {
      const a = tau * v;
      const [cx, cz, rx, rz] = profile(
        [
          [0, 3, 16, 0.1, 0.1],
          [0.09, 4, 15.7, 6, 6.5],
          [0.31, 5, 17.4, 9, 7.7],
          [0.59, 4, 17, 9, 7.8],
          [0.87, 0.2, 15.6, 7.3, 7.3],
          [1, 0, 13, 0.2, 0.2],
        ],
        u,
      );
      const fold = 0.58 * sin(9 * a + u * 1.66) + 0.24 * sin(14 * a + u * 0.92);
      return [
        cx + (rx + fold) * cos(a),
        40 + 59 * u + 2.3 * sin(a) * sin(u * PI),
        side * (cz + (rz + fold) * sin(a)),
        0.79 + 0.21 * fold,
      ];
    });
    surface(44, 50, (u, v) => {
      const a = tau * v,
        s = sin(a),
        c = cos(a);
      const [cx, cy, cz, rx, rz] = profile(
        [
          [0, 4, 49, 16, 2, 5],
          [0.21, 8, 55, 16, 8.6, 8.2],
          [0.53, 12, 63, 13, 7.9, 7.6],
          [0.89, 15.72, 74, 7.69, 5.89, 5.76],
          [1, 16, 76, 6.42, 5.54, 5.34],
        ],
        u,
      );
      const fold = cos(a * 9 + u * 2.45) * 0.51 + sin(14 * a) * 0.13;
      return [
        cx + (rx + fold) * c,
        cy - c * 3.4 + s * 3.6,
        side * (cz + (rz + fold) * s),
        0.81 + 0.25 * fold,
      ];
    });
    // Return the lip of the sleeve into the wrist. This closes the
    // visible edge when the rider looks down from above the hands.
    surface(5, 50, (u, v) => {
      const a = tau * v,
        s = sin(a),
        c = cos(a),
        fold = cos(a * 9 + 2.45) * 0.51 + sin(14 * a) * 0.13;
      const radius = 1 - 0.78 * u;
      return [
        16 + (5.54 + fold) * c * radius,
        76 + (-c * 3.4 + s * 3.6) * radius - u * 2.12,
        side * (6.42 + (5.34 + fold) * s * radius),
        0.71 - u * 0.39,
      ];
    });
    // Two still hands meet below the chin. Fingers lie along the centre
    // plane, leaving only a narrow groove between the palms.
    function palm(rows, stations, shade) {
      surface(rows, 24, (u, v) => {
        const [h, cx, cz, rx, rz] = profile(stations, u);
        return [cx + rx * cos(tau * v), h, side * (cz + rz * sin(tau * v)), shade];
      });
    }
    palm(
      38,
      [
        [0, 67, 13.2, 9, 3.12, 3.1],
        [0.26, 76, 15.61, 6, 3.96, 3.62],
        [0.58, 81, 16.48, 3.21, 4.7, 3.17],
        [0.84, 86, 16.91, 1.84, 4.5, 1.8],
        [1, 89, 16.45, 1.61, 0.7, 0.7],
      ],
      0.85,
    );
    for (let j = 0; j < 4; j++) {
      const x = 13.74 + 2.08 * j,
        h = [94.9, 96.1, 95.07, 92.36][j];
      palm(
        26,
        [
          [0, 82, x - 0.7, 2.74, 1.54, 2.1],
          [0.3, 86.45, x, 1.64, 1.26, 1.63],
          [0.61, 90, x, 1.25, 1.04, 1.18],
          [0.9, h - 0.86, x - 0.43, 0.93, 0.92, 0.98],
          [1, h, x - 0.67, 0.89, 0.08, 0.08],
        ],
        0.88 - 0.028 * j,
      );
    }
    palm(
      24,
      [
        [0, 77, 15, 4.55, 2.1, 2.4],
        [0.44, 82, 13.47, 4.07, 1.89, 1.89],
        [0.88, 86.45, 11.29, 2.13, 1.38, 1.24],
        [1, 87.33, 11.18, 1.56, 0.21, 0.21],
      ],
      0.86,
    );
  }
  return finish();
}
