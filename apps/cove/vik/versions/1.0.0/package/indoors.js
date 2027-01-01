import { eyeHeight } from './acting.js';
import { residentsAt } from './homelife-state.js';
import { houses, layout, hasLoft } from './cabin-layout.js';
import { stairs, stairFloor, slope, deckAt } from './cabin-stairs.js';
import { loftPlan } from './loft-plan.js';
import { clamp } from './valley.js';

const { hypot, sin, cos, atan2, abs, min, max, exp, PI } = Math;
const angle = (a) => atan2(sin(a), cos(a));
const tall = new Set([
  'screen',
  'screens',
  'shelves',
  'books',
  'loom',
  'press',
  'snow',
  'fish',
  'nets',
  'hearth',
]);
const rooms = houses.map((house) => {
  const { table, seats, stove, beds, counter, obstacles } = layout(house);
  const floor = [table, ...seats, stove, ...beds, counter, ...obstacles].filter(Boolean);
  const loft = hasLoft(house) ? loftPlan(house).obstacles : null;
  return {
    floor,
    loft,
    screens: floor.filter((o) => tall.has(o.type)),
    upstairs: loft?.filter((o) => tall.has(o.type)),
  };
});
const entranceRange = 2.28;

// Both the valley collision boxes and the carved archways are wider than
// their door leaves. Check the approach side too, never the whole wall.
export function doorAt(p) {
  if (
    p.room ||
    p.inVault ||
    p.island ||
    p.speaker ||
    p.mounted ||
    p.ringing ||
    p.climbing ||
    p.combat.active ||
    p.combat.action !== 'idle' ||
    p.rideState !== 'foot' ||
    p.boat.mode !== 'tied' ||
    p.flight ||
    p.swimming ||
    !p.grounded ||
    p.wild.rider ||
    p.wild.aim ||
    p.onLake
  )
    return null;
  for (const h of houses) {
    for (const door of h.doors) {
      const x = p.x - door.x,
        z = p.z - door.z;
      if (x * x + z * z > entranceRange ** 2) continue;
      if (x * sin(door.yaw) + z * cos(door.yaw) < -1.04) continue;
      if (abs(x * cos(door.yaw) - z * sin(door.yaw)) > 1.64) continue;
      return h;
    }
  }
  return null;
}

export function freeSpot(id, x, z, y = 0) {
  const room = rooms[id];
  if (!room || !Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(y)) return false;
  if (y < 0 || y > stairs.height || (y && !room.loft)) return false;
  if (abs(x) > (y ? 4.64 : 4.57) || abs(z) > 3.39) return false;
  if (room.loft && stairFloor(x, z, y) !== y) return false;
  if (y > 0 && y < stairs.height) return true;
  for (const o of y ? room.loft : room.floor) {
    const dx = max(0, abs(x - o.x) - o.w / 2),
      dz = max(0, abs(z - o.z) - o.d / 2);
    if (dx * dx + dz * dz < 0.267 ** 2) return false;
  }
  return true;
}
export function roomSave(p) {
  const r = p.room;
  return r ? { id: r.id, x: r.x, y: r.y, z: r.z, yaw: r.yaw, returnView: r.returnView } : null;
}
function cameraSettings(view) {
  return { bearing: view.bearing, tilt: view.tilt, distance: view.distance };
}
function setView(view, settings) {
  Object.assign(view, settings);
  view.yaw = view.bearing;
  view.pitch = view.tilt;
  view.zoom = view.distance;
}
function restFeet(p) {
  p.speed = p.vx = p.vy = p.vz = p.turn = 0;
  p.runePulse = null;
  p.neighbor = null;
  p.wild.ready = false;
  p.elements.mode = null;
}

export function enterHouse(p, view, saved) {
  const house = doorAt(p);
  if (!house || (saved && house.id !== saved.id)) return false;
  const rv = saved?.returnView;
  const returnView =
    rv && [rv.bearing, rv.tilt, rv.distance].every(Number.isFinite)
      ? { bearing: rv.bearing, tilt: clamp(rv.tilt, -0.46, 1.15), distance: clamp(rv.distance, 1.45, 11.5) }
      : cameraSettings(view);
  const room = { id: house.id, x: 0, y: 0, z: 2.04, yaw: 0, returnView };
  if (saved && freeSpot(room.id, saved.x, saved.z, saved.y ?? 0) && Number.isFinite(saved.yaw)) {
    room.x = saved.x;
    room.y = saved.y ?? 0;
    room.z = saved.z;
    room.yaw = saved.yaw;
  } else setView(view, { bearing: 0, tilt: 0.19, distance: 3.52 });
  p.room = room;
  restFeet(p);
  return true;
}
export function leaveHouse(p, view) {
  if (!p.room) return false;
  const old = p.room;
  setView(view, old.returnView);
  p.room = null;
  restFeet(p);
  p.yaw = angle(view.bearing + PI);
  return true;
}
export function stairHint(r) {
  if (!r || !rooms[r.id]?.loft) return null;
  if (r.y === stairs.height) return r.x > 3.6 && r.z > 0.66 ? 'down' : null;
  if (r.y > 0) return sin(r.yaw) < 0 ? 'down' : 'up';
  return r.x >= -0.65 && r.x < stairs.start && r.z > 1.78 ? 'up' : null;
}

export function walkInside(p, view, dt, input) {
  const r = p.room;
  view.bearing += (input.pan || 0) * dt * 2.16;
  view.tilt = clamp(view.tilt + (input.pitch || 0) * dt * 1.5, -0.32, 0.76);
  view.distance = clamp(view.distance, 1.45, 4.85);
  view.yaw += angle(view.bearing - view.yaw) * (1 - exp(-dt * 22));
  view.pitch += (view.tilt - view.pitch) * (1 - exp(-dt * 19));
  view.zoom += (view.distance - view.zoom) * (1 - exp(-dt * 15));
  const forward = input.forward || 0,
    right = input.right || 0;
  const a = sin(view.yaw),
    b = cos(view.yaw);
  const length = hypot(forward, right);
  const pace = (input.run ? 3.86 : 2.25) / max(1, length);
  let dx = (a * forward + b * right) * pace,
    dz = (-b * forward + a * right) * pace;
  const loft = rooms[r.id].loft;
  if (loft) {
    // A sideways step from the door or the top landing naturally lines
    // up with the treads. Deliberate crosswise input still controls Z.
    const approach =
      (r.y === 0 && r.x >= 0 && r.x <= stairs.start && dx > 0) ||
      (r.y === stairs.height && r.x >= stairs.end && dx < 0);
    if (r.z > 1.95 && approach && abs(dz) <= 0.2 * abs(dx)) {
      dz = clamp((stairs.z - r.z) * 6, -abs(dx), abs(dx));
    }
    if (r.y > 0 && r.y < stairs.height) dx /= hypot(1, slope);
  }
  const response = 1 - exp(-dt * (length ? 16 : 25));
  p.vx += (dx - p.vx) * response;
  p.vz += (dz - p.vz) * response;
  const wanted = length > 0.05 ? atan2(dx, -dz) : r.yaw;
  const turn = angle(wanted - r.yaw) * (1 - exp(-dt * 17));
  r.yaw += turn;
  p.turn += (turn / max(dt, 0.001) - p.turn) * (1 - exp(-dt * 7));
  const x = r.x + p.vx * dt,
    z = r.z + p.vz * dt;
  const people = r.y ? [] : residentsAt(p, houses[r.id]);
  // Leave room for someone at the stove, even if a time skip brought
  // them home while the visitor was standing in the cook's spot.
  function step(x, z) {
    const y = loft ? stairFloor(x, z, r.y) : 0;
    if (y === null || !freeSpot(r.id, x, z, y)) return false;
    for (const n of people) {
      if (n.activity !== 'serve' && n.activity !== 'cook') continue;
      if (hypot(x - n.x, z - n.z) < min(0.54, hypot(r.x - n.x, r.z - n.z))) return false;
    }
    r.x = x;
    r.y = y;
    r.z = z;
    return true;
  }
  const before = r.y;
  if (!step(x, r.z)) p.vx = 0;
  if (!step(r.x, z)) p.vz = 0;
  for (const n of people) {
    if (n.activity !== 'serve' && n.activity !== 'cook') continue;
    const d = hypot(r.x - n.x, r.z - n.z);
    if (d < 0.46) {
      for (const [ax, az] of [
        [0, 1],
        [1, 0],
        [-1, 0],
        [0, -1],
      ]) {
        const sx = n.x + ax * 0.53,
          sz = n.z + az * 0.53;
        if (freeSpot(r.id, sx, sz)) {
          r.x = sx;
          r.z = sz;
          break;
        }
      }
    }
  }
  p.speed = hypot(p.vx, p.vz, (r.y - before) / max(dt, 0.001));
  if (length > 0.1) r.talking = undefined;
}

// Clip a camera boom against the full-height portions of a floor plan.
// Low tables and seats stay in frame, including during conversation.
function beforeScreen(objects, x, z, dx, dz, distance) {
  for (const o of objects) {
    const tx = o.w / 2 + 0.12;
    const tz = o.d / 2 + 0.12;
    const startX = o.x - x,
      startZ = o.z - z;
    if (abs(dx) < 0.00001 && abs(startX) > tx) continue;
    if (abs(dz) < 0.00001 && abs(startZ) > tz) continue;
    const a = (startX - tx) / (dx || 1e-9),
      b = (startX + tx) / (dx || 1e-9);
    const c = (startZ - tz) / (dz || 1e-9),
      d = (startZ + tz) / (dz || 1e-9);
    const near = max(min(a, b), min(c, d));
    const far = min(max(a, b), max(c, d));
    if (near > 0 && near <= far) distance = min(distance, near);
  }
  return distance;
}

// Orbit inside the four walls. Tight corners switch smoothly to eye level
// rather than allowing the lens to look back in through the roof.
export function roomCamera(p, view, camera) {
  const r = p.room;
  const speaking =
    r.y || r.talking === undefined ? null : residentsAt(p, houses[r.id]).find((n) => n.id === r.talking);
  const portrait = speaking && speaking.activity !== 'sleep' && speaking.activity !== 'walk';
  const fov = (portrait ? 48 : 70) + clamp((1.35 - camera.aspect) * 12, 0, 13);
  if (camera.updateProjectionMatrix && Math.abs(camera.fov - fov) > 0.01) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  const a = sin(view.yaw),
    b = cos(view.yaw);
  if (portrait) {
    const n = speaking;
    const sitting = n.activity === 'eat' || n.activity === 'work';
    const focus = eyeHeight(n.id) - (sitting ? 0.38 : 0);
    const dx = r.x - n.x,
      dz = r.z - n.z;
    const gaze = angle(atan2(dx, -dz) - n.yaw);
    // Come alongside a cook. For seated diners or a clerk, look across
    // the table or counter from the same side as the visitor.
    const cook = n.activity === 'cook';
    const theta = cook ? (n.x < 0 ? 1.42 : -1.42) : n.yaw + clamp(gaze * 0.65, -0.63, 0.63);
    const reach = sitting ? 1.8 : 1.98;
    const screens = rooms[r.id].screens;
    let best = theta;
    let clear = beforeScreen(screens, n.x, n.z, sin(theta), -cos(theta), reach);
    if (clear < reach) {
      for (const offset of [0.32, -0.32, 0.65, -0.65]) {
        const trial = theta + offset;
        const d = beforeScreen(screens, n.x, n.z, sin(trial), -cos(trial), reach);
        if (d > clear) {
          best = trial;
          clear = d;
        }
      }
    }
    const x = clamp(n.x + sin(best) * clear, -4.92, 4.92);
    const z = clamp(n.z - cos(best) * clear, -3.64, 3.64);
    camera.position.set(x, focus + 0.14, z);
    camera.lookAt(n.x, focus - 0.28, n.z);
    camera.updateMatrixWorld();
    return 0;
  }
  const lift = r.y;
  const upper = lift === stairs.height;
  const d = min(view.zoom, 4.75);
  // Looking across the stairs, lift the lens above the traveller. Looking
  // along them, tilt with the grade so the next few steps stay in view.
  const onStairs = lift > 0 && !upper;
  const room = rooms[r.id];
  const weight = room.loft
    ? clamp((r.x - (upper ? stairs.end - 0.82 : 0.18)) * 1.4) * clamp((r.z - 1.96) * 1.6)
    : 0;
  const grade = clamp(stairs.end + 0.62 - r.x);
  const sidePitch =
    b < 0 ? atan2(2.08, max(0.24, r.z - stairs.rail - 0.34)) : max(1.16, atan2(1.38, max(0.24, 3.85 - r.z)));
  const pitch = clamp(
    view.pitch + weight * (b * b * (sidePitch - view.pitch) - a * grade * 0.62),
    -0.8,
    1.45,
  );
  const rx = -a * cos(pitch),
    ry = sin(pitch),
    rz = b * cos(pitch);
  const limit = (v, s, low, high) => (abs(s) < 0.00001 ? 20 : ((s > 0 ? high : low) - v) / s);
  // Ease beneath the first lintel so the boom never jumps a full
  // beam-width when it crosses the edge of the stair opening.
  const lintel = onStairs ? 3.32 + max(0, r.x - stairs.start - 0.2) * 2.1 - lift : 3.32;
  const ceiling = min(3.32, lintel, stairs.height + 2.75 - lift);
  let arm = max(
    0.1,
    min(d, limit(r.x, rx, -5.12, 5.12), limit(r.z, rz, -3.85, 3.85), limit(1.28, ry, 0.34, ceiling)),
  );
  const shoulder =
    clamp((arm - 1.08) / 0.92) *
    min(0.59, 0.3 * arm) *
    min(1, camera.aspect || 1) *
    (1 - weight) *
    clamp((4.64 - abs(r.x)) * 1.7);
  let x = clamp(r.x + rx * arm + b * shoulder, -5.12, 5.12);
  let z = clamp(r.z + rz * arm + a * shoulder, -3.85, 3.85);
  const sx = (x - r.x) / arm,
    sz = (z - r.z) / arm;
  if (!onStairs) {
    arm = beforeScreen(upper ? room.upstairs : room.screens, r.x, r.z, sx, sz, arm);
    x = r.x + arm * sx;
    z = r.z + arm * sz;
  }
  if (room.loft && !upper) {
    // Clip the boom to the stair treads, side rail and floor cutout.
    for (let t = 0.08; t <= arm + 0.08; t += 0.08) {
      const px = r.x + sx * t,
        pz = r.z + sz * t,
        py = lift + 1.28 + ry * t;
      const inVoid = pz > stairs.rail + 0.14 && px > stairs.start + 0.13 && px < stairs.end - 0.13;
      const overSteps = pz > stairs.rail - 0.12 && px > stairs.start - 0.12;
      if (
        (overSteps && py < deckAt(px) + 0.31) ||
        (!inVoid && onStairs && py > 3.34 && py < stairs.height + 0.27)
      ) {
        arm = max(0.05, t - 0.08);
        x = r.x + sx * arm;
        z = r.z + sz * arm;
        break;
      }
    }
  }
  const rise = 0.23 * clamp((1.6 - arm) / 0.7);
  camera.position.set(x, lift + 1.28 + rise + ry * arm, z);
  camera.rotation.order = 'YXZ';
  camera.rotation.set(-pitch, -view.yaw, 0);
  camera.updateMatrixWorld();
  return arm;
}
