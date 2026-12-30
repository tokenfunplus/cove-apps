// A hovering wyvern. Bones, scales and wing membranes on each moving joint
// are batched together and share the same relief atlas as the army.
import * as T from './three.js';
import { glow } from './objective-glow.js';
const coal = 0x1b1425,
  basalt = 0x38283a,
  slate = 0x635063,
  red = 0xa63223,
  copper = 0xd57437;
const fire = 0xff5512,
  amber = 0xffb31a,
  ivory = 0xffedb6,
  soot = 0x100c12;
const sides = [-1, 1];
const { sin, cos, PI } = Math;
const clamp = (n) => Math.max(0, Math.min(1, n));
function heat(m, fn) {
  const start = m.colors.length;
  fn();
  for (let i = start; i < m.colors.length; i++) m.colors[i] *= 3.3;
}
function joint(m, name, x, y, z) {
  const part = m.finish();
  part.name = name;
  part.position.set(x, y, z);
  return part;
}
function horn(m, a, b, c, w) {
  m.beam(coal, w, a, b, 0.67, 7);
  m.beam(copper, w * 0.72, b, c, 0.05, 6);
  const rim = b.map((t, i) => t + (c[i] - t) * 0.4);
  m.beam(ivory, w * 0.47, rim, c, 0.025, 6);
}
function wing(Sculpt, panel, tile, s) {
  const m = new Sculpt(),
    hand = [s * 1.65, 1.51, 0.54],
    shoulder = [0, 0, 0];
  // Four tapered fingers frame a scalloped leading edge. The lengthwise
  // tessellation gives each panel a slight billow and a glowing torn hem.
  const ribs = [
    [3.82, 0.66, -0.45],
    [3.51, 0.2, -1.36],
    [2.68, -0.22, -2.23],
    [1.61, -0.52, -2.66],
    [0.56, -0.45, -2.49],
    [0, -0.18, -1.24],
  ].map(([x, y, z]) => [s * x, y, z]);
  const p = (i, u, v) => {
    const a = ribs[i],
      b = ribs[i + 1],
      bow = sin(u * PI);
    return [
      hand[0] + v * (a[0] * (1 - u) + b[0] * u - hand[0] - s * 0.17 * bow),
      hand[1] + v * (a[1] * (1 - u) + b[1] * u - hand[1] + 0.18 * bow) + sin(v * PI) * (0.33 * bow - 0.1),
      hand[2] + v * (a[2] * (1 - u) + b[2] * u - hand[2] + 0.37 * bow),
    ];
  };
  const colors = [0x5f1720, 0x922122, 0xc73518, 0xe74b13, 0xff7313];
  const stops = [0, 0.3, 0.62, 0.82, 0.95, 1];
  for (let i = 0; i < ribs.length - 1; i++) {
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 4; k++) {
        const a = k / 4,
          b = (k + 1) / 4,
          near = stops[j],
          far = stops[j + 1];
        const pigment = colors[Math.max(0, j - Number(i === 4 || k === 3))];
        panel(m, tile.silk, pigment, p(i, a, near), p(i, b, near), p(i, b, far), p(i, a, far));
      }
    const tip = p(i, 0.46, 0.93),
      vein = p(i, 0.28, 0.64);
    m.beam(red, 0.053, hand, vein, 0.7, 4);
    m.beam(copper, 0.036, vein, tip, 0.3, 4);
  }
  panel(m, tile.silk, 0x671728, shoulder, hand, ribs[5], shoulder);
  for (let j = 0; j < ribs.length; j++) {
    const a = ribs[j],
      mid = a.map((v, k) => (v + hand[k]) * 0.5 - (k === 1 ? 0.08 : 0));
    m.beam(coal, j === 0 ? 0.26 : 0.16, hand, mid, 0.72, 6);
    m.beam(basalt, j === 0 ? 0.18 : 0.115, mid, a, 0.55, 6);
    const tip = a.map((v, k) => v + (v - mid[k]) * 0.28 - (k === 1 ? 0.12 : 0));
    m.beam(copper, j === 0 ? 0.12 : 0.084, a, tip, 0.02, 5);
  }
  const elbow = [s * 0.59, 0.81, -0.33];
  m.beam(coal, 0.46, shoulder, elbow, 0.77, 7);
  m.beam(basalt, 0.4, elbow, hand, 0.66, 7);
  m.beam(red, 0.12, [s * 0.7, 0.91, -0.1], [s * 1.57, 1.51, 0.64], 0.8);
  m.rock(slate, ...elbow, 0.57, 0.51, 0.6);
  m.rock(coal, ...hand, 0.52, 0.49, 0.56);
  heat(m, () => m.jewel(fire, s * 1.65, 1.61, 0.7, 0.29, 0.31, 0.32));
  horn(m, hand, [s * 1.74, 1.74, 0.85], [s * 1.66, 1.82, 1.17], 0.24);
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 0.28;
    m.beam(
      basalt,
      0.24,
      [x * s, 0.76 + 0.19 * i, -0.3 + 0.22 * i],
      [s * (x + 0.03), 1.26 + 0.19 * i, -0.48 + 0.22 * i],
      0.06,
      5,
    );
  }
  return joint(m, 'wing' + s, s * 0.57, 0.36, -0.06);
}
function crown(Sculpt) {
  const h = new Sculpt(),
    jaw = new Sculpt();
  h.rock(coal, 0, 0.15, 0, 1.57, 1.2, 1.56);
  h.rock(basalt, 0, 0.1, 0.57, 1.25, 0.9, 1.34);
  h.rock(coal, 0, 0.02, 1.02, 1.02, 0.63, 0.93);
  h.rock(red, 0, -0.17, 0.84, 0.9, 0.24, 1.04);
  h.jewel(slate, 0, 0.58, 0.34, 0.85, 0.41, 1.34, -0.13);
  h.jewel(coal, 0, 0.64, 0.26, 0.56, 0.43, 1.06);
  heat(h, () => {
    h.jewel(fire, 0, 0.76, 0.35, 0.31, 0.31, 0.71);
    h.jewel(amber, 0, 0.83, 0.36, 0.15, 0.21, 0.43);
  });
  for (const s of sides) {
    horn(h, [s * 0.4, 0.41, -0.13], [s * 0.82, 0.94, -0.59], [s * 0.78, 1.26, -1.42], 0.465);
    horn(h, [s * 0.61, 0.27, -0.14], [s * 0.97, 0.52, -0.55], [s * 1.3, 0.44, -0.94], 0.282);
    h.rock(red, s * 0.45, 0.48, -0.14, 0.56, 0.56, 0.66);
    h.rock(basalt, s * 0.43, 0.42, 0.49, 0.89, 0.36, 0.58, -0.32, s * 0.05, s * 0.51);
    h.rock(coal, s * 0.463, 0.225, 0.687, 0.65, 0.29, 0.32, 0, s * 0.68, s * 0.39);
    heat(h, () => {
      h.rock(amber, s * 0.492, 0.229, 0.744, 0.47, 0.169, 0.27, 0, s * 0.68, s * 0.39);
      h.rock(ivory, s * 0.49, 0.235, 0.79, 0.28, 0.128, 0.21, 0, s * 0.68, s * 0.39);
    });
    h.rock(slate, s * 0.64, 0.1, 0.21, 0.39, 0.51, 0.88, 0, -s * 0.37);
    h.beam(basalt, 0.26, [s * 0.64, 0.04, 0.28], [s * 1.02, -0.2, -0.35], 0.05, 5);
    h.rock(soot, s * 0.213, 0.16, 1.287, 0.21, 0.17, 0.25, -0.52);
    h.beam(copper, 0.085, [s * 0.07, 0.32, 1.15], [s * 0.27, 0.218, 1.38], 0.69, 5);
    for (let i = 0; i < 4; i++) {
      const x = (0.437 - i * 0.042) * s,
        z = 0.54 + i * 0.212;
      h.beam(ivory, 0.13, [x, -0.133, z], [x, -0.3 - (i === 2 ? 0.205 : 0), z - 0.056], 0.02, 5);
      jaw.beam(ivory, 0.093, [x, -0.05, z - 0.25], [x, 0.12, z - 0.18], 0.02, 5);
    }
  }
  jaw.rock(coal, 0, -0.13, 0.57, 0.95, 0.46, 1.42);
  heat(jaw, () => jaw.rock(fire, 0, 0.04, 0.57, 0.78, 0.19, 1.14));
  jaw.jewel(copper, 0, -0.3, 0.91, 0.43, 0.29, 0.73, 0.21);
  const skull = joint(h, 'head', 0, 0.73, 0.53);
  skull.add(joint(jaw, 'jaw', 0, -0.27, 0.2));
  return skull;
}
function talon(Sculpt, s, front) {
  const claw = new Sculpt();
  const knee = [s * 0.25, -0.43, front ? 0.14 : 0.41],
    heel = [s * 0.16, -0.92, front ? -0.19 : -0.08];
  claw.rock(basalt, 0, -0.09, 0, 0.73, 0.94, 0.7);
  claw.beam(coal, 0.49, [0, 0, 0], knee, 0.86, 7);
  claw.rock(slate, ...knee, 0.53, 0.51, 0.59);
  claw.beam(basalt, 0.41, knee, heel, 0.78, 6);
  claw.rock(coal, ...heel, 0.49, 0.43, 0.62);
  for (let i = -1; i <= 1; i++) {
    const x = s * 0.17 + 0.145 * i;
    const toe = [x, -1.07, 0.143 - Math.abs(i) * 0.04];
    claw.beam(red, 0.17, heel, toe, 0.82, 5);
    claw.beam(ivory, 0.14, toe, [x * 1.15, -1.33, 0.24], 0.02, 5);
  }
  return joint(claw, (front ? 'arm' : 'leg') + s, s * 0.64, -0.24, front ? 0.51 : -0.7);
}
function build(Sculpt, panel, tile) {
  const trunk = new Sculpt(),
    neck = new Sculpt();
  trunk.rock(coal, 0, 0, -0.17, 2, 1.77, 3.05);
  trunk.rock(basalt, 0, 0.2, 0.43, 2.05, 1.86, 1.8);
  for (let i = 0; i < 6; i++) {
    const z = 0.86 - i * 0.385,
      y = 0.88 - 0.082 * i;
    trunk.rock(i % 2 ? basalt : slate, 0, y, z, 1.09, 0.51, 0.95, -0.21);
    trunk.beam(coal, 0.32, [0, y + 0.03, z], [0, y + 0.68 - i * 0.056, z - 0.36], 0.021, 6);
    heat(trunk, () =>
      trunk.beam(fire, 0.13, [0, y + 0.22, z + 0.05], [0, y + 0.56 - i * 0.046, z - 0.18], 0.04),
    );
  }
  for (const s of sides)
    for (let i = 0; i < 5; i++) {
      const y = 0.61 - 0.065 * i,
        z = 0.71 - i * 0.41,
        x = 0.83 - 0.032 * i;
      trunk.rock(i % 2 ? basalt : coal, s * x, y - 0.16, z, 0.59, 0.6, 0.97, -0.13, s * -0.12);
      trunk.beam(basalt, 0.33, [s * x, y, z], [s * (x + 0.57), y + 0.44, z - 0.39], 0.03, 5);
      heat(trunk, () =>
        trunk.beam(
          fire,
          0.088,
          [s * (x + 0.2), y - 0.077, z + 0.14],
          [s * (x + 0.28), y + 0.25, z - 0.15],
          0.5,
        ),
      );
    }
  neck.beam(coal, 1.1, [0, 0, 0], [0, 0.74, 0.5], 0.89, 8);
  for (let i = 0; i < 4; i++) {
    neck.rock(i % 2 ? red : basalt, 0, i * 0.195, 0.315 + i * 0.135, 0.94, 0.44, 0.87, -0.1);
    heat(neck, () => neck.rock(fire, 0, i * 0.195, 0.351 + i * 0.135, 0.68, 0.224, 0.86, -0.1));
  }
  const body = joint(trunk, 'body', 0, 0, 0),
    throat = joint(neck, 'neck', 0, 0.36, 0.77);
  throat.add(crown(Sculpt));
  body.add(throat);
  for (const s of sides)
    body.add(wing(Sculpt, panel, tile, s), talon(Sculpt, s, true), talon(Sculpt, s, false));
  let parent = body;
  for (let i = 0; i < 4; i++) {
    const segment = new Sculpt(),
      w = 0.86 - i * 0.166;
    segment.beam(basalt, w, [0, 0, 0], [0, 0, -0.88], 0.78, 7);
    segment.rock(coal, 0, 0.03, -0.07, w * 1.13, w * 1.24, w);
    segment.beam(copper, w * 0.35, [0, w * 0.38, -0.07], [0, w * 0.92, -0.35], 0.02, 5);
    heat(segment, () => segment.beam(fire, w * 0.91, [0, 0, -0.4], [0, 0, -0.49], 0.98, 7));
    if (i === 3) {
      segment.jewel(coal, 0, 0, -0.92, 0.75, 0.43, 1.49);
      heat(segment, () => segment.jewel(amber, 0, 0.09, -0.92, 0.43, 0.39, 1.02));
    }
    const jointMesh = joint(segment, 'tail' + i, 0, i ? 0 : -0.18, i ? -0.79 : -1.12);
    parent.add(jointMesh);
    parent = jointMesh;
  }
  return body;
}
let prototype;
export function makeAshwing(Sculpt, panel, tile) {
  prototype ??= build(Sculpt, panel, tile);
  const root = new T.Group(),
    body = prototype.clone();
  root.add(body);
  const joint = {};
  body.traverse((part) => {
    joint[part.name] = part;
  });
  const embers = [];
  function flare(host, x, y, z, scale) {
    const spark = new T.Sprite(glow(0xff7d26));
    spark.position.set(x, y, z);
    host.add(spark);
    embers.push([spark, scale]);
  }
  flare(joint.jaw, 0, 0.26, 1.18, 0.68);
  flare(joint.tail3, 0, 0.28, -0.91, 1.36);
  for (const s of sides) {
    flare(joint['wing' + s], s * 1.65, 1.61, 0.87, 1.23);
    flare(joint.head, 0.5 * s, 0.24, 0.91, 0.74);
  }
  root.userData.tip = (out) => joint.jaw.localToWorld(out.set(0, 0.1, 1.11));
  root.userData.animate = (time, moving, age = Infinity, e = {}) => {
    const fallen = clamp((time - (e.deathTime ?? Infinity)) / 0.78);
    const dead = fallen * fallen * (3 - 2 * fallen);
    const phase = time * (moving ? 4 : 3);
    const hit = clamp(1 - (time - (e.hitTime ?? -100)) / 0.26);
    const prepare = clamp(age / 0.12) * clamp((0.24 - age) / 0.12);
    const bite = clamp((age - 0.12) / 0.11) * clamp((0.59 - age) / 0.36);
    const wind = e.tremor ? clamp((time - e.tremor.start) / (e.tremor.at - e.tremor.start)) : 0;
    const roar = sin(PI * wind);
    for (const [spark, scale] of embers) {
      const breath = spark.parent === joint.jaw;
      spark.scale.setScalar(
        scale * (1 + 0.14 * sin(phase * 4) + (breath ? 2.65 : 0.4) * roar) * (1 - dead),
      );
    }
    body.position.y = 2.01 + 0.153 * sin(phase - 0.89) + 0.29 * roar - 0.27 * bite - 1.57 * dead;
    body.position.z = 0.39 * bite - 0.15 * prepare - 0.07 * hit;
    body.rotation.set(
      (moving ? 0.13 : 0) + 0.037 * sin(phase) + 0.26 * bite - 0.15 * roar + dead * 0.16,
      0,
      0.08 * sin(time * 1.36) + dead * 0.72,
    );
    joint.neck.rotation.x = -0.49 * prepare + 0.54 * bite - 0.48 * roar - 0.14 * hit + 0.78 * dead;
    joint.head.rotation.set(
      0.19 + 0.084 * cos(phase * 0.5) - 0.18 * bite - 0.25 * roar,
      0.19 * sin(time * 1.4),
      0.055 * cos(time),
    );
    joint.jaw.rotation.x = 0.09 + 0.068 * sin(time * 3) + prepare * 0.51 + 0.41 * roar + 0.32 * dead;
    for (const s of sides) {
      joint['wing' + s].rotation.set(
        0.47 + 0.12 * sin(phase + 0.7) + 0.37 * dead,
        -s * (0.08 + 0.44 * dead),
        s * (0.25 * sin(phase) - 0.06 + 0.13 * roar - 0.45 * dead),
      );
      joint['arm' + s].rotation.x = -0.19 + 0.14 * sin(phase + s) - 0.37 * bite + dead;
      joint['leg' + s].rotation.x = 0.39 + 0.14 * cos(phase + s) + (moving ? 0.22 : 0) + 0.63 * dead;
    }
    for (let i = 0; i < 4; i++) {
      const tail = joint['tail' + i];
      tail.rotation.y = 0.13 + 0.18 * sin(time * 2.1 - i * 0.56);
      tail.rotation.x = (i ? 0.097 : -0.24) + 0.092 * cos(time * 2 - i * 0.45);
    }
  };
  return root;
}
