import * as T from './three.js';
import { sealed, aligned, nextStone } from './seals.js';
import { createStone } from './rune-stone.js';

const { PI, cos, sin, max, min } = Math;
const emblems = new Map();
const current = new T.Vector3(),
  up = new T.Vector3(0, 1, 0);
const tube = new T.CylinderGeometry(1, 1, 1, 8, 1, true);
const octa = new T.OctahedronGeometry(1);

// The floating wax seal always faces the player. Its central mark and
// silhouette distinguish a ward from a lock, even in the dark.
function sealTexture(guard) {
  if (emblems.has(guard)) return emblems.get(guard);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d');
  c.translate(128, 128);
  c.lineJoin = c.lineCap = 'round';
  const glow = c.createRadialGradient(0, 0, 42, 0, 0, 126);
  const color = guard ? '#ff6948' : '#1be7e7';
  glow.addColorStop(0, color + 'df');
  glow.addColorStop(1, color + '00');
  c.fillStyle = glow;
  c.fillRect(-128, -128, 256, 256);
  const shape = (d, fill, stroke, width = 4) => {
    const path = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(path);
    }
  };
  shape(
    'M0 -95 23 -63 62 -48 65 -19 92 0 65 19 62 48 23 63 0 95 -23 63 -62 48 -65 19 -92 0 -65 -19 -62 -48 -23 -63Z',
    guard ? '#773027' : '#103c52',
    '#ffe295',
    5,
  );
  for (let j = 0; j < 4; j++) {
    shape('M0 -112 6 -102 0 -93 -6 -102Z', '#fff7b9');
    shape('M0 -84 6 -73 0 -66 -6 -73Z', color);
    c.rotate(PI / 2);
  }
  c.beginPath();
  c.arc(0, 0, 56, 0, 2 * PI);
  c.lineWidth = 3;
  c.strokeStyle = color;
  c.stroke();
  if (guard) {
    for (let j = 0; j < 2; j++) {
      c.scale(-1, 1);
      shape(
        'M-34 39 -40 33 -23 16 -30 9 -25 4 -18 11 23 -34 38 -38 34 -23 -11 18 -4 25 -9 30 -16 23Z',
        '#fff6ca',
        '#61182b',
        3,
      );
    }
  } else {
    shape('M-20 -4V-19A20 20 0 0 1 20 -19V-4', null, '#ffedb1', 10);
    shape('M-30 -8H30V27L0 39 -30 27Z', '#fff0bb');
    shape('M0 0 9 10 4 15 5 24H-5L-4 15 -9 10Z', '#17475d');
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  emblems.set(guard, tex);
  return tex;
}

function strand(root, from, to) {
  const group = new T.Group();
  const beam = new T.Mesh(
    tube,
    new T.MeshBasicMaterial({ color: 0xb9fff1, transparent: true, depthWrite: false }),
  );
  const halo = new T.Mesh(
    tube,
    new T.MeshBasicMaterial({
      color: 0x16e4dc,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  beam.scale.set(0.013, 1, 0.013);
  halo.scale.set(0.049, 1, 0.049);
  group.add(beam, halo);
  const spark = new T.Mesh(octa, new T.MeshBasicMaterial({ color: 0xf1fff5 }));
  root.add(group, spark);
  const ray = current.subVectors(to, from);
  group.quaternion.setFromUnitVectors(up, ray.normalize());
  const length = from.distanceTo(to);
  return (t, progress, brightness) => {
    group.visible = spark.visible = progress > 0 && brightness > 0.01;
    if (!group.visible) return;
    group.scale.y = length * progress;
    group.position.lerpVectors(from, to, progress * 0.5);
    beam.material.opacity = brightness * 0.87;
    halo.material.opacity = brightness * 0.18;
    spark.position.lerpVectors(from, to, progress * t);
    spark.scale.setScalar(0.067 * brightness * sin(t * PI));
  };
}

function pillar(root, box, s, height, target) {
  const model = createStone(box.puzzle, s.i);
  const center = new T.Vector3(s.x, height(s.x, s.z) - 0.06, s.z);
  model.root.position.copy(center);
  model.root.rotation.y = s.yaw;
  root.add(model.root);
  center.y += box.puzzle === 'turn' ? 1.49 : 1.7;
  const beam = strand(root, center, target);
  const hint = new T.Mesh(octa, new T.MeshBasicMaterial({ color: 0xffed78 }));
  root.add(hint);
  let amount;
  return (p, dt, time, solved, pulse, age, help) => {
    const hit = pulse?.i === s.i || (box.puzzle === 'turn' && pulse?.i >= 0 && (pulse.i + 1) % 3 === s.i);
    const good = aligned(p, box, s.i);
    const flash =
      hit && pulse.effect !== 'read' ? max(0, 1 - age * 1.7) * (pulse.effect === 'miss' ? -1 : 1) : 0;
    model.update(p.puzzles[box.id][s.i], dt, time, solved, flash);
    const connected = good && (!hit || box.puzzle !== 'turn' || age > 0.29);
    amount = amount === undefined ? Number(connected) : max(0, min(1, amount + (connected ? 4 : -8) * dt));
    const brightness = solved
      ? pulse?.effect === 'unlock'
        ? max(0, min(1, 2 - age))
        : 0
      : 0.87 + 0.11 * sin(time * 5 + s.i);
    beam((time * 0.77 + s.i / 3) % 1, amount, brightness);
    hint.visible = help === s.i;
    if (hint.visible) {
      hint.position.lerpVectors(target, center, min(1, age * 0.8));
      hint.position.y += 0.59 + 0.13 * sin(time * 5) + sin(min(1, age * 0.8) * PI);
      hint.rotation.y = time * 3;
      hint.scale.set(0.12, 0.23, 0.12);
    }
  };
}

export function createSeal(scene, box, height) {
  const root = new T.Group();
  scene.add(root);
  const guard = !!box.guard;
  const center = new T.Vector3(box.x, height(box.x, box.z) + 1.53, box.z);
  const seal = new T.Sprite(
    new T.SpriteMaterial({ map: sealTexture(guard), depthWrite: false, transparent: true }),
  );
  root.add(seal);
  const group = new T.Group();
  group.position.copy(center);
  root.add(group);
  const glyphs = new T.InstancedMesh(
    octa,
    new T.MeshBasicMaterial({ color: guard ? 0xff6e44 : 0x60ffe6, transparent: true, depthWrite: false }),
    18,
  );
  glyphs.frustumCulled = false;
  group.add(glyphs);
  const motion = new T.Object3D();
  const stones = box.stones?.map((s) => pillar(root, box, s, height, center)) || [];
  let locked,
    burst = 0;
  function update(p, dt, time, d) {
    root.visible = true;
    const now = sealed(p, box);
    if (now) burst = 0;
    else if (locked) burst = 1;
    locked = now;
    burst = max(0, burst - dt * 1.13);
    seal.visible = group.visible = d < 42 && (locked || burst > 0);
    if (seal.visible) {
      const t = locked ? 0 : 1 - burst;
      const alpha = (1 - T.MathUtils.smoothstep(d, 22, 42)) * (1 - t);
      seal.material.opacity = alpha;
      seal.scale.setScalar(0.94 + t * 0.85);
      seal.position.copy(center);
      seal.position.y += 0.055 * sin(2.6 * time) + t * 0.5;
      glyphs.material.opacity = alpha * 0.95;
      for (let i = 0; i < glyphs.count; i++) {
        const a = (i * PI) / 9 + time * 0.6,
          r = 1.02 + 0.12 * cos(2 * a) + t * (1.4 + sin(i * 134) * 0.6);
        motion.position.set(
          r * sin(a),
          -0.97 + 0.19 * sin(a * 2 + time * 1.7) + t * (2 + cos(i * 65)),
          r * cos(a),
        );
        const size = i % 3 ? 0.026 : 0.06;
        motion.scale.set(size, 1.82 * size, size);
        motion.rotation.set(0.25 * sin(a), time, 0);
        motion.updateMatrix();
        glyphs.setMatrixAt(i, motion.matrix);
      }
      glyphs.instanceMatrix.needsUpdate = true;
    }
    const pulse = p.runePulse?.id === box.id ? p.runePulse : null;
    const age = pulse ? p.time - pulse.time : Infinity;
    const help =
      box.puzzle === 'turn' && p.runeTurns >= 8 && pulse?.effect === 'read' && age < 12
        ? nextStone(p.puzzles[box.id])
        : -1;
    for (const show of stones) show(p, dt, time, !locked, pulse, age, help);
  }
  return { root, update };
}
