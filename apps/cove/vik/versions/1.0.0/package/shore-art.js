import * as T from './three.js';
import { skerries, atShore, islandAt } from './skerries.js';
import { Batch } from './village.js';
import { Scenery } from './scenery.js';
import { cel } from './cel.js';
import { randomStream } from './valley.js';
import { fishingPort } from './fishing-port.js';
import { grotto, monument } from './island-stone.js';
import { barrel, creel } from './haven.js';

const { sin, cos, PI, hypot } = Math;
const sides = [-1, 1];
const wood = 0x95522c,
  tar = 0x402c2c,
  plank = 0xc78248,
  cord = 0xffd184;
const crag = new T.DodecahedronGeometry(1);
const spar = new T.CylinderGeometry(0.67, 1, 1, 8);
const tip = new T.ConeGeometry(1, 1, 6);
const stones = [0x5c6372, 0x696880, 0x504f5e, 0x747681, 0x8e887e];

function spindrift(ctx) {
  const { b, glass, rng, s, hit, ground } = ctx;
  const y = ground(0, -9);
  if (s.kind === 'ribs') {
    for (let j = 0; j < 12; j++) {
      const z = -1 - j * 1.32;
      const h = 4 + 5.4 * sin(0.24 * j + 0.21);
      b.add(crag, 0, y + 0.34, z, 0.83, 0.64, 0.91, 0xe4c199);
      for (const side of sides) {
        const pts = [];
        for (let k = 0; k < 10; k++) {
          const a = 0.44 + 0.232 * k;
          pts.push([side * (1 + 4 * sin(a)), y + h * (0.43 - 0.61 * cos(a)), z - 0.081 * k]);
        }
        for (let k = 1; k < pts.length; k++)
          b.beam(pts[k - 1], pts[k], 0.44 - k * 0.027, 0.62 - k * 0.05, k < 3 ? 0xb49678 : 0xffe3b7);
        hit(side * 4.26, z, 0.61, 0.58, 4, 'rock');
      }
    }
  } else if (s.kind === 'wreck' || s.kind === 'mast' || s.kind === 'drift') {
    if (s.kind !== 'drift') {
      const x = s.kind === 'mast' ? -1 : 4;
      b.add(spar, x, y + 8.67, -10, 0.38, 19.13, 0.38, wood, 6, 0.122);
      b.box(x - 0.65, y + 13, -10, 9, 0.22, 0.26, tar, 5, 0.09);
      hit(x + 1, -10, 0.49, 0.51, 17, 'wood');
      for (const side of sides) {
        b.beam([x - 0.84, y + 14, -10], [x + side * 5.1, y, -8], 0.067, 0.064, cord);
        for (let i = 0; i < 9; i++) {
          const h = 4 + rng() * (side === 1 ? 3 : 1.2),
            u = side * (i * 0.39 + 0.37);
          b.box(
            x + u - 0.62,
            y + 12.94 + 0.085 * u - h / 2,
            -10 + 0.42 * sin(i * 0.84),
            0.42,
            h,
            0.099,
            i % 4 < 2 ? (s.kind === 'mast' ? 0xa92720 : 0x376680) : 0xffe4a2,
            0,
            0.054,
          );
        }
      }
    }
    if (s.kind === 'wreck') {
      // Split open on the port side. The ribs nearest the break are torn away.
      b.box(0, y + 0.28, -9, 0.54, 0.89, 14.36, tar, 6);
      for (let j = 0; j < 13; j++) {
        const z = -15.3 + j * 1.02,
          rise = (j - 6) ** 2 * 0.033;
        const r = 4.17 - 0.061 * (j - 6) ** 2;
        for (const d of sides) {
          if (d < 0 && j > 5 && j < 11) continue;
          const rib = (step, rad = r) => [
            d * rad * sin((step * PI) / 14),
            y + 0.17 + (2.77 + rise) * (1 - cos((step * PI) / 14)),
            z,
          ];
          for (let k = 1; k <= 7; k++) {
            b.beam(rib(k - 1), rib(k), 0.26, 0.27, tar);
            if (d === -1 && j === 5 && k > 3) continue;
            const a = rib(k, r + 0.16),
              prev = rib(k - 1, r + 0.16),
              mid = a.map((v, i) => (v + prev[i]) / 2);
            b.box(
              mid[0],
              mid[1],
              z,
              0.087 + Math.hypot(a[0] - prev[0], a[1] - prev[1]),
              0.14,
              1.23,
              k === 7 ? 0x285977 : k % 2 ? wood : plank,
              5,
              d * Math.atan2(a[1] - prev[1], Math.abs(a[0] - prev[0])),
              0.105 * d * (j - 6),
            );
          }
          hit(r * d, z, 0.33, 0.59, 3, 'wood');
        }
      }
      for (const d of sides) {
        b.beam([0, y + 0.27, -3.18], [1.88 * d, y + 4.16, -2.88], 0.34, 0.49, wood);
        for (let i = 0; i < 6; i++)
          b.box(
            d * (i + 0.5) * 0.15,
            y + 0.74 + i * 0.59,
            -2.8,
            (i + 1) * 0.36,
            0.57,
            0.21,
            i % 2 ? wood : plank,
            5,
          );
      }
      b.beam([0, y, -2.62], [0, y + 5.3, -1.39], 0.56, 0.68, tar);
      b.beam([0, y + 5.15, -1.39], [0, y + 6.34, -0.46], 0.55, 0.61, wood);
      b.add(crag, 0, y + 6.15, -0.24, 0.55, 0.46, 0.94, plank);
      b.add(crag, 0, y + 5.38, 0.32, 0.37, 0.21, 0.64, wood);
      for (const d of sides) {
        b.add(tip, 0.34 * d, y + 6.79, -0.67, 0.23, 1.1, 0.22, cord, 0, -0.31 * d);
        glass.ball(0.35 * d, y + 6.29, 0.3, 0.082, 0.09, 0.092, 0xffcf56);
      }
      hit(0, -2.24, 0.48, 0.83, 6.9, 'wood');
    } else {
      for (let j = 0; j < 19; j++) {
        const x = (rng() - 0.5) * 15,
          z = -2 - rng() * 14;
        if (hypot(x - 3.4, z + 11) < 2.35) continue;
        b.add(
          spar,
          x,
          ground(x, z) + 0.134,
          z,
          0.19,
          2 + rng() * 5,
          0.25,
          j % 3 ? 0xb49b83 : 0xe6c898,
          6,
          PI / 2,
          rng() * 2.6,
        );
      }
    }
  } else if (s.kind === 'nets' || s.kind === 'salt') {
    const salt = s.kind === 'salt';
    for (const k of sides) {
      for (const j of sides) b.box(k * 4.4, y + 2.89, -9 + j * 2.49, 0.26, 6.04, 0.28, wood, 6);
      b.box(0, y + 6.63, -9 + k * 1.62, 10.72, 0.34, 4.26, salt ? 0x487287 : 0x943932, 3, 0, 0, k * 0.544);
    }
    for (let i = 0; i <= 16; i++) {
      const u = (i - 8) * 0.5;
      b.box(u, y + 2.88, -11.5, 0.48, 5.88, 0.14, i % 3 === 0 ? plank : wood, 6);
      b.beam([u, y + 4.99, -11.24], [u * 0.72, y + 0.68, -10.6], 0.026, 0.034, cord);
      b.box(0, y + 0.69 + i * 0.268, -10.6 - i * 0.04, 6.06 + i * 0.13, 0.034, 0.028, cord);
      if (i % 2 === 0) b.ball(u, y + 4.99, -11.22, 0.15, 0.16, 0.15, 0xda5227);
    }
    hit(0, -11.5, 4.43, 0.24, 5.8, 'house');
    for (let i = 0; i < 5; i++) {
      const x = 1.76 + rng() * 2,
        z = -7 - rng() * 3;
      if (salt) b.add(tip, x, y + 0.44, z, 1.23, 2.18, 1.3, 0xf1eddf);
      else if (i % 2 === 0) barrel(b, x, y, z, 0.62);
      else creel(b, x, y, z, 0.49);
    }
  } else if (s.kind === 'pyre') {
    for (let i = 0; i < 8; i++) {
      const r = 3.68 - i * 0.189;
      b.add(spar, 0, y + 0.635 + i * 1.03, -9, r, 1.119, r, stones[i % 5], 7);
      for (const d of sides) b.box(d * (r - 0.08), y + 0.61 + i * 1.03, -9, 0.21, 0.876, 0.29, 0xc3ad89, 7);
    }
    hit(0, -9, 3.22, 3.22, 8.6, 'rock');
    b.add(spar, 0, y + 8.35, -9, 3.13, 0.67, 3.13, tar, 7);
    for (let j = 0; j < 21; j++) {
      const a = j * 2.4;
      glass.add(
        tip,
        1.27 * cos(a),
        y + 9.1,
        -9 + 1.27 * sin(a),
        0.75,
        1.37 + rng() * 4,
        0.77,
        j % 2 ? 0xff962e : 0xffdf71,
        0,
        0.3 * sin(a),
      );
    }
  } else {
    for (let i = 0; i < 21; i++) {
      const a = i * 2.399,
        x = 9.23 * cos(a),
        z = -9 + 8.3 * sin(a);
      if (z > -3 && Math.abs(x) < 5) continue;
      const h = s.kind === 'nest' ? 2 + rng() * 3.5 : 6 + rng() * 19;
      b.add(spar, x, ground(x, z) + h * 0.29, z, 1.52, h * 1.42, 1.68, stones[i % 5], 7, 0.127 * sin(a), a);
      b.add(
        crag,
        x - h * 0.086 * sin(a),
        ground(x, z) + h,
        z,
        1.25,
        0.51,
        1.25,
        s.kind === 'nest' ? 0x81933b : 0xb8cfc9,
      );
      hit(x, z, 1.02, 1.05, h, 'rock');
    }
    if (s.kind === 'nest')
      for (let j = 0; j < 7; j++) {
        const x = 4 * cos(j),
          z = -8 + 4 * sin(j);
        for (let k = 0; k < 8; k++)
          b.box(
            x + 0.36 * cos(k * 0.785),
            y + 0.176,
            z + 0.36 * sin(k * 0.785),
            0.21,
            0.29,
            0.49,
            0xa8794a,
            5,
            0,
            -k * 0.785,
          );
        for (let k = 0; k < 3; k++)
          b.ball(x + 0.21 * cos(k * 2), y + 0.23, z + 0.21 * sin(k * 2), 0.124, 0.182, 0.131, 0xe3ebc9);
      }
  }
}

function gulls(group, s, n) {
  const mesh = new T.Group(),
    white = new T.MeshLambertMaterial({ color: 0xfff7df }),
    slate = new T.MeshLambertMaterial({ color: 0x343842 });
  const body = new T.Mesh(new T.SphereGeometry(1, 8, 6), white);
  body.scale.set(0.113, 0.091, 0.287);
  mesh.add(body);
  for (const side of sides) {
    const wing = new T.Group();
    for (const [x, y, l, w, c, a] of [
      [0.244, 0.046, 0.52, 0.198, white, 0.212],
      [0.638, 0.078, 0.35, 0.14, white, -0.152],
      [0.917, 0.019, 0.31, 0.082, slate, -0.33],
    ]) {
      const feather = new T.Mesh(crag, c);
      feather.position.set(side * x, y, -x * x * 0.197);
      feather.rotation.z = a * side;
      feather.scale.set(l * 0.68, 0.039, w * 0.68);
      wing.add(feather);
    }
    mesh.add(wing);
  }
  const flock = Array.from({ length: n }, () => mesh.clone());
  group.add(...flock);
  return (time) => {
    for (const [i, g] of flock.entries()) {
      const a = time * (0.19 + i * 0.009) + i * 2.4,
        r = 16 + i * 2.3;
      g.position.set(s.x + r * cos(a), 13 + sin(a * 2.3) * 2.67 + i * 1.23, s.z + r * sin(a));
      g.rotation.y = -a;
      g.rotation.z = 0.27;
      const lift = 0.18 + Math.max(0, cos(time * 0.89 + i)) * sin(time * 6 + i) * 0.42;
      g.children[1].rotation.z = -lift;
      g.children[2].rotation.z = lift;
    }
  };
}

export function coastalIslands(scene, height, colliders, shared, atlas, regions, shells) {
  const frames = [];
  for (const [i, s] of skerries.entries()) {
    const group = new T.Group();
    group.name = s.name;
    group.visible = false;
    const b = new Scenery(),
      glass = new Batch();
    const material = cel(new T.MeshLambertMaterial({ vertexColors: true, map: atlas }));
    const ground = (u, v) => height(...atShore(s, u, v));
    const hit = (u, v, w, d, h, type, a = 0) => colliders.box(...atShore(s, u, v), w, d, s.yaw + a, h, type);
    const ctx = {
      s,
      b,
      glass,
      group,
      ground,
      hit,
      height,
      colliders,
      rng: randomStream(i + 317),
      cloth: new Batch(),
      smoke: [],
      lights: [],
    };
    let update, birds;
    if (s.port) update = fishingPort(ctx, atlas, regions, shared, shells);
    else {
      const paint = () => {
        if (s.cave) grotto(ctx);
        else if (['grave', 'ring', 'dial', 'bells', 'crown', 'abbey'].includes(s.kind)) monument(ctx);
        else spindrift(ctx);
      };
      b.at(s.x, 0, s.z, s.yaw, () => {
        if (s.kind === 'smugglers') paint();
        else glass.at(s.x, 0, s.z, s.yaw, paint);
      });
      if (glass.positions.length) {
        const glow = glass.mesh(new T.MeshBasicMaterial({ vertexColors: true }));
        glow.castShadow = glow.receiveShadow = false;
        group.add(glow);
      }
    }
    // Loose cobbles and small strands of sea thrift break up the wet beach.
    b.at(s.x, 0, s.z, s.yaw, () => {
      for (let i = 0; i < 88; i++) {
        const u = (i % 2 ? 1 : -1) * (3.35 + ctx.rng() * (s.port ? 19 : 10)),
          v = 5 + ctx.rng() * 10;
        const y = ground(u, v);
        if (y < -0.25 || y > 2.41) continue;
        const r = 0.05 + 0.57 * ctx.rng() ** 3;
        b.add(crag, u, y + 0.012, v, r * 1.2, r * 0.51, r * 0.96, stones[i % 5], 7, 0.23 * sin(i), i);
        if (s.port && y > 0.97 && r > 0.36)
          for (let j = 0; j < 7; j++) {
            b.add(
              tip,
              u + 0.46 * sin(j),
              y + 0.22,
              v + 0.29 * cos(j),
              0.14,
              0.47,
              0.17,
              0x879342,
              0,
              sin(j) * 0.59,
            );
            b.add(crag, u + 0.57 * sin(j), y + 0.41, v + 0.29 * cos(j), 0.111, 0.091, 0.091, 0xf59fb2);
          }
      }
    });
    if (s.port || ['ribs', 'nest', 'nets', 'wreck', 'mast'].includes(s.kind))
      birds = gulls(group, s, s.kind === 'nest' ? 11 : 4);
    scene.add(group);
    const weight = b.stream(regions, group, material, {
      x: s.x,
      z: s.z,
      full: 480,
      fade: 137,
      shadow: 94,
      extras: group,
    });
    frames.push({ s, group, weight, update, birds });
  }
  return (p, time) => {
    const here = islandAt(p.x, p.z);
    shared.shoreType.value = here
      ? here.cave
        ? here.kind === 'amber' || here.kind === 'smugglers'
          ? 4
          : 3
        : here.port
          ? 2
          : here.box.puzzle
            ? 1
            : 0.75
      : 0;
    if (here) shared.shoreFrame.value.set(here.x, here.z, here.c, here.s);
    for (const f of frames) {
      f.group.visible = f.weight.value > 0;
      if (!f.group.visible) continue;
      f.update?.(time, hypot(p.x - f.s.x, p.z - f.s.z));
      f.birds?.(time);
    }
  };
}
