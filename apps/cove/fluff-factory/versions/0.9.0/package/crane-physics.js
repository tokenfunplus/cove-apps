import { Vector3, Quaternion, Euler, MathUtils } from './three.js';
const { clamp, lerp } = MathUtils;
const vec = (...args) => new Vector3(...args);
const h = 1 / 120,
  gravity = 17.6,
  home = 5.38;
const portX = -2.85,
  portZ = 1.65;
const ease = (t) => t * t * (3 - 2 * t);
const axes = [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6].map((a) => [Math.cos(a), Math.sin(a)]);

// Fractions of a second never get rounded into a second physics step.
const n = vec(),
  arm = vec(),
  other = vec(),
  relative = vec(),
  spin = vec(),
  impulse = vec(),
  zero = vec();
const closest = vec(),
  along = vec(),
  surface = vec(),
  handle = vec(),
  turn = new Quaternion();

// Impulse at a point on a sphere cluster. Rotational inertia, capped dry
// friction and a compliant contact layer keep stuffed pieces from skating.
function collide(a, b, ball, normal, depth, speed = zero, soft = false) {
  arm.subVectors(ball.at, a.p).addScaledVector(normal, -ball.r);
  relative.crossVectors(a.w, arm).add(a.v);
  let denom = a.inv + spin.crossVectors(arm, normal).lengthSq() * a.inertia;
  if (b) {
    other.copy(arm).add(a.p).sub(b.p);
    relative.sub(b.v).sub(spin.crossVectors(b.w, other));
    denom += b.inv + spin.crossVectors(other, normal).lengthSq() * b.inertia;
  } else relative.sub(speed);
  const vn = relative.dot(normal);
  const rebound = vn < -1.1 && !soft ? (b ? 0.17 : 0.23) : 0;
  const correction = Math.min(
    soft ? 0.94 : 2.1,
    Math.max(0, depth - (soft ? 0.025 : 0.004)) * (soft ? 10 : 24)
  );
  const j = Math.max(0, (correction - vn * (1 + rebound)) / (denom * (soft ? 3.8 : 1)));
  if (!j) return;
  if (vn < -1.3) {
    a.squish = Math.max(a.squish, Math.min(1, -vn * 0.112));
    if (b) b.squish = Math.max(b.squish, a.squish * 0.65);
  }
  relative.addScaledVector(normal, -vn);
  const friction = Math.min(((soft ? 0.34 : 0.64) * j) / (relative.length() || 1), 0.49 / denom);
  impulse.copy(normal).multiplyScalar(j).addScaledVector(relative, -friction);
  a.v.addScaledVector(impulse, a.inv);
  a.w.addScaledVector(spin.crossVectors(arm, impulse), a.inertia);
  if (b) {
    b.v.addScaledVector(impulse, -b.inv);
    b.w.addScaledVector(spin.crossVectors(other, impulse), -b.inertia);
  }
  return -vn;
}

function rims(body, ball, x0, x1, z0, z1) {
  const { x, y, z } = ball.at;
  if (y > ball.r + 0.5 || x < x0 - ball.r || x > x1 + ball.r || z < z0 - ball.r || z > z1 + ball.r) return;
  n.set(x - clamp(x, x0, x1), y - clamp(y, 0, 0.5), z - clamp(z, z0, z1));
  const d = n.length();
  if (d < ball.r && d > 0.00001) collide(body, null, ball, n.multiplyScalar(1 / d), ball.r - d);
}
function bounds(body, ball) {
  const { x, y, z } = ball.at,
    r = ball.r;
  if (x - r < -4) collide(body, null, ball, n.set(1, 0, 0), r - 4 - x);
  if (x + r > 4) collide(body, null, ball, n.set(-1, 0, 0), x + r - 4);
  if (z - r < -2.8) collide(body, null, ball, n.set(0, 0, 1), r - 2.8 - z);
  if (z + r > 2.8) collide(body, null, ball, n.set(0, 0, -1), z + r - 2.8);
  if (x < -1.7 && z > 0.5) return;
  let hit = 0;
  if (y < r) {
    body.rest = true;
    hit = collide(body, null, ball, n.set(0, 1, 0), r - y);
  }
  rims(body, ball, -1.75, -1.65, 0.5, 2.8);
  rims(body, ball, -4, -1.7, 0.45, 0.55);
  return hit;
}

function world(body) {
  body.top = -Infinity;
  body.bottom = Infinity;
  for (const ball of body.balls) {
    ball.at.copy(ball.local).applyQuaternion(body.q).add(body.p);
    body.top = Math.max(body.top, ball.at.y + ball.r);
    body.bottom = Math.min(body.bottom, ball.at.y - ball.r);
  }
}

function bodyFor(model, index) {
  const balls = model.balls.map(({ x, y, z, r }) => ({ local: vec(x, y, z), at: vec(), r }));
  const size = Math.max(...balls.map((b) => b.local.length() + b.r));
  const mass = clamp(model.mass, 0.52, 1.55);
  return {
    model,
    index,
    balls,
    mass,
    size,
    inv: 1 / mass,
    inertia: 1 / (mass * (0.112 + 0.11 * size * size)),
    p: vec(),
    q: new Quaternion(),
    v: vec(),
    w: vec(),
    grip: 0,
    squish: 0,
    won: false,
    time: 0,
  };
}

function hand() {
  return axes.map(() => [vec(), vec(), vec(), vec()]);
}
// The visual model uses these same hinge coordinates and fingertip paths.
function articulate(points, x, y, z, closure) {
  const theta = 0.26 + 0.67 * closure;
  for (let i = 0; i < 3; i++) {
    const [dx, dz] = axes[i];
    let radius = 0.225,
      level = y;
    // Stop opening against the window instead of protruding through it.
    const limit = Math.min(
      (4 - 0.095 - Math.sign(dx) * x) / Math.abs(dx),
      (2.8 - 0.095 - Math.sign(dz) * z) / Math.abs(dz)
    );
    points[i][0].set(x + dx * radius, y, z + dz * radius);
    for (let k = 1; k <= 3; k++) {
      const a = theta + [0, 0, 1.14, 2.05][k],
        length = [0, 0.87, 0.83, 0.34][k];
      radius += length * Math.cos(a);
      level -= length * Math.sin(a);
      points[i][k].set(x + dx * Math.min(limit, radius), level, z + dz * Math.min(limit, radius));
    }
  }
}

function distanceToSegment(a, b, point) {
  along.subVectors(b, a);
  const t = clamp(closest.subVectors(point, a).dot(along) / (along.lengthSq() || 1), 0, 1);
  closest.copy(a).addScaledVector(along, t);
  n.subVectors(point, closest);
  return t;
}

// Each pad contributes only its deepest contact. The centroid must lie
// between supporting pads, and the tips must reach below the center of mass.
function gripTest(body, m, push) {
  let pressure = 0,
    support = 0,
    contacts = 0;
  const radial = Math.hypot(body.p.x - m.x, body.p.z - m.z);
  if (radial > body.size + 1.6 || body.top < m.y - 1.65) return null;
  for (let i = 0; i < 3; i++) {
    const finger = m.fingers[i],
      old = m.previous[i];
    let nearest = -Infinity,
      side = 0;
    for (let k = 1; k < 4; k++) {
      const a = finger[k - 1],
        b = finger[k];
      for (const ball of body.balls) {
        const t = distanceToSegment(a, b, ball.at);
        const d = n.length(),
          depth = ball.r + 0.087 - d;
        if (depth > nearest && k > 1) {
          nearest = depth;
          side = (closest.x - body.p.x) * axes[i][0] + (closest.z - body.p.z) * axes[i][1];
        }
        if (push && depth > 0 && d > 0.0001) {
          surface
            .lerpVectors(old[k - 1], old[k], t)
            .sub(closest)
            .multiplyScalar(-1 / h);
          collide(body, null, ball, n.multiplyScalar(1 / d), depth, surface, true);
        }
      }
    }
    if (nearest > -0.012 && side > 0.036) {
      pressure += clamp((nearest + 0.065) * 6, 0, 1);
      support += Math.min(0.32, side);
      contacts++;
    }
  }
  const reach = body.p.y - m.fingers[0][3].y;
  return { contacts, pressure, support, reach, radial };
}

const places = [
  [0.96, 1.36],
  [-0.84, 1.41],
  [2.86, 1.32],
  [-2.86, -1.08],
  [-1.02, -1.39],
  [0.96, -1.44],
  [2.93, -1.38],
  [0.16, 0.2],
  [2.11, 0.03],
  [-1.14, -0.45],
  [1.24, -0.67],
];

export class CranePhysics {
  constructor(models, event = () => {}) {
    this.bodies = models.map(bodyFor);
    this.event = event;
    this.time = 0;
    this.target = vec(portX, home, portZ);
    this.trolley = this.target.clone();
    this.speed = vec();
    this.x = this.target.x;
    this.y = home;
    this.z = this.target.z;
    this.fingers = hand();
    this.previous = hand();
    this.timer = this.accumulator = this.closure = this.lastImpact = 0;
    this.phase = 'aim';
    this.shuffle(false);
  }
  shuffle(mix = true, random = Math.random) {
    const slots = places.slice(0, mix ? Math.max(7, this.bodies.length) : this.bodies.length);
    if (mix)
      for (let i = slots.length - 1; i; i--) {
        const j = Math.floor(random() * (i + 1));
        [slots[i], slots[j]] = [slots[j], slots[i]];
      }
    this.phase = 'aim';
    this.timer = this.closure = this.accumulator = 0;
    this.hold = this.result = null;
    this.returning = false;
    this.slipped = false;
    this.y = home;
    this.speed.set(0, 0, 0);
    this.target.set(portX, home, portZ);
    this.trolley.copy(this.target);
    this.x = this.target.x;
    this.z = this.target.z;
    articulate(this.fingers, this.x, this.y, this.z, 0);
    for (const b of this.bodies) {
      const [x, z] = slots[b.index];
      const jitter = mix ? 0.18 : 0.06;
      b.p.set(
        x + (random() - 0.5) * jitter,
        1.1 + random() * 0.65 + (b.index >= 7 && !mix ? 1.25 : mix ? b.index * 0.18 : 0),
        z + (random() - 0.5) * jitter
      );
      b.v.set(0, 0, 0);
      b.w.set(0, 0, 0);
      b.rest = false;
      b.grip = b.squish = 0;
      b.won = false;
      b.q.setFromEuler(
        new Euler(-0.82 - random() * 0.42, (random() - 0.5) * 0.65, (random() - 0.5) * 0.58, 'YXZ')
      );
      world(b);
    }
  }
  aim(x, z) {
    if (this.phase !== 'aim') return;
    this.target.x = clamp(x, -3.32, 3.32);
    this.target.z = clamp(z, -2.12, 2.12);
  }
  nudgeToward(x, z) {
    const dx = x - this.target.x,
      dz = z - this.target.z;
    const fraction = 0.11 / Math.max(0.11, Math.hypot(dx, dz));
    this.aim(this.target.x + dx * fraction, this.target.z + dz * fraction);
  }
  get overChute() {
    return this.trolley.x < -1.7 && this.trolley.z > 0.5;
  }
  get swinging() {
    return (
      this.trolley.distanceToSquared(this.target) > 0.0025 ||
      Math.hypot(this.x - this.trolley.x, this.z - this.trolley.z) > 0.075 ||
      this.speed.length() > 0.8
    );
  }
  drop() {
    if (this.phase !== 'aim' || this.overChute || this.bodies.every((b) => b.won)) return false;
    this.result = null;
    this.slipped = false;
    this.returning = false;
    // The brake stops the rail where it is. A swinging claw retains momentum
    // as the cable pays out instead of waiting for a perfect alignment.
    this.target.copy(this.trolley);
    for (const b of this.bodies) b.lever = null;
    this.change('down');
    this.event('start');
    return true;
  }
  next() {
    if (this.phase !== 'won' && this.phase !== 'miss') return;
    if (this.bodies.every((b) => b.won)) return this.shuffle(true);
    this.result = null;
    this.change('aim');
  }
  change(phase) {
    this.phase = phase;
    this.timer = 0;
  }
  advance(seconds) {
    this.accumulator += Math.min(seconds, 0.18);
    while (this.accumulator + 1e-10 >= h) {
      this.step();
      this.accumulator -= h;
    }
  }
  moveHand() {
    const phase = this.phase,
      t = this.timer;
    this.previous.forEach((f, i) => f.forEach((p, k) => p.copy(this.fingers[i][k])));
    const dest = this.target;
    if (phase === 'return' || phase === 'release' || phase === 'settle') {
      // An empty claw can open on the way home. Resetting over the outlet
      // also means a failed grab requires a fresh aim.
      const travel =
        phase === 'return'
          ? ease(Math.min(1, t / this.duration))
          : this.returning
            ? 1
            : ease(Math.min(1, (t + (phase === 'settle' ? 0.43 : 0)) / 0.94));
      this.trolley.set(lerp(dest.x, portX, travel), home, lerp(dest.z, portZ, travel));
    } else if (phase === 'aim' || phase === 'down') {
      const speed = 6.2 * h;
      this.trolley.x += clamp(dest.x - this.trolley.x, -speed, speed);
      this.trolley.z += clamp(dest.z - this.trolley.z, -speed, speed);
    }
    // Damped suspension. A long cable trails the rail more than a short one.
    const stiffness = 260 / (1 + (home - this.y) * 1.42);
    const damping = phase === 'down' ? 0.38 : 0.91;
    for (const key of ['x', 'z']) {
      const v =
        (this.trolley[key] - this[key]) * stiffness - damping * Math.sqrt(stiffness) * this.speed[key];
      this.speed[key] += v * h;
      this[key] += this.speed[key] * h;
      const bound = key === 'x' ? 3.61 : 2.41;
      if (Math.abs(this[key]) > bound) {
        this[key] = clamp(this[key], -bound, bound);
        this.speed[key] *= -0.18;
      }
    }
    const oldY = this.y;
    if (phase === 'down') {
      this.y = Math.max(1.51, this.y - h * Math.min(4.9, (home - this.y) * 5 + 1.7));
      let stop = this.y <= 1.51;
      for (const b of this.bodies) {
        if (b.won) continue;
        for (const ball of b.balls) {
          if (
            Math.hypot(ball.at.x - this.x, ball.at.z - this.z) < ball.r + 0.17 &&
            this.y <= ball.at.y + ball.r + 0.02
          )
            stop = true;
        }
      }
      if (stop) {
        this.low = this.y;
        this.change('close');
        this.event('close');
      }
    } else if (phase === 'close') {
      this.closure = ease(Math.min(1, t / 0.56));
    } else if (phase === 'up') {
      this.y = lerp(this.low, home, ease(Math.min(1, t / 1.22)));
      if (t >= 1.22) {
        this.returning = !!this.hold;
        if (this.hold) {
          this.duration = 0.75 + Math.hypot(dest.x - portX, dest.z - portZ) / 5.5;
          this.change('return');
        } else this.change('release');
      }
    } else if (phase === 'return' && t > this.duration + 0.19) {
      this.change('release');
    } else if (phase === 'release') {
      this.closure = this.closed * (1 - ease(Math.min(1, t / 0.43)));
      if (this.hold && t > 0.13) {
        this.hold = null;
        this.event('release');
      }
      if (t >= 0.43) this.change('settle');
    } else if (phase === 'settle' && t > 0.66) {
      this.target.copy(this.trolley);
      this.change(this.result ? 'won' : 'miss');
      this.event(this.phase);
    }
    this.speed.y = (this.y - oldY) / h;
    articulate(this.fingers, this.x, this.y, this.z, this.closure);
  }
  squeeze() {
    let best = null,
      rank = 0;
    for (const b of this.bodies) {
      if (b.won) continue;
      const test = gripTest(b, this, true);
      // Measure the initial lever arm before a descending prong can push
      // a tilted prize into the middle of the claw.
      if (test && b.lever === null && (test.contacts || this.phase === 'close')) b.lever = test.radial;
      if (!test || this.phase !== 'close') continue;
      const { contacts, pressure, support, reach, radial } = test;
      if (contacts < 2 || reach < -0.05 || radial > 0.59 || support < 0.19) continue;
      const score =
        pressure * 0.38 + contacts * 0.2 + support * 0.47 + Math.min(0.2, reach * 0.6) - radial * 0.76;
      if (score > rank) {
        rank = score;
        best = b;
      }
    }
    if (this.phase !== 'close' || this.timer < 0.2 || (this.timer < 0.56 && !(best && rank >= 1.49)))
      return;
    this.closed = this.closure;
    this.returning = false;
    this.change('up');
    if (!best) return;
    // Closing the fingers can shove a prize towards the center. Force spent
    // dislodging it is no longer available as normal force on the pads.
    rank -= Math.max(0, best.lever - 0.055) * 3.15;
    if (rank < 0.5) return;
    const offset = best.p.clone().sub(handle.set(this.x, this.y, this.z));
    this.hold = {
      b: best,
      offset,
      rank,
      slip: 0,
      local: offset.clone().multiplyScalar(-0.32).applyQuaternion(best.q.clone().invert()),
    };
  }
  lift() {
    const grip = this.hold;
    if (!grip) return;
    const { b, offset, rank, local } = grip;
    // A compliant pinch carries load until gravity, lever arm and acceleration
    // overcome pad friction. The prize remains a free rotating body.
    const r = arm.copy(local).applyQuaternion(b.q);
    const error = handle.set(this.x, this.y, this.z).addScaledVector(offset, 0.68).sub(b.p).sub(r);
    error.y -= grip.slip;
    const force = impulse
      .copy(error)
      .multiplyScalar(205)
      .addScaledVector(this.speed, 18)
      .addScaledVector(b.v, -18);
    force.y += gravity;
    const capacity = (12 + rank * 14) / b.mass;
    const overload = Math.max(0, force.length() - capacity);
    grip.slip += h * (overload * 0.058 + Math.max(0, 1.4 - rank) * 0.91);
    force.clampLength(0, capacity);
    b.v.addScaledVector(force, h);
    b.w.addScaledVector(spin.crossVectors(r, force), h * b.mass * b.inertia * 0.33);
    b.w.multiplyScalar(0.962);
    if (grip.slip > 0.34 || error.length() > 0.57) {
      this.slipped = true;
      this.hold = null;
    }
  }
  step() {
    this.time += h;
    this.timer += h;
    this.moveHand();
    this.lift();
    let impact = 0;
    for (const b of this.bodies) {
      if (b.won) continue;
      b.time = this.time;
      b.grip = lerp(b.grip, b === this.hold?.b ? 1 : 0, 0.15);
      b.squish *= 0.917;
      if (b.rest) {
        b.v.x *= 0.986;
        b.v.z *= 0.986;
      }
      b.v.y -= gravity * h;
      b.v.multiplyScalar(0.998);
      b.w.multiplyScalar(b.rest ? 0.94 : 0.996).clampLength(0, 9);
      b.p.addScaledVector(b.v, h);
      const a = b.w.length();
      if (a > 0.00001)
        b.q.premultiply(turn.setFromAxisAngle(n.copy(b.w).multiplyScalar(1 / a), a * h)).normalize();
      world(b);
      b.rest = false;
      for (const ball of b.balls) impact = Math.max(impact, bounds(b, ball) || 0);
      if (b.p.y < -0.47 && b.p.x < -1.7 && b.p.z > 0.5) {
        b.won = true;
        if (!this.result) this.result = b;
        if (this.hold?.b === b) this.hold = null;
      }
    }
    for (const a of this.bodies) {
      if (a.won) continue;
      for (let k = a.index + 1; k < this.bodies.length; k++) {
        const b = this.bodies[k];
        if (b.won || a.p.distanceToSquared(b.p) > (a.size + b.size) ** 2) continue;
        for (const l of a.balls)
          for (const r of b.balls) {
            n.subVectors(l.at, r.at);
            const dist = n.lengthSq(),
              span = l.r + r.r;
            if (dist >= span * span || dist < 1e-10) continue;
            const d = Math.sqrt(dist);
            collide(a, b, l, n.multiplyScalar(1 / d), span - d);
          }
      }
    }
    if (this.phase === 'close' || this.phase === 'down') this.squeeze();
    if (impact > 2.2 && this.time - this.lastImpact > 0.155) {
      this.lastImpact = this.time;
      this.event('bump', Math.min(1, impact / 9));
    }
  }
}
