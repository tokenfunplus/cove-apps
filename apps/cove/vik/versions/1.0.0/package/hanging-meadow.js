import { T, pebble, randomStream, sweep, tau } from './wonder-art.js';

const { sin, cos, sqrt, min, max, hypot } = Math;
const tint = (x, z) =>
  0.5 + 0.22 * sin(0.21 * x + 0.17 * z) + 0.16 * cos(0.41 * z - 0.12 * x) + 0.12 * sin(0.87 * x + 0.48 * z);

// Paint continuous drifts of light, cool hollows and warm needle beds
// into the island batch. Only the last ring drops below the walking plane.
function turf(b, firs, rng) {
  const sod = new T.RingGeometry(0, 48, 168, 66).rotateX(-Math.PI / 2);
  const vertices = sod.attributes.position;
  const cool = new T.Color(0x549353),
    warm = new T.Color(0xb2c654);
  const needles = new T.Color(0x736037),
    shade = new T.Color(0x345739);
  const col = new T.Color();
  const colors = new Float32Array(vertices.count * 3);
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      z = vertices.getZ(i),
      r = hypot(x, z);
    if (r > 47.9) {
      const scale = 1.004 + 0.006 * sin(1.1 * x + 0.57 * z);
      vertices.setXYZ(i, x * scale, -1.21 - rng() * 0.4, z * scale);
    }
    col.copy(cool).lerp(warm, tint(x, z));
    for (const f of firs) {
      const dx = x - f.x,
        dz = z - f.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 58) continue;
      col.lerp(shade, 0.88 * max(0, 1 - d2 / (f.h * 1.89)) ** 2);
      col.lerp(needles, max(0, 1 - d2 / (2 + rng() * 4)));
    }
    col.multiplyScalar((0.88 + rng() * 0.24) * (r > 47.9 ? 0.48 : 1)).toArray(colors, 3 * i);
  }
  sod.computeVertexNormals();
  b.add(sod, 0, 0, 0, 1, 1, 1, 0xffffff);
  b.paintLast(colors);
}

function roots(b, { x, z, h }, rng) {
  const r = h * 0.033;
  for (let j = 0; j < 9; j++) {
    const a = (tau * (j + rng() * 0.6)) / 9;
    const point = (d, y, twist = 0) => [x + d * r * cos(a + twist), y * r, z + d * r * sin(a + twist)];
    const reach = 2.4 + 2.3 * rng();
    sweep(
      b,
      [point(0.72, 1.95), point(1, 0.56), point(1.7, 0.22, 0.13), point(reach, -0.05, -0.08)],
      [0.17 * r, 0.32 * r, 0.2 * r, 0.036],
      j % 2 ? 0x764126 : 0x5d3524,
      5,
      7,
    );
    const p = point(1.45, 0.29, 0.16);
    b.add(pebble, ...p, 0.46 * r, 0.18 * r, 0.32 * r, j % 3 ? 0x679139 : 0x90a849, 0, 0, a);
    // Faceted strips of cinnamon bark continue up to the lowest green tier.
    const q = point(0.987, 2.06 + rng() * 1.23);
    b.add(pebble, ...q, 0.075 * r, (1 + rng()) * r, 0.17 * r, j % 3 ? 0x613827 : 0x905038, 0, 0, -a);
  }
  // Lower boughs expose their woody underside. The end sprays turn
  // back toward the sky just above the hanging pairs of cones.
  for (let i = 0; i < 7; i++) {
    const turn = ((i + 0.29 * rng()) * tau) / 7;
    const span = h * (0.12 + 0.07 * rng()),
      y = h * 0.167 - 0.6;
    b.at(x, y, z, turn, () => {
      sweep(
        b,
        [
          [0.7 * r, 0, 0],
          [0.48 * span, -0.36, 0],
          [span, -0.18, 0.08],
        ],
        [0.15 * r, 0.082, 0.022],
        0x754131,
        4,
        4,
      );
      for (let j = 0; j < 4; j++) {
        const side = j % 2 ? -1 : 1;
        b.add(
          pebble,
          span * (0.61 + j * 0.12),
          -0.22 + 0.08 * j,
          side * 0.18,
          span * 0.27,
          0.18,
          0.29,
          [0x174339, 0x1d6044, 0x347448, 0x67914b][j],
          0,
          0.12,
          -0.48 * side,
        );
      }
      if (i % 2)
        for (let j = 0; j < 2; j++)
          b.add(
            pebble,
            span * 0.79 + 0.13 * j,
            -0.42 + 0.06 * j,
            0.13,
            0.065,
            0.139,
            0.066,
            j ? 0x925536 : 0xb47b47,
            0,
            0.25 * j,
          );
    });
  }
}

// Each tuft is a single instance. The curling blade tips move in broad
// waves with the same gusts that stir the traveller's scarf.
function grass(g, rng, wind) {
  const points = [],
    colors = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      r = 0.23 * rng(),
      x = r * cos(a),
      z = r * sin(a);
    const u = 0.041 * sin(a),
      v = -0.041 * cos(a);
    points.push(x - u, -0.01, z - v, x + u, -0.01, z + v, x * 1.51 + 0.09, 0.18 + rng() * 0.21, z * 1.51);
    colors.push(0.39, 0.56, 0.51, 0.49, 0.68, 0.53, 1.31, 1.34, 0.95);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = leafPaint(wind, true);
  const blades = new T.InstancedMesh(geo, mat, 12700);
  const pose = new T.Object3D(),
    col = new T.Color();
  const sage = new T.Color(0x6cb455),
    sun = new T.Color(0xd0dc5d);
  for (let i = 0; i < blades.count; i++) {
    const a = rng() * tau,
      r = 47.22 * sqrt(rng()),
      x = r * cos(a),
      z = r * sin(a);
    const t = tint(x, z);
    pose.position.set(x, 0, z);
    pose.scale.set(1, 0.55 + 0.53 * rng() + 0.38 * t, 1);
    pose.rotation.y = rng() * tau;
    pose.updateMatrix();
    blades.setMatrixAt(i, pose.matrix);
    blades.setColorAt(
      i,
      col
        .copy(sage)
        .lerp(sun, t)
        .multiplyScalar(0.79 + 0.3 * rng()),
    );
  }
  g.add(blades);
  return blades;
}

function leafPaint(wind, instanced) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  m.customProgramCacheKey = () => 'sky-grass:' + instanced;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.skyWind = wind;
    shader.vertexShader =
      'uniform vec3 skyWind;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      vec3 sprig = ${instanced ? '(instanceMatrix * vec4(transformed,1.)).xyz' : 'transformed'};
      float pulse = sin(sprig.x*.62+sprig.z*.43+skyWind.x*2.4);
      float bend = (.31+.21*pulse+skyWind.y*.46)*sprig.y*sprig.y;
      sprig.xz += vec2(bend, bend*.39);
      sprig.y *= skyWind.z;
      mvPosition = modelViewMatrix * vec4(sprig,1.);
      gl_Position = projectionMatrix * mvPosition;`,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal = normalize(mat3(viewMatrix) * vec3(0.,1.,0.));',
    );
  };
  return m;
}

// White stars, gentians and golden buttercups grow in little families.
function flowers(g, rng, wind) {
  const pos = [],
    rgb = [],
    idx = [];
  const white = new T.Color(0xfff9dd),
    amber = new T.Color(0xffb525),
    green = new T.Color(0x4a842d);
  const palette = [white, white, new T.Color(0xffdb34), new T.Color(0x768cff)];
  function vertex(x, y, z, c) {
    pos.push(x, y, z);
    rgb.push(c.r, c.g, c.b);
    return pos.length / 3 - 1;
  }
  for (let patch = 0; patch < 182; patch++) {
    const a = rng() * tau,
      r = 44 * sqrt(rng()),
      col = palette[patch % 4];
    for (let j = 0; j < 8; j++) {
      const d = 2.94 * rng(),
        x = r * cos(a) + d * cos(j * 2.4),
        z = r * sin(a) + d * sin(j * 2.4);
      const y = 0.24 + rng() * 0.28,
        size = 0.044 + rng() * 0.052;
      const foot = vertex(x - 0.014, 0, z, green);
      vertex(x + 0.014, 0, z, green);
      vertex(x, y, z, green);
      idx.push(foot, foot + 1, foot + 2);
      const middle = vertex(x, y + 0.016, z, amber);
      for (let k = 0; k < 10; k++) {
        const phi = (k * tau) / 10 + a,
          q = size * (k % 2 ? 1 : 0.43);
        const dx = q * cos(phi),
          dz = q * sin(phi);
        vertex(x + dx, y + 0.36 * q + 0.39 * dz, z + dz, col);
        idx.push(middle, middle + 1 + k, middle + 1 + ((k + 1) % 10));
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const heads = new T.Mesh(geo, leafPaint(wind, false));
  g.add(heads);
  return heads;
}

export function hangingMeadow(g, b, firs) {
  const rng = randomStream(7214);
  turf(b, firs, rng);
  for (const f of firs) roots(b, f, rng);
  const wind = { value: new T.Vector3() };
  let leaves, blooms;
  return (p, gust) => {
    const d = hypot(p.x - g.position.x, p.y - g.position.y, p.z - g.position.z);
    if (d < 138 && !leaves) {
      leaves = grass(g, rng, wind);
      blooms = flowers(g, rng, wind);
    }
    if (!leaves) return;
    leaves.visible = blooms.visible = d < 137 && p.y > g.position.y - 9;
    wind.value.set(p.time, gust || 0, min(1, max(0, (137 - d) / 42)));
  };
}
