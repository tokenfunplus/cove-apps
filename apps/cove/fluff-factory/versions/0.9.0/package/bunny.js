import * as T from './three.js';
import { clothControls, followCloth, plush } from './pile.js';

const { sin, cos, PI, exp, abs } = Math;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const v = (x, y, z) => new T.Vector3(x, y, z);
const sideName = (sign) => (sign < 0 ? 'left' : 'right');

function group(parent, x = 0, y = 0, z = 0) {
  const part = new T.Group();
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function ellipsoid(rx, ry, rz, details = () => ({})) {
  return (u, t) => {
    const x = sin(u) * cos(t),
      y = sin(t),
      z = cos(u) * cos(t);
    const position = v(rx * x, ry * y, rz * z);
    return { position, ...details(x, y, z, position) };
  };
}

function face(x, y, z, p) {
  const cheek =
    exp(-(((abs(x) - 0.555) / 0.205) ** 2 + ((y + 0.145) / 0.145) ** 2) * 1.28) * Math.max(0, z);
  const socket = exp(-(((abs(x) - 0.414) ** 2 + (y - 0.05) ** 2) * 73)) * Math.max(0, z);
  const trim =
    Math.max(0, z) *
    Math.min(
      1,
      1.55 *
        (exp(-(((abs(x) - 0.414) ** 2 + (y - 0.05) ** 2) * 29)) +
          exp(-((x / 0.295) ** 2 + ((y + 0.19) / 0.23) ** 2)))
    );
  const muzzle = exp(-((x / 0.33) ** 2 + ((y + 0.12) / 0.22) ** 2)) * Math.max(0, z);
  p.x *= 1 - 0.12 * y;
  p.z += muzzle * 0.065 - socket * 0.067;
  const chin = smooth(-1, -0.71, y);
  const seam = exp(-((z * 70) ** 2));
  p.multiplyScalar(1 - 0.012 * seam);
  return {
    pink: Math.min(1, 1.05 * cheek),
    light: (0.37 + 0.63 * chin) * (1 - 0.82 * socket - 0.11 * trim) * (1 - 0.21 * seam),
    length: (0.87 - 0.82 * trim) * (1 - 0.5 * seam),
  };
}

function ear(sign) {
  return (u, t) => {
    const section = cos(t),
      f = (sin(t) + 1) / 2;
    const x = sin(u) * section,
      z = cos(u) * section;
    const height = sign < 0 ? 1.24 : 1.38;
    // Integrate an arc so the second ear actually folds over, including its back.
    const bend = sign < 0 ? 0.26 : 2.18;
    const start = sign < 0 ? 0.11 : 0.48;
    const angle = start + bend * f;
    const span = (0.234 + 0.122 * f) * x;
    const patch = smooth(0.705, 0.825, z) * smooth(0.105, 0.325, f);
    const rise = ((sin(angle) - sin(start)) * height) / bend;
    const run = ((cos(start) - cos(angle)) * height) / bend;
    const position = v(
      sign * run + cos(angle) * span,
      rise - sign * sin(angle) * span,
      0.185 * z + (sign < 0 ? -0.1 : 0.31) * f * f - 0.032 * patch
    );
    return {
      position,
      pink: patch * 0.89,
      light: (0.42 + 0.58 * smooth(0.03, 0.49, f)) * (1 - 0.13 * patch),
      length: (1 - 0.68 * patch) * 0.89,
    };
  };
}

function paw(x, y, z, p) {
  // Embroidered heart in the front hemisphere.
  const a = x * 2.06,
    b = (y + 0.028) * 2.3;
  const dist = (a * a + b * b - 0.76) ** 3 - a * a * b * b * b;
  const heart = z > 0.56 ? 1 - smooth(-0.022, 0.028, dist) : 0;
  p.z -= 0.012 * heart;
  return { pink: 0.89 * heart, light: 1 - 0.45 * Math.max(0, -z), length: 0.79 - 0.57 * heart };
}

function gingham() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff0d9';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(224,57,46,.64)';
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 256; i += 7) {
    ctx.fillStyle = 'rgba(127,44,28,.13)';
    ctx.fillRect(i, 0, 3, 256);
    ctx.fillRect(0, i, 256, 3);
    ctx.fillStyle = 'rgba(255,249,230,.18)';
    ctx.fillRect(i + 3, 0, 2, 256);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

function trim(parent, neck, controls) {
  const material = (color, props = {}) =>
    followCloth(new T.MeshStandardMaterial({ color, ...props }), controls);
  const mesh = (base, geometry, mat) => {
    const m = new T.Mesh(geometry, mat);
    base.add(m);
    return m;
  };
  function bead(base, center, size, mat) {
    const m = mesh(base, new T.SphereGeometry(1, 36, 24), mat);
    m.position.copy(center);
    m.scale.copy(size);
    return m;
  }
  function cord(base, points, width, mat) {
    const line = new T.CatmullRomCurve3(points.map((a) => v(...a)));
    mesh(base, new T.TubeGeometry(line, 32, width, 8, false), mat);
    for (const p of [line.points[0], line.points.at(-1)]) bead(base, p, v(width, width, width), mat);
  }

  const eyeMat = material(0x2c1711, { roughness: 0.235 });
  const black = material(0x130e0d, { roughness: 0.22 });
  const thread = material(0x643829, { roughness: 0.95 });
  const glint = followCloth(new T.MeshBasicMaterial({ color: 0xfffef9 }), controls);
  const eyes = [];
  for (const sign of [-1, 1]) {
    const eye = group(parent, 0.44 * sign, 0.569, 0.792);
    eye.name = 'eye';
    eyes.push(eye);
    eye.rotation.y = sign * 0.26;
    bead(eye, v(0, 0, 0), v(0.116, 0.126, 0.088), eyeMat);
    bead(eye, v(0, 0.015, 0.01), v(0.102, 0.105, 0.085), black);
    bead(eye, v(-0.032, 0.064, 0.078), v(0.025, 0.026, 0.012), glint);
    bead(eye, v(0.043, 0.028, 0.087), v(0.009, 0.009, 0.006), glint);
    cord(
      parent,
      [
        [0, 0.352, 0.961],
        [sign * 0.046, 0.302, 0.954],
        [sign * 0.101, 0.301, 0.942],
        [sign * 0.136, 0.33, 0.935],
      ],
      0.013,
      thread
    );
  }
  cord(
    parent,
    [
      [0, 0.43, 0.96],
      [0, 0.347, 0.961],
    ],
    0.013,
    thread
  );
  const nose = bead(parent, v(0, 0.464, 0.958), v(0.108, 0.071, 0.062), material(0xe7877b));
  const xyz = nose.geometry.attributes.position;
  for (let i = 0; i < xyz.count; i++) xyz.setX(i, xyz.getX(i) * (0.87 + 0.43 * xyz.getY(i)));
  nose.geometry.computeVertexNormals();
  const pink = material(0xd57970);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.016;
    cord(
      parent,
      [
        [x, 0.5, 1.005 - abs(x) * 0.31],
        [x * 0.85, 0.471, 1.02 - abs(x) * 0.31],
        [x * 0.5, 0.424, 1.003 - abs(x) * 0.31],
      ],
      0.003,
      pink
    );
  }

  const plaid = gingham();
  const bow = group(neck, 0.015, -0.284, 0.744);
  bow.rotation.z = 0.114;
  const ribbon = material(0xffffff, { map: plaid, roughness: 1 });
  function folded(base, center, size, shape) {
    const part = bead(base, center, size, ribbon);
    const { position, uv } = part.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const p = v().fromBufferAttribute(position, i);
      shape(p);
      position.setXYZ(i, ...p);
      uv.setXY(i, p.x * size.x * 8.6, p.y * size.y * 8.6 + p.z * 0.33);
    }
    part.geometry.computeVertexNormals();
    return part;
  }
  for (const s of [-1, 1]) {
    const loop = folded(bow, v(0.181 * s, 0, 0.001), v(0.189, 0.16, 0.095), (p) => {
      p.y *= 0.83 + 0.64 * s * p.x;
      p.z *= 1 - 0.32 * exp(-((p.y * 7) ** 2));
    });
    loop.rotation.z = s * 0.11;
    loop.rotation.y = s * 0.25;
    const tail = folded(bow, v(0.14 * s, -0.134, -0.037), v(0.069, 0.16, 0.038), (p) => {
      p.x *= 1 - 0.25 * p.y;
    });
    tail.rotation.z = s * 0.56;
    tail.rotation.x = 0.26;
  }
  folded(bow, v(0, 0, 0.076), v(0.092, 0.1, 0.077), (p) => {
    p.x *= 1 + 0.28 * p.y * p.y;
  });
  return eyes;
}

export function makeBunny({ miniature = false } = {}) {
  const root = new T.Group();
  const turn = group(root);
  const controls = clothControls();
  const parts = [],
    ears = [],
    arms = [],
    feet = [];
  function piece(parent, options) {
    if (miniature) {
      options.count = Math.round(options.count * 0.09);
      options.width = Math.ceil((options.width ?? 64) / 2);
      options.height = Math.ceil((options.height ?? 48) / 2);
    }
    const m = plush(parent, controls, options);
    parts.push(m);
    return m;
  }
  const torso = group(turn, 0, -0.69, 0);
  piece(torso, {
    name: 'tummy',
    count: 53000,
    radius: 6,
    shape: ellipsoid(0.798, 0.835, 0.706, (x, y, z, p) => {
      p.x *= 1 - 0.22 * y;
      p.z *= 1 - 0.14 * y;
      const neck = z > 0.22 ? exp(-((x / 0.38) ** 2 + ((y - 0.385) / 0.25) ** 2)) : 0;
      const leg = z > 0 ? smooth(0.43, 0.84, -y) * (0.46 + 0.35 * abs(x)) : 0;
      return {
        length: 1 - 0.7 * neck,
        light:
          (1 - 0.48 * neck) *
          (1 - 0.54 * leg) *
          (1 - 0.7 * smooth(0.014, 0.7, y)) *
          (1 - 0.51 * smooth(0.54, 0.94, abs(x))),
      };
    }),
  });
  const crown = group(turn, 0, 0.53, 0.04);
  const head = group(crown);
  piece(head, {
    name: 'face',
    count: 102000,
    width: 112,
    height: 80,
    shape: ellipsoid(1.065, 0.854, 0.86, face),
  });
  for (const s of [-1, 1]) {
    const pivot = group(turn, 0.5 * s, 1.06, 0);
    const part = piece(pivot, { name: sideName(s) + ' ear', count: 13700, shape: ear(s), radius: 11 });
    part.userData.ear = ears.length;
    ears.push(pivot);

    const arm = group(turn, s * 0.79, -0.615, 0.33);
    arm.rotation.set(-0.54, 0, 0.34 * s);
    piece(arm, {
      name: sideName(s) + ' arm',
      count: 12800,
      radius: 12,
      shape: ellipsoid(0.252, 0.47, 0.28, (x, y, z, p) => {
        p.x *= 1 - 0.14 * y;
        return { light: (1 - 0.5 * smooth(0.34, 0.96, y)) * (1 - 0.595 * smooth(0.2, 0.89, -s * x)) };
      }),
    });
    arms.push(arm);

    const foot = group(turn, s * 0.535, -1.154, 0.479);
    foot.rotation.set(-0.28, 0.21 * s, 0.105 * s);
    piece(foot, {
      name: sideName(s) + ' foot',
      count: 21000,
      radius: 11,
      width: 96,
      height: 68,
      shape: ellipsoid(0.39, 0.396, 0.44, paw),
    });
    feet.push(foot);
  }
  const tail = group(turn, 0, -1.025, -0.718);
  piece(tail, { name: 'tail', count: 7600, radius: 13, shape: ellipsoid(0.244, 0.244, 0.244) });
  const detail = group(turn);
  const features = group(crown, 0, -0.53, -0.04);
  const eyes = trim(features, detail, controls);
  return {
    rig: { eyes, crown, ears, arms },
    root,
    turn,
    parts,
    controls,
    pose(motion, yaw, fill) {
      const puff = (fill - 70) / 55;
      root.position.copy(motion.position);
      root.rotation.copy(motion.rotation);
      root.scale.copy(motion.scale);
      turn.rotation.y = yaw;
      torso.scale.set(1 + 0.185 * puff, 1 + 0.064 * puff, 1 + 0.218 * puff);
      crown.scale.set(1 + 0.038 * puff, 1 + 0.062 * puff, 1 + 0.034 * puff);
      crown.position.y = 0.53 + 0.125 * puff;
      crown.rotation.set(0, 0, -0.035 + 0.062 * puff);
      detail.position.z = 0.089 * puff;
      detail.position.y = 0.073 * puff;
      tail.position.z = -0.718 - 0.128 * puff;
      for (let i = 0; i < 2; i++) {
        const s = i * 2 - 1;
        const offset = motion.ears[i];
        ears[i].position.set(s * 0.5, 1.06 + 0.087 * puff, 0);
        ears[i].rotation.set(offset.y, 0, offset.x - s * (-0.31 * puff));
        arms[i].position.set(s * (0.79 + 0.118 * puff), -0.615, 0.33);
        arms[i].rotation.set(-0.54, 0, 0.34 * s);
        feet[i].position.x = s * (0.535 + 0.075 * puff);
        arms[i].scale.set(1 + 0.11 * puff, 1, 1 + 0.105 * puff);
      }
    },
    resetNap() {
      for (const part of parts) part.userData.nap.clear();
    },
  };
}
