import { canopyView } from './canopy-view.js';
import { shoreGroves, shoreFlowers } from './coral-shore.js';
import {obstructs} from './trail-sites.js';
import * as T from './three.js';
import { randomStream } from './valley.js';
import { area, inLagoon, where, regions, peaks, stepEdge } from './frontier.js';
import { cel } from './cel.js';
const { sin, cos, hypot, PI, abs, max, min } = Math;
const tau = 2 * PI;

function pigment(grain) {
  const m = new T.MeshLambertMaterial({ flatShading: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.lichen = grain;
    s.vertexShader =
      'varying vec3 surface;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     surface=(instanceMatrix*vec4(position,1.)).xyz;
   `,
      );
    s.fragmentShader =
      'varying vec3 surface; uniform sampler2D lichen;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
     #include <color_fragment>
     vec2 uv=surface.xy+surface.z*vec2(.611,.403);
     vec3 a=texture2D(lichen,uv*.033).rgb-.5;
     vec3 b=texture2D(lichen,uv*.141+a.rg*.017).rgb-.5;
     float vein=abs(fract(surface.y*.305+.72*a.r+.41*b.g)-.5);
     float fleck=step(.11,b.g+.47*a.g);
     diffuseColor.rgb*=.92+.57*a.b+.33*b.r+.17*fleck-.21*(1.-smoothstep(.005,.055,vein));
   `,
      );
  };
  return cel(m);
}

function scenery(i, scene, field, shared, objects) {
  const [, x, z, yaw, cx, cz] = regions[i];
  const group = new T.Group();
  group.position.set(x, 0, z);
  group.rotation.y = i === 0 ? -yaw : 0;
  scene.add(group);
  const random = randomStream(14372 + i * 33);
  const ran = (a, b) => a + (b - a) * random(),
    pick = (a) => a[Math.floor(random() * a.length)];
  const ground = (u, v) => field(...where(i, u, v));
  const rig = new T.Object3D(),
    buckets = new Map();
  const stone = pigment(shared.grain),
    full = new T.MeshBasicMaterial();
  const shapes = {
    blade: new T.ConeGeometry(0.57, 1, 3, 1, true),
    block: new T.BoxGeometry(1, 1, 1),
    column: new T.CylinderGeometry(0.47, 0.51, 1, 6),
    spike: new T.CylinderGeometry(0.06, 0.53, 1, 7),
    ball: new T.IcosahedronGeometry(0.56, 1),
    chip: new T.DodecahedronGeometry(0.55, 0),
    gem: new T.OctahedronGeometry(0.6),
    branch: new T.CylinderGeometry(0.34, 0.51, 1, 6),
    leaf: new T.SphereGeometry(0.5, 8, 5),
  };
  // Keep compound crowns and their trunk linked to one cuttable root.
  const sceneryOnly = Symbol('shore cover');
  let root;
  function startTree(u, v, h, birch) {
    root = where(i, u, v);
    objects.timber?.plant(...root, h, birch);
    if (hypot(u - cx, v - cz) > h * 0.048 + 4) objects.tree(...root, h * (birch ? 0.042 : 0.025));
  }
  function put(kind, u, y, v, w, h, d, color, tilt = 0, spin = 0, tip = 0, lit = false) {
    if (obstructs(i,u,v,Math.min(9,.46*Math.max(w,d)))) return;
    const k = kind + lit;
    if (!buckets.has(k)) buckets.set(k, { kind, lit, rows: [] });
    rig.position.set(u, y, v);
    rig.rotation.set(tip, spin, tilt, 'YXZ');
    rig.scale.set(w, h, d);
    rig.updateMatrix();
    buckets.get(k).rows.push([rig.matrix.clone(), new T.Color(color), root]);
  }
  function pole(ax, ay, az, bx, by, bz, r, color) {
    const dx = bx - ax,
      dy = by - ay,
      dz = bz - az;
    const l = hypot(dx, dy, dz);
    put(
      'branch',
      (ax + bx) * 0.5,
      (ay + by) * 0.5,
      (az + bz) * 0.5,
      r,
      l * 1.05,
      r,
      color,
      -Math.acos(dy / l),
      Math.atan2(-dz, dx),
    );
  }
  function solid(u, v, r, h) {
    if (!obstructs(i,u,v,r) && hypot(u - cx, v - cz) > r + 4) objects.rock(...where(i, u, v), r, h);
  }
  function pine(u, v, h) { if(obstructs(i,u,v,h*.21))return;
    const y = ground(u, v);
    if (hypot(u - cx, v - cz) < 4 && i === 3) return;
    startTree(u, v, h, false);
    put('branch', u, y + h * 0.35, v, h * 0.056, h * 0.78, h * 0.056, 0x52382c);
    const c = pick([0x10484c, 0x20604d, 0x225757, 0x1b5458, 0x295248]);
    for (let j = 0; j < 4; j++) {
      const s = h * (0.386 - 0.069 * j);
      put(
        'spike',
        u,
        y + h * (0.385 + 0.166 * j),
        v,
        s,
        h * (0.41 - 0.016 * j),
        s,
        c,
        0.034 * sin(j),
        j * 0.57,
      );
      if (hypot(u - cx, v - cz) < 74)
        for (let k = 0; k < 7; k++) {
          const a = k * 0.898 + j * 0.71;
          put(
            'chip',
            u + s * 0.291 * sin(a),
            y + h * (0.277 + 0.167 * j) + 0.12 * sin(k),
            v + s * 0.291 * cos(a),
            s * 0.626,
            s * 0.281,
            s * 0.462,
            k % 3 ? c : 0x3b795f,
            0.31,
            a,
          );
        }
    }
    root = undefined;
  }
  function trees(count, limit, cliff) {
    for (let k = 0; k < count; k++) {
      const u = ran(-215, 215),
        v = ran(-234, 210),
        y = ground(u, v);
      if (y < limit || abs(ground(u + 2, v) - y) > cliff || hypot(u - cx, v - cz) < 19) continue;
      pine(u, v, ran(3.2, 13.8));
    }
  }
  function bloom(u, v, h) { if(obstructs(i,u,v,h*.21))return;
    const y = ground(u, v),
      bark = 0x643b42;
    startTree(u, v, h, true);
    const drift = h * ran(-0.11, 0.11);
    pole(u, y - 0.4, v, u + drift, y + 0.53 * h, v, h * 0.112, bark);
    for (let j = 0; j < 9; j++) {
      const a = (tau * j) / 9,
        rad = ran(0.26, 0.45) * h,
        ux = u + drift + rad * cos(a),
        vz = v + rad * sin(a),
        top = y + ran(0.52, 0.79) * h;
      pole(u + drift, y + 0.38 * h, v, ux, top, vz, h * 0.046, bark);
      const colors = [0xab486b, 0xed6791, 0xff9daa, 0xffbfc7, 0xffd3c7];
      for (let k = 0; k < 9; k++) {
        const r = h * ran(0.18, 0.45);
        const px = ux + ran(-0.17, 0.17) * h,
          pz = vz + ran(-0.166, 0.166) * h;
        put(
          'ball',
          px,
          top + 0.022 * k * h,
          pz,
          r,
          r * 0.67,
          r,
          colors[Math.floor(k * 0.5)],
          ran(-0.23, 0.23),
          a,
        );
        if (k > 2)
          for (let t = 0; t < 18; t++) {
            const swing = ran(0, tau),
              zeta = ran(-0.28, 1),
              m = Math.sqrt(1 - zeta * zeta) * r * 0.52;
            put(
              'chip',
              px + m * cos(swing),
              top + 0.022 * k * h + zeta * r * 0.354,
              pz + m * sin(swing),
              0.046 * h,
              0.037 * h,
              0.054 * h,
              pick([0xffd0ce, 0xff9fb9, 0xffeee5, 0xe85b8a]),
              swing,
              a,
              0,
              t % 6 === 0,
            );
          }
      }
    }
    root = undefined;
  }
  function scatter(u, v, size, colors, count) {
    for (let k = 0; k < count; k++) {
      const t = ran(0, tau),
        r = size * Math.sqrt(random()),
        a = u + r * cos(t),
        b = v + r * sin(t),
        y = ground(a, b);
      const s = ran(0.18, 0.48);
      if (y < 96.98 && i === 1) continue;
      if (i === 0 && abs(a - 18 * sin(b * 0.017) - 11 * cos(b * 0.043) + 5 * sin(b * 0.09)) < 5.6) continue;
      put('spike', a, y + s * 0.41, b, 0.067, s, 0.068, 0x5e9c40, 0.18, t);
      put('chip', a, y + s * 0.86, b, s * 0.32, s * 0.24, s * 0.37, pick(colors), 0.36, t, 0, true);
    }
  }
  function arch(u, v, y, span, high, thick, palette, tilt, cap) {
    for (let j = 0; j < 46; j++) {
      const t = ((j + 0.5) * PI) / 46;
      const px = u + span * cos(t),
        py = y + high * sin(t) + tilt * cos(t);
      const a = Math.atan2(high * cos(t) - tilt * sin(t), -span * sin(t));
      put(
        'chip',
        px,
        py,
        v + sin(t * 7) * 2,
        thick * ran(0.94, 1.36),
        thick * ran(0.89, 1.22),
        thick * 1.25,
        pick(palette),
        a,
        ran(-0.14, 0.14),
      );
      if (cap && j > 6 && j < 40) {
        put(
          'ball',
          px,
          py + thick * 0.44,
          v,
          thick * 0.83,
          thick * ran(0.17, 0.27),
          thick,
          pick([0x5b8337, 0x86a83d, 0x4d843d]),
          a,
        );
        for (let k = 0; k < 6; k++) {
          const d = ran(0.13, 1.29) * thick;
          put(
            'branch',
            px + ran(-3, 3),
            py + thick * 0.29 - d * 0.5,
            v + thick * 0.51,
            d * 0.032,
            d,
            d * 0.034,
            pick([0x456c37, 0x699943]),
            0.057 * sin(k),
            0,
          );
        }
      }
    }
    for (const s of [-1, 1]) solid(u + s * span, v, thick * 0.42, high * 0.92);
  }
  const falls = [];
  if (i === 0) {
    const blocks = [0x695c53, 0x826550, 0x96745b, 0x615668, 0xbe936e, 0x92806e];
    arch(7, 63, 73, 57, 79, 18, blocks, 6, true);
    arch(-9, -65, 86, 73, 128, 29, blocks, -21, true);
    for (let n = 0; n < 265; n++) {
      const v = ran(-200, 187),
        u = 18 * sin(v * 0.017) + 11 * cos(v * 0.043) + pick([-1, 1]) * ran(29, 45),
        h = ran(2, 21);
      put('chip', u, ground(u, v) - 1, v, h * 0.74, h, h * 0.69, pick(blocks), ran(-0.35, 0.35), ran(0, 6));
      solid(u, v, h * 0.24, h * 0.4);
    }
    trees(1333, 89, 2.6);
    scatter(-4, 160, 21, [0xfff3c3, 0xf5ac2d, 0xde868a], 950);
  } else if (i === 1) {
    trees(780, 102, 1.8);
    for (const [u, v, h] of [
      [-47, 103, 11],
      [-24, 101, 7.2],
      [25, -24, 15],
      [12, -15, 9],
      [37, -23, 10],
      [-89, 87, 11],
      [65, 89, 10],
      [-30, -126, 17],
    ])
      bloom(u, v, h);
    scatter(-35, 107, 22, [0xffefa6, 0xfbb7cd, 0xfff7dd, 0xb598ff], 3400);
  } else if (i === 2) {
    for (let j = 0; j < 113; j++) {
      const a = (j - 56) * 0.037,
        span = 82 + 7 * sin(a * 7);
      const height = 57 + 23 * cos(a * 4) + 13 * sin(a * 9) + ran(-3, 8);
      for (let b = 0; b < 3; b++) {
        const x = sin(a) * (span + 3 * b),
          z = -cos(a) * (span + 3 * b),
          h = max(9, height + b * 13);
        put(
          'column',
          x,
          73 + h * 0.5,
          z,
          4.65,
          h,
          4.67,
          pick([0x302c40, 0x4d445d, 0x4c4a60, 0x544f5f, 0x67606c]),
          0,
          0.45,
        );
        put('column', x, 73 + h, z, 4.65, 0.98, 4.67, 0x709536, 0, 0.45);
        if (!b) solid(x, z, 1.66, h);
      }
    }
    for (const index of [-28, -2, 24]) {
      const a = index * 0.037,
        r = 75 + 7 * sin(7 * a),
        h = 49 + 23 * cos(a * 4) + 13 * sin(9 * a);
      falls.push([sin(a) * r, -cos(a) * r, 80.7, h, 10 + random() * 7, a]);
    }
    trees(490, 133, 2);
  } else if (i === 3) {
    for (const [x, z, r] of peaks) {
      for (let k = 0; k < 42; k++) {
        const a = ran(0, 6.28),
          l = r * ran(0.09, 0.6);
        const u = x + sin(a) * l,
          v = z + cos(a) * l;
        if (hypot(u - cx, v - cz) < 17) continue;
        pine(u, v, ran(4.5, 16.7));
      }
    }
    trees(649, 55, 2.3);
  } else if (i === 4) {
    for (let k = 0; k < 342; k++) {
      const a = ran(0, tau),
        r = ran(31, 133),
        u = sin(a) * r,
        v = cos(a) * r;
      if ((abs(u) < 30 && v > -44) || hypot(u - cx, v - cz) < 24) continue;
      const h = ran(7, 63) * (0.87 - v * 0.004),
        w = ran(3, 15),
        y = ground(u, v) - 2;
      const lean = ran(-0.61, 0.63);
      put(
        'spike',
        u,
        y + h * 0.45,
        v,
        w,
        h,
        w * 0.75,
        pick([0x53b6de, 0x308fc5, 0x91dcff, 0x83caef, 0xd7f7ff]),
        lean,
        a,
      );
      put('spike', u + 0.77, y + h * 0.45, v - 0.67, w * 0.6, h * 0.94, w * 0.71, 0xb8faff, lean, a);
      solid(u, v, w * 0.21, h * 0.75);
    }
    for (let k = 0; k < 420; k++) {
      const u = ran(-33, 39),
        v = ran(62, 115),
        y = ground(u, v);
      if (hypot(u - cx, v - cz) < 4) continue;
      put(
        'chip',
        u,
        y,
        v,
        ran(0.16, 1.8),
        ran(0.27, 0.84),
        ran(0.23, 1.31),
        pick([0x89c8ed, 0xecfaff, 0xaacaff]),
        0.19,
        v,
      );
    }
  } else if (i === 5) {
    const rock = [0xb4552e, 0x92393a, 0x512e37, 0x7d413c, 0xc66737];
    // A crescent of rock worn away from below, its horns almost touching.
    for (let j = -29; j <= 29; j++) {
      const a = j * 0.082,
        b = 9.6 + 6 * cos(a * 1.09) + 2.6 * sin(a * 3.33);
      const u = -39 * cos(a) + 16 * sin(a),
        v = 38 * sin(a) + 19 * cos(a);
      put('chip', u, 115 + v, -21, b * 1.32, b, b * 1.57, pick(rock), 0.36 - a, 0.08 * sin(a));
      if (v < -26) solid(u, -21, b * 0.37, 31);
    }
    for (let k = 0; k < 64; k++) {
      const u = ran(-179, 172),
        v = ran(-186, 159);
      if (abs(u) < 44 && v > -62) continue;
      const r = ran(2, 17),
        y = ground(u, v);
      for (let t = 0; t < 4; t++)
        put(
          'chip',
          u,
          y + t * r * 0.51,
          v,
          r * (2.25 - 0.38 * t),
          r * 0.93,
          r * 1.62,
          pick(rock),
          0.05,
          0.15 * t,
        );
      solid(u, v, r * 0.5, r * 1.9);
    }
    for (let k = 0; k < 440; k++) {
      const u = cx + ran(-34, 35),
        v = cz + ran(-37, 20),
        y = ground(u, v);
      for (let q = 0; q < 4; q++)
        put('spike', u, y + 0.27, v, 0.11, ran(0.21, 1.1), 0.1, 0xd8a148, ran(-0.83, 0.83), q * 1.6);
    }
  } else if (i === 6) {
    for (let k = 0; k < 554; k++) {
      const u = ran(-146, 146),
        v = ran(-171, 147),
        r = stepEdge(u, v);
      if ((r % 27 < 21 || r % 27 > 25) && abs(u) < 103) continue;
      const y = ground(u, v);
      put(
        'ball',
        u,
        y - 0.67,
        v,
        ran(2, 7),
        2.3,
        ran(1, 4),
        pick([0xffecb1, 0xf8eecb, 0xf8f8e3, 0xf4e1be]),
        ran(-0.3, 0.3),
        ran(0, 6),
      );
      if (abs(u) > 98) pine(u, v, ran(5, 15));
    }
    for (const [u, v] of [
      [-85, 36],
      [97, 44],
      [61, -95],
      [-56, -112],
      [-67, 84],
    ])
      bloom(u, v, 9.4);
  } else if (i === 7) {
    for (let k = 0; k < 156; k++) {
      const a = ran(0, tau),
        r = ran(83, 133),
        u = sin(a) * r,
        v = cos(a) * r;
      if (abs(u) < 32 && v > 0) continue;
      const h = ran(8, 72),
        w = ran(3.5, 11),
        y = ground(u, v),
        lean = ran(-0.63, 0.63);
      put(
        'gem',
        u,
        y + h * 0.23,
        v,
        w,
        h,
        w,
        pick([0x493366, 0x513889, 0x314398, 0x7e63b7, 0x46bebd]),
        lean,
        a,
      );
      put('gem', u + 0.34, y + h * 0.28, v + 0.36, w * 0.68, h * 0.95, w * 0.57, 0x51efff, lean, a, 0, true);
      solid(u, v, w * 0.26, h * 0.6);
    }
  } else if (i === 8) {
    const colors = [0x5f4c54, 0x57465d, 0x906354, 0xb49178];
    for (let j = 0; j < 237; j++) {
      const a = ran(0, tau),
        r = ran(78, 114),
        u = sin(a) * r,
        v = cos(a) * r,
        y = ground(u, v);
      if (y < 1 || hypot(u - cx, v - cz) < 10) continue;
      put('chip', u, y - 0.66, v, ran(3, 10), ran(2, 6), ran(2, 7), pick(colors), 0.17, a);
      if (j % 3 === 1) pine(u, v, ran(6, 15));
    }
    arch(34, -56, 3, 27, 35, 11, colors, -3, true);
    for (const [u, v, h] of [
      [-37, 84, 13],
      [7, 91, 9],
      [-68, 57, 11],
      [47, -80, 16],
      [-87, -33, 17],
    ])
      bloom(u, v, h);
    scatter(cx, cz, 19, [0xffbc89, 0xff5d72, 0xfffcca], 1350);
  } else {
    function coral(u, v, size, color) {
      const y = ground(u, v),
        a = ran(-0.91, 0.91);
      function fork(x, y, h, t, depth) {
        const end = x + sin(t) * h,
          up = y + cos(t) * h;
        pole(u + x * cos(a), y, v + x * sin(a), u + end * cos(a), up, v + end * sin(a), h * 0.32, color);
        if (!depth) {
          put(
            'ball',
            u + end * cos(a),
            up,
            v + end * sin(a),
            h * 0.45,
            h * 0.55,
            h * 0.45,
            0xffd3ad,
            0,
            0,
            0,
            true,
          );
          return;
        }
        fork(end, up, h * ran(0.56, 0.86), t * 0.77 - 0.58, depth - 1);
        fork(end, up, h * ran(0.61, 0.85), t * 0.71 + 0.71, depth - 1);
      }
      fork(0, y - 0.16, size * 0.39, 0.023, 3);
    }
    for (let k = 0; k < 180; k++) {
      const a = ran(0, tau),
        r = ran(7, 75),
        u = sin(a) * r,
        v = cos(a) * r;
      if (hypot(u - cx, v - cz) < 7 || ground(u, v) > -3) continue;
      coral(u, v, ran(1.5, 7), pick([0xff3f66, 0xffab5a, 0xec4063, 0xe784ff, 0xff7d6c]));
    }
    for (let k = 0; k < 1073; k++) {
      const u = ran(-43, 43),
        v = ran(-44, 62),
        y = ground(u, v);
      if (hypot(u - cx, v - cz) < 3) continue;
      const t = ran(0, tau);
      if (k % 5 === 1) {
        const h = ran(0.51, 1.61);
        for (let j = 0; j < 5; j++)
          put(
            'ball',
            u + 0.22 * sin(j),
            y + 0.2 + j * h * 0.21,
            v + 0.19 * cos(j),
            h * (1.22 - j * 0.16),
            h * 0.28,
            h,
            pick([0x78d9fc, 0xecd98e, 0xdb7ca3, 0xcf804a]),
            0.1,
            t,
          );
      } else
        for (let j = 0; j < 4; j++)
          put(
            'spike',
            u,
            y + 0.39,
            v,
            0.117,
            ran(0.71, 1.84),
            0.113,
            pick([0x338f76, 0x4fbe92, 0x5ccc65]),
            ran(-0.52, 0.53),
            t + j,
          );
    }
    arch(-1, 6, -16, 10, 11, 3.6, [0x305564, 0x44818a, 0x536e8e], 1.72, false);
  }
  // Keep a winding strip of short grass between the taller banks. Only the
  // tips move, so tufts stay rooted on steep ground and around boulders.
  function meadow(u, v, w, d, count, flowers) {
    for (let k = 0; k < count; k++) {
      const a = u + ran(-w, w),
        b = v + ran(-d, d);
      const margin = abs(a - u + 1.1 * sin((b - v) * 0.52));
      if (margin < 1.25 || (margin < 2.4 && random() > 0.17)) continue;
      const y = ground(a, b);
      if (
        (i === 8 && y < 1) ||
        (i === 2 && y < 81.2) ||
        (i === 3 && y < 216) ||
        (i === 0 && abs(a - 18 * sin(0.017 * b) - 11 * cos(0.043 * b) + 5 * sin(0.09 * b)) < 7)
      )
        continue;
      const h = ran(0.15, 0.57) * (0.84 + 0.32 * sin(1.2 * a + 0.77 * b));
      const hue = pick([0x548c3d, 0x73aa3b, 0x95ae3c, 0xb5c643, 0x749f26]);
      for (let j = 0; j < 4; j++) {
        const lean = j * 1.55 + ran(-0.37, 0.35),
          l = h * ran(0.76, 1.18);
        put(
          'blade',
          a + 0.08 * cos(lean),
          y + l * 0.31,
          b - 0.08 * sin(lean),
          0.063,
          l,
          0.053,
          hue,
          -ran(0.12, 0.74),
          lean,
        );
      }
      if (random() > 0.132) continue;
      const tall = ran(0.43, 0.96);
      put('blade', a, y + 0.425 * tall, b, 0.054, tall, 0.048, 0x446833);
      const petals = pick(flowers);
      for (let j = 0; j < 5; j++) {
        const t = j * 2.58,
          r = 0.071 - j * 0.008;
        put(
          'gem',
          a + cos(t) * r,
          y + tall * (0.55 + j * 0.076),
          b + sin(t) * r,
          0.119,
          0.15,
          0.111,
          petals,
          -0.56,
          t,
          0,
          true,
        );
      }
    }
  }
  function cairn(u, v, h) {
    const y = ground(u, v);
    for (let j = 0; j < 5; j++) {
      const w = h * (0.79 - j * 0.118);
      put(
        'chip',
        u + 0.039 * h * sin(j + v),
        y + h * (0.05 + 0.25 * j - 0.019 * j * j),
        v,
        w,
        h * (0.35 - 0.037 * j),
        w * 0.84,
        pick([0x576064, 0x837872, 0x495260, 0x98968a]),
        ran(-0.08, 0.08),
        j * 1.55,
      );
    }
    solid(u, v, h * 0.27, h * 0.78);
  }
  if (i === 0) {
    meadow(6, 180, 14, 9, 2350, [0xffcc36, 0xffecab, 0xff7e49]);
    for (const [u, v, h] of [
      [-19, 154, 11],
      [-16, 159, 8],
      [24, 168, 10],
      [29, 170, 14],
      [19, 177, 6],
      [22, 144, 12],
      [-9, 126, 11],
      [-8, 127, 8],
    ])
      pine(u, v, h);
    for (let j = 0; j < 62; j++) {
      const v = ran(65, 191),
        u = 18 * sin(v * 0.017) + 11 * cos(v * 0.043) - 5 * sin(v * 0.09) + pick([1, -1]) * ran(4, 7),
        s = ran(0.27, 2.14);
      put(
        'chip',
        u,
        ground(u, v) - s * 0.087,
        v,
        s * 0.85,
        s * 0.77,
        s * 1.26,
        pick([0x79605a, 0x728583, 0x8a6b56]),
        0.055,
        v,
      );
    }
    cairn(11.8, 181, 1.53);
  }
  if (i === 2) {
    meadow(8, 114, 16, 9, 2380, [0xeee8ff, 0xc5a0ff, 0x9198ff, 0xffb5ef]);
    for (const [u, v, h] of [
      [-5, 108, 11],
      [-9, 106, 9],
      [19, 109, 9],
      [24, 106, 16],
      [-24, 99, 7],
      [-32, 98, 16],
      [31, 103, 13],
    ])
      pine(u, v, h);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 80; j++) {
        const a = side * ran(0.063, 0.83),
          r = ran(68, 99),
          u = sin(a) * r + 8,
          v = cos(a) * r * 1.15,
          h = ran(0.41, 4.45) * (0.54 + abs(a)),
          y = ground(u, v);
        put(
          'column',
          u,
          y + h * 0.22,
          v,
          h * 1.62,
          h,
          h * 1.61,
          pick([0x433f48, 0x475064, 0x353846]),
          0.05,
          0.45,
        );
        if (random() < 0.73) put('column', u, y + h * 0.72, v, h * 1.6, 0.15, h * 1.59, 0x809c3c, 0.05, 0.45);
        if (h > 1.1) solid(u, v, h * 0.59, h * 0.71);
      }
    }
  }
  if (i === 3) {
    meadow(0, 118, 12, 7, 2220, [0xfffbce, 0xfdb43a, 0xff6848, 0xffc886]);
    for (const [u, v, h] of [
      [-9, 114, 10],
      [-5, 115, 6.3],
      [11, 114, 8],
      [14, 114, 9],
      [-15, 117, 12],
    ])
      pine(u, v, h);
    // A little bronze trail bell stands on the high ledge.
    const a = 5.8,
      b = 114.9,
      y = ground(a, b);
    cairn(-3.4, 114.4, 1.68);
    cairn(-4.55, 115.3, 0.98);
    for (const s of [-1, 1]) {
      const x = a + s * 1.17,
        base = ground(x, b);
      put('branch', x, (base + y + 3.42) * 0.5, b, 0.26, 3.62 + y - base, 0.26, 0x73412c);
      put('column', x, base + 0.15, b, 0.63, 0.65, 0.62, 0x57535a);
      for (const l of [0.72, 0.81, 2.81, 2.9, 3.19]) put('column', x, y + l, b, 0.27, 0.065, 0.27, 0xd19547);
      pole(x, y + 2.27, b, a + s * 0.38, y + 3.08, b, 0.154, 0x553425);
      solid(x, b, 0.19, 3.36);
    }
    pole(a - 1.69, y + 3.06, b, a + 1.69, y + 3.06, b, 0.279, 0x5c3625);
    put('branch', a, y + 2.7, b, 0.084, 0.68, 0.084, 0x562d1c);
    put('ball', a, y + 2.3, b, 0.73, 0.64, 0.74, 0xd09a52);
    put('branch', a, y + 2.08, b, 1.1, 0.59, 1.1, 0x498077);
    for (const l of [1.79, 1.87, 2.33])
      put('column', a, y + l, b, l > 2 ? 0.78 : 1.21, 0.066, l > 2 ? 0.78 : 1.21, 0xf4b853);
    put('ball', a, y + 1.71, b, 0.26, 0.28, 0.26, 0x594028);
    put('branch', a, y + 1.36, b, 0.042, 0.75, 0.042, 0xe47c28);
    put('spike', a, y + 1, b, 0.175, 0.43, 0.175, 0xe84021);
  }
  if (i === 6) {
    bloom(-8.6, -75, 7.6);
    bloom(16, -77, 9.6);
    for (let k = 0; k < 298; k++) {
      const a = ran(-11, 21),
        b = ran(-92, -72),
        y = ground(a, b),
        s = ran(0.24, 1.35);
      if (y < 137 || abs(a - 4) < 3.3) continue;
      put(
        'chip',
        a,
        y - 0.07,
        b,
        s,
        0.52 * s,
        0.91 * s,
        pick([0xc18f73, 0xebcca1, 0xe8c6b6, 0xb7847d]),
        0.2,
        b,
      );
      if (k % 5 === 0) put('gem', a, y + s * 0.47, b, 0.41, s * 0.91, 0.4, 0x79e0d1, ran(-0.32, 0.54), a);
    }
  }
  if (i === 5) {
    // The ribs of a beached animal are slowly being uncovered by the dunes.
    for (let k = 0; k < 11; k++) {
      const x = 12 + k * 1.58,
        v = 55 + 4 * sin(0.21 * k),
        y = ground(x, v);
      const h = 3 + 3 * sin(k * 0.31),
        t = 0.33 + 0.04 * k;
      put('chip', x, y + 0.16, v, 2.1, 1.75, 2, 0xf7d59e, -0.23, 0.5);
      for (const side of [-1, 1]) {
        let px = x,
          py = y,
          pz = v;
        for (let j = 1; j <= 8; j++) {
          const a = j * 0.32,
            u = x + side * h * 0.56 * sin(a) * sin(t) - 0.15 * j,
            b = v + side * h * 0.56 * sin(a) * cos(t),
            top = y + h * (0.5 - 0.5 * cos(a)),
            size = h * (0.164 - 0.016 * j);
          pole(px, py, pz, u, top, b, size, j < 5 ? 0xe5c08d : 0xffebbf);
          px = u;
          py = top;
          pz = b;
        }
      }
    }
    for (let k = 0; k < 182; k++) {
      const u = ran(-24, 22),
        v = ran(51, 79),
        y = ground(u, v);
      if (abs(u) < 2.15) continue;
      const scale = ran(0.6, 1.34);
      for (let j = 0; j < 9; j++) {
        const t = ran(0, tau),
          s = scale * ran(0.31, 1.08),
          r = 0.27 * s;
        put(
          'blade',
          u + r * cos(t),
          y + 0.27 * s,
          v - r * sin(t),
          0.069,
          s,
          0.061,
          pick([0xeaac37, 0xf8c665, 0xbc6d27]),
          -0.67,
          t,
        );
      }
      if (k % 2 === 0)
        put('chip', u + 0.83, y - 0.22, v, scale * 1.2, scale, scale * 0.71, 0xa54c30, 0.21, u);
    }
  }
  if (i === 8) {
    meadow(-23, 91, 15, 9, 1930, [0xff8784, 0xffb798, 0xfff7dd]);
    bloom(-9, 85, 7.9);
    for (let j = 0; j < 186; j++) {
      const t = ran(0, tau),
        r = ran(64, 91),
        u = sin(t) * r,
        v = cos(t) * r,
        y = ground(u, v);
      if (y < 0 || y > 2.34) continue;
      for (let k = 0; k < 5; k++)
        put(
          'leaf',
          u + 0.32 * sin(k * 1.257),
          y + 0.05,
          v + 0.32 * cos(k * 1.257),
          0.27,
          0.13,
          0.64,
          0xea673b,
          0,
          k * 1.257,
        );
    }
  }
  if (i === 9) {
    // Pleated shells and fans of soft coral flank the sandy passage.
    for (let j = 0; j < 68; j++) {
      const u = j < 2 ? (j ? -4.6 : 5.2) : ran(-44, 44),
        v = j < 2 ? (j ? 34 : 32) : ran(-40, 45),
        y = ground(u, v);
      if (abs(u) < 2.7 || y > -2) continue;
      const r = ran(0.77, 1.76),
        spin = ran(-0.52, 0.52);
      put('chip', u, y - 0.12, v, 2.36 * r, 0.95 * r, 1.66 * r, 0x625070, 0, spin);
      if (j % 4 === 0) {
        for (const side of [-1, 1])
          for (let k = -6; k <= 6; k++) {
            const a = 0.156 * k,
              h = r * (1 - 0.008 * k * k);
            put(
              'leaf',
              u + 0.53 * h * sin(a),
              y + 0.5 * r + side * 0.183 * h,
              v - 0.44 * h * cos(a),
              r * 0.214,
              r * 0.23,
              1.49 * h,
              k % 2 ? 0x9870cd : 0xebb2ef,
              0,
              -a,
              side * 0.32,
            );
          }
        put('ball', u, y + 0.53 * r, v - 0.47 * r, 0.45 * r, 0.45 * r, 0.45 * r, 0xfff5d8, 0, 0, 0, true);
      } else {
        const color = pick([0xe24366, 0xf8a729, 0xa752fb, 0x5ae5d8]);
        for (let k = -9; k <= 9; k++) {
          const a = 0.141 * k,
            h = r * ran(1.1, 1.64);
          const x = h * sin(a) * cos(spin),
            z = -h * sin(a) * sin(spin),
            dy = h * cos(a);
          put(
            'leaf',
            u + x * 0.49,
            y + r * 0.24 + dy * 0.49,
            v + z * 0.49,
            r * 0.28,
            h,
            0.23 * r,
            color,
            -a,
            spin,
          );
          put(
            'ball',
            u + x,
            y + r * 0.24 + dy,
            v + z,
            0.153 * r,
            0.16 * r,
            0.16 * r,
            0xffb6ab,
            0,
            0,
            0,
            true,
          );
        }
      }
    }
  }

  if (i === 9) {
    // The reef and shell fans above occupy only the submerged basin. Dress
    // the raised rim last so its details never change the reef's seed.
    const coast = { ground, put, pole, ran, pick };
    root = sceneryOnly;
    shoreGroves(coast);
    root = undefined;
    shoreFlowers(coast);
  }

  const leaves = new T.MeshLambertMaterial({ side: T.DoubleSide });
  leaves.onBeforeCompile = (s) => {
    s.uniforms.windTime = shared.clock;
    s.vertexShader =
      'uniform float windTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        [
          '#include <begin_vertex>',
          'vec3 root=instanceMatrix[3].xyz;',
          'float wave=sin(windTime*1.31+dot(root.xz,vec2(.82,.334)))+.48*sin(windTime*2.73-.23*root.z);',
          'transformed.x+=.98*wave*(.5+position.y);',
        ].join('\n'),
      );
  };
  let crowns, petals;
  for (const { kind, lit, rows } of buckets.values()) {
    let shape = shapes[kind];
    let paint = kind === 'blade' ? leaves : lit ? full : stone;
    let parts;
    if (rows.some((row) => row[2])) {
      // The lit and shaded batches can share a primitive but have different
      // instance order. Only copy the small primitive for a tagged batch.
      shape = shape.clone();
      parts = new T.InstancedBufferAttribute(new Uint8Array(rows.length), 1);
      shape.setAttribute('treePart', parts);
      paint = lit
        ? (petals ??= canopyView(new T.MeshBasicMaterial(), shared))
        : (crowns ??= canopyView(pigment(shared.grain), shared));
    }
    const mesh = new T.InstancedMesh(shape, paint, rows.length);
    rows.forEach(([matrix, color, tree], k) => {
      mesh.setMatrixAt(k, matrix);
      mesh.setColorAt(k, color);
      if (tree) {
        parts.setX(k, 1);
        if (tree !== sceneryOnly) shared.woods?.bind(mesh, k, ...tree);
      }
    });
    mesh.layers.enable(1);
    mesh.receiveShadow = mesh.castShadow = !lit && kind !== 'blade';
    group.add(mesh);
  }
  return { group, falls };
}

export function outerScenery(scene, height, objects, shared) {
  const drawn = new Map();
  function preload(i) {
    if (i < 0 || drawn.has(i)) return;
    const item = scenery(i, scene, height, shared, objects);
    item.animate = animateScene(i, item, shared);
    item.group.visible = false;
    drawn.set(i, item);
  }
  objects.timber?.remote((x, z) => preload(area(x, z)));
  return (p, camera, t) => {
    if (camera.position.y < 0.21 && hypot(camera.position.x + 2380, camera.position.z + 193) < 122) {
      scene.fog.color.setHex(0x1d8b9d);
      scene.fog.density = 0.0305;
    }
    for (let i = 0; i < regions.length; i++) {
      const [, x, z] = regions[i],
        dist = hypot(x - p.x, z - p.z);
      if (dist < 562) preload(i);
      const item = drawn.get(i);
      if (!item) continue;
      item.group.visible = dist < 619;
      if (item.group.visible) item.animate(t, camera, p);
    }
  };
}

// Sheets narrow as they fall. The individual streaks follow the same clock
// as the ripples at their foot and clip against the actual stone columns.
function cascade(parent, shared, [x, z, y, h, w, yaw]) {
  const veil = new T.Mesh(
    new T.PlaneGeometry(w, h, 16, 34),
    new T.ShaderMaterial({
      uniforms: { clock: shared.clock, grain: shared.grain },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: `
   varying vec2 p;
   void main(){
     p=uv;
     vec3 q=position;
     q.z+=uv.y*uv.y*(-6.)+1.7*(1.-uv.y);
     q.x*=.85+.27*uv.y+.11*pow(1.-uv.y,5.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
   }`,
      fragmentShader: `
   varying vec2 p;
   uniform float clock;
   uniform sampler2D grain;
   void main(){
     float age=sqrt(1.-p.y);
     float layer=texture2D(grain,vec2(p.x*.35,p.y*.015)).r;
     float band=texture2D(grain,vec2(p.x*.36,(clock*.68-age)*.13)).b;
     float spray=texture2D(grain,vec2(p.x*.046,p.y*.18-clock*.023)).g;
     float alpha=smoothstep(.03,.2,layer*.49+band*.35+.129-abs(p.x-.5));
     vec3 c=mix(vec3(.33,.707,.82),vec3(.97,1.,.94),smoothstep(.31,.69,band+.39*spray-.073));
     gl_FragColor=vec4(c,alpha*(.42+.48*band+.26*spray)*smoothstep(0.,.039,p.y));
   }`,
    }),
  );
  veil.position.set(x, y + h * 0.5, z);
  veil.rotation.y = -yaw;
  veil.layers.enable(1);
  parent.add(veil);
}
function flurry(group, shared, i, x, y, z, width, h, count, size, color) {
  const g = new T.BufferGeometry(),
    p = [],
    seed = [];
  const rand = randomStream(892 + i);
  for (let k = 0; k < count; k++) {
    p.push((rand() - 0.5) * width, rand() * h, (rand() - 0.5) * width);
    seed.push(rand());
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('seed', new T.Float32BufferAttribute(seed, 1));
  const m = new T.ShaderMaterial({
    uniforms: {
      clock: shared.clock,
      shade: { value: new T.Color(color) },
      size: { value: size },
      span: { value: h },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
   uniform float clock,size,span;
   attribute float seed;
   varying float trans;
   void main(){
     float a=seed*6.283+clock*(.4+seed*.3);
     vec3 q=position;
     float f=fract(q.y/span+clock*(.05+.043*seed)*${[1, 4].includes(i) ? '-1.' : '1.'});
     q.y=f*span;
     q.x+=.92*sin(a+q.z)+.76*sin(a*2.+seed);
     q.z+=cos(a*.74+q.x)*1.14;
     vec4 mv=modelViewMatrix*vec4(q,1.);
     trans=sin(3.14159*f)*(.59+seed*.4);
     gl_PointSize=clamp(size*(.37+seed*.65)*527./max(2.,-mv.z),1.,96.);
     gl_Position=projectionMatrix*mv;
   }`,
    fragmentShader: `
   uniform vec3 shade;
   varying float trans;
   void main(){
     vec2 st=gl_PointCoord-.5;
     float d=length(st);
     if(d>.5)discard;
     float edge=${i === 2 || i === 3 ? '(1.-smoothstep(.01,.50,d))*.31' : i === 9 ? 'smoothstep(.3,.424,d)*.69+.19' : '(1.-smoothstep(.28,.5,d))'};
     gl_FragColor=vec4(shade,edge*trans);
   }`,
  });
  const cloud = new T.Points(g, m);
  cloud.position.set(x, y, z);
  group.add(cloud);
  return cloud;
}
function fallenStar(group, shared) {
  const crystal = new T.Group();
  const core = new T.Mesh(
    new T.IcosahedronGeometry(20, 0),
    new T.ShaderMaterial({
      uniforms: { clock: shared.clock, grain: shared.grain },
      vertexShader: `
     varying vec3 local;
     varying float light;
     void main(){
       local=position;
       light=dot(normalize(normal),normalize(vec3(.5,.8,.4)));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
      fragmentShader: `
     varying vec3 local;
     varying float light;
     uniform float clock;
     uniform sampler2D grain;
     void main(){
       vec2 p=vec2(local.x+.23*local.z,local.y-.36*local.z);
       vec3 s=texture2D(grain,p*.007+clock*.0013).rgb;
       float foil=abs(fract(p.x*.068+p.y*.024+.59*s.g+.21*sin(.27*p.y+clock*.47))-.5);
       vec3 c=mix(vec3(.13,.057,.37),vec3(.31,.317,1.),.48+.53*light);
       c=mix(c,vec3(.24,1.,1.),smoothstep(.026,.76,light*.45+s.g+local.y*.016-.36));
       c+=vec3(.63,.78,1.)*(1.-smoothstep(.015,.047,foil));
       c+=smoothstep(.78,.84,s.b);
       gl_FragColor=vec4(c,1.);
     }`,
    }),
  );
  core.scale.set(0.73, 1.37, 0.73);
  crystal.add(core);
  const orbital = new T.Group();
  for (let k = 0; k < 3; k++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(27 + 5 * k, 0.137, 6, 105),
      new T.MeshBasicMaterial({ color: [0xaaffff, 0xffccff, 0x72ecff][k] }),
    );
    ring.rotation.set(0.7 + k * 0.8, 0.34 + 0.18 * k, 0.2);
    orbital.add(ring);
  }
  const fragments = new T.OctahedronGeometry(1),
    ore = cel(new T.MeshLambertMaterial({ color: 0x9bbfff }));
  for (let j = 0; j < 41; j++) {
    const a = (tau * j) / 41,
      r = 31 + 8 * cos(j * 29);
    const chip = new T.Mesh(fragments, ore);
    chip.position.set(cos(a) * r, 7 * sin(j * 11), r * sin(a));
    const w = 1 + 0.64 * sin(j * 2.77);
    chip.scale.set(w, 3.67 * w, w);
    chip.rotation.z = a;
    orbital.add(chip);
  }
  orbital.rotation.z = -0.34;
  crystal.add(orbital);
  group.add(crystal);
  flurry(group, shared, 7, 0, 51, 0, 108, 96, 680, 0.48, 0xb9ffff);
  return (t) => {
    crystal.position.y = 101 + 2.89 * sin(t * 0.8);
    core.rotation.set(0.19, t * 0.21, 0.26);
    orbital.rotation.y = t * 0.13;
  };
}
function garden(group, shared) {
  const lid = new T.Mesh(
    new T.SphereGeometry(138, 42, 21),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: true,
      uniforms: { clock: shared.clock, grain: shared.grain },
      vertexShader: `varying vec3 ray;void main(){ray=position;vec3 d=normalize(position);float reach=min(133.,max(.16,-cameraPosition.y)/max(.001,d.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(d*reach,1.);}`,
      fragmentShader: `uniform sampler2D grain; uniform float clock; varying vec3 ray;
   void main(){
     vec3 d=normalize(ray);
     vec2 sampleAt=d.xz/max(.081,d.y);
     vec3 g=texture2D(grain,sampleAt*.064+clock*.0018).rgb;
     float fleck=texture2D(grain,sampleAt*.02+.019*g.xy-vec2(.002,.001)*clock).b;
     vec3 col=mix(vec3(.018,.235,.337),vec3(.088,.668,.765),smoothstep(-.11,.69,d.y));
     float glow=smoothstep(.02,.52,d.y);
     col+=glow*(.49*g.g+.4*fleck-.28+.38*smoothstep(.59,.77,g.r));
     col+=vec3(.77,.96,.98)*pow(max(0.,dot(d,normalize(vec3(.4,.61,-1.)))),22.);
     gl_FragColor=vec4(col,1.);
   }`,
    }),
  );
  lid.renderOrder = 4;
  group.add(lid);
  const rand = randomStream(2017),
    shoal = new T.Group();
  const body = new T.SphereGeometry(1, 12, 8),
    fin = new T.ConeGeometry(0.148, 0.235, 4);
  const fish = [];
  const materials = [0xffba27, 0x4b9aff, 0xfb7777, 0x11cfce, 0xffedaa, 0x10254b].map(
    (color) => new T.MeshBasicMaterial({ color }),
  );
  for (let j = 0; j < 65; j++) {
    const k = j % 4,
      m = materials[k],
      f = new T.Group(),
      a = new T.Mesh(body, m);
    a.scale.set(0.345, 0.177, 0.069);
    f.add(a);
    const tail = new T.Mesh(fin, m);
    tail.position.x = -0.387;
    tail.rotation.z = -1.57;
    f.add(tail);
    for (const u of [-0.1, 0.054]) {
      const stripe = new T.Mesh(body, materials[4]);
      stripe.scale.set(0.044, 0.169, 0.074);
      stripe.position.x = u;
      f.add(stripe);
    }
    const eye = new T.Mesh(body, materials[5]);
    eye.position.set(0.2, 0.045, 0);
    eye.scale.set(0.036, 0.037, 0.071);
    f.add(eye);
    f.scale.setScalar(0.63 + rand() * 1.26);
    const data = { f, tail, x: rand() * 13 - 6, y: rand() * 4 - 2, z: rand() * 5 - 2.5, k };
    fish.push(data);
    shoal.add(f);
  }
  group.add(shoal);
  flurry(group, shared, 9, 0, -16, 33, 38, 16, 362, 0.123, 0xadfaff);
  const bubbles = flurry(group, shared, 9, 0, 0, 0, 0.96, 4, 14, 0.104, 0xc8ffff);
  return (t, camera, p) => {
    bubbles.visible = p.rideState === 'foot' && !p.flight && p.y < -1 && inLagoon(p.x, p.z);
    if (bubbles.visible) {
      // Keep the rising rings below the surface, even on the sloping shore.
      bubbles.position.set(p.x - group.position.x, p.y + 0.18, p.z - group.position.z);
      bubbles.scale.set(0.53, min(1, (-p.y - 0.27) / 4), 0.53);
    }
    lid.visible = camera.position.y < -0.05;
    lid.position.set(camera.position.x + 2380, camera.position.y, camera.position.z + 193);
    for (const { f, tail, x, y, z, k } of fish) {
      const phase = t * (0.148 + k * 0.023) + k * 2.86;
      f.position.set(
        x + sin(phase) * 12,
        y - 4.6 - k * 1.46 + 0.52 * sin(2 * phase + z),
        z + 23 - 5 * k + cos(phase) * 9.5,
      );
      f.rotation.y = phase + 0.09 * sin(x + 9 * t);
      tail.rotation.y = 0.86 * sin(t * 12 + x);
    }
  };
}
function animateScene(i, { group, falls }, shared) {
  if (i === 9) return garden(group, shared);
  if (i === 7) return fallenStar(group, shared);
  if (i === 2)
    for (const site of falls) {
      cascade(group, shared, site);
      flurry(group, shared, 2, site[0], site[2] - 2, site[1] + 3, 24, 14, 280, 7.3, 0xc5f4ff);
    }
  if (i === 1) flurry(group, shared, 1, -34, 97.4, 102, 38, 14, 461, 0.117, 0xffb1d8);
  if (i === 3) flurry(group, shared, 3, 6, 128, 23, 275, 75, 1058, 69, 0xe3ffff);
  if (i === 4) flurry(group, shared, 4, 7, 132, 80, 112, 32, 1222, 0.106, 0xfaffff);
  return () => {};
}
