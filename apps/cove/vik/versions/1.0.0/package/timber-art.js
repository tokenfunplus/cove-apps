import * as T from './three.js';
import { timberLimit } from './timber.js';
import { birch, fir, leafMaterial, treeDepth } from './trees.js';
import { cel } from './cel.js';
import { randomStream } from './valley.js';

const { sin, cos, PI, min, max } = Math;

// Construct bark and concentric growth rings as a single tapered mesh. The
// stem runs from local y=0 to 1, so its rotation pivots at the axe cut.
function timberShape(stump) {
  const xyz = [],
    colors = [];
  const rand = randomStream(stump ? 127 : 181);
  const sides = 16;
  const rings = Array.from({ length: sides }, () => 0.964 + rand() * 0.066);
  const pigment = new T.Color();
  function point(i, t, r = 1) {
    const a = (i * PI * 2) / sides + t * 0.07;
    const width = r * rings[i % sides] * (stump ? 1.42 - 0.42 * t : 1 - 0.31 * t);
    return [sin(a) * width, t, cos(a) * width];
  }
  function quad(a, b, c, d, color, gain = 1) {
    xyz.push(...a, ...b, ...c, ...a, ...c, ...d);
    pigment.setHex(color).multiplyScalar(gain);
    for (let k = 0; k < 6; k++) colors.push(pigment.r, pigment.g, pigment.b);
  }
  for (let i = 0; i < sides; i++) {
    const light = 0.7 + rand() * 0.56;
    const k = i + 1;
    const bands = stump ? 2 : 9;
    for (let j = 0; j < bands; j++) {
      const a = j / bands,
        b = (j + 1) / bands;
      quad(point(i, a), point(k, a), point(k, b), point(i, b), 0x965737, light * (0.77 + rand() * 0.32));
      // Flakes reveal a strip of lighter wood near the fractured ends.
      const tint = j === bands - 1 || (j === 0 && !stump) ? 0xdf9c54 : rand() > 0.5 ? 0x6e3b29 : 0xc68045;
      const end = j === bands - 1 ? b : a + (rand() * 0.4) / bands;
      const start = j === bands - 1 ? b - (rand() * 0.29 + 0.14) / bands : end + (rand() * 0.51) / bands;
      quad(
        point(i, end, 1.013),
        point(k, end, 1.013),
        point(k, start, 1.012),
        point(i, end, 1.013),
        tint,
        light,
      );
    }
    for (const end of [0, 1]) {
      let outer = 1;
      for (const [inner, tint] of [
        [0.87, 0x6f3b25],
        [0.79, 0xffdc8f],
        [0.54, 0xf4b968],
        [0.48, 0xd18442],
        [0.24, 0xfbc57a],
        [0.18, 0xdc8d49],
        [0, 0xf4b165],
      ]) {
        const face = [point(i, end, outer), point(k, end, outer), point(k, end, inner), point(i, end, inner)];
        if (!end) face.reverse();
        quad(...face, tint);
        outer = inner;
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function timberScene(scene, colliders, shared) {
  const timber = colliders.timber;
  const refs = new Map();
  // A root can have separate trunk, leaf and distant meshes. Hide those
  // original instances and release them again on a save rollback.
  const id = (x, z) => x + ',' + z;
  shared.woods = {
    timber,
    bind(mesh, index, x, z) {
      const key = id(x, z);
      if (!refs.has(key)) refs.set(key, []);
      const offset = 16 * index + 13;
      refs.get(key).push({ matrix: mesh.instanceMatrix, offset, y: mesh.instanceMatrix.array[offset] });
    },
  };
  function hide(key, hidden) {
    for (const { matrix, offset, y } of refs.get(key) || []) {
      matrix.array[offset] = hidden ? -5000 : y;
      matrix.needsUpdate = true;
    }
  }
  const batches = [];
  function batch(geometry, material, count) {
    const mesh = new T.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.layers.enable(1);
    mesh.count = 0;
    mesh.visible = false;
    scene.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  const bark = cel(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  const stems = batch(timberShape(false), bark, timberLimit);
  const stumps = batch(timberShape(true), bark, timberLimit);
  const [limbs, crown] = birch(36);
  const leaves = batch(crown, leafMaterial('leaves', shared), 6);
  const branches = batch(limbs, bark, 6);
  const firs = batch(fir(true), leafMaterial('needles', shared), 6);
  leaves.customDepthMaterial = treeDepth(leaves.material, shared, 'leaves');
  firs.customDepthMaterial = treeDepth(firs.material, shared, 'needles');
  // The crown obscures the landing point when sighting along the trunk.
  const glints = batch(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      opacity: 0.9,
    }),
    16,
  );
  glints.renderOrder = 35;
  glints.castShadow = glints.receiveShadow = false;
  const chips = batch(new T.OctahedronGeometry(1), cel(new T.MeshLambertMaterial()), 384);
  const pose = new T.Object3D(),
    color = new T.Color();
  const normal = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  function stamp(mesh) {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    pose.updateMatrix();
    mesh.setMatrixAt(mesh.count, pose.matrix);
    mesh.setColorAt(mesh.count++, color);
  }
  function fragments(o, t, impact) {
    if (t < 0 || t > 1.18) return;
    const count = impact ? 39 : 13;
    for (let i = 0; i < count; i++) {
      const k = i * 1.61;
      const d = impact ? o.span * (0.56 + 0.39 * sin(13 * k)) : 0;
      const r = t * (2.5 + cos(12 * k));
      const rise = t * (2.8 + sin(0.66 * k) * 1.92 - 5.6 * t);
      if (rise < -o.radius) continue;
      pose.position.set(o.x + d * o.dx + r * sin(k), o.y + d * o.slope + rise, o.z + d * o.dz + r * cos(k));
      pose.rotation.set(7 * t + k, 5 * t + k, k * 7);
      pose.scale.set(0.068, 0.027, 0.14);
      color.setHex(!impact ? 0xffc87b : i % 4 === 1 ? 0xd6a744 : i % 2 ? 0x558036 : 0x8cb543);
      stamp(chips);
    }
  }
  let version = -1,
    hidden = [];
  return (p) => {
    if (version !== timber.version) {
      for (const key of hidden) hide(key, false);
      hidden = [];
      for (const o of timber.stems) {
        const key = id(o.x, o.z);
        hidden.push(key);
        hide(key, true);
      }
      version = timber.version;
    }
    const aim = p.elements?.target?.kind === 'axe' && timber.preview(p);
    if (!hidden.length && !stems.visible && !aim && !glints.visible) return;
    for (const mesh of batches) mesh.count = 0;
    if (aim) {
      for (let i = 2; i <= 14; i++) {
        const d = (aim.span * i) / 14;
        const wave = 0.5 + 0.5 * cos(i * 0.8 - p.time * 5.4);
        pose.position.set(aim.x + d * aim.dx, aim.y + d * aim.slope + aim.radius, aim.z + d * aim.dz);
        pose.rotation.set(0, p.time, 0);
        const w = i === 14 ? 0.117 : 0.039 + wave * 0.026;
        pose.scale.set(w, w * (i === 14 ? 1.7 : 0.81), w);
        color.setHex(i === 14 ? 0xfff2c8 : 0xffbf54);
        stamp(glints);
      }
    }
    for (const o of timber.stems) {
      if ((p.x - o.x) ** 2 + (p.z - o.z) ** 2 > 210 ** 2) continue;
      const r = o.radius;
      color.setHex(o.birch ? 0xfffbd5 : 0xd8d7cc);
      pose.position.set(o.x, o.y - r - 0.37, o.z);
      pose.rotation.set(0, o.yaw, 0);
      pose.scale.set(r * 1.03, r + 0.37, r * 1.03);
      stamp(stumps);
      const t = min(1, o.age / o.impact);
      const landed = max(0, o.age - o.impact);
      const arc =
        (PI / 2 - Math.atan(o.slope)) * t * (0.15 + t * 0.85) -
        0.067 * Math.exp(-landed * 10) * Math.abs(sin(landed * 16));
      pose.position.y = o.y;
      normal.set(sin(arc) * o.dx, cos(arc), sin(arc) * o.dz);
      pose.quaternion.setFromUnitVectors(up, normal);
      pose.scale.set(r, o.length, r);
      stamp(stems);
      if (landed < 0.28) {
        const size = o.h * max(0.01, 1 - landed / 0.28);
        pose.scale.set(size, o.h * 0.95, size);
        if (o.birch) {
          color.setHex(0xa48979);
          stamp(branches);
          color.setRGB(1.83, 1.1, 0.56);
        } else color.setHex(0xdbe4e2);
        stamp(o.birch ? leaves : firs);
      }
      fragments(o, o.age, false);
      fragments(o, o.age - o.impact, true);
    }
    for (const m of batches) {
      m.visible = m.count > 0;
      if (!m.visible) continue;
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }
  };
}
