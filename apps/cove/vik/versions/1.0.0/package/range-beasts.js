import {
  hide,
  metal,
  glow,
  iris,
  gold,
  bronze,
  ivory,
  ink,
  cream,
  sides,
  jewel,
  arc,
  spike,
} from './keeper-art.js';
import { createKeeper } from './keepers.js';
import { shadow } from './sculpt.js';

const { sin, cos, PI, max, abs } = Math,
  tau = 2 * PI;
const jade = 0x43edbf,
  frost = 0xbdfaff,
  sun = 0xff7821,
  amethyst = 0xb276ff;

function eye(k, x, y, z, r) {
  k.paint(iris, 0.68);
  k.oval(ink, x, y, z, 1.28 * r, 1.11 * r, r * 0.62);
  k.paint(glow, 0.26);
  k.oval(cream, x, y, z - r * 0.32, r, r * 0.87, r * 0.53);
  k.paint(iris, 0.2);
  k.oval(ink, x, y, z - r * 0.74, r * 0.34, r * 0.67, r * 0.16, 8);
  k.oval(ivory, x - r * 0.31, y + r * 0.36, z - r * 0.83, r * 0.22, r * 0.21, r * 0.14, 6);
}
function crest(k, x, y, z, r) {
  k.paint(metal, 0.76);
  jewel(k, bronze, x, y, z, r * 1.24, r * 1.69, r * 0.49);
  jewel(k, gold, x, y, z - r * 0.07, r * 1.1, r * 1.51, r * 0.49);
  k.paint(glow, 0.25);
  jewel(k, cream, x, y, z - r * 0.16, r * 0.83, r * 1.25, r * 0.52);
}
function shag(k, c, base, tip, w) {
  const mid = base.map((a, i) => a * 0.51 + tip[i] * 0.49);
  k.cord(c, [base, mid, tip], (t) => w * (0.04 + 0.96 * (1 - t * t)), 7, 4);
}

// Cloven hooves and soft paws share a diagonal trot. The horns, brow,
// shoulder plates and high hump are attached independently of the front legs.
function runner(k, rig, kind) {
  const ox = kind === 'ox',
    cat = kind === 'lynx';
  const coat = ox ? 0x584239 : cat ? 0xaad1ed : 0x923e26;
  const back = ox ? 0x384c4e : cat ? 0x4c75a2 : 0x4f2330;
  const pale = ox ? 0xdcb784 : cat ? 0xfffdf3 : 0xf2ba75;
  const { bone, paint, oval, cord, select } = k;
  const body = bone(rig, 0, 1.04, 0);
  paint(hide, 0.95);
  oval(coat, 0, 0, 0, 0.57, 0.59, 0.97, 16);
  oval(back, 0, 0.29, -0.23, 0.62, ox ? 0.68 : 0.4, 0.79, 18);
  oval(pale, 0, -0.13, -0.55, 0.515, 0.46, 0.56);
  const legs = [];
  for (const a of sides)
    for (const b of sides) {
      const fore = b < 0;
      const leg = bone(body, a * 0.345, -0.05, b * 0.57);
      paint(hide, 0.82);
      oval(fore ? back : coat, 0, -0.12, 0, 0.246, 0.407, 0.285);
      cord(
        coat,
        [
          [0, 0, 0],
          [0, -0.33, fore ? 0.07 : -0.12],
          [0, -0.53, fore ? 0.015 : 0.08],
        ],
        (t) => 0.2 - 0.078 * t,
        9,
        5,
      );
      const shin = bone(leg, 0, -0.5, fore ? 0.015 : 0.08);
      cord(
        cat ? ivory : back,
        [
          [0, 0, 0],
          [0, -0.24, 0.01],
          [0, -0.39, -0.081],
        ],
        (t) => 0.136 - 0.03 * t,
        8,
        4,
      );
      oval(cat ? ivory : ink, 0, -0.39, -0.11, cat ? 0.197 : 0.157, 0.119, cat ? 0.242 : 0.209);
      if (cat) for (const j of [-1, 0, 1]) oval(0xdee7fb, j * 0.093, -0.425, -0.27, 0.075, 0.086, 0.096, 6);
      if (!cat) for (const s of sides) oval(0x342833, s * 0.07, -0.45, -0.192, 0.073, 0.083, 0.136, 7);
      if (ox) {
        paint(metal, 0.8);
        oval(bronze, 0, -0.18, 0, 0.172, 0.127, 0.175);
        paint(glow, 0.46);
        oval(cream, 0, -0.17, 0, 0.18, 0.032, 0.18);
      }
      legs.push({ leg, shin, phase: a * b });
    }
  select(body);
  for (const s of sides) {
    paint(hide, 0.75);
    for (let i = 0; i < 7; i++) {
      const z = -0.75 + i * 0.235;
      shag(
        k,
        i % 2 ? coat : back,
        [s * 0.412, 0.236, z],
        [s * (ox ? 0.72 : 0.61), ox ? -0.63 : -0.31, z + 0.19],
        0.177,
      );
      if (cat) oval(back, s * (0.56 - 0.12 * z * z), 0.19 - 0.16 * (i % 2), z, 0.067, 0.104, 0.085, 7);
    }
    if (ox)
      for (let j = 0; j < 4; j++) {
        const z = -0.77 + j * 0.36,
          h = 1.17 - 0.118 * j;
        paint(metal, 1);
        spike(k, j % 2 ? 0x52726b : 0x859588, [s * 0.29, 0.29, z], [s * 0.56, h, z + 0.21], 0.31, 0.068);
        paint(glow, 0.31);
        spike(k, jade, [s * 0.48, 0.42, z - 0.12], [s * 0.56, h - 0.13, z + 0.14], 0.058);
      }
  }
  const tail = bone(body, 0, 0.17, 0.76);
  paint(hide, 0.78);
  cord(
    back,
    [
      [0, 0, 0],
      [0, 0.06, 0.31],
      [0, -0.2, 0.57],
      [0, -0.415, 0.51],
    ],
    cat ? 0.12 : 0.048,
  );
  oval(cat ? ink : pale, 0, -0.38, 0.53, 0.118, 0.158, 0.11);
  const head = bone(body, 0, 0.205, -0.82);
  paint(hide, 0.82);
  oval(coat, 0, 0.08, -0.2, 0.56, 0.58, 0.531, 16);
  if (cat) {
    for (const s of sides) oval(ivory, s * 0.139, -0.142, -0.531, 0.201, 0.159, 0.195, 12);
    oval(pale, 0, -0.236, -0.404, 0.185, 0.119, 0.223, 12);
  } else oval(pale, 0, -0.19, -0.48, 0.41, 0.31, 0.37, 12);
  oval(
    cat ? ink : back,
    0,
    -0.155,
    cat ? -0.724 : -0.75,
    cat ? 0.102 : 0.335,
    cat ? 0.075 : 0.222,
    cat ? 0.061 : 0.185,
    12,
  );
  for (const s of sides) {
    paint(hide, 0.9);
    if (!cat) oval(ink, s * 0.125, -0.16, -0.93, 0.05, 0.07, 0.022);
    spike(k, back, [s * 0.31, 0.29, -0.07], [s * 0.566, cat ? 0.99 : 0.72, -0.08], 0.214);
    spike(k, pale, [s * 0.32, 0.34, -0.195], [s * 0.55, cat ? 0.88 : 0.68, -0.13], 0.12);
    if (cat) {
      paint(hide, 0.17);
      for (let i = -1; i <= 1; i++) {
        spike(
          k,
          ink,
          [s * (0.522 + i * 0.02), 0.824, -0.064],
          [s * (0.68 + i * 0.073), 1.17 - 0.065 * i * i, 0.092],
          0.042,
        );
        cord(
          ink,
          [
            [s * 0.19, -0.145, -0.71],
            [s * 0.476, -0.142 + i * 0.063, -0.669],
            [s * 0.716, -0.12 + i * 0.126, -0.566],
          ],
          0.007,
          4,
          4,
        );
      }
      for (let i = 0; i < 3; i++)
        shag(
          k,
          i === 1 ? ink : ivory,
          [s * 0.369, 0.043, -0.415],
          [s * (0.706 - i * 0.064), -0.262 - i * 0.113, -0.34],
          0.107,
        );
    }
    for (let i = 0; i < 3; i++)
      shag(
        k,
        i === 1 ? pale : back,
        [s * 0.405, 0.24 - i * 0.15, -0.37],
        [s * (0.77 - i * 0.06), -0.08 - i * 0.205, -0.28],
        0.165,
      );
    eye(k, s * 0.287, 0.12, -0.602, cat ? 0.142 : 0.105);
    paint(hide, 0.86);
    cord(
      back,
      [
        [s * 0.085, 0.194, -0.672],
        [s * 0.315, 0.257, -0.614],
        [s * 0.55, 0.38, -0.41],
      ],
      (t) => 0.103 - 0.054 * t,
      8,
    );
    if (!cat) {
      paint(metal, 0.85);
      if (ox) {
        const horn = [
          [s * 0.26, 0.42, -0.26],
          [s * 0.72, 0.32, -0.21],
          [s * 1.06, 0.38, -0.28],
          [s * 1.29, 0.708, -0.37],
          [s * 1.34, 1.21, -0.6],
        ];
        cord(ivory, horn, (t) => 0.241 * (1 - t) ** 0.7 + 0.006, 12, 22);
        cord(bronze, horn.slice(0, 2), (t) => 0.268 - 0.043 * t, 11, 8);
        cord(
          gold,
          [
            [s * 0.655, 0.326, -0.213],
            [s * 0.734, 0.316, -0.21],
          ],
          0.232,
          13,
          2,
        );
        paint(glow, 0.25);
        jewel(k, jade, s * 0.968, 0.13, -0.313, 0.069, 0.22, 0.079);
      } else
        cord(
          ivory,
          [
            [s * 0.227, -0.32, -0.65],
            [s * 0.438, -0.206, -0.86],
            [s * 0.526, 0.087, -0.936],
          ],
          (t) => 0.123 * (1 - t) + 0.007,
          10,
          9,
        );
    }
  }
  paint(hide, 0.75);
  if (ox)
    for (let j = -2; j <= 2; j++)
      shag(k, back, [j * 0.127, -0.31, -0.43], [j * 0.175, -0.936 + 0.1 * abs(j), -0.6], 0.14);
  crest(k, 0, 0.4, -0.67, ox ? 0.187 : 0.103);
  return (p) => {
    const { pace, gait, leap, prep, slam, time: t, cast, roar } = p;
    const gallop = sin(gait * 2) * pace;
    body.position.y =
      1.04 +
      0.055 * gallop -
      0.23 * (prep + cast) +
      0.7 * leap -
      0.155 * slam -
      0.12 * p.sleep +
      0.024 * sin(t * 2.85);
    body.rotation.x = 0.18 * roar - 0.165 * (cast + prep) + 0.16 * leap - 0.18 * slam + 0.072 * gallop;
    head.rotation.x =
      0.16 * roar - 0.46 * (cast + prep) - 0.29 * slam + 0.19 * p.recoil + 0.058 * sin(t * 2.85);
    head.rotation.y = 0.21 * sin(t * 1.6) * p.sleep;
    tail.rotation.y = 0.73 * sin(t * 4.4 + gait);
    for (const a of legs) {
      const stride = sin(gait) * a.phase;
      a.leg.rotation.x = stride * pace * 0.64 + leap * (a.leg.position.z < 0 ? 0.56 : -0.43);
      a.shin.rotation.x = -0.68 * pace * max(0, stride) + 0.36 * prep;
    }
  };
}

function owl(k, rig) {
  const { bone, paint, oval, select, cord } = k;
  const deep = 0x27385c,
    blue = 0x5086ae;
  const breast = bone(rig, 0, 1.54, 0);
  paint(hide, 1);
  oval(deep, 0, 0, 0.13, 0.83, 1.08, 0.78, 16);
  oval(ivory, 0, 0.084, -0.226, 0.776, 1.05, 0.68, 16);
  for (let i = -2; i <= 2; i++) {
    shag(k, i % 2 ? blue : deep, [i * 0.18, -0.415, 0.37], [i * 0.375, -0.934, 1.36], 0.209);
    for (let j = 0; j < 3; j++) {
      const a = i * 0.193,
        y = -0.13 - j * 0.21;
      shag(
        k,
        j % 2 ? blue : deep,
        [a, y, -0.89 + 0.31 * i * i * 0.029 + 0.056 * j],
        [a, y - 0.115, -0.92 + 0.02 * i * i + 0.085 * j],
        0.065,
      );
    }
  }
  const wings = [];
  for (const s of sides) {
    const wing = bone(breast, s * 0.54, 0.33, 0.03);
    paint(hide, 0.87);
    oval(blue, s * 0.49, 0.035, 0, 0.816, 0.38, 0.41);
    for (let i = 0; i < 10; i++) {
      const f = i / 9;
      const tip = [s * (3.16 - f * 2.31), 0.78 - 1.947 * f, 0.24 + 0.98 * f];
      const start = [s * (0.88 - 0.67 * f), 0.14 - 0.25 * f, 0.045];
      shag(k, i % 2 ? blue : deep, start, tip, 0.245);
      shag(
        k,
        i % 2 ? ivory : 0xb9e1fc,
        [start[0], start[1] + 0.06, -0.18],
        [tip[0] * 0.844, tip[1] * 0.864 - 0.1, tip[2] - 0.23],
        0.201,
      );
      paint(glow, 0.34);
      spike(k, frost, [tip[0] * 0.87, tip[1] * 0.87, tip[2] - 0.054], tip, 0.086);
      paint(hide, 0.81);
    }
    paint(metal, 0.73);
    cord(
      gold,
      [
        [0, 0.04, -0.33],
        [s * 0.69, 0.26, -0.36],
        [s * 1.55, 0.18, -0.24],
      ],
      (t) => 0.102 * (1 - t) + 0.017,
    );
    crest(k, s * 0.64, 0.052, -0.435, 0.165);
    const foot = bone(breast, s * 0.35, -0.741, -0.296);
    for (let i = -1; i <= 1; i++) spike(k, gold, [0, 0, 0], [i * 0.14, -0.38, -0.32], 0.105);
    wings.push({ wing, s, foot });
  }
  const neck = bone(breast, 0, 0.78, -0.28);
  paint(hide, 0.9);
  oval(deep, 0, 0, 0, 1, 0.791, 0.815, 18);
  for (const s of sides) {
    paint(hide, 0.85);
    oval(ivory, s * 0.395, -0.03, -0.331, 0.59, 0.637, 0.483, 16);
    oval(blue, s * 0.39, 0, -0.699, 0.436, 0.413, 0.166, 16);
    eye(k, s * 0.39, 0, -0.814, 0.271);
    paint(hide, 0.66);
    cord(
      deep,
      [
        [s * 0.064, 0.14, -0.976],
        [s * 0.357, 0.292, -0.885],
        [s * 0.749, 0.389, -0.697],
        [s * 1.18, 0.783, -0.309],
      ],
      (t) => 0.143 * (1 - t * t) + 0.005,
      8,
      12,
    );
    shag(k, ivory, [s * 0.29, 0.51, -0.38], [s * 1.09, 0.977, 0.041], 0.188);
  }
  paint(metal, 0.76);
  spike(k, gold, [0, 0.033, -0.814], [0, -0.432, -0.943], 0.172);
  crest(k, 0, 0.595, -0.701, 0.173);
  return (p) => {
    const f = sin(p.time * 3.74 + p.gait * 0.165);
    breast.position.y = 1.49 + 0.19 * f + 0.53 * p.cast + 0.82 * p.leap - 0.32 * p.slam - 0.19 * p.sleep;
    breast.rotation.x = -0.25 * p.prep - 0.41 * p.slam + 0.22 * p.cast;
    neck.rotation.z = 0.18 * sin(p.time * 1.39) + 0.21 * p.recoil;
    neck.rotation.y = 0.56 * sin(p.time * 1.45) * p.sleep;
    for (const { wing, s, foot } of wings) {
      wing.rotation.z = s * (0.32 * f - 0.06 + 0.71 * p.cast - 0.49 * p.slam - 0.49 * p.sleep);
      wing.rotation.y = -s * (0.49 + 0.39 * p.sleep + 0.24 * f - 0.38 * p.cast);
      foot.rotation.x = 0.77 * p.leap - 0.41;
    }
  };
}

function carapace(k, rig, large) {
  const { bone, select, paint, oval, cord } = k;
  const red = large ? 0x972039 : 0x185769,
    shell = large ? 0xe34524 : 0xd29125;
  const skin = 0x392144;
  const body = bone(rig, 0, 0.8, 0);
  paint(hide, 0.85);
  oval(skin, 0, 0, 0, 0.723, 0.502, 1.07, 16);
  const legs = [],
    hands = [];
  for (const s of sides) {
    for (let i = 0; i < (large ? 4 : 3); i++) {
      const z = (i - 1.5) * 0.404;
      const leg = bone(body, s * 0.47, 0, z);
      paint(metal, 0.7);
      const dx = s * (1.03 - 0.087 * Math.abs(i - 1.5)),
        dz = z * 0.86;
      cord(
        red,
        [
          [0, 0, 0],
          [dx * 0.46, 0.09, dz * 0.59],
          [dx, 0.219, dz],
        ],
        (t) => 0.138 - 0.042 * t,
        7,
      );
      oval(shell, dx, 0.219, dz, 0.127, 0.15, 0.135);
      const foot = bone(leg, dx, 0.219, dz);
      spike(k, skin, [0, 0, 0], [s * 0.27, -1.07, dz * 0.051], 0.136);
      spike(k, gold, [0, 0, 0], [s * 0.17, -0.405, dz * 0.037], 0.145, 0.031);
      legs.push({ leg, foot, s, sign: i % 2 ? -1 : 1 });
    }
    if (!large) {
      const lid = bone(body, s * 0.44, 0.25, -0.47);
      paint(metal, 0.89);
      oval(shell, s * 0.04, -0.084, 0, 0.387, 0.535, 0.386, 12);
      oval(red, s * 0.04, -0.064, -0.088, 0.337, 0.459, 0.334, 12);
      crest(k, s * 0.008, 0.012, -0.416, 0.182);
      hands.push({ s, lid });
      continue;
    }
    const hand = bone(body, s * 0.44, 0, -0.535);
    paint(metal, 0.9);
    cord(
      red,
      [
        [0, 0, 0],
        [s * 0.61, 0.014, -0.32],
        [s * 0.85, 0.151, -0.841],
      ],
      (t) => 0.181 + 0.049 * cos(t * tau),
      9,
    );
    const palm = bone(hand, s * 0.85, 0.151, -0.841);
    oval(red, 0, 0, 0, 0.389, 0.374, 0.52);
    oval(shell, s * 0.061, 0.138, 0, 0.344, 0.262, 0.459);
    cord(
      gold,
      [
        [s * 0.31, 0, 0.105],
        [s * 0.12, 0.345, -0.081],
        [-s * 0.195, 0.26, -0.179],
      ],
      0.052,
    );
    spike(k, shell, [s * 0.146, 0.017, -0.209], [s * 0.091, 0.211, -1.16], 0.286);
    crest(k, s * 0.176, 0.217, -0.428, 0.104);
    const thumb = bone(palm, -s * 0.184, 0, -0.195);
    paint(metal, 0.72);
    cord(
      gold,
      [
        [0, 0, 0],
        [-s * 0.249, 0.079, -0.361],
        [-s * 0.188, 0.165, -0.821],
      ],
      (t) => 0.161 * (1 - t) + 0.013,
      8,
    );
    hands.push({ s, hand, thumb });
    select(body);
    if (!large) {
      paint(metal, 1);
      oval(shell, s * 0.321, 0.344, 0.093, 0.442, 0.42, 0.937, 15);
      cord(
        gold,
        [
          [s * 0.069, 0.46, -0.71],
          [s * 0.068, 0.68, 0.06],
          [s * 0.11, 0.442, 0.93],
        ],
        0.066,
      );
    }
  }
  select(body);
  paint(metal, 0.82);
  for (let i = 0; i < 4; i++) {
    const z = i * 0.386 - 0.528;
    oval(red, 0, 0.14, z, 0.743 - 0.036 * i, 0.463 - 0.034 * i, 0.398, 12);
    if (large) {
      oval(shell, 0, 0.291, z, 0.607 - 0.022 * i, 0.36 - 0.03 * i, 0.326, 12);
      spike(k, gold, [0, 0.459, z], [0, 0.787, z + 0.258], 0.122);
    }
  }
  oval(skin, 0, 0.044, -0.742, 0.631, 0.465, 0.448, 12);
  for (const s of sides) {
    eye(k, s * 0.272, 0.08, -1.148, 0.143);
    eye(k, s * 0.457, 0.179, -1.034, 0.074);
    spike(k, ivory, [s * 0.204, -0.071, -1.034], [s * 0.155, -0.377, -1.355], 0.128);
  }
  crest(k, 0, 0.35, -1.027, 0.142);
  const joints = [];
  if (large) {
    let parent = body;
    for (let i = 0; i < 7; i++) {
      parent = bone(parent, 0, i ? 0.528 : 0.04, i ? 0 : 0.89);
      joints.push(parent);
      paint(metal, 0.89);
      const w = 0.32 - 0.019 * i;
      oval(red, 0, 0.236, 0, w, 0.368, w, 10);
      oval(shell, 0, 0.205, 0.077, w * 0.93, 0.26, w, 10);
      oval(gold, 0, 0.417, 0, w * 0.847, 0.076, w * 0.847, 10);
      paint(glow, 0.31);
      oval(sun, 0, 0.488, 0, w * 0.729, 0.066, w * 0.729, 10);
    }
    paint(metal, 0.82);
    oval(skin, 0, 0.676, 0, 0.316, 0.442, 0.339);
    paint(glow, 0.48);
    cord(
      sun,
      [
        [0, 0.612, -0.11],
        [0, 1.035, -0.06],
        [0, 1.495, -0.167],
      ],
      (t) => 0.241 * (1 - t) + 0.012,
      9,
    );
  } else {
    paint(metal, 0.8);
    cord(
      gold,
      [
        [0, 0.26, -1],
        [0, 0.526, -1.36],
        [0, 0.95, -1.427],
      ],
      (t) => 0.124 - 0.075 * t,
      9,
    );
    for (const s of sides) spike(k, gold, [0, 0.811, -1.4], [s * 0.325, 1.01, -1.37], 0.089);
  }
  return (p) => {
    const { time: t, gait, pace, cast, slam, prep, leap, sleep } = p;
    const guard = !large && p.guarding;
    body.position.y =
      0.824 + 0.047 * sin(t * 4.7) + 0.66 * leap - 0.196 * prep - 0.133 * sleep - 0.207 * slam;
    body.rotation.x = 0.19 * cast - 0.16 * slam - 0.119 * p.recoil;
    for (const { s, leg, foot, sign } of legs) {
      const wave = s * sign * sin(gait * 1.65) * pace;
      leg.rotation.y = 0.43 * wave;
      leg.rotation.z = s * (0.34 * max(0, wave) + 0.23 * leap);
      foot.rotation.z = -leg.rotation.z * 0.8;
    }
    for (const { s, hand, thumb, lid } of hands) {
      if (lid) {
        lid.position.z = guard ? -1 : -0.46;
        lid.position.x = s * (guard ? 0.338 : 0.49);
        lid.rotation.y = -s * (guard ? 0.054 : 0.68);
        continue;
      }
      hand.rotation.x = 0.46 * (cast + prep) + 0.07 * sin(t * 4 + s) - 0.18 * slam + (guard ? 0.39 : 0);
      hand.rotation.y =
        s * ((guard ? 0.63 : 0) + 0.29 * (slam + leap) - 0.31 * cast + 0.082 * sin(t * 2 + s));
      thumb.rotation.y = s * (0.22 * sin(t * 4) + 0.49 * (cast + prep));
    }
    joints.forEach((joint, i) => {
      joint.rotation.x =
        (i === 0 ? 1.17 : i === 1 ? -0.42 : -0.57) + 0.11 * cast - 0.238 * slam + 0.06 * sin(t * 3.3 + i);
      joint.rotation.z = 0.086 * sin(t * 2.8 + 0.55 * i) * (1 - cast);
    });
  };
}

function nocturne(k, rig, big) {
  const { bone, select, paint, oval, cord } = k;
  const core = bone(rig, 0, 1.6, 0),
    midnight = 0x251946,
    violet = 0x6951ad,
    pink = 0xdf88e8;
  const rings = [],
    ribbons = [];
  paint(metal, 0.95);
  if (big) {
    oval(midnight, 0, 0, 0, 0.844, 0.823, 0.773, 18);
    arc(k, gold, 0, 0, -0.453, 0.715, 0.706, 0.092, 36);
    arc(k, violet, 0, 0, -0.626, 0.632, 0.628, 0.108, 36);
    eye(k, 0, 0, -0.714, 0.47);
    for (let j = 0; j < 2; j++) {
      const ring = bone(core);
      rings.push(ring);
      const r = 1.14 + j * 0.64;
      paint(metal, 0.82);
      arc(k, j ? gold : violet, 0, 0, 0, r, r, 0.068, 48);
      paint(glow, 0.47);
      arc(k, pink, 0, 0, 0, r - 0.108, r - 0.108, 0.031, 48);
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4,
          x = sin(a),
          y = cos(a),
          thorn = bone(ring, r * x, r * y);
        paint(metal, 0.86);
        jewel(k, i % 2 ? gold : violet, 0, 0, 0, 0.203, i % 2 ? 0.33 : 0.616, 0.18, 5);
        crest(k, 0, 0.069, -0.17, i % 2 ? 0.073 : 0.119);
        thorn.userData.angle = -a;
      }
    }
  } else {
    oval(violet, 0, 0.215, 0, 0.661, 0.653, 0.586, 16);
    oval(midnight, 0, -0.063, -0.026, 0.706, 0.387, 0.652, 16);
    paint(metal, 0.8);
    oval(gold, 0, -0.046, 0, 0.731, 0.117, 0.704, 16);
    for (const s of sides) eye(k, s * 0.187, -0.19, -0.6, 0.136);
    crest(k, 0, 0.286, -0.567, 0.147);
    for (const s of sides) {
      paint(metal, 0.64);
      spike(k, pink, [s * 0.419, 0.36, 0.01], [s * 0.934, 0.816, 0.13], 0.163);
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    const joint = bone(core, sin(a) * 0.434, -0.256, cos(a) * 0.442);
    paint(metal, 0.63);
    const h = big ? 1.179 : 0.73;
    cord(
      i % 2 ? midnight : violet,
      [
        [0, 0, 0],
        [0, -h * 0.5, 0.14],
        [0.07, -h, 0.029],
      ],
      (t) => 0.089 - 0.06 * t,
      7,
    );
    paint(glow, 0.25);
    jewel(k, pink, 0.07, -h, 0.034, 0.065, 0.159, 0.067);
    ribbons.push(joint);
  }
  return (p) => {
    const t = p.time;
    core.position.y =
      (big ? 2.15 : 1.39) +
      0.192 * sin(t * 2.94) +
      0.66 * p.cast +
      0.92 * p.leap -
      0.31 * p.slam -
      0.17 * p.sleep;
    core.rotation.x = -0.215 * p.prep + 0.21 * p.recoil;
    core.rotation.z = 0.12 * sin(t * 2.08);
    rings.forEach((ring, j) => {
      const direction = j ? -1 : 1;
      ring.rotation.set(
        j ? 0.82 + 0.35 * cos(t * 1.66) : -0.16,
        0.43 * direction * sin(t * 0.85),
        t * 0.54 * direction + p.cast * 1.85,
      );
      ring.scale.setScalar(1 + 0.21 * p.cast + 0.064 * p.storm - 0.17 * p.slam);
      for (const thorn of ring.children) thorn.rotation.z = thorn.userData.angle;
    });
    ribbons.forEach((b, i) => {
      b.rotation.x = 0.51 * sin(t * 3 + i) + 0.6 * p.pace;
      b.rotation.z = 0.36 * cos(t * 4.2 + i);
    });
  };
}

const models = {
  ox: [(k, r) => runner(k, r, 'ox'), jade, sun],
  boar: [(k, r) => runner(k, r, 'boar'), sun, gold, true],
  lynx: [(k, r) => runner(k, r, 'lynx'), frost, amethyst, true],
  owl: [owl, 0x5beaff, 0xff46ac],
  scorpion: [(k, r) => carapace(k, r, true), sun, 0xd8ff20],
  beetle: [(k, r) => carapace(k, r, false), gold, jade, true],
  star: [(k, r) => nocturne(k, r, true), amethyst, gold],
  jelly: [(k, r) => nocturne(k, r, false), 0xff8cf6, frost, true],
};
export function makeBeast(id) {
  const model = createKeeper(id, models[id]);
  const scale = { ox: 1.51, boar: 0.89, lynx: 0.91, beetle: 0.75, scorpion: 1.1 }[id] ?? 1;
  model.root.scale.setScalar(scale);
  shadow(model.root, id === 'owl' ? 5 : 3.5, 4.2, 0.61).position.y = 0.081;
  return model;
}
