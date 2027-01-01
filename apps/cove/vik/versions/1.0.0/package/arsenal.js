import { selectArm } from './wardrobe.js';
import { range, bearing, difference, wound } from './wildlife.js';
const { sin, cos, abs, max } = Math;
export const fixtures = [
  { id: 'wood', x: -28, z: -27, eye: 0.63, radius: 0.86 },
  { id: 'fish', x: 39, z: -71, eye: 0, radius: 1.23 },
  { id: 'rope', x: -48, z: -128, eye: 1.2, radius: 0.67 },
  { id: 'bell', x: 383, z: -2083, eye: 2, radius: 0.85, n: 0 },
  { id: 'bell', x: 400, z: -2086, eye: 2, radius: 0.85, n: 1 },
];
export const canDraw = (p) =>
  p.grounded &&
  p.rideState === 'foot' &&
  !p.island &&
  !p.wild.rider &&
  !p.onLake &&
  !p.speaker &&
  !p.flight;
export function equipArm(p, id) {
  const w = p.wild,
    c = p.combat;
  if (!w.gear.includes(id) || !canDraw(p) || c.action !== 'idle') return false;
  selectArm(p,id);
  w.ready = true;
  w.dirty = true;
  w.aim = 0;
  c.charge = 0;
  c.block = false;
  return true;
}
export function toggleArm(p) {
  if (p.combat.active || !canDraw(p)) return;
  p.wild.ready = !p.wild.ready;
  p.wild.aim = p.combat.charge = 0;
}
export function aiming(p, yaw, pitch = 0) {
  const w = p.wild,
    c = p.combat;
  let best = null,
    score = 1e3;
  for (const a of [...w.animals, ...c.enemies, ...fixtures]) {
    if (
      a.homeX !== undefined &&
      (!a.hp ||
        a.retired ||
        (a.id !== 'guardian' && (!a.visible || !['dragon', 'wolf', 'eagle'].includes(a.id))))
    )
      continue;
    if ((a.id === 'bell' && (c.cleared || w.seals.includes(a.n))) || w[a.id] === true) continue;
    const d = range(a, p);
    if (d > 83) continue;
    const side = abs(difference(bearing(p, a) - yaw)),
      vert = abs(Math.atan2(a.y + a.eye - p.y - 1.3, d) + pitch);
    if (side > 0.285 + (a.radius || 1) / max(3, d) || vert > 0.6) continue;
    const s = side + 0.58 * vert + d * 0.0014;
    if (s < score) {
      score = s;
      best = a;
    }
  }
  return best;
}
export function launch(p, yaw, charge, h) {
  const w = p.wild,
    kind = w.arm;
  const target = aiming(p, yaw, w.pitch),
    d = target ? range(p, target) : 45;
  const speed = (kind === 'spear' ? 23 : 31) + charge * 24;
  const flight = max(0.08, d / speed),
    x = p.x,
    y = p.y + 1.36,
    z = p.z;
  const dir = target ? bearing(p, target) : yaw;
  const rise = target ? target.y + target.eye - y : -Math.tan(w.pitch || 0) * d;
  const vy = target ? rise / flight + 5 * flight : rise / flight;
  w.bolts.push({
    kind,
    x,
    y,
    z,
    vx: sin(dir) * speed,
    vy,
    vz: -cos(dir) * speed,
    life: 2.7,
    power: kind === 'spear' ? 5 : charge > 0.76 ? 3 : 1,
    hostile: false,
  });
  p.yaw = dir;
  w.shotWait = kind === 'spear' ? 1.6 : 0.48;
  w.aim = p.combat.charge = 0;
  p.combat.events.push({ kind: 'loose' });
}
export function fixture(p, a, arm, finish) {
  const w = p.wild;
  if (a.id === 'bell') {
    if (w.seals.includes(a.n) || p.combat.cleared) return;
    w.seals.push(a.n);
    w.notice = 'A second bell answers across the court.';
    if (w.seals.length === 2) {
      w.notice = 'The watch is over.';
      finish();
    }
  } else if (a.id === 'fish' && arm === 'spear') {
    if (!w.fish) {
      p.combat.hp++;
      p.combat.maxHp++;
    }
    w.fish = true;
    w.notice = 'Lake trout · An extra heart';
  } else if (a.id === 'wood' && arm === 'axe') {
    w.wood = true;
    w.notice = 'Pine torch · Draw your axe to deter wolves';
  } else if (a.id === 'rope' && ['sword', 'bow'].includes(arm)) {
    w.rope = true;
    w.notice = 'A climbing rope · Jump higher';
  } else return;
  w.dirty = true;
  p.combat.events.push({ kind: 'relic' });
}
export function bolts(p, dt, h, objects, hurt, hit, finish) {
  const w = p.wild,
    c = p.combat;
  for (let i = w.bolts.length - 1; i >= 0; i--) {
    const b = w.bolts[i];
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    b.vy -= dt * 10;
    let stop = b.life <= 0 || b.y < h(b.x, b.z) - 0.03;
    if (!stop && b.hostile) {
      if (range(p, b) < 0.72 && abs(p.y + 1 - b.y) < 1) {
        hurt(b.source, 1);
        stop = true;
      }
    } else if (!stop) {
      for (const a of [...fixtures, ...c.enemies, ...w.animals]) {
        if (
          a.homeX !== undefined &&
          (!a.hp ||
            a.retired ||
            (a.id !== 'guardian' && (!a.visible || !['dragon', 'wolf', 'eagle'].includes(a.id))))
        )
          continue;
        if (range(b, a) > a.radius || abs(b.y - a.y - a.eye) > a.radius + 0.32) continue;
        if (a.id === 'guardian') hit(a, b.power, true);
        else if (a.homeX === undefined) fixture(p, a, b.kind, finish);
        else wound(p, a, b.power);
        stop = true;
        break;
      }
    }
    if (!stop && objects.obstructed(b.x, b.z, b.y, h(b.x, b.z))) stop = true;
    if (stop) {
      if (!b.hostile) {
        w.lastNoise = { x: b.x, z: b.z, time: w.clock };
        c.events.push({ kind: 'tick' });
      }
      w.bolts.splice(i, 1);
    }
  }
}
export function prepareFixtures(h) {
  for (const f of fixtures) f.y = f.id === 'fish' ? 0 : h(f.x, f.z);
}
