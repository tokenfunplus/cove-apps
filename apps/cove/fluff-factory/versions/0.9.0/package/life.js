import * as T from './three.js';
import { followCloth } from './pile.js';

const { sin, cos, exp } = Math;
const { clamp, smoothstep } = T.MathUtils;
const up = new T.Vector3(0, 1, 0);

// Keep the artist's angle, scale and anchor on the outer group. Rotate the
// whole bead, including its catchlights, and tuck it behind a curved stitch
// for a closed eye. The stitch follows the same indentation as the face.
function articulateEye(eye, controls) {
  const bead = new T.Group();
  bead.add(...eye.children);
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(-0.116, 0.026, 0.012),
    new T.Vector3(-0.065, -0.012, 0.039),
    new T.Vector3(0, -0.026, 0.044),
    new T.Vector3(0.065, -0.012, 0.039),
    new T.Vector3(0.116, 0.026, 0.012),
  ]);
  const lid = new T.Mesh(
    new T.TubeGeometry(curve, 20, 0.019, 8),
    followCloth(new T.MeshStandardMaterial({ color: 0x4e2d25, roughness: 0.93 }), controls)
  );
  eye.add(bead, lid);
  return (closure, x, y) => {
    lid.visible = closure >= 0.8;
    bead.visible = !lid.visible;
    const openness = 1 - closure;
    bead.scale.y = Math.max(0.1, openness);
    bead.position.set(x * 0.017 * openness, y * 0.014 * openness, 0);
    bead.rotation.set(-y * 0.19 * openness, x * 0.23 * openness, 0);
  };
}

export function createLife(toy) {
  const { root, rig } = toy;
  const eyes = new WeakMap();
  const gaze = new T.Vector2();
  const target = new T.Vector2();
  const normal = new T.Vector3();
  const inverse = new T.Quaternion();
  let kind = '',
    persona = 0,
    started = -Infinity;
  let previous,
    nextBlink,
    blinkStart = -Infinity;
  function react(action, trait, now) {
    kind = action;
    persona = trait;
    started = now;
  }
  function look(x, y) {
    target.set(clamp(x, -1, 1), clamp(y, -1, 1));
  }

  // Called after pose(). Only alter the rendered rig, never the solved
  // grab point, the drop test, the sewing pattern or its collision state.
  function apply(now, motion, enabled, reduced) {
    const animate = enabled && !reduced;
    const dt = previous === undefined ? 0 : clamp((now - previous) / 1000, 0, 0.065);
    previous = now;
    const sleeping = enabled && kind === 'sleep';
    const age = Math.max(0, (now - started) / 1000);
    const doze = sleeping ? (reduced ? 1 : smoothstep(age, 0, 0.82)) : 0;
    if (animate && !sleeping) {
      gaze.lerp(target, 1 - exp(-dt * 13));
      nextBlink ??= now + 2300;
      if (now >= nextBlink) {
        blinkStart = now;
        nextBlink = now + 3100 + 850 * (1 + sin(now * 0.0023));
      }
    } else {
      gaze.set(0, 0);
      nextBlink = undefined;
      blinkStart = -Infinity;
    }
    const blink = (now - blinkStart) / 1000;
    const reacting = animate && !!kind && !sleeping && age < 1.45;
    const pulse = reacting ? smoothstep(age, 0, 0.15) * (1 - smoothstep(age, 0.61, 1.45)) : 0;
    const bounce = reacting ? sin(age * 17) * exp(-age * 4.4) : 0;
    const breath = animate ? sin(now * (sleeping ? 0.0019 : 0.0028)) : 0;
    let close = Math.max(doze, smoothstep(blink, 0, 0.062) * (1 - smoothstep(blink, 0.12, 0.235)));
    let gazeX = gaze.x,
      gazeY = gaze.y;
    let wink = 0,
      hug = 0,
      hop = 0;
    let tilt = 0.084 * doze;
    let stretch = (0.007 + 0.009 * doze) * breath - 0.055 * doze;
    let flick = -0.19 * doze;
    if (reacting) {
      const wave = pulse * sin(age * 9);
      if (kind === 'wash') {
        close = Math.max(close, pulse);
        tilt = 0.052 * wave;
        stretch -= 0.05 * pulse;
      } else if (kind === 'dry') {
        close = Math.max(close, 0.64 * pulse);
        flick = pulse * (0.18 + 0.16 * sin(age * 27));
        tilt = -0.045 * pulse;
      } else if (kind === 'wake' || kind === 'celebrate') {
        if (kind === 'wake') close = Math.max(close, 1 - smoothstep(age, 0, 0.22));
        else hug = 0.6 * pulse;
        hop = 0.23 * pulse * Math.max(0, sin((age - 0.15) * 9));
        stretch += 0.053 * wave;
        flick += 0.19 * wave;
      } else {
        // The gesture determines the initial recoil. The plush's trait
        // determines how it recovers, in registry order.
        if (kind === 'brush') close = Math.max(close, 0.62 * pulse);
        if (kind === 'drop') close = Math.max(close, 1 - smoothstep(age, 0.09, 0.32));
        stretch += (kind === 'lift' ? 0.06 : -0.078) * bounce;
        flick += 0.23 * bounce;
        switch (persona) {
          case 0: // Sink back down for a nap.
            close = Math.max(close, pulse);
            tilt = 0.089 * pulse;
            stretch -= 0.065 * pulse;
            flick -= 0.17 * pulse;
            break;
          case 1: // Sniff twice.
            stretch += 0.064 * pulse * Math.max(0, sin(age * 14));
            tilt = -0.07 * pulse;
            gazeY += 0.7 * pulse;
            break;
          case 2: // Lean in for a hug.
            hug = pulse;
            stretch -= 0.064 * pulse;
            close = Math.max(close, 0.92 * pulse);
            tilt = -0.095 * pulse;
            break;
          case 3: // Follow an imaginary cloud.
            tilt = 0.135 * pulse;
            gazeX += 0.86 * pulse * cos(age * 3);
            gazeY += 0.89 * pulse;
            break;
          case 4: // Shake off a brush stroke.
            tilt = 0.135 * pulse * sin(age * 21);
            flick += 0.19 * pulse * cos(age * 21);
            wink = pulse;
            break;
          case 5: // Lucky bounce.
            hop = 0.19 * pulse * Math.max(0, sin((age - 0.15) * 7));
            wink = pulse;
            stretch += 0.066 * wave;
            break;
          case 6: // A two-step.
            tilt = 0.125 * wave;
            stretch += 0.063 * pulse * sin(age * 18);
            flick += 0.145 * wave;
            break;
          case 7: // Duck, then peek.
            stretch -= 0.082 * pulse;
            tilt = -0.113 * pulse;
            gazeY -= 0.95 * pulse;
            close = Math.max(close, pulse * (1 - smoothstep(age, 0.24, 0.65)));
            break;
        }
      }
    }
    const grounded = !motion.grabbing && !motion.height && !motion.rotation.z && !motion.rotation.x;
    if (grounded && animate) {
      const width = 1 / Math.sqrt(1 + stretch);
      root.scale.x *= width;
      root.scale.z *= width;
      root.scale.y *= 1 + stretch;
      if (toy.shape) {
        // Tilting a wide or lopsided drawing changes which point touches the mat.
        root.rotation.z += tilt;
        normal
          .copy(up)
          .applyQuaternion(inverse.copy(root.quaternion).invert())
          .multiply(root.scale)
          .applyAxisAngle(up, -toy.turn.rotation.y);
        root.position.y = toy.shape.support(normal) + hop;
      } else {
        root.position.y = motion.base * root.scale.y + hop;
      }
    }
    if (rig && animate && !motion.grabbing) {
      rig.crown.rotation.z += tilt + 0.024 * gazeX;
      rig.crown.rotation.x -= gazeY * 0.042 - 0.087 * doze;
      for (let i = 0; i < 2; i++) {
        const side = 2 * i - 1;
        const ear = rig.ears[i];
        ear.rotation.z += tilt * 0.86 + side * flick;
        ear.rotation.x += 0.094 * doze;
        ear.position.x = side * 0.5 - tilt * 0.39;
        const arm = rig.arms[i];
        arm.rotation.x -= hug * 0.78;
        arm.rotation.z -= side * (hug * 0.96 + hop * 1.6);
        arm.position.x -= side * hug * 0.1;
        arm.position.z += hug * 0.15;
      }
    }
    for (const part of rig?.eyes ?? toy.attachments) {
      if (part.name === 'eye') {
        if (!eyes.has(part) && enabled) eyes.set(part, articulateEye(part, toy.controls));
        const closure = part.position.x > 0 ? Math.max(close, wink) : close;
        eyes.get(part)?.(closure, clamp(gazeX, -1, 1), clamp(gazeY, -1, 1));
      } else if (part.name === 'blush' && reacting) {
        part.scale.multiplyScalar(1 + (persona === 7 ? 0.27 : 0.13) * pulse);
      }
    }
    return (
      animate &&
      (reacting ||
        (sleeping && age < 0.85) ||
        blink < 0.24 ||
        (!sleeping && gaze.distanceToSquared(target) > 0.0002))
    );
  }
  return { react, apply, look };
}
