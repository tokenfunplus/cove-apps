import * as T from './three.js';
import { masonry, piece, PI, tau, sin, cos } from './trial-stone.js';

function animal(b, index) {
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const i = b.region,
    dark = 0x171a2b,
    ivory = 0xffefcd,
    gold = 0xecac49,
    shell = [
      0x8b5644, 0x804672, 0x175667, 0x773f27, 0x5171ae, 0x27254b, 0x36715e, 0x412479, 0x37608f, 0xaf436c,
    ][i],
    edge = [
      0xfcc572, 0xff949b, 0x44dac4, 0xe99048, 0x97fff9, 0xe77323, 0x6fffc4, 0x99a1ff, 0xffe1a3, 0xff846f,
    ][i],
    winged = i === 1 || i === 3 || i === 8,
    hover = winged || i === 7 || i === 9,
    low = [2, 5, 6].includes(i);
  const base = hover ? 1.29 : low ? 0.67 : 0.95;
  const { put, bar, end } = masonry(body);
  const eyes = [],
    joints = [];
  function limb(x, y, z, side, type) {
    const pivot = new T.Group();
    body.add(pivot);
    pivot.position.set(x, y, z);
    joints.push({ pivot, side, type });
    return masonry(pivot);
  }
  // All silhouettes face local -Z, including the two spell casters.
  function eye(x, y, z, s, side) {
    put('orb', x, y, z, 0.51 * s, 0.47 * s, 0.34 * s, dark);
    const lamp = piece(
      body,
      'orb',
      x,
      y,
      z - 0.119 * s,
      0.31 * s,
      0.235 * s,
      0.139 * s,
      b.glow,
      side * 0.19,
      0,
      0,
      true,
    );
    eyes.push(lamp);
    put('cut', x, y, z - 0.196 * s, 0.074 * s, 0.2 * s, 0.057 * s, dark);
    put(
      'orb',
      x - 0.052 * s,
      y + 0.055 * s,
      z - 0.217 * s,
      0.062 * s,
      0.062 * s,
      0.056 * s,
      0xfffcd9,
      0,
      0,
      0,
      true,
    );
    put('rock', x, y + 0.184 * s, z - 0.11 * s, 0.55 * s, 0.131 * s, 0.237 * s, gold, side * 0.32);
  }
  put('orb', 0, 0, 0, low ? 1.51 : 1.17, low ? 1.03 : 1.18, hover ? 0.91 : 1.56, shell);
  put('orb', 0, -0.14, -0.11, low ? 1.36 : 0.96, 0.79, 1.08, ivory);
  put('hoop', 0, 0.012, 0.014, low ? 1.64 : 1.25, hover ? 1.18 : 1.72, 1.62, gold, 0, 0, PI / 2);
  if (!hover) {
    for (const k of [-1, 1])
      for (const a of [-1, 1]) {
        const limbKit = limb(k * (low ? 0.52 : 0.37), -0.02, a * 0.4, k * a, 'foot'),
          h = base - 0.064;
        limbKit.put('orb', 0, -h * 0.47, 0, 0.375, h, 0.42, shell);
        limbKit.put('drum', 0, -h * 0.68, 0, 0.346, 0.106, 0.346, gold);
        limbKit.put('rock', 0, -h * 0.88, -0.055, 0.393, h * 0.36, 0.512, dark);
        for (let f = -1; f <= 1; f++)
          limbKit.put('cut', f * 0.106, -h * 0.92, -0.246, 0.092, 0.089, 0.198, ivory);
        limbKit.end();
      }
  }
  const faceY = low ? 0.13 : winged ? 0.29 : i === 9 ? -0.016 : 0.31;
  const faceZ = hover ? -0.21 : -0.614;
  put('orb', 0, faceY, faceZ, i === 2 ? 1.53 : 1.13, low ? 0.72 : 1.01, 0.9, shell);
  put('orb', 0, faceY - 0.13, faceZ - 0.279, 0.84, 0.61, 0.45, ivory);
  for (const k of [-1, 1]) {
    const wide = i === 2;
    eye(
      k * (wide ? 0.491 : 0.269),
      faceY + (wide ? 0.22 : 0.02),
      faceZ - (wide ? 0.22 : 0.366),
      i === 3 ? 1.09 : 0.903,
      k,
    );
    if (i === 3 || i === 4 || i === 0) {
      put('cone', k * 0.382, faceY + 0.444, faceZ, 0.39, i === 4 ? 0.81 : 0.47, 0.31, shell, -k * 0.42);
      put('cut', k * 0.396, faceY + 0.44, faceZ - 0.106, 0.225, 0.42, 0.167, edge, -k * 0.42);
    }
    if (i === 0) {
      for (let j = 0; j < 17; j++) {
        const a = -0.37 + j * 0.307,
          r = 0.522 - j * 0.016;
        const y = faceY + 0.18 + sin(a) * r;
        put(
          'rock',
          k * (0.48 + j * 0.012),
          y,
          faceZ + cos(a) * r,
          0.28 - j * 0.009,
          0.289 - j * 0.009,
          0.29 - j * 0.01,
          j % 3 ? gold : 0xa65b36,
          a,
          0,
          a,
        );
      }
    }
    if (i === 2) {
      for (let j = 0; j < 4; j++) {
        const h = 0.44 + 0.21 * j;
        put('drum', k * (0.67 - 0.138 * j), 0.22 + h * 0.5, 0.46, 0.217, h, 0.217, edge);
        put('drum', k * (0.67 - 0.138 * j), 0.22 + h, 0.46, 0.258, 0.103, 0.258, gold);
        put('drum', k * (0.67 - 0.138 * j), 0.275 + h, 0.46, 0.155, 0.015, 0.155, dark);
      }
    }
    if (winged) {
      const wing = limb(k * 0.432, 0.134, 0.109, k, 'wing');
      if (i === 1) {
        for (let j = 0; j < 2; j++) {
          const t = j ? 0.51 : -0.56;
          wing.put('orb', k * 0.581, j ? -0.26 : 0.332, 0.082, 1.69 - j * 0.38, 0.823, 0.123, shell, -k * t);
          wing.put('orb', k * 0.623, j ? -0.258 : 0.362, 0.027, 1.47 - j * 0.37, 0.633, 0.135, edge, -k * t);
          wing.put('orb', k * 0.857, j ? -0.41 : 0.51, -0.038, 0.347, 0.35, 0.054, ivory);
          wing.put('cut', k * 0.86, j ? -0.41 : 0.51, -0.072, 0.2, 0.26, 0.065, dark);
          for (let n = 0; n < 5; n++)
            wing.put(
              'orb',
              k * (0.66 + n * 0.104),
              (j ? -0.56 : 0.69) + (j ? 0.057 : -0.055) * n,
              -0.046,
              0.06,
              0.061,
              0.038,
              ivory,
            );
        }
        bar(k * 0.19, 0.65, -0.19, k * 0.508, 1.186, -0.23, 0.046, gold);
        put('orb', k * 0.508, 1.186, -0.23, 0.155, 0.155, 0.155, edge);
      } else {
        for (let j = 0; j < 9; j++) {
          const h = 1.71 - j * 0.112;
          wing.put(
            'orb',
            k * (0.69 - j * 0.056),
            0.3 - 0.081 * j,
            0.04 * j,
            h,
            0.254,
            0.143,
            j % 2 ? edge : ivory,
            k * (0.44 - 0.162 * j),
          );
          wing.put(
            'cut',
            k * (0.48 - j * 0.04),
            0.217 - 0.06 * j,
            -0.098,
            h * 0.64,
            0.183,
            0.092,
            shell,
            k * (0.52 - 0.158 * j),
          );
        }
      }
      wing.end();
    }
    if (i === 4) {
      for (let j = 0; j < 6; j++)
        put(
          'cut',
          k * (0.41 + 0.052 * j),
          0.384 - 0.099 * j,
          -0.63,
          0.237,
          0.52,
          0.23,
          j % 2 ? edge : 0xe6ffff,
          k * 0.69,
        );
      put('cone', k * 0.158, 0.033, -1.082, 0.107, 0.33, 0.102, 0xaeefff, Math.PI);
      put('orb', k * 0.511, 0.024, 0.407, 0.28, 0.78, 0.64, edge);
    }
    if (i === 5 || i === 6) {
      put('orb', k * 0.327, 0.363, 0.163, 0.99, 0.763, 1.53, i === 5 ? 0xbd5533 : 0x419376, -k * 0.34);
      for (let j = 0; j < 6; j++)
        put(
          'rock',
          k * (0.39 + 0.19 * cos(j)),
          0.67 + 0.06 * cos(j),
          0.17 + 0.39 * sin(j),
          0.33,
          0.2,
          0.43,
          j % 2 ? shell : edge,
          0.19,
          j,
        );
      if (i === 5) {
        bar(k * 0.11, 0.31, -0.92, k * 0.352, 0.65, -1.24, 0.135, gold);
        bar(k * 0.352, 0.65, -1.24, k * 0.033, 0.77, -1.29, 0.111, gold);
      }
    }
    if (i === 7) {
      for (let j = 0; j < 4; j++) {
        const a = 0.45 + j * 0.71;
        put('cut', k * 0.79 * sin(a), 0.78 * cos(a), 0.13, 0.45, 0.99, 0.44, j % 2 ? edge : shell, -k * a);
        put('cut', k * 0.79 * sin(a), 0.78 * cos(a), -0.018, 0.135, 0.71, 0.118, b.glow, -k * a, 0, 0, true);
      }
    }
  }
  if (i === 9) {
    put('cone', 0, 0.62, 0.09, 1.11, 1.34, 0.92, edge);
    for (let j = 0; j < 8; j++) {
      const t = (tau * j) / 8;
      const tentacle = limb(0.36 * cos(t), -0.285, 0.357 * sin(t), j, 'curl');
      for (let k = 0; k < 8; k++) {
        const r = 0.013 * k * k;
        tentacle.put(
          'orb',
          r * cos(t),
          -0.131 * k + 0.013 * Math.max(0, k - 4) ** 2,
          r * sin(t),
          0.225 - 0.015 * k,
          0.305 - 0.014 * k,
          0.224 - 0.015 * k,
          k % 3 ? shell : edge,
        );
      }
      tentacle.end();
    }
  }
  if (i === 4) {
    const tail = limb(0, 0.183, 0.57, 1, 'tail');
    for (let j = 0; j < 6; j++)
      tail.put('orb', 0, 0.038 * j * j, 0.23 * j, 0.323, 0.457, 0.43, j % 2 ? edge : shell);
    tail.end();
  }
  if (i === 3 || i === 8)
    put('cone', 0, 0.113, -0.765, 0.329, i === 8 ? 0.661 : 0.423, 0.316, gold, 0, 0, -PI * 0.64);
  if (i === 0 || i === 4) put('orb', 0, faceY - 0.106, faceZ - 0.514, 0.218, 0.121, 0.088, dark);
  put('cut', 0, faceY + 0.31, faceZ - 0.426, 0.24, 0.33, 0.131, gold);
  put('cut', 0, faceY + 0.322, faceZ - 0.461, 0.118, 0.231, 0.117, b.glow, 0, 0, 0, true);
  end();
  const core = piece(body, 'cut', 0, -0.172, -0.674, 0.212, 0.34, 0.163, b.glow, 0, 0, 0, true);
  const guard = piece(body, 'hoop', 0, 0.22, -1.29, 1.85, 1.85, 1.55, b.glow, 0, 0, 0, true);
  const shade = piece(root, 'drum', 0, 0.052, 0, 1.45, 0.017, 1.27, 0x122032, 0, 0, 0, true);
  shade.material.transparent = true;
  shade.material.opacity = 0.28;
  shade.material.depthWrite = false;
  return {
    root,
    step(e, time) {
      const a = e.progress,
        t = time + index * 1.71;
      const power =
        e.state === 'wake' ? 1 - (1 - a) ** 3 : e.state === 'sleep' ? 0.38 : e.state === 'fall' ? 1 - a : 1;
      const prep = e.state === 'windup' ? a : 0,
        leap = e.state === 'pounce' ? sin(a * PI) : 0;
      const pace = e.state === 'stalk' || e.state === 'return' ? 1 : 0;
      const wave = sin(t * (i === 1 ? 13 : 7.5)),
        bob = hover ? 0.12 * wave : 0.067 * Math.abs(sin(t * 9)) * pace;
      root.position.set(e.x, e.y, e.z);
      root.rotation.y = -e.yaw;
      body.position.set(0, base + bob - 0.32 * prep + 0.13 * sin(t * 4) * Number(i === 2) + leap * 0.59, 0);
      body.scale.setScalar((index ? 0.92 : 1) * Math.max(0.001, power));
      body.rotation.x = -prep * 0.41 + leap * 0.53 + 0.058 * sin(t * 4) - 0.37 * e.flash;
      body.rotation.z = e.state === 'fall' ? a * 1.5 : 0.036 * sin(t * 3.51);
      for (const { pivot, side, type } of joints) {
        if (type === 'foot') pivot.rotation.x = 0.53 * side * pace * sin(t * 9);
        if (type === 'wing') {
          pivot.rotation.z = side * (0.47 * wave + prep * 0.94);
          pivot.rotation.y = 0.62 * side * cos(t * 6.1);
        }
        if (type === 'curl') pivot.rotation.x = 0.31 * sin(t * 6.7 + side) + prep * 0.4;
        if (type === 'tail') pivot.rotation.y = 0.74 * sin(t * 4);
      }
      for (const eye of eyes)
        eye.material.color.setHex(
          e.state === 'sleep' ? dark : prep > 0 ? 0xff4c25 : e.flash ? 0xffffff : b.glow,
        );
      core.rotation.y = t * 3.1;
      guard.visible = !!e.guarding;
      guard.rotation.z = t;
    },
  };
}
export function trialBeasts(scene) {
  const forms = new Map();
  let last;
  return (p, time, nearby) => {
    const b = p.combat.cache;
    if (last !== b) {
      forms.get(last)?.forEach((m) => (m.root.visible = false));
      last = b;
    }
    if (!b?.mode) return false;
    if (!forms.has(b) && nearby && !p.defeated.includes(b.id)) {
      const animals = b.foes.map((_, idx) => animal(b, idx));
      for (const m of animals) scene.add(m.root);
      forms.set(b, animals);
    }
    forms.get(b)?.forEach((m, k) => {
      const e = p.combat.enemies[k];
      m.root.visible = nearby && e.state !== 'dead';
      if (m.root.visible) m.step(e, time);
    });
    return true;
  };
}
