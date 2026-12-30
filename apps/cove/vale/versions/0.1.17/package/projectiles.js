import * as T from './three.js';

// The overlay can still render the complete shot without WebGL. With a mesh
// present, it only paints the wake, using the very same launch point.
const launches = new WeakMap();
export const projectileOrigin = (f) => launches.get(f);
const tau = 2 * Math.PI;
const silver = '#bbd6ed',
  iron = '#34425e',
  brass = '#ec9441';

function profile(f) {
  if (f.effect === 'volley' || f.effect === 'rain') return 'volley';
  if (f.effect === 'pike' || f.effect === 'harpoon') return f.effect;
  if (f.effect) return null;
  return ['arrow', 'stone', 'thorn', 'bolt', 'harpoon', 'spear'].includes(f.weapon) ? f.weapon : null;
}

// Bake all ferrules, edges and fins into a single flat-shaded mesh per design.
// The long axis is local +Z. The attachment point sits just behind the tip.
function forge(kind, tint) {
  const positions = [],
    colors = [];
  const color = new T.Color();
  const point = (z, r = 0, a = 0) => [Math.cos(a) * r, Math.sin(a) * r, z];
  function facet(a, b, c, paint, light = 1) {
    positions.push(...a, ...b, ...c);
    color.set(paint).multiplyScalar(light);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  }
  function turn(z, next, r, end, paint, sides = 7, light = 1) {
    for (let i = 0; i < sides; i++) {
      const a = (i * tau) / sides,
        b = ((i + 1) * tau) / sides;
      const p = point(z, r, a),
        q = point(z, r, b);
      const u = point(next, end, b),
        v = point(next, end, a);
      if (r) facet(p, q, v, paint, light);
      if (end) facet(q, u, v, paint, light);
    }
  }
  // A raised centre ridge gives each blade a lit bevel and a darker reverse.
  function fin(a, tail, shoulder, tip, width, edge, face) {
    const l = point(tail, 0, a),
      r = point(tip, 0, a),
      v = point(shoulder, width, a);
    for (const side of [-1, 1]) {
      const ridge = point((tail + tip) / 2, width * 0.26, a + side * 0.52);
      facet(l, v, ridge, face);
      facet(ridge, v, r, edge, 1.4);
      facet(l, ridge, r, face);
    }
  }
  if (kind === 'stone') {
    // Split the surface into uneven plates. The hot core is only visible
    // through the fissures, so the silhouette stays dark against the wake.
    const ico = new T.IcosahedronGeometry(1, 1);
    const vertices = ico.attributes.position;
    const basalt = ['#231922', '#39272a', '#674334', '#4e3028', '#35232a'];
    for (let i = 0; i < vertices.count; i += 3) {
      const corners = [i, i + 1, i + 2].map((index) => {
        const v = new T.Vector3().fromBufferAttribute(vertices, index);
        return v.multiplyScalar(0.174 + 0.019 * Math.sin(9 * v.x + 13 * v.y + 2 * v.z));
      });
      // Neighbouring triangles in the same octant form one unbroken plate.
      const center = new T.Vector3().add(corners[0]).add(corners[1]).add(corners[2]);
      const plate = new T.Vector3(Math.sign(center.x), Math.sign(center.y), Math.sign(center.z));
      plate.normalize().multiplyScalar(0.14);
      const tile = corners.map((v) => v.clone().lerp(plate, 0.105).toArray());
      facet(...corners.map((v) => v.multiplyScalar(0.87).toArray()), '#ff6719', 3.9);
      facet(...tile, basalt[i % basalt.length]);
    }
    ico.dispose();
  } else if (kind === 'bolt' || kind === 'thorn') {
    const thorn = kind === 'thorn';
    turn(-0.54, -0.08, 0, 0.119, thorn ? '#386923' : tint, 5);
    turn(-0.08, 0.22, 0.119, 0, tint, 5, 2.1);
    for (let i = 0; i < 3; i++) {
      const angle = (i * tau) / 3;
      fin(angle, -0.26, thorn ? -0.61 : -0.36, 0.13, 0.175, thorn ? tint : silver, tint);
    }
  } else {
    const barbed = kind === 'harpoon';
    const spear = kind === 'pike' || kind === 'spear';
    const long = barbed || spear || kind === 'volley';
    const tip = long ? 1.56 : 0.18,
      socket = long ? 0.38 : -0.08;
    const shaft = long ? 0.064 : 0.035,
      blade = long ? 0.165 : 0.074;
    turn(-0.87, socket, shaft * 0.85, shaft, barbed ? iron : '#bc7941');
    turn(-0.91, -0.82, 0, shaft * 1.3, brass);
    turn(socket - 0.14, socket - 0.07, shaft, shaft * 1.63, brass);
    turn(socket - 0.07, socket + 0.01, shaft * 1.63, shaft * 1.33, iron);
    turn(socket, tip, shaft * 1.55, 0, long ? iron : silver, 5);
    for (let i = 0; i < 3; i++) {
      const angle = (i * tau) / 3;
      fin(angle, socket - shaft, socket + shaft, tip, blade, silver, iron);
      if (barbed) {
        fin(angle, socket + 0.16, socket - 0.28, tip - 0.16, 0.34, silver, tint);
        fin(angle, socket - 0.1, socket - 0.34, socket + 0.27, 0.23, tint, iron);
      } else if (spear) {
        fin(angle, socket, socket + 0.35, tip - 0.12, 0.235, tint, brass);
      }
      fin(angle, -0.72, -0.95, long ? -0.35 : -0.57, long ? 0.195 : 0.11, tint, barbed ? iron : tint);
    }
    if (long) {
      turn(-0.34, -0.28, shaft * 1.2, shaft * 1.2, brass);
      turn(-0.28, socket - 0.12, shaft * 1.1, shaft * 1.1, tint, 6, 1.65);
    }
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  mesh.computeVertexNormals();
  return mesh;
}

export function makeProjectiles(scene) {
  const batches = new Map();
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    specular: 0x978969,
    shininess: 22,
  });
  const pose = new T.Object3D(),
    tip = new T.Vector3();
  const capacity = 32;
  function submit(kind, tint) {
    const key = kind + tint;
    let batch = batches.get(key);
    if (!batch) {
      batch = { geometry: forge(kind, tint), pool: [], count: 0 };
      batches.set(key, batch);
    }
    const index = Math.floor(batch.count++ / capacity);
    let group = batch.pool[index];
    if (!group) {
      group = new T.InstancedMesh(batch.geometry, material, capacity);
      group.count = 0;
      group.castShadow = true;
      group.frustumCulled = false;
      group.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(group);
      batch.pool.push(group);
    }
    pose.updateMatrix();
    group.setMatrixAt(group.count++, pose.matrix);
  }

  function update(events, time, models) {
    for (const batch of batches.values()) {
      batch.count = 0;
      for (const group of batch.pool) group.count = 0;
    }
    for (const f of events) {
      if (f.kind !== 'shot') continue;
      const t = (time - f.start) / f.duration;
      if (!(t >= 0 && t <= 1)) continue;
      const kind = profile(f);
      if (!kind) continue;
      let b = launches.get(f);
      if (!b) {
        const obj = models?.get(f.source?.id)?.obj;
        const weapon = obj?.visible && obj.userData.tip?.(tip);
        b = weapon ? weapon.clone() : new T.Vector3(f.x, f.unit === 'tower' ? 3.24 : 1.3, f.z);
        launches.set(f, b);
      }
      // Differentiate the same arc as the canvas wake. The missile pitches
      // down as it falls and can track a moving target even if its owner dies.
      const end = f.effect ? 0.12 : 0.92;
      const lift = kind === 'stone' ? 2.7 : f.effect || kind === 'bolt' ? 0.24 : 0.65;
      const dx = f.toX - b.x,
        dz = f.toZ - b.z;
      const dy = end - b.y + Math.PI * lift * Math.cos(Math.PI * t);
      const yaw = Math.atan2(dx, dz),
        pitch = -Math.atan2(dy, Math.hypot(dx, dz));
      const fan = kind === 'volley' ? 1 : 0;
      const roll = kind === 'bolt' ? tau * 1.28 : kind === 'harpoon' ? 0.28 : 2.3;
      for (let i = -fan; i <= fan; i++) {
        pose.position.set(b.x + t * dx, b.y * (1 - t) + end * t + Math.sin(Math.PI * t) * lift, b.z + t * dz);
        if (kind === 'stone') {
          pose.rotation.set(t * 5.4, yaw - 1.5 * t, t * 3.8, 'YXZ');
        } else {
          pose.rotation.set(pitch, yaw, 0, 'YXZ');
          if (i) {
            const spread = Math.min(1, Math.sin(Math.PI * t) * 2.6);
            pose.translateX(0.49 * spread * i);
            pose.translateZ(-0.35 * spread);
            pose.rotateY(0.1 * spread * i);
          }
          pose.rotateZ(roll * t);
        }
        submit(kind, kind === 'stone' ? '' : f.color || '#73baff');
      }
    }
    for (const batch of batches.values()) {
      for (const group of batch.pool) {
        group.visible = group.count > 0;
        if (group.visible) group.instanceMatrix.needsUpdate = true;
      }
    }
  }
  update.dispose = () => {
    for (const { geometry, pool } of batches.values()) {
      for (const group of pool) {
        scene.remove(group);
        group.dispose();
      }
      geometry.dispose();
    }
    batches.clear();
    material.dispose();
  };
  return update;
}
