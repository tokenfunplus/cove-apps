import * as T from './three.js';
import { shrines, solved, sequence } from './trials.js';
import { monument } from './trial-ruins.js';
import { piece, masonry, monumentMaterials, PI, tau, sin, cos } from './trial-stone.js';

function construct(scene, height, b, materials) {
  const root = new T.Group();
  root.position.set(b.x, height(b.x, b.z), b.z);
  root.rotation.y = b.yaw;
  scene.add(root);
  monument(root, b, materials);
  const { stone, metal, glow } = b,
    seq = sequence(b);
  const { put, end } = masonry(root);
  const lock = piece(root, 'hoop', 0, 1.78, 0, 1.17, 1.17, 1.17, glow, 0, 0, 0, true);
  const jewel = piece(root, 'cut', 0, 1.78, 0, 0.49, 0.8, 0.49, metal);
  const guide = piece(root, 'cut', 0, 0, 0, 0.24, 0.47, 0.24, 0xffdf60, 0, 0, 0, true);
  const ripple = piece(root, 'hoop', 0, 0, 0, 1, 1, 1, glow, 0, 0, -PI / 2, true);
  ripple.material.transparent = true;
  ripple.material.depthWrite = false;
  const radius = [-5.7, 0, 5.7];
  const pillars = b.stones.map(({ i }) => {
    const x = radius[i],
      z = i === 1 ? -4.85 : 1.85;
    for (let j = 0; j < 4; j++)
      put('drum', x, 0.1 + j * 0.105, z, 1.74 - j * 0.25, 0.16, 1.74 - j * 0.25, j % 2 ? metal : stone);
    put('bell', x, 0.93, z, 1.12, 1.28, 1.12, stone);
    for (const y of [0.54, 1.3, 1.48]) put('drum', x, y, z, 1.09, 0.083, 1.09, metal);
    for (let j = 0; j <= i; j++)
      for (const side of [-1, 1])
        put(
          'slab',
          x + 0.153 * (j - i * 0.5),
          0.92,
          z + side * 0.49,
          0.073,
          0.36,
          0.084,
          0xfff0ac,
          0,
          0,
          0,
          true,
        );
    const halo = piece(root, 'hoop', x, 2.18, z, 1.23, 1.23, 0.9, metal, 0, 0, 0, true);
    const axis = piece(
      root,
      ['cut', 'orb', 'bell', 'bell', 'cut', 'drum', 'orb', 'hoop', 'bell', 'orb'][b.region],
      x,
      2.18,
      z,
      0.65,
      0.76,
      0.65,
      glow,
      0,
      0,
      0,
      true,
    );
    const bars = [];
    for (let j = 0; j < 3; j++) {
      const u = x + (j - 1) * 0.208;
      bars.push(piece(root, 'cut', u, 1.55, z + 0.44, 0.181, 0.255, 0.175, metal, 0, 0, 0, true));
    }
    for (let j = 0; j < 8; j++) {
      const angle = (j * PI) / 4;
      put('cut', x + 0.637 * sin(angle), 2.18 + 0.637 * cos(angle), z, 0.123, 0.226, 0.184, metal, -angle);
    }
    for (let j = 0; j < 14; j++) {
      put(
        'cut',
        x * (0.29 + 0.047 * j),
        0.04,
        z * (0.29 + 0.047 * j),
        0.086,
        0.029,
        0.18,
        metal,
        0,
        Math.atan2(x, z),
      );
    }
    return (p, t, a, done) => {
      const n = seq ? b.goal.slice(0, a[0]).filter((v) => v === i).length : a[i];
      const good = done || (!seq && n === b.goal[i]);
      const recent = p.runePulse?.id === b.id && p.runePulse.i === i ? p.time - p.runePulse.time : 5;
      const flash = Math.max(0, 1 - recent * 1.73);
      const miss = flash > 0 && p.runePulse?.effect === 'miss';
      const color = miss ? 0xff644a : good ? 0x9affd7 : n ? glow : 0x485165;
      halo.material.color.setHex(good ? 0x9effde : metal);
      halo.rotation.z = t * 0.33;
      axis.material.color.setHex(color);
      axis.rotation.y = t * 0.69 + PI * 0.5 * n;
      axis.position.y = 2.18 + 0.052 * sin(t * 2 + 2 * i) + flash * 0.13;
      axis.scale.y = (b.mode === 'notes' ? 0.37 + n * 0.19 : 0.76) + flash * 0.24;
      bars.forEach((v, k) => v.material.color.setHex(k < n ? glow : 0x473c48));
    };
  });
  end();
  const beads = Array.from({ length: seq ? b.goal.length : 3 }, (_, j) =>
    piece(root, 'cut', 0, 1.45, 0, 0.137, 0.235, 0.137, 0xffea91, 0, 0, 0, true),
  );
  // Particles are grouped in one draw. They do not hide silhouettes at long range.
  const dots = new T.BufferGeometry(),
    v = new Float32Array(144 * 3);
  for (let k = 0; k < 144; k++) {
    const a = tau * k * 0.618034,
      r = 2 + 7.4 * (0.51 + 0.48 * sin(k * 43));
    v[k * 3] = r * cos(a);
    v[k * 3 + 1] = 0.3 + (k % 41) * 0.14;
    v[k * 3 + 2] = r * sin(a);
  }
  dots.setAttribute('position', new T.BufferAttribute(v, 3));
  const sparks = new T.Points(
    dots,
    new T.PointsMaterial({
      color: glow,
      transparent: true,
      size: 0.057,
      opacity: 0.82,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  root.add(sparks);
  return {
    root,
    frame(p, t, d) {
      const a = p.trials[b.id],
        done = solved(p, b),
        clear = p.defeated.includes(b.id);
      lock.visible = jewel.visible = !clear;
      lock.rotation.y = 0.51 * sin(0.84 * t);
      lock.position.y = jewel.position.y = 1.85 + 0.074 * sin(t * 1.8);
      jewel.rotation.y = t * 1.67;
      lock.material.color.setHex(done ? 0xff664e : glow);
      guide.visible = !done && p.runePulse?.id === b.id && p.hintTrial >= 0 && p.time - p.runePulse.time < 19;
      if (guide.visible)
        guide.position.set(radius[p.hintTrial], 3.27 + 0.16 * sin(t * 4), p.hintTrial === 1 ? -4.85 : 1.85);
      const pulse = p.runePulse;
      const age = p.time - (pulse?.time ?? -100);
      ripple.visible = pulse?.id === b.id && age >= 0 && age < 0.91;
      if (ripple.visible) {
        const k = pulse.i;
        ripple.position.set(k < 0 ? 0 : radius[k], 0.099, k < 0 ? 0 : k === 1 ? -4.85 : 1.85);
        const d = 0.88 + (1 - (1 - age / 0.91) ** 2) * (pulse.effect === 'unlock' ? 15 : 4.8);
        ripple.scale.set(d, d, 0.84);
        ripple.material.opacity = 1 - age / 0.91;
        ripple.material.color.setHex(pulse.effect === 'miss' ? 0xff5e22 : glow);
      }
      sparks.rotation.y = t * 0.059;
      sparks.position.y = 0.22 * sin(1.01 * t);
      sparks.visible = d < 60;
      pillars.forEach((f) => f(p, t, a, done));
      beads.forEach((m, j) => {
        const angle = t * 0.61 + (tau * j) / beads.length;
        m.visible = !clear;
        m.position.set(0.94 * sin(angle), 1.27 + 0.1 * sin(t * 2 + j), 0.94 * cos(angle));
        m.material.color.setHex((seq ? a[0] > j : a[j] === b.goal[j]) ? 0x99ffdc : metal);
      });
    },
  };
}
export function trialGrounds(scene, height) {
  const sites = new Map();
  const materials = monumentMaterials();
  return (p, time) => {
    materials.update(p);
    for (const b of shrines) {
      const d = Math.hypot(p.x - b.x, p.z - b.z);
      let item = sites.get(b);
      if (!item && d < 337) {
        item = construct(scene, height, b, materials);
        sites.set(b, item);
      }
      if (!item) continue;
      item.root.visible = d < 352;
      if (d < 105) item.frame(p, time, d);
    }
  };
}
