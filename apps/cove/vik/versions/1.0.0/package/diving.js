import { caveRock } from './sea-cave.js';
import { fossilContact } from './ribcage.js';
import { inCity, masonry } from './drowned.js';

// The longship lies on its port side beside the passage between the islands.
// The broken arches leave a clear lane through the middle of the old quay.
export const wreck = { x: -994, z: -137, angle: 0.86 };
export const quay = { x: -1073, z: -151, spacing: 12 };
export const reef = { x: -960, z: -140 };

export function belowName(p) {
  const near = ({ x, z }, radius) => Math.hypot(p.x - x, p.z - z) < radius;
  if (inCity(p)) return 'The Drowned City';
  if (p.depth > 110) return 'The Trench';
  return near(wreck, 23)
    ? 'The Longship'
    : near(quay, 31)
      ? 'Old Quay'
      : near(reef, 32)
        ? 'Coral Gardens'
        : 'Western Sea';
}

// Use the same outlines for the camera and rider. The deck, crossbeams
// and open arches can all be crossed at the right height.
export function obstruction(x, y, z, height, r = 0) {
  if (caveRock(x, y, z, r)) return true;
  if (fossilContact(x, y, z, r)) return true;
  if (masonry(x, y, z, r)) return true;
  if (Math.abs(x - wreck.x) < 15 && Math.abs(z - wreck.z) < 17) {
    const dx = x - wreck.x,
      dz = z - wreck.z;
    const u = dx * Math.cos(wreck.angle) - dz * Math.sin(wreck.angle);
    const v = dx * Math.sin(wreck.angle) + dz * Math.cos(wreck.angle);
    const h = y - height(wreck.x, wreck.z);
    if (h < 4.45 + 0.026 * v * v && Math.abs(v) < 12.8 + r && Math.abs(u) < 3.2 + r - 0.015 * v * v)
      return true;
    if (h < 13 && Math.abs(v) < 0.49 + r && Math.abs(u + 0.22 * h) < 0.44 + r) return true;
  }
  if (Math.abs(x - quay.x) > 25 || Math.abs(z - quay.z) > 17) return false;
  const dx = x - quay.x,
    dz = z - quay.z;
  const row = Math.round(dx / quay.spacing);
  if (Math.abs(row) > 1 || Math.abs(dx - row * quay.spacing) > 1.08 + r) return false;
  const h = y - height(quay.x + row * quay.spacing, quay.z) - 3.1;
  if (Math.abs(Math.abs(dz) - 6) < 1.25 + r && h < 12.9) return true;
  return Math.abs(dz) < 6 && h > 7.3 + Math.sqrt(Math.max(0, 25 - dz * dz)) - 3.1 - r && h < 12.9;
}

// Preserve the component of the swim along the hull, so the player can
// round the bow without first backing out of contact.
export function slideAlongHull(p, ox, oz, height) {
  const hits = (x, z) => obstruction(x, p.y, z, height, 0.85);
  if (!hits(p.x, p.z) || hits(ox, oz)) return;
  const ship = Math.abs(p.x - wreck.x) < 15;
  const a = ship ? wreck.angle : 0;
  const tx = Math.sin(a),
    tz = Math.cos(a),
    dx = p.x - ox,
    dz = p.z - oz;
  const along = dx * tx + dz * tz,
    across = dx * tz - dz * tx;
  for (const [x, z] of [
    [ox + tx * along, oz + tz * along],
    [ox + tz * across, oz - tx * across],
  ]) {
    if (Math.hypot(x - ox, z - oz) > 0.0001 && !hits(x, z)) {
      p.x = x;
      p.z = z;
      return;
    }
  }
  p.x = ox;
  p.z = oz;
}

// Diving has its own control: the glider dive key is also sprint on a mount.
// A short press crosses the surface completely, then the rider can hover.
export function swimDepth(p, input, dt, level, ground) {
  const limit = Math.max(0, level - ground - 2.55);
  p.canDive = limit >= 5.1;
  const old = p.depth;
  if (input.descend && p.canDive) p.sounding = true;
  if (limit < 4.7 || (input.rise && old < 5.1)) p.sounding = false;
  // A light touch still works around the coral. At depth a sustained
  // swim covers more distance, with an optional sprint in either direction.
  const f = Math.max(0, Math.min(1, (old - 10) / 44));
  const deep = f * f * (3 - 2 * f);
  const up = 6.6 + (input.run ? 22 : 11) * deep;
  const down = 5.8 + (input.run ? 17 : 5.5) * deep;
  const desired = (input.rise || !p.sounding ? -up : input.descend || old < 4.45 ? down : 0)
    * (p.equipped?.includes('sounder') ? 1.4 : 1);
  p.vertical += (desired - p.vertical) * (1 - Math.exp(-(desired ? 11 : 18) * dt));
  p.depth = Math.max(0, Math.min(limit, old + p.vertical * dt));
  if (p.depth === 0 || p.depth === limit) p.vertical = 0;
  p.pitchSwim +=
    (Math.max(-0.38, Math.min(0.38, ((old - p.depth) * 0.052) / Math.max(0.001, dt))) - p.pitchSwim) *
    (1 - Math.exp(-6 * dt));
  if (p.depth > 0) p.skim = 0;
  return Math.max(ground, level - 0.8 - p.depth + 0.05 * Math.sin(4.5 * p.time));
}

export function clearDepth(p) {
  p.canDive = p.sounding = false;
  p.vertical = p.pitchSwim = p.depth = 0;
}
