import * as T from './three.js';
import { Scenery } from './scenery.js';
import { cloudLight } from './landscape.js';
import { dissolve } from './regions.js';
import { cel } from './cel.js';
import { randomStream, smooth } from './valley.js';
import { ascent, biome, glacier } from './highlands.js';

const { sin, cos, PI, max, min, hypot, floor, abs } = Math;
const tau = PI * 2,
  sides = [-1, 1];
const timber = 5,
  upright = 6,
  granite = 7;
const tar = 0x422934,
  iron = 0x363446,
  rust = 0xbf432b,
  ochre = 0xec9b47;
const spruce = 0x22515a,
  pine = 0xde9b61,
  bone = 0xffe4b3,
  ice = 0xa6cde6,
  frost = 0xe9f4ff;
const axle = new T.CylinderGeometry(1, 1, 1, 10),
  spike = new T.ConeGeometry(1, 1, 6);
const peg = new T.IcosahedronGeometry(1, 0);

function tube(b, x, y, z, r, length, color, rx = 0, tex = 0) {
  b.add(axle, x, y, z, r, length, r, color, tex, 0, 0, rx);
}

// A small family of irregular slate slabs with a flat bearing surface.
// The snow clings to the same fractures as the underlying stone.
function slate(seed) {
  const random = randomStream(seed);
  const ring = [];
  for (let i = 0; i < 9; i++) {
    const a = (tau * (i + 0.28 * random())) / 9;
    const r = 0.81 + 0.27 * random();
    ring.push([r * sin(a), r * cos(a), random()]);
  }
  function shell(levels) {
    const v = [],
      uv = [];
    function point(level, index) {
      const [radius, y, noise] = levels[level];
      const [x, z, q] = ring[index % 9];
      v.push(x * radius, y + noise * q, z * radius);
      uv.push(0.5 + 0.38 * x * radius, 0.5 + 0.38 * z * radius);
    }
    for (let j = 0; j < levels.length - 1; j++)
      for (let i = 0; i < 9; i++) {
        point(j, i);
        point(j + 1, i + 1);
        point(j + 1, i);
        point(j, i);
        point(j, i + 1);
        point(j + 1, i + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  }
  return [
    shell([
      [0, -1, 0],
      [0.78, -1, 0.18],
      [1, -0.43, 0.56],
      [0.9, 0.74, -0.27],
      [0.54, 0.91, 0.12],
      [0, 1, 0],
    ]),
    shell([
      [0.87, 0.46, -0.31],
      [0.956, 0.66, -0.36],
      [0.911, 0.91, -0.24],
      [0.65, 1.12, 0.12],
      [0, 1.24, 0],
    ]),
  ];
}

function stones() {
  const shapes = Array.from({ length: 9 }, (_, j) => slate(j * 433 + 723));
  const tints = [0x85888e, 0xab9f99, 0x7c7d8b, 0xb6abab, 0x6a6c7b, 0xb9927b];
  return function put(b, rng, x, y, z, w, h, d, frozen, yaw = rng() * tau) {
    const [rock, snow] = shapes[floor(rng() * shapes.length)];
    const tilt = (rng() - 0.5) * 0.123;
    b.add(rock, x, y, z, w, h, d, tints[floor(rng() * tints.length)], granite, tilt, yaw);
    if (frozen) b.add(snow, x, y, z, w, h, d, frost, 0, tilt, yaw);
  };
}

function cairn(b, rng, rock, frozen) {
  const scale = 0.81 + 0.31 * rng();
  let y = -0.143;
  for (let i = 0; i < 6; i++) {
    const r = (0.55 - 0.069 * i) * scale;
    const h = (0.16 - i * 0.012) * scale;
    const x = 0.051 * sin(4.43 * i),
      z = 0.054 * cos(1.65 * i);
    rock(b, rng, x, y + h, z, r, h, r * 0.819, frozen && i > 3);
    y += h * 1.69;
  }
  for (let i = 0; i < 5; i++) {
    const a = 0.51 + (tau * i) / 5,
      r = 0.12 + 0.093 * rng();
    rock(b, rng, 0.395 * cos(a), -0.033, 0.395 * sin(a), r, r * 0.76, r, frozen && i % 2 === 0);
  }
}

// Eight-point woven rose repeated over the door and cut into the waypost.
function rose(b, x, y, z, r) {
  tube(b, x, y, z, r, 0.068, tar, PI / 2);
  tube(b, x, y, z + 0.033, r * 0.925, 0.024, ochre, PI / 2);
  tube(b, x, y, z + 0.05, r * 0.824, 0.023, spruce, PI / 2);
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      t = i % 2 ? 0.89 : 1;
    const px = x + sin(a) * r * 0.42 * t,
      py = y + cos(a) * r * 0.42 * t;
    b.add(peg, px, py, z + 0.068, r * 0.132 * t, r * 0.373 * t, 0.033, i % 2 ? ochre : bone, 0, -a);
  }
  tube(b, x, y, z + 0.09, r * 0.129, 0.064, rust, PI / 2);
}

// A stepped woven diamond, warm selvedge and broken diagonal stitches.
// Bake the motif into a tiny mipmapped swatch for distant ridge views.
function pennantCloth() {
  const width = 256,
    height = 64,
    data = new Uint8Array(width * height * 4);
  const rng = randomStream(7301);
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const y = abs(j - 31.5),
        x = abs(i - 41);
      const border = y > 29 || (y < 25 && y > 22);
      const check = abs((i % 12) - 6) + abs(y - 26.5) * 1.9 < 3.2;
      const diamond = x * 1.39 + y;
      const cross = min(x, y) < 1.77 && max(x * 1.34, y) < 9.4;
      const arrow = abs(abs(i - 41) - 16.5 - abs(y - 15) * 0.475) < 1.4;
      const cut = x < 29 && (cross || arrow || abs(diamond - 14) < 2.23);
      const tint = cut || check ? 0xffe3a1 : border || arrow ? 0xff9a35 : 0xf53a25;
      const k = (j * width + i) * 4,
        luma = 0.879 + 0.102 * rng() + 0.017 * cos(j * PI);
      data[k] = (tint >> 16) * luma;
      data[k + 1] = ((tint >> 8) & 255) * luma;
      data[k + 2] = (tint & 255) * luma;
      data[k + 3] = 255;
    }
  const map = new T.DataTexture(data, width, height);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  map.generateMipmaps = map.needsUpdate = true;
  return map;
}
// Each piece is drawn once in the local space of the cairn. Advancing a
// tangent per segment keeps the cloth's length constant through a gust.
function streamers(scene, x, y, z) {
  const profiles = [
    [4.035, 2.91, 0.389, 0, 0xffffff],
    [3.72, 2.17, 0.163, 1.13, 0xffd599],
    [3.551, 1.518, 0.108, 2.63, 0xe5908a],
  ];
  const steps = 36,
    rows = 10,
    indices = [],
    colors = [],
    uv = [];
  const item = (steps + 1) * (rows + 1);
  for (let n = 0; n < profiles.length; n++) {
    for (let i = 0; i <= steps; i++)
      for (let j = 0; j <= rows; j++) {
        const index = n * item + i * (rows + 1) + j;
        const u = i / steps,
          v = j / rows;
        const c = new T.Color(profiles[n][4]);
        c.multiplyScalar((0.844 + 0.16 * sin(v * PI)) * (0.966 + 0.079 * u));
        colors.push(c.r, c.g, c.b);
        uv.push(n === 0 ? u : 0.317 + 0.68 * u, n === 2 ? 0.333 + v * 0.334 : v);
        if (!i || !j) continue;
        const end =
          steps - floor((0.43 - 0.43 * cos(v * tau)) * (n ? 6 : 9) + 2.85 * abs(sin(j * 13.2 + n * 4)));
        if (i > end) continue;
        indices.push(index - rows - 2, index - 1, index, index - rows - 2, index, index - rows - 1);
      }
  }
  const g = new T.BufferGeometry(),
    p = new T.BufferAttribute(new Float32Array(colors.length), 3);
  p.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', p);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.boundingSphere = new T.Sphere(new T.Vector3(1.2, 3.54, -0.22), 2.42);
  const mat = cel(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map: pennantCloth() }));
  const weight = { value: 0 };
  const flags = new T.Mesh(g, dissolve(mat, weight));
  flags.position.set(x, y, z);
  flags.castShadow = flags.receiveShadow = true;
  flags.visible = false;
  scene.add(flags);
  let previous = -Infinity;
  return (distanceSq, t, gust) => {
    weight.value = 1 - smooth(395, 474, Math.sqrt(distanceSq));
    flags.visible = weight.value > 0;
    // Only a few pixels at a distance. Keep the nearby folds full rate.
    if (!flags.visible || (distanceSq > 75 * 75 && t >= previous && t - previous < 0.067)) return;
    previous = t;
    for (let n = 0; n < profiles.length; n++) {
      const [anchor, length, width, phase] = profiles[n];
      let px = 0.093,
        py = anchor,
        pz = 0.018;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = 6.36 * t + phase - u * 10.53 + 0.67 * sin(t * 2.19);
        const flick = sin(a + 1.31) + 0.48 * cos(a * 2.18);
        const yaw = -0.24 + (0.261 + 0.45 * u) * sin(a) + 0.124 * flick;
        const slope = -0.367 + 0.452 * gust - 0.206 * u + 0.107 * sin(t * 2.38) + flick * (0.12 + 0.273 * u);
        if (i) {
          const dl = length / steps;
          px += dl * cos(yaw) * cos(slope);
          py += dl * sin(slope);
          pz += dl * sin(yaw) * cos(slope);
        }
        const roll = (0.15 + 0.45 * u) * sin(a + 0.42);
        for (let j = 0; j <= rows; j++) {
          const across = width * (j / rows - 0.5) * (1 - 0.25 * u);
          const lift = cos(roll) * across;
          const flutter = sin(roll) * across + 0.088 * width * sin((10 * j) / rows + a * 0.31);
          p.setXYZ(
            n * item + i * (rows + 1) + j,
            px - lift * sin(slope) * cos(yaw) - flutter * sin(yaw),
            py + lift * cos(slope),
            pz - lift * sin(slope) * sin(yaw) + flutter * cos(yaw),
          );
        }
      }
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
}

function summit(b, rng, rock) {
  const counts = [10, 9, 8, 7, 5, 4];
  let base = -0.24;
  for (let j = 0; j < counts.length; j++) {
    const n = counts[j],
      radius = 0.957 - 0.145 * j,
      h = 0.238 - 0.018 * j;
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n + 0.32 * j;
      const r = radius + 0.076 * (rng() - 0.5);
      rock(
        b,
        rng,
        r * sin(a),
        base + h + 0.045 * rng(),
        r * cos(a),
        (3.96 * radius) / n + 0.099,
        h + 0.044 * rng(),
        0.51 - 0.039 * j,
        j === 5 || rng() > 0.54,
        a,
      );
    }
    base += 1.52 * h;
  }
  for (let i = 0; i < 34; i++) {
    const a = tau * rng(),
      radius = 1.25 + 0.56 * rng(),
      r = 0.068 + 0.219 * rng();
    rock(b, rng, radius * sin(a), -0.026, radius * cos(a), r * 1.29, r * 0.78, r, rng() > 0.19);
  }
  // A split pine spar bound with forged iron straps and a leather lashing.
  b.add(new T.CylinderGeometry(0.121, 0.189, 3.33, 8), 0, 2.845, 0, 1, 1, 1, 0xbb7641, upright);
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6 + 0.09;
    b.box(
      0.128 * sin(a),
      2.438,
      0.128 * cos(a),
      0.056,
      0.84 + 0.93 * rng(),
      0.071,
      i % 2 ? 0x985c3d : 0x855134,
      upright,
      0.009,
      a,
    );
  }
  for (const y of [1.782, 2.84, 3.436, 4.283]) {
    tube(b, 0, y, 0, y < 3 ? 0.201 : 0.156, 0.082, iron);
    tube(b, 0, y + 0.038, 0, y < 3 ? 0.205 : 0.158, 0.013, ochre);
  }
  for (let i = 0; i < 5; i++) tube(b, 0, 3.622 + 0.123 * i, 0, 0.154, 0.107, i % 2 ? rust : 0xc8261a);
  for (let j = 0; j < 3; j++) tube(b, 0, 4.127 + 0.023 * j, 0, 0.153, 0.021, j % 2 ? pine : bone);
  b.add(spike, 0, 4.636, 0, 0.17, 0.298, 0.17, tar);
  b.add(peg, 0, 4.74, 0, 0.125, 0.174, 0.125, frost);
  // A second waymark points back to the pass. A split tip gives it a
  // recognizable silhouette through cloud without any floating label.
  for (const side of sides) {
    const y = side > 0 ? 2.147 : 2.524;
    b.at(0, y, 0, side > 0 ? -0.317 : 0.121, () => {
      const len = side > 0 ? 1.08 : 1.285;
      b.box(
        side * 0.5 * (len - 0.231),
        0,
        0.207,
        len + 0.231,
        0.273,
        0.101,
        side > 0 ? 0xb1653d : 0xce793f,
        timber,
      );
      b.box(side * len, 0, 0.207, 0.193, 0.193, 0.096, 0xc57a43, timber, PI / 4);
      b.box(side * 0.5 * (len - 0.257), 0.141, 0.198, len + 0.278, 0.048, 0.132, frost);
      b.beam([side * (len - 0.16), -0.087, 0.266], [side * (len - 0.048), 0, 0.266], 0.018, 0.044, bone);
      b.beam([side * (len - 0.16), 0.087, 0.266], [side * (len - 0.048), 0, 0.266], 0.018, 0.044, bone);
      // Carve both faces, so riders coming up from the north read it too.
      for (const d of sides) {
        b.beam([side * (len - 0.17), 0.082 * d, 0.147], [side * (len - 0.053), 0, 0.147], 0.019, 0.047, bone);
        b.box(side * (0.566 + 0.118 * d), 0, 0.147, 0.096, 0.096, 0.023, bone, 0, PI / 4);
      }
      b.box(side * 0.567, 0, 0.147, 0.121, 0.121, 0.023, rust, 0, PI / 4);
      for (const delta of [-0.072, 0.072]) tube(b, 0, delta, 0.261, 0.023, 0.038, iron, PI / 2);
      for (let i = 0; i < 3; i++) {
        const x = side * (0.293 + i * 0.197);
        b.box(x, 0, 0.262, 0.074, 0.074, 0.014, i === 1 ? rust : bone, 0, PI / 4);
      }
    });
  }

  // A little cast bell and wooden clapper suspended on two links.
  const bronze = 0xc6833e;
  const link = new T.TorusGeometry(0.044, 0.009, 6, 14);
  b.at(0, 0, 0, 0.121, () => {
    for (const x of [-0.861, -0.785, -0.748]) {
      const w = x === -0.785 ? 0.027 : 0.017;
      b.box(x, 2.523, 0.207, w, 0.381, 0.171, x === -0.785 ? pine : bone);
    }
    b.add(link, -0.788, 2.301, 0.205, 1, 1, 1, iron);
    b.add(link, -0.788, 2.235, 0.205, 1, 1, 1, iron, 0, PI / 2);
    b.add(new T.CylinderGeometry(0.082, 0.123, 0.196, 12), -0.788, 2.112, 0.206, 1, 1, 1, bronze);
    tube(b, -0.788, 2.189, 0.206, 0.097, 0.026, ochre);
    tube(b, -0.788, 2.034, 0.206, 0.139, 0.048, tar);
    tube(b, -0.788, 2.021, 0.206, 0.137, 0.025, ochre);
    b.ball(-0.788, 1.994, 0.206, 0.044, 0.057, 0.044, iron);
  });
  for (const y of [1.911, 1.944, 1.978]) tube(b, 0, y, 0, 0.179, 0.024, y === 1.944 ? pine : bone);
  b.box(0, 3.121, 0, 0.274, 0.232, 0.392, tar, timber);
  rose(b, 0, 3.118, 0.191, 0.319);
  b.at(0, 0, 0, PI, () => rose(b, 0, 3.118, 0.19, 0.296));
}

function windowFrame(b, light, x, y, z, w, h) {
  b.at(x, y, z, 0, () => {
    b.box(0, 0, 0, w + 0.22, h + 0.22, 0.123, tar);
    for (const s of sides) {
      b.box(s * (w + 0.082) * 0.5, 0, 0.082, 0.105, h + 0.17, 0.071, 0xf5d1a2, upright);
      b.box(0, s * (h + 0.081) * 0.5, 0.101, w + 0.27, 0.111, 0.14, bone, timber);
      b.box(0, s * h * 0.5, 0.134, w, 0.032, 0.036, ochre);
    }
    b.box(0, 0, 0.114, 0.038, h, 0.067, spruce);
    for (let i = -1; i <= 1; i += 2) b.box(0, (h * i) / 6, 0.112, w, 0.036, 0.067, spruce);
    b.box(0, -h * 0.5 - 0.105, 0.147, w + 0.321, 0.082, 0.254, tar, timber);
    b.box(0, -h * 0.5 - 0.049, 0.198, w + 0.299, 0.059, 0.16, frost);
    for (const s of sides) {
      for (let j = 0; j < 4; j++) {
        const len = 0.043 + 0.049 * abs(cos(j * 1.924 + s));
        b.add(
          spike,
          s * (w * 0.5 + 0.089 - j * 0.091),
          h * 0.5 + 0.112 - len * 0.5,
          0.18,
          0.018,
          len,
          0.024,
          ice,
          0,
          PI,
        );
      }
    }
    b.box(0, h * 0.5 + 0.139, 0.116, w + 0.256, 0.079, 0.134, frost);
  });
  const previous = light.origin;
  light.origin = b.origin;
  for (const s of sides)
    for (let j = -1; j <= 1; j++) {
      const px = x + s * w * 0.25,
        py = y + (j * h) / 3;
      // The recessed outer corners of each pane hold a darker amber wash.
      light.shade = (_, normal, v) => 0.553 + 0.436 * (1 - v);
      light.box(px, py, z + 0.084, w * 0.49, h * 0.31, 0.025, j > 0 ? 0xffbe66 : 0xffde8b);
      light.shade = null;
      light.box(
        px - s * 0.01,
        py - 0.016,
        z + 0.097,
        w * 0.403,
        h * 0.201,
        0.008,
        j > 0 ? 0xffc668 : 0xffdd8b,
      );
      light.box(px - s * 0.143, py + 0.021, z + 0.105, 0.019, 0.113, 0.008, 0xffebb4, 0, -0.455);
      light.box(px - s * 0.143 + 0.042, py + 0.021, z + 0.105, 0.012, 0.081, 0.008, 0xffefb9, 0, -0.455);
    }
  light.origin = previous;
}

function hut(b, light, rng, rock) {
  const width = 3.08,
    depth = 2.025;
  b.box(0, 1.251, 0, 6.1, 3.04, 4.03, tar);
  b.box(0, 0.184, 0, 6.27, 0.681, 4.178, 0x998e86, 2);
  for (const s of sides) {
    b.at(0, 0, 0, s > 0 ? 0 : PI, () => {
      for (let i = 0; i < 24; i++) {
        const y = 0.547 + i * 0.193;
        const width = min(3.175, (5.182 - y) / 0.763);
        if (width <= 0) break;
        b.box(
          0,
          y,
          depth,
          width * 2,
          0.183,
          0.142,
          i % 3 === 0 ? 0x934129 : i % 3 === 1 ? 0xad532d : 0x993827,
          timber,
        );
      }
      b.box(0, 0.513, 2.108, 6.46, 0.126, 0.129, 0x5c3e30, timber);
      b.box(0, 2.734, 2.094, 6.54, 0.179, 0.19, tar, timber);
      b.box(0, 2.807, 2.239, 6.49, 0.06, 0.157, pine, timber);
      b.box(0, 3.788, 2.111, 0.195, 2.074, 0.18, pine, upright);
      b.box(0, 3.624, 2.154, 3.466, 0.179, 0.19, pine, timber);
      b.box(0, 3.553, 2.176, 3.67, 0.056, 0.178, tar, timber);
      for (const d of sides) {
        b.beam([0.214 * d, 3.61, 2.143], [1.3 * d, 2.718, 2.143], 0.185, 0.13, pine);
        b.beam([2.784 * d, 2.73, 2.158], [1.61 * d, 3.593, 2.158], 0.144, 0.127, pine);
        for (const x of [1.36, 2.64]) tube(b, d * x, 2.718, 2.273, 0.035, 0.068, iron, PI / 2);
        b.box(d * 3.018, 1.584, 2.088, 0.224, 2.397, 0.244, pine, upright);
        b.box(d * 3.039, 0.591, 2.118, 0.27, 0.209, 0.269, tar, timber);
      }
      rose(b, 0, 3.611, 2.282, 0.437);
    });
    b.at(0, 0, 0, (s * PI) / 2, () => {
      for (let i = 0; i < 13; i++) {
        b.box(0, 0.547 + i * 0.193, width, 4.36, 0.183, 0.122, i % 2 ? 0x9e4429 : 0xa9522e, timber);
      }
      for (const d of sides) b.box(d * 1.948, 1.58, width + 0.051, 0.216, 2.46, 0.19, pine, upright);
      windowFrame(b, light, 0, 1.67, width + 0.056, 1.05, 0.915);
      b.box(0, 0.503, width + 0.121, 4.39, 0.125, 0.145, tar, timber);
    });
  }
  for (const s of sides) {
    windowFrame(b, light, s * 1.831, 1.673, 2.105, 1.053, 1.155);
    b.at(0, 0, 0, PI, () => windowFrame(b, light, s * 1.206, 1.685, 2.105, 1.138, 0.912));
    for (const j of sides) {
      const x = s * 1.831 + j * 0.84;
      for (let i = -1; i <= 1; i++)
        b.box(x + i * 0.132, 1.668, 2.173, 0.127, 1.297, 0.087, i === 0 ? 0x296566 : spruce, upright);
      for (const y of [1.181, 2.172]) b.box(x, y, 2.228, 0.418, 0.081, 0.062, 0x337275, timber);
      b.beam([x - 0.16 * j, 1.21, 2.239], [x + 0.16 * j, 2.102, 2.239], 0.051, 0.063, 0x49847d);
    }
  }
  // Deep-set plank door with a brass latch and a glazed diamond.
  b.box(0, 1.352, 2.184, 1.286, 2.395, 0.185, tar);
  for (let i = -3; i <= 3; i++)
    b.box(i * 0.158, 1.31, 2.283, 0.151, 2.21, 0.083, i % 2 ? 0x276165 : spruce, upright);
  for (const s of sides) b.box(0.622 * s, 1.312, 2.283, 0.154, 2.332, 0.196, bone, upright);
  b.box(0, 2.464, 2.293, 1.647, 0.178, 0.229, bone, timber);
  b.box(0, 2.573, 2.294, 1.719, 0.079, 0.31, frost);
  b.box(0, 1.864, 2.341, 0.488, 0.488, 0.078, tar, 0, PI / 4);
  b.box(0, 1.864, 2.371, 0.422, 0.422, 0.064, pine, 0, PI / 4);
  light.box(0, 1.864, 2.406, 0.347, 0.347, 0.025, 0xffcb67, 0, PI / 4);
  for (const y of [0.551, 2.239]) {
    b.box(-0.331, y, 2.337, 0.495, 0.052, 0.057, iron);
    tube(b, -0.515, y, 2.352, 0.042, 0.13, iron);
    tube(b, -0.168, y, 2.368, 0.018, 0.018, ochre, PI / 2);
  }
  b.box(0.414, 1.121, 2.341, 0.114, 0.224, 0.067, iron);
  b.ball(0.414, 1.17, 2.422, 0.069, 0.07, 0.07, ochre);
  b.box(0, 0.043, 2.457, 1.781, 0.257, 0.58, 0xa89a89, granite);
  b.box(0, 0.161, 2.339, 1.518, 0.098, 0.339, tar, timber);

  // Cantilever the eaves, then tuck individual drifts and clear icicles
  // under the snow cap. Their spacing follows the roof battens.
  const angle = Math.atan(0.762),
    ridge = 5.149;
  for (const s of sides) {
    const reach = 3.736,
      h = ridge - reach * 0.381;
    const length = reach / cos(angle);
    b.box(s * reach * 0.5, h, 0, length, 0.198, 5.562, tar, timber, -s * angle);
    b.box(s * (reach * 0.5 + 0.038), h + 0.198, 0, length + 0.048, 0.305, 5.728, ice, 0, -s * angle);
    b.box(s * (reach * 0.5 + 0.069), h + 0.297, 0, length + 0.049, 0.233, 5.741, frost, 0, -s * angle);
    for (const d of sides) {
      const z = d * 2.823;
      b.beam([s * 3.804, 2.207, z], [-s * 0.292, 5.353, z], 0.149, 0.241, 0x733f2d);
      b.beam([s * 3.809, 2.177, z + 0.086 * d], [-s * 0.271, 5.323, z + 0.086 * d], 0.073, 0.062, bone);
      b.box(0.17 * s, 5.241, z + 0.146 * d, 0.273, 0.274, 0.081, rust, 0, PI / 4);
      for (let j = 0; j < 8; j++) {
        const x = s * (0.326 + j * 0.475);
        b.add(
          peg,
          x,
          ridge + 0.422 - 0.762 * abs(x),
          z,
          0.284 + 0.151 * rng(),
          0.086 + 0.046 * rng(),
          0.102,
          frost,
          0,
          -s * angle,
        );
      }
    }
    b.box(s * 3.619, 2.258, 0, 0.143, 0.19, 5.742, pine, timber);
    for (let i = -5; i <= 5; i++) {
      b.beam([s * 2.92, 2.729, i * 0.514], [s * 3.706, 2.141, i * 0.514], 0.148, 0.147, tar);
      b.add(peg, s * 3.851, 2.546, i * 0.518, 0.116, 0.084 + 0.119 * rng(), 0.274 + 0.161 * rng(), frost);
    }
    for (let i = 0; i < 39; i++) {
      const len = 0.116 + rng() ** 2 * 0.566;
      b.add(
        spike,
        s * (3.82 + 0.046 * rng()),
        2.43 - len * 0.5,
        -2.738 + i * 0.143 + 0.08 * rng(),
        0.029 + 0.034 * rng(),
        len,
        0.038,
        i % 3 ? ice : frost,
        0,
        PI + 0.031 * rng(),
      );
    }
  }
  b.box(0, ridge + 0.251, 0, 0.391, 0.379, 5.735, frost);
  b.box(0, ridge + 0.413, 0, 0.232, 0.094, 5.718, frost);
  // Stone flue and a little iron hood.
  b.box(1.176, 5.056, -0.823, 0.692, 1.927, 0.779, 0x9d8d84, 2);
  b.box(1.176, 5.929, -0.823, 0.833, 0.178, 0.905, tar, timber);
  b.box(1.176, 6.045, -0.823, 0.84, 0.106, 0.916, frost);
  tube(b, 1.176, 6.223, -0.823, 0.192, 0.332, iron);
  b.add(spike, 1.176, 6.438, -0.823, 0.346, 0.238, 0.346, iron);
  b.add(spike, 1.176, 6.508, -0.823, 0.291, 0.222, 0.291, frost);
  // Fuel laid up against the wall. Cut ends catch the light.
  for (let i = 0; i < 5; i++)
    for (let j = i; j < 11; j++) {
      const x = -2.873 + 0.218 * j - 0.109 * i + 0.016 * (rng() - 0.5),
        y = 0.137 + 0.185 * i + 0.014 * (rng() - 0.5);
      const len = 0.406 + 0.147 * rng();
      tube(b, x, y, 2.369, 0.106, len, 0x6f412a, PI / 2, timber);
      tube(b, x, y, 2.371 + len * 0.5, 0.084, 0.009, pine, PI / 2);
      tube(b, x + 0.018 * (rng() - 0.5), y, 2.376 + len * 0.5, 0.025 + 0.019 * rng(), 0.01, 0xb1693d, PI / 2);
    }
  b.box(-1.813, 1.021, 2.428, 2.332, 0.075, 0.632, tar, timber);
  b.box(-1.813, 1.078, 2.448, 2.29, 0.063, 0.661, frost);
  for (const s of sides) {
    // Paired skis, with bent tips and contrasting bindings.
    const x = 2.499 + 0.125 * s;
    b.beam([x + 0.127, 0.023, 2.765], [x - 0.086, 1.977, 2.469], 0.068, 0.149, pine);
    b.beam([x - 0.086, 1.977, 2.469], [x - 0.131, 2.202, 2.531], 0.071, 0.119, rust);
    b.add(peg, x - 0.131, 2.2, 2.529, 0.067, 0.089, 0.044, rust);
    b.box(x + 0.01, 1.118, 2.659, 0.17, 0.214, 0.061, tar, 0, 0.101, 0, -0.139);
    b.box(x + 0.01, 1.139, 2.689, 0.176, 0.047, 0.044, ochre, 0, 0.101, 0, -0.139);
    b.box(1.556 + 0.487 * s, 0.223, 2.566, 0.142, 0.467, 0.391, tar, upright);
  }
  for (const z of [2.425, 2.67]) b.box(1.556, 0.464, z, 1.403, 0.102, 0.221, pine, timber);

  // Carved lintel, forged studs and a copper lantern on the porch.
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const x = s * (0.652 + 0.384 * i);
      b.box(x, 2.734, 2.193, 0.068, 0.068, 0.041, i % 2 ? pine : bone, 0, PI / 4);
      b.box(x + 0.119 * s, 2.734, 2.193, 0.032, 0.032, 0.041, pine, 0, PI / 4);
    }
    for (const y of [0.287, 0.789, 1.39, 2.241]) {
      tube(b, 0.621 * s, y, 2.389, 0.025, 0.032, tar, PI / 2);
      tube(b, 3.019 * s, y + 0.226, 2.221, 0.025, 0.041, iron, PI / 2);
    }
    b.beam([0.278 * s, 3.402, 2.223], [1.114 * s, 2.774, 2.223], 0.032, 0.049, 0x864927);
    for (let i = 0; i < 7; i++) {
      const x = 0.158 + i * 0.527;
      const y = ridge - 0.762 * x;
      tube(b, x * s, y - 0.076, 2.929, 0.032, 0.078, iron, PI / 2);
    }
    b.box(0.17 * s, 5.241, 2.996, 0.145, 0.145, 0.043, pine, 0, PI / 4);
    b.box(0.17 * s, 5.241, 3.019, 0.056, 0.056, 0.017, tar, 0, PI / 4);
  }
  b.at(3.013, 2.341, 2.278, 0, () => {
    b.box(0, 0.057, 0, 0.134, 0.316, 0.153, tar, timber);
    b.box(0, 0.128, 0.142, 0.105, 0.103, 0.505, iron);
    b.beam([0, -0.109, 0.025], [0, 0.111, 0.258], 0.045, 0.032, iron);
    tube(b, 0, 0.015, 0.344, 0.023, 0.212, iron);
    b.add(spike, 0, -0.121, 0.344, 0.184, 0.183, 0.184, iron);
    tube(b, 0, -0.213, 0.344, 0.163, 0.038, ochre);
    tube(b, 0, -0.48, 0.344, 0.142, 0.073, iron);
    b.add(peg, 0, -0.536, 0.344, 0.052, 0.073, 0.052, ochre);
    for (const s of sides)
      for (const d of sides) tube(b, 0.089 * s, -0.332, 0.345 + 0.091 * d, 0.016, 0.249, iron);
  });
  light.box(3.013, 2.007, 2.622, 0.179, 0.225, 0.174, 0xffd772);
  // Weather keeps the pile irregular. A couple of split logs on top
  // are within reach of the door when the wind fills the hollow.
  for (let i = 0; i < 2; i++) {
    const x = -2.17 + i * 0.337;
    tube(b, x, 1.219, 2.459, 0.104, 0.49, tar, PI / 2, timber);
    tube(b, x, 1.219, 2.707, 0.088, 0.011, pine, PI / 2);
  }
  for (let i = 0; i < 3; i++)
    b.box(2.488, 1.405 + 0.036 * i, 2.562, 0.447, 0.028, 0.157, i === 1 ? pine : bone);
  for (let i = 0; i < 24; i++) {
    const x = (rng() - 0.5) * 6.74,
      z = (rng() - 0.5) * 4.422;
    if (i < 12) rock(b, rng, x, -0.018, -2.262 - rng() * 0.183, 0.59, 0.245, 0.415, true);
    else rock(b, rng, i % 2 ? 3.222 : -3.222, -0.023, z, 0.396, 0.232, 0.591, true);
  }
}

// Point sprites stay in world coordinates as the camera moves, fading out
// before a wrap. Gust velocity is integrated, never multiplied by absolute
// time, so a blast cannot teleport a flake across the screen.
function weather(scene, height, chimney) {
  const falling = 2240,
    grains = 132,
    puffs = 18,
    total = falling + grains + puffs;
  const rng = randomStream(607),
    shape = new T.BufferGeometry();
  const xyz = new T.BufferAttribute(new Float32Array(total * 3), 3);
  const motion = new T.BufferAttribute(new Float32Array(total * 4), 4);
  for (let i = 0; i < total; i++) {
    const kind = i < falling ? 0 : i < falling + grains ? (i % 6 === 0 ? 1.3 : 1) : 2;
    xyz.setXYZ(i, (rng() - 0.5) * 43, rng() * 23, (rng() - 0.5) * 43);
    motion.setXYZW(i, kind, kind === 2 ? (i - falling - grains) / puffs : rng(), rng(), rng());
  }
  xyz.setUsage(T.DynamicDrawUsage);
  shape.setAttribute('position', xyz);
  shape.setAttribute('motion', motion);
  const uniforms = {
    snow: { value: 0 },
    sweep: { value: 0 },
    time: { value: 0 },
    gust: { value: 0 },
    center: { value: new T.Vector2() },
    pixels: { value: 760 },
    chimney: { value: chimney },
  };
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 motion;
      uniform float snow,sweep,time,gust,pixels;
      uniform vec3 chimney;
      uniform vec2 center;
      varying vec3 signal;
      varying vec2 drift;
      void main(){
        float kind=motion.x;
        float seed=motion.y;
        float opacity=0.,diameter=.01;
        float phase=seed*6.2832+time*(1.9+1.42*motion.w);
        float glint=pow(.5+.5*sin(phase*1.4),18.);
        vec3 pos=position;
        drift=vec2(0.);
        if(kind<.5){
          vec3 span=vec3(43.,23.,43.);
          float x=sweep*(.8+.48*motion.w);
          pos.x+=x+.22*sin(phase);
          pos.z+=-.24*x+.32*cos(phase*.731);
          pos.y+=-time*(.514+.94*motion.z)+.19*sin(phase*.864);
          vec3 rel=mod(pos-cameraPosition+span*.5,span)-span*.5;
          pos=cameraPosition+rel;
          float dist=length(rel);
          float range=(1.-smoothstep(13.,21.,dist))*(1.-smoothstep(8.,11.45,abs(rel.y)));
          diameter=.015+.021*seed+.028*glint;
          opacity=snow*range*smoothstep(1.17,3.4,dist)*(.45+.44*seed+.17*gust);
        }else if(kind<1.5){
          float sparkle=pow(.5+.5*sin(phase*2.5),19.);
          glint=sparkle;
          float d=length(pos-cameraPosition);
          opacity=snow*(.25+sparkle*.54+gust*.22)*smoothstep(.8,2.7,d)*(1.-smoothstep(10.,16.,d));
          diameter=.029+.088*sparkle;
          if(kind>1.1){
            vec2 screen=(mat3(viewMatrix)*vec3(1.,.041,-.24)).xy;
            float face=length(screen);
            drift=screen*vec2(1.,-1.)/max(.001,face);
            diameter=.89+1.38*motion.w;
            // A low brush of powder lifts from the drift as wind peaks.
            opacity=.219*gust*face*snow*smoothstep(.43,.79,sin(phase*.41))*
              smoothstep(2.,4.8,d)*(1.-smoothstep(12.,19.,d));
          }
          opacity*=1.-smoothstep(12.,16.9,length(pos.xz-center));
        }else{
          float life=fract(seed+time*.27);
          pos=chimney+vec3(life*(1.85+gust*1.3)+.159*sin(phase),
            life*2.89,life*(-.32+motion.z*.146)+.11*cos(phase));
          diameter=.42+1.21*life;
          opacity=.18*smoothstep(.0,.136,life)*(1.-smoothstep(.22,1.,life));
          glint=0.;
        }
        vec4 eye=viewMatrix*vec4(pos,1.);
        float px=diameter*pixels*projectionMatrix[1][1]/max(.1,-eye.z);
        opacity*=smoothstep(.37,1.35,px);
        gl_PointSize=clamp(px,1.,kind>1.1?190.:9.);
        gl_Position=projectionMatrix*eye;
        signal=vec3(opacity,glint,kind);
      }
    `,
    fragmentShader: `
      varying vec3 signal;
      varying vec2 drift;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r=length(p);
        float alpha=1.-smoothstep(.09,.93,r);
        float a=signal.x;
        if(signal.z>1.5){
          gl_FragColor=vec4(.78,.81,.91,a*alpha);
        }else if(signal.z>1.1){
          float u=dot(p,drift);
          float v=dot(p,vec2(-drift.y,drift.x))+.025*cos(u*7.);
          float h=abs(v)*(.79-.267*u);
          float vane=1.-smoothstep(.12,.94,length(vec2(u,6.39*h)));
          float wisps=1.-smoothstep(.015,.27,abs(u-.189)+11.*abs(v-.096));
          gl_FragColor=vec4(.76,.905,1.,a*(vane+wisps*.56));
        }else{
          float star=(1.-smoothstep(.01,.129,min(abs(p.x),abs(p.y))))*(1.-smoothstep(.16,1.,r));
          gl_FragColor=vec4(.97,.994,1.,a*max(alpha,star*signal.y));
        }
        #include <colorspace_fragment>
      }
    `,
  });
  const points = new T.Points(shape, mat);
  points.frustumCulled = false;
  points.visible = false;
  points.renderOrder = 4;
  const viewport = new T.Vector2();
  points.onBeforeRender = (renderer) => {
    uniforms.pixels.value = renderer.getDrawingBufferSize(viewport).y * 0.5;
  };
  scene.add(points);
  let sweep = 0;
  return (p, dt, time, gust, nearHut) => {
    const altitude = smooth(144, 191, p.y);
    const icefield = p.y > 82 && p.y < 191 ? smooth(0.26, 0.67, glacier(p.x, p.z)) * smooth(82, 105, p.y) : 0;
    const snow = max(altitude, 0.519 * icefield);
    points.visible = nearHut || snow > 0;
    if (!points.visible) return;
    sweep += dt * (1.03 + gust * 3.47);
    uniforms.center.value.set(p.x, p.z);
    uniforms.sweep.value = sweep;
    uniforms.snow.value = snow;
    uniforms.time.value = time;
    uniforms.gust.value = gust;
    if (!snow) shape.setDrawRange(falling + grains, puffs);
    else {
      shape.setDrawRange(0, falling + grains + (nearHut ? puffs : 0));
      // Wind catches powder along the surface. Lift the leading edge
      // over ridges and settle it back onto the snow as the gust passes.
      for (let i = falling; i < falling + grains; i++) {
        const phase = motion.getY(i) * tau;
        const dx = motion.getZ(i) * 34 + sweep * (1.2 + motion.getW(i));
        const dz = phase * 9 - dx * 0.24;
        const x = dx - 34 * floor((dx - p.x + 17) / 34);
        const z = dz - 34 * floor((dz - p.z + 17) / 34);
        const lift = 0.5 + 0.5 * sin(time * 2.15 + phase + sin(dx * 0.59));
        const y = height(x, z) + 0.028 + lift * lift * (0.084 + gust * 0.76);
        xyz.setXYZ(i, x, y, z);
      }
      xyz.clearUpdateRanges();
      xyz.addUpdateRange(falling * 3, grains * 3);
      xyz.needsUpdate = true;
    }
  };
}

// Decals have their own tiny 3 x 5 grid. Sampling the actual terrain
// diagonal keeps the heels pressed into snow on sharp changes of grade.
function tracks(scene, height) {
  const count = 84,
    cols = 3,
    rows = 5,
    n = (cols + 1) * (rows + 1),
    indices = [];
  const geometry = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(n * count * 3), 3);
  const uv = new T.BufferAttribute(new Float32Array(n * count * 2), 2);
  const moment = new T.BufferAttribute(new Float32Array(n * count * 2), 2);
  for (let i = 0; i < n * count; i++) {
    const j = i % (cols + 1),
      k = floor((i % n) / (cols + 1));
    uv.setXY(i, j / cols, k / rows);
    moment.setXY(i, -50, 0);
    if (j && k) indices.push(i - cols - 2, i - 1, i, i - cols - 2, i, i - cols - 1);
  }
  geometry.setAttribute('position', pos.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('uv', uv);
  geometry.setAttribute('moment', moment.setUsage(T.DynamicDrawUsage));
  geometry.setIndex(indices);
  const uniforms = { time: { value: 0 } };
  const material = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    uniforms,
    vertexShader: `
      uniform float time;
      attribute vec2 moment;
      varying vec4 v;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float life=time-moment.x;
        float opacity=(1.-smoothstep(13.,22.,life))*(1.-smoothstep(15.,30.,-eye.z));
        v=vec4(2.*uv-1.,opacity,moment.y);
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: `
      varying vec4 v;
      void main(){
        vec2 q=v.xy;
        float d;
        if(v.w<.5){
          float sole=length(vec2(q.x*(1.524-.14*q.y),(q.y-.286)*1.776));
          float heel=length(max(abs(q-vec2(0.,-.493))-vec2(.223,.104),vec2(.0))*vec2(2.939,5.68));
          d=min(sole,heel);
        }else{
          d=max(length(vec2(q.x*1.334,q.y*1.256)), -q.y*2.38-.062);
        }
        float shade=(1.-smoothstep(.79,.966,d));
        vec3 ink=mix(vec3(.147,.27,.423),vec3(.29,.49,.66),.5+.5*q.y);
        float alpha=.438*shade;
        if(v.w>.5)alpha*=.39+.61*smoothstep(.391,.714,d);
        else{
          float tread=abs(fract(q.y*4.38-.409*abs(q.x))-.5);
          alpha*=1.-.296*(1.-smoothstep(.066,.158,tread))*(1.-smoothstep(.51,.91,d));
        }
        alpha+=.247*smoothstep(.81,1.04,d)*(1.-smoothstep(1.04,1.27,d));
        gl_FragColor=vec4(mix(ink,vec3(1.),smoothstep(.866,1.012,d)),alpha*v.z);
        #include <colorspace_fragment>
      }
    `,
  });
  material.forceSinglePass = true;
  const prints = new T.Mesh(geometry, material);
  prints.frustumCulled = false;
  prints.visible = false;
  scene.add(prints);
  let next = 0,
    latest = -50,
    prevStep = -1,
    side = 1,
    prevX = Infinity,
    prevZ = Infinity;
  function stamp(p, time, hoof, sign, forward) {
    const a = sin(p.yaw),
      b = cos(p.yaw);
    const w = hoof ? 0.131 : 0.107,
      d = hoof ? 0.153 : 0.196;
    const x = p.x + b * sign * (hoof ? 0.174 : 0.099) + a * forward;
    const z = p.z + a * sign * (hoof ? 0.174 : 0.099) - b * forward;
    for (let i = 0; i < n; i++) {
      const u = ((i % (cols + 1)) / cols - 0.5) * 2 * w,
        v = (floor(i / (cols + 1)) / rows - 0.5) * 2 * d;
      const px = x + b * u + a * v,
        pz = z + a * u - b * v;
      pos.setXYZ(next * n + i, px, height(px, pz) + 0.005, pz);
      moment.setXY(next * n + i, time, hoof ? 1 : 0);
    }
    pos.needsUpdate = moment.needsUpdate = true;
    latest = time;
    prevX = p.x;
    prevZ = p.z;
    next = (next + 1) % count;
  }
  return (p, time, phase, hoof, horsePhase) => {
    if (time < latest) {
      latest = -50;
      prevStep = -1;
      prevX = prevZ = Infinity;
      for (let i = 0; i < moment.count; i++) moment.setX(i, -50);
      moment.needsUpdate = true;
    }
    if (p.y < 150) {
      prints.visible = false;
      return;
    }
    if (p.grounded && p.speed > 0.55 && biome(p.x, p.z, p.y) === 'snow') {
      const moved = hypot(p.x - prevX, p.z - prevZ);
      if (p.mounted) {
        if (hoof && moved > 0.23) {
          // Diagonal hoof pairs land together in a trot. In the gallop
          // the hind pair precedes the fore pair, splitting all four.
          const q = horsePhase ?? (side > 0 ? 0.01 : 0.53);
          if (p.speed < 3.54) {
            side = q < 0.483 ? -1 : 1;
            const front = (q > 0.205 && q < 0.481) || q > 0.697;
            stamp(p, time, true, side, front ? 1.02 : -0.29);
          } else if (p.speed < 5.83) {
            side = q < 0.256 || q > 0.786 ? -1 : 1;
            stamp(p, time, true, side, -0.29);
            stamp(p, time, true, -side, 1.02);
          } else {
            const front = q > 0.294;
            side = q < 0.128 || (front && q < 0.47) ? -1 : 1;
            stamp(p, time, true, side, front ? 1.02 : -0.29);
            if (q > 0.189 && !front) stamp(p, time, true, -side, 1.02);
          }
        }
      } else if (!p.mount) {
        const step =
          phase === undefined ? (moved > 0.91 ? (prevStep === 0 ? 1 : 0) : prevStep) : floor(phase * 2);
        if (prevStep !== step && moved > 0.187) {
          stamp(p, time, false, step === 1 ? -1 : 1, 0.391 + 0.112 * (p.slope || 0));
          prevStep = step;
        }
      }
    }
    prints.visible = time - latest < 22;
    uniforms.time.value = time;
  };
}

export function alpineDetails(scene, height, colliders, shared, atlas, regions) {
  const warm = new T.MeshBasicMaterial({ vertexColors: true });
  const rock = stones();
  const rng = randomStream(6537);
  // Keep the front visible from the glacier and the far corner clear
  // of the outward bend in the riding trail.
  const lodge = { x: 114, z: -945.4, yaw: -1.14 };
  const [sx, sz] = ascent[ascent.length - 1];
  const sy = height(sx, sz);
  function place(
    b,
    x,
    z,
    yaw,
    range,
    label,
    material = cel(new T.MeshLambertMaterial({ vertexColors: true, map: atlas })),
  ) {
    const group = new T.Group();
    group.position.set(x, height(x, z), z);
    group.rotation.y = yaw;
    group.name = label;
    if (material !== warm) cloudLight(material, shared);
    b.stream(regions, group, material, {
      x,
      z,
      full: range,
      fade: range * 0.2,
      shadow: material === warm ? 0 : Infinity,
    });
    scene.add(group);
    return group;
  }
  const stonework = new Scenery();
  summit(stonework, rng, rock);
  place(stonework, sx, sz, 0.221, 395, 'Nordhorn summit');
  colliders.rock(sx, sz, 1.34, 1.61);
  colliders.box(sx, sz, 0.171, 0.173, 0.221, 4.78, 'post');
  const fly = streamers(scene, sx, sy, sz);
  const shelter = new Scenery(),
    light = new Scenery();
  hut(shelter, light, rng, rock);
  const building = place(shelter, lodge.x, lodge.z, lodge.yaw, 487, 'Icefield Hut');
  place(light, lodge.x, lodge.z, lodge.yaw, 356, 'Hut windows', warm);
  const local = (x, z, w, d, h, type = 'house') => {
    const a = cos(lodge.yaw),
      b = sin(lodge.yaw);
    colliders.box(lodge.x + a * x + b * z, lodge.z + a * z - b * x, w, d, lodge.yaw, h, type);
  };
  local(0, 0, 3.22, 2.198, 5.412);
  local(-1.821, 2.419, 1.16, 0.335, 1.092, 'wood');
  local(1.746, 2.441, 0.99, 0.341, 0.54, 'wood');
  local(2.5, 2.527, 0.241, 0.141, 2.23, 'wood');
  building.updateMatrix();
  const chimney = new T.Vector3(1.176, 6.329, -0.823).applyMatrix4(building.matrix);
  for (let i = 1; i < ascent.length - 1; i++) {
    const [x, z] = ascent[i];
    if (hypot(x - lodge.x, z - lodge.z) < 20) continue;
    const a = ascent[i - 1],
      c = ascent[i + 1];
    const dx = c[0] - a[0],
      dz = c[1] - a[1];
    const s = ((i % 3 === 1 ? -1 : 1) * 3.2) / hypot(dx, dz);
    const px = x - dz * s,
      pz = z + dx * s;
    const b = new Scenery();
    const frozen = biome(px, pz, height(px, pz));
    cairn(b, rng, rock, frozen === 'snow' || frozen === 'ice');
    // Painted winter stakes remain visible above the snow at each bend.
    if (frozen === 'snow' || frozen === 'ice') {
      tube(b, 0, 1.21, 0, 0.048, 2.55, tar, 0, upright);
      tube(b, 0, 2.25, 0, 0.057, 0.64, 0xe33d1e);
      tube(b, 0, 2.36, 0, 0.061, 0.11, bone);
      tube(b, 0, 2.08, 0, 0.061, 0.075, ochre);
      b.add(spike, 0, 2.65, 0, 0.076, 0.18, 0.076, frost);
      colliders.box(px, pz, 0.054, 0.054, 0, 2.74, 'post');
    }
    place(b, px, pz, 0, 148, 'Trail cairn');
    colliders.rock(px, pz, 0.444, 1.104);
  }
  const wind = weather(scene, height, chimney);
  const prints = tracks(scene, height);
  return (p, dt, time, gust = shared?.gust?.value || 0, phase, hoof, horsePhase) => {
    fly((sx - p.x) ** 2 + (sz - p.z) ** 2, time, gust);
    wind(p, dt, time, gust, (lodge.x - p.x) ** 2 + (lodge.z - p.z) ** 2 < 127 * 127);
    prints(p, time, phase, hoof, horsePhase);
  };
}
