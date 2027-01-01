import * as T from './three.js';
import { smooth } from './valley.js';
import { Batch } from './village.js';
import { cloudLight } from './landscape.js';
import { dissolve, release } from './regions.js';

// Sample the sightline in tent space. The front bay is open, so looking
// through it should leave the cloth in place until a post or the roof cuts
// across the traveller. The rear compartment extends down the slope.
export function shelterCoverage(home, ground, p) {
  const eye = p.camera?.position;
  if (!eye || p.room) return 1;
  const subject = p.speaker || p;
  const x = subject.x - home.x,
    z = subject.z - home.z;
  const y = subject.y - ground + 1.37 + (p.mount || 0) * 0.72;
  const dx = eye.x - subject.x,
    dz = eye.z - subject.z,
    dy = eye.y - ground - y;
  const length = Math.hypot(dx, dy, dz);
  if (Math.hypot(x, z) > length + 4.5) return 1;
  const { abs, min, max } = Math;
  const c = Math.cos(home.yaw),
    s = Math.sin(home.yaw);
  const steps = Math.max(1, Math.ceil(length / 0.26));
  let gap = 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = x + dx * t,
      b = z + dz * t;
    const u = abs(a * c - b * s),
      v = a * s + b * c,
      h = y + dy * t;
    const roof = max(u - 1.81, abs(v + 0.67) - 2.04, abs(h - 3.01 + u * 0.56) - 0.2);
    const wall = max(u - 1.48, abs(v + 1.4) - 1.07, h - 3.03);
    const post = max(abs(u - 1.41) - 0.1, abs(v - 1.02) - 0.1, h - 2.27);
    gap = min(gap, roof, wall, post);
    if (gap < 0.26) return 0;
  }
  return smooth(0.26, 0.92, gap);
}

// The public side of the post remains open under a pitched flysheet, with a
// lined sleeping compartment behind the hanging folds. The fabric is deep
// enough to meet the ground on both sloping shores and level pasture.
export function shelter(scene, home, shared, cover, trim = 0x245d65) {
  const b = new Batch(),
    root = new T.Group();
  const walnut = 0x653023,
    amber = 0xf7b257,
    linen = 0xffdfa4,
    oxide = 0xa43923;
  const pitch = 0.508,
    half = 1.74,
    ridge = 3.01;
  const rail = (x, y, z, w, h, d, c, a = 0) => b.box(x, y, z, w, h, d, c, 0, a);
  const diamond = (x, y, z, r, c) => rail(x, y, z, r, r, 0.025, c, Math.PI / 4);
  for (const side of [-1, 1]) {
    const turn = -side * pitch;
    const crown = ridge - (half * Math.tan(pitch)) / 2;
    rail(side * 0.87, crown, -0.7, 2.01, 0.085, 3.78, trim, turn);
    for (let j = 0; j < 6; j++) {
      const z = 0.86 - j * 0.596;
      rail(side * 0.87, crown + 0.051, z, 2.01, 0.019, 0.565, j % 2 ? trim : 0x327274, turn);
    }
    for (const z of [1.178, -0.65, -2.524]) {
      rail(side * 0.87, crown + 0.054, z, 2.072, 0.035, 0.123, linen, turn);
      rail(side * 0.87, crown + 0.079, z, 2.072, 0.022, 0.042, oxide, turn);
    }
    rail(side * 0.87, crown - 0.066, 1.214, 2.064, 0.205, 0.101, oxide, turn);
    rail(side * 0.87, crown - 0.011, 1.272, 2.064, 0.026, 0.031, amber, turn);
    for (let j = 0; j < 8; j++) {
      const x = 0.098 + j * 0.213;
      diamond(x * side, ridge - 0.103 - x * Math.tan(pitch), 1.276, 0.073, linen);
    }
    for (const z of [-2.33, -0.53, 1.018]) {
      const x = side * 1.411;
      rail(x, 0.078, z, 0.105, 4.35, 0.105, walnut);
      rail(x, 2.027, z, 0.144, 0.106, 0.144, amber);
      b.beam([x, 1.61, z], [x * 0.68, 2.274, z], 0.076, 0.082, walnut);
    }
    rail(side * 1.694, 1.961, -0.681, 0.125, 0.164, 3.771, oxide);
    rail(side * 1.705, 1.962, -0.681, 0.138, 0.037, 3.781, amber);
    rail(side * 1.339, 0.104, -1.422, 0.066, 4.172, 1.892, trim);
    rail(side * 1.342, 1.752, -1.412, 0.088, 0.086, 1.953, linen);
    for (let j = 0; j < 6; j++) {
      const x = 1.299 - 0.098 * j;
      rail(side * x, 0.217, -0.594 + (j % 2) * 0.044, 0.11, 4.19, 0.095, j % 2 ? oxide : 0x792b22);
    }
    rail(side * 0.98, 1.129, -0.499, 0.601, 0.096, 0.087, amber);
    for (let j = 0; j < 3; j++) {
      rail(side * 1.45, 1.865 - j * 0.13, 1.201, 0.035, 0.175, 0.035, linen);
      diamond(side * 1.45, 1.821 - j * 0.13, 1.201, 0.082, j === 1 ? oxide : amber);
    }
  }
  rail(0, 0.23, -2.342, 2.724, 4.19, 0.061, trim);
  rail(0, 0.224, -0.71, 2.614, 4.16, 0.056, 0x38262a);
  rail(0, 2.241, -0.451, 2.79, 0.108, 0.124, walnut);
  rail(0, 3.078, -0.664, 0.113, 0.116, 4.11, walnut);
  diamond(0, 2.696, 1.239, 0.398, oxide);
  diamond(0, 2.696, 1.257, 0.286, amber);
  diamond(0, 2.696, 1.278, 0.22, 0x19434a);
  diamond(0, 2.696, 1.291, 0.103, linen);
  for (const z of [-0.524, -2.288])
    for (let j = 0; j < 14; j++)
      rail(0, 2.253 + j * 0.048, z, 2.56 - 0.172 * j, 0.06, 0.045, j % 2 ? trim : 0x25616a);
  const paint = new T.MeshLambertMaterial({ vertexColors: true });
  cloudLight(paint, shared);
  const fabric = { value: 0 };
  dissolve(paint, fabric);
  root.add(b.mesh(paint));
  // A weighted curtain falls after the courier steps in and rolls away at dawn.
  const curtain = new Batch();
  for (let j = 0; j < 16; j++)
    curtain.box((j - 7.5) * 0.1, -1.3, (j % 2) * 0.045, 0.106, 2.6, 0.077, j % 2 ? oxide : 0x792b22);
  curtain.box(0, -1.19, 0.094, 1.619, 0.105, 0.036, amber);
  curtain.box(0, -1.265, 0.094, 1.619, 0.032, 0.036, linen);
  const panel = curtain.mesh(paint);
  panel.position.set(0, 2.23, -0.394);
  root.add(panel);
  root.rotation.y = home.yaw;
  scene.add(root);
  return {
    dispose() {
      release(root);
    },
    update(n, p) {
      root.position.set(home.x, n.ground(home.x, home.z), home.z);
      fabric.value = cover.value * shelterCoverage(home, root.position.y, p);
      root.visible = fabric.value > 0;
      panel.scale.y = 0.057 + 0.943 * Math.min(1, Math.max(0, ((n.inside || 0) - 0.24) * 1.49));
    },
  };
}
