// All wood, ceramics and small objects use the village atlas and a single batch.
// Furniture is modelled in metres so seats, crockery and beds register with poses.
import * as T from './three.js';
import { Batch } from './village.js';
import { hasLoft } from './cabin-layout.js';
import { randomStream } from './valley.js';

const { PI, cos, sin } = Math;
const tube = new T.CylinderGeometry(1, 1, 1, 12);
const taper = new T.CylinderGeometry(0.8, 1, 1, 12);
const flared = new T.CylinderGeometry(1, 0.72, 1, 12);
const tip = new T.ConeGeometry(1, 1, 8);
const handle = new T.TorusGeometry(1, 0.17, 5, 13);
const bud = new T.IcosahedronGeometry(1, 0);
const bead = new T.SphereGeometry(1, 7, 4);
const cream = 0xffe7bc,
  straw = 0xf4b663,
  bronze = 0xbd672e,
  coal = 0x313043,
  tar = 0x512e30;
const pale = 0xffda91,
  oak = 0xd58f53,
  pine = 0x97614a,
  blue = 0x37668a;
const sides = [-1, 1];
const textiles = {
  dairy: [0xa34035, 0x346973],
  bakery: [0xc0472e, 0x4b7869],
  herbs: [0x397c70, 0xc76a4c],
  fishing: [0x297595, 0xb84c39],
  carpenter: [0x385768, 0xce682b],
  weaving: [0x8b435f, 0x458690],
  inn: [0x8e3441, 0x335b68],
  trade: [0x226369, 0xb23f27],
};

export function craft(house, plan) {
  const { theme, id, kind } = house;
  const loft = hasLoft(house);
  const palette = {
    6: [0xb55e29, 0x445389],
    9: [0x316c76, 0xa14d52],
    10: [0x295778, 0x864233],
    11: [0x8b5456, 0x36605c],
    12: [0xb86235, 0x425670],
    13: [0x934128, 0x375766],
    14: [0x827f32, 0x693d53],
    15: [0x3f72a3, 0x6f434c],
    16: [0x973d3d, 0x997034],
    17: [0x6e485d, 0x446152],
    18: [0x587593, 0x376171],
  };
  const [red, green] = palette[id] ?? textiles[theme] ?? textiles.dairy;
  const plaster = house.north
    ? [0xffe4bf, 0xa9c7cb, 0xdab584, 0xecd8c2, 0xcad3bb][id % 5]
    : kind === 'inn'
      ? 0xe4b270
      : kind === 'shop'
        ? 0xd5ccae
        : 0xffebd2;
  const finish = house.north
    ? [0xebc591, 0xd3a877, 0xbda389, 0xc7b598]
    : [0xefbc82, 0xfac083, 0xecb679, 0xdfa269];
  const rng = randomStream(16821 + id * 971);
  const pick = (list) => list[Math.floor(rng() * list.length)];
  const shell = new Batch(),
    lamps = [],
    embers = new Batch();
  let b = shell;
  const jarShades = [cream, green, 0x4f85a6, 0xad5134, 0x4a7750];
  function disc(x, y, z, r, h, col, shape = tube) {
    b.add(shape, x, y, z, r, h, r, col);
  }
  function beadAt(x, y, z, r, col) {
    b.add(bead, x, y, z, r, r, r, col);
  }
  function shade(x, y, z, w, d) {
    b.add(tube, x, y + 0.001, z, w, 0.002, d, 0x613b36);
  }
  function stud(x, y, z, size) {
    b.add(bud, x, y, z, size, size, size * 0.64, straw);
  }
  function bloom(x, y, z, s = 1, hue = 0xffefb0) {
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * PI) / 5;
      b.add(
        bud,
        x + 0.034 * s * cos(a),
        y + 0.034 * s * sin(a),
        z,
        0.041 * s,
        0.025 * s,
        0.015 * s,
        hue,
        0,
        a,
      );
    }
    b.add(bead, x, y, z + 0.019 * s, 0.025 * s, 0.025 * s, 0.016 * s, 0xffae37);
  }
  function herb(x, y, z, scale = 1, flowers = true) {
    for (let i = 0; i < 7; i++) {
      const a = (i * PI * 2) / 7,
        r = scale * (0.045 + 0.139 * rng()),
        h = (0.165 + 0.212 * rng()) * scale;
      const u = x + r * cos(a),
        v = z + r * sin(a),
        w = y + h;
      b.beam([x, y, z], [u, w, v], 0.012, 0.012, 0x699549);
      for (let j = 0; j < 3; j++) {
        const sign = j === 1 ? -1 : 1;
        const yy = y + h * (0.22 + j * 0.22);
        b.add(
          bud,
          x + (u - x) * (0.22 + j * 0.22) + sign * 0.04,
          yy + 0.022,
          z + (v - z) * (0.22 + j * 0.22),
          0.076 * scale,
          0.026 * scale,
          0.049 * scale,
          pick([0x378452, 0x87a13c, 0x61944b]),
          0,
          sign * 0.56,
          a * 0.28,
        );
      }
      if (flowers) bloom(u, w, v, scale * 1.08, pick([0xfff6d1, 0xffefcc, 0xf9a437, 0xbc5b9c, 0xeb5651]));
    }
  }
  function pottery(x, y, z, r, h, c, shape = taper) {
    shade(x, y, z, r * 0.87, r * 0.91);
    disc(x, y + h * 0.47, z, r, h * 0.92, c, shape);
    disc(x, y + h * 0.78, z, r * (shape === taper ? 0.88 : 1.01), h * 0.07, c === cream ? blue : cream);
    disc(x, y + h * 0.95, z, r * (shape === taper ? 0.91 : 1.08), h * 0.11, c);
    disc(x, y + h * 1.012, z, r * (shape === taper ? 0.79 : 0.94), 0.006, tar);
  }
  function flowers(x, y, z, s = 1) {
    pottery(x, y, z, 0.155 * s, 0.233 * s, pick([green, red, cream, blue]), flared);
    herb(x, y + 0.23 * s, z, s);
  }
  function jug(x, y, z, s = 1, c = cream) {
    shade(x, y, z, 0.128 * s, 0.127 * s);
    b.ball(x, y + 0.144 * s, z, 0.143 * s, 0.166 * s, 0.143 * s, c);
    disc(x, y + 0.293 * s, z, 0.08 * s, 0.126 * s, c);
    disc(x, y + 0.349 * s, z, 0.086 * s, 0.025 * s, blue);
    disc(x, y + 0.364 * s, z, 0.073 * s, 0.006, tar);
    disc(x, y + 0.157 * s, z, 0.146 * s, 0.022 * s, blue);
    b.add(handle, x + 0.116 * s, y + 0.24 * s, z, 0.086 * s, 0.082 * s, 0.086 * s, c);
  }
  function bottle(x, y, z, s = 1, c = 0x285a54) {
    const r = 0.075 * s;
    disc(x, y + 0.118 * s, z, r, 0.236 * s, c);
    b.add(bead, x, y + 0.234 * s, z, r, 0.053 * s, r, c);
    disc(x, y + 0.297 * s, z, 0.03 * s, 0.139 * s, c);
    disc(x, y + 0.353 * s, z, 0.037 * s, 0.025 * s, straw);
    disc(x, y + 0.381 * s, z, 0.026 * s, 0.036 * s, oak);
    disc(x, y + 0.121 * s, z, r * 1.02, 0.088 * s, cream);
    b.box(x, y + 0.121 * s, z + r, 0.039 * s, 0.039 * s, 0.009, red, 0, 0.785);
    b.box(x - r * 0.54, y + 0.177 * s, z + r * 0.87, 0.008, 0.121 * s, 0.005, 0xbaceb3);
  }
  function bread(x, y, z, s = 1) {
    shade(x, y, z, 0.201 * s, 0.126 * s);
    b.ball(x, y + 0.058 * s, z, 0.232 * s, 0.109 * s, 0.138 * s, 0xe98929);
    for (let i = -1; i <= 1; i++)
      b.add(
        bead,
        x + i * 0.097 * s,
        y + (0.158 - Math.abs(i) * 0.009) * s,
        z,
        0.027 * s,
        0.014 * s,
        0.093 * s,
        0xffd77a,
        0,
        -i * 0.11,
        -0.35,
      );
  }
  function cheese(x, y, z, s = 1) {
    disc(x, y + 0.062 * s, z, 0.191 * s, 0.124 * s, 0xf6a334);
    disc(x, y + 0.112 * s, z, 0.184 * s, 0.036 * s, 0xffda54);
    disc(x, y + 0.056 * s, z, 0.194 * s, 0.048 * s, 0xffd360);
    disc(x, y + 0.138 * s, z, 0.107 * s, 0.009, red);
    disc(x, y + 0.144 * s, z, 0.081 * s, 0.006, cream);
  }
  function basket(x, y, z, s = 1, fruit = true) {
    pottery(x, y, z, 0.184 * s, 0.143 * s, oak, flared);
    for (let j = 0; j < 3; j++)
      disc(x, y + (0.036 + 0.036 * j) * s, z, (0.155 + 0.013 * j) * s, 0.016 * s, 0xb87441);
    for (let j = 0; j < 7; j++) {
      const u = x + 0.105 * s * cos((j * 2 * PI) / 7),
        v = z + 0.105 * s * sin((j * 2 * PI) / 7);
      if (fruit) {
        b.add(
          bead,
          u,
          y + 0.174 * s,
          v,
          0.065 * s,
          0.071 * s,
          0.065 * s,
          pick([0xf68a20, 0xfcbd49, 0xdf4730, 0xbcca38]),
        );
        b.add(bud, u + 0.018, y + 0.237 * s, v, 0.04, 0.015, 0.023, 0x608945, 0, 0.55);
      } else
        b.add(
          bead,
          u,
          y + 0.231 * s,
          v,
          0.061 * s,
          0.123 * s,
          0.061 * s,
          straw,
          0,
          -cos((j * 2 * PI) / 7) * 0.32,
        );
    }
    if (fruit) beadAt(x, y + 0.218 * s, z, 0.082 * s, 0xe74230);
  }
  function goods(x, y, z, s, i) {
    const c = pick(jarShades);
    if (i % 7 === 6) return flowers(x, y, z, s * 0.89);
    switch (theme) {
      case 'bakery':
        return i % 3 === 2 ? basket(x, y, z, s, false) : bread(x, y, z, s);
      case 'dairy':
        return i % 2 ? cheese(x, y, z, s) : jug(x, y, z, s);
      case 'herbs':
        return i % 2 ? bottle(x, y, z, s, pick([0x365e7c, 0x3a7450, 0x6b5059])) : flowers(x, y, z, s);
      case 'weaving': {
        for (let j = 0; j < 3; j++) {
          b.box(x, y + (0.04 + j * 0.079) * s, z, 0.363 * s, 0.075 * s, 0.27 * s, [green, red, cream][j], 9);
          b.box(x - 0.091 * s, y + (0.04 + j * 0.079) * s, z + 0.139 * s, 0.034 * s, 0.075 * s, 0.011, straw);
        }
        return;
      }
      case 'carpenter': {
        if (i % 2) {
          for (let j = -1; j <= 1; j++)
            b.add(
              tube,
              x + j * 0.105 * s,
              y + 0.083 * s,
              z,
              0.054 * s,
              0.337 * s,
              0.054 * s,
              oak,
              6,
              0,
              0,
              PI * 0.5,
            );
          return;
        }
        return pottery(x, y, z, 0.134 * s, 0.235 * s, pine, flared);
      }
      case 'inn':
        return i % 3 ? bottle(x, y, z, s, c) : jug(x, y, z, s);
      case 'fishing':
        if (i % 2 === 0) return basket(x, y, z, s, true);
        break;
    }
    if (i % 3 === 2) return bottle(x, y, z, s, c);
    if (i % 3 === 0) return basket(x, y, z, s);
    pottery(x, y, z, 0.134 * s, 0.251 * s, c);
    disc(x, y + 0.264 * s, z, 0.137 * s, 0.038 * s, oak);
    beadAt(x, y + 0.304 * s, z, 0.036 * s, bronze);
  }
  function cupboard(x, z, yaw, w, high) {
    b.at(x, 0, z, yaw, () => {
      const n = Math.round(w / 0.73);
      b.box(0, 0.437, 0, w, 0.851, 0.48, pine, 5);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * w) / n - w / 2;
        b.box(u, 0.452, 0.253, w / n - 0.023, 0.678, 0.034, green, 6);
        b.box(u, 0.452, 0.273, w / n - 0.14, 0.536, 0.02, red, 6);
        b.box(u, 0.452, 0.293, w / n - 0.17, 0.501, 0.022, green, 6);
        b.box(u, 0.452, 0.31, 0.118, 0.118, 0.021, straw, 0, 0.785);
        stud(u, 0.626, 0.305, 0.034);
      }
      b.box(0, 0.881, 0, w + 0.06, 0.085, 0.577, oak, 5);
      b.box(0, 0.802, 0.277, w, 0.061, 0.039, straw, 5);
      if (high) {
        b.box(0, 1.616, -0.191, w, 1.354, 0.061, tar, 1);
        for (const side of sides) b.box(side * (w / 2 - 0.046), 1.621, 0, 0.092, 1.502, 0.443, oak, 6);
      }
      for (let level = 0; level < (high ? 3 : 1); level++) {
        const y = 0.925 + 0.471 * level;
        if (level) {
          b.box(0, y - 0.038, 0, w, 0.076, 0.482, oak, 5);
          b.box(0, y - 0.067, 0.246, w, 0.031, 0.036, straw);
        }
        const count = Math.max(2, Math.round(w / 0.414));
        for (let i = 0; i < count; i++) {
          const u = ((i + 0.5) * (w - 0.16)) / count - (w - 0.16) / 2;
          if ((i + level) % 4 === 1) {
            const layers = 2 + Math.floor(rng() * 3);
            for (let j = 0; j < layers; j++)
              pottery(u, y + j * 0.065, 0, 0.126, 0.079, j % 2 ? cream : blue, flared);
          } else goods(u, y, 0.013, 0.83 + rng() * 0.1, level * count + i);
        }
      }
      if (high) {
        b.box(0, 2.358, 0, w + 0.17, 0.106, 0.531, pine, 5);
        b.box(0, 2.435, 0, w + 0.061, 0.062, 0.432, oak, 5);
        b.box(0, 2.339, 0.273, w + 0.071, 0.032, 0.034, pale, 5);
        for (let j = -1; j <= 1; j++) bloom(j * w * 0.31, 2.354, 0.288, 0.86, j ? cream : red);
        flowers(-w * 0.33, 2.47, 0, 0.84);
        for (const j of [0, 1, 2]) bottle((j - 0.2) * 0.194, 2.464, 0, 0.67 + j * 0.22, blue);
      }
    });
  }
  function lantern(x, y, z, pendant = false, s = 1) {
    if (pendant) {
      b.box(x, (3.6 + y) / 2, z, 0.027, 3.6 - y, 0.027, coal);
      disc(x, y + 0.278 * s, z, 0.109 * s, 0.105 * s, bronze);
    }
    disc(x, y + 0.241 * s, z, 0.168 * s, 0.139 * s, coal, tip);
    disc(x, y + 0.172 * s, z, 0.171 * s, 0.049 * s, bronze);
    disc(x, y - 0.17 * s, z, 0.166 * s, 0.061 * s, coal);
    disc(x, y - 0.137 * s, z, 0.162 * s, 0.018 * s, straw);
    embers.add(tube, x, y, z, 0.119 * s, 0.309 * s, 0.119 * s, 0xffdb87);
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * PI) / 5;
      b.box(x + 0.129 * s * cos(a), y, z + 0.129 * s * sin(a), 0.016 * s, 0.318 * s, 0.018 * s, bronze);
    }
    lamps.push([x, y, z, s]);
  }
  function dinner() {
    const { table, seats } = plan;
    b.at(table.x, 0, table.z, table.angle, () => {
      for (const i of sides)
        for (const j of sides) {
          const x = i * 0.793,
            z = j * 0.413;
          b.box(x, 0.377, z, 0.093, 0.754, 0.094, pine, 6);
          for (const y of [0.119, 0.61]) disc(x, y, z, 0.087, 0.074, oak);
        }
      b.box(0, 0.661, 0, 1.731, 0.132, 0.928, pine, 5);
      for (let j = -2; j <= 2; j++) b.box(0, 0.748, j * 0.232, 1.92, 0.084, 0.229, oak, 5);
      b.box(0, 0.794, 0, 0.47, 0.011, 1.164, red, 9);
      for (const side of sides) {
        b.box(0, 0.645, side * 0.588, 0.47, 0.312, 0.012, red, 9);
        b.box(0, 0.551, side * 0.596, 0.468, 0.026, 0.009, pale);
        for (const i of [-1, 0, 1])
          b.box(i * 0.127, 0.657, side * 0.594, 0.061, 0.061, 0.009, cream, 0, 0.785);
        // Leave a place setting open for the villager's animated bowl.
        pottery(0.76 * side, 0.792, side * 0.32, 0.069, 0.122, cream, tube);
        b.add(handle, 0.828 * side, 0.851, side * 0.32, 0.049, 0.048, 0.046, cream);
        disc(0.789 * side, 0.795, 0, 0.151, 0.008, pine);
      }
      flowers(0.02, 0.8, -0.29, 0.847);
      disc(0.184, 0.804, 0.226, 0.247, 0.011, pine);
      bread(0.169, 0.817, 0.217, 0.925);
      if (theme === 'dairy') cheese(-0.271, 0.811, 0.087, 0.82);
      else pottery(-0.263, 0.801, 0.062, 0.131, 0.078, blue, flared);
    });
    for (const seat of seats)
      b.at(seat.x, 0, seat.z, -seat.yaw, () => {
        for (const i of sides)
          for (const j of sides) b.box(i * 0.195, 0.207, j * 0.191, 0.056, 0.414, 0.056, pine, 6);
        b.box(0, 0.424, 0, 0.487, 0.072, 0.502, oak, 5);
        for (const i of sides) {
          b.box(i * 0.188, 0.726, 0.211, 0.062, 0.566, 0.067, pine, 6);
          beadAt(i * 0.188, 1.016, 0.211, 0.048, straw);
        }
        b.box(0, 0.867, 0.223, 0.394, 0.249, 0.059, green, 5);
        b.box(0, 0.997, 0.224, 0.432, 0.053, 0.069, oak, 5);
        bloom(0, 0.871, 0.261, 1.28, cream);
      });
  }
  function bed({ x, z, angle = 0 }, i) {
    const actor = house.people[i]?.id;
    const tint = actor === 7 ? 3 : actor === 8 ? 6 : actor;
    const hue = [0x356776, 0x963d39, 0x346557, 0x75465c][tint % 4] ?? green;
    b.at(x, 0, z, angle, () => {
      for (const side of sides) {
        b.box(0, 0.328, side * 1.067, 1.343, 0.414, 0.066, pine, 5);
        for (const j of sides) {
          const h = side < 0 ? 1.148 : 0.681;
          b.box(j * 0.639, h * 0.5, side * 1.07, 0.097, h, 0.108, oak, 6);
          beadAt(j * 0.639, h + 0.021, side * 1.07, 0.068, straw);
        }
      }
      b.box(0, 0.32, -0.026, 1.231, 0.213, 2.043, pine, 5);
      b.box(0, 0.444, -0.014, 1.232, 0.192, 2.048, cream, 9);
      b.box(0, 0.631, -1.074, 1.23, 0.81, 0.083, green, 5);
      b.box(0, 1.029, -1.076, 1.256, 0.056, 0.101, oak, 5);
      for (const side of sides) {
        b.box(side * 0.652, 0.296, 0, 0.048, 0.232, 2.029, oak, 5);
        b.box(side * 0.652, 0.394, 0, 0.051, 0.035, 2.036, straw);
        bloom(side * 0.39, 0.88, -1.018, 1.39, cream);
      }
      b.box(0, 0.535, 1.074, 1.257, 0.139, 0.084, hue, 5);
      b.box(0, 0.626, 1.074, 1.294, 0.05, 0.095, oak, 5);
      b.ball(0, 0.603, -0.735, 0.532, 0.118, 0.287, 0xfff0d7);
      b.ball(0, 0.726, -0.735, 0.532, 0.118, 0.287, 0xfff7de);
      b.box(0, 0.54, 0.318, 1.239, 0.014, 1.317, hue, 9);
      for (const side of sides) {
        b.box(side * 0.618, 0.455, 0.318, 0.039, 0.18, 1.32, hue, 9);
        b.box(side * 0.553, 0.551, 0.318, 0.033, 0.008, 1.294, cream);
      }
      for (const j of [-0.281, 0.739, 0.841]) b.box(0, 0.551, j, 1.219, 0.009, 0.032, cream);
      for (let j = -2; j <= 2; j++) b.box(j * 0.216, 0.552, 0.197, 0.097, 0.008, 0.097, cream, 0, 0, PI / 4);
    });
  }
  function counter(c) {
    b.at(c.x, 0, c.z, 0, () => {
      b.box(0, 0.458, 0, 3.02, 0.912, 0.693, green, 1);
      for (const side of sides) {
        b.box(0, 0.179, side * 0.36, 3.117, 0.12, 0.083, pine, 5);
        b.box(0, 0.782, side * 0.366, 3.127, 0.103, 0.089, oak, 5);
        b.box(0, 0.715, side * 0.365, 3.13, 0.033, 0.093, straw);
        for (let j = -2; j <= 2; j++) {
          b.box(j * 0.597, 0.465, side * 0.36, 0.514, 0.394, 0.04, oak, 5);
          b.box(j * 0.597, 0.465, side * 0.389, 0.473, 0.347, 0.023, green, 6);
          b.box(j * 0.597, 0.465, side * 0.403, 0.165, 0.165, 0.018, straw, 0, 0.785);
          b.box(j * 0.597, 0.465, side * 0.414, 0.131, 0.131, 0.012, red, 0, 0.785);
          stud(j * 0.597, 0.476, side * 0.423, 0.038);
        }
      }
      for (const i of [-1, 0, 1]) b.box(0, 0.943, i * 0.276, 3.16, 0.094, 0.274, oak, 5);

      for (let i = 0; i < 4; i++) {
        if (theme === 'bakery') bread(-1.31 + i * 0.363, 1.003, 0.199, 0.72);
        else goods(-1.299 + i * 0.362, 0.991, 0.017, 0.838, i);
      }
      if (kind === 'inn') {
        b.box(0.761, 1.014, 0.062, 0.517, 0.05, 0.411, pine, 5);
        // Brass desk bell on a dark wooden plinth.
        disc(0.755, 1.07, 0.054, 0.158, 0.061, coal);
        disc(0.755, 1.097, 0.054, 0.153, 0.026, straw);
        b.ball(0.755, 1.117, 0.054, 0.134, 0.121, 0.134, 0xe58c2c);
        disc(0.755, 1.248, 0.054, 0.024, 0.056, coal);
        disc(0.755, 1.279, 0.054, 0.046, 0.014, straw);
      } else {
        // Brass grocer's scales.
        disc(0.716, 1.018, 0, 0.14, 0.05, coal);
        disc(0.716, 1.218, 0, 0.022, 0.439, straw);
        b.box(0.716, 1.427, 0, 0.65, 0.03, 0.033, bronze, 0, 0.054);
        beadAt(0.716, 1.431, 0, 0.051, straw);
        for (const i of sides) {
          const x = 0.716 + i * 0.291,
            y = 1.174 + i * 0.019;
          pottery(x, y, 0, 0.132, 0.035, straw, flared);
          for (const j of sides)
            b.beam([x, y + 0.235, 0], [x + 0.119 * j, y + 0.025, 0], 0.008, 0.008, straw);
        }
      }
    });
  }

  function hearth({ x, z }) {
    b.at(x, 0, z, 0, () => {
      b.box(0, 0.382, 0, 2.026, 0.764, 1.16, 0x70666a, 2);
      b.box(0, 0.428, 0.588, 1.171, 0.593, 0.042, coal);
      b.box(0, 0.423, 0.618, 0.97, 0.488, 0.037, 0x281722);
      b.box(0, 0.167, 0.662, 1.168, 0.091, 0.116, tar, 5);
      for (let j = 0; j < 5; j++)
        b.add(tube, (j - 2) * 0.181, 0.232, 0.661, 0.074, 0.19, 0.074, 0x633b37, 5, 0, 0, PI / 2);
      b.box(0, 0.777, 0, 2.098, 0.084, 1.226, 0x38333c);
      for (const side of sides) {
        b.box(1.013 * side, 0.421, 0.026, 0.044, 0.548, 0.974, 0xb08c76, 2);
        b.box(1.033 * side, 0.163, 0.013, 0.054, 0.121, 1.108, 0x775951, 5);
        b.box(1.037 * side, 0.696, 0.013, 0.051, 0.091, 1.133, 0x996049, 5);
        for (let i = -2; i <= 2; i++)
          b.box(1.035 * side, 0.436, 0.188 * i, 0.021, 0.149, 0.151, 0xf4c693, 0, 0, 0, 0.785);
      }
      b.box(0, 0.72, 0.579, 2.046, 0.068, 0.127, 0x8a7967);
      b.box(0, 1.537, -0.419, 1.969, 1.537, 0.324, 0x999396, 2);
      for (const side of sides) {
        for (let j = 0; j < 4; j++)
          b.box(
            side * 0.764,
            0.107 + 0.181 * j,
            0.581,
            0.394,
            0.17,
            0.168,
            pick([0xbaa18a, 0xa48374, 0xe5b597]),
            7,
          );
        b.box(side * 0.862, 1.448, 0.077, 0.221, 1.255, 0.276, 0xbb9a81, 2);
        b.beam([side * 0.861, 1.477, 0.124], [side * 0.86, 2.041, 0.441], 0.11, 0.127, oak);
      }
      for (let i = 0; i < 6; i++) b.box((i - 2.5) * 0.168, 0.31, 0.741, 0.021, 0.224, 0.02, coal);
      b.box(0, 0.406, 0.749, 1.002, 0.024, 0.03, coal);
      b.box(0, 2.071, 0, 2.167, 0.192, 1.135, pine, 5);
      b.box(0, 2.126, 0.054, 2.237, 0.068, 1.183, oak, 5);
      b.box(0, 2.021, 0.583, 2.092, 0.039, 0.039, straw);
      for (const i of [-1, 0, 1]) bloom(i * 0.543, 2.076, 0.607, 0.942, cream);
      b.box(0, 2.854, -0.283, 1.142, 1.45, 0.596, 0xd1b191, 2);
      for (let i = 0; i < 4; i++)
        b.box(
          0,
          2.22 + 0.136 * i,
          -0.06 - 0.043 * i,
          1.94 - 0.188 * i,
          0.151,
          1.007 - 0.119 * i,
          0xe5c5a5,
          7,
        );
      b.box(0, 2.342, 0.359, 1.965, 0.063, 0.267, 0xffdcc3);
      for (const side of sides) {
        disc(0.532 * side, 1.541, -0.131, 0.021, 0.447, bronze);
        b.add(tube, 0.532 * side, 1.268, -0.112, 0.19, 0.078, 0.19, 0xb95d33, 0, 0, 0, PI / 2);
        b.add(tube, 0.532 * side, 1.268, -0.07, 0.146, 0.022, 0.146, 0xf4a859, 0, 0, 0, PI / 2);
        b.add(tube, 0.532 * side, 1.268, -0.051, 0.13, 0.02, 0.13, 0xa4452c, 0, 0, 0, PI / 2);
      }
      b.box(0, 1.777, -0.13, 1.642, 0.043, 0.042, coal);
      disc(0, 0.928, 0.29, 0.232, 0.208, coal, flared);
      disc(0, 1.028, 0.29, 0.242, 0.041, bronze);
      disc(0, 1.057, 0.29, 0.213, 0.021, 0xde652b);
      for (let j = 0; j < 10; j++) {
        const a = j * PI * 0.2;
        b.add(
          bud,
          0.146 * cos(a),
          1.068,
          0.29 + 0.149 * sin(a),
          0.046,
          0.023,
          0.053,
          pick([straw, cream, 0x9dbe39, 0xc62d21]),
        );
      }
      for (const side of sides) b.add(handle, side * 0.256, 0.985, 0.286, 0.067, 0.057, 0.067, coal);
      if (theme === 'dairy') jug(-0.478, 0.82, 0.128, 0.87);
      else bottle(-0.501, 0.82, 0.129, 0.852);
      pottery(0.57, 0.822, 0.108, 0.119, 0.168, red);
      b.beam([0.541, 0.945, 0.101], [0.472, 1.17, 0.067], 0.022, 0.023, oak);
      b.add(bead, 0.467, 1.173, 0.061, 0.032, 0.051, 0.019, straw);
    });
  }
  function rafters() {
    for (const axis of [-5.36, -2.17, 2.17, 5.36]) {
      if (loft && axis === 2.17) continue;
      b.box(axis, 3.48, 0, 8.48, 0.25, 0.252, pine, 5, 0, PI * 0.5);
      b.box(axis, 3.334, 0, 8.421, 0.06, 0.159, oak, 5, 0, PI * 0.5);
    }
    for (const s of sides) {
      for (const j of [-2.17, 2.17]) {
        if (loft && j > 0 && s > 0) continue;
        b.beam([j, 2.386, s * 4.071], [j, 3.42, s * 2.992], 0.13, 0.149, oak);
        b.beam([j, 2.581, s * 4.069], [j, 3.42, s * 3.205], 0.137, 0.133, pine);
      }
    }
    b.box(0, 3.425, 1.839, 10.78, 0.207, 0.213, pine, 5);
    b.box(0, 3.394, -1.65, 10.78, 0.235, 0.218, pine, 5);
    for (const j of [-1.65, 1.839]) {
      for (const s of sides) {
        b.box(5.247 * s, 1.704, j, 0.185, 3.408, 0.214, pine, 6);
        b.beam([s * 5.244, 2.262, j], [s * 4.209, 3.344, j], 0.17, 0.154, oak);
        b.box(s * 5.222, 2.269, j, 0.252, 0.123, 0.287, oak, 5);
      }
    }
  }
  // A soft gathered curtain, stitched at the hem and held with a tasselled tie.
  function drape(side, color) {
    function point(u, v, offset = 0) {
      const upper = v < 0.713;
      const spread = upper ? (1 - v / 0.713) ** 1.67 : ((v - 0.713) / 0.287) ** 0.68;
      const x = 1.431 - (1 - u) * (0.353 + spread * (upper ? 0.428 : 0.204));
      const fold = cos(10 * PI * u + 0.33 * sin(v * 10.1));
      const y = 2.898 - 1.804 * v + v ** 6 * (0.064 * u + 0.034 * fold);
      const z = 0.291 + 0.057 * fold * (0.61 + spread * 0.39) + 0.036 * sin(PI * 1.32 * v) + offset;
      return [side * x, y, z];
    }
    function sheet(u0, u1, v0, v1, count, rows, tint, offset) {
      const xyz = [],
        uv = [],
        idx = [];
      for (let i = 0; i <= rows; i++)
        for (let j = 0; j <= count; j++) {
          const u = u0 + ((u1 - u0) * j) / count;
          const v = v0 + ((v1 - v0) * i) / rows;
          xyz.push(...point(u, v, offset));
          uv.push(u, v);
          if (i < rows && j < count) {
            const a = i * (count + 1) + j,
              c = a + count + 1;
            if (side === 1) idx.push(a, c, c + 1, a, c + 1, a + 1);
            else idx.push(a, c + 1, c, a, a + 1, c + 1);
          }
        }
      const cloth = new T.BufferGeometry();
      cloth.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      cloth.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      cloth.setIndex(idx);
      cloth.computeVertexNormals();
      b.add(cloth, 0, 0, 0, 1, 1, 1, tint);
    }
    sheet(0, 1, 0, 1, 28, 14, color, 0);
    sheet(0.023, 0.057, 0, 1, 1, 14, cream, 0.012);
    sheet(0, 1, 0.958, 0.984, 28, 1, straw, 0.018);
    sheet(0, 1, 0.035, 0.054, 28, 1, cream, 0.018);
    for (let i = 0; i < 6; i++) {
      const [x, y, z] = point(i / 5, 0);
      b.add(handle, x, y, z, 0.035, 0.051, 0.036, bronze);
    }
    b.box(1.25 * side, 1.608, 0.304, 0.422, 0.091, 0.169, straw, 0, 0.066 * side);
    b.beam([1.161 * side, 1.608, 0.413], [1.057 * side, 1.43, 0.388], 0.018, 0.02, bronze);
    b.add(tip, 1.051 * side, 1.376, 0.38, 0.049, 0.164, 0.053, straw, 0, -0.163 * side);
    beadAt(1.059 * side, 1.432, 0.385, 0.032, cream);
  }
  function windowFrame(x, s) {
    // Window glass faces +Z in each wall's local space.
    b.at(x, 0, 0, 0, () => {
      b.box(0, 1.92, 0.061, 2.696, 1.909, 0.151, tar, 5);
      for (const i of sides) {
        b.box(0, 1.914 + i * 0.871, 0.15, 2.63, 0.124, 0.131, oak, 5);
        b.box(i * 1.239, 1.911, 0.134, 0.111, 1.789, 0.116, pine, 6);
      }
      for (const u of [-0.61, 0, 0.61]) {
        b.box(u, 1.92, 0.162, 0.045, 1.667, 0.074, pine, 6);
        b.box(u + 0.016, 1.92, 0.202, 0.017, 1.654, 0.009, pale);
      }
      b.box(0, 2.052, 0.161, 2.494, 0.047, 0.079, pine, 5);
      b.box(0, 2.074, 0.205, 2.426, 0.019, 0.009, pale);
      b.box(0, 0.991, 0.16, 2.835, 0.088, 0.381, oak, 5);
      b.box(0, 2.908, 0.269, 3.038, 0.043, 0.042, coal);
      for (const side of sides) {
        beadAt(1.536 * side, 2.908, 0.269, 0.065, bronze);
        drape(side, s);
      }
      flowers(-0.787, 1.036, 0.211, 0.842);
      bottle(0.779, 1.036, 0.207, 0.788, green);
      pottery(0.562, 1.036, 0.186, 0.088, 0.138, cream);
    });
  }
  function wall(x, z, yaw, w, main, entry) {
    b.at(x, 0, z, yaw, () => {
      b.box(0, 1.8, -0.097, w, 3.61, 0.191, plaster);
      b.box(0, 0.508, 0.027, w, 0.985, 0.06, green, 1);
      b.box(0, 0.148, 0.083, w, 0.253, 0.084, pine, 5);
      b.box(0, 0.986, 0.085, w, 0.113, 0.121, oak, 5);
      b.box(0, 3.191, 0.035, w, 0.238, 0.21, pine, 5);
      b.box(0, 3.064, 0.072, w, 0.055, 0.149, oak, 5);
      if (!entry) windowFrame(0, house.north ? green : red);
      else windowFrame(-plan.frontWindow, red);
      if (main || entry)
        for (const i of [-5.22, -2.17, 2.17, 5.22]) {
          b.box(i, 1.71, 0.115, 0.212, 3.43, 0.22, pine, 6);
          b.box(i, 2.84, 0.122, 0.341, 0.132, 0.26, oak, 5);
          b.box(i, 2.72, 0.122, 0.278, 0.132, 0.242, oak, 5);
          b.box(i, 0.891, 0.124, 0.292, 0.156, 0.272, oak, 5);
          stud(i, 2.692, 0.263, 0.048);
        }
      if (entry) {
        b.box(0, 1.124, 0.114, 1.547, 2.249, 0.259, tar, 5);
        for (let j = 0; j < 7; j++)
          b.box((j - 3) * 0.18, 1.058, 0.264, 0.178, 2.113, 0.083, j % 2 ? green : pine, 6);
        for (const i of sides) {
          b.box(0.714 * i, 1.113, 0.277, 0.155, 2.222, 0.191, oak, 6);
          b.box(0, 1.028 + i * 0.751, 0.324, 1.238, 0.123, 0.082, pine, 5);
          for (let j = 0; j < 4; j++) stud((j - 1.5) * 0.36, 1.028 + i * 0.751, 0.371, 0.024);
          b.box(-0.48, 1.02 + i * 0.751, 0.381, 0.483, 0.077, 0.053, coal);
        }
        b.box(0, 2.248, 0.242, 1.81, 0.218, 0.283, pine, 5);
        b.box(0, 2.333, 0.241, 1.931, 0.066, 0.341, oak, 5);
        b.box(0.464, 0.995, 0.334, 0.116, 0.288, 0.077, coal);
        beadAt(0.469, 1.011, 0.424, 0.061, straw);
        b.box(0, 1.458, 0.327, 0.34, 0.34, 0.049, tar, 0, 0.785);
        b.box(0, 1.458, 0.357, 0.25, 0.25, 0.055, red, 0, 0.785);
        bloom(0, 1.452, 0.396, 1.716, cream);
        b.box(0, 0.033, 0.36, 1.476, 0.062, 0.583, oak, 5);
      }
    });
  }
  function frame() {
    const q = plan.sign;
    // Stagger the floor joints and alternate the grain direction across bays.
    b.box(0, -0.095, 0, 10.83, 0.128, 8.409, tar);
    for (let i = 0; i < 28; i++) {
      const z = -4.05 + 0.3 * i;
      const shift = ((i % 3) - 1) * 0.94;
      let x = -5.4;
      for (const u of [-2.723 + shift, 0.33 + shift, 3.019 + shift, 5.4]) {
        b.box((x + u) * 0.5, -0.042, z, u - x - 0.008, 0.084, 0.295, pick(finish), 5);
        for (const j of sides) stud(u - 0.061, 0.001, z + j * 0.068, 0.009);
        x = u;
      }
    }
    if (!loft) b.box(0, 3.68, 0, 10.82, 0.18, 8.42, oak, 1);
    wall(0, -4.2, 0, 10.8, true, false);
    wall(0, 4.2, PI, 10.8, false, true);
    for (const side of sides) wall(-side * 5.4, 0, side * PI * 0.5, 8.4, false, false);
    rafters();
    lantern(0, 2.594, -1.55, true, 1.15);
    lantern(-3.655, 2.559, 1.839, true, 1.057);
    lantern(3.927, 2.547, loft ? 1.18 : 1.839, true, 0.912);
    lantern(-1.056, 1.917, 3.909, false, 0.841);
    b.box(-1.056, 1.696, 4.019, 0.231, 0.073, 0.388, pine, 5);
  }
  function hang(x, y, z) {
    b.box(x, y, z, 0.792, 0.061, 0.064, pine, 5);
    for (const i of [-1, 0, 1]) {
      const u = x + i * 0.223;
      b.box(u, y - 0.119, z, 0.022, 0.276, 0.022, oak);
      for (let j = 0; j < 9; j++)
        b.add(
          bud,
          u + (rng() - 0.5) * 0.112,
          y - 0.274 - rng() * 0.079,
          z + (rng() - 0.5) * 0.061,
          0.034,
          0.147,
          0.046,
          pick([0x6e9740, 0x8baa43, 0xa4637b, 0x508143]),
          0,
          (rng() - 0.5) * 1.08,
        );
      b.box(u, y - 0.179, z, 0.094, 0.049, 0.061, straw);
    }
  }
  function special() {
    const { sign: q } = plan;
    // Local work left on the walls, a net, a row of herb bundles, or hand tools.
    b.at(3.598 * q, 1.976, -4.088, 0, () => {
      if (theme === 'fishing') {
        for (let i of sides)
          for (let j = 0; j <= 12; j++) {
            const x = -1.208 + 0.201 * j;
            const a = x + i * 0.336;
            if (Math.abs(a) < 1.28) b.beam([x, 0.491, 0.006], [a, -0.647, 0.014], 0.018, 0.018, straw);
          }
        for (const j of [-1, -0.5, 0, 0.5, 1]) b.add(bead, j, 0.49, 0.032, 0.073, 0.109, 0.074, red);
      } else if (theme === 'carpenter') {
        b.box(0, 0.178, 0.033, 1.82, 0.273, 0.114, oak, 5);
        for (const j of [-1, 0, 1]) {
          b.box(j * 0.46, -0.078, 0.141, 0.068, 0.794, 0.062, pine, 6, PI * 0.064);
          b.box(j * 0.46 - 0.078, 0.223, 0.141, 0.313, 0.161, 0.107, coal, 0, PI * 0.064);
          stud(j * 0.46 - 0.074, 0.221, 0.203, 0.032);
        }
      } else {
        const rx = 0.82;
        for (const i of sides) hang(i * rx, 0.602, 0.047);
        b.box(0, 0.034, 0.061, 0.937, 1.204, 0.073, red, 9);
        b.box(0, 0.674, 0.079, 1.092, 0.054, 0.071, oak, 5);
        for (const i of sides) {
          b.box(i * 0.42, 0.027, 0.105, 0.032, 1.163, 0.016, pale);
          b.box(0, 0.039 + i * 0.486, 0.121, 0.778, 0.048, 0.024, cream);
        }
        for (let i = 0; i < 8; i++) {
          const a = i * PI * 0.25;
          b.box(0.215 * cos(a), 0.041 + 0.215 * sin(a), 0.123, 0.126, 0.126, 0.024, cream, 0, a + PI * 0.25);
        }
        b.box(0, 0.043, 0.136, 0.157, 0.157, 0.043, straw, 0, PI * 0.25);
        for (let j = -5; j <= 5; j++) b.box(j * 0.079, -0.638, 0.072, 0.015, 0.169, 0.021, cream);
      }
    });
    b.at(-q * 5.4, 0, -2.31, (q * PI) / 2, () => hang(0, 2.29, 0.184));
  }
  function pantry() {
    const q = plan.sign;
    // Applewood stacked under the sill. The bark and sawn ends stay visible close up.
    b.at(-5.078 * q, 0, -0.537, q * PI * 0.5, () => {
      for (const i of sides) b.box(i * 0.613, 0.285, 0, 0.065, 0.515, 0.438, oak, 6);
      b.box(0, 0.096, 0, 1.31, 0.143, 0.468, pine, 5);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 6 - j; i++) {
          const x = (i - 0.5 * (5 - j)) * 0.19,
            y = 0.251 + j * 0.16,
            z = 0.04 * rng();
          b.add(tube, x, y, z, 0.098, 0.453, 0.091, pine, 6, 0, 0, PI / 2);
          b.add(tube, x, y, z + 0.225, 0.084, 0.016, 0.081, straw, 0, 0, 0, PI / 2);
          b.add(tube, x, y, z + 0.233, 0.042, 0.013, 0.038, oak, 0, 0, 0, PI / 2);
        }
    });
    b.at(5.068 * q, 0, -0.565, -q * PI * 0.5, () => {
      const potteryHue = house.north ? red : green;
      pottery(0, 0, 0, 0.242, 0.431, potteryHue, flared);
      for (let i = 0; i < 12; i++) {
        const x = 0.56 * (rng() - 0.5),
          y = 0.89 + 0.32 * rng(),
          z = 0.22 * (rng() - 0.5);
        const color = pick([0x54913e, 0x738d29, 0x629733, 0x3e7d38]);
        b.beam([0, 0.415, 0], [x * 0.84, y, z], 0.011, 0.01, color);
        b.add(bud, x * 0.69, y * 0.72, z, 0.062, 0.209, 0.077, color, 0, -x * 2.35);
        if (i % 2 === 0) bloom(x * 0.84, y, z, 1.32, pick([0xf0be45, 0xfce899, 0xe86847]));
      }
      // Bread bin or cedar blanket chest on the sleeping side.
      b.box(1.279, 0.288, 0, 1.398, 0.51, 0.501, pine, 5);
      b.box(1.279, 0.565, 0, 1.464, 0.092, 0.531, oak, 5);
      for (const i of sides) {
        b.box(1.279 + i * 0.487, 0.28, 0.253, 0.074, 0.523, 0.024, coal);
        b.box(1.279 + i * 0.487, 0.575, 0.012, 0.075, 0.111, 0.559, coal);
        stud(1.279 + i * 0.487, 0.573, 0.308, 0.021);
        stud(1.279 + i * 0.487, 0.108, 0.274, 0.021);
      }
      b.box(1.279, 0.491, 0.269, 0.139, 0.172, 0.035, bronze);
      beadAt(1.279, 0.495, 0.301, 0.03, straw);
      if (kind === 'inn') {
        for (let i = 0; i < 3; i++)
          b.box(1.06, 0.658 + i * 0.092, 0, 0.57, 0.091, 0.399, i === 1 ? green : cream, 9);
        bottle(1.611, 0.612, 0, 0.977);
      } else {
        basket(1.613, 0.612, 0, 0.998);
        goods(0.924, 0.612, 0, 0.98, 0);
      }
    });
    // Glazed jars on the kitchen shelf.
    b.at(-5.022 * q, 0, -2.905, q * PI * 0.5, () => {
      b.box(0, 2.513, -0.06, 1.736, 0.09, 0.439, oak, 5);
      for (const i of sides)
        b.beam([i * 0.641, 2.449, 0.086], [i * 0.641, 2.208, -0.327], 0.074, 0.092, pine);
      for (let j = 0; j < 5; j++) {
        pottery((j - 2) * 0.323, 2.561, -0.074, 0.117, 0.261, pick(jarShades));
        disc((j - 2) * 0.323, 2.829, -0.074, 0.122, 0.033, oak);
      }
    });
    // Painted panel above the beds or the working end of a single sleeping alcove.
    b.at(5.287 * q, 0, -2.908, -q * PI * 0.5, () => {
      b.box(0, 1.929, 0.004, 1.483, 0.934, 0.073, pine, 5);
      b.box(0, 1.929, 0.055, 1.331, 0.811, 0.034, straw, 5);
      b.box(0, 1.929, 0.092, 1.276, 0.768, 0.042, green);
      for (const k of sides) {
        b.beam([k * 0.531, 2.219, 0.144], [k * 0.21, 1.719, 0.141], 0.027, 0.024, straw);
        b.beam([k * 0.553, 1.744, 0.144], [k * 0.292, 2.096, 0.141], 0.027, 0.024, straw);
        bloom(k * 0.421, 1.943, 0.183, 1.319, red);
      }
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4;
        b.box(0.191 * cos(a), 1.929 + 0.191 * sin(a), 0.129, 0.152, 0.077, 0.038, cream, 0, a);
      }
      bloom(0, 1.929, 0.157, 1.71, red);
    });
  }
  // Working details unique to the household. The inn keeps a rack of room
  // keys behind reception, the bakery displays rye and buns on wooden trays.
  function tradeDetails() {
    const q = plan.sign;
    const side = -5.069 * q;
    if (kind === 'inn') {
      b.at(side, 0, 1.271, q * PI * 0.5, () => {
        b.box(0, 1.943, 0, 0.722, 0.899, 0.116, pine, 6);
        b.box(0, 1.947, 0.064, 0.629, 0.773, 0.057, green, 6);
        for (const y of [1.536, 2.353]) b.box(0, y, 0.012, 0.772, 0.067, 0.192, straw, 5);
        for (let j = 0; j < 2; j++)
          for (let i = -1; i <= 1; i++) {
            const y = 2.23 - j * 0.34;
            const u = i * 0.189;
            b.add(tube, u, y, 0.151, 0.027, 0.103, 0.027, coal, 0, 0, 0, PI / 2);
            if (i === 0 && j === 1) continue;
            b.add(handle, u, y - 0.038, 0.162, 0.041, 0.051, 0.041, straw);
            b.box(u, y - 0.157, 0.166, 0.018, 0.174, 0.021, straw);
            b.box(u + 0.022, y - 0.218, 0.165, 0.054, 0.04, 0.019, straw);
          }
      });
      b.at(side, 0, -1.155, q * PI * 0.5, () => {
        for (let i = 0; i < 3; i++) {
          const y = 1.24 + i * 0.422;
          b.box(0, y, 0, 0.759, 0.061, 0.401, pine, 5);
          b.box(0, y, 0.211, 0.798, 0.032, 0.043, straw);
          for (let j = 0; j < 3; j++)
            bottle(0.238 * (j - 1), y + 0.031, 0.006, 0.793, pick([0x394e40, 0x4c7370, 0x783339]));
        }
      });
      // A canopy over the inn's guest alcove.
      for (const bed of plan.beds) {
        b.at(bed.x, 0, bed.z, 0, () => {
          b.box(0, 2.357, 0, 1.5, 0.077, 2.414, red, 9);
          b.box(0, 2.373, 1.201, 1.506, 0.107, 0.117, oak, 5);
          b.box(0, 2.269, 1.202, 1.499, 0.162, 0.048, red);
          b.box(0, 2.191, 1.212, 1.511, 0.034, 0.086, straw);
          for (let i = -3; i <= 3; i++) {
            b.box(0.218 * i, 2.269, 1.236, 0.076, 0.076, 0.021, cream, 0, 0.785);
            b.add(tip, 0.218 * i, 2.133, 1.212, 0.037, 0.086, 0.038, straw);
          }
          for (const s of sides) {
            b.box(0.628 * s, 3.001, 0.923, 0.022, 1.187, 0.022, tar);
            b.box(0.679 * s, 2.218, 0, 0.073, 0.273, 2.333, red);
            b.box(0.682 * s, 2.096, 0, 0.078, 0.039, 2.336, straw);
          }
        });
      }
    }
    if (kind === 'shop') {
      // Each stall hangs its own dyed pennants on a slightly sagging cord.
      const xpos = plan.counter.x;
      const z = plan.counter.z;
      for (const i of sides) b.box(xpos + i * 1.391, 3.164, z - 0.283, 0.038, 0.892, 0.039, tar);
      const y = (i) => 2.523 + 0.009 * i * i;
      for (let j = -5; j <= 5; j++) {
        const x = xpos + j * 0.249;
        b.beam([x - 0.127, y(j - 0.5), z - 0.283], [x + 0.127, y(j + 0.5), z - 0.283], 0.028, 0.027, tar);
        b.add(tip, x, y(j) - 0.143, z - 0.278, 0.137, 0.318, 0.038, j % 2 ? red : green, 0, PI);
        b.box(x, y(j) - 0.084, z - 0.239, 0.077, 0.077, 0.011, cream, 0, 0.785);
      }
      b.at(side, 0, -1.031, q * PI * 0.5, () => {
        for (let i = 0; i < 3; i++) {
          const y = 1.137 + i * 0.458;
          b.box(0, y, 0.007, 1.197, 0.064, 0.389, pine, 5);
          b.box(0, y, 0.212, 1.217, 0.034, 0.032, straw);
          if (theme === 'herbs') {
            for (let j = -2; j <= 2; j++)
              bottle(0.208 * j, y + 0.032, 0.013, 0.859, pick([0x4a6950, 0x47639a, 0x814260]));
          } else for (const j of sides) goods(0.272 * j, y + 0.032, 0.007, 0.988, i);
        }
      });
      if (theme === 'herbs') {
        for (const j of [-1, 0, 1]) {
          const x = xpos + j * 1.032,
            y = 2.474 + 0.198 * j * j;
          b.box(x, (y + 3.58) / 2, -0.209, 0.019, 3.61 - y, 0.019, tar);
          pottery(x, y - 0.123, -0.209, 0.178, 0.193, pick([cream, red, blue]), flared);
          herb(x, y + 0.074, -0.209, 0.829);
          for (const i of sides) {
            for (let k = 0; k < 8; k++) {
              const a = sin(k * 1.683) * 0.042;
              b.add(
                bud,
                x + i * 0.157 + a,
                y - 0.044 - k * 0.057,
                -0.118,
                0.059,
                0.073,
                0.033,
                pick([0x599b3d, 0x367547, 0xabb534]),
                0,
                i * 1.11,
              );
            }
          }
        }
      }
      if (theme === 'bakery') {
        b.box(xpos - 0.839, 1.009, z - 0.166, 1.344, 0.053, 0.412, pine, 5);
        for (let i = -1; i <= 1; i++) {
          bread(xpos - 0.914 + i * 0.392, 1.043, z - 0.182, 0.835);
          bread(xpos - 0.912 + i * 0.392, 1.154, z - 0.186, 0.707);
        }
      }
    }
  }
  // Pine partitions vary from shoulder-high rails to curtained bed alcoves.
  // Leave open slats at eye level on the working side of each house.
  function partition(width) {
    const bedEnd = [0, 1, 5, 6, 7, 17, 18].includes(id);
    const full = ![3, 8, 11, 13].includes(id);
    const top = full ? 3.57 : 1.32;
    const edge = (width - 0.15) / 2;
    for (const i of sides) {
      b.box(i * edge, top / 2, 0, 0.15, top, 0.19, pine, 6);
      b.box(i * edge, 0.21, 0, 0.202, 0.403, 0.21, oak, 6);
      b.box(i * edge, 1.208, 0, 0.188, 0.106, 0.221, oak, 5);
      if (full) b.beam([i * edge, 2.718, 0], [i * (edge - 0.58), 3.387, 0], 0.105, 0.12, oak);
      for (const side of sides) stud(i * edge, 1.213, 0.111 * side, 0.037);
    }
    b.box(0, 0.54, 0, width - 0.18, 1.071, 0.107, green, 6);
    b.box(0, 1.098, 0, width, 0.097, 0.214, oak, 5);
    b.box(0, 0.121, 0, width, 0.211, 0.145, pine, 5);
    for (const side of sides) {
      for (let i = -2; i <= 2; i++) {
        const x = i * width * 0.152;
        b.box(x, 0.612, 0.064 * side, 0.117, 0.117, 0.019, straw, 0, PI / 4);
        b.box(x, 0.612, 0.078 * side, 0.081, 0.081, 0.016, red, 0, PI / 4);
      }
    }
    if (!full) {
      for (const i of sides) flowers(i * edge * 0.64, 1.149, 0, 0.78);
      return;
    }
    b.box(0, 3.422, 0, width, 0.197, 0.202, oak, 5);
    b.box(0, 2.514, 0, width, 0.1, 0.115, pine, 5);
    if (bedEnd) {
      // Folded woven wool panels and gilt rings.
      for (let i = -6; i <= 6; i++) {
        const x = (i * (width - 0.26)) / 13,
          z = cos(i * 2) * 0.026;
        const color = i % 2 === 0 ? red : green;
        b.box(x, 1.812, z, (width - 0.25) / 13, 1.258, 0.057, color, 9);
        for (const y of [1.28, 1.34, 2.338]) b.box(x, y, z, (width - 0.24) / 13, 0.027, 0.064, cream);
        b.add(handle, x, 2.471, 0, 0.066, 0.088, 0.061, straw, 0, 0, PI / 2);
      }
    } else {
      for (const i of sides) b.box(i * edge * 0.66, 1.804, 0, 0.048, 1.338, 0.051, oak, 6);
      hang(0, 2.423, 0);
      for (let j = -1; j <= 1; j++) bottle(0.178 * j, 1.15, 0, 0.817, j === 1 ? blue : green);
    }
  }

  function workbench(type) {
    for (const i of sides) {
      for (const j of sides) b.box(0.798 * i, 0.41, 0.296 * j, 0.115, 0.82, 0.104, pine, 6);
      b.box(0, 0.703, i * 0.306, 1.658, 0.121, 0.086, green, 5);
      b.box(0.798 * i, 0.739, 0, 0.121, 0.132, 0.683, green, 5);
      b.box(0.798 * i, 0.305, 0, 0.106, 0.091, 0.697, oak, 5);
    }
    b.box(0, 0.794, 0, 1.88, 0.088, 0.776, oak, 5);
    b.box(0, 0.814, 0.388, 1.877, 0.029, 0.019, straw);
    b.box(0, 0.383, 0, 1.641, 0.084, 0.55, pine, 5);
    basket(-0.34, 0.427, 0, 0.825);
    goods(0.384, 0.427, 0, 0.71, 1);
    if (type === 'loom') {
      for (const i of sides) {
        b.box(0.726 * i, 1.544, -0.156, 0.085, 1.539, 0.095, pine, 6);
        b.beam([i * 0.726, 0.856, 0.255], [i * 0.726, 1.713, -0.147], 0.064, 0.071, oak);
        for (const y of [1.138, 2.193]) {
          b.add(tube, 0, y, -0.156, 0.076, 1.659, 0.076, oak, 5, PI / 2);
          beadAt(0.833 * i, y, -0.156, 0.095, straw);
        }
      }
      for (let j = -12; j <= 12; j++) b.box(j * 0.046, 1.676, -0.115, 0.014, 1.084, 0.013, cream);
      b.box(0, 1.291, -0.051, 1.199, 0.624, 0.035, red, 9);
      b.box(0, 1.695, -0.036, 1.297, 0.078, 0.054, oak, 5);
      for (const i of [-2, -1, 0, 1, 2]) {
        b.box(0.205 * i, 1.329, -0.022, 0.118, 0.118, 0.027, straw, 0, PI / 4);
        b.box(0.205 * i, 1.329, 0.001, 0.075, 0.075, 0.032, green, 0, PI / 4);
      }
      for (const y of [1.108, 1.162, 1.488, 1.538]) b.box(0, y, -0.017, 1.199, 0.029, 0.039, cream);
      for (let i = 0; i < 4; i++)
        b.ball(i * 0.237 - 0.412, 0.939, 0.189, 0.119, 0.106, 0.116, [green, cream, red, blue][i]);
    } else if (type === 'dairy') {
      for (const i of sides) {
        const x = 0.681 * i;
        disc(x, 1.153, 0, 0.211, 0.62, oak, taper);
        for (const y of [0.918, 1.315, 1.457]) disc(x, y, 0, (1.5 - y) * 0.07 + 0.173, 0.039, coal);
        disc(x, 1.677, 0, 0.033, 0.458, pine);
        b.box(x, 1.898, 0, 0.224, 0.047, 0.063, oak, 5);
      }
      jug(-0.228, 0.841, 0.081, 1.118);
      cheese(0.181, 0.841, 0.001, 1.05);
    } else if (type === 'flour') {
      b.box(-0.127, 0.861, 0, 0.921, 0.043, 0.613, cream, 5);
      for (const i of [-1, 0, 1]) b.ball(i * 0.224 - 0.131, 0.931, 0.146, 0.101, 0.076, 0.094, 0xffdda1);
      b.add(tube, -0.151, 0.942, -0.141, 0.059, 0.731, 0.059, pine, 0, PI / 2);
      b.add(tube, -0.151, 0.942, -0.141, 0.088, 0.534, 0.088, oak, 0, PI / 2);
      jug(0.697, 0.842, 0.108, 1.198);
      pottery(-0.759, 0.84, 0, 0.148, 0.221, cream);
      b.ball(-0.759, 1.061, 0, 0.122, 0.089, 0.121, 0xffedc6);
    } else if (type === 'nets' || type === 'fish') {
      for (const i of sides) b.box(0.781 * i, 1.36, -0.189, 0.065, 1.235, 0.076, pine, 6);
      b.box(0, 1.934, -0.189, 1.657, 0.069, 0.069, oak, 5);
      for (let j = -3; j <= 3; j++) {
        const x = j * 0.2;
        b.box(x, 1.743, -0.198, 0.019, 0.383, 0.021, straw);
        if (type === 'nets') {
          for (let i = 0; i < 3; i++)
            for (const s of sides)
              b.beam(
                [x, 1.766 - i * 0.215, -0.198],
                [x + s * 0.187, 1.524 - i * 0.215, -0.195],
                0.022,
                0.022,
                oak,
              );
          beadAt(x, 1.819, -0.198, 0.076, j % 2 ? red : cream);
        } else {
          b.ball(x, 1.373, -0.198, 0.074, 0.193, 0.073, j % 2 ? blue : 0x90bdc9);
          b.add(tip, x, 1.58, -0.198, 0.109, 0.204, 0.047, green, 0, PI);
          beadAt(x + 0.048, 1.268, -0.144, 0.017, coal);
        }
      }
      basket(-0.264, 0.839, 0.112, 0.786, false);
      for (let i = 0; i < 3; i++)
        b.add(handle, 0.474, 0.874 + i * 0.063, 0.082, 0.185, 0.185, 0.194, straw, 0, 0, 0, PI / 2);
    } else if (type === 'snow') {
      for (const i of sides) {
        b.box(0.6 + i * 0.11, 1.222, -0.149, 0.134, 2.289, 0.05, red, 6, 0.174);
        b.box(0.4 + i * 0.11, 2.405, -0.119, 0.134, 0.18, 0.05, oak, 6, 0.174, 0, 0.44);
        b.box(0.519 + i * 0.11, 1.728, -0.124, 0.136, 0.047, 0.02, cream, 6, 0.174);
      }
      for (const s of sides)
        b.add(handle, -0.492, 1.104 + s * 0.102, 0.084, 0.296, 0.166, 0.28, oak, 0, 0, 0, PI / 2);
      bottle(-0.048, 0.842, 0.046, 1.07);
    } else if (type === 'tools' || type === 'skiff') {
      // A half-built rowing boat, or a stack of freshly planed boards.
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.281;
        if (type === 'skiff') {
          const w = 0.336 - i * 0.012;
          b.box(0, 0.895 + i * 0.063, 0, 1.163 + i * 0.105, 0.062, 0.365 + i * 0.043, i === 4 ? red : oak, 5);
          b.box(x, 1.248, 0, 0.099, 0.058, w + 0.24, pine, 5);
        } else {
          b.box(
            0,
            0.88 + i * 0.068,
            -0.104,
            1.44 - i * 0.088,
            0.063,
            0.313,
            i % 2 ? oak : pine,
            5,
            0,
            0.032 * i,
          );
        }
      }
      if (type === 'tools') {
        b.box(0.372, 0.918, 0.219, 0.694, 0.077, 0.065, pine, 5);
        b.box(0.686, 0.918, 0.219, 0.189, 0.122, 0.278, coal, 5);
        b.add(tube, -0.454, 0.986, 0.251, 0.116, 0.398, 0.117, oak, 0, PI / 2);
      }
    } else if (type === 'herbs') {
      for (let i = -2; i <= 2; i++)
        flowers(i * 0.355, 0.84, cos(i * 3) * 0.146, 1.022 + 0.118 * cos(i * 1.45));
    } else {
      for (let i = -2; i <= 2; i++) goods(i * 0.346, 0.842, 0, 0.96, i + 2);
    }
  }

  function places() {
    for (const item of plan.obstacles) {
      const { type, x, z, w, d, angle } = item;
      const span = Math.max(w, d);
      if (type === 'shelves') cupboard(x, z, angle, span, true);
      else if (type === 'screen') b.at(x, 0, z, angle, () => partition(span));
      else if (!['bench', 'logs', 'chest', 'cabinet'].includes(type))
        b.at(x, 0, z, angle, () => workbench(type));
    }
  }

  function furnish() {
    frame();
    b = new Batch();
    dinner();
    hearth(plan.stove);
    plan.beds.forEach(bed);
    places();
    if (plan.counter) {
      counter(plan.counter);
      lantern(plan.counter.x + 1.294, 1.194, plan.counter.z + 0.021);
    }
    // Shallow boot bench below the street window, clear of the sill.
    b.at(plan.frontWindow, 0, 3.828, PI, () => {
      for (const side of sides) b.box(side * 1.09, 0.24, 0, 0.12, 0.48, 0.457, pine, 6);
      b.box(0, 0.431, 0, 2.415, 0.11, 0.492, oak, 5);
      b.box(0, 0.535, 0, 2.197, 0.098, 0.437, green, 9);
      for (let i = -1; i <= 1; i++) b.box(i * 0.16, 0.55, 0, 0.06, 0.076, 0.444, cream, 9);
      basket(0.753, 0.591, 0, 0.84, false);
    });
    if (!loft) cupboard(5.094, 2.556, -PI * 0.5, 1.201, false);
    special();
    pantry();
    tradeDetails();
  }
  furnish();
  const decor = {
    cupboard,
    lantern,
    herb,
    bed,
    windowFrame,
    pottery,
    bloom,
    jug,
    basket,
    flowers,
    bread,
    cheese,
    hang,
    disc,
    bottle,
  };
  return { b, shell, lamps, embers, red, green, decor };
}
