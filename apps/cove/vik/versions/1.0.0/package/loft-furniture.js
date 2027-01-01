import * as T from './three.js';
import { stairs } from './cabin-stairs.js';
import { randomStream } from './valley.js';

const { PI, cos, sin } = Math;
const H = stairs.height;
const tar = 0x583534,
  pine = 0x865038,
  oak = 0xd39258,
  honey = 0xf2ba67,
  bronze = 0xb97133;
const ivory = 0xffe7bb,
  ink = 0x302c36,
  sea = 0x36648a;
const both = [-1, 1];
const spool = new T.CylinderGeometry(1, 1, 1, 12);
const grain = new T.IcosahedronGeometry(1, 0);

function rug({ b, red, green }, [x, z, w, d]) {
  b.at(x, 0, z, d > w ? PI / 2 : 0, () => {
    const length = Math.max(w, d),
      width = Math.min(w, d);
    for (const [j, c] of [tar, ivory, green, honey, red].entries()) {
      b.box(0, 0.002 + j * 0.002, 0, length - j * 0.158, 0.004, width - j * 0.158, c, 9);
    }
    for (const s of both) {
      for (let i = -9; i <= 9; i++) {
        const v = (i * (length - 0.47)) / 18;
        b.box(v, 0.009, s * (width * 0.5 - 0.198), 0.087, 0.008, 0.087, ivory, 0, 0, PI / 4);
      }
      for (let i = -12; i <= 12; i++) {
        b.box((length * 0.5 + 0.041) * s, 0.003, (i * (width - 0.065)) / 24, 0.102, 0.007, 0.028, ivory);
      }
    }
    for (let j = -1; j <= 1; j++) {
      const cx = j * length * 0.266;
      for (const [i, c] of [ivory, green, honey, red].entries()) {
        const span = (0.226 - i * 0.045) * width;
        b.box(cx, 0.012 + i * 0.002, 0, span, 0.003, span, c, 9, 0, PI / 4);
      }
      for (let i = 0; i < 8; i++) {
        const u = (i * PI) / 4;
        b.box(cx + cos(u) * 0.089, 0.022, sin(u) * 0.089, 0.094, 0.003, 0.041, ivory, 9, 0, -u);
      }
    }
  });
}

function bedHanging({ b, decor }, x, z, fabric) {
  b.at(x, 0, z, 0, () => {
    for (const s of both) {
      b.box(s * 0.699, 1.282, -1.042, 0.071, 2.528, 0.09, pine, 6);
      b.box(s * 0.693, 2.356, 0, 0.095, 0.115, 2.244, oak, 6);
      b.box(s * 0.677, 1.538, -0.998, 0.202, 1.83, 0.123, fabric, 9);
      b.box(s * 0.677, 1.057, -0.992, 0.228, 0.085, 0.176, honey);
    }
    b.box(0, 2.368, 0, 1.378, 0.062, 2.127, ivory, 9);
    for (const s of both) {
      b.box(0, 2.337, s * 1.127, 1.522, 0.117, 0.139, oak, 5);
      b.box(0, 2.189, s * 1.127, 1.464, 0.203, 0.041, fabric, 9);
      for (let i = -3; i <= 3; i++) {
        b.box(i * 0.196, 2.096, s * 1.126, 0.138, 0.138, 0.036, fabric, 9, PI / 4);
        b.box(i * 0.196, 2.152, s * 1.143, 0.068, 0.068, 0.031, ivory, 0, PI / 4);
      }
    }
    for (const s of both) {
      b.beam([s * 0.662, 0.844, -1.05], [s * 0.662, 2.326, 0.374], 0.092, 0.119, pine);
      decor.bloom(s * 0.669, 2.343, 1.203, 0.806, ivory);
    }
  });
}

// An embroidered banner or a pair of crossed skis is visible from the
// stairs, even when the owner's work is tucked away in a side alcove.
function wallWork(house, theme, plan) {
  const { b, red, green, decor } = theme;
  const id = house.id;
  function banner(x, y, w, h, color) {
    b.at(x, y, -3.988, 0, () => {
      b.box(0, 0.032, 0, w + 0.243, 0.057, 0.059, oak, 5);
      for (const s of both) b.ball(s * (w * 0.5 + 0.14), 0.032, 0, 0.052, 0.052, 0.052, honey);
      b.box(0, -h * 0.5, 0, w, h, 0.034, color, 9);
      for (const s of both) {
        b.box(s * w * 0.439, -h * 0.5, 0.019, 0.038, h, 0.014, honey);
        b.box(0, -h * 0.5 + s * h * 0.39, 0.018, w, 0.04, 0.022, ivory);
      }
      for (let j = -5; j <= 5; j++) b.box(w * 0.085 * j, -h - 0.056, 0, 0.031, 0.159, 0.04, ivory);
      for (let j = 0; j < 8; j++) {
        const a = (PI * j) / 4;
        b.box(0.203 * w * cos(a), 0.203 * w * sin(a) - h * 0.5, 0.037, w * 0.203, 0.058, 0.027, ivory, 0, a);
        b.box(
          0.336 * w * cos(a),
          0.336 * w * sin(a) - h * 0.5,
          0.037,
          w * 0.064,
          0.063,
          0.027,
          honey,
          0,
          PI / 4,
        );
      }
      b.box(0, -h * 0.5, 0.047, w * 0.146, w * 0.146, 0.028, honey, 0, PI / 4);
    });
  }
  function skis(x) {
    b.at(x, 1.906, -3.909, 0, () => {
      b.box(0, 0, -0.131, 1.2, 0.144, 0.102, pine, 5);
      for (const s of both) {
        const a = s * 0.377;
        b.box(0, 0, 0.071 * s, 0.153, 2.219, 0.084, red, 6, a);
        for (const t of both) {
          b.box(-0.884 * t * sin(a), 0.884 * t * cos(a), 0.071 * s + 0.049, 0.154, 0.057, 0.028, ivory, 0, a);
          b.box(-0.962 * t * sin(a), 0.962 * t * cos(a), 0.071 * s + 0.049, 0.154, 0.042, 0.028, honey, 0, a);
        }
        b.box(-1.173 * sin(a), 1.173 * cos(a), s * 0.071 + 0.039, 0.153, 0.194, 0.084, red, 6, a, 0, 0.448);
        b.box(0.333 * sin(a), -0.333 * cos(a), s * 0.071 + 0.072, 0.212, 0.151, 0.155, tar, 0, a);
      }
    });
  }
  if (id === 0) {
    for (const x of [-4.216, -3.178]) decor.hang(x, 2.833, -3.203);
    banner(1.816, 2.818, 0.916, 1.436, red);
  }
  if (id === 1 || id === 10 || id === 15) {
    for (const item of plan.obstacles) {
      if (item.type === 'bed') bedHanging(theme, item.x, item.z, id === 1 ? red : green);
    }
    if (id === 1) banner(3.32, 2.781, 1.446, 1.19, green);
    if (id === 10) banner(0.995, 2.834, 0.893, 1.413, red);
  }
  if (id === 2) banner(-0.842, 2.883, 1.184, 2.158, red);
  if (id === 4) {
    for (const x of [-4.43, -3.423, 0.837, 1.887]) decor.hang(x, 2.777, -3.256);
    banner(1.267, 2.628, 0.9, 1.38, green);
  }
  if (id === 7) banner(1.97, 2.825, 1.24, 1.619, green);
  if (id === 5 || id === 12 || id === 13) {
    // Vessel signal pennants follow a slack line just below the front truss.
    const wire = (t) => [9.6 * (t - 0.5), 3.36 - 0.637 * sin(t * PI), -2.04];
    for (let j = 0; j < 20; j++) {
      const a = wire(j / 20),
        c = wire((j + 1) / 20);
      b.beam(a, c, 0.021, 0.019, tar);
      const x = (a[0] + c[0]) * 0.5,
        y = (a[1] + c[1]) * 0.5;
      const color = [ivory, red, green, honey, sea][(id + j) % 5];
      b.box(x, y - 0.118, -2.04, 0.297, 0.256, 0.02, color, 9);
      b.box(x, y - 0.247, -2.04, 0.209, 0.209, 0.02, color, 9, PI / 4);
      b.box(x, y - 0.14, -2.019, 0.102, 0.102, 0.012, j % 5 ? ivory : green, 0, PI / 4);
    }
  }
  if (id === 13) banner(-2.754, 2.833, 1.624, 1.726, green);
  if (id === 18) skis(3.41);
}

export function furnishLoft(house, theme, plan) {
  const { b, green, red, decor } = theme;
  const rand = randomStream(7857 + house.id * 2815);
  const thread = [ivory, green, sea, red, honey, 0xad675d];
  function chest() {
    b.box(0, 0.282, 0, 1.22, 0.508, 0.643, pine, 5);
    for (let j = -2; j <= 2; j++) {
      b.box(0, 0.548 - 0.012 * j * j, 0.125 * j, 1.26, 0.077, 0.132, oak, 5);
      for (const s of both) b.box(s * 0.45, 0.589 - 0.012 * j * j, 0.125 * j, 0.081, 0.03, 0.132, ink);
    }
    for (const s of both) {
      b.box(s * 0.45, 0.288, 0.331, 0.079, 0.53, 0.025, ink);
      for (const y of [0.12, 0.459]) b.ball(s * 0.45, y, 0.352, 0.018, 0.018, 0.014, honey);
    }
    b.box(0, 0.434, 0.334, 0.201, 0.179, 0.032, bronze);
    b.box(0, 0.46, 0.355, 0.104, 0.091, 0.039, honey);
  }
  function books() {
    b.box(0, 1.146, -0.221, 1.8, 2.24, 0.069, tar, 6);
    for (const s of both) b.box(0.872 * s, 1.149, 0, 0.08, 2.278, 0.473, pine, 6);
    for (let j = 0; j < 5; j++) {
      const y = 0.107 + j * 0.431;
      b.box(0, y, 0, 1.767, 0.076, 0.453, oak, 5);
      if (j === 3) {
        decor.jug(0.563, y + 0.041, 0, 0.889);
        decor.pottery(0.292, y + 0.041, 0.009, 0.086, 0.126, sea);
      }
      let x = -0.82;
      for (let k = 0; k < (j === 3 ? 9 : 14); k++) {
        const w = 0.073 + rand() * 0.047,
          h = 0.252 + rand() * 0.101;
        const base = y + 0.04;
        b.box(x + w / 2, base + h / 2, 0.034, w, h, 0.311, thread[(k + 3 * j) % 6], 9);
        for (const line of [0.048, h - 0.044])
          b.box(x + w / 2, base + line, 0.196, w * 0.93, 0.015, 0.012, honey);
        x += w + 0.006;
      }
    }
    b.box(0, 2.244, 0, 1.93, 0.122, 0.56, oak, 5);
    decor.flowers(-0.6, 2.31, 0, 0.942);
    decor.basket(0.507, 2.31, 0, 0.875, false);
  }
  function bench() {
    for (const s of both) {
      b.box(s * 0.879, 0.372, 0, 0.118, 0.744, 0.656, pine, 6);
      b.box(s * 0.879, 0.754, 0, 0.15, 0.06, 0.671, oak, 5);
      b.box(s * 0.387, 0.672, -0.245, 0.627, 0.424, 0.162, red, 9, 0.118 * s);
      b.box(s * 0.387, 0.672, -0.159, 0.124, 0.124, 0.01, ivory, 9, PI / 4);
    }
    b.box(0, 0.537, -0.271, 1.81, 0.879, 0.089, oak, 6);
    b.box(0, 0.298, 0, 1.852, 0.183, 0.659, pine, 5);
    b.box(0, 0.45, 0.029, 1.667, 0.139, 0.583, green, 9);
    b.box(0, 0.45, 0.324, 1.667, 0.03, 0.018, honey);
  }
  function seat() {
    for (const s of both) {
      for (const v of both) b.box(s * 0.224, 0.224, v * 0.209, 0.057, 0.448, 0.057, pine, 6);
      b.box(s * 0.224, 0.746, -0.226, 0.063, 0.592, 0.064, pine, 6);
    }
    b.box(0, 0.44, 0, 0.545, 0.092, 0.495, oak, 5);
    b.box(0, 0.51, 0, 0.467, 0.052, 0.429, green, 9);
    b.box(0, 0.913, -0.223, 0.521, 0.251, 0.071, red, 5);
    decor.bloom(0, 0.916, -0.171, 1.05, ivory);
  }
  function shade() {
    for (let k = -1; k <= 1; k++) {
      b.at(k * 0.66, 0, 0, k * 0.11, () => {
        for (const side of both) b.box(side * 0.305, 0.911, 0, 0.048, 1.841, 0.046, oak, 6);
        b.box(0, 0.966, 0, 0.571, 1.585, 0.021, k === 0 ? green : red, 9);
        for (const y of [0.184, 1.785]) b.box(0, y, 0, 0.607, 0.067, 0.071, pine);
        for (const s of both) {
          b.box(0, 0.973, 0.016 * s, 0.319, 0.319, 0.019, ivory, 9, PI / 4);
          b.box(0, 0.973, 0.026 * s, 0.258, 0.258, 0.025, k === 0 ? red : green, 9, PI / 4);
          b.box(0, 0.973, 0.04 * s, 0.15, 0.15, 0.012, honey, 9, PI / 4);
        }
      });
    }
  }
  function barrel() {
    decor.disc(0, 0.478, 0, 0.37, 0.947, oak);
    for (let i = 0; i < 14; i++) {
      const yaw = (i * PI) / 7;
      b.box(0.37 * sin(yaw), 0.476, 0.37 * cos(yaw), 0.149, 0.944, 0.039, i % 2 ? pine : oak, 6, 0, yaw);
    }
    for (const y of [0.087, 0.755, 0.898]) decor.disc(0, y, 0, 0.401, 0.051, ink);
    for (let j = -2; j <= 2; j++) b.box(0, 0.959, j * 0.138, 0.716 - j * j * 0.073, 0.041, 0.131, pine, 5);
    decor.disc(0.176, 0.99, 0, 0.056, 0.027, honey);
  }
  function wool(x, y, z, shade) {
    b.ball(x, y + 0.126, z, 0.16, 0.145, 0.158, shade);
    for (let i = -2; i <= 2; i++)
      b.box(x + 0.028 * i, y + 0.126, z + 0.142, 0.01, 0.137, 0.013, ivory, 0, 0.415);
  }
  function loom() {
    for (const s of both) {
      b.box(s * 0.817, 0.981, 0, 0.107, 1.962, 0.109, pine, 6);
      b.box(s * 0.817, 0.09, 0, 0.21, 0.153, 1.19, oak, 5);
      b.beam([s * 0.817, 0.101, 0.532], [s * 0.817, 0.898, 0], 0.074, 0.085, oak);
      b.beam([s * 0.817, 0.101, -0.532], [s * 0.817, 0.898, 0], 0.074, 0.085, oak);
    }
    for (const y of [0.352, 1.183, 1.875]) {
      b.add(spool, 0, y, 0, 0.069, 1.915, 0.069, oak, 0, PI / 2);
      for (const s of both) b.add(spool, s * 0.912, y, 0, 0.09, 0.036, 0.09, bronze, 0, PI / 2);
    }
    for (let j = -15; j <= 15; j++) b.box(j * 0.04, 1.484, 0.012, 0.011, 0.775, 0.014, ivory);
    b.box(0, 0.813, 0.047, 1.232, 0.939, 0.038, red, 9);
    b.box(0, 0.56, 0.069, 1.232, 0.302, 0.013, green, 9);
    for (const y of [0.513, 0.588, 1.127, 1.205]) b.box(0, y, 0.083, 1.228, 0.029, 0.018, honey);
    for (let j = -2; j <= 2; j++) {
      b.box(j * 0.228, 0.898, 0.071, 0.144, 0.144, 0.018, ivory, 9, PI / 4);
      b.box(j * 0.228, 0.898, 0.087, 0.089, 0.089, 0.017, green, 9, PI / 4);
    }
    for (let k = -11; k <= 11; k++) b.box(k * 0.052, 0.26, 0.037, 0.027, 0.191, 0.041, ivory);
  }
  function trestle(w, d) {
    for (const s of both) {
      for (const t of both)
        b.box((w * 0.5 - 0.119) * s, 0.404, (d * 0.5 - 0.108) * t, 0.09, 0.808, 0.103, pine, 6);
      b.box(0, 0.679, (d * 0.5 - 0.109) * s, w - 0.129, 0.165, 0.062, pine, 5);
    }
    b.box(0, 0.164, 0, w - 0.154, 0.097, 0.099, oak, 5);
    for (const j of [-1, 0, 1]) b.box(0, 0.789, (j * d) / 3, w, 0.1, d / 3 - 0.007, oak, 5);
  }
  // Each strake widens slightly toward the top of the hull.
  function modelBoat() {
    b.box(0, 0.907, 0, 1.433, 0.136, 0.44, tar, 5);
    for (const side of both) {
      b.box(0.45 * side, 1.03, 0, 0.108, 0.203, 0.41, bronze);
      b.box(side * 0.391, 1.684, 0, 0.034, 1.327, 0.033, pine, 6);
      b.box(side * 0.391, 2.137, 0, 0.737, 0.039, 0.033, oak);
      for (let j = 0; j < 9; j++) {
        const t = j / 8;
        const mx = side * 0.391;
        b.box(
          mx,
          2.076 - j * 0.073,
          0.022 + 0.088 * sin(t * PI),
          0.683 + t * 0.039,
          0.08,
          0.027,
          j % 4 ? ivory : red,
          9,
        );
      }
      b.beam([side * 0.391, 2.291, 0], [side * 0.962, 1.298, 0], 0.011, 0.014, ink);
      b.box(0.391 * side + 0.117, 2.293, 0, 0.231, 0.104, 0.024, red, 9);
    }
    for (let j = 0; j < 4; j++) {
      const w = 1.177 + j * 0.161,
        y = 1.082 + j * 0.069;
      b.box(0, y, 0, w, 0.069, 0.269 + j * 0.047, j === 3 ? green : oak, 5);
      for (const s of both) {
        b.box(s * (w * 0.5 + 0.107), y + 0.066, 0, 0.293, 0.071, 0.29, pine, 5, s * 0.516);
        if (j === 2)
          for (let i = -2; i <= 2; i++)
            b.ball(i * 0.279, 1.252, 0.189 * s, 0.052, 0.049, 0.033, i % 2 ? red : ivory);
      }
    }
  }
  function brassScope() {
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * PI) / 3;
      b.beam([0.498 * cos(a), 0.013, 0.498 * sin(a)], [0, 1.419, 0], 0.062, 0.069, oak);
    }
    decor.disc(0, 1.22, 0, 0.115, 0.195, bronze);
    const tilt = PI / 2 - 0.224;
    function pipe(offset, length, r, c) {
      b.add(spool, 0, 1.437 + offset * cos(tilt), offset * sin(tilt), r, length, r, c, 0, 0, 0, tilt);
    }
    pipe(0, 1.324, 0.12, bronze);
    pipe(-0.716, 0.213, 0.062, ink);
    for (const n of [-0.609, -0.136, 0.143, 0.597]) pipe(n, 0.052, 0.142, honey);
    pipe(0.666, 0.155, 0.174, ink);
    pipe(0.747, 0.018, 0.149, 0x427789);
  }
  function chart() {
    b.box(0, 0.862, 0, 1.222, 0.021, 0.721, ivory, 9, 0, 0.067);
    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      b.add(
        grain,
        t - 0.5,
        0.876,
        0.143 * cos(t * 6.21),
        0.082,
        0.005,
        0.054 + rand() * 0.098,
        i % 4 ? 0x759573 : honey,
      );
    }
    for (const sign of both)
      b.add(spool, sign * 0.607, 0.912, -0.039 * sign, 0.051, 0.729, 0.051, honey, 0, 0, 0.067, PI / 2);
    for (let i = 0; i < 4; i++)
      b.box(-0.874, 0.876 + i * 0.064, -0.126, 0.377, 0.063, 0.411, thread[i + 1], 9, 0, 0.025 * i);
    decor.bottle(0.872, 0.84, -0.19, 0.996, green);
    decor.pottery(0.887, 0.84, 0.171, 0.102, 0.117, ink);
    b.beam([0.884, 0.903, 0.17], [0.783, 1.333, 0.258], 0.021, 0.028, bronze);
  }
  const draw = {
    bed: () => decor.bed({ x: 0, z: 0 }, 0),
    press: () => decor.cupboard(0, 0, 0, 1.848, true),
    books,
    cask: barrel,
    chest,
    bench,
    chair: seat,
    screens: shade,
    tube: brassScope,
    loom,
    atlas: () => {
      trestle(2.29, 0.96);
      chart();
    },
    ship: () => {
      trestle(2.29, 0.96);
      modelBoat();
    },
    butter: () => {
      trestle(2.29, 0.96);
      for (const x of [-0.793, -0.201, 0.386]) {
        const n = x < -0.65 ? 2 : 3;
        for (let i = 0; i < n; i++) decor.cheese(x, 0.844 + i * 0.176, -0.067, 1.362);
      }
      decor.jug(0.867, 0.844, 0.086, 1.18);
      decor.bottle(0.677, 0.844, -0.284, 0.936, green);
    },
    bread: () => {
      trestle(2.29, 0.96);
      for (const x of [-0.882, -0.431, 0.016, 0.476, 0.912]) {
        for (const z of [-0.225, 0.152]) decor.bread(x, 0.847, z, 0.945);
        decor.bread(x, 0.972, -0.048, 0.805);
      }
    },
    yarn: () => {
      trestle(1.91, 0.81);
      for (let k = 0; k < 5; k++) {
        const x = (k - 2) * 0.341;
        wool(x, 0.843, 0.166, thread[k]);
        wool(x, 0.843, -0.155, thread[k + 1]);
        wool(x, 1.023, 0, thread[5 - k]);
      }
    },
    plants: () => {
      trestle(1.86, 0.68);
      for (const j of [-2, -1, 0, 1, 2])
        decor.flowers(j * 0.359, 0.845, rand() * 0.181 - 0.1, rand() * 0.389 + 0.67);
    },
  };
  b.at(0, H, 0, 0, () => {
    rug(theme, plan.rug);
    wallWork(house, theme, plan);
    for (const piece of plan.obstacles) b.at(piece.x, 0, piece.z, piece.yaw, draw[piece.type]);
  });
  decor.lantern(0, H + 2.794, -0.68, false, 1.396);
  b.box(0, H + 3.086, -0.68, 0.031, 0.38, 0.033, ink);
  for (const s of both) {
    const x = 4.967 * s;
    b.box(x, H + 1.924, -1.988, 0.519, 0.057, 0.237, oak);
    b.beam([x + s * 0.221, H + 1.57, -1.988], [x, H + 1.903, -1.988], 0.048, 0.067, pine);
    decor.lantern(x, H + 2.117, -1.988, false, 0.91);
  }
}
