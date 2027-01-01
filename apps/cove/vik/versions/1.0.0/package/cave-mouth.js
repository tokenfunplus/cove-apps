import * as T from './three.js';
import { Batch } from './village.js';
import { randomStream } from './valley.js';
import { cave } from './vault.js';
import { cel } from './cel.js';

// The threshold sits across a slope. Sample its local frame so the scree
// follows the snow on both sides without levelling the mountain.
function carve(root, height) {
  const rng = randomStream(7329);
  const c = Math.cos(cave.yaw),
    s = Math.sin(cave.yaw);
  const ground = (x, z) => height(cave.x + x * c + z * s, cave.z - x * s + z * c) - root.position.y;
  const stone = new Batch(),
    glow = new Batch();
  const slate = new T.IcosahedronGeometry(1, 1);
  const chip = new T.IcosahedronGeometry(1, 0);
  const ice = new T.ConeGeometry(1, 1, 5).translate(0, 0.5, 0).rotateZ(Math.PI);
  const bronze = 0xb38956,
    blue = 0x34445e;
  function rock(x, y, z, w, h, d, tilt = 0) {
    const yaw = rng() * 0.42 - 0.21;
    const color = [0x46556c, 0x536079, 0x718197, 0x62758e][Math.floor(rng() * 4)];
    const g = w < 0.6 ? chip : slate;
    stone.add(g, x, y, z, w, h, d, color, 0, tilt, yaw);
    stone.add(g, x, y + Math.min(0.23, h * 0.35), z, w * 0.98, h * 0.99, d * 0.98, 0xe0f2ff, 0, tilt, yaw);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (3.56 + 0.19 * i),
        z = -i * 0.84;
      rock(
        x,
        ground(x, z) + 1.08 - i * 0.28,
        z,
        1.06 + rng() * 0.22,
        2.85 - i * 0.35 + rng(),
        1.54,
        -0.13 * side,
      );
    }
    for (let i = 0; i < 26; i++) {
      const x = side * (2.32 + 4.1 * rng()),
        z = 1.3 + 2.4 * rng();
      const size = 0.06 + rng() ** 3 * 0.54;
      rock(x, ground(x, z), z, size, size * (0.52 + 0.48 * rng()), size * 0.85);
    }
    // Old stone posts remain visible under the broken overhang.
    const x = side * 2.83;
    stone.box(x, 1.15, 0.84, 1.12, 6, 1.49, blue);
    stone.box(x, 1.46, 1.6, 0.72, 4.2, 0.12, 0x243049);
    for (const y of [-0.54, 3.54, 3.94]) {
      stone.box(x, y, 0.85, 1.32, 0.32, 1.72, 0x54617a);
      stone.box(x, y - 0.14, 0.85, 1.28, 0.06, 1.73, bronze);
    }
    for (const sign of [-1, 1]) {
      stone.box(x + sign * 0.33, 1.49, 1.673, 0.042, 3.8, 0.04, bronze);
      for (const vertical of [-1, 1]) {
        stone.beam([x + sign * 0.29, 2.24, 1.69], [x, 2.24 + vertical * 0.55, 1.69], 0.04, 0.05, bronze);
        stone.beam([x + sign * 0.21, 1, 1.69], [x, 1 + vertical * 0.35, 1.69], 0.04, 0.04, bronze);
      }
    }
    glow.add(new T.OctahedronGeometry(), x, 2.24, 1.71, 0.13, 0.32, 0.08, 0x75ecff);
    stone.box(x, 2.82, 1.67, 0.056, 1.04, 0.04, bronze);
    stone.box(x, 0.31, 1.67, 0.05, 0.64, 0.04, bronze);
    stone.box(1.83 * side, 3.71, 1.03, 2, 0.64, 0.91, 0x304057, 0, side * -0.73);
    stone.box(1.83 * side, 3.66, 1.5, 2, 0.09, 0.06, bronze, 0, side * -0.73);
  }
  stone.box(0, 4.6, 0.73, 6.54, 1.12, 1.82, blue);
  for (const sign of [-1, 1]) {
    stone.beam([0, 3.82, 1.675], [sign * 0.32, 4.16, 1.675], 0.12, 0.06, bronze);
    stone.beam([0, 4.5, 1.675], [sign * 0.32, 4.16, 1.675], 0.12, 0.06, bronze);
    for (let i = 0; i < 3; i++) {
      const x = sign * (0.38 + i * 0.17);
      stone.beam([x, 4.02, 1.66], [x + sign * 0.14, 4.16, 1.66], 0.08, 0.04, bronze);
    }
  }
  stone.box(0, 4.16, 1.64, 0.46, 0.46, 0.08, 0x243049, 0, Math.PI / 4);
  glow.add(new T.OctahedronGeometry(), 0, 4.16, 1.71, 0.09, 0.16, 0.08, 0x88eaff);
  for (let i = -2; i <= 2; i++) {
    rock(i * 1.57, 5.19 + rng() * 0.3, 0.1, 1.9, 1.16 + rng() * 0.44, 1.98, 0.13 * i);
    rock(i * 1.38, 5.11, -2.15, 2.34, 1.82, 2.34);
  }
  for (let i = 0; i < 35; i++) {
    const x = (rng() - 0.5) * 7.42,
      r = 0.035 + rng() ** 2 * 0.13;
    stone.add(
      ice,
      x,
      4.55,
      1.48 + rng() * 0.13,
      r,
      0.62 + r * 5.5 + rng() * 0.44,
      r,
      0xa1dbf3,
      0,
      rng() * 0.08 - 0.04,
    );
  }
  // Backlit layers retreat into the mountain, well behind the carved lip.
  const opening = new T.PlaneGeometry(1, 1, 18, 16);
  const colors = [];
  const pos = opening.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = pos.getY(i);
    const light = Math.exp(-28 * (u + 0.06) ** 2 - 47 * (v + 0.21) ** 2);
    const shade = new T.Color(0x040b18).lerp(new T.Color(0x2d6d93), light);
    colors.push(shade.r, shade.g, shade.b);
  }
  opening.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const dark = new T.Mesh(opening, new T.MeshBasicMaterial({ vertexColors: true }));
  dark.position.set(0, 1.35, 0.46);
  dark.scale.set(5.45, 6.42, 1);
  root.add(dark);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = (0.51 + 1.9 * rng()) * side;
      glow.add(chip, x, -0.71, 0.58, 0.21 + rng() * 0.48, 0.34 + rng() * 0.64, 0.11, 0x102239);
      glow.add(ice, x, 4.23, 0.61, 0.21, 0.51 + rng() * 1.29, 0.1, 0x061120);
    }
    glow.add(slate, 2.41 * side, 1.49, 0.72, 0.68, 3.6, 0.21, 0x0c162a, 0, -side * 0.09);
  }
  const trim = glow.mesh(new T.MeshBasicMaterial({ vertexColors: true }));
  trim.castShadow = trim.receiveShadow = false;
  root.add(stone.mesh(cel(new T.MeshLambertMaterial({ vertexColors: true }))), trim);
  const motes = new T.BufferGeometry();
  const xyz = new T.BufferAttribute(new Float32Array(18 * 3), 3);
  motes.setAttribute('position', xyz);
  const sparks = new T.Points(
    motes,
    new T.PointsMaterial({ size: 0.036, color: 0xa7f5ff, transparent: true, depthWrite: false }),
  );
  sparks.frustumCulled = false;
  root.add(sparks);
  return (time) => {
    for (let i = 0; i < xyz.count; i++) {
      const f = (i * 0.618 + time * 0.12) % 1;
      xyz.setXYZ(
        i,
        1.48 * Math.sin(82.5 * i + 0.39 * time),
        2.72 * f - 0.18,
        0.79 + 0.68 * Math.sin(f * Math.PI),
      );
    }
    xyz.needsUpdate = true;
  };
}
export function caveMouth(scene, height) {
  const root = new T.Group();
  root.position.set(cave.x, height(cave.x, cave.z), cave.z);
  root.rotation.y = cave.yaw;
  scene.add(root);
  let update;
  return (p, dt, time) => {
    root.visible = !p.inVault && Math.hypot(p.x - cave.x, p.z - cave.z) < 370;
    if (!root.visible) return;
    update ??= carve(root, height);
    update(time);
  };
}
