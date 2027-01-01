import { at, vent, sea } from './peninsula.js';

// Surface coordinates in metres: down the flank and across the pass.
// Both the renderer and contact physics use the same fixed river banks.
// Noise animates the crust inside them, never where a foot can safely land.
export const rivers = [
  [-0.06, 7.3, 492, 5],
  [0.53, 9.7, 538, 2],
  [-0.76, 8.3, 447, 1.4],
  [1.46, 6.2, 365, 0.4],
  [-1.84, 6.4, 414, 2.8],
  [2.82, 10, 520, 3],
];
export const kiln = { id: 'kiln', x: at(1248, 37)[0], z: at(1248, 37)[1], guard: 3 };
export const warmStone = at(588, 52);
const { hypot, sin, cos, abs, max, min } = Math;
const axes = rivers.map(([a, w, end, k]) => [sin(a), cos(a), w, end, k]);
export function heatAt(x, z, y) {
  const dx = x - vent[0],
    dz = z - vent[1];
  if (y <= sea + 1.2 || abs(dx) > 620 || abs(dz) > 620) return false;
  const v = 0.8 * dx + 0.6 * dz,
    b = -0.6 * dx + 0.8 * dz;
  const r = hypot(v, b);
  if (r > 605) return false;
  if (r < 123) {
    const t = min(1, max(0, (88 - b) / 48));
    if (b >= 35 && b <= 88 && abs(v - 28 - 7 * t * t * (3 - 2 * t)) < 4.12) return false;
    if (hypot(v - 37, b - 2) < 21.8 || hypot(v - 27, b - 105) < 22) return false;
    if (r < 82 && y < 465) return true;
  }
  let flow =
    abs(0.96 * v + 0.28 * b + sin(r * 0.035) * 5 - 3) / 4.1 +
    max(0, 180 - r) * 0.06 +
    max(0, r - 374) * 0.11 +
    max(-b, 0);
  for (const [sx, cz, w, end, k] of axes) {
    const a = v * sx + b * cz;
    const wobble = sin(a * 0.028 + k) * 6.3 + sin(a * 0.071 + 2 * k) * 2.4 + sin(a * 0.012 + k) * 0.039 * a;
    flow = min(flow, abs(v * cz - b * sx + wobble) / w + max(0, -a) * 0.35 + max(0, r - end) * 0.13);
  }
  return flow < 0.94;
}

// Remember solid footing, never a frame in the air or an occupied arena.
// Keep this independent of the durable camp slot and of combat invulnerability.
export function startHeat() {
  return {
    hot: false,
    guarded: false,
    contact: 0,
    delay: 0,
    recovery: 0,
    lastHit: -100,
    lastHint: -100,
    anchor: null,
  };
}
export function exposed(p) {
  return (
    !p.inVault && !p.island && !p.onLake && !p.flight && !p.soaring && p.grounded && heatAt(p.x, p.z, p.y) &&
    !p.elements?.patches.some(q=>(q.kind==='wet'||q.kind==='ice')&&Math.hypot(p.x-q.x,p.z-q.z)<q.r)
  );
}
export function heatStep(p, dt) {
  const h = p.heat,
    c = p.combat;
  h.hot = exposed(p);
  h.guarded = h.hot && p.equipped.includes('soles');
  h.delay = max(0, h.delay - dt);
  if (c.action === 'down') return;
  if (!h.hot || h.guarded) {
    h.contact = 0;
    if (!c.active && h.recovery > 0) {
      h.recovery = max(0, h.recovery - dt);
      if (!h.recovery) c.hp = c.maxHp;
    }
    if (
      !h.hot &&
      !c.active &&
      !p.flight &&
      p.grounded &&
      !p.island &&
      !p.onLake &&
      !p.inVault &&
      abs(p.x - vent[0]) < 700 &&
      abs(p.z - vent[1]) < 700 &&
      hypot(p.x - kiln.x, p.z - kiln.z) > 30 &&
      (!h.anchor || hypot(h.anchor.x - p.x, h.anchor.z - p.z) > 5)
    )
      h.anchor = { x: p.x, z: p.z, yaw: p.yaw, bearing: p.yaw, tilt: 0.17 };
    return;
  }
  h.contact += dt;
  if (h.contact < 0.14 || h.delay > 0) return;
  h.lastHit = p.time;
  h.delay = 0.82;
  h.recovery = 4;
  c.hp = max(0, c.hp - 1);
  c.flash = 1;
  c.events.push({ kind: 'hurt', x: p.x, y: p.y, z: p.z, yaw: p.yaw, heat: true });
  if (p.time - h.lastHint > 7) {
    p.notice = p.treasures.includes('soles')
      ? 'Equip the basalt soles to cross lava.'
      : 'Lava burns! Head southwest to Hverdal and follow the blue flames.';
    h.lastHint = p.time;
  }
  if (!c.hp) {
    const [x, z] = at(1150, 27);
    return h.anchor || { x, z, yaw: 0.52, bearing: 0.52, tilt: 0.27 };
  }
}
