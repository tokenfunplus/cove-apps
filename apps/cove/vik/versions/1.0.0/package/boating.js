import { lakeOffset, basinShift, turtleClearance, turtle, insideWater } from './wonders.js';
import { jetty as home, tower, clamp, smooth } from './valley.js';

const { sin, cos, atan2, hypot, exp, PI, abs, max, min } = Math;

const upper = 4.92,
  lower = home.top;
const angle = (a) => atan2(sin(a), cos(a));
const ease = (rate, dt) => 1 - exp(-rate * dt);
const mix = (a, b, t) => a + (b - a) * t;
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z);
const course = (a, b) => atan2(b.x - a.x, a.z - b.z);

function makeHarbor(offset) {
  const tx = tower[0] + offset,
    tz = tower[1],
    jetty = { ...home, start: home.start + offset, end: home.end + offset };
  // Boat origins point toward the bow. The two gangways are on opposite sides.
  const pier = {
    name: 'Jetty',
    x: jetty.end + 1.08,
    z: jetty.z,
    yaw: 0,
    side: 1,
    footX: jetty.end - 0.3,
    footZ: jetty.z,
    exit: -PI / 2,
  };
  const quay = {
    name: 'The Belfry',
    x: tx,
    z: tz + 5.45,
    yaw: -PI / 2,
    side: -1,
    footX: tx,
    footZ: tz + 4.13,
    exit: 0,
  };
  const opposite = (d) => (d === pier ? quay : pier);
  const canMoor = (b, d) => distance(b, d) < 5.7 && (d === quay ? b.z > tz + 4.65 : b.x > jetty.end + 0.35);

  const inGallery = (x, z, level) => {
    const r = max(abs(x - tx), abs(z - tz));
    return r >= 1.92 && r <= deckLimit(level) + 0.001;
  };
  const grip = { x: tx + 2.91, z: tz + 1.21 };
  return { offset, tx, tz, jetty, pier, quay, grip, opposite, canMoor, inGallery };
}
const deckLimit = (level) => (level === 2 ? 3.28 : 4.15);
const homePort = makeHarbor(0),
  westPort = makeHarbor(lakeOffset);
export function createBoating(p, view, height, objects) {
  const b = {};
  let dock, from, elapsed, climbUp, coursePoints, replanned;
  let offset, tx, tz, jetty, pier, quay, grip, opposite, canMoor, inGallery;
  function select(x) {
    ({ offset, tx, tz, jetty, pier, quay, grip, opposite, canMoor, inGallery } = basinShift(x)
      ? westPort
      : homePort);
  }
  function navigable(x, z, loading = false) {
    const q = turtle(p.tide || 0);
    if (
      insideWater(x, z, p.split) ||
      hypot(x - q.x, z - q.z) < (loading ? 11.95 : turtleClearance(p.tide || 0, atan2(x - q.x, z - q.z)))
    )
      return false;
    if (
      max(abs(x - tx), abs(z - tz)) < 6.38 ||
      (x < jetty.end + 1.98 && abs(z - jetty.z) < jetty.width / 2 + 1.98)
    )
      return false;
    // Test the full turning circle so the stern stays clear even when pivoting.
    return (
      height(x, z) < -0.24 &&
      height(x - 1.86, z) < -0.14 &&
      height(x + 1.86, z) < -0.14 &&
      height(x, z - 1.86) < -0.14 &&
      height(x, z + 1.86) < -0.14 &&
      objects.clear(x, z, 1.76)
    );
  }
  function valid(save) {
    select(save?.x ?? p.x);
    if (save?.mounted) return false;
    if (save?.deck === 1 || save?.deck === 2) return inGallery(save.x, save.z, save.deck);
    return save?.afloat === true && !save.deck && navigable(save.x, save.z, true);
  }
  function tie(at) {
    dock = at;
    Object.assign(b, {
      x: at.x,
      z: at.z,
      yaw: at.yaw,
      side: at.side,
      speed: 0,
      turn: 0,
      auto: false,
      phase: 0,
      power: 0,
      destination: opposite(at),
    });
  }
  function reset(save) {
    const water = valid(save);
    p.deck = water ? save.deck || 0 : 0;
    p.boat = b;
    p.climbing = false;
    p.ringTime = -100;
    p.ringing = false;
    elapsed = 0;
    p.lakeAction = '';
    p.canBoard = false;
    tie(p.deck || (water && save.fromTower) ? quay : pier);
    Object.assign(b, { mode: 'tied', aboard: 0, time: 0 });
    if (p.deck) p.y = p.deck === 1 ? lower : upper;
    else if (water) {
      Object.assign(b, { x: p.x, z: p.z, yaw: p.yaw, mode: 'rowing', aboard: 1 });
      p.y = 0;
    }
    actions();
  }
  function actions() {
    p.onLake = b.mode !== 'tied' || !!p.deck;
    p.lakeAction = '';
    p.canBoard = false;
    if (b.mode === 'rowing') {
      if (
        canMoor(b, b.destination) ||
        (canMoor(b, dock) && (b.speed < -0.01 || (elapsed > 3.1 && abs(b.speed) < 0.45)))
      )
        p.lakeAction = 'Moor';
      return;
    }
    if (b.mode !== 'tied' || p.climbing || p.rideState !== 'foot' || !p.grounded) return;
    const x = p.x - tx,
      z = p.z - tz;
    if (p.deck === 2) {
      if (distance(p, grip) < 1.5 && p.time - p.ringTime > 3.8) p.lakeAction = 'Ring bell';
      else if (hypot(x, z - 3.02) < 1.66) p.lakeAction = 'Climb down';
    } else if (p.deck === 1) {
      p.canBoard = hypot(x, z - 4.13) < 2.85;
      if (hypot(x, z - 3.61) < 1.65) p.lakeAction = 'Climb up';
      else if (p.canBoard) p.lakeAction = 'Board';
    } else if (p.x > jetty.end - 2.45 && p.x <= jetty.end && abs(p.z - jetty.z) <= jetty.width / 2) {
      p.lakeAction = 'Board';
    }
  }
  function begin(mode, origin) {
    from = {
      x: origin.x,
      z: origin.z,
      y: origin.y,
      yaw: origin.yaw,
      bearing: view.bearing,
      tilt: view.tilt,
    };
    elapsed = 0;
    b.mode = mode;
    b.auto = false;
    p.speed = p.vx = p.vz = p.vy = p.slope = p.turn = 0;
    p.edge = null;
  }
  function interact(board = false) {
    actions();
    const action = board && p.canBoard ? 'Board' : p.lakeAction;
    if (board && !p.canBoard) return false;
    if (action === 'Board') {
      begin('boarding', p);
      p.deck = 0;
    } else if (action === 'Moor') {
      dock = canMoor(b, pier) ? pier : quay;
      begin('mooring', b);
    } else if (action === 'Climb down' || action === 'Climb up') {
      begin('tied', p);
      p.climbing = true;
      climbUp = p.deck === 1;
    } else if (action === 'Ring bell') {
      begin('tied', p);
      p.ringing = true;
      p.ringTime = p.time + 0.93;
    } else return false;
    actions();
    return true;
  }
  function launchPoint(at) {
    return at === pier ? { x: pier.x + 2.35, z: pier.z - 1.12 } : { x: quay.x - 1.53, z: quay.z + 2.1 };
  }
  // The dock models sit inside the no-row zone. Aim at open water just
  // outside the gangway. The mooring animation covers the last few metres.
  function openCourse(a, end) {
    const steps = max(1, Math.ceil(distance(a, end) / 0.5));
    // Leave room to finish the turn. A skiff starting beside the masonry
    // may move away from it, but should never cut closer across a corner.
    const clearance = min(8, max(abs(a.x - tx), abs(a.z - tz)));
    const pierGap = (x, z) => max(x - jetty.end, abs(z - jetty.z) - jetty.width / 2);
    const gap = min(2.5, pierGap(a.x, a.z));
    for (let j = 0; j <= steps; j++) {
      // Check the initial heading too, even centimetres away from a corner.
      const t = (j || 0.001) / steps;
      const x = mix(a.x, end.x, t);
      const z = mix(a.z, end.z, t);
      if (max(abs(x - tx), abs(z - tz)) < clearance || pierGap(x, z) < gap || !navigable(x, z)) return false;
    }
    return true;
  }
  function crossing() {
    const end = b.destination === quay ? { x: tx, z: tz + 9 } : { x: pier.x + 3, z: pier.z };
    if (openCourse(b, end)) return [end];
    // Pass either side of the tower, or round the projecting jetty. Check
    // each leg against the same shore and turning radius as manual rowing.
    const bends = [
      { x: tx - 11, z: tz + 11 },
      { x: tx + 11, z: tz + 11 },
      { x: pier.x + 7, z: pier.z - 8 },
      { x: pier.x + 10, z: pier.z + 7 },
    ];
    const options = [];
    for (const corner of bends) {
      if (!openCourse(corner, end)) continue;
      if (openCourse(b, corner)) options.push([corner, end]);
      else {
        const north = { x: corner.x, z: tz - 11 };
        if (openCourse(b, north) && openCourse(north, corner)) options.push([north, corner, end]);
      }
    }
    const length = (points) => points.reduce((sum, v, i) => sum + distance(points[i - 1] || b, v), 0);
    return options.sort((a, b) => length(a) - length(b))[0];
  }
  function autoRow() {
    if (b.mode !== 'rowing') return false;
    if (b.auto) {
      b.auto = false;
      return true;
    }
    replanned = false;
    coursePoints = crossing();
    if (!coursePoints) {
      p.notice = 'Turn away from the shallows to keep rowing.';
      return false;
    }
    if (abs(angle(course(b, coursePoints[0]) - b.yaw)) > 0.43) b.speed = 0;
    b.auto = true;
    return true;
  }
  function row(dt, input, freeLook) {
    let thrust = clamp(input.forward, -1, 1),
      steer = clamp(input.right, -1, 1);
    if (abs(thrust) + abs(steer) > 0.06) b.auto = false;
    if (b.auto && canMoor(b, b.destination)) {
      b.auto = false;
      b.speed = 0;
    }
    if (b.auto && coursePoints.length > 1 && distance(b, coursePoints[0]) < 1.5) coursePoints.shift();
    const target = b.auto ? coursePoints[0] : b.destination;
    const d = distance(b, target);
    const heading = angle(course(b, target) - b.yaw);
    if (b.auto) {
      steer = clamp(heading * 1.75, -1, 1);
      thrust = 1 - smooth(0.07, 0.43, abs(heading));
    }
    b.turn = mix(b.turn, steer * 1.44, ease(6, dt));
    b.yaw += b.turn * dt;
    if (!freeLook && (abs(steer) > 0.03 || thrust > 0.1 || b.auto))
      view.bearing += angle(b.yaw - view.bearing) * ease(4.3, dt);
    const effort = max(abs(thrust), abs(steer) * 0.59);
    b.power = mix(b.power, effort, ease(effort > b.power ? 5 : 2.8, dt));
    if (b.power > 0.025) b.phase = (b.phase + dt * (0.5 + 0.22 * b.power + (input.run ? 0.17 : 0))) % 1;
    else b.phase = 0;
    const pull = 1 + 0.16 * sin((b.phase - 0.07) * 2 * PI);
    let speed = thrust * (thrust < 0 ? 2.4 : input.run ? 6.8 : 5.28) * pull;
    if (p.equipped?.includes('shell')) speed *= 1 + 0.5 * smooth(7, 16, d);
    if(p.elements?.boost>0&&!b.auto&&thrust>=0)speed+=4.6*smooth(0,1.2,p.elements.boost);
    if (b.auto) speed = min(speed, max(1.2, d * 0.89));
    else if (d < 8 && abs(heading) < 1.04) speed = min(speed, max(0.35, (d - 2) * 1.1));
    b.speed = mix(b.speed, speed, ease(thrust === 0 ? 1.55 : 2.6, dt));
    // A slow island can catch a stationary skiff from behind. Carry the
    // boat outward instead of stranding it inside the shell's clearance.
    const q = turtle(p.tide || 0),
      range = hypot(b.x - q.x, b.z - q.z);
    if (range < 22) {
      const a = Math.atan2(b.x - q.x, b.z - q.z);
      const r = turtleClearance(p.tide, a) + 0.02;
      if (range < r) {
        b.x = q.x + r * sin(a);
        b.z = q.z + r * cos(a);
      }
    }
    const x = b.x + sin(b.yaw) * b.speed * dt,
      z = b.z - cos(b.yaw) * b.speed * dt;
    if (navigable(x, z)) {
      b.x = x;
      b.z = z;
    } else {
      b.speed = 0;
      if (b.auto && abs(heading) < 0.001) {
        // Momentum during a turn can carry the boat off course near the bank.
        if (!replanned) {
          replanned = true;
          coursePoints = crossing();
          if (coursePoints) return;
        }
        b.auto = false;
        p.notice = 'Turn away from the shallows to keep rowing.';
      }
    }
  }
  function shiftBoat(t, to, yaw) {
    b.x = mix(from.x, to.x, t);
    b.z = mix(from.z, to.z, t);
    b.yaw = from.yaw + angle(yaw - from.yaw) * t;
  }
  function face(t, yaw, tilt) {
    view.bearing = from.bearing + angle(yaw - from.bearing) * t;
    view.tilt = mix(from.tilt, tilt, t);
  }
  function transfer() {
    const up = b.mode === 'boarding';
    const u = clamp(elapsed / 1.32);
    const k = smooth(0, 0.34, u);
    const footX = up ? mix(from.x, dock.footX, k) : dock.footX;
    const footZ = up ? mix(from.z, dock.footZ, k) : dock.footZ;
    b.aboard = up ? clamp((u - 0.25) / 0.75) : 1 - u;
    const across = smooth(0, 0.76, b.aboard);
    p.x = mix(footX, b.x, across);
    p.z = mix(footZ, b.z, across);
    p.y = lower * (1 - across);
    const facing = up
      ? from.yaw + angle(dock.yaw + PI - from.yaw) * k
      : dock.yaw + PI + angle(dock.exit - dock.yaw - PI) * smooth(0.63, 1, u);
    p.yaw = facing - (b.aboard > 0 ? PI : 0);
    if (up && u < 0.25) p.speed = min(3.4, hypot(from.x - dock.footX, from.z - dock.footZ) / 0.42);
    else p.speed = 0;
    if (u < 1) return;
    if (up) begin('launch', b);
    else {
      b.mode = 'tied';
      p.deck = dock === quay ? 1 : 0;
      p.yaw = dock.exit;
    }
  }
  function ladder() {
    const t = clamp(elapsed / 4.06);
    const approach = smooth(0, 0.15, t);
    const rise = clamp((t - 0.14) / 0.86);
    const y = climbUp ? mix(lower, upper, rise) : mix(upper, lower, rise);
    p.x = mix(from.x, tx, approach);
    p.z = mix(from.z, tz + 4.02 - smooth(4.48, upper, y), approach);
    p.y = y;
    p.yaw = from.yaw + angle(-from.yaw) * approach;
    face(smooth(0, 0.23, t), 0, 0.055);
    if (t === 1) {
      p.climbing = false;
      p.deck = climbUp ? 2 : 1;
      if (climbUp) p.notice = 'Follow the gallery to the bell.';
    }
  }
  function ring() {
    const t = p.time - p.ringTime;
    const advance = smooth(-0.93, -0.34, t);
    p.x = mix(from.x, grip.x, advance);
    p.z = mix(from.z, grip.z, advance);
    p.yaw = from.yaw + angle(-from.yaw) * advance;
    p.speed = distance(from, grip) * Math.sin(advance * PI) * 2.5;
    if (t > 0.65) p.ringing = false;
  }
  function deck(dt, input) {
    const speed = (input.run ? 4.4 : 2.92) / max(1, hypot(input.forward, input.right));
    const vx = (sin(view.yaw) * input.forward + cos(view.yaw) * input.right) * speed;
    const vz = (-cos(view.yaw) * input.forward + sin(view.yaw) * input.right) * speed;
    const k = ease(21, dt);
    p.vx = mix(p.vx, vx, k);
    p.vz = mix(p.vz, vz, k);
    const limit = deckLimit(p.deck);
    const x = tx + clamp(p.x - tx + p.vx * dt, -limit, limit);
    const z = tz + clamp(p.z - tz + p.vz * dt, -limit, limit);
    const ox = p.x,
      oz = p.z;
    if (inGallery(x, p.z, p.deck)) p.x = x;
    if (inGallery(p.x, z, p.deck)) p.z = z;
    p.speed = mix(p.speed, hypot(p.x - ox, p.z - oz) / dt, k);
    if (abs(vx) + abs(vz) > 0.02) p.yaw += angle(atan2(vx, -vz) - p.yaw) * ease(16, dt);
  }
  function step(dt, input, freeLook) {
    if (b.mode === 'tied' && !p.deck && offset !== basinShift(p.x)) {
      select(p.x);
      tie(pier);
    }
    b.time = p.time;
    elapsed += dt;
    if (b.mode === 'tied') {
      if (
        !p.deck &&
        !p.mounted &&
        !freeLook &&
        p.x >= jetty.start &&
        p.x <= jetty.end &&
        abs(p.z - jetty.z) < 1.32 &&
        abs(angle(view.bearing - PI / 2)) < 0.41 &&
        p.speed > 0.6
      ) {
        view.tilt += max(0, 0.228 - view.tilt) * ease(2.3, dt);
      }
      if (p.climbing) ladder();
      else if (p.ringing) ring();
      else if (p.deck) {
        deck(dt, input);
        // Around the back of the tower, move the camera out past the
        // nearer corner instead of burying it in the masonry.
        if (!freeLook) {
          const inward = atan2(tx - p.x, p.z - tz);
          const diff = angle(inward - view.bearing);
          view.bearing += (diff - clamp(diff, -1.64, 1.64)) * ease(7, dt);
        }
      }
      if (p.deck) p.horse.time = p.time;
      actions();
      return !!p.deck;
    }
    p.horse.time = p.time;
    if (b.mode === 'boarding' || b.mode === 'leaving') transfer();
    else {
      if (b.mode === 'rowing') row(dt, input, freeLook);
      else if (b.mode === 'launch') {
        const to = launchPoint(dock),
          yaw = course(to, opposite(dock));
        const t = smooth(0, 1.23, elapsed);
        shiftBoat(t, to, yaw);
        face(t, yaw, 0.135);
        if (t === 1) {
          b.mode = 'rowing';
          elapsed = 0;
        }
      } else if (b.mode === 'mooring') {
        const t = smooth(0, 1.8, elapsed);
        shiftBoat(t, dock, dock.yaw);
        face(t, dock.exit, 0.07);
        b.turn *= exp(-5 * dt);
        b.speed *= exp(-4 * dt);
        b.power *= exp(-5 * dt);
        if (t === 1) {
          tie(dock);
          begin('leaving', b);
        }
      }
      p.x = b.x;
      p.z = b.z;
      p.y = 0;
      p.yaw = b.yaw;
    }
    actions();
    return true;
  }
  return { reset, valid, step, actions, interact, autoRow };
}
