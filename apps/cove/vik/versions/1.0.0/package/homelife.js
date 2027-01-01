import * as T from './three.js';
import { speak } from './acting.js';
import { tailorVillager } from './villager.js';
import { release } from './regions.js';
import { smooth } from './valley.js';
import { residentsAt } from './homelife-state.js';
import { implementsFor } from './homelife-props.js';

const { PI, sin, cos, abs, atan2, exp, hypot, min, max } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const angle = (a) => atan2(sin(a), cos(a));
const clamp = (v, m) => max(-m, min(m, v));
const up = new T.Vector3(0, 1, 0);
const seated = (a) => a === 'work' || a === 'eat';

function householdPose(kit, bones, face, scale, palette) {
  const { arms, legs, base, torso, pelvis, head } = bones;
  const { spoon, bowl, book, quilt } = implementsFor(kit, base, palette);
  const unit = 1 / scale;
  const axis = new T.Vector3();
  // Inverse kinematics is solved in bind space. Counter, table, bed and
  // crockery dimensions are in metres regardless of the actor's stature.
  function reach(ik, i, x, y, z, weight, twist = 0) {
    ik(i, x * unit, y * unit, z * unit, weight, twist, 0.85, -0.93, 0.34);
  }
  function scoop(ik, x, y, z, tx, ty, tz, weight, thick) {
    reach(ik, 1, x, y, z, weight, -0.62);
    spoon.position.set(x * unit, y * unit, z * unit);
    axis.set(tx - x, ty - y, tz - z);
    const length = axis.length();
    spoon.scale.set(thick * unit, unit * length, thick * unit).multiplyScalar(weight);
    spoon.quaternion.setFromUnitVectors(up, axis.normalize());
  }
  return (dt, n, ik) => {
    const t = n.time,
      talk = n.talk || 0,
      rest = 1 - talk;
    const w = max(0.001, n.pose ?? 1);
    const nod = sin(t * 1.64 + palette.id);
    for (const prop of [spoon, bowl, book, quilt]) prop.scale.setScalar(0.0001);
    if (n.activity === 'sleep') {
      // Rotate about the hips rather than the feet. The head then comes to
      // rest on the same pillow for both the shortest and tallest villager.
      const breath = sin(t * (1.22 + 0.076 * palette.id));
      const turn = palette.id % 2 ? -0.29 : 0.17;
      pelvis.position.set(0, mix(pelvis.position.y, 0.578 * unit, w), 0.047 * w * unit);
      pelvis.rotation.set(PI * 0.5 * w, 0, 0);
      torso.rotation.set((-0.506 + 0.009 * breath) * w, 0, 0.023 * w);
      head.rotation.set(-0.061 * w, (turn + 0.025 * nod) * w, -0.057 * w);
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1;
        const { thigh, knee, foot } = legs[i];
        thigh.rotation.set(-0.018, 0, side * 0.054);
        knee.rotation.set(-0.037, 0, 0);
        foot.rotation.set(-0.96, -0.22 * side, 0);
        arms[i].shoulder.rotation.set(-0.135, 0.16 * side, 0.112 * side);
        arms[i].elbow.rotation.set(0.245, 0, 0);
        // Each hand curls around the linen edge of the cover. Place
        // one wrist farther down for a relaxed, asymmetric grip.
        const under = (palette.id + i) % 2;
        ik(
          i,
          side * (0.153 + 0.027 * under + 0.006 * nod) * unit,
          (0.963 + 0.006 * breath) * unit,
          (0.359 - 0.051 * under) * unit,
          w,
          0.89 * side,
          0.95,
          0.6,
          -0.86,
        );
        const { closed, cheek } = face.lids[i];
        cheek.position.y = 0;
        closed.scale.y = 1;
        closed.position.z = 0;
      }
      face.eyes.scale.y = 0.006;
      face.eyes.position.y = 0.109;
      face.lips.scale.y = 0.02;
      face.mouth.scale.y = 0.28;
      quilt.scale.set(unit, w * unit, unit);
      quilt.position.y = (0.54 * (1 - w) + 0.007 * breath) * unit;
      return;
    }
    if (n.activity === 'cook') {
      const stirring = t * 2.41;
      const arc = sin(stirring),
        far = cos(stirring);
      const lift = 0.5 + 0.5 * sin(t * 0.812);
      torso.rotation.x -= w * (0.095 + 0.036 * far);
      torso.rotation.y += w * 0.103 * arc;
      head.rotation.x -= w * rest * (0.235 + 0.049 * nod);
      head.rotation.y += w * rest * (0.105 + 0.129 * arc);
      reach(ik, 0, -0.224, 0.997, -0.29, w, -0.53);
      scoop(
        ik,
        0.109 + 0.091 * arc,
        1.21 + 0.041 * lift,
        -0.412 + 0.044 * far,
        0.114 * arc,
        1.007 + 0.023 * lift,
        -0.681 + 0.101 * far,
        w,
        1.33,
      );
      return;
    }
    const sitting = n.activity === 'eat' || n.activity === 'work';
    if (sitting) {
      pelvis.position.y = mix(pelvis.position.y, 0.54 * unit, w);
      for (let i = 0; i < 2; i++) {
        const { thigh, knee, foot } = legs[i];
        thigh.rotation.set(1.48 * w, 0, (i ? 0.08 : -0.08) * w);
        knee.rotation.set(-1.55 * w, 0, 0);
        foot.rotation.set(0.07 * w, i ? -0.11 : 0.11, 0);
      }
      torso.rotation.x -= 0.086 * w;
      head.rotation.x -= 0.191 * w * rest;
    }
    if (n.activity === 'eat') {
      bowl.position.set(0.033 * unit, 0.791 * unit, -0.634 * unit);
      bowl.scale.setScalar(unit * w);
      const cycle = (t * 0.237) % 1;
      const bite = smooth(0.14, 0.41, cycle) * (1 - smooth(0.56, 0.84, cycle)) * rest;
      const chew = smooth(0.44, 0.57, cycle) * (1 - smooth(0.75, 0.98, cycle)) * rest;
      const lift = sin(PI * bite);
      torso.rotation.x += 0.068 * bite;
      head.rotation.x += 0.11 * bite + 0.021 * chew * sin(t * 12);
      head.rotation.y -= 0.085 * bite;
      reach(ik, 0, -0.16, 0.86, -0.464, w, -0.83);
      const mouthY = 0.54 + 0.541 * scale;
      scoop(
        ik,
        0.187 - 0.067 * bite,
        mix(0.964, mouthY - 0.051, bite) + 0.074 * lift,
        -0.428 + 0.135 * bite,
        0.037 - 0.035 * bite,
        mix(0.913, mouthY, bite) + 0.083 * lift,
        -0.621 + 0.431 * bite,
        w,
        1,
      );
      if (rest > 0.8) {
        face.lips.scale.y += 0.8 * smooth(0.71, 1, bite) * (1 - smooth(0.45, 0.53, cycle));
        face.jawBone.rotation.x -= 0.018 * chew * (1 + 0.82 * sin(t * 12));
      }
    } else if (n.activity === 'serve' || n.activity === 'work') {
      const y = sitting ? 0.79 : 0.99;
      const trace = 0.5 + 0.5 * sin(t * 1.86);
      const glance = smooth(-0.3, 0.42, sin(t * 0.88 + 0.45)) * rest;
      book.position.set(0, (y + 0.003) * unit, -0.624 * unit);
      book.scale.setScalar(unit * w);
      head.rotation.x -= 0.215 * glance;
      head.rotation.y += 0.07 * glance * (2 * trace - 1);
      reach(ik, 1, 0.062 + 0.092 * trace, y + 0.095 + 0.023 * nod, -0.532 - 0.022 * trace, w, -0.86);
      reach(ik, 0, -0.185, y + 0.112, -0.439, w * (1 - talk), 0.58);
    }
  };
}

// Dye the clothing of new shopkeepers and householders independently of the
// neighbours who can also be seen on the paths outside.
const swatches = [
  [0x433340, 0x4a7878],
  [0x76362d, 0x41677a],
  [0x95552c, 0x53543a],
  [0x572626, 0x405046],
  [0x372a2e, 0x84342a],
  [0x925337, 0x2b566b],
  [0x9f4822, 0x5d3857],
  [0x979081, 0x6d3731],
  [0x845e49, 0x356159],
];

function actor(person, house) {
  const [hair, wool] = swatches[(house.id + person.id) % swatches.length];
  const steps = tailorVillager(person.id, person.local ? undefined : { hair, wool }, householdPose);
  let it = steps.next();
  while (!it.done) it = steps.next();
  return it.value;
}

export function domesticLife(scene, house) {
  const rigs = new Map();
  return {
    update(p, dt, time) {
      const people = residentsAt(p, house);
      for (const { model } of rigs.values()) model.root.visible = false;
      for (const state of people) {
        const { slot, id, activity, x, z } = state;
        if (!rigs.has(slot)) {
          const model = actor(state, house);
          scene.add(model.root);
          rigs.set(slot, {
            model,
            n: { time: 0, wind: 0, wave: 0, work: 0, talk: 0, look: 0, lookPitch: 0 },
          });
        }
        const { model, n } = rigs.get(slot);
        const snap = n.minute == null || Math.abs(n.minute - p.climate.minutes) > 0.5;
        n.minute = p.climate.minutes;
        const change = n.activity !== activity && !(seated(n.activity) && seated(activity));
        n.id = id;
        n.x = x;
        n.y = 0;
        n.z = z;
        n.time = time + id * 1.883;
        n.activity = activity;
        n.pose = snap ? 1 : min(1, (change ? 0 : n.pose) + dt * 2.84);
        n.yaw =
          snap || activity === 'sleep' ? state.yaw : n.yaw + angle(state.yaw - n.yaw) * (1 - exp(-dt * 13));
        n.speed = activity === 'walk' ? 1.46 : 0;
        const dx = p.room.x - x,
          dz = p.room.z - z;
        const gaze = angle(atan2(dx, -dz) - n.yaw);
        const d = hypot(dx, dz);
        const speaking = p.room.talking === id && activity !== 'sleep' && activity !== 'walk';
        if (speaking && p.room.talkLine && !n.utterance) {
          speak(n, p.room.talkLine, -1);
          n.utterance.mood = 'bright';
        }
        if (!speaking) n.utterance = null;
        n.speaking = !!n.utterance && n.time - n.utterance.start < n.utterance.duration;
        const glance =
          activity !== 'sleep' &&
          activity !== 'walk' &&
          (speaking || (activity === 'serve' && abs(gaze) < 1.5 && d < 3.7));
        const interest = 1 - exp(-dt * 7);
        const look = glance ? clamp(gaze, 0.87) : 0;
        n.talk += ((speaking ? 1 : 0) - n.talk) * interest;
        n.look += (look - n.look) * interest;
        n.eyeLead = look - n.look;
        n.lookPitch +=
          ((glance ? clamp(atan2(activity === 'eat' || activity === 'work' ? 0.38 : 0.046, d), 0.28) : 0) -
            n.lookPitch) *
          interest;
        model.root.visible = true;
        model.root.position.set(x, 0, z);
        model.root.rotation.y = -n.yaw;
        model.update(dt, n);
      }
    },
    dispose() {
      for (const { model } of rigs.values()) release(model.root);
      rigs.clear();
    },
  };
}
