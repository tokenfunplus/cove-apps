import * as T from './three.js';
import { cel } from './cel.js';
import { randomStream, smooth } from './valley.js';
import { collisions } from './movement.js';

const { sin, cos, atan2, hypot, PI } = Math;
const tau = 2 * PI;
const warm = 0xad6333,
  saddle = 0x804329,
  buff = 0xe3ab6e,
  cream = 0xffebc5,
  charcoal = 0x301d26,
  pink = 0xec9681;

// One skin per hare. The cross sections are in joint space, with each bone
// at the origin for binding. Sections follow the chest, cheek and ear curves.
function mountainHare(material) {
  const points = [],
    colors = [],
    indices = [],
    joints = [],
    weights = [],
    bones = [];
  function joint(parent) {
    const bone = new T.Bone();
    if (parent) parent.add(bone);
    bones.push(bone);
    return bone;
  }
  function coat(bone, x, rows, n = 14) {
    const boneId = bones.indexOf(bone);
    for (let j = 0; j < rows.length; j++) {
      const [y, z, w, d, back, face = back, cut = 0.55] = rows[j];
      const start = points.length / 3;
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n;
        points.push(x + w * sin(a), y, z + d * cos(a));
        joints.push(boneId, 0, 0, 0);
        weights.push(1, 0, 0, 0);
        const color = new T.Color(back).lerp(new T.Color(face), smooth(cut - 0.13, cut + 0.13, cos(a)));
        color.multiplyScalar(0.975 + 0.055 * cos(3.63 * i + 5.76 * j));
        colors.push(color.r, color.g, color.b);
        if (j > 0) {
          const p = start + i,
            q = start + ((i + 1) % n);
          indices.push(p - n, q - n, p, p, q - n, q);
        }
      }
    }
  }
  function oval(b, x, y, z, w, h, d, color, n = 10) {
    const sections = [];
    for (let j = -3; j <= 3; j++) {
      const a = (j * PI) / 6;
      sections.push([y + h * sin(a), z, w * cos(a), d * cos(a), color]);
    }
    coat(b, x, sections, n);
  }
  const hips = joint(),
    spine = joint(hips),
    head = joint(spine),
    snout = joint(head),
    tail = joint(hips);
  const eyes = joint(head);
  const limbs = [];
  coat(
    spine,
    0,
    [
      [-0.114, -0.03, 0.001, 0.001, saddle],
      [-0.101, -0.026, 0.077, 0.074, saddle, buff],
      [-0.064, -0.025, 0.122, 0.127, saddle, cream, 0.46],
      [-0.003, -0.017, 0.142, 0.153, warm, cream, 0.45],
      [0.064, 0.016, 0.134, 0.158, saddle, cream, 0.53],
      [0.117, 0.047, 0.118, 0.137, warm, cream, 0.57],
      [0.176, 0.085, 0.105, 0.117, warm, cream, 0.41],
      [0.211, 0.114, 0.093, 0.094, buff, cream, 0.25],
      [0.253, 0.121, 0.067, 0.065, warm, buff],
      [0.278, 0.134, 0.019, 0.018, saddle],
    ],
    18,
  );
  coat(
    head,
    0,
    [
      [-0.064, 0.03, 0.021, 0.024, buff],
      [-0.053, 0.04, 0.062, 0.067, buff, cream, -0.06],
      [-0.027, 0.036, 0.092, 0.102, warm, cream, 0.11],
      [0.009, 0.026, 0.097, 0.111, warm, buff],
      [0.042, 0.013, 0.092, 0.093, warm, buff, 0.72],
      [0.076, -0.003, 0.078, 0.074, saddle, warm],
      [0.097, -0.009, 0.044, 0.04, warm],
      [0.105, -0.011, 0.001, 0.001, warm],
    ],
    18,
  );
  oval(snout, 0, 0, 0.143, 0.017, 0.011, 0.011, 0x532635);
  oval(snout, 0, 0.005, 0.149, 0.012, 0.005, 0.007, 0xce7c69, 7);
  oval(snout, 0, -0.026, 0.135, 0.007, 0.01, 0.005, 0x86422f, 6);
  coat(
    tail,
    0,
    [
      [-0.048, 0, 0.001, 0.002, cream],
      [-0.032, -0.012, 0.039, 0.05, cream],
      [0.009, -0.033, 0.057, 0.059, cream],
      [0.039, -0.038, 0.049, 0.05, 0xfffbde],
      [0.068, -0.056, 0.027, 0.029, cream],
      [0.092, -0.057, 0.001, 0.001, buff],
    ],
    10,
  );
  for (const side of [-1, 1]) {
    const ear = joint(head),
      thigh = joint(hips),
      hock = joint(thigh),
      paw = joint(hock);
    const fore = joint(spine),
      wrist = joint(fore);
    limbs.push({ side, ear, thigh, hock, paw, fore, wrist });
    oval(snout, 0.025 * side, -0.018, 0.122, 0.032, 0.025, 0.026, cream);
    for (let k = 0; k < 3; k++)
      oval(
        snout,
        side * (0.032 + 0.008 * k),
        -0.017 + 0.006 * sin(k * 4),
        0.145 - 0.005 * k,
        0.0026,
        0.0025,
        0.0035,
        0xb58760,
        5,
      );
    oval(head, side * 0.061, 0.034, 0.067, 0.024, 0.024, 0.022, 0xcb8546);
    oval(eyes, side * 0.066, 0, 0.071, 0.023, 0.024, 0.022, 0x231a23);
    oval(eyes, side * 0.071, -0.007, 0.076, 0.017, 0.015, 0.016, 0x703519);
    oval(eyes, side * 0.071, 0.002, 0.077, 0.017, 0.018, 0.017, 0x17101a);
    oval(eyes, side * 0.079, 0.009, 0.089, 0.0064, 0.0069, 0.0056, 0xfffff7, 7);
    oval(eyes, side * 0.086, -0.005, 0.079, 0.003, 0.003, 0.003, cream, 6);
    // Fine tapering whiskers anchor the twitching muzzle to the cheeks.
    for (let k = 0; k < 3; k++) {
      const start = points.length / 3;
      const y = -0.022 + 0.007 * k;
      points.push(
        side * 0.029,
        y - 0.0011,
        0.145,
        side * 0.029,
        y + 0.0011,
        0.145,
        side * (0.106 - 0.006 * k),
        y + 0.009 * (k - 1),
        0.14 - 0.009 * k,
      );
      for (let v = 0; v < 3; v++) {
        joints.push(bones.indexOf(snout), 0, 0, 0);
        weights.push(1, 0, 0, 0);
        colors.push(0.72, 0.48, 0.29);
      }
      if (side < 0) indices.push(start, start + 1, start + 2);
      else indices.push(start, start + 2, start + 1);
    }
    coat(ear, 0, [
      [-0.015, 0, 0.019, 0.016, saddle],
      [0.022, 0.004, 0.026, 0.018, warm, buff],
      [0.065, -0.001, 0.034, 0.021, buff, pink, 0.37],
      [0.13, -0.019, 0.041, 0.024, buff, 0xe48577, 0.35],
      [0.173, -0.034, 0.035, 0.021, warm, pink, 0.37],
      [0.201, -0.044, 0.027, 0.017, charcoal, 0x7d4046, 0.78],
      [0.228, -0.051, 0.014, 0.013, charcoal],
      [0.238, -0.053, 0.001, 0.001, charcoal],
    ]);
    coat(thigh, 0, [
      [-0.123, 0.034, 0.018, 0.02, buff],
      [-0.091, 0.027, 0.059, 0.086, buff, cream],
      [-0.048, 0.017, 0.079, 0.116, warm, buff],
      [0.008, 0.003, 0.083, 0.109, warm, buff],
      [0.063, -0.008, 0.061, 0.087, saddle, warm],
      [0.092, -0.021, 0.023, 0.034, saddle],
      [0.098, -0.015, 0.001, 0.001, saddle],
    ]);
    coat(
      hock,
      0,
      [
        [-0.138, -0.081, 0.017, 0.014, buff],
        [-0.108, -0.073, 0.033, 0.035, warm, buff],
        [-0.047, -0.031, 0.039, 0.049, warm, buff],
        [0.013, 0, 0.032, 0.042, buff],
        [0.025, 0, 0.001, 0.001, warm],
      ],
      10,
    );
    oval(paw, 0, 0, 0.071, 0.038, 0.031, 0.112, buff);
    oval(paw, 0, 0, 0.146, 0.036, 0.028, 0.044, cream);
    coat(
      fore,
      0,
      [
        [-0.158, 0.033, 0.017, 0.021, cream],
        [-0.126, 0.031, 0.024, 0.028, buff, cream],
        [-0.076, 0.009, 0.029, 0.033, warm, buff],
        [-0.021, 0, 0.039, 0.041, warm],
        [0.025, -0.002, 0.032, 0.032, warm],
        [0.036, 0, 0.001, 0.001, warm],
      ],
      10,
    );
    oval(wrist, 0, -0.017, 0.025, 0.026, 0.026, 0.047, cream);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4));
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new T.SkinnedMesh(geo, material);
  mesh.add(hips);
  mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.35, 0), 0.81);
  mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, hips, spine, head, eyes, snout, tail, limbs };
}

function pose(h, t, watch, hop, look) {
  const { hips, spine, head, eyes, snout, tail, limbs } = h;
  const extension = sin(PI * hop),
    stretch = extension ** 2;
  const spring = sin(2 * PI * hop) * extension;
  const crouch = (1 - watch) * (1 - extension);
  const reach = 0.76 * crouch + 0.78 * extension - 0.3 * spring;
  hips.position.set(0, 0.202 - 0.009 * crouch + 0.011 * stretch, -0.101);
  spine.rotation.x = reach - 0.255 * watch + 0.017 * sin(4 * t);
  head.position.set(0, 0.233 + 0.005 * sin(4 * t), 0.139);
  head.rotation.set(
    -0.68 * reach + 0.19 * watch + 0.04 * sin(t * 3),
    0.63 * look + 0.122 * sin(t * 1.71),
    0.056 * sin(t * 2.8),
    'YXZ',
  );
  eyes.position.y = 0.031;
  eyes.scale.y = 1 - 0.94 * smooth(0.986, 1, cos(1.43 * t - 2.73 + 0.21 * sin(t * 2.6)));
  snout.position.y = 0.0034 * sin(32 * t) * (0.57 + 0.43 * sin(t * 4.17));
  tail.position.set(0, 0.015, -0.129);
  tail.rotation.x = 0.32 * sin(t * 6) + 0.43 * spring;
  for (const { side, ear, thigh, hock, paw, fore, wrist } of limbs) {
    ear.position.set(side * 0.04, 0.075, -0.021);
    const flick = Math.max(0, cos(2.31 * t + side)) ** 18;
    ear.rotation.set(
      -0.07 - 0.51 * crouch - 1.15 * extension - 0.29 * flick,
      side * 0.26,
      -side * (0.18 + 0.16 * flick + 0.057 * sin(t * 3.12 + side)),
    );
    thigh.position.set(side * 0.078, -0.004, 0.002);
    thigh.rotation.x = 0.92 * stretch + 0.38 * spring;
    hock.position.set(0, -0.062, 0.047);
    hock.rotation.x = 0.624 * stretch + 0.217 * spring;
    paw.position.set(0, -0.109, -0.078);
    paw.rotation.x = 0.91 * stretch + 0.298 * spring;
    fore.position.set(side * 0.058, 0.125, 0.123);
    fore.rotation.x = -0.15 - 0.56 * crouch - 1.71 * stretch + 0.43 * spring;
    wrist.position.set(0, -0.133, 0.029);
    wrist.rotation.x = 0.42 + 0.108 * side + 0.712 * extension;
  }
}

// Check the full route against the existing world colliders. A short stride
// over a narrow object could be clear at both ends but cross a fence midway.
function chooseEscape(h, player, height, objects, rng, herd, goingHome) {
  const { x, z } = h.mesh.position;
  const heading = goingHome
    ? atan2(h.homeX - x, h.homeZ - z)
    : atan2(x - player.x, z - player.z) + (rng() - 0.5) * 0.49;
  const step = goingHome ? 1.09 : 1.41 + rng() * 0.44;
  const probe = { x: 0, z: 0, y: 0 };
  function obstructed(x, z, y) {
    probe.x = x;
    probe.z = z;
    probe.y = y;
    objects.resolve(probe, y);
    return probe.x !== x || probe.z !== z;
  }
  let best = 0,
    escape = null;
  for (const turn of [0, 0.61, -0.61, 1.15, -1.15, 1.64, -1.64, 2.2, -2.2]) {
    const yaw = heading + turn,
      dx = sin(yaw) * step,
      dz = cos(yaw) * step;
    const limit = goingHome ? Math.min(3, Math.floor(hypot(h.homeX - x, h.homeZ - z) / step)) : 3;
    for (let j = 1; j <= limit * 7; j++) {
      const u = j / 7,
        tx = x + dx * u,
        tz = z + dz * u;
      const y = height(tx, tz),
        home = hypot(tx - h.homeX, tz - h.homeZ);
      if (y < 0.65 || home > 12 || Math.abs(y - height(tx - dx / 7, tz - dz / 7)) > 0.157) break;
      const rx = dz * 0.096,
        rz = -dx * 0.096;
      if (obstructed(tx, tz, y) || obstructed(tx + rx, tz + rz, y) || obstructed(tx - rx, tz - rz, y)) break;
      if (herd.some((o) => o !== h && hypot(o.mesh.position.x - tx, o.mesh.position.z - tz) < 0.82)) break;
      if (j % 7 !== 0) continue;
      const score = u * (0.81 + 0.19 * cos(turn)) - 0.047 * home;
      if (score > best) {
        best = score;
        escape = {
          x,
          z,
          yaw,
          dx,
          dz,
          hops: u,
          start: h.mesh.rotation.y,
          period: goingHome ? 0.51 : 0.446 + rng() * 0.033,
          elapsed: -0.208,
        };
      }
    }
  }
  return escape;
}

export function hares(scene, height, objects = collisions()) {
  const rng = randomStream(41717);
  const coats = [0xfff6d5, 0xe7dacc, 0xffefe9].map((color) =>
    cel(new T.MeshLambertMaterial({ vertexColors: true, color }), 'coat'),
  );
  const homes = [
    [-2.11, -4.25, 0.88, 1.09],
    [-15.6, -30.8, 0.89, 0.99],
    [10.2, -12.55, -1.32, 0.89],
    [-32, -59.9, 1.23, 1.06],
    [11.8, -54.7, 0.49, 1.08],
    [20.3, 59.6, -1.19, 1.02],
  ];
  const herd = [];
  for (const [cx, cz, yaw, size] of homes) {
    for (let j = 0; j < 48; j++) {
      const x = cx + sin(j * 2.4) * 0.52 * Math.sqrt(j),
        z = cz + cos(j * 2.4) * 0.52 * Math.sqrt(j);
      const y = height(x, z);
      const probe = { x, y, z };
      objects.resolve(probe, y);
      if (y < 0.48 || probe.x !== x || probe.z !== z) continue;
      const h = mountainHare(coats[herd.length % 3]);
      h.mesh.position.set(x, y, z);
      h.mesh.rotation.y = yaw;
      h.mesh.scale.setScalar(size);
      scene.add(h.mesh);
      const phase = herd.length * 2.68;
      Object.assign(h, { homeX: x, homeZ: z, phase, watch: 1, wait: 0, flight: null });
      herd.push(h);
      pose(h, phase, 1, 0, 0);
      break;
    }
  }
  return (player, dt, time) => {
    for (const h of herd) {
      const mesh = h.mesh;
      const x = mesh.position.x,
        z = mesh.position.z;
      const distance = hypot(player.x - x, player.z - z),
        t = time + h.phase;
      mesh.visible = distance < 45;
      if (!mesh.visible && !h.flight) continue;
      let progress = 0;
      h.wait -= dt;
      const goingHome = distance > 9 && hypot(x - h.homeX, z - h.homeZ) > 2.6;
      if (!h.flight && h.wait <= 0 && (distance < 3.36 || goingHome)) {
        h.flight = chooseEscape(h, player, height, objects, rng, herd, goingHome);
        h.wait = 0.36;
      }
      if (h.flight) {
        const f = h.flight;
        f.elapsed += dt;
        const a = smooth(-0.208, 0, f.elapsed);
        mesh.rotation.y = f.start + a * atan2(sin(f.yaw - f.start), cos(f.yaw - f.start));
        const hops = Math.min(f.hops, Math.max(0, f.elapsed / f.period));
        const stride = Math.floor(hops);
        // Feet gather underneath for a short, planted beat between bounds.
        progress = T.MathUtils.clamp((hops - stride - 0.047) / 0.902, 0, 1);
        const u = stride + progress - 0.071 * sin(tau * progress);
        const arc = 4 * progress * (1 - progress);
        const nx = f.x + f.dx * u,
          nz = f.z + f.dz * u;
        mesh.position.set(nx, height(nx, nz) + arc * (f.period > 0.5 ? 0.235 : 0.338), nz);
        if (hops >= f.hops) {
          h.flight = null;
          h.wait = 0.23 + rng() * 0.46;
        }
      }
      const alert = distance < 4.56 || cos(t * 0.79) > (distance < 7.33 ? -0.84 : 0.14);
      h.watch = T.MathUtils.damp(h.watch, h.flight ? 0 : alert ? 1 : 0, h.flight ? 15 : 6, dt);
      const target = atan2(player.x - x, player.z - z) - mesh.rotation.y;
      const look = h.flight ? 0 : sin(target) * h.watch * (1 - smooth(5, 11, distance));
      pose(h, t, h.watch, progress, look);
      // Plant the long back feet along the slope. Remove the pitch at
      // the top of a leap, allowing the body to stretch level in the air.
      const { x: px, z: pz } = mesh.position;
      const dx = 0.238 * sin(mesh.rotation.y),
        dz = 0.238 * cos(mesh.rotation.y);
      const contact = 1 - sin(PI * progress);
      const f = (height(px + dx, pz + dz) - height(px - dx, pz - dz)) / 0.476;
      const r = (height(px + dz, pz - dx) - height(px - dz, pz + dx)) / 0.476;
      h.hips.rotation.x = -Math.atan(f) * contact;
      h.hips.rotation.z = Math.atan(r) * contact;
      h.hips.position.y -= 0.104 * f * contact;
    }
  };
}
