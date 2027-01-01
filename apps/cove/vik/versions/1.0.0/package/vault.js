import { branches, sanctums, reward, restoredState, nearEntrance, mechanism } from './sanctums.js';
// The entrance uses world coordinates. Beyond it, simulation and rendering
// run in a separate local frame so a cave stop never overlaps a valley site.
export const cave = { x: 325, z: -1196, yaw: Math.PI / 8 };
function approach(distance) {
  return { x: cave.x + Math.sin(cave.yaw) * distance, z: cave.z + Math.cos(cave.yaw) * distance };
}
export const snowExit = {
  ...approach(6.9),
  yaw: Math.PI - cave.yaw,
  bearing: Math.PI - cave.yaw,
  tilt: 0.18,
};
export const outside = {
  ...approach(4.3),
  yaw: -cave.yaw,
  bearing: -cave.yaw,
  tilt: 0.05,
};
export const chimes = [
  { x: -5, z: -10, name: 'Sound the sun crystal', symbol: 'sun', color: 0xffb637 },
  { x: 0, z: -13, name: 'Sound the moon crystal', symbol: 'moon', color: 0xb79aff },
  { x: 5, z: -10, name: 'Sound the snow crystal', symbol: 'snow', color: 0x4fecff },
];
export const glyphs = {
  moon: 'M17 4A12 12 0 1 0 28 18Q22 22 16 16Q11 10 17 4ZM23 6L24 9L27 10L24 11L23 14L22 11L19 10L22 9Z',
  sun: 'M16 2L19 8L26 6L24 13L30 16L24 19L26 26L19 24L16 30L13 24L6 26L8 19L2 16L8 13L6 6L13 8ZM16 10A6 6 0 1 0 16.01 10ZM16 12A4 4 0 1 1 15.99 12Z',
  snow: 'M15 3H17V8L20 5L21.4 6.4L17 10.8V14.26L20 12.52L21.6 6.5L23.5 7L22.4 11.1L26.7 8.6L27.7 10.4L23.4 12.9L27.5 14L27 15.9L21 14.3L18 16L21 17.7L27 16.1L27.5 18L23.4 19.1L27.7 21.6L26.7 23.4L22.4 20.9L23.5 25L21.6 25.5L20 19.48L17 17.74V21.2L21.4 25.6L20 27L17 24V29H15V24L12 27L10.6 25.6L15 21.2V17.74L12 19.48L10.4 25.5L8.5 25L9.6 20.9L5.3 23.4L4.3 21.6L8.6 19.1L4.5 18L5 16.1L11 17.7L14 16L11 14.3L5 15.9L4.5 14L8.6 12.9L4.3 10.4L5.3 8.6L9.6 11.1L8.5 7L10.4 6.5L12 12.52L15 14.26V10.8L10.6 6.4L12 5L15 8Z',
};
export const refrain = [1, 0, 2, 1];
export const reliquary = { x: 0, z: -77 };

export function restoreVault(p, save) {
  const v = save?.vault;
  const claimed = Array.isArray(save?.treasures) && save.treasures.includes('torc');
  const boss = claimed || v?.boss === true;
  const guards = boss || v?.guards === true;
  const solved = guards || v?.solved === true;
  const step = solved
    ? refrain.length
    : Number.isInteger(v?.step) && v.step >= 0 && v.step < refrain.length
      ? v.step
      : 0;
  p.inVault =
    save?.inVault === true &&
    (save.vaultId == null || save.vaultId === 'rime' || branches.includes(save.vaultId));
  p.vaultId = p.inVault && branches.includes(save.vaultId) ? save.vaultId : 'rime';
  p.vaults = { rime: { boss, guards, solved, step } };
  for (const id of branches)
    p.vaults[id] = restoredState(
      id,
      save?.vaults?.[id],
      Array.isArray(save?.treasures) ? save.treasures : [],
    );
  p.vault = p.vaults[p.vaultId];
  p.lastLeaf = -1;
  p.echo = null;
  p.readArch = false;
  p.gateTime = -100;
  p.guardGateTime = p.stagTime = -100;
  p.torcTime = -100;
}

export function vaultPlace(p) {
  if (sanctums[p.vaultId]) return sanctums[p.vaultId].rooms[p.z < -49 ? 2 : p.z < -21 ? 1 : 0];
  return p.z < -49 ? 'Hall of the Stag' : p.z < -21 ? 'The Watch' : 'Hall of Echoes';
}
const tideStands = sanctums.lake.stations.map(([x, z]) => ({ x, z }));
function obstacles(id) {
  return id === 'lake' ? tideStands : id === 'rime' ? chimes : [];
}
function near(p, o, r) {
  return Math.hypot(p.x - o.x, p.z - o.z) < r;
}
export function vaultAction(p) {
  if (!p.grounded || p.flight || p.speaker || p.combat.active || p.rideState !== 'foot' || p.wild?.rider)
    return;
  const details = sanctums[p.vaultId],
    leave = { id: 'leave', label: details?.leave ?? 'Return to the snow' };
  if (!p.inVault) {
    const portal = nearEntrance(p);
    if (portal) return portal;
    if (p.onLake) return;
    if (!near(p, cave, 5.1)) return;
    const dx = p.x - cave.x,
      dz = p.z - cave.z;
    const u = dx * Math.cos(cave.yaw) - dz * Math.sin(cave.yaw);
    const d = dx * Math.sin(cave.yaw) + dz * Math.cos(cave.yaw);
    if (d > -0.5 && Math.abs(u) < 2.95) return { id: 'enter', label: 'Enter the cave' };
    return;
  }
  if (p.z > -0.65 && Math.abs(p.x) < 3.2) return leave;
  if (!p.vault.solved) {
    if (details) return mechanism(p);
    const index = chimes.findIndex((o) => near(p, o, 2.65));
    if (index >= 0) return { id: 'chime', index, label: chimes[index].name };
    if (p.z < -16 && Math.abs(p.x) < 3.3) return { id: 'read', label: 'Read the arch' };
  }
  if (p.vault.boss && p.z < -73 && near(p, reliquary, 3.45)) {
    if (!p.treasures.includes(reward(p.vaultId))) return { id: 'claim', label: 'Open the reliquary' };
    if (p.time - p.torcTime > 0.8) return leave;
  }
}

export function strikeCrystal(p, i) {
  const v = p.vault;
  if (!p.inVault || p.vaultId !== 'rime' || v.solved || vaultAction(p)?.index !== i || !chimes[i]) return;
  const good = i === refrain[v.step];
  v.step = good ? v.step + 1 : i === refrain[0] ? 1 : 0;
  v.solved = v.step === refrain.length;
  if (v.solved) p.gateTime = p.time;
  p.echo = { i, good, time: p.time };
  p.runePulse = { time: p.time, focus: true, x: chimes[i].x, z: chimes[i].z, turn: false };
  return v.solved ? 'unlock' : good ? 'light' : 'miss';
}

export function gateOpen(p, inner) {
  return inner
    ? p.vault.guards && p.time - p.guardGateTime > 0.65
    : p.vault.solved && p.time - p.gateTime > 0.65;
}
const bound = (a, min, max) => Math.min(max, Math.max(min, a));
// The carved portal jambs project into each hall. Keep the walker and
// camera on the same side of their trim, even when a gate is already open.
const jamb = (p) => (sanctums[p.vaultId] ? 1.55 : 0);
function width(z, pad) {
  if (z >= -19 + pad) return 9;
  if (z > -24 - pad) return 3;
  if (z >= -45 + pad) return 11;
  if (z > -51 - pad) return 3;
  return 15;
}
export function vaultClear(p, x, z, r = 0.31) {
  if (z > 3 - r || z < -84 + r || Math.abs(x) > width(z, r + jamb(p)) - r) return false;
  if ((z < -19 + r && !gateOpen(p, false)) || (z < -45 + r && !gateOpen(p, true))) return false;
  if (z > -16 && obstacles(p.vaultId).some((o) => Math.hypot(o.x - x, o.z - z) < 0.64 + r)) return false;
  return !(z < -75 && Math.abs(x) < 0.8 + r && Math.abs(z - reliquary.z) < 0.56 + r);
}
export function vaultResolve(p, o, r = 0.31, oldX = o.x, oldZ = o.z) {
  const limit = gateOpen(p, true) ? -84 : gateOpen(p, false) ? -45 : -19;
  o.z = bound(o.z, limit + r, 3 - r);
  const pad = r + jamb(p);
  if (Math.abs(o.x) > 3 - r) {
    for (const [a, b] of [
      [-19, -24],
      [-45, -51],
    ]) {
      if (o.z < a + pad && o.z > b - pad) {
        if (oldZ >= a + pad) o.z = a + pad;
        else if (oldZ <= b - pad) o.z = b - pad;
        else o.x = bound(oldX, -3 + r, 3 - r);
      }
    }
  }
  const span = width(o.z, pad) - r;
  o.x = bound(o.x, -span, span);
  for (const rock of obstacles(p.vaultId)) {
    const dx = o.x - rock.x,
      dz = o.z - rock.z,
      d = Math.hypot(dx, dz);
    if (d < r + 0.64) {
      o.x = rock.x + (d ? dx / d : 0) * (r + 0.64);
      o.z = rock.z + (d ? dz / d : 1) * (r + 0.64);
    }
  }
  if (Math.abs(o.x) < 0.8 + r && Math.abs(o.z - reliquary.z) < 0.56 + r) {
    if (Math.abs(o.x) - 0.8 > Math.abs(o.z - reliquary.z) - 0.56) o.x = (o.x < 0 ? -1 : 1) * (0.8 + r);
    else o.z = reliquary.z + (o.z < reliquary.z ? -1 : 1) * (0.56 + r);
  }
}

// Sweep the camera independently from walking, with extra clearance in the
// high portals. The skinned traveler stays visible close to the back wall.
export function caveCamera(camera, p, yaw, pitch, zoom, followY) {
  const boss = p.combat.active && p.combat.vault === 'boss';
  const h = Math.max(p.y + 0.93, followY + 1.35) + (boss ? 0.44 : 0);
  const a = bound(pitch - (boss ? 0.065 : 0), -0.28, 0.95);
  const boom = Math.min(zoom + (boss ? 1.16 : 0), 10.4),
    dist = boom * Math.cos(a + 0.17);
  const offset = Math.min(0.9, 0.105 * dist) * Math.min(1, camera.aspect);
  const dx = Math.cos(yaw) * offset - Math.sin(yaw) * dist,
    dz = Math.sin(yaw) * offset + Math.cos(yaw) * dist;
  const dy = boom * Math.sin(a + 0.17);
  let fraction = 1;
  for (let k = 1; k <= 48; k++) {
    const t = k / 48,
      z = p.z + t * dz,
      x = p.x + t * dx,
      y = h + t * dy;
    if (
      z > 7.4 ||
      (z > 3.15 && Math.abs(x) > 2.65) ||
      z < -83.65 ||
      Math.abs(x) > width(z, 0.08 + jamb(p)) - 0.16 ||
      y < 0.42 ||
      (z < -18.7 && !gateOpen(p, false)) ||
      (z < -44.7 && !gateOpen(p, true)) ||
      (width(z, 1.3) === 3 && (y > 5.9 || Math.abs(x) > (p.combat.active ? 1.85 : 2.62))) ||
      (y < (p.vaultId === 'lake' ? 1.1 : 2.1) &&
        obstacles(p.vaultId).some((o) => Math.hypot(x - o.x, z - o.z) < 0.72))
    ) {
      fraction = Math.max(0.034, (k - 1) / 48);
      break;
    }
  }
  camera.position.set(p.x + dx * fraction, h + dy * fraction, p.z + dz * fraction);
  camera.rotation.set(-a, -yaw, 0, 'YXZ');
  return boom * fraction;
}
