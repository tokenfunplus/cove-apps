import * as T from './three.js';
import { clothControls, cover } from './pile.js';
import { featureSize, makeFeature } from './features.js';

const front = new T.Vector3(0, 0, 1);
const trimSize = 256;
const texelsPerUnit = trimSize / 4;

export function disposeObject(root) {
  const resources = new Set();
  root.traverse((obj) => {
    for (const res of [
      obj.geometry,
      obj.material,
      obj.material?.map,
      obj.userData.nap?.texture,
      obj.userData.nap?.washMap.value,
      obj.material?.uniforms?.trimMap?.value,
    ]) {
      if (res) resources.add(res);
    }
  });
  for (const res of resources) res.dispose();
}

function cutPile(data, item) {
  const { x, y, scale, kind } = item;
  const [w, h] = featureSize[kind];
  const rx = w * scale + 0.018,
    ry = h * scale + 0.018;
  const centerX = trimSize / 2 + x * texelsPerUnit;
  const centerY = trimSize / 2 + y * texelsPerUnit;
  const angle = ((item.angle || 0) * Math.PI) / 180;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const span = Math.ceil((Math.max(rx, ry) + 0.13) * texelsPerUnit);
  for (let j = Math.max(0, Math.floor(centerY - span)); j < Math.min(trimSize, centerY + span); j++) {
    for (let i = Math.max(0, Math.floor(centerX - span)); i < Math.min(trimSize, centerX + span); i++) {
      const dx = i + 0.5 - centerX,
        dy = j + 0.5 - centerY;
      const r = Math.hypot((c * dx + s * dy) / rx, (c * dy - s * dx) / ry) / texelsPerUnit;
      const v = 1 - T.MathUtils.smoothstep(r, 0.8, 1 + 0.125 / Math.min(rx, ry));
      const k = j * trimSize + i;
      data[k] = Math.max(data[k], Math.round(255 * v));
    }
  }
}

// The pinned face lives in the pattern's original coordinates. Only the
// shell inflates. Rigid beads stay round instead of scaling with its depth.
export function makeSewn(pattern, features = [], { fibers } = {}) {
  const root = new T.Group(),
    turn = new T.Group();
  root.add(turn);
  const controls = clothControls();
  const pixels = new Uint8Array(trimSize * trimSize);
  const trimMap = new T.DataTexture(pixels, trimSize, trimSize, T.RedFormat);
  trimMap.minFilter = trimMap.magFilter = T.LinearFilter;
  const { geometry, width, height } = pattern;
  const body = cover(turn, controls, geometry, {
    name: 'fabric',
    count: fibers,
    trimMap,
    radius: [Math.min(22, 16 / width), Math.min(44, 32 / height)],
  });
  const attachments = [];
  const direction = new T.Vector3();
  function updateAnchors() {
    for (const obj of attachments) {
      const { x, y, z, normal, scale } = obj.userData;
      if (!obj.visible) continue;
      obj.position.set(x * body.scale.x, y, z * body.scale.z);
      direction.copy(normal).divide(body.scale).normalize();
      obj.quaternion.setFromUnitVectors(front, direction);
      if (obj.userData.angle) obj.rotateZ((obj.userData.angle * Math.PI) / 180);
      obj.scale.setScalar(scale);
    }
  }

  function dress(items) {
    pixels.fill(0);
    for (let i = attachments.length - 1; i >= 0; i--) {
      const obj = attachments[i];
      if (obj.userData.kind !== items[i]?.kind) {
        turn.remove(obj);
        disposeObject(obj);
        attachments[i] = null;
      }
    }
    attachments.length = items.length;
    items.forEach((item, i) => {
      let obj = attachments[i];
      if (!obj) {
        obj = attachments[i] = makeFeature(item.kind, controls);
        turn.add(obj);
      }
      const point = pattern.surface(item.x, item.y);
      obj.visible = !!point;
      obj.userData = { ...item, ...point };
      if (point) cutPile(pixels, item);
    });
    trimMap.needsUpdate = true;
    updateAnchors();
  }
  dress(features);

  // Project the actual pattern onto gravity. Keep the low points and a
  // distributed sample of the curved shell, including the back.
  const { position } = geometry.attributes;
  const contact = [];
  let bottom = Infinity;
  const feet = [null, null];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    if (i % 11 === 0 || Math.abs(z) < 0.001 || y < -height * 0.46) contact.push(x, y, z);
    if (y < bottom) bottom = y;
    if (y < -height * 0.44) {
      const side = x > 0 ? 1 : 0;
      const foot = (feet[side] ??= { low: x, high: x, y });
      foot.low = Math.min(foot.low, x);
      foot.high = Math.max(foot.high, x);
      foot.y = Math.min(foot.y, y);
    }
  }
  const bounds = new Float32Array(contact);
  const shape = {
    width,
    height: -2 * bottom,
    feet: feet.map(
      (foot) =>
        foot && { x: (foot.low + foot.high) / 2, y: foot.y, width: (foot.high - foot.low) * 1.3 + 0.62 }
    ),
    support(up) {
      const a = up.x * body.scale.x,
        b = up.y,
        c = up.z * body.scale.z;
      let low = 0;
      for (let i = 0; i < bounds.length; i += 3)
        low = Math.min(low, bounds[i] * a + bounds[i + 1] * b + bounds[i + 2] * c);
      return -low;
    },
  };
  return {
    root,
    turn,
    parts: [body],
    controls,
    shape,
    dress,
    attachments,
    pattern,
    pose(motion, yaw, fill) {
      root.position.copy(motion.position);
      root.rotation.copy(motion.rotation);
      root.scale.copy(motion.scale);
      turn.rotation.y = yaw;
      const t = Math.min(1, Math.max(0, fill * 0.01));
      body.scale.set(1.015 - 0.038 * t, 1, 0.052 + 1.113 * t);
      updateAnchors();
    },
    resetNap() {
      body.userData.nap.clear();
    },
  };
}
