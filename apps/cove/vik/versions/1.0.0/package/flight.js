import {fireLift} from './elements.js';
import {easternWinds} from './frontier.js';
import { hotWinds } from './peninsula.js';
import { basinShift, catchShelf, roadY, frostZ } from './wonders.js';
import { peakLocal, peakPoint } from './sleeper.js';
import { catchShoulder, keepClear, landInLee } from './longwalk.js';
import { clamp, smooth, tower } from './valley.js';
import { waterline } from './hinterland.js';
import { fallAt, spillways } from './highlands.js';
import { clearIsland, islandHeight, islandBottom } from './isle.js';
import { breezeAt } from './weather.js';

const { sin, cos, hypot, exp, min, max, abs } = Math;
const ease = (rate, dt) => 1 - exp(-rate * dt);

// An unmarked cairn below the middle waterfall. Its updraft offers a first
// flight in whichever direction the traveler has approached on foot.
export const featherStone = { x: -222, z: -436 };

export function canTakeFeather(p) {
  return (
    !p.canGlide &&
    p.grounded &&
    p.rideState === 'foot' &&
    !p.speaker &&
    !p.onLake &&
    hypot(p.x - featherStone.x, p.z - featherStone.z) <= 3.1
  );
}

export const hornCooldown = 18;
export const hornLife = 7;

export function hornReady(p) {
  return Boolean(
    !p.inVault &&
    p.canGlide &&
    p.equipped?.includes('horn') &&
    p.rideState === 'foot' &&
    !p.wild?.rider &&
    !p.mounted &&
    !p.speaker &&
    !p.onLake &&
    !p.climbing &&
    !p.ringing &&
    !p.combat?.active &&
    p.time - (p.hornTime ?? -100) >= hornCooldown - 1e-8,
  );
}

// The wind stays where it was called, even when invoked in free fall.
// Opening the scarf here catches the traveler before the next landing test.
export function blowHorn(p) {
  if (!hornReady(p)) return false;
  p.hornTime = p.time;
  p.hornLift = { x: p.x, z: p.z, base: p.y, top: p.y + (p.equipped.includes("reed")?145:95), life:p.equipped.includes("reed")?hornLife+3.3:hornLife,r: 15, summoned: true };
  p.flight = p.glide = true;
  p.island = p.grounded = p.windTrail = false;
  p.windSource = null;
  p.vy = max(4.5, p.vy ?? 0);
  p.dive = 0;
  return true;
}

// Air speed in metres per second. A soft cap at the top of each column
// releases a centered glider with enough energy to clear the rim ahead.
const lookout = { x: -93, z: -368, r: 23, top: 186 },
  lakeshore = { x: 137, z: -167, r: 20, top: 143 },
  farm = { x: -98, z: -24, r: 19, top: 131 },
  ridge = { x: -223, z: -126, r: 23, top: 162 },
  pines = { x: -261, z: -293, r: 22, top: 177 };
export const thermals = [
  { x: 0, z: -18, r: 13, top: 92 },
  { x: 47, z: -81, r: 16, top: 127 },
  { x: -10, z: -234, r: 24, top: 156 },
  ...spillways.map((spill) => {
    const [r, a] = fallAt(spill, 1);
    return { x: r * sin(a), z: -70 - r * cos(a), r: 23, top: spill.top + 80 };
  }),
  { x: 109, z: -651, r: 32, top: 248 },
  { x: 102, z: -922, r: 32, top: 301 },
  { x: 300, z: -1119, r: 34, top: 465 },
  { x: -130, z: 710, r: 30, top: 265 },
  { x: 602, z: -82, r: 36, top: 217 },
  { x: 440, z: -1675, r: 36, top: 430 },
  { x: 391, z: -1764, r: 18, top: 236 },
  { x: 504, z: -1922, r: 18, top: 244 },
  { x: 391, z: -2086, r: 14, top: 366, orrery: true },
  lookout,
  lakeshore,
  farm,
  ridge,
  pines,
  ...hotWinds,
  ...easternWinds,
  { x: 479, z: -2190, r: 27, top: 414 },
  { x: 544, z: -2515, r: 30, top: 338 },
  { x: 656, z: -2703, r: 29, top: 332 },
  { x: 320, z: -2840, r: 31, top: 344 },
  { x: 523, z: -3184, r: 42, top: 560, elder: -1 },
  { x: 829, z: -3184, r: 42, top: 560, elder: 1 },
  { x: 530, z: -1922, r: 22, top: 444 },
  { x: 67, z: -1086, r: 15, top: 202 },
  { x: 285, z: -1866, r: 19, top: 365 },
  { x: 840, z: -2228, r: 18, top: 347 },
  { x: 1408, z: -3142, r: 23, top: 487 },
];

// A circuit of warm columns, with a short feeder from the high pasture.
// A lane only steers between lifts. It never adds altitude in open air.
const [pasture, belfry, pass] = thermals;
const falls = thermals[4];
export const valleyWind = new Map([
  [falls, lookout],
  [lookout, pass],
  [pass, lakeshore],
  [lakeshore, belfry],
  [belfry, farm],
  [farm, ridge],
  [ridge, pines],
  [pines, falls],
  [pasture, belfry],
]);

export function launchCeiling(c, height) {
  if (c.summoned) return c.top - 2.5;
  const taper = min(31, (c.top - max(height(c.x, c.z), waterline(c.x, c.z))) * 0.21);
  return c.top - taper - 4;
}

export function windSlope(c, height) {
  const next = valleyWind.get(c);
  const length = hypot(next.x - c.x, next.z - c.z);
  // Descend into the heart of the next column, keeping the valley in view.
  return clamp((launchCeiling(c, height) - launchCeiling(next, height) + 30) / length, 0.17, 0.38);
}

export function liftCenter(c, e) {
  return c.elder && e ? peakPoint(e, 153 * c.elder, 218) : c;
}
export function nearbyLift(x, z, combat, e) {
  return thermals.find((c) => {
    if (c.orrery && (!combat?.cleared || combat.replay)) return false;
    if (c.elder && !(e?.rise > 0.94)) return false;
    const a = liftCenter(c, e);
    return abs(x - a.x) < c.r && hypot(x - a.x, z - a.z) < c.r;
  });
}
export function insideIsle(x, y, z) {
  return y < islandHeight(x, z) && y > islandBottom(x, z);
}

export function createFlight(p, height, objects) {
  let leaving, speed, pitch, turning, diveArmed;
  let quiet, skipped, slope, horn;
  function release() {
    quiet = slope = 0;
    p.windTrail = false;
    p.windSource = null;
    p.shoulderWind = 0;
    p.followHerd = false;
    p.toRiver = false;
    frame = null;
    crossing = false;
  }
  function reset(onIsland, learned) {
    release();
    horn = null;
    skipped = null;
    leaving = null;
    speed = pitch = turning = 0;
    Object.assign(p, {
      // Older saves on the floating island must keep their way home.
      canGlide: learned === true || onIsland,
      featherTime: -100,
      hornTime: -100,
      hornLift: null,
      flight: false,
      glide: false,
      wings: 0,
      dive: 0,
      bank: 0,
      lift: 0,
      island: onIsland,
      skim: 0,
    });
  }
  function deploy() {
    if (!p.canGlide || p.grounded || p.rideState !== 'foot' || p.onLake || p.speaker) return;
    if (p.glide) release();
    if (p.shelf === 'street') return;
    p.shelf = '';
    p.glide = !p.glide;
    p.flight = true;
    p.island = false;
    if (p.glide) {
      diveArmed = false;
      speed = clamp(hypot(p.vx, p.vz), 8, 32);
      pitch = 0;
      turning = 0;
    }
  }
  function animate(dt) {
    if (p.hornLift && p.time - p.hornTime >= (p.hornLift.life??hornLife) - 1e-8) p.hornLift = null;
    p.wings = clamp(p.wings + (p.glide ? 3.15 : -4.7) * dt);
    if (!p.glide) {
      p.dive *= exp(-8 * dt);
      p.bank *= exp(-6 * dt);
      p.lift *= exp(-6 * dt);
    }
  }
  // Current is strongest in the middle. Centering in a rising column is
  // optional. Steering or pressing forward lets the traveler leave early.
  // Air pushed up the front of each shoulder carries its own momentum.
  // Work in the moving frame, then convert the next position into velocity
  // so the regular collision and touchdown code still handles every step.
  let crossing = false,
    frame = null;
  function ridgeWind(c, dt, steering) {
    const e = p.peak;
    if (steering || !e || e.rise < 0.94 || dt <= 0) {
      if (p.shoulderWind) {
        skipped = c;
        release();
      }
      return false;
    }
    if (!p.shoulderWind) {
      if (!c?.elder || c === skipped || c === leaving || p.leavingShoulder) return false;
      const center = liftCenter(c, e);
      if (hypot(center.x - p.x, center.z - p.z) > c.r * 0.89) return false;
      release();
      p.shoulderWind = c.elder;
      frame = e;
      crossing = p.y >= e.y + 78;
    }
    const side = p.shoulderWind;
    const local = peakLocal(frame, p.x, p.z);
    if (p.y >= e.y + 86) crossing = true;
    const xTarget = side * (crossing ? 159.8 : 153),
      zTarget = crossing ? 1 : 218;
    const du = xTarget - local.x,
      dv = zTarget - local.z,
      d = hypot(du, dv);
    const k = min(ease(crossing ? 1.8 : 0.89, dt), ((crossing ? 22 : 12) * dt) / max(d, 0.001));
    const next = peakPoint(e, local.x + k * du, local.z + k * dv);
    frame = e;
    p.vx = (next.x - p.x) / dt;
    p.vz = (next.z - p.z) / dt;
    const targetY = e.y + (crossing ? clamp((local.z - 11) * 1.04, -4, 89) : 90);
    const desired = clamp((targetY - p.y) * 1.83, -18, 27);
    p.vy += (desired - p.vy) * ease(5, dt);
    // Bank toward the face as the updraft drops the glider on the outside rim.
    const aim = -e.yaw - side * 2.04 * smooth(135, 15, local.z);
    const turn = Math.atan2(sin(aim - p.yaw), cos(aim - p.yaw));
    p.turn = clamp(turn * 3, -1.75, 1.75);
    p.yaw += p.turn * dt;
    p.lift += ((crossing ? 0 : 1) - p.lift) * ease(6, dt);
    p.dive *= exp(-6 * dt);
    p.bank += (p.turn * 0.35 - p.bank) * ease(4, dt);
    return true;
  }
  function steer(dt, input) {
    if (horn !== p.hornLift) {
      horn = p.hornLift;
      if (horn) {
        release();
        leaving = skipped = null;
        speed = clamp(hypot(p.vx, p.vz), 8, 32);
        pitch = turning = 0;
        diveArmed = false;
      }
    }
    const c = horn && hypot(p.x - horn.x, p.z - horn.z) < horn.r ? horn : fireLift(p) ?? nearbyLift(p.x, p.z, p.combat, p.peak);
    if (leaving && c !== leaving) leaving = null;
    // Running off a ledge with Shift held should not immediately dive.
    const held = input.dive ?? input.run;
    if (!held) diveArmed = true;
    const diving = held && diveArmed;
    const forward = clamp(input.forward, -1, 1);
    const right = clamp(input.right, -1, 1);
    // Let go in the rising core to follow the stream. A tap to turn or dive
    // exits it for this column. Looking around does not affect steering.
    if (skipped !== c) skipped = null;
    const steering = diving || abs(right) > 0.055 || abs(forward) > 0.055;
    if (steering) {
      p.followHerd = false;
      p.toRiver = false;
    }
    if (p.toRiver) {
      const dx = 530 - p.x,
        dz = -1922 - p.z,
        d = hypot(dx, dz);
      if (d > 9) {
        const k = min(1.5, 19 / d);
        p.vx = k * dx;
        p.vz = k * dz;
        p.vy += (clamp(1.4 * (124 - p.y), -2, 7) - p.vy) * ease(6, dt);
        p.yaw = Math.atan2(dx, -dz);
        return;
      }
      p.toRiver = false;
    }
    if (p.followHerd) {
      const tx = 1127,
        dx = tx - p.x,
        dz = frostZ(tx) - p.z;
      const d = hypot(dx, dz);
      const ratio = min(1.7, 30 / max(0.1, d));
      p.vx = dx * ratio;
      p.vz = dz * ratio;
      const target = roadY(tx) - 2 + min(72, d * 0.49);
      p.vy += (clamp((target - p.y) * 1.9, -14, 15) - p.vy) * ease(4, dt);
      const aim = d > 10 ? Math.atan2(dx, -dz) : 1.4;
      p.yaw += Math.atan2(sin(aim - p.yaw), cos(aim - p.yaw)) * ease(3.5, dt);
      p.lift = 0;
      p.turn = 0;
      return;
    }
    if (ridgeWind(c, dt, steering)) return;
    if (steering) {
      if (p.windTrail) skipped = c;
      release();
    } else if (
      c &&
      c !== skipped &&
      c !== leaving &&
      c !== p.windSource &&
      valleyWind.has(c) &&
      hypot(c.x - p.x, c.z - p.z) < c.r * 0.84 &&
      p.y < launchCeiling(c, height)
    ) {
      quiet += dt;
      if (p.windTrail || quiet >= 0.35) {
        p.windTrail = true;
        p.windSource = c;
        slope = windSlope(c, height);
        quiet = 0;
      }
    } else quiet = 0;
    const aim = clamp((diving ? 1 : 0) + max(0, forward - 0.85) * 0.85);
    p.dive += (aim - p.dive) * ease(6, dt);
    pitch += (forward - pitch) * ease(5, dt);
    turning += (right - turning) * ease(8, dt);
    const brake = max(0, -pitch);
    const push = max(0, pitch);
    let bank = turning;
    if (p.windTrail) {
      const next = valleyWind.get(p.windSource);
      const delta = Math.atan2(next.x - p.x, p.z - next.z) - p.yaw;
      // In a tall column, leave the first part of the ascent facing the
      // waterfall, then round the crest with a smooth, shallow bank.
      const crest = c === p.windSource ? smooth(131, 85, c.top - p.y) : 1;
      bank = crest * clamp(Math.atan2(sin(delta), cos(delta)) * 1.36, -0.78, 0.78);
    }
    const rate = bank * (1.48 + 0.42 * brake - 0.58 * p.dive);
    p.yaw += rate * dt;
    p.turn = rate;
    p.bank += (bank - p.bank) * ease(5.5, dt);
    let rise = 0,
      hold = 0,
      dx = 0,
      dz = 0;
    if (c && c !== leaving) {
      const core = liftCenter(c, p.peak);
      dx = core.x - p.x;
      dz = core.z - p.z;
      if (p.y >= launchCeiling(c, height)) leaving = c;
      else {
        rise = smooth(1, 0.68, hypot(dx, dz) / c.r) * (1 - p.dive);
        hold = smooth(0.1, 0.85, rise) * (1 - smooth(0.1, 0.85, max(push, abs(turning))));
      }
    }
    p.lift += (rise - p.lift) * ease(8, dt);
    const wind = breezeAt(p.time,p.climate).gust;
    const mantle = !c && !p.windSource && !diving && p.equipped?.includes('raven') ? 0.25 * push : 0;
    const cruise = (16.8 + 4.3 * push - 10.6 * brake + 11.5 * p.dive) * (1 + mantle);
    speed += (cruise - speed) * ease(speed < cruise ? 2.7 : 1.85, dt);
    // Clear the whale's fins before settling into normal gliding speed.
    const leap = p.wild?.whaleJump || 0;
    if (leap > 0) speed = max(speed, min(19, leap * 60));
    const drift = wind * (1 - hold) * (0.6 + 1.45 * smooth(110, 370, p.y));
    const run = speed * (1 - hold * 0.975);
    p.vx = sin(p.yaw) * run + clamp(dx * 0.56, -7, 7) * hold + drift * 0.67;
    p.vz = -cos(p.yaw) * run + clamp(dz * 0.56, -7, 7) * hold - drift * 0.74;
    const sink = max(2.85, slope * run) + push * 1.46 - brake * 1.41 + 15 * p.dive + 1.15 * turning ** 2;
    const lift = c ? min(26, 10 + c.r * 0.46) * rise * (p.equipped?.includes("fircone")?1.25:1) : 0;
    const vertical = lift - sink * (p.equipped.includes('sash') && p.dive < 0.08 ? 0.6 : 1);
    // Flare just above the turf. Pulling up costs forward speed and cannot
    // generate altitude, even when wings are repeatedly closed and opened.
    const turf = islandHeight(p.x, p.z);
    const floor = max(height(p.x, p.z), waterline(p.x, p.z), p.y >= turf ? turf : -Infinity);
    const flare = smooth(4.5, 0, p.y - floor);
    p.vy +=
      (vertical * (vertical < 0 ? 1 - 0.67 * flare : 1) - p.vy) * ease(p.vy > 0 && lift === 0 ? 4.5 : 7, dt);
    if (leap > 0) p.vy = max(p.vy, 15 * leap);
    if (c?.x === 530 && p.y >= 397 && c === leaving && !steering) {
      p.vx *= 0.12;
      p.vz *= 0.12;
    }
    if (lift === 0 && flare > 0.55) {
      const f = 1 - 0.58 * flare;
      p.vx *= f;
      p.vz *= f;
    }
  }
  function step(dt, input) {
    if (p.glide) steer(dt, input);
    else {
      p.vy = max(-41, p.vy - 21 * dt);
      p.vx *= exp(-0.42 * dt);
      p.vz *= exp(-0.42 * dt);
    }
    landInLee(p, input, dt);
    p.edge = null;
    const ox = p.x,
      oz = p.z,
      oy = p.y;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.y += p.vy * dt;
    if (catchShelf(p, oy)) {
      release();
      leaving = null;
      p.speed = hypot(p.vx, p.vz);
      p.vx *= 0.24;
      p.vz *= 0.24;
      return;
    }
    if (catchShoulder(p, oy)) {
      release();
      leaving = null;
      p.speed = hypot(p.vx, p.vz);
      return;
    }
    keepClear(p);
    const above = islandHeight(ox, oz);
    const roof = islandHeight(p.x, p.z);
    // Only land from above. The valley underneath remains open at all times.
    if (Number.isFinite(roof) && p.y + 1.78 > islandBottom(p.x, p.z)) {
      const underneath = p.y < roof - 0.6 && !(Number.isFinite(above) && oy >= above);
      if (underneath || (p.y < roof + 10 && !clearIsland(p.x, p.z))) {
        p.x = ox;
        p.z = oz;
        if (underneath && p.y + 1.78 > islandBottom(ox, oz)) {
          p.y = islandBottom(ox, oz) - 1.78;
          p.vy = min(p.vy, 0);
        }
      }
    }
    // The belfry is in navigable water, outside the land obstacle grid.
    if (p.y < 12.8 && abs(p.x - (tower[0] + basinShift(p.x))) < 5 && abs(p.z - tower[1]) < 5) {
      const gap = p.y < 5.75 ? 4.4 : p.y < 8 ? 2.38 : max(0.45, 2.4 - (p.y - 8) * 0.54);
      const dx = p.x - (tower[0] + basinShift(p.x)),
        dz = p.z - tower[1];
      if (abs(dx) < gap && abs(dz) < gap) {
        if (abs(dx) > abs(dz)) p.x = tower[0] + basinShift(p.x) + (dx > 0 ? gap : -gap);
        else p.z = tower[1] + (dz > 0 ? gap : -gap);
      }
    }
    const top = islandHeight(p.x, p.z);
    const onTop = Number.isFinite(top) && (p.y >= top - 0.6 || (Number.isFinite(above) && oy >= above));
    if (!onTop) objects.resolve(p, height(p.x, p.z), 0.31, height);
    const ground = onTop ? top : height(p.x, p.z);
    const water = waterline(p.x, p.z);
    p.skim = 0;
    if (ground < water - 0.12) {
      // Catch the scarf above deep water even after a deliberate fold.
      if (!p.glide && p.y < water + 3.4) deploy();
      if (p.y < water + 0.55) {
        p.y = water + 0.55;
        p.vy = max(0, p.vy);
      }
      p.skim = smooth(1.7, 0.6, p.y - water);
    } else if (p.y <= ground) {
      p.y = ground;
      p.vy = 0;
      p.grounded = true;
      p.island = onTop;
      release();
      p.flight = p.glide = false;
      p.vx *= 0.29;
      p.vz *= 0.29;
      p.lift = 0;
      p.turn = 0;
      leaving = null;
    }
    p.speed = hypot(p.vx, p.vz);
    p.slope *= exp(-6 * dt);
  }
  return { reset, animate, deploy, step };
}
