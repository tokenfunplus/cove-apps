import * as T from './three.js';
import { cel } from './cel.js';
import { shoreBirches } from './timber.js';
import { randomStream } from './valley.js';

const { cos, sin, PI } = Math;
const vec = (x, y, z) => new T.Vector3(x, y, z);

// The colour of a clump comes from its position in the crown. These
// brush marks give individual leaves a midrib and two differently lit faces.
function foliage(mode) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = mode === 'spruce' ? 512 : mode === 'needles' ? 384 : 256;
  const c = canvas.getContext('2d'),
    rand = randomStream(102);
  const gray = (n) => 'rgb(' + n + ' ' + n + ' ' + n + ')';
  function stroke(x, y, u, v, r, luma) {
    c.lineWidth = r;
    c.strokeStyle = gray(luma);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + u, y + v);
    c.stroke();
  }
  function blade(x, y, u, v, r, l) {
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v, u));
    const d = Math.hypot(u, v);
    for (const side of [-1, 1]) {
      c.fillStyle = gray(l + side * 16);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(d * 0.28, r * side, d * 0.62, r * side * 0.61);
      c.lineTo(d, 0);
      c.quadraticCurveTo(d * 0.52, -side * 1.2, 0, 0);
      c.fill();
    }
    if (r > 6) stroke(0, 0, d * 0.76, 0, 1.25, l + 37);
    c.restore();
  }
  if (mode === 'leaves') {
    for (let i = 0; i < 27; i++) {
      const a = i * 2.4 + rand() * 0.4,
        r = 46 + Math.sqrt(rand()) * 55;
      const x = 128 + cos(a) * r,
        y = 128 + sin(a) * r;
      stroke(128, 130, x - 128, y - 130, 2.1, 98);
      for (let j = 0; j < 11; j++) {
        const t = 0.08 + j * 0.089,
          b = a + (j === 10 ? 0 : (j % 2 ? 1 : -1) * (0.53 + rand() * 0.9));
        const d = 17 + rand() * 20,
          l = 121 + rand() * 56 + t * 57;
        blade(
          128 + (x - 128) * t,
          130 + (y - 130) * t,
          cos(b) * d,
          sin(b) * d,
          d * (0.25 + rand() * 0.18),
          l,
        );
      }
    }
  } else if (mode === 'spruce') {
    stroke(128, 4, 0, 459, 5, 95);
    for (let i = 18; i >= 0; i--) {
      const t = i / 18,
        y = 6 + 368 * t;
      for (const side of [-1, 1]) {
        const width = (9 + 91 * t ** 0.82) * (0.77 + 0.34 * rand());
        const drop = 19 + 50 * t + 15 * rand();
        const tint = Math.floor(194 - 24 * t - 63 * rand());
        stroke(128, y, side * width, drop, 8, tint);
        stroke(128, y + 3, side * width * 0.83, drop + 18, 11, tint * 0.8);
        for (let k = 0; k < 29; k++) {
          const u = k / 29,
            x = 128 + side * u * width;
          const f = (1 - u * 0.73) * Math.min(1, 0.1 + t * 5);
          stroke(
            x,
            y + u * drop,
            side * f * (6 + rand() * 21),
            f * (rand() * 39 + 11),
            4 + f * 7,
            tint + u * 41 + rand() * 32,
          );
        }
      }
    }
  } else {
    // Overlapping sprays taper away from a central stem. Negative space
    // between the tips lets the sun shine through the lower boughs.
    stroke(128, 1, 0, 363, 8, 92);
    for (let i = 0; i < 13; i++) {
      for (const side of [-1, 1]) {
        const t = (i + rand() * 0.6) / 13,
          y = t * 346 + 3;
        const u = side * (64 + rand() * 47) * Math.sin(0.16 + t * 2.89) ** 0.6;
        const v = (49 + rand() * 45) * (1 - t * 0.71);
        const base = 94 + rand() * 88 + t * 22;
        stroke(128, y, u, v, 5, base);
        stroke(128, y + 1, u * 0.64, v * 0.64, 1.5, base + 62);
        for (let k = 0; k < 16; k++) {
          const q = k / 16,
            span = 15 + rand() * 21;
          const x = 128 + q * u,
            s = y + v * q;
          const b = base + q * 63 + rand() * 19;
          for (const d of [-1, 1]) {
            const rise = span * (d * 0.57 + 0.6),
              dx = side * (10 + rand() * 8);
            stroke(x, s, dx, rise, 2 + rand() * 4, b + 14 * d);
            stroke(
              x + dx * 0.57,
              s + rise * 0.55,
              side * (5 + rand() * 9),
              rise * 0.67 + rand() * 8,
              1.8,
              b + 33,
            );
          }
        }
      }
    }
    for (let i = 0; i < 42; i++)
      stroke(128, 326 + rand() * 34, rand() * 28 - 14, 16 + rand() * 12, 3, 167 + rand() * 75);
  }
  const tex = new T.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

// A tile of split bark. Broad strips set the local colour, then the short
// tapered marks, pale chips and lichen rosettes travel along each branch.
function barkMap() {
  const b = document.createElement('canvas');
  b.width = 512;
  b.height = 1024;
  const c = b.getContext('2d'),
    rand = randomStream(331);
  c.fillStyle = '#c2bdb5';
  c.fillRect(0, 0, 512, 1024);
  function mark(x, y, w, h, lean, tint) {
    c.fillStyle = tint;
    for (const u of [x, x > 256 ? x - 512 : x + 512]) {
      for (const v of [y, y > 512 ? y - 1024 : y + 1024]) {
        c.beginPath();
        c.moveTo(u, v);
        c.lineTo(u + w + lean * 0.27, v + h * 0.28);
        c.lineTo(u + w * 0.62 + lean * 0.85, v + h * 0.79);
        c.lineTo(u + lean, v + h);
        c.lineTo(u - w * 0.64 + lean * 0.5, v + h * 0.6);
        c.lineTo(u - w, v + h * 0.14);
        c.fill();
      }
    }
  }
  const tints = ['#f4e7d1', '#bba18f', '#a9a6a3', '#f2dacc', '#725e56', '#d5d5d1', '#69514d'];
  for (let i = 0; i < 1160; i++) {
    const scale = i < 138 ? 1 : i < 590 ? 0.37 : 0.14;
    const x = rand() * 512,
      y = rand() * 1024,
      w = (4 + rand() * 19) * scale,
      h = (68 + rand() * 230) * scale;
    const lean = (rand() - 0.55) * h * 0.28;
    c.globalAlpha = 0.51 + rand() * 0.49;
    mark(x, y, w, h, lean, tints[Math.floor(rand() * tints.length)]);
    if (rand() < 0.32) {
      mark(x - w * 0.53, y, w * 0.13, h * 0.86, lean, '#553f3b');
      mark(x - w * 0.21, y, w * 0.14, h * 0.73, lean, '#fee4ba');
    }
  }
  // Knots, broken flecks of cambium and pale bark scars.
  for (let i = 0; i < 9; i++) {
    const x = 36 + rand() * 440,
      y = 67 + rand() * 869,
      size = 6 + rand() * 10;
    c.save();
    c.translate(x, y);
    c.rotate(rand() * 0.47 - 0.26);
    c.globalAlpha = 0.75;
    for (const [r, pigment] of [
      [1.3, '#765348'],
      [1.19, '#fff0d7'],
      [1, '#a77d64'],
      [0.71, '#6c4a40'],
      [0.56, '#ddba8f'],
      [0.38, '#533331'],
    ]) {
      c.fillStyle = pigment;
      c.beginPath();
      c.ellipse(0, -size * r * 0.37, size * r, 1.36 * size * r, -0.13, 0, 2 * PI);
      c.fill();
    }
    c.restore();
  }
  for (let j = 0; j < 110; j++) {
    const x = rand() * 512,
      y = rand() * 1024,
      l = 11 + rand() * 58;
    mark(x, y, 1.8, rand() * 4, l, '#59453d');
    mark(x + 1, y - 4, 3, rand() * 7, l, '#ffe5cb');
  }
  for (let i = 0; i < 12; i++) {
    const x = rand() * 512,
      y = rand() * 1024;
    for (let j = 0; j < 38; j++) {
      const u = x + (rand() - rand()) * 33,
        v = y + (rand() - rand()) * 57;
      mark(u, v, 1 + rand() * 7, rand() * 11, 2, j % 3 ? '#d6dd9f' : '#798f57');
    }
  }
  const tex = new T.CanvasTexture(b);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function meshData() {
  const p = [],
    c = [],
    n = [],
    uv = [],
    ids = [];
  function vertex(v, color, normal, x, y) {
    p.push(v.x, v.y, v.z);
    n.push(normal.x, normal.y, normal.z);
    c.push(...color);
    uv.push(x, y);
    return p.length / 3 - 1;
  }
  function quad(i, j, k, l) {
    ids.push(i, j, k, k, j, l);
  }
  function panel(a, b, d, e, root, tip, normal) {
    const i = vertex(a, root, normal, 0, 1);
    vertex(b, root, normal, 1, 1);
    vertex(d, tip, normal, 0, 0);
    vertex(e, tip, normal, 1, 0);
    quad(i, i + 1, i + 2, i + 3);
  }
  function finish() {
    const g = new T.BufferGeometry();
    for (const [name, arr, count] of [
      ['color', c, 3],
      ['normal', n, 3],
      ['uv', uv, 2],
      ['position', p, 3],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(arr, count));
    g.setIndex(ids);
    return g;
  }
  return { vertex, quad, panel, finish, coordinates: p };
}

// Transport one frame down the limb, sharing a ring at every bend. The
// grain follows the curve and forks without a gap between adjacent joints.
function limb(mesh, path, radii, sides, wood, offset = 0) {
  let axis = vec(0, 0, 1);
  let along = offset;
  for (let j = 0; j < path.length; j++) {
    const here = path[j],
      prev = path[Math.max(0, j - 1)],
      next = path[Math.min(j + 1, path.length - 1)];
    const direction = next.clone().sub(prev).normalize();
    if (Math.abs(axis.dot(direction)) > 0.98) axis = vec(1, 0, 0);
    axis.addScaledVector(direction, -axis.dot(direction)).normalize();
    const across = direction.clone().cross(axis);
    along += here.distanceTo(prev) / (0.24 + 4 * radii[0]);
    for (let k = 0; k <= sides; k++) {
      const a = (2 * PI * k) / sides;
      const normal = axis.clone().multiplyScalar(cos(a)).addScaledVector(across, sin(a));
      const flank = sin(a * 3 + 0.7 + offset * 2);
      const r = radii[j] * (1 + 0.096 * flank + 0.04 * sin(5 * a + j * 0.5));
      const point = here.clone().addScaledVector(normal, r);
      const light = 0.9 + 0.084 * flank + 0.09 * sin(a * 5.1) + 0.15 * normal.y;
      const shade = wood.map((v) => v * light);
      const index = mesh.vertex(point, shade, normal, k / sides, along);
      if (k && j) mesh.quad(index - sides - 2, index - sides - 1, index - 1, index);
    }
  }
}

export function pineTrunk() {
  // Pine instances have separate horizontal and vertical scales. Model in
  // tree-height units, then fit the trunk to that existing instance frame.
  const timber = meshData();
  const color = [0.29, 0.156, 0.086];
  limb(
    timber,
    [vec(0, -0.081, 0), vec(0, 0.015, 0), vec(0.001, 0.082, 0), vec(0.002, 0.854, -0.003)],
    [0.034, 0.022, 0.014, 0.0025],
    8,
    color,
  );
  // Fold four buttress roots into the trunk's lowest rings. Thousands
  // of these instances share the same low-poly form on distant ridges.
  for (let ring = 0; ring < 2; ring++) {
    for (let i = 0; i <= 8; i += 2) {
      const p = 3 * (ring * 9 + i),
        span = ring === 0 ? 1.81 : 1.32;
      timber.coordinates[p] *= span;
      timber.coordinates[p + 2] *= span;
    }
  }
  const g = timber.finish();
  // Keep the trunk's midpoint near 19% of its original tree height.
  return g.scale(1 / 0.015, 2.06, 1 / 0.015).translate(0, -0.315, 0);
}
export function fir(near) {
  const { vertex, quad, finish } = meshData();
  const rng = randomStream(641);
  if (!near) {
    // Fold the three distant silhouettes around the trunk. Per-corner
    // normals turn the sunny and shaded faces with each tree.
    for (let j = 0; j < 3; j++) {
      const a = (j * 2 * PI) / 3,
        dx = 0.234 * cos(a),
        dz = 0.234 * sin(a);
      for (let k = -1; k <= 1; k++) {
        const mid = k === 0,
          u = (k + 1) * 0.5;
        const x = dx * k + (mid ? 0.32 * dz : 0),
          z = dz * k - (mid ? 0.32 * dx : 0);
        const n = vec(x, 0.14, z).normalize();
        vertex(vec(dx * k, 1, dz * k), [0.16, 0.342, 0.19], n, u, 1);
        const index = vertex(vec(x, 0.059, z), [0.068, 0.217, 0.156], n, u, 0);
        if (k !== -1) quad(index - 3, index - 1, index - 2, index);
      }
    }
  } else {
    // The side sprays hang below a curved spine. Older branches bow
    // under their own weight, new growth turns back up at the tip.
    const tiers = 17;
    for (let j = 0; j < tiers; j++) {
      const t = j / (tiers - 1),
        branches = 4 + Math.floor(t * 3.8);
      for (let k = 0; k < branches; k++) {
        const a = (k * 2 * PI) / branches + j * 2.4 + rng() * 0.48;
        const y = 1 - t * 0.712 - rng() * 0.046;
        const length = (0.039 + 0.163 * t ** 0.81) * (0.714 + 0.369 * rng());
        const drop = 0.041 + length * (0.21 + rng() * 0.39);
        const w = length * (0.555 + rng() * 0.28);
        const light = 0.76 + (0.98 - t) * 0.33 + rng() * 0.63;
        const curl = (rng() - 0.5) * 0.48;
        const pos = (r, h, u) => vec(r * cos(a) - u * sin(a), h, r * sin(a) + u * cos(a));
        for (let row = 0; row < 3; row++) {
          const along = [0.004, 0.57, 1][row];
          const downward = [0, drop * 0.85, drop][row];
          for (let side = -1; side <= 1; side++) {
            const east = side !== 0;
            const x = side * w * (row === 0 ? 0.36 : row === 1 ? 1 : 0.67) + curl * along * length;
            const h = y - downward - (east ? w * (row === 1 ? 0.61 : 0.39) : 0);
            const p = pos(length * along, h, x);
            const normal = pos(0.72, row === 2 ? 0.82 : 0.67, side * 0.82).normalize();
            const value = light * (east ? 0.81 : 1);
            const color = [
              [0.03, 0.103, 0.103],
              [0.097 * value, 0.302 * value, 0.177 * value],
              [0.181 * value, 0.414 * value, 0.203 * value],
            ][row];
            const index = vertex(p, color, normal, (side + 1) / 2, 1 - along);
            if (side !== -1 && row) quad(index - 4, index - 3, index - 1, index);
          }
        }
      }
    }
  }
  return finish();
}
// Sheltered lower limbs move with the stem. Young growth at the top
// responds to travelling gusts and the last few centimetres flutter.
function wind(material, shared, mode) {
  const previous = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '|sway:' + mode;
  material.onBeforeCompile = function (s, renderer) {
    previous.call(this, s, renderer);
    s.uniforms.treeTime = shared?.clock ?? { value: 0 };
    s.uniforms.breeze = shared?.gust ?? { value: 0 };
    s.vertexShader =
      'uniform float treeTime, breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 base=instanceMatrix[3].xz;
        float phase=dot(base,vec2(.36,-.086));
        float sway=sin(phase-treeTime*1.91)+.37*sin(phase*1.71-treeTime*3.13);
        float height=${mode === 'pine' ? 'max(0.,(position.y+.315)*.485)' : 'max(0.,position.y)'};
        float bend=height*height*(.007+.023*breeze+(.007+.014*breeze)*sway);
        ${
          mode === 'leaves' || mode === 'needles'
            ? `
          vec3 offset=mat3(instanceMatrix)*position;
          float arc=phase+dot(offset,vec3(.89,.72,-.315));
          float rustle=sin(arc*2.-treeTime*4.7)+.49*sin(arc*4.-treeTime*6.72);
          float freeTip=${mode === 'needles' ? '1.-uv.y' : 'min(1.,height*2.)'};
          float flex=freeTip*(.0022+.006*breeze)*rustle;
          transformed.y+=flex*.68;
          bend+=flex*.85;
        `
            : ''
        }
        // Project a world-space wind vector back into each rotated trunk.
        float scale=max(length(instanceMatrix[0].xz),.001);
        vec2 downwind=vec2(dot(instanceMatrix[0].xz,vec2(1.,-.24)),
                           dot(instanceMatrix[2].xz,vec2(1.,-.24)))/scale;
        transformed.xz+=downwind*bend${mode === 'pine' ? '*65.' : ''};
      #endif`,
      );
  };
  return material;
}
// Use the identical deformation in the shadow pass. The same cutout map
// prevents the small leaves from casting rectangular shadows.
export function treeDepth(surface, shared, mode) {
  const depth = new T.MeshDepthMaterial({
    map: surface.map,
    alphaTest: surface.alphaTest,
    depthPacking: T.RGBADepthPacking,
    side: T.DoubleSide,
  });
  return wind(depth, shared, mode);
}

const foliageMaps = new Map();
export function leafMaterial(mode, shared) {
  if (!foliageMaps.has(mode)) foliageMaps.set(mode, foliage(mode));
  const m = new T.MeshLambertMaterial({
    map: foliageMaps.get(mode),
    alphaTest: 0.46,
    side: T.DoubleSide,
    vertexColors: true,
  });
  m.shadowSide = T.DoubleSide;
  m.onBeforeCompile = (s) => {
    // Normals follow the crown rather than the edges of the leaf mesh.
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);',
    );
  };
  return wind(cel(m, 'leaf'), shared, mode);
}

let sharedBark;
function trunkPaint(shared, pine = false) {
  const bark = new T.MeshLambertMaterial({
    map: (sharedBark ??= barkMap()),
    vertexColors: true,
    side: T.DoubleSide,
  });
  bark.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying float trunkRise;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      trunkRise=${pine ? '(position.y+.315)*.485' : 'position.y'};`,
      );
    s.fragmentShader =
      'varying float trunkRise;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      // Moss follows the bark grain, breaking into separate patches.
      float mark=texture2D(map,vMapUv).r;
      float root=1.-smoothstep(.014,.126,trunkRise);
      float moss=smoothstep(.843,.94,mark*.49+root*.61);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.65,.83,.75),root);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.114,.183,.059)*(.48+.81*mark),moss);`,
      );
  };
  return wind(cel(bark), shared, pine ? 'pine' : 'trunk');
}
export function pineBark(shared) {
  return trunkPaint(shared, true);
}
// A leaning alpine birch. The primary scaffold carries several distinct
// domes; the smaller forks carry loose sprays outside the main canopy.
export function birch(seed) {
  const rng = randomStream(seed),
    leaves = meshData(),
    wood = meshData();
  const color = [0.487, 0.344, 0.216],
    branch = [0.361, 0.247, 0.142];
  const base = vec(0, 0, 0);
  const spine = [
    vec(0, -0.122, 0),
    base,
    vec(0.005, 0.068, 0.008),
    vec(0.017, 0.172, 0.018),
    vec(0.011, 0.274, 0.012),
    vec(-0.016, 0.434, 0.029),
    vec(-0.024, 0.626, -0.003),
    vec(0.006, 0.899, 0.011),
  ];
  limb(wood, spine, [0.055, 0.053, 0.037, 0.033, 0.031, 0.024, 0.017, 0.004], 10, color);
  for (let j = 0; j < 7; j++) {
    const a = 2.4 * j,
      r = 0.097 + rng() * 0.053;
    const pos = (d, y, t) => vec(d * cos(a + t), y, d * sin(a + t));
    limb(
      wood,
      [pos(0.013, 0.121, 0.01), pos(0.046, 0.031, 0.07), pos(r * 0.66, 0.002, 0.16), pos(r, -0.064, 0.06)],
      [0.012, 0.023, 0.016, 0.002],
      5,
      color,
      rng(),
    );
  }
  function clump(center, radius, t, a, count) {
    for (let k = 0; k < count; k++) {
      const h = ((k + 0.5) / count) * 2 - 1,
        b = 2.4 * k + a;
      const span = Math.sqrt(1 - h * h),
        r = radius * (0.67 + 0.34 * rng());
      const radial = vec(cos(b) * span, h, sin(b) * span);
      const point = center.clone().addScaledVector(radial, r);
      point.y = center.y + h * r * 0.668 + 0.016 * sin(b + 0.4);
      // Scatter free tips away from the dome to break its silhouette.
      const loose = k % 6 === 0;
      if (loose) point.addScaledVector(radial, 0.084 * radius);
      const n = radial
        .clone()
        .add(vec(0.41 * cos(a), 0.63, 0.41 * sin(a)))
        .normalize();
      const axis = vec(sin(b), rng() - 0.5, -cos(b)).normalize();
      const up = axis
        .clone()
        .cross(radial)
        .addScaledVector(radial, loose ? 1.45 : 0.62)
        .normalize();
      const size = radius * (loose ? 0.495 : 0.44 + 0.32 * rng());
      const v = (x, y) =>
        point
          .clone()
          .addScaledVector(axis, x * size)
          .addScaledVector(up, y * size * 0.89);
      const light = 0.52 + 0.43 * t + 0.34 * h + rng() * 0.37;
      const dark = [0.092 * light, 0.324 * light, 0.156 * light];
      const bright = [0.324 * light, 0.556 * light, 0.088 * light];
      leaves.panel(v(-1, 1), v(1, 1), v(-1, -1), v(1, -1), bright, dark, n);
    }
  }
  for (let j = 0; j < 13; j++) {
    const t = j / 13,
      a = 2.4 * j + rng() * 0.46;
    const r = (0.217 + rng() * 0.153) * (1 - t ** 2.2);
    const pos = (r, y, off = 0) => vec(r * cos(a + off), y, r * sin(a + off));
    const center = pos(r, 0.434 + t * 0.473 + rng() * 0.081);
    const height = 0.22 + t ** 1.1 * 0.511;
    let i = 1;
    while (spine[i].y < height) i++;
    const start = spine[i - 1]
      .clone()
      .lerp(spine[i], (height - spine[i - 1].y) / (spine[i].y - spine[i - 1].y));
    const arm = start
      .clone()
      .lerp(center, 0.34)
      .add(pos(0.026, -0.024, 0.84));
    const elbow = start
      .clone()
      .lerp(center, 0.695)
      .add(pos(0.036, -0.071, 1.67));
    const girth = 0.013 + 0.009 * (1 - t);
    if (j < 6) {
      const shoulder = start
        .clone()
        .lerp(arm, 0.321)
        .add(pos(0.002, 0.007, 0.34));
      limb(
        wood,
        [start, shoulder, arm, elbow, center],
        [girth * 1.21, girth * 0.93, girth * 0.68, girth * 0.42, 0.002],
        6,
        branch,
        rng(),
      );
    } else {
      limb(wood, [start, arm, elbow, center], [girth, girth * 0.68, girth * 0.42, 0.002], 5, branch, rng());
    }
    const rad = (0.152 + rng() * 0.058) * (1 - 0.34 * t);
    clump(center, rad, t, a, 35);
    if (j < 9) {
      const twig = elbow.clone().add(pos(0.094, 0.063 + rng() * 0.054, -1.24));
      const end = twig.clone().add(pos(0.059, 0.033, -1.16));
      limb(wood, [arm.clone().lerp(elbow, 0.74), twig, end], [0.008, 0.004, 0.001], 4, branch, rng());
      clump(end, 0.083 + rng() * 0.037, t * 0.69, a - 1.1, 17);
    }
  }
  return [wood.finish(), leaves.finish()];
}

export function groves(scene, height, colliders, shade, batch, blocked, trailDistance, clearView, shared) {
  const rng = randomStream(4947),
    trees = [];
  function place(x, z, h, gold = false, bank = false) {
    const y = height(x, z);
    if (!bank && (y < 0.7 || blocked(x, z, 2) || trailDistance(x, z) < 2.45)) return;
    if (!bank) colliders.timber?.plant(x, z, h, true);
    const w = h * (0.79 + 0.29 * rng());
    trees.push([
      x,
      y,
      z,
      rng() * 2 * PI,
      w,
      h,
      w,
      gold
        ? new T.Color(1.91, 1.1, 0.54)
        : new T.Color(0.75 + rng() * 0.53, 0.88 + rng() * 0.33, 0.86 + rng() * 0.46),
    ]);
    shade(x + 0.13 * w, z - 0.08 * w, w * 0.53);
    colliders.tree(x, z, h * 0.034);
  }
  for (const item of [
    [-17, -35, 7.8],
    [-14, -37, 4.3],
    [-35, -30, 8.6],
    [-15, -55, 6],
    [-20, -55, 8, true],
    [27, -19, 6.5],
    [29, -23, 5.4, true],
    [29, -28, 4.5],
    [27, -35, 4.1],
    [6, -49, 6.8, true],
    [4, -53, 5.1],
    [-3, -53, 7],
    [-4, -58, 4.2],
    [20, -78, 6.6],
    [12, -86, 8.2],
    [12, -91, 5.8, true],
    [-22, -75, 5.4],
    [-9, 9, 6.5],
    [10, 13, 8.7],
    [14, 16, 5.5],
    [-10, 29, 8.8],
  ])
    place(...item);
  for (let i = 0; i < 72; i++) {
    const x = rng() * 436 - 218,
      z = rng() * 395 - 263;
    if (Math.hypot(x, z) < 58) continue;
    for (let k = 0; k < 2 + rng() * 4; k++)
      place(x + rng() * 14 - 7, z + rng() * 14 - 7, 4 + rng() * 6, rng() > 0.85);
  }
  // Add these last so the seed sequence for established groves stays stable.
  for (const [x, z, h] of shoreBirches) place(x, z, h, true, true);
  const bark = clearView(trunkPaint(shared));
  const mat = clearView(leafMaterial('leaves', shared));
  const trunkShadow = treeDepth(bark, shared, 'trunk');
  const leafShadow = treeDepth(mat, shared, 'leaves');
  const shapes = [birch(36), birch(184), birch(390)];
  // Split the static groves into districts so off-camera hills can be culled.
  const groups = new Map();
  for (const tree of trees) {
    const id = Math.floor(tree[0] / 78) * 100 + Math.floor(tree[2] / 78);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(tree);
  }
  for (const [cell, group] of groups) {
    const [trunk, crown] = shapes[Math.abs(cell) % shapes.length];
    const branches = batch(
      scene,
      trunk,
      bark,
      group.map((tree) => tree.slice(0, 7)),
      true,
    );
    const canopy = batch(scene, crown, mat, group, true);
    group.forEach(([x, , z], i) => {
      shared.woods?.bind(branches, i, x, z);
      shared.woods?.bind(canopy, i, x, z);
    });
    branches.customDepthMaterial = trunkShadow;
    canopy.customDepthMaterial = leafShadow;
    branches.layers.enable(1);
    canopy.layers.enable(1);
  }
}
