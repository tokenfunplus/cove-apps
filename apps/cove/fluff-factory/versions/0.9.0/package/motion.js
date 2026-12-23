import * as T from './three.js';

const { clamp } = T.MathUtils;
const BASE = 1.55;
const GRAVITY = 25;
const UP = new T.Vector3(0, 1, 0);

// Semi-implicit spring integration, substepped even during low frame rates.
function spring(x, velocity, target, frequency, damping, dt) {
  return velocity + dt * frequency * ((target - x) * frequency - 2 * damping * velocity);
}

export class Motion {
  constructor(shape = null) {
    this.base = shape?.height / 2 || BASE;
    this.support = shape?.support;
    this.position = new T.Vector3();
    this.rotation = new T.Euler();
    this.scale = new T.Vector3();
    this.ears = [new T.Vector2(), new T.Vector2()];
    this.earRates = [new T.Vector2(), new T.Vector2()];
    this.spin = new T.Vector3();
    this.velocity = new T.Vector3();
    this.target = new T.Vector3();
    this.hand = new T.Vector3();
    this.handSpeed = new T.Vector3();
    this.puff = 0;
    this.anchor = new T.Vector3();
    this.pivot = new T.Vector3();
    this.offset = new T.Vector3();
    this.ray = new T.Vector3();
    this.normal = new T.Vector3();
    this.q = new T.Quaternion();
    this.joint = new T.Euler();
    this.setBounds(2, 2.75);
    this.reset();
  }

  reset() {
    this.position.set(0, this.base, 0);
    this.rotation.set(0, 0, 0);
    this.scale.setScalar(1);
    this.velocity.setScalar(0);
    this.spin.setScalar(0);
    this.ears.forEach((v) => v.setScalar(0));
    this.earRates.forEach((v) => v.setScalar(0));
    this.height = this.stretch = 0;
    this.grabbing = false;
    this.ear = -1;
  }

  setBounds(maxX, maxY) {
    this.maxX = Math.max(0, maxX);
    this.maxY = Math.max(this.base, maxY);
    this.position.x = clamp(this.position.x, -this.maxX, this.maxX);
    this.position.y = Math.min(this.maxY, this.position.y);
  }

  earRotation() {
    const angles = this.ears[this.ear];
    return this.q.setFromEuler(this.joint.set(angles.y, 0, angles.x));
  }

  grab(hit, ear = -1, yaw = 0) {
    this.grabbing = true;
    this.ear = ear;
    this.target.copy(hit);
    this.hand.copy(hit);
    this.handSpeed.setScalar(0);
    this.velocity.setScalar(0);
    // Undo all ancestors at pick time so the same tuft stays under the pointer.
    this.anchor
      .copy(hit)
      .sub(this.position)
      .applyQuaternion(this.q.setFromEuler(this.rotation).invert())
      .divide(this.scale)
      .applyAxisAngle(UP, -yaw);
    if (ear >= 0) {
      this.pivot.set(ear - 0.5, 1.06 + 0.087 * this.puff, 0);
      this.anchor.sub(this.pivot).applyQuaternion(this.earRotation().invert());
    }
    this.restY = this.base + this.anchor.y + (ear >= 0 ? this.pivot.y : 0);
    // The longer the lever, the more of the initial lift goes into bending.
    this.slack = 1.18 + (ear === 1 ? 1.4 * this.anchor.x ** 2 : 0);
  }

  drag(target) {
    this.target.copy(target);
  }

  release() {
    this.grabbing = false;
    this.ear = -1;
  }

  drop() {
    if (this.grabbing) this.release();
    if (this.height > 0.1) {
      this.velocity.y = Math.min(0, this.velocity.y);
    } else {
      this.velocity.y = Math.sqrt(2 * GRAVITY * Math.max(0, this.maxY - this.base)) * 0.94;
      this.spin.z = 1.8;
      this.spin.x = -0.65;
    }
  }

  // Project the supporting volumes onto world up, including rotated scale.
  // Foot spacing and tail extension match the fill-dependent pose in bunny.js.
  floor(yaw) {
    const n = this.normal
      .copy(UP)
      .applyQuaternion(this.q.setFromEuler(this.rotation).invert())
      .multiply(this.scale)
      .applyAxisAngle(UP, -yaw);
    if (this.support) return this.support(n);
    const feet =
      1.154 * n.y +
      (0.535 + 0.075 * this.puff) * Math.abs(n.x) -
      0.479 * n.z +
      Math.hypot(0.39 * n.x, 0.396 * n.y, 0.44 * n.z);
    const belly = 0.69 * n.y + Math.hypot(0.76 * n.x, 0.84 * n.y, 0.72 * n.z);
    const tail = 1.025 * n.y + (0.718 + 0.128 * this.puff) * n.z + 0.244 * n.length();
    return Math.max(feet, belly, tail);
  }

  step(dt, fill = 70, yaw = 0, test) {
    this.puff = (fill - 70) / 55;
    const soft = clamp((100 - fill) / 75, 0, 1);
    const elapsed = clamp(dt, 0, 0.1);
    const count = Math.ceil(elapsed * 180);
    for (let i = 0; i < count; i++) {
      this.advance(elapsed / count, soft, yaw);
      test?.sample(this);
    }
    if (
      this.grabbing ||
      this.height ||
      this.stretch > 0.0001 ||
      Math.abs(this.position.z) > 0.0005 ||
      this.velocity.lengthSq() > 0.0001 ||
      this.spin.lengthSq() > 0.0001 ||
      Math.abs(this.rotation.z) + Math.abs(this.rotation.x) > 0.001 ||
      this.ears.some((v, i) => v.lengthSq() > 0.000001 || this.earRates[i].lengthSq() > 0.0001)
    ) {
      return true;
    }
    const x = this.position.x;
    this.reset();
    this.position.x = x;
    return false;
  }

  advance(dt, soft, yaw) {
    const { hand, handSpeed, offset, spin, rotation, position, velocity, ear } = this;
    let lift = 0,
      roll = 0,
      pitch = 0;
    if (this.grabbing) {
      handSpeed
        .addScaledVector(offset.copy(this.target).sub(hand), 72 * 72 * dt)
        .multiplyScalar(1 / (1 + 144 * dt));
      hand.addScaledVector(handSpeed, dt);
      lift = clamp((hand.y - this.restY) / this.slack, 0, 1);
      offset.copy(this.anchor);
      if (ear >= 0) offset.applyQuaternion(this.earRotation()).add(this.pivot);
      offset.applyAxisAngle(UP, yaw);
      // Hang the center of mass below the grip. A moving grip leads the body.
      const lever = Math.max(0.65, offset.y + 0.22);
      roll = clamp(lift * 0.82 * Math.atan2(offset.x, lever) - 0.057 * handSpeed.x, -0.74, 0.74);
      pitch = clamp(-lift * 0.69 * Math.atan2(offset.z, lever) + 0.057 * handSpeed.z, -0.53, 0.53);
    }
    const airborne = !this.grabbing && this.height > 0;
    const stiffness = this.grabbing ? 10 - 2 * soft : airborne ? 5 : 19 - 5 * soft;
    const damping = airborne ? 0.33 : 0.54;
    spin.z = spring(rotation.z, spin.z, roll, stiffness, damping, dt);
    spin.x = spring(rotation.x, spin.x, pitch, stiffness, damping, dt);
    rotation.z = clamp(rotation.z + spin.z * dt, -0.87, 0.87);
    rotation.x = clamp(rotation.x + spin.x * dt, -0.65, 0.65);

    // Ears lag the head in their own yawed frame. The loose ear has a longer
    // lever and a slower response. A held ear straightens toward the hand.
    const rz = spin.z * Math.cos(yaw) + spin.x * Math.sin(yaw);
    const rx = spin.x * Math.cos(yaw) - spin.z * Math.sin(yaw);
    for (let i = 0; i < 2; i++) {
      const e = this.ears[i],
        rate = this.earRates[i];
      const held = i === ear;
      const w = held ? 21 : (i ? 14 : 17) - soft * 4;
      const liftSpeed = this.grabbing ? handSpeed.y : velocity.y;
      const bend = held
        ? (i ? 0.46 : -0.15) * lift
        : clamp(-0.08 * rz + (i ? -0.041 : 0.016) * liftSpeed, -0.43, 0.43);
      const sway = held ? (i ? -0.15 : 0.02) * lift : -0.09 * rx;
      rate.x = spring(e.x, rate.x, bend, w, held ? 0.78 : 0.37, dt);
      rate.y = spring(e.y, rate.y, sway, w, held ? 0.78 : 0.37, dt);
      e.x = clamp(e.x + rate.x * dt, -0.58, 0.58);
      e.y = clamp(e.y + rate.y * dt, -0.42, 0.42);
    }

    const tension = ear >= 0 ? 0.047 + 0.059 * soft : 0.016 + 0.024 * soft;
    this.stretch += dt * 16 * (tension * lift - this.stretch);
    if (this.grabbing) {
      const prevX = position.x,
        prevY = position.y;
      // The pointer can press the grounded toy down, or lift it off the desk.
      this.deform(0);
      if (ear >= 0) {
        offset
          .copy(this.anchor)
          .applyQuaternion(this.earRotation())
          .add(this.pivot)
          .applyAxisAngle(UP, yaw);
      }
      const ray = this.ray.copy(offset).multiply(this.scale).applyEuler(rotation);
      const gap = hand.y - ray.y - this.floor(yaw);
      this.height = gap;
      if (gap < 0) {
        const lever = Math.max(0.55, this.base + offset.y);
        this.height = Math.max(-0.26 - 0.19 * soft, (gap * this.base) / lever);
        this.deform(this.height);
        ray.copy(offset).multiply(this.scale).applyEuler(rotation);
      }
      position.copy(hand).sub(ray);
      position.z = clamp(position.z, -0.7, 0.7);
      position.x = clamp(position.x, -this.maxX, this.maxX);
      position.y = clamp(position.y, this.floor(yaw), this.maxY);
      this.height = Math.min(this.height, position.y - this.floor(yaw));
      const follow = 1 - Math.exp(-25 * dt);
      velocity.x += follow * (clamp((position.x - prevX) / dt, -6, 6) - velocity.x);
      velocity.y += follow * (clamp((position.y - prevY) / dt, -8, 6) - velocity.y);
      return;
    }

    // Height is clearance above the desk until impact, then spring compression.
    // A looser fill sinks deeper and loses more energy in the rebound.
    if (this.height < 0) {
      velocity.y = spring(this.height, velocity.y, 0, 28 - 11 * soft, 0.4 + 0.17 * soft, dt);
    } else if (this.height || velocity.y) {
      velocity.y -= GRAVITY * dt;
    }
    this.height += dt * velocity.y;
    if (Math.abs(this.height) < 0.007 && Math.abs(velocity.y) < 0.22) this.height = velocity.y = 0;
    if (this.height < -0.48) {
      this.height = -0.48;
      velocity.y = 0;
    }
    this.deform(Math.min(0, this.height));
    const floor = this.floor(yaw);
    if (this.height > 0 && floor + this.height > this.maxY) {
      this.height = Math.max(0, this.maxY - floor);
      velocity.y = Math.min(0, velocity.y);
    }
    position.y = floor + Math.max(0, this.height);
    velocity.x *= Math.exp(-(this.height > 0 ? 0.8 : 13) * dt);
    position.x += velocity.x * dt;
    if (Math.abs(position.x) > this.maxX) {
      position.x = Math.sign(position.x) * this.maxX;
      velocity.x *= -0.24;
    }
    velocity.z = spring(position.z, velocity.z, 0, 12, 0.8, dt);
    position.z += velocity.z * dt;
  }

  deform(compression) {
    const strain = this.stretch + Math.max(-0.38, compression / Math.max(0.5, this.base));
    const width = 1 - 0.39 * strain;
    this.scale.set(width, 1 + strain, width);
  }
}
