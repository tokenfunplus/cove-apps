import { stairs } from './cabin-stairs.js';
import { huts, clamp } from './valley.js';
import { houses, havenPlots, layout, hasLoft } from './cabin-layout.js';
import { loftPlan } from './loft-plan.js';

const { PI, cos, sin, hypot, abs, min, max } = Math;
const panes = new Map();

// The entrance always faces local +Z, including after entering through
// a rear door. Rotate the whole room into the exterior plot's frame.
export function plot(house) {
  const id = house.id;
  if (id < huts.length) {
    const [x, z, yaw, s] = huts[id];
    return { x, z, yaw, width: 5.3 * s, depth: 3.86 * s, scale: s };
  }
  if (house.north) {
    const [x, z, yaw, width, depth] = house.plot ?? havenPlots[id - huts.length];
    return { x, z, yaw, width, depth, scale: min(1, width / 4.4) };
  }
  return { x: 114, z: -945.4, yaw: -1.14, width: 3.22, depth: 2.2, scale: 0.68 };
}

export function casements(house) {
  if (!panes.has(house.id)) {
    const front = layout(house).frontWindow;
    const openings = [
      [0, -4.053, 0],
      [-5.253, 0, PI / 2],
      [5.253, 0, -PI / 2],
    ];
    if (Number.isFinite(front)) openings.push([front, 4.053, PI]);
    const all = openings.map(([x, z, yaw]) => ({ x, z, yaw, y: 1.917, w: 2.417, h: 1.667 }));
    if (hasLoft(house)) all.push(...loftPlan(house).windows);
    panes.set(house.id, all);
  }
  return panes.get(house.id);
}

export function nearbyWindow(r) {
  let nearest = null,
    distance = 2.1;
  for (const pane of casements(houses[r.id])) {
    if (abs(pane.y - (r.y || 0) - 1.8) > 0.95) continue;
    const dx = r.x - pane.x,
      dz = r.z - pane.z;
    const front = dx * sin(pane.yaw) + dz * cos(pane.yaw);
    const side = abs(dx * cos(pane.yaw) - dz * sin(pane.yaw));
    const d = hypot(front, max(0, side - pane.w * 0.26));
    if (front > 0 && side <= pane.w * 0.5 + 0.17 && d < distance) {
      nearest = pane;
      distance = d;
    }
  }
  return nearest;
}

export function watchWindow(r, pane) {
  r.lookout = { pane, pan: 0, pitch: pane.y > stairs.height ? 0.24 : 0.07 };
}

export function panWindow(r, dx, dy) {
  const eye = r.lookout;
  eye.pan = clamp(eye.pan + dx, -1.07, 1.07);
  eye.pitch = clamp(eye.pitch + dy, -0.55, 0.76);
}

// Lean into one clear light of the window. Keep a sliver of the joinery
// in view and let the player move their head as they look down the lane.
export function windowCamera(camera, r) {
  const { pane, pan, pitch } = r.lookout;
  const { x, y, z, yaw } = pane;
  const across = -(pane.y > stairs.height ? 0 : 0.29) - pan * 0.21;
  const setback = 0.55;
  camera.position.set(
    x + sin(yaw) * setback + cos(yaw) * across,
    y - 0.16 + 0.12 * pitch,
    z + cos(yaw) * setback - sin(yaw) * across,
  );
  camera.rotation.set(-pitch, yaw - pan, 0, 'YXZ');
  camera.fov = camera.aspect < 0.9 ? 74 : 59;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return 0;
}

// Map the actual eye, not the visitor's last outdoor camera, into the
// plot. The shell sizes differ in the villages, so normalize both axes.
export function exteriorEye(out, eye, site, altitude) {
  const x = (eye.x * site.width) / 5.253,
    z = (eye.z * site.depth) / 4.053;
  return out.set(
    site.x + cos(site.yaw) * x + sin(site.yaw) * z,
    altitude + 0.28 + eye.y * site.scale,
    site.z + cos(site.yaw) * z - sin(site.yaw) * x,
  );
}
