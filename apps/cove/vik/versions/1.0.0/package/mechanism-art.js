import * as T from './three.js';
import { sanctums, connected } from './sanctums.js';
const { PI, sin, cos } = Math;
const ink = 0x182533,
  brass = 0xbc7231,
  edge = 0xffcb64,
  cream = 0xfff3bd;
const materials = new Map();
function paint(color, light = false) {
  const k = light ? -color : color;
  if (!materials.has(k))
    materials.set(
      k,
      light ? new T.MeshBasicMaterial({ color }) : new T.MeshLambertMaterial({ color, flatShading: true }),
    );
  return materials.get(k);
}
function add(parent, geo, color, x, y, z, light = false) {
  const obj = new T.Mesh(geo, paint(color, light));
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function disc(p, r, y, h, col) {
  const obj = add(p, new T.CylinderGeometry(r * 0.99, r, h, 36), col, 0, y, 0);
  obj.receiveShadow = true;
  return obj;
}
function ring(p, r, y, w, col, lit = false) {
  return add(p, new T.TorusGeometry(r, w, 6, 56).rotateX(PI / 2), col, 0, y, 0, lit);
}
function anchor(root, x, z, y = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  root.add(o);
  return o;
}
function tile(p, w, h, d, x, y, z, col, lit = false) {
  return add(p, new T.BoxGeometry(w, h, d), col, x, y, z, lit);
}
function bead(p, x, y, z, r, col) {
  return add(p, new T.OctahedronGeometry(r), col, x, y, z, true);
}
const aqua = 0x5cffff,
  empty = 0x162536;
function mill(root) {
  const nodes = [[-4, -4], ...sanctums.falls.stations, [4, -17.25]];
  const pipes = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const [x, z] = nodes[i],
      [tx, tz] = nodes[i + 1],
      length = Math.hypot(x - tx, z - tz);
    const rail = anchor(root, (x + tx) / 2, (z + tz) / 2);
    rail.rotation.y = Math.atan2(tx - x, tz - z);
    tile(rail, 0.91, 0.08, length, 0, 0.033, 0, ink);
    for (const side of [-1, 1]) tile(rail, 0.082, 0.093, length, 0.38 * side, 0.07, 0, brass);
    const water = tile(rail, 0.47, 0.05, length, 0, 0.083, 0, empty);
    const spark = tile(rail, 0.37, 0.02, 0.11, 0, 0.12, 0, cream, true);
    pipes.push({ length, spark, water });
  }
  const source = anchor(root, -4, -4);
  disc(source, 0.96, 0.04, 0.15, ink);
  ring(source, 0.87, 0.134, 0.059, edge);
  disc(source, 0.79, 0.12, 0.05, 0x20becf);
  const jets = [];
  for (let i = 0; i < 20; i++) jets.push(bead(source, 0, 0, 0, 0.072, i % 2 ? aqua : cream));
  const end = anchor(root, 4, -17.25);
  const wheel = anchor(end, 0, 0, 1.44);
  wheel.rotation.x = PI / 2;
  ring(wheel, 1.32, 0, 0.113, brass);
  ring(wheel, 1.2, -0.05, 0.042, edge);
  for (let i = 0; i < 10; i++) {
    const o = anchor(wheel, 0, 0);
    o.rotation.y = i * 0.2 * PI;
    tile(o, 0.094, 0.14, 1.25, 0, 0, 0.62, 0x703b22);
    tile(o, 0.44, 0.5, 0.14, 0, 0, 1.31, 0x8a5329);
  }
  disc(wheel, 0.34, 0, 0.41, brass);
  const hub = bead(wheel, 0, 0.28, 0, 0.29, cream);
  const taps = sanctums.falls.stations.map(([x, z]) => {
    const base = anchor(root, x, z);
    disc(base, 1.56, 0.082, 0.16, ink);
    disc(base, 1.43, 0.16, 0.09, brass);
    disc(base, 1.32, 0.2, 0.06, 0x284452);
    ring(base, 1.49, 0.17, 0.048, edge);
    const rot = anchor(base, 0, 0);
    const arms = [];
    for (let i = 0; i < 2; i++) {
      const o = anchor(rot, 0, 0);
      o.rotation.y = -PI * 0.5 * i;
      tile(o, 0.78, 0.053, 1.62, 0, 0.246, -0.66, ink);
      for (const s of [-1, 1]) tile(o, 0.096, 0.112, 1.28, s * 0.38, 0.288, -0.88, edge);
      arms.push(tile(o, 0.55, 0.052, 1.76, 0, 0.28, -0.7, empty));
    }
    const light = ring(base, 1.55, 0.189, 0.034, edge, true);
    for (let i = 0; i < 8; i++)
      bead(base, 1.42 * sin((PI * i) / 4), 0.225, 1.42 * cos((PI * i) / 4), 0.064, cream);
    return { rot, arms, light };
  });
  return (p, t) => {
    const n = connected(p.vault.state);
    for (const [i, { length, water, spark }] of pipes.entries()) {
      spark.visible = i <= n;
      water.material = paint(i <= n ? 0x3fc5d6 : empty, i <= n);
      spark.position.z = (((t * 0.8) % 1) - 0.5) * length;
    }
    for (const [i, q] of taps.entries()) {
      const end = -p.vault.state[i] * PI * 0.5;
      const angle = end - q.rot.rotation.y;
      q.rot.rotation.y += Math.atan2(sin(angle), cos(angle)) * 0.27;
      for (const s of q.arms) s.material = paint(i < n ? aqua : 0x607686, i < n);
      q.light.material = paint(i < n ? aqua : i === n ? cream : brass, true);
      q.light.visible = i !== n || sin(t * 4) > 0.05;
    }
    for (let i = 0; i < jets.length; i++) {
      const f = (i * 0.27 + t * 0.89) % 1;
      jets[i].position.set(sin(i * 5) * 0.78 * f, 0.2 + 3.9 * f * (1 - f), cos(i * 5) * 0.78 * f);
    }
    hub.material = paint(p.vault.solved ? aqua : edge, true);
    if (p.vault.solved) wheel.rotation.y = t * 1.42;
  };
}
function clock(root) {
  const dial = anchor(root, 0, -18.1, 3.42);
  dial.rotation.x = PI * 0.5;
  disc(dial, 3.08, 0, 0.26, ink);
  const parts = [];
  const lamps = [];
  for (let i = 0; i < 3; i++) {
    const r = 1 + i * 0.94;
    const rot = anchor(dial, 0, 0, 0.16);
    const band = add(
      rot,
      new T.RingGeometry(r - 0.41, r + 0.46, 64).rotateX(-PI / 2),
      i % 2 ? 0x1a485f : 0x20325d,
      0,
      0.008,
      0,
      true,
    );
    ring(rot, r + 0.46, 0.08, 0.068, edge);
    ring(rot, r - 0.36, 0.06, 0.04, brass);
    for (let k = 0; k < 16; k++) {
      const a = (k * PI) / 8;
      bead(rot, r * sin(a), 0.07, r * cos(a), k % 4 === 0 ? 0.127 : 0.05, k % 4 === 0 ? edge : 0x8da9c5);
    }
    const moon = add(rot, new T.SphereGeometry(0.337, 20, 12), cream, 0, 0.16, -r, true);
    moon.scale.y = 0.5;
    ring(anchor(rot, 0, -r), 0.38, 0.15, 0.028, edge, true);
    parts.push({ rot, band, moon });
    const [x, z] = sanctums.lake.stations[i];
    const stand = anchor(root, x, z);
    disc(stand, 0.99, 0.061, 0.115, 0x172344);
    ring(stand, 0.96, 0.132, 0.037, brass);
    disc(stand, 0.74, 0.18, 0.12, 0x52799b);
    disc(stand, 0.56, 0.48, 0.6, 0x273967);
    disc(stand, 0.63, 0.795, 0.11, brass);
    disc(stand, 0.69, 0.88, 0.11, ink);
    for (let j = 0; j <= i; j++) ring(stand, 0.64 - 0.13 * j, 0.967, 0.034, edge, true);
    const pearl = add(stand, new T.SphereGeometry(0.215, 18, 12), cream, 0, 1.16, 0, true);
    const badge = anchor(stand, 0, 0.61, 0.55);
    for (let j = 0; j <= i; j++) tile(badge, 0.083, 0.37, 0.07, 0.19 * (j - i / 2), 0, 0, cream, true);
    lamps.push(pearl);
  }
  const pin = bead(dial, 0, 0.32, -3.18, 0.22, cream);
  pin.scale.z = 1.86;
  for (const s of [-1, 1])
    tile(dial, 0.08, 0.12, 0.79, 0.29 * s, 0.21, -3.23, edge, true).rotation.y = -s * 0.84;
  bead(dial, 0, 0.25, 0, 0.53, 0x77faff);
  return (p, t) => {
    dial.visible = !p.vault.solved || p.time - p.gateTime < 0.68;
    dial.position.y = 3.42 + (p.vault.solved ? Math.min(1, (p.time - p.gateTime) / 0.68) * 7 : 0);
    for (const [i, { rot, moon, band }] of parts.entries()) {
      const n = p.vault.state[i];
      const a = (-n * PI) / 2 - rot.rotation.y;
      rot.rotation.y += Math.atan2(sin(a), cos(a)) * 0.28;
      lamps[i].position.y = 1.26 + 0.06 * sin(t * 2 + i);
      lamps[i].material = moon.material = paint(n ? cream : aqua, true);
      band.material = paint(n ? (i % 2 ? 0x1a485f : 0x20325d) : 0x136374, true);
    }
  };
}
function walk(root) {
  const leaf = new T.SphereGeometry(1, 10, 6),
    dots = [];
  const pods = sanctums.wood.stations.map(([x, z], i) => {
    const base = anchor(root, x, z);
    disc(base, 1.42, 0.041, 0.14, 0x442d2a);
    disc(base, 1.34, 0.107, 0.064, 0x314a39);
    ring(base, 1.25, 0.156, 0.041, brass);
    const edge = ring(base, 1.34, 0.152, 0.045, cream, true);
    const emblem = anchor(base, 0, 0, 0.215);
    const count = i === 8 ? 8 : i === 0 ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const axis = anchor(emblem, 0, 0);
      axis.rotation.y = i === 8 ? j * 0.25 * PI : i === 0 ? (j === 0 ? -0.86 : 0.86) : -0.67;
      const petal = add(
        axis,
        leaf,
        i === 8 ? 0xffad63 : i === 0 ? 0xe3fb80 : 0x79b883,
        0,
        0,
        i === 8 ? -0.49 : i === 0 ? -0.4 : 0,
        true,
      );
      petal.scale.set(i === 8 ? 0.205 : 0.33, 0.073, i === 8 ? 0.42 : i === 0 ? 0.52 : 0.78);
      tile(axis, 0.034, 0.024, i === 8 ? 0.54 : 1.23, 0, 0.074, i === 8 ? -0.4 : 0, cream, true);
    }
    if (i === 8) bead(base, 0, 0.37, 0, 0.32, cream);
    const orb = bead(base, 0, 0.9, 0, 0.15, 0xffea8a);
    dots.push(orb);
    return { edge, emblem, orb };
  });
  const lines = Array.from({ length: 8 }, () => tile(root, 0.19, 0.03, 3.2, 0, 0.17, 0, 0xffd364, true));
  return (p, t) => {
    const path = p.vault.state;
    for (const [i, o] of pods.entries()) {
      const lit = path.includes(i),
        start = i === 0 && !path.length;
      o.edge.material = paint(lit ? 0xffd262 : start ? 0xcaff74 : 0x779668, true);
      o.emblem.position.y = lit ? 0.34 : 0.225;
      o.orb.visible = lit || start || i === 8;
      o.orb.position.y = 0.95 + 0.26 * sin(t * 3 + i);
      o.orb.scale.y = 1.55;
      o.orb.rotation.y = t;
    }
    for (const [k, l] of lines.entries()) {
      l.visible = k + 1 < path.length;
      if (!l.visible) continue;
      const [x, z] = sanctums.wood.stations[path[k]],
        [u, v] = sanctums.wood.stations[path[k + 1]];
      l.position.set((x + u) / 2, 0.181, (z + v) / 2);
      l.rotation.y = Math.atan2(u - x, v - z);
    }
  };
}
export function mechanismArt(scene, id) {
  const root = new T.Group();
  scene.add(root);
  const draw = { falls: mill, lake: clock, wood: walk }[id](root);
  return (p, t) => {
    root.visible = p.z > -27;
    if (root.visible) draw(p, t);
  };
}
