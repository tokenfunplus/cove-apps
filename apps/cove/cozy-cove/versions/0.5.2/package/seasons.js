import * as T from './three.js';
import { group, batch, box, ball, post, random } from './shore.js';
import { cat } from './actors.js';
import { season } from './almanac.js';

// Repaint the farm's existing vertex colors once per season, keeping paths,
// rocks, and the cottage intact. No extra copies of the terrain.
const colors = [
  [
    0x499342, 0x6cac3e, 0x96c646, 0xbbd94c, 0xde647d, 0xfa8e93, 0xffb4ad, 0xffd5c7, 0x98c754, 0x88bc45,
    0x81a43f,
  ],
  [
    0x127656, 0x39ad5c, 0x8bd441, 0xb0e456, 0x15926c, 0x47b86c, 0x88d852, 0xc3e682, 0x80c84e, 0x67ac40,
    0x518736,
  ],
  [
    0xc74f29, 0xe9762c, 0xffae39, 0xffce5e, 0xb62c27, 0xdf5025, 0xff7932, 0xffa142, 0xd3ae50, 0xc38139,
    0x946733,
  ],
  [
    0x67a3a4, 0xaecece, 0xcde4e8, 0xe7f5ff, 0x7787b2, 0x9bb6df, 0xd3e1fa, 0xffffff, 0xdbe9ee, 0xadd4de,
    0x7496b3,
  ],
].map((p) => p.map((c) => new T.Color(c)));
export function weather(parent, mesh) {
  const color = mesh.geometry.getAttribute('color'),
    indices = colors[0].map(() => []);
  const v = new T.Color();
  for (let i = 0; i < color.count; i++) {
    v.fromBufferAttribute(color, i);
    const slot = colors[0].findIndex(
      (c) => Math.abs(c.r - v.r) + Math.abs(c.g - v.g) + Math.abs(c.b - v.b) < 0.0001,
    );
    if (slot >= 0) indices[slot].push(i);
  }
  const rng = random(568),
    matrix = new T.Object3D();
  const petals = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), 90);
  petals.frustumCulled = false;
  parent.add(petals);
  const flakes = Array.from({ length: 90 }, () => [rng() * 13 - 6.5, rng() * 7, rng() * 8 - 4, rng()]);
  let last = -1;
  return {
    sync(s) {
      const k = season(s.day);
      if (k === last) return;
      last = k;
      indices.forEach((ids, j) => {
        const c = colors[k][j];
        for (const i of ids) color.setXYZ(i, c.r, c.g, c.b);
      });
      color.needsUpdate = true;
      petals.material.color.set([0xffc9d7, 0xfff194, 0xffae3d, 0xffffff][k]);
      petals.count = [26, 16, 36, 90][k];
    },
    animate(t) {
      petals.visible = !!t;
      if (!t) return;
      for (let i = 0; i < petals.count; i++) {
        const [x, y, z, f] = flakes[i];
        const h = (y + t * (0.51 + f * 0.31)) % 7;
        matrix.position.set(
          x + 0.62 * Math.sin(h * 1.2 + y),
          last === 1 ? 0.5 + f + Math.sin(h) * 0.32 : 6.8 - h,
          z + 0.26 * Math.cos(h * 1.4),
        );
        matrix.rotation.set(h * 2, y + t, h * 3);
        const a = (0.025 + 0.017 * f) * (last === 1 ? 0.65 : 1);
        matrix.scale.set(a * (last === 3 ? 1 : 1.85), a * 0.83, a * 0.8);
        matrix.updateMatrix();
        petals.setMatrixAt(i, matrix.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    },
  };
}

// Maple's mooring also serves as the travel button in the 3D world.
export function mooring(parent) {
  const boat = group(parent),
    hull = group(boat);
  for (let i = -4; i <= 4; i++) {
    const w = 1.08 - 0.032 * i * i;
    box(hull, 0x7e4532, i * 0.25, 0, 0, 0.26, 0.34, w);
    box(hull, 0x178594, i * 0.25, 0.16, 0, 0.26, 0.22, w + 0.05);
    box(hull, 0xffdea6, i * 0.25, 0.27, 0, 0.26, 0.08, w + 0.12);
  }
  for (const side of [-1, 1]) box(hull, 0xac703b, side * 0.96, 0.33, 0, 0.34, 0.12, 0.58);
  post(hull, 0x8a5434, 0.32, 1.03, 0, 0.07, 1.52);
  ball(hull, 0xffb334, 0.32, 1.85, 0, 0.095, 0.095, 0.095);
  for (let i = 0; i < 12; i++) {
    const w = 0.085 * (12 - i);
    box(
      hull,
      i === 2 || i === 3 || i === 8 ? 0xef5239 : 0xfff6dd,
      0.31 - w / 2,
      0.68 + i * 0.093,
      Math.sin(i * 0.23) * 0.08,
      w,
      0.097,
      0.049,
    );
  }
  box(hull, 0xe94630, 0.06, 1.78, 0, 0.48, 0.13, 0.04);
  for (const x of [-0.81, -0.44]) ball(hull, 0xf5864e, x, 0.36, 0.36, 0.122, 0.122, 0.122);
  batch(hull);
  const kitty = cat(true);
  kitty.root.scale.setScalar(1.14);
  kitty.root.position.set(0.69, 0.38, 0.18);
  kitty.root.rotation.y = -0.22;
  boat.add(kitty.root);
  let away,
    depart = -20;
  return {
    boat,
    sync(s, t) {
      if (away === false && s.voyage.away) depart = t;
      away = !!s.voyage.away;
    },
    animate(t, reduced) {
      const age = t - depart;
      boat.visible = !away || (!reduced && age < 3.7);
      kitty.root.visible = true;
      if (!boat.visible) return;
      const run = away ? age * age * 0.84 : 0;
      boat.position.set(-2.21 - run, -0.41 + 0.04 * Math.sin(t * 2.2), 6.12 + run * 0.44);
      boat.rotation.set(0.045 * Math.cos(t * 2.7), 0.55, 0.032 * Math.sin(t * 2.1));
      kitty.animate(reduced ? 0 : t, false, '');
    },
  };
}
