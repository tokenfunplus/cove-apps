import {discoveries} from './frontier.js';
import { glacier } from './highlands.js';
import { waterline } from './hinterland.js';
import { clamp, smooth, atlasSites as sites } from './valley.js';
import { findRide } from './wayfinding.js';
import { seaShore } from './strand.js';
import { clearPowers, speedFor } from './mythic.js';

const { hypot, sin, cos, atan2, min, max, abs } = Math;
const angle = (a) => atan2(sin(a), cos(a));
const lerp = (a, b, t) => a + (b - a) * t;
export const ridingRadius = 0.66;
export const grazing = {
  bay: { name: 'Bay horse', x: 9.5, z: -13.25, yaw: -1.14 },
  frost: { name: 'Silver horse', x: -8.8, z: -232, yaw: -1.94 },
  hart: { name: 'Reindeer', x: 454.5, z: -1592, yaw: -2.25 },
  fjord: { name: 'Fjord horse', x: 137, z: -10, yaw: 1.02 },
  ibex: { name: 'Alpine ibex', x: 108, z: -955, yaw: -1.98 },
  unicorn: { name: 'Unicorn', x: -658, z: -151, yaw: 1.88 },
  pegasus: { name: 'Pegasus', x: -179, z: 795, yaw: 1.44 },
  sleipnir: { name: 'Sleipnir', x: 612, z: 159, yaw: -0.55 },
  kelpie: { name: 'Kelpie', x: 34.5, z: -64, yaw: 1.19 },
  wyrm: { name: 'Sea dragon', x:-889, z:-144, yaw:-1.94 },
};

// Cruise and sprint are ground speeds in m/s. Turning slows at full stride.
export const paces = {
  wyrm: { cruise:4.8, sprint:7, start:4.2, stop:8.5, turn:5.5, sweep:3, response:9, jump:0 },
  bay: { cruise: 9, sprint: 15, start: 6.2, stop: 13, turn: 7.3, sweep: 4.45, response: 16, jump: 9.1 },
  frost: { cruise: 13, sprint: 23, start: 3.9, stop: 9.4, turn: 5.1, sweep: 2.55, response: 11, jump: 9.1 },
  hart: {
    cruise: 10,
    sprint: 17,
    start: 5,
    stop: 11,
    turn: 6.1,
    sweep: 3.6,
    response: 13,
    jump: 11.8,
    climb: 0.52,
  },
  fjord: { cruise: 8, sprint: 14, start: 9.8, stop: 18, turn: 10.2, sweep: 6.5, response: 22, jump: 8.8 },
  ibex: {
    cruise: 8.5,
    sprint: 14.5,
    start: 7.1,
    stop: 14,
    turn: 8.4,
    sweep: 5,
    response: 17,
    jump: 13.6,
    climb: 0.16,
  },
  unicorn: {
    cruise: 11.5,
    sprint: 20,
    start: 7.8,
    stop: 10,
    turn: 6.7,
    sweep: 3.3,
    response: 14,
    jump: 10.4,
  },
  pegasus: { cruise: 10, sprint: 16, start: 5, stop: 10.5, turn: 6.7, sweep: 3.1, response: 11, jump: 9 },
  sleipnir: {
    cruise: 16,
    sprint: 22,
    start: 5.5,
    stop: 11,
    turn: 5.9,
    sweep: 2.8,
    response: 12,
    jump: 9.2,
  },
  kelpie: { cruise: 6, sprint: 9, start: 6.4, stop: 12, turn: 7.9, sweep: 4.6, response: 14, jump: 7.8 },
};

// p stays on the walking surface throughout a transfer. The traveler rig
// supplies the vertical lift, relative to the saddle on the animated horse.
export function createRiding(p, height, objects) {
  const herd = Object.entries(grazing).map(([kind, { x, z, yaw }]) => ({
    kind,
    x,
    z,
    yaw,
    y: height(x, z),
  }));
  let horse = herd[0];
  let transfer, approach, route, stalled;
  function clear(x, z, pad, depth = 0.1) {
    return height(x, z) >= waterline(x, z) - depth && objects.clear(x, z, pad);
  }
  function setHorse(x, z, yaw, speed = 0) {
    const y = height(x, z);
    Object.assign(horse, {
      x,
      y,
      z,
      yaw,
      time: p.time,
      grounded: true,
      vy: 0,
      speed,
      turn: 0,
      mounted: false,
      mount: 0,
      slope: (height(x + 0.42 * sin(yaw), z - 0.42 * cos(yaw)) - y) / 0.42,
    });
  }
  function sync() {
    const { x, y, z, yaw, time, grounded, vy, speed, turn, slope, mount } = p;
    const { soaring, swimming, rush } = p;
    Object.assign(horse, {
      x,
      y,
      z,
      yaw,
      time,
      grounded,
      vy,
      speed,
      turn,
      slope,
      mounted: true,
      mount,
      soaring,
      swimming,
      pitchSwim:p.pitchSwim,
      rush,
    });
  }
  function cancel() {
    route = null;
    stalled = 0;
    p.auto = '';
    p.rideGoal = -1;
  }
  function observe() {
    const idle = p.rideState === 'foot' && p.grounded;
    const old = p.nearKind;
    p.nearKind = null;
    p.grazingNear = false;
    let best = Infinity;
    for (const h of herd) {
      h.visible = h === horse || !p.mounts.includes(h.kind);
      if (!h.visible) continue;
      const dx = p.x - h.x,
        dz = p.z - h.z,
        d = hypot(dx, dz);
      if (h !== horse && d < 8 && p.mounted) p.grazingNear = true;
      if (idle && d < (old === h.kind ? 3.37 : 2.86) && d < best) {
        p.nearKind = h.kind;
        best = d;
      }
      h.time = p.time;
      h.graze = h !== horse || p.rideState === 'foot' ? smooth(3.3, 5.6, d) : 0;
      h.look = idle && d < 5.6 ? (1 - h.graze) * clamp(angle(atan2(dx, -dz) - h.yaw), -1, 1) : 0;
    }
    p.nearHorse = !!p.nearKind;
  }
  function choose(kind) {
    if (!p.mounts.includes(kind) || transfer || p.combat.active || !p.grounded) return false;
    clearPowers(p);
    if(kind==='wyrm' && !seaShore(p.x,p.z,p.y))return fail('The sea dragon stays by the western shore.');
    horse = p.horse = herd.find((h) => h.kind === kind);
    if (p.mounted) sync();
    observe();
    return true;
  }
  function reset(mounted, known, save) {
    transfer = approach = null;
    cancel();
    clearPowers(p);
    p.herd = herd;
    p.mounts = herd
      .filter((h) => Array.isArray(save?.mounts) && save.mounts.includes(h.kind))
      .map((h) => h.kind);
    if ((mounted || known) && !p.mounts.length) p.mounts.push('bay');
    for (horse of herd) {
      const { x, z, yaw } = grazing[horse.kind];
      setHorse(x, z, yaw);
    }
    horse =
      herd.find((h) => p.mounts.includes(h.kind) && h.kind === save?.steed) ||
      herd.find((h) => p.mounts.includes(h.kind)) ||
      herd[0];
    const riding = mounted && clear(p.x, p.z, ridingRadius - 0.002) &&
      (horse.kind!=='wyrm'||seaShore(p.x,p.z,p.y));
    Object.assign(p, {
      horse,
      mounted: !!riding,
      metHorse: !!(riding || known || p.mounts.length),
      nearKind: null,
      nearHorse: false,
      mount: riding ? 1 : 0,
      mountSide: -1,
      rideState: riding ? 'riding' : 'foot',
      notice: '',
    });
    if (riding) sync();

    observe();
  }
  function stop() {
    p.speed = p.vx = p.vz = p.turn = 0;
  }
  function fail(reason) {
    p.notice = reason;
    cancel();
    return false;
  }
  function startRide() {
    if (p.rideGoal >= 0) {
      const site = sites[p.rideGoal];
      route = findRide(p, site, height, objects);
      if (!route?.length) return fail('No clear trail. Move into the open and try again.');
      p.auto = 'route';
    }
    return true;
  }
  // When the horse is within arm's reach, walk the traveler round to the
  // nearest stirrup. The horse stays exactly where it was grazing.
  function walkUp() {
    const { x, z, yaw } = horse;
    const c = cos(yaw),
      s = sin(yaw);
    const rx = p.x - x,
      rz = p.z - z;
    const side = rx * c + rz * s > 0 ? 1 : -1;
    const dx = side * 0.9 * c,
      dz = side * 0.9 * s;
    const d = hypot(rx - dx, rz - dz);
    const along = rz * c - rx * s;
    const across = rx * c + rz * s;
    const lift = max(0, 0.92 - abs(across)) * 0.37;
    function at(k) {
      const localX = lerp(across, side * 0.9, k) + side * lift * sin(Math.PI * k);
      const localZ = along * (1 - k);
      return { x: x + localX * c - localZ * s, z: z + localX * s + localZ * c };
    }
    for (let i = 1; i <= 12; i++) {
      const point = at(i / 12);
      if (!clear(point.x, point.z, 0.31)) return fail('Step around to the other side.');
    }
    stop();
    transfer = { x, z, yaw, dx, dz, side };
    p.mountSide = side;
    p.rideState = 'approaching';
    approach = {
      at,
      start: p.yaw,
      target: d > 0.17 ? atan2(dx - rx, rz - dz) : yaw,
      elapsed: 0,
      duration: clamp(0.23 + d / 3.3, 0.25, 1.15),
    };
    return true;
  }
  function begin(up) {
    if (up && !p.metHorse && !p.nearHorse) return false;
    if (p.swimming)
      return fail(horse.kind === 'wyrm' ? 'Swim onto a beach to dismount.' : 'Return to shore to dismount.');
    if (p.soaring) return fail('Tap jump over land to settle.');
    if (!p.grounded) return fail('Wait until you land.');
    if (up && p.nearKind && (!p.auto || p.nearKind === horse.kind)) {
      const previous = horse;
      horse = p.horse = herd.find((h) => h.kind === p.nearKind);
      if (walkUp()) return true;
      horse = p.horse = previous;
      // If the near side is in water, let an already owned dragon come to the rider instead.
      if (horse.kind !== 'wyrm' || p.nearKind !== 'wyrm' || !p.mounts.includes('wyrm')) return false;
      p.notice = '';
    }
    if (p.rideState !== (up ? 'foot' : 'riding')) return false;
    const dragon = up && horse.kind === 'wyrm';
    if (dragon && !seaShore(p.x, p.z, p.y)) return fail('The sea dragon stays by the western shore.');
    let spot;
    // Try the left rein first. Rotate the pair together when a wall or a
    // steep bank leaves no room for the rider's boots on that side.
    const along = (horse.x - p.x) * cos(p.yaw) + (horse.z - p.z) * sin(p.yaw);
    const preferred = up && hypot(horse.x - p.x, horse.z - p.z) < 3 && along < 0 ? 1 : -1;
    for (const turn of up ? [0, 0.56, -0.56, 1.26, -1.26, 2.1, -2.1, Math.PI] : [0]) {
      for (const side of [preferred, -preferred]) {
        const yaw = p.yaw + turn;
        const dx = side * 0.9 * cos(yaw),
          dz = side * 0.9 * sin(yaw);
        const x = up ? p.x - dx : p.x,
          z = up ? p.z - dz : p.z;
        // Keep the saddle on firm footing. Only the dragon's nose may reach over the shallows.
        if (up && (!clear(x, z, 0.73) ||
            !clear(x + 0.82 * sin(yaw), z - 0.82 * cos(yaw), 0.4, dragon ? 0.65 : 0.1))) continue;
        if (dragon) {
          // The rider can already walk 12 cm into the water. Check that same limit up to the saddle.
          if (!seaShore(x, z, height(x, z)) || !clear(p.x, p.z, 0.34, 0.12) ||
              !clear(x + dx * 0.5, z + dz * 0.5, 0.34, 0.12)) continue;
        } else if (!clear(x + dx, z + dz, 0.34)) continue;
        if (abs(height(x + dx, z + dz) - height(x, z)) > 0.63) continue;
        spot = { x, z, yaw, dx, dz, side };
        break;
      }
      if (spot) break;
    }
    if (!spot && dragon) return fail('Step back onto a flat stretch of beach to call the sea dragon.');
    if (!spot)
      return fail(up ? 'Find a little more room for your horse.' : 'Move away from the edge to dismount.');
    transfer = spot;
    p.mountSide = spot.side;
    stop();
    if (!up) {
      sync();
      p.rideState = 'dismounting';
      return true;
    }
    const { x, z, yaw } = spot;
    const distance = hypot(horse.x - x, horse.z - z);
    function openRun(a, b) {
      const n = Math.ceil(hypot(a - x, b - z) / 0.36);
      for (let i = 1; i <= n; i++) if (!clear(lerp(x, a, i / n), lerp(z, b, i / n), 0.65)) return false;
      return true;
    }
    // At a distance, approach from behind the rider. Close by, walk from
    // the actual spot where the horse was left.
    if (distance > 9 || !openRun(horse.x, horse.z)) {
      let length = 6.8;
      while (length > 0.25 && !openRun(x - sin(yaw) * length, z + cos(yaw) * length)) length -= 0.5;
      if (dragon && length < 0) length = 0;
      setHorse(x - sin(yaw) * length, z + cos(yaw) * length, yaw);
    }
    const dx = x - horse.x,
      dz = z - horse.z,
      d = hypot(dx, dz);
    approach = {
      x: horse.x,
      z: horse.z,
      yaw: horse.yaw,
      target: d > 0.24 ? atan2(dx, -dz) : yaw,
      start: p.yaw,
      elapsed: 0,
      duration: clamp(d / 6.9 + 0.14, 0.16, 1.51),
    };
    p.rideState = 'calling';
    return true;
  }
  function toggle() {
    if (transfer) return false;
    cancel();
    return begin(!p.mounted);
  }
  function autoRide(goal = -1) {
    if (horse.kind === 'wyrm') {
      if (p.mounts.length < 2) return fail('Steer the sea dragon by hand.');
      return fail(globalThis.matchMedia?.('(pointer: coarse)').matches
        ? 'Steer the dragon by hand. For inland rides, switch mounts in Character → Mounts.'
        : 'Steer the dragon by hand. For inland rides, press P and open Mounts.');
    }
    if (!p.metHorse || transfer || (!sites[goal] && goal !== -1)) return false;
    cancel();
    if (goal >= 0) {
      const [, x, z, r] = sites[goal];
      if (hypot(x - p.x, z - p.z) < r) return fail('You are already here.');
      p.rideGoal = goal;
    }
    p.auto = goal >= 0 ? 'route' : 'cruise';
    if (!p.mounted) return begin(true);
    return startRide();
  }
  function step(dt) {
    horse.time = p.time;
    observe();
    if (!transfer) return false;
    const { x, z, yaw, dx, dz } = transfer;
    if (approach) {
      const a = approach;
      a.elapsed += dt;
      const t = clamp(a.elapsed / a.duration),
        k = smooth(0, 1, t);
      if (a.at) {
        const loc = a.at(k);
        p.vx = (loc.x - p.x) / dt;
        p.vz = (loc.z - p.z) / dt;
        p.speed = hypot(p.vx, p.vz);
        p.x = loc.x;
        p.z = loc.z;
        p.y = height(p.x, p.z);
        const step = a.start + angle(a.target - a.start) * smooth(0, 0.32, t);
        p.yaw = step + angle(yaw - step) * smooth(0.56, 1, t);
        if (t === 1) {
          stop();
          approach = null;
          p.rideState = 'mounting';
        }
        return true;
      }
      const head = a.yaw + angle(a.target - a.yaw) * smooth(0, 0.29, t);
      const facing = head + angle(yaw - head) * smooth(0.54, 1, t);
      const speed = (6 * t * (1 - t) * hypot(x - a.x, z - a.z)) / a.duration;
      setHorse(lerp(a.x, x, k), lerp(a.z, z, k), facing, speed);
      p.yaw = a.start + angle(yaw - a.start) * k;
      if (t >= 1) {
        approach = null;
        p.rideState = 'mounting';
      }
      return true;
    }
    const up = p.rideState === 'mounting';
    p.mount = clamp(p.mount + ((up ? 1 : -1) * dt) / 0.72);
    const side = 1 - smooth(0, 0.62, p.mount);
    p.x = x + dx * side;
    p.z = z + dz * side;
    p.y = lerp(height(x, z), height(x + dx, z + dz), side);
    p.yaw = yaw;
    horse.mount = p.mount;
    horse.mounted = p.mount > 0.5;
    if (up ? p.mount === 1 : p.mount === 0) {
      transfer = null;
      p.mounted = up;
      clearPowers(p);
      p.rideState = up ? 'riding' : 'foot';
      if (up) {
        p.metHorse = true;
        if (!p.mounts.includes(horse.kind)) p.mounts.push(horse.kind);
        sync();
        startRide();
      }
    }
    return true;
  }

  function steer(dt, view, input) {
    const gait = paces[horse.kind];
    const snow = horse.kind === 'hart' ? max(smooth(155, 178, p.y), glacier(p.x, p.z)) : 0;
    const sprint = gait.sprint * (p.equipped?.includes('spur') ? 1.2 : 1);
    const speedLimit = speedFor(
      p,
      input,
      height,
      objects,
      dt,
      (input.run ? sprint : gait.cruise) * (1 + 0.14 * snow),
    );
    let target = view.yaw,
      pace = 0;
    if (route) {
      let point = route[0];
      let d = hypot(point.x - p.x, point.z - p.z);
      if (route.length > 1 && d < 1.28) {
        route.shift();
        if (route[0].replan && !startRide()) return;
        point = route[0];
        d = hypot(point.x - p.x, point.z - p.z);
      }
      if (route.length === 1 && d < 1.22) {
        cancel();
        stop();
        return;
      }
      target = atan2(point.x - p.x, p.z - point.z);
      const next = route[1];
      const bend = next ? abs(angle(atan2(next.x - point.x, point.z - next.z) - target)) : Math.PI;
      const cap = next ? max(3.5, 11 - 6 * bend) : 1.4;
      // Apply the animal's speed before the corner and stopping limits.
      // Let the horse canter along the long stretches of the eastern pass.
      const open = sites[p.rideGoal]?.[1] > 840 && !p.swimming && !p.soaring;
      const cruise = !input.run && open ? max(speedLimit, (discoveries.includes(sites[p.rideGoal]) ? 1 : .92)*sprint) : speedLimit + (input.run ? 0 : 1.5);
      pace = min(cruise, cap + max(0, d - 1.25) * 1.8);
    } else if (p.auto) {
      pace = speedLimit;
    } else {
      const len = hypot(input.forward, input.right);
      target = len > 0.04 ? view.yaw + atan2(input.right, input.forward) : p.yaw;
      pace = speedLimit * min(1, len);
    }
    const delta = angle(target - p.yaw);
    const limit = lerp(gait.turn, gait.sweep, clamp(p.speed / gait.sprint)) * dt;
    const turn = clamp(delta * (1 - Math.exp(-gait.response * dt)), -limit, limit);
    p.yaw += turn;
    p.turn += (turn / dt - p.turn) * (1 - Math.exp(-7 * dt));
    const aim = pace * max(0, cos(delta));
    const speed = hypot(p.vx, p.vz);
    const rate = p.soaring
      ? 3.7
      : p.swimming
        ? 4.6
        : p.grounded
          ? aim > speed
            ? gait.start
            : gait.stop
          : 1.5;
    const v = lerp(speed, aim, 1 - Math.exp(-rate * dt));
    p.vx = v * sin(p.yaw);
    p.vz = -v * cos(p.yaw);
    if (p.auto) {
      stalled = p.speed < 0.55 && abs(delta) < 0.2 ? stalled + dt : 0;
      if (stalled > 0.6 || p.edge) fail('Ride paused. Choose a new heading.');
    }
  }

  function avoidHorse() {
    for (const h of herd) if (h.visible) avoid(h);
  }
  function avoid(horse) {
    const a = cos(horse.yaw),
      b = sin(horse.yaw),
      dx = p.x - horse.x,
      dz = p.z - horse.z;
    const x = dx * a + dz * b,
      z = dz * a - dx * b;
    const r = hypot(x / 0.69, z / 1.36);
    if (r < 1 && r > 0.001) {
      p.x = horse.x + dx / r;
      p.z = horse.z + dz / r;
    }
  }
  function preview(goal) {
    return findRide(p, sites[goal], height, objects);
  }
  return { reset, choose, toggle, cancel, autoRide, step, steer, sync, avoidHorse, preview };
}
