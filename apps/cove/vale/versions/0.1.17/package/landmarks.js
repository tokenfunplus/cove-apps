import * as T from './three.js';
import { Sculpt, panel, tile } from './models.js';
import { glow } from './objective-glow.js';

const oak = 0x98603b,
  bark = 0x5c3b29,
  pine = 0xd7a26a,
  iron = 0x35323a,
  steel = 0x6e6a6c;
const bronze = 0xb47a3f,
  gold = 0xf3bf68,
  brick = 0x978576,
  stone = 0xd8c6a6,
  red = 0xc12c22,
  navy = 0x285a9d;
const snow = 0xf0f8ff,
  canvas = 0xe6c692,
  sides = [-1, 1],
  tau = 2 * Math.PI;
const smokeGeo = new T.IcosahedronGeometry(1);
const smokeMat = new T.MeshBasicMaterial({
  color: 0x9d9386,
  transparent: true,
  opacity: 0.21,
  depthWrite: false,
});
const flameGeo = new T.OctahedronGeometry(0.5);
const flameMat = new T.MeshBasicMaterial({ color: 0xffbd54 });

// Each trail is a single draw. Advect the smoke gently downwind rather than
// resampling points, so freezing/resuming a story also freezes its embers.
function smoke(group, animate, x, y, z, size) {
  const cloud = new T.InstancedMesh(smokeGeo, smokeMat, 10);
  const dummy = new T.Object3D();
  cloud.position.set(x, y, z);
  cloud.instanceMatrix.setUsage(T.DynamicDrawUsage);
  cloud.boundingSphere = new T.Sphere(new T.Vector3(0, size, 0), size * 3);
  group.add(cloud);
  animate.push((time) => {
    for (let i = 0; i < cloud.count; i++) {
      const k = (time * 0.36 + i / cloud.count) % 1;
      const s = size * (0.11 + 0.24 * k) * Math.min(1, 7 * (1 - k));
      dummy.position.set(
        size * k * (1.07 + 0.21 * Math.sin(10 * k + time)),
        size * k * 2.7,
        size * 0.15 * Math.cos(8 * k - time),
      );
      dummy.scale.set(s * 1.2, s, s);
      dummy.rotation.set(i, time * 0.63, i * 0.39 + time);
      dummy.updateMatrix();
      cloud.setMatrixAt(i, dummy.matrix);
    }
    cloud.instanceMatrix.needsUpdate = true;
  });
}
function flame(group, animate, x, y, z, size) {
  const ember = new T.Mesh(flameGeo, flameMat),
    flare = new T.Sprite(glow(0xff8230));
  flare.position.set(x, y + 0.2 * size, z + 0.14 * size);
  group.add(ember, flare);
  animate.push((t) => {
    const h = size * (0.78 + 0.2 * Math.sin(t * 11 + x) + 0.15 * Math.sin(t * 17 + 2 * z));
    ember.position.set(x + 0.08 * size * Math.sin(t * 8), y + 0.33 * h, z);
    ember.scale.set(0.43 * size, h, 0.44 * size);
    ember.rotation.z = 0.14 * Math.sin(t * 8 + z);
    flare.scale.set(3 * size, 3 * size + h, 1);
  });
}
function sack(m, x, z, scale = 1, y = 0) {
  m.rock(canvas, x, y + 0.285 * scale, z, 0.59 * scale, 0.69 * scale, 0.59 * scale, 0, x, 0.09);
  m.post(6, 1.8, 0xd1a259, x, y + 0.582 * scale, z, 0.13 * scale, 0.16 * scale, 0.13 * scale);
  m.post(7, 1, bark, x, y + 0.524 * scale, z, 0.217 * scale, 0.06 * scale, 0.217 * scale);
}
function wheatsheaf(m, x, z) {
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 0.05;
    m.beam(0xd79831, 0.106, [u, 0.03, z], [u + i * 0.077, 0.81 - 0.022 * i * i, z - 0.05], 1.07, 5);
    m.jewel(0xffdb70, u + i * 0.077, 0.86 - 0.022 * i * i, z - 0.04, 0.152, 0.31, 0.13, 0, 0, -i * 0.17);
  }
  m.box(bark, x, 0.437, z, 0.48, 0.074, 0.209);
}

function watch(m, group, animate, east) {
  // Broken palisade on the west bank, roofed watch and a lit brazier on the east.
  for (let i = -5; i <= 5; i++) {
    const h = (east ? 1.15 : 0.73) + Math.cos(i * 2.7) * 0.14;
    const x = i * 0.27;
    m.post(6, 0.9, i % 2 ? oak : bark, x, h * 0.5, -0.44, 0.27, h, 0.27);
    m.post(6, 0.06, pine, x, h + 0.117, -0.44, 0.243, 0.26, 0.243);
  }
  for (const y of [0.27, 0.64]) m.box(bark, 0, y, -0.276, 3.2, 0.116, 0.107);
  if (east) {
    for (const a of sides) {
      m.box(bark, a * 1.2, 1.11, 0, 0.164, 2.26, 0.21);
      m.beam(pine, 0.14, [a * 1.2, 1.31, 0], [a * 0.5, 2.18, 0]);
      for (let i = 0; i < 4; i++)
        m.box(
          i % 2 ? 0x513339 : 0x803e32,
          a * (0.27 + i * 0.381),
          2.757 - i * 0.179,
          0,
          0.51,
          0.142,
          1.61,
          0,
          0,
          -a * 0.435,
        );
      m.beam(bronze, 0.09, [0, 2.975, 0.796], [a * 1.738, 2.171, 0.796]);
    }
    m.box(oak, 0, 2.169, 0, 3.4, 0.186, 0.34);
    m.box(red, 0, 1.55, 0.216, 0.77, 1.25, 0.055);
    m.jewel(gold, 0, 1.62, 0.255, 0.561, 0.819, 0.092);
    m.jewel(iron, 0, 1.62, 0.302, 0.321, 0.491, 0.09);
    m.post(7, 0.75, brick, 1.88, 0.64, 0.395, 0.552, 1.246, 0.552);
    m.post(8, 1.66, iron, 1.88, 1.28, 0.395, 0.453, 0.362, 0.453);
    m.post(8, 1, gold, 1.88, 1.44, 0.395, 0.784, 0.09, 0.784);
    flame(group, animate, 1.88, 1.448, 0.395, 0.97);
    smoke(group, animate, 1.88, 1.96, 0.395, 0.695);
    sack(m, -1.42, 0.573);
    sack(m, -0.82, 0.397, 0.83);
  } else {
    const foot = [-1.36, 0.064, 0.16],
      tip = [0.23, 0.107, 1.291];
    m.beam(oak, 0.107, foot, tip);
    m.beam(bronze, 0.112, tip, [0.53, 0.14, 1.51], 0.04);
    for (const a of sides) {
      m.beam(bark, 0.175, [a * 1.31, 0, 0.5], [a * 1.1, 1.78, 0.28]);
      m.beam(pine, 0.16, [a * 1.1, 1.78, 0.28], [a * 1.07, 2.13, 0.259], 0.08);
    }
    for (let i = 0; i < 6; i++)
      m.box(
        i % 2 ? red : stone,
        -1.066 + i * 0.425,
        1.12 - i * 0.115,
        0.412,
        0.461,
        0.169,
        0.121,
        0,
        0,
        -0.265,
      );
    m.post(8, 1, iron, 0.99, 0.319, 1.1, 0.836, 0.165, 0.838, 1.16);
    m.post(8, 1, navy, 0.99, 0.36, 1.184, 0.706, 0.168, 0.706, 1.16);
    m.jewel(gold, 0.99, 0.4, 1.255, 0.36, 0.55, 0.126, -0.35);
  }
}
function wreck(m) {
  // The cart has fallen onto its side. A detached wheel and a trail of grain
  // make it readable even without a quest icon.
  for (let k = 0; k < 6; k++) {
    m.box(k % 2 ? oak : pine, 0, 0.675 + 0.068 * k, -0.27 + k * 0.125, 1.688, 0.109, 0.158, -0.48);
    m.box(k % 2 ? bark : oak, 0, 0.111 + 0.168 * k, 0.79 - k * 0.066, 1.721, 0.186, 0.094, -0.37);
  }
  for (const sign of sides) {
    m.beam(iron, 0.086, [sign * 0.69, 0.05, 0.892], [sign * 0.69, 1.042, 0.512]);
    m.beam(bark, 0.089, [0.457, 0.415, sign * 0.221], [2.215, 0.123, sign * 0.19 + 0.14]);
  }
  m.box(navy, 0, 0.54, 0.697, 0.63, 0.902, 0.081, -0.37);
  m.jewel(gold, 0, 0.55, 0.761, 0.387, 0.57, 0.094, -0.37);
  m.jewel(bronze, 0, 0.56, 0.798, 0.2, 0.35, 0.08, -0.37);
  for (const fallen of [true, false]) {
    const pt = (a, r) =>
      fallen
        ? [1.13 + r * Math.cos(a), 0.107, 1.102 + r * Math.sin(a)]
        : [-0.25 + r * Math.cos(a), 1.24 + r * 0.88 * Math.sin(a), 0.167 + r * 0.46 * Math.sin(a)];
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12;
      m.beam(iron, 0.099, pt(a, 0.53), pt(a + tau / 12, 0.53));
      m.beam(oak, 0.074, pt(a, 0.47), pt(a + tau / 12, 0.47));
      if (i % 2 === 0) m.beam(pine, 0.058, pt(a, 0), pt(a, 0.46));
    }
    m.rock(bronze, ...pt(0, 0), 0.33, 0.33, 0.33);
  }
  sack(m, -1.104, 0.68, 1.09);
  sack(m, -0.65, 1.24, 0.83);
  sack(m, -1.72, 0.515, 0.872);
  for (let i = 0; i < 58; i++) {
    const k = i * 0.10753;
    m.rock(
      i % 3 === 0 ? 0xf1b932 : 0xffde78,
      -1.32 + i * 0.031 + 0.233 * Math.cos(i * 2),
      0.078,
      1.186 + 0.512 * Math.sin(k) + 0.263 * Math.sin(i * 1.17),
      0.093,
      0.061,
      0.137,
      0,
      i * 0.9,
    );
  }
}
function tent(m, x, z, scale, tint) {
  const pt = (u, y, v) => [x + u * scale, y * scale, z + v * scale];
  for (const side of sides) {
    for (let i = -2; i <= 1; i++) {
      const a = i * 0.5,
        b = a + 0.51;
      panel(
        m,
        tile.silk,
        i % 2 ? canvas : tint,
        pt(side, 0.04, a),
        pt(0, 1.67, a),
        pt(0, 1.67, b),
        pt(side, 0.04, b),
      );
      panel(
        m,
        tile.wool,
        snow,
        pt(side * 0.28, 1.217, a),
        pt(0, 1.688, a),
        pt(0, 1.688, b),
        pt(side * (i % 2 ? 0.34 : 0.28), i % 2 ? 1.13 : 1.217, b),
      );
    }
    panel(
      m,
      tile.wool,
      0x2d1b21,
      pt(0, 0.015, 0.97),
      pt(side, 0.015, 0.97),
      pt(0, 1.634, 0.97),
      pt(0, 1.621, 0.97),
    );
    panel(
      m,
      tile.silk,
      tint,
      pt(side, 0.04, 1.015),
      pt(side * 0.492, 0.04, 1.015),
      pt(0, 1.667, 1.015),
      pt(0, 1.661, 1.015),
    );
    m.beam(oak, 0.088 * scale, pt(side, 0.04, 1.076), pt(-side * 0.11, 1.836, 1.076));
    m.beam(pine, 0.046 * scale, pt(side * 1.481, 0.112, 0.91), pt(side * 0.52, 0.87, 0.91));
    m.beam(bark, 0.086 * scale, pt(side * 1.481, 0, 0.91), pt(side * 1.481, 0.32, 0.91), 0.621);
  }
  m.beam(bark, 0.095 * scale, pt(0, 1.691, -1.118), pt(0, 1.691, 1.156));
}
function quarry(m, group, animate) {
  tent(m, -1.33, 0.43, 1.13, 0x93624b);
  tent(m, 1.17, -0.23, 0.907, 0x4c738a);
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7;
    m.rock(
      i % 2 ? brick : steel,
      0.748 + 0.418 * Math.sin(a),
      0.135,
      1.308 + 0.418 * Math.cos(a),
      0.35,
      0.303,
      0.371,
      0,
      i,
    );
  }
  for (let i = 0; i < 4; i++) m.box(bark, 0.748, 0.171, 1.308, 0.789, 0.149, 0.124, 0, i * 0.788);
  flame(group, animate, 0.748, 0.222, 1.308, 0.84);
  smoke(group, animate, 0.748, 0.75, 1.308, 0.592);
  for (const side of sides)
    m.beam(iron, 0.057, [0.748 + side * 0.49, 0.018, 1.33], [0.748 - side * 0.19, 1.487, 1.33]);
  m.post(7, 1.25, iron, 0.748, 0.998, 1.33, 0.331, 0.284, 0.331);
  m.post(8, 1, bronze, 0.748, 1.142, 1.33, 0.435, 0.056, 0.435);
  for (let i = 0; i < 6; i++) {
    const x = -2.04 + i * 0.76;
    m.rock(steel, x, 0.24, -1.37, 1.16, 0.75, 0.945, 0, i * 0.638);
    m.rock(snow, x, 0.461, -1.37, 1.1, 0.44, 0.852, 0, i);
  }
}

function bakery(m, group, animate) {
  // A stone oven with separate masonry around the glowing mouth. Leave the
  // near side open, facing the unloading point south of the chimney.
  m.post(10, 0.918, brick, 0, 0.515, 0, 2.115, 1.04, 1.855);
  m.post(10, 0.899, 0x9c5542, 0, 1.178, 0, 1.968, 0.416, 1.764);
  m.rock(0xb4775c, 0, 1.354, 0, 2.128, 1.434, 1.997);
  m.rock(snow, 0, 1.728, 0, 1.826, 0.886, 1.564);
  m.box(0x23151b, 0, 0.735, 0.97, 1.213, 0.906, 0.535);
  m.box(0xe7591d, 0, 0.537, 1.255, 0.881, 0.43, 0.121);
  m.box(stone, 0, 0.286, 1.171, 1.76, 0.24, 0.773);
  for (let i = 0; i < 11; i++) {
    const a = (Math.PI * i) / 10;
    m.box(
      i % 2 ? brick : stone,
      0.612 * Math.cos(a),
      0.717 + 0.597 * Math.sin(a),
      1.222,
      0.29,
      0.195,
      0.465,
      0,
      0,
      a,
    );
  }
  for (const sign of sides) m.box(brick, sign * 0.621, 0.474, 1.194, 0.281, 0.408, 0.54);
  for (let i = 0; i < 8; i++)
    m.box(i % 2 ? 0x9a5545 : 0xb86e52, 0.402, 1.673 + i * 0.189, -0.195, 0.53, 0.185, 0.483);
  m.box(steel, 0.402, 3.153, -0.195, 0.713, 0.21, 0.681);
  m.box(snow, 0.402, 3.273, -0.195, 0.697, 0.11, 0.684);
  m.box(iron, 0.402, 3.333, -0.195, 0.397, 0.121, 0.37);
  smoke(group, animate, 0.402, 3.317, -0.195, 0.98);
  flame(group, animate, 0.04, 0.342, 1.321, 0.753);
  for (let i = 0; i < 3; i++) wheatsheaf(m, -1.13 - i * 0.34, -0.42 + i * 0.23);
  sack(m, -1.211, 0.84, 1.13);
  sack(m, -1.789, 0.643, 0.785);
  // Cooling rack with scored loaves.
  for (const side of sides) m.box(bark, 1.584 + side * 0.435, 0.281, 0.672, 0.114, 0.58, 0.52);
  m.box(oak, 1.584, 0.584, 0.672, 1.215, 0.114, 0.717);
  for (let i = 0; i < 4; i++) {
    const x = 1.146 + i * 0.286;
    m.rock(0xe6a556, x, 0.722, 0.672, 0.286, 0.311, 0.598, 0, 0.18);
    for (const dz of [-0.08, 0.08]) m.box(bark, x, 0.852, 0.672 + dz, 0.117, 0.029, 0.026, 0, 0.34);
  }
}

function gantry(m, group, animate) {
  for (const sign of sides) {
    const x = sign * 1.955;
    m.post(8, 0.71, 0x43383d, x, 0.411, 0, 1.04, 0.822, 1.019);
    m.post(8, 0.91, bronze, x, 0.846, 0, 0.78, 0.097, 0.799);
    m.post(8, 0.8, iron, x, 1.902, 0, 0.651, 2.135, 0.653);
    for (let i = 0; i < 3; i++)
      m.post(8, 0.947, steel, x, 1.293 + i * 0.673, 0, 0.693 - i * 0.057, 0.191, 0.711 - i * 0.056);
    m.beam(iron, 0.313, [x, 1.787, 0], [x * 0.595, 3.173, 0]);
    m.beam(bronze, 0.06, [x, 1.777, 0.175], [x * 0.595, 3.206, 0.175]);
    m.jewel(0xff6622, x, 3.525, 0, 0.374, 0.941, 0.365);
    m.box(red, x * 0.694, 1.919, -0.1, 0.639, 1.435, 0.075);
    m.jewel(gold, x * 0.694, 2.001, -0.053, 0.445, 0.749, 0.12);
    m.jewel(iron, x * 0.694, 2.001, 0.023, 0.251, 0.491, 0.11);
    flame(group, animate, x, 3.615, 0, 0.615);
  }
  m.box(iron, 0, 3.132, 0, 4.765, 0.418, 0.644);
  m.box(bronze, 0, 3.143, 0.312, 4.865, 0.084, 0.095);
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 10,
      b = (Math.PI * (i + 1)) / 10;
    const pt = (t) => [1.975 * Math.cos(t), 2.985 + 1.125 * Math.sin(t), 0];
    m.beam(i % 2 ? steel : iron, 0.321, pt(a), pt(b));
    m.beam(bronze, 0.075, [...pt(a).slice(0, 2), 0.18], [...pt(b).slice(0, 2), 0.18]);
    m.rock(gold, ...pt(b).slice(0, 2), 0.197, 0.132, 0.128, 0.112);
  }
  for (let i = 0; i < 7; i++)
    m.box(i % 2 ? steel : iron, 0, 3.037 - i * 0.123, 0, i % 2 ? 0.096 : 0.212, 0.195, 0.122);
  m.beam(bronze, 0.181, [0, 2.416, 0], [0, 1.478, 0]);
  for (const sign of sides) m.beam(iron, 0.126, [0, 1.478, 0], [sign * 0.642, 2.413, 0], 0.092);
  m.jewel(gold, 0, 1.98, 0.08, 0.558, 0.827, 0.243);
  m.jewel(0xfc5419, 0, 1.98, 0.179, 0.399, 0.621, 0.231);
}
function foundry(m, group, animate) {
  const coal = 0x4d3931;
  m.post(10, 0.941, steel, 0, 0.196, 0, 3.325, 0.381, 2.978);
  m.post(10, 1.229, coal, 0, 0.774, 0, 2.327, 0.941, 2.345);
  m.post(10, 1, 0xff7616, 0, 1.252, 0, 2.683, 0.071, 2.684);
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      x = 1.436 * Math.sin(a),
      z = 1.436 * Math.cos(a);
    m.box(i % 2 ? coal : iron, x, 1.051, z, 0.561, 0.699, 0.396, 0, a);
    m.box(i % 2 ? steel : bronze, x, 1.421, z, 0.596, 0.151, 0.425, 0, a);
    m.box(0xed5714, x * 1.112, 0.961, z * 1.112, 0.167, 0.293, 0.128, 0, a);
    m.rock(i % 2 ? 0xffdb57 : 0xf49222, x * 0.655, 1.297, z * 0.655, 0.541, 0.163, 0.627, 0, i);
    if (i % 4 === 0) flame(group, animate, x * 0.56, 1.317, z * 0.56, 1.128);
  }
  for (const sign of sides) {
    const x = sign * 1.327;
    for (let i = 0; i < 5; i++)
      m.post(
        8,
        0.936,
        i % 2 ? steel : coal,
        x,
        0.381 + i * 0.613,
        -1.052,
        1.138 - 0.092 * i,
        0.643,
        1.175 - 0.093 * i,
      );
    for (let i = 0; i < 4; i++)
      m.post(8, 1, bronze, x, 0.612 + i * 0.611, -1.052, 1.193 - 0.086 * i, 0.134, 1.212 - 0.087 * i);
    m.post(8, 1.397, iron, x, 3.214, -1.052, 0.741, 0.534, 0.748);
    m.post(8, 1, 0xff7a20, x, 3.499, -1.052, 0.939, 0.127, 0.939);
    smoke(group, animate, x, 3.535, -1.052, 1.16);
    flame(group, animate, x, 3.545, -1.052, 0.929);
    m.beam(bronze, 0.35, [x, 2.53, -1.012], [x * 0.58, 1.816, -0.575], 1.21, 7);
    m.beam(0xffae2a, 0.151, [x * 0.58, 1.816, -0.575], [x * 0.55, 1.284, -0.55], 1.15, 6);
  }
}

// Hand-placed scenery faces the player from the far edge of each encounter.
// Allow for the radius of the encounter and the approach, including the
// alternative rescue and direct escort routes. None of these meshes collides.
const landmarks = {
  vale: [
    [watch, 24.9, 27.5, -0.14],
    [wreck, 39.08, 32.66, 0.179],
    [watch, 65.44, 39.27, 0.08, true],
  ],
  frost: [
    [quarry, 34.94, 64.96, 0.09],
    [bakery, 93.28, 28.4, -0.218],
  ],
  cinder: [
    [gantry, 44, 40.46, 0.085],
    [foundry, 45.23, 56.87, -0.14],
  ],
};
export function buildLandmarks(scene, mode, mapId) {
  if (mode !== 'story' || !landmarks[mapId]) return;
  const animate = [];
  for (const [build, x, z, spin, variant] of landmarks[mapId]) {
    const group = new T.Group(),
      m = new Sculpt();
    build(m, group, animate, variant);
    group.add(m.finish());
    group.position.set(x, 0.02, z);
    group.rotation.y = spin;
    scene.add(group);
  }
  return (time) => {
    for (const update of animate) update(time);
  };
}
