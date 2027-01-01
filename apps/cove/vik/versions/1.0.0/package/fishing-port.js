import * as T from './three.js';
import { atShore, shoreHomes } from './skerries.js';
import { houses } from './cabin-layout.js';
import { cottage, drying, garland, barrel, creel, lamp, mist } from './haven.js';
import { createSkiff } from './skiff.js';
import { Scenery } from './scenery.js';
import { cel } from './cel.js';

const { PI, sin } = Math;
const wood = 0x995633,
  tar = 0x38252a,
  flax = 0xd4a769;
const post = new T.CylinderGeometry(1, 1, 1, 9);
const hoop = new T.TorusGeometry(1, 0.08, 4, 13);
const fish = new T.SphereGeometry(1, 8, 5);
const tail = new T.ConeGeometry(1, 1, 4);
const paints = [
  [0x9b3324, 0x839343],
  [0xc14427, 0x394d65],
  [0x176478, 0x883631],
  [0xbf392e, 0x56616e],
  [0xde9637, 0x447872],
  [0xaa2f21, 0x848837],
  [0x25666d, 0x3d4355],
];

// The pier top is shared with pierHeight. The open middle lane is wide
// enough to land a sea dragon, turn around on foot and walk up to the inn.
function jetty(ctx) {
  const { b, hit, rng, height, s } = ctx;
  const sides = [-1, 1];
  for (let i = 0; i < 60; i++) {
    const z = 6 + ((i + 0.5) * 19) / 60;
    const width = z > 21.5 ? 15.6 : 3.7;
    b.box(0, 1.15, z, width, 0.18, 0.301, i % 3 ? 0xcd9056 : 0xb67949, 5);
    for (const side of sides) b.box(side * (width / 2 - 0.29), 1.247, z, 0.044, 0.011, 0.044, tar);
  }
  for (const side of sides) {
    b.box(1.42 * side, 0.883, 15.1, 0.32, 0.42, 18.5, wood, 1);
    b.box(0, 0.911, 23.18 + side * 1.36, 15.5, 0.35, 0.36, wood, 5);
    for (const [x, z] of [
      [1.72, 7],
      [1.72, 11],
      [1.72, 15],
      [1.72, 19],
      [1.72, 24.64],
      [4.86, 21.84],
      [7.51, 24.64],
      [7.51, 21.84],
    ]) {
      const u = side * x,
        top = 1.82 + rng() * 0.17,
        bottom = height(...atShore(s, u, z)) - 0.68;
      b.add(post, u, (bottom + top) * 0.5, z, 0.17, top - bottom, 0.17, wood, 6);
      b.add(post, u, top, z, 0.187, 0.09, 0.187, tar);
      for (let k = 0; k < 4; k++)
        b.add(hoop, u, top - 0.19 - k * 0.045, z, 0.185, 0.185, 0.24, flax, 0, 0, 0, PI / 2);
      hit(u, z, 0.15, 0.15, 1.1, 'fence');
    }
    if (side > 0) {
      for (const z of [7, 22]) {
        b.box(1.72, 2.98, z, 0.16, 3.37, 0.16, wood, 6);
        b.box(2.05, 4.47, z, 1.15, 0.14, 0.15, tar, 5);
        b.beam([1.72, 3.82, z], [2.28, 4.5, z], 0.11, 0.11, wood);
        lamp(ctx, 2.48, 4.44, z, 0.42, 0.18);
      }
    }
    for (const z of [9.2, 13.2, 17.2])
      for (const i of [-1, 1])
        b.beam([side * 1.72, 1.67, z + i * 1.85], [side * 1.72, 1.47, z], 0.046, 0.046, flax);
  }
  for (const [x, z] of [
    [6.4, 23.51],
    [5.56, 23.26],
    [-6.56, 22.83],
  ]) {
    barrel(b, x, 1.24, z, 0.42);
    creel(b, x + 0.24, 1.24, z + 0.72, 0.34);
    hit(x, z, 0.5, 0.63, 1, 'rock');
  }
}

// An A-frame cod rack with individually pegged tails, dried silver fish and cork floats.
function rack(ctx, x, z, yaw) {
  const { b, rng } = ctx;
  b.at(x, 2.74, z, yaw, () => {
    for (const side of [-1, 1]) {
      for (const t of [-1, 1])
        b.beam([side * 2.23, -0.26, t * 1.07], [side * 2.23, 3.96, -t * 0.14], 0.173, 0.156, wood);
      b.box(0, 2.74, side * 0.323, 5.44, 0.116, 0.16, tar, 5);
      for (let j = 0; j < 13; j++) {
        const u = (j - 6) * 0.33,
          v = side * (0.5 + rng() * 0.06),
          h = 1.91 + rng() * 0.26;
        b.beam([u, 2.78, side * 0.32], [u, h + 0.38, v], 0.022, 0.022, flax);
        b.add(fish, u, h, v, 0.105, 0.417, 0.077, j % 3 ? 0xdde4d3 : 0x819e9b, 0, 0.081 * sin(j), 0, 0.063);
        b.add(tail, u, h + 0.428, v, 0.136, 0.221, 0.064, 0x75848a, 0, PI);
        b.ball(u + 0.032, h - 0.242, v + side * 0.064, 0.023, 0.023, 0.023, tar);
      }
    }
    b.box(0, 3.63, 0, 5.7, 0.194, 0.218, tar, 5);
  });
  ctx.hit(x, z, 2.33, 1, 3.8, 'fence', yaw);
}

// Fresh catch is sorted under canvas on the sheltered side of Sildvik.
function fishMarket({ b, hit, ground, rng }) {
  for (const side of [-1, 1]) {
    const x = 6 * side,
      z = -0.06,
      yaw = -0.22 * side;
    b.at(x, ground(x, z), z, yaw, () => {
      for (const a of [-1, 1]) {
        for (const c of [-1, 1]) {
          const height = 3.32 - c * 0.28;
          b.box(a * 2.33, height / 2 - 0.33, c * 0.83, 0.13, height + 0.66, 0.13, wood, 6);
        }
        b.box(0, 3.14 - a * 0.28, a * 0.83, 5.24, 0.14, 0.14, tar, 5);
        b.box(0, 0.8, a * 0.6, 4.55, 0.34, 0.13, wood, 5);
      }
      for (let i = -5; i <= 5; i++) {
        const colour = i % 2 ? 0xffebbd : side < 0 ? 0xbb3725 : 0x227888;
        b.box(i * 0.493, 3.32, 0, 0.495, 0.086, 2.67, colour, 0, 0, 0, 0.31);
        b.box(i * 0.493, 2.77, 1.26, 0.495, 0.32, 0.067, colour);
        b.ball(i * 0.493, 2.61, 1.26, 0.246, 0.16, 0.04, colour);
      }
      b.box(0, 0.65, 0, 4.7, 0.19, 1.26, tar, 5);
      for (let i = -2; i <= 2; i++) {
        b.box(i * 0.89, 0.81, 0, 0.85, 0.18, 1.15, 0xd99d54, 1);
        for (let j = -1; j <= 1; j++) {
          const u = i * 0.89 + j * 0.235,
            h = 0.977 + rng() * 0.032;
          const tint = (i + side) % 3 ? 0x94c8ca : 0xef8158;
          b.add(fish, u, h, 0, 0.104, 0.117, 0.45, tint);
          b.add(tail, u, h, -0.39, 0.13, 0.19, 0.077, tint, 0, 0, 0, PI / 2);
          b.ball(u, h + 0.085, 0.26, 0.026, 0.03, 0.029, tar);
        }
      }
    });
    hit(x, z, 2.48, 0.98, 3.45, 'fence', yaw);
  }
  const x = -13.9,
    y = ground(x, -0.26);
  b.box(x, y + 3.35, -0.26, 0.49, 7.5, 0.49, tar, 6);
  b.beam([x - 1.34, y + 4.95, -0.26], [x + 4.37, y + 8.46, -0.26], 0.37, 0.35, wood);
  b.beam([x, y + 2.16, -0.26], [x + 2.56, y + 7.28, -0.26], 0.26, 0.31, wood);
  b.beam([x - 4.3, y, -0.26], [x, y + 6.83, -0.26], 0.07, 0.07, flax);
  b.add(hoop, x + 3.97, y + 7.97, -0.26, 0.43, 0.43, 0.52, tar);
  for (const side of [-1, 1]) {
    b.box(x + 3.97 + side * 0.36, y + 6.38, -0.26, 0.063, 3.56, 0.061, flax);
    b.beam(
      [x + 3.97 + side * 0.36, y + 4.61, -0.26],
      [x + 3.97 + side * 0.64, y + 3.47, -0.26],
      0.075,
      0.075,
      flax,
    );
  }
  b.box(x + 3.97, y + 3.07, -0.26, 1.48, 1.02, 1.25, wood, 5);
  for (const dx of [-0.62, 0.62]) b.box(x + 3.97 + dx, y + 3.07, -0.26, 0.138, 1.12, 1.31, tar);
  hit(x, -0.26, 0.29, 0.31, 7, 'wood');
}

export function fishingPort(ctx, atlas, regions, shared, shells) {
  const { s, b, group, cloth, glass } = ctx;
  for (const [i, home] of shoreHomes.entries()) {
    if (home.s !== s) continue;
    const inn = home.kind === 'inn',
      walls = new Scenery(),
      shell = new T.Group();
    const [base, roof] = paints[i];
    cottage(
      { ...ctx, b: walls },
      ...home.plot,
      inn ? 4.43 : 3.52,
      inn ? 4.1 : 3.16,
      base,
      roof,
      i === 0 || i === 5,
      inn,
    );
    walls.stream(regions, shell, cel(new T.MeshLambertMaterial({ vertexColors: true, map: atlas })), {
      x: s.x,
      z: s.z,
      full: 490,
      fade: 148,
      shadow: 86,
    });
    shells[houses.find((h) => h.plot === home.plot).id] = [shell];
    group.add(shell);
  }
  garland(ctx, ...atShore(s, -1, -1.7), s.yaw, 9, 5.15, 21);
  drying(ctx, ...atShore(s, 17, -0.75), s.yaw - 0.41);
  b.at(s.x, 0, s.z, s.yaw, () => {
    jetty(ctx);
    if (s.key === 'herring') fishMarket(ctx);
    else rack(ctx, -15.4, -1.4, 0.18);
    for (const [x, z] of [
      [-6, -4],
      [-5.28, -4.1],
      [6.1, -4.06],
      [12.3, -3.05],
      [-21, -7],
    ]) {
      barrel(b, x, 2.76, z);
      creel(b, x + 0.48, 2.76, z - 0.53, 0.32);
      ctx.hit(x, z, 0.46, 0.44, 1, 'rock');
    }
  });
  const flags = cloth.mesh(cel(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })));
  const positions = flags.geometry.attributes.position;
  const rest = positions.array.slice();
  const windows = glass.mesh(new T.MeshBasicMaterial({ vertexColors: true }));
  windows.castShadow = windows.receiveShadow = false;
  group.add(flags, windows);
  mist(group, ctx.lights, shared, true);
  mist(group, ctx.smoke, shared, false);

  // Only build the boats once a harbour comes into view.
  let boats;
  return (time, d) => {
    if (d > 310) return;
    boats ??= [-1, 1].map((side) => {
      const { root, update } = createSkiff();
      const [x, z] = atShore(s, side * 4.4, 17.7);
      root.position.set(x, 0, z);
      root.rotation.y = s.yaw + side * 0.24;
      group.add(root);
      return update;
    });
    boats.forEach((update, i) => update(0.016, { time: time + i * 1.73 }));
    for (let i = 2; i < positions.count; i += 3) {
      const wave = sin(i * 0.9 - time * 4);
      positions.setXYZ(
        i,
        rest[3 * i] + 0.21 * wave,
        rest[3 * i + 1] + 0.08 * wave,
        rest[3 * i + 2] - 0.23 * wave,
      );
    }
    positions.needsUpdate = true;
  };
}
