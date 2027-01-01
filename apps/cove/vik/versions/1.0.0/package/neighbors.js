import { basinShift } from './wonders.js';
import { mealPeriod } from './homelife-state.js';
import { hearths, footpath } from './hearths.js';
import { waterline } from './hinterland.js';
import { eyeHeight } from './acting.js';
import { rounds } from './hamlet.js';
import { posts, recoverPost, restHours } from './wander.js';
import { clamp, smooth, jetty } from './valley.js';

const routes = rounds.concat(posts.map((s) => s.path));
const { atan2, hypot, sin, cos, abs, min, max, exp } = Math;
const angle = (a) => atan2(sin(a), cos(a));
const ease = (rate, dt) => 1 - exp(-rate * dt);
const pace = [1.16, 1.05, 0.91, 1.28, 0.97, 1.09, 1.57, 1.04, 1.31];
const gap = (a, b) => hypot(a.x - b.x, a.z - b.z);

// Working, walking and greetings all run on valley time. Only the person
// in conversation waits for a reply, so the rest of the village keeps moving.
export function neighborhood(p, height, objects) {
  // Route bounds never move. Only routes that can overlap need to yield
  // to each other, even when a distant settlement is running at a low rate.
  for (const post of posts) objects.box?.(...post.lamp, 0.28, 0.28, 0, 3.25, 'wood');
  // The path-facing half of the awning stays open for a visitor.
  for (const h of hearths)
    if (h.tent) {
      objects.box?.(h.x - 1.53 * sin(h.yaw), h.z - 1.53 * cos(h.yaw), 1.21, 0.9, h.yaw, 2.63, 'tent');
    }
  let population;
  const bounds = routes.map((path, id) => {
    const xs = path.map((a) => a[0]),
      zs = path.map((a) => a[1]);
    xs.push(hearths[id].x);
    zs.push(hearths[id].z);
    return {
      x0: Math.min(...xs) - 3,
      x1: Math.max(...xs) + 3,
      z0: Math.min(...zs) - 3,
      z1: Math.max(...zs) + 3,
    };
  });
  const peers = bounds.map((a, id) =>
    bounds.flatMap((b, i) =>
      i !== id && b.x1 >= a.x0 && b.x0 <= a.x1 && b.z1 >= a.z0 && b.z0 <= a.z1 ? [i] : [],
    ),
  );
  function reset(save) {
    p.neighbor = p.speaker = null;
    p.bellRung = save?.bellRung === true;
    p.memory = rounds.map((_, i) => (Number.isInteger(save?.memory?.[i]) ? save.memory[i] & 31 : 0));
    p.post = recoverPost(save?.post);
    population = routes.map((path, route) => {
      const post = route - rounds.length;
      const id = posts[post]?.actor ?? route;
      const [x, z, wait, yaw] = path[0];
      return {
        id,
        route,
        post: post >= 0 ? post : undefined,
        eyeHeight: eyeHeight(id),
        x,
        z,
        ground: height,
        y: height(x, z),
        yaw: yaw ?? atan2(path[1][0] - x, z - path[1][1]),
        time: id * 7.313,
        target: 1,
        pending: 0,
        wait,
        speed: 0,
        look: 0,
        lookPitch: 0,
        work: wait > 0 ? 1 : 0,
        wave: 0,
        talk: 0,
        speaking: false,
        voice: 0,
        welcome: 0,
        noticed: false,
        blocked: 0,
      };
    });
    p.locals = population.slice(0, rounds.length);
    p.wanderers = population.slice(rounds.length);
    reschedule();
  }
  function curfew() {
    return restHours(p.climate);
  }
  function showers() {
    return p.climate && (p.climate.rain > 0.05 || p.climate.snow > 0.05);
  }
  function reschedule() {
    // Loading and a deliberate time skip take place off camera. Ordinary
    // changes of weather and light always use the walking transitions.
    const asleep = !!curfew();
    for (const n of population) {
      if (n === p.speaker) continue;
      const h = hearths[n.route];
      const indoors = asleep || (!h.tent && !!mealPeriod(p.climate));
      const dry = !(indoors || showers());
      n.homeEntry = null;
      n.sleeping = asleep;
      n.sheltered = !dry;
      n.inside = indoors ? 1 : 0;
      n.homeward = !dry;
      n.raining = !!showers();
      n.trip = null;
      n.retry = -1;
      n.speed = n.wave = n.welcome = n.blocked = n.still = n.pending = 0;
      n.noticed = false;
      const [x, z, wait, yaw] = routes[n.route][0];
      n.x = dry ? x : h.x;
      n.z = dry ? z : h.z;
      n.y = height(n.x, n.z);
      n.yaw = dry ? (yaw ?? n.yaw) : Math.PI - h.yaw;
      n.target = 1;
      n.wait = dry ? wait : 0;
      n.work = n.wait > 0 ? 1 : 0;
    }
    find();
  }
  const clearFoot = (x, z) => objects.clear(x, z, 0.265) && height(x, z) >= waterline(x, z) + 0.04;
  function commute(n, dt) {
    const h = hearths[n.route];
    const night = curfew(),
      indoors = night || (!h.tent && !!mealPeriod(p.climate)),
      home = !!(indoors || showers());
    // Tents stay open for business during meals. At a house, the doorstep
    // handoff is shared by the outdoor and indoor character rigs.
    if (n.sheltered && indoors) {
      n.yaw += angle(-h.yaw - n.yaw) * ease(7, dt);
      n.inside = min(1, n.inside + dt * 0.89);
      if (n.inside > 0.5 && n.homeEntry == null && n.inside < 1) n.homeEntry = p.climate.minutes;
      n.sleeping = night && n.inside === 1;
      return true;
    }
    if (n.inside > 0) {
      n.inside = max(0, n.inside - dt * 0.88);
      n.homeEntry = null;
      n.sleeping = n.sleeping && n.inside > 0;
      n.yaw += angle(Math.PI - h.yaw - n.yaw) * ease(7, dt);
      return true;
    }
    if (home !== n.homeward) {
      n.homeward = home;
      n.sheltered = false;
      n.wait = 0;
      n.trip = null;
      n.retry = 0;
      if (!home) {
        let best = Infinity;
        const path = routes[n.route];
        for (const [i, [x, z]] of path.entries()) {
          const d = hypot(n.x - x, n.z - z);
          if (d < best && clearFoot(x, z)) {
            best = d;
            n.target = i;
          }
        }
      }
    }
    if (n.sheltered) {
      n.yaw += angle(Math.PI - h.yaw - n.yaw) * ease(5, dt);
      return true;
    }
    if (!home && !n.trip && n.retry === -1) return false;
    if (n.retry > 0) {
      n.retry -= dt;
      return true;
    }
    if (!n.trip) {
      const [x, z] = routes[n.route][n.target];
      n.trip = footpath(n, home ? h : { x, z }, clearFoot);
      if (!n.trip.length) {
        n.trip = null;
        n.retry = 3;
        return true;
      }
    }
    const next = n.trip[0],
      d = gap(n, next);
    const yaw = atan2(next.x - n.x, n.z - next.z);
    n.yaw += angle(yaw - n.yaw) * ease(11, dt);
    const stride = pace[n.id] * (home && n.raining ? 2.23 : 1.21);
    const f = d < 0.02 ? 1 : min(1, (stride * dt * max(0.24, cos(yaw - n.yaw))) / d);
    const x = n.x + f * (next.x - n.x),
      z = n.z + f * (next.z - n.z);
    if (!objects.clear(x, z, 0.18) || height(x, z) < waterline(x, z) + 0.016) {
      n.trip = null;
      n.retry = 0.32;
      return true;
    }
    n.x = x;
    n.z = z;
    if (f === 1) {
      n.trip.shift();
      if (!n.trip.length) {
        n.trip = null;
        n.retry = -1;
        n.sheltered = home;
      }
    }
    return true;
  }
  function clearLine(n) {
    // Reject greetings across a fence, the corner of a house or deep water.
    for (let j = 1; j <= 7; j++) {
      const x = p.x + ((n.x - p.x) * j) / 8,
        z = p.z + ((n.z - p.z) * j) / 8;
      if (!objects.clear(x, z, 0.14) || height(x, z) < waterline(x, z) - 0.1) return false;
    }
    return true;
  }
  function find() {
    if (p.speaker) return;
    const last = p.neighbor;
    p.neighbor = null;
    if (p.room || !p.grounded || p.rideState !== 'foot' || p.onLake || p.lakeAction) return;
    if (p.x >= jetty.start && p.x <= jetty.end && abs(p.z - jetty.z) <= jetty.width / 2) return;
    let best = p.nearHorse ? gap(p, p.horse) : Infinity;
    for (const n of population) {
      if (n.sleeping || n.inside > 0 || curfew()) continue;
      const distance = gap(p, n);
      if (distance > (last === n ? 3.21 : 2.77) || abs(n.y - p.y) > 1.45) continue;
      const score = distance - (last === n ? 0.35 : 0);
      if (score < best && clearLine(n)) {
        p.neighbor = n;
        best = score;
      }
    }
  }
  function begin() {
    find();
    if (p.speaker || !p.neighbor) return false;
    const n = (p.speaker = p.neighbor);
    p.speed = p.vx = p.vz = p.vy = p.turn = 0;
    p.edge = null;
    n.welcome = 0;
    return true;
  }
  function end() {
    if (p.speaker) {
      p.speaker.voice = 0;
      p.speaker.speaking = false;
      p.speaker.utterance = null;
    }
    p.speaker = null;
    find();
  }
  function avoid() {
    for (const n of population) {
      if (n.inside > 0.25) continue;
      const d = gap(n, p);
      if (d >= 0.88 || p.y - n.y > 1.7 || n.y - p.y > 1.6) continue;
      const direction = atan2(p.x - n.x, p.z - n.z);
      p.x = n.x + sin(direction) * 0.88;
      p.z = n.z + cos(direction) * 0.88;
    }
  }
  function move(n, dt) {
    const path = routes[n.route];
    if (n.wait > 0) {
      n.wait = max(0, n.wait - dt);
      return;
    }
    const [x, z, wait] = path[n.target];
    const d = hypot(x - n.x, z - n.z);
    if (d < 0.025) {
      n.wait = wait;
      n.target = (n.target + 1) % path.length;
      return;
    }
    const yawTo = atan2(x - n.x, n.z - z);
    const speed = pace[n.id] * min(1, 0.16 + d * 2.7) * max(0.15, cos(n.yaw - yawTo));
    n.yaw += angle(yawTo - n.yaw) * ease(7, dt);
    let dx = (x - n.x) / d,
      dz = (z - n.z) / d;
    // Yield to someone crossing the path. Walk around a stationary
    // obstacle on the clear side, then steer back to the same waypoint.
    const step = min(d, speed * dt);
    let nearest = Infinity,
      side = 0;
    function yieldTo(other, radius) {
      if (other.inside > 0.25) return;
      const vx = other.x - n.x,
        vz = other.z - n.z;
      const ahead = vx * dx + vz * dz;
      const cross = vx * dz - vz * dx;
      if (ahead > 0 && ahead < radius + 0.55 && abs(cross) < radius && ahead < nearest) {
        nearest = ahead;
        side = cross > 0 ? -1 : 1;
      }
    }
    if (!p.room) yieldTo(p, 0.98);
    yieldTo(p.horse, 1.47);
    for (const id of peers[n.route]) yieldTo(population[id], 0.78);
    if (side) {
      n.blocked += dt;
      if (n.blocked < 0.54) return;
      const lateral = side * 1.29;
      const along = clamp(nearest - 1, -0.2, 0.7);
      const len = hypot(lateral, along);
      [dx, dz] = [(dx * along + dz * lateral) / len, (dz * along - dx * lateral) / len];
      n.yaw += angle(atan2(dx, -dz) - n.yaw) * ease(18, dt);
    } else n.blocked = 0;
    const nx = n.x + dx * step,
      nz = n.z + dz * step;
    if (!clearFoot(nx, nz)) return;
    n.x = nx;
    n.z = nz;
  }
  function tick(step) {
    if (p.post.tailwind > 0 && !p.speaker) p.post.tailwind = max(0, p.post.tailwind - step);
    if (p.ringing && !basinShift(p.x)) p.bellRung = true;
    find();
    for (const n of population) {
      const d = gap(n, p);
      // Keep distant paths and work clocks advancing. Vary their tick
      // intervals slightly to avoid synchronizing the entire population.
      n.pending += step;
      if (n.post != null && d > 220 && n.pending < 0.4 + n.post * 0.009) continue;
      if (d > 158 && n !== p.speaker && n.pending < 0.115 + (n.id % 7) * 0.005) continue;
      const dt = n.pending;
      n.pending = 0;
      const ox = n.x,
        oz = n.z,
        threshold = n.inside;
      const talking = p.speaker === n;
      n.time += dt;
      n.raining = !!showers();
      n.voice = max(0, n.voice - dt);
      n.speaking = talking && n.voice > 0;
      if (d > 6) n.noticed = false;
      if (!n.noticed && n === p.neighbor && !talking) {
        n.noticed = true;
        n.welcome = 2.65;
      }
      n.welcome = max(0, n.welcome - dt);
      const greeting =
        !curfew() && (!showers() || n.sheltered) && n.welcome > 0 && p.neighbor === n && !p.speaker;
      const toward = atan2(p.x - n.x, n.z - p.z);
      if (talking || greeting) {
        // Give the eyes and neck a short lead over the shoulders.
        const offset = talking ? (n.id % 2 ? 0.124 : -0.124) : 0;
        n.yaw += angle(toward + offset - n.yaw) * ease(talking ? 6 : 4.1, dt);
        if (talking) p.yaw += angle(toward + Math.PI - p.yaw) * ease(10, dt);
      } else if (commute(n, dt)) {
        n.y = height(n.x, n.z);
      } else {
        if (n.wait > 0) {
          const path = routes[n.route];
          const stop = path[(n.target + path.length - 1) % path.length];
          n.yaw += angle((stop[3] ?? n.yaw) - n.yaw) * ease(4, dt);
        }
        move(n, dt);
        if (n.post != null) {
          // A fallen tree or a fresh obstacle may interrupt a walk. Turn
          // back to another stop instead of pushing against it forever.
          n.still = n.wait > 0 || ox !== n.x || oz !== n.z ? 0 : (n.still || 0) + dt;
          if (n.still > 1.8) {
            n.target = (n.target + 1) % routes[n.route].length;
            n.still = 0;
          }
        }
        n.y = height(n.x, n.z);
      }
      const delta = angle(toward - n.yaw);
      const glance =
        !p.room && !p.onLake && d < 4.9 && (talking || greeting || abs(delta) < 1.62)
          ? clamp(delta, -0.87, 0.87) * (1 - smooth(3, 4.9, d))
          : 0;
      n.look += (glance - n.look) * ease(talking || greeting ? 14 : 6, dt);
      n.eyeLead = glance - n.look;
      const rise = talking || greeting ? clamp(atan2(p.y - n.y + 1.57 - n.eyeHeight, d), -0.37, 0.37) : 0;
      n.lookPitch += (rise - n.lookPitch) * ease(6, dt);
      const distance = hypot(n.x - ox, n.z - oz) + 1.29 * abs(n.inside - threshold);
      n.speed += (distance / dt - n.speed) * ease(15, dt);
      n.talk += ((talking ? 1 : 0) - n.talk) * ease(6.8, dt);
      n.wave += ((greeting && n.welcome > 1.07 ? 1 : 0) - n.wave) * ease(6, dt);
      const work = !talking && !greeting && !n.sheltered ? smooth(0, 0.57, n.wait) : 0;
      n.work += (work - n.work) * ease(5.5, dt);
    }
  }
  return { reset, tick, begin, end, avoid, reschedule };
}
