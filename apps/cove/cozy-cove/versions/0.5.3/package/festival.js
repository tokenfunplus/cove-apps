import * as T from './three.js';
import { group, batch, box, post, ball, rock, random } from './shore.js';
import { farmer, cat } from './actors.js';
import { visitor } from './visitors.js';

const { sin, cos, PI, abs } = Math;
const tau = 2 * PI;
const ivory = 0xfff8d6,
  gold = 0xffbd2e,
  cherry = 0xf5384d,
  bark = 0x75402b,
  pine = 0x298865,
  ink = 0x322244;
const sides = [-1, 1];
const up = new T.Vector3(0, 1, 0);
const lamp = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
const coneShape = new T.ConeGeometry(1, 1, 10);
const hoopShape = new T.TorusGeometry(0.5, 0.055, 6, 24);
const starShape = new T.Shape();
for (let i = 0; i < 10; i++) {
  const angle = (PI * i) / 5,
    r = i % 2 ? 0.5 : 1;
  if (!i) starShape.moveTo(0, 1);
  else starShape.lineTo(r * sin(angle), r * cos(angle));
}
starShape.closePath();
const starMesh = new T.ExtrudeGeometry(starShape, {
  depth: 0.16,
  bevelEnabled: true,
  bevelSegments: 1,
  bevelThickness: 0.07,
  bevelSize: 0.07,
});
function part(g, shape, c, x, y, z, w, h, d) {
  const item = new T.Mesh(shape, lamp);
  item.userData.tint = new T.Color(c);
  item.position.set(x, y, z);
  item.scale.set(w, h, d);
  g.add(item);
  return item;
}
function line(g, c, a, b, d) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const beam = post(g, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, d, v.length());
  beam.quaternion.setFromUnitVectors(up, v.normalize());
  return beam;
}
function star(g, c, x, y, z, s) {
  return part(g, starMesh, c, x, y, z, s, s, s);
}

// One shared halo texture for strings of lights and all the moving sparks.
function glowMap() {
  const size = 64,
    rgba = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const r = Math.hypot(i - 31.5, j - 31.5) / 32;
      const a = Math.max(0, 1 - r);
      rgba.set([255, 255, 255, Math.round(255 * a * a * a)], (j * 64 + i) * 4);
    }
  const map = new T.DataTexture(rgba, size, size);
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
function halos(parent, map, n) {
  const mesh = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      blending: T.AdditiveBlending,
      map,
      transparent: true,
      depthWrite: false,
    }),
    n,
  );
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parent.add(mesh);
  return mesh;
}
function glowfield(parent, map, lamps) {
  if (!lamps.length) return;
  const m = new T.Object3D();
  const plane = halos(parent, map, lamps.length);
  lamps.forEach(([x, y, z, size, c], i) => {
    m.position.set(x, y + 0.054, z + 0.135);
    m.rotation.x = -0.38;
    m.scale.set(size, size, 1);
    m.updateMatrix();
    plane.setMatrixAt(i, m.matrix);
    plane.setColorAt(i, new T.Color(c));
  });
}

function horizon(g, l, s, rng) {
  const night = !!(s % 2);
  const colors = [
    [0xfff4c5, 0x86dffa, 0x458fc8],
    [0x904c7e, 0x252659, 0x100d37],
    [0xffe087, 0xff9a71, 0x9a6388],
    [0x5886bc, 0x253e79, 0x140f46],
  ][s].map((c) => new T.Color(c));
  const sky = new T.PlaneGeometry(110, 40, 1, 40);
  const col = [];
  for (let i = 0; i < sky.attributes.position.count; i++) {
    const y = sky.attributes.position.getY(i) + 20;
    const tint = colors[0].clone().lerp(colors[1], Math.min(y / 2.1, 1));
    tint.lerp(colors[2], Math.min(1, Math.max(0, (y - 2) / 3.5)));
    col.push(tint.r, tint.g, tint.b);
  }
  sky.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const back = new T.Mesh(sky, lamp);
  back.position.set(0, 19.2, -6.55);
  l.parent.add(back);
  if (night) {
    for (let i = 0; i < 198; i++) {
      const x = (rng() - 0.5) * 22,
        y = rng() * 12;
      const size = 0.009 + 0.021 * rng();
      if (i % 8 === 0) star(l, ivory, x, y, -6.4, size * 2.4);
      else rock(l, ivory, x, y, -6.4, size, size, size);
    }
  } else {
    for (let i = 0; i < 14; i++) {
      const x = (rng() - 0.5) * 20,
        y = rng() * 2.7 + 0.4;
      for (let k = -2; k <= 2; k++)
        rock(
          l,
          i % 2 ? 0xfff7ed : 0xffeccf,
          x + k * 0.204,
          y,
          -6.3,
          0.37,
          0.055 + 0.05 * (2 - abs(k)),
          0.13,
        );
    }
  }
  const sun = s === 1 ? 4.32 : s === 3 ? 1.24 : s === 2 ? -0.53 : 0.77;
  const h = s === 1 ? 1.22 : s === 3 ? 0.185 : 0.95;
  ball(l, 0xfff4cd, sun, h, -6.12, 0.42, 0.42, 0.39);
  for (let j = 0; j < 2; j++)
    for (let i = -13; i <= 13; i++) {
      const color = night
        ? j
          ? 0x24305d
          : 0x464a83
        : s === 0
          ? j
            ? 0x499eaa
            : 0x90c8ca
          : j
            ? 0x9f6475
            : 0xde8277;
      rock(l, color, i * 0.91, -0.91, -5.85 + j * 0.86, 1.2, 0.4 + rng() * 0.87, 0.82);
    }
  for (let i = -8; i <= 8; i++) {
    if (abs(i) < 2) continue;
    const x = i * 1.1 + (0.5 - rng()) * 0.47;
    const y = -0.41 + rng() * 0.09;
    rock(g, night ? 0x1e3550 : 0x508672, x, -0.78, -4.36, 1.04, 0.42, 0.53);
    const size = 0.52 + rng() * 0.41;
    for (let k = 0; k < 3; k++)
      part(
        g,
        coneShape,
        night ? 0x223657 : 0x3e826f,
        x - 0.42 + k * 0.47,
        y + 0.31,
        -4.38,
        0.21,
        size * rng() + 0.35,
        0.27,
      );
    box(g, s === 3 ? 0x446184 : 0xffe6bf, x, y + 0.17, -4.26, 0.55, 0.42, 0.31);
    for (const k of sides) {
      box(
        g,
        s === 3 ? 0xf5fcff : 0xd94349,
        x + k * 0.155,
        y + 0.45,
        -4.26,
        0.45,
        0.074,
        0.42,
      ).rotation.z = -k * 0.688;
      box(l, night ? 0xffdc73 : 0x4b697e, x + k * 0.12, y + 0.186, -4.085, 0.101, 0.138, 0.019);
    }
  }
}
function island(g, s, rng) {
  const lawn = [0xa9ce56, 0xb36b40, 0xe3ad48, 0xe1f7ff][s];
  for (const [y, h, w, d, c] of [
    [-0.56, 0.7, 6.78, 3.87, 0x946448],
    [-0.255, 0.41, 7, 4.14, 0xa56e48],
    [-0.074, 0.166, 7.05, 4.16, lawn],
  ]) {
    const floor = post(g, c, 0, y, 0, w, h);
    floor.scale.z = d;
  }
  if (s === 1) {
    for (let i = -6; i <= 6; i++) {
      const z = i * 0.315;
      box(
        g,
        [0xb16749, 0xcc8057, 0xdf9059][(i + 6) % 3],
        0,
        -0.015,
        z,
        2 * Math.sqrt(Math.max(0, 1 - (z / 2.23) ** 2)) * 3.59,
        0.106,
        0.301,
      );
    }
  }
  for (let i = 0; i < 41; i++) {
    const a = (i / 41) * tau;
    const r = 0.25 + rng() * 0.23;
    const x = 3.24 * cos(a),
      z = 1.92 * sin(a);
    rock(g, i % 2 ? 0x786675 : 0x967e7d, x, -0.63, z, r, r * 1.22, r);
    if (s === 3) rock(g, 0xeffbff, x, -0.62 + r, z, r, 0.19, r);
  }
  if (s !== 1) {
    for (let i = 0; i < 55; i++) {
      const a = i * 2.4;
      const x = 3.09 * cos(a),
        z = 1.63 * sin(a);
      if (abs(x) < 1.54 && z > 0) continue;
      const scale = 0.09 + 0.18 * rng();
      const leaf =
        s === 3 ? 0xadc8ee : s === 0 ? (i % 2 ? 0x66a03c : 0x9ac43d) : i % 2 ? 0xaa5623 : 0xfb7d15;
      rock(g, leaf, x, 0.031, z, scale * 1.4, scale, scale);
      if (s === 3) rock(g, 0xf6faff, x, scale, z, scale * 1.3, scale * 0.61, scale * 0.82);
      else {
        const tint = i % 3 === 0 ? ivory : i % 2 ? cherry : gold;
        for (let j = 0; j < 4; j++)
          rock(
            g,
            tint,
            x + 0.05 * cos((j * PI) / 2),
            scale + 0.06 + 0.05 * sin((j * PI) / 2),
            z + 0.095,
            0.048,
            0.039,
            0.04,
          );
        rock(g, 0xff992b, x, scale + 0.057, z + 0.121, 0.036, 0.036, 0.036);
      }
    }
  }
}
function tree(g, x, z, scale, palette, rng) {
  const crown = group(g, x, 0, z);
  crown.scale.setScalar(scale);
  line(crown, bark, [0, 0, 0], [0.11, 1.47, 0.04], 0.31);
  for (let i = 0; i < 6; i++) {
    const dx = cos(i * 2.4),
      dz = sin(i * 2.4);
    line(crown, bark, [0, 0.17, 0], [dx * 0.48, 0.037, dz * 0.37], 0.138);
    line(crown, bark, [0.061, 0.77, 0.02], [dx * 0.66, 1.84, dz * 0.47], 0.168);
  }
  for (let j = 0; j < 4; j++) {
    const count = 13 - j * 3;
    for (let i = 0; i < count; i++) {
      const angle = (tau * i) / count + 1.28 * j,
        r = 1.05 - 0.249 * j;
      rock(
        crown,
        palette[j],
        cos(angle) * r,
        1.75 + 0.32 * j + rng() * 0.215,
        sin(angle) * r * 0.71,
        0.41 + rng() * 0.24,
        0.425,
        0.52,
      ).rotation.y = angle;
    }
  }
  for (let i = 0; i < 25; i++) {
    const a = i * 2.4;
    rock(
      crown,
      i % 3 ? palette[1] : palette[3],
      cos(a) * 1.09,
      1.55 + rng() * 0.17,
      sin(a) * 0.82,
      0.154,
      0.126,
      0.139,
    );
  }
}
function lights(g, l, points, s) {
  const night = !!(s % 2),
    rope = s === 3 ? 3.665 : s === 1 ? 2.616 : 2.78,
    sag = s === 1 ? 0.51 : 0.66;
  const dist = s === 1 ? 3.2 : s === 3 ? 2.785 : 3.04;
  if (s === 3) {
    for (const k of sides) {
      post(g, bark, k * dist, rope / 2, -1.12, 0.086, rope);
      ball(l, ivory, k * dist, rope, -1.12, 0.079, 0.079, 0.079);
    }
  }
  const at = (t) => [t * dist, rope - sag * cos(PI * 0.5 * t), -1.12];
  for (let j = 0; j < 32; j++) line(g, bark, at(j / 16 - 1), at((j + 1) / 16 - 1), 0.027);
  const bulbs = s === 1 ? 5 : 8;
  for (let j = 1 - bulbs; j < bulbs; j++) {
    const [x, y, z] = at(j / bulbs);
    const color = [0xffa645, 0xfff29d, 0xff6d4c, 0xa0edea][(8 + j) % 4];
    if (night) {
      line(g, ink, [x, y, z], [x, y - 0.102, z], 0.017);
      if (s === 1) {
        post(g, ink, x, y - 0.127, z, 0.143, 0.073);
        post(g, ink, x, y - 0.399, z, 0.143, 0.051);
        ball(l, color, x, y - 0.259, z, 0.146, 0.144, 0.146);
        post(l, 0xffec9b, x, y - 0.26, z, 0.292, 0.056);
        line(l, 0xffcd53, [x, y - 0.4, z], [x, y - 0.499, z], 0.03);
      } else {
        star(l, 0xffdd6e, x, y - 0.165, z, j % 2 ? 0.067 : 0.13);
      }
      points.push([x, y - (s === 1 ? 0.19 : 0.14), z, 0.68, color]);
    } else {
      const cy = y - 0.1;
      if (j % 2 === 0) {
        ball(l, 0xfff7b2, x, cy, z, 0.057, 0.077, 0.057);
        line(g, bark, [x, y, z], [x, cy, z], 0.019);
      } else {
        const flag = part(
          g,
          coneShape,
          [0xeb4551, 0xffba24, 0x15bba1, 0xff7049][((j + 9) / 2) % 4],
          x,
          cy,
          z,
          0.158,
          0.296,
          0.042,
        );
        flag.rotation.z = PI;
      }
    }
  }
}
function gift(g, x, z, r, tint) {
  box(g, tint, x, r / 2, z, r, r, r);
  box(g, tint, x, r - 0.044, z, r + 0.04, 0.121, r + 0.04);
  box(g, gold, x, r / 2, z, 0.069, r + 0.015, r + 0.051);
  box(g, gold, x, r / 2, z, r + 0.051, r + 0.02, 0.07);
  for (const k of sides)
    rock(g, gold, x + k * 0.056, r + 0.048, z, 0.083, 0.045, 0.039).rotation.z = 0.48 * k;
}
function winter(g, l, points) {
  for (const k of sides) {
    const x = 2.62 * k,
      z = -0.8,
      h = k > 0 ? 0.76 : 1;
    post(g, bark, x, 0.27, z, 0.27, 0.59);
    for (let i = 0; i < 4; i++) {
      const r = h * (1.02 - i * 0.171),
        y = (1.03 + i * 0.56) * h;
      part(g, coneShape, i % 2 ? 0x0e6c61 : 0x158971, x, y, z, r, h * 1.38, r);
      part(g, coneShape, 0xf1fbff, x, y + h * 0.146, z, r * 0.94, h * 1.28, r * 0.94);
      for (let j = 0; j < 9; j++) {
        const a = (tau * j) / 9 + 0.42 * i;
        const dx = x + r * 0.825 * cos(a),
          dz = z + r * 0.825 * sin(a);
        const c = [0xff4555, 0xffcb44, 0x43f0ee][j % 3];
        ball(l, c, dx, y - 0.386 * h, dz, 0.076, 0.08, 0.076);
        points.push([dx, y - 0.386 * h, dz, 0.356, c]);
      }
    }
    star(l, 0xffdf39, x, 3.42 * h, z, 0.283 * h);
    points.push([x, 3.42 * h, z, 0.988, gold]);
    gift(g, x - 0.22, 0.65, 0.496, 0xe9474b);
    gift(g, x + 0.294, 0.55, 0.355, 0x00bea9);
    gift(g, x + 0.155, 1.02, 0.275, 0xaa74ed);
  }
  const x = 2.23;
  ball(g, 0xfaf9ff, x, 0.37, 0.15, 0.43, 0.42, 0.42);
  ball(g, ivory, x, 0.92, 0.15, 0.346, 0.32, 0.326);
  for (const k of sides) {
    ball(g, ink, x + 0.125 * k, 0.988, 0.437, 0.035, 0.045, 0.035);
    ball(g, 0xff6d6b, x + 0.18 * k, 0.921, 0.432, 0.052, 0.028, 0.018);
    line(g, bark, [x + 0.22 * k, 0.481, 0.16], [x + 0.497 * k, 0.717, 0.114], 0.05);
  }
  part(g, coneShape, 0xff721f, x, 0.939, 0.553, 0.056, 0.264, 0.064).rotation.x = PI / 2;
  post(g, cherry, x, 0.69, 0.15, 0.657, 0.112);
  box(g, cherry, x + 0.15, 0.59, 0.537, 0.14, 0.297, 0.069).rotation.z = 0.31;
  post(g, ink, x, 1.204, 0.15, 0.636, 0.062);
  post(g, ink, x, 1.36, 0.15, 0.438, 0.297);
  post(g, cherry, x, 1.286, 0.15, 0.446, 0.064);
}
function wishingStar(g, l, points) {
  const x = 0,
    z = 0.624;
  post(g, 0xa85132, x, 0.081, z, 0.94, 0.127);
  post(g, gold, x, 0.159, z, 0.91, 0.044);
  post(g, pine, x, 0.215, z, 0.773, 0.11);
  post(g, 0xffdb67, x, 0.262, z, 0.656, 0.037);
  star(l, 0xffc54b, x, 0.625, z, 0.401);
  star(l, ivory, x, 0.625, z + 0.105, 0.311);
  for (const side of sides) {
    ball(g, bark, side * 0.086, 0.64, z + 0.191, 0.029, 0.037, 0.022);
    ball(l, 0xff955e, side * 0.133, 0.567, z + 0.19, 0.036, 0.021, 0.015);
    post(g, ivory, side * 0.553, 0.172, z + 0.197, 0.143, 0.337);
    ball(l, gold, side * 0.553, 0.401, z + 0.197, 0.035, 0.074, 0.035);
    points.push([side * 0.553, 0.41, z + 0.197, 0.457, 0xff8a18]);
  }
  points.push([x, 0.62, z, 0.97, 0xff8c16]);
}
function cake(g) {
  const p = group(g, 0, 0.06, 0.666);
  post(p, 0x66cebe, 0, 0.052, 0, 1.024, 0.068);
  post(p, ivory, 0, 0.106, 0, 0.813, 0.087);
  post(p, cherry, 0, 0.168, 0, 0.815, 0.076);
  post(p, ivory, 0, 0.276, 0, 0.825, 0.142);
  for (let i = 0; i < 11; i++) {
    const x = 0.333 * sin((i * tau) / 11),
      z = 0.333 * cos((i * tau) / 11);
    ball(p, ivory, x, 0.316, z, 0.104, 0.082, 0.097);
    if (i % 2) {
      ball(p, 0xeb3248, x, 0.429, z, 0.088, 0.114, 0.088);
      rock(p, pine, x, 0.531, z, 0.087, 0.029, 0.086);
    }
  }
  for (const k of sides) {
    post(p, 0xf7a554, 0.63 * k, 0.1, 0.07, 0.25, 0.178);
    post(p, ivory, 0.63 * k, 0.187, 0.07, 0.261, 0.028);
    post(p, bark, 0.63 * k, 0.207, 0.07, 0.218, 0.009);
    part(p, hoopShape, ivory, 0.745 * k, 0.123, 0.07, 0.141, 0.119, 0.089);
  }
}
function spring(g, rng) {
  for (const k of sides)
    tree(g, k * 2.71, -0.93, k > 0 ? 0.845 : 1, [0xf46587, 0xff95a1, 0xffb5bc, 0xffded4], rng);
  for (let i = -7; i <= 7; i++)
    for (let j = -4; j <= 4; j++)
      box(
        g,
        [ivory, 0xffb5b0, 0xed4a5b][((7 + i) % 2) + ((4 + j) % 2)],
        i * 0.221,
        0.03,
        j * 0.221 + 0.27,
        0.221,
        0.035,
        0.221,
      );
  cake(g);
  for (const k of sides) {
    for (let i = 0; i < 5; i++) {
      const x = (2.58 - 0.24 * i) * k,
        z = 0.272 + 0.23 * i;
      post(g, 0x347645, x, 0.21, z, 0.024, 0.408);
      for (let j = 0; j < 5; j++) {
        const a = (j * tau) / 5;
        rock(g, i % 2 ? ivory : gold, x + 0.084 * cos(a), 0.424 + 0.082 * sin(a), z, 0.073, 0.071, 0.051);
      }
      ball(g, 0xfa773e, x, 0.418, z + 0.069, 0.053, 0.052, 0.048);
    }
  }
}
function pumpkin(g, x, y, z, r, color) {
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9;
    rock(
      g,
      color,
      x + r * 0.58 * cos(a),
      y + 0.75 * r,
      z + r * 0.58 * sin(a),
      r * 0.46,
      r * 0.765,
      r * 0.46,
    );
  }
  post(g, bark, x, y + 1.48 * r, z, r * 0.197, r * 0.56).rotation.z = 0.177;
  rock(g, pine, x + r * 0.21, y + 1.55 * r, z, 0.369 * r, 0.111 * r, 0.25 * r).rotation.z = 0.33;
}
function harvest(g, rng) {
  for (const k of sides) {
    tree(g, k * 2.82, -0.85, k < 0 ? 0.88 : 1, [0xc43b27, 0xf25c22, 0xff8b1c, 0xffc53b], rng);
    const stall = group(g, k * 2.63, 0, 0.25);
    stall.rotation.y = -k * 0.31;
    for (let i = 0; i < 3; i++) box(stall, 0xcd703b, 0, 0.33 + i * 0.111, 0, 1.18, 0.092, 0.711);
    for (const j of sides) {
      part(stall, hoopShape, bark, j * 0.334, 0.275, 0.361, 0.526, 0.526, 0.526);
      for (let i = 0; i < 3; i++)
        box(stall, bark, j * 0.334, 0.275, 0.358, 0.047, 0.504, 0.061).rotation.z = (PI * i) / 3;
      pumpkin(stall, j * 0.274, 0.599, 0, 0.28, j === -1 ? 0xff7815 : 0xfcd375);
    }
    pumpkin(g, k * 2, 0.02, 1, 0.357, 0xff7311);
    pumpkin(g, k * 1.54, 0.02, 1.11, 0.227, 0xfed062);
  }
  pumpkin(g, 0, 0.052, 0.593, 0.479, 0xff8315);
  pumpkin(g, -0.462, 0.03, 0.868, 0.218, 0xf8d873);
  pumpkin(g, 0.46, 0.03, 0.94, 0.256, 0x6e9743);
}
function summer(g, l, points) {
  for (const k of sides) {
    for (let i = 0; i < 4; i++) {
      const x = k * (3.2 - i * 0.414),
        y = i ? 0.64 : 2.64,
        z = -1.12;
      post(g, bark, x, 0.5 * y, z, 0.14, y);
      post(g, ivory, x, y, z, 0.18, 0.064);
      if (i) box(g, 0xdc431d, x + k * 0.203, 0.51, z, 0.415, 0.074, 0.071);
    }
    const x = k * 2.83;
    post(g, 0x963929, x, 0.538, 0.144, 0.149, 1.08);
    post(g, 0xb14632, x, 1.314, 0.144, 0.359, 0.67);
    ball(l, 0xff6531, x, 1.32, 0.144, 0.427, 0.461, 0.428);
    for (let i = -2; i <= 2; i++)
      post(g, 0x8b3127, x, 1.32 + i * 0.123, 0.144, 0.87 - 0.03 * i * i, 0.022);
    for (const j of sides) post(g, ink, x, 1.32 + j * 0.412, 0.144, 0.393, 0.085);
    star(l, 0xffeb91, x, 1.325, 0.577, 0.185);
    points.push([x, 1.32, 0.56, 1.39, 0xff7333]);
    box(g, 0x674441, x, 0.122, 0.144, 0.478, 0.244, 0.49);
    for (let i = 0; i < 2; i++) {
      const tx = k * (2.46 - 0.484 * i);
      box(g, bark, tx, 0.12, 0.94, 0.407, 0.24, 0.42);
      box(l, 0xffdf6d, tx, 0.376, 0.944, 0.286, 0.427, 0.274);
      box(g, cherry, tx, 0.581, 0.94, 0.376, 0.061, 0.357);
      points.push([tx, 0.343, 1.04, 0.762, 0xffab32]);
    }
  }
  const drum = group(g, 0, 0.041, 0.6);
  post(drum, cherry, 0, 0.345, 0, 0.747, 0.543);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    const pt = (theta, y) => [0.384 * sin(theta), y, 0.384 * cos(theta)];
    line(drum, gold, pt(a, 0.079), pt(a + PI / 12, 0.603), 0.024);
    line(drum, gold, pt(a, 0.079), pt(a - PI / 12, 0.603), 0.024);
  }
  post(drum, ink, 0, 0.064, 0, 0.821, 0.09);
  post(drum, ink, 0, 0.613, 0, 0.82, 0.097);
  post(drum, ivory, 0, 0.672, 0, 0.777, 0.039);
  star(l, gold, 0, 0.358, 0.409, 0.165);
  for (const k of sides) line(drum, 0xb06837, [k * 0.078, 0.72, 0.04], [k * 0.354, 0.72, -0.287], 0.048);
}
// Ballistic trails fan out from a common shell and arc back toward the water.
function fireworks(p, map) {
  const pale = new T.Color(0xfffee3);
  const colors = [0xffb045, 0x50ffff, 0xff5286, 0xffdd51, 0xad94ff];
  const rays = 42,
    shells = 5,
    trail = 7;
  const sparks = halos(p, map, rays * shells * trail);
  const m = new T.Object3D(),
    tint = new T.Color();
  const rnd = random(71);
  const seeds = Array.from({ length: rays }, (_, i) => [
    (tau * i) / rays,
    (i % 3 === 0 ? 0.58 : 1) * (0.77 + rnd() * 0.27),
    rnd(),
  ]);
  return (s, t, age) => {
    const active = age >= 0 && age < 3;
    sparks.visible = s === 1 || active;
    if (!sparks.visible) return;
    let count = 0;
    for (let k = 0; k < shells; k++) {
      const cycle = t * 0.569 + k * 0.361 + 0.37;
      const phase = active ? age * 0.63 - Math.abs(k - 2) * 0.136 : cycle % 1;
      if (phase < 0 || phase > 0.96) continue;
      const x = [-3.43, -1.52, 0.05, 1.64, 3.37][k];
      const y = [1.65, 1.235, 1.84, 1.43, 1.62][k];
      const c = colors[(k + Math.floor(cycle)) % colors.length];
      for (const [angle, length, z] of seeds) {
        for (let j = 0; j < trail; j++) {
          const time = phase - 0.017 * j;
          if (time < 0) continue;
          const r = length * (1 - Math.exp(-time * 3)) * (k === 2 ? 1.12 : 1.3);
          m.position.set(x + r * cos(angle), y + r * sin(angle) - 0.92 * time * time, -4.25 + z * 0.35);
          m.rotation.x = -0.38;
          const size = (j === 0 ? 0.251 : 0.18 - j * 0.012) * Math.min(1, (1 - time) * 2);
          m.scale.set(size, size, 1);
          m.updateMatrix();
          sparks.setMatrixAt(count, m.matrix);
          tint
            .set(c)
            .lerp(pale, j === 0 ? 0.58 : 0)
            .multiplyScalar((1 - j / trail) * Math.min(1, 2.13 - time * 2.13));
          sparks.setColorAt(count++, tint);
        }
      }
    }
    sparks.count = count;
    sparks.instanceMatrix.needsUpdate = true;
    if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
  };
}

function shower(parent) {
  const n = 124;
  const m = new T.Object3D();
  const flakes = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), n);
  flakes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  flakes.frustumCulled = false;
  parent.add(flakes);
  const rng = random(271);
  const seeds = Array.from({ length: n }, () => [
    (rng() - 0.5) * 12,
    rng() * 6,
    rng() * 4.8 - 2.4,
    rng(),
  ]);
  const paint = [
    [0xffb8c8, 0xffecf1, 0xff87ad],
    [0xffea94, 0xffda64, 0xffb147],
    [0xffce52, 0xe45518, 0xff922a],
    [0xfefeff, 0xe0eeff, 0xfffacb],
  ];
  let prev = -1;
  return (s, t, age) => {
    flakes.count = age < 3 ? n : s === 1 ? 19 : 68;
    for (let i = 0; i < n; i++) {
      const [x, h, z, v] = seeds[i];
      const speed = 0.34 + v * 0.41;
      const f = (h + speed * t) % 6;
      const a = s === 1 ? f : 6 - f;
      m.position.set(x + sin(t * 1.47 + v * 6) * 0.464, a, z + 0.14 * cos(t + i));
      m.rotation.set(t * 1.45 + i, t * 0.44, t * 1.3 + i);
      const r = (s === 1 || s === 3 ? 0.016 : 0.039) * (0.52 + 0.84 * v);
      if (s === 1 || s === 3) m.scale.setScalar(r);
      else m.scale.set(1.54 * r, 0.42 * r, r);
      m.updateMatrix();
      flakes.setMatrixAt(i, m.matrix);
      if (prev !== s) flakes.setColorAt(i, new T.Color(paint[s][i % 3]));
    }
    if (prev !== s) flakes.instanceColor.needsUpdate = true;
    prev = s;
    flakes.instanceMatrix.needsUpdate = true;
  };
}

export function festivalStage(parent) {
  const stage = group(parent);
  stage.rotation.y = 0.16;
  stage.visible = false;
  const cast = [visitor(0), farmer(), visitor(1), visitor(2), cat(), cat(true)];
  const poses = [
    [-1.72, -0.23, 0.42],
    [-0.595, -0.24, 0.15],
    [0.56, -0.32, -0.2],
    [1.66, -0.26, -0.47],
    [-1.09, 0.833, 0.38],
    [1.108, 0.838, -0.33],
  ];
  cast.forEach(({ root }, i) => {
    const [x, z, yaw] = poses[i];
    root.position.set(x, 0.058, z);
    root.rotation.y = yaw;
    root.scale.setScalar(i < 4 ? 1.073 : 1.175);
    stage.add(root);
  });
  const cache = [];
  const fill = new T.PointLight(0xffc586, 0, 6);
  fill.position.set(0, 1.9, 2.07);
  stage.add(fill);
  const glow = glowMap();
  const spark = fireworks(stage, glow),
    snow = shower(stage);
  let current = 0,
    clock = 0,
    started = -100;
  function build(s) {
    const p = group(stage),
      g = group(p),
      l = group(p),
      points = [];
    const rng = random(591);
    horizon(g, l, s, rng);
    island(g, s, rng);
    [
      () => spring(g, rng),
      () => summer(g, l, points),
      () => harvest(g, rng),
      () => {
        winter(g, l, points);
        wishingStar(g, l, points);
      },
    ][s]();
    lights(g, l, points, s);
    batch(g);
    const lit = batch(l);
    lit.material = lamp;
    lit.castShadow = lit.receiveShadow = false;
    glowfield(p, glow, points);
    return p;
  }
  function animate(time, reduced) {
    if (!stage.visible) return;
    clock = time;
    const age = reduced ? (clock - started < 3 ? 0.973 : 100) : clock - started;
    const t = reduced ? 0.13 : time;
    cast.forEach((actor, i) => {
      const phase = age - 0.073 * i;
      const jump = phase >= 0 && phase < 2 / 0.97;
      const cycle = (phase * 0.97) % 1;
      actor.root.position.y = 0.058 + (jump && !reduced ? 0.994 * cycle * (1 - cycle) : 0);
      const wave = jump || (!reduced && (time * 0.46 + i * 1.37) % 4 < 0.33);
      actor.animate(
        t + i * 0.59,
        false,
        i < 4 ? (i === 1 ? (wave ? 'harvest' : '') : wave) : jump ? 'pet' : '',
      );
    });
    spark(current, t, age);
    snow(current, t, age);
    fill.intensity = current % 2 ? 10.9 + 0.481 * sin(t * 3.3) : 0.92;
  }
  return {
    show(season, away) {
      if (cache[current]) cache[current].visible = false;
      current = season;
      cache[current] ??= build(current);
      cache[current].visible = stage.visible = true;
      cast[5].root.visible = !away;
      clock = 0;
      started = -100;
      animate(0, false);
    },
    hide() {
      stage.visible = false;
    },
    animate,
    celebrate() {
      started = clock;
    },
  };
}
