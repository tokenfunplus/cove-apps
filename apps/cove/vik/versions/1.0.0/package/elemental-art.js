import * as T from './three.js';
import { fieldPaint } from './elemental-field.js';
import { plumes } from './elemental-plumes.js';

const { sin, cos, PI, max, min, sqrt, hypot, abs } = Math;
const turn = 2 * PI;
const sat = (u) => min(1, max(0, u));
const wave = (u) => sin(PI * sat(u));
const palette = {
  fire: 0xff7617,
  ember: 0xffda52,
  char: 0x422932,
  water: 0x27c4ff,
  spray: 0xb9f7ff,
  wet: 0x0c7593,
  ice: 0x83edff,
  glass: 0x4bb9fa,
  navy: 0x2063b0,
  crystal: 0xc5faff,
  wind: 0x7effca,
  leaf: 0xc7fc55,
  pine: 0x127443,
  spark: 0xffda52,
  arc: 0x976aff,
  axe: 0xffca83,
  white: 0xfffdeb,
  dark: 0x113449,
};
const ink = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, new T.Color(v)]));
function batch(scene) {
  const g = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(65535 * 3), 3).setUsage(T.DynamicDrawUsage);
  const col = new T.BufferAttribute(new Float32Array(65535 * 4), 4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', pos);
  g.setAttribute('color', col);
  const mesh = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexColors: true,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  mesh.visible = false;
  scene.add(mesh);
  let n = 0;
  function point(p, k, a) {
    const c = ink[k];
    pos.setXYZ(n, p[0], p[1], p[2]);
    col.setXYZW(n++, c.r, c.g, c.b, a);
  }
  function tri(a, b, c, k, alpha, k2 = k, k3 = k) {
    if (n + 3 > pos.count || alpha <= 0) return;
    point(a, k, alpha);
    point(b, k2, alpha);
    point(c, k3, alpha);
  }
  function quad(a, b, c, d, k, f, k2 = k) {
    tri(a, b, c, k, f, k, k2);
    tri(a, c, d, k, f, k2, k2);
  }
  function finish() {
    mesh.visible = !!n;
    if (!n) return;
    g.setDrawRange(0, n);
    for (const attr of [pos, col]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, n * attr.itemSize);
      attr.needsUpdate = true;
    }
    n = 0;
  }
  return { tri, quad, finish };
}
const polar = (e, a, r, h = 0) => [e.x + r * cos(a), e.y + h, e.z + r * sin(a)];
const shift = ([x, y, z], u, v, w) => [x + u, y + v, z + w];
const visible = (e) => sat(e.age * 7 + 0.07) * sat((e.life - e.age) * 4);

export function elementalArt(scene, height, shared) {
  const paint = fieldPaint(shared);
  const { add, finish } = plumes(scene);
  const geometry = batch(scene);
  const { tri, quad } = geometry;
  let now;
  // Project onto slopes while keeping a level surface above deep water.
  function land(e, a, r, lift) {
    const p = polar(e, a, r);
    const ground = height(p[0], p[2]);
    p[1] = (e.water ? max(e.y, ground) : ground) + lift;
    return p;
  }
  function strip(n, get, k, alpha, k2 = k) {
    let [a, b] = get(0);
    for (let i = 1; i <= n; i++) {
      const [c, d] = get(i / n);
      quad(a, c, d, b, k, alpha, k2);
      a = c;
      b = d;
    }
  }
  function ring(e, r, width, lift, k, f, n = 36) {
    strip(n, (u) => [land(e, turn * u, r, lift), land(e, turn * u, r - width, lift)], k, f);
  }
  function gem(x, y, z, w, h, a, k, f, accent = 'white') {
    const c = cos(a) * w,
      s = sin(a) * w;
    const tip = [x, y + h, z],
      foot = [x + 0.42 * c, y - h, z + 0.42 * s];
    const left = [x + c, y, z + s],
      right = [x - c, y, z - s],
      edge = [x - 0.62 * s, y, z + 0.62 * c];
    tri(tip, left, edge, accent, f, k, k);
    tri(tip, edge, right, k, f, k, accent);
    tri(foot, left, edge, k, f, k, accent);
    tri(foot, edge, right, k, f, accent, k);
  }
  function target(e) {
    const f = 0.84 + 0.1 * sin(4 * now);
    const radius = e.r;
    const level = e.water ? 0.14 : 0.31;
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.08 * sin(now * 1.23);
      for (const [w, c, t] of [
        [0.085, 'dark', 0.61],
        [0.043, e.kind, f],
      ]) {
        strip(
          10,
          (u) => {
            const b = a + 0.17 + u * (PI * 0.5 - 0.34);
            return [land(e, b, radius - w, level), land(e, b, radius + w, level)];
          },
          c,
          t,
        );
      }
      const wedge = (dr, da) => land(e, a + da / radius, radius + dr, level);
      tri(wedge(-0.22, 0), wedge(0.12, -0.1), wedge(0.12, 0.1), 'white', f, e.kind, e.kind);
    }
    gem(e.x, e.y + level + 0.09, e.z, 0.085, 0.145, now, e.kind, f);
  }
  function pool(e, f) {
    const wet = e.kind === 'wet';
    const k = wet ? 'wet' : 'char';
    const center = land(e, 0, 0, 0.065);
    function sample(i, r) {
      const a = (i * turn) / 22;
      return land(e, a, e.r * r * (0.97 + 0.066 * cos(a * 7) + 0.078 * sin(a * 3)), 0.058);
    }
    let l = sample(0, 0.73),
      b = sample(0, 1);
    for (let i = 1; i <= 22; i++) {
      const q = sample(i, 0.73),
        c = sample(i, 1);
      tri(center, l, q, k, f * (wet ? 0.4 : 0.8));
      quad(l, b, c, q, k, f * 0.44);
      if (wet && i % 4 === 0) tri(l, b, c, 'spray', f * 0.57);
      l = q;
      b = c;
    }
    if (wet) {
      const age = (e.age * 0.58) % 1;
      ring(e, e.r * (0.28 + 0.61 * age), 0.045, 0.106, 'spray', f * wave(age) * 0.74, 24);
    }
  }
  function frost(e, f) {
    const age = e.life - e.age;
    const flash = age < 3 ? 0.5 + 0.5 * sin(age * 10) : 0;
    const opacity = f * (1 - 0.37 * flash);
    const r = e.r * (0.68 + 0.32 * sat(e.age * 6));
    const at = (a, d) => (e.water ? polar(e, a, d * r, 0.016) : land(e, a, d * r, 0.1));
    const k = flash > 0.78 ? 'white' : 'ice';
    const m = at(0, 0);
    const count = 18;
    const seed = e.x * 0.21 + e.z * 0.44;
    const outer = (a) => 0.986 + 0.02 * sin(5 * a + seed);
    for (let i = 0; i < count; i++) {
      const a = (i * turn) / count,
        b = ((i + 1) * turn) / count;
      const pa = at(a, outer(a)),
        pb = at(b, outer(b));
      const qa = at(a, outer(a) - 0.045),
        qb = at(b, outer(b) - 0.045);
      const ca = at(a + 0.16, 0.62 + 0.12 * sin(7 * a + seed)),
        cb = at(b + 0.16, 0.62 + 0.12 * sin(7 * b + seed));
      const tone = i % 3 === 0 ? 'crystal' : i % 3 === 1 ? 'ice' : 'glass';
      quad(pa, pb, shift(pb, 0, -0.24, 0), shift(pa, 0, -0.24, 0), 'ice', opacity, 'navy');
      tri(m, ca, cb, 'glass', opacity * 0.72, tone, 'ice');
      tri(qa, qb, cb, tone, opacity * 0.8, 'ice', 'glass');
      tri(cb, ca, qa, 'glass', opacity * 0.7, 'ice', tone);
      quad(pa, pb, qb, qa, 'white', opacity, k);
      if (i % 3 === 0) {
        const tip = at(a, 0.54);
        tri(at(a - 0.17, 0.09), at(a + 0.17, 0.09), tip, 'white', opacity * 0.88);
        const j1 = at(a, 0.37),
          j2 = at(a, 0.29);
        for (const side of [-1, 1]) tri(j1, j2, at(a + side * 0.28, 0.45), 'crystal', opacity);
        const notch = at(a + 0.12, 0.73),
          start = at(a, 0.84),
          end = at(a - 0.1, 0.59);
        tri(pa, at(a + 0.052, 0.982), start, 'white', opacity);
        tri(start, at(a + 0.015, 0.85), notch, 'crystal', opacity);
        tri(notch, at(a + 0.105, 0.735), end, 'white', opacity);
        if (age < 3) tri(end, at(a - 0.12, 0.61), at(a + 0.14, 0.15), 'navy', opacity);
        const size = (1 - sat(e.age / 1.24)) * 0.43 + 0.072;
        gem(...pa, 0.11, size, a, 'glass', opacity, 'crystal');
      }
    }
  }
  function lift(e, f) {
    const steam = e.kind === 'steam';
    const phase = e.x * 2.4 + e.z * 0.86;
    if (!steam) {
      add(1, e.x, e.y - 0.55, e.z, e.r * 1.51, 2.55, 0.51 * f, phase);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4 + phase;
        const r = e.r * sqrt((i + 0.2) / 16) * 0.85;
        const [x, y, z] = land(e, a, r, -0.085);
        const h =
          (1.5 - 0.31 * r) *
          (0.94 + 0.22 * sin(i * 8.54 + now * 7) + 0.11 * cos(18 * i - now * 11)) *
          sqrt(f);
        add(0, x, y, z, h * (0.34 + 0.09 * cos(i)), h, f, a);
      }
    }
    for (let i = 0; i < (steam ? 14 : 7); i++) {
      const t = (e.age * 0.58 + i * 0.618) % 1;
      if (t > e.age * 0.58) continue;
      const a = i * 2.4 + phase + t * 2.6;
      const r = e.r * (0.21 + 0.49 * t);
      const s = (0.28 + t * 0.86) * (steam ? 1.35 : 0.9);
      add(
        steam ? 3 : 2,
        e.x + cos(a) * r + t * e.dx,
        e.y + (steam ? -0.03 : 0.78) + t * 3.8,
        e.z + sin(a) * r + t * e.dz,
        s,
        2 * s,
        f * wave(t) * (steam ? 0.49 : 0.23),
        a,
      );
    }
    for (let i = 0; i < 20; i++) {
      const t = (e.age * 0.69 + i * 0.6727) % 1;
      const a = i * 7.138 + phase + 3 * t;
      const r = e.r * (0.19 + 0.67 * abs(sin(i * 23.42)));
      const w = wave(t) * (0.014 + 0.024 * abs(sin(i)));
      gem(
        e.x + r * cos(a) + e.dx * t,
        e.y + 0.44 + t * 3.51,
        e.z + r * sin(a) + e.dz * t,
        w,
        w * 2.41,
        a,
        steam ? 'spray' : 'ember',
        f,
      );
    }
    // Interleave short curls at ground level and longer strokes high
    // enough to guide a traveler already circling on a thermal.
    const top = e.lift ? e.lift.top - e.y : 26;
    for (let j = 0; j < 6; j++) {
      const high = j >= 3;
      const t = (e.age * (high ? 0.31 : 0.46) + j / 3) % 1;
      if (high && t * top > e.age * 12) continue;
      strip(
        18,
        (u) => {
          const a = phase + j * 1.64 + u * 2.14 + t * 4;
          const r = e.r * (0.65 + 0.41 * t + 0.22 * sin(0.81 * PI * u));
          const y = high ? 6 + t * (top - 9) + u * 4 : 0.13 + t * 5 + u * 2.8;
          return [polar(e, a, r, y), polar(e, a, r + 0.083 * wave(u), y + 0.147 * wave(u))];
        },
        steam ? 'spray' : 'ember',
        f * wave(t) * (high ? 0.39 : 0.74),
        'white',
      );
    }
  }
  function gust(e, t, f) {
    const { dx, dz, x, y, z, r } = e;
    const at = (d, w, h) => [x + dx * d + dz * w, y + h, z + dz * d - dx * w];
    for (let i = 0; i < 6; i++) {
      strip(
        20,
        (u) => {
          const b = turn * (i / 6 + u * 0.31 + t * 0.58);
          const h = 1.22 + 0.81 * cos(b);
          const w = sin(b) * 1.64;
          const d = (t * 1.62 + u * 0.87 - 1.31) * r;
          return [at(d, w, h), at(d, w + 0.045 * wave(u), h + 0.136 * wave(u))];
        },
        'wind',
        f * 0.83,
        'white',
      );
    }
    for (let i = 0; i < 24; i++) {
      const a = i * 4.51 + t * 6;
      const d = (t * 1.9 + 0.57 * sin(i * 4.3) - 1) * r;
      const m = at(d, sin(a) * 1.69, 1.23 + 0.92 * cos(a));
      gem(...m, 0.134, 0.093, a, i % 3 ? 'leaf' : 'wind', f, 'pine');
    }
  }
  function thunder(e) {
    const seed = Math.floor(e.age * 24);
    for (let i = 1; i < e.points.length; i++) {
      const a = e.points[i === 1 ? 0 : 1],
        b = e.points[i];
      const u = b.x - a.x,
        v = b.z - a.z,
        h = b.y - a.y;
      const d = hypot(u, v, h),
        steps = min(28, 6 + Math.floor(d * 2));
      if (d < 0.02) continue;
      const span = min(0.49, d * 0.069);
      const j = i + seed * 7;
      const f = sat((1 - e.age / e.life) * 2) * (0.87 + 0.13 * sin(j));
      for (const [size, k, t] of [
        [0.168, 'arc', 0.52],
        [0.065, 'spark', 0.92],
        [0.031, 'white', 1],
      ]) {
        const point = (q) => {
          const m = q * steps;
          const w = (i === 1 ? 1 : 0.69) * size * (0.71 + 0.32 * sin(m * 1.4));
          const s = span * wave(q);
          const x = a.x + u * q + s * sin(m * 7.92 + j),
            z = a.z + v * q + s * cos(m * 4.1 + j);
          const y = a.y + q * h + s * (sin(m * 4.23 + j) + 0.73);
          return [
            [x - w, y - w, z + 0.5 * w],
            [x + w, y + w, z - 0.5 * w],
          ];
        };
        strip(steps, point, k, t * f);
      }
      for (let m = 0; m < 6; m++) {
        const theta = (m * turn) / 6 + seed * 0.15;
        const s = 0.69 + 0.19 * cos(m * 4);
        tri(
          polar(b, theta - 0.97, 0.12, 0.13),
          polar(b, theta + 0.97, 0.12, 0.13),
          polar(b, theta, s, 0.42 + 0.31 * sin(7 * m)),
          'white',
          f,
          'spark',
          'arc',
        );
      }
    }
  }
  function burst(e) {
    const t = sat(e.age / e.life),
      f = sat((1 - t) * 3);
    if (e.kind === 'wind') return gust(e, t, f);
    if (e.kind === 'spark') return thunder(e);
    const r = e.r * (1 - (1 - t) ** 3);
    const wet = e.kind === 'water';
    if (e.age < 0.28 && e.points?.length) {
      const [source] = e.points;
      const head = sat(e.age * 7),
        tail = sat((e.age - 0.1) * 5.6);
      for (const side of [-1, 1]) {
        strip(
          14,
          (u) => {
            const q = tail + (head - tail) * u;
            const h = wave(q);
            const d = h * 0.25 * side;
            const x = source.x + (e.x - source.x) * q + e.dz * d;
            const z = source.z + (e.z - source.z) * q - e.dx * d;
            const y = source.y + (e.y - source.y) * q + h * (0.66 + side * 0.11);
            return [
              [x, y, z],
              [x, y + wave(u) * 0.13, z],
            ];
          },
          e.kind,
          1,
          'white',
        );
      }
    }
    if(e.quenched){
      for(let i=0;i<12;i++){
        const angle=i*2.4, width=.045*f;
        gem(...land(e,angle,r*.68,t*(.4+.5*(i%3))),width,width*1.55,angle,'spray',f);
      }
      return;
    }
    if (wet) ring(e, r, 0.151 * (1 - t), 0.17, 'spray', f);
    for (let i = 0; i < 23; i++) {
      const a = 2.4 * i;
      const s = 0.69 + 0.28 * sin(i * 3.92);
      const h = t * (1 - t) * s * (wet ? 7.7 : 4.8);
      const w = (wet ? 0.081 : 0.052) * f;
      const base = land(e, a, r * s, h);
      gem(...base, w, w * (wet ? 2.28 : 1.66), a, e.kind, f);
      if (wet && i % 2 === 0) {
        strip(
          6,
          (q) => {
            const span = r * s * (0.64 + q * q * 0.36);
            return [land(e, a, span, h * q), land(e, a + 0.34 * (1 - 0.95 * q), span, h * q + 0.04)];
          },
          'water',
          f * (1 - t * t),
          'spray',
        );
      }
    }
  }
  return (p) => {
    const effects = p.elements;
    now = p.time;
    paint(p, effects);
    if (effects) {
      for (const e of effects.patches) {
        if ((e.x - p.x) ** 2 + (e.z - p.z) ** 2 > 160 * 160) continue;
        const f = visible(e);
        if (e.kind === 'ice') frost(e, f);
        else if (e.kind === 'steam') lift(e, f);
        else {
          pool(e, e.kind === 'char' ? f * (1 - e.age / e.life) : f);
          if (e.kind === 'fire') lift(e, f);
        }
      }
      for (const e of effects.bursts) burst(e);
      if (effects.target) target(effects.target);
    }
    finish(now);
    geometry.finish();
  };
}
