import { downdraft } from './downdraft.js';
import { skard, furnace } from './skard.js';
import * as T from './three.js';
import { model, painter, joint } from './fauna-art.js';
import { finds, den, range, inHabitat } from './wildlife.js';
import { fixtures } from './arsenal.js';
const { sin, cos, PI, max } = Math;
const gold = 0xe7aa52,
  silver = 0xd8f6ea,
  iron = 0x46516a,
  wood = 0x763e27,
  blue = 0x0b676b;
export function tool(id, parent) {
  const g = joint(parent),
    b = painter(g);
  if (id === 'bow') {
    for (const s of [-1, 1]) {
      const points = [
        [0, 0, 0],
        [0, s * 0.28, -0.09],
        [0, s * 0.58, 0.045],
        [0, s * 0.74, 0.27],
        [0, s * 0.83, 0.23],
      ];
      points
        .slice(1)
        .forEach((v, i) => b.rod(points[i], v, 0.046 - i * 0.007, 0.04 - i * 0.007, i % 2 ? gold : wood));
      b.rod(points[4], [0, 0, 0.265], 0.006, 0.006, silver);
    }
  } else if (id === 'axe') {
    b.rod([0, -0.33, 0], [0, 0.8, 0], 0.037, 0.032, wood);
    b.rod([0, 0.64, 0], [0, 0.83, 0], 0.072, 0.07, gold);
    for (const s of [-1, 1]) {
      b.face([0, 0.79, 0], [0, 0.65, 0], [0.33 * s, 0.5, 0], iron);
      b.face([0, 0.79, 0], [0.33 * s, 0.5, 0], [0.33 * s, 0.89, 0], iron);
      b.rod([0.33 * s, 0.89, 0], [0.33 * s, 0.5, 0], 0.025, 0.04, silver);
    }
  } else if (id === 'spear') {
    b.rod([0, -0.81, 0], [0, 1.38, 0], 0.031, 0.023, wood);
    b.rod([0, 1.22, 0], [0, 1.41, 0], 0.05, 0.06, gold);
    b.rod([0, 1.41, 0], [0, 1.87, 0], 0.083, 0.001, silver, 5);
    b.face([0, 1.39, 0], [0.24, 0.9, 0.1], [0, 1.15, 0], 0xba3729);
  } else if (id === 'scale') {
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3;
      b.rod([0, 0, 0], [sin(a) * 0.41, cos(a) * 0.5, 0], 0.15, 0, gold);
    }
    b.oval(0, 0, 0, 0.19, 0.27, 0.13, 0xfa4c14);
  } else {
    b.rod([0, -0.39, 0], [0, 0.29, 0], 0.013, 0.016, wood);
    b.rod([0, 0.29, 0], [0, 0.48, 0], 0.059, 0, silver, 5);
    b.rod([0, -0.4, 0], [0, -0.21, 0], 0.05, 0.012, gold, 4);
  }
  for (let i = 0; i < 6; i++)
    if (id !== 'scale' && id !== 'arrow')
      b.rod([0, i * 0.043 - 0.14, 0], [0, i * 0.043 - 0.104, 0], 0.051, 0.051, i % 2 ? blue : gold);
  b.end();
  return g;
}
function props(f, scene, h) {
  const g = joint(scene, f.x, f.y ?? h(f.x, f.z), f.z),
    b = painter(g);
  if (f.id === 'bell') {
    for (const s of [-1, 1]) b.rod([s * 1.24, -0.7, 0], [s * 1.24, 3.5, 0], 0.17, 0.15, wood);
    b.rod([-1.8, 3.5, 0], [1.8, 3.5, 0], 0.2, 0.22, wood);
    b.rod([0, 2.7, 0], [0, 3.5, 0], 0.08, 0.08, gold);
    b.rod([0, 1.51, 0], [0, 2.84, 0], 0.81, 0.35, gold, 14);
    b.rod([0, 1.51, 0], [0, 1.63, 0], 0.9, 0.84, blue, 14);
    b.oval(0, 1.36, 0, 0.21, 0.27, 0.21, gold);
  } else if (f.id === 'wood') {
    for (let i = -1; i <= 1; i++)
      b.rod([i * 0.32, -0.2, 0], [i * 0.32, 0.81 + 0.26 * cos(i), 0], 0.32, 0.24, wood);
  } else if (f.id === 'rope') {
    b.rod([-0.4, -0.4, 0], [-0.4, 2.33, 0], 0.12, 0.1, wood);
    b.rod([-0.65, 2.32, 0], [0.47, 2.32, 0], 0.1, 0.06, wood);
    b.rod([0, 0.8, 0], [0, 2.32, 0], 0.042, 0.042, gold);
    for (let i = 0; i < 5; i++) b.oval(0, 0.78 + 0.085 * i, 0, 0.38, 0.082, 0.29, gold);
  } else if (f.id === 'fish') {
    b.oval(0, 0.04, 0, 0.61, 0.16, 0.19, blue);
    b.rod([0.32, 0.04, 0], [0.68, 0.24, 0.03], 0.05, 0.13, 0xe28743);
  } else {
    b.rod([0, -0.6, 0], [0, 0.62, 0], 0.56, 0.38, iron);
    b.rod([0, 0.61, 0], [0, 0.71, 0], 0.42, 0.44, gold);
    const item = tool(f.id, g);
    item.position.y = f.id === 'scale' ? 1.62 : 1.65;
  }
  b.end();
  return g;
}
function ring(color) {
  const m = new T.Mesh(
    new T.RingGeometry(0.92, 1, 48),
    new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.8,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  m.rotation.x = -PI / 2;
  return m;
}
export function wildScene(scene, h) {
  const creatures = [],
    bolts = [];
  let cave;
  const items = [...finds, ...fixtures].map((f) => ({ f }));
  const breathe = furnace(scene),
    gust = downdraft(scene, h);
  const signs = Array.from({ length: 3 }, () => {
    const g = joint(scene),
      b = painter(g);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      b.rod([0, 0, 0], [0.55 * sin(a), 0.55 * cos(a), 0], 0.17, 0.08, i % 2 ? gold : blue);
    }
    b.end();
    return g;
  });
  let animals = [];
  function create(a, i) {
    const m = model(a.id, scene);
    m.mark = ring(0xff673b);
    scene.add(m.mark);
    m.root.visible = m.mark.visible = false;
    creatures[i] = m;
    return m;
  }
  function draw(p, t) {
    const w = p.wild;
    animals = w.animals;
    if (!cave && range(p, den) < 190) cave = skard(scene, h);
    if (cave) {
      cave.visible = range(p, den) < 280;
      w.cliff = cave.visible ? cave.userData.obstructed : null;
      if (cave.visible) cave.userData.tick(t);
    }
    for (const o of items) {
      const f = o.f;
      const show =
        range(p, f) < 72 &&
        !(f.id === 'bell'
          ? w.seals.includes(f.n) || p.combat.cleared
          : w.gear.includes(f.id) || w[f.id] === true);
      if (!show) {
        if (o.g) o.g.visible = false;
        continue;
      }
      if (!o.g) o.g = props(f, scene, h);
      o.g.visible = true;
      if (finds.includes(f)) {
        const art = o.g.children[0];
        art.rotation.y = t * 1.16;
        art.position.y = 1.58 + 0.13 * sin(t * 2.5);
      }
      if (f.id === 'fish') o.g.position.y = 0.04 + 0.1 * cos(t * 3);
    }
    w.animals.forEach((a, i) => {
      let m = creatures[i];
      if (!a.visible) {
        if (m) {
          m.root.visible = false;
          m.mark.visible = false;
        }
        return;
      }
      if (!m) m = create(a, i);
      m.root.visible = true;
      m.root.position.set(a.x, a.y, a.z);
      m.root.rotation.set(0, -a.yaw, 0);
      m.animate(a, t, h);
      if (a.blink > 0) m.root.rotation.z += sin(a.blink * 30) * 0.082;
      m.mark.visible = !!a.aim || a.casting > 0;
      if (m.mark.visible) {
        const target = a.aim || p;
        m.mark.position.set(target.x, h(target.x, target.z) + 0.17, target.z);
        m.mark.scale.setScalar(a.aim ? 1.84 : 2.4);
      }
    });
    breathe(w.drake, t);
    gust(w.drake, t);
    for (let i = 0; i < max(w.bolts.length, bolts.length); i++) {
      const b = w.bolts[i];
      let g = bolts[i];
      if (!b) {
        g.visible = false;
        continue;
      }
      if (!g) {
        g = bolts[i] = joint(scene);
        tool('arrow', g);
        tool('spear', g);
        const orb = new T.Mesh(new T.SphereGeometry(0.26), new T.MeshBasicMaterial({ color: 0xff712c }));
        g.add(orb);
      }
      g.visible = true;
      g.position.set(b.x, b.y, b.z);
      g.children.forEach((o, j) => (o.visible = j === (b.hostile ? 2 : b.kind === 'spear' ? 1 : 0)));
      g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(b.vx, b.vy, b.vz).normalize());
    }
    signs.forEach((g, i) => {
      const a = p.combat.enemies[i];
      g.visible = a.hp > 0 && (a.guarding || a.cast > 0) && p.combat.active;
      if (g.visible) {
        g.position.set(a.x + sin(a.yaw), a.y + (a.cast > 0 ? 2 : 1), a.z - cos(a.yaw));
        g.rotation.y = -a.yaw;
        g.scale.setScalar(a.cast > 0 ? 0.44 + 0.21 * sin(t * 16) : 1.15);
      }
    });
  }
  draw.prepare = function* (x, z, gpu) {
    const point = { x, z };
    for (const [i, a] of animals.entries()) {
      if (creatures[i] || !a.hp || !inHabitat(point, a, 12)) continue;
      const { root } = create(a, i);
      yield;
      gpu.compile(root);
      root.traverse((m) => { if (m.isMesh) gpu.upload(m.geometry); });
      yield;
    }
  };
  return draw;
}
