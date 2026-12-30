import * as T from './three.js';
import { spellProp } from './spell-props.js';
import { impacts } from './ultimates.js';

// Screen-space trails share their contact points with the solid props. Never
// mutate the simulation, even for a paused preview or a battle saved mid-cast.
const marked = new WeakSet();
export const hasBody = (f) => marked.has(f);
const { sin, cos, PI, min, max } = Math,
  tau = 2 * PI;
const sat = (x) => max(0, min(x, 1)),
  ease = (x) => 1 - (1 - sat(x)) ** 3;
const hash = (i) => {
  const n = sin(i * 91.7 + 18.24) * 35477.31;
  return n - Math.floor(n);
};
const cold = new Set([
  'icepalace',
  'polarstorm',
  'mountain',
  'glacier',
  'avalanche',
  'swoop',
  'blizzard',
  'hailstone',
  'frost',
  'breath',
  'maelstrom',
  'rime',
  'stampede',
  'snowguard',
]);
const strike = new Set([
  'slam',
  'quake',
  'stomp',
  'bash',
  'fissure',
  'inferno',
  'magma',
  'fire',
  'talon',
  'blink',
  'cleave',
  'stormwings',
  'leap',
  'twinaxe',
  'swoop',
  'stampede',
  'paw',
  'skyspikes',
  'wolfshape',
  'frost',
  'nova',
  'tempest',
  'rupture',
  'thorn',
  'raise',
  'brood',
  'saplings',
]);
const limits = {
  hammer: 4,
  meteor: 15,
  hail: 6,
  lance: 40,
  frostAxe: 10,
  axe: 14,
  shard: 112,
  splinter: 132,
  rubble: 168,
  cinder: 128,
  spark: 170,
};
const rotations = new T.Object3D();

// Follow the same turning blade in the world pass and in its fading wake.
export function sweepPose(t, radius) {
  const v = sat(t / 0.69);
  const angle = -2.62 + tau * (v * (1.76 - 0.76 * v));
  const reach = radius * (0.42 + 0.36 * ease(v * 4)) * (1 - 0.24 * v ** 5);
  return {
    dx: reach * cos(angle),
    dz: reach * sin(angle),
    height: 1.56 + 0.69 * cos(angle * 1.5 + 3.3) + 0.82 * (1 - v) ** 6,
    angle,
    size: 0.68 * ease(t * 10) * sat((0.71 - t) * 6),
  };
}

// Limit the number of draw calls by batching equal shapes across all casters.
// Scene-local buffers are recycled, while the static meshes share the unit atlas.
export function makeBodies(scene, vertical, preview = false) {
  const pools = new Map();
  const lights = preview ? [] : [new T.PointLight(0xffffff, 0, 8), new T.PointLight(0xffffff, 0, 7)];
  for (const light of lights) scene.add(light);

  function put(key, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
    if (w < 0.006 || h < 0.006 || d < 0.006) return;
    let mesh = pools.get(key);
    if (!mesh) {
      const prop = spellProp(key);
      mesh = new T.InstancedMesh(prop.geometry, prop.material, limits[key]);
      mesh.castShadow = key !== 'spark' && key !== 'splinter';
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.count = 0;
      pools.set(key, mesh);
      scene.add(mesh);
    }
    if (mesh.count >= limits[key]) return;
    rotations.position.set(x, y, z);
    rotations.rotation.set(rx, ry, rz, 'XYZ');
    rotations.scale.set(w, h, d);
    rotations.updateMatrix();
    mesh.setMatrixAt(mesh.count++, rotations.matrix);
  }
  function scatter(x, z, t, key, r, n, seed) {
    if (t < 0 || t > 1.08) return;
    for (let i = 0; i < n; i++) {
      const k = seed + 2.717 * i,
        b = i * 2.399963 + hash(k) * 0.56;
      const life = 0.46 + 0.43 * hash(k + 2),
        u = t / life;
      if (u >= 1) continue;
      const distance = r * (0.21 + 0.79 * hash(k + 3)) * (0.24 + 1.2 * u - 0.38 * u * u);
      const scale = (0.058 + 0.165 * hash(k + 1)) * min(1, (1 - u) * 7);
      const y = scale + max(0, 4 * u * (1 - u) * (0.55 + 2.13 * hash(k + 4)));
      put(
        key,
        x + distance * cos(b),
        y,
        z + distance * sin(b),
        scale,
        scale * (0.64 + hash(k + 5)),
        scale,
        k + 5 * u,
        i,
        9 * u + k,
      );
    }
  }
  function flash(x, z, color, intensity) {
    if (!lights.length || intensity < 0.1) return;
    const lamp = lights[0].intensity < lights[1].intensity ? lights[0] : lights[1];
    if (lamp.intensity >= intensity) return;
    lamp.color.set(color);
    lamp.position.set(x, 2.5, z + 1.15);
    lamp.intensity = intensity;
  }
  function impact(x, z, t, r, isCold, seed) {
    if (t < 0 || t > 1.09) return;
    scatter(x, z, t, isCold ? 'splinter' : 'rubble', r, 18, seed);
    if (!isCold) scatter(x, z, t * 1.32, 'spark', r * 0.91, 13, seed + 30);
    flash(x, z, isCold ? 0x80dcff : 0xff9a39, 26 * max(0, 1 - t * 2.6) ** 2);
  }
  function fall(x, z, t, mass, shift, key) {
    if (t < -0.6 || t > 0.96) return;
    const caldera = key === 'caldera',
      hail = key === 'hailstone';
    const ratio = sat((t + 0.6) / 0.6),
      a = 1 - ratio ** (caldera ? 1.75 : hail ? 2 : 1.63);
    const d = mass * (0.72 + 0.28 * ease(ratio * 4)) * (1 - ease(t * 3.6));
    const h = caldera ? 9.5 : hail ? 7.21 : 9.14;
    const head = x + a * shift;
    put(
      hail ? 'hail' : 'meteor',
      head,
      (h * a) / vertical + d * 0.63,
      z,
      d,
      d,
      d,
      ratio * 3,
      ratio * 1.7,
      ratio * 2,
    );
    if (t < 0) flash(head, z, hail ? 0x88ddff : 0xff6814, 16 * ratio ** 3);
    impact(x, z, t, mass * 3.41, hail, shift);
    if (!hail && t >= 0) scatter(x, z, t, 'cinder', mass * 2.13, 10, 18.22);
  }
  function weapons(f, s, u) {
    const { x, z, radius: r, effect: key } = f;
    if (key === 'judgment') {
      const drop = sat((s - 0.76) / 0.44) ** 3,
        rebound = sat((s - 1.2) / 0.48),
        lift = sat((s - 1.65) / 0.45);
      const y =
        0.87 + (2.96 + 0.26 * sin(s * 6)) * (1 - drop) + 0.64 * sin(rebound * PI) + 0.62 * sin(lift * PI);
      const a = 0.79 * ease(s * 3.44) * (1 - ease((s - 2.22) * 2.38));
      put(
        'hammer',
        x - 0.78 * (1 - drop),
        y / vertical,
        z,
        a,
        a,
        a,
        -0.32,
        0.24 + 0.53 * (1 - drop),
        -0.37 * (1 - drop) + 0.074 * sin(rebound * PI),
      );
      flash(x, z, 0xffb844, 9 * a);
    } else if (key === 'skyspikes') {
      for (const [w, hit] of impacts.skyspikes.entries()) {
        const dt = s - hit.delay;
        if (dt < -0.64 || dt > 0.76) continue;
        for (let i = 0; i < 8; i++) {
          const b = (tau * (i + w * 0.5)) / 8,
            dx = cos(b) * r * 0.84,
            dz = sin(b) * r * 0.84;
          const drift = (w ? -1 : 1) * 2.7 + dx * 0.31,
            height = 7.26 + sin(7 * i),
            k = 1 - sat((dt + 0.51) / 0.51) ** 2;
          const a = ease((dt + 0.64) * 6) * (1 - ease((dt - 0.14) * 1.82));
          put(
            'lance',
            x + dx + drift * k,
            0.31 + (height * k) / vertical,
            z + dz,
            a,
            a,
            a,
            0.03,
            0,
            -Math.atan2(drift * vertical, height),
          );
          scatter(x + dx, z + dz, dt, 'spark', 1.16, 5, i);
        }
      }
    } else if (key === 'cleave') {
      const { dx, dz, height, angle, size } = sweepPose(u, r);
      put('frostAxe', x + dx, height / vertical, z + dz, size, size, size, -0.66, 0, -angle - PI / 2);
      for (const contact of [0.14, 0.39, 0.52]) {
        if (u < contact) continue;
        const p = sweepPose(contact, r);
        scatter(x + p.dx, z + p.dz, (u - contact) * 2.35, 'splinter', 1.72, 6, contact);
      }
    } else if (key === 'whirlwind') {
      const pulse = (x) => max(0, 1 - x * 5) ** 2;
      const d = r * (0.78 + 0.12 * (pulse(s % 0.4) + pulse(0.4 - (s % 0.4)))) * ease(s * 3);
      const a = 0.63 * ease(s * 4.5) * sat((3.09 - s) * 2.36);
      for (let i = 0; i < 2; i++) {
        const b = PI * i + (min(s, 2.7) * tau) / 0.4;
        put(
          'axe',
          x + d * cos(b),
          (2.38 - 0.91 * sin(2 * b + s * 4)) / vertical,
          z + d * sin(b),
          a,
          a,
          a,
          -0.47,
          0.31 * sin(b),
          -b - PI * 0.5,
        );
      }
    } else if (key === 'maelstrom') {
      const spin = (min(s, 2.4) * PI) / 0.8,
        lock = ease((s - 2.02) / 0.38),
        release = sat((s - 2.41) / 0.92);
      const hit = s <= 2.64 ? max(0, 1 - Math.abs(s - max(1, Math.round(s / 0.4)) * 0.4) / 0.18) ** 2 : 0;
      for (const sign of [1, -1]) {
        const b = spin + (sign === 1 ? 0 : PI),
          lift = sin(b);
        const dx =
          cos(b) * (4.62 * ease(s * 2.34) + release * 6) * (1 - lock) + sign * lock * (1.07 + release * 5.71);
        const h = 2.31 + 1.07 * lock - 1.09 * hit + 4.91 * release;
        const turn = (b + PI / 2) * (1 - lock) + lock * (4 * PI + sign * 0.71 + sign * release * 4.5);
        const a = (0.54 + 0.093 * lift + 0.17 * lock) * ease(s * 3.4) * sat((3.31 - s) / 0.76);
        put(
          'frostAxe',
          x + dx,
          h / vertical,
          z + lift * 3.29 * (1 - lock),
          a,
          a,
          a,
          -0.56,
          0.26 * sign,
          -turn,
        );
      }
    } else if (key === 'leap' || key === 'twinaxe') {
      const v = ease(u * 4),
        leap = key === 'leap';
      const a = 0.62 * ease(u * 11) * sat((0.72 - u) * 3.4);
      for (const sign of [-1, 1]) {
        const dx = sign * r * (leap ? 0.38 : 0.87 - 1.47 * v);
        const h = leap ? 1 + 4 * (1 - v) : 2.9 - 2.7 * v;
        put('axe', x + dx, max(h / vertical, 0.61), z, a, a, a, -0.61, 0.19 * sign, sign * 2 * (v - 0.5));
      }
    }
  }
  function ice(f, s, u) {
    const { x, z, radius: r, effect: key } = f;
    if (key === 'avalanche' || key === 'blizzard') {
      for (let i = 0; i < 18; i++) {
        const q = u - i * 0.04;
        if (q < -0.21 || q > 0.23) continue;
        const target = f.targets?.[i],
          d = r * (0.39 + 0.53 * hash(i + 33)),
          b = i * 2.3999632;
        const px = target?.x ?? x + d * cos(b),
          pz = target?.z ?? z + d * sin(b);
        const h = max(0, -31 * q),
          a = 0.31 * sat((0.23 - q) * 5);
        put('splinter', px + 0.45 * h, h / vertical + 0.22, pz, a, 2.26 * a, a, 0.03, 0, -0.31);
        scatter(px, pz, q * f.duration * 2, 'splinter', 0.97, 4, i);
      }
      return;
    }
    if (key === 'frost') {
      for (let i = 0; i < 8; i++) {
        const b = i * 2.3999632,
          ratio = 0.24 + 0.54 * hash(i),
          d = r * ratio;
        const a = ease((u - 0.19 * ratio) * 6) * sat((1 - u) / 0.43);
        const w = (0.33 + 0.36 * hash(i + 8)) * a;
        put(
          'shard',
          x + d * cos(b),
          0.02,
          z + d * sin(b),
          w,
          a * (1.13 + hash(i + 4)),
          w,
          0.17 * sin(b),
          0,
          -0.43 * cos(b),
        );
      }
      return;
    }
    if (!['mountain', 'polarstorm', 'icepalace', 'glacier'].includes(key)) return;
    const glacier = key === 'glacier';
    const collapse = glacier ? sat((u - 0.51) / 0.49) : sat((s - 2.27) / 0.43);
    const count = glacier ? 14 : 18;
    for (let i = 0; i < count; i++) {
      const b = i * 2.3999632,
        ratio = glacier ? 0.42 + 0.5 * hash(i) : 0.76 + 0.16 * hash(i);
      const dx = r * ratio * cos(b),
        dz = r * ratio * sin(b);
      const rise = glacier ? ease((u - ratio * 0.19) * 6) : ease((s - 0.13 - 0.26 * hash(i)) * 3.3);
      const height =
        (glacier ? 2.62 : 3.42) * rise * (0.53 + 0.55 * hash(i + 4)) * (1 - collapse) * (dz > 0.1 ? 0.32 : 1);
      const w = (0.51 + 0.5 * hash(i + 9)) * rise * (1 - collapse);
      put('shard', x + dx, 0.02, z + dz, w, height, w, 0.29 * sin(b), b * 0.37, -0.34 * cos(b));
      if (collapse > 0)
        scatter(x + dx, z + dz, glacier ? s - 0.51 * f.duration : s - 2.37, 'splinter', 1.47, 4, i + 8);
    }
  }
  function paint(events, time) {
    for (const mesh of pools.values()) mesh.count = 0;
    for (const lamp of lights) lamp.intensity = 0;
    for (const f of events) {
      if (f.kind !== 'spell' || !f.duration) continue;
      const s = time - f.start,
        u = s / f.duration;
      if (u < 0 || u >= 1) continue;
      const { x, z, effect: key, radius: r } = f;
      marked.add(f);
      const frozen = cold.has(key);
      if (key === 'starfall') {
        for (let i = 0; i < 5; i++) {
          const b = i * 2.4 + 1.2,
            d = i === 4 ? 0 : r * 0.54;
          fall(
            x + d * cos(b),
            z + d * sin(b),
            s - 0.6 - i * 0.5,
            i === 4 ? 1.17 : 0.84,
            i % 2 ? 5.18 : 6.27,
            key,
          );
        }
      } else if (key === 'caldera') fall(x, z, s - 0.6, 1.58, 3.325, key);
      else if (key === 'hailstone' && u <= 0.68) fall(x, z, ((u - 0.19) * 0.6) / 0.19, 1.12, 4.35, key);
      else if (strike.has(key)) impact(x, z, s, min(4.7, r * 0.89), frozen, r);
      if (['slam', 'stomp', 'quake', 'bash', 'stampede', 'cataclysm', 'fissure'].includes(key)) {
        const n = key === 'quake' || key === 'cataclysm' ? 19 : 11;
        for (let i = 0; i < n; i++) {
          const b = i * 2.3999632,
            d = r * (0.36 + 0.56 * hash(i + 8));
          const rise = ease((u - (0.13 * d) / max(0.1, r)) * 8) * sat((1 - u) * 2.2);
          const size = (0.12 + 0.23 * hash(i + 4)) * rise;
          put(
            key === 'cataclysm' || key === 'fissure' ? 'cinder' : 'rubble',
            x + d * cos(b),
            0.046,
            z + d * sin(b),
            size,
            size * (1 + 0.9 * hash(i + 3)),
            size * 1.17,
            0.18 * rise,
            b,
            0.4 * rise,
          );
        }
      }
      weapons(f, s, u);
      if (frozen) ice(f, s, u);
      if (impacts[key] && key !== 'starfall') {
        for (const hit of impacts[key]) {
          const t = s - hit.delay;
          if (t < 0 || t > 0.85) continue;
          if (
            [
              'judgment',
              'cataclysm',
              'skyspikes',
              'mountain',
              'whirlwind',
              'maelstrom',
              'icepalace',
              'polarstorm',
            ].includes(key)
          ) {
            impact(x, z, t, min(4.2, r * 0.85), frozen, hit.delay);
          } else flash(x, z, f.color, 20 * max(0, 1 - 2.8 * t) ** 2);
        }
      }
      flash(x, z, f.color, 10 * sat(1 - s * 2.64));
    }
    for (const mesh of pools.values()) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  paint.dispose = () => {
    for (const mesh of pools.values()) {
      scene.remove(mesh);
      mesh.dispose();
    }
    for (const light of lights) scene.remove(light);
    pools.clear();
  };
  return paint;
}
