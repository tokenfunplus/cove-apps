import * as T from './three.js';
import { clamp, randomStream } from './valley.js';

// Leave short broken arcs in world space at the oar tips and bow. One
// dynamic ribbon buffer handles both their expansion and the fading wake.
export function wake(scene) {
  const count = 46,
    segments = 24,
    capacity = count * (segments + 1) * 2;
  const positions = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage);
  const colors = new T.BufferAttribute(new Float32Array(capacity * 4), 4).setUsage(T.DynamicDrawUsage);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', positions);
  mesh.setAttribute('color', colors);
  const pool = Array.from({ length: count }, () => ({ age: 10, life: 0 }));
  const index = [];
  for (let i = 0; i < count; i++)
    for (let k = 0; k < segments; k++) {
      const a = (i * (segments + 1) + k) * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  mesh.setIndex(index);
  const foam = new T.Mesh(
    mesh,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexColors: true,
    }),
  );
  foam.frustumCulled = false;
  foam.renderOrder = 3;
  scene.add(foam);
  const rand = randomStream(510);
  let active = 0,
    wet = false,
    delay = 0,
    space = 0;
  function ripple(boat, x, z, side, force) {
    const { sin, cos } = Math;
    const c = cos(boat.yaw),
      s = sin(boat.yaw);
    Object.assign(pool[active], {
      x: boat.x + x * c - z * s,
      z: boat.z + x * s + z * c,
      age: 0,
      life: side ? 2.05 : 1.55,
      force,
      side,
      angle: side ? boat.yaw + side * 1.72 : rand() * 6.28,
    });
    active = (active + 1) % count;
  }
  return (boat, pose, dt) => {
    if (boat.time < dt * 1.01) for (const wave of pool) wave.age = 10;
    delay -= dt;
    if ((pose.contact && delay <= 0) || wet !== pose.contact) {
      for (const v of [pose.bladeL, pose.bladeR]) ripple(boat, v.x, v.z, 0, boat.power);
      delay = 0.156;
    }
    wet = boat.wet = pose.contact;
    space += Math.abs(boat.speed) * dt;
    if (space > 0.62) {
      for (const side of [-1, 1]) ripple(boat, 0.48 * side, -0.22, side, clamp(Math.abs(boat.speed) / 4));
      space = 0;
    }
    let i = 0;
    for (const w of pool) {
      w.age += dt;
      if (w.age >= w.life) continue;
      const u = w.age / w.life;
      const radius = w.side ? 0.21 + u * 2.18 : 0.085 + 0.97 * u;
      const width = (w.side ? 0.12 : 0.065) * (1 - 0.62 * u);
      const strength = w.force * (1 - u) ** 1.6;
      for (let j = 0; j <= segments; j++) {
        const t = j / segments,
          a = w.angle + (t - 0.5) * (w.side ? 1.42 : 5.83);
        const opacity = strength * (0.52 + 0.39 * Math.sin(23 * t + w.x + u * 4)) * Math.sin(Math.PI * t);
        const x = Math.sin(a),
          z = -Math.cos(a);
        const r = radius + 0.034 * Math.sin(7 * a + u * 5);
        for (let k = 0; k < 2; k++) {
          positions.setXYZ(i, w.x + x * (r + k * width), 0.014, w.z + z * (r + k * width));
          colors.setXYZW(i++, 0.73, 1, 1, opacity);
        }
      }
    }
    foam.visible = i > 0;
    mesh.setDrawRange(0, (i / (2 * (segments + 1))) * 6 * segments);
    positions.needsUpdate = colors.needsUpdate = foam.visible;
  };
}
