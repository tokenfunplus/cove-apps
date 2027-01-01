import * as T from './three.js';
import { clamp, smooth } from './valley.js';

const { hypot, cos, sin, atan2, asin, tan, PI, min, max } = Math;

// Keep the speaker's eyes above the text. Prefer an over-the-shoulder
// two-shot, reversing the setup if the first side backs into a cottage.
export function portraitCamera(height, objects) {
  const eye = new T.Vector3(),
    rotation = new T.Quaternion(),
    angles = new T.Euler();
  let blend = 0,
    actor = null,
    aspect = 0,
    zoom = 1,
    reply = false,
    solo = false;
  function setup(camera, p, n, eyeHeight) {
    actor = n;
    reply = !!n.reply;
    aspect = camera.aspect;
    const facing = atan2(n.x - p.x, p.z - n.z);
    const d = hypot(n.x - p.x, n.z - p.z);
    const face = n.y + eyeHeight;
    function trySide(sign) {
      solo = reply || !sign || aspect < 0.98 || Math.abs(p.y - n.y) > 0.61;
      const range = solo ? min(1.52, d + 0.19) : max(2.82, d + 1.93);
      // After the player's first question, cut in to see the speaker's expression.
      const half = reply
        ? max(0.49, 0.389 / aspect)
        : solo
          ? aspect >= 1
            ? 0.66
            : max(0.88, 0.51 / aspect)
          : 0.695;
      const width = half * min(aspect, 2.04);
      const offset = solo ? (reply && aspect > 1 ? 0.148 * width : 0) : sign * 0.275 * width;
      const turn = solo ? 0 : sign * asin(min(0.68, ((0.275 + (0.63 * (range - d)) / range) * width) / d));
      const yaw = facing + turn + (reply ? 0.255 : 0);
      const x = n.x - sin(yaw) * range + cos(yaw) * offset;
      const z = n.z + cos(yaw) * range + sin(yaw) * offset;
      const y = max(face + 0.066, height(x, z) + 0.62);
      for (let i = 1; i <= 18; i++) {
        const t = i / 18;
        const cx = n.x + (x - n.x) * t,
          cz = n.z + (z - n.z) * t;
        const h = height(cx, cz),
          cy = face + (y - face) * t;
        if (cy < h + 0.15 || objects.obstructed(cx, cz, cy, h) || !objects.clear(cx, cz, 0.09)) return false;
        if (hypot(cx - p.horse.x, cz - p.horse.z) < 0.68) return false;
      }
      eye.set(x, y, z);
      const pitch = atan2(y - face, range) + Math.atan((half * (solo && aspect < 1 ? 0.5 : 0.36)) / range);
      rotation.setFromEuler(angles.set(-pitch, -yaw, 0, 'YXZ'));
      zoom = (tan((camera.fov * PI) / 360) * range) / half;
      return true;
    }
    if (trySide(1) || (!solo && (trySide(-1) || trySide(0)))) return;
    // Even between two walls we can see from the traveler's eyeline.
    solo = true;
    const range = min(1.12, d * 0.92);
    eye.set(n.x - range * sin(facing), face + 0.05, n.z + range * cos(facing));
    rotation.setFromEuler(angles.set(-atan2(0.54, range), -facing, 0, 'YXZ'));
    zoom = tan((camera.fov * PI) / 360) * range;
  }
  return (camera, p, dt) => {
    if (actor && !p.locals.includes(actor) && !p.wanderers?.includes(actor)) {
      actor = null;
      blend = 0;
      camera.zoom = 1;
      camera.updateProjectionMatrix();
    }
    if (!p.speaker && blend <= 0) return false;
    if (p.speaker && (actor !== p.speaker || aspect !== camera.aspect || reply !== !!p.speaker.reply)) {
      setup(camera, p, p.speaker, p.speaker.eyeHeight);
    }
    blend = clamp(blend + ((p.speaker ? 1 : -1) * dt) / 0.44);
    const t = smooth(0, 1, blend);
    camera.position.lerp(eye, t);
    camera.quaternion.slerp(rotation, t);
    camera.zoom = 1 + (zoom - 1) * t;
    camera.updateProjectionMatrix();
    if (!blend) actor = null;
    return solo && blend > 0.55;
  };
}
