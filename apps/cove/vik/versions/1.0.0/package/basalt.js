import * as T from './three.js';
import { cel } from './cel.js';
import { at, basins, passDistance, sea } from './peninsula.js';
import { randomStream } from './valley.js';

const { cos, sin, PI, abs, hypot, max } = Math;

// Jointed basalt has a sharp arris on the sides and a chipped bevel on top.
function column() {
  const positions = [],
    indices = [],
    uv = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) * PI) / 3,
      b = a + PI / 3;
    const p = positions.length / 3;
    for (const [h, r] of [
      [0, 1.03],
      [0.965, 1],
      [1, 0.86],
    ]) {
      for (const d of [a, b]) {
        positions.push(r * sin(d), h, r * cos(d));
        uv.push(d, h);
      }
    }
    positions.push(0, 1, 0);
    uv.push(0, 1);
    for (const k of [p, p + 2]) indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    indices.push(p + 4, p + 5, p + 6);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function stonePaint(shared) {
  const m = new T.MeshLambertMaterial();
  m.onBeforeCompile = (s) => {
    s.uniforms.mineralGrain = shared.grain;
    s.vertexShader =
      'varying vec3 igneous;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      igneous=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`,
      );
    s.fragmentShader =
      'varying vec3 igneous;uniform sampler2D mineralGrain;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 cut=vec2(igneous.x+igneous.z*.41,igneous.y-.36*igneous.z);
      vec3 stria=texture2D(mineralGrain,cut*vec2(.045,.012)).rgb-.5;
      vec3 tear=texture2D(mineralGrain,cut*.152+stria.rg*.025).rgb-.5;
      float seam=fract(igneous.y*.42+stria.r*.24+tear.g*.085+igneous.x*.09);
      float chip=smoothstep(.05,.14,tear.b+stria.r);
      diffuseColor.rgb*=.92+.42*stria.g+.22*chip+.22*tear.r;
      diffuseColor.rgb*=.71+.29*smoothstep(.0,.058,seam);
      diffuseColor.rgb+=vec3(.036,.028,.021)*smoothstep(.29,.43,stria.r+tear.g);
      `,
      );
  };
  return cel(m);
}

export function basalt(scene, height, objects, shared) {
  const rock = column(),
    pebble = new T.IcosahedronGeometry(1, 0),
    mat = stonePaint(shared);
  const rand = randomStream(75993);
  const rig = new T.Object3D();
  const all = [];
  const slate = [0x302d3b, 0x474354, 0x655859, 0x3b3846, 0x393548, 0x4e424b];
  const ochre = [0x996340, 0xe6b455, 0x8d4c3b, 0xb47b47, 0xb16837, 0xf4d996];
  const pick = (a) => a[Math.floor(a.length * rand())];
  function batch(shape, points, far) {
    if (!points.length) return;
    const mesh = new T.InstancedMesh(shape, mat, points.length);
    points.forEach(([x, h, z, r, w, d, ry, rx, rz, color], i) => {
      rig.position.set(x, h, z);
      rig.rotation.set(rx, ry, rz);
      rig.scale.set(r, w, d);
      rig.updateMatrix();
      mesh.setMatrixAt(i, rig.matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
    all.push([mesh, far]);
  }

  // A sea arch with a wave-cut opening and stepped, hexagonal buttresses.
  const arch = [];
  for (let i = -13; i <= 13; i++)
    for (let j = -2; j <= 2; j++) {
      const k = i + (Math.abs(j) % 2) * 0.5;
      const u = 747 + 3.31 * k + 2.6 * sin(k * 0.56);
      const v = 342 + 2.97 * j + cos(i * 0.26) * 9 + k * 0.37;
      const [x, z] = at(u, v);
      const top =
        sea +
        46 +
        6 * cos(k * 0.44) +
        9 * rand() -
        1.8 * abs(j) -
        max(0, abs(k) - 7) * 4 +
        4 * sin(0.35 * k);
      const bottom = abs(k) < 6 ? sea + 34 * Math.sqrt(1 - (k / 6) ** 2) - rand() * 4 : sea - 24;
      arch.push([x, bottom, z, 2.42, top - bottom, 2.41, -0.62, 0, 0.012 * cos(k), pick(slate)]);
    }
  batch(rock, arch, 1120);
  // Pillars cluster along scarps instead of filling the areas between.
  for (const [u, v, r, h, count] of [
    [710, 242, 1.61, 9, 43],
    [793, 236, 1.48, 12, 54],
    [838, 277, 2.43, 21, 49],
    [829, 355, 2.59, 33, 31],
    [704, 428, 3.56, 48, 18],
    [773, 409, 1.73, 25, 8],
    [641, 398, 3.28, 37, 32],
    [1100, 482, 4.7, 64, 43],
    [923, 365, 2.6, 43, 26],
    [1488, 435, 5.2, 73, 68],
    [531, 65, 0.93, 5, 22],
    [594, 71, 1.35, 11.2, 30],
    [652, 129, 0.74, 5.4, 22],
    [602, 186, 0.85, 7, 31],
    [697, 101, 1.38, 14, 42],
    [780, 20, 2.06, 17, 34],
    [869, 12, 2.24, 17, 42],
    [962, 156, 1.72, 19, 44],
    [1069, -12, 1.31, 11, 20],
    [1136, 54, 0.82, 5.1, 17],
    [1132, 8, 0.77, 4.2, 19],
  ]) {
    const group = [];
    for (let i = 0; i < count; i++) {
      const row = i % 4,
        side = Math.floor(i / 4) - count / 8 + (row % 2) * 0.5;
      const [x, z] = at(u + 1.7 * r * side, v + (row - 2) * 1.5 * r + 0.63 * sin(side));
      const y = height(x, z);
      if (y > sea && passDistance(x, z) < r + 3.8) continue;
      const w = h * (0.59 + 0.2 * cos(0.71 * side) + rand() * 0.29 - 0.14 * row);
      const base = y - 3.5 * r;
      const cap = max(sea, y) + w;
      group.push([x, base, z, r, cap - base, r, -0.63, 0.024 * sin(side), 0.034 * cos(row), pick(slate)]);
      if (y >= sea - 0.5) objects.rock(x, z, r * 0.92, w);
    }
    batch(rock, group, Math.min(1050, 240 + h * 10));
  }
  const chunks = [];
  for (const [u, v, w, d, y] of basins) {
    for (let j = 0; j < 9; j++) {
      const a = rand() * 6.283;
      for (let i = 0; i < 6; i++) {
        const radius = 0.093 + rand() ** 3 * 0.89;
        const k = a + 0.32 * rand(),
          f = 1.01 + 0.22 * rand();
        const [x, z] = at(u + w * f * cos(k), v + d * f * sin(k));
        const floor = height(x, z);
        if (floor < y - 0.35 || passDistance(x, z) < 2.43) continue;
        const rise = radius * (0.36 + rand() * 0.67);
        chunks.push([
          x,
          floor,
          z,
          radius,
          rise,
          radius * 0.79,
          a,
          0.5 * rand(),
          0.36 * rand(),
          pick(rand() < 0.47 ? ochre : slate),
        ]);
        if (rise > 0.43) objects.rock(x, z, radius * 0.8, rise);
      }
    }
  }
  batch(pebble, chunks, 340);
  for (const [u, v] of [
    [526, 118],
    [631, 120],
    [744, 198],
    [843, 112],
    [963, 71],
    [1070, 50],
    [1146, 26],
  ]) {
    const bits = [];
    for (let i = 0; i < 372; i++) {
      const [x, z] = at(u + (rand() - 0.5) * 113, v + (rand() - 0.5) * 97);
      const y = height(x, z);
      if (y < sea - 0.1) continue;
      const s = 0.046 + 0.32 * rand() ** 4;
      bits.push([
        x,
        y + 0.007,
        z,
        s,
        0.43 * s,
        s * 0.73,
        rand() * PI,
        rand() * 0.34,
        rand() * 0.44,
        pick(u < 690 && rand() < 0.55 ? ochre : slate),
      ]);
    }
    batch(pebble, bits, 156);
  }
  return (p) => {
    for (const [mesh, far] of all) {
      const c = mesh.boundingSphere.center,
        d = hypot(p.x - c.x, p.z - c.z);
      mesh.visible = d < far;
      mesh.castShadow = d < mesh.boundingSphere.radius + 42;
    }
  };
}
