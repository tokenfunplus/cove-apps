import * as T from './three.js';
import { moves } from './arts.js';

const { sin, cos, PI, max, min } = Math;
const tau = 2 * PI;
const sat = (x) => max(0, min(1, x));
const ice = [0x225ab0, 0x518cef, 0x51d7ff, 0xcdffff, 0xffffff].map((c) => new T.Color(c));
const fire = [0x902224, 0xf54615, 0xff8d23, 0xffdc5c, 0xfff5b9].map((c) => new T.Color(c));
const leaf = [0x115b56, 0x17bd75, 0x7bfe7c, 0xf8ff86, 0xfffee3].map((c) => new T.Color(c));

// One transient vertex buffer for free-roaming and vault combat. The impact
// stays anchored to the ground even when the traveler moves on to the next cut.
function build(scene, height) {
  const geo = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(12288 * 3), 3).setUsage(T.DynamicDrawUsage);
  const ink = new T.BufferAttribute(new Float32Array(12288 * 4), 4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', ink);
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  scene.add(mesh);
  let next, palette;
  function point(v, shade, a) {
    const c = palette[shade];
    pos.setXYZ(next, v[0], v[1], v[2]);
    ink.setXYZW(next++, c.r, c.g, c.b, a);
  }
  function face(a, b, c, i, alpha, j = i, k = i) {
    point(a, i, alpha);
    point(b, j, alpha);
    point(c, k, alpha);
  }
  function strip(steps, sample, shade, a, edge = shade) {
    let [l, r] = sample(0);
    for (let i = 1; i <= steps; i++) {
      const [u, v] = sample(i / steps);
      face(l, u, r, shade, a, shade, edge);
      face(r, u, v, edge, a, shade, edge);
      l = u;
      r = v;
    }
  }
  function shard(x, y, z, r, h, angle, lean, alpha) {
    const tip = [x + sin(angle) * lean, y + h, z - cos(angle) * lean],
      base = [x, y, z];
    function at(i) {
      const u = angle + (i * tau) / 5;
      return [
        x + sin(u) * r + sin(angle) * lean * 0.31,
        y + h * 0.29,
        z - cos(u) * r - cos(angle) * lean * 0.31,
      ];
    }
    for (let i = 0; i < 5; i++) {
      const u = at(i),
        v = at(i + 1);
      face(base, u, v, 0, alpha, 1, 2);
      face(u, v, tip, i % 3, alpha, ((i + 1) % 3) + 1, 4);
    }
  }
  function cross(x, y, z, scale, a) {
    for (let j = 0; j < 2; j++) {
      const w = j ? 0.066 : 0.32,
        h = j ? 0.55 : 0.12;
      const u = [x + w * scale, y, z],
        v = [x - w * scale, y, z];
      face(u, v, [x, y + scale * h, z], 4, a, 3, 2);
      face(u, v, [x, y - scale * h, z], 4, a, 3, 2);
    }
  }
  const ring = (x, z, r, a, y) => [x + sin(a) * r, y, z - cos(a) * r];
  function eruption(hit, age) {
    const { x, z, y, yaw, id, beat } = hit;
    const frost = id === 'rime',
      axe = id === 'cinder',
      blade = id === 'briar';
    palette = frost ? ice : axe ? fire : leaf;
    const life = age / (axe ? 0.87 : frost ? 1.18 : 0.36);
    if (life > 1 || life < 0) return;
    const fade = sat((1 - life) * 3.5);
    const reach = moves[id].radius;
    const surface = (r, a, dy = 0) => {
      const q = ring(x, z, r, a, 0);
      q[1] = max(y - 1.65, min(y + 1.65, height(q[0], q[2]))) + 0.085 + dy;
      return q;
    };
    if (blade) {
      const sign = beat === 1 ? -1 : 1;
      for (const [width, col, alpha] of [
        [0.61, 1, 0.42],
        [0.22, 2, 0.9],
        [0.054, 4, 0.97],
      ]) {
        strip(
          39,
          (u) => {
            const s = 2 * u - 1,
              theta = yaw + sign * s * (beat === 2 ? 0.7 : 1.34);
            const r = 1.58 + 1.46 * life + 0.35 * cos(s * PI);
            const h = y + 1.04 + 0.47 * s * sign + sin(life * PI) * 0.22;
            return [ring(x, z, r - width * sin(u * PI), theta, h - 0.14 * width), ring(x, z, r, theta, h)];
          },
          col,
          fade * alpha,
          3,
        );
      }
    } else {
      const arc = axe ? PI : moves.rime.arc;
      const radius = reach * (0.12 + 0.88 * (1 - (1 - sat(life * 2.4)) ** 3));
      for (const [width, col, alpha] of [
        [0.94, 0, 0.67],
        [0.43, 1, 0.82],
        [0.14, 3, 0.98],
      ]) {
        strip(
          84,
          (u) => {
            const a = yaw + (u * 2 - 1) * arc;
            const edge = radius + 0.06 * sin(u * PI * 22);
            return [surface(edge - width, a), surface(edge, a, 0.12)];
          },
          col,
          alpha * fade,
          4,
        );
      }
      for (let i = 0; i < (axe ? 19 : 11); i++) {
        const a = yaw + arc * ((2 * (i + 0.45)) / (axe ? 19 : 11) - 1);
        const end = radius * (0.77 + 0.22 * cos(i * 5.27));
        strip(
          9,
          (u) => {
            const r = 0.44 + u * end,
              t = a + 0.051 * sin(i * 74 + u * 32);
            return [surface(r, t, 0.02), surface(r, t + 0.033 * (1 - u * 0.67), 0.038)];
          },
          3,
          fade * 0.94,
          1,
        );
      }
      for (let j = 0; j < (axe ? 28 : 31); j++) {
        const u = (j * 0.61803399) % 1,
          depth = (j + 0.5) / (axe ? 28 : 31);
        const a = yaw + arc * (2 * u - 1);
        const r = reach * (axe ? 0.25 + 0.68 * depth : 0.16 + 0.79 * depth);
        const growth = sat((life - depth * 0.19) * 10) * sat((1 - life) * 2.6);
        if (growth <= 0) continue;
        const [px, py, pz] = surface(r, a, -0.14);
        const size = growth * (0.63 + 0.4 * sin(17 * j + 3));
        shard(
          px,
          py,
          pz,
          (axe ? 0.18 : 0.32) * size,
          (axe ? 1.32 : 2.28) * size,
          a,
          size * 0.58,
          fade * 0.94,
        );
      }
    }
    for (let i = 0; i < 44; i++) {
      const u = (i * 0.61803399) % 1;
      const a = yaw + (u - 0.5) * (blade ? 3 : axe ? tau : 1.12);
      const h = life * (1 - life) * (3 + 5 * (sin(i * 1.41) + 1) * 0.5);
      const r = (blade ? 1.8 : 0.7) + reach * (0.22 + 0.36 * (1 + cos(i * 1.59))) * life;
      const [px, , pz] = ring(x, z, r, a, y);
      cross(px, y + (blade ? 0.45 : 0.09) + h, pz, (0.08 + 0.16 * u) * fade, fade);
    }
  }
  return (p, hit, age) => {
    next = 0;
    if (hit) eruption(hit, age);
    palette = ice;
    for (const e of p.combat.enemies) {
      if (!e.hp || !(e.frozen > 0)) continue;
      const alpha = sat(e.frozen * 4);
      for (let i = 0; i < 9; i++) {
        const a = (tau * i) / 9;
        shard(
          e.x + 0.51 * sin(a),
          e.y,
          e.z - 0.51 * cos(a),
          0.32,
          alpha * (1.16 + 0.37 * sin(i * 5)),
          a,
          0.28,
          0.79 * alpha,
        );
      }
    }
    mesh.visible = next > 0;
    if (!next) return;
    geo.setDrawRange(0, next);
    for (const attr of [pos, ink]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, next * attr.itemSize);
      attr.needsUpdate = true;
    }
  };
}
export function artEffects(scene, height) {
  let render;
  return (p) => {
    const hit = p.combat.ripple;
    if (!render && !hit) return;
    render ??= build(scene, height);
    render(p, hit, hit ? p.time - hit.time : 0);
  };
}
