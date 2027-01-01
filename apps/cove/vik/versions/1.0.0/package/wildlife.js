import { dens } from './hunts.js';
import { selectArm } from './wardrobe.js';
import { flightPose } from './drake-flight.js';
import { islandHeight } from './isle.js';
import { siteAt, sites, tower } from './valley.js';
import { region } from './highlands.js';
const { sin, cos, hypot, atan2, min, max, abs, PI } = Math;
const tau = 2 * PI;
const blend = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const range = (a, b) => hypot(a.x - b.x, a.z - b.z);
export const bearing = (a, b) => atan2(b.x - a.x, a.z - b.z);
export const difference = (a) => atan2(sin(a), cos(a));
const near = (p, x, z, r) => abs(p.x - x) < r && abs(p.z - z) < r;
export function inHabitat(p, a, margin = 0) {
  const radius = a.id === 'whale' ? 590 : a.id === 'dragon' ? 326 : a.id === 'giant' ? 226 : a.id === 'serpent' ? 145 : 99;
  return near(p, a.homeX, a.homeZ, radius + margin);
}
export const den = { x: 232, z: -1660 };
export const finds = [
  { id: 'bow', x: -53, z: -128.5 },
  { id: 'axe', x: -19, z: -32 },
  { id: 'spear', x: 24, z: -74 },
  { id: 'scale', x: 215, z: -1660 },
];
export const species = [
  'dragon',
  'whale',
  'giant',
  'stag',
  'serpent',
  'guardian',
  'wolf',
  'eagle',
  ...dens.map((d) => d.young),
];
export const signs = [
  'sleep',
  'drink',
  'soar',
  'warn',
  'hunt',
  'graze',
  'dive',
  'stalk',
  'roam',
  'rest',
  'guard',
  'flee',
  'swim',
  'search',
];
export const weapons = ['sword', 'bow', 'spear', 'axe'];
export const cover = [
  [220, -1666, 3.4, 8],
  [219, -1654, 3, 7],
  [210, -1654, 3, 7],
  [210, -1666, 3, 8],
  [246, -1650, 2.8, 5.5],
  [257, -1669, 2.6, 4],
  [229, -1679, 2.6, 6],
  [208, -1672, 3, 8],
];
export function sheltered(p) {
  return p.x < 219.6 && p.x > 204 && abs(p.z + 1660) < 5;
}
export function recoverWild(p, save) {
  const records = {};
  for (const id of species) {
    const r = save?.journal?.[id];
    if (!r || !Number.isFinite(r.x) || !Number.isFinite(r.z) || !Array.isArray(r.notes)) continue;
    records[id] = {
      x: r.x,
      z: r.z,
      ...(typeof r.place === 'string' ? { place: r.place } : {}),
      notes: [...new Set(r.notes.filter((n) => signs.includes(n) || n === 'seen'))],
    };
  }
  const gear = weapons.filter((id) => id === 'sword' || save?.gear?.includes?.(id));
  const arm = gear.includes(save?.arm) ? save.arm : 'sword';
  const w = (p.wild = {
    gear,
    arm,
    records,
    scale: save?.scale === true,
    slain: save?.slain === true,
    clock: Number.isFinite(save?.season) ? save.season : 0,
    denDelay: Number.isFinite(save?.denDelay) ? save.denDelay : 0,
    seals: Array.isArray(save?.seals) ? [...new Set(save.seals.filter((i) => i === 0 || i === 1))] : [],
    wood: !!save?.wood,
    fish: !!save?.fish,
    rope: !!save?.rope,
    animals: [],
    bolts: [],
    watch: null,
    studied: 0,
    notice: '',
    dirty: false,
    rider: '',
    whaleDeparted: false,
    whaleJump: 0,
    leavingWhale: false,
    ready: false,
    prompt: null,
    aim: 0,
    shield: 0,
    cool: 0,
    shotWait: 0,
    enemy: null,
    lastNoise: null,
    returnPoint: null,
  });
  function make(id, x, z, hp, eye, radius) {
    const a = {
      id,
      x,
      z,
      homeX: x,
      homeZ: z,
      y: 0,
      yaw: 0,
      hp,
      maxHp: hp,
      eye,
      radius,
      mode: 'rest',
      age: 0,
      cool: 0,
      blink: 0,
      visible: false,
    };
    w.animals.push(a);
    return a;
  }
  w.drake = make('dragon', 232, -1660, w.slain ? 0 : 44, 1.2, 3.8);
  w.whale = make('whale', 448, -1380, 1, 0, 4);
  w.giant = make('giant', -215, -48, 1, 9, 2);
  w.deer = make('stag', 334, -1628, 1, 1, 1);
  w.serpent = make('serpent', 67, -77, 1, 2, 2);
  w.eagle = make('eagle', -168, 787, 5, 1, 1.35);
  w.pack = [0, 1, 2].map((i) => make('wolf', 73 + i * 6, -875 + i * 3, 4, 0.74, 1));
  p.combat.field = false;
  p.combat.arm = arm;
  p.combat.block = false;
  p.combat.charge = 0;
}
export function chronicle(p) {
  const w = p.wild;
  if (!w) return {};
  return {
    journal: Object.keys(w.records).length ? w.records : undefined,
    gear: w.gear,
    arm: w.arm,
    scale: w.scale,
    slain: w.slain,
    season: Math.floor(w.clock / 3) * 3,
    denDelay: w.denDelay || undefined,
    seals: w.seals,
    wood: w.wood,
    fish: w.fish,
    rope: w.rope,
  };
}
export function record(p, a, note) {
  const w = p.wild,
    id = a.beast ?? a.id;
  let r = w.records[id];
  if (!r) {
    const i = siteAt(p.x, p.z, p.y);
    const place = a.beast ? p.combat.cache.place :
      id === 'dragon'
        ? 'Skard'
        : id === 'guardian'
          ? 'The Old Orrery'
          : i >= 0
            ? sites[i][0]
            : region(p.x, p.z, p.y);
    r = w.records[id] = { place, x: Math.round(a.x), z: Math.round(a.z), notes: [] };
  }
  if (!signs.includes(note) || r.notes.includes(note)) return;
  r.notes.push(note);
  w.dirty = true;
  if (!p.combat.active) w.notice = r.notes.length === 1 ? 'New field sketch' : 'New observation';
  w.last = id;
}
function mode(a, m) {
  if (a.mode !== m) {
    a.mode = m;
    a.age = 0;
  }
}
function position(a, x, y, z, yaw) {
  a.yaw = yaw ?? (hypot(x - a.x, z - a.z) > 0.00001 ? atan2(x - a.x, a.z - z) : a.yaw);
  a.x = x;
  a.y = y;
  a.z = z;
}
function walk(a, x, z, s, dt, h) {
  const step = min(1, (dt * s) / max(0.01, hypot(x - a.x, z - a.z)));
  x = a.x + (x - a.x) * step;
  z = a.z + (z - a.z) * step;
  position(a, x, h(x, z), z);
}
export function disturb(p, a) {
  if (!a?.hp || !['wolf', 'dragon', 'eagle'].includes(a.id)) return;
  const c = p.combat,
    w = p.wild;
  if (c.active && !c.field) return;
  if (!c.field) {
    c.active = c.field = true;
    c.hp = c.maxHp;
    c.atAltar = false;
    a.lost = 0;
    w.shield = 0;
    w.enemy = a;
    w.ready = true;
    w.strikes = 0;
    w.notice =
      a.id === 'dragon' ? 'Take cover behind the basalt!' : 'Keep moving. Block just before impact.';
  }
  a.angry = true;
  mode(a, 'hunt');
  a.cool = 0.5;
  if (a.id === 'wolf') for (const b of w.pack) if (!b.retired) b.angry = true;
}
export function calm(p) {
  const w = p.wild,
    c = p.combat;
  c.field = c.active = false;
  c.focus = null;
  c.action = 'idle';
  c.progress = 0;
  c.hp = c.maxHp;
  w.enemy = null;
  w.ready = false;
  w.aim = 0;
  w.bolts = [];
  w.safe = 4;
  for (const a of w.animals) {
    if (a.angry && a === w.drake) a.returning = true;
    a.angry = false;
    a.casting = 0;
    a.flame = 0;
    a.aim = null;
    a.temper = 0;
    a.recover = 0;
  }
}
export function wound(p, a, power) {
  if (!a.hp || a.retired) return;
  if (!a.angry) disturb(p, a);
  a.hp = max(0, a.hp - power);
  a.blink = 0.24;
  p.combat.events.push({ kind: 'hit', x: a.x, y: a.y + a.eye, z: a.z });
  if (!a.hp) {
    if (a.id === 'dragon') {
      p.wild.slain = true;
      p.wild.dirty = true;
      p.wild.notice = 'The valley falls quiet.';
    } else {
      a.retired = true;
      a.hp = 1;
      mode(a, 'flee');
    }
    if (a.id !== 'wolf' || p.wild.pack.filter((e) => !e.retired).length < 2) calm(p);
  }
}
function warning(p, a, dt, at, limit) {
  if (a.angry || a.retired || p.wild.safe > 0) return;
  a.temper = max(0, (a.temper || 0) + (at ? dt : -dt * 3));
  if (a.temper > limit) disturb(p, a);
  else if (a.temper > 0 && at) {
    if (a.temper <= dt * 1.5) {
      p.wild.notice = 'Back away slowly.';
      p.combat.events.push({ kind: 'growl' });
    }
    mode(a, 'warn');
    a.yaw += difference(bearing(a, p) - a.yaw) * min(1, dt * 1.7);
  }
}

// Keep the shoulders planted. Measure the turn from the base of the
// neck and hold the last gaze briefly if the traveler steps behind cover.
function watchDen(p, a, dt, clear) {
  const gap = range(a, p);
  const visible =
    gap < (a.attentive ? 28 : 25) && abs(p.y - a.y) < 9 && !sheltered(p) && !p.flight && clear(a, p, 0.12);
  if (visible) {
    a.attentive = 0.86;
    const angle = difference(bearing(a, p) - a.yaw);
    const forward = gap * cos(angle) - 3.2,
      side = gap * sin(angle);
    const relative = atan2(side, forward);
    // Allow a glance over the shoulder without reversing the neck
    // each time the observer crosses the tail.
    if (abs(relative) < 2.79 || !a.turn) a.turn = max(-1.39, min(1.39, relative));
    a.sightHeight = p.y + 1.55 - a.y;
    a.sightRange = hypot(side, forward);
  } else a.attentive = max(0, (a.attentive || 0) - dt);
  a.wake = max(0, min(1, (a.wake || 0) + dt * (a.attentive ? 1 / 2.82 : -1 / 3.68)));
  if (a.wake >= 0.98) a.stirred = true;
  if (!a.wake) a.turn = 0;
}
function flyDragon(p, a, dt, h, clear, hurt) {
  const w = p.wild,
    t = (w.clock - w.denDelay) % 98;
  if (!a.angry) {
    if (a.mode === 'warn' && a.temper > 0) {
      warning(p, a, dt, range(a, p) < 14 && !sheltered(p) && !p.flight, 3.4);
      if (a.temper > 0) {
        w.denDelay += dt;
        return;
      }
    }
    if (a.mode === 'warn') a.returning = true;
    const { x, y, z, yaw } = a;
    const state = flightPose(a, t, h, p);
    // Resume a disrupted migration without snapping back to the route.
    if (a.returning) {
      const span = hypot(x - a.x, y - a.y, z - a.z),
        turn = difference(a.yaw - yaw);
      const step = min(1, (dt * (a.air > 0.5 ? 19 : 5)) / max(0.001, span));
      a.x = x + (a.x - x) * step;
      a.z = z + (a.z - z) * step;
      a.y = max(h(a.x, a.z) + 4.32, y + (a.y - y) * step);
      a.yaw = yaw + max(-dt * 1.6, min(dt * 1.6, turn));
      a.air = max(a.air, blend((a.y - h(a.x, a.z) - 4.32) / 7));
      a.returning = span > 0.08 || abs(turn) > 0.02;
      if (a.returning) {
        w.denDelay += dt;
        mode(a, a.air > 0.35 ? 'soar' : 'roam');
        return;
      }
    }
    const denRest = state === 'sleep' && a.spread < 0.12;
    if (denRest) {
      watchDen(p, a, dt, clear);
      // Hold an undisturbed nap at the end of the rest interval.
      // Only the den clock pauses. Once roused the route runs normally.
      if (t >= 19.25 && t < 25.1 && !a.stirred && (t >= 24.98 || a.wake < 0.04)) w.denDelay += dt;
    } else {
      a.attentive = a.turn = 0;
      a.wake = state === 'sleep' && a.timeLeft > 0 ? 1 : 0;
      a.stirred = false;
    }
    mode(a, state);
    if (
      state !== 'soar' &&
      a.spread < 0.12 &&
      range(a, p) < 15 &&
      abs(p.y - a.y) < 7 &&
      !p.flight &&
      !p.mounted &&
      !sheltered(p) &&
      clear(a, p, 0.12)
    ) {
      if (range(a, p) < 11.4) {
        a.stirred = true;
        warning(p, a, dt, true, 3.4);
      } else {
        mode(a, 'guard');
        if (!denRest) a.yaw = bearing(a, p);
      }
    }
    return;
  }
  a.wake = a.attentive = a.turn = 0;
  w.denDelay += dt;
  a.pivot = a.drive = a.crouch = a.bellow = a.pitch = a.bank = a.spread = 0;
  a.flightAge = a.timeLeft = undefined;
  a.stroke = sin(t * 3.1);
  a.pressure = -cos(t * 3.1);
  const hidden = sheltered(p) || !clear(a, p, 0.18);
  const d = range(a, p);
  a.lost = hidden ? (a.lost || 0) + dt : 0;
  if (!hidden) {
    a.lastX = p.x;
    a.lastZ = p.z;
  }
  if (d > 91 || a.lost > 5.5 || range(p, den) > 154) {
    calm(p);
    return;
  }
  const tx = a.lastX ?? p.x,
    tz = a.lastZ ?? p.z;
  const airborne = w.strikes % 3 === 2;
  a.recover = max(0, (a.recover || 0) - dt);
  const lift = airborne ? 10 : 0;
  const fy = h(a.x, a.z) + 4.32 + lift;
  a.y += max(-dt * 14, min(dt * 10, fy - a.y));
  a.air = blend((a.y - h(a.x, a.z) - 4.32) / 6);
  if (a.casting > 0 || a.flame > 0) {
    a.casting -= dt;
    if (a.casting <= 0 && !a.flame) {
      a.flame = 1.35;
      p.combat.events.push({ kind: 'roar' });
    }
    if (a.flame > 0) {
      a.flame = max(0, a.flame - dt);
      if (!hidden && d < 36 && abs(difference(bearing(a, p) - a.yaw)) < 0.23 && abs(p.y - a.y) < 21)
        hurt(a, 5, true);
      if (!a.flame) {
        a.casting = 0;
        a.cool = 3;
        a.recover = 2.5;
        w.strikes++;
      }
    }
    return;
  }
  a.yaw += difference(atan2(tx - a.x, a.z - tz) - a.yaw) * min(1, dt * 3.1);
  mode(a, hidden ? 'search' : a.recover ? 'rest' : 'hunt');
  if (!a.recover && d > (airborne ? 21 : 15)) {
    a.x += sin(a.yaw) * dt * 7;
    a.z -= cos(a.yaw) * dt * 7;
  }
  if (!hidden && a.cool <= 0 && d < 31 && a.y - fy < 4) {
    a.casting = 1.58;
    a.flame = 0;
    a.yaw = bearing(a, p);
    p.combat.events.push({ kind: 'growl' });
    if (airborne) {
      p.vx += sin(a.yaw) * 6;
      p.vz -= cos(a.yaw) * 6;
    }
  }
}
export function rideWild(p) {
  const w = p.wild;
  if (w.rider) {
    p.grounded = false;
    p.flight = p.glide = !!p.canGlide;
    p.vy = 2;
    if (w.rider === 'whale') {
      // Jump over the flank nearest the player's chosen direction. Gliding
      // straight ahead would put the traveller inside the moving whale.
      const turn = difference((w.rideView ?? p.yaw) - w.whale.yaw);
      p.yaw = w.whale.yaw + (turn < 0 ? -1 : 1) * max(1.1, min(2.04, abs(turn)));
      w.whaleJump = 0.8;
      w.leavingWhale = true;
      p.vy = 12;
    }
    w.rider = '';
    w.safe = 2;
    return true;
  }
  if (!['whale', 'giant'].includes(w.prompt)) return false;
  w.rider = w.prompt;
  w.prompt = null;
  if (w.rider === 'whale') {
    // Boarding during the island stop starts a new trip, even if the
    // previous passenger just landed at the same spot.
    w.whaleDeparted = false;
    w.notice = 'Ride with the cloud whale. Jump off to glide.';
  }
  p.grounded = false;
  p.flight = p.glide = p.island = false;
  p.wings = 0;
  p.speed = p.vy = p.vx = p.vz = 0;
  w.ready = false;
  return true;
}
function pack(p, w, dt, h, hurt, clear) {
  const { pack } = w;
  const t = w.clock;
  for (let i = 0; i < 3; i++) {
    const a = pack[i],
      d = range(a, p),
      f = bearing(p, a);
    if (a.retired || (w.ready && w.arm === 'axe' && w.wood && a.angry)) {
      mode(a, 'flee');
      walk(a, a.homeX - 29, a.homeZ - 9, 6, dt, h);
      continue;
    }
    if (!a.angry) {
      const close = d < 22 && !p.mounted && !p.flight && clear(a, p);
      if (close && d < 12 && w.safe <= 0) {
        if (a.mode !== 'warn') p.combat.events.push({ kind: 'growl' });
        mode(a, 'warn');
        a.yaw = f + PI;
        if (a.age > 2.8 || d < 4) disturb(p, a);
      } else {
        mode(a, close ? 'stalk' : 'roam');
        walk(a, a.homeX + sin(t * 0.27 + i) * 5, a.homeZ + cos(t * 0.23 + i) * 6, 2, dt, h);
        if (close) a.yaw = f + PI;
      }
      continue;
    }
    if (a.aim) {
      a.aim.t += dt;
      if (a.aim.t > 0.74) walk(a, a.aim.x, a.aim.z, 15, dt, h);
      if (a.aim.t > 1.18) {
        if (range(a, p) < 2.1 && clear(a, p)) hurt(a, 1);
        a.aim = null;
        a.cool = 3.2;
        w.strikes++;
        mode(a, 'rest');
      }
    } else {
      const lead = pack.filter((b) => !b.retired);
      const hunter = lead[w.strikes % lead.length] === a;
      const angle = p.yaw + (i === 1 ? 2 : -2);
      if (hunter && a.cool <= 0 && d < 5.4 && clear(a, p)) {
        a.aim = { x: p.x, z: p.z, t: 0 };
        mode(a, 'warn');
        a.yaw = f + PI;
        p.combat.events.push({ kind: 'warn' });
      } else {
        mode(a, 'hunt');
        walk(
          a,
          hunter ? p.x : p.x + sin(angle) * 5,
          hunter ? p.z : p.z - cos(angle) * 5,
          hunter ? 4.4 : 3.4,
          dt,
          h,
        );
        a.yaw = bearing(a, p);
      }
    }
  }
  if (w.enemy?.id === 'wolf' && (!near(p, 80, -872, 33) || (w.arm === 'axe' && w.wood && w.ready))) calm(p);
}
// Called by the ten-Hz observation scan after its distance and bearing filters.
// Start at the lens so a wall between the camera and the traveller also counts.
export function inSketchView(camera, animal, reach, height, obstructed, cliff) {
  if (!camera.layers.isEnabled(0)) return false;
  const eye = camera.position;
  const point = eye.clone().set(animal.x, animal.y + animal.eye, animal.z);
  const distance = eye.distanceTo(point);
  if (distance > reach) return false;
  const dx = point.x - eye.x, dy = point.y - eye.y, dz = point.z - eye.z;
  point.project(camera);
  if (!(abs(point.x) <= 1 && abs(point.y) <= 1 && abs(point.z) <= 1)) return false;
  const steps = Math.ceil(distance / 0.7);
  for (let i = 0; i < steps; i++) {
    const u = i / steps;
    const x = eye.x + dx * u, y = eye.y + dy * u, z = eye.z + dz * u;
    const ground = height(x, z);
    if (y < ground || obstructed(x, z, y, ground) || cliff?.(x, z, y)) return false;
    if (y < 12.8 && max(abs(x - tower[0]), abs(z - tower[1])) < 1.82) return false;
  }
  return true;
}

export function wildlife(p, dt, yaw, h, clear, hurt, obstructed) {
  const w = p.wild,
    c = p.combat;
  const t = (w.clock += dt);
  w.safe = max(0, (w.safe || 0) - dt);
  if (w.whaleJump > 0) w.whaleJump = p.flight ? max(0, w.whaleJump - dt) : 0;
  if (c.field && (p.mounted || p.onLake || p.flight || p.speaker || p.rideState !== 'foot')) calm(p);
  const { drake, whale, giant, deer, serpent, eagle } = w;
  for (const a of w.animals) {
    a.visible =
      !!a.hp &&
      (a.angry ||
        w.rider === a.id ||
        inHabitat(p, a));
    if (!a.visible) continue;
    a.age += dt;
    a.cool -= dt;
    a.blink = max(0, a.blink - dt);
  }
  w.gust = 0;
  if (drake.visible) {
    flyDragon(p, drake, dt, h, clear, hurt);
    drake.floor = h(drake.x, drake.z);
    const gap = hypot(range(p, drake), p.y - drake.y);
    if (gap < 51) {
      const wake = drake.drive || 0;
      w.gust =
        (1 - blend((gap - 18) / 33)) *
        max(wake, (drake.pressure || 0) * drake.air, 0.34 * (drake.bellow || 0));
    }
  }
  if (drake.visible && drake.air > 0.35 && p.flight && range(p, drake) < 25 && abs(p.y - drake.y) < 18) {
    const wind = 0.8 + sin(p.time * 3.12);
    p.vy += wind * dt * 7;
    p.x += dt * 1.2 * cos(drake.yaw) * wind;
    p.z += dt * 1.2 * sin(drake.yaw) * wind;
  }
  if (whale.visible) {
    // A long stop at the glacier shoulder before the crossing.
    const cycle = t % 104;
    const u = blend((cycle - 23) / 34) - blend((cycle - 68) / 36);
    const arc = sin(PI * u);
    const x = 448 - u * 8 + arc * 77,
      z = -1380 - 393 * u;
    // Leave space for the belly and the flukes over the grassy island rim.
    const clearance = 8 * blend((u - 0.82) / 0.18);
    const y = 316 + u * 58 + arc * 58 + sin(t * 0.63) * 1.19 + clearance;
    whale.atIsland = u === 1;
    if (w.rider === 'whale' && u < 0.95) w.whaleDeparted = true;
    // Change course while hovering at each end of the crossing. On the
    // long traverse the flukes follow the tangent of the migration arc.
    const tangent = atan2(-8 + 77 * PI * cos(PI * u), 393);
    const turn = blend((cycle - 57) / 11),
      shore = blend((cycle - 16) / 8);
    const angle =
      cycle > 68
        ? tangent + PI - (PI / 2 + tangent) * blend((cycle - 97) / 7)
        : ((1 - shore) * PI) / 2 + shore * tangent + PI * turn;
    whale.roll = 0.17 * arc - 0.25 * sin(PI * turn);
    whale.pitch = 0.14 * sin(2 * PI * u) * (cycle > 68 ? -1 : 1) + sin(t * 0.63) * 0.026;
    position(whale, x, y, z, angle);
    if (w.rider === 'whale') w.rideView = yaw;
    mode(whale, arc < 0.05 ? 'rest' : 'soar');
  }
  if (w.leavingWhale && (!p.flight || range(p, whale) > 15)) w.leavingWhale = false;
  if (giant.visible) {
    const a = t * 0.061,
      x = -220 + sin(a) * 17,
      z = -60 + cos(a) * 23;
    const bearing = atan2(17 * cos(a), 23 * sin(a));
    position(giant, x, h(x, z), z, bearing);
    const beat = t * 1.34;
    const last = giant.stride;
    giant.stride = beat;
    giant.lift = 0.15 * cos(2 * beat) - 0.21 * max(0, cos(2 * beat)) ** 3;
    if (!giant.feet) giant.feet = [{}, {}];
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        phase = beat + i * PI;
      const heel = sin(phase),
        swing = max(0, heel);
      const stride = 1.43 * cos(phase);
      const fx = x + s * 1.82 * cos(bearing) - stride * sin(bearing);
      const fz = z + s * 1.82 * sin(bearing) + stride * cos(bearing);
      const foot = giant.feet[i];
      foot.height = h(fx, fz) - giant.y;
      foot.reach = stride;
      foot.raise = swing;
    }
    if (
      last !== undefined &&
      beat - last < 0.12 &&
      Math.floor(beat / PI) !== Math.floor(last / PI) &&
      range(p, giant) < 41
    ) {
      p.combat.events.push({ kind: 'footfall', force: 1 - blend(range(p, giant) / 41) });
    }
    mode(giant, cos(a) < -0.83 ? 'graze' : 'roam');
  }
  if (deer.visible) {
    const d = range(p, deer),
      scared =
        d < 8 ||
        (d < 23 && p.speed > 5) ||
        (w.lastNoise && t - w.lastNoise.time < 4 && range(deer, w.lastNoise) < 30);
    mode(deer, scared ? 'flee' : d < 18 ? 'guard' : 'graze');
    walk(
      deer,
      scared ? 309 : 334 + sin(t * 0.21) * 4,
      scared ? -1650 : -1628 + cos(t * 0.22) * 3,
      scared ? 6 : 1,
      dt,
      h,
    );
    if (deer.mode === 'guard') deer.yaw = bearing(deer, p);
  }
  if (serpent.visible) {
    const phase = t * 0.3,
      dive = blend((cos(t * 0.23) + 0.55) * 2);
    position(
      serpent,
      68 + 18 * sin(phase),
      -8.7 + dive * 8.07,
      -88 + 9 * cos(phase),
      atan2(18 * cos(phase), 9 * sin(phase)),
    );
    serpent.surface = dive;
    serpent.turn = sin(phase * 1.52) * 0.26;
    mode(serpent, dive < 0.8 ? 'dive' : 'swim');
  }
  if (w.pack.some((a) => a.visible)) pack(p, w, dt, h, hurt, clear);
  if (eagle.visible) {
    const a = eagle,
      base = h(a.homeX, a.homeZ);
    if (a.retired) {
      a.y += dt * 7;
      a.x += dt * 8;
      a.visible = a.y < base + 62;
    } else if (!a.angry) {
      if (near(p, a.homeX, a.homeZ, 6) && !p.flight && !p.mounted) {
        position(a, a.homeX, base + 3, a.homeZ, bearing(a, p));
        warning(p, a, dt, true, 3);
      } else {
        a.temper = 0;
        mode(a, 'soar');
        position(a, a.homeX + sin(0.43 * t) * 11, base + 11 + 3 * sin(t), a.homeZ + cos(0.43 * t) * 9);
      }
    } else if (!near(p, a.homeX, a.homeZ, 32)) {
      calm(p);
    } else {
      if (!a.aim && a.cool < 0) {
        a.aim = { x: p.x, z: p.z, t: 0 };
        mode(a, 'warn');
        p.combat.events.push({ kind: 'warn' });
      }
      if (a.aim) {
        a.aim.t += dt;
        if (a.aim.t > 0.95) {
          mode(a, 'hunt');
          walk(a, a.aim.x, a.aim.z, 22, dt, () => max(p.y + 1, a.y - 15 * dt));
        }
        if (a.aim.t > 2) {
          if (range(p, a) < 2.4) hurt(a, 2);
          a.aim = null;
          a.cool = 2.4;
        }
      } else position(a, a.x + dt * 3, min(base + 11, a.y + dt * 6), a.z - dt * 3, bearing(a, p));
    }
  }
  if (w.rider) {
    const a = w[w.rider];
    p.x = a.x;
    p.z = a.z;
    p.y = a.y + (a === whale ? 4.08 : 12.08 + (a.lift || 0));
    p.yaw = a.yaw;
    if (a === whale && w.whaleDeparted && whale.atIsland) {
      p.x = 440;
      p.z = -1784;
      p.y = islandHeight(p.x, p.z);
      p.grounded = p.island = p.canGlide = true;
      w.rider = '';
      w.notice = 'A quiet landing';
      w.dirty = true;
    }
  }
  if (c.field && w.enemy?.id === 'dragon' && p.combat.action !== 'down' && range(p, den) > 157) calm(p);
  // Study the nearest visible animal under the player's gaze. Looking away
  // cancels a half-finished observation. Entries contain only witnessed actions.
  w.scan = (w.scan || 0) - dt;
  if (w.scan > 0) return;
  w.scan = 0.1;
  let focus = null,
    best = Infinity;
  for (const a of [...w.animals, ...c.enemies]) {
    if (a.beast && a.alpha) continue;
    if ((!a.visible && a.id !== 'guardian') || !a.hp || a.retired) continue;
    const d = range(p, a),
      dy = a.y + a.eye - p.y - 1;
    const reach = a === whale ? 134 : a === drake ? 100 : a === giant ? 74 : a === serpent ? 58 : 37;
    if (d > reach || abs(dy) > reach * 0.8 || (a === serpent && a.y < -3)) continue;
    const turn = abs(difference(bearing(p, a) - yaw));
    if (
      !(a === drake && w.following) &&
      ((d > 3 && turn > 0.62) || abs(atan2(dy, d) - (-w.pitch || 0)) > 0.87)
    )
      continue;
    if (a === drake && sheltered(p)) continue;
    if (turn * 23 + d >= best) continue;
    if (p.camera?.isPerspectiveCamera) {
      if (!inSketchView(p.camera, a, reach, h, obstructed, w.cliff)) continue;
    } else if (d > 8 && a !== whale && a !== eagle && a !== serpent) {
      let obscured = false;
      for (let i = 2; i < d - 2; i += 2) {
        const u = i / d,
          x = p.x + (a.x - p.x) * u,
          z = p.z + (a.z - p.z) * u;
        if (h(x, z) > p.y + 2 + u * dy) {
          obscured = true;
          break;
        }
      }
      if (obscured) continue;
    }
    focus = a;
    best = turn * 23 + d;
  }
  const note =
    focus?.id === 'guardian'
      ? { cast:'warn', sleep: 'sleep', windup: 'warn', stalk: 'stalk', recover: 'rest', pounce: 'hunt' }[focus.state] ||
        'guard'
      : focus?.mode;
  if (focus !== w.watch || note !== w.note) w.studied = 0;
  w.watch = focus;
  w.note = note;
  if (focus && (w.studied += 0.1) > 1.45) record(p, focus, note);
}
export function wildPrompt(p) {
  const w = p.wild;
  if (w.rider) return 'leave';
  if (p.speaker || p.mounted || p.onLake || p.rideState !== 'foot') return null;
  if (
    !p.combat.active &&
    p.canGlide &&
    !w.leavingWhale &&
    range(p, w.whale) < 13 &&
    abs(p.y - w.whale.y) < 17 &&
    w.whale.visible
  )
    return 'whale';
  if (p.flight || !p.grounded || p.island) return null;
  if (!p.combat.active && w.giant.visible && range(p, w.giant) < 8.8) return 'giant';
  return (
    finds.find((o) => !(o.id === 'scale' ? w.scale : w.gear.includes(o.id)) && range(p, o) < 3.2)?.id ||
    null
  );
}
export function collectWild(p) {
  const w = p.wild,
    id = wildPrompt(p);
  if (!id) return false;
  if (['whale', 'giant', 'leave'].includes(id)) {
    w.prompt = id;
    return rideWild(p);
  }
  if (id === 'scale') {
    w.scale = true;
    w.notice = 'Ember scale · One breath shield per encounter';
  } else {
    w.gear.push(id);
    selectArm(p, id);
    w.ready = true;
    w.notice = 'Weapon found · Open the pack for techniques';
  }
  p.combat.events.push({ kind: 'relic' });
  w.dirty = true;
  return true;
}
