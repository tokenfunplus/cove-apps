import * as T from './three.js';
import { pulse } from './hunts.js';

const { sin, cos, max, PI } = Math;
const tau = 2 * PI;
const colors = [0x8b1e43, 0xff5525, 0xffda72, 0xfff9cd, 0x46deff, 0xce82ff, 0xacfc53, 0x67ffe8].map(
  (v) => new T.Color(v),
);

// The preview and the moving edge use the same terrain projection. A fixed
// batch covers all five pools or both rings, including their airborne shards.
function pool(scene, height) {
  const geo = new T.BufferGeometry(),
    size = 8192;
  const pos = new T.BufferAttribute(new Float32Array(size * 3), 3).setUsage(T.DynamicDrawUsage);
  const rgb = new T.BufferAttribute(new Float32Array(size * 4), 4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', rgb);
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      side: T.DoubleSide,
      forceSinglePass: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -1,
    }),
  );
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let count = 0;
  function v(x, z, h = 0.12) {
    return [x, height(x, z) + h, z];
  }
  function point(q, i, opacity) {
    const c = colors[i];
    pos.setXYZ(count, ...q);
    rgb.setXYZW(count++, c.r, c.g, c.b, opacity);
  }
  function face(a, b, c, i, k, j = i) {
    point(a, i, k);
    point(b, i, k);
    point(c, j, k);
  }
  function band(n, fn, color, alpha, edge = color) {
    let [a, b] = fn(0);
    for (let i = 1; i <= n; i++) {
      const [c, d] = fn(i / n);
      face(a, c, b, color, alpha, edge);
      face(b, d, c, edge, alpha, color);
      a = c;
      b = d;
    }
  }
  function ring(x, z, r, width, col, alpha, h = 0.144, steps = 48) {
    band(
      steps,
      (u) => {
        const dx = cos(tau * u),
          dz = sin(tau * u);
        return [v(x + dx * (r - width), z + dz * (r - width), h), v(x + dx * r, z + dz * r, h)];
      },
      col,
      alpha,
      col === 0 ? 1 : 3,
    );
  }
  function fang(x, z, h, r, shade, tilt = 0) {
    const y = height(x, z) + 0.07;
    const top = [x + tilt, y + h, z];
    for (let i = 0; i < 4; i++) {
      const corner = (j) => [x + r * cos((j * PI) / 2), y, z + r * sin((j * PI) / 2)];
      face(corner(i), corner(i + 1), top, i % 2 ? shade : 3, 0.92, 3);
    }
  }
  function draw(mark, t, wind, time) {
    const hot = mark.late,
      flash = 0.5 + 0.45 * sin(time * 19),
      a = 0.32 + 0.09 * flash;
    const { x, z, wild } = mark;
    if (mark.lanes) {
      const frozen = wild === 'owl',
        color = frozen ? 4 : hot ? 1 : 2;
      for (const lane of mark.lanes) {
        const { length: l, dx, dz, width: w } = lane;
        const along = (d, s, h) => v(x + dx * d - dz * s, z + dz * d + dx * s, h);
        if (wind) {
          band(14, (u) => [along(l * u, -w, 0.1), along(l * u, w, 0.1)], 0, a);
          for (const s of [-1, 1])
            band(14, (u) => [along(l * u, s * (w - 0.14), 0.15), along(l * u, s * w, 0.15)], 1, 0.95, 2);
          for (let i = 0; i < 4; i++) {
            const d = (((i + t) % 4) * l) / 4;
            for (const s of [-1, 1])
              face(along(d, 0, 0.17), along(d - 0.64, s * w * 0.62, 0.17), along(d - 0.22, 0, 0.17), 3, 0.91);
          }
          band(14, (u) => [along(l * t * u, -w, 0.119), along(l * t * u, w, 0.119)], 1, 0.28);
        } else {
          const d = l * t;
          band(7, (u) => [along(d - 1.36 * u, -w, 0.18), along(d - 1.36 * u, w, 0.18)], color, 0.76, 3);
          for (let i = -2; i < 3; i++) {
            const h = sin(PI * t) * (frozen ? 1.55 : 0.86) * (0.96 - 0.21 * Math.abs(i));
            const [a, , b] = along(d, i * w * 0.4, 0.1);
            fang(a, b, h + 0.14, 0.212, color, dx * 0.26);
          }
        }
      }
    } else if (mark.pools) {
      for (const q of mark.pools) {
        const { x, z } = q,
          r = mark.radius;
        ring(x, z, r, r, 0, wind ? a : 0.54, 0.119, 28);
        ring(x, z, r, 0.119, wind ? 1 : 6, 0.95, 0.16, 32);
        ring(
          x,
          z,
          r * (wind ? 0.96 - 0.88 * t : 0.7 + 0.14 * sin(10 * time)),
          0.09,
          wind ? 2 : 6,
          0.93,
          0.152,
          32,
        );
        if (!wind)
          for (let j = 0; j < 10; j++) {
            const b = (j * tau) / 10;
            fang(
              x + cos(b) * r * 0.78,
              z + sin(b) * r * 0.78,
              0.18 + (1 - t) * (0.94 + 0.56 * cos(9 * t + j)),
              0.159,
              6,
              0.27 * cos(b),
            );
          }
      }
    } else {
      const color = hot ? 2 : 5;
      if (wind) {
        ring(x, z, mark.outer, 0.85, 0, 0.62);
        ring(x, z, mark.outer, 0.18, 2, 0.95, 0.18);
        ring(x, z, mark.outer * (1 - t), 0.124, color, 0.72, 0.15);
        for (let i = 0; i < 12; i++) {
          const b = (i * PI) / 6;
          const on = (r, angle) => v(x + cos(angle) * r, z + sin(angle) * r, 0.165);
          for (let r = 2; r < mark.outer; r += 3)
            face(on(r, b), on(r + 0.85, b - 0.38 / r), on(r + 0.85, b + 0.38 / r), 2, 0.8);
        }
      } else
        for (const start of mark.pulses) {
          if (t < start || t > start + (hot ? 0.54 : 1)) continue;
          const r = pulse(mark, t, start);
          ring(x, z, r + 0.45, 0.9, color, 0.95, 0.17, 72);
          ring(x, z, r + 0.21, 0.23, 3, 0.95, 0.43, 72);
          for (let i = 0; i < 48; i++) {
            const b = (i * tau) / 48 + t;
            fang(x + cos(b) * r, z + sin(b) * r, 0.72 + 0.19 * cos(7 * b), 0.132, color);
          }
        }
    }
  }
  return (p) => {
    count = 0;
    const c = p.combat,
      den = c.cache;
    if (den?.boss) {
      if (c.active) {
        for (const e of c.enemies)
          if (e.pattern?.wild) draw(e.pattern, e.progress, e.state === 'cast', p.time);
      } else if (p.defeated.includes(den.id) && Math.hypot(den.x - p.x, den.z - p.z) < 37) {
        ring(den.x, den.z, 1.48, 0.05, 2, 0.88);
        ring(den.x, den.z, 1.27, 0.047, 7, 0.88);
        for (let i = 0; i < 8; i++) {
          const b = (i * PI) / 4;
          fang(den.x + cos(b) * 1.37, den.z + sin(b) * 1.37, 0.26 + 0.14 * cos(2 * p.time + i), 0.092, 2);
        }
      }
    }
    mesh.visible = count > 0;
    if (!count) return;
    geo.setDrawRange(0, count);
    for (const attr of [pos, rgb]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, count * attr.itemSize);
      attr.needsUpdate = true;
    }
  };
}

export function huntSigns(scene, height) {
  let render;
  return (p) => {
    if (!render && !p.combat.cache?.boss) return;
    render ??= pool(scene, height);
    render(p);
  };
}
