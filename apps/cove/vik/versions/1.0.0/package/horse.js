import * as T from './three.js';
import { horseModel } from './horse-model.js';
import { beatWings } from './mythic-art.js';

const { sin, cos, max, min, hypot, acos, atan2, PI } = Math;
const tau = PI * 2;
const { clamp, lerp, damp, smoothstep } = T.MathUtils;
const fade = (x, a, b) => smoothstep(x, a, b);
const wrap = (x) => x - Math.floor(x);

// Timing, leg reach, body motion and head carriage at a sustained run.
const strides = {
  sleipnir: {
    rate: 0.039,
    reach: 1.17,
    knee: 0.069,
    tuck: -0.085,
    pitch: 0.045,
    roll: 0.018,
    bob: 0.044,
    carriage: -0.206,
    nod: 0.064,
  },
  pegasus: {
    rate: 0.075,
    reach: 0.927,
    knee: 0.112,
    tuck: 0.094,
    pitch: 0.04,
    roll: 0.024,
    bob: 0.064,
    carriage: 0.023,
    nod: 0.068,
  },
  kelpie: {
    rate: 0.106,
    reach: 0.775,
    knee: 0.087,
    tuck: 0.15,
    pitch: 0.073,
    roll: 0.052,
    bob: 0.061,
    carriage: -0.048,
    nod: 0.085,
  },
  bay: {
    rate: 0.086,
    reach: 0.906,
    knee: 0.063,
    tuck: 0,
    pitch: 0.052,
    roll: 0.042,
    bob: 0.052,
    carriage: -0.083,
    nod: 0.085,
  },
  frost: {
    rate: 0.057,
    reach: 1.085,
    knee: 0.035,
    tuck: -0.11,
    pitch: 0.034,
    roll: 0.026,
    bob: 0.034,
    carriage: -0.234,
    nod: 0.051,
  },
  hart: {
    rate: 0.077,
    reach: 0.815,
    knee: 0.183,
    tuck: 0.29,
    pitch: 0.092,
    roll: 0.018,
    bob: 0.096,
    carriage: 0.056,
    nod: 0.102,
  },
  fjord: {
    rate: 0.103,
    reach: 0.783,
    knee: 0.095,
    tuck: 0.14,
    pitch: 0.016,
    roll: 0.061,
    bob: 0.017,
    carriage: 0.025,
    nod: 0.046,
  },
  ibex: {
    rate: 0.132,
    reach: 0.722,
    knee: 0.208,
    tuck: 0.36,
    pitch: 0.057,
    roll: 0.032,
    bob: 0.06,
    carriage: -0.024,
    nod: 0.119,
  },
  unicorn: {
    rate: 0.049,
    reach: 1.05,
    knee: 0.117,
    tuck: 0.075,
    pitch: 0.038,
    roll: 0.015,
    bob: 0.065,
    carriage: 0.035,
    nod: 0.044,
  },
};

function stride(gait, front, s) {
  // The walk is a four-beat sequence, trot lands in diagonal pairs, then
  // the hindquarters lead a rocking canter and the gallop splits the pair.
  const { trot, canter, gallop } = gait;
  if (s === -1 && !front) return 0;
  const jog = front ? (s === -1 ? 0.5 : 1) : 0.5;
  const walk = front ? (s === -1 ? 0.25 : 0.75) : 0.5;
  // The fjord keeps an even lateral four-beat amble. The ibex springs
  // between diagonal pairs, the unicorn sustains a suspended three-beat canter.
  if (gait.fjord) return walk;
  if (gait.ibex) return lerp(walk, jog, trot);
  if (gait.unicorn) return lerp(lerp(walk, jog, trot), front ? (s < 0 ? 0.19 : 0.41) : 0.19, canter);
  // Reindeer bound off their hind pair, gather and catch the next step
  // with both forelegs. The small stagger keeps each hoof independently planted.
  const run = gait.hart
    ? (front ? 0.39 : 0) + (s === 1 ? 0.042 : 0)
    : front
      ? s === -1
        ? 0.24 + 0.115 * gallop
        : 0.493 + 0.081 * gallop
      : 0.228 - 0.072 * gallop;
  return lerp(lerp(walk, jog, trot), run, canter);
}

function hoofTarget(leg, state, root, height) {
  const { s, front, target, anchor } = leg;
  const { move, phase, contact, travel, canter, trot, push, lift, pitch, roll } = state;
  const q = wrap(phase - stride(state, front, s) - (leg.extra ? 0.12 : 0));
  const strike = leg.last > 0.66 && q < 0.33;
  leg.last = q;
  const support = q < contact;
  const swing = support ? 0 : (q - contact) / (1 - contact);
  const flex = sin(PI * swing);
  const takeoff = support ? q / contact - 0.5 : 0.5 - fade(swing, 0.06, 0.94) + 0.115 * sin(tau * swing);
  // To reach the grass a horse advances one forefoot and rests on the
  // other. Keep each hoof planted until it is time to take the little step.
  const reach = front ? (s < 0 ? fade(state.stance, 0.04, 0.571) : fade(state.stance, 0.512, 0.962)) : 0;
  const x = leg.dx + s * 0.048 * reach;
  let z = leg.z + travel * takeoff + (s < 0 ? -0.173 : 0.096) * reach;
  const a = cos(root.rotation.y),
    b = sin(root.rotation.y);
  if (!support || move < 0.4 || lift > 0.01) leg.planted = false;
  else {
    if (!leg.planted) {
      anchor.set(root.position.x + a * x + b * z, 0, root.position.z + a * z - b * x);
      leg.planted = true;
    }
    const dx = anchor.x - root.position.x,
      dz = anchor.z - root.position.z;
    z += clamp(a * dz + b * dx - z, -0.092, 0.092);
  }

  const jumpZ = front ? -0.641 + 0.143 * push : 0.779 + 0.28 * push;
  const paddle = state.swimming ? 0.16 * sin(state.stroke + (front ? 0 : PI) + s * 1.57) : 0;
  z = lerp(z, jumpZ + paddle, lift);
  let rise = move * flex * (front ? 0.144 + 0.125 * trot : 0.119 + 0.096 * trot);
  rise += move * canter * flex * state.style.knee * (front ? 1 : 0.74);
  rise += 0.062 * sin(PI * reach);
  rise = lerp(rise, front ? 0.364 + 0.107 * push : 0.217 - 0.063 * push, lift);
  const px = root.position.x + a * x + b * z,
    pz = root.position.z + a * z - b * x;
  const sole = height(px, pz);
  const forward = clamp(
    (height(px - b * 0.11, pz - a * 0.11) - height(px + b * 0.11, pz + a * 0.11)) / 0.22,
    -0.75,
    0.75,
  );
  const across = clamp(
    (height(px + 0.11 * a, pz - 0.11 * b) - height(px - 0.11 * a, pz + 0.11 * b)) / 0.22,
    -0.6,
    0.6,
  );
  const press = (1 - flex) * (1 - lift);
  const ground = lerp(clamp(sole - root.position.y, -0.69, 0.69), -z * sin(pitch) + x * sin(roll), lift);
  target.set(x, ground + 0.154 * lerp(1, hypot(1, forward, across), press) + rise, z);
  const tuck = canter * state.style.tuck;
  const bend = move * flex * (front ? -0.65 - 0.31 * trot - tuck : 0.16 + 0.4 * tuck);
  leg.bend = lerp(bend, front ? -1.38 - 0.29 * push : 0.29 - 0.27 * push, lift);
  const toe = lerp(pitch - move * flex * (front ? 0.978 : 0.65), front ? -1.26 : -0.79, lift);
  leg.sole.setFromEuler(
    leg.orientation.set(
      lerp(toe, Math.atan(forward), press),
      -s * 0.055,
      lerp(roll, Math.atan(across), press),
      'ZXY',
    ),
  );
  return strike && move > 0.25 && lift < 0.11;
}

// Reverse the upper-leg fold at the stifle. The cannon has its own swing
// and the hoof is leveled independently so it can settle on sloping ground.
function solve(leg, body, inverse, state) {
  const { a, b, c, front, upper, lower, cannon, foot, target } = leg;
  target.sub(body.position).applyQuaternion(inverse);
  upper.position.copy(upper.origin);
  const stride = upper.position.z - target.z;
  upper.position.z -= clamp(stride * (front ? 0.26 : 0.18), -0.145, 0.145);
  target.sub(upper.position);
  const bearing = atan2(-target.z, -target.y);
  const bend =
    leg.bend + (0.86 * bearing + (front ? -0.012 : lerp(0.045, 0.182, state.move))) * (1 - state.lift);
  const f = -target.z - sin(bend) * c;
  const bank = clamp(atan2(target.x, -target.y), -0.34, 0.34);
  let d = -target.y * cos(bank) + target.x * sin(bank) - cos(bend) * c;
  // The scapula glides along the ribs under load. Lower the pivot only
  // as the pair of upper links approach their full extension.
  // The stay apparatus supports a quiet horse on nearly straight front
  // legs, leaving just a shallow angle at the hock. On uneven ground
  // let the high-side shoulder move up before allowing the knee to flex.
  const rest = (1 - state.move) * (1 - state.lift);
  const limitAtRest = a + b - (front ? 0.009 : 0.046);
  const straighten = clamp(Math.sqrt(max(0.01, limitAtRest * limitAtRest - f * f)) - d, 0, 0.129) * rest;
  upper.position.y += straighten;
  d += straighten * cos(bank);
  const extension = a + b - 0.009;
  const limit = Math.sqrt(max(0.01, extension * extension - f * f));
  const drop = clamp(d - limit, 0, 0.132);
  upper.position.y -= drop;
  target.y += drop;
  d -= drop;
  const distance = clamp(hypot(f, d), 0.112, a + b - 0.002);
  const alpha = atan2(f, d);
  const sign = front ? -1 : 1;
  const theta =
    alpha + sign * acos(clamp((a * a + distance * distance - b * b) / (2 * a * distance), -1, 1));
  const knee = -sign * acos(clamp((distance * distance - a * a - b * b) / (2 * a * b), -1, 1));

  upper.rotation.set(theta, 0, bank, 'ZXY');
  lower.rotation.x = knee;
  cannon.rotation.x = bend - theta - knee;
  foot.quaternion
    .copy(body.quaternion)
    .multiply(upper.quaternion)
    .multiply(lower.quaternion)
    .multiply(cannon.quaternion)
    .invert()
    .multiply(leg.sole);
}

// Resolve a grazing target on the triangle beneath the muzzle. Keeping the
// poll and jaw separate lets the horse reach downhill without tipping its
// whole body. Nosing from side to side may change the target on a hillside.
function grazePlane(root, body, neck, head, nose, height, sweep, dip, clearance) {
  const a = cos(root.rotation.y),
    b = sin(root.rotation.y);
  const h = head.position;
  const x = neck.position.x,
    y = neck.position.y,
    z = neck.position.z;
  const muzzleY = -0.36 * cos(dip) + 0.363 * sin(dip);
  const muzzleZ = -0.36 * sin(dip) - 0.363 * cos(dip);
  const radius = hypot(h.y, h.z);
  const rest = atan2(h.z, h.y);
  let reach = -1.73;
  for (let j = 0; j < 3; j++) {
    const front = h.y * sin(reach) + h.z * cos(reach) + muzzleZ;
    const up = h.y * cos(reach) - h.z * sin(reach) + muzzleY;
    nose.set(x + front * sin(sweep), y + up, z + front * cos(sweep));
    nose.applyQuaternion(body.quaternion).add(body.position);
    const gx = root.position.x + a * nose.x + b * nose.z;
    const gz = root.position.z + a * nose.z - b * nose.x;
    const gap = height(gx, gz) + clearance - root.position.y - nose.y;
    const local = clamp(cos(reach + rest) + gap / radius, -0.965, 0.66);
    reach = -acos(local) - rest;
  }
  return clamp(reach, -2.012, -1.14);
}

export function createHorse(height = () => 0, kind = 'bay', rig = horseModel(kind)) {
  if (kind==='wyrm') return rig;
  const hart = kind === 'hart',
    frost = kind === 'frost',
    ibex = kind === 'ibex',
    fjord = kind === 'fjord',
    unicorn = kind === 'unicorn';
  const splitHooves = hart || ibex;
  const style = strides[kind] ?? strides.bay;
  const { root, body, neck, head, ears, eyes, fringe, mane, seat, legs, tail, jaw, wings } = rig;
  const waist = new T.Vector3(0, 1.079, 0.023),
    seatPos = new T.Vector3();
  const inverse = new T.Quaternion();
  let elapsed = 0,
    speed = 0,
    lift = 0,
    spread = 0,
    lean = 0,
    grade = 0,
    bank = 0,
    land = 0,
    airborne = false,
    mount = 0;
  const muzzle = new T.Vector3(),
    neckBase = neck.position.clone();
  let lastBeat = -1;
  let initialized = false,
    feeding = 0,
    watching = 0,
    stance = 0,
    grazingTime = 0;
  const state = { phase: 0, hart, frost, fjord, ibex, unicorn, style };
  for (const leg of legs) leg.beat = { front: leg.front, left: leg.s === -1 };
  function update(dt, p, wind = 0) {
    const t = p.time ?? elapsed + dt;
    if (t < elapsed) {
      initialized = false;
      lean = grade = bank = 0;
      lastBeat = -1;
      state.phase = 0;
      speed = 0;
      lift = spread = 0;
      land = 0;
      airborne = false;
      for (const leg of legs) {
        leg.last = 0;
        leg.planted = false;
      }
    }
    elapsed = t;
    const velocity = clamp(p.speed ?? 0, 0, 44);
    speed = damp(speed, velocity, 19, dt);
    const jump = p.grounded === false;
    if (wings) {
      spread = damp(spread, p.soaring ? 1 : 0, 6.8, dt);
      beatWings(wings, t, spread, clamp((p.vy || 0) / 11, 0, 1), lean);
    }
    state.swimming = p.swimming;
    state.stroke = t * 7.45;
    if (!jump && airborne) land = 1;
    airborne = jump;
    land = damp(land, 0, 10.4, dt);
    lift = damp(lift, jump ? 1 : 0, jump ? 14 : 19, dt);
    const push = clamp((p.vy || 0) * 0.16, -1, 1);
    const move = fade(speed, 0, 1.13);
    const trot = fade(speed, 2, 4.3);
    const canter = splitHooves ? fade(speed, 3.8, 6.25) : fade(speed, 4.6, 7.85);
    const gallop =
      fjord || splitHooves || unicorn ? 0 : frost ? fade(speed, 6.9, 11.5) : fade(speed, 9, 14.4);
    // Extend a silver horse's stride as it gains speed. Simply scaling the
    // trot clock to 23 m/s would make the legs spin and the beats blur.
    const runningRate = style.rate;
    const cadence =
      (0.719 + 0.177 * min(speed, 4) + runningRate * max(0, speed - 4)) * fade(speed, 0, 0.58);
    const strideLength = speed / max(0.64, cadence);
    const reach = lerp(0.781, style.reach, canter);
    const contact = min(0.612 - 0.211 * trot, reach / max(0.01, strideLength));
    const travel = contact * strideLength * move;
    const phase = wrap(state.phase + dt * cadence * (1 - 0.74 * lift));
    const angle = phase * tau;
    const a = cos(root.rotation.y),
      b = sin(root.rotation.y);
    const x = root.position.x,
      z = root.position.z;
    const slope = (height(x - 0.653 * b, z - 0.653 * a) - height(x + 0.653 * b, z + 0.653 * a)) / 1.306;
    const cross = (height(x + 0.32 * a, z - 0.32 * b) - height(x - 0.32 * a, z + 0.32 * b)) / 0.64;
    // Velocity-based slope can trail the actual ground on a sharp crest
    // or be zero at rest. Favor the ground chord between the hoof pairs.
    const rise = p.soaring || p.swimming ? 0 : lerp(slope, p.slope ?? slope, 0.12 * move);
    const targetGrade = clamp(Math.atan(rise), -0.59, 0.59);
    grade = clamp(damp(grade, targetGrade, 19, dt), targetGrade - 0.065, targetGrade + 0.065);
    const targetBank = clamp(Math.atan(cross) * 0.49, -0.26, 0.26);
    bank = clamp(damp(bank, targetBank, 16, dt), targetBank - 0.073, targetBank + 0.073);
    lean = damp(lean, clamp((p.turn ?? 0) * move * 0.064, -0.174, 0.174), 6, dt);
    mount = p.mount ?? (p.mounted ? 1 : 0);
    const run = move * (1 - lift);
    const idle = (1 - move) * (1 - lift) * (1 - mount);
    const appetite = clamp(p.graze ?? 0, 0, 1) * idle;
    const gaze = clamp(p.look ?? 0, -1, 1) * idle;
    // Stagger short bites and occasional glances up. The first visible
    // frame starts at the grass even if a save was restored mid-session.
    if (appetite > 0.08) grazingTime += dt;
    else grazingTime = 0;
    const notice = fade(cos(0.473 * grazingTime + 1.36 + 0.12 * sin(0.82 * grazingTime)), 0.73, 0.992);
    const desire = appetite * (1 - 0.886 * notice);
    if (!initialized && p.graze != null) {
      initialized = true;
      feeding = appetite;
      watching = gaze;
      stance = appetite;
    }
    feeding = damp(feeding, desire, desire > feeding ? 1.862 : velocity > 0.35 ? 5.84 : 2.76, dt);
    stance = damp(stance, appetite, velocity > 0.35 ? 6.1 : 3.42, dt);
    watching = damp(watching, gaze, 4.09, dt);
    const eat = fade(feeding, 0.012, 0.994) * (1 - mount);
    const footSpread = fade(stance, 0.08, 0.861) * (1 - mount);
    const snack = t * 7.19 + 0.71 * sin(t * 2.01);
    const bite = 0.5 + 0.5 * cos(snack);
    const munch = fade(cos(1.82 * t), -0.89, -0.27);
    const sweep = 0.119 * sin(t * 1.04) + 0.045 * sin(0.35 * t + 0.198);
    const pitch = lerp(
      grade -
        0.051 * eat +
        style.pitch * canter * cos(angle - 0.56) +
        run * (1 - canter) * 0.024 * sin(angle * 2),
      p.swimming ? 0.06 + 0.035 * sin(t * 4.5) : p.soaring ? 0.136 * push - 0.038 : 0.255 * push,
      lift,
    );
    const roll =
      bank * (1 - lift) - lean + style.roll * run * sin(angle) + eat * (0.016 + 0.013 * sin(1.04 * t));
    const bob = lerp(
      -0.032 * cos(angle * 2 - 0.84) * trot + 0.012 * sin(angle * 2) * (1 - trot),
      style.bob * cos((ibex || fjord ? 2 : 1) * angle + (hart ? 1.18 : ibex ? 2.25 : 0.66)),
      canter,
    );
    const gradeLift = 0.49 * (Math.hypot(1, rise, 0.51 * cross) - 1);
    const y =
      0.005 * sin(2.55 * t) * (1 - run) +
      run * bob -
      0.083 * land +
      min(0.085, gradeLift) * (1 - lift) -
      0.099 * spread * sin(6.25 * t - 0.47);
    body.rotation.set(pitch, 0, roll, 'ZXY');
    body.position.copy(waist).applyQuaternion(body.quaternion).multiplyScalar(-1).add(waist);
    body.position.y += y + 0.046 * (1 - move) * (1 - lift) - 0.027 * eat;
    body.position.z -= 0.039 * eat;
    inverse.copy(body.quaternion).invert();
    seatPos.copy(seat.position).applyQuaternion(body.quaternion).add(body.position);
    Object.assign(state, {
      phase,
      stance: footSpread,
      move,
      contact,
      travel,
      trot,
      canter,
      gallop,
      push,
      lift,
      pitch,
      roll,
      seatX: seatPos.x,
      seatY: seatPos.y,
      seatZ: seatPos.z,
      hoof: false,
    });
    for (const leg of legs) {
      const strike = hoofTarget(leg, state, root, height);
      // A bounding pair is one weighted impact. Do not let frame rounding
      // split a pair or suppress the separate heels of a fast gallop.
      const paired =
        canter > 0.92 &&
        !fjord &&
        (hart ? leg.s === 1 : ibex ? leg.front : gallop < 0.12 && leg.front && leg.s === -1);
      if (strike && !leg.extra && !jump && !paired && t - lastBeat > (canter > 0.92 ? 0.021 : 0.047)) {
        state.hoof = leg.beat;
        lastBeat = t;
      }
      solve(leg, body, inverse, state);
    }
    const look = (1 - move) * (1 - lift);
    const sniff =
      (1 - mount) * look * (1 - Math.abs(watching)) * Math.pow(0.5 + 0.5 * cos(t * 0.81 + 2.83), 5);
    const nod =
      look * (0.046 * sin(t * 1.54) + 0.086 * Math.pow(0.5 + 0.5 * cos(t * 0.772 + 2.1), 6)) +
      0.298 * sniff;
    const { carriage, nod: nodRange } = style;
    neck.rotation.set(
      -nod +
        run * (lerp(-0.083, carriage, canter) + nodRange * cos((ibex ? 2 : 1) * angle + 0.38)) -
        0.146 * lift,
      0.128 * look * sin(t * 0.935) + lean * 0.65,
      0,
      'YXZ',
    );
    head.rotation.set(
      -0.031 * look - 0.118 * sniff + 0.027 * sin(t * 2.16) + 0.071 * run * sin(angle),
      look * 0.093 * sin(0.74 * t),
      look * 0.046 * cos(t * 0.94),
    );
    neck.position.copy(neckBase);
    neck.position.y -= 0.04 * eat;
    neck.position.z -= 0.076 * eat + (frost ? 0.062 * run * canter : 0);
    const attention = watching * (1 - eat);
    neck.rotation.y -= 0.418 * attention;
    head.rotation.y -= 0.53 * attention;
    head.rotation.z += 0.062 * attention;
    if (eat > 0.001) {
      const dip = -0.441 - 0.063 * cos(1.146 * t) + (0.031 * bite - 0.02) * munch;
      const clearance = (splitHooves ? 0.014 : 0.078) + 0.023 * bite * munch + 0.067 * (1 - munch);
      const lower = grazePlane(root, body, neck, head, muzzle, height, sweep, dip, clearance);
      neck.rotation.x = lerp(neck.rotation.x, lower, eat);
      neck.rotation.y = lerp(neck.rotation.y, sweep, eat);
      head.rotation.x = lerp(head.rotation.x, dip - lower, eat);
      head.rotation.y = lerp(head.rotation.y, 0.031 * sin(t * 3.12), eat);
      head.rotation.z = lerp(head.rotation.z, 0.062 * sin(t * 2.21), eat);
    }
    if (jaw) {
      jaw.rotation.x = -0.068 * eat * munch * bite;
      jaw.position.x = 0.009 * sin(snack) * eat;
    }
    mane.rotation.z = (0.023 * wind + 0.032 * run) * sin(4.2 * t);
    fringe.rotation.x = run * 0.199 * sin(angle + 0.57) + wind * 0.106 * sin(t * 5.86);
    const blink = 1 - 0.953 * fade(cos(t * 1.73 + 0.46 * sin(t) - 2), 0.986, 1);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const flick = Math.pow(max(0, cos(2.13 * t + s)), 14);
      ears[i].rotation.set(
        -0.087 - 0.653 * flick - 0.452 * run + 0.218 * eat,
        s * (0.247 + (splitHooves ? 0.24 : 0.644) * flick),
        -s * ((splitHooves ? 0.973 : 0.18) + 0.117 * flick + 0.151 * eat),
      );
      eyes[i].scale.y = blink;
      seat.grips[i].position.x = s * (0.154 + 0.059 * (1 - mount) + 0.054 * eat);
      seat.grips[i].position.y = 0.333 - 0.353 * (1 - mount) - 0.079 * eat;
      seat.grips[i].position.z = -0.4 - 0.056 * (1 - mount) - 0.12 * eat;
    }
    const swat = idle * Math.pow(0.5 + 0.5 * sin(1.63 * t + 0.47 * sin(0.37 * t)), 4);
    for (let i = 0; i < tail.length; i++) {
      const u = i / (tail.length - 1);
      const sway =
        0.061 * sin(3.84 * t - u * 3.1) +
        0.091 * wind +
        0.13 * lean +
        0.097 * swat * sin(6.24 * t - u * 3.73);
      if (splitHooves)
        tail[i].rotation.x = i
          ? 0.11 * sin(t * 4.21)
          : -1.35 - 0.659 * run - 0.37 * swat - 0.138 * sin(t * 2.4);
      else
        tail[i].rotation.x =
          i === 0
            ? -1.04 - (unicorn ? 0.754 : frost ? 0.565 : 0.364) * run - 0.163 * swat
            : 0.186 - 0.079 * run + 0.087 * sin(angle - u * 3.82) * run + 0.033 * sin(t * 3.2 - u);

      tail[i].rotation.z = sway + (i === 0 ? 0.157 * sin(1.537 * t) : 0);
    }
    if (p.swimming) {
      for (let i = 0; i < tail.length; i++) {
        tail[i].rotation.x = i === 0 ? -1.83 : 0.029 * sin(state.stroke - i * 0.83);
        tail[i].rotation.z = 0.29 * sin(state.stroke - i * 0.88);
      }
    }
    return state;
  }
  update(0, { grounded: true }, 0);
  return { root, update };
}
